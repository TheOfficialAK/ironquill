# Art sample (iq-m5-330 sample, 22 Nov; the user: every unit on the map drawn with far more detail, today's exact height
# and proportions kept, the richness in what they wear and carry, and the same pieces richer as stash icons).
# A standalone mock-up for sign-off: it reads assets/atlas.png and src/gfx/atlas-meta.js, never writes them, and puts
# everything under docs/shots/art-sample/.
#
# How the proportions are kept: the person under the gear (skin, face, hair, beard) is the game's own layer from the
# atlas (hk_, hr_, hd_), so every body is pixel for pixel today's; only what is worn and carried is drawn anew, on the
# same 26x40 canvas with the feet at (13, 34), the near fist at (20.8, 21) and the far hand at (8.7, 22.6). The monsters
# keep their own grids (30x38, feet at 14,35; the wolf 36x30, feet at 17,28). For the map view every figure goes through
# the rig's own row cut (view/rigdata.js PROP: rows 17, 19, 27, 29 and 31 taken out, what is held moved down 3), so the
# 1x sheets show exactly what the map would draw.
#
# The look (the pixel-world-design rules, pushed further): saturated ramps of four tones (five for metal) hue-shifted
# warm to cool, one sun from the upper left, banded light on every mass, bright specular on steel, gold trims that catch
# the light, a selective coloured outline on every layer (S.outline's rule), emissives outside the ramps and never
# outlined. Each calling reads by its silhouette: the paladin's plumed helm, pauldrons and kite shield; the ranger's hood,
# cloak and quiver; the mage's tall hat and crystal staff; the berserker's fur mantle, horns and great axe.
#
# Run: python3 tools/art/sample330.py   (from the repo root; Pillow only)
import json, math, os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'docs', 'shots', 'art-sample')
os.makedirs(OUT, exist_ok=True)
META = json.loads(open(os.path.join(ROOT, 'src/gfx/atlas-meta.js')).read().split('\n')[0][len('export const META = '):].rstrip(';'))
ATLAS = Image.open(os.path.join(ROOT, 'assets/atlas.png')).convert('RGBA')

def H(h): h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)

# ------------------------------------------------------------------ the canvas (sprites.py's S, with its coloured outline)
class S:
    def __init__(s, w=32, h=40, outline=True):
        s.w, s.h, s.o = w, h, outline
        s.a = [[None]*w for _ in range(h)]
        s.no = set()
    def p(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y][x] = c
    def get(s, x, y): return s.a[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def line(s, x0, y0, x1, y1, c):
        x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
        dx, dy = abs(x1-x0), -abs(y1-y0); sx = 1 if x0 < x1 else -1; sy = 1 if y0 < y1 else -1; e = dx+dy
        while True:
            s.p(x0, y0, c)
            if x0 == x1 and y0 == y1: break
            e2 = 2*e
            if e2 >= dy: e += dy; x0 += sx
            if e2 <= dx: e += dx; y0 += sy
    def outline(s):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y][x] is not None: continue
                best = None
                for dx, dy, k in ((0, 1, .5), (1, 0, .44), (-1, 0, .44), (0, -1, .34)):
                    n = s.get(x+dx, y+dy)
                    if n is None or (x+dx, y+dy) in s.no: continue
                    r, g, b = (H(n) if isinstance(n, str) else n)[:3]
                    lum = r*.3 + g*.59 + b*.11
                    if best is None or lum < best[0]: best = (lum, r, g, b, k)
                if best:
                    _, r, g, b, k = best
                    add.append((x, y, (int(r*k*.62 + 26), int(g*k*.58 + 15), int(b*k*.55 + 10), 255)))
        for x, y, c in add: s.a[y][x] = c
    def img(s):
        if getattr(s, '_im', None) is not None: return s._im                    # (outlined once; a second call is the same image)
        if s.o: s.outline()
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for y in range(s.h):
            for x in range(s.w):
                c = s.a[y][x]
                if c: im.putpixel((x, y), H(c) if isinstance(c, str) else c)
        s._im = im
        return im

# ------------------------------------------------------------------ the kit (tools/art/heroes82.py's shapes and banding)
def seg(x0, y0, x1, y1, r):
    out = []; dx, dy = x1 - x0, y1 - y0; L = dx*dx + dy*dy
    for y in range(int(min(y0, y1) - r - 1), int(max(y0, y1) + r + 2)):
        for x in range(int(min(x0, x1) - r - 1), int(max(x0, x1) + r + 2)):
            px, py = x + .5, y + .5; t = max(0., min(1., ((px - x0)*dx + (py - y0)*dy)/L)) if L else 0.
            if math.hypot(px - (x0 + t*dx), py - (y0 + t*dy)) <= r: out.append((x, y))
    return out
def ell(cx, cy, rx, ry, cond=None):
    return [(x, y) for y in range(int(cy - ry - 1), int(cy + ry + 2)) for x in range(int(cx - rx - 1), int(cx + rx + 2))
            if ((x + .5 - cx)/rx)**2 + ((y + .5 - cy)/ry)**2 <= 1 and (cond is None or cond(x, y))]
def polyp(pts):
    out = []; n = len(pts); ys = [p[1] for p in pts]; xs = [p[0] for p in pts]
    for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
        for x in range(int(min(xs)) - 1, int(max(xs)) + 2):
            px, py = x + .5, y + .5; ins = False; j = n - 1
            for i in range(n):
                xi, yi = pts[i]; xj, yj = pts[j]
                if ((yi > py) != (yj > py)) and (px < (xj - xi)*(py - yi)/(yj - yi + 1e-9) + xi): ins = not ins
                j = i
            if ins: out.append((x, y))
    return out
def band(s, pts, R, k=0, cut=(.3, .72), top=True, under=True):
    """a mass in the one sun: each row lit on the left, in shade on the right, its top edge catching the light, its
    underside darker"""
    P = set(pts); rows = {}
    for (x, y) in P: rows.setdefault(y, []).append(x)
    for (x, y) in P:
        xs = rows[y]; lo, hi = min(xs), max(xs); rel = (x - lo + .5)/(hi - lo + 1)
        i = 0 if rel < cut[0] else 1 if rel < cut[1] else 2
        if top and (x, y - 1) not in P and i > 0: i -= 1
        if under and (x, y + 1) not in P and (x, y - 1) in P: i += 1
        s.p(x, y, R[max(0, min(len(R) - 1, i + k))])
    return P
def limb(s, x0, y0, x1, y1, r, R, k=0, **o): return band(s, seg(x0, y0, x1, y1, r), R, k, **o)
def blob(s, cx, cy, rx, ry, R, k=0, cond=None, **o): return band(s, ell(cx, cy, rx, ry, cond), R, k, **o)
def poly(s, pts, R, k=0, cut=(.3, .72), **o): return band(s, polyp(pts), R, k, cut, **o)
def lit(s, x, y, c): s.p(x, y, c); s.no.add((int(x), int(y)))
def dots(s, pts, c):
    for (x, y) in pts: s.p(x, y, c)
def hexmix(a, b, k):
    a = a.lstrip('#'); b = b.lstrip('#'); A = [int(a[i:i + 2], 16) for i in (0, 2, 4)]; B = [int(b[i:i + 2], 16) for i in (0, 2, 4)]
    return '#%02x%02x%02x' % tuple(int(round(A[i] + (B[i] - A[i])*k)) for i in range(3))
def only(s, pts):
    """the pixels of pts already painted on s (a trim laid over a mass, never past its edge)"""
    return [(x, y) for (x, y) in pts if s.get(x, y)]

# ------------------------------------------------------------------ ramps (lightest first; warm lights, cool darks, never black)
STEEL = ['#ffffff', '#dce6f2', '#a2b4cc', '#687a98', '#3c4664']
DSTEEL = ['#c8d0dc', '#8e9ab0', '#5e6a84', '#3c4460', '#262a40']       # blackened iron
GOLD = ['#fff8c4', '#ffd650', '#e09828', '#a45e18', '#683212']
BRASS = ['#ffe8a0', '#e0b048', '#a8742a', '#6a4220']
ROYAL = ['#7aa6ff', '#3a68e0', '#2440a0', '#18205e']                  # the paladin's blue
WHITE = ['#ffffff', '#eae6f0', '#bcb6cc', '#827c98']
CRIM = ['#ff8a78', '#e0303a', '#a01a34', '#5e0e26']
FOREST = ['#9ad85e', '#4e9c3a', '#2c6634', '#173c26']
MOSS = ['#c4d27a', '#8aa048', '#5a6c34', '#343e24']
LEATH = ['#e0a060', '#b06e38', '#7c4626', '#4a281c']
DLEATH = ['#a8704a', '#784a30', '#503022', '#301c18']
HIDE = ['#d8b484', '#a8845a', '#76583c', '#46342a']
ARCANE = ['#8a74f4', '#5a3cd8', '#38209a', '#1e1258']                 # the mage's robe
NIGHT = ['#5a6ad0', '#33409a', '#222a6a', '#141842']
FUR = ['#f2e6d0', '#c8b496', '#94806a', '#5c4c46']
GFUR = ['#c8c4bc', '#94908a', '#66625e', '#3e3c3e']
WOOD = ['#d8a066', '#a8703e', '#764a28', '#482a1a']
DWOOD = ['#a0704a', '#704a30', '#4a3022', '#2c1c18']
LINEN = ['#fff6e4', '#e6d6b8', '#b8a284', '#7c6a58']
BONE = ['#fffcf0', '#ece2c4', '#c4b692', '#887a64']
RUST = ['#e6a070', '#b4643a', '#7c3c26', '#4a221c']
GEM_B = ['#e8fcff', '#7ee8ff', '#2ab0e8', '#1464a8']
GEM_R = ['#ffd6c8', '#ff5a4a', '#c41e30', '#6a0c20']
WARP = '#b02a38'                                                       # war paint

# ------------------------------------------------------------------ the figure's joints (tools/art/heroes82.py nude())
SH_N, EL_N, FI_N = (17.4, 14.2), (18.5, 18.3), (20.8, 21.0)            # near shoulder, elbow, fist
SH_F, EL_F, HA_F = (9.6, 14.2), (8.9, 18.5), (8.7, 22.6)               # far shoulder, elbow, hand
TORSO = [(10, 12.6), (16.8, 12.6), (17.6, 14.2), (16.9, 18.6), (16.3, 21.5), (16.7, 24.8), (10.4, 24.8), (10.6, 21.5), (10.4, 18.6), (9.7, 14.2)]
def torso(s, R, grow=.4, top=12.6, bottom=24.8, k=0):
    pts = [(x + (grow if x > 13.3 else -grow), y) for (x, y) in TORSO]
    pts = [(x, max(top, min(bottom, y))) if y in (12.6, 24.8) else (x, y) for (x, y) in pts]
    pts[0] = (pts[0][0], top); pts[1] = (pts[1][0], top); pts[5] = (pts[5][0], bottom); pts[6] = (pts[6][0], bottom)
    return poly(s, pts, R, k)
def near_arm(s, R, r=.3, k=0, lower=True):
    P = limb(s, *SH_N, *EL_N, 1.1 + r, R, k)
    if lower: P |= limb(s, EL_N[0], EL_N[1] + .2, 20.2, 20.4, .95 + r, R, k)
    return P
def far_arm(s, R, r=.3, k=1, lower=True):
    P = limb(s, *SH_F, *EL_F, 1.05 + r, R, k)
    if lower: P |= limb(s, EL_F[0], EL_F[1] + .1, 8.6, 21.6, .9 + r, R, k)
    return P
