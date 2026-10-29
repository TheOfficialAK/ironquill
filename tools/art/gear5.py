# Gear v5 (the user's feedback, 30 Oct, point 12): weapons, off-hands, armour and item icons redone.
# Exec'd last by sprites.py so every older sprite keeps its place in the atlas (the new ones are packed below).
# Every in-hand layer is a 26x40 canvas anchored at (13, 34) like the heroes (heroes4.py), so layers stack and flip
# together and the hero page's paper doll (which draws whole layers) lines up.
#   hw_<cls>_<kind>_<variant>_<mat>_<band>   weapon in hand: variant from the item's base name (Longsword, Bearded
#                                            Axe, Recurve, Crook, Flail...), material from its rarity, band from its power
#   hw_<cls>_u_<unique>_<rar>                a legendary or ancestral weapon: its own design (Emberwake, Kingsbane...)
#   ho_<cls>_<kind>_<variant>_<mat>_<band>   off-hand (shields, tomes; the ranger's quiver on the back)
#   ho_<cls>_u_<unique>_<rar>                a unique off-hand (Wall of Saint Orra, the Unwritten Page, the Endless Quiver)
#   ha_<cls>_<rar>_<band>                    armour by tier over the body: pauldrons, mantles, collars, stoles, capes
#   hh_<cls>_<rar>_3                         the finest helms (band 3)
#   ic_<key>_<mat> / ic_u_<unique>_<rar>     item icons by base, material and unique
# Materials by rarity: com rusted iron and old wood; unc plain iron; rar polished blued steel with silver; epi bright steel
# with gold trim, a gem and violet runes; leg (uniques) gilded with ember runes; anc (uniques) blackened steel, red gold
# and crimson runes. Bands by item power: 1 under 180, 2 under 480, 3 from 480 (about level 34 and level 78).
# Glowing pixels (runes, orbs, gems on the finest pieces) take no outline.
G5 = {
 'com': dict(m=['#d0ccc4', '#a29c92', '#726c64', '#4a4640'], t=['#b89a6a', '#8a6e46', '#5e4a30'], g=None, w=['#a07e56', '#76593a', '#4e3a26'], h=['#6e5038', '#4c3624'], s='#c4b89a', c=['#e0d6bc', '#b8ab8c'], orb=['#f0c080', '#b8702e'], r=None, rust='#a0582e'),
 'unc': dict(m=['#f0f3f7', '#bcc4ce', '#848e9c', '#555d6b'], t=['#aab2be', '#7a828e', '#535a66'], g=['#f0e6d0', '#b0a488'], w=['#b88a5c', '#8c643e', '#604228'], h=['#8e5a34', '#62391f'], s='#ddd6c4', c=['#f2ead6', '#c8bea8'], orb=['#ffe08a', '#f08a2a'], r=None),
 'rar': dict(m=['#ffffff', '#d4e6fa', '#8eaad4', '#526c98'], t=['#f6f8fc', '#c2cada', '#8a94a8'], g=['#c6ecff', '#3a8ae0'], w=['#7a6c84', '#564c62', '#383042'], h=['#3e5a9a', '#283c6a'], s='#eef4ff', c=['#f4f0e4', '#c8c4b4'], orb=['#d4f2ff', '#4aa8ff'], r='#a8deff'),
 'epi': dict(m=['#ffffff', '#eceef6', '#b0b8cc', '#6c7490'], t=['#fff4b0', '#f8cc50', '#c08a1c'], g=['#f6d6ff', '#a850e8'], w=['#ecdcbc', '#c4a87e', '#8c7050'], h=['#7a2c9a', '#4e1a66'], s='#f6e8ff', c=['#fff8e8', '#d8cbb0'], orb=['#f8dcff', '#b060ff'], r='#e6b0ff'),
 'leg': dict(m=['#fff8e0', '#f6dc98', '#cc9c4c', '#80581e'], t=['#fff4b0', '#f8cc50', '#d0941e'], g=['#fff2a8', '#f09030'], w=['#8a5a34', '#663e22', '#432614'], h=['#a83a1a', '#6e2010'], s='#fff0c0', c=['#fffae8', '#e8d8b0'], orb=['#fff6c0', '#ffb040'], r='#ffc860'),
 'anc': dict(m=['#e4dce8', '#9c92aa', '#625872', '#36303f'], t=['#ffd8a8', '#e8783e', '#a03424'], g=['#ffc0b0', '#e02840'], w=['#4a3440', '#34242e', '#20161e'], h=['#8a1a2a', '#560e1a'], s='#ffd0c0', c=['#fff0e0', '#e0c8b0'], orb=['#ffd8c8', '#ff4040'], r='#ff6a4a')
}
G5['com']['f'] = ['#b08c62', '#8a6a46', '#64492e', '#40301e']           # a plain wooden board
for _k in ('unc', 'rar', 'epi', 'leg', 'anc'): G5[_k]['f'] = OUTFIT['knight'][_k]
MATS4 = ['com', 'unc', 'rar', 'epi']

class Pen:
    """paints by role on a sprite: m metal, t trim, g gem, w wood, h grip, s string, c cream (pages), f field (shield
    face, cover), o orb, r rune (glows); a trailing digit picks the shade. tmpl: template rows (y + OY) as heroes4."""
    def __init__(p, s, mat, tmpl=True): p.s, p.M, p.mat, p.oy = s, G5[mat], mat, (OY if tmpl else 0)
    def col(p, role):
        if role.startswith('#'): return role
        k, i = role[0], int(role[1:] or 0) if len(role) > 1 else 0
        M = p.M
        if k == 'm': return M['m'][i]
        if k == 't': return M['t'][i]
        if k == 'g': return (M['g'] or M['t'])[i]
        if k == 'w': return M['w'][i]
        if k == 'h': return M['h'][i]
        if k == 's': return M['s']
        if k == 'c': return M['c'][i]
        if k == 'f': return M['f'][i]
        if k == 'o': return M['orb'][i]
        if k == 'r': return M['r'] or M['t'][0]
        if k == 'x': return M.get('rust') or M['m'][2]
        return role
    def p(p, x, y, role, glow=False):
        x, y = int(round(x)), int(round(y)) + p.oy
        if not (0 <= x < p.s.w and 0 <= y < p.s.h): return
        p.s.p(x, y, p.col(role))
        if glow: p.s.no.add((x, y))
    def g(p, x, y, role): p.p(x, y, role, True)
    def rect(p, x, y, w, h, role):
        for yy in range(y, y + h):
            for xx in range(x, x + w): p.p(xx, yy, role)
    def ell(p, cx, cy, rx, ry):
        return [(x, y - p.oy) for y in range(p.s.h) for x in range(p.s.w) if ((x + .5 - cx)/rx)**2 + ((y + .5 - cy - p.oy)/ry)**2 <= 1]
    def poly(p, pts):
        pts = [(x, y + p.oy) for (x, y) in pts]; out = []; n = len(pts)
        for y in range(p.s.h):
            for x in range(p.s.w):
                px, py = x + .5, y + .5; ins = False; j = n - 1
                for i in range(n):
                    xi, yi = pts[i]; xj, yj = pts[j]
                    if ((yi > py) != (yj > py)) and (px < (xj - xi)*(py - yi)/(yj - yi + 1e-9) + xi): ins = not ins
                    j = i
                if ins: out.append((x, y - p.oy))
        return out
    def fill(p, pts, ramp, li=0, mid=1, dk=2):
        """light upper-left edge, dark lower-right edge; ramp is a role letter ('m', 'f'...) or a list of colours"""
        P = set(pts)
        for (x, y) in pts:
            up, lf, dn, rt = (x, y - 1) in P, (x - 1, y) in P, (x, y + 1) in P, (x + 1, y) in P
            i = li if (not up or not lf) else dk if (not dn or not rt) else mid
            p.p(x, y, ramp[i] if isinstance(ramp, list) else ramp + str(i))
    def rim(p, pts, role):
        P = set(pts)
        for (x, y) in pts:
            if (x - 1, y) not in P or (x + 1, y) not in P or (x, y - 1) not in P or (x, y + 1) not in P: p.p(x, y, role)

def mask_of(name):
    """the pixels (template coords) a registered sprite covers: back gear is drawn only where the body is not"""
    im = SPR[name][0]; return {(x, y - OY) for y in range(im.height) for x in range(im.width) if im.getpixel((x, y))[3] > 0}

# ------------------------------------------------------------------ swords (the knight; fist at (21, 15), guard on row 14)
def blade_line(pn, hx, hy, Lb, wid, sl, fuller=False, runes=False, edge=None):
    top = None
    for i in range(1, Lb + 1):
        cx = hx + int(i*sl + .35); cy = hy - i; w = wid if i < Lb - 1 else max(1, wid - 1) if i < Lb else 1
        if w == 1: pn.p(cx, cy, 'm0'); top = (cx, cy); continue
        if w == 2: pn.p(cx, cy, 'm0' if i % 5 == 2 else 'm1'); pn.p(cx + 1, cy, 'm2' if i > 2 else 'm3')
        else:
            pn.p(cx - 1, cy, 'm0'); pn.p(cx, cy, 'm2' if fuller and 2 <= i <= Lb - 3 else 'm1'); pn.p(cx + 1, cy, 'm2' if i > 2 else 'm3')
        if edge and i % 2 == 0: pn.g(cx + w - (1 if w == 3 else 0), cy, edge)
        if runes and 3 <= i <= Lb - 3 and i % 2 == 1: pn.g(cx if wid == 2 else cx, cy, 'r')
    return top

