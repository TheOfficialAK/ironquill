# The Long Hunt's frost elk (iq-m5-191; agreed 3 Nov, the missed items: "an elk for the Long Hunt, the old tusker still
# stands in"). Exec'd last by sprites.py, after grand126.py, so every older sprite keeps its place in the atlas and only
# this one is appended. In scope from monsters80.py: S, reg, limb, poly, blob, lit, dots, legset, QW, QH, QX, QY, HRN, DARK.
# The World Builder's language (.claude/skills/pixel-world-design): side-on facing right on the beasts' 36 x 30 canvas
# (feet on row 27), one sun from the upper left, hue-shifted ramps lightest first (warm lights, cool darks, never black),
# the far legs and the far antler in shade, a heavy humped shoulder, a deep chest, long thin legs, a long head held low with
# a bell under the throat, a pale frosted mane and rump, broad antlers swept back with their tines: a big deer, never read
# as the stag (slender, high-necked, ghost-pale) nor as a horse (the antlers, the hump, the bell).

ELK = ['#c6ae92', '#977d64', '#68564a', '#40363c']          # the winter coat, grey-brown
ELM = ['#f0e8dc', '#cbbfae', '#978c86', '#5e5864']          # the frosted mane and the rump
ELL = ['#86705e', '#5c4a40', '#3c3232', '#262024']          # the legs, darker
ELA = ['#efe2c2', '#c4ac84', '#8c7458', '#56443a']          # antler, old ivory
def elk():
    s = S(QW, QH)
    legs = legset(24, 11, 17, 27, 1.0)
    for (pts, kk) in legs:                                                                              # the far legs first, in shade
        if kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], ELL, kk)
    for (x0, y0, x1, y1) in ((27, 5, 26, 3), (26, 3, 23, 1), (23, 1, 20, 2), (24, 2, 24, 0), (21, 2, 20, 0)):   # the far antler, in shade
        s.line(x0, y0, x1, y1, ELA[2])
    poly(s, [(6.5, 13.5), (10, 10.5), (16, 9.8), (21, 8.6), (24.5, 9.4), (26.5, 12), (26.6, 17.4), (22.5, 19.4),
             (15, 18.4), (9.5, 18.8), (6.4, 16.8)], ELK, 0, (.25, .6))                                  # a heavy body, humped at the shoulder
    poly(s, [(21.5, 10), (24.6, 7.2), (27.6, 6.2), (29.6, 8.2), (28, 12.6), (25.4, 16.4), (23, 15)], ELM, 0, (.4, .8))   # the neck and its mane
    poly(s, [(27, 6.4), (29.6, 5), (33.2, 6.8), (35, 9.2), (34.6, 10.6), (32, 10.6), (29.6, 9.6)], ELK, 0, (.4, .8))     # the long head, held low
    blob(s, 30.4, 11.6, .9, 1.3, ELM, 1)                                                                # the bell under the throat
    blob(s, 8.4, 14.6, 1.6, 2.0, ELM, 0)                                                                # the pale rump
    for (pts, kk) in legs:
        if not kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], ELL, 0)
    for (x0, y0, x1, y1) in ((29, 5, 28, 3), (28, 3, 25, 1), (25, 1, 22, 1), (22, 1, 21, 3), (28, 3, 30, 1), (26, 2, 27, 0), (23, 1, 23, 0)):   # the near antler: beam swept back, tines up
        s.line(x0, y0, x1, y1, ELA[1])
    for (x, y) in ((28, 3), (25, 1), (30, 1)): s.p(x, y, ELA[0])                                         # the tines' tips in the light
    s.p(29, 4, ELA[2])
    s.p(28, 6, ELK[2]); s.p(27, 5, ELK[3])                                                              # the ear, laid back
    s.p(30, 7, DARK); lit(s, 31, 7, '#e8d27a'); s.p(34, 9, DARK); s.p(35, 10, ELK[3])                    # eye, the nostril, the lip
    for (x, y) in ((23, 8), (25, 7), (26, 8), (24, 10)): s.p(x, y, ELM[0])                               # frost on the mane's crest
    for (x, y) in ((14, 10), (18, 9), (11, 11)): s.p(x, y, ELK[0])                                       # the back catching the light
    for x in range(11, 23, 3): s.p(x, 18, ELK[3])                                                        # the belly's fall of hair
    for (x, y) in ((22, 27), (24, 27), (9, 27), (11, 27)): s.p(x, y, ELL[3])                            # cloven hooves
    s.line(6, 13, 5, 14, ELM[2])                                                                        # a short tail
    reg('mq_beast_elk', s, QX, QY)
elk()
