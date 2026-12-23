# The infirmary and its spa (iq-m5-014): the nurses and spa attendants who work there, white-sheeted cots, the
# apothecary's shelf, a wash stand and bandages, and behind linen screens a little sauna: hot stones on an iron stove,
# cedar benches, a wooden tub, a massage table, towels, ferns. Exec'd inside sprites.py after monsters.py.
# People use the heroes' frame (26x40, feet at 13, 34); props use furnish.py's iso boxes (anchored like f_*).
import math, random

DRESS = ['#e2f0ff', '#b4d4f2', '#82aad8', '#52789e']           # a nurse's pale blue
APRON = ['#ffffff', '#f2f0ea', '#d4cfc2', '#a8a294']
LINEN = ['#fdf6e6', '#ecdfc2', '#cdb994', '#9c8a68']           # a spa attendant's wrap
SAGE = ['#bfe0b0', '#8ab87c', '#5e8a56', '#3a5a36']
AUBURN = ['#f4a878', '#d47440', '#a44e24', '#6a2c12']
DARKH = ['#7a5c50', '#523a30', '#382620', '#22140e']
CHEST = ['#b07a50', '#8a5634', '#64381e', '#40220e']
INK = ['#5a5a6a', '#3a3a48', '#26262e', '#141418']
SKIN3 = ['#e2ad84', '#bf8660', '#946044', '#64402a']
CEDAR = ['#eab47a', '#c88a52', '#9a6434', '#68421c']
SHEET = ['#ffffff', '#e6eef6', '#c2ccda', '#949eb0']
COVER = ['#c4dcf4', '#94b8de', '#6a8ec0', '#46648e']
WATER = ['#bfe4ff', '#7ab8ec', '#4a86c4', '#2a5a92']
JAR = ['#7ac06a', '#e0a040', '#5a9ad8', '#c060a0', '#d8d0bc']

def hair_back(s, H, long_=True):
    if long_: shade(s, poly(s, [(7.4, 5), (10.6, 4), (11, 16), (8.2, 16.5), (7, 14)]), H, 1, 2, 3)

def hair_top(s, H, bun=False):
    hair = E(s, 12.6, 5.6, 5.1, 3.7, H[1], lambda x, y: y <= 5 + OY or x <= 10)
    for (x, y) in hair:
        if y <= 3 + OY and x <= 13: s.p(x, y, H[0])
        elif x <= 9: s.p(x, y, H[2])
    for (x, y) in ((16, 5), (17, 6)): P(s, x, y, H[1])            # a lock over the brow
    if bun:
        b = E(s, 11.2, 0.6, 2.6, 2.0, H[1]); shade(s, b, H, 0, 1, 2)

