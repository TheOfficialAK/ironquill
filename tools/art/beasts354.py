# More great beasts (the design signed off 2 Dec, docs/designs/beasts-more.html, 1A): the four new lesser beasts cut from the
# user's pair sheets (docs/art/beasts/wb_drake_bruin.png: the drake left, the bruin right; wb_ironshell_loom.png: the
# Ironshell left, Mother Loom right) on the sheet's own pixel grid (tools/art/grid7b.py, as tools/art/r10tower.py), brought
# to each beast's height, turned to face right as the other beasts do, and their backs derived as the north's elder beasts'
# are (northref368.back: mirrored, eyes put out, the spine a step darker).
#   python3 tools/art/beasts354.py <outdir>      (writes <name>.png, <name>_bk.png and anchors.json)
#   python3 tools/art/beasts354.py <outdir> --lay   (also lays them on atlas page 2 below everything, src/gfx/atlas-meta.js)
import sys, os, json, re
from PIL import Image
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grid7b as G, northref368 as N, r10tower as T

# name, sheet, which figure (0 left, 1 right), its height, flip to face right, how it is read: 'grid' on the sheet's own pixel
# grid, or 'box' (the drake and bruin's sheet keeps no clean grid: read on it they came out speckled, so they are taken by a
# box average from the keyed sheet, the magenta rim stripped first, and quantised to their own colours)
JOBS = [('mgq_wb_drake', 'wb_drake_bruin', 0, 70, True, 'box'), ('mgq_wb_bruin', 'wb_drake_bruin', 1, 80, False, 'box'),
        ('mgq_wb_ironshell', 'wb_ironshell_loom', 0, 64, True, 'grid'), ('mgc_wb_loom', 'wb_ironshell_loom', 1, 66, True, 'grid')]

def fringe(px, passes=6):
    """the sheet's magenta left on an edge cleared ring by ring, as cut7b's DEFRINGE (min(r, b) - g > 50), then the
    outline laid again round what is left"""
    px = px.copy()
    for _ in range(passes):
        op = px[..., 3] > 0; c = px[..., :3].astype(int); pad = np.pad(op, 1)
        edge = op & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
        hit = edge & (np.minimum(c[..., 0], c[..., 2]) - c[..., 1] > 50)
        if not hit.any(): break
        px[hit, 3] = 0
    c = px[..., :3].astype(int); H, W = c.shape[:2]      # (any left inside, between the legs: the colour of a clean neighbour)
    for y, x in zip(*np.nonzero((px[..., 3] > 0) & (np.minimum(c[..., 0], c[..., 2]) - c[..., 1] > 50))):
        nb = [px[y + dy, x + dx, :3] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)) if 0 <= y + dy < H and 0 <= x + dx < W and px[y + dy, x + dx, 3] and min(int(px[y + dy, x + dx, 0]), int(px[y + dy, x + dx, 2])) - int(px[y + dy, x + dx, 1]) <= 50]
        if nb: px[y, x, :3] = min(nb, key=lambda q: int(q.sum()))
        else: px[y, x, 3] = 0
    return G.outline(px)

def sheetPal(a, g, n=40):
    """the figure's own colours on the sheet, quantised, magenta and its fringe left out"""
    x0, y0, x1, y1 = g; c = a[y0:y1 + 1, x0:x1 + 1].reshape(-1, 3).astype(int)
    c = c[~((np.minimum(c[:, 0], c[:, 2]) - c[:, 1] > 50))]
    q = Image.fromarray(c.astype(np.uint8)[None, :, :]).quantize(n, method=Image.MEDIANCUT)
    return np.array(q.getpalette()[:n*3]).reshape(-1, 3).astype(float)

def toPal(px, pal):
    """every opaque pixel to the nearest of the sheet's own colours (the drake keeps its olive body and warm brown wings)"""
    out = px.copy(); op = out[..., 3] > 0; c = out[op][:, :3].astype(float)
    out[op, :3] = pal[((c[:, None, :] - pal[None, :, :])**2).sum(2).argmin(1)].astype(np.uint8); return out

