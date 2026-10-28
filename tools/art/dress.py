# Dungeon dressing (the user, 28 Oct: "more variety ... instance/dungeon assets"): a heap of bones, a broken column,
# an iron cage, a rusted weapon rack, a fallen beam on rubble, a candle-heaped column drum (lit), a broken sarcophagus,
# a torn standard, a stone brazier (lit), shackles, stalagmites and a corner cobweb. Exec'd inside sprites.py after
# flora.py, so S, reg, solid, mk, P_, the palettes, ground_shadow, finish and limb are in scope. Props named f_* are
# anchored at the centre of their floor tile. The two lit pieces are shaped for view/world.js's light kinds: the
# brazier's coals sit 11 px above the anchor (light 1: the flame rises 12 px up), the candles' wicks 30 px up at
# -6, 0 and +7 (light 'candle', like f_candelabra).
import math, random

RUST = ['#c88250', '#9a5632', '#6e3a24', '#4a2618']
COL = ['#b6b2ba', '#96929c', '#76727e', '#5a5662', '#423e4a']
WAX = ['#fff8e6', '#efe2c4', '#cdbd98', '#a8966e']

def bones_pile():
    s = S(36, 26); x, y = 18, 17; r = random.Random(813)
    ground_shadow(s, x + 1, y, 13, 4.2)
    mound = s.ell(x, y - 1, 10, 3.6, '#4a4034'); s.shade(mound, ['#5e5242', '#4a4034', '#3a3228'])
    # loose bones heaped back to front, each a two-pixel shaft with knuckled ends, lit on top and shaded under
    items = []
    for k in range(11):
        a = r.random() * math.tau; d = math.sqrt(r.random())
        items.append((y - 1 + math.sin(a) * d * 3.4, x + math.cos(a) * d * 9, r.uniform(-.8, .8), r.randint(6, 9)))
    items.sort()
    for (cy, cx, sl, ln) in items:
        lift = int(4 * (1 - min(1, math.hypot((cx - x) / 9, (cy - y + 1) / 3.4))))
        x0, y0 = int(cx - ln / 2), int(cy - lift + sl * ln * .3); x1, y1 = int(cx + ln / 2), int(cy - lift - sl * ln * .3)
        s.line(x0, y0, x1, y1, BONE[1]); s.line(x0, y0 + 1, x1, y1 + 1, BONE[3])
        for (ex, ey, sd) in ((x0, y0, -1), (x1, y1, 1)):
            s.p(ex, ey - 1, BONE[0]); s.p(ex + sd, ey - 1, BONE[1]); s.p(ex + sd, ey, BONE[2]); s.p(ex, ey + 1, BONE[3]); s.p(ex + sd, ey + 1, BONE[3])
    # a ribcage and three skulls on top
    for k in range(4): s.line(x + 3 + k * 2, y - 7, x + 2 + k * 2, y - 4, BONE[1]); s.p(x + 3 + k * 2, y - 7, BONE[0]); s.p(x + 2 + k * 2, y - 4, BONE[3])
    s.line(x + 2, y - 8, x + 10, y - 8, BONE[2])
    for (sx, sy) in ((x - 4, y - 6), (x + 8, y - 2), (x - 9, y)):
        pts = s.ell(sx, sy, 3, 2.6, BONE[1]); s.shade(pts, [BONE[0], BONE[1], BONE[3]])
        s.p(sx - 1, sy, '#2a2018'); s.p(sx + 1, sy, '#2a2018'); s.p(sx, sy + 1, '#2a2018'); s.p(sx, sy + 2, BONE[3])
    finish(s); reg('f_bones', s, x, y)
bones_pile()

def column_shade(f):
    return COL[0] if f < .18 else COL[1] if f < .45 else COL[2] if f < .75 else COL[3]

