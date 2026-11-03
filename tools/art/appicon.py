# The app icon (iq-m5-088): The Guild Shield as pixel art in the game's own style (the user, 3 Nov: "the icon should look
# nice but aligned with the art style"). Drawn on a native pixel grid and scaled up by whole numbers for each size, with
# its own small cuts for 60, 48 and 32 so they stay crisp. After the pixel-world-design rules: named ramps of hue-shifted
# tones (warm lights, cool darks, never black); one light from the upper left; banded shading from each part's own
# shape (the rim's rounded bevel, the enamel's dome, the blades' ridge, the feather's curve), quantised to its ramp, with
# a specular pixel or cluster where the metal catches the light; materials told by their pixel clusters (worn gilt with
# rubbed bright and darker dents, enamel with a few fine scratches, polished steel, wrapped leather, barbed feather);
# coloured outlines in each part's deepest tone (never black), lighter on the lit side; a cast shadow under every part
# in the one shadow colour; the ground a dithered glow in the guild's blue.
#   icons/icon-1024 (128 grid x8), icon-512 (128 x4), icon-192 (64 x3), apple-touch-icon 180 (60 x3), icon-maskable-512
#   (128 x4, the emblem at 80% inside the safe circle, the ground to the edges), favicon-48 (48), favicon-32 (32)
# Usage: python3 tools/art/appicon.py [outdir]
import math, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'icons')
def hx(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
RAMP = {      # lightest first; the last is the outline
  'gold': ['#fff6c0', '#f8d878', '#e0ac44', '#b07a2c', '#7a4c1c', '#432610'],
  'navy': ['#7c9ae6', '#5576cc', '#3a58ac', '#283f86', '#1b2b60', '#101a3e'],
  'steel': ['#f6f8fc', '#cfd8e4', '#9eaabe', '#6c778e', '#474e66', '#272b3c'],
  'quill': ['#ffffff', '#f2eadc', '#d8cbb0', '#ab9a7c', '#786850', '#4a3e30'],
  'leather': ['#b08254', '#8c603c', '#69442a', '#48301e', '#2c1a10'],
  'ground': ['#3c5aa4', '#2a447f', '#1d3062', '#142147', '#0d1530'],
}
SHADOW = hx('#0a0c1e')
BAYER = (np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) + .5)/16
L = np.array([-.5, -.62, .6]); L /= np.linalg.norm(L); HV = L + np.array([0, 0, 1.]); HV /= np.linalg.norm(HV)

