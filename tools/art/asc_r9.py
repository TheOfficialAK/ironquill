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
def mantle(path, back):
    col, collar, clasp, hem, dev = PATHS[path]; R = ramp(col); im = canvas(); S = set()
    bottom = 27 if back else 24
    for y in range(12, bottom + 1):
        if back: x0, x1 = 6 - (y > 20), 20 + (y > 20)
        else: x0, x1 = 6, 20
        for x in range(x0, x1 + 1):
            if not back and 9 <= x <= 17 and y >= 14: continue      # open over the chest: the armour shows
            S.add((x, y))
    # the hem by path
    for x in range(4, 23):
        if (x, bottom) not in S: continue
        if hem == 'tatter' and x % 3 == 0: S.discard((x, bottom)); S.discard((x, bottom - 1))
        elif hem == 'point' and back and abs(x - 13) < 3: S.add((x, bottom + 1)); S.add((x, bottom + 2)) if abs(x - 13) < 2 else None
        elif hem == 'scallop' and x % 2: S.discard((x, bottom))
        elif hem == 'icicle' and x % 3 == 1: S.add((x, bottom + 1)); S.add((x, bottom + 2))
        elif hem == 'flame' and x % 3 == 0: S.add((x, bottom + 1))
        elif hem == 'fringe' and x % 2 == 0: S.add((x, bottom + 1))
    shade(im, R, S, True)
    p = im.load(); T = GOLD if col.startswith('2') and int(col.split(',')[0]) > 200 else ramp('255,226,138')
    for (x, y) in S:      # the trim along the hem, in gold light, lit on its left
        if (x, y + 1) not in S: p[x, y] = T[3 if x < 13 else 2] + (255,)
    # the collar
    if collar == 'high': dots(im, [(x, 11) for x in range(8, 19)] + [(x, 10) for x in (8, 9, 17, 18)], R[3])
    elif collar == 'fur': dots(im, [(x, 11 + (x % 2)) for x in range(6, 21)], rgb('#e8e2d4')); dots(im, [(x, 12) for x in range(7, 20, 2)], rgb('#b8b2a4'))
    elif collar == 'hood' and back: dots(im, [(x, y) for x in range(9, 18) for y in range(8, 12) if abs(x - 13) + (11 - y) < 6], R[1])
    elif collar == 'hood': dots(im, [(x, 11) for x in range(8, 19)], R[1]); dots(im, [(8, 10), (18, 10)], R[1])
    elif collar == 'round': dots(im, [(x, 12) for x in range(8, 19)], R[3])
    elif collar == 'fold': dots(im, [(x, 12) for x in range(7, 20)], R[1]); dots(im, [(x, 13) for x in range(7, 20, 3)], R[3])
    # the clasp at the throat (front)
    if not back:
        C = {'boss': [(12, 13), (13, 13), (14, 13)], 'bar': [(11, 13), (12, 13), (13, 13), (14, 13), (15, 13)], 'cross': [(13, 12), (12, 13), (13, 13), (14, 13), (13, 14)], 'sun': [(13, 13), (12, 12), (14, 12), (12, 14), (14, 14)],
             'fang': [(12, 13), (14, 13), (13, 14)], 'horn': [(11, 13), (12, 12), (14, 12), (15, 13)], 'claw': [(12, 13), (13, 14), (14, 13)], 'arrow': [(11, 13), (12, 13), (13, 13), (14, 13), (15, 12), (15, 14)],
             'mask': [(12, 13), (14, 13), (13, 14)], 'gem': [(13, 13)], 'star': [(13, 12), (12, 13), (14, 13), (13, 14)], 'chain': [(11, 13), (13, 13), (15, 13)], 'rune': [(12, 12), (13, 13), (14, 14)], 'note': [(13, 12), (13, 13), (12, 14)]}.get(clasp, [])
        dots(im, C, GOLD[3]); dots(im, [(13, 13)] if clasp in ('gem', 'boss', 'sun') else [], rgb(col))
    else:      # the back's device, between the shoulders
        cx, cy = 13, 18
        D = {'tower': [(x, y) for x in range(11, 16) for y in range(16, 21) if not (y == 20 and x in (11, 15))], 'banner': [(12, y) for y in range(15, 22)] + [(13, 15), (14, 15), (13, 16), (14, 16), (13, 17)],
             'wings': [(10, 17), (11, 16), (12, 17), (14, 17), (15, 16), (16, 17), (13, 17), (13, 18)], 'sun': [(x, y) for x in range(11, 16) for y in range(16, 21) if (x - 13)**2 + (y - 18)**2 <= 4] + [(13, 15), (13, 21), (10, 18), (16, 18)],
             'drop': [(13, 15), (12, 16), (13, 16), (14, 16), (12, 17), (13, 17), (14, 17), (13, 18)], 'flame': [(13, 15), (12, 16), (13, 16), (14, 17), (12, 18), (13, 18), (14, 18), (13, 19)],
             'paw': [(12, 18), (13, 18), (14, 18), (12, 19), (13, 19), (14, 19), (11, 16), (13, 15), (15, 16)], 'arrow': [(13, y) for y in range(15, 22)] + [(12, 16), (14, 16), (12, 21), (14, 21)],
             'blade': [(13, y) for y in range(15, 21)] + [(12, 19), (14, 19)], 'mask': [(12, 17), (14, 17), (11, 18), (12, 18), (13, 18), (14, 18), (15, 18), (12, 19), (14, 19)],
             'flake': [(13, y) for y in range(15, 22)] + [(x, 18) for x in range(10, 17)] + [(11, 16), (15, 16), (11, 20), (15, 20)], 'star': [(13, 15), (13, 16), (12, 17), (13, 17), (14, 17), (11, 18), (15, 18), (13, 18), (12, 19), (14, 19)],
             'hammer': [(13, y) for y in range(17, 22)] + [(x, 16) for x in range(11, 16)] + [(11, 17), (15, 17)], 'horns': [(11, 16), (11, 17), (12, 18), (15, 16), (15, 17), (14, 18), (13, 19)],
             'eye': [(12, 18), (13, 17), (14, 18), (13, 19), (13, 18), (11, 18), (15, 18)], 'rune': [(12, y) for y in range(15, 22)] + [(13, 16), (14, 17), (13, 18), (14, 19)],
             'note': [(14, y) for y in range(15, 20)] + [(12, 19), (13, 19), (12, 20), (13, 20), (15, 15), (16, 16)]}.get(dev, [])
        dots(im, D, GOLD[2]); dots(im, [q for q in D if (q[0] + q[1]) % 3 == 0], GOLD[3])
    return im
