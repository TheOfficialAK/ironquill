# Relic and curio icons redrawn from the user's reference sheets (iq-m5-353; south_20 relics, south_21 curios): each
# drawing found on the magenta, shrunk by the mode (its ink kept) to fit the icon's square less its outline, the palette cut,
# flecks cleaned, a coloured outline round it. `icr_<relic>` (11 x 11, view/relicart.js drawRelic draws it in place of the
# old hand-set pixels, its glow and motes kept) and `icc_<curio>` (10 x 10 within a 12 x 12 sprite, view/curioart.js).
# The sheets' dice and plumed helm (relics) and the pressed flower, fossil and wooden horse (curios) name no relic or curio
# the game has: left for when it does.
#   python3 tools/art/ref353/icons353.py <repo> [--dry <sheet.png>]
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from refkit import load, blobs, crop, shrink, palette, despeckle, tidy, outline
from patch import Atlas, dry
REPO = os.path.abspath(sys.argv[1]); DRY = sys.argv[3] if len(sys.argv) > 3 and sys.argv[2] == '--dry' else None
SOUTH = os.path.join(REPO, 'docs', 'art', 'south')
def sheet(n): return os.path.join(SOUTH, [f for f in os.listdir(SOUTH) if f.startswith('south_%02d' % n)][0])
RELIC = ['ember', 'crown', 'horn', None, 'icon', 'seal', 'lantern', 'banner', 'mirror', None, 'chalice', 'ashkey']
CURIO = ['hl_comb', None, 'fs_piece', 'pz_egg', 'hl_ship', None, 'vm_compass', 'pz_seal', None, 'rc_coin', 'gf_cord', 'fs_bell']
def icon(fig, box):
    h, w = fig.shape[:2]; k = (box - 2)/max(h, w); nh, nw = max(3, round(h*k)), max(3, round(w*k))
    px = tidy(despeckle(palette(shrink(fig, nh, nw, athr=.35, n=20, ink=.45), 10), 1, 6)); px = outline(px)
    out = np.zeros((box, box, 4), np.uint8); y0, x0 = (box - px.shape[0])//2, (box - px.shape[1])//2; out[y0:y0 + px.shape[0], x0:x0 + px.shape[1]] = px
    return Image.fromarray(out, 'RGBA')
OUT = {}
for sh, names, pre, box in ((20, RELIC, 'icr_', 11), (21, CURIO, 'icc_', 12)):
    rg = load(sheet(sh)); bs = blobs(rg, minpx=2000, gap=4)
    assert len(bs) == 12, (sh, len(bs))
    for b, n in zip(bs, names):
        if n: OUT[pre + n] = (icon(crop(rg, b), box), box//2, box//2)
if DRY: dry(OUT, DRY, 10); sys.exit()
print('in place, appended, atlas:', Atlas(REPO).write(OUT))
