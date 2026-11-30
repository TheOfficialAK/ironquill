# The epic families' masters drawn at their own size (iq-m5-330b, the user: "masters visually larger as real art, never
# stretched pixels"). Seven master forms (sim/monsters.js GREAT: the crag's ram and drake, the Lightless's two, the Blight's
# two, the Rimeborn's one) were their ordinary sprite enlarged; each now has a great form of its own. Exec'd last by
# sprites.py so every older sprite keeps its place in the atlas and these are appended at the end.
# The same language as bestiary81.py and epic190.py (the pixel-world-design skill): one sun from the upper left, each mass
# banded, hue-shifted ramps of four tones lightest first (warm lights, cool darks, never black), coloured outlines,
# emissives (eyes, rot-glow, frost-light, lamplight) outside the ramps and never outlined.
#   bipeds   36 x 46, feet at 17,44 (the great forms' grid, GW2): front and a true back (`_bk`), drawn from the same
#            masses so the silhouette holds when it turns away
#   beasts   64 x 50, feet on row 48, facing right (the great beasts' grid, QW3): side-on as every beast on its gait
#            (HERO_ART.backs.side), so no back is drawn
# In scope from monsters80.py, bestiary81.py and epic190.py: S, reg, band, limb, blob, poly, lit, dots, sun_rim, hem, DARK,
# BN, IRN, GLD, WD, HRN, LEATH, CLOTH, PALE, PALEK, GBARK, ROTF, ROT_E, SNOW, ICEB, ICE_E, RAMF, DRK, GW2, GH2, GX2, GY2,
# QW3, QH3, QX3, QY3.
import math as _m330
GRW = ['#4e4652', '#36303c', '#26222c', '#1a1820']            # the matron's grave-wrap, near black but never black
LAMP_E = ('#fffbe0', '#ffe8a0', '#f2c060', '#c08a3a')        # a bone lamp's light (emissive)
FROST_E = ICE_E
RAMG = ['#f0e6d0', '#c8b898', '#968870', '#625850']           # the Old Horn's fleece, greyed with years
HRNG = ['#dcb46e', '#ac843e', '#7c5c2c', '#4e3a22']           # his horns, golden and ringed with age (south_11, iq-m5-353)
DRKG = ['#aab47e', '#7e8858', '#566042', '#363e30']           # the Ledge-Wyrm's olive scales (south_11, iq-m5-353)
DWNG = ['#a89c74', '#7c7254', '#56503e', '#38342c']           # its wing membranes, tan in shade

def _spine(s, x, y0, y1, R):
    for y in range(y0, y1, 2): s.p(x, y, R[2]); s.p(x + 1, y + 1, R[3])

