# The north's swarms and the seal, drawn by hand to the standard of the families drawn from the user's sheets (none of the
# sheets has them): each little body a solid lit from the upper left in four banded tones of its family's own colours
# (from the sheets: the Shardborn's violet glass, the Stormwings' slate feathers, the Weald's pale grubs, the Gaunt's
# rime, the Finfolk's skuas and seal, the Aurora Host's green and violet lights), a coloured outline, never black.
# Usage: python3 tools/art/swarm368.py <dir>   (writes ms_*.png and mq_fin_seal.png beside northref368.py's sprites)
import sys, os, math
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from northref368 import outline, CAN

R = {'glass': [(214, 206, 255), (150, 128, 236), (96, 72, 196), (58, 40, 132)], 'slate': [(176, 182, 204), (118, 124, 152), (78, 82, 110), (48, 48, 70)],
     'grub': [(240, 228, 196), (208, 186, 146), (160, 132, 98), (112, 86, 66)], 'rime': [(236, 248, 255), (176, 218, 240), (116, 168, 210), (70, 110, 160)],
     'skua': [(196, 168, 128), (142, 112, 82), (96, 72, 54), (62, 46, 40)], 'seal': [(178, 188, 204), (128, 140, 162), (88, 98, 124), (56, 62, 86)],
     'green': [(214, 255, 200), (120, 236, 170), (52, 178, 150), (30, 110, 120)], 'violet': [(236, 210, 255), (184, 140, 246), (124, 84, 206), (72, 48, 140)]}
def canvas(w, h): return np.zeros((h, w, 4), np.uint8)
def put(c, x, y, col):
    if 0 <= y < c.shape[0] and 0 <= x < c.shape[1]: c[y, x] = (*col, 255)
def blob(c, cx, cy, rx, ry, ramp, spots=None):
    """an ellipse lit from the upper left: four bands by how it faces the light"""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            u, v = (x + .5 - cx)/rx, (y + .5 - cy)/ry
            if u*u + v*v > 1: continue
            l = -.62*u - .78*v + .35*math.sqrt(max(0, 1 - u*u - v*v)); i = 0 if l > .55 else 1 if l > .05 else 2 if l > -.45 else 3
            if spots and spots(x, y) and i < 3: i += 1
            put(c, x, y, ramp[i])
