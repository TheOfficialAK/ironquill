# The phoenix drawn (iq-m5-337f; docs/designs/phoenix-design.html, P11 A, from the user's reference: a small long-tailed
# chick, a standing bird with its wings half raised, a great form rising with its wings spread and its tail in flame; a
# gold-cream body, red and orange flight feathers, flame trailing from the tail and the crest). Every one built as a bird
# is built, in three dimensions with tools/art/beastkit333b.py (a barrel of breast and back, a neck in its S, a skull and a
# hooked beak, scaled shanks and talons, each flight feather its own tapering quill fanned from the wrist, the coverts laid
# over their roots, the tail's long plumes), seen side-on with a quarter-turn towards the eye as the other great beasts are
# (view/rig.js gaitParts cuts the bottom rows as the legs, front and back of the middle) and from behind ('_bk', walking away
# up the screen). The fire is its own: tongues of flame along the crest, the tail and the trailing edges, drawn outside the
# ramps (emissive, never outlined), the hottest at the root. Hue-shifted ramps lightest first (warm lights, cool darks,
# never black), banded light from the upper left, a coloured outline from what it wraps (the pixel-world-design skill).
#   ms_beast_ember          the Emberling: a chick on the swarms' frame, and 'ms_beast_ember_ash' its heap of ash
#   mgq_wb_phoenix(_bk)     the grown bird, an elder beast, on the birds' gait
#   mgq_wb_flame(_bk)       the Undying Flame, the great form, its wings spread wide and its tail a river of flame
#   ic_wb_phoenix, ic_wb_flame and their floor sprites 'lf_wb_*': the Phoenix Pinion and the Ember Heart
#   rm_ashnest              the ash nest on the realm map (view/beastmap.js)
# Exec'd last by sprites.py (after kit334t.py), every older sprite keeping its place; or on its own to preview:
#   python3 tools/art/phoenix337.py <out.png> [names]     (a sheet at 4x, fronts and backs)
import math, os, sys
_here = os.path.dirname(os.path.abspath(__file__)) if '__file__' in globals() else '/home/claude/ironquill/tools/art'
if 'BK_HERE' in globals(): _here = BK_HERE
sys.path.insert(0, _here)
from beastkit333b import Model, View, render, sheet, rgb
from PIL import Image as _PI

class _V:
    def __init__(v, yaw, pitch): v.yaw, v.pitch = yaw, pitch
FRONT = _V(-.24, .34)                 # side-on, its head a little towards the eye (as the other great beasts)
BACK = _V(1.0, .42)                   # walking away up the screen: the tail towards the eye, the head beyond

# ------------------------------------------------------------------ ramps (lightest first; warm lights, cool darks, never black)
GOLD = ['#fff0c4', '#f2c676', '#c98a4a', '#8c5238']        # the gold-cream of its body and back
CREAM = ['#fff8e2', '#f6dca4', '#d6a66c', '#9c6a4c']       # its breast and throat, paler
COVR = ['#ffc866', '#f2903a', '#bc5a2c', '#7c3428']        # the orange coverts over the wing
FLIGHT = ['#ff8c50', '#e44a30', '#a82a2e', '#661a2c']      # the red flight feathers
FLDK = ['#e0603e', '#b0302c', '#7a1e2c', '#4a1426']        # the far wing's, and the quills' undersides
SHANK = ['#d48a48', '#9a5232', '#64302a', '#3e1c22']       # the scaled shanks and toes
BEAK = ['#fff0b0', '#e8bc5c', '#a8782e', '#64461e']        # the hooked beak, horn-gold
CLAWR = ['#f4ead4', '#c4b294', '#8a786a', '#544850']
ASH = ['#b4aaa4', '#867c7a', '#5c5458', '#3c363e']         # ash, warm grey
ASHD = ['#7c706e', '#564e50', '#3a3438', '#262228']
CHAR = ['#6a5446', '#46342e', '#2e2224', '#1e1618']        # charred wood
# the fire itself (emissive: banded too, so a tongue of flame has its hot core and its cooler edge, but never outlined)
FIRE = ['#fff6c0', '#ffd060', '#ff9a34', '#f05a22']
FIRED = ['#ffd468', '#ff9c38', '#f0642a', '#c8401e']       # the far side's tongues, a step cooler
WHITE = '#fffbe8'
# the Undying Flame's own ramps: everything a step hotter, the body itself burning gold and the wings flame-red to orange
HOTG = ['#fff8d8', '#ffd88a', '#f49a46', '#b4502c']        # its body, white-gold heat on the lit side
HOTC = ['#fffcec', '#ffecb0', '#f8bc6a', '#c4743c']        # its breast, near white
HOTF = ['#ffb460', '#ff6a2e', '#d6342a', '#8a1e2a']        # its flight feathers
HOTO = ['#ffe080', '#ffa840', '#e2642a', '#9c3a26']        # its coverts
HOTD = ['#ff8a46', '#e0482c', '#a42a2a', '#6a1a28']        # the far wing

