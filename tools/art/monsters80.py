# Every monster redrawn more realistically (iq-m5-080; the user, 2 Nov: "monsters more realistically drawn"). Exec'd last by
# sprites.py, after world67d.py, so every name it registers keeps its place in the atlas's order and only the new great
# forms are appended at the end. The World Builder's language (.claude/skills/pixel-world-design): one sun from the upper
# left (each mass banded: its left lit, its right in shade, its top edge catching the light, its underside darker),
# hue-shifted ramps of four tones lightest first (warm lights, cool darks, never black), coloured outlines from S.img,
# emissives (eyes, runes, embers) outside the ramps and never outlined (S.no).
#   bipeds   a new, taller grid (30 x 38, feet at 14,35; the bottom row 34): a person-sized figure about 29 px tall with a
#            head of about seven rows (about 4.3 heads, no longer 2), limbs with joints, a believable stance. Layered as
#            before: a body ('mb_'), a head ('mh_') and the role's weapon in the near hand at about (19,24) ('mw_').
#            The rig's regions for these (view/rigdata.js FAMILY.mon) follow the grid: the head above row 13, the near
#            arm from x 18 (pivot at the shoulder, 18.5,14.5), the far arm to x 10, the legs from row 25.
#   beasts   side-on, facing right, on a 36 x 30 canvas (feet at row 27): wolves deep in the chest, a boar low and
#            bristled, a bear humped at the shoulder, a bone hound, a hell hound, a stag with branching antlers.
#   crawlers 30 x 18 (as before): jointed legs, carapaces with sheen, a slug's wet glisten.
#   swarms   30 x 20 (as before): five or six small things, each drawn as itself.
#   masters  the undead's and the cultists' masters gain great forms of their own (36 x 46, feet at 17,44, as the newer
#            families'), drawn by view/world.js in place of the regular look scaled up (GREAT_LOOK); the newer families'
#            five great forms are redrawn here at the mythic masters' bar.
import math

MW, MH, MX, MY = 30, 38, 14, 35

# ------------------------------------------------------------------ the kit
def segpts(x0, y0, x1, y1, r):
    out = []; dx, dy = x1 - x0, y1 - y0; L = dx*dx + dy*dy
    for y in range(int(min(y0, y1) - r - 1), int(max(y0, y1) + r + 2)):
        for x in range(int(min(x0, x1) - r - 1), int(max(x0, x1) + r + 2)):
            px, py = x + .5, y + .5; t = max(0., min(1., ((px - x0)*dx + (py - y0)*dy)/L)) if L else 0.
            if math.hypot(px - (x0 + t*dx), py - (y0 + t*dy)) <= r: out.append((x, y))
    return out
def ellpts(cx, cy, rx, ry, cond=None):
    return [(x, y) for y in range(int(cy - ry - 1), int(cy + ry + 2)) for x in range(int(cx - rx - 1), int(cx + rx + 2))
            if ((x + .5 - cx)/rx)**2 + ((y + .5 - cy)/ry)**2 <= 1 and (cond is None or cond(x, y))]
def polypts(pts):
    out = []; n = len(pts); ys = [p[1] for p in pts]; xs = [p[0] for p in pts]
    for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
        for x in range(int(min(xs)) - 1, int(max(xs)) + 2):
            px, py = x + .5, y + .5; inside = False; j = n - 1
            for i in range(n):
                xi, yi = pts[i]; xj, yj = pts[j]
                if ((yi > py) != (yj > py)) and (px < (xj - xi)*(py - yi)/(yj - yi + 1e-9) + xi): inside = not inside
                j = i
            if inside: out.append((x, y))
    return out
def band(s, pts, R, k=0, cut=(.3, .72), top=True):
    """a mass in the one sun: each row's left lit, its right in shade, its top edge catching the light, its underside darker"""
    P = set(pts); rows = {}
    for (x, y) in P: rows.setdefault(y, []).append(x)
    for (x, y) in P:
        xs = rows[y]; lo, hi = min(xs), max(xs); rel = (x - lo + .5)/(hi - lo + 1)
        i = 0 if rel < cut[0] else 1 if rel < cut[1] else 2
        if top and (x, y - 1) not in P and i > 0: i -= 1
        if (x, y + 1) not in P and (x, y - 1) in P: i += 1
        s.p(x, y, R[max(0, min(len(R) - 1, i + k))])
    return P
def limb(s, x0, y0, x1, y1, r, R, k=0): return band(s, segpts(x0, y0, x1, y1, r), R, k)
def blob(s, cx, cy, rx, ry, R, k=0, cond=None): return band(s, ellpts(cx, cy, rx, ry, cond), R, k)
def poly(s, pts, R, k=0, cut=(.3, .72)): return band(s, polypts(pts), R, k, cut)
def lit(s, x, y, c):
    s.p(x, y, c); s.no.add((int(x), int(y)))
def dots(s, pts, c):
    for (x, y) in pts: s.p(x, y, c)

# ------------------------------------------------------------------ ramps (lightest first; warm lights, cool darks)
BN = ['#f2ead2', '#cdbf9e', '#968a72', '#5c5460']          # bone
BNO = ['#e4d8b8', '#b4a684', '#7c705e', '#4c4450']         # old bone, in shade
RST = ['#d0a070', '#9c6842', '#664434', '#3a2830']         # rust
IRN = ['#c8ccd2', '#8c929e', '#5a5e6e', '#363846']         # iron
BRS = ['#f4dc8a', '#c89a44', '#8a6226', '#4e3424']         # brass
GHL = ['#c8cea6', '#94a07c', '#62705c', '#3c4446']         # a ghoul's grey-green skin
RAG = ['#8c7a5c', '#665640', '#46392e', '#2c2428']         # grave rags
RBR = ['#dc5a4c', '#a42e34', '#6c1c2e', '#3e1426']         # the red robe
RBK = ['#6e6680', '#48425a', '#2e2a3c', '#1c1a26']         # the black robe
ASH = ['#e6d2bc', '#b8987e', '#80665a', '#4e3e44']         # pale, ashen hands
HMP = ['#dcc48c', '#aa8c58', '#76603e', '#4a3c30']         # hemp rope
GLD = ['#fff0a0', '#ecb848', '#ac721e', '#664218']         # gold
WD = ['#c48c58', '#94643c', '#644028', '#3e2a22']          # wood
HRN = ['#f0e4c4', '#c2a882', '#8a7058', '#544038']         # horn
STN = ['#b4b6c2', '#868898', '#5e6072', '#3c3c4e']         # golem stone, blue-grey boulders (south_04, iq-m5-353)
GIRN = ['#d2d8e0', '#909aaa', '#5e6476', '#3a3e52']        # golem iron
MSS = ['#a8c460', '#6e9044', '#46663a', '#2c4434']         # moss
MYC = ['#dcd6c2', '#a89e8c', '#74686e', '#463a4c']         # a fungal stalk, pallid and bruised (the user: eerier; south_05, iq-m5-353)
CAPR = ['#ff7a62', '#d8383c', '#962434', '#561a30']        # a red cap
CAPB = ['#d8a874', '#a87448', '#744c34', '#46302c']        # a brown cap
CAPG = ['#b8f0ff', '#6ac4e8', '#3a84b4', '#24527a']        # a glowing blue cap
GILL = ['#f0dcc0', '#c4a88c', '#8c7468', '#5a4a52']
DRW = ['#bcd4c8', '#86a8a0', '#587a7e', '#344e5c']         # drowned skin, waterlogged
SLC = ['#9cb0a8', '#6c8484', '#48585e', '#2c3842']         # sodden cloth
KLP = ['#8aa84a', '#5a7a36', '#3a5430', '#24382a']         # kelp
FEYS = ['#e6eedc', '#b4c8b0', '#7e9890', '#4e6470']        # fey skin, pale green-grey
BRK = ['#a88c6c', '#7a6048', '#544034', '#342830']         # bark
LEAF = ['#a8d060', '#6c9c42', '#46723a', '#2a4a34']        # leaves
DMN = ['#e0644c', '#a8343a', '#6c2034', '#3c1426']         # demon hide
DMK = ['#5c4048', '#3c2a34', '#281c26', '#18121a']         # demon black hide
FUR = ['#a8967c', '#7c6a58', '#564840', '#36302e']         # a grave wolf's fur
FURB = ['#8a6a4c', '#644a36', '#44322a', '#2a2024']        # a bear's fur
BRL = ['#a0704a', '#744e34', '#4e3426', '#30201c']         # a boar's bristles, warm brown (south_03, iq-m5-353)
CHT = ['#7a8a62', '#56644a', '#3a4636', '#242c26']         # chitin
CHR = ['#c46c3c', '#8e4428', '#5c2c22', '#381c1c']         # a centipede's rust-red
SLG = ['#d8d49c', '#aaa470', '#767452', '#4a4a3c']         # a slug
CRB = ['#ff8a5c', '#d8503a', '#963030', '#5a1e28']         # a crab
EMB = ('#fff4b0', '#ffc24a', '#ff7a2a', '#d84020')         # embers and fire (emissive)
RED_EYE, ICE_EYE, YEL_EYE, GRN_EYE, VIO_EYE = '#ff5a3a', '#9ae8ff', '#f0f070', '#a8ff7a', '#c89aff'
DARK = '#1c1620'                                           # a socket's dark (never black)

# ------------------------------------------------------------------ the biped bodies (no head, nothing held)
def leg(s, hip, knee, ankle, R, k=0, r=1.0, foot=None, fr=None):
    limb(s, hip[0], hip[1], knee[0], knee[1], r + .15, R, k); limb(s, knee[0], knee[1], ankle[0], ankle[1], r, R, k)
    if foot: band(s, [(x, foot[1]) for x in range(foot[0], foot[0] + foot[2])] + ([(x, foot[1] - 1) for x in range(foot[0], foot[0] + 2)] if fr else []), fr or R, k + 1)
def skel_body():
    s = S(MW, MH); B = BN
    # the far leg (in shade), then the far arm
    limb(s, 12.5, 25, 11.5, 29, .7, BNO, 1); blob(s, 11.5, 29.5, 1.1, .9, BNO, 1)
    limb(s, 11.5, 30, 11.5, 33.5, .6, BNO, 1); s.p(12, 31, BNO[3]); s.p(12, 32, BNO[2])
    dots(s, [(10, 34), (11, 34), (12, 34)], BNO[2]); s.p(13, 34, BNO[3])
    limb(s, 10.5, 15, 9.5, 19, .6, BNO, 1); blob(s, 9.5, 19.5, .9, .9, BNO, 1); limb(s, 9.5, 20, 9.5, 23, .55, BNO, 1)
    dots(s, [(9, 24), (8, 24), (9, 25), (8, 25)], BNO[2]); s.p(10, 25, BNO[3])
    # the spine, the shoulders' girdle, the ribs (open between, so the dark shows through)
    for y in range(12, 23): s.p(14, y, B[1] if y % 2 else B[2])
    for y in range(13, 23, 2): s.p(15, y, B[2])
    s.line(10, 14, 18, 14, B[1]); s.p(10, 14, B[0]); s.p(11, 14, B[0]); s.p(18, 14, B[2])
    for (y, x0, x1) in ((16, 10, 18), (18, 10, 18), (20, 11, 17), (22, 12, 16)):
        for x in range(x0, x1 + 1):
            if x in (14, 15): continue
            rel = (x - x0)/(x1 - x0); s.p(x, y, B[0] if rel < .3 else B[1] if rel < .7 else B[2])
        s.p(x0, y + 1, B[2]); s.p(x1, y + 1, B[3])                                                    # each rib curves down at its end
    for y in (15, 16, 17, 18): s.p(16, y, B[1] if y < 17 else B[2])                                       # the breastbone
    # the pelvis: two wings and the sacrum
    band(s, [(11, 23), (12, 23), (13, 23), (16, 23), (17, 23), (11, 24), (12, 24), (17, 24), (14, 24), (15, 23), (14, 23)], B)
    s.p(13, 24, DARK); s.p(16, 24, DARK)
    # the near leg: femur, knee, shin and fibula, the foot's long bones
    limb(s, 16.5, 25, 17.5, 29, .7, B); blob(s, 17.5, 29.5, 1.1, .9, B)
    limb(s, 17.5, 30, 16.5, 33.5, .6, B); s.p(18, 31, B[2]); s.p(18, 32, B[3])
    dots(s, [(16, 34), (17, 34), (18, 34), (19, 34)], B[1]); s.p(19, 34, B[2])
    # the near arm: humerus, elbow, forearm, a bony hand
    limb(s, 18.5, 15, 19.3, 19, .6, B); blob(s, 19.3, 19.6, .9, .9, B); limb(s, 19.3, 20, 19.5, 23, .55, B)
    dots(s, [(19, 24), (20, 24), (19, 25)], B[1]); s.p(20, 25, B[2])
    # south_01 (iq-m5-353): a ragged leather kilt on a belt, a brass buckle, and a rusted pauldron on the near shoulder
    band(s, [(x, y) for y in (24, 25, 26) for x in range(11, 18) if not (y == 26 and x in (11, 13, 16))], RAG)
    for x in range(11, 18): s.p(x, 23, '#5a3a26' if x != 14 else BRS[1])
    s.p(12, 27, RAG[2]); s.p(15, 27, RAG[3]); s.p(17, 27, RAG[2])
    poly(s, [(16.6, 13.2), (20.2, 13.4), (20.8, 16.2), (17.2, 16.4)], RST); s.p(18, 14, RST[0]); s.p(20, 16, RST[3])
    return s
def ghoul_body():
    s = S(MW, MH); G = GHL
    # hunched: the back bowed, the shoulders forward, knees bent, arms long to the knee
    leg(s, (12.5, 24), (11, 28.5), (12, 33), G, 1, 1.0); dots(s, [(10, 34), (11, 34), (12, 34), (13, 34)], G[3])
    limb(s, 10.5, 16, 8.5, 21, .8, G, 1); limb(s, 8.5, 21, 8.5, 26, .7, G, 1)                         # the far arm
    for (x, y) in ((7, 27), (8, 27), (9, 27), (7, 28)): s.p(x, y, BNO[2])                              # its claws
    t = poly(s, [(10, 14.5), (17.5, 13.5), (19, 17), (17.5, 22), (12, 23), (10, 19)], G)             # the gaunt trunk
    blob(s, 11, 15, 2.2, 2.0, G)                                                                       # the hump of the bowed back
    for y in (16, 18, 20): s.line(13, y, 17, y - (1 if y == 16 else 0), G[2])                          # ribs under the skin
    for y in (15, 17): s.p(11, y, G[0])                                                                # the spine's knobs on the hump
    band(s, [(x, y) for y in (22, 23, 24) for x in range(11, 18) if not (y == 24 and x in (11, 17))], RAG)
    s.p(13, 25, RAG[2]); s.p(16, 25, RAG[3]); s.p(14, 24, RAG[0])                                     # a rag at the loins, torn
    leg(s, (12.5, 24), (11, 28.5), (12, 31), RAG, 1, 1.05); s.p(11, 29, GHL[2])                       # south_01 (iq-m5-353): torn brown trousers, a hole at the far knee
    leg(s, (16, 24), (18, 28.5), (16.5, 33), G, 0, 1.0); dots(s, [(16, 34), (17, 34), (18, 34), (19, 34)], G[2])
    leg(s, (16, 24), (18, 28.5), (16.8, 31), RAG, 0, 1.05); s.p(18, 28, GHL[1]); s.p(16, 31, RAG[3]); s.p(18, 31, RAG[3])      # its trousers, ragged at the shin
    limb(s, 18.5, 15, 20, 20, .8, G); limb(s, 20, 20, 20, 25, .7, G)                                    # the near arm, long
    for (x, y) in ((19, 26), (20, 26), (21, 26), (21, 25)): s.p(x, y, BN[1])
    return s
