# The great beasts' and giants' mounted heads, cut from the user's own trophy sheets (docs/art/trophies/trophies_1..6.png, four
# heads a sheet in a 2x2 grid on magenta, each facing left on a carved oak collar): each read on its sheet's own pixel grid,
# its collar taken off (the user: "they are on a stump though"; the wood inside the collar's box keyed out, what hangs in
# front of it kept: beaks, fangs, tusks, tongues, beards), turned to face right, brought to the board's size by blocks, held to
# the sheet's own colours and defringed, its back rounded where the cell's crop cut it, the neck's end shaded where the
# collar was, and the neck's end kept as its anchor; written as pixels to src/view/beastheads.js (read by view/trophyart.js
# greatArt and view/trophy3d.js layHead, which seats it in its own oak collar on the board).
#   python3 tools/art/heads354.py [<outdir for pngs>]
import sys, os, json
from PIL import Image
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grid7b as G, r10tower as T
from beasts354 import fringe, sheetPal, toPal

# look, sheet, its cell (0 top left, 1 top right, 2 bottom left, 3 bottom right), the collar's box in the cell (px; None
# where no collar shows) and the head's width on the board
JOBS = [('beast:drake', 1, 0, (285, 425, 535, 560), 30), ('beast:bear', 1, 1, (275, 445, 520, 585), 28), ('beast:turtle', 1, 2, (310, 425, 520, 570), 28),
        ('beast:spider', 1, 3, (300, 440, 525, 580), 28), ('beast:boar', 2, 0, (240, 495, 455, 610), 28), ('beast:wolf', 2, 1, (244, 505, 455, 605), 28),
        ('beast:serpent', 2, 2, (248, 488, 450, 600), 28), ('beast:mammoth', 2, 3, None, 28), ('beast:gryphon', 3, 0, (205, 508, 455, 610), 28),
        ('beast:treestag', 3, 1, (220, 505, 442, 610), 28), ('beast:behemoth', 3, 2, (218, 492, 450, 575), 28), ('beast:dragon', 3, 3, (252, 482, 455, 575), 28),
        ('beast:ram', 4, 0, (255, 522, 408, 605), 28), ('beast:oldtusk', 4, 1, (270, 518, 432, 605), 28), ('beast:thunderelk', 4, 2, (244, 540, 414, 615), 28),
        ('beast:skerry', 4, 3, (248, 522, 438, 615), 28), ('beast:phoenix', 5, 0, (226, 522, 396, 598), 28), ('beast:flame', 5, 1, (210, 522, 380, 598), 26),
        ('giant:ash', 5, 2, (224, 512, 394, 598), 28), ('giant:root', 5, 3, (238, 512, 398, 598), 28), ('giant:brood', 6, 0, (255, 488, 437, 578), 28),
        ('giant:ossuary', 6, 1, (230, 478, 412, 598), 28), ('giant:mountain', 6, 2, (250, 518, 437, 606), 28), ('giant:engine', 6, 3, (248, 508, 440, 606), 28)]
GREEN = np.array([0, 255, 0])

def mag(c):
    c = c.astype(int); return (np.minimum(c[..., 0], c[..., 2]) - c[..., 1] > 50) | ((c[..., 0] - c[..., 1] > 40) & (c[..., 2] - c[..., 1] > 40) & (np.abs(c[..., 0] - c[..., 2]) < 110))

