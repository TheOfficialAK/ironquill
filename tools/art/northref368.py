# The north's seven families taken from the user's own sheets (M6.10a redo; the main session, 30 Nov: the first
# hand-built pass "read as blocks"; "match each reference's silhouette first"). Each creature on a sheet
# (docs/art/north/*.png, pixel art on a magenta key) is cut off its key and brought down to the game's scale:
#   - every target pixel takes the block of the sheet under it: empty when under 45% of it is the creature, else the
#     block's median colour (so the sheet's own anti-aliasing never smears the shapes);
#   - the colours are brought to a small palette (median cut, 14 to 18 a creature) and then each to its nearest ramp
#     step, so the shading stays banded (4 to 5 tones a material, lit from the upper left as the sheets are);
#   - a selective coloured outline: each edge pixel darkened to a deep shade of itself, lighter on the top edge; never
#     pure black; emissive pixels (eyes, cores, glows: bright and saturated) kept and never outlined;
#   - a back ('_bk'): the figure mirrored, its emissives and face put out (the face filled from the head's own shades),
#     a darker tone laid down its middle where the back of a coat or carapace would be, on the same canvas and anchor.
# Usage: python3 tools/art/northref368.py <outdir>      (writes the sprites as PNGs and sheet.png beside the references)
import sys, os, math
from PIL import Image
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from northback368 import build as backview, RECIPES

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(ROOT, 'docs', 'art', 'north')
# each sheet's creatures, left to right: [name, height in game pixels, kind] (kind: q quad, c crawler, s swarm, b biped, g great)
CAN = {'p': (26, 36, 12, 34, 31), 'b': (46, 40, 22, 37, 35), 'q': (48, 34, 23, 31, 27), 'c': (48, 30, 23, 27, 22)}      # the canvases: w, h, anchor x, y, the figure's height (a person stands 30)
SHEETS = {
  '01b_shardborn': [('mq_shard_hound', 'q'), ('mc_shard_moth', 'c'), ('mb_shard_plate', 'b'), ('mg_shard_heart', (78, 86))],
  '02_stormwings': [('mb_storm_hag', 'b'), ('mb_storm_hag2', 'b'), ('mg_storm_mother', (90, 80))],
  '03_weald_beetles': [('mc_beetle_stag', 'c'), ('mc_beetle_borer', 'c'), ('mc_beetle_fire', 'c'), ('mgc_beetle_elderstag', (96, 78))],
  '04_moonborn': [('mb_moon_kin', 'b'), ('mb_moon_were', 'b'), ('mgq_moon_greymother', (92, 84)), ('mq_moon_wolf', 'q', 2)],
  '05_gaunt': [('mb_gaunt_body', 'b'), ('mb_gaunt_body2', 'b'), ('mg_gaunt_jarl', (78, 84))],
  '06_finfolk': [('mb_fin_body', 'b'), ('mb_fin_body2', 'b'), ('mg_fin_wife', (84, 86))],
  # the north's four elder beasts (R8, N-ELD): side-on on the beasts' gaits, at the older elder beasts' size (about 140 x 98)
  '08_elder_beasts': [('mgq_wb_hornfather', (136, 100)), ('mgq_wb_oldtusk', (150, 104)), ('mgq_wb_thunderelk', (132, 112)), ('mgc_wb_skerry', (124, 112))],
  '07b_aurora_host': [('mb_aurora_body', 'b'), ('mb_aurora_body2', 'b'), ('mg_aurora_crown', (90, 82))]}

def keyed(a):
    """the creature's mask: far from the magenta key in colour and hue"""
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    mag = (r > 150) & (b > 150) & (g < 110) & (abs(r - b) < 90)
    return ~mag

def blobs(mask, minpx=400):
    """connected parts of the mask (4-way), as bounding boxes with their pixel counts"""
    H, W = mask.shape; seen = np.zeros_like(mask, bool); out = []
    for y in range(0, H, 2):
        for x in range(0, W, 2):
            if not mask[y, x] or seen[y, x]: continue
            st = [(y, x)]; seen[y, x] = True; n = 0; x0 = x1 = x; y0 = y1 = y
            while st:
                cy, cx = st.pop(); n += 1; x0 = min(x0, cx); x1 = max(x1, cx); y0 = min(y0, cy); y1 = max(y1, cy)
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; st.append((ny, nx))
            out.append([x0, y0, x1, y1, n])
    return [b for b in out if b[4] >= minpx]

