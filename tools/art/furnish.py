# Room furnishings: crypt, library, armoury, shrine, guard post, vault dressing, floor decals and wall details.
# Exec'd inside sprites.py after iso_sprites.py. Props named f_* are anchored at the centre of their floor tile
# (draw at the tile centre, no offset). Decals named d_* are anchored at the tile's top vertex and lie flat.
import math, random

def P_(O, u, v, z):
    return int(round(O[0] + (u - v) * 16)), int(round(O[1] + (u + v) * 8 - z))

def solid(s, O, boxes):
    """paint iso boxes (u0, v0, z0, w, d, h, paint) back to front; paint(face, u, v, z) -> colour or None.
    faces: t = top, l = front-left (+v side), r = front-right (+u side); u, v, z are local to the box"""
    ox, oy = O
    for (u0, v0, z0, w, d, h, paint) in boxes:
        for y in range(s.h):
            for x in range(s.w):
                X = (x + .5 - ox) / 16; Y = (y + .5 - oy) / 8
                zt = z0 + h; sm = Y + zt / 8; u = (sm + X) / 2; v = (sm - X) / 2
                if u0 <= u <= u0 + w and v0 <= v <= v0 + d:
                    c = paint('t', u - u0, v - v0, h)
                    if c: s.p(x, y, c)
                    continue
                v = v0 + d; u = X + v; z = (u + v - Y) * 8
                if u0 <= u <= u0 + w and z0 <= z <= z0 + h:
                    c = paint('l', u - u0, d, z - z0)
                    if c: s.p(x, y, c)
                    continue
                u = u0 + w; v = u - X; z = (u + v - Y) * 8
                if v0 <= v <= v0 + d and z0 <= z <= z0 + h:
                    c = paint('r', w, v - v0, z - z0)
                    if c: s.p(x, y, c)

def flat(ramp):
    return lambda f, u, v, z: ramp[0] if f == 't' else ramp[1] if f == 'l' else ramp[2]

