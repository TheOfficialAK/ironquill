"""python3 tools/art/hard456.py [--look out.png] [names]: the next three harder dungeons' own figures, modelled and laid as
hard455.py does it: sewn in fleece, woven of willow, leaded in coloured glass, each family with its master."""
import numpy as np
import hard455 as H
from hard455 import cap, ell, box, cone, ring, cut, rot, chain, FOLD, ROWS
H.RAMPS.update({
 'fleece': ['#f6f0e2', '#dcd2c0', '#b8aca0', '#8c8284', '#625c68', '#403e4e'], 'dag': ['#c8b8a0', '#a08e7e', '#786a64', '#564c50', '#3a343e', '#26232e'],
 'horn': ['#ecd6a8', '#c6a678', '#98785a', '#6c5246', '#483638', '#2e242c'], 'pale': ['#e6dcd8', '#c4b4b6', '#9a8c98', '#726878', '#524a5e', '#383448'],
 'wool': ['#7e8a9e', '#5e6a82', '#465068', '#343c52', '#262c3e', '#1a1e2c'], 'lamp': ['#fffbe0', '#ffe9a0', '#ffc860', '#e89438', '#a85c2c', '#6a3a28'],
 'withy': ['#e2c890', '#bc9a62', '#8e7046', '#665036', '#46382e', '#2e2628'], 'bark': ['#a89a86', '#7e7264', '#5a524c', '#403a3c', '#2c282e', '#1e1c24'],
 'moss': ['#c2d27a', '#92ac54', '#688444', '#4a623c', '#344834', '#24322a'], 'moth': ['#fdffe8', '#e2fbb0', '#aeea84', '#6cc474', '#3c8c68', '#265a50'],
 'petal': ['#ffffff', '#f4ecf4', '#d8c8de', '#b09cbe', '#80709a', '#544a70'], 'linen': ['#eee6d2', '#cec4b0', '#a69c90', '#7c7474', '#58525a', '#3c3844'],
 'ruby': ['#ffd2c0', '#f87a6a', '#d03c4c', '#96223e', '#5e1834', '#2a1626'], 'azure': ['#d8f4ff', '#86ccfa', '#3e8ee0', '#2a5cb0', '#223a78', '#181e40'],
 'amber': ['#fffade', '#ffe28a', '#f4b440', '#c07a2c', '#784628', '#34222a'], 'verd': ['#e4ffd8', '#9ae49a', '#48b478', '#2c7e66', '#205050', '#162830'],
 'violet': ['#fae0ff', '#d29cf4', '#9c60d4', '#6a3ea0', '#42286c', '#20183a'], 'clear': ['#ffffff', '#eef8f6', '#cce2e6', '#9cbac8', '#6a86a0', '#34425c'],
 'lead': ['#a4a8b4', '#787c8c', '#545868', '#3c3e50', '#2a2a3a', '#1c1c28']})
H.GLOW |= {'lamp', 'moth'}
def path(mat, pts, r0, r1, o=None):
    """a limb, a horn, a withy: through its points, thinning as it goes"""
    n = len(pts) - 1; return [(mat, cap(pts[i], pts[i + 1], r0 + (r1 - r0)*i/n, r0 + (r1 - r0)*(i + 1)/n), o or {}) for i in range(n)]
def curl(c, R, s, turns=1.15, r=2.6, out=.5, n=11, shut=.42):
    """a ram's horn: out from the temple, back, down and round, drawing in as it goes"""
    pts = []
    for i in range(n + 1):
        u = i/n; an = 2.2 - u*turns*2*np.pi; q = R*(1 - shut*u); pts.append((c[0] + s*(u*R*out), c[1] + np.sin(an)*q, c[2] + np.cos(an)*q*.95))
    return path('horn', pts, r, r*.3, {'tex': lambda p: .2*np.sin((p[..., 1] - p[..., 2])*2.1), 'rough': .06})
def tufts(c, r, n, mat='fleece', k=3.2, seed=1):
    """locks over a rounded body, thick and uneven"""
    g = np.random.default_rng(seed); out = []
    for i in range(n):
        y = 1 - 2*(i + .5)/n; a = i*2.39996 + g.random()*.5; q = (1 - y*y)**.5; d = np.array([np.cos(a)*q, y, np.sin(a)*q]); out.append((mat, ell(np.array(c) + d*np.array(r), (k*(.8 + g.random()*.5), k*(.8 + g.random()*.4), k*(.8 + g.random()*.5))), {'rough': .2, 'k': .9}))
    return out
def disc(c, R, h, a=(0, 0, 0)):
    c, M = np.array(c, float), rot(*a)
    def f(p): q = (p - c) @ M; return np.maximum(np.hypot(q[..., 0], q[..., 1]) - R, np.abs(q[..., 2]) - h)
    return f
