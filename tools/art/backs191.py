# True back views (iq-m5-195; agreed 1 and 2 Nov: "true backs"). Until now a figure seen from behind (walking up the
# screen) was its front with the face painted over in the colour of the hair round it (view/rig.js backData). This pass
# draws real backs for every layer of a hero and every townsperson, household member and nurse, and registers each as
# `<front name>_bk` with the front's own anchor, so the rig can swap them in for view 'back' without moving a pixel:
#   hk_<tone>_<face>_bk      the back of the head (the scalp, the ear on the near side, the nape), the spine and shoulder
#                            blades, the heels; the arms' shading turned (the far arm of the front is the near one here)
#   hr_<style>_<col>[_c]_bk  every hairstyle from behind: the whole back of the head covered, long hair over the shoulders,
#                            a tail, a bun, two braids down the back, a crest down a shaved head; `_c` what shows under a
#                            helm or a hood from behind (the nape, what hangs below its rim)
#   hb_ / hh_ / ha_ / hbt_ / hc_ ..._bk   the callings' clothes, headgear, armour and boots and the paths' capes, drawn by
#                            tools/art/heroes82.py with its bk() switch (no faces, buttons, buckles or emblems on the
#                            front; seams, straps crossing the other way, cloaks and hoods over the back, a culet)
#   ho_ ..._bk               the off-hands that differ: a quiver slung across the back, a shield's planks and straps, a
#                            lute's neck over the shoulder
#   tf_ / hs_ / np_ ..._bk   the people of the realm, drawn by the same figure with its back
# What reads the same from behind is not drawn twice; HERO_ART.backs (written below, read by view/rig.js) says which:
#   none  hidden from behind (a beard)
#   same  the same either side (gloves: a hand of two or three pixels; the paths' crests; tomes, hatchets, daggers and a
#         harp held at the side; a buckler on the fist; the old weapon-only names)
# The monsters' backs are drawn by tools/art/monbacks209.py (iq-m5-209), exec'd near the end of this file. Exec'd last by sprites.py, so nothing before it
# moves in the atlas; tools/police/backs191.mjs holds it.
def _B191():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    P = _H82_PEOPLE; TONES, FACES, HAIRC, HAIRS = P['TONES'], P['FACES'], P['HAIRC'], P['HAIRS']
    # ------------------------------------------------------------------ the back of the head
    HEAD = set()                                                                                     # the head's pixels as the face map lays them (x 10.., row 5..)
    for j, r in enumerate(FACES['m']):
        for i, ch in enumerate(r):
            if ch != '.': HEAD.add((10 + i, 5 + j))
    def head_back(s, K_, face, tone):
        """the scalp in the one sun, the ear on the near side, the nape; no eyes, brows, nose or mouth"""
        Hd = set(p for p in HEAD if p[1] <= 10) | {(11, 10), (16, 9)}
        band(s, Hd, K_)
        for (x, y) in ((11, 8), (11, 9), (12, 9)): s.p(x, y, K_[2] if x == 11 else K_[1])         # the ear
        s.p(11, 7, K_[1]); s.p(10, 8, K_[2])
        for x in (12, 13, 14): s.p(x, 11, K_[2]); s.p(x, 12, K_[2])                                 # the nape under the skull
        s.p(13, 10, K_[2]); s.p(14, 10, K_[2])
        if face in ('mo', 'fo', 'ml'): s.p(13, 11, K_[3])                                           # a crease at the nape with age
    # ------------------------------------------------------------------ the person from behind (the bare body: hk_ layers)
    def nude_back(s, K_):
        # the far arm of the front is the near one from behind (lit, drawn over the body by the rig), the near one beyond
        limb(s, 17.4, 14.2, 18.5, 18.2, 1.1, K_, 1); limb(s, 18.5, 18.4, 20.2, 20.4, .95, K_, 1); blob(s, 20.8, 21, 1.15, 1.05, K_, 1)
        limb(s, 11.6, 24.4, 11.4, 28.6, 1.45, K_, 1); limb(s, 11.4, 28.8, 11.2, 32.6, 1.05, K_, 1)
        band(s, [(10, 33), (11, 33), (12, 33), (10, 34), (11, 34), (12, 34)], K_, 1)
        poly(s, [(10, 12.6), (16.8, 12.6), (17.6, 14.2), (16.9, 18.6), (16.3, 21.5), (16.7, 24.8), (10.4, 24.8), (10.6, 21.5), (10.4, 18.6), (9.7, 14.2)], K_)
        limb(s, 14.9, 24.4, 15.2, 28.6, 1.5, K_); limb(s, 15.2, 28.8, 15.1, 32.6, 1.1, K_)
        band(s, [(14, 33), (15, 33), (16, 33), (14, 34), (15, 34), (16, 34), (17, 34)], K_)
        s.p(15, 29, K_[2]); s.p(11, 29, K_[3])                                                       # the backs of the knees
        s.p(10, 33, K_[1]); s.p(14, 33, K_[0])                                                       # the heels catch the light
        limb(s, 9.6, 14.2, 8.9, 18.4, 1.05, K_, 0); limb(s, 8.9, 18.6, 8.6, 21.6, .9, K_, 0); blob(s, 8.7, 22.6, 1.15, 1.05, K_, 0)
        for y in range(14, 23): s.p(13, y, K_[2])                                                    # the spine
        s.p(11, 15, K_[0]); s.p(12, 16, K_[1]); s.p(15, 15, K_[2]); s.p(15, 16, K_[2])               # the shoulder blades
        for x in (12, 13, 14): s.p(x, 11, K_[2]); s.p(x, 12, K_[2])
    for tone, K_ in TONES.items():
        for face in FACES:
            s = new(); nude_back(s, K_); head_back(s, K_, face, tone); reg82('hk_%s_%s' % (tone, face), s)
    # ------------------------------------------------------------------ hair from behind
    def cap_back(s, C, low=9, k=0):
        """the hair over the whole back of the head (the ear on the near side left showing for short cuts)"""
        Q = set(ell(13.2, 7.0, 3.95, 3.45, lambda x, y: y <= low)) | {(x, low) for x in range(11, 17)}
        Q = {(x, y) for (x, y) in Q if 9 <= x <= 17}
        band(s, Q, C, k)
        for (x, y) in Q:                                                                             # strands falling to the nape
            if (x*5 + y) % 7 == 0 and y > 5: s.p(x, y, C[2] if x > 12 else C[1])
        s.p(11, 4, C[0]); s.p(12, 4, C[0])
        return Q
    def short(s, C):                                                                                 # the ear shows under a short cut
        for (x, y) in ((10, 8), (10, 9)):
            if s.get(x, y): s.a[y][x] = None
    def b_crop(s, C):
        cap_back(s, C, 9); short(s, C)
        for x in range(12, 16): s.p(x, 10, C[2] if x % 2 else C[3])                                  # the clipped nape
    def b_spiky(s, C):
        cap_back(s, C, 9); short(s, C)
        for (x, y, c) in ((11, 4, 1), (12, 3, 0), (13, 4, 0), (14, 3, 1), (15, 4, 1), (16, 5, 2), (10, 5, 1), (16, 6, 1), (9, 7, 2), (13, 3, 1)): s.p(x, y, C[c])
        for x in range(12, 16): s.p(x, 10, C[2] if x % 2 else C[3])
    def b_long(s, C):
        cap_back(s, C, 9)
        # loose: drawn in at the nape under the round of the head, then spread over the shoulders, the ends uneven
        Q = polyp([(10.2, 9.2), (16.2, 9.2), (16.6, 11.2), (17.6, 13.6), (17.2, 15.4), (15.4, 16.2), (13.2, 15.6), (11, 16.2), (9.2, 15.4), (8.8, 13.6), (9.8, 11.2)]); Qs = set(Q)
        band(s, Q, C, 0, (.34, .76))
        for x in range(10, 17): s.p(x, 9, C[2] if x > 12 else C[1])                                     # where the round of the head meets the fall
        for (x0, c) in ((10, 0), (12, 1), (14, 2), (16, 3)):
            for y in range(10, 17):
                if (x0, y) in Qs and (y + x0) % 3: s.p(x0, y, C[c])                                    # strands down the back
        for (x, y) in Qs:
            if (x, y + 1) not in Qs: s.p(x, y, C[3])                                                  # the ends
        s.p(11, 5, C[0]); s.p(10, 6, C[0])                                                            # the crown catching the light
    def b_tied(s, C):
        cap_back(s, C, 10)
        for y in range(10, 17):                                                                      # the tail down the middle of the back
            w = 2 if y < 14 else 1
            for d in range(w): s.p(12 + d, y, C[1] if d == 0 and y < 14 else C[2])
        s.p(12, 10, C[3]); s.p(13, 10, C[3]); s.p(12, 17, C[3])                                     # the tie
    def b_bun(s, C):
        cap_back(s, C, 10)
        blob(s, 13, 6.6, 1.9, 1.7, C); s.p(12, 6, C[0]); s.p(14, 8, C[3]); s.p(13, 8, C[2])        # the bun on the back of the head
        for x in range(12, 15): s.p(x, 11, C[2])
    def b_curly(s, C):
        Q = set(ell(13, 7.2, 4.4, 3.8, lambda x, y: y <= 10)); Q = {(x, y) for (x, y) in Q if 8 <= x <= 18}; band(s, Q, C)
        for (x, y) in Q:
            if (x*3 + y*5) % 4 == 0: s.p(x, y, C[0] if y < 7 else C[2])
    def b_braids(s, C):
        cap_back(s, C, 10); s.p(12, 4, C[0]); s.p(13, 4, C[0])
        for (x0, k) in ((11, 0), (14, 1)):                                                           # two war-braids down the back, tied
            for i, y in enumerate(range(10, 20)): s.p(x0 + (1 if (y > 15 and k == 0) else 0), y, C[(i + k) % 2 + 1])
            s.p(x0 + (1 if k == 0 else 0), 18, '#c8483a'); s.p(x0 + (1 if k == 0 else 0), 20, C[2])
        for x in range(11, 16): s.p(x, 10, C[2])
    def b_mohawk(s, C):
        for (x, y) in ell(13.2, 7.0, 3.95, 3.45, lambda x, y: y <= 9):
            if 9 <= x <= 17: s.p(x, y, hexmix(C[2], '#b48a74', .55))                               # the shaved sides
        for y in range(2, 11): s.p(13, y, C[1] if y < 7 else C[2]); s.p(12, y, C[0] if y < 6 else C[1]) if y < 10 else None   # the crest down the middle
        s.p(14, 3, C[2]); s.p(11, 4, C[1])
    def b_wavy(s, C):
        cap_back(s, C, 10)
        Q = polyp([(9.4, 8), (16.8, 8), (16.8, 11.4), (13, 12.6), (9.4, 11.4)]); band(s, Q, C, 0)
        for x in range(10, 17): s.p(x, 11 + (x % 2), C[2])                                         # the waves at the ends
    def b_bald(s, C):
        for x in range(10, 17): s.p(x, 9, C[1] if x < 13 else C[2])                                 # a fringe round the back
        for x in range(11, 16): s.p(x, 10, C[2])
        s.p(10, 8, C[1]); s.p(16, 8, C[2])
    BACK_HAIRS = {'crop': b_crop, 'spiky': b_spiky, 'long': b_long, 'tied': b_tied, 'bun': b_bun, 'curly': b_curly, 'braids': b_braids, 'mohawk': b_mohawk, 'wavy': b_wavy, 'bald': b_bald}
    assert set(BACK_HAIRS) == set(HAIRS), 'every hairstyle needs its back'
    def under_cap_back(s):
        """what shows of the hair under headgear from behind: all of the back of the head below the crown (the headgear is
        drawn over it, so only what shows below its rim is seen) and what hangs below it"""
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y][x] is not None and y <= 5: s.a[y][x] = None                                # (the headgear over it hides the rest of the crown)
    for st, fn in BACK_HAIRS.items():
        for col, C in HAIRC.items():
            s = new(); fn(s, C); reg82('hr_%s_%s' % (st, col), s)
            s = new(); fn(s, C); under_cap_back(s); reg82('hr_%s_%s_c' % (st, col), s)
    return dict(head=head_back, HAIRS=BACK_HAIRS, under_cap=under_cap_back)