def flame(m, pts, ramp=FIRE, dark=0):
    """a tongue of flame along pts [(x, y, z, r)], broad at its root and licking out to a point; emissive"""
    return m.tube(pts, ramp, dark=dark, emit=1, norim=1, noseam=1, solid=0)

def feather(m, a, b, z0, z1, r0, ramp, dark, tip=None, bend=0):
    """one flight feather from its root a to its tip b, a quill that tapers, its vane bowed by bend"""
    (ax, ay), (bx, by) = a, b; mx, my = (ax + bx)/2 - (by - ay)*bend, (ay + by)/2 + (bx - ax)*bend
    P = m.tube([(ax, ay, z0, r0), (mx, my, (z0 + z1)/2, r0*.82), (bx, by, z1, r0*.3)], ramp, dark=dark, seam=.7)
    if tip: flame(m, [(bx, by, z1, r0*.55), (bx + (bx - mx)*.35, by + (by - my)*.35 + 1.2, z1, r0*.32), (bx + (bx - mx)*.6, by + (by - my)*.6 + 2.6, z1, .2)], tip, dark)
    return P

def leg(m, x, z, dk, st, hip=19, reach=0):
    """a bird's leg: the thigh hidden in the body's feathers, the long scaled shank down to the foot, three toes forward
    and one back, each hooked with a claw"""
    m.tube([(x, hip + 2, z, 3.4), (x - 1.2 + st*.3, hip - 4, z, 2.4)], GOLD, dark=dk, tex='feather')        # the feathered thigh
    m.tube([(x - 1.2 + st*.3, hip - 4, z, 1.5), (x + st + reach, 1.4, z, 1.05)], SHANK, dark=dk, tex='plates', step=1.6)
    fx = x + st + reach
    for k in (-1, 0, 1):
        m.tube([(fx, 1.1, z + k*.9, .8), (fx + 2.6, .55, z + k*1.4, .6)], SHANK, dark=dk)
        m.tube([(fx + 2.6, .55, z + k*1.4, .45), (fx + 3.5, .9, z + k*1.5, .16)], CLAWR, dark=dk, norim=1, hi='#fffaf0')
    m.tube([(fx, 1.1, z, .6), (fx - 2.0, .6, z, .3)], CLAWR, dark=dk, norim=1)