def groups(bl, gap=40):
    """the parts that belong to one creature: the big ones, and the small ones (a shard, a wing's tip) near them"""
    big = sorted([b for b in bl if b[4] >= 6000], key=lambda b: b[0]); G = [list(b[:4]) for b in big]
    for b in bl:
        if b[4] >= 6000: continue
        cx, cy = (b[0] + b[2])/2, (b[1] + b[3])/2
        best = min(range(len(G)), key=lambda i: max(0, G[i][0] - cx, cx - G[i][2]) + max(0, G[i][1] - cy, cy - G[i][3])) if G else None
        if best is None: continue
        g = G[best]
        if max(0, g[0] - cx, cx - g[2]) + max(0, g[1] - cy, cy - g[3]) < gap: g[0] = min(g[0], b[0]); g[1] = min(g[1], b[1]); g[2] = max(g[2], b[2]); g[3] = max(g[3], b[3])
    # merge groups that overlap (a master's floating parts)
    G.sort(key=lambda g: g[0]); out = []
    for g in G:
        ov = out and max(0, min(g[2], out[-1][2]) - max(g[0], out[-1][0]))*max(0, min(g[3], out[-1][3]) - max(g[1], out[-1][1]))
        small = out and min((g[2] - g[0])*(g[3] - g[1]), (out[-1][2] - out[-1][0])*(out[-1][3] - out[-1][1]))
        if out and ov > .5*small: o = out[-1]; o[0] = min(o[0], g[0]); o[1] = min(o[1], g[1]); o[2] = max(o[2], g[2]); o[3] = max(o[3], g[3])
        else: out.append(g)
    return out

def down(a, mask, box, H):
    """the creature in box brought to H game pixels tall: each pixel its block's median colour, or empty"""
    x0, y0, x1, y1 = box; bh = y1 - y0 + 1; bw = x1 - x0 + 1; k = bh/H; W = max(1, int(round(bw/k)))
    px = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            sy0, sy1 = int(y0 + j*k), int(y0 + (j + 1)*k); sx0, sx1 = int(x0 + i*k), int(x0 + (i + 1)*k)
            m = mask[sy0:max(sy1, sy0 + 1), sx0:max(sx1, sx0 + 1)]
            if m.mean() < .45: continue
            c = a[sy0:max(sy1, sy0 + 1), sx0:max(sx1, sx0 + 1)][m]
            # the block's own colour: the median of its middle, so an edge's anti-aliasing never wins
            px[j, i, :3] = np.median(c, axis=0).astype(np.uint8); px[j, i, 3] = 255
    return px

def lum(c): return .3*c[0] + .59*c[1] + .11*c[2]
def sat(c): mx, mn = max(c), min(c); return 0 if mx == 0 else (mx - mn)/mx
def emissive(c): return lum(c) > 175 and sat(c) > .35 or lum(c) > 225

