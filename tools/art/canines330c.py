# The dogs and wolves redrawn (iq-m5-330c; the user, 23 Nov: "the dog or wolf looking monsters look like shite").
# Every canine look in the atlas drawn again as a real animal, side-on facing right as the rig's beasts are (view/rig.js
# gaitParts, the 'quad' gait: the bottom third of the box is the legs, the front pair right of the middle, the hind pair
# left of it, the head the right third), on each sprite's own canvas and anchor so nothing moves in the atlas.
#
# The World Builder's language (.claude/skills/pixel-world-design): the body built as a real dog is built, from tubes of
# varying radius (a deep chest, a tucked-up waist, a level back, a neck rising forward, a wedge of a head and a muzzle,
# pricked ears, a brush of a tail hanging low), legs jointed as a canine's are (the forearm straight to the wrist; the
# hind leg's stifle forward and its hock back), each part lit by one sun from the upper left in four bands (its normal from
# the tube's own shape), hue-shifted ramps lightest first (warm lights, cool darks, never black), the far legs a band
# darker, a pale underside and throat where the coat has one, a darker saddle on a wolf's back, fur as single steps along
# the ramp, never noise of new colours; a coloured outline from what it wraps, emissive eyes and embers left unoutlined.
#
# Run on its own to draw them into assets/atlas.png at their boxes (python3 tools/art/canines330c.py <repo>), or exec'd
# last by sprites.py, where it replaces each sprite in SPR in place (same size, same key, so the packing is unchanged).
import math, re, sys
from PIL import Image

def _rgb(h):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

L = (-.52, -.66, .54)                    # the sun: upper left, a little towards the eye
_ln = math.sqrt(sum(v*v for v in L)); L = tuple(v/_ln for v in L)
CUT = (.47, .19, -.12)                   # the bands' edges (lit, mid, shade, deep)

class Canvas:
    def __init__(c, w, h):
        c.w, c.h = w, h; c.col = {}; c.z = {}; c.glow = set()
    def put(c, x, y, rgb, z=0., glow=False):
        if 0 <= x < c.w and 0 <= y < c.h and (glow or z >= c.z.get((x, y), -9)):
            c.col[(x, y)] = rgb; c.z[(x, y)] = z
            if glow: c.glow.add((x, y))
            else: c.glow.discard((x, y))
    def img(c):
        im = Image.new('RGBA', (c.w, c.h), (0, 0, 0, 0)); add = []
        for y in range(c.h):                                   # a selective outline in the colour it wraps (lighter above, darker below)
            for x in range(c.w):
                if (x, y) in c.col: continue
                best = None
                for dx, dy, k in ((0, 1, .5), (1, 0, .44), (-1, 0, .44), (0, -1, .34)):
                    q = (x + dx, y + dy)
                    if q not in c.col or q in c.glow: continue
                    r, g, b = c.col[q]; lum = r*.3 + g*.59 + b*.11
                    if best is None or lum < best[0]: best = (lum, r, g, b, k)
                if best:
                    _, r, g, b, k = best; add.append(((x, y), (int(r*k*.62 + 26), int(g*k*.58 + 15), int(b*k*.55 + 10))))
        for (x, y), rgb in list(c.col.items()) + add: im.putpixel((x, y), rgb + (255,))
        return im

def tube(pts):
    """a part as a run of circles [(x, y, r), ...] joined smoothly: each pixel inside it with its normal"""
    return pts
def _seg(px, py, a, b):
    ax, ay, ar = a; bx, by, br = b; dx, dy = bx - ax, by - ay; l2 = dx*dx + dy*dy or 1e-6
    t = max(0., min(1., ((px - ax)*dx + (py - ay)*dy)/l2)); cx, cy, r = ax + dx*t, ay + dy*t, ar + (br - ar)*t
    return math.hypot(px - cx, py - cy)/max(r, .01), cx, cy, r

