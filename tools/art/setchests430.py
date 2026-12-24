# Every item set's chest as it is worn (24 Dec, the user: "Yes, show set chests"): one body a set, hb_set_<id> and its back,
# the same on any calling who puts it on, drawn to match the suit on the set's showpiece stand. What a set wears, and in
# which colours, is read from the stand's own table (src/view/setmodel.js DRESS: the form first, plate, brigandine,
# lamellar, jerkin, coat or robe, then what it carries) and src/sim/setdata.js, so the two cannot drift apart. As in
# heavy405.py each form is a small picture laid out by hand, a row of tone letters a line, on the shared hero canvas
# (26x40, feet at 13,34); the rows 17, 19, 27, 29 and 31 are taken out by the rig (view/rigdata.js PROP) and so only copied.
# It lays them in the free room of page 2, taking out first the set bodies and bands nobody wears any more (st_<set>_hb_, _ha_)
# and its own last run, so it can be run again after any change:   python3 tools/art/setchests430.py <repo> [--look <png>]
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image
repo = os.path.abspath(sys.argv[1]); look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else None
JS = "Promise.all([import('%s/src/view/setmodel.js'), import('%s/src/sim/setdata.js')]).then(([M, D]) => { const o = {}; for (const [k, S] of Object.entries(D.SETS)){ const p = S.pieces.findIndex(q => q[0] === 'chest'); if (p >= 0) o[k] = [S.col, ...M.DRESS[k].c.slice(1), M.DRESS[k].p[p]]; } console.log(JSON.stringify(o)); })" % (repo, repo)
CHESTS = json.loads(subprocess.check_output(['node', '-e', JS]))
W, H, CUT = 26, 40, (17, 19, 27, 29, 31)
def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
def mix(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i])*t)) for i in range(3))
def ramp(c, metal=False):
    """outline, dark, mid-dark, mid, light, glint: violet in the dark and warm in the light, as the stand's ramps are"""
    dk, lt = (18, 12, 34), (255, 250, 236) if metal else (255, 244, 216)
    if sum(c) < 150: c = mix(c, (120, 116, 150), .16)      # (a near-black cloth lifted, so its folds still read on a dungeon's floor)
    return [mix(c, dk, .76), mix(c, dk, .5), mix(c, dk, .24), c, mix(c, lt, .3 if not metal else .42), mix(c, lt, .56 if not metal else .8)]
# 0 to 5 the set's colour, outline to glint; m to r its trim; A to F its second colour; G to L the hose under it; w x y leather; g h i its stones' light, bright, half, dim
TONES = {c: (k, i) for keys, k in (('012345', 'S'), ('mnopqr', 'T'), ('ABCDEF', 'C'), ('GHIJKL', 'P')) for i, c in enumerate(keys)}
TONES.update({'w': ('L', 1), 'x': ('L', 2), 'y': ('L', 3), 'g': ('g', 0), 'h': ('g', 1), 'i': ('g', 2)})
def draw(im, spec, pal, over=False):
    """lay a drawing {row: (first column, tones)}; over: only upon what is already there (a pattern on the cloth)"""
    px = im.load(); full = dict(spec)
    for y in CUT:
        if y not in full and y - 1 in full and (over or any(r > y for r in spec)): full[y] = full[y - 1]
    for y, runs in full.items():
        for x0, s in (runs if isinstance(runs, list) else [runs]):
            for i, ch in enumerate(s):
                x = x0 + i
                if ch in '. ' or not 0 <= x < W or over and px[x, y][3] == 0: continue
                k, t = TONES[ch]; px[x, y] = tuple(pal[k][t]) + (255,)
    return im

