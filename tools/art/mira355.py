# Mira, Wren's hawk, cut from the user's sheet (docs/art/beasts/mira_hawk.png, 2 Dec: "looks like an ugly bag"): three poses
# left to right on magenta, all facing right: wings raised (mira_up), wings down (mira_down), the stoop with talons forward
# (mira_stoop). Keyed and read as tools/art/beasts354.py reads a sheet (box-read from the keyed sheet, held to the sheet's
# own colours, defringed, outlined), all three at one scale so her body is the same length in each: about 1.3 times the
# hand-drawn hawk she replaces (view/mira.js), so her wings and tail still read. At that size a box read from the sheet came
# out muddy and mauve (the key's blend in every edge block), so: the key and two pixels of its blend cut away, the figure
# brought down by Lanczos on premultiplied colour, its warmth and contrast lifted a little, then held to 24 of the figure's
# own colours and outlined. Anchor: the body's middle.
#   python3 tools/art/mira355.py <outdir> [--lay]      (--lay: atlas page 2, src/gfx/atlas-meta.js; a rerun keeps its place)
import sys, os
from PIL import Image, ImageFilter
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grid7b as G
from beasts354 import lay

K = 18/620      # her length tail to beak on the sheet (about 620 px) to 18 px on screen
NAMES = ['mira_up', 'mira_down', 'mira_stoop']

def read(a, g, n=24):
    x0, y0, x1, y1 = g; sub = a[y0:y1 + 1, x0:x1 + 1].astype(int)
    al = np.array(Image.fromarray((np.minimum(sub[..., 0], sub[..., 2]) - sub[..., 1] <= 30).astype(np.uint8)*255).filter(ImageFilter.MinFilter(5)))
    H, W = round((y1 - y0)*K), round((x1 - x0)*K)
    sm = np.array(Image.fromarray(np.dstack([sub*(al[..., None]/255), al]).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS)).astype(float)
    A = sm[..., 3]; col = np.where(A[..., None] > 0, sm[..., :3]*255/np.maximum(A[..., None], 1), 0).clip(0, 255)
    L = col.mean(2, keepdims=True); col = ((L + (col - L)*1.35 - 128)*1.15 + 128).clip(0, 255)      # (warmth and contrast back after the shrink)
    inner = sub[al > 0].astype(np.uint8)[None]; pal = np.array(Image.fromarray(inner).quantize(n, method=Image.MEDIANCUT).getpalette()[:n*3]).reshape(-1, 3).astype(float)
    p = np.zeros((H, W, 4), np.uint8); op = A > 110; c = col[op]
    p[op, :3] = pal[((c[:, None] - pal[None])**2).sum(2).argmin(1)]; p[op, 3] = 255
    return G.crop(G.outline(G.crop(G.drop_loose(p, .05))))

def cut():
    a = np.array(Image.open(os.path.join(G.ROOT, 'docs', 'art', 'beasts', 'mira_hawk.png')).convert('RGB'))
    return [(nm, sp, (sp.shape[1]//2, sp.shape[0]//2)) for nm, g in zip(NAMES, G.figures(a, 3)) for sp in [read(a, g)]]

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); items = cut()
    for nm, c, an in items:
        Image.fromarray(c, 'RGBA').resize((c.shape[1]*8, c.shape[0]*8), Image.NEAREST).save(os.path.join(od, nm + '_x8.png')); print(nm, c.shape[1], 'x', c.shape[0])
    if '--lay' in sys.argv: lay(items)
