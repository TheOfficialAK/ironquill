# Raiders' kits (iq-m5-276, M6.1; the M6 design's choice 7A, signed off 13 Nov: "every calling raids in a kit of its own:
# hoods, blackened plate, masks and dark cloaks, drawn from the front and from behind. Rival raiders get the same"). Drawn
# on the heroes' 26x40 canvas with its feet at (13, 34) and the joints of tools/art/heroes82.py, so view/rig.js FAMILY.hero
# cuts them as every other layer. Three layers a raider wears over their own gear (view/gearart.js raidLayers):
#   hc_raid              a long dark cloak (behind the figure from the front, over the back from behind: the paths' cape
#                        rule of view/backs.js)
#   ha_raid_<cls>        over the body by the calling's kind: blackened plate (knight, paladin), a black harness over
#                        bare arms (berserker), a dark jerkin with a baldric (ranger, rogue, bard), a dark robe and
#                        mantle (mage, warlock, cleric)
#   hh_raid_<cls>        over the head: a blackened sallet with its visor down (knight, paladin), a black hood with the
#                        face wrapped (berserker, ranger, rogue, bard), a deep cowl and a mask (mage, warlock, cleric)
# Each again from behind as `<name>_bk` (no visor slit, no mask's front, the cloak's folds over the back). One sun from the
# upper left, hue-shifted ramps that never reach black (the darks cool, the lights a little warm), coloured outlines from
# S.img. Exec'd last by sprites.py, so nothing before it moves in the atlas. Look only.
def _R276():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']
    G = _H82_GEAR; sleeve, legs, torso, skirt, belt, plate = (G[k] for k in ('sleeve', 'legs', 'torso', 'skirt', 'belt', 'plate'))
    H = _H82_HELM; hood, mask, sallet = H['hood'], H['mask'], H['sallet']
    BSTEEL = ['#9a9eac', '#5c606e', '#3c3e4a', '#282a34', '#1c1c26']                 # blackened steel: a dull lit edge, cool darks
    CLOTH = ['#4a4656', '#33303e', '#24222e', '#1a1822']                             # the dark wool of the cloaks and hoods
    LEATH = ['#5e4c46', '#40342f', '#2c2426', '#1e181c']                             # dark-dyed leather
    STRAP = ['#6e5a48', '#4c3e32', '#342a24', '#221c1a']
    RIVET = '#b0b4be'
    HEAVY, HARNESS, LIGHT, CAST = ('knight', 'paladin'), ('berserker',), ('ranger', 'rogue', 'bard'), ('mage', 'warlock', 'cleric')
    # ---------------------------------------------------------------- the cloak
    def cloak():
        s = new()
        if bk():                                                                                     # over the whole back, gathered at the shoulders, to the calves
            P = polyp([(8.6, 12.0), (17.6, 12.0), (18.0, 16), (18.6, 25), (18.2, 31.8), (13, 32.6), (7.8, 32.2), (6.8, 25), (7.6, 15)]); Ps = set(P)
            band(s, P, CLOTH, 0, (.34, .78))
            for (x0, y0, x1) in ((10, 17, 9), (12, 19, 12), (15, 18, 16), (17, 20, 17)): line(s, x0, y0, x1, 31, CLOTH[2])
            for x in range(9, 18): s.p(x, 12, CLOTH[0] if x < 13 else CLOTH[1])
            for (x, y) in Ps:
                if (x, y + 1) not in Ps: s.p(x, y, CLOTH[3])
        else:                                                                                        # behind the figure: its edges either side and the hem below
            P = polyp([(9.0, 12.2), (17.4, 12.2), (17.4, 20), (16.6, 32.0), (11, 32.8), (6.0, 31.8), (6.2, 22), (7.8, 15)]); Ps = set(P)
            band(s, P, CLOTH, 1, (.36, .8))
            for (x0, y0) in ((8, 19), (10, 22), (7, 26), (15, 24)): line(s, x0, y0, x0 - 1, 31, CLOTH[3])
            for (x, y) in Ps:
                if (x, y + 1) not in Ps: s.p(x, y, CLOTH[3])
        reg82('hc_raid', s)
    # ---------------------------------------------------------------- over the body
    def body(cls):
        s = new()
        if cls in HEAVY:                                                                              # blackened plate: breastplate, fauld, pauldrons, couters
            P = torso(s, [BSTEEL[0], BSTEEL[1], BSTEEL[3], BSTEEL[4]], 0, .45, 23.6)
            for y in (21, 23): line(s, 10, y, 17, y, BSTEEL[3])                                       # the fauld's lames
            for (cx, k) in ((9.6, 1), (17.2, 0)): blob(s, cx, 14.4, 2.0, 1.6, BSTEEL[1:], k)          # pauldrons
            blob(s, 18.5, 18.3, 1.0, .9, BSTEEL[1:], 0); blob(s, 8.9, 18.5, 1.0, .9, BSTEEL[1:], 1)    # couters
            if not bk():
                for y in range(14, 21): s.p(13, y, BSTEEL[0] if y < 17 else BSTEEL[1])               # the breastplate's ridge
                for (x, y) in ((11, 15), (15, 15), (11, 19), (15, 19)): lit(s, x, y, RIVET)
            else:
                for y in range(14, 22): s.p(13, y, BSTEEL[3])                                         # the backplate's spine
            for x in range(10, 17): s.p(x, 22, LEATH[2])                                              # a black belt
        elif cls in HARNESS:                                                                          # a black harness over the bare chest
            for (x0, y0, x1, y1) in ((10.4, 13, 16.6, 22), (16.6, 13, 10.4, 22)): limb(s, x0, y0, x1, y1, .55, STRAP, 0)
            blob(s, 17.2, 14.4, 1.8, 1.4, BSTEEL[1:], 0); blob(s, 13.5, 17.5, .9, .9, BSTEEL[1:], 0)   # a blackened pauldron, the boss where the straps cross
            band(s, polyp([(10.2, 21.4), (16.8, 21.4), (17.4, 27.6), (13.4, 28), (9.6, 27.6)]), LEATH, 0, (.34, .7))   # the kilt of black strips
            for x in (11, 13, 15): line(s, x, 22, x, 27, LEATH[3])
            for x in range(10, 17): s.p(x, 21, STRAP[1])
            if not bk(): lit(s, 13, 17, RIVET)
        elif cls in LIGHT:                                                                            # a dark jerkin, a baldric across it
            torso(s, LEATH, 0, .45, 25.4); sleeve(s, 'near', LEATH, 'elbow', .25); sleeve(s, 'far', LEATH, 'elbow', .25, 1)
            if bk(): limb(s, 16.4, 13.2, 10.6, 22.4, .5, STRAP, 0)
            else:
                limb(s, 10.6, 13.2, 16.4, 22.4, .5, STRAP, 0)
                for (x, y) in ((12, 16), (14, 19)): lit(s, x, y, RIVET)
            for x in range(10, 17): s.p(x, 22, STRAP[2])
        else:                                                                                         # a dark robe to the shins and a mantle over the shoulders
            band(s, polyp([(10.0, 20.6), (16.8, 20.6), (18.0, 31.4), (13.4, 31.8), (8.6, 31.4)]), CLOTH, 0, (.34, .7))
            torso(s, CLOTH, 0, .5, 24); sleeve(s, 'near', CLOTH, 'bell', .3); sleeve(s, 'far', CLOTH, 'bell', .3, 1)
            band(s, polyp([(9.0, 12.4), (17.6, 12.4), (18.2, 15.6), (13.2, 17.4), (8.4, 15.6)]), CLOTH[1:] + [CLOTH[3]], 0)   # the mantle
            if not bk():
                for y in range(18, 31): s.p(13, y, CLOTH[3])                                          # the robe's front seam
        reg82('ha_raid_' + cls, s)
    # ---------------------------------------------------------------- over the head
    def head(cls):
        s = new()
        if cls in HEAVY:
            sallet(s, BSTEEL, [BSTEEL[1], BSTEEL[2], BSTEEL[3]])                                     # the visor down, its slit dark
            if not bk():
                for (x, y) in ((16, 10), (17, 10), (16, 11)): s.p(x, y, BSTEEL[3])                   # the bevor under the visor
        else:
            hood(s, CLOTH, None, peak=cls in LIGHT, deep=cls in CAST)
            mask(s, [hexmix(CLOTH[0], '#1c1820', .2), CLOTH[1], CLOTH[2], CLOTH[3]])
            if not bk():
                for (x, y) in ((13, 11), (14, 11), (15, 11), (16, 10), (13, 12), (14, 12)): s.p(x, y, CLOTH[2])   # the face wrapped below the eyes
                for (x, y) in ((13, 8), (15, 8)): s.a[y][x] = None                                     # the eyes show between hood and mask
        reg82('hh_raid_' + cls, s)
    cloak()
    for cls in HEAVY + HARNESS + LIGHT + CAST: body(cls); head(cls)
_BK[0] = False; _R276()
_BK[0] = True; _R276()
_BK[0] = False
