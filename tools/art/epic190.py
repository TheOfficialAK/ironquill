# The epic quests' foes (E4; docs/designs/epic-quests.md, "The monster builder"). Exec'd last by sprites.py, after
# grand126.py, so every older sprite keeps its place in the atlas and these are appended at the end.
# The same language as monsters80.py and bestiary81.py (the pixel-world-design skill): one sun from the upper left, each
# mass banded, hue-shifted ramps of four tones lightest first (warm lights, cool darks, never black), coloured outlines,
# emissives (eyes, lamplight, rot-glow, frost-light) outside the ramps and never outlined.
#   bipeds   the monsters' grid (30 x 38, feet at 14,35): the Lightless's pale hunters, the Blight's barkhusks and the
#            Rimeborn's shapes of packed snow, each a body ('mb_') and three heads ('mh_'); the Rimeborn hold an ice
#            shard ('mw_rime_shard')
#   beasts   36 x 30 (feet on row 27, facing right): the snow cat, the great ram, the crag wolf, the cliff drake, the
#            briar hound and the rot stag; a crawler (30 x 18), the Lightless's deep crawler; swarms (30 x 20), the ash
#            moths and the flurries
#   great    the four great beasts at their own size, never a regular sprite made big: the storm roc (64 x 52, an eagle
#            the size of a cart with its wings mantled), the Gnawer (a great crawler, 60 x 38: a blind stone-eating wyrm,
#            plated, its jaws a grinding mill), the Grey Heart (60 x 56: a hollow grey tree walking on its roots, the rot
#            pouring out of its split heart) and the Hollow Wind (48 x 56: a tall storm of snow round a hollow shape)

# ------------------------------------------------------------------ ramps
PALE = ['#e8dccc', '#bca898', '#8a7678', '#5a4a56']        # the Lightless's skin, sallow, never seen the sun (south_09, iq-m5-353)
PALEK = ['#a8a090', '#7c7464', '#565048', '#36322e']       # their bone-bead and hide
GBARK = ['#a6a296', '#7e7a72', '#5a5856', '#3a3a3e']       # blighted grey bark
ROTF = ['#c8c48a', '#9a9662', '#6a6a46', '#42442e']        # rot fungus and grey moss
ROT_E = ('#f4ffc8', '#d6f08a', '#a8c85a', '#78983a')       # rot-glow (emissive)
SNOW = ['#ffffff', '#e0ecf6', '#b4c8de', '#8098b8']        # packed snow
ICEB = ['#e8f8ff', '#a8d8f4', '#6aa4d0', '#3e6e9e']        # blue ice
CATW = ['#f2f0ea', '#cac6be', '#94929a', '#62626e']        # a snow cat's coat
RAMF = ['#e8dcc4', '#bcae92', '#8a7e6c', '#5c5450']        # a ram's fleece
CWLF = ['#d8dcdc', '#a6acb0', '#727a84', '#4a5060']        # a crag wolf, grey-white
DRK = ['#a8b07a', '#7c8656', '#545e40', '#343c2e']         # a cliff drake's olive scales (south_11, iq-m5-353)
BRIA = ['#7a6a52', '#56483a', '#3a302a', '#24201e']        # a briar hound's thorny hide
RSTG = ['#b4aca0', '#8a8278', '#625c58', '#403c3e']        # a rot stag's grey coat
ROC = ['#c8c2b6', '#948e86', '#646068', '#40404c']         # the storm roc's grey feathers
ROCD = ['#7a7270', '#55504e', '#3a3638', '#26242a']        # its dark flight feathers
WORM = ['#aaa49a', '#7e7872', '#5a5658', '#3c3a42']        # the Gnawer's stone plates, dusted grey
WORMS = ['#b49c86', '#86705e', '#5c4c44', '#3a302e']       # its softer hide between the plates
GH = ['#b8b4aa', '#8e8a84', '#666468', '#43434c']          # the Grey Heart's bark

# ================================================================== the Lightless: pale blind hunters
def pale_body():
    s = S(MW, MH); R = PALE
    leg(s, (12.5, 25), (10.5, 29.5), (12, 33), R, 1, .8); dots(s, [(9, 34), (10, 34), (11, 34), (12, 34)], R[3])    # crouched, long-toed
    limb(s, 10.5, 15, 8.5, 21, .6, R, 1); limb(s, 8.5, 21, 8, 27, .55, R, 1)                                      # long arms to the knee
    for (x, y) in ((6, 28), (7, 29), (8, 29), (9, 28)): s.p(x, y, R[2])                                           # hooked claws
    poly(s, [(10.5, 14.4), (18.4, 13.6), (19, 19), (17, 24.6), (11.6, 25), (10, 19.6)], R, 0)                    # a hunched, ribbed trunk
    for y in (16, 18, 20): s.line(12, y, 16, y - (y > 17), R[2])
    RAG9 = ['#a8724a', '#7e5034', '#563626', '#38241e']                                                         # south_09 (iq-m5-353): torn brown rags
    band(s, [(x, y) for y in (23, 24, 25, 26) for x in range(11, 18) if not (y > 24 and (x + y) % 3 == 0)], RAG9, 1)   # a rag kilt, torn to strips
    for (x, y) in ((11, 27), (13, 28), (16, 27), (17, 28)): s.p(x, y, RAG9[2])
    for y in (20, 22): s.p(8, y, RAG9[1]); s.p(20, y, RAG9[1])                                                    # rags wound round the arms
    leg(s, (16.5, 25), (18.5, 29.5), (17, 33), R, 0, .8); dots(s, [(16, 34), (17, 34), (18, 34), (19, 34)], R[2])
    limb(s, 18.5, 14.6, 20, 20, .6, R); limb(s, 20, 20, 20.2, 24.5, .55, R)
    for (x, y) in ((20, 25), (21, 25), (22, 26)): s.p(x, y, R[1])
    sun_rim(s, [(x, 14) for x in range(11, 19)], R)
    return s