def k_sword(pn, var, band):
    hx, hy = 21, 14
    Lb = {'arming': [9, 11, 12], 'long': [11, 13, 15], 'broad': [9, 10, 12]}[var][band - 1]
    wid = 3 if var == 'broad' else 2; sl = .24 if var == 'long' else .3
    blade_line(pn, hx, hy, Lb, wid, sl, fuller=(var == 'broad' and band >= 2) or (var == 'long' and band == 3), runes=pn.mat == 'epi' and band >= 2)
    if pn.mat == 'com':
        for i in (3, 6): pn.p(hx + int(i*sl + .35) + 1, hy - i, 'x')          # rust spots and a notch
    gw = {'arming': [1, 2, 2], 'long': [2, 2, 3], 'broad': [2, 2, 2]}[var][band - 1]
    for dx in range(-gw, gw + 1): pn.p(hx + dx, hy, 't1' if abs(dx) < gw else 't2')
    pn.p(hx, hy, 'g0' if band >= 2 and pn.M['g'] else 't0')
    if band >= 2 and var != 'broad': pn.p(hx - gw, hy - 1, 't1'); pn.p(hx + gw, hy - 1, 't1')            # quillons turned up
    if band == 3 and var == 'arming': pn.p(hx - gw, hy + 1, 't2'); pn.p(hx + gw + 1, hy - 1, 't2')
    if var == 'broad' and band >= 2:                                                                  # a basket guard round the fist
        for (x, y) in ((hx + 2, hy + 1), (hx + 2, hy + 2), (hx + 1, hy + 3)): pn.p(x, y, 't1')
    pn.p(hx, hy + 1, '#929daf'); pn.p(hx - 1, hy + 1, '#c7d0dc')                                        # the gauntlet's fist
    gl = 3 if var == 'long' else 2
    for j in range(2, gl + 1): pn.p(hx, hy + j, 'h0' if j % 2 else 'h1')
    pz = hy + gl + 1
    if band == 1: pn.p(hx, pz, 't2')
    else: pn.p(hx, pz, 'g1' if band == 3 and pn.M['g'] else 't1'); pn.p(hx + 1, pz, 't2'); pn.p(hx - 1, pz, 't2') if band == 3 else None
    if pn.mat == 'epi' and band == 3: pn.g(hx + int(Lb*sl), hy - Lb - 1, 'r')

# ------------------------------------------------------------------ axes (the knight)
def k_axe(pn, var, band):
    top = {1: 4, 2: 2, 3: 1}[band]
    for y in range(top, 19):                                                                          # the haft, leaning back a little
        x = 21 if y >= 10 else 20
        pn.p(x, y, 'w0' if y % 4 == 0 else 'w1'); pn.p(x + 1, y, 'w2')
    pn.p(21, 15, '#929daf'); pn.p(20, 15, '#c7d0dc')                                                   # the fist
    if band >= 2:
        for y in (12, 17): pn.p(21, y, 't1'); pn.p(22, y, 't2')
    pn.p(21, 19, 't1' if band >= 2 else 'w2')
    t = top
    if var == 'war':
        head = pn.poly([(21, t + .5), (24, t - 1.2 if band > 1 else t), (26, t + 2.5), (26, t + 4.5), (24, t + 8.2 if band > 1 else t + 7), (21, t + 6)])
    else:
        head = pn.poly([(21, t), (25, t - .2), (26, t + 2), (24.6, t + 4.4), (23.4, t + 9.6), (22, t + 9.6), (21, t + 6)])
    pn.fill(head, 'm', 1, 1, 2)
    for (x, y) in head:                                                                               # the cutting edge
        if (x + 1, y) not in head: pn.p(x, y, 'm0')
    if pn.mat == 'com':
        for (x, y) in head[::5]: pn.p(x, y, 'x')
    for y in range(t + 1, t + 6): pn.p(20, y, 't2'); pn.p(21, y, 't1')                                # the socket
    if band >= 2:                                                                                     # a back spike
        pn.p(19, t + 3, 'm2'); pn.p(18, t + 3, 'm1'); pn.p(19, t + 2, 'm3')
    if band == 3:
        back = pn.poly([(20, t + 1), (16.5, t - .5), (15.6, t + 3), (16.5, t + 6.5), (20, t + 5)])          # double-bitted
        pn.fill(back, 'm', 0, 1, 2)
        for (x, y) in back:
            if (x - 1, y) not in back: pn.p(x, y, 'm0')
        pn.p(20, t - 1, 'm1'); pn.p(20, t - 2, 'm0'); pn.p(20, t, 't0')                                  # a spike on top
        if pn.M['g']: pn.p(21, t + 3, 'g0')
    if pn.mat == 'epi': pn.g(24, t + 3, 'r'); pn.g(23, t + 5, 'r')

# ------------------------------------------------------------------ bows (the ranger; hand at (20, 15))
def bow_shape(var):
    half = {'long': 16, 'hunt': 11, 'recurve': 13}[var]
    pts = []
    for y in range(15 - half, 15 + half + 1):
        t = (y - 15)/half
        if var == 'recurve':
            x = 22 + round(2.2*(1 - t*t)) - (1 if abs(t) > .7 else 0) + (2 if abs(t) > .93 else 0)
        else: x = 22 + round((1.6 if var == 'long' else 1.8)*(1 - t*t))
        pts.append((x, y, t))
    return pts, half
