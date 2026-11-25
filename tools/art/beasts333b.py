# The great beasts and the giants beyond the lair redrawn (iq-m5-333b; the user, 24 Nov: the Thornback "is ugly"). Every
# one built as a real creature is built, in three dimensions with tools/art/beastkit333b.py (tubes of varying girth along
# a spine, jointed legs, balls, flat plates for wings, ears and fins), seen side-on with a quarter-turn towards the eye
# (the beasts, on their gaits: the bottom third of the box the legs, the front pair right of the middle, the head the
# right third, as view/rig.js gaitParts cuts them) and face on (the giants), and each from behind ('<name>_bk', the rump
# or the back towards the eye, walking away up the screen). Each on its own canvas and anchor as before, replaced in
# place in the atlas (so nothing moves) and the beasts' backs appended. Hue-shifted ramps lightest first, banded light
# from the upper left, a coloured outline, emissives unoutlined (the pixel-world-design skill).
#
# Exec'd last by sprites.py (after canines330c.py, which drew Greymaw before); or run on its own to preview:
#   python3 tools/art/beasts333b.py <out.png> [names]     (a sheet at 4x, fronts and backs)
import math, os, sys
_here = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '/home/claude/ironquill/tools/art'
if 'BK_HERE' in globals(): _here = BK_HERE
sys.path.insert(0, _here)
from beastkit333b import Model, View, render, sheet, rgb

class V0:
    def __init__(v, yaw, pitch): v.yaw, v.pitch = yaw, pitch
FRONT = V0(-.24, .34)                 # side-on, its head a little towards the eye
BACK = V0(1.0, .42)                   # walking away up the screen: the rump towards the eye, the head beyond
FACE = V0(.22, .30)                   # a giant face on, a little turned
BEHIND = V0(math.pi + .22, .30)       # a giant from behind

# ------------------------------------------------------------------ ramps (lightest first; warm lights, cool darks)
BOAR = ['#9c7a62', '#6e5244', '#4a3634', '#2e2228']
BOARD = ['#7a5c4c', '#523c36', '#36282a', '#221a20']      # the dark mane and legs
QUILL = ['#f4e6c6', '#cbb08a', '#8e7460', '#5a4642']
QTIP = ['#3e2e2a', '#2e2224', '#22191c', '#1a1418']
TUSK = ['#fbf2dc', '#d8c6a2', '#a08c70', '#665646']
HOOF = ['#5a4a46', '#3c3036', '#2a2228', '#1c161c']
SNOUT = ['#8e665c', '#6a4840', '#4a3034', '#2e1e24']
WOLF = ['#d2d2cc', '#a2a4a4', '#72767e', '#4a4c58']
WOLFD = ['#8e9294', '#62666e', '#44465a', '#2c2c3a']
WOLFU = ['#f0ece2', '#c8c4b8', '#969288', '#66646e']
NOSE = ['#5a4e56', '#3a323c', '#262028', '#1a141c']
MIRE = ['#8eac6a', '#5e7e4c', '#3c5640', '#24342e']
MBEL = ['#e4dcaa', '#b4ac7e', '#807c62', '#504e46']
MFIN = ['#d8885a', '#a05a3e', '#6a3a30', '#422426']
FINM = ['#e8a070', '#b8704a', '#7c4636', '#4c2a28']
MAM = ['#c6ae94', '#96806c', '#6a5852', '#42383c']
MAMD = ['#a48a74', '#76604e', '#504040', '#322a30']
RIME = ['#f6f8fa', '#cad8e4', '#96aac0', '#62768e']
IVORY = ['#fcf6e6', '#dccfb2', '#a8987c', '#6e6250']
LION = ['#e8cc8e', '#bc985c', '#8a6c3e', '#58442e']
LIONU = ['#f4e4bc', '#d4bc8c', '#a08a64', '#6a5a46']
EAGLE = ['#f6f0e4', '#cec4b4', '#968c80', '#605858']
PINION = ['#a07e5c', '#725842', '#4c3a30', '#302426']
PINL = ['#c8a274', '#98744e', '#6a4e36', '#42302a']
BEAK = ['#fcd86a', '#d8a83e', '#9a7030', '#5e4424']
STAG = ['#ae9470', '#806a50', '#58483c', '#3a302c']
STAGU = ['#d8c6a4', '#aa967a', '#7a6a58', '#4e4440']
BARK = ['#9a8466', '#6c5a46', '#4a3c34', '#2e2626']
LEAF = ['#a8d06a', '#6ea044', '#447638', '#2a4c30']
MOSS = ['#9cbc5c', '#6c8e40', '#46663a', '#2c422e']
ASH = ['#847472', '#5a4e50', '#3c3438', '#262026']
ASHD = ['#6a5c5c', '#463c40', '#2e282e', '#1e1a20']
HORN = ['#d4c4b0', '#a29080', '#706260', '#463c40']
DRG = ['#cc6048', '#963a36', '#622432', '#3c1828']
DRGD = ['#a84a3e', '#74302e', '#4c1e2a', '#2e1220']
DRGB = ['#ecc088', '#bc8a5c', '#845e40', '#4e3632']
MEMB = ['#b0504a', '#7e3438', '#54202e', '#321424']
CLAW = ['#ece2cc', '#bcac92', '#86786a', '#524a4c']
BONE = ['#ece0c0', '#bcae8c', '#867a64', '#524a4e']
SOUL = ['#6a5482', '#4a3c64', '#30284a', '#1e1a32']
CIND = ['#6e6468', '#4e4648', '#363034', '#221e24']
GRAN = ['#aab2b8', '#7e868e', '#5a5e6a', '#3c3e4a']
BRZ = ['#f2cc8e', '#c48e50', '#8a5c34', '#563a24']
IRON = ['#a0a4ae', '#6e727e', '#4a4c58', '#2e2e3a']
CHIT = ['#8e7ea0', '#645874', '#463c52', '#2c2636']
SAC = ['#ece2ca', '#c6b89e', '#968870', '#625646']
EMB = ('#fff4b0', '#ffc24a', '#ff7a2a', '#d84020')

def stretch(m, dy, at):
    """longer legs: everything lifted by dy, the legs below 'at' stretched to meet the ground"""
    f = lambda y: y + dy*min(1., max(0., y)/at)
    for P in m.parts:
        if P['kind'] == 'tube': P['pts'] = [(x, f(y), z, r) for (x, y, z, r) in P['pts']]
        else: P['pts'] = [(x, f(y), z) for (x, y, z) in P['pts']]
    m.glows = [(x, f(y), z, c, o) for (x, y, z, c, o) in m.glows]; m.marks = [([(x, f(y), z) for (x, y, z) in pts], c, P, g, w) for (pts, c, P, g, w) in m.marks]

