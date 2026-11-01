# The new callings' heroes (iq-m5-066), exec'd last by sprites.py so nothing before moves. Each is made from the layers
# of the calling whose pose and face it shares, recoloured in its own colour language and given its own marks, so every
# layer (body, helm, armour bands, gloves, boots) stacks exactly as the old ones do, and a later part-based rig can cut
# them the same way:
#   paladin   <- the knight's pose and face: ivory and gold over warm steel, a sun on the tabard, a winged helm
#   berserker <- the cleric's pose and face (Brynja's, once Sefa's): leather and fur, a crimson sash and war-braids, an iron headband
# Weapons: the paladin's sword, axe and shield are the knight's own layers (view/gearart.js reads them through HAND_AS);
# his mace is the cleric's, moved to the knight's fist. The berserker's axes and swords are the knight's, moved to the
# cleric's hand; her hatchet (the off-hand) is drawn here. Names as heroes4/gear5/gear6: hb_ hh_ ha_ hgl_ hbt_ hw_ ho_.
import colorsys
from PIL import Image

def _rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def _ramp(cols, v):
    """a value 0..1 to a ramp's colour (light first)"""
    i = min(len(cols) - 1, max(0, int((1 - v) * len(cols))))
    return _rgb(cols[i])
def recol(src, fn, rows=None):
    """a copy of a registered sprite with every opaque pixel passed through fn(r, g, b, x, y) -> (r, g, b) or None (kept)"""
    im, ax, ay = SPR[src]; out = im.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a == 0: continue
            c = fn(r, g, b, x, y)
            if c: px[x, y] = (c[0], c[1], c[2], a)
    return out, ax, ay
def shifted(src, dx, dy, fn=None):
    im, ax, ay = SPR[src]; out = Image.new('RGBA', im.size, (0, 0, 0, 0)); out.alpha_composite(im, (dx, dy))
    if fn:
        px = out.load()
        for y in range(out.height):
            for x in range(out.width):
                r, g, b, a = px[x, y]
                if a: c = fn(r, g, b, x, y); px[x, y] = (c[0], c[1], c[2], a) if c else px[x, y]
    return out, ax, ay
def put(name, trip): SPR[name] = trip
def hsv(r, g, b): return colorsys.rgb_to_hsv(r/255, g/255, b/255)

IVORY = ['#fffaf0', '#f2e6c8', '#d4bf90', '#a08a5c', '#6a5636']
GOLDR = ['#fff2b0', '#f6cc58', '#d0962a', '#8e5c18']
BRASS = ['#f0d8a0', '#c8a464', '#8e6c3a', '#5a4024']
LEATH = ['#d0a070', '#a87448', '#7a4e2e', '#52321c', '#34200f']
FUR = ['#e8dcc4', '#c4b294', '#948266', '#645640']
BLOOD = ['#f07060', '#d03a32', '#9a2222', '#601416']
IRON = ['#d8dade', '#a4a8b0', '#70747e', '#484c56']

# ------------------------------------------------------------------ the paladin, from the knight
def pal_fn(rar):
    def fn(r, g, b, x, y):
        h, s, v = hsv(r, g, b)
        if s > .35 and (h < .045 or h > .93): return _ramp(IVORY, v*.95 + .05)                 # the crimson under-tabard and cape: ivory
        if rar == 'unc' and .5 < h < .7 and s > .25: return _ramp(GOLDR, v)                      # the plain tabard: gold
        if s < .16 and v > .25: return (min(255, r + 10), min(255, g + 6), max(0, b - 6))         # the steel, a little warmer
        return None
    return fn
def pal_marks(im, helm=False, band=0):
    """a sun on the tabard; on the helm, small white wings and a white-gold plume"""
    px = im.load(); W, Hh = im.size
    def P(x, y, c):
        y += OY
        if 0 <= x < W and 0 <= y < Hh: px[x, y] = _rgb(c) + (255,)
    if helm:
        L = [(5, 3, 0), (5, 4, 1), (5, 5, 2), (4, 2, 0), (4, 3, 0), (4, 4, 1), (3, 1, 0), (3, 2, 1), (2, 1, 1), (2, 0, 0)]
        for (x, y, k) in L: P(x, y, IVORY[k]); P(24 - x, y, IVORY[k])                         # the wings, either side
        for y in range(-6, 0):                                                                    # the crest: white and gold
            for x in range(W):
                c = px[x, y + OY]
                if c[3] and y + OY >= 0: px[x, y + OY] = _rgb(IVORY[0] if (x + y) % 3 else GOLDR[1]) + (255,)
    else:
        for (x, y, c) in ((12, 15, '#fff2b0'), (13, 15, '#fff2b0'), (12, 16, '#f6cc58'), (13, 16, '#f6cc58'), (11, 15, '#d0962a'), (14, 16, '#d0962a'), (12, 14, '#d0962a'), (13, 17, '#d0962a')): P(x, y, c)
    return im
