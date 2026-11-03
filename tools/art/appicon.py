# The app icon (iq-m5-088; the user, 3 Nov: "A + Guild Shield"): option 1 of the start page and icon options, The Guild
# Shield, refined to read at 60 px on a home screen: a bolder silhouette (a bigger heater shield with a thick gold rim,
# two broad blades crossed behind it with their hilts and points standing well clear), one strong quill across the field
# with a gold nib and only a few barbs, and none of the fine details that blur when small (the old motes, the rivets
# and the thin shine are gone). Pixel art on a 128 grid in the guild's blue and gold, after the pixel-world-design rules:
# hue-shifted ramps (warm lights, cool darks, never black), one light from the upper left, banded planes, coloured
# outlines, a cast shadow under every part. Written at 1024 (x8, crisp), then each size the app needs:
#   icons/icon-1024.png, icon-512.png, icon-192.png, apple-touch-icon.png (180), icon-maskable-512.png (the emblem within
#   the maskable safe circle, the ground full bleed), favicon-32.png and favicon-48.png (drawn again on a 32 grid: the
#   shield, the quill and the blades' four ends only).
# Usage: python3 tools/art/appicon.py [outdir]   (default: icons/ beside this repo's index.html)
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'icons')
def hx(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
RAMP = {
  'navy': ['#4a5ea0', '#33468a', '#24356e', '#1a2756', '#121a3c'],
  'gold': ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14'],
  'steel': ['#f2f5f9', '#c7d0dc', '#929daf', '#636d80', '#40485a'],
  'linen': ['#ffffff', '#ece6d8', '#c8bea8', '#948a74', '#62584a'],
  'wood': ['#c49a6a', '#a87e50', '#8a643c', '#6c4c2c', '#46301a'],
}
def rc(name, i): r = RAMP[name]; return hx(r[max(0, min(len(r) - 1, int(round(i))))])
SHADOW = hx('#0a0c20')
BAYER = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4)/16 + 1/32

class Canvas:
    def __init__(s, n): s.n = n; s.c = np.zeros((n, n, 3)); s.a = np.zeros((n, n))
    def put(s, m, col, a=1.0):
        if callable(col):
            ys, xs = np.nonzero(m)
            for y, x in zip(ys, xs): s.c[y, x] = s.c[y, x]*(1 - a) + col(x, y)*a; s.a[y, x] = 1
        else: s.c[m] = s.c[m]*(1 - a) + col*a; s.a[m] = 1
    def img(s):
        return Image.fromarray(np.dstack([np.clip(s.c, 0, 255), s.a*255]).astype(np.uint8), 'RGBA')
def mask(n, draw):
    im = Image.new('L', (n, n), 0); d = ImageDraw.Draw(im); draw(d); return np.array(im) > 127
def shift(m, dx, dy):
    o = np.zeros_like(m); n = m.shape[0]
    ys = slice(max(0, dy), n + min(0, dy)); xs = slice(max(0, dx), n + min(0, dx)); ys2 = slice(max(0, -dy), n + min(0, -dy)); xs2 = slice(max(0, -dx), n + min(0, -dx))
    o[ys, xs] = m[ys2, xs2]; return o
def ring(m):      # the pixels just outside a mask (its outline)
    g = shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1); return g & ~m
def edge_in(m):   # the mask's own border pixels, split by the side they face: lit (left/top), dark (right/bottom)
    lit = m & (~shift(m, 1, 0) | ~shift(m, 0, 1)); dk = m & (~shift(m, -1, 0) | ~shift(m, 0, -1)); return lit & ~dk, dk & ~lit

def heater(cx, top, w, h):
    # a heater shield: straight shoulders, then each side an arc struck from the far shoulder, meeting in a point
    hw = w/2; ty = top + h - .866*w; pts = [(cx - hw, top), (cx + hw, top), (cx + hw, ty)]
    for i in range(1, 13): t = i/12*math.pi/3; pts.append((cx - hw + w*math.cos(t), ty + w*math.sin(t)))
    for i in range(12, 0, -1): t = i/12*math.pi/3; pts.append((cx + hw - w*math.cos(t), ty + w*math.sin(t)))
    pts.append((cx - hw, ty)); return pts
