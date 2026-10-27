# The guild hall's own look (M5, 27 Oct): it must read as a grand hall, not a crypt. Warm dressed-stone walls,
# polished flagstones, plank floors, a cobbled courtyard with grass, a sanded training ring, and the furniture of a
# living guild: training dummies, archery butts, a great hearth, the guildmaster's seat, a fountain, trees, benches,
# planters, a well, standing banners and hay. Exec'd inside sprites.py after furnish.py, so S, reg, solid, mk, P_,
# the palettes and shear are all in scope. Floor tiles share the 32x16 iso tile and a 4x4 world period.
import math, random

# ---------------- floors
def tile_from(fn, i, j):
    s = S(TW, TH, False)
    for y in range(TH):
        for x in range(TW):
            if abs(x + .5 - 16) / 16 + abs(y + .5 - 8) / 8 > 1.0: continue
            u, v = iso_uv(x, y)
            c = fn(i + u, j + v)
            if c: s.p(x, y, c)
    return s

# polished flagstones: large slabs laid in courses, warm sandstone with a soft sheen
rf = random.Random(77)
FLAG = [('#c9b48e', '#b49e78', '#9a8462'), ('#c3ad8a', '#ad9774', '#937d5d'), ('#cdb996', '#b8a27e', '#9d8766'), ('#bfa985', '#a8926f', '#8e7858')]
FTONE = {}
def flag(wc, wr):
    row = math.floor(wr * 1.5); off = .5 if row % 2 else 0
    col = math.floor(wc * 1.0 + off)
    fu = (wc * 1.0 + off) % 1; fv = (wr * 1.5) % 1
    if fu < .05 or fv < .07: return '#6e5e48'
    key = (col % 4, row % 6)
    if key not in FTONE: FTONE[key] = rf.randrange(4)
    lt, md, dk = FLAG[FTONE[key]]
    if fv < .16 or fu < .1: return lt
    if fv > .9 or fu > .95: return dk
    if (int(wc * 23) * 7 + int(wr * 19) * 3) % 29 == 0: return dk           # wear and specks
    return md
for i in range(4):
    for j in range(4): reg(f'hf_{i}_{j}', tile_from(flag, i, j), 16, 0)

# oak planks for the rooms people live in
PLANK = [('#b07a4a', '#966236', '#7a4c28'), ('#a87244', '#8e5a32', '#724424'), ('#b88252', '#9c683c', '#80502c')]
PT = {}
def plank(wc, wr):
    board = math.floor(wr * 3); fv = (wr * 3) % 1
    joint = math.floor(wc * .75 + board * .37); fu = (wc * .75 + board * .37) % 1
    if fv < .1: return '#4e3018'
    if fu < .03: return '#5e3a1e'
    key = (board % 12, joint % 8)
    if key not in PT: PT[key] = rf.randrange(3)
    lt, md, dk = PLANK[PT[key]]
    g = math.sin(wc * 31 + board * 2.3) * .5 + .5
    if fv < .22: return lt
    if fv > .86: return dk
    return dk if g > .93 else md
for i in range(4):
    for j in range(4): reg(f'pf_{i}_{j}', tile_from(plank, i, j), 16, 0)

# courtyard cobbles: rounder, warmer stones with moss and grass in the joints
CC = [('#a39a8c', '#8a8174', '#6e665b'), ('#9c958c', '#837c73', '#686259'), ('#a89e8e', '#8e8476', '#72695d'), ('#958f86', '#7c766e', '#625d56')]
def cob2(wc, wr):
    c = cobble(wc * .7, wr * .7)
    if c == GROUT:
        h = (int(wc * 37) * 13 + int(wr * 41) * 7) % 9
        return '#4f6a34' if h < 3 else '#3c5228' if h < 5 else '#5a5246'
    m = {'#8a8790': 0, '#85827f': 1, '#7f8590': 2, '#8e8a86': 3, '#6f6c75': 0, '#6b6865': 1, '#666b76': 2, '#74706b': 3, '#55525b': 0, '#524f4d': 1, '#4d525c': 2, '#5a5652': 3}
    k = m.get(c, 0); lt, md, dk = CC[k]
    return lt if c in ('#8a8790', '#85827f', '#7f8590', '#8e8a86') else dk if c in ('#55525b', '#524f4d', '#4d525c', '#5a5652') else md
for i in range(4):
    for j in range(4): reg(f'cf_{i}_{j}', tile_from(cob2, i, j), 16, 0)

