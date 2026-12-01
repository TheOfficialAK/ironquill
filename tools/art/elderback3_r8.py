# The north's elder beasts from behind (R8, N-ELD; the main session's review of 1 Dec: the earlier backs read as blobs,
# "redraw each back to the standard of its front"). Each back is composed at the user's sheet's own scale
# (docs/art/north/08_elder_beasts.png), out of the sheet's own painting, as the front was taken from it:
#   - the coat laid into the back's shapes (the rump and haunches nearest, the body going away, the head beyond) from the
#     front's own coat in irregular cells, each cell a whole run of the sheet's tufts at its own offset; every shape's
#     edge broken into lock tips falling out and down, filled the same way; each pixel re-lit for its shape from the
#     upper left (the far body a shade darker than the rump nearer the eye);
#   - the horns, tusks, antlers and legs cut from the front by their colour and placed as seen from behind, the near
#     one as drawn and the far one mirrored;
#   - then brought down to the game's scale by tools/art/northref368.py's own pipeline (block medians, its palette,
#     banded ramps, the coloured outline), so the back is drawn by the same hand as its front.
#   from elderback3_r8 import backs3      ({name_bk: RGBA image} for the Hornfather, Old Tusk and the Thunder Elk)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import northref368 as N

L = np.array([-.55, -.62, .56]); L = L/np.linalg.norm(L)
def hsh(*a):
    h = 2166136261
    for v in a: h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
    return h/4294967296.0

