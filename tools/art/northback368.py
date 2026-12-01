# True back views for the north's families (the user, 30 Nov: "back views, draw them properly"; no mirrored fronts).
# Each back is built from its own front (tools/art/northref368.py), on the same canvas and anchor so the rig swaps them:
#   - the silhouette turned (what is on the figure's right is on the screen's left from behind), its feet where they were;
#   - the head from behind: the face, eyes and beard gone; the back of the head in the figure's own hair, hood, helm or
#     fur, with its own fall (long hair down over the shoulders where the figure has it);
#   - the body from behind: the back of the cloak, fur, sealskin, gown or carapace laid in its own material's ramp, the
#     front's details (belts, buckles, clasps, a chest's glow) gone, folds or the fur's locks running down it, a crystal
#     spine of plates down the Shardborn; wings kept as wings, their backs, a step darker;
#   - the light: from the upper left as on the front, so from behind the figure stands mostly in its own shade with a lit
#     rim along its upper-left edge; texture only a step along a ramp; a coloured outline, never pure black;
#   - what is held: a staff, spear, trident, sword or bow is kept where the turned figure holds it, seen from behind.
# Each figure's parts by hand in RECIPES (its head's material, its hair's length, wings, a spine, light-ribbons).
import numpy as np, colorsys

# a figure's parts: head 'hair' | 'hood' | 'helm' | 'fur' | 'light'; hair: how far down the back it falls (of the
# height); wings: the outer share of the width that is wings; spine: crystal plates; light: a figure of light (the Aurora
# Host: its ribbons keep their colours, only the face goes); top: a crown's rows kept as they are; shaft: keep thin held things
RECIPES = {
  'mgq_wb_hornfather': dict(head='fur', hair=.3, mat='fur'), 'mgq_wb_oldtusk': dict(head='fur', hair=.35, mat='fur'),
  'mgq_wb_thunderelk': dict(head='fur', hair=.25, mat='fur'), 'mgc_wb_skerry': dict(head='helm', hair=0, spine=True),
  'mb_shard_plate': dict(head='helm', hair=0, spine=True), 'mg_shard_heart': dict(head='helm', hair=0, spine=True, core=True),
  'mb_storm_hag': dict(head='hair', hair=.42, wings=.3, mat='fur'), 'mb_storm_hag2': dict(head='hair', hair=.42, wings=.3, mat='fur'), 'mg_storm_mother': dict(head='hair', hair=.5, wings=.32, top=.1, mat='fur'),
  'mb_moon_kin': dict(head='hood', hair=.3, shaft=True), 'mb_moon_were': dict(head='fur', hair=.25, mat='fur'),
  'mb_gaunt_body': dict(head='hair', hair=.4, mat='fur'), 'mb_gaunt_body2': dict(head='hood', hair=.35, shaft=True, mat='fur'), 'mg_gaunt_jarl': dict(head='hair', hair=.32, top=.07, shaft=True, mat='fur'),
  'mb_fin_body': dict(head='hair', hair=.12, shaft=True), 'mb_fin_body2': dict(head='hair', hair=.38, shaft=True), 'mg_fin_wife': dict(head='hair', hair=.55, top=.12, shaft=True, mat='fur'),
  'mb_aurora_body': dict(head='light', hair=.5, light=True, hz=.3), 'mb_aurora_body2': dict(head='light', hair=.5, light=True, hz=.3), 'mg_aurora_crown': dict(head='light', hair=.5, light=True, top=.14, hz=.36)}

def lum(c): return .3*c[0] + .59*c[1] + .11*c[2]
def hsv(c): return colorsys.rgb_to_hsv(c[0]/255, c[1]/255, c[2]/255)
def skin(c): h, s, v = hsv(c); return (h < .11 or h > .95) and .14 < s < .62 and .32 < v < .97
def bright(c): h, s, v = hsv(c); return (v > .72 and s > .38) or v > .93
def ramp(base, n=5):
    """a hue-shifted ramp from a base colour, lightest first: warmer lights, cooler darks, never black"""
    h, l, s = colorsys.rgb_to_hls(*(v/255 for v in base)); out = []
    for i in range(n):
        t = i/(n - 1); L = max(.12, min(.88, l + .16 - .34*t)); H = (h + (.012 - .028*t)) % 1; S = min(1, s*(1.04 - .1*t) + .02*t)
        out.append(tuple(int(v*255) for v in colorsys.hls_to_rgb(H, L, S)))
    return out
