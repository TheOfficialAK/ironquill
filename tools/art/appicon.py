# The app icon: the Guild Shield on the hall's wall, the user's pick of 23 Nov (the left of the four options in
# docs/art/icon/options_chatgpt.webp): a heater shield in deep blue with a gilt rim, a white quill with an iron nib (the
# guild's mark) crossed over a sword with a gilt hilt, hung on a dark stone wall with a lit torch in a sconce either side.
# Pixel art after the pixel-world-design rules, every size drawn on its own native grid (never scaled down): every pixel
# is worked out at its centre on that grid from the design's shapes (in design units on a 128 grid), then given a tone
# from a named ramp. Named hue-shifted ramps (warm lights, cool darks, never black); one light from the upper left;
# banded light from each part's planes (the rim's bevel, the field's two halves either side of its ridge, the blade's
# two faces, the feather's two vanes), never a gradient; the torchlight on the wall in steps; coloured outlines in each
# part's deepest tone, a step lighter on the lit side; a cast shadow down and right in the one shadow colour; flames
# outside the ramps and unoutlined. Few large shapes: the small cuts (64, 60, 48, 32) widen every part and drop the
# barbs and gloss; under 50 px the brickwork and the torches go and the shield fills the square.
#   icons/icon-1024 (128 grid x8), icon-512 (128 x4), icon-192 (64 x3), apple-touch-icon 180 (60 x3), icon-maskable-512
#   (128 x4, the shield inside the safe circle, the wall to the edges), favicon-48 (48), favicon-32 (32)
# Square and full bleed: no rounded corners or border (iOS masks the icon itself).
# Usage: python3 tools/art/appicon.py [outdir]      (an outdir also gets icon-60.png, the home screen's size, for shots)
import math, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'icons')
def hx(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
RAMP = {      # lightest first; the last is the outline
  'gold': ['#fff6c0', '#f8d878', '#e0ac44', '#b07a2c', '#7a4c1c', '#432610'],
  'navy': ['#6f8ee0', '#4a6cc4', '#34509f', '#263c80', '#1b2a5e', '#10183a'],
  'steel': ['#ffffff', '#dfe6ee', '#a9b4c4', '#6f7a8c', '#454c5c', '#272b3c'],
  'iron': ['#c7d0dc', '#929daf', '#636d80', '#40485a', '#2a2f40', '#191c2a'],
  'quill': ['#ffffff', '#f2eadc', '#d8cbb0', '#ab9a7c', '#786850', '#4a3e30'],
  'leather': ['#b08254', '#8c603c', '#69442a', '#48301e', '#2c1a10'],
  'stone': ['#b88a66', '#8e6a56', '#674c48', '#48363e', '#30252f', '#1e1822', '#140f18'],      # warm lit stone to cool dark mortar
  'flame': ['#fffbe0', '#ffe27a', '#ffb23c', '#f0701e', '#b83a18'],
}
SHADOW = hx('#0c0a16')
def col(r, i): return np.array([hx(c) for c in RAMP[r]])[np.clip(i, 0, len(RAMP[r]) - 1)]

def draw(N, scale=1.0):
    """The icon on an N grid. scale shrinks the emblem (the shield, sword and quill) about the centre; the wall and the
    torches stay put."""
    s = N/128; e = scale
    Y, X = (np.mgrid[0:N, 0:N].astype(np.float32) + .5)/s      # every pixel's centre in design units
    XX, YY = (X - 64)/e + 64, (Y - 64)/e + 64      # the emblem's own units
    px = 128/N; pe = px/e      # one pixel in wall units and in emblem units
    big = N*e >= 90; xs = N < 50
    img = np.zeros((N, N, 3), np.float32)
    def seg(ax, ay, bx, by, U=None, V=None):
        U = XX if U is None else U; V = YY if V is None else V
        dx, dy = bx - ax, by - ay; t = np.clip(((U - ax)*dx + (V - ay)*dy)/max(dx*dx + dy*dy, 1e-9), 0, 1); return np.hypot(U - ax - t*dx, V - ay - t*dy)
    def poly(pts, U=None, V=None):
        U = XX if U is None else U; V = YY if V is None else V
        d = np.full((N, N), 1e9, np.float32); ins = np.zeros((N, N), bool)
        for i in range(len(pts)):
            (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]; d = np.minimum(d, seg(ax, ay, bx, by, U, V))
            if by != ay: ins ^= ((ay > V) != (by > V)) & (U < (bx - ax)*(V - ay)/(by - ay) + ax)
        return np.where(ins, -d, d)
    def ring(mask):
        up = np.roll(mask, 1, 0); dn = np.roll(mask, -1, 0); lf = np.roll(mask, 1, 1); rt = np.roll(mask, -1, 1)
        return (up | dn | lf | rt) & ~mask, up, dn, lf, rt
    def outline(mask, ramp):      # a pixel just outside the shape: its deepest tone, a step lighter on the upper left
        r, up, dn, lf, rt = ring(mask); img[r] = hx(RAMP[ramp][-1])
        img[r & (dn | rt) & ~(up | lf)] = hx(RAMP[ramp][-2])
    def shadow(mask, d, a):
        k = max(1, int(round(d/px)))
        sh = np.roll(np.roll(mask, k, 0), k, 1) & ~mask; img[sh] = img[sh]*(1 - a) + SHADOW*a
    def put(mask, cols): img[mask] = cols[mask] if np.ndim(cols) == 3 else cols

    # ---- the wall: coursed stone, each block its own tone, lit by the torches in steps
    TX = (11, 117); TY = 60      # the torches' flames (wall units)
    if xs:      # the favicons: no brickwork (it turns to noise), plain dark stone
        img[:] = col('stone', 4)
    else:
        dist = np.minimum(np.hypot(X - TX[0], (Y - TY)*1.15), np.hypot(X - TX[1], (Y - TY)*1.15))
        glow = np.digitize(dist, [16, 30, 48])      # 0 nearest the flame
        ch = 12.8 if big else 16; bwid = 25.6 if big else 32      # courses: the small cuts get fewer, bigger blocks
        row = np.floor(Y/ch).astype(int); off = np.where(row % 2 == 1, bwid/2, 0)
        colm = np.floor((X + off)/bwid).astype(int)
        fy = Y - row*ch; fx = (X + off) - colm*bwid
        mw = max(px, 1.2); mort = (fy < mw) | (fx < mw)
        h = (row*73856093 ^ colm*19349663) & 0xffff
        var = np.where(h % 5 == 0, 1, np.where(h % 5 == 1, -1, 0)) if big else 0      # a block a shade lighter or darker
        base = 2 + glow + var
        lit = (fy < mw + px) | (fx < mw + px)      # the block's top and left arris catch the light
        shd = (fy > ch - px) | (fx > bwid - px)
        idx = np.where(mort, base + 2, np.where(lit & (glow < 2), base - 1, np.where(shd, base + 1, base)))
        if big:      # a chipped corner here and there, a tone darker, by the block's own hash
            chip = ((h >> 4) % 7 == 0) & (fx > bwid*.55) & (fx < bwid*.55 + 3) & (fy > ch*.45) & (fy < ch*.45 + 2.2)
            idx = np.where(chip & ~mort, idx + 1, idx)
        img[:] = col('stone', np.clip(idx, 0, 6))
        # ---- the torches: an iron sconce plate, a cup on a bracket, a wooden haft and its flame
        for tx in TX:
            haft = (np.abs(X - tx) < 2.2) & (Y > TY + 3) & (Y < TY + 17)
            cup = poly([(tx - 5, TY + 2), (tx + 5, TY + 2), (tx + 3, TY + 8), (tx - 3, TY + 8)], X, Y) < 0
            band = (np.abs(Y - (TY + 13)) < 1.6) & (np.abs(X - tx) < 3.4)
            plate = (np.abs(X - tx) < 3.6) & (Y > TY + 17) & (Y < TY + 26)
            sconce = haft | cup | band | plate
            shadow(sconce, 2, .45)
            put(haft, col('leather', np.where(X < tx - .3, 1, 2)))
            put(cup | band | plate, col('iron', np.where(X < tx - .5, 1, np.where(X < tx + 1.5, 2, 3))))
            if big: img[plate & (np.abs(Y - (TY + 21.5)) < .9) & (np.abs(X - tx) < .9)] = hx(RAMP['iron'][4])      # the plate's nail
            outline(sconce, 'iron')
            tear = poly([(tx - 5, TY + 1), (tx - 4.6, TY - 4), (tx - 2, TY - 9), (tx + .5, TY - 14), (tx + 2.5, TY - 9),
                         (tx + 4.8, TY - 4), (tx + 5, TY + 1)], X, Y)
            inner = poly([(tx - 2.6, TY + 1), (tx - 2, TY - 4), (tx + .3, TY - 8), (tx + 2.4, TY - 4), (tx + 2.6, TY + 1)], X, Y)
            core = np.hypot((X - tx)/1.8, (Y - (TY - .5))/2.6) < 1
            fm = tear < 0
            put(fm, col('flame', np.where(core, 0, np.where(inner < 0, 1, np.where(tear < -1.6, 2, 3)))))
            img[ring(fm)[0] & (Y < TY + 1)] = hx(RAMP['flame'][4])      # the flame's rim in its own deepest tone

    # ---- the shield, in emblem units: a heater with its top rising to a point, a ridge down the middle
    def heater():
        pts = [(64, 9), (106, 16)]
        for k in range(1, 13): t = k/12; pts.append((106 - 2*t*t, 16 + 42*t))
        for k in range(1, 25): a = k/24*math.pi/2; pts.append((64 + 40*math.cos(a), 58 + 62*math.sin(a)))
        for k in range(1, 24): a = (1 - k/24)*math.pi/2; pts.append((64 - 40*math.cos(a), 58 + 62*math.sin(a)))
        for k in range(0, 12): t = 1 - k/12; pts.append((22 + 2*t*t, 16 + 42*t))
        pts.append((22, 16)); return pts
    D = poly(heater()); Sh = D < 0
    shadow(Sh, 4 if big else 3, .6)
    rimw = 6.5 if big else (8.5 if N >= 50 else 11)
    rim = Sh & (D > -rimw); face = Sh & ~rim
    gy, gx = np.gradient(D); gn = np.hypot(gx, gy) + 1e-6; nx, ny = gx/gn, gy/gn      # the outward normal
    facing = -(nx + ny)/1.414      # the outer slope faces the light when > 0
    outer = D > -rimw*.5
    lt = np.where(outer, facing, -facing)
    gi = np.where(lt > .45, 1, np.where(lt > -.2, 2, 3))
    if big: gi = np.where(outer & (D > -1.4) & (facing > .55), 0, gi)      # the crest of the bevel catches the light
    if big: gi = np.where(rim & (np.abs(D + rimw*.5) < .6), np.maximum(gi, 3), gi)      # the groove between the bevels
    put(rim, col('gold', gi))
    ni = np.where(XX < 64 - .5*pe, 2, 3)      # the field's two halves: the left lit, the right turned from the light
    ni = np.where(YY > 96, ni + 1, ni)      # the point falls into shade
    rimsh = face & (D > -rimw - (2.5 if big else 3.5)) & (facing > .1)      # the rim's shadow on the field under its top and left
    ni = np.where(rimsh, ni + 1, ni)
    if big: ni = np.where(face & (np.hypot((XX - 38)/3.5, (YY - 30)/8) < 1), 1, ni)      # the enamel's gloss
    put(face, col('navy', ni))
    outline(Sh, 'gold')

    # ---- the sword, behind the quill: pommel upper left, point lower right, a gilt hilt
    w = 1 if big else (1.35 if N >= 50 else 1.6)
    ax, ay, bx, by = 34, 34, 95, 104; Lb = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax)/Lb, (by - ay)/Lb; vx, vy = -uy, ux
    gcx, gcy = ax + ux*14, ay + uy*14      # the guard's middle
    bw = 4.2*w; tl = 9
    s0x, s0y = gcx + ux*1.5, gcy + uy*1.5
    blade = poly([(s0x + vx*bw, s0y + vy*bw), (bx - ux*tl + vx*bw, by - uy*tl + vy*bw), (bx, by),
                  (bx - ux*tl - vx*bw, by - uy*tl - vy*bw), (s0x - vx*bw, s0y - vy*bw)]) < 0
    guard = seg(gcx - vx*11*w, gcy - vy*11*w, gcx + vx*11*w, gcy + vy*11*w) < 2.4*w
    grip = seg(ax + ux*4, ay + uy*4, gcx, gcy) < 2.1*w
    pom = np.hypot(XX - ax, YY - ay) < 4*w
    S = blade | guard | grip | pom
    shadow(S & face, 2.5 if big else 2, .5)
    acr = (XX - ax)*vx + (YY - ay)*vy      # across the blade
    put(blade, col('steel', np.where(acr > .4*pe, 1, 3)))      # the face turned up to the light, the other in shade
    if big: img[blade & (np.abs(acr - .9) < .55)] = hx(RAMP['steel'][0])      # the lit ridge
    wrap = ((((XX - ax)*ux + (YY - ay)*uy)/2.4).astype(int) % 2 == 0) if big else np.zeros_like(blade)
    put(grip, col('leather', np.where(wrap, 1, 2)))
    for m, cx_, cy_ in ((guard, gcx, gcy), (pom, ax, ay)):
        rel = (XX - cx_)*-.7 + (YY - cy_)*-.7      # toward the light
        put(m, col('gold', np.where(rel > 1.1*w, 1, np.where(rel > -.6*w, 2, 3))))
        if big: img[m & (np.hypot(XX - cx_ + 1.4, YY - cy_ + 1.4) < .7)] = hx(RAMP['gold'][0])
    outline(S, 'steel')

    # ---- the quill, in front: the feather high on the right, the iron nib low on the left
    qx0, qy0, qx1, qy1 = 101, 26, 39, 108      # the feather's tip and the nib's point
    Lq = math.hypot(qx1 - qx0, qy1 - qy0); ux, uy = (qx1 - qx0)/Lq, (qy1 - qy0)/Lq; vx, vy = -uy, ux      # v: up and to the left, toward the light
    vw = 15 if big else (17 if N >= 50 else 19); ve = .66; pl, pr = [], []
    for k in range(49):
        t = k/48*ve; pf = math.sin(min(1, t/ve*1.02)*math.pi)**.55*(1 - .25*t/ve); cxq, cyq = qx0 + ux*Lq*t, qy0 + uy*Lq*t
        bend = 3*math.sin(t/ve*math.pi)      # the feather curves a little
        pl.append((cxq + vx*(vw*pf + bend), cyq + vy*(vw*pf + bend))); pr.append((cxq - vx*(vw*.7*pf - bend), cyq - vy*(vw*.7*pf - bend)))
    V = poly(pl + pr[::-1])
    if big:      # the notches where the barbs part
        for t, side in ((.18, 1), (.36, 1), (.5, 1), (.28, -1), (.46, -1)):
            k = int(t/ve*48); px0, py0 = (pl if side > 0 else pr)[k]
            V = np.maximum(V, -poly([(px0, py0), (px0 - ux*6 + vx*side*1.5, py0 - uy*6 + vy*side*1.5), (px0 - ux*1 - vx*side*5, py0 - uy*1 - vy*side*5)]))
    Vm = V < 0
    along = (XX - qx0)*ux + (YY - qy0)*uy; acr = (XX - qx0)*vx + (YY - qy0)*vy - 3*np.sin(np.clip(along/Lq/ve, 0, 1)*math.pi)
    ft = ve*Lq      # where the vane ends and the bare shaft begins
    nibS = ft + 13      # the ferrule's end, the nib's start
    shaft = (seg(qx0 + ux*4, qy0 + uy*4, qx0 + ux*(nibS - 4), qy0 + uy*(nibS - 4)) < (1.2 if big else 1.7)) & ~Vm
    ferrule = seg(qx0 + ux*(nibS - 5), qy0 + uy*(nibS - 5), qx0 + ux*nibS, qy0 + uy*nibS) < (2.6 if big else 3)
    nw = 2.6 if big else 3.2
    nib = poly([(qx0 + ux*nibS + vx*nw, qy0 + uy*nibS + vy*nw), (qx1, qy1), (qx0 + ux*nibS - vx*nw, qy0 + uy*nibS - vy*nw)]) < 0
    Q = Vm | shaft | ferrule | nib
    shadow(Q & (face | S), 3 if big else 2, .5)
    li = np.where(acr > 0, 1, 2)      # the upper vane lit, the lower turned away
    if big: li = np.where((acr > 0) & (acr < vw*.3) & (along < ft - 12), 0, li)      # the sheen beside the rachis
    if big:
        li = li + (((along*.9 + np.abs(acr)*1.1)/2.6).astype(int) % 2)*(acr <= 0)      # the barbs, swept back, on the shaded vane
        li = np.where((acr > 0) & (np.abs(acr) > vw*.62), 2, li)      # the lit vane's edge turns over
        li = np.where(along > ft - 9, li + 1, li)      # the downy foot of the vane in shade
    put(Vm, col('quill', li))
    img[Vm & (np.abs(acr) < (.6 if big else .9))] = hx(RAMP['quill'][3])      # the rachis
    put(shaft, col('quill', 2))
    put(ferrule, col('steel', np.where(acr > 0, 1, 3)))
    put(nib, col('iron', np.where(acr > 0, 1, 2)))
    if big:
        img[nib & (np.abs(acr) < .5) & (along > nibS + 4)] = hx(RAMP['iron'][4])      # the slit
        img[nib & (np.hypot(XX - (qx0 + ux*(nibS + 3.5)), YY - (qy0 + uy*(nibS + 3.5))) < .9)] = hx(RAMP['iron'][4])      # the breather hole
    outline(Q, 'quill')
    r = ring(Q)[0]; near = np.zeros_like(Q)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1): near |= np.roll(np.roll(ferrule | nib, dy, 0), dx, 1)
    img[r & near] = hx(RAMP['iron'][-1])      # the metal's own outline
    return img

def image(N, **k): return Image.fromarray(np.clip(draw(N, **k), 0, 255).astype(np.uint8), 'RGB')
def up(im, f): return im.resize((im.size[0]*f, im.size[1]*f), Image.NEAREST)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    g128 = image(128); up(g128, 8).save(os.path.join(OUT, 'icon-1024.png')); up(g128, 4).save(os.path.join(OUT, 'icon-512.png'))
    up(image(64), 3).save(os.path.join(OUT, 'icon-192.png')); up(image(60), 3).save(os.path.join(OUT, 'apple-touch-icon.png'))
    up(image(128, scale=.74), 4).save(os.path.join(OUT, 'icon-maskable-512.png'))
    image(48).save(os.path.join(OUT, 'favicon-48.png')); image(32).save(os.path.join(OUT, 'favicon-32.png'))
    if len(sys.argv) > 1: image(60).save(os.path.join(OUT, 'icon-60.png'))
    print('icons written to', OUT)