def cell(p, cx, k, w):
    """which pane of a leaded lattice a point is in, and how near the lead: long diamonds, round the body and up it"""
    an = np.arctan2(p[..., 2], p[..., 0] - cx)/(2*np.pi)*w; y = p[..., 1]/k; a, b = an + y + .06*np.sin(y*5), an - y; ia, ib = np.floor(a), np.floor(b)
    return ia*3 + ib*5, np.minimum(.5 - np.abs(a - ia - .5), .5 - np.abs(b - ib - .5))
def came(cx, k, w, dep=.62): return lambda p: (lambda c, e: -dep*(e < .085) + .12*np.sin(c*1.7))(*cell(p, cx, k, w))
def panes(mats, f, cx, k, w, lit=.3, dep=.62):
    """one body in several glasses, a colour a pane as the glazier had them"""
    def one(i):
        def g(p): c, _ = cell(p, cx, k, w); h = (np.abs(np.sin(c*12.9)*437.5) % 1*10).astype(int); q = np.where(h < 6, 0, np.where(h < 8, 1, 2)) % len(mats); return f(p) + np.where(q == i, 0, .04)
        return g
    return [(m, one(i), {'lit': lit, 'tex': came(cx, k, w, dep)}) for i, m in enumerate(mats)]
def twist(k=1.5, a=.26): return {'tex': lambda p: a*np.sin(p[..., 1]*k + np.arctan2(p[..., 2], p[..., 0])*2 + p[..., 0]*1.3), 'rough': .1}
def bundle(pts, r0, r1, n=4, mat='withy', seed=1):
    """a limb of rods laid together and wound"""
    pts = np.array(pts, float); m = len(pts) - 1; P = []; T = np.linspace(0, m, m*3 + 1); C = np.array([pts[min(int(t), m - 1)] + (pts[min(int(t), m - 1) + 1] - pts[min(int(t), m - 1)])*(t - min(int(t), m - 1)) for t in T])
    for q in range(n):
        a = q*2*np.pi/n + seed; P += path(mat if q % 3 else 'bark', [C[i] + np.array([np.cos(a + i*.75), 0, np.sin(a + i*.75)])*(r0 + (r1 - r0)*i/(len(C) - 1))*.72 for i in range(len(C))], r0*.52, r1*.5)
    return P
P0 = lambda p: 0*p[..., 0]
def folded():
    """one of those shut in with the flock that winter: sewn into its fleece, horns grown in, a wether's bell at the throat"""
    P = [('wool', cap((-4, 24, 0), (-6.4, 13, 3), 3.4, 2.7), {}), ('pale', cap((-6.4, 13, 3), (-6, 4, -1), 2.4, 1.9), {}), ('wool', cap((4, 24, 0), (6.6, 13, 4.4), 3.4, 2.7), {}), ('pale', cap((6.6, 13, 4.4), (7, 4, 1), 2.4, 1.9), {}),
      ('horn', ell((-6, 2.2, .8), (2.7, 2.3, 3.8)), {}), ('horn', ell((7, 2.2, 2.8), (2.7, 2.3, 3.8)), {}), ('linen', ring((-6.3, 9.6, 1.2), 2.4, .9), {}), ('linen', ring((6.8, 10.4, 3.2), 2.4, .9), {}),
      ('dag', cone(12, 28, 10.4, 8.4, 0, 0, .82, 1.4, 7, 1.8), {'rough': .4, 'k': .5}), ('fleece', ell((0, 34, -1.6), (9.4, 10, 8.4)), {'rough': .4, 'k': .6})]
    P += tufts((0, 35, -2), (9.6, 9.4, 8.4), 34, k=3.3, seed=3) + tufts((0, 25, -.6), (9.8, 3, 8), 13, 'dag', 2.9, 5)
    P += path('linen', [(-7, 40, 6.6), (-1, 34.6, 9.8), (6, 29, 7.6)], .8, .8) + [('linen', cap((x - 1.3, y + 1.9, z), (x + 1.3, y - 1.9, z), .55), {}) for x, y, z in ((-5, 38.4, 9), (-1.6, 35.2, 10.6), (2.2, 32, 10.2))]
    P += [('pale', cap((0, 42, 4), (0, 47, 7), 3.2), {}), ('pale', ell((0, 49, 8.6), (4.2, 5, 4.8)), {}), ('pale', cap((0, 47.6, 11), (0, 44.6, 13.4), 2.7, 2.1), {}), ('dag', ell((0, 44.2, 14.8), (1.5, .8, .8)), {}), ('dag', ell((-1.7, 49.4, 12.2), (1.3, 1.2, 1)), {}), ('dag', ell((1.7, 49.4, 12.2), (1.3, 1.2, 1)), {}),
      ('lamp', ell((-1.7, 49.4, 13), (.8, .7, .7)), {}), ('lamp', ell((1.7, 49.4, 13), (.8, .7, .7)), {}), ('dag', cap((-4, 48.6, 7), (-8.6, 45.8, 7), 1.7, .8), {}), ('dag', cap((4, 48.6, 7), (8.6, 45.8, 7), 1.7, .8), {})]
    P += tufts((0, 52.4, 6.2), (3.6, 2.4, 4), 9, k=2.3, seed=8) + curl((-5, 50, 5), 5.4, -1, 1.2, 2.5, .72) + curl((5, 50, 5), 5.4, 1, 1.2, 2.5, .72)
    P += [('linen', ring((0, 41.6, 5.8), 4.8, .9, (.6, 0, 0)), {}), ('brass', cone(33.4, 39.4, 3.2, 1.6, 0, 11.6, 1), {}), ('brass', ell((0, 33.2, 11.6), (1.1, 1, 1.1)), {})]
    P += [('wool', cap((-8.6, 38, 0), (-13, 29, 4), 3.4, 2.9), {}), ('pale', cap((-13, 29, 4), (-11.6, 22.6, 11), 2.3, 1.9), {}), ('pale', ell((-11.4, 21.6, 12.6), (2.4, 2.4, 2.4)), {}),
      ('wool', cap((8.6, 38, 0), (13.6, 31, 3), 3.4, 2.9), {}), ('pale', cap((13.6, 31, 3), (16.6, 29.6, 11), 2.3, 1.9), {}), ('pale', ell((17, 29.8, 13), (2.4, 2.6, 2.4)), {})]
    P += tufts((-9.6, 39, -.4), (3.4, 3, 3.6), 9, k=2.6, seed=11) + tufts((9.6, 39, -.4), (3.4, 3, 3.6), 9, k=2.6, seed=12)
    # the shears, as long as an arm
    P += [('rust', ring((17, 23.4, 13), 3, 1, (1.5708, 0, 0)), {}), ('rust', cap((15.2, 25.6, 13), (15.6, 34, 13), .9), {}), ('rust', cap((18.8, 25.6, 13), (18.4, 34, 13), .9), {}), ('iron', box((14, 42, 13), (1.5, 9, .7), .3, (0, 0, .2)), {}), ('iron', box((20, 42, 13), (1.5, 9, .7), .3, (0, 0, -.2)), {})]
    P += path('linen', [(-11.4, 20.6, 12.6), (-12, 14, 12.4), (-10, 8, 12), (-11.4, 3, 12.8)], .75, .6)
    return P, (0, 46, 16), 12
