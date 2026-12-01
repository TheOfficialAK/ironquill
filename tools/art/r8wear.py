# The R8 sets worn (the main session's review of 1 Dec, and its word: "each set gets its own gloves and boots in every
# calling's cut, front and back, and its own whole-set mark over the chest the hero already wears; no per-set chests",
# keeping the user's rule of 29 Nov that a set's chest shows the calling's armour by type, view/gearart.js setL).
#   st_<set>_hgl_<calling>_<rar>_<band>, st_<set>_hbt_<calling>_<rar>_<band>[_bk]: each set's gloves and boots in every
#     calling's own cut (the calling's layer of that rarity and band is the shape; its light read pixel by pixel and
#     laid in the set's own materials, the set's own detail added: a claw, a brass ring, a lit knuckle, a root), only
#     for the pieces the set has;
#   sw_<set>, sw_<set>_bk: the set's whole-set mark over the chest, drawn by hand pixel by pixel front and back, lit from
#     the upper left in banded ramps with a coloured outline: each its own cut (a stole, a fur mantle, a rune sash, a
#     lamp-harness, a pelt with its paws, a star-chart half-tabard, a net shawl, a well-star surcoat, a sash and rope
#     baldric, a bark mantle in leaf, ribbons of the lights), never a recolour of another's.
# Laid on the atlas's second page in R8's band (tools/art/lay368.py pack, y0 4000).
#   python3 tools/art/r8wear.py <repo> [--sheet <dir>]
import os, sys, colorsys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import numpy as np
from PIL import Image
import northsets21 as K

def rgb(h): return K.rgb(h)
def ramp(h): return K.ramp(h)
def deeper(c, k=.55): return (max(14, int(c[0]*k)), max(12, int(c[1]*k)), max(22, int(c[2]*k + 10)))
MAT = {k: ramp(v) for k, v in dict(barkcloth='#6a6a42', moss='#7ac040', bearfur='#6a4a32', whale='#e4dcc4', seal='#3a4a54', runeblue='#7aa8e0',
    iron='#4a4a54', amber='#e8a030', wolf='#8a8a96', wolfpale='#d8dae4', navy='#2a3458', brass='#c8a050', starthread='#c8d4f0', netcord='#8a9898',
    pearl='#eeeae0', starblue='#3a4a8a', silver='#c8d4e4', seagreen='#2a5a5a', rope='#a8946a', barnacle='#9aa094', bark='#6a4a2a', leaf='#5a9a3a',
    seed='#c8a048', lightsg='#58d098', lightsv='#a070d0', sealgrey='#6a7a80', fur='#8a7058', leather='#6a4a30', lens='#a8c8e8', root='#5a3a22').items()}
GLOW = {'g': (190, 255, 140), 'a': (255, 200, 110), 'r': (170, 210, 255), 's': (240, 244, 255), 'l': (170, 255, 210), 'v': (220, 180, 255)}

# ------------------------------------------------------------------ the marks, by hand
# each map: rows from (ox, oy) in the 26 x 40 hero canvas; a cell's letter names a material and its digit (or the
# letter's case) its band: P maps a letter to (material, band 0..3) or 'o:<material>' its outline; GLOW letters lit
def paint(rows, P, ox=8, oy=12):
    im = Image.new('RGBA', (26, 40), (0, 0, 0, 0)); px = im.load()
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch == '.': continue
            if ch in P:
                m, b = P[ch]; c = deeper(MAT[m][0]) if b == 'o' else MAT[m][b]
            elif ch in GLOW: c = GLOW[ch]
            else: raise ValueError('no colour for %r' % ch)
            px[ox + i, oy + j] = c + (255,)
    b = im.getbbox(); return im.crop(b), 13 - b[0], 34 - b[1]

