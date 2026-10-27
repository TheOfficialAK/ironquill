# Heroes v3: cartoon proportions (about 1:2.5 head to body) keeping v2's costume detail.
# Canvas 26x40, feet at (13, 34). Template y is offset by OY (=6) to leave room for hats.
H3 = 40

def face3(s, skin, hx=0, eyes=True):
    pts = E(s, 12.8 + hx, 7.6, 4.7, 5.0, skin[1])
    for (x, y) in pts:
        if x >= 16 + hx or y >= 11 + OY: s.p(x, y, skin[2])
    P(s, 9 + hx, 8, skin[2]); P(s, 9 + hx, 9, skin[2])                       # ear
    if eyes:
        for ex in (13, 16):
            P(s, ex + hx, 7, EYE); P(s, ex + hx, 8, EYE); P(s, ex + hx, 9, EYE)
            P(s, ex + hx, 7, '#5a3a2a'); P(s, ex + hx, 8, '#ffffff') if False else None
        P(s, 13 + hx, 7, '#ffffff'); P(s, 16 + hx, 7, '#ffffff')              # catch-lights
        P(s, 12 + hx, 10, BLUSH); P(s, 17 + hx, 10, BLUSH)
        P(s, 15 + hx, 11, '#a8503a')
    P(s, 11 + hx, 5, skin[0]); P(s, 12 + hx, 4, skin[0])
    return pts