# ------------------------------------------------------------------ the forms, front and back
HOSE = {24: (9, 'GJKIGIJHG'), 25: (9, 'GJKIGIJHG'), 26: (9, 'GJKHGIJHG'), 28: (9, 'GIJHGIIHG'), 30: (9, 'GIJHGHIHG'), 32: (9, 'GwxwGwxwG'), 33: (9, 'GxywGwxxwG'), 34: (8, 'GxyxwGwxxwG'), 35: (8, 'GGGGG.GGGGG')}
HOSE_BK = {24: (9, 'GIJHGIIHG'), 25: (9, 'GIJHGIIHG'), 26: (9, 'GIJHGIIHG'), 28: (9, 'GHIHGHIHG'), 30: (9, 'GHIHGHHHG'), 32: (9, 'GwxwGwxwG'), 33: (9, 'GwxwGwxxwG'), 34: (9, 'GwxwGwwxwG'), 35: (8, 'GGGGG.GGGGG')}
GREAVE = {24: (8, '0233100232110'), 25: (8, '0233100232110'), 26: (9, '023200232.'), 28: (9, '0pq2002qp0'), 30: (9, '0243002420'), 32: (9, '0232002320'), 33: (9, '02320023210'), 34: (8, '0234200234210'), 35: (8, '0000000000000')}
GREAVE_BK = {24: (8, '0123100122100'), 25: (8, '0123100122100'), 26: (9, '012200122.'), 28: (9, '0op1001po0'), 30: (9, '0132001310'), 32: (9, '0121001210'), 33: (9, '01210012210'), 34: (8, '0123200122210'), 35: (8, '0000000000000')}
PLATED = {12: [(6, '0453'), (16, '35430')], 13: [(5, '035542'), (16, '0455430')], 14: [(5, '0qqrp0'), (16, '0qrqpo0')], 15: [(5, '0343'), (17, '024420')], 16: [(6, '0qpo'), (18, '0qqo')], 18: [(6, '0243'), (18, '0342')], 20: [(6, '0qro'), (18, '0qrp')], 21: [(6, '0343'), (19, '0343')], 22: [(6, '0121'), (19, '0232')]}
PLATED_BK = {12: [(6, '0332'), (16, '24320')], 13: [(5, '024431'), (16, '0344320')], 14: [(5, '0pppo0'), (16, '0pqpoo0')], 15: [(5, '0233'), (17, '023310')], 16: [(6, '0poo'), (18, '0ppo')], 18: [(6, '0132'), (18, '0231')], 20: [(6, '0pqo'), (18, '0pqo')], 21: [(6, '0232'), (19, '0232')], 22: [(6, '0121'), (19, '0121')]}
CAPPED = {12: [(6, '0344'), (17, '4430')], 13: [(5, '034453'), (16, '0355430')], 14: [(5, '0122210'), (16, '0122210')], 15: [(5, '0343'), (17, '024320')], 16: [(6, '0121'), (18, '0121')], 18: [(6, '0JKI'), (18, '0JJH')], 20: [(6, '0IJH'), (18, '0JJH')], 21: [(6, 'oqpo'), (19, 'opqo')]}
CAPPED_BK = {12: [(6, '0233'), (17, '3320')], 13: [(5, '023342'), (16, '0244320')], 14: [(5, '0111100'), (16, '0111100')], 15: [(5, '0232'), (17, '013210')], 16: [(6, '0111'), (18, '0111')], 18: [(6, '0IJH'), (18, '0IIH')], 20: [(6, '0HIH'), (18, '0IIH')], 21: [(6, 'nppo'), (19, 'nppo')]}
SLEEVED = {12: [(6, '0344'), (17, '4430')], 13: [(6, '0454'), (17, '34430')], 14: [(6, '0343'), (17, '24430')], 15: [(6, '0343'), (17, '02430')], 16: [(6, '0342'), (18, '0341')], 18: [(6, '0342'), (18, '0341')], 20: [(5, '03432'), (18, '03431')], 21: [(5, 'oqrqo'), (18, 'opqqo')]}
SLEEVED_BK = {12: [(6, '0233'), (17, '3320')], 13: [(6, '0343'), (17, '23320')], 14: [(6, '0232'), (17, '13320')], 15: [(6, '0232'), (17, '01320')], 16: [(6, '0231'), (18, '0231')], 18: [(6, '0231'), (18, '0231')], 20: [(5, '02321'), (18, '02321')], 21: [(5, 'npqpo'), (18, 'nppqo')]}
WIDE = {12: [(6, '0344'), (17, '4430')], 13: [(5, '03454'), (17, '34430')], 14: [(5, '03443'), (17, '24430')], 15: [(5, '03443'), (17, '024430')], 16: [(5, '03432'), (18, '03430')], 18: [(4, '034432'), (18, '034320')], 20: [(4, '034432'), (18, '034432')], 21: [(4, '0qrqqo'), (18, '0qrqqo')], 22: [(5, '000'), (20, '000')]}
WIDE_BK = {12: [(6, '0233'), (17, '3320')], 13: [(5, '02343'), (17, '23320')], 14: [(5, '02332'), (17, '13320')], 15: [(5, '02332'), (17, '013320')], 16: [(5, '02321'), (18, '02320')], 18: [(4, '023321'), (18, '023210')], 20: [(4, '023321'), (18, '023321')], 21: [(4, '0pqpoo'), (18, '0pqpoo')], 22: [(5, '000'), (20, '000')]}
BELT, BELT_BK = {20: (9, '0wyyrqyw0')}, {20: (9, '0wxxwxxw0')}
FORMS = {
    'plate': (GREAVE, GREAVE_BK, PLATED, PLATED_BK,
              {11: (10, '0qrqpo0'), 12: (10, '1344321'), 13: (9, '045543210'), 14: (9, '045544310'), 15: (9, '035543210'), 16: (9, '013443210'), 18: (9, '003442100'), 20: (9, '0wyyrqyw0'), 21: (9, '034443210'), 22: (8, '0qqpppqpoo0'), 23: (8, '03454043320'), 24: (8, '0qqpo0pqpo0')},
              {11: (10, '0opqpo0'), 12: (10, '1233211'), 13: (9, '023423210'), 14: (9, '034423310'), 15: (9, '023423210'), 16: (9, '012312110'), 18: (9, '002321100'), 20: (9, '0wxxwxxw0'), 21: (9, '023332210'), 22: (8, '0opppppooo0'), 23: (8, '02333032210'), 24: (8, '0oppo0oppo0')}),
    'brigandine': (HOSE, HOSE_BK, PLATED, PLATED_BK,
                   {11: (10, '0qrqpo0'), 12: (10, '1343321'), 13: (9, '034443210'), 14: (9, '03r4r3p10'), 15: (9, '034443210'), 16: (9, '02r3q2p10'), 18: (9, '003332100'), 20: (9, '0wyyrqyw0'), 21: (9, '03r4r3p10'), 22: (8, '0DEFEDEDCB0'), 23: (8, '0DEFEDEDCB0'), 24: (8, '0CDEDCDDCB0'), 25: (8, '00B00A0B000')},
                   {11: (10, '0opqpo0'), 12: (10, '1233211'), 13: (9, '023333210'), 14: (9, '02q3q3p10'), 15: (9, '023333210'), 16: (9, '01q2p2o10'), 18: (9, '002322100'), 20: (9, '0wxxwxxw0'), 21: (9, '02q3q3p10'), 22: (8, '0CDEDCDDCB0'), 23: (8, '0CDEDCDDCB0'), 24: (8, '0BCDCBCCBA0'), 25: (8, '00B00A0B000')}),
    'lamellar': (HOSE, HOSE_BK, PLATED, PLATED_BK,
                 {11: (10, '0qrqpo0'), 12: (10, '1454321'), 13: (9, '012121110'), 14: (9, '045543320'), 15: (9, '012121110'), 16: (9, '034443210'), 18: (9, '001211100'), 20: (9, '0wyyrqyw0'), 21: (9, '034443210'), 22: (8, '01212121110'), 23: (8, '04554543320'), 24: (8, '01212121110'), 25: (8, '0pqqpppqpo0')},
                 {11: (10, '0opqpo0'), 12: (10, '1343211'), 13: (9, '011111110'), 14: (9, '034433210'), 15: (9, '011111110'), 16: (9, '023332110'), 18: (9, '001111100'), 20: (9, '0wxxwxxw0'), 21: (9, '023332210'), 22: (8, '01111111110'), 23: (8, '03443432210'), 24: (8, '01111111110'), 25: (8, '0oppooopoo0')}),
    'jerkin': (HOSE, HOSE_BK, CAPPED, CAPPED_BK,
               {11: (10, '0pqpon0'), 12: (10, '1340321'), 13: (9, '034404210'), 14: (9, '0344q3210'), 15: (9, '034403210'), 16: (9, '0234q2110'), 18: (9, '003402100'), 20: (9, '0wyyrqyw0'), 21: (9, '034403210'), 22: (8, '03443033210'), 23: (8, '0qp3q0q2po0'), 24: (8, '0.0q0.0p0.0')},
               {11: (10, '0oppoo0'), 12: (10, '1233211'), 13: (9, '023432210'), 14: (9, '023432210'), 15: (9, '023432210'), 16: (9, '012332110'), 18: (9, '002321100'), 20: (9, '0wxxwxxw0'), 21: (9, '023432210'), 22: (8, '02334322110'), 23: (8, '0po2p2p1oo0'), 24: (8, '0.0p0.0o0.0')}),
    'coat': (HOSE, HOSE_BK, SLEEVED, SLEEVED_BK,
             {11: (10, '0pqrpo0'), 12: (10, '1344021'), 13: (9, '034440210'), 14: (9, '03444r210'), 15: (9, '034440210'), 16: (9, '02344q110'), 18: (9, '003440100'), 20: (9, '0wyyrqyw0'), 21: (9, '034440210'), 22: (8, '03444032210'), 23: (8, '03444032210'), 24: (8, '03443043210'), 25: (7, '034430.043210'), 26: (7, '034320.043210'), 28: (7, 'oqqpo..oqqpo')},
             {11: (10, '0oppoo0'), 12: (10, '1233211'), 13: (9, '023432210'), 14: (9, '023432210'), 15: (9, '023432210'), 16: (9, '012332110'), 18: (9, '002321100'), 20: (9, '0wxxwxxw0'), 21: (9, '023432210'), 22: (8, '02343232110'), 23: (8, '02343032110'), 24: (8, '02343032110'), 25: (7, '0234320232110'), 26: (7, '0234310232110'), 28: (7, 'oppqpooppqpoo')}),
    'robe': ({}, {}, WIDE, WIDE_BK,
             {11: (10, '0pqrpo0'), 12: (10, '1344321'), 13: (9, '034443210'), 14: (9, '034443210'), 15: (9, '034443210'), 16: (9, '023442110'), 18: (9, '003432100'), 20: (9, '0CEFrEDB0'), 21: (9, '034243210'), 22: (9, '034243210'), 23: (8, '03424432310'), 24: (8, '03424432310'), 25: (8, '03424432310'), 26: (8, '034244324210'), 28: (7, '0342443242210'), 30: (7, '0341443142210'), 32: (7, '0341343132210'), 33: (7, '0qqpqrqpqppo0'), 34: (7, '00n0oopo0n000'), 35: (9, '0ww0.0www0')},
             {11: (10, '0oppoo0'), 12: (10, '1233211'), 13: (9, '023432210'), 14: (9, '023432210'), 15: (9, '023432210'), 16: (9, '012332110'), 18: (9, '002321100'), 20: (9, '0BDEDDCB0'), 21: (9, '023132210'), 22: (9, '023132210'), 23: (8, '02313321210'), 24: (8, '02313321210'), 25: (8, '02313321210'), 26: (8, '023133213110'), 28: (7, '0231332131110'), 30: (7, '0230332031110'), 32: (7, '0230232021110'), 33: (7, '0ppoppqpoppo0'), 34: (7, '00n0oooo0n000'), 35: (9, '0ww0.0www0')})}