for rar in RARS:
    im, ax, ay = recol(f'hb_knight_{rar}', pal_fn(rar)); put(f'hb_paladin_{rar}', (pal_marks(im), ax, ay))
    im, ax, ay = recol(f'hh_knight_{rar}', pal_fn(rar)); put(f'hh_paladin_{rar}', (pal_marks(im, True), ax, ay))
    im, ax, ay = recol(f'hh_knight_{rar}_3', pal_fn(rar)); put(f'hh_paladin_{rar}_3', (pal_marks(im, True), ax, ay))
    for band in (2, 3): put(f'ha_paladin_{rar}_{band}', recol(f'ha_knight_{rar}_{band}', pal_fn(rar)))
    for band in (1, 2, 3):
        if f'hgl_knight_{rar}_{band}' in SPR: put(f'hgl_paladin_{rar}_{band}', recol(f'hgl_knight_{rar}_{band}', pal_fn(rar)))
        if f'hbt_knight_{rar}_{band}' in SPR: put(f'hbt_paladin_{rar}_{band}', recol(f'hbt_knight_{rar}_{band}', pal_fn(rar)))
# his mace: the cleric's, in the knight's fist (the cleric holds it at (20, 20), the knight at (21, 14))
GAUNT = lambda r, g, b, x, y: (_rgb('#c7d0dc') if (r, g, b) == _rgb(SKIN[1]) else _rgb('#929daf') if (r, g, b) == _rgb(SKIN[2]) else None)
for v in ('mace', 'flail'):
    for mat in MATS4:
        for band in (1, 2, 3): put(f'hw_paladin_mace_{v}_{mat}_{band}', shifted(f'hw_cleric_mace_{v}_{mat}_{band}', 1, -6, GAUNT))
for rar in ('leg', 'anc'): put(f'hw_paladin_u_dawnbreak_{rar}', shifted(f'hw_cleric_u_dawnbreak_{rar}', 1, -6, GAUNT))

# ------------------------------------------------------------------ the berserker, from the cleric (Brynja's face kept)
HEAD_ROWS = 12                                                                                  # template rows above this are face and hair: kept
def ber_fn(rar):
    def fn(r, g, b, x, y):
        h, s, v = hsv(r, g, b); ty = y - OY
        if ty < HEAD_ROWS: return None
        if s < .14 and v > .55: return _ramp(LEATH, v*.78)                                       # the white robe: dark leather
        if ty < 17 and s > .2 and not (.08 < h < .17): return _ramp(FUR, v*.95)                   # the shoulder mantle: fur
        if rar == 'unc' and .5 < h < .7 and s > .2: return _ramp(BLOOD, v)                       # the plain blue: a crimson sash
        if .08 < h < .17 and s > .4 and v > .5: return _ramp(IRON, v)                            # the gold trim: iron studs and rings
        return None
    return fn
def ber_marks(im):
    """fur on the shoulders, a belt with an iron buckle, bare forearms, the kilt's ragged hem"""
    px = im.load(); W, Hh = im.size
    def P(x, y, c, only=True):
        y += OY
        if 0 <= x < W and 0 <= y < Hh and (not only or px[x, y][3]): px[x, y] = _rgb(c) + (255,)
    for x in range(8, 17): P(x, 18, LEATH[3])
    P(12, 18, IRON[0]); P(13, 18, IRON[1])
    for x in range(6, 19, 2): P(x, 27, LEATH[4])
    return im
def ber_helm_fn(rar):
    def fn(r, g, b, x, y):
        h, s, v = hsv(r, g, b)
        if .08 < h < .17 and s > .4: return _ramp(IRON, v)                                       # the circlet: an iron band
        if s < .14 and v > .55: return _ramp(FUR, v)
        return None
    return fn
def ber_helm_marks(im):
    px = im.load(); W, Hh = im.size
    for (x, y, c) in ((9, 3, BLOOD[1]), (10, 3, BLOOD[2]), (15, 3, BLOOD[1]), (16, 3, BLOOD[2])):
        y += OY
        if 0 <= x < W and 0 <= y < Hh and px[x, y][3]: px[x, y] = _rgb(c) + (255,)
    return im
