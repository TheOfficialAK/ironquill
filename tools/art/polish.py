# The polish sweep (the user, 30 Oct: "what is those log like things? ... ensure there are not weird looking assets that
# dont look polished"). The props that still wore the earliest flat style are redrawn here as small solids, ray-cast
# the way the 3D props are (src/view/propart.js): every piece is built from boxes, cylinders and ellipsoids in the
# tile's own frame, each pixel finds the nearest surface along the view ray, takes its light from the upper left (the
# top lightest, the front-left face lit, the front-right in shade, look C) and its shadow from the pieces beside it.
# Exec'd inside sprites.py after dress.py, so S, reg, the palettes, ground_shadow, finish and _noise are in scope.
# Every name is the one the game already asks for, anchored at the centre of its floor tile like the other f_* props.
import math, random

# ---------------------------------------------------------------- the little ray-caster
# The tile frame: u along +c (screen down-right), v along +r (screen down-left), both 0..1 across a tile; z in screen
# pixels up. Inside, everything is measured in "metric" units (one unit about a screen pixel across) so a cylinder is
# round: a tile's side is 22.63 units and a screen pixel up is 1.155 units.
SQ, ZK = 22.627, 1 / 0.8660
VD = (0.6124, 0.6124, 0.5)                                   # towards the viewer
def _nrm(v):
    l = math.sqrt(sum(c * c for c in v)) or 1
    return tuple(c / l for c in v)
LD = _nrm((-0.34, 0.56, 0.76))                               # towards the light: above, front-left, a little back

class Solid:
    """a convex piece: the points that meet every constraint. mat(h) -> colour, h the hit (see trace)."""
    def __init__(s, mat, *cons, tag=None, data=None):
        s.cons = list(cons); s.mat = mat; s.tag = tag; s.data = data or {}
    def interval(s, O, D):
        tin, tout, nin = -1e9, 1e9, None
        for c in s.cons:
            k = c[0]
            if k == 'slab':
                _, a, lo, hi = c
                if abs(D[a]) < 1e-9:
                    if not (lo <= O[a] <= hi): return None
                    continue
                t1, t2 = (lo - O[a]) / D[a], (hi - O[a]) / D[a]
                if t1 < t2: a0, a1, n = t1, t2, tuple(-1 if i == a else 0 for i in range(3))
                else: a0, a1, n = t2, t1, tuple(1 if i == a else 0 for i in range(3))
            elif k == 'cyl':
                _, a, b, ca, cb, r = c
                oa, ob = O[a] - ca, O[b] - cb; A = D[a] ** 2 + D[b] ** 2; B = 2 * (oa * D[a] + ob * D[b]); C = oa * oa + ob * ob - r * r
                if A < 1e-12:
                    if C > 0: return None
                    continue
                disc = B * B - 4 * A * C
                if disc < 0: return None
                q = math.sqrt(disc); a0, a1 = (-B - q) / (2 * A), (-B + q) / (2 * A)
                pa, pb = oa + D[a] * a0, ob + D[b] * a0; n = [0, 0, 0]; n[a] = pa / r; n[b] = pb / r; n = tuple(n)
            elif k == 'ell':
                _, cc, rr = c
                o = [(O[i] - cc[i]) / rr[i] for i in range(3)]; d = [D[i] / rr[i] for i in range(3)]
                A = sum(x * x for x in d); B = 2 * sum(o[i] * d[i] for i in range(3)); C = sum(x * x for x in o) - 1
                disc = B * B - 4 * A * C
                if disc < 0: return None
                q = math.sqrt(disc); a0, a1 = (-B - q) / (2 * A), (-B + q) / (2 * A)
                p = [o[i] + d[i] * a0 for i in range(3)]; n = _nrm(tuple(p[i] / rr[i] for i in range(3)))
            elif k == 'plane':
                _, n0, dd = c
                nd = sum(n0[i] * D[i] for i in range(3)); no = sum(n0[i] * O[i] for i in range(3))
                if abs(nd) < 1e-12:
                    if no > dd: return None
                    continue
                ts = (dd - no) / nd
                if nd > 0: a0, a1, n = -1e9, ts, None
                else: a0, a1, n = ts, 1e9, n0
            if a0 > tin: tin, nin = a0, n
            if a1 < tout: tout = a1
            if tin > tout: return None
        return tin, tout, nin

def M(u=None, v=None, z=None):
    """tile coordinates to metric"""
    return (None if u is None else u * SQ, None if v is None else v * SQ, None if z is None else z * ZK)
def box(mat, u0, v0, z0, u1, v1, z1, **kw):
    return Solid(mat, ('slab', 0, u0 * SQ, u1 * SQ), ('slab', 1, v0 * SQ, v1 * SQ), ('slab', 2, z0 * ZK, z1 * ZK), **kw)
def cylv(mat, u, z, r, v0, v1, **kw):
    """a round piece lying along v (its ends face the front-left), r in metric units"""
    return Solid(mat, ('cyl', 0, 2, u * SQ, z * ZK, r), ('slab', 1, v0 * SQ, v1 * SQ), **kw)
def cylu(mat, v, z, r, u0, u1, **kw):
    """a round piece lying along u (its ends face the front-right)"""
    return Solid(mat, ('cyl', 1, 2, v * SQ, z * ZK, r), ('slab', 0, u0 * SQ, u1 * SQ), **kw)
def cylz(mat, u, v, r, z0, z1, **kw):
    """an upright round piece"""
    return Solid(mat, ('cyl', 0, 1, u * SQ, v * SQ, r), ('slab', 2, z0 * ZK, z1 * ZK), **kw)
def ellz(mat, u, v, z, ru, rv, rz, **kw):
    """an ellipsoid, radii in metric units"""
    return Solid(mat, ('ell', (u * SQ, v * SQ, z * ZK), (ru, rv, rz)), **kw)

class Hit:
    pass

def _darken(c, f):
    if isinstance(c, str): c = H(c)
    return (int(c[0] * f + 20 * (1 - f)), int(c[1] * f + 13 * (1 - f)), int(c[2] * f + 9 * (1 - f)), 255)
def trace(s, O, solids, shadows=True, edges=True):
    """paint the solids into sprite s with the tile's top vertex at screen O. Where one piece passes in front of
    another the piece behind gets a dark seam (edges), so heaped pieces read apart. Returns the painted pixels."""
    done = _trace(s, O, solids, shadows)
    if edges:
        seam = []
        for (x, y), (t, so) in done.items():
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = done.get((x + dx, y + dy))
                if q and q[1] is not so and q[0] < t - 1.6 and not so.data.get('noseam'): seam.append((x, y)); break
        for (x, y) in seam: s.p(x, y, _darken(s.get(x, y), .55))
    return set(done)
def _trace(s, O, solids, shadows):
    done = {}; Dn = tuple(-c for c in VD)
    for y in range(s.h):
        for x in range(s.w):
            sx, sy = x + .5 - O[0], y + .5 - O[1]
            X = (sx / .70711 + sy / .35355) / 2; Y = (sy / .35355 - sx / .70711) / 2
            Or = (X + VD[0] * 400, Y + VD[1] * 400, VD[2] * 400)
            best = None
            for so in solids:
                iv = so.interval(Or, Dn)
                if iv is None: continue
                tin, tout, n = iv
                if n is None or tin > tout: continue
                if best is None or tin < best[0]: best = (tin, so, n)
            if best is None: continue
            t, so, n = best
            P = tuple(Or[i] + Dn[i] * t for i in range(3))
            lam = sum(n[i] * LD[i] for i in range(3)); sh = False
            if shadows and lam > 0:
                Q = tuple(P[i] + n[i] * .35 for i in range(3))
                for o2 in solids:
                    if o2 is so and not so.data.get('selfshadow'): continue
                    iv = o2.interval(Q, LD)
                    if iv and iv[1] > .05 and iv[0] <= iv[1]: sh = True; break
            h = Hit(); h.P = P; h.n = n; h.lam = lam if not sh else min(lam, .32) * .5 - .04; h.shadow = sh; h.solid = so; h.x, h.y = x, y
            h.u, h.v, h.z = P[0] / SQ, P[1] / SQ, P[2] / ZK
            c = so.mat(h)
            if c: s.p(x, y, c); done[(x, y)] = (t, so)
    return done

