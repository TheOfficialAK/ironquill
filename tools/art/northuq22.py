# The Armoury Plan's G22: the north's twelve uniques (legendary and ancestral) and twenty-four named epics, drawn by the
# method of tools/art/armoury353.py (as G20's masterworks, tools/art/northmw20.py) (each piece's own
# base in the hand that holds it, in its two colours, with its sign at its head read from its look's words; its icon and
# floor sprite), its helpers taken from that script as they stand. A weapon on one of the north's eight bases is drawn from
# that base's own art (tools/art/northbases19.py); an armour piece made the north's way (lamellar, felt, sealskin) from
# its type's own layers (tools/art/northarmour19.py), so it reads as what it is. Laid in the atlas's free space
# (tools/art/lay368.py), nothing already there moved.
#   python3 tools/art/northuq22.py <repo> [--sheet <dir>] [--lay]
# Laid on the atlas's second page.
import os, sys, re, json
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
A353 = open(os.path.join(here, 'armoury353.py')).read()
a = A353.index('# ------------------------------------------------------------------ the tables, read from the game\'s own data files (node)')
exec(A353[:a])
VAR_OF.update({'Seax': 'seax', 'Ice Axe': 'iceaxe', 'Whalebone Club': 'whalebone', 'Sledge Maul': 'sledge', 'Horn Bow': 'horn', 'Harpoon': 'harpoon',
               'Rune-Staff': 'rune', 'Frame Drum': 'drum', 'Rod': 'rod', 'Round Shield': 'round', 'Fiddle': 'fiddle', 'Grimoire': 'grim'})
DEF_VAR['lute'] = 'lute'
import subprocess
D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const U = await import('./src/sim/uniquedata.js'), N = await import('./src/sim/renowned.js'); console.log(JSON.stringify({u: U.UNIQUES, n: N.NAMED}));"], cwd=repo).decode())
NORTH = {'fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry'}
G22N = ['bellhammer', 'slaterhood', 'hornkingtorc', 'icetombgreaves', 'wolfgateaxe', 'mereicemitts', 'maresbridle', 'wolfjarlmantle', 'beesmoker', 'greyroodstaff', 'oakmootbracers', 'brokenmoon',
        'claimpick', 'mattockhelm', 'assayloupe', 'glasscenser', 'houndseax', 'stonering', 'calvingshield', 'hungerbow', 'smugglerboots', 'flenserknife', 'stavefiddle', 'skaldhelm']
UQ = {k: v for k, v in D['u'].items() if v[4] in NORTH}; NM = {k: D['n'][k] for k in G22N}
b = A353.index("def piece_art("); e = A353.index('for uid, U in D[\'uniques\'].items():')
exec(A353[b:e])
# an armour piece made the north's way: its type's own layers stand in for the plain epic ones piece_art reads
_get = get
def get(n):
    m = re.match(r'^(hb|hh)_(\w+?)_epi(_bk)?$', n or '')
    if TYPED and m:
        t = '%s_%s_%s_%s%s' % (m.group(1), m.group(2), TYPED, TRAR[0], m.group(3) or '')
        if have(t): FROM[0] = True; return _get(t)
    m = re.match(r'^(hgl|hbt)_knight_epi_2(_bk)?$', n or '')
    if TYPED and m:
        t = '%s_%s_%s_2%s' % (m.group(1), TYPED, TRAR[0], m.group(2) or '')
        if have(t): FROM[0] = True; return _get(t)
    FROM[0] = False; return _get(n)
FROM = [False]; TRAR = ['epi']
AT_RAR = {'hearthfeltcoat': 'leg'}      # (the Hearthwain coat's red-and-cream border is the felt's red one)
_recolour = recolour
def recolour(im, B, T, *a):
    return im.copy() if TYPED and FROM[0] else _recolour(im, B, T, *a)      # (a piece made the north's way keeps its type's own colours; only its sign is laid on)
