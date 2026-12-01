# R6 U8 (iq-m5-346): the south's monster families, their masters' older great forms and the beasts and crawlers not
# redrawn since iq-m5-080 given detail on today's shapes, after the user's sheets south_01 to 11: every silhouette and
# outline kept pixel for pixel; inside it a rim of light from the upper left and a deeper shade at the lower right, the
# family's own surface (bone cracked, stone fissured, bark grained, cloth folded, hide and muscle, fungal spots, the
# drowned's barnacles and weed, the demons' ember cracks, the bound spirits' veins of their element, rime's glints, the
# blight's rot), and eye-fire (eyes burning bright in their own colour with a core) on every face seen from the front.
# Blind and veiled faces stay without eyes. Met before and left alone: the north's families (northref368), the epic
# families' masters (great330b), the great beasts and giants (beasts333b), the dogs and wolves (canines330c).
# Usage: python3 tools/art/r6monsters.py <repo> <outdir> [--sheet <png>]   (lay in: tools/art/r6lay.py <repo> <outdir>)
import sys, os, re, json, colorsys
from PIL import Image
repo, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
SHEET = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
META = json.loads(re.match(r'export const META = (\{.*?\});\n', open(repo + '/src/gfx/atlas-meta.js').read(), re.S).group(1))
PG = {1: Image.open(repo + '/assets/atlas.png').convert('RGBA'), 2: Image.open(repo + '/assets/atlas2.png').convert('RGBA')}
def src(n): v = META[n]; return PG[2 if len(v) > 6 and v[6] == 1 else 1].crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5]
def hsv(c): return colorsys.rgb_to_hsv(*[q/255 for q in c[:3]])
def tone(c, k, dh=0.):
    h, s, v = hsv(c); return tuple(int(q*255) for q in colorsys.hsv_to_rgb((h + dh + (-.01 if k < 1 else .012)) % 1, max(0, min(1, s*(1.06 if k < 1 else .93))), max(.05, min(1, v*k)))) + (255,)
