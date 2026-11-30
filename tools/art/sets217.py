# The item sets' art (iq-m5-217, the equipment spec's G5, decision 7A: "a set's look on the hero (a shared trim and
# colour on the four pieces, through the art pipeline)"). Each set's armour pieces are drawn from the epic layers of
# their calling (bright steel, silk or leather with a gold trim: the same silhouettes, bands and one sun), recoloured
# into the set's own two ramps: the body of the piece in its colour, its trim in its accent, every pixel keeping its
# light by its value, so the four pieces read as one harness on the hero. Named for the legendary layer the view would
# draw (st_<set>_hb_<cls>_leg, ha_..._<band>, hh_..., hgl_..._<band>, hbt_..._<band>) with their true backs (_bk) where
# the source has one; gloves are the same from behind (the backs' 'same' rule). Each piece's icon is its base's epic icon
# in the set's ramps (ic_st_<set>_<piece>), laid on the floor as the other icons are (lf_st_<set>_<piece>). The table
# mirrors src/sim/setdata.js SETS (pieces: slot, icon key); tools/police/sets217.mjs holds the two together.
# Appended last, so no older sprite moves in the atlas.
def _S217():
    from PIL import Image as _I
    import colorsys, math
    SETS = {
        'oath':   (['knight', 'paladin'], [('helm', 'helm_plate'), ('chest', 'chest_plate'), ('amulet', 'amulet_talisman'), ('ring', 'ring_signet')],
                   ['#1e2a44', '#34507a', '#5a7fb0', '#9cc0e0'], ['#6a4a14', '#b0862a', '#e2bc52', '#fff0a0']),
        'fen':    (['mage', 'warlock'], [('helm', 'helm_cloth'), ('gloves', 'gloves_cloth'), ('amulet', 'amulet_amulet'), ('trinket', 'trinket_charm')],
                   ['#18281c', '#2f4a30', '#4f7448', '#86a874'], ['#4a4030', '#8a7c5c', '#c4b48c', '#f0e6c4']),
        'cinder': (['berserker', 'rogue'], [('chest', 'chest_leather'), ('gloves', 'gloves_leather'), ('boots', 'boots_leather'), ('ring', 'ring_band')],
                   ['#1c1414', '#352626', '#57403a', '#82605a'], ['#6a1a08', '#b8401a', '#f0782a', '#ffc070']),
        'rime':   (['ranger', 'bard'], [('helm', 'helm_leather'), ('boots', 'boots_leather'), ('amulet', 'amulet_pendant'), ('trinket', 'trinket_token')],
                   ['#2a3a4c', '#5a7690', '#9cb8cc', '#e0f0f8'], ['#203860', '#3c68a0', '#6aa0d8', '#b8e0ff']),
        'dawn':   (['cleric', 'mage'], [('chest', 'chest_cloth'), ('boots', 'boots_cloth'), ('amulet', 'amulet_pendant'), ('ring', 'ring_ring')],
                   ['#5a4a3a', '#a08c70', '#d8c8a8', '#fff8e8'], ['#6a3020', '#b0603c', '#e8986a', '#ffd0b0']),
        'way':    (None, [('amulet', 'amulet_pendant'), ('ring', 'ring_ring'), ('ring', 'ring_band'), ('trinket', 'trinket_coin')],
                   ['#0e3a34', '#1f6a5c', '#3aa08a', '#8ae0c8'], ['#5a2c18', '#9a5a2c', '#d08a4a', '#f6c890']),
    }
    def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    def recolour(im, body, trim):
        """the piece's body in the set's colour and its trim (the warm, saturated gold) in its accent, by value"""
        B = [rgb(c) for c in body]; T = [rgb(c) for c in trim]; out = im.copy(); px = out.load()
        for y in range(out.height):
            for x in range(out.width):
                r, g, b, a = px[x, y]
                if not a: continue
                h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
                warm = s > .35 and (h < .17 or h > .95) and v > .25          # the gold trim, an ember gem, a warm rune
                ramp = T if warm else B
                k = 0 if v < .3 else 1 if v < .52 else 2 if v < .78 else 3   # the value band, kept: the light stays where it was
                c = ramp[k]; px[x, y] = (c[0], c[1], c[2], a)
        return out
    def copy(src, dst, body, trim):
        if src not in SPR: return False
        im, ax, ay = SPR[src]; SPR[dst] = (recolour(im, body, trim), ax, ay); return True
    def HSRC(c, b3):                                                                                # (iq-m5-345) a heavy calling's set helm from its redrawn great helm, not the pale plain one
        return 'hh_%s_great_epi%s' % (c, b3) if c in ('knight', 'paladin') else 'hh_%s_epi%s' % (c, b3)
    LAYERS = {'chest': lambda c: [('hb_%s_epi' % c, 'hb_%s_leg' % c)] + [('ha_%s_epi_%d' % (c, b), 'ha_%s_leg_%d' % (c, b)) for b in (2, 3)],
              'helm': lambda c: [(HSRC(c, ''), 'hh_%s_leg' % c), (HSRC(c, '_3'), 'hh_%s_leg_3' % c)],
              'gloves': lambda c: [('hgl_%s_epi_%d' % (c, b), 'hgl_%s_leg_%d' % (c, b)) for b in (1, 2, 3)],
              'boots': lambda c: [('hbt_%s_epi_%d' % (c, b), 'hbt_%s_leg_%d' % (c, b)) for b in (1, 2, 3)]}
    for sid, (cls, pieces, body, trim) in SETS.items():
        for p, (slot, ikey) in enumerate(pieces):
            if cls and slot in LAYERS:
                for c in cls:
                    for src, leg in LAYERS[slot](c):
                        name = 'st_%s_%s' % (sid, leg)
                        if not copy(src, name, body, trim): copy(leg, name, body, trim)
                        if src + '_bk' in SPR: copy(src + '_bk', name + '_bk', body, trim)
                        elif leg + '_bk' in SPR: copy(leg + '_bk', name + '_bk', body, trim)
            icon = 'ic_st_%s_%d' % (sid, p)
            for src in ('ic_%s_epi' % ikey, 'ic_%s_leg' % ikey, 'ic_%s_rar' % ikey):
                if copy(src, icon, body, trim): break
            # the icon laid on the floor (as tools/art/heroes82.py floor_of: turned and foreshortened to the ground)
            im = SPR[icon][0]; src = im.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a)
            W2, H2 = 22, 14; out = _I.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = out.load()
            for y in range(H2):
                for x in range(W2):
                    u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58
                    sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
                    if 0 <= sx < 16 and 0 <= sy < 16:
                        c = src[int(sx), int(sy)]
                        if c[3] > 0: o[x, y] = c
            b = out.getbbox()
            if b: out = out.crop(b)
            SPR['lf_' + icon[3:]] = (out, out.width//2, out.height - 2)
    # the gloves are the same from behind, as every glove layer is (src/view/backs.js 'same')
    if '_H82_META' in globals() and 'backs' in _H82_META:
        sm = _H82_META['backs']['same']
        if 'st_[a-z]+_hgl_' not in sm: _H82_META['backs']['same'] = sm.replace('^(hgl_|', '^(hgl_|st_[a-z]+_hgl_|', 1)

_S217()
