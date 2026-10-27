# Heroes v2: taller proportions (about 1:4 head to body) and layered costume detail.
# Canvas 26x48, feet at (13, 46). Template y values below are offset by OY.
OY = 6
HW, HH = 26, 48

def poly(s, pts, col=None):
    pts = [(x, y + OY) for (x, y) in pts]
    out = []
    n = len(pts)
    for y in range(s.h):
        for x in range(s.w):
            px, py = x + .5, y + .5; inside = False
            j = n - 1
            for i in range(n):
                xi, yi = pts[i]; xj, yj = pts[j]
                if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi): inside = not inside
                j = i
            if inside:
                out.append((x, y))
                if col: s.p(x, y, col)
    return out
def P(s, x, y, c): s.p(x, y + OY, c)
def R(s, x, y, w, h, c): s.rect(x, y + OY, w, h, c)
def L(s, x0, y0, x1, y1, c): s.line(x0, y0 + OY, x1, y1 + OY, c)
def E(s, cx, cy, rx, ry, c, cond=None): return s.ell(cx, cy + OY, rx, ry, c, cond)
def shade(s, pts, ramp, li=0, mid=1, dk=2): s.shade(pts, ramp, li, mid, dk)

LEATHER = ['#b98a5c', '#8e6440', '#66462c', '#452e1c']
CLOAKG = ['#7cb46a', '#4f8a48', '#336234', '#1f4024']
TROUS = ['#6a6250', '#4e4838', '#38342a', '#24221a']
ROBE_W = ['#ffffff', '#ece6da', '#c9bfaa', '#9a907c']
SKY = ['#a8c8f0', '#6a9ad8', '#3e6aa8', '#24427a']
CRIM = ['#e8686a', '#c03a44', '#86202e', '#55121c']
PURP2 = ['#b58ae6', '#8a5ccc', '#62389e', '#3e2070']
PLATE = ['#f2f5f9', '#c7d0dc', '#929daf', '#636d80', '#40485a']

def face(s, skin, hx=0, beard=None):
    """head ellipse with a face looking toward the viewer's right"""
    pts = E(s, 12.5 + hx, 9, 3.7, 4.3, skin[1])
    for (x, y) in pts:
        if x >= 15 + hx or y >= 12 + OY: s.p(x, y, skin[2])
    P(s, 10 + hx, 9, skin[2]); P(s, 10 + hx, 10, skin[2])          # ear
    P(s, 13 + hx, 9, EYE); P(s, 15 + hx, 9, EYE)                    # eyes
    P(s, 13 + hx, 8, skin[3]); P(s, 15 + hx, 8, skin[3])            # brows
    P(s, 16 + hx, 10, skin[2])                                       # nose
    P(s, 14 + hx, 12, '#a8503a')                                     # mouth
    P(s, 12 + hx, 7, skin[0])
    return pts