# ------------------------------------------------------------------ what a chest carries, laid over its form: front, back
CARRY = {
    'cross': ({13: (12, 'qrq'), 14: (11, 'qrrqp'), 15: (12, 'qrp'), 16: (13, 'q'), 18: (13, 'p')}, {}),
    'sun': ({13: (13, 'r'), 14: (11, 'q.g.p'), 15: (12, 'ghg'), 16: (11, 'p.g.o')}, {}),
    'star': ({13: (13, 'r'), 14: (11, 'qrgrq'), 15: (12, 'qrq'), 16: (11, 'q...o')}, {}),
    'furnace': ({14: (10, 'g0h0h0'), 15: (10, 'h0g0h0'), 16: (11, 'i0h0')}, {14: (11, '0i0')}),
    'lamp': ({14: (12, '0q0'), 15: (12, 'pgo'), 16: (12, 'php')}, {}),
    'ember': ({13: (10, 'h'), 14: (11, 'g..h'), 15: [(7, 'h'), (12, 'h'), (19, 'h')], 16: (14, 'g'), 18: (11, 'h'), 21: (14, 'h'), 22: (10, 'g..h'), 23: (12, 'i')}, {13: (14, 'h'), 14: (13, 'g'), 15: [(7, 'i'), (11, 'h')], 16: (10, 'i'), 18: (14, 'h'), 21: (11, 'h'), 22: (12, 'g..h')}),
    'rift': ({12: (13, 'h'), 13: (12, 'g'), 14: (13, 'g'), 15: (14, 'h'), 16: (13, 'g'), 18: (12, 'h'), 21: (14, 'g'), 22: (13, 'h'), 23: (14, 'i')}, {13: (13, 'h'), 14: (12, 'h'), 15: (13, 'g'), 16: (14, 'h'), 21: (12, 'h'), 22: (13, 'i')}),
    'runes': ({13: (13, 'h'), 14: (12, 'g.g'), 16: (12, 'h'), 21: (13, 'g'), 22: (12, 'h.h'), 24: (13, 'g'), 25: (12, 'g'), 28: (13, 'h.h'), 30: (12, 'g'), 32: (13, 'i')}, {13: (13, 'h'), 14: (12, 'i.i'), 22: (13, 'h'), 25: (12, 'i.i'), 30: (13, 'i')}),
    'stars': ({13: (10, 'g....h'), 15: [(6, 'h'), (12, 'g'), (19, 'h')], 18: (14, 'h'), 21: (11, 'h'), 23: (15, 'g'), 24: (10, 'h'), 26: (13, 'h'), 28: (9, 'g......h'), 30: (13, 'g'), 32: (10, 'h.....i')}, {13: (14, 'h'), 14: (10, 'g'), 15: [(6, 'i'), (19, 'i')], 18: (12, 'h'), 21: (14, 'h'), 23: (10, 'g'), 25: (15, 'h'), 28: (11, 'h'), 30: (15, 'g'), 32: (10, 'i')}),
    'glass': ({13: (10, 'g..h'), 14: (12, 'h'), 15: [(7, 'h'), (11, 'g'), (15, 'h')], 16: (13, 'g'), 21: (10, 'h...g'), 22: (12, 'g')}, {13: (12, 'h'), 14: (10, 'g...h'), 16: (12, 'g'), 21: (14, 'h'), 22: (10, 'h')}),
    'rivets': ({13: (10, 'r.r.p'), 16: (10, 'r.r.p'), 21: (10, 'r.r.p')}, {13: (10, 'q.q.p'), 16: (10, 'q.q.o'), 21: (10, 'q.q.o')}),
    'ribs': ({13: (10, 'qrrrqp'), 14: (10, 'm0000m'), 15: (10, 'qrrrqp'), 16: (11, 'q0rp')}, {13: (13, 'q'), 14: (11, 'pqqqo'), 15: (13, 'q'), 16: (12, 'pqo')}),
    'stole': ({12: (11, 'ErE'), 13: (11, 'DF.FD'), 14: (11, 'DF.FD'), 15: (11, 'DF.EC'), 16: (11, 'DE.EC'), 18: (11, 'DE.DC'), 21: (11, 'DF.EC'), 22: (11, 'DF.EC'), 23: (11, 'DF.EC'), 24: (11, 'DF.EC'), 25: (11, 'DF.EC'), 26: (11, 'DF.EC'), 28: (11, 'qr.qp'), 30: (11, 'op.po')}, {11: (11, 'DEED'), 12: (11, 'CDDDC'), 13: (12, 'CqC')}),
    'comb': ({14: (12, 'g'), 16: (14, 'h'), 22: (12, 'h'), 24: (14, 'g'), 26: (12, 'g')}, {}),
    'stitch': ({13: (10, 'q....p'), 15: (10, 'q....p'), 18: (10, 'p....o'), 22: (10, 'q....p'), 24: (9, 'q......p'), 26: (9, 'q......p'), 30: (9, 'q.......p')}, {13: (13, 'q'), 15: (13, 'q'), 18: (13, 'p'), 22: (13, 'q'), 24: (13, 'q'), 26: (13, 'p'), 30: (13, 'p')}),
    'bark': ({12: (11, '1'), 13: (11, '1..1'), 14: (12, '1..0'), 15: (10, '5.1'), 16: (14, '1'), 21: (12, '1'), 22: (10, '1..1'), 23: (12, '1'), 24: (10, '5..1'), 26: (12, '1..1'), 28: (9, '1....1'), 30: (12, '1')}, {13: (12, '1'), 14: (10, '1..1'), 15: (13, '1'), 16: (11, '1'), 22: (12, '1..1'), 24: (10, '1'), 26: (13, '1'), 30: (11, '1...1')}),
    'scales': ({13: (10, '5151.0'), 14: (10, '1515.1'), 15: (10, '5151.0'), 16: (10, '1414.1'), 21: (10, '5151.0'), 22: (10, '1515.1'), 23: (9, '5151.0.1'), 24: (9, '1515.1.0'), 26: (9, '5151.0.1'), 28: (9, '1515.1.0'), 30: (9, '4141.0.1')}, {13: (10, '4141.0'), 14: (10, '1414.1'), 15: (10, '4141.0'), 16: (10, '1313.1'), 21: (10, '4141.0'), 22: (10, '1414.1'), 24: (9, '1414.1.0'), 26: (9, '4141.0.1'), 30: (9, '1313.1.0')}),
    'rope': ({12: (15, 'rq'), 13: (14, 'qr'), 14: (13, 'qp'), 15: (12, 'rq'), 16: (11, 'qp'), 18: (10, 'qp'), 21: (9, 'rq')}, {12: (11, 'qp'), 13: (12, 'qp'), 14: (13, 'pq'), 15: (14, 'qp'), 16: (15, 'pp')})}
