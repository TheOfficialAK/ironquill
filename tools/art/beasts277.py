# The great beasts (iq-m5-277, M6.2; the M6 design's choice 9: "each tier has its own monster-builder forms, skills and
# size, never a scaled-up dungeon monster"). Exec'd last by sprites.py, so every older sprite keeps its place in the atlas
# and only these are appended. In scope from monsters80.py and bestiary81.py: S, reg, limb, poly, blob, lit, dots, band,
# segpts, the ramps (HRN, GLD, BN, IRN, EMB...), DARK.
# The World Builder's language (.claude/skills/pixel-world-design): side-on facing right (the rig's beasts on their gaits
# stay side-on, as decided in iq-m5-209: a beast walking away is seen from the side), one sun from the upper left, every
# mass banded (its left lit, its right in shade, its top edge catching the light, its underside darker), hue-shifted ramps
# lightest first (warm lights, cool darks, never black), the far legs and far wing in shade, emissives (eyes, embers, the
# dragon's throat) outside the ramps and never outlined. Each kind drawn at its own size on its own canvas:
#   lesser  64 x 50, feet at 31,48 (the great beasts' canvas): the Thornback, Greymaw ('mgq_wb_*'); the Mirecoil, a serpent,
#           on the crawlers' gait at 72 x 34, feet at 36,32 ('mgc_wb_mirecoil');
#   elder   80 x 60, feet at 39,58: the Rimehorn, the Fell Gryphon, the Wealdfather, the Cinder Behemoth;
#   great   104 x 72, feet at 51,69: Ashgrave the Old Flame, the dragon.

TBK = ['#a08470', '#76604e', '#504036', '#322826']          # the Thornback's hide, dark and bristled
QLL = ['#f0e2c8', '#c4ac8a', '#8c7660', '#56463e']          # its quills, banded pale
GRY = ['#c4c4c0', '#8e9294', '#62666e', '#3c3e4a']          # Greymaw's ash-grey coat
GRYD = ['#8e9294', '#62666e', '#42444e', '#2a2a34']         # his darker back and saddle
MIRE = ['#8aa86a', '#5a7a4c', '#3a5440', '#22322c']         # the Mirecoil's green-black scales
MBEL = ['#e0d8a8', '#b0a87c', '#7c7860', '#4c4c44']         # its pale belly plates
MFIN = ['#c8784a', '#94503a', '#62362e', '#3c2224']         # its crest of fins
RIM = ['#ccb8a0', '#9a8470', '#6c5a52', '#443a3c']          # the Rimehorn's shaggy coat
RIMW = ['#f4f6f8', '#c8d6e2', '#94a8bc', '#5e728c']         # rime on it, and its tusks' frost
GRF = ['#e6c88a', '#b89458', '#866838', '#54402a']          # the gryphon's tawny lion hide
GRFW = ['#f2ece0', '#c6bcae', '#8e8478', '#5a5250']         # its eagle's head and wing feathers
GRFB = ['#9a7a5a', '#6e5440', '#4a3830', '#2e2424']         # its brown flight feathers
WLD = ['#a68e6c', '#7a644c', '#544438', '#36302a']          # the Wealdfather's hide
WBRK = ['#9c8466', '#6e5a46', '#4a3c34', '#2e2826']         # its bark
WLF = ['#9cc860', '#679a40', '#40703a', '#264a32']          # its leaves and moss
BHM = ['#7a6a66', '#544846', '#3a3234', '#241e22']          # the Behemoth's ash crust
BHH = ['#c4b2a0', '#968272', '#6a5a52', '#423838']          # its horns, pale with ash
DRG = ['#c45a46', '#8e3434', '#5e2230', '#381626']          # the dragon's red-black scales
DRGB = ['#e8b880', '#b8845a', '#80583e', '#4c3430']         # its belly plates
DRGW = ['#9a4440', '#6e2c32', '#4a1e2a', '#2c1420']         # its wing membranes
DRGH = ['#e6dcc8', '#b4a48c', '#7e6e60', '#4c4248']         # its horns and claws

def hoof(s, x, y, c, w=3):
    for k in range(w): s.p(x - 1 + k, y, c)