class Hi:
    """a back at the sheet's scale: rgb and a mask, painted in order (later over earlier)"""
    def __init__(s, src, msk):
        s.src, s.msk = src.astype(np.float32), msk; s.H, s.W = msk.shape
        s.rgb = np.zeros((s.H, s.W, 3), np.float32); s.on = np.zeros((s.H, s.W), bool)
        s.Y, s.X = np.mgrid[0:s.H, 0:s.W]

    def shape(s, cx, cy, rx, ry, seed, tips=1.0, tl=(.16, .3)):
        """an ellipse with its edge broken into lock tips falling outward and down (tl: their length, as a share of
        the radius)"""
        u, v = (s.X - cx)/rx, (s.Y - cy)/ry; m = u*u + v*v <= 1
        if tips:
            for k in range(int(28*tips)):
                a = (k + hsh(seed, k)*.6)/(28*tips)*2*math.pi; ex, ey = math.cos(a), math.sin(a)
                if ey < -.35: continue      # (no locks standing up off the topline)
                bx, by = cx + ex*rx*.94, cy + ey*ry*.94; dx, dy = ex*.5, ey*.5 + .7; d = math.hypot(dx, dy); dx, dy = dx/d, dy/d
                ln = (tl[0] + hsh(seed + 1, k)*(tl[1] - tl[0]))*max(rx, ry); w = ln*.32
                px, py = s.X - bx, s.Y - by; t = px*dx + py*dy; q = np.abs(-px*dy + py*dx)
                m |= (t > -w) & (t < ln) & (q < w*np.clip(1 - t/ln, 0, 1))
        return m

    def quilt(s, m, box, seed, cell=96, light=None, f0=1.0, k=.55, mid=.55, base=None):
        """fill m from the sheet's box in irregular cells; each pixel lit by light(x, y) (0..1) against mid"""
        x0, y0, x1, y1 = box; gx, gy = s.X/cell, s.Y/cell; best = np.full(m.shape, 1e9); ox = np.zeros(m.shape, np.int32); oy = np.zeros(m.shape, np.int32); cx0 = np.zeros(m.shape); cy0 = np.zeros(m.shape)
        for dj in (-1, 0, 1):
            for di in (-1, 0, 1):
                ci, cj = np.floor(gx).astype(int) + di, np.floor(gy).astype(int) + dj
                hx = np.vectorize(lambda a, b: hsh(seed, a, b))(ci, cj) if False else ((ci*73856093 ^ cj*19349663 ^ seed*83492791) % 1000)/1000
                hy = ((ci*19349663 ^ cj*83492791 ^ seed*73856093) % 1000)/1000
                sx, sy = (ci + .5 + (hx - .5)*.8)*cell, (cj + .5 + (hy - .5)*.8)*cell
                d = (s.X - sx)**2 + (s.Y - sy)**2; b = d < best; best[b] = d[b]
                offx = x0 + (((ci*2654435761 ^ seed) % 9973)/9973)*max(1, x1 - x0 - cell); offy = y0 + (((cj*2246822519 ^ seed*7) % 9973)/9973)*max(1, y1 - y0 - cell)
                ox[b] = offx[b].astype(int); oy[b] = offy[b].astype(int); cx0[b] = sx[b]; cy0[b] = sy[b]
        sx = np.clip((ox + (s.X - cx0 + cell/2)).astype(int), 0, s.src.shape[1] - 1); sy = np.clip((oy + (s.Y - cy0 + cell/2)).astype(int), 0, s.src.shape[0] - 1)
        if base is not None and not getattr(s, '_inbase', False):
            s._inbase = True; s.quilt(m, base, seed + 7, cell=cell, light=light, f0=f0, k=k, mid=mid); s._inbase = False
        ok = m & s.msk[sy, sx]
        f = f0 if light is None else np.clip(f0*(1 + k*(light - mid)), .45, 1.25)
        col = s.src[sy, sx]*(f[..., None] if not np.isscalar(f) else f)
        s.rgb[ok] = np.clip(col[ok], 0, 255); s.on |= ok

    def paste(s, box, at, mirror=False, keep=None, scale=1.0, f=1.0):
        """a part of the sheet (box) laid with its top-left at at, mirrored for the far side; keep(rgb) picks its pixels"""
        x0, y0, x1, y1 = box; part = s.src[y0:y1, x0:x1]; pm = s.msk[y0:y1, x0:x1]
        if keep is not None: pm = pm & keep(part)
        if mirror: part, pm = part[:, ::-1], pm[:, ::-1]
        if scale != 1.0:
            h, w = pm.shape; nh, nw = int(h*scale), int(w*scale)
            part = np.array(Image.fromarray(part.astype(np.uint8)).resize((nw, nh), Image.NEAREST)).astype(np.float32)
            pm = np.array(Image.fromarray(pm.astype(np.uint8)*255).resize((nw, nh), Image.NEAREST)) > 0
        h, w = pm.shape; ax, ay = at
        for j in range(h):
            yy = ay + j
            if not 0 <= yy < s.H: continue
            for i in range(w):
                xx = ax + i
                if 0 <= xx < s.W and pm[j, i]: s.rgb[yy, xx] = np.clip(part[j, i]*f, 0, 255); s.on[yy, xx] = True

    def limb(s, pts, ramp):
        """a leg at the sheet's scale in the front's own leg colours (ramp dark to light): a tapered tube along pts
        [(x, y, r)], lit across its width from the upper left in bands"""
        R = [np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32) for c in ramp]; n = len(R)
        for i in range(len(pts) - 1):
            (x0, y0, r0), (x1, y1, r1) = pts[i], pts[i + 1]; L0 = int(math.hypot(x1 - x0, y1 - y0)) + 1
            for k in range(L0 + 1):
                t = k/L0; x, y, r = x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, r0 + (r1 - r0)*t
                for q in range(int(-r), int(r) + 1):
                    u = q/r; lit = max(0, -u*.7 + math.sqrt(max(0, 1 - u*u))*.55)
                    xx, yy = int(x + q), int(y)
                    if 0 <= xx < s.W and 0 <= yy < s.H: s.rgb[yy, xx] = R[max(0, min(n - 1, int(lit*n)))]; s.on[yy, xx] = True

    def lit(s, cx, cy, rx, ry):
        u, v = (s.X - cx)/(rx*1.2), (s.Y - cy)/(ry*1.2); r2 = np.clip(u*u + v*v, 0, 1); nz = np.sqrt(1 - r2)
        return np.clip(u*L[0] + v*L[1] + nz*L[2], 0, 1)

def ivory(p): r, g, b = p[..., 0], p[..., 1], p[..., 2]; return (r > 150) & (r >= b + 18) & (g > 120)
def horny(p): r, g, b = p[..., 0], p[..., 1], p[..., 2]; return (r >= b + 10) & (r > 60)

def load():
    got, G = N.take('08_elder_beasts', N.SHEETS['08_elder_beasts'])
    a = np.array(Image.open(os.path.join(N.REF, '08_elder_beasts.png')).convert('RGB')); mask = N.keyed(a)
    out = {}
    for (name, kind, px, box) in got[:3]:
        x0, y0, x1, y1 = box; m = N.own(mask, box)[y0:y1 + 1, x0:x1 + 1]
        out[name] = (a[y0:y1 + 1, x0:x1 + 1], m, kind)
    return out