def dominant(cols):
    """the commonest of a set of colours, by a coarse bin, as its mean"""
    if not cols: return (110, 100, 96)
    bins = {}
    for c in cols: k = (c[0]//24, c[1]//24, c[2]//24); bins.setdefault(k, []).append(c)
    best = max(bins.values(), key=len); return tuple(int(sum(c[i] for c in best)/len(best)) for i in range(3))

def shade(c, k=.8):
    """a step into the figure's own shade: darker and a touch cooler, its texture kept"""
    h, l, s_ = colorsys.rgb_to_hls(*(v/255 for v in c)); return tuple(int(v*255) for v in colorsys.hls_to_rgb((h + .015) % 1, max(.1, l*k), min(1, s_*1.04)))
def h3(*a):
    v = 0
    for x in a: v = (v*1103515245 + int(x) + 12345) & 0x7fffffff
    return v

def build(px, rec):
    H, W = px.shape[:2]; f = px[:, ::-1].copy(); op = f[..., 3] > 0
    ys, xs = np.nonzero(op)
    if not len(ys): return f
    y0, y1 = ys.min(), ys.max(); h = y1 - y0 + 1; cx = (xs.min() + xs.max())/2; half = (xs.max() - xs.min() + 1)/2
    col = lambda y, x: tuple(int(v) for v in f[y, x, :3])
    hz = y0 + int(h*rec.get('hz', .24 if rec['head'] != 'helm' else .2)); top = y0 + int(h*rec.get('top', 0))
    wing = lambda x: rec.get('wings') and abs(x - cx) > half*(1 - rec['wings'])
    body_cols = [col(y, x) for y in range(hz, y1 + 1) for x in range(W) if op[y, x] and not wing(x) and abs(x - cx) < half*.6 and not bright(col(y, x))]
    def base(cols):
        """the middle half of a material's colours by light, averaged: never its outline, never its glints"""
        if not cols: return (110, 100, 96)
        cols = sorted(cols, key=lum); m = cols[len(cols)//4: max(len(cols)//4 + 1, 3*len(cols)//4)]
        return tuple(int(sum(c[i] for c in m)/len(m)) for i in range(3))
    BR = ramp(base(body_cols))
    keep = np.zeros_like(op)
    if rec.get('shaft'):
        for y in range(H):
            row = op[y]; x = 0
            while x < W:
                if row[x]:
                    x2 = x
                    while x2 + 1 < W and row[x2 + 1]: x2 += 1
                    if x2 - x <= 1 and abs((x + x2)/2 - cx) > half*.35: keep[y, x:x2 + 1] = True
                    x = x2 + 1
                else: x += 1
    out = f.copy()
    L_all = sorted(lum(col(y, x)) for y in range(H) for x in range(W) if op[y, x]); glint = L_all[int(len(L_all)*.88)] if L_all else 255
    deep = sorted((col(y, x) for y in range(H) for x in range(W) if op[y, x]), key=lum)[len(L_all)//10] if L_all else (40, 30, 60)
    # the head's own width, from the row through its middle (a contiguous run about the middle)
    ym = (top + hz)//2; hl = hr = int(cx)
    while hl - 1 >= 0 and op[ym, hl - 1]: hl -= 1
    while hr + 1 < W and op[ym, hr + 1]: hr += 1
    hcx = (hl + hr)/2; hw = max(2, min((hr - hl)/2, half*.42))
    head_cols = [col(y, x) for y in range(top, hz) for x in range(int(hcx - hw), int(hcx + hw) + 1) if 0 <= x < W and op[y, x] and abs(x - hcx) > hw*.5]    # its sides: hair, hood or helm, never the face
    HR = ramp(base(head_cols)) if rec['head'] != 'hood' else BR
    if rec['head'] == 'hair': HR = [HR[0]] + HR[:-1]
    def steal(y, x, mid, lo, hi):
        """a lock's colour taken from the figure's own front beside the face (or the heart): its real streaks"""
        k, i, w = lock(x + int(round(.9*np.sin(y*.28 + hcx)))); sx = int(mid + (1 if h3(k, 2) % 2 else -1)*(lo + (hi - lo)*(h3(k, 4) % 5)/4))
        for d in (0, 1, -1, 2, -2):
            xx = min(W - 1, max(0, sx + d))
            if op[y, xx]: return col(y, xx)
        return HR[2]
    RIB = []
    if rec.get('light'):      # the figure's own three lights, by hue: its ribbons' ramps
        bins = {}
        for y in range(H):
            for x in range(W):
                if op[y, x]:
                    c = col(y, x); hh, _, vv = hsv(c)
                    if vv > .45: bins.setdefault(int(hh*8) % 8, []).append(c)
        RIB = [ramp(base(v)) for v in sorted(bins.values(), key=len, reverse=True)[:3]]
    def ribbon(y, x, dim=0):
        """a ribbon of light, three wide, in one of its own hues, paling and deepening along its length"""
        k = (x + int(round(1.2*np.sin(y*.22 + hcx))))//3; R = RIB[h3(k, 1) % len(RIB)] if RIB else HR
        ph = ((y - top)/max(1, h*.18) + (h3(k, 3) % 7)/7) % 1; i = 1 + int(ph*3) + dim
        return R[min(len(R) - 1, i)]
    def lock(x):
        """which lock a column of hair belongs to, and where in it: locks two or three wide"""
        k = 0; s0 = int(hcx - hw*2)
        while True:
            w = 2 + h3(k, 11) % 2
            if x < s0 + w: return k, x - s0, w
            s0 += w; k += 1
    def fill(y, x, R, _=None):
        """a lock of hair (or a fold of the hood) in its own ramp: lit down its left, shaded down its right, darker downward"""
        k, i, w = lock(x + int(round(.9*np.sin(y*.28 + hcx)))); t = (y - hz)/max(1, h*.5)
        tone = 2 + (h3(k, 5) % 3 == 0) + (t > .6) + (i == w - 1 and h3(k, y//3) % 2) - (i == 0) - (h3(k, y//4, 3) % 4 == 0)
        return R[min(len(R) - 1, max(0, tone))]
    def mend(mask, keep_=.96, straight=True):
        """the masked pixels grown over from their known neighbours, the ones above first, lock by lock, so the
        streams above flow down over them, a step dimmer as they go"""
        todo = {(y, x) for y, x in zip(*np.nonzero(mask & op))}
        while todo:
            done = []
            for (y, x) in todo:
                up = [(y - 1, x + d) for d in (((0, -1, 1) if h3(x, y) % 2 else (0, 1, -1)) if straight else ((-1, 0, 1) if h3(x, y) % 2 else (1, 0, -1))) if 0 <= x + d < W and y > 0 and op[y - 1, x + d] and (y - 1, x + d) not in todo]
                side = [(y, x + d) for d in (-1, 1) if 0 <= x + d < W and op[y, x + d] and (y, x + d) not in todo]
                waiting = any(0 <= x + d < W and y > 0 and op[y - 1, x + d] and (y - 1, x + d) in todo for d in (-1, 0, 1))
                if straight and y > 0 and op[y - 1, x] and (y - 1, x) in todo: continue      # the pixel straight above first
                n = up or ([] if waiting else side)
                if n: yy, xx = n[(0 if h3(x, y, 9) % 6 else min(len(n) - 1, 1)) if straight else h3(x//2, y//3) % len(n)]; done.append((y, x, tuple(int(c*keep_ + deep[i]*(1 - keep_)) for i, c in enumerate(out[yy, xx, :3]))))
            if not done:
                if not any(True for _ in todo): break
                y, x = min(todo); todo.discard((y, x)); continue
            for y, x, c in done: out[y, x, :3] = c; todo.discard((y, x))
    def lightup(mask, R, k=.55):
        """the grown colours laid half over the light as it falls on a back: the left lit, the right and the foot in shade"""
        ys_, xs_ = np.nonzero(mask & op)
        if not len(ys_): return
        for y in set(ys_.tolist()):
            row = xs_[ys_ == y]; l, r = row.min(), row.max(); ty = (y - ys_.min())/max(1, ys_.max() - ys_.min())
            for x in row:
                tx = (x - l)/max(1, r - l); c = R[min(4, max(0, int(round(.6 + 2.0*tx + 1.0*ty))))]; o = out[y, x, :3]
                out[y, x, :3] = tuple(int(o[i]*(1 - k) + c[i]*k) for i in range(3))
    def locks(mask):
        """locks of fur or hair over a grown mask: each two or three wide, lit down its left, shaded down its right, in
        lengths that overlap, each tip a step lighter over the shadow of the one above"""
        for y, x in zip(*np.nonzero(mask & op)):
            k = (x + 40)//4; i = (x + 40) % 4; n = 9 + h3(k, 2) % 8; p = (y + h3(k, 8) % n) % n
            if h3(k, 6) % 3 == 0: continue                    # some locks lie smooth
            c = tuple(int(v) for v in out[y, x, :3])
            if p == 0 and i in (1, 2): c = shade(c, .72)                       # the shadow under the lock above
            elif p == 1 and i in (1, 2): c = tuple(min(255, int(v*1.14 + 6)) for v in c)    # its tip, catching the light
            elif i == 3 and p < n//2: c = shade(c, .9)
            out[y, x, :3] = c
    def quilt(target, source, ph=9, pw=7, tries=60, salt=0, k=.9):
        """the back laid in the figure's own texture: patches of the front's fur, feathers or sealskin (pixels where
        source is set) copied over the target, each from about the same height so the front's light runs on, chosen
        among a few by how whole they are, overlapping so no seam runs straight; a step into shade from behind"""
        S = source & op; ys_, xs_ = np.nonzero(S)
        if not len(ys_): return
        ty, tx = np.nonzero(target & op)
        if not len(ty): return
        src = f.copy(); y0t, y1t, x0t, x1t = ty.min(), ty.max(), tx.min(), tx.max(); n = 0
        for py in range(y0t - ph//3, y1t + 1, ph*2//3):
            for px_ in range(x0t - pw//3, x1t + 1, pw*2//3):
                n += 1; best = None
                for t in range(tries):
                    j = h3(py, px_, t, salt) % len(ys_); sy, sx = ys_[j] - ph//2, xs_[j] - pw//2
                    if abs(sy - py) > h*.12: continue
                    cov = S[max(0, sy):sy + ph, max(0, sx):sx + pw].sum()
                    if best is None or cov > best[0]: best = (cov, sy, sx)
                if not best: continue
                _, sy, sx = best; jy, jx = h3(n, 1) % 3 - 1, h3(n, 2) % 3 - 1
                for dy in range(ph):
                    for dx in range(pw):
                        yy, xx, vy, vx = py + dy + jy, px_ + dx + jx, sy + dy, sx + dx
                        if 0 <= yy < H and 0 <= xx < W and 0 <= vy < H and 0 <= vx < W and target[yy, xx] and op[yy, xx] and S[vy, vx]:
                            out[yy, xx, :3] = shade(tuple(int(v) for v in src[vy, vx, :3]), k)
    def oval(yc, xc, ry, rx):
        yy, xx = np.mgrid[0:H, 0:W]; return ((yy - yc)/max(1, ry))**2 + ((xx - xc)/max(1, rx))**2 <= 1
    face = np.zeros_like(op); fyc = top + (hz - top)*.6; fry = max(2, (hz - top)*.45)
    for y in range(H):
        for x in range(W):
            if not op[y, x] or keep[y, x] or y < top: continue
            c = col(y, x)
            if rec.get('light'): out[y, x, :3] = tuple(int(c[i]*.74 + deep[i]*.26) for i in range(3)); continue    # its light dimmer from behind
            if y < hz and abs(x - hcx) <= hw + 1:                 # the back of the head: no face, its hair, hood, helm or fur
                out[y, x, :3] = shade(c, .86)
                if (skin(c) or bright(c)) and ((y - fyc)/fry)**2 + ((x - hcx)/(hw*.6))**2 <= 1: face[y, x] = True
            elif bright(c) and not wing(x) and abs(x - cx) < half*.5 and not rec.get('core'): out[y, x, :3] = BR[1]    # a buckle or clasp gone
            else: out[y, x, :3] = shade(c, .76 if wing(x) else .84)
    if rec.get('light'):
        fy = top + (hz - top)*.55; mend(oval(fy, hcx, (hz - top)*.5, hw*.7), straight=False)      # the face
        sy = [(lum(col(y, x)), y, x) for y in range(hz, y0 + int(h*.5)) for x in range(int(hcx - hw), int(hcx + hw) + 1) if 0 <= x < W and op[y, x]]
        if sy: _, by, bx = max(sy); r = max(2, int(hw*.45)); mend(oval(by, bx, r, r), straight=False)     # the star at its heart
    # the back of the body: the cloak, fur or gown seen from behind, built as cloth hangs: folds running down from the
    # shoulders, each lit on its left and shaded on its right, widening and deepening towards the hem; the figure's own
    # edge (two pixels of its side material) kept, so the back sits inside its own silhouette
    if rec['head'] in ('hair', 'hood', 'fur') and not rec.get('light'):
        CR = ramp(base(body_cols)); yb = y0 + int(h*rec.get('hem', .9)); zone = np.zeros_like(op)
        for y in range(hz + 2, yb):
            xs_ = [x for x in range(W) if op[y, x] and not keep[y, x] and not wing(x)]
            if not xs_: continue
            l, r = min(xs_) + 2, max(xs_) - 2; t = (y - hz)/max(1, yb - hz)
            for x in range(l, r + 1):
                if not op[y, x] or keep[y, x] or wing(x): continue
                if rec.get('mat') == 'fur': zone[y, x] = True; continue
                k = int((x - cx + 40)//3.5); fw = 3 + h3(k, 1) % 3 + 2*t
                ph = (x - cx)/fw + .1*np.sin(y*.15 + k)
                lit = np.cos(ph*2*np.pi); i = 2 - (lit > .8) + (lit < -.75) + (t > .65) + ((x - l) > .82*(r - l))
                out[y, x, :3] = CR[min(4, max(0, i))]
        if zone.any():
            side = np.zeros_like(op)
            for y in range(hz, y1 + 1):
                for x in range(W):
                    if op[y, x] and not keep[y, x] and not wing(x) and abs(x - cx) >= half*rec.get('side', .42) and not bright(col(y, x)): side[y, x] = True
            quilt(zone, side, ph=16, pw=10, salt=1, k=.93)      # a fur or feathered mantle: its locks grown down from the shoulders' own
    # the hair's fall down the back: lock by lock, longest at the middle, shorter to the sides, each its own length;
    # a shadow at its sides where it lies over the cloak
    if rec.get('hair') and not rec.get('light') and rec['head'] != 'helm':
        hb = hz + h*rec['hair']*.8; fall = np.zeros_like(op); fw = hw*.85
        for x in range(int(hcx - fw), int(hcx + fw) + 1):
            if x < 0 or x >= W: continue
            k, _, _ = lock(x); d = abs(x - hcx)/fw; L = hz + (hb - hz)*(1 - .8*d*d)*(.75 + .25*(h3(k, 7) % 5)/4) - (h3(k, 9) % 3)
            for y in range(hz - 1, int(L)):
                if 0 <= y < H and op[y, x] and not keep[y, x] and not wing(x): fall[y, x] = True
        mend(face, straight=False); mane = np.zeros_like(op)
        for y in range(top, min(H, hz + int(h*.3))):
            for x in range(W):
                if op[y, x] and not keep[y, x] and not wing(x) and hw*.55 <= abs(x - hcx) <= hw*1.7 and not bright(col(y, x)): mane[y, x] = True
        quilt(fall, mane, ph=14, pw=6, salt=3, k=.92)
        for y in range(H):
            for x in range(1, W - 1):
                if op[y, x] and not fall[y, x] and (fall[y, x - 1] or fall[y, x + 1] or (y > 0 and fall[y - 1, x])):
                    out[y, x, :3] = shade(tuple(int(v) for v in out[y, x, :3]), .72)
    elif face.any(): mend(face)
    # the Shardborn's spine: a ridge of crystal plates down the middle, each lit on its upper left and shaded below
    if rec.get('spine'):
        y = hz + 1
        while y < y0 + int(h*.8):
            for dy in range(3):
                w = 2 - dy
                for dx in range(-w, w + 1):
                    x = int(cx + dx)
                    if 0 <= x < W and 0 <= y + dy < H and op[y + dy, x]: out[y + dy, x, :3] = BR[0] if (dx < 0 or dy == 0) else BR[2]
            y += 4
    # the light from behind: a lit rim along the upper-left edge, the far edge in deep shade
    for y in range(H):
        for x in range(W):
            if not op[y, x] or keep[y, x] or y < top or rec.get('light'): continue
            if (y == 0 or not op[y - 1, x]) or (x == 0 or not op[y, x - 1]):
                R = HR if y < hz else BR; out[y, x, :3] = R[0] if y < hz + 3 else R[1]
            elif x + 1 < W and not op[y, x + 1]: out[y, x, :3] = shade(tuple(int(v) for v in out[y, x, :3]), .8)
    return out
