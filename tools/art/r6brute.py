# R6 U6 (iq-m5-346): the chunky berserker's own pieces, after the units sample's Brynja, front and back:
#  hpelt_brute         a great pale wolf pelt in four bands of grey-white fur, tufted along its edges, standing out past
#                      the arms on both shoulders, pinned at the throat; from behind it covers the top third of the back
#  hpelt_brute_horns   ox horns, thick at the root and curling up and out, ringed; worn whatever helm (or none), clear
#                      of the face (drawn after the helm, so the rig spreads them with it, view/rig.js bruteBody)
#  hpelt_brute_harness a leather jerkin open over the chest, crossed straps, a broad belt with an iron plate and a red stone
# Drawn on a hero's canvas (26 x 40, feet at (13, 34)), off the rows the rig takes out of him (view/rigdata.js
# PROP.cuts.brute), every edge outlined in a dark tint of its own colour, never black.
# Usage: python3 tools/art/r6brute.py <outdir>      (lay in: tools/art/r6lay.py <repo> <outdir>)
import sys, os, json
from PIL import Image
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
def H(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
FUR = [H('#f4f2ec'), H('#d6d4cc'), H('#aeaca4'), H('#86847e')]          # four bands of pale wolf fur, lit to shaded
LEA = [H('#a8744a'), H('#7e5232'), H('#56361f')]; IRON = [H('#d6d8de'), H('#8a8e9a'), H('#55596a')]; RED = H('#ff4a32')
HORN = [H('#f2e6c8'), H('#d4c29a'), H('#a8926a'), H('#6e5c40')]
CUT = {34 + c for c in (-17, -15, -11, -9, -7, -5, -3)}
def canvas(): return Image.new('RGBA', (26, 40), (0, 0, 0, 0))
def outline(im):
    p = im.load(); add = {}
    for y in range(40):
        for x in range(26):
            if p[x, y][3]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < 26 and 0 <= y + dy < 40 and p[x + dx, y + dy][3] == 255:
                    c = p[x + dx, y + dy]; add[(x, y)] = (int(c[0]*.32), int(c[1]*.3), int(c[2]*.34), 255); break
    for q, c in add.items(): p[q] = c
    return im
def crop(im):
    b = im.getbbox(); return im.crop(b), 13 - b[0], 34 - b[1]
def pelt(back):
    im = canvas(); p = im.load()
    for y in range(11, 21 if back else 17):
        half = {11: 4, 12: 8, 13: 10, 14: 10, 15: 10, 16: 9}.get(y, 8)          # wider than the shoulders, past the arms
        for x in range(13 - half, 13 + half + 1):
            d = x - 13
            if not back and y > 12 and abs(d) < (y - 12)*2 + 1: continue        # in front it parts in a V over the chest
            band = 0 if y <= 12 else 1 if y <= 13 else 2 if y <= 15 else 3      # four bands, the light from above
            if d > 2 and band < 3: band += 1                                    # and from the left
            if (x*5 + y*3) % 7 == 0: band = max(0, band - 1)                    # strands
            p[x, y] = FUR[min(3, band)]
    bottom = 20 if back else 16
    for x in range(4, 23):                                                      # tufts hanging off its lower edge
        if (x + (1 if back else 0)) % 2 == 0 and p[x, bottom][3]: p[x, bottom + 1] = FUR[3]
    for x in range(5, 22, 2):                                                   # tufts standing up along its top
        if p[x, 12][3] and not p[x, 11][3]: p[x, 11] = FUR[1]
    if not back:
        for x0 in (3, 22):                                                      # the forepaws hanging past the arms, claws pale
            for y in range(16, 20): p[x0, y] = FUR[2]; p[x0 + 1, y] = FUR[3]
            p[x0, 20] = HORN[0]; p[x0 + 1, 20] = HORN[0]
        p[12, 12] = IRON[0]; p[14, 12] = IRON[2]; p[13, 12] = RED               # the brooch at the throat
    return crop(outline(im))
def horns(back):
    im = canvas(); p = im.load()
    for side in (-1, 1):                                                        # from beside the temple, up and out
        path = [(13 + side*4, 7), (13 + side*5, 6), (13 + side*6, 5), (13 + side*7, 4), (13 + side*7, 3), (13 + side*6, 2)]
        for i, (x, y) in enumerate(path):
            for k in range(2 if i < 5 else 1):
                p[x + side*k, y + k] = HORN[(1 if side < 0 else 2) if k == 0 else 3]
            if i in (1, 3): p[x, y] = HORN[3] if back else HORN[2]              # the horn's rings
        p[13 + side*6, 2] = HORN[0]                                             # the tip catching the light
    return crop(outline(im))
def harness(back):
    im = canvas(); p = im.load()
    for y in range(13, 21):                                                     # the jerkin's two fronts, open over the chest
        if y in CUT: continue
        for x in ((8, 9, 17, 18) if not back else range(8, 19)):
            p[x, y] = LEA[0 if x < 13 else 1] if (x + y) % 3 else LEA[2]
    if not back:
        for i in range(8):                                                      # the crossed straps
            for (x, y) in ((9 + i, 13 + i), (17 - i, 13 + i)):
                if y not in CUT and y < 21: p[x, y] = LEA[1]
    for y in (21, 22):                                                          # the broad belt
        for x in range(7, 20): p[x, y] = LEA[1] if y == 21 else LEA[2]
    if not back:
        for (x, y, c) in ((12, 21, IRON[0]), (13, 21, IRON[1]), (14, 21, IRON[1]), (12, 22, IRON[1]), (14, 22, IRON[2]), (13, 22, RED)): p[x, y] = c   # the plate and its stone
    else:
        for x in range(8, 19, 3): p[x, 21] = IRON[1]                            # studs along the belt
    return crop(outline(im))
A = {}
for nm, fn in (('hpelt_brute', pelt), ('hpelt_brute_horns', horns), ('hpelt_brute_harness', harness)):
    for back in (False, True):
        n = nm + ('_bk' if back else ''); im, ax, ay = fn(back); im.save(os.path.join(out, n + '.png')); A[n] = [ax, ay]
json.dump(A, open(os.path.join(out, 'anchors.json'), 'w')); print('pieces', len(A))
