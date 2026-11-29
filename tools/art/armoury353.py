# The Armoury Plan's southern part, G10 to G18 (iq-m5-353): the art, appended to the committed atlas without moving any
# sprite already there (as tools/art/append350.py does, but standalone: it reads the committed atlas and META, so every
# new piece is drawn from exactly what the game draws today).
#   python3 tools/art/armoury353.py <repo> [--sheet <dir>]
# What it makes (each lit from the upper left in banded values, hue-shifted ramps of four tones, coloured outlines from
# the source, never black; drawn to the reference sheets docs/art/south/south_12 to 15 and docs/art/north/x_items_*):
#  1. The new sets' trims (st_<set>_<layer> for every calling of the set's type, front and back), icons and floor sprites
#     (ic_st_<set>_<p>, lf_st_<set>_<p>), and each set's own full-set mark (sw_<set>, sw_<set>_bk): an epic set one
#     signature piece at the head, a legendary set its outline at head and shoulders and a back piece.
#  2. The south's uniques (hw_/ho_<cls>_u_<id>_<rar> in every hand that holds its kind, hb_/hh_<cls>_u_..., hgl_/hbt_u_...,
#     ic_u_, lf_u_): the base's own legendary or ancestral layer in the unique's two ramps, with its sign at the head (a bell,
#     wings, a crescent, a millstone face, a flame...), read from the unique's look words.
#  3. The named epics and masterworks (the same in the epic band, named _n_<id>), and a rival guild's arms (_n_arms_<kind>).
#  4. The seventeen new bases, every calling, rarity and band: a source base's layer reshaped (a curved blade, a needle
#     point, a spiked head, a square hammer face, a rounded or tall shield, a short bow...).
#  5. The ancestral weapons gold, not crimson (the user's note on the reference sheet): every ancestral weapon, off-hand,
#     icon and floor sprite re-laid in an antique gold with bright gold runes (relaid in new slots; the old slots cleared).
import json, os, re, sys, colorsys, math, hashlib
from PIL import Image

repo = os.path.abspath(sys.argv[1]); sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read()
m = re.match(r'export const META = (\{.*?\});\n', text, re.S); META = json.loads(m.group(1)); rest = text[m.end():]
ATLAS = Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA')
def src(n):
    v = META.get(n)
    if not v: return None
    return (ATLAS.crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5])
NEW = {}          # name -> (image, ax, ay)
REPLACE = set()   # existing names re-laid
BODIES = '--bodies' in sys.argv      # the second pass (iq-m5-353): only the sets' bodies re-laid, every other sprite left alone
def put(n, im, ax, ay, replace=False):
    if BODIES:
        if not re.match(r'^st_[a-z]+_h', n): return False
        replace = n in META
    if n in META and not replace: return False
    NEW[n] = (im, ax, ay)
    if replace: REPLACE.add(n)
    return True
def have(n): return n in META or n in NEW
def get(n): return NEW[n] if n in NEW else src(n)

# ------------------------------------------------------------------ colour
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def ramp(col):
    """four tones from one colour: hue-shifted (cool darks, warm lights), never black"""
    r, g, b = [c/255 for c in rgb(col)]; h, s, v = colorsys.rgb_to_hsv(r, g, b); out = []
    for k, (dv, dh, ds) in enumerate([(.42, .025, .12), (.66, .01, .05), (.88, -.005, 0), (1.12, -.02, -.12)]):
        hh = (h + dh) % 1; ss = max(0, min(1, s + ds)); vv = max(.12, min(1, v*dv + (.06 if k == 3 else 0)))
        out.append(tuple(int(c*255) for c in colorsys.hsv_to_rgb(hh, ss, vv)))
    return out
def band(v): return 0 if v < .3 else 1 if v < .52 else 2 if v < .78 else 3
def recolour(im, body, accent, keepgrip=True):
    """the piece in its two ramps by value: metal and cloth in the body ramp, gold, gems and warm trim in the accent;
    a dark leather grip kept (tinted) so the piece still reads as held"""
    B, T = ramp(body) if isinstance(body, str) else body, ramp(accent) if isinstance(accent, str) else accent
    out = im.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
            warm = s > .35 and (h < .17 or h > .9) and v > .25
            grip = keepgrip and s > .3 and .02 < h < .12 and v < .5
            if grip: c = tuple(int(q*.85 + w*.15) for q, w in zip((r, g, b), B[1])); px[x, y] = c + (a,); continue
            c = (T if warm else B)[band(v)]; px[x, y] = c + (a,)
    return out
def mix(c, d, t): return tuple(int(c[i] + (d[i] - c[i])*t) for i in range(3))

# ------------------------------------------------------------------ signs at the head (read from the look's words)
SIGNS = {   # 5x5 masks, '1' the sign's body, '2' its light
    'bell':     ['.111.', '11211', '11111', '11111', '..1..'],
    'wing':     ['1....', '11...', '1211.', '.1111', '..111'],
    'crescent': ['.11..', '1....', '1....', '1....', '.11..'],
    'flame':    ['..1..', '.121.', '.121.', '11211', '.111.'],
    'leaf':     ['...11', '..121', '.121.', '121..', '.1...'],
    'skull':    ['.111.', '11111', '1.1.1', '11111', '.1.1.'],
    'stone':    ['.111.', '11211', '12121', '11211', '.111.'],
    'gem':      ['..1..', '.121.', '12221', '.121.', '..1..'],
    'chain':    ['11.11', '1.1.1', '11.11', '1.1.1', '11.11'],
    'lamp':     ['.111.', '.121.', '12221', '.121.', '.111.'],
    'shell':    ['.111.', '12121', '11111', '.111.', '..1..'],
    'antler':   ['1.1.1', '11.11', '.111.', '..1..', '..1..'],
    'fur':      ['1.1.1', '11111', '.111.', '11111', '1.1.1'],
    'laurel':   ['1...1', '11.11', '.1.1.', '.111.', '..1..'],
    'star':     ['..1..', '11211', '.121.', '1.1.1', '.....'],
    'hook':     ['.111.', '1...1', '....1', '...1.', '..1..'],
    'eye':      ['.....', '.111.', '12221', '.111.', '.....'],
    'banner':   ['1111.', '12221', '11111', '1....', '1....'],
    'rose':     ['.111.', '12121', '11211', '.111.', '..1..'],
}
KEYS = [('bell', 'bell'), ('wing', 'wing'), ('feather', 'wing'), ('gull', 'wing'), ('moon', 'crescent'), ('crescent', 'crescent'), ('sickle', 'crescent'), ('flame', 'flame'), ('ember', 'flame'), ('slag', 'flame'),
  ('glow', 'flame'), ('hearth', 'flame'), ('fire', 'flame'), ('leaf', 'leaf'), ('wheat', 'laurel'), ('laurel', 'laurel'), ('reed', 'leaf'), ('fleece', 'fur'), ('fur', 'fur'), ('pelt', 'fur'), ('skull', 'skull'), ('bone', 'skull'),
  ('millstone', 'stone'), ('stone', 'stone'), ('gem', 'gem'), ('pearl', 'gem'), ('chain', 'chain'), ('lantern', 'lamp'), ('lamp', 'lamp'), ('candle', 'lamp'), ('shell', 'shell'), ('scallop', 'shell'), ('antler', 'antler'),
  ('stag', 'antler'), ('star', 'star'), ('hook', 'hook'), ('crook', 'hook'), ('eye', 'eye'), ('glass', 'eye'), ('crown', 'star'), ('rose', 'rose'), ('banner', 'banner'), ('pennant', 'banner'), ('lion', 'star'), ('hound', 'skull')]
def sign_of(words, key):
    w = words.lower()
    for k, s in KEYS:
        if k in w: return s
    names = list(SIGNS); return names[int(hashlib.md5(key.encode()).hexdigest(), 16) % len(names)]