def shrink(p, W, H):
    """the native read brought down to W x H by blocks, never averaged: each block's middling colour, or its brightest where
    bright takes a fair share of it (so the eyes, teeth and the beak's lit edge stay)"""
    h, w = p.shape[:2]; out = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            b = p[int(j*h/H):max(int((j + 1)*h/H), int(j*h/H) + 1), int(i*w/W):max(int((i + 1)*w/W), int(i*w/W) + 1)].reshape(-1, 4)
            b = b[b[:, 3] > 0]
            if not len(b) or len(b) < (h/H)*(w/W)*.45: continue
            L = b[:, :3].astype(int) @ np.array([3, 6, 1]); o = np.argsort(L); hi = L > np.percentile(L, 50) + 260
            out[j, i] = b[o[-1]] if hi.mean() >= .42 and L.max() > 1750 else b[o[len(o)//2]]
    return out

def roundBack(px, most=3):
    """no head ends in a hard square edge where the crop cut it (the user: "round the back so it doesnt look so cut"): every
    straight run of more than `most` pixels lying flush on the head's bounding box is peeled back, its whole run a pixel in and
    its ends deeper along an arc, again and again until none is left, so the back of the skull or neck curves away; a thin
    horn or ear reaching the edge (a run of `most` or less) is kept; the new edge darkened in two bands as it turns from the
    light, and the outline laid again"""
    px = px.copy(); H, W = px.shape[:2]; carved = np.zeros((H, W), bool)
    for _ in range(40):
        op = px[..., 3] > 0; ys, xs = np.nonzero(op)
        if not len(ys): break
        y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); hit = False
        for side in 'lrtb':
            if side in 'lr': line = op[:, x0 if side == 'l' else x1]; rng = range(y0, y1 + 1)
            else: line = op[y0 if side == 't' else y1, :]; rng = range(x0, x1 + 1)
            k = rng.start
            while k < rng.stop:
                if not line[k]: k += 1; continue
                e = k
                while e + 1 < rng.stop and line[e + 1]: e += 1
                n = e - k + 1
                if n > most:
                    hit = True; c = (k + e)/2; hw = n/2 + .5; R = min(5, max(1.5, n*.3))
                    for q in range(k, e + 1):
                        t = (q - c)/hw; dep = 1 + R*(1 - np.sqrt(max(0, 1 - t*t)))
                        for d in range(int(np.ceil(dep))):
                            y, x = (q, x0 + d) if side == 'l' else (q, x1 - d) if side == 'r' else (y0 + d, q) if side == 't' else (y1 - d, q)
                            if 0 <= y < H and 0 <= x < W and px[y, x, 3]: px[y, x, 3] = 0; carved[y, x] = True
                k = e + 1
        if not hit: break
    op = px[..., 3] > 0
    def grow(m, r):
        pad = np.pad(m, r); out = np.zeros((H, W), bool)
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1): out |= pad[r + dy:r + dy + H, r + dx:r + dx + W]
        return out
    n1 = op & grow(carved, 1); n2 = op & grow(carved, 2) & ~n1
    px[n1, :3] = (px[n1, :3].astype(float)*.66).astype(np.uint8); px[n2, :3] = (px[n2, :3].astype(float)*.82).astype(np.uint8)
    return G.outline(G.drop_loose(px, .05))

def boxDown(p, W, H):
    """the native read brought down by area (each pixel the alpha-weighted mean of the sheet's pixels under it), so shapes
    keep their outline at the board's size; the collar's marker kept pure where it is most of a pixel"""
    pm = p.astype(float); pm[..., :3] *= pm[..., 3:4]/255
    sm = np.array(Image.fromarray(pm.astype(np.uint8), 'RGBA').resize((W, H), Image.BOX)).astype(float); a2 = sm[..., 3]
    col = np.where(a2[..., None] > 0, sm[..., :3]*255/np.maximum(a2[..., None], 1), 0).clip(0, 255).astype(np.uint8)
    out = np.zeros((H, W, 4), np.uint8); out[..., :3] = col; out[..., 3] = (a2 > 120)*255
    c = col.astype(int); g = (c[..., 1] > c[..., 0] + 60) & (c[..., 1] > c[..., 2] + 60); out[g, :3] = [0, 255, 0]
    return out

def wood(c):
    """the collar's carved oak: warm and dull, never the bright of a fang, tusk or beak"""
    c = c.astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]; lum = .3*r + .59*g + .11*b
    return (r > g + 8) & (r >= b + 6) & (lum < 175) & ~((r > 170) & (g > 120))

def bbox(px):
    ys, xs = np.nonzero(px[..., 3] > 0); return ys.min(), ys.max() + 1, xs.min(), xs.max() + 1

