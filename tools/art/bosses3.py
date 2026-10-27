# Boss sprites in the v3 cartoon style: the Gravecaller (floor 1), the Ashen Sentinel (floor 2), the Bone Warden (floor 3).
# Same helpers as the heroes (template y offset by OY). Each boss reads at a glance: silhouette first, then glow colour.
GRV = ['#6a4690', '#4a2e6c', '#30194a', '#1c0c2e']
ASH = ['#9a949e', '#6c6774', '#4a4652', '#2e2c36']
EMB = '#ff8a3a'

def gravecaller():
    s = S(30, 44)
    # staff behind the right hand
    L(s, 24, -1, 25, 34, WOOD[3]); L(s, 25, -1, 26, 34, WOOD[2])
    sk = E(s, 25.2, -2.5, 2.4, 2.2, BONE[1]); shade(s, sk, BONE, 0, 1, 2); P(s, 24, -2, '#2a1830'); P(s, 26, -2, '#2a1830')
    # robe, wide at the hem, ragged edge
    robe = poly(s, [(10, 11), (20, 11), (22, 20), (24, 34), (21, 33), (19, 35), (16, 33), (13, 35), (10, 33), (7, 34), (8, 20)])
    shade(s, robe, GRV, 0, 1, 2)
    for x in range(9, 23, 3): P(s, x, 33, GRV[3])
    # rope belt and a hanging charm
    for x in range(9, 22): P(s, x, 20, '#b89a5a' if x % 2 else '#8a7040')
    L(s, 12, 21, 12, 25, '#8a7040'); P(s, 12, 26, BONE[0])
    # bony hands: one on the staff, one cupping a purple light
    R(s, 22, 17, 3, 2, BONE[1]); P(s, 22, 17, BONE[0])
    R(s, 6, 19, 3, 2, BONE[1])
    orb = E(s, 6.5, 17.5, 2.2, 2.2, '#c08aff'); P(s, 6, 17, '#ffffff')
    s.no.update({(x, y) for (x, y) in orb})
    # hood with a skull in its shadow
    hood = E(s, 15, 6, 6.2, 6.4, GRV[1]); shade(s, hood, GRV, 0, 1, 2)
    P(s, 15, -1, GRV[0]); P(s, 14, -1, GRV[0])
    E(s, 15.4, 8, 4.1, 4.2, '#0e0816')
    face = E(s, 15.4, 8.6, 2.8, 3.0, BONE[2]); shade(s, face, BONE, 0, 1, 2)
    for ex in (14, 17): P(s, ex, 8, '#e0b0ff'); s.no.add((ex, 8 + OY))
    R(s, 14, 11, 4, 1, '#2a1830')
    # flame on the staff skull
    for (x, y, c) in ((25, -5, '#c08aff'), (25, -6, '#e8c8ff'), (24, -4, '#9a5ae0'), (26, -4, '#9a5ae0')):
        P(s, x, y, c); s.no.add((x, y + OY))
    return s