def hornfather(src, msk):
    S = Hi(src, msk)
    S.paste((365, 380, 450, 490), (298, 320), f=.78); S.paste((365, 380, 450, 490), (352, 312), mirror=True, f=.72)      # the far forelegs, further off (higher), in shade
    b = S.shape(315, 220, 158, 116, 3); S.quilt(b, (20, 95, 250, 330), 11, light=S.lit(315, 220, 158, 116), f0=.85, base=(60, 180, 220, 320))      # the body going away: the snowy fleece of its back
    h = S.shape(372, 140, 60, 54, 5, tips=.6); S.quilt(h, (300, 200, 470, 400), 21, light=S.lit(372, 140, 60, 54), f0=.9)      # the back of the head
    S.paste((248, 0, 445, 205), (352, 14), keep=horny, scale=.9); S.paste((248, 0, 445, 205), (200, 22), mirror=True, keep=horny, scale=.86, f=.86)      # the two horns about the head, seen from behind
    S.paste((25, 390, 110, 491), (110, 390)); S.paste((25, 390, 110, 491), (226, 388), mirror=True, f=.9)      # the hind legs
    r = S.shape(195, 292, 172, 152, 7, tl=(.18, .3)); lr = S.lit(195, 292, 172, 152)
    S.quilt(r, (215, 205, 470, 430), 31, light=lr, f0=1.0, base=(240, 240, 440, 400))      # the rump in the long cream coat
    sd = S.shape(205, 192, 140, 60, 8, tips=.5); S.quilt(sd, (20, 95, 250, 330), 32, light=lr, f0=.98, base=(60, 180, 220, 320))      # the saddle of snowy fleece over its top
    t = S.shape(195, 232, 20, 44, 9, tips=.4); S.quilt(t, (215, 230, 470, 420), 41, f0=.76)      # the short woolly tail
    return S

def oldtusk(src, msk):
    S = Hi(src, msk)
    S.paste((395, 185, 575, 340), (408, 92), keep=ivory, scale=.9); S.paste((395, 185, 575, 340), (230, 100), mirror=True, keep=ivory, scale=.85, f=.9)      # the tusks past the head, both sides
    h = S.shape(395, 90, 80, 68, 5, tips=.5); S.quilt(h, (200, 0, 470, 105), 21, light=S.lit(395, 90, 80, 68), f0=.85, base=(120, 140, 300, 300))      # the domed head beyond, snow on its hair
    b = S.shape(360, 180, 165, 125, 3); S.quilt(b, (80, 110, 330, 320), 13, light=S.lit(360, 180, 165, 125), f0=.84, base=(120, 140, 300, 300))      # the body going away
    sb = S.shape(370, 95, 120, 45, 4, tips=.4); S.quilt(sb, (200, 0, 470, 105), 12, light=S.lit(360, 180, 165, 125), f0=.9, base=(120, 140, 300, 300))      # snow along the hump
    S.paste((30, 350, 120, 457), (100, 350)); S.paste((30, 350, 120, 457), (262, 348), mirror=True, f=.9)      # the hind legs, great pillars
    r = S.shape(215, 230, 172, 160, 7, tl=(.18, .3)); lr = S.lit(215, 230, 172, 160)
    S.quilt(r, (80, 110, 330, 320), 33, light=lr, base=(120, 140, 300, 300))      # the rump in its long locks
    sr = S.shape(215, 112, 130, 50, 8, tips=.5); S.quilt(sr, (200, 0, 470, 105), 31, light=lr, base=(120, 140, 300, 300))      # snow over its top
    t = S.shape(215, 120, 12, 32, 9, tips=.3); S.quilt(t, (210, 260, 330, 330), 41, f0=.68)      # the short tail high on the rump
    return S