def tone(ramp, lam, bias=0):
    """the tone of a ramp (lightest first) for a light level"""
    k = 0 if lam > .74 else 1 if lam > .5 else 2 if lam > .24 else 3 if lam > 0 else 4
    return ramp[max(0, min(len(ramp) - 1, k + bias))]
def facing(h):
    """which way the surface at a hit faces: 't' up, 'l' front-left (+v), 'r' front-right (+u), or 'o' other"""
    n = h.n
    if n[2] > .7: return 't'
    if n[1] > .7: return 'l'
    if n[0] > .7: return 'r'
    return 'o'
def matte(ramp, bias=0):
    return lambda h: tone(ramp, h.lam, bias)

# ---------------------------------------------------------------- materials
BARKS = [['#a8885e', '#8a6a48', '#6e5236', '#523c28', '#3a2a1c'],          # oak
         ['#9c8c74', '#7e705c', '#635848', '#4a4036', '#332c26'],          # ash, greyer
         ['#b08a5c', '#926e44', '#74532f', '#563c22', '#3c2818']]          # pine, redder
GRAIN = ['#f4dcac', '#e2c08a', '#cba26c', '#a87e4e', '#7e5a34']           # split and sawn wood
def bark_mat(R, seed, axis):
    """a log along v (axis 1) or u (axis 0): bark with furrows and a little lichen; its sawn ends pale with a dark rim and
    a darker heart; a split face pale with the grain along the log"""
    nz = _noise(seed)
    def m(h):
        c = h.solid.data['c']; a, b = (0, 2) if axis == 1 else (1, 2); r = h.solid.data['r']
        d = math.hypot(h.P[a] - c[0], h.P[b] - c[1]); q = d / r
        along = h.P[1] if axis == 1 else h.P[0]
        if abs(h.n[axis]) > .9:                                           # the sawn end
            if q > .66: return R[3] if q > .86 or h.P[b] < c[1] else R[2]
            k = 0 if (h.P[a] - c[0]) * (1 if axis == 1 else -1) - (h.P[b] - c[1]) < -r * .5 else 1
            if q < .24: k = 2
            return GRAIN[k + (1 if h.solid.data.get('dark') else 0)]
        sp = h.solid.data.get('split')
        if sp is not None and abs(h.n[0] - sp[0]) < .02 and abs(h.n[1] - sp[1]) < .02 and abs(h.n[2] - sp[2]) < .02:
            g = 1 if (h.P[b if sp[2] < .5 else a] * .8 + nz(along * .5, 3, 2) * 1.2) % 2.2 < .5 else 0
            return tone(GRAIN, h.lam, g)
        ang = math.atan2(h.P[b] - c[1], h.P[a] - c[0])
        fur = 1 if (ang * 2.2 + nz(along * .7, ang * 2, 1.6) * 1.2) % 1 < .3 else 0
        if nz(along * 1.4 + 9, ang * 5, 1.2) > .66 and h.n[2] > .4: return '#8e9c5c' if h.lam > .5 else '#6c7a46'
        return tone(R, h.lam, fur)
    return m

def log_v(u, z, r, v0, v1, R, seed, split=None, dark=False):
    """a log lying along v; split None (round), 'half' (split down the middle, flat side up) or 'quarter'"""
    data = {'c': (u * SQ, z * ZK), 'r': r, 'dark': dark}
    cons = [('cyl', 0, 2, u * SQ, z * ZK, r), ('slab', 1, v0 * SQ, v1 * SQ)]
    if split == 'half': cons.append(('plane', (0, 0, 1), z * ZK + r * .2)); data['split'] = (0, 0, 1)
    if split == 'side': cons.append(('plane', (1, 0, 0), u * SQ + r * .2)); data['split'] = (1, 0, 0)
    return Solid(bark_mat(R, seed, 1), *cons, data=data)

# ---------------------------------------------------------------- the firewood stack (the user's "log like things")
def woodpile():
    """split firewood stacked on two rails, the sawn ends to the front (pale, the heart darker, the bark a dark rim),
    the rounds' bark on top, a split piece laid over them and chips in front"""
    s = S(44, 46); O = (22, 21); r = random.Random(4417)
    ground_shadow(s, 23, 30, 19, 6)
    sol = []
    RAIL = ['#8a6a4c', '#6c503a', '#54402e', '#3e2e22', '#2a2018']
    sol.append(box(matte(RAIL), -.02, .34, 0, 1.02, .42, 1.8)); sol.append(box(matte(RAIL), -.02, .62, 0, 1.02, .70, 1.8))
    R0 = 3.15; zc = 1.8 + R0 / ZK; k = 0
    for ri, n in enumerate((4, 3, 2)):
        for j in range(n):
            u = .5 + (j - (n - 1) / 2) * .29 + r.uniform(-.008, .008)
            rad = R0 * r.uniform(.92, 1.05); v0 = .26 + r.uniform(-.03, .02); v1 = .76 + r.uniform(-.02, .04)
            sp = 'side' if (k * 5) % 7 == 3 else None
            sol.append(log_v(u, zc + ri * 4.75 + r.uniform(-.15, .15), rad, v0, v1, BARKS[(k * 7 + ri) % 3], 300 + k, sp, dark=(k * 3) % 5 == 1)); k += 1
    sol.append(log_v(.47, zc + 3 * 4.75 - 1.2, R0 * .95, .3, .74, BARKS[1], 399, 'half'))          # a split piece on top
    trace(s, O, sol)
    for (x, y, c) in ((10, 36, GRAIN[2]), (13, 37, GRAIN[3]), (24, 38, GRAIN[2]), (30, 37, BARKS[0][2]), (18, 38, GRAIN[3])): litter(s, x, y, c)
    finish(s); reg('f_woodpile', s, 22, 29)
woodpile()

# ---------------------------------------------------------------- the bedroll (was a flat brown box with a white pillow)
WOOL = ['#8e9cac', '#728092', '#5a6678', '#444c5e', '#2e3444']
CREAM = ['#f0e6cc', '#dcd0b2', '#bfb294', '#9a8e74', '#726a56']
LINEN = ['#e8e2d2', '#d0c8b4', '#b2a994', '#8e8674', '#6a6456']
PACK = ['#b88a58', '#9a6e42', '#7a5432', '#5a3c24', '#3e2818']
def bedroll():
    """a wool blanket laid out to sleep in, its top corner turned back on the linen, a rolled cloak for a pillow and a
    leather pack beside the head"""
    s = S(44, 36); O = (20, 13); sol = []
    ground_shadow(s, 22, 23, 17, 5.5)
    def blanket(h):
        if h.n[2] > .75 and h.u < .5 and (h.u - .2) + (h.v - .3) < .2: return tone(LINEN, h.lam)              # the corner turned back
        band = (.78 < h.u < .82) or (.86 < h.u < .89)
        return tone(CREAM if band else WOOL, h.lam)
    # the blanket: flat on top, its long edges rounded over; a body's length (a tile is about a man's height across)
    sol.append(Solid(blanket, ('cyl', 1, 2, .5 * SQ, -1.0 * ZK, 6.4), ('slab', 0, .2 * SQ, 1.04 * SQ), ('slab', 2, 0, 3.6 * ZK)))
    # the rolled cloak for a pillow, its spiral end to the front
    def roll(h):
        if h.n[1] > .9:
            d = math.hypot(h.P[0] - .13 * SQ, h.P[2] - 2.4 * ZK); return CREAM[1] if int(d * 1.2) % 2 else CREAM[3]
        return tone(CREAM, h.lam, 1 if (h.P[1] * .9) % 3 < .6 else 0)
    sol.append(Solid(roll, ('cyl', 0, 2, .13 * SQ, 2.4 * ZK, 2.8), ('slab', 1, .25 * SQ, .75 * SQ)))
    # the pack beside the head: leather, a darker flap and a strap with a brass buckle
    def pack(h):
        f = facing(h)
        if f == 'l' and 3.6 < h.z < 4.4: return tone(PACK, h.lam, 2)
        if f == 'l' and abs(h.u - .1) < .022 and h.z < 3.6: return GOLD[2] if 1.8 < h.z < 2.8 else tone(PACK, h.lam, 2)
        if h.z > 4.4 and f != 'r': return tone(PACK, h.lam, 1)
        return tone(PACK, h.lam)
    sol.append(Solid(pack, ('slab', 0, .0, .2 * SQ), ('slab', 1, .8 * SQ, .94 * SQ), ('slab', 2, 0, 6.5 * ZK), ('cyl', 1, 2, .87 * SQ, 1.2 * ZK, 6.0 * ZK)))
    trace(s, O, sol)
    finish(s); reg('f_bedroll', s, 20, 21)
