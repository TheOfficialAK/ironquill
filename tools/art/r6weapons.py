# R6 U3 (iq-m5-346): the southern weapon bases drawn again part by part, after the user's sheet south_15 (sword, axe,
# mace, bow, staff, dagger by rarity; ancestral in gold, never teal, the user's note): a blade with its lit edge, fuller
# and shaded edge tapering to its point, a ricasso, a guard with quillons, a wrapped grip and a pommel; axe heads with
# a bright bit, a cheek and langets on a grained haft; flanged, spiked, hammer and pick heads; bows with lit bellies,
# horn nocks, a bound grip and the string; staves gnarled, banded and crowned; gems and runes by rarity, more by band.
# Every hand sprite keeps today's name and today's hand point (the fist at figure (21.5, 20.5), the figure's anchor
# (13, 34)), so the rig and gearLayers pick them as before. Icons (16 x 16) and floor sprites from the same shapes.
# Usage: python3 tools/art/r6weapons.py <repo> <outdir> [--sheet <png>]    (lay in: tools/art/r6lay.py <repo> <outdir>)
import sys, os, re, json, math, colorsys
from PIL import Image
repo, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
SHEET = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
META = json.loads(re.match(r'export const META = (\{.*?\});\n', open(repo + '/src/gfx/atlas-meta.js').read(), re.S).group(1))