def knight3(pose='atk'):
    s = S(HW, H3)
    shade(s, poly(s, [(8, 12), (16, 12), (17.5, 28), (11, 29), (5.5, 28)]), CRIM, 1, 2, 3)
    st = 1 if pose == 'atk' else 0
    for x0 in (9 - st, 13 + st):
        shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(20, 26)], PLATE, 1, 2, 3)
        R(s, x0, 23, 3, 1, PLATE[0])
        R(s, x0, 26, 4, 2, PLATE[3]); R(s, x0, 26, 3, 1, PLATE[2])
    shade(s, poly(s, [(8.5, 18), (16.5, 18), (17, 21), (8, 21)]), PLATE, 1, 2, 3)
    shade(s, poly(s, [(7.5, 12), (17.5, 12), (16.5, 19), (8.5, 19)]), PLATE, 0, 1, 3)
    tab = poly(s, [(10, 13), (15, 13), (15, 24), (12.5, 22.5), (10, 24)])
    shade(s, tab, SKY[1:] + ['#1a2a50'], 0, 1, 2)
    for (x, y) in tab:
        if (x, y - 1) not in tab or (x - 1, y) not in tab or (x + 1, y) not in tab: s.p(x, y, GOLD[2])
    P(s, 12, 15, GOLD[0]); P(s, 13, 15, GOLD[1]); P(s, 12, 16, GOLD[1]); P(s, 13, 16, GOLD[2])
    R(s, 9, 18, 7, 1, LEATHER[2]); P(s, 12, 18, GOLD[0])
    for cx in (8, 17):
        p = E(s, cx, 13, 2.7, 2.0, PLATE[1]); shade(s, p, PLATE, 0, 1, 3)
    face3(s, SKIN)
    hair = E(s, 12.6, 5.6, 5.0, 3.6, HAIR[1], lambda x, y: y <= 5 + OY or x <= 10)
    for (x, y) in hair:
        if y <= 3 + OY and x <= 13: s.p(x, y, HAIR[0])
        elif x <= 9: s.p(x, y, HAIR[2])
    for (x, y) in ((10, 1), (11, 0), (13, 1), (15, 1), (16, 2), (17, 4), (8, 2)): P(s, x, y, HAIR[1])
    P(s, 11, 1, HAIR[0]); P(s, 14, 2, HAIR[0])
    for (x, y) in ((14, 5), (16, 5), (17, 6)): P(s, x, y, HAIR[2])
    sh = poly(s, [(2, 13), (8.5, 13), (8.5, 19), (5.2, 23), (2, 19)])
    shade(s, sh, SKY, 0, 1, 2)
    for (x, y) in sh:
        if (x - 1, y) not in sh or (x + 1, y) not in sh or (x, y - 1) not in sh or (x, y + 1) not in sh: s.p(x, y, GOLD[2])
    for i in range(6): P(s, 3 + i * 4 // 6, 20 - i, GOLD[1])
    for (x, y) in ((6, 15), (7, 15), (6, 16), (5, 16)): P(s, x, y, GOLD[0])
    if pose == 'atk':
        for (x, y) in ((18, 14), (19, 14), (19, 15), (20, 15)): P(s, x, y, PLATE[2])
        P(s, 18, 13, PLATE[1]); P(s, 21, 15, PLATE[3])
        hx, hy = 21, 14
        for i in range(1, 9): P(s, hx + i // 3, hy - i, PLATE[0] if i < 8 else PLATE[1]); P(s, hx + i // 3 + 1, hy - i, PLATE[3])
        P(s, hx - 1, hy, GOLD[1]); P(s, hx, hy, GOLD[0]); P(s, hx + 1, hy, GOLD[1]); P(s, hx + 2, hy, GOLD[2])
        P(s, hx, hy + 1, LEATHER[2]); P(s, hx, hy + 2, GOLD[1])
    else:
        shade(s, [(x, y + OY) for x in range(17, 20) for y in range(13, 19)], PLATE, 1, 2, 3)
        R(s, 17, 19, 3, 1, PLATE[3])
        for i in range(0, 11): P(s, 21, 9 + i, PLATE[0] if i else PLATE[1]); P(s, 22, 9 + i, PLATE[2])
        R(s, 19, 20, 5, 1, GOLD[1]); R(s, 21, 21, 1, 2, LEATHER[2]); P(s, 21, 23, GOLD[1])
    return s

def ranger3():
    s = S(HW, H3)
    shade(s, poly(s, [(8, 12), (16, 12), (17, 26), (12, 28), (5, 26)]), CLOAKG, 1, 2, 3)
    for i in range(8): P(s, 6 - i // 4, 12 + i, LEATHER[2]); P(s, 7 - i // 4, 12 + i, LEATHER[1])
    for (x, y, c) in ((7, 10, '#e8e0cc'), (8, 9, '#e8e0cc'), (6, 10, CRIM[1]), (9, 10, CRIM[1]), (7, 11, WOOD[1]), (8, 11, WOOD[1])): P(s, x, y, c)
    for x0 in (9, 13):
        shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(19, 23)], TROUS, 1, 2, 3)
        shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(23, 28)], LEATHER, 1, 2, 3)
        R(s, x0, 23, 3, 1, LEATHER[0]); R(s, x0, 27, 4, 1, LEATHER[3])
    jer = poly(s, [(8, 12), (17, 12), (16, 19.5), (9, 19.5)])
    shade(s, jer, LEATHER, 0, 1, 2)
    for y in range(14, 18, 2): P(s, 13, y, LEATHER[3]); P(s, 12, y + 1, '#e2cfa0')
    L(s, 8, 13, 16, 18, LEATHER[3])
    R(s, 9, 18, 7, 2, LEATHER[3]); P(s, 12, 18, GOLD[1]); R(s, 14, 19, 2, 2, LEATHER[2]); P(s, 14, 19, LEATHER[0])
    shade(s, [(x, y + OY) for x in range(16, 19) for y in range(13, 18)], LEATHER, 1, 2, 3)
    P(s, 18, 18, SKIN2[1]); P(s, 19, 18, SKIN2[1])
    face3(s, SKIN2)
    hood = poly(s, [(7, 3), (10.5, 0.6), (14.8, 1.2), (18, 4.2), (18.2, 7.5), (16.4, 5.4), (13.4, 4.6), (11.6, 6.6), (11.4, 10.6), (13.2, 12), (18.2, 12), (18.6, 14), (6.6, 14), (6.4, 8.5)])
    shade(s, hood, CLOAKG, 0, 1, 2)
    for (x, y) in ((6, 2), (5, 3), (7, 2)): P(s, x, y, CLOAKG[1])
    for (x, y) in ((13, 5), (14, 5), (15, 5), (16, 6), (12, 7), (12, 8), (12, 9)): P(s, x, y, CLOAKG[3])
    for y in range(1, 30):
        t = (y - 15) / 14
        x = 22 + round(1.5 * (1 - t * t))
        P(s, x, y, WOOD[1] if abs(t) < .85 else WOOD[2]); P(s, x + 1, y, WOOD[2]) if abs(t) < .5 else None
    for y in range(2, 29): P(s, 21, y, '#d8d0bc') if y not in (15, 16) else None
    R(s, 21, 14, 3, 3, LEATHER[2]); P(s, 20, 15, SKIN2[1])
    return s

