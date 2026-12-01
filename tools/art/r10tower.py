# R10 U7: the Unending's six families and nineteen wardens cut from the user's sheets (docs/art/tower/t101 to t129, the
# prompts' Part 2): each figure read on its sheet's own pixel grid (tools/art/grid7b.py, as the bosses' cut7b.py), brought to
# its height by a box average snapped back to the sheet's own palette, a 1px coloured outline; loose sparks and halos
# dropped; front and back on one canvas and anchor. A violet or pink figure is keyed tight so its own colours stay. The
# Moonlost (t117, the user's word) gets a wrap of kelp and scales painted inside her own outline.
#   python3 tools/art/r10tower.py <outdir>      (writes <name>.png, ref_<name>.png and anchors.json)
import sys, os, json
from PIL import Image
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grid7b as G, northref368 as N

FAM, GW, CW, SW = 58, 76, 90, 66      # family members about 58 tall; wardens by their prompt: G 76, C 90, the colossal spider side-on 66
# name, sheet, views (2 front and back, 1 side-on), height
JOBS = [('mt_watchstone', 't129', 2, FAM), ('mt_hallowed', 't108', 2, FAM), ('mt_clockwrought', 't104', 2, FAM),
        ('mt_hollowborn', 't111', 2, FAM), ('mt_rootbound', 't119', 2, FAM), ('mt_moonlost', 't117', 2, FAM),
        ('mtw_oathbreaker', 't113', 2, GW), ('mtw_bellwarden', 't101', 2, GW), ('mtw_gardener', 't118', 2, GW), ('mtw_falsesaint', 't105', 2, GW),
        ('mtw_stormcrown', 't124', 2, CW), ('mtw_cantor', 't103', 2, GW), ('mtw_astronomer', 't126', 2, GW), ('mtw_skychained', 't122', 2, CW),
        ('mtw_kingabove', 't109', 2, GW), ('mtw_spire', 't123', 2, CW),
        ('mtw_ashenknight', 't115', 2, GW), ('mgc_tw_rootmother', 't120', 1, SW), ('mtw_ferryman', 't112', 2, GW), ('mtw_harvester', 't110', 2, GW),
        ('mtw_unseen', 't127', 2, GW), ('mtw_breath', 't102', 2, CW), ('mtw_veinlord', 't116', 2, GW), ('mtw_moonbride', 't107', 2, GW), ('mtw_roots', 't128', 2, CW)]
TIGHT = {'t111', 't102', 't127', 't128', 't120'}      # violet and pink figures: only the sheet's pure magenta is background
def tight(c): r, g, b = int(c[0]), int(c[1]), int(c[2]); return r > 215 and b > 215 and g < 50
LOOSE = G.magenta

def snap(nat, H):
    """the native read brought to H tall: a box average (alpha-weighted) snapped to the sheet's own colours"""
    k = nat.shape[0]/H; W = max(1, round(nat.shape[1]/k))
    pm = nat.astype(float); pm[..., :3] *= pm[..., 3:4]/255
    sm = np.array(Image.fromarray(pm.astype(np.uint8), 'RGBA').resize((W, H), Image.BOX)).astype(float); al = sm[..., 3]
    col = np.where(al[..., None] > 0, sm[..., :3]*255/np.maximum(al[..., None], 1), 0)
    pal = np.unique(nat[nat[..., 3] > 0][:, :3], axis=0).astype(float); out = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            if al[y, x] < 128: continue
            out[y, x, :3] = pal[((pal - col[y, x])**2).sum(1).argmin()]; out[y, x, 3] = 255
    return G.outline(out)

