#!/usr/bin/env python3
"""The pixel-art quality gate: lint a sprite for the faults that make pixel art look amateur or broken.

Checks (each finding has a code, a severity 'error' | 'warn' | 'info', a message and the pixels involved):
  stray        an opaque pixel with no opaque 4-neighbour (dust, a leftover, a broken thin line)
  orphan-line  an outline pixel that wraps nothing (outline with no fill behind it)
  black        pure #000000 (error) or near-black below the luminance floor (warn): shadows and lines are
               coloured darks, never black
  colours      too many colours for the size (house budget ~3.2 x sqrt(opaque px)), or near-duplicate colours that
               sit side by side (a gradient sneaking in)
  alpha        semi-transparent pixels in a sprite meant to be crisp (anti-aliasing); dark, cool translucent pixels are
               reported as a baked-in shadow instead ("keep shadows on their own layer")
  jaggies      a diagonal or curved edge whose stair-step run lengths go irregularly (1,3,1,2): lines should step
               evenly (1,1,1 / 2,2,2 / 1,2,1,2) or change gradually along a curve (1,1,2,3)
  pillow       pillow shading: rings of one tone following the outline with no light direction (a light from the
               upper left must make the top/left rim lighter than the bottom/right)
  no-outline   silhouette pixels that are not darker than the pixel inside them: a missing outline segment
  anchor       the anchor is off the image or not on the opaque base (the feet / the footprint centre)
  size         height in "people" (opaque height / ref_h, a person is 29 px) outside a declared range

Plus `readability(img, path)`: the sprite at 1x and 2x, as a solid silhouette and in greyscale, side by side.
"If the silhouette reads as a different object (loaves, a dead spider) it is wrong however well it is shaded."

CLI:
    python lint.py sprite.png [--anchor 13,34] [--kind figure|prop|tile] [--ref-h 29 --people 1.1,1.6]
                              [--palette-max 48] [--readability out.png]
    python lint.py --sheet DIR                 # every PNG in DIR but *_shadow.png (anchors from DIR/anchors.json)
    python lint.py --atlas atlas.png --meta meta.json [--only prefix]   # every sprite of a packed atlas
Exit code 1 when any error is found. Needs Pillow and numpy.
"""
import argparse
import json
import os
import re
import sys
from collections import Counter

import numpy as np
from PIL import Image, ImageDraw, ImageFont

LUM_FLOOR = 18
REF_H = 29


class Finding:
    """One lint result: code, severity ('error' | 'warn' | 'info'), message and the (x, y) pixels concerned."""

    def __init__(self, code, severity, message, pixels=None):
        self.code, self.severity, self.message = code, severity, message
        self.pixels = list(pixels or [])

    def __repr__(self):
        return 'Finding(%s, %s, %r)' % (self.severity, self.code, self.message)

    def line(self, limit=8):
        px = ''
        if self.pixels:
            px = ' at ' + ' '.join('(%d,%d)' % p for p in self.pixels[:limit])
            if len(self.pixels) > limit:
                px += ' +%d more' % (len(self.pixels) - limit)
        return '%-5s %-11s %s%s' % (self.severity.upper(), self.code, self.message, px)


# ---------------------------------------------------------------------------------------------------- helpers
def _load(img):
    if isinstance(img, str):
        img = Image.open(img)
    return np.array(img.convert('RGBA')).astype(np.int32)


def _lum(a):
    return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11


def _nb4(op):
    """Opaque 4-neighbour count and per-direction neighbour masks (padded with transparency)."""
    p = np.pad(op, 1)
    up, dn, lf, rt = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    return up, dn, lf, rt


def _line_mask(a, op):
    """Outline pixels: opaque, on or one in from the silhouette, and clearly darker than the brightest opaque
    neighbour (or simply dark)."""
    L = _lum(a)
    pl = np.pad(np.where(op, L, -1.0), 1, constant_values=-1.0)
    mx = np.max(np.stack([pl[:-2, 1:-1], pl[2:, 1:-1], pl[1:-1, :-2], pl[1:-1, 2:]]), axis=0)
    return op & ((L < 42) | (L < .72 * mx))


def _is_glow(a):
    """Emissive-looking pixels (bright and saturated): exempt from outline checks."""
    mx, mn = a[..., :3].max(-1), a[..., :3].min(-1)
    return (_lum(a) > 170) & (mx - mn > 70)