def shepherd():
    """who counted them in and never let them out: a mantle of every fleece he kept, horns twice round, a crook taller than a door with the lamp on it"""
    P = [('wool', cone(1.6, 50, 16, 9, 0, 1, .82, 1.5, 7, 1.4), {'tex': FOLD(7, .14), 'k': .3}), ('dag', cut(cone(4, 56, 23, 13, 0, -1, .84, 2.6, 9, 2.4), box((0, 20, 24), (7.6, 40, 20))), {'rough': .44, 'k': .42}), ('fleece', cut(cone(24, 62, 19.6, 13, 0, -1, .86, 2, 8, 2.4), box((0, 26, 24), (5.6, 26, 20))), {'rough': .4, 'k': .5}),
      ('fleece', ell((0, 60, -1), (18, 9, 12.6)), {'rough': .4, 'k': .5}), ('linen', cap((0, 40, 9.6), (0, 58, 11), 4.6, 5), {'tex': ROWS(.22, .2)}), ('rust', ring((0, 41, 1), 11.4, 1.3), {}), ('brass', box((0, 41, 12), (2.4, 2, 1), .5), {})]
    P += tufts((0, 60, -1), (18.4, 9, 12.8), 58, k=4.3, seed=21) + tufts((0, 27, -1), (19.6, 3.4, 16.4), 26, k=3.8, seed=22) + tufts((0, 8, -1), (22, 3, 18), 28, 'dag', 3.8, 23)
    # those he keeps nearest: two small horned skulls at the shoulders
    for s in (-1, 1):
        P += [('petal', ell((s*15.4, 64, 9.4), (3.2, 3.8, 3.8)), {}), ('petal', cap((s*15.4, 63, 11.6), (s*15.8, 58.6, 14.4), 2.3, 1.4), {}), ('dag', ell((s*15.4 - 1.5, 64.4, 12.6), (.9, 1, .8)), {}), ('dag', ell((s*15.4 + 1.5, 64.4, 12.6), (.9, 1, .8)), {})]
        P += curl((s*15.4 - 2.8, 65, 9), 3.4, -1, 1, 1.5, .5, 8) + curl((s*15.4 + 2.8, 65, 9), 3.4, 1, 1, 1.5, .5, 8)
    P += [('dag', cap((0, 66, 1), (0, 73, 4), 7.4, 8), {'rough': .3, 'k': .6}), ('dag', cut(ell((0, 76.6, 4), (8.8, 9.8, 9.6)), ell((0, 75, 13), (6, 7.6, 7.6))), {'rough': .3, 'k': .6}), ('pale', ell((0, 75, 6.8), (4.8, 6.4, 4.8)), {'tex': lambda p: -.16 + 0*p[..., 0]}), ('pale', cap((0, 75.6, 11), (0, 72.6, 12.8), 1, 1.5), {}),
      ('lamp', ell((-2.2, 76.8, 11), (1.3, 1, 1)), {}), ('lamp', ell((2.2, 76.8, 11), (1.3, 1, 1)), {})]
    P += [('hair', cap((x, 70.6, 10), (x*1.5, 70.6 - l, 14.6), 1.9, .6), {'rough': .2}) for x, l in ((-3.6, 8), (-1.7, 13), (.3, 16), (2.2, 12), (3.9, 8))]
    P += curl((-8, 78, 1.6), 10.4, -1, 1.7, 4.6, .92, 20, .5) + curl((8, 78, 1.6), 10.4, 1, 1.7, 4.6, .92, 20, .5)
    P += [('wool', cap((-17, 58, 1), (-23, 45, 6), 5.4, 4.8), {}), ('wool', cap((-23, 45, 6), (-18, 38, 16), 4.8, 5.4), {}), ('pale', ell((-16.6, 37.4, 18.6), (3.2, 3, 3.2)), {}), ('wool', cap((17, 58, 1), (24, 48, 6), 5.4, 4.8), {}), ('wool', cap((24, 48, 6), (25, 46, 15), 4.8, 5.4), {}), ('pale', ell((25.4, 46, 18), (3.2, 3.6, 3.2)), {})]
    P += [('pale', cap((-16.6, 37, 19), (-16.6 + d, 32, 22.6), 1.05, .6), {}) for d in (-2.4, 0, 2.4)]
    # the crook, its lamp, and the bells of those already in
    P += path('withy', [(25, 2, 18.4), (25.4, 46, 18), (25.6, 83.6, 7)], 1.7, 1.5) + path('withy', [(25.6 + 5.4*(1 - np.cos(a)), 83.6 + 8.4*np.sin(a), 7) for a in np.linspace(0, 3.6, 10)], 1.6, 1.1)
    P += [('rust', cap((36, 81.6, 7), (36, 77.6, 7), .5), {}), ('rust', cone(75.6, 78.4, 3.6, .8, 36, 7, 1), {}), ('lamp', cap((36, 72, 7), (36, 74.4, 7), 2.5), {}), ('rust', cone(68.2, 69.8, 3.2, 3.2, 36, 7, 1), {})] + [('rust', cap((36 + a, 69.6, 7 + b), (36 + a, 75.6, 7 + b), .45), {}) for a, b in ((-3, 0), (3, 0), (0, 3), (0, -3))]
    P += [('brass', cone(y, y + 4.6, 2.3, 1.1, 25.4 + d, 20.6, 1), {}) for y, d in ((62, 2), (56, -1.6), (66.6, -2))]
    return P, (36, 75, 18), 34
