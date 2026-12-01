# R7b: the lieutenants and champions drawn bigger (the user, 1 Dec: lieutenants about 64 tall, upright champions about
# 58, the side-on champions 1.25 times what they were): each read off its sheet on its own pixel grid (grid7b.py), then
# brought to its height by a box average snapped back to the sheet's own palette, with a 1px coloured outline.
# Usage: python3 tools/art/cut7b.py <outdir>    (writes <name>.png, and ref_<name>.png: the sheet's figure for the review)
import sys, os, glob
from PIL import Image
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import grid7b as G, northref368 as N

def sheet(p): return glob.glob(os.path.join(G.ROOT, 'docs', 'art', p + '.*'))[0]
# name, sheet, figures (front, back: indexes left to right among the largest; or a south/north sheet's index), height
LT = [('mb_gaunt_body_x', 'bosses/lt_gaunt'), ('mb_aurora_body2_x', 'bosses/lt_aurora'), ('mb_moon_were_x', 'bosses/lt_moon_were'),
      ('mb_shard_plate_x', 'bosses/lt_shard_knight'), ('mb_fin_body_x', 'bosses/lt_seal_lord')]
CH = [('construct', 'bosses/ch_construct'), ('cultist', 'bosses/ch_cultist'), ('bound', 'bosses/ch_fire_bound'), ('fungal', 'bosses/ch_fungal'),
      ('giant', 'bosses/ch_giant'), ('gloom', 'bosses/ch_gloom_lantern'), ('crone', 'bosses/ch_rook_crone'), ('wraith', 'bosses/ch_pale_spirit'),
      ('troll', 'bosses/ch_troll'), ('undead', 'bosses/ch_undead')]
CH_OLD = [('drowned', 'south/south_04', 3), ('fey', 'south/south_05', 3), ('demon', 'south/south_06', 1), ('barrow', 'south/south_07', 1),
      ('sylvan', 'south/south_07', 2), ('lurker', 'south/south_10', 3), ('lightless', 'south/south_11', 2), ('blight', 'south/south_11', 3),
      ('rimeborn', 'south/south_11', 4), ('storm', 'north/02_stormwings', 0), ('moon', 'north/04_moonborn', 0), ('gaunt', 'north/05_gaunt', 1),
      ('finfolk', 'north/06_finfolk', 1), ('aurora', 'north/07b_aurora_host', 0)]
SIDE = [('mq_champ_beast', 'bosses/ch_grave_wolf', None, 44), ('mc_champ_brood', 'bosses/ch_great_spider', None, 30),
        ('mc_champ_beetle', 'bosses/ch_great_beetle', None, 41), ('mq_champ_crag', 'south/south_11', 1, 50),
        ('mq_champ_shard', 'north/01b_shardborn', 0, 50), ('mc_beetle_stag_x', 'bosses/ch_great_beetle', None, 43)]
DEFRINGE = {'mgq_beast_boar_x', 'mg_lightless_matron_x', 'mg_wraith_queen_x'}
HELD = [('mg_lightless_matron_x', 'bosses/ch_lantern_crone', None, 2, 48), ('mg_wraith_queen_x', 'bosses/ch_pale_queen', None, 2, 48),
        ('mgq_beast_boar_x', 'bosses/ch_scarred_boar', None, 1, 52)]      # the masters' great forms held till passed (the lantern matron, the wraith queen, the great boar)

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

LOOSE = G.magenta
TIGHT_KEY = {'bosses/lt_shard_knight', 'bosses/ch_pale_queen'}
def TIGHT(c): r, g, b = int(c[0]), int(c[1]), int(c[2]); return r > 215 and b > 215 and g < 50

def native(path, idx, n):
    """the figures read on the sheet's grid: idx a figure among the sheet's groups (left to right), else the n largest"""
    a = np.array(Image.open(sheet(path)).convert('RGB'))
    G.magenta = TIGHT if path in TIGHT_KEY else LOOSE      # a violet figure keeps its own violets (the loose key took them as background)
    if idx is None: F = G.figures(a, n)
    else: m = N.keyed(a); F = [N.groups(N.blobs(m))[idx]]
    P = PITCH.get(path) or G.sheet_pitch(a, F); out = []
    for g in F: px, _ = G.sample(a, g, P); out.append(G.crop(G.drop_loose(G.merge(px))))
    return out, a, F

