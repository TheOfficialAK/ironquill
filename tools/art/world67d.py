# The newer monster families made to look good (iq-m5-067d; the user, 1 Nov: "update the monsters accordingly so they look
# good"). Exec'd last by sprites.py, after world67.py: the weak looks are redrawn on the same canvases under the same
# names (so nothing in the atlas moves), and each family gains a great form for its masters, drawn at its own size
# (pixel-world-design, 03 section 11: bespoke, never a scaled regular monster), appended at the end.
#   constructs  a broad stone golem, heavy-shouldered, its fists low, a rune heart glowing through cracks; heads sunk in
#               its shoulders (stone, a riveted iron visor, a rune-cut brow); shards of stone round a glowing core
#   fungal      a fibrous stalk body with a ring-skirt, root feet and threads for arms, glowing spore spots; puffballs
#               drifting in a haze of spores
#   the drowned a bloated head that reads apart from the weed-hung one
#   the fey     a slender figure in a mantle of leaves on bark legs, a vine belt with a glowing bloom; pointed ears
# Ramps hue-shifted (warm lights, cool darks), coloured outlines from S.img, glows outside the ramps (S.no).
import math

def pg(s, pts):
    """a filled polygon (no offset): the cells whose centres lie inside"""
    out = []; n = len(pts)
    for y in range(s.h):
        for x in range(s.w):
            px, py = x + .5, y + .5; inside = False; j = n - 1
            for i in range(n):
                xi, yi = pts[i]; xj, yj = pts[j]
                if ((yi > py) != (yj > py)) and (px < (xj - xi)*(py - yi)/(yj - yi + 1e-9) + xi): inside = not inside
                j = i
            if inside: out.append((x, y))
    return out
def fill(s, pts, ramp, li=0, mid=1, dk=2):
    for (x, y) in pts: s.p(x, y, ramp[mid])
    s.shade(pts, ramp, li, mid, dk); return pts
def glow(s, x, y, c):
    s.p(x, y, c); s.no.add((int(x), int(y)))
def thick(s, x0, y0, x1, y1, c, c2=None):
    s.line(x0, y0, x1, y1, c); s.line(x0 + 1, y0, x1 + 1, y1, c2 or c)

GST = ['#dcd2bc', '#aaa294', '#78747c', '#4c4a5e']          # golem stone: warm light, cool dark
GIR = ['#cfd6de', '#8f99a8', '#5c6274', '#383c50']          # golem iron
MOSS = ['#9ab85a', '#6a8a42', '#46663a']
RUNE_O, RUNE_C = ('#fff0b0', '#ffb04a', '#ff7a2a'), ('#e8fcff', '#7ae0ff', '#3aa8e0')

# ------------------------------------------------------------------ constructs
def golem_body2():
    s = S(CW, CH)
    for (x0, k) in ((7, 2), (13, 1)):                                          # pillar legs, the far one in shade
        fill(s, [(x, y) for x in range(x0, x0 + 4) for y in range(20, 24)], GST, 0, k, 3)
        s.rect(x0 - 1, 24, 6, 1, GST[3]); s.p(x0, 24, GST[2])
    fill(s, [(x, y) for x in range(8, 17) for y in range(18, 21)], GST, 1, 2, 3)                 # the hips
    t = fill(s, pg(s, [(5, 11.5), (19.5, 11.5), (17, 19.5), (7.5, 19.5)]), GST)                  # a broad chest
    s.line(8, 15, 16, 15, GST[2]); s.line(12, 12, 12, 14, GST[2]); s.line(9, 18, 15, 18, GST[3])  # the joins of its stones
    glow(s, 12, 16, RUNE_O[0]); glow(s, 11, 16, RUNE_O[1]); glow(s, 13, 17, RUNE_O[2]); glow(s, 12, 17, RUNE_O[1]); glow(s, 14, 18, RUNE_O[2])   # the heart-rune
    for (cx, cy) in ((5.5, 13.5), (18.5, 13.5)): fill(s, s.ell(cx, cy, 3.0, 2.6, GST[1]), GST)    # boulder shoulders
    for (x, y) in ((4, 11), (5, 11), (6, 11), (17, 11), (18, 11)): s.p(x, y, MOSS[1])
    s.p(5, 10, MOSS[0]); s.p(18, 10, MOSS[0])
    fill(s, [(x, y) for x in range(3, 6) for y in range(15, 20)], GST, 1, 2, 3)                  # the far arm, hanging
    fill(s, s.ell(4.0, 20.6, 2.2, 1.8, GST[2]), GST, 1, 2, 3)                                    # its fist, near the ground
    fill(s, [(x, y) for x in range(17, 20) for y in range(14, 17)], GST)                         # the near arm out to the hand
    fill(s, s.ell(18.6, 17.2, 2.0, 1.7, GST[1]), GST)
    return s