LOOSE = {      # what stands off the body, laid free of it
    'fur': ({10: (10, 'ADEDCA'), 11: (8, 'ADEFEFEDCA'), 12: (8, 'ACEDFDECBCA'), 13: (9, 'A.ACABA.A')}, {10: (10, 'ACDCBA'), 11: (8, 'ACDEDEDCBA'), 12: (8, 'ACDEDEDCBCA'), 13: (9, 'AACBCBCAA')}),
    'mantle': ({11: (9, 'ADEFEDCA'), 12: (7, 'ADEFFEEDDCCA'), 13: (6, 'ADEFEEEEDDCDCA'), 14: (5, 'ADEFEDEEDDCDDCCA'), 15: (5, 'oqrqpqrqppqpqqpo'), 16: (6, 'AA0AAA0A0AA0AA')}, {11: (9, 'ACDEDCBA'), 12: (7, 'ACDEEDDCCBBA'), 13: (6, 'ACDEDDEDCCBCBA'), 14: (5, 'ACDEDCDEDCCBCCBA'), 15: (5, 'nppqppqppoppqpon'), 16: (6, 'AA0AAA0A0AA0AA')}),
    'leaves': ({11: [(8, '45'), (16, '43')], 12: [(5, '0454'), (17, '3540')], 13: [(5, '45h4'), (17, '4h53')], 14: [(4, '0343'), (18, '2430')], 22: (8, '4.h.3.4'), 23: (8, '0.4.0.3.h')}, {11: [(8, '34'), (16, '32')], 12: [(5, '0343'), (17, '2430')], 13: [(5, '34i3'), (17, '3i42')], 14: [(4, '0232'), (18, '1320')], 22: (9, '3.4.3.3'), 23: (8, '0.3.0.2.3')}),
    'frost': ({9: [(9, 'h'), (17, 'h')], 10: [(7, 'g.g'), (17, 'g.g')], 11: [(7, 'hgh'), (17, 'hgh')]}, {9: [(9, 'h'), (13, 'h'), (17, 'h')], 10: [(7, 'g.g.g.g'), (15, 'g.g.g')], 11: [(7, 'hghgh'), (15, 'hghgh')]}),
    'quills': ({8: [(4, 'r'), (21, 'r')], 9: [(5, 'r'), (8, 'r'), (20, 'q'), (17, 'r')], 10: [(3, 'r'), (6, 'q'), (8, 'q'), (17, 'q'), (19, 'p'), (22, 'q')], 11: [(4, 'q'), (7, 'pp'), (17, 'pp'), (21, 'p')], 12: (5, 'p'), 13: (11, 'r.r.q'), 14: (12, 'r.r')}, {8: [(4, 'q'), (21, 'q')], 9: [(5, 'q'), (8, 'q'), (13, 'q'), (17, 'q'), (20, 'p')], 10: [(3, 'q'), (6, 'p'), (8, 'p'), (11, 'q'), (15, 'q'), (17, 'p'), (19, 'o'), (22, 'p')], 11: [(4, 'p'), (7, 'oo'), (17, 'oo'), (21, 'o')], 13: (11, 'q.q'), 15: (12, 'q.q')}),
    'tusks': ({11: [(7, 'rq'), (17, 'qp')], 12: [(5, 'mr'), (20, 'qm')], 13: (10, 'r....q'), 14: (10, 'qr..rp'), 15: (11, 'qrrp'), 16: (12, 'mm')}, {12: [(5, 'mq'), (20, 'pm')], 14: (11, 'q..p'), 15: (11, 'pqqo')}),
    'pearls': ({11: (10, 'r.r.r.q'), 12: (11, 'r.r.q'), 13: (12, 'rgq')}, {11: (10, 'q.q.q.p'), 12: (12, 'q.q')})}
