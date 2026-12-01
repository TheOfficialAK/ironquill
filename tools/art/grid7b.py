# R7b: a figure read off the user's ChatGPT sheets on its own pixel grid (the main session, 1 Dec: the median cut smeared
# them). Each art pixel is a block of the sheet: find the block pitch and phase from the colour edges, take one colour a
# block (the mode of its middle), keep the sheet's own colours (only near-twins merged), drop the magenta and its fringe,
# then step down by a whole factor with mode pooling where it is larger than wanted. Usage: see cut() and __main__.
import sys, os, glob
from PIL import Image
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def magenta(c): r, g, b = int(c[0]), int(c[1]), int(c[2]); return r > 140 and b > 140 and g < 120 and abs(r - b) < 100

def edges(a, axis):
    d = np.abs(np.diff(a.astype(int), axis=axis)).sum(axis=2)
    return d.sum(axis=0 if axis == 1 else 1)          # edge strength along the other axis' positions

def pitch(sig, lo=3, hi=16):
    """the grid's period: the lag with the strongest autocorrelation of the edge signal, then its phase"""
    s = sig - sig.mean(); ac = {p: (s[:-p]*s[p:]).sum()/max(1, len(s) - p) for p in range(lo, hi + 1)}
    peaks = [p for p in range(lo + 1, hi) if ac[p] > ac[p - 1] and ac[p] >= ac[p + 1]]      # true peaks, not the falloff from lag 0
    top = max(ac[p] for p in peaks) if peaks else max(ac.values()); bp = min((p for p in peaks if ac[p] >= .7*top), default=max(ac, key=ac.get))      # the smallest strong one: never twice the pitch
    # refine to a fractional pitch over the whole span: the comb that best catches the edges
    cands = np.arange(bp - .5, bp + .51, .05); top = None
    for P in cands:
        for ph in np.arange(0, P, .5):
            idx = np.round(np.arange(ph, len(sig) - 1, P)).astype(int); v = sig[idx].sum()/len(idx)
            if top is None or v > top[0]: top = (v, P, ph)
    return top[1], top[2]