def head(m, hx, hy, hr, big=1.):
    """the skull, the hooked beak, the eye, the cheek's flare and the crest of flame plumes swept back"""
    m.ball(hx, hy, 0, hr, GOLD, tex='feather', under=(CREAM, .2))
    m.tube([(hx + hr*.7, hy + hr*.15, 0, hr*.46), (hx + hr*1.45, hy - hr*.05, 0, hr*.32), (hx + hr*1.75, hy - hr*.5, 0, hr*.18), (hx + hr*1.55, hy - hr*.85, 0, .3)], BEAK, hi='#fffbe0')
    m.tube([(hx + hr*.7, hy - hr*.25, 0, hr*.26), (hx + hr*1.3, hy - hr*.4, 0, hr*.14)], ['#e8bc5c', '#a8782e', '#6e4c22', '#46301a'])
    for z in (hr*.68, -hr*.68): m.eye(hx + hr*.35, hy + hr*.22, z, '#ffe27a', '#5a1e1c')
    m.mark([(hx + hr*.55, hy - hr*.05, hr*.7), (hx - hr*.3, hy - hr*.45, hr*.75)], '#e44a30')                 # the red streak behind the eye
    # the crest: long plumes up and back from the crown, gold at the root, red along, each ending in flame
    for i in range(5):
        a = 2.0 + i*.22; ln = (8.5 - abs(i - 1.5)*1.2)*big
        bx, by = hx - hr*.2 + math.cos(a)*ln, hy + hr*.6 + math.sin(a)*ln
        P = m.tube([(hx - hr*.1 - i*.3, hy + hr*.55, 0, .95*big), ((hx + bx)/2, (hy + hr*.6 + by)/2 + 1, 0, .8*big), (bx, by, 0, .35)], FLIGHT if i % 2 else COVR, seam=.6)
        flame(m, [(bx, by, 0, .9*big), (bx + math.cos(a)*2.4*big, by + math.sin(a)*2.6*big + 1, 0, .55*big), (bx + math.cos(a)*4.8*big, by + math.sin(a)*4.2*big + 2.2, 0, .18)])

def wing(m, side, sh, el, wr, nprim, plen, nsec, slen, up=0, bk=0, lift=0., tip=FIRE, raised=1., hot=False):
    """a wing, raised: the arm from the shoulder to the elbow and the wrist, the primaries fanned from the wrist (up and
    back, gaps at their tips, the outer ones longest), the secondaries hanging along the forearm, the coverts over their
    roots in two rows; the far wing a band darker and a step behind"""
    z = sh[2]; dk = 0 if side > 0 else 1; zz = z*1.5
    G, C, F, D = (HOTG, HOTO, HOTF, HOTD) if hot else (GOLD, COVR, FLIGHT, FLDK)
    m.tube([(sh[0], sh[1], z, 3.4), (el[0], el[1], el[2], 2.6), (wr[0], wr[1], wr[2], 1.8)], G if side > 0 else C, dark=dk, tex='feather')
    R1, R2 = (F, C) if side > 0 else (D, F)
    for f in range(nprim):                                        # primaries from the wrist, fanned up and back
        ang = (1.55 - lift) + f*(.26 + .02*raised); ln = plen - f*.6
        ex, ey = wr[0] + math.cos(ang)*ln, wr[1] + math.sin(ang)*ln*.95
        feather(m, (wr[0] - f*.5, wr[1] - f*.7), (ex, ey), zz, zz*1.04, 1.85, R1 if f % 2 == 0 else R2, dk, tip=(tip if hot else (tip if f < nprim - 1 else None) if side > 0 or f % 2 else None) if side > 0 or not hot else FIRED, bend=.06)
        if hot:                                                   # flame running along the feather's trailing edge, not only at its tip
            mx, my = wr[0] + math.cos(ang)*ln*.55, wr[1] + math.sin(ang)*ln*.52
            tongue(m, mx, my, zz*1.05, math.cos(ang - .9), math.sin(ang - .9), ln*.42, 1.2, FIRE if side > 0 else FIRED, dark=dk)
    for f in range(nsec):                                         # secondaries along the forearm and the arm, hanging back
        a2 = f/max(1, nsec - 1); bx, by = wr[0] + (el[0] - wr[0])*a2*1.2 - 1.5*a2, wr[1] + (el[1] - wr[1])*a2*1.2 - 2*a2
        ex, ey = bx - slen*.75 + f*.4, by - slen*.6 - f*.25
        feather(m, (bx, by), (ex, ey), zz*.98, zz, 1.7, R2 if f % 2 else R1, dk, tip=FIRED if (side > 0 and (hot or f % 2 == 0)) else None, bend=-.05)
    # the coverts: two rows of short gold and orange feathers over the roots
    for row, (rr, ramp, ln) in enumerate(((1.0, GOLD, 5.5), (.6, COVR, 7.5))):
        for f in range(6):
            a2 = f/5.; bx = sh[0] + (wr[0] - sh[0])*a2*.95 - row*1.5; by = sh[1] + (wr[1] - sh[1])*a2*.95 - row*2.2
            if hot: ramp = HOTG if row == 0 else HOTO
            m.tube([(bx, by, zz*1.02 + row*.3*side, 1.6), (bx - ln*.6, by - ln*.55, zz*1.03 + row*.3*side, .9)], ramp if side > 0 else (HOTD if hot else FLDK) if row else C, dark=dk, seam=.6, tex='feather')