def pale_head(kind):
    s = S(MW, MH); R = PALE
    if kind == 'matron':                                                                                          # a tall narrow skull, long white hair, a bone circlet
        for (x, y) in ((11, 8), (11, 10), (11, 12), (12, 13), (10, 11), (12, 5), (13, 4)): s.p(x, y, '#f4f4f0')
        blob(s, 15, 8.6, 3.2, 4.0, R)
        band(s, [(x, 6) for x in range(12, 19)], BN, 1); dots(s, [(13, 5), (15, 4), (17, 5)], BN[0])
    else: blob(s, 15, 9.4, 3.2, 3.3, R)
    poly(s, [(15.6, 9.6), (19.4, 10.4), (19, 13), (15.4, 13.4)], R, 0)                                            # a smooth, eyeless face
    poly(s, [(12.6, 9), (10.6, 6.4), (13.6, 7.8)], R, 1)                                                          # great listening ears
    poly(s, [(17.4, 8), (20.4, 5.6), (19, 9)], R, 0)
    s.p(19, 11, R[3]); s.p(19, 12, R[3])                                                                           # nostril slits where the eyes would be
    if kind == 'maw':
        poly(s, [(15.6, 12), (20.6, 11.6), (20.4, 14.4), (16, 14.6)], ['#6a3a44', '#4a2632', '#341a24', '#24121a'], 0)   # a jaw that opens too wide
        dots(s, [(16, 12), (17, 12), (18, 12), (19, 12), (17, 14), (19, 14)], '#f0ecdc')
    else: s.line(16, 13, 18, 13, DARK); s.p(17, 13, '#d8d0c0')
    return s
reg('mb_lightless_pale', pale_body(), MX, MY)
for k in ('blind', 'maw', 'matron'): reg('mh_lightless_' + k, pale_head(k), MX, MY)
def lcrawler():
    s = S(CWW, CHH); R = PALE
    for (x, kx) in ((6, 4), (10, 8), (14, 13), (18, 18)): jleg(s, x, 10, kx - 1, 6, kx - 3, 15, R, 1)            # many thin legs, the far ones in shade
    for i in range(6): blob(s, 5 + i*3.2, 10 - (i == 5)*.6, 2.6, 2.4, R, 0)                                      # a segmented pale body
    for i in range(6): s.p(int(5 + i*3.2), 8, R[0]); s.p(int(5 + i*3.2), 12, R[2])
    blob(s, 24.6, 9, 2.8, 2.4, R, 0)                                                                               # an eyeless head
    for (x0, y0, x1, y1) in ((26, 10, 29, 12), (26, 8, 29, 6), (25, 7, 27, 3), (26, 7, 29, 4)): s.line(x0, y0, x1, y1, R[2])   # feelers and pincers, feeling for sound
    s.line(25, 11, 27, 11, DARK)
    for (x, kx) in ((7, 8), (11, 12), (15, 16), (19, 21)): jleg(s, x, 11, kx, 8, kx + 1, 15, R, 0)
    reg('mc_lightless_crawler', s, CXX, CYY)
lcrawler()

# ================================================================== the Blight: barkhusks, briar hounds, rot stags, ash moths
def husk_body():
    s = S(MW, MH); R = GBARK
    for (hip, foot, k) in (((12, 25), (9.5, 34), 1), ((16.5, 25), (19, 34), 0)):                                  # root-feet that drag
        limb(s, hip[0], hip[1], foot[0], 31, 1.2, R, k)
        for dx in (-3, -2, -1, 0, 1, 2): s.p(foot[0] + dx, 34 - (abs(dx) >= 2), R[2 + k] if dx else R[1 + k])
    limb(s, 10.5, 14.6, 7.5, 20, .8, R, 1); limb(s, 7.5, 20, 7, 26, .6, R, 1)                                      # a long branch arm
    for (x, y) in ((5, 27), (6, 28), (7, 27), (8, 28), (4, 26)): s.p(x, y, R[2])
    poly(s, [(10, 12.6), (18.6, 12.4), (19.4, 20), (17.6, 26), (11, 26), (9.4, 20)], R, 0, (.34, .7))            # a hollow trunk
    for x in (11, 13, 17): s.line(x, 13, x + (1 if x < 15 else -1), 25, R[2])
    poly(s, [(12.6, 16), (16, 15.6), (16.4, 22), (13, 22.4)], ['#3a3236', '#2c2630', '#221e26', '#1a1620'], 0)    # the hollow in it
    for (x, y, c) in ((14, 18, ROT_E[1]), (15, 19, ROT_E[2]), (14, 20, ROT_E[2]), (13, 21, ROT_E[3]), (15, 17, ROT_E[3])): lit(s, x, y, c)   # the rot glowing inside
    for (x, y) in ((10, 14), (11, 13), (18, 16), (17, 23), (11, 24), (19, 19), (10, 21)): s.p(x, y, ROTF[(x + y) % 3])   # grey moss and shelf fungus
    for (x, y) in ((18, 21), (19, 21), (18, 22)): s.p(x, y, ROTF[0])
    BRC = ['#e8b670', '#c0864a', '#8a5a34', '#5a3a26']                                                         # south_11 (iq-m5-353): bracket fungi up its shoulder
    for (x0, y0) in ((17, 12), (18, 14), (17, 16)):
        for dx in range(3): s.p(x0 + dx, y0, BRC[0] if dx < 2 else BRC[1]); s.p(x0 + dx, y0 + 1, BRC[2])
    limb(s, 18.4, 14, 20, 19.4, .8, R); limb(s, 20, 19.4, 19.8, 24, .6, R)
    for (x, y) in ((19, 25), (20, 25), (21, 26), (18, 26)): s.p(x, y, R[1])
    return s