def sample(a, box, P):
    """the figure in box at the sheet's own resolution (P its pitch): (H, W, 4)"""
    x0, y0, x1, y1 = box; sub = a[y0:y1 + 1, x0:x1 + 1]
    phx = phase(edges(sub, 1), P); phy = phase(edges(sub, 0), P)
    nx = int((sub.shape[1] - phx)/P); ny = int((sub.shape[0] - phy)/P); out = np.zeros((ny, nx, 4), np.uint8)
    for j in range(ny):
        for i in range(nx):
            cx0 = int(phx + i*P + P*.25); cx1 = int(phx + (i + 1)*P - P*.25); cy0 = int(phy + j*P + P*.25); cy1 = int(phy + (j + 1)*P - P*.25)
            blk = sub[cy0:max(cy1, cy0 + 1), cx0:max(cx1, cx0 + 1)].reshape(-1, 3)
            keep = [tuple(c) for c in blk if not magenta(c)]
            if len(keep) < len(blk)*.5: continue
            vals, cnt = np.unique(np.array(keep)//4, axis=0, return_counts=True); c = vals[cnt.argmax()]*4 + 2      # the block's mode
            out[j, i, :3] = np.clip(c, 0, 255); out[j, i, 3] = 255
    return out, P

def phase(sig, P):
    best = None
    for ph in np.arange(0, P, .25):
        idx = np.round(np.arange(ph, len(sig) - 1, P)).astype(int); v = sig[idx].sum()/max(1, len(idx))
        if best is None or v > best[0]: best = (v, ph)
    return best[1]

def sheet_pitch(a, G):
    """one pitch for a sheet: the figures' edges along x and along y together"""
    sx = sum(np.pad(edges(a[g[1]:g[3] + 1, g[0]:g[2] + 1], 1), (0, 4000))[:4000] for g in G)
    sy = sum(np.pad(edges(a[g[1]:g[3] + 1, g[0]:g[2] + 1], 0), (0, 4000))[:4000] for g in G)
    return (pitch(sx)[0] + pitch(sy)[0])/2

def merge(px, tol=14):
    """near-twin colours made one (the most common wins); the sheet's palette otherwise kept as it is"""
    op = px[..., 3] > 0; cols, cnt = np.unique(px[op][:, :3], axis=0, return_counts=True); order = np.argsort(-cnt); keep = []
    remap = {}
    for k in order:
        c = cols[k].astype(int); hit = next((q for q in keep if np.abs(q - c).sum() <= tol), None)
        if hit is None: keep.append(c); hit = c
        remap[tuple(cols[k])] = hit
    out = px.copy()
    for y, x in zip(*np.nonzero(op)): out[y, x, :3] = remap[tuple(px[y, x, :3])]
    return out

def pool(px, k):
    """stepped down by a whole factor k: each k x k cell its most common opaque colour, empty when mostly empty"""
    if k <= 1: return px
    H, W = px.shape[0]//k, px.shape[1]//k; out = np.zeros((H, W, 4), np.uint8)
    for j in range(H):
        for i in range(W):
            c = px[j*k:(j + 1)*k, i*k:(i + 1)*k].reshape(-1, 4); o = c[c[:, 3] > 0]
            if len(o)*2 < len(c): continue
            vals, cnt = np.unique(o[:, :3], axis=0, return_counts=True); out[j, i, :3] = vals[cnt.argmax()]; out[j, i, 3] = 255
    return out

def crop(px):
    op = px[..., 3] > 0; ys, xs = np.nonzero(op)
    return px[ys.min():ys.max() + 1, xs.min():xs.max() + 1] if len(ys) else px

def drop_loose(px, keep_frac=.02):
    """only what is joined to the body: parts (8-way) under keep_frac of the largest dropped (ghost lights, sparks)"""
    op = px[..., 3] > 0; H, W = op.shape; lab = np.zeros((H, W), int); sizes = [0]
    for y in range(H):
        for x in range(W):
            if not op[y, x] or lab[y, x]: continue
            n = len(sizes); st = [(y, x)]; lab[y, x] = n; s = 0
            while st:
                cy, cx = st.pop(); s += 1
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < H and 0 <= nx < W and op[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; st.append((ny, nx))
            sizes.append(s)
    big = max(sizes); out = px.copy()
    for n, s in enumerate(sizes):
        if n and s < big*keep_frac: out[lab == n, 3] = 0
    return out

def outline(px):
    """a one-pixel coloured outline only where the sheet has none: a bright edge pixel darkened to a deep shade of itself"""
    out = px.copy(); op = px[..., 3] > 0; H, W = op.shape
    for y in range(H):
        for x in range(W):
            if not op[y, x]: continue
            if all(0 <= y + dy < H and 0 <= x + dx < W and op[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))): continue
            c = px[y, x, :3].astype(int); lum = .3*c[0] + .59*c[1] + .11*c[2]
            if lum > 70: out[y, x, :3] = [max(14, int(c[0]*.42)), max(12, int(c[1]*.42)), max(20, int(c[2]*.42 + 8))]
    return out

def figures(a, n):
    """the n largest figures on a sheet, left to right (by the magenta key)"""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import northref368 as N
    m = N.keyed(a); G = sorted(N.groups(N.blobs(m)), key=lambda g: -(g[2] - g[0])*(g[3] - g[1]))[:n]
    return sorted(G, key=lambda g: g[0])

def cut(sheet, n, want):
    """the sheet's figures (n: 1 side-on, 2 front and back) read on their grid and stepped down by one whole factor
    shared by both, as near the wanted figure height as a whole factor gives; returns [(px, P, k)]"""
    f = glob.glob(os.path.join(ROOT, 'docs', 'art', 'bosses', sheet + '.*'))[0]; a = np.array(Image.open(f).convert('RGB'))
    G = figures(a, n); P = sheet_pitch(a, G); raw = [sample(a, g, P) for g in G]; raw = [(crop(drop_loose(merge(p))), P) for p, P in raw]
    h = max(p.shape[0] for p, P in raw); k = max(1, int(round(h/want)))
    return [(outline(crop(pool(p, k))), P, k) for p, P in raw]

if __name__ == '__main__':
    sheet = sys.argv[1]; n = int(sys.argv[2]); want = int(sys.argv[3]); od = sys.argv[4]; os.makedirs(od, exist_ok=True)
    for i, (px, P, k) in enumerate(cut(sheet, n, want)):
        Image.fromarray(px, 'RGBA').save(os.path.join(od, f'{sheet}_{i}.png')); print(sheet, i, 'pitch %.2f' % P, 'step', k, 'size', px.shape[1], 'x', px.shape[0])