def flat(px, n=7):
    """a figure of flat lit planes (the shard knight's crystal facets): its colours brought to n tones and every pixel
    that differs from all four neighbours given its neighbourhood's most common colour, so a facet reads as a plane"""
    op = px[..., 3] > 0; cols = px[op][:, :3]
    q = Image.fromarray(cols.reshape(1, -1, 3), 'RGB').quantize(colors=n, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = q.getpalette()[:n*3]; out = px.copy(); out[op, :3] = np.array([pal[3*i:3*i + 3] for i in np.array(q).reshape(-1)], np.uint8)
    H, W = op.shape; src = out.copy()
    for y in range(1, H - 1):
        for x in range(1, W - 1):
            if not op[y, x]: continue
            c = tuple(src[y, x, :3]); nb = [tuple(src[y + dy, x + dx, :3]) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)) if op[y + dy, x + dx]]
            if nb and c not in nb:
                win = [tuple(src[y + dy, x + dx, :3]) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if op[y + dy, x + dx] and (dy or dx)]
                out[y, x, :3] = max(set(win), key=win.count)
    return out
FLAT = {'mb_shard_plate_x'}
PITCH = {'bosses/lt_shard_knight': 10.7}      # its facets are blocks of 10.7: the edges' first peak (5.35) splits each in two
def modal(nat, H):
    """the native read brought to H tall by the most common colour in each cell, no averaging: flat facets stay flat"""
    k = nat.shape[0]/H; W = max(1, round(nat.shape[1]/k)); out = np.zeros((H, W, 4), np.uint8)
    LM = np.median(nat[nat[..., 3] > 0][:, :3] @ np.array([.3, .59, .11]))
    for y in range(H):
        for x in range(W):
            c = nat[int(y*k):max(int((y + 1)*k), int(y*k) + 1), int(x*k):max(int((x + 1)*k), int(x*k) + 1)].reshape(-1, 4)
            o = c[c[:, 3] > 0]
            if len(o)*2 < len(c): continue
            L = o[:, :3] @ np.array([.3, .59, .11]); lit = o[L > LM]
            if len(lit)*10 >= len(o)*3: o = lit      # the facet's face before the dark seams between facets
            v, n = np.unique(o[:, :3], axis=0, return_counts=True); out[y, x, :3] = v[n.argmax()]; out[y, x, 3] = 255
    return G.outline(out)

def onCanvas(px):
    """its own canvas: the figure with a pixel round it, the feet two rows above the foot, the anchor under its middle"""
    h, w = px.shape[:2]; c = np.zeros((h + 3, w + 4, 4), np.uint8); c[1:h + 1, 2:w + 2] = px; return c, ((w + 4)//2, h + 1)

def cut():
    jobs = [(n, p, None, 2, 64) for n, p in LT] + [('mx_champ_' + f, p, None, 2, 58) for f, p in CH] + \
           [('mx_champ_' + f, p, i, 1, 58) for f, p, i in CH_OLD] + [(n, p, i, 1, h) for n, p, i, h in SIDE] + list(HELD)
    out = []
    for name, p, idx, n, H in jobs:
        nats, a, F = native(p, idx, n)
        for k, nat in enumerate(nats):
            sp = G.drop_loose(modal(nat, H) if name in FLAT else snap(nat, H), .25 if idx is not None else .02)      # (only what is joined to the body; a figure cut from a crowded sheet keeps its own body alone)
            if name in DEFRINGE: sp[np.minimum(sp[..., 0], sp[..., 2]).astype(int) - sp[..., 1] > 50] = 0      # (the sheet's magenta left on its edge, on a form with no strong violet of its own)
            c, an = onCanvas(G.crop(sp)); nm = name + ('_bk' if k else '')
            g = F[k]; ref = Image.fromarray(a[g[1]:g[3] + 1, g[0]:g[2] + 1]).convert('RGB')
            out.append((nm, c, an, ref))
        if len(nats) == 2: out[-2:] = same(out[-2:])
    return out

def same(pair):
    """a front and its back on one canvas and anchor (each centred, feet on the same row)"""
    W = max(c.shape[1] for _, c, _, _ in pair); H = max(c.shape[0] for _, c, _, _ in pair); res = []
    for nm, c, an, ref in pair:
        h, w = c.shape[:2]; x0 = (W - w)//2; y0 = H - h; d = np.zeros((H, W, 4), np.uint8); d[y0:, x0:x0 + w] = c
        res.append((nm, d, (W//2, H - 2), ref))
    return res

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    for nm, c, an, ref in cut():
        Image.fromarray(c, 'RGBA').save(os.path.join(od, nm + '.png')); ref.save(os.path.join(od, 'ref_' + nm + '.png')); print(nm, c.shape[1], 'x', c.shape[0], an)
