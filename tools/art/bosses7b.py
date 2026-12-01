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

FACE, BEHIND = (-.6, .30), (math.pi - .6, .30)      # three-quarters to the lower left (the main session, 1 Dec), and from behind
SIDE, SIDEBK = (-.24, .34), (.62, .42)          # a crawler side-on, and walking away
Y0 = 7000                                                # atlas page 2, this job's band
# ramps (lightest first; warm lights, cool darks, never black)
BONE = ['#f2e6c6', '#c4b48e', '#8a7c64', '#544a4c']
CROWN = ['#ffe08a', '#d4a440', '#946a2c', '#5a3e26']
CAPE = ['#c04a52', '#8a2c3c', '#5a1a2e', '#341020']
CAPEHEM = ['#e06a64', '#b04048', '#782636', '#481828']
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
    # the cloak: heavy folds, each a half-round of cloth lit on its upper-left face and shaded on its far one, gathered
    # at the clasp under the collar, spreading as they fall, pushed out over the shoulder blades and round the arms, a
    # lit hem along its foot
    for i in range(7):
        a = -1.44 + i*.48; out = 1.6 if i % 2 else -.4; r0, r1 = 8.0 + 2*abs(math.sin(a)) + out*.4, 13.0 + 2.4*abs(math.sin(a)) + out
        top = (math.sin(a)*r0, 57 - abs(a)*1.6, -math.cos(a)*r0*.7 - 1.2)
        mid = (math.sin(a)*(r0 + 2.4), 40, -math.cos(a)*(r0 + 2.4)*.8 - 1.6)
        bot = (math.sin(a*1.08)*r1, 2.4 + (i % 3)*.6, -math.cos(a)*r1*.82 - 1.6)
        rr = 3.0 if i % 2 else 2.3
        m.tube([top + (1.3,), mid + (rr,), bot + (rr*1.15,)], CAPE, noseam=1)
        if i % 2: m.mark([(top[0] - .6, top[1] - 2, top[2] - .4), (mid[0] - .9, mid[1], mid[2] - .9), (bot[0] - 1.0, bot[1] + 3, bot[2] - 1.0)], CAPEHEM[0])   # the fold's lit ridge
        m.ball(bot[0], bot[1] - .6, bot[2], rr*1.1, CAPEHEM)                         # the hem's lit edge
    m.plate([(-10, 56, -2.4), (10, 56, -2.4), (14, 4, -8.6), (-15, 4, -8.6)], CAPE)       # the cloth between the folds
    for side in (1, -1): m.ball(side*7.4, 50, -4.6, 3.6, CAPE)                         # pushed out over the shoulder blades
    m.tube([(-11, 57.4, -1.4, 2.0), (-6, 58.6, 1.2, 1.8), (6, 58.6, 1.2, 1.8), (11, 57.4, -1.4, 2.0)], CAPE)    # the collar
    for side in (1, -1): m.ball(side*5.4, 57.4, 2.6, 1.3, CROWN)                         # the clasps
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
    n0 = len(m.parts)                                     # the sword arm and the sword: its own layer, so the rig swings them (mw_warden_blade)
    bone_limb(m, [(10.6, 51, 0, 1.3), (12.2, 41, 3, 1.1)]); bone_limb(m, [(12.2, 40, 3, 1.0), (10.6, 32, 7.4, .9)])
    m.ball(10.4, 31, 8, 1.8, BONE, tex='bone')
    # the sword: pommel, grip in the fist, a gold crossguard, the long blade down to the floor
    m.ball(10.4, 35.4, 8.2, 1.2, HILT); m.tube([(10.4, 34.6, 8.2, .7), (10.4, 29, 8.2, .7)], WOOD)
    m.tube([(6.4, 28.6, 8.2, .8), (14.4, 28.6, 8.2, .8)], HILT)
    m.plate([(8.8, 28, 9.4), (12.0, 28, 7.6), (11.6, 3, 7.8), (10.4, 0.6, 8.4), (9.2, 3, 9.0)], STEEL, hi=1)      # turned a little to the eye, so it reads as a blade
    m.mark([(10.4, 27, 8.8), (10.4, 4, 8.6)], '#5e6678')                                        # the fuller
    m.blade = set(range(n0, len(m.parts)))
    # the skull, crowned, a blue soul-light in one socket
    m.tube([(0, 52, -1, 1.4), (0, 56, -.6, 1.3)], BONE, tex='bone')
    m.ball(0, 62.6, .4, 6.0, BONE, tex='bone'); m.tube([(-3.0, 58, 3.2, 2.2), (3.0, 58, 3.2, 2.2)], BONE, tex='bone')
    for side in (1, -1): m.ball(side*2.3, 62.8, 4.6, 1.7, SOUL, norim=1)
    m.glow(2.3, 62.8, 6.4, '#9ad8ff'); m.glow(2.0, 63.2, 6.5, '#ffffff'); m.glow(2.6, 62.4, 6.3, '#5aa8e8')
    m.glow(0, 59.6, 5.4, '#2c2436')
    for k in range(-2, 3): m.glow(k*.9, 57.0, 4.6, '#f4ecd8' if k % 2 else '#4a4050')
    m.ball(0, 63.6, -1.6, 5.4, BONE, tex='bone')                                                 # the dome round the back
    for k in range(16):                                                                         # the crown: a ring, points all round it
        a0 = k/16*2*math.pi; m.tube([(math.sin(a0)*5.4, 66.0, math.cos(a0)*5.4 - .6, 1.1), (math.sin(a0 + .4)*5.4, 66.0, math.cos(a0 + .4)*5.4 - .6, 1.1)], CROWN)
        if k % 2 == 0: m.tube([(math.sin(a0)*5.2, 66.4, math.cos(a0)*5.2 - .6, .9), (math.sin(a0)*5.0, 69.6, math.cos(a0)*5.0 - .6, .45)], CROWN)
    m.mark([(0, 68.2, -4.6), (0, 62, -6.6), (0, 57.6, -4.0)], '#8a7c64'); m.mark([(-4.6, 63.6, -4.2), (0, 64.6, -6.8), (4.6, 63.6, -4.2)], '#8a7c64')   # the skull's sutures behind
    m.ball(0, 60.4, -4.4, 2.6, ['#d4c6a2', '#aa9c7c', '#7a6e5a', '#4c4440'])                                     # the occiput's ridge
    for k in range(4): m.ball(0, 52.4 + k*1.5, -3.4, 1.2, BONE, tex='bone')                     # the neck's knuckles above the collar
    for side in (1, -1): m.plate([(side*2.2, 55, -4.6), (side*7.6, 55.6, -4.0), (side*6.2, 51, -5.2)], BONE)   # the shoulder blades' tops
    m.glow(0, 65.8, 5.4, '#ff6a6a')
    return m