# ------------------------------------------------------------------ lesser
def thornback():
    s = S(64, 50); R = TBK
    legs = [((40, 33), (41, 40), (41, 47), 2.6, 1), ((18, 32), (16, 40), (17, 47), 2.8, 1), ((44, 33), (46, 40), (45, 47), 2.8, 0), ((22, 32), (21, 40), (22, 47), 3, 0)]
    for far in (1, 0):
        for (hip, knee, foot, r, f) in legs:
            if f == far: limb(s, hip[0], hip[1], knee[0], knee[1], r*1.2, R, far); limb(s, knee[0], knee[1], foot[0], foot[1], r*.85, R, far); hoof(s, foot[0], foot[1], '#2a2024')
        if far:
            poly(s, [(10, 26), (16, 18), (28, 14), (40, 15), (48, 20), (50, 30), (44, 36), (30, 37), (16, 36), (9, 31)], R, 0, (.25, .62))      # the barrel of a body, high at the shoulder
    poly(s, [(44, 20), (52, 19), (58, 25), (62, 31), (61, 35), (55, 36), (49, 35), (45, 30)], R, 0, (.4, .8))                    # the long head held low
    for (pts, k) in (([(54, 33), (59, 28), (62, 22), (61, 29), (57, 35)], 0), ([(52, 34), (55, 30), (57, 26), (57, 31), (54, 36)], 1)):   # two great tusks
        poly(s, pts, HRN, k)
    s.p(53, 25, DARK); lit(s, 54, 25, '#ff7a4a'); s.p(61, 33, DARK); s.p(60, 34, '#c8907c')
    poly(s, [(48, 20), (50, 15), (52, 20)], R, 1)                                                                              # the ear
    for i, x in enumerate(range(13, 47, 3)):                                                                                   # the ridge of quills, longest at the shoulder
        ln = 7 + (5 if 22 < x < 40 else 2) + (i % 2)*2
        for k in range(ln): s.p(x - k*.55, 17 - k*.9 + (abs(x - 30)*.12), QLL[0] if k > ln - 3 else QLL[1] if k % 2 else QLL[2])
    for (x0, y0, x1, y1) in ((20, 24, 24, 29), (32, 22, 35, 27)): s.line(x0, y0, x1, y1, '#8a5050')                              # old scars
    s.line(10, 26, 6, 29, R[2]); s.p(5, 30, R[3])                                                                              # the tail
    for x in range(14, 46, 4): s.p(x, 35, R[3])
    reg('mgq_wb_thornback', s, 31, 48)
def greymaw():
    s = S(64, 50); R = GRY
    for far in (1, 0):
        for (hip, knee, foot, r, f) in (((42, 30), (45, 38), (44, 47), 2, 1), ((17, 28), (13, 37), (15, 47), 2.2, 1), ((46, 30), (49, 38), (48, 47), 2.2, 0), ((21, 28), (18, 37), (20, 47), 2.4, 0)):
            if f == far: limb(s, hip[0], hip[1], knee[0], knee[1], r*1.25, R, far); limb(s, knee[0], knee[1], foot[0], foot[1], r*.8, R, far); s.p(foot[0] + 1, foot[1], R[3]); s.p(foot[0] + 2, foot[1], R[3])
        if far:
            for (x0, y0, x1, y1, r) in ((14, 23, 8, 27, 2.4), (8, 27, 4, 33, 2.1), (4, 33, 3, 38, 1.5)): limb(s, x0, y0, x1, y1, r, R, 1)      # the brush of a tail, swept low
            poly(s, [(12, 22), (20, 18), (36, 17), (46, 19), (49, 27), (45, 32), (32, 31), (20, 31), (11, 28)], R, 0, (.25, .6))
    poly(s, [(20, 18), (34, 16), (44, 18), (36, 22), (24, 22)], GRYD, 0)                                                     # the dark saddle along his back
    poly(s, [(42, 19), (47, 15), (53, 15), (56, 18), (63, 21), (63, 24), (56, 25), (51, 29), (45, 29)], R, 0, (.4, .78))      # a long wolf's head, held low and level
    for (x, y) in ((48, 16), (51, 15)): poly(s, [(x - 1, y + 1), (x, y - 3), (x + 2, y + 1)], GRYD, 0)                        # short ears laid back
    s.p(54, 18, DARK); lit(s, 55, 18, '#9ae8ff'); s.p(63, 22, DARK); s.line(55, 24, 62, 24, R[3]); s.p(60, 25, BN[0]); s.p(57, 25, BN[0])
    for (x, y) in ((44, 22), (46, 26), (48, 28), (43, 26)): s.p(x, y, R[0])                                                     # the mane at his throat
    for (x, y) in ((24, 18), (30, 17), (38, 18), (44, 20), (46, 23)): s.p(x, y, R[0])                                         # the ruff catching the light
    for x in range(22, 44, 3): s.p(x, 30, R[3])
    for (x, y) in ((34, 22), (36, 24)): s.p(x, y, '#d8dce4')                                                                  # frost in his coat
    reg('mgq_wb_greymaw', s, 31, 48)
