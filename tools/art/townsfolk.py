# The people of the cities (iq-m5-017): townsfolk who look like townsfolk, not adventurers. Commoners, wives and
# daughters, merchants, nobles, the watch, priests, smiths, children, beggars, dockers, miners, farmers, bards, elders,
# fishwives, scholars and sailors, each in a few colourways. And the street furniture a city needs: market stalls, a
# rowboat and a ship, signposts, washing lines, a mine headframe and ore carts, snowy pines, reeds, snow and mud.
# Exec'd inside sprites.py after infirmary.py (so every existing sprite keeps its place in the atlas).
# People use the heroes' frame (26x40, feet at 13, 34); props use furnish.py's iso boxes (anchored like f_*).
import math, random

def ramp4(a, b, c, d): return [a, b, c, d]
TUNIC = {
  'brown': ramp4('#c49a6a', '#9c7448', '#74522e', '#4a321a'), 'green': ramp4('#8ec06a', '#649a48', '#46722f', '#2c4a1e'),
  'blue': ramp4('#86a8d8', '#5a7cb4', '#3e5a8a', '#283c5e'), 'red': ramp4('#e08070', '#b8504a', '#8a3434', '#5a1e22'),
  'ochre': ramp4('#e8c070', '#c89a44', '#9a7228', '#684a16'), 'grey': ramp4('#b4b0b4', '#8c888e', '#68646c', '#46424a'),
  'wine': ramp4('#c07090', '#984a6c', '#70324e', '#4a1e32'), 'teal': ramp4('#7cc0b8', '#4e9a92', '#357068', '#204a44'),
  'cream': ramp4('#f2ead6', '#d8ccb0', '#b4a684', '#86785a'), 'black': ramp4('#6a6474', '#4a4552', '#322e3a', '#1e1a24'),
  'purple': ramp4('#b490e0', '#8a64b8', '#64448c', '#422a5e'), 'white': ramp4('#ffffff', '#ece8e0', '#c8c2b4', '#948c7c')}
HAIRS = {'brown': ['#a07050', '#7a5034', '#563420', '#382012'], 'black': ['#5a5060', '#3a3242', '#262030', '#16121c'],
  'blond': BLOND, 'red': ['#f0a070', '#d06a38', '#a04a22', '#6a2c12'], 'grey': ['#e8e8ec', '#c4c4cc', '#9a9aa6', '#6e6e7a'], 'auburn': ['#c8805a', '#a45a38', '#7a3c22', '#4a2210']}
SKINS = [SKIN, SKIN2, ['#e2ad84', '#bf8660', '#946044', '#64402a'], ['#b88a64', '#946a48', '#704c32', '#4a3020']]
LEATHER4 = LEATH

def legs_trousers(s, C, shoe='#3a2a22'):
    for x0 in (9, 13):
        shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(20, 28)], C, 0, 1, 2)
    R(s, 9, 28, 3, 1, shoe); R(s, 13, 28, 3, 1, shoe)

