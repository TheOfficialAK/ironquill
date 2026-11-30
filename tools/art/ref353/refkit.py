# Reference art to game pixels (iq-m5-353): the user's ChatGPT sheets (docs/art/) are designs drawn large on magenta; this
# kit finds each figure on a sheet, keys the magenta out, and redraws it at the game's size: area-averaged colour over a
# hard alpha, the colours pulled to a small hue-shifted palette (median cut, then each colour snapped to the nearest of its
# own ramp), a coloured selective outline (each outline pixel a deep shade of what it wraps, lighter on top), the foot
# grounded a shade darker, stray single pixels cleaned. Deterministic. Used by tools/art/ref353/*.py.
import numpy as np
from PIL import Image

def load(path):
    im = Image.open(path).convert('RGB'); a = np.asarray(im).astype(np.int32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = (r - g > 70) & (b - g > 70) & (np.abs(r - b) < 110)                # the magenta ground, and its fringe
    alpha = (~key).astype(np.uint8)*255
    rgba = np.dstack([a.astype(np.uint8), alpha]); return rgba

def blobs(rgba, minpx=4000, gap=6):
    """the figures on a sheet: connected opaque regions (a figure's loose parts joined within gap pixels), found on a
    mask shrunk by 4 (plain flood fill, no scipy), sorted by rows then left to right"""
    m = rgba[..., 3] > 0; s = 4; H, W = m.shape; h, w = H//s, W//s
    sm = m[:h*s, :w*s].reshape(h, s, w, s).any((1, 3)); g = max(1, gap//s)
    dil = sm.copy()
    for dy in range(-g, g + 1):
        for dx in range(-g, g + 1): dil |= np.roll(np.roll(sm, dy, 0), dx, 1)
    lab = np.zeros((h, w), np.int32); n = 0; out = []
    for y0 in range(h):
        for x0 in range(w):
            if not dil[y0, x0] or lab[y0, x0]: continue
            n += 1; st = [(y0, x0)]; lab[y0, x0] = n; ys = []; xs = []
            while st:
                y, x = st.pop(); ys.append(y); xs.append(x)
                for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                    if 0 <= yy < h and 0 <= xx < w and dil[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; st.append((yy, xx))
            ys = np.array(ys); xs = np.array(xs); box = (ys.min()*s, xs.min()*s, (ys.max() + 1)*s, (xs.max() + 1)*s)
            if m[box[0]:box[2], box[1]:box[3]].sum() >= minpx: out.append(box)
    if not out: return out
    hmed = np.median([b[2] - b[0] for b in out]); rows = []
    for b in sorted(out, key=lambda b: b[2]):
        for r in rows:
            if abs(r[0][2] - b[2]) < hmed*.5: r.append(b); break
        else: rows.append([b])
    return [b for r in rows for b in sorted(r, key=lambda b: b[1])]

def crop(rgba, box, pad=2):
    y0, x0, y1, x1 = box; H, W = rgba.shape[:2]
    return rgba[max(0, y0 - pad):min(H, y1 + pad), max(0, x0 - pad):min(W, x1 + pad)].copy()

def shrink(rgba, h, w=None, athr=.42, n=28, ink=.55):
    """down to h tall (keeping its aspect) by the mode, as pixel art is shrunk: the big picture is first cut to n colours,
    then each small cell takes the colour most of its opaque area holds, its darkest colour where that ink covers more
    than `ink` of it (so outlines and seams survive); the alpha hard. The edge eroded first so no magenta fringe tints it"""
    a0 = rgba[..., 3] > 0; a = a0.copy()
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): a &= np.roll(np.roll(a0, dy, 0), dx, 1)
    H, W = rgba.shape[:2]; nw = w or max(1, int(round(W*h/H))); nh = h
    cols = rgba[a][:, :3]
    strip = Image.fromarray(cols.reshape(1, -1, 3).astype(np.uint8), 'RGB')
    q = strip.quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = np.array(q.getpalette()[:n*3]).reshape(-1, 3); idx = np.full((H, W), -1, np.int32); idx[a] = np.asarray(q).reshape(-1)
    lum = pal.sum(1)
    out = np.zeros((nh, nw, 4), np.uint8)
    for y in range(nh):
        ya, yb = int(y*H/nh), max(int(y*H/nh) + 1, int((y + 1)*H/nh))
        for x in range(nw):
            xa, xb = int(x*W/nw), max(int(x*W/nw) + 1, int((x + 1)*W/nw))
            I = idx[ya:yb, xa:xb].ravel(); cov = a0[ya:yb, xa:xb].mean()
            if cov < athr: continue
            I = I[I >= 0]
            if not len(I): continue
            cnt = np.bincount(I, minlength=n); top = cnt.argmax()
            dk = [i for i in np.nonzero(cnt)[0] if lum[i] < lum[top]*.55]
            if dk:
                di = min(dk, key=lambda i: lum[i])
                if sum(cnt[i] for i in dk) > len(I)*ink: top = di
            out[y, x, :3] = pal[top]; out[y, x, 3] = 255
    return out

def palette(px, n=14):
    """median-cut the opaque pixels to n colours (Pillow's), deterministic"""
    m = px[..., 3] > 0; cols = px[m][:, :3]
    if not len(cols): return px
    strip = Image.fromarray(cols.reshape(1, -1, 3).astype(np.uint8), 'RGB')
    q = strip.quantize(colors=min(n, len(cols)), method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = px.copy(); out[m, :3] = np.asarray(q).reshape(-1, 3); return out

def deep(c, k=.42):
    """a deep shade of a colour, hue-shifted cool (never black)"""
    r, g, b = [int(v) for v in c[:3]]
    return (max(14, int(r*k)), max(12, int(g*k*1.02)), max(20, int(b*k*1.18 + 8)), 255)

def outline(px, top=.55, bot=.38):
    """a coloured selective outline round the figure: each empty pixel touching it takes a deep shade of its neighbour"""
    H, W = px.shape[:2]; a = px[..., 3] > 0; out = px.copy()
    for y in range(H):
        for x in range(W):
            if a[y, x]: continue
            nb = [(y + dy, x + dx) for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)) if 0 <= y + dy < H and 0 <= x + dx < W and a[y + dy, x + dx]]
            if not nb: continue
            yy, xx = nb[0]; k = top if yy > y else bot
            out[y, x] = deep(px[yy, xx], k)
    return out

def tidy(px):
    """lone pixels gone: an opaque pixel with no opaque 4-neighbour"""
    H, W = px.shape[:2]; a = px[..., 3] > 0; out = px.copy()
    for y in range(H):
        for x in range(W):
            if a[y, x] and not any(0 <= y + dy < H and 0 <= x + dx < W and a[y + dy, x + dx] for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))): out[y, x, 3] = 0
    return out