def trophyHead(sheet, q, box, W):
    a = np.array(Image.open(os.path.join(G.ROOT, 'docs', 'art', 'trophies', 'trophies_%d.png' % sheet)).convert('RGB'))
    x0, y0 = (q % 2)*627, (q//2)*627; c = a[y0:y0 + 627, x0:x0 + 627].copy()
    if box:
        bx0, by0, bx1, by1 = box[0] - 6, box[1], box[2] + 6, min(627, box[3] + 8); sub = c[by0:by1, bx0:bx1]; lum = sub.astype(int) @ np.array([3, 6, 1])
        m = (wood(sub) | (lum < 700)) & ~mag(sub); sub[m] = GREEN      # (the collar and its dark outline marked, to find the neck's end after)
    F = G.figures(c, 1); P = G.sheet_pitch(c, F); nat, _ = G.sample(c, (0, 0, 626, 626), P); nat = G.crop(T.defringe(G.merge(nat)))
    nat = nat[:, ::-1].copy()
    H = max(1, round(nat.shape[0]*W/nat.shape[1]))
    if H > 25: W = max(1, round(W*25/H)); H = 25
    out = boxDown(nat, W, H) if nat.shape[1] > W else nat
    col = out[..., :3].astype(int); gm = (out[..., 3] > 0) & (col[..., 1] > col[..., 0] + 70) & (col[..., 1] > col[..., 2] + 70)
    out[gm, 3] = 0
    if gm.any():      # (the neck's end: the middle of the collar's top; the head's pixels just above it shaded as they turn into the cut)
        ys, xs = np.nonzero(gm); ay = ys.min(); ax = float(np.median(xs[ys <= ay + 1]))
        near = np.zeros_like(gm)
        for dy in range(-2, 1):
            for dx in range(-1, 2): near |= np.roll(np.roll(gm, dy, 0), dx, 1)
        op = out[..., 3] > 0; n = op & near; out[n, :3] = (out[n, :3].astype(float)*.62).astype(np.uint8)
    else: ys, xs = np.nonzero(out[..., 3] > 0); ay = ys.max() + 1; ax = float(np.median(xs[ys >= ay - 2]))
    nc = nat[nat[..., 3] > 0][:, :3].astype(int); nc = nc[~((nc[:, 1] > nc[:, 0] + 60) & (nc[:, 1] > nc[:, 2] + 60))]
    out = toPal(out, np.unique(nc, axis=0).astype(float))      # (held to the native read's own colours: the drake's yellow beak, a phoenix's gold)
    out = fringe(G.drop_loose(T.despeckle(out, 1), .05))      # (no back to round: each head is whole in its cell, only the neck cut where the collar was)
    t0, t1, l0, l1 = bbox(out); return out[t0:t1, l0:l1], ax - l0, ay - t0

if __name__ == '__main__':
    od = sys.argv[1] if len(sys.argv) > 1 else None; heads = {}
    for look, sh, q, box, W in JOBS:
        px, ax, ay = trophyHead(sh, q, box, W); h, w = px.shape[:2]
        if od: os.makedirs(od, exist_ok=True); Image.fromarray(px, 'RGBA').resize((w*6, h*6), Image.NEAREST).save(os.path.join(od, look.split(':')[1] + '.png'))
        pal = []; idx = []
        for y in range(h):
            for x in range(w):
                if px[y, x, 3] < 128: idx.append(0); continue
                c = '#%02x%02x%02x' % tuple(px[y, x, :3])
                if c not in pal: pal.append(c)
                idx.append(pal.index(c) + 1)
        heads[look] = {'w': w, 'h': h, 'ax': round(ax, 1), 'ay': int(ay), 'pal': pal, 'px': ''.join(chr(48 + i) for i in idx)}
        print(look, w, 'x', h, len(pal), 'colours')
    js = ('/* The great beasts\' and giants\' mounted heads, cut from the user\'s own trophy sheets by tools/art/heads354.py\n'
          '   (generated: do not edit by hand). Each head: its width and height, the neck\'s end (ax, ay: where it meets the board),\n'
          '   its colours, and a row-major string of indices (\'0\' clear, \'1\' the first colour, up from char code 48). Read by\n'
          '   view/trophyart.js greatArt and view/trophy3d.js layHead */\n'
          'export const HEADS = ' + json.dumps(heads, separators=(',', ':')) + ';\n')
    open(os.path.join(G.ROOT, 'src', 'view', 'beastheads.js'), 'w').write(js)
