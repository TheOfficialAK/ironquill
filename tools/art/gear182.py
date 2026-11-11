# The generic legendaries' art (iq-m5-199, the equipment spec's 5A: "a legendary of a base without a unique design would
# wear the epic art with an orange trim and runes: an art pipeline pass (icons, floor sprites and in-hand layers by
# base)"). Since this build most legendary and ancestral finds carry a power of the library (src/sim/powers.js) on an
# ordinary base, so every base needs a legendary and an ancestral look of its own, not the epic one:
#   - legendary: the base's shape in gilded metal (the uniques' 'leg' material: warm gold blade or head, dark wood, an
#     ember gem), with ember runes worked along the blade or head's lit flat and its gem at the guard, head or grip;
#   - ancestral: the same shape in blackened steel with red-gold trim (the 'anc' material), crimson runes and a
#     crimson gem.
# Built from the same drawing functions as every other weapon (tools/art/heroes82.py _H82_ARMS: the same silhouettes,
# bands and one sun), so the look follows structure: the runes sit on the blade's or head's lit flat above the fist,
# every third such pixel, never as speckle; the gem where the base already carries one (the guard, the head, the
# grip, the shield's boss, the book's clasp). Glows are lit pixels (no outline), and the view adds the pulse and motes.
# In-hand layers for every calling and band (hw_<cls>_<kind>_<var>_<leg|anc>_<band>, ho_... the same), icons
# (ic_<key>_<leg|anc>) and floor sprites (lf_<key>_<leg|anc>). Appended last, so no older sprite moves in the atlas.
def _G182():
    K = _H82_KIT; A = _H82_ARMS; I = _H82_ICONS; lit, new, reg82, ramp4 = K['lit'], K['new'], K['reg82'], K['ramp4']
    MAT = A['MAT']; W_KINDS, O_KINDS = A['W_KINDS'], A['O_KINDS']
    FX, HX = 21, 8.7
    WEAP = {'knight': ['sword', 'axe'], 'paladin': ['mace'], 'berserker': ['axe', 'sword'], 'ranger': ['bow'], 'rogue': ['dagger'], 'mage': ['staff'], 'cleric': ['mace', 'staff'], 'bard': ['sword']}
    OFFS = {'knight': ['shield'], 'berserker': ['hatchet'], 'ranger': ['quiver'], 'rogue': ['dagger'], 'mage': ['tome'], 'cleric': ['shield', 'tome'], 'bard': ['lute']}
    def low(c): return c.lower() if isinstance(c, str) else c
    def runes(s, M, region, every=3, cap=6, cols=None):
        """ember (or crimson) runes on the metal's lit flat inside a region, every third pixel up it, at most cap"""
        flat = {low(M['m'][1]), low(M['m'][2])}; pts = []
        for y in range(s.h):
            for x in range(s.w):
                c = s.a[y][x]
                if isinstance(c, str) and low(c) in flat and region(x, y): pts.append((x, y))
        pts.sort(key=lambda p: (-p[1], p[0])); n = 0
        for i, (x, y) in enumerate(pts):
            if i % every == 1 and n < cap: lit(s, x, y, (cols or [M['r']])[n % len(cols or [M['r']])]); n += 1
        return n
    def finish_w(s, kind, var, mat, b):
        M = MAT[mat]; g = M['g'][1]
        if kind in ('sword', 'dagger'):
            runes(s, M, lambda x, y: y < 18, 2 if kind == 'dagger' else 3, 3 + b)
            lit(s, FX, 19, g)                                                                   # the gem in the guard, every band
        elif kind == 'axe':
            runes(s, M, lambda x, y: x > FX and y < 18, 3, 2 + b)
        elif kind == 'mace':
            runes(s, M, lambda x, y: y < 14 or (var == 'flail' and x > FX + 2), 3, 1 + b)
        elif kind == 'bow':                                                                     # runes burned into the limbs' belly, the gem at the grip
            for y in range(9, 33, 5):
                for x in range(s.w - 1, 19, -1):
                    if s.get(x, y): lit(s, x, y, M['r']); break
            lit(s, 23, 18, g)
        elif kind == 'staff':                                                                   # the head's stone already its gem: a rune ring on the haft
            for y in (12, 16, 20):
                if s.get(FX, y): lit(s, FX, y, M['r'])
    def finish_o(s, kind, var, mat, b):
        M = MAT[mat]; g = M['g'][1]
        if kind == 'shield':
            if var == 'buckler': lit(s, int(HX - .6), int(20.6 - 1), g)
            else:
                cx, cy = 7, 20 if var == 'heater' else 19; lit(s, cx, cy - 1, g)
                for (dx, dy) in ((0, -3), (0, 2), (-2, -1), (2, -1)): lit(s, cx + dx, cy - 1 + dy, M['r']) if s.get(cx + dx, cy - 1 + dy) else None
        elif kind == 'tome':
            lit(s, 7, 22, g); lit(s, 10, 22, M['r']); lit(s, 10, 24, M['r'])                       # the clasp's gem; the pages' edge glowing
        elif kind == 'quiver':
            pass                                                                                # (drawn with glowing fletchings, below)
        elif kind == 'hatchet': runes(s, M, lambda x, y: x < HX and y < 18, 2, 1 + b)
        elif kind == 'dagger': runes(s, M, lambda x, y: True, 2, 1 + b)
        elif kind == 'lute':
            for i in range(0, 4): lit(s, 15 - i, 22 - i, M['r'])                                    # its strings alight
    for mat in ('leg', 'anc'):
        M = MAT[mat]
        for cls, kinds in WEAP.items():
            for kind in kinds:
                for var in W_KINDS[kind]:
                    for b in (1, 2, 3):
                        s = new()
                        if kind == 'sword': A['sword'](s, var, mat, b)
                        elif kind == 'axe': A['axe'](s, var, mat, b, cls == 'berserker')
                        elif kind == 'mace': A['mace'](s, var, mat, b)
                        elif kind == 'dagger': A['dagger'](s, var, mat, b)
                        elif kind == 'staff': A['staff'](s, var, mat, b, cls == 'cleric')
                        elif kind == 'bow': A['bow'](s, var, mat, b)
                        finish_w(s, kind, var, mat, b); reg82('hw_%s_%s_%s_%s_%d' % (cls, kind, var, mat, b), s)
        for cls, kinds in OFFS.items():
            for kind in kinds:
                for var in O_KINDS[kind]:
                    for b in (1, 2, 3):
                        s = new()
                        if kind == 'shield': A['shield'](s, var, mat, b)
                        elif kind == 'tome': A['tome'](s, var, mat, b)
                        elif kind == 'quiver': A['quiver'](s, mat, b, (M['s'], M['r']))
                        elif kind == 'hatchet': A['hatchet'](s, var, mat, b)
                        elif kind == 'dagger': A['dagger'](s, var, mat, b, True)
                        elif kind == 'lute': A['lute'](s, var, mat, b)
                        finish_o(s, kind, var, mat, b); reg82('ho_%s_%s_%s_%s_%d' % (cls, kind, var, mat, b), s)
    # their backs (iq-m5-195's true back views, tools/art/backs191.py): a shield's planks and straps, a quiver slung across
    # the back, a lute's neck over the shoulder, drawn by the same functions with the back switch on (reg82 names them
    # `<name>_bk`); the gem and runes are on the face, so the back shows the material and its trim only
    if '_BK' in globals():
        _BK[0] = True
        try:
            for mat in ('leg', 'anc'):
                M = MAT[mat]
                for cls, kinds in OFFS.items():
                    for kind in kinds:
                        if kind not in ('shield', 'quiver', 'lute'): continue
                        for var in O_KINDS[kind]:
                            if var in ('harp', 'buckler'): continue
                            for b in (1, 2, 3):
                                s = new()
                                if kind == 'shield': A['shield'](s, var, mat, b)
                                elif kind == 'quiver': A['quiver'](s, mat, b, (M['s'], M['r']))
                                else: A['lute'](s, var, mat, b)
                                reg82('ho_%s_%s_%s_%s_%d' % (cls, kind, var, mat, b), s)
        finally:
            _BK[0] = False
    # the icons: the base's own icon in the material, runes on its metal's lit flat and its gem; then laid on the floor
    CL = I['CLOTH']; CL['leg'] = ramp4('#b0582a'); CL['anc'] = ramp4('#8a1a2a')
    def icon_finish(s, kind, mat):
        M = MAT[mat]
        if kind in ('sword', 'dagger', 'axe', 'mace', 'hatchet', 'shield', 'helm', 'chest', 'gloves', 'boots', 'ring', 'amulet', 'trinket'):
            runes(s, M, lambda x, y: True, 3 if kind in ('sword', 'dagger') else 4, 3)
        if kind == 'bow':
            for t in (.3, .5, .7):
                x, y = int(2 + t*11 + math.sin(t*math.pi)*2.6), int(1.5 + t*12)
                if s.get(x, y): lit(s, x, y, M['r'])
        if kind in ('staff', 'tome', 'lute'):
            for y in range(s.h):
                for x in range(s.w):
                    c = s.a[y][x]
                    if isinstance(c, str) and low(c) in (low(M['t'][0]), low(M['t'][1])) and (x + y) % 4 == 0: lit(s, x, y, M['r'])
    made = []
    for kind, vs in I['BASES'].items():
        for var in vs:
            for mat in ('leg', 'anc'):
                n = 'ic_%s_%s_%s' % (kind, var, mat)
                I['icon'](n, lambda s, k=kind, v=var, m=mat: (I['draw_icon'](s, k, v, m), icon_finish(s, k, m))); made.append(n)
    for mat in ('leg', 'anc'):
        n = 'ic_quiver_' + mat; I['icon'](n, lambda s, m=mat: I['i_quiver'](s, MAT[m], (MAT[m]['s'], MAT[m]['r']))); made.append(n)
    for n in made: I['floor_of'](n)

_G182()