for rar in RARS:
    im, ax, ay = recol(f'hb_cleric_{rar}', ber_fn(rar)); put(f'hb_berserker_{rar}', (ber_marks(im), ax, ay))
    im, ax, ay = recol(f'hh_cleric_{rar}', ber_helm_fn(rar)); put(f'hh_berserker_{rar}', (ber_helm_marks(im), ax, ay))
    if f'hh_cleric_{rar}_3' in SPR:
        im, ax, ay = recol(f'hh_cleric_{rar}_3', ber_helm_fn(rar)); put(f'hh_berserker_{rar}_3', (ber_helm_marks(im), ax, ay))
    for band in (2, 3):
        if f'ha_cleric_{rar}_{band}' in SPR: put(f'ha_berserker_{rar}_{band}', recol(f'ha_cleric_{rar}_{band}', ber_fn(rar)))
    for band in (1, 2, 3):
        if f'hgl_ranger_{rar}_{band}' in SPR: put(f'hgl_berserker_{rar}_{band}', shifted(f'hgl_ranger_{rar}_{band}', 0, 0))
        if f'hbt_ranger_{rar}_{band}' in SPR: put(f'hbt_berserker_{rar}_{band}', shifted(f'hbt_ranger_{rar}_{band}', 0, 0))
# her weapons: the knight's axes and swords in the cleric's hand (the knight's fist (21, 14) to (20, 20)); skin for the gauntlet
BARE = lambda r, g, b, x, y: (_rgb(SKIN[1]) if (r, g, b) == _rgb('#c7d0dc') else _rgb(SKIN[2]) if (r, g, b) == _rgb('#929daf') else None)
for kind, vs in (('axe', ('war', 'beard')), ('sword', ('long', 'broad', 'arming'))):
    for v in vs:
        for mat in MATS4:
            for band in (1, 2, 3): put(f'hw_berserker_{kind}_{v}_{mat}_{band}', shifted(f'hw_knight_{kind}_{v}_{mat}_{band}', -1, 6, BARE))
for u, rars in (('gravesplit', ('leg', 'anc')), ('kingsbane', ('anc',)), ('emberwake', ('leg', 'anc'))):
    for rar in rars:
        if f'hw_knight_u_{u}_{rar}' in SPR: put(f'hw_berserker_u_{u}_{rar}', shifted(f'hw_knight_u_{u}_{rar}', -1, 6, BARE))
# the hatchet in her other hand: a short haft and a bearded head, by material and band
def hatchet(pn, var, band):
    X = 5
    for y in range(14, 23): pn.p(X, y, 'w0' if y % 3 == 0 else 'w1')
    if band >= 2: pn.p(X, 21, 't1')
    t = 12 - (band - 1)
    if var == 'hand':
        head = pn.poly([(X + .5, t + 1), (X - 2.5, t), (X - 3.4, t + 2.6), (X - 2.4, t + 5.4), (X + .5, t + 4)])
    else:
        head = pn.poly([(X + .5, t + .5), (X - 3, t - .5), (X - 3.6, t + 3), (X - 1.6, t + 6.2), (X + .5, t + 4)])
    pn.fill(head, 'm', 0, 1, 2)
    for (x, y) in head:
        if (x - 1, y) not in head: pn.p(x, y, 'm0')
    pn.p(X, t + 1, 't2'); pn.p(X, t + 2, 't1'); pn.p(X, t + 3, 't2')
    if band == 3: pn.p(X + 1, t + 1, 'm2'); pn.p(X + 2, t + 1, 'm1')                                        # a back spike
    if pn.mat == 'epi': pn.g(X - 2, t + 2, 'r')
    if pn.mat == 'com': pn.p(X - 2, t + 3, 'x')
    pn.p(X, 20, SKIN[1]); pn.p(X + 1, 20, SKIN[2])
for v in ('hand', 'throw'):
    for mat in MATS4:
        for band in (1, 2, 3):
            s = S(HW, H3); pn = Pen(s, mat); hatchet(pn, v, band); reg(f'ho_berserker_hatchet_{v}_{mat}_{band}', s, AX3, AY3)
for rar in ('leg', 'anc'):
    s = S(HW, H3); pn = Pen(s, rar); hatchet(pn, 'throw', 3)
    for (x, y) in ((2, 10), (1, 12), (3, 9)): pn.g(x, y, 'r')                                                # Ravenbite: a raven's feathers of light
    reg(f'ho_berserker_u_ravenbite_{rar}', s, AX3, AY3)