def golem_head2(kind):
    s = S(CW, CH); R = GIR if kind == 'iron' else GST
    hd = fill(s, pg(s, [(9, 6.5), (15.5, 6.5), (16, 12.5), (8.5, 12.5)]), R)                     # a block sunk between the shoulders
    s.line(9, 8, 15, 8, R[3]); s.line(9, 7, 15, 7, R[0])                                         # its heavy brow
    if kind == 'iron':
        s.rect(9, 9, 7, 1, '#1c1a26'); glow(s, 11, 9, '#ff6a3a'); glow(s, 14, 9, '#ff6a3a')       # a visor slit, red within
        for (x, y) in ((9, 11), (15, 11), (12, 6)): s.p(x, y, R[0])                              # rivets and a crest
        s.p(12, 5, R[1]); s.p(12, 4, R[2])
    else:
        c = RUNE_C if kind == 'rune' else RUNE_O
        s.rect(10, 9, 2, 1, '#1c1a20'); s.rect(13, 9, 2, 1, '#1c1a20'); glow(s, 10, 9, c[1]); glow(s, 14, 9, c[1])
        s.line(14, 10, 15, 12, R[3]); s.p(10, 11, R[2])                                           # a crack down the jaw
        if kind == 'rune':
            for (x, y) in ((12, 6), (11, 7), (13, 7), (12, 8)): glow(s, x, y, c[1])
            glow(s, 12, 7, c[0])
        else: s.p(9, 6, MOSS[1]); s.p(10, 6, MOSS[0])
    return s
reg('mb_construct_golem', golem_body2(), FX, FY)
for k in ('stone', 'iron', 'rune'): reg('mh_construct_' + k, golem_head2(k), FX, FY)
def shards2():
    w, h = 30, 20; s = S(w, h)
    for (x, y) in ((15, 10), (14, 11), (16, 11), (15, 12), (15, 9)): glow(s, x, y, RUNE_C[2])   # the core that holds them
    glow(s, 15, 10, RUNE_C[0]); glow(s, 15, 11, RUNE_C[1])
    for (pts, k) in (([(5, 12), (9, 10), (11, 14), (7, 16)], 0), ([(19, 7), (23, 5), (25, 9), (21, 11)], 1), ([(12, 3), (16, 1), (17, 5), (13, 6)], 2),
                     ([(18, 14), (21, 13), (22, 16), (19, 17)], 3), ([(9, 4), (10, 3), (11, 5)], 4)):
        fill(s, pg(s, pts), GST)
        c = pts[0]; glow(s, c[0] + 2, c[1], RUNE_C[1])
    reg('ms_construct_shards', s, 15, h - 3)
shards2()

# ------------------------------------------------------------------ fungal growths
MYC = ['#f6ecd2', '#d6c4a0', '#a29080', '#6a5c6c']           # the stalk: cream to a cool lilac shadow
SPORE = '#d4f47a'
def myco_body2():
    s = S(CW, CH)
    for (a, b, c) in (((10, 20), (8, 23), (6, 24)), ((14, 20), (15, 23), (17, 24))):           # root feet, splayed
        thick(s, a[0], a[1], b[0], b[1], MYC[2], MYC[3]); s.line(b[0], b[1], c[0], c[1], MYC[3]); s.p(b[0] - 1 if c[0] < b[0] else b[0] + 2, b[1] + 1, MYC[3])
    st = fill(s, pg(s, [(9, 12), (15.5, 12), (16.5, 20.5), (8, 20.5)]), MYC)                      # the stalk
    for y in range(13, 20):                                                                       # its fibres
        if y % 2: s.p(10, y, MYC[2]); s.p(14, y + (y % 3 == 0), MYC[2])
    fill(s, s.ell(12.3, 14.6, 5.6, 1.5, MYC[0]), MYC, 0, 0, 2)                                    # the ring-skirt
    s.line(7, 15, 17, 15, MYC[2])
    s.line(8, 15, 5, 20, MYC[1]); s.p(4, 21, MYC[2]); s.p(5, 21, MYC[2]); s.p(6, 21, MYC[2])     # thread arms with tendrils
    s.line(16, 15, 18, 16, MYC[1]); s.p(19, 17, MYC[2])
    for (x, y) in ((11, 17), (13, 19), (10, 19), (14, 17)): glow(s, x, y, SPORE)                  # glowing spore spots
    s.p(7, 24, '#c84a3a'); s.p(18, 24, '#c84a3a')                                                 # tiny caps at its feet
    return s
