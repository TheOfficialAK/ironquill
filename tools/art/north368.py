# The north's seven monster families (M6.8; docs/designs/north-design.html, N9 A), drawn from the user's north sheets
# (docs/art/north/01b_shardborn, 02_stormwings, 03_weald_beetles, 04_moonborn, 05_gaunt, 06_finfolk, 07b_aurora_host),
# redrawn at the game's size in the monsters' own language (monsters80.py, bestiary81.py, epic190.py; the
# pixel-world-design skill): one sun from the upper left, every mass banded, hue-shifted ramps of four tones lightest
# first (warm lights, cool darks, never black), coloured outlines, emissives (eyes, cores, star-fire, the lights) outside
# the ramps and never outlined. The user's notes: the Finfolk in sealskin and whalebone, never feathers.
#   bipeds   30 x 38, feet at 14,35 (the monsters' grid): a body ('mb_'), three heads ('mh_') and what is held ('mw_'),
#            each body and head with its back ('_bk') on the same canvas and anchor
#   beasts   36 x 30 side-on, facing right (feet on row 27); crawlers 30 x 18; swarms 30 x 20
#   masters  each family's master at its own size, far larger than any southern master (the north's majesty and its big
#            bodies, sim/bodies.js BIG), front and back where it stands upright: the Shardheart, the Mother of Storms,
#            the Elder Stag, the Grey Mother, the Hollow Jarl, the Finwife, the Crowned Light
# Exec'd last by sprites.py (after north352.py); tools/art/append368.py lays only these new sprites under the committed
# atlas, so nothing in it moves.
import math, ast

# the monsters' kit again (monsters80.py: banded masses, limbs, legs, the beasts' and swarms' canvases), taken from its
# source so the later scripts' own band, lit, leg and quad (canines330c, beasts333b, phoenix337) are not the ones called
def _kit368():      # (sprites.py runs from tools/art, so monsters80.py is beside it)
    import os
    src = open(os.path.join(os.getcwd(), 'monsters80.py')).read()
    keep = {'segpts', 'ellpts', 'polypts', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'leg', 'quad', 'legset', 'wolf', 'jleg', 'swarm'}
    mod = ast.parse(src); mod.body = [n for n in mod.body if isinstance(n, ast.FunctionDef) and n.name in keep]
    exec(compile(mod, 'monsters80.py', 'exec'), globals())
_kit368()

NORTH368 = []
def nreg(name, s, ax, ay):
    reg(name, s, ax, ay); NORTH368.append(name)

# ------------------------------------------------------------------ ramps
PLT = ['#beb2dc', '#8c7eb4', '#5e5288', '#3a325c']         # the Shardborn's dark violet plates (01b)
CRY = ['#eef8ff', '#acd0f6', '#7494da', '#4a5aaa']         # their pale blue crystal
CORE_E = ('#ffffff', '#f6dcff', '#dc98ff', '#a858e8')      # the star-fire inside (emissive)
SKH = ['#e4dce8', '#b8acc2', '#8a7e98', '#5c5070']         # a storm-hag's pale lilac skin (02)
WNG = ['#ccd0dc', '#9aa0b2', '#6c7288', '#464a60']         # their grey wings
HAIRW = ['#f6f4fa', '#d4cce4', '#aca2c4', '#7e7298']       # wild white hair
RAGB = ['#a28a70', '#7a6652', '#56483c', '#38302c']        # torn brown rags
GOWN = ['#b8a0d4', '#8c72ae', '#624c84', '#40325c']        # the Mother's violet gown
SKUL = ['#f0e4c4', '#c8b894', '#94866a', '#5e5448']        # bird skulls
BSTG = ['#b89e76', '#8c7254', '#604c38', '#3c3028']        # a stag beetle's brown wing-cases (03)
BPLT = ['#8e8c98', '#666472', '#46444e', '#2c2a34']        # its dark head plates
BFUZ = ['#c8a87e', '#9c7e5c', '#705840', '#4a3a2a']        # a borer's furred back
BFIR = ['#9a6ab4', '#6e4a8c', '#4c3064', '#2e1e40']        # a fire beetle's purple shell
FIRE_E = ('#fff4b0', '#ffc24a', '#ff7a2a', '#d84020')      # fire (emissive)
BARKN = ['#988870', '#6e6250', '#4c4438', '#2e2a24']       # the Elder Stag's bark-shell
MOSN = ['#c0e868', '#84b040', '#527e30', '#304c22']        # its moss
ANT = ['#c4a47a', '#94784e', '#665238', '#3e3226']         # antler, wood-brown
FURP = ['#eee6da', '#c6baaa', '#968c82', '#645e5a']        # the Moonborn's pale fur (04)
FURG = ['#bcc0c8', '#8e929e', '#646a76', '#42464e']        # a werewolf's grey
FURK = ['#7a7480', '#55505c', '#3a3640', '#24222a']        # a black werewolf
LTH = ['#8c6c4c', '#684e36', '#483626', '#2e2218']         # leather and straps
SKN = ['#eac6a2', '#c29272', '#8c6652', '#5c4238']         # a hunter's face
GSK = ['#d6d6cc', '#acaca4', '#7e7e7c', '#545660']         # the Gaunt's grey skin (05)
GFR = ['#ac9870', '#806e52', '#5a4a3c', '#3c322c']         # their rotten furs
RUST = ['#c8925c', '#9a6440', '#6a4430', '#40302a']        # rusted iron and old gold
SEAL = ['#8090a8', '#5e6e88', '#424e68', '#2a344c']        # sealskin, blue-grey (06)
WBN = ['#f2ead6', '#d0c4a6', '#a29478', '#706656']         # whalebone
FCR = ['#eee2c6', '#cabb98', '#9a8c6e', '#685e4e']         # cream fur and feather-free mantles of sealskin and bone
FSK = ['#caa282', '#a27a62', '#765646', '#4c3832']         # Finfolk skin
HRD = ['#5a5a6c', '#40405a', '#2c2c42', '#1c1c2e']         # dark hair
AUG = ['#dcffe8', '#84f2c4', '#3cbcaa', '#2c709c']         # the Aurora Host's green light (07b)
AUV = ['#ecccff', '#b88ef2', '#7c5cd2', '#4c3ca2']         # its violet
STAR_E = ('#ffffff', '#fffad8', '#e8ffd8', '#a8f0c8')      # the star at its heart (emissive)
ICE_EYE2 = '#9ae8ff'

def tri(s, pts, R, k=0): return poly(s, pts, R, k)
def shard(s, x, y, h, R=CRY, k=0, w=1.2):
    """a crystal shard standing from (x, y) up h px, lit on its left"""
    poly(s, [(x - w, y), (x - w*.6, y - h*.7), (x + .2, y - h), (x + w*.8, y - h*.6), (x + w, y)], R, k)

# ================================================================== the Shardborn
def plate_body(back=False):
    s = S(MW, MH)
    for (hip, knee, ank, k) in (((12, 25), (11, 29.5), (11, 33), 1), ((17, 25), (18, 29.5), (18, 33), 0)):           # plated legs, square shins
        leg(s, hip, knee, ank, PLT, k, 1.3, (int(ank[0]) - 2, 34, 4), PLT)
        poly(s, [(knee[0] - 1.6, knee[1] - 1), (knee[0] + .2, knee[1] - 2.6), (knee[0] + 1.6, knee[1] - .6), (knee[0], knee[1] + 1)], PLT, k)   # knee plates
    poly(s, [(9.4, 13.2), (20, 12.8), (20.6, 19), (18.6, 25.6), (11, 25.6), (9, 19)], PLT, 0, (.32, .7))           # a breast of overlapping plates
    for y in (16, 19, 22): s.line(11, y, 18, y - 1, PLT[3])
    if not back:
        for (x, y, c) in ((14, 17, CORE_E[2]), (15, 17, CORE_E[1]), (15, 18, CORE_E[0]), (14, 18, CORE_E[1]), (15, 19, CORE_E[2])): lit(s, x, y, c)   # the core showing at the seam
        shard(s, 12, 15, 3, CRY, 0, .8); shard(s, 17, 15, 3, CRY, 1, .8)
    else:
        for y in range(14, 25, 2): s.p(14 + (y % 4 == 0), y, PLT[3])                                                  # the back's ridge of plates
        shard(s, 14.5, 14, 5, CRY, 0, 1.0)
    limb(s, 10, 14.5, 7.6, 20.5, 1.1, PLT, 1); limb(s, 7.6, 20.5, 7.4, 25, 1.0, PLT, 1)                              # the far arm, plated
    poly(s, [(6.4, 25), (8.6, 24.6), (8.8, 27.2), (6.6, 27.4)], CRY, 1)                                               # a crystal fist
    poly(s, [(7, 12.6), (11.6, 11.4), (12.4, 15), (8, 15.4)], PLT, 0)                                                 # pauldrons, faceted
    poly(s, [(17.4, 11.4), (22, 12.4), (21.4, 15.4), (17.2, 15)], PLT, 1)
    shard(s, 9, 12, 3, CRY, 0, .9); shard(s, 21, 12.6, 3, CRY, 1, .9)
    limb(s, 20.4, 15, 21.2, 20.4, 1.1, PLT, 0); limb(s, 21.2, 20.4, 20.8, 24.4, 1.0, PLT, 0)
    sun_rim(s, [(x, 12) for x in range(10, 20)], PLT)
    return s