def leg(m, ramp, pts, z, dk, foot='hoof', footramp=None, tex=None, claw=None):
    """a leg built as a leg is: pts [(x, y, r) hip or shoulder, knee or stifle, hock or wrist, foot on the ground]; a thigh
    swelling with muscle, the knee a knuckle of bone, the shin tapering to the joint, the pastern, and the foot by kind:
    a cloven hoof, a pillar's broad pad with its nails, a paw of toes, talons, a dragon's clawed foot"""
    (hx, hy, r0), (kx, ky, r1), (ax, ay, r2), (fx, fy, r3) = pts
    m.tube([(hx, hy, z, r0), (hx*.55 + kx*.45, hy*.55 + ky*.45, z, r0*.92), (kx, ky, z, r1)], ramp, dark=dk, tex=tex, seam=1.2)
    if foot != 'pillar': m.ball(kx + r1*.15, ky, z + .2*(1 if z > 0 else -1), r1*.95, ramp, dark=dk, tex=tex)
    m.tube([(kx, ky, z, r1*.84), (ax, ay, z, r2)], ramp, dark=dk, tex=tex, seam=1.2)
    if foot != 'pillar': m.ball(ax, ay, z, r2*.98, ramp, dark=dk)
    fr = footramp or ramp
    if foot == 'hoof':
        m.tube([(ax, ay, z, r2*.9), (fx, fy + r3*.9, z, r3*.8)], ramp, dark=dk)
        for dz in (-.42, .42):
            m.tube([(fx - r3*.35, r3*.95, z + dz*r3, r3*.62), (fx + r3*.75, r3*.55, z + dz*r3*1.1, r3*.5)], fr, dark=dk, norim=1, hi=fr[0])
    elif foot == 'pillar':
        m.tube([(ax, ay, z, r2), (fx, r3*1.2, z, r3*1.05)], ramp, dark=dk, tex=tex)
        m.tube([(fx - r3*.2, r3*.8, z, r3*1.05), (fx + r3*.3, r3*.75, z, r3*1.0)], fr, dark=dk, norim=1)
        for dz in (-.55, 0, .55): m.glow(fx + r3*1.15, r3*.5, z + dz*r3, claw or '#e8dcc4')
    elif foot == 'paw':
        m.tube([(ax, ay, z, r2*.9), (fx, r3*1.1, z, r3)], ramp, dark=dk, tex=tex)
        m.tube([(fx - r3*.6, r3*.75, z, r3*.95), (fx + r3*1.1, r3*.65, z, r3*.85)], ramp, dark=dk)
        for dz in (-.5, -.15, .2, .55): m.ball(fx + r3*1.45, r3*.55, z + dz*r3*1.2, r3*.42, fr, dark=dk, norim=1)
        for dz in (-.3, .3): m.glow(fx + r3*2.0, r3*.35, z + dz*r3, claw or '#e6dccc')
    elif foot in ('talon', 'claw'):
        m.tube([(ax, ay, z, r2*.9), (fx, r3*1.1, z, r3)], ramp, dark=dk)
        for k in (-1, 0, 1):
            m.tube([(fx, r3*.9, z + k*r3*.7, r3*.62), (fx + r3*2.2, r3*.55, z + k*r3*1.05, r3*.45)], fr, dark=dk)
            m.tube([(fx + r3*2.2, r3*.55, z + k*r3*1.05, r3*.36), (fx + r3*3.1, r3*.95, z + k*r3*1.1, r3*.14)], CLAW, dark=dk, norim=1, hi='#fffaf0')
        m.tube([(fx - r3*.4, r3*.9, z, r3*.4), (fx - r3*1.4, r3*.4, z, r3*.18)], CLAW, dark=dk, norim=1)

def legs4(m, ramp, front, hind, foot='hoof', footramp=None, zf=6, zh=6, tex=None, stag=0, claw=None):
    """four legs, each [hip, knee, hock, foot] (x, y, r); mirrored across the body, the far pair a band darker and a step
    out of time with the near (a walk caught mid-stride)"""
    for (pts, zz) in ((front, zf), (hind, zh)):
        for side in (-1, 1):
            sh = stag*(-side)
            q = [(x + sh*(i/3.), y, r) for i, (x, y, r) in enumerate(pts)]
            leg(m, ramp, q, zz*side, 1 if side < 0 else 0, foot, footramp, tex, claw)

# ------------------------------------------------------------------ the Thornback: a quilled boar the size of a hay wain
def thornback():
    m = Model()
    # the body: a lower rump, the deep ribs, the great hump of the shoulder (a boar carries its weight forward)
    body = m.tube([(-22, 22.5, 0, 8.8), (-13, 24, 0, 10.6), (-2, 25.5, 0, 11.6), (8, 27.5, 0, 12.2), (15, 25, 0, 10.4)], BOAR, tex='bristle')
    legs4(m, BOARD, [(11, 20, 5.4), (12.4, 11, 3.1), (12.6, 4.6, 2.0), (13.4, 0, 2.1)], [(-17, 21, 6.6), (-12.8, 13, 3.4), (-16.6, 6.4, 2.0), (-15.8, 0, 2.1)], 'hoof', HOOF, zf=6.2, zh=5.8, tex='bristle', stag=2.5)
    # the head held low: the heavy skull sloping to the long snout, the disc of the nose, the cheek and the jaw beneath
    m.tube([(19, 23, 0, 8.4), (25, 18.5, 0, 6.6), (30.5, 13.5, 0, 4.4), (34.5, 10.6, 0, 3.2)], BOAR, tex='bristle')
    m.ball(22, 16.5, 1.2, 5.6, BOARD)
    m.tube([(34.3, 10.7, 0, 3.0), (35.6, 10.3, 0, 2.8)], SNOUT)
    m.plate([(36.3, 13.4, -2.6), (36.3, 13.4, 2.6), (36.6, 7.2, 2.6), (36.6, 7.2, -2.6)], SNOUT, lift=.3)              # the flat disc of the snout
    for z in (-1.1, 1.1): m.glow(36.7, 10.6, z, '#1a1216')                                                            # its nostrils
    m.tube([(17, 33, 0, 2.6), (6, 37.4, 0, 2.8), (-6, 35, 0, 2.6), (-18, 30.5, 0, 2.0)], BOARD, tex='bristle', seam=2)  # the crest of black bristles along the spine
    m.tube([(25, 13.5, 0, 3.8), (31, 10, 0, 2.4)], BOARD)
    # the ears: leathery, cocked forward
    for side in (1, -1):
        z = 4.2*side
        m.plate([(19, 28.5, z), (21.5, 35, z*1.15), (23.6, 28, z*.95)], BOARD, dark=0 if side > 0 else 1)
    # the tusks: out of the lip, curving up and back
    for side in (1, -1):
        z = 3.0*side
        m.tube([(30.5, 10.4, z, 1.7), (34, 12, z*1.2, 1.45), (36, 16, z*1.3, 1.1), (35, 20.5, z*1.25, .65), (33, 22.5, z*1.2, .35)], TUSK, dark=0 if side > 0 else 1, hi='#fffaf0', norim=1)
    # the mane of quills: long spines out of the ridge of the back, longest over the shoulder, raked back and fanned
    for i in range(16):
        x = -19 + i*2.4; f = math.exp(-((x - 4)/14.)**2)
        base_y = 30.5 + 7*math.exp(-((x - 6)/14.)**2) - (2.5 if x < -12 else 0)
        ln = 9 + 7*f + (i % 2)*1.6
        zz = 1.3 if i % 2 else -1.3
        ang = .62 + .28*f + .08*(i % 3)
        x1, y1 = x - math.cos(ang)*ln, base_y + math.sin(ang)*ln
        m.tube([(x, base_y - 1.5, zz, 1.0), ((x*.55 + x1*.45), (base_y*.55 + y1*.45) + .2, zz, .62), (x1, y1, zz, .3)], QUILL, tip=lambda X, Y, t, s: t > .7, tipramp=QTIP, seam=2.5)
    # the tail: a thin rope with a tassel
    m.tube([(-29.5, 23, 0, 1.2), (-32.5, 19, 0, 1.0), (-33, 14.5, 0, .8)], BOARD)
    m.tube([(-33, 15, 0, 1.4), (-32.8, 12, 0, 1.1)], QTIP)
    # the eye: small, deep and furious, under a heavy brow
    m.eye(25.4, 20.6, 5.2, '#ff8a4a'); m.eye(25.4, 20.6, -5.2, '#ff8a4a')
    m.mark([(26.5, 13.2, 3.6), (32, 9.6, 2.6)], '#2a1c1e')                                                            # the mouth's line under the tusks
    # old scars on the flank
    m.mark([(-7, 30, 11.4), (-2, 23, 11.6)], '#a86a5a', body); m.mark([(3, 32, 11.8), (7, 25, 12.0)], '#a86a5a', body)
    return m


