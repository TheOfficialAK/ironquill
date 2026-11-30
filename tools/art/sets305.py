# Sets look the part (iq-m5-305, the Armoury Plan's G9; docs/designs/gear-design.html section 7): two passes, appended
# last so no older sprite moves.
#  1. The set trims widened (G7's fitted armour): each old set's armour layers recoloured, as tools/art/sets217.py does,
#     for every calling of the set's type, home or by path, and the callings an old set kept by name, so a piece refitted
#     to a Ravager's leather or a Pyromancer's cloth still reads as the set on them (st_<set>_<layer> for each calling).
#  2. The full-set marks (sw_<set>, sw_<set>_top, each with its back, _bk): what a hero wearing the whole set shows over
#     their armour, its own outline at head and shoulders. The Oathbound's tabard, broad pauldrons and winged crest (its
#     back a blue cape with a gold hem); the Cinderborn's ragged hide over one shoulder and an ember sash; the
#     Rimewalker's fur ruff and pale short cape; the Fenwitch's mossy shawl with hanging strands; the Dawn Choir's
#     white-and-gold stole (its back a cream hood); the Wayfarer's sea-green travelling cloak and clasp. Drawn on the
#     hero's 26 x 40 figure (feet at 13, 34), lit from the upper left in three planes, hue-shifted ramps of four tones,
#     coloured outlines (a deep shade of what they wrap), never black.
def _S305():
    from PIL import Image as _I
    import colorsys
    TYPE_CALLINGS = {'front': ['knight', 'paladin', 'berserker', 'cleric'], 'slayer': ['berserker', 'rogue', 'paladin', 'ranger', 'mage', 'warlock', 'bard'],
                     'hunter': ['ranger', 'rogue', 'mage', 'warlock'], 'caster': ['mage', 'warlock', 'rogue', 'cleric', 'bard', 'ranger'], 'mender': ['cleric', 'bard', 'knight', 'paladin']}
    SETS = {   # type, kept callings, armour slots, body ramp, trim ramp (as sets217.py)
        'oath':   ('front', [], ['helm', 'chest'], ['#1e2a44', '#34507a', '#5a7fb0', '#9cc0e0'], ['#6a4a14', '#b0862a', '#e2bc52', '#fff0a0']),
        'fen':    ('caster', [], ['helm', 'gloves'], ['#18281c', '#2f4a30', '#4f7448', '#86a874'], ['#4a4030', '#8a7c5c', '#c4b48c', '#f0e6c4']),
        'cinder': ('slayer', [], ['chest', 'gloves', 'boots'], ['#1c1414', '#352626', '#57403a', '#82605a'], ['#6a1a08', '#b8401a', '#f0782a', '#ffc070']),
        'rime':   ('hunter', ['bard'], ['helm', 'boots'], ['#2a3a4c', '#5a7690', '#9cb8cc', '#e0f0f8'], ['#203860', '#3c68a0', '#6aa0d8', '#b8e0ff']),
        'dawn':   ('mender', ['mage'], ['chest', 'boots'], ['#5a4a3a', '#a08c70', '#d8c8a8', '#fff8e8'], ['#6a3020', '#b0603c', '#e8986a', '#ffd0b0']),
        'way':    (None, [], [], ['#0e3a34', '#1f6a5c', '#3aa08a', '#8ae0c8'], ['#5a2c18', '#9a5a2c', '#d08a4a', '#f6c890'])}
    def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    def recolour(im, body, trim):
        B = [rgb(c) for c in body]; T = [rgb(c) for c in trim]; out = im.copy(); px = out.load()
        for y in range(out.height):
            for x in range(out.width):
                r, g, b, a = px[x, y]
                if not a: continue
                h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
                warm = s > .35 and (h < .17 or h > .95) and v > .25
                ramp = T if warm else B; k = 0 if v < .3 else 1 if v < .52 else 2 if v < .78 else 3
                c = ramp[k]; px[x, y] = (c[0], c[1], c[2], a)
        return out
    def copy(src, dst, body, trim):
        if src not in SPR or dst in SPR: return False
        im, ax, ay = SPR[src]; SPR[dst] = (recolour(im, body, trim), ax, ay); return True
    def HSRC(c, b3):                                                                                # (iq-m5-345) a heavy calling's set helm from its redrawn great helm, not the pale plain one
        return 'hh_%s_great_epi%s' % (c, b3) if c in ('knight', 'paladin') else 'hh_%s_epi%s' % (c, b3)
    LAYERS = {'chest': lambda c: [('hb_%s_epi' % c, 'hb_%s_leg' % c)] + [('ha_%s_epi_%d' % (c, b), 'ha_%s_leg_%d' % (c, b)) for b in (2, 3)],
              'helm': lambda c: [(HSRC(c, ''), 'hh_%s_leg' % c), (HSRC(c, '_3'), 'hh_%s_leg_3' % c)],
              'gloves': lambda c: [('hgl_%s_epi_%d' % (c, b), 'hgl_%s_leg_%d' % (c, b)) for b in (1, 2, 3)],
              'boots': lambda c: [('hbt_%s_epi_%d' % (c, b), 'hbt_%s_leg_%d' % (c, b)) for b in (1, 2, 3)]}
    for sid, (ty, also, slots, body, trim) in SETS.items():
        if not ty: continue
        for c in TYPE_CALLINGS[ty] + also:
            for slot in slots:
                for src, leg in LAYERS[slot](c):
                    name = 'st_%s_%s' % (sid, leg)
                    if not copy(src, name, body, trim): copy(leg, name, body, trim)
                    if src + '_bk' in SPR: copy(src + '_bk', name + '_bk', body, trim)
                    elif leg + '_bk' in SPR: copy(leg + '_bk', name + '_bk', body, trim)
    # ---------------------------------------------------------------- the full-set marks
    W, H, AX, AY = 26, 40, 13, 34
    def canvas(): return _I.new('RGBA', (W, H), (0, 0, 0, 0))
    def shade(im, ramp, mask):
        """fill a mask of (x, y) cells with a ramp lit from the upper left: an outline in the darkest tone, three planes inside"""
        R = [rgb(c) for c in ramp]; px = im.load(); S = set(mask)
        for (x, y) in S:
            if not (0 <= x < W and 0 <= y < H): continue
            edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            if edge: k = 0
            else:
                lit = (x + 1, y) not in S or (x, y + 1) not in S
                k = 3 if ((x - 1, y) not in S or (x, y - 1) not in S) else 1 if lit else 2
            c = R[k]; px[x, y] = (c[0], c[1], c[2], 255)
    def rect(x0, y0, x1, y1): return [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    def oval(cx, cy, rx, ry): return [(x, y) for x in range(int(cx - rx), int(cx + rx) + 1) for y in range(int(cy - ry), int(cy + ry) + 1) if ((x - cx)/max(.5, rx))**2 + ((y - cy)/max(.5, ry))**2 <= 1.05]
    def dot(im, x, y, c): im.load()[x, y] = rgb(c) + (255,)
    def put(name, im): b = im.getbbox(); SPR[name] = (im.crop(b), AX - b[0], AY - b[1]) if b else (im, AX, AY)
    SW = {}
    # (iq-m5-345, the user: "very unpolished") the marks redrawn as draped cloth: each row lit on its left and shaded on
    # its right, folds falling from the shoulders, a lit top edge, the hem a step darker; capes taper in at the shoulders.
    def drape(im, ramp, mask, folds=(), hem=None):
        R = [rgb(c) for c in ramp]; px = im.load(); S = set(mask); rws = {}
        for (x, y) in S: rws.setdefault(y, []).append(x)
        F = set(folds)
        for (x, y) in S:
            if not (0 <= x < W and 0 <= y < H): continue
            if any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1))): k = 0
            else:
                lo, hi = min(rws[y]), max(rws[y]); rel = (x - lo + .5)/(hi - lo + 1)
                k = 3 if rel < .22 else 2 if rel < .68 else 1
                if (x, y - 1) not in S: k = min(3, k + 1)
                if (x, y) in F: k = max(1, k - 1)
                if hem and y >= hem: k = max(1, k - 1)
            c = R[k]; px[x, y] = (c[0], c[1], c[2], 255)
    def cape(x0, x1, y0, y1, flare, rnd=1.5):
        """a cape hung from the shoulders: rounded at the top, widening to its hem"""
        out = []
        for y in range(y0, y1 + 1):
            t = (y - y0)/max(1, y1 - y0); a = x0 - flare*t; b = x1 + flare*t
            if y - y0 < 2: a += rnd - (y - y0)*.6; b -= rnd - (y - y0)*.6
            out += [(x, y) for x in range(int(round(a)), int(round(b)) + 1)]
        return out
    def falls(x0, x1, y0, y1, flare, xs, start=2):
        """folds falling from the shoulders, spreading with the hem"""
        cx = (x0 + x1)/2; return [(int(round(cx + (x - cx)*(1 + flare*(y - y0)/max(1, y1 - y0)/((x1 - x0)/2)))), y) for x in xs for y in range(y0 + start, y1)]
    OB, OG = ['#1e2a44', '#34507a', '#5a7fb0', '#9cc0e0'], ['#6a4a14', '#b0862a', '#e2bc52', '#fff0a0']
    # the Oathbound: a tabard with a gold cross, broad pauldrons; the crest; the cape behind
    a = canvas(); tb = rect(10, 16, 16, 27); drape(a, OB, tb, [(13, y) for y in range(22, 27)], hem=27)
    shade(a, OG, rect(13, 18, 13, 23) + rect(11, 20, 15, 20)); shade(a, OG, rect(10, 27, 16, 27))
    for cx in (8, 18): drape(a, OB, oval(cx, 14.5, 2.5, 1.6)); drape(a, OB, oval(cx + (.5 if cx > 13 else -.5), 16.3, 2, .9))   # a pauldron and its lame
    dot(a, 8, 13, '#fff0a0'); dot(a, 18, 13, '#fff0a0'); SW['oath'] = a
    b = canvas(); cm = cape(9, 17, 13, 31, 2); drape(b, OB, cm, falls(9, 17, 13, 31, 2, (11, 15)), hem=30)
    shade(b, OG, [(x, 31) for (x, y) in cm if y == 31]); SW['oath_bk'] = b
    c = canvas(); shade(c, OG, rect(12, 1, 13, 4) + rect(9, 3, 11, 3) + rect(14, 3, 16, 3) + rect(8, 2, 9, 2) + rect(16, 2, 17, 2)); SW['oath_top'] = c; SW['oath_top_bk'] = c.copy()
    # the Cinderborn: ragged hide over the near shoulder, an ember sash
    HD = ['#2a1c14', '#5a3a26', '#82604a', '#b08a6a']; EM = ['#6a1a08', '#b8401a', '#f0782a', '#ffc070']
    a = canvas(); hide = oval(8, 15, 3, 2.5) + [(6, 18), (8, 18), (10, 18), (7, 17), (9, 17)]; drape(a, HD, hide, [(7, 16), (9, 17)])
    drape(a, EM, [(x, 15 + (x - 9)) for x in range(9, 18)] + [(x, 16 + (x - 9)) for x in range(9, 18)]); SW['cinder'] = a
    b = canvas(); drape(b, HD, oval(9, 15, 3.5, 2.5) + oval(17, 15, 3.5, 2.5) + [(7, 18), (9, 18), (17, 18), (19, 18)], [(8, 16), (18, 16), (10, 17)]); SW['cinder_bk'] = b
    # the Rimewalker: a fur ruff, a pale short cape behind
    RF, RC = ['#6a7a8a', '#a8b8c8', '#d8e4ee', '#f8fcff'], ['#2a3a4c', '#5a7690', '#9cb8cc', '#e0f0f8']
    def ruff(im, cx, cy, rx, ry, xs=()):
        P = oval(cx, cy, rx, ry) + list(xs); drape(im, RF, P)
        for (x, y) in P:
            if (x + 2*y) % 3 == 0 and (x, y + 1) in P: im.load()[x, y] = rgb(RF[1]) + (255,)                   # the fur's tufts
    a = canvas(); ruff(a, 13, 13.5, 6, 1.8, [(7, 15), (9, 15), (17, 15), (19, 15)]); SW['rime'] = a
    b = canvas(); cm = cape(9, 17, 14, 25, 1.5); drape(b, RC, cm, falls(9, 17, 14, 25, 1.5, (11, 14)), hem=25); ruff(b, 13, 13.5, 6, 1.8); SW['rime_bk'] = b
    # the Fenwitch's Weeds: a mossy shawl with hanging strands
    FN = ['#18281c', '#2f4a30', '#4f7448', '#86a874']
    a = canvas(); shawl = oval(13, 15, 6.5, 2.2) + [(x, y) for x in (8, 11, 15, 18) for y in range(16, 21 if x % 2 else 19)]; drape(a, FN, shawl, [(10, 15), (16, 15)])
    dot(a, 13, 17, '#c4b48c'); SW['fen'] = a
    b = canvas(); drape(b, FN, oval(13, 15, 6.5, 2.5) + [(x, y) for x in range(8, 19, 2) for y in range(16, 24 - (x % 4))], [(11, 15), (15, 15)]); SW['fen_bk'] = b
    # the Dawn Choir: a white and gold stole down the front; a cream hood behind
    DW, DG = ['#5a4a3a', '#a08c70', '#d8c8a8', '#fff8e8'], ['#6a3020', '#b0603c', '#e8986a', '#ffd0b0']
    a = canvas(); drape(a, DW, rect(11, 14, 12, 29) + rect(14, 14, 15, 29) + rect(11, 13, 15, 13)); shade(a, DG, rect(11, 28, 12, 29) + rect(14, 28, 15, 29)); SW['dawn'] = a
    b = canvas(); hood = oval(13, 15, 5, 3) + rect(10, 16, 16, 20) + [(x, 21) for x in range(11, 16)] + [(13, 22)]; drape(b, DW, hood, [(13, y) for y in range(16, 21)] + [(11, 18), (15, 18)]); SW['dawn_bk'] = b
    # the Wayfarer's Tokens: a sea-green travelling cloak, its edges and a clasp in front
    WY, WC = ['#0e3a34', '#1f6a5c', '#3aa08a', '#8ae0c8'], ['#5a2c18', '#9a5a2c', '#d08a4a', '#f6c890']
    a = canvas(); drape(a, WY, rect(6, 15, 7, 30) + rect(19, 15, 20, 30) + rect(8, 13, 18, 14)); shade(a, WC, rect(12, 14, 14, 15)); SW['way'] = a
    b = canvas(); cm = cape(8, 18, 13, 31, 2.5); drape(b, WY, cm, falls(8, 18, 13, 31, 2.5, (11, 15)), hem=30); SW['way_bk'] = b
    for k, im in SW.items():
        if k.endswith('_bk'): put('sw_' + k, im)
        else: put('sw_' + k, im)
_S305()