TYPED = None
for uid, U in UQ.items():
    kind, slot = U[1], U[5]; TYPED = None; TRAR[0] = 'leg'
    piece_art('u', uid, kind if kind else slot, slot or ('weapon' if kind not in OFF else 'offhand'), U[10] if len(U) > 10 else None, U[9], U[8] + ' ' + U[0], ['leg', 'anc'])
TYPED = None
for nid, N in NM.items():
    piece_art('n', nid, N['kind'] if N['slot'] in ('weapon', 'offhand') else N['slot'], N['slot'], N.get('base'), N['cols'], N['look'] + ' ' + N['name'], ['epi'])
TYPED = None
# ---- every piece that is not a weapon drawn by hand (the bar of G21's helms: real form, banded light, coloured edges, no
# flat fill), and the four named helms on the head front and back, over what the recolour above laid
import northsets21 as N21
from PIL import Image as _Im
R2, GL2, sh, orb2, dots2, rect2, oval2, poly2, line2, ring2, hi2 = N21.R, N21.GL, N21.shade, N21.orb, N21.dots, N21.rect, N21.oval, N21.poly, N21.line, N21.ring, N21.hi
rp = N21.ramp
def blank16(): return _Im.new('RGBA', (16, 16), (0, 0, 0, 0))
def helm22(key, back):
    im = N21.blank(N21.W0, N21.H0); f = not back; CX, CY, RX, RY = N21.CX, N21.CY, N21.RX, N21.RY
    if key == 'slaterhood':      # oiled leather sewn over with grey slates in courses like a roof, each course's lower edge shadowed over the next
        cells = N21.hood(im, R2['leather'], f, low=11); C = set(cells); SL = rp('#6a6a78'); FACE = set(oval2(16.6, 8.4, 2.4, 2.8)) if f else set()
        for (y, x0) in ((9, 8), (7, 9), (5, 8), (3, 9)):
            for x in range(x0, 20, 3):
                for (dx, dy, c) in ((0, 0, SL[3]), (1, 0, SL[2]), (0, 1, SL[2]), (1, 1, SL[1]), (2, 1, SL[0])):
                    q = (x + dx, y + dy)
                    if q in C and q not in FACE: dots2(im, [q], c)
        N21.faceshadow(im, R2['leather'], f)
    elif key == 'brokenmoon':    # a silver circlet holding half a moonstone at the brow, the break edged in gold
        N21.metalband(im, R2['silver'], 5)
        mx = 16 if f else 13; stone = [q for q in oval2(mx, 3, 1.8, 1.8) if q[0] <= mx]; orb2(im, rp('#d8e0f0'), stone, mx - .3, 2.6, 2, 2, shine=True)
        dots2(im, [(mx, y) for y in range(2, 5)], R2['gold'][3]); dots2(im, [(mx - 1, 2)], (244, 248, 255))
    elif key == 'mattockhelm':   # a kettle helm of star-iron, its brim casting a shadow on the face, a lamp-bracket at the brow
        dome = [q for q in oval2(CX, 6.4, 4.8, 4) if q[1] <= 7]; orb2(im, R2['skyiron'], dome, CX, 6.4, 4.8, 4, shine=True)
        brim = rect2(7, 7, 19, 8); orb2(im, R2['skyiron'], brim, CX, 7, 7, 2, shine=True); dots2(im, [(x, 9) for x in range(14, 19)] if f else [], R2['skyiron'][0])
        dots2(im, [(x, 7) for x in range(8, 19, 3)], hi2(R2['steel'][3], .3))
        if f: sh(im, R2['brass'], [(18, 4), (19, 4), (18, 5), (19, 5)]); dots2(im, [(19, 4)], GL2['amber'])
    elif key == 'skaldhelm':     # a sealskin helm, whalebone cheek-pieces hanging at the sides, barnacles at the crown, a gull feather
        cap = N21.skull(8); orb2(im, R2['sealgrey'], cap, CX, CY, RX, RY, shine=True)
        for cx in ((9,) if f else (8, 18)): orb2(im, R2['whalebone'], rect2(cx, 8, cx + 1, 12), cx + .5, 10, 1.5, 3)
        if f: orb2(im, R2['whalebone'], rect2(16, 8, 17, 11), 16.5, 9.5, 1.5, 2.5)
        dots2(im, [(11, 3), (13, 3), (12, 4), (15, 3)], R2['bone'][3]); dots2(im, [(11, 4), (14, 4)], R2['sealgrey'][0])
        fe = line2(10, 4, 8, 0) if f else line2(16, 4, 18, 0); dots2(im, fe, R2['feather'][3]); dots2(im, [(x + 1, y) for x, y in fe], R2['feather'][1]); dots2(im, fe[-1:], (60, 60, 66))
    b = im.getbbox(); return (im.crop(b), N21.AX - b[0], N21.AY - b[1])
