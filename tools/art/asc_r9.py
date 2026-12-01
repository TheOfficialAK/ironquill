# R9, Ascension's looks (docs/designs/ascension-design.html, decision 3A): drawn on the hero's 26 x 40 figure (feet at
# 13, 34; head about y 3 to 11, shoulders about y 13), each with its back (_bk), lit from the upper left in banded planes
# from hue-shifted ramps, outlined in a dark tint of its own colour, never black (the pixel-world-design skill's rules).
#   asc_mantle_<path>   Ascension VII: a mantle by path over the armour, its colour the path's form's, its collar, clasp,
#                       hem and back device each the path's own (no two share a shape)
#   asc_crown_<calling> Ascension X: the calling's Ascended form at rest, a crown of light over the head, each calling's
#                       own shape (a ring of blades, a sun-ring, horns of flame, antlers of light, a shadow diadem, a
#                       turning rune ring, a violet horned halo, a rayed halo, a laurel of notes)
# Ascension I's faint rim of light is drawn by the rig (view/rig.js), not here.
# Usage: python3 tools/art/asc_r9.py <outdir>      (lay in: python3 tools/art/r6lay.py <repo> <outdir> 5000)
import sys, os, json
from PIL import Image
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
W, H, AX, AY = 26, 40, 13, 34
def rgb(s): return tuple(int(x) for x in s.split(',')) if ',' in s else tuple(int(s.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))
def ramp(c):      # four tones, shade to light, hue-shifted: shadows cooler, lights warmer
    r, g, b = rgb(c)
    def mix(t, k): return tuple(max(0, min(255, int(v))) for v in t)
    return [mix((r*.32, g*.3, b*.42 + 18), 0), mix((r*.6, g*.56, b*.64 + 8), 0), mix((r, g, b), 0), mix((r + (255 - r)*.55 + 6, g + (255 - g)*.5, b + (255 - b)*.35), 0)]
def canvas(h=H): return Image.new('RGBA', (W, h), (0, 0, 0, 0))
def shade(im, R, S, folds=False):
    """banded planes lit from the upper left: lit top and left edges, the body mid, the right third and the folds in shade,
    the lower and right edges darkest (never a dither or a gradient)"""
    px = im.load(); S = set(S); H = im.size[1]
    xs = [x for x, _ in S] or [0]; x0, x1 = min(xs), max(xs)
    for (x, y) in S:
        if not (0 <= x < W and 0 <= y < H): continue
        if (x + 1, y) not in S or (x, y + 1) not in S: k = 0
        elif (x - 1, y) not in S or (x, y - 1) not in S: k = 3
        elif folds and (x - x0) % 4 == 3: k = 1
        elif x > x0 + (x1 - x0)*.68: k = 1
        else: k = 2
        px[x, y] = R[k] + (255,)
def outline(im):
    p = im.load(); add = {}; H = im.size[1]
    for y in range(H):
        for x in range(W):
            if p[x, y][3]: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < W and 0 <= y + dy < H and p[x + dx, y + dy][3] == 255:
                    c = p[x + dx, y + dy]; add[(x, y)] = (int(c[0]*.3), int(c[1]*.28), int(c[2]*.36), 255); break
    for q, c in add.items(): p[q] = c
    return im
def dots(im, pts, c):
    p = im.load(); H = im.size[1]
    for (x, y) in pts:
        if 0 <= x < W and 0 <= y < H: p[x, y] = c + (255,)
def save(n, im, ay=AY):
    im = outline(im); b = im.getbbox(); im = im.crop(b); im.save(os.path.join(out, n + '.png')); A[n] = [AX - b[0], ay - b[1]]
