# The great beasts' modelling kit (iq-m5-333b; the user, 24 Nov: the Thornback "is ugly"). Each beast and giant is built
# as a real body is built, in three dimensions: tubes of varying girth along a spine of points (a barrel of ribs, a neck,
# a skull, jointed legs), balls, and flat plates (wings, ears, fins, scutes), then seen through a camera at its own turn:
# the beasts side-on with a quarter-turn towards the eye (and from behind, the rump towards the eye, walking away up the
# screen), the giants face on and from behind. One sun from the upper left in screen space (the world's one light);
# every pixel lit in four bands of a hue-shifted ramp (warm lights, cool darks, never black), its normal from the part's
# own shape; texture only a step along the ramp (fur, shag, scales, plates, bark, crust, stone, bone), never a new colour;
# a part behind another darkened a step where they meet (a one-sided seam); a top edge catching the light; a cool bounce
# along the shaded edge; a coloured outline from what it wraps (lighter above, darker below); emissives (eyes, embers,
# fire in cracks) outside the ramps and never outlined. Pure Python and Pillow; deterministic (hashes, no random).
# Used by tools/art/beasts333b.py.
import math
from PIL import Image

def rgb(h):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
def hexs(c): return '#%02x%02x%02x' % c

SUN = (-.55, -.62, .56)
_l = math.sqrt(sum(v*v for v in SUN)); SUN = tuple(v/_l for v in SUN)
CUT = (.5, .2, -.14)                       # the bands' edges: lit, mid, shade, deep

def hsh(x, y, s=0):
    v = (int(x)*374761393 + int(y)*668265263 + int(s)*2147483647) & 0xffffffff; v = (v ^ (v >> 13))*1274126177 & 0xffffffff; return (v ^ (v >> 16)) & 0xffff

class Model:
    def __init__(m): m.parts = []; m.glows = []; m.marks = []; m.eyes = []
    def tube(m, pts, ramp, **kw):
        """pts [(x, y, z, r), ...] in the model's space: x forward, y up, z towards the near side"""
        P = dict(kind='tube', pts=pts, ramp=ramp); P.update(kw); P['id'] = len(m.parts); m.parts.append(P); return P
    def ball(m, x, y, z, r, ramp, **kw): return m.tube([(x, y, z, r)], ramp, **kw)
    def plate(m, pts, ramp, **kw):
        """a flat polygon [(x, y, z), ...] (a wing's membrane, an ear, a fin, a scute)"""
        P = dict(kind='plate', pts=pts, ramp=ramp); P.update(kw); P['id'] = len(m.parts); m.parts.append(P); return P
    def glow(m, x, y, z, col, on=None): m.glows.append((x, y, z, col, on))
    def eye(m, x, y, z, iris, brow='#1c1418', look=1):
        """an eye stamped where it shows on the surface: a heavy brow above, a dark socket behind, the iris lit (two
        pixels, the nearer a highlight), a shadow under it; look: 1 forward (screen right), -1 back"""
        m.eyes.append((x, y, z, iris, brow, look))
    def mark(m, pts, col, part=None, glow=False, w=0):
        """a line drawn on a part's visible surface (a scar, a crack, a stripe); glow: an emissive (fire in a crack)"""
        m.marks.append((pts, col, part, glow, w))

class View:
    def __init__(v, yaw=0., pitch=.32, k=1.):
        v.k = k; v.cy, v.sy, v.cp, v.sp = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch)
    def p(v, x, y, z):
        x, y, z = x*v.k, y*v.k, z*v.k; X = x*v.cy + z*v.sy; Z = -x*v.sy + z*v.cy
        return (X, -y*v.cp + Z*v.sp, Z*v.cp + y*v.sp)              # screen x, screen y (down), depth (towards the eye)
    def n(v, nx, ny, nz):                                           # a model direction into the view's (y down)
        X = nx*v.cy + nz*v.sy; Z = -nx*v.sy + nz*v.cy
        return (X, -ny*v.cp + Z*v.sp, Z*v.cp + ny*v.sp)

def _inpoly(pts, x, y):
    n = len(pts); j = n - 1; c = False
    for i in range(n):
        xi, yi = pts[i][0], pts[i][1]; xj, yj = pts[j][0], pts[j][1]
        if ((yi > y) != (yj > y)) and x < (xj - xi)*(y - yi)/((yj - yi) or 1e-9) + xi: c = not c
        j = i
    return c

