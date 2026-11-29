# Append the north's own people (tools/art/north352.py) to the committed atlas without moving anything in it (M6.7,
# iq-m5-352): the full pipeline (sprites.py) is run first into the repo, its new tf_n_* sprites are taken from what it
# wrote, the committed atlas and meta are put back, and the new sprites are laid in rows below the atlas's foot with
# their entries added to the meta. Usage: python3 tools/art/append352.py <repo> <committed atlas.png> <committed meta.js>
import sys, json, re
from PIL import Image
root, atlas0, meta0 = sys.argv[1], sys.argv[2], sys.argv[3]
gen = Image.open(root + '/assets/atlas.png').convert('RGBA'); gm = open(root + '/src/gfx/atlas-meta.js').read()
GM = json.loads(re.match(r'export const META = (\{.*?\});\n', gm, re.S).group(1))
base = Image.open(atlas0).convert('RGBA'); bm = open(meta0).read()
m = re.match(r'export const META = (\{.*?\});\n', bm, re.S); BM = json.loads(m.group(1)); rest = bm[m.end():]
new = [n for n in GM if n.startswith('tf_n_') and n not in BM]
W = base.width; pad = 1; x = 0; y = base.height + pad; rowh = 0; place = {}
for n in new:
    gx, gy, w, h, ax, ay = GM[n]
    if x + w + pad > W: x = 0; y += rowh + pad; rowh = 0
    place[n] = [x, y, w, h, ax, ay]; x += w + pad; rowh = max(rowh, h)
out = Image.new('RGBA', (W, y + rowh + 1), (0, 0, 0, 0)); out.paste(base, (0, 0))
for n in new:
    gx, gy, w, h = GM[n][:4]; out.paste(gen.crop((gx, gy, gx + w, gy + h)), tuple(place[n][:2]))
BM.update(place)
out.save(root + '/assets/atlas.png'); open(root + '/src/gfx/atlas-meta.js', 'w').write('export const META = ' + json.dumps(BM) + ';\n' + rest)
print('appended', len(new), out.size)