# ================================================================== the Lightless: the Pale Matron (staff) and the Pale Hulk (maul)
def pale_matron(back=False):
    s = S(GW2, GH2); R = PALE
    poly(s, [(9, 15), (27, 15), (29, 30), (31, 43), (5, 43), (7, 30)], GRW, 0, (.3, .66))                      # a long grave-wrap to the floor
    for y in range(18, 43, 4):
        for x in range(8 + (y - 18)//10, 29 - (y - 18)//10, 4): s.p(x + (y % 3), y, GRW[2])                    # the wrap's windings
    hem(s, 5, 31, 42, GRW)
    for (x, y) in ((7, 43), (12, 43), (24, 43), (29, 43)): s.p(x, y, R[2])                                      # long pale toes under the hem
    poly(s, [(13, 14), (23, 14), (22.6, 25), (18, 27), (13.4, 25)], R, 0)                                       # a starved pale chest
    for y in (17, 19, 21, 23): s.line(14, y, 21, y, R[2])                                                       # ribs
    band(s, [(x, y) for y in (24, 25) for x in range(12, 25)], PALEK, 1)
    for x in range(13, 24, 2): s.p(x, 26, BN[1]); s.p(x, 27, BN[2])                                              # a girdle of bone beads
    limb(s, 12, 15, 8, 24, 1.0, R, 1); limb(s, 8, 24, 7, 31, .8, R, 1)                                          # long arms, hooked fingers
    dots(s, [(6, 32), (7, 33), (8, 32)], R[2])
    if not back:
        for (x, y) in ((10, 9), (10, 12), (11, 15), (11, 18), (9, 13), (12, 20)): s.p(x, y, '#f4f4f0')            # white hair down past the shoulders
        blob(s, 18, 8, 3.6, 4.6, R); poly(s, [(18.6, 8.6), (22.4, 9.4), (22, 13), (18.6, 13.4)], R, 0)          # a tall narrow eyeless head
        s.p(22, 11, R[3]); s.p(22, 12, R[3]); s.line(19, 13, 21, 13, DARK)                                       # nostril slits, a thin mouth
        poly(s, [(14.6, 8.4), (11.4, 4.4), (15.6, 6.6)], R, 1); poly(s, [(21, 6.6), (24.6, 3), (22.4, 8)], R, 0)  # great listening ears
    else:
        blob(s, 18, 8, 3.6, 4.6, R, 1)
        for x in range(14, 23, 2): s.line(x, 6, x - 1 + (x > 18)*2, 22, '#e8e8e4')                              # the hair down her back
        poly(s, [(14.6, 8.4), (11.4, 4.4), (15.6, 6.6)], R, 2); poly(s, [(21, 6.6), (24.6, 3), (22.4, 8)], R, 1)
        _spine(s, 18, 15, 25, R)
    band(s, [(x, 5) for x in range(14, 23)], BN, 1); dots(s, [(14, 4), (16, 3), (18, 2), (20, 3), (22, 4)], BN[0])   # a circlet of finger-bones
    limb(s, 24, 15, 27, 22, .9, R); dots(s, [(28, 23), (27, 24), (29, 23)], R[1])
    limb(s, 29, 43, 29.6, 6, .7, BN, 1)                                                                          # a staff of a long bone
    for (x, y) in ((28, 6), (31, 6), (28, 4), (31, 4), (29, 3), (30, 3)): s.p(x, y, BN[2])                     # a cage of ribs at its head
    for (x, y, c) in ((29, 5, LAMP_E[0]), (30, 5, LAMP_E[1]), (29, 4, LAMP_E[2]), (30, 4, LAMP_E[2])): lit(s, x, y, c)   # a lamp she does not need, for those who follow her
    sun_rim(s, [(x, 15) for x in range(9, 28)], GRW)
    return s
def pale_hulk(back=False):
    s = S(GW2, GH2); R = PALE
    for (hip, knee, foot, k) in (((12, 29), (9, 36), (10, 43), 1), ((22, 29), (25, 36), (24, 43), 0)):          # thick crouched legs
        limb(s, hip[0], hip[1], knee[0], knee[1], 2.0, R, k + 1); limb(s, knee[0], knee[1], foot[0], foot[1], 1.6, R, k + 1)
        dots(s, [(foot[0] - 2, 44), (foot[0] - 1, 44), (foot[0], 44), (foot[0] + 1, 44), (foot[0] + 2, 44)], R[2 + k])
    limb(s, 9, 15, 5, 25, 1.9, R, 1); limb(s, 5, 25, 5, 33, 1.5, R, 1); dots(s, [(3, 34), (4, 35), (5, 35), (6, 34)], R[2])   # arms like a gorilla's, knuckles low
    poly(s, [(9, 13), (26, 11), (28, 20), (25, 30), (11, 30), (8, 21)], R, 0, (.3, .66))                       # a great hunched back and trunk
    band(s, [(x, y) for y in (28, 29, 30) for x in range(11, 26)], PALEK, 1)
    for x in range(12, 26, 3): s.p(x, 31, BN[1])
    if not back:
        for y in (16, 19, 22, 25): s.line(14, y, 22, y - 1, R[2])                                               # ribs under the skin
        for (x, y) in ((15, 15), (20, 18), (17, 24)): s.p(x, y, R[3])                                           # old scars
        blob(s, 25, 10, 3.4, 3.2, R); poly(s, [(25, 10), (30, 11), (30, 15), (25.6, 15)], R, 0)                 # a small head thrust forward, low on the shoulders
        poly(s, [(26, 13), (31, 12.4), (31, 16), (26.6, 16)], ['#6a3a44', '#4a2632', '#341a24', '#24121a'], 0)   # a jaw that opens too wide
        dots(s, [(27, 13), (28, 13), (29, 13), (30, 13), (28, 15), (30, 15)], '#f0ecdc')
        poly(s, [(22.6, 9), (20.4, 5), (23.6, 7.6)], R, 1)
    else:
        blob(s, 25, 10, 3.4, 3.2, R, 1); poly(s, [(22.6, 9), (20.4, 5), (23.6, 7.6)], R, 2)
        _spine(s, 17, 12, 28, R); _spine(s, 14, 15, 26, R)                                                      # the knuckled spine and shoulder blades
        for (x, y) in ((12, 18), (21, 16), (19, 23)): s.p(x, y, R[3])
    limb(s, 26, 14, 29, 22, 1.7, R); limb(s, 29, 22, 30, 28, 1.4, R)
    limb(s, 30, 30, 31, 4, .8, WD, 0)                                                                            # a maul: a tree's bole with a boulder bound in bone
    blob(s, 31, 5, 3.4, 3.0, ['#b0aca4', '#848078', '#5e5a58', '#3c3a40'])
    for (x, y) in ((29, 4), (33, 6), (31, 2)): s.p(x, y, BN[1])
    sun_rim(s, [(x, 13) for x in range(9, 27)], R)
    return s

# ================================================================== the Blight: the Hollow Elder (maul) and the Rot-King (staff)
def husk_elder(back=False, king=False):
    s = S(GW2, GH2); R = GBARK
    for (hip, foot, k) in (((13, 30), (10, 43), 1), ((22, 30), (25, 43), 0)):                                    # root-legs
        limb(s, hip[0], hip[1], foot[0], 41, 2.0, R, k + 1)
        for dx in range(-3, 4): s.p(foot[0] + dx, 43 - (abs(dx) == 3), R[2 + k] if dx else R[1 + k])
    limb(s, 10, 15, 5, 24, 1.5, R, 1); limb(s, 5, 24, 5.6, 32, 1.2, R, 1)
    for (x0, y0, x1, y1) in ((5, 32, 3, 35), (6, 32, 6, 36), (6, 32, 8, 35)): s.line(x0, y0, x1, y1, R[2])     # twig fingers
    P = poly(s, [(9, 13), (27, 13), (28.6, 22), (26, 31), (10, 31), (8, 22)], R, 0, (.3, .66))                 # a grey trunk, split down the middle
    for x in (12, 16, 20, 24): s.line(x, 14, x + (1 if x < 18 else -1), 30, R[2])                              # the bark's ridges
    for (x, y) in ((11, 16), (14, 26), (24, 19), (21, 29), (17, 14)): s.p(x, y, ROTF[(x + y) % 3])            # grey moss and fungus
    if not back:
        poly(s, [(16, 17), (20, 16.6), (21, 26), (18, 28), (15.6, 25)], ['#2c2630', '#221e26', '#1a1620', '#141018'], 0)   # the split heart
        for (x, y, c) in ((18, 20, ROT_E[0]), (17, 21, ROT_E[1]), (19, 22, ROT_E[1]), (18, 23, ROT_E[2]), (17, 25, ROT_E[3]), (19, 25, ROT_E[2]), (18, 27, ROT_E[3])): lit(s, x, y, c)   # the rot pouring out of it
    else:
        for (x, y) in ((15, 18), (22, 23), (13, 28)): s.p(x, y, R[3]); s.p(x, y + 1, R[3])                      # knots
        for (x, y, c) in ((19, 24, ROT_E[2]), (19, 25, ROT_E[3])): lit(s, x, y, c)                              # the rot glows through a crack
    poly(s, [(13, 13), (12.6, 7.6), (14.6, 4.4), (21, 4.2), (23.4, 7.6), (23, 13)], R)                          # a head like a broken stump
    if not back:
        poly(s, [(18.4, 7.6), (22, 7.6), (21.8, 10.6), (18.6, 11)], ['#2c2630', '#221e26', '#1a1620', '#141018'], 0)   # the knot-hole face
        lit(s, 19, 8, ROT_E[1]); lit(s, 21, 8, ROT_E[2]); lit(s, 20, 10, ROT_E[3])
    else:
        s.line(15, 5, 16, 12, R[2]); s.line(20, 5, 21, 12, R[2])
    if king:                                                                                                     # the Rot-King: a crown of grey fungus shelves
        for (pts) in ([(10.6, 5.6), (15, 2), (19, 3), (16, 5.6)], [(17, 3), (22, 0.6), (26.4, 2.6), (22.6, 5)], [(12, 8.6), (9, 7), (12.6, 6.4)]):
            poly(s, pts, ROTF, 1 if back else 0)
        for x in (13, 17, 21, 24): s.p(x, 4, ROTF[3])
    else:                                                                                                        # the Hollow Elder: dead branches like a stag's crown
        for (x0, y0, x1, y1) in ((15, 4, 11, 0), (12, 2, 9, 2), (13, 1, 13, 0), (20, 4, 24, 0), (23, 2, 26, 2), (22, 1, 22, 0)): s.line(x0, y0, x1, y1, R[1] if x1 < 17 else R[2])
        for (x, y) in ((10, 1), (25, 1)): s.p(x, y, ROTF[1])
    limb(s, 26, 15, 30, 23, 1.5, R); limb(s, 30, 23, 30, 29, 1.2, R)
    if king:
        limb(s, 31, 43, 31.6, 6, .7, R, 1)                                                                       # a staff of a blackened bough
        for (x0, y0, x1, y1) in ((31, 8, 28, 4), (32, 7, 35, 3), (31, 6, 31, 2)): s.line(x0, y0, x1, y1, R[2])
        for (x, y, c) in ((28, 3, ROT_E[1]), (35, 2, ROT_E[2]), (31, 1, ROT_E[0])): lit(s, x, y, c)             # rot-lights on its tips
    else:
        limb(s, 31, 32, 32, 10, 1.0, WD, 0)                                                                      # a maul of a grey stump, roots still clinging
        poly(s, [(28.6, 4), (35.6, 4), (35.4, 11), (29, 11)], R, 0); for_ = [(29, 12), (31, 13), (34, 12)]
        for (x, y) in for_: s.p(x, y, R[2])
    sun_rim(s, [(x, 13) for x in range(9, 28)], R)
    return s

# ================================================================== the Rimeborn: the Drift-Lord
def drift_lord(back=False):
    s = S(GW2, GH2); R = SNOW
    for (hip, foot, k) in (((13, 30), (11, 43), 1), ((22, 30), (24, 43), 0)):
        limb(s, hip[0], hip[1], foot[0], 39, 2.2, R, k + 1); limb(s, foot[0], 39, foot[0], 42.6, 2.0, R, k + 1)
    poly(s, [(6, 40), (12, 37), (24, 37), (31, 40), (28, 44), (8, 44)], ['#f4f8fc', '#d4e2ee', '#a8bed4', '#7890b0'], 1)   # a drift heaped about its feet
    limb(s, 10, 15, 6, 24, 1.7, R, 1); limb(s, 6, 24, 6.6, 31, 1.3, R, 1)
    for (x, y) in ((5, 32), (6, 33), (7, 34), (8, 33)): s.p(x, y, ICEB[2])                                     # icicle claws
    poly(s, [(8.6, 12.6), (27.4, 12.6), (28.6, 22), (26, 32), (10, 32), (7.4, 22)], R, 0, (.34, .7))          # a body of packed snow, broad as a doorway
    for (x0, y0, x1, y1) in ((9, 16, 27, 15), (9, 21, 28, 20), (11, 26, 26, 25), (12, 30, 25, 29)): s.line(x0, y0, x1, y1, R[2])   # wind-streaks through it
    for (x, y) in ((13, 18), (22, 23), (12, 27), (24, 14), (17, 29)): s.p(x, y, ICEB[1])
    for (x0, y0, x1, y1) in ((9, 13, 6, 9), (12, 12, 11, 7), (24, 12, 26, 7), (27, 13, 30, 9)): s.line(x0, y0, x1, y1, ICEB[1])   # shards of ice from its shoulders
    if not back:
        for (x, y, c) in ((17, 19, ICE_E[1]), (18, 19, ICE_E[0]), (19, 19, ICE_E[1]), (18, 20, ICE_E[2]), (18, 18, ICE_E[2]), (17, 21, ICE_E[3]), (19, 21, ICE_E[3])): lit(s, x, y, c)   # a cold heart of light
    else:
        for x in (14, 18, 22): s.line(x, 13, x, 31, R[2])
        for (x, y, c) in ((18, 22, ICE_E[3]),): lit(s, x, y, c)
    poly(s, [(13.4, 12.6), (13, 6.6), (15.4, 3.6), (21, 3.4), (23.4, 6.6), (22.6, 12.6)], R)                    # a hood of drifted snow
    if not back:
        poly(s, [(17.4, 7), (22.6, 7.4), (22, 11.6), (17.6, 11.8)], ['#5a6e8a', '#40506a', '#2c384e', '#1e2636'], 0)   # the hollow under the hood
        lit(s, 19, 9, ICE_E[1]); lit(s, 21, 9, ICE_E[2])
    else:
        s.line(15, 5, 17, 12, R[2]); s.line(21, 5, 20, 12, R[2])
    for (x0, y0, x1, y1) in ((15, 4, 13, 0), (18, 3, 18, 0), (21, 4, 23, 0)): s.line(x0, y0, x1, y1, ICEB[0])   # a crown of icicles
    for (x, y) in ((13, 0), (18, 0), (23, 0)): lit(s, x, y, ICE_E[1])
    limb(s, 26, 15, 30, 23, 1.7, R); limb(s, 30, 23, 30.6, 29, 1.3, R)
    for i in range(22): s.p(31 + (i > 18), 27 - i, ICEB[i % 3] if i < 20 else ICEB[0])                        # a long blade of blue ice
    poly(s, [(30, 6), (33.4, 4), (33.6, 9), (31, 10)], ICEB, 0)
    lit(s, 32, 5, ICE_E[0])
    for (x, y) in ((3, 36), (4, 33), (33, 35), (34, 32), (2, 39)): lit(s, x, y, '#e8f4ff')                     # flurries whirling about it
    sun_rim(s, [(x, 13) for x in range(9, 28)], R)
    return s

# ================================================================== the crag beasts: the Old Horn and the Ledge-Wyrm (64 x 50, facing right)
def _quad3(body, head, legs, R, tail=None):
    s = S(QW3, QH3)
    for (pts, kk) in legs:
        if kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk)
    if tail:
        for i in range(len(tail) - 1): limb(s, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], tail[i][2], R, 1)
    poly(s, body, R, 0, (.25, .6)); poly(s, head, R, 0, (.4, .8))
    for (pts, kk) in legs:
        if not kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk)
    return s