MARKS = {
  # the Mosslight Raiment: a stole of beaten barkcloth over both shoulders, its two ends hanging down the front ragged,
  # tufts of the weald's glowing moss caught in it
  'mosslight': (
    ['.o12....21o',
     'o1232..2321',
     'o23g2..2g3o',
     '.o23....32o',
     '.o13....31o',
     '.o23....g2o',
     '.og3....32o',
     '.o13....21o',
     '.o2o....o1o',
     '..o......o.'],
    ['.o1222222o.',
     'o12333332g1',
     'o1g33333321',
     '.o2222222o.',
     '..o12221o..',
     '...o1g1o...',
     '....o1o....'],
    {'o': ('barkcloth', 'o'), '1': ('barkcloth', 0), '2': ('barkcloth', 1), '3': ('barkcloth', 2)}),
  # the Long Watch: a heavy bearskin mantle on the shoulders, its shaggy edge falling to the chest, the bear's own head
  # at the near shoulder, a bone toggle at the throat
  'longwatch': (
    ['..o2233o...',
     '.o2334443o.',
     'o23443344322',
     'o2343WW43432',
     '.o2o3443o2o.',
     '..o.2o32.o..',
     '.....o.o....'],
    ['..o222222o..',
     '.o23333332o.',
     'o2343343432o',
     'o2434334342o',
     'o2343343432o',
     'o2334343332o',
     '.o232o2322o.',
     '..o2.o2.o2..',
     '...o..o..o..'],
    {'o': ('bearfur', 'o'), '2': ('bearfur', 0), '3': ('bearfur', 1), '4': ('bearfur', 2), 'W': ('whale', 3)}),
  # the Rune-Carvers' Marks: a sash of dark sealskin from the near shoulder across the body to the far hip, runes cut
  # along it and stained the pale blue of rime, a carving knife's sheath at its knot
  'runecarve': (
    ['.......o23o',
     '......o2r3o',
     '.....o23o..',
     '....o2r3o..',
     '...o23o....',
     '..o2r3o....',
     '.o23o......',
     'oL22o......',
     'oLLo.......',
     '.LL........',
     '.o.........'],
    ['o32o.......',
     'o3r2o......',
     '.o32o......',
     '..o3r2o....',
     '...o32o....',
     '....o3r2o..',
     '.....o32o..',
     '......o3r2o',
     '.......o32o'],
    {'o': ('seal', 'o'), '2': ('seal', 1), '3': ('seal', 2), 'L': ('leather', 1)}),
  # the Unlit Kings' Iron: a black iron gorget at the throat and a harness of iron-bound straps crossed on the breast,
  # a little caged lamp hung at the crossing, burning amber
  'unlitiron': (
    ['..o23332o..',
     '.o2333332o.',
     '.o2o222o2o.',
     '..2o...o2..',
     '...2o.o2...',
     '....oIo....',
     '...oIaIo...',
     '...oIaIo...',
     '....oIo....',
     '...2o.o2...',
     '..2o...o2..'],
    ['..o23332o..',
     '.o2333332o.',
     '.o2.....2o.',
     '..2o...o2..',
     '...2o.o2...',
     '....o3o....',
     '...2o.o2...',
     '..2o...o2..',
     '.o2.....2o.'],
    {'o': ('iron', 'o'), '2': ('iron', 1), '3': ('iron', 2), 'I': ('iron', 3)}),
  # the Grey Mother's Get: a wolf's pelt over the shoulders, its forelegs brought round and knotted at the chest, white
  # claws hanging; from behind the pelt down the back and the brush of its tail
  'greymother': (
    ['.o23333332o',
     'o2344444432o',
     'o234o..o432o',
     '.o3o2..2o3o.',
     '..o.o23o.o..',
     '....o32o....',
     '....W.oW....'],
    ['.o2333332o.',
     'o234444432o',
     'o234444432o',
     '.o3444443o.',
     '..o34443o..',
     '...o343o...',
     '...o3P3o...',
     '....oPo....',
     '....o3o....',
     '.....o.....'],
    {'o': ('wolf', 'o'), '2': ('wolf', 0), '3': ('wolf', 1), '4': ('wolf', 2), 'W': ('wolfpale', 3), 'P': ('wolfpale', 2)}),
  # the Starwatch Sights: a navy half-tabard stitched with a chart of the northern stars in pale thread, a brass belt
  'starwatch': (
    ['...o2222o..',
     '...o2t32o..',
     '...o23t2o..',
     '...o2232o..',
     '...o2t22o..',
     '..oBBBBBBo.',
     '...o2223o..',
     '...o2t22o..',
     '...o2223o..',
     '...o2o2o2..'],
    ['..o22222o..',
     '..o2t2t2o..',
     '..o232t2o..',
     '..o2t222o..',
     '..o22t22o..',
     '.oBBBBBBBo.',
     '..o2222to..',
     '..o2t222o..',
     '..o222t2o..',
     '..o2o2o2o..'],
    {'o': ('navy', 'o'), '2': ('navy', 1), '3': ('navy', 2), 'B': ('brass', 2), 't': ('starthread', 2)}),
  # the Finwife's Dowry: a shawl of grey net over the shoulders and breast, a pearl at every knot, its fringe of pearl strings
  'finwife': (
    ['.n...m...m.',
     'n.P.n.m.P.m',
     '.n.n...m.m.',
     '..n..P..m..',
     '.n.n...m.m.',
     '...n.m.m...',
     '...P...P...'],
    ['.n...n...m.',
     'n.P.n.n.P.m',
     '.n.n...m.m.',
     'n...nPn...m',
     '.n.n...m.m.',
     '..P..n..P..',
     '.....P.....'],
    {'n': ('netcord', 1), 'm': ('netcord', 0), 'P': ('pearl', 2)}),
  # the Starwell: a long surcoat of starry night-blue over the plate, the silver well-star of the Starwell at its breast
  'starwell': (
    ['..o23332o..',
     '..o23T32o..',
     '..o2TsT2o..',
     '..o23T32o..',
     '..o23332o..',
     '..o23332o..',
     '..o2t332o..',
     '..o23332o..',
     '..o23t32o..',
     '..o23332o..',
     '..o23332o..',
     '..o2o2o2o..'],
    ['..o23332o..',
     '..o23332o..',
     '..o23t32o..',
     '..o23332o..',
     '..o2t332o..',
     '..o23332o..',
     '..o23t32o..',
     '..o23332o..',
     '..o23332o..',
     '..o2t332o..',
     '..o23332o..',
     '..o2o2o2o..'],
    {'o': ('starblue', 'o'), '2': ('starblue', 1), '3': ('starblue', 2), 'T': ('silver', 2), 't': ('starthread', 1)}),
  # the Deep Ship: a sea-green sash wound at the waist with its barnacled brass buckle, a baldric of old ship's rope
  # across the body
  'deepship': (
    ['........rr.',
     '.......rr..',
     '......rr...',
     '.....rr....',
     '....rr.....',
     '...rr......',
     'oGGGGBbGGGo',
     'oGHGHBBHGHo',
     '..o.oGo....',
     '....oGo....',
     '.....o.....'],
    ['.rr........',
     '..rr.......',
     '...rr......',
     '....rr.....',
     '.....rr....',
     '......rr...',
     'oGGGGGGGGGo',
     'oGHGHGHGHGo',
     '....oGGo...',
     '....oG.Go..',
     '.....o..o..'],
    {'o': ('seagreen', 'o'), 'G': ('seagreen', 1), 'H': ('seagreen', 2), 'r': ('rope', 2), 'B': ('brass', 2), 'b': ('barnacle', 3)}),
  # the Heartwood: a mantle of living bark on the shoulders, new leaves sprouting along it, a seed brooch at the throat
  'heartwood': (
    ['.L..o23o..L.',
     'Lo23334332oL',
     'o2343333432o',
     '.o2o3SS3o2o.',
     '..L.o33o.L..',
     '.....oo.....'],
    ['.L........L.',
     'Lo22333322oL',
     'o2343344432o',
     'o2334343332o',
     '.o23434332o.',
     '..oL3o3Lo...',
     '...L....L...'],
    {'o': ('bark', 'o'), '2': ('bark', 0), '3': ('bark', 1), '4': ('bark', 2), 'L': ('leaf', 3), 'S': ('seed', 3)}),
  # the Crown of the Lights: a veil of the northern lights over the shoulders, its ribbons falling green and violet,
  # brightest where they catch
  'crownlight': (
    ['.G2......v.',
     'G2l.....Vv.',
     '2G.......V.',
     'G2.......Vv',
     '2l.......vV',
     '.G.......V.',
     '.2........v',
     '.l.........'],
    ['.G2V..vV2G.',
     'G2lVv.vVl2G',
     '2G.Vv.vV.G2',
     'G2..V.V..2G',
     '2l..v.v..l2',
     '.G..V.V..G.',
     '.2...v...2.',
     '.l.......l.'],
    {'G': ('lightsg', 2), '2': ('lightsg', 3), 'V': ('lightsv', 2), 'v': ('lightsv', 3)})}