# ------------------------------------------------------------------ the great forms blown up at their biggest sites
DEMON = ['#e2604a', '#ac3a34', '#76222c', '#481424']
WING = ['#8a3436', '#621e2c', '#421424', '#2a0c1a']
FIRE = '#ffb044'
STONE = ['#c6c4c0', '#96949a', '#686a76', '#444656']
MOSS = ['#a6c45a', '#749240', '#4c6a36', '#2e4428']
BRASS = ['#f2cc6e', '#c4943e', '#8a6230', '#563c26']
FROST = ['#d4e4f4', '#a2b8d4', '#7088aa', '#48587a']
FUR = ['#f4f2ec', '#cccac6', '#9a9aa2', '#68687a']
GHOUL = ['#a6c08e', '#7a966c', '#52684e', '#323e36']
LICH = ['#9c7cc4', '#6e54a0', '#4a3676', '#2c204c']

def biped(m, skin, legr=2.6, hip=30, w=5.2, foot=None, tex=None):
    for side in (1, -1):
        x = w*side
        m.tube([(x, hip, 0, legr*1.3), (x*1.1, hip*.55, 1, legr)], skin, tex=tex); m.ball(x*1.1, hip*.55, 1.4, legr*1.05, skin, tex=tex)
        m.tube([(x*1.1, hip*.52, 1, legr*.95), (x, 3, 0, legr*.8)], skin, tex=tex)
        m.tube([(x, 2.2, -1, legr*.95), (x + side*.4, 1.6, 3.6, legr*.8)], foot or skin)

def demon_lord():
    m = Model(); HOOF = ['#4a3036', '#322228', '#221a1e', '#161214']
    # the wings first, behind it: an arm-bone to a clawed wrist, four fingers fanning from it, the membrane scalloped between
    for side in (1, -1):
        sh, wr = (side*7, 54, -5), (side*15, 70, -8)
        m.tube([sh + (2.0,), wr + (1.4,)], DEMON); m.ball(*wr, 1.6, DEMON)
        m.tube([wr + (.6,), (side*15.4, 73.6, -8, .4)], HORN2)                                        # the wrist's claw
        tips = [(side*26, 76, -11), (side*30, 60, -12), (side*28, 44, -11), (side*21, 34, -9)]
        prev = sh
        for i, t in enumerate(tips):
            m.tube([wr + (1.0,), t + (.45,)], DEMON)
            a0 = tips[i - 1] if i else sh
            mid = ((a0[0] + t[0])/2*.92, (a0[1] + t[1])/2 - 2.4, (a0[2] + t[2])/2)               # the scallop between two fingers
            m.plate([wr, a0, mid, t], WING, seam=1)
        m.plate([wr, tips[-1], (side*10, 34, -6), sh], WING, seam=1)
    # the tail behind, curling out to its spade
    m.tube([(0, 30, -4, 2.2), (-6, 18, -10, 1.6), (-12, 10, -8, 1.1), (-17, 12, -4, .8)], DEMON)
    m.plate([(-17, 14.6, -4), (-20.4, 12, -3.6), (-17, 9.4, -4), (-15.6, 12, -4)], DEMON)
    # goat-jointed legs, black hooves
    for side in (1, -1):
        x = 5.2*side
        m.tube([(x, 31, 0, 3.4), (x*1.1, 20, 3.6, 2.8)], DEMON, tex='crust'); m.ball(x*1.1, 20, 3.6, 2.6, DEMON)
        m.tube([(x*1.1, 19.4, 3.6, 2.2), (x*1.05, 9, -2, 1.7), (x, 3, 0, 1.6)], DEMON)
        m.tube([(x, 2.6, -.6, 2.0), (x, 1.2, 2.4, 1.7)], HOOF)
    # the body: a barrel of a chest, pectorals and banded belly over a loin of iron rings
    m.tube([(-6.4, 30, 1, 2.4), (6.4, 30, 1, 2.4)], ['#7e7888', '#585260', '#3c3842', '#26222c'], tex='metal')
    m.tube([(0, 31, 0, 7.0), (0, 42, .6, 9.4), (0, 53, .2, 9.4)], DEMON, tex='crust')
    for side in (1, -1): m.ball(side*4.2, 49, 6.4, 4.4, DEMON, tex='crust')
    for r in range(3):
        for side in (1, -1): m.ball(side*2.1, 42 - r*3.2, 7.6 - r*.3, 2.0, DEMON)
    for pts in ([(-3.6, 52, 9.6), (-4.6, 47, 10.2), (-2.8, 41, 9.6)], [(3.4, 51, 9.6), (2.6, 45, 10.2), (4.0, 39, 9.4)], [(0, 37, 8.6), (.8, 33, 7.6)]):
        m.mark(pts, FIRE, glow=True)
    # shoulders like boulders, a far arm hanging with its claws
    for side in (1, -1): m.ball(side*10.6, 53, 0, 4.8, DEMON, tex='crust')
    m.tube([(-11.4, 51, 0, 2.8), (-13.6, 41, 3, 2.4)], DEMON); m.ball(-13.6, 41, 3, 2.6, DEMON)
    m.tube([(-13.6, 40, 3, 2.2), (-12.8, 31, 6.4, 2.0)], DEMON); m.ball(-12.8, 30, 6.8, 2.4, DEMON)
    for k in range(3): m.tube([(-12.8 + (k - 1)*1.1, 28.6, 7.6, .55), (-13.2 + (k - 1)*1.3, 25.4, 8.8, .3)], HORN2)
    n0 = len(m.parts)                                     # the cleaver arm: its own layer (mw_demon_cleaver_x), swung by the rig
    m.tube([(11.4, 51, 0, 2.8), (13.6, 41, 3, 2.4)], DEMON); m.ball(13.6, 41, 3, 2.6, DEMON)
    m.tube([(13.6, 40, 3, 2.2), (12.6, 32, 7, 2.0)], DEMON); m.ball(12.6, 31, 7.4, 2.4, DEMON)
    m.tube([(12.6, 34, 7.8, .9), (12.8, 18, 8.6, .9)], ['#7a5a46', '#523c32', '#362828', '#221a1c'])
    m.plate([(9.6, 22, 9.6), (18.4, 22, 7.8), (19.2, 9, 7.6), (10.4, 10, 9.2)], ['#c8ccd6', '#9298a8', '#62687c', '#3e4252'], hi=1)
    m.mark([(18.2, 21, 8.0), (18.8, 10, 7.8)], '#f0f2f8'); m.mark([(11, 20, 9.6), (11.4, 12, 9.4)], '#6c7486')
    m.blade = set(range(n0, len(m.parts)))
    # the head: skull and a heavy snout, a brow ridge, fangs, eyes of fire; ram's horns curling forward; a crown of flame
    m.tube([(0, 55, -1, 3.0), (0, 59, 0, 3.0)], DEMON)
    m.ball(0, 64, 0, 6.2, DEMON, tex='crust'); m.tube([(0, 62, 3.8, 3.6), (0, 60.4, 7.6, 2.9)], DEMON)
    m.tube([(-3.8, 66.6, 4.8, 1.4), (3.8, 66.6, 4.8, 1.4)], ['#a83030', '#7a2230', '#521828', '#341020'])      # the brow
    m.tube([(-2.4, 58.6, 6.0, 1.4), (2.4, 58.6, 6.0, 1.4)], DEMON)                                             # the jaw
    for side in (1, -1):
        m.tube([(side*1.6, 59.6, 7.4, .5), (side*1.7, 57.4, 7.6, .3)], BONE)                                    # fangs
        m.tube([(side*4.4, 68, -2, 2.0), (side*9.4, 71, -4.4, 1.6), (side*11.6, 67, -3, 1.1), (side*10.4, 63.4, -.6, .7), (side*8.6, 63.8, .8, .35)], HORN2)
        m.glow(side*2.4, 64.8, 6.6, '#ffd060'); m.glow(side*2.0, 65.0, 6.7, '#fff4c0')
    for k in range(7):
        a0 = -1.2 + k*.4; m.glow(math.sin(a0)*3.6, 69.4 + (k % 2)*1.2, math.cos(a0)*3.6, FIRE if k % 2 else '#ffe080')
    m.glow(0, 59.6, 7.4, '#3a1418')
    return m