def husk_head(kind):
    s = S(MW, MH); R = GBARK
    poly(s, [(11.4, 13), (11, 8.6), (12.6, 5.6), (16.4, 5.4), (18.8, 8), (19, 12.6)], R)                         # a head like a broken stump
    s.line(13, 6, 13, 12, R[2]); s.line(16, 6, 17, 12, R[2])
    poly(s, [(15.4, 8.4), (18.2, 8.4), (18, 10.6), (15.6, 10.8)], ['#2c2630', '#221e26', '#1a1620', '#141018'], 0)  # the knot-hole face
    lit(s, 16, 9, ROT_E[1]); lit(s, 17, 9, ROT_E[2])
    if kind == 'antler':                                                                                          # dead branches like antlers
        for (x0, y0, x1, y1) in ((13, 5, 10, 1), (11, 3, 9, 2), (16, 5, 19, 1), (18, 3, 21, 2)): s.line(x0, y0, x1, y1, R[1] if x1 < 15 else R[2])
    elif kind == 'cap':                                                                                           # a shelf of grey fungus for a crown
        poly(s, [(10.4, 6.6), (14, 3.6), (19.6, 4.6), (20, 6.6), (15, 7.4)], ROTF)
        for x in (12, 15, 18): s.p(x, 7, ROTF[3])
    else:
        for (x, y) in ((12, 5), (14, 4), (17, 5)): s.p(x, y, ROTF[1])
    return s
reg('mb_blight_husk', husk_body(), MX, MY)
for k in ('hollow', 'antler', 'cap'): reg('mh_blight_' + k, husk_head(k), MX, MY)
def briar():                                                                                                     # a briar hound: a lean grey hound grown through with thorns
    wolf(BRIA, 'mq_blight_hound', ROT_E[1])
    s = SPR.pop('mq_blight_hound')                                                                                # (re-dressed below on a fresh canvas)
    body = [(8, 15), (12, 12.5), (21, 11.5), (25, 13), (26, 19), (22, 21), (16, 19.2), (11, 19.6), (7.5, 17.5)]
    head = [(22, 12.5), (25.6, 8.4), (28.6, 8), (30.4, 10), (34, 11), (34.2, 13.2), (30, 14), (27, 16.5), (24, 17.5)]
    q = quad(body, head, legset(24, 12, 19, 27, .95), BRIA, [(8.5, 14.5, 1.0), (5, 16.5, .9), (3.5, 21, .7)])
    poly(q, [(26.8, 8.6), (27.6, 5.4), (29, 8.2)], BRIA, 0)
    q.p(29, 10, DARK); lit(q, 30, 10, ROT_E[1]); q.p(34, 12, DARK); q.line(30, 13, 33, 13, BRIA[3])
    for (x, y) in ((11, 11), (14, 10), (17, 10), (20, 10), (23, 11), (13, 18), (18, 18), (9, 13)):                 # thorns standing out of the hide
        q.p(x, y, '#c8b890'); q.p(x, y + 1, BRIA[1])
    for (x, y) in ((15, 14), (19, 15), (22, 16)): q.p(x, y, ROTF[1])
    reg('mq_blight_hound', q, QX, QY)
briar()
def rotstag():                                                                                                   # a rot stag: grey and starved, its antlers broken and hung with moss
    s = S(QW, QH); R = RSTG
    for (pts, kk) in legset(23, 12, 18, 27, .75):
        if kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, 1)
    poly(s, [(9, 14), (13, 12), (21, 11.5), (25, 13), (25.6, 18), (21, 19.6), (12, 19), (8.6, 17)], R, 0, (.25, .6))
    poly(s, [(21.5, 13), (24.5, 7), (27, 6), (28, 8), (25.8, 13.5), (24.5, 16)], R, 0, (.4, .8))
    poly(s, [(25.6, 6), (28, 4.8), (32.6, 6.8), (32.4, 8.6), (28.4, 9), (26.6, 8.8)], R, 0, (.4, .8))
    for (pts, kk) in legset(23, 12, 18, 27, .75):
        if not kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, 0)
    for x in (14, 16, 18, 20): s.line(x, 13, x, 17, R[3])                                                         # ribs through the starved flank
    for (x0, y0, x1, y1) in ((27, 5, 24, 1), (25, 3, 23, 2), (28, 5, 30, 2)): s.line(x0, y0, x1, y1, HRN[2])      # antlers, one broken short
    for (x, y) in ((24, 2), (23, 3), (29, 3)): s.p(x, y, ROTF[1])
    for (x, y) in ((11, 15), (13, 17), (22, 14), (17, 12)): s.p(x, y, ROTF[(x + y) % 3])                         # rot patches in the coat
    s.p(28, 6, DARK); lit(s, 29, 6, ROT_E[1]); s.p(32, 8, DARK)
    for (x, y, c) in ((15, 15, ROT_E[2]), (19, 16, ROT_E[3])): lit(s, x, y, c)
    reg('mq_blight_stag', s, QX, QY)
