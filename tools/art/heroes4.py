# Heroes v4: the v3 cartoon heroes split into layers so their gear shows on the map.
# Every layer is a 26x40 canvas anchored at (13, 34) like the heroes, so layers stack and flip together:
#   hb_<cls>_<rar>         body without weapon or off-hand, outfit coloured by the chest piece's rarity
#   hh_<cls>_<rar>         headgear from the helm slot (knight helm, ranger feather, mage hat band, cleric circlet)
#   hw_<cls>_<kind>_<rar>  weapon in hand
#   ho_<cls>_<kind>_<rar>  off-hand (shield, tome)
RARS = ['unc', 'rar', 'epi', 'leg', 'anc']
OUTFIT = {  # chest rarity -> outfit ramp, per class (common keeps the class's own colours)
    'knight': {'unc': SKY, 'rar': ['#9ab4ff', '#5a78e0', '#3448a8', '#1c2868'], 'epi': ['#d6a2ff', '#a466e0', '#7038b0', '#461e74'], 'leg': ['#ffc878', '#f0943c', '#b85c1c', '#6e3210'], 'anc': ['#ff9a8a', '#d83a40', '#901a2a', '#500c18']},
    'ranger': {'unc': CLOAKG, 'rar': ['#7ab4e0', '#4a84c0', '#2e5a8e', '#1a3a5e'], 'epi': ['#b88ae0', '#8a5cc0', '#5e3a8e', '#3a2060'], 'leg': ['#e8b060', '#c08034', '#8a561c', '#56340e'], 'anc': ['#e07a6a', '#b0403c', '#7a2028', '#481018']},
    'mage':   {'unc': PURP2, 'rar': ['#8ab0f0', '#5a80d8', '#3a58a8', '#22367a'], 'epi': ['#6ad8c8', '#38a8a0', '#227470', '#124a48'], 'leg': ['#ffc070', '#e88a34', '#a8561a', '#64300c'], 'anc': ['#ff8a8a', '#d0344a', '#8a1a30', '#4e0c1c']},
    'cleric': {'unc': SKY, 'rar': ['#9ab4ff', '#5a78e0', '#3448a8', '#1c2868'], 'epi': ['#d6a2ff', '#a466e0', '#7038b0', '#461e74'], 'leg': ['#ffd080', '#f0a040', '#b86a1c', '#6e3a10'], 'anc': ['#ff9a8a', '#d83a40', '#901a2a', '#500c18']}
}
GEM = {'unc': ['#d8d0bc', '#a89c84'], 'rar': ['#9ad0ff', '#3a8ae0'], 'epi': ['#e2b0ff', '#a050e0'], 'leg': ['#ffe08a', '#f09030'], 'anc': ['#ffb0a0', '#e03040']}
GLOWS = {'leg', 'anc'}