# the hatchet's icon (16 x 16), from the war axe's, smaller
for mat in ('com', 'unc', 'rar', 'epi'):
    if f'ic_axe_beard_{mat}' in SPR: put(f'ic_hatchet_hand_{mat}', SPR[f'ic_axe_beard_{mat}']); put(f'ic_hatchet_throw_{mat}', SPR[f'ic_axe_war_{mat}'])
for rar in ('leg', 'anc'):
    if f'ic_u_gravesplit_{rar}' in SPR: put(f'ic_u_ravenbite_{rar}', recol(f'ic_u_gravesplit_{rar}', lambda r, g, b, x, y: (min(255, int(b*.6) + 30), min(255, int(g*.5) + 10), min(255, int(r*.9))) if hsv(r, g, b)[1] > .3 else None))

# ------------------------------------------------------------------ part B: the rogue and the bard from the ranger, the warlock from the mage
CHAR = ['#7a7a8a', '#54546a', '#3a3a4a', '#26262e']
NIGHT = ['#5a5a6a', '#3e3e4c', '#2a2a34', '#1a1a20']
def rog_fn(rar):
    def fn(r, g, b, x, y):
        h, s, v = hsv(r, g, b)
        if .2 < h < .45 and s > .25: return _ramp(CHAR if rar == 'unc' else NIGHT, v)          # the green hood and cloak: charcoal
        if .04 < h < .14 and s > .25 and v < .85 and y - OY >= 12: return _ramp(NIGHT, v*.9)  # the leathers: black
        return None
    return fn
def rog_marks(im):
    px = im.load(); W, Hh = im.size
    for (x, y, c) in ((12, 9, '#3a3a4a'), (13, 9, '#3a3a4a'), (14, 9, '#4a4a5a'), (15, 9, '#3a3a4a'), (12, 10, '#26262e'), (13, 10, '#26262e'), (14, 10, '#26262e'), (15, 10, '#26262e')):
        y += OY
        if 0 <= x < W and 0 <= y < Hh and px[x, y][3]: px[x, y] = _rgb(c) + (255,)            # a mask over the mouth
    return im
ROSE = ['#f07ab0', '#c8407e', '#8a2658', '#561438']
def bard_fn(rar):
    def fn(r, g, b, x, y):
        h, s, v = hsv(r, g, b)
        if .2 < h < .45 and s > .25: return _ramp(ROSE, v) if rar == 'unc' else (min(255, g), int(r*.6), min(255, int(b*1.2)))      # the hood and cloak: a minstrel's rose
        return None
    return fn
WARC = ['#9ae07a', '#4e9a3e', '#2a5a26', '#16301a']
VOID = ['#5a5a4a', '#34342c', '#22221c', '#141410']
def war_fn(rar):
    def fn(r, g, b, x, y):
        h, s, v = hsv(r, g, b)
        if rar == 'unc' and .68 < h < .85 and s > .2: return _ramp(VOID, v)                    # the purple robe and hat: black
        if .1 < h < .17 and s > .4 and v > .5: return _ramp(WARC, v)                            # the gold bands: green fire
        if rar != 'unc' and s > .25 and not (.03 < h < .12): return (int(r*.45), min(255, int(g*.8) + 30), int(b*.45))
        return None
    return fn
for rar in RARS:
    im, ax, ay = recol(f'hb_ranger_{rar}', rog_fn(rar)); put(f'hb_rogue_{rar}', (rog_marks(im), ax, ay))
    put(f'hh_rogue_{rar}', recol(f'hh_ranger_{rar}', rog_fn(rar)))
    if f'hh_ranger_{rar}_3' in SPR: put(f'hh_rogue_{rar}_3', recol(f'hh_ranger_{rar}_3', rog_fn(rar)))
    put(f'hb_bard_{rar}', recol(f'hb_ranger_{rar}', bard_fn(rar))); put(f'hh_bard_{rar}', recol(f'hh_ranger_{rar}', bard_fn(rar)))
    if f'hh_ranger_{rar}_3' in SPR: put(f'hh_bard_{rar}_3', recol(f'hh_ranger_{rar}_3', bard_fn(rar)))
    put(f'hb_warlock_{rar}', recol(f'hb_mage_{rar}', war_fn(rar))); put(f'hh_warlock_{rar}', recol(f'hh_mage_{rar}', war_fn(rar)))
    if f'hh_mage_{rar}_3' in SPR: put(f'hh_warlock_{rar}_3', recol(f'hh_mage_{rar}_3', war_fn(rar)))
    for band in (2, 3):
        if f'ha_ranger_{rar}_{band}' in SPR: put(f'ha_rogue_{rar}_{band}', recol(f'ha_ranger_{rar}_{band}', rog_fn(rar))); put(f'ha_bard_{rar}_{band}', recol(f'ha_ranger_{rar}_{band}', bard_fn(rar)))
        if f'ha_mage_{rar}_{band}' in SPR: put(f'ha_warlock_{rar}_{band}', recol(f'ha_mage_{rar}_{band}', war_fn(rar)))
    for band in (1, 2, 3):
        for kind in ('hgl', 'hbt'):
            if f'{kind}_ranger_{rar}_{band}' in SPR: put(f'{kind}_rogue_{rar}_{band}', recol(f'{kind}_ranger_{rar}_{band}', rog_fn(rar))); put(f'{kind}_bard_{rar}_{band}', recol(f'{kind}_ranger_{rar}_{band}', bard_fn(rar)))
            if f'{kind}_mage_{rar}_{band}' in SPR: put(f'{kind}_warlock_{rar}_{band}', recol(f'{kind}_mage_{rar}_{band}', war_fn(rar)))