def legs(s, R, r=.3, k=0, low=32.6, far_k=1):
    P = limb(s, 11.6, 24.4, 11.4, 28.6, 1.45 + r, R, k + far_k) | limb(s, 11.4, 28.8, 11.2, low, 1.05 + r, R, k + far_k)
    P |= limb(s, 14.9, 24.4, 15.2, 28.6, 1.5 + r, R, k) | limb(s, 15.2, 28.8, 15.1, low, 1.1 + r, R, k)
    return P
def boots_shape(s, R, top=29.4, k=0, cuff=None):
    """boots to the calf: the far one in shade, the toes turned the way the figure faces"""
    P = limb(s, 11.3, top, 11.2, 32.8, 1.35, R, k + 1) | band(s, [(9, 33), (10, 33), (11, 33), (12, 33), (9, 34), (10, 34), (11, 34), (12, 34), (13, 34)], R, k + 1)
    P |= limb(s, 15.2, top, 15.1, 32.8, 1.4, R, k) | band(s, [(14, 33), (15, 33), (16, 33), (17, 33), (14, 34), (15, 34), (16, 34), (17, 34), (18, 34)], R, k)
    for x in range(9, 14): s.p(x, 34, R[-2])                                  # the soles
    for x in range(14, 19): s.p(x, 34, R[-2])
    if cuff:
        for x in (10, 11, 12): s.p(x, int(top), cuff[1])
        for x in (14, 15, 16): s.p(x, int(top), cuff[0])
        s.p(16, int(top), cuff[1])
    return P
def gauntlets(s, R, cuffR=None, far=True):
    blob(s, FI_N[0], FI_N[1], 1.35, 1.25, R); s.p(21, 20, R[0]); s.p(20, 22, R[2])
    if far: blob(s, HA_F[0], HA_F[1], 1.3, 1.2, R, 1)
    if cuffR:
        for (x, y) in seg(19.2, 19.2, 20.2, 20.2, 1.0): s.p(x, y, cuffR[1])
        s.p(19, 19, cuffR[0])
        if far:
            for x in (7, 8, 9, 10): s.p(x, 21, cuffR[1])
            s.p(8, 21, cuffR[0])

# ------------------------------------------------------------------ compositing (the game's layers and ours alike)
def atl(name):
    m = META[name]; x, y, w, h, ax, ay = m
    return ATLAS.crop((x, y, x + w, y + h)), ax, ay
def put(base, layer, AX, AY):
    """lay a layer on a figure's canvas: an atlas name (its own anchor) or one of ours (drawn on the same canvas)"""
    if isinstance(layer, str):
        if layer not in META: return
        im, ax, ay = atl(layer); base.alpha_composite(im, (AX - ax, AY - ay))
    elif isinstance(layer, S): base.alpha_composite(layer.img())
    else: base.alpha_composite(layer)
CUTS = (-17, -15, -7, -5, -3)
def squat(im, AY=34, cuts=CUTS):
    """the rig's sturdier figure (view/rig.js squat): the cut rows taken out, everything above them brought down"""
    out = Image.new('RGBA', im.size); cut = {AY + c for c in cuts}
    for y in range(im.height):
        if y in cut: continue
        d = y - AY; to = AY + d + sum(1 for c in cuts if c > d)
        if 0 <= to < im.height: out.paste(im.crop((0, y, im.width, y + 1)), (0, to))
    return out
class Fig:
    """a figure as the rig builds it: the body (squashed by the cut), what is held (moved down with the hand), and for the
    back view the same pieces turned"""
    def __init__(s, name, W=32, Hh=40, AX=13, AY=34, person=True):
        s.name, s.W, s.H, s.AX, s.AY, s.person = name, W, Hh, AX, AY, person
        s.body, s.weap, s.off, s.bbody, s.bweap, s.boff = [], [], [], [], [], []
    def _img(s, layers):
        im = Image.new('RGBA', (s.W, s.H))
        for L in layers: put(im, L, s.AX, s.AY)
        return im
    def drawn(s, back=False):
        """as drawn on the canvas (no cut): body, then what is held over it; from behind what is held goes under"""
        if not back: return Image.alpha_composite(Image.alpha_composite(s._img(s.off), s._img(s.body)), s._img(s.weap))
        return Image.alpha_composite(Image.alpha_composite(s._img(s.bweap), s._img(s.boff)), s._img(s.bbody))
    def mapped(s, back=False):
        """as the map draws it: the body cut by the rig's rows, what is held moved down with the hand (3 rows)"""
        if not s.person: return s.drawn(back)
        if back:
            body, w, o = squat(s._img(s.bbody), s.AY), s._img(s.bweap), s._img(s.boff)
        else:
            body, w, o = squat(s._img(s.body), s.AY), s._img(s.weap), s._img(s.off)
        sh = lambda im: (lambda c: (c.paste(im, (0, 3)), c)[1])(Image.new('RGBA', im.size))
        w, o = sh(w), sh(o)
        if back: return Image.alpha_composite(Image.alpha_composite(w, o), body)
        return Image.alpha_composite(Image.alpha_composite(o, body), w)
def bk(name): return name + '_bk' if name + '_bk' in META else name

# ================================================================== THE NEW FIGURES
# ------------------------------------------------------------------ Brann, the paladin
def brann(back=False):
    L = {}
    # the cape: royal blue lined in white, from the shoulders to the calves (behind him from the front, over him from behind)
    c = S()
    if not back:
        poly(c, [(9.2, 13.2), (17.8, 13.2), (19.4, 22), (19.8, 30.5), (17.4, 31.6), (13.4, 30.8), (8.8, 31.6), (6.8, 30.4), (7.6, 22)], ROYAL, 1)
        for y in range(16, 31, 3): c.p(7 + (y % 2), y, ROYAL[0])                 # the folds' lit edges
        for (x, y) in ((19, 27), (19, 28), (18, 29), (7, 29), (7, 28)): c.p(x, y, WHITE[1])  # the lining turned at the hem
    else:
        poly(c, [(9.2, 12.6), (17.6, 12.6), (19.2, 21), (19.6, 31), (17.2, 32.2), (13.4, 31.4), (9.2, 32.2), (7, 31), (7.6, 21)], ROYAL)
        for x in (10, 13, 16):                                                  # deep folds down the back
            for y in range(17, 31): c.p(x + (1 if y > 25 and x > 13 else 0), y, ROYAL[2] if y % 4 else ROYAL[3])
        for x in (11, 14, 17):
            for y in range(18, 30, 2): c.p(x, y, ROYAL[0])
        for x in range(8, 19): c.p(x, 13, GOLD[1] if x % 3 else GOLD[0])          # the gold clasp-chain across the shoulders
        # the sun of the order worked on the cape
        for (x, y) in ell(13.5, 20.5, 2.2, 2.2): c.p(x, y, GOLD[2])
        for (x, y) in ell(13.2, 20.2, 1.2, 1.2): c.p(x, y, GOLD[0])
        for (x, y) in ((13, 17), (13, 24), (10, 20), (16, 21), (11, 18), (16, 18), (11, 23), (16, 23)): c.p(x, y, GOLD[1])
    L['cape'] = c
    # the plate: breastplate over a white surcoat, faulds, cuisses, greaves and sabatons
    p = S()
    legs(p, STEEL, .25, 1)
    for (x, y) in ((15, 28), (11, 28)): p.p(x, y, STEEL[0])                     # the poleyns' shine
    for (x, y) in ((14, 30), (15, 30), (16, 30), (10, 30), (11, 30), (12, 30)): p.p(x, y, STEEL[3])  # the greaves' top edge
    boots_shape(p, STEEL, 30.4, 1)
    for x in (15, 16): p.p(x, 33, STEEL[0])
    # the surcoat's skirt in white and blue below the faulds
    sk = poly(p, [(9.6, 22.4), (17.4, 22.4), (18.2, 27.4), (13.4, 26.6), (8.8, 27.4)], WHITE)
    for y in range(23, 28): p.a[y][13] = ROYAL[1] if p.get(13, y) else None; p.p(14, y, ROYAL[2]) if p.get(14, y) else None
    for x in range(9, 19):
        if p.get(x, 26): p.p(x, 26, GOLD[1] if x < 14 else GOLD[2])              # the hem's gold
    if not back:
        torso(p, STEEL, .5, 12.8, 22.6)
        for (x, y) in seg(13.6, 13.4, 13.6, 21.4, .1): p.p(x, y, STEEL[1] if y < 17 else STEEL[2])  # the ridge
        for (x, y) in ((12, 14), (12, 15), (11, 15), (13, 14)): p.p(x, y, STEEL[0])                   # the specular on the chest's curve
        for x in range(10, 18):                                                                     # the gilt neck rim
            if p.get(x, 13): p.p(x, 13, GOLD[1] if x < 14 else GOLD[2])
        p.p(11, 13, GOLD[0])
        for x in range(10, 18):                                                                     # the plackart's edge
            if p.get(x, 20): p.p(x, 20, STEEL[3])
        # the order's sun on the breast, gold
        for (x, y) in ((13, 15), (14, 15), (13, 16), (14, 16), (12, 16), (15, 16), (13, 14), (14, 18), (13, 18)): p.p(x, y, GOLD[1])
        p.p(13, 15, GOLD[0]); p.p(14, 16, GOLD[2])
        # the sword belt: leather, a gold buckle, a pouch at the hip
        for x in range(10, 18):
            if p.get(x, 21) or x in (10, 17): p.p(x, 21, LEATH[2]); p.p(x, 22, LEATH[3])
        p.p(13, 21, GOLD[0]); p.p(14, 21, GOLD[1]); p.p(13, 22, GOLD[2]); p.p(14, 22, GOLD[3])
        band(p, [(16, 22), (17, 22), (16, 23), (17, 23), (16, 24), (17, 24)], LEATH); p.p(16, 22, LEATH[0]); p.p(17, 23, BRASS[1])
        # the faulds: three lames under the belt
        for y in (23, 25):
            for x in range(10, 18):
                if p.get(x, y): p.p(x, y, STEEL[3] if x > 13 else STEEL[2])
    else:
        torso(p, STEEL, .5, 12.8, 22.6, 1)
        for x in range(10, 18): p.p(x, 21, LEATH[2]); p.p(x, 22, LEATH[3])
    # pauldrons: big layered shoulders, gold edged, the near one lit
    for (cx, kk, R2) in ((SH_F[0] - .2, 1, STEEL), (SH_N[0] + .4, 0, STEEL)):
        P = blob(p, cx, 14.4, 2.5, 2.0, R2, kk, cond=lambda x, y: y <= 16)
        for (x, y) in P:
            if (x, y + 1) not in P: p.p(x, y, GOLD[2] if kk else GOLD[1])
        p.p(int(cx) - 1, 13, STEEL[0])
    # vambraces and rerebraces over the arms
    near_arm(p, STEEL, .35); far_arm(p, STEEL, .3)
    p.p(19, 18, STEEL[0]); p.p(18, 18, GOLD[2]); p.p(9, 18, GOLD[3])          # the couters' rims
    gauntlets(p, STEEL, GOLD)
    L['plate'] = p
    # the helm: an open-faced bascinet with a gilt brow, cheek plates and a tall blue plume
    h = S()
    if not back:
        P = blob(h, 13.2, 6.6, 4.1, 3.2, STEEL, cond=lambda x, y: not (x >= 12 and y >= 7))
        P |= band(h, [(9, 8), (9, 9), (9, 10), (10, 9), (10, 10), (10, 11), (11, 11), (11, 12)], STEEL, 1)             # the far cheek and aventail
        for x in range(10, 18):
            if h.get(x, 6): h.p(x, 6, GOLD[1] if x < 15 else GOLD[2])                                                  # the gilt brow
        h.p(11, 6, GOLD[0]); h.p(11, 4, STEEL[0]); h.p(12, 4, STEEL[0]); h.p(10, 5, STEEL[0])
        h.p(10, 9, GOLD[2])                                                                                            # a rivet
    else:
        P = blob(h, 13.2, 7.2, 4.1, 3.7, STEEL, 1)
        for x in range(10, 18): h.p(x, 6, GOLD[2])
        for x in range(10, 17): h.p(x, 11, STEEL[3]); h.p(x, 12, STEEL[2] if x % 2 else STEEL[3])                       # the mail aventail
    # the plume: a sweep of blue feathers back over the crown
    for (x, y, i) in ((13, 2, 0), (12, 2, 1), (11, 2, 1), (10, 3, 1), (14, 3, 1), (9, 3, 2), (8, 4, 2), (8, 5, 3), (13, 3, 1), (12, 3, 2), (11, 3, 2), (10, 4, 2), (9, 4, 3)):
        h.p(x, y, ROYAL[i])
    h.p(14, 2, WHITE[0]); h.p(13, 1, ROYAL[0])
    for (x, y) in ((15, 3), (15, 4)): h.p(x, y, GOLD[1])                                                               # the plume's gold socket
    L['helm'] = h
    # the kite shield on the far arm: blue field, a gold sun, a steel rim with rivets
    sh = S()
    P = polyp([(1.6, 15.6), (9.4, 15.6), (9.8, 20), (8.2, 25.4), (5.6, 28.4), (3.0, 25.4), (1.2, 20)])
    band(sh, P, ROYAL, 0, cut=(.35, .75))
    for (x, y) in P:
        if any((x + dx, y + dy) not in P for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): sh.p(x, y, STEEL[1] if x < 7 and y < 22 else STEEL[2] if y < 24 else STEEL[3])
    for (x, y) in ((5, 17), (5, 18), (4, 19), (5, 19), (6, 19), (3, 19), (7, 19), (5, 20), (5, 21), (5, 22), (5, 23), (5, 24)):
        sh.p(x, y, GOLD[1] if y < 21 else GOLD[2])                                                                     # the gold cross of the order
    sh.p(5, 17, GOLD[0]); sh.p(3, 19, GOLD[0]); sh.p(7, 19, GOLD[2])
    for (x, y) in ((2, 16), (8, 16)): sh.p(x, y, GOLD[0])                                                              # rivets
    sh.p(2, 17, STEEL[0]); sh.p(3, 16, STEEL[0])
    if back:
        sh = S()
        band(sh, P, DWOOD, 0, cut=(.35, .75))
        for (x, y) in P:
            if any((x + dx, y + dy) not in P for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): sh.p(x, y, STEEL[2] if y < 23 else STEEL[3])
            elif x in (3, 6) and y < 25: sh.p(x, y, DWOOD[2])                                                          # the boards
        for (x, y) in ((2, 18), (3, 18), (4, 18), (5, 18), (6, 18), (7, 18), (2, 22), (3, 22), (4, 22), (5, 22), (6, 22), (7, 22)): sh.p(x, y, LEATH[1] if x < 5 else LEATH[2])
        for (x, y) in ((4, 18), (4, 22)): sh.p(x, y, BRASS[1])                                                         # the enarmes' rivets
    L['shield'] = sh
    # the flanged mace in the fist, gilt flanges, a leather grip
    w = S()
    w.line(21, 23, 21, 15, DWOOD[1]); w.p(22, 21, DWOOD[2]); w.p(21, 22, LEATH[2]); w.p(21, 23, GOLD[2])
    for (x, y) in ((21, 18), (21, 17), (21, 16)): w.p(x, y, DWOOD[1] if y % 2 else LEATH[1])
    band(w, [(x, y) for (x, y) in ell(21.3, 12.4, 2.2, 2.8)], STEEL)
    for (x, y, c) in ((19, 11, GOLD[1]), (19, 13, GOLD[2]), (23, 11, GOLD[2]), (23, 13, GOLD[3]), (21, 9, GOLD[0]), (20, 12, STEEL[0]), (21, 11, STEEL[0])):
        w.p(x, y, c)
    w.p(21, 15, GOLD[1])
    L['weapon'] = w
    return L

