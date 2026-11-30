#!/usr/bin/env python3
"""The Ashfall War's art, drawn from the user's reference sheets (docs/art/war/*.png, magenta ground).

Each sheet is keyed (the magenta and its fringe taken out), split into its pieces (whole poses, or a part intact and
damaged), and brought to the game's scale against the reference figure (a person 30 px tall): an area downscale of the
premultiplied colour, the alpha cut hard at a half (no stray anti-aliasing), the colours quantised to the piece's own
ramps (median cut, no dither: texture never adds colours), glows kept out of the ramps (the embers, the heart, the
lava veins: unoutlined), and an outline in colour, never black (a deep shade of what it wraps, lighter on top, darker
underneath). The pieces go on the war's own page, assets/war.png with src/gfx/war-meta.js, never the main atlas.

  python3 tools/art/war_art.py sheet <out.png> [group]   a contact sheet for review (group: ash, brood, host, def, field)
  python3 tools/art/war_art.py page                      writes assets/war.png and src/gfx/war-meta.js

Sizes: Ashgrave about twelve people tall on the ground (the design's section 5), his parts at the same scale as his
whole; the brood's wyrmlings a person and a half, the drakes about three, the slag-backed beasts about four; the host
and the realm's troops a person.
"""
import sys, os, json
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
REF = os.path.join(ROOT, 'docs', 'art', 'war')
sys.path.insert(0, os.path.join(ROOT, '.claude', 'skills', 'pixel-world-design', 'scripts'))
PERSON = 30