def robe_body(R, trim):
    s = S(MW, MH)
    poly(s, [(9, 15), (10.5, 23), (9.5, 26), (11, 26)], R, 2)                                         # the far sleeve
    blob(s, 9.6, 25.6, 1.0, .9, ASH, 1)                                                                # its hand
    poly(s, [(10, 14), (18, 14), (19, 21), (20.5, 33.5), (17, 34.6), (12, 34.6), (8.5, 33.5), (9.5, 22)], R, 0, (.32, .7))   # the robe to the ankles
    for (x0, x1, y0) in ((12, 11, 24), (16, 17, 24), (14, 14, 27)):                                    # its folds
        s.line(x0, y0, x1, 33, R[2]); s.p(x0 - 1, y0 + 2, R[1]) if x0 > 12 else None
    for x in range(9, 21): s.p(x, 34, R[3] if x % 3 else R[2])                                          # the hem
    for x in range(10, 20): s.p(x, 33, trim[1] if x % 2 else trim[2])                                   # a band of trim above it
    dots(s, [(11, 35), (12, 35)], '#2c2228'); dots(s, [(17, 35), (18, 35)], '#3a2c30')                  # boots under the hem
    poly(s, [(10, 13.5), (18.5, 13.5), (19.2, 16.5), (14, 18), (9.4, 16.5)], R, -1)                   # a mantle over the shoulders
    for y in range(17, 30): s.p(14, y, trim[1] if y % 3 else trim[0]); s.p(15, y, trim[2])             # the stole down the front
    for (x, y, c) in ((14, 18, 1), (15, 18, 1), (14, 19, 1), (15, 19, 2), (13, 19, 2), (16, 18, 2), (14, 17, 2), (15, 20, 2), (12, 18, 3), (17, 19, 3), (13, 17, 3), (16, 20, 3)): s.p(x, y, GLD[c])      # south_02 (iq-m5-353): the cult's sun on the chest, its rays
    band(s, [(x, 21) for x in range(10, 19)], HMP); s.p(14, 22, HMP[1]); s.p(14, 23, HMP[2]); s.p(15, 24, HMP[2]); s.p(14, 25, HMP[3])   # the rope belt, its end hanging
    poly(s, [(17.5, 14), (19.5, 14), (21, 22.5), (18.5, 23.5)], R, 0)                                  # the near sleeve, wide at the cuff
    band(s, [(x, 23) for x in range(18, 22)], R, 1)
    blob(s, 19.8, 24.4, 1.1, 1.0, ASH)                                                                 # the hand
    return s
def golem_body():
    s = S(MW, MH); G = STN
    for (x0, k) in ((9, 1), (15, 0)):                                                                  # pillar legs, the far one in shade
        poly(s, [(x0, 25), (x0 + 5, 25), (x0 + 5.5, 33.5), (x0 - .5, 33.5)], G, k)
        band(s, [(x, 34) for x in range(x0 - 1, x0 + 6)], G, k + 1); s.line(x0, 29, x0 + 5, 29, G[3])
    poly(s, [(9, 22), (20, 22), (20, 26), (9, 26)], G, 1)                                              # the hips
    poly(s, [(6.5, 13), (21.5, 13), (19.5, 22.5), (9, 22.5)], G)                                       # a broad chest
    s.line(9, 17, 19, 17, G[2]); s.line(14, 13, 14, 16, G[2]); s.line(11, 21, 18, 21, G[3]); s.line(15, 18, 15, 21, G[3])   # the joins of its stones
    for (x, y, c) in ((14, 19, EMB[0]), (13, 19, EMB[1]), (15, 19, EMB[1]), (14, 20, EMB[2]), (14, 18, EMB[2]), (12, 18, EMB[3]), (16, 20, EMB[3])): lit(s, x, y, c)   # the rune heart in a crack
    blob(s, 8, 14.5, 3.4, 2.8, G, 1)                                                                   # the far shoulder
    poly(s, [(5, 16), (8.5, 16), (8.5, 24), (5, 24)], G, 1); blob(s, 6.8, 25.6, 2.4, 2.0, G, 1)        # the far arm and its fist
    for (x, y) in ((6, 12), (7, 12), (8, 11), (9, 12)): s.p(x, y, MSS[1])
    s.p(7, 11, MSS[0])
    blob(s, 20, 14.5, 3.0, 2.6, G)                                                                     # the near shoulder
    poly(s, [(18.5, 16), (22, 16), (22, 22.5), (18.5, 22.5)], G); blob(s, 20.3, 24.2, 2.3, 1.9, G)     # the near arm and its fist
    for (x, y) in ((19, 12), (20, 12), (21, 12)): s.p(x, y, MSS[1] if x != 20 else MSS[0])
    s.p(19, 25, G[3]); s.p(21, 25, G[3])
    return s
def myco_body():
    s = S(MW, MH); M = MYC
    for (hip, foot, k) in (((12, 25), (10, 34), 1), ((16, 25), (18, 34), 0)):                          # root legs, splaying into rootlets
        limb(s, hip[0], hip[1], foot[0] + (1 if k else -1)*.5, 31, 1.2, M, k)
        for dx in (-2, -1, 0, 1, 2): s.p(foot[0] + dx, 34 - (abs(dx) == 2), M[2 + k] if dx else M[1 + k])
    poly(s, [(10.5, 12), (17.5, 12), (18.5, 24), (16.5, 26), (11.5, 26), (9.5, 24)], M, 0, (.34, .7))   # the fibrous stalk
    for x in (12, 15): s.line(x, 14, x, 25, M[2])                                                      # its fibres
    poly(s, [(8, 17), (20, 17), (21.5, 20), (6.5, 20)], M, -1)                                         # the ring-skirt, torn at the edge
    for x in range(7, 22, 2): s.p(x, 20, M[2]); s.p(x + 1, 21, M[3]) if x < 21 else None
    for (x, y) in ((12, 22), (16, 23)): lit(s, x, y, '#b8dc5a')                                        # a few glowing spore spots
    for (x, y) in ((13, 17), (14, 18), (16, 16), (11, 23), (17, 13)): s.p(x, y, '#5a4a62')             # mould creeping over it
    for (x0, y0) in ((10, 15), (17, 22)):                                                               # little bracket fungi growing out of it
        s.p(x0, y0, CAPB[1]); s.p(x0 + 1, y0, CAPB[0]); s.p(x0, y0 + 1, CAPB[2]); s.p(x0 - 1, y0 + 1, CAPB[1])
    limb(s, 10, 14, 8, 19, .55, M, 1); limb(s, 8, 19, 8.5, 24, .5, M, 1)                               # thread-arms
    for (x, y) in ((7, 25), (9, 25), (8, 26)): s.p(x, y, M[2])
    limb(s, 18, 14, 19.5, 19, .55, M); limb(s, 19.5, 19, 19.5, 23, .5, M)
    for (x, y) in ((19, 24), (20, 24), (18, 25), (21, 25)): s.p(x, y, M[1])
    return s
def drowned_body():
    s = S(MW, MH); D = DRW
    leg(s, (12.5, 25), (11.5, 29), (12, 33), SLC, 1, 1.1); dots(s, [(10, 34), (11, 34), (12, 34)], D[3])   # breeches, the far leg; bare feet
    limb(s, 10.5, 15, 9.5, 20, .8, D, 1); limb(s, 9.5, 20, 9.5, 24.5, .7, D, 1); blob(s, 9.4, 25.3, 1.0, .9, D, 1)
    poly(s, [(10, 14), (18, 14), (19, 21), (18, 24.5), (10.5, 24.5), (9.6, 21)], D, 0)              # the swollen trunk
    poly(s, [(10, 14), (18.5, 14), (18.8, 20), (15.5, 21), (13, 23.5), (10, 22)], SLC, 0)            # a torn shirt
    for (x, y) in ((14, 22), (15, 21), (12, 23)): s.p(x, y, D[1])                                       # skin through the tear
    band(s, [(x, 24) for x in range(10, 19)], HMP, 1); s.p(15, 25, HMP[2])                            # a rope belt
    for (x, y) in ((12, 16), (13, 16), (16, 19), (11, 20)): s.p(x, y, '#d8d4c4')                      # barnacles
    for (x, y) in ((17, 15), (17, 16), (17, 17), (16, 18), (11, 15), (11, 16)): s.p(x, y, KLP[1] if y % 2 else KLP[2])   # weed caught on it
    leg(s, (16.5, 25), (17.5, 29), (17, 33), SLC, 0, 1.1); dots(s, [(16, 34), (17, 34), (18, 34), (19, 34)], D[2])
    for y in (27, 28): s.p(18, y, SLC[0])
    limb(s, 18.5, 15, 19.6, 20, .8, D); limb(s, 19.6, 20, 19.6, 23.5, .7, D); blob(s, 19.8, 24.4, 1.1, 1.0, D)
    return s
def fey_body():
    s = S(MW, MH)
    leg(s, (13, 24), (12, 29), (12.5, 33), BRK, 1, .9); dots(s, [(11, 34), (12, 34), (13, 34)], BRK[3])     # slender bark legs
    limb(s, 10.5, 15, 9.5, 20, .6, FEYS, 1); limb(s, 9.5, 20, 9.2, 24.5, .55, FEYS, 1)                   # long arms
    for (x, y) in ((8, 25), (9, 26), (10, 25)): s.p(x, y, FEYS[2])
    poly(s, [(11, 14), (17.5, 14), (18, 19), (16.5, 24), (12, 24), (10.8, 19)], FEYS, 0)              # a slender trunk
    s.line(13, 16, 16, 16, FEYS[2]); s.p(14, 19, FEYS[2])
    P = band(s, polypts([(9.5, 13.5), (18.5, 13.5), (19.2, 16), (17.6, 17.5), (16.4, 22), (13, 18.5), (11.6, 26.5), (9.4, 27.6), (8.4, 22), (9, 17)]), LEAF, 0, (.3, .62))   # a mantle of leaves off the shoulders, open at the front
    for (x, y) in P:
        if (x + 2*y) % 5 == 0 and (x, y + 1) in P: s.p(x, y + 1, LEAF[min(3, LEAF.index(s.get(x, y)) + 1)] if s.get(x, y) in LEAF else LEAF[2])   # each leaf's shaded lower edge
    for (x, y) in ((8, 26), (9, 28), (11, 27), (10, 24), (8, 21)): s.p(x, y, LEAF[2 + (y % 2)])            # a scalloped, ragged edge
    for (x, y) in ((10, 15), (12, 14), (15, 14), (17, 14), (10, 19)): s.p(x, y, LEAF[0])
    band(s, [(x, 22) for x in range(12, 17)], ['#8ab04a', '#5a8036', '#3a5a2e', '#26402a'])          # a vine belt
    for (x, y, c) in ((14, 22, '#fff0f8'), (13, 22, '#ff9ad8'), (15, 22, '#ff9ad8'), (14, 21, '#ffc4ec'), (14, 23, '#e070c0')): lit(s, x, y, c)   # its glowing bloom
    leg(s, (16, 24), (17.5, 29), (17, 33), BRK, 0, .9); dots(s, [(16, 34), (17, 34), (18, 34), (19, 34)], BRK[2])
    s.p(17, 29, BRK[0])
    limb(s, 18.5, 15, 19.5, 20, .6, FEYS); limb(s, 19.5, 20, 19.6, 23.5, .55, FEYS)
    for (x, y) in ((19, 24), (20, 24), (21, 25)): s.p(x, y, FEYS[1])
    return s
def demon_body():
    s = S(MW, MH); D = DMN
    limb(s, 9.5, 23, 5.5, 27, .6, D, 1); limb(s, 5.5, 27, 4, 31, .5, D, 1); dots(s, [(3, 32), (4, 32), (3, 31)], DMK[1])   # the tail, a barbed tip
    for (hip, knee, hock, hoof, k) in (((12.5, 24), (10.5, 28), (12, 31), (11, 34), 1), ((16.5, 24), (17, 28), (15.5, 31), (16, 34), 0)):   # back-bent legs on hooves
        limb(s, hip[0], hip[1], knee[0], knee[1], 1.3, D, k); limb(s, knee[0], knee[1], hock[0], hock[1], .8, D, k); limb(s, hock[0], hock[1], hoof[0], hoof[1] - .5, .7, DMK, k)
        band(s, [(hoof[0] - 1 + i, 34) for i in range(3)], DMK, k + 1)
    limb(s, 10, 15, 8.5, 20, 1.0, D, 1); limb(s, 8.5, 20, 9, 24.5, .8, D, 1)                            # the far arm
    for (x, y) in ((8, 25), (9, 26), (10, 25)): s.p(x, y, DMK[2])
    poly(s, [(9.5, 13.5), (19, 13.5), (18.5, 19), (16.5, 24), (12, 24), (10, 19)], D, 0)               # a heavy chest narrowing to the waist
    s.line(14, 15, 14, 18, D[2]); s.line(11, 17, 13, 18, D[2]); s.line(15, 18, 17, 17, D[2])         # the muscles' lines
    for y in (20, 22): s.line(13, y, 16, y, D[2])
    for (x0, y0, x1, y1) in ((12, 15, 13, 17), (16, 20, 17, 22), (14, 21, 13, 23)):                   # ember cracks in the hide
        s.line(x0, y0, x1, y1, EMB[2]); [s.no.add((x, y)) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1)]
    lit(s, 12, 16, EMB[1]); lit(s, 16, 21, EMB[1])
    band(s, [(x, y) for y in (23, 24) for x in range(11, 19)], DMK)                                   # a loin wrap of black hide
    s.p(14, 25, DMK[2]); s.p(15, 25, DMK[3])
    blob(s, 18.6, 14.8, 2.2, 1.8, D)                                                                  # the near shoulder
    limb(s, 19, 15.5, 20, 20, 1.0, D); limb(s, 20, 20, 19.8, 23.5, .8, D)
    blob(s, 20, 24.4, 1.2, 1.0, D); s.p(21, 25, DMK[1]); s.p(19, 25, DMK[1])
    return s

reg('mb_undead_skel', skel_body(), MX, MY); reg('mb_undead_ghoul', ghoul_body(), MX, MY)
reg('mb_cultist_red', robe_body(RBR, GLD), MX, MY); reg('mb_cultist_black', robe_body(RBK, RBR), MX, MY)