bedroll()

# ---------------------------------------------------------------- turned pieces: a block or a plank at any angle
def axes(yaw=0, pitch=0, roll=0):
    """three orthonormal axes (metric): yaw about the upright, then pitch (tips the first axis up), then roll about it"""
    cy, sy, cp, sp, cr, sr = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch), math.cos(roll), math.sin(roll)
    a = (cy * cp, sy * cp, sp)
    b0 = (-sy, cy, 0); c0 = (-cy * sp, -sy * sp, cp)
    b = tuple(b0[i] * cr + c0[i] * sr for i in range(3)); c = tuple(c0[i] * cr - b0[i] * sr for i in range(3))
    return a, b, c
def obox(mat, u, v, z, half, ax, **kw):
    """a box centred at (u, v, z) in the tile frame, half sizes in metric units along the three axes"""
    C = (u * SQ, v * SQ, z * ZK); cons = []
    for A, hh in zip(ax, half):
        d = sum(A[i] * C[i] for i in range(3)); cons.append(('plane', A, d + hh)); cons.append(('plane', tuple(-x for x in A), -d + hh))
    so = Solid(mat, *cons, **kw); so.data.update({'C': C, 'ax': ax, 'half': half}); return so
def local(h):
    """a hit's position in its turned box's own axes, as fractions of the half sizes (-1..1)"""
    C, ax, half = h.solid.data['C'], h.solid.data['ax'], h.solid.data['half']
    return tuple(sum(ax[k][i] * (h.P[i] - C[i]) for i in range(3)) / half[k] for k in range(3))

ASHLAR = ['#e0d8c6', '#c2b9a6', '#a19886', '#7c7568', '#57524a']
def ashlar_mat(seed, moss=True, R=ASHLAR):
    """dressed stone: the arrises catch the light, chisel tooling and stains on the faces, moss on what faces up"""
    nz = _noise(seed)
    def m(h):
        q = local(h) if 'C' in h.solid.data else (0, 0, 0)
        edge = sum(1 for x in q if abs(x) > .82) >= 2
        b = 0 if not edge else -1
        if nz(h.P[0] * 2 + h.P[2], h.P[1] * 2 - h.P[2], 1.3) > .55: b += 1
        if moss and h.n[2] > .55 and nz(h.P[0] * 1.6 + 40, h.P[1] * 1.6, 2.2) > .25: return tone(['#a8c070', '#88a456', '#6c8844', '#526a34', '#3c4e28'], h.lam)
        return tone(R, h.lam, b)
    return m

# ---------------------------------------------------------------- fallen masonry (was a grey stump on three grey lumps)
def rubble():
    """a heap of fallen masonry: a toppled column drum, squared blocks tipped against each other, smaller fragments
    and grit; dressed stone that suits the hall's ruin and a crypt alike"""
    s = S(44, 34); O = (22, 12); sol = []
    ground_shadow(s, 23, 21, 18, 5.5)
    nz = _noise(907)
    def drum(h):
        if h.n[0] > .9: return tone(ASHLAR, h.lam, 1 if nz(h.x * 2, h.y * 2, 1.5) > .2 else 0)                  # the sheared end, raw
        ang = math.atan2(h.P[2] - 3.9 * ZK, h.P[1] - .66 * SQ)
        return tone(ASHLAR, h.lam, 1 if (ang * 10 / math.tau) % 1 < .2 else 0)                                     # its fluting
    sol.append(Solid(drum, ('cyl', 1, 2, .66 * SQ, 3.9 * ZK, 4.5), ('slab', 0, .42 * SQ, .98 * SQ)))
    # squared blocks: one lying flat at the back, one tipped up against it, one small on its edge in front
    sol.append(obox(ashlar_mat(901), .3, .3, 3.0, (5.6, 3.9, 3.46), axes(.08)))
    sol.append(obox(ashlar_mat(902), .68, .24, 3.2, (4.0, 3.0, 3.0), axes(-.12, .4, 0)))
    sol.append(obox(ashlar_mat(903, moss=False), .22, .74, 2.0, (2.8, 2.3, 2.3), axes(.3)))
    for k, (u, v, rr) in enumerate(((.9, .36, 1.6), (.08, .56, 1.4), (.6, .92, 1.3), (1.0, .78, 1.1))):
        sol.append(obox(ashlar_mat(910 + k, moss=False), u, v, rr * .55, (rr, rr * .8, rr * .7), axes(k * 1.3, .2 * (k % 2), .15)))
    trace(s, O, sol)
    for (x, y) in ((8, 22), (11, 24), (34, 25), (37, 22), (20, 28), (27, 28), (15, 26)): litter(s, x, y, ASHLAR[2 + (x % 2)])
    finish(s); reg('f_rubble', s, 22, 20)
rubble()

# ---------------------------------------------------------------- a smashed crate (was a tangle of brown strokes)
CRATEW = ['#c89a64', '#a87c4c', '#8a6038', '#6a4628', '#4a301c']
def crate_broken():
    """a crate broken open and searched: its back and sides standing, the front staved in low so the empty inside
    shows, the lid knocked off and lying against it, loose boards, splinters and the straw it was packed with"""
    s = S(40, 36); O = (20, 13); sol = []
    ground_shadow(s, 21, 22, 15, 5)
    def plank(h):
        q = local(h); b = 1 if abs(q[0]) > .9 or abs(q[1]) > .85 else 0
        if abs(q[1]) < .12 and h.n[2] > .5: b = 2                                                            # the join between its two boards
        return tone(CRATEW, h.lam, b + (1 if (h.x * 3 + h.y) % 11 == 0 else 0))
    def board(h):
        along = h.u if abs(h.n[1]) > .5 else h.v if abs(h.n[0]) > .5 else h.u + h.v
        b = 2 if (along - .2) % .15 < .02 else 1 if (h.x * 5 + h.y * 3) % 13 == 0 else 0
        if h.n[2] > .9: b = 0                                                                                # the cut tops catch the light
        return tone(CRATEW, h.lam, b)
    H0 = 10
    sol.append(box(lambda h: tone(['#5a4a34', '#4a3c2a', '#3a2e20', '#2e2418', '#221a12'], h.lam), .2, .2, 0, .8, .8, 1.0))      # the floor, in shadow
    sol.append(box(board, .2, .2, 0, .8, .27, H0)); sol.append(box(board, .2, .2, 0, .27, .8, H0))                           # back and left
    for k, ht in enumerate((H0, H0, 7.5, 4.5)): sol.append(box(board, .73, .2 + k * .15, 0, .8, .2 + (k + 1) * .15, ht))      # the right side, broken towards the front
    for k, ht in enumerate((3.5, 5.5, 2, 4)): sol.append(box(board, .2 + k * .15, .73, 0, .2 + (k + 1) * .15, .8, ht))        # the front, staved in
    for (u, v) in ((.2, .2), (.2, .73), (.73, .2)): sol.append(box(matte(['#b8905c', '#9a7444', '#7c5a32', '#5e4224', '#402c18']), u, v, 0, u + .07, v + .07, H0 + .6))
    # the lid against the front, the staves lying about
    sol.append(obox(plank, .62, 1.0, 3.2, (7.0, 3.6, .7), axes(.0, 0, 1.15)))
    sol.append(obox(plank, 1.0, .5, .8, (6.0, 1.5, .7), axes(1.7, .05, .2)))
    sol.append(obox(plank, .08, .92, .7, (4.0, 1.3, .6), axes(2.4, .05, .1)))
    trace(s, O, sol)
    # straw spilling out and splinters
    for (x, y, c) in ((18, 18, STRAW[0]), (19, 19, STRAW[1]), (22, 19, STRAW[0]), (21, 20, STRAW[2]), (12, 26, STRAW[1]), (28, 27, STRAW[0]), (11, 27, CRATEW[1]), (31, 28, CRATEW[2]), (7, 23, CRATEW[2])):
        if s.get(x, y) is None or isinstance(s.get(x, y), tuple): litter(s, x, y, c)
        else: s.p(x, y, c)
    finish(s); reg('f_crate_broken', s, 20, 21)
