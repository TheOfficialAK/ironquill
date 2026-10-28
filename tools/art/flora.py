# Trees, undergrowth and ground dressing for the country (the user, 28 Oct: "more variety including tree types").
# Exec'd inside sprites.py after townsfolk.py, so S, reg, the palettes, P_ and solid are in scope. Every piece is lit
# from the upper left in 4-5 tones, stands on a soft translucent contact shadow (never outlined, so it sits in the
# ground rather than on it), and keeps the pipeline's warm selective outline. Anchors: the foot of the trunk / the
# middle of the base, at the centre of the floor tile, like f_tree and f_pine.
import math, random

def _noise(seed):
    """smooth value noise in [-1, 1] on the pixel grid (bilinear over a 4 px lattice)"""
    r = random.Random(seed); g = {}
    def v(i, j):
        if (i, j) not in g: g[(i, j)] = r.random() * 2 - 1
        return g[(i, j)]
    def n(x, y, sc=4.0):
        fx, fy = x / sc, y / sc; i, j = math.floor(fx), math.floor(fy); tx, ty = fx - i, fy - j
        tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
        a = v(i, j) + (v(i + 1, j) - v(i, j)) * tx; b = v(i, j + 1) + (v(i + 1, j + 1) - v(i, j + 1)) * tx
        return a + (b - a) * ty
    return n

def ground_shadow(s, cx, cy, rx, ry):
    """a soft contact shadow: three translucent rings, darkest under the trunk; never outlined"""
    pts = []
    for y in range(s.h):
        for x in range(s.w):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if d <= 1:
                a = 120 if d < .3 else 84 if d < .65 else 40
                s.p(x, y, (18, 14, 10, a)); pts.append((x, y))
    s._shadow = getattr(s, '_shadow', set()) | set(pts)
    s.no.update(pts)

def finish(s):
    """shadow pixels painted over by the piece itself get their outline back"""
    for (x, y) in getattr(s, '_shadow', ()):
        c = s.get(x, y)
        if not (isinstance(c, tuple) and len(c) == 4 and c[3] < 255) and (x, y) not in getattr(s, '_flat', ()): s.no.discard((x, y))
def litter(s, x, y, c):
    """a pixel of ground litter (fallen leaves, ash): lies flat, never outlined"""
    if s.get(x, y) is None or isinstance(s.get(x, y), tuple):
        s.p(x, y, c); s.no.add((x, y)); s._flat = getattr(s, '_flat', set()) | {(x, y)}

LIGHT = (-.52, -.62, .58)
def _tone(lam, n):
    return 0 if lam > .78 else 1 if lam > .5 else 2 if lam > .18 else 3 if lam > -.12 else 4 if n > 4 else 3