reg('mb_fungal_myco', myco_body2(), FX, FY)
PUFF = ['#f2e0c4', '#c8a68a', '#8e7270', '#5a4658']
def spores2():
    w, h = 30, 20; s = S(w, h)
    for (x, y, r) in ((8, 14, 2.8), (17, 15, 2.4), (23, 10, 2.6), (13, 7, 2.2)):
        fill(s, s.ell(x, y, r, r*.9, PUFF[1]), PUFF); s.p(int(x) - 1, int(y - r*.5), '#fff8ea')
        s.p(int(x), int(y + r*.6), PUFF[3]); s.p(int(x) + 1, int(y - 1), PUFF[2])                # a pore
    for (x, y) in ((4, 10), (11, 3), (20, 5), (27, 14), (12, 17), (5, 6), (24, 3)): glow(s, x, y, SPORE)
    reg('ms_fungal_spores', s, 15, h - 3)
spores2()

# ------------------------------------------------------------------ the drowned: a bloated head apart from the weed-hung one
BLOAT = ['#dceade', '#a8c4b6', '#76948c', '#4a6268']
def drowned_bloat2():
    s = S(CW, CH)
    fill(s, s.ell(12.3, 8.6, 6.4, 5.0, BLOAT[1]), BLOAT)                                          # swollen with the sea
    for (x, y) in ((10, 8), (14, 8)): s.p(x, y, '#f0faf6'); s.p(x + 1, y, '#c8dcd6')               # milky eyes
    s.rect(11, 11, 3, 1, '#2a3a3a'); s.p(12, 12, '#3a4a48')                                       # a slack mouth
    for (x, y) in ((7, 9), (17, 10), (9, 12)): s.p(x, y, BLOAT[0])                                 # blisters
    for x in (8, 11, 15):                                                                          # a few weed strands
        for d in range(3): s.p(x + (d % 2), 3 + d, '#3e6a32' if d % 2 else '#5a8a42')
    return s
reg('mh_drowned_bloat', drowned_bloat2(), FX, FY)

# ------------------------------------------------------------------ the fey
LEAF = ['#dcee8c', '#8cbc5a', '#4e8a4a', '#2c5440']
BARK = ['#b49276', '#806452', '#56444e', '#342a38']
def fey_body2():
    s = S(CW, CH)
    for (x0, k) in ((10, 2), (13, 1)):                                                           # slender bark legs
        fill(s, [(x, y) for x in range(x0, x0 + 2) for y in range(20, 24)], BARK, 0, k, 3)
        s.p(x0, 24, BARK[3]); s.p(x0 + 1, 24, BARK[3]); s.p(x0 + 2, 24, BARK[2])                   # pointed feet
    m = fill(s, pg(s, [(8, 12), (16, 12), (17.5, 17), (16, 21.5), (8.5, 22.5), (6.5, 17)]), LEAF)  # the mantle of leaves
    for x in range(8, 17, 2): s.p(x, 22 - (x % 4 == 0), LEAF[3])                                  # its serrated hem
    s.line(8, 16, 11, 21, LEAF[2]); s.line(15, 15, 14, 21, LEAF[2])                               # veins
    fill(s, [(x, y) for x in range(11, 14) for y in range(13, 19)], BARK, 0, 1, 2)                # the bark of its breast
    s.line(9, 18, 15, 18, '#4a7a32'); glow(s, 12, 18, '#ffd8f4'); glow(s, 13, 18, '#ff9ad8')       # a vine belt with a bloom
    s.line(8, 14, 6, 20, BARK[1]); s.p(5, 21, BARK[2]); s.p(6, 21, BARK[2])                       # long thin arms
    s.line(16, 14, 18, 16, BARK[1])
    return s
