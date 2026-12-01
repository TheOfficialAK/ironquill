# R7b, the bosses at native size (the user, 1 Dec: bosses "have to feel 3 dimensional not 2d sticker"). The one hand-made
# master drawn at twice the world's pixels, the Bone Warden (a 30 x 44 sprite at kind boss's scale 2, view/world.js), is
# modelled here in three dimensions with the great beasts' kit (beastkit333b.py: tubes, balls and plates lit from the
# world's one sun in banded, hue-shifted ramps, a rim and a coloured outline) at the size it stands in the world, and drawn
# 1:1. It keeps its identity: a crowned dead king in a crimson cloak, a soul-fire in its ribs, a longsword.
# Usage: python3 tools/art/bosses7b.py <out.png> [names]   (a contact sheet, front and back)
#        python3 tools/art/bosses7b.py --lay <repo>        (into atlas page 2 from row Y0, tools/art/lay368.py pack)
import math, os, sys
_here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, _here)
from beastkit333b import Model, View, render, sheet

FACE, BEHIND = (.22, .30), (math.pi + .22, .30)
Y0 = 7000                                                # atlas page 2, this job's band
# ramps (lightest first; warm lights, cool darks, never black)
BONE = ['#f2e6c6', '#c4b48e', '#8a7c64', '#544a4c']
CROWN = ['#ffe08a', '#d4a440', '#946a2c', '#5a3e26']
CAPE = ['#b8404a', '#86283a', '#58182c', '#341020']
CLOTH = ['#a07452', '#74503c', '#4c3430', '#2e2026']
STEEL = ['#e4e8f0', '#a8b0c0', '#6c7486', '#424656']
HILT = ['#e8c070', '#b4863c', '#7a5428', '#4a321e']
WOOD = ['#9a7452', '#6c4e38', '#48342a', '#2c2020']
IRONL = ['#8a7c8c', '#605466', '#40384a', '#28222e']
SOUL = ['#4a3c6a', '#342a52', '#221c3a', '#161226']

def bone_limb(m, pts, r=1.0):
    """a long bone: a shaft between two knuckled ends"""
    m.tube([(x, y, z, rr*r) for (x, y, z, rr) in pts], BONE, tex='bone')
    for (x, y, z, rr) in (pts[0], pts[-1]): m.ball(x, y, z, rr*1.35*r, BONE, tex='bone')

