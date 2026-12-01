# Contact sheets of today's atlas by name pattern, for R6's audit and each family's review (both atlas pages).
# Usage: python3 tools/art/r6sheet.py <repo> <out.png> <regex> [cols=16] [scale=4] [max=400] [label=1]
import sys, re, json
from PIL import Image, ImageDraw
root, out, pat = sys.argv[1], sys.argv[2], re.compile(sys.argv[3])
cols, sc, mx, lab = (int(a) for a in (sys.argv[4:] + ['16', '4', '400', '1'][len(sys.argv[4:]):]))
src = open(root + '/src/gfx/atlas-meta.js').read()
META = json.loads(re.match(r'export const META = (\{.*?\});\n', src, re.S).group(1))
PG = {1: Image.open(root + '/assets/atlas.png').convert('RGBA'), 2: Image.open(root + '/assets/atlas2.png').convert('RGBA')}
names = sorted(n for n in META if pat.search(n))[:mx]
cells = [(n, PG[2 if len(META[n]) > 6 and META[n][6] == 1 else 1].crop((META[n][0], META[n][1], META[n][0] + META[n][2], META[n][1] + META[n][3]))) for n in names]
cw = max([c.width for _, c in cells] + [1]) * sc + 8; ch = max([c.height for _, c in cells] + [1]) * sc + (14 if lab else 6)
rows = (len(cells) + cols - 1) // cols
sheet = Image.new('RGBA', (cols * cw, max(1, rows) * ch), (42, 38, 50, 255)); d = ImageDraw.Draw(sheet)
for i, (n, c) in enumerate(cells):
    x, y = (i % cols) * cw, (i // cols) * ch
    im = c.resize((c.width * sc, c.height * sc), Image.NEAREST); sheet.alpha_composite(im, (x + (cw - im.width) // 2, y + ch - im.height - 3))
    if lab: d.text((x + 2, y + 1), n[-int(cw / 6):], fill=(200, 190, 170, 255))
sheet.save(out); print(len(cells), 'sprites', sheet.size)
