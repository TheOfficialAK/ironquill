# The heavy armour drawn again (iq-m5-405; the user, 12 Dec: "heavy armour looks cheap and flat. you should be able to see
# that it's cool armour even that helmet"). Exec'd by tools/art/armour405.py, which places what this draws. Every piece of
# the knight's and paladin's armour is drawn on the shared hero canvas (26x40, feet at 13,34, the joints of heroes82.py, so
# view/rig.js cuts it as before). Drawn once more after iq-m5-427 (the user, 24 Dec, on Brann: "looks like he's wearing a
# bowl and a blanket"): each piece is now a small picture laid out by hand, a row of tone letters a line (TONES), since at
# this size a shaded sphere reads as a bowl and a surcoat over the whole chest as a blanket:
#   - a knight's shape first: a helm no wider than the head with a dark slit, a gorget, pauldrons standing clear of the
#     arms, a breastplate drawn in to a belted waist, two legs with air between them, gauntlets and sabatons;
#   - the tabard hangs from the belt only, narrow and split up its middle, so it parts as they walk;
#   - mail as rings, scale as rows of tips, a brigandine as cloth with its rivets, lamellar as laced columns;
#   - rarity in the metal and its trim: plain steel (uncommon), blued steel edged in silver (rare), bright steel edged in
#     gilt (epic), bright steel with golden pauldrons, knees and brow (legendary), blackened steel with ember edges and
#     eyes that glow (ancient); the paladin's legendary cloth and plume sapphire, the knight's crimson;
#   - the power band in the pieces: band 1 small spaulders, band 2 pauldrons of two lames with elbow and knee cops, band 3
#     great pauldrons; full helms gain a falling plume, a nasal helm wings, a coif a circlet at band 3.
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
    STEEL = {'knight': {'unc': (118, 124, 140), 'rar': (104, 132, 184), 'epi': (158, 162, 186), 'leg': (184, 190, 212), 'anc': (74, 68, 88)},
             'paladin': {'unc': (140, 146, 160), 'rar': (122, 152, 204), 'epi': (176, 180, 202), 'leg': (206, 212, 230), 'anc': (86, 78, 98)}}
    TRIM = {'unc': (150, 118, 76), 'rar': (214, 228, 248), 'epi': (222, 172, 70), 'leg': (232, 176, 58), 'anc': (214, 70, 46)}
    GLOW = {'leg': (255, 226, 130), 'anc': (255, 84, 48)}
    CLOTH = {'knight': {'unc': (112, 92, 68), 'rar': (56, 82, 150), 'epi': (104, 60, 142), 'leg': (156, 40, 44), 'anc': (44, 36, 48)},
             'paladin': {'unc': (222, 210, 176), 'rar': (64, 100, 176), 'epi': (112, 66, 150), 'leg': (48, 82, 168), 'anc': (150, 30, 36)}}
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

    MAILTX = lambda x, y, i: i - 1 if (x + y) % 2 == 0 and i > 1 else i
    def SCALETX(x, y, i): return i - 1 if y % 2 == 1 and (x + (y//2)) % 2 == 0 and i > 1 else (i + 1 if y % 2 == 0 and (x + (y//2)) % 2 == 1 and i < 4 else i)
    def LAMTX(x, y, i): return i - 1 if x % 2 == 1 and i > 1 else i

    # ---------------------------------------------------------------- the figure drawn by hand (428; the user, 24 Dec, on Brann:
    # "looks like he's wearing a bowl and a blanket"): every piece a small drawing in tones, one character a pixel, so each
    # plate has its own lit edge and its own dark seam. The rig takes the rows 17, 19, 27, 29 and 31 out of every figure
    # (view/rigdata.js PROP), so those are never drawn here but copied from the row above. 0 to 5 the steel, outline to glint;
    # m to r the trim's metal in the same steps; A to F the cloth; G to L the plume; w x y leather; k the dark of a slit;
    # g its glow, dark where the piece has none
    TONES = {c: ('S', i) for i, c in enumerate('012345')}
    for keys, k in (('mnopqr', 'T'), ('ABCDEF', 'C'), ('GHIJKL', 'P')): TONES.update({c: (k, i) for i, c in enumerate(keys)})
    TONES.update({'w': ('L', 1), 'x': ('L', 2), 'y': ('L', 3)})
    CUT = (17, 19, 27, 29, 31)
    def draw(im, spec, pal, tex=None, dx=0):
        """lay a drawing {row: (first column, tones)} on the layer in the piece's own colours"""
        px = im.load(); full = dict(spec)
        for y in CUT:
            if y not in full and y - 1 in full and any(r > y for r in spec): full[y] = full[y - 1]
        for y, runs in full.items():
            for x0, s in (runs if isinstance(runs, list) else [runs]):
                for i, ch in enumerate(s):
                    x = x0 + i + dx
                    if ch == '.' or not (0 <= x < W and 0 <= y < H): continue
                    if ch == 'k' or ch == 'g' and not pal.get('g'): c = mix(pal['S'][0], (14, 11, 24), .55)
                    elif ch == 'g': c = pal['g']
                    else:
                        k, t = TONES[ch]
                        if tex and k == 'S' and 0 < t < 5: t = max(1, min(5, tex(x, y, t)))
                        c = pal[k][t]
                    px[x, y] = tuple(c) + (255,)
        return im
    def pal_of(cls, rar):
        """a calling's colours at a rarity: plain steel has no trim of its own, legendary plate is bright steel under gold"""
        S = ramp(STEEL[cls][rar]); T = ramp(TRIM[rar]) if rar != 'unc' else [S[0], S[0], S[1], S[2], S[3], S[4]]
        return {'S': S, 'T': T, 'C': ramp(CLOTH[cls][rar]), 'P': ramp((56, 104, 214) if cls == 'paladin' and rar == 'leg' else PLUME[rar]), 'L': ramp(LEATH), 'g': GLOW.get(rar)}
    def gold(p, rar):
        """the raised pieces (pauldrons, knees, cuffs) in the trim's metal on legendary plate, edged pale"""
        return dict(p, S=p['T'], T=ramp(mix(TRIM[rar], (255, 252, 240), .62))) if rar == 'leg' else p
    PLUME = {'unc': (196, 52, 48), 'rar': (70, 110, 210), 'epi': (140, 80, 200), 'leg': (214, 44, 48), 'anc': (170, 30, 36)}

    LEGS = {24: (8, '0344200342210'), 25: (8, '0344200332210'), 26: (9, '034200342.'), 28: (9, '0343003420'), 30: (9, '0342003420'), 32: (9, '0242003420'),
            33: (9, '03420034210'), 34: (8, '0344200344210'), 35: (8, '0111100011110')}
    LEGS_BK = {24: (8, '0233200233210'), 25: (8, '0233200232210'), 26: (9, '023200232.'), 28: (9, '0232002320'), 30: (9, '0231002310'), 32: (9, '0221002210'),
               33: (9, '02310023210'), 34: (9, '023210022210'), 35: (9, '011110001110')}
    ARMS = {12: [(6, '0332'), (17, '3320')], 13: [(5, '03442'), (17, '34420')], 14: [(5, '03432'), (17, '24332.')], 15: [(5, '0221'), (18, '02210')], 16: [(5, '0342'), (18, '03420')],
            18: [(5, '0453'), (18, '03420')], 20: [(5, '0232'), (18, '03420')], 21: [(5, '0232'), (19, '0342')], 22: [(5, '0121'), (19, '0232')]}
    CHEST = {  # the torso by how it is made, from the gorget to the hips: broad at the breast, drawn in at the waist
        'plate': {11: (10, '0244310'), 12: (10, '1233211'), 13: (9, '034452210'), 14: (9, '045453321'), 15: (9, '044453221'), 16: (9, '013342210'), 18: (9, '002442100'), 20: (9, '0wyyqpyw0'),
                  21: (9, '034432210'), 22: (9, '011111110'), 23: (8, '02443033210')},
        'mail': {11: (10, '0233210'), 12: (10, '1232211'), 13: (9, '032DED210'), 14: (9, '03DEEDC10'), 15: (9, '03DEEDC10'), 16: (9, '03DEDDC10'), 18: (9, '00DEDC100'), 20: (9, '0wyyqpyw0'),
                 21: (9, '03DEDCC10'), 22: (9, '03DEDCC10'), 23: (8, '033DE0DC210'), 24: (8, '023DD0DC210'), 25: (8, '0.2CD0CB10')},
        'scale': {11: (10, '0233210'), 12: (10, '1233211'), 13: (9, '034432210'), 14: (9, '034433210'), 15: (9, '034432210'), 16: (9, '023332210'), 18: (9, '003332100'), 20: (9, '0wyyqpyw0'),
                  21: (9, '034332210'), 22: (9, '033332210'), 23: (8, '03333032210'), 24: (8, '02222022210')},
        'brig': {11: (10, '0233210'), 12: (10, '1233211'), 13: (9, '0DEEEDDC0'), 14: (9, '0EqEEqDq0'), 15: (9, '0DEEDDCB0'), 16: (9, '0DqEDqCp0'), 18: (9, '00DEDCB00'), 20: (9, '0wyyqpyw0'),
                 21: (9, '0EqEDqCp0'), 22: (9, '0CDDCCBB0'), 23: (8, '03343033210')},
        'lamellar': {11: (10, '0233210'), 12: (10, '1233211'), 13: (9, '034343210'), 14: (9, '0DEDEDCB0'), 15: (9, '034343210'), 16: (9, '023232110'), 18: (9, '00EDDCB00'), 20: (9, '0wyyqpyw0'),
                     21: (9, '034343210'), 22: (9, '0EDEDCCB0'), 23: (8, '03434032320')}}
    BACK = {11: (10, '0122210'), 12: (10, '1233211'), 13: (9, '023323210'), 14: (9, '033323210'), 15: (9, '023323210'), 16: (9, '012212110'), 18: (9, '002322100'), 20: (9, '0wxxwxxw0'),
            21: (9, '023323210'), 22: (9, '011111110'), 23: (8, '02332032210')}
    def body(cls, typ, rar, bk):
        im = Image.new('RGBA', (W, H)); p = pal_of(cls, rar)
        tex = {'mail': MAILTX, 'scale': SCALETX}.get(typ)
        draw(im, LEGS_BK if bk else LEGS, p, MAILTX if typ == 'mail' else None)
        draw(im, ARMS, p, MAILTX if typ in ('mail', 'brig') else tex)
        if bk: draw(im, BACK, dict(p, S=p['C']) if typ in ('mail', 'brig') else p, tex if typ != 'mail' else None)
        else: draw(im, CHEST[typ], p, tex)
        if typ == 'plate' and rar != 'unc' and not bk:                  # the breast edged in the trim, the calling's mark upon it
            draw(im, {12: (10, '1qrqpo1'), 18: (9, '00pqpo00')}, p)
            draw(im, {13: (13, 'q'), 14: (12, 'qrp'), 15: (13, 'q'), 16: (13, 'p')} if cls == 'paladin' else {14: (13, 'r'), 15: (12, 'q.p'), 16: (11, 'q...o')}, p)
        return im

    # the band's pieces: the shoulders' great plates over the arms, the elbows, and at the belt a narrow tabard slit to the hem
    PAULD = {2: {11: [(5, '03443'), (16, '34432')], 12: [(4, '0454321'), (16, '1454320')], 13: [(4, '0443210'), (16, '0344320')], 14: [(4, '0qqpo0'), (16, '0qqppo0')], 15: [(4, '02321'), (18, '233210')], 16: [(5, '0110'), (18, '01110')]},
             3: {9: [(8, '45'), (16, '43')], 10: [(5, '03442'), (15, '2.34420')], 11: [(4, '0454431'), (15, '14544310')], 12: [(3, '04543320'), (15, '045443210')], 13: [(3, '0qrqqp0'), (15, '0qrqqppo0')],
                 14: [(3, '0334210'), (16, '03443210')], 15: [(4, '0qqpo'), (17, '0qqppo0')], 16: [(4, '01110'), (18, '011110')]}}
    PAULD_BK = {2: {11: [(5, '02332'), (16, '23321')], 12: [(4, '0233321'), (16, '1233210')], 13: [(4, '0233210'), (16, '0233210')], 14: [(4, '0oppo0'), (16, '0oppon0')], 15: [(4, '02221'), (18, '122210')], 16: [(5, '0110'), (18, '01110')]},
                3: {9: [(8, '23'), (16, '32')], 10: [(5, '02332'), (15, '2.23320')], 11: [(4, '0233321'), (15, '12333210')], 12: [(3, '02333220'), (15, '023332210')], 13: [(3, '0opppo0'), (15, '0oppppoo0')],
                    14: [(3, '0223210'), (16, '02332210')], 15: [(4, '0oppo'), (17, '0opppo0')], 16: [(4, '01110'), (18, '011110')]}}
    ELBOW = {18: [(4, '0453'), (18, '03442')], 20: [(5, '0121'), (18, '0121')]}
    TABARD = {21: (11, 'DEDDC'), 22: (11, 'DqrpC'), 23: (11, 'EDqDC'), 24: (11, 'ED0DC'), 25: (11, 'DD0DC'), 26: (11, 'DC.CB'), 28: (11, 'qp.po')}
    TABARD_BK = {21: (11, 'CDDDC'), 22: (11, 'CDCDC'), 23: (11, 'CDBDC'), 24: (11, 'CD0CC'), 25: (11, 'CD0CB'), 26: (11, 'CC.CB'), 28: (11, 'pp.oo')}
    def band(cls, rar, b, bk, bare):
        im = Image.new('RGBA', (W, H)); p = pal_of(cls, rar)
        if not bare and cls == 'knight' and b == 2:                     # over a plain breastplate a riveted brigandine in a colour of its own (the user, 11 Nov): crimson, royal blue under gold
            p = dict(p, C=ramp((52, 84, 196) if rar == 'leg' else (166, 40, 52)))
            draw(im, {y: v for y, v in (BACK if bk else CHEST['brig']).items() if 13 <= y <= 22}, dict(p, S=p['C']) if bk else p)
        if not bare: draw(im, TABARD_BK if bk else TABARD, p)
        q = gold(p, rar)
        draw(im, (PAULD_BK if bk else PAULD)[b], q); draw(im, ELBOW, q)
        if rar == 'anc' and b >= 3: draw(im, {10: [(4, '3'), (22, '2')], 9: [(3, '4'), (23, '3')]}, p)      # the blackened plate's spikes
        return im

    def gloves(typ, rar, b):
        im = Image.new('RGBA', (W, H)); p = pal_of('paladin', rar); tex = {'mail': MAILTX, 'scale': SCALETX, 'lamellar': LAMTX}.get(typ)
        hand = {21: [(5, '03432'), (19, '03443')], 22: [(5, '04321'), (19, '0343')], 23: [(6, '011'), (20, '011')]}
        draw(im, hand, dict(p, S=p['L']) if typ == 'brig' else p, tex)
        cuff = {18: [(4, '03442'), (18, '03443')], 20: [(5, '0342'), (18, '03440')]} if b >= 2 else {20: [(5, '0342'), (18, '03420')]}
        draw(im, cuff, gold(p, rar))
        if b >= 3: draw(im, {18: [(4, '0qrqp'), (18, '0qrqp')]}, gold(p, rar))
        return im

    def boots(typ, rar, b, bk):
        im = Image.new('RGBA', (W, H)); p = pal_of('paladin', rar); tex = {'mail': MAILTX, 'scale': SCALETX, 'lamellar': LAMTX}.get(typ)
        q = dict(p, S=p['L']) if typ == 'brig' else p; src = LEGS_BK if bk else LEGS
        draw(im, {y: v for y, v in src.items() if y >= 30}, q, tex)
        knee = {26: (9, '034200342.'), 28: (8, '034420034420')} if b >= 2 else {28: (9, '0342003420')}
        draw(im, {y: (x, t.replace('4', '3')) for y, (x, t) in knee.items()} if bk else knee, gold(p, rar))
        if b >= 3: draw(im, {30: (10, 'qp..qp') if not bk else (10, 'po..po'), 33: (10, 'qp..qqp')}, p)
        return im

    # ---------------------------------------------------------------- helms: each sits on the head and tapers to the neck
    HELM = {
        'great': {2: (11, '023310'), 3: (10, '03455210'), 4: (9, '0345543210'), 5: (9, '0345543210'), 6: (9, '0pqqrrqpo0'), 7: (9, '02kgqpgk10'), 8: (9, '0344qp3210'), 9: (9, '0344qp2k20'), 10: (10, '034qp3k0'), 11: (11, '03qp20'), 12: (12, '0110')},
        'sallet': {2: (11, '013310'), 3: (10, '03445210'), 4: (9, '0345443210'), 5: (9, '0345443210'), 6: (9, '0qqrrqqppo'), 7: (9, '03kkgkkgk0'), 8: (9, '02344544320'), 9: (9, '01334443k20'), 10: (10, '0123332k0'), 11: (11, '0122210'), 12: (12, '01110')},
        'kettle': {2: (12, '0330'), 3: (10, '02344210'), 4: (10, '03454320'), 5: (9, '0344443210'), 6: (7, '0qrrrrqqqppo0'), 7: (8, '0110......01'), 8: (9, '021.....10'), 9: (9, '022.....10'), 10: (9, '0232...210'), 11: (10, '02332210'), 12: (11, '011110')},
        'nasal': {1: (13, '00'), 2: (12, '0340'), 3: (11, '034520'), 4: (10, '03455210'), 5: (9, '0345543210'), 6: (9, '0qqrrrqqp0'), 7: (9, '034..42.20'), 8: (9, '033..42.20'), 9: (9, '032..31.20'), 10: (9, '032.....10'), 11: (10, '021...10'), 12: (11, '0...0')},
        'coif': {2: (11, '023320'), 3: (10, '02344320'), 4: (9, '0344443210'), 5: (9, '0344443210'), 6: (9, '0333332210'), 7: (9, '032.....20'), 8: (9, '032.....20'), 9: (9, '032.....20'), 10: (9, '0332...210'), 11: (9, '0233322210'), 12: (10, '01222110')}}
    HELM_BK = {
        'great': {2: (11, '022210'), 3: (10, '02332210'), 4: (9, '0233322110'), 5: (9, '0233322110'), 6: (9, '0oppppoon0'), 7: (9, '0233322110'), 8: (9, '0233322110'), 9: (9, '0223322110'), 10: (10, '02322110'), 11: (11, '012110'), 12: (12, '0110')},
        'sallet': {2: (11, '012210'), 3: (10, '02333210'), 4: (9, '0233432110'), 5: (9, '0233432110'), 6: (9, '0opppqpoon'), 7: (9, '0233332110'), 8: (8, '023333221110'), 9: (8, '011111111100'), 10: (10, '01222110'), 11: (11, '012110'), 12: (12, '0110')},
        'kettle': {2: (12, '0220'), 3: (10, '02333210'), 4: (10, '02333210'), 5: (9, '0233332110'), 6: (7, '0oppppppooon0'), 7: (8, '011111111110'), 8: (9, '0223222110'), 9: (9, '0223222110'), 10: (9, '0222222110'), 11: (10, '01222110'), 12: (11, '011110')},
        'nasal': {1: (13, '00'), 2: (12, '0230'), 3: (11, '023310'), 4: (10, '02333210'), 5: (9, '0233332110'), 6: (9, '0oppppoon0'), 7: (9, '0122222110'), 8: (9, '0222222110'), 9: (9, '0222222110'), 10: (9, '0122222110'), 11: (10, '01222110'), 12: (11, '011110')},
        'coif': {2: (11, '022210'), 3: (10, '02333210'), 4: (9, '0233332110'), 5: (9, '0233332110'), 6: (9, '0233322110'), 7: (9, '0233322110'), 8: (9, '0233322110'), 9: (9, '0233322110'), 10: (9, '0223222110'), 11: (9, '0122222110'), 12: (10, '01222110')}}
    # what the top band adds: a horsehair crest falling behind, a tall plume, a sweep of feathers, wings, a circlet
    TOP = {'great': {0: (9, 'GJKLKJG'), 1: (7, 'GJKLKKJIHG'), 2: (6, 'GJKKJIHG'), 3: (5, 'GIJKIHG'), 4: (5, 'GIJIHG'), 5: (5, 'GHIIG'), 6: (5, 'GHHG'), 7: (6, 'GG')},
           'sallet': {0: (8, 'GJKKJG'), 1: (6, 'GJKLKKJIG'), 2: (5, 'GJKLJIHG'), 3: (5, 'GJKJIHG'), 4: (4, 'GIJJHG'), 5: (4, 'GIJIG'), 6: (4, 'GHIHG'), 7: (5, 'GHG'), 8: (5, 'GG')},
           'kettle': {0: (6, 'GJKKJG'), 1: (5, 'GJKLKJIG'), 2: (5, 'GIJKJIHG'), 3: (6, 'GHIIHHG'), 4: (8, 'GGG')},
           'nasal': {0: [(6, '0'), (20, '0')], 1: [(5, '0q0'), (19, '0q0')], 2: [(5, '0rq0'), (18, '0qp0')], 3: [(5, '0rrq0'), (17, '0qqp0')], 4: [(6, '0rrq0'), (17, '0qpo0')], 5: [(7, '0qp'), (17, 'ppo0')]},
           'coif': {3: [(10, 'q'), (13, 'r'), (16, 'p')], 4: (9, 'mrqqrqqpqm'), 5: (9, 'mppqrpppom')}}
    def helm(cls, typ, rar, b3, bk):
        im = Image.new('RGBA', (W, H)); p = pal_of(cls, rar)
        if b3 and typ in ('great', 'sallet', 'kettle') and not bk: draw(im, TOP[typ], p)
        draw(im, (HELM_BK if bk else HELM)[typ], p, MAILTX if typ == 'coif' else None)
        if b3 and (typ in ('nasal', 'coif') or bk): draw(im, TOP[typ], p)
        return im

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