def _legs3(fx, hx, top, bot, w):
    return [([(fx - 3, top, w), (fx - 3, bot - 6, w*.8), (fx - 4, bot, w*.7)], 1), ([(hx - 3, top - 2, w*1.3), (hx - 6, bot - 8, w*.85), (hx - 4, bot, w*.7)], 1),
            ([(fx, top, w*1.1), (fx + 1, bot - 6, w*.85), (fx, bot, w*.75)], 0), ([(hx, top - 2, w*1.5), (hx + 2.5, bot - 8, w*.9), (hx, bot, w*.75)], 0)]
def old_horn():
    R = RAMG
    body = [(8, 28), (13, 17), (26, 13.6), (40, 14.6), (46, 21), (45, 33), (34, 36.6), (17, 36.6), (9, 33)]
    head = [(41, 18), (48, 14.6), (54.6, 17.4), (58, 24), (55.6, 28.6), (49, 28.4), (44, 25)]
    q = _quad3(body, head, _legs3(42, 18, 33, 48, 2.0), R, [(8.6, 25, 1.6), (5.4, 27, 1.2)])
    for x in range(11, 44, 2): q.line(x, round(16 + abs(x - 27)*.07), x - (x % 3 == 0), 35, R[2] if x % 4 else R[1])   # a heavy fleece in long locks, matted
    for (x, y) in ((14, 18), (20, 15), (27, 15), (34, 15), (40, 17)): q.p(x, y, R[0])
    for (x, y) in ((16, 22), (30, 26), (37, 21)): q.p(x, y, '#e8f4ff'); q.p(x + 1, y, '#c4d8ea')              # snow caught in the fleece
    for (x0, y0, x1, y1) in ((24, 20, 29, 27), (25, 20, 30, 27)): q.line(x0, y0, x1, y1, R[3])                 # an old scar through it
    H = HRNG                                                                                                     # great curled horns, thick at the root, ringed with age, one tip broken
    pts = [(47 + _m330.cos(a)*r, 19 + _m330.sin(a)*r*.9) for (a, r) in [(-2.2 + i*.42, 7.4 - i*.38) for i in range(13)]]
    for i in range(len(pts) - 1): limb(q, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 2.0 - i*.12, H, 0 if i < 5 else 1)
    for i in range(1, 11, 2): q.p(int(pts[i][0]), int(pts[i][1]), H[3])                                         # the rings
    q.p(52, 20, DARK); lit(q, 53, 20, '#f0d070'); q.p(57, 25, DARK); q.line(53, 27, 56, 27, R[3])
    for (x, y) in ((54, 29), (55, 30), (53, 30)): q.p(x, y, R[1])                                              # a beard of fleece
    for x in (37, 41, 13, 17): dots(q, [(x, 48), (x + 1, 48), (x + 2, 48)], '#3a3434')                         # black hooves
    sun_rim(q, [(x, y) for x in range(12, 46) for y in range(13, 20) if q.get(x, y) in R], R)
    return q
