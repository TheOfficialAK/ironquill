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
def put(n, im, ax, ay, replace=False):      # (this script's own sprites are laid again over their old slots: lay368 clears them)
    NEW[n] = (im, ax, ay); return True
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
    elif key == 'mattockhelm':   # a kettle helm of star-iron: the bowl's curve lit from the left, a brim seen in its turn (its upper face lit, its rim and underside dark, its shadow across the brow), rivets round the bowl, a lamp-bracket at the brow
        bowl = [q for q in oval2(CX, 6.2, 4.6, 4) if q[1] <= 7]; orb2(im, R2['skyiron'], bowl, CX, 6.2, 4.6, 4, shine=True)
        brim = [q for q in oval2(CX, 8, 7.2, 1.7)]; px = im.load()
        for (x, y) in brim:
            t = (x - 6)/14; up = y <= 7
            c = R2['skyiron'][0] if y >= 9 else (R2['skyiron'][3] if t < .3 else R2['skyiron'][2] if t < .7 else R2['skyiron'][1]) if up else R2['skyiron'][1] if t < .5 else R2['skyiron'][0]
            px[x, y] = c + (255,)
        dots2(im, [(x, 7) for x in range(8, 19, 2)], hi2(R2['steel'][3], .4)); dots2(im, [(x, 6) for x in range(9, 18, 4)], R2['skyiron'][0])
        if f: dots2(im, [(x, 10) for x in range(14, 19)], (60, 46, 40)); sh(im, R2['brass'], [(16, 3), (17, 3), (16, 4), (17, 4)]); dots2(im, [(17, 3)], GL2['amber']); dots2(im, [(16, 5)], R2['brass'][0])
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
    c = blank16(); HD = rp('#6a5a6a'); N21.glove(c, HD, rect2(3, 11, 11, 15), rp('#4a404a')); dots2(c, [(6, 5), (8, 4), (10, 5)], R2['glass'][3]); dots2(c, [(6, 6), (8, 5), (10, 6)], R2['glass'][1]); dots2(c, [(8, 4)], GL2['star']); return c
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
# ---- the second pass (the main session's review of G22): worn pieces textured as what they are, icons drawn whole
def retex(n, fn):
    """a worn or held layer repainted pixel by pixel: fn(x, y, t, edge, top, bottom, col) -> colour or None (kept), where t
    is the pixel's place across its row (0 the lit left, 1 the far right), top and bottom its distance from the layer's own
    top and foot; outline pixels are passed with edge True"""
    im, ax, ay = NEW[n]; im = im.copy(); px = im.load(); W, H = im.size; rows = {}
    for y in range(H):
        for x in range(W):
            if px[x, y][3] > 40: rows.setdefault(y, []).append(x)
    ys = sorted(rows); y0, y1 = (ys[0], ys[-1]) if ys else (0, 0)
    for y in ys:
        lo, hi_ = min(rows[y]), max(rows[y])
        for x in rows[y]:
            edge = any(not (0 <= x + dx < W and 0 <= y + dy < H) or px[x + dx, y + dy][3] <= 40 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            c = fn(x, y, (x - lo)/max(1, hi_ - lo), edge, y - y0, y1 - y, px[x, y])
            if c: px[x, y] = tuple(c[:3]) + (px[x, y][3],)
    NEW[n] = (im, ax, ay)
MAIL = rp('#7a90a0'); FROST = (228, 242, 255)
def mail(x, y, t, edge, top, bot, c):      # the Rimeforge Hauberk: rows of rings, a lit sheen down the near side, frost on the shoulders and hem
    if edge: return MAIL[0]
    if top <= 1 and (x + y) % 2 == 0: return FROST
    if bot <= 1 and (x*3 + y) % 4 == 0: return FROST
    lit = 3 if t < .3 else 2 if t < .68 else 1
    ring_ = (x + (y//2) % 2) % 2 == 0 and y % 2 == 0
    return MAIL[lit] if ring_ else MAIL[max(0, lit - 1)] if y % 2 else MAIL[max(0, lit - 2)] if not ring_ and (x % 2) else MAIL[lit - 1 if lit > 1 else 1]
CLOAK, LINE, FURC = rp('#4a4a54'), rp('#a02a22'), rp('#8a7058')
def cloak(x, y, t, edge, top, bot, c):      # the Wolf Jarl's Mantle: a heavy cloak, its folds falling, a fur collar, the lit edge, the red lining at the opening
    if top <= 2: return FURC[3 if (x + top) % 3 == 0 else 2 if t < .5 else 1] if not edge else FURC[0]
    if edge: return CLOAK[0] if t > .2 else CLOAK[3]
    if .44 < t < .56 and top > 3: return LINE[2 if t < .5 else 1]
    fold = (x % 4 == 1)
    lit = 3 if t < .25 else 2 if t < .62 else 1
    return CLOAK[max(0, lit - 1)] if fold else CLOAK[lit]
def drumface(x, y, t, edge, top, bot, c):      # the Lightsong Drum: a pale hide face, softly shaded, the lights painted across it in muted bands; the rim bentwood
    r, g, b = c[:3]
    if g > r + 40 and g > b:      # the face the recolour laid in (the accent): hide, shaded across, with painted bands
        SK = rp('#d8c8a0'); base = SK[3] if t < .3 else SK[2] if t < .7 else SK[1]
        if (y + x//3) % 4 == 0: return (110, 168, 128) if (x//2) % 2 else (150, 120, 176)
        return base
    return None
for n in [k for k in list(NEW) if re.match(r'^hb_\w+?_u_rimeforge_(leg|anc)(_bk)?$', k)]: retex(n, mail)
for n in [k for k in list(NEW) if re.match(r'^hb_\w+?_n_wolfjarlmantle(_bk)?$', k)]: retex(n, cloak)
for n in [k for k in list(NEW) if re.match(r'^(h[wo]_\w+?_u_lightsong_(leg|anc)(_bk)?|ic_u_lightsong_(leg|anc))$', k)]: retex(n, drumface)
for r in ('leg', 'anc'): put('lf_u_lightsong_' + r, *floor_of(NEW['ic_u_lightsong_' + r][0]))
# the Moonwolf's Pelt worn: silver-grey fur in strokes with a lit ridge, the head with ears and muzzle on the near shoulder, pelt and tail behind
FUR = rp('#9a9aa4')
def furfill(cv, cells, ridge_x=None):
    S = set(cells); px = cv.load()
    for (x, y) in S:
        if not (0 <= x < 26 and 0 <= y < 40): continue
        edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge: px[x, y] = FUR[0] + (255,); continue
        k = 3 if ridge_x is not None and abs(x - ridge_x) < 1 else 2
        if (x*5 + y*3) % 4 == 0: k = 1
        if (x + y*2) % 7 == 0: k = 3
        px[x, y] = FUR[k] + (255,)
def pelt(n, back):
    im, ax, ay = NEW[n]; base = _Im.new('RGBA', (26, 40)); base.alpha_composite(im, (13 - ax, 34 - ay)); cv = base
    if not back:
        furfill(cv, poly2([(7, 12), (19, 12), (20, 16), (17, 15), (14, 17), (11, 15), (8, 17), (6, 15)]), ridge_x=None)
        dots2(cv, [(x, 12) for x in range(8, 19)], FUR[3])      # the lit ridge along the shoulders
        head = oval2(17.5, 11, 2.6, 2.1); furfill(cv, head); dots2(cv, [(16, 8), (19, 8), (16, 9), (19, 9)], FUR[1]); dots2(cv, [(16, 8), (19, 8)], FUR[0])      # ears
        furfill(cv, rect2(19, 11, 21, 12)); dots2(cv, [(21, 11)], (40, 36, 40)); dots2(cv, [(18, 10)], (220, 200, 80)); dots2(cv, [(17, 10)], FUR[3])      # muzzle, nose, eye
    else:
        furfill(cv, poly2([(7, 12), (19, 12), (18, 16), (16, 21), (17, 25), (15, 23), (13, 24), (11, 23), (9, 25), (10, 21), (8, 16)]), ridge_x=13)
        furfill(cv, oval2(13, 12.4, 2.4, 2)); dots2(cv, [(11, 10), (15, 10)], FUR[1]); dots2(cv, [(11, 9), (15, 9)], FUR[0])
        furfill(cv, poly2([(12, 23), (15, 23), (15, 28), (13, 30), (12, 28)]), ridge_x=13); dots2(cv, [(13, 29), (13, 30)], FUR[3])
    b = cv.getbbox(); NEW[n] = (cv.crop(b), 13 - b[0], 34 - b[1])
for n in [k for k in list(NEW) if re.match(r'^hb_\w+?_u_moonpelt_(leg|anc)(_bk)?$', k)]: pelt(n, n.endswith('_bk'))
@I2
def i_moonpelt():       # a wolf pelt laid out: the head with its ears and muzzle at the top, the legs spread, the tail down, fur in strokes, a lit ridge down the spine
    c = blank16(); S = set(poly2([(5, 4), (11, 4), (12, 6), (15, 7), (14, 9), (12, 9), (12, 13), (14, 15), (11, 14), (9, 15), (7, 14), (4, 15), (4, 13), (4, 9), (2, 9), (1, 7), (4, 6)])); px = c.load()
    for (x, y) in S:
        edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        k = 0 if edge else 3 if x == 8 else 1 if (x*5 + y*3) % 4 == 0 else 3 if (x + 2*y) % 7 == 0 else 2
        px[x, y] = FUR[k] + (255,)
    sh(c, FUR, oval2(8, 2.5, 2.2, 2)); dots2(c, [(6, 0), (10, 0), (6, 1), (10, 1)], FUR[1]); dots2(c, [(7, 2), (9, 2)], (220, 200, 80)); dots2(c, [(8, 4)], (40, 36, 40))
    sh(c, FUR, [(8, 15), (8, 14), (9, 15)]); return c
@I2
def i_glassfall():      # gauntlets of dark hide, iron knuckle plates in rows, star-glass inlaid in each, catching the light
    c = blank16(); HD = rp('#6a5a6a'); N21.glove(c, HD, rect2(3, 11, 11, 15), rp('#4a404a'))
    for (y, xs) in ((4, (5, 7, 9, 11)), (6, (5, 7, 9, 11))):
        for x in xs: orb2(c, R2['iron'], [(x, y), (x + 1, y)], x + .5, y, 1.2, 1, shine=True)
    for x in (5, 7, 9, 11): dots2(c, [(x, 5)], R2['glass'][3]); dots2(c, [(x + 1, 5)], R2['glass'][1])
    dots2(c, [(7, 5)], GL2['star']); dots2(c, [(x, 12) for x in range(4, 11)], HD[3]); return c
@I2
def i_calvingshield():  # a round shield of layered ice: a lit rim, a cracked face, a darker core, depth in the layers
    c = blank16(); ICE = rp('#8ab0cc'); orb2(c, ICE, oval2(8, 8, 6.6, 6.6), 6.5, 6.5, 7.5, 7.5, shine=True)
    orb2(c, rp('#5a86b0'), oval2(8.4, 8.4, 3.4, 3.4), 7.6, 7.6, 4, 4); dots2(c, oval2(8.6, 8.6, 1.4, 1.4), rp('#3a6a9a')[1])
    dots2(c, N21.ring(8, 8, 5.6, 6.6), ICE[3]); dots2(c, [q for q in N21.ring(8, 8, 5.6, 6.6) if q[0] + q[1] > 17], ICE[1])
    dots2(c, line2(4, 5, 7, 8) + line2(7, 8, 6, 12) + line2(9, 7, 12, 5), (236, 246, 255)); dots2(c, line2(5, 5, 8, 8), ICE[0]); return c
@I2
def i_selkiecomb():     # a sea-silver comb: a carved back curling like a wave, each tooth its own with a lit side, water beading on it
    c = blank16(); S = R2['seasilver']; orb2(c, S, poly2([(1, 9), (3, 5), (6, 3), (10, 3), (13, 5), (15, 9), (15, 10), (1, 10)]), 6, 4, 9, 6, shine=True)
    dots2(c, [(4, 6), (5, 5), (6, 5), (7, 6), (8, 6), (9, 5), (10, 5), (11, 6)], R2['blue'][2]); dots2(c, [(5, 6), (9, 6)], R2['blue'][3]); dots2(c, [(x, 10) for x in range(1, 16)], S[0])
    for x in range(2, 15, 2):
        n = 4 if x not in (2, 14) else 3; dots2(c, [(x, y) for y in range(11, 11 + n)], S[3] if x < 8 else S[2]); dots2(c, [(x + 1, 11)], S[0])
    dots2(c, [(6, 12), (12, 13)], (190, 230, 245)); dots2(c, [(3, 6)], hi2(S[3], .6)); return c
@I2
def i_beesmoker():      # a tin bee-smoker: a round barrel with a lid and spout, its leather bellows folded at the side, a wisp of smoke curling up
    c = blank16(); T = rp('#a8a8a0'); orb2(c, T, rect2(6, 7, 11, 14), 8, 9, 4, 6, shine=True); dots2(c, [(x, 10) for x in range(6, 12)], T[0])
    orb2(c, T, poly2([(6, 7), (11, 7), (10, 5), (7, 5)]), 8, 5, 3, 2, shine=True); orb2(c, T, [(9, 4), (10, 4), (10, 3), (11, 3)], 10, 3.5, 1.5, 1.5)
    L = R2['leather']; sh(c, L, poly2([(1, 8), (5, 7), (5, 14), (1, 13)])); dots2(c, [(2, 9), (3, 10), (2, 11), (3, 12)], L[0]); dots2(c, [(1, 9), (1, 11)], L[3]); dots2(c, [(5, 8), (5, 13)], R2['iron'][2])
    dots2(c, [(11, 2), (12, 1), (12, 0)], (214, 214, 210)); dots2(c, [(13, 1)], (180, 180, 176)); return c
@I2
def i_smugglerboots():  # soft sealskin boots, the fur dappled dark on grey, a lit fold at the ankle, a coin in the hidden pocket
    c = blank16(); S = R2['sealgrey']; N21.boot(c, S); px = c.load()
    for (x, y) in [(x, y) for x in range(16) for y in range(16)]:
        if px[x, y][3] and px[x, y][:3] in (S[1], S[2], S[3]) and (x*7 + y*5) % 6 == 0: px[x, y] = S[0] + (255,)
    dots2(c, [(x, 6) for x in range(5, 10)], S[3]); dots2(c, [(x, 7) for x in range(5, 10)], S[1])
    sh(c, rp('#4a5a60'), rect2(7, 9, 9, 11)); orb2(c, R2['gold'], [(8, 9), (8, 10)], 8, 9.5, 1, 1, shine=True); return c
# the Lightsong Drum's back, from the drum's own back in its colours (the off hand is seen from behind: tools/police/backs191.mjs)
_U = UQ['lightsong']; _B, _T = ramp(_U[9][0]), ramp(_U[9][1])
for r in ('leg', 'anc'):
    sb = get('ho_bard_lute_drum_%s_1_bk' % r)
    if sb and 'ho_bard_u_lightsong_%s' % r in NEW: put('ho_bard_u_lightsong_%s_bk' % r, recolour(sb[0], _B, _T), sb[1], sb[2])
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
    if 'whalesend|' not in HA['backs']['same']: HA['backs']['same'] = HA['backs']['same'].replace('ho_[a-z]+_u_(', 'ho_[a-z]+_u_(whalesend|shardheart|', 1)      # (a harpoon or a seax in the off hand, seen from behind as from before, as every hatchet and dagger)
    t = t[:hm.start(1)] + json.dumps(HA) + t[hm.end(1):]; open(mp, 'w').write(t); print('covers', len(COVER))