# ------------------------------------------------------------------ heads (the head's rows: 4 to 13)
def skull(kind='skull'):
    s = S(MW, MH); B = BN
    blob(s, 14.3, 8.3, 3.4, 3.1, B)                                                                   # the cranium
    poly(s, [(15, 8.5), (18.6, 9), (18.4, 11.5), (15, 11.6)], B, 0)                                   # the face's bones
    s.p(16, 9, DARK); s.p(17, 9, DARK); s.p(16, 10, DARK); lit(s, 17, 9, ICE_EYE if kind == 'helm' else RED_EYE)   # the socket and its spark
    s.p(18, 10, DARK); s.p(14, 9, B[2]); s.p(13, 10, B[2])                                            # the nasal hole; the cheekbone's shade
    for x in (15, 16, 17, 18): s.p(x, 12, B[1] if x % 2 else B[0])                                    # teeth
    s.line(13, 12, 17, 13, B[2]); s.p(13, 11, B[2]); s.p(18, 13, B[3])                                # the jaw
    s.p(14, 12, DARK); s.p(14, 13, B[3])
    if kind == 'horned':
        for (pts, R) in (([(12, 6), (9.5, 4.5), (8.5, 2), (9.2, 1.2), (10.2, 3.8), (12.6, 5)], HRN), ([(15.5, 5.5), (17.4, 3.5), (18.2, .8), (19, 1.4), (18.6, 4.2), (16.4, 6.4)], HRN)):
            poly(s, pts, R, 0 if R is HRN else 1)
        s.p(9, 2, HRN[0]); s.p(18, 1, HRN[0])
    if kind == 'helm':                                                                                # a rusted kettle helm, its brim over the eyes, a broken crest
        poly(s, [(10.5, 8.5), (11.3, 5.3), (14, 4.2), (16.8, 5.2), (18, 8.5)], RST)
        band(s, [(x, 8) for x in range(9, 20)], RST, 1); band(s, [(x, 9) for x in range(10, 13)], RST, 2)
        for (x, y) in ((12, 6), (15, 5), (16, 7)): s.p(x, y, IRN[1])                                  # bare iron where the rust has flaked
        for (x, y) in ((14, 3), (13, 3), (15, 3), (14, 2), (13, 2)): s.p(x, y, '#9a3a34' if y == 3 else '#c85a48')   # what is left of a red crest
        s.p(19, 9, RST[3])
    return s
def ghoul_head():
    s = S(MW, MH); G = GHL
    blob(s, 15.5, 10.5, 3.2, 2.8, G)                                                                  # a long bald skull, thrust forward
    poly(s, [(16.5, 10.5), (21, 11.5), (20.5, 13.6), (16.5, 13.6)], G, 0)                            # the muzzle-like jaw
    s.line(17, 12, 20, 12, DARK); dots(s, [(17, 13), (19, 13)], BN[0]); dots(s, [(18, 12), (20, 12)], BN[1])   # a lipless mouth of teeth
    s.p(17, 10, DARK); lit(s, 18, 10, YEL_EYE); s.p(16, 9, G[2])                                     # the eye under a heavy brow
    poly(s, [(12.5, 9), (11, 7), (12, 10.5)], G, 1)                                                   # a pointed ear
    for (x, y) in ((13, 8), (15, 8), (14, 7)): s.p(x, y, '#5a5a48')                                   # lank hair
    s.p(12, 9, '#5a5a48')
    return s
def hood(R, kind='hood'):
    s = S(MW, MH)
    poly(s, [(10, 13.5), (10.4, 8), (12, 4.5), (11.4, 2.8), (15.5, 4.2), (18, 6.5), (19, 10.5), (18.5, 13.5)], R)   # the cowl, its peak fallen back
    poly(s, [(15, 7.4), (18.5, 7.8), (18.6, 12.4), (15.6, 12.6)], ['#3a2a30', '#2a1e26', '#1e1620', '#1e1620'], 0)   # the face in the cowl's shadow
    s.line(15, 7, 18, 7, R[1]); s.p(14, 9, R[2]); s.p(14, 10, R[2])                                   # its rim
    if kind == 'mask':                                                                                # south_02 (iq-m5-353): a black iron mask, an eye slit, its rivets
        poly(s, [(15.2, 7.2), (18.8, 7.6), (18.8, 12.2), (16.2, 12.8), (15.2, 11)], IRN, 0, (.35, .75))
        s.line(16, 9, 18, 9, DARK); lit(s, 17, 9, '#ff6a3a'); s.line(16, 11, 18, 11, IRN[3]); s.p(16, 12, IRN[3])
        for (x, y) in ((15, 8), (18, 8), (15, 11)): s.p(x, y, IRN[0])
    else:
        lit(s, 16, 9, '#ff6a3a'); lit(s, 18, 9, '#ff6a3a'); s.p(17, 11, '#4a3438')                   # two embers for eyes; the line of a mouth
    if kind == 'horns':                                                                               # horns through the cowl
        poly(s, [(12, 5.5), (9.6, 4.6), (7.8, 2.2), (8.4, 1), (10.6, 3), (12.8, 3.8)], HRN, 1)
        poly(s, [(16, 5.2), (17.4, 2.6), (19.2, .8), (19.8, 1.8), (18.8, 4.4), (17.4, 6.4)], HRN)
        s.p(8, 1, HRN[0]); s.p(19, 1, HRN[0])
    return s
reg('mh_undead_skull', skull(), MX, MY); reg('mh_undead_horned', skull('horned'), MX, MY); reg('mh_undead_helm', skull('helm'), MX, MY)
reg('mh_undead_ghoul', ghoul_head(), MX, MY)
reg('mh_cultist_hood', hood(RBR), MX, MY); reg('mh_cultist_mask', hood(RBK, 'mask'), MX, MY); reg('mh_cultist_horns', hood(RBR, 'horns'), MX, MY)
reg('mh_cultist_hoodk', hood(RBK), MX, MY)

# ------------------------------------------------------------------ weapons, in the near hand (about 19,24)
def maul():
    s = S(MW, MH)
    limb(s, 18, 31, 22.5, 14.5, .55, WD); s.p(18, 31, WD[3]); s.p(18, 32, IRN[2])                    # the haft, its iron butt
    poly(s, [(19.5, 12), (25.5, 11), (26, 15.6), (20, 16.4)], IRN)                                   # an iron head, banded
    s.line(20, 14, 25, 13, IRN[3]); s.p(26, 13, IRN[2]); dots(s, [(22, 12), (23, 15)], IRN[0])
    s.p(19, 23, LEATH[2]); s.p(20, 22, LEATH[2])                                                      # the grip's wrapping
    return s
def daggers():
    s = S(MW, MH)
    for i in range(6): s.p(21 + i, 23 - i//2 - (i > 3), STEEL[1] if i < 5 else STEEL[0]); s.p(21 + i, 24 - i//2 - (i > 3), STEEL[3])   # a long knife, forward
    s.p(20, 22, GLD[2]); s.p(20, 25, GLD[2]); s.p(20, 23, LEATH[2]); s.p(20, 24, LEATH[3]); s.p(19, 24, LEATH[2])
    for i in range(4): s.p(8 - i, 26 - i//2, STEEL[2] if i < 3 else STEEL[1])                         # the off hand's blade, held back
    return s
def bow():
    s = S(MW, MH)
    for y in range(12, 35):                                                                            # a recurved bow, the string nearest the body
        t = (y - 23.5)/11.5; x = 20 + round(3*(1 - t*t)) - (1 if abs(t) > .92 else 0)
        s.p(x, y, WD[1] if y < 23 else WD[2]); s.p(x + 1, y, WD[3]) if abs(t) < .55 else None
    s.line(20, 12, 20, 34, '#e8e0c4')                                                                 # the string
    s.p(23, 23, LEATH[1]); s.p(23, 24, LEATH[2]); s.p(24, 24, LEATH[2])                               # the grip
    s.line(19, 21, 25, 21, WD[0]); s.p(26, 21, IRN[1]); s.p(18, 21, '#e8e0c4')                        # an arrow nocked
    return s
def staff():
    s = S(MW, MH)
    limb(s, 20, 34, 20.5, 9.5, .55, WD)
    for (x, y) in ((19, 9), (22, 8), (19, 8), (22, 9)): s.p(x, y, WD[2])                                # a gnarled fork holding a stone
    blob(s, 20.6, 7.2, 1.7, 1.7, ['#f4ecff', '#c8a8f4', '#8a64c8', '#56408a'])
    for p in ellpts(20.6, 7.2, 1.7, 1.7): s.no.add(p)
    lit(s, 20, 6, '#ffffff'); s.p(19, 23, LEATH[2]); s.p(21, 24, LEATH[3])
    return s
def censer():
    s = S(MW, MH)
    for (x, y) in ((21, 25), (21, 26), (22, 27)): s.p(x, y, IRN[2])                                    # the chain
    poly(s, [(20.5, 28), (24.6, 28), (25.2, 30.5), (23.6, 32.2), (21.4, 32.2), (19.8, 30.5)], BRS)    # a brass censer
    s.line(21, 28, 24, 28, BRS[0]); s.p(22, 27, BRS[1])
    for (x, y) in ((21, 30), (23, 30)): lit(s, x, y, EMB[1])                                          # embers through its holes
    for (x, y, c) in ((25, 26, '#c8c0c4'), (26, 25, '#a8a0a8'), (26, 23, '#c8c0c4'), (27, 22, '#a8a0a8')): s.p(x, y, c)   # incense rising
    return s
def tome():
    s = S(MW, MH)
    poly(s, [(19, 20.5), (24.5, 19.5), (25, 24), (19.5, 25)], ['#9a3a3a', '#6c2430', '#481a28', '#2e1420'])   # leather boards, open
    for (x, y) in ((20, 21), (21, 21), (22, 21), (20, 22), (21, 22), (23, 21), (23, 22), (22, 22), (20, 23), (21, 23)): s.p(x, y, CLOTH[1] if x < 22 else CLOTH[2])   # pages
    s.line(22, 20, 22, 24, '#481a28')
    for (x, y) in ((20, 22), (23, 21), (24, 22)): lit(s, x, y, '#9af0ff')                             # a rune alight on the page
    lit(s, 22, 18, '#c8f8ff'); lit(s, 23, 17, '#7ad8f0')                                              # a mote rising from it
    return s
for n, f in (('maul', maul), ('daggers', daggers), ('bow', bow), ('staff', staff), ('censer', censer), ('tome', tome)): reg('mw_' + n, f(), MX, MY)
def crown():
    s = S(MW, MH)
    band(s, [(x, y) for x in range(11, 19) for y in (4, 5)], GLD)
    for x in (11, 14, 18): s.p(x, 3, GLD[1]); s.p(x, 2, GLD[0])
    s.p(16, 3, GLD[1]); lit(s, 14, 4, '#ff5a6a'); lit(s, 17, 4, '#7ab0ff')
    return s
reg('mx_crown', crown(), MX, MY)

# ------------------------------------------------------------------ the newer families' bodies and heads, on the new grid
def golem_head(kind):
    s = S(MW, MH); R = GIRN if kind == 'iron' else STN
    poly(s, [(11, 6.5), (17.5, 6.5), (18, 13), (10.6, 13)], R)                                       # a block sunk between the shoulders
    s.line(11, 8, 17, 8, R[3]); s.line(11, 7, 17, 7, R[0])                                            # its heavy brow
    if kind == 'iron':
        s.line(11, 10, 17, 10, DARK); lit(s, 14, 10, '#ff8a4a'); lit(s, 15, 10, '#ffc06a'); lit(s, 16, 10, '#ff8a4a')   # a riveted visor's slit, a fire behind it
        for (x, y) in ((11, 12), (17, 12), (11, 8), (17, 8)): s.p(x, y, R[0])
    else:
        s.p(14, 10, DARK); s.p(16, 10, DARK); lit(s, 14, 10, RUNE_C[1] if kind == 'rune' else EMB[1]); lit(s, 16, 10, RUNE_C[1] if kind == 'rune' else EMB[1])
        s.line(12, 12, 16, 12, R[3])
        if kind == 'rune':
            for (x, y) in ((12, 7), (13, 6), (15, 7), (16, 6), (14, 5)): lit(s, x, y, RUNE_C[1] if y < 7 else RUNE_C[2])   # a rune-cut brow
        else:
            for (x, y) in ((12, 6), (13, 6), (16, 5)): s.p(x, y, MSS[1])
    return s
reg('mb_construct_golem', golem_body(), MX, MY)
for k in ('stone', 'iron', 'rune'): reg('mh_construct_' + k, golem_head(k), MX, MY)
def cap(R, glow=False):
    s = S(MW, MH)
    blob(s, 14.5, 9, 7.2, 4.2, R, 0, lambda x, y: y <= 9)                                             # the cap, broad and domed
    band(s, [(x, y) for y in (10, 11) for x in range(8 + (y - 10), 22 - (y - 10))], GILL, 1)           # the gills beneath it
    for x in range(9, 21, 2): s.p(x, 11, GILL[3])
    if R is CAPR:
        for (x, y) in ((11, 6), (14, 5), (17, 6), (12, 8), (19, 8), (9, 8), (16, 8)): s.p(x, y, '#fff4e8' if y < 7 else '#e8d8cc')   # the fly agaric's warts
    elif R is CAPB:
        for (x, y) in ((10, 7), (13, 6), (18, 7), (16, 5)): s.p(x, y, CAPB[0]); s.line(9, 9, 20, 9, CAPB[2])
    if glow:
        for p in ellpts(14.5, 9, 7.2, 4.2, lambda x, y: y <= 9): s.no.add(p)
        for (x, y) in ((11, 7), (16, 6), (18, 8)): lit(s, x, y, '#ffffff')
    for (x, y) in ((12, 12), (13, 12), (16, 12), (17, 12), (12, 13), (17, 13)): s.p(x, y, DARK)         # hollow sockets under the gills (eerier, iq-m5-353)
    lit(s, 13, 13, '#c8ec6a'); lit(s, 16, 13, '#c8ec6a')                                               # a pin of light in each
    for (x, y) in ((14, 15), (15, 15), (14, 16)): s.p(x, y, DARK)                                       # a slack mouth
    for (x, y) in ((8, 12), (21, 12), (9, 13)): s.p(x, y, R[2])                                         # the cap's torn edge hanging
    return s
reg('mb_fungal_myco', myco_body(), MX, MY)
reg('mh_fungal_red', cap(CAPR), MX, MY); reg('mh_fungal_brown', cap(CAPB), MX, MY); reg('mh_fungal_glow', cap(CAPG, True), MX, MY)
def drowned_head(kind):
    s = S(MW, MH); D = DRW
    if kind == 'helm':                                                                                # an old diver's brass helm, a lamp-lit port
        blob(s, 14.6, 9, 4.0, 4.2, BRS); band(s, [(x, 13) for x in range(10, 20)], BRS, 1)
        blob(s, 16.6, 9, 1.8, 1.8, ['#d8f8f0', '#7ad4c8', '#3a9488', '#24605a'])
        for p in ellpts(16.6, 9, 1.8, 1.8): s.no.add(p)
        for (x, y) in ((14, 9), (19, 9), (16, 7), (16, 11)): s.p(x, y, BRS[3])
        s.p(11, 7, '#7ab89c'); s.p(12, 11, '#7ab89c')                                                  # verdigris
        return s
    blob(s, 14.6, 9.4, 3.3 if kind == 'weed' else 3.9, 3.2 if kind == 'weed' else 3.7, D)
    poly(s, [(15.5, 9.5), (18.6, 10), (18.2, 13.2), (15.5, 13.4)], D, 0)                               # the jaw, slack
    s.line(16, 12, 18, 12, '#2c3a40'); s.p(17, 13, D[3])
    s.p(16, 9, '#2c3a40'); lit(s, 17, 9, '#e8fff8')                                                   # a drowned eye, milk-white
    if kind == 'bloat':                                                                               # swollen, blotched
        for (x, y) in ((12, 8), (13, 11), (15, 7)): s.p(x, y, '#9cb0c0')
        s.p(16, 10, D[0]); s.p(18, 11, '#7a9aa0')
    else:                                                                                             # weed for hair, hanging to the shoulders
        for x in range(10, 18):
            for y in range(5, 8 + (x < 13)*5): s.p(x, y, KLP[(x + y) % 3]) if ((x - 14)**2/16 + (y - 9)**2/16) <= 1.2 and not (x > 15 and y > 7) else None
        for (x, y) in ((10, 12), (10, 13), (11, 13), (12, 12)): s.p(x, y, KLP[2])
    return s
reg('mb_drowned_body', drowned_body(), MX, MY)
for k in ('weed', 'bloat', 'helm'): reg('mh_drowned_' + k, drowned_head(k), MX, MY)
def fey_head(kind):
    s = S(MW, MH); F = FEYS
    blob(s, 14.8, 9.2, 2.9, 3.4, F)                                                                   # a narrow, high-boned face
    poly(s, [(16, 10), (18, 11), (17.4, 12.8), (15.4, 13.2)], F, 0)                                   # the chin, pointed
    poly(s, [(12.5, 9.5), (9, 7.2), (12.4, 11)], F, 1)                                                # a long pointed ear
    s.p(16, 9, DARK); lit(s, 17, 9, '#b8ffd8'); s.p(17, 12, F[2])
    if kind == 'mask':                                                                                # a white carved mask, a crescent smile
        poly(s, [(15, 6.6), (18.6, 7.8), (18.4, 12), (16.2, 13), (15, 11)], ['#ffffff', '#e4e0ec', '#b0a8c0', '#7a7290'], 0, (.4, .8))
        s.p(16, 9, DARK); s.p(18, 9, DARK); s.p(16, 11, '#7a7290'); s.p(17, 12, '#7a7290')
        for (x, y) in ((12, 6), (13, 5), (14, 5)): s.p(x, y, '#3a3248')                                  # dark hair under it
    elif kind == 'leaf':                                                                              # a crown of leaves, hair of leaves
        for (x, y) in ((11, 6), (12, 5), (13, 4), (14, 4), (15, 4), (16, 5), (17, 5), (12, 7), (11, 8), (11, 9), (12, 10)): s.p(x, y, LEAF[(x + y) % 3])
        dots(s, [(13, 3), (16, 4), (18, 6)], LEAF[0])
    else:                                                                                             # antlers, branching
        for (pts, k) in (([(13, 6), (11, 3), (9, 1)], 1), ([(16, 6), (18, 3), (20, 1)], 0)):
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], .45, HRN, k)
        dots(s, [(10, 4), (12, 2), (19, 4), (17, 2), (21, 3)], HRN[1]); dots(s, [(13, 5), (14, 5), (15, 5)], '#5a4a3a')
    return s