# ---------------------------------------------------------------------------------------------------- checks
def _check_stray(a, op, out):
    up, dn, lf, rt = _nb4(op)
    lone = op & ~(up | dn | lf | rt)
    if lone.any():
        p = np.pad(op, 1)
        diag = p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
        hard = lone & ~diag
        soft = lone & diag
        if hard.any():
            ys, xs = np.nonzero(hard)
            out.append(Finding('stray', 'error', '%d isolated pixel(s) touching nothing' % len(xs), zip(xs, ys)))
        if soft.any():
            ys, xs = np.nonzero(soft)
            out.append(Finding('stray', 'warn', '%d pixel(s) joined only by a corner (a broken 1-px line?)' % len(xs),
                               zip(xs, ys)))


def _check_orphan(a, op, line, out, kind='figure'):
    """An outline pixel must wrap something lighter than itself: one with no clearly brighter opaque 8-neighbour is
    a stroke of outline with nothing behind it."""
    L = _lum(a)
    pl = np.pad(np.where(op, L, -1.0), 1, constant_values=-1.0)
    nb = np.max(np.stack([pl[dy:dy + L.shape[0], dx:dx + L.shape[1]] for dy in range(3) for dx in range(3)
                          if (dy, dx) != (1, 1)]), axis=0)
    orphan = line & (nb < L * 1.25 + 4)
    n = int(orphan.sum())
    if n:
        ys, xs = np.nonzero(orphan)
        # figures: almost none; ray-cast props draw thin parts (poles, rails) as outline-coloured strokes by design
        sev = 'warn' if n > max(3, op.sum() * (.01 if kind == 'figure' else .05)) else 'info'
        out.append(Finding('orphan-line', sev, '%d outline pixel(s) wrap nothing (outline-only strokes)' % n, zip(xs, ys)))


def _check_black(a, op, out, floor=LUM_FLOOR):
    pure = op & (a[..., 0] == 0) & (a[..., 1] == 0) & (a[..., 2] == 0)
    if pure.any():
        ys, xs = np.nonzero(pure)
        out.append(Finding('black', 'error', '%d pure black pixel(s): use a coloured dark' % len(xs), zip(xs, ys)))
    near = op & ~pure & (_lum(a) < floor)
    if near.any():
        ys, xs = np.nonzero(near)
        out.append(Finding('black', 'warn', '%d near-black pixel(s) below luminance %d' % (len(xs), floor), zip(xs, ys)))


def _check_colours(a, op, kind, palette_max, out, line=None):
    px = int(op.sum())
    cols = Counter(map(tuple, a[op][:, :3].tolist()))
    n = len(cols)
    k = 1.6 if kind == 'tile' else 3.2
    budget = palette_max or int(np.ceil(k * np.sqrt(max(px, 1)))) + 4
    if n > budget:
        sev = 'error' if (palette_max and n > palette_max) or n > budget * 1.5 else 'warn'
        out.append(Finding('colours', sev, '%d colours in %d px (budget %d): merge tones, reuse ramps' % (n, px, budget)))
    else:
        out.append(Finding('colours', 'info', '%d colours in %d px (budget %d)' % (n, px, budget)))
    # near-identical colours side by side: a smooth gradient (or resampling) sneaking into pixel art
    rgb = a[..., :3]
    pairs = 0
    where = []
    for dy, dx in ((0, 1), (1, 0)):
        A_ = rgb[:a.shape[0] - dy, :a.shape[1] - dx]
        B_ = rgb[dy:, dx:]
        ok_ = op & ~line if line is not None else op           # outline shades differ by a few levels by design
        both = ok_[:a.shape[0] - dy, :a.shape[1] - dx] & ok_[dy:, dx:]
        d = np.abs(A_ - B_).max(-1)
        close = both & (d > 0) & (d <= 6)
        pairs += int(close.sum())
        ys, xs = np.nonzero(close)
        where += list(zip(xs, ys))
    if pairs > max(6, px * .03):
        out.append(Finding('colours', 'warn', '%d neighbouring pixel pairs differ by <= 6 levels: a gradient or '
                                              'resampled art; snap to the ramp' % pairs, where))


