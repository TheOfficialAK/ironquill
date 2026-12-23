"""The owner's painted start pages (23 Dec) made into the start page's scenes: python3 tools/art/startpaint.py <folder of the
pictures> [the names' beginnings]. Each 792 x 1760 picture is snapped to the scene's own 144 x 320 pixels (the commonest colour of each
cell, never a blend) and laid as panels side by side: sky | land (its sky cut out, so clouds, stars and the Unending pass
behind it) | bits (what moves by itself: a raiders' flag, the great beast). What the game draws live is painted out here:
the flames, the eyes in the dark, the guild's banners, the stars. Hand work by scene is below. View: src/view/startpaint.js."""
import sys, os, glob
from collections import deque
from PIL import Image, ImageDraw
import numpy as np
W, H = 144, 320
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'start')

def snap(f):
    im = Image.open(f).convert('RGB'); q = im.quantize(160, dither=0); p = np.asarray(q); pal = np.array(q.getpalette()[:480]).reshape(-1, 3); o = np.zeros((H, W, 3), np.uint8)
    for y in range(H):
        for x in range(W):
            c = p[int(y*5.5 + .5):int((y + 1)*5.5 + .5), int(x*5.5 + .5):int((x + 1)*5.5 + .5)]; o[y, x] = pal[np.bincount(c.ravel()).argmax()]
    return o
rnd = lambda x, y, s=0: (((x*374761393 + y*668265263 + s*1274126177) ^ ((x*374761393 + y*668265263 + s*1274126177) & 0xffffffff) >> 13)*1274126177 & 0xffffffff)/4294967296
def poly(pts):
    m = Image.new('1', (W, H)); ImageDraw.Draw(m).polygon([tuple(p) for p in pts], fill=1, outline=1); return np.asarray(m).copy()
def below(pts):
    """the land: everything at or under a skyline of points"""
    m = np.zeros((H, W), bool); xs, ys = zip(*pts)
    for x in range(W): m[int(round(np.interp(x, xs, ys))):, x] = True
    return m
def flood(a, rows, tol, ymax):
    """the sky of a day picture: from the top row, every joined pixel near a colour of its first rows"""
    S = np.unique(a[:rows].reshape(-1, 3), axis=0).astype(int); ok = np.min(np.abs(a[:, :, None, :].astype(int) - S[None, None]).sum(-1), axis=2) <= tol; ok[ymax:] = False
    m = np.zeros((H, W), bool); m[0] = True; q = deque((0, x) for x in range(W))
    while q:
        y, x = q.popleft()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            v, u = y + dy, x + dx
            if 0 <= v < H and 0 <= u < W and ok[v, u] and not m[v, u]: m[v, u] = True; q.append((v, u))
    return m
def sky_under(a, land):
    """the sky panel: the picture's sky, each land pixel taking the sky above it"""
    s = a.copy()
    for x in range(W):
        for y in range(1, H):
            if land[y, x]: s[y, x] = s[y - 1, x]
    return s
def rooted(m):
    """the land that stands on the ground: no stray specks up in the sky"""
    o = np.zeros_like(m); q = deque((H - 1, x) for x in range(W)); o[H - 1] = True
    while q:
        y, x = q.popleft()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            v, u = y + dy, x + dx
            if 0 <= v < H and 0 <= u < W and m[v, u] and not o[v, u]: o[v, u] = True; q.append((v, u))
    return o
def save(name, sky, land, mask, bits=None):
    n = 3 if bits is not None else 2; o = np.zeros((H, W*n, 4), np.uint8); o[:, :W, :3] = sky; o[:, :W, 3] = 255
    o[:, W:2*W, :3] = land; o[:, W:2*W, 3] = mask*255
    if bits is not None: o[:, 2*W:] = bits
    o[o[..., 3] == 0] = 0; cols, inv = np.unique(o.reshape(-1, 4), axis=0, return_inverse=True)
    if len(cols) > 256: raise SystemExit(f'{name}: {len(cols)} colours')
    im = Image.fromarray(inv.reshape(H, W*n).astype(np.uint8), 'P'); im.putpalette(cols[:, :3].astype(np.uint8).tobytes()); os.makedirs(OUT, exist_ok=True)
    im.save(os.path.join(OUT, name + '.png'), optimize=True, transparency=bytes(cols[:, 3].astype(np.uint8))); print(name, len(cols), 'colours', os.path.getsize(os.path.join(OUT, name + '.png')), 'bytes')