def plate_head(kind, back=False):
    s = S(MW, MH)
    poly(s, [(11.6, 12.6), (11.4, 7.4), (13.4, 4.4), (16.8, 4.4), (18.8, 7.2), (18.6, 12.6)], PLT, 0, (.35, .72))    # a helm-head of plates
    if not back:
        for y in range(6, 12): lit(s, 15, y, CORE_E[1] if 7 < y < 10 else CORE_E[2])                                  # the slit of star-fire
        lit(s, 15, 8, CORE_E[0])
    else: s.line(15, 5, 15, 12, PLT[3])
    if kind == 'spire': shard(s, 15, 5, 5, CRY, 0, 1.3)
    elif kind == 'crown':
        for (x, h) in ((12, 4), (14, 6), (16, 6), (18, 4)): shard(s, x, 5.4, h, CRY, 0 if x < 15 else 1, .8)
    else:                                                                                                             # split: the helm cracked, the core light through it
        s.line(13, 4, 15, 9, PLT[3]); lit(s, 14, 6, CORE_E[2]) if not back else None; shard(s, 18.4, 6, 4, CRY, 1, 1.0)
    return s
def shard_blade():
    s = S(MW, MH)
    poly(s, [(19.4, 26), (20.4, 10), (22.6, 7), (22.2, 12), (21.2, 26)], CRY, 0)                                      # a long blade of crystal grown from the forearm
    s.line(21, 11, 21, 24, CRY[0]); lit(s, 22, 8, CORE_E[1])
    return s
nreg('mb_shard_plate', plate_body(), MX, MY); nreg('mb_shard_plate_bk', plate_body(True), MX, MY)
for k in ('spire', 'crown', 'split'): nreg('mh_shard_' + k, plate_head(k), MX, MY); nreg('mh_shard_' + k + '_bk', plate_head(k, True), MX, MY)
nreg('mw_shard_blade', shard_blade(), MX, MY)
def shardhound():
    body = [(7, 16), (11, 13), (21, 12), (25.4, 13.6), (26, 19.6), (21, 21), (12, 20), (7, 18.6)]
    head = [(22, 13), (26, 9.6), (30, 9.4), (34.4, 12), (33.6, 14.6), (29.6, 15.4), (26.4, 17.6), (23.6, 17.4)]
    q = quad(body, head, legset(24, 12, 19, 27, 1.1), PLT, [(7.6, 15.6, 1.0), (4, 17.4, .9), (1.6, 20, .8)])
    for (x, h) in ((10, 5), (13, 7), (16, 8), (19, 7), (22, 5)): shard(q, x, 13, h, CRY, 0 if x < 16 else 1, 1.1)    # a spine of shards, the tallest over the shoulders
    for (x, y) in ((12, 16), (16, 15), (20, 17)): q.line(x, y, x + 2, y + 2, PLT[3])                                 # the plates' seams
    for (x, y, c) in ((14, 17, CORE_E[2]), (18, 18, CORE_E[1])): lit(q, x, y, c)
    q.p(29, 11, DARK); lit(q, 30, 11, CORE_E[1]); q.line(30, 14, 34, 13, PLT[3]); lit(q, 32, 14, '#f0f0ff'); lit(q, 34, 14, '#f0f0ff')   # a white eye, crystal teeth
    shard(q, 27, 10, 3, CRY, 0, .8)
    nreg('mq_shard_hound', q, QX, QY)
shardhound()
def glassmoth():
    s = S(CWW, CHH)
    poly(s, [(13, 9), (5, 1.4), (2, 4), (6, 9.4)], CRY, 1); poly(s, [(13, 10), (7, 15.6), (3, 14), (7, 10.6)], AUV, 1)   # the far wings, glass, faceted
    for (x0, y0, x1, y1) in ((12, 9, 4, 3), (12, 10, 5, 14)): s.line(x0, y0, x1, y1, CRY[2])
    for (x, kx) in ((14, 13), (17, 17), (20, 21)): jleg(s, x, 11, kx, 13, kx - 1, 16, PLT, 1)
    for i in range(4): blob(s, 14 + i*2.4, 10.2, 2.0, 1.8, PLT, 0)                                                   # the jointed body
    blob(s, 24.4, 9, 2.4, 2.2, PLT, 0); s.p(25, 8, DARK); lit(s, 26, 8, CORE_E[2])
    for (x0, y0, x1, y1) in ((25, 7, 23, 2), (26, 7, 28, 2)): s.line(x0, y0, x1, y1, CRY[1])                          # crystal feelers
    poly(s, [(16, 9), (22, 1), (27, 2.6), (20, 9.4)], CRY, 0); poly(s, [(16, 10.4), (21, 16), (26, 14.6), (19, 10)], AUV, 0)   # the near wings
    for (x0, y0, x1, y1) in ((17, 9, 24, 3), (17, 10, 23, 15)): s.line(x0, y0, x1, y1, CRY[0])
    for (x, kx) in ((15, 15), (18, 19), (21, 23)): jleg(s, x, 11, kx, 13, kx + 1, 16, PLT, 0)
    nreg('mc_shard_moth', s, CXX, CYY)
glassmoth()
def splinter(s, x, y, i):
    y -= 2 + (i % 3)*2
    shard(s, x, y, 4 + (i % 2), CRY, i % 2, .9); lit(s, x, y - 2, CORE_E[2] if i % 2 else CORE_E[1])
    s.p(x - 2, y + 1, PLT[2]); s.p(x + 2, y, PLT[1])
swarm('ms_shard_splinters', splinter); NORTH368.append('ms_shard_splinters')

