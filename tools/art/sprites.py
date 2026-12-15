"""Ironquill pixel sprite sheet. Every sprite is placed pixel by pixel on a small grid with a
fixed palette: no anti-aliasing, no gradients. Output: atlas.png (1 px = 1 art pixel) + atlas.json."""
import json, random
from PIL import Image

def H(h): h = h.lstrip('#'); return (int(h[0:2],16), int(h[2:4],16), int(h[4:6],16), 255)
OUT = '#3a2418'
SKIN = ['#fbe0c0', '#f2c49a', '#d6976c', '#a8603e']
SKIN2 = ['#f6cfa4', '#e3a878', '#bd7a50', '#8a4a2c']
HAIR = ['#fff0a0', '#f8c048', '#d88a24', '#9a5414']
BLOND = ['#fff6c8', '#f6dc7a', '#d8aa3e', '#9a7020']
STEEL = ['#ffffff', '#dfe6ee', '#a9b4c4', '#6f7a8c', '#454c5c']
BLUE = ['#7c9cf0', '#4a6ad0', '#2c449a', '#1a2862']
GREEN = ['#9ade6a', '#52ae48', '#2f7a36', '#1c4a22']
PURP = ['#c890f4', '#9a5ed8', '#6a34a8', '#40206e']
CLOTH = ['#ffffff', '#ece6d8', '#c8bea8', '#948a74']
GOLD = ['#fff4b0', '#f8cc50', '#d0941e', '#8a5a10']
LEATH = ['#c08a58', '#946238', '#6a4024', '#442818']
BONE = ['#fffcf0', '#ece4cc', '#c8bc9e', '#8e846e']
RED = ['#ff9a8a', '#ea5048', '#b02a38', '#6a1424']
STONE = ['#d2d6dc', '#a4aab4', '#767e8a', '#4c525e']
WOOD = ['#c68e5a', '#9c6a3e', '#744a28', '#4a2c16']
FIRE = ['#ffffe0', '#fff08a', '#ffbe48', '#f27a2a', '#c24018']
BLUSH = '#f49a8a'
EYE = '#2a160e'

class S:
    def __init__(s, w, h, outline=True):
        s.w, s.h, s.o = w, h, outline
        s.a = [[None]*w for _ in range(h)]
        s.no = set()   # pixels that never get an outline (glows)
    def p(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y][x] = c
    def get(s, x, y):
        return s.a[y][x] if 0 <= x < s.w and 0 <= y < s.h else None
    def rect(s, x, y, w, h, c):
        for yy in range(y, y+h):
            for xx in range(x, x+w): s.p(xx, yy, c)
    def ell(s, cx, cy, rx, ry, c, cond=None):
        pts = []
        for y in range(s.h):
            for x in range(s.w):
                if ((x+.5-cx)/rx)**2 + ((y+.5-cy)/ry)**2 <= 1 and (cond is None or cond(x, y)):
                    s.p(x, y, c); pts.append((x, y))
        return pts
    def line(s, x0, y0, x1, y1, c):
        dx, dy = abs(x1-x0), -abs(y1-y0); sx = 1 if x0 < x1 else -1; sy = 1 if y0 < y1 else -1; e = dx+dy
        while True:
            s.p(x0, y0, c)
            if x0 == x1 and y0 == y1: break
            e2 = 2*e
            if e2 >= dy: e += dy; x0 += sx
            if e2 <= dx: e += dx; y0 += sy
    def stamp(s, x, y, rows, key):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in key and key[ch] is not None: s.p(x+i, y+j, key[ch])
    def shade(s, pts, ramp, li=0, mid=1, dk=2):
        """light top-left edge, dark bottom-right edge of a region, by neighbour test inside the region"""
        P = set(pts)
        for (x, y) in pts:
            up, lf, dn, rt = (x, y-1) in P, (x-1, y) in P, (x, y+1) in P, (x+1, y) in P
            if not up or not lf: s.p(x, y, ramp[li])
            elif not dn or not rt: s.p(x, y, ramp[dk])
            else: s.p(x, y, ramp[mid])
    def outline(s, col=OUT):
        """selective outline: each edge pixel takes a deep, warm shade of the colour it wraps,
        a touch lighter on the lit (top/left) side, darker underneath"""
        add = []
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y][x] is not None: continue
                best = None
                for dx, dy, k in ((0,1,.5),(1,0,.44),(-1,0,.44),(0,-1,.34)):
                    n = s.get(x+dx, y+dy)
                    if n is None or (x+dx, y+dy) in s.no: continue
                    r, g, b = (H(n) if isinstance(n, str) else n)[:3]
                    lum = (r*.3 + g*.59 + b*.11)
                    if best is None or lum < best[0]: best = (lum, r, g, b, k)
                if best:
                    _, r, g, b, k = best
                    add.append((x, y, (int(r*k*.62 + 26), int(g*k*.58 + 15), int(b*k*.55 + 10), 255)))
        for x, y, c in add: s.a[y][x] = c
    def img(s):
        if s.o: s.outline()
        im = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0))
        for y in range(s.h):
            for x in range(s.w):
                c = s.a[y][x]
                if c: im.putpixel((x, y), H(c) if isinstance(c, str) else c)
        return im

