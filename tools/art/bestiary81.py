# More kinds of monsters and masters (iq-m5-081; the user, 2 Nov: "more types of monsters/bosses (and their skills)",
# inspired by the great fantasy bestiaries, every design and name our own). Exec'd last by sprites.py, after
# monsters80.py, so every older sprite keeps its place in the atlas and these are appended at the end.
# The same language as monsters80.py (the pixel-world-design skill): one sun from the upper left, each mass banded,
# hue-shifted ramps of four tones lightest first (warm lights, cool darks, never black), coloured outlines, emissives
# (eyes, runes, embers, frost-light) outside the ramps and never outlined.
#   bipeds   on the monsters' grid (30 x 38, feet at 14,35): a body ('mb_'), a head ('mh_'), the role's weapon in the
#            near hand at about (19,24) (the bound spirits hold a mote of their element, 'mw_bound_orb')
#   beasts   36 x 30 (feet on row 27, facing right); crawlers 30 x 18; swarms 30 x 20
#   masters  the ten new families' great forms on the great canvas (36 x 46, feet at 17,44); the beasts' and crawlers'
#            masters, until now their regular sprite drawn big, drawn at their own size: great beasts ('mgq_', 64 x 50,
#            feet at 31,48) and great crawlers ('mgc_', 60 x 38, feet at 30,34), each with the scars, armour, age and
#            bulk of a beast that has ruled its den for years. Built from the regular beast's own shapes, re-cut at the
#            great size (never a picture scaled up) and dressed with what only a master carries.

# ------------------------------------------------------------------ ramps
WIG = ['#cfc2a2', '#9a8c74', '#665c56', '#3e3842']         # a barrow-wight's dried skin
MAIL = ['#c0c4cc', '#868ca0', '#585e72', '#36384c']        # old mail, frosted
FRS = ['#f0faff', '#b0dcf4', '#70a2cc', '#40608e']         # frost and rime
FCL = ['#b05a48', '#823e38', '#58282c', '#3a1c24']         # a burial cloak, faded red (south_07, iq-m5-353)
BRC = ['#f0ece0', '#c8c2b0', '#8e8884', '#5a5660']         # birch bark
TRL = ['#aeb08c', '#7e8268', '#565e52', '#363e3c']         # a cave troll's hide
TRS = ['#b4b6b8', '#86888e', '#5c5e68', '#3a3c48']         # the Old Troll's stone-grey hide (south_08, iq-m5-353)
JRB = ['#b8cce0', '#8aa2c0', '#607896', '#3e4e6c']         # the frost Jarl's blue skin
WFR = ['#f4f2ec', '#d6d2c8', '#a8a49c', '#6e6c70']         # white fur
TRF = ['#e4ecf0', '#aebccc', '#7888a0', '#4c5872']         # a frost troll's pelt
GSK = ['#ecbc96', '#ba886c', '#82584e', '#4e3438']         # a giant's weathered skin
GFR = ['#c8b48e', '#988462', '#6a5a46', '#403630']         # a giant's furs
GLM = ['#ece6da', '#bcb4ae', '#868494', '#565668']         # the Sightless's pale skin
CHB = ['#9a8a62', '#6e6046', '#4a4034', '#2e2824']         # their chitin armour
CHI = ['#a8b46a', '#7a8650', '#525c3e', '#32382c']         # a chitterer's carapace
CRF = ['#787890', '#50506a', '#34344a', '#20202e']         # a crone's feathers
CRS = ['#ccbca0', '#9c8c72', '#6c5e56', '#423a3e']         # a crone's skin
WRT = ['#eef8fc', '#b8d0dc', '#7e9aae', '#4c647c']         # a wisp-mother's mist
SPD = ['#8a6a4c', '#624830', '#423024', '#281e1c']         # a spider, warm brown (the queen, south_10, iq-m5-353)
SPS = ['#7a849e', '#56607a', '#3a4058', '#24283a']         # the brood spider, slate blue-grey (south_10)
LRK = ['#94b8a6', '#62887c', '#40605a', '#283c3e']         # a lurker's scales
LRB = ['#e0e4c4', '#b4b896', '#7e8470', '#50564e']         # a lurker's belly
FLM = ['#ffe08a', '#ffa84a', '#e8622e', '#a83224']         # bound flame (its outer tongues)
STM = ['#c8ccd8', '#8e94a8', '#5e6478', '#3a3e50']         # storm cloud
TSK = ['#a08868', '#74604a', '#4e4036', '#302824']         # a tusker's shag
FIRE_E = ('#fffbe0', '#ffe27a', '#ffac3a', '#f2702a')      # emissive fire
ICE_E = ('#ffffff', '#d6f6ff', '#8ee0ff', '#4ab0e8')       # emissive frost-light
BOLT_E = ('#ffffff', '#e8f0ff', '#a8c8ff', '#6a8af0')      # emissive lightning
GRN_E = ('#f4ffd0', '#c8f070', '#8ad040', '#5aa030')       # emissive venom / sun-sap

def glowpts(s, pts, c):
    for (x, y) in pts: lit(s, x, y, c)
def sun_rim(s, pts, R):
    """the topmost pixel of each column of a mass catches the light"""
    top = {}
    for (x, y) in pts:
        if x not in top or y < top[x]: top[x] = y
    for x, y in top.items(): s.p(x, y, R[0])

# ================================================================== barrow dead (barrow-wights)
def wight_body():
    s = S(MW, MH); W = WIG
    poly(s, [(9, 14), (12, 14), (10.5, 31), (7.5, 33.5), (6.5, 27)], FCL, 2); hem(s, 7, 11, 33, FCL)    # a burial cloak behind, torn
    leg(s, (12.5, 25), (11.5, 29), (12, 33), W, 1, .8); dots(s, [(10, 34), (11, 34), (12, 34)], W[3])          # bound legs, the far one
    for y in (27, 30, 32): s.p(12, y, HMP[2])                                                                    # grave wrappings
    limb(s, 10.5, 15, 9.5, 20, .7, W, 1); limb(s, 9.5, 20, 9.4, 24.5, .6, W, 1)
    for (x, y) in ((8, 25), (9, 26), (10, 25)): s.p(x, y, W[2])
    poly(s, [(10, 14), (18.5, 14), (19, 20.5), (17.5, 25.5), (11, 25.5), (9.8, 20.5)], MAIL, 0)              # a rusted mail shirt
    for y in range(15, 25, 2):
        for x in range(11, 18, 2): s.p(x + (y % 4 == 1), y, MAIL[2])                                         # its rings
    for (x, y) in ((12, 18), (15, 22), (16, 16)): s.p(x, y, RST[1])
    for (x, y) in ((13, 15), (14, 15), (15, 15)): s.p(x, y, W[2])                                              # the shrunken neck
    band(s, [(x, 23) for x in range(10, 19)], LEATH, 1); lit(s, 14, 23, '#d8c068'); s.p(14, 23, BRS[1])      # a belt, its old bronze buckle
    for (x, y) in ((11, 15), (17, 15), (12, 21), (16, 19)): s.p(x, y, FRS[1])                                 # rime on the rings
    leg(s, (16.5, 25), (17.5, 29), (17, 33), W, 0, .8); dots(s, [(16, 34), (17, 34), (18, 34), (19, 34)], W[2])
    for y in (27, 30, 32): s.p(17, y, HMP[1])
    limb(s, 18.5, 15, 19.5, 20, .7, W); limb(s, 19.5, 20, 19.6, 23.5, .6, W)
    for (x, y) in ((19, 24), (20, 24), (19, 25)): s.p(x, y, W[1])
    blob(s, 18.6, 14.8, 1.8, 1.4, MAIL)                                                                         # a mail pauldron
    SH = ['#b06848', '#80442e', '#583024', '#3a201c']                                                           # south_07 (iq-m5-353): a round shield on the far arm
    blob(s, 8.4, 21.4, 3.4, 3.6, SH, 1)
    for (x, y) in ellpts(8.4, 21.4, 3.4, 3.6):
        if abs(((x - 8.4)/3.4)**2 + ((y - 21.4)/3.6)**2 - 1) < .32: s.p(x, y, IRN[2])                        # its iron rim
    s.line(8, 18, 8, 25, SH[3]); blob(s, 8.4, 21.4, 1.0, 1.0, IRN); s.p(8, 21, IRN[0])                         # a split board, the boss
    return s
def wight_head(kind):
    s = S(MW, MH); W = WIG
    blob(s, 14.6, 9, 3.2, 3.4, W)                                                                               # a gaunt, dried head
    poly(s, [(15.5, 9), (18.6, 9.6), (18.4, 12.4), (15.4, 12.8)], W, 0)
    s.p(16, 9, DARK); s.p(17, 9, DARK); lit(s, 17, 9, ICE_E[2]); lit(s, 16, 10, ICE_E[3])                    # sunken sockets, a blue light in them
    s.line(16, 12, 18, 12, DARK); dots(s, [(16, 11), (18, 11)], BN[1])                                          # lips drawn back from the teeth
    s.p(14, 11, W[2]); s.p(13, 12, W[3])
    for (x, y) in ((12, 12), (12, 13), (13, 13), (11, 11)): s.p(x, y, '#9a9488')                               # a long grey beard's roots
    if kind == 'helm':                                                                                          # a spangen helm with a nasal and cheek guards
        poly(s, [(10.6, 9), (11.6, 5.6), (14.6, 4.2), (17.4, 5.4), (18.6, 9)], IRN)
        band(s, [(x, 8) for x in range(10, 20)], BRS, 1); s.line(18, 8, 18, 11, IRN[2]); s.p(14, 4, BRS[0])
        for (x, y) in ((12, 6), (16, 6)): s.p(x, y, IRN[0])
        for (x, y) in ((11, 9), (11, 10), (11, 11)): s.p(x, y, IRN[2])
    elif kind == 'crown':                                                                                       # a thin band of old gold over wild white hair
        for (x, y) in ((11, 7), (12, 6), (13, 5), (15, 5), (16, 6), (11, 9), (10, 10), (12, 8)): s.p(x, y, '#d8dce0')
        band(s, [(x, 6 + (x < 12)) for x in range(11, 19)], GLD, 0)
        for x in (12, 15, 18): s.p(x, 5, GLD[1])
        lit(s, 15, 6, '#9ae0ff')
    else:                                                                                                       # a burial hood, rimed
        poly(s, [(10, 13), (10.4, 7.5), (12.6, 4.6), (16, 4.6), (18.6, 7), (19, 9), (15.6, 8.4), (13.6, 13.6)], FCL)
        for (x, y) in ((12, 5), (14, 4), (16, 5), (11, 8)): s.p(x, y, FRS[1])
    return s
reg('mb_barrow_wight', wight_body(), MX, MY)
for k in ('helm', 'crown', 'hood'): reg('mh_barrow_' + k, wight_head(k), MX, MY)

# ================================================================== forest spirits (barkwardens)
def bark_body():
    s = S(MW, MH); R = BRK
    for (hip, foot, k) in (((12, 25), (10.5, 34), 1), ((16.5, 25), (18, 34), 0)):                           # root-legs
        limb(s, hip[0], hip[1], foot[0], 31, 1.1, R, k)
        for dx in (-2, -1, 0, 1, 2): s.p(foot[0] + dx, 34 - (abs(dx) == 2), R[2 + k] if dx else R[1 + k])
    limb(s, 10.5, 15, 8.5, 20, .7, R, 1); limb(s, 8.5, 20, 8.5, 25, .6, R, 1)                               # twig arms
    for (x, y) in ((7, 26), (8, 27), (9, 26), (6, 25)): s.p(x, y, R[2])
    T = poly(s, [(10.5, 13), (18, 13), (18.8, 20), (17, 26), (11.5, 26), (9.8, 20)], R, 0, (.34, .7))        # a trunk of twisted bark
    for x in (12, 14, 16): s.line(x, 14, x + (1 if x < 15 else -1), 25, R[2])                               # its grain
    s.p(13, 18, DARK); s.p(13, 19, R[3])                                                                       # a knot-hole
    for (x, y) in ((11, 14), (12, 13), (17, 14), (10, 16), (16, 22), (11, 23), (12, 24)): s.p(x, y, MSS[1] if (x + y) % 2 else MSS[0])   # moss on the shoulders and hips
    for (x, y, c) in ((15, 17, GRN_E[1]), (15, 18, GRN_E[2]), (14, 20, GRN_E[2]), (16, 21, GRN_E[3])): lit(s, x, y, c)   # sap-light in the cracks
    limb(s, 18.5, 14, 19.8, 19, .7, R); limb(s, 19.8, 19, 19.6, 23.5, .6, R)
    for (x, y) in ((19, 24), (20, 24), (21, 25), (18, 25)): s.p(x, y, R[1])
    return s
