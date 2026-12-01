# The north's elder beasts from behind (R8, N-ELD; the main session's word of 1 Dec: backs as tools/art/beasts333b.py
# draws them). Their fronts are the user's own sheet (tools/art/elder_r8.py); their backs are modelled here in three
# dimensions with tools/art/beastkit333b.py, in the sheet's own colours, and seen as beasts333b sees every great beast
# from behind (BACK: the rump towards the eye, walking away up the screen, the head beyond), each on its front's canvas
# and anchor, standing on the front's feet. The Skerry Serpent's back is elder_r8.py's (its jaw cut away, the head a
# crested dome turned away).
#   from elderbk_r8 import backs3      ({name_bk: RGBA image} for the three)
import math, os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from beastkit333b import Model, View, render
import beasts333b as B
from beasts333b import legs4, RIME

FLEECE = ['#f2e6cc', '#d2c0a0', '#a08c74', '#6a5a50']; FLEGS = ['#9a8a76', '#6e6054', '#4a4044', '#2e282e']; HORN = ['#f2e4c2', '#d2bc92', '#a88e66', '#7a6448']
SHAG = ['#f6f2ea', '#d6d0cc', '#a6a0b0', '#686278']; SHAGD = ['#b8b0b0', '#868090', '#5c586c', '#3a3648']; IVORY = ['#fbf0d2', '#e8d4a4', '#c8ae7a', '#9a8058']
SHAFT = ['#7a5a3a', '#5a4028', '#3e2c1e', '#2a1e16']
ELK = ['#e8dcc0', '#c0a47c', '#8a7050', '#5a4632']; ELKD = ['#8a7050', '#5e4a38', '#40322a', '#2a2020']; ANTLER = ['#efe0c0', '#cbb48c', '#a28a64', '#76624a']

def hornfather():
    """a ram the size of a byre: a round body deep in fleece with snow on its back, short stout legs, the head low and its
    two great horns curled down and round either side of it"""
    m = Model()
    m.tube([(-16, 24, 0, 11.5), (-6, 27, 0, 13.5), (4, 28, 0, 13.5), (11, 27, 0, 11)], FLEECE, tex='fur', top=(RIME, -.74))
    legs4(m, FLEGS, [(9, 18, 4.4), (10, 10, 2.8), (10.4, 4.5, 2.1), (10.6, 0, 2.1)], [(-13, 18, 5.2), (-10, 11, 3.2), (-13.5, 4.5, 2.1), (-13, 0, 2.1)], 'hoof', zf=6, zh=6, tex='fur', stag=1.5)
    m.tube([(12, 28, 0, 8.4), (17, 32, 0, 6.6)], FLEECE, tex='fur')
    m.ball(20, 33, 0, 6.2, FLEECE, tex='fur'); m.tube([(22, 31, 0, 4.2), (27, 28, 0, 2.8)], FLEGS)
    for side in (1, -1):      # the horns: out from the crown, back, down and forward round the ear, the tip turning out
        pts = [(19 - 7*math.sin(t*.5)*0 + 6*math.cos(t)*(1 - t/9) - 2, 37 + 6.5*math.sin(t)*(1 - t/9), side*(5.5 + t*.55), 3.0 - t*.28) for t in [k*.45 for k in range(16)]]
        m.tube(pts, HORN, dark=0 if side > 0 else 1, tex='plates', step=1.6)
    m.tube([(-27, 27, 0, 2.6), (-29.5, 23, 0, 1.8), (-29.6, 20, 0, 1.2)], FLEECE, tex='fur')
    return m