def pillar_broken():
    s = S(42, 50); x, y = 17, 42; r = random.Random(821)
    ground_shadow(s, x + 5, y, 17, 5)
    # the plinth
    for yy in range(y - 5, y + 1):
        for xx in range(x - 8, x + 9): s.p(xx, yy, column_shade((xx - x + 8) / 16) if yy > y - 5 else COL[0])
    s.rect(x - 8, y, 17, 1, COL[3])
    # the shaft, snapped off in a jagged break; flutes run up it
    tops = {}
    for xx in range(x - 6, x + 7):
        tops[xx] = y - 30 + int(abs(math.sin(xx * 1.7)) * 5 + (xx - x) * .5 + r.randint(0, 2))
        for yy in range(tops[xx], y - 5):
            f = (xx - x + 6) / 12; c = column_shade(f)
            if (xx - x) % 3 == 0 and f > .1: c = COL[min(4, COL.index(c) + 1)]
            if (yy - (y - 30)) % 11 == 0: c = COL[3]
            s.p(xx, yy, c)
        s.p(xx, tops[xx], COL[0] if xx < x + 2 else COL[1]); s.p(xx, tops[xx] + 1, COL[1] if xx < x + 2 else COL[2])
    # the fallen drum, lying in front to the right, its round end towards us
    A, B, rad = (x + 6, y - 6), (x + 20, y + 1), 5.5
    ax, ay = B[0] - A[0], B[1] - A[1]; L = math.hypot(ax, ay); ux, uy = ax / L, ay / L; nx, ny = -uy, ux
    for yy in range(s.h):
        for xx in range(s.w):
            px, py = xx + .5 - A[0], yy + .5 - A[1]; t = px * ux + py * uy; o = px * nx + py * ny
            if 0 <= t <= L and abs(o) <= rad:
                q = o / rad; s.p(xx, yy, COL[0] if q < -.6 else COL[1] if q < -.1 else COL[2] if q < .5 else COL[3])
    for yy in range(s.h):
        for xx in range(s.w):
            d = ((xx + .5 - B[0]) / 3.2) ** 2 + ((yy + .5 - B[1]) / rad) ** 2
            if d <= 1: s.p(xx, yy, COL[1] if d < .55 else COL[2])
    for (cx, cy) in ((x - 10, y - 1), (x - 7, y + 2), (x + 3, y + 3)):
        pts = s.ell(cx, cy, 1.8, 1.3, COL[2]); s.p(int(cx) - 1, int(cy) - 1, COL[0])
    finish(s); reg('f_pillar_broken', s, x, y)
pillar_broken()

def cage():
    s = S(30, 50); x, y = 15, 45
    ground_shadow(s, x + 3, y, 12, 4)
    IR = IRON
    pts = s.ell(x, y - 2, 10.5, 4.4, IR[2]); s.shade(pts, [IR[1], IR[2], IR[3]])
    def bar(a, col, hi):
        bx = x + math.cos(a) * 10; by0 = y - 2 + math.sin(a) * 4.2; by1 = y - 32 + math.sin(a) * 4.2
        for yy in range(int(by1), int(by0) + 1): s.p(int(round(bx)), yy, col)
        if hi: s.p(int(round(bx)) - 1, int(by1) + 2, IR[0])
    angs = [k / 10 * math.tau + .15 for k in range(10)]
    for a in angs:
        if math.sin(a) < 0: bar(a, IR[3], False)
    for k in range(40):                                   # the top hoop and band, back half
        a = k / 40 * math.tau
        if math.sin(a) < 0: s.p(int(round(x + math.cos(a) * 10)), int(round(y - 32 + math.sin(a) * 4.2)), IR[2]); s.p(int(round(x + math.cos(a) * 10)), int(round(y - 18 + math.sin(a) * 4.2)), IR[3])
    # someone left in it a long time ago: slumped bones and a skull
    sk = s.ell(x - 1, y - 12, 2.8, 2.4, BONE[1]); s.shade(sk, [BONE[0], BONE[1], BONE[2]]); s.p(x - 2, y - 12, '#2a2018'); s.p(x, y - 12, '#2a2018')
    for k in range(3): s.line(x - 3 + k * 2, y - 9, x - 4 + k * 2, y - 5, BONE[2])
    s.line(x - 6, y - 4, x + 5, y - 3, BONE[1]); s.line(x + 2, y - 6, x + 7, y - 4, BONE[2])
    for a in angs:
        if math.sin(a) >= 0: bar(a, IR[1], True)
    for k in range(40):
        a = k / 40 * math.tau
        if math.sin(a) >= 0:
            s.p(int(round(x + math.cos(a) * 10)), int(round(y - 32 + math.sin(a) * 4.2)), IR[1]); s.p(int(round(x + math.cos(a) * 10)), int(round(y - 18 + math.sin(a) * 4.2)), IR[1])
    # the domed top and the ring it hung by
    for a in angs:
        bx = x + math.cos(a) * 10; by = y - 32 + math.sin(a) * 4.2
        s.line(int(round(bx)), int(round(by)), x, y - 40, IR[2] if math.sin(a) < 0 else IR[1])
    s.ell(x, y - 42, 2.2, 2, IR[1]); s.p(x, y - 42, IR[3]); s.p(x - 1, y - 43, IR[0])
    finish(s); reg('f_cage', s, x, y)
