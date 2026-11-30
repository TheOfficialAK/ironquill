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

LIVERY = {'realm': None, 'crimson': (170, 30, 40), 'forest': (40, 110, 55), 'sable': (40, 36, 44)}      # examples: a house's or a town's colour in place of the realm's blue
def livery(im, col):
    """The realm's blue cloth (tabard, sash, plume, shield field) in a company's colour, by the blue's own light; the
    gold, steel and leather untouched."""
    if col is None: return im
    a = np.asarray(im).astype(np.float32).copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    blue = (a[..., 3] > 0) & (b > r + 18) & (b > g + 8)
    v = ((r + g + b)/3)/110.0; c = np.array(col, np.float32)
    for ch in range(3): a[..., ch] = np.where(blue, np.clip(c[ch]*v + (v > 1.25)*(v - 1.25)*90, 0, 255), a[..., ch])
    return Image.fromarray(a.astype(np.uint8), 'RGBA')

def def_set():
    """The realm's troops at the game's scale, front and back, in the realm's blue and gold and in three example companies' colours."""
    out = []
    for f, h in (('def_militia', PERSON*1.32), ('def_knight', PERSON*1.32), ('def_crossbow', PERSON*1.12)):
        a = keyed(f + '.png'); B = sorted(pieces(a)[:2], key=lambda b: b[0])
        for b, t in zip(B, ['', '_back']):
            im = make(a, b, round(h))
            for nm, col in LIVERY.items(): out.append((f'{f}{t}_{nm}', livery(im, col)))
    return out