def oldtusk():
    """the oldest mammoth of the Hoarfast: a hill of white shag to its hooves, a high domed head, tusks long and swept up
    and in, and the broken shafts of old spears standing out of its shoulder"""
    m = Model()
    m.tube([(-22, 31, 0, 13), (-10, 35, 0, 16), (3, 39, 0, 17), (12, 39, 0, 15)], SHAG, tex='shag', top=(RIME, -.72))
    legs4(m, SHAGD, [(9, 27, 7.6), (10, 15, 5.8), (10.2, 6, 4.9), (10.4, 0, 5.0)], [(-16, 27, 8.2), (-14.6, 15, 5.9), (-15.2, 6, 4.9), (-15.2, 0, 5.0)], 'pillar', SHAGD, zf=8, zh=7.5, tex='shag', stag=2.5, claw='#ece2cc')
    for i in range(24):      # the skirt of hair from flank and belly, longer than a man is tall
        x = -26 + i*2.1; yb = 35 - 16*math.sin(min(1, (x + 28)/44)*math.pi*.9)
        for side in (1, -1):
            z = (11.5 + 2*math.sin(i*1.3))*side; ln = 10 + (i*5 % 5)
            m.tube([(x, yb + 4, z, 2.6), (x - .8, yb - ln*.5, z*1.08, 1.9), (x - .3, yb - ln, z*1.1, 1.0)], SHAGD if i % 3 else SHAG, dark=0 if side > 0 else 1, tex='shag', seam=1)
    m.tube([(14, 40, 0, 12), (21, 43, 0, 10)], SHAG, tex='shag'); m.ball(24, 48, 0, 10.2, SHAG, tex='shag', top=(RIME, -.7))
    for side in (1, -1): m.plate([(20, 46, 7.8*side), (18, 37, 9*side), (22.4, 38, 8.4*side)], SHAGD, dark=0 if side > 0 else 1)
    for side in (1, -1):      # the tusks: down, out, then up and in, longer than the beast is high at the shoulder
        z = 5*side; m.tube([(30, 30, z, 2.9), (36, 20, z*1.5, 2.5), (43, 15, z*2.1, 2.1), (50, 18, z*2.4, 1.6), (53, 26, z*2.3, 1.1), (51, 33, z*2.0, .6)], IVORY, dark=0 if side > 0 else 1, hi='#fffdf6')
    for (x, y, z, dx, dy) in ((4, 50, 6, -3, 9), (-3, 48, 9, -4, 8), (8, 47, -4, -2, 9)):      # old spear shafts, broken off in its hide
        m.tube([(x, y, z, .9), (x + dx, y + dy, z*1.2, .7)], SHAFT)
    m.tube([(-34, 31, 0, 1.6), (-36, 24, 0, 1.1), (-36, 20, 0, 1.8)], SHAGD, tex='shag')
    B.stretch(m, 6, 27); return m

def thunderelk():
    """an elk of the deep weald as tall as a cart is long: long legs, a shaggy mane on neck and chest, and antlers like a
    winter oak with blue fire crawling between their tines"""
    m = Model()
    m.tube([(-17, 30, 0, 7.6), (-6, 31, 0, 8.6), (4, 32, 0, 8.6), (11, 34, 0, 9.4)], ELK, tex='fur')
    legs4(m, ELKD, [(10, 29, 5.0), (11, 17, 2.6), (11.6, 6, 1.7), (12.2, 0, 1.7)], [(-15, 29, 6.6), (-11, 18, 3.2), (-16, 7, 1.8), (-15.4, 0, 1.7)], 'hoof', ['#5a4a46', '#3c3036', '#2a2228', '#1c161c'], zf=5.4, zh=5.2, tex='fur', stag=2)
    m.tube([(12, 35, 0, 8.6), (16, 42, 0, 6.2), (19, 47, 0, 5.0)], ELK, tex='shag'); m.tube([(19.5, 48, 0, 4.6), (24, 46, 0, 3.4), (28, 44, 0, 2.4)], ELK)
    for side in (1, -1): m.plate([(18, 50, 3.6*side), (14.6, 52.6, 5.2*side), (17.4, 48.6, 4.2*side)], ELK, dark=0 if side > 0 else 1)
    tips = []
    for side in (1, -1):
        z = 2.6*side; dk = 0 if side > 0 else 1
        beam = [(19, 51, z, 1.8), (16, 58, z*2.6, 1.5), (12, 65, z*3.8, 1.2), (6, 71, z*4.8, .9), (0, 75, z*5.4, .6)]; m.tube(beam, ANTLER, dark=dk)
        for (bx, by, bz, _) in beam[1:4]:
            for (dx, dy) in ((4.5, 7), (-1.5, 8), (1.5, 9)):
                m.tube([(bx, by, bz, .7), (bx + dx, by + dy, bz*1.08, .35)], ANTLER, dark=dk); tips.append((bx + dx, by + dy, bz*1.08))
    for (x, y, z) in tips[::2]: m.glow(x, y + .5, z, '#a8d8ff')
    m.tube([(-25, 31, 0, 1.6), (-26.5, 28, 0, 1.0)], ELK)
    m.ball(-22.5, 31, 0, 4.4, ['#fbf6ea', '#ece2cc', '#cfc2a4', '#9a8a70'])      # the elk's pale rump patch
    B.stretch(m, 4, 29); return m

CANVAS = {'mgq_wb_hornfather': (hornfather, 136, 100, 68, 98, 1.9), 'mgq_wb_oldtusk': (oldtusk, 150, 104, 75, 102, 1.5), 'mgq_wb_thunderelk': (thunderelk, 132, 112, 66, 110, 1.6)}
def backs3(fronts):
    from PIL import Image
    out = {}
    for n, (fn, W, H, ax, ay, k) in CANVAS.items():
        m = fn(); m.name = n + '_bk'
        for i in range(40):
            im = render(m, View(B.BACK.yaw, B.BACK.pitch, k*1.5*(1 - .02*i)), W, H, ax, ay, fit=i < 39)
            if im is not None: break
        fb, bb = fronts[n].getbbox(), im.getbbox()      # (standing on the front's feet, to the pixel)
        if fb and bb and fb[3] != bb[3]: sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.paste(im, (0, fb[3] - bb[3]), im); im = sh
        out[n + '_bk'] = im
    return out