def colossus():
    m = Model()
    biped(m, STONE, 4.0, 28, 6.4, tex='stone')
    m.tube([(0, 28, 0, 9.0), (0, 40, .6, 11.6), (0, 52, 0, 12.4)], STONE, tex='stone')
    m.mark([(-4, 50, 12), (4, 38, 12)], '#ff8a34', glow=True); m.mark([(4, 50, 12), (-4, 38, 12)], '#ff8a34', glow=True)
    m.glow(0, 44, 12.8, '#ffe0a0'); m.glow(0, 44, 13, '#ffffff')
    for side in (1, -1):
        m.ball(side*13, 52, 0, 6.0, STONE, tex='stone')
        for k in range(4): m.ball(side*(10.6 + k*1.6), 57.6 - abs(k - 1.5)*.6, -1 + k*.8, 1.8, MOSS)
        m.tube([(side*14, 48, 0, 3.6), (side*15.6, 34, 3, 3.2)], STONE, tex='stone'); m.ball(side*15.6, 34, 3, 3.6, STONE)
        m.tube([(side*15.6, 33, 3, 3.0), (side*15.4, 22, 6, 2.8)], STONE, tex='stone')
        m.ball(side*15.6, 19, 6.4, 5.2, STONE, tex='stone')                                        # the fists, great blocks
    m.tube([(0, 61, -1, 4.0), (0, 70, -1, 4.4)], STONE, tex='stone')
    m.ball(0, 68, .6, 5.6, STONE, tex='stone'); m.tube([(-4.4, 70.6, 3.6, 1.0), (4.4, 70.6, 3.6, 1.0)], STONE, dark=1)
    for side in (1, -1): m.glow(side*2.2, 67.4, 5.8, '#ffb050')
    return m

def cog():
    m = Model()                                             # a crawler side-on: x forward, a brass boiler of a body on six iron legs
    m.tube([(-12, 18, 0, 7.0), (0, 20, 0, 8.6), (10, 18, 0, 6.6), (15, 15, 0, 4.4)], BRASS, tex='metal')
    for k in range(4): m.tube([(-9 + k*6, 13.4, -6, .7), (-9 + k*6, 13.4, 6, .7)], STEEL)                 # rivet bands
    m.tube([(-4, 27, 0, 2.2), (-4, 34, 0, 1.8)], STEEL, tex='metal'); m.ball(-4, 35, 0, 2.0, STEEL)         # its stack
    m.glow(-4, 36.4, 0, '#c0b8b0')
    m.ball(16, 15, 3, 2.6, STEEL, tex='metal')
    for z in (-1, 1): m.glow(18, 15.6, z*2.4 + 3, '#ff7a2a')
    m.glow(2, 18, 8.6, '#ff8a34'); m.glow(3, 17, 8.4, '#ffd06a')
    for side in (1, -1):
        for k, x in enumerate((-10, 0, 10)):
            z = side*7; kx = x + (k - 1)*2
            m.tube([(x, 15, z*.6, 1.3), (kx, 24, z*1.6, 1.1), (kx + (k - 1)*3, 1, z*2.2, .8)], IRONK2, tex='metal')
            m.ball(kx, 24, z*1.6, 1.5, STEEL)
    return m