def draw(N, ground=True, emblem=True, scale=1.0):
    s = N/128*scale; off = N*(1 - scale)/2
    YY, XX = (np.mgrid[0:N, 0:N].astype(np.float32) + .5 - off)/s      # every pixel's centre in design units (a 128 grid)
    px = 128/(N*scale)      # one pixel in design units
    img = np.zeros((N, N, 3), np.float32); al = np.zeros((N, N), np.float32)
    def seg(ax, ay, bx, by):
        dx, dy = bx - ax, by - ay; t = np.clip(((XX - ax)*dx + (YY - ay)*dy)/max(dx*dx + dy*dy, 1e-9), 0, 1); return np.hypot(XX - ax - t*dx, YY - ay - t*dy)
    def poly(pts):
        d = np.full((N, N), 1e9, np.float32); ins = np.zeros((N, N), bool)
        for i in range(len(pts)):
            (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]; d = np.minimum(d, seg(ax, ay, bx, by))
            if by != ay: ins ^= ((ay > YY) != (by > YY)) & (XX < (bx - ax)*(YY - ay)/(by - ay) + ax)
        return np.where(ins, -d, d)
    def heater(cx, top, w, h):
        hw = w/2; ty = top + h - .866*w; pts = [(cx - hw, top), (cx + hw, top), (cx + hw, ty)]
        for i in range(1, 25): t = i/24*math.pi/3; pts.append((cx - hw + w*math.cos(t), ty + w*math.sin(t)))
        for i in range(24, 0, -1): t = i/24*math.pi/3; pts.append((cx + hw - w*math.cos(t), ty + w*math.sin(t)))
        return pts
    def light(h):      # the light on a height field (design units), from the upper left; and its glint
        gy, gx = np.gradient(h, px); n = np.dstack([-gx, -gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
        return np.clip((n*L).sum(2), 0, 1), np.clip((n*HV).sum(2), 0, 1)
    def band(ramp, l, cuts):      # light into the ramp's tones: banded, never a smooth gradient
        i = np.full(l.shape, len(cuts), int)
        for k, c in enumerate(cuts): i = np.where((l > c) & (i == len(cuts)), k, i)
        return i
    def put(mask, cols):
        img[mask] = cols[mask] if cols.ndim == 3 else cols; al[mask] = 1
    def outline(mask, ramp, lit=None):      # a pixel just outside the shape: its deepest tone, a step lighter on the lit side
        up = np.roll(mask, 1, 0); dn = np.roll(mask, -1, 0); lf = np.roll(mask, 1, 1); rt = np.roll(mask, -1, 1)
        ring = (up | dn | lf | rt) & ~mask; deep = hx(RAMP[ramp][-1]); img[ring] = deep; al[ring] = 1
        if lit is not None:
            litring = ring & (dn | rt) & ~(up | lf); img[litring] = hx(RAMP[ramp][-2]) if lit else deep
    def shadow(mask, dx, dy, a=.5):
        sh = np.roll(np.roll(mask, int(round(dy/px)), 0), int(round(dx/px)), 1) & ~mask
        img[sh] = img[sh]*(1 - a) + SHADOW*a; al[sh] = np.maximum(al[sh], a)
    small = N*scale < 70; tiny = N*scale < 40
    if ground:
        r = np.hypot((XX - 64)/80, (YY - 58)/80)*4.2; k = np.floor(r); f = r - k
        Ny, Nx = np.mgrid[0:N, 0:N]; k = np.where(f > BAYER[Ny % 4, Nx % 4], k + 1, k).clip(0, 4).astype(int)
        img[:] = np.array([hx(c) for c in RAMP['ground']])[k]; al[:] = 1
    if not emblem: return img, al
    # ---- the blades, crossed behind the shield; points past its shoulders, crossguards and pommels clear at the foot
    bw = 5.2 if not small else 6.8
    for (x0, y0, x1, y1) in ((18, 118, 116, 9), (110, 118, 12, 9)):
        Lb = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0)/Lb, (y1 - y0)/Lb; nx, ny = -uy, ux; bx, by = x0 + ux*Lb*.26, y0 + uy*Lb*.26; tl = bw*2.2
        blade = poly([(bx + nx*bw, by + ny*bw), (x1 - ux*tl + nx*bw, y1 - uy*tl + ny*bw), (x1, y1), (x1 - ux*tl - nx*bw, y1 - uy*tl - ny*bw), (bx - nx*bw, by - ny*bw)]) < 0
        guard = seg(bx - nx*15, by - ny*15, bx + nx*15, by + ny*15) < (2.6 if not small else 3.6)
        grip = seg(x0 + ux*3, y0 + uy*3, bx, by) < (2.6 if not small else 3.4)
        pom = np.hypot(XX - x0, YY - y0) < (4.4 if not small else 5.6)
        allm = blade | guard | grip | pom
        shadow(allm, 2.5, 3.5, .45)
        acr = (XX - bx)*nx + (YY - by)*ny; l = np.where(acr < -bw*.15, .95, np.where(acr > bw*.3, .3, .62))      # the ridge: the lit bevel, the edge in shade
        i = band('steel', l, [.9, .7, .45, .2]); 
        steel = np.array([hx(c) for c in RAMP['steel']])[i]; put(blade, steel)
        if not tiny: img[blade & (np.abs(acr + bw*.35) < px*.7)] = hx(RAMP['steel'][0])      # a bright line down the lit bevel
        wrap = ((((XX - x0)*ux + (YY - y0)*uy)/2.4).astype(int) % 2 == 0); put(grip, np.array([hx(c) for c in RAMP['leather']])[np.where(wrap, 1, 2)])
        for m in (guard, pom):
            lg, sg = light(np.where(m, 1.0, 0)*3); i = band('gold', lg, [.85, .6, .35, .15]); gold = np.array([hx(c) for c in RAMP['gold']])[i]; gold[sg > .985] = hx(RAMP['gold'][0]); put(m, gold)
        outline(allm, 'steel', lit=True)
    # ---- the shield: a gilt rim with a rounded bevel, the field in blue enamel, domed
    top, sw, sh = 19, 74, 94; D = poly(heater(64, top, sw, sh)); rimw = 6.4 if not small else (8.2 if not tiny else 10)
    Sh = D < 0; shadow(Sh, 3.5, 5, .55)
    rim = Sh & (D > -rimw); face = Sh & ~rim
    prof = np.sin(np.clip(-D/rimw, 0, 1)*math.pi)
    lr, sr = light(prof*rimw*.6)
    i = band('gold', lr, [.86, .64, .42, .2])
    rng = np.random.default_rng(5); spots = rng.random((N, N))
    if not small: i = np.where(rim & (spots < .05) & (i < 3), i + 1, i); i = np.where(rim & (spots > .988) & (prof > .6), 0, i)      # dents darker, rubbed high spots bright
    gold = np.array([hx(c) for c in RAMP['gold']])[i]; gold[(sr > .993) & rim] = hx(RAMP['gold'][0]); put(rim, gold)
    cx, cy = 64, top + sh*.42
    dome = np.clip(1 - ((XX - cx)/(sw*.62))**2 - ((YY - cy)/(sh*.72))**2, 0, 1)*8
    lf, sf = light(dome); lf = lf - .18*np.clip((YY - (top + sh*.45))/(sh*.5), 0, 1)      # the lower half falls into shade
    i = band('navy', lf, [.92, .76, .58, .4])
    enamel = np.array([hx(c) for c in RAMP['navy']])[i]
    if not tiny: enamel[(sf > .997) & face] = hx(RAMP['navy'][0])      # the enamel's gloss
    put(face, enamel)
    if not small:      # a few fine scratches in the enamel, a tone lighter
        for k in range(7):
            ax, ay = rng.uniform(34, 94), rng.uniform(28, 96); a = rng.uniform(0, math.pi); ln = rng.uniform(4, 9)
            sc = face & (seg(ax, ay, ax + math.cos(a)*ln, ay + math.sin(a)*ln) < px*.6); img[sc] = np.minimum(img[sc] + 22, 255)
    lip = face & (D > -rimw - (1.4 if not small else 2.2)) & (np.abs(XX - 64) < 40)      # the rim's inner lip shades the enamel beside it
    img[lip & (YY < cy + 40)] = img[lip & (YY < cy + 40)]*.72
    outline(Sh, 'gold', lit=True)
    # ---- the quill: a cream feather from the upper left to a gold nib low on the right
    qx0, qy0, qx1, qy1 = 41, 35, 87, 101; Lq = math.hypot(qx1 - qx0, qy1 - qy0); ux, uy = (qx1 - qx0)/Lq, (qy1 - qy0)/Lq; nx, ny = -uy, ux
    vw = 12 if not small else 14.5; ve = .72; pl, pr = [], []
    for k in range(61):
        t = k/60*ve; pf = math.sin(min(1, t/ve*1.05)*math.pi)**.6; px0, py0 = qx0 + ux*Lq*t, qy0 + uy*Lq*t
        pl.append((px0 + nx*vw*pf, py0 + ny*vw*pf)); pr.append((px0 - nx*vw*.62*pf, py0 - ny*vw*.62*pf))
    V = poly(pl + pr[::-1])
    if not small:
        for t in (.2, .37, .53):
            a0, b0 = qx0 + ux*Lq*t + nx*vw*.98, qy0 + uy*Lq*t + ny*vw*.98
            V = np.maximum(V, -poly([(a0, b0), (a0 - ux*5 + nx*2, b0 - uy*5 + ny*2), (a0 - ux*1.5 - nx*5, b0 - uy*1.5 - ny*5)]))
    Vm = V < 0; along = (XX - qx0)*ux + (YY - qy0)*uy; acr = (XX - qx0)*nx + (YY - qy0)*ny
    nib = poly([(qx0 + ux*Lq*.78 + nx*3, qy0 + uy*Lq*.78 + ny*3), (qx1 + ux*2, qy1 + uy*2), (qx0 + ux*Lq*.78 - nx*3, qy0 + uy*Lq*.78 - ny*3)]) < 0
    shaft = (seg(qx0 + ux*Lq*.05, qy0 + uy*Lq*.05, qx1 - ux*Lq*.2, qy1 - uy*Lq*.2) < max(1.1, px*.6)) & ~nib
    Q = Vm | nib | shaft; shadow(Q & face, 2.5, 3.5, .5)
    lv = np.where(acr > 0, .8, .45) + .2*np.clip(1 - np.abs(acr)/vw, 0, 1)
    if not small: lv = lv - .16*(((along + np.abs(acr)*.9)/2.2).astype(int) % 2)      # the barbs, swept back from the rachis
    i = band('quill', lv, [.92, .7, .5, .3]); put(Vm, np.array([hx(c) for c in RAMP['quill']])[i])
    img[shaft & Vm] = hx(RAMP['quill'][0]); put(shaft & ~Vm, np.full((N, N, 3), hx(RAMP['quill'][1]), np.float32))
    ln_, sn = light(np.where(nib, 2.0, 0)); i = band('gold', ln_ + .2*(acr < 0), [.8, .55, .3, .1]); ng = np.array([hx(c) for c in RAMP['gold']])[i]; put(nib, ng)
    outline(Q, 'quill', lit=True)
    return img, al

def image(N, **k):
    img, al = draw(N, **k); return Image.fromarray(np.dstack([np.clip(img, 0, 255), al*255]).astype(np.uint8), 'RGBA')
def up(im, f): return im.resize((im.size[0]*f, im.size[1]*f), Image.NEAREST)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    g128 = image(128); up(g128, 8).save(os.path.join(OUT, 'icon-1024.png')); up(g128, 4).save(os.path.join(OUT, 'icon-512.png'))
    up(image(64), 3).save(os.path.join(OUT, 'icon-192.png')); up(image(60), 3).save(os.path.join(OUT, 'apple-touch-icon.png'))
    up(image(128, scale=.8), 4).save(os.path.join(OUT, 'icon-maskable-512.png'))
    image(48, scale=1.06).save(os.path.join(OUT, 'favicon-48.png')); image(32, scale=1.08).save(os.path.join(OUT, 'favicon-32.png'))      # the small cuts a touch bigger in their square
    if len(sys.argv) > 1: image(60).save(os.path.join(OUT, 'icon-60.png'))      # (the home screen's size, only for the shots)
    print('icons written to', OUT)