crate_broken()

# ---------------------------------------------------------------- floor decals: a crack, loose stones, moss, weeds
# (were a black three-legged mark that read as a dead spider, blue-grey dots, salt-and-pepper green and three green
# rings). They lie flat on the tile (anchor at its top vertex) and are partly see-through so the floor shows.
def flat_decal(name, paint, seed):
    s = S(34, 18, False); r = random.Random(seed)
    for y in range(18):
        for x in range(34):
            a, b = (x - 1 + .5 - 16) / 16, (y - 1 + .5) / 8
            u, v = (a + b) / 2, (b - a) / 2
            if .02 < u < .98 and .02 < v < .98:
                c = paint(u, v, x, y, r)
                if c: s.p(x, y, c)
    reg(name, s, 17, 1)
def _seg(u, v, a, b, c, d):
    t = max(0, min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 or 1)))
    return math.hypot(u - (a + t * (c - a)), v - (b + t * (d - b))), t
def crack_paths(seed):
    """a meandering hairline crack and a branch or two off it"""
    r = random.Random(seed); P = [(.16, .38)]; a = .35
    for k in range(9):
        a += r.uniform(-.55, .55); x, y = P[-1]; P.append((x + math.cos(a) * .085, y + math.sin(a) * .085))
    segs = [(P[i], P[i + 1], 1 - i / 10) for i in range(len(P) - 1)]
    for st in (3, 6):
        x, y = P[st]; b = a + r.choice((-1, 1)) * 1.1
        for k in range(3):
            b += r.uniform(-.4, .4); n = (x + math.cos(b) * .06, y + math.sin(b) * .06); segs.append(((x, y), n, .55 - k * .15)); x, y = n
    return segs
CR = crack_paths(7)
def crack2(u, v, x, y, r):
    best = 1
    for (p, q, w) in CR:
        d, t = _seg(u, v, p[0], p[1], q[0], q[1]); best = min(best, d / (.022 + .016 * w))
    if best < 1: return (38, 30, 24, 170)
    for (p, q, w) in CR:                                            # the lower lip of the crack catches a little light
        d, t = _seg(u - .03, v - .03, p[0], p[1], q[0], q[1])
        if d < .02 + .012 * w: return (255, 244, 220, 50)
flat_decal('d_crack', crack2, 7)
def pebbles2():
    """loose stones and grit: each stone a small dome, lit on its upper left, with a soft shadow on the floor"""
    s = S(34, 18, False)
    PEB = [(.3, .3, 2.4, 1.6), (.6, .44, 2.9, 2.0), (.44, .72, 2.0, 1.4), (.76, .74, 2.2, 1.5), (.2, .62, 1.5, 1.1), (.7, .18, 1.4, 1.0)]
    for (u, v, rx, ry) in PEB:                                        # shadows first
        cx, cy = 17 + (u - v) * 16, 1 + (u + v) * 8
        for y in range(18):
            for x in range(34):
                if ((x + .5 - cx - 1) / (rx + .6)) ** 2 + ((y + .5 - cy - .4) / (ry * .8)) ** 2 <= 1: s.p(x, y, (20, 16, 12, 70))
    for (u, v, rx, ry) in PEB:
        cx, cy = 17 + (u - v) * 16, 1 + (u + v) * 8 - ry * .5
        for y in range(18):
            for x in range(34):
                dx, dy = (x + .5 - cx) / rx, (y + .5 - cy) / ry
                if dx * dx + dy * dy <= 1:
                    lam = -dx * .55 - dy * .8
                    s.p(x, y, '#cec6b6' if lam > .45 else '#a8a090' if lam > -.05 else '#837c70' if lam > -.5 else '#625c52')
    for k, (u, v) in enumerate(((.5, .2), (.36, .52), (.82, .5), (.56, .86), (.16, .4), (.9, .9))):      # grit
        s.p(int(17 + (u - v) * 16), int(1 + (u + v) * 8), '#8e877a' if k % 2 else '#a8a090')
    reg('d_rubble', s, 17, 1)
pebbles2()
_mz = _noise(41); _mz2 = _noise(43)
def moss2(u, v, x, y, r):
    q = _mz(x * 1.4, y * 2.6, 3) + .5 * _mz2(x * 3, y * 5, 2) - (math.hypot(u - .5, v - .5) * 2.2 - .55)
    if q > .55: return '#7a9c48' if _mz2(x * 6, y * 9, 2) > .2 else '#5e823a'
    if q > .35: return (84, 116, 52, 200)
    if q > .22: return (70, 98, 44, 110)
flat_decal('d_moss', moss2, 4)
TUFTS = [(.3, .4), (.64, .58), (.42, .8), (.76, .28)]
def weeds2(u, v, x, y, r):
    for k, (a, b) in enumerate(TUFTS):
        du, dv = u - a, v - b; d = math.hypot(du, dv)
        if d < .12:
            ang = math.atan2(dv, du); leaf = math.cos(ang * (5 + k % 2)) > .2 - d * 3    # a rosette of leaves
            if d < .03: return '#3e5a28'
            if leaf: return '#8ab450' if du + dv < 0 else '#5e8a36'
            if d < .1: return (40, 56, 26, 120)
flat_decal('d_weeds', weeds2, 21)

# ---------------------------------------------------------------- the great hall's pillar (was a flat grey bar)
PIL = ['#d2cbbe', '#b0a99c', '#8e887c', '#6e695f', '#504c46']
def ipillar():
    """a round column: a square plinth, a moulded base, a fluted shaft, a flared capital under a square abacus"""
    s = S(26, 66); O = (13, 53); c = (.5, .5)
    def shaft(h):
        ang = math.atan2(h.P[1] - c[1] * SQ, h.P[0] - c[0] * SQ)
        fl = 1 if (ang * 14 / math.tau) % 1 < .35 else 0
        band = 1 if int(h.z) in (19, 34) else 0                                                       # the joints between its drums
        return tone(PIL, h.lam, fl + band)
    sol = [box(ashlar_mat(931, moss=False, R=PIL), .25, .25, 0, .75, .75, 3.5),
           cylz(matte(PIL), .5, .5, 5.2, 3.5, 5), cylz(matte(PIL), .5, .5, 4.7, 5, 6.2),
           Solid(shaft, ('cyl', 0, 1, c[0] * SQ, c[1] * SQ, 4.2), ('slab', 2, 6.2 * ZK, 45 * ZK)),
           cylz(matte(PIL), .5, .5, 4.7, 45, 46.4), cylz(matte(PIL), .5, .5, 5.6, 46.4, 48.6),
           box(matte(PIL), .26, .26, 48.6, .74, .74, 51.5)]
    trace(s, O, sol, edges=False)
    finish(s); reg('ipillar', s, 13, 61)
ipillar()

