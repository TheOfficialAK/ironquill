# The Armoury Plan's G21: the north's legendary sets I, the twelve at Grades V and VI. Every piece drawn by hand from what
# it is named (docs/designs/gear-design.html, "Legendary sets of the north"), never a southern piece recoloured: each set's
# helm front and back on the shared hero head (26 x 40, feet at 13, 34; the head x 9 to 18, y 4 to 11, the face turned
# right), for every calling of the set's type (st_<set>_hh_<calling>_leg[_3][_bk]); each piece's icon (16 x 16, its foot at
# 8, 15) and floor sprite (lf_st_<set>_<p>, the icon laid down as tools/art/armoury353.py floor_of does). A set's chest,
# gloves and boots show on the body as the plain piece of its type (the user, 29 Nov), the north's sets in their region's
# own make (sim/setdata.js make). Lit from the upper left in banded values, hue-shifted ramps of four tones, coloured
# outlines (each the darkest tone of what it wraps), never black. Laid on the atlas's second page (tools/art/lay368.py,
# page=2), nothing on the first page moved.
#   python3 tools/art/northsets21.py <repo> [--sheet <dir>] [--lay]
import os, sys, re, json, math, colorsys, subprocess
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
repo = os.path.abspath(sys.argv[1])
text = open(os.path.join(repo, 'src', 'gfx', 'atlas-meta.js')).read()
META = json.loads(re.match(r'export const META = (\{.*?\});\n', text, re.S).group(1))
PAGES = {1: Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA')}
if os.path.exists(os.path.join(repo, 'assets', 'atlas2.png')): PAGES[2] = Image.open(os.path.join(repo, 'assets', 'atlas2.png')).convert('RGBA')
def src(n):
    v = META.get(n)
    if not v: return None
    P = PAGES[2 if len(v) > 6 and v[6] == 1 else 1]; return (P.crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5])
NEW, COVER = {}, {}
def put(n, im, ax, ay): NEW[n] = (im, int(ax), int(ay))

# ------------------------------------------------------------------ colour (as tools/art/armoury353.py ramp)
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def ramp(col):
    r, g, b = [c/255 for c in rgb(col)]; h, s, v = colorsys.rgb_to_hsv(r, g, b); out = []
    for k, (dv, dh, ds) in enumerate([(.42, .025, .12), (.66, .01, .05), (.88, -.005, 0), (1.12, -.02, -.12)]):
        hh = (h + dh) % 1; ss = max(0, min(1, s + ds)); vv = max(.12, min(1, v*dv + (.06 if k == 3 else 0)))
        out.append(tuple(int(c*255) for c in colorsys.hsv_to_rgb(hh, ss, vv)))
    return out
R = {k: ramp(v) for k, v in dict(
    feather='#e8e2d4', fellfelt='#6a6a72', leather='#7a5434', iron='#7a8494', bone='#e0d4b4', redfelt='#b03028', cream='#e8dcc0',
    horn='#c8a878', deer='#a07850', antler='#d8c8a0', veil='#b8e8d8', aurora='#58d098', violet='#a070d0', starsilk='#2a3a6a',
    gold='#d8b050', brass='#c89838', leaf='#4a7a2a', moss='#6a8a3a', bark='#6a4a2a', amber='#e09a28', honey='#e8b860', wax='#e8d080',
    skyiron='#4a5878', glass='#88a8c8', smoke='#3a3a44', navy='#24305a', bead='#c8d8f0', crater='#6a5a48', tar='#2e2a26', oilskin='#3a3628',
    rope='#a8946a', whalebone='#e8e0c8', silver='#b8cad4', seasilver='#a0c4cc', sealgrey='#6a7a80', fur='#8a7058', blue='#3a6aa8',
    sinew='#b8a070', red='#a02a22', green='#3a7a4a', steel='#9aa4b0').items()}
GL = {'aurora': (170, 255, 200), 'violet': (220, 180, 255), 'star': (240, 244, 255), 'amber': (255, 200, 110), 'glass': (210, 236, 255), 'eye': (200, 230, 255)}

def blank(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))
def shade(im, Rr, cells, flat=False):
    """cells filled in a ramp lit from the upper left, as banded planes: an outline in its darkest tone, a lit edge up and
    left, a shaded edge down and right, and inside, each row's run lit across like a cylinder (light, mid, shade) so a
    coat or a boot turns away from the light, never one flat fill (flat: the body only, no outline, for a band laid on)"""
    px = im.load(); S = set(cells); W, H = im.size; rows = {}
    for (x, y) in S: rows.setdefault(y, []).append(x)
    for (x, y) in S:
        if not (0 <= x < W and 0 <= y < H): continue
        if flat: px[x, y] = Rr[2] + (255,); continue
        edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge: px[x, y] = Rr[0] + (255,); continue
        if (x - 1, y) not in S or (x, y - 1) not in S: px[x, y] = Rr[3] + (255,); continue
        if (x + 1, y) not in S or (x, y + 1) not in S: px[x, y] = Rr[1] + (255,); continue
        lo, hi = min(rows[y]), max(rows[y]); t = (x - lo)/max(1, hi - lo)
        px[x, y] = (Rr[3] if t < .28 else Rr[2] if t < .66 else Rr[1]) + (255,)
LIGHT = (-.52, -.62, .59)
def hi(c, t=.45): return tuple(int(q + (255 - q)*t) for q in c)
def orb(im, Rr, cells, cx, cy, rx, ry, shine=False, drape=None):
    """cells lit as the surface of an ellipsoid (a skull, a dome, a cap), or below `drape` as a cylinder hanging straight
    (a hood's fall): the normal at each pixel against one light from the upper left, quantised to the ramp's three lit
    tones, the edge in its darkest; shine: a hard highlight on metal and glass"""
    px = im.load(); S = set(cells); W, H = im.size
    for (x, y) in S:
        if not (0 <= x < W and 0 <= y < H): continue
        if any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): px[x, y] = Rr[0] + (255,); continue
        nx = (x + .5 - cx)/rx; ny = 0 if (drape is not None and y >= drape) else (y + .5 - cy)/ry
        nx, ny = max(-1, min(1, nx)), max(-1, min(1, ny)); nz = math.sqrt(max(0, 1 - nx*nx - ny*ny)); L = LIGHT
        d = (nx*L[0] + ny*L[1] + nz*L[2])/math.sqrt(L[0]**2 + L[1]**2 + L[2]**2)
        c = Rr[3] if d > .72 else Rr[2] if d > .38 else Rr[1]
        if shine and d > .93: c = hi(Rr[3])
        px[x, y] = c + (255,)
def dots(im, cells, col):
    px = im.load(); W, H = im.size
    for (x, y) in cells:
        if 0 <= x < W and 0 <= y < H: px[x, y] = tuple(col[:3]) + (255,)
def clear(im, cells):
    px = im.load(); W, H = im.size
    for (x, y) in cells:
        if 0 <= x < W and 0 <= y < H: px[x, y] = (0, 0, 0, 0)
