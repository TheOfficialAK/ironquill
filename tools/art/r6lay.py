# Lay R6's drawn sprites (a folder of <name>.png and anchors.json) on the atlas's second page; each name's old slot is
# cleared, nothing else moves (tools/art/lay368.py pack). Usage: python3 tools/art/r6lay.py <repo> <dir> [<dir> ...]
import sys, os, json
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lay368 import pack
root = sys.argv[1]; ims, anc = {}, {}
for d in sys.argv[2:]:
    a = json.load(open(os.path.join(d, 'anchors.json')))
    for n, xy in a.items(): ims[n] = Image.open(os.path.join(d, n + '.png')).convert('RGBA'); anc[n] = xy
place, size = pack(root, ims, lambda n, w, h: tuple(anc[n]), page=2); print('laid', len(place), 'page 2', size)