def _check_alpha(a, out, kind):
    al = a[..., 3]
    semi = (al > 0) & (al < 255)
    if not semi.any():
        return
    L = _lum(a)
    shadowish = semi & (L < 70) & (a[..., 2] >= a[..., 0] - 12)
    aa = semi & ~shadowish
    if shadowish.any():
        ys, xs = np.nonzero(shadowish)
        out.append(Finding('alpha', 'warn', '%d translucent dark pixels: a baked-in shadow? keep shadows on their '
                                            'own layer so they can be lit and sorted' % len(xs), zip(xs, ys)))
    if aa.any():
        ys, xs = np.nonzero(aa)
        out.append(Finding('alpha', 'error', '%d semi-transparent pixel(s): anti-aliasing or soft edges in a crisp '
                                            'sprite' % len(xs), zip(xs, ys)))


def _runs_bad(runs, min_inner=3):
    """Irregular stair-steps: not monotone, not a period-2 pattern, and uneven by 2 or more. Runs of 5+ are straight
    stretches (a corner between a slope and a straight edge, not a jaggy), so the sequence is split there."""
    pieces, cur = [], []
    for r in runs:
        if r >= 5:
            pieces.append(cur)
            cur = []
        else:
            cur.append(r)
    pieces.append(cur)
    for seq in pieces:
        inner = seq[1:-1]
        if len(inner) < min_inner:
            continue
        d = np.diff(inner)
        if (d >= 0).all() or (d <= 0).all():
            continue
        if all(inner[i] == inner[i + 2] for i in range(len(inner) - 2)):
            continue
        nz = np.sign(d[d != 0])
        rev = int(np.sum(np.diff(nz) != 0)) if len(nz) > 1 else 0
        if max(inner) - min(inner) >= 2 and rev >= 1:
            return True
    return False


def _profile_runs(e, min_inner=3):
    """Split an edge profile (position per row or column) into monotone diagonal segments and return each one's
    stair run lengths with the index where it starts."""
    segs, i, n = [], 0, len(e)
    while i < n - 1:
        j, sgn = i, 0
        while j < n - 1:
            s = np.sign(e[j + 1] - e[j])
            if s and sgn and s != sgn:
                break
            if s:
                sgn = s
            if abs(e[j + 1] - e[j]) > 6:          # a cliff, not a slope
                break
            j += 1
        if sgn and j - i >= 4 and abs(e[j] - e[i]) >= 3:
            steps = np.abs(np.diff(e[i:j + 1]))
            flat = []                             # how many rows/columns sit at each level
            c = 1
            for st in steps:
                if st == 0:
                    c += 1
                else:
                    flat.append(c)
                    c = 1
            flat.append(c)
            if steps.max() <= 1:                  # one level per step: the flat stretches are the stair runs
                runs = flat
            elif steps.min() >= 1:                # never flat: the jumps are the stair runs
                runs = list(steps)
            else:                                 # flat stretches between jumps of 2+ (a steep part or a corner
                runs = flat                       # in the other profile): judge the flat runs
            if runs:
                segs.append((i, runs))
        i = max(j, i + 1)
    return segs


def _check_jaggies(op, out, min_inner=3):
    H, W = op.shape
    hits = []
    rows = np.nonzero(op.any(1))[0]
    cols = np.nonzero(op.any(0))[0]
    if len(rows) < 8 or len(cols) < 8:
        return
    left = [int(np.nonzero(op[y])[0][0]) for y in rows]
    right = [int(np.nonzero(op[y])[0][-1]) for y in rows]
    top = [int(np.nonzero(op[:, x])[0][0]) for x in cols]
    bot = [int(np.nonzero(op[:, x])[0][-1]) for x in cols]
    for prof, idx, horiz in ((left, rows, True), (right, rows, True), (top, cols, False), (bot, cols, False)):
        for i, runs in _profile_runs(np.array(prof), min_inner):
            if _runs_bad(runs, min_inner):
                k = idx[i]
                hits.append(((prof[i], k) if horiz else (k, prof[i]), runs))
    if hits:
        desc = '; '.join(','.join(str(int(r)) for r in runs[:8]) for _, runs in hits[:3])
        out.append(Finding('jaggies', 'warn', '%d edge stretch(es) with uneven stair-steps (runs %s)' % (len(hits), desc),
                           [p for p, _ in hits]))