def mirecoil():
    s = S(72, 34); R = MIRE
    pts = [(4, 26), (12, 30), (22, 28), (30, 22), (40, 26), (50, 29), (58, 24), (62, 16)]                                    # the body's line, a serpent's S along the ground
    for i in range(len(pts) - 1):
        r = 3.2 + 1.6*math.sin(i/len(pts)*math.pi)
        limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, R, 0)
    for i in range(len(pts) - 1):                                                                                            # the pale belly plates along its underside
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        for k in range(0, 6): t = k/6; x, y = x0 + (x1 - x0)*t, y0 + (y1 - y0)*t + 3; s.p(x, y, MBEL[1] if k % 2 else MBEL[2])
    for i in range(1, len(pts) - 1):                                                                                         # a crest of fins along its spine
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        for k in range(0, 5): t = k/5; x, y = x0 + (x1 - x0)*t, y0 + (y1 - y0)*t - 4; s.line(int(x), int(y), int(x - 1), int(y - 3 - (k % 2)), MFIN[k % 3])
    poly(s, [(58, 12), (64, 8), (70, 10), (71, 14), (67, 18), (60, 19)], R, 0, (.35, .75))                                    # the head, raised to strike
    s.p(65, 11, DARK); lit(s, 66, 11, '#d8ff6a'); s.line(64, 16, 70, 15, R[3]); s.p(68, 17, BN[0]); s.p(66, 17, BN[0])
    for (x, y) in ((61, 9), (63, 7), (65, 6)): s.p(x, y, MFIN[0])
    for x in range(8, 58, 5): s.p(x, 24 + (x % 3), R[0])                                                                      # wet sheen on the scales
    reg('mgc_wb_mirecoil', s, 36, 32)

# ------------------------------------------------------------------ elder
def rimehorn():
    s = S(80, 60); R = RIM
    for far in (1, 0):
        for (hip, knee, foot, r, f) in (((52, 42), (52, 50), (52, 57), 3.6, 1), ((22, 42), (21, 50), (22, 57), 3.8, 1), ((57, 42), (57, 50), (57, 57), 3.8, 0), ((27, 42), (26, 50), (27, 57), 4, 0)):
            if f == far: limb(s, hip[0], hip[1], knee[0], knee[1], r, R, far); limb(s, knee[0], knee[1], foot[0], foot[1], r*.95, R, far); hoof(s, foot[0], foot[1], '#3a3238', 5)
        if far: poly(s, [(12, 32), (18, 20), (32, 13), (48, 12), (60, 18), (64, 30), (60, 44), (40, 46), (20, 45), (12, 40)], R, 0, (.25, .6))      # a great domed body
    for x in range(14, 62, 2): s.line(x, 40 + (x % 3), x - 1, 46 + (x % 4), R[2] if x % 4 else R[3])                          # the shaggy coat hanging to the knees
    poly(s, [(56, 16), (64, 14), (70, 20), (71, 30), (66, 36), (60, 34), (56, 26)], R, 0, (.4, .78))                          # the head, high-domed
    for (k, off) in ((1, -2), (0, 0)):                                                                                       # the trunk, hanging and curled
        for (x0, y0, x1, y1, r) in ((68 + off*.3, 32, 70 + off*.3, 42, 2), (70 + off*.3, 42, 68, 50, 1.6), (68, 50, 65, 52, 1.2)):
            if k == 0: limb(s, x0, y0, x1, y1, r, R, 0)
    for (pts, k) in (([(64, 34), (70, 40), (76, 44), (79, 40), (76, 46), (68, 42)], 1), ([(62, 35), (68, 42), (74, 48), (77, 44), (74, 50), (66, 44)], 0)):   # two long tusks, curved
        poly(s, pts, RIMW, k)
    s.p(63, 22, DARK); lit(s, 64, 22, '#9ae8ff')
    for (x, y) in ((20, 18), (30, 14), (42, 13), (52, 14), (24, 22), (46, 18), (60, 18)): s.p(x, y, RIMW[0]); s.p(x + 1, y, RIMW[1])   # rime on the coat
    poly(s, [(56, 18), (52, 26), (58, 30)], R, 1)                                                                            # the ear
    reg('mgq_wb_rimehorn', s, 39, 58)