# ---------------------------------------------------------------- a wooden bucket (was a flat box with a blue lid)
def bucket():
    """staves bound with two iron hoops, water inside catching the light, a rope handle"""
    s = S(18, 20); O = (9, 7)
    STAVE = ['#c8a070', '#a8804e', '#8a6438', '#6a4828', '#4a301a']
    def staves(h):
        ang = math.atan2(h.P[1] - .5 * SQ, h.P[0] - .5 * SQ)
        if int(h.z) in (2, 6): return tone(IRON, h.lam)
        return tone(STAVE, h.lam, 1 if (ang * 12 / math.tau) % 1 < .14 else 0)
    def staves2(h):
        if h.n[2] > .9:
            d = math.hypot(h.P[0] - .5 * SQ, h.P[1] - .5 * SQ)
            if d < 3.3: return '#8ec4dc' if (h.x * 3 + h.y) % 7 == 0 else '#4e88aa' if h.x < 9 else '#3e7090'      # water to the brim
            return STAVE[1] if h.y < 8 else STAVE[2]
        return staves(h)
    trace(s, O, [Solid(staves2, ('cyl', 0, 1, .5 * SQ, .5 * SQ, 4.4), ('slab', 2, 0, 8 * ZK))], edges=False)
    prev = None
    for k in range(13):                                                                          # the rope handle, arched over
        a = math.pi * (k / 12); px, py = int(round(9 - math.cos(a) * 4.5)), int(round(5 - math.sin(a) * 4))
        s.p(px, py, '#b8a070' if k < 7 else '#8a7450'); s.no.add((px, py))
    finish(s); reg('f_bucket', s, 9, 15)
bucket()

# ---------------------------------------------------------------- weeds (were green squiggles)
WEED = ['#a6cc6a', '#86b04e', '#68923c', '#4e742e', '#385422']
def weeds(name, seed, tall=1.0):
    """a clump of weeds: dock and nettle leaves at the foot, grass blades and a seed head or two above, lit on the left"""
    r = random.Random(seed); s = S(34, 30); cx, cy = 17, 24
    ground_shadow(s, cx + 1, cy, 9, 2.4)
    blades = []
    for k in range(16):
        x = cx + r.randint(-7, 7); hh = int(r.randint(5, 13) * tall); lean = (x - cx) / 7 * .5 + r.uniform(-.3, .3)
        blades.append((x, hh, lean, k))
    blades.sort(key=lambda b: -b[1])
    for (x, hh, lean, k) in blades:
        for t in range(hh):
            f = t / hh; px = x + int(round(lean * t * t / hh))
            s.p(px, cy - t, WEED[1] if f > .6 else WEED[2] if f > .25 else WEED[3])
        if k % 5 == 0: s.p(x + int(round(lean * hh)), cy - hh, '#d8cc8a'); s.p(x + int(round(lean * hh)), cy - hh - 1, '#c0b070')
    for k in range(4):                                                                           # broad leaves at the foot
        lx, ly = cx + r.randint(-6, 6), cy - r.randint(0, 3)
        pts = s.ell(lx, ly, 3.2, 1.6, WEED[2]); s.shade(pts, [WEED[0], WEED[2], WEED[4]])
    if seed % 2: s.p(cx - 3, cy - 9, '#f2e6a0'); s.p(cx - 2, cy - 9, '#f2e6a0'); s.p(cx - 3, cy - 8, '#e8c040')
    finish(s); reg(name, s, cx, cy + 1)
weeds('f_weeds', 3); weeds('f_weeds2', 10, .7)

# ---------------------------------------------------------------- the broken table (was a box with two sticks)
def brokentable():
    """an oak table with a leg gone: the top down on the floor at its broken end, two legs still under the other,
    the snapped leg lying beside it"""
    s = S(40, 34); O = (20, 13); sol = []
    ground_shadow(s, 21, 21, 15, 5)
    def top2(h):
        q = local(h); g = 1 if (q[1] * 2.5) % 1 < .2 and h.n[2] > .3 else 0                          # the joins between its boards
        if abs(q[2]) < .9 and h.n[2] < .3: g = 1                                                      # the edges in shade
        return tone(TOAK, h.lam, g)
    sol.append(obox(top2, .5, .5, 6.2, (11.0, 7.4, .9), axes(0, -.5, 0)))                          # the top, its broken end down on the floor
    for v in (.24, .76): sol.append(box(matte(TOAK), .17, v - .04, 0, .25, v + .04, 10.4))           # the legs still under the high end
    sol.append(box(matte(TOAK), .72, .2, 0, .8, .28, 2.2))                                           # a stump of a leg at the low end
    sol.append(obox(matte(TOAK), .62, .92, .8, (5.0, .9, .8), axes(.4)))                            # the snapped leg on the floor
    trace(s, O, sol)
    for (x, y) in ((30, 24), (32, 25), (11, 25)): litter(s, x, y, TOAK[1])
    finish(s); reg('f_brokentable', s, 20, 21)
TOAK = ['#b88a58', '#9a6e42', '#7c5532', '#5e3e24', '#402a18']
brokentable()

# ---------------------------------------------------------------- the two oldest trees (were flat blobs with a stick)
# The road scenes and the camps still stand them in their woods beside the detailed oaks, birches and maples
# (tools/art/flora.py): redrawn in the same way, a lime with a full rounded crown and a rowan with its berries.
LIME = ['#b4dc72', '#86bc52', '#5e9a3c', '#3e762e', '#26501e']
ROWAN = ['#a8d06a', '#7aae4a', '#568c38', '#3a6a2a', '#24461c']
GREYBARK = ['#a89880', '#867762', '#665846', '#463c30']
def tree_lime():
    s = S(56, 66); x, y = 28, 61; r = random.Random(1201)
    ground_shadow(s, x + 3, y, 16, 4.4)
    trunk(s, x, y, y - 24, 6, GREYBARK, 1203, flare=2)
    limb(s, x - 1, y - 21, x - 10, y - 31, 2, GREYBARK); limb(s, x + 1, y - 22, x + 11, y - 32, 2, GREYBARK)
    crown(s, [(x - 11, y - 29, 10, 8), (x + 11, y - 30, 10, 8), (x, y - 34, 13, 10), (x - 5, y - 43, 11, 8), (x + 6, y - 44, 10, 8),
              (x, y - 50, 8, 5), (x - 2, y - 26, 9, 5)], LIME, 1205, rough=1.0)
    finish(s); reg('f_tree', s, x, y)
tree_lime()
def tree_rowan():
    s = S(44, 60); x, y = 22, 55; r = random.Random(1211)
    ground_shadow(s, x + 2, y, 11, 3.4)
    trunk(s, x, y, y - 22, 4, GREYBARK, 1213, lean=.04, flare=1)
    limb(s, x, y - 18, x - 8, y - 27, 2, GREYBARK); limb(s, x + 1, y - 19, x + 8, y - 28, 1, GREYBARK)
    crown(s, [(x - 8, y - 27, 8, 7), (x + 8, y - 28, 8, 7), (x, y - 35, 10, 8), (x - 3, y - 42, 7, 6), (x + 5, y - 41, 6, 6), (x + 1, y - 24, 7, 4)], ROWAN, 1215, rough=1.2, clump=2.6, holes=.3)
    for k in range(11):                                                                          # small bunches of berries
        px, py = x + r.randint(-12, 12), y - 25 - r.randint(0, 18)
        if s.get(px, py) and s.get(px + 1, py + 1):
            s.p(px, py, '#e0482e' if k % 2 else '#c83a26'); s.p(px + 1, py + 1, '#a82a24')
            if k % 3 == 0: s.p(px - 1, py, '#ff7a5a')
    finish(s); reg('f_tree2', s, x, y)
tree_rowan()

