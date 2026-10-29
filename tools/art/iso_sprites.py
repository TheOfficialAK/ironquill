# Isometric sprite set (2:1 projection, 32x16 floor tiles). Exec'd inside sprites.py before packing.
import math, random

TW, TH, WH = 32, 16, 44           # tile width, tile height, full wall height (screen px)

def iso_uv(x, y):
    """tile pixel -> world offset inside the tile (u along +c, v along +r); top vertex at (16,0)"""
    a, b = (x + .5 - 16) / 16, (y + .5) / 8
    return (a + b) / 2, (b - a) / 2

# ---------------- cobblestone floor, seamless over a 4x4 tile period (world-space Voronoi)
PER, N = 4, 12
rv = random.Random(41)
PTS = [[(i + .2 + rv.random() * .6, j + .2 + rv.random() * .6) for j in range(N)] for i in range(N)]
TONE = [[rv.randrange(4) for j in range(N)] for i in range(N)]
COB = [  # light, mid, dark per tone; cool slate with a hint of warmth
    ('#8a8790', '#6f6c75', '#55525b'), ('#85827f', '#6b6865', '#524f4d'),
    ('#7f8590', '#666b76', '#4d525c'), ('#8e8a86', '#74706b', '#5a5652')]
GROUT = '#2a282d'
def cobble(wc, wr):
    gx, gy = wc * N / PER, wr * N / PER
    ix, iy = int(math.floor(gx)), int(math.floor(gy))
    best = []
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            cx, cy = ix + dx, iy + dy
            px, py = PTS[cx % N][cy % N]
            px += cx - cx % N + (cx % N) - (cx % N); py += 0
            px, py = cx + (PTS[cx % N][cy % N][0] - (cx % N)), cy + (PTS[cx % N][cy % N][1] - (cy % N))
            d = math.hypot(gx - px, gy - py)
            best.append((d, cx % N, cy % N, gx - px, gy - py))
    best.sort()
    d1, i1, j1, ox, oy = best[0]; d2 = best[1][0]
    edge = d2 - d1
    if edge < .09: return GROUT
    lt, md, dk = COB[TONE[i1][j1]]
    # lit from the top of the screen (toward -c,-r)
    k = (-ox - oy) / (math.hypot(ox, oy) + 1e-6)
    if edge < .22 and k > .35: return lt
    if edge < .22 and k < -.35: return dk
    return md
def floor_tile(i, j):
    s = S(TW, TH, False)
    for y in range(TH):
        for x in range(TW):
            if abs(x + .5 - 16) / 16 + abs(y + .5 - 8) / 8 > 1.0: continue
            u, v = iso_uv(x, y)
            s.p(x, y, cobble(i + u, j + v))
    return s
for i in range(PER):
    for j in range(PER):
        reg(f'if_{i}_{j}', floor_tile(i, j), 16, 0)