def weave(c, rx, rz, y0, y1, bow, n, k, mat='withy', r=.95):
    """a basket's body: hoops one over another and the stakes they go round"""
    P = []; R = lambda y: 1 + bow*(1 - (2*(y - y0)/(y1 - y0) - 1)**2)
    def hoop(y, q):
        def f(p): x, z = (p[..., 0] - c[0])/(rx*q), (p[..., 2] - c[1])/(rz*q); a = np.arctan2(z, x); d = (np.hypot(x, z) - 1 - .1*np.sin(a*k/2 + y*1.7))*min(rx, rz)*q; return np.hypot(d, p[..., 1] - y) - r
        return f
    for y in np.linspace(y0, y1, n): P.append((mat, hoop(y, R(y)), {'rough': .2, 'k': .8}))
    for i in range(k):
        a = i*2*np.pi/k + .2; P += path('bark' if mat == 'withy' else mat, [(c[0] + np.cos(a)*rx*R(y), y, c[1] + np.sin(a)*rz*R(y)) for y in np.linspace(y0 - 1, y1 + 1, 5)], r*.85, r*.85)
    return P
def wicker():
    """woven of willow and left at the wood's edge in place of a child: a light where its heart would be, a bark face cut by somebody who loved it"""
    P = bundle([(-3.4, 24, 0), (-6.8, 14, 3), (-6, 3, .6)], 3, 2.1, 5) + bundle([(3.4, 24, 0), (7, 14, 4.4), (7, 3, 2.4)], 3, 2.1, 5, seed=2)
    for x, z in ((-6, .8), (7, 2.6)): P += [('bark', cap((x, 2, z), (x + d, 1, z + 5), 1.2, .5), {}) for d in (-3, 0, 3)]
    P += [('moth', ell((0, 32.6, 0), (5, 6.4, 4.4)), {}), ('moss', ell((0, 23, 0), (6, 2.8, 5)), {'rough': .4, 'k': .9})] + weave((0, 0), 6, 5.2, 24, 41, .4, 6, 8)
    P += [('moss', ell((-6.8, 41.6, -.6), (5.4, 3, 5)), {'rough': .45, 'k': .9}), ('moss', ell((6.8, 41.6, -.6), (5.4, 3, 5)), {'rough': .45, 'k': .9}), ('moss', cap((-7, 41, 4), (-7.6, 34.6, 6.4), 1.7, .5), {'rough': .4}), ('moss', cap((7.4, 41, 4), (8.4, 36, 6), 1.5, .5), {'rough': .4}),
      ('withy', cap((0, 41, 0), (0, 46, 1.6), 2.2), {}), ('withy', ell((0, 50.4, 1), (5.6, 6.2, 5.4)), {'tex': lambda p: .2*np.sin(p[..., 1]*2.6 + p[..., 0]*1.1), 'rough': .1}), ('linen', cut(ell((0, 50, 3.4), (4.6, 5.8, 4.2)), box((0, 50, -2), (9, 9, 4.6))), {'tex': ROWS(.3, .08)}),
      ('bark', ell((-1.8, 51, 7), (1.9, 2.1, 1.1)), {}), ('bark', ell((1.8, 51, 7), (1.9, 2.1, 1.1)), {}), ('moth', ell((-1.8, 51, 7.7), (1.1, 1.2, 1)), {}), ('moth', ell((1.8, 51, 7.7), (1.1, 1.2, 1)), {}), ('bark', cap((-1.6, 47, 7), (1.6, 47, 7), .5), {})]
    for x, l, b in ((-4.4, 8, -4), (-2.2, 10, -1.6), (.2, 8, .6), (2.4, 11, 2), (4.6, 7, 4.4)): P += path('bark', [(x, 54.6, 0), (x + b*.5, 54.6 + l*.6, -.6), (x + b, 54.6 + l, -.4)], .95, .35)
    P += [('moss', ring((0, 54.4, .8), 4.7, 1.4, (.14, 0, 0)), {'rough': .5, 'k': 1.1}), ('petal', ell((-3.6, 55.2, 4), (1.5, 1.2, 1.2)), {}), ('petal', ell((3.2, 55.6, 4.2), (1.2, 1, 1)), {})]
    P += bundle([(-8.6, 42, 0), (-15, 33, 2.6), (-12.8, 24, 10)], 2.9, 1.9, 5, seed=3) + bundle([(8.6, 42, 0), (15.6, 34, 2), (15, 33, 11)], 2.9, 1.9, 5, seed=4)
    P += [('bark', cap((-12.6, 24, 9.6), (-12.6 + d, 17.6 + abs(d)*.4, 13), 1, .3), {}) for d in (-3.4, -1.2, 1.2, 3.4)] + [('bark', cap((15, 33, 11), (15 + d, 35.4 - abs(d)*.6, 18), 1, .3), {}) for d in (-3.4, -1.2, 1.2, 3.4)]
    return P, (0, 33, 3), 17
