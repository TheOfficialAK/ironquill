"""python3 tools/art/hard455.py [--look out.png]: the harder dungeons' own figures (src/sim/harddungeons.js): each a solid
modelled in rounded limbs, blocks and sheets, turned to face us or away and lit by the one sun from the upper left, then
taken down to a few hue-shifted tones a material with a coloured outline; so the front and the back are the same body.
Laid in free room on the atlas's second page, nothing already there moved (as setsuits430.py)."""
import json, os, re, sys
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.dirname(os.path.dirname(here))
N = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
# ---- solids: x to the figure's left hand (our right when it faces us), y up from the floor, z towards where it looks; in pixels
def cap(a, b, r0, r1=None):
    a, b = np.array(a, float), np.array(b, float); r1 = r0 if r1 is None else r1; d = b - a; L = d @ d
    def f(p): t = np.clip(((p - a) @ d)/L, 0, 1); return np.linalg.norm(p - a - t[..., None]*d, axis=-1) - (r0 + (r1 - r0)*t)
    return f
def ell(c, r):
    c, r = np.array(c, float), np.array(r, float)
    def f(p): q = p - c; k = np.linalg.norm(q/r, axis=-1); g = np.linalg.norm(q/(r*r), axis=-1); return k*(k - 1)/np.maximum(g, 1e-6)
    return f
def rot(ax, ay, az):
    cx, sx, cy, sy, cz, sz = np.cos(ax), np.sin(ax), np.cos(ay), np.sin(ay), np.cos(az), np.sin(az)
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def box(c, h, r=.6, a=(0, 0, 0)):
    c, h, R = np.array(c, float), np.array(h, float), rot(*a)
    def f(p): q = np.abs((p - c) @ R) - h + r; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
    return f
def cone(y0, y1, r0, r1, cx=0, cz=0, sq=.8, wave=0, k=7, ragged=0):
    """a skirt or coat: rounder or flatter (sq), its cloth in folds, its foot ragged"""
    def f(p):
        t = np.clip((p[..., 1] - y0)/(y1 - y0), 0, 1); x, z = p[..., 0] - cx, (p[..., 2] - cz)/sq; an = np.arctan2(z, x)
        r = r0 + (r1 - r0)*t + wave*(1 - t)*np.sin(an*k + 1.3) ; lo = y0 + ragged*(np.sin(an*k*1.7) + np.sin(an*k*2.9 + 2))
        return np.maximum((np.hypot(x, z) - r)*.7, np.maximum(lo - p[..., 1], p[..., 1] - y1))
    return f
def ring(c, R, r, a=(0, 0, 0)):
    c, M = np.array(c, float), rot(*a)
    def f(p): q = (p - c) @ M; return np.hypot(np.hypot(q[..., 0], q[..., 2]) - R, q[..., 1]) - r
    return f
def cut(f, g): return lambda p: np.maximum(f(p), -g(p))
def noise(p, k):
    q = p*k; i = np.floor(q); u = q - i; u = u*u*(3 - 2*u); o = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                h = np.sin((i[..., 0] + dx)*127.1 + (i[..., 1] + dy)*311.7 + (i[..., 2] + dz)*74.7)*43758.5453; h = h - np.floor(h)
                o = o + h*np.where(dx, u[..., 0], 1 - u[..., 0])*np.where(dy, u[..., 1], 1 - u[..., 1])*np.where(dz, u[..., 2], 1 - u[..., 2])
    return o
# ---- materials: a ramp lightest first; how rough its face is; a light of its own
RAMPS = {
 'char': ['#a08478', '#7a6058', '#5a4446', '#403038', '#2c222c', '#1e1822'], 'iron': ['#d0ccc8', '#a09ca0', '#767480', '#545464', '#3a3a4a', '#262634'],
 'rust': ['#dca06a', '#b0744a', '#865038', '#5e3630', '#42262a', '#2c1c24'], 'apron': ['#c08a5c', '#966444', '#704634', '#4e3029', '#362226', '#241a20'],
 'coal': ['#fff6c8', '#ffd878', '#ffa440', '#f2682a', '#b83a20', '#6a2424'], 'coat': ['#8a4a42', '#6a3238', '#4e2430', '#381a28', '#281420', '#1a1018'],
 'brass': ['#fff0b0', '#ecc060', '#b8862e', '#805424', '#543426', '#362426'], 'ice': ['#ffffff', '#dcf2fc', '#a8d6ee', '#76acd4', '#4e7eb4', '#365a90'],
 'skin': ['#dce8ee', '#b4c8d6', '#8aa2ba', '#657c9a', '#485a7a', '#32405a'], 'fur': ['#f0ece4', '#ccc6c0', '#a09c9e', '#767482', '#525264', '#383a4c'],
 'robe': ['#8ea2d0', '#6880b4', '#4c6296', '#384a78', '#28365c', '#1c2642'], 'velvet': ['#a888c8', '#8062a8', '#5e4686', '#443266', '#30244c', '#201a36'],
 'gilt': ['#fff4c8', '#ecd084', '#bc9a50', '#846a40', '#574838', '#38323a'], 'paper': ['#fffaea', '#ece2c8', '#c8bca4', '#9a927e', '#6e6a68', '#4c4a54'], 'hair': ['#f4f6fa', '#ccd4e0', '#9ea8bc', '#727c94', '#505a72', '#363e54']}