def bark_head(kind):
    s = S(MW, MH); R = BRK
    poly(s, [(11.5, 13), (11, 8.5), (12.6, 5.6), (16.4, 5.4), (18.6, 8), (18.8, 12.6)], BRC if kind == 'birch' else R)   # a head like a split stump
    H = BRC if kind == 'birch' else R
    s.line(13, 6, 13, 12, H[2]); s.line(16, 6, 17, 12, H[2])
    if kind == 'birch':
        for (x, y) in ((12, 8), (14, 10), (17, 7), (15, 12)): s.p(x, y, '#3a3640')                              # birch's dark marks
    lit(s, 15, 9, GRN_E[1]); lit(s, 17, 9, GRN_E[1]); lit(s, 16, 9, GRN_E[3])                                # deep-set green eyes
    s.line(15, 11, 17, 11, DARK)
    if kind == 'moss':
        for (x, y) in ((11, 7), (12, 5), (13, 4), (14, 4), (15, 4), (16, 5), (17, 5), (18, 6), (12, 6), (19, 7)): s.p(x, y, MSS[0] if y < 5 else MSS[1])
        for (x, y) in ((11, 9), (10, 10), (11, 12)): s.p(x, y, MSS[2])
    elif kind == 'thorn':
        for (x0, y0, x1, y1) in ((12, 6, 9, 2), (14, 5, 13, 1), (16, 5, 18, 1), (18, 7, 21, 4)): s.line(x0, y0, x1, y1, R[1])   # a crown of thorny twigs
        for (x, y) in ((10, 3), (13, 2), (17, 2), (20, 5)): s.p(x, y, '#c87a9a')                                # a few thorn-blossoms
    else:
        for (x0, y0, x1, y1) in ((13, 5, 12, 2), (17, 5, 19, 2)): s.line(x0, y0, x1, y1, BRC[2])
        for (x, y) in ((12, 2), (11, 3), (19, 2), (20, 3), (12, 1)): s.p(x, y, LEAF[0] if y < 3 else LEAF[1])   # a sprig of young leaves
    return s
reg('mb_sylvan_bark', bark_body(), MX, MY)
for k in ('moss', 'birch', 'thorn'): reg('mh_sylvan_' + k, bark_head(k), MX, MY)

# ================================================================== bound spirits (flame, frost, storm)
def bound_body(kind):
    s = S(MW, MH)
    R, E = {'flame': (FLM, FIRE_E), 'frost': (FRS, ICE_E), 'storm': (STM, BOLT_E)}[kind]
    # no feet: the body tapers to a column of its element that never quite touches the floor
    if kind == 'flame':
        P = poly(s, [(10, 14), (18.5, 14), (19, 21), (17, 27), (15.6, 32), (14, 34), (12.6, 31), (11, 26), (9.6, 21)], R, 0, (.3, .66))
        for (x, y) in ((12, 32), (16, 30), (11, 28), (17, 25), (10, 23)): s.p(x, y, R[2])                       # tongues licking off its edge
        glowpts(s, [(14, 18), (15, 18), (14, 19), (13, 21), (14, 22), (15, 21), (14, 25), (14, 28)], E[1]); lit(s, 14, 20, E[0])
    elif kind == 'frost':
        P = poly(s, [(9.6, 14), (19, 14), (19.4, 20), (17, 26), (16, 33), (14.4, 34.4), (12.6, 33), (11.6, 26), (9.4, 20)], R, 0, (.3, .66))
        for (x0, y0, x1, y1) in ((11, 15, 13, 20), (17, 16, 15, 22), (12, 26, 15, 30)): s.line(x0, y0, x1, y1, R[2])   # facets of the ice
        for (x, y) in ((9, 17), (8, 18), (20, 17), (21, 16), (10, 24), (18, 24)): s.p(x, y, R[1])                  # shards jutting
        glowpts(s, [(14, 18), (15, 19), (14, 20), (14, 23), (15, 27)], E[2]); lit(s, 14, 19, E[0])
    else:
        P = poly(s, [(9, 14), (19.6, 14), (20, 20), (18, 25), (16, 31), (14, 33.6), (12, 31), (10.5, 25), (8.6, 20)], R, 0, (.3, .66))
        for (x, y) in ((9, 16), (8, 19), (20, 18), (10, 22), (19, 23), (12, 28), (16, 27)): s.p(x, y, R[(x + y) % 2 + 1])   # roiling cloud
        for (x, y) in ((12, 16), (13, 17), (13, 18), (14, 19), (13, 20), (14, 21), (15, 22), (16, 23), (17, 24)): lit(s, x, y, E[1])   # a crack of lightning
        lit(s, 13, 18, E[0]); lit(s, 16, 23, E[0])
    band(s, [(x, 22) for x in range(10, 19)], IRN, 1); s.p(14, 22, IRN[0]); s.p(18, 22, IRN[3])              # the iron girdle that binds it
    for (x, y) in ((14, 23), (14, 24), (13, 25)): s.p(x, y, IRN[2])                                           # a broken chain off it
    for (i, (x, y)) in enumerate(((10, 16), (11, 17), (12, 17), (13, 18), (14, 18), (15, 19), (16, 19), (17, 20), (18, 20))): s.p(x, y, IRN[1] if i % 2 else IRN[2])   # south_06 (iq-m5-353): a chain wound across its chest
    for (k, arm) in ((1, ((10.5, 15), (8.5, 20), (9, 24.5))), (0, ((18.5, 15), (19.6, 20), (19.8, 23.5)))):
        limb(s, arm[0][0], arm[0][1], arm[1][0], arm[1][1], .8, R, k); limb(s, arm[1][0], arm[1][1], arm[2][0], arm[2][1], .7, R, k)
        cx = arm[2][0]; band(s, [(int(cx) - 1, 22), (int(cx), 22), (int(cx) + 1, 22)], IRN, k + 1)            # an iron cuff on each wrist
    return s
def bound_head(kind):
    s = S(MW, MH); R, E = {'flame': (FLM, FIRE_E), 'frost': (FRS, ICE_E), 'storm': (STM, BOLT_E)}[kind]
    if kind == 'flame':
        poly(s, [(11, 13), (10.6, 9), (12, 5), (13, 2), (14.6, 5), (16, 1.4), (17, 5), (18.6, 7), (19, 12), (17, 13.6)], R, 0, (.34, .7))
        glowpts(s, [(14, 6), (15, 7), (14, 8)], E[2])
    elif kind == 'frost':
        poly(s, [(10.6, 13), (10.6, 8), (12, 4), (13.6, 6), (15, 2), (16.6, 6), (18, 3.6), (19, 8), (19, 12.6)], R, 0, (.34, .7))   # a crown of icicles
    else:
        poly(s, [(10, 13), (10, 7.6), (12, 5), (15, 4), (18, 5.4), (19.6, 8), (19, 12.6)], R, 0, (.34, .7))
        for (x, y) in ((11, 5), (13, 3), (16, 3), (19, 6)): s.p(x, y, R[1])
        glowpts(s, [(12, 4), (13, 5), (12, 6)], E[1])
    lit(s, 15, 9, E[0]); lit(s, 17, 9, E[0]); lit(s, 16, 10, E[2])                                           # eyes of pure light
    band(s, [(x, 12) for x in range(12, 19)], IRN, 1)                                                        # an iron collar, riveted
    s.p(14, 12, IRN[0]); s.p(17, 12, IRN[0])
    return s
def bound_orb():
    s = S(MW, MH)
    for (dx, dy) in ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, 1), (1, -1), (-1, 1)): lit(s, 20 + dx, 23 + dy, '#d8c8ff')
    lit(s, 20, 23, '#ffffff'); lit(s, 21, 21, '#c8b8ff'); lit(s, 19, 20, '#e8e0ff')                         # a bound mote of its element above the palm
    return s
for k in ('flame', 'frost', 'storm'): reg('mb_bound_' + k, bound_body(k), MX, MY); reg('mh_bound_' + k, bound_head(k), MX, MY)
reg('mw_bound_orb', bound_orb(), MX, MY)

# ================================================================== trolls
def troll_body():
    s = S(MW, MH); R = TRL
    for (hip, knee, foot, k) in (((11.5, 25), (10, 29.5), (11, 33.4), 1), ((17, 25), (18.4, 29.5), (17.6, 33.4), 0)):   # short bowed legs, big feet
        limb(s, hip[0], hip[1], knee[0], knee[1], 1.6, R, k); limb(s, knee[0], knee[1], foot[0], foot[1], 1.3, R, k)
        band(s, [(int(foot[0]) + dx, 34) for dx in range(-2, 3)], R, k + 1)
    limb(s, 9, 14, 6, 21, 1.4, R, 1); limb(s, 6, 21, 6.5, 28, 1.2, R, 1)                                   # long, heavy arms
    blob(s, 6.6, 29, 1.7, 1.4, R, 1)
    T = poly(s, [(8, 12.5), (20, 12.5), (21.5, 18), (19.6, 25.6), (9.6, 25.6), (7.4, 18)], R, 0, (.3, .66)) # a barrel trunk, a gut
    blob(s, 10, 13, 3.4, 2.4, R); blob(s, 14.6, 21.6, 4.4, 3.4, R, 0)                                        # the hump of the shoulders; the belly
    for (x, y) in ((11, 16), (13, 18), (17, 15), (10, 21)): s.p(x, y, R[2])                                  # warts and scars
    s.line(16, 16, 18, 19, '#8a5a50'); s.line(17, 16, 19, 19, R[3])                                           # an old claw scar
    band(s, [(x, y) for y in (24, 25) for x in range(10, 20)], GFR, 1); s.p(14, 26, GFR[2]); s.p(15, 26, GFR[3])   # a hide loincloth
    limb(s, 19, 14, 21.5, 20, 1.3, R); limb(s, 21.5, 20, 20.6, 23.5, 1.1, R); blob(s, 20.2, 24.6, 1.6, 1.3, R)
    for (x, y) in ((19, 26), (21, 26), (22, 25)): s.p(x, y, BN[2])                                          # yellowed nails
    return s
def troll_head(kind):
    s = S(MW, MH); R = TRF if kind == 'frost' else TRL
    blob(s, 15, 10.4, 3.6, 3.0, R); poly(s, [(15.5, 10), (21, 11), (20.6, 13.8), (16, 13.8)], R, 0)       # a low skull, a jutting jaw
    poly(s, [(17, 7.6), (22, 9.6), (21.6, 11), (17, 10.4)], R, 0)                                             # a great nose
    s.p(17, 9, DARK); lit(s, 18, 9, YEL_EYE); s.line(17, 13, 20, 13, DARK)
    for (x, y) in ((18, 12), (20, 12)): s.p(x, y, BN[0])                                                       # tusks up from the jaw
    s.p(18, 11, BN[1])
    poly(s, [(12.4, 9), (9.6, 7.2), (12.6, 11)], R, 1)                                                         # a long ear
    if kind == 'frost':
        for (x, y) in ((12, 7), (13, 6), (14, 6), (15, 7), (11, 9), (12, 8)): s.p(x, y, '#ffffff' if y < 7 else TRF[1])   # a white mane
        for (x, y) in ((14, 12), (13, 13)): s.p(x, y, FRS[1])
    elif kind == 'moss':
        for (x, y) in ((12, 8), (13, 7), (14, 7), (15, 7), (16, 8), (13, 8)): s.p(x, y, MSS[1] if x % 2 else MSS[0])
        for (x, y) in ((11, 10), (12, 11)): s.p(x, y, MSS[2])
    else:
        for (x, y) in ((13, 7), (14, 7), (15, 8), (12, 8)): s.p(x, y, '#4a4440')                              # lank black hair
        s.p(14, 8, '#6a6058')
    return s
reg('mb_troll_body', troll_body(), MX, MY)
for k in ('cave', 'frost', 'moss'): reg('mh_troll_' + k, troll_head(k), MX, MY)

# ================================================================== giants (and their tuskers)
def giant_body():
    s = S(MW, MH); R = GSK
    for (hip, knee, foot, k) in (((12, 25), (11.4, 29.5), (11.8, 33.4), 1), ((16.8, 25), (17.6, 29.5), (17.2, 33.4), 0)):   # trunk-like legs, wrapped in hide
        limb(s, hip[0], hip[1], knee[0], knee[1], 1.4, GFR, k); limb(s, knee[0], knee[1], foot[0], foot[1], 1.2, R, k)
        band(s, [(int(foot[0]) + dx, 34) for dx in range(-2, 3)], LEATH, k + 1)
        for y in (30, 32): s.p(int(knee[0]), y, HMP[1 + k])                                                    # leg bindings
    limb(s, 9.5, 14, 7.5, 20, 1.3, R, 1); limb(s, 7.5, 20, 7.6, 25, 1.1, R, 1); blob(s, 7.6, 26, 1.5, 1.3, R, 1)
    poly(s, [(8.6, 13), (20, 13), (20.6, 19), (19, 25.6), (10, 25.6), (8.4, 19)], R, 0, (.3, .66))         # a broad bare chest
    s.line(14, 15, 14, 19, R[2]); s.line(11, 18, 13, 19, R[2]); s.line(15, 19, 18, 18, R[2])
    poly(s, [(8, 12.6), (13, 12.4), (14.6, 15.6), (11, 19), (8, 17)], GFR, 0)                                 # a fur thrown over one shoulder
    for (x, y) in ((9, 13), (11, 13), (10, 16)): s.p(x, y, GFR[0])
    for (x0, y0, x1, y1) in ((10, 17, 18, 24), (11, 17, 19, 24)): s.line(x0, y0, x1, y1, LEATH[1 + (x0 - 10)])   # a strap across the chest
    band(s, [(x, y) for y in (24, 25) for x in range(10, 20)], GFR, 1); s.p(13, 26, GFR[3]); s.p(17, 26, GFR[2])
    for (x, y) in ((16, 15), (12, 21)): s.p(x, y, '#5a7ab0')                                                  # blue woad marks
    s.p(17, 16, '#5a7ab0'); s.p(13, 22, '#5a7ab0')
    limb(s, 18.8, 14, 20.2, 19.6, 1.2, R); limb(s, 20.2, 19.6, 19.8, 23.4, 1.0, R); blob(s, 19.9, 24.4, 1.5, 1.2, R)
    return s