def crown(s, blobs, ramp, seed, rough=1.0, clump=3.2, holes=0.0, cut=None):
    """leafy masses: each blob (cx, cy, rx, ry) is a soft sphere made of small leaf clumps, each clump catching the
    light on its upper left; later blobs sit in front and throw a little shade down-right onto the ones behind.
    ramp: 5 tones, lightest first. Returns the set of crown pixels."""
    r = random.Random(seed); nz = _noise(seed); nz2 = _noise(seed + 7)
    idx = {}; n = len(ramp)
    for bi, (cx, cy, rx, ry) in enumerate(blobs):
        cl = []
        for k in range(int(rx * ry / (clump * clump) * 1.6) + 3):
            a = r.random() * math.tau; d = math.sqrt(r.random())
            cl.append((cx + math.cos(a) * d * rx, cy + math.sin(a) * d * ry, clump * (.75 + r.random() * .5)))
        mine = set()
        for y in range(max(0, int(cy - ry - 3)), min(s.h, int(cy + ry + 4))):
            for x in range(max(0, int(cx - rx - 3)), min(s.w, int(cx + rx + 4))):
                dx, dy = (x + .5 - cx) / rx, (y + .5 - cy) / ry; d = dx * dx + dy * dy
                edge = 1 + rough * (.2 * nz(x, y, 2.6) + .12 * nz2(x, y, 1.5))
                if d > edge: continue
                if holes and d < .8 and nz2(x * 1.7, y * 1.7, 2.2) > 1 - holes: continue
                if cut and not cut(x, y): continue
                z = math.sqrt(max(0, 1 - min(d, 1)))
                lam = (dx * LIGHT[0] + dy * LIGHT[1] + z * LIGHT[2]) * .62
                best = None
                for (qx, qy, qr) in cl:
                    e = math.hypot(x + .5 - qx, y + .5 - qy) / qr
                    if e < 1 and (best is None or e < best[0]): best = (e, qx, qy, qr)
                if best:
                    e, qx, qy, qr = best; ex, ey = (x + .5 - qx) / qr, (y + .5 - qy) / qr; ez = math.sqrt(max(0, 1 - e * e))
                    lam += (ex * LIGHT[0] + ey * LIGHT[1] + ez * LIGHT[2]) * .5 - .12
                else: lam -= .25
                lam += .08 * nz(x * 3, y * 3, 1.3) - .18 * max(0, dy)
                idx[(x, y)] = max(0, min(n - 1, _tone(lam, 5) if n == 5 else min(n - 1, _tone(lam, 5))))
                mine.add((x, y))
        # the blob in front shades the foliage behind it, just below and to the right of its edge
        for (x, y) in mine:
            for (ox, oy) in ((1, 1), (1, 2), (0, 2)):
                q = (x + ox, y + oy)
                if q in idx and q not in mine and idx[q] < n - 1:
                    below_edge = (x + ox, y + oy - 1) not in mine or (x + ox - 1, y + oy) not in mine
                    if below_edge: idx[q] = min(n - 1, idx[q] + 1)
    for (x, y), k in idx.items(): s.p(x, y, ramp[k])
    return set(idx)

def trunk(s, x, base, top, w, ramp, seed, lean=0.0, flare=2, marks=None, mark_col=None):
    """a shaded trunk from base up to top, w wide, leaning lean px per row; ramp 4 tones lightest first"""
    r = random.Random(seed); pts = []
    for y in range(top, base + 1):
        t = (base - y); off = int(round(lean * t)); ww = w + (flare if base - y < 2 else 1 if base - y < 4 and flare else 0)
        x0 = x - ww // 2 + off
        for i in range(ww):
            f = i / max(1, ww - 1)
            c = ramp[0] if f < .2 else ramp[1] if f < .55 else ramp[2] if f < .85 else ramp[3]
            s.p(x0 + i, y, c); pts.append((x0 + i, y))
        if marks and r.random() < marks:
            i = r.randint(0, max(0, ww - 2)); s.p(x0 + i, y, mark_col);
            if r.random() < .6: s.p(x0 + i + 1, y, mark_col)
        elif not marks and r.random() < .22 and ww > 2:
            s.p(x0 + r.randint(1, ww - 2), y, ramp[3])
    return pts

def limb(s, x0, y0, x1, y1, w, ramp):
    """a branch as a thick shaded line: light on its upper side, dark under"""
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for k in range(n + 1):
        t = k / n; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t; ww = max(1, round(w * (1 - t * .45)))
        for j in range(ww):
            c = ramp[1] if j == 0 else ramp[2] if j < ww - 1 else ramp[3]
            if ww == 1: c = ramp[1] if (k % 3) else ramp[2]
            s.p(int(round(x)) + (j if abs(y1 - y0) > abs(x1 - x0) else 0), int(round(y)) + (0 if abs(y1 - y0) > abs(x1 - x0) else j), c)

def bare(s, x, y, ang, ln, w, depth, ramp, r, snow=None, gnarl=.35, tips=None):
    """recursive bare branches (angle in radians, 0 = straight up)"""
    if depth <= 0 or ln < 2: return
    segs = 3; px, py = x, y; a = ang
    for k in range(segs):
        a += (r.random() - .5) * gnarl
        nx, ny = px + math.sin(a) * ln / segs, py - math.cos(a) * ln / segs
        limb(s, int(round(px)), int(round(py)), int(round(nx)), int(round(ny)), w, ramp)
        if snow and abs(math.sin(a)) > .55:
            for q in range(4):
                t = q / 3; sx, sy = int(round(px + (nx - px) * t)), int(round(py + (ny - py) * t))
                if q % 2 == 0 and s.get(sx, sy - 1) is None: s.p(sx, sy - 1, snow[0])
        px, py = nx, ny
    if tips is not None and depth <= 2: tips.append((px, py))
    kids = 2 if depth > 1 else r.choice((1, 2))
    for k in range(kids):
        da = (.42 + r.random() * .4) * (1 if k == 0 else -1) * (1 if r.random() < .5 else -1 if depth > 3 else 1)
        bare(s, px, py, ang + da, ln * (.62 + r.random() * .16), max(1, w - 1), depth - 1, ramp, r, snow, gnarl, tips)

