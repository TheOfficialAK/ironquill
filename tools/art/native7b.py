# R7b: the north's six lieutenant bodies cut from the user's own sheets (docs/art/north) at the size they are drawn
# (view/world.js: a lieutenant at 1.39, the stag beetle at 1.52), by northref368's own cut on canvases that much larger;
# their backs by northback368's recipes. Names '<name>_x', swapped in by view/rigdata.js BIG_LOOK.
# Usage: python3 tools/art/native7b.py <outdir> [--lay <root>]
import sys, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import northref368 as N
from northback368 import build as backview, RECIPES

K = {'b': 1.39, 'c': 1.52}
def can(kind): w, h, ax, ay, t = N.CAN[kind]; k = K[kind]; return (round(w*k), round(h*k), round(ax*k), round(ay*k), round(t*k))
WANT = {'01b_shardborn': ['mb_shard_plate'], '03_weald_beetles': ['mc_beetle_stag'], '04_moonborn': ['mb_moon_were'],
        '05_gaunt': ['mb_gaunt_body'], '06_finfolk': ['mb_fin_body'], '07b_aurora_host': ['mb_aurora_body2']}

def cut():
    out = {}
    for sheet, names in WANT.items():
        specs = N.SHEETS[sheet]
        for spec in specs:
            if spec[0] not in names: continue
            kind = spec[1]; old = N.CAN[kind]; N.CAN[kind] = can(kind)
            try: got, G = N.take(sheet, [s for s in specs if s[0] == spec[0]] if False else specs)
            finally: N.CAN[kind] = old
            px = next(p for n, k2, p, b in got if n == spec[0]); w, h, ax, ay, t = can(kind)
            out[spec[0] + '_x'] = (px, (ax, ay))
            if spec[0] in RECIPES: out[spec[0] + '_x_bk'] = (N.outline(backview(px, RECIPES[spec[0]])), (ax, ay))
    return out

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); got = cut()
    for n, (px, a) in got.items(): Image.fromarray(px, 'RGBA').save(os.path.join(od, n + '.png'))
    if '--lay' in sys.argv:
        root = sys.argv[sys.argv.index('--lay') + 1]; from lay368 import pack
        ims = {n: Image.fromarray(px, 'RGBA') for n, (px, a) in got.items()}; anc = {n: a for n, (px, a) in got.items()}
        pack(root, ims, lambda n, w, h: anc[n], page=2, y0=7000); print('laid', ', '.join(ims))
    print(', '.join(f'{n} {px.shape[1]}x{px.shape[0]}' for n, (px, a) in got.items()))