cage()

def rack_rust():
    s = S(30, 34); x, y = 15, 30
    ground_shadow(s, x + 2, y, 13, 3)
    W2 = ['#7a5a40', '#5e4430', '#463020', '#2e1e14']
    s.rect(3, 6, 2, 24, W2[1]); s.rect(3, 6, 1, 24, W2[0]); s.rect(25, 9, 2, 21, W2[2]); s.rect(3, 9, 24, 2, W2[1]); s.rect(3, 9, 24, 1, W2[0])
    s.rect(3, 26, 24, 2, W2[1]); s.p(26, 8, W2[3]); s.p(25, 8, W2[2])                    # one upright split off short
    # what is left in it: a rusted sword, a broken spear, a notched axe; one slot empty
    s.rect(8, 4, 2, 20, RUST[1]); s.p(8, 4, RUST[0]); s.p(9, 12, RUST[3]); s.p(8, 17, RUST[2]); s.rect(6, 23, 6, 1, RUST[2]); s.rect(8, 24, 2, 4, LEATH[3])
    s.rect(14, 12, 1, 17, W2[1]); s.p(14, 11, W2[0]); s.p(15, 12, W2[3])                    # the spear, snapped, its head gone
    s.rect(20, 5, 1, 24, W2[1]); s.rect(21, 5, 4, 6, RUST[1]); s.p(24, 5, RUST[0]); s.p(23, 7, RUST[3]); s.p(24, 9, RUST[2])
    s.line(27, 29, 22, 18, RUST[2]); s.p(22, 18, RUST[0])                                    # a blade fallen against the end
    for (px, py) in ((4, 14), (4, 20), (10, 27), (19, 10)): s.p(px, py, RUST[1])            # rust stains on the wood
    finish(s); reg('f_rack_rust', s, x, y)
rack_rust()

def beam():
    s = S(40, 34); x, y = 20, 25; r = random.Random(841)
    ground_shadow(s, x + 2, y, 16, 4.6)
    for (cx, cy, rx, ry) in ((10, 22, 5, 3.4), (16, 18, 6, 4.2), (8, 16, 4, 3), (22, 23, 4, 2.8), (13, 13, 3.6, 2.6)):
        pts = s.ell(cx, cy, rx, ry, STONE[2]); s.shade(pts, [STONE[1], STONE[2], STONE[3]])
    # the beam: square-cut oak, one end on the floor, the other up on the rubble, its top face catching the light
    A, B = (34, 26), (7, 8)
    ax, ay = B[0] - A[0], B[1] - A[1]; L = math.hypot(ax, ay); ux, uy = ax / L, ay / L; nx, ny = -uy, ux
    for yy in range(s.h):
        for xx in range(s.w):
            px, py = xx + .5 - A[0], yy + .5 - A[1]; t = px * ux + py * uy; o = px * nx + py * ny
            if t < 0 or t > L - (2 if o > 0 else 0) or abs(o) > 3.2: continue
            c = OAK[0] if o > 1.2 else OAK[1] if o > -1 else OAK[2]
            if int(t) % 7 == 0 and o > -1: c = OAK[3] if o < 1.2 else OAK[1]
            s.p(xx, yy, c)
    for k in range(4): s.p(B[0] - 1 + k, B[1] - 2 + (k % 2) * 2, '#d8b080')                 # the splintered end
    s.rect(31, 25, 1, 3, OAK[3])
    for k in range(7): s.p(x - 12 + r.randint(0, 26), y + r.randint(-1, 2), STONE[r.randint(1, 2)])
    finish(s); reg('f_beam', s, x, y)