def legs_skirt(s, C, shoe='#3a2a22', long_=True):
    sk = poly(s, [(8.4, 18), (16.6, 18), (18.2, 28 if long_ else 25), (6.8, 28 if long_ else 25)]); shade(s, sk, C, 0, 1, 2)
    for fx in (9, 12, 15):
        for y in range(21, 27 if long_ else 24): P(s, fx + (1 if fx > 12 else -1 if fx < 12 else 0)*((y - 21)//3), y, C[2])
    if not long_:
        for x0 in (10, 13): R(s, x0, 25, 2, 3, SKIN[2])
    R(s, 10, 28, 2, 1, shoe); R(s, 13, 28, 2, 1, shoe)

def torso(s, C, robe=False):
    t = poly(s, [(8, 12), (17, 12), (16.6, 20), (8.4, 20)]) if not robe else poly(s, [(8, 12), (17, 12), (17.6, 28), (7.4, 28)])
    shade(s, t, C, 0, 1, 2); return t

def arms(s, C, skin, bare=False):
    for (x0, x1) in ((6, 8), (17, 19)):
        shade(s, poly(s, [(x0, 12.4), (x1 + 1, 12.4), (x1 + 1, 18), (x0, 18)]), skin if bare else C, 0, 1, 2)
    for x in (7, 18): P(s, x, 18, skin[1]); P(s, x, 19, skin[2])

def hair_short(s, H, bald=False):
    if bald:
        for (x, y) in ((9, 6), (9, 7), (10, 5), (16, 5), (17, 6)): P(s, x, y, H[1]); return
    pts = E(s, 12.6, 5.0, 5.0, 3.2, H[1], lambda x, y: y <= 5 + OY or x <= 10)
    for (x, y) in pts:
        if y <= 3 + OY: s.p(x, y, H[0])
        elif x <= 9: s.p(x, y, H[2])

def beard(s, H):
    for (x, y) in ((12, 11), (13, 11), (14, 11), (15, 11), (16, 11), (13, 12), (14, 12), (15, 12), (11, 10), (17, 10)): P(s, x, y, H[1])
    for (x, y) in ((13, 12), (15, 12)): P(s, x, y, H[2])

def hat(s, kind, C=None):
    if kind == 'cap':
        cap = poly(s, [(8.4, 4.4), (16.6, 4.4), (15.6, 1.4), (9.4, 1.4)]); shade(s, cap, C, 0, 1, 2); R(s, 15, 4, 4, 1, C[2])
    elif kind == 'straw':
        R(s, 6, 4, 14, 1, STRAWP[1]); R(s, 7, 5, 12, 1, STRAWP[2]); cr = poly(s, [(9, 4.2), (16, 4.2), (15, 0.6), (10, 0.6)]); shade(s, cr, STRAWP, 0, 1, 2); R(s, 9, 3, 7, 1, '#a04a2a')
    elif kind == 'helm':
        h = E(s, 12.6, 4.4, 5.4, 3.8, IRON[1], lambda x, y: y <= 5 + OY); shade(s, h, IRON, 0, 1, 2); R(s, 7, 5, 12, 1, IRON[2]); P(s, 12, 0, IRON[0])
    elif kind == 'hood':
        h = E(s, 12.6, 5.6, 6.0, 5.2, C[1], lambda x, y: not (x >= 11 + 0 and y >= 5 + OY and x <= 17)); shade(s, h, C, 0, 1, 2)
    elif kind == 'feather':
        R(s, 7, 4, 12, 1, C[2]); cr = poly(s, [(8.6, 4.2), (16.4, 4.2), (15.6, 1.2), (9.4, 1.2)]); shade(s, cr, C, 0, 1, 2)
        for k in range(6): P(s, 16 + k//2, 2 - k//2 + (k % 2), RED[1] if k < 4 else RED[0])
    elif kind == 'scarf':
        sc = E(s, 12.6, 5.4, 5.4, 4.0, C[1], lambda x, y: y <= 5 + OY or x <= 10); shade(s, sc, C, 0, 1, 2); P(s, 8, 9, C[2]); P(s, 8, 10, C[2])
    elif kind == 'mitre':
        m = poly(s, [(9.6, 4.4), (15.6, 4.4), (14.6, -1.6), (12.6, -3.4), (10.6, -1.6)]); shade(s, m, CLOTH, 0, 1, 2); R(s, 12, -2, 1, 6, GOLD[1])
    elif kind == 'minerhelm':
        h = E(s, 12.6, 4.6, 5.4, 3.6, '#c89a44', lambda x, y: y <= 5 + OY); shade(s, h, TUNIC['ochre'], 0, 1, 2); R(s, 7, 5, 12, 1, '#9a7228')
        R(s, 15, 2, 3, 2, '#fff2a0'); P(s, 16, 2, '#ffffff')
    elif kind == 'bandana':
        b = E(s, 12.6, 4.6, 5.0, 2.8, C[1], lambda x, y: y <= 5 + OY); shade(s, b, C, 0, 1, 2); P(s, 8, 7, C[2]); P(s, 7, 8, C[2])

def held(s, kind):
    if kind == 'spear':
        for y in range(-4, 30): P(s, 20, y, WOOD[1] if y % 7 else WOOD[2])
        R(s, 19, -6, 3, 3, IRON[0]); P(s, 20, -7, IRON[0]); R(s, 19, -3, 3, 1, IRON[2])
    elif kind == 'hammer':
        for y in range(14, 24): P(s, 20, y, WOOD[1])
        R(s, 18, 12, 5, 3, IRON[1]); R(s, 18, 12, 5, 1, IRON[0])
    elif kind == 'pick':
        for y in range(10, 24): P(s, 20, y, WOOD[1])
        for k in range(-3, 4): P(s, 20 + k, 10 + abs(k)//2, IRON[1])
    elif kind == 'basket':
        b = E(s, 20, 20, 3.4, 2.4, STRAWP[1]); shade(s, b, STRAWP, 0, 1, 2); P(s, 19, 18, '#e86a5a'); P(s, 21, 18, '#8cc860')
        for x in (17, 23): P(s, x, 17, STRAWP[2])
        for x in range(18, 23): P(s, x, 16, STRAWP[2])
    elif kind == 'fish':
        b = E(s, 20, 20, 3.4, 2.4, STRAWP[1]); shade(s, b, STRAWP, 0, 1, 2)
        for x in range(18, 23): P(s, x, 18, '#a8c4d8')
        P(s, 22, 17, '#a8c4d8'); P(s, 18, 17, '#6a8aa0')
    elif kind == 'stick':
        for y in range(14, 29): P(s, 20, y, WOOD[2])
        P(s, 19, 14, WOOD[1])
    elif kind == 'lute':
        b = E(s, 19.5, 19, 3, 3.4, WOOD[0]); shade(s, b, WOOD, 0, 1, 2); P(s, 19, 19, '#3a2010')
        for k in range(7): P(s, 18 - k//2, 15 - k, WOOD[2])
    elif kind == 'sack':
        b = E(s, 20, 13, 3.6, 3.0, '#c8b48a'); shade(s, b, ['#e2d0a8', '#c8b48a', '#a08c66'], 0, 1, 2)
    elif kind == 'book':
        R(s, 18, 16, 4, 5, '#7a2a2a'); R(s, 18, 16, 4, 1, '#a8443a'); R(s, 21, 17, 1, 3, '#f0e6cc')
    elif kind == 'fork':
        for y in range(2, 30): P(s, 20, y, WOOD[1])
        for x in (18, 20, 22): R(s, x, 0, 1, 3, IRON[1])
        R(s, 18, 2, 5, 1, IRON[2])
    elif kind == 'staff':
        for y in range(2, 30): P(s, 20, y, WOOD[2])
        E(s, 20, 1.5, 1.6, 1.6, GOLD[1])

def person(skin, hair, top, legs='trousers', legsC=None, hair_style='short', hatk=None, hatC=None, item=None, robe=False, apron=None,
           bare=False, tabard=None, beard_=False, child=False, longhair=False, sash=None, trim=None):
    global OY
    s = S(HW, H3); old = OY
    if child: OY = old + 6
    try:
        if longhair: hair_back(s, hair)
        if not child:
            if robe: pass
            elif legs == 'skirt': legs_skirt(s, legsC or top)
            elif legs == 'short': legs_skirt(s, legsC or top, long_=False)
            else: legs_trousers(s, legsC or TUNIC['brown'])
            torso(s, top, robe=robe)
            if robe:
                for y in range(20, 28): P(s, 12, y, top[2])
                R(s, 10, 28, 2, 1, '#3a2a22'); R(s, 13, 28, 2, 1, '#3a2a22')
        else:
            # a child: a short smock over short legs, the big head of the very young
            sm = poly(s, [(8.6, 12), (16.4, 12), (17, 19), (8, 19)]); shade(s, sm, top, 0, 1, 2)
            for x0 in (10, 13): R(s, x0, 19, 2, 3, (legsC or TUNIC['brown'])[1])
            R(s, 10, 22, 2, 1, '#3a2a22'); R(s, 13, 22, 2, 1, '#3a2a22')
        if apron:
            ap = poly(s, [(9.6, 13.4), (15.4, 13.4), (15.4, 19), (16.4, 27.4 if not child else 19), (8.6, 27.4 if not child else 19), (9.6, 19)]); shade(s, ap, apron, 0, 1, 2)
        if tabard:
            tb = poly(s, [(10, 12.6), (15, 12.6), (15, 24), (12.5, 22.6), (10, 24)]); shade(s, tb, tabard, 0, 1, 2)
            for (x, y) in ((12, 15), (13, 15), (12, 16), (13, 16)): P(s, x, y, GOLD[1])
        if sash:
            for k in range(8): P(s, 9 + k, 12 + k, sash[1]); P(s, 10 + k, 12 + k, sash[2])
        if trim:
            for y in range(12, 20 if not robe else 28): P(s, 12, y, trim[1]); P(s, 13, y, trim[2])
        if not child and not robe and legs != 'skirt': R(s, 9, 19, 7, 1, LEATHER4[2]); P(s, 12, 19, GOLD[2])
        if not child: arms(s, top, skin, bare)
        face3(s, skin)
        if beard_: beard(s, hair)
        if hair_style == 'top': hair_top(s, hair)
        elif hair_style == 'bun': hair_top(s, hair, bun=True)
        elif hair_style == 'bald': hair_short(s, hair, bald=True)
        else: hair_short(s, hair)
        if hatk: hat(s, hatk, hatC)
        if item: held(s, item)
    finally:
        OY = old
    return s

T_ = TUNIC
FOLK_ART = {
  'tf_man_a': dict(skin=SKINS[0], hair=HAIRS['brown'], top=T_['green'], legsC=T_['brown']),
  'tf_man_b': dict(skin=SKINS[2], hair=HAIRS['black'], top=T_['blue'], legsC=T_['grey'], hatk='cap', hatC=T_['brown']),
  'tf_man_c': dict(skin=SKINS[1], hair=HAIRS['red'], top=T_['ochre'], legsC=T_['brown'], beard_=True),
  'tf_man_d': dict(skin=SKINS[3], hair=HAIRS['black'], top=T_['red'], legsC=T_['black'], item='sack'),
  'tf_woman_a': dict(skin=SKINS[0], hair=HAIRS['auburn'], top=T_['wine'], legs='skirt', apron=CLOTH, hair_style='top', longhair=True),
  'tf_woman_b': dict(skin=SKINS[1], hair=HAIRS['blond'], top=T_['teal'], legs='skirt', hair_style='bun', item='basket'),
  'tf_woman_c': dict(skin=SKINS[2], hair=HAIRS['black'], top=T_['ochre'], legs='skirt', hatk='scarf', hatC=T_['red'], apron=T_['cream']),
  'tf_woman_d': dict(skin=SKINS[3], hair=HAIRS['brown'], top=T_['blue'], legs='skirt', hair_style='top', longhair=True, apron=CLOTH),
  'tf_merchant': dict(skin=SKINS[0], hair=HAIRS['grey'], top=T_['purple'], legsC=T_['black'], hatk='cap', hatC=T_['wine'], trim=GOLD, beard_=True),
  'tf_noble_m': dict(skin=SKINS[1], hair=HAIRS['blond'], top=T_['red'], legsC=T_['white'], hatk='feather', hatC=T_['black'], sash=GOLD),
  'tf_noble_f': dict(skin=SKINS[0], hair=HAIRS['auburn'], top=T_['blue'], legs='skirt', legsC=T_['blue'], hair_style='bun', trim=GOLD),
  'tf_guard': dict(skin=SKINS[1], hair=HAIRS['brown'], top=T_['grey'], legsC=T_['black'], hatk='helm', tabard=T_['red'], item='spear'),
  'tf_guard_b': dict(skin=SKINS[2], hair=HAIRS['black'], top=T_['grey'], legsC=T_['black'], hatk='helm', tabard=T_['blue'], item='spear'),
  'tf_priest': dict(skin=SKINS[0], hair=HAIRS['grey'], top=T_['white'], robe=True, hair_style='bald', sash=GOLD, item='staff'),
  'tf_smith': dict(skin=SKINS[2], hair=HAIRS['black'], top=T_['grey'], legsC=T_['brown'], apron=LEATHER4, bare=True, beard_=True, item='hammer'),
  'tf_child_a': dict(skin=SKINS[0], hair=HAIRS['blond'], top=T_['red'], child=True),
  'tf_child_b': dict(skin=SKINS[2], hair=HAIRS['black'], top=T_['green'], child=True, hair_style='top', longhair=True),
  'tf_beggar': dict(skin=SKINS[1], hair=HAIRS['grey'], top=T_['grey'], legsC=T_['brown'], hatk='hood', hatC=T_['brown'], item='stick', beard_=True),
  'tf_docker': dict(skin=SKINS[3], hair=HAIRS['black'], top=T_['white'], legsC=T_['blue'], hatk='bandana', hatC=T_['red'], bare=True, item='sack'),
  'tf_miner': dict(skin=SKINS[1], hair=HAIRS['brown'], top=T_['black'], legsC=T_['grey'], hatk='minerhelm', item='pick', beard_=True),
  'tf_farmer': dict(skin=SKINS[0], hair=HAIRS['brown'], top=T_['cream'], legsC=T_['brown'], hatk='straw', item='fork'),
  'tf_bard': dict(skin=SKINS[0], hair=HAIRS['red'], top=T_['teal'], legsC=T_['wine'], hatk='feather', hatC=T_['green'], item='lute'),
  'tf_elder': dict(skin=SKINS[1], hair=HAIRS['grey'], top=T_['brown'], legsC=T_['grey'], hair_style='bald', beard_=True, item='stick'),
  'tf_fishwife': dict(skin=SKINS[2], hair=HAIRS['brown'], top=T_['blue'], legs='skirt', legsC=T_['grey'], hatk='scarf', hatC=T_['cream'], apron=CLOTH, item='fish'),
  'tf_scholar': dict(skin=SKINS[0], hair=HAIRS['black'], top=T_['black'], robe=True, hatk='hood', hatC=T_['black'], item='book'),
  'tf_sailor': dict(skin=SKINS[3], hair=HAIRS['brown'], top=T_['blue'], legsC=T_['white'], hatk='bandana', hatC=T_['blue'], beard_=True),
  'tf_nun': dict(skin=SKINS[0], hair=HAIRS['brown'], top=T_['black'], robe=True, hatk='hood', hatC=T_['white'], item='book'),
  'tf_wench': dict(skin=SKINS[1], hair=HAIRS['red'], top=T_['cream'], legs='skirt', legsC=T_['green'], hair_style='top', longhair=True, apron=CLOTH)}
for nm, kw in FOLK_ART.items(): reg(nm, person(**kw), AX3, AY3)

# ---------------- street furniture
AWN = {'r': ['#f07a6a', '#c84a44'], 'g': ['#8cc86a', '#4e8a3a'], 'b': ['#7aa8e0', '#4a72b4'], 'y': ['#f2cc60', '#c8962e']}
def stall(name, col, goods):
    w, h = 40, 52; s = S(w, h); x = w // 2
    for px in (5, 34):
        s.rect(px, 14, 2, 30, WOOD[2]); s.rect(px, 14, 1, 30, WOOD[1])
    s.rect(4, 30, 32, 8, WOOD[1]); s.rect(4, 30, 32, 1, WOOD[0]); s.rect(4, 37, 32, 1, WOOD[3])           # the counter
    for k in range(6): s.rect(5 + k*5, 31, 1, 6, WOOD[2])
    for k in range(9):                                                                                     # goods on the counter
        gx = 6 + k*3 + (k % 2); c = goods[k % len(goods)]; s.rect(gx, 27 + (k % 2), 3, 3, c); s.p(gx, 27 + (k % 2), '#ffffff' if k % 3 == 0 else c)
    for yy in range(6, 15):                                                                                # a striped awning, sloping down
        for xx in range(2 + (14 - yy)//3, 39 - (14 - yy)//3):
            s.p(xx, yy, col[0] if (xx // 4) % 2 else '#fff6ea')
    for xx in range(2, 39, 4): s.rect(xx, 15, 2, 2, col[1])                                                # its scalloped edge
    s.rect(2, 5, 37, 1, col[1])
    reg(name, s, x, 44)
stall('f_stall_r', AWN['r'], ['#e86a5a', '#f0c050', '#8cc860', '#ffd090'])          # fruit and veg
stall('f_stall_g', AWN['g'], ['#c8b48a', '#e2d0a8', '#a08c66'])                      # grain and bread
stall('f_stall_b', AWN['b'], ['#a8c4d8', '#6a8aa0', '#d0e0ec'])                      # fish
stall('f_stall_y', AWN['y'], ['#c060a0', '#5a9ad8', '#e0a040', '#7ac06a'])           # cloth and trinkets

def boat():
    w, h = 44, 24; s = S(w, h)
    for y in range(10, 20):
        half = 20 - (y - 10)*1.2
        for x in range(int(22 - half), int(22 + half)): s.p(x, y, WOOD[1] if y < 13 else WOOD[2] if y < 17 else WOOD[3])
    for x in range(4, 40): s.p(x, 10, WOOD[0])
    for k in range(3): s.rect(12 + k*8, 11, 2, 4, WOOD[3])                                                 # thwarts
    s.line(26, 12, 38, 5, WOOD[2]); s.line(18, 12, 6, 6, WOOD[2])                                           # oars
    reg('f_boat', s, 22, 17)
boat()

def ship():
    w, h = 84, 86; s = S(w, h); r = random.Random(11)
    for y in range(58, 76):                                                                                # the hull
        half = 38 - (y - 58)*1.4
        for x in range(int(42 - half), int(42 + half)): s.p(x, y, WOOD[1] if y < 62 else WOOD[2] if y < 70 else WOOD[3])
    for x in range(5, 80): s.p(x, 58, WOOD[0])
    for k in range(5): s.rect(16 + k*12, 64, 4, 3, '#2a1a10')                                                # gun ports and portholes
    s.rect(10, 52, 12, 6, WOOD[1]); s.rect(10, 52, 12, 1, WOOD[0])                                          # the stern castle
    for mx, top, sw in ((32, 6, 22), (54, 14, 18)):                                                         # two masts and their sails
        s.rect(mx, top, 2, 52, WOOD[2])
        for y in range(top + 4, top + 34):
            bulge = int(math.sin((y - top - 4)/30*math.pi)*3)
            for x in range(mx - sw//2 - bulge, mx + sw//2 + bulge):
                s.p(x, y, CLOTH[0] if x < mx else CLOTH[1] if (y % 9) else CLOTH[2])
        s.rect(mx - sw//2 - 2, top + 3, sw + 4, 1, WOOD[2]); s.rect(mx - 1, top - 3, 4, 3, RED[1])           # a yard and a pennant
    s.line(33, 6, 6, 56, '#6a5a44'); s.line(55, 14, 80, 56, '#6a5a44')                                       # rigging
    reg('f_ship', s, 42, 70)
ship()

def signpost():
    s = S(30, 44); x = 15
    s.rect(x - 1, 8, 2, 34, WOOD[2]); s.rect(x - 1, 8, 1, 34, WOOD[1])
    s.rect(x - 12, 10, 12, 5, WOOD[1]); s.rect(x - 12, 10, 12, 1, WOOD[0]); s.p(x - 13, 12, WOOD[1])
    s.rect(x + 1, 17, 12, 5, WOOD[1]); s.rect(x + 1, 17, 12, 1, WOOD[0]); s.p(x + 13, 19, WOOD[1])
    for k in range(4): s.p(x - 10 + k*2, 12, WOOD[3]); s.p(x + 3 + k*2, 19, WOOD[3])
    reg('f_sign', s, x, 41)
signpost()

def washline():
    s = S(48, 40); r = random.Random(4)
    for px in (4, 43): s.rect(px, 8, 2, 30, WOOD[2])
    s.line(5, 9, 44, 12, '#d8d0c0')
    for k, c in enumerate(['#e86a5a', '#ffffff', '#7aa8e0', '#f2cc60', '#ffffff']):
        cx = 9 + k*7; cy = int(9 + (cx - 5)*3/39) + 1; s.rect(cx, cy, 5, 7 + (k % 2)*2, c); s.rect(cx, cy, 5, 1, '#c8c0b0')
    reg('f_washline', s, 24, 37)
washline()

def minehead():
    s = S(48, 72); x = 24
    s.line(8, 70, 22, 10, WOOD[2]); s.line(9, 70, 23, 10, WOOD[1]); s.line(40, 70, 26, 10, WOOD[2]); s.line(39, 70, 25, 10, WOOD[1])   # the A-frame
    s.rect(10, 44, 28, 2, WOOD[2]); s.rect(14, 28, 20, 2, WOOD[2])
    for a in range(0, 360, 8): s.p(int(x + math.cos(math.radians(a))*7), int(10 + math.sin(math.radians(a))*7), IRON[1])   # the winding wheel
    for a in range(0, 360, 45): s.line(x, 10, int(x + math.cos(math.radians(a))*6), int(10 + math.sin(math.radians(a))*6), IRON[2])
    s.line(x + 7, 10, x + 7, 60, '#5a5a62')
    s.rect(14, 58, 20, 12, '#2a2220'); s.rect(14, 58, 20, 2, WOOD[1])                                      # the shaft's dark mouth
    reg('f_minehead', s, x, 69)
minehead()

def orecart():
    s = S(34, 28)
    s.rect(7, 9, 20, 9, IRON[2]); s.rect(7, 9, 20, 1, IRON[1]); s.rect(7, 17, 20, 1, IRON[3])
    for k in range(7): s.rect(8 + k*3, 6 + (k % 2), 3, 3, ['#6a6470', '#8a5a3a', '#d8b860'][k % 3])
    for cx in (11, 23): s.ell(cx, 21, 3, 3, IRON[3]); s.p(cx, 21, IRON[1])
    s.rect(2, 23, 30, 1, '#5a4a3a')
    reg('f_orecart', s, 17, 24)
orecart()

PINE = ['#5a8a6a', '#3e6a50', '#2a4e3a', '#1a3426']
def pine(name, snow):
    s = S(40, 66); x, y = 20, 62
    s.rect(x - 2, y - 12, 4, 12, WOOD[2])
    for k, (yy, wd) in enumerate(((y - 12, 15), (y - 22, 12), (y - 31, 9), (y - 39, 6), (y - 46, 3))):
        for j in range(12):
            half = int(wd*j/11)
            for xx in range(x - half, x + half + 1):
                c = PINE[1] if xx < x else PINE[2]
                if j > 9: c = PINE[3]
                if snow and j < 3 + (k % 2): c = '#f4f8ff' if xx < x else '#d0dcec'
                s.p(xx, yy - 12 + j, c)
    reg(name, s, x, y)
pine('f_pine', False); pine('f_pine_snow', True)

def reeds():
    s = S(30, 34); r = random.Random(9)
    for k in range(14):
        bx = 6 + r.randint(0, 18); top = 6 + r.randint(0, 12)
        for yy in range(top, 32): s.p(bx + (yy - top)//9 * (1 if k % 2 else -1), yy, '#8a9a4a' if yy < top + 6 else '#5e7a36')
        if k % 3 == 0: s.rect(bx, top - 3, 2, 4, '#6a4a2a')
    reg('f_reeds', s, 15, 31)
reeds()

def bollard():
    s = S(20, 22); s.rect(7, 6, 6, 12, IRON[2]); s.rect(7, 6, 2, 12, IRON[1]); s.rect(6, 5, 8, 2, IRON[1]); s.ell(10, 18, 5, 2, '#2a2a30')
    for y in range(9, 13): s.p(13, y, '#c8b48a'); s.p(14, y + 1, '#c8b48a')
    reg('f_bollard', s, 10, 18)
bollard()

def gallows_banner():
    s = S(24, 56); x = 12
    s.rect(x - 1, 6, 2, 48, WOOD[2]); s.rect(x - 7, 6, 14, 2, WOOD[1])
    for y in range(8, 30):
        for xx in range(x - 6, x + 6): s.p(xx, y, BLUE[1] if (y - 8) < 18 else BLUE[2])
    for k in range(3): s.rect(x - 2, 14 + k*4, 4, 2, GOLD[1])
    reg('f_cityflag', s, x, 53)
gallows_banner()

# snow, mud and leaves lying on the ground (decals)
def full(name, fn, seed):
    # a decal covering the whole tile (snow lies edge to edge, so tiles join without a seam)
    s = S(34, 18, False); r = random.Random(seed)
    for y in range(18):
        for x in range(34):
            a, b = (x - 1 + .5 - 16) / 16, (y - 1 + .5) / 8
            u, v = (a + b) / 2, (b - a) / 2
            if not (-.02 < u < 1.02 and -.02 < v < 1.02): continue
            c = fn(u, v, r)
            if c: s.p(x, y, c)
    reg(name, s, 17, 1)
SNOW = ['#f6f9ff', '#eaf0fa', '#dce4f2', '#c8d2e6']
full('d_snow0', lambda u, v, r: SNOW[0] if r.random() < .7 else SNOW[1] if r.random() < .8 else SNOW[2], 21)
full('d_snow1', lambda u, v, r: (SNOW[1] if (math.sin(u*7 + v*3) > .2) else SNOW[0]) if r.random() < .92 else SNOW[3], 22)
full('d_snow2', lambda u, v, r: (SNOW[0] if r.random() < .6 else SNOW[2]) if math.sin(u*5) + math.cos(v*6) > -1.1 else None, 23)
decal('d_mud', blob(.5, .5, .36, '#5a4632', .45, '#6e5840'), 24)
decal('d_leaves', lambda u, v, r: r.choice(['#c87a3a', '#e0a040', '#a85a2a', '#8a9a3a']) if r.random() < .12 else None, 25)
decal('d_dirt', lambda u, v, r: ('#8a7356' if r.random() < .5 else '#7a6448') if r.random() < .55 else None, 26)

# ---------------- iq-m5-018: life on the streets (appended, so every sprite above keeps its place in the atlas)
def lamplighter():
    s = person(SKINS[1], HAIRS['brown'], T_['black'], legsC=T_['grey'], hatk='cap', hatC=T_['black'], beard_=True)
    for y in range(1, 31): s.p(21, y, WOOD[2] if y > 3 else IRON[2])
    s.p(22, 1, IRON[2]); s.p(22, 0, '#ffd36a'); s.p(23, 0, '#ff9a3a'); s.no.update({(22, 0), (23, 0)})
    reg('tf_lamplighter', s, AX3, AY3)
lamplighter()

def porter():
    s = person(SKINS[2], HAIRS['black'], T_['brown'], legsC=T_['grey'], hatk='bandana', hatC=T_['ochre'], bare=True)
    s.rect(14, 7, 9, 7, WOOD[1]); s.rect(14, 7, 9, 1, WOOD[0]); s.rect(14, 13, 9, 1, WOOD[3]); s.rect(18, 7, 1, 7, WOOD[2]); s.rect(14, 10, 9, 1, WOOD[2])
    reg('tf_porter', s, AX3, AY3)
porter()

HORSE = {'brown': ['#b47c4a', '#8e5c34', '#6a4224', '#462a14'], 'grey': ['#e0dcd4', '#bcb8b0', '#908c86', '#62605c'], 'black': ['#6a6270', '#4a4452', '#34303a', '#201c24']}
def horse_on(s, ox, oy, C, mane):
    body = s.ell(ox + 21, oy + 18, 12, 6.2, C[1]); s.shade(body, C, 0, 1, 2)
    for (x0, x1) in ((11, 14), (15, 18), (26, 29), (30, 33)):
        for y in range(oy + 22, oy + 32): s.rect(ox + x0, y, x1 - x0, 1, C[2] if x0 in (15, 30) else C[1])
        s.rect(ox + x0, oy + 31, x1 - x0, 1, C[2]); s.rect(ox + x0, oy + 32, x1 - x0, 1, '#2a2220')
    for k in range(8): s.rect(ox + 28 + k, oy + 15 - k, 6, 4, C[1])          # the neck, thick and leaning forward
    for k in range(8): s.p(ox + 28 + k, oy + 14 - k, mane); s.p(ox + 29 + k, oy + 14 - k, mane)
    head = s.ell(ox + 38, oy + 8, 4.6, 3.2, C[1]); s.shade(head, C, 0, 1, 2)
    mz = s.ell(ox + 41.5, oy + 10.5, 2.8, 2.2, C[2])
    s.p(ox + 43, oy + 10, '#2a2220'); s.p(ox + 37, oy + 7, '#1a1418'); s.p(ox + 37, oy + 6, C[0])
    s.p(ox + 35, oy + 3, C[2]); s.p(ox + 36, oy + 3, C[2]); s.p(ox + 35, oy + 4, C[1]); s.p(ox + 36, oy + 4, C[1])
    for k in range(11): s.p(ox + 9 - k//3, oy + 15 + k, mane); s.p(ox + 10 - k//3, oy + 15 + k, mane)
def horse(name, C, mane):
    s = S(46, 36); horse_on(s, 2, 1, C, mane); reg(name, s, 23, 33)
horse('a_horse', HORSE['brown'], '#3a2414'); horse('a_horse_b', HORSE['grey'], '#8a8680'); horse('a_horse_c', HORSE['black'], '#1a1418')

def cart():
    s = S(76, 42); horse_on(s, 30, 6, HORSE['brown'], '#3a2414')
    s.line(26, 26, 44, 22, WOOD[2]); s.line(26, 27, 44, 23, WOOD[3])          # the shafts
    s.rect(2, 18, 26, 9, WOOD[1]); s.rect(2, 18, 26, 1, WOOD[0]); s.rect(2, 26, 26, 1, WOOD[3])
    for x in range(2, 28, 6): s.rect(x, 18, 1, 9, WOOD[2])
    for (cx, cy, c) in ((8, 15, '#c8b48a'), (14, 14, '#a8946a'), (20, 15, '#c8b48a')):
        b = s.ell(cx, cy, 3.4, 3, c); s.shade(b, ['#e2d0a8', c, '#8a7650'], 0, 1, 2)
    s.rect(9, 9, 6, 6, WOOD[1]); s.rect(9, 9, 6, 1, WOOD[0])
    w = s.ell(14, 31, 6, 6, WOOD[2]); s.ell(14, 31, 4, 4, None)
    for a in range(0, 360, 45): s.line(14, 31, int(14 + math.cos(math.radians(a))*5), int(31 + math.sin(math.radians(a))*5), WOOD[3])
    s.p(14, 31, IRON[1])
    # the carter on the board
    s.rect(24, 10, 5, 8, T_['green'][1]); s.rect(24, 10, 5, 1, T_['green'][0]); s.ell(26.5, 7, 2.6, 2.6, SKINS[0][1]); s.rect(24, 4, 6, 2, T_['brown'][2])
    reg('tf_cart', s, 30, 38)
cart()

def wagon():
    s = S(56, 48); C = ['#f4ecd8', '#e2d6bc', '#c8b898', '#9a8a6a']
    s.rect(6, 26, 40, 9, WOOD[1]); s.rect(6, 26, 40, 1, WOOD[0]); s.rect(6, 34, 40, 1, WOOD[3])
    hood = s.ell(26, 26, 20, 16, C[1], lambda x, y: y < 26); s.shade(hood, C, 0, 1, 2)
    for x in (12, 20, 28, 36): s.line(x, 12 if x in (20, 28) else 16, x, 25, C[3])
    for cx in (14, 38):
        s.ell(cx, 38, 6, 6, WOOD[2]); s.ell(cx, 38, 4, 4, None)
        for a in range(0, 360, 60): s.line(cx, 38, int(cx + math.cos(math.radians(a))*5), int(38 + math.sin(math.radians(a))*5), WOOD[3])
    s.line(46, 32, 54, 36, WOOD[2])
    reg('f_wagon', s, 27, 44)
wagon()

def tent_fire():
    # a cook fire on a tripod with a pot
    s = S(30, 34); x = 15
    s.line(6, 32, x, 6, WOOD[2]); s.line(24, 32, x, 6, WOOD[2]); s.line(x, 6, x, 16, IRON[2])
    pot = s.ell(x, 19, 5, 4, IRON[2]); s.shade(pot, IRON, 0, 2, 3); s.rect(x - 5, 16, 10, 1, IRON[1])
    for k in range(5): s.rect(8 + k*3, 29 + (k % 2), 3, 2, WOOD[2 + (k % 2)])
    reg('f_cookfire', s, x, 30)
tent_fire()