def shape_at(parts, px, py):
    """the nearest-inside part at a pixel centre: (depth, nx, ny, nz, part) or None"""
    best = None
    for P in parts:
        if P['kind'] == 'tube':
            pts = P['pts']; inside = None
            for i in range(len(pts) - 1):
                d, cx, cy, r = _seg(px, py, pts[i], pts[i + 1])
                if d <= 1 and (inside is None or d < inside[0]): inside = (d, cx, cy, r)
            if inside is None: continue
            d, cx, cy, r = inside; nx, ny = (px - cx)/r, (py - cy)/r; nz = math.sqrt(max(0., 1 - nx*nx - ny*ny))
        elif P['kind'] == 'poly':
            if not _inpoly(P['pts'], px, py): continue
            nx, ny, nz = P.get('n', (-.3, -.5, .8))
        else: continue
        z = P['z'] + nz*.5
        if best is None or z > best[0]: best = (z, nx, ny, nz, P)
    return best

def _inpoly(pts, x, y):
    n = len(pts); j = n - 1; c = False
    for i in range(n):
        xi, yi = pts[i]; xj, yj = pts[j]
        if ((yi > y) != (yj > y)) and x < (xj - xi)*(y - yi)/((yj - yi) or 1e-9) + xi: c = not c
        j = i
    return c

def band(nx, ny, nz):
    v = nx*L[0] + ny*L[1] + nz*L[2]
    if ny < -.72 and nx < .5: v = max(v, .5)
    return 0 if v > CUT[0] else 1 if v > CUT[1] else 2 if v > CUT[2] else 3

def hsh(x, y, s=0):
    v = (x*374761393 + y*668265263 + s*2147483647) & 0xffffffff; v = (v ^ (v >> 13))*1274126177 & 0xffffffff; return (v ^ (v >> 16)) & 0xffff

def render(c, parts, look):
    """paint every part's pixels: ramp by band, far parts a band darker, the underside's own ramp, a saddle, fur steps"""
    R = [_rgb(v) for v in look['coat']]; U = [_rgb(v) for v in look.get('under', look['coat'])]; SD = [_rgb(v) for v in look.get('saddle', look['coat'])]
    for y in range(c.h):
        for x in range(c.w):
            hit = shape_at(parts, x + .5, y + .5)
            if not hit: continue
            z, nx, ny, nz, P = hit; b = band(nx, ny, nz) + P.get('dark', 0)
            ramp = R
            if P.get('under') and ny > look.get('underAt', .35): ramp = U
            elif P.get('saddle') and ny < -.25 and look.get('saddle'): ramp = SD
            if P.get('ramp'): ramp = [_rgb(v) for v in P['ramp']]
            # fur: short strokes along the coat, one step along the ramp, never a new colour
            if look.get('fur', 1) and P.get('fur', 1) and 0 < b < 3 and (x*2 + y) % 5 == 0 and hsh(x, y, look.get('seed', 1)) % 3 == 0: b += 1
            if P.get('tip') and P['tip'](x, y): ramp = [_rgb(v) for v in look.get('tipRamp', look['coat'])]
            c.put(x, y, ramp[max(0, min(3, b))], z)

def lit(c, x, y, h):
    c.put(int(x), int(y), _rgb(h), 9, glow=True)
def dot(c, x, y, h, z=8):
    c.put(int(round(x)), int(round(y)), _rgb(h), z)

