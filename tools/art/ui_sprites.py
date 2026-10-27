# UI sprites for the pixel menus. Exec'd inside sprites.py before packing (shares S, reg, palettes).
import math

IRON = ['#c9b089', '#9c7c56', '#6e5236', '#46321f', '#2a1c12']
INK = '#1a110b'

def panel():
    """15x15 nine-slice source: dark leather field, bronze bevel, gold rivets in the corners."""
    s = S(15, 15, False)
    s.rect(0, 0, 15, 15, INK)
    s.rect(1, 1, 13, 13, IRON[2])
    for i in range(1, 14): s.p(i, 1, IRON[1]); s.p(1, i, IRON[1])
    for i in range(2, 14): s.p(i, 13, IRON[3]); s.p(13, i, IRON[3])
    s.rect(2, 2, 11, 11, '#20150e')
    s.rect(3, 3, 9, 9, '#2a1c13')
    for (x, y) in ((1, 1), (11, 1), (1, 11), (11, 11)):
        s.rect(x, y, 3, 3, GOLD[2]); s.p(x, y, GOLD[0]); s.p(x + 1, y, GOLD[1]); s.p(x, y + 1, GOLD[1]); s.p(x + 2, y + 2, GOLD[3])
    return s
reg('pan', panel(), 0, 0)

def panel_parch():
    s = S(15, 15, False)
    s.rect(0, 0, 15, 15, '#3a2414')
    s.rect(1, 1, 13, 13, '#b8955e')
    s.rect(2, 2, 11, 11, '#e2cc9c')
    s.rect(3, 3, 9, 9, '#ecdab0')
    for (x, y) in ((1, 1), (13, 1), (1, 13), (13, 13)): s.p(x, y, '#7a5432')
    s.p(2, 2, '#c9ac78'); s.p(12, 12, '#c9ac78')
    return s
reg('pan_parch', panel_parch(), 0, 0)

def slot_base(n):
    s = S(n, n, False)
    s.rect(0, 0, n, n, INK)
    # bevel: light top-left, dark bottom-right
    for i in range(1, n - 1):
        s.p(i, 1, IRON[0]); s.p(1, i, IRON[0])
        s.p(i, 2, IRON[1]); s.p(2, i, IRON[1])
        s.p(i, n - 2, IRON[3]); s.p(n - 2, i, IRON[3])
        s.p(i, n - 3, IRON[2]); s.p(n - 3, i, IRON[2])
    s.rect(3, 3, n - 6, n - 6, INK)
    # recessed well, lit from above
    c = (n - 1) / 2
    for y in range(4, n - 4):
        for x in range(4, n - 4):
            d = math.hypot(x - c, (y - c) * 1.1 + 2) / (n * .5)
            s.p(x, y, '#3a281b' if d < .38 else '#2e2016' if d < .62 else '#241810')
    for (x, y) in ((1, 1), (n - 4, 1), (1, n - 4), (n - 4, n - 4)):
        s.rect(x, y, 3, 3, IRON[2]); s.p(x + 1, y + 1, IRON[0])
    return s
reg('slot', slot_base(44), 0, 0)
reg('slot_s', slot_base(36), 0, 0)

RAR = {'anc': ['#fff2b0', '#ffcf5a', '#c8901e'], 'leg': ['#ffd2a0', '#f39a48', '#b2601e'],
       'epi': ['#f0c6ff', '#c768ec', '#7e30a8'], 'rar': ['#c6e2ff', '#5aa0f0', '#2a5ca8'], 'unc': ['#d4f6b4', '#6fc35a', '#3a7a2a']}
def slot_rarity(n, col):
    s = S(n, n, False)
    for i in range(4, n - 4):
        s.p(i, 3, col[1]); s.p(3, i, col[1]); s.p(i, n - 4, col[2]); s.p(n - 4, i, col[2])
    for (x, y) in ((1, 1), (n - 4, 1), (1, n - 4), (n - 4, n - 4)):
        s.rect(x, y, 3, 3, col[1]); s.p(x + 1, y + 1, col[0]); s.p(x + 2, y + 2, col[2])
    return s
for k, v in RAR.items():
    reg('slr_' + k, slot_rarity(44, v), 0, 0); reg('slrs_' + k, slot_rarity(36, v), 0, 0)

def bracket(n):
    s = S(n, n, False)
    L = 7
    for (x0, y0, dx, dy) in ((0, 0, 1, 1), (n - 1, 0, -1, 1), (0, n - 1, 1, -1), (n - 1, n - 1, -1, -1)):
        for i in range(L):
            for t in range(2):
                s.p(x0 + dx * i, y0 + dy * t, GOLD[1] if t == 0 else GOLD[2])
                s.p(x0 + dx * t, y0 + dy * i, GOLD[1] if t == 0 else GOLD[2])
        s.p(x0, y0, GOLD[0])
    return s
reg('sel', bracket(52), 0, 0)

def round_frame(n):
    s = S(n, n, False)
    c = (n - 1) / 2
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - c, y - c)
            if d <= c + .5:
                s.p(x, y, INK if d > c - .6 else GOLD[1] if d > c - 2 and (x + y) < n else GOLD[2] if d > c - 2 else GOLD[3] if d > c - 3 else '#3a2a10' if d < c * .5 else '#2a1c0c')
    return s