rotstag()
def moth(s, x, y, i):
    up = i % 2; A = ['#d8d0c4', '#a8a094', '#787068', '#4e4846']
    rows = (["WW...WW", "WWWbWWW", ".WWbWW.", "..WbW.."] if not up else [".W...W.", "WWWbWWW", "WWWbWWW", ".W.b.W."])
    s.stamp(x - 3, y - 6 - (i % 3), rows, {'W': A[1 + (i % 2)], 'b': A[3]})
    s.p(x - 2, y - 5 - (i % 3), A[0]); lit(s, x, y - 7 - (i % 3), ROT_E[2])
    for k in range(2): lit(s, x - 1 + k*2, y - 2 - (i % 2), '#c8c0b0')                                            # ash shed from their wings
swarm('ms_blight_moths', moth, [(6, 15), (13, 12), (21, 15), (25, 10), (9, 8), (17, 6)])

# ================================================================== the Rimeborn: shapes of packed snow and wind
def rime_body():
    s = S(MW, MH); R = SNOW
    for (hip, foot, k) in (((12.5, 25), (11, 34), 1), ((16.5, 25), (18, 34), 0)):                                  # thick legs of packed snow
        limb(s, hip[0], hip[1], foot[0], 31, 1.6, R, k + 1); limb(s, foot[0], 31, foot[0], 33.6, 1.4, R, k + 1)
    limb(s, 10.5, 15, 8, 21, 1.1, R, 1); limb(s, 8, 21, 8.4, 26, .9, R, 1)
    for (x, y) in ((7, 27), (8, 28), (9, 27)): s.p(x, y, ICEB[2])                                                   # icicle claws
    poly(s, [(9.6, 13), (19.2, 12.6), (20, 20), (18, 26), (11, 26), (9, 20)], R, 0, (.34, .7))                    # a body of packed snow
    for (x0, y0, x1, y1) in ((10, 16, 18, 15), (11, 20, 19, 19), (12, 24, 18, 23)): s.line(x0, y0, x1, y1, R[2])  # wind-streaks through it
    for (x, y) in ((13, 17), (16, 21), (12, 22), (17, 14)): s.p(x, y, ICEB[1])                                     # ice in the snow
    for (x, y, c) in ((14, 18, ICE_E[2]), (15, 18, ICE_E[1]), (15, 19, ICE_E[3])): lit(s, x, y, c)                 # a cold light in its chest
    band(s, [(x, 22) for x in range(10, 20)], LEATH, 1); s.p(15, 22, '#c8c8d0')                                  # south_11 (iq-m5-353): a draugr's old belt
    for i in range(9): s.p(11 + i, 13 + i, LEATH[2])                                                               # a strap across it
    for (x, y) in ((10, 13), (11, 12), (12, 13), (17, 12), (18, 13), (19, 12)): s.p(x, y, '#c8ccd4')               # frost-matted fur at the shoulders
    limb(s, 19, 14.6, 20.4, 20, 1.1, R); limb(s, 20.4, 20, 20, 24, .9, R)
    for (x, y) in ((4, 30), (5, 31), (24, 30), (25, 32), (6, 33)): lit(s, x, y, '#e8f4ff')                        # flurries whirling at its feet
    return s
def rime_head(kind):
    s = S(MW, MH); R = SNOW
    blob(s, 15, 9.2, 3.8, 3.6, R)
    s.p(16, 10, '#3e6e9e'); s.p(18, 10, '#3e6e9e'); lit(s, 16, 9, ICE_E[3]); lit(s, 18, 9, ICE_E[3])                 # two cold blue lights for eyes, sunk in the snow
    s.line(15, 12, 18, 12, R[3])
    if kind == 'horn':                                                                                            # horns of blue ice
        for (x0, y0, x1, y1) in ((12, 7, 9, 2), (17, 6, 20, 1)): s.line(x0, y0, x1, y1, ICEB[1]); s.p(x1, y1, ICEB[0])
        s.line(11, 6, 10, 4, ICEB[2]); s.line(18, 5, 19, 3, ICEB[2])
    elif kind == 'hollow':                                                                                        # a hood of wind with nothing in it but the lights
        poly(s, [(10.4, 13), (10.6, 6.6), (13.6, 4.4), (17.4, 4.4), (20, 7), (20.2, 11), (17.6, 12.6)], STM)
        poly(s, [(13.4, 7.4), (18.8, 7.6), (18.6, 11.6), (13.6, 11.8)], ['#3a4258', '#2c3448', '#222838', '#181c2a'], 0)
        lit(s, 15, 9, ICE_E[1]); lit(s, 17, 9, ICE_E[1])
    else:
        for (x, y) in ((12, 6), (14, 5), (17, 6), (11, 8)): s.p(x, y, R[0])
    return s
