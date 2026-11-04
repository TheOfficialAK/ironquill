# The grand dungeons' set pieces (iq-m5-126; the user, 3 Nov: "grand dungeons are extra large and long with very intricate
# details and assets"): an ossuary's charnel heap, ore heaped in a great forge or a mine's gallery, a smith's quench tub,
# a carpet runner laid along a hall's other axis, and a mine's rails both ways. Exec'd last inside sprites.py (after
# bestiary81.py), so every older sprite keeps its place in the atlas. In scope: S, reg, finish, ground_shadow, _noise,
# decal, BONE. Drawn by the pixel-world-design rules: named hue-shifted ramps (warm lights, cool darks, never black), one
# light from the upper left, banded planes, a coloured selective outline, a contact shadow at the foot. Props named f_*
# are anchored at the centre of their floor tile; decals at the tile's top vertex.
import math, random

G6_BONE = ['#f6efdc', '#ddd2b4', '#b4a886', '#857a60', '#5a5242']
G6_DUST = ['#6e6252', '#5a4e40', '#463c32', '#342c26']
G6_ORE = ['#aaa6ac', '#827e86', '#5e5a62', '#403e46']
G6_RUST = ['#d89a62', '#b0683c', '#7e4428', '#52301e']
G6_COPPER = ['#8ec8a4', '#5e9a80', '#3e6c5c', '#2a4840']
G6_COAL = ['#5e5a66', '#44404c', '#302d38', '#24222a']
G6_GRAN = ['#b4b0ba', '#8e8a96', '#6c6874', '#4e4a56', '#36343e']
G6_IRON = ['#a4aab6', '#767c8a', '#525866', '#363a46']
G6_WATER = ['#6a8aa6', '#466682', '#2e4862', '#22344a']
G6_WOOD = ['#a07448', '#7c5432', '#5a3a22', '#3c2616']

def _lam(nx, ny, nz):
    L = (-.52, -.62, .58); n = math.sqrt(nx * nx + ny * ny + nz * nz) or 1
    return (nx * L[0] + ny * L[1] + nz * L[2]) / n

def _band(ramp, lam):
    i = 0 if lam > .72 else 1 if lam > .38 else 2 if lam > 0 else 3 if len(ramp) < 5 or lam > -.35 else 4
    return ramp[min(i, len(ramp) - 1)]

def bone_heap():
    """the charnel heap: a dome of long bones laid crosswise, skulls stacked in a row along its front (the way a charnel
    house keeps them), the whole on a dusty mound; about a person's waist high"""
    s = S(40, 36); x, y = 20, 29; r = random.Random(12601); nz = _noise(12602)
    ground_shadow(s, x + 2, y, 16, 5)
    # the mound of bone dust and splinters, a lit dome
    for yy in range(s.h):
        for xx in range(s.w):
            u, v = (xx + .5 - x) / 15, (yy + .5 - (y - 2)) / 5.5
            if u * u + v * v > 1: continue
            h = math.sqrt(max(0, 1 - u * u - v * v)); lam = _lam(-u, -v * .6, h + .3) + .12 * nz(xx * 2, yy * 2, 3)
            s.p(xx, yy, _band(G6_DUST, lam))
    # long bones heaped, back to front, each a shaft with knuckled ends, lit on top, shaded beneath
    items = []
    for k in range(15):
        a = r.random() * math.tau; d = math.sqrt(r.random())
        items.append((y - 4 + math.sin(a) * d * 4, x + math.cos(a) * d * 11, r.uniform(-.9, .9), r.randint(7, 11)))
    items.sort()
    for (cy, cx, sl, ln) in items:
        lift = int(11 * (1 - min(1, math.hypot((cx - x) / 13, (cy - y + 3) / 4.5))) ** .8)
        x0, y0 = int(cx - ln / 2), int(cy - lift + sl * ln * .3); x1, y1 = int(cx + ln / 2), int(cy - lift - sl * ln * .3)
        s.line(x0, y0, x1, y1, G6_BONE[1]); s.line(x0, y0 + 1, x1, y1 + 1, G6_BONE[3])
        for (ex, ey, sd) in ((x0, y0, -1), (x1, y1, 1)):
            s.p(ex, ey - 1, G6_BONE[0]); s.p(ex + sd, ey - 1, G6_BONE[1]); s.p(ex + sd, ey, G6_BONE[2]); s.p(ex, ey + 1, G6_BONE[3]); s.p(ex + sd, ey + 1, G6_BONE[4])
    # a row of skulls along the front, two high at the middle, each lit on its brow
    for (sx, sy) in ((x - 11, y - 1), (x - 4, y), (x + 3, y), (x + 10, y - 1), (x - 1, y - 7), (x + 6, y - 7)):
        pts = s.ell(sx + .5, sy - .5, 3.4, 3.1, G6_BONE[1])
        for (px, py) in pts:
            lam = _lam(px + .5 - sx - .5, py + .5 - sy + .5, 2.4)
            s.p(px, py, _band(G6_BONE, lam))
        for (ex, ey) in ((sx - 1, sy), (sx + 1, sy), (sx - 1, sy - 1)): s.p(ex, ey, '#2c2420')      # the eye sockets
        s.p(sx + 2, sy - 1, '#2c2420'); s.p(sx + 2, sy, '#2c2420')
        s.p(sx + .5, sy + 1, G6_BONE[4]); s.p(sx - 1, sy + 2, G6_BONE[3]); s.p(sx + 1, sy + 2, G6_BONE[3]); s.p(sx, sy + 2, G6_BONE[4])
    finish(s); reg('f_bonepile', s, x, y)