def nurse(skin, H):
    s = S(HW, H3)
    hair_back(s, H)
    dress = poly(s, [(8, 12), (17, 12), (16, 18), (18.6, 28), (6.4, 28), (9, 18)]); shade(s, dress, DRESS, 0, 1, 2)
    for fx in (8, 12, 16):
        for y in range(21, 28): P(s, fx + (y - 21) // 4 * (1 if fx > 12 else -1 if fx < 12 else 0), y, DRESS[2])
    apron = poly(s, [(9.6, 13.4), (15.4, 13.4), (15, 18), (16.6, 27.4), (8.4, 27.4), (10, 18)]); shade(s, apron, APRON, 0, 1, 2)
    for (x, y) in ((12, 15), (11, 16), (12, 16), (13, 16), (12, 17)): P(s, x, y, RED[1])          # the red cross on the bib
    R(s, 9, 18, 8, 1, APRON[2]); P(s, 8, 18, APRON[1]); P(s, 7, 19, APRON[1])                     # the apron's tie
    for (x0, x1) in ((6, 8), (17, 19)):                                                               # puffed sleeves, bare forearms
        shade(s, poly(s, [(x0, 12.4), (x1 + 1, 12.4), (x1 + 1, 15.6), (x0, 15.6)]), DRESS, 0, 1, 2)
    for y in range(16, 20): P(s, 7, y, skin[1]); P(s, 18, y, skin[1]); P(s, 7 if y == 19 else 6, y, skin[2]) if y > 17 else None
    P(s, 18, 20, skin[1]); P(s, 7, 20, skin[1])
    R(s, 10, 28, 2, 1, '#4a2e2a'); R(s, 13, 28, 2, 1, '#4a2e2a')
    face3(s, skin)
    hair_top(s, H)
    cap = poly(s, [(8.6, 2.6), (16.4, 2.6), (15.6, 0.2), (9.4, 0.2)]); shade(s, cap, APRON, 0, 1, 2)
    P(s, 12, 1, RED[1]); P(s, 13, 1, RED[1]); P(s, 12, 0, RED[2]) if False else None
    P(s, 17, 12, '#d0d0d8'); P(s, 17, 13, '#a8a8b8')                                               # a little watch on her breast
    return s

def masseuse(skin, H, flower):
    s = S(HW, H3)
    wrap = poly(s, [(8, 12.4), (17, 12.4), (16.4, 18), (18.4, 28), (6.6, 28), (8.8, 18)]); shade(s, wrap, LINEN, 0, 1, 2)
    for y in range(13, 19): P(s, 9 + (y - 13), y, LINEN[2])                                         # the wrap's crossing fold
    R(s, 8, 18, 9, 2, SAGE[1]); R(s, 8, 18, 9, 1, SAGE[0]); P(s, 16, 20, SAGE[2]); P(s, 16, 21, SAGE[2])   # sash and its tail
    for (x, y) in ((7, 13), (7, 14), (18, 13), (18, 14)): P(s, x, y, skin[1])                       # bare shoulders and arms
    for y in range(15, 20): P(s, 7, y, skin[1]); P(s, 18, y, skin[1])
    P(s, 6, 18, skin[2]); P(s, 19, 18, skin[2])
    tow = poly(s, [(4.4, 16), (8.4, 16), (8.4, 22.4), (4.4, 22.4)]); shade(s, tow, APRON, 0, 1, 2)  # a towel over her arm
    for y in (17, 21): R(s, 5, y, 3, 1, SAGE[1])
    R(s, 10, 28, 2, 1, CEDAR[3]); R(s, 13, 28, 2, 1, CEDAR[3])
    face3(s, skin)
    hair_top(s, H, bun=True)
    P(s, 15, 1, flower[0]); P(s, 16, 1, flower[1]); P(s, 15, 2, flower[1]); P(s, 16, 0, flower[1]); P(s, 14, 1, '#7ab86a')
    return s

reg('np_nurse_a', nurse(SKIN, AUBURN), AX3, AY3)
reg('np_nurse_b', nurse(SKIN2, DARKH), AX3, AY3)
reg('np_nurse_c', nurse(SKIN3, INK), AX3, AY3)
reg('np_spa_a', masseuse(SKIN, CHEST, ['#ffd0e0', '#f080a8']), AX3, AY3)
reg('np_spa_b', masseuse(SKIN3, INK, ['#fff4b0', '#f8cc50']), AX3, AY3)

# ---------------- infirmary furniture
def cot():
    def p(f, u, v, z):
        if f == 't':
            if u < .2: return SHEET[0] if (u < .16) else SHEET[2]                                     # the pillow
            if u > .42: return COVER[0] if (int(u * 22) + int(v * 9)) % 4 else COVER[1]               # a pale blue blanket, turned down
            return SHEET[1]
        return wood_paint(OAK)(f, u, v, z)
    def side(f, u, v, z):
        if u > .42 and z > 2: return COVER[1] if f == 'l' else COVER[2]
        return SHEET[1] if f == 'l' else SHEET[2]
    mk('f_cot', 10, [(.06, .25, 0, .88, .5, 4, wood_paint(OAK)), (.08, .27, 4, .84, .46, 2, side), (.08, .27, 6, .84, .46, 0.01, p)])
cot()

def apothecary():
    rr = random.Random(21); slots = {}
    def p(f, u, v, z):
        base = wood_paint(DARKW)(f, u, v, z)
        if f == 'l' and .06 < u < .86 and 2 < z < 28:
            shelf = int((z - 2) // 8.5); zz = (z - 2) % 8.5
            if zz < 1.2: return DARKW[0]
            key = (shelf, int(u * 11))
            if key not in slots: slots[key] = (rr.choice(JAR), rr.randint(3, 6), rr.random() < .22)
            c, hgt, herb = slots[key]
            if herb: return SAGE[1] if zz > 5 and (int(u * 40) % 2) else ('#1c120a' if zz < 5 else SAGE[2])
            if zz < hgt: return c if zz > 1.6 else '#f0ece0'
            return '#1c120a'
        return base
    def extra(s, O):
        for (u, h_) in ((.2, 0), (.55, 1), (.82, 0)):                                                   # dried herbs hung from the top
            x, y = P_(O, u, .55, 31)
            for k in range(3 + h_): s.p(x, y + k, SAGE[2] if k else WOOD[2])
            s.p(x - 1, y + 3 + h_, SAGE[1]); s.p(x + 1, y + 3 + h_, SAGE[1])
    mk('f_apothecary', 32, [(.05, .55, 0, .9, .35, 29, p)], extra)
apothecary()

def basin():
    def extra(s, O):
        x, y = P_(O, .5, .5, 12)
        pts = s.ell(x, y, 5, 2.4, APRON[1]); s.shade(pts, APRON[:3])
        w = s.ell(x, y, 3.4, 1.3, WATER[1]); s.p(x - 1, y, WATER[0])
        px, py = P_(O, .72, .3, 12)
        s.rect(px - 1, py - 6, 3, 6, APRON[1]); s.p(px - 1, py - 6, APRON[0]); s.rect(px + 2, py - 5, 1, 3, APRON[2]); s.p(px - 2, py - 6, APRON[2])
        tx, ty = P_(O, .85, .8, 9); s.rect(tx - 1, ty - 4, 4, 5, APRON[0]); s.rect(tx - 1, ty - 1, 4, 1, SAGE[1])    # a hand towel on the rail
    legs = [(u, v, 0, .07, .07, 9, flat(OAK)) for u in (.22, .7) for v in (.25, .68)]
    mk('f_basin', 16, legs + [(.18, .2, 9, .64, .58, 2, wood_paint(OAK))], extra)
basin()

def bandages():
    def extra(s, O):
        for (u, v) in ((.3, .35), (.45, .3), (.38, .55)):
            x, y = P_(O, u, v, 9); s.rect(x - 2, y - 3, 4, 3, SHEET[0]); s.rect(x - 2, y - 1, 4, 1, SHEET[2]); s.p(x + 1, y - 3, SHEET[1])
        x, y = P_(O, .7, .4, 9); s.rect(x, y - 6, 3, 6, '#7a4a8a'); s.rect(x, y - 7, 3, 1, CLOTH[2]); s.p(x, y - 5, '#b080c0')       # a tonic
        x, y = P_(O, .7, .7, 9); s.rect(x - 1, y - 4, 2, 4, '#4a8a5a'); s.p(x - 1, y - 5, CLOTH[2])
        x, y = P_(O, .55, .78, 9); s.line(x - 3, y, x + 1, y - 1, IRON[1]); s.p(x + 1, y - 2, IRON[0])                           # scissors
    legs = [(u, v, 0, .07, .07, 8, flat(OAK)) for u in (.12, .8) for v in (.22, .7)]
    mk('f_bandages', 14, legs + [(.1, .2, 8, .8, .6, 2, wood_paint(OAK))], extra)
bandages()

def screen():
    def p(f, u, v, z):
        if z > 21 or z < 1.4: return OAK[1] if f == 't' else OAK[2]
        k = u * 3
        if k % 1 < .09: return OAK[1] if f != 'r' else OAK[2]
        if f == 'l': return LINEN[1] if int(z) % 7 else LINEN[2]
        return LINEN[2] if f == 'r' else LINEN[0]
    def extra(s, O):
        for (u, z) in ((.25, 10), (.75, 10)):
            x, y = P_(O, u, .44, z); s.p(x, y, SAGE[1]); s.p(x - 1, y + 1, SAGE[2]); s.p(x + 1, y + 1, SAGE[2])
    mk('f_screen', 23, [(.05, .4, 0, .9, .1, 22, p)], extra)
screen()

# ---------------- the spa
def stove():
    def p(f, u, v, z):
        if f == 't': return '#2a2226'
        if z < 2: return INK[2]
        if f == 'l' and .3 < u < .7 and 3 < z < 7: return '#ff8a3a' if (int(u * 14) + int(z)) % 3 else '#ffd070'          # the fire door's glow
        return IRON[2] if f == 'l' else IRON[3]
    def extra(s, O):
        r = random.Random(5)
        for k in range(16):
            u, v = .2 + r.random() * .6, .2 + r.random() * .6; x, y = P_(O, u, v, 12)
            c = r.choice([GRAN[0], GRAN[1], GRAN[2], '#e85a2a', '#ff9a4a'])
            s.p(x, y, c); s.p(x + 1, y, GRAN[2] if c in GRAN else '#c03a1a'); s.p(x, y - 1, GRAN[0] if c in GRAN else '#ffd070')
        x, y = P_(O, .9, .2, 12); s.rect(x, y - 9, 2, 9, IRON[3]); s.p(x, y - 9, IRON[1])                                  # the flue
    mk('f_stove', 18, [(.15, .15, 0, .7, .7, 10, p), (.18, .18, 10, .64, .64, 1.5, flat(IRON))], extra)
stove()

def sauna_bench():
    def p(f, u, v, z):
        base = CEDAR[0] if f == 't' else CEDAR[1] if f == 'l' else CEDAR[2]
        if f == 't' and (u * 7) % 1 < .12: return CEDAR[2]
        if f != 't' and int(z) % 3 == 0: return CEDAR[2] if base != CEDAR[2] else CEDAR[3]
        return base
    def extra(s, O):
        x, y = P_(O, .5, .5, 11); s.rect(x - 4, y - 1, 6, 2, APRON[0]); s.rect(x - 4, y, 6, 1, SAGE[1])                       # a folded towel on the bench
    mk('f_sauna_bench', 13, [(.05, .45, 0, .9, .45, 5, p), (.05, .08, 0, .9, .38, 11, p)], extra)
sauna_bench()

def tub():
    def p(f, u, v, z):
        if f == 't':
            if .1 < u < .9 and .1 < v < .9: return WATER[0] if (u + v * .6) % .4 < .07 else WATER[1] if (u - v) % .5 < .25 else WATER[2]
            return CEDAR[1]
        if int(u * 9 if f == 'l' else v * 9) % 3 == 0: return CEDAR[3]
        if 2 < z < 3 or 7 < z < 8: return IRON[2]                                                                               # iron hoops
        return CEDAR[1] if f == 'l' else CEDAR[2]
    def extra(s, O):
        for (u, v) in ((.3, .4), (.6, .62)): x, y = P_(O, u, v, 9); s.p(x, y, '#ff90b0'); s.p(x + 1, y, '#ffd0e0')           # petals floating
    mk('f_tub', 12, [(.08, .12, 0, .84, .76, 9, p)], extra)
tub()

def towels():
    # (424) folded and stacked square to the stand, each a slab with its own top and two sides: it was one flat rectangle seen face on
    def fold(c):
        def p(f, u, v, z): return c[0] if f == 't' else c[1] if f == 'l' else c[2]
        return p
    WHITE = [APRON[0], APRON[1], APRON[2]]; GREEN = [SAGE[0], SAGE[1], SAGE[2]]
    pile = [(.24, .28, 6 + k * 2, .52, .44, 2, fold(GREEN if k % 2 else WHITE)) for k in range(5)]
    mk('f_towels', 20, [(.15, .2, 0, .7, .6, 6, wood_paint(CEDAR))] + pile)
towels()

def massage():
    def pad(f, u, v, z):
        if f == 't': return '#a8d8cc' if (u < .18) else '#c8ece2'
        return '#7ab8a8' if f == 'l' else '#5a9a8a'
    def extra(s, O):
        x, y = P_(O, .7, .4, 12); s.rect(x - 4, y - 1, 7, 2, APRON[0]); s.p(x - 4, y, APRON[2])
        x, y = P_(O, .3, .65, 12); s.rect(x, y - 3, 2, 3, '#e8b040'); s.p(x, y - 4, '#7a5a3a'); s.p(x, y - 2, '#fff0a0')        # a bottle of oil
    legs = [(u, v, 0, .07, .07, 8, flat(CEDAR)) for u in (.1, .82) for v in (.25, .66)]
    mk('f_massage', 14, legs + [(.06, .22, 8, .88, .54, 2, flat(CEDAR)), (.06, .22, 10, .88, .54, 2, pad)], extra)
massage()

def fern():
    s = S(24, 30); r = random.Random(7)
    pot = s.ell(12, 25, 5, 2.6, CLAY[1]); s.shade(pot, CLAY[:3]); s.rect(8, 21, 9, 4, CLAY[1]); s.rect(8, 21, 9, 1, CLAY[0]); s.rect(15, 22, 2, 3, CLAY[2])
    s.rect(9, 20, 7, 1, '#3a2a1c')
    for a in range(-80, 260, 34):
        L = 9 + r.random() * 4; ra = math.radians(a)
        for t in range(int(L)):
            x = 12 + math.cos(ra) * t * .9; y = 19 - math.sin(ra) * t * .6 - (t * (L - t)) * .05
            c = SAGE[1] if t < L * .6 else SAGE[0]
            s.p(int(x), int(y), c)
            if t % 2 == 0 and t > 1: s.p(int(x), int(y) + 1, SAGE[2])
    reg('f_fern', s, 12, 26)
fern()

def spa_bucket():
    s = S(18, 18)
    b = s.ell(9, 13, 5, 2.4, CEDAR[1]); s.rect(4, 8, 11, 5, CEDAR[1]); s.rect(4, 8, 11, 1, CEDAR[0]); s.rect(12, 9, 2, 4, CEDAR[2])
    s.rect(4, 10, 11, 1, IRON[2]); w = s.ell(9, 8, 4.4, 1.4, WATER[1]); s.p(8, 8, WATER[0])
    s.line(11, 7, 15, 1, CEDAR[2]); s.p(15, 1, CEDAR[1]); s.p(16, 1, CEDAR[1])                                                  # the ladle
    reg('f_spa_bucket', s, 9, 14)
spa_bucket()

def spa_candles():
    s = S(18, 14)
    s.ell(9, 10, 6, 2.2, '#5a4a3e')
    for (x, h_) in ((5, 5), (8, 7), (11, 4), (13, 6)):
        s.rect(x, 10 - h_, 2, h_, CLOTH[1]); s.p(x, 10 - h_, CLOTH[0]); s.p(x, 9 - h_, FIRE[2]); s.p(x, 8 - h_, FIRE[1])
    s.no.update({(x, y) for x in range(18) for y in range(0, 6)})
    reg('f_spa_candles', s, 9, 11)
spa_candles()

# ---------------- floors and walls
def spa_tiles(u, v, r):
    k = (int(u * 6) + int(v * 6)) % 2
    if (u * 6) % 1 < .08 or (v * 6) % 1 < .08: return '#8a8070'
    return '#e8dcc0' if k else '#d2c4a4'
decal('d_spatile', spa_tiles, 30)
def spa_puddle(u, v, r):
    d = math.hypot(u - .5, (v - .55) * 1.2) + math.sin(u * 19) * .02
    if d < .26: return '#9ec4dc' if d < .18 else '#b4d0e2'
decal('d_spawet', spa_puddle, 31)

def herbs_wall():
    s = S(14, 16)
    s.rect(0, 0, 14, 1, WOOD[2])
    for (x, n) in ((2, 6), (6, 8), (10, 5)):
        s.rect(x, 1, 1, 2, '#c8b07a')
        for k in range(n): s.p(x + (k % 2), 3 + k, SAGE[1] if k % 3 else SAGE[2]); s.p(x - 1 + (k % 3 == 0), 3 + k, SAGE[0] if k > 2 else SAGE[2])
    return s
himg = herbs_wall().img(); SPR['iherbs_l'] = (shear(himg, .5), 0, 0); SPR['iherbs_r'] = (shear(himg, -.5), 0, 0)
def cross_banner():
    s = S(12, 18)
    s.rect(0, 0, 12, 1, WOOD[1]); s.rect(1, 1, 10, 15, APRON[1]); s.rect(1, 1, 10, 1, APRON[0]); s.rect(10, 2, 1, 14, APRON[2])
    s.rect(5, 4, 2, 9, RED[1]); s.rect(2, 7, 8, 2, RED[1]); s.p(5, 4, RED[0]); s.p(2, 7, RED[0])
    for k in range(5): s.p(1 + k * 2, 16, APRON[2])
    return s
cimg2 = cross_banner().img(); SPR['icross_l'] = (shear(cimg2, .5), 0, 0); SPR['icross_r'] = (shear(cimg2, -.5), 0, 0)