def blade(n, x0, y0, x1, y1, wid, guard):
    # a sword from the pommel (x0, y0) to the point (x1, y1): grip, crossguard, a broad blade with a fuller
    L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0)/L, (y1 - y0)/L; nx, ny = -uy, ux
    g = .24; bx, by = x0 + ux*L*g, y0 + uy*L*g
    pts = [(bx + nx*wid, by + ny*wid), (x1 - ux*wid*1.6 + nx*wid, y1 - uy*wid*1.6 + ny*wid), (x1, y1), (x1 - ux*wid*1.6 - nx*wid, y1 - uy*wid*1.6 - ny*wid), (bx - nx*wid, by - ny*wid)]
    bm = mask(n, lambda d: d.polygon(pts, fill=255))
    gm = mask(n, lambda d: d.line([(bx - nx*guard, by - ny*guard), (bx + nx*guard, by + ny*guard)], fill=255, width=max(2, int(wid*.9))))
    hm = mask(n, lambda d: d.line([(x0 + ux*2, y0 + uy*2), (bx, by)], fill=255, width=max(2, int(wid*.8))))
    pm = mask(n, lambda d: d.ellipse([x0 - wid*.8, y0 - wid*.8, x0 + wid*.8, y0 + wid*.8], fill=255))
    side = lambda x, y: (x + .5 - bx)*nx + (y + .5 - by)*ny
    return bm, gm | pm, hm, side, (ux, uy)