# ---------------------------------------------------------------- the barracks' bunk (read as a loaf of bread)
STRAWT = ['#ecd8a0', '#d8c084', '#bea468', '#9a8450', '#6e5e3a']
BLANKT = ['#8a96c0', '#6a76a4', '#525c88', '#3c446a', '#2a304c']
def bunk():
    """a plank bed: a frame on four posts with a head board, a straw mattress, a folded wool blanket and a pillow"""
    s = S(40, 34); O = (20, 12); sol = []
    ground_shadow(s, 21, 21, 15, 5)
    FR = TOAK
    for (u, v) in ((.06, .26), (.06, .7), (.9, .26), (.9, .7)): sol.append(box(matte(FR), u, v, 0, u + .05, v + .05, 6.2 if u < .5 else 4.6))
    sol.append(box(matte(FR), .06, .26, 3, .11, .75, 8.5))                                             # the head board
    sol.append(box(lambda h: tone(FR, h.lam, 1 if h.n[2] < .5 and int(h.z) == 3 else 0), .08, .27, 2.2, .94, .74, 4.2))    # the frame
    def mattress(h):
        if h.n[2] > .6: return tone(STRAWT, h.lam, 1 if (h.x * 3 + h.y * 5) % 9 == 0 else 0)
        return tone(STRAWT, h.lam, 1 if (h.u * 40) % 3 < .6 else 0)                                    # its ticking
    sol.append(Solid(mattress, ('slab', 0, .12 * SQ, .93 * SQ), ('slab', 1, .29 * SQ, .72 * SQ), ('slab', 2, 0, 6.6 * ZK), ('cyl', 1, 2, .505 * SQ, 1.0 * ZK, 6.6)))
    sol.append(Solid(lambda h: tone(BLANKT, h.lam, 1 if (.62 < h.u < .65) else 0), ('slab', 0, .5 * SQ, .9 * SQ), ('slab', 1, .28 * SQ, .73 * SQ), ('slab', 2, 0, 7.6 * ZK), ('cyl', 1, 2, .505 * SQ, 1.6 * ZK, 6.9)))
    sol.append(ellz(matte(LINEN), .22, .505, 7.0, 3.2, 4.0, 1.9))                                     # the pillow
    trace(s, O, sol)
    finish(s); reg('f_bunk', s, 20, 20)
bunk()

# ---------------------------------------------------------------- a bench (was a plank on stumps)
def bench2():
    """an oak bench: a thick seat of two boards on splayed legs joined by a stretcher"""
    s = S(40, 30); O = (20, 10); sol = []
    ground_shadow(s, 21, 18, 14, 4)
    for u in (.18, .8):
        for v in (.42, .54): sol.append(obox(matte(TOAK), u, v, 2.6, (.75, .75, 2.8), axes(0, 0, (.2 if v > .5 else -.2))))
    sol.append(box(matte(TOAK), .18, .47, 1.6, .82, .52, 2.4))                                        # the stretcher
    def seat(h):
        g = 1 if h.n[2] > .8 and abs(h.v - .48) < .012 else 0
        return tone(TOAK, h.lam, g)
    sol.append(box(seat, .08, .38, 5.2, .92, .6, 6.8))
    trace(s, O, sol)
    finish(s); reg('f_bench', s, 20, 18)
bench2()

# ---------------------------------------------------------------- a broken urn (were brown blobs)
def urn_broken(name, glaze, big):
    """the urn's foot still standing, broken off jaggedly, empty; shards scattered round it, their insides paler"""
    s = S(40, 32); O = (20, 11); sol = []
    ground_shadow(s, 21, 19, 13 * big, 4 * big)
    G = [glaze[0], glaze[1], glaze[1], glaze[2], glaze[3]]
    def body(h):
        if h.n[2] > .9: return '#2a1c14' if math.hypot(h.P[0] - .5 * SQ, h.P[1] - .5 * SQ) < 4.2 * big else tone(G, h.lam)    # the empty inside, the broken rim
        return tone(G, h.lam, 1 if abs(h.z - 3.2 * big) < .5 else 0)
    sol.append(Solid(body, ('ell', (.5 * SQ, .5 * SQ, 2.6 * big * ZK), (5.6 * big, 5.6 * big, 6.0 * big)), ('slab', 2, 0, 4.6 * big * ZK),
                     ('plane', _nrm((.25, -.2, 1)), _nrm((.25, -.2, 1))[0] * .5 * SQ + _nrm((.25, -.2, 1))[1] * .5 * SQ + _nrm((.25, -.2, 1))[2] * 4.6 * big * ZK)))
    def shard(h):
        if h.n[2] > .9 and (h.x + h.y) % 2: return tone(['#e8c8a0', '#d4b088', '#b89068', '#94704c', '#6e5034'], h.lam)
        return tone(G, h.lam, 0 if h.n[2] > .5 else 1)
    for k, (u, v, a, sz) in enumerate(((.2, .66, .4, 2.6), (.82, .5, 1.6, 2.2), (.62, .86, 2.6, 1.8), (.16, .3, 2.0, 1.6), (.9, .82, .9, 1.4))):
        sol.append(obox(shard, u, v, .5, (sz * big, sz * .7 * big, .5), axes(a, .05, .35 * (1 if k % 2 else -1))))
    trace(s, O, sol)
    finish(s); reg(name, s, 20, 19)
urn_broken('f_urn_broken', CLAY, 1.0); urn_broken('f_urn_s_broken', BRONZE, .78)

# ---------------------------------------------------------------- scaffolding on a building site (was a flat drawing)
def scaffold2():
    """a bay of scaffolding: four poles lashed to ledgers, two plank decks, a ladder up the front, a block of stone
    waiting on the top deck, a bucket of mortar on the lower and a brace across"""
    s = S(44, 64); O = (22, 22); sol = []
    ground_shadow(s, 23, 31, 16, 5)
    POLE = ['#b89a70', '#98784e', '#7a5c38', '#5c4428', '#3e2c1a']
    for (u, v) in ((.1, .22), (.1, .78), (.9, .22), (.9, .78)): sol.append(cylz(matte(POLE), u, v, .9, 0, 40))
    for z in (14, 28):
        for v in (.22, .78): sol.append(box(matte(POLE), .06, v - .02, z, .94, v + .02, z + 1.2))          # ledgers
        sol.append(box(lambda h: tone(TOAK, h.lam, 1 if h.n[2] > .8 and (h.v * 22) % 3 < .45 else 0), .12, .2, z + 1.2, .88, .8, z + 2.2))   # the deck
    for k in range(4): sol.append(box(matte(POLE), .2, .9, 1.5 + k * 3.2, .5, .93, 2.1 + k * 3.2))     # the ladder's rungs
    for u in (.2, .5): sol.append(box(matte(POLE), u - .02, .89, 0, u + .02, .94, 15))                 # and its rails
    sol.append(box(ashlar_mat(951, moss=False), .3, .3, 30.2, .62, .55, 35))                         # a block waiting to be set
    sol.append(cylz(lambda h: '#d0ccc4' if h.n[2] > .9 else tone(['#a8804e', '#8a6438', '#6c4a28', '#4e341c', '#362414'], h.lam), .7, .4, 2.6, 15.2, 19))     # the mortar
    sol.append(obox(matte(POLE), .5, .2, 20.8, (9.5, .7, .7), axes(.0, .62, 0)))                      # a brace
    trace(s, O, sol)
    finish(s); reg('f_scaffold', s, 22, 30)
scaffold2()

# ---------------------------------------------------------------- a stump with an axe in it (was a flat cylinder)
def stump2():
    """an oak stump: bark round its sides, the sawn top pale with its rings, roots spreading into the ground, a
    woodman's axe left in it"""
    s = S(36, 34); O = (18, 12); sol = []
    ground_shadow(s, 19, 21, 12, 4)
    def top(h):
        if h.n[2] > .9:
            d = math.hypot(h.P[0] - .5 * SQ, h.P[1] - .5 * SQ)
            if d > 5.6: return BARKS[0][2]
            return GRAIN[2] if int(d * 1.2) % 2 else GRAIN[1] if d > 1 else GRAIN[3]
        ang = math.atan2(h.P[1] - .5 * SQ, h.P[0] - .5 * SQ)
        return tone(BARKS[0], h.lam, 1 if (ang * 9 / math.tau + h.z * .08) % 1 < .3 else 0)
    sol.append(Solid(top, ('cyl', 0, 1, .5 * SQ, .5 * SQ, 6.4), ('slab', 2, 0, 7 * ZK)))
    for k in range(4):
        a = k * math.tau / 4 + .4; sol.append(obox(matte(BARKS[0]), .5 + math.cos(a) * .3, .5 + math.sin(a) * .3, .9, (3.0, 1.4, 1.1), axes(a, -.35, 0)))
    sol.append(obox(matte(['#c8cdd6', '#9aa0ac', '#6c7280', '#4a4f5c', '#2e323c']), .62, .4, 8.4, (2.6, .35, 1.5), axes(.6, 0, 0)))     # the axe's head
    sol.append(obox(matte(['#c49060', '#a07040', '#7c542c', '#5a3c20', '#3c2814']), .76, .52, 11.0, (.7, .7, 4.6), axes(.6, .9, 0)))     # its haft
    trace(s, O, sol)
    finish(s); reg('f_stump', s, 18, 20)