def H(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def Hs(*a): return [H(x) for x in a]
RAR = ['com', 'unc', 'rar', 'epi', 'leg', 'anc']
STEEL = {'com': Hs('#cdc6ba', '#9e978c', '#6d685f', '#45413c'), 'unc': Hs('#eef1f5', '#b8c0ca', '#7f8896', '#4f5664'),
         'rar': Hs('#ffffff', '#cfe2f8', '#86a2cc', '#4c6490'), 'epi': Hs('#ffffff', '#e6e9f3', '#a8b0c6', '#626a86'),
         'leg': Hs('#fffcf4', '#e6e6ea', '#aaa8b2', '#62606e'), 'anc': Hs('#fff3c0', '#f2cf6a', '#c39234', '#7a5418')}
FIT = {'com': Hs('#aaa498', '#7a756c', '#4e4a45'), 'unc': Hs('#c8d0da', '#8a929e', '#59606c'), 'rar': Hs('#f4f8ff', '#bcc6d8', '#7e88a0'),
       'epi': Hs('#fff4b0', '#f2c64c', '#b88418'), 'leg': Hs('#fff6c0', '#f6c040', '#c0801a'), 'anc': Hs('#fff4c8', '#eab434', '#a86c14')}
WRAP = {'com': Hs('#7a5a3e', '#523a26'), 'unc': Hs('#a06a40', '#683e22'), 'rar': Hs('#5274c0', '#2c447a'), 'epi': Hs('#9a46c0', '#58206e'),
        'leg': Hs('#c8482c', '#76221a'), 'anc': Hs('#9a2434', '#561220')}
WOOD = {'com': Hs('#a07e56', '#76593a', '#4e3a26'), 'unc': Hs('#b88a5c', '#8c643e', '#604228'), 'rar': Hs('#8a7c96', '#5e5270', '#3a3246'),
        'epi': Hs('#ecdcbc', '#c4a87e', '#8c7050'), 'leg': Hs('#a46c3c', '#744826', '#4a2a1a'), 'anc': Hs('#6a4430', '#46281c', '#2c1810')}
GEM = {'com': None, 'unc': None, 'rar': Hs('#d6f2ff', '#3a8ae0'), 'epi': Hs('#f8deff', '#a850e8'), 'leg': Hs('#ffd8a8', '#ff5a2a'), 'anc': Hs('#fff4c8', '#ff9a2a')}
RUNE = {'com': None, 'unc': None, 'rar': None, 'epi': H('#e6b0ff'), 'leg': H('#ffb060'), 'anc': H('#fff6b8')}
RUST = H('#9a5a32')
STRING = {'com': H('#d8ccb0'), 'unc': H('#e8e2d0'), 'rar': H('#f2f6ff'), 'epi': H('#f6e8ff'), 'leg': H('#fff0c0'), 'anc': H('#fff4d0')}

# ------------------------------------------------------------------ the canvas: figure coordinates, a margin round them
OX, OY, CW, CH = 10, 6, 46, 52
class Cv:
    def __init__(s): s.px = {}; s.keep = set()
    def p(s, x, y, c, keep=False):
        x, y = int(math.floor(x)), int(math.floor(y))
        if 0 <= x + OX < CW and 0 <= y + OY < CH:
            s.px[(x, y)] = c
            if keep: s.keep.add((x, y))
class Frame:
    """a weapon's own axes on the screen: u along it from the fist towards its tip, v across it (positive to the right),
    turned by `a` degrees clockwise from straight up, about the fist at (hx, hy); k shortens it (the icons)"""
    def __init__(s, hx, hy, a, k=1., kv=1.):
        s.hx, s.hy, s.k, s.kv = hx, hy, k, kv; r = math.radians(a); s.d = (math.sin(r), -math.cos(r)); s.n = (math.cos(r), math.sin(r))
    def uv(s, x, y):
        dx, dy = x + .5 - s.hx, y + .5 - s.hy; return ((dx*s.d[0] + dy*s.d[1])/s.k, (dx*s.n[0] + dy*s.n[1])/s.kv)
    def xy(s, u, v): u *= s.k; v *= s.kv; return (s.hx + u*s.d[0] + v*s.n[0] - .5, s.hy + u*s.d[1] + v*s.n[1] - .5)
def cells(F, test, box=(-24, 24, -40, 40)):
    out = []
    for y in range(-OY, CH - OY):
        for x in range(-OX, CW - OX):
            u, v = F.uv(x, y)
            if box[0] <= v <= box[1] and box[2] <= u <= box[3] and test(u, v): out.append((x, y))
    return out
def band(cv, pts, R, cut=(.3, .72)):
    """a mass lit from the upper left: each row's left lit, its right shaded, a top edge catching the light"""
    P = set(pts); rows = {}
    for (x, y) in P: rows.setdefault(y, []).append(x)
    n = len(R)
    for (x, y) in P:
        xs = rows[y]; lo, hi = min(xs), max(xs); rel = (x - lo + .5)/(hi - lo + 1)
        i = 0 if rel < cut[0] else 1 if rel < cut[1] else 2
        if (x, y - 1) not in P and i > 0: i -= 1
        if (x, y + 1) not in P and (x, y - 1) in P: i += 1
        cv.p(x, y, R[max(0, min(n - 1, i))])
    return P
def dot(cv, F, u, v, c, keep=True): x, y = F.xy(u, v); cv.p(round(x), round(y), c, keep)
def seg(cv, F, u0, v0, u1, v1, c, step=.4, keep=False):
    n = max(1, int(math.hypot(u1 - u0, (v1 - v0)/F.k)/step))
    for i in range(n + 1): t = i/n; dot(cv, F, u0 + (u1 - u0)*t, v0 + (v1 - v0)*t, c, keep)

# ------------------------------------------------------------------ parts
def blade(cv, F, u0, L, w, R, tip=2.2, curve=0., fuller=True, clip=0., rune=None, inlay=None, nicks=False):
    """a blade from u0 for L: half-width w, the point over its last `tip`, bent by `curve` (v at the middle), a clipped
    point when clip > 0 (widening to the tip, a falchion); the lit edge on the left, the fuller's groove, the shaded edge"""
    def half(u):
        t = (u - u0)/L
        if t < 0 or t > 1: return -1
        hw = w*(1 + clip*t)
        if u > u0 + L - tip: hw *= max(0, (u0 + L - u)/tip)**.8
        return hw
    def off(u): t = (u - u0)/L; return curve*math.sin(t*math.pi*.9)
    P = cells(F, lambda u, v: half(u) >= 0 and abs(v - off(u)) <= max(.5, half(u)))
    band(cv, P, [R[0], R[1], R[3]], cut=(.34, .66))
    S = set(P)
    for (x, y) in P:                               # the steel's flat between the edges, the fuller dark down the middle
        u, v = F.uv(x, y); hw = half(u)
        if (x - 1, y) in S and (x + 1, y) in S:
            cv.p(x, y, R[2] if (fuller and u < u0 + L*.78 and u > u0 + .8 and abs(v - off(u)) < .55) else R[1])
    if nicks:
        for (x, y) in P:
            u, v = F.uv(x, y)
            if (x + 1, y) not in S and int(u*3.7) % 5 == 2: cv.p(x, y, RUST)
    if rune:
        u = u0 + 1.6
        while u < u0 + L*.74: dot(cv, F, u, off(u), rune); u += 2.1
    if inlay:
        u = u0 + 1.2
        while u < u0 + L*.8: dot(cv, F, u, off(u) + .9*w*.5, inlay); u += 1.4
    return P
def guard(cv, F, u, hw, R, curl=0, stone=None):
    P = cells(F, lambda uu, v: abs(uu - u) <= .55 and abs(v) <= hw + .5)
    band(cv, P, R)
    for side in (-1, 1):
        for i in range(curl): dot(cv, F, u + .9 + i*.9, side*(hw + .3 - i*.2), R[1] if side < 0 else R[2], False)
    if stone: dot(cv, F, u, 0, stone[1]); dot(cv, F, u + .01, -.9, stone[0]) if hw >= 2 else None
def grip(cv, F, u0, u1, W, hw=.5):
    P = cells(F, lambda u, v: u0 <= u <= u1 and abs(v) <= hw)
    for (x, y) in P:
        u, v = F.uv(x, y); cv.p(x, y, W[0] if int((u - u0)*1.5) % 2 == 0 else W[1])
def pommel(cv, F, u, R, gem=None, r=.9):
    P = cells(F, lambda uu, v: (uu - u)**2 + v*v <= r*r + .35)
    band(cv, P, R)
    if gem: dot(cv, F, u, 0, gem[1]); dot(cv, F, u + .3, -.6, gem[0]) if r > 1 else None
def haft(cv, F, u0, u1, Wd, hw=.75, grain=True):
    P = cells(F, lambda u, v: u0 <= u <= u1 and abs(v) <= hw)
    band(cv, P, Wd, cut=(.5, .9))
    if grain:
        for (x, y) in P:
            u, v = F.uv(x, y)
            if v < 0 and int(u*1.3) % 5 == 0: cv.p(x, y, Wd[1])
    return P
def ring(cv, F, u, hw, R):
    P = cells(F, lambda uu, v: abs(uu - u) <= .5 and abs(v) <= hw + .45); band(cv, P, R)
def poly(cv, F, pts, R, cut=(.3, .72)):
    def inside(u, v):
        c = False; n = len(pts)
        for i in range(n):
            (u1, v1), (u2, v2) = pts[i], pts[(i + 1) % n]
            if (v1 > v) != (v2 > v) and u < (u2 - u1)*(v - v1)/(v2 - v1) + u1: c = not c
        return c
    return band(cv, cells(F, inside), R, cut)
def ell(cv, F, cu, cv_, ru, rv, R):
    return band(cv, cells(F, lambda u, v: ((u - cu)/ru)**2 + ((v - cv_)/rv)**2 <= 1.08), R)
def edge(cv, P, c, side=1):
    S = set(P)
    for (x, y) in P:
        if (x + side, y) not in S: cv.p(x, y, c)

# ------------------------------------------------------------------ the bases
HX, HY = 21.5, 20.5          # the fist, in figure coordinates
BIG = [1.]                   # the chunky berserker's oversized weapons (R6 U6): longer blades, greater bits
def sword(cv, var, r, b, F=None):
    F = F or Frame(HX, HY, 12.5); S, Fi, W, G = STEEL[r], FIT[r], WRAP[r], GEM[r]
    L = {'long': (12, 14, 15), 'broad': (10, 11, 12.5), 'arming': (10, 11, 12), 'estoc': (13, 14.5, 16), 'falchion': (9.5, 10.5, 11.5), 'sabre': (10, 11, 12)}[var][b - 1]
    w = ({'long': 1.05, 'broad': 1.5, 'arming': 1.0, 'estoc': .62, 'falchion': 1.05, 'sabre': .85}[var] + (.12 if b == 3 else 0))*(1 + (BIG[0] - 1)*.8); L *= BIG[0]
    curve = {'sabre': 1.4, 'falchion': .5}.get(var, 0.); clip = .55 if var == 'falchion' else 0.
    gw = {'long': 2.2, 'broad': 2.6, 'arming': 1.8, 'estoc': 1.4, 'falchion': 1.8, 'sabre': 1.6}[var] + (b - 1)*.35
    glen = 3.4 if var in ('long', 'estoc') else 2.6
    grip(cv, F, -glen, 1.2, W)
    pommel(cv, F, -glen - .7, Fi, G if (G and b >= 2) else None, r=1.15 if b == 3 or r in ('leg', 'anc') else .9)
    blade(cv, F, 1.6, L, w, S, tip=1.4 if var == 'estoc' else 2.3, curve=curve, clip=clip, fuller=var not in ('estoc', 'falchion') and b >= 1,
          rune=RUNE[r] if (RUNE[r] and b >= 2) else None, inlay=H('#fff6c8') if r == 'anc' else None, nicks=(r == 'com'))
    if var == 'estoc':                                  # the estoc's ring and its diamond section, lit down the middle
        for u in range(3, int(L) - 1, 2): dot(cv, F, u, 0, S[0], False)
    guard(cv, F, 1.2, gw, Fi, curl=(2 if r in ('leg', 'anc') else 1 if b >= 2 else 0), stone=G if (G and b == 3 or r in ('leg', 'anc')) else None)
    if var == 'broad' and b >= 2:                       # a basket round the fist
        seg(cv, F, 1.0, 1.6, -1.8, 1.9, Fi[1]); seg(cv, F, 1.0, -1.6, -1.2, -1.7, Fi[0])
    if var == 'sabre':                                  # the knuckle bow
        seg(cv, F, 1.1, 1.7, -2.3, 1.4, Fi[1])
    if var in ('long', 'arming') and b >= 2: dot(cv, F, 2.2, 0, S[1])    # the ricasso, plain steel above the guard
def bit(cv, F, pts, S, side=1):
    """a forged bit: the body dark in the steel ramp, lit along its top and shaded along its foot; a bevel down the cutting
    edge (the side away from the haft), and the edge's light caught in two pixels only; the cheek darkest by the socket"""
    P = set(cells(F, lambda u, v, pp=pts: inside(pp, u, v)))
    if not P: return P
    vs = [F.uv(x, y)[1]*side for (x, y) in P]; vmax = max(vs)
    edge = [(x, y) for (x, y) in P if F.uv(x, y)[1]*side >= vmax - 2.2 and any(q not in P for q in ((x + side, y), (x + side, y - 1), (x + side, y + 1)))]
    E = set(edge)
    for (x, y) in P:
        v = F.uv(x, y)[1]*side
        c = S[3]
        if (x, y - 1) not in P: c = S[1]
        elif (x, y - 2) not in P or (x - side, y) not in P and v > 2.5: c = S[2]                # the lit top and back of the blade
        if v < 1.5: c = S[3]                                                    # the cheek by the socket
        if (x, y) in E: c = S[1]                                                # the bevel down the cutting edge
        elif any(q in E for q in ((x + side, y), (x + side, y - 1))) and v >= 2: c = S[2] if c == S[3] else c
        cv.p(x, y, c)
    if edge:
        mid = sorted(edge, key=lambda q: q[1])[len(edge)//2]
        for q in (mid, (mid[0], mid[1] - 1)):
            if q in E: cv.p(q[0], q[1], S[0])                                   # the light caught on the edge: two pixels only
    return P
def inside(pts, u, v):
    c = False; n = len(pts)
    for i in range(n):
        (u1, v1), (u2, v2) = pts[i], pts[(i + 1) % n]
        if (v1 > v) != (v2 > v) and u < (u2 - u1)*(v - v1)/(v2 - v1) + u1: c = not c
    return c
def axe(cv, var, r, b, big=False, F=None):
    F = F or Frame(HX, HY, 3.5); S, Fi, Wd, G = STEEL[r], FIT[r], WOOD[r], GEM[r]
    top = ({1: 10.5, 2: 12, 3: 13}[b] + (2 if big else 0) + (2.5 if var == 'dane' else 0))*BIG[0]
    haft(cv, F, -6.5 - (1 if var == 'dane' else 0), top + .6, Wd)
    if b >= 2:
        for u in (-2.8, top - 6.8): ring(cv, F, u, .75, Fi)
    grip(cv, F, -5.8, -2.8, WRAP[r], .75)
    t = top; s = (1.35 if big else 1.15)*BIG[0]
    if var == 'war':                                    # a double bit: a broad blade and a smaller one behind
        P = bit(cv, F, [(t + .6, .8), (t + 1.8*s, 2.8*s), (t + 1.2*s, 4.8*s), (t - 1.2, 5.3*s), (t - 3.6*s, 4.6*s), (t - 4.0*s, 2.8*s), (t - 2.6, .8)], S, 1)
        bit(cv, F, [(t + .4, -.8), (t + 1.2*s, -2.4*s), (t - .6, -3.4*s), (t - 2.6*s, -2.6*s), (t - 2.0, -.8)], S, -1)
    elif var == 'beard':                                # a bearded bit: a short top, the edge hooking far down the haft
        P = bit(cv, F, [(t + .6, .8), (t + .9*s, 3.4*s), (t - .4, 4.8*s), (t - 3.4*s, 4.6*s), (t - 6.6*s, 4.0*s), (t - 7.6*s, 2.6*s), (t - 6.0*s, 2.0*s), (t - 2.6, .8)], S, 1)
    else:                                               # the Dane axe: a great thin crescent, horned at both points
        P = bit(cv, F, [(t + .6, .8), (t + 3.0*s, 3.2*s), (t + 2.6*s, 5.0*s), (t + .6*s, 6.4*s), (t - 2.4*s, 6.8*s), (t - 5.4*s, 6.0*s), (t - 6.6*s, 4.2*s), (t - 4.8*s, 3.0*s), (t - 3.0, .8)], S, 1)
    for (du, dv) in ((-.4, -.9), (-1.6, -.9), (-.4, .9), (-1.6, .9)): dot(cv, F, t + du - .6, dv, Fi[2], False)      # the eye: the socket's collar round the haft
    dot(cv, F, t - 1, 0, Fi[1], False)
    seg(cv, F, t - 2.2, .75, t - 2.2 - 3.4, .75, Fi[1]); seg(cv, F, t - 2.2, -.75, t - 2.2 - 3.4, -.75, Fi[2])          # langets down the haft
    if r == 'com':
        for (u, v) in ((t - 1.5, 2.6), (t - 3, 3.4)): dot(cv, F, u, v, RUST, False)
    if G and (b == 3 or r in ('leg', 'anc')): dot(cv, F, t - 1.6, 2.1, G[1]); dot(cv, F, t - 1.2, 1.8, G[0])
    if RUNE[r] and b >= 2:
        for i in range(3): dot(cv, F, t - 1.0 - i*1.4, 3.0 + (.3 if var == 'beard' else 0), RUNE[r])
    if r in ('leg', 'anc'):                             # a gold border round the cheek
        for (x, y) in P:
            u, v = F.uv(x, y)
            if 1.5 <= v < 2.2 and int(u) % 2 == 0: cv.p(x, y, Fi[1])
def mace(cv, var, r, b, F=None):
    F = F or Frame(HX, HY, 3.0); S, Fi, Wd, W, G = STEEL[r], FIT[r], WOOD[r], WRAP[r], GEM[r]
    if var == 'flail':
        haft(cv, F, -4.5, 5.5, Wd); grip(cv, F, -3.5, -1, W, .75); ring(cv, F, 5.4, .8, Fi)
        bx, bv = 4.6, 4.6 + .2*b
        for i in range(5): t = i/4; dot(cv, F, 6 + .6*t, .6 + (bv - 1.4)*t, S[2] if i % 2 else S[1], False)
        rr = 1.6 + .25*b; ell(cv, F, bx, bv, rr, rr, [S[0], S[1], S[3]])
        for (du, dv) in ((rr + .7, 0), (0, rr + .7), (-rr - .7, 0), (0, -rr - .7)): dot(cv, F, bx + du, bv + dv, S[2], False)
        if G and b >= 2: dot(cv, F, bx, bv, G[1])
        return
    top = 9.5 + b*.6
    haft(cv, F, -5.0, top - 1.5, Wd if var in ('hammer', 'pick') else [S[1], S[2], S[3]], .7, grain=var in ('hammer', 'pick'))
    grip(cv, F, -4.4, -1.0, W, .75); pommel(cv, F, -5.4, Fi, None, .8)
    if b >= 2: ring(cv, F, top - 3, .7, Fi)
    if var == 'mace':
        rr = 1.7 + .25*b; ell(cv, F, top, 0, rr + .4, rr, [S[0], S[1], S[2], S[3]])
        for k in range(-1, 2):                          # the flanges, each a lit fin
            for du in (-1, 0, 1): dot(cv, F, top + du*.9, k*(rr + .6) if k else 0, S[0] if k < 0 else S[2], False) if k else None
        dot(cv, F, top + rr + .9, 0, Fi[1], False)
    elif var == 'star':
        rr = 1.6 + .25*b; ell(cv, F, top, 0, rr, rr, [S[0], S[1], S[3]])
        for ang in range(0, 360, 45):
            a = math.radians(ang); dot(cv, F, top + (rr + .9)*math.cos(a), (rr + .9)*math.sin(a), S[1] if math.sin(a) < 0 else S[3], False)
    elif var == 'hammer':
        P = poly(cv, F, [(top + 1.9, -2.2), (top + 1.9, 3.0 + b*.3), (top - 1.9, 3.0 + b*.3), (top - 1.9, -2.2)], [S[0], S[1], S[2]])
        for (x, y) in P:                                # the striking face, lit, and the iron straps over the haft
            u, v = F.uv(x, y)
            if v > 2.3 + b*.3: cv.p(x, y, S[0])
            elif abs(v) < .7: cv.p(x, y, Fi[1] if u > top else Fi[2])
        poly(cv, F, [(top + .7, -2.2), (top - .1, -3.9 - b*.3), (top - .9, -2.2)], [S[1], S[2], S[3]])
    else:                                               # the pick: a long curved spike and a small hammer face
        poly(cv, F, [(top + .9, -1.2), (top - .2, -1.2), (top - 2.6, -5.0 - b*.3), (top - .6, -5.4 - b*.3), (top + .9, -1.4)], [S[0], S[1], S[3]])
        poly(cv, F, [(top + .9, .6), (top + .9, 2.2), (top - .8, 2.2), (top - .8, .6)], [S[1], S[2], S[3]])
    if G and (b >= 2 or r in ('leg', 'anc')): dot(cv, F, top, 0, G[1]); dot(cv, F, top + .5, -.6, G[0])
    if RUNE[r] and b >= 2: dot(cv, F, top - 3.9, 0, RUNE[r]); dot(cv, F, top - 5.6, 0, RUNE[r])
def dagger(cv, var, r, b, F=None):
    F = F or Frame(HX, HY, 24); S, Fi, W, G = STEEL[r], FIT[r], WRAP[r], GEM[r]
    L = {'dirk': (5, 6, 7), 'long': (7, 8, 9), 'curved': (6, 7, 8), 'cleaver': (5.5, 6.5, 7.5), 'stiletto': (6.5, 7.5, 8.5)}[var][b - 1]
    w = {'dirk': .9, 'long': .85, 'curved': .8, 'cleaver': 1.35, 'stiletto': .5}[var]
    grip(cv, F, -2.4, .9, W); pommel(cv, F, -2.9, Fi, G if (G and b >= 2) else None, .8)
    blade(cv, F, 1.4, L, w, S, tip=1.0 if var == 'stiletto' else 1.8, curve=-.9 if var == 'curved' else 0., clip=.35 if var == 'cleaver' else 0.,
          fuller=var in ('dirk', 'long') and b >= 2, rune=RUNE[r] if (RUNE[r] and b >= 2) else None, inlay=H('#fff6c8') if r == 'anc' else None, nicks=r == 'com')
    guard(cv, F, 1.0, 1.1 + .25*b if var != 'stiletto' else .9, Fi, curl=1 if r in ('leg', 'anc') else 0)
def bow(cv, var, r, b, F=None):
    F = F or Frame(HX - 1, HY, 0); Wd, Fi, W, G = WOOD[r], FIT[r], WRAP[r], GEM[r]
    half = {'hunt': (9, 10, 10.5), 'long': (12, 13, 13.5), 'recurve': (8.5, 9.5, 10), 'short': (7.5, 8.5, 9)}[var][b - 1]
    def limb(u):
        t = u/half
        if abs(t) > 1: return None
        x = 1.0 + 2.6*(1 - t*t)
        if var == 'recurve' and abs(t) > .78: x = 1.3 + (abs(t) - .78)*-4.5 + 2.6*(1 - .78**2)*.5
        if var == 'short': x = 1.0 + 2.2*(1 - t*t)
        return x
    th = .62 + (.12 if var == 'long' else 0) + (.08 if b == 3 else 0)
    P = cells(F, lambda u, v: limb(u) is not None and abs(v - limb(u)) <= th + (.35 if abs(u) < 1.8 else 0))
    band(cv, P, Wd, cut=(.45, .85))
    for u10 in range(int(-half*10), int(half*10) + 1, 4):      # the string, taut, nearest the body
        u = u10/10
        if abs(u) <= half - .6: dot(cv, F, u, -1.1, STRING[r], False)
    grip(cv, F, -1.6, 1.6, W, .9)
    for sgn in (-1, 1):                                          # horn nocks at the tips, bindings on the limbs
        dot(cv, F, sgn*(half - .2), (limb(sgn*(half - .2)) or 1) - .4, H('#e8dcc0'), False)
        if b >= 2: dot(cv, F, sgn*2.3, limb(sgn*2.3), Fi[1], False); dot(cv, F, sgn*2.3 + .01, limb(sgn*2.3) + .7, Fi[2], False)
    if G and (b == 3 or r in ('leg', 'anc')): dot(cv, F, 0, 2.6, G[1])
    if RUNE[r] and b >= 2:
        for sgn in (-1, 1):
            for k in (.42, .66): u = sgn*half*k; dot(cv, F, u, limb(u) + .2, RUNE[r])
    if r in ('leg', 'anc'):                                      # gilded tips
        for sgn in (-1, 1):
            for k in (.86, .93): u = sgn*half*k; dot(cv, F, u, limb(u), Fi[1], False)
def staff(cv, var, r, b, holy=False, F=None):
    F = F or Frame(HX, HY, 0); Wd, Fi, S, G = WOOD[r], FIT[r], STEEL[r], GEM[r]
    orb = G or (Hs('#fff4dc', '#f0c080') if r == 'com' else Hs('#ffe8a0', '#f08a2a'))
    if var in ('staff', 'crook'):
        top = 15.2 if var == 'staff' else 13.5
        P = haft(cv, F, -12.8, top, Wd, .8)
        for (x, y) in P:                                         # a gnarled grain spiralling up it
            u, v = F.uv(x, y)
            if int(u*1.1 + v*2) % 6 == 0: cv.p(x, y, Wd[2])
        for u in ([3.5] if b >= 2 else []) + ([10] if b == 3 else []): ring(cv, F, u, .55, Fi)
        if var == 'crook':
            for i in range(9):
                a = math.radians(-20 + i*30); dot(cv, F, top + 1.6*math.sin(a) + .6, -1.6 - 1.6*math.cos(a) + 1.6, Wd[0] if i < 4 else Wd[1], False)
            dot(cv, F, top - .6, -3.0, orb[1]); dot(cv, F, top - .2, -2.6, orb[0])
            return
        if holy:                                                 # the cleric's sun on the staff's head
            for ang in range(0, 360, 45):
                a = math.radians(ang); dot(cv, F, top + 2.2 + 1.9*math.cos(a), 1.9*math.sin(a), Fi[1] if ang < 180 else Fi[2], False)
            dot(cv, F, top + 2.2, 0, orb[0]); dot(cv, F, top + 2.2, .7, orb[1]); dot(cv, F, top + 1.6, 0, orb[1])
        else:                                                    # roots cradling a faceted stone
            for (du, dv) in ((.6, -1.4), (1.6, -1.6), (2.8, -1.3), (.6, 1.4), (1.6, 1.7), (2.8, 1.4)): dot(cv, F, top + du, dv, Wd[0] if dv < 0 else Wd[1], False)
            for (du, dv, i) in ((1.5, -.5, 0), (1.5, .5, 1), (2.3, -.4, 0), (2.3, .5, 1), (3.0, 0, 0), (.8, 0, 1)): dot(cv, F, top + du, dv, orb[i])
            if b == 3: dot(cv, F, top + 3.6, -.2, (255, 255, 255))
        if RUNE[r]:
            for u in (-1.2, 1.4, 6, 11): dot(cv, F, u, 0, RUNE[r])
    else:                                                        # the rod and the wand: worked metal, a stone in the head
        top = 6.5 if var == 'rod' else 5.0
        P = haft(cv, F, -5.0, top, [S[1], S[2], S[3]] if var == 'rod' else Wd, .6 if var == 'rod' else .5, grain=False)
        grip(cv, F, -4.2, -.8, WRAP[r], .6)
        for u in range(1, int(top) - 1, 2 if b >= 2 else 3): dot(cv, F, u, 0, Fi[1], False)
        rr = 1.25 if var == 'rod' else .9
        ell(cv, F, top + rr, 0, rr, rr + .2, [Fi[0], Fi[1], Fi[2]])
        dot(cv, F, top + rr + .2, 0, orb[0]); dot(cv, F, top + rr - .4, .3, orb[1])
        if var == 'wand': dot(cv, F, top + rr + 1.3, 0, orb[0])
        if RUNE[r]: dot(cv, F, -1.6, 0, RUNE[r]); dot(cv, F, 2.4, 0, RUNE[r])

# ------------------------------------------------------------------ finishing: an outline in a dark tint of what it borders
def tint(c, k=.42): r, g, b = [q/255 for q in c[:3]]; h, s, v = colorsys.rgb_to_hsv(r, g, b); return tuple(int(q*255) for q in colorsys.hsv_to_rgb((h + .02) % 1 if s > .1 else .7, min(1, s + .15), v*k + .03))
def finish(cv, fist=True):
    px = dict(cv.px); add = {}
    for (x, y), c in px.items():
        for (dx, dy) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in px and q not in add: add[q] = tint(c, .38 if (dx, dy) in ((1, 0), (0, 1)) else .52)
    px.update(add)
    if fist:
        for q in ((20, 20), (21, 20), (20, 21), (21, 21)): px.pop(q, None)
    im = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); P = im.load()
    for (x, y), c in px.items():
        if 0 <= x + OX < CW and 0 <= y + OY < CH: P[x + OX, y + OY] = c + (255,)
    return im
def hand_sprite(cv):
    im = finish(cv); b = im.getbbox(); return im.crop(b), 13 + OX - b[0], 34 + OY - b[1]
def icon_sprite(kind, var, r, cls=None, z=1.3):
    """drawn along the diagonal and shrunk step by step until it fits its 16 x 16 tile"""
    while True:
        got = icon_try(kind, var, r, z)
        if got: return got
        z *= .92
def Fr(hx, hy, a, k, kv=1.): return Frame(hx, hy, a, k*ZI[0], kv*min(1, ZI[0]*1.1))
ZI = [1.]
def icon_try(kind, var, r, z):
    ZI[0] = z; cv = Cv()
    if kind == 'sword': sword(cv, var, r, 3, Fr(6.2, 11.4, 45, .82 if var in ('long', 'estoc') else .95))
    elif kind == 'dagger': dagger(cv, var, r, 3, Fr(6.0, 11.0, 45, 1.25, 1.2))
    elif kind == 'axe': axe(cv, var, r, 3, False, Fr(5.4, 12.0, 38, .62, 1.15))
    elif kind == 'mace': mace(cv, var, r, 3, Fr(6.0, 11.4, 40, .78, 1.3))
    elif kind == 'bow': bow(cv, var, r, 3, Fr(7.0, 8.4, 45, .55 if var == 'long' else .72, 1.1))
    elif kind == 'staff': staff(cv, var, r, 3, False, Fr(8.0, 8.6, 40, .5 if var in ('staff', 'crook') else 1.0, 1.1))
    im = finish(cv, False); b = im.getbbox()
    if b[2] - b[0] > 16 or b[3] - b[1] > 16: return None
    c = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); c.alpha_composite(im.crop(b), ((16 - (b[2] - b[0]))//2, (16 - (b[3] - b[1]))//2))
    return c, 8, 15
def floor_of(icon):
    """an icon laid on the floor, turned and foreshortened (as tools/art/armoury353.py)"""
    s = icon.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a); W2, H2 = 22, 14
    o_ = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = o_.load()
    for y in range(H2):
        for x in range(W2):
            u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58; sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
            if 0 <= sx < icon.width and 0 <= sy < icon.height:
                c = s[int(sx), int(sy)]
                if c[3] > 0: o[x, y] = c
    b = o_.getbbox(); o_ = o_.crop(b) if b else o_
    return o_, o_.width//2, o_.height - 2

# ------------------------------------------------------------------ every southern base by today's names
SOUTH = {'sword': {'long', 'broad', 'arming', 'estoc', 'falchion', 'sabre'}, 'axe': {'war', 'beard', 'dane'}, 'bow': {'long', 'hunt', 'recurve', 'short'},
         'staff': {'staff', 'rod', 'crook', 'wand'}, 'mace': {'mace', 'flail', 'hammer', 'pick', 'star'}, 'dagger': {'dirk', 'long', 'curved', 'cleaver', 'stiletto'}}
def draw_hand(cls, kind, var, r, b):
    cv = Cv()
    if kind == 'sword': sword(cv, var, r, b)
    elif kind == 'axe': axe(cv, var, r, b, cls == 'berserker')
    elif kind == 'mace': mace(cv, var, r, b)
    elif kind == 'dagger': dagger(cv, var, r, b)
    elif kind == 'bow': bow(cv, var, r, b)
    elif kind == 'staff': staff(cv, var, r, b, cls == 'cleric')
    return hand_sprite(cv)
NEW = {}
for n in META:
    m = re.match(r'^hw_([a-z]+)_([a-z]+)_([a-z]+)_(com|unc|rar|epi|leg|anc)_([123])$', n)
    if m and m.group(3) in SOUTH.get(m.group(2), ()):
        NEW[n] = draw_hand(m.group(1), m.group(2), m.group(3), m.group(4), int(m.group(5)))
        if m.group(1) == 'berserker' and m.group(2) in ('axe', 'sword'):      # the chunky berserker's own, a size up
            BIG[0] = 1.55 if m.group(2) == 'axe' else 1.3; NEW[n + '_bru'] = draw_hand(*m.group(1, 2, 3, 4), int(m.group(5))); BIG[0] = 1.
    m = re.match(r'^(ic|lf)_([a-z]+)_([a-z]+)_(com|unc|rar|epi|leg|anc)$', n)
    if m and m.group(3) in SOUTH.get(m.group(2), ()):
        ic = icon_sprite(m.group(2), m.group(3), m.group(4))
        NEW[n] = ic if m.group(1) == 'ic' else floor_of(ic[0])
anchors = {}
for n, (im, ax, ay) in NEW.items(): im.save(os.path.join(out, n + '.png')); anchors[n] = [ax, ay]
json.dump(anchors, open(os.path.join(out, 'anchors.json'), 'w'))
print('drew', len(NEW), 'hand', sum(1 for n in NEW if n.startswith('hw_')), 'icons', sum(1 for n in NEW if n.startswith('ic_')), 'floor', sum(1 for n in NEW if n.startswith('lf_')))
if SHEET:                       # today's piece beside the new one, at 5x, for the review
    def old(n):
        v = META[n]; pg = Image.open(repo + ('/assets/atlas2.png' if len(v) > 6 and v[6] == 1 else '/assets/atlas.png')).convert('RGBA'); return pg.crop((v[0], v[1], v[0] + v[2], v[1] + v[3]))
    pick = [n for n in sorted(NEW) if re.match(r'^hw_(knight|berserker|ranger|rogue|mage|cleric|paladin)_', n) and n.endswith('_3') and not re.search(r'_(unc|rar)_', n)]
    pick = [n for n in pick if not (n.startswith('hw_paladin') or (n.startswith('hw_berserker') and '_sword_' in n) or (n.startswith('hw_knight') and '_axe_' in n))]
    pick += [n for n in sorted(NEW) if n.startswith('ic_') and re.search(r'_(com|epi|anc)$', n)]
    Z, cw, chh, cols = 5, 21*5, 46*5, 16
    sh = Image.new('RGBA', (cols*cw*2, ((len(pick) + cols - 1)//cols)*chh), (42, 38, 50, 255))
    for i, n in enumerate(pick):
        x0, y0 = (i % cols)*cw*2, (i//cols)*chh
        for j, im in enumerate((old(n), NEW[n][0])):
            im = im.resize((im.width*Z, im.height*Z), Image.NEAREST); sh.alpha_composite(im, (x0 + j*cw + (cw - im.width)//2, y0 + chh - im.height - 4))
    sh.save(SHEET); print('sheet', len(pick), sh.size)