# ------------------------------------------------------------------ the canine, in the great forms' frame (64 x 50, feet at
# 31,48), mapped into each canvas by its anchor and a scale; o: what kind of canine it is
def canine(w, h, ax, ay, k, look, o=None):
    o = o or {}; c = Canvas(w, h)
    foot = ay - (.55 if k < .9 else 0)                           # (a small canvas's paws on the anchor's row, their outline not under it)
    T = lambda x, y: (ax + (x - 31)*k, foot + (y - 48)*k)
    def tb(pts, z, **kw):
        q = []
        for (x, y, r) in pts:
            X, Y = T(x, y); q.append((X, Y, max(.55, r*k)))
        d = {'kind': 'tube', 'pts': q, 'z': z}; d.update(kw); return d
    def pg(pts, z, **kw):
        d = {'kind': 'poly', 'pts': [T(x, y) for (x, y) in pts], 'z': z}; d.update(kw); return d
    lean = o.get('lean', 0)                                    # a hound's leaner frame
    hb = o.get('hb', 0) - 3                                        # how low the head is carried (a stalking hound)
    tail = o.get('tail', 'low')
    P = []
    # the far legs first (a band darker, behind the body): the far fore a step back, the far hind a step forward
    P.append(tb([(39.6, 24, 3.4 - lean), (39, 32, 2.4 - lean*.5), (39.4, 41.6, 1.5), (40.6, 46.6, 1.5)], 0, dark=1))
    P.append(tb([(23.6, 23, 4.6 - lean), (27, 32.5, 2.8 - lean*.5), (22.4, 39.6, 1.7), (23.6, 46.6, 1.5)], 0, dark=1))
    P.append(tb([(40.6, 46.6, 1.5), (42.6, 47.1, 1.3)], .1, dark=1))
    P.append(tb([(23.4, 46.6, 1.5), (25.4, 47.1, 1.3)], .1, dark=1))
    # the tail, hanging low with a brush at its end (a hound's carried high in a curve)
    if tail == 'low': P.append(tb([(16.4, 21, 2.2), (12.4, 25, 3.2 - lean*.6), (10.2, 29.6, 2.9 - lean*.6), (10.2, 32.6, 1.7)], .4, saddle=True, tip=o.get('tipf')))
    elif tail == 'thin': P.append(tb([(16.4, 21, 1.6), (12, 25.6, 1.3), (10.4, 30.6, 1.0), (11.2, 33, .8)], .4))
    else: P.append(tb([(16.4, 21, 2.0), (12.4, 17.6, 1.9), (11.6, 12.6, 1.7), (13.4, 9.6, 1.3)], .4, saddle=True))
    # the body: rump, hip, the tucked waist, the ribs, the deep chest, the shoulder, as one tube of varying girth
    body = [(17, 22.4, 5.0 - lean), (21, 21.6, 5.8 - lean), (27.4, 21.4, 4.8 - lean*1.3), (33.6, 22.4, 6.8 - lean), (39.2, 23.6, 7.6 - lean), (42.8, 21, 6.4 - lean*.6)]
    P.append(tb(body, 1, under=True, saddle=True))
    # the neck rising forward, the ruff over it, the skull, the muzzle tapering to the nose, the lower jaw
    P.append(tb([(42.8, 21, 6.0 - lean*.5), (47.4, 19.8 + hb, 4.8), (49.8, 17.6 + hb, 4.4)], 1.2, under=True, saddle=True))
    if o.get('ruff', 1): P.append(tb([(42.2, 19, 5.0), (45.6, 19.2 + hb, 4.6)], 1.25, saddle=True))
    P.append(tb([(50, 17.4 + hb, 4.4), (52.8, 17.4 + hb, 3.8)], 1.5, under=True))
    P.append(tb([(54, 18.4 + hb, 2.9), (58, 19.2 + hb, 2.1), (60.6, 19.6 + hb, 1.6)], 1.6, under=True, fur=0))
    P.append(tb([(52.6, 21.2 + hb, 1.6), (58.2, 21.4 + hb, 1.1)], 1.45, under=True, fur=0))
    # the ears, pricked (a dog's falling)
    if o.get('ears', 'prick') == 'prick':
        P.append(pg([(48.2, 15.2 + hb), (48.8, 9.4 + hb), (52.2, 14.2 + hb)], 1.7, n=(-.4, -.55, .73), fur=0))
        P.append(pg([(46.4, 15.8 + hb), (46.6, 10.8 + hb), (49.2, 15 + hb)], 1.55, n=(-.2, -.4, .9), dark=1, fur=0))
    else:
        P.append(tb([(49, 13.4 + hb, 2.2), (47.6, 17 + hb, 2.0), (47.4, 20 + hb, 1.6)], 1.75, dark=1, fur=0))
    # the near legs, in front of the body: the fore straight from elbow to wrist, the hind with its stifle forward and hock back
    P.append(tb([(43.2, 24, 4.0 - lean), (43.6, 32, 2.8 - lean*.5), (44.2, 41.6, 1.7), (45, 46.6, 1.6)], 2))
    P.append(tb([(19.8, 23.4, 5.4 - lean), (23.4, 33, 3.2 - lean*.5), (18.4, 40, 1.8), (19.6, 46.6, 1.6)], 2))
    P.append(tb([(45, 46.6, 1.6), (47.4, 47.1, 1.35)], 2.1))
    P.append(tb([(19.4, 46.6, 1.6), (21.6, 47.1, 1.35)], 2.1))
    for extra in o.get('parts', []): P.append(extra(tb, pg))
    render(c, P, look)
    # the face: the eye under the brow (a dark socket and one bright pixel), the nose, the mouth's line, a fang
    ex, ey = T(53.2, 16.2 + hb); ex, ey = int(ex), int(ey)
    dot(c, ex - 1, ey, look.get('socket', '#1c1620')); lit(c, ex, ey, look['eye'])
    if k > .8: dot(c, ex - 1, ey + 1, look.get('socket', '#1c1620'))
    nx, ny = T(61.4, 19.2 + hb); dot(c, nx, ny, look.get('nose', '#221a20'))
    if k > .8: dot(c, nx, ny - 1, look.get('nose', '#221a20'))
    if o.get('fang', 1):
        mx0, my = T(54.6, 20.4 + hb); mx1, _ = T(60.2, 20.4 + hb)
        for x in range(int(round(mx0)), int(round(mx1)) + 1): dot(c, x, my, _hex(_rgb(look['coat'][3])))
        fx, fz = T(58.6, 21.2 + hb); dot(c, fx, fz, look.get('fangc', '#ece4cc'))
        if k > .8: fx, fz = T(55.6, 21.2 + hb); dot(c, fx, fz, look.get('fangc', '#ece4cc'))
    # claws: a pale nick at the front of each near paw
    for (px, py) in ((48, 47.4), (22.2, 47.4)):
        X, Y = T(px, py); dot(c, X, Y, look.get('claw', '#5c5248'))
    Ta = lambda x, y: T(x, y - 3)                           # (the after-touches were laid out before the body was raised)
    for f in o.get('after', []): f(c, Ta, k)
    return c