def stamp(im, sign, accent, at='top', scale=1):
    """the sign laid on the piece at its head: the topmost opaque pixels of an in-hand layer, the top-right of an icon"""
    im = im.copy(); px = im.load(); T = ramp(accent) if isinstance(accent, str) else accent; W, H = im.size
    pts = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] > 40]
    if not pts: return im
    if at == 'top': y0 = min(p[1] for p in pts); xs = [p[0] for p in pts if p[1] <= y0 + 1]; cx = sum(xs)//len(xs); cy = y0 + (1 if H > 12 else 0)
    elif at == 'mid': cx = sum(p[0] for p in pts)//len(pts); cy = sum(p[1] for p in pts)//len(pts)
    else: best = max(pts, key=lambda p: p[0] - p[1]); cx, cy = best[0] - 2, best[1] + 2   # an icon's far end, up and to the right
    mask = SIGNS[sign]; small = W < 10
    for j, row in enumerate(mask):
        for i, ch in enumerate(row):
            if ch == '.': continue
            if small and (i in (0, 4) or j in (0, 4)): continue      # a narrow in-hand layer takes the sign's middle only
            x, y = cx + i - 2, cy + j - 2
            if not (0 <= x < W and 0 <= y < H): continue
            if px[x, y][3] < 40 and not (small and j in (1, 2)): continue      # the sign lies on the piece, never off it (but at the very top)
            c = T[3] if ch == '2' else T[2] if (i + j) % 2 == 0 else T[1]; px[x, y] = c + (255,)
    return im