def rime_shard():
    s = S(MW, MH)
    poly(s, [(19, 31), (21, 13), (23.4, 11), (22.6, 15), (20.4, 31)], ICEB, 0)                                    # a long shard of ice, held like a spear
    for y in range(14, 30, 3): s.p(21, y, ICEB[0])
    lit(s, 23, 11, ICE_E[0]); lit(s, 22, 13, ICE_E[1])
    return s
reg('mb_rime_shape', rime_body(), MX, MY)
for k in ('drift', 'horn', 'hollow'): reg('mh_rime_' + k, rime_head(k), MX, MY)
reg('mw_rime_shard', rime_shard(), MX, MY)
def flurry(s, x, y, i):
    y -= 3 + (i % 3)*2
    for k in range(7): a = k*0.9 + i; s.p(int(x + math.cos(a)*(1 + k*.45)), int(y + math.sin(a)*(1 + k*.3)), SNOW[k % 3])   # a whirl of snow
    lit(s, x, y, ICE_E[1]); lit(s, x + 1, y, ICE_E[2])
swarm('ms_rime_flurry', flurry)

# ================================================================== the crag beasts: snow cat, great ram, crag wolf, cliff drake
def snowcat():
    s = S(QW, QH); R = CATW
    body = [(9, 16), (13, 13), (21, 12.6), (25, 14), (25.6, 19), (21, 20.6), (13, 20.4), (8.6, 18.6)]
    head = [(23, 13.4), (26, 10.6), (29.6, 10.4), (31.6, 12.6), (31.4, 15.4), (28.4, 16.6), (24.6, 16.4)]
    q = quad(body, head, legset(23, 13, 19, 27, 1.0), R, [(8.6, 15.4, 1.0), (5, 13, 1.1), (2.6, 9.4, 1.2), (3.6, 6.6, 1.1)])   # a thick tail curled up
    poly(q, [(26, 10.8), (26.6, 7.4), (28, 10.4)], R, 0); q.p(26, 7, DARK); q.p(26, 6, DARK)                        # tufted ears
    poly(q, [(28.4, 10.6), (29.4, 7.6), (30.4, 10.6)], R, 1); q.p(29, 7, DARK)
    q.p(29, 12, DARK); lit(q, 30, 12, '#e8f070'); q.p(31, 14, '#c88c84'); q.line(29, 15, 31, 15, R[3])
    for (x, y) in ((12, 15), (15, 14), (18, 15), (21, 14), (14, 17), (19, 18), (23, 16), (11, 18), (16, 16)): q.p(x, y, R[3] if (x + y) % 2 else R[2])   # grey rosettes
    for (x, y) in ((3, 8), (4, 6), (2, 10)): q.p(x, y, R[3])
    for (x, y) in ((22, 27), (25, 27), (9, 27), (12, 27)): q.p(x, y, R[2])                                         # big snowshoe paws
    reg('mq_crag_cat', q, QX, QY)
snowcat()
def ram():
    s = S(QW, QH); R = RAMF
    body = [(6, 16), (9, 10.6), (16, 9), (23, 9.6), (26, 13), (25.6, 19.6), (19, 21.4), (10, 21.4), (6, 19.6)]
    head = [(23, 11), (27, 9.6), (30.6, 11.6), (32.4, 15), (31, 17.6), (27.6, 17.4), (24.6, 15.4)]
    q = quad(body, head, legset(23, 11, 20, 27, 1.15), R)
    for x in range(8, 25, 2): q.line(x, round(10 + abs(x - 16)*.08), x - (x % 3 == 0), 20, R[2] if x % 4 else R[1])                # a heavy fleece in locks
    for (x, y) in ((10, 11), (14, 10), (18, 10), (22, 11)): q.p(x, y, R[0])
    H = ['#dcb46e', '#ac843e', '#7c5c2c', '#4e3a22']                                                              # great curled horns, golden horn (south_11)
    for i in range(18): a = i/17*5.2; r = 4.2 - i*.16; x, y = int(26.4 + math.cos(a + 2.4)*r), int(11 + math.sin(a + 2.4)*r); q.p(x, y, H[i % 2]); q.p(x, y + 1, H[2])   # south_11 (iq-m5-353): thick curled horns, ridged
    for i in range(13): a = i/12*5.2; q.p(int(26.6 + math.cos(a + 2.4)*(3.0 - i*.14)), int(11.6 + math.sin(a + 2.4)*(3.0 - i*.14)), H[1 + (i % 2)])
    q.p(29, 12, DARK); lit(q, 30, 12, '#f0d070'); q.p(32, 15, DARK)
    for (x, y) in ((22, 27), (25, 27), (9, 27), (12, 27)): q.p(x, y, '#3a3434')                                     # black hooves
    reg('mq_crag_ram', q, QX, QY)