def giant_head(kind):
    s = S(MW, MH); R = GSK
    blob(s, 15, 9.2, 3.4, 3.6, R); poly(s, [(15.5, 9.4), (19.4, 10), (19, 12.6), (15.6, 13)], R, 0)         # a heavy brow and jaw
    s.line(16, 8, 19, 8, R[2]); s.p(17, 9, DARK); lit(s, 18, 9, '#8ab8ff' if kind == 'frost' else '#e8c070')
    s.p(19, 10, R[2]); s.line(16, 12, 18, 12, '#6a3a3a')
    if kind == 'frost':                                                                                         # a frost giant: white braids, a rimed beard
        for (x, y) in ((12, 6), (13, 5), (14, 5), (15, 5), (16, 6), (11, 8), (11, 10), (11, 12), (12, 13)): s.p(x, y, '#e8f0f8')
        for (x, y) in ((15, 13), (16, 13), (17, 13), (16, 14), (15, 14), (14, 13)): s.p(x, y, '#d0e4f4' if y < 14 else FRS[2])
        for (x, y) in ((11, 11), (11, 13), (12, 14)): s.p(x, y, FRS[2])
    elif kind == 'hill':                                                                                        # a hill giant: a tangle of red hair and beard
        for (x, y) in ((12, 6), (13, 5), (14, 5), (15, 5), (16, 6), (11, 7), (11, 9), (12, 11)): s.p(x, y, '#b8582e' if (x + y) % 2 else '#8a3a22')
        for (x, y) in ((15, 13), (16, 13), (17, 13), (16, 14), (14, 13)): s.p(x, y, '#a84a28')
    else:                                                                                                       # bald and scarred, a bone through the ear
        for (x, y) in ((13, 6), (14, 6)): s.p(x, y, R[0])
        s.line(13, 7, 15, 10, '#8a5a50'); s.line(10, 10, 12, 10, BN[0]); s.p(9, 10, BN[2])
    return s
reg('mb_giant_body', giant_body(), MX, MY)
for k in ('hill', 'frost', 'bald'): reg('mh_giant_' + k, giant_head(k), MX, MY)
def tusker():
    body = [(5, 16), (8, 9.5), (14, 7), (21, 7), (26, 9.6), (27.6, 16), (25.4, 21.4), (16, 21.6), (8, 21.4), (5, 19.6)]   # a shaggy hump of a beast
    head = [(24, 10), (28.6, 9), (31, 11.6), (31.4, 16), (28, 18), (25.2, 17.4)]
    s = quad(body, head, legset(24, 10, 20, 27, 1.9), TSK)
    for x in range(7, 26, 2): s.line(x, 19 + (x % 3 == 0), x - 1, 22, TSK[2])                                  # its long shag hanging
    for (x, y) in ((10, 9), (14, 8), (19, 8), (8, 12)): s.p(x, y, TSK[0])
    limb(s, 30, 16, 32.5, 21, .8, TSK, 1); limb(s, 32.5, 21, 32, 25, .6, TSK, 1)                                 # a short trunk
    poly(s, [(28, 16.2), (32.6, 17.6), (35, 15.2), (34.6, 17.2), (32.4, 19.4), (28.4, 18.2)], HRN, 0)          # a curving tusk
    s.p(28, 12, DARK); lit(s, 29, 12, '#e8c070')
    for (x, y) in ((22, 27), (25, 27), (8, 27), (11, 27)): s.p(x, y, TSK[3])
    reg('mq_giant_tusker', s, QX, QY)
tusker()

# ================================================================== the Sightless (blind cave-folk) and their chitterers
def gloom_body():
    s = S(MW, MH); R = GLM
    leg(s, (12.5, 25), (11, 29), (12, 33), R, 1, .8); dots(s, [(10, 34), (11, 34), (12, 34)], R[3])         # long thin legs, crouched
    limb(s, 10.5, 15, 9, 20, .6, R, 1); limb(s, 9, 20, 9, 24.5, .55, R, 1); dots(s, [(8, 25), (9, 25), (10, 26)], R[2])
    poly(s, [(10.5, 14), (18, 14), (18.6, 20), (17, 25), (11.4, 25), (10, 20)], R, 0)                        # a gaunt pale trunk
    poly(s, [(10, 13.6), (18.6, 13.6), (19, 17.6), (14.4, 19), (9.6, 17.4)], CHB, 0)                          # a mantle of chitin plates
    for x in (12, 15, 18): s.line(x, 14, x - 1, 18, CHB[2])
    band(s, [(x, y) for y in (22, 23) for x in range(11, 18)], CHB, 1); s.line(11, 24, 17, 24, CHB[3])       # a plated girdle
    for (x, y) in ((12, 19), (13, 20), (16, 20)): s.p(x, y, R[2])                                              # ribs under the skin
    leg(s, (16.5, 25), (18, 29), (17, 33), R, 0, .8); dots(s, [(16, 34), (17, 34), (18, 34), (19, 34)], R[2])
    limb(s, 18.5, 15, 19.6, 20, .6, R); limb(s, 19.6, 20, 19.6, 23.5, .55, R); dots(s, [(19, 24), (20, 24), (21, 25)], R[1])
    for (x, y) in ((17, 16), (12, 16)): lit(s, x, y, GRN_E[2])                                                # glow-moss smeared as war paint
    return s
def gloom_head(kind):
    s = S(MW, MH); R = GLM
    blob(s, 15, 9.4, 3.2, 3.4, R); poly(s, [(15.6, 9.6), (19.2, 10.6), (18.6, 13), (15.6, 13.2)], R, 0)
    poly(s, [(13, 8), (12, 4.6), (14.6, 6.6)], R, 1); poly(s, [(17, 7.4), (19.8, 4.4), (18.6, 8.2)], R, 0)     # long pointed ears, swept up
    band(s, [(x, 9) for x in range(13, 20)], CLOTH, 2); s.p(19, 10, CLOTH[3]); s.p(12, 10, CLOTH[3])          # a band of cloth over the empty eyes
    s.line(16, 12, 18, 12, DARK); s.p(17, 12, '#c8c0a8')
    if kind == 'crest':
        for (x, y) in ((12, 6), (13, 5), (14, 4), (15, 4), (16, 5), (14, 3)): s.p(x, y, CHB[1] if y > 4 else CHB[0])   # a chitin crest
    elif kind == 'shaman':
        for (x, y) in ((13, 5), (15, 5), (17, 5)): lit(s, x, y, GRN_E[1])                                    # a circlet of glow-shells
        s.line(12, 6, 18, 6, CHB[2])
    return s
reg('mb_gloom_body', gloom_body(), MX, MY)
for k in ('blind', 'crest', 'shaman'): reg('mh_gloom_' + k, gloom_head(k), MX, MY)
def chitterer():
    s = S(CWW, CHH)
    for (x, kx) in ((9, 6), (13, 11), (17, 17)): jleg(s, x, 10, kx - 1, 7, kx - 3, 15, CHI, 1)
    blob(s, 10, 9.5, 5.6, 3.8, CHI, 0, lambda x, y: y <= 12)                                                  # a swollen abdomen
    for x in (7, 10, 13): s.line(x, 6, x, 12, CHI[2])
    poly(s, [(15, 7), (21, 6.6), (22, 11.4), (15.4, 12)], CHI, 0)                                            # the thorax
    blob(s, 24, 9.6, 2.6, 2.2, CHI, 1)                                                                         # the head, eyeless
    for (x0, y0, x1, y1) in ((25, 11, 28, 13), (26, 10, 29, 10), (24, 8, 27, 4), (25, 8, 29, 6)): s.line(x0, y0, x1, y1, CHI[2] if y1 < 9 else CHI[3])   # feelers, mandibles
    for (x, y) in ((6, 8), (9, 7), (12, 8)): lit(s, x, y, GRN_E[2])                                          # venom glands glowing through
    for (x, kx) in ((10, 8), (14, 13), (18, 20)): jleg(s, x, 11, kx, 9, kx + 1, 15, CHI, 0)
    reg('mc_gloom_chitterer', s, CXX, CYY)
chitterer()

# ================================================================== rook-crones and their rooks
def crone_body():
    s = S(MW, MH); F = CRF
    P = poly(s, [(9, 14), (18.6, 14), (20.6, 22), (21, 33.6), (17, 34.6), (12, 34.6), (7.6, 33.6), (7.4, 22)], F, 0, (.3, .66))   # a cloak of black feathers to the ground
    for (x, y) in list(P):
        if (x + 3*y) % 4 == 0 and (x, y + 1) in P and s.get(x, y) in F: s.p(x, y + 1, F[min(3, F.index(s.get(x, y)) + 1)])   # each feather's shaded tip
    for x in range(8, 21, 2): s.p(x, 34 + (x % 4 == 0), F[3])                                                  # the ragged hem
    poly(s, [(9.4, 13.6), (18.6, 13.6), (19.2, 17), (14, 18.4), (9, 17)], F, -1)                              # a feathered collar
    for (x, y) in ((11, 15), (13, 16), (16, 15)): s.p(x, y, '#a8a8c8')                                        # an oily sheen
    SHW = ['#c47a46', '#94522e', '#643624', '#40241e']                                                          # south_09 (iq-m5-353): a rust shawl over the feathers
    poly(s, [(9.4, 15), (18.8, 15), (17.4, 20), (14.2, 23.4), (11, 20)], SHW, 0)
    for (x, y) in ((11, 21), (13, 23), (16, 22), (17, 20)): s.p(x, y, SHW[3])                                # its fringe
    for (x, y) in ((14, 19), (14, 21), (15, 20)): s.p(x, y, BN[1])                                             # a necklace of small bones
    lit(s, 14, 22, '#e85a8a')                                                                                   # a charm stone
    blob(s, 9.6, 25.6, 1.0, .9, CRS, 1); dots(s, [(8, 26), (9, 27)], BN[2])                                    # a clawed hand from the far sleeve
    poly(s, [(17.6, 14), (19.6, 14), (21, 22.5), (18.6, 23.5)], F, 0)
    blob(s, 19.8, 24.4, 1.1, 1.0, CRS); dots(s, [(21, 25), (19, 25), (20, 26)], BN[2])
    for (x, y) in ((13, 35), (16, 35)): s.p(x, y, '#c8a060')                                                   # bird-like feet peeping under the hem
    return s
def crone_head(kind):
    s = S(MW, MH); F = CRF
    poly(s, [(10, 13.4), (10.4, 7.6), (12.6, 4.4), (16, 4.4), (18.6, 6.6), (19.4, 10.6), (18.6, 13.4)], F)    # a hood of feathers
    if kind == 'beak':                                                                                          # a rook's beak mask
        poly(s, [(15, 7.6), (18.6, 8), (23.4, 10.6), (18.6, 12.4), (15.4, 12)], BN, 0, (.35, .75)); s.line(19, 10, 23, 10, BN[2])
        s.p(16, 9, DARK); lit(s, 17, 9, '#ffd04a')
    elif kind == 'skull':                                                                                       # a raven's skull worn over the brow
        poly(s, [(15, 7.6), (18.6, 8.2), (18.4, 12.4), (15.6, 12.6)], CRS, 0)
        poly(s, [(13, 5), (17, 4.8), (22, 6.6), (17, 7.6), (13.4, 7.4)], BN, 0); s.p(15, 6, DARK)
        s.p(16, 9, DARK); lit(s, 17, 9, '#ff5a6a'); s.line(16, 11, 18, 12, '#5a3a3a')
    else:                                                                                                       # a hag's face, long-nosed, grey hair in a bun (south_09, iq-m5-353)
        HG = ['#e4e2dc', '#b8b4ac', '#8a8680', '#5c5a5a']
        poly(s, [(10, 13.4), (10.4, 7.6), (12.6, 4.4), (16, 4.4), (18.6, 6.6), (19.4, 10.6), (18.6, 13.4)], HG); blob(s, 13, 3.6, 1.8, 1.4, HG)
        for (x, y) in ((12, 6), (14, 5), (12, 9), (11, 11)): s.p(x, y, HG[2])
        poly(s, [(15, 7.4), (18.6, 8), (19.6, 10.6), (18.4, 12.6), (15.6, 12.6)], CRS, 0)
        s.p(20, 10, CRS[1]); s.p(16, 9, DARK); lit(s, 17, 9, '#c8ff8a'); s.line(16, 12, 18, 12, '#5a3a3a')
        for (x, y) in ((14, 8), (14, 10), (14, 12), (13, 13)): s.p(x, y, '#d8d8d8')
    if kind != 'hag':
        for (x, y) in ((11, 4), (12, 3), (17, 3), (19, 5)): s.p(x, y, F[1])                                   # feathers standing up
    return s