reg('mb_fey_body', fey_body(), MX, MY)
for k in ('antler', 'leaf', 'mask'): reg('mh_fey_' + k, fey_head(k), MX, MY)
def demon_head(kind):
    s = S(MW, MH); D = DMN
    blob(s, 14.6, 9.6, 3.2, 3.0, D)                                                                   # the skull, low-browed
    poly(s, [(15.5, 9.8), (19, 10.6), (18.6, 13.4), (15.2, 13.4)], D, 0)                             # a heavy jaw
    s.line(15, 8, 18, 9, DMK[1]); s.p(16, 9, DARK); lit(s, 17, 9, EMB[1]); lit(s, 16, 9, EMB[2])     # the brow ridge, eyes of fire
    s.line(16, 12, 18, 12, DARK); s.p(17, 13, BN[0]); s.p(18, 13, BN[0])                             # fangs
    if kind == 'horns':
        poly(s, [(12.5, 7.4), (11.6, 3.5), (12.2, 1), (13.6, 4), (14.2, 7)], DMK, 0); poly(s, [(15.6, 7), (17.4, 3.4), (18.4, .8), (18.4, 4.2), (17, 7.4)], DMK, 0)
        s.p(12, 1, HRN[1]); s.p(18, 1, HRN[1])
    elif kind == 'ram':
        blob(s, 12.2, 6.8, 2.6, 2.4, HRN, 1); s.p(12, 7, HRN[3]); s.p(11, 6, HRN[0])                  # curled horns over the ears
        blob(s, 17.2, 6.2, 1.8, 1.7, HRN); s.p(18, 7, HRN[2])
    else:                                                                                             # a crown of fire
        for (x, y, c) in ((12, 6, EMB[3]), (13, 5, EMB[2]), (13, 4, EMB[1]), (14, 3, EMB[0]), (14, 4, EMB[1]), (15, 4, EMB[2]), (15, 2, EMB[1]), (16, 5, EMB[2]), (16, 3, EMB[0]), (17, 5, EMB[3]), (12, 5, EMB[2]), (17, 4, EMB[1]), (14, 2, EMB[2]), (13, 6, EMB[1]), (15, 6, EMB[1]), (16, 6, EMB[2]), (14, 6, EMB[0]), (14, 5, EMB[0])): lit(s, x, y, c)
    return s
reg('mb_demon_body', demon_body(), MX, MY)
for k in ('horns', 'ram', 'flame'): reg('mh_demon_' + k, demon_head(k), MX, MY)

# ------------------------------------------------------------------ four-legged beasts (36 x 30, feet on row 27, facing right)
QW, QH, QX, QY = 36, 30, 17, 28
def quad(body, head, legs, R, tail=None, k=0):
    s = S(QW, QH)
    for (pts, kk) in legs:
        if kk:                                                                                         # the far legs first, in shade
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk)
    if tail:
        for i in range(len(tail) - 1): limb(s, tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], tail[i][2], R, 1)
    poly(s, body, R, k, (.25, .6)); poly(s, head, R, k, (.4, .8))
    for (pts, kk) in legs:
        if not kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk)
    return s
def legset(fx, hx, top=19, bot=27, w=1.0):
    return [([(fx - 2, top, w), (fx - 2, bot - 3, w*.8), (fx - 2.5, bot, w*.7)], 1), ([(hx - 2, top - 1, w*1.2), (hx - 3.5, bot - 4, w*.8), (hx - 2.5, bot, w*.7)], 1),
            ([(fx, top, w*1.1), (fx + .5, bot - 3, w*.8), (fx, bot, w*.75)], 0), ([(hx, top - 1, w*1.4), (hx + 1.5, bot - 4, w*.85), (hx, bot, w*.75)], 0)]
def wolf(R, name, eye=RED_EYE, bony=False, embers=False):
    body = [(8, 15), (12, 12.5), (21, 11.5), (25, 13), (26, 19), (22, 21), (16, 19.2), (11, 19.6), (7.5, 17.5)]
    head = [(22, 12.5), (25.6, 8.4), (28.6, 8), (30.4, 10), (34, 11), (34.2, 13.2), (30, 14), (27, 16.5), (24, 17.5)]
    s = quad(body, head, legset(24, 12, 19, 27, 1.0), R, [(8.5, 14.5, 1.1), (5, 16.5, 1.0), (3.5, 21, .8)])
    poly(s, [(26.8, 8.6), (27.6, 5.4), (29, 8.2)], R, 0); s.p(27, 6, R[2])                             # the ear, pricked
    s.p(29, 10, DARK); lit(s, 30, 10, eye); s.p(34, 12, DARK); s.line(30, 13, 33, 13, R[3]); s.p(32, 14, BN[0])   # eye, nose, the mouth's line, a fang
    for (x, y) in ((14, 13), (18, 12), (11, 14), (22, 13)): s.p(x, y, R[0])                            # the ruff and the hackles catching the light
    for x in range(12, 21, 3): s.p(x, 18, R[3])
    if bony:                                                                                           # a bone hound: the flesh fallen from its ribs
        for x in (15, 17, 19, 21): s.line(x, 14, x, 18, DARK); s.p(x + 1, 14, BN[1])
        for (x, y) in ((30, 9), (31, 11), (28, 11)): s.p(x, y, BN[2])
    if embers:                                                                                         # a hell hound: cracks of fire, a burning mane
        for (x, y) in ((13, 15), (14, 16), (18, 14), (19, 15), (23, 16), (11, 17)): lit(s, x, y, EMB[2])
        for (x, y, c) in ((22, 10, EMB[1]), (21, 9, EMB[2]), (24, 9, EMB[1]), (23, 8, EMB[0]), (19, 10, EMB[2]), (25, 7, EMB[2]), (17, 10, EMB[3])): lit(s, x, y, c)
    reg(name, s, QX, QY)
wolf(BNO, 'mq_undead_hound', ICE_EYE, bony=True); wolf(FUR, 'mq_beast_wolf'); wolf(DMK, 'mq_demon_hound', EMB[1], embers=True)
def boar():
    body = [(8, 15), (13, 11), (20, 10), (25, 12.5), (26, 19), (21, 21), (12, 20.6), (7.5, 18.5)]
    head = [(23, 12), (27, 11.5), (31.5, 15), (33.4, 17), (33, 19.4), (28, 19.4), (24.5, 18.5)]
    s = quad(body, head, legset(23, 12, 19, 27, 1.15), BRL)
    for x in range(12, 25): s.p(x, 10 + (x > 20) - (x < 14), BRL[3] if x % 2 else BRL[1])             # the bristled ridge
    for (x, y) in ((25, 11), (26, 10)): s.p(x, y, BRL[2])                                               # the ear
    s.p(28, 14, DARK); lit(s, 29, 14, RED_EYE); dots(s, [(33, 18), (33, 17)], '#c8907c'); s.p(34, 18, '#8a5a50')   # eye, the snout's disc
    poly(s, [(29.5, 18.4), (31.6, 16.4), (32, 17.4), (30.4, 19)], HRN, 0)                              # a curved tusk
    s.line(6, 15, 5, 17, BRL[2]); s.p(4, 17, BRL[3])                                                    # a thin tail
    for (x, y) in ((16, 13), (17, 14), (18, 15), (19, 13), (20, 14)): s.p(x, y, '#a83a34')               # old raking scars, red on its flank
    reg('mq_beast_boar', s, QX, QY)
boar()
def bear():
    body = [(5, 17), (8, 11), (14, 8.5), (20, 7), (25, 9.5), (27, 15), (25.5, 21), (18, 21.5), (9, 21.5), (5, 20)]   # humped at the shoulder
    head = [(24, 11), (28, 10), (30, 11.5), (33.6, 13.5), (33.4, 16), (29.4, 16.6), (26, 17)]
    s = quad(body, head, legset(24, 10, 20, 27, 1.7), FURB)
    blob(s, 27, 10, 1.1, 1.0, FURB, 1); s.p(29, 12, DARK); lit(s, 30, 12, RED_EYE); dots(s, [(33, 14), (34, 14)], DARK)   # a round ear, eye, nose
    dots(s, [(31, 15), (32, 16)], FURB[0]); s.p(32, 16, '#c8a888')                                       # the muzzle, paler
    for (x, y) in ((12, 10), (16, 8), (20, 8), (9, 13)): s.p(x, y, FURB[0])                              # the shoulders' fur in the light
    for x in (6, 9, 12, 15, 18, 21): s.p(x, 21, FURB[3])
    for (x, y) in ((22, 27), (25, 27), (8, 27), (11, 27)): s.p(x, y, BN[2])                              # claws
    reg('mq_beast_bear', s, QX, QY)
bear()
def stag():
    s = S(QW, QH); R = ['#e8ecf0', '#b8c4cc', '#8a96a6', '#5c6478']                                    # a ghost stag, pale as moonlight
    for (pts, kk) in legset(23, 12, 18, 27, .7):
        for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, kk + (1 if kk else 0)) if kk else None
    poly(s, [(9, 14), (13, 12), (21, 11.5), (25, 13), (25.6, 18), (21, 19.6), (12, 19), (8.6, 17)], R, 0, (.25, .6))   # a slender body
    poly(s, [(21.5, 13), (24.5, 7), (27, 6), (28, 8), (25.8, 13.5), (24.5, 16)], R, 0, (.4, .8))     # the neck, held high
    poly(s, [(25.6, 6), (28, 4.8), (32.6, 6.8), (32.4, 8.6), (28.4, 9), (26.6, 8.8)], R, 0, (.4, .8))  # the long head
    for (pts, kk) in legset(23, 12, 18, 27, .7):
        if not kk:
            for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], R, 0)
    for (x0, y0, x1, y1) in ((27, 5, 24, 1), (25, 3, 22, 2), (24, 1, 23, 0), (28, 5, 30, 1), (29, 3, 32, 2), (30, 1, 31, 0)):   # antlers, branching
        s.line(x0, y0, x1, y1, HRN[1] if x1 < 28 else HRN[2])
    s.p(25, 7, R[2]); s.p(28, 6, DARK); lit(s, 29, 6, '#9affd8'); s.p(32, 8, DARK)
    for (x, y) in ((14, 14), (17, 13), (20, 15), (16, 16), (12, 16)): lit(s, x, y, '#c8fff0')            # spots of glamour
    s.p(8, 14, R[0]); s.p(7, 15, R[1])
    reg('mq_fey_stag', s, QX, QY)
stag()

# ------------------------------------------------------------------ crawlers (30 x 18, feet on row 15)
CWW, CHH, CXX, CYY = 30, 18, 15, 15
def jleg(s, x0, y0, kx, ky, x1, y1, R, k): s.line(x0, y0, kx, ky, R[1 + k]); s.line(kx, ky, x1, y1, R[2 + k] if k < 2 else R[3])
def crawler_undead():
    s = S(CWW, CHH); B = BN
    for i, (x, kx) in enumerate(((10, 6), (13, 10), (16, 15), (19, 19))):                              # rib-legs, far then near
        jleg(s, x, 9, kx - 1, 6, kx - 3, 14, BNO, 1)
    for x in range(8, 22): s.p(x, 9, B[1] if x % 2 else B[2]); s.p(x, 10, B[3] if x % 2 else None)      # a spine crawling on its ribs
    blob(s, 23.5, 9.5, 3.0, 2.6, B); s.p(25, 9, DARK); lit(s, 25, 9, RED_EYE); s.p(26, 11, DARK)        # a skull at its head
    dots(s, [(24, 12), (25, 12), (26, 12)], B[1])
    for i, (x, kx) in enumerate(((11, 8), (14, 12), (17, 17), (20, 22))):
        jleg(s, x, 10, kx, 7, kx + 1, 15, B, 0)
    s.line(7, 9, 4, 11, B[2]); s.p(3, 12, B[3])                                                         # a tail of vertebrae
    reg('mc_undead_crawler', s, CXX, CYY)
def beetle():
    s = S(CWW, CHH)
    for (x, kx) in ((10, 8), (14, 14), (18, 19)): jleg(s, x, 11, kx - 1, 9, kx - 3, 15, CHT, 1)
    blob(s, 14, 9.5, 7.6, 4.6, CHT, 0, lambda x, y: y <= 12)                                           # the domed wing cases
    s.line(14, 5, 15, 12, CHT[3]); dots(s, [(10, 6), (11, 6), (12, 7), (9, 7)], '#c8d8a8')             # the split, the sheen
    poly(s, [(20.5, 7), (24, 7.4), (24.6, 11.4), (20.6, 12.2)], CHT, 1)                                # the pronotum
    blob(s, 25.8, 10.2, 1.8, 1.6, CHT, 1); s.p(26, 9, DARK); lit(s, 27, 10, GRN_EYE)
    s.line(27, 12, 29, 11, CHT[3]); s.line(27, 12, 29, 13, CHT[2])                                     # mandibles
    for (x, kx) in ((11, 9), (15, 15), (19, 21)): jleg(s, x, 12, kx, 11, kx + 1, 15, CHT, 0)
    reg('mc_beast_beetle', s, CXX, CYY)
