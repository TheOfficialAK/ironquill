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

def native(path, idx, n):
    """the figures read on the sheet's grid: idx a figure among the sheet's groups (left to right), else the n largest"""
    a = np.array(Image.open(sheet(path)).convert('RGB'))
    if idx is None: F = G.figures(a, n)
    else: m = N.keyed(a); F = [N.groups(N.blobs(m))[idx]]
    P = G.sheet_pitch(a, F); out = []
    for g in F: px, _ = G.sample(a, g, P); out.append(G.crop(G.drop_loose(G.merge(px))))
    return out, a, F

def onCanvas(px):
    """its own canvas: the figure with a pixel round it, the feet two rows above the foot, the anchor under its middle"""
    h, w = px.shape[:2]; c = np.zeros((h + 3, w + 4, 4), np.uint8); c[1:h + 1, 2:w + 2] = px; return c, ((w + 4)//2, h + 1)

def cut():
    jobs = [(n, p, None, 2, 64) for n, p in LT] + [('mx_champ_' + f, p, None, 2, 58) for f, p in CH] + \
           [('mx_champ_' + f, p, i, 1, 58) for f, p, i in CH_OLD] + [(n, p, i, 1, h) for n, p, i, h in SIDE]
    out = []
    for name, p, idx, n, H in jobs:
        nats, a, F = native(p, idx, n)
        for k, nat in enumerate(nats):
            c, an = onCanvas(snap(nat, H)); nm = name + ('_bk' if k else '')
            g = F[k]; ref = Image.fromarray(a[g[1]:g[3] + 1, g[0]:g[2] + 1]).convert('RGB')
            out.append((nm, c, an, ref))
    return out

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    for nm, c, an, ref in cut():
        Image.fromarray(c, 'RGBA').save(os.path.join(od, nm + '.png')); ref.save(os.path.join(od, 'ref_' + nm + '.png')); print(nm, c.shape[1], 'x', c.shape[0], an)