def _hex(rgb): return '#%02x%02x%02x' % rgb

# ------------------------------------------------------------------ the looks
FUR = {'coat': ['#929aa4', '#6a727e', '#4a505c', '#2e323c'], 'under': ['#c6cacc', '#9ca2aa', '#6e7482', '#46495a'], 'saddle': ['#5e6672', '#444a56', '#30343f', '#1e2129'], 'eye': '#ffc03a'}      # south_03 (iq-m5-353): a slate-grey wolf, darker down the back, amber-eyed
GREY = {'coat': ['#c8c8c4', '#9a9c9c', '#6c6e76', '#44464e'], 'under': ['#eeeae0', '#c8c4b8', '#96928a', '#64626a'], 'saddle': ['#8e9294', '#62666e', '#42444e', '#2a2a34'], 'eye': '#9ae8ff', 'seed': 3}
CRAG = {'coat': ['#e0e2e0', '#b0b4b6', '#7c828a', '#505664'], 'under': ['#f6f4ee', '#d6d4cc', '#a4a4a0', '#6c6e74'], 'saddle': ['#a6acb0', '#7a8088', '#545a66', '#363a48'], 'eye': '#f0e070', 'seed': 5}
BONE = {'coat': ['#e8dcbc', '#b8aa88', '#807460', '#4e4652'], 'under': ['#e8dcbc', '#b8aa88', '#807460', '#4e4652'], 'eye': '#9ae8ff', 'seed': 7, 'fur': 0}
DEMON = {'coat': ['#6c4a4c', '#46303a', '#2e2028', '#1c141c'], 'under': ['#7a3a2e', '#562620', '#3a1a1a', '#221012'], 'saddle': ['#4a3036', '#30202a', '#20161e', '#140e14'], 'eye': '#ffc24a', 'socket': '#140e14', 'seed': 9, 'fangc': '#f0d8b0'}
BRIAR = {'coat': ['#8a7a5e', '#625442', '#433a30', '#2a2622'], 'under': ['#a8a07a', '#7e7658', '#565040', '#36322c'], 'saddle': ['#6a5c46', '#4a4034', '#322c26', '#201e1c'], 'eye': '#d6f08a', 'seed': 11}
DOG = {'coat': ['#c48c54', '#9a663a', '#6e4628', '#46301e'], 'under': ['#ecd2a4', '#c8a878', '#987850', '#64503a'], 'eye': '#2a1a12', 'socket': '#3a2418', 'seed': 13, 'nose': '#2a1a12'}
EMB = ('#fff4b0', '#ffc24a', '#ff7a2a', '#d84020')