# ------------------------------------------------------------------ knight
def knight2(pose='atk'):
    s = S(HW, HH)
    # crimson cape behind
    shade(s, poly(s, [(8, 13), (16, 13), (18, 39), (11, 40), (5, 39)]), CRIM, 1, 2, 3)
    # legs: greaves, knee cops, sabatons
    st = 1 if pose == 'atk' else 0
    for (x0, k) in ((9 - st, 2), (13 + st, 1)):
        shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(27, 37)], PLATE, 1, 2, 3)
        R(s, x0, 31, 3, 1, PLATE[0]); P(s, x0 + 1, 32, PLATE[3])
        R(s, x0, 37, 4, 2, PLATE[3]); R(s, x0, 37, 3, 1, PLATE[2])
    # tassets and belt
    shade(s, poly(s, [(8.5, 24), (16.5, 24), (17, 28), (8, 28)]), PLATE, 1, 2, 3)
    # torso: breastplate
    chest = poly(s, [(7, 14), (18, 14), (16.5, 24), (8.5, 24)])
    shade(s, chest, PLATE, 0, 1, 3)
    # blue tabard with gold trim, falls between the legs
    tab = poly(s, [(10, 15), (15, 15), (15, 33), (12.5, 31), (10, 33)])
    shade(s, tab, SKY[1:] + ['#1a2a50'], 0, 1, 2)
    for (x, y) in tab:
        if (x, y - 1) not in tab or (x - 1, y) not in tab or (x + 1, y) not in tab: s.p(x, y, GOLD[2])
    P(s, 12, 18, GOLD[0]); P(s, 13, 18, GOLD[1]); P(s, 12, 19, GOLD[1]); P(s, 13, 19, GOLD[2]); P(s, 12, 20, GOLD[2])
    R(s, 9, 24, 7, 1, LEATHER[2]); P(s, 12, 24, GOLD[0])
    # pauldrons
    for (cx, ramp) in ((8, PLATE), (17, PLATE)):
        p = E(s, cx, 15, 2.8, 2.2, PLATE[1]); shade(s, p, PLATE, 0, 1, 3)
        for (x, y) in p:
            if y == 17 + OY - 1: s.p(x, y, PLATE[3])
    # gorget
    R(s, 10, 13, 5, 2, PLATE[2]); R(s, 10, 13, 5, 1, PLATE[1])
    # head and hair
    face(s, SKIN)
    hair = E(s, 12.2, 7.4, 4.1, 3.4, HAIR[1], lambda x, y: y <= 7 + OY or x <= 11)
    for (x, y) in hair:
        if y <= 5 + OY and x <= 12: s.p(x, y, HAIR[0])
        elif x <= 10 and y >= 8 + OY: s.p(x, y, HAIR[2])
    for (x, y) in ((11, 3), (13, 3), (15, 4), (16, 6), (9, 4)): P(s, x, y, HAIR[1])
    P(s, 14, 7, HAIR[2]); P(s, 16, 7, HAIR[2]); P(s, 13, 7, HAIR[1])
    # heater shield on the back arm
    sh = poly(s, [(2, 15), (9, 15), (9, 23), (5.5, 28), (2, 23)])
    shade(s, sh, SKY, 0, 1, 2)
    for (x, y) in sh:
        if (x - 1, y) not in sh or (x + 1, y) not in sh or (x, y - 1) not in sh or (x, y + 1) not in sh: s.p(x, y, GOLD[2])
    for i in range(8): P(s, 3 + i * 5 // 8, 25 - i, GOLD[1])          # the guild's quill
    for (x, y) in ((7, 17), (8, 17), (6, 18), (7, 18), (5, 19)): P(s, x, y, GOLD[0])
    # front arm, gauntlet and sword
    if pose == 'atk':
        for (x, y) in ((17, 16), (18, 16), (18, 17), (19, 17), (19, 18), (20, 18), (20, 19)): P(s, x, y, PLATE[2])
        P(s, 18, 15, PLATE[1]); P(s, 21, 19, PLATE[3]); P(s, 21, 18, PLATE[2])
        hx, hy = 21, 17
        for i in range(1, 10): P(s, hx + i // 3, hy - i, PLATE[0] if i < 9 else PLATE[1]); P(s, hx + i // 3 + 1, hy - i, PLATE[3])
        P(s, hx - 1, hy, GOLD[1]); P(s, hx, hy, GOLD[0]); P(s, hx + 1, hy, GOLD[1]); P(s, hx + 2, hy, GOLD[2])
        P(s, hx, hy + 1, LEATHER[2]); P(s, hx, hy + 2, GOLD[1])
    else:
        shade(s, [(x, y + OY) for x in range(17, 20) for y in range(16, 24)], PLATE, 1, 2, 3)
        R(s, 17, 24, 3, 2, PLATE[3])
        for i in range(0, 13): P(s, 21, 13 + i, PLATE[0] if i else PLATE[1]); P(s, 22, 13 + i, PLATE[2])
        R(s, 19, 25, 5, 1, GOLD[1]); R(s, 21, 26, 1, 3, LEATHER[2]); P(s, 21, 29, GOLD[1])
    return s

# ------------------------------------------------------------------ ranger
def ranger2():
    s = S(HW, HH)
    # long cloak behind the body
    shade(s, poly(s, [(8, 14), (16, 14), (17, 35), (12, 37), (5, 34)]), CLOAKG, 1, 2, 3)
    # quiver, arrows above the shoulder
    for i in range(10): P(s, 6 - i // 4, 14 + i, LEATHER[2]); P(s, 7 - i // 4, 14 + i, LEATHER[1])
    for (x, y, c) in ((7, 12, '#e8e0cc'), (8, 11, '#e8e0cc'), (6, 12, CRIM[1]), (9, 12, CRIM[1]), (8, 13, WOOD[1]), (7, 13, WOOD[1])): P(s, x, y, c)
    # legs: dark trousers, tall boots with a turned-down cuff
    for x0 in (9, 13):
        shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(26, 33)], TROUS, 1, 2, 3)
        shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(33, 39)], LEATHER, 1, 2, 3)
        R(s, x0, 33, 3, 1, LEATHER[0]); R(s, x0, 38, 4, 1, LEATHER[3])
    # leather jerkin with a laced front, belt and pouch
    jer = poly(s, [(8, 14), (17, 14), (16, 25), (9, 25)])
    shade(s, jer, LEATHER, 0, 1, 2)
    for y in range(16, 24, 2): P(s, 13, y, LEATHER[3]); P(s, 12, y + 1, '#e2cfa0')
    L(s, 8, 15, 16, 24, LEATHER[3])                        # quiver strap
    R(s, 9, 24, 7, 2, LEATHER[3]); P(s, 12, 24, GOLD[1]); R(s, 14, 25, 2, 3, LEATHER[2]); P(s, 14, 25, LEATHER[0])
    # back arm (in the cloak) and front arm holding the bow
    shade(s, [(x, y + OY) for x in range(16, 19) for y in range(15, 22)], LEATHER, 1, 2, 3)
    P(s, 18, 22, SKIN[1]); P(s, 19, 22, SKIN[1])
    # head
    face(s, SKIN2, hx=0)
    # hood: peaked at the back, framing the face, falling into a cowl over the shoulders
    hood = poly(s, [(7.5, 4), (11, 2.5), (14.5, 3.2), (17, 6), (17.2, 9), (15.6, 7.0), (13, 6.4), (11.5, 8.5), (11.4, 12.5), (13, 14), (17.5, 14), (18, 16), (7, 16), (7, 10)])
    shade(s, hood, CLOAKG, 0, 1, 2)
    for (x, y) in ((8, 3), (7, 3), (6, 4)): P(s, x, y, CLOAKG[1])          # the peak trailing back
    for (x, y) in ((13, 7), (14, 7), (15, 7), (12, 8), (12, 9), (12, 10), (16, 8)): P(s, x, y, CLOAKG[3])  # inner shadow of the hood
    P(s, 13, 8, SKIN2[2]); P(s, 14, 8, SKIN2[2])
    # longbow: tall stave bowed toward the viewer, straight string
    for y in range(4, 39):
        t = (y - 21.5) / 17.5
        x = 22 + round(1.6 * (1 - t * t))
        P(s, x, y, WOOD[1] if abs(t) < .85 else WOOD[2]); P(s, x + 1, y, WOOD[2]) if abs(t) < .5 else None
    for y in range(5, 38): P(s, 21, y, '#d8d0bc') if y not in (21, 22) else None
    R(s, 21, 20, 3, 3, LEATHER[2]); P(s, 20, 21, SKIN2[1])
    return s

