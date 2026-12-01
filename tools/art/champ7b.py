# R7b: each family's champion (drawn at 1.5 times its family's sprite, view/world.js) cut from the user's own sheets
# (docs/art/south, docs/art/north) by northref368's cut, at that size: the family's heaviest figure that is not one of
# the forms with sheets of their own coming (the jarl, the Hierophant, the boar, the pale spirit queen, the lantern crone,
# the north's six). Fronts only: no sheet has their backs. Usage: python3 tools/art/champ7b.py <outdir>
import sys, os, glob
from PIL import Image
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import northref368 as N

ROOT = N.ROOT
N.CAN['B'] = (45, 57, 22, 54, 46)      # an upright family's 30 x 38 at 1.5; a side-on one its own sprite's canvas at 1.5 (the drake longer:
# its sheet's drake lies long and low, so its 1.5 height wants the length)
CHAMPS = [      # family, sheet, figure (left to right), kind
  ('undead', 'south/south_01', 0, 'B'), ('cultist', 'south/south_02', 1, 'B'), ('beast', 'south/south_03', 2, (54, 45, 26, 42, 35)),
  ('construct', 'south/south_04', 1, 'B'), ('drowned', 'south/south_04', 3, 'B'), ('fungal', 'south/south_05', 0, 'B'),
  ('fey', 'south/south_05', 3, 'B'), ('demon', 'south/south_06', 1, 'B'), ('bound', 'south/south_06', 4, 'B'),
  ('barrow', 'south/south_07', 1, 'B'), ('sylvan', 'south/south_07', 2, 'B'), ('troll', 'south/south_08', 0, 'B'),
  ('giant', 'south/south_08', 2, 'B'), ('gloom', 'south/south_09', 0, 'B'), ('brood', 'south/south_10', 1, (45, 27, 22, 25, 24)),
  ('lurker', 'south/south_10', 3, 'B'), ('crag', 'south/south_11', 1, (84, 45, 40, 42, 40)), ('lightless', 'south/south_11', 2, 'B'),
  ('blight', 'south/south_11', 3, 'B'), ('rimeborn', 'south/south_11', 4, 'B'),
  ('shard', 'north/01b_shardborn', 0, (72, 51, 35, 47, 40)), ('storm', 'north/02_stormwings', 0, 'B'), ('beetle', 'north/03_weald_beetles', 1, (72, 45, 35, 41, 33)),
  ('moon', 'north/04_moonborn', 0, 'B'), ('gaunt', 'north/05_gaunt', 1, 'B'), ('finfolk', 'north/06_finfolk', 1, 'B'),
  ('aurora', 'north/07b_aurora_host', 0, 'B')]
CRAWL = {'brood', 'beetle'}
LAY = ['mq_champ_beast', 'mc_champ_brood', 'mq_champ_crag', 'mq_champ_shard', 'mc_champ_beetle']      # passed 1 Dec: the side-on five
LEFT = ['crone (only the lantern crone, its own sheet coming)', 'wraith (only the pale spirit queen, its own sheet coming)']

def cut():
    out, cache = [], {}
    for fam, sheet, i, kind in CHAMPS:
        if sheet not in cache:
            f = glob.glob(os.path.join(ROOT, 'docs', 'art', sheet + '.*'))[0]; a = np.array(Image.open(f).convert('RGB')); m = N.keyed(a)
            cache[sheet] = (a, m, N.groups(N.blobs(m)))
        a, m, G = cache[sheet]
        if isinstance(kind, tuple): N.CAN['T'] = kind; k = 'T'; name = ('mc_champ_' if fam in CRAWL else 'mq_champ_') + fam
        else: k = kind; name = 'mx_champ_' + fam
        px = N.fitted(a, m, G[i], k)
        if fam == 'shard':      # a blown white flank read as a hole: brought into the family's own lightest step
            op = px[..., 3] > 0; hot = op & (px[..., :3].min(axis=2) > 215); rest = px[op & ~hot][:, :3]
            if len(rest): px[hot, :3] = rest[np.argmax(rest.astype(int).sum(1))]
        out.append((name, px, (kind[2], kind[3]) if isinstance(kind, tuple) else N.CAN[kind][2:4]))
    return out

# the user's sheets of 1 Dec (docs/art/bosses/ch_*): an upright one's front on the left and its true back on the right; a
# side-on one alone. sheet: (family, kind) -- the mapping to the families is as read from the sheets (for review)
REFS = {'ch_construct': ('construct', 'B'), 'ch_cultist': ('cultist', 'B'), 'ch_fire_bound': ('bound', 'B'), 'ch_fungal': ('fungal', 'B'),
  'ch_giant': ('giant', 'B'), 'ch_gloom_lantern': ('gloom', 'B'), 'ch_rook_crone': ('crone', 'B'), 'ch_pale_spirit': ('wraith', 'B'),
  'ch_troll': ('troll', 'B'), 'ch_undead': ('undead', 'B'), 'ch_lantern_crone': ('lightless', 'B'), 'ch_pale_queen': ('wraithqueen', 'B'),
  'ch_grave_wolf': ('beast', (54, 45, 26, 42, 35)), 'ch_scarred_boar': ('boar', (54, 45, 26, 42, 35)),
  'ch_great_beetle': ('beetle', (72, 45, 35, 41, 33)), 'ch_great_spider': ('brood', (45, 27, 22, 25, 24))}
def cut_refs():
    out = []
    for sheet, (fam, kind) in REFS.items():
        f = glob.glob(os.path.join(ROOT, 'docs', 'art', 'bosses', sheet + '.*'))[0]; a = np.array(Image.open(f).convert('RGB')); m = N.keyed(a)
        G = sorted(N.groups(N.blobs(m)), key=lambda g: -(g[2] - g[0])*(g[3] - g[1]))
        side = isinstance(kind, tuple); G = sorted(G[:1 if side else 2], key=lambda g: g[0])
        if side: N.CAN['T'] = kind; k = 'T'; name = ('mc_champ_' if fam in CRAWL else 'mq_champ_') + fam; an = kind[2:4]
        else: k = kind; name = 'mx_champ_' + fam; an = N.CAN[kind][2:4]
        out.append((name, N.fitted(a, m, G[0], k), an))
        if not side: out.append((name + '_bk', N.fitted(a, m, G[1], k), an))
    return out

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); got = cut_refs() if '--refs' in sys.argv else cut()
    for n, px, an in got: Image.fromarray(px, 'RGBA').save(os.path.join(od, n + '.png'))
    if '--lay' in sys.argv:
        root = sys.argv[sys.argv.index('--lay') + 1]; from lay368 import pack
        ims = {n: Image.fromarray(px, 'RGBA') for n, px, an in got if n in LAY}; anc = {n: an for n, px, an in got}
        pack(root, ims, lambda n, w, h: anc[n], page=2, y0=7000); print('laid', ', '.join(ims))
    print(len(got), 'sprites')
