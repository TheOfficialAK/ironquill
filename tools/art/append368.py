# Append the north's seven families (tools/art/north368.py, M6.8) to the committed atlas without moving anything in it, as
# append352.py did: the full pipeline (sprites.py, with north368.py exec'd last) is run into a scratch copy first, its new
# sprites are taken from what it wrote and laid in rows below the committed atlas's foot, their entries added to the meta.
# Usage: python3 tools/art/append368.py <repo> <generated atlas.png> <generated meta.js>
import sys, json, re
from PIL import Image
root, gen0, gmeta0 = sys.argv[1], sys.argv[2], sys.argv[3]
NEW = re.compile(r'^(m[bhwqcsg]q?c?_(shard|storm|beetle|moon|were|gaunt|fin|aurora)_)')
gen = Image.open(gen0).convert('RGBA'); GM = json.loads(re.match(r'export const META = (\{.*?\});\n', open(gmeta0).read(), re.S).group(1))
base = Image.open(root + '/assets/atlas.png').convert('RGBA'); bm = open(root + '/src/gfx/atlas-meta.js').read()
m = re.match(r'export const META = (\{.*?\});\n', bm, re.S); BM = json.loads(m.group(1)); rest = bm[m.end():]
new = [n for n in GM if NEW.match(n) and n not in BM]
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
print('appended', len(new), out.size); print(' '.join(new))
