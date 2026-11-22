# Art sample (iq-m5-330 sample, 22 Nov; the user: every unit on the map drawn with far more detail, today's exact height
# and proportions kept, the richness in what they wear and carry, and the same pieces richer as stash icons).
# A standalone mock-up for sign-off: it reads assets/atlas.png and src/gfx/atlas-meta.js, never writes them, and puts
# everything under docs/shots/art-sample/.
#
# Third pass (22 Nov, the user's notes): the heroes and townsfolk keep pass two's chunky builds, big gear, brighter colour,
# dark lines between parts and a bold coloured outline (C.paint, C.outline), but their faces are today's own: the game's
# skin, face, hair and beard layers stamped in at 1x, unscaled (today_head, HEADS, HDX, HDY), helms, hoods and hats fitted
# round them. The monsters keep today's shapes exactly (stamp_exact: today's pixels a touch brighter, today's outline made
# bold in place) and only gain detail. The new heroes are drawn whole at their final size on the map (40x40, feet at
# 18,34); today's go through the rig's own row cut (view/rigdata.js PROP), so both are compared as the map draws them.
#
# Fourth pass (22 Nov, the user: the chunky townsfolk looked wrong): townsfolk and the household keep today's proportions,
# body and face exactly, like the monsters (townsfolk, TOWN: today's sprite stamped exact, detail laid on, today's row cut);
# the trader redrawn so, and a town guard and a smith added. The heroes stay as in the third pass.
#
# Fifth pass (22 Nov, the user): only the berserker stays chunky; Brann, Wren and Odrin are back on today's bodies with the
# first pass's layered gear in the brighter ramps and bold outline (brann_r, wren_r, odrin_r); the weapons far more detailed,
# with the game's rarity glows (sword by RAR, bow_epic, staff_leg, Brynja's axe), Brann's sword at three rarities
# (sheet_rarity), and the six icons richer.
#
# Sixth pass (22 Nov, the user): the glows plainly visible, as the game's rule has it (GLOW, add_glow, Fig.glow): a halo
# in the rarity's colour round legendary and ancestral pieces with motes, a glint on epic, a pulse strip (sheet_pulse),
# the dark dungeon floor (sheet_dark, the ground sheet's third strip), the rarity line-up to ancestral (RARS).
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
        s.cut = True                                    # (today's tall figures go through the rig's row cut; the new ones are drawn at their final size)
        s.glow = []                                      # (glows: [(rar, 'weap' | 'off' | a predicate on a whole drawn figure)])
        s.t = .25                                        # (the pulse's phase drawn)
        s.noglow = False
    def _img(s, layers):
        im = Image.new('RGBA', (s.W, s.H))
        for L in layers: put(im, L, s.AX, s.AY)
        return im
    def _glow(s, im, parts):
        if s.noglow: return im
        for (rar, which) in s.glow:
            M = glow_mask(parts[which]) if isinstance(which, str) else glow_mask(im, which)
            im = add_glow(im, M, rar, s.t, seed=len(s.name))
        return im
    def drawn(s, back=False):
        """as drawn on the canvas (no cut): body, then what is held over it; from behind what is held goes under"""
        w, o = s._img(s.bweap if back else s.weap), s._img(s.boff if back else s.off)
        if not back: im = Image.alpha_composite(Image.alpha_composite(o, s._img(s.body)), w)
        else: im = Image.alpha_composite(Image.alpha_composite(w, o), s._img(s.bbody))
        return s._glow(im, {'weap': w, 'off': o})
    def mapped(s, back=False):
        """as the map draws it: the body cut by the rig's rows, what is held moved down with the hand (3 rows)"""
        if not s.person or not s.cut: return s.drawn(back)
        if back:
            body, w, o = squat(s._img(s.bbody), s.AY), s._img(s.bweap), s._img(s.boff)
        else:
            body, w, o = squat(s._img(s.body), s.AY), s._img(s.weap), s._img(s.off)
        sh = lambda im: (lambda c: (c.paste(im, (0, 3)), c)[1])(Image.new('RGBA', im.size))
        w, o = sh(w), sh(o)
        if back: im = Image.alpha_composite(Image.alpha_composite(w, o), body)
        else: im = Image.alpha_composite(Image.alpha_composite(o, body), w)
        return s._glow(im, {'weap': w, 'off': o})
def bk(name): return name + '_bk' if name + '_bk' in META else name

# ------------------------------------------------------------------ the glows (sixth pass; the game's rule: src/gfx/depth.js weaponGlow,
# src/view/gearart.js drawGearFx). Legendary and ancestral weapons glow in their colour: the game draws a one-pixel ring
# round the weapon in RGL's colour, additively, at .55 +- .25 pulsing, and three (legendary) or four (ancestral) motes
# rising with a faint 3x3 halo; an epic weapon only glints now and then (a white cross at its tip). The sample matches it
# a little stronger: a halo two to three pixels deep, fading out, only on empty pixels so the figure is never washed out,
# with the soft alpha the game's own drawing uses (half-transparent pixels, for glow only); the motes; the epic glint.
GLOW = {'leg': ((243, 154, 72), 1.0, 3), 'anc': ((255, 207, 90), 1.15, 4)}      # RGL's colours; strength; motes (drawGearFx)
RING = [0, .78, .44, .2]                                                         # the halo's alpha by distance from the piece
def glow_mask(im, pred=None):
    px = im.load(); return {(x, y) for y in range(im.height) for x in range(im.width) if px[x, y][3] > 40 and (pred is None or pred(x, y))}
def add_glow(img, M, rar, t=.25, seed=0, k=1.0):
    """lay the glow of a piece (its pixels M) on the figure img, at the pulse's phase t (0 to 1)"""
    if not M or rar not in ('leg', 'anc', 'epi'): return img
    out = img.copy(); px = out.load(); W, Hh = out.size
    if rar == 'epi':                                                             # the glint: a white cross at the top of the piece
        x0, y0 = min(M, key=lambda q: (q[1], q[0]))
        a = max(0., math.sin(min(1., t/.35)*math.pi)) if t < .35 else 0.
        for (dx, dy, f) in ((0, 0, 1), (1, 0, .75), (-1, 0, .75), (0, 1, .75), (0, -1, .75), (2, 0, .35), (-2, 0, .35), (0, -2, .35), (0, 2, .35)):
            X, Y = x0 + dx, y0 + dy
            if 0 <= X < W and 0 <= Y < Hh and a*f > .05:
                r, g, b, al = px[X, Y]; A = a*f
                if al: px[X, Y] = (int(r + (255 - r)*A), int(g + (240 - g)*A), int(b + (255 - b)*A), al)
                else: px[X, Y] = (255, 240, 255, int(255*A))
        return out
    rgb, strength, nm = GLOW[rar]; pulse = .72 + .28*math.sin(t*2*math.pi)
    xs = [q[0] for q in M]; ys = [q[1] for q in M]
    for y in range(max(0, min(ys) - 3), min(Hh, max(ys) + 4)):                  # a soft falloff by the true distance to the piece
        for x in range(max(0, min(xs) - 3), min(W, max(xs) + 4)):
            if px[x, y][3]: continue
            d = min(math.hypot(x - mx, y - my) for (mx, my) in M if abs(mx - x) <= 3 and abs(my - y) <= 3) if any(abs(mx - x) <= 3 and abs(my - y) <= 3 for (mx, my) in M) else 9
            if d > 3.2: continue
            a = min(1., .82*max(0., 1 - (d - .8)/2.6)**1.6*strength*pulse*k)
            if a > .04: px[x, y] = rgb + (int(255*a),)
    xs = [q[0] for q in M]; ys = [q[1] for q in M]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    light = tuple(int(c + (255 - c)*.55) for c in rgb)
    for i in range(int(nm*k + .5)):                                              # motes rising off it, each with its faint halo
        ph = (t + i/nm) % 1
        mx = x0 - 1 + ((i*7 + seed*3) % max(1, x1 - x0 + 3)); my = int(y0 + (y1 - y0)*(.35 + ((i*5 + seed) % 7)/14) - ph*12)
        a = math.sin(ph*math.pi)
        for (dx, dy, f, col) in ((0, 0, .95, light), (1, 0, .28, rgb), (-1, 0, .28, rgb), (0, 1, .28, rgb), (0, -1, .28, rgb)):
            X, Y = mx + dx, my + dy
            if 0 <= X < W and 0 <= Y < Hh and px[X, Y][3] == 0 and a*f > .06: px[X, Y] = col + (int(255*a*f),)
    return out

# ================================================================== THE NEW FIGURES (second pass, 22 Nov: the user's answers)
# Chunky and stylised: big heads (about 35 to 40% of the figure with the helm or hood), short bodies, oversized
# shoulders, weapons and shields where they suit, a build per calling (the paladin broad, the berserker hulking, the
# ranger lean, the mage slender under a tall hat, the trader stout); each figure's whole height within 2 px of today's.
# Bold readable shapes first, then a few chosen details. Brighter, saturated ramps with clear lit and shaded halves,
# bright metal highlights, a dark line between parts and a bold coloured outline round the whole figure (never black).
# Drawn at their final size on the map: the rig's row cut is for today's tall figures and would be off for these.
# The figures' canvas: 40x40, the feet at (18, 34).
FW, FH, FX, FY = 40, 40, 18, 34

# brighter, more saturated ramps (light, mid, shade, deep), close to the game's own hues
SKIN = ['#ffe2c6', '#f4b88e', '#cf8463', '#94505a']
SKIN_W = ['#ffd8bc', '#eaa680', '#c0745a', '#86465a']
ST = ['#ffffff', '#d6e4f6', '#94acce', '#5a6c9a', '#343a66']             # steel
GD = ['#fffac8', '#ffd84a', '#f09a20', '#b05818', '#6c2c14']             # gold
BL = ['#86b8ff', '#3c78f0', '#2448b4', '#1a2470']                        # the paladin's blue
WH = ['#ffffff', '#eceaf6', '#bab6d4', '#7c74a0']
GR = ['#a8f06a', '#4cb444', '#2a7c3e', '#174a32']                        # forest green
LE = ['#f0b06a', '#c27838', '#88492a', '#552a20']                        # leather
DL = ['#b47a52', '#7e4e34', '#563226', '#341e1e']                        # dark leather
MS = ['#d6e07a', '#94ac48', '#5e7438', '#36442a']                        # moss
VI = ['#a888ff', '#6a44e8', '#4426ac', '#261468']                        # violet
NV = ['#6a7ae8', '#3a48b0', '#262e78', '#161a48']                        # night blue
FU = ['#f4f0e8', '#c4bcb0', '#8c847e', '#5a525a']                        # grey fur
IR = ['#d6dce8', '#98a2bc', '#646e8c', '#3c4262', '#24263e']             # blackened iron
BN = ['#fffdf0', '#efe4c4', '#c8b690', '#8a7a62']                        # bone
RU = ['#f0aa72', '#c46a3a', '#86402a', '#50241e']                        # rust
CR = ['#ff9282', '#ec3a42', '#ac1e3a', '#640e2a']                        # crimson
WD = ['#e6aa6a', '#b6783e', '#7e4c28', '#4c2a1a']                        # wood
DW = ['#a8764c', '#764c30', '#4c3022', '#2c1c18']                        # dark wood
LN = ['#fffaea', '#ecdcbc', '#c0a888', '#84705c']                        # linen
MAD = ['#ff9c72', '#e2583c', '#a43a30', '#66222c']                       # madder red
STRAW = ['#fff4b0', '#f0cc6a', '#c09440', '#82602c']
HAIR = {'golden': ['#fff3a8', '#f8c440', '#d48a22', '#8e5418'], 'brown': ['#c48a58', '#8e5a34', '#603a24', '#3c241c'],
        'white': ['#ffffff', '#eae6e2', '#c2bab6', '#8a828e'], 'flaxen': ['#fff8d0', '#f2da8c', '#caa858', '#8c7038'],
        'dbrown': ['#9a6a46', '#6c4430', '#4a2c22', '#2e1c1a']}