# ------------------------------------------------------------------ Greymaw: a dire wolf as tall as a horse
def greymaw():
    m = Model()
    body = m.tube([(-20, 27, 0, 7.6), (-12, 27.5, 0, 8.4), (-3, 27, 0, 7.6), (6, 28.5, 0, 9.6), (13, 30, 0, 10.2)], WOLF, tex='fur', under=(WOLFU, .55), top=(WOLFD, -.62))
    # long legs: the fore straight from elbow to wrist, the hind with its stifle forward and its hock back
    legs4(m, WOLF, [(11, 25, 4.8), (12, 15, 2.7), (12.4, 4.6, 1.8), (13.2, 0, 1.7)], [(-16.5, 26, 6.4), (-12, 16, 3.4), (-17.6, 8, 2.0), (-16.8, 0, 1.7)], 'paw', WOLFD, zf=5.2, zh=5.0, tex='fur', stag=2.2)
    # the tail: a heavy brush hanging low
    m.tube([(-25, 28, 0, 3.0), (-30, 23, 0, 3.6), (-32, 16, 0, 3.0), (-31.5, 11, 0, 1.6)], WOLF, tex='fur', top=(WOLFD, -.4), tip=lambda X, Y, t, s: t > .82, tipramp=WOLFD)
    # the neck rising forward under its ruff, the skull, the long muzzle, the jaw
    m.tube([(14, 31, 0, 9.0), (19, 35, 0, 7.4), (22, 37, 0, 6.2)], WOLF, tex='fur', under=(WOLFU, .4), top=(WOLFD, -.5))
    m.ball(23.6, 37.6, 0, 5.6, WOLF, tex='fur', top=(WOLFD, -.7))
    m.tube([(26.5, 36.2, 0, 3.6), (31, 34.6, 0, 2.5), (34, 33.8, 0, 1.9)], WOLF, under=(WOLFU, .3))
    m.tube([(26, 32.6, 0, 2.2), (31.5, 32.6, 0, 1.4)], WOLFU)
    m.ball(34.6, 34.2, 0, 1.4, NOSE, norim=1)
    for side in (1, -1):
        z = 3.2*side
        m.plate([(21.2, 41.6, z), (22.4, 48.5, z*1.05), (25.2, 42, z*1.1)], WOLFD, dark=0 if side > 0 else 1)
    # the eye, cold and pale, and the teeth along the lip
    for z in (3.8, -3.8): m.eye(26.2, 38.4, z, '#9ae8ff')
    for z in (.7, -.7): m.glow(35.4, 34.4, z, '#120e14')
    m.mark([(27, 33.6, 2.6), (33, 33.6, 1.8)], '#3a3442'); m.glow(30, 33.0, 2.4, '#ece4cc'); m.glow(27.6, 33.0, 2.8, '#ece4cc')
    m.mark([(-4, 31, 7.4), (1, 25, 7.8)], '#9a6a72', body); m.mark([(2, 33, 9.0), (5, 27, 9.6)], '#9a6a72', body)
    for (x, y) in ((-10, 34.6), (0, 34.2), (8, 37.4), (16, 39.6)): m.glow(x, y, 1.0, '#f4f8fc')
    return m

# ------------------------------------------------------------------ the Mirecoil: a fen serpent as long as a barge
def mirecoil():
    m = Model()
    pts = []
    for i in range(21):
        u = i/20.; x = -30 + u*48 - 6*math.sin(u*math.pi*2.2)*(1 - u); z = 9*math.sin(u*math.pi*2.0 + .6)*(1 - u*.6)
        r = 1.1 + 4.4*math.sin(min(1, u*1.12)*math.pi*.9)**.6
        y = r + .1 if u < .7 else r + .1 + ((u - .7)/.3)**1.6*17
        pts.append((x, y, z, r))
    body = m.tube(pts, MIRE, tex='scale', rows=3, under=(MBEL, .5))
    # the head raised over the water: a broad flat skull, the jaw, the crest of fins down its neck
    hx, hy = pts[-1][0], pts[-1][1]
    m.tube([(hx - 1, hy + 1, 0, 4.6), (hx + 4.5, hy + 1.6, 0, 3.8), (hx + 9, hy + .4, 0, 2.2)], MIRE, tex='scale', rows=2, under=(MBEL, .35))
    m.tube([(hx, hy - 2.4, 0, 2.6), (hx + 7, hy - 1.6, 0, 1.6)], MBEL)
    for i in range(14):
        u = .32 + i*.05; j = min(18, int(u*18)); x, y, z, r = pts[j]
        hgt = 2.2 + 3.2*math.sin(u*math.pi)
        m.plate([(x - 1.8, y + r*.7, z), (x - 2.6, y + r + hgt, z), (x + 1.4, y + r*.8, z)], FINM, dark=0, norim=0)
    for z in (3.0, -3.0): m.plate([(hx - 1, hy + 4, z), (hx - 5, hy + 8.5, z*1.3), (hx - 3.5, hy + 2.8, z)], MFIN, dark=0 if z > 0 else 1)
    for z in (3.4, -3.4): m.glow(hx + 4.6, hy + 2.4, z, '#d8f07a')
    m.mark([(hx + 3, hy - .6, 3.6), (hx + 8, hy - .4, 2.2)], '#22322c'); m.glow(hx + 6.4, hy - 1.0, 2.6, '#f4f0d8')
    return m

# ------------------------------------------------------------------ the Rimehorn: a frost mammoth shaggy to the ground
def rimehorn():
    m = Model()
    body = m.tube([(-20, 30, 0, 12.5), (-8, 33, 0, 15), (4, 37, 0, 16), (12, 37, 0, 14)], MAM, tex='shag', top=(RIME, -.72))
    # pillars of legs, shaggy to the hoof
    legs4(m, MAMD, [(9, 26, 7.2), (10, 14, 5.4), (10.2, 6, 4.6), (10.4, 0, 4.8)], [(-15, 26, 7.8), (-13.6, 14, 5.6), (-14.4, 6, 4.6), (-14.4, 0, 4.8)], 'pillar', MAMD, zf=7.5, zh=7, tex='shag', stag=2.5, claw='#ece2cc')
    # the skirt of long hair hanging from the flanks and belly
    for i in range(22):
        x = -24 + i*2.05; yb = 33 - 15*math.sin(min(1, (x + 26)/42)*math.pi*.9)
        for side in (1, -1):
            z = (10.5 + 2*math.sin(i*1.7))*side; ln = 8 + (i*7 % 4)
            m.tube([(x, yb + 4, z, 2.4), (x - .8, yb - ln*.5, z*1.08, 1.8), (x - .3, yb - ln, z*1.1, .9)], MAMD if i % 3 else MAM, dark=0 if side > 0 else 1, tex='shag', seam=1)
    # the great domed head, the trunk curling down and in, the small ears
    m.tube([(14, 38, 0, 11), (21, 40, 0, 9.6)], MAM, tex='shag')
    m.ball(23, 44, 0, 9.4, MAM, tex='shag', top=(RIME, -.7))
    m.ball(26, 36, 0, 7.2, MAM, tex='shag')
    m.tube([(30, 32, 0, 4.6), (32.5, 24, 0, 3.6), (33, 15, 0, 2.8), (31.6, 9, 0, 2.2), (28.6, 7.6, 0, 1.7)], MAMD, tex='plates', step=2.2)
    for side in (1, -1): m.plate([(19, 43, 7.4*side), (17.4, 35, 8.4*side), (21.4, 36, 8*side)], MAMD, dark=0 if side > 0 else 1)
    # the tusks: sweeping down, out and curling up and back, rimed at their tips
    for side in (1, -1):
        z = 4.6*side
        m.tube([(29, 29, z, 2.6), (34, 21, z*1.4, 2.2), (39, 16, z*1.9, 1.8), (44, 18, z*2.1, 1.4), (45.4, 24, z*2.0, 1.0), (43.4, 28.5, z*1.8, .6)], IVORY, dark=0 if side > 0 else 1, hi='#fffdf6', tip=lambda X, Y, t, s: t > .8, tipramp=RIME, norim=1)
    for z in (6.4, -6.4): m.eye(28.4, 42, z, '#cfe8ff')
    for (x, y, z) in ((-10, 47.6, 2), (0, 51.6, -1), (10, 51.2, 3), (16, 50, 0), (-18, 41, 4)): m.glow(x, y, z, '#ffffff')
    m.tube([(-31, 30, 0, 1.4), (-33, 24, 0, 1.0), (-33, 20, 0, 1.6)], MAMD)
    stretch(m, 8, 26)
    return m