# ================================================================== the Stormwings
def hag_body(back=False):
    s = S(MW, MH)
    poly(s, [(10, 13), (2.6, 9), (.6, 15), (1.6, 24), (4.6, 28), (8.6, 21)], WNG, 1)                                  # the far wing, half spread, in shade
    for x in (2, 4, 6): s.line(x, 13 + x, x + 3, 24 + x//2, WNG[3])
    for (hip, knee, ank, k) in (((12, 24), (10, 29), (11, 32.6), 1), ((17, 24), (19, 29), (18, 32.6), 0)):           # crouched legs, bird-taloned
        leg(s, hip, knee, ank, SKH, k, .9)
        for dx in (-2, -1, 1, 2): s.p(int(ank[0]) + dx, 34, SKH[2 + k]); s.p(int(ank[0]) + dx*1.4, 34, '#3e3446')
        band(s, [(x, y) for y in (29, 30) for x in range(int(knee[0]) - 1, int(knee[0]) + 2)], LTH, k)               # leather wraps at the shin
    poly(s, [(10, 13), (19, 12.6), (20, 19), (18, 25.4), (11, 25.6), (9.6, 19)], SKH if back else RAGB, 0)
    if not back:
        poly(s, [(10, 19), (19.6, 18.6), (20.4, 27), (17, 29), (14, 27.4), (11, 29.4), (9, 26)], RAGB, 0)           # rags hanging in tatters
        for (x, y) in ((11, 28), (14, 27), (17, 28), (19, 26)): s.p(x, y + 1, RAGB[2])
        for (x, y) in ((12, 14), (14, 15), (16, 15), (18, 14)): s.p(x, y, SKUL[1])                                    # a necklace of fangs
    else:
        for y in range(14, 24, 2): s.p(14, y, SKH[2])
        poly(s, [(10, 19), (19.6, 18.6), (20.4, 27), (14, 28), (9, 26)], RAGB, 1)
    limb(s, 10, 14.5, 7, 20, .8, SKH, 1); limb(s, 7, 20, 6.4, 24, .7, SKH, 1)
    for (x, y) in ((5, 25), (6, 26), (7, 25), (4, 24)): s.p(x, y, '#3e3446')                                          # long talons
    poly(s, [(18, 13), (26.4, 7.4), (29, 13), (28.6, 22), (25.6, 27.4), (20.6, 21)], WNG, 0)                          # the near wing, half spread
    for x in (22, 24, 26): s.line(x - 1, 12, x + 1, 24, WNG[2])
    sun_rim(s, [(x, 9 + (x - 18)//2) for x in range(19, 27)], WNG)
    return s
def hag_head(kind, back=False):
    s = S(MW, MH)
    for (x0, y0, x1, y1) in ((12, 6, 6, 4), (12, 8, 5, 9), (13, 5, 8, 1), (12, 10, 6, 13), (17, 5, 22, 2), (18, 7, 24, 6)):   # wild white hair streaming back
        limb(s, x0, y0, x1, y1, .7, HAIRW, 0 if x1 < 15 else 1)
    blob(s, 15, 8.6, 3.2, 3.6, SKH if not back else HAIRW)
    if not back:
        s.p(16, 8, DARK); lit(s, 17, 8, '#e8e0ff'); s.p(18, 11, '#4a2a3a'); s.line(16, 11, 18, 11, SKH[3])          # a pale burning eye, a shrieking mouth
        lit(s, 17, 12, '#f0ece0')
    if kind == 'beak':                                                                                                # a bird-skull mask over the face
        if not back: poly(s, [(15, 6.6), (19.6, 8), (21.6, 10.6), (17.4, 11.4), (15, 10)], SKUL, 0); s.p(17, 8, DARK)
        else: blob(s, 15, 8, 3, 2, SKUL, 1)
    elif kind == 'skull':                                                                                             # a crown of rook skulls
        for x in (12, 14.5, 17): blob(s, x, 4.6, 1.4, 1.2, SKUL, 0 if x < 15 else 1); s.p(int(x), 5, DARK)
    else:
        for (x, y) in ((11, 3), (19, 4)): s.p(x, y, HAIRW[0])
    return s
def talons():
    s = S(MW, MH)
    for k in range(3): s.line(20 + k, 25, 22 + k, 28, '#3e3446'); s.p(22 + k, 28, '#7e7298')                         # the near hand's hooked talons
    return s
nreg('mb_storm_hag', hag_body(), MX, MY); nreg('mb_storm_hag_bk', hag_body(True), MX, MY)
for k in ('wild', 'beak', 'skull'): nreg('mh_storm_' + k, hag_head(k), MX, MY); nreg('mh_storm_' + k + '_bk', hag_head(k, True), MX, MY)
nreg('mw_storm_talons', talons(), MX, MY)
def feather(s, x, y, i):
    y -= 3 + (i % 3)*2; a = i*.9
    for t in range(5): s.p(int(x + math.cos(a)*t*.8), int(y + math.sin(a)*t*.5), WNG[t % 3])
    s.p(x, y, WNG[0]); lit(s, x + 1, y - 2, '#f4f8ff')                                                                 # a quill on the wind, a gust's glint
swarm('ms_storm_feathers', feather); NORTH368.append('ms_storm_feathers')

# ================================================================== the weald beetles
def beetle_base(name, shell, head, horn=None, glow=None, fuzz=False):
    s = S(CWW, CHH)
    for (x, kx) in ((7, 5), (11, 10), (15, 15)): jleg(s, x, 11, kx - 1, 13, kx - 3, 16, BPLT, 1)
    poly(s, [(3, 11), (6, 5), (13, 3.4), (19, 5), (20.4, 11), (16, 13.4), (6, 13.4)], shell, 0, (.3, .7))              # the wing-cases, domed
    s.line(11, 4, 12, 13, shell[3])
    if fuzz:
        for x in range(5, 20, 2): s.line(x, 5 + (x % 3), x - 1, 9 + (x % 3), shell[0 if x < 12 else 2])
    else:
        for (x, y) in ((7, 6), (8, 6), (9, 5)): s.p(x, y, shell[0])                                                    # the sheen
    if glow:
        for x in range(4, 20): lit(s, x, 12 + (x % 3 == 0), glow[x % 3]); lit(s, 3, 11, glow[2])                       # fire glowing under the shell's rim
        for (x0, y0, x1, y1) in ((6, 7, 10, 6), (13, 8, 17, 7)): s.line(x0, y0, x1, y1, glow[2]); s.no.update({(x, y0) for x in range(x0, x1)})
    poly(s, [(19, 6.4), (24, 6), (25.6, 9.6), (23.4, 12.6), (19.4, 12)], head, 0)                                      # the head plate
    s.p(23, 8, DARK); lit(s, 24, 8, '#f0b040' if not glow else FIRE_E[1])
    if horn: horn(s)
    for (x, kx) in ((9, 11), (13, 15), (17, 20)): jleg(s, x, 12, kx, 14, kx + 1, 16, BPLT, 0)
    nreg(name, s, CXX, CYY)
def stag_horn(s):
    for (x0, y0, x1, y1) in ((24, 8, 27, 4), (27, 4, 29, 6), (25, 10, 29, 11), (29, 11, 29, 8)): s.line(x0, y0, x1, y1, BSTG[1]); s.p(x1, y1, BSTG[0])   # mandibles like antlers
    s.line(26, 4, 26, 2, BSTG[2])
beetle_base('mc_beetle_stag', BSTG, BPLT, stag_horn)
beetle_base('mc_beetle_borer', BFUZ, BPLT, lambda s: (s.line(25, 10, 28, 12, BPLT[1]), s.line(25, 11, 28, 10, BPLT[2])), fuzz=True)   # hooked jaws, a furred back
beetle_base('mc_beetle_fire', BFIR, BFIR, lambda s: (s.line(23, 6, 25, 2, '#a04030'), s.line(25, 2, 27, 3, '#c85040')), glow=FIRE_E)
def grub(s, x, y, i):
    for k in range(4): blob(s, x - 2 + k*1.3, y - 1 - (k == 2)*.4, 1.2, 1.0, ['#f0e4c8', '#c8b896', '#968a70', '#625a4c'], 0)   # pale root grubs
    s.p(x + 3, y - 1, '#5a3a2a')
swarm('ms_beetle_grubs', grub); NORTH368.append('ms_beetle_grubs')

# ================================================================== the Moonborn
def kin_body(back=False):
    s = S(MW, MH)
    for (hip, knee, ank, k) in (((12, 25), (11.4, 29.5), (11.4, 33), 1), ((17, 25), (17.6, 29.5), (17.6, 33), 0)):
        leg(s, hip, knee, ank, LTH, k, 1.15, (int(ank[0]) - 2, 34, 4), ['#6a4e36', '#4a3626', '#32241a', '#20160e'])  # breeches and fur-topped boots
        band(s, [(x, 30) for x in range(int(knee[0]) - 1, int(knee[0]) + 3)], FURP, k)
    poly(s, [(8, 12.6), (21, 12.6), (23, 27), (19.6, 30.6), (15, 28.4), (10, 30.6), (6.6, 27)], FURP, 1 if back else 2)              # the wolf-pelt cloak, ragged at its hem
    for (x, y) in ((7, 28), (10, 30), (13, 29), (18, 30), (21, 28)): s.p(x, y, FURP[3])
    if not back:
        poly(s, [(10, 13), (19, 13), (19.6, 25), (10, 25)], LTH, 0)                                                   # the leather coat, a cross-strap and a belt
        for i in range(10): s.p(10 + i, 14 + i, LTH[3]); s.p(19 - i, 14 + i, LTH[3])
        band(s, [(x, 23) for x in range(10, 20)], ['#6a4a30', '#4a3420', '#32241a', '#1e1610'], 0); s.p(14, 23, '#c8b060')
        limb(s, 10, 15, 8, 21, 1.0, FURP, 1); limb(s, 8, 21, 8.2, 25, .9, SKN, 1)
        limb(s, 19.4, 15, 20.6, 20.6, 1.0, FURP, 0); limb(s, 20.6, 20.6, 20.4, 24.4, .9, SKN, 0)
    else:
        for x in range(6, 24, 3): s.line(x, 14, x + 1, 27, FURP[2])                                                   # the pelt's grain down the back
        for (x0, x1) in ((8, 12), (17, 21)): s.line(x0, 18, x1, 18, FURP[3])
        for (x, y) in ((13, 13), (14, 12), (16, 12), (17, 13)): s.p(x, y, FURP[0])
    sun_rim(s, [(x, 13) for x in range(6, 24)], FURP)
    return s
def kin_head(kind, back=False):
    s = S(MW, MH)
    blob(s, 15, 9.2, 3.0, 3.4, SKN if not back else HRD)
    if not back:
        if kind != 'bare': poly(s, [(12, 13), (13.4, 7.4), (17.4, 7.2), (19, 13)], ['#7a5a40', '#5a402c', '#3e2c20', '#281c14'], 1)   # a beard
        s.p(16, 9, DARK); lit(s, 17, 9, '#c8e0ff')                                                                      # a pale moon-touched eye
    if kind in ('hood', 'braid'):                                                                                     # the wolf's head worn as a hood
        poly(s, [(10.6, 10), (11.6, 4.6), (15, 2.4), (19, 3.6), (21, 6.4), (19.6, 9), (12.4, 11.6)], FURP, 0)
        poly(s, [(12, 4.4), (12.6, 1), (14.4, 3.6)], FURP, 0); poly(s, [(17.6, 3.4), (19, .4), (19.8, 4)], FURP, 1)    # its ears
        if not back: poly(s, [(18.6, 4.6), (23.4, 6), (23, 7.6), (19.6, 7.4)], FURP, 1); s.p(20, 5, DARK); lit(s, 21, 5, '#e8e8f0')   # its muzzle over the brow
    if kind == 'braid':
        for y in range(10, 17): s.p(11 + (y % 2), y, HRD[1])
    if kind == 'bare':
        for (x, y) in ((12, 6), (13, 5), (16, 5), (18, 6)): s.p(x, y, HRD[1])
    return s
nreg('mb_moon_kin', kin_body(), MX, MY); nreg('mb_moon_kin_bk', kin_body(True), MX, MY)
for k in ('hood', 'bare', 'braid'): nreg('mh_moon_' + k, kin_head(k), MX, MY); nreg('mh_moon_' + k + '_bk', kin_head(k, True), MX, MY)
def were_body(back=False):
    s = S(MW, MH); R = FURG
    for (hip, knee, ank, k) in (((12, 24), (9.6, 28.6), (12, 33), 1), ((17.4, 24), (20.6, 28.6), (18.6, 33), 0)):  # digitigrade legs
        leg(s, hip, knee, ank, R, k, 1.3)
        for dx in (-2, -1, 0, 1): s.p(int(ank[0]) + dx, 34, R[2 + k]); s.p(int(ank[0]) + dx, 35, '#2e2a30') if dx in (-2, 1) else None
    poly(s, [(7, 13), (22, 12), (22.6, 20), (19, 26), (11, 26), (8, 20)], R, 0, (.3, .7))                             # a deep chest under a mane
    poly(s, [(6, 11), (23, 10), (24, 16), (6.6, 17)], FURP, 0)                                                         # the pale mane over the shoulders, the old cloak's fur
    for x in range(7, 23, 2): s.p(x, 17 + (x % 3), FURP[2])
    if not back:
        poly(s, [(10, 19), (19, 19), (19, 24), (10, 24)], LTH, 0); band(s, [(x, 21) for x in range(10, 20)], ['#6a4a30', '#4a3420', '#32241a', '#1e1610'], 0)   # a torn belt and tunic still on it
        s.p(14, 21, '#c8b060'); for_x = [s.p(x, 24, LTH[3]) for x in (10, 13, 17)]
    else:
        for y in range(13, 25, 2): s.p(14 + (y % 4 == 1), y, R[2])
    limb(s, 8.6, 14, 6, 20.4, 1.3, R, 1); limb(s, 6, 20.4, 6.6, 25.4, 1.1, R, 1)
    for (x, y) in ((5, 26), (6, 27), (7, 26), (8, 27)): s.p(x, y, '#2e2a30')
    limb(s, 21, 14, 23, 20, 1.3, R, 0); limb(s, 23, 20, 22, 24.6, 1.1, R, 0)
    sun_rim(s, [(x, 10) for x in range(7, 22)], FURP)
    return s
def were_head(kind, back=False):
    s = S(MW, MH); R = {'grey': FURG, 'black': FURK, 'white': FURP}[kind]
    blob(s, 14.4, 7.6, 3.6, 3.4, R)
    poly(s, [(11.4, 6), (12, 1.4), (14, 4.6)], R, 0); poly(s, [(15.6, 4), (17.4, .6), (17.8, 5)], R, 1)             # pricked ears
    if not back:
        poly(s, [(16, 6), (22.6, 8), (22.4, 10.6), (17, 11)], R, 0)                                                    # the muzzle, long
        s.p(22, 8, '#2e2a30'); s.p(17, 6, DARK); lit(s, 18, 6, '#e8f0ff')
        s.line(18, 10, 22, 10, R[3]); lit(s, 19, 11, '#f2eee0'); lit(s, 21, 11, '#f2eee0')
    else:
        for (x, y) in ((12, 9), (14, 10), (16, 9)): s.p(x, y, R[0])
    return s
def were_claws():
    s = S(MW, MH)
    for k in range(4): s.line(21 + k, 25, 22 + k, 28, '#2e2a30'); s.p(22 + k, 28, '#c8c0b0')
    return s
nreg('mb_moon_were', were_body(), MX, MY); nreg('mb_moon_were_bk', were_body(True), MX, MY)
for k in ('grey', 'black', 'white'): nreg('mh_were_' + k, were_head(k), MX, MY); nreg('mh_were_' + k + '_bk', were_head(k, True), MX, MY)
nreg('mw_moon_claws', were_claws(), MX, MY)
def moonwolf():
    wolf(FURG, 'mq_moon_wolf', '#d8e8ff')
    q = SPR.pop('mq_moon_wolf')
    body = [(8, 15), (12, 12), (21, 11), (25, 12.6), (26, 19), (22, 21), (16, 19.4), (11, 19.8), (7.5, 17.5)]
    head = [(22, 12.5), (25.4, 8.2), (28.6, 7.8), (30.4, 9.8), (34.4, 11), (34.2, 13.4), (30, 14), (27, 16.5), (24, 17.5)]
    s = quad(body, head, legset(24, 12, 19, 27, 1.05), FURG, [(8.5, 14.5, 1.2), (5, 16, 1.1), (3, 20.6, .9)])
    poly(s, [(19, 10.6), (26, 9.6), (27, 15), (21, 16)], FURP, 0)                                                      # a pale ruff
    poly(s, [(26.8, 8.4), (27.6, 5.2), (29, 8)], FURG, 0); s.p(29, 10, DARK); lit(s, 30, 10, '#d8e8ff'); s.p(34, 12, '#2e2a30')
    for (x, y) in ((12, 14), (15, 13), (18, 14)): s.p(x, y, FURG[0])
    nreg('mq_moon_wolf', s, QX, QY)
moonwolf()

# ================================================================== the Gaunt
def gaunt_body(back=False):
    s = S(MW, MH); R = GSK
    for (hip, knee, ank, k) in (((12.4, 24), (11.6, 29), (12, 33), 1), ((16.6, 24), (17.4, 29), (17.6, 33), 0)):    # long thin shanks, rag-bound feet
        leg(s, hip, knee, ank, R, k, .75, (int(ank[0]) - 2, 34, 4), GFR)
        band(s, [(x, 32) for x in range(int(ank[0]) - 1, int(ank[0]) + 2)], GFR, k)
    poly(s, [(7, 11.4), (22.4, 11), (24, 24), (21, 31), (17, 28), (12, 31.4), (8, 28.4), (5.6, 24)], GFR, 1 if not back else 0)   # a mantle of rotten furs, ragged
    for (x, y) in ((5, 26), (7, 29), (10, 30), (14, 29), (19, 30), (23, 27)): s.p(x, y, GFR[3])
    for x in range(6, 24, 3): s.line(x, 12, x + 1, 24, GFR[2])
    if not back:
        poly(s, [(11, 13), (18.6, 13), (18.4, 22), (11.4, 22)], R, 1)                                                  # the starved chest, ribs showing
        for y in (15, 17, 19): s.line(12, y, 17, y, R[3])
        band(s, [(x, 21) for x in range(10, 20)], ['#8a6a44', '#644c30', '#46341e', '#2c2014'], 0)
    for (x, y) in ((6, 11), (8, 10), (21, 10), (23, 11)): s.p(x, y, '#f4f8fc')                                        # snow on the shoulders
    limb(s, 9, 14, 6.6, 21, .7, R, 1); limb(s, 6.6, 21, 7, 27, .6, R, 1)                                               # long arms to the knee, claw-hands
    for (x, y) in ((6, 28), (7, 29), (8, 28)): s.p(x, y, R[3])
    limb(s, 20.6, 14, 22.6, 21, .7, R, 0); limb(s, 22.6, 21, 22, 26.6, .6, R, 0)
    return s
def gaunt_head(kind, back=False):
    s = S(MW, MH); R = GSK
    for (x0, y0, x1, y1) in ((12, 6, 10, 14), (13, 5, 11, 13), (18, 6, 19, 13)): limb(s, x0, y0, x1, y1, .6, HAIRW, 0 if x1 < 15 else 1)   # lank white hair
    poly(s, [(12.6, 5.6), (17.6, 5), (18.4, 9), (17.4, 13), (13.6, 13.4), (12.4, 9)], R if not back else HAIRW, 0)   # a long, starved skull
    if not back:
        lit(s, 14, 8, ICE_EYE2); lit(s, 17, 8, ICE_EYE2); s.p(14, 9, DARK); s.p(17, 9, DARK)                            # cold blue eyes
        s.line(14, 11, 17, 11, R[3]); lit(s, 15, 12, '#e8e4d8'); lit(s, 16, 12, '#e8e4d8')                               # bared teeth
        for (x, y) in ((13, 10), (18, 10)): s.p(x, y, R[3])
    if kind == 'hood':
        poly(s, [(11.4, 13), (11.6, 5.6), (14.6, 2.6), (18.6, 3.4), (20, 7), (19.6, 13)], GFR, 1 if not back else 0)
        if not back: poly(s, [(13, 6), (18, 5.6), (18, 13), (13, 13)], R, 1); lit(s, 14, 8, ICE_EYE2); lit(s, 17, 8, ICE_EYE2)
    elif kind == 'crown':
        for x in range(12, 19): s.p(x, 5, RUST[1]); s.p(x, 4, RUST[2]) if x % 2 else s.p(x, 3, RUST[0])
    return s
nreg('mb_gaunt_body', gaunt_body(), MX, MY); nreg('mb_gaunt_body_bk', gaunt_body(True), MX, MY)
for k in ('lank', 'hood', 'crown'): nreg('mh_gaunt_' + k, gaunt_head(k), MX, MY); nreg('mh_gaunt_' + k + '_bk', gaunt_head(k, True), MX, MY)
def breath(s, x, y, i):
    y -= 3 + (i % 3)*2
    for k in range(6): a = k*1.1 + i; s.p(int(x + math.cos(a)*(1 + k*.4)), int(y + math.sin(a)*(1 + k*.25)), ['#e8f4ff', '#c4dcf0', '#a0bcd8'][k % 3])
    lit(s, x, y, ICE_EYE2)
swarm('ms_gaunt_breath', breath); NORTH368.append('ms_gaunt_breath')

# ================================================================== the Finfolk (sealskin and whalebone, the user's note)
def fin_body(back=False):
    s = S(MW, MH)
    for (hip, knee, ank, k) in (((12, 25), (11.6, 29.5), (11.6, 33), 1), ((17, 25), (17.6, 29.5), (17.6, 33), 0)):
        leg(s, hip, knee, ank, SEAL, k, 1.2, (int(ank[0]) - 2, 34, 4), ['#7a5a3e', '#5a422e', '#3e2e20', '#281e16'])
        band(s, [(x, 31) for x in range(int(knee[0]) - 1, int(knee[0]) + 3)], FCR, k)
    poly(s, [(7.6, 12.6), (21.6, 12.4), (23.4, 26), (20, 30.6), (15, 28), (10, 30.6), (6.4, 26)], SEAL, 1 if not back else 0)   # a sealskin mantle, sleek, its hem in tails
    for x in range(7, 24, 4): s.line(x, 13, x, 27, SEAL[0 if x < 14 else 2])                                          # the skins' seams, sewn with sinew
    poly(s, [(7.4, 11), (22, 10.6), (22.6, 15), (7.6, 15.4)], FCR, 0)                                                    # a collar of pale fur
    if not back:
        poly(s, [(10.6, 15), (19, 15), (19.4, 25), (10.6, 25)], SEAL, 0)
        for (x, y) in ((11, 17), (13, 18), (15, 18), (17, 17), (19, 17)): s.p(x, y, WBN[0]); s.p(x, y + 1, WBN[2])     # a necklace of whalebone teeth
        band(s, [(x, 23) for x in range(10, 20)], LTH, 0); s.p(14, 23, WBN[0]); s.p(15, 23, WBN[1])                    # a belt with a bone buckle
        limb(s, 9.6, 16, 7.6, 22, 1.0, SEAL, 1); limb(s, 7.6, 22, 8, 25, .9, FSK, 1)
        limb(s, 20, 16, 21, 21, 1.0, SEAL, 0); limb(s, 21, 21, 20.6, 24.4, .9, FSK, 0)
        band(s, [(x, 21) for x in range(19, 23)], WBN, 0)                                                              # a bone bracer
    else:
        for (x, y) in ((8, 14), (12, 13), (17, 13), (21, 14)): s.p(x, y, FCR[2])
        s.line(15, 15, 15, 27, SEAL[3])
    sun_rim(s, [(x, 10) for x in range(6, 24)], FCR)
    return s
def fin_head(kind, back=False):
    s = S(MW, MH)
    blob(s, 15, 8.8, 3.0, 3.4, FSK if not back else HRD)
    if not back:
        poly(s, [(12.4, 13), (13, 9), (17.6, 9), (18.4, 13)], HRD, 1)                                                  # a dark beard
        s.p(16, 8, DARK); lit(s, 17, 8, '#9ad8e8'); s.line(16, 6, 18, 6, HRD[1])                                        # sea-pale eyes
    if kind == 'knot':                                                                                                # dark hair in a top-knot
        blob(s, 15, 5.6, 3.0, 1.6, HRD, 0); blob(s, 15, 2.8, 1.4, 1.3, HRD, 0); s.p(15, 3, WBN[1])
    elif kind == 'braid':                                                                                             # long braids threaded with bone beads
        for x in (11, 19):
            for y in range(7, 16): s.p(x, y, HRD[1 if x < 15 else 2]); s.p(x, y, WBN[1]) if y % 4 == 0 else None
        blob(s, 15, 5.4, 3.2, 1.6, HRD, 0)
    else:                                                                                                             # a crest of whalebone points over the brow
        blob(s, 15, 5.6, 3.0, 1.6, HRD, 0)
        for (x, h) in ((12, 3), (14, 5), (16, 5), (18, 3)): poly(s, [(x - .6, 5), (x, 5 - h), (x + .6, 5)], WBN, 0 if x < 15 else 1)
    return s
def fin_spear():
    s = S(MW, MH)
    s.line(21, 34, 21, 4, WD[1]); s.line(22, 34, 22, 6, WD[2])                                                         # a long shaft of driftwood
    poly(s, [(20.4, 5), (21.6, -1), (23, 5), (21.6, 7)], WBN, 0); s.p(21, 1, WBN[0])                                   # a whalebone point, barbed
    for y in (6, 8): s.p(23, y, WBN[2]); s.p(20, y + 1, WBN[1])
    band(s, [(21, y) for y in (9, 10)] + [(22, y) for y in (9, 10)], HMP, 0)
    return s
nreg('mb_fin_body', fin_body(), MX, MY); nreg('mb_fin_body_bk', fin_body(True), MX, MY)
for k in ('knot', 'braid', 'crest'): nreg('mh_fin_' + k, fin_head(k), MX, MY); nreg('mh_fin_' + k + '_bk', fin_head(k, True), MX, MY)
nreg('mw_fin_spear', fin_spear(), MX, MY)
def seal():
    s = S(QW, QH); R = SEAL
    poly(s, [(4, 24), (9, 18), (17, 16), (25, 17), (29, 21), (28, 26), (19, 27), (8, 27)], R, 0, (.25, .6))            # a heavy grey bull seal, hauled up on its flippers
    poly(s, [(25, 17), (29, 13), (32.6, 13.4), (34.4, 16), (33, 19), (29.4, 20.6)], R, 0, (.4, .8))
    for (x, y) in ((10, 21), (14, 20), (18, 21), (12, 24), (20, 24)): s.p(x, y, R[2])                                  # dappled
    s.p(31, 15, DARK); lit(s, 32, 15, '#c8e0f0'); s.p(34, 17, '#2a2830'); s.line(32, 18, 34, 18, R[3])
    for (x, y) in ((33, 17), (34, 18)): s.p(x, y, '#e8e4d8')                                                            # whiskers
    poly(s, [(22, 24), (24, 27.6), (19, 27.6)], R, 1); poly(s, [(4, 24), (1, 22), (2, 27), (6, 27)], R, 1)              # a fore-flipper, the tail-flippers
    nreg('mq_fin_seal', s, QX, QY)
seal()
def skua(s, x, y, i):
    y -= 4 + (i % 3)*2; up = i % 2
    rows = (["W.....W", "WW.b.WW", ".WWbWW.", "...b..."] if up else ["WWW.WWW", ".WWbWW.", "..WbW..", "...b..."])
    s.stamp(x - 3, y - 3, rows, {'W': '#8a7a6c' if i % 3 else '#6a5c52', 'b': '#e8e0d0'}); s.p(x + 1, y - 1, '#f0d060')
swarm('ms_fin_skuas', skua); NORTH368.append('ms_fin_skuas')

# ================================================================== the Aurora Host
def light_body(back=False):
    s = S(MW, MH)
    for (x0, y0, x1, y1, R) in ((9, 14, 2, 22, AUG), (9, 18, 4, 30, AUV), (20, 14, 27, 23, AUG), (20, 18, 26, 31, AUV)):   # streamers of light about it
        limb(s, x0, y0, x1, y1, 1.3, R, 1 if x1 < 15 else 0)
    poly(s, [(10.6, 13), (19, 12.6), (20, 19), (21.6, 29), (19, 34), (11, 34), (8.4, 29), (10, 19)], AUG, 0, (.3, .66))   # a gown of light falling in folds
    for i, x in enumerate((10, 13, 16, 19)): limb(s, x + .4, 21, x + (x - 15)*.25 + (i % 2), 34, .8, AUV if i % 2 else AUG, 1 if x > 15 else 0)   # strands of light to the ground
    if back:                                                                                                             # its back: the light gathered down a spine and over the shoulders, no star
        limb(s, 15, 13.4, 15, 31, 1.4, AUV, 1); limb(s, 11, 14.4, 15, 19, .8, AUV, 1); limb(s, 19, 14.4, 15, 19, .8, AUV, 0)
        for y in range(15, 30, 3): s.p(15, y, AUG[0])
    if not back:
        for (x, y, c) in ((14, 16, STAR_E[1]), (15, 16, STAR_E[0]), (15, 15, STAR_E[1]), (15, 17, STAR_E[1]), (16, 16, STAR_E[1]), (13, 16, STAR_E[3]), (17, 16, STAR_E[3]), (15, 14, STAR_E[3]), (15, 18, STAR_E[3])): lit(s, x, y, c)   # the star at its heart
    limb(s, 10, 14.6, 7.4, 21, .8, AUG, 1); limb(s, 7.4, 21, 7, 25, .7, AUV, 1)
    limb(s, 19.6, 14.6, 21.6, 20.6, .8, AUG, 0); limb(s, 21.6, 20.6, 21, 24.4, .7, AUV, 0)
    return s
def light_head(kind, back=False):
    s = S(MW, MH)
    for (x0, y0, x1, y1, R) in ((13, 6, 7, 3, AUG), (13, 8, 6, 10, AUV), (17, 6, 23, 3, AUV), (17, 8, 24, 11, AUG)): limb(s, x0, y0, x1, y1, .8, R, 0 if x1 < 15 else 1)   # hair of streaming light
    blob(s, 15, 8.8, 2.8, 3.4, AUG)
    if not back: lit(s, 14, 8, '#ffffff'); lit(s, 17, 8, '#ffffff')                                                     # a calm faceless face, two points of light
    if kind == 'star': lit(s, 15, 4, STAR_E[0]); lit(s, 14, 4, STAR_E[2]); lit(s, 16, 4, STAR_E[2]); lit(s, 15, 3, STAR_E[2])
    elif kind == 'crown':
        for (x, h) in ((12, 3), (13.6, 5), (15, 6), (16.4, 5), (18, 3)): s.line(int(x), 5, int(x), 5 - h, '#f8f0b0'); s.no.add((int(x), 5 - h))
    else: poly(s, [(11.6, 12), (12, 5), (15, 3.4), (18, 5), (18.4, 12)], AUV, 1); lit(s, 15, 8, '#ffffff') if not back else None
    return s
def light_glow():
    s = S(MW, MH)
    for (x, y, c) in ((21, 24, '#ffffff'), (22, 24, AUG[0]), (21, 23, AUG[1]), (21, 25, AUG[1]), (20, 24, AUG[1]), (22, 23, AUV[1]), (22, 25, AUV[1])): lit(s, x, y, c)   # light gathered in the near hand
    return s
nreg('mb_aurora_body', light_body(), MX, MY); nreg('mb_aurora_body_bk', light_body(True), MX, MY)
for k in ('veil', 'star', 'crown'): nreg('mh_aurora_' + k, light_head(k), MX, MY); nreg('mh_aurora_' + k + '_bk', light_head(k, True), MX, MY)
nreg('mw_aurora_glow', light_glow(), MX, MY)
def glimmer(s, x, y, i):
    y -= 4 + (i % 3)*2; R = AUG if i % 2 else AUV
    for (dx, dy) in ((0, 0), (1, 0), (0, 1), (-1, 0), (0, -1)): s.p(x + dx, y + dy, R[1])
    lit(s, x, y, '#ffffff'); s.p(x - 1, y + 2, R[2]); s.p(x + 1, y + 3, R[3])
swarm('ms_aurora_glimmer', glimmer); NORTH368.append('ms_aurora_glimmer')

# ================================================================== the masters, each at its own size
def shardheart(back=False):
    """a colossus of plates hanging in the air round a burning core, no legs: its two curled claws of plates reach the
    ground, shards drift about it (01b)"""
    W0, H0 = 72, 80; s = S(W0, H0); cx, cy = 36, 30
    for (sx, k) in ((-1, 1), (1, 0)):                                                                                  # the claws first, below and either side
        x0 = cx + sx*20
        for i in range(5): blob(s, x0 + sx*(2 + i*1.6), 42 + i*4.2, 5.2 - i*.3, 4.0, PLT, k)                                # the forearm in stacked plates, down to the ground
        for i in range(5): blob(s, x0 + sx*(9 + i*1.6) - sx*(i > 2)*(i - 2)*3.4, 62 + min(i, 2)*3.6 - (i > 2)*(i - 2)*4, 3.8 - i*.3, 3.2, PLT, k)   # the claw curling back up
        shard(s, x0 - sx*2, 46, 9, CRY, k, 2.0); shard(s, x0 + sx*3, 60, 7, CRY, k, 1.6)
    ring = [(-17, -6, 11, 0), (17, -6, 11, 1), (-12, -16, 10, 0), (12, -16, 10, 1), (0, -21, 12, 0), (-19, 8, 10, 0), (19, 8, 10, 1), (-9, 15, 9, 0), (9, 15, 9, 1)]
    if back: ring = ring + [(0, 0, 13, 1)]
    for (dx, dy, h, k) in ring:                                                                                        # great faceted plates about the core
        poly(s, [(cx + dx - h*.55, cy + dy + h*.35), (cx + dx - h*.2, cy + dy - h*.55), (cx + dx + h*.5, cy + dy - h*.3), (cx + dx + h*.45, cy + dy + h*.45), (cx + dx, cy + dy + h*.6)], PLT, k)
        s.line(int(cx + dx - h*.2), int(cy + dy - h*.5), int(cx + dx), int(cy + dy + h*.5), PLT[0 if k == 0 else 3])
    if not back:
        for y in range(cy - 10, cy + 11):
            for x in range(cx - 9, cx + 10):
                d = math.hypot((x - cx)/8.5, (y - cy)/9.5)
                if d < 1: lit(s, x, y, CORE_E[0] if d < .28 else CORE_E[1] if d < .52 else CORE_E[2] if d < .78 else CORE_E[3])
        for (x, y) in ((cx - 3, cy - 6), (cx + 4, cy - 2), (cx - 1, cy + 5)): lit(s, x, y, '#ffffff')
    poly(s, [(cx - 5, cy - 24), (cx - 2, cy - 33), (cx + 1, cy - 38), (cx + 4, cy - 32), (cx + 6, cy - 24)], PLT, 0)      # its crest, a peaked plate with a slit of light
    if not back:
        for y in range(cy - 34, cy - 25): lit(s, cx + 1, y, CORE_E[1])
    for (x, y, h, k) in ((cx - 14, cy - 22, 9, 0), (cx + 15, cy - 22, 9, 1), (cx - 24, cy - 6, 7, 0), (cx + 25, cy - 6, 7, 1)): shard(s, x, y, h, CRY, k, 2.2)
    for (x, y) in ((6, 16), (66, 18), (4, 40), (68, 42), (cx, 2), (14, 4), (58, 6)): shard(s, x, y, 6, CRY, 0, 1.4)       # shards drifting in the air about it
    return s
nreg('mg_shard_heart', shardheart(), 36, 78); nreg('mg_shard_heart_bk', shardheart(True), 36, 78)
def stormmother(back=False):
    W0, H0 = 68, 66; s = S(W0, H0); cx = 34
    for (sx, k) in ((-1, 1), (1, 0)):                                                                                  # great wings raised and spread, feather by feather
        sh = (cx + sx*7, 22)
        poly(s, [sh, (cx + sx*20, 8), (cx + sx*30, 4), (cx + sx*24, 18), (cx + sx*12, 28)], WNG, k)                     # the coverts
        for i in range(8):                                                                                             # the long flight feathers fanning down and out
            a = math.radians(-70 + i*17); L = 26 - abs(i - 3)*1.6
            x1, y1 = cx + sx*(20 + math.cos(a)*L*.55 + i*1.2), 12 + math.sin(a)*L*.35 + i*4.6
            limb(s, cx + sx*(14 + i*1.6), 10 + i*2.6, x1, y1 + 14, 1.7, WNG, k + (i % 2)); s.p(int(x1), int(y1 + 15), WNG[3])
        for i in range(4): s.line(int(cx + sx*(9 + i*4)), 12 + i*2, int(cx + sx*(14 + i*4)), 20 + i*2, WNG[0 if k == 0 else 2])
    poly(s, [(26, 22), (42, 22), (44, 40), (50, 60), (18, 60), (24, 40)], GOWN, 0, (.3, .66))                           # a long gown, torn into tatters at its hem
    for x in range(18, 50, 3): poly(s, [(x, 59), (x + 1.4, 65 - (x % 4)), (x + 3, 59)], GOWN, 1 if x > 34 else 0)
    for x in (28, 32, 36, 40): s.line(x, 36, x + (x - 34)//3, 58, GOWN[2])
    for (x, y) in ((22, 48), (30, 52), (40, 50), (45, 56)): s.line(x, y, x + 2, y + 6, '#e4dcf0')                        # pale rents in it
    if not back:
        poly(s, [(26, 20), (42, 20), (43, 26), (25, 26)], ['#a8907a', '#806a58', '#5a4a40', '#3a302c'], 0)             # a mantle of brown feathers at the shoulders
        for x in (27, 31, 35, 39): blob(s, x, 34, 1.4, 1.2, SKUL, 0); s.p(x, 34, DARK)                                  # a girdle of bird skulls
        limb(s, 26, 24, 18, 34, 1.2, SKH, 1); limb(s, 42, 24, 50, 33, 1.2, SKH, 0)                                     # arms out, taloned
        for (x, y) in ((16, 35), (17, 36), (15, 34), (51, 34), (52, 35), (53, 33)): s.p(x, y, '#3e3446')
    for (x0, y0, x1, y1) in ((31, 14, 20, 18), (31, 16, 22, 24), (37, 14, 46, 16), (37, 15, 48, 22)): limb(s, x0, y0, x1, y1, .9, HAIRW, 0 if x1 < 34 else 1)   # white hair on the wind
    blob(s, 34, 15, 3.6, 4.2, SKH if not back else HAIRW)
    if not back: lit(s, 33, 14, '#e8e0ff'); lit(s, 36, 14, '#e8e0ff'); s.line(33, 18, 35, 18, SKH[3])
    for (x, y) in ((28, 9), (31, 7), (34, 6), (37, 7), (40, 9)): blob(s, x, y, 1.8, 1.5, SKUL, 0 if x < 34 else 1); s.p(x, y + 1, DARK) if not back else None   # her crown of skulls and feathers
    for (x0, x1) in ((26, 24), (42, 45)): s.line(x0, 9, x1, 3, '#6a6a7a')
    return s
nreg('mg_storm_mother', stormmother(), 34, 64); nreg('mg_storm_mother_bk', stormmother(True), 34, 64)
def elderstag():
    W0, H0 = 84, 60; s = S(W0, H0)
    for (x, k) in ((22, 1), (36, 1), (50, 1)): jleg(s, x, 40, x - 4, 46, x - 8, 57, BARKN, 1)                           # the far legs, like roots
    poly(s, [(8, 40), (14, 24), (32, 16), (52, 18), (62, 30), (60, 44), (44, 48), (16, 48)], BARKN, 0, (.3, .7))       # a shell of bark, ridged and carved
    for (x0, y0, x1, y1) in ((18, 26, 30, 44), (34, 20, 40, 46), (48, 22, 50, 44)): s.line(x0, y0, x1, y1, BARKN[3])
    for i in range(10): a = i*.6; s.p(int(30 + math.cos(a)*i*.8), int(32 + math.sin(a)*i*.6), BARKN[0])                # a spiral carved in it
    for x in range(12, 60, 2):                                                                                          # moss hanging from its back
        for y in range(18 + abs(x - 34)//4, 22 + abs(x - 34)//4 + (x % 5)): s.p(x, y, MOSN[(x + y) % 3])
    poly(s, [(58, 26), (70, 22), (78, 30), (76, 38), (66, 40), (58, 38)], BPLT, 0)                                     # the head plate, a beak of a mouth
    poly(s, [(74, 32), (82, 36), (76, 40)], BPLT, 1); s.p(68, 28, DARK); lit(s, 69, 28, '#f0c050')
    for (x0, y0, x1, y1) in ((64, 22, 52, 2), (58, 12, 44, 8), (55, 7, 56, 0), (50, 5, 44, 1), (68, 22, 76, 2), (72, 12, 82, 6), (75, 6, 72, 0), (78, 4, 83, 1), (61, 16, 50, 16)):   # antlers like oak boughs, hung with moss
        limb(s, x0, y0, x1, y1, 1.6, ANT, 0 if x1 < 66 else 1)
    for (x, y) in ((54, 8), (55, 11), (62, 12), (76, 10), (73, 4), (51, 3)):
        for d in range(3): s.p(x, y + d, MOSN[d])
    for (x, k) in ((26, 0), (42, 0), (56, 0)): jleg(s, x, 44, x + 3, 50, x + 6, 58, BARKN, 0)
    nreg('mgc_beetle_elderstag', s, 40, 57)
elderstag()
def greymother():
    """a great she-wolf, deep-chested and long-furred, her head thrown back howling, a collar of fangs at her throat (04)"""
    W0, H0 = 80, 66; s = S(W0, H0); R = FURP
    for (x0, y0, x1, y1, w) in ((16, 38, 8, 46, 4.6), (8, 46, 5, 55, 4.0), (5, 55, 9, 60, 3.0)): limb(s, x0, y0, x1, y1, w, R, 1)   # a heavy brush of a tail
    for (x, k) in ((24, 1), (50, 1)): limb(s, x, 44, x - 1, 56, 3.8, R, k); limb(s, x - 1, 56, x - 1, 63, 3.0, R, k)  # the far legs
    blob(s, 30, 38, 16, 10, R, 0); blob(s, 48, 36, 12, 12, R, 0)                                                        # the long body, deep in the chest
    blob(s, 55, 26, 8, 10, R, 0)                                                                                        # the neck and mane, thick and raised
    for i in range(9):                                                                                                  # the mane's long fur in locks, falling forward and down
        x, y = 50 + i*1.4, 18 + i*3; poly(s, [(x - 2, y), (x + 4 - i*.2, y + 4), (x - 1, y + 5)], R, 0 if i < 5 else 1)
    for x in range(16, 56, 3): poly(s, [(x - 1.6, 46 + (x % 2)), (x, 52 - (x % 3)), (x + 1.6, 46)], R, 1)             # the shag hanging from her belly
    for x in range(18, 48, 3): poly(s, [(x - 1.8, 30), (x + 1, 25 - (x % 3)), (x + 2, 30)], R, 0)                      # the long fur standing on her back
    blob(s, 63, 14, 5.6, 5, R, 0, )                                                                                    # the head thrown back
    poly(s, [(64, 9), (73, 2), (76, 3), (70, 11)], R, 0); poly(s, [(66, 14), (75, 8), (76, 10), (69, 16)], R, 1)         # the muzzle open to the sky, upper jaw and lower
    s.line(70, 9, 75, 5, '#5a3a44'); s.p(75, 4, '#f0ece0'); s.p(74, 8, '#f0ece0'); s.p(76, 3, '#2e2a30')
    poly(s, [(58, 10), (57, 3), (61, 8)], R, 1); poly(s, [(61, 8), (62, 2), (64, 8)], R, 0)                           # ears laid back
    s.p(65, 11, DARK); lit(s, 66, 11, '#e8f0ff')
    for (x, y) in ((52, 30), (55, 32), (58, 33), (61, 32), (63, 29)):                                                   # the collar of great fangs
        s.p(x, y, LTH[2]); s.p(x, y - 1, LTH[1]); poly(s, [(x - .9, y + 1), (x, y + 5), (x + .9, y + 1)], WBN, 0)
    for (x, k) in ((32, 0), (56, 0)): limb(s, x, 44, x + 1, 56, 4.0, R, k); limb(s, x + 1, 56, x + 1, 63, 3.2, R, k)   # the near legs, heavy-pawed
    for x in (28, 30, 32, 34, 36, 54, 56, 58, 60): s.p(x, 64, '#2e2a30')
    sun_rim(s, [(x, 28) for x in range(18, 50)], R)
    nreg('mgq_moon_greymother', s, 40, 64)
greymother()
def hollowjarl(back=False):
    W0, H0 = 50, 62; s = S(W0, H0); cx = 25
    for (x, k) in ((19, 1), (31, 0)):
        limb(s, x, 44, x, 56, 2.6, GSK, k); band(s, [(xx, y) for y in range(53, 58) for xx in range(x - 4, x + 4)], GFR, k)   # wrapped legs, great bare feet
        for dx in range(-4, 5): s.p(x + dx, 59, GSK[2 + k]); s.p(x + dx, 60, '#3e3a3c') if dx % 2 else None
    poly(s, [(4, 18), (46, 16), (48, 40), (44, 54), (34, 50), (25, 56), (16, 50), (6, 54), (2, 40)], GFR, 1 if not back else 0)   # a great mantle of rotten furs, snow on it
    for x in range(6, 46, 3): s.line(x, 19, x + (x % 2), 50, GFR[2])
    for (x, y) in ((8, 17), (10, 16), (14, 17), (36, 16), (40, 17), (43, 18), (6, 30), (46, 34)): s.p(x, y, '#f4f8fc'); s.p(x + 1, y, '#dce8f2')
    if not back:
        poly(s, [(16, 22), (34, 22), (34, 44), (16, 44)], ['#a89a7c', '#7e705a', '#5a5044', '#3c3630'], 0)              # a ragged surcoat, a gold-bossed baldric
        band(s, [(x, 40) for x in range(15, 36)], LTH, 0); band(s, [(x, x - 6) for x in range(18, 32)], RUST, 0)
        blob(s, 16, 22, 2, 2, RUST, 0); s.p(24, 40, RUST[0]); s.p(25, 40, RUST[1])
    limb(s, 8, 22, 8, 34, 1.6, GSK, 1); limb(s, 8, 34, 9, 40, 1.4, GSK, 1)                                             # a long arm, a clawed hand
    for (x, y) in ((8, 41), (9, 42), (10, 41)): s.p(x, y, GSK[3])
    poly(s, [(39, 6), (41, 6), (41, 52), (39, 52)], RUST, 0); poly(s, [(36, 50), (44, 50), (44, 52), (36, 52)], RUST, 1)   # a great rusted sword, point down
    blob(s, 40, 4, 1.6, 1.4, RUST, 0); limb(s, 42, 22, 41, 30, 1.6, GSK, 0); blob(s, 41, 31, 2.4, 2.0, GSK, 0)
    for (x0, y0, x1, y1) in ((20, 10, 17, 22), (22, 12, 21, 26), (29, 12, 30, 26), (31, 10, 33, 22)): limb(s, x0, y0, x1, y1, .8, HAIRW, 0 if x1 < 25 else 1)   # long white beard and hair
    poly(s, [(20, 6), (30, 6), (31, 14), (28, 18), (22, 18), (19, 14)], GSK if not back else HAIRW, 0)
    if not back:
        lit(s, 22, 11, ICE_EYE2); lit(s, 28, 11, ICE_EYE2); s.p(22, 12, DARK); s.p(28, 12, DARK); s.line(23, 15, 27, 15, DARK)
    for x in range(19, 32): s.p(x, 6, RUST[0] if x % 3 else RUST[1]); s.p(x, 5, RUST[1])                               # a crown of old gold
    for x in (19, 22, 25, 28, 31): s.p(x, 3, RUST[0]); s.p(x, 4, RUST[0])
    return s
nreg('mg_gaunt_jarl', hollowjarl(), 25, 60); nreg('mg_gaunt_jarl_bk', hollowjarl(True), 25, 60)
def finwife(back=False):
    W0, H0 = 52, 66; s = S(W0, H0); cx = 24
    for (x0, y0, x1, y1) in ((20, 10, 6, 20), (20, 12, 4, 30), (20, 14, 8, 40), (28, 10, 40, 18), (28, 12, 44, 26)): limb(s, x0, y0, x1, y1, 1.3, HAIRW, 0 if x1 < 24 else 1)   # long white hair on the sea wind
    poly(s, [(14, 20), (34, 20), (38, 40), (44, 62), (24, 64), (4, 62), (10, 40)], SEAL, 0, (.3, .66))                  # a gown of sealskins, layered like scales
    for y in range(26, 62, 4):
        for x in range(12 - (y - 26)//6, 38 + (y - 26)//6, 4): s.line(x, y, x + 2, y + 2, SEAL[0 if x < cx else 2])
    poly(s, [(12, 18), (36, 18), (38, 26), (10, 26)], FCR, 0)                                                            # a mantle of pale fur and whalebone
    for x in range(13, 37, 3): poly(s, [(x - .8, 26), (x, 31), (x + .8, 26)], WBN, 0)                                  # whalebone points hanging from it
    if not back:
        band(s, [(x, 38) for x in range(14, 34)], LTH, 0); blob(s, 24, 38, 1.8, 1.6, WBN, 0)                           # a belt with a bone clasp
        limb(s, 14, 22, 10, 34, 1.4, FSK, 1); limb(s, 34, 22, 38, 30, 1.4, FSK, 0)
    s.line(40, 64, 40, 6, WD[1]); s.line(41, 64, 41, 8, WD[2])                                                          # a whalebone trident
    poly(s, [(35, 8), (36, 0), (37, 8)], WBN, 0); poly(s, [(39, 6), (40.5, -2), (42, 6)], WBN, 0); poly(s, [(44, 8), (45, 0), (46, 8)], WBN, 1)
    s.line(36, 8, 45, 8, WBN[2]); blob(s, 38, 30, 2.2, 1.8, FSK, 0)
    blob(s, 24, 12, 3.4, 4.0, FSK if not back else HAIRW)
    if not back: s.p(23, 11, DARK); lit(s, 24, 11, '#9ad8e8'); s.p(26, 11, DARK); lit(s, 27, 11, '#9ad8e8'); s.line(23, 15, 26, 15, FSK[3])
    for (x, h) in ((19, 4), (21, 7), (24, 9), (27, 7), (29, 4)): poly(s, [(x - .8, 8), (x, 8 - h), (x + .8, 8)], WBN, 0 if x < 24 else 1)   # a crown of whalebone and shell
    lit(s, 24, 6, '#c8f0ff')
    return s
nreg('mg_fin_wife', finwife(), 24, 64); nreg('mg_fin_wife_bk', finwife(True), 24, 64)
def crownedlight(back=False):
    W0, H0 = 56, 68; s = S(W0, H0); cx = 28
    for (x0, y0, x1, y1, R) in ((22, 18, 4, 30, AUG), (22, 24, 2, 50, AUV), (34, 18, 52, 28, AUV), (34, 24, 54, 48, AUG), (24, 40, 8, 64, AUG), (32, 40, 48, 64, AUV)):   # streamers of the lights
        limb(s, x0, y0, x1, y1, 2.2, R, 1 if x1 < cx else 0)
    poly(s, [(20, 22), (36, 22), (38, 36), (44, 64), (28, 66), (12, 64), (18, 36)], AUG, 0, (.3, .66))
    for i, x in enumerate(range(14, 44, 4)): limb(s, x + (x - cx)*.1, 34, x + (x - cx)*.35 + (i % 2)*2, 65, 1.4, AUV if i % 2 else AUG, 1 if x > cx else 0)   # the gown falls in strands of light
    if not back:
        for (x, y, c) in ((28, 28, STAR_E[0]), (27, 28, STAR_E[1]), (29, 28, STAR_E[1]), (28, 27, STAR_E[1]), (28, 29, STAR_E[1]), (26, 28, STAR_E[3]), (30, 28, STAR_E[3]), (28, 25, STAR_E[3]), (28, 31, STAR_E[3]), (25, 28, STAR_E[3]), (31, 28, STAR_E[3])): lit(s, x, y, c)
        limb(s, 20, 24, 10, 32, 1.3, AUG, 1); limb(s, 36, 24, 46, 32, 1.3, AUG, 0)                                     # arms open
        for (x, y) in ((8, 33), (48, 33)): lit(s, x, y, '#ffffff')
    for (x0, y0, x1, y1, R) in ((26, 12, 16, 20, AUG), (30, 12, 40, 22, AUV), (26, 14, 18, 30, AUV)): limb(s, x0, y0, x1, y1, 1.0, R, 0 if x1 < cx else 1)
    blob(s, 28, 15, 3.4, 4.0, AUG)
    if not back: lit(s, 27, 15, '#ffffff'); lit(s, 30, 15, '#ffffff')
    for (x, h) in ((21, 5), (23, 8), (25, 11), (28, 14), (31, 11), (33, 8), (35, 5)):                                   # a crown of rays
        for d in range(h): lit(s, x + (x - 28)*d//14, 11 - d, '#fff6c0' if d < h - 1 else '#ffffff')
    return s
nreg('mg_aurora_crown', crownedlight(), 28, 66); nreg('mg_aurora_crown_bk', crownedlight(True), 28, 66)