beam()

def candles():
    s = S(26, 44); x, y = 12, 38
    ground_shadow(s, x + 3, y, 10, 3.2)
    # a column drum, years of wax run down its sides
    for yy in range(y - 19, y + 1):
        for xx in range(x - 7, x + 8): s.p(xx, yy, column_shade((xx - x + 7) / 14))
    for xx in range(x - 7, x + 8):
        d = abs(xx + .5 - x - .5) / 7.5; s.p(xx, y + int(math.sqrt(max(0, 1 - d * d)) * 2), COL[3])
    top = s.ell(x + .5, y - 19, 7.5, 2.6, COL[0])
    for (xx, yy) in top: s.p(xx, yy, WAX[1] if (xx + yy) % 3 else WAX[2])
    for (dx, ln) in ((-6, 9), (-3, 5), (1, 11), (4, 6), (6, 8), (-1, 3)):
        for k in range(ln): s.p(x + dx, y - 18 + k, WAX[1] if k < ln - 1 else WAX[2])
        s.p(x + dx + 1, y - 18 + ln - 2, WAX[2])
    # three tall candles (their wicks where the game lights them) and stubs between
    for (cx, top_) in ((x - 7, y - 30), (x - 1, y - 30), (x + 6, y - 30)):
        s.rect(cx, top_ + 1, 2, y - 19 - top_, WAX[1]); s.p(cx, top_ + 1, WAX[0]); s.rect(cx + 1, top_ + 2, 1, y - 20 - top_, WAX[2]); s.p(cx + 1, top_, '#3a2a1e')
    for (cx, h) in ((x - 4, 4), (x + 3, 5), (x + 1, 3)): s.rect(cx, y - 19 - h, 2, h, WAX[1]); s.p(cx, y - 19 - h, WAX[0]); s.p(cx + 1, y - 20 - h, '#3a2a1e')
    for (cx, cy, h) in ((x - 9, y + 1, 3), (x + 9, y, 4), (x + 5, y + 3, 2)):           # stubs on the floor
        s.rect(cx, cy - h, 2, h, WAX[1]); s.p(cx, cy - h, WAX[0]); s.p(cx + 1, cy - 1, WAX[2])
    finish(s); reg('f_candles', s, x, y)
candles()

def sarc_broken():
    def open_top(f, u, v, z):
        if f == 't': return '#14100e' if (.06 < u < .78 and .06 < v < .48) else GRAN[0]
        return stone_paint(GRAN, 4)(f, u, v, z)
    def lid(f, u, v, z):
        if f == 't':
            if abs(u - .08 - v * .3) < .02: return GRAN[3]                            # the crack it broke along
            return GRAN[1] if (u < .03 or u > .4 or v < .03 or v > .54) else GRAN[0]
        return GRAN[1] if f == 'l' else GRAN[2]
    boxes = [(.04, .2, 0, .92, .62, 3, stone_paint(GRAN)), (.08, .24, 3, .84, .54, 9, open_top),
             (.5, .22, 12, .44, .58, 3, lid),                                             # half the lid still on, skewed
             (-.02, .86, 0, .42, .14, 3, flat([GRAN[0], GRAN[1], GRAN[2]])),           # the other half fallen in front
             (.48, .9, 0, .12, .1, 2, flat([GRAN[1], GRAN[2], GRAN[3]]))]                # a chip off it
    def extra(s, O):
        for (u, v) in ((.2, .4), (.32, .34)):
            x, y = P_(O, u, v, 12); s.p(x, y, BONE[1]); s.p(x + 1, y, BONE[2])
        x, y = P_(O, .22, .3, 12); s.p(x, y, '#3a3a30'); s.p(x + 1, y + 1, '#3a3a30')
    mk('f_sarc_broken', 20, boxes, extra)