def centipede():
    s = S(CWW, CHH)
    for i in range(9):                                                                                 # segments on a gentle wave
        x = 3 + i*2.8; y = 10 + math.sin(i*.9)*1.4
        jleg(s, int(x), int(y), int(x) - 1, int(y) + 2, int(x) - 2, 15, CHR, 1)
        blob(s, x, y, 1.9, 1.8, CHR, 0 if i % 2 else 0)
        s.p(int(x), int(y + 1), CHR[3]); jleg(s, int(x) + 1, int(y) + 1, int(x) + 2, int(y) + 3, int(x) + 3, 15, CHR, 0)
    blob(s, 27.4, 9.2, 2.0, 1.8, CHR); s.p(28, 8, DARK); lit(s, 28, 9, '#ffd06a')
    s.line(28, 7, 26, 3, CHR[2]); s.line(29, 7, 30, 3, CHR[2])                                        # antennae
    dots(s, [(29, 11), (28, 12)], HRN[1])                                                              # poison claws
    reg('mc_beast_centipede', s, CXX, CYY)
def cog():
    s = S(CWW, CHH)
    for (x, kx) in ((11, 7), (14, 11), (17, 19), (20, 23)): jleg(s, x, 10, kx, 5, kx - (1 if kx < 15 else -1)*2, 15, GIRN, 1)
    for a in range(10):                                                                                 # a cog on its back
        t = a/10*2*math.pi; s.p(round(15.5 + math.cos(t)*5.4), round(8.5 + math.sin(t)*3.6), BRS[2])
    blob(s, 15.5, 8.5, 4.8, 3.2, BRS); blob(s, 15.5, 8.5, 1.6, 1.1, BRS, 2)
    poly(s, [(19.5, 9), (23, 9.5), (23, 12.4), (19.5, 12.6)], GIRN)                                   # the iron head
    lit(s, 22, 10, '#ff5a3a'); lit(s, 21, 10, '#ffb06a')
    for (x, kx) in ((12, 9), (15, 14), (18, 20), (21, 25)): jleg(s, x, 11, kx, 7, kx + (1 if kx > 15 else -1), 15, GIRN, 0)
    reg('mc_construct_cog', s, CXX, CYY)
def slug():
    s = S(CWW, CHH)
    for x in range(1, 12): s.p(x, 15, '#c8d4b8' if x % 3 else '#e8f0dc')                              # its slime trail
    poly(s, [(3, 15), (8, 10), (16, 8), (23, 8.6), (26.4, 11), (26, 15.4)], SLG, 0, (.3, .66))
    for x in range(6, 25, 3): s.line(x, 10 + (x < 10), x + 1, 14, SLG[2])                             # the mantle's folds
    for (x, y) in ((10, 10), (14, 9), (18, 9), (12, 10)): lit(s, x, y, '#ffffff')                      # a wet glisten
    s.line(23, 9, 25, 5, SLG[1]); s.line(25, 9, 28, 6, SLG[2]); blob(s, 25, 4.6, .9, .9, SLG); blob(s, 28.2, 5.6, .9, .9, SLG, 1)   # eye stalks
    s.p(25, 4, DARK); s.p(28, 5, DARK)
    for x in range(4, 26): s.p(x, 15, SLG[3])
    reg('mc_fungal_slug', s, CXX, CYY)
def crab():
    s = S(CWW, CHH)
    for (x, kx) in ((10, 6), (12, 9), (18, 21), (20, 24)): jleg(s, x, 11, kx, 9, kx + (-1 if kx < 15 else 1), 15, CRB, 1)
    blob(s, 15, 10, 6.2, 3.6, CRB, 0, lambda x, y: y <= 12)                                           # the carapace
    s.line(10, 12, 20, 12, CRB[3]); dots(s, [(12, 8), (13, 7), (11, 9)], '#ffd0b0')
    for (x, y) in ((13, 6), (16, 6)): s.line(x, 7, x, 5, CRB[2]); s.p(x, 4, DARK)                      # eye stalks
    lit(s, 13, 4, '#fff0a0'); lit(s, 16, 4, '#fff0a0')
    for (cx, k) in ((5.5, 1), (24.5, 0)):                                                              # claws raised
        limb(s, 10 if cx < 15 else 20, 11, cx, 8, .7, CRB, k)
        poly(s, [(cx - 2.6, 4), (cx + 2.6, 4.4), (cx + 2.4, 8.4), (cx - 2.4, 8.6)], CRB, k)
        s.line(int(cx) - 1, 4, int(cx), 6, DARK); s.p(int(cx) - 2, 3, CRB[1 + k])
    reg('mc_drowned_crab', s, CXX, CYY)
crawler_undead(); beetle(); centipede(); cog(); slug(); crab()

# ------------------------------------------------------------------ swarms (30 x 20, the ground at row 17)
SW, SH, SXX, SYY = 30, 20, 15, 17
SPOTS = [(5, 14), (12, 15), (20, 14), (25, 15), (9, 9), (17, 8)]
def swarm(name, one, spots=SPOTS):
    s = S(SW, SH)
    for i, (x, y) in enumerate(spots): one(s, x, y, i)
    reg(name, s, SXX, SYY)
def mite(s, x, y, i):
    for dx in (-2, 2): s.line(x + dx//2, y, x + dx, y + 2, BNO[2])
    blob(s, x + .5, y - .5, 2.0, 1.7, BN); s.p(x + 1, y - 1, DARK); lit(s, x + 1, y - 1, RED_EYE); s.p(x, y + 1, BN[2])
def rat(s, x, y, i):
    R = ['#a89a8c', '#7a6c62', '#544a46', '#36302e']
    s.line(x - 3, y, x - 5, y - 1 + (i % 2), '#c8908a')                                                 # the tail
    blob(s, x, y - .6, 2.6, 1.5, R); poly(s, [(x + 1.5, y - 2), (x + 4.2, y - .4), (x + 1.8, y + .6)], R, 0)
    s.p(x + 1, y - 2, '#c8908a'); s.p(x + 2, y - 1, DARK); lit(s, x + 2, y - 1, RED_EYE) if i % 2 else None; s.p(x + 4, y - 1, '#c8908a')
    dots(s, [(x - 1, y + 1), (x + 1, y + 1)], R[3])
def bat(s, x, y, i):
    R = ['#a8949c', '#74607a', '#4c3e58', '#30283c']; up = i % 2
    rows = (["L.........R", "LL.......RR", ".LLL.b.RRR.", "..LLLbRRR..", "...L.b.R..."] if not up else
            ["...........", "LL..b.b..RR", ".LLLbbbRRR.", "..LLLbRRR..", "....L.R...."])
    s.stamp(x - 5, y - 2, rows, {'L': R[1], 'R': R[2], 'b': R[3]})
    for k in range(3): s.p(x - 4 + k, y - 2 + k + (1 if up else 0), R[0])                                   # the near wing's bone in the light
    lit(s, x + 1, y, RED_EYE)
def shard(s, x, y, i):
    y -= 4 + (i % 3)*2
    poly(s, [(x - 2, y + 1), (x, y - 2.5), (x + 2.4, y - .5), (x + 1, y + 2)], STN, 0); lit(s, x, y, RUNE_C[1] if i % 2 else RUNE_C[2])
def spore(s, x, y, i):
    blob(s, x, y - 1, 2.0 - (i % 2)*.4, 1.8 - (i % 2)*.4, MYC); s.p(x - 1, y - 2, MYC[0]); s.p(x, y + 1, MYC[3])
    for (dx, dy) in ((-2, -4), (2, -5), (1, -3)): lit(s, x + dx, y + dy - (i % 3), '#d4f47a')
def eel(s, x, y, i):
    R = ['#a8c88a', '#729a68', '#4a6a54', '#2e4440']
    for k in range(6): s.p(x - 3 + k, y - 1 + round(math.sin(k*1.2 + i)), R[1 if k < 3 else 2]); s.p(x - 3 + k, y + round(math.sin(k*1.2 + i)), R[3])
    s.p(x + 3, y - 2 + round(math.sin(6*1.2 + i)), R[0]); lit(s, x + 3, y - 1 + round(math.sin(6*1.2 + i)), YEL_EYE)
    s.p(x, y - 2 + round(math.sin(3*1.2 + i)), R[2])                                                   # a fin
def wisp(s, x, y, i):
    y -= 5 + (i % 3)*2
    for (dx, dy) in ((-1, -1), (1, -1), (-1, 1), (1, 1), (0, -2), (-2, 0), (2, 0)): lit(s, x + dx, y + dy, '#4aa8e0')    # a soft halo
    for (dx, dy) in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)): lit(s, x + dx, y + dy, '#c8f4ff')
    lit(s, x, y, '#ffffff'); lit(s, x, y + 2, '#3a7ab8'); lit(s, x + (1 if i % 2 else -1), y + 3, '#2a5a98')                # a flicker of tail below
def imp(s, x, y, i):
    y -= (i % 2)*2; W = ['#9a6a74', '#6c4454', '#48303c', '#2c1c26']
    s.stamp(x - 5, y - 8, ["W.........W", "WW...h...WW", ".WWW.h.WWW.", "..WW...WW.."], {'W': W[2], 'h': DMK[1]})   # bat wings, horns
    s.line(x - 4, y - 7, x - 1, y - 5, W[0]); s.line(x + 4, y - 7, x + 1, y - 5, W[1])
    blob(s, x + .5, y - 5, 1.6, 1.4, DMN); blob(s, x + .5, y - 1.8, 1.6, 2.0, DMN)                           # head, a pot belly
    lit(s, x + 1, y - 5, EMB[1]); s.p(x + 2, y - 4, DARK)
    dots(s, [(x - 1, y + 1), (x + 1, y + 1)], DMK[1]); s.line(x - 1, y - 1, x - 3, y + 1, DMN[2]); s.p(x - 4, y + 1, DMK[1])   # legs, a tail
swarm('ms_undead_mites', mite); swarm('ms_beast_rats', rat, [(6, 15), (14, 16), (22, 15), (9, 11), (19, 11)]); swarm('ms_beast_bats', bat, [(6, 13), (17, 11), (25, 15), (11, 5), (23, 4)])
swarm('ms_construct_shards', shard); swarm('ms_fungal_spores', spore); swarm('ms_drowned_eels', eel, [(7, 15), (17, 16), (23, 13), (11, 11)])
swarm('ms_fey_wisps', wisp); swarm('ms_demon_imps', imp, [(6, 17), (16, 15), (25, 17), (11, 8)])

# ------------------------------------------------------------------ the older families' masters: great forms of their own (36 x 46, feet at 17,44)
GW2, GH2, GX2, GY2 = 36, 46, 17, 44
RVI = ['#9a7ab4', '#644a84', '#40305c', '#261c3a']        # a lich's violet robes
CRM = ['#c8484a', '#8e2a34', '#5c1a2a', '#36121e']        # a knight's crimson tabard
VOID = [DARK, DARK, DARK, DARK]
def hem(s, x0, x1, y, R, k=2):
    for x in range(x0, x1 + 1): s.p(x, y + (x % 3 == 0), R[min(len(R) - 1, k + (x % 2))])
def ribs(s, x0, x1, y0, y1, B=BN):
    for y in range(y0, y1 + 1, 2):
        for x in range(x0, x1 + 1): s.p(x, y, B[0] if x == x0 else B[1] if x < x1 else B[2])
def lich():
    s = S(GW2, GH2)
    poly(s, [(9, 13), (13, 12), (10, 30), (8.5, 34)], RVI, 2)                                           # the far sleeve, hanging
    for (x, y) in ((8, 35), (9, 36), (10, 35), (9, 34)): s.p(x, y, BNO[2])                               # its bony fingers
    poly(s, [(11, 12), (25, 12), (27.5, 30), (29, 42.6), (6.5, 42.6), (8.5, 30)], RVI, 0, (.3, .68))   # the robe, to the floor
    hem(s, 6, 29, 42, RVI)
    for (x0, x1) in ((11, 9), (14, 13), (22, 23), (25, 27)): s.line(x0, 26, x1, 41, RVI[2])           # its folds
    for x in range(7, 29, 3): s.p(x, 42, None); s.p(x + 1, 41, GLD[2] if x % 2 else RVI[3])              # the hem torn, a thread of gold (south_01)
    poly(s, [(15.5, 13), (21, 13), (20.5, 26), (17.5, 28), (15, 26)], VOID)                             # the robe open at the front
    ribs(s, 16, 20, 14, 23); s.line(17, 24, 17, 27, BN[2])                                               # a ribcage, the spine below it
    for (x, y) in ((12, 26), (14, 27), (16, 28), (19, 28), (21, 27), (23, 26)): blob(s, x, y, 1.1, 1.0, BN)   # a girdle of small skulls
    for (x, y) in ((12, 26), (16, 28), (21, 27)): s.p(x, y, DARK)
    poly(s, [(9, 12.5), (13, 7), (24, 7), (27, 12.5), (22, 14), (14, 14)], RVI, -1)                   # a high collar
    for (x, y) in ((10, 8), (12, 6), (25, 7), (26, 9)): s.p(x, y, RVI[2])
    blob(s, 18.4, 7.4, 3.6, 3.6, BN)                                                                     # the horned skull
    poly(s, [(19, 7.6), (23, 8.4), (22.6, 11.6), (19, 11.6)], BN, 0)
    s.p(20, 7, DARK); s.p(21, 7, DARK); s.p(20, 8, DARK); lit(s, 21, 7, '#e8c8ff'); lit(s, 20, 8, '#b07aff')
    s.p(22, 9, DARK); dots(s, [(19, 11), (20, 11), (21, 11), (22, 11)], BN[0]); s.line(18, 12, 22, 12, BN[2])
    band(s, [(x, y) for x in range(14, 23) for y in (3, 4)], GLD)                                       # south_01 (iq-m5-353): a gold crown of spikes, red stones in it
    for x in (14, 16, 18, 20, 22): s.p(x, 2, GLD[1]); s.p(x, 1, GLD[0] if x == 18 else GLD[1])
    s.p(18, 0, GLD[0]); lit(s, 16, 4, '#e84a4a'); lit(s, 20, 4, '#e84a4a')
    poly(s, [(23, 13), (26, 13), (29.4, 21.5), (27.4, 23)], RVI)                                        # the near arm, raised to the staff
    dots(s, [(28, 22), (29, 22), (29, 21), (28, 23)], BN[1])
    limb(s, 29.5, 43, 29.5, 7, .6, WD, 1)                                                                # the staff
    for (x, y) in ((27, 6), (27, 5), (32, 6), (32, 5), (28, 2), (31, 2), (29, 1), (30, 1)): s.p(x, y, IRN[2])   # an iron cage at its head
    for (x, y, c) in ((29, 4, '#ffffff'), (30, 4, '#e8c8ff'), (29, 5, '#c89aff'), (30, 3, '#c89aff'), (28, 4, '#9a6af0'), (31, 4, '#9a6af0'), (29, 3, '#e8c8ff'), (30, 5, '#9a6af0'), (29, 6, '#7a4ad0')): lit(s, x, y, c)   # a caged violet flame
    reg('mg_undead_lich', s, GX2, GY2)