def tongue(m, x, y, z, dx, dy, ln, r, ramp=FIRE, waves=1.0, dark=0):
    """a long licking tongue of flame from (x, y) along (dx, dy), rising as it goes, wavering side to side and thinning"""
    L = math.hypot(dx, dy) or 1; dx, dy = dx/L, dy/L; nx, ny = -dy, dx; pts = []
    for k in range(6):
        u = k/5.; w = math.sin(u*math.pi*1.6 + x*.3)*ln*.07*waves
        pts.append((x + dx*ln*u + nx*w, y + dy*ln*u + ny*w + u*u*ln*.18, z, max(.15, r*(1 - u)**.8)))
    return flame(m, pts, ramp, dark)

def tail(m, root, plumes, z0=0., big=1., hot=False):
    """the tail: long plumes from the rump, each a gold quill reddening along its length, its end a streamer of flame"""
    rx, ry = root
    for i, (ex, ey, ez, cx, cy) in enumerate(plumes):
        ramp = ((HOTO, HOTF, HOTF, HOTO, HOTD, HOTF) if hot else (COVR, FLIGHT, FLIGHT, COVR, FLDK, FLIGHT))[i % 6]
        m.tube([(rx, ry - i*.3, z0 + ez*.2, 2.4*big), (cx, cy, z0 + ez*.6, 1.9*big), ((cx + ex)/2, (cy + ey)/2, z0 + ez*.85, 1.4*big), (ex, ey, z0 + ez, .7*big)], ramp, dark=1 if ez < 0 else 0, tex='feather', seam=.6)
        # the eye at a plume's end, as a peacock's, a ring of gold about a hot heart
        m.ball(ex + (cx - ex)*.12, ey + (cy - ey)*.12, z0 + ez + .3, 1.5*big, GOLD, dark=1 if ez < 0 else 0)
        m.glow(ex + (cx - ex)*.12, ey + (cy - ey)*.12, z0 + ez + 2*big, FIRE[1])
        tongue(m, ex, ey, z0 + ez, ex - cx, ey - cy, (19 if hot else 13)*big, (2.6 if hot else 1.9)*big, FIRE if ez >= 0 else FIRED)

# ------------------------------------------------------------------ the grown bird: standing, its wings half raised
def phoenix():
    m = Model()
    # the body: the barrel of the back and breast, tilted, the breast forward and up
    m.tube([(-14, 24, 0, 5.4), (-6, 25, 0, 7.6), (2, 27.5, 0, 8.4), (7, 31, 0, 7.8)], GOLD, tex='feather', under=(CREAM, .45))
    m.tube([(5, 30, 0, 7.4), (10, 35, 0, 5.4), (12.5, 40, 0, 4.0), (13, 44, 0, 3.4)], CREAM, tex='feather', top=(GOLD, -.35))      # the breast and the neck in its S
    head(m, 15, 47, 3.8)
    for side in (1, -1):                                          # the legs, one a step ahead of the other
        leg(m, -1 + side*1.2, 3.4*side, 0 if side > 0 else 1, 2.0*side)
    # the wings, half raised, the far one higher behind and in shade
    for side in (1, -1):
        z = 6.4*side; bk = 0 if side > 0 else -3; up = 0 if side > 0 else 3
        wing(m, side, (3, 33, z), (-5 + bk, 42 + up, z*1.4), (-1 + bk, 53 + up, z*1.4), 7, 19, 7, 15, tip=FIRE)
    tail(m, (-15, 23), [(-46, 22, 1.5, -30, 20), (-48, 14, .5, -32, 15), (-44, 7, -1.0, -30, 12), (-50, 29, -.8, -32, 25), (-40, 2.5, 0, -27, 9)])
    # sparks sat in the plumage, and the heart's glow at the breast
    for (x, y, z, c) in ((-9, 30, 7.2, FIRE[1]), (-2, 33, 8.0, FIRE[0]), (-12, 27, 5.6, FIRE[2]), (6, 37, 6.4, FIRE[1])): m.glow(x, y, z, c)
    return m