def ground(px, rows=2, k=.86):
    """the foot a shade darker (grounded), the bottom rows"""
    out = px.copy(); a = out[..., 3] > 0; ys = np.where(a.any(1))[0]
    if not len(ys): return out
    for y in range(ys[-1] - rows + 1, ys[-1] + 1): out[y, :, :3] = np.where(a[y][:, None], (out[y, :, :3]*k).astype(np.uint8), out[y, :, :3])
    return out

def redraw(rgba, h, n=14, w=None, line=False):
    px = tidy(palette(shrink(rgba, h, w), n)); px = ground(px)
    return outline(px) if line else px

def place(px, W, H, ax, ay, scale=None):
    """lay a figure on a W x H canvas so its feet's middle lands on (ax, ay)"""
    out = np.zeros((H, W, 4), np.uint8); a = px[..., 3] > 0; ys, xs = np.where(a)
    if not len(ys): return Image.fromarray(out, 'RGBA')
    fy = ys.max(); bot = xs[ys >= fy - 1]; fx = int(round((bot.min() + bot.max())/2))
    ox, oy = ax - fx, ay - fy; h, w = px.shape[:2]
    for y in range(h):
        for x in range(w):
            if px[y, x, 3] and 0 <= y + oy < H and 0 <= x + ox < W: out[y + oy, x + ox] = px[y, x]
    return Image.fromarray(out, 'RGBA')

def mirror_back(px, face_rows, hair=None):
    """a back from a front: the same outline (the rig and the backs check keep a back on its front's), the face's rows
    filled with the head's own darker colour (hair, hood or skull)"""
    b = px.copy(); a = b[..., 3] > 0
    y0, y1 = face_rows
    for y in range(y0, y1):
        xs = np.where(a[y])[0]
        if len(xs) < 3: continue
        inner = xs[1:-1]
        if hair is None:
            c = np.median(b[y, xs, :3], 0)*.78
        else: c = np.array(hair[:3])
        b[y, inner, :3] = c.astype(np.uint8)
    return b