SS = 2 if '--look' in sys.argv else 3
GLOW = {'coal', 'glim'}; RAMPS['glim'] = ['#ffffff', '#d8fbff', '#98ecfa', '#58c4ea', '#3a8cc8', '#2a5c94']
SUN = N(np.array([-.52, .68, .56])); TILT = .24
FLIP = np.array([-1., 1, 1])
def one(a):
    n, bk = a; f, w, h, ax, ay, col = FIGS[n]; P, at, reach = f()
    if bk: P, at = [(q[0], lambda p, f_=q[1]: f_(p*FLIP), q[2]) for q in P], (-at[0], at[1], at[2])      # (seen from behind what it holds stays on the same side of the screen, as every back is drawn)
    return n + ('_bk' if bk else ''), (draw(P, w, h, np.pi - .42 if bk else .42, ax, ay, (at, reach, col)), ax, ay)
def draw(parts, w, h, yaw, ax, ay, warm=None):
    """parts [(material, solid, options)]; three samples a side each pixel, the material and tone most of them agree on"""
    S = SS; ys, xs = np.mgrid[0:h*S, 0:w*S]; sx = (xs + .5)/S - ax - .5; sy = ay + .5 - (ys + .5)/S
    c, s, ct, st = np.cos(yaw), np.sin(yaw), np.cos(TILT), np.sin(TILT)
    right = np.array([c, 0, -s]); up = np.array([-s*st, ct, -c*st]); to = np.array([s*ct, st, c*ct])      # (the eye's axes in the figure's own space)
    P = sx[..., None]*right + sy[..., None]*up + to*70; sun = SUN[0]*right + SUN[1]*up + SUN[2]*to; F = [q[1] for q in parts]
    def all_(p): return np.stack([f(p) for f in F])
    def march(P0, d0, reach, n, eps):      # only the rays still on their way are asked again
        t = np.zeros(len(P0)); on = np.arange(len(P0)); hit = np.zeros(len(P0), bool)
        for _ in range(n):
            if not len(on): break
            d = all_(P0[on] + t[on, None]*d0).min(0); h_ = d < eps; hit[on[h_]] = True; t[on[~h_]] += np.maximum(d[~h_], .06)*.85; on = on[~h_]; on = on[t[on] < reach]
        return t, hit
    t, hit = march(P.reshape(-1, 3), -to, 130, 90, .06); J = np.nonzero(hit)[0]; p = P.reshape(-1, 3)[J] - t[J, None]*to; m_ = all_(p).argmin(0); e = .22
    n = N(np.stack([all_(p + np.eye(3)[i]*e).min(0) - all_(p - np.eye(3)[i]*e).min(0) for i in range(3)], -1))
    lam = np.clip(n @ sun, 0, 1); sh = np.ones(len(p)); q = p + n*.5; L_ = lam > 0
    for i in range(1, 13): sh[L_] = np.minimum(sh[L_], np.clip(all_(q[L_] + sun*i*1.6).min(0)*1.6 + .35, 0, 1))
    ao = np.clip(.45 + all_(p + n*2.4).min(0)/2.4*.55, 0, 1); sky = .5 + .5*(n @ up)
    v = .16 + .24*sky*ao + .62*lam*sh*(.6 + .4*ao); W_ = np.zeros(len(p))
    if warm is not None:
        L = np.array(warm[0], float) - p; dd = np.linalg.norm(L, axis=-1); W_ = np.clip((n*N(L)).sum(-1), 0, 1)*np.clip(1 - dd/warm[1], 0, 1)
    tn_ = np.zeros(len(p), int); mats = [q[0] for q in parts]
    for i, (mat, f, o) in enumerate(parts):
        k = m_ == i
        if not k.any(): continue
        pk = p[k]; vv = v[k] + (noise(pk, o.get('k', .55)) - .5)*o.get('rough', .12)
        if 'tex' in o: vv = vv + o['tex'](pk)
        if 'lit' in o: vv = o['lit'] + .34*(n[k] @ to) + .24*(v[k] - .5) + o['tex'](pk)      # (coloured glass with a light behind it)
        if mat in GLOW: vv = (.3 if mat == 'coal' else .42) + .46*(n[k] @ to) + (noise(pk, .8) - .5)*.34
        tn_[k] = np.clip(((1 - vv)*6.6 - .5).astype(int), 0, 5)
    def lay(a, z): o = np.full(sx.size, z, a.dtype); o[J] = a; return o.reshape(sx.shape)
    t = t.reshape(sx.shape); hit = hit.reshape(sx.shape); m = lay(m_, 0); tone = lay(tn_, 0); W = lay(W_, 0.)
    names = sorted(set(mats)); mi = np.array([names.index(q) for q in mats])[m]; key = np.where(hit, mi*16 + tone + 8*(W > .3)*(np.array([q not in GLOW for q in names])[mi]), -1)
    out = np.zeros((h, w, 4), np.uint8); dep = np.full((h, w), 999.); par = np.full((h, w), -1); glow = np.zeros((h, w), bool); hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
    for y in range(h):
        for x in range(w):
            K = key[y*S:y*S + S, x*S:x*S + S].ravel(); T = t[y*S:y*S + S, x*S:x*S + S].ravel(); M_ = m[y*S:y*S + S, x*S:x*S + S].ravel(); g = K >= 0
            if g.sum()*2 < S*S: continue
            u, ct_ = np.unique(K[g]//16, return_counts=True); mm = u[ct_.argmax()]; z = g & (K//16 == mm); tn = int(round(np.median(K[z] % 8))); wm = (K[z] % 16 >= 8).mean() > .5
            col = np.array(hx(RAMPS[names[mm]][max(0, tn - (1 if wm else 0))]), float)
            if wm: col = col*.62 + np.array(warm[2], float)*(.5 - tn*.05)
            out[y, x] = (*np.clip(col, 0, 255).astype(int), 255); dep[y, x] = T[z].min(); glow[y, x] = names[mm] in GLOW; par[y, x] = np.bincount(M_[z]).argmax()
    src = out.copy()      # where one part passes well in front of another, the one behind darkens along the edge
    for y in range(h):
        for x in range(w):
            if not src[y, x, 3] or glow[y, x]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                X, Y = x + dx, y + dy
                if 0 <= X < w and 0 <= Y < h and src[Y, X, 3] and par[Y, X] != par[y, x] and dep[y, x] - dep[Y, X] > 2.2 and not glow[Y, X]:
                    out[y, x, :3] = (src[y, x, :3]*np.array([.56, .52, .6])).astype(int); break
    o2 = out.copy()      # the outline: each edge a deep shade of what it wraps
    for y in range(h):
        for x in range(w):
            if out[y, x, 3]: continue
            b = None
            for dx, dy, k in ((0, 1, .5), (1, 0, .44), (-1, 0, .44), (0, -1, .34)):
                X, Y = x + dx, y + dy
                if 0 <= X < w and 0 <= Y < h and out[Y, X, 3] and not glow[Y, X]:
                    c_ = out[Y, X, :3].astype(float); l = c_ @ [.3, .59, .11]
                    if b is None or l < b[0]: b = (l, c_*k)
            if b: o2[y, x] = (*(b[1]*[.62, .58, .62] + [18, 13, 20]).astype(int), 255)
    return Image.fromarray(o2, 'RGBA')
FOLD = lambda k, a=.16, ph=0: lambda p: a*np.sin(np.arctan2(p[..., 2], p[..., 0])*k + ph)
ROWS = lambda k, a=.14: lambda p: -a*(np.abs((p[..., 1]*k) % 1 - .5) > .36)
def chain(a, b, n, r=1.1, sag=2.):
    a, b = np.array(a, float), np.array(b, float); out = []
    for i in range(n):
        u = i/(n - 1); c = a + (b - a)*u; c[1] -= sag*4*u*(1 - u); out.append(('iron', ell(c, (r*(.75 if i % 2 else 1.15), r*1.1, r*(1.15 if i % 2 else .75))), {'rough': .05}))
    return out
def stoked():
    """a levied furnace hand, long dead, with a live coal shut behind the grate in its chest"""
    P = [('apron', cap((-6, 22, 0), (-8, 12, 1.5), 4.4, 3.6), {}), ('apron', cap((-8, 12, 1.5), (-8.5, 4, 0), 3.5, 3), {}), ('apron', cap((6, 22, 0), (8.5, 12, 3), 4.4, 3.6), {}), ('apron', cap((8.5, 12, 3), (9, 4, 1.5), 3.5, 3), {}),
      ('iron', ell((-8.7, 2.4, 2.4), (4, 2.8, 5.4)), {}), ('iron', ell((9.2, 2.4, 4), (4, 2.8, 5.4)), {}), ('rust', ring((-8.2, 7, .5), 3.5, 1), {}), ('rust', ring((8.8, 7, 2), 3.5, 1), {}),
      ('char', cap((0, 23, 0), (0, 36, 1), 8, 10.4), {'k': .4, 'rough': .22}), ('char', ell((0, 40, -1.5), (13, 6.4, 7.6)), {'k': .4, 'rough': .22}),
      ('apron', cut(cone(9, 27, 11.6, 9, 0, 1.2, .82, .9, 6, .8), box((0, 18, -14), (20, 30, 10))), {'rough': .2, 'k': .35}), ('rust', ring((0, 26, .6), 9, 1.5), {}), ('brass', box((0, 26, 9.6), (2.4, 2, .9), .4), {}),
      ('coal', ell((0, 35, 8), (5.2, 5.2, 4)), {}), ('iron', cut(box((0, 35, 9.6), (6.8, 6.8, 1.9), 1.4), box((0, 35, 10), (4.9, 4.9, 9), .4)), {}), ('iron', box((-6.9, 38.6, 10), (1, 1.2, 1.4), .3), {}), ('iron', box((-6.9, 31.4, 10), (1, 1.2, 1.4), .3), {})]
    P += [('iron', box((x, 35, 12), (.62, 5.2, .6), .2), {}) for x in (-3, 0, 3)]
    P += [('rust', ring((0, 45, 1), 6.2, 1.7, (.2, 0, 0)), {}), ('char', ell((0, 50, 3.4), (4.9, 6, 5.2)), {'k': .6, 'rough': .16}), ('char', ell((0, 46.6, 5.6), (3.5, 2.6, 3.4)), {}), ('iron', cut(ell((0, 52.4, 2.8), (5.8, 5.4, 6.1)), box((0, 45.4, 4), (9, 5, 12), .2)), {}),
      ('iron', box((0, 50, 8.6), (.9, 3, .9), .3), {}), ('coal', ell((-2.1, 49.4, 7.9), (1.2, .9, 1)), {}), ('coal', ell((2.1, 49.4, 7.9), (1.2, .9, 1)), {}), ('coal', ell((0, 46.2, 8.5), (1.7, .8, .9)), {})]
    P += [('char', cap((-12, 40, -1), (-17, 30, 1), 4.8, 4), {'rough': .2}), ('apron', cap((-17, 30, 1), (-16, 20, 8), 4.2, 5), {}), ('apron', ell((-15.6, 17, 9.6), (4.6, 4.4, 4.4)), {}), ('rust', ring((-16.6, 26, 3.6), 4.6, 1.1, (.6, 0, .1)), {}),
      ('char', cap((12, 40, -1), (17, 31, 3), 4.8, 4), {'rough': .2}), ('apron', cap((17, 31, 3), (17, 24, 10), 4.2, 5), {}), ('apron', ell((17, 23, 12), (4.4, 4.6, 4.4)), {}), ('rust', ring((17, 27.6, 6.6), 4.6, 1.1, (.9, 0, 0)), {}), ('rust', ell((-12.6, 43.6, -1), (6, 4, 6)), {}), ('rust', ell((12.6, 43.6, -1), (6, 4, 6)), {})]
    P += [('rust', cap((17, 6, 13), (17.6, 47, 11), 1.4), {}), ('iron', box((17.7, 48, 11), (3.6, 4.4, 8), .9, (0, 0, .02)), {}), ('rust', box((17.7, 48, 11), (3.9, 1.3, 8.3), .4), {})]
    P += chain((-5, 44, 6), (-15, 22, 9), 9, 1.3, 1.5)
    return P, (0, 35, 13), 26
def petitioner():
    """one who came to be heard and was never called: court furs, a roll of paper held out, rimed over where they stand"""
    P = [('robe', cone(1.4, 30, 11, 6.6, 0, 0, .84, 1.1, 7, .9), {'tex': FOLD(7, .13), 'k': .4}), ('ice', cone(0, 6.6, 12.8, 9.6, .4, .3, .86, 1.5, 5, .2), {'rough': .3}), ('robe', cap((0, 29, 0), (0, 40, 0), 6.4, 7.6), {}), ('gilt', ring((0, 29.4, .2), 6.7, 1.1), {}),
      ('gilt', box((0, 17, 9.4), (1, 12.6, 1), .3, (-.14, 0, 0)), {}), ('fur', ell((0, 42, .2), (11.4, 4.6, 8.2)), {'rough': .5, 'k': .7}), ('fur', cap((0, 40, 6.4), (0, 33, 7.6), 2.6, 1.7), {'rough': .5, 'k': .7}),
      ('skin', ell((0, 50, 1.8), (4.3, 5.4, 4.6)), {}), ('skin', ell((0, 46.6, 3), (3, 2.8, 3)), {}), ('velvet', ell((0, 54.6, .4), (5.9, 3.2, 5.9)), {}), ('velvet', ell((-2.6, 56.4, -.6), (4.4, 2.4, 4)), {}), ('fur', ring((0, 52.9, .6), 5, 1.4), {'rough': .5, 'k': .8}),
      ('hair', cap((0, 45.4, 5), (.4, 38.6, 8.2), 2.4, .8), {'rough': .25}), ('hair', cap((-4.2, 50, -.6), (-5.2, 42, -.6), 1.9, 1.2), {}), ('hair', cap((4.2, 50, -.6), (5.2, 42, -.6), 1.9, 1.2), {}), ('skin', ell((0, 49.4, 6.6), (.9, 1.6, 1.1)), {}), ('glim', ell((-1.8, 50.4, 6), (.95, .75, .8)), {}), ('glim', ell((1.8, 50.4, 6), (.95, .75, .8)), {})]
    P += [('robe', cap((-8.6, 40, 0), (-12, 31, 4), 4.2, 4.4), {}), ('robe', cap((-12, 31, 4), (-8.6, 30, 11), 4.6, 5), {}), ('fur', ell((-7.6, 30, 12.4), (3.6, 5, 2.6)), {'rough': .5, 'k': .7}), ('skin', cap((-6.6, 30.6, 13), (-4.4, 32, 16), 1.9, 1.5), {}),
      ('robe', cap((8.6, 40, 0), (12.6, 32, 3), 4.2, 4.4), {}), ('robe', cap((12.6, 32, 3), (13, 35, 11), 4.6, 5), {}), ('fur', ell((13.2, 35.4, 12), (3.4, 5, 2.8)), {'rough': .5, 'k': .7}), ('skin', cap((13.4, 36.4, 13), (13.4, 38.6, 15.6), 1.9, 1.6), {}),
      ('paper', cap((-4.6, 26, 16.6), (-3.6, 38.6, 16.4), 1.9), {}), ('paper', box((-4, 24, 16.8), (2.6, 6, .5), .3, (0, .3, .06)), {'tex': ROWS(.55, .22)}), ('gilt', cap((-4.6, 25.4, 16.6), (-4.7, 24.2, 16.6), 2.3), {}),
      ('gilt', cap((13.4, 38, 15.6), (13.4, 41, 15.8), 1.3, 2.6), {}), ('paper', cap((13.4, 41, 15.8), (13.4, 47.6, 15.8), 1.6), {}), ('glim', ell((13.4, 50.4, 15.8), (1.3, 2.6, 1.3)), {}),
      ('ice', ell((-9.6, 44.4, -.6), (5, 2.2, 5.4)), {}), ('ice', ell((9.6, 44.4, -.6), (5, 2.2, 5.4)), {}), ('ice', ell((-1, 57.6, -.2), (4, 1.3, 4)), {})]
    for x, y, z, l in ((-12.6, 28, 5, 6), (-14.6, 30, 2, 4), (12.6, 29, 5, 5), (9, 28, 5.6, 7), (-9, 26, 9, 5), (15, 31, 10, 6), (-6, 6, 8, 5), (6, 5, 8, 4)): P.append(('ice', cap((x, y, z), (x, y - l, z), 1.1, .3), {}))
    return P, (13.4, 48, 16), 17
def overseer():
    """the master of the road down: shut in an iron coat, a furnace door for a face, the tally-boards at the belt and a branding iron taller than a door"""
    P = [('iron', ell((-10, 3, 4), (6.4, 3.6, 8.4)), {}), ('iron', ell((11, 3, 6), (6.4, 3.6, 8.4)), {}), ('coat', cone(2.4, 44, 21, 13, 0, 0, .78, 1.8, 7, 1.4), {'tex': FOLD(7, .12), 'k': .25, 'rough': .16}),
      ('iron', cut(cone(24, 47, 18.6, 14.6, 0, .4, .8, .5, 9, .6), box((0, 30, 20), (3.6, 40, 20))), {'tex': ROWS(.24, .24), 'rough': .1}), ('coat', cap((0, 44, 0), (0, 58, 0), 13.4, 15.6), {'k': .3}), ('iron', cut(ell((0, 54, 1), (16.4, 13, 12.6)), box((0, 40, 0), (30, 8, 30))), {'tex': ROWS(.22, .2), 'rough': .1}),
      ('apron', ring((0, 43, .4), 14.2, 2.2), {}), ('brass', box((0, 43, 12.2), (4, 3.4, 1.4), .6), {}), ('coal', box((0, 43, 13.2), (1.8, 1.4, 1), .4), {}), ('rust', ell((-17.6, 62, -1), (9.4, 6.6, 9.4)), {}), ('rust', ell((17.6, 62, -1), (9.4, 6.6, 9.4)), {}), ('iron', ell((-18.4, 64.6, -1), (7.4, 5.4, 7.6)), {}), ('iron', ell((18.4, 64.6, -1), (7.4, 5.4, 7.6)), {})]
    for s in (-1, 1):
        for i in (0, 1, 2): P.append(('rust', cap((s*(14 + i*4.6), 68.4 - i*1.2, 0), (s*(15 + i*6.2), 74 - i*2.6, 0), 1.6, .4), {}))
    P += [('coat', cone(58, 68, 11, 7.6, 0, 0, .95, .6, 6), {}), ('iron', cap((0, 66, 2), (0, 76, 2), 7.8, 7), {}), ('iron', ell((0, 77, 1.8), (7.2, 5, 7.4)), {}), ('coal', box((0, 71, 8.6), (4.6, 3.6, 2.2), .8), {}), ('rust', cut(box((0, 71, 9.6), (6.2, 5.4, 1.4), 1), box((0, 71, 9), (4.4, 3.4, 9), .4)), {}),
      ('rust', ring((0, 65, 1.6), 8, 1.7), {}), ('rust', cap((-2.6, 80, -2), (-3.4, 90.2, -4), 2.6, 2.4), {}), ('iron', ring((-3.4, 90.2, -4), 2.4, 1), {}), ('coal', ell((-3.4, 90.6, -4), (1.7, .9, 1.7)), {})] + [('rust', box((x, 71, 10.8), (.8, 3.8, .7), .2), {}) for x in (-2.4, 0, 2.4)]
    P += [('coat', cap((-21, 60, 0), (-27, 46, 4), 6.4, 5.8), {}), ('iron', cap((-27, 46, 4), (-24, 34, 12), 5.4, 6.4), {'tex': ROWS(.3, .16)}), ('apron', ell((-23.4, 31, 14), (5.4, 5.2, 5.4)), {}), ('coat', cap((21, 60, 0), (28, 49, 5), 6.4, 5.8), {}), ('iron', cap((28, 49, 5), (26, 44, 15), 5.4, 6.4), {'tex': ROWS(.3, .16)}), ('apron', ell((25.8, 43, 17.4), (5.2, 5.6, 5.2)), {}),
      ('rust', cap((25, 3, 19), (26.6, 80, 16), 1.8), {}), ('iron', ring((26.7, 85, 16), 6, 1.6, (1.5708, 0, 0)), {}), ('coal', box((26.7, 85, 16), (1.2, 5.6, 1.2), .4), {}), ('coal', box((26.7, 85, 16), (5.6, 1.2, 1.2), .4), {}), ('brass', cap((26.3, 74, 16.3), (26.4, 77.6, 16.2), 2.6), {})]
    P += chain((-9, 41, 11), (-23, 31, 18), 9, 1.7, 1) + chain((-23, 29, 17), (-23, 10, 15), 10, 1.8, 0) + [('paper', box((8.6, 33, 13.6), (3.8, 6, .9), .4, (0, -.3, -.1)), {'tex': ROWS(.5, .26)}), ('apron', box((8.4, 33, 12.6), (4.8, 7, .9), .5, (0, -.3, -.1)), {}), ('rust', box((-23, 8, 15), (5, 4.6, 4), .8), {})]
    return P, (0, 71, 14), 34
def usher():
    """the one who says wait: thin as a candle, a tailcoat frozen stiff, a mace of office with a splinter of the deep ice for its head"""
    P = [('velvet', cone(1.6, 46, 15.6, 7.6, 0, -1, .8, 1.5, 9, 1.6), {'tex': FOLD(9, .15), 'k': .3}), ('ice', cone(0, 9, 18.6, 13, 0, -1, .84, 2.2, 7, .3), {'rough': .34}), ('robe', cut(cone(4, 46, 10, 6.6, 0, 3.6, .8, .7, 5, .8), box((0, 20, -20), (30, 40, 20))), {'tex': FOLD(5, .1)}),
      ('velvet', cap((0, 45, 0), (0, 62, 0), 7.4, 9.4), {}), ('gilt', ring((0, 46, .2), 7.9, 1.3), {}), ('hair', cap((0, 63, 6), (0, 52, 9), 3.4, 1.4), {'tex': ROWS(.4, .18)}), ('fur', ell((0, 65, -.6), (13.4, 4.6, 8.4)), {'rough': .5, 'k': .7}), ('ice', ell((-9.6, 68, -1), (6, 2.4, 6)), {}), ('ice', ell((9.6, 68, -1), (6, 2.4, 6)), {})]
    P += [('gilt', ell((x, y, 9 - abs(y - 54)*.05), (1, 1, .8)), {}) for y in (50, 55, 60) for x in (-4.4, 4.4)]
    P += [('skin', cap((0, 66, .6), (0, 72, 1.6), 3), {}), ('skin', ell((0, 77.6, 2.6), (4.8, 7.2, 5.2)), {'tex': lambda p: .17 + 0*p[..., 0]}), ('skin', cap((0, 77.4, 6.8), (0, 75, 8.4), .8, 1.2), {}), ('glim', ell((-2.1, 78.8, 7), (1.3, .95, .9)), {}), ('glim', ell((2.1, 78.8, 7), (1.3, .95, .9)), {}), ('hair', cap((-5.4, 82, -.6), (-7, 70, -2), 2.7, 1.8), {'tex': lambda p: ROWS(.36, .2)(p) - .2}), ('hair', cap((5.4, 82, -.6), (7, 70, -2), 2.7, 1.8), {'tex': lambda p: ROWS(.36, .2)(p) - .2}),
      ('hair', ell((0, 82.4, -.4), (5.6, 4, 5.8)), {}), ('gilt', ring((0, 83.6, .2), 5.2, 1, (.12, 0, 0)), {})]
    for i, (x, l) in enumerate(((-5, 7), (-2.6, 12), (0, 16), (2.6, 12), (5, 7))): P.append(('ice', cap((x, 83.6, 1.6 - abs(x)*.5), (x*1.7, 84 + l, -.6), 1.6, .3), {}))
    P += [('velvet', cap((-10.4, 63, 0), (-16, 48, 2), 4.4, 4), {}), ('velvet', cap((-16, 48, 2), (-13, 41, 13), 4, 5), {}), ('fur', ell((-12.6, 40.6, 14.4), (4, 4.6, 2.6)), {'rough': .5, 'k': .7}), ('skin', cap((-12.4, 40.8, 16), (-12, 42.6, 21), 1.9, 1.6), {}), ('skin', cap((-12.6, 42.6, 21), (-13, 47, 22), .9, .6), {}), ('skin', cap((-11.4, 42.6, 21), (-11, 46.4, 22.4), .9, .6), {}),
      ('velvet', cap((10.4, 63, 0), (20, 54, 2), 4.4, 4), {}), ('velvet', cap((20, 54, 2), (25, 55, 10), 4, 5), {}), ('fur', ell((25.4, 55, 11.4), (4, 4.8, 2.6)), {'rough': .5, 'k': .7}), ('skin', ell((26, 55, 14), (2.6, 3, 2.6)), {}),
      ('gilt', cap((26, 2, 15), (26, 76, 14), 1.5), {}), ('gilt', ell((26, 60, 14.2), (2.4, 1.8, 2.4)), {}), ('gilt', cap((26, 74, 14), (26, 79, 14), 2, 4), {}), ('glim', cap((26, 79, 14), (26, 95, 14), 3.6, .5), {}), ('ice', cap((23.6, 79, 14), (21, 89, 14), 2.2, .4), {}), ('ice', cap((28.4, 79, 14), (31.4, 90, 14), 2.2, .4), {})]
    for x, y, z, l in ((-15, 40, 13, 9), (-17.6, 45, 4, 7), (18, 49, 12, 8), (27, 51, 10, 6), (-8, 62, 7, 5), (9, 62, 7, 6)): P.append(('ice', cap((x, y, z), (x, y - l, z), 1.3, .3), {}))
    return P, (26, 86, 15), 30
WARM, COLD = (255, 140, 60), (150, 220, 255)
FIGS = {'mt_stoked': (stoked, 60, 66, 30, 60, WARM), 'mt_petitioner': (petitioner, 48, 67, 23, 61, COLD), 'mg_stoked_overseer': (overseer, 86, 103, 43, 96, WARM), 'mg_petitioner_usher': (usher, 70, 108, 32, 101, COLD)}
PAGE = ['atlas2.png', 1]      # (the page these figures lie on, and the number their entries carry)
def main():      # (tools/art/downs458.py lays its own figures by it)
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else None; only = [a for a in sys.argv[1:] if a in FIGS]; NEW = {}
    from multiprocessing import Pool
    with Pool(4) as pool: NEW = dict(pool.map(one, [(n, bk) for n in FIGS if not only or n in only for bk in (0, 1)], 1))
    if look:
        K = 5; sh = Image.new('RGB', (sum(i.size[0]*K + 10 for i, *_ in NEW.values()), max(i.size[1] for i, *_ in NEW.values())*K + 10), (74, 82, 72)); x = 5
        for i, *_ in NEW.values(): t = i.resize((i.size[0]*K, i.size[1]*K), 0); sh.paste(t, (x, sh.size[1] - t.size[1]), t); x += t.size[0] + 10
        sh.save(look); sys.exit()
    mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read(); m = re.search(r'export const META = (\{.*?\});\n', text, re.S); META = json.loads(m.group(1)); fp = os.path.join(repo, 'assets', PAGE[0]); P2 = np.array(Image.open(fp).convert('RGBA')) if os.path.exists(fp) else np.zeros((1, 1024, 4), np.uint8)
    for n in FIGS:      # (the back stands on the front's own feet)
        if n in NEW:
            im, ax, ay = NEW[n + '_bk']; dy = NEW[n][0].getbbox()[3] - im.getbbox()[3]; t = Image.new('RGBA', (im.size[0], im.size[1] + 4)); t.paste(im, (0, dy)); NEW[n + '_bk'] = (t, ax, ay)
    for n in NEW:      # (drawn again: the old one's room freed)
        if n in META: v = META.pop(n); P2[v[1]:v[1] + v[3], v[0]:v[0] + v[2]] = 0
    full = np.zeros((P2.shape[0] + 900, P2.shape[1]), bool); full[:P2.shape[0]] = P2[..., 3] > 0
    for v in META.values():
        if len(v) > 6 and v[6] == PAGE[1]: full[v[1]:v[1] + v[3], v[0]:v[0] + v[2]] = True
    out = np.zeros(full.shape + (4,), np.uint8); out[:P2.shape[0]] = P2; full = np.pad(full, 1)
    for n, (im, ax, ay) in sorted(NEW.items(), key=lambda t: (-t[1][0].size[1], t[0])):
        b0, b1 = im.getbbox(), NEW[n[:-3] if n.endswith('_bk') else n + '_bk'][0].getbbox(); bb = (min(b0[0], b1[0]), min(b0[1], b1[1]), max(b0[2], b1[2]), max(b0[3], b1[3])); c = np.array(im.crop(bb)); h, w = c.shape[:2]      # (front and back on one canvas)
        I = np.pad(full.astype(np.int32).cumsum(0).cumsum(1), ((1, 0), (1, 0))); free = (I[h + 2:, w + 2:] - I[:-h - 2, w + 2:] - I[h + 2:, :-w - 2] + I[:-h - 2, :-w - 2]) == 0
        y, x = (int(q) for q in np.unravel_index(np.argmax(free), free.shape)); full[y + 1:y + 1 + h, x + 1:x + 1 + w] = True; out[y:y + h, x:x + w] = c; META[n] = [x, y, w, h, ax - bb[0], ay - bb[1], PAGE[1]]
    foot = max(P2.shape[0], max(v[1] + v[3] for v in META.values() if len(v) > 6 and v[6] == PAGE[1]))
    print(len(NEW), 'laid on', PAGE[0], 'rows', P2.shape[0], '->', foot); Image.fromarray(out[:foot], 'RGBA').save(fp); open(mp, 'w').write(text[:m.start(1)] + json.dumps(META) + text[m.end(1):])
if __name__ == '__main__': main()
