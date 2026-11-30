# The north's own armour (G19, the Armoury Plan's draft F: "lamellar, a felt coat, a sealskin parka, a feather mantle and
# a goggled cap"), drawn by hand in the kit of heroes82.py and armour242.py on the same 26x40 canvas (feet at (13, 34)),
# so view/rig.js cuts them as every other body, front and back (`_bk`), every rarity, in each calling's own cut:
#   hb_<cls>_lamellar_<rar>   the knight and the paladin: small steel lames laced in rows with coloured cord, to mid-thigh,
#                             a split skirt of lames, lamellar shoulder guards, the cord's knots at each row's ends
#   hb_<cls>_parka_<rar>      the ranger, the rogue, the bard, the berserker: sealskin, sleek and dappled, a deep fur ruff at
#                             the throat, cuffs and hem, bone toggles; the berserker's sleeveless over bare arms, the rogue's
#                             darker with its hood down the back
#   hb_<cls>_felt_<rar>       the same four: a long felt coat, cream with its borders in the rarity's colour, a stepped
#                             band down the opening and at the hem, a sash, small bells at the hem from rare up
#   hb_<cls>_feather_<rar>    the mage, the warlock, the cleric: a robe under a mantle of feathers laid in rows (owl for the
#                             mage, raven for the warlock, swan for the cleric), each feather its shaft and lit tip
#   hh_<cls>_goggled_<rar>[_3] the four leather callings: a fur-lined cap with ear flaps and brass goggles pushed up on the
#                             brow; band 3 the lenses of star-glass and a chough's feather (the berserker an iron band)
#   hgl_<type>_<rar>_<band>, hbt_<type>_<rar>_<band>   gloves and boots for the four body types (lamellar, parka, felt, feather)
# Run on its own over the kit (tools/art/northarmour19.py through the scratch driver); look only: nothing in the game reads it.
def _N19():
    K = _H82_KIT; seg, ell, polyp, band, blob, lit, line, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'blob', 'lit', 'line', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']; G = _H82_GEAR; H = _H82_HELM
    STEEL, TRIM, GEM, LEATH, DLEATH, FURR, FURD, TROUS, WOOLD, BLKROBE, HEMP, OUT, O, LINEN = (G[k] for k in
        ('STEEL', 'TRIM', 'GEM', 'LEATH', 'DLEATH', 'FURR', 'FURD', 'TROUS', 'WOOLD', 'BLKROBE', 'HEMP', 'OUT', 'O', 'LINEN'))
    FAR, NEAR, LEGF, LEGN, sleeve, legs, shoes, torso, skirt, belt, robe, emblem, RARS = (G[k] for k in
        ('FAR', 'NEAR', 'LEGF', 'LEGN', 'sleeve', 'legs', 'shoes', 'torso', 'skirt', 'belt', 'robe', 'emblem', 'RARS'))
    HEAVY, LIGHT, CAST = ['knight', 'paladin'], ['ranger', 'rogue', 'bard', 'berserker'], ['mage', 'warlock', 'cleric']
    CORD = {'unc': '#5a6a86', 'rar': '#2e4a8a', 'epi': '#6a2e86', 'leg': '#a8402a', 'anc': '#8a1e2e'}          # the lacing: slate-blue Fell cord, then the rarity's
    BORDER = {'unc': '#7a5a46', 'rar': '#2e56a8', 'epi': '#7a3aa8', 'leg': '#b8342a', 'anc': '#6a1428'}        # the felt's borders
    SEAL = {'unc': ['#8a8278', '#625c56', '#45403e', '#2e2a2c'], 'rar': ['#7e8690', '#58606c', '#3e4450', '#282c36'],
            'epi': ['#8a7e8e', '#625668', '#463c4c', '#2e2834'], 'leg': ['#9a8668', '#6e5c44', '#4e4030', '#322a22'],
            'anc': ['#5e5258', '#423a40', '#2e282e', '#1e1a20']}
    FELT = ['#f2ece0', '#d8ccb4', '#ac9c84', '#6e6258']
    FEATH = {'mage': ['#e8d2a8', '#b8925e', '#7e5c3a', '#4a3626'], 'warlock': ['#8a8aa6', '#56566e', '#34324a', '#1c1a2a'],
             'cleric': ['#ffffff', '#dce2ee', '#9aa4bc', '#5e6680']}
    BRASS = ['#f6e2a0', '#d0a84e', '#8e6a2e', '#5a4020']
    def kfkn(): return (0, 1) if bk() else (1, 0)
    def idx(R, c): return R.index(c) if c in R else 1
    def deep(M): return [M[1], M[2], M[3], M[4], hexmix(M[4], '#140e1c', .45)]
    def hem(s, P, c):
        for (x, y) in P:
            if (x, y + 1) not in P: s.p(x, y, c)
    def seams(s, parts):
        own = {}
        for i, P in enumerate(parts):
            for q in P: own[q] = i
        for (x, y), i in own.items():
            if any(own.get(n, -1) > i for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
                c = s.get(x, y)
                if isinstance(c, str): s.p(x, y, hexmix(c, '#1c1428', .42))
    def fur(s, P, F=FURR, k=0):
        """a fur trim: banded, then tufts a step lighter and darker so its edge reads soft"""
        P = band(s, P, F, k)
        for (x, y) in P:
            h = (x*5 + y*3) % 4
            if h == 0: s.p(x, y, F[max(0, idx(F, s.get(x, y)) - 1)])
            elif h == 2 and (x, y + 1) not in P: s.p(x, y, F[min(3, idx(F, s.get(x, y)) + 1)])
        return P
    def dapple(s, P, R):
        """a seal's coat: sleek, a lit sheen down the lit side, dark dapples here and there"""
        for (x, y) in P:
            h = (x*11 + y*7 + (x*y) % 5) % 13
            if h == 0: s.p(x, y, R[min(3, idx(R, s.get(x, y)) + 1)])
    # ------------------------------------------------------------------ lamellar: the knight and the paladin
    def lames(s, P, M, C, k=0):
        """lamellae in horizontal rows three pixels high: the top two in the steel's tone for where the row sits in the
        light (lit on the left of the mass, shaded on the right), the third the shadow under the next row's lip, so each
        row reads as a band; the small plates three wide, their seams a step darker in the middle line only and staggered
        row to row; the lacing a thin run of cord where a seam crosses the shadow line into the row below"""
        P = set(P); rws = {}
        for (x, y) in P: rws.setdefault(y, []).append(x)
        for (x, y) in P:
            xs = rws[y]; rel = (x - min(xs) + .5)/(max(xs) - min(xs) + 1); i = 0 if rel < .3 else 1 if rel < .7 else 2
            row, ry = y // 3, y % 3; seam = (x + (row % 2)*2) % 3 == 0
            if ry == 0 and i > 0: i -= 1                                                              # the row's top edge, a touch lit
            if ry == 2: i = min(4, i + 2)                                                              # the shadow under the next row
            elif ry == 1 and seam: i += 1                                                             # a seam between plates
            c = M[max(0, min(4, i + k))]
            if seam and ry == 2: c = C[2]                                                             # the cord running down between the rows
            s.p(x, y, c)
        return P
    def lamellar(s, cls, r):
        pal = cls == 'paladin'; M = deep(STEEL[r]); T = TRIM[r]; C = ramp4(CORD[r]); kf, kn = kfkn(); B = bk(); PT = []
        L = LEATH['unc'] if r in ('unc', 'rar') else ramp4('#6a3a24'); ARM = ramp4('#5e4a3e')
        PT.append(legs(s, ARM, 0))
        for (Lg, k) in ((LEGF, 1), (LEGN, 0)):                                                       # lamellar greaves below the skirt
            PT.append(lames(s, seg(Lg[1][0], Lg[1][1] + .8, Lg[1][2], Lg[1][3] - .6, 1.25), M, C, k))
        PT.append(lames(s, sleeve(s, 'far', ARM, 'wrist'), M, C, kf))
        sk = polyp([(9.8, 21.2), (17.2, 21.2), (17.8, 28.6), (13.4, 28.9), (9.2, 28.6)])                # the skirt of lames, split for riding
        PT.append(lames(s, sk, M, C)); Pk = set(sk)
        for y in range(23, 29):
            if (13, y) in Pk: s.p(13, y, M[4])
        hem(s, Pk, L[2])
        body = polyp([(9.6, 12.6), (17.4, 12.6), (18, 14.6), (17.2, 18.8), (16.8, 21.8), (10.2, 21.8), (9.8, 18.8), (9.2, 14.6)])
        PT.append(lames(s, body, M, C)); Pb = set(body)
        for (x, y) in Pb:                                                                            # the cord's knots at each row's ends
            if y % 3 == 2 and ((x - 1, y) not in Pb or (x + 1, y) not in Pb): s.p(x, y, C[0] if x < 13 else C[2])
        if pal:                                                                                      # a narrow tabard, his sun on it
            A = O('paladin', r); tb = polyp([(12, 13.2), (15, 13.2), (15.2, 28.6), (11.8, 28.6)]); band(s, tb, ['#fff8ea', '#ece0c2', '#c2ae88', '#8e7a5a']); hem(s, set(tb), A[0]); PT.append(set(tb))
            if not B: emblem(s, 'sun', A, 13, 16)
        elif not B:                                                                                  # a leather plastron laced over the breast
            pc = polyp([(11.4, 13.4), (15.6, 13.4), (15.8, 18.2), (13.5, 19.2), (11.2, 18.2)]); band(s, pc, L, 0); PT.append(set(pc))
            for y in (14, 16): s.p(12, y, C[0]); s.p(14, y, C[1])
            if GEM[r]: lit(s, 13, 17, GEM[r][1])
            else: s.p(13, 17, T[1])
        else:
            for y in range(13, 22): s.p(13, y, C[2] if y % 3 == 2 else M[3])                          # the back's lacing seam
        belt(s, L, 21, T)
        shoes(s, LEATH['unc'])
        PT.append(lames(s, sleeve(s, 'near', ARM, 'wrist'), M, C, kn))
        for side, (cx, cy), d in (('far', (8.8, 14.6), -1), ('near', (18.3, 14.6), 1)):                # shoulder guards: three rows of lames
            k = kf if side == 'far' else kn
            sg = polyp([(cx - 1.5, cy - 1.6), (cx + 1.5, cy - 1.6), (cx + 1.8 + .3*d, cy + 2.4), (cx - 1.8 + .3*d, cy + 2.4)])
            PT.append(lames(s, sg, M, C, k))
            for x in range(int(cx - 1), int(cx + 2)): s.p(x, int(cy - 2), T[2] if r != 'unc' else M[2])  # the edging along the top
        for x in range(11, 17): s.p(x, 12, C[1] if x < 14 else C[2])                                   # the collar's quilted edge
        if r in ('epi', 'leg', 'anc'):
            for (x, y) in Pk:
                if (x, y + 1) not in Pk: s.p(x, y, T[1])
        seams(s, PT)
    # ------------------------------------------------------------------ parka and felt: the four leather callings
    def arms_bare(s, side, cls, r, T):
        if r != 'unc':
            for (x, y) in (((8, 17), (9, 17)) if side == 'far' else ((18, 17), (19, 17))): s.p(x, y, T[1] if x % 2 else T[0])
    def under(s, cls, r):
        C = O(cls, r); TR = {'ranger': TROUS, 'rogue': WOOLD, 'bard': ramp4(hexmix(OUT['bard'][r], '#2a2430', .45)), 'berserker': TROUS if r != 'anc' else DLEATH}[cls]
        legs(s, TR, 0)
        if cls == 'berserker':
            for (x, y) in ((14, 29), (16, 30), (14, 31), (16, 32), (10, 30), (12, 31), (11, 29)): s.p(x, y, HEMP[2])
        return C
    def parka(s, cls, r):
        """sealskin, each calling's own cut: the ranger's short for running with a quiver strap across it, the rogue's dark
        and slim with its hood down the back and a strap of knives, the bard's long-skirted under an embroidered yoke with
        bright toggles, the berserker's a sleeveless vest over bare arms, a cord belt and a pelt over one shoulder"""
        R = SEAL[r] if cls != 'rogue' else [hexmix(c, '#141018', .34) for c in SEAL[r]]; T = TRIM[r]; F = FURR if cls not in ('rogue', 'berserker') else FURD
        kf, kn = kfkn(); B = bk(); PT = []; C = under(s, cls, r); bare = cls == 'berserker'
        if cls == 'ranger' and not B:                                                                # the cloak behind
            band(s, polyp([(9.2, 12.4), (12, 12.4), (12.2, 20), (11.4, 29), (8.4, 29.4), (7, 26.4), (7.8, 16)]), C, 1, (.4, .8))
        def arm(side):
            k = kf if side == 'far' else kn
            if bare: arms_bare(s, side, cls, r, T); return
            P = sleeve(s, side, R, 'wrist', .45 if cls != 'rogue' else .3, 0); dapple(s, P, R); PT.append(P)
            segs = FAR if side == 'far' else NEAR; x1, y1 = segs[1][2], segs[1][3]; xm, ym = (segs[1][0] + x1)/2, (segs[1][1] + y1)/2
            if cls == 'bard': band(s, seg(xm + (x1 - xm)*.45, ym + (y1 - ym)*.45, x1, y1, 1.2), C, k); PT.append(set(seg(xm, ym, x1, y1, 1.2)))   # his coloured cuff
            else: PT.append(fur(s, seg(xm + (x1 - xm)*.4, ym + (y1 - ym)*.4, x1, y1, 1.3 if cls != 'rogue' else 1.05), F, k))
        arm('far')
        if cls == 'berserker': O_ = [(10.4, 13.2), (16.6, 13.2), (16.9, 18.4), (16.6, 22), (17.2, 25.6), (13.4, 26), (9.8, 25.6), (10.4, 22), (10.1, 18.4)]
        elif cls == 'rogue': O_ = [(9.9, 12.8), (17.1, 12.8), (17.6, 14.8), (16.9, 19), (16.6, 22), (17.2, 27.4), (13.4, 27.8), (9.8, 27.4), (10.4, 22), (10.1, 19), (9.5, 14.8)]
        elif cls == 'ranger': O_ = [(9.4, 12.8), (17.6, 12.8), (18.2, 14.8), (17.4, 19), (17.2, 22), (17.8, 25.8), (13.4, 26.2), (9.2, 25.8), (9.8, 22), (9.6, 19), (9, 14.8)]
        else: O_ = [(9.4, 12.8), (17.6, 12.8), (18.2, 14.8), (17.4, 19), (17, 22), (18.8, 31.4), (13.4, 31.8), (8.2, 31.4), (9.8, 22), (9.6, 19), (9, 14.8)]
        P = polyp(O_)
        if bare and not B: P = [(x, y) for (x, y) in P if not (y < 21 and abs(x + .5 - 13.6) < (21 - y)*.5)]      # open in a V down the bare chest
        band(s, P, R, 0, (.34, .74)); Ps = set(P); dapple(s, Ps, R); PT.append(Ps)
        ln = max(y for (_, y) in Ps)
        for (x, y) in Ps:                                                                            # its sheen down the lit side
            if y > 13 and (x - 1, y) in Ps and (x - 2, y) not in Ps and y % 4 != 0: s.p(x, y, R[0])
        if cls == 'bard':                                                                            # an embroidered border at the long hem
            hm = [(x, y) for (x, y) in Ps if (x, y + 1) not in Ps or (x, y + 2) not in Ps]
            for (x, y) in hm: s.p(x, y, C[0] if (x + y) % 3 == 0 else T[1] if (x + y) % 3 == 1 else C[1])
        else: PT.append(fur(s, [(x, y) for (x, y) in Ps if (x, y + 2) not in Ps], F))                # the fur at its hem
        if not B:
            if cls == 'rogue':                                                                       # wrapped shut on the diagonal, no toggles to catch
                line(s, 11, 14, 15, 21, R[3]); line(s, 12, 14, 16, 21, R[2])
            else:
                for y in range(14, ln - 1): s.p(13, y, R[3]) if (13, y) in Ps else None             # the opening
                tg = BRASS if cls == 'bard' else ['#f2ead6', '#d8ccb0', '#b8a88a', '#8a7a62']
                for y in ((15, 18, 21, 24, 27) if cls == 'bard' else (15, 18, 21) if cls != 'berserker' else (16, 19)): s.p(14, y, tg[0]); s.p(14, y + 1, tg[2])   # toggles
        else:
            for y in range(23, ln): s.p(13, y, R[2]) if (13, y) in Ps else None                      # the back's seam
        if cls == 'bard':                                                                            # the embroidered yoke across the chest and back
            yk = [(x, y) for (x, y) in Ps if 13 <= y <= 16]
            for (x, y) in yk: s.p(x, y, C[1] if (x + y) % 2 else C[0] if y < 15 else C[2])
            for (x, y) in yk:
                if y == 16 or (x + 2*y) % 5 == 0: s.p(x, y, T[1] if r != 'unc' else '#e8d8b0')
            if not B: s.p(14, 15, BRASS[0]); s.p(14, 16, BRASS[2])
        if cls == 'rogue': belt(s, DLEATH, 22, T); [s.p(x, y, STEEL['unc'][3]) for (x, y) in ((10, 23), (10, 24), (10, 25))]
        elif cls == 'ranger': belt(s, DLEATH, 21, T)
        elif cls == 'bard': belt(s, LEATH[r], 22, T)
        else:                                                                                        # a cord belt, knotted, its ends hanging
            for x in range(10, 18): s.p(x, 22, HEMP[1] if x % 2 else HEMP[2])
            if not B: s.p(15, 23, HEMP[1]); s.p(15, 24, HEMP[2]); s.p(16, 24, HEMP[2]); s.p(16, 25, HEMP[3])
        shoes(s, {'berserker': FURD, 'rogue': DLEATH, 'bard': LEATH[r]}.get(cls, LEATH['unc']))
        arm('near')
        if cls == 'ranger':                                                                          # the quiver's strap across the chest, from the near shoulder
            st = seg(17.2, 13.2, 10.2, 21.6, .55) if not B else seg(10, 13.2, 17, 21.6, .55)
            band(s, st, DLEATH, 0); PT.append(set(st))
            if not B: s.p(14, 17, T[1]); s.p(15, 17, T[2])                                          # its buckle
        if cls == 'rogue':                                                                           # a strap of knives over the far shoulder
            st = seg(10.2, 13.2, 16.8, 21.2, .55) if not B else seg(16.8, 13.2, 10.2, 21.2, .55); band(s, st, DLEATH, 1); PT.append(set(st))
            if not B:
                for (x, y) in ((12, 15), (14, 17), (15, 19)): s.p(x, y, STEEL[r][0]); s.p(x - 1, y - 1, STEEL[r][2])      # three hilts in their sheaths
            hd = polyp([(10, 11.6), (16.6, 11.6), (16.6, 14.6), (13.4, 18.4), (10.2, 14.6)]) if B else polyp([(9.6, 11.4), (11.4, 11.4), (11.2, 13.6), (9.2, 13.8)])
            band(s, hd, R, 0); hem(s, set(hd), R[3]); PT.append(set(hd))                             # the hood down the back, its edge showing at the shoulder
            if B: s.p(13, 14, R[3]); s.p(13, 15, R[3])
        if bare:                                                                                     # the pelt over the near shoulder, its paws hanging
            pe = polyp([(14.6, 11.4), (18.8, 11.8), (19.4, 13.2), (17.4, 14.2), (15.2, 13.6)] if not B else [(8, 11.8), (12.4, 11.4), (12.8, 13.6), (10.4, 15.4), (8.4, 14.2)])
            PT.append(fur(s, pe, FURD))
            if B: s.p(10, 16, FURD[2]); s.p(10, 17, FURD[3]); s.p(10, 18, '#e8e0cc')                    # a paw hanging down the back, its claw
            else: s.p(15, 14, FURD[2]); s.p(15, 15, '#e8e0cc')                                          # a claw at the breast
            for (x, y) in Ps:                                                                        # the vest's raw edge at the arm-holes
                if (x - 1, y) not in Ps or (x + 1, y) not in Ps:
                    if y < 19: s.p(x, y, F[2])
        ruff = polyp([(9.4, 11.8), (17.6, 11.8), (18.2, 13), (16.6, 14), (13.4, 13.6), (10.4, 14), (8.8, 13)] if not B else
                     [(9.4, 11.8), (17.6, 11.8), (18.2, 13.4), (13.4, 14.4), (8.8, 13.4)])
        if cls == 'rogue': ruff = [(x, y) for (x, y) in ruff if y <= 12]                              # a thin dark edge only
        if cls == 'berserker': ruff = []                                                            # no ruff: the pelt is his fur
        PT.append(fur(s, ruff, F))
        if not B and GEM[r] and cls != 'rogue': lit(s, 13, 14, GEM[r][1])
        seams(s, PT)
    def stepband(s, pts, Bd, cream):
        """the felt's border: a band in the rarity's colour with a stepped pattern of cream every other pixel"""
        for (x, y) in pts: s.p(x, y, Bd[1] if (x + y) % 4 else Bd[0])
        for (x, y) in pts[1::4]: s.p(x, y, cream)
    def felt(s, cls, r):
        Bd = ramp4(BORDER[r]); T = TRIM[r]; kf, kn = kfkn(); B = bk(); PT = []; C = under(s, cls, r)
        Fl = FELT if cls != 'rogue' else [hexmix(c, '#3a3440', .38) for c in FELT]; bare = cls == 'berserker'
        if cls == 'ranger' and not B:
            band(s, polyp([(9.2, 12.4), (12, 12.4), (12.2, 20), (11.4, 30.4), (8.4, 30.8), (7, 27.4), (7.8, 16)]), C, 1, (.4, .8))
        def arm(side):
            k = kf if side == 'far' else kn
            if bare: arms_bare(s, side, cls, r, T); return
            P = sleeve(s, side, Fl, 'wrist', .4, 0); PT.append(P)
            segs = FAR if side == 'far' else NEAR; x1, y1 = segs[1][2], segs[1][3]; xm, ym = (segs[1][0] + x1)/2, (segs[1][1] + y1)/2
            cf = seg(xm + (x1 - xm)*.5, ym + (y1 - ym)*.5, x1, y1, 1.1); band(s, cf, Bd, k); PT.append(set(cf))   # the bordered cuff
        arm('far')
        ln = 30.6 if cls != 'berserker' else 26.8
        P = polyp([(9.6, 12.8), (17.4, 12.8), (18, 14.6), (17.2, 19), (16.8, 21.8), (18.4, ln), (13.4, ln + .4), (8.6, ln), (10, 21.8), (9.6, 19), (9, 14.6)])
        band(s, P, Fl, 0, (.34, .74)); Ps = set(P); PT.append(Ps)
        for (x, y) in Ps:                                                                            # the felt's soft nap
            if (x*3 + y*5) % 9 == 0: s.p(x, y, Fl[min(3, idx(Fl, s.get(x, y)) + 1)])
        hm = sorted([(x, y) for (x, y) in Ps if (x, y + 1) not in Ps or (x, y + 2) not in Ps]); stepband(s, hm, Bd, Fl[0])
        if not B:                                                                                    # the border down the opening, crossed over to the near side
            op = [(x, y) for y in range(13, int(ln)) for x in (13, 14) if (x, y) in Ps]; stepband(s, op, Bd, Fl[0])
            for y in range(13, int(ln)): s.p(12, y, Fl[2]) if (12, y) in Ps else None
            if r != 'unc':                                                                           # small bells at the hem's corners
                for (x, y) in ((10, int(ln) - 1), (17, int(ln) - 1)): lit(s, x, y + 1, BRASS[1]); s.p(x, y + 2, BRASS[2])
        else:
            for y in range(14, int(ln) - 2): s.p(13, y, Fl[2])
            bk_mot = [(x, 17) for x in range(11, 16)] + [(13, 16), (13, 18)]; stepband(s, bk_mot, Bd, Fl[0])   # a stepped cross between the shoulders
        sash = [(x, y) for y in (21, 22) for x in range(10, 18) if (x, y) in Ps]; band(s, sash, C if cls != 'bard' else Bd, 1); PT.append(set(sash))
        if not B: s.p(16, 23, (C if cls != 'bard' else Bd)[1]); s.p(16, 24, (C if cls != 'bard' else Bd)[2])   # its end hanging
        shoes(s, {'berserker': FURD, 'rogue': DLEATH, 'bard': LEATH[r]}.get(cls, LEATH['unc']))
        arm('near')
        col = polyp([(10, 11), (17, 11), (17.4, 13.2), (13.4, 14), (9.6, 13.2)]); band(s, col, Bd, 0); PT.append(set(col))   # the standing collar
        if bare:                                                                                     # the berserker's felt cut short and sleeveless, his fur over it
            fr = polyp([(9, 12.2), (17.8, 12.2), (18.6, 14.8), (16, 15.4), (13.4, 14.6), (10.6, 15.6), (8.4, 15)]); PT.append(fur(s, fr, FURR))
        seams(s, PT)
    # ------------------------------------------------------------------ the feather mantle: the casters
    def raven(s, P, F):
        """the raven's feathers shingled like scales: five wide, rows three apart and staggered by half a feather, the
        lower rows drawn first so each row's pointed tips lie over the row below; each feather lit along its upper left
        in a blue-black sheen, dark along its under-edge, its point a single pixel; the hem's lowest row ragged and longer"""
        P = set(P); ys = [y for (_, y) in P]; y0, y1 = min(ys), max(ys); xs = [x for (x, _) in P]; x0, x1 = min(xs), max(xs)
        SH, DK = '#7484ae', '#0c0a14'; out = set(P)
        SHAPE = [(-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (-2, 1), (-1, 1), (0, 1), (1, 1), (2, 1), (-1, 2), (0, 2), (1, 2), (0, 3)]
        nrows = (y1 - y0)//3 + 1
        for row in range(nrows - 1, -1, -1):
            top = y0 + row*3; off = 2 if row % 2 else 0; last = row == nrows - 1
            for cx in range(x0 - 2 + off, x1 + 3, 4):
                ext = (1 + (cx*5 + row*3) % 3) if last else 0                                        # ragged longer feathers at the hem
                cells = SHAPE + [(0, 3 + e) for e in range(1, ext + 1)] + ([(1, 3)] if ext > 1 else [])
                for (dx, dy) in cells:
                    x, y = cx + dx, top + dy
                    if (x, y) not in P and not (last and dy >= 2 and x0 <= x <= x1): continue
                    rel = (x - x0 + .5)/(x1 - x0 + 1)
                    c = F[1] if rel < .45 else F[2]
                    if (dy == 0 and dx <= 0) or (dy == 1 and dx == -2): c = SH if rel < .75 else F[1]   # the sheen along its upper left
                    elif (dy == 1 and dx == 2) or (dy == 2 and dx == 1) or (dy >= 3): c = DK if dy < 4 else F[3]      # its dark under-edge and point
                    s.p(x, y, c); out.add((x, y))
        return out
    def feathers(s, P, F):
        """feathers laid like shingles: rows three pixels apart, drawn lowest first so each row's tips lie over the next; a
        feather is three wide, its shaft down the middle a step darker, its rounded tip lit on the left, a dark notch between"""
        P = set(P); ys = [y for (_, y) in P]; y0, y1 = min(ys), max(ys); xs = [x for (x, _) in P]
        rws = {}
        for (x, y) in P: rws.setdefault(y, []).append(x)
        for row in range((y1 - y0)//3, -1, -1):
            top = y0 + row*3; sh = 1 if row % 2 else 0
            for cx in range(min(xs) - 2 + sh, max(xs) + 3, 3):
                for (dx, dy, t) in ((-1, 0, 1), (0, 0, 1), (1, 0, 2), (-1, 1, 1), (0, 1, 2), (1, 1, 2), (-1, 2, 1), (0, 2, 2), (1, 2, 3), (0, 3, 0)):
                    x, y = cx + dx, top + dy
                    if (x, y) not in P: continue
                    lo, hi = min(rws[y]), max(rws[y]); rel = (x - lo + .5)/(hi - lo + 1)
                    i = t + (0 if rel < .4 else 1 if rel < .75 else 2) - 1
                    if dx == 0 and dy in (1, 2): i += 1                                                  # the shaft
                    if dy == 3 or (dy == 2 and dx == -1): i -= 1                                          # the tip catching the light
                    s.p(x, y, F[max(0, min(3, i))])
        return P
    def feather_mantle(s, cls, r):
        C = O(cls, r); T = TRIM[r]; B = bk(); kf, kn = kfkn(); PT = []; F = FEATH[cls]
        AL = ramp4('#dccdaa'); R = {'mage': C, 'warlock': BLKROBE, 'cleric': AL}[cls]
        L2 = ramp4(hexmix(OUT[cls][r], '#f0e0c0', .5))
        PT.append(sleeve(s, 'far', R, 'bell'))
        robe(s, R, 33.8, 1.4)
        if not B:
            P = set(polyp([(12.4, 15), (14.6, 15), (15, 33.6), (12, 33.6)])); band(s, P, L2 if cls != 'warlock' else C, 0)
            for (x, y) in P:
                if (x - 1, y) not in P or (x + 1, y) not in P: s.p(x, y, T[1] if r != 'unc' else L2[2])
        else:
            for y in range(24, 34): s.p(13, y, R[2]) if s.get(13, y) else None
        belt(s, HEMP if cls != 'warlock' else ramp4('#6e6a78'), 22, T if r != 'unc' else None, 10, 17)
        for x in range(9, 19):
            if s.get(x, 33): s.p(x, 33, T[2])
        shoes(s, ramp4('#5a4a44'))
        PT.append(sleeve(s, 'near', R, 'bell', cuff=T))
        if B: mp = polyp([(8.6, 11.6), (17.8, 11.6), (19, 14.6), (18.8, 19), (13.4, 21.4), (8, 19), (7.6, 14.6)])
        else:                                                                                        # over the shoulders and upper arms, open down the front
            mp = [q for q in polyp([(8.6, 11.6), (17.8, 11.6), (19, 14.6), (18.8, 18.6), (16, 18), (14.6, 15), (12.4, 15), (11, 18), (8, 18.6), (7.6, 14.6)])]
        Pm = (raven if cls == 'warlock' else feathers)(s, mp, F); PT.append(Pm)
        col = [(x, y) for y in (11, 12) for x in range(10, 17)]; fur(s, col, F)                        # a ruff of down at the neck
        if not B:
            lit(s, 13, 13, (GEM[r] or ('#fff2b0', T[1]))[1]); s.p(12, 13, T[1]); s.p(14, 13, T[1])       # the clasp at the throat
            if cls == 'cleric': emblem(s, 'sun' if r in ('leg', 'anc') else 'cross', TRIM['leg'] if r != 'unc' else ramp4('#f6f0dc'), 13, 25)
        seams(s, PT)
    # ------------------------------------------------------------------ the goggled cap
    def goggled(cls, r, b3):
        s = new(); B = bk(); T = TRIM[r]
        L = LEATH[r] if cls != 'rogue' or r not in ('unc', 'rar') else DLEATH
        Fl = FURR if cls != 'rogue' else FURD
        cap = [(x, y) for (x, y) in ell(13, 6.4, 3.8, 3.2) if y <= 5]; band(s, cap, L)                  # the cap of leather, close on the crown
        for y in range(3, 6): s.p(13, y, L[2])                                                         # its seam
        brim = [(x, 6) for x in range(9, 18)]; fur(s, brim, Fl)                                        # the fur turned up at the brow
        if B:
            fl = polyp([(9, 6), (17.4, 6), (17.2, 10.4), (9.2, 10.4)]); band(s, fl, L, 1)                # its back down over the nape
            for x in range(10, 17): s.p(x, 10, Fl[1] if x % 2 else Fl[2])
            for x in range(9, 18): s.p(x, 5, DLEATH[2])                                                 # the goggles' strap round the back
            s.p(13, 5, BRASS[2])
        else:
            for y in range(7, 11): s.p(9, y, L[1] if y < 10 else L[2])                                   # the ear flap, down past the ear
            s.p(9, 11, HEMP[1])                                                                          # its tie
            gl = ('#e8f6ff', '#7ec8f0') if b3 else ('#d4dcdc', '#6a7e88')
            if r == 'leg': gl = ('#fff2c0', '#f0a040')
            if r == 'anc': gl = ('#ffd0c8', '#d03a40')
            for cx in (12, 15):                                                                          # brass goggles pushed up on the cap's front
                for (dx, dy, c) in ((-1, -1, 1), (0, -1, 1), (1, -1, 2), (-1, 0, 1), (1, 0, 2), (-1, 1, 2), (0, 1, 2), (1, 1, 3)): s.p(cx + dx, 4 + dy, BRASS[c])
                lit(s, cx, 4, gl[1]); s.p(cx - 1, 3, BRASS[0])
            s.p(13, 4, BRASS[2]); s.p(14, 4, BRASS[3])                                                   # the bridge
            s.p(17, 4, DLEATH[2]); s.p(17, 5, DLEATH[3])                                                 # the strap round the side
        if cls == 'berserker':                                                                       # an iron band over the crown
            M = deep(STEEL[r])
            for y in range(2, 6): s.p(12, y, M[1]) if not (not B and y in (3, 4, 5)) else None
            s.p(13, 2, M[0]); s.p(12, 2, M[1]); s.p(14, 2, M[2])
        if cls == 'bard' and not B: s.p(10, 3, T[1]); s.p(10, 4, T[2])                                  # his cap's brooch
        if b3:                                                                                       # a chough's feather, black with a red quill
            for (x, y, c) in ((10, 3, 0), (9, 2, 1), (8, 1, 1), (7, 1, 2), (6, 2, 3)):
                s.p(x, y, ['#c8402a', '#2e2a34', '#1e1a24', '#141018'][c])
        name = 'hh_%s_goggled_%s%s' % (cls, r, '_3' if b3 else ''); reg82(name, s)
        if not B: _H82_META['cover'][name] = 'cap'
    # ------------------------------------------------------------------ gloves and boots
    def gloves(typ, r, b):
        s = new(); M = deep(STEEL[r]); T = TRIM[r]; C = ramp4(CORD[r]); Bd = ramp4(BORDER[r])
        for side in ('far', 'near'):
            segs = FAR if side == 'far' else NEAR; hx, hy = (8.7, 22.6) if side == 'far' else (20.8, 21); k = 1 if side == 'far' else 0
            x1, y1 = segs[1][2], segs[1][3]; xm, ym = (segs[1][0] + x1)/2, (segs[1][1] + y1)/2; hand = ell(hx, hy, 1.3, 1.15); cuff = seg(xm, ym, x1, y1, 1.15 if b < 3 else 1.3)
            if typ == 'lamellar':
                band(s, hand, LEATH[r], k)
                if b >= 2: lames(s, cuff, M, C, k)
                if b == 3: s.p(int(hx), int(hy) - 1, M[0])
            elif typ == 'parka':                                                                     # sealskin mitts, a fur cuff
                band(s, ell(hx, hy, 1.45, 1.25), SEAL[r], k)
                fur(s, seg(xm + (x1 - xm)*.4, ym + (y1 - ym)*.4, x1, y1, 1.35 if b >= 2 else 1.1), FURR, k)
                if b == 3: s.p(int(hx), int(hy), T[1])
            elif typ == 'felt':                                                                      # cream felt mittens with a border
                band(s, ell(hx, hy, 1.4, 1.2), FELT, k)
                if b >= 2: stepband(s, sorted(cuff), Bd, FELT[0])
                if b == 3: lit(s, int(hx), int(hy) + 1, BRASS[1])
            else:                                                                                    # soft gloves, a cuff of down
                band(s, hand, ramp4('#5a4a50'), k)
                if b >= 2: band(s, cuff, ['#f8f4ec', '#dcd4c4', '#a8a090', '#6e6860'], k)
                if b == 3:
                    if GEM[r]: lit(s, int(hx), int(hy), GEM[r][1])
                    else: s.p(int(hx), int(hy), T[1])
        reg82('hgl_%s_%s_%d' % (typ, r, b), s)
    TOP = {'lamellar': 28.4, 'parka': 28.8, 'felt': 29.6, 'feather': 31.2}
    def boots(typ, r, b):
        s = new(); M = deep(STEEL[r]); T = TRIM[r]; C = ramp4(CORD[r]); Bd = ramp4(BORDER[r]); B = bk(); L = LEATH[r]
        top = TOP[typ] - (.8 if b == 3 else 0)
        for (Lg, k, fx) in ((LEGF, 1, (9, 13)), (LEGN, 0, (14, 18))):
            ax, ay = Lg[1][2], Lg[1][3]; shaft = seg(ax, top, ax, ay, 1.25)
            foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0], fx[1])]
            if B: foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0] + 1, fx[1] - (1 if k else 0))]
            if typ == 'lamellar':
                band(s, foot, L, k); lames(s, shaft, M, C, k)
                if b >= 2: band(s, ell(ax, top, 1.4, 1.0), M[:4], k)                                     # a knee cop
            elif typ == 'parka':                                                                     # mukluks: sealskin, a fur top, pale soles
                band(s, shaft, SEAL[r], k); band(s, foot, SEAL[r], k)
                for x in range(fx[0], fx[1]):
                    if (x, 34) in set(foot): s.p(x, 34, '#c8b8a0' if x % 2 else '#a89880')
                fur(s, seg(ax, top - .5, ax, top + 1, 1.6 if b >= 2 else 1.4), FURR, k)
                if b == 3 and not B: s.p(int(ax), int(top) + 3, T[1])
            elif typ == 'felt':                                                                      # felt boots, the toes curled up
                band(s, shaft, FELT, k); band(s, foot, FELT, k)
                stepband(s, sorted([(x, int(top) + 1) for x in range(int(ax) - 1, int(ax) + 2)]), Bd, FELT[0])
                if not B: s.p(fx[1], 33, FELT[1]); s.p(fx[1], 32, Bd[1])                                  # the curled toe
                if b >= 2: stepband(s, [(x, 34) for x in range(fx[0], fx[1])], Bd, FELT[1])
                if b == 3 and not B: lit(s, int(ax) + 1, int(top) + 2, BRASS[1])
            else:                                                                                    # soft boots, a fringe of feathers at the top
                band(s, shaft, ramp4('#5a4a50'), k); band(s, foot, ramp4('#4a3c40'), k)
                for x in range(int(ax) - 1, int(ax) + 2): s.p(x, int(top), '#d8d0c2' if x % 2 else '#9a9284'); s.p(x, int(top) + 1, '#b4ac9e' if x % 2 else '#6e685e')
                if b == 3 and not B: s.p(fx[1] - 1, 34, T[1])
        reg82('hbt_%s_%s_%d' % (typ, r, b), s)
    def draw_all():
        for r in RARS:
            for cls in HEAVY: s = new(); lamellar(s, cls, r); reg82('hb_%s_lamellar_%s' % (cls, r), s)
            for cls in LIGHT:
                s = new(); parka(s, cls, r); reg82('hb_%s_parka_%s' % (cls, r), s)
                s = new(); felt(s, cls, r); reg82('hb_%s_felt_%s' % (cls, r), s)
                goggled(cls, r, False); goggled(cls, r, True)
            for cls in CAST: s = new(); feather_mantle(s, cls, r); reg82('hb_%s_feather_%s' % (cls, r), s)
            for typ in ('lamellar', 'parka', 'felt', 'feather'):
                for b in (1, 2, 3):
                    if not bk(): gloves(typ, r, b)
                    boots(typ, r, b)
    draw_all()
    _BK[0] = True
    try: draw_all()
    finally: _BK[0] = False
_N19()