bone_heap()

def ore_heap():
    """ore heaped where it was tipped: angular lumps of grey rock streaked with rust and a green of copper, coal among it,
    each lump with a lit top facet, a side facet and a shadowed foot; knee high"""
    s = S(36, 26); x, y = 18, 20; r = random.Random(12611)
    ground_shadow(s, x + 2, y, 15, 4.4)
    lumps = []
    for k in range(22):
        a = r.random() * math.tau; d = math.sqrt(r.random())
        lumps.append((y - 2 + math.sin(a) * d * 3.6, x + math.cos(a) * d * 12, r.uniform(2.8, 4.2), r.random()))
    lumps.sort()
    for (cy, cx, rad, kind) in lumps:
        lift = 8 * (1 - min(1, math.hypot((cx - x) / 13, (cy - y + 2) / 4.2))) ** .9
        ox, oy = cx, cy - lift
        ramp = G6_COAL if kind < .2 else G6_RUST if kind < .45 else G6_COPPER if kind < .55 else G6_ORE      # coal, iron ore red with rust, copper green, grey rock
        n = r.randint(5, 7); ang0 = r.random() * math.tau
        poly = [(ox + math.cos(ang0 + i * math.tau / n) * rad * r.uniform(.8, 1.15), oy + math.sin(ang0 + i * math.tau / n) * rad * .72 * r.uniform(.8, 1.15)) for i in range(n)]
        xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
        for yy in range(int(min(ys)), int(max(ys)) + 2):
            for xx in range(int(min(xs)), int(max(xs)) + 2):
                px, py = xx + .5, yy + .5; inside = False
                for i in range(n):
                    (ax, ay), (bx, by) = poly[i], poly[(i + 1) % n]
                    if (ay > py) != (by > py) and px < ax + (py - ay) * (bx - ax) / (by - ay): inside = not inside
                if not inside: continue
                fx, fy = (px - ox) / rad, (py - oy) / (rad * .72)
                lam = _lam(-fx, -fy * 1.3, .55)      # faceted: a top plane, a side plane, a shadowed foot
                c = _band(ramp, lam)
                s.p(xx, yy, c)
    finish(s); reg('f_orepile', s, x, y)
ore_heap()

