# The heavy armour drawn again (iq-m5-405; the user, 12 Dec: "heavy armour looks cheap and flat. you should be able to see
# that it's cool armour even that helmet"). Exec'd by tools/art/armour405.py, which places what this draws. Every piece of
# the knight's and paladin's armour is drawn on the shared hero canvas (26x40, feet at 13,34, the joints of heroes82.py, so
# view/rig.js cuts it as before) as real shapes lit from the upper left, never one flat block:
#   - each plate is a shape of its own, shaded as a sphere or a cylinder in a five-tone ramp (the darks cooler, the lights
#     warmer, never black), its top lip catching the light and its lower edge falling into shadow, so the breastplate with
#     its ridge, the fauld's lames, the couters, poleyns and pauldrons read as overlapping steel, with a glint on the domes;
#   - mail as rings (a two-tone weave), scale as rows of tips, a brigandine as velvet with its rivet rows, lamellar as laced
#     columns; the tabard or surcoat in the calling's colours with its emblem (the paladin's sun and cross, the knight's
#     chevron);
#   - rarity in the metal and its trim: plain steel (uncommon), blued steel with silver edges (rare), bright steel with
#     gilt edges and rivets (epic), gilded plate (legendary), blackened steel with ember-red edges (ancient); legendary and
#     ancient full helms glow at the eye slit;
#   - the power band in the pieces: band 1 spaulders, band 2 pauldrons of two lames with couters, band 3 great flared
#     pauldrons with a raised haute-piece and trim, a war belt; helms gain a plume, a crest, wings or a circlet at band 3;
#   - the helms: a great helm with its brow, eye slit and breaths; a sallet with its swept tail and bevor; a kettle hat's
#     brim over a mail coif; a nasal helm's cone and nose bar; a mail coif; never a flat box.
# Look only: no number of the game reads any of it. Defines HEAVY405: {atlas name: 26x40 RGBA image}.
import math
from PIL import Image