def quant(px, n=16):
    """the colours brought to n by median cut over the creature's own pixels; never pure black"""
    op = px[..., 3] > 0; cols = px[op][:, :3]
    if not len(cols): return px
    im = Image.fromarray(cols.reshape(1, -1, 3), 'RGB').quantize(colors=n, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = im.getpalette()[:n*3]; idx = np.array(im).reshape(-1)
    newc = np.array([pal[3*i:3*i + 3] for i in idx], np.uint8)
    newc = np.maximum(newc, np.array([18, 14, 26], np.uint8))      # never pure black: the deepest a cool near-black
    out = px.copy(); out[op, :3] = newc; return out

def outline(px):
    """a selective coloured outline: each edge pixel a deep shade of itself (lighter on top); emissives left lit"""
    H, W = px.shape[:2]; out = px.copy(); op = px[..., 3] > 0
    for y in range(H):
        for x in range(W):
            if not op[y, x]: continue
            c = tuple(int(v) for v in px[y, x, :3])
            if emissive(c): continue
            up = y == 0 or not op[y - 1, x]; dn = y == H - 1 or not op[y + 1, x]; lf = x == 0 or not op[y, x - 1]; rt = x == W - 1 or not op[y, x + 1]
            if not (up or dn or lf or rt): continue
            k = .62 if up and not dn else .42 if dn else .5
            out[y, x, :3] = [max(16, int(c[0]*k)), max(12, int(c[1]*k)), max(22, int(c[2]*k + 8))]
    return out

def despeckle(px):
    """a lone pixel with no opaque neighbour gone; a one-pixel hole filled from its neighbours"""
    H, W = px.shape[:2]; out = px.copy(); op = px[..., 3] > 0
    for y in range(H):
        for x in range(W):
            nb = [(y + dy, x + dx) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= y + dy < H and 0 <= x + dx < W]
            n = sum(op[q] for q in nb)
            if op[y, x] and n == 0: out[y, x, 3] = 0
            if not op[y, x] and n == 4: out[y, x] = px[nb[0]]; out[y, x, 3] = 255
    return out

def back(px):
    """the figure from behind: mirrored, its lights put out, a darker spine down its middle, its face filled"""
    b = px[:, ::-1].copy(); H, W = b.shape[:2]; op = b[..., 3] > 0
    for y in range(H):
        for x in range(W):
            if not op[y, x]: continue
            c = tuple(int(v) for v in b[y, x, :3])
            if emissive(c):      # an eye or a core: put out, the shade of what is round it
                nb = [tuple(int(v) for v in b[y + dy, x + dx, :3]) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= y + dy < H and 0 <= x + dx < W and b[y + dy, x + dx, 3] and not emissive(tuple(int(v) for v in b[y + dy, x + dx, :3]))]
                d = min(nb, key=lum) if nb else (60, 52, 72); b[y, x, :3] = d
    # a coat's back down the middle: the near half's tones a step darker over the body's upper two thirds
    cols = [x for x in range(W) if op[:, x].any()]
    if cols:
        cx = (cols[0] + cols[-1])/2; half = (cols[-1] - cols[0])/5
        for y in range(int(H*.12), int(H*.78)):
            for x in range(int(cx - half), int(cx + half) + 1):
                if 0 <= x < W and b[y, x, 3]: b[y, x, :3] = (b[y, x, :3]*.78).astype(np.uint8)
    return b

def own(mask, box):
    """only the creature's own parts in its box: its body (the largest part) and the parts round it big enough to be its
    own (a master's floating shards), never a neighbour's spear-tip or a speck at the box's edge"""
    x0, y0, x1, y1 = box; sub = mask[y0:y1 + 1, x0:x1 + 1]; H, W = sub.shape; lab = np.zeros(sub.shape, np.int32); comps = []
    for y in range(H):
        for x in range(W):
            if not sub[y, x] or lab[y, x]: continue
            n = len(comps) + 1; st = [(y, x)]; lab[y, x] = n; px = []
            while st:
                cy, cx = st.pop(); px.append((cy, cx))
                for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < H and 0 <= nx < W and sub[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; st.append((ny, nx))
            comps.append(px)
    if not comps: return mask
    big = max(len(c) for c in comps); keep = np.zeros_like(sub)
    for c in comps:
        cx = sum(p[1] for p in c)/len(c)
        if len(c) == big or (len(c) >= .004*big and W*.07 < cx < W*.93): 
            for (yy, xx) in c: keep[yy, xx] = True
    out = mask.copy(); out[y0:y1 + 1, x0:x1 + 1] = keep; return out

def fitted(a, mask, box, kind):
    mask = own(mask, box)
    """the creature on its canvas: as large as fits it, its feet on the anchor's row, centred on its x"""
    if isinstance(kind, tuple): W, H = kind; ax, ay = W//2, H - 2; want = H
    else: W, H, ax, ay, want = CAN[kind]
    bw, bh = box[2] - box[0] + 1, box[3] - box[1] + 1; th = min(ay + 1, want if not isinstance(kind, tuple) else ay + 1, int((W - 1)*bh/bw))
    px = down(a, mask, box, th); px = despeckle(quant(px, 18 if isinstance(kind, tuple) else 15)); px = outline(px)
    out = np.zeros((H, W, 4), np.uint8); h, w = px.shape[:2]; x0 = max(0, ax - w//2); y0 = ay + 1 - h
    out[y0:y0 + h, x0:x0 + min(w, W - x0)] = px[:, :min(w, W - x0)]; return out

def take(sheet, specs):
    a = np.array(Image.open(os.path.join(REF, sheet + '.png')).convert('RGB')); mask = keyed(a)
    G = groups(blobs(mask)); out = []
    for spec in specs:
        name, kind = spec[0], spec[1]; i = spec[2] if len(spec) > 2 else specs.index(spec)
        if sheet == '08_elder_beasts' and i + 1 < len(G): G[i] = [G[i][0], G[i][1], min(G[i][2], G[i + 1][0] - 1), G[i][3]]      # (each elder beast to its own column: the next one's wave reaches back under the elk)
        box = G[i] if sheet == '08_elder_beasts' or not (isinstance(kind, tuple) or len(spec) > 2) else [min(g[0] for g in G[i:]), min(g[1] for g in G[i:]), max(g[2] for g in G[i:]), max(g[3] for g in G[i:])]      # a master: its floating parts with it
        out.append((name, kind, fitted(a, mask, box, kind), box))
    return out, G

if __name__ == '__main__':
    od = sys.argv[1] if len(sys.argv) > 1 else '/tmp/northref'; os.makedirs(od, exist_ok=True)
    rows = []
    for sheet, specs in SHEETS.items():
        got, G = take(sheet, specs)
        print(sheet, 'groups', len(G))
        for name, kind, px, box in got:
            Image.fromarray(px, 'RGBA').save(os.path.join(od, name + '.png'))
            if name in RECIPES: Image.fromarray(outline(backview(px, RECIPES[name])), 'RGBA').save(os.path.join(od, name + '_bk.png'))
        rows.append((sheet, got))
    # the sheet: each reference, and beside it each creature at zoom 1 and zoom 2 (with its back), a townsperson for scale
    import json, re
    meta = json.loads(re.match(r'export const META = (\{.*?\});\n', open(os.path.join(ROOT, 'src/gfx/atlas-meta.js')).read(), re.S).group(1))
    atlas = Image.open(os.path.join(ROOT, 'assets/atlas.png')).convert('RGBA'); pn = next(n for n in sorted(meta) if n.startswith('tf_'))
    gx, gy, gw, gh = meta[pn][:4]; person = atlas.crop((gx, gy, gx + gw, gy + gh))
    W = 2000; rh = 250; img = Image.new('RGBA', (W, rh*len(rows)), (58, 54, 64, 255))
    for i, (sheet, got) in enumerate(rows):
        ref = Image.open(os.path.join(REF, sheet + '.png')).convert('RGBA'); ref = ref.resize((660, 220)); img.paste(ref, (0, i*rh + 15))
        x = 680; base = i*rh + 235
        img.alpha_composite(person, (x, base - 2*gh - 4 - person.height)); img.alpha_composite(person.resize((gw*2, gh*2), Image.NEAREST), (x, base - gh*2)); x += gw*2 + 14
        for name, kind, px, box in got:
            sp = Image.fromarray(px, 'RGBA'); big = sp.resize((sp.width*2, sp.height*2), Image.NEAREST)
            img.alpha_composite(sp, (x, base - big.height - 6 - sp.height)); img.alpha_composite(big, (x, base - big.height)); x += big.width + 4
            if name in RECIPES:
                bk = Image.fromarray(outline(backview(px, RECIPES[name])), 'RGBA'); img.alpha_composite(bk.resize((bk.width*2, bk.height*2), Image.NEAREST), (x, base - big.height)); x += big.width + 4
            x += 14
    img.save(os.path.join(od, 'sheet.png')); print('sheet', img.size)
