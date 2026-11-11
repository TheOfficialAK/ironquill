# The monsters seen from behind (iq-m5-209; the user, 11 Nov: "back views for monsters, as iq-m5-195 did for heroes and
# people"). Exec'd by tools/art/backs191.py at its end (so backs191.py stays last in sprites.py and nothing already in the
# atlas moves). Until now a monster walking up the screen was drawn from its front (view/rig.js never turned them: no
# family shows the eye colours backData covers).
# Every biped monster's body ('mb_') and head ('mh_'), every great form a master is drawn in ('mg_'), and the M1 crypt's
# three bosses (gravecaller, sentinel, warden) get a back of their own, `<name>_bk`, anchored as the front:
#   the figure as drawn (sprites.py keeps each one's pixels before its outline, _SRC) with its face taken away and the
#   back of the head, hood, helm, cap or cowl laid over it in the head's own ramp in the one sun; the front's details
#   (ribs, a breastbone, a stole, a buckle, a rune heart, a bloom, a tear, a beard, a mask) replaced by what is seen from
#   behind (the spine and shoulder blades, a robe's back seam and folds, a mantle or cloak whole over the back, the joins
#   of a stone back, a tail's root, chains, lacing); the arms' and legs' shading turned (the far arm and leg of the front
#   are the near ones from behind: a ramp step lighter, the others a step darker, never a new colour); the silhouette,
#   the feet and the anchor kept, so the rig swaps it in for view 'back' without a pixel moving. A beak, a muzzle or a
#   jaw thrust forward is cut back to the round of the head (from behind the face is hidden behind it).
# What is not drawn twice (HERO_ART.backs.side, written by backs191.py): beasts, crawlers and swarms on their gaits
# (drawn side-on and mirrored by the rig, they read the same whichever way they go; a swarm is a cloud of small things)
# and the Storm Roc (a great bird drawn side-on); their weapons ('mw_') are drawn behind the body by the rig.
# tools/police/monbacks209.mjs holds it.
def _M209():
    import os
    from PIL import Image as _I, ImageDraw as _D
    # every ramp the monster files name: a colour to its ramp and its step (to nudge a pixel along its own ramp)
    RMAP = {}
    for k, v in list(globals().items()):
        if k.startswith('_') or not isinstance(v, (list, tuple)) or not (3 <= len(v) <= 5): continue
        if all(isinstance(c, str) and c.startswith('#') and len(c) == 7 for c in v):
            for i, c in enumerate(v): RMAP.setdefault(c.lower(), (list(v), i))
    def src(n):
        a, no, w, h, o, ax, ay = _SRC[n]; s = S(w, h, o); s.a = [r[:] for r in a]; s.no = set(no); return s, ax, ay
    def pix(s, pred=None):
        return [(x, y) for y in range(s.h) for x in range(s.w) if s.a[y][x] is not None and (pred is None or pred(x, y, s.a[y][x]))]
    def rampOf(c): return RMAP.get(c.lower()) if isinstance(c, str) else None
    def nudge(s, pts, d):
        """each pixel a step along its own ramp (never a new colour)"""
        for (x, y) in pts:
            c = s.a[y][x]; r = rampOf(c)
            if not r or (x, y) in s.no: continue
            R, i = r; s.a[y][x] = R[max(0, min(len(R) - 1, i + d))]
    def cover(s, pts, R, k=0, cut=(.3, .72)):
        pts = list(pts)
        for p in pts: s.no.discard(p)
        return band(s, pts, R, k, cut)
    def clear(s, pts):
        for (x, y) in pts: s.a[y][x] = None; s.no.discard((x, y))
    def lit_(s, x, y, c): s.p(x, y, c); s.no.add((x, y))
    def turn_limbs(s, near_x, far_x, top, legs, split, bottom=None):
        """the arms' and legs' shading turned: the front's far side (left) a step lighter, its near side a step darker"""
        nudge(s, pix(s, lambda x, y, c: top <= y < legs and x <= far_x), -1)
        nudge(s, pix(s, lambda x, y, c: top <= y < legs and x >= near_x), 1)
        nudge(s, pix(s, lambda x, y, c: y >= legs and (bottom is None or y <= bottom) and x <= split), -1)
        nudge(s, pix(s, lambda x, y, c: y >= legs and (bottom is None or y <= bottom) and x > split), 1)
    BACKS = {}      # each look's back: name -> its drawing over a copy of the front
    def key(c):
        r = rampOf(c); return tuple(r[0]) if r else c
    def dominant(s, pts):
        n = {}
        for (x, y) in pts:
            if (x, y) in s.no or s.a[y][x] == DARK: continue
            k = key(s.a[y][x]); n[k] = n.get(k, 0) + 1
        return max(n, key=lambda k: (isinstance(k, tuple), n[k])) if n else None
    def headback(s, cover_=None, keep=(), face=(14, 7), trim=None, extra=None, keepglow=False, rows=(0, 15), kill=None, cols=(0, 99)):
        """the back of a head (rows 0..15 of the bipeds' grid; the face on the right, x 14 and on from row 7): the face (its
        glows, the dark of sockets and mouths, whatever is not the head's own stuff there) taken away and the head's mass laid
        over in its own ramp in the one sun; what is not the head's own (horns, a crown, antlers, a crest, weed) kept; a beak
        or jaw thrust out cut back (trim)"""
        P = pix(s, lambda x, y, c: rows[0] <= y <= rows[1] and cols[0] <= x <= cols[1])
        dom = dominant(s, [p for p in P if not (p[0] >= face[0] and p[1] >= face[1])]) or dominant(s, P)
        R = list(cover_) if cover_ else list(dom)
        kk = set(tuple(k) if isinstance(k, (list, tuple)) else k for k in keep)
        mass, kept = [], []
        for (x, y) in P:
            c = s.a[y][x]; k = key(c); glow = (x, y) in s.no
            isface = x >= face[0] and y >= face[1]
            if trim and trim(x, y): clear(s, [(x, y)]); continue
            if kill and kill(x, y, c): mass.append((x, y)); continue
            if k in kk or (glow and keepglow and not isface): kept.append((x, y)); continue
            if glow and not isface and not keepglow: kept.append((x, y)); continue      # a glow away from the face (a flame crown, spores) stays
            if k == dom or k == tuple(R) or isface or c == DARK: mass.append((x, y))
            else: kept.append((x, y))
        cover(s, mass, R)
        if extra: extra(s, R, set(mass))
        return R, set(mass)
    # ================================================================== the backs, one by one
    # ------------------------------------------------------------------ heads (the back of the head, hood, helm or cap)
    def ins(M, x, y): return (x, y) in M
    def on(s, M, pts, c):
        for (x, y) in pts:
            if (x, y) in M: s.p(x, y, c)
    def seam(s, M, x, y0, y1, c, c2=None):
        for y in range(y0, y1 + 1):
            if (x, y) in M: s.p(x, y, c if c2 is None or y % 2 else c2)
    def under(s, M, c):      # the rim's underside in shadow
        for (x, y) in M:
            if (x, y + 1) not in M and y >= 9: s.p(x, y, c)
    HAIRD = ['#6e6488', '#4a4262', '#2e2a40', '#1c1a2a']        # dark hair (under a fey's mask), cool
    HAIRB = ['#8a7058', '#64503e', '#44362e', '#2c2424']        # a fey's brown hair
    TIE = ['#e4e0ec', '#b0a8c0']                                 # a mask's white cord
    jaw = lambda x0=15, y0=12, xf=18, yf=8: (lambda x, y: (y >= y0 and x >= x0) or (x >= xf and y >= yf))
    def skull_x(s, R, M):
        on(s, M, [(13, 6), (14, 7), (15, 6), (16, 7)], R[2]); on(s, M, [(x, 11) for x in range(12, 17)], R[2])   # the sutures; the ridge at the base
        s.p(14, 12, R[1]); s.p(14, 13, R[2])                                                                    # the first bone of the neck
    def hood_x(s, R, M, tie=None):
        seam(s, M, 14, 5, 12, R[2], R[1])                                                                       # the seam down the back of the cowl
        on(s, M, [(12, 4), (12, 5), (13, 5)], R[0]); on(s, M, [(13, 12), (14, 13), (15, 12)], R[3])              # the peak lying back; its point at the nape
        under(s, M, R[3])
        if tie: on(s, M, [(x, 8) for x in range(11, 18)], tie[0]); on(s, M, [(16, 8), (17, 8), (16, 9)], tie[1])   # the mask's cord round the back of the cowl
    def ear(s, R):      # a pointed ear on the near side (the left from behind)
        poly(s, [(12.5, 9.5), (9, 7.2), (12.4, 11)], R, 0)
    def strands(s, M, R, xs, y0, y1):
        for x in xs:
            for y in range(y0, y1 + 1):
                if (x, y) in M and (x + y) % 3: s.p(x, y, R[2] if x > 13 else R[1])
    HEADS = {
        'mh_undead_skull': dict(trim=jaw(), extra=skull_x),
        'mh_undead_horned': dict(keep=[HRN], trim=jaw(), extra=skull_x),
        'mh_undead_helm': dict(cover_=BN, keep=[RST, IRN, '#9a3a34', '#c85a48'], trim=jaw(), extra=lambda s, R, M: (on(s, M, [(14, 12)], R[1]), s.p(12, 7, IRN[2]), s.p(16, 6, IRN[2]))),
        'mh_undead_ghoul': dict(trim=lambda x, y: x >= 19 or (x >= 17 and y >= 12), extra=lambda s, R, M: (on(s, M, [(13, 8), (15, 8), (14, 7), (12, 9), (16, 9), (13, 10), (15, 10)], '#5a5a48'), on(s, M, [(14, 12), (14, 13)], R[2]))),
        'mh_cultist_hood': dict(extra=hood_x), 'mh_cultist_hoodk': dict(extra=hood_x),
        'mh_cultist_horns': dict(keep=[HRN], extra=hood_x),
        'mh_cultist_mask': dict(cover_=RBK, extra=lambda s, R, M: hood_x(s, R, M, [GLD[2], GLD[3]])),
        'mh_construct_stone': dict(keep=[MSS], extra=lambda s, R, M: (seam(s, M, 14, 7, 12, R[3]), on(s, M, [(x, 10) for x in range(11, 18)], R[2]), on(s, M, [(12, 6), (16, 6)], MSS[1]))),
        'mh_construct_iron': dict(extra=lambda s, R, M: (on(s, M, [(11, 8), (17, 8), (11, 12), (17, 12)], R[0]), on(s, M, [(x, 10) for x in range(12, 17)], R[3]), on(s, M, [(x, 11) for x in range(12, 17, 2)], R[2]))),
        'mh_construct_rune': dict(extra=lambda s, R, M: (seam(s, M, 14, 8, 12, R[3]), on(s, M, [(x, 10) for x in range(11, 18)], R[2]))),
        'mh_drowned_weed': dict(cover_=KLP, extra=lambda s, R, M: (strands(s, M, R, (11, 13, 15, 17), 6, 13), on(s, M, [(10, 13), (11, 13), (16, 13)], R[3]))),
        'mh_drowned_bloat': dict(extra=lambda s, R, M: (on(s, M, [(13, 7), (15, 10), (12, 10), (16, 7)], '#9cb0c0'), on(s, M, [(14, 12), (13, 12)], R[2]))),
        'mh_drowned_helm': dict(cover_=BRS, extra=lambda s, R, M: (on(s, M, [(12, 8), (17, 8), (14, 6), (12, 11), (17, 11)], R[3]), on(s, M, [(14, 10), (15, 10)], IRN[1]), on(s, M, [(14, 11), (15, 11)], IRN[2]), on(s, M, [(11, 7), (16, 12)], '#7ab89c'))),
        'mh_fey_antler': dict(cover_=HAIRB, keep=[HRN], extra=lambda s, R, M: (strands(s, M, R, (12, 14, 16), 8, 12), ear(s, FEYS))),
        'mh_fey_leaf': dict(cover_=LEAF, extra=lambda s, R, M: (on(s, M, [(x, y) for (x, y) in M if (x + 2*y) % 5 == 0], R[2]), ear(s, FEYS))),
        'mh_fey_mask': dict(cover_=HAIRD, extra=lambda s, R, M: (strands(s, M, R, (12, 14, 16), 7, 12), on(s, M, [(x, 8) for x in range(11, 18)], TIE[0]), on(s, M, [(14, 9)], TIE[1]), ear(s, FEYS))),
        'mh_demon_horns': dict(cover_=DMN, keep=[DMK, HRN], trim=jaw(16, 13, 19, 9), extra=lambda s, R, M: on(s, M, [(14, 10), (14, 11), (14, 12)], R[2])),
        'mh_demon_ram': dict(cover_=DMN, keep=[HRN], trim=jaw(16, 13, 19, 9), extra=lambda s, R, M: on(s, M, [(14, 10), (14, 11), (14, 12)], R[2])),
        'mh_demon_flame': dict(cover_=DMN, trim=jaw(16, 13, 19, 9), extra=lambda s, R, M: on(s, M, [(14, 10), (14, 11), (14, 12)], R[2])),
    }
    REDH = ['#d0703c', '#b8582e', '#8a3a22', '#5a2a1c']; WHITEH = ['#f4f8fc', '#e8f0f8', '#c4d4e6', '#8aa0bc']
    def blindfold(s, R, M):      # the cloth over the eyes from behind: its band round the head and its knot
        on(s, M, [(x, 9) for x in range(11, 18)], CLOTH[2]); on(s, M, [(11, 9), (12, 9)], CLOTH[1])
        s.p(12, 10, CLOTH[2]); s.p(12, 11, CLOTH[3]); s.p(11, 11, CLOTH[3])
    def feathers(s, R, M):
        for (x, y) in M:
            if (x*3 + y*2) % 5 == 0 and (x, y + 1) in M: s.p(x, y, R[2] if x > 13 else R[1])
        seam(s, M, 14, 6, 12, R[2])
    HEADS.update({
        'mh_troll_cave': dict(trim=lambda x, y: x >= 19 or (x >= 17 and y >= 12), extra=lambda s, R, M: strands(s, M, R, (13, 15), 8, 12)),
        'mh_troll_frost': dict(trim=lambda x, y: x >= 19 or (x >= 17 and y >= 12), extra=lambda s, R, M: strands(s, M, R, (13, 15), 8, 12)),
        'mh_troll_moss': dict(trim=lambda x, y: x >= 19 or (x >= 17 and y >= 12), keep=[MSS], extra=lambda s, R, M: strands(s, M, R, (13, 15), 8, 12)),
        'mh_giant_hill': dict(cover_=REDH, trim=lambda x, y: x >= 19 or (y >= 13 and x >= 14), extra=lambda s, R, M: strands(s, M, R, (12, 14, 16, 18), 6, 12)),
        'mh_giant_frost': dict(cover_=WHITEH, trim=lambda x, y: x >= 19 or (y >= 13 and x >= 15), extra=lambda s, R, M: (strands(s, M, R, (12, 15, 17), 6, 11), on(s, M, [(13, 12), (13, 13), (16, 12), (16, 13)], R[2]), on(s, M, [(13, 14), (16, 14)], FRS[2]))),
        'mh_giant_bald': dict(cover_=GSK, keep=[BN], trim=lambda x, y: x >= 19 or (y >= 12 and x >= 16), extra=lambda s, R, M: (on(s, M, [(14, 7), (15, 8), (15, 9), (16, 10)], '#8a5a50'), on(s, M, [(13, 12), (14, 12), (15, 12)], R[2]))),
        'mh_gloom_blind': dict(cover_=GLM, trim=lambda x, y: x >= 19 and y >= 9 or (y >= 12 and x >= 16), extra=blindfold),
        'mh_gloom_crest': dict(cover_=GLM, keep=[CHB], trim=lambda x, y: x >= 19 and y >= 9 or (y >= 12 and x >= 16), extra=blindfold),
        'mh_gloom_shaman': dict(cover_=GLM, keep=[CHB], trim=lambda x, y: x >= 19 and y >= 9 or (y >= 12 and x >= 16), extra=blindfold),
        'mh_crone_beak': dict(cover_=CRF, trim=lambda x, y: x >= 19, extra=feathers),
        'mh_crone_skull': dict(cover_=CRF, keep=[BN], trim=lambda x, y: x >= 19, extra=feathers),
        'mh_crone_hag': dict(cover_=CRF, trim=lambda x, y: x >= 19, extra=feathers),
        'mh_lightless_maw': dict(trim=lambda x, y: y >= 13 and x >= 15),
        'mh_blight_cap': dict(cover_=GBARK, keep=[ROTF], extra=lambda s, R, M: seam(s, M, 14, 9, 13, R[2])),
        'mh_blight_hollow': dict(extra=lambda s, R, M: seam(s, M, 14, 8, 13, R[2])),
        'mh_blight_antler': dict(extra=lambda s, R, M: seam(s, M, 14, 8, 13, R[2])),
        'mh_sylvan_moss': dict(keep=[MSS], extra=lambda s, R, M: strands(s, M, R, (13, 16), 7, 12)),
        'mh_sylvan_birch': dict(extra=lambda s, R, M: on(s, M, [(13, 8), (14, 8), (16, 10), (12, 11), (15, 12)], R[3])),
        'mh_sylvan_thorn': dict(extra=lambda s, R, M: strands(s, M, R, (13, 16), 7, 12)),
    })
    def cap_back(R, spots, glow=False):
        def f(s):
            for (x, y) in pix(s, lambda x, y, c: y >= 12): clear(s, [(x, y)])          # the eyes under the gills, hidden from behind
            P = [p for p in pix(s, lambda x, y, c: y <= 9 and key(c) == tuple(R) or (y <= 9 and isinstance(c, str) and c.startswith('#f') and rampOf(c) is None) or (y <= 9 and c in ('#fff4e8', '#e8d8cc', '#ffffff')))]
            band(s, P, R, 0)                                                              # the cap whole again, its spots or glints in other places
            for (x, y, c) in spots:
                if (x, y) in set(P):
                    if glow: lit_(s, x, y, c)
                    else: s.p(x, y, c)
        return f
    for n, kw in HEADS.items(): BACKS[n] = (lambda kw: lambda s: headback(s, **kw))(kw)
    BACKS['mh_fungal_red'] = cap_back(CAPR, [(10, 7, '#fff4e8'), (13, 5, '#fff4e8'), (16, 6, '#fff4e8'), (18, 8, '#e8d8cc'), (14, 8, '#e8d8cc'), (11, 9, '#e8d8cc'), (19, 6, '#fff4e8')])
    BACKS['mh_fungal_brown'] = cap_back(CAPB, [(11, 6, CAPB[0]), (15, 5, CAPB[0]), (17, 7, CAPB[0]), (13, 8, CAPB[2]), (19, 8, CAPB[2])])
    BACKS['mh_fungal_glow'] = cap_back(CAPG, [(12, 6, '#ffffff'), (15, 7, '#ffffff'), (17, 6, '#ffffff')], True)
    for n in [n for n in _SRC if n.startswith('mh_') and n not in BACKS]: BACKS[n] = lambda s: headback(s)
    # ------------------------------------------------------------------ bodies (the bipeds' grid: shoulders at row 14, hips at 25)
    def repaint(s, sel, region, R, k=0, cut=(.3, .72)):
        """the pixels sel (those standing) painted as the mass region would be in the one sun with the ramp R"""
        t = S(s.w, s.h); band(t, list(region), R, k, cut); n = 0
        for (x, y) in sel:
            if s.a[y][x] is not None and t.a[y][x] is not None: s.a[y][x] = t.a[y][x]; s.no.discard((x, y)); n += 1
        return n
    def inside(region, pred=None): return [(x, y) for (x, y) in region if pred is None or pred(x, y)]
    def turn(s, near=18, far=10, top=13, legs=25, split=14, bottom=36): turn_limbs(s, near, far, top, legs, split, bottom)
    def spine(s, x, y0, y1, R, step=2):      # the knobs of the spine down the middle of the back
        for y in range(y0, y1 + 1):
            if s.a[y][x] is None: continue
            s.p(x, y, R[0] if (y - y0) % step == 0 else R[2])
    def blades(s, R, y=15, l=(11, 12), r=(16, 17)):      # the shoulder blades
        for x in l:
            if s.get(x, y) is not None: s.p(x, y, R[1]); s.p(x, y + 1, R[2]) if s.get(x, y + 1) is not None else None
        for x in r:
            if s.get(x, y) is not None: s.p(x, y, R[2]); s.p(x, y + 1, R[3]) if s.get(x, y + 1) is not None else None
    def mb_skel(s):
        B = BN
        clear(s, [(16, 15), (16, 17)])                                                                    # no breastbone from behind: the ribs meet the spine
        for y in range(12, 23): s.p(14, y, B[0] if y % 2 else B[1]); s.p(13, y, B[2]) if y % 2 and s.get(13, y) is None else None   # the spine, its knobs facing the eye
        blob(s, 11.6, 15.6, 1.5, 1.3, B, 0); blob(s, 16.6, 15.6, 1.4, 1.2, B, 1)                          # the shoulder blades
        s.p(11, 15, B[0]); s.p(16, 16, B[3])
        band(s, [(14, 23), (15, 23), (14, 24), (15, 24), (14, 25)], B, 1)                                # the sacrum between the hip bones
        turn(s)
    def mb_ghoul(s):
        G = GHL; T = polypts([(10, 14.5), (17.5, 13.5), (19, 17), (17.5, 22), (12, 23), (10, 19)])
        repaint(s, inside(T, lambda x, y: y < 22), T, G); blob(s, 11.6, 15, 2.2, 2.0, G)                 # the bowed back, its hump over the shoulders
        for y in range(14, 22): s.p(13, y, G[0] if y % 2 else G[2])                                      # the spine's knobs standing out
        s.line(15, 15, 17, 18, G[2]); s.line(11, 17, 12, 19, G[2])                                        # the shoulder blades jutting
        turn(s)
    def mb_robe(R, trim):
        def f(s):
            body = polypts([(10, 14), (18, 14), (19, 21), (20.5, 33.5), (17, 34.6), (12, 34.6), (8.5, 33.5), (9.5, 22)])
            repaint(s, inside(body, lambda x, y: 11 <= x <= 17 and 15 <= y <= 32 and y != 21), body, R, 0, (.32, .7))   # the stole and the belt's end gone: the robe's back
            for y in range(18, 33): s.p(14, y, R[2] if y % 3 else R[1])                                   # its back seam
            for (x0, x1) in ((12, 11), (16, 17)): s.line(x0, 24, x1, 32, R[2])                             # folds falling from the belt
            band(s, [(x, 21) for x in range(10, 19)], HMP); s.p(14, 21, HMP[2])                           # the rope round the waist, no knot at the back
            M = polypts([(10, 13.5), (18.5, 13.5), (19.2, 16.5), (14, 18.6), (9.4, 16.5)]); band(s, M, R, -1)   # the mantle's back, to a point over the spine
            for (x, y) in M:
                if (x, y + 1) not in M: s.p(x, y, R[2])
            s.p(14, 18, trim[1])                                                                           # a tassel at its point
            turn(s)
        return f
    def mb_golem(s):
        G = STN; C = polypts([(6.5, 13), (21.5, 13), (19.5, 22.5), (9, 22.5)])
        repaint(s, inside(C, lambda x, y: 9 <= x <= 18 and 14 <= y <= 22), C, G)                          # a back of fitted stones (no rune heart)
        s.line(9, 16, 19, 16, G[2]); s.line(10, 19, 18, 19, G[3]); s.line(11, 22, 18, 22, G[3])          # the courses
        for (x, y0, y1) in ((12, 13, 15), (16, 13, 15), (14, 17, 18), (11, 20, 21), (17, 20, 21)): s.line(x, y0, x, y1, G[3])   # the joints, broken bond
        for (x, y) in ((10, 14), (15, 14), (13, 20)): s.p(x, y, G[0])
        for (x, y) in ((13, 13), (14, 13), (12, 17)): s.p(x, y, MSS[1])                                  # moss in the joints
        turn(s, near=19, far=9)
    def mb_myco(s):
        M = MYC; T = polypts([(10.5, 12), (17.5, 12), (18.5, 24), (16.5, 26), (11.5, 26), (9.5, 24)])
        repaint(s, inside(T, lambda x, y: 11 <= x <= 17 and y not in (17, 18, 19, 20, 21)), T, M, 0, (.34, .7))
        for x in (13, 16): s.line(x, 13, x, 16, M[2]); s.line(x, 22, x, 25, M[2])                         # the fibres at the back
        for (x, y) in ((11, 15), (14, 23), (17, 14)): lit_(s, x, y, '#d4f47a')                          # spore spots, others than in front
        turn(s)
    def mb_drowned(s):
        D = DRW; Sh = polypts([(10, 14), (18.5, 14), (18.8, 20), (18.4, 23.4), (10, 23.4)])
        repaint(s, inside(Sh, lambda x, y: 10 <= x <= 18 and y <= 23), Sh, SLC)                           # the shirt's back, whole, sodden
        for y in range(15, 23): s.p(14, y, SLC[2])
        for (x, y) in ((12, 19), (13, 20), (12, 21)): s.p(x, y, D[1])                                     # skin through a rent low on the back
        for (x, y) in ((11, 16), (16, 15), (17, 21)): s.p(x, y, '#d8d4c4')                               # barnacles
        for (x, y) in ((15, 17), (15, 18), (16, 19)): s.p(x, y, KLP[1] if y % 2 else KLP[2])              # weed caught on it
        turn(s)
    def mb_fey(s):
        L = LEAF; P = polypts([(9.5, 13.5), (18.2, 13.5), (18.6, 16), (18.4, 22), (17.6, 26.4), (14, 27.4), (9.4, 27.6), (8.4, 22), (9, 17)])
        P = [(x, y) for (x, y) in P if x <= 18]
        band(s, P, L, 0, (.3, .62)); Ps = set(P)
        for p in P: s.no.discard(p)
        for (x, y) in P:                                                                                    # the mantle of leaves whole over the back, each leaf's lower edge shaded
            if (x + 2*y) % 5 == 0 and (x, y + 1) in Ps: s.p(x, y + 1, L[min(3, L.index(s.get(x, y)) + 1)] if s.get(x, y) in L else L[2])
        for (x, y) in ((9, 27), (11, 28), (13, 27), (15, 28), (17, 27)): s.p(x, y, L[2 + (x % 2)])          # its ragged hem
        for (x, y) in ((10, 14), (12, 14), (15, 14), (17, 14)): s.p(x, y, L[0])
        turn(s)
    def mb_demon(s):
        D = DMN; T = polypts([(9.5, 13.5), (19, 13.5), (18.5, 19), (16.5, 24), (12, 24), (10, 19)])
        repaint(s, inside(T, lambda x, y: y <= 22), T, D)                                                 # the broad back, no ember-cracked chest
        for y in range(15, 23): s.p(14, y, D[2])                                                          # the groove of the spine
        s.line(11, 16, 12, 18, D[2]); s.line(16, 16, 17, 18, D[2]); s.p(11, 15, D[0]); s.p(16, 15, D[1])   # the shoulder blades
        for (x0, y0, x1, y1) in ((11, 19, 12, 21), (16, 14, 17, 16)):
            s.line(x0, y0, x1, y1, EMB[2]); [s.no.add((x, y)) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1)]
        lit_(s, 12, 20, EMB[1])
        limb(s, 14, 23.4, 11.5, 25.4, .7, D, 0); limb(s, 11.5, 25.4, 9.5, 24.5, .6, D, 0)                # the tail's root at the base of the spine
        turn(s)
    def mb_wight(s):
        C = FCL; P = polypts([(9.4, 13.6), (18.4, 13.6), (18.8, 20), (18.4, 29), (15, 31.4), (10.5, 31.6), (7.5, 33.5), (6.5, 27), (9, 20)])
        P = [(x, y) for (x, y) in P if x <= 18]
        band(s, P, C, 0); Ps = set(P)
        for p in P: s.no.discard(p)
        for (x0, x1) in ((11, 10), (14, 14), (16, 17)): s.line(x0, 17, x1, 30, C[2])                      # the burial cloak over the back, its folds
        for (x, y) in Ps:
            if (x, y + 1) not in Ps: s.p(x, y, C[3] if x % 2 else C[2])                                   # torn at the hem
        for x in range(10, 18): s.p(x, 14, C[0] if x < 14 else C[1])                                      # gathered at the shoulders
        for (x, y) in ((12, 16), (16, 19), (11, 24)): s.p(x, y, FRS[1])                                  # rime on the cloth
        blob(s, 18.6, 14.8, 1.8, 1.4, MAIL, 1)                                                            # the mail pauldron on the far side
        turn(s)
    def mb_bark(s):
        R = BRK; T = polypts([(10.5, 13), (18, 13), (18.8, 20), (17, 26), (11.5, 26), (9.8, 20)])
        repaint(s, inside(T, lambda x, y: 11 <= x <= 17), T, R, 0, (.34, .7))
        for x in (13, 15): s.line(x, 14, x + (1 if x < 14 else -1), 25, R[2])                             # the grain of its back
        s.p(16, 20, R[3]); s.p(16, 21, R[2])                                                              # a knot
        for (x, y) in ((12, 13), (13, 13), (16, 14), (11, 18), (17, 24)): s.p(x, y, MSS[1] if (x + y) % 2 else MSS[0])
        for (x, y, c) in ((12, 22, GRN_E[2]), (12, 23, GRN_E[3])): lit_(s, x, y, c)                       # sap-light in a crack
        turn(s)
    def mb_bound(kind):
        def f(s):
            R, E = {'flame': (FLM, FIRE_E), 'frost': (FRS, ICE_E), 'storm': (STM, BOLT_E)}[kind]
            P = [(x, y) for (x, y) in pix(s, lambda x, y, c: 13 <= y <= 34 and 10 <= x <= 18 and y != 22 and rampOf(c) is not None and rampOf(c)[0] != IRN or (x, y) in s.no and 10 <= x <= 18 and 14 <= y <= 30)]
            whole = pix(s, lambda x, y, c: 13 <= y <= 34 and 9 <= x <= 19 and y != 22)
            repaint(s, P, whole, R, 0, (.3, .66))                                                         # its back: the element, the light inside seen only faint
            if kind == 'flame':
                for (x, y) in ((12, 18), (16, 24), (13, 29), (11, 20)): s.p(x, y, R[2])                   # tongues
                for (x, y) in ((14, 16), (14, 27)): lit_(s, x, y, E[2])
            elif kind == 'frost':
                for (x0, y0, x1, y1) in ((16, 15, 14, 21), (11, 18, 13, 24), (16, 26, 13, 31)): s.line(x0, y0, x1, y1, R[2])   # facets
                lit_(s, 14, 24, E[2])
            else:
                for (x, y) in ((15, 16), (15, 17), (14, 18), (15, 19), (16, 20)): lit_(s, x, y, E[2])     # a fainter crack of lightning
                for (x, y) in ((11, 17), (17, 26), (13, 28)): s.p(x, y, R[2])
            band(s, [(x, 22) for x in range(10, 19)], IRN, 1); s.p(14, 22, IRN[2])                       # the girdle round its back
            for (x, y) in ((14, 23), (14, 24)): s.p(x, y, R[1])                                         # (the front's chain end)
            for (x, y) in ((13, 23), (12, 24), (12, 25)): s.p(x, y, IRN[2])                               # the broken chain hangs behind too
            turn(s)
        return f
    def mb_troll(s):
        R = TRL; T = polypts([(8, 12.5), (20, 12.5), (21.5, 18), (19.6, 25.6), (9.6, 25.6), (7.4, 18)])
        repaint(s, inside(T, lambda x, y: 9 <= x <= 18 and 13 <= y <= 23), T, R, 0, (.3, .66))            # the broad warty back, no belly
        blob(s, 11, 14, 3.4, 2.4, R)                                                                      # the hump of the shoulders
        for y in range(15, 23): s.p(14, y, R[2] if y % 2 else R[1])
        for (x, y) in ((11, 18), (16, 20), (12, 22), (17, 15)): s.p(x, y, R[2])                          # warts
        s.line(15, 17, 18, 15, '#8a5a50'); s.line(15, 18, 18, 16, R[3])                                   # a scar across the back
        turn(s, near=19, far=9)
    def mb_giant(s):
        R = GSK; T = polypts([(8.6, 13), (20, 13), (20.6, 19), (19, 25.6), (10, 25.6), (8.4, 19)])
        repaint(s, inside(T, lambda x, y: 9 <= x <= 19 and 13 <= y <= 23), T, R, 0, (.3, .66))
        for y in range(15, 23): s.p(14, y, R[2])                                                          # the spine's groove
        s.line(11, 15, 12, 17, R[2]); s.line(17, 15, 16, 17, R[2])
        poly(s, [(15, 12.4), (20, 12.6), (20.4, 15.6), (17.4, 19), (14.6, 15.6)], GFR, 1)                # the fur over the shoulder (the other side from behind)
        for (x0, y0, x1, y1) in ((18, 17, 10, 24), (19, 17, 11, 24)): s.line(x0, y0, x1, y1, LEATH[1 + (x0 - 18)])   # the strap across the back the other way
        for (x, y) in ((11, 16), (16, 21), (12, 19)): s.p(x, y, '#5a7ab0')                               # woad
        turn(s, near=19, far=9)
    def mb_gloom(s):
        R = GLM; T = polypts([(10.5, 14), (18, 14), (18.6, 20), (17, 25), (11.4, 25), (10, 20)])
        repaint(s, inside(T, lambda x, y: 11 <= x <= 17 and 18 <= y <= 21), T, R)
        spine(s, 14, 18, 21, R)
        M = polypts([(10, 13.6), (18.6, 13.6), (19, 18.6), (14.4, 20.4), (9.6, 18.4)]); band(s, M, CHB, 0)   # the chitin mantle, longer at the back
        for x in (11, 14, 17): s.line(x, 14, x, 19, CHB[2])
        for (x, y) in M: s.no.discard((x, y))
        lit_(s, 12, 21, GRN_E[2])
        turn(s)
    def mb_crone(s):
        F = CRF; P = polypts([(9, 14), (18.6, 14), (20.6, 22), (21, 33.6), (17, 34.6), (12, 34.6), (7.6, 33.6), (7.4, 22)])
        repaint(s, inside(P, lambda x, y: 9 <= x <= 18 and 14 <= y <= 33), P, F, 0, (.3, .66))             # the cloak of feathers over the back
        Ps = set(P)
        for (x, y) in P:
            if 9 <= x <= 18 and 14 <= y <= 32 and (x + 3*y) % 4 == 1 and (x, y + 1) in Ps and s.get(x, y) in F: s.p(x, y + 1, F[min(3, F.index(s.get(x, y)) + 1)])
        C = polypts([(9.4, 13.6), (18.6, 13.6), (19.2, 17.4), (14, 19.6), (9, 17.4)]); band(s, C, F, -1)   # the collar falling to a point
        for (x, y) in ((11, 16), (14, 18), (16, 15)): s.p(x, y, '#a8a8c8')
        turn(s, near=19, far=9)
    def mb_mother(s):
        R = WRT; P = polypts([(10, 14), (18.6, 14), (19.6, 22), (18, 28), (16, 33), (14, 34.4), (12, 32), (10.6, 27), (9, 21)])
        repaint(s, inside(P, lambda x, y: 11 <= x <= 18 and 15 <= y <= 30), P, R, 0, (.32, .66))
        for (x, y) in ((12, 18), (16, 24), (13, 28), (17, 18)): s.p(x, y, R[2])                           # the mist's folds
        for (x, y) in ((15, 21), (12, 25)): lit_(s, x, y, '#e8fcff')                                     # the lights inside, fewer from behind
        turn(s)
    def mb_pale(s):
        R = PALE; T = polypts([(10.5, 14.4), (18.4, 13.6), (19, 19), (17, 24.6), (11.6, 25), (10, 19.6)])
        repaint(s, inside(T, lambda x, y: y <= 22), T, R)
        spine(s, 14, 15, 22, R); s.line(11, 16, 12, 18, R[2]); s.line(17, 16, 16, 18, R[2])                # the knobbed spine of a hunched back, the blades
        turn(s)
    def mb_husk(s):
        R = GBARK; T = polypts([(10, 12.6), (18.6, 12.4), (19.4, 20), (17.6, 26), (11, 26), (9.4, 20)])
        repaint(s, inside(T, lambda x, y: 11 <= x <= 18 and 13 <= y <= 25), T, R, 0, (.34, .7))           # its back is whole bark: the hollow is in front
        for x in (12, 15): s.line(x, 13, x + (1 if x < 14 else -1), 25, R[2])
        for (x, y) in ((11, 15), (17, 18), (13, 22), (16, 13), (12, 19)): s.p(x, y, ROTF[(x + y) % 3])
        s.p(16, 21, ROT_E[3]); s.no.add((16, 21))                                                         # the rot showing through a crack
        turn(s)
    def mb_rime(s):
        R = SNOW; T = polypts([(9.6, 13), (19.2, 12.6), (20, 20), (18, 26), (11, 26), (9, 20)])
        repaint(s, inside(T, lambda x, y: 10 <= x <= 19 and 13 <= y <= 25), T, R, 0, (.34, .7))
        for (x0, y0, x1, y1) in ((10, 17, 18, 16), (11, 22, 19, 21)): s.line(x0, y0, x1, y1, R[2])       # wind-streaks
        for (x, y) in ((12, 15), (17, 19), (14, 24)): s.p(x, y, ICEB[1])
        turn(s, near=19, far=9)
    BACKS.update({'mb_undead_skel': mb_skel, 'mb_undead_ghoul': mb_ghoul, 'mb_cultist_red': mb_robe(RBR, GLD), 'mb_cultist_black': mb_robe(RBK, RBR),
                  'mb_construct_golem': mb_golem, 'mb_fungal_myco': mb_myco, 'mb_drowned_body': mb_drowned, 'mb_fey_body': mb_fey, 'mb_demon_body': mb_demon,
                  'mb_barrow_wight': mb_wight, 'mb_sylvan_bark': mb_bark, 'mb_bound_flame': mb_bound('flame'), 'mb_bound_frost': mb_bound('frost'), 'mb_bound_storm': mb_bound('storm'),
                  'mb_troll_body': mb_troll, 'mb_giant_body': mb_giant, 'mb_gloom_body': mb_gloom, 'mb_crone_body': mb_crone, 'mb_wraith_mother': mb_mother,
                  'mb_lightless_pale': mb_pale, 'mb_blight_husk': mb_husk, 'mb_rime_shape': mb_rime})
    # ------------------------------------------------------------------ the great forms (36 x 46, feet at 17,44) and the M1 crypt's three
    zone = lambda P: set(polypts(P))
    seg_ = lambda *a: set(segpts(*a))
    oval = lambda cx, cy, rx, ry: set(ellpts(cx, cy, rx, ry))
    def lighter(s, pts): nudge(s, [p for p in pts if s.get(*p) is not None], -1)
    def darker(s, pts): nudge(s, [p for p in pts if s.get(*p) is not None], 1)
    def chain(*limbs): return set().union(*[seg_(*l) for l in limbs])
    def feathered(s, P, F, m=4, k=3):
        Ps = set(P)
        for (x, y) in P:
            if (x + k*y) % m == 1 and (x, y + 1) in Ps and s.get(x, y) in F: s.p(x, y + 1, F[min(3, F.index(s.get(x, y)) + 1)])
    def tatter(s, P, R):
        Ps = set(P)
        for (x, y) in Ps:
            if (x, y + 1) not in Ps: s.p(x, y, R[3] if x % 2 else R[2])
    def cloak(s, poly_, R, folds=(), k=0):
        P = zone(poly_); band(s, P, R, k)
        for p in P: s.no.discard(p)
        for (x0, y0, x1, y1) in folds: s.line(x0, y0, x1, y1, R[2])
        tatter(s, P, R); return P
    def g_lich(s):
        headback(s, cover_=BN, keep=[HRN, RVI], rows=(0, 13), face=(19, 6), cols=(13, 24), extra=lambda s, R, M: (on(s, M, [(17, 5), (18, 6), (19, 5), (20, 6)], R[2]), on(s, M, [(x, 11) for x in range(16, 22)], R[2])))
        for x in (16, 18, 20): s.p(x, 3, BN[0]); s.p(x, 2, BN[1])                                         # the crown of bone, round the back
        robe = zone([(11, 12), (25, 12), (27.5, 30), (29, 42.6), (6.5, 42.6), (8.5, 30)])
        repaint(s, [p for p in zone([(15, 13), (21.5, 13), (21, 25), (15, 25)]) if s.get(*p) is not None and rampOf(s.get(*p)) is None or rampOf(s.get(*p)) and rampOf(s.get(*p))[0] == BN or s.get(*p) == DARK], robe, RVI, 0, (.3, .68))   # the robe closed at the back
        for y in range(14, 41): s.p(18, y, RVI[2] if y % 3 else RVI[1]) if s.get(18, y) in RVI else None   # its back seam
        lighter(s, zone([(9, 13), (13, 12), (10, 30), (8.5, 34)])); darker(s, zone([(23, 13), (26, 13), (29.4, 21.5), (27.4, 23)]))
    def g_knight(s):
        headback(s, cover_=IRN, keep=[HRN], rows=(0, 12), face=(14, 4), cols=(12, 24), extra=lambda s, R, M: (on(s, M, [(15, 3), (21, 3), (15, 10), (21, 10), (18, 10)], R[2]), on(s, M, [(x, 11) for x in range(14, 23)], R[3])))
        P = cloak(s, [(10.5, 13.5), (25.5, 13.5), (26, 26), (25, 37), (21, 36), (18, 38.4), (15, 36), (11, 37.4), (10, 26)], CRM, ((14, 18, 13, 36), (18, 17, 18, 37), (22, 18, 23, 35)))   # the crimson cape over the back
        blob(s, 10.5, 14.5, 4.0, 3.2, IRN, 0); blob(s, 25.5, 14.5, 4.0, 3.2, IRN, 1)                       # the great pauldrons over it
        for x in (8, 11, 23, 26): s.p(x, 16, IRN[3])
        lighter(s, zone([(8, 16), (11, 16), (11, 26), (8, 26)]) | oval(9.5, 27.5, 2, 1.8)); darker(s, zone([(24, 15), (27, 15), (30.6, 22), (28.4, 24)]) | oval(30, 23.5, 1.8, 1.6))
        lighter(s, {(x, y) for x in range(11, 18) for y in range(38, 43)}); darker(s, {(x, y) for x in range(18, 26) for y in range(38, 43)})
    def g_ghoulking(s):
        G = GHL
        headback(s, cover_=G, keep=[GLD], rows=(5, 17), face=(23, 10), cols=(17, 30), kill=lambda x, y, c: x >= 23 and 13 <= y <= 16 or c == DARK or (x, y) in s.no,
                 extra=lambda s, R, M: on(s, M, [(19, 8), (20, 7), (21, 8), (22, 6), (23, 8), (24, 7), (25, 8)], BN[1]))   # the crown of finger bones round the back of the head
        T = zone([(7, 18), (12, 10), (22, 9.5), (28, 15), (27, 26), (22, 31), (12, 31), (8, 26)])
        repaint(s, [p for p in T if 15 <= p[0] <= 26 and 17 <= p[1] <= 25], T, G, 0, (.3, .68))           # no ribs: the vast back
        blob(s, 13, 13, 5.5, 4.2, G)
        for i, y in enumerate(range(11, 26, 2)): s.p(13 + i//2, y, G[0]); s.p(13 + i//2, y + 1, G[2])         # the spine's knobs down the hump
        s.line(17, 14, 20, 18, G[2]); s.line(9, 17, 10, 21, G[2])
        lighter(s, chain((8, 15, 5, 26, 2.0), (5, 26, 5, 37, 1.6), (13, 31, 10, 37, 2.0), (10, 37, 12, 42, 1.6))); darker(s, chain((26, 17, 29, 26, 2.0), (29, 26, 29, 33, 1.6), (22, 31, 24, 37, 2.0), (24, 37, 22, 42, 1.6)))
    def g_robed(R, trim, hoodR, near, horns=False, mask=False, tome=False):
        def f(s):
            headback(s, cover_=hoodR, keep=[HRN], rows=(0, 14), face=(18, 5), cols=(12, 25), kill=lambda x, y, c: x >= 18 and 5 <= y <= 13,
                     extra=lambda s, Rh, M: (seam(s, M, 18, 3, 13, Rh[2], Rh[1]), on(s, M, [(15, 2), (16, 3)], Rh[0]), under(s, M, Rh[3]), on(s, M, [(x, 8) for x in range(13, 25)], GLD[2]) if mask else None))
            robe = zone([(11, 13), (25, 13), (27, 28), (29.5, 42.6), (6, 42.6), (8.6, 28)])
            repaint(s, [p for p in robe if 16 <= p[0] <= 20 and 21 <= p[1] <= 40 and p[1] != 25 or p in ((16, 26), (16, 27), (15, 28))], robe, R, 0, (.3, .68))   # no stole, no rope's end
            for y in range(22, 41): s.p(18, y, R[2] if y % 3 else R[1])                                    # the back seam
            for x in range(9, 28): s.p(x, 18 + (abs(x - 18) < 5) + (abs(x - 18) < 2) + (abs(x - 18) < 1), trim[1] if x % 2 else trim[0])   # the mantle's embroidered edge, to a point at the back
            band(s, [(x, 25) for x in range(9, 27)], HMP)
            if tome:
                T = zone([(26, 16), (33.4, 15), (34, 20.4), (26.6, 21.6)])
                band(s, T, ['#9a3a3a', '#6c2430', '#481a28', '#2e1420'], 1)                                 # the tome's back board, held up before her
                for p in T: s.no.discard(p)
                s.line(30, 15, 30, 21, '#2e1420')
            lighter(s, zone([(9, 14), (13, 13), (11.5, 30), (8, 32)])); darker(s, zone(near))
        return f
    def g_headsman(s):
        headback(s, cover_=RBK, rows=(0, 14), face=(18, 4), cols=(10, 26), kill=lambda x, y, c: x >= 18 and 4 <= y <= 13,
                 extra=lambda s, R, M: (seam(s, M, 18, 2, 13, R[2], R[1]), under(s, M, R[3]), on(s, M, [(x, 8) for x in range(12, 25)], GLD[2])))   # the hood; the mask's cord
        chest = zone([(10.5, 12.5), (25.5, 12.5), (24, 27), (12, 27)])
        apron = zone([(12.5, 19), (23.5, 19), (25, 36), (11, 36)]) | {(x, 37) for x in range(11, 26)}
        repaint(s, [p for p in chest if p[1] < 27], chest, ASH)                                            # the bare back to the belt
        for y in range(14, 26): s.p(18, y, ASH[2])
        s.line(13, 16, 15, 19, ASH[2]); s.line(23, 16, 21, 19, ASH[2])
        legs = [zone([(x0, 28), (x0 + 5, 28), (x0 + 4.6, 39), (x0 + .4, 39)]) for x0 in (12, 19)]
        for p in apron:
            if p[1] >= 28 and s.get(*p) is not None and not any(p in L for L in legs): clear(s, [p])     # no apron from behind: the legs
        band(s, legs[0], RBK, 0); band(s, legs[1], RBK, 1)
        band(s, [(x, 27) for x in range(11, 26)], LEATH, 2); s.p(18, 27, LEATH[0]); s.p(17, 28, LEATH[1]); s.p(19, 28, LEATH[2])   # its strings tied in a bow
        lighter(s, chain((10, 15, 8, 23, 1.8), (8, 23, 9, 30, 1.5)) | oval(9, 31, 1.8, 1.5)); darker(s, chain((26, 15, 28, 22, 1.8), (28, 22, 28.5, 27, 1.5)) | oval(28.6, 27.6, 1.8, 1.5))
    def g_fey(s):
        headback(s, cover_=HAIRB, keep=[HRN, LEAF], rows=(0, 14), face=(19, 7), cols=(13, 24), extra=lambda s, R, M: strands(s, M, R, (16, 18, 20), 8, 13))
        poly(s, [(16, 9), (12, 6.4), (16, 11)], FEYS, 0)                                                   # the ear on the near side
        P = zone([(10, 12), (26, 12), (27, 20), (29, 34), (31, 42.6), (5, 42.6), (7, 34), (9, 20)])
        band(s, P, FEYR, 0, (.3, .64))
        for p in P: s.no.discard(p)
        feathered(s, P, FEYR, 5, 2)
        for x in range(5, 32, 2): s.p(x, 43 if x < 12 or x > 24 else 42, FEYR[3])                         # the mantle closed over the back to the ground
        for (x, y) in ((10, 24), (24, 30), (15, 37), (21, 19)): lit_(s, x, y, '#ffe08a' if (x + y) % 2 else '#c8fff0')
        poly(s, [(9, 14), (12, 13), (10.5, 26), (8, 27)], FEYR, 0); poly(s, [(24, 13.5), (27, 13.5), (29.6, 21.5), (27.6, 23)], FEYR, 2)   # the sleeves, turned
    def g_demon(s):
        D = DMN
        headback(s, cover_=D, keep=[DMK], rows=(0, 13), face=(19, 7), cols=(12, 24), extra=lambda s, R, M: on(s, M, [(18, 10), (18, 11), (18, 12)], R[2]))
        T = zone([(10, 12), (26, 12), (25, 19), (22, 29), (14, 29), (11, 19)])
        repaint(s, [p for p in T if p[1] <= 27], T, D, 0, (.3, .66))
        for y in range(14, 28): s.p(18, y, D[2])                                                          # the spine's groove
        s.line(13, 15, 15, 19, D[2]); s.line(23, 15, 21, 19, D[2])                                        # the blades, where the wings grow
        for (x0, y0, x1, y1) in ((14, 15, 9, 14), (22, 15, 26, 14)): s.line(x0, y0, x1, y1, DMK[1])
        for (x0, y0, x1, y1) in ((15, 21, 16, 24), (20, 17, 21, 20)):
            s.line(x0, y0, x1, y1, EMB[2]); [s.no.add((x, y)) for x in range(min(x0, x1), max(x0, x1) + 1) for y in range(min(y0, y1), max(y0, y1) + 1)]
        limb(s, 18, 28.4, 14, 30, .8, D, 0)                                                               # the tail's root
        lighter(s, zone([(9, 14), (3, 6), (0, 9), (1, 18), (4, 24), (9, 22)]) | chain((9, 15, 7, 23, 1.8), (7, 23, 8, 29, 1.4), (14, 29, 11, 34, 2.2), (11, 34, 13.5, 38, 1.4)))
        darker(s, chain((27, 15, 29, 22, 1.8), (29, 22, 29, 27, 1.4), (21, 29, 23, 34, 2.2), (23, 34, 21, 38, 1.4)))
    def g_captain(s):
        D = DRW
        headback(s, cover_=KLP, keep=[COAT, BRS], rows=(5, 14), face=(19, 8), cols=(14, 24), extra=lambda s, R, M: strands(s, M, R, (15, 17, 19, 21), 7, 13))   # weed for hair under the hat
        C = zone([(10, 13), (26, 13), (27, 26), (28.5, 37), (7.5, 37), (9, 26)])
        repaint(s, [p for p in C if 14 <= p[0] <= 22 and 14 <= p[1] <= 37 and p[1] != 27] + [p for p in zone([(13.5, 30), (22.5, 30), (22.8, 36.4), (13.2, 36.4)])], C, COAT, 0, (.3, .66))   # the coat's back, its skirts closed
        Cs = C | zone([(13.5, 30), (22.5, 30), (22.8, 36.4), (13.2, 36.4)])
        for (x, y) in list(Cs):
            if s.get(x, y) is None and 13 <= x <= 23 and 30 <= y <= 36: s.p(x, y, COAT[1])
        for y in range(14, 27): s.p(18, y, COAT[2])                                                       # the back seam
        for y in range(28, 37): s.p(18, y, COAT[3])                                                       # the vent
        s.p(15, 28, BRS[1]); s.p(21, 28, BRS[1])                                                          # two buttons over the vent
        band(s, [(x, 27) for x in range(10, 27)], LEATH, 1)
        for (x, y) in ((12, 22), (23, 18), (16, 33)): s.p(x, y, '#d8d4c4')
        lighter(s, zone([(8, 15), (11, 15), (10.6, 27), (8, 27)])); darker(s, zone([(24, 14.5), (27, 14.5), (30, 21), (28, 22.5)]))
    def g_gravecaller(s):
        headback(s, cover_=RVI, rows=(0, 12), face=(15, 4), cols=(8, 22), kill=lambda x, y, c: x >= 15 and 4 <= y <= 11,
                 extra=lambda s, R, M: (seam(s, M, 15, 1, 11, R[2], R[1]), under(s, M, R[3]), on(s, M, [(12, 1), (13, 2)], R[0])))
        for y in range(13, 38): s.p(15, y, RVI[2] if y % 3 else RVI[1]) if s.get(15, y) in RVI else None
        lighter(s, zone([(7, 12), (11, 11), (9, 26), (6.5, 28)])); darker(s, zone([(20, 12), (23, 12), (25.6, 18.5), (23.6, 20)]))
    def g_sentinel(s):
        headback(s, cover_=DMK, keep=[HRN], rows=(0, 11), face=(13, 4), cols=(11, 23), extra=lambda s, R, M: (on(s, M, [(14, 3), (20, 3), (14, 9), (20, 9)], R[0]), on(s, M, [(x, 10) for x in range(13, 22)], R[2])))
        BP = zone([(9, 11), (25, 11), (23.5, 24), (10.5, 24)])
        repaint(s, [p for p in BP if (p in s.no) or s.get(*p) in EMB], BP, DMK)                          # the backplate, unbroken
        for y in range(12, 24): s.p(17, y, DMK[2])
        Sh = zone([(2, 13), (10, 13), (10, 30), (6, 34), (2, 30)])
        band(s, Sh, WD, 0, (.3, .7))                                                                       # the tower shield seen from its inside: planks and straps
        for p in Sh: s.no.discard(p)
        for x in (4, 7): s.line(x, 14, x, 31, WD[2])
        for y in (18, 26): s.line(3, y, 9, y, LEATH[1]); s.p(6, y, IRN[1])
        darker(s, zone([(23, 13), (26, 13), (28.6, 20.6), (26.6, 22)]))
        lighter(s, {(x, y) for x in range(10, 17) for y in range(27, 39)}); darker(s, {(x, y) for x in range(17, 25) for y in range(27, 39)})
    def g_warden(s):
        headback(s, cover_=BN, rows=(0, 12), face=(16, 6), cols=(11, 21), extra=lambda s, R, M: (on(s, M, [(14, 5), (15, 6), (16, 5), (17, 6)], R[2]), on(s, M, [(x, 10) for x in range(13, 19)], R[2])))
        for x in (12, 14, 16, 18): s.p(x, 3, BN[0]); s.p(x, 2, BN[1])
        s.line(12, 4, 18, 4, GLD[2])
        cloak(s, [(8.6, 11.4), (21, 11.4), (21.4, 24), (20.6, 34), (17, 33), (14, 35.4), (11, 34), (8, 35), (7.4, 24)], CRM, ((11, 15, 10, 33), (15, 14, 15, 34), (18, 15, 19, 32)))   # the cape over the back
        blob(s, 9, 12.5, 1.8, 1.4, BN, 0); blob(s, 21, 12.5, 1.8, 1.4, BN, 1)                            # the shoulders' ends over it
        lighter(s, {(x, y) for x in range(9, 15) for y in range(35, 40)}); darker(s, {(x, y) for x in range(16, 22) for y in range(35, 40)})
    def g_bloom(s):
        for p in [(15, 15), (20, 15)] + [(x, 17) for x in range(16, 20)]: s.p(*p, MYC[2]); s.no.discard(p)   # no face under the gills from behind
        repaint(s, oval(17.5, 15.5, 5.0, 2.6), oval(17.5, 15.5, 5.0, 2.6), MYC, 1)
        C = [p for p in pix(s, lambda x, y, c: y <= 11) if s.get(*p) in CAPR or s.get(*p) in ('#fff4e8', '#ecd8cc', '#e0c8bc')]
        band(s, C, CAPR, 0); Cs = set(C)
        for (x, y) in ((7, 7), (13, 4), (20, 3), (26, 5), (10, 9), (17, 7), (29, 8), (22, 9)):
            if (x, y) in Cs: s.p(x, y, '#fff4e8' if y < 7 else '#ecd8cc'); s.p(x + 1, y, '#e0c8bc') if (x + 1, y) in Cs else None
        S2 = zone([(13.5, 14), (21.5, 14), (23.5, 28), (22.5, 36), (12.5, 36), (11.5, 28)])
        repaint(s, [p for p in S2 if p[1] >= 18 and p[1] not in (21, 22, 23, 24, 25)], S2, MYC, 0, (.32, .68))
        for (x, y0) in ((15, 26), (19, 26)): s.line(x, y0, x, 35, MYC[2])
        lighter(s, chain((11, 19, 6, 30, .7), (6, 30, 4, 34, .5))); darker(s, chain((24, 19, 29, 28, .7), (29, 28, 31, 32, .5)))
    def g_colossus(s):
        G = STN
        headback(s, cover_=G, rows=(5, 13), face=(14, 8), cols=(13, 23), extra=lambda s, R, M: (seam(s, M, 18, 6, 13, R[3]), on(s, M, [(x, 10) for x in range(14, 23)], R[2])))
        C = zone([(5, 12.5), (31, 12.5), (27, 30.5), (10, 30.5)])
        repaint(s, [p for p in C if 11 <= p[0] <= 25 and 14 <= p[1] <= 30 and s.get(*p) not in MSS], C, G, 0, (.3, .66))
        for y in (17, 22, 27): s.line(10 + (y - 17)//3, y, 26 - (y - 17)//3, y, G[2])                    # the courses of its back
        for (x, y0, y1) in ((14, 13, 16), (21, 13, 16), (17, 18, 21), (12, 23, 26), (24, 23, 26), (18, 28, 30)): s.line(x, y0, x, y1, G[3])
        for (x, y) in ((15, 19), (16, 13), (22, 24)): s.p(x, y, MSS[1])
        lighter(s, zone([(3, 18), (9, 18), (9, 30), (3, 30)]) | oval(5.8, 33.6, 4.0, 3.4)); darker(s, zone([(27, 18), (33, 18), (33, 30), (27, 30)]) | oval(30.2, 33.6, 4.0, 3.4))
    def g_thane(s):
        W = WIG; HW = ['#e8ecf0', '#c8ccd0', '#9aa0a8', '#6a707a']
        headback(s, cover_=HW, keep=[GLD], rows=(0, 16), face=(19, 7), cols=(13, 24), kill=lambda x, y, c: c == '#c8ccd0' or (x, y) in s.no,
                 extra=lambda s, R, M: strands(s, M, R, (15, 17, 19, 21), 7, 15))                         # long white hair down the back of the head
        for p in [(24, 11), (25, 11), (26, 10), (27, 11), (26, 12), (28, 10)]: clear(s, [p])                # (the breath is before the face)
        cloak(s, [(10.5, 13), (25.5, 13), (26, 28), (25, 40), (19, 41.6), (12, 41), (10, 28)], FCL, ((14, 18, 13, 39), (18, 17, 18, 40), (22, 18, 23, 39)))   # the royal burial cloak over the back
        for (x, y) in ((13, 20), (22, 30), (16, 35)): s.p(x, y, FRS[1])
        blob(s, 11, 14.6, 3.0, 2.2, IRN, 0); blob(s, 25, 14.6, 3.0, 2.2, IRN, 1)
        lighter(s, chain((10, 16, 8, 24, 1.0), (8, 24, 9, 30, .9))); darker(s, chain((24, 15, 27, 23, 1.0)))
    def g_elder(s):
        R = BRK
        headback(s, cover_=R, keep=[LEAF], rows=(2, 13), face=(14, 7), cols=(11, 25), extra=lambda s, Rh, M: [s.line(x, 5, x, 12, Rh[2]) for x in (15, 18, 21)])
        T = zone([(10, 13), (26, 13), (27.6, 22), (25, 33), (11, 33), (8.6, 22)])
        repaint(s, [p for p in T if 11 <= p[0] <= 25], T, R, 0, (.32, .68))
        for x in (13, 17, 20, 23): s.line(x, 14, x + (1 if x < 18 else -1), 32, R[2])
        s.p(21, 26, R[3]); s.p(21, 27, R[3])
        for (x, y) in ((13, 13), (15, 14), (23, 14), (12, 20), (24, 25), (16, 30)): s.p(x, y, MSS[(x + y) % 3])
        for (x, y, c) in ((14, 23, GRN_E[2]), (14, 24, GRN_E[3])): lit_(s, x, y, c)
        lighter(s, chain((10, 15, 5, 24, 1.3), (5, 24, 5.6, 32, 1.1), (14, 32, 10.6, 40, 1.9))); darker(s, chain((26, 15, 30, 22, 1.3), (30, 22, 29.4, 28, 1.1), (21, 32, 24, 40, 1.9)))
    def g_unbound(s):
        # from behind its sides change places: the ice on the left, the fire on the right
        for (x, y) in pix(s):
            c = s.a[y][x]; r = rampOf(c)
            if (x, y) in s.no:
                for A_, B_ in ((FIRE_E, ICE_E), (ICE_E, FIRE_E)):
                    if c in A_: s.a[y][x] = B_[A_.index(c)]; break
            elif r and r[0] == FLM: s.a[y][x] = FRS[r[1]]
            elif r and r[0] == FRS: s.a[y][x] = FLM[r[1]]
        headback(s, cover_=STM, keep=[IRN], rows=(2, 11), face=(14, 6), cols=(12, 24), extra=lambda s, R, M: seam(s, M, 18, 3, 11, R[2]))
        s.p(17, 12, IRN[2]); s.p(19, 12, IRN[2])
        for (x, y) in ((17, 16), (18, 18), (17, 20), (18, 22)): s.p(x, y, STM[1]); s.no.discard((x, y))   # the seam's lightning fainter at its back
    def g_troll(s):
        R = TRL
        headback(s, cover_=R, rows=(3, 14), face=(20, 6), cols=(14, 28), kill=lambda x, y, c: c == DARK or (x, y) in s.no or (rampOf(c) and rampOf(c)[0] == BN),
                 extra=lambda s, Rh, M: on(s, M, [(16, 5), (17, 4), (18, 4), (19, 5), (15, 6), (18, 6), (20, 6)], '#d8d8d0'))   # thin white hair on the back of the head
        T = zone([(7, 12), (27, 12), (29, 21), (26, 33), (10, 33), (6.6, 21)])
        repaint(s, [p for p in T if 9 <= p[0] <= 26 and 14 <= p[1] <= 30], T, R, 0, (.3, .66))
        blob(s, 12, 13.6, 5.0, 3.4, R)                                                                      # the hump
        for i, y in enumerate(range(15, 30, 2)): s.p(17 + (i > 3), y, R[0]); s.p(17 + (i > 3), y + 1, R[2])
        for (x, y) in ((11, 19), (22, 24), (14, 27), (23, 16)): s.p(x, y, R[2])
        for (x, y) in ((9, 13), (13, 12), (20, 13), (24, 20), (12, 25)): s.p(x, y, MSS[(x + y) % 3])
        lighter(s, chain((9, 15, 4, 26, 2.0), (4, 26, 4.6, 35, 1.7), (13, 32, 11, 37, 2.2), (11, 37, 12, 42.4, 1.8))); darker(s, chain((26, 14, 30, 22, 1.8), (30, 22, 29, 27, 1.5), (22, 32, 24, 37, 2.2), (24, 37, 23, 42.4, 1.8)))
    def g_jarl(s):
        R = GSK
        headback(s, cover_=WHITEH, keep=[FURB], rows=(1, 16), face=(19, 6), cols=(13, 25), kill=lambda x, y, c: (x, y) in s.no,
                 extra=lambda s, Rh, M: (strands(s, M, Rh, (16, 18, 20, 22), 7, 15), on(s, M, [(17, 14), (17, 15), (21, 14), (21, 15)], FRS[2])))   # the white braids down his back
        poly(s, [(14, 4.6), (16, 3), (20, 2.6), (23, 4.4), (22, 6), (15, 6.4)], FURB, 0)                    # the bear's head worn as a cap, from behind
        H = zone([(8, 11.4), (26, 11.4), (25.6, 20), (22, 24), (18.6, 22.4), (14, 24.4), (9, 20)])
        band(s, H, FURB, 0)
        for (x, y) in H:
            if (x + y*2) % 3 == 0: s.p(x, y, FURB[2] if y > 14 else FURB[0])
        for (x, y) in ((10, 25), (11, 26), (25, 24), (24, 25)): s.p(x, y, FURB[2])                          # the hide's paws hanging
        repaint(s, [p for p in zone([(8.6, 12), (26.4, 12), (27, 20), (25, 31.6), (11, 31.6), (8.4, 20)]) if 24 <= p[1] <= 28], zone([(8.6, 12), (26.4, 12), (27, 20), (25, 31.6), (11, 31.6), (8.4, 20)]), R, 0, (.3, .66))
        for (x, y) in ((13, 26), (22, 27)): s.p(x, y, '#5a7ab0')
        lighter(s, chain((9, 15, 6, 24, 1.6), (6, 24, 6.6, 31, 1.4), (13.6, 31, 12.6, 36.6, 1.9))); darker(s, chain((21.6, 31, 22.6, 36.6, 1.9)))
    def g_seer(s):
        R = GLM
        headback(s, cover_=R, rows=(0, 13), face=(18, 8), cols=(13, 24), extra=lambda s, Rh, M: (on(s, M, [(x, 8) for x in range(14, 23)], CLOTH[2]), on(s, M, [(15, 9), (15, 10)], CLOTH[3])))
        body = zone([(8, 14), (28, 14), (30, 30), (32, 43), (4, 43), (6, 30)])
        P = [p for p in zone([(14, 13), (22, 13), (22, 26), (18, 28), (14, 26)]) if p[1] >= 14]
        repaint(s, P, body, CHB, 0, (.3, .66))                                                              # the chitin robe whole over her back
        for y in range(16, 28, 3):
            for x in range(14, 23, 3): s.p(x + (y % 2), y, CHB[2])
        darker(s, chain((26, 15, 29, 22, .8)))
    def g_rook(s):
        F = CRF
        headback(s, cover_=F, rows=(0, 13), face=(17, 6), cols=(10, 30), trim=lambda x, y: x >= 26 and 6 <= y <= 12, extra=lambda s, R, M: feathers(s, R, M))
        P = zone([(10, 13), (26, 13), (28, 24), (29, 42.6), (7, 42.6), (8, 24)])
        repaint(s, [p for p in P if 14 <= p[0] <= 22 and 16 <= p[1] <= 25], P, F, 0, (.3, .66)); feathered(s, [p for p in P if 14 <= p[0] <= 22 and 15 <= p[1] <= 26], F)
        C = zone([(10, 13), (26, 13), (26.6, 17), (18, 20.4), (9.4, 17)]); band(s, C, F, -1)             # the collar of feathers to a point
        lighter(s, zone([(10, 14), (3, 9), (0, 14), (1, 26), (6, 30), (10, 24)]))                        # the wings' backs, nearer now
    def g_queen(s):
        R = WRT
        headback(s, cover_=R, rows=(0, 14), face=(18, 7), cols=(12, 23), keep=['#d8eef8'], extra=lambda s, Rh, M: on(s, M, [(16, 6), (17, 8), (16, 10), (17, 12), (19, 11)], '#d8eef8'))
        P = zone([(10, 13), (26, 13), (29, 26), (26, 34), (21, 39), (18, 43.6), (15, 39), (10, 34), (7, 26)])
        for (x, y) in ((12, 18), (21, 19), (13, 29), (17, 36)): repaint(s, [(x, y), (x, y + 1)], P, R, 0, (.32, .66))   # fewer of her lights seen through her back
        for (x, y) in ((16, 20), (22, 31), (11, 26)): s.p(x, y, R[2])
        lighter(s, chain((10, 15, 5, 21, .8), (5, 21, 4, 27, .7))); darker(s, chain((26, 15, 31, 20, .8)))
    def g_greyheart(s):
        R = GH
        crown = zone([(19, 17), (24, 6), (30, 2), (37, 4), (42, 10), (41, 17)])
        repaint(s, [p for p in zone([(28, 9), (34, 9), (33, 13), (29, 13)]) | {(30, 11), (32, 11)}], crown, R)   # no knot of a face behind
        trunk = zone([(21, 16), (25, 14), (33, 13), (39, 15), (42, 22), (41, 31), (43, 38), (40, 44), (22, 44), (19, 38), (21, 30), (18, 22)])
        heart = zone([(26, 22), (34, 21), (35, 36), (30, 39), (25, 35)])
        repaint(s, list(heart) + [(31, 39), (30, 41), (32, 42), (29, 44), (33, 45)], trunk, R, 0, (.34, .7))   # the trunk whole at its back
        for p in [(31, 39), (30, 41), (32, 42), (29, 44), (33, 45)]:
            if p not in trunk: clear(s, [p])
        for x in (28, 32): s.line(x, 18, x, 42, R[2])
        for (x, y, c) in ((31, 27, ROT_E[2]), (31, 28, ROT_E[3]), (30, 29, ROT_E[3])): lit_(s, x, y, c)    # the rot through a crack
        lighter(s, chain((22, 18, 10, 24, 2.2), (10, 24, 6, 34, 1.6))); darker(s, chain((40, 18, 50, 26, 2.0), (50, 26, 52, 35, 1.5)))
    def g_hollow(s):
        B_ = zone([(14, 48), (17, 30), (19, 16), (24, 8), (30, 15), (32, 30), (35, 48), (31, 46), (28, 50), (24, 47), (20, 50), (17, 46)])
        repaint(s, zone([(19, 18), (24, 11), (29, 18), (29, 27), (19, 27)]) | {(22, 20), (23, 20), (26, 20), (27, 20), (22, 21), (26, 21)}, B_, SNOW, 0, (.34, .7))   # its back closed: no hollow, no lights
        for (x0, y0, x1, y1) in ((18, 21, 30, 25), (19, 13, 28, 17)): s.line(x0, y0, x1, y1, SNOW[2])
        lighter(s, chain((18, 24, 8, 30, 1.6), (8, 30, 5, 38, 1.2))); darker(s, chain((30, 24, 40, 30, 1.6), (40, 30, 43, 38, 1.2)))
    BACKS.update({'mg_undead_lich': g_lich, 'mg_undead_knight': g_knight, 'mg_undead_ghoulking': g_ghoulking,
                  'mg_cultist_hierophant': g_robed(RBR, GLD, RBR, [(23, 13.5), (26, 13.5), (28, 20.5), (25.4, 21.6)], horns=True, tome=True),
                  'mg_cultist_pyre': g_robed(['#c45848', '#8a3434', '#5a2230', '#341824'], ['#ffd08a', '#e08a3a', '#9a4a24'], ['#4e4652', '#36303c', '#24202a', '#18161e'], [(23, 13.5), (26, 13.5), (29, 20), (27, 21.5)]),
                  'mg_cultist_headsman': g_headsman, 'mg_fey_lord': g_fey, 'mg_demon_lord': g_demon, 'mg_drowned_captain': g_captain,
                  'gravecaller': g_gravecaller, 'sentinel': g_sentinel, 'warden': g_warden, 'mg_fungal_bloom': g_bloom, 'mg_construct_colossus': g_colossus,
                  'mg_barrow_thane': g_thane, 'mg_sylvan_elder': g_elder, 'mg_bound_great': g_unbound, 'mg_troll_old': g_troll, 'mg_giant_jarl': g_jarl,
                  'mg_gloom_seer': g_seer, 'mg_crone_mother': g_rook, 'mg_wraith_queen': g_queen, 'mg_blight_greyheart': g_greyheart, 'mg_rime_hollowwind': g_hollow})
    made = []
    for n, fn in BACKS.items():
        if n not in _SRC: raise KeyError('no figure kept for ' + n)
        s, ax, ay = src(n); fn(s)
        SPR[n + '_bk'] = (s.img(), ax if ax is not None else s.w//2, ay if ay is not None else s.h - 1); made.append(n)
    want = [n for n in _SRC if n != 'mg_crag_stormroc']
    miss = [n for n in want if n not in BACKS]
    if miss and not os.environ.get('MB209_DEBUG'): raise AssertionError('monsters with no back drawn: ' + ', '.join(miss))
    dbg = os.environ.get('MB209_DEBUG')
    if dbg:      # MB209_DEBUG=<dir>: a zoomed front and back of each with a grid, for drawing
        os.makedirs(dbg, exist_ok=True); Z = 12
        for n in _SRC:
            fr = SPR[n][0]; bk = SPR.get(n + '_bk', (fr,))[0]; w, h = fr.size
            im = _I.new('RGBA', (w*Z*2 + Z, h*Z), (92, 84, 80, 255)); im.alpha_composite(fr.resize((w*Z, h*Z), _I.NEAREST), (0, 0)); im.alpha_composite(bk.resize((w*Z, h*Z), _I.NEAREST), (w*Z + Z, 0))
            d = _D.Draw(im)
            for o in (0, w*Z + Z):
                for x in range(w + 1): d.line([(o + x*Z, 0), (o + x*Z, h*Z)], fill=(0, 0, 0, 60) if x % 5 else (255, 255, 0, 110))
                for y in range(h + 1): d.line([(o, y*Z), (o + w*Z, y*Z)], fill=(0, 0, 0, 60) if y % 5 else (255, 255, 0, 110))
            im.save(os.path.join(dbg, n + '.png'))
    return made
_M209_MADE = _M209()