# ------------------------------------------------------------------ cleric
def cleric2():
    s = S(HW, HH)
    # long hair down the back
    shade(s, poly(s, [(8.5, 7), (11, 6), (11, 19), (8, 18)]), BLOND, 1, 2, 3)
    # robe: fitted to the waist, flaring to the hem, with folds
    robe = poly(s, [(8, 14), (17, 14), (16, 23), (19.5, 39), (5.5, 39), (9, 23)])
    shade(s, robe, ROBE_W, 0, 1, 2)
    for fx in (8, 11, 14, 17):
        for y in range(27, 39):
            x = fx + (y - 27) // 6 * (1 if fx > 12 else -1)
            if (x, y + OY) in robe: P(s, x, y, ROBE_W[2])
    for x in range(5, 20):
        if (x, 38 + OY) in robe: P(s, x, 38, GOLD[2])
    # stole: two crimson strips with gold edges hanging from the shoulders
    for (x0, x1) in ((10, 11), (14, 15)):
        for y in range(15, 34):
            P(s, x0, y, CRIM[1]); P(s, x1, y, CRIM[2])
        P(s, x0, 33, GOLD[1]); P(s, x1, 33, GOLD[1]); P(s, x0, 34, GOLD[2]); P(s, x1, 34, GOLD[2])
    P(s, 10, 20, GOLD[0]); P(s, 15, 20, GOLD[0])
    # gold cord belt with a knot
    R(s, 9, 23, 8, 1, GOLD[1]); P(s, 13, 24, GOLD[1]); P(s, 13, 25, GOLD[2]); P(s, 12, 26, GOLD[2]); P(s, 14, 27, GOLD[2])
    # sky-blue capelet over the shoulders
    cap = poly(s, [(7, 14), (18, 14), (18.5, 17), (15, 18.5), (12.5, 17.5), (10, 18.5), (6.5, 17)])
    shade(s, cap, SKY, 0, 1, 2)
    for x in range(7, 19): P(s, x, 17, GOLD[2]) if (x, 17 + OY) in cap and (x, 18 + OY) not in cap else None
    # shoes peeking out
    R(s, 9, 39, 3, 1, LEATHER[2]); R(s, 13, 39, 3, 1, LEATHER[2])
    # bell sleeve of the front arm, holding a sceptre
    sl = poly(s, [(16, 15), (19, 16), (21, 23), (17, 23)])
    shade(s, sl, ROBE_W, 0, 1, 2)
    R(s, 17, 23, 4, 1, GOLD[2]); P(s, 19, 24, SKIN[1]); P(s, 20, 24, SKIN[1])
    for y in range(7, 40): P(s, 20, y, GOLD[2] if y > 10 else GOLD[1])
    sun = E(s, 20, 5.5, 2.6, 2.6, GOLD[1])
    for (x, y) in sun: s.no.add((x, y))
    P(s, 19, 10, GOLD[0]); P(s, 20, 11, GOLD[0]); P(s, 21, 11, GOLD[2])
    P(s, 20, 5, '#fffbe0'); P(s, 19, 5, '#fff4b0')
    for (x, y) in ((20, 1), (17, 5), (23, 5), (18, 3), (22, 3)): P(s, x, y, GOLD[0])
    # head with circlet
    face(s, SKIN)
    hair = E(s, 12.2, 7.6, 4.0, 3.3, BLOND[1], lambda x, y: y <= 7 + OY or x <= 11)
    for (x, y) in hair:
        if y <= 5 + OY and x <= 12: s.p(x, y, BLOND[0])
        elif x <= 10: s.p(x, y, BLOND[2])
    for x in range(9, 17): P(s, x, 6, GOLD[1])
    P(s, 14, 6, '#7ac8ff'); P(s, 13, 6, GOLD[0])
    P(s, 16, 7, BLOND[1]); P(s, 15, 7, BLOND[2])
    return s