ram()
wolf(CWLF, 'mq_crag_wolf', '#f0e070')
def drake():                                                                                                     # a cliff drake: a slate wyvern the size of a pony, wings folded like a cloak
    s = S(QW, QH); R = DRK
    poly(s, [(10, 12), (16, 4.6), (22, 8), (20, 15), (12, 16)], R, 2)                                             # the far wing, folded, in shade
    body = [(7, 17), (11, 13), (20, 12.6), (24, 14), (24.6, 19.6), (20, 21), (12, 21), (7, 19.6)]
    head = [(22, 13), (25, 8), (28.6, 6.4), (32.4, 7.6), (33, 10), (29.4, 11), (26.6, 13.6), (24.6, 16)]
    q = quad(body, head, legset(22, 12, 20, 27, .9), R, [(7.6, 17, 1.0), (4, 19, .8), (1.6, 22.6, .6), (2.4, 25.6, .5)])
    for (x, y) in ((1, 25), (2, 26), (3, 26)): q.p(x, y, R[2])                                                     # a barbed tail-tip
    poly(q, [(12, 13), (17, 5.6), (23, 9.6), (21, 16), (13.4, 17)], R, 1)                                         # the near wing, folded
    for (x0, y0, x1, y1) in ((17, 6, 14, 15), (17, 6, 18, 16), (17, 6, 21, 14)): q.line(x0, y0, x1, y1, R[3])  # its finger-bones
    q.p(17, 5, R[0]); q.p(16, 6, R[0])
    for x in range(9, 22): q.p(x, 20, '#d4c48e' if x % 2 else '#b0a070')                                          # a tan belly, banded
    q.p(29, 8, DARK); lit(q, 30, 8, '#ffb84a'); q.line(28, 10, 32, 10, R[3]); q.p(32, 10, '#e8e0cc')
    for (x0, y0, x1, y1) in ((26, 7, 25, 4), (27, 6, 27, 3)): q.line(x0, y0, x1, y1, HRN[2])                       # swept horns
    reg('mq_crag_drake', q, QX, QY)
drake()

# ================================================================== the great beasts, each at its own size
def stormroc():                                                                                                  # the Storm Roc: a grey eagle of the crags big enough to carry off a ram
    W0, H0 = 64, 52; s = S(W0, H0)
    poly(s, [(10, 26), (4, 12), (9, 6), (20, 12), (26, 22), (22, 32)], ROCD, 1)                                   # the far wing, half raised, in shade
    for (x0, y0, x1, y1) in ((5, 12, 16, 26), (9, 7, 20, 22), (14, 9, 23, 22)): s.line(x0, y0, x1, y1, ROCD[3])
    for (x0, x1) in ((24, 30), (31, 37)):                                                                         # its legs, feathered to the talons
        limb(s, x0 + 2, 36, x0 + 1, 45, 1.6, ROC, 1 if x0 < 30 else 0)
        for k in range(4): s.line(x0 - 1 + k*2, 46, round(x0 - 2 + k*2.4), 49, '#d8c06a')                               # yellow scaled feet
        dots(s, [(x0 - 3, 49), (x0 + 6, 49)], '#2c2a30')                                                          # black talons
    poly(s, [(17, 30), (24, 20), (36, 17), (44, 22), (46, 32), (40, 40), (26, 41), (18, 37)], ROC, 0, (.32, .68))  # the great body
    for y in range(24, 40, 3):
        for x in range(21 + (y % 2), 44, 4): s.p(x, y, ROC[2]); s.p(x + 1, y + 1, ROC[3])                        # feathers in rows
    poly(s, [(19, 36), (11, 46), (16, 48), (22, 44), (28, 42)], ROCD, 1)                                          # a fanned tail
    for x in (13, 16, 19): s.line(x + 6, 41, x, 47, ROCD[3])
    poly(s, [(34, 22), (38, 8), (46, 5), (52, 8), (50, 16), (44, 22)], ROC, 0)                                    # a ruff and the head
    for (x, y) in ((39, 14), (41, 18), (44, 12), (37, 19)): s.p(x, y, ROC[3])
    poly(s, [(50, 8), (58, 9), (60, 13), (56, 16), (52, 13)], ['#f0d47a', '#d0a640', '#9c7428', '#664a1e'], 0)   # a great hooked beak
    s.line(52, 12, 58, 12, '#664a1e'); s.p(60, 14, '#664a1e')
    s.p(47, 9, DARK); lit(s, 48, 9, '#ffcc40'); s.line(45, 8, 49, 7, ROC[3])                                     # a fierce eye under a heavy brow
    poly(s, [(28, 22), (40, 6), (50, 2), (52, 6), (44, 16), (40, 30), (30, 34)], ROC, 1)                          # the near wing, mantled
    for (x0, y0, x1, y1) in ((50, 3, 38, 28), (46, 5, 34, 30), (42, 8, 31, 31)): s.line(x0, y0, x1, y1, ROC[3])
    for (x, y) in ((44, 6), (47, 4), (41, 9)): s.p(x, y, ROC[0])
    for (x, y, c) in ((8, 4, BOLT_E[1]), (9, 3, BOLT_E[0]), (10, 4, BOLT_E[2]), (55, 3, BOLT_E[2]), (12, 2, BOLT_E[3])): lit(s, x, y, c)   # sparks of the storm in its wings
    reg('mg_crag_stormroc', s, 31, 50)