# ------------------------------------------------------------------ the Undying Flame: rising, its wings spread, its tail a river of flame
def undying():
    """the great form: not the grown bird made larger but a bird of fire, its body burning white-gold, its wings thrown
    wide (the near one forward and out, the far one up and back) with flame running along every flight feather, and its
    tail a broad river of fire pouring down and away behind it"""
    m = Model()
    m.tube([(-12, 30, 0, 6.6), (-4, 32, 0, 9.2), (4, 35.5, 0, 10.0), (9, 40, 0, 9.0)], HOTG, tex='feather', under=(HOTC, .42))
    m.tube([(7, 39, 0, 8.6), (12, 46, 0, 6.4), (14.5, 53, 0, 4.8), (15, 58, 0, 4.0)], HOTC, tex='feather', top=(HOTG, -.35))
    head(m, 17.5, 61.5, 4.6, big=1.5)
    # the legs hanging as it rises, the talons just touching the ground, reaching forward
    for side in (1, -1):
        leg(m, 1 + side*1.4, 4.0*side, 0 if side > 0 else 1, 2.6*side, hip=26, reach=3)
    # the wings spread wide: the near one thrown forward and out towards the eye, the far one high and back
    wing(m, 1, (4, 42, 8), (8, 56, 16), (16, 70, 18), 11, 32, 9, 22, lift=.55, tip=FIRE, raised=1.6, hot=True)
    wing(m, -1, (4, 42, -8), (-14, 60, -13), (-12, 78, -14), 11, 30, 9, 20, lift=.15, tip=FIRED, raised=1.5, hot=True)
    # a fringe of flame along each wing's leading edge
    for (side, sh, wr) in ((1, (4, 44, 9), (16, 70, 19)), (-1, (4, 44, -9), (-12, 78, -15))):
        for k in range(6):
            u = k/5.; x = sh[0] + (wr[0] - sh[0])*u; y = sh[1] + (wr[1] - sh[1])*u + 2; z = sh[2] + (wr[2] - sh[2])*u
            flame(m, [(x, y, z*1.04, 1.8), (x - 1.2, y + 4.0, z*1.04, 1.0), (x - 1.6, y + 7.5, z*1.04, .2)], FIRE if side > 0 else FIRED, 0)
    # the tail: the plumes long and swept down and back, and over them a broad river of fire pouring off the rump
    tail(m, (-13, 28), [(-62, 34, 1.5, -36, 28), (-66, 22, .4, -40, 20), (-60, 11, -1.2, -38, 14), (-68, 44, -.6, -38, 34), (-54, 4, .2, -34, 8), (-70, 30, 2.4, -42, 26), (-64, 16, 1.0, -40, 17)], big=1.25, hot=True)
    for j, (x, y, z) in enumerate(((-18, 30, 3), (-24, 26, 1), (-30, 32, 2.5), (-36, 22, 0), (-42, 30, 1.5), (-48, 18, .5), (-34, 38, 2), (-52, 26, 1), (-28, 20, -1.5), (-44, 38, -1))):
        tongue(m, x, y, z, -1, (.25 if j % 2 else -.15), 16 + (j % 3)*4, 2.8 - (j % 3)*.4, FIRE if z >= 0 else FIRED, waves=1.4)
    # heat pouring off the body: a mantle of small flames over the back and the crown of the breast
    for (x, y, z) in ((-8, 38, 6), (-2, 42, 7), (4, 44, 6.5), (-12, 35, 4.5), (8, 46, 5)):
        tongue(m, x, y, z, -.4, 1, 7, 1.5, FIRE)
    for (x, y, z, c) in ((-8, 37, 8.6, FIRE[0]), (0, 41, 9.6, FIRE[1]), (-11, 33, 6.4, FIRE[1]), (7, 46, 7.6, FIRE[0]), (-3, 30, 8.6, FIRE[2]), (3, 36, 9.8, WHITE), (-20, 30, 4, FIRE[0]), (-34, 28, 2, FIRE[1]), (10, 52, 6, WHITE)): m.glow(x, y, z, c)
    return m