def boxed(a, g, H):
    x0, y0, x1, y1 = g; sub = a[y0:y1 + 1, x0:x1 + 1]; mk = N.keyed(a)[y0:y1 + 1, x0:x1 + 1] > 0
    c = sub.astype(int); mag = (np.minimum(c[..., 0], c[..., 2]) - c[..., 1] > 50) | ((c[..., 0] - c[..., 1] > 40) & (c[..., 2] - c[..., 1] > 40) & (np.abs(c[..., 0] - c[..., 2]) < 110))
    al = (mk & ~mag).astype(np.uint8)*255
    nat = G.crop(np.dstack([sub, al])); k = nat.shape[0]/H; W = round(nat.shape[1]/k)
    pm = nat.astype(float); pm[..., :3] *= pm[..., 3:4]/255
    sm = np.array(Image.fromarray(pm.astype(np.uint8), 'RGBA').resize((W, H), Image.BOX)).astype(float); a2 = sm[..., 3]
    col = np.where(a2[..., None] > 0, sm[..., :3]*255/np.maximum(a2[..., None], 1), 0).clip(0, 255).astype(np.uint8)
    out = np.zeros((H, W, 4), np.uint8); out[..., :3] = col; out[..., 3] = (a2 > 128)*255
    return G.outline(toPal(out, sheetPal(a, g)))

def cut():
    out = []; sheets = {}
    for name, sh, idx, H, flip, how in JOBS:
        if sh not in sheets:
            a = np.array(Image.open(os.path.join(G.ROOT, 'docs', 'art', 'beasts', sh + '.png')).convert('RGB')); F = G.figures(a, 2); sheets[sh] = (a, F, G.sheet_pitch(a, F))
        a, F, P = sheets[sh]; g = F[idx]
        if how == 'box': sp = G.crop(G.drop_loose(T.despeckle(boxed(a, g, H), 2), .05))
        else: nat, _ = G.sample(a, g, P); nat = G.crop(G.drop_loose(T.defringe(G.merge(nat)))); sp = G.crop(G.drop_loose(T.despeckle(T.snap(nat, H), 2), .05))
        sp = G.crop(fringe(sp))
        if flip: sp = sp[:, ::-1].copy()
        fr = T.onCanvas(sp); bk = N.back(fr)      # (its back: walking up the screen)
        an = (fr.shape[1]//2, fr.shape[0] - 2)
        out.append((name, fr, an)); out.append((name + '_bk', bk, an))
    return out

# the prizes' icons, 16 x 16 like the other beasts' (view/gearart.js itemIcon, 'ic_wb_<kind>'), each its own make in the
# beast's own colours, lit from the upper left: the drake-scale boots, Bruin's Grip, the Ironshell Cuirass, the Loom's Eye
def icons():
    def S(): return np.zeros((16, 16, 4), np.uint8)
    def px(a, x, y, c):
        if 0 <= x < 16 and 0 <= y < 16: a[y, x, :3] = c; a[y, x, 3] = 255
    def rect(a, x0, y0, x1, y1, ramp):      # a solid lit from the upper left: lit edge, body, shade, dark rim
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                c = ramp[1]
                if x == x0 or y == y0: c = ramp[0]
                if x == x1 or y == y1: c = ramp[2]
                px(a, x, y, c)
    def rim(a, dark):
        op = a[..., 3] > 0; out = a.copy()
        for y in range(16):
            for x in range(16):
                if op[y, x]: continue
                if any(0 <= y + dy < 16 and 0 <= x + dx < 16 and op[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))): out[y, x, :3] = dark; out[y, x, 3] = 255
        return out
    SC = [(170, 182, 128), (120, 132, 90), (78, 88, 62)]; ASH = (96, 92, 90); BR = [(176, 124, 78), (130, 86, 52), (88, 58, 36)]; CL = [(250, 244, 226), (210, 200, 176)]
    SH = [(150, 150, 98), (104, 108, 70), (66, 70, 48)]; WEED = (140, 170, 60); IR = [(214, 218, 228), (150, 158, 176), (98, 104, 124)]; GO = [(250, 222, 130), (204, 160, 74), (140, 104, 46)]
    out = {}
    a = S()      # drake-scale boots: two boots, scales in rows, ash in the seams
    for bx in (1, 8):
        rect(a, bx + 1, 2, bx + 4, 10, SC); rect(a, bx + 1, 10, bx + 6, 13, SC)
        for y in range(3, 13, 2):
            for x in range(bx + 2, bx + 6): px(a, x, y, SC[2] if (x + y) % 3 == 0 else SC[1]) if y < 10 or x < bx + 6 else None
        px(a, bx + 3, 6, ASH); px(a, bx + 2, 11, ASH)
    out['ic_wb_drake'] = rim(a, (40, 44, 32))
    a = S()      # Bruin's Grip: a fur gauntlet, three black claws over the knuckles
    rect(a, 3, 6, 11, 14, BR); rect(a, 3, 3, 10, 6, BR)
    for x in range(4, 11, 2): px(a, x, 9, BR[2]); px(a, x + 1, 12, BR[2])
    for cx in (5, 8, 11): px(a, cx, 2, (40, 36, 34)); px(a, cx + 1, 1, (40, 36, 34)); px(a, cx + 1, 0, (90, 86, 84))
    out['ic_wb_bruin'] = rim(a, (44, 28, 18))
    a = S()      # the Ironshell Cuirass: plate faced with shell plates, weed hanging off them
    rect(a, 2, 2, 13, 14, IR); rect(a, 4, 4, 11, 12, SH)
    for (x0, y0) in ((4, 4), (8, 4), (4, 8), (8, 8)): rect(a, x0, y0, x0 + 3, y0 + 3, SH)
    for x in (5, 9, 11): px(a, x, 13, WEED); px(a, x, 14, WEED)
    for x in range(0, 16): px(a, x, 1, IR[2]) if 3 <= x <= 12 else None
    a[1, 6:10, 3] = 0
    out['ic_wb_ironshell'] = rim(a, (40, 44, 56))
    a = S()      # Mother Loom's Eye: a gold ring set with one pale milky eye, a thread of web
    for y in range(16):
        for x in range(16):
            d = ((x - 7.5)**2 + (y - 9.5)**2)**.5
            if 3.2 <= d <= 5.2: px(a, x, y, GO[0] if x + y < 15 else GO[1] if x + y < 19 else GO[2])
    for y in range(2, 8):
        for x in range(5, 11):
            if ((x - 7.5)**2 + (y - 4.5)**2)**.5 <= 2.6: px(a, x, y, CL[0] if x + y < 11 else CL[1])
    px(a, 8, 5, (90, 80, 96)); px(a, 1, 1, (230, 226, 216)); px(a, 2, 2, (230, 226, 216)); px(a, 3, 3, (230, 226, 216))
    out['ic_wb_loom'] = rim(a, (60, 44, 22))
    return [(k, v, (8, 8)) for k, v in out.items()]