BLADE_DIR = (math.cos(.6), -math.sin(.6))                 # across the view at the bosses' turn (FACE)
def jarl():
    m = Model(); LEG = ['#8a6c52', '#5e4a3c', '#3e302c', '#261e1e']; WRAP = ['#c8b48e', '#988460', '#6a5a44', '#40362c']
    SKIN = ['#9cb6d6', '#6c88b2', '#4a6290', '#2e4068']; AXE = ['#6e7484', '#4a4e5c', '#30333e', '#1c1e26']
    # legs in leather breeches, cross-gartered to the knee, fur-topped boots
    for side in (1, -1):
        x = 5.6*side
        m.tube([(x, 28, 0, 3.6), (x*1.06, 16, 1, 3.0)], LEG); m.ball(x*1.06, 16, 1.2, 3.0, LEG)
        m.tube([(x*1.06, 15.4, 1, 2.8), (x, 5, 0, 2.6)], LEG)
        for y in (14, 11, 8): m.tube([(x - 2.8, y + 1.2, 2.2, .45), (x + 2.8, y - 1.2, 2.2, .45)], WRAP)        # the garters
        m.tube([(x, 5.4, 0, 3.4), (x, 3.0, .4, 3.4)], FUR, tex='shag', seed=31 + side)
        m.tube([(x, 2.6, -.6, 2.8), (x + side*.3, 1.0, 3.4, 2.4)], LEG)
    # a broad belt with a gold buckle, the body huge and blue, the chest bare under the mantle
    m.tube([(0, 26, 0, 8.6), (0, 31, .2, 9.2)], LEG)
    m.tube([(-9.4, 29.6, 1, 1.5), (9.4, 29.6, 1, 1.5)], ['#6a5240', '#4a382e', '#302420', '#1e1616'])
    m.plate([(-1.8, 31.6, 9.6), (1.8, 31.6, 9.6), (1.8, 27.6, 9.6), (-1.8, 27.6, 9.6)], ['#ffe490', '#e0b04a', '#a8782c', '#6a4a1e'], hi=1)
    m.tube([(0, 31, 0, 9.0), (0, 41, 1.0, 11.4), (0, 50, .6, 11.0)], SKIN)
    for side in (1, -1): m.ball(side*4.4, 45, 7.6, 4.6, SKIN)                           # the chest's great slabs
    m.mark([(-2.4, 38, 10.4), (2.6, 36, 10.6)], '#344a70'); m.mark([(-3, 44, 10.8), (-6, 40, 9.6)], '#e8f2ff')   # an old scar, frost in the hair of the chest
    # the fur mantle over the shoulders, falling down the back
    m.tube([(-12, 51, -.4, 5.0), (0, 58, 1.2, 5.8), (12, 51, -.4, 5.0)], FUR, tex='shag', seed=21)
    for k in range(7): a = -2.2 + k*.36; m.tube([(math.sin(a)*12, 52, math.cos(a)*-4 - 2, 3.6), (math.sin(a)*13.4, 34, math.cos(a)*-5.4 - 3, 3.0)], FUR, tex='shag', seed=40 + k)
    # the far arm, a fist hanging
    m.tube([(-12.6, 50, 0, 3.6), (-14, 39, 3, 3.2)], SKIN); m.ball(-14, 39, 3, 3.2, SKIN)
    m.tube([(-14, 38, 3, 3.0), (-13.2, 29, 6.6, 2.8)], SKIN); m.tube([(-13.4, 33.4, 5.6, 3.1), (-13.2, 30.6, 6.6, 3.1)], WRAP)
    m.ball(-13.2, 27.6, 7.0, 3.0, SKIN)
    # the head: a broad blue face, a heavy brow, white eyes of frost, a great white beard in two braids to the chest
    m.tube([(0, 56, 0, 3.6), (0, 60, .6, 3.8)], SKIN)
    m.ball(0, 65, 1.4, 5.4, SKIN); m.tube([(0, 64, 5.6, 1.4), (0, 62.4, 6.8, 1.2)], SKIN)                 # the nose
    m.tube([(-3.8, 66.6, 5.0, 1.4), (3.8, 66.6, 5.0, 1.4)], SKIN)                                         # the brow
    m.tube([(-4.6, 62, 3.8, 3.2), (0, 59.4, 5.8, 3.6), (4.6, 62, 3.8, 3.2)], FUR, tex='shag', seed=23)     # the beard
    for side in (1, -1):
        m.tube([(side*2.0, 57.6, 6.2, 1.8), (side*2.4, 50, 9.2, 1.4), (side*2.2, 45, 10.0, 1.0)], FUR, tex='shag', seed=24 + side)
        m.ball(side*2.2, 44.4, 10.0, 1.0, WRAP)
        m.glow(side*2.0, 65.4, 6.4, '#e8f6ff')
    m.tube([(-4.4, 69.4, 0, 1.0), (4.4, 69.4, 0, 1.0)], ['#5a6a8a', '#3e4a66', '#2a3248', '#1a2030'])        # an iron band on the brow
    n0 = len(m.parts)                                     # the axe arm: its own layer (mw_jarl_axe), swung by the rig
    m.tube([(12.6, 50, 0, 3.6), (14.4, 40, 5, 3.2)], SKIN); m.ball(14.4, 40, 5, 3.2, SKIN)
    m.tube([(14.4, 39, 5, 3.0), (15.0, 31, 13, 2.8)], SKIN); m.tube([(14.8, 34.4, 10.4, 3.1), (15.0, 31.6, 12.6, 3.1)], WRAP)
    m.ball(15.2, 29.6, 14.0, 3.0, SKIN)
    HX, HZ = 15.4, 14.6                                                                                        # the haft held out before him
    m.tube([(HX, 48, HZ, 1.0), (HX, 3, HZ, 1.0)], LEG)                                                        # the haft, taller than a man
    for d in (1, -1):                                                                                         # the twin bearded blades
        ux, uz = BLADE_DIR; o = lambda k: (HX + d*k*ux, HZ + d*k*uz)                            # across the view at his turn
        P = [(HX, 48.4, HZ), (*o(7.6)[:1], 53, o(7.6)[1]), (o(8.4)[0], 41.6, o(8.4)[1]), (o(2.6)[0], 42.4, o(2.6)[1])]
        m.plate(P, AXE, hi=d > 0)
        m.mark([(o(7.2)[0], 52, o(7.2)[1] + .2), (o(8.0)[0], 42, o(8.0)[1] + .2)], '#f0f6ff')
    m.mark([(HX + 1.1, 46, HZ), (HX + 1.1, 39, HZ)], '#988460')
    m.blade = set(range(n0, len(m.parts)))
    return m

def ghoulking():
    m = Model(); G = ['#8eaa78', '#64805a', '#425840', '#28362a']; KILT = ['#6a5444', '#4a3a32', '#322828', '#1e1a1c']
    # bowed legs on clawed feet, a ragged kilt of hide strips
    for side in (1, -1):
        x = 5.8*side
        m.tube([(x, 22, 0, 3.2), (x*1.3, 13, 3, 2.6)], G); m.ball(x*1.3, 13, 3, 2.6, G)
        m.tube([(x*1.3, 12.4, 3, 2.4), (x*1.1, 3, 0, 2.2)], G)
        m.tube([(x*1.1, 2.4, -.6, 2.4), (x*1.1 + side*.4, 1.0, 3.8, 2.0)], G)
        for k in range(3): m.tube([(x*1.1 + (k - 1)*1.0, 1.0, 4.2, .5), (x*1.1 + (k - 1)*1.2, .4, 5.8, .3)], BONE)
    m.tube([(0, 22, 0, 8.4), (0, 28, .6, 9.0)], KILT)
    for k in range(10): a = -2.4 + k*.53; m.tube([(math.sin(a)*8.4, 23, math.cos(a)*8.4, 1.6), (math.sin(a)*9.4, 15.4 - (k % 3)*1.6, math.cos(a)*9.4, 1.2)], KILT)
    # the body hunched forward, a great hump of shoulder, ribs showing under the hide
    m.tube([(0, 28, 0, 8.6), (0, 36, 2.6, 10.4), (0, 44, 5.4, 11.4)], G)
    m.ball(0, 47, 1.6, 10.8, G)                                                           # the hump
    for r in range(4): m.mark([(-6, 40 - r*2.6, 10.6 - r*.4), (-1.6, 38.8 - r*2.6, 12.2 - r*.4)], '#28362a'); m.mark([(6, 40 - r*2.6, 10.6 - r*.4), (1.6, 38.8 - r*2.6, 12.2 - r*.4)], '#28362a')
    m.mark([(5, 48, 11.4), (8, 43, 10.6), (7, 39, 10.6)], '#a84a3a')                       # an old wound, crusted
    for side in (1, -1): m.ball(side*10.6, 47, 4, 5.6, G)                                # shoulders like boulders
    # the far arm long to the knee, claws hooked
    m.tube([(-11.4, 45, 4, 3.4), (-14.4, 32, 7, 2.8)], G); m.ball(-14.4, 32, 7, 2.8, G)
    m.tube([(-14.4, 31, 7, 2.6), (-14.6, 18, 10, 2.4)], G); m.ball(-14.6, 16.6, 10.4, 3.0, G)
    for k in range(3): m.tube([(-14.6 + (k - 1)*1.0, 14.8, 11.2, .6), (-15.0 + (k - 1)*1.2, 11.8, 12.4, .35)], BONE)
    # the head thrust low and forward under the hump: a long jaw of fangs, one eye burning, a heavy crown askew
    m.ball(1.4, 46, 12.6, 5.0, G); m.tube([(-1.2, 43, 15.6, 2.8), (4.6, 43, 15.4, 2.8)], G)
    m.tube([(-2.6, 48.6, 15.4, 1.4), (5.2, 48.6, 15.2, 1.4)], ['#7a966c', '#52684e', '#323e36', '#1e2620'])     # the brow
    for k in range(6): m.tube([(-1.6 + k*1.2, 43.4, 17.4, .45), (-1.6 + k*1.2, 41.2 + (k % 2)*.6, 17.6, .3)], BONE)
    m.glow(3.4, 46.6, 16.8, '#ffe070'); m.glow(3.4, 46.6, 17.0, '#fff6c8'); m.glow(-.6, 46.6, 16.6, '#3a2a24')
    CR = ['#ffe490', '#e0b04a', '#a8782c', '#6a4a1e']
    m.tube([(-3.4, 51.4, 12.6, 1.2), (5.8, 52.6, 12.2, 1.2)], CR)
    for k in range(5): m.tube([(-3.0 + k*2.2, 51.8 + k*.3, 12.6, .8), (-3.0 + k*2.2, 54.6 + k*.3, 12.4, .4)], CR)
    for gx, gc in ((-.8, '#d23a3a'), (3.6, '#3a8ad2')): m.glow(gx, 52.6, 13.8, gc)
    n0 = len(m.parts)                                     # the club arm: its own layer (mw_ghoul_club), swung by the rig
    m.tube([(11.4, 45, 4, 3.4), (14.4, 32, 7, 2.8)], G); m.ball(14.4, 32, 7, 2.8, G)
    m.tube([(14.4, 31, 7, 2.6), (14.6, 19, 11, 2.4)], G); m.ball(14.6, 17.6, 11.4, 3.0, G)
    m.tube([(14.6, 17, 12, 1.2), (15.6, 44, 9.6, 1.5)], BONE, tex='bone'); m.ball(15.6, 45.6, 9.6, 2.8, BONE, tex='bone')   # a giant's thighbone for a club
    m.ball(15.0, 13.4, 12.4, 2.0, BONE, tex='bone')
    m.blade = set(range(n0, len(m.parts)))
    return m