# ------------------------------------------------------------------ the Emberling: a chick, round, big-headed, its long tail tipped with fire
def emberling():
    m = Model()
    m.tube([(-3.6, 6.0, 0, 3.0), (-.6, 6.6, 0, 3.8), (2.2, 7.6, 0, 3.2)], GOLD, under=(CREAM, .35))
    m.ball(3.8, 10.4, 0, 2.9, GOLD, under=(CREAM, .3))
    m.tube([(6.0, 10.6, 0, 1.0), (7.6, 10.0, 0, .55), (7.9, 9.1, 0, .2)], BEAK, hi='#fffbe0')
    for z in (2.0, -2.0): m.eye(4.8, 11.0, z, '#ffe27a', '#5a1e1c')
    for k, (a, ln) in enumerate(((2.2, 3.2), (2.55, 2.6))):                   # a little crest, two plumes of flame
        bx, by = 3.0 + math.cos(a)*ln, 12.6 + math.sin(a)*ln
        flame(m, [(3.2, 12.6, 0, .85), (bx, by, 0, .55), (bx - 1.0, by + 1.4, 0, .15)])
    for side in (1, -1):                                          # the wing stubs, held up a little
        z = 2.6*side; dk = 0 if side > 0 else 1
        m.tube([(.4, 8.0, z, 1.6), (-2.6, 10.2, z*1.15, 1.2), (-4.2, 9.4, z*1.2, .4)], FLIGHT if side > 0 else FLDK, dark=dk)
    for side in (1, -1):                                          # thin legs
        z = 1.2*side; dk = 0 if side > 0 else 1
        m.tube([(.4 + side*.6, 3.4, z, .55), (.8 + side*.9, .5, z, .45)], SHANK, dark=dk)
        m.tube([(.8 + side*.9, .45, z, .4), (2.2 + side*.9, .4, z, .3)], SHANK, dark=dk)
    for i, (ex, ey) in enumerate(((-11.5, 7.6), (-12.0, 4.4))):               # the long tail: two plumes, each tipped with fire
        m.tube([(-5.4, 6.0 - i*.4, -.3*i, 1.1), (-8.4, 6.8 - i*1.2, -.3*i, .8), (ex, ey, -.3*i, .35)], COVR if i else FLIGHT, dark=i)
        flame(m, [(ex, ey, -.3*i, .9), (ex - 1.8, ey + .8, -.3*i, .6), (ex - 3.4, ey + 2.4, -.3*i, .15)], FIRE if not i else FIRED)
    m.glow(-.6, 7.2, 3.8, FIRE[1])
    return m

BEASTS = {                                  # (name: model, canvas w, h, feet x, y, a first scale; each drawn as large as its canvas holds)
    'mgq_wb_phoenix': (phoenix, 140, 98, 70, 96, 1.5),
    'mgq_wb_flame': (undying, 210, 136, 105, 133, 1.5),
    'ms_beast_ember': (emberling, 30, 22, 15, 20, 1.0),
}
def draw(name, back=False):
    fn, W, H, ax, ay, k = BEASTS[name]; m = fn(); m.name = name + ('_bk' if back else '')
    V = BACK if back else FRONT
    for i in range(40):                                  # as large as its canvas holds (each view on its own), never past it
        im = render(m, View(V.yaw, V.pitch, k*1.5*(1 - .02*i)), W, H, ax, ay, fit=i < 39)
        if im is not None: return im, ax, ay