BARK = ['#a07a52', '#7e5a3a', '#5e4028', '#3e2a1a']
OAKLEAF = ['#9ccc62', '#6ea844', '#4c8634', '#336426', '#203f1a']
BIRCHLEAF = ['#e2f08e', '#b8d864', '#8ab846', '#618e34', '#41662a']
BIRCHBARK = ['#fbf8ee', '#e4dfd2', '#bdb7aa', '#8d887e']
WILLOW = ['#c6e08a', '#94c064', '#6a9c4a', '#4a7838', '#2e5228']
MAPLE = ['#ffd27a', '#f6a443', '#dc6a2c', '#ac3e22', '#6e2418']
POPLAR = ['#8cbc5a', '#5f9a40', '#427a32', '#2c5a28', '#1c3c1c']
SPRUCE = ['#6c9a7c', '#4a7a60', '#33604a', '#224634', '#152e22']
DEAD = ['#b4aca2', '#8e867c', '#6a6258', '#48423a']
CHAR = ['#6a625c', '#463f3a', '#2c2624', '#181412']
SNOW = ['#ffffff', '#dbe6f2']

def tree_oak():
    s = S(64, 66); x, y = 32, 61
    ground_shadow(s, x + 3, y, 19, 5)
    trunk(s, x, y, y - 24, 8, BARK, 31, flare=3)
    limb(s, x - 2, y - 20, x - 12, y - 30, 3, BARK); limb(s, x + 2, y - 21, x + 13, y - 29, 3, BARK); limb(s, x, y - 22, x + 2, y - 34, 3, BARK)
    for (rx, ry) in ((-3, 0), (3, 0)): s.p(x + rx * 2, y, BARK[2])
    crown(s, [(x - 15, y - 30, 11, 8), (x + 15, y - 30, 12, 8), (x - 6, y - 42, 13, 10), (x + 9, y - 43, 12, 9), (x + 1, y - 51, 10, 7),
              (x - 20, y - 37, 8, 7), (x + 21, y - 38, 7, 6), (x, y - 33, 14, 9)], OAKLEAF, 101)
    finish(s); reg('f_oak', s, x, y)
tree_oak()