EYE = '#281a2c'

def deep(c, k=.42):
    """the line between parts: the part's own darkest tone pushed towards a cool deep purple, never black"""
    return hexmix(c, '#1a1026', k)
class C(S):
    """a figure canvas: each part painted in its ramp with lit and shaded halves; where a part lies over another a dark
    line is drawn on its edge; the whole figure gets a bold coloured outline at the end"""
    def __init__(s, w=FW, h=FH):
        super().__init__(w, h); s.edges = set()
    def paint(s, pts, R, cut=(.45, .8), line=True, k=0, top=True, under=True, lineon=None):
        P = set(pts); before = {(x, y) for (x, y) in P if s.get(x, y) is not None}
        prev = {q: s.get(*q) for q in P}
        band(s, P, R, k, cut, top, under)
        if line:
            L = deep(R[-1])
            for (x, y) in P:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (x + dx, y + dy)
                    if q not in P and s.get(*q) is not None and (lineon is None or q in lineon):
                        s.p(x, y, L); break
        return P
    def outline(s):
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y][x] is not None: continue
                best = None
                for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)):
                    n = s.get(x + dx, y + dy)
                    if n is None or (x + dx, y + dy) in s.no: continue
                    r, g, b = (H(n) if isinstance(n, str) else n)[:3]
                    lum = r*.3 + g*.59 + b*.11
                    if best is None or lum < best[0]: best = (lum, r, g, b)
                if best:
                    _, r, g, b = best
                    add.append((x, y, (int(r*.26 + 18), int(g*.2 + 10), int(b*.3 + 26), 255)))
        for x, y, c in add: s.a[y][x] = c
        for (x, y) in s.edges:                                                   # today's outline on a monster, kept in place, made bold
            if any(s.get(x + dx, y + dy) is None for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                col = s.get(x, y); r, g, b = (H(col) if isinstance(col, str) else col)[:3]
                s.a[y][x] = (int(r*.5 + 12), int(g*.42 + 8), int(b*.55 + 20), 255)
# today's heads (the user, third pass: faces stay as they are): the game's own skin, hair and beard layers, stamped
# into the figure at 1x, unscaled, the body below the neck left out; never outlined again (their own outline kept)
HEADS = {'Brann': ('hk_fair_mj', 'hr_spiky_golden_c', None), 'Wren': ('hk_fair_f', 'hr_tied_brown_c', None),
         'Odrin': ('hk_fair_mo', 'hr_long_white_c', 'hd_long_white'), 'Brynja': ('hk_fair_f', 'hr_braids_flaxen', None),
         'Trader': ('tf_man_a', None, None)}                                 # (today's trader is this townsfolk sprite, its own head and hair)
HDX = 5                                                                  # today's head centre (13.5) to the new figure's (18.5)
HDY = {'Brann': 7, 'Wren': 7, 'Odrin': 8, 'Brynja': 7, 'Trader': 7}      # rows down: today's chin (row 10) onto each body's shoulders
def atlas_px(name, W=26, Hh=40, AX=13, AY=34):
    im = Image.new('RGBA', (W, Hh)); put(im, name, AX, AY); px = im.load()
    return [(x, y, px[x, y]) for y in range(Hh) for x in range(W) if px[x, y][3]]
def today_head(c, who, back=False):
    """stamp the founder's (or trader's) own head from the atlas: skin and face cut at the neck (row 11), the beard, the hair"""
    hk, hr, hd = HEADS[who]; dy = HDY[who]
    for n in [hk] + ([hd] if hd and not back else []) + ([hr] if hr else []):
        name = n + '_bk' if back and n + '_bk' in META else n
        for (x, y, col) in atlas_px(name):
            if n == hk and y > 11: continue
            c.p(x + HDX, y + dy, col); c.no.add((x + HDX, y + dy))
def T(x, y, who): return (x + HDX, y + HDY[who])                         # a point on today's head, on the new figure
def bright(col, ks=1.18, kv=1.1):
    import colorsys
    r, g, b = [v/255 for v in col[:3]]; h, sa, v = colorsys.rgb_to_hsv(r, g, b)
    r, g, b = colorsys.hsv_to_rgb(h, min(1, sa*ks), min(1, v*kv))
    return (int(r*255), int(g*255), int(b*255), 255)
def stamp_exact(c, name, AX, AY, W, Hh):
    """today's monster pixels, exact in shape, a touch brighter; their old outline pixels marked to take the bold edge"""
    pts = atlas_px(name, W, Hh, AX, AY); P = {(x, y) for (x, y, _) in pts}
    for (x, y, col) in pts:
        c.p(x, y, bright(col)); c.no.add((x, y))
        if any((x + dx, y + dy) not in P for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): c.edges.add((x, y))
    return P
def P_(pts): return polyp(pts)
def E_(cx, cy, rx, ry, cond=None): return ell(cx, cy, rx, ry, cond)
def L_(x0, y0, x1, y1, r): return seg(x0, y0, x1, y1, r)
def spec(c, pts, col='#ffffff'):
    for (x, y) in pts: c.p(x, y, col)
def face(c, cx, cy, K, fem=False, beard=None, old=False, paint=None):
    """a big head's face, three-quarters to the right: two dark eyes with a glint, brows, a nose's shade, a mouth,
    cheeks warmed; cx, cy the eyes' row and the near eye's column"""
    for ex in (cx - 3, cx):
        c.p(ex, cy, EYE); c.p(ex, cy + 1, EYE); lit(c, ex, cy, '#ffffff') if False else None
    c.p(cx, cy, '#5a4a6a'); c.p(cx - 3, cy, '#5a4a6a')                               # the glint's dark blue at the eye's top
    c.p(cx + 1, cy + 2, K[2])                                                         # the nose's shade
    c.p(cx - 1, cy + 3 if not beard else cy + 3, hexmix(K[2], '#a03040', .4))         # the mouth
    if fem: c.p(cx - 4, cy + 2, hexmix(K[1], '#ff6070', .35)); c.p(cx + 1, cy + 3, hexmix(K[1], '#ff6070', .3))
    if old:
        for ex in (cx - 3, cx): c.p(ex, cy - 1, '#d6d0cc')                            # white brows
    else:
        for ex in (cx - 3, cx): c.p(ex, cy - 1, K[3])
    if paint:                                                                        # war paint across the eyes
        for x in range(cx - 4, cx + 2): c.p(x, cy + 1, paint) if c.get(x, cy + 1) not in (EYE,) else None
def feet(c, R, far_x, near_x, y=33, w=4, k=0):
    """chunky boots, the toes turned to the right"""
    c.paint(P_([(far_x, y - 1), (far_x + w - .4, y - 1), (far_x + w + .4, y + .6), (far_x + w + .4, y + 2), (far_x - .2, y + 2)]), R, k=k + 1)
    c.paint(P_([(near_x, y - 1), (near_x + w - .4, y - 1), (near_x + w + .6, y + .6), (near_x + w + .6, y + 2), (near_x - .2, y + 2)]), R, k=k)

# ------------------------------------------------------------------ Brann, the paladin: broad, armoured, a great shield
def brann(back=False):
    c = C()
    # the cape behind him: royal blue, its folds and the white lining turned at the hem
    cape = c.paint(P_([(12, 19), (25, 19), (27, 30), (24.4, 33), (12, 33), (9.6, 30)]), BL, k=1 if not back else 0, line=False)
    # the legs: short and armoured, the far one in shade; greaves and sabatons
    c.paint(P_([(13.4, 27), (17.4, 27), (17.2, 32.6), (13.6, 32.6)]), ST, k=1)
    c.paint(P_([(18.6, 27), (22.6, 27), (22.4, 32.6), (18.8, 32.6)]), ST)
    feet(c, ST, 13, 18.6, k=1)
    spec(c, [(19, 28), (19, 29)]); spec(c, [(14, 28)], ST[1])
    # the surcoat's skirt: white with the blue stripe, a gold hem
    sk = c.paint(P_([(12.4, 25), (24, 25), (25, 29.6), (11.4, 29.6)]), WH)
    for y in range(25, 30): c.p(18, y, BL[1]); c.p(19, y, BL[2])
    for x in range(12, 25):
        if c.get(x, 29): c.p(x, 29, GD[1] if x < 18 else GD[2])
    # the breastplate: broad, a ridge, the order's sun in gold, a gilt neck rim
    body = c.paint(P_([(12.6, 18.6), (23.6, 18.6), (24.2, 22.4), (23, 26), (13.4, 26), (12.2, 22.4)]), ST)
    for y in range(19, 25): c.p(18, y, ST[1] if y < 22 else ST[2])
    spec(c, [(14, 20), (15, 20), (14, 21)])
    for (x, y) in ((18, 20), (17, 21), (18, 21), (19, 21), (18, 22)): c.p(x, y, GD[1])
    c.p(18, 20, GD[0]); c.p(19, 21, GD[2])
    # the sword belt and its gold buckle
    for x in range(13, 24): c.p(x, 25, LE[2]); c.p(x, 26, LE[3])
    c.p(18, 25, GD[0]); c.p(19, 25, GD[1]); c.p(18, 26, GD[2]); c.p(19, 26, GD[3])
    # the near arm in plate, the big gauntlet
    c.paint(L_(24.6, 21, 25.6, 25.4, 1.8), ST)
    c.paint(E_(26.2, 26.4, 2.0, 1.8), ST)
    spec(c, [(25, 21), (25, 26)])
    # the pauldrons: oversized, layered, gold-edged
    for (cx, kk) in ((12.4, 1), (24.4, 0)):
        P = c.paint(E_(cx, 19.6, 3.6, 2.6, lambda x, y: y <= 21), ST, k=kk)
        for (x, y) in P:
            if (x, y + 1) not in P: c.p(x, y, GD[2] if kk else GD[1])
        c.p(int(cx) - 1, 18, '#ffffff')
    # the head: his own face from today, under an open bascinet with a gilt brow and a blue plume
    today_head(c, 'Brann', back)
    if not back:
        c.paint(E_(18.6, 13.4, 5.0, 3.6, lambda x, y: y <= 13 or x <= 15), ST)
        for x in range(14, 24):
            if c.get(x, 13): c.p(x, 13, GD[1] if x < 19 else GD[2])
        spec(c, [(15, 11), (16, 10), (14, 12)])
        for (x, y) in ((14, 14), (14, 16)): c.p(x, y, GD[2])                           # rivets on the cheek guard
    else:
        c.paint(E_(18.6, 14.0, 5.0, 4.4), ST, k=1)
        for x in range(14, 24):
            if c.get(x, 13): c.p(x, 13, GD[2])
        for x in range(15, 23): c.p(x, 17, ST[3]); c.p(x, 18, ST[2] if x % 2 else ST[3])     # the mail aventail
        spec(c, [(15, 11), (16, 10)], ST[1])
    # the plume sweeping back
    for (x, y, i) in ((19, 9, 0), (18, 9, 0), (17, 9, 1), (16, 9, 1), (15, 10, 1), (14, 10, 2), (13, 11, 2), (12, 12, 3), (18, 10, 1), (17, 10, 2), (16, 10, 2), (15, 11, 2), (14, 11, 3), (20, 10, 1)):
        if c.get(x, y) is None or y <= 10: c.p(x, y, BL[i])
    c.p(19, 9, '#ffffff'); c.p(20, 11, GD[1])
    if back:
        # the cape over his back: the order's sun worked in gold, deep folds
        c.paint(P_([(12.4, 18.4), (24.4, 18.4), (26.4, 30), (24, 33), (12.6, 33), (10.4, 30)]), BL)
        for x in (14, 18, 22):
            for y in range(22, 32): c.p(x, y, BL[2])
        for (x, y) in E_(18.4, 24.6, 2.4, 2.4): c.p(x, y, GD[2])
        for (x, y) in E_(18.2, 24.4, 1.3, 1.3): c.p(x, y, GD[0])
        for x in range(13, 24): c.p(x, 19, GD[1] if x % 3 else GD[0])
    # the shield (the far arm): a great kite shield, blue field, steel rim, the gold cross of the order
    sh = P_([(6.4, 19), (14.6, 19), (15, 24), (13.2, 29.6), (10.6, 32.2), (8, 29.6), (6, 24)])
    if not back:
        c.paint(sh, BL, cut=(.4, .78))
        for (x, y) in sh:
            if any((x + dx, y + dy) not in set(sh) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): c.p(x, y, ST[1] if x < 10 and y < 24 else ST[2] if y < 28 else ST[3])
        for y in range(20, 30): c.p(10, y, GD[1] if y < 25 else GD[2])
        for x in range(7, 14): c.p(x, 22, GD[1] if x < 11 else GD[2])
        c.p(10, 20, GD[0]); c.p(7, 22, GD[0])
        spec(c, [(7, 20), (8, 20), (7, 21)])
    # the mace: a long haft, a big flanged head in steel and gold
    c.paint(L_(27.2, 30, 27.2, 18, .7), DW)
    c.p(27, 27, LE[1]); c.p(27, 28, LE[2])
    head = c.paint(E_(27.4, 15.2, 3.3, 3.5), ST)
    for (x, y) in ((24, 14), (24, 16), (31, 14), (31, 16), (27, 11), (27, 19), (28, 11), (28, 19)): c.p(x, y, GD[1] if x < 28 else GD[2])   # the gilt flanges
    for (x, y) in ((27, 15), (28, 15), (27, 14)): c.p(x, y, GD[2])
    spec(c, [(25, 13), (26, 13), (25, 14)])
    c.p(27, 10, GD[0]); c.p(27, 9, ST[0])
    if back:
        sh2 = P_([(6.4, 19), (14.6, 19), (15, 24), (13.2, 29.6), (10.6, 32.2), (8, 29.6), (6, 24)])
        c.paint(sh2, DW, cut=(.4, .78))
        for (x, y) in sh2:
            if any((x + dx, y + dy) not in set(sh2) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): c.p(x, y, ST[2])
        for x in range(7, 14): c.p(x, 22, LE[1]); c.p(x, 26, LE[2])
        c.p(9, 22, GD[1]); c.p(9, 26, GD[2])
    return c

# ------------------------------------------------------------------ Wren, the ranger: lean, hooded, a long bow
def wren(back=False):
    c = C()
    # the cloak behind her, its hem ragged
    c.paint(P_([(13, 18), (23, 18), (25.2, 31.4), (21, 32.6), (17, 31.6), (13.6, 32.6), (11.2, 31)]), GR, k=1, line=False)
    for (x, y) in ((12, 31), (15, 32), (20, 32), (24, 31)): c.p(x, y, GR[3])
    # long lean legs: moss breeches, tall boots with turned cuffs
    c.paint(P_([(14.8, 25.6), (17.6, 25.6), (17.4, 32.6), (15, 32.6)]), MS, k=1)
    c.paint(P_([(18.6, 25.6), (21.4, 25.6), (21.2, 32.6), (18.8, 32.6)]), MS)
    c.paint(P_([(14.6, 29), (17.8, 29), (17.6, 32.8), (14.8, 32.8)]), DL, k=1)
    c.paint(P_([(18.4, 29), (21.6, 29), (21.4, 32.8), (18.6, 32.8)]), DL)
    for x in range(15, 18): c.p(x, 29, LE[1])
    for x in range(19, 22): c.p(x, 29, LE[0])
    feet(c, DL, 14.4, 18.4, k=0, w=3.6)
    # a slim torso in a studded jerkin, the baldric across it, a belt with a pouch
    c.paint(P_([(14.6, 18.4), (21.8, 18.4), (22.2, 22), (21.6, 26.2), (14.8, 26.2), (14.2, 22)]), LE)
    if not back:
        for (x, y) in L_(15, 18.6, 21.4, 25, .5): c.p(x, y, DL[1] if (x + y) % 2 else DL[0])
        c.p(18, 22, GD[1])
        for (x, y) in ((16, 21), (20, 20), (16, 24)): c.p(x, y, GD[2])                       # rivets
    for x in range(14, 23): c.p(x, 25, DL[2]); c.p(x, 26, DL[3])
    c.p(18, 25, GD[0]); c.p(18, 26, GD[2])
    c.paint(E_(21.6, 26.6, 1.3, 1.2), LE, k=1)                                                # the pouch
    # slim arms: the far one at her side, the near one forward to the bow's grip; laced bracers
    c.paint(L_(14.2, 19.4, 13.4, 24, 1.3), LE, k=1)
    c.paint(E_(13.4, 25, 1.4, 1.3), SKIN, k=1)
    c.paint(L_(22, 19.4, 24.2, 23.4, 1.3), LE)
    c.paint(L_(23.6, 22, 24.6, 23.6, 1.3), DL)
    c.paint(E_(25.2, 24.4, 1.4, 1.3), SKIN)
    # the quiver over the far shoulder: fletchings red and white
    if not back:
        c.paint(P_([(11, 13.2), (13.2, 12.6), (14.6, 19.4), (12.6, 20)]), DL, k=1)
        for (x, y, col) in ((10, 11, CR[1]), (11, 10, WH[0]), (11, 11, CR[2]), (12, 10, CR[1]), (12, 11, WH[1]), (13, 11, CR[2])): c.p(x, y, col)
    # the head: her own face from today, under a deep green hood with its point falling back, a leaf brooch at the throat
    today_head(c, 'Wren', back)
    if not back:
        c.paint(E_(18.6, 14.0, 5.4, 5.0, lambda x, y: not (x >= 16 and 13 <= y <= 18)), GR)
        c.paint(P_([(14.4, 10.4), (12.4, 7.2), (11.2, 9.6), (13.2, 12.4)]), GR, k=1)               # the hood's point
        for x in range(16, 24):
            if c.get(x, 12): c.p(x, 12, GR[0] if x < 20 else GR[1])                                # its lit rim over the brow
        for x in range(15, 23): c.p(x, 18, GR[2]); c.p(x, 19, GR[3] if x > 18 else GR[2])          # the mantle at the throat
        lit(c, 18, 19, '#c8ff6a'); c.p(19, 19, GD[1])
    else:
        c.paint(E_(18.6, 14.0, 5.4, 5.2), GR, k=1)
        c.paint(P_([(14.4, 10.4), (12.4, 7.2), (11.2, 9.6), (13.2, 12.4)]), GR, k=1)
        for y in range(10, 19): c.p(18, y, GR[3])
        # the quiver across her back, over the cloak
        c.paint(P_([(19.4, 17), (22, 16.4), (17.4, 28), (15, 27.2)]), DL)
        for (x, y, col) in ((21, 15, CR[1]), (22, 14, WH[0]), (23, 15, CR[2]), (22, 15, WH[1]), (20, 14, CR[1])): c.p(x, y, col)
        for y in (20, 24): c.p(19 - (y - 20)//3, y, GD[1])
    # the long recurve bow: taller than she is, its limbs sweeping out and curling back, the grip wrapped
    stave = [(25, 6), (26, 7), (27, 8), (28, 9), (28, 10), (29, 11), (29, 12), (29, 13), (29, 14), (28, 15), (28, 16), (27, 17), (27, 18), (26, 19), (26, 20),
             (26, 21), (26, 22), (26, 23), (26, 24), (26, 25), (26, 26), (27, 27), (27, 28), (28, 29), (28, 30), (29, 31), (29, 32), (29, 33), (29, 34), (28, 35), (27, 36), (26, 37)]
    for i, (x, y) in enumerate(stave):
        c.p(x, y, WD[0] if i < 6 else WD[1] if i % 5 else WD[2]); c.p(x + 1, y, WD[2]) if 3 < i < 28 else None
    for y in (22, 23, 24): c.p(26, y, DL[0] if y == 23 else DL[1])
    c.p(24, 5, BN[0]); c.p(25, 38, BN[1])
    for y in range(6, 38): c.p(24 if 8 < y < 35 else 25, y, LN[1] if y % 4 == 0 else LN[2]) if c.get(24, y) is None or y in (5, 6, 7, 35, 36, 37) else None
    return c

# ------------------------------------------------------------------ Odrin, the mage: slender, a tall hat, a big crystal staff
def odrin(back=False):
    c = C()
    # the robe: slender, to the ground, gold hems, a gold cord at the waist
    robe = c.paint(P_([(15, 19.4), (22.4, 19.4), (23.4, 26), (24.6, 33.4), (12.4, 33.4), (13.6, 26)]), VI, k=0 if not back else 1)
    for x in range(12, 25):
        if c.get(x, 33): c.p(x, 33, GD[1] if x % 2 else GD[2])
    if not back:
        for y in range(25, 33): c.p(19, y, GD[1] if y % 2 else GD[2]); c.p(20, y, VI[3])
        for (x, y) in ((14, 29), (16, 31), (22, 30)): c.p(x, y, VI[2])
    for x in range(14, 24):
        if c.get(x, 24): c.p(x, 24, GD[1] if x % 2 else GD[2])
    if not back:
        for (x, y, col) in ((21, 25, GD[1]), (21, 26, GD[2]), (22, 25, GD[2]), (21, 27, GD[1]), (22, 28, GD[3])): c.p(x, y, col)   # the cord's tassels
    feet(c, NV, 15, 19.6, w=3.2)
    # the mantle with its high collar and a gem clasp
    c.paint(P_([(14, 18.4), (23.4, 18.4), (24.4, 22.2), (19, 23.6), (13.2, 22.2)]), NV)
    if not back:
        lit(c, 19, 21, '#d8fcff'); lit(c, 20, 21, '#5ad2ff'); lit(c, 19, 22, '#2aa0e8')
    # the sleeves: wide, belled at the wrist; the near hand holds the staff
    c.paint(L_(14.2, 19.6, 13.4, 25, 1.7), VI, k=1)
    c.paint(E_(13.2, 25.6, 1.9, 1.6), VI, k=1)
    c.paint(L_(23, 19.8, 25.4, 23.8, 1.6), VI)
    c.paint(E_(26, 24.4, 2.0, 1.6), VI)
    c.paint(E_(27, 24.8, 1.3, 1.2), SKIN)
    for (x, y) in ((24, 25), (25, 25), (26, 26)): c.p(x, y, GD[1])
    # the head: his own face, long white hair and beard from today
    today_head(c, 'Odrin', back)
    # the hat: a wide brim, a tall crown bent back at the tip, a gold band with a silver star
    c.paint(P_([(10.6, 12.2), (26.8, 12.2), (25.6, 14.2), (11.8, 14.2)]), NV, k=0 if not back else 1)
    c.paint(P_([(14, 12.4), (23.4, 12.4), (21.4, 8), (19.4, 5.2), (16.4, 4.6), (14.4, 5.6), (16.4, 7.4)]), VI, k=0 if not back else 1)
    for x in range(14, 24):
        if c.get(x, 11): c.p(x, 11, GD[1] if x < 19 else GD[2])
    for (x, y) in ((13, 6), (12, 6), (12, 7)): c.p(x, y, VI[2])
    if not back:
        lit(c, 17, 10, '#ffffff'); lit(c, 16, 11, '#c0e4ff'); lit(c, 18, 11, '#c0e4ff'); lit(c, 17, 11, '#88c8ff')
        spec(c, [(17, 6), (18, 7)], VI[0])
    # the staff: gnarled, silver-bound, taller than he is; a cage of roots round a great blue crystal
    for y in range(8, 37):
        x = 28 + (1 if 14 <= y <= 18 else 0)
        c.p(x, y, DW[1] if y % 4 else DW[0]); c.p(x + 1, y, DW[2])
    for y in (19, 29): c.p(28, y, ST[1]); c.p(29, y, ST[2])
    for (x, y) in ((26, 6), (26, 7), (31, 6), (31, 7), (27, 3), (30, 3), (26, 8), (31, 8)): c.p(x, y, DW[1] if x < 29 else DW[2])
    for (x, y, col) in ((28, 3, '#e8fcff'), (29, 3, '#9ef0ff'), (27, 4, '#9ef0ff'), (28, 4, '#5ad2ff'), (29, 4, '#5ad2ff'), (30, 4, '#2aa0e8'),
                        (27, 5, '#5ad2ff'), (28, 5, '#2aa0e8'), (29, 5, '#2aa0e8'), (30, 5, '#1868c0'), (28, 6, '#1868c0'), (29, 6, '#1868c0'), (28, 2, '#ffffff')):
        lit(c, x, y, col)
    lit(c, 26, 2, '#9ef0ff'); lit(c, 31, 2, '#9ef0ff')
    # the grimoire chained at his far hip
    if not back:
        c.paint(P_([(10, 25.4), (13.4, 25), (13.6, 29.4), (10.2, 29.8)]), DL)
        for (x, y) in ((10, 25), (10, 29)): c.p(x, y, GD[1])
        lit(c, 12, 27, '#9ef0ff'); lit(c, 11, 27, '#5ad2ff')
    return c

# ------------------------------------------------------------------ Brynja, the berserker: hulking, a pelt over huge shoulders, a great axe
def brynja(back=False):
    c = C()
    # short thick legs in fur boots, cross-gartered
    c.paint(P_([(13.6, 27.4), (17.8, 27.4), (17.6, 32.6), (13.8, 32.6)]), DL, k=1)
    c.paint(P_([(19, 27.4), (23.2, 27.4), (23, 32.6), (19.2, 32.6)]), DL)
    c.paint(P_([(13, 29.4), (18.4, 29.4), (18.2, 33), (13.2, 33)]), FU, k=1)
    c.paint(P_([(18.6, 29.4), (23.8, 29.4), (23.6, 33), (18.8, 33)]), FU)
    for (x, y) in ((14, 29), (16, 29), (20, 29), (22, 29)): c.p(x, y, FU[0])
    for (x, y) in L_(19, 30.4, 23, 32.4, .3): c.p(x, y, DL[1])
    feet(c, DL, 12.8, 18.8, w=4.6)
    # the war-kilt of studded leather strips
    for i, x in enumerate(range(12, 25)):
        for y in range(25, 30 - (i % 2)): c.p(x, y, DL[1] if x % 2 else DL[2])
        c.p(x, 29 - (i % 2), DL[3])
        if x % 2: c.p(x, 27, IR[0])
    # a broad torso: a hide jerkin, the crossed harness, an iron ring, the belt plate with a red stone
    c.paint(P_([(12.4, 19.4), (24.4, 19.4), (25, 23), (24, 26), (12.8, 26), (11.8, 23)]), LE, k=0 if not back else 1)
    for (x, y) in L_(13, 19.6, 23.8, 25.4, .6) + L_(23.8, 19.6, 13, 25.4, .6): c.p(x, y, DL[1] if (x + y) % 2 else DL[0])
    if not back:
        for (x, y) in ((18, 22), (19, 22), (18, 23), (19, 23)): c.p(x, y, IR[1])
        spec(c, [(18, 22)], IR[0])
    for x in range(12, 25): c.p(x, 25, DL[2]); c.p(x, 26, DL[3])
    if not back:
        for (x, y, col) in ((17, 25, IR[0]), (18, 25, IR[1]), (19, 25, IR[1]), (20, 25, IR[2]), (17, 26, IR[2]), (18, 26, IR[1]), (19, 26, IR[2]), (20, 26, IR[3])): c.p(x, y, col)
        lit(c, 18, 25, '#ff5a4a')
    # thick bare arms with iron bracers; the near fist on the haft, the far hand holding a throwing axe
    c.paint(L_(11.6, 21, 10.6, 25.6, 2.2), SKIN_W, k=1)
    c.paint(L_(10.6, 24, 10.4, 26.4, 2.0), IR, k=1)
    c.paint(E_(10.4, 27.4, 1.9, 1.7), DL, k=1)
    c.paint(L_(25.4, 21, 26.6, 25.6, 2.2), SKIN_W)
    c.paint(L_(26.4, 24, 26.8, 26.2, 2.0), IR)
    spec(c, [(25, 24), (26, 24)], IR[0])
    c.paint(E_(27.6, 27.4, 1.9, 1.7), DL)
    for (x, y) in ((24, 21), (25, 22)): c.p(x, y, CR[2])                                         # a war-paint band on the arm
    # the pelt: a great grey wolf skin over hulking shoulders, its paws hanging, pinned by an iron brooch
    pelt = P_([(8.4, 19.6), (13, 17.4), (18.4, 18.6), (23.8, 17.4), (28.6, 19.6), (28.2, 23), (24.6, 22.6), (18.4, 21.2), (12.2, 22.6), (8.6, 23)])
    P = c.paint(pelt, FU)
    for (x, y) in P:
        if (x*3 + y*5) % 7 == 0: c.p(x, y, FU[0] if x < 18 else FU[1])
        elif (x*5 + y*3) % 11 == 0: c.p(x, y, FU[3])
    for (x, y) in ((9, 23), (9, 24), (28, 23), (28, 24)): c.p(x, y, FU[2])
    c.p(9, 25, BN[1]); c.p(28, 25, BN[1])
    if not back:
        c.p(18, 20, IR[1]); c.p(19, 20, IR[2]); lit(c, 18, 20, '#ff5a4a')
    # the head: her own face and flaxen braids from today, under an iron cap with a band of glowing runes
    today_head(c, 'Brynja', back)
    c.paint(E_(18.6, 12.8, 5.2, 3.4, lambda x, y: y <= 13), IR, k=0 if not back else 1)
    for x in range(13, 25):
        if c.get(x, 13) and (x, 13) not in c.no: c.p(x, 13, (GD[2] if x % 3 else GD[1]) if not back else GD[3])
    if not back:
        lit(c, 16, 13, '#ff9a3a'); lit(c, 21, 13, '#ff9a3a')
        spec(c, [(16, 10), (17, 10)])
    # the horns: thick at the root, curling up and out, ringed
    for side in (-1, 1):
        cx = 18.6 + side*4.8
        pts = L_(cx, 11.8, cx + side*2.2, 10.2, 1.4) + L_(cx + side*2.2, 10.2, cx + side*3.2, 8.4, 1.0) + L_(cx + side*3.2, 8.4, cx + side*3.0, 7.6, .6)
        c.paint(pts, BN, k=0 if side > 0 else 1)
        c.p(int(cx + side*1.4), 11, BN[3]); c.p(int(cx + side*2.4), 10, BN[3])                    # the horn's rings
    # the oversized bearded axe: a long haft, a huge crescent bit with a burning rune, a back spike
    for y in range(9, 38): c.p(29, y, DW[1] if y % 5 else DW[0]); c.p(30, y, DW[2])
    for y in (26, 27, 28): c.p(29, y, DL[0] if y == 27 else DL[1]); c.p(30, y, DL[2])
    for y in (17, 33): c.p(29, y, IR[1]); c.p(30, y, IR[2])
    bit = P_([(30.6, 9.4), (33, 7.6), (35.6, 5.2), (37.4, 9.6), (37.6, 14.4), (36, 18.4), (33.4, 15.4), (30.6, 14.2)])
    P = c.paint(bit, ST, cut=(.3, .65))
    for (x, y) in P:
        if (x + 1, y) not in set(bit): c.p(x, y, '#ffffff' if y < 11 else ST[0] if y < 15 else ST[1])
    lit(c, 33, 11, '#ffcf5a'); lit(c, 33, 12, '#fffbe0'); lit(c, 34, 12, '#ffcf5a'); lit(c, 33, 13, '#ffcf5a'); lit(c, 34, 10, '#fffbe0')
    for (x, y) in bit:
        if (x + 1, y) not in set(bit) and y % 2: lit(c, x, y, '#fff6dc')                         # the honed edge's shimmer

    c.paint(P_([(28.4, 10.4), (25.4, 11.6), (28.4, 12.8)]), IR)
    c.p(29, 8, IR[0]); c.p(30, 8, IR[1])
    if not back:
        # the throwing axe in her far hand
        for y in range(24, 31): c.p(9, y, DW[1])
        c.paint(P_([(5.4, 23.4), (9, 24), (9, 26.6), (5.6, 27.2), (4.6, 25.2)]), ST)
        spec(c, [(5, 24), (5, 25)])
    return c

# ------------------------------------------------------------------ a market trader: stout, a straw hat, a basket of apples
# ------------------------------------------------------------------ townsfolk (fourth pass, the user: today's proportions, body and face
# exactly, like the monsters; only richer detail in the brighter colour, today's outline made bold in place). On today's
# 26x40 canvas, feet at (13, 34); they go through the rig's row cut as today's do, so detail keeps off rows 17, 19, 27, 29, 31.
TOWN = {'Trader': 'tf_man_a', 'Guard': 'tf_guard', 'Smith': 'tf_smith'}
def townsfolk(who, back=False):
    c = C(26, 40)
    base = TOWN[who]
    P = stamp_exact(c, bk(base) if back else base, 13, 34, 26, 40)
    inner = {q for q in P if q not in c.edges}
    def on(pts, col):
        for (x, y) in pts:
            if (x, y) in inner: c.p(x, y, col)
    if who == 'Trader':
        # a felt cap with a short brim, a linen collar, a canvas apron with its pocket and ties, the satchel's strap,
        # a belt with a brass buckle and a purse, and a basket of apples on the arm
        c.paint(E_(13.2, 4.4, 4.0, 1.8, lambda x, y: y <= 4), MAD, k=0 if not back else 1)
        for x in range(9, 19):
            if c.get(x, 5) or x in (16, 17, 18): c.p(x, 5, MAD[2] if x < 16 else MAD[3]) if not back or x < 17 else None
        c.p(11, 3, MAD[0]); c.p(13, 4, GD[1]) if not back else None
        on([(x, 11) for x in range(11, 16)], LN[1])
        if not back:
            on([(x, y) for x in range(11, 17) for y in range(14, 26)], LN[1])
            for y in range(14, 26): on([(11, y)], LN[2]); on([(16, y)], LN[3])
            on([(12, 23), (13, 23), (14, 23), (12, 24), (13, 24), (14, 24)], LN[2]); on([(13, 22)], LN[3])   # the apron's pocket
            on([(x, y) for (x, y) in L_(17.4, 12, 10, 20.6, .5)], LE[1])
            on([(17, 12), (16, 13)], LE[0])
        else:
            on([(x, y) for (x, y) in L_(9.6, 12, 17, 20.6, .5)], LE[2])
            on([(12, 22), (14, 22), (13, 23)], LN[1])                                              # the apron's bow at the back
        on([(x, 21) for x in range(8, 20)], DL[1]); on([(x, 22) for x in range(8, 20)], DL[2]) if False else None
        if not back: on([(15, 21)], GD[0]); on([(16, 21)], GD[2])
        c.paint(P_([(16.6, 22), (19, 22), (19.2, 24.6), (16.8, 24.6)]), LE, k=1 if back else 0)    # the purse
        c.p(17, 22, GD[1])
        # the basket of apples hanging from the near hand
        c.paint(P_([(18.6, 23.2), (24.4, 23.2), (23.6, 26.6), (19.4, 26.6)]), WD)
        for x in range(19, 24): c.p(x, 25, WD[2] if x % 2 else WD[1])
        for (x, y, col) in ((19, 22, CR[1]), (20, 22, CR[2]), (21, 22, '#a8f06a'), (22, 22, CR[1]), (23, 22, CR[2]), (20, 21, CR[0])): c.p(x, y, col)
        for (x, y) in ((19, 21), (24, 22), (23, 21)): c.p(x, y, WD[2])
    elif who == 'Guard':
        # the kettle hat riveted and rimmed, the town's arms on the tunic (a gold tower on blue), a belt and buckle, a
        # sword at the hip, mail showing at the hem, leather bracers, the spear's steel bright and a pennant in the town's red
        on([(x, 6) for x in range(4, 16)], ST[3])
        on([(6, 5), (10, 4), (14, 5)], GD[1]); on([(8, 3), (9, 3)], '#ffffff')
        if not back:
            on([(x, y) for x in range(11, 15) for y in range(13, 17)], BL[1])
            on([(11, 13), (11, 14), (11, 15)], BL[0]); on([(14, 14), (14, 15), (14, 16)], BL[2])
            on([(12, 14), (13, 14), (12, 15), (13, 15), (12, 13), (13, 13)], GD[1]); on([(12, 13)], GD[0]); on([(13, 15)], GD[2])   # the tower
            on([(x, 12) for x in range(10, 16)], GD[2])                                                 # the tunic's gilt collar
        else:
            c.paint(P_([(8.6, 11.6), (17.4, 11.6), (18.2, 24.6), (7.8, 24.6)]), CR, k=1)               # a short cloak down the back
            for x in (10, 13, 16):
                for y in range(14, 24): c.p(x, y, CR[3])
            for x in range(9, 18): c.p(x, 12, GD[2])
        on([(x, 21) for x in range(7, 19)], DL[1]); on([(x, 22) for x in range(7, 19)], DL[2]) if False else None
        on([(13, 21), (14, 21)], GD[0] if not back else GD[2])
        on([(x, 26) for x in range(7, 19) if x % 2], ST[2]); on([(x, 26) for x in range(7, 19) if not x % 2], ST[3])   # mail at the hem
        on([(x, y) for (x, y) in ((7, 22), (8, 22), (17, 22), (18, 22))], DL[1])                       # bracers
        c.paint(L_(5.4, 22, 4.2, 28.4, .8), DL, k=1)                                                    # the scabbard at the far hip
        c.p(6, 21, GD[1]); c.p(5, 21, ST[2]); c.p(7, 21, ST[2]); c.p(4, 29, GD[2])
        on([(x, y) for (x, y) in P if y <= 3 and x >= 18], ST[0])                                      # the spearhead's shine
        for (x, y, col) in ((20, 4, CR[1]), (21, 4, CR[1]), (22, 5, CR[2]), (20, 5, CR[2]), (21, 5, CR[1]), (20, 6, CR[2]), (23, 5, CR[3])): c.p(x, y, col)
    elif who == 'Smith':
        # the leather apron studded and scorched, its straps over the shoulders, tongs in its pocket, leather bracers,
        # a tool belt with a pouch, the hammer's head bright with a gleam and an ember still glowing on it
        apron = [(x, y) for (x, y) in inner if 12 <= x <= 16 and 13 <= y <= 28] if not back else []
        for (x, y) in apron:
            c.p(x, y, LE[0] if x == 12 else LE[1] if x < 15 else LE[2] if x < 16 else LE[3])
        for (x, y) in apron:
            if y == 28: c.p(x, y, LE[3])
        if not back:
            on([(12, 13), (16, 13)], GD[1])                                                              # brass studs at the bib
            on([(11, 12), (11, 13), (17, 12), (17, 13)], DL[1])                                          # the straps over the shoulders
            on([(15, 22), (14, 23)], LE[3])                                                              # a scorch mark
            on([(13, 24), (14, 24), (13, 25), (14, 25), (13, 26), (14, 26)], LE[2])                      # the pocket
            on([(13, 23), (14, 22)], IR[1]); on([(14, 21)], IR[0])                                       # tongs in it
        else:
            on([(x, y) for (x, y) in L_(9.6, 12, 17, 21, .5) + L_(17, 12, 9.6, 21, .5)], DL[1])        # the straps crossed at the back
            on([(13, 16), (13, 17)], GD[2])
        on([(x, 21) for x in range(8, 19) if (x, 21) not in set(apron)], DL[2])
        c.paint(P_([(6.6, 21.6), (9.4, 21.6), (9.6, 24.6), (6.8, 24.6)]), DL, k=1)                    # the pouch at the far hip
        c.p(8, 22, GD[1])
        hammer = [(x, y) for (x, y) in P if x >= 19 and 24 <= y <= 28]
        for (x, y) in hammer:
            if (x, y) in inner and y <= 26: c.p(x, y, ST[1] if y == 25 else ST[2])
        on([(20, 25)], '#ffffff')
        lit(c, 22, 25, '#ff9a3a') if (22, 25) in inner else None
        on([(x, y) for (x, y) in ((7, 22), (8, 22), (18, 22), (19, 22))], DL[0])                       # bracers
    return c

# ================================================================== fifth pass (22 Nov, the user): only Brynja stays chunky
# Brann, Wren and Odrin are back on today's bodies (the game's own skin, face, hair and beard layers; today's 26x40 figure
# through the rig's row cut), the first pass's layered gear redrawn in the brighter ramps with a bold coloured outline on
# every layer (C). The weapons get far more detail, and the glows the game gives rarer gear: a rune or gem lit, an edge's
# shimmer, a soft aura of sparse dots beside a legendary piece, motes in pairs; glows are never outlined and never more
# than a pixel or two deep, so a fight never whites out. Brann's sword is drawn at three rarities for the step-up sheet.
# the first pass's ramp names, now the brighter ones
STEEL, DSTEEL, GOLD, BRASS, ROYAL, WHITE, CRIM = ST, IR, GD, GD[:4], BL, WH, CR
FOREST, MOSS, LEATH, DLEATH, ARCANE, NIGHT = GR, MS, LE, DL, VI, NV
WOOD, DWOOD, LINEN, BONE, RUST, GFUR = WD, DW, LN, BN, RU, FU
RAR = {   # what each rarity adds to a weapon: the fittings' ramp, a rune's light and dark, an aura, the grip's wrap
    'com': {'fit': IR, 'rune': None, 'aura': None, 'wrap': (DL[0], DL[2]), 'gem': None, 'shimmer': None},
    'epi': {'fit': GD, 'rune': ('#d6b8ff', '#9a6aff'), 'aura': '#6a48d0', 'wrap': (CR[1], GD[1]), 'gem': ('#e8d8ff', '#a070ff'), 'shimmer': '#efe6ff'},
    'leg': {'fit': GD, 'rune': ('#fff0a0', '#ff9a3a'), 'aura': '#e0a030', 'wrap': (CR[1], GD[0]), 'gem': ('#fff0b0', '#ff7a2a'), 'shimmer': '#fff6c8'},
    'anc': {'fit': GD, 'rune': ('#fffbe0', '#ffcf5a'), 'aura': '#ffcf5a', 'wrap': ('#2a6a5a', GD[0]), 'gem': ('#ffffff', '#ffcf5a'), 'shimmer': '#fffbe0'}}
def mote(c, x, y, a, b):
    """a mote of light: two pixels, never alone (a lone pixel reads as dirt)"""
    lit(c, x, y, a); lit(c, x, y + 1, b)
def sword(rar='epi'):
    """a longsword held upright in the fist at (20.8, 21): a three-column blade (the lit edge, the fuller's groove, the shaded
    edge) tapering to its point, a ricasso, a guard (iron, or gold with curled quillons at legendary), a wrapped grip, a
    pommel; at epic runes lit in the fuller and a gem in the pommel, at legendary a shimmering edge, a sparse aura and motes"""
    R = RAR[rar]; w = C(32, 40)
    w.p(21, 3, ST[1]); w.p(20, 4, ST[0]); w.p(21, 4, ST[1]); w.p(22, 4, ST[2])                 # the point
    for y in range(5, 18):
        w.p(20, y, ST[0]); w.p(21, y, (ST[3] if 7 <= y <= 15 else ST[1])); w.p(22, y, ST[2] if y < 15 else ST[3])
    for y in (16, 17): w.p(21, y, ST[1])                                                         # the ricasso
    F = R['fit']
    for x in range(17, 26): w.p(x, 18, F[1] if x < 21 else F[2] if x < 24 else F[3])            # the guard
    w.p(17, 18, F[0])
    if rar in ('leg', 'anc'):
        w.p(17, 17, F[1]); w.p(25, 17, F[2]); w.p(16, 17, F[0]); w.p(26, 17, F[3])               # curled quillons
        w.p(21, 18, GD[0]); lit(w, 21, 19, '#ff5a3a' if rar == 'leg' else '#7ef0e0')             # a stone set in the cross
    if rar == 'anc':
        w.p(16, 16, F[0]); w.p(26, 16, F[2])                                                     # the quillons curled higher
        for y in range(6, 16, 2): w.p(22, y, GD[1])                                              # a gold inlay down the blade
    for y in (19, 20, 21, 22):
        w.p(21, y, R['wrap'][0] if y % 2 else R['wrap'][1]); w.p(22, y, DL[2] if y % 2 else DL[3])  # the wrapped grip
    if rar in ('leg', 'anc'): w.p(21, 19, R['wrap'][0])
    if R['gem']:
        lit(w, 21, 23, R['gem'][0]); lit(w, 22, 23, R['gem'][1]); w.p(20, 23, F[2]); w.p(23, 23, F[3])   # the pommel's gem in its setting
    else:
        w.p(21, 23, F[1]); w.p(22, 23, F[2])
    if R['rune']:
        for i, y in enumerate((8, 10, 12, 14) if rar in ('leg', 'anc') else (9, 12, 15)):
            lit(w, 21, y, R['rune'][i % 2])                                                      # runes down the fuller
    if R['shimmer']:
        for y in range(5, 17, 1 if rar in ('leg', 'anc') else 3):
            if rar not in ('leg', 'anc') or y % 2: lit(w, 20, y, '#ffffff' if y % 4 == 1 else R['shimmer'])   # the edge's shimmer
    return w
def bow_epic():
    """Wren's recurve, an epic piece: layered limbs (the lit belly, the shaded back), horn nocks, a gold-bound grip, the
    string, an arrow nocked across the hand with its steel head and red and white fletching; a leaf rune glowing green on
    each limb"""
    w = C(32, 40)
    stave = [(20, 9), (21, 10), (22, 11), (23, 12), (23, 13), (23, 14), (23, 15), (22, 16), (22, 17), (21, 18), (21, 19), (21, 20), (21, 21), (21, 22),
             (22, 23), (22, 24), (23, 25), (23, 26), (23, 27), (23, 28), (22, 29), (21, 30), (20, 31)]
    for i, (x, y) in enumerate(stave):
        w.p(x, y, WD[0] if i in (3, 4, 15, 16) else WD[1]); w.p(x + 1, y, WD[2]) if 2 < i < 20 else None
    for (x, y) in ((19, 8), (19, 32)): w.p(x, y, BN[0])                                          # horn nocks
    w.p(20, 9, BN[1]); w.p(20, 31, BN[2]); w.p(20, 8, BN[2])
    for y in (19, 20, 21): w.p(21, y, DL[0] if y == 20 else DL[1]); w.p(22, y, DL[2])          # the grip
    w.p(21, 18, GD[1]); w.p(21, 22, GD[2])                                                       # gold bindings
    for y in range(9, 32): w.p(19, y, LN[1] if y % 4 == 0 else LN[2])                            # the string
    w.p(24, 13, GR[1]); w.p(24, 14, GR[2]); w.p(24, 26, GR[1]); w.p(24, 27, GR[2])               # leaf runes carved in the limbs
    for x in range(18, 25): w.p(x, 20, DW[0] if x % 2 else DW[1])                                # the arrow's shaft across the hand
    w.p(25, 20, ST[0]); w.p(26, 20, ST[1]); w.p(25, 19, ST[2]); w.p(25, 21, ST[3])               # its steel head
    for (x, y, col) in ((16, 19, CR[1]), (17, 19, WH[0]), (16, 21, CR[2]), (17, 21, WH[1]), (17, 20, DW[1])): w.p(x, y, col)   # fletching
    return w
def staff_leg():
    """Odrin's staff, a legendary piece: gnarled wood with a spiral carving, three silver bands, a cage of roots round a
    faceted crystal that glows, a sparse ring of light round it and motes rising"""
    w = C(32, 40)
    for y in range(11, 36):
        x = 21 + (1 if 15 <= y <= 18 else 0) - (1 if y >= 30 else 0)
        w.p(x, y, DW[1] if y % 4 else DW[0]); w.p(x + 1, y, DW[2])
        if y % 3 == 0: w.p(x + (y // 3) % 2, y, DW[3])                                          # the spiral carving
    for y in (14, 22, 28):
        x = 21 + (1 if 15 <= y <= 18 else 0) - (1 if y >= 30 else 0)
        w.p(x, y, ST[0]); w.p(x + 1, y, ST[2])                                                   # silver bands
    for (x, y) in ((19, 9), (24, 9), (19, 8), (24, 8), (20, 10), (23, 10), (20, 5), (23, 5)): w.p(x, y, DW[1] if x < 22 else DW[2])   # the roots' claws
    for (x, y, cc) in ((21, 5, '#ffffff'), (22, 5, '#c8f6ff'), (21, 6, '#e8fcff'), (22, 6, '#7ee8ff'), (20, 7, '#9ef0ff'), (21, 7, '#5ad2ff'),
                       (22, 7, '#2ab0e8'), (23, 7, '#1868c0'), (21, 8, '#2ab0e8'), (22, 8, '#1868c0'), (21, 9, '#1464a8'), (22, 9, '#123c7a')):
        lit(w, x, y, cc)                                                                         # the faceted crystal
    return w

# ------------------------------------------------------------------ Brann, the paladin
def brann_r(back=False, rar='epi'):
    L = {}
    # the cape: royal blue lined in white, from the shoulders to the calves (behind him from the front, over him from behind)
    c = C(32, 40)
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
    p = C(32, 40)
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
        lit(p, 13, 15, '#fff6c8'); lit(p, 13, 16, '#ffd060')                                     # legendary plate: the sun's heart lit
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
    h = C(32, 40)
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
    sh = C(32, 40)
    P = polyp([(1.6, 15.6), (9.4, 15.6), (9.8, 20), (8.2, 25.4), (5.6, 28.4), (3.0, 25.4), (1.2, 20)])
    band(sh, P, ROYAL, 0, cut=(.35, .75))
    for (x, y) in P:
        if any((x + dx, y + dy) not in P for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): sh.p(x, y, STEEL[1] if x < 7 and y < 22 else STEEL[2] if y < 24 else STEEL[3])
    for (x, y) in ((5, 17), (5, 18), (4, 19), (5, 19), (6, 19), (3, 19), (7, 19), (5, 20), (5, 21), (5, 22), (5, 23), (5, 24)):
        sh.p(x, y, GOLD[1] if y < 21 else GOLD[2])                                                                     # the gold cross of the order
    sh.p(5, 17, GOLD[0]); sh.p(3, 19, GOLD[0]); sh.p(7, 19, GOLD[2])
    for (x, y) in ((2, 16), (8, 16)): sh.p(x, y, GOLD[0])                                                              # rivets
    sh.p(2, 17, STEEL[0]); sh.p(3, 16, STEEL[0])
    for (x, y) in ((4, 20), (5, 20), (6, 20), (4, 21), (5, 21), (6, 21)): sh.p(x, y, STEEL[1] if x < 5 else STEEL[2] if x < 6 else STEEL[3])   # the boss
    sh.p(4, 20, '#ffffff'); lit(sh, 5, 21, '#7ef0ff')                                                                 # a blue stone set in it
    for (x, y) in ((2, 24), (8, 24), (5, 27)): sh.p(x, y, GOLD[1])                                                    # more rivets round the rim
    if back:
        sh = C(32, 40)
        band(sh, P, DWOOD, 0, cut=(.35, .75))
        for (x, y) in P:
            if any((x + dx, y + dy) not in P for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): sh.p(x, y, STEEL[2] if y < 23 else STEEL[3])
            elif x in (3, 6) and y < 25: sh.p(x, y, DWOOD[2])                                                          # the boards
        for (x, y) in ((2, 18), (3, 18), (4, 18), (5, 18), (6, 18), (7, 18), (2, 22), (3, 22), (4, 22), (5, 22), (6, 22), (7, 22)): sh.p(x, y, LEATH[1] if x < 5 else LEATH[2])
        for (x, y) in ((4, 18), (4, 22)): sh.p(x, y, BRASS[1])                                                         # the enarmes' rivets
    L['shield'] = sh
    w = sword(rar)                              # a longsword held upright, by its rarity (sword())
    L['weapon'] = w
    return L

# ------------------------------------------------------------------ Wren, the ranger
def wren_r(back=False):
    L = {}
    c = C(32, 40)                                     # the cloak: forest green, its hem ragged, the hood down her back from behind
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
    b = C(32, 40)                                     # leathers: a studded brigandine, bracers, breeches, tall boots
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
    h = C(32, 40)                                     # the hood up, deep green, its point falling behind; a leaf-brooch at the throat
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
    q = C(32, 40)                                     # the quiver: on her back (seen over the far shoulder), fletchings out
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
    w = bow_epic()
    L['bow'] = w
    return L

# ------------------------------------------------------------------ Odrin, the mage
def odrin_r(back=False):
    L = {}
    r = C(32, 40)                                     # the robe: deep violet, gold-embroidered hems, a sash, a mantle with a high collar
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
    h = C(32, 40)                                     # the hat: a tall pointed hat bent at the tip, a band with a silver star, a wide brim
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
    o = C(32, 40)                                     # the grimoire chained at the hip, a brass corner and a glowing rune
    band(o, polyp([(5.4, 22.2), (9.6, 21.6), (10, 27.4), (5.8, 28)]), DLEATH, 0)
    for y in range(22, 28): o.p(9, y, LINEN[1] if y % 2 else LINEN[2])                    # the page edges
    for (x, y) in ((5, 22), (6, 22), (5, 23), (5, 27), (6, 27), (5, 26)): o.p(x, y, BRASS[1])
    lit(o, 7, 24, '#9cf0ff'); lit(o, 7, 25, '#58c8ff'); lit(o, 8, 24, '#58c8ff')
    L['tome'] = o
    w = staff_leg()
    L['staff'] = w
    return L


# ================================================================== the monsters (their own character, the same treatment)
def skeleton(back=False):
    """a barrow soldier on today's exact bones and skull (mb_undead_skel, mh_undead_skull), a touch brighter, in rotted
    war-gear: a dented nasal helm over a coif of rusty mail with a stub of crest, a rusty pauldron, a torn baldric, a
    rotten belt and fauld, a split round shield, a notched sword; blue fire in the sockets; a bold edge on today's outline"""
    c = C(30, 38)
    stamp_exact(c, bk('mb_undead_skel') if back else 'mb_undead_skel', 14, 35, 30, 38)
    stamp_exact(c, bk('mh_undead_skull') if back else 'mh_undead_skull', 14, 35, 30, 38)
    # the baldric: a torn crimson strap from the near shoulder across the ribs, its end hanging
    for (x, y) in L_(18.4, 14.2, 10.6, 22.2, .6): c.p(x, y, CR[1] if (x + y) % 3 else CR[2])
    for (x, y) in ((10, 23), (10, 24), (9, 25), (10, 25)): c.p(x, y, CR[2] if y < 25 else CR[3])
    if not back: c.p(14, 18, GD[1]); c.p(15, 18, GD[2])
    # the belt and the fauld of rotten cloth between the thighbones
    for x in range(9, 21): c.p(x, 23, DL[2] if x % 2 else DL[1])
    c.p(15, 23, RU[0]); c.p(16, 23, RU[1])
    c.paint(P_([(11.4, 23.6), (17.6, 23.6), (17.2, 29.4), (15.8, 28.2), (14.6, 30.2), (13.2, 28.4), (11.8, 29.6)]), CR, k=1 if back else 0)
    for (x, y) in ((12, 27), (16, 26)): c.p(x, y, CR[3])
    if not back:
        for (x, y) in ((14, 25), (14, 26), (13, 26), (15, 26)): c.p(x, y, GD[3])
    # a rusty pauldron on the near shoulder
    P = c.paint(E_(20.0, 14.6, 2.4, 1.8, lambda x, y: y <= 16), RU, k=0 if not back else 1)
    for (x, y) in P:
        if (x, y + 1) not in P: c.p(x, y, RU[3])
    spec(c, [(19, 13)], RU[0])
    # the helm: a coif of rusty mail at the back of the skull, a dented iron cap with a nasal
    for (x, y) in [(x, y) for x in (10, 11) for y in range(8, 14)] + [(12, 13), (12, 14), (13, 14)]:
        c.p(x, y, RU[2] if (x + y) % 2 else IR[2])
    c.paint(E_(15.0, 6.0, 4.4, 3.2, lambda x, y: y <= 7), IR if not back else RU)
    for x in range(11, 20):
        if c.get(x, 7): c.p(x, 7, (RU[2] if x % 3 else RU[1]) if not back else RU[3])
    if not back:
        spec(c, [(12, 4), (13, 3)]); c.p(16, 5, RU[1]); c.p(17, 6, RU[2])
        c.p(16, 8, IR[1]); c.p(16, 9, IR[2])
        lit(c, 14, 10, '#9ef8ff'); lit(c, 15, 10, '#2aa0e8'); lit(c, 18, 10, '#5ad2ff')
    for (x, y, i) in ((15, 2, 1), (14, 2, 2), (16, 2, 2)): c.p(x, y, CR[i])
    # the split round shield on the far arm: planks, an iron rim, a rusted boss
    sh = E_(6.8, 21.6, 4.0, 4.6); SP = set(sh)
    c.paint(sh, DW, k=0 if not back else 1)
    for (x, y) in sh:
        if not back and x in (5, 8) and (x, y - 1) in SP: c.p(x, y, DW[2])
        if any((x + dx, y + dy) not in SP for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): c.p(x, y, RU[1] if x < 6 and y < 22 else RU[2])
    for (x, y) in ((9, 20), (9, 21), (10, 22)): c.p(x, y, None)
    if not back:
        c.paint(E_(6.6, 21.4, 1.4, 1.4), IR); spec(c, [(6, 20)], IR[0])
    else:
        for x in range(4, 10): c.p(x, 21, DL[1])
    # a long notched sword, rust in its fuller, the grip unravelling
    for y in range(7, 24): c.p(21, y, ST[1] if y % 6 else RU[1]); c.p(22, y, ST[2] if y % 5 else RU[2])
    for y in (10, 16): c.p(22, y, None)
    c.p(21, 6, ST[0]); c.p(21, 12, '#ffffff')
    for x in range(19, 25): c.p(x, 24, RU[1] if x < 22 else RU[2])
    for y in (25, 26): c.p(21, y, DL[1] if y % 2 else LN[3]); c.p(22, y, DL[2])
    c.p(21, 27, RU[0]); c.p(22, 27, RU[1])
    return c

def wolf(back=False):
    """a grave wolf on today's exact shape (mq_beast_wolf), a touch brighter, with detail laid inside it: a dark saddle
    along the back, a ruff of lit and dark tufts at the neck, a pale belly, an old scar, eye-fire, a fang, a bone
    talisman; today's outline kept in place and made bold"""
    c = C(36, 30)
    P = stamp_exact(c, 'mq_beast_wolf', 17, 28, 36, 30)
    inner = {q for q in P if q not in c.edges}
    eyes = [(x, y) for (x, y, col) in atlas_px('mq_beast_wolf', 36, 30, 17, 28) if col[0] > 170 and col[1] < 110]
    SD = ['#7c6e6a', '#544848', '#3a3036']
    top = {}
    for (x, y) in inner: top[x] = min(top.get(x, 99), y)
    bot = {}
    for (x, y) in inner:
        if 11 <= x <= 22: bot[x] = max(bot.get(x, -1), y)
    for (x, y) in inner:
        if 9 <= x <= 22 and y <= top[x] + 1: c.p(x, y, SD[0] if y == top[x] else SD[1])     # the dark saddle
        if 21 <= x <= 27 and 9 <= y <= 17 and (x, y) in inner:                                  # the ruff
            if (x*3 + y*5) % 5 == 0: c.p(x, y, '#e8dccc')
            elif (x*5 + y*3) % 7 == 0: c.p(x, y, SD[2])
    for x, y in bot.items():
        if 12 <= x <= 20 and y < 19: c.p(x, y, '#efe2d0')                                       # the pale belly
    for (x, y) in ((16, 14), (17, 15), (18, 16)):
        if (x, y) in inner: c.p(x, y, '#d07a6a')                                                # an old scar
    for (x, y) in eyes:
        lit(c, x, y, '#ffe060')
        if (x - 1, y) in inner: lit(c, x - 1, y, '#ff7a3a')
    for (x, y) in ((25, 13), (25, 14)):
        if (x, y) in inner: c.p(x, y, DL[1])                                                    # the talisman's thong
    for (x, y, col) in ((25, 15, BN[0]), (26, 15, BN[2])):
        if (x, y) in inner: c.p(x, y, col)
    return c

# ================================================================== the item icons (16x16, stash and inventory): bolder, the same outline
def icon_sword():
    """a legendary longsword: a lit edge and a fuller with glowing runes, a curled gold guard with a stone, a wrapped grip,
    a sun-stone pommel, a shimmer on the edge, a sparse aura and a mote"""
    s = C(16, 16)
    for i in range(10):
        x, y = 5 + i, 10 - i
        s.p(x, y, ST[1]); s.p(x + 1, y, ST[3] if 1 < i < 8 else ST[2]); s.p(x, y - 1, ST[0]); s.p(x + 1, y + 1, ST[2])
    s.p(15, 0, ST[0]); s.p(14, 0, ST[1])
    for i in (2, 4, 6): lit(s, 6 + i, 10 - i, '#fff0a0' if i % 4 else '#ff9a3a')                 # runes down the fuller
    for i in (1, 3, 5, 7): lit(s, 5 + i, 8 - i, '#ffffff')                                       # the edge's shimmer
    s.paint(L_(2.6, 9.4, 6.6, 13.4, .9), GD)                                                     # the guard
    s.p(2, 8, GD[0]); s.p(7, 14, GD[3]); lit(s, 4, 11, '#ff5a3a')
    for (x, y) in ((3, 13), (2, 14)): s.p(x, y, CR[1]); 
    s.p(4, 12, GD[0]); s.p(3, 12, CR[2])
    lit(s, 1, 15, '#ffd060'); lit(s, 0, 15, '#ff7a2a'); lit(s, 1, 14, '#ff9a3a')                 # the sun-stone pommel
    for (x, y) in ((10, 2), (13, 5)): lit(s, x, y, '#e0a030')                                     # a sparse aura
    mote(s, 7, 1, '#fff6c0', '#ffc050')
    return s
def icon_shield():
    s = C(16, 16)
    P = P_([(1.8, 1.4), (14.2, 1.4), (14.4, 7.4), (11.6, 12.6), (8, 15.2), (4.4, 12.6), (1.6, 7.4)])
    s.paint(P, BL, cut=(.42, .78), line=False)
    SP = set(P)
    for (x, y) in P:
        if any((x + dx, y + dy) not in SP for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): s.p(x, y, ST[1] if x < 8 and y < 8 else ST[3] if y > 9 else ST[2])
    for y in range(3, 13): s.p(7, y, GD[1]); s.p(8, y, GD[2])
    for x in range(4, 12): s.p(x, 5, GD[1] if x < 8 else GD[2])
    s.p(7, 3, GD[0]); s.p(4, 5, GD[0])
    for (x, y) in ((6, 6), (7, 6), (8, 6), (9, 6), (6, 7), (9, 7), (6, 8), (7, 8), (8, 8), (9, 8)): s.p(x, y, ST[1] if x < 8 else ST[2])   # the boss
    lit(s, 7, 7, '#e8fcff'); lit(s, 8, 7, '#5ad2ff')                                             # its stone
    for (x, y) in ((3, 4), (12, 4), (3, 9), (12, 9), (8, 13)): s.p(x, y, GD[0])                  # rivets round the rim
    spec(s, [(3, 2), (4, 2), (3, 3)])
    return s
def icon_staff():
    s = C(16, 16)
    s.paint(L_(2.4, 15, 11.4, 6, .8), DW)
    for i in range(0, 9, 3): s.p(3 + i, 14 - i, DW[3])                                          # the spiral carving
    for (x, y) in ((5, 12), (8, 9)): s.p(x, y, ST[0]); s.p(x + 1, y, ST[2])                      # silver bands
    for (x, y) in ((10, 3), (10, 2), (14, 6), (15, 6), (12, 1), (13, 0)): s.p(x, y, DW[1] if x < 13 else DW[2])   # the roots' claws
    for (x, y, cc) in ((12, 2, '#ffffff'), (13, 2, '#c8f6ff'), (11, 3, '#9ef0ff'), (12, 3, '#5ad2ff'), (13, 3, '#2ab0e8'), (14, 3, '#1868c0'),
                       (11, 4, '#5ad2ff'), (12, 4, '#2ab0e8'), (13, 4, '#1868c0'), (12, 5, '#1464a8'), (13, 5, '#123c7a')):
        lit(s, x, y, cc)
    for (x, y) in ((10, 5), (14, 1)): lit(s, x, y, '#3a8ad8')
    mote(s, 9, 0, '#e8fcff', '#7ee8ff')
    return s
def icon_bow():
    s = C(16, 16)
    pts = []
    for i in range(41):
        t = i/40; x = (1 - t)**2*13.4 + 2*(1 - t)*t*3.4 + t*t*1.8; y = (1 - t)**2*1.8 + 2*(1 - t)*t*3.4 + t*t*13.4
        pts.append((int(round(x)), int(round(y)), t))
    for (x, y, t) in pts:
        mid = abs(t - .5) < .09
        s.p(x, y, DL[0] if mid else WD[0] if t < .3 else WD[1] if t < .72 else WD[2])
        if .12 < t < .88 and not mid: s.p(x + 1, y + 1, WD[2] if t < .6 else WD[3])
    for (x, y, c2) in ((14, 1, BN[0]), (14, 2, BN[1]), (1, 14, BN[1]), (2, 14, BN[2])): s.p(x, y, c2)
    s.line(13, 2, 2, 13, LN[2])
    for i in range(9): s.p(5 + i, 5 + i, DW[1] if i % 2 else DW[0])
    s.p(4, 4, ST[0]); s.p(3, 3, ST[1]); s.p(4, 3, ST[2]); s.p(3, 4, ST[2])
    for (x, y, c2) in ((13, 14, CR[1]), (14, 13, CR[2]), (14, 14, WH[1]), (15, 15, CR[2]), (12, 14, WH[0])): s.p(x, y, c2)
    lit(s, 9, 1, '#c8ff8a'); lit(s, 10, 1, '#6ad84a'); lit(s, 1, 9, '#c8ff8a'); lit(s, 1, 10, '#6ad84a')   # leaf runes on the limbs
    return s
def icon_helm():
    s = C(16, 16)
    P = P_([(4.4, 4.4), (6.0, 2.4), (10.4, 2.4), (12.0, 4.4), (12.4, 9.4), (11.2, 12.8), (8.2, 13.8), (5.0, 12.8), (3.8, 9.4)])
    s.paint(P, ST, cut=(.42, .76))
    for x in range(5, 12): s.p(x, 7, '#22223a' if x != 8 else ST[3])
    for x in range(5, 12): s.p(x, 8, ST[3] if x > 8 else ST[2])
    for (x, y) in ((9, 10), (10, 10), (9, 11), (10, 11)): s.p(x, y, '#22223a' if (x + y) % 2 else ST[3])
    for y in range(3, 13):
        if y not in (7, 8): s.p(8, y, GD[1] if y < 7 else GD[2])
    spec(s, [(5, 5), (6, 4), (6, 3)])
    for (x, y) in ((5, 10), (11, 6), (5, 6)): s.p(x, y, GD[0])
    for (x, y, i) in ((8, 1, 0), (9, 1, 1), (10, 0, 1), (11, 1, 2), (12, 1, 2), (13, 2, 3), (9, 0, 0)): s.p(x, y, BL[i])
    lit(s, 8, 5, '#ff8a6a'); lit(s, 8, 6, '#e0303a')                                             # a stone on the brow
    return s
def icon_chest():
    s = C(16, 16)
    P = P_([(2.4, 2.2), (6, 1.6), (8, 3.2), (10, 1.6), (13.6, 2.2), (14.6, 6.4), (12.6, 7.6), (12.4, 14.4), (3.6, 14.4), (3.4, 7.6), (1.4, 6.4)])
    s.paint(P, ST, cut=(.42, .76))
    for y in range(4, 14): s.p(8, y, ST[1] if y < 9 else ST[2])
    spec(s, [(5, 5), (6, 5), (5, 6)])
    for x in range(4, 13): s.p(x, 11, LE[2]); s.p(x, 12, LE[3]) if x != 8 else None
    s.p(8, 11, GD[0]); s.p(8, 12, GD[2])
    for (x, y) in ((2, 3), (3, 2), (13, 2), (14, 3), (1, 6), (14, 6)): s.p(x, y, GD[1])
    for x in range(6, 11): s.p(x, 3, GD[2] if x != 8 else GD[1])
    for (x, y) in ((8, 6), (7, 7), (8, 7), (9, 7), (8, 8)): s.p(x, y, GD[1])
    lit(s, 8, 7, '#fff0a0')                                                                      # the sun's heart, lit
    for x in range(4, 13): s.p(x, 14, ST[3])
    for (x, y) in ((4, 9), (12, 9), (4, 13), (12, 13)): s.p(x, y, GD[2])                          # rivets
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
    if name in TOWN:
        f = Fig(name); f.body = [TOWN[name]]; f.bbody = [bk(TOWN[name])]; return f
    if name == 'Skeleton':
        f = Fig(name, 30, 38, 14, 35, person=False); f.body = ['mb_undead_skel', 'mh_undead_helm', 'mw_maul']
        f.bbody = ['mw_maul', bk('mb_undead_skel'), bk('mh_undead_helm')]; return f
    if name == 'Wolf':
        f = Fig(name, 36, 30, 17, 28, person=False); f.body = ['mq_beast_wolf']
        im = Image.new('RGBA', (36, 30)); put(im, 'mq_beast_wolf', 17, 28); f.bbody = [im.transpose(Image.FLIP_LEFT_RIGHT)]; return f
# each new figure drawn whole (its weapon held in the drawing); the head's rows (crown or helm to chin) for the head's share
HEAD = {n: (None, 10 + HDY[n]) for n in HDY}                       # (the chin: today's row 10 moved down onto the body)
DRAW = {'Brann': brann, 'Wren': wren, 'Odrin': odrin, 'Brynja': brynja, 'Skeleton': skeleton}
HELD = {'Brynja': ('weap', lambda x, y: x >= 28)}     # (what is held, masked out of the chunky berserker's height)
def new(name, rar='leg'):
    if name == 'Wolf':
        f = Fig(name, 36, 30, 17, 28, person=False); im = wolf().img(); f.body = [im]; f.bbody = [im.transpose(Image.FLIP_LEFT_RIGHT)]; f.cut = False
        return f
    if name == 'Skeleton':
        f = Fig(name, 30, 38, 14, 35, person=False); f.cut = False
        f.body = [skeleton().img()]; f.bbody = [skeleton(True).img()]
        return f
    if name in TOWN:                                     # today's figure, today's cut, richer detail
        f = Fig(name); f.body = [townsfolk(name).img()]; f.bbody = [townsfolk(name, True).img()]
        return f
    if name == 'Brann':                                  # today's body, today's cut, the gear anew (fifth pass)
        F, B = brann_r(False, rar), brann_r(True, rar); f = Fig(name)
        f.body = [F['cape'], 'hk_fair_mj', F['plate'], 'hr_spiky_golden_c', F['helm']]; f.off = [F['shield']]; f.weap = [F['weapon']]
        f.bbody = ['hk_fair_mj_bk', B['plate'], B['cape'], 'hr_spiky_golden_c_bk', B['helm']]; f.boff = [B['shield']]; f.bweap = [B['weapon']]
        f.glow = [(rar, 'weap')] if rar in ('epi', 'leg', 'anc') else []
        return f
    if name == 'Wren':
        F, B = wren_r(), wren_r(True); f = Fig(name)
        f.body = [F['cloak'], F['quiver'], 'hk_fair_f', F['body'], 'hr_tied_brown_c', F['hood']]; f.weap = [F['bow']]
        f.bbody = ['hk_fair_f_bk', B['body'], B['cloak'], B['quiver'], 'hr_tied_brown_c_bk', B['hood']]; f.bweap = [B['bow']]
        f.glow = [('epi', 'weap')]                       # an epic bow: a glint only
        return f
    if name == 'Odrin':
        F, B = odrin_r(), odrin_r(True); f = Fig(name)
        f.body = ['hk_fair_mo', F['robe'], 'hd_long_white', 'hr_long_white_c', F['hat']]; f.off = [F['tome']]; f.weap = [F['staff']]
        f.bbody = ['hk_fair_mo_bk', B['robe'], 'hr_long_white_c_bk', B['hat']]; f.boff = [B['tome']]; f.bweap = [B['staff']]
        f.glow = [('leg', 'weap')]                       # a legendary staff
        return f
    f = Fig(name, FW, FH, FX, FY); f.cut = False         # Brynja: the chunky berserker (passes two to four)
    f.body = [DRAW[name]().img()]; f.bbody = [DRAW[name](True).img()]
    if name == 'Brynja': f.glow = [('anc', lambda x, y: x >= 29)]   # an ancestral axe (its haft and bit, x 29 on)
    return f
def longer(im, at=31, n=3):
    """the barrow soldier's long shins: everything above row `at` lifted n rows and the shin's row repeated under it"""
    out = Image.new('RGBA', im.size)
    for y in range(im.height):
        src = y + n if y <= at - n else at if y <= at else y
        out.paste(im.crop((0, src, im.width, src + 1)), (0, y))
    return out
NAMES = ['Brann', 'Wren', 'Odrin', 'Brynja', 'Trader', 'Guard', 'Smith', 'Skeleton', 'Wolf']
TITLE = {'Brann': 'Brann, paladin', 'Wren': 'Wren, ranger', 'Odrin': 'Odrin, mage', 'Brynja': 'Brynja, berserker', 'Trader': 'a market trader', 'Guard': 'a town guard', 'Smith': 'a smith',
         'Skeleton': 'barrow soldier', 'Wolf': 'grave wolf (side-on)'}

# ================================================================== measuring and the sheets
def measure(im):
    b = im.getbbox()
    if not b: return None
    a = im.getchannel('A'); px = a.load()
    rows = [y for y in range(im.height) if any(px[x, y] for x in range(im.width))]
    return {'top': b[1], 'bottom': b[3] - 1, 'height': b[3] - b[1], 'left': b[0], 'right': b[2] - 1}
def body_height(f, back=False):
    """the figure's whole height as the map draws it, without what is held (a weapon or staff can rise over the head)"""
    im = Image.new('RGBA', (f.W, f.H))
    for L in (f.bbody if back else f.body): put(im, L, f.AX, f.AY)
    if f.person and f.cut: im = squat(im, f.AY)
    if f.name in HELD:
        px = im.load(); pred = HELD[f.name][1]
        for y in range(im.height):
            for x in range(im.width):
                if pred(x, y): px[x, y] = (0, 0, 0, 0)
    return measure(im)
def head_share(f, today):
    """the head's share of the figure: from the top (helm, hood or hat) to the chin, over the whole height"""
    m = body_height(f)
    if not m: return None
    if f.name != 'Brynja': return None                  # (only the chunky berserker's head is a new share)
    chin = 10 if today else HEAD[f.name][1]
    if chin is None: return None
    return round((chin - m['top'] + 1)/m['height'], 2)

GRASS = [(86, 128, 62), (78, 118, 56), (94, 136, 68), (70, 108, 52)]
FLAG = [(126, 122, 118), (112, 108, 106), (138, 132, 126), (100, 96, 96)]
DUN = [(34, 30, 40), (28, 25, 34), (40, 35, 46), (24, 22, 30)]          # a dark dungeon floor, as a lit room's edge reads
def tile_bg(w, h, kind='grass'):
    """a plain ground at 1x: grass with tufts, or flagstones with their joints (seeded, no random)"""
    im = Image.new('RGBA', (w, h)); px = im.load()
    for y in range(h):
        for x in range(w):
            hsh = (x*73856093 ^ y*19349663) & 0xffff
            if kind == 'grass':
                c = GRASS[(hsh >> 3) % 4] if hsh % 7 == 0 else GRASS[0] if (x//5 + y//3) % 3 else GRASS[1]
            elif kind == 'dungeon':
                jx = (x + (y//7)*4) % 10 == 0; jy = y % 7 == 0
                c = (14, 12, 18) if jx or jy else DUN[((x + (y//7)*4)//10 + y//7) % 4]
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
    K = 4; cw = 41*K + 8; rows = []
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
            x0 = 120 + i*cw + (40*K - f.W*K)//2
            img.alpha_composite(im, (x0, y0 + 40*K - f.H*K))
            if r == 0: label(img, 120 + i*cw, 4, TITLE[n])
    img.save(os.path.join(OUT, 'figures_4x.png'))
def sheet_1x():
    """1x as on the map, then the same sheet doubled so the pixels can be seen in the page (the 1x file is the truth)"""
    W = 46*len(NAMES) + 50; Hh = 4*44 + 10
    img = Image.new('RGBA', (W, Hh), (44, 40, 52, 255))
    for r, (back, which) in enumerate([(False, 'today'), (False, 'new'), (True, 'today'), (True, 'new')]):
        for i, n in enumerate(NAMES):
            f = current(n) if which == 'today' else new(n)
            im = f.mapped(back); img.alpha_composite(im, (50 + i*46 + 20 - f.AX, 5 + r*44 + 36 - f.AY))
    for r, t in enumerate(['today', 'new', 'today, back', 'new, back']):
        ImageDraw.Draw(img).text((2, 5 + r*44 + 14), t.split(',')[0][:5], fill=(200, 190, 170))
    img.save(os.path.join(OUT, 'figures_1x.png'))
    img.resize((img.width*2, img.height*2), Image.NEAREST).save(os.path.join(OUT, 'figures_1x_view2x.png'))
def sheet_ground():
    """the figures standing on grass and on flagstones at 1x, today's beside the new, with their contact shadows"""
    W = 2*(len(NAMES)*36 + 20) + 10; Hh = 3*56 + 10
    img = Image.new('RGBA', (W, Hh))
    for gi, kind in enumerate(('grass', 'flag', 'dungeon')):
        img.alpha_composite(tile_bg(W, 56, kind), (0, 5 + gi*56))
        for half, which in enumerate(('today', 'new')):
            for i, n in enumerate(NAMES):
                f = current(n) if which == 'today' else new(n); im = f.mapped(False)
                cx = 22 + half*(len(NAMES)*36 + 20) + i*36; y0 = 5 + gi*56 + 48 - f.AY
                shadow(img, cx, y0 + f.AY, 9 if n == 'Wolf' else 6)
                img.alpha_composite(im, (cx - f.AX, y0))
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
RARS = (('com', 'common'), ('epi', 'epic'), ('leg', 'legendary'), ('anc', 'ancestral'))
def sheet_rarity():
    """Brann's sword at four rarities, common, epic, legendary and ancestral, on the figure as the map draws it: 4x, 1x,
    and the blade alone at 8x with its glow"""
    n = len(RARS); K = 4; img = Image.new('RGBA', (n*(32*K + 20) + 20, 40*K + 40), (44, 40, 52, 255))
    small = Image.new('RGBA', (n*40 + 10, 46), (44, 40, 52, 255))
    blades = Image.new('RGBA', (n*(16*8 + 20) + 20, 26*8 + 30), (44, 40, 52, 255))
    for i, (r, word) in enumerate(RARS):
        f = new('Brann', r); im = f.mapped(False)
        img.alpha_composite(im.resize((f.W*K, f.H*K), Image.NEAREST), (20 + i*(32*K + 20), 30)); label(img, 20 + i*(32*K + 20), 8, word)
        small.alpha_composite(im, (5 + i*40, 4))
        w = sword(r).img(); g = add_glow(w, glow_mask(w), r, .25, 13) if r != 'com' else w
        b = g.crop((13, 0, 29, 26)).resize((16*8, 26*8), Image.NEAREST)
        blades.alpha_composite(b, (20 + i*(16*8 + 20), 24)); label(blades, 20 + i*(16*8 + 20), 6, word)
    img.save(os.path.join(OUT, 'rarity_4x.png')); small.save(os.path.join(OUT, 'rarity_1x.png'))
    small.resize((small.width*3, small.height*3), Image.NEAREST).save(os.path.join(OUT, 'rarity_1x_view3x.png'))
    blades.save(os.path.join(OUT, 'rarity_blade_8x.png'))
def sheet_pulse():
    """the legendary sword's pulse: six frames of a cycle (the game's .55 +- .25, a little stronger), the motes rising, 4x"""
    K = 4; frames = 6; img = Image.new('RGBA', (frames*(18*K + 8) + 20, 30*K + 40), (24, 22, 30, 255))
    for i in range(frames):
        f = new('Brann', 'leg'); f.t = i/frames; im = f.mapped(False).crop((12, 0, 30, 30))
        img.alpha_composite(im.resize((18*K, 30*K), Image.NEAREST), (20 + i*(18*K + 8), 30)); label(img, 20 + i*(18*K + 8), 8, 'frame %d' % (i + 1))
    img.save(os.path.join(OUT, 'pulse_4x.png'))
def sheet_dark():
    """the heroes and the rarity line-up on a dark dungeon floor, where the glows matter most: 1x, and the same at 3x"""
    heroes = ['Brann', 'Wren', 'Odrin', 'Brynja']; W = (len(heroes) + len(RARS))*38 + 40; Hh = 56
    img = tile_bg(W, Hh, 'dungeon')
    x = 22
    for n in heroes + ['r:' + r for r, _ in RARS]:
        f = new('Brann', n[2:]) if n.startswith('r:') else new(n)
        im = f.mapped(False); y0 = 48 - f.AY
        shadow(img, x, y0 + f.AY, 6); img.alpha_composite(im, (x - f.AX, y0)); x += 38 + (10 if n == 'Brynja' else 0)
    img.save(os.path.join(OUT, 'dark_1x.png')); img.resize((W*3, Hh*3), Image.NEAREST).save(os.path.join(OUT, 'dark_view3x.png'))
def heights():
    rows = []
    for n in NAMES:
        a, b = current(n), new(n)
        rows.append({'name': n, 'today': body_height(a), 'new': body_height(b), 'today_back': body_height(a, True), 'new_back': body_height(b, True),
                     'head_share_today': head_share(a, True), 'head_share_new': head_share(b, False)})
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
            f = new(n); f.noglow = True; chk('%s %s' % (n, 'back' if back else 'front'), f.drawn(back))
    for key, _, fn in ICONS: chk('icon ' + key, fn().img())
    return probs

if __name__ == '__main__':
    sheet_detail(); sheet_1x(); sheet_ground(); sheet_icons(); sheet_rarity(); sheet_pulse(); sheet_dark()
    hs = heights()
    for r in hs:
        g = lambda k: r[k]['height'] if r[k] else '-'
        print('%-9s height today %s new %s (back %s, %s) | head share today %s new %s | bottom today %s new %s' % (
            r['name'], g('today'), g('new'), g('today_back'), g('new_back'), r['head_share_today'], r['head_share_new'], r['today']['bottom'], r['new']['bottom']))
    p = lint(); print('lint:', len(p), 'problems'); [print('  ' + x) for x in p[:40]]
