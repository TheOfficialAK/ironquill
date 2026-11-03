# Contact sheets from tools/skillshots98.cjs (iq-m5-098): per scene and zoom, per calling (and its paths), one row a
# skill: its five moments and the frame with the caster fallen. Before and after: give two shot folders and a label each.
# Usage: python3 tools/skillsheet98.py <shots dir> [out dir] [--pair <other shots dir>] (pair: before above after)
import json, os, sys
from PIL import Image, ImageDraw
src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else os.path.join(src, 'sheets')
pair = sys.argv[sys.argv.index('--pair') + 1] if '--pair' in sys.argv else None
os.makedirs(out, exist_ok=True)
rep = json.load(open(os.path.join(src, 'report.json')))
for key, R in rep.items():
    groups = {}
    for sid, r in R.items(): groups.setdefault(r['cls'], []).append(sid)
    for cls, ids in groups.items():
        rows = []
        for sid in ids:
            for tag, base in ((('', src),) if not pair else (('before', pair), ('after', src))):
                fr = [os.path.join(base, key, f'{sid}_{i}.png') for i in range(4)] + [os.path.join(base, key, f'{sid}_fall.png')]
                if not all(os.path.exists(f) for f in fr): continue
                rows.append((sid + (' ' + tag if tag else ''), [Image.open(f).convert('RGB') for f in fr]))
        if not rows: continue
        w, h = rows[0][1][0].size; sc = 1 if w < 400 else .5
        w2, h2 = int(w*sc), int(h*sc); lab = 70
        S = Image.new('RGB', (lab + 5*(w2 + 2), len(rows)*(h2 + 2)), (16, 14, 20)); D = ImageDraw.Draw(S)
        for j, (name, fr) in enumerate(rows):
            D.text((2, j*(h2 + 2) + 4), name, fill=(240, 230, 200))
            for i, im in enumerate(fr): S.paste(im.resize((w2, h2)), (lab + i*(w2 + 2), j*(h2 + 2)))
        S.save(os.path.join(out, f'{key}_{cls}.png'))
print('sheets in', out)