def gryphon():
    s = S(80, 60); R = GRF
    poly(s, [(30, 22), (22, 8), (12, 2), (20, 14), (8, 10), (18, 20), (6, 20), (20, 26), (32, 28)], GRFB, 1)                  # the far wing, raised and in shade
    for far in (1, 0):
        for (hip, knee, foot, r, f) in (((50, 40), (54, 48), (52, 57), 2.4, 1), ((22, 40), (18, 48), (20, 57), 2.8, 1), ((54, 40), (58, 48), (57, 57), 2.6, 0), ((26, 40), (23, 48), (25, 57), 3, 0)):
            if f == far: limb(s, hip[0], hip[1], knee[0], knee[1], r*1.2, GRFW if hip[0] > 40 else R, far); limb(s, knee[0], knee[1], foot[0], foot[1], r*.8, GRFW if hip[0] > 40 else R, far)
            if f == far and hip[0] > 40:
                for k in range(3): s.line(foot[0] + k - 1, foot[1], foot[0] + k, foot[1] - 1, DRGH[2])                            # an eagle's talons in front
        if far:
            for (x0, y0, x1, y1, r) in ((16, 35, 10, 39, 1.3), (10, 39, 6, 44, 1.1)): limb(s, x0, y0, x1, y1, r, R, 1)            # the lion's tail
            blob(s, 4, 46, 2.2, 1.8, GRFB, 0)
            poly(s, [(16, 32), (26, 26), (44, 25), (56, 28), (60, 36), (52, 43), (34, 43), (20, 42), (15, 37)], R, 0, (.25, .6))
    poly(s, [(52, 28), (56, 18), (60, 14), (66, 14), (70, 18), (68, 26), (62, 34), (56, 36)], GRFW, 0, (.35, .75))            # the eagle's breast and neck
    poly(s, [(64, 10), (70, 8), (74, 12), (78, 16), (74, 18), (70, 16), (64, 16)], GRFW, 0)                                  # the head
    poly(s, [(74, 13), (79, 15), (78, 19), (75, 17)], GLD, 0); s.p(78, 19, GLD[2])                                             # the hooked beak
    s.p(70, 11, DARK); lit(s, 71, 11, '#ffd25a'); s.line(66, 9, 63, 6, GRFW[2]); s.line(67, 9, 65, 5, GRFW[1])                 # the eye, the feathered crest
    poly(s, [(34, 26), (40, 10), (48, 0), (52, 6), (60, 4), (58, 12), (64, 12), (56, 22), (50, 28)], GRFB, 0, (.3, .7))       # the near wing, half spread
    for k in range(6): s.line(40 + k*3, 12 - k, 42 + k*3, 24 - k, GRFB[3] if k % 2 else GRFB[2])                               # its flight feathers
    for (x, y) in ((44, 4), (50, 2), (56, 6)): s.p(x, y, GRFW[0])
    reg('mgq_wb_gryphon', s, 39, 58)