def despeckle(px, passes=2, need=5):
    """a pixel whose colour none of its eight neighbours share, where one colour holds `need` of them, takes that colour
    (pixel art's clean clusters: no lone flecks from the shrink)"""
    out = px.copy(); H, W = px.shape[:2]
    for _ in range(passes):
        src = out.copy()
        for y in range(H):
            for x in range(W):
                if not src[y, x, 3]: continue
                me = tuple(src[y, x, :3]); nb = {}
                same = 0
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if not dx and not dy: continue
                        yy, xx = y + dy, x + dx
                        if 0 <= yy < H and 0 <= xx < W and src[yy, xx, 3]:
                            c = tuple(src[yy, xx, :3]); nb[c] = nb.get(c, 0) + 1
                            if c == me: same += 1
                if same == 0 and nb:
                    c, n = max(nb.items(), key=lambda kv: kv[1])
                    if n >= need or (n >= 3 and len(nb) <= 2): out[y, x, :3] = c
    return out

def redraw2(rgba, h, n=12, w=None, line=False):
    """the cleaner pass: shrink by the mode, cut the palette, despeckle, ground the foot"""
    px = tidy(despeckle(palette(shrink(rgba, h, w), n))); px = ground(px)
    return outline(px) if line else px

def unchibi(rgba, head=.3, k=.82):
    """less cartoonish (the user's note on the household): the head's band (the top `head` of the figure) drawn smaller,
    k of its size, centred on the neck, before the shrink"""
    a = rgba[..., 3] > 0; ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
    if not len(ys): return rgba
    y0, y1 = ys[0], ys[-1]; hb = int((y1 - y0)*head); top = Image.fromarray(rgba[y0:y0 + hb], 'RGBA'); body = rgba[y0 + hb:]
    cols = np.where(a[y0 + hb - 1])[0]; cx = int(cols.mean()) if len(cols) else rgba.shape[1]//2
    t2 = top.resize((max(1, int(top.width*k)), max(1, int(top.height*k))), Image.NEAREST)
    out = np.zeros((t2.height + body.shape[0], rgba.shape[1], 4), np.uint8); out[t2.height:] = body
    ox = int(round(cx - cx*k)); T = np.asarray(t2)
    for yy in range(T.shape[0]):
        for xx in range(T.shape[1]):
            if T[yy, xx, 3] and 0 <= xx + ox < out.shape[1]: out[yy, xx + ox] = T[yy, xx]
    return out

def hue_shift(px, deg, skin=True):
    """a second look: the clothes' hues turned by deg, skin and hair's warm low-saturation tones kept"""
    import colorsys
    out = px.copy(); H, W = px.shape[:2]
    for y in range(H):
        for x in range(W):
            if not px[y, x, 3]: continue
            r, g, b = px[y, x, :3]/255.; h, l, s = colorsys.rgb_to_hls(r, g, b)
            if s < .18 or (skin and .02 < h < .12 and s < .65 and l > .35): continue
            r, g, b = colorsys.hls_to_rgb((h + deg/360.) % 1, l, s); out[y, x, :3] = (int(r*255), int(g*255), int(b*255))
    return out

def split_n(rgba, n, x0=None, x1=None):
    """n figures standing in a row that touch (a halberd over a neighbour's shoulder): cut where the fewest opaque pixels
    stand, near each even share of the row; each piece's opaque box (y0, x0, y1, x1), left to right"""
    a = rgba[..., 3] > 0; occ = a.sum(0).astype(np.float64)
    xs = np.where(occ > 0)[0]; L = xs[0] if x0 is None else x0; R = xs[-1] + 1 if x1 is None else x1
    k = np.ones(9)/9; sm = np.convolve(occ, k, 'same'); cuts = [L]
    for i in range(1, n):
        c = L + (R - L)*i/n; w = (R - L)/n*.35; lo, hi = int(c - w), int(c + w); cuts.append(lo + int(np.argmin(sm[lo:hi])))
    cuts.append(R); out = []
    for i in range(n):
        sub = a[:, cuts[i]:cuts[i + 1]]; ys = np.where(sub.any(1))[0]; xx = np.where(sub.any(0))[0]
        out.append((ys[0], cuts[i] + xx[0], ys[-1] + 1, cuts[i] + xx[-1] + 1))
    return out

def crop_only(rgba, box):
    """a figure's box with only its own pixels (what lies outside the cut columns cleared)"""
    y0, x0, y1, x1 = box; return rgba[y0:y1, x0:x1].copy()