# ------------------------------------------------------------------ gloves and boots in every calling's cut
ARMOUR_OF = {'plate': ['knight', 'paladin'], 'leather': ['berserker', 'rogue', 'ranger'], 'cloth': ['mage', 'warlock', 'cleric', 'bard']}
# each set's pieces: (material, its detail) for the gloves and the boots; detail(px, w, h, ramp) marks the set's own touch
def d_claw(a, w, h): a[h - 1] = ['W' if c != '.' and i % 2 == 0 else c for i, c in enumerate(a[h - 1])]
def d_ring(a, w, h): a[0] = ['B' if c != '.' else '.' for c in a[0]]
def d_knuckle(a, w, h): a[h//2] = ['a' if c != '.' and i % 4 == 1 else c for i, c in enumerate(a[h//2])]
def d_rune(a, w, h): a[h//2] = ['r' if c != '.' and i % 3 == 0 else c for i, c in enumerate(a[h//2])]
def d_cuff(a, w, h, k='F'): a[0] = [k if c != '.' else '.' for c in a[0]]
def d_stud(a, w, h): a[h - 1] = ['S' if c != '.' and i % 2 == 0 else c for i, c in enumerate(a[h - 1])]
def d_star(a, w, h): a[h//2] = ['s' if c != '.' and i % 4 == 2 else c for i, c in enumerate(a[h//2])]
def d_root(a, w, h): a[h - 1] = ['L' if c != '.' and i % 3 == 1 else c for i, c in enumerate(a[h - 1])]
def d_light(a, w, h): a[h//2] = ['l' if c != '.' and i % 2 == 0 else ('v' if c != '.' else c) for i, c in enumerate(a[h//2])]
def d_barn(a, w, h): a[h - 1] = ['b' if c != '.' and i % 3 == 0 else c for i, c in enumerate(a[h - 1])]
DET = {'W': ('wolfpale', 3), 'B': ('brass', 2), 'F': ('bearfur', 2), 'S': ('silver', 2), 'L': ('leaf', 3), 'b': ('barnacle', 3)}
WEAR = {
  'longwatch': {'gloves': ('bearfur', lambda a, w, h: d_cuff(a, w, h, 'F'))},
  'runecarve': {'gloves': ('leather', d_rune)},
  'unlitiron': {'gloves': ('iron', d_knuckle), 'boots': ('iron', d_stud)},
  'greymother': {'gloves': ('wolf', d_claw), 'boots': ('wolf', lambda a, w, h: d_cuff(a, w, h, 'W'))},
  'starwatch': {'gloves': ('navy', d_ring)},
  'starwell': {'gloves': ('starblue', d_star), 'boots': ('silver', d_stud)},
  'deepship': {'gloves': ('seagreen', d_ring), 'boots': ('seagreen', d_barn)},
  'heartwood': {'gloves': ('root', d_root), 'boots': ('bark', d_root)},
  'crownlight': {'gloves': ('lightsg', d_light), 'boots': ('lightsv', lambda a, w, h: d_cuff(a, w, h, 'l'))}}
SET_ARM = {'mosslight': 'cloth', 'longwatch': 'plate', 'runecarve': 'cloth', 'unlitiron': 'plate', 'greymother': 'leather', 'starwatch': 'leather',
    'finwife': 'cloth', 'starwell': 'plate', 'deepship': 'leather', 'heartwood': 'cloth', 'crownlight': 'cloth'}
SET_RAR = {'mosslight': 'leg', 'longwatch': 'leg', 'runecarve': 'leg'}

def relay(src, mat, detail):
    """the calling's layer as the shape: each pixel's band read from its light (its lightness against the layer's own
    range), laid in the set's material; the outline (the layer's darkest) in the material's coloured ink; then the
    set's detail on the piece's rows"""
    a = np.array(src); h, w = a.shape[:2]; op = a[..., 3] > 0
    if not op.any(): return src
    lum = (.3*a[..., 0] + .59*a[..., 1] + .11*a[..., 2]).astype(float); lo, hi = lum[op].min(), lum[op].max()
    grid = [['.']*w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if not op[y, x]: continue
            t = (lum[y, x] - lo)/max(1, hi - lo); grid[y][x] = 'o' if t < .12 else str(min(3, int(t*3.999)))
    rows = [y for y in range(h) if op[y].any()]
    sub = [grid[y] for y in rows]; detail(sub, w, len(sub))
    for k, y in enumerate(rows): grid[y] = sub[k]
    out = np.zeros_like(a); R = MAT[mat]
    for y in range(h):
        for x in range(w):
            ch = grid[y][x]
            if ch == '.': continue
            if ch == 'o': c = deeper(R[0])
            elif ch.isdigit(): c = R[int(ch)]
            elif ch in GLOW: c = GLOW[ch]
            else: m, b = DET[ch]; c = MAT[m][b]
            out[y, x, :3] = c; out[y, x, 3] = 255
    return Image.fromarray(out, 'RGBA')

def build():
    NEW = {}
    for sid, (front, back, P) in MARKS.items():
        NEW['sw_' + sid] = paint(front, P); NEW['sw_' + sid + '_bk'] = paint(back, P)
    for sid, pieces in WEAR.items():
        rar = SET_RAR.get(sid, 'anc')
        for c in ARMOUR_OF[SET_ARM[sid]]:
            for b in (1, 2, 3):
                for piece, pre in (('gloves', 'hgl'), ('boots', 'hbt')):
                    if piece not in pieces: continue
                    mat, det = pieces[piece]
                    for bk in ('', '_bk'):
                        s = K.src('%s_%s_%s_%d%s' % (pre, c, rar, b, bk))
                        if not s: continue
                        im, ax, ay = s; NEW['st_%s_%s_%s_%s_%d%s' % (sid, pre, c, rar, b, bk)] = (relay(im, mat, det), ax, ay)
    return NEW

def sheet(NEW, od):
    sys.path.insert(0, od)
    from fig import fig, META, spr
    rows = []
    CLS = {'plate': ['knight', 'paladin'], 'leather': ['berserker', 'ranger'], 'cloth': ['mage', 'cleric']}
    for sid in MARKS:
        rar = SET_RAR.get(sid, 'anc'); line = []
        for c in CLS[SET_ARM[sid]]:
            for bk in ('', '_bk'):
                L = ['hk_pale_m' + bk, 'hb_%s_%s%s' % (c, rar, bk)]
                im = Image.new('RGBA', (34, 46), (60, 56, 52, 255))
                for n in L:
                    if n in META: s, ax, ay = spr(n); im.alpha_composite(s, (17 - ax, 42 - ay))
                for n in ('st_%s_hbt_%s_%s_2%s' % (sid, c, rar, bk), 'st_%s_hgl_%s_%s_2' % (sid, c, rar), 'sw_%s%s' % (sid, bk)):
                    if n in NEW: s, ax, ay = NEW[n]; im.alpha_composite(s, (17 - ax, 42 - ay))
                line.append(im)
        rows.append(line)
    W = max(len(r) for r in rows)*36; S = Image.new('RGBA', (W, len(rows)*48), (40, 40, 40, 255))
    for j, r in enumerate(rows):
        for i, im in enumerate(r): S.alpha_composite(im, (i*36, j*48))
    S.save(od + '/wear1x.png'); S.resize((S.width*4, S.height*4), Image.NEAREST).save(od + '/wear4x.png')

if __name__ == '__main__':
    root = sys.argv[1]; NEW = build()
    if '--sheet' in sys.argv: sheet(NEW, sys.argv[sys.argv.index('--sheet') + 1])
    else:
        import lay368
        ims = {n: v[0] for n, v in NEW.items()}; an = {n: (v[1], v[2]) for n, v in NEW.items()}
        place, size = lay368.pack(root, ims, lambda n, w, h: an[n], page=2, y0=4000); print('laid', len(place), size)
