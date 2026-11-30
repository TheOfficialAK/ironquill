# The north's fronts beside their true backs (tools/art/northback368.py), at game zoom 1 and 2, for review.
# Usage: python3 tools/art/northbacksheet368.py <dir of sprites from northref368.py> <out.png>
import sys, os
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from northback368 import RECIPES
d, outp = sys.argv[1], sys.argv[2]; names = [n for n in RECIPES if os.path.exists(os.path.join(d, n + '.png'))]
cells = []
for n in names:
    f = Image.open(os.path.join(d, n + '.png')).convert('RGBA'); b = Image.open(os.path.join(d, n + '_bk.png')).convert('RGBA')
    w, h = f.size; c = Image.new('RGBA', (w*6 + 30, h*2 + 6), (58, 54, 64, 255))
    c.alpha_composite(f, (0, h*2 - h)); c.alpha_composite(b, (w + 4, h*2 - h))
    c.alpha_composite(f.resize((w*2, h*2), Image.NEAREST), (w*2 + 12, 0)); c.alpha_composite(b.resize((w*2, h*2), Image.NEAREST), (w*4 + 18, 0)); cells.append(c)
W = 1900; x = y = 0; rowh = 0; pos = []
for c in cells:
    if x + c.width > W: x = 0; y += rowh + 12; rowh = 0
    pos.append((x, y)); x += c.width + 16; rowh = max(rowh, c.height)
img = Image.new('RGBA', (W, y + rowh), (58, 54, 64, 255))
for c, p in zip(cells, pos): img.alpha_composite(c, p)
img.save(outp); print(img.size, len(cells))