# ------------------------------------------------------------------ mage
def mage2():
    s = S(HW, HH)
    robe = poly(s, [(8, 14), (17, 14), (16, 23), (18.5, 39), (6.5, 39), (9, 23)])
    shade(s, robe, PURP2, 0, 1, 2)
    for fx in (9, 12, 15):
        for y in range(26, 39): P(s, fx + (y - 26) // 7 * (1 if fx > 12 else -1), y, PURP2[2])
    for x in range(6, 19):
        if (x, 38 + OY) in robe: P(s, x, 38, GOLD[2])
    # sash and a book on the hip
    R(s, 9, 23, 8, 2, GOLD[2]); R(s, 9, 23, 8, 1, GOLD[1])
    R(s, 7, 24, 3, 4, CRIM[2]); R(s, 7, 24, 3, 1, CRIM[1]); P(s, 8, 26, GOLD[1])
    # trim down the front
    for y in range(15, 39): P(s, 13, y, GOLD[2])
    R(s, 9, 39, 3, 1, LEATHER[3]); R(s, 13, 39, 3, 1, LEATHER[3])
    # sleeve, staff with an ember orb
    sl = poly(s, [(16, 15), (19, 16), (21, 23), (17, 23)])
    shade(s, sl, PURP2, 0, 1, 2)
    R(s, 17, 23, 4, 1, GOLD[2]); P(s, 19, 24, SKIN[1]); P(s, 20, 24, SKIN[1])
    for y in range(6, 40): P(s, 21, y, WOOD[1]); P(s, 22, y, WOOD[2]) if y > 8 else None
    for (x, y) in ((19, 4), (23, 4), (20, 2), (22, 2)): P(s, x, y, GOLD[2])
    orb = E(s, 21.5, 3.4, 2.4, 2.4, FIRE[2])
    for (x, y) in orb: s.no.add((x, y))
    P(s, 21, 3, FIRE[0]); P(s, 20, 3, FIRE[1]); P(s, 22, 4, FIRE[3])
    # head, long beard
    face(s, SKIN)
    bd = poly(s, [(11.5, 11), (16.5, 10.5), (15.5, 16), (13.5, 21), (12, 16)])
    shade(s, bd, ROBE_W, 0, 1, 2)
    P(s, 15, 10, ROBE_W[1]); P(s, 13, 10, ROBE_W[1])
    # hat: wide brim, tall cone bending back
    brim = E(s, 12.5, 6.3, 7.0, 1.7, PURP2[2])
    for (x, y) in brim:
        if y < 6 + OY: s.p(x, y, PURP2[1])
    cone = poly(s, [(8.5, 6), (16, 6), (14, 1), (11, -3), (6.5, -5.5), (9, -2), (10, 1.5)])
    shade(s, cone, PURP2, 0, 1, 2)
    R(s, 9, 5, 7, 1, GOLD[1]); P(s, 13, 5, GOLD[0])
    P(s, 12, 1, GOLD[0]); P(s, 10, -1, GOLD[1])
    return s

# ------------------------------------------------------------------ skeletons
def skel2(kind='sword'):
    s = S(HW, HH)
    B = BONE
    # legs: femur, knee, shin, foot
    for (x0, dx) in ((10, -1), (14, 1)):
        L(s, x0, 26, x0 + dx, 31, B[1]); L(s, x0 + dx, 32, x0 + dx, 37, B[2])
        P(s, x0 + dx, 31, B[0]); R(s, x0 + dx, 38, 2 if dx > 0 else 2, 1, B[2])
    # tattered loincloth
    shade(s, poly(s, [(9, 24), (16, 24), (16.5, 29), (14, 28), (12.5, 30), (10.5, 28), (8.5, 29)]), ['#8a6a4a', '#6a4e34', '#4a3422', '#2e2014'], 0, 1, 2)
    # pelvis and spine
    R(s, 9, 23, 7, 2, B[2]); R(s, 10, 23, 5, 1, B[1])
    for y in range(13, 23): P(s, 12, y, B[1])
    # ribs
    for i, y in enumerate((15, 17, 19, 21)):
        w = 4 - (i == 3)
        for x in range(12 - w, 13 + w):
            if x != 12: P(s, x, y, B[1] if x < 12 else B[2])
        P(s, 12 - w, y + 1, B[2]); P(s, 12 + w, y + 1, B[3])
    R(s, 8, 14, 9, 1, B[1])                                           # collarbones
    # skull
    sk = E(s, 12.5, 8.6, 3.6, 3.9, B[1]); shade(s, sk, B, 0, 1, 2)
    R(s, 11, 12, 4, 2, B[2]); P(s, 12, 13, OUT); P(s, 14, 13, OUT)
    glow = '#ff6a4a' if kind != 'elite' else '#7ad8ff'
    R(s, 12, 8, 2, 2, EYE); R(s, 15, 8, 1, 2, EYE)
    P(s, 12, 8, glow); P(s, 15, 8, glow); s.no.update({(12, 8 + OY), (15, 8 + OY)})
    P(s, 15, 11, EYE)
    # arms
    L(s, 9, 15, 7, 22, B[2]); P(s, 7, 23, B[1])
    if kind == 'archer':
        L(s, 16, 15, 19, 19, B[1])
        for y in range(9, 32):
            t = (y - 20.5) / 11.5; x = 21 + round(1.4 * (1 - t * t)); P(s, x, y, WOOD[2])
        for y in range(10, 31): P(s, 20, y, '#d8d0bc') if y not in (19, 20) else None
    else:
        L(s, 16, 15, 19, 19, B[1]); P(s, 20, 19, B[0])
        rb = ['#e8dcc4', '#b8a684', '#8a7658', '#5a4a36']
        for i in range(1, 9): P(s, 20 + i // 3, 19 - i, rb[1] if i < 8 else rb[0]); P(s, 21 + i // 3, 19 - i, rb[3])
        P(s, 19, 19, LEATHER[2]); P(s, 21, 19, LEATHER[2])
    if kind == 'elite':
        hm = E(s, 12.5, 6.6, 4.4, 3.2, PLATE[2], lambda x, y: y <= 7 + OY)
        shade(s, hm, PLATE, 1, 2, 3)
        R(s, 8, 7, 10, 1, PLATE[3]); P(s, 12, 2, CRIM[1]); P(s, 11, 2, CRIM[1]); P(s, 13, 3, CRIM[2]); P(s, 10, 3, CRIM[2])
        sh = poly(s, [(3, 15), (9, 15), (9, 23), (6, 27), (3, 23)])
        shade(s, sh, ['#9aa3b0', '#6f7a8c', '#4c525e', '#30343e'], 0, 1, 2)
        P(s, 6, 19, '#7ad8ff'); s.no.add((6, 19 + OY))
    return s

AX, AY = 13, 46
reg('knight', knight2('atk'), AX, AY); reg('knight_idle', knight2('idle'), AX, AY)
reg('ranger', ranger2(), AX, AY); reg('cleric', cleric2(), AX, AY); reg('mage', mage2(), AX, AY)
reg('skel', skel2('sword'), AX, AY); reg('skel_archer', skel2('archer'), AX, AY); reg('skel_elite', skel2('elite'), AX, AY)