def foster():
    """the wood's own mother to them: a hooped skirt with moths alight in it, arms too long for a house, the cradle still empty on her hand"""
    P = [('moth', ell((0, 24, 0), (9, 12, 8)), {})] + weave((0, 0), 17.4, 15, 3, 45, .1, 9, 14, r=1.25)
    P = [q if q[0] == 'moth' else (q[0], (lambda f: lambda p: f(np.stack([p[..., 0]*(1 + np.clip((p[..., 1] - 6)/40, 0, 1)*.9), p[..., 1], p[..., 2]*(1 + np.clip((p[..., 1] - 6)/40, 0, 1)*.9)], -1))*.62)(q[1]), q[2]) for q in P]
    P += [('moss', cut(cone(6, 48, 21, 9.6, 0, -2, .84, 2.4, 8, 3.4), box((0, 20, 20), (17, 60, 18.6))), {'rough': .4, 'k': .5}), ('bark', cap((0, 44, 0), (0, 60, 0), 6.6, 7.8), {'tex': ROWS(.26, .2)}), ('linen', cone(42, 60, 8.6, 7.2, 0, .6, .84, .5, 7), {'tex': FOLD(9, .12)}), ('withy', ring((0, 46, .4), 8.8, 1.4), {})]
    P += [('moss', ell((0, 62.6, -.6), (14, 5.4, 9)), {'rough': .5, 'k': .6})] + [('moss', cap((x, 61, z), (x*1.05, 61 - l, z + 1), 2.1, .4), {'rough': .4}) for x, z, l in ((-12, 4, 12), (-8.4, 7, 9), (-4.4, 8.4, 13), (4, 8.6, 10), (8, 7, 14), (12.4, 3, 10))]
    P += [('petal', ell((x, y, z), (2, 1.5, 1.7)), {}) for x, y, z in ((-9.6, 65.6, 5), (-5.4, 65, 7.6), (6.4, 65.4, 7), (10.6, 65, 4.6), (0, 64, 8.6))]
    P += path('withy', [(0, 62, 0), (0, 70, 2)], 2.8, 2.5) + [('linen', ell((0, 77, 3.8), (4.7, 7, 4.6)), {'tex': ROWS(.2, .07)}), ('bark', ell((-2, 78.4, 7.4), (1.4, 1.8, 1.1)), {}), ('bark', ell((2, 78.4, 7.4), (1.4, 1.8, 1.1)), {}), ('moth', ell((-2, 78.2, 8.2), (.85, 1.1, .8)), {}), ('moth', ell((2, 78.2, 8.2), (.85, 1.1, .8)), {}), ('bark', cap((-1.2, 73.2, 7.7), (1.2, 73.2, 7.7), .5), {}),
      ('withy', cut(ell((0, 78, .4), (8.4, 10.4, 9)), box((0, 76, 12), (6, 9.6, 8), 3)), {'tex': lambda p: .2*np.sin(p[..., 1]*2.2 + np.arctan2(p[..., 2], p[..., 0])*5), 'rough': .1}), ('petal', cut(ring((0, 78, 5), 7.6, 1.4, (1.5708, 0, 0)), box((0, 66, 5), (12, 5, 8))), {})]
    for s in (-1, 1):      # the crown: two boughs still in flower
        P += path('bark', [(s*5, 85, -1), (s*10, 92, -3), (s*12, 99, -2), (s*17, 103, -1)], 1.8, .6) + path('bark', [(s*10, 92, -3), (s*16.6, 94, -1), (s*20, 97.6, 0)], 1.2, .4) + path('bark', [(s*11.8, 98, -2), (s*8.6, 104, -1)], .9, .4)
        P += [('petal', ell((s*x, y, z), (1.9, 1.5, 1.6)), {}) for x, y, z in ((17, 103, 0), (20, 97.6, 1), (8.6, 104, 0), (13.6, 93.4, 0))]
    P += bundle([(-11, 63, 0), (-25, 50, 4), (-25, 32, 13)], 3.9, 2.5, 6) + bundle([(11, 63, 0), (26, 56, 4), (28, 60, 16)], 3.9, 2.5, 6, seed=2)
    P += [('bark', cap((28, 60, 16.6), (28 + d, 66 - abs(d)*.7, 23), 1.2, .35), {}) for d in (-4, -1.4, 1.4, 4)] + [('bark', cap((-25, 32, 13.4), (-25 + d, 28, 15), 1.2, .8), {}) for d in (-2.6, 0, 2.6)]
    # the cradle, its hood towards her, a blanket nobody has slept in
    cx, cz = -25, 16; P += path('withy', [(cx - 8, 15, cz), (cx - 4, 26, cz), (cx, 28.6, cz), (cx + 4, 26, cz), (cx + 8, 15, cz)], 1, 1) + [('withy', cut(ell((cx, 14.6, cz), (10, 8, 6.6)), box((cx, 24, cz), (14, 9, 10))), {'tex': lambda p: .24*np.sin(p[..., 1]*3) + .1*np.sin(p[..., 0]*2.4), 'rough': .08}), ('linen', ell((cx, 14.8, cz), (8.4, 1.9, 5.2)), {}), ('petal', ell((cx + 4, 16.4, cz), (3, 1.6, 3.4)), {}),
      ('withy', cut(ell((cx + 5.6, 17, cz), (5.6, 7, 6.6)), box((cx - 1, 17, cz), (5, 9, 5))), {'tex': lambda p: .24*np.sin(p[..., 1]*3), 'rough': .08}), ('moss', ring((cx, 15.2, cz), 9, .9), {'rough': .4}), ('bark', cap((cx - 6, 6.6, cz - 5), (cx - 6, 6.6, cz + 5), 1), {}), ('bark', cap((cx + 6, 6.6, cz - 5), (cx + 6, 6.6, cz + 5), 1), {})]
    return P, (0, 24, 3), 30
