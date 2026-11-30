# Lay the north's families drawn from the user's sheets (tools/art/northref368.py, fronts and true backs) into the
# committed atlas without moving anything in it: each sprite laid in rows below the atlas's foot, its meta entry pointed
# there (a sprite drawn before under the same name keeps its old pixels, unread). Side-on masters on gaits keep no back.
# Usage: python3 tools/art/lay368.py <repo> <dir written by northref368.py>
import sys, os, json, re
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from northref368 import CAN
root, src = sys.argv[1], sys.argv[2]
names = sorted(n[:-4] for n in os.listdir(src) if re.match(r'^(m[bqcgs]|tf_n_)', n) and n.endswith('.png') and not re.match(r'^mg[qc]_.*_bk\.png$', n))
base = Image.open(root + '/assets/atlas.png').convert('RGBA'); bm = open(root + '/src/gfx/atlas-meta.js').read()
m = re.match(r'export const META = (\{.*?\});\n', bm, re.S); BM = json.loads(m.group(1)); rest = bm[m.end():]
W = base.width; pad = 1; x = 0; y = base.height + pad; rowh = 0; place = {}; ims = {}
for n in names:
    im = Image.open(os.path.join(src, n + '.png')).convert('RGBA'); w, h = im.size; ims[n] = im
    k = 'p' if n.startswith('tf_') else {'mb': 'b', 'mq': 'q', 'mc': 'c'}.get(n[:2]); ax, ay = (CAN[k][2], CAN[k][3]) if k else (w//2, h - 2)
    if x + w + pad > W: x = 0; y += rowh + pad; rowh = 0
    place[n] = [x, y, w, h, ax, ay]; x += w + pad; rowh = max(rowh, h)
out = Image.new('RGBA', (W, y + rowh + 1), (0, 0, 0, 0)); out.paste(base, (0, 0))
for n in names: out.paste(ims[n], tuple(place[n][:2]))
BM.update(place)
out.save(root + '/assets/atlas.png'); open(root + '/src/gfx/atlas-meta.js', 'w').write('export const META = ' + json.dumps(BM) + ';\n' + rest)
print('laid', len(names), out.size); print(' '.join(names))
