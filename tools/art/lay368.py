# Lay the north's art drawn from the user's sheets (tools/art/northref368.py fronts and true backs, swarm368.py,
# people368.py) into the committed atlas without moving anything else in it. The atlas canvas is capped at 8,192 rows
# with spare rows below for the looks (gfx/tabletop.js SPARE_ROWS), so nothing is appended at its foot: a sprite drawn
# before under the same name has its old slot cleared, and every sprite is packed into the first free space (its own
# pixels plus a pixel's gap), top to bottom; the atlas is then cut to its last used row.
# Usage: python3 tools/art/lay368.py <repo> <dir> [<dir> ...]
import sys, os, json, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from northref368 import CAN
PAGE_FILE = {1: '/assets/atlas.png', 2: '/assets/atlas2.png'}
def page_of(v): return 2 if len(v) > 6 and v[6] == 1 else 1
def pack(root, ims, anchor, page=1, y0=0):
    """ims: {name: RGBA image}; anchor(name, w, h) -> (ax, ay). Clears each name's old slot (on whichever page it lay),
    packs into free space on `page` (1 the first atlas page, 2 the second, assets/atlas2.png; gfx/draw.js pageImg), at row y0 or below
    (each session laying art keeps to its own band of rows).
    A sprite on the second page carries a seventh number 1 in its META entry; the first page's entries are untouched."""
    bm = open(root + '/src/gfx/atlas-meta.js').read()
    m = re.match(r'export const META = (\{.*?\});\n', bm, re.S); BM = json.loads(m.group(1)); rest = bm[m.end():]
    def load(pg):
        f = root + PAGE_FILE[pg]
        return np.array(Image.open(f).convert('RGBA')) if os.path.exists(f) else np.zeros((1, 1024, 4), np.uint8)
    PX = {1: load(1), 2: load(2)}; touched = {page}
    for n in ims:
        if n in BM: v = BM[n]; pg = page_of(v); x, y, w, h = v[:4]; PX[pg][y:y + h, x:x + w] = 0; touched.add(pg); del BM[n]
    px = PX[page]
    if px.shape[0] < y0 + 1: px = np.vstack([px, np.zeros((y0 + 1 - px.shape[0], px.shape[1], 4), np.uint8)])
    W = px.shape[1]; H = px.shape[0]; occ = np.zeros((H, W), bool); occ[:y0] = True
    for v in BM.values():
        if page_of(v) == page: x, y, w, h = v[:4]; occ[max(0, y - 1):y + h + 1, max(0, x - 1):x + w + 1] = True
    if y0:      # (a band of its own: nothing packed above row y0, so sessions working at once never meet on a page)
        if px.shape[0] < y0: px = np.vstack([px, np.zeros((y0 - px.shape[0], W, 4), np.uint8)]); occ = np.vstack([occ, np.zeros((y0 - occ.shape[0], W), bool)])
        occ[:y0] = True
    def first_free(w, h):
        I = np.zeros((occ.shape[0] + 1, W + 1), np.int32); I[1:, 1:] = occ.cumsum(0).cumsum(1)
        S = I[h:, w:] - I[:-h, w:] - I[h:, :-w] + I[:-h, :-w]; ys, xs = np.nonzero(S == 0)
        return (int(ys[0]), int(xs[0])) if len(ys) else None
    place = {}
    for n in sorted(ims, key=lambda n: (-ims[n].height, -ims[n].width, n)):
        im = ims[n]; w, h = im.size; at = first_free(w + 1, h + 1)
        if at is None:
            px = np.vstack([px, np.zeros((h + 2, W, 4), np.uint8)]); occ = np.vstack([occ, np.zeros((h + 2, W), bool)]); at = first_free(w + 1, h + 1)
        y, x = at; px[y:y + h, x:x + w] = np.array(im); occ[y:y + h + 1, x:x + w + 1] = True
        place[n] = [x, y, w, h, *anchor(n, w, h)] + ([1] if page == 2 else [])
    PX[page] = px; BM.update(place); size = None
    for pg in sorted(touched):
        on = [v for v in BM.values() if page_of(v) == pg]
        last = max(v[1] + v[3] for v in on) if on else 1; out = Image.fromarray(PX[pg][:last + 1])
        assert out.height <= (8192 - 256 if pg == 1 else 8192), 'the atlas page would pass its cap (gfx/tabletop.js)'
        out.save(root + PAGE_FILE[pg])
        if pg == page: size = out.size
    open(root + '/src/gfx/atlas-meta.js', 'w').write('export const META = ' + json.dumps(BM) + ';\n' + rest)
    return place, size
def anchor_of(n, w, h):
    k = 'p' if n.startswith('tf_') else {'mb': 'b', 'mq': 'q', 'mc': 'c'}.get(n[:2]); return (CAN[k][2], CAN[k][3]) if k else (w//2, h - 2)
if __name__ == '__main__':
    root, dirs = sys.argv[1], sys.argv[2:]; ims = {}
    for d in dirs:
        for n in os.listdir(d):
            if re.match(r'^(m[bqcgs]|tf_n_)', n) and n.endswith('.png') and not re.match(r'^mg[qc]_.*_bk\.png$', n): ims[n[:-4]] = Image.open(os.path.join(d, n)).convert('RGBA')
    place, size = pack(root, ims, anchor_of); print('laid', len(place), size)
