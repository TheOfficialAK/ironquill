# Lays tools/art/northarmour19.py's layers (rendered by drive19/run.py into a folder with anchors.json) into the atlas's
# free space (tools/art/lay368.py), and records each goggled cap's hair cover ('cap') in HERO_ART.cover.
#   python3 tools/art/drive19/lay_armour.py <repo> <rendered dir>
import sys, os, json, re
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(here))
from lay368 import pack
repo, d = os.path.abspath(sys.argv[1]), sys.argv[2]
A = json.load(open(os.path.join(d, 'anchors.json')))
ims = {n: Image.open(os.path.join(d, n + '.png')).convert('RGBA') for n in A}
place, size = pack(repo, ims, lambda n, w, h: tuple(int(v) for v in A[n])); print('laid', len(place), size)
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); t = open(mp).read()
m = re.search(r'export const HERO_ART = (\{.*\});\n', t, re.S); H = json.loads(m.group(1))
for n in A:
    if n.startswith('hh_') and '_goggled_' in n and not n.endswith('_bk'): H['cover'][n] = 'cap'
t = t[:m.start(1)] + json.dumps(H, sort_keys=True) + t[m.end(1):]; open(mp, 'w').write(t); print('covers', sum(1 for n in H['cover'] if '_goggled_' in n))