reg('ring_frame', round_frame(40), 0, 0)

def stat_icon(rows, key):
    s = S(9, 9, False); s.stamp(0, 0, rows, key); return s
SI = {
 'life':   (["..xx.xx..", ".xHHxhhx.", "xHhhhhhhx", "xhhhhhhdx", ".xhhhhdx.", "..xhhdx..", "...xdx...", "....x....", "........."], {'x': INK, 'H': '#ffb0a0', 'h': '#e04848', 'd': '#9a2030'}),
 'armour': (["xxxxxxxxx", "xAAaaaamx", "xAaaaaamx", "xAaaaaamx", ".xaaaamx.", ".xaaaamx.", "..xaamx..", "...xmx...", "....x...."], {'x': INK, 'A': STEEL[0], 'a': STEEL[2], 'm': STEEL[3]}),
 'dmg':    (["......xx.", ".....xAx.", "....xAax.", "...xAax..", "x.xAax...", "xgxax....", ".xgx.....", "xLxgx....", "xx..x...."], {'x': INK, 'A': STEEL[0], 'a': STEEL[2], 'g': GOLD[1], 'L': LEATH[1]}),
 'crit':   (["....x....", "...xYx...", "x.xYYYx.x", ".xYYwYYx.", "xYYwwwYYx", ".xYYwYYx.", "x.xYYYx.x", "...xYx...", "....x...."], {'x': INK, 'Y': '#ffb84a', 'w': '#fff4c0'}),
 'block':  (["xxxxxxxxx", "xGGggggxx", "xGbbbbgx.", "xGbGGbgx.", ".xbbbbx..", ".xGbbgx..", "..xggx...", "...xx....", "........."], {'x': INK, 'G': GOLD[0], 'g': GOLD[2], 'b': BLUE[1]}),
 'resist': (["....x....", "...xcx...", "..xcCcx..", "..xcCcx..", ".xcCwCcx.", ".xcCwCcx.", ".xcCCCcx.", "..xcccx..", "...xxx..."], {'x': INK, 'c': '#3a8ad0', 'C': '#7ac0ff', 'w': '#e8f6ff'}),
 'stress': ([".xxxxxx..", "xPpppppx.", "xpxxxxpx.", "xpxPPxpx.", "xpxpxxpx.", "xpxpppx..", "xpxxxx...", ".xpppppx.", "..xxxxx.."], {'x': INK, 'P': '#d8a8ff', 'p': '#9a5ed8'}),
 'morale': (["x...x...x", ".x..Y..x.", "..xYYYx..", ".xYYwYYx.", "xYYwwwYYx", ".xYYwYYx.", "..xYYYx..", ".x..Y..x.", "x...x...x"], {'x': '#8a5a10', 'Y': GOLD[1], 'w': '#fff6c8'}),
}
for k, (r, kk) in SI.items(): reg('si_' + k, stat_icon(r, kk), 4, 4)

def torch_wall():
    s = S(9, 16)
    s.rect(3, 6, 3, 9, WOOD[2]); s.p(3, 6, WOOD[0]); s.p(3, 7, WOOD[1])
    s.rect(1, 4, 7, 2, '#4a4f5c'); s.p(1, 4, '#8a92a0'); s.p(2, 4, '#8a92a0')
    s.rect(2, 10, 5, 2, '#4a4f5c')
    s.rect(3, 2, 3, 2, WOOD[3])
    return s
reg('torch', torch_wall(), 4, 15)

def rack():
    s = S(34, 34)
    for x in (3, 29): s.rect(x, 4, 3, 29, WOOD[2]); s.rect(x, 4, 1, 29, WOOD[0])
    for y in (8, 24): s.rect(2, y, 31, 3, WOOD[1]); s.rect(2, y, 31, 1, WOOD[0])
    # spear
    for y in range(0, 31): s.p(10, y + 2, WOOD[1])
    s.stamp(8, 0, ["..a..", ".aAa.", ".aAa.", "..a.."], {'a': STEEL[2], 'A': STEEL[0]})
    # sword
    for y in range(3, 22): s.p(17, y, STEEL[1]); s.p(18, y, STEEL[3])
    s.rect(15, 21, 6, 1, GOLD[1]); s.rect(17, 22, 2, 5, LEATH[2]); s.p(17, 27, GOLD[1])
    # axe
    for y in range(4, 31): s.p(24, y, WOOD[2])
    s.stamp(19, 5, ["..aaa.", ".aAAa.", "aAAAa.", ".aAAa.", "..aaa."], {'a': STEEL[3], 'A': STEEL[1]})
    return s
reg('rack', rack(), 17, 33)

def rug():
    s = S(76, 22, False)
    for y in range(22):
        for x in range(76):
            d = ((x - 37.5) / 37.5) ** 2 + ((y - 10.5) / 10.5) ** 2
            if d <= 1:
                s.p(x, y, '#5a1e1a' if d > .86 else GOLD[2] if d > .76 else '#8a2a24' if d > .4 else '#9a3428' if d > .16 else GOLD[2] if d > .1 else '#8a2a24')
    for k in range(16):
        a = k / 16 * math.tau; x, y = 37.5 + math.cos(a) * 26, 10.5 + math.sin(a) * 7.2
        s.p(x, y, GOLD[1])
    return s