def deathknight():
    s = S(GW2, GH2)
    poly(s, [(9, 14), (13, 13), (12, 36), (8, 39), (6.5, 33)], CRM, 2); hem(s, 7, 12, 38, CRM)       # a tattered cape behind
    for (x0, k) in ((12, 1), (19, 0)):                                                                  # greaves and sabatons
        poly(s, [(x0, 29), (x0 + 5, 29), (x0 + 4.6, 41), (x0 + .4, 41)], RST if k else IRN, k)
        band(s, [(x, y) for x in range(x0 - 1, x0 + 7) for y in (41, 42)], IRN, k + 1); s.line(x0, 34, x0 + 4, 34, IRN[3])
        blob(s, x0 + 2.4, 34, 2.0, 1.2, IRN, k)                                                         # the knee's cop
    poly(s, [(11, 13), (25, 13), (23.5, 26), (12.5, 26)], IRN)                                          # the breastplate
    for (x, y) in ((13, 18), (14, 19), (22, 15), (12, 22), (21, 23), (15, 24)): s.p(x, y, RST[1])         # rust bleeding through
    poly(s, [(15.5, 17), (19, 16.5), (19.5, 21), (16, 21.5)], VOID); ribs(s, 16, 18, 17, 20)            # a rent in it, ribs within
    poly(s, [(13, 25), (23, 25), (24, 37), (20.5, 35.5), (18, 38), (15.5, 35.5), (12, 37)], CRM, 0)   # the tabard, torn
    s.line(18, 26, 18, 35, CRM[2]); band(s, [(x, 25) for x in range(12, 25)], LEATH, 1); s.p(18, 25, GLD[1])
    blob(s, 10.5, 14.5, 4.0, 3.2, IRN, 1); blob(s, 25.5, 14.5, 4.0, 3.2, IRN)                           # great pauldrons
    for x in (8, 11, 23, 26): s.p(x, 16, IRN[3])
    poly(s, [(8, 16), (11, 16), (11, 26), (8, 26)], IRN, 1); blob(s, 9.5, 27.5, 2, 1.8, IRN, 1)          # the far arm in mail and gauntlet
    poly(s, [(14, 1.5), (22, 1.5), (22.6, 11.5), (13.6, 11.5)], IRN)                                    # a great helm
    s.line(14, 6, 22, 6, DARK); lit(s, 19, 6, ICE_EYE); lit(s, 21, 6, ICE_EYE); lit(s, 20, 6, '#e8fcff')   # its slit, a cold light within
    for (x, y) in ((15, 8), (15, 9), (17, 9), (19, 9), (21, 9)): s.p(x, y, DARK)                          # breaths
    s.line(18, 2, 18, 11, IRN[0])
    poly(s, [(14, 4), (11, 2), (9.6, 0), (11, 0), (13, 1.4), (14.6, 2.4)], HRN, 1); poly(s, [(22, 4), (25, 2), (26.4, 0), (25, 0), (23, 1.4), (21.4, 2.4)], HRN)   # horns on the helm
    limb(s, 30, 42, 30, 9, .7, WD, 1)                                                                   # the great maul, its head raised
    poly(s, [(26, 3), (34.4, 3), (34.4, 9.4), (26, 9.4)], IRN); s.line(26, 6, 34, 6, IRN[3]); dots(s, [(27, 4), (28, 4), (33, 8)], IRN[0])
    for x in (26, 29, 32, 34): s.p(x, 2, IRN[2])                                                      # its spikes
    poly(s, [(24, 15), (27, 15), (30.6, 22), (28.4, 24)], IRN); blob(s, 30, 23.5, 1.8, 1.6, IRN)       # the near arm to the haft
    reg('mg_undead_knight', s, GX2, GY2)
def ghoulking():
    s = S(GW2, GH2); G = GHL
    limb(s, 13, 31, 10, 37, 2.0, G, 1); limb(s, 10, 37, 12, 42, 1.6, G, 1); band(s, [(x, 43) for x in range(9, 15)], BNO, 2)   # bent legs, clawed feet
    limb(s, 8, 15, 5, 26, 2.0, G, 1); limb(s, 5, 26, 5, 37, 1.6, G, 1)                                    # the far arm, to the ground
    for x in (3, 4, 5, 6, 7): s.p(x, 39, BN[2])
    poly(s, [(7, 18), (12, 10), (22, 9.5), (28, 15), (27, 26), (22, 31), (12, 31), (8, 26)], G, 0, (.3, .68))   # the vast hunched trunk
    blob(s, 13, 13, 5.5, 4.2, G)                                                                         # the hump of the back
    for y in (19, 22, 25): s.line(17, y, 25, y - 1, G[2])                                                # ribs under the stretched skin
    for (x, y) in ((11, 11), (14, 10), (9, 14)): s.p(x, y, G[0])
    poly(s, [(9, 26), (26, 26), (27.5, 33), (8, 33)], RAG, 0); hem(s, 8, 27, 33, RAG)                 # a hide kilt
    for (x, y) in ((12, 27), (16, 27), (21, 27)): blob(s, x, y, 1, .9, BN)
    limb(s, 22, 31, 24, 37, 2.0, G); limb(s, 24, 37, 22, 42, 1.6, G); band(s, [(x, 43) for x in range(20, 27)], BN, 1)
    blob(s, 25, 16, 3.6, 2.8, G)                                                                         # the near shoulder
    limb(s, 26, 17, 29, 26, 2.0, G); limb(s, 29, 26, 29, 33, 1.6, G)                                     # the near arm, a femur for a club
    limb(s, 29, 35, 33, 15, 1.0, BN); blob(s, 33.4, 14, 1.8, 1.6, BN); blob(s, 29, 36, 1.6, 1.4, BN, 1)
    blob(s, 22.5, 12, 4.0, 3.4, G)                                                                       # the head, thrust low and forward
    poly(s, [(23, 12), (29.6, 13.4), (28.6, 17), (23, 16.6)], G, 0)
    s.line(24, 15, 29, 15, DARK); dots(s, [(25, 16), (27, 16), (29, 15)], BN[0]); dots(s, [(24, 14), (26, 14), (28, 14)], BN[1])
    s.p(25, 11, DARK); lit(s, 26, 11, YEL_EYE); s.line(23, 10, 27, 10, G[3])
    for (x, y) in ((19, 8), (20, 7), (21, 8), (22, 6), (23, 8), (24, 7), (25, 8)): s.p(x, y, BN[0] if y < 8 else BN[1])   # a crown of finger bones
    s.line(19, 9, 25, 9, GLD[2])
    reg('mg_undead_ghoulking', s, GX2, GY2)
def robed(R, trim, hoodR, horns=False, mask=False, beard=None):
    s = S(GW2, GH2)
    poly(s, [(9, 14), (13, 13), (11.5, 30), (8, 32)], R, 2); blob(s, 9.4, 32.8, 1.4, 1.2, ASH, 1)       # the far sleeve and hand
    poly(s, [(11, 13), (25, 13), (27, 28), (29.5, 42.6), (6, 42.6), (8.6, 28)], R, 0, (.3, .68))        # the robe
    hem(s, 6, 29, 42, R)
    for x in range(8, 29): s.p(x, 41, trim[1] if x % 2 else trim[2])
    for (x0, x1) in ((12, 10), (15, 14), (21, 22), (24, 26)): s.line(x0, 27, x1, 40, R[2])
    poly(s, [(10, 12.5), (26, 12.5), (27.5, 18), (18, 21), (8.5, 18)], R, -1)                          # the mantle
    for x in range(9, 28): s.p(x, 18 + (abs(x - 18) < 5) + (abs(x - 18) < 2), trim[1] if x % 2 else trim[0])   # its gold-embroidered edge
    for y in range(20, 40): s.p(17, y, trim[1] if y % 3 else trim[0]); s.p(18, y, trim[2]); s.p(19, y, trim[1] if y % 3 == 1 else trim[2])   # the stole
    band(s, [(x, 25) for x in range(9, 27)], HMP); s.p(16, 26, HMP[1]); s.p(16, 27, HMP[2]); s.p(15, 28, HMP[3])
    poly(s, [(13, 13.5), (13.4, 7), (15.5, 2.6), (14.6, .6), (19.6, 2), (23, 5), (24.4, 10), (23.6, 13.5)], hoodR)   # the tall cowl
    poly(s, [(19, 5.6), (23.6, 6.4), (23.4, 12.2), (19.6, 12.6)], ['#3a2a30', '#2a1e26', '#1e1620', '#1e1620'], 0)
    s.line(19, 5, 23, 6, hoodR[1]); s.p(18, 8, hoodR[2]); s.p(18, 9, hoodR[2])
    if beard:                                                                                          # south_02 (iq-m5-353): an old man's face in the cowl, a long beard
        poly(s, [(19.6, 6), (23.2, 6.6), (23, 10), (19.8, 10)], ASH, 0)
        s.line(19, 6, 23, 6, hoodR[3]); s.p(20, 8, DARK); s.p(22, 8, DARK); s.line(20, 7, 21, 7, beard[2]); s.line(22, 7, 23, 7, beard[2])
        poly(s, [(19.4, 9.6), (23.6, 9.6), (23, 13), (21.6, 16.6), (20, 13.4)], beard, 0); s.p(21, 10, ASH[2]); s.p(22, 10, ASH[2])
        for y in (11, 13, 15): s.p(21, y, beard[2])
    elif mask:
        poly(s, [(19.5, 5.8), (23.6, 6.4), (23.4, 11.4), (21, 12.6), (19.6, 11)], GLD, 0, (.35, .75))
        s.p(20, 8, DARK); s.p(22, 8, DARK); s.line(20, 10, 22, 10, GLD[3])
    else:
        lit(s, 20, 8, '#ff6a3a'); lit(s, 22, 8, '#ff6a3a'); lit(s, 21, 8, '#ffb06a')
    if horns:
        poly(s, [(15, 4), (11.6, 2.4), (9.4, 0), (10.8, 0), (13, 1), (15.8, 2)], HRN, 1); poly(s, [(20.6, 3), (23.4, .8), (25.6, 0), (26.2, .6), (24.6, 2.6), (21.4, 4.6)], HRN)
    return s
def hierophant():
    s = robed(RBR, GLD, RBR, horns=True, beard=HRN)
    for x in range(14, 24): s.p(x, 5 - (x > 18), GLD[1] if x % 2 else GLD[2])                          # a gold circlet under the horns
    for (x, y, c) in ((17, 30, 1), (18, 30, 1), (17, 31, 2), (18, 31, 2), (16, 30, 2), (19, 31, 2), (17, 29, 2), (18, 32, 3), (15, 31, 3), (20, 30, 3)): s.p(x, y, GLD[c])   # the cult's sun on the robe
    poly(s, [(23, 13.5), (26, 13.5), (28, 20.5), (25.4, 21.6)], RBR); blob(s, 27.2, 21.4, 1.4, 1.2, ASH)   # the near arm, the hand under the book
    poly(s, [(26, 16), (33.4, 15), (34, 20.4), (26.6, 21.6)], ['#9a3a3a', '#6c2430', '#481a28', '#2e1420'])   # an open tome, held up
    for (x, y) in ((27, 17), (28, 17), (29, 17), (27, 18), (28, 18), (29, 19), (31, 16), (32, 16), (31, 17), (32, 18), (31, 19), (32, 19)): s.p(x, y, CLOTH[1] if x < 30 else CLOTH[2])
    for (x, y) in ((28, 18), (32, 17)): s.p(x, y, GLD[1])
    s.line(30, 15, 30, 21, '#481a28')
    for (x, y, c) in ((28, 18, '#ffb06a'), (32, 17, '#ffb06a'), (31, 18, '#ff7a3a'), (30, 12, '#ffd08a'), (31, 10, '#ff9a4a'), (29, 9, '#ffd08a'), (32, 7, '#ff7a3a')): lit(s, x, y, c)   # its runes alight, sparks rising
    reg('mg_cultist_hierophant', s, GX2, GY2)
def headsman():
    s = S(GW2, GH2); K = RBK
    for (x0, k) in ((12, 1), (19, 0)):                                                                  # legs in black, boots
        poly(s, [(x0, 28), (x0 + 5, 28), (x0 + 4.6, 39), (x0 + .4, 39)], K, k); band(s, [(x, y) for x in range(x0 - 1, x0 + 6) for y in (40, 41, 42)], LEATH, k + 1)
    limb(s, 10, 15, 8, 23, 1.8, ASH, 1); limb(s, 8, 23, 9, 30, 1.5, ASH, 1); blob(s, 9, 31, 1.8, 1.5, ASH, 1)   # a bare, heavy far arm
    poly(s, [(10.5, 12.5), (25.5, 12.5), (24, 27), (12, 27)], ASH)                                     # a bare chest, broad
    s.line(18, 14, 18, 20, ASH[2]); s.line(13, 17, 17, 18, ASH[2]); s.line(19, 18, 23, 17, ASH[2])
    for y in (21, 23): s.line(16, y, 21, y, ASH[2])
    poly(s, [(12.5, 19), (23.5, 19), (25, 36), (11, 36)], RBR, 0); hem(s, 11, 25, 36, RBR)            # south_02 (iq-m5-353): the cult's red tabard, ragged
    for (x, y, c) in ((17, 28, 1), (18, 28, 1), (17, 29, 2), (18, 29, 2), (16, 28, 2), (19, 29, 2), (17, 27, 2), (18, 30, 3), (15, 29, 3), (20, 28, 3)): s.p(x, y, GLD[c])   # its sun
    for (x, y) in ((15, 22), (21, 33)): s.p(x, y, '#5a2024')                                            # stains
    band(s, [(x, 27) for x in range(11, 26)], LEATH, 2)
    poly(s, [(11, 12.5), (13, 3), (18, .6), (23, 3), (25, 12.5), (21, 14), (15, 14)], K)              # a black hood to the shoulders
    poly(s, [(18.6, 4.6), (23.4, 5.4), (23.2, 11.4), (20.6, 12.6), (18.6, 10.6)], IRN, 0, (.35, .75))  # the iron mask, riveted
    s.line(19, 7, 23, 7, DARK); dots(s, [(19, 9), (23, 9), (19, 11)], IRN[0]); lit(s, 20, 7, '#ff5a3a')
    blob(s, 25, 14.5, 3.0, 2.4, ASH)                                                                    # the near shoulder
    limb(s, 26, 15, 28, 22, 1.8, ASH); limb(s, 28, 22, 28.5, 27, 1.5, ASH); blob(s, 28.6, 27.6, 1.8, 1.5, ASH)
    limb(s, 28.5, 42, 29.5, 4, .6, WD, 1)                                                              # the headsman's axe: a long haft
    poly(s, [(29.5, 2), (34.4, .4), (35.4, 7), (34.4, 14), (29.5, 11.6)], IRN)                        # a crescent blade
    s.line(34, 1, 35, 13, IRN[0]); s.line(30, 4, 30, 10, IRN[3]); s.p(32, 7, '#7a2a2a')
    reg('mg_cultist_headsman', s, GX2, GY2)
def pyre():
    PR = ['#c45848', '#8a3434', '#5a2230', '#341824']
    s = robed(PR, ['#ffd08a', '#e08a3a', '#9a4a24'], ['#a83c34', '#7a2a2c', '#521c26', '#321420'], beard=['#d8d4cc', '#a8a49c', '#7a7672', '#4e4c4e'])      # south_02: a red cowl, an old grey-bearded face
    for (x, y) in ((8, 41), (11, 42), (14, 41), (23, 42), (27, 41)): s.p(x, y, '#3a3236')                 # ash on the hem
    poly(s, [(23, 13.5), (26, 13.5), (29, 20), (27, 21.5)], PR); blob(s, 28.6, 21, 1.4, 1.2, ASH)
    limb(s, 29, 43, 29, 9, .6, WD, 1)                                                                  # the staff, an iron brazier at its head
    poly(s, [(26, 6), (32.4, 6), (31.4, 9.6), (27, 9.6)], IRN); s.line(26, 6, 32, 6, IRN[0])
    for (x, y, c) in ((27, 5, EMB[3]), (28, 4, EMB[2]), (28, 3, EMB[1]), (29, 2, EMB[0]), (29, 3, EMB[0]), (29, 4, EMB[1]), (30, 3, EMB[1]), (30, 4, EMB[2]), (31, 5, EMB[3]), (30, 1, EMB[2]), (29, 5, EMB[1]), (28, 5, EMB[2]), (30, 5, EMB[2]), (29, 0, EMB[3])): lit(s, x, y, c)
    for (x, y) in ((25, 1), (33, 2), (32, 0)): lit(s, x, y, EMB[2])                                     # embers drifting
    reg('mg_cultist_pyre', s, GX2, GY2)