CAPE = ({12: [(7, 'AB'), (18, 'CB')], 21: [(7, 'AC'), (18, 'CBA')], 22: [(6, 'ACD'), (18, 'CCA')], 23: [(6, 'ACD'), (18, 'CCA')], 24: [(6, 'ACDC'), (17, 'BCCA')], 25: [(6, 'ACDC'), (17, 'BCCA')], 26: [(6, 'ACEC'), (17, 'BCDBA')], 28: [(6, 'oqqp'), (17, 'opqpo')]},
        {11: (9, 'oqrrqqpo'), 12: (8, 'ACDEDCDCBA'), 13: (7, 'ACDEDCDEDCBA'), 14: (7, 'ACDEDCDEDCBA'), 15: (7, 'ACDEDBDEDCBA'), 16: (7, 'ACEDCBDEDBBA'), 18: (7, 'ACEDCBDEDBBA'), 20: (7, 'ACEDCBDEDBCA'), 21: (6, 'ACDEDBCDEDBCBA'), 22: (6, 'ACDEDBCDEDBCBA'), 24: (6, 'ACEDCBCDEDBCBA'), 25: (6, 'ACEDCACDECBCBA'), 26: (5, 'ACDEDCACDEDBCCBA'), 28: (5, 'opqqpoopqqpoppoo')})