def r_bow(pn, var, band):
    pts, half = bow_shape(var)
    for (x, y, t) in pts:
        tip = abs(t) > .85
        pn.p(x, y, ('m1' if band >= 2 else 'w1') if tip else 'w0' if abs(t) < .5 and y % 3 == 0 else 'w1')
        if abs(t) < .55: pn.p(x + 1, y, 'w2')
        if band == 3 and abs(t) > .3 and abs(t) < .8 and y % 4 == 0: pn.p(x + 1, y, 't1')          # inlay plates on the belly
    y0, y1 = 15 - half + (1 if var != 'recurve' else 0), 15 + half - (1 if var != 'recurve' else 0)
    sx = 21 if var != 'recurve' else 22
    for y in range(y0, y1 + 1):
        if y not in (14, 15, 16): pn.p(sx, y, 's')                                                   # the string
    for y in (14, 15, 16): pn.p(22, y, 'h0' if band == 1 else 't1'); pn.p(23, y, 'h1' if band == 1 else 't2')    # the grip
    pn.p(20, 15, SKIN2[1]); pn.p(21, 15, SKIN2[2])
    if band >= 2 and pn.M['g']: pn.p(23, 15, 'g0')
    if pn.mat == 'epi' and band >= 2:
        for (x, y, t) in pts:
            if abs(abs(t) - .5) < .05: pn.g(x, y, 'r')
    if pn.mat == 'com': pn.p(pts[len(pts)//4][0], pts[len(pts)//4][1], 'w2')

# ------------------------------------------------------------------ staves, rods and crooks (mage x 21, cleric x 20)
def orb(pn, cx, cy, r, glow):
    for (x, y) in pn.ell(cx, cy, r, r):
        d = ((x + .5 - cx)**2 + (y + .5 - cy)**2)**.5
        pn.p(x, y, 'o0' if d < r*.45 else 'o1', glow)
    pn.p(int(cx - r*.3), int(cy - r*.3), '#ffffff', glow)
def staff(pn, cls, var, band):
    X = 21 if cls == 'mage' else 20; glow = pn.mat in ('rar', 'epi') and band >= 2
    if var == 'rod':
        y0, y1 = 7 - band, 24
        for y in range(y0 + 3, y1 + 1): pn.p(X, y, 'm1' if y % 5 else 't1'); pn.p(X + 1, y, 'm3' if y % 5 else 't2')
        crys = pn.poly([(X + .5, y0 - 2 - band), (X + 2.5 + band*.3, y0 + 1), (X + .5, y0 + 4), (X - 1.5 - band*.3, y0 + 1)])
        for (x, y) in crys: pn.p(x, y, 'o0' if x <= X else 'o1', glow or band == 3)
        pn.p(X - 1, y0 + 3, 't1'); pn.p(X + 2, y0 + 3, 't1'); pn.p(X, y0 + 3, 't0'); pn.p(X + 1, y0 + 3, 't2')
        if band >= 2: pn.p(X - 2, y0, 't1'); pn.p(X + 3, y0, 't1')                                     # claws round the crystal
        if band == 3:
            for (x, y) in ((X - 3, y0 - 3), (X + 4, y0 - 1), (X - 2, y0 + 5)): pn.g(x, y, 'o0')          # floating shards
        pn.p(X, y1 + 1, 't1')
        return
    top = {1: 3, 2: 1, 3: -1}[band]
    wood = 'w' if not (cls == 'cleric' and var == 'staff') else 't'
    for y in range(top + 3, 29):
        gn = var == 'crook' and (y % 6 == 0)
        pn.p(X, y, wood + ('0' if gn else '1')); pn.p(X + 1, y, wood + '2') if y > top + 4 else None
        if gn: pn.p(X - 1, y, wood + '2')                                                            # knots in the wood
    if band >= 2:
        for y in (top + 8, 19): pn.p(X, y, 't0'); pn.p(X + 1, y, 't2')
    if var == 'crook':
        hook = [(X, top + 2), (X, top + 1), (X - 1, top), (X - 2, top - 1), (X - 3, top - 1), (X - 4, top), (X - 4, top + 1), (X - 3, top + 2)]
        for i, (x, y) in enumerate(hook): pn.p(x, y, (wood if cls == 'mage' else 't') + ('1' if i % 3 else '0'))
        if cls == 'cleric':
            for (x, y) in hook[2:6]: pn.p(x, y - 1, 't0') if band == 3 else None
        hang = (X - 3, top + 3)
        if band == 1: pn.p(*hang, 'g0' if pn.M['g'] else 't1')
        else:
            pn.p(hang[0], hang[1], 't2'); orb(pn, hang[0] + .5, hang[1] + 2.2, 1.3 + .3*band, glow or band == 3)
        return
    # a staff: the head
    if cls == 'mage':
        r = 1.9 + .35*band
        for (x, y) in ((X - 2, top), (X + 2, top), (X - 1, top - 2 + (band == 1)), (X + 1, top - 2 + (band == 1))): pn.p(x, y, 't1')
        if band >= 2: pn.p(X - 2, top - 1, 't0'); pn.p(X + 2, top - 1, 't2'); pn.p(X - 3, top - 2, 't1'); pn.p(X + 3, top - 2, 't1')
        orb(pn, X + .5, top - 1.6, r, glow or band == 3)
        if band == 3:
            ring = [(x, y) for (x, y) in pn.ell(X + .5, top - 1.6, r + 2.6, r + 2.6) if ((x + .5 - X - .5)**2 + (y + .5 - top + 1.6)**2)**.5 > r + 1.6]
            for (x, y) in ring[::3]: pn.g(x, y, 'r' if pn.M['r'] else 'o1')
    else:
        r = 1.8 + .4*band
        for (x, y) in pn.ell(X + .5, top - .2, r, r): pn.p(x, y, 'g0' if pn.M['g'] and pn.mat != 'unc' else 't1', glow)
        pn.p(X, top - 1, '#fffbe0', glow)
        rays = [(X + .5, top - r - 1.5), (X - r - 1.2, top - .2), (X + r + 2, top - .2)] + ([(X - r, top - r - .6), (X + r + 1, top - r - .6)] if band >= 2 else [])
        for (x, y) in rays: pn.p(x, y, 't0', band == 3)
        if band == 3:
            for (x, y) in ((X + .5, top - r - 2.5), (X - r - 2.2, top - .2), (X + r + 3, top - .2)): pn.g(x, y, 'r' if pn.M['r'] else 't0')

# ------------------------------------------------------------------ maces and flails (the cleric; hand at (19-20, 20))
def c_mace(pn, var, band):
    X = 20
    if var == 'mace':
        for y in range(11, 22): pn.p(X, y, 'w1' if y % 3 else 'w0')
        if band >= 2: pn.p(X, 13, 't1'); pn.p(X, 21, 't1')
        r = 1.9 + .45*band; cy = 9.4 - .3*band
        head = pn.ell(X + .5, cy, r, r)
        pn.fill(head, 'm', 0, 1, 2)
        if band >= 2:                                                                               # flanges
            for (x, y) in ((X, int(cy - r - .8)), (X - int(r + .8), int(cy)), (X + int(r + .8), int(cy))): pn.p(x, y, 'm1')
            if band == 3:
                for (x, y) in ((X - int(r), int(cy - r + .5)), (X + int(r) + 1, int(cy - r + .5)), (X - int(r) - 1, int(cy) + 1), (X + int(r) + 1, int(cy) + 1)): pn.p(x, y, 'm2')
                pn.p(X, int(cy - r - 1.8), 'm0')
        pn.p(X, int(cy), 'g0' if pn.M['g'] and band >= 2 else 'm3')
        if pn.mat == 'epi': pn.g(X - 1, int(cy) + 1, 'r'); pn.g(X + 1, int(cy) - 1, 'r')
        if pn.mat == 'com': pn.p(X + 1, int(cy) + 1, 'x')
    else:
        for y in range(14, 22): pn.p(X, y, 'w1' if y % 3 else 'w0')
        pn.p(X, 13, 't1'); pn.p(X, 22, 't1')
        r = 1.5 + .4*band; bx, by = 22.6, 6.6 - .4*band
        for i in range(1, 6):                                                                      # the chain
            k = i/6; pn.p(X + (bx - X)*k, 13 - (13 - by - r)*k - 0, 'm2' if i % 2 else 'm1')
        ball = pn.ell(bx, by, r, r); pn.fill(ball, 'm', 0, 1, 2)
        sp = [(bx, by - r - .7), (bx - r - .8, by), (bx + r + .5, by), (bx, by + r + .6)] + ([(bx - r*.8 - .4, by - r*.8 - .4), (bx + r*.8 + .2, by - r*.8 - .4)] if band >= 2 else [])
        for (x, y) in sp: pn.p(x, y, 'm1')
        if pn.M['g'] and band == 3: pn.p(int(bx), int(by), 'g0')
    pn.p(19, 20, SKIN[1]); pn.p(20, 20, SKIN[2])

# ------------------------------------------------------------------ off-hands
SHIELD = {'heater': [(2, 13), (8.5, 13), (8.5, 19), (5.2, 23), (2, 19)], 'kite': [(2, 11.5), (8.5, 11.5), (8.5, 18), (5.2, 25.5), (2, 18)]}
def shield(pn, var, band):
    if var == 'buckler': face = pn.ell(5.3, 17.3, 2.9 + .2*band, 2.9 + .2*band)
    else: face = pn.poly(SHIELD[var])
    pn.fill(face, 'f', 0, 1, 2)
    if pn.mat == 'com':                                                                             # planks
        for (x, y) in face:
            if x % 3 == 1: pn.p(x, y, 'f2')
    pn.rim(face, 'm2' if pn.mat in ('com', 'unc') else 't1')
    xs = [x for (x, y) in face]; ys = [y for (x, y) in face]; cx = (min(xs) + max(xs))//2; cy = (min(ys) + max(ys))//2 - (1 if var != 'buckler' else 0)
    if var == 'buckler' or band == 1:
        pn.p(cx, cy, 'm0'); pn.p(cx + 1, cy, 'm1'); pn.p(cx, cy + 1, 'm2'); pn.p(cx + 1, cy + 1, 'm3')       # a boss
    if band >= 2 and var != 'buckler':                                                              # a charge: a cross, then a cross with a gem
        for y in range(min(ys) + 2, max(ys) - 1): pn.p(cx, y, 't0' if pn.mat != 'unc' else 'm1')
        for x in range(min(xs) + 1, max(xs)): pn.p(x, cy, 't0' if pn.mat != 'unc' else 'm1')
        if band == 3:
            pn.p(cx, cy, 'g0' if pn.M['g'] else 't1')
            for (x, y) in ((min(xs) + 1, min(ys) + 1), (max(xs) - 1, min(ys) + 1)): pn.p(x, y, 't1')
    if band == 3 and var == 'buckler':
        for (x, y) in ((cx - 2, cy), (cx + 3, cy), (cx, cy - 2), (cx, cy + 3)): pn.p(x, y, 't0')
    if pn.mat == 'epi' and band >= 2: pn.g(cx - 1, cy - 1, 'r')
def tome(pn, var, band):
    th = 1 if var == 'tome' else 2
    pn.rect(4, 17, 5, 6, 'f1'); pn.rect(4, 17, 5, 1, 'f0'); pn.rect(4, 22, 5, 1, 'f3')
    pn.rect(9, 17, th, 6, 'c0'); pn.p(9, 22, 'c1')                                                  # the pages' edge
    pn.rect(3, 17, 1, 6, 'f2')                                                                      # the spine
    if var == 'grim' or band >= 2:
        for (x, y) in ((4, 17), (8, 17), (4, 22), (8, 22)): pn.p(x, y, 'm1' if var == 'grim' else 't1')
    pn.p(9 + th, 19, 't1'); pn.p(9 + th, 20, 't2')                                                    # the clasp
    if var == 'grim':
        pn.p(6, 19, 'g0' if pn.M['g'] else 't0', pn.mat in ('rar', 'epi')); pn.p(5, 19, 't2'); pn.p(7, 19, 't2'); pn.p(6, 20, 't2')   # an eye
    else:
        pn.p(6, 19, 't0'); pn.p(6, 20, 't1'); pn.p(5, 20, 't1'); pn.p(7, 20, 't1')                   # a sigil
    if band == 3:
        for (x, y) in ((5, 14), (8, 13), (10, 15)): pn.g(x, y, 'r' if pn.M['r'] else 't0')           # glyphs over the page
def quiver(pn, band, mask, glow=False):
    n = {1: 3, 2: 4, 3: 5}[band]
    q = pn.poly([(3.2, 9), (6.2, 7.5), (8.6, 21), (5.6, 22)])                                       # the quiver, slung behind the back
    for (x, y) in q:
        if (x, y) not in mask: pn.p(x, y, 'w1' if (x + y) % 5 else 'w2')
    for (x, y) in q:
        if (x, y) not in mask and y in (11, 17) and band >= 2: pn.p(x, y, 't1')
    for i in range(n):                                                                            # the arrows over the shoulder
        bx, by = 5.6 - i*.9, 9.6 - (i % 2)*.8
        for j in range(4):
            x, y = round(bx - j*.5), round(by - j)
            if (x, y) not in mask: pn.p(x, y, '#d8ccb0' if not glow else 'r', glow)
        fx, fy = round(bx - 2), round(by - 4)
        fl = ['#c03a3a', '#e8e0cc', '#4a8ae0', '#b060e8'][MATS4.index(pn.mat) if pn.mat in MATS4 else 3]
        for (x, y) in ((fx, fy), (fx, fy - 1), (fx - 1, fy)):
            if (x, y) not in mask: pn.p(x, y, 'r' if glow else fl, glow)

# ------------------------------------------------------------------ armour by tier over the body (chest rarity colours, chest power band)
AR = {'com': ['#cfd4dc', '#a0a8b6', '#727a8a', '#4a505e'], 'unc': ['#f2f5f9', '#c7d0dc', '#929daf', '#636d80'], 'rar': ['#ffffff', '#cfe0f6', '#8ca6cc', '#526a94'],
      'epi': ['#ffffff', '#e6eaf4', '#aab4ca', '#6a7290'], 'leg': ['#fff6d6', '#f2d690', '#c8984a', '#7e561e'], 'anc': ['#cfc6d8', '#8a809a', '#5a5068', '#322b3a']}
TRIM = {'com': ['#a8a090', '#7a7264', '#525046'], 'unc': ['#c7d0dc', '#929daf', '#636d80'], 'rar': ['#f6f8fc', '#c2cada', '#8a94a8'], 'epi': GOLD[:3], 'leg': GOLD[:3], 'anc': ['#ffd8a8', '#e8783e', '#a03424']}
def edge_out(s, body):
    """an outline only where an overlay leaves the body's silhouette (inside it the body's own lines do)"""
    add = []
    for y in range(s.h):
        for x in range(s.w):
            if s.a[y][x] is not None or (x, y - OY) in body: continue
            for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)):
                n = s.get(x + dx, y + dy)
                if n is not None and (x + dx, y + dy) not in s.no and (x + dx, y + dy - OY) not in body:
                    r, g, b = (H(n) if isinstance(n, str) else n)[:3]; add.append((x, y, (int(r*.28 + 26), int(g*.26 + 15), int(b*.25 + 10), 255))); break
    for x, y, c in add: s.a[y][x] = c