# ------------------------------------------------------------------ the Emberling's heap of ash (struck down, before it rises)
def ember_ash():
    W, H = 22, 12; im = _PI.new('RGBA', (W, H), (0, 0, 0, 0)); P = im.load()
    cx, cy, rx, ry = 11, 9.0, 8.5, 4.6
    for y in range(H):
        for x in range(W):
            u, v = (x + .5 - cx)/rx, (y + .5 - cy)/ry
            if u*u + v*v > 1 or y > 10: continue
            h = (1 - u*u - v*v)**.5                                  # a low mound, lit from the upper left
            l = -u*.55 - v*.62 + h*.56; b = 0 if l > .5 else 1 if l > .15 else 2 if l > -.2 else 3
            if ((x*7 + y*13) % 11 == 0) and b < 3: b += 1             # flecks of darker ash
            P[x, y] = rgb((ASH if (x + y) % 5 else ASHD)[b]) + (255,)
    for (x, y) in ((4, 9), (17, 9), (8, 10), (14, 10), (11, 10)): P[x, y] = rgb(ASHD[3]) + (255,)
    for (x, y, c) in ((9, 7, FIRE[1]), (12, 6, FIRE[0]), (14, 8, FIRE[2]), (7, 8, FIRE[3]), (11, 8, FIRE[2])): P[x, y] = rgb(c) + (255,)
    for (x, y) in ((10, 4), (12, 4), (11, 3)): P[x, y] = rgb(CHAR[0]) + (255,)   # a charred quill sticking up
    P[11, 2] = rgb(FIRE[1]) + (255,)
    return im, 11, 10

# ------------------------------------------------------------------ the ash nest on the realm map (at the map's scale, a person a few pixels)
def ash_nest():
    W, H = 30, 18; im = _PI.new('RGBA', (W, H), (0, 0, 0, 0)); P = im.load(); cx, cy = 15, 11.5
    put = lambda x, y, c: P.__setitem__((int(x), int(y)), rgb(c) + (255,)) if 0 <= int(x) < W and 0 <= int(y) < H else None
    for y in range(H):                                              # the bed of warm ash, lit from the upper left
        for x in range(W):
            u, v = (x + .5 - cx)/10.5, (y + .5 - cy)/5.2
            if u*u + v*v <= 1:
                l = -u*.5 - v*.7 + (1 - u*u - v*v)**.5*.5; b = 0 if l > .45 else 1 if l > .1 else 2 if l > -.25 else 3
                put(x, y, ASH[b])
    # the ring of charred trunks laid round it, the far ones first; each a log with its lit top and its burnt end
    logs = [(a, 9.6, 4.6) for a in [i/11*6.283 for i in range(11)]]
    for (a, rr, rv) in sorted(logs, key=lambda t: math.sin(t[0])):
        x0, y0 = cx + math.cos(a)*rr, cy + math.sin(a)*rv; t = a + 1.4; L = 4.2
        x1, y1 = x0 + math.cos(t)*L*.5, y0 + math.sin(t)*L*.25
        n = int(L*1.4) + 1
        for k in range(n + 1):
            X = x0 + (x1 - x0)*k/n; Y = y0 + (y1 - y0)*k/n - 1.2
            put(X, Y, CHAR[0] if k % 3 else CHAR[1]); put(X, Y + 1, CHAR[2]); put(X, Y + 2, CHAR[3])
        if math.sin(a) > .2: put(x1, y1 - 1, FIRE[2])                   # an ember at a near log's end
    # the hollow: deeper ash in the middle, embers breathing in it, a feather's flame at the heart
    for (x, y) in ((13, 11), (14, 11), (15, 11), (16, 11), (17, 11), (14, 12), (15, 12), (16, 12)): put(x, y, ASHD[2])
    for (x, y, c) in ((14, 11, FIRE[2]), (16, 12, FIRE[3]), (15, 11, FIRE[1]), (17, 11, FIRE[3]), (13, 12, FIRE[3])): put(x, y, c)
    for (x, y, c) in ((15, 10, FIRE[0]), (15, 9, FIRE[1]), (16, 8, FIRE[2])): put(x, y, c)
    return im, 15, 15

