# Armour by type (iq-m5-242; the user, 11 Nov: "every piece of equipment should have its own visual design that appears on
# the hero, particularly armour"). Until now a chest piece was drawn only by the wearer's calling and its rarity, so two rare
# breastplates on a knight looked the same. Each armour piece now has a type (src/sim/armourtype.js: read from the piece
# itself by a hash of its name, power and affixes, the base word in its name narrowing it, never a die of the sim), and every
# type has its own silhouette and layers on the rigged figure (the 26x40 canvas, feet at (13, 34), the joints of
# tools/art/heroes82.py, so view/rig.js FAMILY.hero cuts them as before):
#   hb_<cls>_<type>_<rar>        the body by its chest piece's type, in the calling's own cut:
#       heavy (knight, paladin, the plate kind): mail (a hauberk and the surcoat over it), scale (overlapping scales to
#             mid-thigh), brig (a brigandine: riveted plates under velvet over mail), plate (a full harness: breastplate,
#             fauld, vambraces and cuisses)
#       light (ranger, rogue, bard, berserker, the leather kind): leather (a plain jerkin), studded (iron studs), padded (a
#             quilted jack), gambeson (a long quilted coat), hide (rough hide trimmed with fur); the berserker in his own
#             cut of each (bare-armed in leather, studded and hide, a kilt of strips under every one, the harness, the fur)
#       casters (mage, warlock, cleric, the cloth kind): robes, vest (vestments: a chasuble over the robe, its orphrey and
#             stole), mantled (a robe under a shoulder mantle with its hood lying)
#   hh_<cls>_<type>_<rar>[_3]    headgear by the helm's type: coif, kettle, nasal, sallet, great; hood, cap, pelt; hood,
#                                cowl, circlet, hat (each calling its own version: a bard's cap is a beret, a cleric's hat
#                                a mitre); band 3 adds a plume, wings, a crown or a halo
#   ha_<cls>_<rar>_<band>_p      the band's pieces without the chest cover (drawn by heroes82.py's ha(bare=True)), so the
#                                type stays seen under the pauldrons, couters and tassets
#   hgl_<type>_<rar>_<band>, hbt_<type>_<rar>_<band>   gloves and boots by their own piece's type
#   hb_<cls>_u_mantle_<rar>, hh_<cls>_u_crown_<rar>, hgl_u_gauntlets_<rar>, hbt_u_treads_<rar>   the named legendary armour
# Rarity keeps the material and colour ramps of heroes82.py; the power band keeps adding its pieces. Every layer but the
# gloves (a hand reads the same from behind, HERO_ART.backs 'same') is drawn again from behind as `<name>_bk`. Exec'd last by
# sprites.py, after gear182.py, so nothing before it moves in the atlas. Look only: no number of the game reads any of it.
def _A242():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']
    G = _H82_GEAR
    STEEL, TRIM, GEM, LINEN, IVORY, LEATH, DLEATH, FURR, FURD, TROUS, WOOLD, BLKROBE, HEMP, OUT, O = (G[k] for k in
        ('STEEL', 'TRIM', 'GEM', 'LINEN', 'IVORY', 'LEATH', 'DLEATH', 'FURR', 'FURD', 'TROUS', 'WOOLD', 'BLKROBE', 'HEMP', 'OUT', 'O'))
    FAR, NEAR, LEGF, LEGN, sleeve, legs, shoes, torso, skirt, belt, mail, plate, emblem, robe, RARS = (G[k] for k in
        ('FAR', 'NEAR', 'LEGF', 'LEGN', 'sleeve', 'legs', 'shoes', 'torso', 'skirt', 'belt', 'mail', 'plate', 'emblem', 'robe', 'RARS'))
    H = _H82_HELM; P5 = H['P5']
    HEAVY, LIGHT, CAST = ['knight', 'paladin'], ['ranger', 'rogue', 'bard', 'berserker'], ['mage', 'warlock', 'cleric']
    POOL = {'plate': ['mail', 'scale', 'brig', 'plate'], 'leather': ['leather', 'studded', 'padded', 'gambeson', 'hide'], 'cloth': ['robes', 'vest', 'mantled']}
    HELMS = {'plate': ['coif', 'kettle', 'nasal', 'sallet', 'great'], 'leather': ['hood', 'cap', 'pelt'], 'cloth': ['hood', 'cowl', 'circlet', 'hat']}
    KIND = {c: 'plate' for c in HEAVY}; KIND.update({c: 'leather' for c in LIGHT}); KIND.update({c: 'cloth' for c in CAST})
    HIDE = {'unc': ['#cdb08a', '#9e8060', '#705642', '#4a3830'], 'rar': ['#b8aa96', '#8a7c6c', '#5e544c', '#3c3634'], 'epi': ['#c4a488', '#947460', '#664c42', '#40302c'],
            'leg': ['#dcb880', '#ae8650', '#7a5a34', '#4e3a24'], 'anc': ['#8e7a74', '#645450', '#463a3a', '#2c2428']}
    BRIG = {'unc': '#7a3a2e', 'rar': '#2e4a7e', 'epi': '#5a2a6a', 'leg': '#8a2a3a', 'anc': '#2e2a3e'}
    CLOTH = {'unc': '#8a7a6a', 'rar': '#3a5cb8', 'epi': '#7a46b8', 'leg': '#d0782c', 'anc': '#b02a36'}
    ASH = ['#cfc8c0', '#948c86', '#625a58', '#3c3438']
    EMBER = ('#ffd070', '#ff8a3a', '#d8401e')
    COVER = _H82_META['cover']
    def kfkn(): return (0, 1) if bk() else (1, 0)                                                       # (from behind the far arm is the near one)
    def idx(R, c): return R.index(c) if c in R else 1
    # ------------------------------------------------------------------ textures, each a step along the ramp, never a new colour
    def scales(s, P, M, k=0):
        """overlapping scales: rows of two, each scale's crown lit and the shadow of the one above under it, staggered"""
        P = set(P); rws = {}
        for (x, y) in P: rws.setdefault(y, []).append(x)
        for (x, y) in P:
            xs = rws[y]; rel = (x - min(xs) + .5)/(max(xs) - min(xs) + 1); i = 1 if rel < .34 else 2 if rel < .72 else 3
            ph = (x + y//2) % 2
            if y % 2 == 0 and ph == 0: i -= 1
            elif y % 2 == 1 and ph == 1: i += 1
            if (x, y + 1) not in P: i = max(i, 3)
            s.p(x, y, M[max(0, min(4, i + k))])
        return P
    def quilt(s, P, R, k=0, vert=True, step=2, off=0):
        """quilting: the channels stitched every two pixels a step darker"""
        P = band(s, P, R, k)
        for (x, y) in P:
            if (vert and (x + off) % step == 0 and (x, y - 1) in P) or (not vert and (y + off) % step == 0 and (x - 1, y) in P):
                c = s.get(x, y); s.p(x, y, R[min(3, idx(R, c) + 1)])
        return P
    def rough(s, P, R):
        """a hide's grain: a pixel a step lighter or darker by its place"""
        for (x, y) in P:
            h = (x*7 + y*13 + x*y) % 6; c = s.get(x, y)
            if h == 0: s.p(x, y, R[max(0, idx(R, c) - 1)])
            elif h == 1: s.p(x, y, R[min(3, idx(R, c) + 1)])
    def rivets(s, P, c0, c1, step=2):
        for (x, y) in P:
            if y % 3 == 1 and x % step == (0 if bk() else 1) and (x, y + 1) in P and (x - 1, y) in P and (x + 1, y) in P: s.p(x, y, c0 if x < 13 else c1)
    def hem(s, P, c):
        P = set(P)
        for (x, y) in P:
            if (x, y + 1) not in P: s.p(x, y, c)
    def fur_edge(s, P, F, rowsel):
        for (x, y) in P:
            if rowsel(x, y): s.p(x, y, F[1] if (x + y) % 2 else F[0])
    # ------------------------------------------------------------------ heavy: the knight and the paladin
    def surcoat(s, C, A, T, pal, r, short=False):
        sc = polyp([(11, 14.2), (16, 14.2), (16.4, 21), (17, 29.6 if not short else 26.4), (13.6, 30.2 if not short else 27), (10.2, 29.6 if not short else 26.4), (10.6, 21)])
        band(s, sc, C, 0, (.34, .72)); P = set(sc)
        for (x, y) in P:
            if (x, y + 1) not in P: s.p(x, y, A[0] if pal else T[1])
            if pal and ((x - 1, y) not in P or (x + 1, y) not in P) and y > 21: s.p(x, y, A[1])
        for y in range(23, 30):
            if (13, y) in P: s.p(13, y, C[2])
        if bk():
            if pal: emblem(s, 'sun', A, 13, 16)
            else:
                for y in range(15, 21): s.p(13, y, C[2])
        else: emblem(s, 'sun' if pal else ('lion' if r != 'unc' else 'cross'), A if pal else ramp4('#f6e8b8'), 13, 16)
        return P
    # The heavy chests redrawn (iq-m5-345, the user, 30 Nov: "lets redraw so we dont get any of this type of block armour"):
    # the steel one step deeper so its lit planes read against a pale highlight, a seam wherever one piece lies over another
    # (the lower piece darkened where the upper meets it), pauldrons, a keeled breastplate, greaves and a leather belt, from
    # the callings' reference sheets (docs/art/south/south_12, south_13).
    def deep(M): return [M[1], M[2], M[3], M[4], hexmix(M[4], '#140e1c', .45)]
    def seams(s, parts):
        """one-sided seams: a pixel of a piece is darkened where a piece drawn after it borders it"""
        own = {}
        for i, P in enumerate(parts):
            for q in P: own[q] = i
        out = [(x, y) for (x, y), i in own.items() if any(own.get(n, -1) > i for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))]
        for (x, y) in out:
            c = s.get(x, y)
            if isinstance(c, str): s.p(x, y, hexmix(c, '#1c1428', .42))
    def pl(s, P, k=0): return band(s, P, PL[0], k)                                                     # a plate in the deeper steel's four planes
    PL = [None]
    def pauldron(s, side, M, k, PT):
        cx, cy = (18.2, 14.0) if side == 'near' else (8.9, 14.0); d = 1 if side == 'near' else -1
        PT.append(band(s, ell(cx + .3*d, cy + 1.9, 1.7, .9), M[:4], k + 1))                           # the lame under it
        PT.append(band(s, ell(cx, cy, 2.0, 1.55), M[:4], k))                                            # the cop
        if not bk(): s.p(int(cx - .8), int(cy - .6), M[0] if k == 0 else M[1])                          # its swell catching the light
    def heavy(s, cls, typ, r):
        pal = cls == 'paladin'; M0 = STEEL[r]; M = deep(M0); PL[0] = M[:4]; T = TRIM[r]; kf, kn = kfkn(); B = bk(); PT = []
        IV = [IVORY[1], IVORY[2], IVORY[3], hexmix(IVORY[3], '#1c1428', .45)]
        C = IV if pal else O('knight', r); A = O('paladin', r)
        L = LEATH['unc'] if r in ('unc', 'rar') else ramp4('#6a3a24')
        ARM = ramp4('#5e4a3e')                                                                           # the arming cloth showing between the plates
        PT.append(legs(s, ARM if typ == 'plate' else M[1:], 0))
        if typ != 'plate': mail(s, PT[-1], M, 0)
        if typ == 'plate':                                                                               # cuisses and greaves, a knee cop each
            for (Lg, k) in ((LEGF, 1), (LEGN, 0)):
                PT.append(pl(s, seg(Lg[1][0], Lg[1][1], Lg[1][2], Lg[1][3] - .4, 1.2), k))
                PT.append(pl(s, seg(Lg[0][0], Lg[0][1] + .4, Lg[0][2], Lg[0][3] - .3, 1.6), k))
                PT.append(band(s, ell(Lg[0][2], Lg[0][3] + .2, 1.35, 1.05), M[:4], k))
                if not B: s.p(int(Lg[0][2]) - 1, int(Lg[0][3]), M0[0])
        # the far arm
        if typ == 'plate': PT.append(pl(s, seg(*FAR[0], 1.3), kf)); PT.append(pl(s, seg(*FAR[1], 1.25), kf))
        else:
            PT.append(mail(s, sleeve(s, 'far', M[1:], 'wrist'), M, kf) or set(seg(*FAR[0], 1.35)) | set(seg(*FAR[1], 1.2)))
            if typ == 'scale': PT.append(scales(s, seg(*FAR[0], 1.3), M, kf))
        if typ == 'mail':                                                                                # the hauberk to mid-thigh, the surcoat over it
            P = torso(s, M[1:], 0); mail(s, P, M); PT.append(P); P = skirt(s, M[1:], 27.4, .6); mail(s, P, M); PT.append(P)
            P = surcoat(s, C, A, T, pal, r); PT.append(P)
            for (x, y) in P:                                                                             # the cloth's folds falling from the belt
                if y > 22 and x in (11, 15) and (x, y) in P: s.p(x, y, C[2])
            belt(s, L, 21, T)
        elif typ == 'scale':                                                                             # a coat of scales to the thigh, edged in leather
            P = skirt(s, M[1:], 27.8, .6); mail(s, P, M); PT.append(P)
            P = scales(s, polyp([(9.6, 12.6), (17.4, 12.6), (18, 14.4), (17.2, 18.6), (16.8, 21.5), (17.6, 26.6), (13.4, 27), (9.4, 26.6), (10.2, 21.5), (9.4, 18.6), (9, 14.4)]), M)
            PT.append(P); hem(s, P, L[2])
            for (x, y) in P:                                                                             # each row's lower lip in shade, so the rows read
                if y % 2 == 1 and (x, y + 1) in P and x % 2 == (y // 2) % 2: s.p(x, y, M[3])
            for y in range(23, 27): s.p(13, y, M[4]) if (13, y) in P else None                             # the split for riding
            if pal:                                                                                      # a paladin's narrow tabard down the front, his sun on it
                tb = polyp([(12, 13.6), (15, 13.6), (15.2, 28.4), (11.8, 28.4)]); band(s, tb, C, 0); hem(s, tb, A[0]); PT.append(set(tb))
                if not B: emblem(s, 'sun', A, 13, 17)
            belt(s, L, 21, T)
        elif typ == 'brig':                                                                              # riveted plates under velvet, over a mail skirt
            P = torso(s, M[1:], 0); mail(s, P, M); PT.append(P); P = skirt(s, M[1:], 27.4, .6); mail(s, P, M); PT.append(P)
            Bg = A if pal else ramp4(BRIG[r])
            bp = polyp([(9.8, 12.8), (17.2, 12.8), (17.8, 16.4), (17.2, 21.8), (17.4, 24), (9.6, 24), (9.8, 21.8), (9.2, 16.4)]); Pb = set(bp)
            band(s, bp, Bg, 0, (.32, .7)); hem(s, Pb, Bg[3]); PT.append(Pb)
            for (x, y) in Pb:                                                                            # the plates' rows under the cloth, a rivet at each
                if y in (16, 19) and (x, y - 1) in Pb: s.p(x, y, Bg[min(3, idx(Bg, s.get(x, y)) + 1)])
            rivets(s, Pb, T[0], T[1])
            for x in range(10, 18): s.p(x, 22, Bg[3] if x % 2 else Bg[2])                                  # the lappets below the waist
            if B:
                for y in range(14, 22): s.p(13, y, Bg[2])
            else:
                for y in range(14, 22): s.p(14, y, Bg[3]); s.p(13, y, Bg[1] if y < 17 else Bg[2])           # the two fronts meeting, buckled
                for y in (15, 18): s.p(14, y, T[1]); s.p(15, y, Bg[3])
                if pal: emblem(s, 'sun', ramp4('#f2d07a'), 11, 16)
            belt(s, L, 21, T)
        else:                                                                                            # a full harness: breastplate, fauld, the arming cloth below
            P = skirt(s, ARM, 26.6, .4, top=23); PT.append(P)
            bp = pl(s, polyp([(9.8, 12.8), (17.2, 12.8), (17.8, 15.4), (17, 20.8), (10, 20.8), (9.2, 15.4)]), 0)
            for i, y in enumerate((21, 22.6, 24.2)):                                                     # three lames of the fauld, each over the next
                fl = polyp([(9.8 - i*.2, y), (17.2 + i*.2, y), (17.4 + i*.3, y + 1.8), (9.6 - i*.3, y + 1.8)])
                PT.append(pl(s, fl, 0))
            PT.append(bp)                                                                                # the breastplate over the fauld
            if B:
                for y in range(14, 20): s.p(13, y, M[3]); s.p(12, y, M[0] if y < 17 else M[1])               # the backplate's spine groove
            else:
                for y in range(13, 20): s.p(13, y, M0[0] if y < 16 else M[0]); s.p(14, y, M[2])             # the keel: lit on the left, its shade on the right
                for (x, y) in ((11, 14), (12, 14), (11, 15)): s.p(x, y, M0[0])                             # the light on its swell
                for x in range(11, 17): s.p(x, 20, M[3])                                                   # the breastplate's lower edge turned under
            if r in ('epi', 'leg', 'anc'):
                for (x, y) in bp:
                    if (x, y - 1) not in bp or (x - 1, y) not in bp or (x + 1, y) not in bp: s.p(x, y, T[1])
            if pal:                                                                                      # a short tabard from the waist, his sun on the breast
                tb = polyp([(11.4, 22), (15.6, 22), (16, 28.6), (11, 28.6)]); band(s, tb, C, 0); hem(s, tb, A[0]); PT.append(set(tb))
                if not B: emblem(s, 'sun', ramp4('#f2c24a') if r in ('unc', 'leg', 'anc') else A, 12, 16)
            belt(s, L, 21, T)
        shoes(s, LEATH['unc'])
        if typ == 'plate': PT.append(pl(s, seg(*NEAR[0], 1.3), kn)); PT.append(pl(s, seg(*NEAR[1], 1.25), kn)); PT.append(band(s, ell(NEAR[0][2], NEAR[0][3], 1.35, 1.15), M[:4], kn))
        else:
            mail(s, sleeve(s, 'near', M[1:], 'wrist'), M, kn); PT.append(set(seg(*NEAR[0], 1.35)) | set(seg(*NEAR[1], 1.2)))
            if typ == 'scale': PT.append(scales(s, seg(*NEAR[0], 1.3), M, kn))
        if typ in ('plate', 'brig'): pauldron(s, 'far', M, kf, PT); pauldron(s, 'near', M, kn, PT)
        if typ == 'plate': PT.append(band(s, [(x, y) for y in (11, 12) for x in range(11, 17)], M[:4]))   # the gorget
        else:
            for x in range(11, 17): s.p(x, 12, M[2] if x > 13 else M[1])                                   # the mail's collar
        if B and typ != 'plate':
            for x in range(12, 16): s.p(x, 11, M[1] if x < 14 else M[2])
        seams(s, PT)
    # ------------------------------------------------------------------ light: the ranger, the rogue, the bard, the berserker
    def jerkin_of(cls, typ, r):
        if typ == 'hide': H_ = HIDE[r]; return [hexmix(H_[0], H_[1], .5), H_[1], H_[2], H_[3]]                # (iq-m5-345) a step deeper: the hide's grain reads, not a pale slab
        if typ in ('padded', 'gambeson'): return ramp4(hexmix(OUT[cls][r], '#e8dcc0', .26 if typ == 'gambeson' else .14))                     # (iq-m5-345) the calling's colour kept under the quilting

        if cls == 'bard': return O('bard', r)
        if cls == 'rogue' and r in ('unc', 'rar'): return DLEATH
        return LEATH[r]
    def light(s, cls, typ, r):
        C = O(cls, r); T = TRIM[r]; J = jerkin_of(cls, typ, r); kf, kn = kfkn(); B = bk(); Sm = STEEL['unc'] if r == 'unc' else STEEL[r]
        quilted = typ in ('padded', 'gambeson'); bare = cls == 'berserker' and typ in ('leather', 'studded', 'hide')
        if cls == 'ranger' and not B:                                                                    # the cloak behind
            band(s, polyp([(9.2, 12.4), (12, 12.4), (12.2, 20), (11.4, 30.4), (8.4, 30.8), (7, 27.4), (7.8, 16)]), C, 1, (.4, .8))
            for y in range(18, 30, 3): s.p(9, y, C[3])
        TR = {'ranger': TROUS, 'rogue': WOOLD, 'bard': ramp4(hexmix(OUT['bard'][r], '#2a2430', .45)), 'berserker': TROUS if r != 'anc' else DLEATH}[cls]
        legs(s, TR, 0)
        if cls == 'berserker':                                                                           # cross-gartered, a kilt of strips under everything
            for (x, y) in ((14, 29), (16, 30), (14, 31), (16, 32), (10, 30), (12, 31), (11, 29)): s.p(x, y, HEMP[2])
            L = LEATH['unc'] if r in ('unc', 'leg') else LEATH[r]; kl = skirt(s, L, 27.6, .9)
            for x in (11, 13, 15):
                for y in range(24, 28):
                    if (x, y) in kl: s.p(x, y, L[3])
        SH = {'ranger': LINEN[1:] + [LINEN[3]], 'rogue': WOOLD[1:] + [WOOLD[3]], 'bard': C, 'berserker': None}[cls]
        def arm(side):
            k = kf if side == 'far' else kn
            if bare:
                if r != 'unc':
                    for (x, y) in (((8, 17), (9, 17)) if side == 'far' else ((18, 17), (19, 17))): s.p(x, y, T[1] if x % 2 else T[0])   # arm rings
                return
            if quilted: quilt(s, sleeve(s, side, J, 'wrist', .35), J, k, vert=False, off=1)
            elif cls == 'berserker': sleeve(s, side, J, 'elbow')
            else: sleeve(s, side, SH, 'wrist')
            if typ == 'studded':
                for (x, y) in seg(*(FAR if side == 'far' else NEAR)[0], .5)[::2]: s.p(x, y, Sm[1])
        arm('far')
        # the garment
        if typ == 'gambeson':                                                                            # a long quilted coat, split at the front
            P = polyp([(9.6, 12.6), (17.4, 12.6), (18, 14.4), (17.2, 18.6), (16.8, 21.5), (17.8, 28.6), (13.4, 29), (9.2, 28.6), (10.2, 21.5), (9.4, 18.6), (9, 14.4)])
            quilt(s, P, J, 0, vert=False, off=1); hem(s, P, J[3])
            if not B:
                for y in range(13, 29): s.p(13, y, J[3]) if (13, y) in set(P) else None
                for y in range(14, 22, 2): s.p(14, y, T[1] if r != 'unc' else J[0])                       # its toggles
            else:
                for y in range(23, 29): s.p(13, y, J[3])
            band(s, polyp([(10.4, 10.6), (16.6, 10.6), (16.8, 12.8), (10.2, 12.8)]), J, 1)               # the standing collar
            for x in range(11, 17, 2): s.p(x, 11, J[2])
        elif typ == 'padded':                                                                            # a quilted jack to the hip
            P = polyp([(10, 13), (17, 13), (17.6, 16.4), (16.8, 21), (17.2, 25), (9.8, 25), (10.2, 21), (9.4, 16.4)])
            quilt(s, P, J, 0, vert=True); hem(s, P, J[3])
            if not B:
                for y in range(14, 25, 2): s.p(13, y, J[3]); s.p(14, y, T[1] if r != 'unc' else HEMP[1])    # laced up the front
        else:                                                                                            # a jerkin of leather, studded or of hide
            narrow = cls == 'berserker'
            P = polyp([(10.4, 13.4), (16.6, 13.4), (17.2, 17), (16.6, 21.6), (17, 26.2 if not narrow else 22.4), (13.4, 26.6 if not narrow else 22.6), (10, 26.2 if not narrow else 22.4), (10.4, 21.6), (9.8, 17)])
            if cls == 'bard' and typ == 'leather':                                                         # the bard's leather doublet, skirted
                P = polyp([(10, 13), (17, 13), (17.6, 16.4), (16.8, 21.4), (17.4, 26.2), (9.6, 26.2), (10.2, 21.4), (9.4, 16.4)])
            band(s, P, J); Ps = set(P); hem(s, Ps, J[3])
            if typ == 'studded':
                for (x, y) in Ps:
                    if x % 2 == (y//2) % 2 and y % 2 == 1 and (x, y + 1) in Ps and (x - 1, y) in Ps and (x + 1, y) in Ps: s.p(x, y, Sm[0] if x < 14 else Sm[1])
            if typ == 'hide':
                rough(s, Ps, J)
                fur_edge(s, Ps, FURR, lambda x, y: (x, y + 1) not in Ps or (x, y + 2) not in Ps)              # the fur left on at its hem
            if not B and typ != 'hide':
                for y in range(15, 22 if narrow else 26, 2): s.p(13, y, J[3]); s.p(14, y, HEMP[1] if y < 21 else J[2])
            elif not B:
                for y in range(15, 22, 3): s.p(13, y, HEMP[2]); s.p(14, y + 1, HEMP[1])                     # thonged shut
        # the calling's own
        if cls == 'berserker':
            if typ in ('leather', 'studded', 'hide'):
                if B: line(s, 10, 13, 16, 21, DLEATH[1]); line(s, 16, 13, 10, 21, DLEATH[2]); s.p(13, 17, T[0])
                else: line(s, 10, 13, 16, 21, DLEATH[1]); line(s, 11, 13, 17, 20, DLEATH[2]); s.p(13, 17, T[0]); s.p(14, 17, T[1])
            Sh = C
            band(s, [(x, y) for y in (21, 22) for x in range(10, 17)], Sh)
            if B: s.p(10, 23, Sh[1]); s.p(10, 24, Sh[2]); s.p(9, 25, Sh[2])
            else: s.p(16, 23, Sh[1]); s.p(16, 24, Sh[2]); s.p(17, 25, Sh[2])
        elif cls == 'rogue':
            if typ in ('leather', 'studded'):
                if B: line(s, 10, 14, 16, 20, DLEATH[3]); line(s, 16, 14, 10, 20, DLEATH[3]); s.p(13, 17, T[1])
                else:
                    for (x0, y0, x1, y1) in ((10, 15, 16, 18), (10, 18, 16, 21)): line(s, x0, y0, x1, y1, DLEATH[3])
                    for (x, y) in ((15, 17), (15, 20)): s.p(x, y, T[1])
            belt(s, DLEATH, 22, T)
            for (x, y) in ((10, 23), (10, 24), (10, 25), (11, 25)): s.p(x, y, Sm[3])                         # a knife's sheath at the hip
        elif cls == 'ranger':
            belt(s, DLEATH, 21, T)
            if not B: band(s, [(15, 22), (16, 22), (15, 23), (16, 23)], LEATH[r], 1); s.p(15, 22, T[1])       # a pouch
        else:
            belt(s, LEATH[r], 22, T)
            if not B and typ not in ('gambeson', 'padded'):
                for y in range(14, 22, 2): s.p(13, y, T[1])                                                   # buttons down the front
        shoes(s, {'berserker': FURD, 'rogue': DLEATH, 'bard': LEATH[r]}.get(cls, LEATH['unc']))
        arm('near')
        if cls == 'ranger' or cls == 'rogue':
            for (x, y) in seg(19.2, 19.2, 20.1, 20.1, .8): s.p(x, y, J[1] if not quilted else LEATH[r][1])  # the bracer on the bow or knife arm
        if cls == 'bard':
            blob(s, 18.2, 15.4, 1.6, 1.6, C, kn); blob(s, 9.4, 15.4, 1.4, 1.5, C, kf)                        # puffed shoulders, slashed
            LN = ramp4(hexmix(OUT['bard'][r], '#f4e8c8', .62)); s.p(18, 15, LN[0]); s.p(19, 16, LN[1]); s.p(9, 15, LN[1])
            cape = polyp([(8.6, 12.2), (12.6, 12.4), (11.8, 20.6), (8.2, 21.2), (7.4, 17)] if not B else
                         [(8.4, 12.2), (14.4, 12.4), (14.2, 21.4), (8.2, 21.8), (7.4, 17)]); band(s, cape, LN, 1); hem(s, cape, T[1])
        if cls == 'berserker':                                                                           # the fur over the shoulders
            fur = polyp([(9, 12.2), (17.8, 12.2), (18.6, 14.8), (16, 15.4), (13.4, 14.6), (10.6, 15.6), (8.4, 15)] if not B else
                        [(9, 12.2), (17.8, 12.2), (18.4, 14.8), (16.4, 16.2), (13.4, 17), (10.4, 16.4), (8.4, 15)])
            F = FURD if typ == 'hide' else FURR; band(s, fur, F)
            for (x, y) in fur:
                if (x + y*2) % 3 == 0: s.p(x, y, F[2] if y > 13 else F[0])
        if cls == 'ranger':
            if B:                                                                                          # the cloak over the back, the hood lying on it
                cl = polyp([(9.2, 12.4), (16.6, 12.4), (17.4, 16), (17.6, 24), (17, 30.2), (13, 30.8), (9.2, 30.6), (7.8, 26.4), (8, 16)])
                band(s, cl, C, 0, (.34, .76)); hem(s, cl, C[3])
                for (x0, y0) in ((10, 18), (12, 20), (15, 19)): line(s, x0, y0, x0 + (1 if x0 > 13 else -1 if x0 < 11 else 0), 30, C[2])
                hd = polyp([(10, 11.8), (16.2, 11.8), (16, 14), (13.2, 16.6), (10.4, 14.2)]); band(s, hd, C, 0); hem(s, hd, C[3])
            else:
                band(s, polyp([(9.4, 11.6), (14.8, 11.6), (15.4, 13.4), (12.6, 14.8), (9.2, 14.4)]), C); s.p(12, 13, C[3]); s.p(13, 13, C[2])
                if GEM[r]: lit(s, 15, 12, GEM[r][1])
                else: s.p(15, 12, T[1])
        elif cls == 'rogue':
            if B:
                band(s, polyp([(10.4, 11.6), (16.6, 11.4), (16.8, 13.2), (10.4, 13.4)]), C)
                for (x, y, c) in ((12, 14, 1), (13, 14, 2), (12, 15, 1), (12, 16, 2), (13, 15, 3), (11, 17, 2)): s.p(x, y, C[c])
            else:
                band(s, polyp([(10.4, 11.6), (16.6, 11.4), (17, 13.6), (13.6, 14.6), (10, 13.8)]), C); s.p(11, 14, C[2]); s.p(10, 15, C[2]); s.p(10, 16, C[3])
        elif cls == 'bard' and typ != 'gambeson':
            LN = ramp4(hexmix(OUT['bard'][r], '#f4e8c8', .62))
            for x in range(11, 17): s.p(x, 12, LN[0] if x < 14 else LN[1])
    # ------------------------------------------------------------------ casters: the mage, the warlock, the cleric
    def caster(s, cls, typ, r):
        C = O(cls, r); T = TRIM[r]; B = bk(); kf, kn = kfkn()
        AL = ramp4('#dccdaa')                                                                         # (iq-m5-345) the cleric's cream, shaded in tan, as the reference
        R = {'mage': C, 'warlock': BLKROBE, 'cleric': AL}[cls]                                            # the robe
        V = {'mage': ramp4(hexmix(OUT['mage'][r], '#1c1428', .3)), 'warlock': C, 'cleric': C}[cls]         # the over-garment
        L2 = ramp4(hexmix(OUT[cls][r], '#f0e0c0', .5))
        sleeve(s, 'far', R, 'bell')
        robe(s, R, 33.8, 1.4 if typ != 'vest' else 1.0)
        if typ == 'robes':
            if B:
                for y in range(21, 34): s.p(13, y, R[2]) if s.get(13, y) else None
            else:
                P = set(polyp([(12.4, 13), (14.6, 13), (15, 33.6), (12, 33.6)])); band(s, P, L2 if cls != 'warlock' else C, 0)
                for (x, y) in P:
                    if (x - 1, y) not in P or (x + 1, y) not in P: s.p(x, y, T[1] if r != 'unc' else L2[2])
            belt(s, HEMP if cls != 'warlock' else ramp4('#6e6a78'), 20, T if r != 'unc' else None, 10, 17)
            if not B: band(s, [(15, 21), (16, 21), (15, 22), (16, 22)], LEATH['unc'], 1)                      # a pouch
        elif typ == 'vest':                                                                              # a chasuble over the robe, its orphrey and the stole's ends
            if not B:
                for (x0, k) in ((11, 0), (15, 1)):
                    for y in range(26, 32): s.p(x0, y, L2[k + 1])
                    s.p(x0, 32, T[1])
            ch = polyp([(9.4, 12.6), (17.6, 12.6), (18.4, 16), (17.2, 28.4), (13.4, 29.6), (9.8, 28.4), (8.6, 16)]); Pc = set(ch)
            band(s, ch, V, 0, (.34, .74)); hem(s, Pc, T[1])
            for (x, y) in Pc:
                if ((x - 1, y) not in Pc or (x + 1, y) not in Pc) and y > 15: s.p(x, y, T[2])
            for y in range(13, 29): s.p(13, y, T[1] if y % 3 else T[0]) if (13, y) in Pc else None          # the orphrey down its middle
            if not B:
                for x in range(11, 16): s.p(x, 16, T[1]) if (x, 16) in Pc else None                          # its cross-band
                if cls == 'cleric': emblem(s, 'sun' if r in ('leg', 'anc') else 'cross', TRIM['leg'] if r != 'unc' else ramp4('#f6f0dc'), 13, 19)
                elif GEM[r]: lit(s, 13, 16, GEM[r][1])
                if cls == 'warlock': s.p(14, 21, '#e8e0c8'); s.p(14, 22, '#a89c88')                             # a skull clasp
        else:                                                                                            # a robe under a shoulder mantle, its hood lying
            if not B:
                P = set(polyp([(12.6, 13), (14.4, 13), (14.6, 33.6), (12.4, 33.6)])); band(s, P, L2, 0)
            belt(s, HEMP if cls != 'warlock' else ramp4('#6e6a78'), 21, T if r != 'unc' else None, 10, 17)
            Vm = ramp4(hexmix(V[1], '#1c1428', .25)) if cls != 'cleric' else C
            mp = polyp([(8.4, 11.6), (18, 11.6), (19.2, 15.4), (18.6, 19.4), (13.4, 20.6 + (1 if B else 0)), (8.2, 19.4), (7.4, 15.4)]); Pm = set(mp)
            band(s, mp, Vm); hem(s, Pm, T[1] if r != 'unc' else Vm[0])
            for (x, y) in Pm:
                if (x, y + 1) not in Pm and x % 2 == 0: s.p(x, y + 1, T[2] if r != 'unc' else Vm[2])          # its fringe
            for x0 in (10, 16): line(s, x0, 14, x0 + (-1 if x0 < 13 else 1), 19, Vm[2])                       # its folds over the arms
            if B:
                hd = polyp([(10, 12), (16.4, 12), (16, 15), (13.2, 18.4), (10.4, 15)]); band(s, hd, Vm, 0); hem(s, hd, L2[1]); s.p(13, 14, Vm[2])
            else:
                lit(s, 13, 12, (GEM[r] or ('#fff2b0', T[1]))[1]); s.p(12, 12, T[1]); s.p(14, 12, T[1])       # the clasp at the throat
        for x in range(9, 19):
            if s.get(x, 33): s.p(x, 33, T[2])
        if cls == 'warlock' and typ != 'mantled':
            if B: band(s, polyp([(9.4, 10.8), (17.6, 10.8), (17.8, 14.2), (13.4, 14.8), (9.2, 14.4)]), BLKROBE, 0)
            else:
                band(s, polyp([(9.4, 10.8), (11.2, 11.2), (11.6, 13.6), (9.2, 14.4)]), BLKROBE, 0); band(s, polyp([(15.6, 11.2), (17.6, 10.8), (17.8, 14.4), (15.6, 13.6)]), BLKROBE, 1)
        shoes(s, ramp4('#5a4a44'))
        sleeve(s, 'near', R, 'bell', cuff=T)
        if typ == 'mantled': blob(s, 18.4, 15.4, 1.5, 1.4, ramp4(hexmix(V[1], '#1c1428', .25)) if cls != 'cleric' else C, kn)   # the mantle over the near shoulder
    # ------------------------------------------------------------------ the named legendary armour: the Mantle of Ash
    def ash_mantle(s, cls, r):
        B = bk(); A = ASH if r == 'leg' else ramp4('#4a4048'); E = EMBER if r == 'leg' else ('#ffb0a0', '#ff4a3a', '#a01a2a')
        long = cls in CAST
        mp = polyp([(8, 11.4), (18.4, 11.4), (19.6, 15), (19.2, 22.6 if not long else 24), (13.4, 24 + (2 if B else 0)), (7.6, 22.6 if not long else 24), (6.8, 15)])
        if not B: mp = [(x, y) for (x, y) in mp if not (12 <= x <= 14 and y > 14)]                      # open down the front
        Pm = set(mp); band(s, mp, A)
        for (x, y) in Pm:
            h = (x*5 + y*3) % 7
            if (x, y + 1) not in Pm: lit(s, x, y, E[(x + y) % 3])                                        # its hem smouldering
            elif h == 0 and y > 15: s.p(x, y, A[3])                                                       # soot in its folds
        for (x0, y0) in ((10, 15), (16, 15), (9, 18), (17, 18)): line(s, x0, y0, x0 + (-1 if x0 < 13 else 1), y0 + 5, A[2])
        band(s, polyp([(9.6, 10.2), (17.4, 10.2), (17.6, 12.6), (9.4, 12.6)]), A, 1)                      # its high ashen collar
        if not B: lit(s, 13, 12, E[1]); s.p(12, 12, A[0]); s.p(14, 12, A[2])
    BASE_OF = {'plate': 'mail', 'leather': 'leather', 'cloth': 'robes'}
    def body(s, cls, typ, r):
        if cls in HEAVY: heavy(s, cls, typ, r)
        elif cls in LIGHT: light(s, cls, typ, r)
        else: caster(s, cls, typ, r)
    # ------------------------------------------------------------------ headgear by type
    def plume(s, P):
        for (x, y, c) in ((11, 3, 0), (10, 2, 0), (9, 2, 1), (8, 3, 1), (7, 4, 2), (12, 2, 1), (11, 1, 1), (10, 1, 2), (8, 2, 2), (7, 3, 3)): s.p(x, y, P[c])
    def coif(s, M, T):
        dome = [(x, y) for (x, y) in H['skull'](13, 6.6, 3.8, 3.4) if y <= 7]
        A = [(x, y) for y in range(8, 14) for x in range(9, 17) if bk() or (x <= 12 or y >= 11) and not (y < 11 and x >= 13)]
        A = [(x, y) for (x, y) in A if not (y >= 12 and x >= 15) or bk() and y < 13]
        mail(s, dome + A, M, 0)
        if not bk():
            for x in range(13, 17): s.p(x, 7, M[2])                                                       # the coif's edge over the brow
    def skullcap(s, L, T, iron=None):
        band(s, [(x, y) for (x, y) in H['skull'](13, 6.6, 3.7, 3.2) if y <= 6], L)
        for x in range(9, 18): s.p(x, 7, L[2] if x < 14 else L[3]) if x >= 10 else None                   # its rolled edge
        for y in range(3, 7): s.p(13, y, L[2])                                                             # the seam over the crown
        if iron:
            for x in range(10, 17): s.p(x, 6, iron[1] if x < 14 else iron[2])
            s.p(13, 3, iron[0]); s.p(13, 4, iron[1]); s.p(13, 5, iron[2])
    def helm(cls, typ, r, b3):
        M = deep(STEEL[r]); T = TRIM[r]; s = new(); C = O(cls, r); B = bk()
        if cls in HEAVY:
            pal = cls == 'paladin'; Mp = deep(STEEL["epi"]) if pal and r in ("leg", "anc") else M                   # the body's deeper steel (iq-m5-345)
            pl = ramp4(O(cls, r)[1]) if not pal else ['#ffffff', '#f4ecd0', '#cbb68c', '#94805a']
            if typ == 'coif': coif(s, Mp, T); cov = 'coif'
            elif typ == 'kettle': coif(s, Mp, T); H['kettle'](s, Mp, T); cov = 'coif'
            elif typ == 'nasal':
                H['nasal'](s, Mp, T); cov = 'cap'
                if b3: mail(s, [(x, y) for y in range(9, 13) for x in range(9, 12)] + [(x, 12) for x in range(9, 13)], Mp, 1); cov = 'coif'   # a mail neck guard
            elif typ == 'sallet': H['sallet'](s, Mp, T, pl if b3 else None); cov = 'full'
            else: H['greathelm'](s, Mp, T, '#1c1620' if r != 'anc' else '#6a1420', r in ('rar', 'epi', 'leg', 'anc')); cov = 'full'
            if b3 and typ not in ('sallet', 'nasal'): plume(s, pl)
            if pal and (b3 or r in ('leg', 'anc')): H['wings'](s, ['#ffffff', '#f4ecd0', '#cbb68c'] if b3 else ['#ffffff', '#e2e6ee', '#aab2c4'])
        elif cls in LIGHT:
            L = LEATH[r] if cls != 'rogue' or r not in ('unc', 'rar') else DLEATH
            if typ == 'hood':
                if cls == 'rogue': H['hood'](s, C, T, deep=b3); H['mask'](s, ramp4(hexmix(C[1], '#1c1820', .45))); cov = 'coif'
                elif cls == 'berserker': H['hood'](s, L, T, peak=False); cov = 'cap'
                else: H['hood'](s, C, T, peak=cls == 'ranger'); cov = 'cap'
                if b3 and cls == 'ranger':
                    for (x, y, c) in ((10, 4, 0), (9, 3, 0), (8, 2, 1), (7, 2, 1), (6, 3, 2)): s.p(x, y, ['#fff4dc', '#d8d0c0', '#9a8a7a'][c])   # a feather
                if b3 and cls == 'rogue' and not B:
                    for (x, y) in ((14, 8), (16, 8)): lit(s, x, y, '#c8d0e0')
                if b3 and cls == 'bard': plume(s, ramp4(hexmix(C[1], '#ffffff', .4)))
            elif typ == 'cap':
                if cls == 'bard': H['beret'](s, C, T, ['#ffffff', '#e8e0d0', '#b0a898'] if r == 'unc' else ramp4(hexmix(C[1], '#ffffff', .4)), b3); cov = 'cap'
                elif cls == 'berserker':
                    if b3: H['horned'](s, M, T)
                    else: skullcap(s, L, T, P5(M) if r != 'unc' else None)
                    cov = 'cap'
                else:
                    skullcap(s, L, T, P5(M) if b3 else None); cov = 'cap'
                    if cls == 'rogue': H['mask'](s, ramp4(hexmix(C[1], '#1c1820', .45)))
                    if cls == 'ranger' and b3:
                        for (x, y, c) in ((10, 4, 0), (9, 3, 0), (8, 3, 1), (7, 3, 2)): s.p(x, y, ['#fff4dc', '#d8d0c0', '#9a8a7a'][c])
            else:
                if cls == 'bard': H['beret'](s, FURR, T, None, b3); cov = 'cap'                              # a fur hat
                else: H['pelt'](s, FURD if cls != 'rogue' else ramp4('#4a4248') if r != 'leg' else FURR, b3); cov = 'cap'
        else:
            AL = ramp4('#dccdaa')                                                                         # (iq-m5-345) the cleric's cream, shaded in tan, as the reference
            if typ == 'hood':
                R = {'mage': C, 'warlock': BLKROBE, 'cleric': AL}[cls]; H['hood'](s, R, T, peak=cls != 'cleric', deep=b3 and cls == 'warlock'); cov = 'cap'
                if b3 and cls != 'warlock': H['circlet'](s, T, GEM[r]) if not B else None
            elif typ == 'cowl':
                R = {'mage': ramp4(hexmix(OUT['mage'][r], '#1c1428', .3)), 'warlock': BLKROBE, 'cleric': AL}[cls]
                H['cowl'](s, R, C, ['#f0e4c4', '#c2a882', '#8a7058'] if cls == 'warlock' and (b3 or r in ('leg', 'anc')) else None); cov = 'cap'
            elif typ == 'circlet':
                H['circlet'](s, T, GEM[r], crown=b3 and cls != 'cleric', halo=b3 and cls == 'cleric'); cov = 'open'
            else:
                if cls == 'cleric': H['mitre'](s, T)
                elif cls == 'mage': H['pointed'](s, C, T, b3, GEM[r] if b3 and GEM[r] else None)
                else: H['pointed'](s, BLKROBE, T, b3, ('#d8ffd0', '#4ac060') if b3 else None)
                cov = 'cap'
        if cov in ('cap', 'coif') and not B:                                                               # the eyes always show under a hood, a hat or an open helm
            for (x, y) in ((13, 8), (15, 8)): s.a[y][x] = None
        name = 'hh_%s_%s_%s%s' % (cls, typ, r, '_3' if b3 else ''); reg82(name, s)
        if not B: COVER[name] = cov
    def crown_of_ruin(cls, r):
        s = new(); M = STEEL['anc'] if r == 'anc' else ['#a8a4b0', '#6e6a78', '#4a4654', '#302c3a', '#1e1a26']; E = ('#ffb0a0', '#ff3a3a') if r == 'anc' else ('#ffd0a0', '#ff6a2a')
        cov = 'open'
        if cls in HEAVY: coif(s, deep(STEEL[r]), TRIM[r]); cov = 'coif'
        for x in range(10, 17): s.p(x, 6, M[1] if x < 14 else M[2])
        for x in range(10, 17): s.p(x, 7, M[3])
        for (x, h) in ((10, 2), (12, 3), (14, 1), (16, 2)):                                               # its broken tines, one snapped short
            for y in range(6 - h, 6): s.p(x, y, M[0] if y == 6 - h else M[1] if x < 14 else M[2])
        s.p(15, 5, M[3])
        if not bk(): lit(s, 12, 6, E[1]); lit(s, 12, 5, E[0]); lit(s, 15, 6, E[1])
        else: s.p(13, 6, M[0])
        if cov == 'coif' and not bk():
            for (x, y) in ((13, 8), (15, 8)): s.a[y][x] = None
        name = 'hh_%s_u_crown_%s' % (cls, r); reg82(name, s)
        if not bk(): COVER[name] = cov
    # ------------------------------------------------------------------ gloves and boots by their own type
    def gloves(typ, r, b):
        s = new(); M = deep(STEEL[r]); T = TRIM[r]; L = LEATH[r]; Cl = ramp4(CLOTH[r]); J = ramp4(hexmix(CLOTH[r], '#e8dcc0', .45))
        for side in ('far', 'near'):
            segs = FAR if side == 'far' else NEAR; hx, hy = (8.7, 22.6) if side == 'far' else (20.8, 21); k = 1 if side == 'far' else 0
            x1, y1 = segs[1][2], segs[1][3]; xm, ym = (segs[1][0] + x1)/2, (segs[1][1] + y1)/2; hand = ell(hx, hy, 1.3, 1.15); cuff = seg(xm, ym, x1, y1, 1.15)
            if typ == 'mail':
                if b >= 2: band(s, cuff, L, k)
                mail(s, hand + (cuff if b == 1 else []), M, k)
                if b == 3: plate(s, seg(xm, ym, xm + (x1 - xm)*.5, ym + (y1 - ym)*.5, 1.3), M, k)
            elif typ == 'scale':
                band(s, hand, L, k); scales(s, cuff if b == 1 else seg(xm - .4, ym - .4, x1, y1, 1.25), M, k)
                if b >= 2: scales(s, [(int(hx) + dx, int(hy) - 1) for dx in (-1, 0, 1)], M, k)
                if b == 3 and r != 'unc': s.p(int(xm), int(ym) - 1, T[1])
            elif typ == 'brig':
                band(s, hand + (cuff if b >= 2 else []), ramp4(BRIG[r]) if b >= 2 else L, k)
                s.p(int(hx), int(hy) - 1, M[1]); s.p(int(hx) + 1, int(hy) - 1, M[2])                        # plates riveted over the knuckles
                if b >= 2:
                    for (x, y) in cuff[::3]: s.p(x, y, T[1])
            elif typ == 'plate':
                if b == 3: plate(s, seg(xm, ym, x1, y1, 1.3), M, k); blob(s, xm, ym, 1.6, 1.1, P5(M), k)
                elif b == 2: plate(s, cuff, M, k)
                band(s, hand, P5(M), k); s.p(int(hx) + 1, int(hy), M[3])                                    # the gauntlet's finger lames
                if b == 3 and r != 'unc': s.p(int(xm), int(ym) - 1, T[1])
            elif typ in ('leather', 'studded'):
                band(s, hand, L, k)
                if b >= 2:
                    band(s, seg(xm - .2, ym - .2, x1, y1, 1.15), L if typ == 'leather' else DLEATH, k)
                    for (x, y) in seg(xm, ym, x1, y1, .4): s.p(x, y, HEMP[1] if typ == 'leather' else M[1])
                if typ == 'studded' or b == 3:
                    for (x, y) in (seg(xm, ym, x1, y1, 1.1) if b >= 2 else hand)[::3]: s.p(x, y, M[0] if typ == 'studded' else T[0])
            elif typ in ('padded', 'gambeson'):
                quilt(s, hand + (cuff if b >= 2 else []), J, k, vert=typ == 'padded')
                if typ == 'gambeson':
                    for (x, y) in seg(xm, ym, x1, y1, .4)[::2]: s.p(x, y, HEMP[2])                            # the strips wound round the wrist
            elif typ == 'hide':
                band(s, hand, HIDE[r], k)
                if b >= 2: fur = seg(xm, ym, x1 - (x1 - xm)*.3, y1 - (y1 - ym)*.3, 1.3 if b == 3 else 1.1); band(s, fur, FURR, k); fur_edge(s, fur, FURR, lambda x, y: (x + y) % 3 == 0)
            elif typ == 'robes':                                                                              # linen wraps
                band(s, hand, LINEN, k)
                for (x, y) in hand: s.p(x, y, LINEN[2]) if y % 2 == 0 else None
                if b >= 2: band(s, seg(xm, ym, x1, y1, .95), LINEN, k)
                if b == 3: s.p(int(x1), int(y1) - 1, T[1])
            else:                                                                                             # silk gloves, ringed on the mantled
                band(s, hand, Cl if b > 1 else ramp4('#e8e0cc'), k)
                if b == 3: band(s, seg(xm, ym, x1, y1, .95), Cl, k)
                if typ == 'mantled' or b == 3:
                    if GEM[r]: lit(s, int(hx), int(hy), GEM[r][1])
                    else: s.p(int(hx), int(hy), T[1])
        reg82('hgl_%s_%s_%d' % (typ, r, b), s)
    def gauntlets_of_ruin(r):
        s = new(); M = STEEL['anc'] if r == 'anc' else ['#a8a4b0', '#6e6a78', '#4a4654', '#302c3a', '#1e1a26']; E = '#ff3a3a' if r == 'anc' else '#ff7a2a'
        for side in ('far', 'near'):
            segs = FAR if side == 'far' else NEAR; hx, hy = (8.7, 22.6) if side == 'far' else (20.8, 21); k = 1 if side == 'far' else 0
            x1, y1 = segs[1][2], segs[1][3]; xm, ym = (segs[1][0] + x1)/2, (segs[1][1] + y1)/2
            plate(s, seg(xm - .5, ym - .5, x1, y1, 1.35), M, k); blob(s, xm - .3, ym - .3, 1.7, 1.2, P5(M), k)
            band(s, ell(hx, hy, 1.35, 1.2), P5(M), k)
            s.p(int(hx) + (1 if side == 'near' else -1), int(hy) - 2, M[0])                                  # a spike on the knuckles
            lit(s, int((xm + x1)/2), int((ym + y1)/2), E)                                                     # a rune burning in the cuff
        reg82('hgl_u_gauntlets_%s' % r, s)
    BOOT_TOP = {'mail': 28.8, 'scale': 28.6, 'brig': 29.4, 'plate': 28.6, 'leather': 30.4, 'studded': 29.6, 'padded': 31, 'gambeson': 30.2, 'hide': 29.2, 'robes': 33, 'vest': 33, 'mantled': 31.6}
    def boots(typ, r, b):
        s = new(); M = deep(STEEL[r]); T = TRIM[r]; L = LEATH[r]; Cl = ramp4(CLOTH[r]); B = bk()
        top = BOOT_TOP[typ] - (.8 if b == 3 and typ not in ('robes', 'vest') else 0)
        for (Lg, k, fx) in ((LEGF, 1, (9, 13)), (LEGN, 0, (14, 18))):
            ax, ay = Lg[1][2], Lg[1][3]; shaft = seg(ax, top, ax, ay, 1.2)
            foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0], fx[1])]
            if B: foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0] + 1, fx[1] - (1 if k else 0))]
            if typ == 'mail': mail(s, shaft, M, k); band(s, foot, L, k)
            elif typ == 'scale': band(s, foot, L, k); scales(s, shaft, M, k)
            elif typ == 'brig':
                band(s, shaft, L, k); band(s, foot, L, k)
                for y in range(int(top) + 1, int(ay), 2): s.p(int(ax), y, M[1]); s.p(int(ax) + 1, y, M[3])     # splints down the shin
            elif typ == 'plate':
                band(s, foot, L, k); band(s, seg(ax, top + .4, ax, ay - .2, 1.15), P5(M), k)
                if b >= 2:
                    if B: band(s, foot, P5(M), k)
                    else: band(s, [(x, 34) for x in range(fx[0], fx[1] + 1)] + [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)], P5(M), k); s.p(fx[1], 34, M[3])   # the sabaton, pointed
                blob(s, ax, top - .2, 1.4, 1.1, P5(M), k)
            elif typ in ('leather', 'studded'):
                band(s, shaft, L, k); band(s, foot, L, k)
                for x in range(int(ax - 1), int(ax + 2)): s.p(x, int(top), L[0] if b < 3 else L[1])          # the cuff turned down
                if typ == 'studded':
                    for y in range(int(top) + 1, int(ay), 2): s.p(int(ax), y, M[0])
            elif typ in ('padded', 'gambeson'):
                Jb = ramp4(hexmix(CLOTH[r], '#c8b898', .55)); quilt(s, shaft, Jb, k, vert=False); band(s, foot, L, k)
                if typ == 'gambeson':
                    for y in range(int(top), int(ay), 2): s.p(int(ax) - 1, y, HEMP[2]); s.p(int(ax) + 1, y + 1, HEMP[1])   # cross-gartered over the wraps
            elif typ == 'hide':
                band(s, shaft, HIDE[r], k); band(s, foot, HIDE[r], k); rough(s, set(shaft), HIDE[r])
                band(s, seg(ax, top - .4, ax, top + .6, 1.5), FURR, k)                                         # the fur at the top
            elif typ == 'robes':
                band(s, foot, ramp4('#6a5a52'), k)                                                             # soft slippers
            elif typ == 'vest':                                                                                # sandals: the soles, the straps over the foot
                band(s, [(x, 34) for x in range(fx[0] + (1 if B else 0), fx[1] - (1 if B and k else 0))], ramp4('#8a6a4a'), k)
                for x in range(fx[0] + 1, fx[1] - 1, 2): s.p(x, 33, LEATH['unc'][1])
                s.p(int(ax), 32, LEATH['unc'][2])
            else:
                band(s, seg(ax, top, ax, ay, 1.1), Cl, k); band(s, foot, ramp4('#6a5a52'), k)                  # soft shoes laced up the calf
                s.p(int(ax), int(top), T[1])
            if B: s.p(fx[0] + 1, 33, (s.get(fx[0] + 1, 33) or L[1]))
            if b == 3 and typ not in ('plate',):
                if typ in ('robes', 'vest', 'mantled'):
                    if not B: s.p(fx[1] - 1, 34, T[1]); s.p(fx[1] - 2, 33, T[0])                              # gilded toe caps
                else: s.p(int(ax), int(top) + 2, T[1]); s.p(int(ax) + 1, int(top) + 2, T[2])                  # a buckle
            if b >= 2 and typ == 'plate' and not B: s.p(int(ax), int(top), T[1]) if b == 3 else None
        reg82('hbt_%s_%s_%d' % (typ, r, b), s)
    def treads_of_the_long_road(r):
        s = new(); L = ['#d8b07a', '#a8804e', '#76583a', '#4c3a2a'] if r == 'leg' else ['#8a7068', '#62504c', '#443836', '#2a2224']; St = STEEL['rar']; B = bk()
        for (Lg, k, fx) in ((LEGF, 1, (9, 13)), (LEGN, 0, (14, 18))):
            ax, ay = Lg[1][2], Lg[1][3]; band(s, seg(ax, 27.6, ax, ay, 1.3), L, k)
            foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0], fx[1])]
            if B: foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0] + 1, fx[1] - (1 if k else 0))]
            band(s, foot, L, k)
            for y in range(28, 33, 2): s.p(int(ax) - 1, y, L[3]); s.p(int(ax), y + 1, L[3]); s.p(int(ax) + 1, y, L[2])   # wound with straps
            for x in range(int(ax - 1), int(ax + 2)): s.p(x, 27, L[0])                                         # the cuff turned down
            if not B:
                s.p(int(ax) + 1, 30, St[0]); s.p(int(ax) + 2, 29, St[1]); s.p(int(ax) + 2, 30, St[2])            # a small silver wing on the buckle
                s.p(fx[1] - 1, 34, hexmix(L[1], '#c8b8a0', .5))                                                  # the road's dust on the toe
        reg82('hbt_u_treads_%s' % r, s)
    # ------------------------------------------------------------------ every layer
    def draw_all():
        for cls in HEAVY + LIGHT + CAST:
            for typ in POOL[KIND[cls]]:
                for r in RARS:
                    s = new(); body(s, cls, typ, r); reg82('hb_%s_%s_%s' % (cls, typ, r), s)
            for r in ('leg', 'anc'):
                s = new(); body(s, cls, BASE_OF[KIND[cls]], r); ash_mantle(s, cls, r); reg82('hb_%s_u_mantle_%s' % (cls, r), s)
            for typ in HELMS[KIND[cls]]:
                for r in RARS:
                    helm(cls, typ, r, False); helm(cls, typ, r, True)
            for r in ('leg', 'anc'): crown_of_ruin(cls, r)
            if cls in ('knight', 'paladin', 'berserker', 'ranger', 'rogue'):                              # the band's pieces with the chest left bare
                for r in RARS:
                    for b in (2, 3): H['ha'](cls, r, b, True)
        for kd, pool in POOL.items():
            for typ in pool:
                for r in RARS:
                    for b in (1, 2, 3):
                        if not bk(): gloves(typ, r, b)
                        boots(typ, r, b)
        for r in ('leg', 'anc'):
            if not bk(): gauntlets_of_ruin(r)
            treads_of_the_long_road(r)
    draw_all()
    _BK[0] = True
    try: draw_all()
    finally: _BK[0] = False
    _H82_META['armour'] = {'pool': POOL, 'helms': HELMS}
    # (iq-m5-345) the plain look (a common piece, or none worn) drawn as the typed one it stood for, so it is no pale block:
    # the heavy callings' and the cleric's bodies as their base type, their helms as the typed helm with the same hair cover
    CV = _H82_META['cover']
    for cls in ('knight', 'paladin', 'cleric'):
        for r in RARS:
            for sfx in ('', '_bk'):
                if 'hb_%s_%s_%s%s' % (cls, BASE_OF[KIND[cls]], r, sfx) in SPR: SPR['hb_%s_%s%s' % (cls, r, sfx)] = SPR['hb_%s_%s_%s%s' % (cls, BASE_OF[KIND[cls]], r, sfx)]
            for b3 in ('', '_3'):
                cov = CV.get('hh_%s_%s%s' % (cls, r, b3))
                if not cov: continue
                t = {'cap': 'nasal', 'full': 'great', 'coif': 'coif'}.get(cov) if cls in HEAVY else {'open': 'circlet', 'cap': 'hood'}.get(cov)
                src = 'hh_%s_%s_%s%s' % (cls, t, r, '' if t == 'nasal' else b3)
                if not t or src not in SPR or CV.get(src) != cov: continue
                for sfx in ('', '_bk'):
                    if src + sfx in SPR: SPR['hh_%s_%s%s%s' % (cls, r, b3, sfx)] = SPR[src + sfx]
_A242()