def warden():
    m = Model()
    # the cloak first, hung from the shoulders behind it to the floor, swept a little to its left
    m.plate([(-12, 58, -4), (12, 58, -4), (15, 30, -6), (13, 2, -7), (-17, 1, -7), (-16, 30, -6)], CAPE, seam=1)
    m.tube([(-12, 58, -3, 2.4), (12, 58, -3, 2.4)], CAPE)                                     # its collar folded over
    for k in range(5): m.tube([(-14 + k*7, 50, -5, 1.0), (-15 + k*7.4, 4, -6.6, 1.3)], CAPE)  # heavy folds down it
    # legs of long bones, knees knuckled, the feet in rotten sabatons
    for side in (1, -1):
        x = 4.6*side
        bone_limb(m, [(x, 30, 0, 1.7), (x*1.05, 17, 1, 1.4)], 1.35); bone_limb(m, [(x*1.05, 16, 1, 1.3), (x*1.0, 4, 0, 1.1)], 1.35)
        m.tube([(x, 2.2, -1, 2.0), (x + side*.4, 1.6, 3.6, 1.6)], STEEL, tex='metal')
    # the pelvis under a loincloth of old brown, a belt with a gold boss
    m.tube([(-6, 31, 0, 2.6), (6, 31, 0, 2.6)], BONE, tex='bone')
    m.plate([(-6.5, 32, 3.2), (6.5, 32, 3.2), (5, 19, 4.4), (0, 17, 4.8), (-5, 19, 4.4)], CLOTH, seam=1)
    m.tube([(-6.8, 32.6, 2.8, 1.0), (6.8, 32.6, 2.8, 1.0)], CLOTH); m.ball(0, 32.6, 4.0, 1.3, CROWN)
    # the spine, and the ribs a cage round a cold blue soul-fire
    m.tube([(0, 33, -2.4, 1.5), (0, 52, -2.4, 1.4)], BONE, tex='bone')
    m.ball(0, 44, -.5, 4.6, SOUL, emit=1, norim=1)
    for (gx, gy) in ((0, 44), (-1, 45.4), (.8, 42.6), (-.6, 40), (.6, 47), (0, 49)): m.glow(gx, gy, 7.4, '#9ad8ff')
    m.glow(0, 43.4, 7.6, '#e8f8ff'); m.glow(-1.4, 43, 7.2, '#5aa8e8'); m.glow(1.4, 45.6, 7.2, '#5aa8e8')
    for i in range(6):
        y = 37 + i*2.7; w = 7.6 - abs(i - 2.4)*.7
        for side in (1, -1):
            m.tube([(side*.8, y + .5, -1.8, .85), (side*w*.85, y, 2, .85), (side*w, y - 1, 4.4, .75), (side*w*.45, y - 1.8, 6.6, .65)], BONE, tex='bone', seam=1)
    m.tube([(0, 37, 6.6, .9), (0, 51, 6.2, .9)], BONE)                                         # the breastbone
    # shoulders as great knobs of bone, a gold-edged pauldron on the sword arm
    for side in (1, -1): m.ball(9.6*side, 53, 0, 3.4, BONE, tex='bone')
    m.ball(10.4, 54.2, .6, 3.9, IRONL, tex='metal'); m.tube([(7.4, 56.4, 1.6, .7), (13, 53, 2, .7)], CROWN)
    # the left arm hangs, the right holds the longsword point down before it
    bone_limb(m, [(-10.6, 51, 0, 1.3), (-12.4, 40, 2, 1.1)]); bone_limb(m, [(-12.4, 39, 2, 1.0), (-12.8, 29, 4, .9)])
    for k in range(4): m.tube([(-12.8 + (k - 1.5)*.6, 28, 4.4, .45), (-13.2 + (k - 1.5)*.7, 24.6, 5.4, .4)], BONE)
    bone_limb(m, [(10.6, 51, 0, 1.3), (12.2, 41, 3, 1.1)]); bone_limb(m, [(12.2, 40, 3, 1.0), (10.6, 32, 7.4, .9)])
    m.ball(10.4, 31, 8, 1.8, BONE, tex='bone')
    # the sword: pommel, grip in the fist, a gold crossguard, the long blade down to the floor
    m.ball(10.4, 35.4, 8.2, 1.2, HILT); m.tube([(10.4, 34.6, 8.2, .7), (10.4, 29, 8.2, .7)], WOOD)
    m.tube([(6.4, 28.6, 8.2, .8), (14.4, 28.6, 8.2, .8)], HILT)
    m.plate([(9.4, 28, 8.6), (11.4, 28, 8.6), (11.0, 3, 8.4), (10.4, 0.6, 8.4), (9.8, 3, 8.4)], STEEL, hi=1)
    m.mark([(10.4, 27, 8.8), (10.4, 4, 8.6)], '#5e6678')                                        # the fuller
    # the skull, crowned, a blue soul-light in one socket
    m.tube([(0, 52, -1, 1.4), (0, 56, -.6, 1.3)], BONE, tex='bone')
    m.ball(0, 62.6, .4, 6.0, BONE, tex='bone'); m.tube([(-3.0, 58, 3.2, 2.2), (3.0, 58, 3.2, 2.2)], BONE, tex='bone')
    for side in (1, -1): m.ball(side*2.3, 62.8, 4.6, 1.7, SOUL, norim=1)
    m.glow(2.3, 62.8, 6.4, '#9ad8ff'); m.glow(2.0, 63.2, 6.5, '#ffffff'); m.glow(2.6, 62.4, 6.3, '#5aa8e8')
    m.glow(0, 59.6, 5.4, '#2c2436')
    for k in range(-2, 3): m.glow(k*.9, 57.0, 4.6, '#f4ecd8' if k % 2 else '#4a4050')
    m.tube([(-5.2, 65.6, 0, 1.2), (5.2, 65.6, 0, 1.2)], CROWN)                                 # the crown's band
    for k in range(5):
        a = -1.0 + k*.5; m.tube([(math.sin(a)*5.2, 66, math.cos(a)*5.2 - 1, .9), (math.sin(a)*5.0, 69.4, math.cos(a)*5.0 - 1, .5)], CROWN)
    m.glow(0, 65.8, 5.4, '#ff6a6a')
    return m

# name: (model, canvas w, h, anchor x, y): the Warden at twice its old 30 x 44, the size it stands in the world (drawn at 1
# by view/world.js)
BOSSES = {'warden': (warden, 60, 88, 30, 80)}

def draw(name, back=False):
    fn, W, H, ax, ay = BOSSES[name]; m = fn(); yaw, pitch = BEHIND if back else FACE
    for i in range(40):                                   # as large as its canvas holds, never past it
        im = render(m, View(yaw, pitch, 1.15*H/88*(1 - .02*i)), W, H, ax, ay, fit=i < 39)
        if im is not None: return im, ax, ay

if __name__ == '__main__':
    if sys.argv[1] == '--lay':
        root = sys.argv[2]; from lay368 import pack
        ims, anc = {}, {}
        for n in BOSSES:
            for back in (False, True):
                im, ax, ay = draw(n, back); k = n + ('_bk' if back else ''); ims[k] = im; anc[k] = (ax, ay)
        pack(root, ims, lambda n, w, h: anc[n], page=2, y0=Y0); print('laid', ', '.join(ims))
    else:
        out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(BOSSES)
        from PIL import Image
        rows = [sheet([(draw(n)[0], n), (draw(n, True)[0], n + '_bk')], int(os.environ.get('K', 4))) for n in names]
        W = max(r.width for r in rows); H = sum(r.height for r in rows); S = Image.new('RGBA', (W, H), (40, 36, 48, 255)); y = 0
        for r in rows: S.alpha_composite(r, (0, y)); y += r.height
        S.save(out); print(out)