# ------------------------------------------------------------------ the prizes' icons (16 x 16, as the other beasts' prizes)
def _icons():
    # monsters80's hand-drawing helpers, taken whole: later scripts (canines330c) reuse the names band and lit for their own
    src = open(os.path.join(_here, 'monsters80.py')).read(); a = src.index('def segpts'); b = src.index('def dots')
    K = dict(globals()); exec(src[a:b], K); limb, blob, poly, lit = K['limb'], K['blob'], K['poly'], K['lit']
    s = S(16, 16)                                                  # the Phoenix Pinion: a staff tipped with a burning flight feather
    limb(s, 2, 15, 10, 6, .9, ['#c89a6a', '#8e643e', '#5e3e2c', '#3a2622'], 0)
    for (x, y) in ((4, 13), (7, 10)): s.p(x, y, BEAK[1])            # its gold bands
    poly(s, [(9, 7), (11, 3), (13, 1), (14, 2), (13, 5), (11, 8)], FLIGHT, 0)
    s.line(10, 7, 13, 2, COVR[0])
    for (x, y, c) in ((14, 1, FIRE[0]), (15, 0, FIRE[1]), (13, 0, FIRE[2]), (15, 2, FIRE[2]), (12, 1, FIRE[3])): lit(s, x, y, c)
    lit(s, 11, 4, FIRE[1]); reg('ic_wb_phoenix', s, 8, 8)
    s = S(16, 16)                                                  # the Ember Heart: a coal of the Undying Flame on a gold chain
    for t in range(9):
        a = math.pi*(.1 + .8*t/8); s.p(8 + int(round(math.cos(a)*6)), 6 - int(round(math.sin(a)*5)), BEAK[1] if t % 2 else BEAK[2])
    blob(s, 8, 10, 3.6, 3.8, ['#5a4440', '#3e2e2e', '#2a1e22', '#1e1418'], 0)
    for (x, y, c) in ((7, 9, FIRE[0]), (8, 10, FIRE[1]), (9, 9, FIRE[2]), (6, 11, FIRE[3]), (9, 12, FIRE[2]), (8, 8, FIRE[1])): lit(s, x, y, c)
    s.p(6, 8, '#8a6a5a'); reg('ic_wb_flame', s, 8, 8)
    for icn in ('ic_wb_phoenix', 'ic_wb_flame'):                   # laid on the floor, as tools/art/heroes82.py floor_of
        im = SPR[icn][0]; src = im.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a)
        W2, H2 = 22, 14; out = _PI.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = out.load()
        for y in range(H2):
            for x in range(W2):
                u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58
                sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
                if 0 <= sx < 16 and 0 <= sy < 16:
                    c = src[int(sx), int(sy)]
                    if c[3] > 0: o[x, y] = c
        b = out.getbbox()
        if b: out = out.crop(b)
        SPR['lf_' + icn[3:]] = (out, out.width//2, out.height - 2)

if 'SPR' in globals() and 'reg' in globals():                   # exec'd by sprites.py: appended, so nothing moves
    for n in BEASTS:
        im, ax, ay = draw(n); SPR[n] = (im, ax, ay)
        if n.startswith('mgq_'):
            bk = draw(n, True); fb, bb = im.getbbox(), bk[0].getbbox()
            if fb and bb and fb[3] != bb[3]:                      # (the back stands on the front's feet, to the pixel)
                sh = _PI.new('RGBA', bk[0].size, (0, 0, 0, 0)); sh.paste(bk[0], (0, fb[3] - bb[3]), bk[0]); bk = (sh, bk[1], bk[2])
            SPR[n + '_bk'] = bk
    SPR['ms_beast_ember_ash'] = ember_ash()
    SPR['rm_ashnest'] = ash_nest()
    _icons()
elif __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(BEASTS)
    rows = []
    for n in names:
        it = [(draw(n)[0], n)] + ([(draw(n, True)[0], n + '_bk')] if n.startswith('mgq_') else [(ember_ash()[0], 'ash'), (ash_nest()[0], 'nest')])
        rows.append(sheet(it, int(os.environ.get('K', 4))))
    W = max(r.width for r in rows); H = sum(r.height for r in rows); S0 = _PI.new('RGBA', (W, H), (74, 70, 58, 255)); y = 0
    for r in rows: S0.alpha_composite(r, (0, y)); y += r.height
    S0.save(out); print(out)
