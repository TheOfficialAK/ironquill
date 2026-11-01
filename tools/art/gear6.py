# Gear v6 (iq-m5-063; the user's points 5 and 20: "armour and weapons shown on every hero"): gloves and boots drawn on the
# heroes, so every armour slot shows, and each band reads at the hero's size. Exec'd by sprites.py after gear5 and
# household, so every older sprite keeps its place in the atlas (these are packed below them).
#   hgl_<cls>_<rar>_<band>  gloves over the front hand and wrist (the hand and arm of the 26x40 body)
#   hbt_<cls>_<rar>_<band>  boots over the feet and shins
# Rarity by the piece itself (com and unc share the plain look, leg and anc have their own gilded and blackened looks);
# band by its power, as the other layers (1 under 180, 2 under 480, 3 from 480). Each layer is cropped to the pixels it
# paints and anchored so it lands on the body exactly (the anchor is the body's (13, 34) less the crop's corner).
# By class and band (the pixel-world-design rules: hue-shifted ramps, banded shading, coloured outlines where a piece
# leaves the body's silhouette, a lit top edge):
#   knight (plate): 1 leather gloves and boots; 2 iron gauntlets with a cuff, greaves with a knee cop; 3 plate gauntlets
#     with a flared, trimmed cuff, sabatons with a pointed toe and a gilded knee cop
#   ranger (leather): 1 leather wraps and boots; 2 bracers laced in the set's colour, boots with a turned-down cuff;
#     3 studded bracers and tall riding boots with a buckle
#   mage, cleric (cloth): 1 cloth wraps and soft slippers under the hem; 2 silk gloves and slippers in the outfit's
#     colour with a trim band; 3 long gloves with a gem at the wrist and gilded toe caps
from PIL import Image

def _rgb(c):
    if isinstance(c, tuple): return c[:3]
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16))
def _out(c):
    r, g, b = _rgb(c); return (int(r*.28 + 26), int(g*.26 + 15), int(b*.25 + 10), 255)
LEATHER = {'unc': ['#c8a070', '#9a7448', '#6e4e2e', '#4a3220'], 'rar': ['#a89a8a', '#7c6c5e', '#58483e', '#3a2e28'], 'epi': ['#b88a6a', '#8c5e44', '#623c2c', '#40241a'],
           'leg': ['#d8a868', '#a8743c', '#784a22', '#4e2c12'], 'anc': ['#7a5a62', '#5a3e48', '#3e2a32', '#26181e']}
STUD = {'unc': '#c7d0dc', 'rar': '#e8f2ff', 'epi': '#ffe080', 'leg': '#fff2a8', 'anc': '#ff8a6a'}
# the boxes on the body (canvas coordinates of the 26x40 body): the front hand, the wrist next to it, and the two feet
HAND = {'knight': dict(hand=[(20, 20), (21, 20), (20, 21), (21, 21)], wrist=[(18, 20), (19, 20), (18, 21), (19, 21)], flare=[(19, 19), (19, 22)]),
        'ranger': dict(hand=[(18, 24), (19, 24)], wrist=[(16, 23), (17, 23), (16, 24), (17, 24)], flare=[(17, 22), (17, 25)]),
        'mage':   dict(hand=[(19, 26), (20, 26)], wrist=[(17, 26), (18, 26), (17, 25), (18, 25)], flare=[(18, 24), (18, 27)]),
        'cleric': dict(hand=[(19, 26), (20, 26)], wrist=[(17, 26), (18, 26), (17, 25), (18, 25)], flare=[(18, 24), (18, 27)])}
FEET = {'knight': dict(cols=[(8, 10), (14, 16)], top=30, bot=33, toe=34),
        'ranger': dict(cols=[(9, 11), (13, 15)], top=29, bot=33, toe=34),
        'mage':   dict(cols=[(9, 11), (13, 15)], top=34, bot=35, toe=35),
        'cleric': dict(cols=[(9, 11), (13, 15)], top=34, bot=35, toe=35)}
KIND = {'knight': 'plate', 'ranger': 'leather', 'mage': 'cloth', 'cleric': 'cloth'}

def _ramp(cls, rar, band):
    """four shades, light to dark, by the class's kind, the piece's rarity and its band"""
    k = KIND[cls]
    if k == 'plate': return LEATHER[rar] if band == 1 else AR[rar]
    if k == 'leather': return LEATHER[rar]
    O = OUTFIT[cls][rar] if rar in OUTFIT[cls] else OUTFIT[cls]['unc']
    return ['#d8ccb8', '#b0a088', '#847460', '#58483c'] if band == 1 else list(O) + [O[-1]] * max(0, 4 - len(O))

def _canvas():
    return Image.new('RGBA', (HW, H3), (0, 0, 0, 0))
def _body(cls, rar):
    return SPR['hb_%s_%s' % (cls, rar if ('hb_%s_%s' % (cls, rar)) in SPR else 'unc')][0].convert('RGBA')

def _crop_reg(name, im):
    bb = im.getbbox()
    if not bb: return
    x0, y0, x1, y1 = bb
    SPR[name] = (im.crop(bb), AX3 - x0, AY3 - y0)