reg('rug', rug(), 38, 11)

def arch():
    s = S(60, 70, False)
    c = 29.5
    for y in range(70):
        for x in range(60):
            top = 26
            if y < top:
                d = math.hypot(x - c, (y - top) * 1.0)
                inner = d < 22; outer = d < 29
            else:
                inner = 7.5 <= x <= 51.5; outer = 0.5 <= x <= 58.5
            if outer and not inner:
                s.p(x, y, '#a87444')
            elif inner:
                s.p(x, y, '#120b07' if y > 12 else '#160d08')
    # stone joints on the arch ring
    for k in range(9):
        a = math.pi + k * math.pi / 8
        for rr in range(22, 29):
            s.p(c + math.cos(a) * rr, 26 + math.sin(a) * rr, '#5a3a22')
    for y in range(26, 70, 6):
        for x in list(range(1, 8)) + list(range(52, 59)): s.p(x, y, '#5a3a22')
    for y in range(26, 70):
        s.p(7, y, '#d29a62'); s.p(52, y, '#6a4428')
    s.p(c, 3, GOLD[1]); s.p(c, 4, GOLD[2]); s.p(c - 1, 4, GOLD[2]); s.p(c + 1, 4, GOLD[2])
    return s
reg('arch', arch(), 30, 69)

def badge():
    s = S(34, 36, False)
    for y in range(36):
        w = 16 if y < 20 else 16 - (y - 20) * 1.05
        for x in range(34):
            dx = abs(x - 16.5)
            if dx <= w:
                edge = dx > w - 1.2 or y == 0
                rim = dx > w - 3.2 or y < 3
                s.p(x, y, INK if edge else (GOLD[1] if x < 17 else GOLD[2]) if rim else '#2a1c10' if y > 6 else '#33220f')
    s.p(4, 4, GOLD[0]); s.p(29, 4, GOLD[0])
    return s
reg('badge', badge(), 17, 0)

# ---------------- v2: quiet sockets, gems, gold circle, ornaments
def socket(n, rim='#4e3a28', lip='#3a2a1c', sel=False, round_=False):
    s = S(n, n, False)
    c = (n - 1) / 2
    def inside(x, y, inset):
        if round_: return math.hypot(x - c, y - c) <= c - inset + .3
        k = 3 - min(inset, 3) if inset < 3 else 0
        cut = max(0, 3 - inset)
        xx, yy = min(x - inset, n - 1 - inset - x), min(y - inset, n - 1 - inset - y)
        return xx >= 0 and yy >= 0 and (xx + yy) >= cut
    for y in range(n):
        for x in range(n):
            if not inside(x, y, 0): continue
            if not inside(x, y, 1): s.p(x, y, '#0e0906')
            elif not inside(x, y, 2): s.p(x, y, (GOLD[1] if y < c else GOLD[2]) if sel else rim)
            else:
                # recessed well: dark top edge, faint lit lower lip
                if not inside(x, y - 2, 2): s.p(x, y, '#0f0a07')
                elif not inside(x, y + 2, 2): s.p(x, y, lip)
                else:
                    d = math.hypot(x - c, y - c - 2) / c
                    s.p(x, y, '#2a1d14' if d < .45 else '#22180f' if d < .75 else '#1b130c')
    return s
reg('sock', socket(40), 0, 0); reg('sock_sel', socket(40, sel=True), 0, 0)
reg('sock_r', socket(36, round_=True), 0, 0); reg('sock_rg', socket(36, sel=True, round_=True), 0, 0)
for k, v in RAR.items():
    g = S(7, 7, False); g.stamp(0, 0, ["...o...", "..oAo..", ".oAaao.", "oAaaado", ".oaado.", "..odo..", "...o..."], {'o': '#0e0906', 'A': v[0], 'a': v[1], 'd': v[2]})
    reg('gem_' + k, g, 3, 3)
def gold_circle():
    s = S(78, 22, False)
    for k in range(240):
        a = k / 240 * math.tau
        for rr, col, sk in ((37, (255, 207, 90, 150), 0), (31, (255, 207, 90, 90), 3)):
            if sk and k % 8 < 4: continue
            s.p(38.5 + math.cos(a) * rr, 10.5 + math.sin(a) * rr * .27, col)
    for k in range(12):
        a = k / 12 * math.tau; s.p(38.5 + math.cos(a) * 34, 10.5 + math.sin(a) * 34 * .27, (255, 236, 170, 220))
    return s
reg('circle_gold', gold_circle(), 38, 10)
def diamond():
    s = S(9, 5, False); s.stamp(0, 0, ["....a....", "..aaGaa..", "aaGGwGGaa", "..aaGaa..", "....a...."], {'a': GOLD[2], 'G': GOLD[1], 'w': GOLD[0]}); return s
reg('diamond', diamond(), 4, 2)