A = {}
GOLD = [rgb('#5a3a10'), rgb('#a87a24'), rgb('#e2b84a'), rgb('#fff0a8')]
# ---- Ascension VII: the mantles. Each path: (colour, collar, clasp, hem, device)
PATHS = {
  'guardian': ('200,214,232', 'high', 'boss', 'square', 'tower'), 'warlord': ('255,200,96', 'fold', 'bar', 'fringe', 'banner'),
  'templar': ('255,238,190', 'high', 'cross', 'point', 'wings'), 'lightwarden': ('255,214,110', 'round', 'sun', 'scallop', 'sun'),
  'bloodrager': ('220,46,52', 'fur', 'fang', 'tatter', 'drop'), 'ravager': ('255,128,52', 'fur', 'horn', 'tatter', 'flame'),
  'beastmaster': ('170,220,255', 'fur', 'claw', 'fringe', 'paw'), 'sharpshooter': ('255,92,72', 'hood', 'arrow', 'point', 'arrow'),
  'assassin': ('140,232,96', 'hood', 'none', 'point', 'blade'), 'trickster': ('200,150,255', 'hood', 'mask', 'scallop', 'mask'),
  'pyromancer': ('255,120,40', 'round', 'gem', 'flame', 'flame'), 'frostweaver': ('170,226,255', 'high', 'gem', 'icicle', 'flake'),
  'oracle': ('214,206,255', 'round', 'star', 'scallop', 'star'), 'inquisitor': ('255,220,140', 'high', 'cross', 'square', 'hammer'),
  'demonologist': ('190,96,255', 'fold', 'chain', 'tatter', 'horns'), 'hexblade': ('126,214,96', 'hood', 'chain', 'tatter', 'eye'),
  'skald': ('255,206,130', 'fur', 'rune', 'fringe', 'rune'), 'minstrel': ('170,240,190', 'round', 'note', 'scallop', 'note')}
# Each path's own cut (after review: no two paths share a silhouette). A cut is a list of parts:
#   ('cape', top, bottom, x0, x1, flare)      a hanging cape, open over the chest from the front
#   ('half', side, top, bottom)               a cape over one shoulder only (side -1 the hero's right, on screen left)
#   ('cap', top, bottom, x0, x1)              a short capelet over both shoulders, closed
#   ('paul', top, bottom, x0, x1)             a square pauldron yoke, wider than the shoulders
#   ('stole', bottom)                         two narrow strips down the front from the shoulders
#   ('hoodup',) ('hooddown',) ('stand',) ('fur',) ('spikes',) ('pelt', side) ('rays',) ('crystals',) ('sleeve', side)
#   ('hem', kind)                             the hanging hem: square, point, v, tatter, scallop, fringe, icicle, flame,
#                                             dags, tails, lobes, slant
CUTS = {
  'guardian':     [('paul', 11, 15, 3, 23), ('cape', 15, 27, 5, 21, 0), ('hem', 'square')],
  'warlord':      [('half', -1, 12, 29), ('hem', 'fringe')],
  'templar':      [('cape', 12, 26, 7, 19, 1), ('hem', 'v'), ('hem', 'point')],
  'lightwarden':  [('cap', 11, 18, 5, 21), ('rays',)],
  'bloodrager':   [('cape', 12, 25, 6, 20, 2), ('pelt', 1), ('hem', 'tatter')],
  'ravager':      [('cape', 12, 30, 5, 21, 3), ('fur',), ('hem', 'tatter'), ('hem', 'tatter')],
  'beastmaster':  [('fur',), ('cape', 13, 22, 6, 20, 1), ('hem', 'lobes')],
  'sharpshooter': [('hooddown',), ('cape', 12, 25, 7, 19, 0), ('hem', 'tails')],
  'assassin':     [('hoodup',), ('cape', 11, 31, 8, 18, 0), ('hem', 'point')],
  'trickster':    [('cap', 11, 17, 6, 20), ('hem', 'dags')],
  'pyromancer':   [('stand',), ('cape', 12, 26, 6, 20, 2), ('hem', 'flame')],
  'frostweaver':  [('crystals',), ('cape', 12, 31, 5, 21, 4), ('hem', 'icicle')],
  'oracle':       [('cap', 11, 14, 7, 19), ('stole', 29), ('hem', 'square')],
  'inquisitor':   [('cape', 12, 30, 6, 20, 0), ('cap', 11, 18, 5, 21), ('hem', 'square')],
  'demonologist': [('spikes',), ('cap', 11, 21, 4, 22), ('hem', 'tatter')],
  'hexblade':     [('half', 1, 12, 30), ('hem', 'slant')],
  'skald':        [('half', 1, 12, 27), ('fur',), ('hem', 'fringe')],
  'minstrel':     [('half', -1, 11, 21), ('sleeve', -1), ('hem', 'scallop')]}