stump2()

# ---------------------------------------------------------------- a crate (was a plain box)
W2 = ['#c8a06c', '#a8804e', '#8a6438', '#6a4a2a', '#4a321c']
def crate2():
    """a packing crate: boards, a batten round each edge and a brace across the faces, nail heads"""
    s = S(22, 26); O = (11, 17)
    def m(h):
        f = facing(h); q = (h.u if f == 'l' else h.v if f == 'r' else 0)
        edge = (f in 'lr' and (q < .06 or q > .36 or h.z < 1.4 or h.z > 11.6)) or (f == 't' and (h.u < .05 or h.u > .37 or h.v < .05 or h.v > .37))
        if edge: return '#3e3a38' if f in 'lr' and (h.x * 7 + h.y * 3) % 17 == 0 else tone(W2, h.lam, 0)
        if f in 'lr' and abs((q - .06) / .3 * 10.2 + 1.4 - h.z) < .9: return tone(W2, h.lam, 0)      # the diagonal brace
        g = 1 if f in 'lr' and (h.z % 3.4) < .55 else 1 if f == 't' and (h.u * 20) % 3 < .4 else 0
        return tone(W2, h.lam, 1 + g)
    trace(s, O, [box(m, 0, 0, 0, .42, .42, 13)], edges=False)
    x, y = P_(O, .42, .42, 0)
    finish(s); reg('icrate', s, x, y)
crate2()

# ---------------------------------------------------------------- a workbench (was a plain slab)
IRT = ['#c8cdd6', '#9aa0ac', '#6c7280', '#4a4f5c', '#2e323c']
HAFT = ['#c49060', '#a07040', '#7c542c', '#5a3c20', '#3c2814']
def workbench(k):
    """a heavy plank workbench on four legs with a shelf below: tools and stock on top (tongs, a hammer, a bowl and a
    bar of brass; the other a vice, files and a lamp)"""
    s = S(38, 32); O = (12, 10); sol = []
    for (u, v) in ((.05, .05), (.05, .45), (1.0, .05), (1.0, .45)): sol.append(box(matte(TOAK), u, v, 0, u + .06, v + .06, 8))
    sol.append(box(lambda h: tone(TOAK, h.lam, 1 if h.n[2] > .8 and (h.v * 18) % 2 < .3 else 0), .02, .02, 8, 1.1, .55, 10))
    sol.append(box(matte(TOAK), .06, .08, 2.4, 1.04, .48, 3.2))                                        # the shelf
    if k == 0:
        sol.append(obox(matte(IRT), .3, .25, 10.5, (4.0, .5, .5), axes(.3)))                             # tongs
        sol.append(obox(matte(IRT), .72, .3, 11.0, (1.4, 1.0, 1.0), axes(-.4)))                          # a hammer's head
        sol.append(obox(matte(HAFT), .62, .36, 10.5, (3.0, .45, .45), axes(-.4)))
        sol.append(obox(matte(GOLD + ['#5a3a10']), .95, .18, 10.7, (2.0, 1.0, .7), axes(.1)))             # a bar of brass
        sol.append(cylz(lambda h: '#2a2420' if h.n[2] > .9 else tone(IRT, h.lam), .45, .42, 1.8, 10, 11.6))  # a bowl
    else:
        sol.append(box(matte(IRT), .1, .1, 10, .3, .3, 13.5)); sol.append(box(matte(IRT), .14, .02, 12.2, .26, .1, 13.2))   # a vice
        for j in range(3): sol.append(obox(matte(IRT), .55 + j * .08, .3, 10.4, (3.0, .3, .3), axes(.9)))     # files
        sol.append(cylz(lambda h: '#ffe08a' if 11.5 < h.z < 14 and facing(h) in 'lo' else tone(IRT, h.lam), .92, .3, 1.4, 10, 15))   # a lamp
    sol.append(box(matte(['#a8a49c', '#8a867e', '#6c6860', '#504c46', '#36332e']), .3, .2, 3.2, .6, .4, 5.4))   # stock on the shelf
    trace(s, O, sol)
    x, y = P_(O, 1.1, .55, 0)
    finish(s); reg('itable%d' % k, s, x, y)
workbench(0); workbench(1)

# ---------------------------------------------------------------- kegs on a stillage (were three brown blobs)
def kegs2():
    """three kegs lying on a stillage, their heads to the front: staves, iron hoops, a tap in each, a drip tray"""
    s = S(40, 40); O = (20, 16); sol = []
    ground_shadow(s, 21, 25, 15, 5)
    sol.append(box(matte(TOAK), .08, .3, 0, .92, .38, 4)); sol.append(box(matte(TOAK), .08, .64, 0, .92, .72, 4))      # the stillage
    def keg(u0):
        def m(h):
            if h.n[1] > .9:                                                                        # the head: boards, a hoop round it, the tap
                d = math.hypot(h.P[0] - u0 * SQ, h.P[2] - 8.6 * ZK)
                if d > 4.6: return tone(IRT, h.lam, 1)
                if d < 1.0: return '#3a2a1c'
                return tone(W2, .6, 1 if (h.P[0] * .9) % 2 < .4 else 0)
            along = h.P[1] / SQ
            if abs(along - .3) < .03 or abs(along - .72) < .03: return tone(IRT, h.lam, 1)       # hoops
            ang = math.atan2(h.P[2] - 8.6 * ZK, h.P[0] - u0 * SQ)
            return tone(W2, h.lam, 1 if (ang * 14 / math.tau) % 1 < .15 else 0)
        return Solid(m, ('cyl', 0, 2, u0 * SQ, 8.6 * ZK, 5.2), ('slab', 1, .22 * SQ, .8 * SQ), ('ell', (u0 * SQ, .51 * SQ, 8.6 * ZK), (5.9, 8.6, 5.9)))
    for u0 in (.2, .5, .8): sol.append(keg(u0))
    for u0 in (.2, .5, .8): sol.append(box(matte(BRONZE + ['#3a2410']), u0 - .02, .8, 5.6, u0 + .02, .86, 6.6))       # the taps
    sol.append(box(lambda h: '#5a3a24' if h.n[2] > .9 else tone(TOAK, h.lam), .1, .84, 0, .9, .96, 1.2))                  # a drip tray
    trace(s, O, sol)
    finish(s); reg('f_kegs', s, 20, 24)
kegs2()

# ---------------------------------------------------------------- sacks (were bean shapes)
SACK = ['#ead8b0', '#d4be92', '#b8a076', '#968058', '#6e5c3e']
def sacks2():
    """three hessian sacks, full and slumped against each other, tied at the neck, one with its grain spilling"""
    s = S(40, 32); O = (20, 10); sol = []
    ground_shadow(s, 21, 19, 15, 4.6)
    nz = _noise(977)
    def sack(h): return tone(SACK, h.lam, 1 if nz(h.x * 2, h.y * 2, 1.2) > .55 else 0)
    for (u, v, rz, lean) in ((.3, .32, 8.0, 0), (.68, .3, 7.4, 0), (.5, .66, 6.8, 0)):
        sol.append(ellz(sack, u, v, rz * .48, 6.2, 5.6, rz))
        sol.append(ellz(matte(SACK), u, v, rz * 1.32, 2.4, 2.2, 2.4))                                 # the gathered neck
        sol.append(cylz(matte(['#a07040', '#7c542c', '#5a3c20', '#3c2814', '#2a1a0c']), u, v, 1.5, rz * 1.12, rz * 1.22))     # its tie
    trace(s, O, sol)
    for (x, y) in ((27, 26), (29, 27), (30, 25), (31, 27), (28, 28)): litter(s, x, y, '#e8d090' if (x + y) % 2 else '#c8a860')
    finish(s); reg('f_sacks', s, 20, 18)