GROUPS = {'ash': ash_set, 'host': host_set, 'def': def_set}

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
# The whole side pose is brought to the game's scale once (ramps and outline as every pose), then cut into layers on
# that image: every layer keeps the pose's own pixels, so the rig never shifts his colour and no outline runs along a
# cut. Each part keeps a band past its joint (OV px of the body's pixels under it) so a turned part never opens a gap.
# Cuts and pivots are given in ash_side.png's own pixels.
from PIL import ImageDraw
BACK = [(0, 585), (300, 585), (440, 650), (560, 560), (640, 545), (720, 515), (820, 460), (850, 395), (950, 390), (1030, 380), (1035, 300), (1060, 112), (1250, 105), (1250, 0), (0, 0)]
WINGTIPS = [[(225, 560), (285, 560), (285, 628), (225, 628)], [(365, 560), (430, 560), (430, 648), (365, 648)], [(1035, 100), (1100, 100), (1100, 175), (1035, 175)]]
CUTS = [      # in order (a later cut takes what it covers): name, polygon, pivot, drawn behind the body
  ('tail', [(0, 585), (300, 585), (440, 650), (548, 562), (470, 780), (470, 1049), (0, 1049)], (520, 680), True),
  ('hindF', [(745, 770), (905, 745), (965, 880), (965, 1049), (725, 1049), (735, 880)], (850, 775), True),
  ('foreF', [(1185, 760), (1265, 690), (1420, 880), (1420, 1049), (1205, 1049)], (1225, 745), True),
  ('hind', [(600, 640), (800, 615), (815, 735), (705, 825), (680, 1049), (440, 1049), (452, 905), (530, 850), (565, 760)], (705, 685), False),
  ('fore', [(975, 705), (1160, 690), (1185, 760), (1205, 1049), (955, 1049)], (1070, 700), False),
  ('head', [(1035, 300), (1060, 112), (1250, 105), (1499, 0), (1499, 560), (1360, 520), (1085, 410)], (1210, 470), False),
]
OV = 5; MARGIN = 24
def poly_mask(shape, pts):
    m = Image.new('L', (shape[1], shape[0]), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return np.asarray(m) > 0

def palette_of(a):
    op = a[..., 3] > 0; gl = is_glow(a[..., :3]) & op
    return np.unique(a[op & ~gl][:, :3], axis=0), np.unique(a[gl][:, :3], axis=0)

def remap(a, P):
    """A piece from another sheet brought onto the pose's own colours (nearest of the pose's ramps; glow to its glows)."""
    a = a.copy(); op = a[..., 3] > 0; gl = is_glow(a[..., :3]) & op
    for m, pal in ((op & ~gl, P[0]), (gl, P[1])):
        if not m.any() or not len(pal): continue
        px = a[m][:, :3]; d = ((px[:, None, :] - pal[None, :, :])**2).sum(2); a[m, :3] = pal[d.argmin(1)]
    return a

def grow(m, n):
    for _ in range(n): g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; m = g
    return m

def grey(a, mask, k=.8):
    """Ember light gone out: warm pixels to an ashen grey-brown."""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; warm = mask & (a[..., 3] > 0) & (r > 140) & (g > 60) & (r - b > 55) & (g > b - 12)
    v = (.3*r + .59*g + .11*b)*k
    for ch, t in ((0, 1.0), (1, .86), (2, .82)): a[..., ch] = np.where(warm, v*t, a[..., ch])
    return a

def rig_parts():
    """Every layer as a full-size RGBA array on the pose's own canvas (so it sits where it was cut), with its pivot."""
    side = keyed('ash_side.png'); sb = pieces(side)[0]; cut = side[sb[1]:sb[3], sb[0]:sb[2]]
    al = cut[..., 3] > 0; ys, xs = np.where(al); ox, oy = sb[0] + xs.min(), sb[1] + ys.min(); cut = cut[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = H_ASH/cut.shape[0]; d = downscale(cut, k); q, glow = ramps(d, 40)
    O = outline(np.pad(q, ((1, 1), (1, 1), (0, 0))), np.pad(glow, 1)); P = palette_of(O); O = np.pad(O, ((MARGIN, MARGIN), (MARGIN, MARGIN), (0, 0)))      # room for what flies off a broken part
    G = lambda pt: ((pt[0] - ox)*k + 1 + MARGIN, (pt[1] - oy)*k + 1 + MARGIN)
    gp = lambda pts: [G(p) for p in pts]
    op = O[..., 3] > 0; L = np.where(op, 1, 0)      # 0 nothing, 1 body, 2+ the cuts
    gone = poly_mask(O.shape, gp(BACK))
    for t in WINGTIPS: gone |= poly_mask(O.shape, gp(t))
    L[gone] = 0
    # the outline pixels just outside a cut wing belong to the wing (gone with it)
    L[(L == 1) & grow(gone & op, 1) & ~grow(op & ~gone & ~grow(gone, 1), 1)] = 0
    for i, (nm, poly, pv, back) in enumerate(CUTS): L[poly_mask(O.shape, gp(poly)) & (L > 0)] = i + 2
    R = {'_k': k, '_P': P, '_size': O.shape[:2], '_G': G}
    keep = L == 1; crease = np.zeros_like(keep)      # the body keeps each leg's hip in deep shadow: a turning leg shows a crease, never the ground
    yy, xx = np.mgrid[0:O.shape[0], 0:O.shape[1]]
    for i, (nm, poly, pv, back) in enumerate(CUTS):
        if nm in ('hind', 'fore', 'hindF', 'foreF'):
            m = L == i + 2; px, py = G(pv); reach = (yy[m].max() - py)*.72
            hip = grow(m & (np.hypot(xx - px, yy - py) < reach), 1) & op & ~keep
            if back: keep |= hip      # (a far leg's hip in its own colours: the body covers it when still)
            else: crease |= hip
    body = O.copy(); body[crease, :3] = body[crease, :3]*.38 + np.array([6, 2, 14]); keep |= crease
    body[..., 3] = np.where(keep, 255, 0); R['body'] = (body, (0, 0), False)
    for i, (nm, poly, pv, back) in enumerate(CUTS):
        m = L == i + 2; band = grow(m, OV) & (L == 1) & ~poly_mask(O.shape, gp([(462, 765), (700, 765), (700, 1049), (462, 1049)])) if nm == 'tail' else grow(m, OV) & (L == 1)
        band &= ~grow(~op, 2)      # (never the body's own edge: turned, it would stick out into the air)
        lay = O.copy(); hid = np.zeros_like(m)
        if nm == 'tail':      # the tail's run behind the hind leg, in shadow: seen only as the leg steps away
            hid = grow(m, 7) & (L == [c[0] for c in CUTS].index('hind') + 2); lay[hid, :3] = lay[hid, :3]*.42 + np.array([6, 2, 14])
        lay[..., 3] = np.where(m | band | hid, 255, 0); R[nm] = (lay, G(pv), back)
    # ---- the wings from their own sheet, on the pose's colours
    s = keyed('ash_part_wing.png'); B = sorted(pieces(s)[:2], key=lambda b: b[0])
    for tag, b in zip(['', '_broken'], B):
        im = np.asarray(make(s, b, round(H_ASH*.62)).transpose(Image.FLIP_LEFT_RIGHT)).astype(np.float32); im = remap(im, P)
        R['wing' + tag] = (im, (im.shape[1]*.83, im.shape[0]*.14), None)
    R['shoulder'] = G((860, 440))
    R.update(breaks(R, O, L, G, gp))
    return R

def breaks(R, O, L, G, gp):
    """Each part broken so it reads at a glance at the game's zoom."""
    out = {}; H, W = O.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; P = R['_P']
    # -- the tail: the club and the end of the tail gone, a ragged stump of cracked rock lit from inside, chips falling
    tl, pv, back = R['tail']; tb = tl.copy()
    club = poly_mask(tb.shape, gp([(0, 560), (305, 560), (305, 792), (0, 792)])); tb[..., 3] = np.where(club, 0, tb[..., 3])
    ex = int(G((170, 0))[0]); tb[:, :ex, 3] = 0      # the tail broken through where it curls up to the club; the face to the left
    col = np.where(tb[:, ex + 1, 3] > 0)[0]; cy, thick = (col.min() + col.max())/2, col.max() - col.min()
    tb = stump(tb.transpose(1, 0, 2), cy, ex, thick, P).transpose(1, 0, 2)      # (stump paints a face pointing up: the tail on its side)
    em = P[1][np.argsort(P[1].sum(1))]; dk = P[0][np.argsort(P[0].sum(1))]
    rk = P[0][(P[0].sum(1) > 160) & (P[0].sum(1) < 420)]; rk = rk[np.argsort(rk.sum(1))]
    for i, (dx, dy) in enumerate(((-4, 6), (-2, 12), (-7, 15), (0, 19), (-5, 22))):      # chips falling away from the break, the lower the further gone
        x, y = ex + dx, int(cy + thick*.2) + dy
        for X, Y in ((x - 1, y), (x + 2, y), (x, y - 1), (x + 1, y - 1), (x, y + 2), (x + 1, y + 2)):
            if 0 <= Y < tb.shape[0] and 0 <= X < tb.shape[1] and tb[Y, X, 3] == 0: tb[Y, X] = [*dk[0], 255]
        tb[y:y + 2, x:x + 2] = [*rk[-1 - i % 3], 255]; tb[y + 1, x + 1] = [*rk[len(rk)//3], 255]
    for i, (dx, n) in enumerate(((1, 5), (3, 8), (5, 4))):      # embers dripping from the stump's underside
        x = ex + dx; y0 = int(cy + thick*.3)
        for t in range(n):
            y = y0 + t*2 + (t > 2)
            if tb[y, x, 3] == 0: tb[y, x] = [*em[-1 if t < 2 else len(em)//2 if t < 4 else len(em)//4], 255]
    out['tail_broken'] = (tb, pv, back)
    # -- the near foreleg: the talons chipped to stubs, the scales cracked across in ember X's and a split up the shin
    fl, pv, back = R['fore']; fb = fl.copy(); opf = fb[..., 3] > 0
    r, g, b = fb[..., 0], fb[..., 1], fb[..., 2]; talon = opf & (r > 150) & (g > 115) & (b > 75) & (yy > G((0, 905))[1])
    snap = np.zeros_like(talon)      # each talon snapped off at about half its length (its outline with it), a blunt chipped end left
    tal2 = grow(talon, 1) & opf      # (the talon with its outline, so no strand of it is left hanging)
    for x in range(W):
        ys_ = np.where(tal2[:, x])[0]
        if len(ys_) < 2: continue
        bot = np.where(opf[:, x])[0].max(); cut = int(ys_.min() + (bot - ys_.min())*.22)      # (stubs: under a quarter of the talon left)
        snap[cut + 1:bot + 1, x] = opf[cut + 1:bot + 1, x]
    fb[..., 3] = np.where(snap, 0, fb[..., 3]); opf = fb[..., 3] > 0; dark = P[0][np.argsort(P[0].sum(1))]
    end = snap & np.roll(opf, 1, 0); fb[end] = [*dark[1], 255]      # the chipped end's edge
    stub = talon & ~snap & np.roll(snap, -2, 0); fb[stub, :3] = dark[len(dark)//2]
    em = P[1][np.argsort(P[1].sum(1))] if len(P[1]) else np.array([[200, 70, 20], [255, 150, 40], [255, 230, 120]])
    def lit(x, y, c):
        if 0 <= y < H and 0 <= x < W and opf[y, x]: fb[y, x, :3] = c
    for (cx, cy) in ((1035, 790), (1120, 880), (1065, 960)):      # X cracks across the scales, lit from inside
        gx, gy = map(int, G((cx, cy)))
        for t in range(-6, 7):
            for (x, y) in ((gx + t, gy + t), (gx + t, gy - t)): lit(x, y, em[-1] if abs(t) < 3 else em[len(em)//2]); lit(x, y + 1, dark[1]) if abs(t) > 1 else None
    rng = np.random.default_rng(7); x, y = map(int, G((1025, 735)))      # a jagged split down the shin, branching
    for i in range(int(G((0, 935))[1] - y)):
        y += 1; x += int(rng.choice([-1, 0, 0, 1])) if i % 2 else 0; lit(x - 1, y, em[len(em)//2]); lit(x, y, em[-1]); lit(x + 1, y, em[-2]); lit(x + 2, y, dark[1])      # (a bright line, two pixels and a glow)
        if i in (9, 22):
            bx, by = x, y
            for j in range(6): bx += 1; by += int(rng.random() < .5); lit(bx, by, em[len(em)//3])
    out['fore_broken'] = (fb, pv, back)
    # -- the jaw: the head sheet's broken head (jaw hanging cracked open) over the skull, the throat and neck gone grey, the eye dim
    hl, pv, back = R['head']; hb = grey(hl.copy(), hl[..., 3] > 0)
    gx0, gy0 = G((1105, 120)); gx1, gy1 = G((1482, 395))      # the skull in the pose
    s = keyed('ash_part_head_b.png'); B = sorted(pieces(s)[:2], key=lambda b: b[0])
    hd = np.asarray(make(s, B[1], round((gy1 - gy0)*1.32))).astype(np.float32); hd = grey(remap(hd, P), hd[..., 3] > 0, .75)
    clear = (xx > gx0 + (gx1 - gx0)*.3) & (yy < gy0 + (gy1 - gy0)*.62) & (yy > gy0 - 4)      # the old skull taken out under the new one
    hb[..., 3] = np.where(clear, 0, hb[..., 3])
    hb = paste(hb, hd, int(gx1 - hd.shape[1] + 3), int(gy0 - 2)); out['head_broken'] = (hb, pv, back)
    bd, bpv, bb = R['body']; out['body_jaw'] = (grey(bd.copy(), poly_mask(bd.shape, gp([(1080, 380), (1380, 380), (1380, 720), (1080, 720)]))), bpv, bb)      # the throat's glow out on the chest too
    return out

def stump(a, ex, ey, thick, P):
    """The tail broken off where the club was (the face pointing up): a ragged end of cracked rock lit from inside,
    charred at the rim, cracks running back down the tail, chips and embers falling from it."""
    a = a.copy(); H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; op = a[..., 3] > 0
    em = P[1][np.argsort(P[1].sum(1))] if len(P[1]) else np.array([[200, 70, 20], [255, 150, 40], [255, 230, 120]])
    dark = P[0][np.argsort(P[0].sum(1))]; half = thick/2
    for x in range(int(ex - half - 2), int(ex + half + 3)):      # the ragged face: a bite out of the top, deeper here and there
        bite = int(1 + 4*abs(np.sin(x*1.7)*np.cos(x*.6)) + 2*(abs(x - ex) > half*.6))
        a[:ey + bite, x, 3] = 0
    op = a[..., 3] > 0; top = np.full(W, -1)
    for x in range(W):
        c = np.where(op[:, x] & (yy[:, x] < ey + 10))[0]; top[x] = c.min() if len(c) else -1
    dface = np.where(op, yy - top[None, :].clip(0), 99); near = op & (np.abs(xx - ex) <= half + 1) & (top[None, :] >= 0)
    r = np.abs(xx - ex)/max(1, half)
    a[near & (dface <= 1), :3] = dark[1]                                          # the charred rim
    heat = (1 - r)*1.45 - dface/22      # lit from inside: hottest at the face's middle, cooling inward and outward
    a[near & (dface >= 1) & (heat > .15), :3] = em[len(em)//4]; a[near & (dface >= 1) & (heat > .4), :3] = em[len(em)//2]
    a[near & (dface >= 1) & (heat > .65), :3] = em[-2]; a[near & (dface >= 1) & (heat > .85), :3] = em[-1]
    for k, dx in enumerate((-half*.45, .5, half*.4)):      # cracks back down the tail, lit from inside
        for t in range(3, 12 - 2*k):
            x, y = int(round(ex + dx + np.sin(t*.9 + k)*1.2)), int(ey + t + 2)
            if 0 <= y < H and 0 <= x < W and op[y, x]: a[y, x, :3] = em[len(em)//2 if t < 7 else len(em)//4]
    rng = np.random.default_rng(int(ex*31 + ey))
    rock = P[0][(P[0].sum(1) > 160) & (P[0].sum(1) < 420)]; rock = rock[np.argsort(rock.sum(1))]
    for i in range(7):      # chips of rock breaking off, each a lit face and an outline
        cx, cy = int(ex + rng.uniform(-half*1.4, half*1.4)), int(ey - 3 - rng.uniform(0, 13))
        shape = [(0, 0), (1, 0), (0, 1), (1, 1)] + ([(2, 0), (2, 1)] if i % 3 == 0 else [(1, 2)] if i % 3 == 1 else [])
        for dx, dy in shape:
            for ox_, oy_ in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                x, y = cx + dx + ox_, cy + dy + oy_
                if 0 <= y < H and 0 <= x < W and a[y, x, 3] == 0: a[y, x] = [*dark[0], 255]
        for j, (dx, dy) in enumerate(shape):
            x, y = cx + dx, cy + dy
            if 0 <= y < H and 0 <= x < W: a[y, x] = [*rock[(len(rock) - 1 - j) if dy == 0 else len(rock)//3], 255]
    for i in range(5):
        x, y = int(ex + rng.uniform(-half, half)), int(ey - rng.uniform(4, 16))
        if 0 <= y < H and 0 <= x < W and a[y, x, 3] == 0: a[y, x] = [*em[-1 - i % 2], 255]
    return a
def tone(a, ref):
    """A piece's unlit colours brought to the tone of ref's (mean and spread per channel), its glow left alone."""
    a = a.copy(); ma = (a[..., 3] > 0) & ~is_glow(a[..., :3]); mb = (ref[..., 3] > 0) & ~is_glow(ref[..., :3])
    for ch in range(3):
        x = a[..., ch][ma]; y = ref[..., ch][mb]; a[..., ch] = np.where(ma, (a[..., ch] - x.mean())*(y.std()/max(1, x.std())) + y.mean(), a[..., ch])
    a[..., :3] = np.clip(a[..., :3], 0, 255); return a
def paste(dst, src, x, y):
    H, W = dst.shape[:2]; h, w = src.shape[:2]; out = dst.copy()
    sx0, sy0 = max(0, -x), max(0, -y); dx0, dy0 = max(0, x), max(0, y); w_ = min(w - sx0, W - dx0); h_ = min(h - sy0, H - dy0)
    if w_ <= 0 or h_ <= 0: return out
    s = src[sy0:sy0 + h_, sx0:sx0 + w_]; m = s[..., 3:4] > 0
    out[dy0:dy0 + h_, dx0:dx0 + w_] = np.where(m, s, out[dy0:dy0 + h_, dx0:dx0 + w_]); return out

def thin(m):
    """Zhang-Suen thinning of a mask to one-pixel lines."""
    m = m.copy().astype(np.uint8)
    def nbrs(x):
        P = [np.roll(np.roll(x, dy, 0), dx, 1) for dy, dx in ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]
        return P      # P2..P9 clockwise from north (np.roll by +1 on axis 0 brings the row above)
    while True:
        changed = False
        for step in (0, 1):
            P = nbrs(m); B = sum(P); A = sum(((P[i] == 0) & (P[(i + 1) % 8] == 1)).astype(np.uint8) for i in range(8))
            c1 = P[0]*P[2]*P[4] if step == 0 else P[0]*P[2]*P[6]; c2 = P[2]*P[4]*P[6] if step == 0 else P[0]*P[4]*P[6]
            kill = (m == 1) & (B >= 2) & (B <= 6) & (A == 1) & (c1 == 0) & (c2 == 0)
            if kill.any(): m[kill] = 0; changed = True
        if not changed: return m.astype(bool)

def label8(m):
    """8-connected components of a mask: (labels, sizes) with label 0 the background."""
    H, W = m.shape; lab = np.zeros((H, W), np.int32); sizes = [0]; n = 0
    ys, xs = np.nonzero(m)
    for y0, x0 in zip(ys, xs):
        if lab[y0, x0]: continue
        n += 1; lab[y0, x0] = n; st = [(y0, x0)]; k = 0
        while st:
            y, x = st.pop(); k += 1
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; st.append((yy, xx))
        sizes.append(k)
    return lab, sizes

def lava(a, seed, cell=17.0, belly=None):
    """The Old Flame Unbound: the scales darkened to red-black, split along their own crevices (the art's dark lines
    between scales and plates) by veins lit from inside: gathered and branching where the heat is (the belly, chest,
    throat and the joints, belly a region in the part's pixels), thick and white-hot at the heart of a gathering, thin
    and dull at its edge, none across the dark stretches between. Returns the part and its veins alone (for the pulse)."""
    from PIL import ImageFilter
    a = a.copy(); H, W = a.shape[:2]; op = a[..., 3] > 0; inner = op & ~grow(~op, 1)
    lum = a[..., :3].mean(2); lm = np.asarray(Image.fromarray(np.where(op, lum, 0).astype(np.uint8)).filter(ImageFilter.BoxBlur(3))).astype(np.float32)
    cnt = np.asarray(Image.fromarray((op*255).astype(np.uint8)).filter(ImageFilter.BoxBlur(3))).astype(np.float32)/255
    crev = inner & (lum < lm/np.maximum(cnt, .05)*.74)      # a pixel darker than its neighbourhood: a crevice between scales
    yy, xx = np.mgrid[0:H, 0:W]; rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.3, 6)
    heat = (np.sin(xx*.07 + ph[0])*np.sin(yy*.06 + ph[1]) + .6*np.sin((xx - yy)*.045 + ph[2]) + .45*np.sin(xx*.16 + yy*.11 + ph[3]))*.5
    if belly is not None: bx, by, br = belly; heat += 1.2*np.exp(-(((xx - bx)/br)**2 + ((yy - by)/(br*.8))**2))
    else: heat += .9*(yy/H - .5)
    al = op
    a[al, :3] = a[al, :3]*np.array([.6, .42, .45]) + np.array([12, 0, 2])
    LAVA = np.array([[120, 26, 12], [214, 74, 18], [255, 150, 36], [255, 228, 130]], np.float32)
    # joined veins, never specks: the heat's seeds grown along the crevice network so they meet, thinned to lines, runs
    # under eighteen pixels dropped; thick and white-hot where they gather and at junctions, fading at their ends
    crevL = inner & (lum < lm/np.maximum(cnt, .05)*.86)
    v = crev & (heat > .2)
    for _ in range(7): v = grow(v, 1) & (crevL | v)
    v = thin(v)
    lab, sizes = label8(v); v &= np.isin(lab, [i for i, n in enumerate(sizes) if n >= 18 and i > 0])
    nb = sum(np.roll(np.roll(v, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx)*v
    end = v & (nb <= 1); near = end.copy()
    for _ in range(2): near = grow(near, 1) & v
    junc = v & (nb >= 3)
    hot = grow(v & ((heat > .75) | junc), 1) & inner & grow(v, 1)
    veins = np.zeros_like(a)
    for m, c in ((v & ~near & (heat <= .45), LAVA[0]), (v & ~near & (heat > .45), LAVA[1]), (near, LAVA[0]*.85), (hot & ~near, LAVA[2]), (hot & ~near & ((heat > 1.05) | junc) & v, LAVA[3])):
        a[m, :3] = c; veins[m] = [*c, 255]
    return a, veins

def unbound(R):
    """Every part of the rig as the Unbound (veins gathered on the belly, chest, throat and the joints), its veins for the
    pulse, and the heart cage burning in the chest."""
    U = {}; G = R['_G']
    gather = {'body': ((1130, 650), 140), 'head': ((1290, 360), 90), 'fore': ((1070, 760), 55), 'hind': ((700, 720), 60), 'hindF': ((850, 790), 45), 'foreF': ((1230, 760), 45), 'tail': ((470, 700), 70)}
    for i, nm in enumerate(['body', 'tail', 'hindF', 'foreF', 'hind', 'fore', 'head']):
        a, pv, b = R[nm]; (cx, cy), r = gather[nm]; gx, gy = G((cx, cy)); lv, veins = lava(a, 11 + i, belly=(gx, gy, r*R['_k']))
        U[nm + '_u'] = (lv, pv, b); U[nm + '_v'] = (veins, pv, b)
    a, pv, b = R['wing_broken']; lv, veins = lava(a, 31); U['wing_u'] = (lv, pv, b)
    s = keyed('ash_part_heart.png'); B = sorted(pieces(s)[:2], key=lambda b: b[0])
    U['heart_u'] = (np.asarray(make(s, B[0], 30)).astype(np.float32), None, None); U['heart_at'] = R['_G']((1160, 640))
    return U

WING_ANG = -60
FAR_W = tuple(float(v) for v in os.environ.get('FAR_W', '40,-10,-40').split(','))      # the far wing: from the far shoulder, a little ahead and swept up past the near one
def rig_frame(R, beat=0., neck=0., tail=0., walk=None, breath=0., glow=0., broken=(), unbound=False):
    """One drawn frame (a preview of what view/warview.js draws): beat -1 down to 1 up; neck and tail in degrees (neck
    the head turned to its target); walk the step's phase 0..1 (all four legs, the body's bob); breath 0..1 (chest and
    flanks swell); glow 0..1 (the throat, belly and embers pulse); broken the parts gone."""
    Hh, Ww = R['_size']; c = Image.new('RGBA', (Ww + 260, Hh + 200), (0, 0, 0, 0)); ox, oy = 120, 120
    ground = Hh - 4; lift = lambda y: -(ground - y)*.014*breath      # the breath: everything above the feet rises a little
    sl = 'fore' in [] or 'claws' in broken
    def img(a): 
        a = a.copy()
        if glow: m = is_glow(a[..., :3]) & (a[..., 3] > 0); a[..., :3] = np.where(m[..., None], np.clip(a[..., :3]*(1 + .22*glow) + 18*glow, 0, 255), a[..., :3])
        return Image.fromarray(a.astype(np.uint8), 'RGBA')
    def put(nm, ang=0., dx=0., dy=0., dark=0.):
        if unbound and nm.split('_')[0] + '_u' in R: nm = nm.split('_')[0] + '_u'
        a, pv, _ = R[nm]
        if dark: a = a.copy(); a[..., :3] *= 1 - dark; a[..., 2] += 10*dark
        im = img(a); px, py = pv
        r = im.rotate(ang, center=(px, py), resample=Image.NEAREST) if ang else im
        c.alpha_composite(r, (int(round(ox + dx)), int(round(oy + dy + lift(py)))))
    def wing(far):
        a, pv, _ = R['wing_u' if unbound else 'wing_broken' if ('wingL' if far else 'wingR') in broken else 'wing']
        if far: a = a.copy(); a[..., :3] *= .68; a[..., 2] += 8
        im = img(a); big = Image.new('RGBA', (im.width*3, im.height*3)); big.paste(im, (im.width, im.height))
        px, py = pv[0] + im.width, pv[1] + im.height; sx, sy = R['shoulder']; sx += FAR_W[0] if far else 0; sy += FAR_W[1] if far else 0
        r = big.rotate(WING_ANG - beat*34 + (FAR_W[2] if far else 0), center=(px, py), resample=Image.NEAREST)
        c.alpha_composite(r, (int(round(ox + sx - px)), int(round(oy + sy - py + lift(sy)))))
    sw = (lambda ph: 8*np.sin(2*np.pi*ph)) if walk is not None else (lambda ph: 0)
    bob = -abs(np.sin(2*np.pi*walk))*2 if walk is not None else 0; w0 = walk or 0
    wing(True)
    put('tail_broken' if 'tail' in broken else 'tail', tail, dy=bob)
    put('hindF', sw(w0), dy=bob*.5); put('foreF', sw(w0 + .5), dy=bob*.5)
    put('body_jaw' if 'jaw' in broken else 'body', dy=bob)
    put('hind', sw(w0 + .5), dy=bob*.5)
    put('fore_broken' if 'claws' in broken else 'fore', sw(w0) + (-7 if 'claws' in broken else 0), dy=bob*.5 + (-6 if 'claws' in broken else 0))      # (broken, the foreleg held up off the ground: he favours it)
    put('head_broken' if 'jaw' in broken else 'head', neck, dy=bob)
    if unbound:      # the heart cage in the chest, its light pulsing with the breath
        hx, hy = R['heart_at']; c.alpha_composite(img(R['heart_u'][0]), (int(ox + hx - 15), int(oy + hy - 15 + bob + lift(hy))))
    wing(False)
    return c.crop(c.getbbox())

def rig_preview(path):
    from pixelkit import contact_sheet
    R = rig_parts(); R.update(unbound(R)); items = []
    for nm, kw in (('still', {}), ('wings up', {'beat': 1}), ('wings down', {'beat': -1}), ('breath in, glow up', {'breath': 1, 'glow': 1}),
                   ('head turned down, tail lash', {'neck': -12, 'tail': 14}), ('head up to a flier', {'neck': 14}),
                   ('walk 1/4', {'walk': 0}), ('walk 2/4', {'walk': .25}), ('walk 3/4', {'walk': .5}), ('walk 4/4', {'walk': .75}),
                   ('the near wing broken', {'beat': .3, 'broken': ('wingR',)}), ('the far wing broken', {'beat': .3, 'broken': ('wingL',)}), ('the claws broken', {'broken': ('claws',)}), ('the tail broken', {'broken': ('tail',)}),
                   ('the jaw broken', {'broken': ('jaw',)}), ('all five broken', {'beat': -.4, 'broken': ('wingL', 'wingR', 'claws', 'tail', 'jaw')}),
                   ('the Unbound', {'unbound': True}), ('the Unbound, wings up, glow', {'unbound': True, 'beat': 1, 'glow': 1, 'breath': 1}), ('the Unbound walking', {'unbound': True, 'walk': .25})):
        items.append((nm, rig_frame(R, **kw)))
    items.append(('the pose (for colour)', make(keyed('ash_side.png'), pieces(keyed('ash_side.png'))[0], H_ASH)))
    contact_sheet(items, path, scale=1, bg='#3c4a2e', cols=4)

def rig_labels(path):
    """A debug picture: which layer each pixel of the pose went to."""
    side = keyed('ash_side.png'); sb = pieces(side)[0]
    R = rig_parts(); Hh, Ww = R['_size']; c = np.zeros((Hh, Ww, 3), np.uint8) + 40
    cols = {'body': (200, 200, 200), 'tail': (80, 160, 255), 'hindF': (60, 90, 160), 'foreF': (150, 90, 40), 'hind': (90, 220, 90), 'fore': (255, 160, 60), 'head': (230, 80, 220)}
    for nm, col in cols.items():
        a = R[nm][0]; c[a[..., 3] > 0] = col
    Image.fromarray(c).resize((Ww*3, Hh*3), Image.NEAREST).save(path)

# ---------------------------------------------------------------- the field's pieces: the user's sheets cut into moving parts
def circle(cx, cy, r, n=24, xmax=None):
    pts = [(cx + r*np.cos(2*np.pi*i/n), cy + r*np.sin(2*np.pi*i/n)) for i in range(n)]
    return [(min(x, xmax) if xmax else x, y) for x, y in pts]
ENGINES = {      # sheet, height in px, parts (name, polygon, pivot, drawn: back / front), waving cloth boxes, flames
  'trebuchet': ('field_trebuchet.png', PERSON*5, [
      ('weight', [(1030, 205), (1365, 205), (1365, 535), (1030, 535)], (1200, 80), 'front'),
      ('post', [(1138, 20), (1238, 20), (1238, 720), (1138, 720)], None, 'base'),
      ('leg', [(990, 285), (1085, 285), (1255, 725), (1150, 725)], None, 'base'),
      ('arm', [(150, 25), (265, 25), (870, 140), (905, 160), (905, 285), (750, 255), (150, 105)], (990, 215), 'front'),
      ('sling', [(120, 100), (290, 100), (290, 525), (120, 525)], (205, 90), 'front'),
      ('stone', circle(204, 448, 78), (205, 90), 'front'),
      ('hub', [(895, 165), (1035, 165), (1035, 300), (895, 300)], (990, 215), 'top'),
      ('wheel', circle(385, 655, 100, xmax=432), (385, 655), 'top'),
      ('rope', [(515, 605), (560, 610), (775, 235), (745, 225)], None, 'base')],
    [(850, 665, 955, 875, 'hang')], None),
  'ballista': ('field_ballista.png', round(PERSON*2.1), [
      ('wheelBL', circle(285, 855, 84), (285, 855), 'back'),
      ('armL', [(445, 120), (600, 85), (870, 85), (945, 130), (940, 250), (820, 250), (700, 160), (530, 170), (500, 200), (445, 190)], (880, 180), 'front'),
      ('armR', [(1150, 250), (1295, 255), (1355, 420), (1365, 545), (1295, 548), (1280, 420), (1150, 350)], (1150, 300), 'front'),
      ('bolt', [(1100, 195), (1110, 95), (1320, 0), (1240, 170), (1150, 205)], None, 'base'),
      ('winch', circle(322, 605, 168, xmax=405), (322, 605), 'top'),
      ('wheelFL', circle(620, 852, 92), (620, 852), 'top'), ('wheelFR', circle(1200, 842, 74), (1200, 842), 'top')],      # (wheels: spokes and hub only, the round rim stays still)
    [(855, 580, 950, 850, 'hang')], None),
  'drake': ('brood_drake.png', round(PERSON*5.2), [      # the standing drake cut to fly (no flight sheet: the user's direction, its own standing art)
      ('wingF', [(1335, 30), (1490, 30), (1480, 300), (1390, 335), (1330, 335)], (1360, 325), 'back'),
      ('hindF', [(1265, 575), (1425, 575), (1430, 800), (1260, 800)], (1330, 585), 'back'),
      ('foreF', [(1585, 500), (1735, 520), (1760, 800), (1590, 800)], (1610, 520), 'back'),
      ('tail', [(690, 505), (900, 505), (1080, 470), (1120, 560), (1060, 640), (980, 700), (900, 790), (690, 790)], (1100, 520), 'back'),
      ('hind', [(1080, 470), (1260, 470), (1300, 600), (1240, 800), (980, 800), (990, 700), (1040, 610)], (1180, 500), 'front'),
      ('fore', [(1390, 470), (1580, 470), (1595, 800), (1385, 800)], (1450, 480), 'front'),
      ('wingN', [(690, 20), (1330, 20), (1330, 300), (1190, 325), (1090, 410), (950, 470), (800, 470), (690, 430)], (1235, 365), 'top')],
    [], None),
  'palisade': ('field_palisade.png', round(PERSON*3.6), [], [(440, 285, 560, 585, 'hang'), (1312, 262, 1428, 562, 'hang')], (1440, 300, 1630, 570)),
  'wagonwall': ('field_wagonwall.png', round(PERSON*2.1), [], [(60, 140, 200, 520, 'pennantL'), (1985, 150, 2140, 490, 'pennantR'), (1045, 305, 1155, 525, 'hang')], None),
}

def engine_parts(name):
    f, h, parts, cloth, fire = ENGINES[name]
    src = keyed(f)
    if name == 'drake': src[:, :712, 3] = 0      # (the crouching drake beside it on the sheet left out)
    sb = pieces(src)[0]; cut = src[sb[1]:sb[3], sb[0]:sb[2]]
    al = cut[..., 3] > 0; ys, xs = np.where(al); ox, oy = sb[0] + xs.min(), sb[1] + ys.min(); cut = cut[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = h/cut.shape[0]; d = downscale(cut, k); q, glow = ramps(d, 40)
    O = np.pad(outline(np.pad(q, ((1, 1), (1, 1), (0, 0))), np.pad(glow, 1)), ((MARGIN, MARGIN), (MARGIN, MARGIN), (0, 0)))
    G = lambda pt: ((pt[0] - ox)*k + 1 + MARGIN, (pt[1] - oy)*k + 1 + MARGIN)
    op = O[..., 3] > 0; L = np.where(op, 1, 0)
    for i, (nm, poly, pv, layer) in enumerate(parts): L[poly_mask(O.shape, [G(p) for p in poly]) & op] = i + 2
    for i, (nm, poly, pv, layer) in enumerate(parts):      # what is taken away whole (a rope let go, a bolt loosed) takes its outline too
        if nm in ('rope', 'bolt'): L[grow(L == i + 2, 2) & (L == 1)] = i + 2
    R = {'_O': O, '_G': G, '_k': k, '_parts': parts, '_cloth': [(G((a, b)), G((c, d_)), how) for a, b, c, d_, how in cloth], '_fire': (G(fire[:2]), G(fire[2:])) if fire else None}
    base = O.copy(); base[..., 3] = np.where((L == 1) | np.isin(L, [i + 2 for i, p in enumerate(parts) if p[3] == 'base']), 255, 0)
    for i, (nm, poly, pv, layer) in enumerate(parts):      # what a moving part leaves behind: the timber behind it, in shadow
        if layer in ('front', 'top') and pv and nm not in ('sling', 'stone', 'weight'):
            m = L == i + 2; hole = m & ~grow(~op, 2)
            if nm in ('arm', 'wingN', 'hind', 'fore'): yy, xx = np.mgrid[0:O.shape[0], 0:O.shape[1]]; px, py = G(pv); hole &= np.hypot(xx - px, yy - py) < 9      # (only at the hub or the joint: the rest swings through the air)
            base[hole, :3] = base[hole, :3]*.36 + np.array([8, 4, 12]); base[hole, 3] = 255
    R['base'] = base
    for i, (nm, poly, pv, layer) in enumerate(parts):
        lay = O.copy(); lay[..., 3] = np.where(L == i + 2, 255, 0); R[nm] = (lay, G(pv) if pv else None, layer)
    if name == 'trebuchet': treb_pivot(R, G)
    return R

def treb_pivot(R, G):
    """The trebuchet's true pivot (the main session's review, 30 Nov): the beam carried on past the axle to a short end (the
    sheet's own beam timber and iron band, continued along its line), the counterweight box hung from that end on iron
    straps, the post's gap behind it filled from the box's own planks; the box then hangs under the short end wherever the
    beam turns, swinging down through its arc as the long arm rises."""
    arm, hub, _ = R['arm']; hx, hy = hub; tx, ty = G((170, 60)); L = np.hypot(hx - tx, hy - ty); ux, uy = (hx - tx)/L, (hy - ty)/L
    H, W = arm.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; t = (xx - hx)*ux + (yy - hy)*uy; m = arm[..., 3] > 0
    seg = m & (t > -.55*L) & (t < -.30*L); sh = .55*L; out = arm.copy()
    ys, xs = np.where(seg); X = np.round(xs + sh*ux).astype(int); Y = np.round(ys + sh*uy).astype(int); ok = (X >= 0) & (X < W) & (Y >= 0) & (Y < H)
    keep = out[Y[ok], X[ok], 3] == 0; out[Y[ok][keep], X[ok][keep]] = arm[ys[ok][keep], xs[ok][keep]]      # the short end, the beam carried on past the axle
    S = (hx + .25*L*ux, hy + .25*L*uy); R['arm'] = (out, hub, 'front'); R['short'] = S
    _, _, lay = R['weight']; O = R['_O']; b = np.zeros_like(O)      # the box whole: built from its own clear right half (the frame hid the rest), in its planks' rhythm
    rx0, ry0 = map(int, G((1040, 205))); rx1, ry1 = map(int, G((1350, 530))); xa = int(G((1245, 0))[0]); edge = max(2, int(G((1075, 0))[0]) - rx0)
    period = max(4, int(G((1320, 0))[0]) - xa - edge)
    for x in range(rx0, rx1 + 1):
        src = x if x >= xa else rx1 - (x - rx0) if x < rx0 + edge else xa + edge + (x - rx0 - edge) % period
        col = O[ry0:ry1 + 1, src].copy(); rim = int(G((0, 300))[1]) - ry0
        if x < xa: col[:rim] = O[ry0:ry0 + rim, min(rx1, xa + (rx1 - x) % max(1, rx1 - xa))]      # (the heap of stones above the rim from the clear side, never the post)
        m = col[:, 3] > 0; b[ry0:ry1 + 1, x][m] = col[m]
    base = R['base']; p0, p1 = int(G((1140, 0))[0]), int(G((1236, 0))[0]) + 1; t0 = int(G((0, 160))[1]); per = 1      # the post where the box hung: its own timber carried down
    for y in range(ry0, min(ry1 + 1, int(G((0, 640))[1]))):
        for x in range(p0, p1):
            src = O[t0 + (y - ry0) % per, x]
            if src[3] > 0: base[y, x] = src
            elif base[y, x, 3] > 0: base[y, x, 3] = 0
    R['base'] = base
    bm = b[..., 3] > 0; ys, xs = np.where(bm); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    rows = [y for y in range(y0, y1 + 1) if (bm[y, x0:x1 + 1].sum() > (x1 - x0)*.8)]; rim = rows[0] if rows else y0      # the box's rim, under its heap of stones
    cx = (x0 + x1)/2; top = y0 - 7; iron = np.array([[52, 46, 54], [88, 80, 86], [128, 120, 122]], np.float32)
    for sx_ in (x0 + 3, x1 - 3):      # two iron straps from the rim's corners up to the hanger's ring
        n = int(max(abs(cx - sx_), rim - top)) + 1
        for i in range(n + 1):
            f = i/n; x = int(round(sx_ + (cx - sx_)*f)); y = int(round(rim + (top - rim)*f))
            for dx, c in ((0, iron[1]), (1, iron[0])):
                if 0 <= x + dx < W and b[y, x + dx, 3] == 0: b[y, x + dx] = [*c, 255]
    for dy in range(-2, 2):      # the ring on the beam's pin
        for dx in range(-2, 3):
            if abs(dx) + abs(dy) in (2, 3): b[int(top) + dy, int(cx) + dx] = [*iron[2 if dy < 0 else 0], 255]
    dx, dy = int(round(S[0] - cx)), int(round(S[1] - top))      # hung from the short end at rest
    b = np.roll(np.roll(b, dy, 0), dx, 1); R['weight'] = (b, S, lay)


def wave(a, box, how, ph):
    """Cloth stirring: a hanging banner swings from its top rod, a pennant ripples out from its pole."""
    (x0, y0), (x1, y1) = box; x0, y0, x1, y1 = int(x0), int(y0), int(x1) + 1, int(y1) + 1; out = a.copy(); reg = a[y0:y1, x0:x1].copy(); out[y0:y1, x0:x1, :3] *= .45      # (where the cloth swings off, its own fold in shadow)
    hgt, wid = reg.shape[:2]
    for yy in range(hgt):
        for xx in range(wid):
            if reg[yy, xx, 3] == 0: continue
            if how == 'hang': t = yy/hgt; dx = int(round(np.sin(ph + yy*.35)*1.6*t)); dy = 0
            else: t = (xx if how == 'pennantL' else wid - 1 - xx)/wid; t = 1 - t if how == 'pennantL' else t; dx = 0; dy = int(round(np.sin(ph + xx*.5)*1.6*t))
            X, Y = x0 + xx + dx, y0 + yy + dy
            if 0 <= Y < out.shape[0] and 0 <= X < out.shape[1]: out[Y, X] = reg[yy, xx]
    return out

def engine_frame(R, name, ph=0., wind=0., arm=0., loosed=False, roll=0.):
    """One frame: ph the wind's phase (cloth, flame), wind the winch's turn (deg), arm the throwing arm's swing (deg,
    negative throws), loosed (the ballista's bolt gone, its arms sprung), roll the wheels' turn (deg)."""
    O = R['_O']; PADC = 90; c = Image.new('RGBA', (O.shape[1] + 2*PADC, O.shape[0] + 2*PADC), (0, 0, 0, 0))
    base = R['base'].copy()
    for box in R['_cloth']: base = wave(base, box[:2], box[2], ph)
    if R['_fire']:
        (x0, y0), (x1, y1) = R['_fire']; reg = base[int(y0):int(y1), int(x0):int(x1)]; m = is_glow(reg[..., :3]) & (reg[..., 3] > 0)
        f = 1 + .18*np.sin(ph*3 + np.arange(reg.shape[0])[:, None]*.6); reg[..., :3] = np.where(m[..., None], np.clip(reg[..., :3]*f[..., None], 0, 255), reg[..., :3])
        top = int(y0) + int(np.argmax(m.any(1))); s = 1 if int(ph*2) % 2 else 0      # the flame's tongues lick up a pixel and back
        if s: base[int(y0):top + 6, int(x0):int(x1)] = np.roll(base[int(y0):top + 6, int(x0):int(x1)], -1, 0)
    if name == 'trebuchet' and arm: base[..., 3] = np.where(R['rope'][0][..., 3] > 0, 0, base[..., 3])      # the pull rope let go
    if name == 'ballista' and loosed: base[..., 3] = np.where(R['bolt'][0][..., 3] > 0, 0, base[..., 3])
    def put(nm, ang=0., dx=0., dy=0.):
        a, pv, _ = R[nm]; im = Image.fromarray(np.pad(a, ((PADC, PADC), (PADC, PADC), (0, 0))).astype(np.uint8), 'RGBA')      # (room to turn in)
        if ang: im = im.rotate(ang, center=(pv[0] + PADC, pv[1] + PADC), resample=Image.NEAREST)
        c.alpha_composite(im, (int(round(dx)), int(round(dy))))
    parts = {p[0]: p for p in R['_parts']}
    def ang_of(nm):
        if nm.startswith('wheel') and name == 'ballista': return roll
        if nm in ('wheel', 'winch'): return wind
        if nm in ('arm', 'hub') and name == 'trebuchet': return arm if nm == 'arm' else 0
        if nm == 'armL': return -5 if loosed else 0
        if nm == 'armR': return 5 if loosed else 0
        return 0
    def offs(nm):
        if name != 'trebuchet' or not arm: return 0, 0
        if nm == 'weight':      # the box hangs under the beam's short end wherever it turns
            hx, hy = R['arm'][1]; S0 = R['short']; a = np.radians(-arm); x, y = S0[0] - hx, S0[1] - hy
            return hx + x*np.cos(a) - y*np.sin(a) - S0[0], hy + x*np.sin(a) + y*np.cos(a) - S0[1]
        hx, hy = R['arm'][1]
        def turn(pt): a = np.radians(-arm); x, y = pt[0] - hx, pt[1] - hy; return hx + x*np.cos(a) - y*np.sin(a), hy + x*np.sin(a) + y*np.cos(a)
        p0 = R[nm][1]; p1 = turn(p0); return p1[0] - p0[0], p1[1] - p0[1]
    for layer in ('back',):
        for nm, p in parts.items():
            if p[3] == layer: put(nm, ang_of(nm), *offs(nm))
    c.alpha_composite(Image.fromarray(base.astype(np.uint8), 'RGBA'), (PADC, PADC))
    for layer in ('front', 'top'):
        for nm, p in parts.items():
            if p[3] != layer: continue
            if nm in ('sling', 'stone'):
                if nm == 'stone' and arm <= -70: continue      # the stone gone from the sling at the top of the arc
                dx, dy = offs('sling'); put(nm, arm*.35, dx, dy)
            else: put(nm, ang_of(nm), *(offs(nm) if nm in ('arm', 'weight') else (0, 0)))
    return grounded(c)

def grounded(c, lean=.55, flat=.3, alpha=.34):
    """Depth on the ground: a cast shadow (the piece laid flat on the ground away from the sun, softer far from the
    foot) and a contact shadow where it stands, under the piece."""
    a = np.asarray(c).astype(np.float32); A = a[..., 3] > 0; ys = np.where(A.any(1))[0]
    if not len(ys): return c
    gy = ys.max(); H, W = A.shape; sh = np.zeros((H, W), np.float32)
    yy, xx = np.where(A)
    up = gy - yy; sx = np.round(xx + up*lean).astype(int); sy = np.round(gy - up*flat).astype(int)
    ok = (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
    fade = np.clip(1 - up/max(1, up.max())*.55, .45, 1)
    np.maximum.at(sh, (sy[ok], sx[ok]), alpha*fade[ok])
    foot = np.zeros_like(sh); base = A[max(0, gy - 3):gy + 1].any(0)      # the contact shadow: the footprint's last rows, darker
    for x in np.where(base)[0]: foot[max(0, gy - 2):gy + 2, max(0, x - 1):x + 2] = .5
    sh = np.maximum(sh, foot)
    out = np.zeros_like(a); out[..., :3] = np.array([14, 10, 22]); out[..., 3] = sh*255
    im = Image.fromarray(out.astype(np.uint8), 'RGBA'); im.alpha_composite(c)
    return im.crop(im.getbbox())

def drake_frame(R, beat=0., tuck=0., tilt=0., rise=0.):
    """The drake: beat -1 (down) to 1 (up), tuck 0..1 (legs drawn back for flight, the tail out straight), tilt in degrees,
    rise in px (off the ground, its shadow left below)."""
    O = R['_O']; PADC = 90; c = Image.new('RGBA', (O.shape[1] + 2*PADC, O.shape[0] + 2*PADC), (0, 0, 0, 0))
    def put(nm, ang=0., dark=0., dy=0):
        a, pv, _ = R[nm]
        if dark: a = a.copy(); a[..., :3] *= 1 - dark
        im = Image.fromarray(np.pad(a, ((PADC, PADC), (PADC, PADC), (0, 0))).astype(np.uint8), 'RGBA')
        if ang: im = im.rotate(ang, center=(pv[0] + PADC, pv[1] + PADC), resample=Image.NEAREST)
        c.alpha_composite(im, (0, int(round(dy))))
    up = -9*tuck      # tucked: the legs drawn up under the body and turned a little (hind legs trailing, forelegs folded)
    put('wingF', beat*20 - 6*tuck, .25); put('hindF', -16*tuck, 0, up); put('foreF', 12*tuck, 0, up); put('tail', -6*tuck)
    c.alpha_composite(Image.fromarray(np.pad(R['base'], ((PADC, PADC), (PADC, PADC), (0, 0))).astype(np.uint8), 'RGBA'))
    put('hind', -16*tuck, 0, up); put('fore', 12*tuck, 0, up); put('wingN', -beat*26)
    body = c.rotate(tilt, center=(c.width*.55, c.height*.6), resample=Image.NEAREST) if tilt else c
    if not rise: return grounded(body)
    bb = body.crop(body.getbbox()); out = Image.new('RGBA', (bb.width, bb.height + int(rise) + 10), (0, 0, 0, 0))
    yy, xx = np.mgrid[0:out.height, 0:out.width]; cx, cy, rx, ry = bb.width*.55, out.height - 6, bb.width*.32*(1 - rise/200), 4      # its shadow on the ground below, smaller the higher it flies
    sh = np.zeros((out.height, out.width, 4), np.uint8); e = ((xx - cx)/rx)**2 + ((yy - cy)/ry)**2 < 1; sh[e] = [14, 10, 22, 80]
    out.alpha_composite(Image.fromarray(sh, 'RGBA')); out.alpha_composite(bb, (0, 0)); return out

def field_preview(path):
    from pixelkit import contact_sheet
    items = []
    for name, frames in (('trebuchet', [('at rest', {}), ('winding', {'wind': 40, 'arm': 6}), ('loosing', {'arm': -30, 'ph': 1}), ('swinging through', {'arm': -55, 'ph': 1.5}), ('thrown: the stone away', {'arm': -85, 'ph': 2})]),
                         ('ballista', [('loaded', {}), ('winding', {'wind': 45}), ('loosed', {'loosed': True, 'ph': 1}), ('rolled up', {'roll': 30, 'ph': 2})]),
                         ('palisade', [('wind 1', {'ph': 0}), ('wind 2', {'ph': 1.6}), ('wind 3', {'ph': 3.2})]),
                         ('wagonwall', [('wind 1', {'ph': 0}), ('wind 2', {'ph': 1.6}), ('wind 3', {'ph': 3.2})])):
        R = engine_parts(name)
        for lab, kw in frames: items.append((f'{name}: {lab}', engine_frame(R, name, **kw)))
    R = engine_parts('drake')
    for lab, kw in (('standing', {}), ('wings up', {'beat': 1}), ('taking off', {'beat': -.6, 'tuck': .5, 'tilt': 6, 'rise': 10}), ('flying, wings up', {'beat': 1, 'tuck': 1, 'tilt': 10, 'rise': 30}), ('flying, wings down', {'beat': -1, 'tuck': 1, 'tilt': 10, 'rise': 26})):
        items.append((f'drake: {lab}', drake_frame(R, **kw)))
    contact_sheet(items, path, scale=2, bg='#4a5a34', cols=4)

# ---------------------------------------------------------------- the war's own page: assets/war.png and src/gfx/war-meta.js
def crop(a):
    """A layer cut to what it holds: (the image, its top-left on the rig's canvas)."""
    al = a[..., 3] > 0
    if not al.any(): return None, (0, 0)
    ys, xs = np.where(al); x0, y0 = xs.min(), ys.min()
    return Image.fromarray(a[y0:ys.max() + 1, x0:xs.max() + 1].astype(np.uint8), 'RGBA'), (int(x0), int(y0))

def build_page():
    items, meta = [], {'ash': {}, 'drake': {}, 'fig': {}, 'eng': {}, 'wall': {}}      # (name, image, info) laid by shelves below
    def add(group, nm, im, info):
        if im is None: return
        items.append((group, nm, im, info))
    # Ashgrave: every layer of the rig, whole, broken and Unbound, with its place and pivot on the rig's canvas
    R = rig_parts(); R.update(unbound(R))
    for nm in ('body', 'body_jaw', 'tail', 'tail_broken', 'hindF', 'foreF', 'hind', 'fore', 'fore_broken', 'head', 'head_broken',
               'body_u', 'tail_u', 'hindF_u', 'foreF_u', 'hind_u', 'fore_u', 'head_u', 'body_v', 'tail_v', 'hind_v', 'fore_v', 'head_v'):
        a, pv, back = R[nm]; im, at = crop(a); add('ash', nm, im, {'at': at, 'pv': [round(float(v), 1) for v in pv]})
    for nm in ('wing', 'wing_broken', 'wing_u'):
        a, pv, _ = R[nm]; im, at = crop(a); add('ash', nm, im, {'at': at, 'pv': [round(float(pv[0] - at[0]), 1), round(float(pv[1] - at[1]), 1)]})
    im, at = crop(R['heart_u'][0]); add('ash', 'heart_u', im, {'at': at})
    fl = keyed('ash_flight.png'); b = pieces(fl)[0]; add('ash', 'flight', make(fl, b, round(H_ASH*1.05)), {})
    meta['ashRig'] = {'size': [int(R['_size'][1]), int(R['_size'][0])], 'shoulder': [round(float(v), 1) for v in R['shoulder']], 'heart': [round(float(v), 1) for v in R['heart_at']],
                      'far': list(FAR_W), 'wingAng': WING_ANG, 'ground': int(R['_size'][0] - MARGIN - 2)}
    # the drake in parts, the wyrmling and the slag-backed beast whole
    D = engine_parts('drake')
    for nm in ('base', 'wingF', 'hindF', 'foreF', 'tail', 'hind', 'fore', 'wingN'):
        a = D[nm][0] if nm != 'base' else D['base']; pv = D[nm][1] if nm != 'base' else None; im, at = crop(a)
        add('drake', nm, im, {'at': at, 'pv': [round(float(v), 1) for v in pv] if pv else None})
    meta['drakeRig'] = {'ground': int(D['_O'].shape[0] - MARGIN - 2)}
    for nm, im in host_set():
        if nm.startswith('brood_drake'): continue
        add('fig', nm.replace('brood_', '').replace('host_', ''), im, {})
    for f, h in (('def_militia', PERSON*1.32), ('def_knight', PERSON*1.32), ('def_crossbow', PERSON*1.12)):
        a = keyed(f + '.png'); B = sorted(pieces(a)[:2], key=lambda b: b[0])
        for b, t in zip(B, ['', '_back']): add('fig', f.replace('def_', '') + t, make(a, b, round(h)), {})
    # the field's pieces in parts, with their cloth and fire
    for name in ('trebuchet', 'ballista', 'palisade', 'wagonwall'):
        E = engine_parts(name); base = E['base'].copy()
        for nm in ('rope', 'bolt'):      # what is taken away whole (the pull rope let go, the bolt loosed): its own piece, off the base
            if nm in E: base[..., 3] = np.where(E[nm][0][..., 3] > 0, 0, base[..., 3])
        add('eng', name + ':base', *crop(base)[:1], {'at': crop(base)[1]})
        for nm, poly, pv, layer in E['_parts']:
            if layer == 'base' and nm not in ('rope', 'bolt'): continue
            im, at = crop(E[nm][0]); add('eng', f'{name}:{nm}', im, {'at': at, 'pv': [round(float(v), 1) for v in E[nm][1]] if E[nm][1] else None, 'layer': layer})
        meta.setdefault('engRig', {})[name] = {'cloth': [[round(float(c[0][0])), round(float(c[0][1])), round(float(c[1][0])), round(float(c[1][1])), c[2]] for c in E['_cloth']],
            'fire': [round(float(v)) for v in (E['_fire'][0] + E['_fire'][1])] if E['_fire'] else None, 'ground': int(E['_O'].shape[0] - MARGIN - 2)}
        if 'short' in E: meta['engRig'][name]['short'] = [round(float(v), 1) for v in E['short']]
    # the lines' walls laid as sections along their course (the user: "a solid line of wall"): a stake run that tiles, the
    # end post, a watchtower with its banner, a brazier, a burnt-out run; a wagon chained both sides, its pennant end, a burnt wagon
    pal = np.asarray(make(keyed('field_palisade.png'), pieces(keyed('field_palisade.png'))[0], round(PERSON*3.6))).astype(np.float32)
    wag = np.asarray(make(keyed('field_wagonwall.png'), pieces(keyed('field_wagonwall.png'))[0], round(PERSON*2.1))).astype(np.float32)
    def cut(a, x0, x1): return a[:, x0:x1].copy()
    def burnt(a, seed):
        b = a.copy(); op = b[..., 3] > 0; H, Wd = op.shape; r = np.random.default_rng(seed)
        lum = b[..., :3].mean(2, keepdims=True); b[..., :3] = np.where(op[..., None], lum*np.array([.42, .36, .32]) + np.array([6, 4, 4]), b[..., :3])
        tops = np.argmax(op, 0)
        for x0 in range(0, Wd, 4):      # stake by stake burnt down to ragged stumps, the odd one standing
            span = range(x0, min(Wd, x0 + 4)); t0 = min(tops[x] for x in span); f = r.uniform(.35, .65) if r.random() < .8 else 0
            for x in span:
                if not op[:, x].any(): continue
                cutto = t0 + int((H - t0)*f) + (r.integers(-2, 3) if f else 0); cutto = max(tops[x], cutto)
                b[:cutto, x, 3] = 0
                if f: b[cutto, x, :3] = [255, 120, 30] if r.random() < .5 else [180, 60, 20]
        for _ in range(int(Wd*.6)):
            y, x = r.integers(H//2, H), r.integers(0, Wd)
            if b[y, x, 3] > 0: b[y, x, :3] = [255, 150, 40] if r.random() < .4 else [40, 34, 30]
        return b
    walls = {'pal_mid': cut(pal, 76, 112), 'pal_end': cut(pal, 2, 16), 'pal_tower': cut(pal, 114, 182), 'pal_brazier': cut(pal, 180, 207),
             'wag_mid': cut(wag, 70, 134), 'wag_end': cut(wag, 184, 205)}
    walls['pal_broken'] = burnt(walls['pal_mid'], 5); walls['wag_broken'] = burnt(walls['wag_mid'], 6)
    for nm, a in walls.items():
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'); add('wall', nm, im, {'ground': int(a.shape[0] - 1 - np.argmax(a[::-1, :, 3].max(1) > 0))})
    # shelves: tallest first, rows across a page 2048 wide
    items.sort(key=lambda t: -t[2].height); W = 2048; x = y = rowh = 0; place = []
    for gp, nm, im, info in items:
        if x + im.width + 1 > W: x = 0; y += rowh + 1; rowh = 0
        place.append((gp, nm, im, info, x, y)); x += im.width + 1; rowh = max(rowh, im.height)
    H = y + rowh; page = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for gp, nm, im, info, px, py in place:
        page.paste(im, (px, py)); meta[gp][nm] = dict(info, r=[px, py, im.width, im.height])
    page.save(os.path.join(ROOT, 'assets', 'war.png'), optimize=True)
    with open(os.path.join(ROOT, 'src', 'gfx', 'war-meta.js'), 'w') as f:
        f.write('// The Ashfall War\'s own page (assets/war.png), written by tools/art/war_art.py page: every piece drawn from the user\'s\n'
                '// reference sheets (docs/art/war/), its rectangle r [x, y, w, h], its place on its rig\'s canvas (at) and its pivot (pv).\n'
                'export const WAR_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('assets/war.png', W, H, len(place), 'pieces')

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'field': field_preview(sys.argv[2]); sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == 'page': build_page(); sys.exit()
    if len(sys.argv) > 2 and sys.argv[1] == 'labels': rig_labels(sys.argv[2])
    else: main(sys.argv[1:])
