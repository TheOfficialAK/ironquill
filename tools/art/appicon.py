# The app icon (iq-m5-088): The Guild Shield, modelled (the user, 3 Nov: "same as the guild shield, looks cartoonish";
# redo it "with the same depth and realism"). Every part is a lit solid, not flat fills: each has a height field built
# from its exact signed distance (the rim a forged, rounded bevel; the face a gently domed board under blue enamel; the
# blades with a ridge down the middle; the quill's vane curved across its width), normals from that height, then one key
# light from the upper left with a soft fill: diffuse, Blinn specular (sharp on the metals, soft on the enamel), an
# environment gradient for the steel, ambient occlusion where parts meet, and soft drop shadows under each part.
# Materials: brushed and worn gilt brass on the rim, crossguards and pommels, with nicks and rubbed high edges; enamel
# over wood on the face with fine scratches and a darker lower half; polished steel blades; wrapped leather grips; a
# cream feather with barbs and a lit rachis, its nib in gold. Read at 60 and 32 px: the forms stay big and simple, the
# texture is fine detail that falls away when small; the 32 and 48 favicons are rendered from a bolder cut (thicker rim,
# broader blades and quill, less texture).
# Writes icons/: icon-1024, icon-512, icon-192, apple-touch-icon (180), icon-maskable-512 (the emblem within the safe
# circle, the ground full bleed), favicon-32, favicon-48.   Usage: python3 tools/art/appicon.py [outdir]
import math, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'icons')
N = 1024
YY, XX = np.mgrid[0:N, 0:N].astype(np.float32) + .5
L = np.array([-.48, -.62, .62], np.float32); L /= np.linalg.norm(L)      # key light, from the upper left
H = L + np.array([0, 0, 1], np.float32); H /= np.linalg.norm(H)

def hexc(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)/255
def smooth(e0, e1, x): t = np.clip((x - e0)/(e1 - e0), 0, 1); return t*t*(3 - 2*t)
def blur(a, r):
    r = int(max(1, r))
    for ax in (0, 1):
        c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(2)], mode='edge'), axis=ax)
        a = (np.take(c, range(2*r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2*r - 1), axis=ax))/(2*r + 1)
    return a
def noise(seed, scale, oct=4):
    rng = np.random.default_rng(seed); out = np.zeros((N, N), np.float32); amp = 1.0; tot = 0
    for o in range(oct):
        s = max(2, int(N/scale*(2**o))); g = rng.random((s + 1, s + 1)).astype(np.float32)
        im = np.array(Image.fromarray((g*255).astype(np.uint8)).resize((N, N), Image.BICUBIC), np.float32)/255
        out += im*amp; tot += amp; amp *= .5
    return out/tot

# ---- exact signed distances (negative inside)
def seg_dist(ax, ay, bx, by):
    dx, dy = bx - ax, by - ay; t = np.clip(((XX - ax)*dx + (YY - ay)*dy)/max(dx*dx + dy*dy, 1e-9), 0, 1)
    return np.hypot(XX - ax - t*dx, YY - ay - t*dy)