def ribs(tb, pg): return None
def bony_after(c, T, k):                                       # a bone hound: the flesh fallen from its ribs, the spine's knobs
    for i, x in enumerate((29.5, 32.5, 35.5, 38.5)):
        for y in (23.5, 25.5, 27.5, 29.5):
            X, Y = T(x + (y - 23.5)*.25, y)
            if (int(X), int(Y)) in c.col: dot(c, X, Y, '#2c2430', 9)
        X, Y = T(x - .8, 23); dot(c, X, Y, '#f6eed6', 9)
    for x in range(17, 44, 3):
        X, Y = T(x, 18.6 + (x - 30)**2*.006); dot(c, X, Y, '#f2ead2', 9)
    X, Y = T(55.4, 16.4); dot(c, X, Y, '#2c2430', 9)          # the skull's bare cheek
def ember_after(n):
    def f(c, T, k):                                           # a hell hound: cracks of fire in the hide, a mane burning along its back
        for (x, y) in ((24, 26), (25, 27), (31, 25), (32, 26), (32, 27), (38, 29), (39, 30), (21, 28), (44, 27), (35, 31))[:n]:
            X, Y = T(x, y); lit(c, X, Y, EMB[2] if (x + y) % 2 else EMB[1])
        done = set()
        for x in range(19, 48):                                # the mane: tongues of flame of uneven height along the spine, licking back
            y = 18.2 if x < 41 else 18.2 - (x - 41)*.9
            X, Y = T(x, y); X, Y = int(round(X)), int(round(Y))
            if X in done: continue
            done.add(X); hgt = 1 + hsh(X, 3, 21) % 3 + (1 if 26 < x < 44 else 0)
            for j in range(hgt): lit(c, X - (j >= 2), Y - j, EMB[3] if j == 0 else EMB[2] if j == 1 else EMB[1] if j < hgt - 1 or hgt < 4 else EMB[0])
        X, Y = T(47.6, 10.2); lit(c, X, Y, EMB[1]); X, Y = T(46.2, 12.8); lit(c, X, Y, EMB[2])
    return f
def horns(tb, pg):                                             # a hell hound's short horns, swept back from the brow
    return tb([(50.4, 11.2, 1.4), (48, 8.4, 1.0), (45.6, 7.6, .6)], 1.8, ramp=['#d8c8b0', '#a89478', '#706050', '#463a38'], fur=0)
def thorn_after(c, T, k):                                      # a briar hound: thorns grown out through the hide, sores that glow
    for (x, y) in ((18, 18.6), (23, 18), (28, 18.4), (33, 18.6), (38, 19), (16, 22), (42, 17.6)):
        X, Y = T(x, y); dot(c, X, Y - 1, '#d8c89a', 9); dot(c, X, Y, '#8a7a56', 9)
    for (x, y) in ((27, 27), (35, 28.6), (21, 27.6)):
        X, Y = T(x, y); lit(c, X, Y, '#d6f08a')