def quench_tub():
    """a smith's quench tub of granite blocks, iron-banded, dark water standing in it; a man's thigh high, round, so it
    needs no facing"""
    s = S(28, 30); x, y = 14, 24; rx, ry, h = 9.5, 4.6, 9
    ground_shadow(s, x + 2, y + 1, 12, 4)
    # the side: a cylinder lit from the left, coursed in two bands of block, an iron hoop between
    for yy in range(y - h - 6, y + 6):
        for xx in range(int(x - rx) - 1, int(x + rx) + 2):
            u = (xx + .5 - x) / rx
            if abs(u) > 1: continue
            top = y - h + math.sqrt(1 - u * u) * ry; bot = y + math.sqrt(1 - u * u) * ry
            if not (top <= yy + .5 <= bot): continue
            lam = _lam(u, .25, math.sqrt(1 - u * u) * .6)
            c = _band(G6_GRAN, lam - .15)
            zz = bot - (yy + .5)
            if abs(zz - h * .55) < .8: c = _band(G6_IRON, lam)            # the iron hoop
            elif int(zz) % 4 == 0 and zz > 1: c = G6_GRAN[min(4, G6_GRAN.index(c) + 1)]   # the block courses
            elif int((math.asin(max(-1, min(1, u))) * 6 + (1 if zz > h * .55 else 0) * 1.5)) % 3 == 0 and abs(u) < .95 and int(zz * 2) % 8 == 3: c = G6_GRAN[min(4, G6_GRAN.index(c) + 1)]
            s.p(xx, yy, c)
    # the rim, and the water standing a little below it
    for yy in range(s.h):
        for xx in range(s.w):
            d = ((xx + .5 - x) / rx) ** 2 + ((yy + .5 - (y - h)) / ry) ** 2
            if d > 1: continue
            if d > .62: s.p(xx, yy, G6_GRAN[0] if yy + .5 < y - h else G6_GRAN[1])
            else:
                c = G6_WATER[2] if d > .45 and yy + .5 < y - h else G6_WATER[1] if (yy + .5 > y - h + 1) else G6_WATER[2]
                if (xx - x) == -3 and yy == y - h - 1: c = '#c8dcec'      # a glint
                if (xx - x) == -2 and yy == y - h - 1: c = G6_WATER[0]
                s.p(xx, yy, c)
    finish(s); reg('f_quench', s, x, y)
quench_tub()

# ---------------- decals laid along a hall's or a gallery's axis: the whole tile (no margin), so cells join end to end
def _decal_full(name, fn):
    s = S(34, 18, False)
    for y in range(18):
        for x in range(34):
            a, b = (x - 1 + .5 - 16) / 16, (y - 1 + .5) / 8
            u, v = (a + b) / 2, (b - a) / 2
            if not (0 <= u <= 1 and 0 <= v <= 1): continue
            c = fn(u, v, None)
            if c: s.p(x, y, c)
    reg(name, s, 17, 1)
def runner_u(u, v, r):
    """the crimson runner (hallart.py d_runner) turned: its borders on the long sides along u, so cells join end to end"""
    if v < .06 or v > .94: return None
    if v < .13 or v > .87: return GOLD[2]
    if v < .18 or v > .82: return '#5a1410'
    return '#b8402e' if (int(u * 6) + int(abs(v - .5) * 10)) % 4 == 0 else '#9a2a24'
_decal_full('d_runner_u', runner_u)

def _rails(along_u):
    def f(u, v, r):
        a, b = (u, v) if along_u else (v, u)      # a: along the track, b: across it
        if abs(b - .3) < .045 or abs(b - .7) < .045: return G6_IRON[0] if b < .3 or (.5 < b < .7) else G6_IRON[2]      # two iron rails, a lit edge
        if abs(b - .3) < .075 or abs(b - .7) < .075: return G6_IRON[3]
        k = (a * 4) % 1                                                     # four sleepers a cell
        if .18 < b < .82 and k < .32: return G6_WOOD[1] if k < .1 else G6_WOOD[2] if k < .24 else G6_WOOD[3]
        return None
    return f
_decal_full('d_rails_u', _rails(True))
_decal_full('d_rails_v', _rails(False))
