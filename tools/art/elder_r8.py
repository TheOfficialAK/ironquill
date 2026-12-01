# The north's four elder beasts (R8, N-ELD) and their prizes (G25), laid into the second atlas page in R8's own band
# (from row 4000; the main session composes the page by its META at each merge).
#   mgq_wb_hornfather, mgq_wb_oldtusk, mgq_wb_thunderelk, mgc_wb_skerry: cut from the user's sheet
#     docs/art/north/08_elder_beasts.png by tools/art/northref368.py (its silhouette first, banded ramps, a coloured
#     outline); side-on on the beasts' gaits. Their backs (<name>_bk, the main session's word of 1 Dec: drawn as
#     tools/art/beasts333b.py's are, a three-quarter view from behind walking away up the screen) made from the same
#     sheet's pixels: the face painted out with the beast's own fur, fleece or scale from its body (horn, tusk and antler
#     kept by their colour), the quadrupeds foreshortened from behind, each its rump: a tail, the elk's pale rump patch,
#     the serpent's crest seen down its back
#   ic_wb_<kind>: each prize's own icon, 16 x 16, drawn by hand (banded light from the upper left, a coloured outline,
#     never black), and lf_wb_<kind> the same laid on the floor
# Usage: python3 tools/art/elder_r8.py <repo> [<preview dir>]      (lays them; with a dir only writes the PNGs and a sheet)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import numpy as np
import northref368 as N