def _prep(m, V, ox, oy):
    out = []
    for P in m.parts:
        Q = dict(P)
        if P['kind'] == 'tube':
            pr = [V.p(x, y, z) for (x, y, z, r) in P['pts']]
            Q['sp'] = [(a[0] + ox, a[1] + oy, a[2], P['pts'][i][3]*V.k) for i, a in enumerate(pr)]
            L = 0.
            for i in range(len(Q['sp']) - 1): L += math.hypot(Q['sp'][i + 1][0] - Q['sp'][i][0], Q['sp'][i + 1][1] - Q['sp'][i][1])
            Q['len'] = max(L, 1.)
            xs = [a[0] for a in Q['sp']]; ys = [a[1] for a in Q['sp']]; rr = max(a[3] for a in Q['sp'])
            Q['bb'] = (min(xs) - rr - 1, min(ys) - rr - 1, max(xs) + rr + 1, max(ys) + rr + 1)
        else:
            pr = [V.p(*q) for q in P['pts']]; sp = [(a[0] + ox, a[1] + oy, a[2]) for a in pr]; Q['sp'] = sp
            a, b, c = sp[0], sp[1], sp[2]
            u = (b[0] - a[0], b[1] - a[1], b[2] - a[2]); w = (c[0] - a[0], c[1] - a[1], c[2] - a[2])
            n = (u[1]*w[2] - u[2]*w[1], u[2]*w[0] - u[0]*w[2], u[0]*w[1] - u[1]*w[0]); ln = math.sqrt(sum(k*k for k in n)) or 1
            n = tuple(k/ln for k in n)
            if n[2] < 0: n = tuple(-k for k in n)
            Q['nrm'] = n; Q['pl'] = (n, n[0]*a[0] + n[1]*a[1] + n[2]*a[2])
            xs = [q[0] for q in sp]; ys = [q[1] for q in sp]; Q['bb'] = (min(xs) - 1, min(ys) - 1, max(xs) + 1, max(ys) + 1)
        out.append(Q)
    return out

def _hit(Q, px, py):
    b = Q['bb']
    if px < b[0] or px > b[2] or py < b[1] or py > b[3]: return None
    if Q['kind'] == 'tube':
        sp = Q['sp']; best = None; acc = 0.
        if len(sp) == 1:
            cx, cy, cz, r = sp[0]; d = math.hypot(px - cx, py - cy)
            if d > r: return None
            nz = math.sqrt(max(0., 1 - (d/r)**2)); return (cz + nz*r*Q.get('zs', 1), (px - cx)/r, (py - cy)/r, nz, .5, (px - cx)/r)
        for i in range(len(sp) - 1):
            ax, ay, az, ar = sp[i]; bx, by, bz, br = sp[i + 1]; dx, dy = bx - ax, by - ay; l2 = dx*dx + dy*dy
            seg = math.sqrt(l2)
            if l2 < 1e-6: t = 0.
            else: t = max(0., min(1., ((px - ax)*dx + (py - ay)*dy)/l2))
            cx, cy, cz, r = ax + dx*t, ay + dy*t, az + (bz - az)*t, ar + (br - ar)*t
            d = math.hypot(px - cx, py - cy)
            if d <= r and r > .3:
                nz = math.sqrt(max(0., 1 - (d/r)**2)); z = cz + nz*r*Q.get('zs', 1)
                side = ((px - ax)*dy - (py - ay)*dx)/(seg or 1)/r
                if best is None or z > best[0]: best = (z, (px - cx)/r, (py - cy)/r, nz, (acc + seg*t)/Q['len'], side)
            acc += seg
        return best
    if not _inpoly(Q['sp'], px, py): return None
    n, d = Q['pl']
    z = (d - n[0]*px - n[1]*py)/n[2] if abs(n[2]) > .05 else Q['sp'][0][2]
    tn = Q.get('tilt')
    nn = n
    if Q.get('curve'):                                              # a membrane sags between its ribs: its normal leans with the hash of its folds
        k = Q['curve']; nn = (n[0] + k*math.sin(px*.7 + py*.3), n[1], n[2])
    return (z + Q.get('lift', 0), nn[0], nn[1], nn[2], (py - Q['bb'][1])/max(1, Q['bb'][3] - Q['bb'][1]), (px - Q['bb'][0])/max(1, Q['bb'][2] - Q['bb'][0]))