stormroc()
def gnawer():                                                                                                    # the Gnawer: a blind stone-eating wyrm reared to strike, plated in stone, its mouth a grinding mill
    W0, H0, AX, AY = 76, 48, 36, 44; s = S(W0, H0)
    MAW = ['#7a3a3e', '#5a2630', '#3e1a26', '#28121c']; SHARD = ['#c8ccd4', '#8e94a2', '#5e6474', '#3a3e4e']
    spine = [(3 + i*4.2, 39 - (max(0, i - 7)**1.55)*1.25 - math.sin(i*.6)*1.2) for i in range(13)]                   # tail low on the left, the fore-body reared up on the right
    for i, (cx, cy) in enumerate(spine[:9]):                                                                      # far legs: short, clawed, dug into the rock, in shade
        if i % 2 == 0: s.line(int(cx), int(cy + 2), int(cx - 2), int(cy + 6), WORMS[2]); s.line(int(cx - 2), int(cy + 6), int(cx - 1), 44, WORMS[3])
    for i, (cx, cy) in enumerate(spine):                                                                          # each segment: soft hide under a plate of stone, a ridge of shards along its spine
        r = 3.2 + min(i, 9)*.42
        blob(s, cx, cy, r*1.05, r*.95, WORMS, 1)
        blob(s, cx - .3, cy - r*.35, r, r*.72, WORM, 0, lambda x, y, cy=cy, r=r: y <= cy + r*.15)
        s.line(int(cx - r + 1), int(cy + r*.3), int(cx + r - 1), int(cy + r*.15), WORM[3])                      # the plate's lower lip
        s.p(int(cx - r*.4), int(cy - r*.95), WORM[0]); s.p(int(cx - r*.4) + 1, int(cy - r*.95), WORM[0])
        if 1 <= i <= 11 and i % 2: poly(s, [(cx - 2.2, cy - r*.8), (cx - .6, cy - r*.85 - 4 - i*.35), (cx + 2.0, cy - r*.75)], SHARD, 0)   # a ridge of stone shards along its spine
        if i: s.line(int(cx - r*.9), int(cy - r*.5), int(cx - r*.9), int(cy + r*.6), WORMS[3])                       # the seam between plates
    for (x, y) in ((14, 33), (24, 30), (31, 27), (9, 36), (38, 24)): lit(s, x, y, '#b8e0f0')                    # glints of quartz it swallowed, showing through its plates
    hx, hy = spine[-1][0] + 5, spine[-1][1] - 1                                                                  # the vast blind head, reared
    blob(s, hx, hy, 9.6, 9.0, WORM, 0)
    blob(s, hx - 2, hy - 3.6, 7.0, 4.4, WORM, 0, lambda x, y: y < hy - 2)
    for (x0, y0, x1, y1) in ((hx - 6, hy - 5, hx - 1, hy - 8), (hx - 7, hy, hx - 3, hy + 3)): s.line(int(x0), int(y0), int(x1), int(y1), WORM[3])   # old cracks where eyes once were
    mx, my = hx + 4.6, hy + 1.6                                                                                  # its round mouth, a mill of teeth in rings
    blob(s, mx, my, 5.0, 6.4, MAW, 0)
    for ring, (rr, col) in enumerate(((4.4, '#f2eedf'), (2.8, '#d8d0bc'), (1.4, '#b8ae98'))):
        for k in range(10 - ring*3): a = k/(10 - ring*3)*6.283 + ring*.4; s.p(int(round(mx + math.cos(a)*rr*.78)), int(round(my + math.sin(a)*rr)), col)
    for (dx, dy) in ((1, -9), (-3, 9)):                                                                          # two great tusks either side of the mouth
        limb(s, mx - 1, my + dy*.5, mx + 5 + (dy < 0), my + dy, .9, HRN, 0)
    lit(s, int(mx), int(my), '#ffd88a'); lit(s, int(mx) + 1, int(my) + 1, '#ff9a4a')                           # sparks struck in its throat
    for i, (cx, cy) in enumerate(spine[:12]):                                                                    # near legs
        if i % 2 == 1: s.line(int(cx), int(cy + 3), int(cx + 2), int(cy + 7), WORMS[1]); s.line(int(cx + 2), int(cy + 7), min(int(cx + 3), W0 - 1), 45, WORMS[2]); s.p(min(int(cx + 4), W0 - 1), 45, '#3a3434')
    for (x, y) in ((50, 44), (55, 45), (20, 46), (12, 45)): s.p(x, y, '#9a8c7c')                                  # gravel ground out under it
    reg('mgc_lightless_gnawer', s, AX, AY)
