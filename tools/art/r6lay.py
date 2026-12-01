# Lay R6's drawn sprites (a folder of <name>.png and anchors.json) on the atlas's second page; each name's old slot is
# cleared, nothing else moves (tools/art/lay368.py pack); R6 keeps to its band of page 2, rows 3200 and up. Usage: python3 tools/art/r6lay.py <repo> <dir> [<dir> ...] [y0]
# (a last argument of digits is the band's first row: R9 lays from 5000)
import sys, os, json
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lay368 import pack
root = sys.argv[1]; ims, anc = {}, {}; A = sys.argv[2:]; Y0 = int(A.pop()) if A and A[-1].isdigit() else 3200
for d in A:
    a = json.load(open(os.path.join(d, 'anchors.json')))
    for n, xy in a.items(): ims[n] = Image.open(os.path.join(d, n + '.png')).convert('RGBA'); anc[n] = xy
place, size = pack(root, ims, lambda n, w, h: tuple(anc[n]), page=2, y0=Y0)      # R6's band on page 2: rows 3200 and up; R9's from 5000
print('laid', len(place), 'page 2', size)