def poly_sdf(pts):
    d = np.full((N, N), 1e9, np.float32); inside = np.zeros((N, N), bool)
    for i in range(len(pts)):
        (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
        d = np.minimum(d, seg_dist(ax, ay, bx, by))
        cond = ((ay > YY) != (by > YY)) & (XX < (bx - ax)*(YY - ay)/((by - ay) if by != ay else 1e-9) + ax); inside ^= cond
    return np.where(inside, -d, d)
def heater(cx, top, w, h):
    hw = w/2; ty = top + h - .866*w; pts = [(cx - hw, top), (cx + hw, top), (cx + hw, ty)]
    for i in range(1, 25): t = i/24*math.pi/3; pts.append((cx - hw + w*math.cos(t), ty + w*math.sin(t)))
    for i in range(24, 0, -1): t = i/24*math.pi/3; pts.append((cx + hw - w*math.cos(t), ty + w*math.sin(t)))
    pts.append((cx - hw, ty)); return pts

def normals(h, k=1.0):
    gy, gx = np.gradient(h); n = np.dstack([-gx*k, -gy*k, np.ones_like(h)]); return n/np.linalg.norm(n, axis=2, keepdims=True)
def shade(n, base, spec=.5, power=40, amb=.32, env=None, ao=None):
    dif = np.clip((n*L).sum(2), 0, 1); sp = np.clip((n*H).sum(2), 0, 1)**power*spec
    fill = np.clip(n[..., 2]*.35 + n[..., 0]*.05 + .1, 0, 1)      # a soft fill from the front and the sky
    col = base*(amb + .9*dif + .25*fill)[..., None]
    if env is not None: col = col*(1 - env[1]) + env[0]*env[1]
    col = col + sp[..., None]*np.array([1, .97, .9], np.float32)
    if ao is not None: col = col*ao[..., None]
    return col

def draw(bold=False, ground=True, emblem=True):
    img = np.zeros((N, N, 3), np.float32); alpha = np.zeros((N, N), np.float32)
    def put(mask_a, col):
        a = np.clip(mask_a, 0, 1)[..., None]; img[:] = img*(1 - a) + col*a; alpha[:] = np.maximum(alpha, a[..., 0])
    if ground:
        r = np.hypot((XX - N*.5)/(N*.62), (YY - N*.44)/(N*.62)); g = np.clip(1 - r, 0, 1)
        bg = hexc('#0c1230')[None, None]*(1 - g[..., None]) + hexc('#2c4688')[None, None]*g[..., None]
        bg = bg*(.94 + .06*noise(3, 60, 3))[..., None]; img[:] = bg; alpha[:] = 1
    if not emblem: return img, alpha
    s = N/128
    def shadow(m, dx, dy, rad, a):
        sh = blur(np.roll(np.roll(m, int(dy), 0), int(dx), 1), rad)
        img[:] = img*(1 - sh[..., None]*a) + np.array([.02, .02, .06], np.float32)*sh[..., None]*a; alpha[:] = np.maximum(alpha, sh*a)
    # ---- the blades, crossed behind the shield: points up past its shoulders, hilts out at the foot
    bw = (5.4 if not bold else 7.5)*s
    for (x0, y0, x1, y1, sd) in ((19*s, 117*s, 116*s, 10*s, 1), (109*s, 117*s, 12*s, 10*s, 2)):
        Lb = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0)/Lb, (y1 - y0)/Lb; nx, ny = -uy, ux
        gb = .25; bx, by = x0 + ux*Lb*gb, y0 + uy*Lb*gb; tipL = bw*2.2
        blade = poly_sdf([(bx + nx*bw, by + ny*bw), (x1 - ux*tipL + nx*bw, y1 - uy*tipL + ny*bw), (x1, y1), (x1 - ux*tipL - nx*bw, y1 - uy*tipL - ny*bw), (bx - nx*bw, by - ny*bw)])
        across = (XX - bx)*nx + (YY - by)*ny
        guard = seg_dist(bx - nx*16*s, by - ny*16*s, bx + nx*16*s, by + ny*16*s) - (2.3 if not bold else 3.2)*s
        grip = seg_dist(x0 + ux*3*s, y0 + uy*3*s, bx, by) - (2.4 if not bold else 3.2)*s
        pommel = np.hypot(XX - x0, YY - y0) - (4.2 if not bold else 5.4)*s
        allm = smooth(1, -1, np.minimum.reduce([blade, guard, grip, pommel]))
        shadow(allm, 3*s, 4*s, 4*s, .55)
        # steel: a ridge down the middle, two bevelled edges; a sky-and-ground reflection like polished metal
        hb = np.clip(1 - np.abs(across)/bw, 0, 1)**.8*bw*.9; nb = normals(hb, 1.0)
        envc = np.where((nb[..., 0]*nx + nb[..., 1]*ny)[..., None] > 0, hexc('#dfe8f6'), hexc('#4a5470'))[...]*np.ones((N, N, 1), np.float32)
        steel = shade(nb, hexc('#9aa6bc'), spec=1.1, power=60, amb=.4, env=(envc, .35))
        steel = steel*(1 - .06*noise(10 + sd, 6, 2))[..., None]      # brushed along the blade
        put(smooth(1, -1, blade), steel)
        # leather grip in a spiral wrap
        wrap = .5 + .5*np.sin(((XX - x0)*ux + (YY - y0)*uy)/(1.6*s)*math.pi + across/(1.6*s))
        hg = np.clip(-grip, 0, 3*s) + wrap*.6*s; leather = shade(normals(hg, .8), hexc('#5a3a22')*(.8 + .25*wrap)[..., None], spec=.25, power=18, amb=.35)
        put(smooth(1, -1, grip), leather)
        # gilt brass guard and pommel, round in section
        for d in (guard, pommel):
            hh = np.sqrt(np.clip(-d, 0, None)*(5*s)); brass = shade(normals(hh, 1.0), hexc('#c8952e'), spec=1.0, power=50, amb=.35)
            brass = brass*(1 - .18*(noise(20 + sd, 14, 3) > .62))[..., None]      # rubbed and darkened in places
            put(smooth(1, -1, d), brass)
    # ---- the shield: a forged rim, the face domed under enamel
    top = 19*s; sw, sh = 74*s, 94*s; D = poly_sdf(heater(64*s, top, sw, sh)); rimw = (6.5 if not bold else 9)*s
    shadow(smooth(1, -1, D), 4*s, 6*s, 6*s, .7)
    rimz = np.clip(-D, 0, rimw); prof = np.sin(np.clip(rimz/rimw, 0, 1)*math.pi)      # a rounded bevel across the rim
    nick = smooth(.8, .9, noise(31, 9, 3))*.25      # a few dents in the forged rim
    hr = prof*rimw*.55 - nick*s; nr = normals(hr, 1.0)
    gilt = hexc('#d4a640')*(.85 + .3*noise(33, 20, 3))[..., None]
    wear = smooth(.75, 1, prof)*(noise(34, 18, 3) > .5)      # the high edge rubbed bright
    rimc = shade(nr, gilt, spec=1.25, power=55, amb=.36)
    rimc = rimc + wear[..., None]*np.array([.12, .1, .05], np.float32)
    # the face: enamel over planks, domed, darker below, with fine scratches and a shadow under the rim's inner edge
    inner = D + rimw; cx, cy = 64*s, top + sh*.42
    dome = (1 - ((XX - cx)/(sw*.6))**2 - ((YY - cy)/(sh*.7))**2).clip(0, 1)*7*s
    scratch = np.zeros((N, N), np.float32); rng = np.random.default_rng(7)
    for _ in range(12 if not bold else 0):
        ax, ay = rng.uniform(30, 98)*s, rng.uniform(25, 100)*s; ang = rng.uniform(0, math.pi); ln = rng.uniform(3, 12)*s
        scratch = np.maximum(scratch, smooth(1.2, 0, seg_dist(ax, ay, ax + math.cos(ang)*ln, ay + math.sin(ang)*ln)))
    plank = .5 + .5*np.sin((XX - cx)/(9*s)*math.pi)      # the planks under the enamel show faintly
    hf = dome + plank*.4*s + noise(40, 90, 2)*.6*s - scratch*.15*s; nf = normals(hf, 1.0)
    blue = hexc('#2a4aa0')*(1 - .28*smooth(top + sh*.35, top + sh*.95, YY))[..., None]
    face = shade(nf, blue, spec=.55, power=22, amb=.42)
    face = face + scratch[..., None]*np.array([.07, .08, .1], np.float32)
    ao = 1 - .45*smooth(5*s, 0, -inner)*(inner < 0)      # the rim's inner lip shades the face beside it
    face = face*ao[..., None]
    rimmask = smooth(1, -1, D)*smooth(-1, 1, inner)
    put(smooth(1, -1, D), face); put(rimmask, rimc)
    # ---- the quill across the face: a cream feather from the upper left to a gold nib low on the right
    qx0, qy0, qx1, qy1 = 41*s, 35*s, 87*s, 101*s; Lq = math.hypot(qx1 - qx0, qy1 - qy0); ux, uy = (qx1 - qx0)/Lq, (qy1 - qy0)/Lq; nx, ny = -uy, ux
    vw = (12 if not bold else 15)*s; ve = .72
    pts_l, pts_r = [], []
    for i in range(61):
        t = i/60*ve; prof = math.sin(min(1, t/ve*1.05)*math.pi)**.6; px, py = qx0 + ux*Lq*t, qy0 + uy*Lq*t
        pts_l.append((px + nx*vw*prof, py + ny*vw*prof)); pts_r.append((px - nx*vw*.62*prof, py - ny*vw*.62*prof))
    V = poly_sdf(pts_l + pts_r[::-1])
    if not bold:      # a few deep notches in the vane's edge: the feather's own detail
        for t in (.2, .37, .53):
            px, py = qx0 + ux*Lq*t + nx*vw*.98, qy0 + uy*Lq*t + ny*vw*.98
            V = np.maximum(V, -poly_sdf([(px, py), (px - ux*5*s + nx*2*s, py - uy*5*s + ny*2*s), (px - ux*1.5*s - nx*5*s, py - uy*1.5*s - ny*5*s)]))
    along = (XX - qx0)*ux + (YY - qy0)*uy; acr = (XX - qx0)*nx + (YY - qy0)*ny
    shaft = seg_dist(qx0 + ux*Lq*.05, qy0 + uy*Lq*.05, qx1 - ux*Lq*.2, qy1 - uy*Lq*.2) - 1.3*s
    nibd = poly_sdf([(qx0 + ux*Lq*.78 + nx*3*s, qy0 + uy*Lq*.78 + ny*3*s), (qx1 + ux*2*s, qy1 + uy*2*s), (qx0 + ux*Lq*.78 - nx*3*s, qy0 + uy*Lq*.78 - ny*3*s)])
    Q = smooth(1, -1, np.minimum.reduce([V, shaft, nibd]))
    shadow(Q, 3*s, 4*s, 3*s, .55)
    barbs = .5 + .5*np.sin((along + np.abs(acr)*.9 + noise(50, 40, 2)*3*s)/(.75*s)*math.pi)      # fine barbs, swept back from the rachis, never quite even
    hv = np.clip(-V, 0, 6*s)*.8 + barbs*.12*s*(not bold); nv = normals(hv, 1.0)
    cream = hexc('#efe6d2')*np.where(acr[..., None] > 0, 1.0, .9)*(1 - .05*barbs - .05*noise(51, 30, 2))[..., None]
    feather = shade(nv, cream, spec=.2, power=14, amb=.45)
    put(smooth(1, -1, V), feather)
    hs = np.sqrt(np.clip(-shaft, 0, None)*(3*s)); put(smooth(1, -1, shaft)*(V > -1.0*s), shade(normals(hs, 1.0), hexc('#f8f2e4'), spec=.6, power=30, amb=.5))
    hn = np.clip(-nibd, 0, 3*s); nibc = shade(normals(hn, 1.0), hexc('#d8a83a'), spec=1.3, power=60, amb=.35)
    slit = smooth(.8, 0, np.abs(acr))*(along > Lq*.86)
    put(smooth(1, -1, nibd), nibc*(1 - .7*slit)[..., None])
    return img, alpha

def to_image(img, alpha):
    return Image.fromarray(np.dstack([np.clip(img, 0, 1)*255, np.clip(alpha, 0, 1)*255]).astype(np.uint8), 'RGBA')
def save(im, size, name):
    out = im if im.size[0] == size else im.resize((size, size), Image.LANCZOS); out.save(os.path.join(OUT, name)); return out
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    big = to_image(*draw())
    save(big, 1024, 'icon-1024.png'); save(big, 512, 'icon-512.png'); save(big, 192, 'icon-192.png'); save(big, 180, 'apple-touch-icon.png')
    # maskable: the ground to every edge, the emblem inside the safe circle (80% of the side)
    em = to_image(*draw(ground=False)).resize((820, 820), Image.LANCZOS); g0 = to_image(*draw(emblem=False)); g0.alpha_composite(em, (102, 102)); save(g0, 512, 'icon-maskable-512.png')
    bold = to_image(*draw(bold=True)); save(bold, 48, 'favicon-48.png'); save(bold, 32, 'favicon-32.png')
    print('icons written to', OUT)