def cleric3():
    s = S(HW, H3)
    shade(s, poly(s, [(7.5, 5), (10.5, 4), (10.5, 16), (7.5, 15)]), BLOND, 1, 2, 3)
    robe = poly(s, [(8, 12), (17, 12), (16, 18), (19, 28), (6, 28), (9, 18)])
    shade(s, robe, ROBE_W, 0, 1, 2)
    for fx in (8, 11, 14, 17):
        for y in range(21, 28):
            x = fx + (y - 21) // 4 * (1 if fx > 12 else -1)
            if (x, y + OY) in robe: P(s, x, y, ROBE_W[2])
    for x in range(5, 20):
        if (x, 27 + OY) in robe: P(s, x, 27, GOLD[2])
    for (x0, x1) in ((10, 11), (14, 15)):
        for y in range(13, 25): P(s, x0, y, CRIM[1]); P(s, x1, y, CRIM[2])
        P(s, x0, 24, GOLD[1]); P(s, x1, 24, GOLD[1])
    R(s, 9, 18, 8, 1, GOLD[1]); P(s, 13, 19, GOLD[1]); P(s, 12, 20, GOLD[2]); P(s, 14, 21, GOLD[2])
    cap = poly(s, [(7, 12), (18, 12), (18.5, 15), (15, 16.2), (12.5, 15.4), (10, 16.2), (6.5, 15)])
    shade(s, cap, SKY, 0, 1, 2)
    R(s, 9, 28, 3, 1, LEATHER[2]); R(s, 13, 28, 3, 1, LEATHER[2])
    sl = poly(s, [(16, 13), (19, 14), (20.5, 19), (17, 19)])
    shade(s, sl, ROBE_W, 0, 1, 2)
    R(s, 17, 19, 4, 1, GOLD[2]); P(s, 19, 20, SKIN[1]); P(s, 20, 20, SKIN[1])
    for y in range(5, 29): P(s, 20, y, GOLD[2] if y > 7 else GOLD[1])
    sun = E(s, 20, 3.0, 2.4, 2.4, GOLD[1])
    for (x, y) in sun: s.no.add((x, y))
    P(s, 20, 3, '#fffbe0'); P(s, 19, 3, '#fff4b0')
    for (x, y) in ((20, -1), (17, 3), (23, 3)): P(s, x, y, GOLD[0])
    face3(s, SKIN)
    hair = E(s, 12.6, 5.8, 5.0, 3.6, BLOND[1], lambda x, y: y <= 5 + OY or x <= 10)
    for (x, y) in hair:
        if y <= 3 + OY and x <= 13: s.p(x, y, BLOND[0])
        elif x <= 9: s.p(x, y, BLOND[2])
    for x in range(8, 18): P(s, x, 4, GOLD[1])
    P(s, 14, 4, '#7ac8ff'); P(s, 13, 4, GOLD[0])
    P(s, 17, 5, BLOND[1]); P(s, 16, 5, BLOND[2])
    bun = E(s, 9.5, 1.6, 2.4, 1.9, BLOND[2]); P(s, 9, 1, BLOND[1])
    return s