# ------------------------------------------------------------------ Wren, the ranger
def wren(back=False):
    L = {}
    c = S()                                     # the cloak: forest green, its hem ragged, the hood down her back from behind
    if not back:
        poly(c, [(9, 12.8), (17, 12.8), (18.6, 20), (18.4, 28.6), (16, 29.6), (12, 28.8), (9, 29.8), (7.2, 28), (7.8, 20)], FOREST, 1)
        for (x, y) in ((8, 27), (9, 29), (17, 28), (8, 23), (7, 26)): c.p(x, y, FOREST[2])
        for (x, y) in ((10, 30), (13, 29), (16, 30)): c.p(x, y, FOREST[2])              # the ragged hem
    else:
        poly(c, [(9, 12.2), (17.4, 12.2), (18.8, 20), (18.6, 29.2), (16.4, 30.4), (13, 29.6), (9.4, 30.4), (7.4, 28.6), (7.8, 20)], FOREST)
        for x in (10, 14, 17):
            for y in range(18, 29): c.p(x, y, FOREST[2] if y % 5 else FOREST[3])
        for x in (11, 15):
            for y in range(19, 28, 2): c.p(x, y, FOREST[0])
        for (x, y) in ((10, 31), (12, 30), (15, 31), (17, 30)): c.p(x, y, FOREST[3])
        band(c, ell(13.2, 13.4, 3.4, 1.9), FOREST, 1)                                    # the hood lying on her shoulders
        for x in range(11, 16): c.p(x, 14, FOREST[3])
    L['cloak'] = c
    b = S()                                     # leathers: a studded brigandine, bracers, breeches, tall boots
    legs(b, MOSS, .2, 0)
    for (x, y) in ((15, 25), (11, 25)): b.p(x, y, MOSS[0])
    boots_shape(b, DLEATH, 28.2, 0, cuff=HIDE)
    for (x, y) in ((15, 31), (11, 31)): b.p(x, y, DLEATH[0])                              # the boots' straps
    for (x, y) in ((14, 30), (16, 30), (10, 30), (12, 30)): b.p(x, y, BRASS[2])
    torso(b, LEATH, .35, 12.8, 24.6, 0)
    if not back:
        for y in (15, 18, 20):                                                           # the brigandine's rivets in rows
            for x in range(11 + (y % 2), 17, 3):
                if b.get(x, y): b.p(x, y, BRASS[1] if x < 13 else BRASS[2])
        for y in range(13, 22): b.p(13, y, LEATH[3]) if b.get(13, y) else None          # the laced front
        for y in range(14, 21, 2): b.p(13, y, LINEN[1])
        # the baldric across the chest (the quiver's strap) and the belt with its pouches and a knife
        for (x, y) in seg(10.4, 13.4, 17.2, 21.2, .5): b.p(x, y, DLEATH[1] if (x + y) % 2 else DLEATH[0])
        b.p(14, 17, BRASS[0]); b.p(15, 18, BRASS[1])
        for x in range(10, 18): b.p(x, 22, DLEATH[2]); b.p(x, 23, DLEATH[3]) if x != 13 else None
        b.p(12, 22, BRASS[0]); b.p(13, 22, BRASS[1]); b.p(13, 23, BRASS[2])
        band(b, [(15, 23), (16, 23), (15, 24), (16, 24), (15, 25), (16, 25)], LEATH); b.p(15, 23, LEATH[0]); b.p(16, 24, BRASS[1])
        band(b, [(10, 23), (11, 23), (10, 24), (11, 24)], HIDE, 1)
        for y in (24, 25, 26): b.p(17, y, DSTEEL[1] if y > 24 else DWOOD[1])            # the knife at her hip
        b.p(17, 27, DSTEEL[0])
    else:
        for x in range(10, 18): b.p(x, 22, DLEATH[2]); b.p(x, 23, DLEATH[3])
    near_arm(b, LEATH, .25); far_arm(b, LEATH, .25)
    for (x, y) in seg(19, 19.2, 20.2, 20.2, 1.1): b.p(x, y, DLEATH[1])                    # the bracers, laced
    b.p(19, 19, HIDE[0]); b.p(20, 19, DLEATH[0])
    for (x, y) in seg(8.8, 19.4, 8.7, 21, 1.0): b.p(x, y, DLEATH[2])
    blob(b, FI_N[0], FI_N[1], 1.2, 1.1, LEATH); blob(b, HA_F[0], HA_F[1], 1.15, 1.05, LEATH, 1)
    for (x, y) in ((21, 20), (20, 21)): b.p(x, y, LEATH[0])
    L['body'] = b
    h = S()                                     # the hood up, deep green, its point falling behind; a leaf-brooch at the throat
    if not back:
        P = blob(h, 13.0, 6.8, 4.4, 3.9, FOREST, cond=lambda x, y: not (x >= 12 and 6 <= y <= 11))
        P |= band(h, [(x, y) for x in (9, 10, 11) for y in range(9, 13)], FOREST, 1)
        for (x, y) in ((8, 8), (8, 9), (8, 10), (7, 10), (7, 11)): h.p(x, y, FOREST[2])
        for x in range(12, 18): h.p(x, 5, FOREST[0] if x < 15 else FOREST[1])             # the hood's lit rim over the brow
        h.p(16, 6, FOREST[1]); h.p(17, 7, FOREST[2])
        for x in range(10, 17): h.p(x, 12, FOREST[2]); h.p(x, 13, FOREST[3] if x > 13 else FOREST[2])  # the mantle at the throat
        lit(h, 14, 13, '#c8f070'); h.p(15, 13, GOLD[1]); h.p(13, 13, GOLD[2])               # the leaf-brooch
    else:
        P = blob(h, 13.2, 7.0, 4.4, 4.0, FOREST, 1)
        for (x, y) in ((13, 10), (13, 11), (12, 12), (13, 12), (14, 12), (13, 13)): h.p(x, y, FOREST[2])
        for y in range(5, 11): h.p(14, y, FOREST[3])                                       # the hood's seam
    L['hood'] = h
    q = S()                                     # the quiver: on her back (seen over the far shoulder), fletchings out
    if not back:
        poly(q, [(7.2, 11.6), (9.4, 11), (11.2, 20.4), (9.2, 21)], DLEATH, 1)
        for (x, y, cc) in ((7, 10, CRIM[1]), (8, 9, WHITE[0]), (8, 10, CRIM[2]), (9, 9, CRIM[1]), (9, 10, WHITE[1]), (6, 11, WHITE[1])):
            q.p(x, y, cc)
        for y in (13, 17): q.p(8 + (y - 11)//5, y, BRASS[1]); q.p(9 + (y - 11)//5, y, BRASS[2])
    else:
        poly(q, [(13.4, 13), (16, 12.4), (12.6, 23), (10.4, 22.2)], DLEATH)
        for y in (15, 19): q.p(13 - (y - 15)//3, y, BRASS[1]); q.p(14 - (y - 15)//3, y, BRASS[2])
        for (x, y, cc) in ((14, 11, CRIM[1]), (15, 10, WHITE[0]), (16, 11, CRIM[2]), (15, 11, WHITE[1]), (13, 10, CRIM[1]), (16, 9, WHITE[0])):
            q.p(x, y, cc)
        for (x, y) in seg(16.6, 12.6, 10.6, 21.6, .1): pass
    L['quiver'] = q
    w = S()                                     # a recurve bow of horn and yew: the limbs sweep out and curl back at the tips
    stave = [(20, 9), (21, 10), (22, 11), (23, 12), (23, 13), (23, 14), (23, 15), (22, 16), (22, 17), (21, 18), (21, 19), (21, 20), (21, 21), (21, 22),
             (22, 23), (22, 24), (23, 25), (23, 26), (23, 27), (23, 28), (22, 29), (21, 30), (20, 31)]
    for i, (x, y) in enumerate(stave):
        w.p(x, y, WOOD[0] if i in (3, 4, 17, 18) else WOOD[1] if i % 4 else WOOD[2]); w.p(x + 1, y, WOOD[2]) if 2 < i < 20 else None
    for y in (19, 20, 21): w.p(21, y, DLEATH[0] if y == 20 else DLEATH[1])                        # the grip
    for (x, y) in ((19, 8), (19, 32)): w.p(x, y, BONE[0])                                           # horn nocks
    w.p(20, 9, BONE[1]); w.p(20, 31, BONE[2])
    for y in range(9, 32): w.p(19, y, LINEN[1] if y % 4 == 0 else LINEN[2])                          # the string
    L['bow'] = w
    return L

# ------------------------------------------------------------------ Odrin, the mage
def odrin(back=False):
    L = {}
    r = S()                                     # the robe: deep violet, gold-embroidered hems, a sash, a mantle with a high collar
    P = poly(r, [(9.4, 12.6), (17.2, 12.6), (18.2, 16), (17.4, 21.5), (18.8, 28.4), (19.4, 33.6), (7.4, 33.6), (8.2, 28.4), (9.6, 21.5), (8.8, 16)], ARCANE, 0 if not back else 1)
    for x in range(7, 20):                                                              # the gold hem, worked in a key
        if r.get(x, 33): r.p(x, 33, GOLD[1] if x % 2 else GOLD[2])
        if r.get(x, 32): r.p(x, 32, GOLD[3] if x % 3 == 0 else r.get(x, 32))
    if not back:
        for y in range(22, 33): r.p(13, y, GOLD[2] if y % 2 else GOLD[1]); r.p(14, y, ARCANE[3])   # the robe's front, edged in gold
        for (x, y) in ((11, 28), (12, 30), (16, 27), (17, 30), (10, 31)): r.p(x, y, ARCANE[2])     # folds
        for (x, y) in ((9, 26), (10, 24)): r.p(x, y, ARCANE[0])
        for x in range(9, 18):                                                         # the cord belt, gold, knotted with tassels
            if r.get(x, 21): r.p(x, 21, GOLD[1] if x % 2 else GOLD[2])
        for (x, y, c2) in ((15, 22, GOLD[1]), (15, 23, GOLD[2]), (16, 22, GOLD[2]), (16, 23, GOLD[3]), (15, 24, GOLD[1]), (16, 25, GOLD[2])): r.p(x, y, c2)
        for (x, y) in ((11, 22), (10, 23)): r.p(x, y, DSTEEL[1])                       # the grimoire's chain
        # the mantle: a high collar, gold-edged, a star clasp
        band(r, polyp([(9.2, 11.6), (17.6, 11.6), (18.6, 15.4), (13.4, 17.2), (8.4, 15.4)]), NIGHT)
        for (x, y) in seg(8.6, 15.2, 13.4, 17, .4) + seg(13.4, 17, 18.4, 15.2, .4): r.p(x, y, GOLD[1] if x < 13 else GOLD[2])
        for (x, y) in ((9, 11), (9, 12), (10, 11), (17, 11), (17, 12)): r.p(x, y, NIGHT[0] if x < 13 else NIGHT[2])
        lit(r, 13, 14, GEM_B[0]); lit(r, 14, 14, GEM_B[1]); lit(r, 13, 15, GEM_B[2])
        r.p(12, 14, GOLD[1]); r.p(15, 14, GOLD[2])
    else:
        for x in (11, 14, 16):
            for y in range(19, 32): r.p(x, y, ARCANE[2] if y % 4 else ARCANE[3])
        for y in range(20, 31, 2): r.p(12, y, ARCANE[0])
        for x in range(9, 18): r.p(x, 21, GOLD[2] if x % 2 else GOLD[3])
        band(r, polyp([(8.8, 11.4), (18, 11.4), (18.8, 16.2), (13.4, 18.6), (8.2, 16.2)]), NIGHT)
        for (x, y) in seg(8.6, 16, 13.4, 18.4, .4) + seg(13.4, 18.4, 18.4, 16, .4): r.p(x, y, GOLD[2])
        for (x, y) in ((13, 13), (13, 14), (12, 15), (14, 15)): r.p(x, y, GOLD[2])            # a star worked on the mantle
    # the sleeves: wide, belled at the wrist, gold cuffs
    near_arm(r, ARCANE, .5); far_arm(r, ARCANE, .5)
    blob(r, 20.2, 20.2, 1.6, 1.3, ARCANE); blob(r, 8.4, 21.6, 1.6, 1.4, ARCANE, 1)
    for (x, y) in ((19, 20), (20, 21), (21, 21)): r.p(x, y, GOLD[1])
    for (x, y) in ((7, 22), (8, 22), (9, 22)): r.p(x, y, GOLD[2])
    L['robe'] = r
    h = S()                                     # the hat: a tall pointed hat bent at the tip, a band with a silver star, a wide brim
    if not back:
        band(h, polyp([(6.6, 6.4), (19.8, 6.4), (18.6, 8.2), (8, 8.2)]), NIGHT)
        for x in range(8, 19): h.p(x, 6, NIGHT[0] if x < 13 else NIGHT[1])
        band(h, polyp([(9.4, 6.4), (16.6, 6.4), (15.2, 2.6), (14.2, -1.6), (11.4, 1.0)]), ARCANE)
        for (x, y) in ((11, 1), (10, 1), (9, 2)): h.p(x, y, ARCANE[2])                    # the tip bent back
        h.p(8, 2, ARCANE[3])
        for x in range(10, 17): h.p(x, 5, GOLD[2] if x > 13 else GOLD[1])                 # the band
        lit(h, 12, 4, '#f0f8ff'); lit(h, 12, 5, '#c8e4ff'); lit(h, 11, 5, '#a8d0ff'); lit(h, 13, 5, '#a8d0ff')
        h.p(12, 2, ARCANE[0]); h.p(13, 1, ARCANE[0])
    else:
        band(h, polyp([(6.6, 6.6), (19.8, 6.6), (18.6, 8.6), (8, 8.6)]), NIGHT, 1)
        band(h, polyp([(9.4, 6.6), (16.6, 6.6), (15.2, 2.6), (14.2, -1.6), (11.4, 1.0)]), ARCANE, 1)
        for x in range(10, 17): h.p(x, 5, GOLD[2])
        for (x, y) in ((11, 1), (10, 1), (9, 2), (8, 2)): h.p(x, y, ARCANE[2])
    L['hat'] = h
    o = S()                                     # the grimoire chained at the hip, a brass corner and a glowing rune
    band(o, polyp([(5.4, 22.2), (9.6, 21.6), (10, 27.4), (5.8, 28)]), DLEATH, 0)
    for y in range(22, 28): o.p(9, y, LINEN[1] if y % 2 else LINEN[2])                    # the page edges
    for (x, y) in ((5, 22), (6, 22), (5, 23), (5, 27), (6, 27), (5, 26)): o.p(x, y, BRASS[1])
    lit(o, 7, 24, '#9cf0ff'); lit(o, 7, 25, '#58c8ff'); lit(o, 8, 24, '#58c8ff')
    L['tome'] = o
    w = S()                                     # the staff: gnarled wood bound in silver, a cage of roots round a blue crystal
    for y in range(11, 36):
        x = 21 + (1 if 15 <= y <= 18 else 0) - (1 if y >= 30 else 0)
        w.p(x, y, DWOOD[1] if y % 4 else DWOOD[0]); w.p(x + 1, y, DWOOD[2])
    for y in (19, 26): w.p(21 if y < 30 else 20, y, STEEL[1]); w.p(22 if y < 30 else 21, y, STEEL[2])
    for (x, y) in ((20, 9), (23, 9), (20, 8), (23, 8), (21, 6), (22, 6), (20, 10), (23, 10)): w.p(x, y, DWOOD[1] if x < 22 else DWOOD[2])
    for (x, y, cc) in ((21, 7, GEM_B[0]), (22, 7, GEM_B[1]), (21, 8, GEM_B[1]), (22, 8, GEM_B[2]), (21, 9, GEM_B[2]), (22, 9, GEM_B[3]), (21, 10, GEM_B[3])):
        lit(w, x, y, cc)
    lit(w, 20, 6, '#e8fcff'); lit(w, 24, 8, '#9cf0ff'); lit(w, 19, 9, '#9cf0ff')            # the crystal's sparks
    L['staff'] = w
    return L

# ------------------------------------------------------------------ Brynja, the berserker
def brynja(back=False):
    L = {}
    b = S()                                     # a hide jerkin under a crossed harness, war-kilt of studded strips, fur boots
    legs(b, DLEATH, .2, 0)
    boots_shape(b, GFUR, 28.6, 0)
    for (x, y) in ((14, 29), (15, 30), (16, 29), (10, 29), (11, 30), (12, 29)): b.p(x, y, GFUR[0])   # the fur's lit tufts
    for (x, y) in ((15, 32), (11, 32)): b.p(x, y, DLEATH[2])                                          # the cross-garters
    for (x, y) in ((14, 31), (16, 31), (10, 31), (12, 31)): b.p(x, y, DLEATH[1])
    torso(b, HIDE, .3, 12.8, 24.0, 0 if not back else 1)
    # the war-kilt: leather strips with iron studs
    for i, x in enumerate(range(9, 19)):
        top = 22
        for y in range(top, 28 - (i % 2)):
            if 9 <= x <= 18: b.p(x, y, DLEATH[1] if x % 2 else DLEATH[2])
        b.p(x, 27 - (i % 2), DLEATH[3])
        if x % 2: b.p(x, 25, DSTEEL[0])
    if not back:
        # the harness: two straps crossing over the chest, an iron ring where they meet
        for (x, y) in seg(10.2, 13.2, 16.8, 20.6, .45) + seg(16.8, 13.2, 10.2, 20.6, .45): b.p(x, y, DLEATH[1] if (x + y) % 2 else DLEATH[0])
        for (x, y) in ((13, 16), (14, 16), (13, 17), (14, 17)): b.p(x, y, DSTEEL[1])
        b.p(13, 16, DSTEEL[0]); b.p(14, 17, DSTEEL[3])
        for x in range(10, 18): b.p(x, 21, DLEATH[2]); b.p(x, 22, DLEATH[3])           # the broad belt with its iron plate
        for (x, y, cc) in ((12, 21, DSTEEL[0]), (13, 21, DSTEEL[1]), (14, 21, DSTEEL[1]), (15, 21, DSTEEL[2]), (12, 22, DSTEEL[2]), (13, 22, DSTEEL[1]), (14, 22, DSTEEL[2]), (15, 22, DSTEEL[3])):
            b.p(x, y, cc)
        b.p(13, 21, GEM_R[1])                                                            # a red stone in the plate
        # a hand axe on the belt is her offhand; a horn at the far hip
        for (x, y, cc) in ((10, 23, BONE[0]), (10, 24, BONE[1]), (9, 24, BONE[1]), (9, 25, BONE[2]), (9, 26, BONE[3])): b.p(x, y, cc)
    else:
        for (x, y) in seg(10.2, 13.2, 16.8, 20.6, .45) + seg(16.8, 13.2, 10.2, 20.6, .45): b.p(x, y, DLEATH[2])
        for x in range(10, 18): b.p(x, 21, DLEATH[2]); b.p(x, 22, DLEATH[3])
    # bare arms (the person's own) with iron bracers and fur-trimmed leather gloves
    for (x, y) in seg(19.1, 19.2, 20.2, 20.2, 1.2): b.p(x, y, DSTEEL[1])
    b.p(19, 19, DSTEEL[0]); b.p(20, 19, DSTEEL[0]); b.p(20, 20, DSTEEL[3])
    for (x, y) in seg(8.8, 19.2, 8.7, 21, 1.1): b.p(x, y, DSTEEL[2])
    b.p(8, 19, DSTEEL[1])
    blob(b, FI_N[0], FI_N[1], 1.2, 1.1, DLEATH); blob(b, HA_F[0], HA_F[1], 1.15, 1.05, DLEATH, 1)
    b.p(21, 20, DLEATH[0])
    L['body'] = b
    m = S()                                     # the mantle: a great grey wolf pelt over the shoulders, its paws hanging
    if not back:
        P = band(m, polyp([(7.4, 12.6), (11.4, 12.2), (13.4, 13.6), (15.6, 12.2), (19.4, 12.6), (20.4, 15.6), (17.4, 16.6), (13.4, 15.0), (9.4, 16.6), (6.4, 15.6)]), GFUR)
        for (x, y) in P:                                                                              # the fur's locks: lit tips, dark roots
            if (x * 3 + y * 5) % 7 == 0: m.p(x, y, GFUR[0] if x < 14 else GFUR[1])
            elif (x * 5 + y * 3) % 9 == 0: m.p(x, y, GFUR[3])
        for (x, y) in ((7, 16), (8, 17), (19, 17), (18, 17), (19, 18)): m.p(x, y, GFUR[2])            # the paws hanging, claws pale
        m.p(8, 18, BONE[1]); m.p(19, 19, BONE[2])
        for (x, y) in ((12, 13), (13, 14), (14, 13)): m.p(x, y, DSTEEL[1])                            # the iron brooch pinning it
        m.p(13, 14, GEM_R[1])
    else:
        P = band(m, polyp([(7, 11.8), (19.6, 11.8), (20.2, 17.4), (18.2, 20.6), (16.4, 19.8), (14.6, 21.6), (13.0, 20.2), (11.2, 21.6), (9.4, 19.8), (6.6, 17.4)]), GFUR, 0)
        for (x, y) in P:                                                                                    # the fur's locks, lit tips and dark roots
            if (x * 3 + y * 5) % 7 == 0: m.p(x, y, GFUR[0] if x < 14 else GFUR[1])
            elif (x * 5 + y * 3) % 9 == 0: m.p(x, y, GFUR[3])
        for y in range(13, 21): m.p(13, y, GFUR[2] if y % 2 else GFUR[3])                                   # the darker line down the spine
        for (x, y) in ((8, 12), (18, 12)): m.p(x, y, GFUR[0])                                               # the ears of the pelt's head
        for (x, y) in ((9, 21), (12, 22), (15, 22), (18, 21)): m.p(x, y, GFUR[3])                          # the ragged hem
    L['mantle'] = m
    h = S()                                     # an iron cap with a nasal, two great horns, a band of runes
    if not back:
        P = blob(h, 13.2, 6.4, 4.0, 2.7, DSTEEL, cond=lambda x, y: y <= 7 or x <= 10)
        for x in range(9, 18):
            if h.get(x, 7) or x in (9, 17): h.p(x, 7, BRASS[1] if x < 14 else BRASS[2])
        h.p(11, 4, DSTEEL[0]); h.p(12, 4, '#ffffff')
        lit(h, 11, 7, '#ffb050'); lit(h, 15, 7, '#ffb050')                                 # runes glowing in the band
    else:
        blob(h, 13.2, 6.6, 4.0, 2.9, DSTEEL, 1)
        for x in range(9, 18): h.p(x, 7, BRASS[2])
    # the horns: curving out and up, bone-pale, ringed
    for (x, y, i) in ((9, 5, 1), (8, 4, 1), (7, 3, 0), (7, 2, 0), (8, 1, 1), (6, 3, 1),
                      (17, 5, 2), (18, 4, 2), (19, 3, 1), (19, 2, 1), (18, 1, 2), (20, 3, 2)):
        h.p(x, y, BONE[i])
    h.p(8, 4, BONE[3]); h.p(18, 4, BONE[3])
    L['helm'] = h
    o = S()                                     # the throwing axe in her far hand
    o.line(8, 25, 9, 19, DWOOD[1]); o.p(9, 19, DWOOD[0])
    band(o, [(5, 20), (6, 20), (7, 20), (5, 21), (6, 21), (7, 21), (8, 21), (6, 22), (7, 22), (5, 19)], DSTEEL)
    o.p(5, 20, DSTEEL[0]); o.p(5, 21, '#ffffff')
    L['hatchet'] = o
    w = S()                                     # the great bearded war axe: a long haft, iron bands, a crescent bit and a back spike
    for y in range(6, 35): w.p(22, y, DWOOD[1] if y % 5 else DWOOD[0]); w.p(23, y, DWOOD[2])
    for y in (19, 20, 21): w.p(22, y, DLEATH[0] if y == 20 else DLEATH[1]); w.p(23, y, DLEATH[2])   # the grip's wrap
    for y in (14, 28): w.p(22, y, DSTEEL[1]); w.p(23, y, DSTEEL[2])                             # iron bands
    head = polyp([(23.6, 6.2), (25.4, 5.2), (27.4, 3.6), (28.6, 6.6), (28.8, 10.4), (27.6, 13.6), (25.4, 11.0), (23.6, 10.0)])
    band(w, head, STEEL, 0, cut=(.3, .65))
    for (x, y) in head:                                                                           # the honed crescent catches the light
        if (x + 1, y) not in set(head): w.p(x, y, '#ffffff' if y < 8 else STEEL[0] if y < 11 else STEEL[1])
    for (x, y) in ((24, 7), (24, 8), (24, 9)): w.p(x, y, DSTEEL[2])                               # the socket's cheek
    lit(w, 26, 8, '#ff7a3a'); lit(w, 26, 9, '#ffb050'); lit(w, 27, 9, '#ff7a3a')                 # a rune burned into the blade
    for (x, y, c2) in ((21, 7, DSTEEL[1]), (20, 7, DSTEEL[2]), (19, 8, DSTEEL[3]), (21, 8, DSTEEL[2])): w.p(x, y, c2)   # the back spike
    w.p(22, 5, DSTEEL[0]); w.p(23, 5, DSTEEL[1]); w.p(22, 4, DSTEEL[2])                          # the top cap
    L['axe'] = w
    return L

# ------------------------------------------------------------------ a townsperson: a market trader with a satchel and a basket
def trader(back=False):
    L = {}
    b = S()
    legs(b, ['#8a8aa8', '#5c5c7e', '#3e3e5a', '#28283e'], .15, 0)                           # breeches
    boots_shape(b, DLEATH, 30.6, 0)
    poly(b, [(9.8, 12.6), (17, 12.6), (17.8, 14.4), (17, 21), (17.6, 27.2), (9.2, 27.2), (9.8, 21), (9.2, 14.4)], ['#ff9a6a', '#d85a3a', '#9e3a2e', '#62222a'], 0 if not back else 1)  # a madder-red tunic
    near_arm(b, LINEN, .3); far_arm(b, LINEN, .3)                                            # linen sleeves rolled
    for (x, y) in ((19, 19), (20, 20), (9, 20), (8, 20)): b.p(x, y, LINEN[2])
    if not back:
        poly(b, [(10.6, 17.6), (16.2, 17.6), (16.8, 27.6), (10.2, 27.6)], LINEN)              # the apron
        for y in range(19, 27, 2): b.p(12, y, LINEN[2]); b.p(15, y + 1, LINEN[3])
        for x in range(10, 17): b.p(x, 27, LINEN[3])
        for x in range(9, 18): b.p(x, 21, DLEATH[1]); b.p(x, 22, DLEATH[2])                   # the belt, a purse, a knife
        b.p(13, 21, BRASS[0]); b.p(13, 22, BRASS[2])
        band(b, [(15, 22), (16, 22), (15, 23), (16, 23), (15, 24)], LEATH); b.p(16, 23, BRASS[1])
        for (x, y) in seg(16.6, 13, 10, 21, .45): b.p(x, y, LEATH[1] if (x + y) % 2 else LEATH[0])  # the satchel's strap
        for x in range(12, 16): b.p(x, 13, LINEN[1])                                           # the shirt's collar
        b.p(13, 14, LINEN[2])
    else:
        for x in range(9, 18): b.p(x, 21, DLEATH[1]); b.p(x, 22, DLEATH[2])
        for (x, y) in seg(10, 13, 16.6, 21, .45): b.p(x, y, LEATH[2])
        for x in (12, 15):
            for y in range(23, 27): b.p(x, y, '#9e3a2e')
    blob(b, FI_N[0], FI_N[1] - .4, 1.05, 1.0, LINEN, 0) if False else None
    L['body'] = b
    s2 = S()                                    # the satchel at the far hip, its flap buckled
    band(s2, polyp([(6.6, 20.4), (10.6, 20.4), (10.8, 25.2), (6.4, 25.2)]), LEATH, 1)
    for x in range(7, 11): s2.p(x, 21, LEATH[0] if x < 9 else LEATH[1])
    s2.p(8, 22, BRASS[1]); s2.p(8, 23, BRASS[2])
    L['satchel'] = s2
    h = S()                                     # a broad straw hat with a ribbon
    if not back:
        band(h, polyp([(7.2, 4.8), (19.6, 4.8), (18.6, 6.6), (8.2, 6.6)]), ['#fff0a8', '#e8c868', '#b89040', '#7c5c2c'])
        band(h, ell(13.2, 3.6, 3.2, 2.0, lambda x, y: y <= 4), ['#fff0a8', '#e8c868', '#b89040', '#7c5c2c'])
        for x in range(10, 17): h.p(x, 4, CRIM[1] if x < 14 else CRIM[2])
        for x in range(8, 19, 2): h.p(x, 6, '#b89040')                                         # the weave
    else:
        band(h, polyp([(7.2, 4.8), (19.6, 4.8), (18.6, 6.8), (8.2, 6.8)]), ['#fff0a8', '#e8c868', '#b89040', '#7c5c2c'], 1)
        band(h, ell(13.2, 3.6, 3.2, 2.0, lambda x, y: y <= 4), ['#fff0a8', '#e8c868', '#b89040', '#7c5c2c'], 1)
        for x in range(10, 17): h.p(x, 4, CRIM[2])
        h.p(13, 5, CRIM[2]); h.p(14, 6, CRIM[3])
    L['hat'] = h
    k = S()                                     # a basket of apples on the near arm
    band(k, polyp([(18.4, 20.6), (24.4, 20.6), (23.6, 24.6), (19.2, 24.6)]), WOOD)
    for y in (22, 24):
        for x in range(19, 24): k.p(x, y, WOOD[2] if (x + y) % 2 else WOOD[1])
    for (x, y, cc) in ((19, 19, GEM_R[1]), (20, 19, GEM_R[2]), (21, 19, '#9ad85e'), (22, 19, GEM_R[1]), (23, 20, GEM_R[2]), (20, 18, GEM_R[0]), (22, 18, '#ffd650')):
        k.p(x, y, cc)
    k.line(18, 20, 20, 15, WOOD[2]); k.line(24, 20, 22, 15, WOOD[2]); k.p(21, 15, WOOD[1])
    L['basket'] = k
    return L

# ================================================================== the monsters
def skeleton(back=False):
    """a barrow soldier: the game's bones (mb_undead_skel) and bare skull (mh_undead_skull) in rotted war-gear: a dented
    nasal helm over a mail coif, a rusty pauldron, a torn baldric across the ribs, a rotten belt with a tattered fauld,
    a split round shield, a notched sword; blue fire in the sockets"""
    L = {}
    W, Hh = 30, 38
    t = S(W, Hh)
    # the baldric: a torn crimson strap from the near shoulder across the ribs to the far hip, its end hanging
    for (x, y) in seg(18.4, 14.2, 10.6, 22.2, .6): t.p(x, y, CRIM[1] if (x + y) % 3 else CRIM[2])
    for (x, y) in ((10, 23), (10, 24), (9, 25), (10, 25)): t.p(x, y, CRIM[2] if y < 25 else CRIM[3])
    if not back: t.p(14, 18, BRASS[1]); t.p(15, 18, BRASS[2])                                # a tarnished badge on it
    # the belt and the fauld: a rotted strap, a rusty buckle, a tattered cloth hanging between the thighbones
    for x in range(9, 21): t.p(x, 23, DLEATH[2] if x % 2 else DLEATH[1])
    t.p(15, 23, RUST[0]); t.p(16, 23, RUST[1])
    F = polyp([(11.4, 23.6), (17.6, 23.6), (17.2, 29.4), (15.8, 28.2), (14.6, 30.2), (13.2, 28.4), (11.8, 29.6)])
    band(t, F, CRIM, 1 if back else 0)
    for (x, y) in ((12, 27), (16, 26), (14, 28)): t.p(x, y, None)                           # moth holes
    if not back:
        for (x, y) in ((14, 25), (14, 26), (13, 26), (15, 26)): t.p(x, y, GOLD[3])             # the old cross, faded
    # a rusty pauldron on the near shoulder, its strap round the arm
    P = band(t, ell(20.0, 14.6, 2.4, 1.8, lambda x, y: y <= 16), RUST, 0 if not back else 1)
    for (x, y) in P:
        if (x, y + 1) not in P: t.p(x, y, RUST[3])
    t.p(19, 13, RUST[0]); t.p(21, 14, DSTEEL[1])
    for x in (19, 20, 21): t.p(x, 17, DLEATH[2])
    L['gear'] = t
    h = S(W, Hh)                                # a dented nasal helm over a coif of rusty mail
    for (x, y) in [(x, y) for x in (10, 11) for y in range(8, 14)] + [(12, 13), (12, 14), (13, 14)]:
        h.p(x, y, RUST[2] if (x + y) % 2 else DSTEEL[2])                                     # the coif at the back of the skull
    band(h, ell(15.0, 6.0, 4.4, 3.2, lambda x, y: y <= 7), RUST if back else DSTEEL)
    if not back:
        for (x, y) in ((12, 4), (13, 3), (14, 3)): h.p(x, y, DSTEEL[0])                       # the crown's light
        for (x, y) in ((16, 5), (17, 6), (13, 6)): h.p(x, y, RUST[1])                         # rust in the dents
        for x in range(11, 20): h.p(x, 7, RUST[2] if x % 3 else RUST[1])                      # the brow band
        h.p(16, 8, DSTEEL[1]); h.p(16, 9, DSTEEL[2])                                          # the nasal
        lit(h, 14, 10, '#7ef0ff'); lit(h, 18, 10, '#2ab0e8'); lit(h, 15, 10, '#2ab0e8')        # blue fire in the sockets
    else:
        for x in range(11, 20): h.p(x, 7, RUST[3])
        for (x, y) in ((13, 4), (14, 3)): h.p(x, y, RUST[0])
    for (x, y, i) in ((15, 2, 1), (14, 2, 2), (16, 2, 2)): h.p(x, y, CRIM[i])                   # what is left of a crest
    L['helm'] = h
    o = S(W, Hh)                                # the split round shield, its planks, an iron rim and a rusted boss
    P = ell(6.8, 21.6, 4.0, 4.6); SP = set(P)
    band(o, P, DWOOD, 0)
    for (x, y) in P:
        if x in (5, 8) and (x, y - 1) in SP: o.p(x, y, DWOOD[2])                              # the planks
        if any((x + dx, y + dy) not in SP for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): o.p(x, y, RUST[1] if x < 6 and y < 22 else RUST[2])
    for (x, y) in ((9, 20), (9, 21), (10, 22)): o.p(x, y, None)                               # a bite out of its rim
    band(o, ell(6.6, 21.4, 1.4, 1.4), DSTEEL); o.p(6, 20, DSTEEL[0]); o.p(7, 22, RUST[2])
    for (x, y) in ((4, 18), (4, 24)): o.p(x, y, GOLD[3])
    if back:
        o = S(W, Hh); band(o, P, DWOOD, 1)
        for (x, y) in P:
            if any((x + dx, y + dy) not in SP for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): o.p(x, y, RUST[2])
            elif x in (5, 8): o.p(x, y, DWOOD[3])
        for x in range(4, 10): o.p(x, 21, DLEATH[1])                                           # the grip strap
        for (x, y) in ((9, 20), (9, 21), (10, 22)): o.p(x, y, None)
    L['shield'] = o
    w = S(W, Hh)                                # a long notched sword, rust in its fuller, the grip unravelling
    for y in range(7, 24): w.p(21, y, STEEL[1] if y % 6 else RUST[1]); w.p(22, y, STEEL[3] if y % 5 else RUST[2])
    for y in (10, 16): w.p(22, y, None)                                                       # the notches
    w.p(21, 6, STEEL[0]); w.p(21, 12, STEEL[0])
    for x in range(19, 25): w.p(x, 24, RUST[1] if x < 22 else RUST[2])                        # the crossguard
    for y in (25, 26): w.p(21, y, DLEATH[1] if y % 2 else LINEN[3]); w.p(22, y, DLEATH[2])
    w.p(21, 27, RUST[0]); w.p(22, 27, RUST[1])
    L['sword'] = w
    return L

def wolf():
    """a grave wolf, side-on on its gait (the game's beasts stay side-on): the same height and length as mq_beast_wolf
    (36x30, feet at 17,28; rows 5 to 28, columns 2 to 35); a heavy ruff, a dark saddle, a pale belly, an old scar, bared
    fangs, a burning eye, a bone talisman on a thong round its neck"""
    W, Hh = 36, 30
    s = S(W, Hh)
    FUR2 = ['#e6d2b2', '#ae967a', '#7a6450', '#4a3a3a']
    SAD = ['#8a7c74', '#5e5250', '#403638', '#2a2228']
    band(s, seg(9.6, 13.4, 5.0, 17.0, 1.6) + seg(5.0, 17.0, 3.6, 21.6, 1.2), FUR2, 1)      # the tail, its tip dark
    for (x, y) in ((3, 21), (3, 22), (4, 22)): s.p(x, y, SAD[1])
    limb(s, 11.6, 19.6, 10.6, 24.0, 1.4, FUR2, 1); limb(s, 10.6, 24.0, 11.4, 26.8, .9, FUR2, 1)    # the far legs, in shade
    limb(s, 22.6, 19.6, 23.4, 24.0, 1.3, FUR2, 1); limb(s, 23.4, 24.0, 23.0, 26.8, .9, FUR2, 1)
    body = polyp([(9.4, 12.6), (14, 11.2), (21, 11.4), (26.4, 12.0), (27.6, 15.2), (26.2, 20.2), (22.6, 21.2), (16.8, 19.8), (12, 20.4), (9.0, 18.2)])
    band(s, body, FUR2, 0, cut=(.25, .7))
    for (x, y) in body:
        if y <= 13 and 10 <= x <= 25: s.p(x, y, SAD[0] if y <= 12 else SAD[1])               # the dark saddle
    for (x, y) in ((12, 14), (16, 14), (20, 14), (14, 14), (18, 14)): s.p(x, y, SAD[1])      # the saddle's ragged edge
    for x in range(13, 24):
        if s.get(x, 20): s.p(x, 20, FUR[1])                                                   # the pale belly
    for (x, y) in ((15, 16), (16, 17), (17, 16), (18, 17)): s.p(x, y, FUR2[2])               # the ribs under the coat
    for (x, y) in ((20, 15), (21, 16), (22, 17)): s.p(x, y, '#c87a6a')                       # an old scar
    limb(s, 12.8, 18.4, 11.8, 23.6, 1.6, FUR2); limb(s, 11.8, 23.6, 13.2, 26.6, 1.0, FUR2)    # the near legs and paws
    band(s, [(12, 27), (13, 27), (14, 27), (15, 27)], FUR2, 1)
    limb(s, 24.4, 18.4, 25.4, 23.6, 1.5, FUR2); limb(s, 25.4, 23.6, 25.0, 26.6, 1.0, FUR2)
    band(s, [(24, 27), (25, 27), (26, 27), (27, 27)], FUR2, 1)
    for x in (15, 27): s.p(x, 27, BONE[2])                                                     # claws
    ruff = polyp([(22.4, 9.8), (26.4, 8.6), (29.4, 10.6), (29.8, 16.2), (27, 19.2), (24.2, 17.4), (22, 13.2)])
    band(s, ruff, FUR2, 0, cut=(.35, .75))
    for (x, y) in ((23, 10), (25, 9), (23, 13), (24, 15)): s.p(x, y, FUR2[0])                 # the ruff's lit tufts
    for (x, y) in ((26, 16), (27, 18), (25, 17), (28, 15)): s.p(x, y, FUR2[3])
    hd = polyp([(25.4, 8.6), (28.2, 7.0), (30.8, 7.6), (33.0, 9.2), (35.4, 10.2), (35.4, 11.4), (32.2, 11.8), (30.4, 12.6), (27.8, 13.0), (25.8, 11.2)])
    band(s, hd, FUR2, 0, cut=(.4, .8))
    for (x, y, cc) in ((27, 6, FUR2[0]), (28, 6, FUR2[1]), (28, 7, FUR2[1]), (26, 7, FUR2[2]), (29, 7, FUR2[2])): s.p(x, y, cc)   # ears laid back
    for x in range(31, 35): s.p(x, 9, SAD[0] if x < 33 else SAD[1])                           # the muzzle's ridge
    s.p(35, 10, '#2a1e24')                                                                     # the nose
    for x in range(31, 35): s.p(x, 12, '#7a2a34')                                              # the lip curled back, the jaw a little open
    for x in range(30, 34): s.p(x, 13, FUR2[2])
    for (x, y) in ((32, 12), (34, 12)): s.p(x, y, BONE[0])                                    # fangs
    lit(s, 30, 9, '#ff7a3a'); lit(s, 31, 9, '#ffd060'); s.p(29, 9, SAD[2])                     # the burning eye
    for (x, y) in ((27, 13), (28, 14), (28, 15)): s.p(x, y, DLEATH[1])                       # the talisman on its thong
    for (x, y, cc) in ((28, 16, BONE[0]), (29, 16, BONE[1]), (28, 17, BONE[1]), (29, 17, BONE[2])): s.p(x, y, cc)
    return {'body': s}

# ================================================================== the item icons (16x16, stash and inventory)
def icon_sword():
    s = S(16, 16)
    for i in range(10):                                                                       # the blade on the diagonal, fuller and edge
        x, y = 4 + i, 11 - i
        s.p(x, y, STEEL[1]); s.p(x + 1, y, STEEL[2]); s.p(x, y - 1, STEEL[0]); s.p(x + 1, y + 1, STEEL[3])
    s.p(14, 1, STEEL[0]); s.p(13, 1, STEEL[1])
    for i in range(5): s.p(6 + i - 2, 13 - i + 2 - 3, None) if False else None
    for (x, y) in ((2, 9), (3, 10), (4, 11), (5, 12), (6, 13)): s.p(x, y, GOLD[1] if x < 4 else GOLD[2])   # the crossguard
    s.p(2, 9, GOLD[0]); s.p(6, 13, GOLD[3])
    for (x, y) in ((3, 12), (2, 13)): s.p(x, y, DLEATH[1])                                     # the grip, wrapped
    s.p(4, 12, DLEATH[0]); s.p(3, 13, DLEATH[2])
    lit(s, 1, 14, GEM_R[1]); s.p(1, 15, GOLD[2]); s.p(0, 14, GOLD[2])                          # a ruby in the pommel
    for (x, y) in ((8, 6), (9, 5)): lit(s, x, y, '#ffffff')                                    # the glint
    return s
def icon_shield():
    s = S(16, 16)
    P = polyp([(1.8, 1.4), (14.2, 1.4), (14.4, 7.4), (11.6, 12.6), (8, 15.2), (4.4, 12.6), (1.6, 7.4)])
    band(s, P, ROYAL, 0, cut=(.35, .72))
    SP = set(P)
    for (x, y) in P:
        if any((x + dx, y + dy) not in SP for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): s.p(x, y, STEEL[1] if x < 8 and y < 8 else STEEL[3] if y > 9 else STEEL[2])
    for (x, y) in ((7, 3), (8, 3), (7, 4), (8, 4), (5, 5), (6, 5), (7, 5), (8, 5), (9, 5), (10, 5), (7, 6), (8, 6), (7, 7), (8, 7), (7, 8), (8, 8), (7, 9), (8, 9), (7, 10), (8, 10), (7, 11), (8, 11)):
        s.p(x, y, GOLD[1] if x == 7 else GOLD[2])                                              # the gold cross
    s.p(7, 3, GOLD[0]); s.p(5, 5, GOLD[0])
    for (x, y) in ((3, 3), (12, 3), (3, 7), (12, 7), (6, 12), (9, 12)): s.p(x, y, GOLD[0])     # rivets
    lit(s, 3, 2, '#ffffff'); s.p(4, 2, STEEL[0])
    return s
def icon_staff():
    s = S(16, 16)
    for i in range(11):
        x, y = 2 + i, 15 - i
        s.p(x, y, DWOOD[1] if i % 3 else DWOOD[0]); s.p(x + 1, y, DWOOD[2])
    for (x, y) in ((5, 12), (6, 11), (9, 8)): s.p(x, y, STEEL[1])
    for (x, y) in ((10, 3), (11, 2), (14, 5), (15, 4), (13, 1), (15, 6), (12, 1)): s.p(x, y, DWOOD[1] if x < 13 else DWOOD[2])   # the root cage
    for (x, y, cc) in ((12, 3, GEM_B[0]), (13, 3, GEM_B[1]), (12, 4, GEM_B[1]), (13, 4, GEM_B[2]), (14, 3, GEM_B[2]), (13, 2, GEM_B[1]), (12, 5, GEM_B[3]), (13, 5, GEM_B[3])):
        lit(s, x, y, cc)
    lit(s, 11, 1, '#e8fcff'); lit(s, 15, 2, '#9cf0ff'); lit(s, 10, 5, '#9cf0ff')
    return s
def icon_bow():
    s = S(16, 16)
    # the stave: a recurve arc from tip to tip bulging to the upper left, horn tips curled; the string straight
    pts = []
    for i in range(41):
        t = i/40; x = (1 - t)**2*13.4 + 2*(1 - t)*t*3.4 + t*t*1.8; y = (1 - t)**2*1.8 + 2*(1 - t)*t*3.4 + t*t*13.4
        pts.append((int(round(x)), int(round(y)), t))
    for (x, y, t) in pts:
        mid = abs(t - .5) < .09
        s.p(x, y, DLEATH[0] if mid else WOOD[0] if t < .3 else WOOD[1] if t < .72 else WOOD[2])
        if .12 < t < .88 and not mid: s.p(x + 1, y + 1, WOOD[2] if t < .6 else WOOD[3])           # the belly's shade
    for (x, y, c2) in ((14, 1, BONE[0]), (14, 2, BONE[1]), (1, 14, BONE[1]), (2, 14, BONE[2])): s.p(x, y, c2)   # horn nocks, curled
    s.line(13, 2, 2, 13, LINEN[2])                                                                  # the string
    for (x, y) in ((11, 4), (7, 8), (4, 11)): s.p(x, y, LINEN[0])
    # an arrow laid across: a steel head to the upper left, red and white fletching to the lower right
    for i in range(9): s.p(5 + i, 5 + i, DWOOD[1] if i % 2 else DWOOD[0])
    s.p(4, 4, STEEL[0]); s.p(3, 3, STEEL[1]); s.p(4, 3, STEEL[2]); s.p(3, 4, STEEL[2])
    for (x, y, c2) in ((13, 14, CRIM[1]), (14, 13, CRIM[2]), (14, 14, WHITE[1]), (15, 15, CRIM[2]), (12, 14, WHITE[0])): s.p(x, y, c2)
    return s
def icon_helm():
    s = S(16, 16)
    P = polyp([(4.4, 4.4), (6.0, 2.4), (10.4, 2.4), (12.0, 4.4), (12.4, 9.4), (11.2, 12.8), (8.2, 13.8), (5.0, 12.8), (3.8, 9.4)])
    band(s, P, STEEL, 0, cut=(.3, .68))
    for x in range(5, 12): s.p(x, 7, '#22223a' if x != 8 else STEEL[3])                        # the eye slits either side of the ridge
    for x in range(5, 12): s.p(x, 8, STEEL[3] if x > 8 else STEEL[2])
    for (x, y) in ((9, 10), (10, 10), (9, 11), (10, 11)): s.p(x, y, '#22223a' if (x + y) % 2 else STEEL[3])   # breaths
    for y in range(3, 13): s.p(8, y, GOLD[1] if y < 7 else GOLD[2]) if y not in (7, 8) else None             # the gilt ridge
    for (x, y) in ((5, 5), (6, 4), (6, 3)): s.p(x, y, STEEL[0])
    lit(s, 6, 4, '#ffffff')
    for (x, y) in ((5, 10), (11, 6), (5, 6)): s.p(x, y, GOLD[0])                                      # rivets
    for (x, y, i) in ((8, 1, 0), (9, 1, 1), (10, 0, 1), (11, 1, 2), (12, 1, 2), (13, 2, 3), (9, 0, 0)): s.p(x, y, ROYAL[i])   # the plume
    return s
def icon_chest():
    s = S(16, 16)
    P = polyp([(2.4, 2.2), (6, 1.6), (8, 3.2), (10, 1.6), (13.6, 2.2), (14.6, 6.4), (12.6, 7.6), (12.4, 14.4), (3.6, 14.4), (3.4, 7.6), (1.4, 6.4)])
    band(s, P, STEEL, 0, cut=(.3, .7))
    for y in range(4, 14): s.p(8, y, STEEL[1] if y < 9 else STEEL[2])                                   # the ridge
    for (x, y) in ((5, 5), (6, 5), (5, 6)): s.p(x, y, STEEL[0])
    lit(s, 5, 5, '#ffffff')
    for x in range(4, 13): s.p(x, 11, LEATH[2]); s.p(x, 12, LEATH[3]) if x not in (8,) else None       # the belt
    s.p(8, 11, GOLD[0]); s.p(8, 12, GOLD[2])
    for (x, y) in ((2, 3), (3, 2), (13, 2), (14, 3), (1, 6), (14, 6)): s.p(x, y, GOLD[1])                # the pauldrons' gilt rims
    for x in range(6, 11): s.p(x, 3, GOLD[2] if x != 8 else GOLD[1])                                    # the neck rim
    for (x, y) in ((8, 6), (7, 7), (8, 7), (9, 7), (8, 8)): s.p(x, y, GOLD[1])                         # the sun
    for x in range(4, 13): s.p(x, 14, STEEL[3])
    return s
ICONS = [('sword', 'ic_sword_long_rar', icon_sword), ('shield', 'ic_shield_heater_rar', icon_shield), ('staff', 'ic_staff_staff_rar', icon_staff),
         ('bow', 'ic_bow_recurve_rar', icon_bow), ('helm', 'ic_helm_plate_rar', icon_helm), ('chest', 'ic_chest_plate_rar', icon_chest)]

# ================================================================== the figures, before and after
CUR = {   # today's layers, as view/gearart.js gearLayers gives them for rare kit at level 40 (founders' own looks)
 'Brann':  ['hk_fair_mj', 'hb_paladin_plate_rar', 'hbt_scale_rar_1', 'hgl_scale_rar_2', 'ha_paladin_rar_2_p', 'hr_spiky_golden_c', 'hh_paladin_coif_rar', 'ho_knight_shield_heater_rar_2', 'hw_paladin_mace_mace_rar_1'],
 'Wren':   ['hk_fair_f', 'hb_ranger_studded_rar', 'hbt_hide_rar_2', 'hgl_leather_rar_1', 'ha_ranger_rar_2_p', 'hr_tied_brown_c', 'hh_ranger_pelt_rar', 'ho_ranger_quiver_quiver_rar_2', 'hw_ranger_bow_recurve_rar_2'],
 'Odrin':  ['hk_fair_mo', 'hb_mage_mantled_rar', 'hbt_mantled_rar_2', 'hgl_vest_rar_2', 'ha_mage_rar_2', 'hd_long_white', 'hr_long_white_c', 'hh_mage_hat_rar', 'ho_mage_tome_grim_rar_2', 'hw_mage_staff_staff_rar_1'],
 'Brynja': ['hk_fair_f', 'hb_berserker_padded_rar', 'hbt_leather_rar_2', 'hgl_studded_rar_1', 'ha_berserker_rar_2_p', 'hr_braids_flaxen', 'hh_berserker_rar', 'ho_berserker_hatchet_throw_rar_1', 'hw_berserker_axe_war_rar_2'],
}
def current(name):
    if name in CUR:
        f = Fig(name); ls = CUR[name]
        f.body = [n for n in ls if not n.startswith(('hw_', 'ho_'))]; f.weap = [n for n in ls if n.startswith('hw_')]; f.off = [n for n in ls if n.startswith('ho_')]
        f.bbody = [bk(n) for n in f.body]; f.bweap = [bk(n) for n in f.weap]; f.boff = [bk(n) for n in f.off]
        return f
    if name == 'Trader':
        f = Fig(name); f.body = ['tf_man_a']; f.bbody = [bk('tf_man_a')]; return f
    if name == 'Skeleton':
        f = Fig(name, 30, 38, 14, 35, person=False); f.body = ['mb_undead_skel', 'mh_undead_helm', 'mw_maul']
        f.bbody = ['mw_maul', bk('mb_undead_skel'), bk('mh_undead_helm')]; return f
    if name == 'Wolf':
        f = Fig(name, 36, 30, 17, 28, person=False); f.body = ['mq_beast_wolf']
        im = Image.new('RGBA', (36, 30)); put(im, 'mq_beast_wolf', 17, 28); f.bbody = [im.transpose(Image.FLIP_LEFT_RIGHT)]; return f
def new(name):
    if name == 'Brann':
        F, B = brann(), brann(True); f = Fig(name)
        f.body = [F['cape'], 'hk_fair_mj', F['plate'], 'hr_spiky_golden_c', F['helm']]; f.off = [F['shield']]; f.weap = [F['weapon']]
        f.bbody = ['hk_fair_mj_bk', B['plate'], B['cape'], 'hr_spiky_golden_c_bk', B['helm']]; f.boff = [B['shield']]; f.bweap = [B['weapon']]
    elif name == 'Wren':
        F, B = wren(), wren(True); f = Fig(name)
        f.body = [F['cloak'], F['quiver'], 'hk_fair_f', F['body'], 'hr_tied_brown_c', F['hood']]; f.weap = [F['bow']]
        f.bbody = ['hk_fair_f_bk', B['body'], B['cloak'], B['quiver'], 'hr_tied_brown_c_bk', B['hood']]; f.bweap = [B['bow']]
    elif name == 'Odrin':
        F, B = odrin(), odrin(True); f = Fig(name)
        f.body = ['hk_fair_mo', F['robe'], 'hd_long_white', 'hr_long_white_c', F['hat']]; f.off = [F['tome']]; f.weap = [F['staff']]
        f.bbody = ['hk_fair_mo_bk', B['robe'], 'hr_long_white_c_bk', B['hat']]; f.boff = [B['tome']]; f.bweap = [B['staff']]
    elif name == 'Brynja':
        F, B = brynja(), brynja(True); f = Fig(name)
        f.body = ['hk_fair_f', F['body'], F['mantle'], 'hr_braids_flaxen', F['helm']]; f.off = [F['hatchet']]; f.weap = [F['axe']]
        f.bbody = ['hk_fair_f_bk', B['body'], B['mantle'], 'hr_braids_flaxen_bk', B['helm']]; f.boff = [B['hatchet']]; f.bweap = [B['axe']]
    elif name == 'Trader':
        F, B = trader(), trader(True); f = Fig(name)
        f.body = ['hk_fair_m', F['body'], F['satchel'], 'hr_crop_brown_c', 'hd_moustache_brown', F['hat'], F['basket']]
        f.bbody = ['hk_fair_m_bk', B['body'], B['satchel'], 'hr_crop_brown_c_bk', B['hat'], B['basket']]
    elif name == 'Skeleton':
        F, B = skeleton(), skeleton(True); f = Fig(name, 30, 38, 14, 35, person=False)
        f.body = [F['shield'], 'mb_undead_skel', F['gear'], 'mh_undead_skull', F['helm'], F['sword']]
        f.bbody = [B['sword'], B['shield'], bk('mb_undead_skel'), B['gear'], bk('mh_undead_skull'), B['helm']]
    elif name == 'Wolf':
        F = wolf(); f = Fig(name, 36, 30, 17, 28, person=False); f.body = [F['body']]; f.bbody = [F['body'].img().transpose(Image.FLIP_LEFT_RIGHT)]
    return f
NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Trader', 'Skeleton', 'Wolf']
TITLE = {'Brann': 'Brann, paladin', 'Wren': 'Wren, ranger', 'Odrin': 'Odrin, mage', 'Brynja': 'Brynja, berserker', 'Trader': 'a market trader',
         'Skeleton': 'barrow soldier', 'Wolf': 'grave wolf (side-on)'}

# ================================================================== measuring and the sheets
def measure(im):
    b = im.getbbox()
    if not b: return None
    a = im.getchannel('A'); px = a.load()
    rows = [y for y in range(im.height) if any(px[x, y] for x in range(im.width))]
    return {'top': b[1], 'bottom': b[3] - 1, 'height': b[3] - b[1], 'left': b[0], 'right': b[2] - 1}
def body_height(f, back=False, mapped=True):
    """the figure's height without what is held (the weapon can rise over the head): from the crown, hat or helm to the soles"""
    im = Image.new('RGBA', (f.W, f.H))
    for L in (f.bbody if back else f.body): put(im, L, f.AX, f.AY)
    if mapped and f.person: im = squat(im, f.AY)
    return measure(im)
def person_height(f, back=False):
    """the person alone (skin, face, hair), mapped: the proportions the gear must not change"""
    im = Image.new('RGBA', (f.W, f.H))
    for L in (f.bbody if back else f.body):
        if isinstance(L, str) and L.startswith(('hk_', 'tf_', 'mb_')): put(im, L, f.AX, f.AY)
    if f.person: im = squat(im, f.AY)
    return measure(im)

GRASS = [(86, 128, 62), (78, 118, 56), (94, 136, 68), (70, 108, 52)]
FLAG = [(126, 122, 118), (112, 108, 106), (138, 132, 126), (100, 96, 96)]
def tile_bg(w, h, kind='grass'):
    """a plain ground at 1x: grass with tufts, or flagstones with their joints (seeded, no random)"""
    im = Image.new('RGBA', (w, h)); px = im.load()
    for y in range(h):
        for x in range(w):
            hsh = (x*73856093 ^ y*19349663) & 0xffff
            if kind == 'grass':
                c = GRASS[(hsh >> 3) % 4] if hsh % 7 == 0 else GRASS[0] if (x//5 + y//3) % 3 else GRASS[1]
            else:
                jx = (x + (y//8)*5) % 12 == 0; jy = y % 8 == 0
                c = (84, 80, 82) if jx or jy else FLAG[((x + (y//8)*5)//12 + y//8) % 4]
            px[x, y] = c + (255,)
    return im
def shadow(img, cx, by, rx=6):
    d = ImageDraw.Draw(img, 'RGBA'); d.ellipse((cx - rx, by - 2, cx + rx, by + 1), fill=(20, 16, 34, 90))

def label(img, x, y, text, col=(240, 232, 214)):
    ImageDraw.Draw(img).text((x, y), text, fill=col)

def sheet_detail():
    """4x nearest-neighbour: each figure today and anew, front and back, as the map draws it (the rig's cut applied)"""
    K = 4; cw = 36*K + 12; rows = []
    for back in (False, True):
        for which in ('today', 'new'):
            rows.append((back, which))
    W = cw*len(NAMES) + 120; Hh = 40*K*4 + 4*24 + 20
    img = Image.new('RGBA', (W, Hh), (44, 40, 52, 255))
    for r, (back, which) in enumerate(rows):
        y0 = 20 + r*(40*K + 24)
        label(img, 8, y0 + 70, ('TODAY' if which == 'today' else 'NEW') + '\n' + ('back' if back else 'front'))
        for i, n in enumerate(NAMES):
            f = current(n) if which == 'today' else new(n)
            im = f.mapped(back).resize((f.W*K, f.H*K), Image.NEAREST)
            x0 = 120 + i*cw + (36*K - f.W*K)//2
            img.alpha_composite(im, (x0, y0 + 40*K - f.H*K))
            if r == 0: label(img, 120 + i*cw, 4, TITLE[n])
    img.save(os.path.join(OUT, 'figures_4x.png'))
def sheet_1x():
    """1x as on the map, then the same sheet doubled so the pixels can be seen in the page (the 1x file is the truth)"""
    W = 40*len(NAMES)*2 + 50; Hh = 4*44 + 10
    img = Image.new('RGBA', (W, Hh), (44, 40, 52, 255))
    for r, (back, which) in enumerate([(False, 'today'), (False, 'new'), (True, 'today'), (True, 'new')]):
        for i, n in enumerate(NAMES):
            f = current(n) if which == 'today' else new(n)
            im = f.mapped(back); img.alpha_composite(im, (50 + i*80 + (40 - f.W)//2, 5 + r*44 + (40 - f.H)))
    for r, t in enumerate(['today', 'new', 'today, back', 'new, back']):
        ImageDraw.Draw(img).text((2, 5 + r*44 + 14), t.split(',')[0][:5], fill=(200, 190, 170))
    img.save(os.path.join(OUT, 'figures_1x.png'))
    img.resize((img.width*2, img.height*2), Image.NEAREST).save(os.path.join(OUT, 'figures_1x_view2x.png'))
def sheet_ground():
    """the figures standing on grass and on flagstones at 1x, today's beside the new, with their contact shadows"""
    W = 2*(len(NAMES)*34 + 20) + 10; Hh = 2*56 + 10
    img = Image.new('RGBA', (W, Hh))
    for gi, kind in enumerate(('grass', 'flag')):
        img.alpha_composite(tile_bg(W, 56, kind), (0, 5 + gi*56))
        for half, which in enumerate(('today', 'new')):
            for i, n in enumerate(NAMES):
                f = current(n) if which == 'today' else new(n); im = f.mapped(False)
                x0 = 8 + half*(len(NAMES)*34 + 20) + i*34; y0 = 5 + gi*56 + 48 - f.AY
                shadow(img, x0 + f.AX, y0 + f.AY, 6 if f.W < 36 else 9)
                img.alpha_composite(im, (x0 + (0 if f.W <= 30 else -4), y0))
    img.save(os.path.join(OUT, 'on_ground_1x.png'))
    img.resize((img.width*3, img.height*3), Image.NEAREST).save(os.path.join(OUT, 'on_ground_view3x.png'))
def sheet_icons():
    """the six icons today and anew, at 1x on the stash's slot colour and at 4x"""
    K = 4; n = len(ICONS)
    img = Image.new('RGBA', (n*(16*K + 16) + 110, 2*(16*K + 16) + 70), (44, 40, 52, 255))
    small = Image.new('RGBA', (n*22 + 60, 2*22 + 6), (44, 40, 52, 255))
    for r, which in enumerate(('today', 'new')):
        label(img, 8, 40 + r*(16*K + 16) + 20, which.upper())
        ImageDraw.Draw(small).text((2, 6 + r*22), which[:3], fill=(200, 190, 170))
        for i, (key, old, fn) in enumerate(ICONS):
            if which == 'today':
                im, ax, ay = atl(old); ic = Image.new('RGBA', (16, 16)); ic.alpha_composite(im, ((16 - im.width)//2, (16 - im.height)//2))
            else: ic = fn().img()
            x0 = 110 + i*(16*K + 16); y0 = 30 + r*(16*K + 16)
            ImageDraw.Draw(img).rectangle((x0 - 4, y0 - 4, x0 + 16*K + 3, y0 + 16*K + 3), fill=(30, 26, 38), outline=(110, 96, 70))
            img.alpha_composite(ic.resize((16*K, 16*K), Image.NEAREST), (x0, y0))
            if r == 0: label(img, x0, 10, key)
            sx, sy = 30 + i*22, 4 + r*22
            ImageDraw.Draw(small).rectangle((sx - 2, sy - 2, sx + 17, sy + 17), fill=(30, 26, 38), outline=(110, 96, 70))
            small.alpha_composite(ic, (sx, sy))
    img.save(os.path.join(OUT, 'icons_4x.png')); small.save(os.path.join(OUT, 'icons_1x.png'))
    small.resize((small.width*3, small.height*3), Image.NEAREST).save(os.path.join(OUT, 'icons_1x_view3x.png'))
def heights():
    rows = []
    for n in NAMES:
        a, b = current(n), new(n)
        rows.append({'name': n, 'person_today': person_height(a), 'person_new': person_height(b),
                     'figure_today': body_height(a), 'figure_new': body_height(b),
                     'figure_today_back': body_height(a, True), 'figure_new_back': body_height(b, True)})
    json.dump(rows, open(os.path.join(OUT, 'heights.json'), 'w'), indent=1)
    return rows
def lint():
    """the quality gate's checks that fit here: no pure black, no half-transparent pixels, no lone stray pixel, a colour
    budget per layer; every new layer and icon"""
    probs = []
    def chk(tag, im):
        px = im.load(); w, h = im.size; cols = set()
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if not a: continue
                if 0 < a < 255: probs.append('%s: half-transparent at %d,%d' % (tag, x, y))
                if (r, g, b) == (0, 0, 0): probs.append('%s: pure black at %d,%d' % (tag, x, y))
                cols.add((r, g, b))
                if not any(0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1))):
                    probs.append('%s: stray pixel at %d,%d' % (tag, x, y))
    for n in NAMES:
        for back in (False, True):
            f = new(n)
            for L in (f.bbody + f.bweap + f.boff if back else f.body + f.weap + f.off):
                if isinstance(L, S): chk('%s %s' % (n, 'back' if back else 'front'), L.img())
    for key, _, fn in ICONS: chk('icon ' + key, fn().img())
    return probs

if __name__ == '__main__':
    sheet_detail(); sheet_1x(); sheet_ground(); sheet_icons()
    hs = heights()
    for r in hs:
        g = lambda k: r[k]['height'] if r[k] else '-'
        print('%-9s person today %s new %s | figure today %s new %s | back today %s new %s' % (
            r['name'], g('person_today'), g('person_new'), g('figure_today'), g('figure_new'), g('figure_today_back'), g('figure_new_back')))
    p = lint(); print('lint:', len(p), 'problems'); [print('  ' + x) for x in p[:40]]