gnawer()
def greyheart():                                                                                                 # the Grey Heart: an old hollow grey tree walking on its roots, the rot pouring out of its split heart
    W0, H0 = 60, 56; s = S(W0, H0); R = GH
    for (x0, x1, k) in ((26, 10, 1), (34, 50, 0), (28, 18, 1), (32, 42, 0)):                                      # great roots for feet, spread
        limb(s, x0, 42, (x0 + x1)/2, 48, 2.2, R, k + 1); limb(s, (x0 + x1)/2, 48, x1, 53, 1.4, R, k + 1)
    limb(s, 22, 18, 10, 24, 2.2, R, 1); limb(s, 10, 24, 6, 34, 1.6, R, 1)                                         # a great branch arm, hanging
    for (x0, y0, x1, y1) in ((6, 34, 3, 39), (6, 34, 8, 40), (6, 34, 1, 36)): s.line(x0, y0, x1, y1, R[2])
    poly(s, [(21, 16), (25, 14), (33, 13), (39, 15), (42, 22), (41, 31), (43, 38), (40, 44), (22, 44), (19, 38), (21, 30), (18, 22)], R, 0, (.34, .7))                       # the trunk
    for x in (22, 26, 35, 39): s.line(x, 17, x + (1 if x < 30 else -1), 43, R[2])
    poly(s, [(26, 22), (34, 21), (35, 36), (30, 39), (25, 35)], ['#3a3034', '#2c2430', '#221c26', '#181420'], 0)  # the split heart
    for (x, y, c) in ((29, 27, ROT_E[0]), (30, 28, ROT_E[1]), (29, 30, ROT_E[1]), (31, 31, ROT_E[2]), (28, 33, ROT_E[2]), (30, 34, ROT_E[3]), (31, 25, ROT_E[2]), (27, 29, ROT_E[3])): lit(s, x, y, c)
    for (x, y) in ((31, 39), (30, 41), (32, 42), (29, 44), (33, 45)): lit(s, x, y, ROT_E[3])                      # rot dripping from it
    for (x, y) in ((21, 20), (23, 24), (19, 32), (41, 22), (40, 34), (37, 41), (22, 40)): s.p(x, y, ROTF[(x + y) % 3])   # grey moss and shelf fungus
    poly(s, [(39, 26), (45, 25), (45, 27), (40, 28)], ROTF, 0); poly(s, [(17, 34), (21, 33), (21, 35), (17, 36)], ROTF, 1)
    poly(s, [(19, 17), (24, 6), (30, 2), (37, 4), (42, 10), (41, 17)], R, 0)                                      # the crown: dead and broken
    for (x0, y0, x1, y1) in ((24, 7, 16, 1), (28, 3, 26, 0), (35, 4, 40, 0), (41, 10, 50, 5), (20, 12, 12, 9)): s.line(x0, y0, x1, y1, R[1] if x1 < 30 else R[2])
    poly(s, [(28, 9), (34, 9), (33, 13), (29, 13)], ['#2c2630', '#221e26', '#1a1620', '#141018'], 0); lit(s, 30, 11, ROT_E[1]); lit(s, 32, 11, ROT_E[1])   # a knot of a face, two sick lights
    limb(s, 40, 18, 50, 26, 2.0, R); limb(s, 50, 26, 52, 35, 1.5, R)
    for (x0, y0, x1, y1) in ((52, 35, 55, 40), (52, 35, 50, 41), (52, 35, 57, 37)): s.line(x0, y0, x1, y1, R[1])
    for (x, y) in ((14, 3), (47, 6), (10, 10), (52, 12), (8, 18)): lit(s, x, y, '#c8c0b0')                         # ash moths about its crown
    reg('mg_blight_greyheart', s, 30, 54)
greyheart()
def hollowwind():                                                                                                # the Hollow Wind: a tall storm of snow round a hollow shape, two cold lights in it
    W0, H0 = 48, 56; s = S(W0, H0)
    for k in range(40):                                                                                           # the storm's outer whirl, thinning outward
        a = k*0.47; r0 = 9 + (k % 7)*1.6; x = 24 + math.cos(a)*r0*1.1; y = 30 + math.sin(a)*r0*.9 - k*.18
        s.p(int(x), int(y), SNOW[1 + (k % 3)])
    poly(s, [(14, 48), (17, 30), (19, 16), (24, 8), (30, 15), (32, 30), (35, 48), (31, 46), (28, 50), (24, 47), (20, 50), (17, 46)], SNOW, 0, (.34, .7))           # its tall body of packed snow and wind
    for (x0, y0, x1, y1) in ((17, 44, 31, 38), (18, 34, 31, 28), (19, 24, 30, 20), (16, 46, 33, 43)): s.line(x0, y0, x1, y1, SNOW[2])   # wind-streaks wound round it
    poly(s, [(19, 18), (24, 11), (29, 18), (29, 27), (19, 27)], ['#3a4258', '#2c3448', '#222838', '#181c2a'], 0)  # the hollow
    for (x, y, c) in ((22, 20, ICE_E[0]), (23, 20, ICE_E[1]), (26, 20, ICE_E[0]), (27, 20, ICE_E[1]), (22, 21, ICE_E[3]), (26, 21, ICE_E[3])): lit(s, x, y, c)
    limb(s, 18, 24, 8, 30, 1.6, SNOW, 1); limb(s, 8, 30, 5, 38, 1.2, SNOW, 1)                                     # arms of drift ending in long ice
    for (x0, y0, x1, y1) in ((5, 38, 2, 45), (5, 38, 6, 46)): s.line(x0, y0, x1, y1, ICEB[1])
    limb(s, 30, 24, 40, 30, 1.6, SNOW); limb(s, 40, 30, 43, 38, 1.2, SNOW)
    for (x0, y0, x1, y1) in ((43, 38, 46, 45), (43, 38, 42, 46)): s.line(x0, y0, x1, y1, ICEB[1])
    for (x, y) in ((20, 6), (24, 4), (28, 6), (16, 10), (32, 9)): s.line(x, y, x + 1, y - 3, ICEB[2])               # a crown of icicles
    for (x, y) in ((6, 12), (41, 16), (10, 50), (39, 48), (4, 26), (44, 28), (13, 5), (36, 4)): lit(s, x, y, '#f0f8ff')   # snow flying off it
    for k in range(14): a = k*1.3; s.p(int(24 + math.cos(a)*(6 + k*.9)), int(51 + math.sin(a)*2.4), SNOW[1 + k % 3])   # its foot a whirl of snow over the ground
    reg('mg_rime_hollowwind', s, 24, 54)
hollowwind()
