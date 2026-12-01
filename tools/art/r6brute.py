# R6 U6 (iq-m5-346): the chunky berserker's wolf-pelt mantle (after the units sample's Brynja): a grey wolf skin over the
# shoulders with tufted fur along its top, its forepaws hanging at the arms, pinned at the throat by an iron brooch with a
# red stone; from behind the pelt falls further down the back. Drawn on a hero's canvas (26 x 40, feet at (13, 34)); the
# rig spreads it with the rest of him (view/rig.js widen), so it lies across his broad shoulders.
# Usage: python3 tools/art/r6brute.py <outdir>      (lay in: tools/art/r6lay.py <repo> <outdir>)
import sys, os, json
from PIL import Image
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
def H(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
FUR = [H('#d8c8aa'), H('#a8947a'), H('#7a6650'), H('#52422f'), H('#382c20')]
IRON = [H('#c8ccd4'), H('#7a7e8a'), H('#4a4c56')]; RED = H('#e8402a')
def pelt(back):
    im = Image.new('RGBA', (26, 40), (0, 0, 0, 0)); p = im.load()
    low = 18 if back else 16                                     # the pelt's lower edge (further down the back)
    for y in range(12, low + 1):
        for x in range(6, 21):
            if y == 12 and abs(x - 13) > 5: continue                 # the shoulders round off at the neck
            if not back and abs(x - 13) < (y - 12)*2 + 1 and y > 12: continue      # in front the pelt parts in a V over the chest
            i = 1 if x < 13 else 2                                   # lit from the upper left
            if y == low or (y >= 14 and (x*5 + y*3) % 7 == 0): i = 3
            if (x*3 + y*5) % 9 == 0: i -= 1                          # strands of lighter fur
            p[x, y] = FUR[max(0, min(4, i))]
    for x in range(6, 21, 2):                                        # tufts standing up along its top
        if abs(x - 13) <= 6: p[x, 11 if abs(x - 13) <= 4 else 12] = FUR[1 if x < 13 else 2]
    for (x0) in (6, 19):                                             # the forepaws hanging at the arms, claws pale
        for y in range(15, 19): p[x0, y] = FUR[2]; p[x0 + 1, y] = FUR[3]
        p[x0, 19] = FUR[0]; p[x0 + 1, 19] = FUR[0]
    if not back:
        p[12, 12] = IRON[0]; p[14, 12] = IRON[2]; p[13, 12] = RED          # the brooch pinning it at the throat
    else:
        for x in range(9, 18):                                       # the pelt's spine, darker, and its tail-end
            p[13, 12 + (x - 9)//2] = FUR[3]
    for y in range(40):                                              # an outline in a dark tint of the fur, never black
        for x in range(26):
            if p[x, y][3] == 0 and any(0 <= x + dx < 26 and 0 <= y + dy < 40 and p[x + dx, y + dy][3] == 255 and p[x + dx, y + dy] != FUR[4] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                p[x, y] = (40, 34, 30, 254)
    b = im.getbbox(); return im.crop(b), 13 - b[0], 34 - b[1]
A = {}
for back in (False, True):
    n = 'hpelt_brute' + ('_bk' if back else ''); im, ax, ay = pelt(back); im.save(os.path.join(out, n + '.png')); A[n] = [ax, ay]
json.dump(A, open(os.path.join(out, 'anchors.json'), 'w')); print('pelts', len(A))