# ---------------- wall blocks: top + two visible faces, bricks along each face
BR = [('#8d8c93', '#77767d', '#5f5e65'), ('#87857f', '#706e69', '#59574f'), ('#838892', '#6c717b', '#575b64')]
MORT = '#2c2b30'
def wall_block(seed, h, cracked=False):
    r = random.Random(seed)
    s = S(TW, TH + h, False)
    tones = {}
    def brick_col(face, course, idx, edge_top, edge_side):
        key = (face, course, idx)
        if key not in tones: tones[key] = r.randrange(3)
        lt, md, dk = BR[tones[key]]
        base = lt if edge_top else md
        if face == 'R': base = {lt: md, md: dk, dk: dk}[base] if not edge_top else md
        if edge_side and not edge_top: base = dk if face == 'R' else md
        return base
    for y in range(TH + h):
        for x in range(TW):
            # left face: from (0,8)-(16,16) going up h
            if x < 16:
                yb = 8 + x * .5 + h          # base line in sprite coords (sprite top = top vertex minus 0)
                ht = yb - (y + .5)
                if 0 <= ht <= h and (y + .5) >= x * .5 + 8 - 0 - 0 + 0 and (y + .5) > 8 + x * .5 - 0.0 - 0 + 0 - 0 and y + .5 >= 8 + x * .5:
                    course = int(ht // 6); hv = ht % 6
                    off = 4 if course % 2 else 0
                    ux = x + off; idx = ux // 8; jx = ux % 8
                    if hv < 1 or jx == 0: s.p(x, y, MORT)
                    else: s.p(x, y, brick_col('L', course, idx, hv > 4.8, jx == 7))
                    continue
            if x >= 16:
                yb = 16 - (x - 16) * .5 + h
                ht = yb - (y + .5)
                if 0 <= ht <= h and y + .5 >= 16 - (x + 1 - 16) * .5:
                    course = int(ht // 6); hv = ht % 6
                    off = 4 if course % 2 else 0
                    ux = (x - 16) + off; idx = ux // 8; jx = ux % 8
                    if hv < 1 or jx == 0: s.p(x, y, MORT)
                    else: s.p(x, y, brick_col('R', course, idx, hv > 4.8, jx == 7))
    # top face (diamond at the top of the sprite)
    for y in range(TH):
        for x in range(TW):
            if abs(x + .5 - 16) / 16 + abs(y + .5 - 8) / 8 <= 1.0:
                e = abs(x + .5 - 16) / 16 + abs(y + .5 - 8) / 8
                s.p(x, y, '#a3a1a8' if e > .86 and y < 8 else '#4a4950' if e > .86 else '#5c5b62' if (x * 7 + y * 3) % 11 else '#55545b')
    # vertical edge at the front corner, light rim on the left face top edge
    for y in range(16, TH + h): s.p(15, y, '#4e4d54') if s.get(15, y) else None
    for x in range(16): s.p(x, int(8 + x * .5), '#b4b2b8')
    for x in range(16, 32): s.p(x, int(16 - (x - 15) * .5), '#8a8990')
    if cracked:
        x, y = r.randint(3, 10), 16 + r.randint(4, h - 6)
        for _ in range(6): s.p(x, y, MORT); x += r.choice([0, 1]); y += 1
    return s
for k in range(4): reg(f'iw_{k}', wall_block(600 + k, WH, k == 2), 16, 0)
for k in range(2): reg(f'iws_{k}', wall_block(700 + k, 8), 16, 0)

# ---------------- props
def pillar_iso():
    s = S(16, 58)
    st = ['#a9a7ae', '#8b8990', '#6e6c73', '#55535a']
    for y in range(8, 50):
        for x in range(2, 14):
            s.p(x, y, st[0] if x <= 4 else st[1] if x <= 8 else st[2] if x <= 11 else st[3])
        if y % 9 == 0:
            for x in range(2, 14): s.p(x, y, st[3])
    s.rect(0, 2, 16, 6, st[1]); s.rect(0, 2, 16, 1, st[0]); s.rect(1, 7, 14, 1, st[3])
    s.rect(0, 50, 16, 6, st[2]); s.rect(0, 50, 16, 1, st[1]); s.rect(1, 55, 14, 1, st[3])
    return s
reg('ipillar', pillar_iso(), 8, 55)

def brazier():
    s = S(18, 22)
    iron = ['#8a8f9a', '#5a5f6a', '#3a3e48']
    for (x0, x1) in ((4, 2), (13, 15), (9, 9)):
        s.line(9, 12, x1, 21, iron[1])
    s.ell(9, 10, 8.5, 3.6, iron[1])
    s.ell(9, 9.2, 7, 2.4, '#2a1a10')
    for x in range(1, 18): s.p(x, 10, iron[0]) if s.get(x, 10) == iron[1] and x < 9 else None
    for (x, y) in ((6, 9), (9, 8), (12, 9), (8, 10), (11, 10)): s.p(x, y, '#ff9a3a')
    s.no.update({(x, y) for x in range(18) for y in range(6, 12)})
    return s
reg('brazier', brazier(), 9, 21)

def big_flame(f):
    s = S(12, 18, False)
    r = random.Random(f * 7 + 3)
    for y in range(18):
        for x in range(12):
            t = y / 17
            w = 1.2 + t * 4.6 + (r.random() - .5) * 1.2
            if abs(x + .5 - 6 - math.sin(y * .7 + f) * (1 - t) * 1.6) < w:
                d = abs(x + .5 - 6) / max(w, .1)
                c = FIRE[0] if (t > .55 and d < .35) else FIRE[1] if (t > .35 and d < .6) else FIRE[2] if d < .85 else FIRE[3]
                if t < .2: c = FIRE[3] if r.random() < .6 else FIRE[2]
                s.p(x, y, c)
    return s
for f in range(3): reg(f'bflame{f}', big_flame(f), 6, 17)

def campfire():
    s = S(24, 14)
    stone = ['#9a96a2', '#6e6a78', '#4a4654']
    for k in range(10):
        a = k / 10 * math.tau
        x, y = 12 + math.cos(a) * 9.5, 7 + math.sin(a) * 4.6
        s.ell(x, y, 1.9, 1.3, stone[1]); s.p(int(round(x - .6)), int(round(y - .6)), stone[0])
    s.ell(12, 7, 7, 3.2, '#1e1410')
    for (x0, y0, x1, y1) in ((6, 9, 17, 5), (7, 5, 18, 9), (9, 10, 15, 4)):
        s.line(x0, y0, x1, y1, '#6e4426'); s.line(x0, y0 - 1, x1, y1 - 1, '#9a6a3a')
    for (x, y) in ((10, 7), (12, 6), (14, 7), (11, 8), (13, 8)): s.p(x, y, '#ff9a3a')
    s.p(12, 7, '#ffe08a')
    return s
reg('campfire', campfire(), 12, 8)

def iso_box(w, d, h, top, left, right, edge=None):
    """axis-aligned iso box: w along +c, d along +r (in tile fractions * 32), h px tall; anchor = bottom front vertex"""
    W = int((w + d) * 16) + 2; Ht = int((w + d) * 8) + h + 2
    s = S(W, Ht)
    ox, oy = int(d * 16) + 1, 1           # top vertex of the top face
    def proj(u, v, z): return int(round(ox + (u - v) * 16)), int(round(oy + (u + v) * 8 + (h - z)))
    for y in range(Ht):
        for x in range(W):
            # test faces by inverse mapping on each plane
            # top: z=h
            a, b = (x + .5 - ox) / 16, (y + .5 - oy) / 8
            u, v = (a + b) / 2, (b - a) / 2
            if 0 <= u <= w and 0 <= v <= d: s.p(x, y, top); continue
            # left face: v = d plane, z in [0,h], u in [0,w]
            u2 = (x + .5 - ox + d * 16) / 16
            zt = oy + (u2 + d) * 8 + h - (y + .5)
            if 0 <= u2 <= w and 0 <= zt <= h: s.p(x, y, left); continue
            # right face: u = w plane
            v2 = (w * 16 - (x + .5 - ox)) / 16
            zt = oy + (w + v2) * 8 + h - (y + .5)
            if 0 <= v2 <= d and 0 <= zt <= h: s.p(x, y, right); continue
    return s, proj
def chest_iso():
    s, P = iso_box(.7, .45, 10, '#b03a3a', '#7a4a2a', '#5a3420')
    # lid band and gold straps
    W = s.w
    for y in range(s.h):
        for x in range(W):
            c = s.get(x, y)
            if c in ('#7a4a2a', '#5a3420'):
                pass
    tx, ty = P(.35, .225, 10)
    for (u, v) in ((.18, .45), (.52, .45)):
        x0, y0 = P(u, v, 10)
        for z in range(0, 11): s.p(x0, y0 + (10 - z) - 10 + 10, GOLD[1]) if False else None
    # gold straps on the left face
    for u in (.18, .52):
        for z in range(0, 11):
            x, y = P(u, .45, z); s.p(x, y, GOLD[1] if z > 1 else GOLD[2])
    for x in range(s.w):
        for y in range(s.h):
            if s.get(x, y) == '#b03a3a' and (x + y) % 9 == 0: s.p(x, y, '#d05050')
    x, y = P(.35, .45, 6); s.rect(x - 1, y - 1, 3, 3, GOLD[0]); s.p(x, y, '#3a2010')
    return s
reg('ichest', chest_iso(), None, None)
SPR['ichest'] = (SPR['ichest'][0], SPR['ichest'][0].width // 2, SPR['ichest'][0].height - 1)
def crate_iso():
    s, P = iso_box(.42, .42, 13, '#9a7650', '#74522f', '#583c22')
    for (a, b) in ((0, 0), (.42, .42)):
        pass
    for u in (0.02, .4):
        for z in range(13): x, y = P(u, .42, z); s.p(x, y, '#5a3a1e')
    for z in (1, 12):
        for k in range(14): x, y = P(k * .03, .42, z); s.p(x, y, '#5a3a1e')
    return s
c = crate_iso(); reg('icrate', c, c.w // 2, c.h - 1)
def tomb():
    s, P = iso_box(1.1, .5, 12, '#8e8c94', '#6e6c74', '#56545c')
    # carved lid figure
    for k in range(12):
        x, y = P(.25 + k * .05, .25, 12); s.p(x, y, '#a8a6ae'); s.p(x, y + 1, '#5e5c64')
    x, y = P(.2, .25, 12); s.rect(x - 1, y - 1, 3, 3, '#b0aeb6')
    return s
t = tomb(); reg('itomb', t, t.w // 2, t.h - 1)
def candles():
    s = S(14, 14)
    for (x, hgt) in ((2, 8), (6, 11), (10, 7)):
        s.rect(x, 14 - hgt, 2, hgt, '#efe4cc'); s.p(x + 1, 14 - hgt, '#d8caa8')
    s.rect(0, 13, 14, 1, '#cfc0a0')
    return s
reg('candles', candles(), 7, 13)
def torch_l():  # sconce on a wall face that runs down-right (left face)
    s = S(8, 14)
    s.rect(3, 5, 2, 8, WOOD[2]); s.p(3, 5, WOOD[0])
    s.rect(1, 9, 6, 2, '#4a4f5c'); s.p(1, 9, '#8a92a0')
    s.rect(2, 3, 4, 2, '#4a4f5c')
    return s
reg('itorch', torch_l(), 4, 13)
def water_tile():
    s = S(TW, TH, False)
    for y in range(TH):
        for x in range(TW):
            e = abs(x + .5 - 16) / 16 + abs(y + .5 - 8) / 8
            if e > 1: continue
            u, v = iso_uv(x, y)
            w = math.sin((u * 9 + v * 4)) * .5 + .5
            s.p(x, y, '#2e5f86' if w > .78 else '#245074' if w > .35 else '#1c4060')
    return s
reg('iwater', water_tile(), 16, 0)

def shear(img, k):
    """skew a flat sprite so it lies on an isometric wall face (k=+.5 left face, -.5 right face)"""
    w, h = img.size; extra = int(abs(k) * w) + 1
    out = Image.new('RGBA', (w, h + extra), (0, 0, 0, 0))
    for x in range(w):
        dy = int(round(x * k)) if k > 0 else int(round((x - w + 1) * k))
        for y in range(h):
            px = img.getpixel((x, y))
            if px[3]: out.putpixel((x, y + dy), px)
    return out
bimg = SPR['banner'][0]
SPR['ibanner_l'] = (shear(bimg, .5), 0, 0)
SPR['ibanner_r'] = (shear(bimg, -.5), 0, 0)
rimg = SPR['rack'][0]
SPR['irack_l'] = (shear(rimg, .5), 0, 0)

# ---------------- slate UI parts (reference panel style)
SL = {'out': '#121018', 'hi': '#7a7294', 'mid': '#5a5372', 'lo': '#3a3550', 'body': '#2c2839', 'body2': '#262233'}
def slate():
    s = S(15, 15, False)
    s.rect(0, 0, 15, 15, SL['out'])
    s.rect(1, 1, 13, 13, SL['mid'])
    for i in range(1, 14): s.p(i, 1, SL['hi']); s.p(1, i, SL['hi'])
    for i in range(2, 14): s.p(i, 13, SL['lo']); s.p(13, i, SL['lo'])
    s.rect(2, 2, 11, 11, SL['out'])
    s.rect(3, 3, 9, 9, SL['body'])
    for (x, y) in ((0, 0), (14, 0), (0, 14), (14, 14)): s.p(x, y, None)
    s.p(1, 1, SL['out']); s.p(13, 1, SL['out']); s.p(1, 13, SL['out']); s.p(13, 13, SL['out'])
    return s
reg('slate', slate(), 0, 0)
def plate():
    # a button (the user, 30 Oct: the old one had cut top corners and square feet, like a tab): even rounded corners, a
    # dark outline all round, a light top edge, the face, and a shaded foot so it sits on the bar
    s = S(15, 13, False)
    for y in range(13):
        for x in range(15):
            if (x in (0, 14) and y in (0, 12)): continue
            s.p(x, y, SL['out'])
    for x in range(1, 14): s.p(x, 1, SL['hi'])
    for y in range(2, 11):
        s.p(1, y, SL['mid']); s.p(13, y, SL['mid'])
        for x in range(2, 13): s.p(x, y, '#5e5778' if y == 2 else '#4a4460')
    for x in range(1, 14): s.p(x, 10, '#3a3550'); s.p(x, 11, '#2c2840')
    return s
reg('plate', plate(), 0, 0)
def sslot():
    s = S(18, 18, False)
    s.rect(0, 0, 18, 18, SL['out'])
    s.rect(1, 1, 16, 16, '#1c1926')
    for i in range(1, 17): s.p(i, 16, '#3e3954'); s.p(16, i, '#3e3954')
    for i in range(1, 17): s.p(i, 1, '#14121c'); s.p(1, i, '#14121c')
    return s
reg('sslot', sslot(), 0, 0)
def sslot_ring(col):
    s = S(18, 18, False)
    for i in range(18): s.p(i, 0, col); s.p(0, i, col); s.p(i, 17, col); s.p(17, i, col)
    for (x, y) in ((0, 0), (17, 0), (0, 17), (17, 17)): s.p(x, y, None)
    return s
for k, v in RAR.items(): reg('sring_' + k, sslot_ring(v[1]), 0, 0)

# ---------------- consumables for the party's supply belt (16x16)
CONS = {}
CONS['pot_hp'] = icon(["................", "......oooo......", "......oCCo......", ".......oo.......", "......oWWo......", ".....oRRRRo.....", "....oRrRRRRo....", "...oRrRRRRRRo...",
"...oRRRRRRRro...", "...oRRRRRRrro...", "....oRRRRrro....", ".....oooooo.....", "................", "................", "................", "................"], {'o': OUT, 'C': WOOD[1], 'W': '#dfe6ee', 'R': RED[1], 'r': RED[0]})
CONS['pot_mp'] = icon(["................", "......oooo......", "......oCCo......", ".......oo.......", "......oWWo......", ".....oBBBBo.....", "....oBbBBBBo....", "...oBbBBBBBBo...",
"...oBBBBBBBdo...", "...oBBBBBBddo...", "....oBBBBddo....", ".....oooooo.....", "................", "................", "................", "................"], {'o': OUT, 'C': WOOD[1], 'W': '#dfe6ee', 'B': '#4a8ee0', 'b': '#a6d0ff', 'd': '#2e5aa8'})
CONS['bandage'] = icon(["................", "................", "....oooooooo....", "...oWWWWWWWWo...", "..oWwwwwwwwWWo..", "..oWwrrwwwwwWo..", "..oWwrrwwwwwWo..", "..oWwwwwwwwwWo..",
"..oWWWWWWWWWWo..", "...ooooooooo....", "................", "................", "................", "................", "................", "................"], {'o': OUT, 'W': '#efe6d2', 'w': '#d8ccb0', 'r': RED[1]})
CONS['torch'] = icon(["......oo........", ".....oFFo.......", "....oFffFo......", "....ofYYfo......", ".....oYYo.......", "......oWo.......", "......oWo.......", "......oWo.......",
"......oWo.......", "......oWo.......", "......oWo.......", "......ooo.......", "................", "................", "................", "................"], {'o': OUT, 'F': FIRE[3], 'f': FIRE[2], 'Y': FIRE[1], 'W': WOOD[1]})
CONS['scroll'] = icon(["................", "...oooooooo.....", "..oPPPPPPPPo....", "..opPPPPPPPPo...", "...oPllllPPo....", "...oPPPPPPPo....", "...oPlllPPPo....", "...oPPPPPPPo....",
"...oPllllPPo....", "..oPPPPPPPPPo...", "..opPPPPPPPpo...", "...ooooooooo....", "................", "................", "................", "................"], {'o': OUT, 'P': '#efe0bc', 'p': '#c9b48a', 'l': '#8a7656'})
CONS['key'] = icon(["................", "................", "...ooo..........", "..oGGGo.........", "..oGoGo.........", "..oGGGoooooooo..", "...oooGGGGGGGo..", ".......ooGoGoo..",
"........oGoGo...", ".........o.o....", "................", "................", "................", "................", "................", "................"], {'o': OUT, 'G': GOLD[1]})
CONS['bread'] = icon(["................", "................", "................", "....oooooooo....", "...oBbBBbBBBo...", "..oBBbBBbBBBBo..", "..oBBBBBBBBBBo..", "..oDBBBBBBBBDo..",
"...oDDDDDDDDo...", "....oooooooo....", "................", "................", "................", "................", "................", "................"], {'o': OUT, 'B': '#d89a52', 'b': '#f2c27a', 'D': '#9a6228'})
CONS['bomb'] = icon(["..........oo....", ".........oYo....", "........oFo.....", ".......oo.......", ".....ooooo......", "....oKKKKKo.....", "...oKkKKKKKo....", "...oKkKKKKKo....",
"...oKKKKKKKo....", "...oKKKKKKdo....", "....oKKKKdo.....", ".....ooooo......", "................", "................", "................", "................"], {'o': OUT, 'Y': FIRE[1], 'F': FIRE[3], 'K': '#3a3e4a', 'k': '#7a8090', 'd': '#22252e'})
for k, v in CONS.items(): reg('c_' + k, v, 8, 8)

def bslot(n):
    s = S(n, n, False)
    s.rect(0, 0, n, n, SL['out'])
    s.rect(1, 1, n - 2, n - 2, '#1c1926')
    for i in range(1, n - 1): s.p(i, n - 2, '#3e3954'); s.p(n - 2, i, '#3e3954'); s.p(i, 1, '#14121c'); s.p(1, i, '#14121c')
    c = (n - 1) / 2
    for y in range(2, n - 2):
        for x in range(2, n - 2):
            if math.hypot(x - c, y - c) < n * .3: s.p(x, y, '#221e2e')
    return s
reg('bslot', bslot(26), 0, 0)
for k, v in RAR.items():
    s2 = S(26, 26, False)
    for i in range(26): s2.p(i, 0, v[1]); s2.p(0, i, v[1]); s2.p(i, 25, v[2]); s2.p(25, i, v[2])
    for (x, y) in ((0, 0), (25, 0), (0, 25), (25, 25)): s2.p(x, y, None)
    s2.p(1, 1, v[0]); s2.p(24, 1, v[1]); s2.p(1, 24, v[1])
    reg('bring_' + k, s2, 0, 0)

# ---------------- guild hall props
def forge():
    """front-facing stone hearth: brick body, mantel, arched mouth with coals; flames are drawn live on top"""
    s = S(36, 50)
    st = ['#9a99a0', '#7d7c83', '#64636a', '#4a4950']
    def brick(x, y, x0, y0):
        course = (y - y0) // 5; off = 3 if course % 2 else 0
        if (y - y0) % 5 == 0 or (x - x0 + off) % 7 == 0: return '#2c2b30'
        k = (x * 13 + course * 7) % 3
        return st[0] if (y - y0) % 5 == 1 else st[1 + (k == 2)]
    for y in range(0, 22):                       # chimney, narrowing upward
        half = 7 + y * 0.35
        for x in range(36):
            if abs(x + .5 - 18) <= half: s.p(x, y, brick(x, y, 0, 0))
    for y in range(20, 23):
        for x in range(1, 35): s.p(x, y, st[0] if y == 20 else st[2])   # mantel
    for y in range(23, 50):
        for x in range(2, 34): s.p(x, y, brick(x, y, 23, 23))
    for y in range(28, 50):                      # the mouth
        for x in range(9, 27):
            top = 28 + 9 - math.sqrt(max(0, 81 - (x + .5 - 18) ** 2))
            if y >= top:
                s.p(x, y, '#160c08' if y < 42 else '#2a140a')
    for x in range(10, 26):                      # glowing coals
        for y in range(44, 49):
            if (x * 7 + y * 3) % 5 < 3: s.p(x, y, FIRE[3] if (x + y) % 3 else FIRE[2])
    for x in range(2, 34): s.p(x, 49, st[3])
    s.no.update({(x, y) for x in range(9, 27) for y in range(28, 50)})
    return s
fo = forge(); reg('iforge', fo, fo.w // 2, fo.h - 1)
def anvil():
    s = S(22, 16)
    s.rect(4, 2, 15, 4, '#5a606e'); s.rect(4, 2, 15, 1, '#9aa3b0'); s.rect(16, 3, 5, 2, '#5a606e'); s.p(20, 3, '#9aa3b0')
    s.rect(8, 6, 7, 5, '#3e4452'); s.rect(6, 11, 11, 3, '#4a505e'); s.rect(6, 11, 11, 1, '#6a7180')
    s.rect(5, 14, 13, 2, WOOD[2])
    s.p(10, 1, FIRE[1]); s.p(12, 1, FIRE[2]); s.no.update({(10, 1), (12, 1)})
    return s
reg('ianvil', anvil(), 11, 15)
def table_iso(seed):
    s, P = iso_box(1.1, .55, 9, '#9a7048', '#6e4c2e', '#563a22')
    r = random.Random(seed)
    for y in range(s.h):
        for x in range(s.w):
            if s.get(x, y) == '#9a7048' and (x + 2 * y) % 7 == 0: s.p(x, y, '#86603c')
    # things on the table: a bowl, tongs, a hammer, ingots
    x, y = P(.3, .25, 9); s.rect(x - 2, y - 2, 5, 2, '#8a92a0'); s.p(x - 1, y - 3, '#c3cad6')
    x, y = P(.7, .3, 9); s.line(x - 3, y, x + 3, y - 2, '#3e4452'); s.rect(x + 2, y - 4, 3, 2, '#5a606e')
    x, y = P(.95, .2, 9); s.rect(x - 2, y - 2, 4, 2, GOLD[2]); s.p(x - 2, y - 2, GOLD[0])
    return s
for k in range(2):
    t = table_iso(k); reg(f'itable{k}', t, t.w // 2, t.h - 1)
def armour_stand():
    s = S(20, 40)
    s.rect(9, 10, 2, 28, WOOD[2]); s.rect(5, 37, 10, 2, WOOD[3]); s.rect(5, 37, 10, 1, WOOD[1])
    s.rect(4, 12, 12, 2, WOOD[2])
    pl = ['#e2a860', '#c08040', '#94602c', '#6a4220']   # bronze plate, like the reference
    body = [(x, y) for y in range(12, 28) for x in range(4 - (y < 15) * 0, 16) if not (y > 24 and (x < 6 or x > 13))]
    s.shade(body, pl, 0, 1, 2)
    for (cx) in (4, 15):
        p = s.ell(cx, 13, 3.2, 2.4, pl[1]); s.shade(p, pl, 0, 1, 2)
    s.rect(6, 20, 8, 1, pl[3]); s.rect(9, 14, 2, 10, pl[0])
    hm = s.ell(10, 7, 4, 4.4, pl[1]); s.shade(hm, pl, 0, 1, 2); s.rect(7, 7, 7, 1, '#2a1a10'); s.rect(9, 7, 1, 4, '#2a1a10')
    s.p(10, 2, RED[1]); s.p(11, 2, RED[1]); s.p(12, 3, RED[2])
    return s
reg('istand', armour_stand(), 10, 39)
def door_flat():
    s = S(16, 28)
    for y in range(28):
        for x in range(16):
            top = 7 - math.sqrt(max(0, 49 - (x - 7.5) ** 2)) if y < 8 else 0
            if y >= top + 1:
                s.p(x, y, '#6a4428' if x % 4 else '#4a2e18')
    for y in (10, 20): s.rect(1, y, 14, 2, '#3e4452'); s.rect(1, y, 14, 1, '#7a8290')
    s.p(12, 15, GOLD[1]); s.p(12, 16, GOLD[2])
    # stone frame
    for y in range(28):
        for x in range(16):
            if s.get(x, y) and (x == 0 or x == 15 or (y <= 8 and s.get(x, y - 1) is None)): s.p(x, y, '#8d8c93')
    return s
dimg = door_flat().img()
SPR['idoor_l'] = (shear(dimg, .5), 0, 0); SPR['idoor_r'] = (shear(dimg, -.5), 0, 0)
def wallswords():
    s = S(20, 26)
    s.rect(0, 2, 20, 2, WOOD[2]); s.rect(0, 2, 20, 1, WOOD[0])
    for x0 in (3, 9, 15):
        for y in range(4, 22): s.p(x0, y, STEEL[1]); s.p(x0 + 1, y, STEEL[3])
        s.rect(x0 - 1, 21, 4, 1, GOLD[2]); s.rect(x0, 22, 2, 3, LEATH[2]); s.p(x0, 25, GOLD[1])
    return s
wimg = wallswords().img()
SPR['iswords_l'] = (shear(wimg, .5), 0, 0); SPR['iswords_r'] = (shear(wimg, -.5), 0, 0)
aimg = armour_stand().img()
def shelf():
    s = S(18, 30)
    s.rect(1, 0, 16, 30, WOOD[3]); s.rect(2, 1, 14, 28, '#2a1c12')
    for y in (9, 19, 28): s.rect(1, y, 16, 2, WOOD[1])
    cols = [RED[1], BLUE[1], GOLD[2], '#5aa060', PURP[1], '#c9b48a']
    r = random.Random(4)
    for y0 in (1, 11, 21):
        x = 2
        while x < 15:
            w = r.choice([1, 2, 2]); h = r.randint(5, 8); c = r.choice(cols)
            s.rect(x, y0 + 8 - h, w, h, c); x += w + (r.random() < .2)
    return s
simg = shelf().img()
SPR['ishelf_l'] = (shear(simg, .5), 0, 0); SPR['ishelf_r'] = (shear(simg, -.5), 0, 0)