reg('mb_crone_body', crone_body(), MX, MY)
for k in ('beak', 'skull', 'hag'): reg('mh_crone_' + k, crone_head(k), MX, MY)
def rook(s, x, y, i):
    up = i % 2; F = CRF
    rows = (["W.........W", "WW.......WW", ".WWWbbbWWW.", "...bbbbb...", "....b.b...."] if not up else
            ["...........", "WWW.....WWW", ".WWWbbbWWW.", "..W.bbbb...", "....b.b...."])
    s.stamp(x - 5, y - 3, rows, {'W': F[1], 'b': F[2]})
    s.p(x + 3, y - 2, F[2]); s.p(x + 4, y - 2, '#9a8a6a'); lit(s, x + 2, y - 2, '#ffd04a')                     # head, beak, a bright eye
    for k in range(3): s.p(x - 4 + k, y - 2 + k - (1 if up else 0), F[0])
swarm('ms_crone_rooks', rook, [(6, 13), (17, 10), (25, 15), (11, 5), (22, 4)])

# ================================================================== pale spirits (wisp-mothers, ice wraiths, motes)
def mother_body():
    s = S(MW, MH); R = WRT
    P = poly(s, [(10, 14), (18.6, 14), (19.6, 22), (18, 28), (16, 33), (14, 34.4), (12, 32), (10.6, 27), (9, 21)], R, 0, (.32, .66))   # a gown of mist, trailing to a wisp
    for (x, y) in ((10, 25), (18, 26), (12, 30), (16, 30), (9, 22)): s.p(x, y, R[2])
    for (x, y) in ((13, 17), (15, 19), (14, 23), (13, 27)): lit(s, x, y, '#e8fcff')                          # lights inside the mist
    limb(s, 10.5, 15, 8.4, 20, .6, R, 1); limb(s, 8.4, 20, 8.6, 25, .55, R, 1); dots(s, [(8, 26), (9, 26)], R[2])
    limb(s, 18.5, 15, 19.6, 20, .6, R); limb(s, 19.6, 20, 19.6, 23.5, .55, R); dots(s, [(19, 24), (20, 24), (21, 25)], R[1])
    for (dx, dy) in ((-4, 4), (5, 2), (-5, 11), (6, 12)):                                                      # her wisps circling
        lit(s, 14 + dx, 18 + dy, '#c8f4ff'); lit(s, 14 + dx, 19 + dy, '#5aa8e0')
    return s
def mother_head(kind):
    s = S(MW, MH); R = WRT
    blob(s, 14.8, 9, 3.0, 3.4, R)                                                                               # a pale face
    poly(s, [(15.4, 9), (18.4, 9.8), (18, 12.6), (15.4, 12.8)], R, 0)
    s.p(16, 9, '#3a5a7a'); s.p(18, 9, '#3a5a7a'); lit(s, 16, 10, '#bff4ff'); s.line(16, 12, 17, 12, R[2])  # hollow, weeping eyes
    for (x, y) in ((11, 8), (11, 10), (11, 12), (10, 13), (12, 6), (11, 14), (10, 15)): s.p(x, y, '#d8eef8')  # long hair drifting down
    if kind == 'veil':
        poly(s, [(11, 6), (13, 4.4), (17, 4.4), (19, 6), (18.6, 9), (14, 7.4), (11.2, 9)], ['#f0f8ff', '#c8dce8', '#90a8bc', '#5e7488'], 0)
    elif kind == 'crown':
        for (x, y) in ((12, 5), (14, 3), (16, 3), (18, 5), (13, 4), (17, 4)): lit(s, x, y, '#e8fcff' if y < 4 else '#8ad4ff')   # a crown of cold lights
    else:
        s.p(17, 10, DARK); s.p(16, 11, DARK)                                                                    # the face half gone to mist
        for (x, y) in ((17, 7), (18, 8), (16, 6)): s.p(x, y, R[2])
    return s
reg('mb_wraith_mother', mother_body(), MX, MY)
for k in ('veil', 'crown', 'hollow'): reg('mh_wraith_' + k, mother_head(k), MX, MY)
def icewraith():
    s = S(CWW, CHH)
    for i in range(10):                                                                                         # a long serpent of ice and mist, hovering in coils
        x = 3 + i*2.3; y = 8 + math.sin(i*.75)*2.6
        blob(s, x, y, 1.9 - i*.02, 1.7, FRS, 0)
        if i % 2: s.p(int(x), int(y) - 2, FRS[0]); s.p(int(x), int(y) + 2, FRS[2])
    for (x, y) in ((4, 4), (2, 6), (1, 9)): s.p(x, y, FRS[2])                                                   # a tail breaking into frost
    poly(s, [(24, 5.6), (28.6, 6.6), (29.4, 9), (26.6, 11), (23.6, 10)], FRS, 0)                              # a skull-like head with a jaw of icicles
    s.p(26, 7, DARK); lit(s, 27, 7, ICE_E[1]); dots(s, [(26, 11), (28, 10), (27, 11)], '#ffffff')
    for (x, y) in ((22, 4), (20, 3), (25, 4)): s.p(x, y, FRS[1])                                                # a fin of shards
    for (x, y) in ((8, 13), (14, 14), (20, 13)): s.p(x, y, FRS[3])                                              # rime falling under it
    reg('mc_wraith_ice', s, CXX, CYY)
icewraith()
def mote(s, x, y, i):
    y -= 4 + (i % 3)*2
    for (dx, dy) in ((-1, 0), (1, 0), (0, -1), (0, 1)): lit(s, x + dx, y + dy, '#8ad4ff' if i % 2 else '#c8b4ff')
    lit(s, x, y, '#ffffff'); lit(s, x, y + 2, '#5a8ac8'); lit(s, x - (1 if i % 2 else -1), y + 3, '#3a5a98')
swarm('ms_wraith_motes', mote)

# ================================================================== spider broods
SPIDER_FAR = (((18.6, 9), (24, 3), (28.4, 15)), ((18, 9), (21, 2), (24, 15)), ((17, 9), (13, 2), (11, 15)), ((16.4, 9.4), (8, 3), (4, 15)))
SPIDER_NEAR = (((19.4, 11), (26, 5), (29.6, 15)), ((18.6, 11.4), (22.4, 4.4), (26, 15)), ((17.4, 11.4), (14, 4.6), (13.6, 15)), ((16.4, 11.4), (7, 5.4), (1.6, 15)))
def spider(name, R, big=1.0, mark='#c84a3a', fat=False):
    """all eight legs from the cephalothorax, each kneed high above the back and splayed to the floor (iq-m5-081b:
    the first drawing hung the back legs off the abdomen in bunches)"""
    s = S(CWW, CHH)
    for (h, k, f) in SPIDER_FAR: jleg(s, *[round(v) for v in h + k + f], R, 1); s.p(round(k[0]), round(k[1]), R[1])   # the far legs, knees catching the light
    if fat: blob(s, 9.4, 9.4, 6.0, 4.6, R, 0)                                                                   # a weaver's swollen abdomen
    else: blob(s, 10, 9.6, 5.0*big, 3.8*big, R, 0)
    for (x, y) in ((9, 7), (10, 8), (11, 7), (10, 6), (8, 8)): s.p(x, y, mark)                                  # its mark
    sun_rim(s, [(x, y) for x in range(6, 15) for y in range(6, 13) if abs(x - 10) < 5 and abs(y - 9.6) < 3.6], R)
    blob(s, 17.8, 10, 3.0, 2.4, R, 0)                                                                           # the cephalothorax
    for (x, y) in ((19, 9), (20, 9), (19, 8), (20, 10)): lit(s, x, y, '#ff4a3a' if (x + y) % 2 else '#ff8a6a')   # a cluster of eyes
    s.line(20, 12, 21, 13, BN[1]); s.p(19, 12, BN[2])                                                           # fangs
    for (h, k, f) in SPIDER_NEAR: jleg(s, *[round(v) for v in h + k + f], R, 0); s.p(round(k[0]), round(k[1]), R[0])
    if fat:
        for (x, y) in ((4, 11), (3, 12), (2, 13), (2, 14)): s.p(x, y, '#e8e4d8')                                # a strand of silk from the spinnerets
    reg(name, s, CXX, CYY)