# ------------------------------------------------------------------ the Fell Gryphon: an eagle-headed lion of the high fells
def gryphon():
    m = Model()
    body = m.tube([(-20, 24, 0, 7.6), (-10, 24, 0, 8.4), (0, 25.5, 0, 9.0), (8, 28, 0, 10.0)], LION, tex='fur', under=(LIONU, .55))
    # the hind legs a lion's, the fore an eagle's with scaled shanks and hooked talons
    for side in (1, -1):
        z = 5.2*side; dk = 0 if side > 0 else 1; st = 2.5*side
        leg(m, LION, [(-17 - st*.2, 23, 6.6), (-12 - st*.4, 14, 3.6), (-17.6 - st, 7, 2.0), (-16.6 - st, 0, 1.8)], z, dk, 'paw', LIONU, 'fur')
        m.tube([(9 + st*.2, 26, z, 5.6), (11 + st*.4, 16, z, 3.2)], EAGLE, dark=dk, tex='feather')
        leg(m, BEAK, [(11 + st*.4, 16, 2.2), (11.6 + st*.6, 10, 1.7), (12 + st, 4, 1.4), (12.6 + st, 0, 1.4)], z, dk, 'talon', BEAK)
    # the eagle's breast and neck, the head with its hooked beak and the crest
    m.tube([(9, 29, 0, 9.4), (15, 34, 0, 7.0), (18, 38, 0, 5.8)], EAGLE, tex='feather')
    m.ball(20, 40, 0, 5.4, EAGLE, tex='feather')
    m.tube([(23.5, 40.5, 0, 2.6), (27, 39.4, 0, 1.8), (28.4, 37.2, 0, 1.2), (27.4, 35.6, 0, .7)], BEAK, hi='#fff2a0')
    m.tube([(23, 38.2, 0, 1.8), (26, 37.6, 0, 1.1)], ['#d8a83e', '#9a7030', '#6a4c26', '#3e2c1e'])
    for k in range(3): m.tube([(17 - k*1.6, 43 - k*.6, 0, 1.6), (13 - k*2, 45 - k, 0, .9)], EAGLE, tex='feather')
    for z in (3.8, -3.8): m.eye(22.4, 41.6, z, '#ffd23a')
    # the wings: raised high and half spread, the arm up to the wrist, the long primaries fanned from it with gaps at
    # their tips, the secondaries along the forearm, the coverts over their roots; the far wing behind and in shade
    for side in (1, -1):
        z = 7*side; dk = 0 if side > 0 else 1; up = 0 if side > 0 else 3; bk = 0 if side > 0 else -4
        sh, el, wr = (3, 32, z), (-5 + bk, 43 + up, z*1.5), (-1 + bk, 55 + up, z*1.5)
        m.tube([(sh[0], sh[1], sh[2], 3.8), (el[0], el[1], el[2], 2.8), (wr[0], wr[1], wr[2], 2.0)], PINL, dark=dk, tex='fur')
        for f in range(6):                                        # primaries from the wrist, up and back
            ang = 1.75 + f*.24; ln = 17 - f*.8
            ex, ey = wr[0] + math.cos(ang)*ln, wr[1] + math.sin(ang)*ln*.9
            m.tube([(wr[0] - f*.6, wr[1] - f*.8, z*1.52, 2.0), (wr[0]*.45 + ex*.55, wr[1]*.45 + ey*.55, z*1.55, 1.7), (ex, ey, z*1.58, .7)], PINION if f % 2 else PINL, dark=dk, seam=.8)
        for f in range(6):                                        # secondaries along the forearm, hanging back
            a2 = f/5.; bx, by = wr[0] + (el[0] - wr[0])*a2 - 2*a2, wr[1] + (el[1] - wr[1])*a2 - 3*a2
            ex, ey = bx - 12 + f*.6, by - 7 - f*.4
            m.tube([(bx, by, z*1.48, 1.9), ((bx + ex)/2, (by + ey)/2, z*1.5, 1.6), (ex, ey, z*1.52, .8)], PINION if f % 2 else PINL, dark=dk, seam=.8)
        m.plate([(sh[0], sh[1] + 1, z*1.1), (el[0], el[1], el[2]*1.02), (wr[0], wr[1], wr[2]*1.03), (wr[0] - 5, wr[1] - 5, wr[2]*1.03), (el[0] - 7, el[1] - 4, z*1.4), (-4, 32, z*1.2)], EAGLE if False else PINL, dark=dk, tex='scale', rows=3, lift=2.5)
    # the lion's tail with its tuft
    m.tube([(-26, 25, 0, 1.6), (-31, 21, 0, 1.4), (-34, 15, 0, 1.2), (-33, 10, 0, 1.0)], LION)
    m.ball(-33, 9, 0, 2.2, PINION)
    return m

# ------------------------------------------------------------------ the Wealdfather: a great stag grown half into an oak
def wealdfather():
    m = Model()
    bark = lambda X, Y, t, s: math.sin(X*.42 + Y*.18) + math.sin(Y*.55 - X*.12 + 1.3) > .7 or t < .22
    body = m.tube([(-18, 27.5, 0, 7.2), (-8, 28, 0, 8.0), (2, 28.5, 0, 8.0), (10, 30, 0, 9.0)], STAG, tex='fur', under=(STAGU, .55), tip=bark, tipramp=BARK)
    legs4(m, STAG, [(10, 26, 5.0), (11, 15, 2.5), (11.6, 5, 1.6), (12.2, 0, 1.6)], [(-15, 26, 6.6), (-11, 16, 3.2), (-16, 7, 1.7), (-15.4, 0, 1.6)], 'hoof', ['#5a4a46', '#3c3036', '#2a2228', '#1c161c'], zf=5.4, zh=5.2, tex='fur', stag=2.4)
        # roots hanging from its belly where the oak has taken it
    for (x0, y0) in ((-12, 33), (-3, 35), (5, 36)):                 # roots grown over its flanks like ivy
        m.mark([(x0, y0, 8.6), (x0 - 1, y0 - 5, 9.2), (x0 + 1, y0 - 10, 9.4)], BARK[2], body)
        m.mark([(x0 + .6, y0, 8.7), (x0 - .4, y0 - 5, 9.3)], BARK[1], body)
    # moss and leaves grown over its back, a sapling out of its rump
    for (x, y, z, r) in ((-16, 34, 2, 3.4), (-6, 36, -1, 4.0), (4, 37, 3, 3.6), (-11, 35, 5, 2.8), (9, 39, -2, 3.0)): m.ball(x, y, z, r, MOSS, tex='fur')
    m.tube([(-14, 34, 0, 1.4), (-17, 42, 0, 1.0), (-19, 47, 0, .6)], BARK); m.ball(-19.5, 48.5, 0, 3.2, LEAF, tex='fur'); m.ball(-16, 45, 1, 2.4, LEAF)
    # the neck, the long head, ears, and the crown: antlers branched like an oak's boughs, in leaf
    m.tube([(11, 31, 0, 7.6), (16, 38, 0, 5.4), (19, 42, 0, 4.6)], STAG, tex='fur', under=(STAGU, .4), tip=lambda X, Y, t, s: s > .4, tipramp=BARK)
    m.tube([(19.5, 43, 0, 4.4), (24, 41, 0, 3.2), (28, 39, 0, 2.2)], STAG, under=(STAGU, .3))
    m.ball(28.6, 39, 0, 1.4, NOSE)
    for side in (1, -1): m.plate([(18, 45, 3.4*side), (14, 47.6, 5*side), (17, 43.4, 4*side)], STAG, dark=0 if side > 0 else 1)
    for z in (3.3, -3.3): m.eye(22.4, 43.8, z, '#e8f0a0', '#2a2018')
    for side in (1, -1):
        z = 2.4*side; dk = 0 if side > 0 else 1
        m.tube([(19, 46, z, 1.4), (17, 52, z*1.6, 1.2), (14, 58, z*2.2, 1.0), (10, 62, z*2.6, .7)], BARK, dark=dk, tex='bark')
        m.tube([(17.6, 51, z*1.5, 1.0), (22, 56, z*1.8, .8), (24.5, 61, z*2, .6)], BARK, dark=dk)
        m.tube([(15, 56.5, z*2.0, .9), (18, 62, z*2.2, .6)], BARK, dark=dk)
        m.tube([(12, 60, z*2.4, .8), (7, 63, z*2.6, .5)], BARK, dark=dk)
        for (x, y, r) in ((10, 63, 2.4), (24.5, 62, 2.6), (18.4, 63, 2.2), (6.4, 63.6, 1.8), (21, 57, 1.8)): m.ball(x, y, z*2.4, r, LEAF, dark=dk, tex='fur')
    return m

