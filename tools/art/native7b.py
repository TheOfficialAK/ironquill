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

# the user's sheets of 1 Dec (docs/art/bosses): front on the left, the true back on the right
REFS = [('lt_gaunt', 'mb_gaunt_body', 'b'), ('lt_aurora', 'mb_aurora_body2', 'b'), ('lt_moon_were', 'mb_moon_were', 'b'),
        ('lt_shard_knight', 'mb_shard_plate', 'b'), ('lt_seal_lord', 'mb_fin_body', 'b')]
# the bosses (canvas w, h: the figure stands to the canvas's height, its feet two rows up; the size each is drawn at its
# biggest site, docs/r7b-forms.md)
BOSS_REFS = [('boss_rime_sovereign', 'mx_rime', (72, 88)), ('boss_burning_lord', 'mx_cinder', (84, 84)), ('boss_thunder_colossus', 'mx_thunder', (66, 66)),
  ('boss_giant_jarl', 'mg_giant_jarl_x', (76, 70)), ('boss_ghoul_king', 'mg_undead_ghoulking_x', (72, 66)), ('boss_hierophant', 'mg_cultist_hierophant_x', (44, 48))]
def cut_bosses():
    import glob, numpy as np
    out = {}
    for sheet, name, kind in BOSS_REFS:
        f = glob.glob(os.path.join(N.ROOT, 'docs', 'art', 'bosses', sheet + '.*'))[0]; a = np.array(Image.open(f).convert('RGB')); m = N.keyed(a); G = N.groups(N.blobs(m))
        G = sorted(G, key=lambda g: -(g[2] - g[0])*(g[3] - g[1]))[:2]; G.sort(key=lambda g: g[0]); an = (kind[0]//2, kind[1] - 2)
        out[name] = (N.fitted(a, m, G[0], kind), an); out[name + '_bk'] = (N.fitted(a, m, G[1], kind), an)
    return out

def cut_refs():
    import glob, numpy as np
    out = {}
    for sheet, name, kind in REFS:
        f = glob.glob(os.path.join(N.ROOT, 'docs', 'art', 'bosses', sheet + '.*'))[0]; a = np.array(Image.open(f).convert('RGB')); m = N.keyed(a); G = N.groups(N.blobs(m))
        G = sorted(G, key=lambda g: -(g[2] - g[0])*(g[3] - g[1]))[:2]; G.sort(key=lambda g: g[0])      # the two figures, left to right
        old = N.CAN[kind]; N.CAN[kind] = can(kind)
        try:
            w, h, ax, ay, t = can(kind)
            out[name + '_x'] = (N.fitted(a, m, G[0], kind), (ax, ay)); out[name + '_x_bk'] = (N.fitted(a, m, G[1], kind), (ax, ay))
        finally: N.CAN[kind] = old
    return out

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
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); got = cut_bosses() if '--bosses' in sys.argv else cut_refs() if '--refs' in sys.argv else cut()
    for n, (px, a) in got.items(): Image.fromarray(px, 'RGBA').save(os.path.join(od, n + '.png'))
    if '--lay' in sys.argv:
        root = sys.argv[sys.argv.index('--lay') + 1]; from lay368 import pack
        ims = {n: Image.fromarray(px, 'RGBA') for n, (px, a) in got.items()}; anc = {n: a for n, (px, a) in got.items()}
        pack(root, ims, lambda n, w, h: anc[n], page=2, y0=7000); print('laid', ', '.join(ims))
    print(', '.join(f'{n} {px.shape[1]}x{px.shape[0]}' for n, (px, a) in got.items()))