def scars_after(c, T, k):                                      # old scars across the flank and the muzzle
    for (x0, y0, x1, y1) in ((27, 21, 31, 27), (34, 22, 36, 28)):
        n = max(2, int(math.hypot(x1 - x0, y1 - y0)*k))
        for i in range(n + 1):
            X, Y = T(x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n)
            if (int(round(X)), int(round(Y))) in c.col: dot(c, X, Y, '#9a5a5a', 9)
def frost_after(c, T, k):                                      # rime on Greymaw's ruff and back
    for (x, y) in ((40, 18.4), (43, 16.2), (45, 14.6), (36, 19.6), (30, 19.2), (24, 19.4), (19, 20.2)):
        X, Y = T(x, y); dot(c, X, Y, '#f4f8fc', 9)
def collar_after(c, T, k):                                     # the guild's hound: a leather collar
    for y in (18.6, 19.6, 20.6, 21.6):
        X, Y = T(47.2 + (y - 18.6)*.5, y)
        if (int(round(X)), int(round(Y))) in c.col: dot(c, X, Y, '#8a2e2a', 9)
    X, Y = T(48.6, 22.4); dot(c, X, Y, '#e8c45a', 9)

# each sprite: (name, canvas w, h, anchor x, y, scale, look, options)
SMALL = .56                                                     # 64 x 50 into the dungeon beasts' 36 x 30
SPECS = [
    ('mq_beast_wolf', 36, 30, 17, 28, SMALL, FUR, {}),
    ('mq_undead_hound', 36, 30, 17, 28, SMALL, BONE, {'lean': 1.2, 'tail': 'thin', 'ruff': 0, 'after': [bony_after]}),
    ('mq_demon_hound', 36, 30, 17, 28, SMALL, DEMON, {'lean': .5, 'tail': 'thin', 'parts': [horns], 'after': [ember_after(6)]}),
    ('mq_blight_hound', 36, 30, 17, 28, SMALL, BRIAR, {'lean': .8, 'hb': 1.5, 'after': [thorn_after]}),
    ('mq_crag_wolf', 36, 30, 17, 28, SMALL, CRAG, {}),
    ('mgq_beast_wolf', 64, 50, 31, 48, 1.0, FUR, {'after': [scars_after]}),
    ('mgq_demon_hound', 64, 50, 31, 48, 1.0, DEMON, {'lean': .4, 'tail': 'thin', 'parts': [horns], 'after': [ember_after(10)]}),
    ('mgq_wb_greymaw', 64, 50, 31, 48, 1.0, GREY, {'after': [scars_after, frost_after]}),
    ('a_dog', 20, 14, 9, 13, .3, DOG, {'ears': 'drop', 'tail': 'up', 'fang': 0, 'ruff': 0, 'after': [collar_after]}),
]

def draw_all():
    return {n: (canine(w, h, ax, ay, k, look, o).img(), ax, ay) for (n, w, h, ax, ay, k, look, o) in SPECS}

if 'SPR' in globals() and 'reg' in globals():                   # exec'd by sprites.py: each replaced in place
    for n, v in draw_all().items():
        if n in SPR and SPR[n][0].size == v[0].size: SPR[n] = v
elif __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    meta = open(root + '/src/gfx/atlas-meta.js').read(); atlas = Image.open(root + '/assets/atlas.png').convert('RGBA')
    for n, (im, ax, ay) in draw_all().items():
        x, y, w, h, mx, my = [int(v) for v in re.search('"' + n + r'": \[(\d+), (\d+), (\d+), (\d+), (\d+), (\d+)\]', meta).groups()]
        assert (w, h, mx, my) == (im.width, im.height, ax, ay), n
        atlas.paste(Image.new('RGBA', (w, h), (0, 0, 0, 0)), (x, y)); atlas.paste(im, (x, y))
    atlas.save(root + '/assets/atlas.png'); print('drawn', len(SPECS))