HELM_COV = {'slaterhood': 'full', 'brokenmoon': 'open', 'mattockhelm': 'cap', 'skaldhelm': 'cap'}
COVER = {}
for key in HELM_COV:
    for c in CALLINGS:
        for suf, bk in (('', False), ('_bk', True)): n = 'hh_%s_n_%s%s' % (c, key, suf); put(n, *helm22(key, bk)); COVER[n] = HELM_COV[key]
def helmicon(key):
    im, ax, ay = helm22(key, False); c = blank16(); w, h = im.size
    if w > 16: im = im.crop(((w - 16)//2, 0, (w - 16)//2 + 16, h)); w = 16
    if h > 16: im = im.crop((0, h - 16, w, h)); h = 16
    c.alpha_composite(im, ((16 - w)//2, 15 - h))
    if key == 'slaterhood':
        px = c.load()
        for q in [(x, y) for x in range(16) for y in range(16)]:
            pass
    return c
IC = {}
def I2(f): IC[f.__name__[2:]] = f; return f
@I2
def i_hornhaugh():      # a long valley horn curving up to a wide flared mouth bound in iron, a mouthpiece of bone, its strap
    c = blank16(); pts = [(round(2 + 10*t + 2*t*t), round(13 - 4*t - 6*t*t)) for t in [k/14 for k in range(15)]]; cells = []
    for i, (x, y) in enumerate(pts): r = .7 + (i/14)**2*2.4; cells += oval2(x, y, r, r)
    sh(c, R2['horn'], cells); x, y = pts[-1]; mouth = N21.ring(x, y, .8, 2.6); orb2(c, R2['steel'], mouth, x - .8, y - .8, 3, 3, shine=True); dots2(c, [(x, y)], (46, 38, 32))
    dots2(c, [pts[0], (pts[0][0], pts[0][1] + 1)], R2['bone'][3]); dots2(c, [(pts[i][0], pts[i][1] - 1) for i in (3, 6, 9)], R2['horn'][3])
    dots2(c, line2(1, 14, 6, 15), R2['leather'][1]); return c
@I2
def i_moonpelt():       # a grey wolf pelt, its head a hood with ears and a muzzle over the brow, the legs hanging, silver in the fur
    c = blank16(); G = rp('#7a7a82'); sh(c, G, poly2([(4, 4), (12, 4), (14, 15), (2, 15)])); orb2(c, G, oval2(8, 3.5, 3.4, 2.6), 7.5, 3, 3.6, 3, shine=False)
    dots2(c, [(5, 1), (6, 1), (10, 1), (11, 1)], G[0]); dots2(c, [(6, 2), (10, 2)], G[1]); dots2(c, [(8, 5), (9, 5)], (40, 36, 40)); dots2(c, [(7, 4), (10, 4)], (220, 200, 80))
    for (x, y) in ((4, 8), (6, 10), (11, 9), (5, 13), (10, 12)): dots2(c, [(x, y)], R2['silver'][3])
    dots2(c, [(2, 14), (3, 15), (13, 14), (14, 15)], G[0]); return c
@I2
def i_glassfall():      # dark hide gloves, star-glass knuckles glowing before the fall
    c = blank16(); N21.glove(c, R2['smoke'], rect2(3, 11, 11, 15), R2['smoke']); dots2(c, [(6, 5), (8, 4), (10, 5)], R2['glass'][3]); dots2(c, [(6, 6), (8, 5), (10, 6)], R2['glass'][1]); dots2(c, [(8, 4)], GL2['star']); return c
@I2
def i_rimeforge():      # lamellar of rime-forged iron, the lames in courses, frost in the lacing
    c = blank16(); RI = rp('#8aa0b0'); N21.coat(c, RI); px = c.load()
    for y in range(4, 15, 2):
        for x in range(3, 14):
            if px[x, y][3] and px[x, y][:3] != RI[0]: dots2(c, [(x, y)], RI[1] if x > 9 else RI[2])
            if px[x, y][3] and px[x, y][:3] != RI[0] and x % 3 == 0: dots2(c, [(x, y - 1)], hi2(RI[3], .5))
    dots2(c, [(5, 6), (9, 10), (6, 12), (11, 5)], (236, 246, 255)); return c
@I2
def i_selkiecomb():     # a sea-silver comb seen side on: a deep back worked as a curling wave, close-set teeth, water beading on it
    c = blank16(); S = R2['seasilver']; back = poly2([(1, 9), (4, 5), (8, 4), (12, 5), (15, 8), (15, 10), (1, 10)]); orb2(c, S, back, 7, 5, 8, 5, shine=True)
    dots2(c, [(5, 6), (6, 7), (8, 6), (10, 7), (11, 6)], R2['blue'][2]); dots2(c, [(6, 6), (9, 6)], R2['blue'][3])
    for x in range(2, 15): dots2(c, [(x, 11), (x, 12)] + ([(x, 13)] if x % 2 else []), S[2] if x < 9 else S[1]); dots2(c, [(x, 14)] if x % 2 else [], S[0])
    dots2(c, [(4, 13), (11, 12)], (190, 230, 245)); dots2(c, [(3, 5)], hi2(S[3], .6)); return c
@I2
def i_hornkingtorc():   # a heavy torc of twisted horn, a gold ram's head capping each end
    c = blank16(); arc = [(round(8 + 6*math.cos(a)), round(8 - 5*math.sin(a))) for a in [math.pi*(.2 + 1.6*k/18) for k in range(19)]]; cells = []
    for p in arc: cells += oval2(p[0], p[1], 1.1, 1.1)
    sh(c, R2['horn'], cells); [dots2(c, [p], R2['horn'][3] if p[0] < 8 else R2['horn'][1]) for i, p in enumerate(arc) if i % 2]
    for (x, y) in (arc[0], arc[-1]): orb2(c, R2['gold'], oval2(x, y + 1, 1.6, 1.4), x - .3, y + .5, 2, 2, shine=True); dots2(c, [(x - 1, y)], R2['gold'][0])
    return c
@I2
def i_icetombgreaves(): # greaves of pale steel rimed white, a crown pricked on the knee
    c = blank16(); P = rp('#b8c8d8'); N21.boot(c, P, rect2(4, 13, 15, 15), P); dots2(c, [(6, 5), (7, 4), (8, 5)], R2['gold'][3]); dots2(c, [(5, 9), (9, 11), (12, 13)], (240, 248, 255)); return c
@I2
def i_mereicemitts():   # sealskin mittens lined in fur, a crust of mere-ice at the cuff
    c = blank16(); S = R2['sealgrey']; sh(c, S, poly2([(4, 15), (4, 7), (6, 3), (11, 3), (12, 7), (11, 15)])); sh(c, S, poly2([(11, 8), (14, 7), (14, 10), (12, 11)]))
    sh(c, R2['fur'], rect2(3, 12, 12, 15)); dots2(c, [(4, 12), (6, 12), (9, 12), (11, 12)], (220, 238, 250)); dots2(c, [(5, 13), (10, 13)], (180, 210, 230)); return c
@I2
def i_maresbridle():    # a ring made from a bridle's bit, black iron, a white horsehair knot
    c = blank16(); N21.ringshape(c, R2['iron']); sh(c, rp('#2a2a30'), rect2(3, 9, 5, 11)); sh(c, rp('#2a2a30'), rect2(11, 9, 13, 11)); sh(c, rp('#e8e4dc'), [(7, 4), (8, 4), (9, 4), (8, 3), (8, 5)]); dots2(c, line2(8, 5, 7, 8), rp('#e8e4dc')[2]); return c
@I2
def i_wolfjarlmantle(): # black wolf hides stitched with red thread, a jarl's brooch at the shoulder
    c = blank16(); B = rp('#3a3a40'); N21.coat(c, B); dots2(c, line2(6, 4, 6, 15) + line2(10, 5, 10, 15), R2['red'][2]); dots2(c, [(6, y) for y in range(5, 15, 2)], R2['red'][0])
    orb2(c, R2['gold'], oval2(11.5, 4, 1.6, 1.6), 11, 3.5, 2, 2, shine=True); dots2(c, [(3, 15), (13, 15), (8, 15)], B[0]); return c
@I2
def i_beesmoker():      # a tin bee-smoker, its leather bellows, a thread of smoke from the spout
    c = blank16(); orb2(c, rp('#a8a8a0'), rect2(6, 6, 11, 14), 8, 9, 4, 6, shine=True); orb2(c, rp('#a8a8a0'), poly2([(7, 6), (10, 6), (9, 3), (8, 3)]), 8.5, 4, 2, 2)
    sh(c, R2['leather'], poly2([(2, 8), (6, 7), (6, 13), (2, 12)])); dots2(c, [(3, 9), (3, 11)], R2['leather'][3]); dots2(c, [(9, 2), (10, 1), (11, 0)], (200, 200, 196)); dots2(c, [(8, 1)], (170, 170, 168)); return c
@I2
def i_oakmootbracers(): # oak-bark bracers laced with green cord, an acorn bead on each
    c = blank16(); sh(c, R2['bark'], poly2([(3, 10), (11, 3), (14, 6), (6, 13)]))
    for t in (5, 8, 11): dots2(c, line2(t - 1, 13 - t + 2, t + 2, 13 - t + 5), R2['green'][2])
    orb2(c, R2['bark'], oval2(12, 11, 1.4, 1.6), 11.5, 10.5, 2, 2, shine=True); dots2(c, [(12, 9), (11, 9), (13, 9)], R2['leaf'][1]); return c
@I2
def i_assayloupe():     # a brass loupe on its chain, the lens cut from star-glass, a glint across it
    c = blank16(); N21.chain(c, R2['brass'], 2, 9, 1, 5); orb2(c, R2['brass'], N21.ring(9, 10, 2.6, 4.4), 9, 10, 5, 5, shine=True); orb2(c, R2['glass'], oval2(9, 10, 2.4, 2.4), 8, 9, 3, 3, shine=True); dots2(c, line2(8, 9, 10, 11), GL2['glass']); return c
@I2
def i_stonering():      # a ring of grey stone cut with a single counting-rune
    c = blank16(); St = rp('#8a8a8a'); orb2(c, St, N21.ring(8, 9, 2.6, 5), 8, 9, 5.5, 5.5); dots2(c, [(7, 4), (8, 4), (8, 5), (9, 3)], R2['blue'][3]); dots2(c, [(8, 3)], (190, 214, 255)); return c
@I2
def i_smugglerboots():  # soft sealskin boots, a pocket sewn inside each, a coin showing
    c = blank16(); N21.boot(c, R2['sealgrey']); sh(c, rp('#4a5a60'), rect2(6, 4, 9, 7)); orb2(c, R2['gold'], [(7, 5), (8, 5), (7, 6), (8, 6)], 7.5, 5.5, 1, 1, shine=True); return c
def pelt(n, back):
    im, ax, ay = NEW[n]; cv = _Im.new('RGBA', (26, 40)); cv.alpha_composite(im, (13 - ax, 34 - ay)); G = rp('#7a7a82')
    if not back:      # the pelt round the shoulders, ragged at its edge; the wolf's head on the near shoulder, ears up, an eye
        orb2(cv, G, [q for q in poly2([(7, 12), (19, 12), (20, 17), (17, 16), (14, 18), (11, 16), (8, 18), (6, 16)])], 13, 11, 8, 6)
        orb2(cv, G, oval2(17, 11.5, 2.4, 2), 16.6, 11, 2.6, 2.4); dots2(cv, [(16, 9), (18, 9)], G[0]); dots2(cv, [(17, 11)], (220, 200, 80)); dots2(cv, [(19, 12)], (40, 36, 40))
        for q in ((9, 14), (12, 15), (15, 14)): dots2(cv, [q], N21.R['silver'][3])
    else:             # down the back to the hips, the head hanging behind, a tail at the hem
        orb2(cv, G, poly2([(7, 12), (19, 12), (19, 23), (16, 22), (13, 24), (10, 22), (7, 23)]), 13, 14, 7, 9)
        orb2(cv, G, oval2(13, 12.5, 2.4, 2), 13, 12, 2.6, 2.4); dots2(cv, [(11, 11), (15, 11)], G[0]); orb2(cv, G, rect2(12, 24, 14, 28), 13, 25, 2, 4)
        for q in ((9, 16), (14, 18), (11, 21), (16, 15)): dots2(cv, [q], N21.R['silver'][3])
    px = cv.load()      # the fur's lie: short dark strokes running down, broken, so it reads as pelt and not plate
    for x in range(6, 21):
        for y in range(10, 29):
            if px[x, y][3] and px[x, y][:3] in (G[2], G[3]) and (x*7 + y*3) % 5 == 0: px[x, y] = G[1] + (255,)
    b = cv.getbbox(); NEW[n] = (cv.crop(b), 13 - b[0], 34 - b[1])
for n in [k for k in list(NEW) if re.match(r'^hb_\w+?_u_moonpelt_(leg|anc)(_bk)?$', k)]: pelt(n, n.endswith('_bk'))
for key in HELM_COV: IC[key] = (lambda k: lambda: helmicon(k))(key)
for key, fn in IC.items():
    tag = 'u' if key in UQ else 'n'; ic = fn()
    for sfx in (('_leg', '_anc') if tag == 'u' else ('',)): put('ic_%s_%s%s' % (tag, key, sfx), ic, 8, 15); put('lf_%s_%s%s' % (tag, key, sfx), *floor_of(ic))
print('drawn', len(NEW))
if '--sheet' in sys.argv:
    from PIL import Image
    od = sys.argv[sys.argv.index('--sheet') + 1]; os.makedirs(od, exist_ok=True)
    rows = []
    for tag, ids in (('u', list(UQ)), ('n', G22N)):
        for k in ids:
            ims = [NEW[n][0] for n in sorted(NEW) if re.search(r'_%s_%s(_leg|_anc)?(_bk)?$' % (tag, k), n) and not n.startswith('lf_')][:12]
            rows.append(ims)
    Z, pad = 4, 4; Wt = max(sum(i.width*Z + pad for i in r) for r in rows if r); Ht = sum(max(i.height*Z for i in r) + pad for r in rows if r)
    sh = Image.new('RGBA', (Wt, Ht), (62, 58, 70, 255)); y = 0
    for r in rows:
        if not r: continue
        x = 0; hh = max(i.height*Z for i in r)
        for i in r: sh.alpha_composite(i.resize((i.width*Z, i.height*Z), Image.NEAREST), (x, y + hh - i.height*Z)); x += i.width*Z + pad
        y += hh + pad
    sh.save(os.path.join(od, 'g22-uniques-named.png')); print('sheet', sh.size)
if '--lay' in sys.argv:
    from lay368 import pack
    place, size = pack(repo, {n: im for n, (im, ax, ay) in NEW.items()}, lambda n, w, h: (int(NEW[n][1]), int(NEW[n][2])), page=2); print('laid', len(place), size)
    mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); t = open(mp).read(); hm = re.search(r'export const HERO_ART = (\{.*?\});', t, re.S); HA = json.loads(hm.group(1)); HA['cover'].update(COVER)
    t = t[:hm.start(1)] + json.dumps(HA) + t[hm.end(1):]; open(mp, 'w').write(t); print('covers', len(COVER))