def wealdfather():
    s = S(80, 60); R = WLD
    for far in (1, 0):
        for (hip, knee, foot, r, f) in (((50, 40), (54, 48), (53, 57), 2.4, 1), ((22, 40), (18, 48), (20, 57), 2.6, 1), ((54, 40), (58, 48), (58, 57), 2.6, 0), ((26, 40), (23, 48), (25, 57), 2.8, 0)):
            if f == far: limb(s, hip[0], hip[1], knee[0], knee[1], r*1.2, R, far); limb(s, knee[0], knee[1], foot[0], foot[1], r*.75, WBRK, far); hoof(s, foot[0], foot[1], '#2e2826')
        if far: poly(s, [(16, 32), (24, 26), (42, 25), (54, 27), (58, 36), (52, 43), (34, 43), (20, 42), (15, 37)], R, 0, (.25, .6))
    for (x0, y0, x1, y1) in ((20, 30, 30, 40), (32, 27, 40, 38), (44, 28, 50, 36)): limb(s, x0, y0, x1, y1, 1.4, WBRK, 0)      # bark grown over its flanks
    for (x, y, r) in ((24, 28, 2), (38, 26, 2.4), (50, 30, 1.8), (30, 40, 1.4)): blob(s, x, y, r, r*.7, WLF, 0)                 # moss on its back
    poly(s, [(52, 28), (58, 18), (64, 16), (68, 20), (64, 30), (58, 34)], R, 0, (.35, .75))                                   # a long neck
    poly(s, [(62, 14), (68, 12), (75, 16), (78, 20), (74, 22), (66, 20)], R, 0)                                               # the stag's head
    s.p(69, 15, DARK); lit(s, 70, 15, '#b6ff6a'); s.p(77, 20, DARK)
    for (pts, k) in (([(64, 12), (60, 4), (54, 0), (52, 6), (58, 6)], 1), ([(66, 12), (66, 2), (72, 0), (74, 6), (70, 4)], 0)):   # a crown of branches for antlers
        for i in range(len(pts) - 1): limb(s, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1, WBRK, k)
    for (x, y) in ((54, 1), (60, 3), (72, 1), (75, 5), (52, 7), (66, 3)): blob(s, x, y, 1.6, 1.2, WLF, 0)                      # leaves on the branches
    reg('mgq_wb_wealdfather', s, 39, 58)
def behemoth():
    s = S(80, 60); R = BHM
    for far in (1, 0):
        for (hip, knee, foot, r, f) in (((52, 42), (54, 50), (53, 57), 3.4, 1), ((20, 42), (18, 50), (20, 57), 3.6, 1), ((57, 42), (59, 50), (58, 57), 3.6, 0), ((25, 42), (24, 50), (25, 57), 3.8, 0)):
            if f == far: limb(s, hip[0], hip[1], knee[0], knee[1], r, R, far); limb(s, knee[0], knee[1], foot[0], foot[1], r*.9, R, far); hoof(s, foot[0], foot[1], '#1e1a1e', 5)
        if far: poly(s, [(10, 34), (18, 22), (34, 16), (52, 17), (64, 24), (66, 36), (60, 46), (38, 47), (18, 46), (10, 40)], R, 0, (.25, .6))      # a heavy, humped body
    poly(s, [(60, 24), (70, 22), (76, 28), (77, 36), (70, 40), (62, 38)], R, 0, (.4, .8))                                     # a low, broad head
    for (pts, k) in (([(62, 25), (58, 20), (60, 14), (66, 12), (64, 18), (66, 24)], 1), ([(66, 25), (66, 18), (72, 15), (78, 18), (72, 20), (70, 26)], 0)):   # horns curving out and forward, like a bull's
        poly(s, pts, BHH, k)
    for (x0, y0, x1, y1) in ((18, 30, 24, 38), (28, 24, 34, 34), (40, 22, 44, 30), (50, 26, 56, 36), (14, 38, 20, 44), (36, 36, 42, 44)):   # fire in the cracks of its crust
        for (x, y) in segpts(x0, y0, x1, y1, .5): lit(s, x, y, EMB[1] if (x + y) % 3 else EMB[2])
    for (x, y) in ((24, 20), (36, 17), (48, 18), (58, 22)): s.p(x, y, BHH[0])                                                  # the ash lit on its back
    s.p(71, 29, DARK); lit(s, 72, 29, '#ffb24a'); lit(s, 76, 34, EMB[2]); lit(s, 75, 35, EMB[1])                                 # eye, the glow at its nostrils
    reg('mgq_wb_behemoth', s, 39, 58)

