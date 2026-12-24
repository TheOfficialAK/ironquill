# Armour that reads as armour (the user, 12 Dec, on Brann: "heavy armour looks cheap and flat. you should be able to see
# that it's cool armour even that helmet"). Every worn gear layer (hb_ bodies, hh_ headgear, ha_ band pieces, hgl_ gloves,
# hbt_ boots, and the sets' st_..._h*_ layers, front and back) is given form in place, the same size at the same spot in
# the atlas, so nothing else moves and nothing costs more to draw (the rig bakes a hero's layers into one cached frame):
#   - metal (plate, scale, mail, gilt) is shaded as rounded steel lit from the upper left: each row of a piece runs from a
#     reflected rim through a bright band and a one-pixel glint to a deep shade, each plate's top lip catches the light and
#     its lower edge falls into shadow, so lames, couters and pauldrons read as overlapping plates, not one flat block;
#   - leather and cloth get the same light, softer and with no glint, so light and medium armour sit beside the plate;
#   - rarity in the trim: the lit lips of rare plate are cold silver, epic and legendary gilt, ancient an ember gold, and
#     legendary and ancient plate's seams glow faintly in the same colour;
#   - the knight's and paladin's helms are drawn again (tools/art/armourhelms405.py, exec'd from here) with a domed skull,
#     a visor or face-plate with its slit and breaths, rivets, a gilt rim by rarity and, at band 3, a crest or plume.
# Run once on a committed atlas (a second run would light twice; the helms are drawn fresh each run):
#   python3 tools/art/armour405.py <repo> [--to <dir>]      (--to writes the atlases and meta to <dir> instead, for a look)
import json, os, re, sys, colorsys
import numpy as np
from PIL import Image
repo = os.path.abspath(sys.argv[1]); to = sys.argv[sys.argv.index('--to') + 1] if '--to' in sys.argv else None
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read()
m = re.search(r'export const META = (\{.*?\});\n', text, re.S); META = json.loads(m.group(1))
PAGES = [Image.open(os.path.join(repo, 'assets', f)).convert('RGBA') for f in ('atlas.png', 'atlas2.png')]
GEAR = re.compile(r'^(st_[a-z0-9]+_)?(hb|hh|ha|hgl|hbt)_')
HEAVY = re.compile(r'(^|_)(knight|paladin|plate|scale|mail|brig|lamellar|u_gauntlets|u_treads|raid)(_|$)')
RAR = re.compile(r'_(unc|rar|epi|leg|anc)(_|$)')
WARM, COOL = np.array([255, 247, 228.]), np.array([26, 22, 46.])
TRIM = {'rar': (206, 226, 255), 'epi': (240, 200, 104), 'leg': (255, 214, 96), 'anc': (255, 150, 72)}
GLOW = {'leg': (255, 200, 90), 'anc': (255, 110, 60)}

def lum(c): return c[..., 0]*.3 + c[..., 1]*.59 + c[..., 2]*.11

def ramp(base, k):
    b = np.array(base, float)
    return [b + (COOL - b)*.62*k, b + (COOL - b)*.34*k, b, b + (WARM - b)*.32*k, b + (WARM - b)*.66*k]