def _check_pillow(a, op, line, out):
    """Rings of one tone that follow the outline, with no light direction: pillow shading."""
    up, dn, lf, rt = _nb4(op)
    inner = op & up & dn & lf & rt                  # everything inside the 1-px silhouette ring
    if inner.sum() < 60:
        return
    # Euclidean distance to the nearest pixel outside the fill, by relaxing nearest-seed coordinates over the 8
    # neighbours (8 passes: exact enough for the first rings, which are all this check reads; any image size)
    H, W = op.shape
    yy, xx = np.mgrid[0:H, 0:W]
    big = 10 ** 6
    sy = np.where(inner, big, yy).astype(np.int64)
    sx = np.where(inner, big, xx).astype(np.int64)
    for _ in range(8):
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if not dy and not dx:
                    continue
                ny = np.roll(np.pad(sy, 1, constant_values=-big), (dy, dx), (0, 1))[1:-1, 1:-1]
                nx = np.roll(np.pad(sx, 1, constant_values=-big), (dy, dx), (0, 1))[1:-1, 1:-1]
                better = (ny - yy) ** 2 + (nx - xx) ** 2 < (sy - yy) ** 2 + (sx - xx) ** 2
                sy, sx = np.where(better, ny, sy), np.where(better, nx, sx)
    d = np.sqrt(((sy - yy) ** 2 + (sx - xx) ** 2).astype(np.float64))
    dist = np.where(inner, np.floor(d - .5), -1).astype(int)
    L = _lum(a)
    rings = []
    for r in range(5):
        m = dist == r
        if m.sum() < 8:
            break
        c = Counter(map(tuple, a[m][:, :3].tolist()))
        col, cnt = c.most_common(1)[0]
        rings.append((cnt / float(m.sum()), col))
    if len(rings) < 3:
        return
    # the tone is set by the distance from the edge: every ring nearly one colour, at least 3 tones, stepping one
    # way in value toward the middle
    seq = [col for _, col in rings]
    tones = [seq[0]] + [c for k, c in enumerate(seq[1:]) if c != seq[k]]
    vals = [_lum(np.array(c, dtype=float)) for c in tones]
    monotone = all(x < y for x, y in zip(vals, vals[1:])) or all(x > y for x, y in zip(vals, vals[1:]))
    if not (all(sh >= .65 for sh, _ in rings) and len(tones) >= 3 and monotone):
        return
    m0 = dist == 0
    ys, xs = np.nonzero(m0)
    pi = np.pad(inner, 1)
    tl = [(x, y) for x, y in zip(xs, ys) if not pi[y, x + 1] or not pi[y + 1, x]]      # open to the top or left
    br = [(x, y) for x, y in zip(xs, ys) if not pi[y + 2, x + 1] or not pi[y + 1, x + 2]]
    if not tl or not br:
        return
    lt = np.mean([L[y, x] for x, y in tl])
    lb = np.mean([L[y, x] for x, y in br])
    if abs(lt - lb) < 8:
        out.append(Finding('pillow', 'warn', 'pillow shading: tones in rings following the outline and no light '
                                             'direction (top/left rim %.0f vs bottom/right %.0f)' % (lt, lb),
                           list(zip(xs, ys))))


def _check_outline_gaps(a, op, out):
    L = _lum(a)
    glow = _is_glow(a)
    up, dn, lf, rt = _nb4(op)
    edge = op & ~(up & dn & lf & rt)
    pl = np.pad(np.where(op, L, -1.0), 1, constant_values=-1.0)
    inward = np.max(np.stack([pl[:-2, 1:-1], pl[2:, 1:-1], pl[1:-1, :-2], pl[1:-1, 2:]]), axis=0)
    thin = (up.astype(int) + dn + lf + rt) <= 1
    gap = edge & ~glow & ~thin & (inward >= 0) & (L >= inward * .9) & (L > 60)
    ne, ng = int(edge.sum()), int(gap.sum())
    if ng and ne:
        frac = ng / float(ne)
        sev = 'warn' if frac > .12 else 'info'
        ys, xs = np.nonzero(gap)
        out.append(Finding('no-outline', sev, '%d of %d silhouette pixels (%.0f%%) are not darker than the pixel inside '
                                              'them: outline missing there' % (ng, ne, frac * 100), zip(xs, ys)))