def floor_of(icon):
    """an icon laid on the floor, turned and foreshortened (as tools/art/sets217.py)"""
    s = icon.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a); W2, H2 = 22, 14
    out = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = out.load()
    for y in range(H2):
        for x in range(W2):
            u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58; sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
            if 0 <= sx < icon.width and 0 <= sy < icon.height:
                c = s[int(sx), int(sy)]
                if c[3] > 0: o[x, y] = c
    b = out.getbbox(); out = out.crop(b) if b else out
    return (out, out.width//2, out.height - 2)

CALLINGS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']
KIT = {'knight': (['sword', 'axe'], ['shield'], 'plate'), 'ranger': (['bow'], ['quiver'], 'leather'), 'mage': (['staff'], ['tome'], 'cloth'), 'cleric': (['mace', 'staff'], ['shield', 'tome'], 'cloth'),
       'paladin': (['mace', 'sword'], ['shield'], 'plate'), 'berserker': (['axe', 'sword'], ['hatchet'], 'leather'), 'rogue': (['dagger'], ['dagger'], 'leather'), 'warlock': (['staff'], ['tome'], 'cloth'), 'bard': (['sword'], ['lute'], 'leather')}
HAND_AS = {'paladin': {'sword': 'knight', 'axe': 'knight', 'shield': 'knight'}, 'warlock': {'staff': 'mage', 'tome': 'mage'}}
OFF = {'shield', 'quiver', 'tome', 'hatchet', 'lute'}
VAR_OF = {'Longsword': 'long', 'Broadsword': 'broad', 'Arming Sword': 'arming', 'War Axe': 'war', 'Bearded Axe': 'beard', 'Longbow': 'long', 'Hunting Bow': 'hunt', 'Recurve': 'recurve', 'Staff': 'staff', 'Rod': 'rod', 'Crook': 'crook',
  'Mace': 'mace', 'Flail': 'flail', 'Shield': 'heater', 'Buckler': 'buckler', 'Kite Shield': 'kite', 'Quiver': 'quiver', 'Tome': 'tome', 'Grimoire': 'grim', 'Hand Axe': 'hand', 'Throwing Axe': 'throw', 'Dirk': 'dirk',
  'Long Knife': 'long', 'Curved Dagger': 'curved', 'Lute': 'lute', 'Harp': 'harp'}
DEF_VAR = {'sword': 'long', 'axe': 'war', 'bow': 'long', 'staff': 'staff', 'mace': 'mace', 'shield': 'heater', 'quiver': 'quiver', 'tome': 'tome', 'hatchet': 'hand', 'dagger': 'dirk', 'lute': 'lute'}
def holders(kind):
    """the callings that hold a kind, in which hand ('hw' weapon, 'ho' off), drawing their own layer or another's (HAND_AS)"""
    out = []
    for c in CALLINGS:
        w, o, _ = KIT[c]
        if kind in w: out.append((c, 'hw'))
        if kind in o: out.append((c, 'ho'))
    return out
def hand_src(p, cls, kind, var, rar):
    c2 = HAND_AS.get(cls, {}).get(kind, cls)
    for n in ('%s_%s_%s_%s_%s_3' % (p, c2, kind, var, rar), '%s_%s_%s_%s_%s_3' % (p, cls, kind, var, rar), '%s_%s_%s_%s_epi_3' % (p, c2, kind, var), '%s_%s_%s_%s' % (p, c2, kind, rar)):
        if have(n): return n
    return None
def icon_src(kind, var, rar):
    key = 'quiver' if kind == 'quiver' else '%s_%s' % (kind, var)
    for n in ('ic_%s_%s' % (key, rar), 'ic_%s_epi' % key, 'ic_%s_leg' % key):
        if have(n): return n
    return None

# ------------------------------------------------------------------ the tables, read from the game's own data files (node)
import subprocess
def node(js): return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', js], cwd=repo).decode())
D = node("""
const S = await import('./src/sim/setdata.js'), U = await import('./src/sim/uniquedata.js'), N = await import('./src/sim/renowned.js'), T = await import('./src/sim/types.js');
const TYPE_CALLINGS = {}; for (const t of T.TYPE_IDS) TYPE_CALLINGS[t] = [...T.TYPES[t].home, ...T.TYPES[t].paths.map(p => T.PATH_CALLING[p])].filter((c, i, a) => a.indexOf(c) === i);
console.log(JSON.stringify({sets: S.SETS, uniques: U.UNIQUES, named: N.NAMED, mw: N.MASTERWORKS, types: TYPE_CALLINGS}));
""")
OLD_SETS = {'oath', 'fen', 'cinder', 'rime', 'dawn', 'way'}

# ------------------------------------------------------------------ 1. the sets
LAYERS = {'chest': lambda c: [('hb_%s_epi' % c, 'hb_%s_leg' % c)] + [('ha_%s_epi_%d' % (c, b), 'ha_%s_leg_%d' % (c, b)) for b in (2, 3)],
          'helm': lambda c: [('hh_%s_epi' % c, 'hh_%s_leg' % c), ('hh_%s_epi_3' % c, 'hh_%s_leg_3' % c)],
          'gloves': lambda c: [('hgl_%s_epi_%d' % (c, b), 'hgl_%s_leg_%d' % (c, b)) for b in (1, 2, 3)],
          'boots': lambda c: [('hbt_%s_epi_%d' % (c, b), 'hbt_%s_leg_%d' % (c, b)) for b in (1, 2, 3)]}
def accent_of(col):
    r, g, b = [c/255 for c in rgb(col)]; h, s, v = colorsys.rgb_to_hsv(r, g, b)
    h2 = (h + .5) % 1 if s > .25 else .12; r2, g2, b2 = colorsys.hsv_to_rgb(h2, .55, .9); return '#%02x%02x%02x' % (int(r2*255), int(g2*255), int(b2*255))
MARK_KIND = {   # each new set's own full-set mark: (front shapes, back shapes) by name; drawn by mark() below
  'watch': 'kettle', 'saltoil': 'souwester', 'wolves': 'mask', 'reed': 'reedhat', 'poacher': 'feather', 'candle': 'satchel', 'boglamp': 'lantern', 'pilgrim': 'pilgrimhat', 'vigil': 'stole', 'pennies': 'coins', 'militia': 'cockade',
  'slag': 'slagcrown', 'gravelord': 'barrowcrown', 'wintercourt': 'rimecircle', 'riftward': 'riftcrest', 'hollowstep': 'hood', 'seamseek': 'lens', 'unmade': 'sigils', 'stitched': 'halo', 'hollowreg': 'regalia',
  'lesserhunt': 'quills', 'elderhunt': 'tusks'}
W0, H0, AX, AY = 26, 40, 13, 34
CALLS9 = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']
def canvas(): return Image.new('RGBA', (W0, H0), (0, 0, 0, 0))
def shade(im, R, cells):
    px = im.load(); S = set(cells)
    for (x, y) in S:
        if not (0 <= x < W0 and 0 <= y < H0): continue
        edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        k = 0 if edge else 3 if ((x - 1, y) not in S or (x, y - 1) not in S) else 1 if ((x + 1, y) not in S or (x, y + 1) not in S) else 2
        px[x, y] = R[k] + (255,)
def rect(x0, y0, x1, y1): return [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
def oval(cx, cy, rx, ry): return [(x, y) for x in range(int(cx - rx) - 1, int(cx + rx) + 2) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) if ((x - cx)/max(.5, rx))**2 + ((y - cy)/max(.5, ry))**2 <= 1.05]
def tri(x0, y0, w, h, up=True): return [(x0 + i, y0 + (j if up else -j)) for j in range(h) for i in range(-(w*(h - j))//(2*h), (w*(h - j))//(2*h) + 1)]
def putmark(name, im):
    b = im.getbbox()
    if b: put(name, im.crop(b), AX - b[0], AY - b[1])
def mark(sid, kind, B, T):
    """a set's own full-set mark, front and back: its signature at the head (and for the larger sets, the shoulders and a
       back piece), on the hero's 26 x 40 figure (feet at 13, 34)"""
    a, b = canvas(), canvas(); L = ramp('#d8d0c0')
    if kind == 'kettle':      shade(a, B, oval(13, 6, 5.5, 1.2) + oval(13, 4.5, 3, 1.5)); shade(b, B, oval(13, 6, 5.5, 1.2) + oval(13, 4.5, 3, 1.5)); shade(a, T, rect(9, 17, 10, 18))
    elif kind == 'souwester': shade(a, B, oval(13, 5, 4, 2) + rect(15, 6, 19, 7)); shade(b, B, oval(13, 5, 4, 2) + rect(9, 6, 18, 8))
    elif kind == 'mask':      shade(a, B, rect(10, 8, 16, 9)); shade(a, T, rect(7, 18, 8, 20)); shade(b, T, rect(18, 18, 19, 20)); shade(b, B, rect(12, 7, 14, 8))
    elif kind == 'reedhat':   shade(a, B, oval(13, 6, 6, 1) + tri(13, 6, 6, 4, False)); shade(b, B, oval(13, 6, 6, 1) + tri(13, 6, 6, 4, False))
    elif kind == 'feather':   shade(a, B, oval(13, 5.5, 3.5, 1.5)); shade(a, T, [(16 + i, 4 - i) for i in range(4)] + [(17 + i, 4 - i) for i in range(3)]); shade(b, B, oval(13, 5.5, 3.5, 1.5)); shade(b, T, [(10 - i, 4 - i) for i in range(4)])
    elif kind == 'satchel':   shade(a, T, [(x, 14 + (x - 8)) for x in range(8, 19)]); shade(a, B, rect(17, 23, 20, 27)); shade(b, T, [(x, 14 + (18 - x)) for x in range(8, 19)]); shade(b, B, rect(6, 23, 9, 27))
    elif kind == 'lantern':   shade(a, B, oval(13, 6, 4, 2.5)); shade(a, T, rect(18, 22, 19, 25)); shade(b, B, oval(13, 6, 4.5, 3) + rect(9, 8, 17, 12))
    elif kind == 'pilgrimhat':shade(a, B, oval(13, 5.5, 6.5, 1.3) + oval(13, 4, 3, 1.4)); shade(a, T, oval(13, 5, 1, 1)); shade(b, B, oval(13, 5.5, 6.5, 1.3) + oval(13, 4, 3, 1.4) + rect(17, 13, 19, 18))
    elif kind == 'stole':     shade(a, B, rect(11, 14, 12, 28) + rect(14, 14, 15, 28)); shade(a, T, rect(18, 20, 19, 23)); shade(b, B, oval(13, 15, 5, 2) + rect(11, 16, 15, 22))
    elif kind == 'coins':     shade(a, T, [(9 + 2*i, 15 + (i % 2)) for i in range(5)] + [(10 + 2*i, 16 - (i % 2)) for i in range(4)]); shade(b, T, rect(12, 14, 14, 15))
    elif kind == 'cockade':   shade(a, T, oval(17, 5, 1.6, 1.6)); shade(a, B, oval(13, 6, 4, 1.5)); shade(b, B, oval(13, 6, 4, 1.5)); shade(b, T, rect(12, 15, 14, 20))
    elif kind == 'slagcrown': shade(a, B, oval(8, 14.5, 3, 2) + oval(18, 14.5, 3, 2)); shade(a, T, [(x, 3) for x in range(10, 17, 2)] + rect(10, 4, 16, 5)); shade(b, B, rect(8, 14, 18, 30)); shade(b, T, rect(8, 30, 18, 31) + rect(10, 4, 16, 5))
    elif kind == 'barrowcrown': shade(a, T, rect(10, 4, 16, 5) + [(10, 3), (13, 2), (13, 3), (16, 3)]); shade(a, B, rect(10, 14, 16, 30)); shade(b, B, rect(7, 13, 19, 32)); shade(b, T, rect(10, 4, 16, 5))
    elif kind == 'rimecircle': shade(a, T, rect(10, 5, 16, 5) + [(11, 4), (13, 3), (13, 4), (15, 4)]); shade(a, B, oval(13, 14, 6.5, 1.8)); shade(b, B, rect(8, 14, 18, 29) + oval(13, 14, 6.5, 1.8)); shade(b, T, rect(10, 5, 16, 5))
    elif kind == 'riftcrest': shade(a, B, oval(8, 14.5, 3, 2) + oval(18, 14.5, 3, 2)); shade(a, T, [(13, y) for y in range(1, 5)] + [(12, 3), (14, 3)]); shade(b, B, rect(8, 14, 18, 30)); shade(b, T, [(13, y) for y in range(1, 5)])
    elif kind == 'hood':      shade(a, B, oval(13, 7, 5, 4.5) + rect(9, 12, 17, 14)); shade(a, T, rect(9, 15, 17, 15)); shade(b, B, oval(13, 7, 5, 4.5) + rect(8, 12, 18, 27))
    elif kind == 'lens':      shade(a, T, oval(15, 8, 1.5, 1.5)); shade(a, B, oval(13, 6, 4.5, 3)); shade(b, B, oval(13, 6, 4.5, 3) + rect(9, 14, 17, 24))
    elif kind == 'sigils':    shade(a, B, rect(10, 14, 16, 30)); shade(a, T, [(11, 17), (15, 19), (12, 22), (14, 25), (11, 28)]); shade(b, B, rect(8, 13, 18, 31)); shade(b, T, [(9, 16), (17, 20), (10, 24), (16, 28)])
    elif kind == 'halo':      shade(a, T, [(x, 1) for x in range(9, 18)] + [(8, 2), (18, 2)]); shade(a, B, rect(11, 14, 12, 28) + rect(14, 14, 15, 28)); shade(b, T, [(x, 1) for x in range(9, 18)] + [(8, 2), (18, 2)]); shade(b, B, rect(8, 14, 18, 30))
    elif kind == 'regalia':   shade(a, T, rect(9, 4, 17, 5) + [(9, 3), (11, 2), (13, 1), (15, 2), (17, 3)]); shade(a, B, oval(8, 14.5, 3, 2) + oval(18, 14.5, 3, 2) + rect(10, 15, 16, 31)); shade(b, B, rect(6, 13, 20, 33)); shade(b, T, rect(9, 4, 17, 5) + rect(6, 33, 20, 33))
    elif kind == 'quills':    shade(a, B, oval(13, 14.5, 7, 2)); shade(a, T, [(6 + 2*i, 12 - (i % 3)) for i in range(8)]); shade(b, B, oval(13, 15, 7, 3) + rect(9, 17, 17, 22)); shade(b, T, [(6 + 2*i, 12 - (i % 3)) for i in range(8)])
    elif kind == 'tusks':     shade(a, B, oval(8, 14.5, 3, 2) + oval(18, 14.5, 3, 2)); shade(a, T, [(5, 13), (5, 12), (6, 11), (21, 13), (21, 12), (20, 11)]); shade(b, B, rect(7, 13, 19, 30) + oval(8, 14.5, 3, 2) + oval(18, 14.5, 3, 2))
    putmark('sw_' + sid, a); putmark('sw_' + sid + '_bk', b)

# ------------------------------------------------------------------ 1b. each set's own body, drawn whole (the third pass)
# A set with a chest piece is drawn as a person in that armour, from the calling's own body (its outline kept, so arms,
# hands and the grip stay where the rig wants them) and the sheets south 13 and 14: legs, torso and sleeves each a shape
# shaded edge-in from the upper left in 3-4 tones, then the set's big shapes over them (pauldrons, a breastplate, a
# tabard and its device, a belt, a robe or coat skirt, a cloak, a mantle), one accent, no texture.
ACC = {'watch': '#d8cfb4', 'saltoil': '#3a3a40', 'reed': '#c8b070', 'vigil': '#d8d0c0', 'slag': '#ff9a3a', 'gravelord': '#c8c0a0', 'wintercourt': '#e8eef8',
       'riftward': '#c8a0ff', 'hollowstep': '#a8acb8', 'seamseek': '#c8a050', 'unmade': '#d8b850', 'stitched': '#e8d070', 'lesserhunt': '#d8c8a0', 'elderhunt': '#c8a060'}
LEATHER, DARK, FUR, SNOW, STEEL = ramp('#6a4a2e'), ramp('#3a3440'), ramp('#b89a70'), ramp('#dfe8f2'), ramp('#9aa2ae')
# a set: torso (cloth | leather | plate | robe), legs (hose | greaves | robe | coat | waders), the metal, then its parts
DESIGN = {
  'watch':       dict(torso='cloth', legs='greaves', metal=STEEL, parts=['tabard:tower', 'belt', 'pauld:round']),
  'saltoil':     dict(torso='leather', legs='coat', parts=['collar', 'toggles', 'belt']),
  'reed':        dict(torso='leather', legs='waders', parts=['sash', 'belt', 'pouch', 'reeds']),
  'vigil':       dict(torso='robe', legs='robe', parts=['stole', 'rope', 'hood', 'lantern']),
  'slag':        dict(torso='plate', legs='greaves', metal=ramp('#8a4a2a'), parts=['seams', 'tassets', 'pauld:stepped', 'belt']),
  'gravelord':   dict(torso='robe', legs='robe', parts=['torn', 'mantle', 'skull', 'cloak']),
  'wintercourt': dict(torso='robe', legs='robe', parts=['hem', 'fur', 'flake', 'cloak']),
  'riftward':    dict(torso='plate', legs='greaves', metal=ramp('#6a5aa0'), parts=['crack', 'tassets', 'pauld:plate', 'belt', 'cape']),
  'hollowstep':  dict(torso='leather', legs='hose', parts=['straps', 'belt', 'hood']),
  'seamseek':    dict(torso='leather', legs='coat', parts=['bandolier', 'belt', 'lens', 'roll']),
  'unmade':      dict(torso='robe', legs='robe', parts=['collar', 'sash', 'sigil', 'hem', 'cloak']),
  'stitched':    dict(torso='robe', legs='robe', parts=['tabard:star', 'rope', 'hood']),
  'lesserhunt':  dict(torso='leather', legs='hose', parts=['furcollar', 'quills', 'belt', 'fang']),
  'elderhunt':   dict(torso='plate', legs='greaves', metal=ramp('#5a6a7a'), parts=['furskirt', 'pauld:tusk', 'belt', 'furcloak']),
}
DEVICE = {'tower': [' # # ', ' ### ', ' # # ', ' ### '], 'star': ['  #  ', '#####', ' ### ', ' # # '], 'skull': [' ### ', '# # #', ' ### '],
          'flake': ['# # #', ' ### ', '# # #'], 'lens': [' ## ', '#  #', ' ## '], 'sigil': ['## ##', ' # # ', '## ##']}
def edgein(c, R, cells, hard=False, clip=None):
    """a shape shaded edge-in (ramp lightest last): its outline the darkest, the upper-left rim lit, the lower-right shaded"""
    S = set(p for p in cells if 0 <= p[0] < W0 and 0 <= p[1] < H0 and (clip is None or p in clip)); px = c.load()
    for (x, y) in S:
        if any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) and not all(q in S for q in ((x, y - 1), (x - 1, y))):
            k = 3 if hard else 2
            if (x + 1, y) not in S or (x, y + 1) not in S: k = 0
        elif (x + 1, y) not in S or (x, y + 1) not in S: k = 0
        elif (x - 1, y - 1) not in S: k = 3 if hard else 2
        else: k = 2 if not hard else 1
        if (x, y - 1) not in S or (x - 1, y) not in S: k = max(k, 2) if (x + 1, y) in S and (x, y + 1) in S else k
        px[x, y] = R[k] + (255,)
    return S
def poly(pts):
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]; out = []
    for y in range(int(min(ys)), int(max(ys)) + 1):
        for x in range(int(min(xs)), int(max(xs)) + 1):
            cx, cy, inside, j = x + .5, y + .5, False, len(pts) - 1
            for i in range(len(pts)):
                (xi, yi), (xj, yj) = pts[i], pts[j]
                if (yi > cy) != (yj > cy) and cx < (xj - xi)*(cy - yi)/(yj - yi) + xi: inside = not inside
                j = i
            if inside: out.append((x, y))
    return out
def body3(sid, mask, back):
    """the set's body on the 26 x 40 figure, from the calling's body outline (mask: the set of its opaque cells)"""
    Dg = DESIGN[sid]; B, T = ramp(Dg.get('col') or D['sets'][sid]['col']), ramp(ACC[sid]); M = Dg.get('metal', STEEL)
    c = canvas(); px = c.load(); top = min(y for _, y in mask)
    arm = set() if back else {(x, y) for (x, y) in mask if y >= 15 and x >= 17}
    hand = {(x, y) for (x, y) in arm if y >= 21 and x >= 19}
    legs = {(x, y) for (x, y) in mask if y >= 25} - arm
    torso = {(x, y) for (x, y) in mask if y < 25} - arm
    # the legs or the skirt
    lk = Dg['legs']
    if lk in ('robe', 'coat'):
        skirt = set(poly([(7, 23), (20, 23), (21 if lk == 'robe' else 20, 35), (6 if lk == 'robe' else 7, 35)])) | legs
        edgein(c, B, skirt)
        for fx in (9, 12, 15, 18):
            for y in range(27, 34):
                x = fx + (y - 27)//3*(1 if fx > 13 else -1)
                if (x, y) in skirt and (x + 1, y) in skirt: px[x, y] = B[1] + (255,)
        if lk == 'coat': [px.__setitem__((13 if not back else 14, y), B[0] + (255,)) for y in range(26, 35) if (13, y) in skirt]
    else:
        R = {'greaves': M, 'waders': ramp('#4a5a3a'), 'hose': DARK}[lk]
        edgein(c, R, {p for p in legs if p[0] <= 13}, hard=lk == 'greaves'); edgein(c, R, {p for p in legs if p[0] >= 14}, hard=lk == 'greaves')
        if lk == 'greaves': [px.__setitem__(k, M[3] + (255,)) for k in ((11, 28), (16, 28)) if k in legs]      # the knee cops
    # the torso and the near arm
    tk = Dg['torso']; R = M if tk == 'plate' else LEATHER if tk == 'leather' and sid in ('reed', 'lesserhunt') else B
    edgein(c, R, torso, hard=tk == 'plate')
    if tk == 'plate' and not back: [px.__setitem__((12, y), M[3] + (255,)) for y in range(15, 22) if (12, y) in torso]      # the breastplate's keel
    if arm: edgein(c, M if tk == 'plate' else B, arm - hand, hard=tk == 'plate')
    for (x, y) in hand: px[x, y] = (0, 0, 0, 0)      # the hand left bare: the skin or the gloves show
    sides = ((8, 13), (18, 13))
    for part in Dg['parts']:
        k, _, arg = part.partition(':')
        if k == 'tabard': edgein(c, T, poly([(10, 14), (16, 14), (16, 31), (13, 33), (10, 31)])); [px.__setitem__((10 + i + (1 if len(DEVICE[arg][0]) < 5 else 0) + 1, 18 + j), B[1] + (255,)) for j, row in enumerate(DEVICE[arg]) for i, ch in enumerate(row) if ch == '#' and not back]
        elif k == 'belt': edgein(c, LEATHER, rect(7, 23, 19, 24), clip=mask); [px.__setitem__(q, T[3] + (255,)) for q in ((13, 23), (14, 23)) if not back]
        elif k == 'rope': [px.__setitem__((x, 23), T[1] + (255,)) for x in range(8, 19) if (x, 23) in mask]; [px.__setitem__((x, y), T[1] + (255,)) for (x, y) in ((16, 24), (16, 25), (17, 26)) if not back]
        elif k == 'pauld':
            for (cx, cy) in sides:
                if arg == 'round':   edgein(c, M, oval(cx, cy, 2.6, 1.8), hard=True)
                elif arg == 'plate': edgein(c, M, rect(cx - 3, cy - 2, cx + 3, cy) + rect(cx - 2, cy + 1, cx + 2, cy + 2), hard=True)
                elif arg == 'stepped': edgein(c, M, rect(cx - 3, cy - 2, cx + 3, cy - 1) + rect(cx - 3, cy, cx + 2, cy + 1) + rect(cx - 2, cy + 2, cx + 2, cy + 3), hard=True)
                elif arg == 'tusk':  edgein(c, M, oval(cx, cy, 3, 2), hard=True); edgein(c, FUR, [(cx + (-3 if cx < 13 else 3), cy - 1), (cx + (-3 if cx < 13 else 3), cy - 2), (cx + (-4 if cx < 13 else 4), cy - 3)])
        elif k == 'tassets': edgein(c, M, rect(8, 24, 11, 28), hard=True); edgein(c, M, rect(15, 24, 18, 28), hard=True)
        elif k == 'seams' and not back: [px.__setitem__((x, 17), T[3] + (255,)) for x in range(9, 17) if (x, 17) in torso]
        elif k == 'crack' and not back: [px.__setitem__(q, T[3] + (255,)) for q in ((13, 14), (12, 15), (13, 16), (14, 17), (13, 18), (12, 19))]
        elif k == 'collar': edgein(c, T if sid == 'unmade' else B, rect(9, top - 1, 17, top + 1))
        elif k == 'toggles' and not back: [px.__setitem__((13, y), T[2] + (255,)) for y in range(14, 31, 3)]
        elif k == 'sash': edgein(c, T, [(x, y) for x in range(7, 20) for y in range(13, 25) if 0 <= (y - 13) - ((x - 7) if not back else (19 - x))*.9 < 2], clip=mask | set(rect(6, 12, 20, 25)))
        elif k == 'bandolier': edgein(c, LEATHER, [(x, y) for x in range(7, 20) for y in range(13, 25) if 0 <= (y - 13) - (19 - x)*.9 < 2]); [px.__setitem__(q, T[3] + (255,)) for q in ((10, 21), (12, 19), (14, 17)) if not back]
        elif k == 'straps': edgein(c, T, [(x, y) for x in range(8, 19) for y in range(13, 23) if abs((y - 13) - (x - 8)*.9) < .8 or abs((y - 13) - (18 - x)*.9) < .8])
        elif k == 'pouch' and not back: edgein(c, LEATHER, rect(16, 24, 18, 26))
        elif k == 'lantern' and not back: edgein(c, STEEL, rect(17, 25, 19, 28)); [px.__setitem__(q, (255, 214, 120, 255)) for q in ((18, 26), (18, 27))]
        elif k == 'stole': edgein(c, T, rect(10, 13, 11, 31) + rect(15, 13, 16, 31) if not back else oval(13, 14, 4, 1.5) + rect(12, 15, 14, 22))
        elif k == 'hood': edgein(c, B, oval(13, top + .5, 4.5, 1.8) if not back else oval(13.5, top + 1, 4.5, 2.8))
        elif k == 'mantle': edgein(c, B, poly([(5, 12), (21, 12), (19, 17), (13, 19), (7, 17)]))
        elif k == 'fur': edgein(c, SNOW, poly([(5, 12), (21, 12), (19, 16), (13, 18), (7, 16)]))
        elif k == 'furcollar': edgein(c, FUR, poly([(6, 11), (20, 11), (19, 14), (7, 14)]))
        elif k == 'quills': [px.__setitem__((x, y), FUR[3] + (255,)) for i in range(6) for (x, y) in ((7 + 2*i + (i > 2)*1, 9 - (i % 2)), (7 + 2*i + (i > 2)*1, 10 - (i % 2)))]
        elif k == 'furskirt': edgein(c, FUR, [(x, y) for x in range(7, 20) for y in range(24, 31) if y < 29 or (x + y) % 2])
        elif k == 'skull' and not back: [px.__setitem__((11 + i, 19 + j), T[3] + (255,)) for j, row in enumerate(DEVICE['skull']) for i, ch in enumerate(row) if ch == '#']
        elif k in ('flake', 'lens', 'sigil') and not back: [px.__setitem__((11 + i, 16 + j), T[3] + (255,)) for j, row in enumerate(DEVICE[k]) for i, ch in enumerate(row) if ch == '#']
        elif k == 'fang' and not back: [px.__setitem__(q, T[3] + (255,)) for q in ((13, 25), (13, 26), (14, 25))]
        elif k == 'hem': [px.__setitem__((x, 33), T[2] + (255,)) for x in range(5, 22) if px[x, 33][3] and px[x, 34][3]]
        elif k == 'torn':
            for x in range(4, 23):
                for y in range(31, 37):
                    if px[x, y][3] and y - 31 >= (x*5) % 4 + 1: px[x, y] = (0, 0, 0, 0)
        # what hangs on the back (seen from behind; from the front only its edge behind the body)
        elif k in ('cloak', 'cape', 'furcloak') and back:
            Rc = FUR if k == 'furcloak' else B; bot = 26 if k == 'cape' else 34
            edgein(c, Rc, poly([(8, 12), (19, 12), (20 + (bot - 12)//7, bot), (7 - (bot - 12)//7, bot)]))
            if k != 'furcloak': [px.__setitem__((x, bot - 1), T[2] + (255,)) for x in range(5, 23) if px[x, bot - 1][3] and px[x, bot][3]]
            if sid == 'gravelord':
                for x in range(4, 23):
                    for y in range(30, 37):
                        if px[x, y][3] and y - 30 >= (x*5) % 4 + 1: px[x, y] = (0, 0, 0, 0)
        elif k == 'reeds' and back: edgein(c, ramp('#b0a050'), rect(11, 6, 15, 24)); [px.__setitem__((x, 15), LEATHER[1] + (255,)) for x in range(10, 17)]
        elif k == 'roll' and back: edgein(c, ramp('#7a5a3a'), oval(13.5, 13, 5, 1.8))
    return c
def body_layer(sid, src0, back):
    """the third pass's body from the calling's body layer src0 = (image, ax, ay)"""
    f = canvas(); f.paste(src0[0], (AX - src0[1], AY - src0[2]), src0[0]); a = f.load()
    mask = {(x, y) for x in range(W0) for y in range(H0) if a[x, y][3]}; c = body3(sid, mask, back); b = c.getbbox()
    return (c.crop(b), AX - b[0], AY - b[1])

for sid, S in D['sets'].items():
    if sid in OLD_SETS: continue
    body, acc = S['col'], accent_of(S['col']); B, T = ramp(body), ramp(acc); rk = S.get('rar', 'leg')
    cls = D['types'][S['type']] if S.get('type') else CALLINGS
    for p, pc in enumerate(S['pieces']):
        slot, nm, ikey = pc[0], pc[1], pc[2]
        if slot in LAYERS:
            for c in cls:
                hb, hbk = get('hb_%s_leg' % c), get('hb_%s_leg_bk' % c)      # a dressed set's body from the calling's own outline (the third pass)
                for s0, leg in LAYERS[slot](c):
                    name = 'st_%s_%s' % (sid, leg.replace('_leg', '_' + rk, 1))      # by the set's own rarity, as the game asks for it (an epic set's st_..._epi)
                    if slot == 'chest' and sid in DESIGN:
                        if hb: put(name, *body_layer(sid, hb, False))
                        if hbk: put(name + '_bk', *body_layer(sid, hbk, True))
                        continue
                    s = get(s0) or get(leg); Tw = ramp(ACC[sid]) if sid in ACC else T      # worn pieces in the body's chosen accent
                    if s: put(name, recolour(s[0], B, Tw, False), s[1], s[2])
                    for bk in (s0 + '_bk', leg + '_bk'):
                        sb = get(bk)
                        if sb: put(name + '_bk', recolour(sb[0], B, Tw, False), sb[1], sb[2]); break
        icon = 'ic_st_%s_%d' % (sid, p)
        for s0 in ('ic_%s_epi' % ikey, 'ic_%s_leg' % ikey, 'ic_%s_rar' % ikey):
            s = get(s0)
            if s:
                im = stamp(recolour(s[0], B, T), sign_of(nm + ' ' + S.get('tale', ''), sid + str(p)), T, 'icon')
                put(icon, im, s[1], s[2]); put('lf_st_%s_%d' % (sid, p), *floor_of(im)); break
    mark(sid, MARK_KIND.get(sid, 'hood'), B, T)

# ------------------------------------------------------------------ 2 and 3. uniques, named epics, masterworks
def piece_art(tag, key, kind, slot, base, cols, words, rars):
    """an item's own design in each hand and slot that wears it, its icon and its floor sprite"""
    body, acc = cols; B, T = ramp(body), ramp(acc); sg = sign_of(words, key)
    var = VAR_OF.get(base) or DEF_VAR.get(kind)
    for rar in rars:
        sfx = ('_%s' % rar) if tag == 'u' else ''
        if kind in DEF_VAR:      # a weapon or an off-hand: every hand that holds it
            for c, p in holders(kind):
                s = hand_src(p, c, kind, var, 'epi' if tag == 'n' else rar)
                if not s: continue
                im, ax, ay = get(s); put('%s_%s_%s_%s%s' % (p, c, tag, key, sfx), stamp(recolour(im, B, T), sg, T, 'top' if kind not in ('shield', 'tome', 'lute', 'quiver') else 'mid'), ax, ay)
            s = icon_src(kind, var, 'epi' if tag == 'n' else rar)
        else:                    # armour and jewellery
            if slot in ('chest', 'helm'):
                pre = 'hb' if slot == 'chest' else 'hh'
                for c in CALLINGS:
                    for s0, suf in ((('%s_%s_%s' % (pre, c, 'epi' if tag == 'n' else rar)), ''), (('%s_%s_%s_bk' % (pre, c, 'epi' if tag == 'n' else rar)), '_bk')):
                        s1 = get(s0) or get(s0.replace('_epi', '_leg').replace('_anc', '_leg'))
                        if s1: put('%s_%s_%s_%s%s%s' % (pre, c, tag, key, sfx, suf), stamp(recolour(s1[0], B, T, False), sg, T, 'mid') if not suf else recolour(s1[0], B, T, False), s1[1], s1[2])
            if slot in ('gloves', 'boots'):
                pre = 'hgl' if slot == 'gloves' else 'hbt'
                for s0, suf in (('%s_knight_%s_2' % (pre, 'epi' if tag == 'n' else rar), ''), ('%s_knight_%s_2_bk' % (pre, 'epi' if tag == 'n' else rar), '_bk')):
                    s1 = get(s0) or get(s0.replace('_epi', '_leg'))
                    if s1: put('%s_%s_%s%s%s' % (pre, tag, key, sfx, suf), recolour(s1[0], B, T, False), s1[1], s1[2])
            ikey = '%s_%s' % (slot, {'ring': 'ring', 'amulet': 'amulet', 'trinket': 'charm'}.get(slot, 'leather' if slot in ('helm', 'chest', 'gloves', 'boots') else slot))
            if slot in ('helm', 'chest', 'gloves', 'boots'): ikey = '%s_%s' % (slot, kind if kind in ('plate', 'leather', 'cloth') else 'leather')
            s = None
            for n in ('ic_%s_%s' % (ikey, 'epi' if tag == 'n' else rar), 'ic_%s_epi' % ikey, 'ic_%s_leg' % ikey):
                if have(n): s = n; break
        if s:
            im, ax, ay = get(s); ic = stamp(recolour(im, B, T), sg, T, 'icon')
            put('ic_%s_%s%s' % (tag, key, sfx), ic, ax, ay); put('lf_%s_%s%s' % (tag, key, sfx), *floor_of(ic))
for uid, U in D['uniques'].items():
    kind = U[1]; slot = U[5]; base = U[3]
    piece_art('u', uid, kind if kind else slot, slot or ('weapon' if kind not in OFF else 'offhand'), base, U[9], U[8] + ' ' + U[0], ['leg', 'anc'])
for nid, N in list(D['named'].items()) + list(D['mw'].items()):
    kind = N['kind'] if N['slot'] in ('weapon', 'offhand') else N['kind']
    piece_art('n', nid, kind if N['slot'] in ('weapon', 'offhand') else N['slot'], N['slot'], N.get('base'), N['cols'], N['look'] + ' ' + N['name'], ['epi'])
# a rival guild's arms: one design for each kind, in the dark steel of a vault, its guild's colours laid on it in play
for kind, base in (('axe', 'War Axe'), ('hatchet', 'Throwing Axe'), ('sword', 'Broadsword'), ('dagger', 'Dirk'), ('mace', 'Mace'), ('shield', 'Shield'), ('bow', 'Longbow'), ('staff', 'Staff')):
    piece_art('n', 'arms_' + kind, kind, 'weapon', base, ['#3a3a44', '#c8a040'], 'banner', ['epi'])

# ------------------------------------------------------------------ 4. the seventeen new bases
def reshape(im, op):
    """a source base's layer reshaped into the new base's outline; anchors kept (ax, ay unchanged)"""
    im = im.copy(); px = im.load(); W, H = im.size
    pts = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] > 40]
    if not pts: return im
    y0 = min(p[1] for p in pts); y1 = max(p[1] for p in pts); span = max(1, y1 - y0)
    top = [p for p in pts if p[1] < y0 + span*.55]
    def light(c, t): return tuple(min(255, int(q + (255 - q)*t)) for q in c[:3]) + (c[3],)
    def dark(c, t): return tuple(int(q*(1 - t)) for q in c[:3]) + (c[3],)
    if op == 'curve':      # a sabre: the blade swept back towards its tip
        out = Image.new('RGBA', (W + 2, H), (0, 0, 0, 0)); o = out.load()
        for (x, y) in pts:
            k = max(0, (y0 + span*.6 - y)/(span*.6)); dx = int(round(k*k*2)); o[x + dx, y] = px[x, y]
        return out
    if op == 'clip':       # a falchion: the blade broadened near its tip, a clipped back
        for (x, y) in top:
            if y < y0 + span*.35 and x + 1 < W and px[x + 1, y][3] < 40: px[x + 1, y] = dark(px[x, y], .15)
        return im
    if op == 'thin':       # an estoc or a stiletto: a needle, the edge pixels taken off the upper blade
        for (x, y) in top:
            if y > y0 + 1 and x + 1 < W and px[x + 1, y][3] > 40 and (x + 2 >= W or px[x + 2, y][3] < 40): px[x + 1, y] = (0, 0, 0, 0)
        return im
    if op == 'broad':      # a cleaver or a Dane axe: the head made broader on its far side
        for (x, y) in top:
            if x + 1 < W and px[x + 1, y][3] < 40: px[x + 1, y] = dark(px[x, y], .25)
        return im
    if op == 'spike':      # a war pick: a spike out from the head
        hx = max(p[0] for p in top); hy = min(p[1] for p in top) + 2
        for i in range(1, 4):
            if hx + i < W: px[hx + i, hy] = light(px[hx, hy], .2) if i < 3 else dark(px[hx, hy], .3)
        return im
    if op == 'flat':       # a war hammer: the head squared off into a face
        hy = [p for p in pts if p[1] <= y0 + 3]; xs = [p[0] for p in hy]
        if xs:
            c = px[hy[0][0], hy[0][1]]
            for y in range(y0, min(H, y0 + 4)):
                for x in range(min(xs), max(xs) + 1): px[x, y] = light(c, .1) if y == y0 else c if y < y0 + 3 else dark(c, .25)
        return im
    if op == 'spikes':     # a morning star: spikes all round the head
        hy = [p for p in pts if p[1] <= y0 + 3]
        for (x, y) in hy[::2]:
            for dx, dy in ((-1, 0), (1, 0), (0, -1)):
                if 0 <= x + dx < W and 0 <= y + dy < H and px[x + dx, y + dy][3] < 40: px[x + dx, y + dy] = light(px[x, y], .35)
        return im
    if op == 'short':      # a short bow, a hip quiver or a wand: the length cut down from both ends towards the grip
        cut = max(1, span//6); out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o = out.load()
        for (x, y) in pts:
            if y0 + cut <= y <= y1 - cut: o[x, y] = px[x, y]
        return out
    if op == 'round':      # a round shield: the corners rounded off
        cx = sum(p[0] for p in pts)/len(pts); cy = sum(p[1] for p in pts)/len(pts); r = max(W, span)/2
        for (x, y) in pts:
            if (x - cx)**2 + (y - cy)**2 > r*r*.82: px[x, y] = (0, 0, 0, 0)
        return im
    if op == 'tall':       # a tower shield: stretched to stand taller, the boss kept
        out = Image.new('RGBA', (W, H + 4), (0, 0, 0, 0)); o = out.load()
        for y in range(H + 4):
            sy = int(y*H/(H + 4))
            for x in range(W):
                if px[x, sy][3] > 0: o[x, y] = px[x, sy]
        return out
    if op == 'boss':       # a targe: a spike on its boss
        cx = int(sum(p[0] for p in pts)/len(pts)); cy = int(sum(p[1] for p in pts)/len(pts))
        for dx, dy in ((0, 0), (0, -1)):
            if 0 <= cx + dx < W and 0 <= cy + dy < H: px[cx + dx, cy + dy] = (230, 230, 236, 255) if dy else (150, 150, 160, 255)
        return im
    if op == 'roll':       # a scroll case: a leather tube with capped ends
        xs = sorted(set(p[0] for p in pts)); mid = xs[len(xs)//2]
        for (x, y) in pts:
            if abs(x - mid) > 1: px[x, y] = (0, 0, 0, 0)
            elif y in (y0, y1): px[x, y] = (200, 170, 90, 255)
        return im
    if op == 'fiddle':     # a fiddle: a narrow waisted body and a scroll at the top
        cx = sum(p[0] for p in pts)/len(pts)
        for (x, y) in pts:
            if abs(x - cx) > 2.2 and y0 + span*.45 < y < y0 + span*.6: px[x, y] = (0, 0, 0, 0)
        return im
    return im
NEW_BASES = {  # base: (kind, variant, source variant, the reshaping)
  'Falchion': ('sword', 'falchion', 'broad', 'clip'), 'Sabre': ('sword', 'sabre', 'arming', 'curve'), 'Estoc': ('sword', 'estoc', 'long', 'thin'),
  'Stiletto': ('dagger', 'stiletto', 'dirk', 'thin'), 'Cleaver': ('dagger', 'cleaver', 'long', 'broad'), 'Dane Axe': ('axe', 'dane', 'war', 'broad'),
  'War Pick': ('mace', 'pick', 'mace', 'spike'), 'War Hammer': ('mace', 'hammer', 'mace', 'flat'), 'Morning Star': ('mace', 'star', 'mace', 'spikes'),
  'Short Bow': ('bow', 'short', 'hunt', 'short'), 'Wand': ('staff', 'wand', 'rod', 'short'), 'Round Shield': ('shield', 'round', 'heater', 'round'),
  'Tower Shield': ('shield', 'tower', 'heater', 'tall'), 'Targe': ('shield', 'targe', 'buckler', 'boss'), 'Hip Quiver': ('quiver', 'hip', 'quiver', 'short'),
  'Scroll Case': ('tome', 'scroll', 'tome', 'roll'), 'Fiddle': ('lute', 'fiddle', 'lute', 'fiddle')}
RARS = ['com', 'unc', 'rar', 'epi', 'leg', 'anc']
for base, (kind, v, sv, op) in NEW_BASES.items():
    for c, p in holders(kind):
        c2 = HAND_AS.get(c, {}).get(kind, c)
        if c2 != c: continue      # (the paladin and the warlock draw the knight's and the mage's own: gearart HAND_AS)
        for rar in RARS:
            for b in (1, 2, 3):
                s = get('%s_%s_%s_%s_%s_%d' % (p, c, kind, sv, rar, b))
                if s: put('%s_%s_%s_%s_%s_%d' % (p, c, kind, v, rar, b), reshape(s[0], op), s[1], s[2])
                sb = get('%s_%s_%s_%s_%s_%d_bk' % (p, c, kind, sv, rar, b))
                if sb: put('%s_%s_%s_%s_%s_%d_bk' % (p, c, kind, v, rar, b), reshape(sb[0], op), sb[1], sb[2])
    key = 'quiver_hip' if kind == 'quiver' else '%s_%s' % (kind, v); skey = 'quiver' if kind == 'quiver' else '%s_%s' % (kind, sv)
    for rar in RARS:
        s = get('ic_%s_%s' % (skey, rar))
        if not s: continue
        # an icon lies on the diagonal: reshape it upright and lay it back
        im = s[0].rotate(-45, resample=Image.NEAREST, expand=True); im = reshape(im, op); im = im.rotate(45, resample=Image.NEAREST, expand=True)
        b = im.getbbox(); im = im.crop(b) if b else im
        if im.width > 16 or im.height > 16: im = im.resize((min(16, im.width), min(16, im.height)), Image.NEAREST)
        canvas16 = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); canvas16.paste(im, ((16 - im.width)//2, (16 - im.height)//2), im)
        put('ic_%s_%s' % (key, rar), canvas16, 8, 15)
        if rar in ('rar', 'epi', 'leg', 'anc'): put('lf_%s_%s' % (key, rar), *floor_of(canvas16))

# ------------------------------------------------------------------ 5. ancestral weapons gold, not crimson
GOLD_BODY = ramp('#b8902e'); GOLD_RUNE = ramp('#ffd860')
def gild(im):
    out = im.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
            crimson = s > .35 and (h < .04 or h > .9) and v > .2
            grip = s > .3 and .03 < h < .12 and v < .45
            if crimson: px[x, y] = GOLD_RUNE[band(min(1, v*1.15))] + (a,)
            elif grip: continue
            elif s < .3: px[x, y] = mix(GOLD_BODY[band(v)], (r, g, b), .25) + (a,)      # the steel gilded, keeping a little of its own light
    return out
ANC = [n for n in list(META) if re.match(r'^(hw_|ho_|ic_|lf_)', n) and re.search(r'_anc(_\d)?(_bk)?$', n)
       and re.search(r'(sword|axe|bow|staff|mace|shield|dagger|hatchet|quiver|tome|lute|_u_)', n) and not re.search(r'(helm|chest|gloves|boots|ring|amulet|trinket|_st_)', n)
       and not any(k in n for k in ('crown', 'mantle', 'gauntlets', 'treads', 'sixthdawn', 'hollowmere', 'seventh'))]
for n in ANC:
    s = src(n); put(n, gild(s[0]), s[1], s[2], replace=True)
for n in list(NEW):
    if re.search(r'_anc(_\d)?(_bk)?$', n) and n not in REPLACE and re.match(r'^(hw_|ho_|ic_u_|lf_u_|ic_(sword|axe|bow|staff|mace|shield|dagger|hatchet|quiver|tome|lute)|lf_(sword|axe|bow|staff|mace|shield|dagger|hatchet|quiver|tome|lute))', n):
        im, ax, ay = NEW[n]; NEW[n] = (gild(im), ax, ay)

# ------------------------------------------------------------------ lay them below the atlas, nothing older moved
print('new', len([n for n in NEW if n not in REPLACE]), 'gilded', len(REPLACE))
if sheet:
    os.makedirs(sheet, exist_ok=True)
    def strip(names, fn, z=4, per=24):
        names = [n for n in names if n in NEW][:240]; rows = [names[i:i + per] for i in range(0, len(names), per)]
        if not rows: return
        cw = max(NEW[n][0].width for n in names) + 3; ch = max(NEW[n][0].height for n in names) + 3
        out = Image.new('RGBA', (cw*per, ch*len(rows)), (52, 50, 62, 255))
        for j, row in enumerate(rows):
            for i, n in enumerate(row): im = NEW[n][0]; out.paste(im, (i*cw + 1, j*ch + 1), im)
        out.resize((out.width*z, out.height*z), Image.NEAREST).save(os.path.join(sheet, fn))
    strip(sorted(n for n in NEW if n.startswith('ic_st_')), 'sets_icons.png')
    strip(sorted(n for n in NEW if n.startswith('sw_')), 'sets_marks.png', 5, 22)
    strip(sorted(n for n in NEW if n.startswith('st_') and '_hb_' in n and not n.endswith('_bk'))[:96], 'sets_bodies.png', 4, 24)
    strip(sorted(n for n in NEW if n.startswith('ic_u_')), 'uniques_icons.png')
    strip(sorted(n for n in NEW if re.match(r'^(hw|ho)_\w+_u_', n) and n.endswith('_leg')), 'uniques_hand.png', 5, 24)
    strip(sorted(n for n in NEW if n.startswith('ic_n_')), 'named_icons.png')
    strip(sorted(n for n in NEW if re.match(r'^(hw|ho)_knight_n_|^(hw|ho)_(ranger|mage|cleric|rogue|bard|berserker)_n_', n)), 'named_hand.png', 5, 24)
    strip(sorted(n for n in NEW if re.match(r'^ic_(sword|axe|bow|staff|mace|shield|dagger|quiver|tome|lute)_(falchion|sabre|estoc|stiletto|cleaver|dane|pick|hammer|star|short|wand|round|tower|targe|hip|scroll|fiddle)', n)), 'bases_icons.png', 4, 24)
    strip(sorted(n for n in NEW if re.match(r'^(hw|ho)_(knight|ranger|mage|cleric|rogue|bard|berserker)_\w+_(falchion|sabre|estoc|stiletto|cleaver|dane|pick|hammer|star|short|wand|round|tower|targe|hip|scroll|fiddle)_leg_3$', n)), 'bases_hand.png', 5, 24)
    strip(sorted(n for n in NEW if n in REPLACE and n.startswith('ic_')), 'ancestral_gold_icons.png')
    strip(sorted(n for n in NEW if n in REPLACE and n.startswith('hw_knight')), 'ancestral_gold_hand.png', 5, 24)
    if BODIES:      # the second pass's before and after, one row a set: the calling cut from sheet south 14, then before, after, after from behind
        REF = Image.open(os.path.join(repo, 'docs/art/south/south_14.webp')).convert('RGBA'); CX = dict(zip(CALLS9, (140, 365, 585, 805, 1030, 1250, 1455, 1690, 1890)))
        def fig(names, pick):
            c = Image.new('RGBA', (W0, H0), (52, 50, 62, 255))
            for n in names:
                v = pick(n)
                if v: c.paste(v[0], (AX - v[1], AY - v[2]), v[0])
            return c.resize((W0*5, H0*5), Image.NEAREST)
        rows = [(sid, (D['types'][S['type']] if S.get('type') else CALLINGS)[0]) for sid, S in D['sets'].items() if sid in DRESS]
        out = Image.new('RGBA', (110 + 3*W0*5 + 40, len(rows)*H0*5), (52, 50, 62, 255))
        for j, (sid, c0) in enumerate(rows):
            ref = REF.crop((CX[c0] - 110, 130, CX[c0] + 110, 530)).resize((110, 200)); out.paste(ref, (0, j*H0*5))
            fr = ['st_%s_hb_%s_leg' % (sid, c0), 'st_%s_ha_%s_leg_3' % (sid, c0)]
            out.paste(fig(fr, src), (110, j*H0*5)); out.paste(fig(fr, lambda n: NEW.get(n)), (110 + W0*5 + 10, j*H0*5))
            out.paste(fig([n + '_bk' for n in fr], lambda n: NEW.get(n)), (110 + 2*W0*5 + 20, j*H0*5))
        out.save(os.path.join(sheet, 'sets_bodies_pass2.png'))
if '--dry' in sys.argv: sys.exit(0)
# the atlas grows sideways, not down (the canvas is capped at 8,192 rows, gfx/tabletop.js, and keeps spare rows below for
# the looks): a 512-wide atlas becomes 1,024 wide and the new sprites fill its right half from the top, then below
pad = 1; W0 = ATLAS.width; W = 1024 if W0 < 1024 else W0; x0 = 512      # (always the right half: the left is the old atlas's)
used = [v for v in META.values() if v[0] + v[2] > 512] if W0 >= 1024 else []
y0 = (max(v[1] + v[3] for v in used) + pad) if used else 0
x = x0; y = y0; rowh = 0; place = {}
order = sorted(NEW, key=lambda n: (-NEW[n][0].height, n))
for n in order:
    im = NEW[n][0]
    if x + im.width + pad > W: x = x0; y += rowh + pad; rowh = 0
    place[n] = [x, y, im.width, im.height, NEW[n][1], NEW[n][2]]; x += im.width + pad; rowh = max(rowh, im.height)
Hh = max(ATLAS.height, y + rowh + 1); out = Image.new('RGBA', (W, Hh), (0, 0, 0, 0)); out.paste(ATLAS, (0, 0))
old = ATLAS.load()
for n in order:
    if n in META: out.paste(Image.new('RGBA', tuple(META[n][2:4]), (0, 0, 0, 0)), tuple(META[n][:2]))      # a re-laid one's old slot left empty
    out.paste(NEW[n][0], tuple(place[n][:2])); META[n] = place[n] + META.get(n, [0]*6)[6:]
o = out.load()
for n, v in META.items():
    if n in place: continue
    for yy in range(v[1], v[1] + v[3]):
        for xx in range(v[0], v[0] + v[2]):
            assert o[xx, yy] == old[xx, yy], n
out.save(os.path.join(repo, 'assets', 'atlas.png'))
open(mp, 'w').write('export const META = ' + json.dumps(META) + ';\n' + rest)
print('atlas', out.size)