def rose(c, R, a, mats, n=8):
    """a round window: its rim, an eye, and petals of glass in their lead"""
    M = rot(*a); at = lambda x, y, z=0: np.array(c) + M @ np.array([x, y, z]); P = [('lead', cut(disc(c, R + 1.3, 1, a), disc(c, R - .3, 3, a)), {}), (mats[0], disc(c, R, .55, a), {'lit': .3, 'tex': P0}), (mats[2], disc(c, R*.24, 1, a), {'lit': .5, 'tex': P0})]
    P.append(('lead', cut(disc(c, R*.24 + 1, .9, a), disc(c, R*.24, 3, a)), {}))
    for i in range(n):
        t = i*2*np.pi/n; u = np.array([np.cos(t), np.sin(t)]); q = R*.64; P += [(mats[1], ell(at(*(u*q), 0), (R*.17, R*.17, 1.3)) if a == (0, 0, 0) else ell(at(*(u*q), 0), (R*.2, R*.2, R*.12)), {'lit': .44, 'tex': P0}), ('lead', cap(at(*(rot(0, 0, np.pi/n)[:2, :2] @ u*R*.28), .4), at(*(rot(0, 0, np.pi/n)[:2, :2] @ u*R), .4), .8), {})]
    return P
def donor():
    """one who paid to be in the window for good: leaded glass from hem to crown, still holding out what was given"""
    P = panes(('azure', 'verd', 'clear'), cone(1, 31, 11.4, 6.4, 0, 0, .8, .8, 6), 0, 9, 7) + panes(('ruby', 'violet', 'ruby'), cut(cone(4, 42, 12.6, 7.4, 0, -1.2, .84, .6, 6, .6), box((0, 20, 14), (6.2, 40, 12.6))), 0, 12, 6)
    P += [('lead', ring((0, 1.6, 0), 11.6, 1), {}), ('lead', ring((0, 30.6, .2), 7, 1.1), {}),
      ('azure', cap((0, 31, 0), (0, 41, 0), 6.2, 7.2), {'lit': .3, 'tex': came(0, 9.52, 4)}), ('amber', box((0, 22, 8.4), (1.7, 9, .8), .3, (-.12, 0, 0)), {'lit': .4, 'tex': ROWS(.24, .5)}), ('amber', ell((0, 42.4, 0), (9, 3, 6.8)), {'lit': .36, 'tex': came(0, 15.3, 6)}), ('lead', ring((0, 40.6, .4), 8.2, .8), {}),
      ('clear', cap((0, 43, .6), (0, 47, 1), 2.4), {'lit': .3, 'tex': P0}), ('clear', ell((0, 50.6, 1.6), (4.2, 5.4, 4.2)), {'lit': .34, 'tex': P0}), ('amber', ell((0, 53.4, -.6), (5, 4.4, 4.9)), {'lit': .3, 'tex': came(0, 6.8, 4)}), ('lead', cap((0, 53, 5.5), (0, 48.4, 5.9), .55), {}), ('lead', cap((-2.8, 51.6, 5), (-1, 51.4, 5.9), .75), {}), ('lead', cap((2.8, 51.6, 5), (1, 51.4, 5.9), .75), {}), ('lead', cap((-1.2, 47.6, 5.4), (1.2, 47.6, 5.4), .45), {})]
    P += rose((0, 51.6, -3.4), 10, (0, 0, 0), ('azure', 'amber', 'clear'), 8)
    P += [('ruby', cap((-8, 40, 0), (-11.6, 32, 4), 3.4, 3.4), {'lit': .3, 'tex': came(-10, 8.5, 3)}), ('ruby', cap((-11.6, 32, 4), (-7, 31, 11), 3.4, 3.8), {'lit': .34, 'tex': came(-9, 8.5, 3)}), ('clear', ell((-5.6, 31, 13), (2.4, 1.6, 2.6)), {'lit': .34, 'tex': P0}), ('ruby', cap((8, 40, 0), (13, 33, 3), 3.4, 3.4), {'lit': .3, 'tex': came(10, 8.5, 3)}), ('ruby', cap((13, 33, 3), (14, 33, 11), 3.4, 3.8), {'lit': .34, 'tex': came(13, 8.5, 3)}), ('clear', ell((14.2, 33.2, 13.4), (2.3, 2.5, 2.3)), {'lit': .34, 'tex': P0})]
    # what was given, small enough to hold; and a splinter of the same window to keep it with
    P += [('clear', box((-5, 35.6, 14), (3.4, 3, 2.4), .3), {'lit': .36, 'tex': ROWS(.4, .3)}), ('verd', cone(38.4, 43.4, 4.4, .4, -5, 14, .72), {'lit': .4, 'tex': P0}), ('lead', box((-5, 32.6, 14), (4.2, .7, 3), .3), {}), ('lead', cap((-5, 43, 14), (-5, 46.4, 14), .5), {})]
    P += [('lead', cap((14.2, 29, 13.4), (14.2, 38, 13.4), 1.1), {}), ('lead', cap((11.4, 37, 13.4), (17, 37, 13.4), .9), {}), ('violet', box((14.2, 46.6, 13.4), (1.9, 9, .8), .3), {'lit': .42, 'tex': ROWS(.18, .5)}), ('clear', cap((14.2, 55, 13.4), (14.2, 60, 13.4), 1.5, .2), {'lit': .5, 'tex': P0})]
    return P, (0, 51, 6), 14
