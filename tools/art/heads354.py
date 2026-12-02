# The great mounts' heads for the four lesser beasts of 2 Dec, cut straight from the user's own sheets (the user: "drake still
# sucks, and turtle makes no sense"): the Gallows Drake's head and the top of its neck (wb_drake_a), the Ironshell's head and
# neck as it pokes from its shell (wb_ironshell_a), Mother Loom's front with its eyes, fangs and the first leg joints
# (wb_ironshell_loom); each keyed off its magenta, turned so the neck runs down to the board (the head raised, three-quarter
# out of the shield), cut level at the neck, box-read to the board's size, held to the sheet's own colours and defringed, then
# written as pixels to src/view/beastheads.js (read by view/trophyart.js greatArt).
#   python3 tools/art/heads354.py [<outdir for pngs>]
import sys, os, json
from PIL import Image
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grid7b as G, r10tower as T
from beasts354 import fringe, sheetPal, toPal

# look, sheet, the head's rect on the sheet, turned (degrees, counter-clockwise), the share of the turned head kept from the
# top (the neck cut level below it), its width on the board, how far right of the board's middle it sits, and the side its
# neck is cut on ('l' left, 'b' below)
JOBS = [('beast:drake', 'beasts/wb_drake_a', (1400, 480, 1662, 690), 0, 1, 31, 5, 'l'),
        ('beast:turtle', 'beasts/wb_ironshell_a', (1100, 360, 1445, 640), 12, .86, 30, 1, 'b'),
        ('beast:spider', 'beasts/wb_ironshell_loom', (1350, 290, 1610, 575), 0, 1, 28, 0, 'b'),
        ('beast:bear', 'beasts/wb_drake_bruin', (1810, 170, 2125, 480), 0, 1, 28, 2, 'l'),
        ('beast:ram', 'north/08_elder_beasts', (250, 160, 545, 430), 0, 1, 30, 1, 'l'), ('beast:oldtusk', 'north/08_elder_beasts', (830, 215, 1095, 560), 0, 1, 28, 1, 'b'),
        ('beast:thunderelk', 'north/08_elder_beasts', (1240, 55, 1580, 365), 0, 1, 30, 0, 'b'), ('beast:skerry', 'north/08_elder_beasts', (1830, 95, 2150, 340), 0, 1, 30, 1, 'b'),
        ('beast:phoenix', 'north/x_phoenix', (880, 175, 1045, 335), 0, 1, 26, 0, 'b'), ('beast:flame', 'north/x_phoenix', (1575, 25, 1765, 205), 0, 1, 26, 0, 'b'),
        ('beast:dragon', 'war/ash_part_head', (22, 66, 884, 809), 0, .9, 30, 0, 'b'),
        ('giant:ash', 'south/south_06', (530, 40, 765, 245), 0, 1, 28, 0, 'b'), ('giant:root', 'south/south_07', (1120, 110, 1570, 430), 0, 1, 28, 0, 'b'),
        ('giant:brood', 'south/south_10', (880, 290, 1200, 560), 0, 1, 28, 0, 'b')]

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
    out = G.crop(G.outline(G.drop_loose(px, .05)))
    return out if out.shape[0] and out.shape[1] else px

def head(sheet, r, rot, keep, W):
    a = np.array(Image.open(os.path.join(G.ROOT, 'docs', 'art', sheet + '.png')).convert('RGB')); F = G.figures(a, 2)
    nat, _ = G.sample(a, (r[0], r[1], r[2] - 1, r[3] - 1), G.sheet_pitch(a, F)); nat = G.crop(T.defringe(G.merge(nat)))      # (the sheet's own grid)
    if rot: nat = np.array(Image.fromarray(nat, 'RGBA').rotate(rot, Image.NEAREST, expand=True))
    p = G.crop(nat); p = G.crop(p[:max(1, round(p.shape[0]*keep))])
    H = max(1, round(p.shape[0]*W/p.shape[1]))
    if H > 25: W = max(1, round(W*25/H)); H = 25      # (no taller than the board's field)
    out = shrink(p, W, H) if p.shape[1] > W else p
    out = out.copy(); c = out[..., :3].astype(int); bad = (out[..., 3] > 0) & (np.minimum(c[..., 0], c[..., 2]) - c[..., 1] > 22)      # (a mauve tinge of the key left inside: the nearest clean neighbour's colour)
    for y, x in zip(*np.nonzero(bad)):
        nb = [out[y + dy, x + dx, :3] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)) if 0 <= y + dy < out.shape[0] and 0 <= x + dx < out.shape[1] and out[y + dy, x + dx, 3] and not bad[y + dy, x + dx]]
        if nb: out[y, x, :3] = min(nb, key=lambda q: int(q.sum()))
        else: out[y, x, 3] = 0
    out = toPal(out, sheetPal(a, (r[0], r[1], r[2] - 1, r[3] - 1), 30))
    return roundBack(G.crop(fringe(G.crop(G.drop_loose(T.despeckle(out, 1), .05)))))

if __name__ == '__main__':
    od = sys.argv[1] if len(sys.argv) > 1 else None; heads = {}
    for look, sh, r, rot, keep, W, dx, cut in JOBS:
        px = head(sh, r, rot, keep, W); h, w = px.shape[:2]
        if od: os.makedirs(od, exist_ok=True); Image.fromarray(px, 'RGBA').resize((w*6, h*6), Image.NEAREST).save(os.path.join(od, look.split(':')[1] + '.png'))
        pal = []; idx = []
        for y in range(h):
            for x in range(w):
                if px[y, x, 3] < 128: idx.append(0); continue
                c = '#%02x%02x%02x' % tuple(px[y, x, :3])
                if c not in pal: pal.append(c)
                idx.append(pal.index(c) + 1)
        heads[look] = {'w': w, 'h': h, 'dx': dx, 'cut': cut, 'pal': pal, 'px': ''.join(chr(48 + i) for i in idx)}
        print(look, w, 'x', h, len(pal), 'colours')
    js = ('/* The great mounts\' heads of the four lesser beasts of 2 Dec, cut from the user\'s own sheets by tools/art/heads354.py\n'
          '   (generated: do not edit by hand). Each head: its width and height, its colours, and a row-major string of indices\n'
          '   (\'0\' clear, \'1\' the first colour, up from char code 48). Read by view/trophyart.js greatArt */\n'
          'export const HEADS = ' + json.dumps(heads, separators=(',', ':')) + ';\n')
    open(os.path.join(G.ROOT, 'src', 'view', 'beastheads.js'), 'w').write(js)