def _check_anchor(op, anchor, out, kind='figure'):
    """Figures: the anchor must touch the feet (opaque pixels within 4 px of it, 3 px above to 1 below). Props: it is
    the footprint centre on the ground, which may fall between wheels or legs, so it must lie inside the opaque box
    and in its lower part."""
    ax, ay = anchor
    H, W = op.shape
    if not (0 <= ax < W and 0 <= ay < H):
        out.append(Finding('anchor', 'error', 'anchor (%d,%d) is off the %dx%d image' % (ax, ay, W, H), [anchor]))
        return
    rows, cols = np.nonzero(op.any(1))[0], np.nonzero(op.any(0))[0]
    top, bottom = int(rows[0]), int(rows[-1])
    if kind == 'figure':
        y0, y1, x0, x1 = max(0, ay - 3), min(H, ay + 2), max(0, ax - 4), min(W, ax + 5)
        ok = op[y0:y1, x0:x1].any()
    else:
        ok = cols[0] <= ax <= cols[-1] and top + (bottom - top) * .3 <= ay <= bottom + 3
    if not ok:
        out.append(Finding('anchor', 'error', 'anchor (%d,%d) is not on the opaque base (opaque rows %d-%d, columns '
                                              '%d-%d): it should sit at the feet / the footprint centre'
                           % (ax, ay, top, bottom, cols[0], cols[-1]), [anchor]))


def _check_size(op, anchor, ref_h, people, out):
    rows = np.nonzero(op.any(1))[0]
    cols = np.nonzero(op.any(0))[0]
    if not len(rows):
        out.append(Finding('size', 'error', 'the sprite is empty'))
        return
    bottom = anchor[1] if anchor else rows[-1]
    h = bottom - rows[0] + 1
    w = cols[-1] - cols[0] + 1
    hp = h / float(ref_h)
    msg = '%d px tall (%.2f people of %d px), %d px wide' % (h, hp, ref_h, w)
    if people:
        lo, hi = people
        if hp < lo or hp > hi:
            out.append(Finding('size', 'error', msg + ': outside the declared %.2f-%.2f people' % (lo, hi)))
            return
    out.append(Finding('size', 'info', msg))


def lint(img, anchor=None, kind='figure', palette_max=None, ref_h=REF_H, people=None):
    """Lint one sprite (a PIL image or a path). kind 'figure' | 'prop' | 'tile' (tiles skip the silhouette checks).
    anchor (x, y) is checked against the opaque base; people (lo, hi) bounds the height in people of ref_h px.
    Returns a list of Finding, errors first."""
    a = _load(img)
    op = a[..., 3] > 0
    out = []
    if not op.any():
        return [Finding('size', 'error', 'the sprite is empty')]
    solid = a[..., 3] == 255
    line = _line_mask(a, solid)
    _check_alpha(a, out, kind)
    _check_black(a, op, out)
    _check_stray(a, op, out)
    _check_colours(a, op, kind, palette_max, out, line)
    if kind != 'tile':
        _check_orphan(a, solid, line, out, kind)
        _check_outline_gaps(a, solid, out)
        _check_jaggies(solid, out, 3 if kind == 'figure' else 5)   # organic props: longer evidence
        _check_pillow(a, solid, line, out)
        if anchor is not None:
            _check_anchor(op, anchor, out, kind)
        _check_size(solid, anchor, ref_h, people, out)
    rank = {'error': 0, 'warn': 1, 'info': 2}
    out.sort(key=lambda f: rank[f.severity])
    return out


def errors(findings):
    return [f for f in findings if f.severity == 'error']