def S(): return Image.new('RGBA', (16, 16), (0, 0, 0, 0))
def hexc(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def put(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height: im.putpixel((x, y), hexc(c) if isinstance(c, str) else c)
def outline(im, col):
    """a coloured outline round the icon: each empty pixel touching it takes the darkest shade of its neighbour"""
    a = np.array(im); out = a.copy(); H, W = a.shape[:2]
    for y in range(H):
        for x in range(W):
            if a[y, x, 3]: continue
            nb = [a[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= y + dy < H and 0 <= x + dx < W and a[y + dy, x + dx, 3]]
            if nb: out[y, x] = hexc(col)
    return Image.fromarray(out, 'RGBA')

def brow():
    """the Hornfather's Brow: a steel helm's bowl with his two spiralled horns sweeping back from the temples"""
    s = S(); steel = ['#e6ecf2', '#b8c2cc', '#8692a0', '#5c6676']; horn = ['#f2e4c2', '#d2bc92', '#a88e66', '#7a6448']
    for y in range(6, 13):
        for x in range(4, 12):
            if (x - 7.5)**2/16 + (y - 10)**2/14 <= 1: put(s, x, y, steel[0 if x + y < 15 else 1 if x + y < 18 else 2])
    for x in range(4, 12): put(s, x, 12, steel[3])
    for x in (6, 7, 8, 9): put(s, x, 10, steel[3])                          # the eye-slit
    for side in (-1, 1):                                                     # the spirals, light on their upper curve
        for t in range(14):
            a = t*.5; r = 3.4 - t*.17; cx = 7.5 + side*4.4; x = int(round(cx + side*math.cos(a)*r)); y = int(round(6.5 - math.sin(a)*r))
            put(s, x, y, horn[0 if t < 4 else 1 if t < 8 else 2]); put(s, x, y + 1, horn[3] if t % 2 else horn[2])
    return outline(s, '#3c3a44')
def ivory():
    """Old Tusk's Ivory: a long blade of yellowed ivory, its dark grip bound in hide and the old spearhead in the pommel"""
    s = S(); iv = ['#fbf0d2', '#e8d4a4', '#c8ae7a', '#9a8058']
    for k in range(10): x, y = 4 + k, 11 - k; put(s, x, y, iv[0 if k > 6 else 1]); put(s, x + 1, y, iv[2]); put(s, x, y + 1, iv[3] if k < 9 else iv[2])
    put(s, 14, 1, iv[0])
    for (x, y) in ((2, 12), (3, 13), (4, 12), (3, 11), (2, 14)): put(s, x, y, '#5a3e2c')        # the cross and grip
    for (x, y) in ((1, 15), (2, 15), (1, 14)): put(s, x, y, '#8c96a4')                          # the spearhead pommel
    return outline(s, '#463626')
def antler():
    """the Thunder Elk's Antler: a staff of one great tine, its tines forked at the head with blue fire between them"""
    s = S(); bn = ['#efe0c0', '#cbb48c', '#a28a64', '#76624a']
    for k in range(12): put(s, 3 + k//2, 15 - k, bn[1] if k % 3 else bn[0]); put(s, 4 + k//2, 15 - k, bn[2])
    for (x, y) in ((9, 3), (10, 2), (11, 1), (8, 2), (7, 1), (11, 4), (12, 3), (13, 2)): put(s, x, y, bn[0] if y < 3 else bn[1])
    for (x, y) in ((9, 1), (10, 0), (12, 1), (8, 0), (13, 4), (6, 0)): put(s, x, y, '#a8d8ff')            # the lightning, never outlined
    out = outline(s, '#4a3c30')
    for (x, y) in ((9, 1), (10, 0), (12, 1), (8, 0), (13, 4), (6, 0)): put(out, x, y, '#cfeaff')
    return out
def scale():
    """the Skerry Serpent's Scale: a kite shield faced with one great sea-green scale, barnacles crusting its rim"""
    s = S(); sc = ['#cfe6da', '#9cc6b4', '#6e9e8c', '#4a7466']
    for y in range(2, 15):
        half = 6 if y < 9 else max(0, 6 - (y - 8))
        for x in range(8 - half, 8 + half):
            d = (x - 4) + (y - 2)*.6; put(s, x, y, sc[0] if d < 3 else sc[1] if d < 7 else sc[2] if d < 11 else sc[3])
    for y in range(3, 13): put(s, 8, y, sc[3])                                                  # the scale's ridge
    for (x, y) in ((3, 3), (12, 4), (13, 7), (4, 8), (11, 10), (2, 5)): put(s, x, y, '#e8e2d4')  # barnacles
    return outline(s, '#2c403a')
ICONS = {'ic_wb_hornfather': brow, 'ic_wb_oldtusk': ivory, 'ic_wb_thunderelk': antler, 'ic_wb_skerry': scale}

def floor_of(im):
    """an icon laid on the floor (as tools/art/heroes82.py floor_of and the phoenix's): turned, squashed to the ground"""
    src = im.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a); W2, H2 = 22, 14; out = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = out.load()
    for y in range(H2):
        for x in range(W2):
            u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58; sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
            if 0 <= sx < 16 and 0 <= sy < 16 and src[int(sx), int(sy)][3] > 0: o[x, y] = src[int(sx), int(sy)]
    b = out.getbbox(); return out.crop(b) if b else out

def lum(c): return .3*c[0] + .59*c[1] + .11*c[2]
def ivoryish(c): return c[3] and lum(c) > 150 and c[0] >= c[2]      # horn, tusk and antler: pale and warm
def tex(front, box):
    """the beast's own coat from its front: the opaque pixels of box, tiled"""
    x0, y0, x1, y1 = box; T = np.array(front)[y0:y1, x0:x1]; ok = [(y, x) for y in range(T.shape[0]) for x in range(T.shape[1]) if T[y, x, 3]]
    return lambda x, y: T[ok[(x*7 + y*13) % len(ok)][0], ok[(x*7 + y*13) % len(ok)][1]] if not T[y % T.shape[0], x % T.shape[1], 3] else T[y % T.shape[0], x % T.shape[1]]
LIGHT = np.array([-.5, -.6, .62]); LIGHT = LIGHT/np.linalg.norm(LIGHT)
def blob(px, depth, coat, cx, cy, rx, ry, z, dark=1.0):
    """an ellipsoid of the coat, lit from the upper left in three bands, nearer (z) over farther"""
    H, W = depth.shape
    for y in range(max(0, int(cy - ry) - 1), min(H, int(cy + ry) + 2)):
        for x in range(max(0, int(cx - rx) - 1), min(W, int(cx + rx) + 2)):
            u, v = (x + .5 - cx)/rx, (y + .5 - cy)/ry; d2 = u*u + v*v
            if d2 > 1 or depth[y, x] > z: continue
            n = np.array([u, v, math.sqrt(max(0, 1 - d2))]); l = float(n @ LIGHT); k = (1.12 if l > .7 else .95 if l > .35 else .72 if l > 0 else .58)*dark
            c = coat(x, y); px[y, x] = [min(255, int(c[0]*k)), min(255, int(c[1]*k)), min(255, int(c[2]*k)), 255]; depth[y, x] = z
def rim_of(px):
    a = px[:, :, 3] > 0; H, W = a.shape; out = px.copy(); base = px[a].mean(axis=0)
    rim = np.array([int(base[0]*.28), int(base[1]*.28), int(base[2]*.36), 255])
    for y in range(H):
        for x in range(W):
            if a[y, x] and any(not (0 <= y + dy < H and 0 <= x + dx < W) or not a[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))): out[y, x] = rim
    return out
def serpent_back(front):
    """the serpent from behind: its open jaw cut away and the head a crested dome turned away, the spines down its neck"""
    a = np.array(front).copy(); coat = tex(front, (70, 52, 92, 82)); depth = np.full(a.shape[:2], -1e9)
    a[18:50, 100:124] = 0; a[36:50, 96:100] = 0      # the jaw and the teeth: gone
    blob(a, depth, coat, 99, 31, 10, 9, 5)
    for i, (x, y) in enumerate([(92, 20), (96, 18), (100, 19), (104, 21), (107, 24)]):
        for k in range(4): put_np(a, x + k//2, y - k, (207, 230, 218, 255) if k < 2 else (110, 158, 140, 255))
    return Image.fromarray(rim_of(a), 'RGBA')
def put_np(a, x, y, c):
    if 0 <= y < a.shape[0] and 0 <= x < a.shape[1]: a[y, x] = c
def backs(ims):
    """the three quadrupeds composed from behind out of the sheet's own painting (tools/art/elderback3_r8.py, the main
    session's review of 1 Dec), the serpent from its own front"""
    from elderback3_r8 import backs3
    out = backs3(ims); out['mgc_wb_skerry_bk'] = serpent_back(ims['mgc_wb_skerry']); return out
def build():
    got, G = N.take('08_elder_beasts', N.SHEETS['08_elder_beasts']); ims = {}
    for name, kind, px, box in got: ims[name] = Image.fromarray(px, 'RGBA')
    ims.update(backs(ims))
    for n, fn in ICONS.items(): ims[n] = fn(); ims['lf_' + n[3:]] = floor_of(ims[n])
    return ims
def anchor(n, w, h): return (8, 8) if n.startswith('ic_') else (w//2, h - 2)

if __name__ == '__main__':
    ims = build()
    if len(sys.argv) > 2:
        od = sys.argv[2]; os.makedirs(od, exist_ok=True); [im.save(os.path.join(od, n + '.png')) for n, im in ims.items()]
        ic = [ims[n] for n in ICONS] + [ims['lf_' + n[3:]] for n in ICONS]
        B = [im for n in ('mgq_wb_hornfather', 'mgq_wb_oldtusk', 'mgq_wb_thunderelk', 'mgc_wb_skerry') for im in (ims[n], ims[n + '_bk'])]; bw = sum(i.width for i in B) + 10*len(B); bh = max(i.height for i in B)
        bs = Image.new('RGBA', (bw*3, bh*3), (70, 64, 60, 255)); x = 0
        for im in B: bs.alpha_composite(im.resize((im.width*3, im.height*3), Image.NEAREST), (x*3, (bh - im.height)*3)); x += im.width + 10
        bs.save(os.path.join(od, 'backs.png')); sh = Image.new('RGBA', (len(ic)*26*4, 26*4), (70, 64, 60, 255))
        for i, im in enumerate(ic): sh.alpha_composite(im.resize((im.width*4, im.height*4), Image.NEAREST), (i*26*4 + 8, 8))
        sh.save(os.path.join(od, 'icons.png')); print('wrote', len(ims))
    else:
        import lay368; place, size = lay368.pack(sys.argv[1], ims, anchor, page=2, y0=4000); print('laid', len(place), size)