_BK[0] = True
try:
    _bb = _B191()
    _front_people = dict(_H82_PEOPLE)
    _H82_PEOPLE.update(_bb)                                                                          # the townsfolk drawn with the back of the head and hair
    _H82b(); _H82c(); _H82_ARMS['off_backs'](); _H82e()
    _H82_PEOPLE.clear(); _H82_PEOPLE.update(_front_people)
finally:
    _BK[0] = False
exec(open('/home/claude/ironquill/tools/art/monbacks209.py').read())   # the monsters seen from behind (iq-m5-209), before the check for copies below
# what reads the same from behind and what is hidden (view/rig.js backName); a back drawn the same as its front by
# accident is dropped and must be listed here, or the police (tools/police/backs191.mjs) fail it
def _B191_meta():
    from PIL import ImageChops
    dup = []
    for n in [k for k in SPR if k.endswith('_bk')]:
        f = n[:-3]; a, b = SPR[n], SPR.get(f)
        if b and a[1:] == b[1:] and a[0].size == b[0].size and ImageChops.difference(a[0].convert("RGBA"), b[0].convert("RGBA")).getbbox(alpha_only=False) is None:
            dup.append(n)
    for n in dup: del SPR[n]
    _H82_META['backs'] = {'none': '^hd_', 'same': '^(hgl_|hp_|ho_[a-z]+_(tome|hatchet|dagger)_|ho_[a-z]+_lute_harp_|ho_[a-z]+_shield_buckler_|ho_[a-z]+_u_(unwritten|ravenbite|nightfang)_)',
                          'side': '^(mq_|mc_|ms_|mgq_|mgc_|a_|mg_crag_stormroc$)',      # (iq-m5-209) side-on on their gaits, mirrored by the rig: the same whichever way they go
                          'dup': sorted(dup)}
_B191_meta()