# ------------------------------------------------------------------ the Cinder Behemoth: a horned beast of the vents
def behemoth():
    m = Model()
    body = m.tube([(-21, 25, 0, 11.5), (-10, 28, 0, 14), (2, 29, 0, 14.5), (12, 27, 0, 12.5)], ASH, tex='crust', top=(['#9a8a84', '#6c5e5e', '#4a3e44', '#2e262c'], -.7))
    legs4(m, ASHD, [(10, 20, 6.4), (11, 11, 4.8), (11.2, 5, 4.0), (11.4, 0, 4.2)], [(-16, 20, 7.0), (-14.6, 11, 5.0), (-15.4, 5, 4.0), (-15.4, 0, 4.2)], 'pillar', ASHD, zf=7.6, zh=7.4, tex='crust', stag=2, claw='#c8b4a0')
    # the head low and armoured: a bony frill, a beak of a nose, the great horns
    m.ball(18, 25, 0, 8.6, ASH, tex='crust')
    m.tube([(20, 22, 0, 7.4), (26, 18, 0, 5.4), (30, 15, 0, 3.6)], ASH, tex='crust')
    m.tube([(21, 14, 0, 4.0), (28, 12.6, 0, 2.6)], ASHD)
    for side in (1, -1):
        z = 6*side; dk = 0 if side > 0 else 1
        m.plate([(14, 34, z*.6), (13, 40, z*1.2), (17, 37, z*1.4), (20, 31, z)], ASHD, dark=dk, tex='crust')
        m.tube([(20, 29, z*.8, 2.6), (24, 34, z*1.1, 2.0), (29, 36, z*1.15, 1.4), (33, 34, z*1.1, .8)], HORN, dark=dk, hi='#f0e4d0', norim=1, tip=lambda X, Y, t, s: t > .8, tipramp=['#f4e0b0', '#c8a070', '#8a6a4a', '#4a3a32'])
    m.tube([(28.5, 17, 0, 2.4), (32, 21.5, 0, 1.6), (33.4, 25, 0, .8)], HORN, hi='#f0e4d0', norim=1)
    # fire in the cracks of its crust, the eyes and the breath at its nostrils
    for (pts) in (((-14, 35, 10), (-11, 30, 12), (-12, 25, 13)), ((-4, 40, 10), (-2, 33, 13.4), (-4, 26, 14.4)), ((6, 39, 9), (7, 32, 13), (5, 24, 14.2)), ((-20, 26, 10.4), (-17, 20, 10))):
        m.mark(list(pts), EMB[2], body, glow=True)
    for (x, y, z) in ((-11, 30.6, 12.2), (-2, 33.4, 13.6), (7, 32.4, 13.2)): m.glow(x, y, z, EMB[1])
    for z in (6.0, -6.0): m.eye(22.6, 25.4, z, '#ffb040', '#140e12')
    m.glow(30.6, 14.4, 2.4, EMB[1]); m.glow(31.2, 14.2, 2.2, EMB[0])
    m.tube([(-31, 25, 0, 2.6), (-35, 20, 0, 1.8), (-36, 15, 0, 1.0)], ASH, tex='crust')
    stretch(m, 6, 20)
    return m

# ------------------------------------------------------------------ Ashgrave the Old Flame: the last of the old dragons
def dragon():
    m = Model()
    sc = lambda X, Y, t, s: False
    body = m.tube([(-16, 30, 0, 10.5), (-6, 31, 0, 12.5), (5, 33, 0, 12.5), (13, 35, 0, 11)], DRG, tex='scale', rows=5, under=(DRGB, .52))
    m.tube([(-14, 30, 0, 8), (-26, 26, 0, 6), (-36, 20, 0, 4.4), (-44, 15, 0, 3), (-48, 9, 3, 2), (-45, 5, 6, 1.3)], DRG, tex='scale', rows=3, under=(DRGB, .5))
    m.plate([(-45.6, 5, 6), (-50, 1.6, 7), (-44, 1.8, 6.5), (-42, 6, 6)], DRGD)
    # legs: a great hind thigh, the fore with its elbow back, each foot with claws
    for side in (1, -1):
        z = 7.4*side; dk = 0 if side > 0 else 1; st = 2.4*side
        leg(m, DRG, [(-11 - st*.2, 29, 8.4), (-5 - st*.4, 17, 4.6), (-11.6 - st, 8, 3.0), (-10 - st, 0, 2.6)], z, dk, 'claw', DRGD, 'scale')
        leg(m, DRG, [(11 + st*.2, 31, 5.8), (8 + st*.4, 19, 3.8), (12 + st, 9, 2.8), (13 + st, 0, 2.4)], z, dk, 'claw', DRGD, 'scale')
    # the neck in an S, the long head, the jaw a little open on its fire, the horns swept back
    m.tube([(13, 36, 0, 9.4), (20, 43, 0, 7.0), (24, 50, 0, 5.6), (27, 55, 0, 5.0), (32, 57, 0, 4.6)], DRG, tex='scale', rows=3, under=(DRGB, .38))
    m.tube([(32, 58, 0, 5.2), (38, 57, 0, 4.0), (43, 55, 0, 2.8)], DRG, tex='scale', rows=2)
    m.tube([(34, 53, 0, 2.6), (41.5, 52, 0, 1.6)], DRGB, tex='plates', step=1.8)
    for side in (1, -1):
        z = 3.2*side; dk = 0 if side > 0 else 1
        m.tube([(31, 61, z, 2.0), (27, 65, z*1.3, 1.5), (22, 66.5, z*1.5, 1.0), (19, 65.5, z*1.6, .5)], HORN if False else ['#e6dcc8', '#b4a48c', '#7e6e60', '#4c4248'], dark=dk, hi='#fff8ec', norim=1)
        m.tube([(33.6, 61, z*.8, 1.2), (32, 64, z, .5)], ['#e6dcc8', '#b4a48c', '#7e6e60', '#4c4248'], dark=dk, norim=1)
    for z in (4.0, -4.0): m.eye(36.4, 59.2, z, '#ffd040', '#200c14')
    for z in (1.4, -1.4): m.glow(43.2, 56, z, '#200c14')
    m.mark([(34, 54.8, 3.4), (42, 53.6, 2.2)], '#2a1018')
    for (x, y) in ((36, 54.2), (39, 53.8), (41, 53.4)): m.glow(x, y, 3, EMB[1] if x != 39 else EMB[0])
    m.glow(37.6, 55.2, 3.2, '#ece4cc'); m.glow(40.4, 55, 2.8, '#ece4cc')
    # the spines down its back
    for i in range(15):
        u = i/14.; x = 26 - u*66; y = (55 - 8*u) if u < .2 else (46 - (u - .2)*70*.5) if u < .4 else (41 - (u - .4)*45)
        y = max(y, 12)
        ln = 2.8 + 2*math.sin(u*math.pi)
        m.plate([(x + 1.4, y, 0), (x - 1.8, y + ln, 0), (x - 1.6, y - .6, 0)], ['#e6dcc8', '#b4a48c', '#7e6e60', '#4c4248'], lift=.5)
    # the wings: raised and half spread, the arm to the wrist, four long fingers fanned back, the membrane between them
    # scalloped along its trailing edge; the far wing higher, behind, and in shade
    for side in (1, -1):
        z = 8*side; dk = 0 if side > 0 else 1; up = 0 if side > 0 else 5; bk = 0 if side > 0 else -5
        sh = (5, 41, z); el = (-6 + bk, 52 + up, z*1.4); wr = (2 + bk, 61 + up, z*1.3)
        m.tube([(sh[0], sh[1], sh[2], 2.8), (el[0], el[1], el[2], 1.9), (wr[0], wr[1], wr[2], 1.4)], DRG, dark=dk, tex='scale', rows=2)
        m.tube([(wr[0], wr[1], wr[2], 1.2), (wr[0] + 2.5, wr[1] + 3, wr[2], .5)], CLAW, dark=dk, norim=1)
        tips = [(-10 + bk, 67 + up), (-25 + bk, 63 + up), (-38 + bk, 54 + up), (-46 + bk, 42 + up)]
        root = [(sh[0] - 3, sh[1] - 2), (-8 + bk, 38), (-20 + bk, 35)]
        for (tx, ty) in tips: m.tube([(wr[0], wr[1], wr[2], 1.3), ((wr[0] + tx)/2, (wr[1] + ty)/2 + 1.5, z*1.4, .9), (tx, ty, z*1.5, .45)], DRGD, dark=dk, norim=1, seam=9)
        fan = [(wr[0], wr[1])] + tips
        edge = [tips[0]]
        for i in range(len(tips) - 1):
            a1, a2 = tips[i], tips[i + 1]; edge.append(((a1[0] + a2[0])/2 + 4.5, (a1[1] + a2[1])/2 - 3.5)); edge.append(a2)
        edge += [(-30 + bk, 36), (-12, 37), (sh[0] - 3, sh[1] - 2), (el[0], el[1])]
        m.plate([(wr[0], wr[1], wr[2] - side*.4)] + [(x, y, z*1.45 - side*.4) for (x, y) in edge], MEMB, dark=dk, curve=.18, lift=-1.5, noseam=1, edge=('#f4a070', '#c86450'))
    m.mark([(-6, 36, 12.0), (2, 30, 12.4)], '#e0a07a', body); m.mark([(-14, 33, 10.4), (-9, 27, 11)], '#e0a07a', body)
    return m