def rect(x0, y0, x1, y1): return [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
def oval(cx, cy, rx, ry): return [(x, y) for x in range(int(cx - rx) - 1, int(cx + rx) + 2) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) if ((x - cx)/max(.5, rx))**2 + ((y - cy)/max(.5, ry))**2 <= 1.05]
def poly(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]; out = []
    for y in range(int(min(ys)), int(max(ys)) + 1):
        for x in range(int(min(xs)), int(max(xs)) + 1):
            cx, cy, inside, j = x + .5, y + .5, False, len(pts) - 1
            for i in range(len(pts)):
                (xi, yi), (xj, yj) = pts[i], pts[j]
                if (yi > cy) != (yj > cy) and cx < (xj - xi)*(cy - yi)/(yj - yi) + xi: inside = not inside
                j = i
            if inside: out.append((x, y))
    return out
def line(x0, y0, x1, y1):
    n = max(abs(x1 - x0), abs(y1 - y0), 1); return [(round(x0 + (x1 - x0)*k/n), round(y0 + (y1 - y0)*k/n)) for k in range(n + 1)]
def ring(cx, cy, r0, r1): return [p for p in oval(cx, cy, r1, r1) if (p[0] - cx)**2 + (p[1] - cy)**2 > r0*r0]
def top(cells, y): return [p for p in cells if p[1] <= y]

# ------------------------------------------------------------------ the helms (26 x 40; face to the right, front only)
W0, H0, AX, AY = 26, 40, 13, 34
CX, CY, RX, RY = 13.4, 7.0, 5.4, 4.7      # the skull the helms sit on
def skull(low=8): return [p for p in oval(CX, CY, RX, RY) if p[1] <= low]
def hoodcells(low=12, face=True, f=True):
    c = set(oval(CX, CY, RX, RY) + rect(8, 8, 18, low)) | set(rect(7, 10, 8, low)); c -= set() if not (f and face) else set(oval(16.6, 8.4, 2.4, 2.8))
    return sorted(c)
def faceshadow(im, Rr, f):
    """a hood's or brim's shadow on the hair and brow: the opening's top edge and its far side in the hood's darkest tone"""
    if f: dots(im, [(14, 6), (15, 5), (16, 5), (17, 5), (14, 7), (14, 8), (14, 9), (14, 10)], Rr[0]); dots(im, [(15, 6), (16, 6)], Rr[1])
def hood(im, Rr, f, low=12, face=True):
    cells = hoodcells(low, face, f); orb(im, Rr, cells, CX, CY, RX, RY, drape=9); faceshadow(im, Rr, f and face); return cells
def metalband(im, Rr, y, x0=8, x1=18, rows=2):
    """a thin band round the head (a circlet, a rim): lit on the near-left, turning away to the right, its lower row in
    shade, a glint where the light strikes; never an outline-only strip"""
    for x in range(x0, x1 + 1):
        t = (x - x0)/max(1, x1 - x0); c = Rr[3] if t < .3 else Rr[2] if t < .72 else Rr[1]
        dots(im, [(x, y)], c)
        if rows > 1: dots(im, [(x, y + 1)], Rr[1] if t < .72 else Rr[0])
    dots(im, [(x0 + 1, y)], hi(Rr[3], .55))
def fold(im, Rr, pts, k=1): dots(im, [p for p in pts if im.getpixel(p)[3]], Rr[k])
def strand(im, x0, y0, n, col, sway=1.0, ph=0):
    """a ribbon of light falling: a 1-px strand swaying, its lit side a pale pixel"""
    out = []
    for i in range(n): x = x0 + round(sway*math.sin((i + ph)*.75)); out.append((x, y0 + i))
    dots(im, out, col); dots(im, [(x - 1, y) for (x, y) in out[::3]], hi(col, .55)); return out
def feathers(im, mask, rows, col, tip, span=3, face=None):
    """tapered feathers shingled downward: each a row of three, then two, then a dark tip, drawn from the bottom row up so
    every row lies over the tops of the one below"""
    M = set(mask)
    for (y, x0) in sorted(rows, reverse=True):
        for x in range(x0, 20, span):
            for (dx, dy, c) in ((-1, 0, col[3]), (0, 0, col[3]), (1, 0, col[2]), (0, 1, col[2]), (1, 1, col[1]), (1, 2, tip)):
                q = (x + dx, y + dy)
                if q in M and not (face and q in face): dots(im, [q], c)
def cloth_edge(im, Rr, cells):
    """the hood's hem: a one-pixel turned edge, lit on the left, shaded right"""
    rows = {}
    for (x, y) in cells: rows[x] = max(rows.get(x, -1), y)
    for x, y in rows.items(): dots(im, [(x, y)], Rr[0]); dots(im, [(x, y - 1)], Rr[2] if x < 13 else Rr[1])