# grass, with blades and the odd flower
GR = ['#6fa64a', '#5a9040', '#4a7a36', '#3c652c']
def grass(wc, wr):
    n = math.sin(wc * 3.1 + wr * 1.7) + math.sin(wc * 1.3 - wr * 2.9) * .7
    h = (int(wc * 61) * 17 + int(wr * 59) * 31) % 47
    if h == 0: return '#f2e6a0'
    if h == 1: return '#e8a0b8'
    if h < 7: return GR[0]
    if h < 11: return GR[3]
    return GR[1] if n > .2 else GR[2]
for i in range(4):
    for j in range(4): reg(f'gr_{i}_{j}', tile_from(grass, i, j), 16, 0)

# packed sand of the training ring, scuffed by boots
def sand(wc, wr):
    h = (int(wc * 53) * 11 + int(wr * 47) * 23) % 31
    n = math.sin(wc * 5.3 + wr * 2.1) * .5 + .5
    if h == 0: return '#9a8460'
    if h < 3: return '#e6d2a4'
    return '#d4bc8c' if n > .45 else '#c8ae7e'
for i in range(4):
    for j in range(4): reg(f'sf_{i}_{j}', tile_from(sand, i, j), 16, 0)

# ---------------- hall walls: dressed limestone ashlar over a darker plinth, a cream cap; tall windows on some blocks
AS = [('#d8ccb2', '#c4b698', '#ab9c7e'), ('#d2c5aa', '#bdaf90', '#a49577'), ('#ddd1b8', '#c9bb9e', '#b0a184')]
def hall_wall(seed, h, window=False):
    r = random.Random(seed); s = S(TW, TH + h, False); tones = {}
    def stone(face, course, idx, top, side):
        key = (face, course, idx)
        if key not in tones: tones[key] = r.randrange(3)
        lt, md, dk = AS[tones[key]]
        base = lt if top else md
        if face == 'R': base = md if top else dk
        if side and not top: base = dk
        return base
    for y in range(TH + h):
        for x in range(TW):
            left = x < 16
            yb = (8 + x * .5 + h) if left else (16 - (x - 16) * .5 + h)
            ht = yb - (y + .5)
            if not (0 <= ht <= h): continue
            if left and y + .5 < 8 + x * .5: continue
            if not left and y + .5 < 16 - (x + 1 - 16) * .5: continue
            lx = x if left else x - 16
            if ht < 8:                                                # plinth
                c = '#7c6c58' if left else '#665846'
                if ht > 7: c = '#9c8a70' if left else '#806e58'
                s.p(x, y, c); continue
            if window and left and 4 <= lx <= 11 and 14 <= ht <= h - 7:   # a tall arched window, lit warm from inside
                wx = lx - 7.5; arch = h - 7 - 3.5 + math.sqrt(max(0, 12.25 - wx * wx)) - 3.5
                if ht <= arch:
                    edge = lx in (4, 11) or ht > arch - 1
                    s.p(x, y, '#5a4a38' if edge else ('#f4d488' if (lx + int(ht)) % 5 else '#e0b060') if ht < h - 14 else '#3a4a6a' if lx % 3 else '#4a5a7a'); continue
            course = int((ht - 8) // 8); hv = (ht - 8) % 8
            off = 6 if course % 2 else 0; ux = lx + off; idx = ux // 12; jx = ux % 12
            if hv < 1 or jx == 0: s.p(x, y, '#8a7c66' if left else '#74684f')
            else: s.p(x, y, stone('L' if left else 'R', course, idx, hv > 6.8, jx == 11))
    for y in range(TH):                                              # the cap: cream coping with a lit rim
        for x in range(TW):
            e = abs(x + .5 - 16) / 16 + abs(y + .5 - 8) / 8
            if e <= 1.0: s.p(x, y, '#efe6d0' if e > .86 and y < 8 else '#a89878' if e > .86 else '#d6caae' if (x * 5 + y * 3) % 13 else '#cbbfa2')
    for y in range(16, TH + h):
        if s.get(15, y): s.p(15, y, '#8e8068')
    return s
for k in range(4): reg(f'hw_{k}', hall_wall(800 + k, WH, k == 1), 16, 0)
for k in range(2): reg(f'hws_{k}', hall_wall(900 + k, 8), 16, 0)

# ---------------- props (anchored at the centre of their floor tile, like the f_* furniture)
STRAWP = ['#f0d890', '#d8b860', '#b08c3c', '#7a5c22']
def dummy():
    w, h = 34, 34; s = S(w, h + 19); O = (w // 2, h + 1)
    solid(s, O, [(.42, .42, 0, .16, .16, 26, wood_paint(DARKW, along='v')),                       # the post
                 (.3, .3, 0, .4, .4, 2, stone_paint(GRAN))])                                     # its footing
    x, y = P_(O, .5, .5, 0)
    pts = s.ell(x, y - 18, 6, 6.5, STRAWP[1]); s.shade(pts, STRAWP[:3])                           # the straw body
    for k in range(4): s.line(x - 5 + k * 3, y - 23, x - 4 + k * 3, y - 13, STRAWP[2])
    s.rect(x - 10, y - 21, 20, 2, WOOD[1]); s.rect(x - 10, y - 21, 20, 1, WOOD[0])                 # the crossbar arms
    s.rect(x - 11, y - 22, 2, 4, STRAWP[1]); s.rect(x + 9, y - 22, 2, 4, STRAWP[1])
    pts = s.ell(x, y - 29, 4, 4, '#c8b48a'); s.shade(pts, ['#e2d0a8', '#c8b48a', '#a08c66'])       # a sack head
    s.rect(x - 2, y - 30, 1, 1, '#3a2418'); s.rect(x + 1, y - 30, 1, 1, '#3a2418'); s.rect(x - 1, y - 27, 3, 1, '#8a7650')
    s.rect(x - 4, y - 19, 8, 1, RED[2])                                                          # a red sash: where to hit
    reg('f_dummy', s, O[0], O[1] + 8)
dummy()

def butt():
    w, h = 34, 34; s = S(w, h + 19); O = (w // 2, h + 1)
    x, y = P_(O, .5, .5, 0)
    s.line(x - 7, y + 1, x - 3, y - 20, WOOD[2]); s.line(x - 6, y + 1, x - 2, y - 20, WOOD[1])      # the easel
    s.line(x + 7, y + 1, x + 3, y - 20, WOOD[2]); s.line(x + 6, y + 1, x + 2, y - 20, WOOD[1])
    s.line(x + 1, y - 2, x + 4, y - 14, WOOD[3])
    for rad, col in ((9, STRAWP[1]), (7.5, '#f0ece0'), (6, RED[1]), (4.3, '#f0ece0'), (2.8, RED[1]), (1.4, GOLD[1])):
        s.ell(x, y - 16, rad, rad * 1.08, col)
    for a in range(0, 360, 30):
        r0 = 9; s.p(int(x + math.cos(math.radians(a)) * r0), int(y - 16 + math.sin(math.radians(a)) * r0), STRAWP[2])
    s.line(x + 2, y - 18, x + 8, y - 22, WOOD[0]); s.p(x + 8, y - 22, '#f0ece0'); s.p(x + 9, y - 23, '#f0ece0')   # an arrow in it
    s.line(x - 3, y - 13, x - 9, y - 15, WOOD[0]); s.p(x - 9, y - 15, '#f0ece0')
    reg('f_butt', s, O[0], O[1] + 8)
butt()

def hearth():
    w, h = 44, 44; s = S(w, h + 19); O = (w // 2, h + 1)
    solid(s, O, [(-.1, .25, 0, 1.2, .5, 22, stone_paint(GRAN)),                                    # the wide fireplace
                 (-.16, .2, 22, 1.32, .6, 3, stone_paint(MARB)),                                   # its mantel
                 (.25, .32, 25, .5, .36, 16, stone_paint(GRAN))])                                  # the chimney breast
    # the firebox on the front-left face, following the slant of the face
    for k in range(18):
        u = .05 + k / 17 * .9; x, y = P_(O, -.1 + u * 1.2, .75, 0)
        top = 15 - int(4 * (1 - ((k - 8.5) / 9) ** 2))
        for yy in range(1, top): s.p(x, y - yy, '#1a1210')
        fh = int(3 + 7 * math.sin(k / 17 * math.pi) * (.6 + .4 * ((k * 7) % 5) / 4))
        for yy in range(fh): s.p(x, y - 2 - yy, FIRE[min(4, yy * 5 // max(1, fh))])
        s.p(x, y - 1, WOOD[2] if k % 4 else '#ff8a3a')
    x, y = P_(O, .5, .68, 30); s.rect(x - 3, y - 2, 7, 5, '#2a1e14'); s.rect(x - 2, y - 1, 5, 3, GOLD[1]); s.p(x, y, RED[1])   # the guild crest
    reg('f_hearth', s, O[0], O[1] + 8)
hearth()

def throne():
    def cushion(f, u, v, z): return CRIM[0] if f == 't' else CRIM[1] if f == 'l' else CRIM[2]
    def gilt(f, u, v, z):
        base = OAK[0] if f == 't' else OAK[1] if f == 'l' else OAK[2]
        return GOLD[1] if (f != 't' and z > 22) or (f == 't' and (u < .06 or u > .94)) else base
    w, h = 34, 42; s = S(w, h + 19); O = (w // 2, h + 1)
    solid(s, O, [(.1, .1, 0, .8, .8, 3, stone_paint(MARB)),
                 (.18, .2, 3, .64, .14, 24, gilt),                                                 # the high back
                 (.2, .3, 3, .6, .5, 8, gilt), (.24, .34, 11, .52, .42, 2, cushion),
                 (.16, .3, 3, .08, .5, 14, gilt), (.76, .3, 3, .08, .5, 14, gilt)])
    x, y = P_(O, .5, .25, 24); s.rect(x - 2, y - 4, 4, 4, GOLD[1]); s.p(x, y - 5, GOLD[0]); s.p(x - 1, y - 2, RED[1])
    reg('f_throne', s, O[0], O[1] + 8)
throne()

WATER = ['#9ad4f0', '#5aa6d8', '#3a7ab0', '#285a88']
def fountain():
    w, h = 42, 34; s = S(w, h + 19); O = (w // 2, h + 1)
    def basin(f, u, v, z):
        d = math.hypot(u - .5, v - .5)
        if f == 't': return WATER[1] if d < .38 and (int(u * 17) + int(v * 13)) % 5 else WATER[2] if d < .38 else MARB[0]
        return stone_paint(MARB)(f, u, v, z)
    solid(s, O, [(0, 0, 0, 1, 1, 7, basin), (.42, .42, 7, .16, .16, 14, stone_paint(MARB)), (.3, .3, 21, .4, .4, 3, flat(['#d8d4dc', '#b8b4bc', '#98949e']))])
    x, y = P_(O, .5, .5, 24)
    for k, (dx, hh) in enumerate(((-5, 6), (0, 9), (5, 6))):
        for t in range(hh): s.p(x + dx * t // hh, y - 2 - int(math.sin(t / hh * math.pi) * 5), WATER[0] if t % 2 else '#e8f6ff')
    reg('f_fountain', s, O[0], O[1] + 8)
fountain()

LEAF = ['#8cc860', '#5fa240', '#43802f', '#2c5c22']
def tree(seed, name, big=1.0):
    r = random.Random(seed); w, h = 48, 64; s = S(w, h); x, y = w // 2, h - 6
    s.rect(x - 2, y - 22, 5, 22, WOOD[2]); s.rect(x - 2, y - 22, 2, 22, WOOD[1]); s.rect(x + 2, y - 22, 1, 22, WOOD[3])
    s.ell(x, y + 1, 9, 3, '#3a3020')
    blobs = [(0, -34, 15), (-9, -28, 10), (9, -29, 11), (-5, -42, 10), (6, -43, 9), (0, -24, 9)]
    for (bx, by, rr) in blobs:
        rr *= big; pts = s.ell(x + bx, y + by, rr, rr * .85, LEAF[1]); s.shade(pts, [LEAF[0], LEAF[1], LEAF[2]])
    for k in range(70):
        a = r.random() * 6.28; d = r.random() * 15 * big
        px, py = int(x + math.cos(a) * d), int(y - 34 + math.sin(a) * d * .85)
        if s.get(px, py): s.p(px, py, LEAF[0] if r.random() < .4 else LEAF[3])
    for k in range(5):
        px, py = x + r.randint(-10, 10), y - 34 + r.randint(-10, 8)
        if s.get(px, py): s.p(px, py, '#f0c050' if seed % 2 else '#e86a5a')
    reg(name, s, x, y)
tree(5, 'f_tree'); tree(8, 'f_tree2', .85)

def bench():
    legs = [(u, v, 0, .08, .14, 5, flat(DARKW)) for u in (.14, .78) for v in (.43,)]
    mk('f_bench', 8, legs + [(.1, .4, 5, .8, .2, 2, wood_paint(OAK, along='v'))])
bench()

def planter():
    w, h = 34, 24; s = S(w, h + 19); O = (w // 2, h + 1)
    solid(s, O, [(.18, .18, 0, .64, .64, 7, stone_paint(MARB)), (.22, .22, 7, .56, .56, 1, flat(['#5a4030', '#4a3424', '#3a281a']))])
    x, y = P_(O, .5, .5, 8); r = random.Random(9)
    pts = s.ell(x, y - 4, 8, 5.5, LEAF[1]); s.shade(pts, [LEAF[0], LEAF[1], LEAF[2]])
    for k in range(9): s.p(x + r.randint(-6, 6), y - 4 + r.randint(-4, 3), ['#f06a7a', '#f2d060', '#f0f0ff', '#c88af0'][k % 4])
    reg('f_planter', s, O[0], O[1] + 8)
planter()

def well():
    w, h = 36, 40; s = S(w, h + 19); O = (w // 2, h + 1)
    def rim(f, u, v, z):
        if f == 't' and .2 < u < .8 and .2 < v < .8: return '#1a2430'
        return stone_paint(GRAN)(f, u, v, z)
    solid(s, O, [(.1, .1, 0, .8, .8, 9, rim), (.12, .48, 9, .06, .06, 20, flat(DARKW)), (.82, .48, 9, .06, .06, 20, flat(DARKW))])
    x, y = P_(O, .5, .5, 29); s.line(x - 14, y + 2, x, y - 6, WOOD[3]); s.line(x, y - 6, x + 14, y + 2, WOOD[3])
    for k in range(6): s.line(x - 13 + k, y + 1 - k // 2, x + 13 - k, y + 1 - k // 2, WOOD[1] if k % 2 else WOOD[2])
    x2, y2 = P_(O, .5, .5, 17); s.rect(x2 - 6, y2, 12, 1, WOOD[2]); s.rect(x2 - 1, y2 + 1, 2, 5, LEATH[2]); s.rect(x2 - 2, y2 + 6, 4, 3, WOOD[1])
    reg('f_well', s, O[0], O[1] + 8)
well()

def standard():
    w, h = 24, 50; s = S(w, h); x, y = 10, h - 3
    s.ell(x, y, 5, 2, '#3a3020'); s.rect(x - 1, y - 44, 2, 44, WOOD[2]); s.p(x - 1, y - 44, GOLD[1]); s.rect(x - 2, y - 46, 4, 2, GOLD[1])
    s.rect(x + 1, y - 42, 11, 18, '#7a1e1a'); s.rect(x + 1, y - 42, 11, 1, '#a83228')
    for k in range(4): s.p(x + 2 + k * 3, y - 24, '#7a1e1a'); s.p(x + 3 + k * 3, y - 23, '#5a1410')
    s.line(x + 4, y - 28, x + 9, y - 38, GOLD[1]); s.line(x + 5, y - 28, x + 10, y - 38, GOLD[0]); s.p(x + 4, y - 27, GOLD[2])   # the gold quill
    reg('f_standard', s, x, y)
standard()

def hay():
    w, h = 34, 18; s = S(w, h + 19); O = (w // 2, h + 1)
    def bale(f, u, v, z):
        base = STRAWP[0] if f == 't' else STRAWP[1] if f == 'l' else STRAWP[2]
        if (f != 't' and int(z) % 4 == 0) or (f == 't' and int((u + v) * 14) % 3 == 0): return STRAWP[2] if base != STRAWP[2] else STRAWP[3]
        return base
    solid(s, O, [(.12, .2, 0, .76, .36, 7, bale), (.24, .26, 7, .5, .3, 6, bale)])
    reg('f_hay', s, O[0], O[1] + 8)
hay()

# a red runner carpet with a gold edge, laid down the length of the great hall (runs along the rows, so it tiles seamlessly)
def runner_tile():
    s = S(34, 18, False)
    for y in range(18):
        for x in range(34):
            a, b = (x - 1 + .5 - 16) / 16, (y - 1 + .5) / 8
            u, v = (a + b) / 2, (b - a) / 2
            if not (0 <= u <= 1 and 0 <= v <= 1): continue
            if u < .06 or u > .94: continue
            c = GOLD[2] if u < .13 or u > .87 else '#5a1410' if u < .18 or u > .82 else ('#b8402e' if (int(v * 6) + int(abs(u - .5) * 10)) % 4 == 0 else '#9a2a24')
            s.p(x, y, c)
    reg('d_runner', s, 17, 1)
runner_tile()