def chest(id, bk):
    col, trim, sec, gem, words = CHESTS[id]; w = words.split(); f = w[0]; b = 1 if bk else 0; m = hx(col); metal = f in ('plate', 'lamellar'); g = hx(gem)
    pal = {'S': ramp(m, metal), 'T': ramp(hx(trim), True), 'C': ramp(hx(sec)), 'P': ramp(mix(m, (62, 54, 66), .62)), 'L': ramp((112, 74, 46)), 'g': [mix(g, (255, 255, 255), .3), g, mix(g, m, .45)]}
    im = Image.new('RGBA', (W, H)); F = FORMS[f]
    if 'cape' in w and not bk: draw(im, CAPE[0], pal)      # (hung behind him; from behind it covers the back)
    draw(im, F[b], pal); draw(im, F[2 + b], pal); draw(im, F[4 + b], pal)
    for q in w[1:]:
        if q in CARRY: draw(im, CARRY[q][b], pal, True)
    if 'cape' in w and bk: draw(im, CAPE[1], pal)
    for q in ('mantle', 'leaves', 'frost', 'quills', 'tusks', 'pearls', 'fur'):
        if q in w[1:]: draw(im, LOOSE[q][b], pal)
    if 'tatter' in w:      # a hem worn to rags
        px = im.load()
        for x in range(W):
            for y in (33, 34):
                if (x*5 + y*3) % (4 if y == 33 else 3) == 0 and px[x, y][3]: px[x, y] = tuple(pal['S'][0] if 9 < x < 17 else (0, 0, 0)) + (255 if 9 < x < 17 else 0,)
    miss = [q for q in w[1:] if q not in CARRY and q not in LOOSE and q not in ('cape', 'tatter')]
    if miss: raise SystemExit('%s: nothing drawn for %s' % (id, miss))
    return im