# daggers (the rogue's, both hands; the bow hand is at (20, 15)) and the bard's lute (in front, at the left)
def dagger(pn, var, band, off=False):
    X, Y = (5, 18) if off else (20, 15)
    L = {1: 4, 2: 5, 3: 6}[band] + (1 if var == 'long' else 0)
    for i in range(1, L + 1): pn.p(X + (i // 3 if var == 'curved' else 0), Y - i, 'm0' if i % 2 else 'm1'); pn.p(X + 1 + (i // 3 if var == 'curved' else 0), Y - i, 'm2')
    for dx in (-1, 0, 1, 2): pn.p(X + dx, Y, 't1' if dx in (0, 1) else 't2')
    pn.p(X, Y + 1, 'h0'); pn.p(X, Y + 2, 'h1'); pn.p(X, Y + 3, 't2' if band >= 2 else 'h1')
    if pn.mat == 'epi': pn.g(X, Y - L + 1, 'r')
    pn.p(X - 1, Y + 1, SKIN[1]); pn.p(X + 1, Y + 1, SKIN[2])
def lute(pn, var, band):
    body = pn.ell(6, 21, 3.2, 2.6); pn.fill(body, 'w', 0, 1, 2)
    pn.p(6, 21, '#2a1a10'); pn.p(7, 21, '#2a1a10')
    for y in range(12, 19): pn.p(7 + (18 - y)//4, y, 'w2')
    pn.p(9, 11, 't1'); pn.p(9, 12, 't2')
    for (x, y) in ((5, 19), (8, 22)): pn.p(x, y, 't1' if band >= 2 else 'w1')
    if band == 3 and pn.M['g']: pn.p(6, 23, 'g0')
    if pn.mat == 'epi': pn.g(4, 20, 'r')
for v in ('dirk', 'long', 'curved'):
    for mat in MATS4:
        for band in (1, 2, 3):
            s = S(HW, H3); pn = Pen(s, mat); dagger(pn, v, band); reg(f'hw_rogue_dagger_{v}_{mat}_{band}', s, AX3, AY3)
            s = S(HW, H3); pn = Pen(s, mat); dagger(pn, v, band, True); reg(f'ho_rogue_dagger_{v}_{mat}_{band}', s, AX3, AY3)
for v in ('lute', 'harp'):
    for mat in MATS4:
        for band in (1, 2, 3):
            s = S(HW, H3); pn = Pen(s, mat); lute(pn, v, band); reg(f'ho_bard_lute_{v}_{mat}_{band}', s, AX3, AY3)
# the bard's rapier: the knight's arming sword, in the bow hand
for v in ('long', 'broad', 'arming'):
    for mat in MATS4:
        for band in (1, 2, 3): put(f'hw_bard_sword_{v}_{mat}_{band}', shifted(f'hw_knight_sword_{v}_{mat}_{band}', -1, 1, BARE))
for mat in ('com', 'unc', 'rar', 'epi'):
    if f'ic_sword_arming_{mat}' in SPR:
        for v in ('dirk', 'long', 'curved'): put(f'ic_dagger_{v}_{mat}', SPR[f'ic_sword_arming_{mat}'])
    if f'ic_tome_tome_{mat}' in SPR:
        for v in ('lute', 'harp'): put(f'ic_lute_{v}_{mat}', recol(f'ic_tome_tome_{mat}', lambda r, g, b, x, y: (min(255, int(r*1.1) + 20), int(g*.75), int(b*.4))))