def lich():
    m = Model()
    m.tube([(0, 0, 0, 10.0), (0, 16, 0, 8.4), (0, 34, 0, 7.2), (0, 48, .4, 6.6)], LICH)
    for k in range(7):
        a = -1.2 + k*.4; m.tube([(math.sin(a)*6, 44, math.cos(a)*6, .8), (math.sin(a)*9.4, 1.6, math.cos(a)*9.4, 1.3)], ['#7a5ca8', '#56407e', '#3a2a5a', '#241a3a'])
    m.plate([(-3.4, 47, 6.8), (3.4, 47, 6.8), (2.8, 30, 7.6), (-2.8, 30, 7.6)], ['#3a2c52', '#2a2040', '#1e1830', '#141020'], seam=1)
    for i in range(5):
        y = 44 - i*2.8
        m.tube([(-2.4, y, 7.8, .7), (2.4, y, 7.8, .7)], BONE, tex='bone')
    m.tube([(0, 45, 7.6, .6), (0, 30, 7.9, .6)], BONE)
    for side in (1, -1):
        m.ball(side*7, 47, 0, 3.4, LICH)
        m.tube([(side*7.6, 46, 0, 2.4), (side*9.6, 36, 3, 2.2), (side*10, 31, 5.6, 2.4)], LICH)
        m.ball(side*10, 29.6, 6.4, 1.3, BONE, tex='bone')
    m.tube([(10.4, 0, 6.6, .8), (10.4, 59, 6.6, .8)], ['#8a6c52', '#5e4a3c', '#3e302c', '#261e1e'])
    m.ball(10.4, 61.4, 6.6, 1.9, ['#f0dcff', '#b896f0', '#7c5cc4', '#4a3884'], emit=1, norim=1); m.glow(10.4, 61.6, 8.6, '#ffffff')
    m.ball(0, 58, .6, 4.8, BONE, tex='bone'); m.tube([(-2.2, 54.6, 3, 1.6), (2.2, 54.6, 3, 1.6)], BONE)
    for side in (1, -1): m.glow(side*1.8, 58.4, 5.2, '#e0b8ff')
    m.tube([(-4.4, 61.4, 0, 1.0), (4.4, 61.4, 0, 1.0)], CROWN)
    for k in range(5):
        a = -1 + k*.5; m.tube([(math.sin(a)*4.4, 58.8, math.cos(a)*4.4 - .6, .7), (math.sin(a)*4.2, 61.6, math.cos(a)*4.2 - .6, .4)], CROWN)
    return m

HORN2 = ['#3e3036', '#2c2228', '#1e181c', '#141014']
IRONK2 = ['#7e7888', '#585260', '#3c3842', '#26222c']

# ------------------------------------------------------------------ the mythic masters (view/mythicart.js drew them in canvas at
# twice its pixels): each a sprite at the size it stands, moved by the rig; its glows, shards and mist still drawn over it
ROBEI = ['#c4dcf0', '#7ea2cc', '#4a6a9c', '#263c66']
ROBEID = ['#8eaad0', '#5878a6', '#36527e', '#1c2c50']
ICE = ['#f4fcff', '#c4e8ff', '#82c2ee', '#4c88be']
BONEW = ['#f2eee2', '#cac4b2', '#968e7e', '#645c52']