def patron():
    """the last name on the list: a robe of every colour they could buy, a rose window for a crown, and a clear pane where nobody was left to paint the face"""
    P = panes(('violet', 'ruby', 'violet'), cone(1.4, 50, 21, 9.4, 0, 0, .8, 1.4, 7), 0, 12, 9, .28) + panes(('azure', 'verd', 'clear'), cut(cone(3, 62, 24, 12.6, 0, -2, .84, 1.6, 8, 1), box((0, 30, 24), (9.4, 60, 22))), 0, 15, 9)
    P += [('lead', ring((0, 2, 0), 21.4, 1.5), {}), ('lead', ring((0, 49, .2), 10, 1.5), {}),
      ('violet', cap((0, 49, 0), (0, 61, 0), 9.4, 11), {'lit': .28, 'tex': came(0, 11.9, 6)}), ('amber', box((0, 29, 15), (3, 19, 1), .4, (-.2, 0, 0)), {'lit': .42, 'tex': ROWS(.14, .5)}), ('amber', ell((0, 63.4, -.4), (15, 5, 10.4)), {'lit': .36, 'tex': came(0, 20.4, 9)}), ('lead', ring((0, 60, .6), 4.6, 1.2), {})]
    P += [('ruby', ell((0, 36 - i*10.6 + 6, 14 + i*2.1), (2.5, 3.4, 1.6)), {'lit': .46, 'tex': P0}) for i in range(3)] + [('ruby', ell((x, 63.6, 9.6 - abs(x)*.2), (1.9, 1.9, 1.5)), {'lit': .5, 'tex': P0}) for x in (-9, 9)]
    P += rose((0, 79, -5.4), 21, (0, 0, 0), ('azure', 'ruby', 'amber'), 12) + [('amber', ell((np.cos(t)*18.2, 79 + np.sin(t)*18.2, -4.6), (1.8, 1.8, 1)), {'lit': .5, 'tex': P0}) for t in np.arange(12)*np.pi/6 + np.pi/12] + [('verd', ell((np.cos(t)*7.6, 79 + np.sin(t)*7.6, -4.6), (1.7, 1.7, 1)), {'lit': .44, 'tex': P0}) for t in np.arange(12)*np.pi/6]
    P += [('clear', cap((0, 64, 1), (0, 71, 2), 3.6), {'lit': .3, 'tex': P0}), ('clear', ell((0, 78, 2.8), (6, 8, 5.8)), {'lit': .44, 'tex': P0}), ('lead', ring((0, 78, 2.6), 6.9, 1, (1.5708, 0, 0)), {}), ('lead', cap((0, 85, 5), (0, 71.6, 6.6), .5), {}), ('lead', cap((-5, 80.6, 5.4), (5, 77, 6.6), .5), {})]
    P += [('lead', ring((0, 85, 2), 6, 1.1, (.12, 0, 0)), {})] + [('amber', cap((x, 85.6, 6 - abs(x)*.6), (x*1.24, 92 - abs(x)*.4, 6 - abs(x)*.6), 1.5, .3), {'lit': .5, 'tex': P0}) for x in (-5, -2.6, 0, 2.6, 5)]
    P += [('azure', cap((-13, 61, 0), (-21, 48, 5), 5.4, 5.6), {'lit': .3, 'tex': came(-17, 11.9, 4)}), ('azure', cap((-21, 48, 5), (-14, 45, 17), 5.4, 6.6), {'lit': .32, 'tex': came(-17, 11.9, 4)}), ('clear', ell((-12, 46, 20), (3.6, 2.2, 3.8)), {'lit': .36, 'tex': P0}), ('azure', cap((13, 61, 0), (23, 51, 4), 5.4, 5.6), {'lit': .3, 'tex': came(18, 11.9, 4)}), ('azure', cap((23, 51, 4), (27, 51, 15), 5.4, 6.6), {'lit': .32, 'tex': came(25, 11.9, 4)}), ('clear', ell((27.6, 51, 18.4), (3.2, 3.6, 3.2)), {'lit': .36, 'tex': P0})]
    P += [('lead', box((-12, 48.6, 21), (7.6, .9, 5), .4), {}), ('clear', box((-12, 53, 21), (5.8, 3.8, 3.8), .4), {'lit': .36, 'tex': ROWS(.3, .3)}), ('verd', cone(56.6, 63.6, 7.4, .6, -12, 21, .7), {'lit': .42, 'tex': came(-12, 5.78, 5)}), ('ruby', cone(56, 70, 2, .3, -17, 21, 1), {'lit': .4, 'tex': P0}), ('ruby', cone(56, 70, 2, .3, -7, 21, 1), {'lit': .4, 'tex': P0}), ('amber', ell((-12, 53, 24.8), (1.8, 2.4, .8)), {'lit': .6, 'tex': P0})]
    P += [('lead', cap((28, 3, 18.6), (28, 82, 9), 1.7), {}), ('lead', ell((28, 62, 11.4), (2.8, 2, 2.8)), {}), ('ruby', cap((28, 86, 8.8), (28, 92, 8.4), 3.4, 2.4), {'lit': .46, 'tex': came(28, 6.8, 3)}), ('clear', cap((28, 93, 8.4), (28, 100, 7.8), 2.4, .3), {'lit': .56, 'tex': P0}), ('amber', cap((24, 85, 8.8), (20.4, 94, 8.4), 1.9, .3), {'lit': .5, 'tex': P0}), ('amber', cap((32, 85, 8.8), (35.6, 94, 8.4), 1.9, .3), {'lit': .5, 'tex': P0})]
    return P, (0, 79, 8), 30
H.FIGS.clear(); H.FIGS.update({'mt_folded': (folded, 60, 68, 28, 61, (255, 210, 130)), 'mt_wicker': (wicker, 52, 76, 26, 69, (190, 250, 150)), 'mt_donor': (donor, 50, 72, 25, 65, (255, 226, 170)),
  'mg_folded_shepherd': (shepherd, 104, 112, 46, 104, (255, 210, 130)), 'mg_wicker_foster': (foster, 88, 122, 46, 113, (190, 250, 150)), 'mg_donor_patron': (patron, 88, 118, 42, 110, (255, 226, 170))})
if __name__ == '__main__': H.main()
