# R6 U4 and U5 (iq-m5-346): the paths' capes (hc_<path>, front and back) given cloth: today's silhouette kept pixel for
# pixel (so the rig's fit holds) and its outline kept, the inside painted again as hanging cloth: folds falling from the
# shoulders, each with a lit ridge and a shaded trough; a collar or mantle across the shoulders; a hem in the path's
# trim; on the back the path's own device (the Templar's cross, the Lightwarden's sun, the Oracle's stars...).
# Each path its own trim and device; the Master Emeritus's cloak, already drawn whole, is left as it is.
# Usage: python3 tools/art/r6capes.py <repo> <outdir> [--sheet <png>]      (lay in: tools/art/r6lay.py <repo> <outdir>)
import sys, os, re, json, colorsys
from PIL import Image
repo, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
SHEET = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
META = json.loads(re.match(r'export const META = (\{.*?\});\n', open(repo + '/src/gfx/atlas-meta.js').read(), re.S).group(1))
PG = {1: Image.open(repo + '/assets/atlas.png').convert('RGBA'), 2: Image.open(repo + '/assets/atlas2.png').convert('RGBA')}
def src(n): v = META[n]; return PG[2 if len(v) > 6 and v[6] == 1 else 1].crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5]
def H(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def ramp(c):
    """five tones from one cloth colour: warm lights, cool darks, never black"""
    r, g, b = [q/255 for q in c]; h, s, v = colorsys.rgb_to_hsv(r, g, b); o = []
    for dv, dh, ds in ((1.32, .02, -.12), (1.12, .01, -.05), (1., 0, 0), (.78, -.01, .05), (.58, -.025, .1)):
        o.append(tuple(int(q*255) for q in colorsys.hsv_to_rgb((h + dh) % 1, max(0, min(1, s + ds)), max(.08, min(1, v*dv)))))
    return o
# each path: its trim colour, the hem's pattern, the collar, the device on its back
PATH = {
 'guardian':     ('#d8dee8', 'band',   'mail',  'shield'),
 'warlord':      ('#d6b46a', 'band',   'fur',   'axes'),
 'templar':      ('#c83030', 'band',   'plain', 'cross'),
 'lightwarden':  ('#ffd860', 'rays',   'plain', 'sun'),
 'bloodrager':   ('#3a1414', 'torn',   'fur',   'claws'),
 'beastmaster':  ('#c8a070', 'fringe', 'fur',   'paw'),
 'assassin':     ('#5a5a6a', 'torn',   'hood',  None),
 'trickster':    ('#e8c040', 'diamond','plain', 'diamonds'),
 'pyromancer':   ('#ffb040', 'flame',  'plain', 'flame'),
 'frostweaver':  ('#e8f6ff', 'icicle', 'plain', 'flake'),
 'oracle':       ('#f0e0a0', 'band',   'plain', 'stars'),
 'inquisitor':   ('#e8e0d0', 'chequer','plain', 'eye'),
 'demonologist': ('#c03040', 'band',   'plain', 'sigil'),
 'skald':        ('#e0c070', 'rune',   'fur',   'knot'),
 'minstrel':     ('#f0d070', 'scallop','plain', 'note'),
 'raid':         ('#2a2a30', 'torn',   'hood',  None),
}
DEV = {   # devices, rows of 5 (x is a trim pixel, o its shade)
 'shield': ['xxxxx', 'xoxox', 'xxxxx', '.xox.', '..x..'], 'cross': ['..x..', '..x..', 'xxxxx', '..x..', '..x..', '..x..'],
 'sun': ['x.x.x', '.xxx.', 'xxoxx', '.xxx.', 'x.x.x'], 'claws': ['x.x.x', 'x.x.x', '.x.x.', '.x.x.'], 'paw': ['x.x.x', '.....', '.xxx.', 'xxxxx', '.xxx.'],
 'diamonds': ['..x..', '.xox.', '..x..', '.....', 'x...x'], 'flame': ['..x..', '.xx..', '.xox.', 'xxoxx', '.xxx.'], 'flake': ['x.x.x', '.xxx.', 'xxoxx', '.xxx.', 'x.x.x'],
 'stars': ['x...x', '.....', '..x..', '.xox.', '..x..'], 'eye': ['.xxx.', 'xxoxx', '.xxx.'], 'sigil': ['xxxxx', 'x.o.x', '.xox.', 'x.o.x', 'xxxxx'],
 'knot': ['.x.x.', 'x.x.x', '.xox.', 'x.x.x', '.x.x.'], 'note': ['..xx.', '..x.x', '..x..', 'xxx..', 'xx...'], 'axes': ['x...x', 'xx.xx', '.xox.', '.x.x.', 'x...x'],
}
def redraw(name):
    im, ax, ay = src(name); path = name[3:].replace('_bk', ''); back = name.endswith('_bk')
    trim, hem, collar, dev = PATH[path]; T = ramp(H(trim))
    px = im.load(); W, Hh = im.size
    M = {(x, y) for y in range(Hh) for x in range(W) if px[x, y][3] > 0}
    edge = {(x, y) for (x, y) in M if any((x + dx, y + dy) not in M for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    inner = M - edge
    cols = sorted(px[x, y][:3] for (x, y) in inner); base = cols[len(cols)//2] if cols else (90, 60, 50)
    R = ramp(base); o = Image.new('RGBA', (W, Hh), (0, 0, 0, 0)); q = o.load()
    for (x, y) in edge: q[x, y] = px[x, y]
    xs = [x for (x, y) in inner]; lo, hi = (min(xs), max(xs)) if xs else (0, 0); ys = [y for (x, y) in inner]; top, bot = (min(ys), max(ys)) if ys else (0, 0)
    lum = lambda c: .3*c[0] + .59*c[1] + .11*c[2]
    L = sorted(lum(px[x, y]) for (x, y) in inner) or [0]
    def step(c):                                            # today's light on the cloth, read as one of the five tones
        v = lum(c); r = sum(1 for l in L if l < v)/len(L); return 0 if r > .93 else 1 if r > .7 else 2 if r > .35 else 3
    for (x, y) in inner:
        t = (y - top)/max(1, bot - top)                     # a few folds, opening out as the cloth falls
        f = (x - lo + 1.3*t*((x - (lo + hi)/2)/max(1, hi - lo)) + (y*7 % 5)*.08)/3.2
        k = f - int(f)
        i = step(px[x, y][:3]) + (-1 if k < .22 else 1 if .55 < k < .8 and t > .15 else 0)
        if t > .86 and .5 < k < .85: i += 1                 # the troughs deepen at the hem
        q[x, y] = R[max(0, min(4, i))] + (255,)
    # the collar across the shoulders
    for (x, y) in inner:
        if y <= top + 1:
            c = {'fur': ramp(H('#b8a080'))[1 + (x + y) % 3], 'mail': ramp(H('#b8c0cc'))[1 + (x + y) % 2], 'hood': R[3 if (x % 3) else 2]}.get(collar, T[2 if y == top else 3])
            q[x, y] = c + (255,)
    # the hem
    rows = {}
    for (x, y) in inner: rows.setdefault(y, []).append(x)
    for (x, y) in inner:
        d = bot - y
        if d > 2: continue
        pat = {'band': d <= 1, 'rays': d <= 1 and (d == 0 or x % 2 == 0), 'torn': False, 'fringe': d == 0 and x % 2 == 0 or d == 1,
               'diamond': (d == 1) or (d in (0, 2) and x % 3 == 1), 'flame': d == 0 or (d == 1 and x % 3 != 1) or (d == 2 and x % 3 == 0),
               'icicle': d == 0 or (d == 1 and x % 2 == 0) or (d == 2 and x % 4 == 0), 'chequer': d <= 1 and (x + y) % 2 == 0,
               'rune': d == 1 or (d == 0 and x % 3 == 0) or (d == 2 and x % 3 == 0), 'scallop': d == 1 or (d == 0 and x % 3 != 2)}[hem]
        if pat: q[x, y] = T[1 if d == 1 else 2] + (255,)
    if hem == 'torn':                                       # a ragged hem: notches bitten out of the bottom
        for x in range(lo, hi + 1):
            if x % 3 == 1 and (x, bot) in inner:
                q[x, bot] = (0, 0, 0, 0); q[x, bot - 1] = tuple(int(c*.45) for c in R[4]) + (255,)
    if collar == 'hood' and back:                           # a hood's point and its fold down the back
        cx = (lo + hi)//2
        for y in range(top + 2, top + 7):
            if (cx, y) in inner: q[cx, y] = R[4] + (255,)
    if back and dev:
        D = DEV[dev]; cx = (lo + hi)//2 - 2; cy = top + 4
        for j, row in enumerate(D):
            for i, ch in enumerate(row):
                p_ = (cx + i, cy + j)
                if ch != '.' and p_ in inner: q[p_] = (T[1] if ch == 'x' else T[3]) + (255,)
    elif dev and not back:                                  # in front the trim runs down the edges seen beside the body
        for (x, y) in inner:
            if (x == lo or x == hi) and y > top + 1 and y % 2 == 0: q[x, y] = T[2] + (255,)
    return o, ax, ay
NEW = {n: redraw(n) for n in META if re.match(r'^hc_[a-z]+(_bk)?$', n) and n[3:].replace('_bk', '') in PATH}
anch = {}
for n, (im, ax, ay) in NEW.items(): im.save(os.path.join(out, n + '.png')); anch[n] = [ax, ay]
json.dump(anch, open(os.path.join(out, 'anchors.json'), 'w')); print('capes', len(NEW))
if SHEET:
    names = sorted(NEW); Z = 6; cw, ch = 16*Z, 25*Z
    sh = Image.new('RGBA', (len(names)//2*cw*2 + cw*2, ch*2), (42, 38, 50, 255))
    for i, n in enumerate(names):
        x0 = (i//2)*cw*2 + (i % 2)*cw*0
        for j, im in enumerate((src(n)[0], NEW[n][0])):
            im = im.resize((im.width*Z, im.height*Z), Image.NEAREST); sh.alpha_composite(im, ((i//2)*cw*2 + (i % 2)*cw, j*ch + 4))
    sh.save(SHEET); print('sheet', sh.size)