def rime_sovereign():
    m = Model()
    # the robe: a long bell to the floor in deep folds, its hem ragged with ice
    m.tube([(0, 6, 0, 10.4), (0, 16, 0, 10.0), (0, 30, 0, 8.6), (0, 42, .2, 7.6), (0, 50, .4, 7.2)], ROBEI)
    for i in range(14):                                   # folds all the way round, so her back is cloth too
        a = i*math.pi/7; out = 1.4 if i % 2 else 0; x, z = math.sin(a), math.cos(a)
        m.tube([(x*7.6, 44, z*7.6, 1.0), (x*(10 + out), 20, z*(10 + out), 1.7 + out*.4), (x*(12.6 + out), 1.4, z*(12.6 + out), 2.2 + out*.5)], ROBEI if i % 2 else ROBEID, noseam=1)
    for i in range(12):
        a = -2.4 + i*.4; m.tube([(math.sin(a)*12.4, 2.4, math.cos(a)*12.4, 1.0), (math.sin(a)*13.4, -.4 - (i % 3)*.3, math.cos(a)*13.4, .5)], ICE)   # the hem's icicles
    # the mantle over the shoulders, a stole of bone plates down its front
    for k in range(12):                                   # the mantle: a short rounded cape over the shoulders, in folds all round
        a = k*math.pi/6; m.tube([(math.sin(a)*6.4, 55, math.cos(a)*5.4, 2.2), (math.sin(a)*10.6, 45, math.cos(a)*8.8, 2.4)], ROBEID, noseam=1)
    for k in range(6):
        y = 50 - k*3.2
        for side in (1, -1): m.tube([(side*2.0, y, 9.4 - k*.3, 1.1), (side*2.2, y - 2.4, 9.6 - k*.3, 1.1)], BONEW)
    # the far arm folded at the waist, the long sleeve hanging
    m.tube([(9, 50, 0, 3.0), (11, 41, 3, 2.8), (6, 35, 7, 2.6)], ROBEI); m.ball(5.6, 34.4, 7.8, 1.6, BONEW)
    # the head: a skull under a veil of rime falling behind to the mantle
    m.tube([(0, 54, -.6, 2.0), (0, 58, -.4, 2.2)], BONEW)
    m.ball(0, 63, .4, 4.6, BONEW, tex='bone'); m.tube([(-2.2, 59.4, 2.6, 1.6), (2.2, 59.4, 2.6, 1.6)], BONEW)
    for side in (1, -1): m.ball(side*1.8, 63.2, 3.6, 1.3, ['#3a4c6c', '#2c3c5c', '#1e2c48', '#141e34'], norim=1); m.glow(side*1.8, 63.2, 5.0, '#c8eeff')
    m.glow(0, 60.6, 4.8, '#3a4a62')
    m.tube([(0, 65.6, -1.6, 4.4), (0, 60, -2.6, 4.6), (0, 54, -3.4, 4.0)], ROBEID, noseam=1)         # the veil's fall over the back of the skull
    m.plate([(-4.8, 66, -1), (4.8, 66, -1), (6.6, 52, -4.6), (0, 50, -6.4), (-6.6, 52, -4.6)], ROBEID, seam=1)        # the veil behind
    # the crown of ice: spikes standing round her head, the tallest at the front
    for k in range(9):
        a = -2.0 + k*.5; h = 6.8 - abs(a)*1.6; cx, cz = math.sin(a)*4.4, math.cos(a)*4.4 - .4
        m.tube([(cx, 66, cz, 1.0), (cx*1.06, 66 + h, cz*1.06, .25)], ICE)
    m.tube([(-4.6, 66, -.4, .9), (4.6, 66, -.4, .9)], ICE)
    n0 = len(m.parts)                                     # the near arm on its staff of ice: its own layer (mw_rime_staff), swung by the rig
    m.tube([(-9, 50, 0, 3.0), (-11.6, 42, 3, 2.8), (-12.4, 37, 5, 3.0)], ROBEI); m.ball(-12.4, 35.6, 5.6, 1.6, BONEW)
    m.tube([(-12.6, 0, 5.6, .9), (-12.6, 58, 5.6, .8)], ICE)
    m.plate([(-12.6, 68, 5.6), (-10.4, 62, 6.4), (-12.6, 56, 5.6), (-14.8, 62, 4.8)], ICE, hi=1)            # its crystal
    m.glow(-12.6, 62, 7.2, '#ffffff'); m.glow(-12.0, 63, 7.0, '#c8f0ff')
    m.blade = set(range(n0, len(m.parts)))
    return m

# name: (model, canvas w, h, anchor x, y): the Warden at twice its old 30 x 44, the size it stands in the world (drawn at 1
# by view/world.js)
BOSSES = {'warden': (warden, 63, 88, 30, 80)}
# the great forms' big variants ('<name>_x'): their old canvas and anchor at the scale they are drawn at their biggest site
# (NATIVE in view/rigdata.js), chosen by view/world.js where a form would be drawn past 1.25 of its own pixels
def _x(fn, w, h, ax, ay, k): return (fn, round(w*k), round(h*k), round(ax*k), round(ay*k))
BOSSES.update({'mg_demon_lord_x': _x(demon_lord, 36, 46, 17, 44, 1.85), 'mg_construct_colossus_x': _x(colossus, 36, 46, 17, 44, 1.8),
  'mgc_construct_cog_x': _x(cog, 60, 38, 30, 34, 1.8), 'mg_giant_jarl_x': _x(jarl, 36, 46, 17, 44, 1.44),
  'mg_undead_ghoulking_x': _x(ghoulking, 36, 46, 17, 44, 1.39), 'mg_undead_lich_x': _x(lich, 36, 46, 17, 44, 1.31)})
BOSSES['mx_rime'] = (rime_sovereign, 54, 70, 27, 65)
HIDEK = ['#5c4450', '#382630', '#22161e', '#120a10']                 # the Burning Lord's black hide, warm in its lights
HORNI = ['#f0e2c2', '#c6ac86', '#907456', '#5a4434']
LAVA = '#ff8a2c'