# ---------------------------------------------------------------------------------------------------- readability
def readability(img, path, bg=(206, 200, 188)):
    """Write the sprite at 1x and 2x, as a solid black silhouette (2x) and in greyscale (2x), side by side, then
    the whole strip enlarged 2x for viewing. Judge: does the silhouette alone say what it is? does the greyscale
    keep the value structure (light top/left, dark bottom/right, parts separated)?"""
    im = img if isinstance(img, Image.Image) else Image.open(img)
    im = im.convert('RGBA')
    w, h = im.size
    a = np.array(im)
    sil = np.zeros_like(a)
    sil[..., 3] = np.where(a[..., 3] > 0, 255, 0)
    sil_im = Image.fromarray(sil, 'RGBA')
    grey = im.convert('LA').convert('RGBA')
    big = lambda x: x.resize((w * 2, h * 2), Image.NEAREST)
    panels = [('1x', im), ('2x', big(im)), ('silhouette', big(sil_im)), ('greyscale', big(grey))]
    pad, lab = 6, 12
    W = sum(p.width for _, p in panels) + pad * (len(panels) + 1)
    H = max(p.height for _, p in panels) + pad * 2 + lab
    can = Image.new('RGBA', (W, H), bg + (255,))
    d = ImageDraw.Draw(can)
    try:
        f = ImageFont.load_default(size=9)
    except TypeError:
        f = ImageFont.load_default()
    x = pad
    for name, p in panels:
        layer = Image.new('RGBA', can.size, (0, 0, 0, 0))
        layer.paste(p, (x, H - pad - p.height))
        can = Image.alpha_composite(can, layer)
        d = ImageDraw.Draw(can)
        d.text((x, 2), name, fill=(60, 50, 50), font=f)
        x += p.width + pad
    can = can.resize((can.width * 2, can.height * 2), Image.NEAREST)
    can.save(path)
    return path


# ---------------------------------------------------------------------------------------------------- CLI
def _report(name, findings, quiet_info=False):
    ne = len(errors(findings))
    nw = sum(f.severity == 'warn' for f in findings)
    print('%s: %d error(s), %d warning(s)' % (name, ne, nw))
    for f in findings:
        if quiet_info and f.severity == 'info':
            continue
        print('  ' + f.line())
    return ne


def _main(argv=None):
    ap = argparse.ArgumentParser(description='Lint pixel-art sprites.')
    ap.add_argument('png', nargs='?')
    ap.add_argument('--anchor', help='x,y')
    ap.add_argument('--kind', default='figure', choices=['figure', 'prop', 'tile'])
    ap.add_argument('--ref-h', type=int, default=REF_H, help='a person\'s height in px (default 29)')
    ap.add_argument('--people', help='lo,hi: the allowed height in people')
    ap.add_argument('--palette-max', type=int)
    ap.add_argument('--readability', help='write the readability strip here')
    ap.add_argument('--sheet', help='lint every PNG in this folder (anchors from anchors.json there)')
    ap.add_argument('--atlas', help='a packed atlas PNG (with --meta)')
    ap.add_argument('--meta', help='atlas meta: JSON {name: [x, y, w, h, ax, ay]} (or a JS file containing it)')
    ap.add_argument('--only', help='with --atlas: only sprites whose name starts with this')
    ap.add_argument('--quiet', action='store_true', help='hide info lines')
    a = ap.parse_args(argv)
    people = tuple(float(v) for v in a.people.split(',')) if a.people else None
    total = 0
    if a.sheet:
        anchors = {}
        ap_ = os.path.join(a.sheet, 'anchors.json')
        if os.path.exists(ap_):
            anchors = json.load(open(ap_))
        for f in sorted(os.listdir(a.sheet)):
            if not f.lower().endswith('.png') or f.lower().endswith('_shadow.png'):
                continue                          # shadow layers are translucent by design
            nm = os.path.splitext(f)[0]
            anc = tuple(anchors[nm]) if nm in anchors else None
            total += _report(f, lint(os.path.join(a.sheet, f), anc, a.kind, a.palette_max, a.ref_h, people), a.quiet)
    elif a.atlas:
        txt = open(a.meta).read()
        m = re.search(r'(\{.*\})', txt, re.S)
        meta = json.loads(m.group(1))
        atlas = Image.open(a.atlas).convert('RGBA')
        for nm, (x, y, w, h, ax, ay) in meta.items():
            if a.only and not nm.startswith(a.only):
                continue
            total += _report(nm, lint(atlas.crop((x, y, x + w, y + h)), (ax, ay), a.kind, a.palette_max, a.ref_h,
                                      people), a.quiet)
    elif a.png:
        anc = tuple(int(v) for v in a.anchor.split(',')) if a.anchor else None
        total += _report(a.png, lint(a.png, anc, a.kind, a.palette_max, a.ref_h, people), a.quiet)
        if a.readability:
            readability(a.png, a.readability)
            print('wrote', a.readability)
    else:
        ap.error('give a PNG, --sheet DIR or --atlas/--meta')
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(_main())