# ------------------------------------------------------------------ great
def dragon():
    s = S(104, 72); R = DRG
    poly(s, [(40, 30), (30, 10), (16, 0), (24, 14), (8, 8), (20, 22), (4, 22), (22, 30), (40, 36)], DRGW, 1)                  # the far wing, high and in shade
    for k in range(4): s.line(30 - k*5, 10 + k*2, 38 - k*3, 32, DRGH[3])
    for far in (1, 0):
        for (hip, knee, foot, r, f) in (((64, 50), (68, 59), (66, 69), 3, 1), ((32, 50), (28, 59), (30, 69), 3.4, 1), ((68, 50), (72, 59), (71, 69), 3.2, 0), ((36, 50), (33, 59), (35, 69), 3.6, 0)):
            if f == far: limb(s, hip[0], hip[1], knee[0], knee[1], r*1.2, R, far); limb(s, knee[0], knee[1], foot[0], foot[1], r*.85, R, far)
            if f == far:
                for k in range(3): s.line(foot[0] - 1 + k*2, foot[1], foot[0] + k*2, foot[1] - 2, DRGH[1])                     # claws
        if far:
            for (x0, y0, x1, y1, r) in ((24, 46, 14, 50, 3.2), (14, 50, 8, 56, 2.6), (8, 56, 6, 62, 2), (6, 62, 10, 66, 1.4)): limb(s, x0, y0, x1, y1, r, R, 1)   # the long tail, curled to the ground
            poly(s, [(10, 64), (16, 60), (14, 68)], DRGH, 1)                                                                     # its barbed end
            poly(s, [(22, 40), (34, 32), (56, 30), (72, 34), (76, 46), (66, 54), (44, 55), (26, 54), (20, 47)], R, 0, (.25, .6))
    poly(s, [(32, 50), (46, 52), (64, 52), (72, 46), (66, 54), (44, 56), (30, 54)], DRGB, 0)                                   # the belly plates
    poly(s, [(68, 34), (76, 24), (82, 16), (88, 14), (90, 20), (82, 28), (76, 38)], R, 0, (.35, .75))                         # the long neck, raised
    poly(s, [(84, 12), (92, 10), (100, 14), (103, 18), (98, 22), (90, 22), (84, 18)], R, 0, (.35, .75))                       # the head
    for (pts, k) in (([(86, 12), (82, 4), (80, 0), (84, 6), (88, 10)], 1), ([(88, 11), (88, 2), (92, 0), (92, 6), (90, 10)], 0)):   # swept horns
        poly(s, pts, DRGH, k)
    s.p(92, 14, DARK); lit(s, 93, 14, '#ffe25a'); lit(s, 94, 14, '#ffb83a')
    s.line(94, 20, 102, 18, R[3]); for_fang = [(96, 21), (99, 20), (101, 19)]
    for (x, y) in for_fang: s.p(x, y, DRGH[0])
    for (x, y) in ((86, 20), (82, 24), (78, 30)): lit(s, x, y, EMB[2])                                                         # the forge-glow down its throat
    for i in range(6): s.line(40 + i*6, 31 - (i % 2), 42 + i*6, 27 - (i % 2), DRGH[2])                                          # the ridge of spines along its back
    poly(s, [(48, 32), (54, 12), (64, 0), (68, 6), (78, 2), (74, 14), (84, 16), (72, 26), (62, 34)], DRGW, 0, (.3, .7))       # the near wing, half spread
    for (x0, y0, x1, y1) in ((54, 12, 60, 32), (64, 1, 64, 30), (77, 3, 68, 28), (83, 16, 70, 30)): s.line(x0, y0, x1, y1, DRGH[2])   # its finger-bones
    for (x0, y0, x1, y1) in ((42, 40, 48, 46), (56, 36, 62, 40)): s.line(x0, y0, x1, y1, '#e0a07a')                           # old scars across its scales
    reg('mgq_wb_dragon', s, 51, 69)

for f in (thornback, greymaw, mirecoil, rimehorn, gryphon, wealdfather, behemoth, dragon): f()