def burning_lord():
    m = Model(); HOOF = ['#5a4a46', '#3a2e2e', '#241c1e', '#141012']
    # back-bent legs on cloven hooves, cracks of magma down the thighs
    for side in (1, -1):
        x = 6.0*side
        m.tube([(x, 30, 0, 4.2), (x*1.12, 19, 4.4, 3.4)], HIDEK); m.ball(x*1.12, 19, 4.4, 3.2, HIDEK)
        m.tube([(x*1.12, 18.4, 4.4, 2.6), (x*1.06, 8, -2.4, 2.0), (x, 2.8, 0, 1.9)], HIDEK)
        m.tube([(x, 2.6, -.8, 2.4), (x, 1.0, 2.6, 2.0)], HOOF)
        m.mark([(x*1.04, 28, 4.0), (x*1.12, 22, 5.6), (x*1.08, 20, 7.2)], LAVA, glow=True)
    # the body: a barrel chest hunched forward, shoulders broad as a door, a furnace under the hide
    m.tube([(0, 30, 0, 8.0), (0, 41, 1.4, 11.0), (0, 51, 2.4, 11.6)], HIDEK)
    for side in (1, -1): m.ball(side*4.6, 47, 7.6, 4.6, HIDEK)                      # the chest's great plates
    for r in range(3):
        for side in (1, -1): m.ball(side*2.4, 39 - r*3.0, 9.4 - r*.4, 2.2, HIDEK)
    for pts in ([(-6, 51, 10.6), (-2.4, 46, 12.4), (-4, 40, 11.0)], [(3, 52, 11.0), (6, 46, 11.6), (4, 40, 11.2)], [(-9, 47, 8.4), (-6, 46, 10.4)],
                [(0, 48, 12.6), (1.6, 41, 12.0), (.4, 35, 10.6)], [(-3, 36, 10.0), (-1, 32, 8.6)], [(5, 37, 10.2), (3, 32, 8.4)]):
        m.mark(pts, LAVA, glow=True)
    m.glow(0, 43, 12.4, '#ffb050'); m.glow(.6, 44, 12.6, '#ffe8a8')                  # the furnace's heart showing through
    for side in (1, -1): m.ball(side*12.4, 53, .6, 6.0, HIDEK)         # shoulders like boulders
    m.tube([(-10, 55, -3, 4.6), (10, 55, -3, 4.6)], HIDEK)               # the hump between them
    for pts in ([(-8, 54, -7.2), (-4, 47, -10), (-6, 40, -9.4)], [(7, 53, -7.4), (3, 46, -10.2), (5, 38, -9.2)], [(0, 50, -10.6), (-1, 42, -10.8)], [(-13, 56, -3), (-15, 52, -4)], [(13, 56, -3), (15, 51, -4)]):
        m.mark(pts, LAVA, glow=True)                                                   # the cracks down its back
    # the far arm hanging, its claws
    m.tube([(13.4, 51, 0, 3.4), (15.8, 40, 3, 3.0)], HIDEK); m.ball(15.8, 40, 3, 3.0, HIDEK)
    m.tube([(15.8, 39, 3, 2.6), (15.0, 29, 6.6, 2.4)], HIDEK); m.ball(15.0, 28, 7.0, 2.8, HIDEK)
    m.mark([(15.2, 47, 3.6), (16.4, 41, 5.4)], LAVA, glow=True)
    for k in range(3): m.tube([(15.0 + (k - 1)*1.2, 26.4, 7.8, .6), (15.2 + (k - 1)*1.4, 22.8, 9.0, .3)], HORN2)
    # the head, low between the shoulders: a heavy brow, a jaw of tusks, burning eyes; the great horns up, out and curling forward
    m.ball(0, 57, 6.0, 5.4, HIDEK); m.tube([(0, 55.4, 9.4, 3.6), (0, 53.6, 12.0, 2.8)], HIDEK)
    m.tube([(-4.2, 59.6, 9.6, 1.7), (4.2, 59.6, 9.6, 1.7)], HIDEK)                      # the brow
    for side in (1, -1):
        m.tube([(side*2.6, 52.6, 12.0, .8), (side*3.4, 56.8, 12.8, .4)], HORNI)          # tusks
        m.tube([(side*4.6, 61, 4.6, 2.4), (side*9, 70, 0, 2.0), (side*15, 70, 2.4, 1.5), (side*17, 65, 5, 1.1), (side*15, 60.6, 7.4, .6)], HORNI)
        m.glow(side*2.4, 58.0, 11.4, '#ffd060'); m.glow(side*2.0, 58.2, 11.6, '#fff4c0')
    m.glow(0, 53.4, 12.6, '#3a1418')
    n0 = len(m.parts)                                     # the cleaver arm: its own layer (mw_cinder_cleaver), swung by the rig
    m.tube([(-13.4, 51, 0, 3.4), (-15.8, 41, 3, 3.0)], HIDEK); m.ball(-15.8, 41, 3, 3.0, HIDEK)
    m.tube([(-15.8, 40, 3, 2.6), (-15.0, 32, 7.4, 2.4)], HIDEK); m.ball(-15.0, 31, 7.8, 2.8, HIDEK)
    m.mark([(-15.2, 48, 3.6), (-16.4, 42, 5.4)], LAVA, glow=True)
    m.tube([(-15.0, 35, 8.2, 1.0), (-15.2, 27, 9.0, 1.0)], ['#7a5a46', '#523c32', '#362828', '#221a1c'])
    m.plate([(-12.6, 28, 9.2), (-21.6, 26, 8.0), (-23.4, 2, 7.0), (-14.0, 4, 8.6)], ['#4a4654', '#302e38', '#201e26', '#121016'])   # the notched black blade, near a man's length
    for y in (20, 12): m.mark([(-23.0, y + 1.2, 7.2), (-21.8, y, 7.4)], '#141418')     # notches
    m.mark([(-22.4, 25, 8.2), (-23.4, 4, 7.6)], LAVA, glow=True, w=1)                 # its edge glowing
    m.mark([(-17, 20, 8.8), (-19, 14, 8.4), (-18, 9, 8.4)], '#3a1a14')                  # old blood and scorch on the flat
    m.blade = set(range(n0, len(m.parts)))
    return m
BOSSES['mx_cinder'] = (burning_lord, 64, 72, 32, 70)
BRONZEG = ['#6e9e7e', '#447a5c', '#2c5440', '#1a3228']
STONEG = ['#8e8a82', '#68645e', '#48443f', '#2e2c28']
STORM = '#b8d4ff'