# ------------------------------------------------------------------ the giants beyond the lair (face on; x right, y up, z towards the eye)
def hand(m, x, y, z, side, ramp, r=1.0, tex=None, nail=None):
    """a hand hanging at the side: the palm, four fingers curled under and a thumb forward, each finger a short tube"""
    m.tube([(x, y + 1.6*r, z, 2.4*r), (x + side*.4*r, y - .4*r, z + .6*r, 2.2*r)], ramp, tex=tex)
    for k in range(4):
        fz = z - 1.6*r + k*1.1*r
        m.tube([(x + side*(.6 + .2*k)*r, y - 1.2*r, fz, .8*r), (x + side*(.9 + .2*k)*r, y - 3.6*r, fz + .5*r, .7*r), (x + side*.3*r, y - 4.8*r, fz + 1.2*r, .55*r)], ramp)
        if nail: m.glow(x + side*.3*r, y - 5.2*r, fz + 1.4*r, nail)
    m.tube([(x - side*.8*r, y, z + 1.6*r, .9*r), (x - side*1.0*r, y - 2.6*r, z + 2.8*r, .7*r)], ramp)

def limbs(m, ramp, pts, dark=0, **kw):
    return m.tube(pts, ramp, dark=dark, **kw)

def ossuary():
    m = Model(); B = BONE
    # legs of great bones, knees as knuckles, broad flat feet
    for side in (1, -1):
        x = 6.5*side; dk = 0
        m.tube([(x, 31, 0, 3.4), (x*1.15, 17, 1, 2.4)], B, tex='bone'); m.ball(x*1.15, 17, 1.4, 3.2, B, tex='bone')
        m.tube([(x*1.15, 16, 1, 2.2), (x*1.1, 3, 0, 1.8)], B, tex='bone')
        m.tube([(x*1.1, 1.6, -1, 2.4), (x*1.1 + side*.8, 1.2, 3.5, 2.0)], B, tex='bone')
    # the pelvis and the spine, the ribs a cage about a dark soul-fire
    m.tube([(-8, 32, 0, 3.6), (8, 32, 0, 3.6)], B, tex='bone')
    m.tube([(0, 33, -3, 2.2), (0, 54, -3, 2.0)], B, tex='bone')
    m.ball(0, 45, 0, 6.6, SOUL, emit=1, norim=1)
    m.glow(0, 45, 7, '#c8a8ff'); m.glow(-1, 46, 7, '#9a7ad8'); m.glow(1, 44, 7, '#e0d0ff'); m.glow(0, 43, 7.2, '#9a7ad8'); m.glow(1, 47, 6.8, '#7a5ab8')
    for i in range(6):
        y = 38 + i*3.2; w = 10.5 - abs(i - 2.5)*.9
        for side in (1, -1):
            m.tube([(side*1, y + .6, -2.5, 1.2), (side*w*.8, y, 2.5, 1.2), (side*w, y - 1.2, 6, 1.0), (side*w*.5, y - 2.2, 9.6, .9)], B, tex='bone', seam=1)
    m.tube([(0, 37.4, 9.6, 1.3), (0, 52, 9.0, 1.3)], B)
    for i in range(6):                                              # the ribs' backs round to the spine
        y = 38 + i*3.2; w = 10.5 - abs(i - 2.5)*.9
        for side in (1, -1): m.tube([(side*w*.8, y, 2.5, 1.1), (side*w*.9, y + .4, -3, 1.0), (side*1.6, y + 1, -5, 1.1)], B, tex='bone', seam=1)
    for i in range(8): m.ball(0, 34 + i*2.7, -5.4, 1.5, B)                # the knuckles of its spine
    # shoulders of piled bones, long arms, a club of bound thigh-bones
    for side in (1, -1):
        x = 12*side
        m.ball(x, 55, 0, 5.0, B, tex='bone')
        for k in range(3): m.ball(x + side*k*1.2, 58 + k*.6, -1 + k, 1.6, B)
        m.tube([(x + side*1.5, 52, 0, 2.6), (x + side*3, 41, 2, 2.0)], B, tex='bone'); m.ball(x + side*3, 41, 2, 2.6, B)
        m.tube([(x + side*3, 40, 2, 1.9), (x + side*3.4, 29, 5, 1.6)], B, tex='bone')
        hand(m, x + side*3.4, 27.6, 5.4, side, B, .9, 'bone')
    m.tube([(-15.4, 28, 6, 1.6), (-18, 9, 8, 2.6), (-18.4, 5, 8, 3.6)], B, tex='bone')
    m.ball(-18.4, 4.6, 8, 3.8, B, tex='bone'); m.ball(-17, 7.4, 9.6, 2.0, B)
    # the great skull, horned, its jaw hanging, the soul-fire in its eyes
    m.ball(0, 64, 1, 7.4, B, tex='bone'); m.tube([(-3.6, 58.6, 3.6, 2.6), (3.6, 58.6, 3.6, 2.6)], B, tex='bone')
    for side in (1, -1): m.tube([(side*5, 67, 0, 1.8), (side*9, 70, -1, 1.3), (side*11, 74, -2, .8)], ['#d8c8a8', '#a89878', '#706450', '#463e3c'])
    for side in (1, -1): m.ball(side*2.6, 64.4, 5.6, 2.0, ['#3a2e48', '#2a2238', '#1e182a', '#141020'], norim=1); m.glow(side*2.6, 64.4, 7.8, '#d8c0ff'); m.glow(side*2.2, 64.0, 7.8, '#ffffff')
    m.glow(0, 61.6, 7.2, '#1e182a'); m.glow(-.6, 61.2, 7.0, '#1e182a')
    for k in range(-3, 4): m.glow(k*.9, 58.4, 6.4, '#f4ecd8' if k % 2 else '#4a4050')
    m.mark([(-2, 59.2, 6.4), (2, 59.2, 6.4)], '#3a3040')
    return m

