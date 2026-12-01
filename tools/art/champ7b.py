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
N.CAN['B'] = (45, 57, 22, 54, 46); N.CAN['Q'] = (54, 45, 26, 42, 36)      # an upright family's 30 x 38, a beast's 36 x 30, at 1.5
CHAMPS = [      # family, sheet, figure (left to right), kind
  ('undead', 'south/south_01', 0, 'B'), ('cultist', 'south/south_02', 1, 'B'), ('beast', 'south/south_03', 2, 'Q'),
  ('construct', 'south/south_04', 1, 'B'), ('drowned', 'south/south_04', 3, 'B'), ('fungal', 'south/south_05', 0, 'B'),
  ('fey', 'south/south_05', 3, 'B'), ('demon', 'south/south_06', 1, 'B'), ('bound', 'south/south_06', 4, 'B'),
  ('barrow', 'south/south_07', 1, 'B'), ('sylvan', 'south/south_07', 2, 'B'), ('troll', 'south/south_08', 0, 'B'),
  ('giant', 'south/south_08', 2, 'B'), ('gloom', 'south/south_09', 0, 'B'), ('brood', 'south/south_10', 1, 'Q'),
  ('lurker', 'south/south_10', 3, 'B'), ('crag', 'south/south_11', 1, 'Q'), ('lightless', 'south/south_11', 2, 'B'),
  ('blight', 'south/south_11', 3, 'B'), ('rimeborn', 'south/south_11', 4, 'B'),
  ('shard', 'north/01b_shardborn', 0, 'Q'), ('storm', 'north/02_stormwings', 0, 'B'), ('beetle', 'north/03_weald_beetles', 1, 'Q'),
  ('moon', 'north/04_moonborn', 0, 'B'), ('gaunt', 'north/05_gaunt', 1, 'B'), ('finfolk', 'north/06_finfolk', 1, 'B'),
  ('aurora', 'north/07b_aurora_host', 0, 'B')]
LEFT = ['crone (only the lantern crone, its own sheet coming)', 'wraith (only the pale spirit queen, its own sheet coming)']

def cut():
    out, cache = [], {}
    for fam, sheet, i, kind in CHAMPS:
        if sheet not in cache:
            f = glob.glob(os.path.join(ROOT, 'docs', 'art', sheet + '.*'))[0]; a = np.array(Image.open(f).convert('RGB')); m = N.keyed(a)
            cache[sheet] = (a, m, N.groups(N.blobs(m)))
        a, m, G = cache[sheet]; out.append(('mx_champ_' + fam, N.fitted(a, m, G[i], kind)))
    return out

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); got = cut()
    for n, px in got: Image.fromarray(px, 'RGBA').save(os.path.join(od, n + '.png'))
    print(len(got), 'champions; left:', '; '.join(LEFT))