def draw(n, small=False, ground=True, emblem=True):
    C = Canvas(n); s = n/128
    # the ground: the guild's blue, deep at the edges, lit behind the shield (dithered bands, no gradient smear)
    yy, xx = np.mgrid[0:n, 0:n]; d = np.hypot((xx + .5 - n*.5)/(n*.62), (yy + .5 - n*.47)/(n*.62))*4
    k = np.floor(d).clip(0, 3); f = d - k; k = np.where(f > BAYER[yy % 4, xx % 4], k + 1, k).clip(0, 4)
    BG = [hx('#34508e'), hx('#24386e'), hx('#1a2856'), hx('#131c40'), hx('#0d1230')]
    C.c[:] = np.array(BG)[k.astype(int)]; C.a[:] = 1 if ground else 0
    if not emblem: return C.img()
    # the two blades crossed behind the shield, points up past its shoulders, hilts out at the foot
    W = 5.2*s if not small else 2.2*s
    for (x0, y0, x1, y1) in ((18*s, 118*s, 116*s, 10*s), (110*s, 118*s, 12*s, 10*s)):
        bm, gm, hm, side, (ux, uy) = blade(n, x0, y0, x1, y1, W, 15*s if not small else 7*s)
        allm = bm | gm | hm
        C.put(shift(allm, max(1, int(2*s)), max(1, int(3*s))) & ~allm, SHADOW, .45)
        C.put(ring(allm), hx('#1c2034'))
        def bcol(x, y):
            v = side(x, y); i = 1 if v < -W*.25 else 3 if v > W*.35 else 0      # the edge towards the light, the far edge in shade, a bright fuller line
            return rc('steel', i)
        C.put(bm, bcol); lit, dk = edge_in(bm); C.put(lit & bm, rc('steel', 0)); C.put(dk & bm, rc('steel', 4))
        C.put(hm, lambda x, y: rc('wood', 2 + ((x + y) % 3 == 0)))
        C.put(gm, lambda x, y: rc('gold', 1 if (x + y) < (x0 + y0) else 3)); l2, d2 = edge_in(gm); C.put(l2, rc('gold', 0)); C.put(d2, rc('gold', 4))
    # the shield: a heater with a thick gold rim, the field in the guild's blue, lit on its left half (a bevelled face)
    top = 20*s; Sh = mask(n, lambda d: d.polygon(heater(64*s, top, 72*s, 92*s), fill=255)); rimw = 6*s if not small else 3*s
    In = mask(n, lambda d: d.polygon(heater(64*s, top + rimw, 72*s - 2*rimw, 92*s - rimw*2.2), fill=255))
    C.put(shift(Sh, max(1, int(3*s)), max(1, int(4*s))) & ~Sh, SHADOW, .55)
    C.put(ring(Sh), hx('#2e1c08'))
    Rim = Sh & ~In
    C.put(Rim, lambda x, y: rc('gold', 0 if y < top + rimw*.6 else 1 if x < 60*s else 2 if x < 72*s else 3))
    l, dk = edge_in(Sh); C.put(l & Rim, rc('gold', 0)); C.put(dk & Rim, rc('gold', 4))
    C.put(ring(In) & Rim, rc('gold', 4))      # the rim's inner step, in shade
    C.put(In, lambda x, y: rc('navy', (1 if x < 63*s else 3) + (1 if y > top + 70*s else 0) - (1 if x < 63*s and y < top + 30*s else 0)))
    # the quill: one bold feather from the upper left to a gold nib low on the right, a few barbs cut in its vane
    qx0, qy0, qx1, qy1 = 42*s, 38*s, 86*s, 100*s; L = math.hypot(qx1 - qx0, qy1 - qy0); ux, uy = (qx1 - qx0)/L, (qy1 - qy0)/L; nx, ny = -uy, ux
    vw = 11*s if not small else 7*s; ve = .72
    def vane(d):
        pts = []
        for i in range(0, 41):
            t = i/40*ve; prof = math.sin(min(1, t/ve*1.05)*math.pi)**.6; pts.append((qx0 + ux*L*t + nx*vw*prof, qy0 + uy*L*t + ny*vw*prof))
        for i in range(40, -1, -1):
            t = i/40*ve; prof = math.sin(min(1, t/ve*1.05)*math.pi)**.6; pts.append((qx0 + ux*L*t - nx*vw*.62*prof, qy0 + uy*L*t - ny*vw*.62*prof))
        d.polygon(pts, fill=255)
    V = mask(n, vane)
    if not small:      # three barbs: notches into the vane's edge, the feather's own detail
        for t in (.22, .4, .56):
            px, py = qx0 + ux*L*t + nx*vw*.95, qy0 + uy*L*t + ny*vw*.95
            V &= ~mask(n, lambda d: d.polygon([(px, py), (px - ux*4*s + nx*2*s, py - uy*4*s + ny*2*s), (px - ux*1*s - nx*4*s, py - uy*1*s - ny*4*s)], fill=255))
    shaft = mask(n, lambda d: d.line([(qx0 + ux*L*.05, qy0 + uy*L*.05), (qx1, qy1)], fill=255, width=max(2, int(2.2*s))))
    nib = mask(n, lambda d: d.polygon([(qx0 + ux*L*.78 + nx*2.6*s, qy0 + uy*L*.78 + ny*2.6*s), (qx1 + ux*2*s, qy1 + uy*2*s), (qx0 + ux*L*.78 - nx*2.6*s, qy0 + uy*L*.78 - ny*2.6*s)], fill=255))
    Q = V | shaft | nib
    C.put(shift(Q, max(1, int(2*s)), max(1, int(3*s))) & ~Q & In, SHADOW, .5)
    C.put(ring(Q), hx('#3a344e'))
    def vcol(x, y):
        v = (x + .5 - qx0)*nx + (y + .5 - qy0)*ny; i = 1 if v > 0 else 2
        if abs(v) < 1.6*s: i = 0      # the rachis down the middle catches the light
        return rc('linen', i)
    C.put(V, vcol); l, dk = edge_in(V); C.put(l & V, rc('linen', 0)); C.put(dk & V, rc('linen', 3))
    C.put(shaft & ~V & ~nib, rc('linen', 1)); C.put(nib, lambda x, y: rc('gold', 1 if (x - y*.4) < (qx1 - qy1*.4) - 2*s else 3)); C.put(edge_in(nib)[1] & nib, rc('gold', 4))
    return C.img()

def save(im, size, name, smooth=True):
    out = im if im.size[0] == size else im.resize((size, size), Image.LANCZOS if smooth else Image.NEAREST)
    out.save(os.path.join(OUT, name)); return out
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    base = draw(128); big = base.resize((1024, 1024), Image.NEAREST)
    save(big, 1024, 'icon-1024.png'); save(base.resize((512, 512), Image.NEAREST), 512, 'icon-512.png')
    save(big, 192, 'icon-192.png'); save(big, 180, 'apple-touch-icon.png')
    # maskable: the ground carried to every edge, the emblem within the safe circle (80% of the side)
    em = draw(128, ground=False).resize((1024, 1024), Image.NEAREST).resize((820, 820), Image.LANCZOS)
    g0 = draw(128, emblem=False).resize((1024, 1024), Image.NEAREST); g0.paste(em, (102, 102), em); save(g0, 512, 'icon-maskable-512.png')
    small = draw(32, small=True)
    save(small.resize((32, 32), Image.NEAREST), 32, 'favicon-32.png'); save(small.resize((48, 48), Image.LANCZOS), 48, 'favicon-48.png')
    print('icons written to', OUT)