def ashcolossus():
    m = Model(); A = CIND
    for side in (1, -1):
        x = 7*side
        legT = m.tube([(x, 32, 0, 5.4), (x*1.1, 17, 1, 4.6), (x*1.1, 3, 0, 4.4)], A, tex='crust')
        m.tube([(x*1.1, 2, -1, 4.6), (x*1.1, 1.8, 3.6, 4.0)], ASHD, tex='crust')
        m.mark([(x*1.1 + 1, 26, 5), (x*1.1 - .5, 18, 5.4), (x*1.1 + 1, 9, 5)], EMB[2], legT, glow=True)
    torso = m.tube([(0, 33, 0, 9.5), (0, 44, 0, 11.4), (0, 52, 0, 12.4)], A, tex='crust', top=(['#94888a', '#6a5e60', '#463e42', '#2c262c'], -.7))
    for pts in (((-4, 51, 11), (-6, 45, 11.2), (-3, 39, 10.6), (-5, 34, 9.2)), ((5, 50, 11.4), (3, 44, 11.6), (6, 38, 10.6)), ((0, 47, 12), (1, 42, 12))):
        m.mark(list(pts), EMB[2], torso, glow=True)
    m.glow(0, 44.6, 11.8, EMB[0]); m.glow(1, 43.6, 11.8, EMB[1]); m.glow(-1, 45.6, 11.6, EMB[1])
    for side in (1, -1):
        x = 13*side
        m.ball(x, 52, 0, 6.6, A, tex='crust')
        arm = m.tube([(x + side*2, 49, 0, 4.6), (x + side*4, 38, 2, 3.8), (x + side*4.6, 28, 4, 3.6)], A, tex='crust')
        hand(m, x + side*4.8, 26.4, 4.6, side, ASHD, 1.5, 'crust', EMB[1])
        m.mark([(x + side*3.6, 46, 4.4), (x + side*4.6, 40, 5.4), (x + side*4.4, 33, 7)], EMB[2], arm, glow=True)
    # a chain from its fist
    for i in range(9): m.ball(18.6 + (i % 2)*.4, 22 - i*2.2, 6, 1.1 if i % 2 else 1.3, IRON)
    m.ball(18.8, 2.6, 6, 2.6, IRON)
    # the head sunk between its shoulders, horned, its eyes and mouth a forge
    m.ball(0, 62, 1, 7.0, A, tex='crust'); m.tube([(-4.4, 64.4, 5.4, 1.6), (4.4, 64.4, 5.4, 1.6)], ASHD)
    for side in (1, -1): m.tube([(side*4.6, 65, 0, 2.0), (side*8, 70, -1, 1.4), (side*8.6, 74, -2, .7)], HORN, hi='#f0e4d0')
    for side in (1, -1): m.eye(side*2.6, 62.6, 6.6, EMB[1], '#140e12', side)
    m.mark([(-3, 59, 6.2), (3, 59, 6.2)], EMB[2], glow=True); m.mark([(-2.4, 58.2, 6.2), (2.4, 58.2, 6.2)], EMB[1], glow=True)
    for (x, y) in ((-3, 73), (1, 74.6), (4, 72.6)): m.glow(x, y, 0, EMB[1])
    return m

def mountainjarl():
    m = Model(); G = GRAN
    for side in (1, -1):
        x = 7.4*side
        m.tube([(x, 31, 0, 6.0), (x*1.1, 16, 1, 5.0), (x*1.05, 3, 0, 4.6)], G, tex='stone')
        m.tube([(x*1.05, 2, -1, 4.8), (x*1.05, 1.8, 3.6, 4.0)], G, tex='stone', dark=1)
    m.tube([(0, 34, 0, 10.4), (0, 45, 1, 12.6), (0, 52, 0, 13)], G, tex='stone')
    for (x, y, z, r) in ((-12, 57, 1, 3.6), (12, 57, 1, 3.4), (-6, 58.5, -1, 3), (8, 54, 6, 2.6), (-3, 48, 11, 2.0)): m.ball(x, y, z, r, MOSS, tex='fur')
    for side in (1, -1):
        x = 14*side
        m.ball(x, 53, 0, 7.0, G, tex='stone')
        m.tube([(x + side*2, 49, 0, 5.0), (x + side*4, 37, 2, 4.2), (x + side*4.4, 27, 4, 4.0)], G, tex='stone')
        hand(m, x + side*4.6, 25, 4.4, side, G, 1.6, 'stone')
    # a boulder club on a pine trunk
    m.tube([(19, 23, 6, 1.8), (21, 10, 8, 2.0)], BARK, tex='bark'); m.ball(21.4, 7, 8, 6.0, ['#9aa2a8', '#6e767e', '#4e525e', '#34363f'], tex='stone')
    m.ball(0, 61, 2, 7.0, G, tex='stone'); m.tube([(-4.6, 63.4, 6.6, 1.8), (4.6, 63.4, 6.6, 1.8)], G, tex='stone'); m.ball(0, 60.4, 8, 1.6, G)
    m.tube([(-4, 58, 6.4, 2.4), (4, 58, 6.4, 2.4)], G, tex='stone')
    m.tube([(-3.4, 63.4, 6.8, 1.2), (3.4, 63.4, 6.8, 1.2)], ['#7e868e', '#5a5e6a', '#3c3e4a', '#2a2a36'])
    for side in (1, -1): m.eye(side*2.6, 61.8, 7.6, '#9ad8ff', '#2a2a36', side)
    m.mark([(-3, 57.2, 7.4), (3, 57.2, 7.4)], '#2a2a36')
    for (x, y, z, r) in ((-2, 67, 0, 2.2), (2, 66.6, 1, 2.0), (0, 68.6, -1, 1.8)): m.ball(x, y, z, r, MOSS, tex='fur')
    m.tube([(-3, 57, 7, 2.4), (0, 52, 8.6, 2.0), (2, 47, 9.6, 1.4)], MOSS, tex='shag')
    return m

def rootking():
    m = Model(); B = BARK
    # legs of roots splaying into the ground
    for side in (1, -1):
        x = 6*side
        m.tube([(x, 32, 0, 5.0), (x*1.1, 18, 1, 4.2), (x*1.3, 6, 1, 3.2)], B, tex='bark')
        for (dx, dz, ln) in ((-3, 2, 6), (2, 4, 7), (4, -2, 6), (0, -4, 5)):
            m.tube([(x*1.3, 5, 1, 2.4), (x*1.3 + side*dx*.6 + dx, 1.6, 1 + dz, 1.4), (x*1.3 + side*dx*.6 + dx*1.6 + side*2, .8, 1 + dz*1.6, .6)], B, tex='bark')
    trunk = m.tube([(0, 32, 0, 9), (0, 44, 0, 10.4), (0, 54, 0, 10.6)], B, tex='bark')
    for (x, y, z, r) in ((-8, 46, 6, 2.4), (6, 50, 7.4, 2.0), (-2, 38, 8.2, 2.2), (9, 40, 5, 1.8)): m.ball(x, y, z, r, MOSS, tex='fur')
    m.glow(-1, 47, 10.4, '#f0c860'); m.glow(2, 42, 10.2, '#f0c860'); m.glow(-4, 52, 9.6, '#e0b050')
    for side in (1, -1):
        x = 11*side
        m.tube([(x, 52, 0, 4.6), (x + side*5, 44, 2, 3.4), (x + side*7, 34, 4, 2.6), (x + side*7.4, 25, 5, 2.0)], B, tex='bark')
        for k in (-1, 0, 1): m.tube([(x + side*7.4, 25, 5, 1.6), (x + side*(7.8 + k*1.2), 20, 5 + k*1.5, 1.0), (x + side*(8 + k*2), 16, 5 + k*2, .5)], B)
    # the head: a knot of the trunk, eyes of amber, a beard of roots, the crown in leaf
    m.ball(0, 61, 1, 7.2, B, tex='bark'); m.tube([(-4.4, 63.6, 6.2, 1.5), (4.4, 63.6, 6.2, 1.5)], B)
    for side in (1, -1): m.eye(side*2.6, 62, 7.4, '#ffd060', '#22180e', side)
    m.mark([(-2.6, 57.6, 7.0), (-1, 57, 7.2), (1, 57.2, 7.2), (2.6, 57.8, 7)], '#22180e')
    for k in range(5): m.tube([(-4 + k*2, 57, 5, 1.0), (-4.4 + k*2.2, 52, 6.4, .5)], B)
    for (x, y, z, r) in ((-9, 70, 0, 4.2), (0, 72, -1, 4.6), (9, 70, 1, 4.0), (-5, 74.6, 2, 3.2), (5, 74, 3, 3.4), (-12, 66, 2, 3.0), (12, 66, 2, 3.0)):
        m.tube([(x*.4, 64, 0, 1.2), (x, y - 2, z, .8)], B); m.ball(x, y, z, r, LEAF, tex='fur')
    return m