def lair(a):
    # the fires out, the wall behind them in their glow; the eyes shut
    for x0, x1, y0, y1 in ((21, 34, 152, 160), (118, 133, 146, 161)):
        for y in range(y0, y1):
            for x in range(x0, x1):
                if a[y, x].sum() > 470: a[y, x] = (214, 124, 60) if rnd(x, y, 3) > .3 else (190, 104, 58)
    for y in range(136, 147):
        for x in range(82, 101): a[y, x] = a[150, 90] if rnd(x, y//2, 5) > .4 else a[128, 90]
    save('lair', np.zeros_like(a), a, np.ones((H, W), bool))
def watch(a):
    land = below([(0, 112), (12, 105), (14, 105), (24, 112), (38, 111), (57, 102), (60, 102), (66, 109), (83, 104), (97, 86), (99, 86), (111, 104), (112, 104), (143, 70)])
    # the brazier's flame out down to its basket: the dark wood behind it
    for y in range(136, 151):
        for x in range(29, 47):
            if a[y, x, 0] > 95 and a[y, x, 0] > a[y, x, 2] + 10: a[y, x] = a[y, 15 + (x*7 + y*3) % 12]
    # the banner taken down: the stone behind it, its bar kept
    st = a[150:180, 111:119].copy()
    for y in range(129, 190):
        for x in range(123, 137):
            if y < 129 + 56: a[y, x] = np.clip(st[(y - 129) % 30, (x - 123 + (y//6 % 2)*3) % 8].astype(int)*.86, 0, 255)
    save('watch', sky_under(a, land), a, land)
def road(a):
    # the town's pennant off its tower (it flies live)
    for y in range(87, 92):
        for x in range(121, 129):
            if a[y, x, 0] > a[y, x, 2] + 20 and a[y, x].sum() < 560: a[y, x] = a[y, 130]
    m = flood(a, 56, 20, 112)
    # the clouds belong to the sky: pale and joined to it, above the hills
    pale = (a.astype(int).min(2) > 180); pale[112:] = False; q = deque(zip(*np.nonzero(m)))
    while q:
        y, x = q.popleft()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            v, u = y + dy, x + dx
            if 0 <= v < H and 0 <= u < W and pale[v, u] and not m[v, u] and not (x > 80 and v > 98): m[v, u] = True; q.append((v, u))
    land = rooted(~m); save('road', sky_under(a, land), a, land)
def camp(a):
    land = below([(0, 45), (4, 44), (8, 35), (9, 35), (17, 52), (22, 60), (26, 58), (28, 53), (31, 58), (38, 73), (42, 75), (45, 68), (49, 76), (54, 75), (66, 74), (75, 70), (80, 71), (90, 76), (103, 76), (106, 74), (110, 76), (112, 67), (121, 68), (122, 60), (129, 60), (130, 68), (136, 68), (138, 76), (143, 75)])
    # the painted stars out: the game's own twinkle there
    for y in range(0, 34):
        base = np.median(a[y], axis=0)
        for x in range(W):
            if not land[y, x] and np.abs(a[y, x] - base).sum() > 24: a[y, x] = base
    # the fire's heart down to embers under the pot
    for y in range(149, 160):
        for x in range(14, 34):
            if a[y, x].sum() > 480: a[y, x] = (196, 104, 58) if y < 155 else (226, 140, 70)
    save('camp', sky_under(a, land), a, land)
def siege(a):
    land = below([(0, 73), (3, 72), (5, 74), (12, 78), (30, 81), (40, 69), (43, 67), (44, 69), (55, 80), (56, 78), (60, 75), (63, 75), (70, 79), (76, 80), (85, 71), (88, 71), (97, 81), (98, 80), (112, 79), (116, 77), (123, 74), (126, 74), (132, 78), (143, 79)])
    # the raiders' flags off their poles (they fly live)
    for x0, y0, x1, y1, s in ((14, 66, 33, 93, 33), (131, 90, 143, 107, 125)):
        for y in range(y0, y1):
            for x in range(x0, x1):
                r, g, b = a[y, x].astype(int)
                if (r > 48 and r > b + 4) or r + g + b < 70: a[y, x] = a[y, (6 if s < 40 and y < 80 else s) + x % 3]
    # the guild's banners off the towers
    for x0, x1, y0, y1, s in ((44, 52, 96, 111, 43), (88, 96, 97, 111, 87)):
        for y in range(y0, y1):
            for x in range(x0, x1): a[y, x] = a[y - (y % 3), s] if rnd(x, y, 7) > .18 else np.clip(a[y, s].astype(int)*.9, 0, 255)
    # the moon down from behind the title, over the hills at the right
    sky = sky_under(a, land); moon = [(y, x, a[y, x].copy()) for y in range(30, 52) for x in range(110, 133) if a[y, x].astype(int).sum() > 480]
    halo = {}
    for y in range(26, 54):
        for x in range(106, 137):
            sky[y, x] = a[y, 100] if y < 47 or a[y, x].astype(int).sum() > 330 or np.abs(a[y, x].astype(int) - a[y, 100]).sum() < 40 else sky[y, x]
    cx, cy = 121, 66
    for y in range(cy - 13, cy + 14):
        for x in range(cx - 13, cx + 14):
            d = np.hypot(x - cx, y - cy)
            if x < W and 6 < d < 13: sky[y, x] = np.clip(sky[y, x].astype(int) + ((30, 34, 44) if d < 9 else (14, 17, 26)), 0, 255)
    oy, ox = int(round(np.mean([m[0] for m in moon]))), int(round(np.mean([m[1] for m in moon])))
    for y, x, c in moon: sky[y - oy + cy, x - ox + cx] = c
    # the wall's foot cleaned of the smudged crowd: coursed stone in the fires' glow, then the churned ground (the game draws the raiders)
    foot = lambda x: int(round(np.interp(x, [0, 60, 100, 118, 143], [174, 173, 171, 167, 163]))) + (1 if rnd(x, 1, 9) > .6 else 0)
    glow = [(18, 168, 1), (46, 166, 1.1), (76, 160, 1), (107, 158, 1), (126, 160, .8), (141, 156, .7)]; ramp = [(58, 32, 62), (88, 42, 66), (128, 48, 64), (168, 56, 60), (204, 66, 56), (226, 84, 58), (238, 116, 70)]
    gate = lambda x, y: 82 <= x <= 99 and y < 166
    for x in range(W):
        for y in range(146, foot(x)):
            if gate(x, y): continue
            dark = a[y, x].astype(int).sum() < 215
            if y < 152 and not (dark and (30 <= x <= 45 or x > 118)): continue
            if y < 163 and rnd((x + (y//4 % 2)*3)//5, y//3, 21) > (y - 152)/11: a[y, x] = a[142 + (y - 146) % 6, x]; continue      # (the wall above comes down into the glow stone by stone, never along a line)
            v = max(k*(1.12 - np.hypot((x - gx)*.75, y - gy)/26) for gx, gy, k in glow); r = (y - 146)//4; b = (x + (r % 2)*4)//8
            v += (rnd(b, r, 4) - .5)*.32; edge = ((y - 146) % 4 == 3 and rnd(x//3, y, 11) > .3) or ((x + (r % 2)*4) % 8 == 7 and rnd(x, r, 12) > .35); i = int(np.clip(v*4.7 - (.9 if edge else 0) + (rnd(x, y, 2) - .5)*.5, 0, 6)); a[y, x] = ramp[i]
        for y in range(foot(x), 185):
            if y < 178 or a[y, x].astype(int).sum() < 110:
                n = rnd(x//3, y//1, 6); d = y - foot(x); a[y, x] = (70, 44, 58) if d < 2 else ((58, 46, 58) if d < 5 and n > .4 else (30, 62, 72) if n > .5 else (24, 54, 68) if n > .2 else (36, 74, 72))
    # the ladders again, rail and rung
    for (x0, y0), (x1, y1) in (((65, 174), (47, 126)), ((132, 167), (116, 126))):
        for y in range(y1, y0):
            t = (y0 - y)/(y0 - y1); x = int(round(x0 + (x1 - x0)*t))
            for w in range(-1, 9): 
                if y > 134: a[y, x + w] = a[y, max(0, x - 5)] if a[y, x + w].astype(int).sum() < 330 and not gate(x + w, y) else a[y, x + w]
            if y % 4 == 1:
                for w in range(1, 6): a[y, x + w] = (150, 92, 62)
                
            a[y, x] = (52, 30, 40); a[y, x + 1] = (186, 112, 66); a[y, x + 6] = (52, 30, 40); a[y, x + 7] = (150, 84, 56)
    save('siege', sky, a, land)
def beast(a):
    D = 9; body = poly([(77, 68), (70, 71), (66, 76), (64, 79), (63, 85), (65, 89), (69, 91), (72, 91), (69, 94), (63, 97), (59, 99), (56, 103), (54, 107), (52, 110), (49, 114), (46, 121), (46, 126), (143, 126), (143, 96), (138, 93), (133, 89), (128, 86), (125, 84), (127, 80), (128, 75), (125, 70), (120, 66), (114, 65), (114, 66), (119, 70), (120, 74), (117, 77), (109, 77), (105, 75), (100, 72), (95, 74), (90, 76), (85, 79), (83, 82), (76, 83), (73, 81), (72, 77), (74, 73), (78, 69)])
    land = below([(0, 101), (4, 101), (12, 108), (17, 111), (18, 111), (31, 116), (39, 127), (46, 122), (55, 117), (62, 121), (70, 117), (76, 112), (84, 106), (86, 106), (93, 113), (100, 118), (112, 122), (125, 126), (128, 118), (131, 116), (137, 111), (143, 105)])
    bits = np.zeros((H, W, 4), np.uint8); dark = [(74, 40, 66), (66, 36, 62), (60, 34, 60)]
    for y in range(62, 127):
        for x in range(W):
            if not body[y, x]: continue
            v, c = y + D, a[y, x].astype(int); rim = c[0] > 200 and c[1] < 110
            if (y > 96 and not rim) or land[y, x]: c = np.array(dark[1 if rnd(x//3, y//2, 8) > .4 else 2])
            if 86 <= x <= 101 and 88 <= y <= 94: c = a[96, 92].astype(int)      # the eyes shut (they burn live)
            if v > 128 and rnd(x, y, 3) < (v - 128)/12: continue
            bits[v, x] = (*[int(q) for q in c], 255)
    # the far horn and shoulder edged by the afterglow, so the shape holds on both sides
    for y in range(64 + D, 112 + D):
        xs = np.nonzero(bits[y, :, 3])[0]
        if len(xs) and xs[-1] < 143 and bits[y, xs[-1]][0] < 200: bits[y, xs[-1]] = (150, 58, 84, 255)
    # the sky it stood in front of: the clear sunset at its left carried across, dimming away from the sun
    sky = a.copy()
    for y in range(60, 126):
        for x in range(48, W):
            if y < 97 and x > 126 and not body[y, x]: continue
            u = (x - 48) % 38; c = a[min(y, 108), 33 - u if u < 19 else u - 5]; sky[y, x] = c
    # the watchtower's flag down (the guild's flies there)
    for y in range(109, 117):
        for x in range(19, 32):
            if a[y, x].astype(int).sum() < 215: a[y, x] = a[y, 33] if x > 25 or y < 112 else a[118, x]
    save('beast', sky, a, land, bits)
D = 4                # every hall set a little lower, so its roofs and gold stand clear of the title
SEASONS = ('spring', 'summer', 'autumn', 'winter')
def snap_fine(f, D=D):
    """a hall's 144 x 320: each cell the mean of its own commonest colour, so the gold, the lamps and the cloths keep their hue"""
    im = Image.open(f).convert('RGB'); k = im.width/W; p = np.asarray(im.quantize(200, dither=0)); q = np.asarray(im).astype(int); o = np.zeros((H, W, 3), np.uint8)
    for y in range(H):
        for x in range(W):
            s = (slice(int(y*k + .5), int((y + 1)*k + .5)), slice(int(x*k + .5), int((x + 1)*k + .5))); c = p[s]; o[y, x] = q[s][c == np.bincount(c.ravel()).argmax()].mean(0)
    o = np.vstack([np.repeat(o[:1], D, 0), o[:H - D]]); return np.asarray(Image.fromarray(o).quantize(236, method=Image.Quantize.MEDIANCUT, kmeans=4, dither=0).convert('RGB')).copy()
def dapple(a, L, up=7, down=9):
    """a shade that fell along a ruled line across the paving: broken into leaves of light and shade either side of it"""
    x0, x1 = 34, 110; hi, lo = a[L - 5:L - 1, x0:x1].reshape(-1, 3), a[L + 2:L + 7, x0:x1].reshape(-1, 3); R = np.maximum(.2, np.median(lo, 0)/np.median(hi, 0)); b = a.copy(); cut = np.median(hi, 0).sum()*.5 + np.median(lo, 0).sum()*.5
    pal = np.unique(a[L - up - 4:L + down + 6].reshape(-1, 3), axis=0).astype(int); near = lambda c: pal[np.abs(pal - c).sum(1).argmin()]
    def n(x, y):      # soft blobs, wider than they are tall
        v = 0
        for w, h, k, s in ((11, 4, .6, 1), (5, 2, .4, 2)):
            X, Y = x/w, y/h; i, j = int(X), int(Y); f, g = X - i, Y - j; f, g = f*f*(3 - 2*f), g*g*(3 - 2*g)
            v += k*((rnd(i, j, s)*(1 - f) + rnd(i + 1, j, s)*f)*(1 - g) + (rnd(i, j + 1, s)*(1 - f) + rnd(i + 1, j + 1, s)*f)*g)
        return v
    for y in range(L - up, L + down + 1):
        t = (y - (L - up))/(up + down)
        for x in range(W):
            c = a[y, x].astype(int); g = c.max() - c.min() > 70 and c[1] > c[0]      # (grass and snow keep their own)
            if g or (c[2] > c[0] + 14 and c.sum() > 480): continue
            shade = n(x, y) < .2 + t*.62
            if shade and y < L: b[y, x] = near(c*R)
            elif not shade and y >= L: b[y, x] = near(np.minimum(255, c/R))
    a[:] = b
def hall(st, se):
    def f(a):
        # the ruin's thread of smoke out of the sky and the broken bay, its fire down to embers: both live
        if st == 0:
            o = a.copy(); hill = a[96, 92].copy(); pal = np.unique(a.reshape(-1, 3), axis=0).astype(int)
            for y in range(30, 142):
                for x in range(86, 109):
                    c = o[y, x].astype(int); v = c.sum()
                    if y < 98:      # paler than the sky or the hill either side of it: smoke
                        r = np.median(o[y, x - 6:x + 7].astype(int), axis=0)
                        if v > r.sum() + 12 or np.abs(c - r).sum() > 30 and y < 82: a[y, x] = pal[np.abs(pal - r).sum(1).argmin()]
                    elif y < 108 and 94 < x < 101 and v > 300: a[y, x] = hill
                    elif y > 113 and 88 < x < 101 and v > 190 and c.max() - c.min() < 60: a[y, x] = (44, 32, 38) if rnd(x, y, 3) > .3 else (58, 42, 44)
                    if y > 132 and 90 < x < 101 and c[0] > 170 and c[0] > c[2] + 60: a[y, x] = (150, 70, 40) if rnd(x, y, 4) > .5 else (112, 52, 40)
        land = rooted(~flood(a, 55, 16, 92 + D))
        # the painted cloths off both towers: their stone, course by course (their rods stay)
        if st:
            for x0, x1, s in ((34, 46, 46), (102, 113, 112)):
                for y in range((113 if st == 1 else 109) + D, 135 + D):
                    st1 = max(a[y, s].copy(), a[y, s - 1].copy(), key=lambda c: c.astype(int).sum())
                    for x in range(x0, x1): a[y, x] = np.clip(st1*(.93 + .07*(rnd(x//3, y//2, 9) > .35)), 0, 255)
        # the grand hall's flowers gone under the snow: evergreens, frost and a few red berries
        if st == 3 and se == 'winter':
            for x0, y0, x1, y1 in ((0, 144, 17, 170), (24, 144, 58, 174), (134, 146, 144, 166), (94, 147, 144, 192), (0, 174, 18, 200)):
                for y in range(y0 + D, y1 + D):
                    for x in range(x0, x1):
                        c = a[y, x].astype(int); v = c.sum()
                        if c[2] > c[1] + 34 and c[0] > c[1] + 8 and v > 300: a[y, x] = (188, 206, 238)
                        elif c[0] > c[2] + 26 and not (x0 == 94 and y < 160 + D and x > 104) and c.max() - c.min() > 46: a[y, x] = (178, 52, 56) if c[0] > 150 and c[1] < 90 and rnd(x, y, 5) > .72 else (222, 234, 252) if v > 520 else (164, 188, 226) if v > 380 else (58, 100, 104) if v > 220 else (36, 70, 84)
        L = {(0, 'summer'): 222, (0, 'winter'): 220, (1, 'summer'): 239, (1, 'winter'): 239}.get((st, se))
        if L: dapple(a, L + D + 1)
        save(f'hall{st}{se}', sky_under(a, land), a, land)
    f.snap = snap_fine; return f
def waynight(a):
    I = a.astype(int); base = lambda y: np.median(a[y, 74:84], axis=0).astype(int)
    # the sky: blue all through and above the hills, the town and the tree
    low = below([(0, 124), (16, 120), (30, 118), (46, 113), (62, 110), (68, 110), (79, 114), (80, 116), (86, 113), (89, 112), (93, 113), (94, 109), (95, 107), (97, 107), (98, 113), (104, 111), (106, 107), (109, 107), (111, 111), (113, 106), (116, 105), (119, 107), (120, 100), (122, 97), (123, 97), (125, 101), (126, 109), (130, 109), (133, 112), (140, 113), (143, 113)]); pal = np.unique(a.reshape(-1, 3), axis=0).astype(int); near = lambda v: pal[np.abs(pal - v).sum(1).argmin()]
    cand = (I[..., 2] > I[..., 1] + 34) & (I[..., 2] > I[..., 0] + 30) & ~low; m = np.zeros((H, W), bool); m[:88, 50:] = True; m &= ~low
    m[:66] |= cand[:66] | (np.arange(H)[:66, None] < 62); q = deque(zip(*np.nonzero(m)))
    while q:
        y, x = q.popleft()
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            v, u = y + dy, x + dx
            if 0 <= v < H and 0 <= u < W and cand[v, u] and not m[v, u]: m[v, u] = True; q.append((v, u))
    # the town's flag off its tower (it flies live)
    for y in range(92, 102):
        for x in range(120, 131):
            if I[y, x, 0] > I[y, x, 2] - 34 and (x > 124 or y < 97): a[y, x] = a[y, 134]; m[y, x] = True
    land = rooted(~m); sky = sky_under(a, land)
    # the moon down from behind the title, clear of the clouds at the right; the painted stars out (the game's twinkle)
    moon = [(y - 42, x - 118, a[y, x].copy()) for y in range(30, 55) for x in range(106, 131) if np.hypot(y - 42, x - 118) < 11.6 and I[y, x].sum() > 420]
    clouds = below([(0, 57), (92, 88), (110, 78), (116, 75), (118, 66), (124, 63), (131, 62), (136, 59), (143, 57)])
    for y in range(0, 88):
        b = base(y) if y > 14 else np.median(a[y], axis=0).astype(int)
        for x in range(W):
            if land[y, x]: continue
            r = np.median(sky[max(0, y - 3):y + 4, max(0, x - 3):x + 4].reshape(-1, 3), axis=0)
            if np.hypot(y - 42, x - 118) < 25 + rnd(x//2, y, 8)*16 and not clouds[y, x]: sky[y, x] = near(b)
            elif np.abs(I[y, x] - r).sum() > 46 and I[y, x].sum() > r.sum(): sky[y, x] = near(r)
    cloud = lambda y, x: y > 57 and np.abs(sky[y, x].astype(int) - base(y)).sum() > 40
    my, mx = 76, 86; put = [(y + my, x + mx, c) for y, x, c in moon if not cloud(y + my, x + mx)]
    for y in range(my - 20, my + 21):
        for x in range(mx - 20, mx + 21):
            d = np.hypot(x - mx, y - my) + rnd(x, y, 6)*1.5
            if d < 20 and not cloud(y, x): sky[y, x] = near(sky[y, x].astype(int) + np.array((34, 38, 52) if d < 13.5 else (18, 21, 32) if d < 16.5 else (8, 10, 16)))
    for y, x, c in put: sky[y, x] = c
    save('waynight', sky, a, land)
waynight.snap = lambda f: snap_fine(f, 0)
DO = {'09-Open-Road-Night': waynight, '01-Dungeon': lair, '02-Siege': siege, '03-Great': beast, '08': watch, '09': road, '10': camp, **{f'0{4 + i}-Hall': hall(2, se) for i, se in enumerate(SEASONS)}, **{f'{n}-{se.capitalize()}': hall(st, se) for n, st in (('01-Ruined', 0), ('02-Mended', 1), ('03-Grand', 3)) for se in SEASONS}}
if __name__ == '__main__':
    for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.png'))):
        k = next((k for k in DO if os.path.basename(f).startswith(k)), None)
        if k and (len(sys.argv) < 3 or any(k.startswith(q) for q in sys.argv[2:])): DO[k](getattr(DO[k], 'snap', snap)(f))
