# The great beasts' and giants' contact sheet (iq-m5-333b): every sprite cropped from an atlas, at 1x and at 4x on a
# grass ground beside a person for scale (the knight), the backs beside the fronts where they exist.
# Usage: python3 tools/art/beastsheet333b.py <repo root> <out.png> [scale]
import json, re, sys
from PIL import Image, ImageDraw
root, out = sys.argv[1], sys.argv[2]; K = int(sys.argv[3]) if len(sys.argv) > 3 else 4
meta = json.loads(re.search(r'META = (\{.*?\});?\n', open(root + '/src/gfx/atlas-meta.js').read() + '\n', re.S).group(1))
atlas = Image.open(root + '/assets/atlas.png').convert('RGBA')
NAMES = ['mgq_wb_thornback', 'mgq_wb_greymaw', 'mgc_wb_mirecoil', 'mgq_wb_rimehorn', 'mgq_wb_gryphon', 'mgq_wb_wealdfather', 'mgq_wb_behemoth', 'mgq_wb_dragon',
         'mg_gb_ossuary', 'mg_gb_ash', 'mg_gb_mountain', 'mg_gb_root', 'mg_gb_engine', 'mgc_gb_brood']
def crop(n):
    x, y, w, h, ax, ay = meta[n]; return atlas.crop((x, y, x + w, y + h)), ax, ay
MAN = crop('knight')
cells = []
for n in NAMES:
    row = [n] + ([n + '_bk'] if n + '_bk' in meta else [])
    cells.append(row)
cw = max(meta[n][2] for n in NAMES)*2 + 40; chh = max(meta[n][3] for n in NAMES) + 14
cols = 2; rows = (len(cells) + cols - 1)//cols
sheet = Image.new('RGBA', (cols*cw*K, rows*chh*K), (74, 96, 58, 255)); d = ImageDraw.Draw(sheet)
for i, row in enumerate(cells):
    ox, oy = (i % cols)*cw, (i//cols)*chh
    fy = oy + chh - 6
    small = Image.new('RGBA', (cw, chh), (0, 0, 0, 0)); x = 4
    pim, pax, pay = MAN; small.alpha_composite(pim, (x, chh - 6 - pay)); x += pim.width + 3
    for n in row:
        im, ax, ay = crop(n); small.alpha_composite(im, (x, chh - 6 - ay)); x += im.width + 4
    big = small.resize((cw*K, chh*K), Image.NEAREST)
    sheet.alpha_composite(big, (ox*K, oy*K)); d.text((ox*K + 4, oy*K + 2), row[0], fill=(255, 255, 230, 255))
sheet.save(out); print(out, sheet.size)