def mk(name, h, boxes, extra=None, solid_=True, w=34):
    s = S(w, h + 19); O = (w // 2, h + 1)
    solid(s, O, boxes)
    if extra: extra(s, O)
    reg(name, s, O[0], O[1] + 8)

DARKW = ['#8a5a34', '#6a4226', '#4e2e1a', '#34200f']
OAK = ['#a87446', '#865632', '#663e22', '#442814']
GRAN = ['#9c98a2', '#7e7a86', '#62606a', '#46444e']
MARB = ['#c8c4cc', '#a9a5b0', '#8a8692', '#66626e']
CLAY = ['#d08a5a', '#a8643a', '#7c4424', '#522a14']
BRONZE = ['#e0b060', '#b8863a', '#8a5e22', '#5a3a12']
IRON = ['#9aa0ac', '#6c7280', '#4a4f5c', '#2e323c']
CRIM = ['#d0444a', '#a42a34', '#741c26', '#4a1018']
STRAW = ['#e8cc78', '#c8a452', '#9a7a34']
BLANK = ['#6a7ab0', '#4c5a8c', '#36406a']

def wood_paint(R, grain=.18, along='u'):
    def p(f, u, v, z):
        base = R[0] if f == 't' else R[1] if f == 'l' else R[2]
        if f == 't':
            k = v if along == 'u' else u
            if (k / grain) % 1 < .14: return R[2] if base == R[0] else R[3]
        else:
            if int(z) % 5 == 0: return R[min(3, R.index(base) + 1)]
        return base
    return p
def stone_paint(R, course=5):
    def p(f, u, v, z):
        base = R[0] if f == 't' else R[1] if f == 'l' else R[2]
        if f == 't':
            if ((u * 5) % 1 < .08) or ((v * 4) % 1 < .1): return R[min(3, R.index(base) + 1)]
            return base
        row = int(z // course); off = .5 if row % 2 else 0
        along = (u if f == 'l' else v) * 3 + off
        if z % course < 1 or along % 1 < .09: return R[3]
        return base
    return p

# ---------------- crypt
def coffin(open_=False):
    def extra(s, O):
        if not open_:
            for z in range(0, 3):
                pass
            a = P_(O, .5, .5, 10); s.rect(a[0] - 1, a[1] - 3, 2, 7, BRONZE[1]); s.rect(a[0] - 3, a[1] - 1, 6, 2, BRONZE[1]); s.p(a[0] - 1, a[1] - 3, BRONZE[0])
        else:
            for (u, v) in ((.32, .5), (.45, .48), (.6, .52)):
                x, y = P_(O, u, v, 6); s.p(x, y, BONE[1]); s.p(x + 1, y, BONE[2])
            x, y = P_(O, .26, .5, 6); s.rect(x - 1, y - 1, 3, 2, BONE[0]); s.p(x, y, '#2a2018')
    boxes = [(.14, .3, 0, .72, .4, 7, wood_paint(DARKW))]
    if not open_:
        boxes.append((.16, .32, 7, .68, .36, 2, wood_paint(OAK)))
    else:
        boxes[0] = (.14, .3, 0, .72, .4, 7, lambda f, u, v, z: '#1a120c' if (f == 't' and .05 < u < .67 and .05 < v < .35) else wood_paint(DARKW)(f, u, v, z))
        boxes.insert(0, (.2, .7, 0, .66, .2, 3, wood_paint(OAK)))
    mk('f_coffin_open' if open_ else 'f_coffin', 14, boxes, extra)
coffin(); coffin(True)

def sarc(open_=False):
    def lid(f, u, v, z):
        if f == 't':
            # carved effigy: head, folded hands, body, in pale marble on a darker lid
            if math.hypot((u - .16) * 1.4, v - .29) < .09: return MARB[0]
            if .24 < u < .78 and abs(v - .29) < .11 - (u - .24) * .06: return MARB[1] if abs(v - .29) > .05 else MARB[0]
            if .36 < u < .44 and abs(v - .29) < .14: return GOLD[2]
            return GRAN[1] if (u < .04 or u > .84 or v < .04 or v > .54) else GRAN[0]
        return GRAN[1] if f == 'l' else GRAN[2]
    boxes = [(.04, .2, 0, .92, .62, 3, stone_paint(GRAN)), (.08, .24, 3, .84, .54, 9, stone_paint(GRAN, 4))]
    def extra(s, O):
        for u in (.2, .5, .78):
            x, y = P_(O, u, .78, 7); s.p(x, y, GRAN[3]); s.p(x, y - 1, GRAN[0])
    if open_:
        boxes[1] = (.08, .24, 3, .84, .54, 9, lambda f, u, v, z: ('#14100e' if (.08 < u < .76 and .08 < v < .46) else GRAN[0]) if f == 't' else stone_paint(GRAN, 4)(f, u, v, z))
        boxes.append((.02, .84, 0, .9, .15, 3, lambda f, u, v, z: GRAN[0] if f == 't' else GRAN[1] if f == 'l' else GRAN[2]))
        def extra2(s, O):
            extra(s, O)
            for (u, v) in ((.3, .4), (.45, .36), (.6, .42)):
                x, y = P_(O, u, v, 12); s.p(x, y, BONE[1]); s.p(x + 1, y, BONE[2])
            x, y = P_(O, .2, .38, 12); s.rect(x - 1, y - 1, 3, 2, BONE[0]); s.p(x, y, '#2a2018')
        mk('f_sarc_open', 20, boxes, extra2); return
    boxes.append((.06, .22, 12, .88, .58, 3, lid))
    mk('f_sarc', 20, boxes, extra)
sarc(); sarc(True)

def urn(broken=False, big=1.0, name='f_urn', glaze=CLAY):
    s = S(34, 34); O = (17, 17)
    if not broken:
        cx, base = 17, 25
        rb = 5.2 * big
        pts = s.ell(cx, base - 7 * big, rb, 6.5 * big, glaze[1])
        s.shade(pts, [glaze[0], glaze[1], glaze[2]])
        s.rect(int(cx - 2 * big), int(base - 15 * big), int(4 * big) + 1, 3, glaze[2])
        s.rect(int(cx - 3 * big), int(base - 16 * big), int(6 * big) + 1, 2, glaze[1]); s.p(int(cx - 3 * big), int(base - 16 * big), glaze[0])
        for x in range(int(cx - rb) + 1, int(cx + rb)):
            y = int(base - 8 * big);
            if s.get(x, y): s.p(x, y, glaze[3] if x % 3 else BRONZE[1])
        s.rect(int(cx - 2), base - 1, 5, 1, glaze[3])
        s.p(int(cx - rb + 2), int(base - 10 * big), '#f0c8a0')
    else:
        r = random.Random(5)
        for k in range(7):
            x, y = 9 + r.randint(0, 15), 20 + r.randint(0, 6)
            s.rect(x, y, r.randint(2, 3), 2, glaze[r.randint(1, 2)]); s.p(x, y, glaze[0])
        s.ell(17, 25, 4, 1.6, '#3a2a1e')
        for k in range(3): s.p(14 + k * 3, 24, BONE[2])
    reg(name, s, 17, 25)
urn(); urn(True, name='f_urn_broken')
urn(big=.75, name='f_urn_s', glaze=BRONZE); urn(True, name='f_urn_s_broken', glaze=BRONZE)

def skulls():
    s = S(34, 30)
    r = random.Random(9)
    pos = [(11, 24), (17, 25), (23, 24), (14, 20), (20, 20), (17, 16)]
    for (x, y) in pos:
        pts = s.ell(x, y, 3.2, 2.8, BONE[1]); s.shade(pts, [BONE[0], BONE[1], BONE[2]])
        s.p(x - 1, y, '#2a2018'); s.p(x + 1, y, '#2a2018'); s.p(x, y + 2, BONE[3])
    reg('f_skulls', s, 17, 27)
skulls()

def candelabra():
    s = S(20, 40)
    s.rect(9, 12, 2, 24, IRON[2]); s.p(9, 12, IRON[0])
    s.rect(6, 35, 8, 2, IRON[2]); s.rect(5, 36, 10, 1, IRON[3]); s.p(6, 35, IRON[1])
    s.rect(3, 13, 14, 1, IRON[2]); s.p(3, 12, IRON[1]); s.p(16, 12, IRON[1])
    for x in (3, 9, 16):
        s.rect(x, 7, 2, 5, CLOTH[1]); s.p(x, 7, CLOTH[0])
    s.no.update({(x, y) for x in range(20) for y in range(0, 7)})
    reg('f_candelabra', s, 10, 37)
candelabra()

def dead(looted=False):
    s = S(36, 22, True)
    # cloak spread on the floor
    pts = s.ell(16, 13, 10, 4.2, '#5a4a3e'); s.shade(pts, ['#6e5c4c', '#5a4a3e', '#44382e'])
    # skull and ribs
    sk = s.ell(9, 10, 2.8, 2.4, BONE[1]); s.shade(sk, [BONE[0], BONE[1], BONE[2]]); s.p(9, 10, '#2a2018'); s.p(10, 10, '#2a2018')
    for k in range(4):
        s.rect(12 + k * 2, 11, 1, 3, BONE[2]); s.p(12 + k * 2, 11, BONE[0])
    s.line(20, 13, 27, 15, BONE[2]); s.line(20, 14, 26, 18, BONE[2])
    # sword beside
    s.line(6, 17, 18, 19, IRON[1]); s.p(6, 17, IRON[0]); s.rect(16, 18, 1, 3, BRONZE[1])
    # backpack
    if not looted:
        b = s.ell(27, 9, 4.6, 3.6, LEATH[1]); s.shade(b, [LEATH[0], LEATH[1], LEATH[2]]); s.rect(25, 8, 5, 1, LEATH[3]); s.p(27, 9, BRONZE[0])
    else:
        b = s.ell(28, 11, 4.4, 2.2, LEATH[2]); s.shade(b, [LEATH[1], LEATH[2], LEATH[3]]); s.rect(26, 10, 4, 1, '#1e140c')
        s.p(31, 14, CLOTH[2]); s.p(32, 14, CLOTH[2])
    reg('f_dead_looted' if looted else 'f_dead', s, 17, 14)
dead(); dead(True)

def goldpile():
    s = S(30, 22)
    pts = s.ell(15, 15, 11, 5, GOLD[2]); s.shade(pts, [GOLD[0], GOLD[1], GOLD[2]])
    pts = s.ell(14, 12, 7, 4, GOLD[1]); s.shade(pts, [GOLD[0], GOLD[1], GOLD[2]])
    r = random.Random(3)
    for k in range(16):
        x, y = r.randint(6, 23), r.randint(9, 18)
        if s.get(x, y): s.p(x, y, GOLD[0] if r.random() < .5 else GOLD[3])
    s.rect(18, 7, 3, 4, '#c03a3a'); s.p(18, 7, '#ff8a8a')     # a ruby in the heap
    reg('f_gold', s, 15, 16)
goldpile()

# ---------------- library
def bookcase(face):
    rr = random.Random(11 if face == 'l' else 12)
    cols = [RED[1], BLUE[1], GOLD[2], '#5aa060', PURP[1], '#c9b48a', '#8a5a3a']
    spines = {}
    def p(f, u, v, z):
        base = wood_paint(DARKW)(f, u, v, z)
        if f == face:
            k = u if face == 'l' else v
            if .05 < k < .85 and 2 < z < 30:
                shelf = int((z - 2) // 9); zz = (z - 2) % 9
                if zz < 1.2: return DARKW[0]
                key = (shelf, int(k * 24))
                if key not in spines: spines[key] = (rr.choice(cols), rr.randint(4, 8), rr.random() < .1)
                c, hgt, gap = spines[key]
                if gap: return '#1c120a'
                return c if zz < hgt else '#1c120a'
        return base
    if face == 'l': box = [(.05, .55, 0, .9, .35, 31, p)]
    else: box = [(.55, .05, 0, .35, .9, 31, p)]
    mk('f_bookcase_' + face, 32, box)
bookcase('l'); bookcase('r')

def lectern():
    def extra(s, O):
        x, y = P_(O, .5, .5, 14)
        s.rect(x - 6, y - 3, 6, 4, CLOTH[1]); s.rect(x, y - 3, 6, 4, CLOTH[0]); s.p(x, y - 3, CLOTH[3])
        for k in range(3): s.rect(x - 5, y - 2 + k, 4, 1, CLOTH[2] if k % 2 else CLOTH[1]); s.rect(x + 1, y - 2 + k, 4, 1, CLOTH[2] if k % 2 == 0 else CLOTH[1])
        s.rect(x + 3, y - 1, 1, 6, RED[1])
    mk('f_lectern', 16, [(.4, .4, 0, .2, .2, 11, flat(OAK)), (.3, .32, 11, .4, .36, 3, wood_paint(OAK))], extra)
lectern()

def desk():
    def extra(s, O):
        x, y = P_(O, .35, .45, 9); s.rect(x - 3, y - 1, 6, 3, CLOTH[0]); s.p(x - 2, y, CLOTH[2]); s.p(x, y, CLOTH[2])
        x, y = P_(O, .7, .4, 9); s.rect(x, y - 2, 2, 2, '#1a1a24'); s.p(x + 1, y - 5, CLOTH[1]); s.line(x + 1, y - 2, x + 3, y - 6, CLOTH[0])
        x, y = P_(O, .55, .65, 9); s.rect(x, y - 5, 2, 5, CLOTH[1]); s.p(x, y - 5, CLOTH[0])
    legs = [(u, v, 0, .07, .07, 8, flat(DARKW)) for u in (.12, .8) for v in (.22, .7)]
    mk('f_desk', 14, legs + [(.1, .2, 8, .8, .6, 2, wood_paint(OAK))], extra)
desk()

# ---------------- shrine
def altar():
    def cloth(f, u, v, z):
        base = stone_paint(MARB, 4)(f, u, v, z)
        if (f == 't' and .3 < u < .55) or (f == 'l' and .3 < u < .55 and z > 3): return CRIM[0] if f == 't' else CRIM[1] if z > 5 else (BRONZE[1] if z > 4 else CRIM[2])
        return base
    def extra(s, O):
        for (u, v) in ((.18, .3), (.75, .3)):
            x, y = P_(O, u, v, 12); s.rect(x, y - 5, 2, 5, CLOTH[1]); s.p(x, y - 5, CLOTH[0])
        x, y = P_(O, .45, .4, 12); s.rect(x - 1, y - 4, 4, 2, GOLD[1]); s.rect(x, y - 2, 2, 2, GOLD[2]); s.p(x - 1, y - 4, GOLD[0])
    mk('f_altar', 22, [(.05, .15, 0, .9, .7, 2, stone_paint(GRAN)), (.1, .2, 2, .8, .55, 10, cloth)], extra)
altar()

# ---------------- guard post / barracks
def bunk():
    def p(f, u, v, z):
        if f == 't' and z >= 6:
            if u < .18: return CLOTH[0] if f == 't' else CLOTH[1]
            if u > .45: return BLANK[0] if (int(u * 20) + int(v * 10)) % 3 else BLANK[1]
            return STRAW[0]
        return wood_paint(OAK)(f, u, v, z)
    def blanket_side(f, u, v, z):
        if u > .45 and z > 2: return BLANK[1] if f == 'l' else BLANK[2]
        return STRAW[1] if f == 'l' else STRAW[2]
    mk('f_bunk', 10, [(.06, .25, 0, .88, .5, 4, wood_paint(DARKW)), (.08, .27, 4, .84, .46, 2, blanket_side), (.08, .27, 6, .84, .46, 0.01, p)])
bunk()

def table():
    def extra(s, O):
        x, y = P_(O, .35, .4, 10); s.rect(x, y - 3, 3, 3, '#c8c0b0'); s.p(x, y - 3, CLOTH[0]); s.p(x + 3, y - 2, '#c8c0b0')
        x, y = P_(O, .62, .55, 10); s.rect(x - 2, y - 1, 3, 2, CLOTH[0]); s.rect(x + 1, y, 3, 2, CLOTH[1]); s.p(x - 1, y, RED[1]); s.p(x + 2, y + 1, '#1a1a24')
        x, y = P_(O, .45, .7, 10); s.rect(x, y - 1, 2, 2, BONE[0]); s.p(x, y - 1, '#2a2a30')
    legs = [(u, v, 0, .08, .08, 9, flat(DARKW)) for u in (.16, .76) for v in (.16, .76)]
    mk('f_table', 14, legs + [(.12, .12, 9, .76, .76, 2, wood_paint(OAK))], extra)
table()

def stool():
    legs = [(u, v, 0, .06, .06, 5, flat(DARKW)) for u in (.36, .58) for v in (.36, .58)]
    mk('f_stool', 8, legs + [(.32, .32, 5, .36, .36, 2, flat(OAK))])
stool()

def barrels():
    s = S(34, 34)
    for (cx, base, sc) in ((12, 24, 1), (22, 27, 1), (17, 19, .9)):
        rx = 5 * sc
        for y in range(int(base - 13 * sc), base + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                t = (x - cx) / rx
                c = WOOD[0] if t < -.4 else WOOD[1] if t < .35 else WOOD[2]
                if (base - y) in (2, int(10 * sc)): c = IRON[2]
                s.p(x, y, c)
        top = s.ell(cx, base - 13 * sc, rx, 2.2, WOOD[1]);
        for (x, y) in top: s.p(x, y, WOOD[0] if (x + y) % 4 else WOOD[2])
        for x in range(int(cx - rx), int(cx + rx) + 1): s.p(x, base, WOOD[3])
    reg('f_barrels', s, 17, 27)
barrels()

def sacks():
    s = S(34, 26)
    for (cx, cy, rx, ry) in ((11, 19, 6, 4.5), (22, 20, 6.5, 4.5), (16, 13, 5.5, 4.2)):
        pts = s.ell(cx, cy, rx, ry, '#c8b48a'); s.shade(pts, ['#e2d0a8', '#c8b48a', '#a08c66'])
        s.rect(int(cx) - 1, int(cy - ry), 3, 2, '#8a7650')
    reg('f_sacks', s, 17, 22)
sacks()

def rubble():
    s = S(34, 26)
    for (cx, cy, rx, ry) in ((10, 20, 4, 3), (21, 19, 6, 4), (16, 15, 4.5, 3.4), (25, 22, 3, 2)):
        pts = s.ell(cx, cy, rx, ry, STONE[2]); s.shade(pts, [STONE[1], STONE[2], STONE[3]])
    x, y = 18, 6
    pil = [(x0, y0) for x0 in range(14, 22) for y0 in range(8, 16)]
    s.rect(14, 9, 8, 7, STONE[2]); s.rect(14, 9, 2, 7, STONE[1]); s.rect(20, 9, 2, 7, STONE[3]); s.rect(14, 8, 8, 1, STONE[0])
    reg('f_rubble', s, 17, 21)
rubble()

def rack():
    s = S(30, 34)
    s.rect(3, 6, 2, 24, WOOD[2]); s.rect(25, 6, 2, 24, WOOD[2]); s.rect(3, 9, 24, 2, WOOD[1]); s.rect(3, 26, 24, 2, WOOD[1])
    for k, (x, kind) in enumerate(((8, 'spear'), (13, 'sword'), (18, 'axe'), (22, 'spear'))):
        if kind == 'spear': s.rect(x, 2, 1, 27, WOOD[1]); s.rect(x - 1, 0, 3, 3, IRON[0])
        elif kind == 'sword': s.rect(x, 4, 2, 20, IRON[1]); s.p(x, 4, IRON[0]); s.rect(x - 2, 23, 6, 1, BRONZE[1]); s.rect(x, 24, 2, 4, LEATH[2])
        else: s.rect(x, 5, 1, 24, WOOD[1]); s.rect(x + 1, 5, 4, 6, IRON[1]); s.p(x + 4, 5, IRON[0])
    reg('f_rack', s, 15, 30)
rack()

# ---------------- floor decals (lie flat on the tile; anchor = top vertex)
def decal(name, fn, seed=1):
    s = S(34, 18, False); r = random.Random(seed)
    for y in range(18):
        for x in range(34):
            a, b = (x - 1 + .5 - 16) / 16, (y - 1 + .5) / 8
            u, v = (a + b) / 2, (b - a) / 2
            if not (.04 < u < .96 and .04 < v < .96): continue
            c = fn(u, v, r)
            if c: s.p(x, y, c)
    reg(name, s, 17, 1)
def blob(cx, cy, rad, col, jitter=.2, edge=None):
    def f(u, v, r):
        d = math.hypot(u - cx, v - cy) + math.sin(u * 23 + v * 17) * .03
        if d < rad * (1 - jitter * r.random()): return col if not edge or d < rad * .7 else edge
    return f
decal('d_stain', blob(.5, .5, .32, '#3a1e1e', .4, '#4a2a26'), 3)
decal('d_moss', lambda u, v, r: ('#4a6a3a' if r.random() < .5 else '#3a5a30') if (math.sin(u * 13) + math.cos(v * 11) > .9 and r.random() < .7) else None, 4)
decal('d_puddle', blob(.5, .55, .3, '#26323e', .1, '#344452'), 5)
decal('d_ash', blob(.5, .5, .34, '#2a2624', .5, '#3a3430'), 6)
def crack(u, v, r):
    for (a, b, c, d) in ((.2, .3, .55, .5), (.55, .5, .8, .45), (.55, .5, .6, .82)):
        t = max(0, min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
        if math.hypot(u - (a + t * (c - a)), v - (b + t * (d - b))) < .022: return '#26242a'
decal('d_crack', crack, 7)
def pebbles(u, v, r):
    for (a, b) in ((.3, .3), (.6, .4), (.45, .7), (.75, .75), (.2, .6)):
        dd = math.hypot(u - a, v - b)
        if dd < .07: return STONE[2] if dd > .03 else STONE[1]
decal('d_rubble', pebbles, 8)
def scattered_bones(u, v, r):
    for (a, b, c, d) in ((.2, .3, .45, .4), (.5, .6, .8, .55), (.3, .7, .35, .9)):
        t = max(0, min(1, ((u - a) * (c - a) + (v - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)))
        if math.hypot(u - (a + t * (c - a)), v - (b + t * (d - b))) < .03: return BONE[1] if t < .5 else BONE[2]
    if math.hypot(u - .65, v - .3) < .07: return BONE[0]
decal('d_bones', scattered_bones, 9)
def straw(u, v, r):
    k = math.sin(u * 40 + v * 7) + math.sin(v * 35 - u * 5)
    if math.hypot(u - .5, v - .5) < .42 and k > .6: return STRAW[0] if k > 1.2 else STRAW[1]
decal('d_straw', straw, 10)
def papers(u, v, r):
    for (a, b, ang) in ((.3, .35, .3), (.6, .55, -.4), (.45, .75, .1)):
        x, y = u - a, v - b; ca, sa = math.cos(ang), math.sin(ang)
        p, q = x * ca + y * sa, -x * sa + y * ca
        if abs(p) < .11 and abs(q) < .08: return CLOTH[1] if abs(q) < .06 and int(p * 60) % 3 else CLOTH[2]
decal('d_papers', papers, 11)
def rug(u, v, r):
    if .15 < v < .85:
        if v < .2 or v > .8 or u < .08 or u > .92: return GOLD[2]
        k = (abs(u - .5) * 3 + abs(v - .5) * 3) % .5
        return CRIM[1] if k < .25 else CRIM[2]
decal('d_rug', rug, 12)
def circle(u, v, r):
    d = math.hypot(u - .5, v - .5)
    if .36 < d < .40: return '#8a3a5a'
    if .28 < d < .30: return '#6a2a4a'
    a = math.atan2(v - .5, u - .5)
    if .3 < d < .36 and (a * 5 / math.pi) % 1 < .12: return '#b05a7a'
    for k in range(5):
        a1, a2 = k * 2 * math.pi / 5, (k + 2) * 2 * math.pi / 5
        x1, y1, x2, y2 = .5 + .29 * math.cos(a1), .5 + .29 * math.sin(a1), .5 + .29 * math.cos(a2), .5 + .29 * math.sin(a2)
        t = max(0, min(1, ((u - x1) * (x2 - x1) + (v - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2)))
        if math.hypot(u - (x1 + t * (x2 - x1)), v - (y1 + t * (y2 - y1))) < .012: return '#7a3050'
decal('d_circle', circle, 13)
def coins(u, v, r):
    for (a, b) in ((.3, .4), (.55, .3), (.6, .6), (.4, .7), (.75, .5)):
        if math.hypot(u - a, v - b) < .04: return GOLD[1] if u < a else GOLD[2]
decal('d_coins', coins, 14)

# ---------------- wall details (flat art sheared onto wall faces)
def chains():
    s = S(14, 26)
    for x0 in (3, 10):
        for y in range(0, 18, 3): s.rect(x0, y, 2, 2, IRON[1]); s.p(x0, y, IRON[0]); s.p(x0 + 1, y + 1, IRON[3])
        s.rect(x0 - 1, 18, 4, 3, IRON[2]); s.p(x0 - 1, 18, IRON[0])
    s.rect(1, 0, 12, 2, IRON[3])
    return s
cimg = chains().img(); SPR['chains_l'] = (shear(cimg, .5), 0, 0); SPR['chains_r'] = (shear(cimg, -.5), 0, 0)
def web():
    s = S(16, 16, False)
    for k in range(5):
        a = k / 4 * math.pi / 2
        s.line(0, 0, int(15 * math.cos(a)), int(15 * math.sin(a)), '#c8c4cc')
    for rr in (5, 9, 13):
        for k in range(20):
            a = k / 19 * math.pi / 2
            s.p(int(rr * math.cos(a)), int(rr * math.sin(a) * .9), '#a8a4ac')
    return s
wimg2 = web().img(); SPR['web_l'] = (shear(wimg2, .5), 0, 0); SPR['web_r'] = (shear(wimg2, -.5), 0, 0)
def niche():
    s = S(14, 16)
    s.rect(1, 2, 12, 13, '#2a2630'); s.rect(1, 1, 12, 1, STONE[1]); s.rect(1, 15, 12, 1, STONE[2])
    for (x, y) in ((4, 11), (9, 11), (6, 7)):
        pts = s.ell(x + .5, y + .5, 2.3, 2, BONE[1]); s.p(x, y + 1, '#1a1410'); s.p(x + 1, y + 1, '#1a1410')
    return s
nimg = niche().img(); SPR['niche_l'] = (shear(nimg, .5), 0, 0); SPR['niche_r'] = (shear(nimg, -.5), 0, 0)

def crate_broken():
    s = S(34, 22)
    r = random.Random(21)
    for k in range(6):
        x, y = 8 + r.randint(0, 16), 10 + r.randint(0, 8); l = r.randint(4, 8)
        s.line(x, y, x + l, y + r.randint(-2, 2), WOOD[1]); s.p(x, y, WOOD[0])
    s.ell(17, 15, 5, 2, '#3a2a1e')
    for k in range(3): s.p(14 + k * 3, 14, STRAW[1])
    reg('f_crate_broken', s, 17, 15)
crate_broken()

# ---------------- hidden cache: a lifted flagstone beside a strongbox in the floor, found only by a hero who spots it
def cache(open_=False):
    def box_paint(f, u, v, z):
        base = OAK[0] if f == 't' else OAK[1] if f == 'l' else OAK[2]
        along = u if f in ('t', 'l') else v
        if (along * 9) % 1 < .2: return IRON[1] if f == 't' else IRON[2]           # iron bands
        if f == 't' and open_: return '#2a1e14'                                       # emptied
        return base
    w, h = 34, 30; s = S(w, h); O = (w // 2, h - 9)
    pts = s.ell(O[0] + 1, O[1] + 1, 9, 4, '#1c1712')                                   # the dark hole in the floor
    solid(s, O, [(-.42, .2, 0, .36, .34, 2, stone_paint(GRAN)),                      # the lifted flagstone set aside
                 (.12, .06, -1, .34, .26, 5 if not open_ else 4, box_paint)])
    if not open_:
        s.p(O[0] + 6, O[1] - 7, '#ffffff'); s.p(O[0] + 5, O[1] - 6, GOLD[0]); s.p(O[0] + 7, O[1] - 6, GOLD[0]); s.p(O[0] + 6, O[1] - 5, GOLD[1])
    reg('f_cache_open' if open_ else 'f_cache', s, O[0], O[1])
cache(); cache(True)