sacks2()

# ---------------------------------------------------------------- a rowing boat (was a flat brown wedge)
def boat2():
    """a clinker-built rowing boat at its mooring: the hull's strakes, the dark inside with three thwarts, a pair of
    oars shipped along it, the water lapping at its sides"""
    s = S(56, 34); O = (28, 8); sol = []
    def hull(h):
        if h.n[2] > .95:                                                                           # the inside, below the gunwale
            q = ((h.P[0] - .5 * SQ) / 19.0) ** 2 + ((h.P[1] - .5 * SQ) / 5.6) ** 2
            if q > .78: return TOAK[0] if h.y < 16 else TOAK[1]
            return '#4a3424' if (h.P[0] / SQ * 7) % 1 > .12 else '#3a281a'
        return tone(TOAK, h.lam, 1 if (h.z * 1.0) % 1.6 < .4 else 0)                               # the strakes
    sol.append(Solid(hull, ('ell', (.5 * SQ, .5 * SQ, 4.4 * ZK), (21.0, 6.6, 6.0)), ('slab', 2, 0, 4.2 * ZK)))
    for u in (.2, .5, .8): sol.append(box(matte(TOAK), u - .03, .3, 2.6, u + .03, .7, 3.6))         # thwarts
    for v in (.4, .6): sol.append(obox(matte(['#d0a878', '#b08a5a', '#8e6a40', '#6c4e2c', '#4a341c']), .5, v, 4.0, (16.0, .45, .45), axes(.02)))   # oars
    trace(s, O, sol)
    for k in range(26):                                                                            # the water lapping round it
        a = k / 26 * math.tau; x = int(28 + math.cos(a) * 24); y = int(16 + math.sin(a) * 6.5)
        if s.get(x, y) is None: s.p(x, y, (230, 244, 255, 110 if math.sin(a) > 0 else 60)); s.no.add((x, y))
    finish(s); reg('f_boat', s, 28, 16)
boat2()

# ---------------------------------------------------------------- a merchant ship at the quay (was a flat side view)
def ship2():
    """a two-masted cog at anchor, her bow to the front: a planked hull with its wale, a castle at the stern, the deck
    with hatches, two masts with their yards and sails, stays and shrouds, a pennant at the main top"""
    s = S(100, 110); O = (52, 74); sol = []
    DECK = ['#c8a476', '#b08a5c', '#946e44', '#74522e', '#523820']
    WALE = ['#6a4a30', '#563a24', '#44301c', '#342414', '#24180c']
    def hullm(h):
        if h.n[2] > .95: return tone(DECK, h.lam, 1 if (h.P[0] * .7) % 2 < .35 else 0)              # the deck's planks
        if abs(h.z - 8) < .8: return tone(WALE, h.lam)                                               # the wale
        if h.z < 1.2: return tone(['#4a5a5a', '#3a4848', '#2e3a3a', '#222c2c', '#182020'], h.lam)     # weed at the waterline
        return tone(TOAK, h.lam, 1 if h.z % 2.6 < .55 else 0)
    HULL = ('ell', (.5 * SQ, .5 * SQ, 12 * ZK), (10.5, 48.0, 17.0))
    sol.append(Solid(hullm, HULL, ('slab', 2, 0, 12 * ZK)))
    sol.append(Solid(hullm, HULL, ('slab', 1, -1.5 * SQ, -.8 * SQ), ('slab', 2, 0, 19 * ZK), ('slab', 0, .5 * SQ - 8.6, .5 * SQ + 8.6)))   # the stern castle
    for v in (.3, 1.0): sol.append(box(matte(WALE), .38, v - .1, 12, .62, v + .1, 12.8))           # hatches
    MAST = ['#b08a5c', '#946e44', '#74522e', '#523820', '#3a2614']
    SAIL = ['#fbf6ea', '#ece4d0', '#d4cab2', '#b0a68e', '#8a826e']
    for (v, top, w) in ((-.1, 70, 13.0), (1.35, 58, 10.0)):
        sol.append(cylz(matte(MAST), .5, v, 1.1, 12, top))
        sol.append(obox(matte(MAST), .5, v + .05, top - 6, (w + 1.5, .6, .6), axes(0)))             # the yard
        hh = (top - 6 - 22) * .5
        sol.append(obox(lambda h: tone(SAIL, h.lam, 1 if (h.x % 6) == 0 else 0), .5, v + .08, top - 7 - hh, (w, .4, hh), axes(0), data={'noseam': 1}))
    sol.append(obox(matte(MAST), .5, 2.75, 15.5, (8.0, .7, .7), axes(math.pi / 2, .3)))              # the bowsprit
    trace(s, O, sol)
    def ln(a, b, c):
        (x0, y0), (x1, y1) = P_(O, *a), P_(O, *b)
        s.line(x0, y0, x1, y1, c)
    for (a, b) in (((.5, -.1, 70), (.5, -1.4, 19)), ((.5, -.1, 70), (.5, 1.35, 58)), ((.5, 1.35, 58), (.5, 3.1, 19)),
                   ((.5, -.1, 66), (.05, -.3, 12)), ((.5, -.1, 66), (.95, -.3, 12)), ((.5, 1.35, 54), (.08, 1.2, 12)), ((.5, 1.35, 54), (.92, 1.2, 12))):
        ln(a, b, '#4a3a2a')
    x, y = P_(O, .5, -.1, 70)
    for k in range(9): s.p(x + 1 + k, y - 1 + (k // 3) % 2, RED[1] if k < 6 else RED[2]); s.p(x + 1 + k, y + (k // 3) % 2, RED[2])
    for k in range(90):                                                                             # the water along the hull
        a = k / 90 * math.tau; xx, yy = P_(O, .5 + math.sin(a) * .62, .5 + math.cos(a) * 2.3, 0)
        if s.get(xx, yy) is None: s.p(xx, yy, (230, 244, 255, 100 if math.sin(a) + math.cos(a) > 0 else 55)); s.no.add((xx, yy))
    finish(s); reg('f_ship', s, *P_(O, .5, .5, 0))
ship2()

# ---------------------------------------------------------------- an archery butt (was a flat paper disc on sticks)
def butt2():
    """a straw boss on a tripod stand, its painted face to the front-left (white, black, blue, red and the gold), the
    straw showing round its rim, two arrows in it"""
    s = S(40, 56); O = (20, 30); sol = []
    ground_shadow(s, 21, 38, 12, 3.6)
    C = (.5 * SQ, 19 * ZK)
    def boss(h):
        if h.n[1] > .9:
            d = math.hypot(h.P[0] - C[0], h.P[2] - C[1]) / 10.4
            if d > .9: return STRAWP[1] if (h.x + h.y) % 3 else STRAWP[2]
            return '#f2eee2' if d > .72 else '#2a2a30' if d > .55 else '#3a74c0' if d > .38 else '#d23a30' if d > .2 else '#f2c040'
        ang = math.atan2(h.P[2] - C[1], h.P[0] - C[0])
        return tone(['#f0d890', '#d8b860', '#b08c3c', '#8a6a2a', '#5e4818'], h.lam, 1 if (ang * 18 / math.tau) % 1 < .3 else 0)    # the coiled straw
    sol.append(Solid(boss, ('cyl', 0, 2, C[0], C[1], 10.4), ('slab', 1, .42 * SQ, .56 * SQ)))
    for (u, v, a, p) in ((.24, .62, .9, -.35), (.76, .62, -.9, -.35), (.5, .28, math.pi / 2, .45)):
        sol.append(obox(matte(TOAK), u, v, 11, (.7, .7, 11.6), axes(a, 0, p * .5)))
    trace(s, O, sol)
    for (x0, y0, x1, y1) in ((22, 17, 28, 13), (17, 22, 12, 20)):                                     # arrows in it
        s.line(x0, y0, x1, y1, TOAK[1]); s.p(x1, y1, '#f0ece0'); s.p(x1 + (1 if x1 > x0 else -1), y1 - 1, '#f0ece0')
    finish(s); reg('f_butt', s, 20, 38)
butt2()