def engine():
    m = Model(); Bz = BRZ
    for side in (1, -1):
        x = 7*side
        m.tube([(x, 31, 0, 4.0), (x, 18, 1, 3.4)], IRON, tex='metal'); m.ball(x, 18, 1.6, 3.4, Bz)
        m.tube([(x, 17, 1, 3.2), (x, 4, 0, 3.6)], Bz, tex='metal')
        m.tube([(x, 2, -1.5, 4.2), (x, 1.8, 4, 3.6)], IRON, tex='metal')
    body = m.tube([(0, 34, 0, 10), (0, 46, 0, 12.8), (0, 53, 0, 12.4)], Bz, tex='metal', hi='#fff0c0')
    m.plate([(-6, 49, 12.6), (6, 49, 12.6), (6, 39, 12.2), (-6, 39, 12.2)], IRON, lift=.6)
    m.plate([(-4.4, 47.6, 13.4), (4.4, 47.6, 13.4), (4.4, 40.4, 13), (-4.4, 40.4, 13)], ['#fff4b0', '#ffc24a', '#ff8a2a', '#d84a20'], emit=1, lift=1.2, norim=1)
    for y in (46, 44, 42): m.mark([(-4, y, 14), (4, y, 14)], '#8a3a1a')
    for (x, y) in ((-7, 50.6), (7, 50.6), (-7, 37.6), (7, 37.6), (-9, 44), (9, 44)): m.glow(x, y, 12.4, '#fff0c0')
    for side in (1, -1):
        x = 13.4*side
        m.ball(x, 53, 0, 5.6, Bz, tex='metal', hi='#fff0c0')
        m.tube([(x + side*1.5, 49, 0, 3.0), (x + side*3, 38, 2, 2.6)], IRON, tex='metal'); m.ball(x + side*3, 38, 2.4, 3.0, Bz)
        m.tube([(x + side*3, 37, 2, 3.4), (x + side*3.6, 27, 4, 3.8)], Bz, tex='metal')
        hand(m, x + side*3.8, 25, 4.4, side, IRON, 1.5, 'metal')
    # the head: a helm of bronze with a slit of light, a stack venting
    m.tube([(0, 58, 0, 5.0), (0, 64, 0, 5.4)], Bz, tex='metal', hi='#fff0c0')
    m.mark([(-3.4, 62, 5.6), (3.4, 62, 5.6)], '#5ae0ff', glow=True)
    m.tube([(3, 66, -2, 1.6), (4, 72, -3, 1.4)], IRON); m.glow(4, 73.4, -3, '#d0d0d0')
    m.glow(-8.4, 55, 5.4, '#fff0c0'); m.glow(8.4, 55, 5.4, '#fff0c0')
    return m

def broodqueen():
    m = Model()
    # the egg sac behind, swollen and pale; the abdomen; the head and its fangs; eight legs splayed wide
    m.ball(-24, 15, 0, 12.5, SAC, tex='bone'); m.ball(-14, 16, 0, 9, CHIT, tex='chitin')
    for (x, y, z) in ((-28, 20, 9), (-20, 22, 8.6), (-30, 12, 10.4), (-22, 10, 11.6)): m.ball(x, y, z, 1.6, ['#f6eedc', '#d4c8ac', '#a09478', '#6a6052'])
    m.ball(0, 13, 0, 7.6, CHIT, tex='chitin', hi='#c0b0d8')
    m.ball(10, 11, 0, 5.2, CHIT, tex='chitin', hi='#c0b0d8')
    for side in (1, -1): m.tube([(14, 8.6, 2*side, 1.6), (16, 5, 2.6*side, 1.1), (15, 3, 2.4*side, .5)], ['#e6d8c0', '#b4a48c', '#7e6e60', '#4c4248'], dark=0 if side > 0 else 1)
    for k, (x, y) in enumerate(((13, 13), (13.6, 12), (12.6, 14), (14, 13.6))): m.glow(x, y, 4 - k*.4, '#ff4a4a')
    for side in (1, -1):
        dk = 0 if side > 0 else 1
        for i, (fx, kx, ky) in enumerate(((-17, -9, 25), (-6, -2, 28), (14, 9, 28), (26, 17, 24))):
            bx = -2 + i*2.8
            m.tube([(bx, 13, side*3.5, 2.0), (kx, ky, side*(8 + i*.6), 1.6), (fx, 1.0, side*(13 + abs(i - 1.5)*1.5), .8)], CHIT, dark=dk, tex='chitin', step=3)
    return m

BEASTS = {                                  # (name: model, canvas w, h, feet x, y, a first scale; each drawn as large as its canvas holds)
    'mgq_wb_thornback': (thornback, 112, 74, 56, 72, 1.5),
    'mgq_wb_greymaw': (greymaw, 120, 82, 60, 80, 1.5),
    'mgc_wb_mirecoil': (mirecoil, 128, 58, 64, 56, 1.6),
    'mgq_wb_rimehorn': (rimehorn, 140, 98, 70, 96, 1.5),
    'mgq_wb_gryphon': (gryphon, 140, 98, 70, 96, 1.5),
    'mgq_wb_wealdfather': (wealdfather, 128, 100, 64, 98, 1.5),
    'mgq_wb_behemoth': (behemoth, 150, 96, 75, 94, 1.6),
    'mgq_wb_dragon': (dragon, 176, 110, 88, 107, 1.5),
    'mg_gb_ossuary': (ossuary, 80, 100, 40, 98, 1.5),
    'mg_gb_ash': (ashcolossus, 80, 100, 40, 98, 1.5),
    'mg_gb_mountain': (mountainjarl, 80, 100, 40, 98, 1.5),
    'mg_gb_root': (rootking, 80, 100, 40, 98, 1.5),
    'mg_gb_engine': (engine, 80, 100, 40, 98, 1.5),
    'mgc_gb_brood': (broodqueen, 150, 74, 75, 72, 2.0),
}

def draw(name, back=False):
    fn, W, H, ax, ay, k = BEASTS[name]; m = fn(); m.name = name + ('_bk' if back else '')
    V = (BACK if back else FRONT) if not name.startswith('mg_') else (BEHIND if back else FACE)
    if back and name.startswith('mgc_'): V = V0(.62, .42)
    for i in range(40):                                  # as large as its canvas holds (each view on its own), never past it
        im = render(m, View(V.yaw, V.pitch, k*1.5*(1 - .02*i)), W, H, ax, ay, fit=i < 39)
        if im is not None: return im, ax, ay

if 'SPR' in globals() and 'reg' in globals():                   # exec'd by sprites.py: each front (and a giant's back) replaced in place, the beasts' backs appended
    BK = {}
    for n in BEASTS:
        im, ax, ay = draw(n); assert n in SPR, n; SPR[n] = (im, ax, ay)
        bk = draw(n, True); fb, bb = im.getbbox(), bk[0].getbbox()
        if fb and bb and fb[3] != bb[3]:                          # (the back stands on the front's feet, to the pixel)
            from PIL import Image as _I
            sh = _I.new('RGBA', bk[0].size, (0, 0, 0, 0)); sh.paste(bk[0], (0, fb[3] - bb[3]), bk[0]); bk = (sh, bk[1], bk[2])
        BK[n] = bk
        if n + '_bk' in SPR: SPR[n + '_bk'] = bk
    for n in BEASTS:
        if n + '_bk' not in SPR: SPR[n + '_bk'] = BK[n]
elif __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(BEASTS)
    from PIL import Image
    rows = [sheet([(draw(n)[0], n), (draw(n, True)[0], n + '_bk')], int(os.environ.get('K', 4))) for n in names]
    W = max(r.width for r in rows); H = sum(r.height for r in rows); S = Image.new('RGBA', (W, H), (74, 96, 58, 255)); y = 0
    for r in rows: S.alpha_composite(r, (0, y)); y += r.height
    S.save(out); print(out)