def _band(nx, ny, nz):
    v = nx*SUN[0] + ny*SUN[1] + nz*SUN[2]
    return 0 if v > CUT[0] else 1 if v > CUT[1] else 2 if v > CUT[2] else 3, v

def _tex(Q, x, y, t, s, b, nx, ny):
    k = Q.get('tex'); sd = Q.get('seed', Q['id']*7 + 3); L = Q.get('len', 20)
    if not k: return 0
    if k in ('fur', 'bristle', 'shag'):                             # hair in locks and tufts: a lock's pointed tip a step darker under it,
        # its root lit; fur short, bristle raked back, shag long locks hanging
        cw, ch, sl = {'fur': (4.0, 3.4, .55), 'bristle': (3.4, 3.8, .9), 'shag': (3.2, 8.0, .1)}[k]
        X = x + y*sl; col = int(X // cw); off = (hsh(col, 7, sd) % 100)/100.*ch
        Y = y + off; row = int(Y // ch); fx = (X % cw)/cw; fy = (Y % ch)/ch
        tipx = .5 + ((hsh(col, row, sd) % 5) - 2)*.1; on = hsh(col, row, sd + 5) % 3
        if k == 'shag':                                             # a lock: the dark parting down its lower half, a lit strand down its upper
            if abs(fx - tipx) < .2 and fy > .42 and b < 3: return 1
            if abs(fx - (tipx + .5) % 1) < .18 and fy < .5 and b in (1, 2) and ny < .45: return -1
            return 0
        if on == 0: return 0
        if fy > .66 + .5*abs(fx - tipx) and abs(fx - tipx) < .3 and b < 3: return 1
        if fy < .28 and abs(fx - .5) < .2 and b in (1, 2) and ny < .45: return -1
        return 0
    if k == 'scale':                                                # overlapping scales in staggered rows: each row's lower edge a step darker
        u = t*L/2.6; row = int((s + 1)*Q.get('rows', 4)); u2 = u + (row % 2)*.5
        fu = u2 - int(u2); fs = (s + 1)*Q.get('rows', 4) - row
        return 1 if (fs > .8 and fu > .35 or fu > .86) and b < 3 else -1 if fu < .16 and fs < .35 and b in (1, 2) else 0
    if k == 'plates':                                               # belly plates across the tube
        u = t*L/Q.get('step', 3.)
        return 1 if u - int(u) > .74 and b < 3 else 0
    if k == 'bark':                                                 # furrowed bark running along the limb
        w = int((s + 1)*4.5); h = hsh(w, int(t*L/5), sd) % 4
        return 1 if (w % 2 == 0 and h != 0) and b < 3 else -1 if h == 3 and b in (1, 2) and w % 2 else 0
    if k == 'crust' or k == 'stone':                                # irregular cells of crust or stone (jittered points), dark joints between
        cs = 4.6 if k == 'crust' else 6.0
        gx, gy = x/cs, y/cs; ix, iy = int(math.floor(gx)), int(math.floor(gy)); d1 = d2 = 9.
        for jx in (-1, 0, 1):
            for jy in (-1, 0, 1):
                cx, cy = ix + jx, iy + jy; px = cx + (hsh(cx, cy, sd) % 100)/100.; py = cy + (hsh(cx, cy, sd + 1) % 100)/100.
                d = math.hypot(gx - px, gy - py)
                if d < d1: d1, d2 = d, d1
                elif d < d2: d2 = d
        e = d2 - d1
        return 1 if e < .16 and b < 3 else -1 if d1 < .22 and b in (1, 2) and ny < .3 else 0
    if k == 'bone':                                                 # smooth bone, a pore here and there
        return 1 if hsh(int(x), int(y), sd) % 23 == 0 and b < 3 else 0
    if k == 'feather':                                              # feathers in rows, their tips a step darker
        u = t*L/2.4; row = int((s + 1)*3); fu = (u + (row % 2)*.5) % 1
        return 1 if fu > .76 and b < 3 else -1 if fu < .18 and b in (1, 2) else 0
    if k == 'chitin':                                               # glossy plates: a band across every few pixels
        u = t*L/Q.get('step', 4.)
        return 1 if u - int(u) > .8 and b < 3 else -1 if u - int(u) < .15 and b == 1 else 0
    if k == 'metal':                                                # riveted plates
        u = t*L/5.; return 1 if u - int(u) > .86 and b < 3 else 0
    return 0

def render(m, V, W, H, ax, ay, centre=True, bottom=None, fit=False, place=None):
    """the model seen through the view onto a W x H canvas whose feet are at (ax, ay); returns an RGBA image"""
    # lay it out once on a roomy canvas to find its extent, then place it with its lowest pixel on the anchor's row
    pre = _prep(m, V, 0, 0)
    xs0 = min(Q['bb'][0] for Q in pre); xs1 = max(Q['bb'][2] for Q in pre); ys1 = max(Q['bb'][3] for Q in pre)
    ys1 = max([Q['bb'][3] for Q in pre if Q.get('solid', 1)] or [ys1])      # the feet among the solid parts (a flame licking lower is no foot, iq-m5-350)
    # the exact lowest and the horizontal middle from a coarse scan
    lo, lx0, lx1 = -1e9, 1e9, -1e9
    for y in range(int(ys1) - 12, int(ys1) + 1):
        for x in range(int(xs0), int(xs1) + 1):
            if any(_hit(Q, x + .5, y + .5) for Q in pre if Q.get('solid', 1)): lo = max(lo, y)
    for Q in pre:
        pass
    oy = (bottom if bottom is not None else ay) - lo
    ys0 = min(Q['bb'][1] for Q in pre) + 1
    if ys0 + oy < -.5 or xs1 - xs0 - 2 > 2*min(ax, W - ax) + 1:
        if fit: return None
        print('  overflow', m.__dict__.get('name'), round(ys0 + oy, 1), round(xs1 - xs0 - 2, 1), 'of', W)
    ox = ax - (xs0 + xs1)/2 if centre else ax
    if m.__dict__.get('ox') is not None: ox = ax + m.ox
    if place: ox, oy = place                                   # another model's placement (R7b: a layer cut from a figure lines up with it)
    m.place = (ox, oy)
    Q = _prep(m, V, ox, oy)
    zb = {}; pid = {}; info = {}
    for y in range(H):
        for x in range(W):
            best = None
            for P in Q:
                h = _hit(P, x + .5, y + .5)
                if h and (best is None or h[0] > best[0][0]): best = (h, P)
            if best: zb[(x, y)] = best[0][0]; pid[(x, y)] = best[1]; info[(x, y)] = best[0]
    col = {}; glow = set()
    for (x, y), h in info.items():
        P = pid[(x, y)]; z, nx, ny, nz, t, s = h
        b, v = _band(nx, ny, nz); b += P.get('dark', 0)
        b += _tex(P, x, y, t, s, b, nx, ny)
        # a part behind another, where the nearer one's edge crosses it: a step darker (the seam)
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            q = (x + dx, y + dy)
            if q in pid and pid[q] is not P and zb[q] - z > P.get('seam', 1.6) and not P.get('noseam'): b += 1; break
        # the top edge catching the light; the shaded edge with a cool bounce off the ground
        up = (x, y - 1)
        if (up not in pid or zb[up] < z - 3) and ny < .35 and b > 0 and not P.get('norim'): b -= 1
        rt = (x + 1, y)
        if (rt not in pid or zb[rt] < z - 3) and nx > .55 and b >= 3 and not P.get('norim'): b = 2
        if P.get('under') and ny > P['under'][1]: ramp = P['under'][0]
        elif P.get('top') and ny < P['top'][1]: ramp = P['top'][0]
        else: ramp = P['ramp']
        if P.get('tip') and P['tip'](x, y, t, s): ramp = P['tipramp']
        b = max(0, min(len(ramp) - 1, b))
        if P.get('hi') and v > .86: c = rgb(P['hi'])
        else: c = rgb(ramp[b])
        col[(x, y)] = c
        if P.get('emit'): glow.add((x, y))
    # a membrane lit through at its free edge (a wing against the light): the edge's own warm tones, two pixels deep
    for (x, y), P in pid.items():
        e = P.get('edge')
        if not e: continue
        d = 9
        for dx in (-2, -1, 0, 1, 2):
            for dy in (-2, -1, 0, 1, 2):
                if (x + dx, y + dy) not in pid and abs(dx) + abs(dy) <= 2: d = min(d, abs(dx) + abs(dy))
        if d <= 2 and y < P.get('edgebelow', 1e9): col[(x, y)] = rgb(e[0] if d == 1 else e[1])
    # marks on the surface
    for (pts, mc, part, gl, w) in m.marks:
        sp = [V.p(*p) for p in pts]; sp = [(a[0] + ox, a[1] + oy, a[2]) for a in sp]
        for i in range(len(sp) - 1):
            a, b2 = sp[i], sp[i + 1]; n = max(1, int(math.hypot(b2[0] - a[0], b2[1] - a[1])*1.4))
            for k in range(n + 1):
                X = int(a[0] + (b2[0] - a[0])*k/n); Y = int(a[1] + (b2[1] - a[1])*k/n); Z = a[2] + (b2[2] - a[2])*k/n
                for (X2, Y2) in ((X, Y),) + (((X, Y + 1),) if w else ()):
                    if (X2, Y2) not in pid: continue
                    if part is not None and pid[(X2, Y2)]['id'] != part['id']: continue
                    if part is None and zb[(X2, Y2)] > Z + 2.5: continue
                    col[(X2, Y2)] = rgb(mc)
                    if gl: glow.add((X2, Y2))
    for (x3, y3, z3, iris, brow, look) in m.eyes:
        X, Y, Z = V.p(x3, y3, z3); X, Y = int(round(X + ox)), int(round(Y + oy))
        if (X, Y) not in pid or zb[(X, Y)] > Z + 2.5: continue
        def put(px, py, c, g=False):
            if (px, py) in pid: col[(px, py)] = rgb(c); (glow.add((px, py)) if g else glow.discard((px, py)))
        for dx in (-1, 0, 1, 2): put(X + dx*look - (1 if look < 0 else 0)*0, Y - 1, brow)
        put(X - look, Y, brow); put(X, Y, iris, True); put(X + look, Y, '#fff6e0', True); put(X, Y + 1, brow); put(X + look, Y + 1, brow)
    for (x3, y3, z3, gc, on) in m.glows:
        X, Y, Z = V.p(x3, y3, z3); X, Y = int(X + ox), int(Y + oy)
        if (X, Y) in pid and (on is None or pid[(X, Y)]['id'] == on['id']) and zb[(X, Y)] <= Z + 2.5:
            col[(X, Y)] = rgb(gc); glow.add((X, Y))
    # the coloured outline: each outline pixel a deep shade of what it wraps, lighter above, darker below
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); add = []
    for y in range(H):
        for x in range(W):
            if (x, y) in col: continue
            best = None
            for dx, dy, k in ((0, 1, .62), (1, 0, .5), (-1, 0, .5), (0, -1, .4)):
                q = (x + dx, y + dy)
                if q not in col or q in glow: continue
                r, g, b = col[q]; lum = r*.3 + g*.59 + b*.11
                if best is None or lum < best[0]: best = (lum, r, g, b, k)
            if best:
                _, r, g, b, k = best; add.append(((x, y), (int(r*k*.55 + 22), int(g*k*.5 + 14), int(b*k*.5 + 16))))
    for (x, y), c in list(col.items()) + add: im.putpixel((x, y), c + (255,))
    if m.__dict__.get('split'):                              # the pixels of the parts in m.split (by id) taken out into m.split_im (R7b)
        im2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); own = lambda q: q in pid and pid[q]['id'] in m.split
        for (x, y), c in list(col.items()):
            if own((x, y)): im2.putpixel((x, y), c + (255,))
        for (x, y), c in add:
            if any(own((x + dx, y + dy)) for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1))): im2.putpixel((x, y), c + (255,))
        m.split_im = im2
    # inner contour: where a nearer part's edge lies over a farther one by a wide depth step, a darker line on the far side
    return im

def sheet(items, scale=4, bg=(74, 96, 58)):
    """items [(image, label)], side by side, enlarged"""
    W = sum(im.width + 6 for im, _ in items) + 6; H = max(im.height for im, _ in items) + 12
    s = Image.new('RGBA', (W, H), bg + (255,)); x = 6
    for im, _ in items: s.alpha_composite(im, (x, H - 6 - im.height)); x += im.width + 6
    return s.resize((W*scale, H*scale), Image.NEAREST)
