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
    poly(s, [(40, 17), (45, 14), (47, 20), (49, 28), (44, 31), (40, 26)], GRY, 0, (.35, .7))                                   # the heavy ruff of his neck, standing up
    for (x0, y0, x1, y1) in ((41, 18, 43, 24), (44, 17, 45, 23), (46, 21, 47, 27), (42, 25, 44, 30)): s.line(x0, y0, x1, y1, GRY[2])   # its long guard hairs
    for (x, y) in ((42, 16), (45, 15), (47, 19)): s.p(x, y, GRY[0])
    for (x0, y0, x1, y1) in ((27, 21, 31, 26), (28, 21, 32, 26), (52, 20, 54, 23)): s.line(x0, y0, x1, y1, '#8a6a6e')          # old scars, one across his muzzle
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
        if far: poly(s, [(12, 34), (16, 26), (28, 18), (42, 10), (52, 7), (60, 12), (64, 28), (60, 44), (40, 46), (20, 45), (12, 40)], R, 0, (.25, .6))      # a body sloping down from the great hump over its shoulders
    for x in range(14, 62, 2): s.line(x, 40 + (x % 3), x - 1, 47 + (x % 4), R[2] if x % 4 else R[3])                          # the shaggy coat hanging to the knees
    for x in range(18, 56, 3): s.line(x, 22 - (x - 18)//3, x - 2, 30 - (x - 18)//4, R[1] if x % 2 else R[2])                 # long hair falling down its flanks
    poly(s, [(56, 10), (62, 4), (68, 8), (71, 18), (71, 30), (66, 36), (60, 34), (55, 22)], R, 0, (.4, .78))                 # the head, a high dome above the hump
    for (k, off) in ((1, -2), (0, 0)):                                                                                       # the trunk, hanging and curled
        for (x0, y0, x1, y1, r) in ((68 + off*.3, 32, 70 + off*.3, 42, 2), (70 + off*.3, 42, 68, 50, 1.6), (68, 50, 65, 52, 1.2)):
            if k == 0: limb(s, x0, y0, x1, y1, r, R, 0)
    for (k, dx) in ((1, 2), (0, 0)):                                                                                          # two long tusks sweeping down, out and curling up and back
        for (x0, y0, x1, y1, r) in ((64 + dx, 34, 70 + dx, 44, 1.6), (70 + dx, 44, 77 + dx, 44, 1.4), (77 + dx, 44, 79 + dx, 37, 1.1), (79 + dx, 37, 76 + dx, 32, .8)): limb(s, x0, y0, x1, y1, r, RIMW, k)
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

# ------------------------------------------------------------------ giants beyond the lair (the M6 design's choice 12 and the
# giant bosses rule: "the monster builder makes them unique (right size and scale, own skills), never a scaled-up regular
# monster"): six of their own, by the lair's family (sim/beasts.js GIANT_ART), each on its own canvas at its own size:
#   upright 50 x 70, feet at 25,68: the Ossuary Colossus (the dead), the Ash Colossus (the Cult and the pit), the Mountain
#           Jarl (giants and trolls), the Root-King (the green and the fey), the Great Engine (constructs, bound spirits);
#   crawling 96 x 46, feet at 48,44: the Brood-Queen (broods, the drowned, beasts below)
SOUL = ['#5e4a72', '#44365a', '#2e2442', '#1e182e']         # the dark inside the colossus's ribs
GRN = ['#a0a8ae', '#7c828c', '#5a5e6a', '#3c3e4a']          # the jarl's living granite
ASHB = ['#6e6468', '#4e4648', '#363034', '#221e24']         # the ash colossus's cinder crust
BRZ = ['#f0c890', '#c08a50', '#865a34', '#523822']          # the engine's bronze
CHT = ['#8a7a9a', '#62566e', '#443a4e', '#2a2432']          # the queen's chitin
SAC = ['#e6dcc4', '#c2b49a', '#94866e', '#625646']          # her egg sac
def ossuary():
    s = S(50, 70)
    for (hip, knee, foot, k) in (((19, 44), (17, 55), (18, 66), 1), ((31, 44), (33, 55), (32, 66), 0)):      # legs of great bones, knees as knuckles
        limb(s, hip[0], hip[1], knee[0], knee[1], 2.4, BN, k); blob(s, knee[0], knee[1], 3, 2.6, BN, k); limb(s, knee[0], knee[1], foot[0], foot[1], 2, BN, k)
        poly(s, [(foot[0] - 4, foot[1] + 2), (foot[0] + 5, foot[1] + 2), (foot[0] + 3, foot[1] - 1), (foot[0] - 3, foot[1] - 1)], BN, k + 1)
    blob(s, 25, 42, 9, 4, BN, 0)                                                                                     # the pelvis
    poly(s, [(13, 18), (37, 18), (39, 30), (33, 39), (17, 39), (11, 30)], SOUL, 0)                                  # the dark the ribs close round
    for i, y in enumerate(range(20, 38, 3)):                                                                         # the ribs, each a curve from the spine
        w = 13 - abs(i - 2)*1.2
        for x in range(int(25 - w), int(25 + w) + 1): s.p(x, y + int(abs(x - 25)*.18), BN[1] if x < 25 else BN[2])
        s.p(int(25 - w), y + 1, BN[0])
    limb(s, 25, 41, 25, 16, 1.4, BN, 0)                                                                              # the spine
    for (x, y) in ((24, 27), (25, 28), (26, 27), (25, 26)): lit(s, x, y, '#8affc4')                                   # the soul-fire in it
    lit(s, 25, 27, '#e0fff0')
    limb(s, 12, 18, 8, 32, 2.2, BN, 1); limb(s, 8, 32, 7, 44, 1.8, BN, 1); poly(s, [(4, 44), (10, 44), (9, 48), (5, 48)], BN, 1)      # the far arm
    poly(s, [(36, 30), (47, 26), (49, 50), (40, 54)], STN, 0); s.line(40, 34, 46, 32, STN[2]); s.line(41, 38, 46, 36, STN[3]); s.line(42, 42, 47, 40, STN[2])   # a gravestone for a club, its name worn away
    limb(s, 38, 18, 42, 30, 2.2, BN, 0); blob(s, 42, 31, 2.4, 2, BN, 0)
    for (cx, cy) in ((13, 17), (37, 17)): blob(s, cx, cy, 5, 4, BN, 0); s.p(cx - 1, cy, DARK); s.p(cx + 1, cy, DARK); s.p(cx, cy + 2, DARK)   # skulls for shoulders
    blob(s, 25, 10, 7, 7, BN, 0); blob(s, 25, 15, 5, 3, BN, 1)                                                      # the great skull
    for (x, y) in ((22, 9), (23, 9), (27, 9), (28, 9)): s.p(x, y, DARK)
    lit(s, 22, 10, '#8affc4'); lit(s, 28, 10, '#8affc4'); s.p(25, 12, DARK)
    for x in range(21, 30, 2): s.p(x, 16, BN[0])
    for (pts, k) in (([(19, 6), (13, 2), (11, 0), (15, 4), (19, 9)], 1), ([(31, 6), (37, 2), (39, 0), (35, 4), (31, 9)], 0)): poly(s, pts, HRN, k)
    for (x, y) in ((16, 22), (16, 25), (34, 23), (34, 26), (18, 38), (32, 38)): s.p(x, y, IRN[1])                      # the chains it was bound with
    reg('mg_gb_ossuary', s, 25, 68)
def ashcolossus():
    s = S(50, 70); R = ASHB
    for (hip, knee, foot, k) in (((19, 42), (16, 54), (17, 66), 1), ((31, 42), (34, 54), (33, 66), 0)):
        limb(s, hip[0], hip[1], knee[0], knee[1], 4, R, k); limb(s, knee[0], knee[1], foot[0], foot[1], 3.4, R, k); blob(s, foot[0], foot[1] + 1, 4.5, 2, R, k + 1)
    poly(s, [(10, 18), (40, 18), (42, 32), (36, 44), (14, 44), (8, 32)], R, 0, (.3, .7))
    for (x0, y0, x1, y1) in ((16, 22, 20, 30), (20, 30, 18, 38), (32, 21, 30, 29), (30, 29, 34, 37), (24, 36, 27, 42), (13, 50, 16, 57), (33, 50, 35, 58)):   # the fire in its cracks
        s.line(x0, y0, x1, y1, EMB[2]); s.no.add((x0, y0))
    for (x, y) in ((24, 26), (25, 26), (26, 26), (24, 27), (25, 27), (26, 27), (25, 25), (25, 28)): lit(s, x, y, EMB[1])   # the burning heart
    lit(s, 25, 26, EMB[0])
    limb(s, 10, 20, 5, 34, 3.4, R, 1); blob(s, 5, 37, 3.4, 3, R, 1)
    limb(s, 40, 20, 45, 34, 3.4, R, 0); blob(s, 45, 37, 3.6, 3.2, R, 0)
    for (x, y) in ((44, 40), (45, 43), (44, 46), (45, 49), (44, 52)): s.p(x, y, IRN[2]); s.p(x + 1, y + 1, IRN[1])     # a chain hanging from its fist
    blob(s, 25, 11, 6, 6, R, 0)
    for (pts, k) in (([(20, 9), (12, 5), (8, 0), (14, 6), (20, 12)], 1), ([(30, 9), (38, 5), (42, 0), (36, 6), (30, 12)], 0)): poly(s, pts, HRN, k + 1)
    lit(s, 22, 11, EMB[0]); lit(s, 28, 11, EMB[0]); s.line(22, 15, 28, 15, EMB[3])
    for (x, y) in ((18, 3), (31, 4), (25, 1)): lit(s, x, y, EMB[2])                                                   # embers rising off its head
    reg('mg_gb_ash', s, 25, 68)
def mountainjarl():
    s = S(50, 70); R = GRN
    for (hip, knee, foot, k) in (((18, 44), (17, 55), (17, 66), 1), ((32, 44), (33, 55), (33, 66), 0)):
        limb(s, hip[0], hip[1], knee[0], knee[1], 4.4, R, k); limb(s, knee[0], knee[1], foot[0], foot[1], 3.8, R, k); blob(s, foot[0] + 1, foot[1] + 1, 5, 2, R, k + 1)
    poly(s, [(9, 20), (41, 20), (43, 34), (37, 46), (13, 46), (7, 34)], R, 0, (.3, .66))
    for (x0, y0, x1, y1) in ((12, 26, 18, 25), (30, 30, 37, 28), (20, 38, 26, 40)): s.line(x0, y0, x1, y1, R[3])        # the seams of its stone
    for (cx, cy) in ((11, 19), (39, 19)): blob(s, cx, cy, 6, 4, R, 0); blob(s, cx, cy - 2, 5, 2, MSS, 0)              # moss grown on its shoulders
    for (x, y) in ((9, 16), (13, 15), (37, 15), (41, 16)): s.p(x, y, MSS[0])
    limb(s, 8, 22, 4, 36, 3.4, R, 1); blob(s, 4, 39, 3.6, 3, R, 1)
    limb(s, 42, 22, 44, 33, 3.4, R, 0); blob(s, 44, 35, 3.6, 3, R, 0)
    poly(s, [(40, 34), (48, 30), (49, 6), (44, 2), (40, 8)], STN, 0); blob(s, 44, 5, 3, 2.4, MSS, 0)                 # a standing stone torn up for a club
    for y in (12, 18, 24): s.line(42, y, 47, y - 1, STN[2])
    blob(s, 25, 12, 6, 7, R, 0)
    poly(s, [(19, 14), (31, 14), (30, 24), (25, 28), (20, 24)], ['#c8c4a0', '#9c9a78', '#707058', '#4a4a3c'], 0)       # a beard of lichen and hanging moss
    for (x, y) in ((22, 18), (25, 21), (28, 17), (24, 25)): s.p(x, y, MSS[1])
    lit(s, 22, 11, '#cfe6ff'); lit(s, 28, 11, '#cfe6ff'); s.line(21, 9, 23, 8, R[3]); s.line(27, 8, 29, 9, R[3])
    for (x, y) in ((20, 5), (23, 4), (27, 4), (30, 5)): s.p(x, y, R[0])
    reg('mg_gb_mountain', s, 25, 68)
def rootking():
    s = S(50, 70); R = WBRK
    for (root, k) in (([(18, 44), (14, 54), (8, 64), (4, 68)], 1), ([(20, 46), (18, 58), (16, 68)], 1), ([(30, 44), (35, 54), (42, 64), (46, 68)], 0), ([(28, 46), (31, 58), (33, 68)], 0)):   # legs of roots
        for i in range(len(root) - 1): limb(s, root[i][0], root[i][1], root[i + 1][0], root[i + 1][1], 3.2 - i*.8, R, k)
    poly(s, [(13, 18), (37, 18), (38, 34), (33, 46), (17, 46), (12, 34)], R, 0, (.3, .68))
    for x in range(15, 36, 4): s.line(x, 20, x + 1, 44, R[2])                                                         # the bark's grain
    for (x, y) in ((17, 30), (19, 31), (33, 26), (31, 38)): blob(s, x, y, 1.6, 1, ['#f2d8a0', '#dcb878', '#bc9458', '#94703e'], 0)   # bracket fungus
    for (a, b, k) in (((13, 20), (4, 30), 1), ((4, 30), (2, 42), 1), ((37, 20), (45, 28), 0), ((45, 28), (47, 40), 0)): limb(s, a[0], a[1], b[0], b[1], 2.6, R, k)
    for (x, y) in ((2, 43), (0, 45), (4, 45), (47, 41), (45, 43), (49, 43)): s.p(x, y, R[2])                          # twig fingers
    blob(s, 25, 12, 6, 7, R, 0)
    lit(s, 22, 12, '#ffcc4a'); lit(s, 28, 12, '#ffcc4a'); s.line(22, 16, 28, 16, R[3])
    for (a, b) in (((21, 6), (14, 0)), ((25, 5), (24, -1)), ((29, 6), (37, 0)), ((17, 3), (12, 4)), ((33, 3), (40, 5))): limb(s, a[0], a[1], b[0], b[1], 1.2, R, 1)   # the crown of branches
    for (cx, cy, rx) in ((13, 2, 3.4), (24, 1, 3), (37, 2, 3.6), (8, 6, 2.6), (42, 7, 2.8), (19, 0, 2.4), (31, 0, 2.6)): blob(s, cx, cy + 2, rx, 2.2, WLF, 0)
    for (x, y) in ((10, 3), (16, 2), (34, 3), (40, 6)): s.p(x, y, '#e8f0a0')                                          # its buds
    reg('mg_gb_root', s, 25, 68)
def engine():
    s = S(50, 70); R = BRZ
    for (hip, knee, foot, k) in (((18, 44), (17, 55), (17, 66), 1), ((32, 44), (33, 55), (33, 66), 0)):
        limb(s, hip[0], hip[1], knee[0], knee[1], 3, IRN, k); blob(s, knee[0], knee[1], 3.4, 3, R, k); limb(s, knee[0], knee[1], foot[0], foot[1], 3.4, R, k)
        poly(s, [(foot[0] - 5, foot[1] + 2), (foot[0] + 6, foot[1] + 2), (foot[0] + 4, foot[1] - 2), (foot[0] - 4, foot[1] - 2)], STN, k)
    poly(s, [(10, 18), (40, 18), (42, 36), (36, 46), (14, 46), (8, 36)], R, 0, (.3, .7))
    poly(s, [(15, 22), (35, 22), (34, 38), (16, 38)], STN, 0)                                                         # a stone breastplate set in the bronze
    for (x, y) in ((11, 20), (39, 20), (11, 34), (39, 34), (16, 44), (34, 44)): s.p(x, y, R[0]); s.p(x + 1, y + 1, R[3])   # rivets
    for (x, y) in ((24, 29), (25, 28), (26, 29), (25, 30), (25, 29)): lit(s, x, y, '#7ae0ff')                         # its rune-core
    for (x0, y0, x1, y1) in ((20, 25, 23, 25), (27, 25, 30, 25), (20, 33, 23, 33), (27, 33, 30, 33)): s.line(x0, y0, x1, y1, '#3a8aa8')
    limb(s, 10, 20, 6, 30, 2.4, IRN, 1); blob(s, 5, 34, 4, 4, R, 1)                                                  # piston arms, fists like anvils
    for x in (7, 8): s.p(x, 27, IRN[0])
    limb(s, 40, 20, 44, 30, 2.4, IRN, 0); blob(s, 45, 34, 4.4, 4.2, R, 0)
    poly(s, [(19, 4), (31, 4), (32, 15), (18, 15)], R, 0)                                                             # the head, a bronze helm with no face
    s.line(20, 10, 30, 10, DARK); lit(s, 22, 10, '#7ae0ff'); lit(s, 28, 10, '#7ae0ff')
    s.line(25, 4, 25, 0, R[1]); s.p(25, 0, R[0])
    reg('mg_gb_engine', s, 25, 68)
def broodqueen():
    s = S(96, 46); R = CHT
    def legs(k, dy):                                                                                                   # four legs a side, splayed wide from the carapace, the far four in shade
        for i in range(4):
            rx, ry = 46 + i*5, 27 + dy; fx = rx + (i - 1.5)*15 + (3 if k else -3); kx = (rx + fx)/2 + (i - 1.5)*2; ky = 8 + (i % 2)*3 + dy
            limb(s, rx, ry, kx, ky, 1.8 if not k else 1.5, R, k); limb(s, kx, ky, fx, 44, 1.3 if not k else 1.1, R, k); s.p(int(fx), 45, R[3])
    legs(1, -2)
    blob(s, 26, 26, 24, 15, SAC, 0)                                                                                    # the swollen egg sac
    for (x, y) in ((14, 22), (20, 18), (26, 24), (32, 19), (18, 30), (28, 32), (36, 27), (10, 28)): blob(s, x, y, 2.2, 1.8, SAC, 1)   # eggs pressing through it
    for x in range(8, 46, 5): s.line(x, 14, x + 3, 38, SAC[2])
    blob(s, 52, 28, 10, 8, R, 0)                                                                                       # the carapace
    blob(s, 68, 30, 9, 7, R, 0)                                                                                        # the head
    for (x, y) in ((65, 26), (68, 25), (71, 26), (67, 28)): lit(s, x, y, '#ff4a4a')                                   # its eyes
    for (pts, k) in (([(74, 32), (84, 30), (88, 36), (80, 36)], 0), ([(74, 34), (82, 38), (84, 44), (78, 40)], 1)): poly(s, pts, HRN, k)   # mandibles
    for (x, y) in ((50, 22), (54, 21), (58, 23)): s.p(x, y, R[0])
    legs(0, 1)
    reg('mgc_gb_brood', s, 48, 44)
for f in (ossuary, ashcolossus, mountainjarl, rootking, engine, broodqueen): f()
# their true backs (seen walking away, view/backs.js '<name>_bk'): the front turned about (what is held changes hands as it
# would seen from behind), then the face painted out and each its own back: the colossus's spine and the backs of its ribs,
# the ash giant's split along its spine, the jarl's mossed back, the root-king's bark, the engine's furnace grate
def back_from(name, paint):
    im, ax, ay = SPR[name]; s = S(im.width, im.height, False); px = im.load()      # (its outline came with the front)
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[im.width - 1 - x, y]
            if a > 40: s.p(x, y, '#%02x%02x%02x' % (r, g, b))
    paint(s); reg(name + '_bk', s, im.width - ax, ay)
def bk_ossuary(s):
    blob(s, 25, 10, 7, 7, BN, 0); blob(s, 25, 14, 5, 2.4, BN, 1)
    for (x, y) in ((22, 6), (28, 7), (25, 4)): s.p(x, y, BN[2])                                                        # the cracked back of the great skull
    poly(s, [(13, 18), (37, 18), (39, 30), (33, 39), (17, 39), (11, 30)], SOUL, 1)
    for i, y in enumerate(range(20, 38, 3)):
        w = 12 - abs(i - 2)*1.2
        for x in range(int(25 - w), int(25 + w) + 1): s.p(x, y + int(abs(x - 25)*.12), BN[2] if x < 25 else BN[1])
    limb(s, 25, 41, 25, 15, 1.8, BN, 0)
    for y in range(17, 41, 3): s.p(24, y, BN[0]); s.p(26, y, BN[2])                                                   # the knuckles of the spine
    lit(s, 21, 27, '#4ac890'); lit(s, 29, 30, '#4ac890')                                                               # the soul-fire, faint between the ribs
def bk_ash(s):
    blob(s, 25, 11, 6, 6, ASHB, 0)
    for (x0, y0, x1, y1) in ((25, 18, 24, 26), (24, 26, 26, 34), (26, 34, 25, 42), (18, 24, 22, 28), (32, 24, 28, 29)): s.line(x0, y0, x1, y1, EMB[2])   # its back split along the spine, the fire showing
    for (x, y) in ((25, 22), (24, 30), (26, 38)): lit(s, x, y, EMB[1])
def bk_mountain(s):
    blob(s, 25, 12, 6, 7, GRN, 0); blob(s, 25, 9, 5, 4, MSS, 0)
    poly(s, [(12, 20), (38, 20), (36, 34), (14, 34)], MSS, 1)                                                          # moss grown thick over its back
    for (x, y) in ((16, 24), (22, 27), (30, 23), (34, 29), (19, 31)): s.p(x, y, MSS[0])
    for (cx, cy) in ((20, 37), (30, 39)): blob(s, cx, cy, 2.4, 1.6, STN, 0)                                             # stones bedded in it
def bk_root(s):
    blob(s, 25, 12, 6, 7, WBRK, 0)
    for x in range(14, 37, 3): s.line(x, 19, x + 1, 45, WBRK[2] if x % 2 else WBRK[3])
    blob(s, 25, 30, 3, 4, WBRK, 2); lit(s, 25, 31, '#ffcc4a')                                                          # a hollow in the trunk, a light in it
    for (x, y) in ((18, 22), (31, 36)): blob(s, x, y, 1.8, 1.1, ['#f2d8a0', '#dcb878', '#bc9458', '#94703e'], 0)
def bk_engine(s):
    poly(s, [(19, 4), (31, 4), (32, 15), (18, 15)], BRZ, 1)
    poly(s, [(15, 22), (35, 22), (34, 38), (16, 38)], BRZ, 1)
    for y in range(25, 37, 3): s.line(18, y, 32, y, IRN[2])                                                            # the furnace grate in its back
    for (x, y) in ((20, 27), (25, 30), (30, 27), (22, 33), (28, 33)): lit(s, x, y, EMB[2])
    for (x, y) in ((16, 23), (34, 23), (16, 37), (34, 37)): s.p(x, y, BRZ[0])
for (n, fn) in (('mg_gb_ossuary', bk_ossuary), ('mg_gb_ash', bk_ash), ('mg_gb_mountain', bk_mountain), ('mg_gb_root', bk_root), ('mg_gb_engine', bk_engine)): back_from(n, fn)

# ------------------------------------------------------------------ the beasts' prizes (choice 11: "one unique piece in the
# legendary band"; the user's rule of 13 Nov: rewards with their own looks): each kind's piece its own icon, 16 x 16 like the
# uniques' (view/gearart.js itemIcon, 'ic_wb_<kind>')
def icon_s(): return S(16, 16)
def ic_thornback():
    s = icon_s(); poly(s, [(3, 3), (13, 3), (13, 9), (8, 15), (3, 9)], TBK, 0)
    for (x0, y0, x1, y1) in ((8, 8, 8, 0), (8, 8, 2, 1), (8, 8, 14, 1), (8, 8, 1, 6), (8, 8, 15, 6)): s.line(x0, y0, x1, y1, QLL[1])
    for (x, y) in ((8, 0), (2, 1), (14, 1)): s.p(x, y, QLL[0])
    blob(s, 8, 8, 2, 2, IRN, 0); reg('ic_wb_thornback', s, 8, 8)
def ic_greymaw():
    s = icon_s(); poly(s, [(3, 4), (13, 4), (14, 15), (2, 15)], GRY, 0); blob(s, 8, 4, 4, 3, GRYD, 0)
    for (x, y) in ((5, 2), (11, 2)): s.p(x, y, GRYD[1])
    lit(s, 6, 4, '#bfe4ff'); lit(s, 10, 4, '#bfe4ff'); s.line(8, 6, 8, 14, GRY[3]); reg('ic_wb_greymaw', s, 8, 8)
def ic_mirecoil():
    s = icon_s()
    for x in range(3, 14): s.p(x, 3 + abs(x - 8)//2 - 2, '#7a5a3a')
    poly(s, [(6, 5), (10, 5), (9, 12), (8, 15), (7, 12)], MBEL, 0); s.line(8, 6, 8, 13, MIRE[2]); lit(s, 8, 15, '#c8f07a'); reg('ic_wb_mirecoil', s, 8, 8)
def ic_rimehorn():
    s = icon_s(); limb(s, 3, 14, 12, 3, 1.8, HRN, 0); blob(s, 12, 3, 2.4, 2, RIMW, 0)
    for (x, y) in ((6, 10), (9, 7), (11, 5)): s.p(x, y, RIMW[0])
    s.line(2, 15, 4, 13, '#6a4a30'); reg('ic_wb_rimehorn', s, 8, 8)
def ic_gryphon():
    s = icon_s()
    for t in range(13): x = 4 + int(4*math.sin(t/12*math.pi)); s.p(x, 2 + t, GRF[1] if t % 3 else GRF[2])
    s.line(5, 2, 12, 8, '#e8e2d2'); s.line(12, 8, 5, 14, '#e8e2d2')
    for (x, y, c) in ((12, 7, GRFW[0]), (13, 8, GRFB[1]), (12, 9, GRFW[1]), (14, 8, GRFB[2])): s.p(x, y, c)
    reg('ic_wb_gryphon', s, 8, 8)
def ic_wealdfather():
    s = icon_s(); limb(s, 5, 15, 9, 3, 1.2, WBRK, 0); limb(s, 9, 4, 13, 1, .8, WBRK, 0); limb(s, 9, 4, 5, 1, .8, WBRK, 1)
    for (x, y) in ((13, 1), (5, 1), (11, 6), (4, 4)): blob(s, x, y + 1, 1.6, 1.2, WLF, 0)
    lit(s, 9, 4, '#e8f0a0'); reg('ic_wb_wealdfather', s, 8, 8)
def ic_behemoth():
    s = icon_s(); blob(s, 8, 10, 5, 4.4, BHM, 0); s.line(4, 11, 12, 11, BHM[3])
    for (pts, k) in (([(4, 8), (1, 4), (1, 0), (3, 4), (6, 7)], 1), ([(12, 8), (15, 4), (15, 0), (13, 4), (10, 7)], 0)): poly(s, pts, BHH, k)
    lit(s, 6, 12, EMB[2]); lit(s, 10, 12, EMB[2]); lit(s, 8, 8, EMB[1]); reg('ic_wb_behemoth', s, 8, 8)
def ic_dragon():
    s = icon_s(); limb(s, 3, 14, 12, 2, 1.3, DRG, 0)
    for (x, y) in ((5, 11), (7, 8), (9, 6), (11, 3)): lit(s, x + 1, y, EMB[2])
    s.line(2, 11, 6, 15, DRGH[1]); s.line(1, 15, 3, 13, '#5a3424'); s.p(12, 2, DRGH[0]); reg('ic_wb_dragon', s, 8, 8)
for f in (ic_thornback, ic_greymaw, ic_mirecoil, ic_rimehorn, ic_gryphon, ic_wealdfather, ic_behemoth, ic_dragon): f()