def armour(cls, rar, band):
    s = S(HW, H3, False); O = OUTFIT[cls][rar]; A = AR[rar]; Tr = TRIM[rar]; pn = Pen(s, rar if rar in G5 else 'unc')
    body = mask_of(f'hb_{cls}_{rar}')
    if cls == 'knight':
        if band == 3:                                                                               # a cape behind, in the outfit's colour
            for (x, y) in pn.poly([(5.2, 13), (19.8, 13), (21.2, 29), (3.8, 29)]):
                if (x, y) not in body: pn.p(x, y, O[2] if x < 12 else O[3])
        for cx in (7.8, 17.2):                                                                      # pauldrons, rimmed in the set's trim
            p = pn.ell(cx, 12.9, 2.9, 2.0); pn.fill(p, A, 0, 1, 3)
            for (x, y) in p:
                if (x, y + 1) not in p: pn.p(x, y, Tr[1])
            pn.p(int(cx), 11, Tr[0])                                                                 # a raised ridge
            if band == 3:
                pn.p(int(cx) + (-2 if cx < 12 else 2), 11, A[1]); pn.p(int(cx) + (-3 if cx < 12 else 3), 10, Tr[0])   # a flared spike
                for (x, y) in p:
                    if (x, y + 1) not in p: pn.p(x, y + 1, Tr[2])                                    # a second lame
        if band == 3: pn.p(12, 18, Tr[0]); pn.p(13, 18, Tr[1])                                        # belt plate
    elif cls == 'ranger':
        cap = pn.poly([(6.5, 12.4), (18.6, 12.4), (19, 15.6), (15, 14.8), (12.5, 16.4), (10, 14.8), (6, 15.6)])   # a shoulder mantle
        LE = ['#c8a070', '#9a7448', '#6e4e2e', '#4a3220'] if rar in ('com', 'unc') else O
        pn.fill(cap, LE, 0, 1, 2)
        if band == 3:
            for (x, y) in cap:
                if (x, y - 1) not in cap: pn.p(x, y, '#e8dcc4' if x % 2 else '#c8b89a')              # a fur collar
            for y in (15, 16, 17): pn.p(17, y, A[2]); pn.p(18, y, A[1])                               # a bracer on the bow arm
        pn.p(12, 14, Tr[0]); pn.p(13, 14, Tr[1])                                                     # the brooch
        if rar in ('epi', 'leg', 'anc'): pn.p(12, 15, G5[rar]['g'][1] if rar in G5 else Tr[1])
    elif cls == 'mage':
        man = [(x, y) for (x, y) in pn.poly([(7.2, 11.8), (18.4, 11.8), (18.8, 14.6), (13, 15.2), (6.8, 14.6)]) if x <= 10 or x >= 18]   # shoulder pieces either side of the beard
        pn.fill(man, O, 1, 2, 3)
        for (x, y) in man:
            if (x, y + 1) not in man: pn.p(x, y, Tr[1])
        if band == 3:
            for (x, y) in pn.poly([(6, 6), (8.4, 9), (8.4, 12.5), (6, 12)]) + pn.poly([(19.6, 6), (17.2, 9), (17.2, 12.5), (19.6, 12)]):
                if (x, y) not in body: pn.p(x, y, O[1] if x < 12 else O[2])                           # a high collar behind the head
            for y in (20, 22, 24, 26): pn.g(13, y, G5[rar]['r'] if rar in G5 and G5[rar]['r'] else Tr[0])     # runes down the robe
    else:  # cleric
        for (x0, x1) in ((10, 11), (14, 15)):                                                       # the stole, embroidered
            for y in range(13, 25, 2): pn.p(x0, y, Tr[0]);
            pn.p(x0, 25, Tr[1]); pn.p(x1, 25, Tr[1])
        pn.p(12, 14, Tr[0]); pn.p(13, 14, Tr[1]); pn.p(12, 15, Tr[1]); pn.p(13, 15, Tr[2])               # a medallion
        if band == 3:
            for cx in (7.8, 17.2):
                p = pn.ell(cx, 12.8, 2.6, 1.7); pn.fill(p, Tr, 0, 1, 2)
            for (x, y) in pn.ell(12.8, -.6, 6.4, 1.8):                                                # a faint halo behind the head
                d = ((x + .5 - 12.8)/6.4)**2 + ((y + .5 + .6)/1.8)**2
                if d > .45 and (x, y) not in body: pn.g(x, y, '#fff2b0')
    edge_out(s, body)
    return s