reg('mb_fey_body', fey_body2(), FX, FY)
def _ears(name):
    im, ax, ay = SPR[name]; px = im.load()
    for (x, y, c) in ((6, 8, (216, 212, 188, 255)), (5, 7, (240, 236, 220, 255)), (4, 6, (168, 164, 140, 255)), (18, 8, (168, 164, 140, 255)), (19, 7, (216, 212, 188, 255)), (20, 6, (122, 120, 96, 255))):
        if px[x, y][3] == 0: px[x, y] = c
for k in ('antler', 'leaf', 'mask'): _ears('mh_fey_' + k)

# ------------------------------------------------------------------ great forms for the masters (canvas 36 x 46, feet at 17, 44)
GW, GH, GX, GY = 36, 46, 17, 44
def colossus():
    s = S(GW, GH)
    for (x0, k) in ((11, 2), (20, 1)):
        fill(s, [(x, y) for x in range(x0, x0 + 6) for y in range(34, 43)], GST, 0, k, 3); s.rect(x0 - 1, 43, 8, 1, GST[3])
        s.line(x0, 38, x0 + 5, 38, GST[3])                                                         # a knee's join
    fill(s, [(x, y) for x in range(12, 26) for y in range(30, 35)], GST, 1, 2, 3)
    fill(s, pg(s, [(5, 13.5), (31, 13.5), (27, 31.5), (10, 31.5)]), GST)
    for y in (19, 25): s.line(9 + (y - 19)//3, y, 27 - (y - 19)//3, y, GST[2])
    s.line(18, 14, 18, 18, GST[2]); s.line(13, 26, 13, 30, GST[3]); s.line(23, 26, 23, 30, GST[3])
    for (x, y) in ((18, 22), (17, 22), (19, 22), (18, 21), (18, 23)): glow(s, x, y, RUNE_O[1])    # the rune heart
    glow(s, 18, 22, RUNE_O[0])
    for (x0, y0, x1, y1) in ((16, 21, 14, 19), (20, 23, 23, 26), (17, 23, 16, 27), (19, 21, 21, 18), (14, 19, 13, 16), (23, 26, 25, 27)):
        s.line(x0, y0, x1, y1, RUNE_O[2]); s.no.update(set((x, y) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1) if s.get(x, y) == RUNE_O[2]))
    for (cx, cy) in ((7, 16), (29, 16)): fill(s, s.ell(cx, cy, 5.2, 4.4, GST[1]), GST)
    for x in range(3, 12): s.p(x, 12 + (x % 3 == 0), MOSS[x % 2])
    for x in range(25, 33): s.p(x, 12 + (x % 3 == 1), MOSS[x % 2]);
    s.p(6, 11, MOSS[0]); s.p(28, 11, MOSS[0])
    fill(s, [(x, y) for x in range(3, 9) for y in range(19, 31)], GST, 1, 2, 3)                   # the arms, fists to the ground
    fill(s, s.ell(5.8, 34.5, 4.2, 3.6, GST[2]), GST, 1, 2, 3)
    fill(s, [(x, y) for x in range(28, 34) for y in range(19, 31)], GST)
    fill(s, s.ell(30.6, 34.5, 4.2, 3.6, GST[1]), GST)
    for (x, y) in ((4, 33), (8, 33), (29, 33), (33, 33)): s.p(x, y, GST[3])                        # knuckles
    fill(s, pg(s, [(14, 6.5), (22.5, 6.5), (23, 14.5), (13.5, 14.5)]), GST)                      # the head, small for its bulk
    s.line(14, 9, 22, 9, GST[3]); s.line(14, 8, 22, 8, GST[0])
    s.rect(15, 10, 2, 1, '#1c1a20'); s.rect(20, 10, 2, 1, '#1c1a20'); glow(s, 16, 10, RUNE_O[1]); glow(s, 20, 10, RUNE_O[1])
    s.line(21, 11, 22, 14, GST[3])
    return s