def H(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
SOUTH = ['undead', 'cultist', 'construct', 'fungal', 'drowned', 'fey', 'demon', 'barrow', 'sylvan', 'bound', 'troll', 'giant', 'gloom', 'crone', 'wraith', 'lightless', 'blight', 'rime']
SURF = {'undead': 'bone', 'barrow': 'bone', 'cultist': 'cloth', 'crone': 'cloth', 'wraith': 'cloth', 'gloom': 'hide', 'construct': 'stone', 'troll': 'hide', 'giant': 'hide',
        'fungal': 'spots', 'drowned': 'barnacle', 'fey': 'shimmer', 'demon': 'ember', 'bound': 'vein', 'sylvan': 'bark', 'lightless': 'vein', 'blight': 'rot', 'rime': 'frost', 'beast': 'hide', 'crag': 'hide', 'brood': 'hide', 'lurker': 'barnacle'}
VEIN = {'demon': H('#ffb040'), 'lightless': H('#e8e0f0'), 'bound_flame': H('#ffb040'), 'bound_frost': H('#bfefff'), 'bound_storm': H('#f6f0a0'), 'bound': H('#c8f0ff')}
NOEYES = re.compile(r'(blind|veil|hollow|mask|hood$|bald)')        # blind, veiled, hollow-faced, masked: no eyes to burn
EYE = {'undead': (H('#fff0b0'), H('#ff5a2a')), 'barrow': (H('#e0fff0'), H('#3adca0')), 'cultist': (H('#fff0b0'), H('#ff4a2a')), 'demon': (H('#fff4b0'), H('#ff7a1a')),
       'fey': (H('#f0fff0'), H('#7aff9a')), 'wraith': (H('#f0f8ff'), H('#7ad8ff')), 'rime': (H('#ffffff'), H('#8ae0ff')), 'bound': (H('#ffffff'), H('#9ae8ff')),
       'crone': (H('#fff4b0'), H('#e8c020')), 'troll': (H('#fff0a0'), H('#e0a020')), 'giant': (H('#fff0c0'), H('#c89040')), 'construct': (H('#ffffff'), H('#40c8ff')),
       'drowned': (H('#f0fff8'), H('#40e0b0')), 'fungal': (H('#fffff0'), H('#c8ff50')), 'sylvan': (H('#fffff0'), H('#a0ff60')), 'blight': (H('#fffff0'), H('#b0d040')),
       'gloom': (H('#ffffff'), H('#c0c0ff')), 'lightless': (H('#ffffff'), H('#e0e0ff')), 'beast': (H('#fff0b0'), H('#ff8a2a')), 'crag': (H('#fff0b0'), H('#ffb030')), 'brood': (H('#fff0c0'), H('#ff3a3a')), 'lurker': (H('#f0fff0'), H('#60ffc0'))}
def fam_of(n): p = n.split('_'); return p[1]
def redraw(name):
    im, ax, ay = src(name); back = name.endswith('_bk'); fam = fam_of(name); px = im.load(); W, Hh = im.size; o = im.copy(); q = o.load()
    M = {(x, y) for y in range(Hh) for x in range(W) if px[x, y][3] > 0}
    if len(M) < 12: return o, ax, ay
    edge = {(x, y) for (x, y) in M if any((x + dx, y + dy) not in M for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    I = M - edge
    lit = lambda x, y: (x - 1, y) in edge or (x, y - 1) in edge or (x - 1, y - 1) not in M
    shd = lambda x, y: (x + 1, y) in edge or (x, y + 1) in edge
    surf = SURF.get(fam, 'hide'); key = fam + ('_' + name.split('_')[2] if fam == 'bound' and len(name.split('_')) > 2 else '')
    big = W > 30 or Hh > 40
    def dist(x, y, sx, sy):                                        # how far in from the edge on that side (1, 2 or more)
        return 1 if (x + sx, y) not in I or (x, y + sy) not in I else 2 if (x + 2*sx, y) not in I or (x, y + 2*sy) not in I else 3
    PALE_OK = fam in ('rime', 'wraith', 'lightless', 'bound', 'fey')      # white is their own flesh, not steel
    fur = name[:3] == 'mq_' or fam in ('beast', 'crag')
    for (x, y) in I:
        c = px[x, y]
        if c[3] < 200: continue
        h, s, v = hsv(c)
        if v > .92 and s > .45: continue                            # what already glows keeps its glow
        dl, dr = dist(x, y, -1, -1), dist(x, y, 1, 1)
        k = 1.
        if dl == 1 and dr > 1: k = 1.32                             # the rim of light, a full step, from the upper left
        elif dl == 2 and big and dr > 2: k = 1.14
        if dr == 1 and dl > 1: k = .6                               # the deeper shade opposite
        elif dr == 2 and big and dl > 2: k = .8
        if not PALE_OK and s < .12 and v > .66 and not (surf == 'bone' and .05 < h < .17):
            q[x, y] = tone(c, 1. if dl == 1 or (x + 1, y) not in I else .6); continue    # steel forged: dark, its edge alone bright
        hsh = (x*73856093 ^ y*19349663) & 1023
        if surf == 'bone' and v > .45 and (x - 2*y) % 7 == 0 and (x + y) % 5 < 2: k *= .55                 # cracks in the bone
        elif surf == 'stone' and s < .35 and (((x + 2*y) % 9 == 0 and (x*y) % 3) or hsh % 13 == 0): k *= .55   # fissures
        elif surf == 'stone' and s < .35 and (x + 2*y) % 9 == 1: k *= 1.15                                   # their lit lip
        elif surf == 'bark' and .02 < h < .16: k *= .7 if x % 3 == 1 else 1.12 if x % 3 == 2 else 1.     # grain, a lit ridge beside each groove
        elif fur and ((x + y)//2 + hsh) % 4: k *= 1.18 if (x - y) % 4 == 0 else .78 if (x - y) % 4 == 2 else 1.                      # fur in strokes, lit along each ridge
        elif surf == 'cloth':
            f = (x - W/2 + .3*(y - Hh/2))/3.2; t = f - int(f) if f >= 0 else f - int(f) + 1
            k *= 1.2 if t < .2 else .72 if .55 < t < .78 else 1.
        elif surf == 'hide' and (hsh % 7 == 0 or (x + 3*y) % 11 == 0): k *= .72                                # pores, folds and scars
        elif surf == 'spots' and hsh % 9 == 0: q[x, y] = tone(c, 1.45, .02); continue
        elif surf == 'barnacle' and hsh % 11 == 0: q[x, y] = H('#d8d0b8') + (255,); continue
        elif surf == 'rot' and hsh % 9 == 0: q[x, y] = tone(H('#6a7a2a'), .9); continue
        elif surf == 'frost' and hsh % 13 == 0: q[x, y] = (240, 250, 255, 255); continue
        elif surf == 'shimmer' and hsh % 17 == 0: q[x, y] = tone(c, 1.45, .05); continue
        elif surf in ('ember', 'vein') and s > .2 and ((x + y) % 6 == 0 and hsh % 3 == 0):
            vc = VEIN.get(key, VEIN.get(fam, VEIN['bound'])); q[x, y] = (tone(vc, .95) if hsh % 2 else tone(vc, .75)); continue
        if k != 1.: q[x, y] = tone(c, k)
    # eye-fire: the face's eyes (small bright or dark marks in the head's upper part) burning in the family's colour
    head = name.startswith('mh_') or name.startswith('mg_') or name[:3] in ('mq_', 'mc_')
    if head and not back and not NOEYES.search(name):
        core, fire = EYE.get(fam, EYE['beast'])
        top = min(y for (x, y) in M); bot = max(y for (x, y) in M); hh = bot - top
        band = (top + int(hh*.3), top + max(3, int(hh*.78))) if name.startswith('mh_') else (top + int(hh*.06), top + max(3, int(hh*.32))) if name.startswith('mg_') else (top, top + max(3, int(hh*.6)))
        side = name[:3] in ('mq_', 'mc_'); xs_ = [x for (x, y) in M]; x_lo = min(xs_) + int((max(xs_) - min(xs_))*.62) if side else -1      # a beast side-on faces right: its eye at the head's end
        cand = []
        for (x, y) in I:
            if not (band[0] <= y <= band[1]) or x < x_lo: continue
            h, s, v = hsv(px[x, y])
            if (s > .45 and v > .55 and (h < .2 or h > .9 or .25 < h < .6)) or v < .18: cand.append((x, y, v))
        # pick the eyes: marks in a pair on one row, or the brightest one
        rows = {}
        for (x, y, v) in cand: rows.setdefault(y, []).append(x)
        eyes = []
        if side: rows = {}
        for y in sorted(rows):
            xs = sorted(rows[y])
            for a in xs:
                for b in xs:
                    if 2 <= b - a <= 5: eyes = [(a, y), (b, y)]; break
                if eyes: break
            if eyes: break
        if side:                                                    # side-on: the one eye, the coloured or dark mark nearest the snout
            eyes = [max(cand, key=lambda t: (t[0], -t[1]))[:2]] if cand else []
        elif not eyes and cand: x, y, v = max(cand, key=lambda t: (t[2] if t[2] > .5 else 0, -t[1])); eyes = [(x, y)] if v > .5 else []
        for (x, y) in eyes:
            q[x, y] = core + (255,)
            for (dx, dy) in ((1, 0), (0, 1)):
                if (x + dx, y + dy) in I: q[x + dx, y + dy] = fire + (255,)
    return o, ax, ay
CANINE = re.compile(r'^(mq_beast_wolf|mq_undead_hound|mq_demon_hound|mq_blight_hound|mq_crag_wolf)')
def want(n):
    if not re.match(r'^(mb_|mh_|mw_|mq_|mc_|mg_)', n) or re.match(r'^mh_.*_bk$', n) or CANINE.match(n) or n.startswith('mgq_') or n.startswith('mgc_'): return False
    p = n.split('_'); fam = p[1]
    if n.startswith('mw_'): return p[1] in ('maul', 'daggers', 'bow', 'staff', 'censer', 'tome') or (fam in ('bound', 'rime'))
    if n.startswith('mg_'): return fam in SOUTH and not re.match(r'^mg_(gb|lightless|blight|rime|crag)_', n)
    if n.startswith(('mq_', 'mc_')): return fam in SOUTH + ['beast', 'crag', 'brood', 'lurker'] and not n.startswith('mc_beetle_')
    return fam in SOUTH
NEW = {n: redraw(n) for n in META if want(n)}
anch = {}
for n, (im, ax, ay) in NEW.items(): im.save(os.path.join(out, n + '.png')); anch[n] = [ax, ay]
json.dump(anch, open(os.path.join(out, 'anchors.json'), 'w')); print('monsters', len(NEW))
if SHEET:
    names = [n for n in sorted(NEW) if not n.endswith('_bk') and (n.startswith('mh_') or n.startswith('mg_') or n.startswith('mb_') or n.startswith('mq_'))][:64]
    Z = 4; cw = max(NEW[n][0].width for n in names)*Z + 8; ch = max(NEW[n][0].height for n in names)*Z + 8; cols = 8
    sh = Image.new('RGBA', (cols*cw*2, ((len(names) + cols - 1)//cols)*ch), (42, 38, 50, 255))
    for i, n in enumerate(names):
        for j, im in enumerate((src(n)[0], NEW[n][0])):
            im = im.resize((im.width*Z, im.height*Z), Image.NEAREST); sh.alpha_composite(im, ((i % cols)*2*cw + j*cw + (cw - im.width)//2, (i//cols)*ch + ch - im.height - 4))
    sh.save(SHEET); print('sheet', sh.size)