def helm3(cls, rar):
    s = S(HW, H3); A = AR[rar]; Tr = TRIM[rar]; pn = Pen(s, rar); g = GEM[rar]
    if cls == 'knight':                                                                             # a crested helm with cheek guards
        hm = [(x, y) for (x, y) in pn.ell(12.8, 4.4, 5.6, 4.2) if y <= 6 or x <= 9 or x >= 17]
        pn.fill(hm, A, 0, 1, 3)
        pn.rect(8, 6, 2, 5, A[2]); pn.rect(17, 6, 2, 5, A[3]); pn.rect(8, 6, 11, 1, Tr[1])
        for x in range(9, 18, 2): pn.p(x, 3, Tr[2])
        pn.p(12, 7, A[2])                                                                             # the nasal
        for i in range(8):                                                                          # a tall crest sweeping back
            x = 15 - i; y = -1 - (3 if 1 <= i <= 5 else 2 if i in (0, 6) else 1)
            for yy in range(y, 0): pn.p(x, yy, g[0] if yy == y else g[1])
        pn.p(16, -1, Tr[0]); pn.p(7, 0, g[1])
    elif cls == 'ranger':
        for i in range(8): pn.p(16 + i//2, 4 - i, g[0] if i < 4 else g[1]); pn.p(17 + i//2, 4 - i, g[1])  # two long feathers
        for i in range(5): pn.p(19 + i//2, 5 - i, '#e8e0cc')
        pn.rect(14, 4, 5, 1, '#452e1c'); pn.p(16, 4, Tr[0])
    elif cls == 'mage':
        pn.rect(9, 2, 8, 1, Tr[1]); pn.p(12, 2, g[0]); pn.p(13, 2, g[1])
        for (x, y) in ((10, -1), (14, 0), (11, -3), (8, -4), (15, -2)): pn.g(x, y, g[0])              # stars on the hat
        pn.p(6, -5, Tr[0]); pn.p(5, -4, Tr[1]); pn.g(5, -3, g[0])                                    # a charm at the tip
    else:
        cr = pn.poly([(8, 4.5), (17.6, 4.5), (17.6, 1.4), (15.6, 2.6), (14.6, -.2), (12.8, 1.8), (11, -.2), (10, 2.6), (8, 1.4)])
        pn.fill(cr, Tr, 0, 1, 2); pn.p(12, 2, g[0]); pn.p(13, 2, g[1])
        pn.g(12, -2, '#fff6c8'); pn.g(13, -1, '#fff6c8')
    return s

# ------------------------------------------------------------------ uniques (legendary and ancestral): their own designs
def u_weapon(cls, uid, rar):
    s = S(HW, H3); pn = Pen(s, rar); R = 'r'
    if uid == 'emberwake':                                                                          # a flame-edged blade with ember runes
        hx, hy = 21, 14
        for i in range(1, 15):
            cx = hx + int(i*.26 + .35); cy = hy - i; wv = 1 if (i // 2) % 2 else 0
            pn.p(cx - 1 + wv, cy, 'm0'); pn.p(cx + wv, cy, 'm1' if i < 13 else 'm0'); pn.p(cx + 1 + wv, cy, 'm2') if i < 13 else None
            if i % 2 == 0 and i < 13: pn.g(cx + 2 + wv, cy, R)
            if i % 3 == 0 and i < 12: pn.g(cx + wv, cy, R)
        for (x, y) in ((18, 13), (19, 14), (20, 14), (22, 14), (23, 14), (24, 13)): pn.p(x, y, 't1')     # a winged guard
        pn.p(21, 14, 'g0'); pn.p(17, 12, 't0'); pn.p(25, 12, 't0')
        pn.p(21, 15, '#929daf'); pn.p(20, 15, '#c7d0dc'); pn.p(21, 16, 'h0'); pn.p(21, 17, 'h1'); pn.p(21, 18, 'g1'); pn.p(20, 18, 't2'); pn.p(22, 18, 't2')
    elif uid in ('gravesplit', 'kingsbane'):
        big = uid == 'kingsbane'; t = 0 if big else 1
        for y in range(t, 20):
            x = 21 if y >= 9 else 20; pn.p(x, y, 'w1'); pn.p(x + 1, y, 'w2')
            if big and y % 3 == 0: pn.p(x, y, 't1')
        pn.p(21, 15, '#929daf'); pn.p(20, 15, '#c7d0dc')
        head = pn.poly([(21, t), (25, t - 1.5), (26, t + 3), (26, t + 6), (24.4, t + 11), (22.4, t + 10), (21, t + 7)])
        pn.fill(head, 'm', 1, 1, 2)
        for (x, y) in head:
            if (x + 1, y) not in head: pn.p(x, y, 'm0')
        for y in range(t + 1, t + 7): pn.p(20, y, 't2'); pn.p(21, y, 't1')
        if big:
            back = pn.poly([(20, t), (17, t - 1.2), (16.2, t + 3), (17, t + 6.8), (20, t + 6)]); pn.fill(back, 'm', 0, 1, 2)
            for (x, y) in back:
                if (x - 1, y) not in back: pn.p(x, y, 'm0')
            for (x, y) in ((19, t - 2), (20, t - 3), (21, t - 2), (22, t - 3), (23, t - 2)): pn.p(x, y, 't0')   # a crown on top
            pn.p(20, t - 1, 't1'); pn.p(21, t - 1, 't1'); pn.p(22, t - 1, 't1')
            for (x, y) in ((24, t + 2), (24, t + 5), (23, t + 8), (18, t + 2), (18, t + 5)): pn.g(x, y, R)
            pn.p(21, t + 3, 'g0')
        else:
            for (x, y) in ((20, t + 2), (21, t + 2), (20, t + 3), (21, t + 3)): pn.p(x, y, '#ece4cc')     # a skull on the socket
            pn.p(20, t + 3, '#2a1e1a'); pn.p(21, t + 4, '#c8bc9e')
            for (x, y) in ((25, t + 1), (25, t + 4), (24, t + 8)): pn.g(x, y, R)
        pn.p(21, 20, 't1')
    elif uid == 'whisper':                                                                          # a thorned vine bow, its string faintly alight
        pts, half = bow_shape('long')
        for (x, y, t) in pts:
            pn.p(x, y, '#4a6a3a' if abs(t) < .9 else 't1'); pn.p(x + 1, y, '#2e4628') if abs(t) < .6 else None
            if y % 3 == 0 and abs(t) < .85: pn.p(x + 1 + (abs(t) >= .6), y, '#c8d8b0')              # thorns
            if y % 5 == 1: pn.p(x - 1 if x > 22 else x + 2, y, '#7ab45a')                            # leaves
        for y in range(0, 31):
            if y not in (14, 15, 16): pn.g(21, y, '#d8ffd0')
        for y in (14, 15, 16): pn.p(22, y, 't1'); pn.p(23, y, 't2')
        pn.p(23, 15, 'g0'); pn.p(20, 15, SKIN2[1]); pn.p(21, 15, SKIN2[2])
    elif uid == 'emberheart':                                                                       # a black staff caging a burning heart
        X = 21 if cls == 'mage' else 20
        for y in range(2, 29): pn.p(X, y, 'w1' if y % 4 else 't1'); pn.p(X + 1, y, 'w2') if y > 4 else None
        for (x, y) in ((X - 2, 1), (X - 2, -1), (X - 1, -3), (X + 2, 1), (X + 3, -1), (X + 2, -3), (X, -4), (X + 1, -4)): pn.p(x, y, 't1')
        for (x, y) in pn.ell(X + .5, -.8, 1.9, 2.2): pn.g(x, y, '#ff8a3a' if rar == 'leg' else '#ff3a3a')
        pn.g(X, -1, '#fff0a0'); pn.g(X + 1, -2, '#ffd060')
        for (x, y) in ((X - 1, -6), (X + 2, -7), (X, -9)): pn.g(x, y, R)                              # flame wisps
    elif uid == 'dawnbreak':                                                                        # a sunburst mace
        X = 20
        for y in range(11, 22): pn.p(X, y, 't1' if y % 3 else 't0')
        head = pn.ell(X + .5, 8.4, 2.6, 2.6); pn.fill(head, 't', 0, 1, 2); pn.p(X, 8, 'g0'); pn.g(X + 1, 7, '#fffbe0')
        for k in range(8):
            import math
            a = k/8*6.283; pn.g(X + .5 + math.cos(a)*4.1, 8.4 + math.sin(a)*4.1, R)
        pn.p(19, 20, SKIN[1]); pn.p(20, 20, SKIN[2])
    return s
def u_offhand(cls, uid, rar):
    s = S(HW, H3); pn = Pen(s, rar)
    if uid == 'orra':                                                                               # a tall tower shield with Saint Orra's sun
        face = pn.poly([(1.6, 10.5), (9, 10.5), (9, 22), (5.3, 26), (1.6, 22)]); pn.fill(face, ['#fffaf0', '#f0e8d8', '#c8bca4'], 0, 1, 2)
        pn.rim(face, 't1')
        import math
        for k in range(8):
            a = k/8*6.283; pn.p(5.3 + math.cos(a)*2.6, 17 + math.sin(a)*2.6, 't0')
        for (x, y) in pn.ell(5.3, 17, 1.6, 1.6): pn.g(x, y, 'r')
        pn.g(5, 16, '#fffbe0')
    elif uid == 'unwritten':                                                                        # a book with a page of light lifting out
        pn.rect(4, 18, 5, 5, 'f1'); pn.rect(3, 18, 1, 5, 'f2'); pn.rect(9, 18, 1, 5, 'c0'); pn.p(6, 20, 'g0')
        for (x, y) in ((4, 18), (8, 18), (4, 22), (8, 22)): pn.p(x, y, 't1')
        for (x, y) in pn.poly([(4.5, 12), (8.6, 11), (9.4, 15), (5.4, 16)]): pn.g(x, y, '#fffcf0')
        for (x, y) in ((3, 10), (10, 13), (7, 9)): pn.g(x, y, 'r')
    elif uid == 'endless':
        quiver(pn, 3, mask_of('hb_ranger_' + rar), glow=True)
    return s

# ------------------------------------------------------------------ register the hero layers
WVAR = {'knight': {'sword': ['long', 'broad', 'arming'], 'axe': ['war', 'beard']}, 'ranger': {'bow': ['long', 'hunt', 'recurve']},
        'mage': {'staff': ['staff', 'rod', 'crook']}, 'cleric': {'mace': ['mace', 'flail'], 'staff': ['staff', 'rod', 'crook']}}
OVAR = {'knight': {'shield': ['heater', 'buckler', 'kite']}, 'cleric': {'shield': ['heater', 'buckler', 'kite'], 'tome': ['tome', 'grim']},
        'mage': {'tome': ['tome', 'grim']}, 'ranger': {'quiver': ['quiver']}}
for cls, kinds in WVAR.items():
    for kind, vs in kinds.items():
        for v in vs:
            for mat in MATS4:
                for band in (1, 2, 3):
                    s = S(HW, H3); pn = Pen(s, mat)
                    if kind == 'sword': k_sword(pn, v, band)
                    elif kind == 'axe': k_axe(pn, v, band)
                    elif kind == 'bow': r_bow(pn, v, band)
                    elif kind == 'staff': staff(pn, cls, v, band)
                    else: c_mace(pn, v, band)
                    reg(f'hw_{cls}_{kind}_{v}_{mat}_{band}', s, AX3, AY3)
for cls, kinds in OVAR.items():
    for kind, vs in kinds.items():
        for v in vs:
            for mat in MATS4:
                for band in (1, 2, 3):
                    s = S(HW, H3); pn = Pen(s, mat)
                    if kind == 'shield': shield(pn, v, band)
                    elif kind == 'tome': tome(pn, v, band)
                    else: quiver(pn, band, mask_of('hb_ranger_unc'))
                    reg(f'ho_{cls}_{kind}_{v}_{mat}_{band}', s, AX3, AY3)
UW = {'knight': ['emberwake', 'gravesplit', 'kingsbane'], 'ranger': ['whisper'], 'mage': ['emberheart'], 'cleric': ['dawnbreak', 'emberheart']}
UO = {'knight': ['orra'], 'cleric': ['orra', 'unwritten'], 'mage': ['unwritten'], 'ranger': ['endless']}
for cls, us in UW.items():
    for u in us:
        for rar in ('leg', 'anc'):
            if u == 'kingsbane' and rar == 'leg': continue
            reg(f'hw_{cls}_u_{u}_{rar}', u_weapon(cls, u, rar), AX3, AY3)
for cls, us in UO.items():
    for u in us:
        for rar in ('leg', 'anc'): reg(f'ho_{cls}_u_{u}_{rar}', u_offhand(cls, u, rar), AX3, AY3)
for cls in ('knight', 'ranger', 'mage', 'cleric'):
    for rar in RARS:
        for band in (2, 3): reg(f'ha_{cls}_{rar}_{band}', armour(cls, rar, band), AX3, AY3)
        reg(f'hh_{cls}_{rar}_3', helm3(cls, rar), AX3, AY3)

# ------------------------------------------------------------------ item icons (16 x 16, anchored at the middle)
def ic_diag(pn, L, wid, x0=3, y0=12):
    """a blade along the diagonal from (x0, y0) up and right"""
    for i in range(L):
        x, y = x0 + i, y0 - i; tip = i >= L - 1
        if wid >= 3 and not tip: pn.p(x - 1, y - 1, 'm0')
        pn.p(x, y, 'm0' if tip else 'm1');
        if not tip: pn.p(x + 1, y, 'm2'); pn.p(x, y + 1, 'm3') if wid >= 2 else None
def icon_of(key, mat):
    s = S(16, 16); pn = Pen(s, mat, tmpl=False); M = pn.M
    k, v = (key.split('_') + [''])[:2]
    if k == 'sword':
        L = {'long': 11, 'broad': 9, 'arming': 10}[v]; ic_diag(pn, L, 3 if v == 'broad' else 2, 5, 10)
        for (x, y) in ((2, 9), (3, 10), (4, 11), (5, 12), (6, 13)): pn.p(x, y, 't1')                     # the guard
        pn.p(4, 11, 'g0' if M['g'] and mat != 'unc' else 't0')
        pn.p(3, 12, 'h0'); pn.p(2, 13, 'h1'); pn.p(1, 14, 't1')
        if v == 'long': pn.p(2, 13, 'h0'); pn.p(1, 14, 'h1'); pn.p(0, 15, 't1')
        if mat == 'com': pn.p(8, 8, 'x'); pn.p(10, 5, 'x')
        if mat == 'epi': pn.g(8, 6, 'r'); pn.g(10, 4, 'r')
    elif k == 'axe':
        for i in range(12): pn.p(2 + i, 14 - i, 'w1'); pn.p(3 + i, 14 - i, 'w2') if i < 11 else None
        head = pn.poly([(8, 2), (12, 1.5), (15, 5), (14, 9), (10, 8)] if v == 'war' else [(8, 2), (12.5, 1.5), (14.5, 4), (12, 7), (11, 12), (9.4, 10), (9.4, 6)])
        pn.fill(head, 'm', 0, 1, 2)
        for (x, y) in head:
            if (x + 1, y) not in head or (x, y + 1) not in head: pn.p(x, y, 'm0')
        pn.p(10, 5, 't1'); pn.p(11, 4, 't1')
        if mat == 'epi': pn.g(12, 4, 'r')
        if mat == 'com': pn.p(13, 6, 'x')
    elif k == 'bow':
        half = {'long': 7, 'hunt': 5, 'recurve': 6}[v]
        for y in range(8 - half, 8 + half + 1):
            t = (y - 8)/half; x = 6 + round(4*(1 - t*t)) - (1 if v == 'recurve' and abs(t) > .7 else 0) + (2 if v == 'recurve' and abs(t) > .95 else 0)
            pn.p(x, y, 'm1' if abs(t) > .85 and mat != 'com' else 'w1'); pn.p(x + 1, y, 'w2') if abs(t) < .6 else None
        for y in range(8 - half + 1, 8 + half): pn.p(6, y, 's')
        pn.p(10, 8, 't1'); pn.p(10, 7, 'h0'); pn.p(10, 9, 'h0')
        for i in range(8): pn.p(3 + i, 8, '#c8b89a' if i < 7 else 'm0')                               # a nocked arrow
        pn.p(2, 7, '#c03a3a'); pn.p(2, 9, '#c03a3a'); pn.p(11, 8, 'm0'); pn.p(12, 8, 'm1')
    elif k == 'staff':
        for i in range(12): pn.p(1 + i, 15 - i, 'w1' if v != 'rod' else 'm1'); pn.p(2 + i, 15 - i, 'w2' if v != 'rod' else 'm3') if i < 10 else None
        if v == 'crook':
            for (x, y) in ((12, 3), (12, 2), (11, 1), (10, 1), (9, 2), (9, 3)): pn.p(x, y, 'w1')
            orb(Pen(s, mat, False), 9.5, 5.3, 1.4, mat in ('rar', 'epi'))
        elif v == 'rod':
            for (x, y) in pn.poly([(12.5, .5), (15, 3.5), (12.5, 6.5), (10, 3.5)]): pn.p(x, y, 'o0' if x < 12 else 'o1', mat in ('rar', 'epi'))
        else:
            for (x, y) in ((10, 2), (14, 6), (11, 1), (15, 5)): pn.p(x, y, 't1')
            orb(Pen(s, mat, False), 12.6, 3.4, 2.2, mat in ('rar', 'epi'))
    elif k == 'mace':
        for i in range(10): pn.p(2 + i, 14 - i, 'w1'); pn.p(3 + i, 14 - i, 'w2') if i < 8 else None
        if v == 'flail':
            for i in range(2): pn.p(11 - i, 8 + i, 'm2')
            b = pn.ell(12, 3.6, 3, 3); pn.fill(b, 'm', 0, 1, 2)
            for (x, y) in ((12, 0), (15, 4), (8, 3), (14, 1), (14, 6)): pn.p(x, y, 'm1')
        else:
            b = pn.ell(11.5, 4.5, 3.6, 3.6); pn.fill(b, 'm', 0, 1, 2)
            for (x, y) in ((11, 0), (15, 4), (7, 4), (14, 1), (8, 1), (14, 7)): pn.p(x, y, 'm1')
            pn.p(11, 4, 'g0' if M['g'] and mat != 'unc' else 'm3')
    elif k == 'shield':
        face = pn.ell(8, 8, 5.6, 5.6) if v == 'buckler' else pn.poly([(2, 1.5), (14, 1.5), (14, 8), (8, 15), (2, 8)] if v == 'heater' else [(3, .5), (13, .5), (13, 7), (8, 15.5), (3, 7)])
        pn.fill(face, 'f', 0, 1, 2)
        if mat == 'com':
            for (x, y) in face:
                if x % 4 == 1: pn.p(x, y, 'f2')
        pn.rim(face, 'm2' if mat in ('com', 'unc') else 't1')
        if v == 'buckler': pn.p(7, 7, 'm0'); pn.p(8, 7, 'm1'); pn.p(7, 8, 'm2'); pn.p(8, 8, 'm3')
        else:
            if mat in ('rar', 'epi'):
                for y in range(3, 12): pn.p(8, y, 't0')
                for x in range(4, 13): pn.p(x, 6, 't0')
            if mat == 'epi': pn.p(8, 6, 'g0')
            if mat in ('com', 'unc'): pn.p(7, 6, 'm0'); pn.p(8, 6, 'm1'); pn.p(7, 7, 'm2'); pn.p(8, 7, 'm3')
    elif k == 'quiver':
        q = pn.poly([(3, 6), (8, 4), (13, 14), (8, 16)]); pn.fill(q, 'w', 0, 1, 2)
        for (x, y) in q:
            if y in (7, 12) : pn.p(x, y, 't1')
        for i in range(4):
            pn.p(4 + i*1.3, 4 - (i % 2), '#e8e0cc'); pn.p(3 + i*1.3, 2 - (i % 2), ['#c03a3a', '#e8e0cc', '#4a6ad0', '#a850e8'][MATS4.index(mat)]); pn.p(4 + i*1.3, 2 - (i % 2), '#f2ead6')
    elif k == 'tome':
        pn.rect(3, 2, 9, 12, 'f1'); pn.rect(3, 2, 9, 1, 'f0'); pn.rect(3, 13, 9, 1, 'f3'); pn.rect(2, 2, 1, 12, 'f2')
        pn.rect(12, 3, 2 if v == 'grim' else 1, 11, 'c0')
        for (x, y) in ((3, 2), (11, 2), (3, 13), (11, 13)): pn.p(x, y, 'm1' if v == 'grim' else 't1')
        if v == 'grim':
            for (x, y) in ((6, 7), (8, 7), (7, 6), (7, 8)): pn.p(x, y, 't1')
            pn.p(7, 7, 'g0' if M['g'] else 't0', mat in ('rar', 'epi'))
        else:
            for y in range(5, 11): pn.p(7, y, 't0')
            for x in range(5, 10): pn.p(x, 7, 't0')
    elif k in ('helm', 'chest', 'gloves', 'boots'):
        arm = v
        A = AR[mat] if arm == 'plate' else (['#d8b088', '#b08458', '#80583a', '#553a26'] if arm == 'leather' else ['#d8d0c0', '#b0a690', '#847a66', '#5a5244'])
        if arm != 'plate' and mat in ('rar', 'epi'):
            A = OUTFIT['mage' if arm == 'cloth' else 'ranger'][mat]
        Tr = TRIM[mat]
        if k == 'helm':
            if arm == 'plate':
                h = pn.ell(8, 8.5, 5.4, 5.6); h = [(x, y) for (x, y) in h if y <= 13]; pn.fill(h, A, 0, 1, 3)
                for x in range(4, 13): pn.p(x, 8, '#2a2430') if x not in (8,) else pn.p(x, 8, A[2])
                for x in range(3, 14): pn.p(x, 11, Tr[1])
                if mat in ('rar', 'epi'):
                    for i in range(4): pn.p(7 + i//2, 2 - i//2, G5[mat]['g'][i % 2])
            elif arm == 'leather':
                h = pn.poly([(3, 14), (2.6, 7), (5, 2.6), (9, 1.6), (12.6, 4), (13.6, 9), (13.4, 14)]); pn.fill(h, A, 0, 1, 2)
                for (x, y) in pn.ell(8.4, 9, 3.4, 3.4): pn.p(x, y, '#3a2a22')
                pn.p(10, 13, Tr[0])
            else:                                                                                   # a circlet
                ring = pn.ell(8, 9, 6.4, 3.4); inner = set(pn.ell(8, 8.6, 4.6, 1.9))
                for (x, y) in ring:
                    if (x, y) not in inner: pn.p(x, y, Tr[0] if y < 8 else Tr[1] if y < 10 else Tr[2])
                for (x, y) in ((8, 9), (8, 10), (7, 10), (9, 10), (8, 11)): pn.p(x, y, Tr[1])
                for (x, y) in ((8, 5), (8, 4), (5, 6), (11, 6)): pn.p(x, y, Tr[1])
                gc = G5[mat]['g'] or ['#e8e0cc', '#a89c84']; pn.p(8, 10, gc[0], mat in ('rar', 'epi')); pn.p(8, 11, gc[1], mat in ('rar', 'epi'))
        elif k == 'chest':
            if arm == 'cloth':
                c = pn.poly([(5, 2), (11, 2), (14, 6), (12.6, 7), (12.6, 15), (3.4, 15), (3.4, 7), (2, 6)])
            else: c = pn.poly([(4, 2), (12, 2), (14.4, 5), (13, 7.6), (12.4, 14), (3.6, 14), (3, 7.6), (1.6, 5)])
            pn.fill(c, A, 0, 1, 2)
            for y in range(3, 14): pn.p(8, y, Tr[1] if arm != 'plate' else A[2])
            for x in range(4, 13): pn.p(x, 9, Tr[1])
            if mat in ('rar', 'epi') and G5[mat]['g']: pn.p(8, 9, G5[mat]['g'][0])
            pn.p(6, 2, '#2a2430'); pn.p(7, 3, '#2a2430'); pn.p(8, 3, '#2a2430'); pn.p(9, 2, '#2a2430')
        elif k == 'gloves':
            gl = pn.poly([(4, 4), (11, 4), (12.6, 9), (11.6, 14), (4.4, 14), (3.4, 9)]); pn.fill(gl, A, 0, 1, 2)
            for x in range(4, 12): pn.p(x, 11, Tr[1])
            for x in (5, 7, 9): pn.p(x, 3, A[1]); pn.p(x, 4, A[2])
            pn.p(12, 6, A[1]); pn.p(13, 7, A[2])
        else:
            b = pn.poly([(4, 2), (9, 2), (9, 9), (14, 11), (14, 14), (3.6, 14)]); pn.fill(b, A, 0, 1, 2)
            for x in range(4, 9): pn.p(x, 4, Tr[1])
            for x in range(4, 15): pn.p(x, 14, '#3a2a22')
    elif k == 'ring':
        J = {'com': ['#e0b880', '#b08850', '#7a5a30'], 'unc': ['#f4f6fa', '#c0c6d2', '#7a8292'], 'rar': ['#f4f6fa', '#c0c6d2', '#7a8292'], 'epi': GOLD[:3]}[mat]
        r = pn.ell(8, 9.5, 4.6 if v != 'band' else 4.8, 4.2); inner = set(pn.ell(8, 9.5, 2.6 if v != 'band' else 2.2, 2.2))
        for (x, y) in r:
            if (x, y) not in inner: pn.p(x, y, J[0] if y < 9 and x < 8 else J[2] if y > 11 or x > 10 else J[1])
        if v == 'signet': pn.rect(6, 3, 4, 3, J[1]); pn.rect(7, 4, 2, 1, J[2])
        elif v != 'band' or mat in ('rar', 'epi'):
            gc = G5[mat]['g'] or ['#e8e0cc', '#a89c84']; pn.p(7, 4, gc[0], mat in ('rar', 'epi')); pn.p(8, 4, gc[1], mat in ('rar', 'epi')); pn.p(7, 3, gc[0]); pn.p(8, 3, gc[1])
    elif k == 'amulet':
        J = {'com': ['#e0b880', '#b08850'], 'unc': ['#e4e8ee', '#9aa2b0'], 'rar': ['#f4f6fa', '#9aa2b0'], 'epi': GOLD[:2]}[mat]
        for i in range(5): pn.p(3 + i, 1 + i, J[1]); pn.p(12 - i, 1 + i, J[1])
        gc = G5[mat]['g'] or ['#c8b080', '#8a7048']
        if v == 'pendant':
            d = pn.poly([(8, 6), (11, 10), (8, 15), (5, 10)]); pn.fill(d, [gc[0], gc[1], gc[1]], 0, 1, 2)
        elif v == 'talisman':
            d = pn.ell(8, 10.5, 3.6, 3.6); pn.fill(d, [J[0], J[1], J[1]], 0, 1, 1); pn.p(8, 10, gc[1]); pn.p(7, 10, gc[0])
            for (x, y) in ((8, 8), (8, 12), (6, 10), (10, 10)): pn.p(x, y, gc[1])
        else:
            d = pn.ell(8, 10, 3, 3.2); pn.fill(d, [J[0], J[1], J[1]], 0, 1, 1)
            for (x, y) in pn.ell(8, 10, 1.8, 2): pn.p(x, y, gc[1] if y > 9 else gc[0], mat in ('rar', 'epi'))
    elif k == 'trinket':
        if v == 'charm':
            for (x, y) in pn.poly([(4, 3), (12, 3), (11, 7), (8, 14), (5, 7)]): pn.p(x, y, '#ece4cc' if x < 8 else '#c8bc9e')
            pn.p(6, 6, '#3a2a22'); pn.p(9, 6, '#3a2a22'); pn.p(7, 9, '#8e846e'); pn.p(8, 9, '#8e846e')
            for x in range(5, 12): pn.p(x, 1, '#8a6a46') if x % 2 else None
        elif v == 'relic':
            b = pn.poly([(4, 5), (12, 5), (12, 14), (4, 14)]); pn.fill(b, GOLD[:3] if mat in ('rar', 'epi') else ['#d8c8a8', '#a8946e', '#7a6646'], 0, 1, 2)
            for (x, y) in ((8, 1), (8, 2), (8, 3), (7, 2), (9, 2)): pn.p(x, y, GOLD[1])
            for (x, y) in pn.ell(8, 9.5, 2, 2.4): pn.p(x, y, '#fff0c8', mat in ('rar', 'epi'))
        elif v == 'die':                                                                            # a carved die: three faces
            top = pn.poly([(2.5, 5), (8, 2), (13.5, 5), (8, 8)]); lf = pn.poly([(2.5, 5), (8, 8), (8, 15), (2.5, 11.6)]); rt = pn.poly([(8, 8), (13.5, 5), (13.5, 11.6), (8, 15)])
            for (x, y) in top: pn.p(x, y, '#fffcf0')
            for (x, y) in lf: pn.p(x, y, '#e2d8bc')
            for (x, y) in rt: pn.p(x, y, '#b8ac8e')
            pip = '#c03a3a' if mat in ('rar', 'epi') else '#2a2022'
            for (x, y) in ((8, 5), (5, 9), (6, 12), (10, 8), (11, 10), (12, 12)): pn.p(x, y, pip)
        elif v == 'coin':
            c = pn.ell(8, 8, 5.4, 5.4); pn.fill(c, GOLD[:3], 0, 1, 2)
            for (x, y) in pn.ell(8, 8, 3.2, 3.2):
                if x in (6, 9) or y in (6, 9): pn.p(x, y, GOLD[2])
            pn.p(6, 5, GOLD[0])
        else:  # a grave token
            t = pn.poly([(4, 4), (12, 4), (12, 14), (4, 14)]); pn.fill(t, ['#b8b4c0', '#8a8696', '#5e5a68'], 0, 1, 2)
            for (x, y) in ((8, 6), (8, 7), (8, 8), (8, 9), (8, 10), (7, 7), (9, 7)): pn.p(x, y, '#3a3640')
            for x in range(5, 12): pn.p(x, 4, '#d8d4e0')
    return s
ICON_KEYS = ['sword_long', 'sword_broad', 'sword_arming', 'axe_war', 'axe_beard', 'bow_long', 'bow_hunt', 'bow_recurve', 'staff_staff', 'staff_rod', 'staff_crook',
             'mace_mace', 'mace_flail', 'shield_heater', 'shield_buckler', 'shield_kite', 'quiver', 'tome_tome', 'tome_grim',
             'ring_ring', 'ring_band', 'ring_signet', 'amulet_amulet', 'amulet_pendant', 'amulet_talisman', 'trinket_charm', 'trinket_relic', 'trinket_die', 'trinket_coin', 'trinket_token']
for slot in ('helm', 'chest', 'gloves', 'boots'):
    for arm in ('plate', 'leather', 'cloth'): ICON_KEYS.append(f'{slot}_{arm}')
for key in ICON_KEYS:
    for mat in MATS4: reg(f'ic_{key}_{mat}', icon_of(key, mat), 8, 8)
# unique icons: weapons and off-hands drawn for themselves, armour and jewellery as their base in gilded or ancestral colours with a glint
UICON = {'emberwake': 'sword_long', 'gravesplit': 'axe_beard', 'kingsbane': 'axe_war', 'whisper': 'bow_long', 'emberheart': 'staff_staff', 'dawnbreak': 'mace_mace',
         'orra': 'shield_kite', 'endless': 'quiver', 'unwritten': 'tome_tome', 'crown': 'helm_plate', 'mantle': 'chest_cloth', 'gauntlets': 'gloves_plate',
         'treads': 'boots_leather', 'sixthdawn': 'ring_ring', 'hollowmere': 'amulet_amulet', 'seventh': 'trinket_die'}
def u_icon(uid, rar):
    base = UICON[uid]; s = S(16, 16); pn = Pen(s, rar, tmpl=False); R = 'r'
    k = base.split('_')[0]
    if uid == 'emberwake':
        for i in range(10):
            x, y = 5 + i, 10 - i; w = (i // 2) % 2
            pn.p(x, y - w, 'm0'); pn.p(x + 1, y - w, 'm2') if i < 9 else None
            if i % 2 == 0 and i < 9: pn.g(x + 1, y + 1 - w, R)
        for (x, y) in ((2, 9), (3, 10), (4, 11), (5, 12), (6, 13), (1, 8), (7, 14)): pn.p(x, y, 't1')
        pn.p(4, 11, 'g0'); pn.p(3, 12, 'h0'); pn.p(2, 13, 'h1'); pn.p(1, 14, 'g1')
    elif uid == 'crown':
        c = pn.poly([(2, 13), (14, 13), (14, 5), (11.5, 8), (8, 2.5), (4.5, 8), (2, 5)]); pn.fill(c, 't', 0, 1, 2)
        for (x, y) in ((8, 10), (5, 10), (11, 10)): pn.p(x, y, 'g0' if x == 8 else 'g1')
        pn.g(8, 4, R)
    elif uid == 'emberheart':
        for i in range(11): pn.p(1 + i, 15 - i, 'w1'); pn.p(2 + i, 15 - i, 'w2') if i < 9 else None
        for (x, y) in ((10, 2), (14, 6), (11, 1), (15, 5), (10, 5)): pn.p(x, y, 't1')
        for (x, y) in pn.ell(12.5, 3.5, 2.2, 2.4): pn.g(x, y, '#ff8a3a' if rar == 'leg' else '#ff3a3a')
        pn.g(12, 3, '#fff0a0'); pn.g(13, 0, R); pn.g(15, 1, R)
    elif uid == 'dawnbreak':
        for i in range(9): pn.p(2 + i, 14 - i, 't1'); pn.p(3 + i, 14 - i, 't2') if i < 7 else None
        b = pn.ell(11, 5, 2.6, 2.6); pn.fill(b, 't', 0, 1, 2); pn.p(11, 5, 'g0')
        import math
        for j in range(8): a = j/8*6.283; pn.g(11 + math.cos(a)*4.2, 5 + math.sin(a)*4.2, R)
    elif uid == 'orra':
        f = pn.poly([(3, .5), (13, .5), (13, 9), (8, 15.5), (3, 9)]); pn.fill(f, ['#fffaf0', '#f0e8d8', '#c8bca4'], 0, 1, 2); pn.rim(f, 't1')
        for (x, y) in pn.ell(8, 6.5, 2.2, 2.2): pn.g(x, y, R)
        import math
        for j in range(8): a = j/8*6.283; pn.p(8 + math.cos(a)*3.6, 6.5 + math.sin(a)*3.6, 't0')
    elif uid == 'unwritten':
        pn.rect(3, 6, 9, 9, 'f1'); pn.rect(2, 6, 1, 9, 'f2'); pn.rect(12, 7, 1, 8, 'c0'); pn.p(7, 10, 'g0')
        for (x, y) in pn.poly([(4, 1), (11, 0), (12, 5), (5, 6)]): pn.g(x, y, '#fffcf0')
        pn.g(14, 2, R); pn.g(1, 3, R)
    elif uid == 'whisper':
        for y in range(1, 16):
            t = (y - 8)/7; x = 6 + round(4*(1 - t*t)); pn.p(x, y, '#4a6a3a'); pn.p(x + 1, y, '#2e4628') if abs(t) < .6 else None
            if y % 3 == 0: pn.p(x + 1 + (abs(t) >= .6), y, '#c8d8b0')
        for y in range(2, 15): pn.g(6, y, '#d8ffd0')
        pn.p(10, 8, 't1')
    elif uid == 'endless':
        q = pn.poly([(3, 6), (8, 4), (13, 14), (8, 16)]); pn.fill(q, 'w', 0, 1, 2)
        for (x, y) in q:
            if y in (7, 12): pn.p(x, y, 't1')
        for i in range(4): pn.g(4 + i*1.3, 4 - (i % 2), R); pn.g(3 + i*1.3, 2 - (i % 2), R); pn.g(4 + i*1.3, 1 - (i % 2), '#fffbe0')
    else:
        b = icon_of(base, 'epi')                                                                   # the base piece, gilded or ancestral, with a glint
        R2 = {'epi': None}
        sw = {}
        for mk in ('m', 't', 'g', 'w', 'h', 'orb'):
            for i, cc in enumerate(G5['epi'][mk] or []): sw[cc] = (G5[rar][mk] or G5[rar]['t'])[min(i, len(G5[rar][mk] or G5[rar]['t']) - 1)]
        for i, cc in enumerate(AR['epi']): sw[cc] = AR[rar][i]
        for i, cc in enumerate(TRIM['epi']): sw[cc] = TRIM[rar][i]
        for y in range(16):
            for x in range(16):
                c = b.a[y][x]
                if c is not None: s.p(x, y, sw.get(c, c))
        s.no |= b.no
        if uid in ('gravesplit', 'kingsbane'):
            if uid == 'kingsbane':
                for (x, y) in ((8, 0), (9, 1), (10, 0), (11, 1), (12, 0)): pn.p(x, y, 't0')
            else: pn.p(10, 5, '#ece4cc'); pn.p(11, 5, '#ece4cc'); pn.p(10, 6, '#2a1e1a')
        pn.g(13 if k not in ('ring', 'amulet') else 11, 2, '#ffffff'); pn.g(12 if k not in ('ring', 'amulet') else 10, 3, R)
    return s
for uid in UICON:
    for rar in ('leg', 'anc'): reg(f'ic_u_{uid}_{rar}', u_icon(uid, rar), 8, 8)