def bloomlord():
    s = S(GW, GH); CAP = ['#ff9a86', '#d84a3a', '#a02a2c', '#5e1424']
    for (a, b, c) in (((15, 36), (11, 41), (8, 43)), ((20, 36), (23, 41), (27, 43)), ((17, 37), (17, 42), (16, 43))):
        thick(s, a[0], a[1], b[0], b[1], MYC[2], MYC[3]); s.line(b[0], b[1], c[0], c[1], MYC[3])
    fill(s, pg(s, [(13.5, 15), (21.5, 15), (24.5, 36.5), (10.5, 36.5)]), MYC)
    for y in range(17, 36):
        if y % 2: s.p(14, y, MYC[2]); s.p(21, y + (y % 3 == 0), MYC[2])
    fill(s, s.ell(17.5, 22.5, 8.4, 2.0, MYC[0]), MYC, 0, 0, 2); s.line(9, 23, 26, 23, MYC[2])     # its ring-skirt
    thick(s, 11, 19, 5, 31, MYC[1], MYC[2]); s.line(5, 31, 3, 34, MYC[2]); s.line(5, 31, 6, 34, MYC[2])     # thread arms
    thick(s, 23, 19, 29, 28, MYC[1], MYC[2]); s.line(30, 28, 32, 31, MYC[2]); s.line(30, 28, 29, 32, MYC[2])
    fill(s, s.ell(17.5, 15.5, 5.2, 3.0, MYC[1]), MYC)                                             # the face under the cap
    glow(s, 15, 15, SPORE); glow(s, 20, 15, SPORE); s.rect(16, 17, 3, 1, MYC[3])
    cap = fill(s, s.ell(17.5, 8.0, 15.5, 7.6, CAP[1], lambda x, y: y <= 11), CAP)                # the great cap
    for x in range(3, 33): s.p(x, 12, CAP[3]);
    for x in range(5, 31, 2): s.p(x, 13, MYC[2])                                                 # the gills beneath
    for (x, y) in ((9, 5), (15, 3), (22, 4), (27, 7), (12, 8), (19, 7), (6, 9), (24, 9)): s.p(x, y, '#fff2e0'); s.p(x + 1, y, '#f6dccc')
    for (x, y) in ((22, 26), (14, 29), (19, 32), (12, 25), (16, 20)): glow(s, x, y, SPORE)
    for (x, y) in ((2, 20), (33, 17), (31, 36), (4, 38), (34, 26)): glow(s, x, y, SPORE)
    return s
SEA = ['#a8c8b8', '#729a8c', '#4a6e66', '#2e4a4a']; COAT = ['#6a7894', '#46526e', '#2e3650', '#1c2034']; BRASS = ['#f8d878', '#c89a4a', '#8a6630', '#583e1c']
def captain():
    s = S(GW, GH)
    for (x0, k) in ((12, 2), (19, 1)):
        fill(s, [(x, y) for x in range(x0, x0 + 5) for y in range(33, 43)], SEA, 0, k, 3); s.rect(x0 - 1, 43, 7, 1, '#2a2620')
    fill(s, pg(s, [(9, 15), (27, 15), (29, 38), (7, 38)]), COAT)                                  # the drowned coat
    for x in range(8, 29, 2): s.p(x, 38 - (x % 4 == 0), COAT[3])
    fill(s, [(x, y) for x in range(15, 21) for y in range(16, 30)], SEA, 0, 1, 2)                 # the bared chest
    for y in range(17, 29, 3): s.p(14, y, BRASS[1]); s.p(21, y, BRASS[1])                        # brass buttons
    for (x, y) in ((11, 22), (25, 27), (17, 24), (10, 31)): s.p(x, y, '#e8e4d8')                 # barnacles
    for x in (11, 16, 22, 26):
        for d in range(8): s.p(x + (d % 2), 20 + d*2, '#3e6a32' if d % 2 else '#5a8a42')        # weed down it
    fill(s, [(x, y) for x in range(4, 9) for y in range(16, 32)], COAT, 1, 2, 3); fill(s, s.ell(6, 33, 2.4, 2, SEA[2]), SEA, 1, 2, 3)
    fill(s, [(x, y) for x in range(27, 32) for y in range(16, 26)], COAT); fill(s, s.ell(29.5, 26.5, 2.4, 2, SEA[1]), SEA)
    for y in range(18, 42): s.p(31, y, '#4c5058'); s.p(32, y, '#6a707a')                          # the anchor he drags
    for x in range(27, 36): s.p(x, 20, '#6a707a')
    for (x, y) in ((27, 40), (28, 41), (29, 42), (33, 42), (34, 41), (35, 40), (30, 43), (31, 43), (32, 43)): s.p(x, y, '#4c5058')
    fill(s, s.ell(18, 10, 5.4, 5.2, SEA[1]), SEA)                                                 # the head
    glow(s, 16, 10, '#7af0d8'); glow(s, 20, 10, '#7af0d8')
    for x in range(14, 23): s.p(x, 14 + (x % 2), '#3e6a32'); s.p(x, 15 + (x % 3 == 0), '#2e5a28')  # a weed beard
    fill(s, pg(s, [(9, 6), (27, 6), (24, 3), (18, 1.5), (12, 3)]), COAT); s.line(10, 6, 26, 6, BRASS[2])   # the tricorne
    return s