def kelp(px, back):
    """the Moonlost's wrap (the user, 1 Dec): a band of kelp over the breast and a kelp skirt from the hips, scaled in two
    greens, painted only inside her own outline so her shape stays"""
    out = px.copy(); op = px[..., 3] > 0; ys = np.nonzero(op.any(1))[0]; top, H = ys[0], ys[-1] - ys[0] + 1
    K = [(34, 58, 40), (52, 84, 52), (74, 110, 62), (98, 132, 70)]; SC = [(62, 104, 96), (88, 138, 120)]
    def band(y0, y1, skirt):
        for y in range(top + int(H*y0), top + int(H*y1)):
            xs = np.nonzero(op[y])[0]
            if not len(xs): continue
            # only the body's middle run (never the arms): the widest run round the row's centre
            cx = int(np.median(xs)); x0 = cx; x1 = cx
            while x0 - 1 >= 0 and op[y, x0 - 1]: x0 -= 1
            while x1 + 1 < px.shape[1] and op[y, x1 + 1]: x1 += 1
            for x in range(x0, x1 + 1):
                if x in (x0, x1): out[y, x, :3] = K[0]; continue
                strip = (x - x0) % 3; t = (y - top - int(H*y0))
                if skirt and strip == 0 and t % 2: out[y, x, :3] = K[0]      # the kelp's strands, a dark seam between them
                elif (x + y) % 4 == 0: out[y, x, :3] = SC[(x//2 + y) % 2]      # scales
                else: out[y, x, :3] = K[1 + (0 if x - x0 > (x1 - x0)*.6 else 2 if x - x0 < (x1 - x0)*.3 else 1)]      # lit from the upper left
    band(.27, .36, False); band(.47, .66, True)
    return out

def defringe(px, passes=8):
    """the sheet's magenta left on a figure's edge (its anti-aliased rim) taken off, ring by ring: only pixels on the edge,
    so a violet figure's own veins inside it stay"""
    px = px.copy()
    for _ in range(passes):
        op = px[..., 3] > 0; c = px[..., :3].astype(int); H, W = op.shape
        pad = np.pad(op, 1); edge = op & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
        mag = (c[..., 0] - c[..., 1] > 55) & (c[..., 2] - c[..., 1] > 55) & (np.abs(c[..., 0] - c[..., 2]) < 90) & (c[..., 0] > 120)
        hit = edge & mag
        if not hit.any(): break
        px[hit, 3] = 0
    return px

def despeckle(px, passes):
    """lone specks off a figure's edge: a pixel with at most one opaque neighbour (four ways) cleared, a few times over"""
    px = px.copy()
    for _ in range(passes):
        op = px[..., 3] > 0; pad = np.pad(op, 1).astype(int); n = pad[:-2, 1:-1] + pad[2:, 1:-1] + pad[1:-1, :-2] + pad[1:-1, 2:]
        lone = op & (n <= 1)
        if not lone.any(): break
        px[lone, 3] = 0
    return px

def onCanvas(px):
    h, w = px.shape[:2]; c = np.zeros((h + 3, w + 4, 4), np.uint8); c[1:h + 1, 2:w + 2] = px; return c

def same(cs):
    """front and back on one canvas, each centred, feet on the same row"""
    W = max(c.shape[1] for c in cs); H = max(c.shape[0] for c in cs); res = []
    for c in cs:
        h, w = c.shape[:2]; d = np.zeros((H, W, 4), np.uint8); d[H - h:, (W - w)//2:(W - w)//2 + w] = c; res.append(d)
    return res, (W//2, H - 2)

def cut():
    root = G.ROOT; out = []
    for name, sh, n, H in JOBS:
        a = np.array(Image.open(os.path.join(root, 'docs', 'art', 'tower', sh + '.webp')).convert('RGB'))
        G.magenta = tight if sh in TIGHT else LOOSE
        F = G.figures(a, n); P = G.sheet_pitch(a, F); cs = []
        for i, g in enumerate(F):
            nat, _ = G.sample(a, g, P); nat = G.crop(G.drop_loose(defringe(G.merge(nat))))
            sp = G.crop(G.drop_loose(snap(nat, H), .05))      # (sparks, halos and motes not joined to the body dropped)
            if name == 'mt_moonlost': sp = kelp(sp, i == 1)
            if name == 'mtw_skychained': sp = G.crop(G.drop_loose(despeckle(sp, 3), .2))      # (its chain and mist edge tidied: lone specks and the loose smoke off, the main session's review)
            cs.append(onCanvas(sp))
        cs, an = same(cs) if n == 2 else ([cs[0]], (cs[0].shape[1]//2, cs[0].shape[0] - 2))
        for i, c in enumerate(cs):
            g = F[i]; out.append((name + ('_bk' if i else ''), c, an, Image.fromarray(a[g[1]:g[3] + 1, g[0]:g[2] + 1])))
    G.magenta = LOOSE; return out

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True); A = {}
    for nm, c, an, ref in cut():
        Image.fromarray(c, 'RGBA').save(os.path.join(od, nm + '.png')); ref.save(os.path.join(od, 'ref_' + nm + '.png')); A[nm] = list(an); print(nm, c.shape[1], 'x', c.shape[0])
    json.dump(A, open(os.path.join(od, 'anchors.json'), 'w'))
