# The epics' keepsakes' icons (R8 G24, sim/keepsakes.js): six, 16 x 16, drawn by hand from what each is (lit from the
# upper left in banded tones, a coloured outline, never black); laid on the atlas's second page in R8's band.
#   python3 tools/art/keepsakes_r8.py <repo> [<preview dir>]
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from elder_r8 import S, put, outline
def bellrope():      # a frayed red rope knotted in a loop, a little bronze bell on it
    s = S(); red = ['#e8706a', '#b83a2a', '#7a2218']
    for t in range(28):
        a = t/28*math.pi*2; x, y = int(round(8 + 5*math.cos(a))), int(round(6 + 4*math.sin(a))); put(s, x, y, red[0 if a > math.pi else 1]); put(s, x, y + 1, red[2] if t % 3 == 0 else red[1])
    for (x, y) in ((7, 10), (8, 11), (9, 10)): put(s, x, y, red[1])
    for y, w in ((12, 1), (13, 2), (14, 3)): [put(s, 8 + dx, y, '#e8c060' if dx < 0 else '#a87a2a') for dx in range(-w, w + 1)]
    put(s, 8, 15, '#5a3a1a'); return outline(s, '#4a1a14')
def ninthlamp():     # a blackened brass miner's lamp, a steady flame behind thick glass, a hook on top
    s = S(); br = ['#8a7a5a', '#5a4a3a', '#3a3028']
    for (x, y) in ((7, 1), (8, 1), (6, 2), (9, 2)): put(s, x, y, br[1])
    for y in range(3, 14):
        for x in range(5, 11): put(s, x, y, br[0] if x < 7 else br[1] if x < 9 else br[2])
    for y in range(5, 11):
        for x in range(6, 10): put(s, x, y, '#a8c0c8')
    for (x, y, c) in ((7, 7, '#fff0a0'), (8, 7, '#ffc860'), (7, 8, '#ffc860'), (8, 8, '#e88a2a'), (7, 9, '#e88a2a')): put(s, x, y, c)
    for x in range(4, 12): put(s, x, 14, br[2])
    return outline(s, '#2a2420')
def glenleaf():      # a ring of pale wood, a green leaf pressed under clear resin on its face
    s = S(); wd = ['#efe0c0', '#cbb48c', '#a28a64']
    for t in range(32):
        a = t/32*math.pi*2; x, y = int(round(8 + 5*math.cos(a))), int(round(10 + 4*math.sin(a))); put(s, x, y, wd[0] if math.sin(a) < 0 else wd[1])
    for y in range(3, 8):
        for x in range(5, 11):
            if (x - 7.5)**2/6 + (y - 5)**2/4 <= 1: put(s, x, y, '#cfe8e0')
    for (x, y, c) in ((7, 4, '#8ad05a'), (8, 5, '#6aa83a'), (6, 5, '#8ad05a'), (7, 6, '#4a8a2a'), (8, 4, '#6aa83a')): put(s, x, y, c)
    return outline(s, '#5a4a30')
def caravanseal():   # a heavy bronze signet, the caravan's house mark worn smooth on its face
    s = S(); bz = ['#e8c080', '#a87a3a', '#6a4a22']
    for t in range(32):
        a = t/32*math.pi*2; x, y = int(round(8 + 5*math.cos(a))), int(round(11 + 3.5*math.sin(a))); put(s, x, y, bz[0] if math.sin(a) < 0 else bz[1])
    for y in range(2, 8):
        for x in range(4, 12): put(s, x, y, bz[0] if x + y < 10 else bz[1] if x + y < 15 else bz[2])
    for (x, y) in ((6, 4), (7, 3), (8, 4), (9, 3), (7, 5), (8, 6)): put(s, x, y, bz[2])
    return outline(s, '#4a2e14')
def starshard():     # a splinter of black star-iron on a cord, a cold blue light inside it
    s = S()
    for (x0, y0, x1, y1) in ((3, 1, 8, 4), (13, 1, 8, 4)):
        for k in range(6): put(s, int(x0 + (x1 - x0)*k/5), int(y0 + (y1 - y0)*k/5), '#8a7a6a')
    for y in range(5, 15):
        w = max(0, 2 - abs(y - 9)//3)
        for x in range(8 - w, 9 + w): put(s, x, y, '#3a4058' if x < 8 else '#262a3a')
    for (x, y, c) in ((8, 8, '#a2d0ff'), (8, 9, '#e8f4ff'), (8, 10, '#a2d0ff'), (7, 7, '#5a6a8a')): put(s, x, y, c)
    return outline(s, '#1a1c28')
def wardknot():      # a knot of white gut and ice-pale beads, rimed
    s = S()
    for t in range(40):
        a = t/40*math.pi*4; r = 4 + 1.5*math.sin(a*1.5); x, y = int(round(8 + r*math.cos(a))), int(round(8 + r*math.sin(a))); put(s, x, y, '#f2f4f8' if math.sin(a) < 0 else '#c8d0dc')
    for (x, y) in ((4, 8), (12, 8), (8, 4), (8, 12), (8, 8)): put(s, x, y, '#a8d0e8'); put(s, x + 1, y, '#7aa8c8')
    put(s, 6, 6, '#ffffff'); return outline(s, '#4a6a8a')
ICONS = {'ic_keep_bellrope': bellrope, 'ic_keep_ninthlamp': ninthlamp, 'ic_keep_glenleaf': glenleaf, 'ic_keep_caravanseal': caravanseal, 'ic_keep_starshard': starshard, 'ic_keep_wardknot': wardknot}
if __name__ == '__main__':
    ims = {n: f() for n, f in ICONS.items()}
    if len(sys.argv) > 2:
        od = sys.argv[2]; os.makedirs(od, exist_ok=True); sh = Image.new('RGBA', (len(ims)*24*5, 24*5), (70, 64, 60, 255))
        for i, im in enumerate(ims.values()): sh.alpha_composite(im.resize((80, 80), Image.NEAREST), (i*120 + 20, 20))
        sh.save(os.path.join(od, 'keepsakes.png')); print('sheet')
    else:
        import lay368; place, size = lay368.pack(sys.argv[1], ims, lambda n, w, h: (8, 8), page=2, y0=4000); print('laid', len(place), size)