SPR = {}
import re as _re
_SRC = {}      # the monsters' figures as drawn, before their outline (iq-m5-209: tools/art/monbacks209.py draws their backs over them)
_SRC_KEEP = _re.compile(r'^(mb_|mh_|mg_|gravecaller$|sentinel$|warden$)')
def reg(name, s, ax=None, ay=None):
    if _SRC_KEEP.match(name): _SRC[name] = ([r[:] for r in s.a], set(s.no), s.w, s.h, s.o, ax, ay)
    SPR[name] = (s.img(), ax if ax is not None else s.w//2, ay if ay is not None else s.h-1)

# ------------------------------------------------------------------ characters (24 x 27, feet at 11,25)
CW, CH, FX, FY = 24, 27, 11, 25
def head(s, skin=SKIN, cx=11.5, cy=8.5, rx=6.6, ry=5.9):
    pts = s.ell(cx, cy, rx, ry, skin[1])
    P = set(pts)
    for (x, y) in pts:
        if (x, y+1) not in P and x >= cx - 1: s.p(x, y, skin[2])
        if (x+1, y) not in P and y >= cy: s.p(x, y, skin[2])
    s.p(int(cx)-3, int(cy)-2, skin[0]); s.p(int(cx)-2, int(cy)-3, skin[0])
    return P
def face(s, ex=13, ey=9, blush=True):
    for x in (ex, ex+3):
        s.p(x, ey, EYE); s.p(x, ey+1, EYE)
    s.p(ex, ey, '#5a3a2a')
    if blush: s.p(ex-1, ey+2, BLUSH); s.p(ex+4, ey+2, BLUSH)
    s.p(ex+2, ey+3, '#a8503a')
def legs(s, col, boot, stride=0):
    s.rect(8 - stride, 21, 2, 3, col[2]); s.rect(13 + stride, 21, 2, 3, col[1])
    s.rect(7 - stride, 24, 3, 1, boot); s.rect(13 + stride, 24, 3, 1, boot)
def sword(s, hx, hy, kind='steel', length=7):
    blade = STEEL if kind == 'steel' else (['#e8dcc4', '#b8a684', '#8a7658', '#5a4a36'] if kind == 'rust' else ['#fff8d8', '#ffe28a', '#e8b448', '#a87418'])
    for i in range(1, length+1):
        s.p(hx+i, hy-i, blade[0] if i < length else blade[1]); s.p(hx+i+1, hy-i, blade[2])
    s.p(hx+length+1, hy-length-1, blade[1])
    g = GOLD if kind != 'rust' else LEATH
    s.p(hx, hy-1, g[1]); s.p(hx+1, hy, g[1]); s.p(hx-1, hy-2, g[2]); s.p(hx+2, hy+1, g[2])
    s.p(hx-1, hy+1, LEATH[2]); s.p(hx-2, hy+2, g[1])

def knight(pose='atk'):
    s = S(CW, CH)
    # cape
    s.rect(6, 15, 5, 8, BLUE[3]); s.rect(7, 15, 2, 7, BLUE[2])
    legs(s, STEEL, LEATH[3], 1 if pose == 'atk' else 0)
    # shield on the back arm
    sh = []
    for y in range(15, 21):
        for x in range(3, 8):
            if not (y == 20 and x in (3, 7)): sh.append((x, y))
    s.shade(sh, BLUE, 0, 1, 2)
    for (x, y) in sh:
        if x in (3, 7) or y == 15: s.p(x, y, GOLD[2])
    s.p(5, 17, GOLD[1]); s.p(5, 18, GOLD[1]); s.p(4, 17, GOLD[2]); s.p(6, 17, GOLD[2])
    # torso
    body = [(x, y) for x in range(8, 16) for y in range(15, 21)]
    s.shade(body, STEEL, 1, 2, 3)
    s.rect(10, 15, 4, 6, BLUE[1]); s.rect(13, 15, 1, 6, BLUE[2]); s.rect(10, 15, 1, 6, BLUE[0])
    s.p(11, 17, GOLD[1]); s.p(12, 17, GOLD[1]); s.p(11, 18, GOLD[2]); s.p(12, 16, GOLD[0])
    s.rect(8, 20, 8, 1, LEATH[2]); s.p(12, 20, GOLD[1])
    s.p(8, 14, STEEL[1]); s.p(9, 14, STEEL[1]); s.p(15, 14, STEEL[2]); s.p(16, 15, STEEL[3])
    head(s)
    # hair: gold spikes
    hx = lambda x, y: y <= 5 or (y <= 8 and x <= 8) or (y <= 11 and x <= 6)
    hp = s.ell(11.5, 7.2, 7.0, 5.8, HAIR[1], lambda x, y: hx(x, y))
    for (x, y) in hp:
        if y <= 3 and x <= 12: s.p(x, y, HAIR[0])
        if (x <= 6 and y >= 7): s.p(x, y, HAIR[2])
    for (x, y) in [(7, 1), (8, 0), (11, 0), (12, 1), (14, 1), (15, 2), (5, 3), (17, 4)]: s.p(x, y, HAIR[1])
    s.p(8, 1, HAIR[0]); s.p(11, 1, HAIR[0])
    for (x, y) in [(10, 6), (12, 6), (14, 6), (16, 6), (17, 7)]: s.p(x, y, HAIR[2])
    s.p(11, 6, HAIR[1]); s.p(13, 6, HAIR[1]); s.p(15, 6, HAIR[1])
    face(s)
    if pose == 'atk':
        for (x, y) in [(16, 15), (17, 14), (18, 13)]: s.p(x, y, STEEL[2])
        s.p(17, 15, STEEL[3]); s.p(19, 12, SKIN[1])
        sword(s, 19, 11, 'gold', 4)
    else:
        s.rect(16, 15, 2, 3, STEEL[2]); s.p(17, 18, SKIN[1]); sword(s, 18, 18, 'gold', 6)
    return s

def ranger():
    s = S(CW, CH)
    s.rect(6, 15, 5, 8, GREEN[3]); s.rect(7, 15, 2, 7, GREEN[2])
    legs(s, LEATH, LEATH[3])
    body = [(x, y) for x in range(8, 16) for y in range(15, 21)]
    s.shade(body, LEATH, 0, 1, 2)
    s.line(8, 15, 14, 20, LEATH[3]); s.rect(8, 20, 8, 1, LEATH[3]); s.p(12, 20, GOLD[2])
    # quiver
    s.rect(5, 13, 2, 6, WOOD[2]); s.p(5, 12, '#e8e0cc'); s.p(6, 11, '#e8e0cc'); s.p(4, 12, RED[1])
    head(s)
    # hood
    hood = s.ell(11.5, 7.6, 7.4, 6.6, GREEN[1], lambda x, y: y <= 5 or x <= 7 or (y <= 6 and x <= 15))
    for (x, y) in hood:
        if y <= 3 and x <= 11: s.p(x, y, GREEN[0])
        if x <= 6 and y >= 8: s.p(x, y, GREEN[2])
    s.p(17, 4, GREEN[2]); s.p(18, 5, GREEN[2]); s.p(18, 6, GREEN[3])
    for x in range(9, 18): s.p(x, 6, GREEN[2])
    s.p(7, 13, GREEN[2]); s.p(8, 14, GREEN[2])
    face(s)
    # bow held forward, arrow drawn
    s.rect(16, 15, 2, 2, LEATH[1]); s.p(18, 16, SKIN[1])
    bow = [(20, 9), (21, 10), (21, 11), (22, 12), (22, 13), (22, 14), (22, 15), (22, 16), (21, 17), (21, 18), (20, 19)]
    for (x, y) in bow: s.p(x, y, WOOD[1])
    s.p(20, 9, WOOD[0]); s.p(20, 19, WOOD[2])
    for y in range(10, 19): s.p(19 if y not in (14, 15) else 16, y, '#e8e0cc') if False else None
    s.line(20, 10, 17, 15, '#e8e0cc'); s.line(17, 15, 20, 18, '#e8e0cc')
    s.line(16, 15, 23, 15, WOOD[0]); s.p(23, 15, STEEL[1]); s.p(23, 14, STEEL[2])
    return s

def mage():
    s = S(CW, CH)
    robe = [(x, y) for y in range(15, 25) for x in range(8 - (y - 15)//3, 16 + (y - 15)//3)]
    s.shade(robe, PURP, 0, 1, 2)
    for y in range(15, 25): s.p(12, y, GOLD[2])
    s.rect(8, 19, 8, 1, GOLD[1]); s.p(12, 19, GOLD[0])
    for x in range(5, 19): s.p(x, 24, PURP[3])
    head(s, SKIN, 11.5, 10.2, 6.2, 5.2)
    face(s, 13, 10, False)
    # beard
    bd = [(x, y) for y in range(12, 18) for x in range(10, 18) if abs(x - 14) <= (17 - y)*0.7 + .5]
    s.shade(bd, CLOTH, 0, 1, 2)
    # hat: brim + cone bent back
    brim = s.ell(11.5, 6.4, 9.4, 1.9, PURP[2])
    for (x, y) in brim:
        if y == 6: s.p(x, y, PURP[1])
    cone = []
    for y in range(0, 6):
        w = 1 + y * 0.95
        c = 12.5 - (5 - y) * 0.75
        for x in range(int(round(c - w)), int(round(c + w)) + 1): cone.append((x, y))
    cone += [(7, 0), (6, 1)]
    s.shade(cone, PURP, 0, 1, 2)
    s.rect(7, 5, 10, 1, GOLD[1]); s.p(9, 5, GOLD[0])
    s.p(12, 3, GOLD[0])
    # staff with ember orb
    for y in range(7, 25): s.p(19, y, WOOD[1]); s.p(20, y, WOOD[2])
    s.rect(16, 16, 3, 2, PURP[1]); s.p(18, 18, SKIN[1])
    orb = s.ell(19.5, 5.5, 2.6, 2.6, FIRE[2])
    for (x, y) in orb: s.no.add((x, y))
    s.p(19, 5, FIRE[0]); s.p(18, 5, FIRE[1]); s.p(19, 4, FIRE[1]); s.p(20, 6, FIRE[3]); s.p(21, 6, FIRE[3]); s.p(20, 7, FIRE[3])
    s.p(17, 7, GOLD[2]); s.p(22, 7, GOLD[2]); s.p(18, 8, GOLD[1]); s.p(21, 8, GOLD[1])
    return s

def cleric():
    s = S(CW, CH)
    robe = [(x, y) for y in range(15, 25) for x in range(8 - (y - 15)//4, 16 + (y - 15)//4)]
    s.shade(robe, CLOTH, 0, 1, 2)
    s.rect(11, 15, 2, 10, GOLD[1]); s.rect(12, 15, 1, 10, GOLD[2])
    s.p(11, 17, '#fffbe0'); s.p(11, 18, '#fffbe0'); s.p(10, 17, GOLD[1]); s.p(13, 17, GOLD[1])
    s.rect(8, 20, 8, 1, GOLD[2])
    head(s)
    hp = s.ell(11.5, 7.4, 7.0, 6.0, BLOND[1], lambda x, y: y <= 5 or (x <= 7 and y <= 12))
    for (x, y) in hp:
        if y <= 3 and x <= 12: s.p(x, y, BLOND[0])
        if x <= 6 and y >= 8: s.p(x, y, BLOND[2])
    for x in range(10, 18): s.p(x, 6, BLOND[2] if x % 2 else BLOND[1])
    bun = s.ell(9.0, 1.6, 2.6, 2.0, BLOND[2]); s.p(8, 0, BLOND[1]); s.p(9, 1, BLOND[1])
    s.rect(7, 4, 11, 1, GOLD[1]); s.p(13, 4, '#7ac8ff'); s.p(12, 4, GOLD[0])
    face(s)
    # raised hand with a holy light, mace on belt
    for (x, y) in [(16, 15), (17, 14), (18, 13)]: s.p(x, y, CLOTH[1])
    s.p(19, 12, SKIN[1]); s.p(19, 11, SKIN[1])
    s.p(5, 20, STEEL[2]); s.p(5, 21, STEEL[2]); s.p(4, 19, GOLD[1]); s.p(5, 19, GOLD[1]); s.p(6, 19, GOLD[1]); s.p(5, 18, GOLD[2])
    return s

def skeleton(kind='sword'):
    s = S(CW, CH)
    B = BONE
    # legs
    for (x0, x1) in ((9, 8), (14, 15)):
        s.line(x0, 20, x1, 24, B[1]); s.p(x1 - 1 if x1 < 12 else x1 + 1, 24, B[2])
    # pelvis
    s.rect(9, 19, 6, 2, B[2]); s.p(10, 19, B[1]); s.p(12, 20, OUT)
    # spine + ribs
    for y in range(13, 19): s.p(12, y, B[1])
    for i, y in enumerate((14, 16)):
        for x in range(9, 16): s.p(x, y, B[1] if x != 12 else B[0])
        s.p(9, y + 1, B[2]); s.p(15, y + 1, B[2])
    s.p(12, 18, B[2])
    # skull
    sk = s.ell(12.0, 8.0, 5.6, 5.0, B[1])
    s.shade(sk, B, 0, 1, 2)
    s.rect(10, 12, 5, 2, B[2]); s.p(11, 13, OUT); s.p(13, 13, OUT)
    glow = '#ff6a4a' if kind != 'elite' else '#7ad8ff'
    for ex in (9, 13):
        s.rect(ex, 8, 3, 2, EYE)
    s.p(10, 8, glow); s.p(14, 8, glow); s.no.update({(10, 8), (14, 8)})
    s.p(12, 10, EYE)
    # back arm
    s.line(9, 14, 7, 18, B[2])
    if kind == 'archer':
        s.line(15, 14, 17, 16, B[1])
        bow = [(18, 11), (19, 12), (19, 13), (20, 14), (20, 15), (20, 16), (19, 17), (19, 18), (18, 19)]
        for (x, y) in bow: s.p(x, y, WOOD[2])
        s.line(18, 12, 17, 15, '#d8d0bc'); s.line(17, 15, 18, 18, '#d8d0bc')
    else:
        s.line(15, 14, 17, 16, B[1]); sword(s, 18, 16, 'rust', 6)
    if kind == 'elite':
        hm = s.ell(12.0, 6.0, 6.4, 4.2, STEEL[2], lambda x, y: y <= 6)
        s.shade(hm, STEEL, 1, 2, 3)
        s.rect(5, 7, 14, 1, STEEL[3]); s.p(12, 1, RED[1]); s.p(11, 0, RED[1]); s.p(13, 0, RED[2]); s.p(10, 1, RED[2])
        # shield
        sh = [(x, y) for y in range(14, 21) for x in range(4, 9) if not (y == 20 and x in (4, 8))]
        s.shade(sh, ['#9aa3b0', '#6f7a8c', '#4c525e', '#30343e'], 0, 1, 2)
        s.p(6, 17, '#7ad8ff'); s.no.add((6, 17))
    return s

reg('knight', knight('atk'), FX, FY); reg('knight_idle', knight('idle'), FX, FY)
reg('ranger', ranger(), FX, FY); reg('mage', mage(), FX, FY); reg('cleric', cleric(), FX, FY)
reg('skel', skeleton('sword'), FX, FY); reg('skel_archer', skeleton('archer'), FX, FY); reg('skel_elite', skeleton('elite'), FX, FY)

# ------------------------------------------------------------------ tiles 16x16
rnd = random.Random(7)
def floor_tile(seed):
    r = random.Random(seed); s = S(16, 16, False)
    tones = [('#efe2c2', '#e2d2ae', '#c9b48c'), ('#eadcb8', '#dccaa4', '#c3ad84'), ('#f2e6c8', '#e6d6b4', '#cdb892'), ('#e6d6b0', '#d6c49c', '#bea67c')]
    grout = '#b39b74'
    for row in range(2):
        y0 = row * 8; off = r.choice([0, 3, 5]) if row else r.choice([0, 2])
        xs = [-off]
        while xs[-1] < 16: xs.append(xs[-1] + r.choice([6, 7, 8, 9]))
        for a, b in zip(xs, xs[1:]):
            hi, mid, lo = r.choice(tones)
            for y in range(y0, y0 + 8):
                for x in range(max(a, 0), min(b, 16)):
                    if y == y0 + 7 or x == b - 1: c = grout
                    elif y == y0: c = hi
                    elif x == a or (x == 0 and a < 0): c = hi if a >= 0 else mid
                    elif y == y0 + 6 or x == b - 2: c = lo
                    else: c = mid
                    s.p(x, y, c)
            if r.random() < .55:  # speckle and wear
                for _ in range(r.randint(1, 3)):
                    x = r.randint(max(a, 0) + 1, max(max(a, 0) + 1, min(b, 16) - 3)); y = r.randint(y0 + 1, y0 + 5)
                    s.p(x, y, lo)
            if r.random() < .18:  # crack
                x = r.randint(max(a, 0) + 1, max(max(a, 0) + 1, min(b, 16) - 3)); y = y0 + 1
                for _ in range(4):
                    s.p(x, y, '#bba57e'); x += r.choice([0, 1]); y += 1
    return s
for i in range(6): reg(f'floor{i}', floor_tile(100 + i), 0, 0)

CAPC = [('#d8a26a', '#b87e48', '#8e5a30'), ('#d0985e', '#ae7440', '#86522a'), ('#dcaa74', '#c08650', '#946038')]
def cap_tile(seed):
    r = random.Random(seed); s = S(16, 16, False)
    s.rect(0, 0, 16, 16, '#6a4428')
    for row in range(3):
        y0 = row * 5 + (1 if row else 0); hgt = 5 if row else 6
        off = [0, 4, 2][row] + r.randint(0, 2)
        xs = [-off]
        while xs[-1] < 16: xs.append(xs[-1] + r.choice([7, 8, 9]))
        for a, b in zip(xs, xs[1:]):
            hi, mid, lo = r.choice(CAPC)
            for y in range(y0, min(y0 + hgt - 1, 16)):
                for x in range(max(a, 0), min(b - 1, 16)):
                    corner = (x in (a, b - 2)) and (y in (y0, y0 + hgt - 2))
                    if corner and a >= 0 and b - 1 <= 16: continue
                    c = hi if (y == y0 or x == a) else lo if (y == y0 + hgt - 2 or x == b - 2) else mid
                    s.p(x, y, c)
            if r.random() < .5: s.p(min(15, max(0, a + 2)), y0 + 1, '#ecc08a')
    return s
for i in range(4): reg(f'cap{i}', cap_tile(300 + i), 0, 0)

def face_tile(seed):
    r = random.Random(seed); s = S(16, 11, False)
    s.rect(0, 0, 16, 11, '#4e2e1a')
    for x in range(16): s.p(x, 0, '#e2ae72'); s.p(x, 1, '#a8703c')
    for row in range(3):
        y0 = 2 + row * 3; off = (row % 2) * 4 + r.randint(0, 1)
        xs = [-off]
        while xs[-1] < 16: xs.append(xs[-1] + 8)
        for a, b in zip(xs, xs[1:]):
            mid = r.choice(['#8a5634', '#7e4c2c', '#94603a'])
            for y in range(y0, y0 + 2):
                for x in range(max(a, 0), min(b - 1, 16)):
                    s.p(x, y, '#a8703f' if y == y0 else mid)
    for x in range(16): s.p(x, 10, '#3a2212')
    return s
for i in range(3): reg(f'face{i}', face_tile(400 + i), 0, 0)

def void_tile(seed):
    r = random.Random(seed); s = S(16, 16, False); s.rect(0, 0, 16, 16, '#150e0a')
    for _ in range(9):
        x, y = r.randint(0, 14), r.randint(0, 14); c = r.choice(['#22170f', '#1d140e', '#2a1c12'])
        s.p(x, y, c); s.p(x + 1, y, c)
        if r.random() < .5: s.p(x, y + 1, '#0e0906')
    return s
for i in range(3): reg(f'void{i}', void_tile(500 + i), 0, 0)

def stairs_tile(dark):
    s = S(16, 16, False)
    k = ['#d8c49c', '#b49e76', '#6e5236', '#4a3420']
    for i in range(4):
        y0 = i * 4; f = dark * (i / 4 + .1)
        def d(c):
            c = H(c); return tuple(int(v * (1 - f * .75)) for v in c[:3]) + (255,)
        for x in range(16):
            s.p(x, y0, d('#f0e0bc')); s.p(x, y0 + 1, d(k[0])); s.p(x, y0 + 2, d(k[1])); s.p(x, y0 + 3, d(k[2]))
        s.p(5 + i * 3 % 9, y0 + 1, d(k[1]))
    return s
reg('stairs_up', stairs_tile(0), 0, 0); reg('stairs_dn', stairs_tile(1), 0, 0)

# ------------------------------------------------------------------ props
def pillar():
    s = S(12, 30)
    s.rect(1, 26, 10, 3, STONE[2]); s.rect(1, 26, 10, 1, STONE[1]); s.rect(0, 28, 12, 1, STONE[3])
    for y in range(9, 26):
        for x in range(2, 10): s.p(x, y, STONE[1] if x <= 3 else STONE[2] if x <= 7 else STONE[3])
        if y % 4 == 0:
            for x in range(2, 10): s.p(x, y, STONE[3] if x > 3 else STONE[2])
    s.rect(1, 6, 10, 3, STONE[1]); s.rect(1, 8, 10, 1, STONE[2]); s.rect(0, 7, 12, 1, STONE[2])
    # iron dish + candle
    s.rect(3, 5, 6, 1, '#4a4f5c'); s.rect(4, 4, 4, 1, '#5a606e')
    s.rect(5, 0, 2, 4, '#fff6e0'); s.p(6, 1, '#e8dcc0'); s.p(6, 2, '#e8dcc0'); s.p(6, 3, '#d8caa8')
    return s
reg('pillar', pillar(), 6, 29)
def flame(f):
    s = S(5, 8, False)
    rows = [["..a..", ".aba.", ".bcb.", "abccb", "bcddc", "bcddc", ".cdd.", "..c.."],
            [".a...", "..a..", ".aba.", ".bcb.", "abccb", "bcddc", ".cdd.", "..c.."]][f]
    s.stamp(0, 0, rows, {'a': FIRE[3], 'b': FIRE[2], 'c': FIRE[1], 'd': FIRE[0]})
    return s
reg('flame0', flame(0), 2, 7); reg('flame1', flame(1), 2, 7)
def banner():
    s = S(12, 19)
    s.rect(0, 0, 12, 2, WOOD[2]); s.p(0, 0, GOLD[1]); s.p(11, 0, GOLD[1])
    for y in range(2, 18):
        for x in range(1, 11):
            if y >= 15 and abs(x - 5.5) < (y - 14) * 1.3: continue
            s.p(x, y, BLUE[1] if x <= 2 else BLUE[2] if x <= 8 else BLUE[3])
    for y in range(2, 15): s.p(2, y, GOLD[2]); s.p(9, y, GOLD[2])
    s.stamp(3, 5, ["...g..", "..gG..", ".gGg..", "gGgg..", "Ggg.s.", "g..s..", "..s..."], {'g': GOLD[1], 'G': GOLD[0], 's': STEEL[1]})
    return s
reg('banner', banner(), 6, 0)
def chest():
    s = S(18, 15)
    lid = [(x, y) for y in range(0, 6) for x in range(1, 17) if not (y == 0 and x in (1, 16))]
    s.shade(lid, RED, 0, 1, 2)
    box = [(x, y) for y in range(6, 14) for x in range(1, 17)]
    s.shade(box, WOOD, 0, 1, 2)
    for x in range(1, 17): s.p(x, 6, GOLD[2]); s.p(x, 5, '#4a1a10')
    for bx in (4, 13):
        for y in range(0, 14): s.p(bx, y, GOLD[1] if y < 5 else GOLD[2])
    s.rect(8, 5, 2, 3, GOLD[0]); s.p(8, 7, OUT)
    s.p(3, 1, '#ffd0c8'); s.p(5, 1, '#ffd0c8')
    return s
reg('chest', chest(), 9, 14)
def barrel():
    s = S(12, 14)
    b = [(x, y) for y in range(2, 13) for x in range(1, 11) if not ((y in (2, 12)) and x in (1, 10))]
    s.shade(b, WOOD, 0, 1, 2)
    for y in (4, 10):
        for x in range(1, 11): s.p(x, y, '#4a4f5c')
    s.rect(2, 0, 8, 2, WOOD[0]); s.rect(3, 1, 6, 1, WOOD[1])
    return s
reg('barrel', barrel(), 6, 13)
def crate():
    s = S(14, 14)
    s.rect(1, 0, 12, 4, WOOD[0]); s.rect(1, 3, 12, 1, WOOD[1])
    f = [(x, y) for y in range(4, 13) for x in range(1, 13)]
    s.shade(f, WOOD, 1, 1, 2)
    s.line(2, 5, 11, 11, WOOD[3]); s.line(11, 5, 2, 11, WOOD[3])
    for x in range(1, 13): s.p(x, 4, WOOD[2])
    return s
reg('crate', crate(), 7, 13)
def spikes():
    s = S(18, 14)
    s.rect(1, 10, 16, 3, '#4a4f5c'); s.rect(1, 10, 16, 1, '#6f7a8c')
    for i, (x, h) in enumerate([(2, 7), (5, 9), (8, 7), (11, 9), (14, 7)]):
        for y in range(10 - h, 10):
            w = (y - (10 - h)) // 3
            for xx in range(x - w, x + w + 1): s.p(xx, y, STEEL[1] if xx <= x else STEEL[3])
        s.p(x, 10 - h, STEEL[0])
    s.p(5, 3, '#a82a38'); s.p(5, 4, '#a82a38')
    return s
reg('spikes', spikes(), 9, 13)
def pendulum():
    s = S(22, 30)
    for y in range(0, 18):
        s.p(10 + y // 6, y, STEEL[3] if y % 2 else STEEL[2])
    s.rect(11, 17, 3, 3, '#454c5c'); s.p(12, 18, GOLD[1])
    bl = []
    for y in range(19, 28):
        w = 9 - abs(y - 22) * 1.4 if y > 22 else 3 + (y - 19) * 2
        for x in range(int(12.5 - w), int(12.5 + w) + 1): bl.append((x, y))
    s.shade(bl, STEEL, 0, 1, 3)
    for (x, y) in bl:
        if y == max(yy for (xx, yy) in bl if xx == x): s.p(x, y, STEEL[0])
    return s
reg('pendulum', pendulum(), 10, 0)
def boulder():
    s = S(18, 17)
    pts = s.ell(9, 8, 8.2, 7.6, STONE[2])
    P = set(pts)
    for (x, y) in pts:
        d = (x - 6) ** 2 + (y - 5) ** 2
        s.p(x, y, STONE[0] if d < 6 else STONE[1] if d < 26 else STONE[2] if d < 75 else STONE[3])
    for (x, y) in [(11, 5), (12, 6), (5, 10), (6, 11), (12, 12), (9, 9)]: s.p(x, y, STONE[3])
    for (x, y) in [(11, 4), (4, 10), (12, 11)]: s.p(x, y, STONE[1])
    return s
reg('boulder', boulder(), 9, 16)
def pedestal():
    s = S(16, 20)
    s.rect(2, 10, 12, 9, STONE[2]); s.rect(2, 10, 3, 9, STONE[1]); s.rect(11, 10, 3, 9, STONE[3])
    s.rect(1, 8, 14, 3, STONE[1]); s.rect(1, 10, 14, 1, STONE[2])
    s.rect(1, 17, 14, 2, STONE[3])
    cu = s.ell(8, 6.5, 6, 2.6, RED[2]); s.p(5, 5, RED[0]); s.p(6, 5, RED[1])
    s.stamp(3, 0, ["..gg......", ".g..g.....", ".g..gggggg", "..gg....g.", "........gg"], {'g': GOLD[1]})
    s.p(4, 0, GOLD[0]); s.no.update({(x, y) for x in range(0, 16) for y in range(0, 5)} - set())
    return s
reg('pedestal', pedestal(), 8, 19)
def pedestal_e():
    # the same pedestal once its key is taken (the user's point 22, 31 Oct): the cushion bare, a dent where the key lay
    s = S(16, 20)
    s.rect(2, 10, 12, 9, STONE[2]); s.rect(2, 10, 3, 9, STONE[1]); s.rect(11, 10, 3, 9, STONE[3])
    s.rect(1, 8, 14, 3, STONE[1]); s.rect(1, 10, 14, 1, STONE[2])
    s.rect(1, 17, 14, 2, STONE[3])
    cu = s.ell(8, 6.5, 6, 2.6, RED[2]); s.p(5, 5, RED[0]); s.p(6, 5, RED[1])
    for x in range(8, 12): s.p(x, 6, RED[3])
    s.no.update({(x, y) for x in range(0, 16) for y in range(0, 5)} - set())
    return s
reg('pedestal_e', pedestal_e(), 8, 19)
def statue():
    s = S(14, 30)
    s.rect(1, 25, 12, 4, STONE[2]); s.rect(1, 25, 12, 1, STONE[1]); s.rect(1, 28, 12, 1, STONE[3])
    g = ['#e4e8ee', '#b4bac4', '#868e9a', '#5c626e']
    body = [(x, y) for y in range(13, 25) for x in range(4, 11)]
    s.shade(body, g, 0, 1, 2)
    hd = s.ell(7.5, 9.5, 3.4, 3.4, g[1]); s.shade(hd, g, 0, 1, 2)
    s.rect(4, 6, 7, 2, g[2]); s.p(7, 5, g[1])
    for y in range(0, 24): s.p(11, y, g[0] if y < 18 else g[2])
    s.rect(10, 17, 3, 1, g[2])
    return s
reg('statue', statue(), 7, 29)
def bones():
    s = S(18, 9)
    B = BONE
    s.line(1, 6, 7, 4, B[1]); s.p(0, 6, B[0]); s.p(8, 4, B[0])
    s.line(9, 7, 15, 6, B[2]); s.p(16, 6, B[1])
    s.line(5, 7, 10, 8, B[1])
    sk = s.ell(12.5, 3.5, 3, 2.8, B[1]); s.p(11, 3, EYE); s.p(13, 3, EYE); s.p(11, 1, B[0])
    return s
reg('bones', bones(), 9, 8)
def portcullis():
    s = S(40, 34, False)
    s.ell(20, 14, 18, 14, '#22130c', lambda x, y: y <= 14); s.rect(2, 14, 36, 20, '#22130c')
    s.ell(20, 14, 16.5, 12.5, '#000000', lambda x, y: y <= 14); s.rect(4, 14, 32, 20, '#0a0604')
    for x in range(6, 36, 4):
        for y in range(2, 22):
            if s.get(x, y) == '#000000' or s.get(x, y) == '#0a0604': s.p(x, y, '#5a606e' if y < 21 else '#8a92a0')
    for y in (8, 15):
        for x in range(4, 36):
            if s.get(x, y) in ('#000000', '#0a0604', '#5a606e'): s.p(x, y, '#454c5c')
    # arch stones
    import math
    for i in range(11):
        a = math.pi + i * math.pi / 10
        for rr in range(16, 20):
            x, y = 20 + math.cos(a) * rr, 14 + math.sin(a) * rr * .85
            s.p(x, y, CAPC[i % 3][0] if rr == 19 else CAPC[i % 3][1] if rr > 16 else CAPC[i % 3][2])
    for y in range(14, 34):
        for x in list(range(1, 4)) + list(range(36, 39)): s.p(x, y, CAPC[0][1] if x in (1, 36) else CAPC[0][2])
    return s
reg('portcullis', portcullis(), 20, 33)
def shadow(w):
    s = S(w, 5, False)
    s.ell(w / 2, 2.5, w / 2, 2.3, (10, 5, 2, 110))
    return s
reg('shadow', shadow(16), 8, 2); reg('shadow_s', shadow(12), 6, 2)

# ------------------------------------------------------------------ effects
def slash():
    s = S(20, 20, False)
    import math
    for i, rr in enumerate((9, 8, 7)):
        for k in range(30):
            a = -2.4 + k * 0.08
            if a > 0.35: break
            x, y = 10 + math.cos(a) * rr, 11 + math.sin(a) * rr
            col = ['#fffbe8', '#ffe9a8', '#f8c050'][i]
            if k < 6: col = ['#ffe9a8', '#f8c050', '#c88a20'][i]
            s.p(x, y, col); s.no.add((int(x), int(y)))
    return s
reg('slash', slash(), 10, 11)
def fireball():
    s = S(11, 9, False)
    s.stamp(0, 0, ["....aab....", "..aabbcb...", ".abbcccdc..", "abbccdddcb.", "abccddeddcb", "abbccdddcb.", ".abbcccdc..", "..aabbcb...", "....aab...."], {'a': (240, 80, 30, 120), 'b': FIRE[3], 'c': FIRE[2], 'd': FIRE[1], 'e': FIRE[0]})
    return s
reg('fireball', fireball(), 8, 4)
def burst():
    s = S(25, 21, False)
    import math
    r = random.Random(3)
    for y in range(21):
        for x in range(25):
            d = math.hypot((x - 12) / 1.15, y - 10)
            n = d + r.random() * 2.4
            if n < 3.5: s.p(x, y, FIRE[0])
            elif n < 6: s.p(x, y, FIRE[1])
            elif n < 8.2: s.p(x, y, FIRE[2])
            elif n < 10: s.p(x, y, FIRE[3])
            elif n < 11 and r.random() < .5: s.p(x, y, FIRE[4])
    return s
reg('burst', burst(), 12, 10)
def heal_ring():
    s = S(34, 14, False)
    import math
    for k in range(160):
        a = k / 160 * math.tau
        for rr, c in ((16, '#9affb0'), (12.5, '#5ae08a')):
            x, y = 17 + math.cos(a) * rr, 7 + math.sin(a) * rr * .38
            if rr < 13 and k % 10 < 5: continue
            s.p(x, y, c)
    for k in range(8):
        a = k / 8 * math.tau
        s.p(17 + math.cos(a) * 14.3, 7 + math.sin(a) * 14.3 * .38, '#e8fff0')
    return s
reg('heal_ring', heal_ring(), 17, 7)
def mote():
    s = S(5, 5, False); s.stamp(0, 0, ["..a..", "..b..", "abcba", "..b..", "..a.."], {'a': '#5ae08a', 'b': '#9affb0', 'c': '#ffffff'}); return s
reg('mote', mote(), 2, 2)
def spark():
    s = S(3, 3, False); s.stamp(0, 0, [".a.", "aba", ".a."], {'a': FIRE[2], 'b': FIRE[0]}); return s
reg('spark', spark(), 1, 1)
def arrow(col):
    s = S(11, 3, False); s.stamp(0, 0, ["f.........h", "fsssssssshH", "f.........h"], {'f': RED[1] if col else '#d8d0bc', 's': WOOD[0] if col else '#c8bc9e', 'h': STEEL[2], 'H': STEEL[1]}); return s
reg('arrow', arrow(1), 5, 1); reg('arrow_bone', arrow(0), 5, 1)

# ------------------------------------------------------------------ item icons 16x16
def icon(rows, key):
    s = S(16, 16); s.stamp(0, 0, rows, key); return s
ICONS = {}
ICONS['helm'] = icon([
"................", "........rr......", ".......rRr......", "....sssrrsss....", "...sAAAAAAaas...", "..sAAaaaaaamms..", "..sAaaaaaaamms..",
"..sAakkkkkkmms..", "..sAakkaakkmms..", "..sAaaakkaamms..", "..sAaaakkaamms..", "..sgggggggggggs.", "..sGggggggggggs.", "...ssssssssss...", "................", "................"],
 {'s': OUT, 'A': STEEL[0], 'a': STEEL[1], 'm': STEEL[2], 'k': '#1a1420', 'g': GOLD[1], 'G': GOLD[0], 'r': RED[1], 'R': RED[0]})
ICONS['chest'] = icon([
"................", "..ooo......ooo..", ".oAAaoooooomAmo.", ".oAaaAAaaaamamo.", "..oaAaaaaaaamo..", "..oAaggbbggamo..", "..oAagbBbbgamo..", "..oAaagbbgaamo..",
"..oAaaaggaaamo..", "..oAaaaaaaaamo..", "..oAaaaaaaammo..", "...oAaaaaaamo...", "...oggggggggo...", "....oooooooo....", "................", "................"],
 {'o': OUT, 'A': STEEL[0], 'a': STEEL[1], 'm': STEEL[2], 'g': GOLD[1], 'b': BLUE[1], 'B': BLUE[0]})
ICONS['gloves'] = icon([
"................", "....o.o.o.o.....", "...oAoAoAoAo....", "...oAoaoaoao....", "...oaoaoaoao.oo.", "...oaaaaaaaooAao", "...oAaaaaaaaoaao", "...oAaaaaaaaaamo",
"...oAaaaaaaaamo.", "...oaaaaaaaamo..", "...oaaaaaaammo..", "...ogggggggggo..", "...oGggggggggo..", "....ooooooooo...", "................", "................"],
 {'o': OUT, 'A': STEEL[0], 'a': STEEL[1], 'm': STEEL[2], 'g': GOLD[1], 'G': GOLD[0]})
ICONS['boots'] = icon([
"................", "...oooooo.......", "...oSSSSo.......", "...oAaamo.......", "...oaaamo.......", "...oLlllo.......", "...oLgllo.......", "...oLlllo.......",
"...oLlglloo.....", "...oLllllllo....", "...oLlllllllo...", "...oLllllllllo..", "...oddddddddddo.", "....oooooooooo..", "................", "................"],
 {'o': OUT, 'S': STEEL[2], 'A': STEEL[1], 'a': STEEL[2], 'm': STEEL[3], 'L': LEATH[0], 'l': LEATH[1], 'g': GOLD[1], 'd': LEATH[3]})
def ring(g1, g2, g3):
    return icon([
"................", "................", ".......oo.......", "......oABo......", ".....oAaBbo.....", "......obbo......", "....ooGggoo.....", "...oGgo..ogo....",
"..oGgo....ogo...", "..oGo......go...", "..oGo......go...", "..ogo.....oGo...", "...ogoo..oGo....", "....oogggoo.....", "......ooo.......", "................"],
 {'o': OUT, 'G': GOLD[0], 'g': GOLD[2], 'A': g1, 'a': g1, 'B': g2, 'b': g3})
ICONS['ring_b'] = ring('#c6e6ff', '#5aa0f0', '#1e4690')
ICONS['ring_r'] = ring('#ffd0cc', '#e04848', '#7a1424')
ICONS['amulet'] = icon([
"................", "..g..........g..", "..g..........g..", "...g........g...", "...g........g...", "....g......g....", ".....g....g.....", "......oooo......",
".....oGGGgo.....", "....oGpPppgo....", "....oGpPppgo....", "....oGppppgo....", ".....oGppgo.....", "......oGgo......", ".......oo.......", "................"],
 {'o': OUT, 'g': GOLD[2], 'G': GOLD[1], 'p': PURP[1], 'P': '#f0d8ff'})
ICONS['sword'] = icon([
"............ooo.", "...........oAao.", "..........oAamo.", ".........oAamo..", "........oAamo...", ".......oAamo....", "......oAamo.....", "..oo.oAamo......",
"..oGoAamo.......", "...oGamo........", "...ogGo.........", "..oLogGo........", ".oLo.ooGo.......", "obo....oo.......", ".o..............", "................"],
 {'o': OUT, 'A': STEEL[0], 'a': STEEL[1], 'm': STEEL[3], 'G': GOLD[0], 'g': GOLD[1], 'L': LEATH[2], 'b': BLUE[1]})
ICONS['axe'] = icon([
"......oo........", ".....oAAo..oo....", "....oAaaaooaAo...", "...oAaaaaogaaAo..", "...oAaaaoggoaAo..", "...oAaaogGgoaao..", "....oaaogrgoaao..", ".....ooogggoAo...",
"......oogwgoo....", ".......ooWo.....", "........oWo.....", ".........oWo....", "..........oWo...", "...........oWo..", "............oo..", "................"],
 {'o': OUT, 'A': STEEL[0], 'a': STEEL[1], 'G': GOLD[0], 'g': GOLD[1], 'r': RED[1], 'w': WOOD[0], 'W': WOOD[2]})
ICONS['shield'] = icon([
"................", "..oooooooooooo..", "..obbbbbbbbbbo..", "..obgBBBBBBgbo..", "..obBGBBBBGBbo..", "..obBBGBBGBBbo..", "..obBBBGGBBBbo..", "..obBBBGGBBBbo..",
"..obBBGBBGBBbo..", "...obGBBBBGbo...", "...obBBBBBBbo...", "....obBBBBbo....", ".....obBBbo.....", "......obbo......", ".......oo.......", "................"],
 {'o': OUT, 'b': GOLD[2], 'B': BLUE[1], 'G': GOLD[0], 'g': GOLD[1]})
ICONS['horn'] = icon([
"................", "................", ".............oo.", "............oWWo", "...........oWwWo", "..........oCcWo.", ".........oCcco..", "........oCcco...",
".......oCcgo....", "......oCccgo....", "....ooCccgo.....", "..ooCcccgo......", ".oCccccoo.......", ".oCcco..........", "..ooo...........", "................"],
 {'o': OUT, 'C': BONE[0], 'c': BONE[2], 'g': GOLD[1], 'W': WOOD[2], 'w': WOOD[0]})
ICONS['staff'] = icon([
"..........ooo...", ".........oFFfo..", "........oFffcfo.", "........ofcccfo.", "........ogfcfgo.", ".........ogggo..", "........oWo.....", ".......oWo......",
"......oWo.......", ".....oWo........", "....oWo.........", "...oWo..........", "..oWo...........", ".oWo............", ".oo.............", "................"],
 {'o': OUT, 'F': FIRE[1], 'f': FIRE[2], 'c': FIRE[3], 'g': GOLD[1], 'W': WOOD[1]})
ICONS['bow'] = icon([
"................", "....oo..........", "...oWWo.........", "...oWwoo........", "....oWo.s.......", "....oWo..s......", ".....oWo..s.....", ".....oWo...s....",
".....oWo...s....", ".....oWo..s.....", "....oWo..s......", "....oWo.s.......", "...oWwoo........", "...oWWo.........", "....oo..........", "................"],
 {'o': OUT, 'W': WOOD[1], 'w': WOOD[0], 's': CLOTH[1]})
ICONS['mace'] = icon([
"................", "..........o.o...", ".........oAoAo..", "........oAaAamo.", ".........oaamo..", "........oAmmmo..", ".........oAmo...", "........oGo.o...",
".......oWo......", "......oWo.......", ".....oWo........", "....oWo.........", "...oWo..........", "..oGo...........", "...o............", "................"],
 {'o': OUT, 'A': STEEL[0], 'a': STEEL[1], 'm': STEEL[3], 'G': GOLD[1], 'W': WOOD[2]})
ICONS['quiver'] = icon([
"......r.r.r.....", ".....rRrRrRr....", "......s.s.s.....", "....oos.s.soo...", "...oLLLLLLLLlo..", "...oLllllllllo..", "...oLggggggglo..", "...oLllllllllo..",
"...oLllllllllo..", "...oLllllllllo..", "...oLggggggglo..", "...oLllllllllo..", "...oLllllllldo..", "....oddddddddo..", ".....oooooooo...", "................"],
 {'o': OUT, 'r': RED[2], 'R': RED[0], 's': WOOD[0], 'L': LEATH[0], 'l': LEATH[1], 'd': LEATH[3], 'g': GOLD[1]})
ICONS['tome'] = icon([
"................", "................", "...ooooooooooo..", "..oPPPPPPPPPPpo.", "..oPpppppppppPo.", "..oPpgggggggpPo.", "..oPpgGggggGpPo.", "..oPpggGGGgPpPo.",
"..oPpgggGggppPo.", "..oPpgggggggpPo.", "..oPpppppppppPo.", "..oPPPPPPPPPPpo.", "..occcccccccccco", "...ooooooooooooo", "................", "................"],
 {'o': OUT, 'P': PURP[2], 'p': PURP[1], 'g': PURP[3], 'G': GOLD[1], 'c': CLOTH[1]})
ICONS['trinket'] = icon([            # a carved bone die on a cord
"......gg........", ".....g..g.......", ".....g..g.......", "......gg........", "......oo........", "....ooCCoo......", "...oCCCCCCo.....", "..oCrCCCCrCoo...",
"..oCCCCCCCCcco..", "..oCCCrCCCcrco..", "..oCrCCCCCcco...", "..oCCCCCCrcco...", "...ocCCCCcco....", "....ooccco......", "......ooo.......", "................"],
 {'o': OUT, 'C': BONE[1], 'c': BONE[2], 'r': RED[1], 'g': GOLD[2]})
for k, v in ICONS.items(): reg('ic_' + k, v, 8, 8)

# skill icons 16x16 (emblems drawn on a dark plate in the UI)
SK = {}
SK['cleave'] = icon(["................", "..........oooo..", ".........oAAAo..", "........oAaao...", ".......oAaao....", "......oAaao.....", "..oo.oAaao......", "..oYooAao.......",
"...oYoao........", "...oYYo.........", "..oYYYYo........", ".oYYo.oYo.......", ".oYo...oo.......", "..o.............", "................", "................"], {'o': OUT, 'A': STEEL[0], 'a': STEEL[2], 'Y': '#ffe08a'})
SK['slam'] = ICONS['shield']
SK['warcry'] = icon(["................", "................", ".........o..y...", "........oAo..y..", ".......oAao.y.y.", "...oooaAaao..y..", "...oAAAaaao.y..y", "...oAaaaaao..y..",
"...oAaaaaao.y..y", "...ooooaaao..y..", ".......oaao.y.y.", "........oao..y..", ".........o..y...", "................", "................", "................"], {'o': OUT, 'A': GOLD[0], 'a': GOLD[2], 'y': '#fff4b0'})
SK['taunt'] = icon(["................", ".......oo.......", "......oRRo......", "......oRro......", "......oRro......", "......oRro......", "......oRro......", "......oRro......",
"......oRro......", ".......oo.......", "................", ".......oo.......", "......oRro......", ".......oo.......", "................", "................"], {'o': OUT, 'R': RED[0], 'r': RED[1]})
SK['bulwark'] = icon(["................", ".......oo.......", ".....ooAAoo.....", "...ooAAaaaaoo...", "...oAaaaaaaamo..", "...oAaaaaaaamo..", "...oAaaggaaamo..", "...oAagGGgaamo..",
"...oAaaggaaamo..", "....oAaaaaamo...", "....oAaaaaamo...", ".....oAaaamo....", "......oAamo.....", ".......oo.......", "................", "................"], {'o': OUT, 'A': STEEL[0], 'a': STEEL[1], 'm': STEEL[3], 'g': GOLD[1], 'G': GOLD[0]})
SK['oath'] = icon(["................", ".......oo.......", "......oGGo......", "......oGgo......", ".oooooGGggoooo..", ".oGGGGGgggggggo.", "..oGGgggggggoo..", "...oogggggoo....",
"....oGggggo.....", "...oGggoggo.....", "...oGgo.ogo.....", "..oGgo...ogo....", "..ooo.....oo....", "................", "................", "................"], {'o': OUT, 'G': '#fff6c0', 'g': GOLD[1]})
for k, v in SK.items(): reg('sk_' + k, v, 8, 8)

# tab icons 13x13, single colour (tinted in the page)
def tab(rows):
    s = S(13, 13, False); s.stamp(0, 0, rows, {'x': '#ffffff'}); return s
TABS = {
 'guild': ["......x......", "....xxxxx....", "..xxx...xxx..", ".xx.......xx.", "x...........x", ".x..xxxxx..x.", ".x..x...x..x.", ".x..x...x..x.", ".x..x.x.x..x.", ".x..x...x..x.", ".x..x...x..x.", ".xxxxxxxxxxx.", "............."],
 'heroes': [".....xxx.....", "....x...x....", "...x.....x...", "...x.....x...", "...x.....x...", "....x...x....", ".....xxx.....", ".............", "...xxxxxxx...", "..x.......x..", ".x.........x.", ".x.........x.", ".xxxxxxxxxxx."],
 'quests': ["..xxxxxxx....", "..x.....xx...", "..x.....x.x..", "..x.....xxxx.", "..x.xxxx...x.", "..x........x.", "..x.xxxxxx.x.", "..x........x.", "..x.xxxxxx.x.", "..x........x.", "..x.xxx....x.", "..x........x.", "..xxxxxxxxxx."],
 'delve': [".............", ".....xxx.....", "...xx...xx...", "..x.......x..", ".x.........x.", ".x..xxxxx..x.", ".x.x.....x.x.", ".x.x.xxx.x.x.", ".x.x.x.x.x.x.", ".x.x.x.x.x.x.", ".x.x.x.x.x.x.", ".xxxxxxxxxxx.", "............."],
 'market': [".............", "....xxxxx....", "...x.....x...", "...x.....x...", ".xxxxxxxxxxx.", ".x.........x.", ".x.........x.", "..x.......x..", "..x...x...x..", "..x.......x..", "..x.......x..", "...xxxxxxx...", "............."]}
for k, v in TABS.items(): reg('tab_' + k, tab(v), 6, 6)

# small loot on the floor
def floor_axe():
    s = S(14, 10); s.stamp(0, 0, [
"..AAo.........", ".AaaaAo.......", ".AaaaAWWWWWWW.", ".AaarGgWWwwWW.", ".AaaaAo.......", "..AAo........."], {'A': STEEL[0], 'a': STEEL[1], 'o': STEEL[3], 'W': WOOD[2], 'w': WOOD[0], 'G': GOLD[0], 'g': GOLD[1], 'r': RED[1]}); return s
reg('loot_axe', floor_axe(), 7, 5)
def floor_amulet():
    s = S(8, 9); s.stamp(0, 0, ["g......g", ".g....g.", "..gooG..", ".oGPpGo.", ".oGppGo.", "..oGGo..", "...oo..."], {'g': GOLD[2], 'G': GOLD[1], 'o': OUT, 'P': '#f0d8ff', 'p': PURP[1]}); return s
reg('loot_amulet', floor_amulet(), 4, 4)

exec(open('/home/claude/ironquill/tools/art/ui_sprites.py').read())
exec(open('/home/claude/ironquill/tools/art/iso_sprites.py').read())
exec(open('/home/claude/ironquill/tools/art/heroes2.py').read())
exec(open('/home/claude/ironquill/tools/art/heroes3.py').read())
exec(open('/home/claude/ironquill/tools/art/bosses3.py').read())
exec(open('/home/claude/ironquill/tools/art/heroes4.py').read())
exec(open('/home/claude/ironquill/tools/art/furnish.py').read())
exec(open('/home/claude/ironquill/tools/art/hallart.py').read())
exec(open('/home/claude/ironquill/tools/art/monsters.py').read())
exec(open('/home/claude/ironquill/tools/art/infirmary.py').read())
exec(open('/home/claude/ironquill/tools/art/townsfolk.py').read())
exec(open('/home/claude/ironquill/tools/art/flora.py').read())
exec(open('/home/claude/ironquill/tools/art/dress.py').read())
exec(open('/home/claude/ironquill/tools/art/polish.py').read())    # the polish sweep (30 Oct): redraws the earliest flat props
exec(open('/home/claude/ironquill/tools/art/gear5.py').read())     # last, so the older sprites keep their places
exec(open('/home/claude/ironquill/tools/art/household.py').read())  # the household of the Guild Quarter (iq-m5-041), after gear5 so nothing moves
exec(open('/home/claude/ironquill/tools/art/gear6.py').read())     # gloves and boots on the heroes (iq-m5-063), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/classes66.py').read())  # the new callings (iq-m5-066), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/world67.py').read())    # the dungeons' settings' walls and the other monster families (iq-m5-067), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/world67d.py').read())   # the newer families redrawn on their own canvases, and their masters' great forms appended (iq-m5-067d)
exec(open('/home/claude/ironquill/tools/art/monsters80.py').read())  # every monster redrawn more realistically on a taller grid, the older families' masters' great forms appended (iq-m5-080)
exec(open('/home/claude/ironquill/tools/art/heroes82.py').read())   # heroes, people and gear redrawn at the monsters' realism (iq-m5-082), last so nothing moves (run it after any later monster file)
exec(open('/home/claude/ironquill/tools/art/bestiary81.py').read())  # ten new monster families and the beasts' and crawlers' masters drawn at their own size (iq-m5-081), appended after the heroes (iq-m5-082) so neither set moves
exec(open('/home/claude/ironquill/tools/art/grand126.py').read())   # the grand dungeons' set pieces (iq-m5-126), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/epic190.py').read())    # the epic quests' foes and great beasts (E4), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/follow194.py').read())  # the Long Hunt's frost elk (iq-m5-192), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/backs191.py').read())   # true back views of every hero layer and the people (iq-m5-195), appended last so nothing moves
exec(open('/home/claude/ironquill/tools/art/gear182.py').read())    # the generic legendaries and ancestrals by base (iq-m5-199), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/armour242.py').read())  # armour by type: bodies, helms, gloves and boots for every calling (iq-m5-242), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/sets217.py').read())    # the item sets' trims, icons and floor sprites (iq-m5-217), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/backs238.py').read())   # a champion's crown seen from behind (iq-m5-261), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/raid276.py').read())    # raiders' kits: hoods, blackened plate, masks and dark cloaks, front and back (iq-m5-276), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/beasts277.py').read())  # the great beasts at their own sizes (iq-m5-277, M6.2), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/sets305.py').read())    # sets look the part: the set trims for every calling of a set's type and the full-set marks (iq-m5-305), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/forms319.py').read())   # the paths' higher forms: crests, mantles, masks, cowls and the rest, front and back (iq-m5-319), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/family321.py').read())  # the Master Emeritus's family: Jasmine and Jovane, pale, front and back (iq-m5-321), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/great330b.py').read())  # the epic families' masters at their own size, front and back (iq-m5-330b), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/canines330c.py').read())  # the dogs and wolves redrawn as real canines in their own boxes (iq-m5-330c), replaced in place so nothing moves
exec(open('/home/claude/ironquill/tools/art/beasts333b.py').read())  # the great beasts and the giants beyond the lair redrawn in three dimensions, front and back (iq-m5-333b): fronts replaced in place, the beasts' backs appended, last so nothing moves
exec(open('/home/claude/ironquill/tools/art/kit334t.py').read())  # the kit's rope and antidote icons (iq-m5-334t), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/phoenix337.py').read())  # the phoenix: the Emberling, the grown bird, the Undying Flame, its prizes and its ash nest (iq-m5-337f), appended last so nothing moves
exec(open('/home/claude/ironquill/tools/art/north352.py').read())  # the north's own people in its dress (iq-m5-352), last so nothing moves
exec(open('/home/claude/ironquill/tools/art/statue410.py').read())  # the statue as a standing stone effigy on a stepped plinth, weathered (15 Dec, the owner: it read as a person on a bench), replaced in place so nothing moves
# ------------------------------------------------------------------ pack the atlas
names = list(SPR.keys())
pad = 1; x = y = rowh = 0; W = 512; meta = {}
for n in names:
    im, ax, ay = SPR[n]
    if x + im.width + pad > W: x = 0; y += rowh + pad; rowh = 0
    meta[n] = [x, y, im.width, im.height, ax, ay]
    x += im.width + pad; rowh = max(rowh, im.height)
atlas = Image.new('RGBA', (W, y + rowh + 1), (0, 0, 0, 0))
for n in names: atlas.paste(SPR[n][0], tuple(meta[n][:2]))
atlas.save('/home/claude/ironquill/assets/atlas.png')
open('/home/claude/ironquill/src/gfx/atlas-meta.js', 'w').write('export const META = ' + json.dumps(meta) + ';\n' + ('/* the people\'s tones, faces, hair, beards, which headgear covers what (tools/art/heroes82.py, iq-m5-082) */\nexport const HERO_ART = ' + json.dumps(_H82_META, sort_keys=True) + ';\n' if '_H82_META' in globals() else ''))
# contact sheet for review, 6x
sheet = atlas.resize((atlas.width * 4, atlas.height * 4), Image.NEAREST)
bg = Image.new('RGBA', sheet.size, (60, 46, 38, 255)); bg.alpha_composite(sheet); bg.save('/home/claude/ironquill/tools/art/sheet_x4.png')
print(len(names), atlas.size)
# After this script, a full rebuild must run two standalone scripts on the repo, in this order, each once:
#   python3 tools/art/armoury353.py <repo>   (the Armoury's sets, uniques, named pieces and bases, iq-m5-353)
#   python3 tools/art/relight345.py <repo>   (flat equipment faces relit, iq-m5-345; a second run would light twice)
#   python3 tools/art/north9b.py <repo>      (the north's ten flattest figures lit, N9b; after northref368.py; a second run would light twice)
# The committed atlas was combined by its META (each branch's new or redrawn sprites laid in free space, nothing moved).
