# Append new sprites to the committed atlas without moving any that are there (iq-m5-350).
# The committed atlas was patched append-only before (kit334t), so a full repack by sprites.py moves older sprites; this
# runs sprites.py from a scratch copy of tools/art up to its packing, takes every sprite the committed META does not yet
# hold (or the names given), and lays them in rows below the atlas's last row. Every sprite already there keeps its pixels
# and its place (checked before writing).
#   python3 tools/art/append350.py <repo> [names,...]      (the repo's assets/atlas.png and src/gfx/atlas-meta.js rewritten)
import json, os, re, shutil, sys, tempfile
repo = os.path.abspath(sys.argv[1]); only = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else None
work = tempfile.mkdtemp(prefix='append350_'); art = os.path.join(work, 'tools', 'art')
shutil.copytree(os.path.join(repo, 'tools', 'art'), art)
os.makedirs(os.path.join(work, 'assets'), exist_ok=True); os.makedirs(os.path.join(work, 'src', 'gfx'), exist_ok=True)
src = open(os.path.join(art, 'sprites.py')).read().replace('/home/claude/ironquill', work)
cut = src.index('# ------------------------------------------------------------------ pack the atlas')
for f in os.listdir(art):
    if f.endswith('.py'):
        p = os.path.join(art, f); t = open(p).read()
        if '/home/claude/ironquill' in t: open(p, 'w').write(t.replace('/home/claude/ironquill', work))
os.chdir(art); G = {'__name__': 'sprites_append'}
exec(compile(src[:cut], os.path.join(art, 'sprites.py'), 'exec'), G)
SPR = G['SPR']
from PIL import Image
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read()
m = re.match(r'export const META = (\{.*?\});\n', text, re.S); META = json.loads(m.group(1)); rest = text[m.end():]
atlas = Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA')
new = [n for n in SPR if n not in META] if only is None else only
print('appending', len(new), new)
pad = 1; W = atlas.width; y0 = max(v[1] + v[3] for v in META.values()) + pad; x = 0; y = y0; rowh = 0; place = {}
for n in new:
    im, ax, ay = SPR[n]
    if x + im.width + pad > W: x = 0; y += rowh + pad; rowh = 0
    place[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + pad; rowh = max(rowh, im.height)
H = max(atlas.height, y + rowh + 1); out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); out.paste(atlas, (0, 0))
for n in new:
    if n in META: out.paste(Image.new('RGBA', tuple(META[n][2:4]), (0, 0, 0, 0)), tuple(META[n][:2]))     # a replaced one's old slot left empty
    out.paste(SPR[n][0], tuple(place[n][:2])); META[n] = place[n]
old = atlas.load(); o = out.load()                                   # every sprite already there the same pixels
for n, v in META.items():
    if n in place: continue
    for yy in range(v[1], v[1] + v[3]):
        for xx in range(v[0], v[0] + v[2]):
            assert o[xx, yy] == old[xx, yy], n
out.save(os.path.join(repo, 'assets', 'atlas.png'))
open(mp, 'w').write('export const META = ' + json.dumps(META) + ';\n' + rest)
print('atlas', out.size); shutil.rmtree(work)