def helm(sid, back, icon=False):
    im = blank(W0, H0); f = not back; FACE = set(oval(16.6, 8.4, 2.4, 2.8)) if f else set()
    if sid == 'eyrie':          # a hood of white eagle feathers shingled down to the shoulders, dark-tipped, a crest of long pinions standing up off the crown
        cells = hood(im, R['fellfelt'], f)
        M = set(cells)      # three rows of long feathers, each a tapered blade four pixels deep: a lit vane, a shaded vane, a dark eagle tip; the lower rows first, so each row lies over the one below
        for (y, x0) in ((9, 8), (6, 9), (3, 10)):
            for x in range(x0, 20, 4):
                for (dx, dy, c) in ((0, 0, R['feather'][3]), (1, 0, R['feather'][3]), (2, 0, R['feather'][2]), (0, 1, R['feather'][3]), (1, 1, R['feather'][2]), (2, 1, R['feather'][1]),
                                    (1, 2, R['feather'][2]), (2, 2, R['feather'][1]), (1, 3, R['fur'][1]), (2, 3, R['fur'][0])):
                    q = (x + dx, y + dy)
                    if q in M and q not in FACE: dots(im, [q], c)
        for (x0, y0, x1, y1) in (((11, 3, 9, -1), (12, 2, 11, -2), (13, 2, 13, -2)) if f else ((11, 3, 9, -1), (13, 2, 13, -2), (15, 3, 17, -1))):
            L = [q for q in line(x0, y0, x1, y1) if q[1] >= 0]; dots(im, L, R['feather'][3]); dots(im, [(x + 1, y) for x, y in L], R['feather'][1]); dots(im, L[-1:], R['fur'][0])
        if f: dots(im, [(15, 4)], R['bone'][3]); dots(im, [(15, 5)], R['bone'][1])
        faceshadow(im, R['fellfelt'], f)
    elif sid == 'hornward':     # dark red felt, the hood's edge turned back in a cream band round the face, folds down the fall, horn toggles at the throat
        cells = hood(im, R['redfelt'], f)
        fold(im, R['redfelt'], line(10, 9, 9, 12) + line(12, 10, 12, 12)); fold(im, R['redfelt'], [(11, 4), (12, 4)], 3)
        if f:
            band = [q for q in ring(16.6, 8.4, 2.4, 3.5) if q in set(cells) and q[1] >= 4]; dots(im, band, R['cream'][2]); dots(im, [q for q in band if q[0] <= 15 and q[1] <= 7], R['cream'][3]); dots(im, [q for q in band if q[0] >= 18 or q[1] >= 11], R['cream'][1])
            for (x, y) in ((15, 12), (17, 12)): dots(im, [(x, y), (x + 1, y)], R['horn'][3]); dots(im, [(x + 1, y + 1)], R['horn'][0])
        else: cloth_edge(im, R['cream'], cells); dots(im, [(13, y) for y in range(3, 11)], R['redfelt'][1]); dots(im, [(12, y) for y in range(3, 9)], R['redfelt'][3])
        faceshadow(im, R['redfelt'], f)
    elif sid == 'sledgejarl':   # a skullcap of bone plates on the dome, an iron band riveted round it and a nasal, antlers branching back
        cap = skull(8); orb(im, R['bone'], cap, CX, CY, RX, RY, shine=True)
        for y in (4, 6): fold(im, R['bone'], [(x, y) for x in range(9, 18, 3)], 0)
        metalband(im, R['iron'], 8)
        dots(im, [(x, 8) for x in range(9, 18, 3)], hi(R['iron'][3], .6))
        if f: orb(im, R['iron'], rect(16, 8, 17, 11), 16.5, 9.5, 1.2, 2, shine=True)
        for (bx, d) in ((9, -1), (17, 1)) if back else ((10, -1), (16, 1)):
            beam = [q for q in line(bx, 4, bx + 3*d, 0) + line(bx + 3*d, 0, bx + 5*d, -1) if q[1] >= 0]
            tines = [q for q in line(bx + d, 2, bx + 2*d, 0) + line(bx + 4*d, 0, bx + 5*d, 0) if q[1] >= 0]
            dots(im, [(x, y + 1) for (x, y) in beam], R['antler'][0]); dots(im, beam + tines, R['antler'][2]); dots(im, [q for q in beam if (q[0] - bx)*d <= 2], R['antler'][3]); dots(im, beam[-1:] + tines[-1:], R['antler'][3])
    elif sid == 'lightsveil':   # a silver circlet; behind it a sheer veil, the hair showing through, soft folds, ribbons of light falling as strands
        px = im.load(); hx1 = 12 if f else 19
        veil = [(x, y) for x in range(7, hx1 + 1) for y in range(5, 17) if (x - 13)**2/42 + (y - 7)**2/130 <= 1]
        V = set(veil)
        for (x, y) in veil:      # sheer: only the folds and the hem are drawn, the hair open between them
            edge = any((x + dx, y + dy) not in V for dx, dy in ((1, 0), (-1, 0), (0, 1)))
            if (x, y + 1) not in V and y > 6: px[x, y] = R['veil'][1] + (255,)      # the hem
            elif x % 4 == 1 and y > 5: px[x, y] = R['veil'][3 if x < 13 else 2] + (255,)      # a fold, lit on the near side
            elif x % 4 == 2 and y > 5 and y % 3 == 0: px[x, y] = R['veil'][1] + (255,)      # the fold's shadow, broken
        for (x0, c, ph) in ((8, GL['aurora'], 0), (11, GL['violet'], 2), (15, GL['aurora'], 4), (18, GL['violet'], 1)):
            if x0 <= hx1: strand(im, x0, 7, 9 if x0 < 17 else 7, c, 1.0, ph)
        metalband(im, R['silver'], 5)
        if f: orb(im, R['glass'], [(16, 3), (17, 3), (16, 4), (17, 4)], 16.5, 3.5, 1, 1, shine=True); dots(im, [(16, 3)], GL['aurora'])
    elif sid == 'lightsing':    # a red felt cap, a cream band stitched round its curve, ear flaps hanging, brass bells on the ties, a cream tassel
        cap = skull(7); orb(im, R['redfelt'], cap, CX, CY, RX, RY)
        flaps = rect(8, 7, 10, 11) + ([] if f else rect(16, 7, 18, 11)); orb(im, R['redfelt'], flaps, CX, CY, RX, RY, drape=7)
        bandc = [(x, 6 + (1 if abs(x - 13.4) > 4 else 0)) for x in range(8, 19)]; dots(im, bandc, R['cream'][2]); dots(im, [q for q in bandc if q[0] < 12], R['cream'][3]); dots(im, [q for q in bandc if q[0] > 16], R['cream'][1])
        dots(im, [(x, y - 1) for (x, y) in bandc if x % 2 == 0 and im.getpixel((x, y - 1))[3]], R['cream'][1])
        orb(im, R['cream'], [(13, 1), (14, 1), (13, 2), (14, 2)], 13.5, 1.5, 1, 1)
        for bx in ((9,) if f else (9, 17)): dots(im, [(bx, 12)], R['redfelt'][0]); orb(im, R['brass'], [(bx - 1, 13), (bx, 13), (bx + 1, 13), (bx, 14), (bx - 1, 14), (bx + 1, 14)], bx + .5, 13.5, 1.6, 1.2, shine=True); dots(im, [(bx, 15)], R['brass'][0])
    elif sid == 'woodward':     # a green hood clad in overlapping leaves, each lit on its upper side, moss dithered at the hem, a twig across the brow
        cells = hood(im, R['leaf'], f)
        feathers(im, cells, [(y, 8 + (y//2) % 2*2) for y in range(3, 12, 2)], R['leaf'], R['moss'][0], 3, FACE)
        hem = [(x, y) for (x, y) in cells if y >= 11 and (x + y) % 2 == 0]; dots(im, hem, R['moss'][2])
        tw = line(9, 4, 13, 2) if f else line(14, 3, 18, 4); dots(im, tw, R['bark'][2]); dots(im, [(x, y + 1) for x, y in tw], R['bark'][0]); orb(im, R['leaf'], [(tw[-1][0], tw[-1][1] - 1), (tw[-1][0] + 1, tw[-1][1] - 1)], tw[-1][0] + .5, tw[-1][1] - .5, 1, 1)
        faceshadow(im, R['leaf'], f)
    elif sid == 'amber':        # a circlet of honey-gold brass worked like comb round the brow, three amber drops set in it, the middle one glowing from within
        metalband(im, R['brass'], 5)
        dots(im, [(x, 4) for x in range(9, 19, 2)], R['brass'][2]); dots(im, [(x, 4) for x in range(9, 13, 2)], R['brass'][3])
        dots(im, [(x, 6) for x in range(9, 19, 2)], R['wax'][2])
        drops = [(15.5, 3.5, 1.3)] + ([(11.5, 4.5, .9), (18.5, 4.5, .8)] if f else [(11, 4.5, .9), (16, 4.5, .9)])
        for (cx, cy, r) in drops: c = oval(cx, cy, r, r); orb(im, R['amber'], c, cx, cy, r + .4, r + .4, shine=True)
        if f: dots(im, [(15, 4)], GL['amber']); dots(im, [(16, 3)], hi(GL['amber'], .6))
    elif sid == 'skyiron':      # a closed helm of blued star-iron: the domed top, a raised ridge, the face plate, an eye slit with a pale glow, rivets and glassy pocks catching the light
        shell = [p for p in oval(CX, 7.4, RX, RY + .4) if p[1] <= 12] + rect(9, 9, 18, 12); orb(im, R['skyiron'], shell, CX, 7.6, RX, RY + .4, shine=True, drape=10)
        if f:
            orb(im, R['skyiron'], rect(15, 6, 19, 12), 16, 8, 3.5, 4, shine=True); dots(im, [(x, 7) for x in range(15, 20)], R['skyiron'][0]); dots(im, [(17, 7), (18, 7)], GL['eye']); dots(im, [(16, 7)], hi(GL['eye'], .3))
            dots(im, [(x, 10) for x in range(16, 20, 2)], R['skyiron'][0])
        ridge = [(12, y) for y in range(2, 9)] if f else [(13, y) for y in range(2, 11)]; dots(im, ridge, R['skyiron'][3]); dots(im, [(x + 1, y) for x, y in ridge], R['skyiron'][1]); dots(im, ridge[:1], hi(R['skyiron'][3], .7))
        dots(im, [(x, 11) for x in range(9, 19, 3)], hi(R['steel'][3], .3))
        for (x, y) in ((10, 5), (11, 9), (15, 4), (17, 11), (10, 11)): dots(im, [(x, y)], R['glass'][3]); dots(im, [(x + 1, y + 1)], R['skyiron'][0])
    elif sid == 'starread':     # a deep navy hood, its fall in folds, silver stars sewn on it (bright on the lit side, dim on the far), a constellation stitched over the crown
        cells = hood(im, R['navy'], f); C = set(cells)
        fold(im, R['navy'], line(10, 9, 9, 12) + line(12, 10, 12, 12), 0)
        stars = [(10, 4), (12, 3), (15, 4), (11, 7), (9, 10), (13, 11), (17, 10)] if f else [(10, 4), (12, 3), (15, 4), (17, 6), (11, 8), (14, 9), (16, 11), (10, 11)]
        dots(im, [q for q in line(10, 4, 12, 3) + line(12, 3, 15, 4) if q in C], R['silver'][1])
        for (x, y) in stars:
            if (x, y) in C: dots(im, [(x, y)], GL['star'] if x < 14 else R['silver'][2])
        faceshadow(im, R['navy'], f)
    elif sid == 'shardbreak':   # a close leather cap with a strap round the back, a visor of smoked star-glass in an iron frame over the eyes
        cap = skull(9) + rect(8, 8, 10, 11); orb(im, R['leather'], cap, CX, CY, RX, RY, drape=9)
        dots(im, [(x, 4) for x in range(10, 17, 3)], R['iron'][3]); dots(im, [(x, 5) for x in range(10, 17, 3)], R['iron'][0])
        if f:
            frame = rect(13, 6, 19, 8); orb(im, R['iron'], frame, 16, 7, 3.5, 1.5, shine=True); orb(im, R['smoke'], rect(14, 7, 18, 7) + rect(15, 6, 17, 6), 16, 7, 3, 1.2, shine=True)
            dots(im, [(15, 6), (16, 6)], GL['glass']); dots(im, [(18, 7)], R['smoke'][0])
        else: band = [(x, 7) for x in range(8, 19)]; dots(im, band, R['iron'][1]); dots(im, band[:4], R['iron'][2]); dots(im, [(13, 7)], hi(R['iron'][3], .5))
    elif sid == 'harpoon':      # a tarred hood, stiff and glossy, its back brim deep to shed the sea and casting a shadow, a rope tie knotted at the throat
        cells = hood(im, R['tar'], f, low=11); C = set(cells)
        brim = rect(6, 10, 9, 13) if f else rect(6, 11, 20, 13); orb(im, R['tar'], brim, 13, 9, 8, 4, shine=True, drape=12)
        dots(im, [q for q in ((10, 4), (11, 3), (12, 3), (10, 5), (9, 7)) if q in C], hi(R['tar'][3], .35))
        dots(im, [(x, 10) for x in range(6, 10)] if f else [(x, 10) for x in range(7, 20)], R['tar'][0])
        if f: dots(im, [(15, 11), (16, 11), (17, 12)], R['rope'][2]); dots(im, [(16, 12)], R['rope'][3]); dots(im, [(17, 13)], R['rope'][1]); dots(im, [(16, 13)], R['rope'][0])
        faceshadow(im, R['tar'], f)
    if icon and HELM_COVER.get(sid) == 'full' and sid != 'skyiron':      # an empty hood on its own: the inside in deep shadow, lit at the rim
        px = im.load()
        for q in FACE:
            if not px[q][3] and q[1] <= 11: px[q] = (34, 28, 34, 255)
    b = im.getbbox(); return (im.crop(b), AX - b[0], AY - b[1])
HELM_COVER = {'eyrie': 'full', 'hornward': 'full', 'sledgejarl': 'cap', 'lightsveil': 'open', 'lightsing': 'cap', 'woodward': 'full', 'amber': 'open',
              'skyiron': 'full', 'starread': 'full', 'shardbreak': 'cap', 'harpoon': 'full'}

# ------------------------------------------------------------------ the icons (16 x 16; each its own object)
def icon_helm(sid):
    im, ax, ay = helm(sid, False, True); c = blank(16, 16); w, h = im.size
    if w > 16 or h > 16: im = im.crop((max(0, w - 16)//2, max(0, h - 16), max(0, w - 16)//2 + min(16, w), h)); w, h = im.size
    c.alpha_composite(im, ((16 - w)//2, 15 - h)); return c
def glove(c, Rr, cuff=None, cuffR=None):
    shade(c, Rr, poly([(4, 15), (4, 9), (5, 5), (7, 3), (11, 3), (12, 5), (13, 8), (12, 10), (10, 10), (10, 15)]))
    for x in (6, 8, 10): dots(c, [(x, 4), (x, 5)], Rr[1])
    shade(c, Rr, poly([(12, 7), (14, 6), (15, 8), (13, 10)]))
    if cuff: shade(c, cuffR or Rr, cuff)
def boot(c, Rr, sole=None, soleR=None):
    shade(c, Rr, poly([(5, 2), (10, 2), (10, 10), (14, 11), (15, 14), (4, 14)]))
    dots(c, [(x, 3) for x in range(6, 10)], Rr[3]); dots(c, [(x, 14) for x in range(4, 16)], Rr[0])
    if sole: shade(c, soleR or Rr, sole)
def coat(c, Rr, sleeves=True, hem=15):
    body = poly([(4, 3), (6, 2), (10, 2), (12, 3), (12, hem), (4, hem)]); arms = (poly([(4, 3), (2, 6), (1, 11), (3, 11), (4, 7)]) + poly([(12, 3), (14, 6), (15, 11), (13, 11), (12, 7)])) if sleeves else []
    shade(c, Rr, body + arms); dots(c, line(7, 2, 8, 6) + line(9, 2, 8, 6), Rr[0])
def ringshape(c, Rr, stone=None, stoneR=None, cx=8, cy=10):
    shade(c, Rr, ring(cx, cy, 2.3, 4.3)); dots(c, [(cx - 3, cy - 2), (cx - 2, cy - 3)], Rr[3])
    if stone: shade(c, stoneR, stone)
def chain(c, Rr, x0=3, x1=13, y=2, sag=6):
    pts = [(x, round(y + sag*(1 - ((x - (x0 + x1)/2)/((x1 - x0)/2))**2))) for x in range(x0, x1 + 1)]
    for i, p in enumerate(pts): dots(c, [p], Rr[3] if i % 2 else Rr[1])
    return pts
ICONS = {}
def I(f): ICONS[f.__name__[2:]] = f; return f
# The Eyrie-Keepers' Harness
@I
def i_eyrie_0(): return icon_helm('eyrie')
@I
def i_eyrie_1():      # the Lure Gauntlet: a thick leather glove to the elbow, a feathered lure on its cord
    c = blank(16, 16); glove(c, R['leather'], rect(3, 11, 11, 15), R['fellfelt']); dots(c, [(x, 12) for x in range(4, 11, 2)], R['bone'][3])
    dots(c, line(13, 9, 14, 13), R['sinew'][2]); shade(c, R['feather'], [(13, 13), (14, 13), (15, 14), (14, 14), (14, 15), (13, 14)]); dots(c, [(15, 15)], R['red'][2]); return c
@I
def i_eyrie_2():      # the Crag-Boots: felt boots bound with thongs, iron claws at the toe for the cliff
    c = blank(16, 16); boot(c, R['fellfelt']); dots(c, [(x, 5 + (x % 2)) for x in range(5, 11)] + [(x, 8 + (x % 2)) for x in range(5, 11)], R['sinew'][2])
    dots(c, [(13, 15), (15, 15), (11, 15)], R['iron'][3]); dots(c, [(12, 15), (14, 15)], R['iron'][1]); return c
@I
def i_eyrie_3():      # the Bone Whistle: a hollow bone whistle on a thong, an eaglet's brass bell hung from it
    c = blank(16, 16); dots(c, ring(5, 4, 2, 3), R['sinew'][1]); shade(c, R['bone'], poly([(1, 8), (13, 5), (15, 6), (15, 9), (2, 13)])); shade(c, R['bone'], oval(2, 10.5, 1.8, 2.2)); dots(c, line(4, 9, 13, 6), R['bone'][3])
    dots(c, [(6, 9), (9, 8), (12, 7)], R['bone'][0]); dots(c, [(15, 8)], R['bone'][0]); dots(c, line(10, 10, 10, 12), R['sinew'][1]); shade(c, R['brass'], poly([(9, 12), (11, 12), (12, 15), (8, 15)])); dots(c, [(9, 13)], R['brass'][3]); return c
# The Hornwardens' Call
@I
def i_hornward_0():   # the Hornwarden's Cloak: a long red felt cloak, a cream-banded hood thrown back, horn toggles
    c = blank(16, 16); shade(c, R['redfelt'], poly([(5, 3), (11, 3), (14, 15), (2, 15)])); shade(c, R['redfelt'], oval(8, 3, 3, 2))
    dots(c, line(5, 4, 2, 15), R['cream'][2]); dots(c, line(11, 4, 14, 15), R['cream'][2]); dots(c, [(8, 5), (8, 7), (8, 9)], R['horn'][3]); dots(c, [(9, 5), (9, 7), (9, 9)], R['horn'][1]); return c
@I
def i_hornward_1(): return icon_helm('hornward')
@I
def i_hornward_2():   # the Iron-Shod Boots: heavy felt boots, an iron shoe nailed to the sole, a strap at the ankle
    c = blank(16, 16); boot(c, R['fellfelt'], rect(4, 13, 15, 15), R['iron']); dots(c, [(x, 15) for x in range(5, 15, 2)], R['iron'][3]); dots(c, [(x, 7) for x in range(5, 10)], R['leather'][1]); dots(c, [(9, 7)], R['brass'][3]); return c
@I
def i_hornward_3():   # The Warning Horn: a great curved horn, banded in iron, a red cord, its mouth flared
    c = blank(16, 16); arc = [(round(3 + 10*t), round(13 - 9*math.sin(t*math.pi*.8) - 2*t)) for t in [k/14 for k in range(15)]]
    cells = []
    for i, (x, y) in enumerate(arc): cells += oval(x, y, .7 + i*.13, .7 + i*.13)
    shade(c, R['horn'], cells); x, y = arc[-1]; dots(c, oval(x, y, 1, 1), R['horn'][0]); dots(c, [(arc[1][0], arc[1][1])], R['bone'][3])
    dots(c, [arc[4], (arc[4][0], arc[4][1] + 1), arc[9], (arc[9][0], arc[9][1] + 1)], R['iron'][1]); dots(c, line(4, 13, 10, 8), R['red'][2]); return c
# The Sledge-Jarl's Harness
@I
def i_sledgejarl_0(): return icon_helm('sledgejarl')
@I
def i_sledgejarl_1(): # the Bone-Plated Deerhide: a deerhide coat sewn over with rows of bone plates, a fur collar
    c = blank(16, 16); coat(c, R['deer'])
    for y in range(5, 15, 3):
        for x in range(5 + (y % 2), 12, 2): shade(c, R['bone'], [(x, y), (x, y + 1)])
    shade(c, R['fur'], poly([(4, 2), (12, 2), (11, 4), (5, 4)])); return c
@I
def i_sledgejarl_2(): # the Sledge Mittens: fur-backed mittens with a bone toggle, the reins' wear dark across the palm
    c = blank(16, 16); shade(c, R['deer'], poly([(4, 15), (4, 7), (6, 3), (11, 3), (12, 7), (11, 15)])); shade(c, R['deer'], poly([(11, 8), (14, 7), (14, 10), (12, 11)]))
    shade(c, R['fur'], rect(3, 12, 12, 15)); dots(c, [(x, 7) for x in range(5, 11)], R['deer'][0]); dots(c, [(8, 13)], R['bone'][3]); return c
@I
def i_sledgejarl_3(): # the Runner Boots: deerhide boots whose soles curve up like a sledge's runners, bone-shod
    c = blank(16, 16); shade(c, R['deer'], poly([(5, 2), (10, 2), (10, 10), (13, 11), (13, 13), (4, 13)])); shade(c, R['fur'], rect(4, 2, 11, 4))
    dots(c, [(x, 14) for x in range(3, 14)] + [(14, 13), (15, 12), (15, 11)], R['bone'][2]); dots(c, [(x, 15) for x in range(4, 13)], R['bone'][0]); return c
# The Lights-Ring Veil
@I
def i_lightsveil_0():   # the Aurora Veil: a silver circlet with the sheer veil hanging from it, ribbons of light running down it
    c = blank(16, 16); veil = poly([(3, 4), (13, 4), (15, 15), (1, 15)]); shade(c, R['veil'], veil); px = c.load()
    for (x, y) in veil:
        if px[x, y][:3] == R['veil'][0]: continue
        w = (x + round(1.2*math.sin(y*.7))) % 4
        if w == 0: px[x, y] = (GL['aurora'] if (x//4) % 2 else GL['violet']) + (255,)
    shade(c, R['silver'], rect(2, 2, 14, 3)); dots(c, [(8, 1), (7, 1), (9, 1)], R['silver'][3]); dots(c, [(8, 0)], GL['aurora']); return c
@I
def i_lightsveil_1(): # the Star-Stitched Robe: a dark robe sewn with silver stars, a green-and-violet hem
    c = blank(16, 16); coat(c, R['starsilk']); dots(c, [(6, 5), (9, 7), (7, 10), (10, 12), (5, 13), (11, 4)], GL['star'])
    dots(c, [(x, 15) for x in range(4, 13) if x % 2], GL['aurora']); dots(c, [(x, 15) for x in range(4, 13) if x % 2 == 0], GL['violet']); return c
@I
def i_lightsveil_2(): # the Lights-Glass Amulet: a disc of clear glass holding a ribbon of light, on a silver chain
    c = blank(16, 16); chain(c, R['silver'], 3, 13, 1, 6); shade(c, R['glass'], oval(8, 11, 3.6, 3.6)); dots(c, [(6, 12), (7, 11), (8, 10), (9, 11), (10, 10)], GL['aurora']); dots(c, [(7, 13), (8, 12), (9, 13)], GL['violet']); dots(c, [(6, 9)], GL['glass']); return c
@I
def i_lightsveil_3(): # the Lights-Ring Band: a silver band of little standing stones in a ring, a green glint between
    c = blank(16, 16); ringshape(c, R['silver']); dots(c, [(5, 8), (8, 6), (11, 8), (8, 14), (4, 11), (12, 11)], R['iron'][3]); dots(c, [(10, 6), (6, 14)], GL['aurora']); return c
# The Lightsingers' Felts
@I
def i_lightsing_0(): return icon_helm('lightsing')
@I
def i_lightsing_1(): # the Felt Coat: red felt stitched in cream, a cream border, brass toggles
    c = blank(16, 16); coat(c, R['redfelt']); dots(c, line(4, 15, 12, 15) + line(8, 6, 8, 15), R['cream'][2])
    for y in (5, 9, 13): dots(c, [(5, y), (6, y + 1), (10, y + 1), (11, y)], R['cream'][3])
    dots(c, [(9, 7), (9, 10), (9, 13)], R['brass'][3]); return c
@I
def i_lightsing_2(): # the Curl-Toed Boots: red felt boots, the toes curled up and back, cream stitching
    c = blank(16, 16); shade(c, R['redfelt'], poly([(5, 2), (10, 2), (10, 10), (13, 11), (14, 13), (4, 14)])); shade(c, R['redfelt'], [(14, 11), (15, 10), (15, 9), (14, 9)])
    dots(c, [(x, 4) for x in range(5, 10)] + [(x, 12) for x in range(5, 13, 2)], R['cream'][2]); dots(c, [(x, 15) for x in range(4, 14)], R['redfelt'][0]); return c
@I
def i_lightsing_3(): # the Sledge Bell: a round brass bell on a red strap, its clapper showing
    c = blank(16, 16); dots(c, line(3, 1, 8, 5) + line(13, 1, 8, 5), R['redfelt'][2]); shade(c, R['brass'], oval(8, 10, 4, 4)); dots(c, [(6, 8), (7, 7)], R['brass'][3]); dots(c, rect(6, 11, 10, 11), R['brass'][0]); dots(c, [(8, 13)], R['iron'][1]); return c
# The Woodwards' Green
@I
def i_woodward_0(): return icon_helm('woodward')
@I
def i_woodward_1(): # the Bark-Scale Jerkin: rows of bark scales, each row's scalloped lower edge in shadow over the next, moss in the seams, a leaf at the shoulder
    c = blank(16, 16); coat(c, R['bark'], sleeves=False); px = c.load()
    for y in range(5, 15, 3):
        for x in range(4, 13):
            if not px[x, y][3] or px[x, y][:3] == R['bark'][0]: continue
            if (x + y//3) % 3 == 0: dots(c, [(x, y + 1)], R['bark'][0])
            else: dots(c, [(x, y)], R['bark'][0 if x > 9 else 1])
            if (x + y//3) % 3 == 1 and px[x, y - 1][:3] != R['bark'][0]: dots(c, [(x, y - 1)], R['bark'][3] if x < 9 else R['bark'][2])
    dots(c, [(6, 7), (10, 10), (7, 13)], R['moss'][2]); shade(c, R['leaf'], [(11, 1), (12, 1), (12, 2), (13, 2), (12, 3)]); return c
@I
def i_woodward_2(): # the Bracers: long bark bracers bound with green cord, a leaf pressed under the cord
    c = blank(16, 16); shade(c, R['bark'], poly([(3, 10), (11, 3), (14, 6), (6, 13)])); dots(c, line(5, 9, 10, 4), R['bark'][3])
    for t in (5, 8, 11): dots(c, line(t - 1, 13 - t + 2, t + 2, 13 - t + 5), R['green'][2])
    shade(c, R['leaf'], [(8, 9), (9, 9), (9, 8)]); return c
@I
def i_woodward_3(): # the Moss Boots: soft boots grown over with moss, silent on a walkway
    c = blank(16, 16); boot(c, R['leather']); px = c.load()
    for y in range(2, 15):
        for x in range(4, 16):
            if px[x, y][3] and (x*5 + y*3) % 4 == 0: px[x, y] = R['moss'][3 if (x + y) % 3 else 1] + (255,)
    dots(c, [(x, 2) for x in range(5, 11)], R['moss'][2]); return c
# The Amber Choir
@I
def i_amber_0():      # the Amber Circlet: a band of beeswaxed brass worked like comb, seen whole, three amber drops, the middle glowing
    c = blank(16, 16); shade(c, R['brass'], ring(8, 9, 4.2, 6.2)); clear(c, rect(0, 10, 15, 15) if False else []); px = c.load()
    for (x, y) in ring(8, 9, 4.2, 6.2):
        if (x + y) % 3 == 0: px[x, y] = R['wax'][3] + (255,)
    shade(c, R['amber'], oval(8, 3.6, 1.6, 1.8)); dots(c, [(7, 3)], GL['amber']); shade(c, R['amber'], oval(3.4, 7, 1.1, 1.2)); shade(c, R['amber'], oval(12.6, 7, 1.1, 1.2)); return c
@I
def i_amber_1(): # the Honeyed Vestment: a long vestment the colour of honey, a stole worked like comb, amber at the breast
    c = blank(16, 16); coat(c, R['honey']); dots(c, line(6, 3, 6, 15) + line(10, 3, 10, 15), R['brass'][1])
    for y in range(4, 15, 2): dots(c, [(6, y), (10, y)], R['wax'][3])
    shade(c, R['amber'], [(8, 5), (8, 6), (9, 5), (9, 6)]); dots(c, [(8, 5)], GL['amber']); return c
@I
def i_amber_2(): # the Amber Drop: a tear of amber with a small winged thing caught in it, on a brass chain
    c = blank(16, 16); chain(c, R['brass'], 4, 12, 1, 5); shade(c, R['amber'], poly([(8, 6), (12, 11), (10, 15), (6, 15), (4, 11)])); dots(c, [(7, 11), (9, 11), (8, 12)], R['bark'][0]); dots(c, [(6, 12), (10, 10)], R['bark'][1]); dots(c, [(6, 9)], GL['amber']); return c
@I
def i_amber_3(): # the Comb Ring: a ring of brass worked in hexagons like a comb, a bead of amber
    c = blank(16, 16); ringshape(c, R['brass'], [(8, 5), (9, 5), (8, 6), (9, 6)], R['amber']); dots(c, [(5, 9), (5, 11), (11, 9), (11, 11), (7, 14), (9, 14)], R['wax'][3]); return c
# The Skyiron Harness
@I
def i_skyiron_0(): return icon_helm('skyiron')
@I
def i_skyiron_1(): # the Fallen-Iron Plate: a breastplate of blued star-iron, pocked with glass, a ridge down its middle
    c = blank(16, 16); shade(c, R['skyiron'], poly([(3, 3), (13, 3), (13, 10), (8, 15), (3, 10)])); dots(c, line(8, 3, 8, 14), R['skyiron'][3])
    dots(c, [(5, 5), (11, 7), (6, 10), (10, 11), (4, 8)], R['glass'][3]); dots(c, [(3, 3), (13, 3)], R['steel'][3]); return c
@I
def i_skyiron_2(): # the Skyiron Gauntlets: plated fingers of blued iron, a glassy knuckle plate
    c = blank(16, 16); glove(c, R['skyiron'], rect(3, 11, 11, 15), R['skyiron'])
    for y in (5, 7, 9): dots(c, [(x, y) for x in range(5, 12)], R['skyiron'][1])
    dots(c, [(6, 6), (8, 6), (10, 6)], R['glass'][3]); return c
@I
def i_skyiron_3(): # the Glassed Greaves: greaves of star-iron whose face has run to glass in the fall
    c = blank(16, 16); boot(c, R['skyiron']); shade(c, R['glass'], poly([(6, 3), (9, 3), (9, 9), (6, 9)])); dots(c, [(7, 4), (7, 6)], GL['glass']); dots(c, [(x, 10) for x in range(5, 11)], R['skyiron'][3]); return c
# The Star-Readers' Vestments
@I
def i_starread_0(): return icon_helm('starread')
@I
def i_starread_1(): # the Bead-Hung Robe: a navy robe hung with strings of glass beads that ring when it moves
    c = blank(16, 16); coat(c, R['navy'])
    for x in (5, 7, 9, 11): dots(c, [(x, y) for y in range(6, 15, 2)], R['bead'][3]); dots(c, [(x, y) for y in range(7, 15, 2)], R['bead'][1])
    dots(c, [(6, 3), (10, 3)], GL['star']); return c
@I
def i_starread_2(): # the Star-Reader's Astrolabe: a brass astrolabe, its rete of pointers and a star-glass sighting bead
    c = blank(16, 16); shade(c, R['brass'], ring(8, 9, 4.2, 6)); dots(c, line(8, 4, 8, 14) + line(3, 9, 13, 9), R['brass'][2]); dots(c, line(5, 6, 11, 12), R['brass'][3])
    dots(c, [(8, 9)], GL['star']); shade(c, R['brass'], [(7, 1), (8, 1), (9, 1), (8, 2)]); dots(c, [(11, 6)], GL['glass']); return c
@I
def i_starread_3(): # the Glass-Bead Ring: a thin ring strung with tiny glass beads, one bigger, a falling star in it
    c = blank(16, 16); ringshape(c, R['silver']); [dots(c, [p], R['bead'][3] if i % 2 else R['glass'][2]) for i, p in enumerate([(4, 10), (5, 7), (7, 6), (9, 6), (11, 7), (12, 10)])]
    shade(c, R['glass'], oval(8, 6, 1.6, 1.6)); dots(c, [(8, 5)], GL['star']); return c
# The Shardbreakers' Irons
@I
def i_shardbreak_0(): return icon_helm('shardbreak')
@I
def i_shardbreak_1(): # the Crater Jack: a quilted leather jack stitched in diamonds, iron studs at the crossings, a shard of star-glass caught at the hem
    c = blank(16, 16); coat(c, R['crater']); px = c.load(); B = set((x, y) for x in range(16) for y in range(16) if px[x, y][3] and px[x, y][:3] != R['crater'][0])
    for (x, y) in B:
        if (x + y) % 4 == 0 or (x - y) % 4 == 0: dots(c, [(x, y)], R['crater'][1] if x < 10 else R['crater'][0])
    dots(c, [q for q in B if (q[0] + q[1]) % 4 == 0 and (q[0] - q[1]) % 4 == 0], R['iron'][3])
    shade(c, R['glass'], [(11, 13), (12, 13), (12, 14), (12, 12)]); dots(c, [(12, 12)], GL['glass']); return c
@I
def i_shardbreak_2(): # the Pry-Bar Gauntlets: a heavy work glove with an iron pry-bar strapped along its back
    c = blank(16, 16); glove(c, R['leather'], rect(3, 11, 11, 15), R['crater']); dots(c, line(3, 15, 12, 2), R['iron'][2]); dots(c, line(4, 15, 13, 2), R['iron'][0]); dots(c, [(12, 1), (13, 1)], R['iron'][3])
    dots(c, [(x, 12) for x in range(4, 11)], R['leather'][0]); return c
@I
def i_shardbreak_3(): # the Claim Boots: hobnailed boots, a claim-tag on a cord at the ankle, glass grit in the welts
    c = blank(16, 16); boot(c, R['crater']); dots(c, [(x, 15) for x in range(5, 15, 2)], R['iron'][3]); dots(c, line(10, 6, 13, 8), R['sinew'][2]); shade(c, R['brass'], [(13, 9), (14, 9), (13, 10), (14, 10)]); dots(c, [(6, 13), (11, 12)], GL['glass']); return c
# The Harpooner's Rig
@I
def i_harpoon_0(): return icon_helm('harpoon')
@I
def i_harpoon_1(): # the Harpooner's Oilskin: a long oilskin coat, its gloss streaked, a coil of line over the shoulder
    c = blank(16, 16); coat(c, R['oilskin']); dots(c, line(5, 4, 5, 14) + line(10, 5, 10, 13), R['oilskin'][3]); dots(c, ring(4, 6, 2, 3), R['rope'][2]); return c
@I
def i_harpoon_2(): # the Line Gloves: tarred gloves, the palms rope-worn pale, a turn of line round the wrist
    c = blank(16, 16); glove(c, R['tar']); dots(c, [(6, 7), (7, 8), (8, 7), (9, 8)], R['rope'][1]); dots(c, [(x, 11 + (x % 2)) for x in range(4, 11)], R['rope'][2]); dots(c, [(x, 13) for x in range(4, 11)], R['rope'][1]); return c
@I
def i_harpoon_3(): # the Whalebone-Toggle Ring: a band of carved whalebone, a toggle across it like a harpoon's barb
    c = blank(16, 16); ringshape(c, R['whalebone']); shade(c, R['whalebone'], rect(4, 5, 12, 6)); dots(c, [(3, 4), (13, 7)], R['whalebone'][1]); dots(c, [(6, 5), (9, 5)], R['tar'][1]); return c
# The Truce-Tide Silver
@I
def i_truce_0(): # the Sea-Silver Torc: an open torc of twisted sea-silver, a seal's head at each end
    c = blank(16, 16); arc = [(round(8 + 6*math.cos(a)), round(9 - 5*math.sin(a))) for a in [math.pi*(.15 + 1.7*k/18) for k in range(19)]]
    cells = []
    for p in arc: cells += [p, (p[0], p[1] + 1), (p[0] + 1, p[1])]
    shade(c, R['seasilver'], cells)
    for i, p in enumerate(arc):
        if i % 2: dots(c, [p], R['seasilver'][3])
    for (x, y) in (arc[0], arc[-1]): shade(c, R['sealgrey'], oval(x, y + 1, 1.3, 1.3)); dots(c, [(x, y + 1)], (40, 44, 50))
    return c
@I
def i_truce_1(): # the Flood Ring: a sea-silver ring, a wave running all the way round it, a pearl at the crest
    c = blank(16, 16); ringshape(c, R['seasilver']); dots(c, [(4, 9), (5, 8), (6, 9), (7, 8), (8, 9), (9, 8), (10, 9), (11, 8), (12, 9)], R['blue'][3]); shade(c, R['whalebone'], [(8, 5), (9, 5), (8, 6), (9, 6)]); return c
@I
def i_truce_2(): # the Ebb Ring: its twin, the wave drawn back, a shell at the trough
    c = blank(16, 16); ringshape(c, R['seasilver']); dots(c, [(4, 12), (5, 13), (6, 12), (7, 13), (8, 12), (9, 13), (10, 12), (11, 13), (12, 12)], R['blue'][1]); shade(c, R['horn'], [(7, 14), (8, 14), (9, 14), (8, 15)]); return c
@I
def i_truce_3(): # the Seal-Stone: a smooth sea stone carved as a sleeping seal, a silver band round it
    c = blank(16, 16); shade(c, R['sealgrey'], oval(8, 10, 6, 4)); shade(c, R['sealgrey'], oval(12, 8, 2.4, 2.2)); dots(c, [(13, 7)], (40, 44, 50)); dots(c, [(14, 9)], R['sealgrey'][0])
    dots(c, [(6, y) for y in range(7, 14)], R['seasilver'][3]); dots(c, [(5, 8), (8, 7)], R['sealgrey'][3]); return c

def floor_of(icon):
    s = icon.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a); W2, H2 = 22, 14
    out = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = out.load()
    for y in range(H2):
        for x in range(W2):
            u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58; sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
            if 0 <= sx < icon.width and 0 <= sy < icon.height:
                c = s[int(sx), int(sy)]
                if c[3] > 0: o[x, y] = c
    b = out.getbbox(); out = out.crop(b) if b else out
    return (out, out.width//2, out.height - 2)

def main():
    global NEW
    # ------------------------------------------------------------------ the tables
    D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
    const S = await import('./src/sim/setdata.js'), T = await import('./src/sim/types.js');
    const TC = {}; for (const t of T.TYPE_IDS) TC[t] = [...T.TYPES[t].home, ...T.TYPES[t].paths.map(p => T.PATH_CALLING[p])].filter((c, i, a) => a.indexOf(c) === i);
    console.log(JSON.stringify({sets: S.SETS, types: TC}));"""], cwd=repo).decode())
    G21 = ['eyrie', 'hornward', 'sledgejarl', 'lightsveil', 'lightsing', 'woodward', 'amber', 'skyiron', 'starread', 'shardbreak', 'harpoon', 'truce']
    for sid in G21:
        S = D['sets'][sid]
        for p, pc in enumerate(S['pieces']):
            if pc[0] == 'helm':
                for c in D['types'][S['type']]:
                    for b3 in ('', '_3'):
                        n = 'st_%s_hh_%s_leg%s' % (sid, c, b3); put(n, *helm(sid, False)); put(n + '_bk', *helm(sid, True)); COVER[n] = COVER[n + '_bk'] = HELM_COVER[sid]
            ic = ICONS['%s_%d' % (sid, p)](); put('ic_st_%s_%d' % (sid, p), ic, 8, 15); put('lf_st_%s_%d' % (sid, p), *floor_of(ic))
    print('drawn', len(NEW))

    if '--sheet' in sys.argv:
        od = sys.argv[sys.argv.index('--sheet') + 1]; os.makedirs(od, exist_ok=True); Z = 5
        BODY = {'hunter': 'ranger', 'mender': 'cleric', 'front': 'knight', 'caster': 'mage', 'slayer': 'berserker'}
        def hero(cls, hl, back=False):
            im = blank(W0, H0); sfx = '_bk' if back else ''
            for n in ('hk_pale_m' + sfx, 'hb_%s_leg%s' % (cls, sfx)):
                s = src(n) or src(n.replace('_bk', ''))
                if s: im.alpha_composite(s[0], (AX - s[1], AY - s[2]))
            if hl: im.alpha_composite(hl[0], (AX - hl[1], AY - hl[2]))
            return im
        rows = []
        for sid in G21:
            S = D['sets'][sid]; cls = BODY.get(S['type'], 'ranger'); r = []
            hn = 'st_%s_hh_%s_leg' % (sid, cls)
            if hn in NEW or any(k.startswith('st_%s_hh_' % sid) for k in NEW):
                hn = hn if hn in NEW else next(k for k in NEW if k.startswith('st_%s_hh_' % sid) and not k.endswith('_bk'))
                r += [hero(cls, NEW[hn]), hero(cls, NEW[hn + '_bk'], True)]
            else: r += [hero(cls, None), hero(cls, None, True)]
            for p in range(len(S['pieces'])): r.append(NEW['ic_st_%s_%d' % (sid, p)][0])
            for p in range(len(S['pieces'])): r.append(NEW['lf_st_%s_%d' % (sid, p)][0])
            rows.append((S['name'], r))
        pad = 6; Wt = max(sum(i.width*Z + pad for i in r) for _, r in rows) + pad; Ht = sum(max(i.height*Z for i in r) + pad + 14 for _, r in rows) + pad
        from PIL import ImageDraw
        sh = Image.new('RGBA', (Wt, Ht), (58, 62, 54, 255)); d = ImageDraw.Draw(sh); y = pad
        for nm, r in rows:
            d.text((pad, y), nm, fill=(235, 230, 210, 255)); y += 14; x = pad; hh = max(i.height*Z for i in r)
            for i in r: sh.alpha_composite(i.resize((i.width*Z, i.height*Z), Image.NEAREST), (x, y + hh - i.height*Z)); x += i.width*Z + pad
            y += hh + pad
        sh.save(os.path.join(od, 'g21-sets.png')); print('sheet', sh.size)
    if '--lay' in sys.argv:
        from lay368 import pack
        place, size = pack(repo, {n: im for n, (im, ax, ay) in NEW.items()}, lambda n, w, h: (NEW[n][1], NEW[n][2]), page=2); print('laid', len(place), size)
        mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); t = open(mp).read()
        hm = re.search(r'export const HERO_ART = (\{.*?\});', t, re.S); HA = json.loads(hm.group(1)); HA['cover'].update(COVER)
        t = t[:hm.start(1)] + json.dumps(HA) + t[hm.end(1):]; open(mp, 'w').write(t); print('covers', len(COVER))

if __name__ == '__main__': main()