sarc_broken()

def banner_torn():
    s = S(28, 52); x, y = 13, 47; r = random.Random(851)
    ground_shadow(s, x + 3, y, 8, 2.6)
    s.rect(x - 3, y - 4, 7, 5, GRAN[1]); s.rect(x - 3, y - 4, 7, 1, GRAN[0]); s.rect(x + 2, y - 3, 2, 4, GRAN[2])     # the socket stone
    s.rect(x, 4, 2, y - 8, WOOD[2]); s.rect(x, 4, 1, y - 8, WOOD[1]); s.p(x, 3, BRONZE[0]); s.p(x + 1, 3, BRONZE[1])
    s.rect(4, 8, 20, 2, WOOD[2]); s.rect(4, 8, 20, 1, WOOD[1]); s.p(3, 8, BRONZE[1]); s.p(24, 8, BRONZE[1])
    F = ['#b0525a', '#8a3a44', '#6a2832', '#481a22']
    for xx in range(5, 23):
        ln = 26 - int(abs(math.sin(xx * 2.3)) * 9) - r.randint(0, 4)
        fold = (xx - 5) % 6
        c = F[0] if fold < 1 else F[1] if fold < 3 else F[2] if fold < 5 else F[3]
        for yy in range(10, 10 + ln):
            if r.random() < .03 and yy > 16: continue                                 # moth holes
            s.p(xx, yy + (1 if xx % 6 == 5 else 0), c)
    for (px, py) in ((12, 18), (13, 18), (14, 19), (12, 20), (15, 21), (13, 22)): s.p(px, py, '#a8884a')   # a faded emblem
    for (px, py) in ((9, 26), (10, 27), (18, 23)): s.p(px, py, F[3])
    finish(s); reg('f_banner_torn', s, x, y)
banner_torn()

def brazier_stone():
    s = S(26, 26); x, y = 13, 22
    ground_shadow(s, x + 3, y, 9, 2.8)
    for yy in range(y - 7, y + 1):                                                     # a squat fluted pedestal
        for xx in range(x - 4, x + 5):
            f = (xx - x + 4) / 8; c = column_shade(f)
            if (xx - x) % 2 == 0 and .1 < f < .9: c = COL[min(4, COL.index(c) + 1)]
            s.p(xx, yy, c)
    s.rect(x - 5, y - 1, 11, 2, COL[2]); s.rect(x - 5, y - 1, 11, 1, COL[1])
    for yy in range(y - 12, y - 7):                                                    # the bowl, wider at the rim
        hw = 5 + (yy - (y - 12)) * -0 + (4 - (yy - (y - 12)))
        for xx in range(x - hw, x + hw + 1): s.p(xx, yy, column_shade((xx - x + hw) / (2 * hw)))
    rim = s.ell(x + .5, y - 12, 9.5, 3, COL[1])
    for (xx, yy) in rim: s.p(xx, yy, COL[0] if xx < x - 3 else COL[1])
    coal = s.ell(x + .5, y - 12, 7.5, 2, '#2a1a12')
    for (px, py) in ((x - 4, y - 12), (x - 1, y - 13), (x + 2, y - 12), (x + 5, y - 12), (x, y - 11), (x + 3, y - 13)): s.p(px, py, '#ff9a3a')
    s.p(x + 1, y - 12, '#ffe08a')
    s.no.update(coal)
    finish(s); reg('f_brazier_stone', s, x, y)
brazier_stone()