LEAFD = ['#b4cc6e', '#6e9a4a', '#40704a', '#26443e']        # the lord's mantle: deeper, so it does not glare
def feylord():
    s = S(GW, GH); AN = '#ece0c4'; LEAF = LEAFD
    for (x0, k) in ((15, 2), (19, 1)):
        fill(s, [(x, y) for x in range(x0, x0 + 2) for y in range(34, 43)], BARK, 0, k, 3); s.p(x0 + 2, 43, BARK[3]); s.p(x0, 43, BARK[3]); s.p(x0 + 1, 43, BARK[3])
    cl = fill(s, pg(s, [(11, 15), (24, 15), (28, 30), (27, 43), (8, 43), (7, 30)]), LEAF)       # a cloak of leaves to the ground
    for (x, y) in cl:                                                                             # leaf by leaf: the ramp nudged a step
        if s.get(x, y) == LEAF[1] and (x*7 + y*13) % 9 in (0, 4): s.p(x, y, LEAF[0] if (x + y) % 2 else LEAF[2])
        if s.get(x, y) == LEAF[1] and x > 20 and (x*3 + y) % 4 == 0: s.p(x, y, LEAF[2])
    for x in range(8, 28, 2): s.p(x, 43 - (x % 4 == 0), LEAF[3])
    for (a, b) in (((10, 22), (9, 40)), ((14, 18), (12, 41)), ((24, 22), (25, 40))): s.line(a[0], a[1], b[0], b[1], LEAF[2])
    fill(s, [(x, y) for x in range(15, 21) for y in range(16, 34)], BARK, 0, 1, 2)
    s.line(13, 27, 22, 27, '#4a7a32'); glow(s, 17, 27, '#ffd8f4'); glow(s, 18, 27, '#ff9ad8')
    for y in range(4, 42): s.p(29, y, BARK[1] if y % 3 else BARK[2])                            # the staff of light
    for (x, y, c) in ((29, 3, '#ffffff'), (28, 3, '#c8f4ff'), (30, 3, '#c8f4ff'), (29, 2, '#c8f4ff'), (29, 4, '#8ae0ff'), (28, 2, '#4ab0e8'), (30, 4, '#4ab0e8')): glow(s, x, y, c)
    thick(s, 23, 18, 28, 22, BARK[1], BARK[2])
    thick(s, 12, 18, 9, 28, BARK[1], BARK[2])
    fill(s, s.ell(17.5, 10.5, 3.6, 4.6, '#d8d4bc'), ['#f6f2e2', '#d8d4bc', '#a8a48c', '#7a7860'])  # the long pale face
    glow(s, 16, 10, '#3ad8c8'); glow(s, 19, 10, '#3ad8c8'); s.p(17, 13, '#a8a48c')
    s.p(13, 10, '#d8d4bc'); s.p(12, 9, '#a8a48c'); s.p(22, 10, '#d8d4bc'); s.p(23, 9, '#a8a48c')   # pointed ears
    for d in (-1, 1):                                                                             # great antlers: a beam sweeping out and up, three tines
        bx = 17 if d < 0 else 18
        beam = [(1, 0), (2, -1), (3, -2), (4, -2), (5, -3), (6, -4), (7, -5), (8, -6), (8, -7), (9, -8)]
        for (dx, dy) in beam: s.p(bx + d*dx, 6 + dy, AN); s.p(bx + d*dx, 7 + dy, '#b8a888')
        for (tx, ty, n) in ((3, -2, 3), (6, -4, 3), (8, -7, 2)):
            for k in range(1, n + 1): s.p(bx + d*(tx - (k > 2)), 6 + ty - k, AN)
    for (x, y) in ((4, 14), (32, 30), (6, 34)): glow(s, x, y, '#c8f4ff')
    return s