def lay(items):
    """laid on atlas page 2 below everything already there (rows past its foot), left to right; META entries page 2"""
    p2 = os.path.join(G.ROOT, 'assets', 'atlas2.png'); A = np.array(Image.open(p2).convert('RGBA')); H0, W = A.shape[:2]
    mp = os.path.join(G.ROOT, 'src', 'gfx', 'atlas-meta.js'); s = open(mp).read(); OLD = {}
    for nm, px, an in items:
        m = re.search(f'"{nm}": \\[(\\d+), (\\d+), (\\d+), (\\d+), (\\d+), (\\d+), 1\\]', s)
        if m and int(m.group(3)) == px.shape[1] and int(m.group(4)) == px.shape[0]: v = [int(g) for g in m.groups()]; OLD[nm] = (v[0], v[1], v[2], v[3], (v[4], v[5])); A[v[1]:v[1] + v[3], v[0]:v[0] + v[2]] = 0
    y0 = H0 + 4; x = 0; rowh = 0; rects = {}
    for nm, px, an in items:
        h, w = px.shape[:2]
        if x + w > W: x = 0; y0 += rowh + 2; rowh = 0
        if nm in OLD: rects[nm] = OLD[nm]; continue      # (laid before: its own rect again, so a rerun never grows the page)
        rects[nm] = (x, y0, w, h, an); x += w + 2; rowh = max(rowh, h)
    Hn = max((r[1] + r[3] + 2 for r in rects.values()), default=0); B = np.zeros((max(Hn, A.shape[0]), W, 4), np.uint8); B[:A.shape[0]] = A
    for nm, px, an in items:
        x, y, w, h, _ = rects[nm]; B[y:y + h, x:x + w] = px
    Image.fromarray(B, 'RGBA').save(p2)
    for nm, (x, y, w, h, an) in rects.items():
        e = f'"{nm}": [{x}, {y}, {w}, {h}, {an[0]}, {an[1]}, 1]'
        if re.search(f'"{nm}": \\[', s): s = re.sub(f'"{nm}": \\[[^\\]]*\\]', e, s)
        else: s = s.replace('export const META = {', 'export const META = {' + e + ', ', 1)
    open(mp, 'w').write(s); print('laid at rows', H0 + 4, 'to', Hn)

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); A = {}; items = cut()
    for nm, c, an in items:
        Image.fromarray(c, 'RGBA').save(os.path.join(od, nm + '.png')); A[nm] = list(an); print(nm, c.shape[1], 'x', c.shape[0])
    json.dump(A, open(os.path.join(od, 'anchors.json'), 'w'))
    items += icons()
    for nm, c, an in items[-4:]: Image.fromarray(c, 'RGBA').save(os.path.join(od, nm + '.png'))
    if '--lay' in sys.argv: lay(items)
