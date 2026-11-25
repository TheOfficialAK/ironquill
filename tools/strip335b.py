# Joins tools/shots335b.cjs's frames into one strip per summon: the fight's frames on top, the cast's below (iq-m5-335b).
# Usage: python3 tools/strip335b.py <dir> [scale]
import sys, os, re
from PIL import Image
D = sys.argv[1]; K = float(sys.argv[2]) if len(sys.argv) > 2 else .5
ids = sorted({re.match(r'(.+?)_(fight|cast)_\d+\.png$', f).group(1) for f in os.listdir(D) if re.match(r'.+_(fight|cast)_\d+\.png$', f)})
for sid in ids:
    rows = []
    for kind in ('fight', 'cast'):
        fr = sorted([f for f in os.listdir(D) if f.startswith(sid + '_' + kind + '_')], key=lambda f: int(f.rsplit('_', 1)[1][:-4]))
        rows.append([Image.open(os.path.join(D, f)).convert('RGB') for f in fr])
    w, h = rows[0][0].size; w2, h2 = int(w*K), int(h*K); n = max(len(r) for r in rows)
    out = Image.new('RGB', (w2*n, h2*len(rows)), (20, 18, 24))
    for j, r in enumerate(rows):
        for i, im in enumerate(r): out.paste(im.resize((w2, h2), Image.NEAREST), (i*w2, j*h2))
    out.save(os.path.join(D, sid + '_strip.png'))
    print(sid, out.size)