lich(); deathknight(); ghoulking(); hierophant(); headsman(); pyre()

# ------------------------------------------------------------------ the M1 crypt's skeletons, made of the new parts (on the heroes' 26 x 40 grid)
def composite(names, w=26, h=40, ax=13, ay=34):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for n in names:
        src, sx, sy = SPR[n]; im.alpha_composite(src, (ax - sx, ay - sy))
    return im
for (n, parts) in (('skel', ['mb_undead_skel', 'mh_undead_skull', 'mw_daggers']), ('skel_archer', ['mb_undead_skel', 'mh_undead_skull', 'mw_bow']), ('skel_elite', ['mb_undead_skel', 'mh_undead_helm', 'mw_maul'])):
    SPR[n] = (composite(parts), 13, 34)

# ------------------------------------------------------------------ the newer families' great forms, redrawn (36 x 46, feet at 17,44)
FEYR = ['#7aa84a', '#4e7c3a', '#345834', '#223a2e']       # a deep green mantle
def feylord2():
    s = S(GW2, GH2)
    limb(s, 15, 30, 14, 36, 1.0, BRK, 1); limb(s, 14, 36, 14.5, 42, .9, BRK, 1); limb(s, 20, 30, 21, 36, 1.0, BRK); limb(s, 21, 36, 20.5, 42, .9, BRK)   # bark legs
    for (x0, x1) in ((12, 16), (19, 23)): band(s, [(x, 43) for x in range(x0, x1 + 1)], BRK, 2)
    P = band(s, polypts([(10, 12), (26, 12), (27, 20), (29, 34), (31, 42.6), (24, 41), (21, 31), (18, 26), (15, 31), (12, 41), (5, 42.6), (7, 34), (9, 20)]), FEYR, 0, (.3, .64))   # a long mantle of leaves, open at the front
    for (x, y) in list(P):
        if (x + 2*y) % 5 == 0 and (x, y + 1) in P: s.p(x, y + 1, FEYR[min(3, (FEYR.index(s.get(x, y)) if s.get(x, y) in FEYR else 1) + 1)])
    for x in range(5, 32, 2): s.p(x, 43 if x < 12 or x > 24 else 42, FEYR[3])
    poly(s, [(15, 13), (21, 13), (21.5, 24), (19.6, 30), (16.4, 30), (14.6, 24)], FEYS, 0)                   # the slender body within
    s.line(16, 17, 20, 17, FEYS[2]); s.line(18, 20, 18, 26, FEYS[2])
    band(s, [(x, 26) for x in range(15, 22)], ['#8ab04a', '#5a8036', '#3a5a2e', '#26402a'])
    for (x, y, c) in ((18, 26, '#fff0f8'), (17, 26, '#ff9ad8'), (19, 26, '#ff9ad8'), (18, 25, '#ffc4ec'), (18, 27, '#e070c0')): lit(s, x, y, c)
    for (x, y) in ((8, 22), (11, 30), (25, 22), (28, 33), (10, 38), (26, 39)): lit(s, x, y, '#ffe08a') if (x + y) % 2 else lit(s, x, y, '#c8fff0')   # fireflies in its folds
    blob(s, 18.6, 8.6, 3.0, 3.6, FEYS); poly(s, [(19.5, 9.5), (22, 10.6), (21.2, 12.8), (19, 13.2)], FEYS, 0)   # a long pale face
    poly(s, [(16, 9), (12, 6.4), (16, 11)], FEYS, 1); s.p(20, 8, DARK); lit(s, 21, 8, '#b8ffd8'); lit(s, 21, 9, '#7affc0')
    for (pts, k) in (([(17, 5), (14, 2), (12, -1)], 1), ([(14.6, 2.6), (11, 2.4)], 1), ([(20, 5), (23, 2), (26, -1)], 0), ([(22.6, 2.6), (26, 3)], 0), ([(13, .4), (13.6, -1)], 1), ([(24.6, .4), (24, -1)], 0)):   # great antlers
        for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], .55, HRN, k)
    for (x, y) in ((16, 5), (17, 4), (19, 4), (20, 5)): s.p(x, y, LEAF[0])                                 # a circlet of leaves
    poly(s, [(9, 14), (12, 13), (10.5, 26), (8, 27)], FEYR, 2); blob(s, 9, 27.4, 1.3, 1.2, FEYS, 1)
    poly(s, [(24, 13.5), (27, 13.5), (29.6, 21.5), (27.6, 23)], FEYR); dots(s, [(29, 22), (30, 22), (29, 23)], FEYS[1])
    limb(s, 30, 43, 30, 4, .55, BRK, 1)                                                                     # a staff of living wood, a moon-pale stone
    for (x, y) in ((28, 4), (32, 4), (29, 2), (31, 2)): s.p(x, y, BRK[1])
    for (x, y, c) in ((30, 2, '#ffffff'), (30, 3, '#c8f4ff'), (29, 3, '#7ad0f0'), (31, 3, '#7ad0f0'), (30, 1, '#c8f4ff')): lit(s, x, y, c)
    reg('mg_fey_lord', s, GX2, GY2)
def demonlord2():
    s = S(GW2, GH2); D = DMN
    for (pts, k) in (([(9, 14), (3, 6), (0, 9), (1, 18), (4, 24), (9, 22)], 2), ([(26, 14), (32, 5), (35.6, 8), (35, 18), (31, 24), (26, 21)], 1)):   # great bat wings, half spread
        poly(s, pts, ['#8a3a44', '#5e2434', '#3e1828', '#26101c'], k)
    for (x0, y0, x1, y1) in ((9, 14, 3, 6), (3, 6, 1, 17), (26, 14, 32, 5), (32, 5, 35, 17), (4, 9, 5, 22), (31, 9, 31, 22)): s.line(x0, y0, x1, y1, DMK[0])   # the wings' bones
    limb(s, 13, 26, 4, 34, .8, D, 1); limb(s, 4, 34, 2, 40, .6, D, 1); dots(s, [(1, 41), (2, 41), (1, 40), (3, 42)], DMK[1])   # the tail
    for (hip, knee, hock, hoof, k) in (((14, 29), (11, 34), (13.5, 38), (12.5, 42), 1), ((21, 29), (23, 34), (21, 38), (21.5, 42), 0)):   # back-bent legs on hooves
        limb(s, hip[0], hip[1], knee[0], knee[1], 2.2, D, k); limb(s, knee[0], knee[1], hock[0], hock[1], 1.4, D, k); limb(s, hock[0], hock[1], hoof[0], hoof[1], 1.1, DMK, k)
        band(s, [(hoof[0] - 2 + i, 43) for i in range(5)], DMK, k + 1)
    poly(s, [(10, 12), (26, 12), (25, 19), (22, 29), (14, 29), (11, 19)], D, 0, (.3, .66))                  # a vast chest narrowing to the waist
    s.line(18, 14, 18, 20, D[2]); s.line(12, 17, 17, 19, D[2]); s.line(19, 19, 24, 17, D[2])
    for y in (22, 25): s.line(15, y, 21, y, D[2])
    for (x0, y0, x1, y1) in ((13, 15, 15, 19), (20, 21, 22, 25), (16, 23, 15, 27), (22, 14, 23, 17)):     # magma in the cracks
        s.line(x0, y0, x1, y1, EMB[2]); [s.no.add((x, y)) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1) if s.get(x, y) == EMB[2]]
    for (x, y) in ((14, 17), (21, 23), (16, 25)): lit(s, x, y, EMB[1])
    band(s, [(x, y) for y in (28, 29, 30) for x in range(13, 24)], DMK); s.p(18, 31, DMK[2]); s.p(17, 32, DMK[3])
    blob(s, 10, 13.5, 3.4, 2.8, D, 1); limb(s, 9, 15, 7, 23, 1.8, D, 1); limb(s, 7, 23, 8, 29, 1.4, D, 1)   # the far arm
    for (x, y) in ((7, 30), (8, 31), (9, 30), (6, 30)): s.p(x, y, DMK[1])
    band(s, [(x, y) for x in range(6, 10) for y in (25, 26)], IRN, 1); s.p(7, 25, IRN[0])                   # south_06 (iq-m5-353): iron cuffs on its wrists, rivets
    blob(s, 26, 13.5, 3.4, 2.8, D); limb(s, 27, 15, 29, 22, 1.8, D); limb(s, 29, 22, 29, 27, 1.4, D); blob(s, 29, 28, 1.8, 1.5, D)
    band(s, [(x, y) for x in range(27, 31) for y in (24, 25)], IRN); s.p(28, 24, IRN[0])
    limb(s, 29, 42, 29, 26, .6, DMK, 1)                                                                      # a notched cleaver, point down
    poly(s, [(27, 31), (33, 30), (34.4, 38), (32, 42), (28, 40)], IRN); s.line(33, 31, 34, 38, IRN[0])
    for (x, y) in ((33, 34), (34, 36)): s.p(x, y, DARK)
    blob(s, 18.6, 8.4, 3.4, 3.2, D); poly(s, [(19, 8.4), (22.6, 9.4), (22.2, 12.6), (18.6, 12.6)], D, 0)    # the head, low-browed, fanged
    s.line(18, 7, 22, 8, DMK[1]); lit(s, 20, 8, EMB[1]); lit(s, 21, 8, EMB[0]); s.line(19, 11, 22, 11, DARK); s.p(21, 12, BN[0]); s.p(22, 12, BN[0])
    poly(s, [(16, 6.5), (12, 4), (9.4, 0), (11, 0), (14, 2.4), (17.4, 4.6)], DMK, 0); poly(s, [(20.4, 5), (23, 1.6), (25.4, 0), (25.6, 1.6), (23.4, 4.6), (21.6, 6.6)], DMK, 0)   # curled black horns
    for (x, y, c) in ((15, 3, EMB[2]), (16, 2, EMB[1]), (17, 1, EMB[0]), (17, 2, EMB[1]), (18, 2, EMB[2]), (19, 1, EMB[1]), (19, 3, EMB[3]), (16, 4, EMB[3]), (18, 3, EMB[2]), (18, 0, EMB[2])): lit(s, x, y, c)   # fire on its crown
    for (x, y, c) in ((8, 12, EMB[2]), (7, 10, EMB[1]), (28, 11, EMB[2]), (29, 9, EMB[1]), (27, 9, EMB[3])): lit(s, x, y, c)   # fire off its shoulders
    reg('mg_demon_lord', s, GX2, GY2)
COAT = ['#5a7aa0', '#3c5880', '#283c5c', '#1a2840']        # a drowned captain's sea coat
def captain2():
    s = S(GW2, GH2); D = DRW
    for (x0, k) in ((13, 1), (19, 0)):                                                                      # sea boots
        poly(s, [(x0, 30), (x0 + 4.6, 30), (x0 + 4.4, 41), (x0 + .2, 41)], SLC, k); band(s, [(x, y) for x in range(x0 - 1, x0 + 6) for y in (41, 42)], LEATH, k + 1)
        band(s, [(x, 34) for x in range(x0, x0 + 5)], LEATH, k + 1)
    poly(s, [(10, 13), (26, 13), (27, 26), (28.5, 37), (22, 35), (18, 30), (14, 35), (7.5, 37), (9, 26)], COAT, 0, (.3, .66))   # the coat, its skirts parted
    for (x, y) in ((11, 36), (13, 35), (24, 35), (27, 36)): s.p(x, y, COAT[3])
    poly(s, [(15, 13), (21, 13), (20.5, 29), (15.5, 29)], SLC, -1)                                           # a waistcoat
    for y in (16, 19, 22, 25): lit(s, 18, y, '#ffe08a') if y < 20 else s.p(18, y, BRS[1])                  # brass buttons
    band(s, [(x, 27) for x in range(10, 27)], LEATH, 1); s.p(18, 27, BRS[0])
    for (x, y) in ((11, 17), (12, 18), (24, 20), (25, 22), (13, 30), (23, 31)): s.p(x, y, '#d8d4c4')          # barnacles
    for (x, y) in ((10, 20), (10, 21), (10, 22), (26, 16), (26, 17), (25, 18), (16, 32), (16, 33)): s.p(x, y, KLP[1] if y % 2 else KLP[2])   # weed hanging off it
    for x in range(10, 27): s.p(x, 13 + (x < 13 or x > 23), BRS[1] if x % 2 else BRS[2])                     # epaulettes' fringe
    blob(s, 10, 13.6, 3.0, 2.0, BRS, 1); blob(s, 26, 13.6, 3.0, 2.0, BRS)
    poly(s, [(8, 15), (11, 15), (10.6, 27), (8, 27)], COAT, 1); blob(s, 9.2, 28.4, 1.6, 1.4, D, 1)
    blob(s, 18.4, 8.6, 3.2, 3.4, D); poly(s, [(19, 9), (22.4, 9.8), (22, 12.8), (18.8, 13)], D, 0)          # a drowned face
    s.p(20, 9, '#2c3a40'); lit(s, 21, 9, '#e8fff8'); s.line(19, 11, 22, 11, '#2c3a40'); s.p(17, 10, D[2])
    for (x, y) in ((15, 9), (15, 10), (15, 11), (16, 12)): s.p(x, y, KLP[2])
    poly(s, [(11, 6.4), (26, 6.4), (25, 4.4), (21, 2.6), (15, 2.6), (12.4, 4.2)], COAT, 1); band(s, [(x, 6) for x in range(10, 27)], COAT, 2)   # a tricorne, sodden
    for x in range(14, 23): s.p(x, 3, BRS[2] if x % 2 else BRS[1])
    poly(s, [(24, 14.5), (27, 14.5), (30, 21), (28, 22.5)], COAT); blob(s, 29.4, 22.4, 1.6, 1.4, D)
    for (x, y) in ((19, 13), (20, 14), (21, 13), (20, 15), (21, 16), (19, 15)): s.p(x, y, '#9aa6a0' if y < 15 else KLP[2])   # south_04 (iq-m5-353): a grey beard, weed in it
    blob(s, 30, 23.6, .9, .7, BRS); s.line(28, 23, 31, 22, BRS[1])                                          # a cutlass's hilt and guard
    for (x, y, c) in ((30, 25, 0), (31, 26, 0), (31, 27, 1), (32, 28, 0), (32, 29, 1), (32, 30, 1), (32, 31, 2), (31, 32, 2), (30, 33, 3)): s.p(x, y, IRN[c])   # its curved blade, down
    for (x, y) in ((29, 26), (30, 27), (31, 29)): s.p(x, y, RST[2])
    for x in range(8, 31, 3): s.p(x, 44, '#7aa8b8')                                                            # water dripping off it
    reg('mg_drowned_captain', s, GX2, GY2)
feylord2(); demonlord2(); captain2()