for p in PATHS:
    save('asc_mantle_' + p, mantle(p, False)); save('asc_mantle_' + p + '_bk', mantle(p, True))
# ---- Ascension X: a crown of light over the head, each calling's own shape (the light's colour the calling's)
CALL = {'knight': '#e8b04a', 'paladin': '#f6cc58', 'berserker': '#e8603a', 'ranger': '#7fd06a', 'rogue': '#c0c0d0', 'mage': '#6aa8f0', 'warlock': '#8ad060', 'cleric': '#f0f0ff', 'bard': '#e896c8'}
def crown(cls, back):
    R = ramp(CALL[cls]); im = canvas(H + 6); S = []      # (six rows above the figure's canvas: the crown floats over the head)
    ring = [(x, 2) for x in range(8, 19)] + [(7, 3), (19, 3)]      # a band of light floating over the head
    if cls == 'knight': S = ring + [(x, y) for x in (8, 11, 13, 15, 18) for y in (0, 1)]      # a ring of upright blades
    elif cls == 'paladin': S = [(x, y) for x in range(6, 21) for y in range(-1, 5) if 30 <= (x - 13)**2*1 + (y - 2)**2*9 <= 52]      # a sun-ring
    elif cls == 'berserker': S = ring + [(7, 2), (6, 1), (6, 0), (5, -1), (19, 2), (20, 1), (20, 0), (21, -1), (10, 1), (13, 0), (16, 1)]      # horns of flame
    elif cls == 'ranger': S = ring + [(8, 1), (7, 0), (8, -1), (6, 0), (18, 1), (19, 0), (18, -1), (20, 0), (11, 1), (15, 1)]      # antlers of light
    elif cls == 'rogue': S = [(x, 3) for x in range(8, 19)] + [(13, 2), (12, 2), (14, 2), (13, 1)]      # a thin shadow diadem, one point
    elif cls == 'mage': S = [(x, y) for x in range(5, 22) for y in range(0, 5) if 22 <= (x - 13)**2 + (y - 2)**2*12 <= 70 and (x + y) % 3]      # a rune ring, broken in runes
    elif cls == 'warlock': S = [(x, 2) for x in range(9, 18)] + [(8, 1), (8, 0), (9, -1), (18, 1), (18, 0), (17, -1)]      # a violet horned halo
    elif cls == 'cleric': S = ring + [(13, -2), (13, -1), (13, 0), (13, 1), (9, 0), (10, 1), (17, 0), (16, 1), (6, 2), (20, 2)]      # a halo with rays
    elif cls == 'bard': S = ring + [(9, 1), (11, 1), (15, 1), (17, 1), (10, 0), (16, 0), (13, 0), (13, -1), (14, -1)]      # a laurel with a note
    S = [(x, y - 1 + 6) for (x, y) in S]      # (the band a row over the head's top, y 3: on this canvas six rows lower)
    if back: S = [(x, y + 1) for (x, y) in S if not (cls == 'rogue' and y < 4)]      # from behind: the same, set a row lower over the crown of the head
    S = set(S); dots(im, [q for q in S if (q[0] - 1, q[1]) not in S or (q[0], q[1] - 1) not in S], R[3]); dots(im, [q for q in S if (q[0] - 1, q[1]) in S and (q[0], q[1] - 1) in S], R[2])      # light, not cloth: its lit tones only
    dots(im, [q for q in S if (q[0]*7 + q[1]*3) % 5 == 0], (255, 250, 230))      # glints of light
    return im
for c in CALL:
    save('asc_crown_' + c, crown(c, False), AY + 6); save('asc_crown_' + c + '_bk', crown(c, True), AY + 6)
json.dump(A, open(os.path.join(out, 'anchors.json'), 'w')); print('pieces', len(A))