def shackles():
    s = S(34, 18); x, y = 17, 10
    ground_shadow(s, x, y + 1, 13, 3.4)
    s.ell(x, y - 1, 3, 1.6, IRON[3]); s.rect(x - 1, y - 3, 3, 2, IRON[2]); s.p(x - 1, y - 3, IRON[0])               # the ring in the floor
    for k in range(2):
        a = .5 + .7 * k
        x0, y0 = x, y - 1
        for side, (tx, ty) in ((-1, (x - 12, y + 3 - k * 5)), (1, (x + 12, y + 4 - k * 6))):
            if (side < 0) != (k == 0): continue
            n = 9
            for q in range(n + 1):
                u = q / n; px = x0 + (tx - x0) * u; py = y0 + (ty - y0) * u + math.sin(u * math.pi) * 2
                s.p(int(round(px)), int(round(py)), IRON[1] if q % 2 else IRON[2])
            cuff = s.ell(tx, ty, 2.6, 1.6, IRON[2]); s.p(int(tx), int(ty), '#1a1612'); s.p(int(tx) - 1, int(ty) - 1, IRON[0])
    finish(s); reg('f_shackles', s, x, y)
shackles()

def stalagmites():
    s = S(34, 44); x, y = 17, 38; nz = _noise(861)
    ground_shadow(s, x + 2, y, 14, 4)
    base = s.ell(x, y - 1, 12, 3.6, STONE[2]); s.shade(base, [STONE[1], STONE[2], STONE[3]])
    R = ['#bab4aa', '#948e84', '#726c64', '#544e48', '#3a3632']
    for (cx, h, w) in ((x - 1, 34, 5.5), (x + 7, 22, 4.2), (x - 8, 16, 3.8), (x + 3, 11, 3.2), (x - 4, 8, 2.6)):
        for yy in range(y - h, y + 1):
            f = (y - yy) / h; hw = w * (1 - f) ** .8 + .6
            for xx in range(int(cx - hw), int(cx + hw) + 1):
                d = (xx + .5 - cx) / hw
                if abs(d) > 1: continue
                lam = -d * .7 + .25 + .15 * nz(xx * 2, yy * 2, 2)
                c = R[0] if lam > .75 else R[1] if lam > .35 else R[2] if lam > -.1 else R[3] if lam > -.5 else R[4]
                if (yy + int(nz(xx, yy, 3) * 2)) % 6 == 0: c = R[min(4, R.index(c) + 1)]       # mineral bands
                s.p(xx, yy, c)
        s.p(int(cx) - 1, y - int(h * .55), '#e8f0f6')                                       # wet glints
    finish(s); reg('f_stalag', s, x, y)
stalagmites()

def cobweb():
    """an old web filling the back corner of a room: drawn as a sheet hung between the two back walls"""
    s = S(34, 46, False); x, y = 17, 40
    hub = (x, y - 36)
    TH = (226, 226, 236, 150); TH2 = (200, 200, 214, 110)
    rim = []
    for k in range(9):
        u = k / 8; px = x - 15 + u * 30
        py = y - 22 + abs(u - .5) * 2 * -10 + math.sin(u * math.pi) * 9            # rises to the walls, sags in the middle
        rim.append((px, py))
    for (px, py) in rim:
        n = int(max(abs(px - hub[0]), abs(py - hub[1]))) + 1
        for q in range(n + 1):
            t = q / n; s.p(int(round(hub[0] + (px - hub[0]) * t)), int(round(hub[1] + (py - hub[1]) * t)), TH)
    for f in (.3, .52, .74, .92):
        for i in range(len(rim) - 1):
            ax, ay = hub[0] + (rim[i][0] - hub[0]) * f, hub[1] + (rim[i][1] - hub[1]) * f
            bx, by = hub[0] + (rim[i + 1][0] - hub[0]) * f, hub[1] + (rim[i + 1][1] - hub[1]) * f
            n = int(max(abs(bx - ax), abs(by - ay))) + 1
            for q in range(n + 1):
                t = q / n; s.p(int(round(ax + (bx - ax) * t)), int(round(ay + (by - ay) * t + math.sin(t * math.pi) * 1.2)), TH2)
    for (px, py) in ((x - 6, y - 24), (x + 4, y - 20), (x + 9, y - 27)): s.p(px, py, (255, 255, 255, 220))     # dust caught in it
    s.p(x + 2, y - 26, (30, 24, 20, 255)); s.p(x + 3, y - 26, (30, 24, 20, 255)); s.p(x + 2, y - 25, (60, 40, 30, 255))   # its spider
    reg('f_web', s, x, y)
cobweb()