DEM = ['#f08a6e', '#c04a3a', '#822a26', '#4c1618']; WING = ['#8a3a3e', '#5e2030', '#3e1424', '#260c18']
def demonlord():
    s = S(GW, GH)
    for (pts, k) in (([(13, 16), (1, 6), (2, 12), (0, 20), (4, 24), (12, 24)], 2), ([(23, 16), (35, 6), (34, 12), (36, 20), (32, 24), (24, 24)], 1)):
        fill(s, pg(s, pts), WING, 0, k, 3)                                                       # bat wings spread behind
        s.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], WING[3]); s.line(pts[0][0], pts[0][1], pts[3][0], pts[3][1], WING[3])
    for (x0, k) in ((12, 2), (20, 1)):                                                           # cloven legs
        fill(s, pg(s, [(x0, 32), (x0 + 5, 32), (x0 + 4, 38), (x0 + 5, 42), (x0, 42), (x0 + 1, 38)]), DEM, 0, k, 3)
        s.rect(x0 - 1, 43, 3, 1, '#2a1010'); s.rect(x0 + 3, 43, 3, 1, '#2a1010')
    fill(s, pg(s, [(9, 14), (27, 14), (25, 30), (11, 30)]), DEM)
    s.rect(11, 29, 15, 4, '#3a1c1a'); s.line(11, 29, 25, 29, '#6a3a2a')                         # a loincloth of hide
    for (x0, y0, x1, y1) in ((15, 17, 18, 22), (18, 22, 16, 27), (21, 18, 22, 24)):
        s.line(x0, y0, x1, y1, '#ffb04a'); s.no.update({(x, y) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1) if s.get(x, y) == '#ffb04a'})
    s.line(13, 19, 23, 19, DEM[2])
    fill(s, pg(s, [(4, 16), (10, 15), (9, 29), (5, 30)]), DEM, 1, 2, 3); fill(s, s.ell(6.5, 31, 2.6, 2.2, DEM[2]), DEM, 1, 2, 3)
    fill(s, pg(s, [(26, 15), (32, 16), (32, 25), (28, 25)]), DEM); fill(s, s.ell(30, 26.5, 2.6, 2.2, DEM[1]), DEM)
    for k in range(16): s.p(31 + (k > 12), 28 + k, '#5a5a66' if k % 2 else '#7a7a86')              # a great cleaver
    fill(s, pg(s, [(30, 37), (35, 35), (35, 44), (31, 44)]), ['#dce0e8', '#9aa0ac', '#6a7080', '#40444e'])
    fill(s, s.ell(18, 10, 5.2, 4.6, DEM[1]), DEM)
    glow(s, 16, 10, '#ffe060'); glow(s, 20, 10, '#ffe060'); s.rect(16, 13, 5, 1, '#2a0e0a'); s.p(17, 13, '#fff4e0'); s.p(19, 13, '#fff4e0')
    for d in (-1, 1):                                                                             # horns sweeping up
        for k in range(9): s.p(int(18 + d*(4 + k*.7)), int(8 - k*.9), '#2a2024' if k < 5 else '#7a6a5a'); s.p(int(18 + d*(4 + k*.7)) + d, int(8 - k*.9) + 1, '#3a2c2c')
    for x in range(14, 23):                                                                       # a crown of fire between them
        for d in range(1 + (x*5) % 4): glow(s, x, 5 - d, '#ffe060' if d == 0 else '#ff8a2a' if d < 3 else '#c8401a')
    return s
reg('mg_construct_colossus', colossus(), GX, GY)
reg('mg_fungal_bloom', bloomlord(), GX, GY)
reg('mg_drowned_captain', captain(), GX, GY)
reg('mg_fey_lord', feylord(), GX, GY)
reg('mg_demon_lord', demonlord(), GX, GY)