def sentinel():
    s = S(34, 44)
    # legs
    for x0 in (12, 19):
        R(s, x0, 26, 4, 8, ASH[2]); R(s, x0, 26, 1, 8, ASH[1]); R(s, x0 - 1, 33, 6, 2, ASH[3])
    # great maul in the right hand
    L(s, 27, 12, 31, 31, WOOD[3]); L(s, 28, 12, 32, 31, WOOD[2])
    head = [(x, y) for x in range(28, 35) for y in range(29 + OY, 35 + OY)]
    for (x, y) in head: s.p(x, y, ASH[2] if x > 29 else ASH[1])
    for x in range(28, 35): s.p(x, 29 + OY, ASH[0])
    # chest plate with ember cracks
    chest = poly(s, [(9, 12), (25, 12), (24, 27), (10, 27)]); shade(s, chest, ASH, 0, 1, 2)
    for (a, b, c, d) in ((14, 15, 17, 19), (17, 19, 15, 23), (20, 16, 21, 21)):
        L(s, a, b, c, d, EMB)
    for x in range(10, 25):
        for y in range(12, 28):
            if s.get(x, y + OY) == EMB: s.no.add((x, y + OY))
    R(s, 10, 22, 14, 2, ASH[3]); R(s, 10, 22, 14, 1, '#6a4a2a')
    # pauldrons
    for cx in (8.5, 25.5):
        p = E(s, cx, 13, 4.2, 3.2, ASH[1]); shade(s, p, ASH, 0, 1, 2)
    # tower shield on the left arm
    sh = poly(s, [(0, 12), (9, 12), (9, 30), (4.5, 34), (0, 30)]); shade(s, sh, ASH, 0, 1, 2)
    for y in range(13, 31): P(s, 4, y, ASH[3])
    E(s, 4.5, 20, 1.6, 1.6, EMB); s.no.update({(4, 20 + OY), (5, 20 + OY), (4, 19 + OY), (5, 21 + OY)})
    # horned helm with a burning slit
    hm = E(s, 17, 6, 5.6, 5.4, ASH[1]); shade(s, hm, ASH, 0, 1, 2)
    R(s, 13, 7, 9, 2, '#140c08'); R(s, 14, 7, 7, 1, EMB)
    for x in range(14, 21): s.no.add((x, 7 + OY))
    L(s, 12, 3, 9, -3, BONE[1]); L(s, 22, 3, 25, -3, BONE[1]); P(s, 9, -4, BONE[0]); P(s, 25, -4, BONE[0])
    return s

def warden():
    s = S(30, 44)
    # tattered royal cape behind
    cape = poly(s, [(8, 11), (22, 11), (25, 33), (22, 31), (19, 34), (15, 31), (11, 34), (8, 31), (5, 33)])
    shade(s, cape, CRIM, 1, 2, 3)
    # legs and pelvis
    for (x0, dx) in ((12, -1), (17, 1)):
        L(s, x0, 22, x0 + dx, 27, BONE[1]); L(s, x0 + dx, 28, x0 + dx, 33, BONE[2]); R(s, x0 + dx - 1, 34, 3, 1, BONE[2])
    R(s, 11, 20, 8, 2, BONE[2])
    # ribcage
    for y in range(10, 20): P(s, 15, y, BONE[1])
    for i, y in enumerate((11, 13, 15, 17)):
        w = 5 - (i == 3)
        for x in range(15 - w, 16 + w):
            if x != 15: P(s, x, y, BONE[1] if x < 15 else BONE[2])
        P(s, 15 - w, y + 1, BONE[2]); P(s, 15 + w, y + 1, BONE[3])
    R(s, 9, 10, 13, 1, BONE[1])
    # greatsword held point-down in front
    L(s, 23, 6, 23, 32, '#c8d4e4'); L(s, 24, 6, 24, 32, '#8a96a8'); R(s, 20, 10, 8, 2, GOLD[2]); R(s, 22, 6, 3, 4, '#6a4a2a'); P(s, 23, 33, '#e8f0ff')
    L(s, 19, 12, 22, 12, BONE[1]); L(s, 10, 12, 7, 18, BONE[2]); P(s, 7, 19, BONE[1])
    # skull with a bone crown and cold blue eyes
    sk = E(s, 15, 5.5, 4.8, 5, BONE[1]); shade(s, sk, BONE, 0, 1, 2)
    R(s, 13, 9, 5, 2, BONE[2]); P(s, 14, 10, OUT); P(s, 16, 10, OUT)
    R(s, 12, 5, 2, 2, EYE); R(s, 16, 5, 2, 2, EYE)
    for (x, y) in ((13, 5), (17, 5)): P(s, x, y, '#8ad8ff'); s.no.add((x, y + OY))
    for i, x in enumerate(range(11, 20, 2)):
        h = 3 if i % 2 == 0 else 2
        L(s, x, 1, x, 1 - h, GOLD[1]); P(s, x, 1 - h, GOLD[0])
    R(s, 11, 1, 9, 1, GOLD[2])
    return s

reg('gravecaller', gravecaller(), 15, 34 + OY)
reg('sentinel', sentinel(), 17, 34 + OY)
reg('warden', warden(), 15, 34 + OY)