# ------------------------------------------------------------------ the M1 crypt's three masters, on their own canvases (30 x 44, feet at 15,40)
BW, BH, BXX, BYY = 30, 44, 15, 40
def gravecaller2():
    s = S(BW, BH)
    poly(s, [(7, 12), (11, 11), (9, 26), (6.5, 28)], RVI, 2); dots(s, [(6, 29), (7, 30), (8, 29)], BNO[2])
    poly(s, [(9, 11), (21, 11), (23, 26), (26, 38.6), (4, 38.6), (7, 26)], RVI, 0, (.3, .68)); hem(s, 4, 26, 38, RVI)
    for (x0, x1) in ((9, 7), (12, 11), (18, 19), (21, 23)): s.line(x0, 24, x1, 37, RVI[2])
    for (x, y) in ((10, 23), (12, 24), (14, 25), (16, 25), (18, 24), (20, 23)): s.p(x, y, BN[1]); s.p(x, y + 1, BN[2])   # a cord of finger bones
    poly(s, [(9, 11.5), (10, 5), (12.5, 1), (17, .4), (20.6, 3.6), (21.6, 9), (21, 12.5)], RVI, -1)        # a deep ragged hood
    poly(s, [(15.6, 4.6), (20.6, 5.4), (20.4, 11.4), (16, 11.6)], VOID, 0)
    blob(s, 18, 7.6, 2.0, 2.4, BNO, 1); s.p(18, 7, DARK); s.p(19, 7, DARK); lit(s, 18, 7, '#c89aff'); lit(s, 20, 7, '#9a6af0')   # a skull in its shadow, violet eyes
    dots(s, [(17, 10), (18, 10), (19, 10)], BNO[2])
    poly(s, [(20, 12), (23, 12), (25.6, 18.5), (23.6, 20)], RVI); dots(s, [(25, 19), (26, 19), (25, 20)], BN[1])
    limb(s, 26, 39, 26, 5, .55, WD, 1)                                                                       # a crook of black wood, a lantern of soul-light
    s.line(26, 5, 28, 3, WD[2]); s.p(28, 4, WD[2]); s.p(28, 5, IRN[2])
    for (x, y, c) in ((28, 6, '#e8c8ff'), (27, 7, '#9a6af0'), (29, 7, '#9a6af0'), (28, 7, '#ffffff'), (28, 8, '#7a4ad0')): lit(s, x, y, c)
    reg('gravecaller', s, BXX, BYY)
def sentinel2():
    s = S(BW + 4, BH)
    for (x0, k) in ((11, 1), (17, 0)):
        poly(s, [(x0, 27), (x0 + 5, 27), (x0 + 4.6, 37), (x0 + .4, 37)], IRN, k); band(s, [(x, y) for x in range(x0 - 1, x0 + 7) for y in (37, 38)], IRN, k + 1)
        blob(s, x0 + 2.4, 31, 2.0, 1.2, IRN, k)
    poly(s, [(9, 11), (25, 11), (23.5, 24), (10.5, 24)], DMK, 0)                                              # a black breastplate, cracked with embers
    for (x0, y0, x1, y1) in ((14, 13, 16, 17), (16, 17, 15, 21), (19, 14, 21, 19), (21, 19, 20, 23)): s.line(x0, y0, x1, y1, EMB[2]); [s.no.add((x, y)) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1) if s.get(x, y) == EMB[2]]
    lit(s, 16, 17, EMB[0]); lit(s, 20, 19, EMB[1])
    poly(s, [(11, 23), (23, 23), (24, 31), (10, 31)], ['#7a3a2a', '#5a2a24', '#3c1c1e', '#261418'], 0); hem(s, 10, 24, 31, ['#7a3a2a', '#5a2a24', '#3c1c1e', '#261418'])
    blob(s, 9, 12.5, 3.6, 2.8, DMK, 1); blob(s, 25, 12.5, 3.6, 2.8, DMK)
    poly(s, [(13, 1.5), (21, 1.5), (21.6, 10.5), (12.6, 10.5)], DMK)                                          # a horned helm, a burning slit
    s.line(13, 5, 21, 5, DARK); lit(s, 17, 5, EMB[0]); lit(s, 18, 5, EMB[1]); lit(s, 19, 5, EMB[1]); lit(s, 20, 5, EMB[2]); lit(s, 16, 5, EMB[2])
    s.line(17, 2, 17, 10, DMK[0])
    poly(s, [(13, 3), (10, 1.6), (8.4, 0), (10, 0), (12, .8), (13.6, 1.8)], HRN, 1); poly(s, [(21, 3), (24, 1.6), (25.6, 0), (24, 0), (22, .8), (20.4, 1.8)], HRN)
    poly(s, [(2, 13), (10, 13), (10, 30), (6, 34), (2, 30)], ['#8a8a96', '#5e5e6c', '#3e3e4c', '#28283a'], 0, (.3, .7))   # a tower shield on the far arm
    s.line(6, 15, 6, 31, '#a8a8b4'); lit(s, 6, 21, EMB[1]); lit(s, 5, 21, EMB[2]); lit(s, 7, 21, EMB[2]); lit(s, 6, 20, EMB[2]); lit(s, 6, 22, EMB[2])
    poly(s, [(23, 13), (26, 13), (28.6, 20.6), (26.6, 22)], DMK); blob(s, 28, 22, 1.8, 1.6, IRN)
    limb(s, 28, 39, 28, 21, .6, WD, 1)                                                                        # a war hammer, head down
    poly(s, [(25, 34), (32, 34), (32, 39), (25, 39)], IRN); s.line(25, 36, 32, 36, IRN[3]); s.p(33, 36, IRN[2])
    reg('sentinel', s, 17, BYY)
def warden2():
    s = S(BW, BH)
    poly(s, [(7, 12), (11, 11), (11, 34), (5, 37.4), (4, 30)], CRM, 2); hem(s, 4, 11, 36, CRM)               # a tattered crimson cape
    limb(s, 12.5, 25, 11.5, 30, .8, BNO, 1); limb(s, 11.5, 31, 12, 37, .7, BNO, 1); dots(s, [(10, 38), (11, 38), (12, 38)], BNO[2])
    for y in range(11, 24): s.p(15, y, BN[1] if y % 2 else BN[2])
    s.line(9, 12, 21, 12, BN[1]); blob(s, 9, 12.5, 1.8, 1.4, BN); blob(s, 21, 12.5, 1.8, 1.4, BN)
    for (y, x0, x1) in ((14, 10, 20), (16, 10, 20), (18, 11, 19), (20, 12, 18)):
        for x in range(x0, x1 + 1):
            if x in (15, 16): continue
            rel = (x - x0)/(x1 - x0); s.p(x, y, BN[0] if rel < .3 else BN[1] if rel < .7 else BN[2])
        s.p(x0, y + 1, BN[2]); s.p(x1, y + 1, BN[3])
    band(s, [(11, 22), (12, 22), (13, 22), (17, 22), (18, 22), (19, 22), (11, 23), (12, 23), (18, 23), (19, 23), (15, 22), (16, 23), (14, 22), (16, 22)], BN)
    poly(s, [(10, 23), (20, 23), (21, 30), (15, 28), (9, 30)], RST, 1)                                         # a rusted mail skirt
    limb(s, 17.5, 25, 18.5, 30, .8, BN); limb(s, 18.5, 31, 17.5, 37, .7, BN); dots(s, [(17, 38), (18, 38), (19, 38), (20, 38)], BN[1])
    limb(s, 8, 13, 7, 18, .6, BNO, 1); limb(s, 7, 18, 8, 22, .55, BNO, 1)
    blob(s, 15.4, 6.6, 3.6, 3.4, BN); poly(s, [(16, 7), (19.6, 7.8), (19.2, 10.6), (16, 10.8)], BN, 0)       # the skull, a bone crown
    s.p(17, 7, DARK); s.p(18, 7, DARK); s.p(17, 8, DARK); lit(s, 18, 7, ICE_EYE); lit(s, 17, 8, '#5ab8f0')
    dots(s, [(16, 10), (17, 10), (18, 10), (19, 10)], BN[0]); s.line(15, 11, 19, 11, BN[2])
    for x in (12, 14, 16, 18): s.p(x, 3, BN[0]); s.p(x, 2, BN[1])
    s.line(12, 4, 18, 4, GLD[2])
    limb(s, 21, 13, 22, 18, .6, BN); limb(s, 22, 18, 22, 22, .55, BN)                                          # the near arm on the hilt
    limb(s, 23, 21, 23, 38, .7, STEEL, 1); s.line(23, 22, 23, 37, STEEL[1]); s.p(23, 39, STEEL[3])              # a greatsword, point down
    s.line(20, 21, 26, 21, GLD[2]); s.p(20, 21, GLD[1]); s.line(23, 17, 23, 20, LEATH[2]); blob(s, 23, 16.4, 1.1, 1.0, GLD)
    for (x, y) in ((23, 25), (23, 30)): lit(s, x, y, '#bfe6ff')
    reg('warden', s, BXX, BYY)
gravecaller2(); sentinel2(); warden2()

# ------------------------------------------------------------------ the bloom and the colossus, redrawn in the same light
def bloomlord2():
    s = S(GW2, GH2)
    for (a, b, k) in (((14, 34), (9, 43), 1), ((21, 34), (26, 43), 0), ((17.5, 35), (17, 43), 1)):          # root feet, splaying
        limb(s, a[0], a[1], b[0], b[1], 1.2, MYC, k)
        for dx in (-2, -1, 1, 2): s.p(int(b[0]) + dx, 43 - (abs(dx) == 2), MYC[2 + k])
    poly(s, [(13.5, 14), (21.5, 14), (23.5, 28), (22.5, 36), (12.5, 36), (11.5, 28)], MYC, 0, (.32, .68))    # the fibrous stalk
    for (x, y0) in ((14, 16), (17, 15), (20, 16)): s.line(x, y0, x - (1 if x < 17 else -1 if x > 17 else 0), 35, MYC[2])
    P = band(s, ellpts(17.5, 22, 9.4, 2.6), MYC, -1)                                                         # the ring-skirt, torn
    for x in range(8, 28, 2): s.p(x, 24, MYC[2]); s.p(x + 1, 25, MYC[3]) if x % 4 == 0 else None
    limb(s, 11, 19, 6, 30, .7, MYC, 1); limb(s, 6, 30, 4, 34, .5, MYC, 1); s.p(7, 34, MYC[2])                # thread arms
    limb(s, 24, 19, 29, 28, .7, MYC); limb(s, 29, 28, 31, 32, .5, MYC); s.p(28, 32, MYC[2])
    blob(s, 17.5, 15.5, 5.0, 2.6, MYC, 1)                                                                    # the face in the gills' shade
    for (x, y) in ((14, 14), (15, 14), (19, 14), (20, 14), (14, 15), (20, 15)): s.p(x, y, DARK)          # hollow sockets (eerier, iq-m5-353)
    lit(s, 15, 15, '#c8ec6a'); lit(s, 19, 15, '#c8ec6a'); s.line(16, 17, 18, 17, DARK); s.p(17, 18, DARK)   # a pin of light in each, a slack mouth
    for (x, y) in ((15, 22), (19, 26), (16, 30), (21, 19)): s.p(x, y, '#5a4a62')                         # mould on the stalk
    for (x0, y0) in ((13, 25), (21, 30), (15, 33)): s.p(x0, y0, CAPB[1]); s.p(x0 + 1, y0, CAPB[0]); s.p(x0 - 1, y0 + 1, CAPB[2])   # bracket fungi
    blob(s, 17.5, 8.4, 15.6, 7.6, CAPR, 0, lambda x, y: y <= 11)                                             # the great cap
    band(s, [(x, y) for y in (12, 13) for x in range(3 + (y - 12)*2, 33 - (y - 12)*2)], GILL, 1)             # the gills beneath
    for x in range(5, 31, 2): s.p(x, 13, GILL[3])
    for (x, y) in ((9, 5), (15, 3), (22, 4), (27, 7), (12, 8), (19, 7), (6, 9), (24, 9), (30, 10)): s.p(x, y, '#fff4e8' if y < 7 else '#ecd8cc'); s.p(x + 1, y, '#e0c8bc')
    for (x, y) in ((22, 27), (14, 30), (19, 32), (12, 26), (16, 21), (2, 20), (33, 17), (31, 37), (4, 38), (34, 26)): lit(s, x, y, '#d4f47a')   # drifting spores
    reg('mg_fungal_bloom', s, GX2, GY2)
def colossus2():
    s = S(GW2, GH2); G = STN
    for (x0, k) in ((10, 1), (20, 0)):                                                                        # pillar legs
        poly(s, [(x0, 32), (x0 + 6.4, 32), (x0 + 6.8, 42), (x0 - .4, 42)], G, k); band(s, [(x, 43) for x in range(x0 - 1, x0 + 8)], G, k + 1)
        s.line(x0, 37, x0 + 6, 37, G[3]); s.p(x0 + 2, 36, G[0])
    poly(s, [(11, 28), (26, 28), (26, 33), (11, 33)], G, 1)                                                   # the hips
    poly(s, [(5, 12.5), (31, 12.5), (27, 30.5), (10, 30.5)], G, 0, (.3, .66))                                 # a vast chest of fitted stones
    for y in (18, 24): s.line(8 + (y - 18)//3, y, 28 - (y - 18)//3, y, G[2])
    s.line(18, 13, 18, 17, G[2]); s.line(13, 25, 13, 29, G[3]); s.line(23, 25, 23, 29, G[3]); s.line(15, 19, 15, 23, G[2]); s.line(22, 19, 22, 23, G[3])
    for (x, y, c) in ((18, 21, EMB[0]), (17, 21, EMB[1]), (19, 21, EMB[1]), (18, 20, EMB[1]), (18, 22, EMB[2])): lit(s, x, y, c)   # the rune heart
    for (x0, y0, x1, y1) in ((16, 20, 14, 18), (20, 22, 23, 25), (17, 22, 16, 26), (19, 20, 21, 17)):
        s.line(x0, y0, x1, y1, EMB[2]); [s.no.add((x, y)) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1) if s.get(x, y) == EMB[2]]
    blob(s, 7, 15, 5.0, 4.0, G, 1); blob(s, 29, 15, 5.0, 4.0, G)                                             # boulder shoulders, mossed
    for x in range(3, 12): s.p(x, 11 + (x % 3 == 0), MSS[x % 2])
    for x in range(25, 33): s.p(x, 11 + (x % 3 == 1), MSS[x % 2])
    s.p(6, 10, MSS[0]); s.p(28, 10, MSS[0])
    poly(s, [(3, 18), (9, 18), (9, 30), (3, 30)], G, 1); blob(s, 5.8, 33.6, 4.0, 3.4, G, 1)                  # arms, fists to the ground
    poly(s, [(27, 18), (33, 18), (33, 30), (27, 30)], G); blob(s, 30.2, 33.6, 4.0, 3.4, G)
    for (x, y) in ((4, 33), (8, 33), (28, 33), (32, 33)): s.p(x, y, G[3])
    poly(s, [(14, 5.5), (22.5, 5.5), (23, 13.5), (13.5, 13.5)], G)                                           # the head, small for its bulk
    s.line(14, 8, 22, 8, G[3]); s.line(14, 7, 22, 7, G[0])
    s.p(16, 9, DARK); s.p(20, 9, DARK); lit(s, 17, 9, EMB[1]); lit(s, 21, 9, EMB[1]); s.line(16, 11, 21, 11, G[3])
    reg('mg_construct_colossus', s, GX2, GY2)
bloomlord2(); colossus2()
