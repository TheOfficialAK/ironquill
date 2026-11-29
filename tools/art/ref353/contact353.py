# Contact sheets for the reference-art redraws (iq-m5-353): for each figure the sheet's own drawing (shrunk to fit), the
# old sprite as the game drew it (old body, head and weapon composed) and the new, at 4x on the game's grass.
#   python3 tools/art/ref353/contact353.py <repo> <old atlas.png> <old meta.js> <outdir>
import os, sys, json, re
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from refkit import load, blobs, crop
repo, oa, om, outd = sys.argv[1:5]; os.makedirs(outd, exist_ok=True)
def meta(p): t = open(p).read(); return json.loads(re.match(r'export const META = (\{.*?\});\n', t, re.S).group(1))
OM, NM = meta(om), meta(os.path.join(repo, 'src/gfx/atlas-meta.js')); OA, NA = Image.open(oa).convert('RGBA'), Image.open(os.path.join(repo, 'assets/atlas.png')).convert('RGBA')
src = open(os.path.join(repo, 'tools/art/ref353/south353.py')).read(); MAP = eval(src[src.index('MAP = [') + 6:src.index(']\n\nmp =') + 1])
def comp(M, A, names):
    ns = names.split('+'); x, y, w, h, ax, ay = M[ns[0]]; c = Image.new('RGBA', (w, h))
    for n in ns:
        if n not in M: continue
        X, Y, W2, H2, AX, AY = M[n]; c.alpha_composite(A.crop((X, Y, X + W2, Y + H2)), (ax - AX, ay - AY))
    return c
OLDW = {'mb_undead_skel+mh_undead_skull': '+mw_maul'}
by = {}
for (sh, i, name, like, flip, back, tw) in MAP: by.setdefault(sh, []).append((i, name, like))
for sh, items in by.items():
    f = [x for x in os.listdir(os.path.join(repo, 'docs/art/south')) if x.startswith('south_%02d' % sh)][0]; rg = load(os.path.join(repo, 'docs/art/south', f)); bs = blobs(rg)
    tiles = []
    for (i, name, like) in items:
        new = comp(NM, NA, name); old = comp(OM, OA, like if '+' in like else like); r = Image.fromarray(crop(rg, bs[i]), 'RGBA'); r.thumbnail((new.width*4, new.height*4))
        T = Image.new('RGBA', (r.width + new.width*8 + 24, max(r.height, new.height*4) + 14), (88, 104, 72, 255)); T.alpha_composite(r, (0, T.height - r.height))
        T.alpha_composite(old.resize((old.width*4, old.height*4), Image.NEAREST), (r.width + 8, T.height - old.height*4)); T.alpha_composite(new.resize((new.width*4, new.height*4), Image.NEAREST), (r.width + 16 + new.width*4, T.height - new.height*4))
        ImageDraw.Draw(T).text((2, 1), f'{name}: sheet / before / after', fill=(255, 255, 255)); tiles.append(T)
    W = max(t.width for t in tiles); H = sum(t.height + 4 for t in tiles); o = Image.new('RGBA', (W, H), (40, 40, 40, 255)); y = 0
    for t in tiles: o.alpha_composite(t, (0, y)); y += t.height + 4
    o.save(os.path.join(outd, f'contact_south_{sh:02d}.png')); print('south', sh, len(tiles))