def thunderelk(src, msk):
    pad = 150; src = np.concatenate([src, np.zeros((src.shape[0], pad, 3), src.dtype)], 1); msk = np.concatenate([msk, np.zeros((msk.shape[0], pad), bool)], 1)
    S = Hi(src, msk)      # (a wider canvas: from behind the body stands under the antlers' root, where the front's head was)
    bolt = lambda p: (p[..., 2] > 200) & (p[..., 2] >= p[..., 0])      # (the blue fire)
    def antl(p):      # the antler's pixels and its own ink: what is warm or the blue fire, and the dark edge round it
        k = horny(p) | bolt(p); d = k.copy()
        for _ in range(4): d[1:] |= d[:-1]; d[:-1] |= d[1:]; d[:, 1:] |= d[:, :-1]; d[:, :-1] |= d[:, 1:]
        return k | (d & (p.sum(-1) < 260))
    S.paste((30, 0, 404, 196), (30, 0), keep=antl)      # the antlers and their blue fire, spread over the head beyond, as the front has them      # the antlers and their blue fire, spread over the head beyond, as the front has them
    h = S.shape(336, 212, 34, 32, 5, tips=.4); S.quilt(h, (215, 240, 320, 330), 21, light=S.lit(336, 212, 34, 32), f0=.82, base=(230, 260, 310, 320))      # the back of the head
    for x in (352, 398): S.limb([(x, 400, 20), (x + 2, 490, 13), (x + 2, 538, 10), (x + 3, 554, 11)], ['#27254a', '#453a5c', '#685362', '#85706f', '#a48676', '#c2a183'][:-1]); S.limb([(x + 3, 550, 13), (x + 3, 562, 13)], ['#140c2f', '#27254a', '#453a5c'])      # the far forelegs, long and fine, their hooves higher (further off)
    n = S.shape(322, 270, 54, 70, 3, tips=.8); S.quilt(n, (215, 240, 320, 330), 13, light=S.lit(322, 270, 54, 70), f0=.84, base=(230, 260, 310, 320))      # the neck's shaggy mane
    b = S.shape(318, 348, 118, 64, 4, tips=.5); S.quilt(b, (70, 300, 200, 410), 14, light=S.lit(318, 348, 118, 64), f0=.84, base=(90, 320, 190, 400))      # the body going away
    for (x, sd) in ((236, -1), (318, 1)): S.limb([(x, 400, 42), (x + sd*5, 470, 28), (x + sd*8, 506, 18), (x + sd*4, 550, 11), (x + sd*4, 566, 12)], ['#27254a', '#453a5c', '#685362', '#85706f', '#a48676', '#c2a183']); S.limb([(x + sd*4, 560, 15), (x + sd*4, 574, 15)], ['#140c2f', '#27254a', '#453a5c'])      # the hind legs: the haunch, the hock back towards us, the long cannon, the hoof
    r = S.shape(276, 378, 92, 76, 7, tips=.5); S.quilt(r, (70, 300, 200, 410), 31, light=S.lit(276, 378, 92, 76), base=(90, 320, 190, 400))      # the rump
    p = S.shape(276, 392, 22, 30, 8, tips=.3); S.quilt(p, (230, 250, 310, 320), 32, f0=.98, base=(240, 260, 300, 310))      # the pale rump patch
    t = S.shape(276, 345, 8, 18, 9, tips=0); S.quilt(t, (90, 320, 190, 400), 41, f0=.7)      # the short tail over it
    return S

MAKE = {'mgq_wb_hornfather': hornfather, 'mgq_wb_oldtusk': oldtusk, 'mgq_wb_thunderelk': thunderelk}
def backs3(fronts=None):
    """each back brought down by northref368's own pipeline on the front's canvas, standing on the front's feet"""
    D = load(); out = {}
    for n, fn in MAKE.items():
        src, msk, kind = D[n]; S = fn(src, msk)
        ys, xs = np.nonzero(S.on); box = (xs.min(), max(0, ys.max() - (S.H - 1)), xs.max(), ys.max())      # (the front's own scale: as tall a box as the front's)
        a = np.zeros(S.rgb.shape, np.uint8); a[S.on] = S.rgb[S.on].astype(np.uint8)
        px = N.fitted(a, S.on, box, kind); im = Image.fromarray(px, 'RGBA')
        if fronts and n in fronts:
            fb, bb = fronts[n].getbbox(), im.getbbox()
            if fb and bb and fb[3] != bb[3]: sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.paste(im, (0, fb[3] - bb[3]), im); im = sh
        out[n + '_bk'] = im
    return out

if __name__ == '__main__':
    import re
    root, od = sys.argv[1], sys.argv[2]
    A = Image.open(root + '/assets/atlas2.png').convert('RGBA'); src = open(root + '/src/gfx/atlas-meta.js').read()
    def cut(n):
        m = re.search(r'"?%s"?\s*:\s*\[([^\]]*)\]' % n, src); x, y, w, h = [int(float(v)) for v in m.group(1).split(',')[:4]]; return A.crop((x, y, x + w, y + h))
    F = {n: cut(n) for n in MAKE}; B = backs3(F)
    row = [im for n in MAKE for im in (F[n], B[n + '_bk'])]
    W = sum(i.width for i in row) + 12*len(row); S = Image.new('RGBA', (W, 116), (60, 56, 52, 255)); x = 0
    for i in row: S.alpha_composite(i, (x, 116 - i.height)); x += i.width + 12
    S.save(od + '/elderbacks1x.png'); S.resize((W*3, 348), Image.NEAREST).save(od + '/elderbacks3x.png')