FUR = [rgb('#6a5a48'), rgb('#9a8670'), rgb('#cbbca4'), rgb('#f0e6d2')]
def mantle(path, back):
    col, collar, clasp, hem, dev = PATHS[path]; R = ramp(col); im = canvas(H + 6); S = set(); X = {}      # X: extra parts in their own ramps
    OY = 6      # rows above the figure's canvas (a hood, a standing collar, spikes)
    def add(x, y, part=None):
        if 0 <= x < W: (X.__setitem__((x, y), part) if part else S.add((x, y)))
    def openf(x, y): return not back and 9 <= x <= 17 and y >= 14
    side = lambda s: s if back else -s      # from behind a side swaps on screen
    bot = 0
    for part in CUTS[path]:
        k = part[0]
        if k == 'cape':
            _, t, b, x0, x1, fl = part; bot = max(bot, b)
            for y in range(t, b + 1):
                f = round(fl*(y - t)/max(1, b - t))
                for x in range(x0 - f, x1 + f + 1):
                    if not openf(x, y): add(x, y)
        elif k == 'half':
            _, sd, t, b = part; sd = side(sd); bot = max(bot, b)
            for y in range(t, b + 1):
                lean = (y - t)//3
                xs = range(5, 14 + lean) if sd < 0 else range(13 - lean, 22)
                for x in xs:
                    if not openf(x, y) or (sd < 0 and x < 9) or (sd > 0 and x > 17): add(x, y)
            for y in range(t, t + 3):      # the diagonal across the chest (front) or the back to the far shoulder
                for x in range(9, 18):
                    if (x - 9 if sd > 0 else 17 - x) <= (y - t)*3 + 2: add(x, y)
        elif k == 'cap':
            _, t, b, x0, x1 = part; bot = max(bot, b)
            for y in range(t, b + 1):
                cut = max(0, y - b + 3)
                for x in range(x0 + cut//2, x1 - cut//2 + 1):
                    if not (not back and 10 <= x <= 16 and y >= 15): add(x, y)
        elif k == 'paul':
            _, t, b, x0, x1 = part
            for y in range(t, b + 1):
                for x in range(x0, x1 + 1):
                    if not (not back and 9 <= x <= 17 and y >= 13): add(x, y, 'paul')
        elif k == 'stole':
            _, b = part; bot = max(bot, b)
            for y in range(12, b + 1):
                for x in ((9, 10) if not back else (11, 12, 14, 15)) if not back or y < 22 else (): add(x, y, 'stole')
                if not back:
                    for x in (16, 17): add(x, y, 'stole')
        elif k == 'hoodup':
            for y in range(1, 13):
                for x in range(7, 20):
                    d = ((x - 13)/6.4)**2 + ((y - 7)/6.2)**2
                    if d <= 1 and (back or not (10 <= x <= 16 and 4 <= y <= 11)): add(x, y + 0, 'hood')
        elif k == 'hooddown':
            if back:
                for y in range(9, 16):
                    for x in range(9, 18):
                        if ((x - 13)/4.4)**2 + ((y - 12)/3.6)**2 <= 1: add(x, y, 'hood')
            else:
                for x in range(8, 19): add(x, 11, 'hood'); add(x, 12, 'hood')
        elif k == 'stand':
            for y in range(4, 13):
                w = (12 - y)//3
                for x in list(range(6 - w, 9)) + list(range(18, 21 + w)): add(x, y, 'stand')
                if back:
                    for x in range(9, 18):
                        if y >= 8: add(x, y, 'stand')
        elif k == 'fur':
            for x in range(5, 22):
                for y in range(10 + (x % 3 == 0), 14 + (x % 2)):
                    add(x, y, 'fur')
        elif k == 'spikes':
            for x0, d in ((6, -1), (20, 1)):
                for y in range(5, 13):
                    for x in range(x0, x0 + d*(1 + (12 - y)//3) + d, d): add(x - d*((12 - y)//2), y, 'spike')
        elif k == 'pelt':
            sd = side(part[1]); cx = 19 if sd > 0 else 7
            for y in range(7, 14):
                for x in range(cx - 3, cx + 4):
                    if ((x - cx)/3.2)**2 + ((y - 10.5)/3.2)**2 <= 1: add(x, y, 'fur')
            for e in (-2, 2): add(cx + e, 6, 'fur'); add(cx + e, 5, 'fur')
            add(cx + (1 if sd > 0 else -1)*3, 11, 'snout'); add(cx + (1 if sd > 0 else -1)*4, 11, 'snout')
            X[(cx + (1 if sd > 0 else -1), 9)] = 'eye'
        elif k == 'rays':
            for x in range(5, 22, 2):
                add(x, 19, 'ray'); add(x, 20, 'ray') if x % 4 == 1 else None
        elif k == 'crystals':
            for x0 in (6, 20):
                for y in range(6, 12):
                    for x in range(x0 - (11 - y)//3, x0 + (11 - y)//3 + 1): add(x, y, 'ice')
        elif k == 'sleeve':
            sd = side(part[1]); x0 = 4 if sd < 0 else 20
            for y in range(13, 26):
                for x in range(x0, x0 + 3): add(x, y)
        elif k == 'hem':
            kind = part[1]; rows = {}
            for (x, y) in S: rows[x] = max(rows.get(x, 0), y)
            for x, y in rows.items():
                if y < bot - 2 and kind not in ('dags', 'slant'): continue
                if kind == 'tatter' and (x*7 + y) % 5 in (0, 2): S.discard((x, y)); S.discard((x, y - 1)); (S.discard((x, y - 2)) if x % 2 else None)
                elif kind == 'point':
                    for k2 in range(max(0, 4 - abs(x - 13))): add(x, y + 1 + k2)
                elif kind == 'v':
                    for k2 in range(max(0, abs(x - 13) - 1)//2): S.discard((x, y - k2))
                elif kind == 'scallop' and x % 3 == 0: S.discard((x, y))
                elif kind == 'fringe' and x % 2 == 0: add(x, y + 1, 'trim'); add(x, y + 2, 'trim') if x % 4 == 0 else None
                elif kind == 'icicle' and x % 3 == 1:
                    for k2 in range(1, 3 + (x % 2)): add(x, y + k2, 'ice')
                elif kind == 'flame' and x % 3 != 1:
                    for k2 in range(1, 2 + (x % 3 == 0) * 2): add(x + (k2 % 2), y + k2)
                elif kind == 'dags':
                    for k2 in range(1, 4):
                        if abs((x % 4) - 1.5) < 2 - k2*.5: add(x, y + k2, 'dag')
                elif kind == 'tails' and abs(x - 13) <= 1:
                    for k2 in range(4): S.discard((x, y - k2))
                elif kind == 'lobes' and x % 4 != 0: add(x, y + 1); add(x, y + 2) if x % 4 == 2 else None
                elif kind == 'slant':
                    d = (x - 4) if (side(1) > 0) else (22 - x)
                    for k2 in range(max(0, 10 - d)): S.discard((x, y - k2))
    p = im.load(); S = {(x, y + OY) for (x, y) in S}; X = {(x, y + OY): v for (x, y), v in X.items()}
    shade(im, R, S, True)
    T = GOLD if col.startswith('2') and int(col.split(',')[0]) > 200 else ramp('255,226,138')
    for (x, y) in S:      # the trim along the hem, in gold light, lit on its left
        if (x, y + 1) not in S and (x, y + 1) not in X: p[x, y] = T[3 if x < 13 else 2] + (255,)
    RAMPS = {'paul': ramp(col), 'stole': T, 'hood': ramp(col), 'stand': T, 'fur': FUR, 'spike': [rgb('#2a1430'), rgb('#4a2050'), rgb('#7a3a8a'), rgb('#c890e0')],
             'ray': T, 'ice': [rgb('#3a6a9a'), rgb('#7ab4e0'), rgb('#c8eaff'), rgb('#ffffff')], 'trim': T, 'dag': T, 'snout': FUR}
    for part in set(X.values()):
        if part == 'eye': continue
        Q = [q for q, v in X.items() if v == part]; xs = [q[0] for q in Q]
        for (x, y) in Q:
            if not (0 <= x < W and 0 <= y < H + 6): continue
            Rk = RAMPS[part]; up = (x, y - 1) not in X and (x, y - 1) not in S; dn = (x, y + 1) not in X and (x, y + 1) not in S
            kk = 3 if up or (x - 1, y) not in X and x < 13 else 0 if dn or (x + 1, y) not in X and x > 13 else 1 if (x + y) % 3 == 0 else 2
            if part == 'paul' and y == min(q[1] for q in Q): kk = 3
            p[x, y] = Rk[kk] + (255,)
    for (x, y), v in X.items():
        if v == 'eye' and 0 <= x < W: p[x, y] = (230, 40, 40, 255)
    if not back:      # the clasp at the throat
        C = {'boss': [(12, 13), (13, 13), (14, 13)], 'bar': [(11, 13), (12, 13), (13, 13), (14, 13), (15, 13)], 'cross': [(13, 12), (12, 13), (13, 13), (14, 13), (13, 14)], 'sun': [(13, 13), (12, 12), (14, 12), (12, 14), (14, 14)],
             'fang': [(12, 13), (14, 13), (13, 14)], 'horn': [(11, 13), (12, 12), (14, 12), (15, 13)], 'claw': [(12, 13), (13, 14), (14, 13)], 'arrow': [(11, 13), (12, 13), (13, 13), (14, 13), (15, 12), (15, 14)],
             'mask': [(12, 13), (14, 13), (13, 14)], 'gem': [(13, 13)], 'star': [(13, 12), (12, 13), (14, 13), (13, 14)], 'chain': [(11, 13), (13, 13), (15, 13)], 'rune': [(12, 12), (13, 13), (14, 14)], 'note': [(13, 12), (13, 13), (12, 14)]}.get(clasp, [])
        if CUTS[path][0][0] == 'half': C = [(x + (-3 if side(CUTS[path][0][1]) < 0 else 3), y - 1) for (x, y) in C]
        C = [(x, y + OY) for x, y in C]; C = [q for q in C if q in S or q in X] or ([] if CUTS[path][0][0] != 'half' else [q for q in C if q[1] - OY < 14])
        dots(im, C, GOLD[3]); dots(im, [(13, 13 + OY)] if clasp in ('gem', 'boss', 'sun') and (13, 13 + OY) in S else [], rgb(col))
    else:      # the back's device, between the shoulders, where the cut leaves room
        D = {'tower': [(x, y) for x in range(11, 16) for y in range(16, 21) if not (y == 20 and x in (11, 15))], 'banner': [(12, y) for y in range(15, 22)] + [(13, 15), (14, 15), (13, 16), (14, 16), (13, 17)],
             'wings': [(10, 17), (11, 16), (12, 17), (14, 17), (15, 16), (16, 17), (13, 17), (13, 18)], 'sun': [(x, y) for x in range(11, 16) for y in range(16, 21) if (x - 13)**2 + (y - 18)**2 <= 4] + [(13, 15), (13, 21), (10, 18), (16, 18)],
             'drop': [(13, 15), (12, 16), (13, 16), (14, 16), (12, 17), (13, 17), (14, 17), (13, 18)], 'flame': [(13, 15), (12, 16), (13, 16), (14, 17), (12, 18), (13, 18), (14, 18), (13, 19)],
             'paw': [(12, 18), (13, 18), (14, 18), (12, 19), (13, 19), (14, 19), (11, 16), (13, 15), (15, 16)], 'arrow': [(13, y) for y in range(15, 22)] + [(12, 16), (14, 16), (12, 21), (14, 21)],
             'blade': [(13, y) for y in range(15, 21)] + [(12, 19), (14, 19)], 'mask': [(12, 17), (14, 17), (11, 18), (12, 18), (13, 18), (14, 18), (15, 18), (12, 19), (14, 19)],
             'flake': [(13, y) for y in range(15, 22)] + [(x, 18) for x in range(10, 17)] + [(11, 16), (15, 16), (11, 20), (15, 20)], 'star': [(13, 15), (13, 16), (12, 17), (13, 17), (14, 17), (11, 18), (15, 18), (13, 18), (12, 19), (14, 19)],
             'hammer': [(13, y) for y in range(17, 22)] + [(x, 16) for x in range(11, 16)] + [(11, 17), (15, 17)], 'horns': [(11, 16), (11, 17), (12, 18), (15, 16), (15, 17), (14, 18), (13, 19)],
             'eye': [(12, 18), (13, 17), (14, 18), (13, 19), (13, 18), (11, 18), (15, 18)], 'rune': [(12, y) for y in range(15, 22)] + [(13, 16), (14, 17), (13, 18), (14, 19)],
             'note': [(14, y) for y in range(15, 20)] + [(12, 19), (13, 19), (12, 20), (13, 20), (15, 15), (16, 16)]}.get(dev, [])
        D = [(x, y + OY) for (x, y) in D if (x, y + OY) in S]
        dots(im, D, GOLD[2]); dots(im, [q for q in D if (q[0] + q[1]) % 3 == 0], GOLD[3])
    return im
for p in PATHS:
    save('asc_mantle_' + p, mantle(p, False), AY + 6); save('asc_mantle_' + p + '_bk', mantle(p, True), AY + 6)
# ---- Ascension X: a crown of light over the head, each calling's own shape (the light's colour the calling's)
CALL = {'knight': '#e8b04a', 'paladin': '#f6cc58', 'berserker': '#e8603a', 'ranger': '#7fd06a', 'rogue': '#c0c0d0', 'mage': '#6aa8f0', 'warlock': '#8ad060', 'cleric': '#f0f0ff', 'bard': '#e896c8'}
# The crown of light, worn (redone after review): a ring round the head in depth, its far arc drawn before the hair (so
# the hair and helm cover it) and its near arc with the tines after the helm; banded in four tones of the calling's
# light, a white-hot core along its top edge; tall tines in each calling's own shape, the far ones shorter and dimmer.
# From behind the two swap their part (the far arc is then the brow), so each layer's back is the same arc seen so.
TOP = 8      # rows above the figure's canvas, for the tines
HOT = (255, 252, 236)
def ring_pts(near):
    out = []
    for x in range(8, 19):
        dx = (x - 13)/5.6
        if abs(dx) > 1: continue
        dy = 1.2*(1 - dx*dx)**.5
        out.append((x, round(1.8 + (dy if near else -dy))))      # round the head at the hairline (the head's top is about y 2)
    return out
TINES = {      # each calling's own: (x, height, width, kind) on the near arc; the far arc takes the inner ones shorter
  'knight': [(9, 3, 0, 'blade'), (11, 4, 0, 'blade'), (13, 6, 1, 'blade'), (15, 4, 0, 'blade'), (17, 3, 0, 'blade')],
  'paladin': [(9, 2, 0, 'ray'), (11, 4, 0, 'ray'), (13, 6, 0, 'ray'), (15, 4, 0, 'ray'), (17, 2, 0, 'ray')],
  'berserker': [(8, 6, 0, 'hornl'), (18, 6, 0, 'hornr'), (13, 4, 0, 'flame')],
  'ranger': [(9, 6, 0, 'antl'), (17, 6, 0, 'antr')],
  'rogue': [(13, 5, 0, 'spike')],
  'mage': [(9, 4, 1, 'shard'), (13, 6, 1, 'shard'), (17, 4, 1, 'shard')],
  'warlock': [(9, 6, 0, 'hookl'), (17, 6, 0, 'hookr')],
  'cleric': [(13, 6, 0, 'cross'), (10, 2, 0, 'ray'), (16, 2, 0, 'ray')],
  'bard': [(9, 2, 0, 'leaf'), (11, 3, 0, 'leaf'), (15, 3, 0, 'leaf'), (17, 2, 0, 'leaf'), (13, 5, 0, 'note')]}
def tine(x, base, h, w, kind):
    P = []
    if kind in ('blade', 'spike'):
        for k in range(h): P += [(x, base - k)] + ([(x - 1, base - k), (x + 1, base - k)] if w and k < h//2 else [])
    elif kind == 'ray':
        for k in range(h): P.append((x, base - k))
    elif kind == 'flame':
        for k in range(h): P.append((x + (1 if k % 3 == 2 else 0), base - k))
        P.append((x - 1, base - 1))
    elif kind in ('hornl', 'hornr'):
        d = -1 if kind == 'hornl' else 1
        for k in range(h): xx = x + d*(k//2); P += [(xx, base - k), (xx - d, base - k)] if k < h - 2 else [(xx, base - k)]
    elif kind in ('antl', 'antr'):
        d = -1 if kind == 'antl' else 1
        for k in range(h): P.append((x + d*(k//3), base - k))
        P += [(x + 2*d, base - 3), (x + 3*d, base - 4), (x - d, base - 4), (x - d, base - 5)]
    elif kind == 'leaf':
        for k in range(h): P.append((x + (k % 2), base - k))
    elif kind == 'shard':
        for k in range(h): ww = min(k, h - 1 - k, 1); P += [(x + i, base - 2 - k) for i in range(-ww, ww + 1)]      # floating: a gap of two over the ring
    elif kind in ('hookl', 'hookr'):
        d = 1 if kind == 'hookl' else -1
        for k in range(h): P.append((x - d*(1 if k < 3 else 0) + d*max(0, k - 3), base - k))
    elif kind == 'cross':
        for k in range(h): P.append((x, base - k))
        P += [(x - 1, base - h + 2), (x + 1, base - h + 2)]
    elif kind == 'note':
        for k in range(h): P.append((x + 1, base - k))
        P += [(x, base), (x - 1, base), (x, base - 1), (x - 1, base - 1), (x + 2, base - h + 1), (x + 3, base - h + 2)]
    return P
def crown_layer(cls, near, back):
    R = ramp(CALL[cls]); im = canvas(H + TOP); S = set()
    ring = ring_pts(near); S.update(ring)
    for (x, h, w, kind) in TINES[cls]:
        hh = h if near else max(2, h - 3)
        if not near and kind in ('hornl', 'hornr', 'antl', 'antr', 'hookl', 'hookr'): continue      # the side pieces belong to the near half
        base = min(y for (xx, y) in ring if xx == x) if any(xx == x for (xx, _) in ring) else 2
        S.update(tine(x, base - 1, hh, w, kind))
    S = {(x, y + TOP) for (x, y) in S}; p = im.load()
    xs = [x for x, _ in S]; x0, x1 = min(xs), max(xs)
    for (x, y) in S:
        if not (0 <= x < W and 0 <= y < H + TOP): continue
        up = (x, y - 1) not in S; dn = (x, y + 1) not in S
        k = 3 if up else 0 if dn and (x + 1, y) not in S else 1 if x > x0 + (x1 - x0)*.62 else 2      # banded: lit top, mid, shaded right third, dark foot
        c = R[k]
        if not near: c = tuple(int(v*.72) for v in c)      # the far arc a little dimmer: depth
        p[x, y] = c + (255,)
    for (x, y) in S:      # the white-hot core along the top edge of the ring and the tines' tips
        if near and (x, y - 1) not in S and (x, y + 1) in S and 0 <= x < W: p[x, y] = HOT + (255,)      # the white-hot tips
    return im
for c in CALL:
    save('asc_crown_' + c, crown_layer(c, True, False), AY + TOP); save('asc_crown_' + c + '_bk', crown_layer(c, True, True), AY + TOP)
    save('asc_crownb_' + c, crown_layer(c, False, False), AY + TOP); save('asc_crownb_' + c + '_bk', crown_layer(c, False, True), AY + TOP)
json.dump(A, open(os.path.join(out, 'anchors.json'), 'w')); print('pieces', len(A))