def shard(c, x, y, h, ramp, lean=0):
    """a splinter of star-glass: a lit facet on its left, a dark one on its right, a glint at its point"""
    for k in range(h):
        w = 1 + (k > 0) + (k > h//2); xx = x + int(round(lean*k))
        for d in range(w): put(c, xx + d, y + k, ramp[1 if d == 0 else 2] if k else ramp[0])
    put(c, x + int(round(lean*(h - 1))) + 1, y + h, ramp[3])
def feather(c, x, y, ramp, flip=1):
    """a storm feather tumbling: its quill pale down its middle, its vane banded light above and dark below, ragged at its tip"""
    for k in range(9):
        yy = y + int(round(k*.45 - .02*k*k)); xx = x + flip*k
        put(c, xx, yy, ramp[0])
        if 0 < k < 8: put(c, xx, yy - 1, ramp[1]); put(c, xx, yy + 1, ramp[2])
        if 2 < k < 7: put(c, xx, yy - 2, ramp[1] if k % 2 else ramp[2]); put(c, xx, yy + 2, ramp[3])
def grub(c, x, y, ramp):
    """a pale grub, banded by its segments, its head darker"""
    for k in range(6):
        i = 1 if k % 2 else 0; put(c, x + k, y, ramp[i]); put(c, x + k, y + 1, ramp[i + 1]); put(c, x + k, y + 2, ramp[3] if k % 2 else ramp[2])
    put(c, x + 6, y + 1, ramp[3]); put(c, x + 6, y, ramp[2])
def wisp(c, x, y, ramp, n):
    """a breath of rime curling, brighter at its head"""
    for k in range(n):
        xx, yy = x + k, y + int(round(1.5*math.sin(k*.9))); put(c, xx, yy, ramp[0 if k > n - 3 else 1 if k > n//2 else 2])
        if k % 3 == 1: put(c, xx, yy + 1, ramp[3])
def bird(c, x, y, ramp):
    """a skua gliding, wings in a shallow M: dark-tipped, banded, the white flash at each wing's base, a short body"""
    for k in range(1, 7):
        dy = -(k if k < 3 else 5 - k) if k < 5 else 0
        put(c, x - k, y + dy, ramp[1 if k < 4 else 3]); put(c, x + k, y + dy, ramp[2 if k < 4 else 3])
        if k < 5: put(c, x - k, y + dy + 1, ramp[2]); put(c, x + k, y + dy + 1, ramp[3])
    put(c, x - 3, y - 1, (238, 232, 222)); put(c, x + 3, y - 1, (222, 216, 208))
    for d in (-1, 0, 1): put(c, x + d, y, ramp[1 if d < 1 else 2]); put(c, x + d, y + 1, ramp[2])
    put(c, x + 2, y, ramp[2]); put(c, x - 2, y + 1, ramp[3])
def mote(c, x, y, ramp):
    """a mote of the lights: a four-pointed star, its heart near white, a soft ring round it"""
    put(c, x, y, (250, 255, 250))
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): put(c, x + dx, y + dy, ramp[0])
    for dx, dy in ((2, 0), (-2, 0), (0, 2), (0, -2)): put(c, x + dx, y + dy, ramp[2])
    for dx, dy in ((1, 1), (-1, 1), (1, -1), (-1, -1)): put(c, x + dx, y + dy, ramp[3])

def swarms():
    out = {}
    c = canvas(34, 22)
    for x, y, h, ln in ((4, 8, 6, .3), (12, 3, 7, -.2), (18, 10, 5, .4), (25, 4, 6, 0), (9, 14, 4, -.3), (27, 13, 5, .2)): shard(c, x, y, h, R['glass'], ln)
    out['ms_shard_splinters'] = c
    c = canvas(34, 22)
    for x, y, f in ((2, 5, 1), (21, 3, -1), (9, 13, 1), (31, 11, -1)): feather(c, x, y, R['slate'], f)
    out['ms_storm_feathers'] = c
    c = canvas(34, 22)
    for x, y in ((3, 15), (12, 17), (21, 14), (8, 10), (24, 18)): grub(c, x, y, R['grub'])
    out['ms_beetle_grubs'] = c
    c = canvas(34, 22)
    for x, y, n in ((2, 6, 10), (14, 3, 12), (8, 13, 11), (20, 11, 12)): wisp(c, x, y, R['rime'], n)
    out['ms_gaunt_breath'] = c
    c = canvas(34, 22)
    for x, y in ((8, 8), (22, 5), (24, 15), (10, 17)): bird(c, x, y, R['skua'])
    out['ms_fin_skuas'] = c
    c = canvas(34, 22)
    for (x, y), r in zip(((5, 6), (14, 3), (23, 8), (10, 14), (28, 15), (19, 16)), ('green', 'violet', 'green', 'violet', 'green', 'green')): mote(c, x, y, R[r])
    out['ms_aurora_glimmer'] = c
    return out

def seal():
    """a grey seal hauled out, side-on as the beasts on gaits are: its body a long lit solid, dappled, its head up, a fore
    flipper braced, its hind flippers fanned behind, a dark eye and whiskers"""
    W, H, ax, ay, _ = CAN['q']; c = canvas(W, H); g = ay
    dap = lambda x, y: (x*7 + y*13) % 11 == 0 or (x*5 + y*3) % 13 == 0
    blob(c, 22, g - 6, 13, 6, R['seal'], dap)                  # the body
    blob(c, 34, g - 11, 6, 5, R['seal'], dap)                  # the shoulders and neck
    blob(c, 38, g - 15, 5, 4, R['seal'])                       # the head
    blob(c, 43, g - 14, 2.4, 2, R['seal'])                     # the muzzle
    put(c, 40, g - 16, (24, 24, 34)); put(c, 40, g - 17, (200, 210, 230))      # the eye and its glint
    for k in range(3): put(c, 44 + k, g - 13 + (k % 2), (220, 226, 236))        # whiskers
    for dx, dy in ((0, 0), (1, 1), (2, 2), (1, 2), (3, 3)): put(c, 31 + dx, g - 5 + dy, R['seal'][2 if dy < 2 else 3])   # the fore flipper braced
    for k in range(5):                                           # the hind flippers, fanned
        put(c, 8 - k, g - 7 - k//2, R['seal'][1 + (k > 2)]); put(c, 8 - k, g - 5 + k//2, R['seal'][2 + (k > 2)])
    return {'mq_fin_seal': c}

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    for n, px in {**swarms(), **seal()}.items(): Image.fromarray(outline(px) if n == 'mq_fin_seal' else px, 'RGBA').save(os.path.join(od, n + '.png'))
    print('drew', len(swarms()) + 1)
