# R6 U7 (iq-m5-346): the south's townsfolk, the Guild Quarter's household and the nurses given detail on today's shapes,
# after the user's sheets south_16 to 18: each keeps its silhouette, outline, face and hair pixel for pixel; its clothes
# gain folds, a belt with its buckle and a pouch, a neckline, and its trade's own pieces (the smith's leather apron, the
# guard's tabard device, a priest's stole, a sailor's stripes and neckerchief, a beggar's patches and ragged hem, the
# nobles' brocade and girdles, a courier's satchel strap, laced bodices), front and back. Nothing is laid on the rows
# the rig takes out of a person (view/rigdata.js PROP.cuts.person). Jasmine and Jovane, drawn whole, are left as they are.
# Usage: python3 tools/art/r6people.py <repo> <outdir> [--sheet <png>]     (lay in: tools/art/r6lay.py <repo> <outdir>)
import sys, os, re, json, colorsys
from PIL import Image
repo, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
SHEET = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
META = json.loads(re.match(r'export const META = (\{.*?\});\n', open(repo + '/src/gfx/atlas-meta.js').read(), re.S).group(1))
PG = {1: Image.open(repo + '/assets/atlas.png').convert('RGBA'), 2: Image.open(repo + '/assets/atlas2.png').convert('RGBA')}
def src(n): v = META[n]; return PG[2 if len(v) > 6 and v[6] == 1 else 1].crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5]
def H(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
CUT = {-17, -15, -7, -5, -3}                     # the person's rows the rig takes out (view/rigdata.js PROP.cuts.person)
def hsv(c): return colorsys.rgb_to_hsv(*[q/255 for q in c[:3]])
def shade(c, k):
    h, s, v = hsv(c); dh = -.012 if k < 1 else .01
    return tuple(int(q*255) for q in colorsys.hsv_to_rgb((h + dh) % 1, min(1, s*(1.08 if k < 1 else .94)), max(.06, min(1, v*k))))
def skinlike(c):
    h, s, v = hsv(c); return .015 < h < .12 and .18 < s < .7 and v > .3
LEATHER = [H('#8a5e3a'), H('#5e3c24'), H('#3e2616')]; GOLD = [H('#ffe08a'), H('#d8a238'), H('#8a5a18')]; IRON = [H('#d8d8dc'), H('#8a8c96')]
ROPE = [H('#d8c08a'), H('#9a7c48')]; WHITE = [H('#fbf6ea'), H('#d8cfba'), H('#a89a84')]
# each person's trade: (belt, pouch, extras)
ROLE = {
 'man': ('belt', 1, []), 'woman': ('belt', 0, ['apron']), 'merchant': ('belt', 1, ['strap', 'chain']), 'noble_m': ('gold', 0, ['brocade']), 'noble_f': ('gold', 0, ['brocade', 'laces']),
 'guard': ('belt', 0, ['device']), 'guard_b': ('belt', 0, ['device']), 'priest': ('cord', 0, ['stole']), 'smith': ('belt', 0, ['leatherapron', 'bracers']), 'child': ('rope', 0, []),
 'beggar': ('rope', 0, ['patches', 'ragged']), 'docker': ('belt', 1, ['patches']), 'miner': ('belt', 1, ['soot']), 'farmer': ('rope', 0, ['patches']), 'bard': ('belt', 0, ['sash']),
 'elder': ('belt', 0, []), 'fishwife': ('rope', 0, ['apron']), 'scholar': ('cord', 0, ['strap']), 'sailor': ('belt', 0, ['stripes', 'kerchief']), 'nun': ('cord', 0, []),
 'wench': ('belt', 0, ['laces', 'apron']), 'lamplighter': ('belt', 1, []), 'porter': ('belt', 1, ['patches']), 'courtesan': ('gold', 0, ['laces']),
 'novice': ('cord', 0, []), 'cook': ('belt', 0, ['apron']), 'clerk': ('belt', 1, ['strap']), 'courier': ('belt', 1, ['strap']), 'scout': ('belt', 1, ['strap']),
 'aide': ('belt', 0, ['apron']), 'apprentice': ('belt', 0, ['leatherapron']), 'groom': ('belt', 1, []), 'gardener': ('rope', 1, ['greenapron']), 'steward': ('gold', 1, ['chain']),
 'squire': ('belt', 0, ['device']), 'nurse': ('cord', 0, []), 'spa': (None, 0, []),
}
def role_of(n):
    b = re.sub(r'_bk$', '', n); b = re.sub(r'^(tf|hs|np)_', '', b)
    if b in ROLE: return b
    b2 = re.sub(r'_[a-d]$', '', b); return b2 if b2 in ROLE else None
def redraw(name):
    im, ax, ay = src(name); back = name.endswith('_bk'); role = role_of(name); belt, pouch, X = ROLE[role]
    px = im.load(); W, Hh = im.size; o = im.copy(); q = o.load()
    M = {(x, y) for y in range(Hh) for x in range(W) if px[x, y][3] > 0}
    edge = {(x, y) for (x, y) in M if any((x + dx, y + dy) not in M for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    R = lambda y: y - ay                                               # a row from the feet
    tall = min(R(y) for (x, y) in M) if M else -30
    k = (-30)/tall if tall < 0 else 1                                  # a child is shorter: its rows scaled from a grown person's
    row = lambda r: ay + int(round(r/k))                               # a grown person's row (from the feet) on this figure
    chin, waist = row(-23), row(-11)
    cloth = {(x, y) for (x, y) in M - edge if y > chin and not skinlike(px[x, y])}
    if not cloth: return o, ax, ay
    def span(y):
        xs = sorted(x for (x, yy) in cloth if yy == y)
        if not xs: return None
        # the torso's run: the run of cloth through the middle of the figure
        mid = ax; best = None; run = [xs[0]]
        for a, b in zip(xs, xs[1:]):
            if b == a + 1: run.append(b)
            else:
                if run[0] - 1 <= mid <= run[-1] + 1: best = run
                run = [b]
        if run[0] - 1 <= mid <= run[-1] + 1: best = run
        return (best[0], best[-1]) if best else None
    ok = lambda y: R(y) not in CUT                                      # never on a row the rig takes out
    # folds: the skirts and robes below the waist, the shirt's creases above it
    for (x, y) in cloth:
        f = ((x - ax)*1.0 + (y - waist)*.25*((x - ax)/4)) / 3.0; t = f - int(f) if f >= 0 else f - int(f) + 1
        if y > waist + 1 and t < .25: q[x, y] = shade(px[x, y], 1.14) + (255,)
        elif y > waist + 1 and .55 < t < .78: q[x, y] = shade(px[x, y], .84) + (255,)
        elif chin + 2 < y < waist - 1 and (x - ax) % 4 == 2 and (x + y) % 3 == 0: q[x, y] = shade(px[x, y], .9) + (255,)
    # the neckline
    s = span(chin + 1)
    if s and not back and ok(chin + 1):
        for x in range(max(s[0], ax - 1), min(s[1], ax + 1) + 1): q[x, chin + 1] = shade(px[x, chin + 1], .7) + (255,)
    has = set(X)
    lum = lambda c: .3*c[0] + .59*c[1] + .11*c[2]
    yy = waist + 3; worn = (ax, yy) in cloth and (ax - 3, yy) in cloth and abs(lum(px[ax, yy]) - lum(px[ax - 3, yy])) > 40
    if worn: has -= {'apron', 'leatherapron', 'greenapron'}             # an apron already worn (a nurse's cross, a cook's) is never painted over
    # aprons
    if has & {'apron', 'leatherapron', 'greenapron'} and not back:
        A = LEATHER if 'leatherapron' in has else [H('#7ea85a'), H('#567a3c'), H('#3a5428')] if 'greenapron' in has else WHITE
        top = row(-20) if 'leatherapron' in has else waist
        for (x, y) in cloth:
            if top <= y <= row(-2) and ax - 2 <= x <= ax + 2:
                q[x, y] = (A[0] if x == ax - 2 else A[2] if x == ax + 2 else A[1]) + (255,)
        if 'leatherapron' in has and ok(row(-20)): q[ax - 2, row(-20)] = LEATHER[2] + (255,) if (ax - 2, row(-20)) in cloth else q[ax - 2, row(-20)]
    if has & {'apron', 'leatherapron', 'greenapron'} and back:          # its strings tied at the small of the back
        for (x, y) in ((ax - 1, waist - 1), (ax + 1, waist - 1), (ax, waist)):
            if (x, y) in cloth and ok(y): q[x, y] = (LEATHER[1] if 'leatherapron' in has else WHITE[1]) + (255,)
    # the belt
    if belt and ok(waist):
        s = span(waist)
        if s:
            C = {'belt': LEATHER, 'rope': ROPE, 'cord': ROPE, 'gold': GOLD}[belt]
            for x in range(s[0], s[1] + 1): q[x, waist] = (C[0] if x < ax - 1 else C[1]) + (255,)
            if not back and belt in ('belt', 'gold'): q[ax, waist] = (GOLD[0] if belt == 'gold' else IRON[0]) + (255,)
            if belt in ('rope', 'cord') and not back and ok(waist + 1) and (ax + 1, waist + 1) in cloth: q[ax + 1, waist + 1] = C[1] + (255,)   # the knot's end
    if pouch and not back and ok(waist + 1) and ok(waist + 2):
        s = span(waist + 1)
        if s:
            x0 = s[1] - 2
            for (x, y, c) in ((x0, waist + 1, LEATHER[0]), (x0 + 1, waist + 1, LEATHER[1]), (x0, waist + 2, LEATHER[1]), (x0 + 1, waist + 2, LEATHER[2])):
                if (x, y) in cloth: q[x, y] = c + (255,)
    # straps across the body: a satchel's, a sash
    if has & {'strap', 'sash'}:
        C = [H('#c03a3a'), H('#7a2020')] if 'sash' in has else LEATHER
        for i in range(0, waist - chin):
            y = chin + 1 + i; x = (ax - 3 + i//2) if not back else (ax + 3 - i//2)
            if (x, y) in cloth and ok(y): q[x, y] = C[0 if i % 3 else 1] + (255,)
    if 'chain' in has and not back:
        for (x, y) in ((ax - 2, chin + 1), (ax - 1, chin + 2), (ax, chin + 3), (ax + 1, chin + 2), (ax + 2, chin + 1)):
            if (x, y) in cloth and ok(y): q[x, y] = (GOLD[0] if x == ax else GOLD[1]) + (255,)
    if 'device' in has and not back:                                   # the town's arms on the tabard, quartered
        y0 = row(-21)
        for j, rw in enumerate(('xox', 'oxo', 'xox')):
            for i, ch in enumerate(rw):
                p = (ax - 1 + i, y0 + j)
                if p in cloth and ok(p[1]): q[p] = (H('#f0d070') if ch == 'x' else H('#2a3a8a')) + (255,)
    if 'stole' in has:
        for y in range(chin + 1, row(-3)):
            for x in ((ax - 2, ax + 2) if not back else ()):
                if (x, y) in cloth and ok(y): q[x, y] = (GOLD[1] if (R(y) + 13) % 6 else GOLD[0]) + (255,)
        y = row(-12)
        for (x, yy) in ((ax - 2, y - 1), (ax - 3, y), (ax - 1, y), (ax + 2, y - 1), (ax + 1, y), (ax + 3, y)):
            if (x, yy) in cloth and ok(yy) and not back: q[x, yy] = GOLD[0] + (255,)
    if 'stripes' in has:
        for (x, y) in cloth:
            if chin + 1 < y < waist and (R(y)) % 2 == 0 and ok(y): q[x, y] = WHITE[0 if x < ax else 1] + (255,)
    if 'kerchief' in has and not back:
        for (x, y) in ((ax - 1, chin + 1), (ax, chin + 1), (ax + 1, chin + 1), (ax, chin + 2)):
            if (x, y) in M and ok(y): q[x, y] = H('#d83a2a') + (255,)
    if 'laces' in has and not back:
        for y in range(row(-21), waist):
            if ok(y) and (ax, y) in cloth: q[ax, y] = (WHITE[0] if y % 2 else H('#3a2418')) + (255,)
    if 'brocade' in has:
        for (x, y) in cloth:
            if (x*3 + y*5) % 7 == 0 and ok(y): q[x, y] = shade(GOLD[1], .9 if x > ax else 1.05) + (255,)
    if 'patches' in has:
        for (cx, cy) in ((ax - 2, row(-12)), (ax + 2, row(-2))):
            for (x, y) in ((cx, cy), (cx + 1, cy), (cx, cy + 1), (cx + 1, cy + 1)):
                if (x, y) in cloth and ok(y): q[x, y] = shade(px[x, y], 1.25 if (x + y) % 2 else .75) + (255,)
    if 'soot' in has:
        for (x, y) in cloth:
            if (x*7 + y*3) % 11 == 0: q[x, y] = shade(px[x, y], .62) + (255,)
    if 'bracers' in has and not back:
        for (x, y) in M - edge:
            if skinlike(px[x, y]) and row(-14) <= y <= row(-12) and abs(x - ax) >= 4 and ok(y): q[x, y] = LEATHER[1 if y % 2 else 0] + (255,)
    if 'ragged' in has:                                                 # a ragged hem: notches bitten from the bottom of the clothes
        hem = {}
        for (x, y) in cloth:
            if y < row(-1): hem[x] = max(hem.get(x, -99), y)
        for x, y in hem.items():
            if x % 3 == 1 and (x, y + 1) not in cloth: q[x, y] = shade(px[x, y], .45) + (255,)
    return o, ax, ay
NEW = {}
for n in META:
    if re.match(r'^(tf_(?!n_|cart|jasmine|jovane)|hs_|np_)', n) and role_of(n): NEW[n] = redraw(n)
anch = {}
for n, (im, ax, ay) in NEW.items(): im.save(os.path.join(out, n + '.png')); anch[n] = [ax, ay]
json.dump(anch, open(os.path.join(out, 'anchors.json'), 'w')); print('people', len(NEW))
if SHEET:
    names = sorted(n for n in NEW if not n.endswith('_bk'))[:36]; Z = 5; cw, ch = 19*Z, 38*Z
    sh = Image.new('RGBA', (12*cw, ((len(names) + 5)//6)*ch*2), (42, 38, 50, 255))
    for i, n in enumerate(names):
        for j, (a, b) in enumerate(((src(n)[0], NEW[n][0]), (src(n + '_bk')[0] if n + '_bk' in META else None, NEW.get(n + '_bk', (None,))[0]))):
            for kk, im in enumerate((a, b)):
                if im is None: continue
                im = im.resize((im.width*Z, im.height*Z), Image.NEAREST); sh.alpha_composite(im, ((i % 6)*2*cw + kk*cw + (cw - im.width)//2, (i//6)*ch*2 + j*ch + ch - im.height - 3))
    sh.save(SHEET); print('sheet', sh.size)
