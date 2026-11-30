# The north's own people (M6.7, iq-m5-352, the coordinator's second pass: "its people's look"): townsfolk of the northern
# places drawn on heroes82's figure in the north's dress, front and back, appended last so nothing in the atlas moves:
# thick wool and felt in the north's dyes (undyed greys and browns, woad blue, madder red, lichen yellow), fur at the
# collar and cuffs, fur caps and hoods, sealskin and oilskin on the coast, a herder's reindeer-hide coat, the hold's
# guard in a mail shirt under a fur cloak. view/folklook.js swaps a northern place's people to these (NORTH_LOOK).
#   tf_n_man_a..d, tf_n_woman_a..d, tf_n_elder, tf_n_child_a, tf_n_child_b, tf_n_guard, tf_n_fisher, tf_n_trapper,
#   tf_n_herder, tf_n_smith, tf_n_priest (and their _bk)
def _N352():
    N = _H82_NPC; make, dress, tunic, R = N['make'], N['dress'], N['tunic'], N['R']
    K = _H82_KIT; band, polyp = K['band'], K['polyp']; bk = lambda: _BK[0]
    FUR = R('#8a6a48'); WFUR = R('#e8e4dc'); GFUR = R('#7a7470'); BLK = R('#3a3028')
    def collar(C):                                     # a fur collar over the shoulders, thick, its edge ragged
        def f(s):
            band(s, polyp([(8.2, 12.6), (18.6, 12.6), (19.0, 14.6), (17.6, 15.6), (9.2, 15.6), (7.8, 14.6)]), C)
            for x in (8, 10, 12, 14, 16, 18): s.p(x, 15, C[2])
            for x in (9, 13, 17): s.p(x, 13, C[0])
        return f
    def mantle(C, T=None):                             # a fur-lined cloak hung from the shoulders, down the back and sides
        def f(s):
            band(s, polyp([(7.6, 13), (19.2, 13), (19.6, 27), (17.6, 28.6), (9.4, 28.6), (7.2, 27)] if bk() else [(7.6, 13), (9.6, 13), (9.2, 27.4), (7.4, 26.8)]), C)
            if not bk(): band(s, polyp([(17.6, 13), (19.4, 13), (19.6, 26.8), (17.8, 27.4)]), C)
            collar(T or FUR)(s)
        return f
    def furcap(C, dy=0):                               # a round fur cap pulled down to the brows, ear flaps (dy: a child's sits lower, snug)
        def f(s):
            band(s, polyp([(8.8, 7.4), (9.4, 3.8 + dy), (11.4, 2.6 + dy), (14.6, 2.6 + dy), (16.8, 3.8 + dy), (17.4, 7.4)]), C)
            for x in range(9, 17, 2): s.p(x, 7, C[2])
            if not bk(): band(s, polyp([(8.6, 7), (10, 7), (10, 10.6), (8.8, 10.6)]), C)
        return f
    def hood(C, dy=0):                                 # a wool hood over the head and shoulders, fur round the face (dy: a child's, snug)
        def f(s):
            if bk(): band(s, polyp([(8.6, 13.4), (9, 6.4), (10.6, 3.6 + dy), (13.2, 2.8 + dy), (15.8, 3.8 + dy), (17.4, 6.4), (17.6, 13.4)]), C); return
            band(s, polyp([(8.6, 13.4), (9, 6.6), (10.6, 3.8 + dy), (13.2, 3 + dy), (15.6, 4 + dy), (17.4, 6.4), (16.8, 7.2), (13.6, 6.8), (12.6, 7.8), (12.2, 11.6), (13.2, 13.4)]), C)
            for (x, y) in ((13, 6), (14, 6), (15, 6), (16, 6), (12, 7), (12, 8), (12, 9), (12, 10)): s.p(x, y, WFUR[1])
        return f
    def antlers(C):                                    # a herder's reindeer-antler headdress (north_09, iq-m5-353)
        def f(s):
            for (x, y) in ((10, 3), (9, 2), (8, 1), (9, 0), (11, 2), (16, 3), (17, 2), (18, 1), (17, 0), (15, 2)): s.p(x, y, C[1] if x < 13 else C[2])
        return f
    def bearhood(C):                                   # a bear's head worn as a hood, its ears up (north_09)
        def f(s):
            hood(C)(s)
            for (x, y) in ((9, 3), (10, 2), (16, 2), (17, 3)): s.p(x, y, C[2])
            if not bk():
                for x in range(10, 17): s.p(x, 6, C[1] if x % 3 else C[3])
        return f
    def goggles(s):                                    # a miner's goggles pushed up on the cap (north_09)
        if bk(): return
        for (x, c) in ((11, '#c8e0ec'), (12, '#5a5450'), (14, '#5a5450'), (15, '#c8e0ec')): s.p(x, 5, c)
    def both(*fs):
        def f(s):
            for g in fs: g(s)
        return f
    NB = R('#5a6a8a'); MAD = R('#9a3a32'); LIC = R('#b8a24a'); UND = R('#8a8478'); BRN = R('#6a5440'); DRK = R('#3e3a3a'); HIDE = R('#a8885a'); OIL = R('#6a6a3a'); SEAL = R('#5a5450')
    T2 = R('#4a4440')
    PEOPLE = [
     ('tf_n_man_a', 'fair', 'm', 'crop', 'brown', 'full', lambda s: tunic(s, BRN, DRK, 'wrist', 28.4, BLK, R('#6a4a30')), None, None, False, both(collar(FUR), furcap(DRK))),      # north_09 (iq-m5-353): the woodcutter, a dark knit cap, a fur-collared coat
     ('tf_n_man_b', 'pale', 'mj', 'crop', 'black', 'short', lambda s: tunic(s, BRN, DRK, 'wrist', 28.4, BLK, R('#4a3a2a')), None, None, False, both(collar(FUR), furcap(DRK), goggles, lambda s: None if bk() else [s.p(x, 13, '#4a6a9a') for x in range(11, 16)])),      # north_09: the miner, goggles up on his cap, a blue scarf
     ('tf_n_man_c', 'fair', 'ml', 'tied', 'brown', 'full', lambda s: tunic(s, BRN, DRK, 'wrist', 28.4, BLK), None, 'staff', False, both(mantle(DRK, FUR), hood(BRN))),      # north_09: the traveller, a fur-trimmed hood and a staff
     ('tf_n_man_d', 'pale', 'm', 'crop', 'white', 'stubble', lambda s: tunic(s, MAD, T2, 'wrist', 28.4, BLK), None, None, False, both(collar(WFUR), furcap(FUR))),
     ('tf_n_woman_a', 'pale', 'f', 'braids', 'brown', None, lambda s: dress(s, MAD, R('#e8e0cc'), WFUR), None, None, False, hood(MAD)),      # north_09: a madder-red hood and bodice, a cream apron, white fur at her shoulders
     ('tf_n_woman_b', 'fair', 'fr', 'long', 'golden', None, lambda s: dress(s, MAD, None, R('#d8c8a0'), False, LIC), None, None, False, hood(UND)),
     ('tf_n_woman_c', 'fair', 'f', 'tied', 'auburn', None, lambda s: dress(s, UND, R('#6a5a44')), ('coif', '#e8e0cc'), None, False, mantle(BRN, GFUR)),
     ('tf_n_woman_d', 'pale', 'fr', 'bun', 'white', None, lambda s: dress(s, LIC, None, NB), None, None, False, hood(NB)),
     ('tf_n_elder', 'pale', 'mo', 'long', 'white', 'full', lambda s: tunic(s, R('#6a7a32'), T2, 'wrist', 31, BLK), None, 'staff', False, both(mantle(R('#6a7a32'), R('#8a9a42')), hood(R('#6a7a32')))),      # north_09: the weald's old one, cloaked in moss and leaves
     ('tf_n_child_a', 'fair', 'y', 'crop', 'flaxen', None, lambda s: tunic(s, MAD, T2, 'wrist', 26, BLK), None, None, True, furcap(WFUR, 2)),
     ('tf_n_child_b', 'pale', 'y', 'braids', 'golden', None, lambda s: dress(s, NB), None, None, True, hood(UND, 2)),
     ('tf_n_guard', 'fair', 'f', 'braids', 'brown', None, lambda s: tunic(s, R('#8c929e'), DRK, 'wrist', 28.4, BLK, R('#4a3a2a')), None, 'spear', False, both(mantle(FUR, FUR), bearhood(FUR))),      # north_09: the hold's shieldmaiden in a bear's hide, its head her hood
     ('tf_n_fisher', 'tan', 'f', 'tied', 'dark', None, lambda s: dress(s, NB, None, WFUR), None, 'basket', False, both(collar(WFUR), hood(NB))),      # north_09: the net-mender in woad blue, hooded
     ('tf_n_trapper', 'fair', 'ml', 'long', 'brown', 'full', lambda s: tunic(s, HIDE, BRN, 'wrist', 29, BLK, R('#4a3a2a')), None, 'spear', False, both(mantle(FUR, WFUR), furcap(FUR))),
     ('tf_n_herder', 'tan', 'f', 'braids', 'brown', None, lambda s: tunic(s, R('#b0743a'), R('#7a5a3a'), 'wrist', 29, BLK, R('#e8c050')), None, None, False, both(mantle(WFUR, WFUR), hood(WFUR), antlers(R('#c8a878')))),      # north_09: the reindeer herder in white fur, an antlered headdress
     ('tf_n_smith', 'fair', 'mj', 'bald', 'ginger', 'full', lambda s: tunic(s, UND, DRK, 'elbow', 28.4, BLK), None, 'hammer', False, collar(FUR)),
     ('tf_n_priest', 'pale', 'mo', 'bald', 'white', 'full', lambda s: tunic(s, R('#6a4a2e'), R('#6a4a2e'), 'wrist', 32, BLK, R('#c8a050')), None, 'book', False, both(hood(R('#6a4a2e')), lambda s: None if bk() else [s.p(13, y, '#c8a050') for y in range(16, 30, 2)]))]      # north_09: the hooded rune-keeper in brown and gold, a carved tablet
    for (name, tone, face, hair, col, beard, outfit, hw, hold, child, after) in PEOPLE:
        make(name, tone, face, hair, col, beard, outfit, hw, hold, child, after)
_H82e()
_N352()
_BK[0] = True
try:
    _fb = _B191(); _fp = dict(_H82_PEOPLE); _H82_PEOPLE.update(_fb)
    _H82e()
    _N352()
    _H82_PEOPLE.clear(); _H82_PEOPLE.update(_fp)
finally:
    _BK[0] = False