def body(cls, rar):
    s = S(HW, H3); O = OUTFIT[cls][rar]
    if cls == 'knight':
        shade(s, poly(s, [(8, 12), (16, 12), (17.5, 28), (11, 29), (5.5, 28)]), CRIM, 1, 2, 3)
        for x0 in (8, 14):
            shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(20, 26)], PLATE, 1, 2, 3)
            R(s, x0, 23, 3, 1, PLATE[0]); R(s, x0, 26, 4, 2, PLATE[3]); R(s, x0, 26, 3, 1, PLATE[2])
        shade(s, poly(s, [(8.5, 18), (16.5, 18), (17, 21), (8, 21)]), PLATE, 1, 2, 3)
        shade(s, poly(s, [(7.5, 12), (17.5, 12), (16.5, 19), (8.5, 19)]), PLATE, 0, 1, 3)
        tab = poly(s, [(10, 13), (15, 13), (15, 24), (12.5, 22.5), (10, 24)])
        shade(s, tab, O[1:] + [O[3]], 0, 1, 2)
        for (x, y) in tab:
            if (x, y - 1) not in tab or (x - 1, y) not in tab or (x + 1, y) not in tab: s.p(x, y, GOLD[2])
        P(s, 12, 15, GOLD[0]); P(s, 13, 15, GOLD[1]); P(s, 12, 16, GOLD[1]); P(s, 13, 16, GOLD[2])
        R(s, 9, 18, 7, 1, LEATHER[2]); P(s, 12, 18, GOLD[0])
        for cx in (8, 17):
            p = E(s, cx, 13, 2.7, 2.0, PLATE[1]); shade(s, p, PLATE, 0, 1, 3)
        for (x, y) in ((18, 14), (19, 14), (19, 15), (20, 15)): P(s, x, y, PLATE[2])
        P(s, 18, 13, PLATE[1]); P(s, 21, 15, PLATE[3])
        face3(s, SKIN)
        hair = E(s, 12.6, 5.6, 5.0, 3.6, HAIR[1], lambda x, y: y <= 5 + OY or x <= 10)
        for (x, y) in hair:
            if y <= 3 + OY and x <= 13: s.p(x, y, HAIR[0])
            elif x <= 9: s.p(x, y, HAIR[2])
        for (x, y) in ((10, 1), (11, 0), (13, 1), (15, 1), (16, 2), (17, 4), (8, 2)): P(s, x, y, HAIR[1])
    elif cls == 'ranger':
        shade(s, poly(s, [(8, 12), (16, 12), (17, 26), (12, 28), (5, 26)]), O, 1, 2, 3)
        for i in range(8): P(s, 6 - i // 4, 12 + i, LEATHER[2]); P(s, 7 - i // 4, 12 + i, LEATHER[1])
        for (x, y, c) in ((7, 10, '#e8e0cc'), (8, 9, '#e8e0cc'), (6, 10, CRIM[1]), (9, 10, CRIM[1]), (7, 11, WOOD[1]), (8, 11, WOOD[1])): P(s, x, y, c)
        for x0 in (9, 13):
            shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(19, 23)], TROUS, 1, 2, 3)
            shade(s, [(x, y + OY) for x in range(x0, x0 + 3) for y in range(23, 28)], LEATHER, 1, 2, 3)
            R(s, x0, 23, 3, 1, LEATHER[0]); R(s, x0, 27, 4, 1, LEATHER[3])
        jer = poly(s, [(8, 12), (17, 12), (16, 19.5), (9, 19.5)]); shade(s, jer, LEATHER, 0, 1, 2)
        for y in range(14, 18, 2): P(s, 13, y, LEATHER[3]); P(s, 12, y + 1, '#e2cfa0')
        L(s, 8, 13, 16, 18, LEATHER[3])
        R(s, 9, 18, 7, 2, LEATHER[3]); P(s, 12, 18, GOLD[1]); R(s, 14, 19, 2, 2, LEATHER[2]); P(s, 14, 19, LEATHER[0])
        shade(s, [(x, y + OY) for x in range(16, 19) for y in range(13, 18)], LEATHER, 1, 2, 3)
        P(s, 18, 18, SKIN2[1]); P(s, 19, 18, SKIN2[1])
        face3(s, SKIN2)
        hood = poly(s, [(7, 3), (10.5, 0.6), (14.8, 1.2), (18, 4.2), (18.2, 7.5), (16.4, 5.4), (13.4, 4.6), (11.6, 6.6), (11.4, 10.6), (13.2, 12), (18.2, 12), (18.6, 14), (6.6, 14), (6.4, 8.5)])
        shade(s, hood, O, 0, 1, 2)
        for (x, y) in ((6, 2), (5, 3), (7, 2)): P(s, x, y, O[1])
        for (x, y) in ((13, 5), (14, 5), (15, 5), (16, 6), (12, 7), (12, 8), (12, 9)): P(s, x, y, O[3])
    elif cls == 'mage':
        robe = poly(s, [(8, 12), (17, 12), (16, 18), (18.5, 28), (6.5, 28), (9, 18)]); shade(s, robe, O, 0, 1, 2)
        for fx in (9, 12, 15):
            for y in range(20, 28): P(s, fx + (y - 20) // 5 * (1 if fx > 12 else -1), y, O[2])
        for x in range(6, 19):
            if (x, 27 + OY) in robe: P(s, x, 27, GOLD[2])
        R(s, 9, 18, 8, 2, GOLD[2]); R(s, 9, 18, 8, 1, GOLD[1])
        for y in range(13, 28): P(s, 13, y, GOLD[2])
        R(s, 9, 28, 3, 1, LEATHER[3]); R(s, 13, 28, 3, 1, LEATHER[3])
        sl = poly(s, [(16, 13), (19, 14), (20.5, 19), (17, 19)]); shade(s, sl, O, 0, 1, 2)
        R(s, 17, 19, 4, 1, GOLD[2]); P(s, 19, 20, SKIN[1]); P(s, 20, 20, SKIN[1])
        face3(s, SKIN)
        bd = poly(s, [(11.5, 10), (17.5, 9.5), (16.5, 14), (14.5, 18.5), (12.5, 14)]); shade(s, bd, ROBE_W, 0, 1, 2)
        P(s, 15, 10, ROBE_W[1])
        brim = E(s, 12.8, 3.6, 7.6, 1.8, O[2])
        for (x, y) in brim:
            if y < 3 + OY: s.p(x, y, O[1])
        cone = poly(s, [(8.5, 3.2), (16.8, 3.2), (14.8, -1.2), (11.5, -4.5), (6.5, -5.8), (9, -2.4), (10, 0.2)]); shade(s, cone, O, 0, 1, 2)
    elif cls == 'cleric':
        shade(s, poly(s, [(7.5, 5), (10.5, 4), (10.5, 16), (7.5, 15)]), BLOND, 1, 2, 3)
        robe = poly(s, [(8, 12), (17, 12), (16, 18), (19, 28), (6, 28), (9, 18)]); shade(s, robe, ROBE_W, 0, 1, 2)
        for fx in (8, 11, 14, 17):
            for y in range(21, 28):
                x = fx + (y - 21) // 4 * (1 if fx > 12 else -1)
                if (x, y + OY) in robe: P(s, x, y, ROBE_W[2])
        for x in range(5, 20):
            if (x, 27 + OY) in robe: P(s, x, 27, GOLD[2])
        for (x0, x1) in ((10, 11), (14, 15)):
            for y in range(13, 25): P(s, x0, y, O[1]); P(s, x1, y, O[2])
            P(s, x0, 24, GOLD[1]); P(s, x1, 24, GOLD[1])
        R(s, 9, 18, 8, 1, GOLD[1]); P(s, 13, 19, GOLD[1]); P(s, 12, 20, GOLD[2]); P(s, 14, 21, GOLD[2])
        cap = poly(s, [(7, 12), (18, 12), (18.5, 15), (15, 16.2), (12.5, 15.4), (10, 16.2), (6.5, 15)]); shade(s, cap, O, 0, 1, 2)
        R(s, 9, 28, 3, 1, LEATHER[2]); R(s, 13, 28, 3, 1, LEATHER[2])
        sl = poly(s, [(16, 13), (19, 14), (20.5, 19), (17, 19)]); shade(s, sl, ROBE_W, 0, 1, 2)
        R(s, 17, 19, 4, 1, GOLD[2]); P(s, 19, 20, SKIN[1]); P(s, 20, 20, SKIN[1])
        face3(s, SKIN)
        hair = E(s, 12.6, 5.8, 5.0, 3.6, BLOND[1], lambda x, y: y <= 5 + OY or x <= 10)
        for (x, y) in hair:
            if y <= 3 + OY and x <= 13: s.p(x, y, BLOND[0])
            elif x <= 9: s.p(x, y, BLOND[2])
        P(s, 17, 5, BLOND[1]); P(s, 16, 5, BLOND[2])
        E(s, 9.5, 1.6, 2.4, 1.9, BLOND[2]); P(s, 9, 1, BLOND[1])
    return s

def head(cls, rar):
    s = S(HW, H3); g = GEM[rar]
    if cls == 'knight':
        # open-faced helm over the hair, plume in the rarity colour
        hm = E(s, 12.8, 4.4, 5.6, 4.2, PLATE[1], lambda x, y: y <= 6 + OY or x <= 9 or x >= 17)
        shade(s, hm, PLATE, 0, 1, 3)
        R(s, 8, 6, 2, 4, PLATE[2]); R(s, 17, 6, 2, 4, PLATE[3])
        R(s, 8, 6, 11, 1, GOLD[2] if rar in GLOWS else PLATE[3])
        for i in range(5): P(s, 13 - i // 2, 0 - i, g[0] if i % 2 else g[1]); P(s, 12 - i // 2, 0 - i, g[1])
        P(s, 12, 1, GOLD[1]); P(s, 13, 1, GOLD[1])
    elif cls == 'ranger':
        for i in range(6): P(s, 17 + i // 2, 4 - i, g[0] if i < 3 else g[1]); P(s, 18 + i // 2, 4 - i, g[1])
        R(s, 15, 4, 3, 1, LEATHER[3])
    elif cls == 'mage':
        R(s, 9, 2, 8, 1, GOLD[1]); P(s, 12, 2, g[0]); P(s, 13, 2, g[1]); P(s, 12, -1, GOLD[0])
        if rar in GLOWS:
            for (x, y) in ((10, -1), (14, 0), (11, -3)): P(s, x, y, g[0]); s.no.add((x, y + OY))
    elif cls == 'cleric':
        for x in range(8, 18): P(s, x, 4, GOLD[1])
        P(s, 13, 4, g[0]); P(s, 14, 4, g[1])
        if rar in ('epi', 'leg', 'anc'):
            for (x, y) in ((8, 3), (7, 2), (17, 3), (18, 2)): P(s, x, y, GOLD[0])
    return s

def blade_cols(rar):
    return {'unc': (PLATE[0], PLATE[3]), 'rar': ('#d8e8ff', '#5a78c0'), 'epi': ('#f0dcff', '#8a50c8'), 'leg': ('#fff0c0', '#e08a30'), 'anc': ('#fff4b0', '#c8302c')}[rar]

def weapon(cls, kind, rar):
    s = S(HW, H3); g = GEM[rar]; hi, lo = blade_cols(rar)
    if cls == 'knight':
        hx, hy = 21, 14
        if kind == 'sword':
            for i in range(1, 10): P(s, hx + i // 3, hy - i, hi if i < 9 else PLATE[1]); P(s, hx + i // 3 + 1, hy - i, lo)
            P(s, hx - 1, hy, GOLD[1]); P(s, hx, hy, g[0]); P(s, hx + 1, hy, GOLD[1]); P(s, hx + 2, hy, GOLD[2])
            P(s, hx, hy + 1, LEATHER[2]); P(s, hx, hy + 2, GOLD[1])
        else:  # axe
            for i in range(0, 11): P(s, hx + i // 4, hy + 1 - i, WOOD[1]); P(s, hx + 1 + i // 4, hy + 1 - i, WOOD[2])
            ax = poly(s, [(hx + 2, hy - 10), (hx + 5.5, hy - 12), (hx + 6, hy - 6), (hx + 3, hy - 7)]); shade(s, ax, [hi, hi, lo, lo], 0, 1, 2)
            P(s, hx + 2, hy - 8, g[1])
        if rar in GLOWS:
            for (x, y) in ((hx + 3, hy - 9), (hx + 1, hy - 5)): P(s, x, y, '#ffffff'); s.no.add((x, y + OY))
    elif cls == 'ranger':
        limb = {'unc': (WOOD[1], WOOD[2]), 'rar': ('#5a6a8e', '#3a4a6e'), 'epi': ('#8a5cc0', '#5e3a8e'), 'leg': (GOLD[1], GOLD[2]), 'anc': ('#e8dcc4', '#b03a3a')}[rar]
        for y in range(1, 30):
            t = (y - 15) / 14; x = 22 + round(1.5 * (1 - t * t))
            P(s, x, y, limb[0] if abs(t) < .85 else limb[1]); P(s, x + 1, y, limb[1]) if abs(t) < .5 else None
        for y in range(2, 29): P(s, 21, y, g[0] if rar != 'unc' else '#d8d0bc') if y not in (15, 16) else None
        R(s, 21, 14, 3, 3, LEATHER[2]); P(s, 20, 15, SKIN2[1])
        if rar in GLOWS:
            for y in (4, 26): P(s, 23, y, '#ffffff'); s.no.add((23, y + OY))
    elif cls == 'mage':
        for y in range(4, 29): P(s, 21, y, WOOD[1] if rar in ('unc', 'rar') else '#3a2a4a'); P(s, 22, y, WOOD[2]) if y > 6 else None
        for (x, y) in ((19, 2), (23, 2), (20, 0), (22, 0)): P(s, x, y, GOLD[2] if rar != 'anc' else '#c8302c')
        orb = {'unc': FIRE[2], 'rar': '#5ab0ff', 'epi': '#c070ff', 'leg': '#fff0a0', 'anc': '#ff4a4a'}[rar]
        pts = E(s, 21.5, 1.4, 2.3 + (.4 if rar in GLOWS else 0), 2.3 + (.4 if rar in GLOWS else 0), orb)
        for (x, y) in pts: s.no.add((x, y))
        P(s, 21, 1, '#ffffff'); P(s, 20, 1, orb)
    elif cls == 'cleric':
        if kind == 'staff':
            for y in range(5, 29): P(s, 20, y, GOLD[2] if y > 7 else GOLD[1])
            sun = E(s, 20, 3.0, 2.4, 2.4, g[0] if rar != 'unc' else GOLD[1])
            for (x, y) in sun: s.no.add((x, y))
            P(s, 20, 3, '#fffbe0')
            for (x, y) in ((20, -1), (17, 3), (23, 3)): P(s, x, y, GOLD[0])
        else:  # mace
            for y in range(12, 21): P(s, 20, y, WOOD[2])
            hd = E(s, 20, 10.5, 2.2, 2.2, hi); shade(s, hd, [hi, hi, lo, lo], 0, 1, 2)
            P(s, 20, 8, lo); P(s, 18, 10, lo); P(s, 22, 10, lo); P(s, 20, 10, g[0])
    return s

def offhand(cls, kind, rar):
    s = S(HW, H3); O = OUTFIT['knight'][rar]; g = GEM[rar]
    if kind == 'shield':
        if cls == 'knight':
            sh = poly(s, [(2, 13), (8.5, 13), (8.5, 19), (5.2, 23), (2, 19)])
        else:
            sh = E(s, 5.5, 17, 3.2, 3.6, O[1])
        shade(s, sh, O, 0, 1, 2)
        for (x, y) in sh:
            if (x - 1, y) not in sh or (x + 1, y) not in sh or (x, y - 1) not in sh or (x, y + 1) not in sh: s.p(x, y, GOLD[2] if rar != 'unc' else PLATE[3])
        if cls == 'knight':
            for i in range(6): P(s, 3 + i * 4 // 6, 20 - i, GOLD[1])
            for (x, y) in ((6, 15), (7, 15), (6, 16), (5, 16)): P(s, x, y, g[0])
        else:
            P(s, 5, 17, g[0]); P(s, 6, 17, g[1])
    elif kind == 'tome':
        cover = {'unc': ('#8a5a3a', '#5a3a22'), 'rar': ('#4a6ad0', '#2c449a'), 'epi': ('#9a5ed8', '#6a34a8'), 'leg': ('#e8a040', '#a8641c'), 'anc': ('#c8302c', '#7a1420')}[rar]
        R(s, 4, 17, 5, 6, cover[0]); R(s, 4, 22, 5, 1, cover[1]); R(s, 8, 17, 1, 6, cover[1]); R(s, 5, 18, 3, 1, CLOTH[1])
        P(s, 6, 20, g[0])
        if rar in GLOWS: P(s, 6, 15, g[0]); s.no.add((6, 15 + OY))
    return s

for cls in ('knight', 'ranger', 'mage', 'cleric'):
    for rar in RARS:
        reg(f'hb_{cls}_{rar}', body(cls, rar), AX3, AY3)
        reg(f'hh_{cls}_{rar}', head(cls, rar), AX3, AY3)
WEAPONS = {'knight': ['sword', 'axe'], 'ranger': ['bow'], 'mage': ['staff'], 'cleric': ['mace', 'staff']}
OFFHANDS = {'knight': ['shield'], 'cleric': ['shield', 'tome'], 'mage': ['tome'], 'ranger': []}
for cls, kinds in WEAPONS.items():
    for k in kinds:
        for rar in RARS: reg(f'hw_{cls}_{k}_{rar}', weapon(cls, k, rar), AX3, AY3)
for cls, kinds in OFFHANDS.items():
    for k in kinds:
        for rar in RARS: reg(f'ho_{cls}_{k}_{rar}', offhand(cls, k, rar), AX3, AY3)