def ledge_wyrm():
    R = DRKG
    s = S(QW3, QH3)
    poly(s, [(18, 24), (21, 9), (29, 6), (27, 14), (24, 24)], DWNG, 1)                                         # the far wing, folded high, in shade
    body = [(10, 31), (17, 24), (32, 23), (40, 25), (42, 34), (34, 37), (18, 37), (10, 35)]
    head = [(38, 25), (43, 16), (49, 12), (57, 13.4), (60, 17.6), (54, 19.6), (48, 22.6), (44, 28)]
    legs = _legs3(38, 18, 33, 48, 1.6)
    for (pts, kk) in legs:
        if kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk)
    for (x0, y0, x1, y1, r) in ((11, 31, 5, 36, 1.8), (5, 36, 2, 42, 1.2), (2, 42, 4, 46, .9)): limb(s, x0, y0, x1, y1, r, R, 1)   # a long tail
    poly(s, [(1, 45), (5, 44), (4, 48), (2, 48)], R, 1)                                                          # its barbed tip
    poly(s, body, R, 0, (.25, .6)); poly(s, head, R, 0, (.4, .8))
    for (pts, kk) in legs:
        if not kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk)
    poly(s, [(22, 26), (27, 8), (31, 5), (34, 9), (37, 18), (33, 27), (26, 30)], DWNG, 0)                     # the near wing, half raised: a membrane between its fingers
    for (x0, y0, x1, y1) in ((31, 5, 24, 28), (31, 5, 29, 29), (31, 5, 34, 27), (31, 5, 37, 18)): s.line(x0, y0, x1, y1, R[2])   # its finger-bones
    limb(s, 26, 26, 31, 5, .8, R, 0); s.p(31, 4, R[0]); s.p(32, 4, HRN[1])                                       # the wing's arm and its claw
    for x in range(14, 40, 3): s.p(x, 36, '#c4bea4'); s.p(x + 1, 36, '#a49e88')                                # a pale ridged belly
    for x in range(18, 40, 4): s.p(x, 23, R[0]); s.p(x + 1, 22, R[2])                                          # a crest of plates down its back
    s.p(51, 15, DARK); lit(s, 52, 15, '#ffb84a'); lit(s, 53, 15, '#ffd88a'); s.line(48, 19, 58, 19, R[3])
    dots(s, [(56, 19), (54, 19), (52, 20)], '#e8e0cc')                                                           # teeth
    for (x0, y0, x1, y1) in ((48, 13, 45, 7), (50, 12, 50, 6), (46, 14, 42, 11)): s.line(x0, y0, x1, y1, HRN[2])   # swept horns
    for (x, y, c) in ((58, 17, '#ffd88a'), (60, 16, '#ffb84a'), (61, 15, '#f2702a')): lit(s, x, y, c)          # a breath of stone-dust and sparks
    for x in (35, 39, 15, 19): dots(s, [(x, 48), (x + 2, 48)], '#2c2a30')                                      # talons
    return s

reg('mg_lightless_matron', pale_matron(), GX2, GY2); reg('mg_lightless_matron_bk', pale_matron(True), GX2, GY2)
reg('mg_lightless_hulk', pale_hulk(), GX2, GY2); reg('mg_lightless_hulk_bk', pale_hulk(True), GX2, GY2)
reg('mg_blight_elder', husk_elder(), GX2, GY2); reg('mg_blight_elder_bk', husk_elder(True), GX2, GY2)
reg('mg_blight_rotking', husk_elder(False, True), GX2, GY2); reg('mg_blight_rotking_bk', husk_elder(True, True), GX2, GY2)
reg('mg_rime_driftlord', drift_lord(), GX2, GY2); reg('mg_rime_driftlord_bk', drift_lord(True), GX2, GY2)
reg('mgq_crag_oldhorn', old_horn(), QX3, QY3); reg('mgq_crag_ledgewyrm', ledge_wyrm(), QX3, QY3)