# ---------------------------------------------------------------- keying and splitting
def keyed(name):
    """The sheet with its magenta ground (and the magenta fringe the painter left round every edge) made clear."""
    a = np.asarray(Image.open(os.path.join(REF, name)).convert('RGBA')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mag = (r - g > 70) & (b - g > 70) & (np.abs(r - b) < 110) & (b > 110)       # magenta and its blends
    a[..., 3] = np.where(mag, 0, 255)
    return a

def pieces(a, min_px=4000):
    """The sheet's pieces: boxes of joined opaque pixels (a coarse grid's flood, so a piece's loose chips stay with it),
    largest first, as (x0, y0, x1, y1)."""
    al = a[..., 3] > 0; H, W = al.shape; S = 6
    gh, gw = (H + S - 1)//S, (W + S - 1)//S
    grid = np.zeros((gh, gw), bool)
    for y in range(gh):
        for x in range(gw):
            grid[y, x] = al[y*S:(y + 1)*S, x*S:(x + 1)*S].any()
    seen = np.zeros_like(grid); out = []
    for y in range(gh):
        for x in range(gw):
            if not grid[y, x] or seen[y, x]: continue
            st = [(y, x)]; seen[y, x] = True; ys, xs = [], []
            while st:
                cy, cx = st.pop(); ys.append(cy); xs.append(cx)
                for dy in (-2, -1, 0, 1, 2):
                    for dx in (-2, -1, 0, 1, 2):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < gh and 0 <= nx < gw and grid[ny, nx] and not seen[ny, nx]:
                            seen[ny, nx] = True; st.append((ny, nx))
            box = (min(xs)*S, min(ys)*S, min(W, (max(xs) + 1)*S), min(H, (max(ys) + 1)*S))
            if al[box[1]:box[3], box[0]:box[2]].sum() >= min_px: out.append(box)
    out.sort(key=lambda b: -(b[2] - b[0])*(b[3] - b[1]))
    return out

# ---------------------------------------------------------------- to the game's scale
def is_glow(rgb):
    """Ember, lava and the heart's light: bright, warm, saturated (kept out of the ramps, never outlined)."""
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return (r > 225) & (g > 120) & (b < 120) & (r - b > 140)

def downscale(a, k):
    """Area downscale of premultiplied colour; alpha cut at a half."""
    h, w = a.shape[:2]; nw, nh = max(1, round(w*k)), max(1, round(h*k))
    al = a[..., 3:4]/255.0; pre = np.concatenate([a[..., :3]*al, al*255], axis=2)
    im = Image.fromarray(np.clip(pre, 0, 255).astype(np.uint8), 'RGBA').resize((nw, nh), Image.BOX)
    s = np.asarray(im).astype(np.float32); A = s[..., 3:4]/255.0
    rgb = np.where(A > 0, s[..., :3]/np.maximum(A, 1e-6), 0)
    return np.concatenate([np.clip(rgb, 0, 255), np.where(A > .5, 255, 0)], axis=2)

def ramps(a, n):
    """The piece's colours brought to n of its own (median cut, no dither); glow pixels kept on their own few."""
    op = a[..., 3] > 0; rgb = a[..., :3].astype(np.uint8); glow = is_glow(a[..., :3]) & op
    out = rgb.copy()
    for mask, cn in ((op & ~glow, n), (glow, 6)):
        if mask.sum() < 2: continue
        px = rgb[mask].reshape(-1, 1, 3)
        q = Image.fromarray(px, 'RGB').quantize(colors=min(cn, len(px)), method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        out[mask] = np.asarray(q.convert('RGB')).reshape(-1, 3)
    return np.concatenate([out.astype(np.float32), a[..., 3:4]], axis=2), glow

def outline(a, glow):
    """A coloured outline: each new edge pixel a deep, cooler shade of the pixel it wraps (lighter on top, darker
    beneath); glows and one-pixel-thin parts left bare."""
    op = a[..., 3] > 0; H, W = op.shape; out = a.copy()
    pad = np.pad(op, 1); thin = op & ~(pad[:-2, 1:-1] | pad[2:, 1:-1]) | op & ~(pad[1:-1, :-2] | pad[1:-1, 2:])
    for y in range(H):
        for x in range(W):
            if op[y, x]: continue
            best = None
            for dy, dx, k in ((1, 0, .34), (0, -1, .28), (0, 1, .28), (-1, 0, .22)):      # the one above lights the rim, below darkens it
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and op[yy, xx] and not glow[yy, xx] and not thin[yy, xx]:
                    best = (yy, xx, k); break
            if best:
                c = a[best[0], best[1], :3]*best[2]; c = c + np.array([4, 0, 10])      # deep and a touch cooler, never black
                out[y, x, :3] = np.clip(c, 14, 255); out[y, x, 3] = 255
    return out

def make(a, box, height, n=40, flip=False):
    """One piece from box at the given height in px."""
    x0, y0, x1, y1 = box; cut = a[y0:y1, x0:x1]
    al = cut[..., 3] > 0; ys, xs = np.where(al); cut = cut[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    d = downscale(cut, height/cut.shape[0])
    q, glow = ramps(d, n); o = outline(np.pad(q, ((1, 1), (1, 1), (0, 0))), np.pad(glow, 1))
    im = Image.fromarray(o.astype(np.uint8), 'RGBA')
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im

# ---------------------------------------------------------------- the pieces
H_ASH = PERSON*12      # Ashgrave standing, wings up, about twelve people
def ash_set():
    """Ashgrave: the whole poses and every part intact and broken, all at one scale (his side view's height)."""
    out = []
    side = keyed('ash_side.png'); sb = pieces(side)[0]; k = H_ASH/(sb[3] - sb[1])      # the scale every part shares
    def at(name, box, src, flip=False): out.append((name, make(src, box, round((box[3] - box[1])*k), flip=flip)))
    at('ash_side', sb, side)
    sfb = keyed('ash_side_front_back.png'); P = sorted(pieces(sfb)[:3], key=lambda b: (b[1] > 450, b[0]))      # side, front, back
    k2 = H_ASH*.9/(P[0][3] - P[0][1])
    for nm, b in zip(['ash_side_b', 'ash_front', 'ash_back'], P): out.append((nm, make(sfb, b, round((b[3] - b[1])*k2))))
    fl = keyed('ash_flight.png'); b = pieces(fl)[0]; out.append(('ash_flight', make(fl, b, round(H_ASH*1.05))))
    ub = keyed('ash_unbound.png'); b = pieces(ub)[0]; out.append(('ash_unbound', make(ub, b, round(H_ASH*1.02))))
    fr = keyed('ash_front.png'); b = pieces(fr)[0]; out.append(('ash_front_b', make(fr, b, round(H_ASH*.85))))
    # the parts: left the whole, right the broken (each part's own sheet, at the whole's scale by the part's size in it)
    PART_H = {'ash_part_wing.png': ('wing', .62), 'ash_part_claw.png': ('claw', .26), 'ash_part_tail.png': ('tail', .36), 'ash_part_head.png': ('head', .30), 'ash_part_head_b.png': ('headb', .30)}
    for f, (nm, frac) in PART_H.items():
        s = keyed(f); B = sorted(pieces(s)[:2], key=lambda b: b[0])
        for tag, b in zip(['', '_broken'], B): out.append((f'ash_{nm}{tag}', make(s, b, round(H_ASH*frac))))
    s = keyed('ash_part_heart.png'); B = sorted(pieces(s)[:2], key=lambda b: b[0])
    for tag, b in zip(['', '_dim'], B): out.append((f'ash_heart{tag}', make(s, b, round(H_ASH*.26))))
    return out

def host_set():
    """The brood and the Cult's host at the game's scale (a person PERSON px): each sheet's pieces left to right
    (a figure's front, then its back), sized by what a person is beside them."""
    out = []
    H = {'brood_wyrmling': [PERSON*2.1], 'brood_drake': [None, PERSON*5.2], 'brood_slagback': [PERSON*8],      # the slagback with its carriage, riders a person high
         'host_spear': [PERSON*1.25]*2, 'host_firecaller': [PERSON*1.12]*2, 'host_standard': [PERSON*1.45]*2,
         'host_captain': [PERSON*1.3]*2, 'host_champion': [PERSON*1.45]*2, 'host_ashhound': [PERSON*.95]}
    for f, hs in H.items():
        a = keyed(f + '.png'); B = sorted(pieces(a)[:len(hs)], key=lambda b: b[0])
        if f == 'brood_drake':      # the crouch at the standing drake's own scale
            k = hs[1]/(B[1][3] - B[1][1]); hs = [(B[0][3] - B[0][1])*k, hs[1]]
        tags = ['', '_back'] if f.startswith('host_') and len(hs) == 2 else ['_crouch', ''] if f == 'brood_drake' else ['']
        for b, h, t in zip(B, hs, tags): out.append((f + t, make(a, b, round(h))))
    return out

GROUPS = {'ash': ash_set, 'host': host_set}

def main(argv):
    if len(argv) >= 2 and argv[0] == 'rig':
        return rig_preview(argv[1])
    if len(argv) >= 2 and argv[0] == 'sheet':
        from pixelkit import contact_sheet
        items = GROUPS[argv[2] if len(argv) > 2 else 'ash']()
        contact_sheet(items, argv[1], scale=1, bg='#3c4a2e', cols=4)
        for nm, im in items: print(nm, im.size)
        return
    print(__doc__)


# ---------------------------------------------------------------- the rig (side view): Ashgrave in moving parts
from PIL import ImageDraw
# cuts on ash_side.png (its own pixels): the wings above the back line (drawn instead from the wing sheet, pivoting at the
# shoulder), the head and neck above the shoulders, the tail and its club behind the rump, the near foreleg; each with
# its pivot (where it turns on the body) in the sheet's pixels
BACK = [(0, 585), (300, 585), (440, 650), (560, 560), (640, 545), (720, 515), (820, 460), (850, 395), (950, 390), (1030, 380), (1035, 300), (1060, 112), (1250, 105), (1250, 0), (0, 0)]
CUTS = {      # each part beyond its joint line (across the limb, along a row of scales), and OVER, the band past the joint
  # it keeps so a turned part never opens a gap (the body keeps that band too, under it)
  'head': ([(1035, 300), (1060, 112), (1250, 105), (1499, 0), (1499, 560), (1360, 520), (1085, 410)], (1210, 470)),
  'tail': ([(0, 585), (300, 585), (440, 650), (548, 562), (470, 780), (470, 1049), (0, 1049)], (520, 680)),
  'fore': ([(975, 705), (1160, 690), (1185, 760), (1205, 1049), (955, 1049)], (1070, 700)),
}
OVER = 14
WINGTIPS = [[(225, 560), (285, 560), (285, 628), (225, 628)], [(365, 560), (430, 560), (430, 648), (365, 648)], [(1035, 100), (1100, 100), (1100, 175), (1035, 175)]]
def poly_mask(shape, pts):
    m = Image.new('L', (shape[1], shape[0]), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 0

def rig_parts():
    """The side view cut into its layers at the game's scale, with pivots in the layer's own pixels: {name: (img, pivot, at)}
    where at is the layer's top-left on the body's sheet (so the parts sit where they were cut)."""
    side = keyed('ash_side.png'); sb = pieces(side)[0]; k = H_ASH/(sb[3] - sb[1]); out = {}
    taken = poly_mask(side.shape, BACK)
    for tip in WINGTIPS: taken |= poly_mask(side.shape, tip)      # the near wing's hanging tips (drawn by the wing layer)
    keep = taken.copy()
    for nm, (poly, pv) in CUTS.items():
        m = poly_mask(side.shape, poly) & ~keep
        grown = m.copy()      # the overlap: the part reaches OVER pixels back past its joint (the body keeps that band)
        for _ in range(OVER): g2 = grown.copy(); g2[1:] |= grown[:-1]; g2[:-1] |= grown[1:]; g2[:, 1:] |= grown[:, :-1]; g2[:, :-1] |= grown[:, 1:]; grown = g2
        grown &= ~keep
        if nm == 'tail': grown &= ~poly_mask(side.shape, [(462, 765), (700, 765), (700, 1049), (462, 1049)])      # (the overlap only at the rump, never along the rear leg)
        layer = side.copy(); layer[..., 3] = np.where(grown, layer[..., 3], 0); taken |= m
        out[nm] = layer, pv
    body = side.copy(); body[..., 3] = np.where(taken, 0, body[..., 3]); out['body'] = body, (0, 0)
    tb = out['tail'][0].copy(); club = poly_mask(side.shape, [(0, 560), (305, 560), (305, 795), (0, 795)]); tb[..., 3] = np.where(club, 0, tb[..., 3])
    yy, xx = np.mgrid[0:side.shape[0], 0:side.shape[1]]; stub = (np.hypot(xx - 118, yy - 806) < 26) & (tb[..., 3] > 0)
    tb[..., 0] = np.where(stub, 255, tb[..., 0]); tb[..., 1] = np.where(stub, np.clip(150 + (26 - np.hypot(xx - 118, yy - 806))*3, 0, 230), tb[..., 1]); tb[..., 2] = np.where(stub, 60, tb[..., 2])
    for _ in range(3):      # what the cut left one or two pixels wide (a sliver of the club's spikes) taken away too
        al = tb[..., 3] > 0; n = sum(np.roll(np.roll(al, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - al
        tb[..., 3] = np.where(al & (n < 4), 0, tb[..., 3])
    out['tail_broken'] = tb, out['tail'][1]
    fb = out['fore'][0].copy(); r_, g_, b_ = fb[..., 0], fb[..., 1], fb[..., 2]; op = fb[..., 3] > 0
    talon = op & (r_ > 150) & (g_ > 120) & (b_ > 80) & (yy > 900)                 # the cream talons below the toes
    snap = talon & (yy > 935)                                                    # the tips gone
    fb[..., 3] = np.where(snap, 0, fb[..., 3]); stub = talon & ~snap
    for ch, v in ((0, .55), (1, .45), (2, .45)): fb[..., ch] = np.where(stub, fb[..., ch]*v, fb[..., ch])
    crack = op & (np.abs((xx - 1040) - (yy - 760)*.35) < 3) & (yy > 760) & (yy < 900)
    fb[..., 0] = np.where(crack, 255, fb[..., 0]); fb[..., 1] = np.where(crack, 150, fb[..., 1]); fb[..., 2] = np.where(crack, 50, fb[..., 2])
    out['fore_broken'] = fb, out['fore'][1]
    res = {}
    for nm, (layer, pv) in out.items():
        al = out[nm.replace('_broken', '')][0][..., 3] > 0; ys, xs = np.where(al); x0, y0 = xs.min(), ys.min(); cut = layer[y0:ys.max() + 1, x0:xs.max() + 1]      # (a broken part cut on its whole part's box, so it sits where the whole one did)
        d = downscale(cut, k); q, glow = ramps(d, 40); o = outline(np.pad(q, ((1, 1), (1, 1), (0, 0))), np.pad(glow, 1))
        res[nm] = (Image.fromarray(o.astype(np.uint8), 'RGBA'), ((pv[0] - x0)*k + 1, (pv[1] - y0)*k + 1), ((x0 - sb[0])*k - 1, (y0 - sb[1])*k - 1))
    res['tail_broken'] = (res['tail_broken'][0], res['tail'][1], res['tail'][2]); res['fore_broken'] = (res['fore_broken'][0], res['fore'][1], res['fore'][2])      # (the same pivot and place as the whole tail)
    # the wing from its own sheet (intact and torn): flipped to sweep back from a right-facing body; its shoulder pivot
    s = keyed('ash_part_wing.png'); B = sorted(pieces(s)[:2], key=lambda b: b[0])
    for tag, b in zip(['', '_broken'], B):
        im = make(s, b, round(H_ASH*.62)).transpose(Image.FLIP_LEFT_RIGHT); res['wing' + tag] = (im, (im.width - im.width*.17, im.height*.14), None)
    for f, nm in (('ash_part_head.png', 'headp'), ('ash_part_claw.png', 'claw'), ('ash_part_tail.png', 'tailp')):
        s = keyed(f); B = sorted(pieces(s)[:2], key=lambda b: b[0]); res[nm + '_broken'] = (make(s, B[1], round(H_ASH*{'headp': .3, 'claw': .26, 'tailp': .36}[nm])), None, None)
    res['shoulder'] = (None, ((860 - sb[0])*k, (440 - sb[1])*k), None)
    return res

WING_ANG = float(os.environ.get('WING_ANG', -60))
def rig_frame(R, beat=0., neck=0., tail=0., step=0., broken=(), unbound=False):
    """One drawn frame of the rig (a preview of what view/warview.js draws): the far wing, the tail, the body, the near
    foreleg, the head, the near wing; beat -1 (down) to 1 (up), neck and tail in degrees, step the foreleg's swing."""
    body, _, _ = R['body']; W, Hh = body.width + 700, body.height + 600; c = Image.new('RGBA', (W, Hh), (0, 0, 0, 0)); ox, oy = 350, 330
    sx, sy = R['shoulder'][1]
    def put(im, pv, at, ang, dark=0.):
        if im is None: return
        if dark: a = np.asarray(im).astype(np.float32); a[..., :3] *= 1 - dark; a[..., 2] += 12*dark; im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
        big = Image.new('RGBA', (im.width*3, im.height*3)); big.paste(im, (im.width, im.height)); px, py = pv[0] + im.width, pv[1] + im.height
        r = big.rotate(ang, center=(px, py), resample=Image.NEAREST)
        c.alpha_composite(r, (int(round(ox + at[0] - px)), int(round(oy + at[1] - py))) if at else (0, 0))
    def wing(far):
        k = 'wing_broken' if ('wingL' if far else 'wingR') in broken else 'wing'; im, pv, _ = R[k]
        put(im, pv, (sx + (40 if far else 0), sy - (14 if far else 0)), WING_ANG - beat*34 + (6 if far else 0), .32 if far else 0)
    wing(True)
    ti, tp, ta = R['tail_broken' if 'tail' in broken else 'tail']; put(ti, tp, (ta[0] + tp[0], ta[1] + tp[1]), tail)
    c.alpha_composite(body, (ox + int(R['body'][2][0]), oy + int(R['body'][2][1])))
    fi, fp, fa = R['fore_broken' if 'claws' in broken else 'fore']; put(fi, fp, (fa[0] + fp[0], fa[1] + fp[1]), step)
    hi, hp, ha = R['head']; put(hi, hp, (ha[0] + hp[0], ha[1] + hp[1]), neck)
    if 'jaw' in broken:      # the cracked jaw: the head sheet's broken head over the head, at its size
        hb = R['headp_broken'][0]; A = np.asarray(hb).astype(np.float32); Bh = np.asarray(hi).astype(np.float32); ma, mb = A[..., 3] > 0, Bh[..., 3] > 0
        for ch in range(3): A[..., ch] = np.where(ma, (A[..., ch] - A[..., ch][ma].mean())*(Bh[..., ch][mb].std()/max(1, A[..., ch][ma].std())) + Bh[..., ch][mb].mean(), A[..., ch])
        hb = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8), 'RGBA'); hb = hb.resize((round(hi.width*1.05), round(hi.width*1.05*hb.height/hb.width)), Image.NEAREST)
        c.alpha_composite(hb, (int(ox + ha[0] + hi.width - hb.width + 6), int(oy + ha[1] + hi.height*.22)))
    wing(False)
    return c.crop(c.getbbox())

def rig_preview(path):
    from pixelkit import contact_sheet
    R = rig_parts(); items = [(n, R[n][0]) for n in ('body', 'head', 'tail', 'fore', 'wing', 'wing_broken')]
    for nm, kw in (('wings up', {'beat': 1}), ('wings level', {'beat': 0}), ('wings down', {'beat': -1}), ('neck down, tail lash', {'neck': -12, 'tail': 14, 'step': -6}),
                   ('a wing broken', {'beat': .3, 'broken': ('wingL', 'wingR')}), ('the claws broken', {'broken': ('claws',)}), ('the tail broken', {'broken': ('tail',)}), ('the jaw broken', {'broken': ('jaw',)}), ('all five broken', {'beat': -.4, 'broken': ('wingL', 'wingR', 'claws', 'tail', 'jaw')})):
        items.append((nm, rig_frame(R, **kw)))
    contact_sheet(items, path, scale=1, bg='#3c4a2e', cols=3)

if __name__ == '__main__':
    main(sys.argv[1:])