NEW = {'hb_set_' + id + ('_bk' if bk else ''): chest(id, bk) for id in CHESTS for bk in (0, 1)}
if look:
    ids = list(CHESTS); K = 7; per = 10; sh = Image.new('RGB', (per*2*22*K, -(-len(ids)//per)*34*K), (74, 82, 72))
    for i, id in enumerate(ids):
        for b in (0, 1):
            t = NEW['hb_set_' + id + ('_bk' if b else '')].resize((W*K, H*K), 0); sh.paste(t, ((i % per*2 + b)*22*K - 2*K, i//per*34*K - 4*K), t)
    sh.save(look); sys.exit()
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read()
m = re.search(r'export const META = (\{.*?\});\n', text, re.S); META = json.loads(m.group(1))
PAGES = [np.array(Image.open(os.path.join(repo, 'assets', f)).convert('RGBA')) for f in ('atlas.png', 'atlas2.png')]
gone = [n for n in META if re.match(r'^(st_[a-z0-9]+_h[ab]_|hb_set_)', n)]
def win(n): v = META[n]; return (1 if len(v) > 6 and v[6] == 1 else 0), np.s_[v[1]:v[1] + v[3], v[0]:v[0] + v[2]]
kept = [(p, b, PAGES[p][b].copy()) for n in META if n not in set(gone) for p, b in [win(n)]]
for n in gone: p, b = win(n); PAGES[p][b] = 0
for p, b, px in kept: PAGES[p][b] = px      # (a window shared with something still drawn keeps it)
for n in gone: del META[n]
P2 = PAGES[1]; full = np.zeros((P2.shape[0] + 200, P2.shape[1]), bool); full[:P2.shape[0]] = P2[..., 3] > 0
for p, b, _ in kept:
    if p == 1: full[b] = True
out = np.zeros(full.shape + (4,), np.uint8); out[:P2.shape[0]] = P2; full = np.pad(full, 1)
for n, im in sorted(NEW.items(), key=lambda t: (-t[1].getbbox()[3] + t[1].getbbox()[1], t[0])):
    bb = im.getbbox(); c = np.array(im.crop(bb)); h, w = c.shape[:2]
    I = np.pad(full.astype(np.int32).cumsum(0).cumsum(1), ((1, 0), (1, 0))); free = (I[h + 2:, w + 2:] - I[:-h - 2, w + 2:] - I[h + 2:, :-w - 2] + I[:-h - 2, :-w - 2]) == 0
    y, x = np.unravel_index(np.argmax(free), free.shape); y, x = int(y), int(x); full[y + 1:y + 1 + h, x + 1:x + 1 + w] = True; out[y:y + h, x:x + w] = c
    META[n] = [x, y, w, h, 13 - bb[0], 34 - bb[1], 1]
foot = max(v[1] + v[3] for v in META.values() if len(v) > 6 and v[6] == 1)
print(len(NEW), 'laid,', len(gone), 'old taken out, page 2 rows', P2.shape[0], '->', max(foot, P2.shape[0]))
Image.fromarray(PAGES[0], 'RGBA').save(os.path.join(repo, 'assets', 'atlas.png')); Image.fromarray(out[:max(foot, P2.shape[0])], 'RGBA').save(os.path.join(repo, 'assets', 'atlas2.png'))
open(mp, 'w').write(text[:m.start(1)] + json.dumps(META) + text[m.end(1):])