import re, os, json
def _H405():
    W, H = 26, 40
    def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
    def mix(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i])*t)) for i in range(3))
    DEEP, LIGHT = (22, 18, 40), (255, 249, 232)
    def ramp(k):
        """outline, dark, mid-dark, mid, light, glint: the darks cooler, the lights warmer, never black (gilt shades to bronze)"""
        if k[0] > 180 and k[2] < 110: return [mix(k, (40, 18, 22), .84), mix(k, (92, 44, 30), .56), mix(k, (120, 64, 34), .3), k, mix(k, LIGHT, .42), mix(k, LIGHT, .8)]
        return [mix(k, DEEP, .8), mix(k, (36, 32, 66), .5), mix(k, (44, 40, 74), .24), k, mix(k, LIGHT, .4), mix(k, LIGHT, .78)]
    LX, LY, LZ = -.56, -.6, .57
    RARS = ['unc', 'rar', 'epi', 'leg', 'anc']
    STEEL = {'knight': {'unc': (118, 124, 140), 'rar': (104, 132, 184), 'epi': (158, 162, 186), 'leg': (214, 164, 64), 'anc': (74, 68, 88)},
             'paladin': {'unc': (140, 146, 160), 'rar': (122, 152, 204), 'epi': (176, 180, 202), 'leg': (228, 180, 76), 'anc': (86, 78, 98)}}
    TRIM = {'unc': (150, 118, 76), 'rar': (214, 228, 248), 'epi': (238, 194, 90), 'leg': (255, 236, 168), 'anc': (214, 70, 46)}
    GLOW = {'leg': (255, 226, 130), 'anc': (255, 84, 48)}
    CLOTH = {'knight': {'unc': (112, 92, 68), 'rar': (56, 82, 150), 'epi': (104, 60, 142), 'leg': (156, 40, 44), 'anc': (44, 36, 48)},
             'paladin': {'unc': (222, 210, 176), 'rar': (64, 100, 176), 'epi': (112, 66, 150), 'leg': (236, 230, 214), 'anc': (150, 30, 36)}}
    MARK = {'knight': {'unc': (196, 170, 110), 'rar': (226, 232, 244), 'epi': (238, 194, 90), 'leg': (240, 200, 90), 'anc': (214, 70, 46)},
            'paladin': {'unc': (214, 164, 54), 'rar': (240, 240, 250), 'epi': (240, 196, 92), 'leg': (220, 160, 40), 'anc': (30, 24, 34)}}
    LEATH = (112, 74, 46); CORD = {'unc': (150, 60, 50), 'rar': (60, 90, 170), 'epi': (120, 70, 160), 'leg': (200, 150, 60), 'anc': (150, 30, 30)}

    class Cv:
        def __init__(s): s.im = Image.new('RGBA', (W, H)); s.px = s.im.load(); s.R = {}; s.own = {}
        def put(s, x, y, c, R=None, who=None):
            if 0 <= x < W and 0 <= y < H:
                s.px[x, y] = tuple(c) + (255,)
                if R is not None: s.R[(x, y)] = R
                if who is not None: s.own[(x, y)] = who
        def get(s, x, y): return s.px[x, y] if 0 <= x < W and 0 <= y < H else (0, 0, 0, 0)
        def outline(s):
            """the layer's outer edge in the darkest tone of whatever it rims"""
            ed = []
            for (x, y), R in s.R.items():
                if any(s.get(x + dx, y + dy)[3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): ed.append((x, y, R))
            for x, y, R in ed:
                if s.own.get((x, y)) == 'p': continue
                lit = s.get(x - 1, y)[3] == 0 and s.get(x, y - 1)[3] != 0 or s.get(x, y - 1)[3] == 0 and s.get(x - 1, y)[3] != 0
                s.px[x, y] = tuple(R[1] if lit and (x, y) in s.own and s.own[(x, y)] == 'm' else R[0]) + (255,)
            return s

    def rows(spec):
        """a shape from {row: (x0, x1)} or {row: [(x0, x1), ...]}"""
        P = set()
        for y, v in spec.items():
            for a, b in (v if isinstance(v, list) else [v]):
                for x in range(a, b + 1): P.add((x, y))
        return P

    def shade(cv, P, R, kind='sphere', metal=True, c=None, r=None, lip=True, foot=True, glint=True, tex=None, k=0.0):
        """paint a piece: its normal from a sphere, a vertical or a level cylinder, lit from the upper left"""
        if not P: return
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        cx = c[0] if c else (min(xs) + max(xs))/2; cy = c[1] if c else (min(ys) + max(ys))/2
        rx = r[0] if r else max(1.5, (max(xs) - min(xs) + 1)/2); ry = r[1] if r else max(1.5, (max(ys) - min(ys) + 1)/2)
        best = None
        for (x, y) in P:
            nx = (x - cx)/rx; ny = (y - cy)/ry
            if kind == 'cyl': ny *= .25
            elif kind == 'hcyl': nx *= .3
            elif kind == 'flat': nx *= .45; ny *= .3
            d = nx*nx + ny*ny; nz = math.sqrt(max(.04, 1 - min(.96, d)))
            ln = math.sqrt(nx*nx + ny*ny + nz*nz); s = (nx*LX + ny*LY + nz*LZ)/ln + k
            s = (s - .4)*((1.5 + min(.5, len(P)/120)) if metal else 1.15) + .4
            if metal: i = 5 if s > 1.05 else 4 if s > .74 else 3 if s > .36 else 2 if s > .0 else 1
            else: i = 4 if s > .9 else 3 if s > .4 else 2 if s > -.1 else 1
            if foot and (x, y + 1) not in P: i = max(1, 1 if metal else i - 1)
            elif lip and (x, y - 1) not in P and (x, y + 1) in P and metal and x <= cx + rx*.3: i = max(i, 4)
            elif lip and (x - 1, y) not in P and (x + 1, y) in P and metal and y <= cy and len(P) > 12: i = max(i, 4)
            if i == 5: i = 4
            if tex: i = tex(x, y, i)
            cv.put(x, y, R[max(1, min(5, i))], R, 'm' if metal else 'c')
            if metal and glint and (best is None or s > best[0]) and (x, y + 1) in P and (x, y - 1) in P: best = (s, x, y)
        if metal and glint and best and len(P) >= 6: cv.put(best[1], best[2], R[5], R, 'm')

    def trim_edge(cv, P, col, side='foot'):
        """gilt along a piece's lower (or upper) edge"""
        tr = ramp(col)
        for (x, y) in P:
            if side == 'foot' and (x, y + 1) not in P or side == 'top' and (x, y - 1) not in P:
                cv.put(x, y, tr[4] if x < sum(p[0] for p in P)/len(P) else tr[3], tr, 'm')

    def rivet(cv, x, y, col):
        tr = ramp(col); cv.put(x, y, tr[5], tr, 'm')

    # ---------------------------------------------------------------- the body: hb_<cls>_<type>_<rar>
    TORSO = rows({13: (9, 17), 14: (9, 17), 15: (9, 17), 16: (9, 17), 17: (9, 17), 18: (9, 17), 19: (9, 17), 20: (10, 16)})
    GORGET = rows({11: (11, 16), 12: (10, 17)})
    FAULD = [rows({21: (9, 17)}), rows({22: (9, 17)}), rows({23: (9, 17)})]
    TASSET = [rows({23: (9, 12), 24: (9, 12), 25: (9, 12)}), rows({23: (14, 17), 24: (14, 17), 25: (14, 17)})]
    THIGH = [rows({y: (9, 12) for y in range(24, 30)}), rows({y: (14, 17) for y in range(24, 30)})]
    KNEE = [rows({29: (9, 12), 30: (9, 12)}), rows({29: (14, 17), 30: (14, 17)})]
    SHIN = [rows({31: (9, 12), 32: (9, 12)}), rows({31: (14, 17), 32: (14, 17)})]
    FOOT = [rows({33: (9, 12), 34: (8, 12), 35: (9, 12)}), rows({33: (14, 18), 34: (14, 19), 35: (14, 18)})]
    FAR_UP = rows({14: (6, 8), 15: (6, 8), 16: (6, 8), 17: (6, 8)}); FAR_EL = rows({18: (6, 8), 19: (6, 8)}); FAR_LO = rows({20: (6, 8), 21: (6, 8), 22: (6, 8), 23: (7, 8)})
    NEAR_UP = rows({14: (17, 19), 15: (17, 19), 16: (17, 19), 17: (18, 20)}); NEAR_EL = rows({18: (18, 20), 19: (18, 21)}); NEAR_LO = rows({20: (20, 22), 21: (20, 22), 22: (21, 22)})
    SP_FAR = rows({12: (7, 9), 13: (6, 9), 14: (6, 9)}); SP_NEAR = rows({12: (16, 19), 13: (16, 20), 14: (17, 20), 15: (17, 20)})

    def emblem(cv, cls, rar, bk, x0=13, y0=16):
        mk = MARK[cls][rar]; mr = ramp(mk)
        if bk: return
        if cls == 'paladin':                                          # a sun with a cross through it
            for (x, y) in ((x0, y0 - 2), (x0, y0 - 1), (x0, y0), (x0, y0 + 1), (x0, y0 + 2), (x0 - 1, y0), (x0 + 1, y0)): cv.put(x, y, mr[4] if x <= x0 else mr[3], mr, 'c')
            for (x, y) in ((x0 - 1, y0 - 1), (x0 + 1, y0 + 1), (x0 + 1, y0 - 1), (x0 - 1, y0 + 1)): cv.put(x, y, mr[2], mr, 'c')
        else:                                                         # a chevron
            for i in range(3): cv.put(x0 - i, y0 + i - 1, mr[4], mr, 'c'); cv.put(x0 + i, y0 + i - 1, mr[3], mr, 'c')

    def arms(cv, S, T, rar, kind, band):
        if kind == 'mail':
            for P in (FAR_UP, FAR_EL, FAR_LO, NEAR_UP, NEAR_EL, NEAR_LO): shade(cv, P, S, 'cyl', glint=False, lip=False, tex=MAILTX)
            return
        shade(cv, FAR_UP, S, 'cyl', glint=False); shade(cv, FAR_LO, S, 'cyl', glint=False)
        shade(cv, NEAR_UP, S, 'cyl', glint=False); shade(cv, NEAR_LO, S, 'cyl', glint=False)
        shade(cv, FAR_EL, S, 'sphere', c=(6.6, 18.4), r=(2.2, 1.6)); shade(cv, NEAR_EL, S, 'sphere', c=(19.2, 18.4), r=(2.2, 1.6))
        if rar in ('epi', 'leg', 'anc'): rivet(cv, 7, 18, T); rivet(cv, 19, 18, T)

    MAILTX = lambda x, y, i: i - 1 if (x + y) % 2 == 0 and i > 1 else i
    def SCALETX(x, y, i): return i - 1 if y % 2 == 1 and (x + (y//2)) % 2 == 0 and i > 1 else (i + 1 if y % 2 == 0 and (x + (y//2)) % 2 == 1 and i < 4 else i)
    def LAMTX(x, y, i): return i - 1 if x % 2 == 1 and i > 1 else i

    def body(cls, typ, rar, bk):
        cv = Cv(); S = ramp(STEEL[cls][rar]); T = TRIM[rar]; C = ramp(CLOTH[cls][rar]); gilt = rar in ('epi', 'leg', 'anc')
        # legs first (the fauld and the tabard lie over them)
        for i in (0, 1):
            if typ == 'mail':
                shade(cv, THIGH[i] | KNEE[i] | SHIN[i], S, 'cyl', glint=False, lip=False, tex=MAILTX)
                shade(cv, KNEE[i], S, 'sphere', c=(10.5 + 5*i, 29.5), r=(2.2, 1.4))
            else:
                shade(cv, THIGH[i], S, 'cyl', c=(10.3 + 5*i, 26), r=(2.2, 4))
                shade(cv, KNEE[i], S, 'sphere', c=(10.3 + 5*i, 29.3), r=(2.2, 1.6))
                shade(cv, SHIN[i], S, 'cyl', c=(10.3 + 5*i, 32), r=(2.2, 2), glint=False)
                if not bk:                                            # a polished streak down the thigh and the greave
                    x0 = min(x for (x, y) in THIGH[i]) + 1
                    for y, t in ((25, 5), (26, 4), (27, 4), (31, 4), (32, 4)):
                        if (x0, y) in THIGH[i] | SHIN[i]: cv.put(x0, y, S[t], S, 'm')
            shade(cv, FOOT[i], S, 'hcyl', c=(10.5 + 5*i, 33.6), r=(3, 1.6))
        for y in range(25, 36): cv.put(13, y, S[0], S)
        arms(cv, S, T, rar, typ, 1)
        if typ == 'plate':
            shade(cv, TORSO, S, 'sphere', c=(12.4, 15.2), r=(5.6, 5.2))
            if not bk:
                for y in range(14, 20): cv.put(13, y, S[4] if y < 18 else S[3], S, 'm'); cv.put(14, y, S[2], S, 'm')
                cv.put(13, 14, S[5], S, 'm')
                for y, t in ((14, 5), (15, 4), (16, 4)):                  # the polished streak on the breast
                    if (10, y) in TORSO: cv.put(10, y, S[t], S, 'm')
                for x in range(10, 17): cv.put(x, 18, S[1], S, 'm'); cv.put(x, 19, S[4] if x < 13 else S[3] if x < 15 else S[2], S, 'm')
            else:
                for y in range(14, 20): cv.put(13, y, S[2], S, 'm')
            for j, P in enumerate(FAULD): shade(cv, P, S, 'hcyl', c=(12.6, 21 + j), r=(5, 1), glint=False)
            for P in TASSET: shade(cv, P, S, 'sphere', glint=False)
            if gilt: trim_edge(cv, rows({20: (10, 16)}), T); [rivet(cv, x, 22, T) for x in (10, 16)]
            if cls == 'paladin' and not bk:                            # a short tabard over the fauld
                tab = rows({y: (11, 15) for y in range(21, 27)}); shade(cv, tab, C, 'flat', metal=False); emblem(cv, cls, rar, bk, 13, 23)
        elif typ == 'mail':
            shade(cv, TORSO, S, 'sphere', c=(12.4, 15.2), r=(5.6, 5.2), glint=False, lip=False, tex=MAILTX)
            for P in FAULD: shade(cv, P, S, 'hcyl', glint=False, lip=False, tex=MAILTX)
            sur = rows({14: (10, 16), 15: (10, 16), 16: (10, 16), 17: (10, 16), 18: (10, 16), 19: (10, 16), 20: (10, 16), 21: (10, 16), 22: (10, 16),
                        23: (10, 16), 24: (10, 12), 25: (10, 12), 26: (10, 12)}) | rows({24: (14, 16), 25: (14, 16), 26: (14, 16)})
            shade(cv, sur, C, 'flat', metal=False, c=(12.6, 18), r=(4, 8)); emblem(cv, cls, rar, bk, 13, 17)
            belt = rows({21: (10, 16)}); shade(cv, belt, ramp(LEATH), 'hcyl', metal=False); rivet(cv, 13, 21, T if gilt else (190, 170, 120))
        elif typ == 'scale':
            sc = TORSO | FAULD[0] | FAULD[1] | FAULD[2] | rows({24: [(9, 12), (14, 17)], 25: [(9, 12), (14, 17)]})
            shade(cv, sc, S, 'sphere', c=(12.4, 16.5), r=(6, 7), glint=False, lip=False, foot=False, tex=SCALETX)
            belt = rows({21: (9, 17)}); shade(cv, belt, ramp(LEATH), 'hcyl', metal=False); rivet(cv, 13, 21, T if gilt else (190, 170, 120))
            if gilt: trim_edge(cv, rows({25: [(9, 12), (14, 17)]}), T)
        elif typ == 'brig':
            V = ramp(mix(CLOTH[cls][rar], (40, 30, 50), .3))
            shade(cv, TORSO | FAULD[0], V, 'sphere', metal=False, c=(12.4, 15.5), r=(5.6, 5.6))
            for y in (14, 17, 20):
                for x in range(10 + (y % 2), 17, 3): rivet(cv, x, y, T if gilt else (176, 172, 168))
            for j, P in enumerate(FAULD[1:]): shade(cv, P, S, 'hcyl', glint=False, lip=False, tex=MAILTX)
            for P in TASSET: shade(cv, P, S, 'cyl', glint=False, lip=False, tex=MAILTX)
        elif typ == 'lamellar':
            lm = TORSO | FAULD[0] | FAULD[1] | FAULD[2] | rows({24: [(9, 12), (14, 17)], 25: [(9, 12), (14, 17)]})
            shade(cv, lm, S, 'sphere', c=(12.4, 16.5), r=(6, 7), glint=False, lip=False, foot=False, tex=LAMTX)
            cr = ramp(CORD[rar])
            for y in (15, 18, 21, 24):
                for x in range(9, 18):
                    if (x, y) in lm: cv.put(x, y, cr[3] if x < 13 else cr[2], cr, 'c')
        shade(cv, GORGET, S, 'hcyl', c=(13, 11.6), r=(4, 1.4), glint=False)
        shade(cv, SP_FAR, S, 'sphere', c=(7.2, 12.6), r=(2.4, 2)); shade(cv, SP_NEAR, S, 'sphere', c=(17.6, 12.8), r=(2.8, 2.2))
        if gilt: trim_edge(cv, SP_FAR, T); trim_edge(cv, SP_NEAR, T)
        return cv.outline().im

    # ---------------------------------------------------------------- band pieces: ha_<cls>_<rar>_<band>[_p]
    def band(cls, rar, b, bk, bare):
        cv = Cv(); S = ramp(STEEL[cls][rar]); T = TRIM[rar]; gilt = rar in ('epi', 'leg', 'anc')
        kk = -.22 if bk else 0.0                                      # seen from behind the plates turn from the light
        if not bare:                                                  # over an old plain body the band brings its tabard (its own colour over the chest)
            col = (CLOTH[cls][rar] if cls == 'paladin' else (42, 64, 156) if rar == 'leg' else (150, 36, 42))
            tab = rows({13: (10, 16), 14: (10, 16), 15: (10, 16), 16: (10, 16), 17: (10, 16), 18: (10, 16), 19: (10, 16), 20: (10, 16), 21: (10, 16), 22: (10, 16), 23: (11, 15)})
            shade(cv, tab, ramp(col), 'flat', metal=False, c=(12.4, 16), r=(4, 7), k=kk)
            if not bk: emblem(cv, cls, rar, bk, 13, 17)
            else:
                for y in range(14, 23): cv.put(13, y, ramp(col)[1], ramp(col), 'c')      # the back seam
        if b >= 3:
            far = [rows({10: (6, 9), 11: (5, 10), 12: (4, 10), 13: (4, 9)}), rows({14: (4, 9), 15: (5, 8)})]
            near = [rows({10: (16, 20), 11: (15, 21), 12: (15, 22), 13: (16, 22)}), rows({14: (16, 22), 15: (17, 21)}), rows({16: (18, 21)})]
        else:
            far = [rows({11: (6, 9), 12: (5, 10), 13: (5, 9)}), rows({14: (5, 9)})]
            near = [rows({11: (16, 20), 12: (15, 21), 13: (16, 21)}), rows({14: (16, 21)}), rows({15: (17, 20)})]
        for j, P in enumerate(far): shade(cv, P, S, 'sphere' if j == 0 else 'hcyl', c=(7.4, 11.8) if j == 0 else None, r=(3.2, 2.4) if j == 0 else None, glint=j == 0 and not bk, k=kk)
        for j, P in enumerate(near): shade(cv, P, S, 'sphere' if j == 0 else 'hcyl', c=(17.8, 11.8) if j == 0 else None, r=(3.6, 2.6) if j == 0 else None, glint=j == 0 and not bk, k=kk)
        if b >= 3:                                                    # the haute-piece: a raised ridge standing at the neck
            for x, y in ((10, 10), (10, 9), (15, 10), (15, 9)): cv.put(x, y, S[4] if x < 13 else S[3], S, 'm')
            if gilt or rar == 'rar':
                for P in far + near: trim_edge(cv, P, T)
            if rar == 'anc':                                          # the blackened plate's spikes
                for x, y in ((5, 10), (20, 9), (21, 10)): cv.put(x, y, S[3], S, 'm')
            if not bare:                                              # a war belt with its buckle
                bl = rows({22: (9, 17)}); shade(cv, bl, ramp(LEATH), 'hcyl', metal=False)
                tr = ramp(T if gilt else (196, 176, 130)); cv.put(13, 22, tr[4], tr, 'm'); cv.put(14, 22, tr[3], tr, 'm')
        else:
            if gilt: trim_edge(cv, far[0], T); trim_edge(cv, near[0], T)
        # couters
        shade(cv, rows({18: (5, 8), 19: (6, 8)}), S, 'sphere', c=(6.4, 18.2), r=(2.2, 1.6), k=kk, glint=not bk)
        shade(cv, rows({18: (18, 21), 19: (19, 21)}), S, 'sphere', c=(19.4, 18.2), r=(2.2, 1.6), k=kk, glint=not bk)
        if gilt and not bk: rivet(cv, 7, 18, T); rivet(cv, 20, 18, T)
        return cv.outline().im

    # ---------------------------------------------------------------- gloves: hgl_<type>_<rar>_<band>
    def gloves(typ, rar, b):
        cv = Cv(); cls = 'knight'; S = ramp(STEEL['paladin'][rar]); T = TRIM[rar]; gilt = rar in ('epi', 'leg', 'anc')
        far_cuff = rows({18: (6, 9), 19: (6, 9)}) if b >= 2 else rows({19: (6, 9)})
        far_hand = rows({20: (6, 9), 21: (6, 9), 22: (6, 9), 23: (7, 9)})
        near_cuff = rows({17: (18, 21), 18: (18, 21)}) if b >= 2 else rows({18: (19, 21)})
        near_hand = rows({19: (19, 22), 20: (19, 22), 21: (19, 22), 22: (20, 22)})
        tex = MAILTX if typ == 'mail' else SCALETX if typ == 'scale' else LAMTX if typ == 'lamellar' else None
        if typ == 'brig':
            L = ramp(LEATH); shade(cv, far_hand, L, 'sphere', metal=False); shade(cv, near_hand, L, 'sphere', metal=False)
            shade(cv, far_cuff, S, 'hcyl'); shade(cv, near_cuff, S, 'hcyl')
            for x, y in ((7, 21), (20, 20)): rivet(cv, x, y, T if gilt else (200, 196, 190))
        else:
            shade(cv, far_hand, S, 'sphere', c=(7, 20.5), r=(2.4, 2), tex=tex); shade(cv, near_hand, S, 'sphere', c=(20, 19.5), r=(2.4, 2), tex=tex)
            shade(cv, far_cuff, S, 'hcyl', c=(7.4, 18.6), r=(2.6, 1.2)); shade(cv, near_cuff, S, 'hcyl', c=(19.4, 17.6), r=(2.6, 1.2))
            if typ == 'plate':                                        # the knuckle plate
                for x in range(6, 10): cv.put(x, 22, S[2] if x > 7 else S[3], S, 'm')
                for x in range(19, 23): cv.put(x, 21, S[2] if x > 20 else S[3], S, 'm')
        if gilt or b >= 3 and rar == 'rar': trim_edge(cv, far_cuff, T); trim_edge(cv, near_cuff, T)
        if b >= 3 and rar == 'anc': cv.put(10, 18, S[3], S, 'm'); cv.put(22, 17, S[3], S, 'm')
        return cv.outline().im

    # ---------------------------------------------------------------- boots: hbt_<type>_<rar>_<band>
    def boots(typ, rar, b, bk):
        cv = Cv(); S = ramp(STEEL['paladin'][rar]); T = TRIM[rar]; gilt = rar in ('epi', 'leg', 'anc')
        tex = MAILTX if typ == 'mail' else SCALETX if typ == 'scale' else LAMTX if typ == 'lamellar' else None
        kk = -.2 if bk else 0.0                                       # the calves turned from the light
        for i in (0, 1):
            x0 = 9 + 5*i; cxl = x0 + 1.4
            knee = rows({26: (x0, x0 + 3), 27: (x0, x0 + 3)}) if b >= 2 else rows({27: (x0, x0 + 3)})
            shin = rows({y: (x0, x0 + 3) for y in range(28, 33)})
            foot = rows({33: (x0, x0 + 3 + i), 34: (x0 - 1 + i, x0 + 3 + 2*i), 35: (x0, x0 + 3 + i)})
            if typ == 'brig':
                L = ramp(LEATH); shade(cv, shin | foot, L, 'cyl', metal=False, c=(cxl, 31), r=(2, 4), k=kk)
                for y in (29, 31): rivet(cv, x0 + 1, y, T if gilt else (200, 196, 190))
            else:
                shade(cv, shin, S, 'cyl', c=(cxl, 30), r=(2.1, 3), tex=tex, glint=typ == 'plate' and not bk, k=kk)
                if typ == 'plate' and not bk: cv.put(x0 + 1, 29, S[4], S, 'm'); cv.put(x0 + 1, 30, S[4], S, 'm')
                shade(cv, foot, S, 'hcyl', c=(cxl + i, 34), r=(3, 1.5), tex=tex if typ != 'plate' else None, k=kk)
                if typ == 'plate':
                    for x in range(x0, x0 + 4 + i): cv.put(x, 34, S[2], S, 'm') if (x, 34) in foot and x % 2 == 0 else None
            shade(cv, knee, S, 'sphere', c=(cxl, 26.8), r=(2.2, 1.5), k=kk, glint=not bk)
            if bk:                                                    # the greave's strap behind the calf
                for x in range(x0, x0 + 4): cv.put(x, 30, ramp(LEATH)[2], ramp(LEATH), 'c') if (x, 30) in shin else None
            if b >= 2 and not bk: cv.put(x0 + 3, 27, S[2], S, 'm')            # the poleyn's wing
            if gilt or b >= 3 and rar == 'rar': trim_edge(cv, knee, T)
            if b >= 3 and gilt: trim_edge(cv, rows({33: (x0, x0 + 3 + i)}), T, 'top')
        return cv.outline().im

    # ---------------------------------------------------------------- helms: hh_<cls>_<type>_<rar>[_3]
    PLUME = {'unc': (196, 52, 48), 'rar': (70, 110, 210), 'epi': (140, 80, 200), 'leg': (246, 240, 224), 'anc': (170, 30, 36)}
    def plume(cv, rar, x0=12, y0=3, crest=False, bk=False):
        Pm = ramp(PLUME[rar])
        if crest:                                                     # a fan crest along the skull
            pts = [(10, 1), (11, 0), (12, 0), (13, 0), (14, 0), (15, 1), (10, 2), (11, 1), (12, 1), (13, 1), (14, 1), (15, 2), (16, 2)]
        else:                                                         # a plume rising and falling back over the left
            pts = [(x0, y0), (x0, y0 - 1), (x0 + 1, y0 - 1), (x0 - 1, y0 - 2), (x0, y0 - 2), (x0 + 1, y0 - 2), (x0 - 2, y0 - 2), (x0 - 1, y0 - 3), (x0, y0 - 3),
                   (x0 - 3, y0 - 1), (x0 - 2, y0 - 1), (x0 - 4, y0), (x0 - 3, y0), (x0 - 4, y0 + 1)]
        for (x, y) in pts:
            i = 4 if (x + y) % 3 == 0 else 3 if x < x0 else 2
            cv.put(x, y, Pm[i], Pm, 'p')
    def helm(cls, typ, rar, b3, bk):
        cv = Cv(); S = ramp(STEEL[cls][rar]); T = TRIM[rar]; gilt = rar in ('epi', 'leg', 'anc')
        g = GLOW.get(rar)
        if typ == 'great':
            P = rows({3: (11, 16), 4: (10, 17), 5: (9, 18), 6: (9, 18), 7: (9, 18), 8: (9, 18), 9: (9, 18), 10: (9, 18), 11: (10, 17), 12: (11, 16)})
            shade(cv, P, S, 'cyl', c=(12.6, 7.5), r=(5, 5))
            shade(cv, rows({3: (11, 16), 4: (10, 17)}), S, 'sphere', c=(12.6, 4.8), r=(4.5, 2))     # the domed crown
            if not bk:
                for x in range(10, 18): cv.put(x, 7, (g if g and 11 <= x <= 16 else S[0]))                # the eye slit
                for x in range(10, 18): cv.put(x, 6, S[4] if x < 13 else S[3], S, 'm')                 # its brow
                for (x, y) in ((15, 9), (16, 9), (15, 10), (16, 10)): cv.put(x, y, S[1], S, 'm') if (x + y) % 2 else None      # the breaths
                for y in range(8, 12): cv.put(13, y, S[4], S, 'm')                                      # the face ridge
                if cls == 'paladin' or gilt:
                    tr = ramp(T if gilt else (196, 156, 78))
                    for y in range(3, 7): cv.put(13, y, tr[4], tr, 'm')
                    for x in range(11, 17): cv.put(x, 6, tr[4] if x < 13 else tr[3], tr, 'm')
            if gilt: trim_edge(cv, rows({12: (11, 16)}), T)
            if b3: plume(cv, rar, 13, 2)
        elif typ == 'sallet':
            P = rows({3: (11, 15), 4: (9, 17), 5: (8, 18), 6: (8, 18), 7: (8, 18), 8: (7, 18), 9: (6, 18)})
            shade(cv, P, S, 'sphere', c=(12, 5.4), r=(6, 4.6))
            bev = rows({9: (11, 18), 10: (10, 18), 11: (11, 17), 12: (12, 16)})
            shade(cv, bev, S, 'sphere', c=(14, 10), r=(4.4, 2.4))
            if not bk:
                for x in range(11, 19): cv.put(x, 7, (g if g and x >= 12 else S[0]))
                for x in range(12, 19): cv.put(x, 8, S[2], S, 'm')
                cv.put(16, 11, S[1], S, 'm'); cv.put(17, 10, S[1], S, 'm')
            if gilt or rar == 'rar': trim_edge(cv, rows({9: (6, 10)}), T); trim_edge(cv, rows({12: (12, 16)}), T)
            if b3: plume(cv, rar, crest=True)
        elif typ == 'kettle':
            coif = rows({6: (9, 18), 7: (9, 18), 8: (9, 18), 9: (9, 18), 10: (9, 18), 11: (10, 17), 12: (10, 17)})
            face = rows({7: (12, 16), 8: (12, 16), 9: (12, 16)}) if not bk else set()
            shade(cv, coif - face, S, 'cyl', c=(13, 9), r=(5, 4), glint=False, lip=False, tex=MAILTX)
            cap = rows({2: (11, 16), 3: (10, 17), 4: (10, 17), 5: (10, 17)})
            shade(cv, cap, S, 'sphere', c=(12.4, 3.6), r=(4, 2.6))
            brim = rows({5: (9, 18), 6: (8, 19)}) | rows({7: [(7, 8), (19, 20)]})       # a wide brim that sweeps down at the sides
            shade(cv, brim, S, 'hcyl', c=(12.6, 5.4), r=(7, 1.4), glint=False)
            if not bk:
                for x in range(10, 18): cv.put(x, 4, S[1] if x > 12 else S[2], S, 'm')       # the crease where the bowl meets the brim
            if gilt or rar == 'rar': trim_edge(cv, rows({6: (8, 19)}) | rows({7: [(7, 8), (19, 20)]}), T)
            if b3: plume(cv, rar, 16, 3)
        elif typ == 'nasal':
            cone = rows({1: (13, 14), 2: (12, 15), 3: (11, 16), 4: (10, 17), 5: (10, 17), 6: (9, 18)})
            shade(cv, cone, S, 'sphere', c=(12.6, 3.8), r=(4.4, 3.4))
            if not bk:
                for y in (7, 8, 9): cv.put(14, y, S[3] if y < 9 else S[2], S, 'm')                      # the nose bar
            if b3:                                                    # an aventail, and small wings
                av = rows({9: [(9, 10), (17, 18)], 10: [(9, 11), (16, 18)], 11: (10, 17), 12: (10, 17)})
                if bk: av = rows({7: (9, 18), 8: (9, 18), 9: (9, 18), 10: (9, 18), 11: (10, 17), 12: (10, 17)})
                shade(cv, av, S, 'cyl', glint=False, lip=False, tex=MAILTX)
                Wr = ramp(TRIM[rar] if gilt else (226, 230, 240))
                for (x, y) in ((8, 4), (7, 3), (7, 2), (8, 3), (19, 4), (20, 3), (20, 2), (19, 3)): cv.put(x, y, Wr[4] if x < 13 else Wr[3], Wr, 'c')
            trim_edge(cv, rows({6: (9, 18)}), T if (gilt or rar == 'rar') else mix(STEEL[cls][rar], (40, 36, 60), .4))
        else:                                                         # coif
            P = rows({3: (11, 16), 4: (10, 17), 5: (9, 18), 6: (9, 18), 7: (9, 18), 8: (9, 18), 9: (9, 18), 10: (9, 18), 11: (9, 18), 12: (10, 17)})
            face = rows({6: (12, 16), 7: (12, 16), 8: (12, 16), 9: (12, 16), 10: (13, 15)}) if not bk else set()
            shade(cv, P - face, S, 'sphere', c=(12.4, 6), r=(5.2, 5.4), glint=False, lip=False, tex=MAILTX)
            if b3 or gilt:                                            # a circlet over it
                tr = ramp(T if gilt else (214, 220, 236))
                for x in range(9, 19): cv.put(x, 5, tr[4] if x < 13 else tr[3], tr, 'm')
                if b3 and not bk: cv.put(13, 4, tr[5], tr, 'm'); cv.put(14, 4, tr[4], tr, 'm')
        return cv.outline().im

    OUT = {}
    for cls in ('knight', 'paladin'):
        for rar in RARS:
            for bk in (False, True):
                sfx = '_bk' if bk else ''
                for typ in ('mail', 'scale', 'brig', 'plate', 'lamellar'): OUT['hb_%s_%s_%s%s' % (cls, typ, rar, sfx)] = body(cls, typ, rar, bk)
                OUT['hb_%s_%s%s' % (cls, rar, sfx)] = body(cls, 'plate', rar, bk)
                for b in (2, 3):
                    OUT['ha_%s_%s_%d%s' % (cls, rar, b, sfx)] = band(cls, rar, b, bk, False)
                    OUT['ha_%s_%s_%d_p%s' % (cls, rar, b, sfx)] = band(cls, rar, b, bk, True)
                for typ in ('coif', 'kettle', 'nasal', 'sallet', 'great'):
                    OUT['hh_%s_%s_%s%s' % (cls, typ, rar, sfx)] = helm(cls, typ, rar, False, bk)
                    OUT['hh_%s_%s_%s_3%s' % (cls, typ, rar, sfx)] = helm(cls, typ, rar, True, bk)
                UNTYPED = {'unc': 'nasal', 'rar': 'nasal', 'epi': 'kettle', 'leg': 'great', 'anc': 'great'}
                UNTYPED3 = {'unc': 'great', 'rar': 'sallet', 'epi': 'sallet', 'leg': 'great', 'anc': 'great'}
                OUT['hh_%s_%s%s' % (cls, rar, sfx)] = helm(cls, UNTYPED[rar], rar, False, bk)
                OUT['hh_%s_%s_3%s' % (cls, rar, sfx)] = helm(cls, UNTYPED3[rar], rar, True, bk)
    for rar in RARS:
        for b in (1, 2, 3):
            for typ in ('mail', 'scale', 'brig', 'plate', 'lamellar'):
                OUT['hgl_%s_%s_%d' % (typ, rar, b)] = gloves(typ, rar, b)
                for bk in (False, True): OUT['hbt_%s_%s_%d%s' % (typ, rar, b, '_bk' if bk else '')] = boots(typ, rar, b, bk)
            for cls in ('knight', 'paladin'):
                OUT['hgl_%s_%s_%d' % (cls, rar, b)] = gloves('plate', rar, b)
                for bk in (False, True): OUT['hbt_%s_%s_%d%s' % (cls, rar, b, '_bk' if bk else '')] = boots('plate', rar, b, bk)
    # ---------------------------------------------------------------- shields: ho_<knight|cleric>_shield_<type>_<rar>_<band>, in their old windows
    FIELD = {'com': (124, 88, 52), 'unc': (112, 124, 146), 'rar': (52, 86, 190), 'epi': (118, 66, 186), 'leg': (226, 170, 60), 'anc': (64, 56, 76)}
    RIM = {'com': (98, 98, 108), 'unc': (150, 118, 76), 'rar': (214, 228, 248), 'epi': (238, 194, 90), 'leg': (255, 236, 168), 'anc': (214, 70, 46)}
    EMB = {'com': (214, 192, 148), 'unc': (232, 232, 238), 'rar': (240, 244, 252), 'epi': (250, 232, 170), 'leg': (255, 250, 232), 'anc': (226, 84, 52)}
    MFIELD = ('unc', 'leg', 'anc')

    def sh_shape(kind, w, h):
        if kind in ('buckler', 'targe') or kind == 'round':
            cx, cy = (w - 1)/2, (h - 1)/2; r = min(w, h)/2 - .15
            return {(x, y) for x in range(w) for y in range(h) if (x - cx)**2 + (y - cy)**2 <= r*r + .6}
        if kind == 'kite':
            half = [1.5, 2.5, 3.5] + [5]*5 + [5, 4, 4, 3, 3, 2, 2, 1, 1]
        elif kind == 'tower':
            half = [4] + [5]*(h - 3) + [4]
        else:                                                          # the heater
            half = [4] + [5]*7 + [4, 4, 3, 2, 1]
        P = set(); cx = (w - 1)/2
        for y, hw in enumerate(half[:h]):
            for x in range(w):
                if abs(x - cx) <= hw - .5: P.add((x, y))
        return P

    def shield(cls, kind, rar, b, bk, win):
        w, h, ox, oy = win; cv = Cv()
        P = {(x + ox, y + oy) for (x, y) in sh_shape(kind, w, h)}
        if not P: return cv.im
        xs = [p[0] for p in P]; ys = [p[1] for p in P]; cx = (min(xs) + max(xs))/2; cy = (min(ys) + max(ys))/2
        rx = (max(xs) - min(xs) + 1)/2; ry = (max(ys) - min(ys) + 1)/2
        edge = {(x, y) for (x, y) in P if any((x + dx, y + dy) not in P for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
        inner = P - edge
        Rm = ramp(RIM[rar])
        if bk:                                                        # the back: planks, the arm straps and the grip
            Wd = ramp((104, 74, 46))
            shade(cv, inner, Wd, 'sphere', metal=False, c=(cx + 1, cy + 1), r=(rx, ry), tex=lambda x, y, i: i - 1 if (x - ox) % 3 == 0 and i > 1 else i)
            L = ramp(LEATH)
            for yy in (round(cy - ry*.35), round(cy + ry*.3)):
                for x in range(min(xs) + 1, max(xs)):
                    if (x, yy) in inner: cv.put(x, yy, L[2] if x > cx else L[3], L, 'c')
        else:
            F = ramp(FIELD[rar]); metal = rar in MFIELD
            tex = (lambda x, y, i: i - 1 if (x - ox) % 3 == 0 and i > 1 else i) if rar == 'com' else None
            shade(cv, inner, F, 'sphere', metal=metal, c=(cx - .4, cy - .6), r=(rx*1.1, ry*1.1), glint=False, lip=False, foot=False, tex=tex)
            E = ramp(TRIM[rar] if b >= 3 and rar in ('rar', 'epi') else EMB[rar])       # a gilt charge at the top band where it shows against the field
            g = GLOW.get(rar)
            if kind in ('round', 'buckler', 'targe'):                  # the boss
                bs = 1 if kind != 'round' else 1.6
                boss = {(x, y) for (x, y) in inner if (x - cx)**2 + (y - cy)**2 <= bs*bs + .3}
                shade(cv, boss, ramp(RIM[rar] if rar != 'com' else (150, 150, 160)), 'sphere', c=(cx - .3, cy - .3), r=(bs + .5, bs + .5), lip=False, foot=False)
                if kind == 'targe' or b >= 2:                          # studs round it
                    for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
                        q = (round(cx + dx*rx*.62), round(cy + dy*ry*.62))
                        if q in inner: cv.put(q[0], q[1], Rm[5] if dx + dy < 0 else Rm[3], Rm, 'm')
                if b >= 3 and g: cv.put(round(cx), round(cy), g, None)
            else:
                ex, ey = round(cx), round(min(ys) + (max(ys) - min(ys))*.42)
                if cls == 'cleric':                                   # a sun
                    for (x, y) in ((ex, ey - 2), (ex, ey + 2), (ex - 2, ey), (ex + 2, ey)): cv.put(x, y, E[3], E, 'c')
                    for (x, y) in ((ex, ey), (ex - 1, ey), (ex + 1, ey), (ex, ey - 1), (ex, ey + 1)): cv.put(x, y, E[4] if x <= ex and y <= ey else E[3], E, 'c')
                    if b >= 3 and g: cv.put(ex, ey, g, None)
                else:                                                 # a cross
                    for y in range(ey - 2, ey + 4):
                        if (ex, y) in inner: cv.put(ex, y, E[4] if y < ey + 1 else E[3], E, 'c')
                    for x in (ex - 1, ex + 1): cv.put(x, ey, E[4] if x < ex else E[3], E, 'c')
                    if b >= 3 and g: cv.put(ex, ey, g, None)
        for (x, y) in edge:                                           # the rim, lit from the upper left
            s = ((cx - x)/max(1, rx)*.56 + (cy - y)/max(1, ry)*.6)
            cv.put(x, y, Rm[4] if s > .35 else Rm[3] if s > -.2 else Rm[2], Rm, 'm')
        if b >= 2 and not bk:                                         # rivets on the rim
            for (x, y) in ((min(xs) + 1, min(ys) + 1), (max(xs) - 1, min(ys) + 1)):
                if (x, y) in inner: cv.put(x, y, Rm[5], Rm, 'm')
        return cv.outline().im

    M = globals().get('META') or {}
    for n, v in M.items():
        m = re.match(r'^ho_(knight|cleric)_shield(?:_(heater|kite|round|tower|buckler|targe))?_(com|unc|rar|epi|leg|anc)(?:_([123]))?(_bk)?$', n)
        if not m: continue
        cls, kind, rar, b, bk = m.group(1), m.group(2) or 'heater', m.group(3), int(m.group(4) or 2), bool(m.group(5))
        OUT[n] = shield(cls, kind, rar, b, bk, (v[2], v[3], 13 - v[4], 34 - v[5]))
    # ---------------------------------------------------------------- the heavy sets, uniques and named pieces: the same shapes in each one's own colours
    import io, subprocess, colorsys, zlib
    def base_pages():
        """the pages as they were before this redraw (commit d71bd03f), so a set's colours are read from its own old art"""
        try:
            here = os.path.dirname(os.path.abspath(globals().get('__file__', '.'))) if '__file__' in globals() else '.'
            root = globals().get('repo', '.')
            out = []
            for f in ('atlas.png', 'atlas2.png'):
                b = subprocess.run(['git', '-C', root, 'show', 'd71bd03f:assets/' + f], capture_output=True, check=True).stdout
                out.append(Image.open(io.BytesIO(b)).convert('RGBA'))
            meta = subprocess.run(['git', '-C', root, 'show', 'd71bd03f:src/gfx/atlas-meta.js'], capture_output=True, check=True).stdout.decode()
            return out, json.loads(re.search(r'export const META = (\{.*?\});\n', meta, re.S).group(1))
        except Exception:
            return globals().get('PAGES'), M
    BP, BM = base_pages()
    def old_px(n):
        v = BM.get(n)
        if not v or not BP: return []
        pg = BP[1 if len(v) > 6 and v[6] == 1 else 0]; x, y, w, h = v[:4]
        im = pg.crop((x, y, x + w, y + h))
        return [c[:3] for c in im.getdata() if c[3] > 200 and 50 < sum(c[:3])/3 < 236]
    def palette(px):
        """the main colour (the metal) and an accent (the trim) of a piece's old art"""
        if len(px) < 8: return None, None
        q = {}
        mid = [c for c in px if 70 < sum(c)/3 < 215] or px                # the main tone from the lit middle, not the shadows
        for c in mid: k = (c[0]//32, c[1]//32, c[2]//32); q.setdefault(k, []).append(c)
        groups = sorted(q.values(), key=len, reverse=True)
        avg = lambda g: tuple(sum(c[i] for c in g)//len(g) for i in range(3))
        main = avg(groups[0]); hm, lm, sm = colorsys.rgb_to_hls(*[v/255 for v in main])
        acc = None; best = 0
        for g in groups[1:8]:
            a = avg(g); h, l, sat = colorsys.rgb_to_hls(*[v/255 for v in a])
            dh = min(abs(h - hm), 1 - abs(h - hm))*360
            score = (sat + .2)*math.sqrt(len(g))*(1 if dh > 25 or abs(l - lm) > .25 else .3)
            if score > best and sat > .2: best, acc = score, a
        return main, acc
    def with_pal(cls, rar, steel, trim, f, *a):
        keep = (STEEL['knight'][rar], STEEL['paladin'][rar], TRIM[rar], CLOTH[cls][rar], MARK[cls][rar])
        STEEL['knight'][rar] = STEEL['paladin'][rar] = steel
        if trim: TRIM[rar] = trim; MARK[cls][rar] = trim
        if trim: CLOTH[cls][rar] = trim
        try: return f(*a)
        finally: STEEL['knight'][rar], STEEL['paladin'][rar], TRIM[rar], CLOTH[cls][rar], MARK[cls][rar] = keep
    COVER = {}
    try:
        COVER = json.loads(re.search(r'export const HERO_ART = (\{.*\});', globals().get('text', ''), re.S).group(1))['cover']
    except Exception: pass
    def helm_kind(n, seed):
        cov = COVER.get(re.sub(r'_bk$', '', n)) or COVER.get(n) or 'cap'
        if re.search(r'hood|circlet|crown|lamplighter|moon|cap', n) or cov == 'open': return None
        if cov == 'full': return 'great' if seed % 2 == 0 else 'sallet'
        if cov == 'coif': return 'kettle'
        return 'nasal'
    BODY_OF = {'royalcuirass': 'plate', 'rimeforge': 'mail', 'hearthstone': 'mail', 'frostlamellar': 'lamellar'}      # (the sail brigandine is sailcloth: kept)
    PAL = {'cinder': ((66, 58, 62), (238, 106, 40)), 'dawn': ((228, 220, 198), (226, 150, 70)), 'royalcuirass': ((222, 226, 234), (62, 98, 184)),
           'rimeforge': ((112, 124, 152), (156, 176, 206)), 'rimeforge_anc': ((62, 66, 86), (214, 70, 46))}      # where the old art's own colours read wrongly from a count
    groups = {}
    for n in M:
        m = re.match(r'^st_([a-z0-9]+)_(hb|hh|ha|hgl|hbt)_(knight|paladin)_(unc|rar|epi|leg|anc)(?:_([123]))?(_bk)?$', n)
        if m: groups.setdefault((m.group(1), m.group(3), m.group(4)), []).append((n, m.group(2), m.group(5), bool(m.group(6))))
    for (st, cls, rar), items in groups.items():
        src = [n for n, k, b, bk in items if k == 'hb' and not bk] or [n for n, k, b, bk in items if k == 'ha' and not bk]
        if not src: continue                                          # a set that is only a helm keeps its own drawn helm
        steel, trim = PAL.get(st) or palette(sum((old_px(n) for n in src), []))
        if not steel: continue
        seed = zlib.crc32(st.encode())
        for n, k, b, bk in items:
            if k == 'hb': OUT[n] = with_pal(cls, rar, steel, trim, body, cls, 'plate', rar, bk)
            elif k == 'ha': OUT[n] = with_pal(cls, rar, steel, trim, band, cls, rar, int(b or 2), bk, True)
            elif k == 'hgl': OUT[n] = with_pal(cls, rar, steel, trim, gloves, 'plate', rar, int(b or 1))
            elif k == 'hbt': OUT[n] = with_pal(cls, rar, steel, trim, boots, 'plate', rar, int(b or 1), bk)
    for n in M:
        m = re.match(r'^(hb)_(knight|paladin)_(u|n)_([a-z]+?)(?:_(leg|anc))?(_bk)?$', n)          # the uniques' and named helms keep their own drawn shapes
        if not m: continue
        k, cls, un, nm, rar, bk = m.group(1), m.group(2), m.group(3), m.group(4), m.group(5) or 'epi', bool(m.group(6))
        steel, trim = PAL.get(nm + '_' + rar) or PAL.get(nm) or palette(old_px(re.sub(r'_bk$', '', n)))
        if not steel: continue
        if k == 'hb' and nm in BODY_OF: OUT[n] = with_pal(cls, rar, steel, trim, body, cls, BODY_OF[nm], rar, bk)
    return OUT

HEAVY405 = _H405()