def mage3():
    s = S(HW, H3)
    robe = poly(s, [(8, 12), (17, 12), (16, 18), (18.5, 28), (6.5, 28), (9, 18)])
    shade(s, robe, PURP2, 0, 1, 2)
    for fx in (9, 12, 15):
        for y in range(20, 28): P(s, fx + (y - 20) // 5 * (1 if fx > 12 else -1), y, PURP2[2])
    for x in range(6, 19):
        if (x, 27 + OY) in robe: P(s, x, 27, GOLD[2])
    R(s, 9, 18, 8, 2, GOLD[2]); R(s, 9, 18, 8, 1, GOLD[1])
    R(s, 7, 19, 3, 3, CRIM[2]); R(s, 7, 19, 3, 1, CRIM[1]); P(s, 8, 20, GOLD[1])
    for y in range(13, 28): P(s, 13, y, GOLD[2])
    R(s, 9, 28, 3, 1, LEATHER[3]); R(s, 13, 28, 3, 1, LEATHER[3])
    sl = poly(s, [(16, 13), (19, 14), (20.5, 19), (17, 19)])
    shade(s, sl, PURP2, 0, 1, 2)
    R(s, 17, 19, 4, 1, GOLD[2]); P(s, 19, 20, SKIN[1]); P(s, 20, 20, SKIN[1])
    for y in range(4, 29): P(s, 21, y, WOOD[1]); P(s, 22, y, WOOD[2]) if y > 6 else None
    for (x, y) in ((19, 2), (23, 2), (20, 0), (22, 0)): P(s, x, y, GOLD[2])
    orb = E(s, 21.5, 1.4, 2.3, 2.3, FIRE[2])
    for (x, y) in orb: s.no.add((x, y))
    P(s, 21, 1, FIRE[0]); P(s, 20, 1, FIRE[1]); P(s, 22, 2, FIRE[3])
    face3(s, SKIN)
    bd = poly(s, [(11.5, 10), (17.5, 9.5), (16.5, 14), (14.5, 18.5), (12.5, 14)])
    shade(s, bd, ROBE_W, 0, 1, 2)
    P(s, 15, 10, ROBE_W[1])
    brim = E(s, 12.8, 3.6, 7.6, 1.8, PURP2[2])
    for (x, y) in brim:
        if y < 3 + OY: s.p(x, y, PURP2[1])
    cone = poly(s, [(8.5, 3.2), (16.8, 3.2), (14.8, -1.2), (11.5, -4.5), (6.5, -5.8), (9, -2.4), (10, 0.2)])
    shade(s, cone, PURP2, 0, 1, 2)
    R(s, 9, 2, 8, 1, GOLD[1]); P(s, 13, 2, GOLD[0]); P(s, 12, -1, GOLD[0])
    return s

def skel3(kind='sword'):
    s = S(HW, H3)
    B = BONE
    for (x0, dx) in ((10, -1), (14, 1)):
        L(s, x0, 20, x0 + dx, 23, B[1]); L(s, x0 + dx, 24, x0 + dx, 27, B[2])
        P(s, x0 + dx, 23, B[0]); R(s, x0 + dx, 28, 2, 1, B[2])
    shade(s, poly(s, [(9, 18), (16, 18), (16.5, 22), (14, 21), (12.5, 23), (10.5, 21), (8.5, 22)]), ['#8a6a4a', '#6a4e34', '#4a3422', '#2e2014'], 0, 1, 2)
    R(s, 9, 17, 7, 2, B[2]); R(s, 10, 17, 5, 1, B[1])
    for y in range(11, 17): P(s, 12, y, B[1])
    for i, y in enumerate((12, 14, 16)):
        w = 4 - (i == 2)
        for x in range(12 - w, 13 + w):
            if x != 12: P(s, x, y, B[1] if x < 12 else B[2])
        P(s, 12 - w, y + 1, B[2]); P(s, 12 + w, y + 1, B[3])
    R(s, 8, 11, 9, 1, B[1])
    sk = E(s, 12.8, 6.6, 4.6, 4.8, B[1]); shade(s, sk, B, 0, 1, 2)
    R(s, 11, 10, 5, 2, B[2]); P(s, 12, 11, OUT); P(s, 14, 11, OUT)
    glow = '#ff6a4a' if kind != 'elite' else '#7ad8ff'
    R(s, 11, 6, 3, 3, EYE); R(s, 15, 6, 2, 3, EYE)
    P(s, 12, 7, glow); P(s, 15, 7, glow); s.no.update({(12, 7 + OY), (15, 7 + OY)})
    P(s, 14, 9, EYE)
    L(s, 9, 12, 7, 18, B[2]); P(s, 7, 19, B[1])
    if kind == 'archer':
        L(s, 16, 12, 19, 15, B[1])
        for y in range(5, 26):
            t = (y - 15.5) / 10.5; x = 21 + round(1.3 * (1 - t * t)); P(s, x, y, WOOD[2])
        for y in range(6, 25): P(s, 20, y, '#d8d0bc') if y not in (14, 15) else None
    else:
        L(s, 16, 12, 19, 15, B[1]); P(s, 20, 15, B[0])
        rb = ['#e8dcc4', '#b8a684', '#8a7658', '#5a4a36']
        for i in range(1, 8): P(s, 20 + i // 3, 15 - i, rb[1] if i < 7 else rb[0]); P(s, 21 + i // 3, 15 - i, rb[3])
        P(s, 19, 15, LEATHER[2]); P(s, 21, 15, LEATHER[2])
    if kind == 'elite':
        hm = E(s, 12.8, 4.6, 5.2, 3.6, PLATE[2], lambda x, y: y <= 5 + OY)
        shade(s, hm, PLATE, 1, 2, 3)
        R(s, 7, 5, 12, 1, PLATE[3]); P(s, 12, 0, CRIM[1]); P(s, 13, 0, CRIM[1]); P(s, 14, 1, CRIM[2]); P(s, 11, 1, CRIM[2])
        sh = poly(s, [(2, 12), (8, 12), (8, 18), (5, 22), (2, 18)])
        shade(s, sh, ['#9aa3b0', '#6f7a8c', '#4c525e', '#30343e'], 0, 1, 2)
        P(s, 5, 15, '#7ad8ff'); s.no.add((5, 15 + OY))
    return s

AX3, AY3 = 13, 34
reg('knight', knight3('atk'), AX3, AY3); reg('knight_idle', knight3('idle'), AX3, AY3)
reg('ranger', ranger3(), AX3, AY3); reg('cleric', cleric3(), AX3, AY3); reg('mage', mage3(), AX3, AY3)
reg('skel', skel3('sword'), AX3, AY3); reg('skel_archer', skel3('archer'), AX3, AY3); reg('skel_elite', skel3('elite'), AX3, AY3)