spider('mc_brood_spider', SPS); spider('mc_brood_weaver', ['#9a8a74', '#6c5e50', '#48403a', '#2c2626'], mark='#e8d04a', fat=True)
def spiderling(s, x, y, i):
    for dx in (-2, -1, 1, 2): s.line(x + dx//2, y - 1, x + dx, y + 1, SPD[2])
    blob(s, x, y - 1.2, 1.6, 1.2, SPD); lit(s, x + 1, y - 2, '#ff6a4a'); s.p(x - 1, y - 2, '#c84a3a')
swarm('ms_brood_young', spiderling, [(5, 15), (11, 13), (17, 15), (23, 14), (9, 9), (20, 10), (14, 17)])

# ================================================================== water lurkers
def lurker():
    s = S(CWW, CHH)
    for (x, kx) in ((9, 7), (16, 15)): jleg(s, x, 12, kx, 13, kx - 2, 15, LRK, 1)                            # stubby far fins, walking it over the floor
    poly(s, [(2, 8), (5, 10.6), (2, 13)], LRK, 1)                                                               # a forked tail
    poly(s, [(4, 10), (9, 6.6), (17, 6), (22, 7.6), (24, 12.6), (17, 14.4), (8, 13.6)], LRK, 0, (.3, .62))   # a heavy fish-body
    poly(s, [(9, 12.6), (20, 12.4), (22.6, 13.6), (17, 14.6), (9.6, 14)], LRB, 0)                             # the pale belly
    for x in range(8, 20, 3): s.line(x, 7, x + 1, 11, LRK[2])                                                   # scale rows
    poly(s, [(11, 6.4), (14, 3.4), (16, 6)], LRK, 1); poly(s, [(15.6, 6), (18, 4.4), (19, 6.6)], LRK, 1)     # spined dorsal fin
    poly(s, [(21, 8), (27.6, 8.6), (28.6, 11), (24, 13.6), (21.4, 12.6)], LRK, 0)                             # a great underslung jaw
    s.line(23, 11, 28, 11, DARK); dots(s, [(24, 10), (26, 10), (25, 12), (27, 12)], '#f4f0e0')               # needle teeth
    s.p(23, 9, DARK); lit(s, 24, 9, YEL_EYE)
    lit(s, 25, 6, '#a8ffe0'); s.line(23, 8, 25, 6, LRK[2])                                                      # a glowing lure on a stalk
    for (x, kx) in ((10, 11), (17, 19)): jleg(s, x, 13, kx, 14, kx + 2, 15, LRK, 0)
    reg('mc_lurker_fish', s, CXX, CYY)
lurker()
def fry(s, x, y, i):
    y -= (i % 2)
    poly(s, [(x - 3, y - 2), (x - 1, y - 1), (x - 3, y)], LRK, 1)
    blob(s, x, y - 1, 2.0, 1.2, LRK); s.p(x + 2, y - 1, DARK); dots(s, [(x + 1, y), (x + 2, y)], '#f4f0e0'); lit(s, x + 1, y - 2, YEL_EYE)
swarm('ms_lurker_fry', fry, [(6, 15), (14, 16), (22, 15), (10, 11), (19, 11)])

# ================================================================== the new families' great forms (36 x 46, feet at 17,44)
def thane():                                                                                                     # the Barrow-Thane: a crowned dead king, a great axe, frost on his breath
    s = S(GW2, GH2); W = WIG
    poly(s, [(9, 14), (14, 13), (12, 40), (6, 42.6), (4.6, 34)], FCL, 1); hem(s, 5, 12, 41, FCL)             # a royal burial cloak
    for (x0, k) in ((12, 1), (19, 0)):
        poly(s, [(x0, 29), (x0 + 5, 29), (x0 + 4.4, 41), (x0 + .6, 41)], MAIL, k)
        band(s, [(x, y) for x in range(x0 - 1, x0 + 7) for y in (41, 42)], LEATH, k + 1)
        for y in (32, 35, 38): s.line(x0 + 1, y, x0 + 4, y, HMP[1 + k])
    poly(s, [(10.6, 13), (25.4, 13), (24.6, 29.6), (11.4, 29.6)], MAIL)                                       # a long byrnie
    for y in range(15, 29, 2):
        for x in range(12, 24, 2): s.p(x + (y % 4 == 1), y, MAIL[2])
    poly(s, [(13, 13), (23, 13), (22.4, 26), (13.6, 26)], ['#5a6a8a', '#3e4c6a', '#2a3450', '#1c2236'])     # a tabard of faded blue
    for (x, y) in ((18, 16), (17, 17), (19, 17), (18, 18), (18, 19), (16, 18), (20, 18)): s.p(x, y, GLD[1])    # a knotwork sigil
    band(s, [(x, 26) for x in range(11, 26)], LEATH, 1); lit(s, 18, 26, '#e8c868')
    for (x, y) in ((12, 15), (24, 18), (14, 24), (22, 27)): s.p(x, y, FRS[1])
    blob(s, 11, 14.6, 3.0, 2.2, IRN, 1); blob(s, 25, 14.6, 3.0, 2.2, IRN)                                     # pauldrons
    limb(s, 10, 16, 8, 24, 1.0, W, 1); limb(s, 8, 24, 9, 30, .9, W, 1); blob(s, 9.4, 31, 1.4, 1.2, W, 1)
    blob(s, 18.4, 8, 3.8, 4.2, W); poly(s, [(19, 8.6), (23, 9.6), (22.4, 13), (19, 13.6)], W, 0)             # the gaunt royal head
    for (x, y) in ((15, 11), (15, 13), (16, 14), (17, 15), (18, 15), (19, 14), (14, 12), (16, 16)): s.p(x, y, '#c8ccd0')   # a white beard to the chest
    s.p(20, 8, DARK); s.p(21, 8, DARK); lit(s, 21, 8, ICE_E[1]); lit(s, 20, 9, ICE_E[3]); s.line(20, 12, 22, 12, DARK)
    band(s, [(x, 5) for x in range(14, 23)], GLD); dots(s, [(15, 3), (15, 4), (18, 2), (18, 3), (18, 4), (21, 3), (21, 4)], GLD[1])   # an iron-and-gold crown
    lit(s, 18, 5, '#9ae0ff')
    for (x, y, c) in ((24, 11, ICE_E[1]), (25, 11, ICE_E[2]), (26, 10, ICE_E[2]), (27, 11, ICE_E[3]), (26, 12, ICE_E[3]), (28, 10, ICE_E[3])): lit(s, x, y, c)   # frost on its breath
    limb(s, 24, 15, 27, 23, 1.0, W); blob(s, 27.6, 24, 1.4, 1.3, W)
    limb(s, 26, 43, 29.5, 4, .6, WD, 1)                                                                          # a great bearded axe
    poly(s, [(28.6, 4), (34.6, 2), (35.4, 8), (33, 11), (29.6, 9)], IRN); s.line(30, 6, 34, 4, IRN[3]); s.line(29, 9, 33, 11, IRN[0])
    for (x, y) in ((31, 6), (33, 7)): s.p(x, y, FRS[1])
    reg('mg_barrow_thane', s, GX2, GY2)
def elder():                                                                                                     # the Elder Bark: a walking oak, moss-cloaked, a crown of living branches
    s = S(GW2, GH2); R = BRK
    for (hip, foot, k) in (((14, 32), (10.6, 43), 1), ((21, 32), (24, 43), 0)):
        limb(s, hip[0], hip[1], foot[0], 40, 1.9, R, k)
        for dx in range(-3, 4): s.p(foot[0] + dx, 43 - (abs(dx) == 3), R[2 + k] if dx else R[1 + k])
    limb(s, 10, 15, 5, 24, 1.3, R, 1); limb(s, 5, 24, 5.6, 32, 1.1, R, 1)
    for (x0, y0, x1, y1) in ((5, 32, 2, 35), (6, 32, 6, 36), (6, 32, 9, 35)): s.line(x0, y0, x1, y1, R[2])   # root-fingers
    T = poly(s, [(10, 13), (26, 13), (27.6, 22), (25, 33), (11, 33), (8.6, 22)], R, 0, (.32, .68))
    for x in (12, 15, 18, 21, 24): s.line(x, 14, x + (1 if x < 18 else -1), 32, R[2])
    s.p(16, 21, DARK); s.p(16, 22, DARK); s.p(17, 22, R[3])
    for (x, y) in ((11, 14), (12, 13), (13, 14), (24, 13), (25, 14), (10, 17), (26, 18), (12, 30), (23, 31), (14, 13)): s.p(x, y, MSS[(x + y) % 3])
    for (x, y, c) in ((19, 18, GRN_E[0]), (19, 19, GRN_E[1]), (18, 21, GRN_E[2]), (20, 24, GRN_E[2]), (17, 26, GRN_E[3]), (21, 28, GRN_E[3])): lit(s, x, y, c)   # sap-light
    for (cx, k) in ((11, 1), (25, 0)):                                                                         # south_07 (iq-m5-353): thick moss hanging off its shoulders
        blob(s, cx, 14, 3.4, 2.2, MSS, k)
        for dx in (-2, 0, 2): s.line(cx + dx, 15, cx + dx, 17 + (dx == 0), MSS[2 + k])
    poly(s, [(12, 13), (12, 6), (15, 3), (21, 3), (24, 6), (24, 13)], R, 0, (.34, .7))                        # the head of an old stump
    lit(s, 16, 8, GRN_E[1]); lit(s, 20, 8, GRN_E[1]); s.line(16, 11, 20, 11, DARK)
    for (x0, y0, x1, y1) in ((14, 4, 9, -1), (12, 1, 8, 2), (18, 3, 18, -1), (22, 4, 27, -1), (25, 1, 30, 2)): s.line(x0, y0, x1, y1, R[1])   # a crown of living branches
    for (x, y) in ((8, 0), (9, 1), (7, 2), (17, 0), (19, 0), (27, 0), (28, 1), (30, 1), (26, 1), (10, 0), (18, -0)): s.p(x, y, LEAF[(x + y) % 3])
    limb(s, 26, 15, 30, 22, 1.3, R); limb(s, 30, 22, 29.4, 28, 1.1, R)
    for (x0, y0, x1, y1) in ((29, 28, 27, 31), (30, 28, 31, 32), (29, 28, 33, 30)): s.line(x0, y0, x1, y1, R[1])
    for (x, y) in ((31, 18), (32, 17), (33, 18)): s.p(x, y, LEAF[1])                                          # a bird's-nest sprig on the shoulder
    reg('mg_sylvan_elder', s, GX2, GY2)
def unbound():                                                                                                   # the Unbound: a towering spirit of three elements, its shackles burst
    s = S(GW2, GH2)
    P = poly(s, [(9, 13), (27, 13), (28.6, 22), (25, 31), (21, 38), (18, 43), (15, 38), (11, 31), (7.4, 22)], STM, 0, (.3, .66))
    poly(s, [(10, 14), (17, 14), (16, 30), (12, 30), (8.6, 22)], FLM, 0)                                      # the left half fire
    poly(s, [(19, 14), (26, 14), (27.4, 22), (24, 30), (20, 30)], FRS, 0)                                    # the right half ice
    for (x, y) in ((17, 16), (18, 18), (17, 20), (18, 22), (19, 24), (18, 27), (17, 30), (18, 34), (18, 38)): lit(s, x, y, BOLT_E[1])   # lightning down its seam
    glowpts(s, [(12, 18), (13, 20), (11, 24), (14, 26)], FIRE_E[1]); glowpts(s, [(23, 18), (24, 21), (22, 25)], ICE_E[1])
    for (x, y, c) in ((7, 9, FLM[1]), (6, 12, FLM[2]), (29, 10, FRS[1]), (30, 13, FRS[2]), (8, 6, FLM[2])): s.p(x, y, c)
    for (side, R) in ((-1, FLM), (1, FRS)):
        x0 = 18 + side*9; limb(s, 18 + side*8, 15, x0 + side*3, 24, 1.4, R, 1 if side < 0 else 0); limb(s, x0 + side*3, 24, x0 + side*2, 31, 1.2, R, 1 if side < 0 else 0)
        for (dx, dy) in ((0, 0), (1, 1), (-1, 1)): s.p(x0 + side*2 + dx, 27 + dy, IRN[2])                      # a burst cuff, its chain swinging
        s.line(x0 + side*2, 29, x0 + side*4, 33, IRN[3]); s.p(x0 + side*4, 34, IRN[2])
    poly(s, [(13, 13), (13, 6), (16, 2), (20, 2), (23, 6), (23, 13)], STM, 0, (.34, .7))                      # the head, a storm-cloud
    lit(s, 16, 8, FIRE_E[0]); lit(s, 20, 8, ICE_E[0]); lit(s, 16, 9, FIRE_E[2]); lit(s, 20, 9, ICE_E[2])
    for (x, y) in ((15, 1), (18, 0), (21, 1), (14, 3), (22, 3)): lit(s, x, y, BOLT_E[2])
    band(s, [(x, 12) for x in range(13, 24)], IRN, 2); s.p(17, 12, DARK); s.p(19, 12, DARK)                  # the broken collar
    for (i, (x, y)) in enumerate([(10 + i, 15 + i*.55) for i in range(16)] + [(25 - i, 21 + i*.5) for i in range(12)]): s.p(int(x), int(y), IRN[1] if i % 2 else IRN[2])   # south_06 (iq-m5-353): the chains that held it, still wound about it
    reg('mg_bound_great', s, GX2, GY2)
def oldtroll():                                                                                                  # the Old Troll: grey with age, lichen-grown, a tree for a club
    s = S(GW2, GH2); R = TRS      # south_08 (iq-m5-353): grey as stone with age, its hide in lumps like boulders
    for (hip, knee, foot, k) in (((13, 32), (11, 37), (12, 42.4), 1), ((22, 32), (24, 37), (23, 42.4), 0)):
        limb(s, hip[0], hip[1], knee[0], knee[1], 2.2, R, k); limb(s, knee[0], knee[1], foot[0], foot[1], 1.8, R, k)
        band(s, [(int(foot[0]) + dx, 43) for dx in range(-3, 4)], R, k + 1)
    limb(s, 9, 15, 4, 26, 2.0, R, 1); limb(s, 4, 26, 4.6, 35, 1.7, R, 1); blob(s, 4.8, 36.4, 2.2, 1.8, R, 1)
    poly(s, [(7, 12), (27, 12), (29, 21), (26, 33), (10, 33), (6.6, 21)], R, 0, (.3, .66))
    blob(s, 10, 13, 4.6, 3.2, R); blob(s, 18, 27, 6.6, 4.6, R, 0)
    for (x, y) in ((10, 16), (13, 19), (21, 15), (9, 23), (24, 21), (15, 22)): s.p(x, y, R[2])
    for (x, y) in ((11, 14), (15, 15), (20, 18), (12, 22), (23, 24), (17, 26), (9, 19), (25, 17)): s.p(x, y, R[0]); s.p(x + 1, y + 1, R[3])      # the stony lumps, lit and shadowed
    for (x, y) in ((8, 12), (9, 11), (10, 11), (12, 12), (26, 13), (25, 12), (11, 20), (23, 28)): s.p(x, y, MSS[(x + y) % 3])   # lichen on its hide
    for (x0, y0, x1, y1) in ((18, 15, 22, 21), (19, 15, 23, 21), (13, 24, 16, 29)): s.line(x0, y0, x1, y1, '#8a5a50' if x0 != 19 else R[3])   # old wounds healed into ridges
    band(s, [(x, y) for y in (31, 32, 33) for x in range(10, 27)], GFR, 1); s.p(18, 34, GFR[3])
    blob(s, 19, 8.6, 4.4, 3.8, R); poly(s, [(19.6, 8), (27, 9.6), (26.4, 13.4), (20, 13.6)], R, 0)
    poly(s, [(22, 5.6), (28.4, 8.4), (27.6, 10.2), (22, 9)], R, 0)
    s.p(21, 7, DARK); lit(s, 22, 7, YEL_EYE); s.line(21, 12, 26, 12, DARK); dots(s, [(22, 11), (25, 11)], BN[0])
    for (x, y) in ((16, 5), (17, 4), (18, 4), (19, 5), (15, 6)): s.p(x, y, '#d8d8d0')                         # thin white hair
    limb(s, 26, 14, 30, 22, 1.8, R); limb(s, 30, 22, 29, 27, 1.5, R); blob(s, 29, 28, 2.0, 1.6, R)
    limb(s, 27, 43, 33, 9, 1.4, WD, 1)                                                                          # a young tree, torn up for a club, roots and all
    for (x0, y0, x1, y1) in ((33, 9, 31, 4), (33, 9, 35, 4), (33, 9, 34, 2)): s.line(x0, y0, x1, y1, WD[2])
    for (x, y) in ((27, 43), (25, 43), (28, 44), (26, 42)): s.p(x, y, WD[3])
    reg('mg_troll_old', s, GX2, GY2)
def jarl():                                                                                                      # the Giant-Jarl (south_08, iq-m5-353): a blue-skinned frost giant under a white fur mantle, a great axe in his hand
    s = S(GW2, GH2); R = JRB
    for (hip, knee, foot, k) in (((13.6, 31), (12.6, 36.6), (13, 42.4), 1), ((21.6, 31), (22.6, 36.6), (22, 42.4), 0)):
        limb(s, hip[0], hip[1], knee[0], knee[1], 1.9, GFR, k); limb(s, knee[0], knee[1], foot[0], foot[1], 1.6, R, k)
        band(s, [(int(foot[0]) + dx, 43) for dx in range(-3, 4)], LEATH, k + 1)
        for y in (37, 40): s.line(int(knee[0]) - 1, y, int(knee[0]) + 1, y, HMP[1 + k])
    limb(s, 9, 15, 6, 24, 1.6, R, 1); limb(s, 6, 24, 6.6, 31, 1.4, R, 1); blob(s, 6.8, 32.4, 1.8, 1.5, R, 1)
    poly(s, [(8.6, 12), (26.4, 12), (27, 20), (25, 31.6), (11, 31.6), (8.4, 20)], R, 0, (.3, .66))
    s.line(18, 14, 18, 20, R[2]); s.line(13, 19, 16, 20, R[2]); s.line(20, 20, 23, 19, R[2])
    WF = WFR
    P = poly(s, [(6, 11), (28, 11), (28.6, 15), (24, 17), (12, 17), (6.4, 15)], WF, 0)                         # a white fur mantle over both shoulders
    for x in range(7, 28, 2): s.p(x, 17, WF[2]); s.p(x + 1, 16, WF[1])
    band(s, [(x, y) for y in (29, 30, 31) for x in range(10, 27)], GFR, 1); lit(s, 18, 30, '#e8c868'); s.p(18, 30, GLD[1])
    for (x, y) in ((22, 15), (23, 16), (14, 25), (21, 26)): s.p(x, y, '#5a7ab0')
    blob(s, 19, 7.6, 3.8, 4.0, R); poly(s, [(19.6, 7.6), (24, 8.6), (23.4, 12), (19.6, 12.6)], R, 0)
    s.p(21, 7, DARK); lit(s, 22, 7, '#8ab8ff'); s.line(20, 11, 23, 11, '#6a3a3a')
    for (x, y) in ((17, 11), (18, 12), (19, 13), (20, 13), (21, 13), (19, 14), (20, 15), (16, 10), (18, 13)): s.p(x, y, '#e8f0f8')   # a braided white beard
    lit(s, 20, 15, '#9ae0ff')
    for (x, y) in ((15, 4), (16, 3), (17, 3), (18, 3), (19, 3), (20, 3), (21, 4), (15, 5), (14, 6), (22, 5)): s.p(x, y, WF[1] if x < 19 else WF[2])   # long white hair swept back
    poly(s, [(17.4, 9.6), (22.6, 9.6), (22, 13), (20.4, 16.6), (18.4, 13.6)], WF, 0); s.line(20, 11, 20, 15, WF[2]); s.p(18, 11, WF[2])   # a long white beard, braided
    limb(s, 26, 14, 29, 22, 1.5, R); blob(s, 29, 23, 1.8, 1.6, R)                                               # the near arm down to the axe
    limb(s, 29.4, 36, 29.4, 12, .7, WD, 1)                                                                       # the axe's haft
    poly(s, [(29.6, 12), (34.6, 9.6), (35.4, 14), (34.6, 18.4), (29.6, 16)], IRN, 0)                             # its broad bearded head
    s.line(35, 10, 35, 18, IRN[0]); s.p(30, 14, IRN[3])
    reg('mg_giant_jarl', s, GX2, GY2)
def seer():                                                                                                      # the Pale Seer: a blind matriarch of the deep, on a chitin throne-harness, her insects about her
    s = S(GW2, GH2); R = GLM
    poly(s, [(8, 14), (28, 14), (30, 30), (32, 43), (4, 43), (6, 30)], CHB, 0, (.3, .66))                     # a long robe of chitin scales
    for y in range(16, 43, 3):
        for x in range(7 + (y - 16)//9, 30 - (y - 16)//9, 3): s.p(x + (y % 2), y, CHB[2])
    hem(s, 4, 32, 42, CHB)
    poly(s, [(14, 13), (22, 13), (22, 26), (18, 28), (14, 26)], R, 0)
    for (x, y) in ((16, 16), (16, 18), (16, 20), (20, 16), (20, 18), (20, 20)): s.p(x, y, R[2])
    for (x, y, c) in ((18, 22, GRN_E[0]), (17, 22, GRN_E[1]), (19, 22, GRN_E[1]), (18, 23, GRN_E[2]), (18, 21, GRN_E[2])): lit(s, x, y, c)   # a glow-shell at her breast
    poly(s, [(6, 14), (14, 12), (16, 16), (9, 18)], CHB, -1); poly(s, [(30, 14), (22, 12), (20, 16), (27, 18)], CHB, -1)   # spined shoulder plates
    for (x, y) in ((5, 12), (6, 11), (31, 12), (30, 11)): s.p(x, y, CHB[1])
    blob(s, 18, 8, 3.4, 4.0, R); poly(s, [(18.6, 8.6), (22, 9.6), (21.4, 12.4), (18.6, 12.8)], R, 0)
    band(s, [(x, 8) for x in range(15, 23)], CLOTH, 2); s.line(19, 11, 21, 11, DARK)
    poly(s, [(15, 6), (12, 1), (16.6, 4)], R, 1); poly(s, [(21, 5), (25, 0), (22.6, 6)], R, 0)
    for (x, y) in ((14, 4), (16, 3), (18, 2), (20, 3), (22, 4)): lit(s, x, y, GRN_E[1])                        # a crown of glow-shells
    limb(s, 26, 15, 29, 22, .8, R); dots(s, [(29, 23), (30, 23), (30, 22)], R[1])
    limb(s, 30, 43, 30.5, 8, .6, CHB, 1)                                                                        # a staff of a chitterer's leg
    for (x, y) in ((29, 8), (32, 8), (30, 6), (31, 6)): s.p(x, y, CHB[1])
    for (x, y, c) in ((30, 7, GRN_E[0]), (31, 7, GRN_E[1]), (30, 5, GRN_E[2])): lit(s, x, y, c)
    for (x, y) in ((3, 40), (2, 41), (4, 41), (33, 41), (34, 40), (35, 41)): s.p(x, y, CHI[1])                  # small insects at her hem
    lit(s, 3, 39, GRN_E[2]); lit(s, 34, 39, GRN_E[2])
    reg('mg_gloom_seer', s, GX2, GY2)
def rookmother():                                                                                                # the Rook Mother: a great feathered hag, wings half open, a ritual knife
    s = S(GW2, GH2); F = CRF
    for (pts, k) in (([(10, 14), (3, 9), (0, 14), (1, 26), (6, 30), (10, 24)], 2), ([(26, 14), (33, 9), (35.6, 14), (35, 26), (30, 30), (26, 24)], 1)):
        P = poly(s, pts, F, k)
        for (x, y) in list(P):
            if (x + 2*y) % 4 == 0 and (x, y + 1) in P: s.p(x, y + 1, F[3])
    P = poly(s, [(10, 13), (26, 13), (28, 24), (29, 42.6), (7, 42.6), (8, 24)], F, 0, (.3, .66))
    for (x, y) in list(P):
        if (x + 3*y) % 4 == 0 and (x, y + 1) in P and s.get(x, y) in F: s.p(x, y + 1, F[min(3, F.index(s.get(x, y)) + 1)])
    hem(s, 7, 29, 42, F)
    for (x, y) in ((16, 18), (17, 19), (18, 20), (19, 19), (20, 18), (18, 21), (18, 17)): s.p(x, y, BN[1])     # a mantle of little skulls and bones
    for (x, y) in ((16, 18), (20, 18)): s.p(x, y, DARK)
    lit(s, 18, 23, '#e85a8a'); lit(s, 18, 24, '#a83a6a')
    poly(s, [(11, 13), (11, 6), (14, 2.6), (22, 2.6), (25, 6), (25, 13)], F)
    poly(s, [(17, 6.6), (22, 7), (29, 10.4), (22, 12.4), (17.4, 12)], BN, 0, (.35, .75)); s.line(22, 10, 29, 10, BN[2])   # a great beaked skull-mask
    s.p(19, 8, DARK); lit(s, 20, 8, '#ffd04a'); lit(s, 19, 9, '#ff8a3a')
    for (x, y) in ((12, 2), (14, 1), (17, 0), (20, 0), (23, 1), (25, 3)): s.p(x, y, F[0])                     # feathers raised like a crest
    limb(s, 26, 16, 29, 23, .8, CRS); dots(s, [(30, 23), (29, 24), (31, 24)], BN[2])
    for i in range(6): s.p(30 + i//2, 22 - i, STEEL[2] if i < 5 else STEEL[1])                                  # a ritual knife, hooked
    for (x, y) in ((3, 3), (7, 1), (31, 2)): s.stamp(x - 2, y - 1, ["W.b.W", ".WbW."], {'W': F[1], 'b': F[2]})   # rooks about her head
    reg('mg_crone_mother', s, GX2, GY2)
def wraithqueen():                                                                                               # the Lantern Queen: a wisp-mother grown vast, her gown full of lights
    s = S(GW2, GH2); R = WRT
    P = poly(s, [(10, 13), (26, 13), (29, 26), (26, 34), (21, 39), (18, 43.6), (15, 39), (10, 34), (7, 26)], R, 0, (.32, .66))
    for (x, y) in ((8, 28), (27, 28), (11, 35), (24, 35), (16, 40), (20, 40)): s.p(x, y, R[2])
    for (x, y) in ((12, 18), (15, 22), (21, 19), (24, 25), (13, 29), (19, 31), (17, 36), (22, 28)): lit(s, x, y, '#e8fcff'); lit(s, x, y + 1, '#7ac4f0')   # lights inside the mist
    limb(s, 10, 15, 5, 21, .8, R, 1); limb(s, 5, 21, 4, 27, .7, R, 1); dots(s, [(3, 28), (4, 28), (5, 28)], R[2])
    limb(s, 26, 15, 31, 20, .8, R); limb(s, 31, 20, 32, 15, .7, R); lit(s, 32, 13, '#ffffff'); lit(s, 32, 14, '#8ad4ff'); lit(s, 33, 13, '#c8f4ff'); lit(s, 31, 13, '#c8f4ff')   # a wisp held up in her hand
    blob(s, 18, 8, 3.4, 4.0, R); poly(s, [(18.6, 8.4), (22, 9.4), (21.4, 12.4), (18.6, 13)], R, 0)
    s.p(19, 8, '#3a5a7a'); s.p(21, 8, '#3a5a7a'); lit(s, 19, 9, '#bff4ff'); lit(s, 21, 9, '#bff4ff')
    for (x, y) in ((14, 7), (14, 9), (13, 11), (13, 13), (12, 15), (14, 5), (12, 17)): s.p(x, y, '#d8eef8')
    for (x, y) in ((14, 3), (16, 1), (18, 0), (20, 1), (22, 3), (15, 2), (21, 2)): lit(s, x, y, '#e8fcff' if y < 2 else '#8ad4ff')
    for (x, y) in ((4, 8), (7, 4), (30, 6), (33, 24), (2, 33), (31, 37)): lit(s, x, y, '#c8f4ff'); lit(s, x, y + 1, '#4a8ac8')   # her children circling
    reg('mg_wraith_queen', s, GX2, GY2)
for f in (thane, elder, unbound, oldtroll, jarl, seer, rookmother, wraithqueen): f()

# ================================================================== great beasts and crawlers, drawn at their own size
# A transform carries a regular beast's shapes onto the great canvas (k times the size, about the same anchor), so the
# master keeps its kind's silhouette; then it is dressed at the great size with what only an old master carries.
QW3, QH3, QX3, QY3 = 64, 50, 31, 48           # great beasts (the regular canvas's feet at 17,28)
CW3, CH3, CX3, CY3 = 60, 38, 30, 34           # great crawlers (the regular canvas's feet at 15,15)
class Big:
    def __init__(z, s, k, ax, ay, bx, by): z.s, z.k, z.ax, z.ay, z.bx, z.by = s, k, ax, ay, bx, by
    def P(z, x, y): return ((x - z.ax)*z.k + z.bx, (y - z.ay)*z.k + z.by)
    def pts(z, pts): return [z.P(*p[:2]) for p in pts]
    def poly(z, pts, R, k=0, cut=(.3, .72)): return poly(z.s, z.pts(pts), R, k, cut)
    def limb(z, x0, y0, x1, y1, r, R, k=0): a, b = z.P(x0, y0), z.P(x1, y1); return limb(z.s, a[0], a[1], b[0], b[1], r*z.k, R, k)
    def blob(z, cx, cy, rx, ry, R, k=0, cond=None): c = z.P(cx, cy); return blob(z.s, c[0], c[1], rx*z.k, ry*z.k, R, k, cond)
    def line(z, x0, y0, x1, y1, c): a, b = z.P(x0, y0), z.P(x1, y1); z.s.line(round(a[0]), round(a[1]), round(b[0]), round(b[1]), c)
    def thick(z, x0, y0, x1, y1, c, r=.5):                                                                      # a line that keeps its weight at the great size
        a, b = z.P(x0, y0), z.P(x1, y1)
        for (x, y) in segpts(a[0], a[1], b[0], b[1], r*z.k*.6): z.s.p(x, y, c)
    def dot(z, x, y, c, glow=False):
        a = z.P(x + .5, y + .5); n = max(1, round(z.k*.8))
        for dx in range(n):
            for dy in range(n): (lit if glow else (lambda s, x, y, c: s.p(x, y, c)))(z.s, int(a[0] - n/2 + dx), int(a[1] - n/2 + dy), c)
def bigquad(z, body, head, legs, R, tail=None):
    for (pts, kk) in legs:
        if kk:
            for i in range(len(pts) - 1): z.limb(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk)
    if tail:
        for i in range(len(tail) - 1): z.limb(tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], tail[i][2], R, 1)
    z.poly(body, R, 0, (.25, .6)); z.poly(head, R, 0, (.4, .8))
    for (pts, kk) in legs:
        if not kk:
            for i in range(len(pts) - 1): z.limb(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, 0)
def gq(): s = S(QW3, QH3); return s, Big(s, 1.72, QX, QY, QX3, QY3)
def gc(): s = S(CW3, CH3); return s, Big(s, 1.9, CXX, CYY, CX3, CY3)
def scars(z, segs, c='#9a5a52'):
    for (x0, y0, x1, y1) in segs: z.line(x0, y0, x1, y1, c)

def gboar():                                                                                                     # the Tusked King: a boar the size of an ox, brown and scarred (south_03), its tusks ringed in gold
    s, z = gq()
    body = [(8, 15), (13, 10.4), (20, 9.4), (25, 12.5), (26, 19), (21, 21), (12, 20.6), (7.5, 18.5)]; head = [(23, 12), (27, 11.5), (31.5, 15), (33.4, 17), (33, 19.4), (28, 19.4), (24.5, 18.5)]
    bigquad(z, body, head, legset(23, 12, 19, 27, 1.15), BRL)
    for x in range(12, 25): z.thick(x, 10 - (x < 14) + (x > 20), x + .4, 8.4 - (x % 2)*.8, BRL[3] if x % 2 else BRL[1], .45)   # a mane of bristles standing up
    for x in (13, 16, 19, 22): z.line(x, 12, x - .5, 18, BRL[2])
    scars(z, ((15, 13, 18, 16.6), (19, 12.6, 21, 15), (16.4, 12.4, 19.4, 16)), '#b03a34')
    z.dot(28, 14, DARK); z.dot(29, 14, RED_EYE, True); z.dot(33, 18, '#c8907c'); z.dot(33, 17, '#c8907c'); z.dot(34, 18, '#8a5a50')
    for (pts, k) in (([(29, 18.4), (31.8, 15.4), (33, 12.6), (32.6, 16.6), (30.4, 19.2)], 0), ([(27.6, 18.6), (29.6, 16), (30.4, 14), (30.2, 17), (28.6, 19.4)], 1)):   # two great tusks
        z.poly(pts, HRN, k)
    z.dot(31, 16, GLD[1]); z.dot(31, 17, GLD[2])
    for (x, y) in ((25, 11), (26, 10)): z.dot(x, y, BRL[2])
    z.line(6, 15, 4.6, 17.6, BRL[2])
    reg('mgq_beast_boar', s, QX3, QY3)
def gbear():                                                                                                     # the Cave Mother: a great bear, a white blaze, old spear-heads in her hide
    s, z = gq()
    body = [(5, 17), (8, 11), (14, 8.5), (20, 7), (25, 9.5), (27, 15), (25.5, 21), (18, 21.5), (9, 21.5), (5, 20)]; head = [(24, 11), (28, 10), (30, 11.5), (33.6, 13.5), (33.4, 16), (29.4, 16.6), (26, 17)]
    bigquad(z, body, head, legset(24, 10, 20, 27, 1.7), FURB)
    z.blob(27, 10, 1.1, 1.0, FURB, 1); z.dot(29, 12, DARK); z.dot(30, 12, RED_EYE, True); z.dot(33, 14, DARK); z.dot(34, 14, DARK)
    z.poly([(31, 14.6), (33.2, 15), (33, 16.2), (31, 16.2)], ['#e0c8a8', '#b89a7c', '#8a7058', '#5c4838'], 0)
    for x in range(8, 25, 2): z.line(x, 9.4 + abs(x - 19)*.12, x - .6, 13, FURB[0] if x % 4 else FURB[2])  # the shaggy hump catching the light
    z.poly([(19, 15), (23, 13.4), (25, 16.4), (21, 18)], ['#e8e0d0', '#c0b6a4', '#8c8476', '#5e584e'], 0)   # a white blaze on her chest
    for (x0, y0, x1, y1) in ((13, 10, 11, 6.4), (17, 9, 16.4, 5.6)):                                          # broken spear-shafts left in her back
        z.thick(x0, y0, x1, y1, WD[1], .5); z.dot(x1, y1, IRN[1])
    scars(z, ((9, 14, 13, 17.6), (10, 13.4, 14, 17), (21, 11, 23, 13)))
    for (x, y) in ((22, 27), (25, 27), (8, 27), (11, 27), (23, 27), (26, 27)): z.dot(x, y, BN[1])
    reg('mgq_beast_bear', s, QX3, QY3)
def gwolf(R, name, eye, kind):                                                                                   # the Pack Father, the Hound of the Pit, each its own
    s, z = gq()
    body = [(8, 15), (12, 12), (21, 11), (25, 12.6), (26, 19), (22, 21), (16, 19.2), (11, 19.6), (7.5, 17.5)]; head = [(22, 12.5), (25.6, 8.4), (28.6, 8), (30.4, 10), (34, 11), (34.2, 13.2), (30, 14), (27, 16.5), (24, 17.5)]
    bigquad(z, body, head, legset(24, 12, 19, 27, 1.05), R, [(8.5, 14.5, 1.15), (5, 16.5, 1.05), (3.2, 21.4, .8)])
    z.poly([(26.8, 8.6), (27.6, 5), (29, 8.2)], R, 0); z.poly([(25.6, 9), (25.8, 5.6), (27.4, 8.6)], R, 1)
    z.dot(29, 10, DARK); z.dot(30, 10, eye, True); z.dot(34, 12, DARK); z.line(30, 13.2, 33.6, 13, R[3])
    for (x, y) in ((31, 13.6), (33, 13.6)): z.dot(x, y, BN[0])
    for x in range(11, 24, 1): z.thick(x, 12.4 - (x > 15)*.5, x - .8, 10.4 - (x % 2)*.6, R[0] if x % 3 == 0 else R[1], .4)   # a heavy ruff of hackles
    if kind == 'wolf':
        scars(z, ((28, 9, 30.6, 12.6), (14, 14, 17, 17)))                                                    # an eye scarred across, a torn flank
        for (x, y) in ((27, 7), (28, 6)): z.dot(x, y, '#9a5a52')
        for x in (13, 16, 19): z.line(x, 18, x, 19.4, R[3])
    else:                                                                                                       # a hound of the pit: ember cracks, a burning mane, a chain collar
        for (x, y) in ((13, 15), (14, 16), (18, 14), (19, 15), (23, 16), (11, 17), (16, 17), (21, 18)): z.dot(x, y, EMB[2], True)
        for (x, y, c) in ((22, 9.6, EMB[1]), (21, 8.6, EMB[2]), (24, 8.4, EMB[1]), (23, 7.4, EMB[0]), (19, 9.6, EMB[2]), (25, 6.6, EMB[2]), (17, 9.8, EMB[3]), (20, 8, EMB[1])): z.dot(x, y, c, True)
        for x in range(23, 28): z.dot(x, 14.6 + (x % 2)*.3, IRN[1 + (x % 2)])
        z.dot(33, 14.4, EMB[1], True)
    reg(name, s, QX3, QY3)
def gstag():                                                                                                     # the White Hart: a ghost stag with a great crown of antlers hung with moss and lights
    s, z = gq(); R = ['#eef2f4', '#bcc8d0', '#8a96a6', '#5c6478']
    for (pts, kk) in legset(23, 12, 18, 27, .72):
        if kk:
            for i in range(len(pts) - 1): z.limb(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk + 1)
    z.poly([(9, 14), (13, 12), (21, 11.5), (25, 13), (25.6, 18), (21, 19.6), (12, 19), (8.6, 17)], R, 0, (.25, .6))
    z.poly([(21.5, 13), (24.5, 7), (27, 6), (28, 8), (25.8, 13.5), (24.5, 16)], R, 0, (.4, .8))
    z.poly([(25.6, 6), (28, 4.8), (32.6, 6.8), (32.4, 8.6), (28.4, 9), (26.6, 8.8)], R, 0, (.4, .8))
    for (pts, kk) in legset(23, 12, 18, 27, .72):
        if not kk:
            for i in range(len(pts) - 1): z.limb(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, 0)
    for (x0, y0, x1, y1) in ((27, 5, 23.6, .4), (25.4, 2.6, 21.6, 2), (24.4, 1.2, 23, -1.4), (28, 5, 30.6, .2), (29.4, 2.6, 33.4, 1.8), (30.4, 1, 31.6, -1.4), (23.4, 1.4, 20.6, -.6), (31, .8, 34, -.4)):   # a great crown of antlers
        z.thick(x0, y0, x1, y1, HRN[1] if x1 < 28 else HRN[2], .5)
    for (x, y) in ((22, 2), (33, 1.6), (24, -1)): z.dot(x, y, MSS[1])                                          # moss hanging from the tines
    for (x, y) in ((21, .2), (31.2, -1), (34, 0)): z.dot(x, y, '#c8fff0', True)                               # lights caught in them
    z.dot(25, 7, R[2]); z.dot(28, 6, DARK); z.dot(29, 6, '#9affd8', True); z.dot(32, 8, DARK)
    for (x, y) in ((14, 14), (17, 13), (20, 15), (16, 16), (12, 16), (19, 17), (22, 14)): z.dot(x, y, '#c8fff0', True)
    z.dot(8, 14, R[0])
    reg('mgq_fey_stag', s, QX3, QY3)
def gcentipede():                                                                                                # the Thousand-Legs: a centipede long as a cart, plated, its head reared
    s, z = gc()
    for i in range(10):
        x = 2 + i*2.6; y = 11 - max(0, i - 6)*1.6 + math.sin(i*.9)*1.1
        z.line(x, y, x - 1, y + 2.4, CHR[2]); z.line(x - 1, y + 2.4, x - 2, 15, CHR[3])
        z.blob(x, y, 1.9, 1.8, CHR, 0)
        z.line(x - 1, y - 1.2, x + 1, y - 1.2, CHR[0]); z.line(x, y + 1, x + 1, y + 1.4, CHR[3])
        z.line(x + 1, y + 1, x + 2, y + 3.4, CHR[1]); z.line(x + 2, y + 3.4, x + 3, 15, CHR[2])
    z.blob(28, 4.6, 2.4, 2.0, CHR); z.dot(29, 3.6, DARK); z.dot(29, 4, '#ffd06a', True); z.dot(28.4, 4.6, '#ffd06a', True)
    z.thick(28, 2.6, 25, -1.4, CHR[2], .4); z.thick(29.4, 2.6, 30.4, -1.6, CHR[2], .4)
    for (x0, y0, x1, y1) in ((29.4, 6, 30.6, 8.6), (28.2, 6.4, 28.6, 9)): z.thick(x0, y0, x1, y1, HRN[1], .45)    # venom fangs, dripping
    z.dot(30.6, 9.2, '#c8f070', True)
    reg('mgc_beast_centipede', s, CX3, CY3)
def gbeetle():                                                                                                   # the Carrion Queen: a beetle with a great horn and a cracked, iridescent shell
    s, z = gc()
    for (x, kx) in ((10, 8), (14, 14), (18, 19)): jx = z.P(x, 11); kx2 = z.P(kx - 1, 9); fx = z.P(kx - 3, 15); limb(s, jx[0], jx[1], kx2[0], kx2[1], .7, CHT, 1); limb(s, kx2[0], kx2[1], fx[0], fx[1], .6, CHT, 2)
    z.blob(14, 9.2, 7.8, 4.9, CHT, 0, None)
    for y in range(2, 40):
        for x in range(60):
            if s.get(x, y) and y > z.P(0, 12.4)[1] + .5 and x < z.P(22, 0)[0]: s.a[y][x] = None                   # (the shell's flat underside)
    z.line(14, 4.4, 15, 12, CHT[3]); z.line(14.4, 4.4, 15.4, 12, CHT[2])
    for (x, y) in ((9, 6), (10, 5.6), (11, 6), (8, 7), (17, 6), (18, 6.6), (12, 5.4)): z.dot(x, y, '#a8d8c8' if x < 14 else '#c8a8e8')   # an oily sheen of colours
    scars(z, ((10, 8, 12, 10.6), (17, 9, 19, 7.4)), CHT[3])
    z.poly([(20.5, 6.6), (24, 7), (24.8, 11.4), (20.6, 12.2)], CHT, 1)
    z.blob(25.8, 10.2, 1.9, 1.7, CHT, 1); z.dot(26, 9, DARK); z.dot(27, 10, GRN_EYE, True)
    z.poly([(25, 8.6), (27, 4.6), (29.6, 2.4), (28.6, 6), (26.6, 9.4)], HRN, 0)                               # a great forward horn
    z.line(27, 12, 29.4, 11, CHT[3]); z.line(27, 12, 29.4, 13.4, CHT[2])
    for (x, kx) in ((11, 9), (15, 15), (19, 21)): jx = z.P(x, 12); kx2 = z.P(kx, 11); fx = z.P(kx + 1, 15); limb(s, jx[0], jx[1], kx2[0], kx2[1], .8, CHT, 0); limb(s, kx2[0], kx2[1], fx[0], fx[1], .7, CHT, 1)
    reg('mgc_beast_beetle', s, CX3, CY3)
def gcog():                                                                                                      # the Clockwork Queen: an iron spider of brass gears, a furnace heart, a riding-cage on its back
    s, z = gc()
    for (x, kx) in ((11, 7), (14, 11), (17, 19), (20, 23)):
        a, b, c = z.P(x, 10), z.P(kx, 4.4), z.P(kx - (1 if kx < 15 else -1)*2.4, 15); limb(s, a[0], a[1], b[0], b[1], .8, GIRN, 1); limb(s, b[0], b[1], c[0], c[1], .7, GIRN, 2)
        s.p(int(b[0]), int(b[1]), BRS[1])
    for a in range(16):
        t = a/16*2*math.pi; z.dot(15.5 + math.cos(t)*5.8, 8.2 + math.sin(t)*3.9, BRS[2])
    z.blob(15.5, 8.2, 5.2, 3.5, BRS); z.blob(15.5, 8.2, 1.8, 1.2, BRS, 2)
    for a in range(8): t = a/8*2*math.pi; z.dot(12 + math.cos(t)*2.2, 6.6 + math.sin(t)*1.5, BRS[0] if a < 4 else BRS[3])   # a second, smaller gear
    z.dot(15.5, 8.2, EMB[1], True); z.dot(16, 8.6, EMB[2], True)                                             # the furnace heart through the hub
    z.poly([(19.5, 8.6), (23.6, 9), (23.8, 12.6), (19.5, 12.8)], GIRN)
    z.dot(22, 10, '#ff5a3a', True); z.dot(21, 10, '#ffb06a', True); z.dot(23, 11, '#ff5a3a', True)
    z.thick(13, 4.6, 12, 1.4, IRN[2], .4); z.dot(12, 1, '#c8c8d0')                                              # a smokestack, its smoke
    z.dot(11.6, -.2, '#a8a8b0')
    for (x, kx) in ((12, 9), (15, 14), (18, 20), (21, 25)):
        a, b, c = z.P(x, 11), z.P(kx, 6.6), z.P(kx + (1 if kx > 15 else -1), 15); limb(s, a[0], a[1], b[0], b[1], .9, GIRN, 0); limb(s, b[0], b[1], c[0], c[1], .8, GIRN, 1)
        s.p(int(b[0]), int(b[1]), BRS[0])
    reg('mgc_construct_cog', s, CX3, CY3)
def gslug():                                                                                                     # the Pale Devourer: a slug like a hill, half-dissolved bones in its glassy flesh
    s, z = gc()
    for x in range(1, 11): z.dot(x, 15, '#c8d4b8' if x % 3 else '#e8f0dc')
    z.poly([(3, 15), (7, 9.4), (15, 7), (23, 7.6), (26.6, 10.6), (26.2, 15.4)], SLG, 0, (.3, .66))
    for x in range(6, 25, 3): z.line(x, 9.6 + (x < 10), x + 1, 14, SLG[2])
    for (x, y) in ((12, 11), (16, 12), (19, 10.6)): z.dot(x, y, BN[2])                                       # bones afloat inside it
    z.line(12, 11, 14, 12, BN[1]); z.line(17, 11, 19, 12.6, BN[2])
    for (x, y) in ((9, 9.6), (13, 8.4), (18, 8), (22, 8.6), (11, 9.4)): z.dot(x, y, '#ffffff', True)
    for (x0, y0, x1, y1) in ((23, 8, 25, 3.4), (25, 8, 28.4, 4.6)): z.thick(x0, y0, x1, y1, SLG[1], .5)
    z.blob(25, 3, 1.1, 1.0, SLG); z.blob(28.6, 4.2, 1.1, 1.0, SLG, 1); z.dot(25, 2.6, DARK); z.dot(28.6, 3.8, DARK)
    z.poly([(24.6, 12), (27.4, 12.4), (27, 14.6), (24.4, 14.2)], ['#6a4a48', '#4a3236', '#342428', '#241a1e'], 0)   # a round maw of rasping teeth
    for (x, y) in ((25, 12.4), (26.6, 12.6), (25.4, 14)): z.dot(x, y, BN[0])
    for x in range(4, 26): z.dot(x, 15, SLG[3])
    reg('mgc_fungal_slug', s, CX3, CY3)
def gcrab():                                                                                                     # the Reef Tyrant: a crab under a crust of barnacles and weed, one claw grown huge
    s, z = gc()
    for (x, kx) in ((10, 6), (12, 9), (18, 21), (20, 24)):
        a, b, c = z.P(x, 11), z.P(kx, 8.6), z.P(kx + (-1 if kx < 15 else 1), 15); limb(s, a[0], a[1], b[0], b[1], .8, CRB, 1); limb(s, b[0], b[1], c[0], c[1], .7, CRB, 2)
    z.blob(15, 9.8, 6.6, 3.9, CRB, 0, None)
    for y in range(38):
        for x in range(60):
            if s.get(x, y) and y > z.P(0, 12.4)[1] + .5 and z.P(8, 0)[0] < x < z.P(22, 0)[0]: s.a[y][x] = None
    z.line(10, 12, 20, 12, CRB[3])
    for (x, y) in ((11, 8), (13, 7), (17, 7.4), (19, 9), (14, 6.6)): z.dot(x, y, '#e8e4d8')                    # barnacles
    for (x, y) in ((16, 6.6), (12, 9), (18, 8)): z.dot(x, y, KLP[1])                                           # weed trailing
    z.line(12, 9, 11.4, 12, KLP[2]); z.line(18, 8.4, 18.6, 11.6, KLP[2])
    for (x, y) in ((13, 6), (16, 6)): z.line(x, 7, x, 4.6, CRB[2]); z.dot(x, 4, DARK)
    z.dot(13, 4, '#fff0a0', True); z.dot(16, 4, '#fff0a0', True)
    z.limb(10, 11, 5.4, 8, .7, CRB, 1); z.poly([(2.4, 4.4), (7.6, 4.8), (7.4, 8.4), (2.6, 8.6)], CRB, 1); z.line(4, 4, 5, 6.4, DARK)   # the lesser claw
    z.limb(20, 11, 24.6, 7.6, 1.0, CRB, 0)                                                                      # the great claw, raised
    z.poly([(22, 2), (29.6, 2.6), (29.6, 9), (22.4, 9.4)], CRB, 0); z.poly([(25, 4.8), (29.8, 3.6), (29.6, 5.6), (25.4, 6.4)], ['#5a1e28', '#3e1420', '#2c0e18', '#200a12'], 0)
    for (x, y) in ((23, 3), (27, 3.4), (24, 8)): z.dot(x, y, '#e8e4d8')
    reg('mgc_drowned_crab', s, CX3, CY3)
gboar(); gbear(); gwolf(FUR, 'mgq_beast_wolf', RED_EYE, 'wolf'); gwolf(DMK, 'mgq_demon_hound', EMB[1], 'hound'); gstag()
gcentipede(); gbeetle(); gcog(); gslug(); gcrab()
def gspider():                                                                                                   # the Brood Queen: a spider as big as a wagon, an egg-sac on her back, her web trailing
    s, z = gc()
    for (h, k, f) in SPIDER_FAR: z.thick(h[0], h[1], k[0], k[1] - .4, SPD[2], .42); z.thick(k[0], k[1] - .4, f[0], f[1], SPD[3], .36); z.dot(k[0], k[1] - .6, SPD[1])   # the far legs, kneed high
    z.blob(8.6, 8.4, 6.4, 4.8, SPD, 0)
    EGG = ['#f0e2c4', '#d0bc98', '#9c8a72', '#665a50']
    for (x, y, r) in ((5.4, 5.4, 1.5), (8, 4.2, 1.6), (10.6, 4.8, 1.4), (6.6, 2.8, 1.3), (9.4, 2.4, 1.3), (4.4, 7.6, 1.2)): z.blob(x, y, r, r*.9, EGG, 0)   # a clutch of eggs on her back (south_10)
    for (x, y) in ((8, 8), (9, 9), (10, 8), (9, 7), (7, 9), (11, 9)): z.dot(x, y, '#c84a3a')
    z.blob(17.6, 9.6, 3.4, 2.9, SPD, 0)
    for (x, y) in ((19.4, 8.6), (20.4, 8.6), (19.6, 7.6), (20.6, 9.6), (18.6, 8.2), (20, 10.4)): z.dot(x, y, '#ff4a3a' if (int(x) + int(y)) % 2 else '#ff9a6a', True)
    z.thick(20, 12, 22.4, 13.6, BN[1], .45); z.thick(19, 12.4, 20.4, 14, BN[1], .45); z.dot(22.4, 14, '#c8f070', True)
    for (h, k, f) in SPIDER_NEAR: z.thick(h[0], h[1], k[0], k[1], SPD[1], .46); z.thick(k[0], k[1], f[0], f[1], SPD[2], .4); z.dot(k[0], k[1] - .2, SPD[0])   # the near legs, from her cephalothorax
    for (h, k, f) in SPIDER_NEAR: z.dot(f[0], f[1] - .3, SPD[3])                                              # their clawed tips
    for i in range(6): s.p(2 + i, 33 - i//2, '#e8e4d8')                                                        # a strand of web behind her
    reg('mgc_brood_queen', s, CX3, CY3)
def glurker():                                                                                                   # the Deep Maw: a lurker grown huge in the dark, its lure a lantern, its jaw a cave
    s, z = gc()
    z.poly([(1, 7), (5, 10.6), (1, 14)], LRK, 1)
    z.poly([(4, 10), (9, 6), (17, 5.4), (22, 7.2), (24, 12.6), (17, 14.6), (8, 13.6)], LRK, 0, (.3, .62))
    z.poly([(9, 12.6), (20, 12.4), (22.6, 13.6), (17, 14.6), (9.6, 14)], LRB, 0)
    for x in range(8, 20, 2): z.line(x, 6.6, x + 1, 11, LRK[2])
    for (x, y) in ((10, 8), (14, 7), (18, 9), (12, 10)): z.dot(x, y, '#d8d4c4')                               # barnacles on its scales
    z.poly([(10, 5.6), (13, 1.4), (15, 5.4)], LRK, 1); z.poly([(15, 5.4), (18, 2.4), (19.6, 6.2)], LRK, 1)
    z.poly([(20.6, 7), (29, 7.6), (29.6, 11.4), (24, 14.4), (21, 13)], LRK, 0)
    z.poly([(22.6, 10.4), (29, 10.2), (28.4, 12), (23.6, 13)], ['#6a3a40', '#4a2630', '#341a24', '#24121a'], 0)  # the gaping maw
    for (x, y) in ((23.4, 10.2), (25, 10.2), (26.6, 10.2), (28.2, 10.2), (24.2, 12.4), (26, 12), (27.6, 11.6)): z.dot(x, y, '#f4f0e0')
    z.dot(23, 8.4, DARK); z.dot(24, 8.4, YEL_EYE, True)
    z.thick(22.6, 7.4, 25, 3, LRK[2], .4); z.thick(25, 3, 28, 2.4, LRK[2], .35)
    for (dx, dy) in ((0, 0), (1, 0), (0, 1), (1, 1)): lit(s, *[int(v) for v in z.P(28.6 + dx*.5, 2.4 + dy*.5)], '#e8fff0')
    z.dot(28.6, 3.4, '#6affc8', True)
    reg('mgc_lurker_maw', s, CX3, CY3)
gspider(); glurker()