def tree_birch(name, snow):
    s = S(48 if snow else 40, 68); x, y = (24 if snow else 20), 63; r = random.Random(41 if not snow else 43)
    ground_shadow(s, x + 2, y, 10, 3.2)
    if snow:
        for (ox, oy, rx) in ((-3, 0, 7), (4, 1, 5)): s.ell(x + ox, y + oy, rx, 1.8, SNOW[1])
    # a main stem and a second, thinner one, both white with dark marks
    trunk(s, x, y, y - 44, 4, BIRCHBARK, 7, lean=.06, flare=1, marks=.24, mark_col='#2c2826')
    trunk(s, x + 4, y - 2, y - 30, 2, BIRCHBARK, 8, lean=.16, flare=0, marks=.25, mark_col='#2c2826')
    if snow:
        tips = []
        for (a, l, d, h) in ((-.75, 12, 3, 26), (.7, 11, 3, 29), (-.2, 13, 3, 40), (.25, 11, 2, 38), (-1.0, 8, 2, 20), (1.05, 8, 2, 22)):
            bare(s, x + (1 if a > 0 else -1), y - h, a, l, 1, d, ['#7a6a62', '#5e4e48', '#4a3c36', '#3a2e2a'], r, SNOW, .45)
        trunk(s, x, y, y - 44, 4, BIRCHBARK, 7, lean=.06, flare=1, marks=.24, mark_col='#2c2826')
        for k in range(4): s.p(x - 1 + k % 2, y - 44 - k // 2, SNOW[0])
        finish(s); reg(name, s, x, y); return
    # light, airy crown: small clumps with sky showing through, and the white stems seen between them
    crown(s, [(x - 6, y - 34, 7, 8), (x + 7, y - 36, 7, 8), (x - 2, y - 46, 8, 9), (x + 5, y - 53, 6, 6), (x - 7, y - 50, 5, 6), (x + 9, y - 46, 5, 6)],
          BIRCHLEAF, 211, rough=1.3, clump=2.4, holes=.5)
    for k in range(3): trunk(s, x, y - 30 - k * 5, y - 32 - k * 5, 3, BIRCHBARK, 9 + k, lean=.06, flare=0)
    # catkins hanging
    for k in range(8):
        px, py = x + r.randint(-11, 11), y - 32 - r.randint(0, 22)
        if s.get(px, py) and s.get(px, py + 1) is None: s.p(px, py + 1, '#c8b860'); s.p(px, py + 2, '#a89a48')
    finish(s); reg(name, s, x, y)
tree_birch('f_birch', False); tree_birch('f_birch_snow', True)

def tree_willow():
    s = S(60, 62); x, y = 30, 58; r = random.Random(77)
    ground_shadow(s, x + 3, y, 18, 4.5)
    trunk(s, x, y, y - 20, 7, BARK, 51, lean=-.05, flare=3)
    limb(s, x - 1, y - 18, x - 10, y - 30, 3, BARK); limb(s, x + 2, y - 18, x + 11, y - 31, 3, BARK)
    top = crown(s, [(x - 9, y - 34, 12, 8), (x + 10, y - 35, 12, 8), (x, y - 40, 14, 9)], WILLOW, 301, rough=.8)
    # the fronds: long strands falling from the dome, lighter where they catch the light, swaying a little
    for k in range(64):
        fx = x - 24 + (k * 48) // 63 + r.randint(-1, 1)
        col = [p for p in top if p[0] == fx]
        if not col: continue
        y0 = max(p[1] for p in col) - r.randint(0, 3); hang = int((10 + r.randint(0, 9)) * (1 - abs(fx - x) / 34))
        y1 = min(y - 3, y0 + hang + 6)
        side = (fx - x) / 26.0
        for t in range(y0, y1):
            sway = int(round(math.sin((t - y0) * .25 + k) * .6 + side * (t - y0) * .12))
            f = (t - y0) / max(1, y1 - y0)
            c = WILLOW[1] if side < -.2 else WILLOW[2] if side < .35 else WILLOW[3]
            if f > .8: c = WILLOW[min(4, WILLOW.index(c) + 1)]
            if (k + t) % 7 == 0: c = WILLOW[0] if side < 0 else WILLOW[1]
            s.p(fx + sway, t, c)
    finish(s); reg('f_willow', s, x, y)
tree_willow()

def tree_autumn(name, seed, ramp):
    s = S(50, 64); x, y = 25, 59; r = random.Random(seed)
    ground_shadow(s, x + 3, y, 13, 3.8)
    for k in range(18):                                   # fallen leaves round the foot
        a = r.random() * math.tau; d = 3 + r.random() * 9
        px, py = int(x + 2 + math.cos(a) * d * 1.3), int(y + math.sin(a) * d * .3)
        litter(s, px, py, r.choice(ramp[2:4]))
    trunk(s, x, y, y - 22, 5, BARK, seed, flare=2)
    limb(s, x - 1, y - 18, x - 8, y - 27, 2, BARK); limb(s, x + 1, y - 19, x + 9, y - 28, 2, BARK)
    crown(s, [(x - 9, y - 31, 10, 8), (x + 9, y - 32, 10, 8), (x - 3, y - 42, 11, 9), (x + 7, y - 45, 9, 8), (x, y - 33, 11, 8)], ramp, seed + 3, rough=1.1)
    for k in range(14):
        px, py = x + r.randint(-16, 16), y - 30 - r.randint(-2, 20)
        if s.get(px, py): s.p(px, py, '#ffe9a0' if r.random() < .5 else ramp[3])
    finish(s); reg(name, s, x, y)
tree_autumn('f_autumn', 61, MAPLE)
tree_autumn('f_autumn2', 63, ['#fff09a', '#f2cc4a', '#d49a2a', '#9a6a1e', '#5e3e14'])     # a beech gone gold

def tree_dead(name, ramp, seed, charred=False):
    s = S(56, 62); x, y = 28, 58; r = random.Random(seed)
    if charred:
        ground_shadow(s, x + 2, y, 12, 3.4)
        for k in range(30):
            a = r.random() * math.tau; d = r.random() * 10
            px, py = int(x + math.cos(a) * d * 1.3), int(y + math.sin(a) * d * .35)
            litter(s, px, py, r.choice(['#8a8480', '#6e6862', '#9a948c']))
    else:
        ground_shadow(s, x + 2, y, 11, 3.2)
    h = 26 if charred else 22
    pts = trunk(s, x, y, y - h, 6 if charred else 5, ramp, seed, lean=.04, flare=3)
    if charred:
        # a snapped, jagged top and burnt-through splits; embers still glow in the deepest cracks
        for k in range(6): s.p(x - 3 + k, y - h - (k * 7 % 4), ramp[1 + k % 2])
        for (px, py) in ((x - 1, y - 9), (x + 1, y - 15), (x, y - 21)):
            s.p(px, py, '#ff7a2a'); s.p(px, py + 1, '#c2401a'); s.p(px + 1, py + 1, '#ffb850')
        bare(s, x - 1, y - 18, -.9, 10, 2, 2, ramp, r, gnarl=.5)
        bare(s, x + 2, y - 22, .8, 12, 2, 2, ramp, r, gnarl=.5)
        bare(s, x, y - h, .1, 7, 2, 1, ramp, r, gnarl=.4)
    else:
        tips = []
        bare(s, x, y - h + 1, -.15, 14, 3, 4, ramp, r, gnarl=.55, tips=tips)
        bare(s, x - 1, y - 14, -1.0, 12, 2, 3, ramp, r, gnarl=.6, tips=tips)
        bare(s, x + 2, y - 17, .95, 13, 2, 3, ramp, r, gnarl=.6, tips=tips)
        trunk(s, x, y, y - 8, 5, ramp, seed, lean=.04, flare=3)
        for k in range(3):                                # a knot hole and a strip of peeled bark
            s.p(x - 1, y - 11, ramp[3]); s.p(x, y - 11, '#2a2420'); s.p(x, y - 12, ramp[3])
        for (px, py) in tips[:5]:
            if r.random() < .5: s.p(int(px), int(py) - 1, '#5a6a3a')    # a little moss and lichen on the twigs
    finish(s); reg(name, s, x, y)
tree_dead('f_deadtree', DEAD, 81)
tree_dead('f_charred', CHAR, 91, charred=True)

def tree_poplar():
    s = S(30, 76); x, y = 15, 72
    ground_shadow(s, x + 2, y, 8, 2.8)
    trunk(s, x, y, y - 16, 4, BARK, 17, flare=1)
    crown(s, [(x, y - 26, 8, 12), (x, y - 42, 8.5, 14), (x + 1, y - 57, 6.5, 11), (x, y - 66, 3.5, 5)], POPLAR, 401, rough=.7, clump=2.6)
    finish(s); reg('f_poplar', s, x, y)
tree_poplar()

def tree_spruce():
    s = S(42, 72); x, y = 21, 68; r = random.Random(23)
    ground_shadow(s, x + 2, y, 13, 3.6)
    trunk(s, x, y, y - 10, 4, BARK, 19, flare=1)
    nz = _noise(51)
    tiers = [(y - 8, 16, 13), (y - 18, 14, 12), (y - 27, 12, 11), (y - 35, 10, 10), (y - 43, 8, 9), (y - 50, 6, 8), (y - 56, 4, 7), (y - 61, 2, 6)]
    for (by, half, hh) in tiers:
        for j in range(hh):
            f = j / (hh - 1); wd = half * (.25 + .75 * f)
            for xx in range(x - int(wd) - 1, x + int(wd) + 2):
                d = (xx + .5 - x) / max(1, wd)
                if abs(d) > 1 + .25 * nz(xx, by - hh + j, 1.5): continue
                yy = by - hh + j + (1 if abs(d) > .8 and (xx % 2) else 0)       # the boughs droop at their tips
                lam = -d * .55 - f * .35 + .3 + .15 * nz(xx * 2, yy * 2, 1.2)
                c = SPRUCE[0] if lam > .62 else SPRUCE[1] if lam > .3 else SPRUCE[2] if lam > -.05 else SPRUCE[3] if lam > -.4 else SPRUCE[4]
                if j == hh - 1 or (j == hh - 2 and abs(d) > .6): c = SPRUCE[4]
                s.p(xx, yy, c)
    s.p(x, y - 68, SPRUCE[1]); s.p(x, y - 67, SPRUCE[2])
    finish(s); reg('f_spruce', s, x, y)
tree_spruce()

def tree_sapling():
    s = S(24, 34); x, y = 12, 30
    ground_shadow(s, x + 1, y, 6, 2)
    trunk(s, x, y, y - 13, 2, BARK, 5, lean=.05, flare=0)
    limb(s, x, y - 10, x - 4, y - 15, 1, BARK)
    crown(s, [(x - 4, y - 17, 5, 4), (x + 3, y - 19, 5, 4.5), (x, y - 23, 5, 4)], OAKLEAF, 501, rough=1.2, clump=2.0, holes=.25)
    finish(s); reg('f_sapling', s, x, y)
tree_sapling()

# ---------------- undergrowth and ground dressing
BUSH = ['#9ad064', '#6aaa46', '#4a8834', '#336628', '#204220']
def bush(name, seed, dots=None, ramp=BUSH):
    s = S(32, 24); x, y = 16, 20; r = random.Random(seed)
    ground_shadow(s, x + 2, y, 12, 3.2)
    blobs = [(x - 6, y - 6, 6, 5), (x + 6, y - 6, 6.5, 5), (x, y - 10, 7.5, 6)]
    pts = crown(s, blobs, ramp, seed, rough=1.2, clump=2.4)
    if dots:
        lit = [p for p in pts if s.get(*p) in (ramp[0], ramp[1], ramp[2])]
        r.shuffle(lit)
        for (px, py) in lit[:dots[0]]:
            s.p(px, py, dots[1]); s.p(px + 1, py, dots[2]); s.p(px, py - 1, dots[3])
    finish(s); reg(name, s, x, y)
bush('f_bush', 601)
bush('f_bush_berry', 603, (9, '#e0384a', '#9a1c2c', '#ff9a9a'))
bush('f_bush_flower', 605, (12, '#f6c8e0', '#d880b0', '#ffffff'), ['#a4d470', '#72ae4c', '#508c38', '#386a2a', '#244624'])

def rock(name, seed, top=None):
    s = S(30, 22); x, y = 15, 18; nz = _noise(seed)
    ground_shadow(s, x + 2, y, 12, 3.4)
    R = ['#c4c6cc', '#9ea2aa', '#7a7e88', '#5a5e68', '#3e424c']
    for (cx, cy, rx, ry, k) in ((x - 4, y - 5, 8, 6, 0), (x + 4, y - 4, 7, 5, 1), (x - 1, y - 8, 7.5, 6.5, 2)):
        for yy in range(s.h):
            for xx in range(s.w):
                dx, dy = (xx + .5 - cx) / rx, (yy + .5 - cy) / ry; d = dx * dx + dy * dy
                if d > 1 + .12 * nz(xx, yy, 2) or (yy > y - 1): continue
                # faceted: the normal is quantised, so the stone reads as broken planes, not a ball
                fx, fy = round(dx * 2) / 2, round(dy * 2) / 2; z = math.sqrt(max(0, 1 - min(1, fx * fx + fy * fy)))
                lam = fx * LIGHT[0] + fy * LIGHT[1] + z * LIGHT[2] + .1 * nz(xx * 3, yy * 3, 1.4)
                c = R[0] if lam > .8 else R[1] if lam > .5 else R[2] if lam > .2 else R[3] if lam > -.1 else R[4]
                if top and (fy < -.2 or (fy < .2 and lam > .55)) and nz(xx * 2 + k, yy * 2, 1.6) > -.35:
                    c = top[0] if lam > .7 else top[1] if lam > .4 else top[2]
                s.p(xx, yy, c)
    finish(s); reg(name, s, x, y)
rock('f_rock_moss', 701, ['#a8cc6a', '#7aa648', '#55803a'])
rock('f_rock_snow', 703, ['#ffffff', '#eef4fa', '#c8d6e6'])

def rocks():
    s = S(32, 16); r = random.Random(711); x, y = 16, 12
    ground_shadow(s, x + 1, y, 13, 3)
    R = ['#c4c6cc', '#9ea2aa', '#7a7e88', '#5a5e68']
    for (cx, cy, rx, ry) in ((8, 10, 4, 3), (15, 8, 5, 3.6), (22, 11, 3.5, 2.6), (12, 12, 2.6, 2), (26, 8, 2.4, 2)):
        pts = s.ell(cx, cy, rx, ry, R[2])
        for (px, py) in pts:
            dx, dy = (px + .5 - cx) / rx, (py + .5 - cy) / ry
            lam = -dx * .6 - dy * .7
            s.p(px, py, R[0] if lam > .55 else R[1] if lam > .1 else R[2] if lam > -.4 else R[3])
        if r.random() < .5: s.p(int(cx - 1), int(cy - ry + 1), '#7aa648')
    finish(s); reg('f_rocks', s, x, y)
rocks()

def log():
    s = S(40, 26); x, y = 20, 18; nz = _noise(721)
    ground_shadow(s, x + 2, y + 1, 17, 4)
    A, B, rad = (5, 10), (33, 18), 4.4              # the log lies along the tile's down-right axis
    ax, ay = B[0] - A[0], B[1] - A[1]; L = math.hypot(ax, ay); ux, uy = ax / L, ay / L; nx, ny = -uy, ux
    for yy in range(s.h):
        for xx in range(s.w):
            px, py = xx + .5 - A[0], yy + .5 - A[1]; t = px * ux + py * uy; o = px * nx + py * ny
            if t < 0 or t > L or abs(o) > rad: continue
            q = o / rad                                # -1 the upper edge, +1 the lower
            lam = -q * .8 + .1 * nz(t * 1.5, o * 3, 1.5)
            c = BARK[0] if lam > .55 else BARK[1] if lam > .05 else BARK[2] if lam > -.45 else BARK[3]
            if int(t * 1.3 + nz(t, o, 2) * 2) % 5 == 0 and abs(q) < .8: c = BARK[min(3, BARK.index(c) + 1)]   # bark furrows
            if q < -.45 and nz(t * 2, 3, 2) > .1: c = '#7aa648' if lam > .5 else '#55803a'                    # moss along the top
            s.p(xx, yy, c)
    # the sawn end: rings of pale wood facing the viewer
    for yy in range(s.h):
        for xx in range(s.w):
            px, py = xx + .5 - B[0], yy + .5 - B[1]; d = (px / 2.6) ** 2 + (py / rad) ** 2
            if d <= 1: s.p(xx, yy, '#e0be8a' if int(math.sqrt(d) * 4) % 2 == 0 else '#b88e5c')
    limb(s, 14, 10, 12, 4, 2, BARK); s.p(12, 3, BARK[1])           # a broken branch stub
    finish(s); reg('f_log', s, x, y)
log()

def shrooms():
    s = S(30, 18); x, y = 15, 13; r = random.Random(731)
    ground_shadow(s, x, y, 12, 3.4)
    ring = []
    for k in range(7):
        a = k / 7 * math.tau + .3; ring.append((x + math.cos(a) * 9, y - 2 + math.sin(a) * 3, k))
    ring.sort(key=lambda q: q[1])
    for (cx, cy, k) in ring:
        red = k % 3 != 1; hgt = 3 + (k * 5 % 3); cw = 2.6 + (k % 2)
        cx, cy = int(cx), int(cy)
        s.rect(cx, cy - hgt, 1, hgt + 1, '#f2ead8'); s.p(cx + 1, cy - hgt + 1, '#cfc4ae')
        cap = s.ell(cx + .5, cy - hgt, cw, 1.9, '#d8382e' if red else '#b07a4a')
        for (px, py) in cap:
            lam = -(px + .5 - cx - .5) / cw * .6 - (py + .5 - cy + hgt) / 1.9 * .8
            if red: s.p(px, py, '#ff7a5a' if lam > .5 else '#e0402e' if lam > -.2 else '#a82420')
            else: s.p(px, py, '#e0b07a' if lam > .5 else '#b07a4a' if lam > -.2 else '#7e5232')
        if red: s.p(cx - 1, cy - hgt - 1, '#ffffff'); s.p(cx + 1, cy - hgt, '#fff4e0')
    finish(s); reg('f_shrooms', s, x, y)
shrooms()

def tallgrass(name, seed, cols, heads):
    s = S(30, 32); x, y = 15, 28; r = random.Random(seed)
    ground_shadow(s, x + 1, y, 10, 2.6)
    for k in range(34):
        bx = x + r.randint(-8, 8); hh = r.randint(8, 22); lean = (bx - x) / 10 * .3 + (r.random() - .5) * .35
        c = r.choice(cols)
        for tt in range(hh):
            px = bx + int(round(lean * tt * tt / hh)); f = tt / hh
            s.p(px, y - tt, cols[2] if f < .25 else c if f < .8 else cols[0])
        if heads and r.random() < .5:
            px = bx + int(round(lean * hh)); s.p(px, y - hh, heads[0]); s.p(px, y - hh - 1, heads[1]); s.p(px + (1 if lean > 0 else -1), y - hh + 1, heads[0])
    finish(s); reg(name, s, x, y)
tallgrass('f_tallgrass', 741, ['#b4c868', '#86a646', '#587e34'], ['#ecdc94', '#c8b468'])

def bracken():
    s = S(38, 30); x, y = 19, 26; r = random.Random(751)
    ground_shadow(s, x + 1, y, 12, 3)
    order = sorted(range(9), key=lambda k: -abs(k - 4))                # the outer fronds behind, the upright ones in front
    for k in order:
        a = (k - 4) * .3 + (r.random() - .5) * .1; L = 15 - abs(k - 4) * 1.2 + r.random() * 2; rust = k in (1, 7)
        G = ['#dcb860', '#b08838', '#845e26'] if rust else ['#a8d460', '#72a844', '#4c8030']
        P0 = (x + (k - 4) * .7, y); P1 = (P0[0] + math.sin(a) * L * .35, y - L * 1.05); P2 = (P0[0] + math.sin(a) * L * 1.15, y - L * .55 + abs(a) * L * .35)
        n = int(L * 1.6)
        for q in range(n + 1):
            u = q / n; bx = (1 - u) ** 2 * P0[0] + 2 * (1 - u) * u * P1[0] + u * u * P2[0]; by = (1 - u) ** 2 * P0[1] + 2 * (1 - u) * u * P1[1] + u * u * P2[1]
            tx = 2 * (1 - u) * (P1[0] - P0[0]) + 2 * u * (P2[0] - P1[0]); ty = 2 * (1 - u) * (P1[1] - P0[1]) + 2 * u * (P2[1] - P1[1]); tl = math.hypot(tx, ty) or 1
            nx, ny = -ty / tl, tx / tl
            s.p(int(round(bx)), int(round(by)), G[1])
            if u > .15 and q % 3 == 0:
                l = max(1, int((1 - u) * 4))
                for m in range(1, l + 1):
                    s.p(int(round(bx + nx * m)), int(round(by + ny * m + m * .5)), G[2])
                    s.p(int(round(bx - nx * m)), int(round(by - ny * m + m * .5)), G[0])
    finish(s); reg('f_bracken', s, x, y)
bracken()

def deadbush():
    s = S(36, 24); x, y = 18, 20; r = random.Random(761)
    ground_shadow(s, x + 1, y, 10, 2.6)
    R = ['#a8927a', '#86705a', '#64503e', '#463628']
    for (a, l) in ((-1.0, 6), (-.5, 8), (-.1, 9), (.35, 8), (.8, 7)):
        bare(s, x + int(a * 2), y, a, l + 2, 1, 2, R, r, gnarl=.5)
    for k in range(10):                                          # thorns and a few dry burrs
        px, py = x + r.randint(-11, 11), y - r.randint(3, 16)
        if s.get(px, py): s.p(px + 1, py - 1, R[0])
    finish(s); reg('f_deadbush', s, x, y)
deadbush()