def gloves(cls, rar, band):
    im = _canvas(); B = _body(cls, rar); R = _ramp(cls, rar, band); Tr = TRIM[rar]; H = HAND[cls]
    put = lambda x, y, c: im.putpixel((x, y), _rgb(c) + (255,)) if 0 <= x < HW and 0 <= y < H3 else None
    hand = H['hand']; ys = sorted({y for _, y in hand})
    for (x, y) in hand:                                                            # the hand: lit on top, shaded under
        put(x, y, R[0] if y == ys[0] and len(ys) > 1 else R[1] if len(ys) == 1 else R[2])
    if KIND[cls] == 'plate' and band >= 2:                                          # knuckle plates catch the light
        put(max(x for x, _ in hand), ys[0], R[0])
    if band >= 2:                                                                  # a cuff over the wrist
        for (x, y) in H['wrist']: put(x, y, R[1] if y == min(yy for _, yy in H['wrist']) else R[2])
        wx = min(x for x, _ in H['wrist'])
        for (x, y) in H['wrist']:
            if x == wx: put(x, y, Tr[0] if band == 3 else Tr[1])                    # the cuff's rim in the set's trim
        if KIND[cls] == 'leather':                                                 # laced in the outfit's colour
            for (x, y) in H['wrist']:
                if x == wx + 1: put(x, y, OUTFIT[cls][rar][1] if rar in OUTFIT[cls] else R[1])
    if band == 3:                                                                  # the flared cuff, beyond the arm's line
        for (x, y) in H['flare']: put(x, y, Tr[0] if y < ys[0] else Tr[1])
        if KIND[cls] == 'leather': put(min(x for x, _ in H['wrist']) + 1, ys[0], STUD[rar])
        if KIND[cls] == 'cloth': put(min(x for x, _ in H['wrist']) + 1, max(y for _, y in H['wrist']), GEM[rar][0] if rar in GEM else Tr[0])
    _edge(im, B)
    return im

def boots(cls, rar, band):
    im = _canvas(); B = _body(cls, rar); R = _ramp(cls, rar, band); Tr = TRIM[rar]; F = FEET[cls]
    put = lambda x, y, c: im.putpixel((x, y), _rgb(c) + (255,)) if 0 <= x < HW and 0 <= y < H3 else None
    top = F['top'] - (1 if band == 3 and KIND[cls] != 'cloth' else 0)
    for (x0, x1) in F['cols']:
        for y in range(top, F['bot'] + 1):
            for x in range(x0, x1 + 1):
                if B.getpixel((x, y))[3] == 0: continue                             # only where the body is (the robe's hem stays over the cloth's)
                i = 0 if x == x0 else 2 if x == x1 else 1
                if y == F['bot'] and KIND[cls] != 'cloth': i = 3 if x != x0 else 2  # the sole in shade
                put(x, y, R[i])
        if KIND[cls] == 'cloth':
            if band >= 2: put(x0, F['top'], Tr[1])                                  # a trim band across the slipper
            if band == 3: put(x1, F['toe'], Tr[0]); put(x0 + 1, F['toe'], Tr[1])    # gilded toe caps
            continue
        if band >= 2:                                                              # a cuff at the top (turned down for leather)
            for x in range(x0, x1 + 1): put(x, top, Tr[1] if KIND[cls] == 'plate' else R[0])
            if KIND[cls] == 'plate': put(x0 + 1, top + 1, R[0])                    # the knee cop's highlight
        if band == 3:
            for x in range(x0, x1 + 1): put(x, top, Tr[0])                          # a trimmed rim
            put(x0 - 1 if x0 < 12 else x1 + 1, top, Tr[1])                          # flared beyond the leg
            if KIND[cls] == 'plate': put(x1 + 1 if x0 > 12 else x0 - 1, F['toe'] - 1, R[2]); put((x1 + 1) if x0 > 12 else (x0 - 1), F['toe'], R[3])   # a pointed sabaton
            else: put(x0 + 1, top + 2, STUD[rar])                                   # a buckle on the riding boot
    _edge(im, B)
    return im

def _edge(im, B):
    """a coloured outline only where the piece leaves the body's silhouette"""
    add = []
    for y in range(H3):
        for x in range(HW):
            if im.getpixel((x, y))[3] or B.getpixel((x, y))[3]: continue
            for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < HW and 0 <= ny < H3 and im.getpixel((nx, ny))[3] and not B.getpixel((nx, ny))[3]:
                    add.append((x, y, _out(im.getpixel((nx, ny))))); break
    for x, y, c in add: im.putpixel((x, y), c)

for cls in ('knight', 'ranger', 'mage', 'cleric'):
    for rar in ('unc', 'rar', 'epi', 'leg', 'anc'):
        for band in (1, 2, 3):
            _crop_reg('hgl_%s_%s_%d' % (cls, rar, band), gloves(cls, rar, band))
            _crop_reg('hbt_%s_%s_%d' % (cls, rar, band), boots(cls, rar, band))