def form(im, heavy, rar):
    """give one layer its light; returns a new image of the same size"""
    a = np.array(im).astype(float); rgb, al = a[..., :3], a[..., 3]
    H, W = al.shape; op = al > 100; L = lum(rgb)
    mx, mn = rgb.max(-1), rgb.min(-1); sat = np.where(mx > 0, (mx - mn)/np.maximum(mx, 1), 0)
    hue = np.zeros_like(L)
    for y, x in zip(*np.nonzero(op)): hue[y, x] = colorsys.rgb_to_hsv(*(rgb[y, x]/255))[0]*360
    ink = op & (L < 40)
    gold = op & (hue > 30) & (hue < 60) & (sat > .4) & (L > 110)
    metal = op & ~ink & (((sat < .32) & (L > 55)) | gold)
    if not heavy: metal &= (sat < .16) & (L > 90)                  # on light armour only the bright fittings (buckles, studs, rings) shine
    soft = op & ~ink & ~metal
    out = rgb.copy()
    # pieces: four-connected runs of one material whose colours stay close (a seam or a change of colour ends a piece)
    lab = -np.ones((H, W), int); pieces = []
    for y0 in range(H):
        for x0 in range(W):
            if lab[y0, x0] >= 0 or not (metal[y0, x0] or soft[y0, x0]): continue
            mat = metal[y0, x0]; same = metal if mat else soft
            st = [(y0, x0)]; lab[y0, x0] = len(pieces); pts = []
            while st:
                y, x = st.pop(); pts.append((y, x))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < H and 0 <= xx < W and lab[yy, xx] < 0 and same[yy, xx] and abs(L[yy, xx] - L[y, x]) < (34 if mat else 30) \
                            and (gold[yy, xx] == gold[y, x]):
                        lab[yy, xx] = len(pieces); st.append((yy, xx))
            pieces.append((mat, pts))
    LX, LY, LZ = -.62, -.58, .53
    for i, (mat, pts) in enumerate(pieces):
        P = set(pts)
        if len(pts) < 3:
            continue
        base = np.median(np.array([rgb[y, x] for y, x in pts]), 0)
        R = ramp(base, 1.0 if mat else .55)
        # height: steps in from the piece's edge (an edge pixel 1, the next 2, at most 3)
        hgt = {}; fr = [p for p in pts if any((p[0] + d[0], p[1] + d[1]) not in P for d in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for p in fr: hgt[p] = 1
        cur = fr; lv = 1
        while cur and lv < 3:
            lv += 1; nx = []
            for (y, x) in cur:
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    q = (y + dy, x + dx)
                    if q in P and q not in hgt: hgt[q] = lv; nx.append(q)
            cur = nx
        for p in pts: hgt.setdefault(p, 3)
        hv = lambda q: hgt.get(q, 0)
        best, bi = -9, None
        for (y, x) in pts:
            gx = (hv((y, x + 1)) - hv((y, x - 1)))*.5; gy = (hv((y + 1, x)) - hv((y - 1, x)))*.5
            nz = 1.0; ln = (gx*gx + gy*gy + nz*nz)**.5
            # the normal leans away from the uphill direction
            s = (-gx*LX - gy*LY + nz*LZ)/ln
            s += ((x - np.mean([q[1] for q in pts]))*-.04 + (y - np.mean([q[0] for q in pts]))*-.03)      # the whole piece lit from the upper left
            t = 2 + (s - .53)*(3.2 if mat else 2.4)
            k = int(round(max(0, min(3, t))))
            out[y, x] = R[k]
            if s > best: best, bi = s, (y, x)
        if mat and len(pts) >= 6 and bi:
            out[bi] = R[4]                                          # the glint
        if heavy and mat and rar in TRIM and len(pts) >= 5:          # rarity in the trim: the piece's lower edge
            tc = np.array(TRIM[rar], float)
            for (y, x) in pts:
                if (y + 1, x) not in P and (y - 1, x) in P and hgt[(y, x)] == 1:
                    out[y, x] = out[y, x]*.3 + tc*.7*(.8 if x > np.mean([q[1] for q in pts]) else 1.05)
    if heavy and rar in GLOW:                                       # a faint glow in the seams of legendary and ancient plate
        gc = np.array(GLOW[rar], float)
        nb = np.zeros_like(op)
        nb[1:] |= metal[:-1]; nb[:-1] |= metal[1:]
        gm = ink & nb & ~(np.pad(~op, 1, constant_values=True)[1:-1, 2:] | np.pad(~op, 1, constant_values=True)[1:-1, :-2] |
                          np.pad(~op, 1, constant_values=True)[2:, 1:-1] | np.pad(~op, 1, constant_values=True)[:-2, 1:-1])
        out = np.where(gm[..., None], out*.55 + gc*.45, out)
    res = np.dstack([np.clip(out, 0, 255), al]).round().astype(np.uint8)
    return Image.fromarray(res, 'RGBA')

def rarity(n):
    r = RAR.search(n); return r.group(1) if r else ('leg' if '_u_' in n else 'epi' if '_n_' in n or n.startswith('st_') else 'unc')

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heavy405.py')).read())
SOFT = '--soft' in sys.argv
done = 0
if SOFT:
    for n in [n for n in META if GEAR.match(n) and not HEAVY.search(n)]:
        v = META[n]; pg = PAGES[1 if len(v) > 6 and v[6] == 1 else 0]; x, y, w, h = v[:4]
        if w < 2 or h < 2: continue
        pg.paste(form(pg.crop((x, y, x + w, y + h)), False, rarity(n)), (x, y)); done += 1
# the heavy armour drawn again: laid where the old piece lay when it fits its window there, else in page 2's free room
P2 = PAGES[1]; add = []
# what floats or stands on the helm goes up with the taller crown (the Sunwarden's halo, the Ironwall's crest): its foot in rows above the feet
for n, foot in (('pf_sunwarden_top', 36), ('pf_ironwall_top', 36)):
    for m2 in (n, n + '_bk'): META[m2][5] = foot
for n, im in HEAVY405.items():
    if n not in META or n.startswith('ho_'): continue      # the shields as they lie (some were touched up since)
    bb = im.getbbox()
    if not bb: continue
    v = META[n]; pg = PAGES[1 if len(v) > 6 and v[6] == 1 else 0]; x, y, w, h, ax, ay = v[:6]
    wx, wy = 13 - ax, 34 - ay
    if bb[0] >= wx and bb[1] >= wy and bb[2] <= wx + w and bb[3] <= wy + h:
        pg.paste(im.crop((wx, wy, wx + w, wy + h)), (x, y)); done += 1
    else: add.append((n, im.crop(bb), 13 - bb[0], 34 - bb[1]))
if add:
    # into the windows the old pieces leave free first (and any other bare spot of page 2), a pixel of air round each, every name its own
    a2 = np.array(P2); moved = {n for n, *_ in add}; full = np.zeros((P2.height + 400, P2.width), bool); full[:P2.height] = a2[..., 3] > 0
    on2 = [(n, v) for n, v in META.items() if len(v) > 6 and v[6] == 1]
    for n, v in on2:
        if n in moved: full[v[1]:v[1] + v[3], v[0]:v[0] + v[2]] = False; a2[v[1]:v[1] + v[3], v[0]:v[0] + v[2]] = 0
    old = np.array(P2)
    for n, v in on2:
        if n not in moved: b = np.s_[v[1]:v[1] + v[3], v[0]:v[0] + v[2]]; full[b] = True; a2[b] = old[b]
    at = {}      # at: where the search for a size left off (room only ever fills up, so nothing free is behind it)
    out2 = np.zeros((full.shape[0], P2.width, 4), np.uint8); out2[:P2.height] = a2; full = np.pad(full, 1)
    for n, im, ax, ay in sorted(add, key=lambda t: (-t[1].height, -t[1].width, t[0])):
        W, H = im.width + 2, im.height + 2; y0 = at.get(im.size, 0)
        while True:
            I = np.pad(full[y0:y0 + H + 63].astype(np.int32).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
            free = (I[H:, W:] - I[:-H, W:] - I[H:, :-W] + I[:-H, :-W]) == 0
            if free.any(): break
            y0 += 64
        y, x = np.unravel_index(np.argmax(free), free.shape); y += y0; at[im.size] = y0
        full[y + 1:y + H - 1, x + 1:x + W - 1] = True; out2[y:y + im.height, x:x + im.width] = np.array(im)
        META[n] = [int(x), int(y), im.width, im.height, ax, ay, 1]
    foot = max(P2.height, max(v[1] + v[3] for v in META.values() if len(v) > 6 and v[6] == 1))
    PAGES[1] = Image.fromarray(out2[:foot], 'RGBA')
    text = text[:m.start(1)] + json.dumps(META) + text[m.end(1):]
print('placed', done, 'in place,', len(add), 'moved, page 2', PAGES[1].size)
dst = to or repo
if to: os.makedirs(os.path.join(to, 'assets'), exist_ok=True); os.makedirs(os.path.join(to, 'src', 'gfx'), exist_ok=True)
PAGES[0].save(os.path.join(dst, 'assets', 'atlas.png')); PAGES[1].save(os.path.join(dst, 'assets', 'atlas2.png'))
open(os.path.join(dst, 'src', 'gfx', 'atlas-meta.js'), 'w').write(text)