def thunder_colossus():
    m = Model()
    # pillar legs of stacked stone drums, a bronze greave round each
    for side in (1, -1):
        x = 6.0*side
        for k, (y0, y1, r) in enumerate([(30, 22, 4.6), (22, 13, 4.2), (13, 3, 4.4)]):
            m.tube([(x, y0, 0, r), (x, y1 + .6, .4, r*.96)], STONEG, tex='stone')
        m.tube([(x, 17.6, .2, 4.9), (x, 11.6, .4, 5.0)], BRONZEG, tex='metal')
        m.tube([(x, 2.4, -.4, 5.0), (x, 0.4, 1.0, 5.2)], STONEG, tex='stone')           # the foot, a plinth
    # the body: a block of coursed stone, broader than it is deep
    for k, y in enumerate((30, 36, 42, 48)):
        m.tube([(-9.4, y + 3, 0, 5.4 - k*.1), (9.4, y + 3, 0, 5.4 - k*.1)], STONEG, tex='stone')
    m.tube([(-11, 53.6, 0, 4.6), (11, 53.6, 0, 4.6)], STONEG, tex='stone')
    # the storm caught in its chest behind a grille of bronze bars
    m.plate([(-5.4, 50, 5.6), (5.4, 50, 5.6), (5.4, 39, 5.8), (-5.4, 39, 5.8)], ['#24304a', '#1c2434', '#141a28', '#0c101a'])
    for gx, gy in ((0, 44.4), (-2.6, 41.6), (2.6, 47.2), (-2.4, 48), (2.4, 41), (0, 40), (0, 49)): m.glow(gx, gy, 6.0, STORM)
    m.glow(0, 44.6, 6.2, '#ffffff'); m.glow(-.6, 45.6, 6.2, '#e0ecff')
    for i in (-4.2, -1.4, 1.4, 4.2): m.tube([(i, 50.6, 6.4, .7), (i, 38.4, 6.6, .7)], BRONZEG, tex='metal')
    m.tube([(-6, 50.8, 6.2, .8), (6, 50.8, 6.2, .8)], BRONZEG); m.tube([(-6, 38.2, 6.4, .8), (6, 38.2, 6.4, .8)], BRONZEG)
    # bronze plates riveted over the shoulders, a gorget, plates down the back
    for side in (1, -1):
        m.ball(side*13.6, 55.6, 0, 6.4, BRONZEG, tex='metal')                       # domed pauldrons
        m.tube([(side*8.6, 53.6, 4.6, 1.0), (side*19, 52, 2.4, 1.0)], BRONZEG)           # their rims
        for rx in (9, 12.4, 15.6): m.ball(side*rx, 56.4 - (rx - 9)*.2, 4.4 - (rx - 9)*.18, .6, ['#d8f0dc', '#a8d4b4', '#6aa086', '#3e6a56'])
    m.plate([(-7, 52, -6), (7, 52, -6), (6, 34, -6.4), (-6, 34, -6.4)], BRONZEG)
    for y in (48, 42, 37): m.mark([(-6, y, -6.5), (6, y, -6.5)], '#284c3e')
    m.mark([(-4, 51, -6.6), (-1, 45, -6.7), (-3, 39, -6.7)], STORM, glow=True)              # lightning leaking from its back
    # the far arm: a stone upper arm, a bronze band, a great fist
    m.tube([(16, 53, 0, 4.0), (17.4, 40, 2, 3.6)], STONEG, tex='stone'); m.tube([(17.4, 41, 2, 4.0), (17.6, 37, 2.4, 4.0)], BRONZEG, tex='metal')
    m.tube([(17.4, 37, 2.6, 3.4), (17.0, 26, 5.6, 3.2)], STONEG, tex='stone'); m.ball(17.0, 22.6, 6.0, 4.6, STONEG, tex='stone')
    # the head: a bronze block with a slit visor, sunk between the shoulder plates
    m.tube([(0, 57, 0, 4.4), (0, 66, .4, 4.6)], BRONZEG, tex='metal')
    m.plate([(-4.6, 67, 3.4), (4.6, 67, 3.4), (4.6, 57, 3.6), (-4.6, 57, 3.6)], BRONZEG, hi=1)
    m.tube([(-4.8, 67.4, .4, 1.0), (4.8, 67.4, .4, 1.0)], BRONZEG)                    # the crest's brim
    m.mark([(-3.4, 62.6, 3.8), (3.4, 62.6, 3.8)], STORM, glow=True, w=1)                 # the slit visor, glowing
    m.glow(0, 62.6, 4.2, '#e8f2ff')
    n0 = len(m.parts)                                     # the near arm and its fist: its own layer (mw_thunder_fist), swung by the rig
    m.tube([(-16, 53, 0, 4.0), (-17.4, 40, 2, 3.6)], STONEG, tex='stone'); m.tube([(-17.4, 41, 2, 4.0), (-17.6, 37, 2.4, 4.0)], BRONZEG, tex='metal')
    m.tube([(-17.4, 37, 2.6, 3.4), (-17.0, 26, 5.6, 3.2)], STONEG, tex='stone'); m.ball(-17.0, 22.6, 6.0, 4.6, STONEG, tex='stone')
    m.mark([(-17.6, 33, 5.6), (-16, 28, 7.0), (-17.4, 24, 9.4)], STORM, glow=True)         # lightning crawling down to the fist
    m.blade = set(range(n0, len(m.parts)))
    return m
BOSSES['mx_thunder'] = (thunder_colossus, 64, 60, 32, 58)
BOSSES['mg_giant_jarl_x'] = (jarl, 74, 66, 32, 64)
BOSSES['mg_undead_ghoulking_x'] = (ghoulking, 64, 64, 30, 62)                       # wide enough for the axe's twin blades
XK = {'mg_demon_lord_x': 1.85, 'mg_construct_colossus_x': 1.8, 'mgc_construct_cog_x': 1.8, 'mg_giant_jarl_x': 1.44, 'mg_undead_ghoulking_x': 1.39, 'mg_undead_lich_x': 1.31}

def draw(name, back=False):
    fn, W, H, ax, ay = BOSSES[name]; m = fn(); yaw, pitch = (SIDEBK if back else SIDE) if name.startswith('mgc_') else BEHIND if back else FACE
    for i in range(40):                                   # as large as its canvas holds, never past it
        V = View(yaw, pitch, 1.15*H/88*(1 - .02*i)); im = render(m, V, W, H, ax, ay, fit=i < 39)
        if im is not None: break
    if getattr(m, 'blade', None):                         # the figure without its blade arm, at the same placement, and the blade arm cut from the whole
        m.split = m.blade; render(m, V, W, H, ax, ay, place=m.place); m.blade_im = m.split_im
        body = Model(); body.parts = [P for P in m.parts if P['id'] not in m.blade]; body.glows, body.eyes = m.glows, m.eyes
        body.marks = [k for k in m.marks if not (k[2] and k[2]['id'] in m.blade)]
        mk = m.marks; body.marks = [k for k in mk if not (k[0] and abs(k[0][0][0] - 10.4) < .1 and k[0][0][1] == 27)]
        im = render(body, V, W, H, ax, ay, place=m.place); DRAW_EXTRA[name + ('_bk' if back else '')] = m.blade_im
    return im, ax, ay
DRAW_EXTRA = {}

LAID = ['warden']      # the rest drawn from the user's sheets instead (tools/art/native7b.py --bosses, 1 Dec)                                          # the six '_x' wait on the main session's review
if __name__ == '__main__':
    if sys.argv[1] == '--lay':
        root = sys.argv[2]; from lay368 import pack
        ims, anc = {}, {}
        for n in [n for n in BOSSES if n in LAID]:
            for back in (False, True):
                im, ax, ay = draw(n, back); k = n + ('_bk' if back else ''); ims[k] = im; anc[k] = (ax, ay)
                if back and ims[n].getbbox() and im.getbbox() and im.getbbox()[3] != ims[n].getbbox()[3]:      # the back stands on the front's feet
                    from PIL import Image as _I; dy = ims[n].getbbox()[3] - im.getbbox()[3]; sh = _I.new('RGBA', im.size); sh.paste(im, (0, dy)); ims[k] = sh
        BLADE = {'warden': 'mw_warden_blade', 'mx_rime': 'mw_rime_staff', 'mx_cinder': 'mw_cinder_cleaver', 'mx_thunder': 'mw_thunder_fist', 'mg_giant_jarl_x': 'mw_jarl_axe', 'mg_undead_ghoulking_x': 'mw_ghoul_club'}
        for n, b in BLADE.items():
            if n in DRAW_EXTRA: ims[b] = DRAW_EXTRA[n]; anc[b] = anc[n]
        pack(root, ims, lambda n, w, h: anc[n], page=2, y0=Y0); print('laid', ', '.join(ims))
    else:
        out = sys.argv[1]; names = sys.argv[2].split(',') if len(sys.argv) > 2 else list(BOSSES)
        from PIL import Image
        rows = [sheet([(draw(n)[0], n), (draw(n, True)[0], n + '_bk')], int(os.environ.get('K', 4))) for n in names]
        W = max(r.width for r in rows); H = sum(r.height for r in rows); S = Image.new('RGBA', (W, H), (40, 36, 48, 255)); y = 0
        for r in rows: S.alpha_composite(r, (0, y)); y += r.height
        S.save(out); print(out)
