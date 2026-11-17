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
    LAYERS = {'chest': lambda c: [('hb_%s_epi' % c, 'hb_%s_leg' % c)] + [('ha_%s_epi_%d' % (c, b), 'ha_%s_leg_%d' % (c, b)) for b in (2, 3)],
              'helm': lambda c: [('hh_%s_epi' % c, 'hh_%s_leg' % c), ('hh_%s_epi_3' % c, 'hh_%s_leg_3' % c)],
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
    # the Oathbound: a tabard with a gold cross, broad pauldrons; the crest; the cape behind
    a = canvas(); shade(a, ['#1e2a44', '#34507a', '#5a7fb0', '#9cc0e0'], rect(10, 16, 16, 27)); shade(a, ['#6a4a14', '#b0862a', '#e2bc52', '#fff0a0'], rect(13, 18, 13, 23) + rect(11, 20, 15, 20))
    shade(a, ['#6a4a14', '#b0862a', '#e2bc52', '#fff0a0'], rect(10, 27, 16, 27)); shade(a, ['#1e2a44', '#34507a', '#5a7fb0', '#9cc0e0'], oval(8, 14.5, 2.5, 1.6) + oval(18, 14.5, 2.5, 1.6))
    dot(a, 8, 13, '#fff0a0'); dot(a, 18, 13, '#fff0a0'); SW['oath'] = a
    b = canvas(); shade(b, ['#1e2a44', '#34507a', '#5a7fb0', '#9cc0e0'], rect(8, 14, 18, 31)); shade(b, ['#6a4a14', '#b0862a', '#e2bc52', '#fff0a0'], rect(8, 31, 18, 31)); SW['oath_bk'] = b
    c = canvas(); shade(c, ['#6a4a14', '#b0862a', '#e2bc52', '#fff0a0'], rect(12, 1, 13, 4) + rect(9, 3, 11, 3) + rect(14, 3, 16, 3) + rect(8, 2, 9, 2) + rect(16, 2, 17, 2)); SW['oath_top'] = c; SW['oath_top_bk'] = c.copy()
    # the Cinderborn: ragged hide over the near shoulder, an ember sash
    a = canvas(); hide = oval(8, 15, 3, 2.5) + [(6, 18), (8, 18), (10, 18), (7, 17), (9, 17)]; shade(a, ['#2a1c14', '#5a3a26', '#82604a', '#b08a6a'], hide)
    shade(a, ['#6a1a08', '#b8401a', '#f0782a', '#ffc070'], [(x, 15 + (x - 9)) for x in range(9, 18)] + [(x, 16 + (x - 9)) for x in range(9, 18)]); SW['cinder'] = a
    b = canvas(); shade(b, ['#2a1c14', '#5a3a26', '#82604a', '#b08a6a'], oval(9, 15, 3.5, 2.5) + oval(17, 15, 3.5, 2.5) + [(7, 18), (9, 18), (17, 18), (19, 18)]); SW['cinder_bk'] = b
    # the Rimewalker: a fur ruff, a pale short cape behind
    a = canvas(); shade(a, ['#6a7a8a', '#a8b8c8', '#d8e4ee', '#f8fcff'], oval(13, 13.5, 6, 1.8) + [(7, 15), (9, 15), (17, 15), (19, 15)]); SW['rime'] = a
    b = canvas(); shade(b, ['#2a3a4c', '#5a7690', '#9cb8cc', '#e0f0f8'], rect(8, 15, 18, 25)); shade(b, ['#6a7a8a', '#a8b8c8', '#d8e4ee', '#f8fcff'], oval(13, 13.5, 6, 1.8)); SW['rime_bk'] = b
    # the Fenwitch's Weeds: a mossy shawl with hanging strands
    a = canvas(); shawl = oval(13, 15, 6.5, 2.2) + [(x, y) for x in (8, 11, 15, 18) for y in range(16, 21 if x % 2 else 19)]; shade(a, ['#18281c', '#2f4a30', '#4f7448', '#86a874'], shawl)
    dot(a, 13, 17, '#c4b48c'); SW['fen'] = a
    b = canvas(); shade(b, ['#18281c', '#2f4a30', '#4f7448', '#86a874'], oval(13, 15, 6.5, 2.5) + [(x, y) for x in range(8, 19, 2) for y in range(16, 24 - (x % 4))]); SW['fen_bk'] = b
    # the Dawn Choir: a white and gold stole down the front; a cream hood behind
    a = canvas(); shade(a, ['#5a4a3a', '#a08c70', '#d8c8a8', '#fff8e8'], rect(11, 14, 12, 29) + rect(14, 14, 15, 29) + rect(11, 13, 15, 13)); shade(a, ['#6a3020', '#b0603c', '#e8986a', '#ffd0b0'], rect(11, 28, 12, 29) + rect(14, 28, 15, 29)); SW['dawn'] = a
    b = canvas(); shade(b, ['#5a4a3a', '#a08c70', '#d8c8a8', '#fff8e8'], oval(13, 15, 5, 3) + rect(10, 16, 16, 20)); SW['dawn_bk'] = b
    # the Wayfarer's Tokens: a sea-green travelling cloak, its edges and a clasp in front
    a = canvas(); shade(a, ['#0e3a34', '#1f6a5c', '#3aa08a', '#8ae0c8'], rect(6, 15, 7, 30) + rect(19, 15, 20, 30) + rect(8, 13, 18, 14)); shade(a, ['#5a2c18', '#9a5a2c', '#d08a4a', '#f6c890'], rect(12, 14, 14, 15)); SW['way'] = a
    b = canvas(); shade(b, ['#0e3a34', '#1f6a5c', '#3aa08a', '#8ae0c8'], rect(7, 13, 19, 31)); SW['way_bk'] = b
    for k, im in SW.items():
        if k.endswith('_bk'): put('sw_' + k, im)
        else: put('sw_' + k, im)
_S305()
