# Heroes, people and gear redrawn at the monsters' realism (iq-m5-082; the user, 2-3 Nov: "a redesign of heroes/NPCs and
# equipments also so they match the realism and detail as the monsters have now", "enhanced details for equipments").
# Exec'd last by sprites.py, after monsters80.py (and any later monster file), so every name it registers keeps its place
# in the atlas's order: the old names are drawn again where they stood, the new ones are appended at the end. Everything
# here lives inside _H82() so nothing leaks into the other art files' names.
#
# The figure (the pixel-world-design rules, as tools/art/monsters80.py): person-sized on the heroes' 26x40 canvas with its
# feet at (13, 34) (the bottom row 34), about 30 px tall with a head of seven rows (about 4.3 heads, no longer 2), the
# body built back to front from jointed limbs: a far arm, two legs from the hip through the knee to the ankle and a foot
# turned the way the figure faces, a torso narrowing to the waist, a near arm from the shoulder (17.5, 14) through the
# elbow to the fist at (20-21, 20-21) where every weapon is held, the far hand at (8-9, 22-23) where off-hands hang.
# One sun from the upper left: each mass banded lit, mid and shade, its top edge catching the light, its underside
# darker; hue-shifted ramps of four tones (five for metal), warm lights and cool darks, never black; coloured outlines
# from S.img; emissives (runes, gems, embers) outside the ramps and never outlined.
#
# Layers (each cropped to what it paints and anchored so it lands on the figure exactly):
#   hk_<tone>_<face>          the person: skin, face, ears, neck, arms, hands, a plain body (six tones, eight faces)
#   hr_<style>_<col>[_c]      hair (and _c: what shows under a hood, a hat or an open helm)
#   hd_<style>_<col>          beards
#   hb_<cls>_<rar>            what a calling wears, by the chest piece's rarity (cloth, leather, mail, plate; trims)
#   hh_<cls>_<rar>[_3]        headgear by the helm's rarity (the finest by band 3)
#   ha_<cls>_<rar>_<band>     armour pieces over the body by the chest's band (2, 3)
#   hgl_ / hbt_<cls>_<rar>_<band>  gloves and boots
#   hw_ / ho_<cls>_<kind>_<variant>_<mat>_<band>, hw_ / ho_<cls>_u_<unique>_<rar>  weapons and off-hands
#   hc_<path>, hp_<path>      a path's cape (behind the figure) and crest (on the head)
#   ic_...                    the item icons, redrawn to match (16x16)
#   lf_...                    loot on the floor (iq-m5-082: rare and finer drops lie where they fell)
#   tf_ / hs_ / np_           townsfolk, the household and the nurses, built from the same figure
# and writes src/gfx/hero-meta.js (the faces, hair, tones and which headgear covers what) for view/herolook.js.
import math, json

# The back pass (iq-m5-195, tools/art/backs191.py): while _BK[0] is set, reg82 registers a layer as `<name>_bk`, its
# back as seen from behind (walking up the screen), and bk() tells the drawing to draw the back: no face, buttons or
# buckles; seams, straps crossing, cloaks and hoods over the back; the arms' shading turned (the far arm of the front is
# the near one from behind, view/rig.js draws it over the body). Off, everything here draws exactly as before.
_BK = [False]
def _H82():
    W, Hh, AX, AY = 26, 40, 13, 34
    # ------------------------------------------------------------------ the kit (as monsters80.py)
    def seg(x0, y0, x1, y1, r):
        out = []; dx, dy = x1 - x0, y1 - y0; L = dx*dx + dy*dy
        for y in range(int(min(y0, y1) - r - 1), int(max(y0, y1) + r + 2)):
            for x in range(int(min(x0, x1) - r - 1), int(max(x0, x1) + r + 2)):
                px, py = x + .5, y + .5; t = max(0., min(1., ((px - x0)*dx + (py - y0)*dy)/L)) if L else 0.
                if math.hypot(px - (x0 + t*dx), py - (y0 + t*dy)) <= r: out.append((x, y))
        return out
    def ell(cx, cy, rx, ry, cond=None):
        return [(x, y) for y in range(int(cy - ry - 1), int(cy + ry + 2)) for x in range(int(cx - rx - 1), int(cx + rx + 2))
                if ((x + .5 - cx)/rx)**2 + ((y + .5 - cy)/ry)**2 <= 1 and (cond is None or cond(x, y))]
    def polyp(pts):
        out = []; n = len(pts); ys = [p[1] for p in pts]; xs = [p[0] for p in pts]
        for y in range(int(min(ys)) - 1, int(max(ys)) + 2):
            for x in range(int(min(xs)) - 1, int(max(xs)) + 2):
                px, py = x + .5, y + .5; ins = False; j = n - 1
                for i in range(n):
                    xi, yi = pts[i]; xj, yj = pts[j]
                    if ((yi > py) != (yj > py)) and (px < (xj - xi)*(py - yi)/(yj - yi + 1e-9) + xi): ins = not ins
                    j = i
                if ins: out.append((x, y))
        return out
    def band(s, pts, R, k=0, cut=(.3, .72), top=True, under=True):
        """a mass in the one sun: each row's left lit, its right in shade, its top edge catching the light, its underside darker"""
        P = set(pts); rows = {}
        for (x, y) in P: rows.setdefault(y, []).append(x)
        for (x, y) in P:
            xs = rows[y]; lo, hi = min(xs), max(xs); rel = (x - lo + .5)/(hi - lo + 1)
            i = 0 if rel < cut[0] else 1 if rel < cut[1] else 2
            if top and (x, y - 1) not in P and i > 0: i -= 1
            if under and (x, y + 1) not in P and (x, y - 1) in P: i += 1
            s.p(x, y, R[max(0, min(len(R) - 1, i + k))])
        return P
    def limb(s, x0, y0, x1, y1, r, R, k=0, **o): return band(s, seg(x0, y0, x1, y1, r), R, k, **o)
    def blob(s, cx, cy, rx, ry, R, k=0, cond=None, **o): return band(s, ell(cx, cy, rx, ry, cond), R, k, **o)
    def poly(s, pts, R, k=0, cut=(.3, .72), **o): return band(s, polyp(pts), R, k, cut, **o)
    def lit(s, x, y, c): s.p(x, y, c); s.no.add((int(x), int(y)))
    def dots(s, pts, c):
        for (x, y) in pts: s.p(x, y, c)
    def line(s, x0, y0, x1, y1, c): s.line(int(x0), int(y0), int(x1), int(y1), c)
    def rows(s, x, y, rws, key):
        for j, r in enumerate(rws):
            for i, ch in enumerate(r):
                c = key.get(ch)
                if c: s.p(x + i, y + j, c)
    def new(): return S(W, Hh)
    def reg82(name, s, ax=AX, ay=AY):
        """registers a layer cropped to what it paints, its anchor moved with the crop (a 1x1 clear pixel when empty)"""
        if _BK[0]: name = name + '_bk'
        im = s.img(); b = im.getbbox()
        if not b:
            from PIL import Image as _I
            SPR[name] = (_I.new('RGBA', (1, 1), (0, 0, 0, 0)), 0, 0); return
        SPR[name] = (im.crop(b), ax - b[0], ay - b[1])
    def hexmix(a, b, k):
        a = a.lstrip('#'); b = b.lstrip('#'); A = [int(a[i:i + 2], 16) for i in (0, 2, 4)]; B = [int(b[i:i + 2], 16) for i in (0, 2, 4)]
        return '#%02x%02x%02x' % tuple(int(round(A[i] + (B[i] - A[i])*k)) for i in range(3))
    def ramp4(base, light='#fff4dc', dark='#1c1428'):
        """a hue-shifted ramp of four tones from a mid colour: warm towards the light, cool towards the dark, never black"""
        return [hexmix(base, light, .42), base, hexmix(base, dark, .34), hexmix(base, dark, .6)]
    globals()['_H82_KIT'] = dict(seg=seg, ell=ell, polyp=polyp, band=band, limb=limb, blob=blob, poly=poly, lit=lit, dots=dots, line=line, rows=rows,
                                 new=new, reg82=reg82, hexmix=hexmix, ramp4=ramp4, bk=lambda: _BK[0])
    EYE, EYE2 = '#2a160e', '#251409'          # (the rig finds the face by these, view/rig.js backData)

    # ------------------------------------------------------------------ people: skin tones, faces, hair, beards
    TONES = {   # lightest first; warm lights, cool darks
        'pale':  ['#fbe2cc', '#ecc0a2', '#c8927c', '#8e6066'],
        'fair':  ['#f6d2ac', '#e0a880', '#b4785a', '#7c4c48'],
        'olive': ['#e8bc8c', '#c8925e', '#98643e', '#663e36'],
        'tan':   ['#d8a070', '#b47a4c', '#865234', '#58342c'],
        'brown': ['#c08a60', '#9a6442', '#6e432e', '#472822'],
        'dark':  ['#a87452', '#7e5036', '#583626', '#3a221c']}                  # (light enough that the eyes and mouth still read)
    LIP = {'pale': '#c86a62', 'fair': '#b85c4c', 'olive': '#a4523e', 'tan': '#94482e', 'brown': '#7a3a28', 'dark': '#5e2c22'}
    # faces: the head's pixel map from x 10, row 5 (1 lit, 2 mid, 3 shade, 4 deep, e eye, b brow, n nose's light, m mouth,
    # l lips, r ear, w a line of age, c a cheek's warmth); the neck below
    FACES = {
        'm':  ['..1112..', '.111222.', '11b2b22.', '12e2e22.', '2r22223.', '.32222..', '..3322..', '..433...'],      # a man
        'mj': ['..1112..', '.111222.', '11b2b22.', '12e2e22.', '2r22223.', '.322m22.', '..33222.', '..433...'],      # a man, square-jawed
        'ml': ['..1112..', '.111222.', '1bb2b22.', '12e2e2..', '2r2w223.', '.32322..', '..3322..', '..433...'],      # a man, lean and lined
        'mo': ['..1112..', '.111222.', '1wb2b22.', '12e2e22.', '2r2w223.', '.3w222..', '..3322..', '..433...'],      # an old man
        'f':  ['..1112..', '.111222.', '1122222.', '12e2e2c.', '2r22222.', '.3222l..', '..332...', '..43....'],      # a woman
        'fr': ['..1112..', '.111222.', '1122222.', '12e2e2c.', '2r22222.', '.3222l2.', '..3322..', '..43....'],      # a woman, round-faced
        'fo': ['..1112..', '.111222.', '1w22222.', '12e2e2..', '2r2w222.', '.3222l..', '..332...', '..43....'],      # an old woman
        'y':  ['..1112..', '.111222.', '1122222.', '12e2e2c.', '2r22222.', '.32222..', '..332...', '..43....']}      # young
    def head(s, K, face, tone):
        key = {'1': K[0], '2': K[1], '3': K[2], '4': K[3], 'e': EYE, 'b': K[3], 'n': K[0], 'm': hexmix(K[2], LIP[tone], .5), 'l': LIP[tone],
               'r': K[2], 'w': K[2], 'c': hexmix(K[1], '#e8786a', .28)}
        rows(s, 10, 5, FACES[face], key)
        s.p(16, 9, K[1]); s.p(17, 9, K[2]) if face[0] != 'f' and face != 'y' else s.p(16, 9, K[1])          # the nose
        s.p(16, 8, K[1] if s.get(16, 8) else None)
        if face in ('m', 'mj', 'ml', 'mo'): s.p(15, 10, hexmix(K[2], LIP[tone], .45))                     # the mouth
        s.p(11, 8, K[1]); s.p(11, 9, K[2]); s.p(12, 9, K[1])                                              # the ear's curl
    def nude(s, K, slim=False):
        """the plain person: legs, the far arm, the torso, the near arm to the fist; the head on top"""
        # the far leg (in shade), its foot turned forward
        limb(s, 11.6, 24.4, 11.4, 28.6, 1.45, K, 1); limb(s, 11.4, 28.8, 11.2, 32.6, 1.05, K, 1)
        band(s, [(10, 33), (11, 33), (12, 33), (10, 34), (11, 34), (12, 34), (13, 34)], K, 1)
        # the far arm hanging, the hand at the hip
        limb(s, 9.6, 14.2, 8.9, 18.4, 1.05, K, 1); limb(s, 8.9, 18.6, 8.6, 21.6, .9, K, 1); blob(s, 8.7, 22.6, 1.15, 1.05, K, 1)
        # the torso narrowing to the waist, the hips
        poly(s, [(10, 12.6), (16.8, 12.6), (17.6, 14.2), (16.9, 18.6), (16.3, 21.5), (16.7, 24.8), (10.4, 24.8), (10.6, 21.5), (10.4, 18.6), (9.7, 14.2)], K)
        # the near leg, its foot forward
        limb(s, 14.9, 24.4, 15.2, 28.6, 1.5, K); limb(s, 15.2, 28.8, 15.1, 32.6, 1.1, K)
        band(s, [(14, 33), (15, 33), (16, 33), (14, 34), (15, 34), (16, 34), (17, 34)], K)
        s.p(15, 29, K[0])                                                                                  # the kneecap catches the light
        # the near arm: shoulder, elbow, forearm forward to the fist
        limb(s, 17.4, 14.2, 18.5, 18.2, 1.1, K); limb(s, 18.5, 18.4, 20.2, 20.4, .95, K); blob(s, 20.8, 21, 1.15, 1.05, K)
        s.p(21, 20, K[0]); s.p(20, 22, K[2])
        for y in (11, 12): dots(s, [(12, y), (13, y), (14, y)], K[2])                                      # the neck under the jaw
        s.p(12, 12, K[1])
    for tone, K in TONES.items():
        for face in FACES:
            s = new(); nude(s, K); head(s, K, face, tone); reg82('hk_%s_%s' % (tone, face), s)
    # hair: colours (lightest first) and styles drawn over the head; '_c' keeps only what shows under headgear
    HAIRC = {
        'black':  ['#5a5260', '#3a3442', '#262230', '#18161e'],
        'dark':   ['#7a5a46', '#563c2e', '#3c2820', '#261a18'],
        'brown':  ['#a8784e', '#7c5434', '#583824', '#38241c'],
        'auburn': ['#c8724a', '#9a4a2e', '#6c3024', '#42201c'],
        'ginger': ['#f0a060', '#d0743a', '#9a4c26', '#62301e'],
        'golden': ['#fff0a0', '#f8c048', '#d08a24', '#8e5418'],
        'flaxen': ['#fff6cc', '#f0d890', '#c8a85a', '#8a7038'],
        'grey':   ['#dcdad6', '#aeaaa6', '#7e7a7a', '#54505a'],
        'white':  ['#fffcf4', '#ece6dc', '#c4bcb4', '#8a8290']}
    def hair_cap(s, C, k=0):
        """the hair over the crown and the back of the head (the face left clear)"""
        P = set(ell(12.9, 7.4, 3.9, 3.1, lambda x, y: y <= 6 or x <= 11 or (y == 7 and x <= 12)))
        P |= {(10, 8), (10, 9), (11, 7), (10, 10)}
        band(s, P, C, k); return P
    def hs_crop(s, C):
        P = hair_cap(s, C); s.p(16, 6, C[1]); s.p(12, 5, C[0]); s.p(11, 10, C[2])
    def hs_spiky(s, C):                       # Brann's: cropped, the top in short spikes
        hair_cap(s, C)
        for (x, y, c) in ((11, 4, 1), (12, 3, 0), (13, 4, 0), (14, 3, 1), (15, 4, 1), (16, 5, 2), (10, 5, 1), (16, 6, 1), (9, 7, 2)): s.p(x, y, C[c])
    def hs_long(s, C):                        # loose to the shoulders
        band(s, polyp([(9.4, 6), (11, 4.2), (14.5, 4.2), (16.6, 6.4), (15.6, 7), (12.6, 6.6), (11.8, 8), (12, 12.5), (11, 15.4), (8.8, 15), (8.8, 9)]), C)
        s.p(16, 7, C[1]); s.p(13, 7, C[2])
    def hs_tied(s, C):                        # tied back in a tail
        hair_cap(s, C); band(s, polyp([(9.6, 7.5), (10.8, 7.5), (10.4, 12), (9.4, 15), (8.4, 14.4), (9, 11)]), C, 1); s.p(10, 8, C[3])
    def hs_bun(s, C):
        hair_cap(s, C); blob(s, 10.4, 5.4, 1.7, 1.5, C); s.p(11, 7, C[3])
    def hs_curly(s, C):
        P = set(ell(12.7, 7.2, 4.4, 3.6, lambda x, y: y <= 6 or x <= 11 or (y == 7 and x <= 12))) | {(9, 9), (9, 10), (10, 10), (10, 11)}
        band(s, P, C)
        for (x, y) in P:
            if (x*3 + y*5) % 4 == 0: s.p(x, y, C[0] if y < 7 else C[2])
    def hs_braids(s, C):                      # Brynja's: drawn back, two war-braids over the shoulders with ties
        hair_cap(s, C); s.p(16, 6, C[1]); s.p(12, 4, C[0]); s.p(13, 4, C[0])
        for (x0, k) in ((9.6, 1), (11.2, 0)):
            for i, y in enumerate(range(9, 19)):
                x = int(x0 - (1 if y > 13 else 0) + (.4 if k else 0)); s.p(x, y, C[(i + k) % 2 + (1 if k else 0)])
            s.p(int(x0 - 1), 17, '#c8483a'); s.p(int(x0 - 1), 19, C[2])
    def hs_mohawk(s, C):                      # the sides shaved, a crest down the middle
        for (x, y) in ell(12.9, 7.4, 3.9, 3.1, lambda x, y: y <= 6 or x <= 11):
            s.p(x, y, hexmix(C[2], '#b48a74', .55))
        for (x, y, c) in ((11, 4, 1), (12, 3, 0), (13, 3, 0), (14, 4, 1), (15, 5, 2), (10, 5, 1), (9, 7, 2), (12, 4, 1), (13, 4, 1)): s.p(x, y, C[c])
    def hs_wavy(s, C):                        # to the jaw
        hair_cap(s, C); band(s, polyp([(9.4, 7.5), (11.6, 7.5), (11.8, 11.8), (10, 12.4), (9, 10)]), C, 1); s.p(16, 6, C[1]); s.p(15, 6, C[0])
    def hs_bald(s, C):                        # a fringe at the back only
        dots(s, [(10, 8), (10, 9), (11, 10)], C[2]); s.p(10, 7, C[1])
    HAIRS = {'crop': hs_crop, 'spiky': hs_spiky, 'long': hs_long, 'tied': hs_tied, 'bun': hs_bun, 'curly': hs_curly, 'braids': hs_braids, 'mohawk': hs_mohawk, 'wavy': hs_wavy, 'bald': hs_bald}
    def under_cap(s):
        """what shows of hair under headgear: nothing above the brow, nothing on the face; the nape and what hangs below"""
        for y in range(s.h):
            for x in range(s.w):
                if s.a[y][x] is None: continue
                if y <= 8 or (y <= 11 and x >= 11): s.a[y][x] = None
    for st, fn in HAIRS.items():
        for col, C in HAIRC.items():
            s = new(); fn(s, C); reg82('hr_%s_%s' % (st, col), s)
            s = new(); fn(s, C); under_cap(s); reg82('hr_%s_%s_c' % (st, col), s)
    # beards along the jaw (the founders' Odrin a long white one)
    def bd_stubble(s, C):
        for (x, y) in ((12, 10), (13, 11), (14, 11), (15, 11), (16, 10), (12, 11)): s.p(x, y, hexmix(C[2], '#b07a5a', .45))
    def bd_short(s, C):
        band(s, [(12, 10), (12, 11), (13, 11), (14, 11), (15, 11), (16, 10), (13, 12), (14, 12), (15, 12), (11, 10)], C, 1); s.p(15, 10, C[2]); s.p(16, 10, C[1])
    def bd_full(s, C):
        band(s, polyp([(11, 9.6), (12.6, 10), (14.6, 10.4), (16.8, 9.8), (16.6, 11.6), (15.4, 13.6), (13, 14.2), (11.4, 12.4)]), C, 0); s.p(15, 10, C[3]); s.p(16, 10, C[2])
    def bd_long(s, C):                        # Odrin's: long and white to the chest, the moustache over it
        band(s, polyp([(11.6, 10.2), (13, 10.6), (16.8, 10), (16.6, 12.4), (15.6, 15.5), (14.6, 18.6), (13.4, 18), (12.4, 14.6), (11.6, 12)]), C, 0, cut=(.45, .85))
        for y in range(13, 18, 2): s.p(14, y, C[1])
        dots(s, [(14, 10), (15, 10), (16, 10)], C[0]); s.p(13, 11, C[1]); s.p(15, 11, C[2])
    def bd_moustache(s, C):
        dots(s, [(14, 10), (15, 10), (16, 10)], C[1]); s.p(13, 11, C[2]); s.p(16, 11, C[2])
    def bd_braided(s, C):                     # a forked, braided beard
        bd_short(s, C)
        for y in range(12, 17): s.p(14, y, C[(y % 2) + 1]); s.p(15, y, C[2] if y < 15 else None)
        s.p(14, 16, '#c8483a')
    BEARDS = {'stubble': bd_stubble, 'short': bd_short, 'full': bd_full, 'long': bd_long, 'moustache': bd_moustache, 'braided': bd_braided}
    for st, fn in BEARDS.items():
        for col, C in HAIRC.items():
            s = new(); fn(s, C); reg82('hd_%s_%s' % (st, col), s)
    meta = {'tones': list(TONES), 'faces': list(FACES), 'hair': list(HAIRS), 'hairCol': list(HAIRC), 'beards': list(BEARDS)}
    globals()['_H82_META'] = meta
    globals()['_H82_PEOPLE'] = dict(TONES=TONES, FACES=FACES, HAIRC=HAIRC, HAIRS=HAIRS, BEARDS=BEARDS, head=head, nude=nude, under_cap=under_cap)

_H82()

# ====================================================================== the callings' clothes, headgear, armour, gloves, boots
def _H82b():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']
    RARS = ['unc', 'rar', 'epi', 'leg', 'anc']
    CLS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']
    # ------------------------------------------------------------------ materials (lightest first; five for metal)
    STEEL = {'unc': ['#eef0f4', '#b8bec8', '#848c9a', '#565c6c', '#383c4a'], 'rar': ['#f4f8ff', '#c4d4ec', '#8aa0c4', '#56688e', '#343e5c'],
             'epi': ['#ffffff', '#e2e6ee', '#aab2c4', '#6e7690', '#444a60'], 'leg': ['#fff8d8', '#f4d890', '#cc9c4c', '#8a6024', '#563a18'],
             'anc': ['#c8c0cc', '#8a8094', '#5a5266', '#3a3444', '#241e2c']}
    TRIM = {'unc': ['#d8c8a0', '#a8946a', '#6e5e44'], 'rar': ['#ffffff', '#d4dcea', '#94a0b8'], 'epi': ['#fff2b0', '#f0c050', '#b07c1c'],
            'leg': ['#fff6c0', '#ffc848', '#d08a1e'], 'anc': ['#ffd8b0', '#e88a4a', '#a8402a']}
    GEM = {'unc': None, 'rar': ('#c6ecff', '#3a8ae0'), 'epi': ('#f6d6ff', '#a850e8'), 'leg': ('#fff2a8', '#f09030'), 'anc': ('#ffc0b0', '#e02840')}
    LINEN = ['#f4ecd8', '#d6c8a8', '#a8987a', '#6e6252']
    IVORY = ['#fffaf0', '#efe2c4', '#cbb68c', '#94805a']
    LEATH = {'unc': ['#c8925e', '#9a6a40', '#6c4628', '#46301e'], 'rar': ['#b09a86', '#84705e', '#5c4c42', '#3c302c'], 'epi': ['#c09070', '#94644a', '#683e30', '#44261e'],
             'leg': ['#e0b070', '#b07a40', '#7c4e24', '#503016'], 'anc': ['#84646c', '#5e4450', '#402e38', '#281c24']}
    DLEATH = ['#7e6a64', '#584a48', '#3c3236', '#262024']
    FURR = ['#eee2c8', '#c8b494', '#968266', '#625240']
    FURD = ['#a8927a', '#7c6854', '#56483c', '#36302c']
    TROUS = ['#8a8070', '#625a4c', '#443e36', '#2c2824']
    WOOLD = ['#6a6470', '#4a4652', '#34303c', '#221f2a']
    BLKROBE = ['#5e5670', '#40384e', '#2a2436', '#1c1824']
    HEMP = ['#dcc48c', '#aa8c58', '#76603e', '#4a3c30']
    OUT = {   # each calling's colour by the chest's rarity (its mid tone)
        'knight':  {'unc': '#5a86c0', 'rar': '#3a5cb8', 'epi': '#7a46b8', 'leg': '#d0782c', 'anc': '#b02a36'},
        'paladin': {'unc': '#d8a838', 'rar': '#3a6ac0', 'epi': '#8a52c8', 'leg': '#e08a2c', 'anc': '#b02a36'},
        'berserker': {'unc': '#a83030', 'rar': '#3a5ca8', 'epi': '#7a46b8', 'leg': '#d8a838', 'anc': '#7a1626'},
        'ranger':  {'unc': '#4a7a3a', 'rar': '#3a6a9a', 'epi': '#6a4a9a', 'leg': '#b8822e', 'anc': '#9a3030'},
        'rogue':   {'unc': '#4a4a5a', 'rar': '#2e4a6e', 'epi': '#4e3270', 'leg': '#7a5a2a', 'anc': '#6a1e26'},
        'mage':    {'unc': '#7a4ab8', 'rar': '#3a5cb8', 'epi': '#2a8a84', 'leg': '#d07a2a', 'anc': '#b02a40'},
        'warlock': {'unc': '#3e7a4a', 'rar': '#2a5a8a', 'epi': '#7a3a9a', 'leg': '#a86a1a', 'anc': '#9a1a2a'},
        'cleric':  {'unc': '#5a86c0', 'rar': '#3a5cb8', 'epi': '#7a46b8', 'leg': '#e0a030', 'anc': '#b02a36'},
        'bard':    {'unc': '#a83a6a', 'rar': '#3a5cb8', 'epi': '#7a46b8', 'leg': '#c8862a', 'anc': '#a82a2a'}}
    def O(cls, rar): return ramp4(OUT[cls][rar])
    # ------------------------------------------------------------------ the figure's joints (as the person, part one)
    FAR = [(9.6, 14.2, 8.9, 18.4), (8.9, 18.6, 8.6, 21.6)]; NEAR = [(17.4, 14.2, 18.5, 18.2), (18.5, 18.4, 20.2, 20.4)]
    LEGF = [(11.6, 24.4, 11.4, 28.6), (11.4, 28.8, 11.2, 32.6)]; LEGN = [(14.9, 24.4, 15.2, 28.6), (15.2, 28.8, 15.1, 32.6)]
    TORSO = [(10, 12.6), (16.8, 12.6), (17.6, 14.2), (16.9, 18.6), (16.3, 21.5), (16.7, 24.8), (10.4, 24.8), (10.6, 21.5), (10.4, 18.6), (9.7, 14.2)]
    def grow(pts, d):
        cx = sum(p[0] for p in pts)/len(pts); cy = sum(p[1] for p in pts)/len(pts)
        return [(x + (d if x > cx else -d), y + (d*.5 if y > cy else -d*.5)) for (x, y) in pts]
    # ------------------------------------------------------------------ garments
    def sleeve(s, side, R, to='wrist', r=.3, k=0, cuff=None):
        segs = FAR if side == 'far' else NEAR; kk = k + (1 if side == ('near' if bk() else 'far') else 0); P = set()
        if to in ('elbow', 'wrist', 'bell'): P |= set(seg(*segs[0], 1.05 + r))
        if to in ('wrist', 'bell'): P |= set(seg(*segs[1], .9 + r))
        if to == 'cap': P |= set(seg(segs[0][0], segs[0][1], (segs[0][0] + segs[0][2])/2, (segs[0][1] + segs[0][3])/2, 1.1 + r))
        if to == 'bell':                                                                          # a wide sleeve, open at the cuff
            x1, y1 = segs[1][2], segs[1][3]; P |= set(ell(x1 - (0 if side == 'near' else .3), y1 - .2, 1.7, 1.4))
        band(s, P, R, kk)
        if cuff and to in ('wrist', 'bell'):
            x1, y1 = segs[1][2], segs[1][3]
            for (x, y) in seg(x1 - (1.2 if side == 'near' else 0), y1 - (.9 if side == 'near' else 1.2), x1, y1, .8): s.p(x, y, cuff[1 if side == 'near' else 2])
        return P
    def legs(s, R, k=0, to=32.6, r=.3):
        P = set(seg(LEGF[0][0], LEGF[0][1], LEGF[0][2], LEGF[0][3], 1.45 + r)) | set(seg(LEGF[1][0], LEGF[1][1], LEGF[1][2], min(to, LEGF[1][3]), 1.05 + r))
        band(s, P, R, k + 1)
        Q = set(seg(LEGN[0][0], LEGN[0][1], LEGN[0][2], LEGN[0][3], 1.5 + r)) | set(seg(LEGN[1][0], LEGN[1][1], LEGN[1][2], min(to, LEGN[1][3]), 1.1 + r))
        Q |= set(polyp([(10.2, 23.6), (16.8, 23.6), (16.6, 26.4), (13.6, 26.6), (13, 25.8), (12.4, 26.6), (10.2, 26.4)]))
        band(s, Q, R, k); s.p(13, 26, R[min(3, k + 2)]); s.p(13, 27, R[min(3, k + 2)])
        return P | Q
    def shoes(s, R):
        if bk():                                                                                         # from behind: the heels, the toes pointing away
            band(s, [(10, 33), (11, 33), (12, 33), (10, 34), (11, 34), (12, 34)], R, 1); s.p(12, 34, R[3]); s.p(10, 33, R[1])
            band(s, [(14, 33), (15, 33), (16, 33), (14, 34), (15, 34), (16, 34), (17, 34)], R); s.p(14, 33, R[0]); s.p(17, 34, R[2]); return
        band(s, [(10, 33), (11, 33), (12, 33), (9, 34), (10, 34), (11, 34), (12, 34), (13, 34)], R, 1); s.p(13, 34, R[2])
        band(s, [(14, 33), (15, 33), (16, 33), (14, 34), (15, 34), (16, 34), (17, 34), (18, 34)], R); s.p(17, 33, R[1]); s.p(18, 34, R[2])
    def torso(s, R, k=0, d=.35, bottom=24.8, cut=(.3, .72)):
        T = [(x, min(y, bottom) if y > 22 else y) for (x, y) in grow(TORSO, d)]
        return band(s, polyp(T), R, k, cut)
    def skirt(s, R, bottom, flare=1.0, k=0, top=21.0, split=True):
        P = polyp([(10.2 - .2, top), (16.8, top), (17.2 + flare, bottom), (13.4, bottom + .3), (9.4 - flare, bottom)])
        band(s, P, R, k, (.34, .7)); Ps = set(P)
        if split:
            for y in range(int(top) + 3, int(bottom) + 1):
                if (13, y) in Ps: s.p(13, y, R[min(3, k + 2)])
        return Ps
    def belt(s, R, y=22, buckle=None, x0=10, x1=17):
        for x in range(x0, x1): s.p(x, y, R[2] if x < 12 else R[1] if x < 15 else R[2])
        s.p(x0, y, R[3])
        if buckle and not bk(): s.p(15, y, buckle[0]); s.p(16, y, buckle[1])
        if bk(): s.p(13, y, R[3])                                                                        # from behind: the strap's end through its loop
    def mail(s, P, M, k=0):
        """a mail shirt: the rings as a checker of two tones within the banded light"""
        P = set(P); rows_ = {}
        for (x, y) in P: rows_.setdefault(y, []).append(x)
        for (x, y) in P:
            xs = rows_[y]; rel = (x - min(xs) + .5)/(max(xs) - min(xs) + 1); i = 1 if rel < .34 else 2 if rel < .72 else 3
            if (x + y) % 2: i = max(0, i - 1)
            s.p(x, y, M[min(4, i + k)])
    def plate(s, P, M, k=0):
        """a plate: three planes and a lit edge"""
        P = set(P); band(s, P, [M[0], M[1], M[3], M[4]], k); return P
    def emblem(s, kind, C, x=13, y=16):
        if kind == 'cross':
            for d in (-1, 0, 1): s.p(x + d, y, C[0]); s.p(x, y + d, C[0])
            s.p(x, y + 2, C[1])
        elif kind == 'sun':
            s.p(x, y, C[0]); s.p(x + 1, y, C[1]); s.p(x, y + 1, C[1]); s.p(x + 1, y + 1, C[2])
            for (dx, dy) in ((-1, -1), (2, -1), (-1, 2), (2, 2), (0, -1), (-1, 0)): s.p(x + dx, y + dy, C[1])
        elif kind == 'lion':
            dots(s, [(x, y), (x + 1, y), (x - 1, y + 1), (x, y + 1), (x + 1, y + 1), (x, y + 2), (x + 1, y - 1)], C[1]); s.p(x + 1, y, C[0])
    # ------------------------------------------------------------------ the bodies, by calling and the chest's rarity
    def b_knight(s, r, pal=False):
        M = STEEL[r]; T = TRIM[r]; C = O('knight', r); A = O('paladin', r)
        if pal: C = IVORY
        mail(s, legs(s, M[1:], 0), M, 0)                                                                   # mail chausses
        mail(s, sleeve(s, 'far', M[1:], 'wrist'), M, 0 if bk() else 1)
        heavy = r in ('epi', 'leg', 'anc')
        mail(s, torso(s, M[1:], 0), M); mail(s, skirt(s, M[1:], 27.4, .6), M)                               # the hauberk to mid-thigh
        if heavy:                                                                                          # a breastplate over it (from behind its backplate)
            bp = plate(s, polyp([(10.2, 13.2), (16.8, 13.2), (17.2, 16.5), (16.2, 20.6), (10.8, 20.6), (10, 16.5)]), M)
            if bk():
                for y in range(14, 20): s.p(13, y, M[3]); s.p(12, y, M[0] if y < 17 else M[1])                  # the groove of the spine, its lit lip
                for (x, y) in ((11, 14), (15, 14), (11, 19), (15, 19)): s.p(x, y, M[2])                       # rivets of the straps
            else:
                for y in range(14, 20): s.p(14, y, M[0] if y < 17 else M[1])                                 # the ridge down the middle
            if r in ('leg', 'anc'):
                for (x, y) in bp:
                    if (x, y - 1) not in bp or (x - 1, y) not in bp or (x + 1, y) not in bp: s.p(x, y, T[1])
        # the surcoat: open at the sides, to the knee, the calling's colour with a trim at the hem
        sc = polyp([(11, 14.2), (16, 14.2), (16.4, 21), (17, 29.6), (13.6, 30.2), (10.2, 29.6), (10.6, 21)])
        if heavy: sc = [(x, y) for (x, y) in sc if y >= 20]
        band(s, sc, C, 0, (.34, .72)); P = set(sc)
        for (x, y) in P:
            if (x, y + 1) not in P: s.p(x, y, A[0] if pal else T[1])
            if pal and ((x - 1, y) not in P or (x + 1, y) not in P) and y > 21: s.p(x, y, A[1])
        for y in range(23, 30):
            if (13, y) in P: s.p(13, y, C[2])
        if bk():                                                                                            # from behind: the surcoat's back, a paladin's sun on it
            if not heavy and pal: emblem(s, 'sun', A, 13, 16)
            elif not heavy:
                for y in range(15, 21): s.p(13, y, C[2])                                                    # its back seam
        elif not heavy: emblem(s, 'sun' if pal else ('lion' if r != 'unc' else 'cross'), A if pal else ramp4('#f6e8b8'), 13, 16)
        elif pal: emblem(s, 'sun', A, 13, 23)
        belt(s, LEATH['unc'] if r in ('unc', 'rar') else ramp4('#6a3a24'), 21, T)
        shoes(s, LEATH['unc'])
        kf, kn = (0, 1) if bk() else (1, 0)                                                                  # (from behind the far arm is the near one)
        if heavy:                                                                                           # plate on the far arm
            plate(s, seg(*FAR[1], 1.25), M, kf); blob(s, FAR[0][2], FAR[0][3], 1.3, 1.1, [M[0], M[1], M[3], M[4]], kf)
        mail(s, sleeve(s, 'near', M[1:], 'wrist'), M, kn)
        if heavy: plate(s, seg(*NEAR[1], 1.25), M, kn); blob(s, NEAR[0][2], NEAR[0][3], 1.3, 1.1, [M[0], M[1], M[3], M[4]], kn)
        for x in range(11, 17): s.p(x, 12, M[2] if x > 13 else M[1])                                         # the mail's collar
        if bk():
            for x in range(12, 16): s.p(x, 11, M[1] if x < 14 else M[2])                                     # from behind: the coif's fold over the nape
    def b_berserker(s, r):
        Sh = O('berserker', r); L = LEATH['unc'] if r in ('unc', 'leg') else LEATH[r]; T = TRIM[r]
        legs(s, TROUS if r != 'anc' else DLEATH, 0)                                                        # wool breeches, cross-gartered
        for (x, y) in ((14, 29), (16, 30), (14, 31), (16, 32), (10, 30), (12, 31), (11, 29)): s.p(x, y, HEMP[2])
        k = skirt(s, L, 27.6, .9)                                                                          # a leather kilt of strips
        for x in (11, 13, 15):
            for y in range(24, 28):
                if (x, y) in k: s.p(x, y, L[3])
        torso(s, L, 0, .25)                                                                                # a sleeveless jerkin, laced, the arms bare
        if bk():                                                                                            # from behind: the harness crossed over the back, a ring where it meets
            line(s, 10, 13, 16, 21, DLEATH[1]); line(s, 16, 13, 10, 21, DLEATH[2]); s.p(13, 17, T[0]); s.p(12, 17, T[1])
            band(s, [(x, y) for y in (21, 22) for x in range(10, 17)], Sh); s.p(10, 23, Sh[1]); s.p(10, 24, Sh[2]); s.p(9, 25, Sh[2])   # the sash's knot at the side
        else:
            for y in range(14, 21, 2): s.p(14, y, L[3]); s.p(13, y + 1, HEMP[1])
            line(s, 10, 13, 16, 21, DLEATH[1]); line(s, 11, 13, 17, 20, DLEATH[2])                         # a crossed harness
            s.p(13, 17, T[0]); s.p(14, 17, T[1])
            band(s, [(x, y) for y in (21, 22) for x in range(10, 17)], Sh); s.p(16, 23, Sh[1]); s.p(16, 24, Sh[2]); s.p(17, 25, Sh[2])   # the sash, knotted
        shoes(s, FURD)
        fur = polyp([(9, 12.2), (17.8, 12.2), (18.6, 14.8), (16, 15.4), (13.4, 14.6), (10.6, 15.6), (8.4, 15)] if not bk() else
                    [(9, 12.2), (17.8, 12.2), (18.4, 14.8), (16.4, 16.2), (13.4, 17), (10.4, 16.4), (8.4, 15)])     # fur over the shoulders (lower down the back)
        band(s, fur, FURR)
        for (x, y) in fur:
            if (x + y*2) % 3 == 0: s.p(x, y, FURR[2] if y > 13 else FURR[0])
        if r != 'unc':                                                                                      # arm rings
            for (x, y) in ((8, 17), (9, 17), (18, 17), (19, 17)): s.p(x, y, T[1] if x % 2 else T[0])
    def b_ranger(s, r):
        C = O('ranger', r); L = LEATH[r]; T = TRIM[r]
        if bk(): return b_ranger_back(s, r, C, L, T)
        band(s, polyp([(9.2, 12.4), (12, 12.4), (12.2, 20), (11.4, 30.4), (8.4, 30.8), (7, 27.4), (7.8, 16)]), C, 1, (.4, .8))   # the cloak behind
        for y in range(18, 30, 3): s.p(9, y, C[3])
        legs(s, TROUS, 0)
        sleeve(s, 'far', LINEN[1:] + [LINEN[3]], 'wrist')
        torso(s, LINEN, 0, .2)
        jer = set(polyp([(10.4, 13.4), (16.6, 13.4), (17.2, 17), (16.6, 21.6), (17, 26.2), (13.4, 26.6), (10, 26.2), (10.4, 21.6), (9.8, 17)]))
        band(s, jer, L)
        for y in range(15, 26, 2): s.p(13, y, L[3]); s.p(14, y, HEMP[1] if y < 21 else L[2])                 # laced up the front
        belt(s, DLEATH, 21, T)
        band(s, [(15, 22), (16, 22), (15, 23), (16, 23)], L, 1); s.p(15, 22, T[1])                           # a pouch
        shoes(s, LEATH['unc'])
        sleeve(s, 'near', LINEN[1:] + [LINEN[3]], 'wrist')
        for (x, y) in seg(19.2, 19.2, 20.1, 20.1, .8): s.p(x, y, L[1])                                     # the bracer on the bow arm
        band(s, polyp([(9.4, 11.6), (14.8, 11.6), (15.4, 13.4), (12.6, 14.8), (9.2, 14.4)]), C)              # the hood lying down
        s.p(12, 13, C[3]); s.p(13, 13, C[2])
        if GEM[r]: lit(s, 15, 12, GEM[r][1])
        else: s.p(15, 12, T[1])
    def b_ranger_back(s, r, C, L, T):
        """the ranger from behind: the cloak over the back from the shoulders to the knees, the hood lying on it"""
        legs(s, TROUS, 0)
        sleeve(s, 'near', LINEN[1:] + [LINEN[3]], 'wrist')                                                  # (the bow arm, beyond the body from behind)
        for (x, y) in seg(19.2, 19.2, 20.1, 20.1, .8): s.p(x, y, L[1])
        torso(s, LINEN, 0, .2); belt(s, DLEATH, 21, T)
        shoes(s, LEATH['unc'])
        sleeve(s, 'far', LINEN[1:] + [LINEN[3]], 'wrist')
        cl = polyp([(9.2, 12.4), (16.6, 12.4), (17.4, 16), (17.6, 24), (17, 30.2), (13, 30.8), (9.2, 30.6), (7.8, 26.4), (8, 16)]); Cs = set(cl)
        band(s, cl, C, 0, (.34, .76))
        for (x0, y0) in ((10, 18), (12, 20), (15, 19)): line(s, x0, y0, x0 + (1 if x0 > 13 else -1 if x0 < 11 else 0), 30, C[2])   # its folds
        for (x, y) in Cs:
            if (x, y + 1) not in Cs: s.p(x, y, C[3])
        hd = polyp([(10, 11.8), (16.2, 11.8), (16, 14), (13.2, 16.6), (10.4, 14.2)]); Hs = set(hd)                # the hood lying on the shoulders
        band(s, hd, C, 0)
        for (x, y) in Hs:
            if (x, y + 1) not in Hs: s.p(x, y, C[3])
        s.p(13, 13, C[2]); s.p(13, 14, C[3]); s.p(12, 13, C[2])
    def b_rogue(s, r):
        C = O('rogue', r); L = DLEATH if r in ('unc', 'rar') else LEATH[r]; T = TRIM[r]
        legs(s, WOOLD, 0)
        sleeve(s, 'far', WOOLD[1:] + [WOOLD[3]], 'wrist')
        torso(s, L, 0, .3, 26); skirt(s, L, 26.6, .3, top=22)
        if bk():                                                                                            # from behind: the straps crossed over the back, buckled where they meet
            line(s, 10, 14, 16, 20, DLEATH[3]); line(s, 16, 14, 10, 20, DLEATH[3]); s.p(13, 17, T[1]); s.p(12, 17, T[2])
        else:
            for (x0, y0, x1, y1) in ((10, 15, 16, 18), (10, 18, 16, 21)): line(s, x0, y0, x1, y1, DLEATH[3])     # buckled straps across
            for (x, y) in ((15, 17), (15, 20)): s.p(x, y, T[1])
        belt(s, DLEATH, 22, T)
        for (x, y) in ((10, 23), (10, 24), (10, 25), (11, 25)): s.p(x, y, STEEL['unc'][3])                      # a knife's sheath at the hip
        shoes(s, DLEATH)
        sleeve(s, 'near', WOOLD[1:] + [WOOLD[3]], 'wrist')
        for (x, y) in seg(19.2, 19.2, 20.1, 20.1, .8): s.p(x, y, L[1])
        if bk():                                                                                            # the scarf's knot at the nape, its ends hanging down the back
            band(s, polyp([(10.4, 11.6), (16.6, 11.4), (16.8, 13.2), (10.4, 13.4)]), C)
            for (x, y, c) in ((12, 14, 1), (13, 14, 2), (12, 15, 1), (12, 16, 2), (13, 15, 3), (11, 17, 2)): s.p(x, y, C[c])
        else:
            band(s, polyp([(10.4, 11.6), (16.6, 11.4), (17, 13.6), (13.6, 14.6), (10, 13.8)]), C)                  # the scarf about the neck
            s.p(11, 14, C[2]); s.p(10, 15, C[2]); s.p(10, 16, C[3])
    def robe(s, R, bottom=33.8, flare=1.4):
        torso(s, R, 0, .35); skirt(s, R, bottom, flare, top=20)
    def b_mage(s, r, war=False):
        C = O('warlock' if war else 'mage', r); T = TRIM[r]; R = BLKROBE if war else C; L2 = C if war else ramp4(hexmix(OUT['mage'][r], '#f0e0c0', .5))
        sleeve(s, 'far', R, 'bell')
        robe(s, R)
        if bk():                                                                                            # from behind: the robe's back seam, its hood lying down
            for y in range(21, 34): s.p(13, y, R[2]) if s.get(13, y) else None
            hd = polyp([(10, 12), (16.4, 12), (16, 15), (13.2, 18.4), (10.4, 15)]); Hs = set(hd); band(s, hd, R, 0)
            for (x, y) in Hs:
                if (x, y + 1) not in Hs: s.p(x, y, L2[1] if not war else C[1])                              # the hood's lining at its rim
            s.p(13, 14, R[2]); s.p(13, 15, R[3])
        else:
          P = set(polyp([(12.4, 13), (14.6, 13), (15, 33.6), (12, 33.6)]))                                      # the front panel and its trim
          band(s, P, L2, 0)
          for (x, y) in P:
            if (x - 1, y) not in P or (x + 1, y) not in P: s.p(x, y, T[1] if r != 'unc' else L2[2])
        for x in range(9, 19):
            if s.get(x, 33): s.p(x, 33, T[2])
        belt(s, HEMP if not war else ramp4('#6e6a78'), 20, T if r != 'unc' else None, 10, 17)
        if war and bk():
            band(s, polyp([(9.4, 10.8), (17.6, 10.8), (17.8, 14.2), (13.4, 14.8), (9.2, 14.4)]), BLKROBE, 0)      # the high collar round the back of the neck
            for x in range(10, 17): s.p(x, 11, BLKROBE[1] if x < 14 else BLKROBE[2])
        elif war:
            s.p(14, 20, '#e8e0c8'); s.p(14, 21, '#a89c88')                                                   # a skull clasp
            band(s, polyp([(9.4, 10.8), (11.2, 11.2), (11.6, 13.6), (9.2, 14.4)]), BLKROBE, 0)                   # the high collar
            band(s, polyp([(15.6, 11.2), (17.6, 10.8), (17.8, 14.4), (15.6, 13.6)]), BLKROBE, 1)
        else:
            band(s, [(15, 21), (16, 21), (15, 22), (16, 22)], LEATH['unc'], 1)                               # a pouch on the belt
        shoes(s, ramp4('#5a4a44'))
        sleeve(s, 'near', R, 'bell', cuff=T)
        if GEM[r] and not bk(): lit(s, 13, 13, GEM[r][1]); s.p(13, 14, T[1])
    def b_cleric(s, r):
        C = O('cleric', r); T = TRIM[r]; AL = ramp4('#ece6d6')
        sleeve(s, 'far', AL, 'bell')
        robe(s, AL, 33.8, 1.0)
        if r in ('epi', 'leg', 'anc'): mail(s, [(x, y) for y in range(29, 34) for x in range(8, 19) if s.get(x, y)], STEEL[r])   # mail under the alb's hem
        sc = polyp([(11.6, 12.8), (15.4, 12.8), (15.8, 30), (11.2, 30)])                                        # the scapular
        band(s, sc, C, 0, (.36, .72)); P = set(sc)
        for (x, y) in P:
            if (x, y + 1) not in P or (x - 1, y) not in P or (x + 1, y) not in P: s.p(x, y, T[1])
        if not bk(): emblem(s, 'sun' if r in ('leg', 'anc') else 'cross', TRIM['leg'] if r != 'unc' else ramp4('#f6f0dc'), 13, 16)   # (a scapular hangs behind as before, plain)
        belt(s, HEMP, 21, None, 10, 17); s.p(16, 22, HEMP[1]); s.p(16, 23, HEMP[2]); s.p(16, 24, HEMP[3])
        shoes(s, LEATH['unc'])
        sleeve(s, 'near', AL, 'bell', cuff=T)
    def b_bard(s, r):
        C = O('bard', r); T = TRIM[r]; LN = ramp4(hexmix(OUT['bard'][r], '#f4e8c8', .62)); L = LEATH[r]
        legs(s, ramp4(hexmix(OUT['bard'][r], '#2a2430', .45)), 0)
        sleeve(s, 'far', C, 'wrist')
        torso(s, C, 0, .35, 25); skirt(s, C, 26.2, .6, top=22)                                                 # the doublet and its skirt
        for (x, y) in ((11, 15), (12, 17), (11, 19), (15, 15), (16, 17), (15, 19)): s.p(x, y, LN[0])           # slashed, the lining showing
        if bk():
            for y in range(14, 22): s.p(13, y, C[2])                                                            # from behind: the doublet's back seam
        else:
            for y in range(14, 22, 2): s.p(13, y, T[1])                                                         # buttons down the front
        belt(s, L, 22, T)
        shoes(s, L)
        sleeve(s, 'near', C, 'wrist')
        kf, kn = (0, 1) if bk() else (1, 0)
        blob(s, 18.2, 15.4, 1.6, 1.6, C, kn); s.p(18, 15, LN[0]); s.p(19, 16, LN[1])                            # a puffed shoulder, slashed
        blob(s, 9.4, 15.4, 1.4, 1.5, C, kf); s.p(9, 15, LN[1])
        cape = polyp([(8.6, 12.2), (12.6, 12.4), (11.8, 20.6), (8.2, 21.2), (7.4, 17)] if not bk() else          # a half-cape over the far shoulder (over the back, from behind)
                     [(8.4, 12.2), (14.4, 12.4), (14.2, 21.4), (8.2, 21.8), (7.4, 17)]); Cs = set(cape)
        band(s, cape, LN, 1)
        for (x, y) in cape:
            if (x, y + 1) not in Cs: s.p(x, y, T[1])
        for x in range(11, 17): s.p(x, 12, LN[0] if x < 14 else LN[1])                                          # the collar
    BODY = {'knight': b_knight, 'paladin': lambda s, r: b_knight(s, r, True), 'berserker': b_berserker, 'ranger': b_ranger, 'rogue': b_rogue,
            'mage': b_mage, 'warlock': lambda s, r: b_mage(s, r, True), 'cleric': b_cleric, 'bard': b_bard}
    for cls in CLS:
        for r in RARS:
            s = new(); BODY[cls](s, r); reg82('hb_%s_%s' % (cls, r), s)
    globals()['_H82_GEAR'] = dict(STEEL=STEEL, TRIM=TRIM, GEM=GEM, LINEN=LINEN, IVORY=IVORY, LEATH=LEATH, DLEATH=DLEATH, FURR=FURR, FURD=FURD, TROUS=TROUS,
        WOOLD=WOOLD, BLKROBE=BLKROBE, HEMP=HEMP, OUT=OUT, O=O, FAR=FAR, NEAR=NEAR, LEGF=LEGF, LEGN=LEGN, TORSO=TORSO, sleeve=sleeve, legs=legs, shoes=shoes,
        torso=torso, skirt=skirt, belt=belt, mail=mail, plate=plate, emblem=emblem, robe=robe, RARS=RARS, CLS=CLS, grow=grow)

_H82b()

# ====================================================================== headgear, armour pieces, gloves, boots, the paths' capes and crests
def _H82c():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']
    G = _H82_GEAR; STEEL, TRIM, GEM, LEATH, DLEATH, FURR, FURD, BLKROBE, HEMP, O, FAR, NEAR, LEGF, LEGN, mail, plate, RARS, CLS, LINEN = (G[k] for k in
        ('STEEL', 'TRIM', 'GEM', 'LEATH', 'DLEATH', 'FURR', 'FURD', 'BLKROBE', 'HEMP', 'O', 'FAR', 'NEAR', 'LEGF', 'LEGN', 'mail', 'plate', 'RARS', 'CLS', 'LINEN'))
    P5 = lambda M: M if len(M) < 5 else [M[0], M[1], M[3], M[4]]
    COVER = {}
    def skull(cx=13, cy=7.2, rx=3.9, ry=3.4, cond=None): return ell(cx, cy, rx, ry, cond)
    def edge(s, P, c, sides='b'):
        P = set(P)
        for (x, y) in P:
            if ('b' in sides and (x, y + 1) not in P) or ('t' in sides and (x, y - 1) not in P) or ('s' in sides and ((x - 1, y) not in P or (x + 1, y) not in P)): s.p(x, y, c)
    # ------------------------------------------------------------------ helms
    def kettle(s, M, T):
        band(s, skull(13, 6.2, 3.7, 3.4, lambda x, y: y <= 6), P5(M))
        band(s, polyp([(7.6, 6.2), (18.6, 6.2), (17.6, 7.6), (8.6, 7.6)]), P5(M), 1)                       # the brim, down at the edge
        for x in range(9, 18): s.p(x, 7, M[3] if x > 14 else M[2])
        if bk():
            s.p(12, 3, M[0]); s.p(10, 6, T[1]); s.p(13, 6, T[2]); s.p(15, 6, T[2]); s.p(13, 4, M[2]); s.p(13, 5, M[3])   # the rivets round the back, the seam of its dome
        else: s.p(12, 3, M[0]); s.p(13, 6, T[1]); s.p(11, 6, T[2])                                             # a rivet band
    def nasal(s, M, T):
        band(s, polyp([(9.6, 7.6), (10.4, 5), (13, 2.2), (15.6, 5), (16.6, 7.6)]), P5(M))
        for x in range(10, 17): s.p(x, 7, T[1] if x % 2 else T[2])
        if bk():
            for y in range(3, 7): s.p(13, y, M[3] if y > 3 else M[2])                                       # from behind: the seam where its plates meet
            band(s, [(x, 8) for x in range(10, 17)], P5(M), 1)                                                  # the neck guard
        else: dots(s, [(16, 8), (16, 9)], M[1]); s.p(16, 10, M[2])                                            # the nasal down the nose
        s.p(12, 3, M[0]); s.p(11, 4, M[0])
    def bascinet(s, M, T, aventail=True):
        band(s, polyp([(9.4, 8), (10, 5), (12.6, 2.6), (15.2, 4.4), (16.8, 7.6), (16.6, 8)]), P5(M))
        s.p(12, 3, M[0]); s.p(11, 4, M[0])
        if bk() and not aventail:                                                                             # from behind: its tail drawn down over the nape in two lames
            for x in range(10, 17): s.p(x, 8, M[2] if x < 13 else M[3]); s.p(x, 9, M[3] if x < 15 else M[4])
            for y in range(4, 8): s.p(13, y, M[3])
        if aventail:                                                                                         # the mail curtain, open at the face (closed behind)
            A = [(x, y) for y in range(8, 14) for x in range(9, 17) if bk() or (x <= 12 or y >= 11) and not (y < 11 and x >= 13)]
            A = [(x, y) for (x, y) in A if not (y >= 12 and x >= 15) or bk() and y < 13]
            mail(s, A, M, 0)
            for x in range(9, 17): s.p(x, 8, T[1]) if s.get(x, 8) else None
    def greathelm(s, M, T, slit='#1c1620', cross=True):
        band(s, polyp([(9.6, 4), (16.6, 4), (17, 12.4), (9.4, 12.4)]), P5(M), 0, (.28, .7))
        for x in range(10, 17): s.p(x, 4, M[1] if x < 14 else M[2])
        if bk():                                                                                             # from behind: plain plates, a riveted seam down the middle, the lacing at the nape
            for y in range(5, 12): s.p(13, y, T[1] if cross and y % 2 else M[3])
            for x in range(10, 17): s.p(x, 11, M[3] if x % 2 else M[4])
            for y in range(5, 12): s.p(10, y, M[1])
            return
        for x in range(12, 17): s.p(x, 8, slit)                                                              # the sight
        s.p(17, 8, M[3])
        for (x, y) in ((15, 10), (16, 11), (15, 11)): s.p(x, y, M[4])                                       # breaths
        if cross:
            for y in range(5, 12): s.p(14, y, T[1]) if y != 8 else None
            for x in range(12, 17): s.p(x, 6, T[1]) if s.get(x, 6) else None
        for y in range(5, 12): s.p(10, y, M[1])
    def sallet(s, M, T, plume=None):
        band(s, polyp([(8.6, 9.6), (9.6, 5.4), (12.4, 3.4), (15.6, 4.2), (17, 7.2), (17.2, 11.6), (14.6, 12.6), (12, 11.2), (9.8, 11.2)]), P5(M))
        if bk():                                                                                             # from behind: its comb down the back to the flared tail, no sight
            for y in range(4, 10): s.p(12, y, M[0] if y < 7 else M[1]); s.p(13, y, M[3])
            line(s, 9, 10, 16, 11, M[3]); s.p(12, 4, M[0])
        else:
          for x in range(12, 17): s.p(x, 8, '#1c1620')
          line(s, 12, 9, 17, 9, M[1]); s.p(12, 4, M[0]); s.p(13, 4, M[0])
          for y in range(5, 8): s.p(14, y, T[1])
        if plume:
            for (x, y, c) in ((11, 3, 0), (10, 2, 0), (9, 2, 1), (8, 3, 1), (7, 4, 2), (12, 2, 1), (11, 1, 1), (10, 1, 2), (8, 2, 2), (7, 3, 3)): s.p(x, y, plume[c])
    def wings(s, C=('#ffffff', '#e2e6ee', '#aab2c4')):
        for (x, y, c) in ((8, 6, 0), (7, 5, 0), (6, 4, 1), (7, 6, 1), (6, 5, 2), (8, 7, 2), (17, 6, 1), (18, 5, 1), (18, 6, 2)): s.p(x, y, C[c])
    def hood(s, C, T=None, peak=True, deep=False):
        if bk():                                                                                              # from behind: the hood whole, its back seam, gathered at the nape
            P = polyp([(8.6, 12.6), (9, 6.6), (10.6, 3.8), (13.2, 3), (15.6, 4), (17.2, 6.4), (17, 10.6), (16.2, 12.8), (13.2, 13.4)]); band(s, P, C)
            if peak: s.p(9, 5, C[1]); s.p(8, 6, C[1])
            for y in range(4, 11): s.p(13 if y < 8 else 12, y, C[2])
            for (x, y) in ((11, 12), (12, 12), (14, 12), (15, 12)): s.p(x, y, C[3])
            return
        P = polyp([(8.6, 12.6), (9, 6.6), (10.6, 3.8), (13.2, 3), (15.6, 4), (17.4, 6.4), (16.8, 7.2), (13.6, 6.8), (12.6, 7.8), (12.2, 11.6), (13.2, 12.8)])
        band(s, P, C)                                                                                         # the face left open under its brow
        if peak: s.p(9, 5, C[1]); s.p(8, 6, C[1])
        for (x, y) in ((13, 6), (14, 6), (15, 6), (16, 6), (12, 7), (12, 8), (12, 9), (12, 10)): s.p(x, y, C[2])   # the hood's rim, in shade
        if deep:                                                                                               # drawn forward, the face in its shadow
            band(s, polyp([(13, 6.4), (17.2, 6.4), (17.2, 8), (13, 7.6)]), C, 1)
        if T: s.p(13, 12, T[1])
    def mask(s, C):
        if bk(): s.p(10, 9, C[2]); s.p(9, 10, C[3]); return                                                  # from behind: only its tie at the back of the head
        band(s, [(13, 10), (14, 10), (15, 10), (16, 10), (13, 11), (14, 11), (15, 11), (16, 9), (17, 9)], C, 1)
    def pointed(s, C, T, tall=False, star=None):
        top = 0 if tall else 1
        band(s, polyp([(10.6, 5.8), (11.6, 3.4), (12.4, top + .6), (11, top - 1), (13.6, top + .8), (15.6, 5.8)]), C)
        band(s, polyp([(7.4, 6.4), (18.8, 6.4), (17.6, 7.6), (8.6, 7.6)]), C, 1)                          # the brim, above the eyes
        for x in range(11, 16): s.p(x, 5, T[1] if x % 2 else T[2])
        if star and not bk(): lit(s, 13, 5, star[0]); lit(s, 12, 5, star[1])
        if bk():                                                                                              # from behind: the cone's seam, the band's knot and its tails
            for y in range(top + 1, 5): s.p(12, y, C[2])
            s.p(11, 6, T[0]); s.p(12, 6, T[1]); s.p(11, 7, T[1]); s.p(11, 8, T[2]); s.p(12, 8, T[2])
    def circlet(s, T, gem=None, crown=False, halo=False):
        for x in range(10, 17): s.p(x, 6, T[1] if x < 14 else T[2])
        s.p(10, 7, T[2])
        if bk(): s.p(12, 6, T[2]); s.p(13, 6, T[1])                                                           # from behind: its clasp, no stone
        elif gem: lit(s, 14, 6, gem[1]); lit(s, 14, 5, gem[0])
        if crown:
            for x in (11, 13, 15): s.p(x, 5, T[0]); s.p(x, 4, T[1])
            if gem and not bk(): lit(s, 13, 4, gem[1])
        if halo:
            for (x, y) in ((10, 3), (11, 2), (12, 2), (13, 2), (14, 2), (15, 2), (16, 3)): lit(s, x, y, '#fff6c8')
    def headband(s, C, T=None):
        for x in range(10, 17): s.p(x, 6, C[1] if x < 14 else C[2])
        if bk(): s.p(12, 7, C[1]); s.p(13, 7, C[2]); s.p(12, 8, C[1]); s.p(13, 9, C[2]); s.p(12, 10, C[2]); s.p(13, 11, C[3])   # from behind: the knot, its tails down the nape
        else: s.p(10, 7, C[2]); s.p(9, 8, C[1]); s.p(9, 9, C[2]); s.p(8, 10, C[2])                            # its tails
        if T:
            for x in (11, 14): s.p(x, 6, T[1])
    def pelt(s, F, bear=False):
        if bk():                                                                                              # from behind: the beast's back over the head and down the shoulders
            P = polyp([(8.4, 14), (8.6, 7.6), (10.4, 4.2), (14, 3.4), (17.2, 5.4), (17.4, 10), (16.4, 13.4), (13, 14.8)]); band(s, P, F)
            for (x, y) in P:
                if (x*2 + y) % 3 == 0: s.p(x, y, F[2] if y > 6 else F[0])
            for y in range(5, 14): s.p(13, y, F[2] if y % 2 else F[3])                                          # the line of its spine
            if bear: band(s, polyp([(11.4, 2.6), (16.6, 3), (17.4, 5), (12.4, 5.6)]), ['#f2ead2', '#cdbf9e', '#968a72', '#5c5460'])   # the skull's crown
            else: dots(s, [(12, 3), (15, 3)], F[0]); s.p(12, 2, F[1]); s.p(15, 2, F[1])                         # the ears' backs
            return
        P = polyp([(8.4, 14), (8.6, 7.6), (10.4, 4.2), (14, 3.4), (17.2, 5.4), (17.4, 7.2), (14.4, 6.6), (11.8, 7.8), (11.8, 12), (12.6, 14)])
        band(s, P, F)
        for (x, y) in P:
            if (x*2 + y) % 3 == 0: s.p(x, y, F[2] if y > 6 else F[0])
        if bear:
            band(s, polyp([(12, 2.6), (17.2, 3.4), (18.6, 5.4), (16.6, 6.8), (12.6, 6.4)]), ['#f2ead2', '#cdbf9e', '#968a72', '#5c5460'])   # a bear's skull, its brow
            dots(s, [(15, 4), (17, 4)], '#2a2024'); s.p(18, 6, '#e8e0c8'); s.p(17, 7, '#e8e0c8')
        else:
            dots(s, [(13, 3), (16, 4)], F[0]); s.p(12, 2, F[1]); s.p(16, 3, F[1]); lit(s, 15, 5, '#f0c050')   # the wolf's ears, its eye
            band(s, [(17, 5), (18, 6), (17, 6)], F, 1)
    def horned(s, M, T):
        band(s, skull(13, 7, 3.6, 3.3, lambda x, y: y <= 7), P5(M))
        for x in range(10, 17): s.p(x, 7, T[1] if x % 3 else T[2])
        if bk(): band(s, [(x, 8) for x in range(10, 17)], P5(M), 1)                                            # from behind: the neck guard
        else:
            for (x, y) in ((14, 8), (16, 8), (15, 9)): s.p(x, y, M[2])                                      # the spectacle round the eyes
            s.p(15, 8, M[1])
        for (x, y, c) in ((9, 5, 0), (8, 4, 0), (8, 3, 1), (9, 2, 1), (17, 5, 1), (18, 4, 1), (18, 3, 2)): s.p(x, y, ['#f0e4c4', '#c2a882', '#8a7058'][c])
    def beret(s, C, T, plume=None, wide=False):
        if wide:
            band(s, polyp([(7.6, 7.2), (10, 4.6), (14, 3.6), (17.6, 5.4), (19, 7.4), (16, 7.6), (12, 7.8)]), C)
        else:
            band(s, polyp([(9.4, 7), (10.2, 4.4), (13.4, 3.4), (17, 4.8), (17.6, 6.6), (14, 6.6), (11.4, 7.6)]), C)
        for x in range(10, 16): s.p(x, 7 if wide else 6, T[2]) if s.get(x, 7 if wide else 6) else None
        if bk():                                                                                              # from behind: the band's bow and its ribbons
            yb = 7 if wide else 6
            s.p(12, yb, T[0]); s.p(13, yb, T[1]); s.p(12, yb + 1, T[1]); s.p(13, yb + 2, T[2]); s.p(12, yb + 2, C[2])
        if plume:
            for (x, y, c) in ((10, 3, 0), (9, 2, 0), (8, 1, 1), (7, 1, 1), (6, 2, 2), (11, 4, 1), (7, 0, 2)): s.p(x, y, plume[c])
    def mitre(s, T):
        W2 = ramp4('#ece6d6')
        band(s, polyp([(10.4, 7.4), (10.6, 3.4), (13.2, .6), (15.8, 3.4), (16, 7.4)]), W2)
        for y in range(1, 8): s.p(13, y, T[1])
        for x in range(10, 17): s.p(x, 7, T[1])
        if bk():                                                                                              # from behind: the two lappets hanging down the back
            for (x, k) in ((11, 0), (15, 1)):
                for y in range(8, 13): s.p(x, y, W2[1 + k])
                s.p(x, 13, T[1])
        else: lit(s, 13, 3, '#f6d6ff')
    def cowl(s, R, L, horns=None):
        if bk():                                                                                              # from behind: the cowl whole, its seam
            P = polyp([(8.6, 13.6), (9, 6.6), (10.8, 3.6), (13.4, 3), (16, 4.2), (17.6, 7.6), (17.6, 12), (15.8, 13.8), (13.4, 14)]); band(s, P, R)
            for y in range(4, 12): s.p(13, y, R[2])
            for x in range(10, 17): s.p(x, 13, R[3])
            if horns:
                for (x, y, c) in ((10, 3, 1), (9, 2, 0), (9, 1, 0), (10, 0, 1), (16, 3, 1), (17, 2, 1), (17, 1, 2), (16, 0, 2)): s.p(x, y, horns[c])
            return
        P = polyp([(8.6, 13.6), (9, 6.6), (10.8, 3.6), (13.4, 3), (16, 4.2), (17.6, 7.6), (17.6, 10.4), (16.4, 8.2), (14.2, 7.2), (12.6, 8), (12.4, 12), (13.4, 13.6)])
        band(s, P, R)
        for (x, y) in ((13, 7), (14, 7), (15, 8), (16, 8), (12, 8), (12, 9), (12, 10), (12, 11)): s.p(x, y, L[2])   # the lining at the rim
        for (x, y) in ((13, 8), (14, 8)): s.p(x, y, '#1c1620')
        if horns:
            for (x, y, c) in ((10, 3, 1), (9, 2, 0), (9, 1, 0), (10, 0, 1), (16, 3, 1), (17, 2, 1), (17, 1, 2), (16, 0, 2)): s.p(x, y, horns[c])
    HELM = {}
    def hk(cls, r, b3):
        M = STEEL[r]; T = TRIM[r]; s = new()
        if cls in ('knight', 'paladin'):
            pal = cls == 'paladin'
            if b3:
                sallet(s, M if not pal else STEEL['epi'] if r != 'anc' else M, T, ramp4(O(cls, r)[1]) if not pal else ['#ffffff', '#f4ecd0', '#cbb68c', '#94805a'])
                if pal: wings(s, ['#ffffff', '#f4ecd0', '#cbb68c']); circlet(s, T, GEM[r], True) if r in ('leg', 'anc') else None
                cov = 'full'
            elif r in ('leg', 'anc'):
                greathelm(s, M if not pal else STEEL['epi'], T, '#1c1620' if r == 'leg' else '#6a1420', True)
                if pal: wings(s)
                if r == 'anc' and not pal:
                    for (x, y, c) in ((12, 3, 0), (11, 2, 0), (10, 2, 1), (9, 3, 1), (13, 2, 1), (8, 4, 2)): s.p(x, y, ['#ff8a7a', '#d03a40', '#8a1a2a'][c])
                cov = 'full'
            elif pal:
                bascinet(s, M, T, False); wings(s); dots(s, [(10, 9), (10, 10), (11, 10)], M[2]); cov = 'cap'
            elif r == 'unc': kettle(s, M, T); cov = 'cap'
            elif r == 'rar': nasal(s, M, T); cov = 'cap'
            else: bascinet(s, M, T); cov = 'coif'
        elif cls == 'berserker':
            if b3: horned(s, M, T); cov = 'cap'
            elif r == 'unc': headband(s, ramp4('#c8483a')); cov = 'open'
            elif r == 'rar': headband(s, ramp4('#8c929e'), T); cov = 'open'
            elif r == 'epi': headband(s, ramp4('#e8b848'), GEM['epi']); (None if bk() else lit(s, 13, 6, GEM['epi'][1])); cov = 'open'
            elif r == 'leg': pelt(s, FURD); cov = 'cap'
            else: pelt(s, ramp4('#5c4a44'), True); cov = 'cap'
        elif cls == 'ranger':
            C = O('ranger', r); hood(s, C, T)
            if b3:
                for (x, y, c) in ((10, 4, 0), (9, 3, 0), (8, 2, 1), (7, 2, 1), (6, 3, 2)): s.p(x, y, ['#fff4dc', '#d8d0c0', '#9a8a7a'][c])
                if GEM[r] and not bk(): lit(s, 11, 5, GEM[r][1])
            cov = 'cap'
        elif cls == 'rogue':
            C = O('rogue', r); hood(s, C, T, deep=b3); mask(s, ramp4(hexmix(C[1], '#1c1820', .45)))
            if b3 and not bk():
                for (x, y) in ((14, 8), (16, 8)): lit(s, x, y, '#c8d0e0')
            cov = 'coif'
        elif cls in ('mage',):
            pointed(s, O('mage', r), T, b3, GEM[r] if b3 and GEM[r] else None); cov = 'cap'
        elif cls == 'warlock':
            cowl(s, BLKROBE, O('warlock', r), ['#f0e4c4', '#c2a882', '#8a7058'] if b3 or r in ('leg', 'anc') else None); cov = 'cap'
        elif cls == 'cleric':
            if b3: mitre(s, T); cov = 'cap'
            elif r == 'unc': circlet(s, TRIM['unc']); cov = 'open'
            elif r == 'rar': hood(s, ramp4('#ece6d6'), T, peak=False); cov = 'cap'
            elif r == 'epi': circlet(s, T, GEM['epi']); cov = 'open'
            elif r == 'leg': circlet(s, T, GEM['leg'], halo=True); cov = 'open'
            else: circlet(s, T, GEM['anc'], crown=True); cov = 'open'
        elif cls == 'bard':
            C = O('bard', r); beret(s, C, T, ['#ffffff', '#e8e0d0', '#b0a898'] if r == 'unc' else ramp4(hexmix(C[1], '#ffffff', .4)), b3); cov = 'cap'
        if cov in ('cap', 'coif') and not bk():                                                               # the eyes always show under a hood, a hat or an open helm
            for (x, y) in ((13, 8), (15, 8)): s.a[y][x] = None
        name = 'hh_%s_%s%s' % (cls, r, '_3' if b3 else ''); reg82(name, s)
        if not bk(): COVER[name] = cov
    for cls in CLS:
        for r in RARS:
            hk(cls, r, False); hk(cls, r, True)
    # ------------------------------------------------------------------ armour pieces by the chest's band (2, 3)
    # iq-m5-195 (the armour bands made to read at a glance, front and back): band 1 is the clothes alone; band 2 adds a
    # medium layer that changes the figure's value (plate shoulders and couters, a mail byrnie, a studded brigandine, a
    # knife bandolier, a contrasting mantle); band 3 changes the silhouette (raised layered pauldrons with tassets, a
    # spiked iron shoulder and a heavy pelt, a trimmed capelet, a standing collar and a stole, a skull pauldron, a mail
    # tippet). From behind (bk()) the same pieces are seen from the back: a culet for the tassets, straps crossing the
    # other way, a knife across the small of the back, a sigil worked on the mantle.
    def pauldron(s, cx, cy, M, k, size=0, T=None):
        """a shoulder plate: size 0 a small cop, 1 a spaulder past the arm's edge with its lame, 2 a great pauldron raised
        above the shoulder line with two lames and a lit flange"""
        rx, ry = ((2.0, 1.6), (2.5, 1.8), (2.9, 2.2))[size]
        P = blob(s, cx, cy, rx, ry, P5(M), k)
        if size >= 1:
            for (x, y) in P:
                if (x, y + 1) not in P: s.p(x, y, M[3])
            for n in range(size):                                                                      # the lames below, each a shade darker
                yy = int(cy + ry + .6) + n
                for x in range(int(cx - rx + 1 + n*.5), int(cx + rx - n*.5)): s.p(x, yy, M[min(4, 2 + n + (1 if x > cx else 0))])
        if size == 2:                                                                                  # the flange standing up on its top
            for x in range(int(cx - 1), int(cx + 2)): s.p(x, int(cy - ry), M[0])
        if T: s.p(int(cx), int(cy - ry + 1), T[1])
        return P
    def couter(s, x, y, M, k, T=None):
        blob(s, x, y, 1.3, 1.1, P5(M), k)
        if T: s.p(int(x), int(y), T[1])
    def studs(s, P, c, step=2, off=0):
        for (x, y) in P:
            if (x + off) % step == 0 and (y + off) % step == 1: s.p(x, y, c)
    def trim_hem(s, P, c):
        Ps = set(P)
        for (x, y) in Ps:
            if (x, y + 1) not in Ps: s.p(x, y, c)
    def ha(cls, r, b, bare=False):
        """bare (iq-m5-242): the pieces only (shoulders, couters, tassets, collars, capes), the chest left to the armour's own type"""
        M = STEEL[r]; T = TRIM[r]; s = new(); C = O(cls, r)
        B = bk(); kf, kn = (0, 1) if B else (1, 0)                                                     # (from behind the far shoulder is the near one)
        if cls in ('knight', 'paladin'):
            if cls == 'paladin' and r in ('leg', 'anc'): M = STEEL['epi']
            if bare: M = M[1:] + [hexmix(M[4], '#140e1c', .45)]                                          # (iq-m5-345) over a typed chest, the chest's deeper steel
            if cls == 'knight' and not bare:                                                              # iq-m5-209 (the user, 11 Nov): band 2 on
                # a coloured base under the steel: a brigandine of velvet over riveted plates (its own hue, not the steel's or
                # the surcoat's), the gorget, spaulders and couters over it; from behind its back panel with the rivets in rows
                Bg = ramp4({'anc': '#2e4a7e', 'epi': '#8a2a3a', 'leg': '#3a4f8e'}.get(r, '#9a3036'))      # crimson velvet against the surcoat's blue and purple; royal blue under the gold, deep blue on the ancient (its surcoat crimson)
                bp = polyp([(9.8, 12.8), (17.2, 12.8), (17.8, 16.4), (17.2, 21.8), (9.8, 21.8), (9.2, 16.4)]); Pb = set(bp)
                band(s, bp, Bg, 0, (.32, .7))
                for (x, y) in Pb:
                    if (x, y + 1) not in Pb: s.p(x, y, Bg[3])                                              # its hem in shadow
                    elif y % 3 == 1 and x % 2 == (0 if B else 1) and 10 <= x <= 17: s.p(x, y, T[0] if x < 13 else T[1])   # the plates' rivets in rows
                if B:
                    for y in range(14, 21): s.p(13, y, Bg[2])                                              # the back panel's seam
                else:
                    for y in range(14, 21): s.p(14, y, Bg[3]); s.p(13, y, Bg[1] if y < 17 else Bg[2])          # the two fronts meeting
                    for y in (15, 18): s.p(14, y, T[1]); s.p(15, y, Bg[3])                                   # buckled shut
                    for x in range(10, 17): s.p(x, 21, Bg[3] if x % 2 else Bg[2])                            # the skirt's lappets below
            band(s, [(x, y) for y in (11, 12) for x in range(11, 17)], P5(M))                             # the gorget
            if B:
                for x in range(11, 17): s.p(x, 12, M[3] if x % 2 else M[2])                              # from behind: its lames over the nape
            Tp = T if r != 'unc' else None
            sides = [(9.4, kf), (17.8, kn)] if not B else [(17.8, kn), (9.4, kf)]                        # the farther shoulder first
            for (cx, k) in sides:
                pauldron(s, cx, 13.6 if b == 3 else 13.8, M, k, 2 if b == 3 else 1, Tp)
            couter(s, 8.8, 18.4, M, kf, Tp if b == 3 else None); couter(s, 18.6, 18.2, M, kn, Tp if b == 3 else None)   # couters on both elbows
            if b == 3:
                if B:                                                                                     # a culet over the seat, in two lames
                    band(s, polyp([(10, 22.4), (17, 22.4), (17.2, 25.4), (9.8, 25.4)]), P5(M), 0)
                    line(s, 10, 24, 17, 24, M[3]); s.p(13, 23, M[3])
                else:
                    for side in (LEGF, LEGN):
                        blob(s, side[0][2], side[0][3], 1.5, 1.2, P5(M), 1 if side is LEGF else 0)          # knee cops
                        s.p(int(side[0][2]), int(side[0][3]), T[1])
                    for (x0, k) in ((10, 1), (14, 0)):                                                       # tassets over the thighs
                        band(s, polyp([(x0, 22.6), (x0 + 3.4, 22.6), (x0 + 3.2, 25.6), (x0 + .2, 25.6)]), P5(M), k)
                        line(s, x0, 24, x0 + 3, 24, M[3])
        elif cls == 'berserker':
            # band 2 and 3: a mail byrnie over the chest and the upper arms, the harness over it
            By = polyp([(10, 13.2), (16.8, 13.2), (17.4, 15), (16.8, 18.6), (16.4, 20.6), (10.6, 20.6), (10.4, 18.6), (9.8, 15)])
            if not bare:
              mail(s, By, M, 0)
              mail(s, seg(*FAR[0], 1.35), M, kf); mail(s, seg(*NEAR[0], 1.35), M, kn)
              for (x, y) in By:
                if (x, y + 1) not in set(By): s.p(x, y, M[3])                                              # its hem
            if bare: pass
            elif B: line(s, 10, 13, 16, 20, DLEATH[1]); line(s, 16, 13, 10, 20, DLEATH[2]); s.p(13, 17, T[0])
            else: line(s, 10, 13, 16, 20, DLEATH[1]); line(s, 11, 13, 17, 19, DLEATH[2]); s.p(13, 16, T[0])
            if b == 2:
                F = FURR; P = polyp([(9, 12.2), (17.8, 12.2), (18.4, 14.2), (16, 14.8), (13.4, 14.2), (10.6, 15), (8.4, 14.4)])
                band(s, P, F)
                for (x, y) in P:
                    if (x + y*2) % 3 == 0: s.p(x, y, F[2] if y > 13 else F[0])
            else:                                                                                           # a heavy dark pelt, an iron shoulder spiked
                F = FURD
                P = polyp([(8, 11.8), (18.6, 11.8), (19.8, 15.4), (16.6, 16.4), (13.4, 15.2), (10.4, 16.8), (7.4, 16)] if not B else
                          [(8, 11.8), (18.6, 11.8), (19.6, 15.4), (16.6, 17.4), (13.4, 18.2), (10.4, 17.6), (7.4, 16)])
                band(s, P, F, 0)
                for (x, y) in P:
                    if (x + y*2) % 3 == 0: s.p(x, y, F[2] if y > 13 else F[0])
                pauldron(s, 18.2, 14.2, M, kn, 1, T); s.p(18, 12, M[0]); s.p(19, 11, M[1]); s.p(17, 12, M[1])   # its spikes
                if B:
                    for (x, y) in ((15, 16), (14, 17), (13, 18), (12, 19), (11, 20)): s.p(x, y, M[2] if (x + y) % 2 else M[1])   # a chain across the back
                else:
                    for (x, y) in ((11, 16), (12, 17), (13, 18), (14, 19), (15, 20)): s.p(x, y, M[2] if (x + y) % 2 else M[1])   # a chain across
        elif cls in ('ranger', 'rogue'):
            L = LEATH[r] if cls == 'ranger' else (DLEATH if r in ('unc', 'rar') else LEATH[r])
            Lk = ramp4(hexmix(L[1], '#1c1428', .3))                                                      # a studded vest, darker than the jerkin under it
            Sm = STEEL['unc'] if r == 'unc' else STEEL[r]
            vest = polyp([(10.4, 13.4), (16.6, 13.4), (17.2, 17), (16.6, 21.2), (10.4, 21.2), (9.8, 17)])
            if not bare: band(s, vest, Lk); studs(s, vest, Sm[0])
            if not B and not bare:
                for y in range(14, 21): s.p(13, y, Lk[3])                                                  # its opening down the front
            band(s, [(x, y) for y in (11, 12) for x in range(11, 17)], C)                                  # a quilted collar
            for x in range(11, 17, 2): s.p(x, 12, C[2])
            if cls == 'rogue':
                if B:                                                                                       # from behind: the strap the other way, a knife across the small of the back
                    line(s, 16, 13, 10, 21, DLEATH[3])
                    for x in range(9, 15): s.p(x, 21, Sm[1] if x < 14 else Sm[2])
                    s.p(15, 21, DLEATH[1]); s.p(16, 21, DLEATH[0]); s.p(17, 21, T[1])
                else:                                                                                       # a bandolier of throwing knives
                    line(s, 10, 13, 16, 21, DLEATH[3])
                    for (x, y) in ((11, 14), (12, 16), (14, 18), (15, 20)): s.p(x, y, Sm[0]); s.p(x + 1, y, Sm[2])
            sides = [(9.2, kf), (17.8, kn)] if not B else [(17.8, kn), (9.2, kf)]
            if b == 3:
                cape = polyp([(8.4, 11.8), (17.8, 11.8), (19, 15.6), (13.4, 17), (8, 16.4)] if not B else
                             [(8.4, 11.8), (17.8, 11.8), (19, 15.6), (13.4, 18), (8, 16.6)])                 # a capelet, its hem trimmed
                band(s, cape, C); trim_hem(s, cape, T[1] if r != 'unc' else C[0])
                if B: s.p(13, 15, T[1]); s.p(13, 16, T[2])                                                  # its point
                for (cx, k) in sides:
                    pauldron(s, cx, 14.6, L, k, 1);
                    for dx in (-1, 1): s.p(int(cx) + dx, 14, Sm[0])                                        # steel studs on the leather
            else:
                for (cx, k) in sides: pauldron(s, cx, 14, L, k, 0, T)
        elif cls in ('mage', 'warlock', 'cleric'):
            if cls == 'warlock': Cm = C
            elif cls == 'mage': Cm = ramp4(hexmix(C[1], '#1c1428', .32))                                  # a mantle deeper than the robe
            else: Cm = ramp4(hexmix(C[1], '#f0e0c0', .35))
            Tm = T[1] if r != 'unc' else ramp4(hexmix(C[1], '#fff4dc', .6))[0]
            if cls == 'cleric' and not B:
                for (x0, k) in ((11, 0), (15, 1)):                                                         # a stole down the front
                    for y in range(12, 30): s.p(x0, y, C[k + (1 if y > 22 else 0)])
                    s.p(x0, 29, T[1]); s.p(x0, 30, T[2])
            low = 1 if b == 3 else 0
            P = polyp([(8.6, 11.6), (17.8, 11.6), (18.8, 14.8 + low), (13.4, 16.6 + low + (1 if B else 0)), (8, 15.8 + low)])
            if cls == 'cleric' and b == 3: mail(s, P, STEEL[r], 0)                                        # a mail tippet over the shoulders
            else: band(s, P, Cm)
            trim_hem(s, P, Tm)
            if B and cls == 'mage':                                                                          # a sigil worked on the back of the mantle
                for (x, y) in ((12, 13), (13, 12), (14, 13), (13, 14)): s.p(x, y, Tm)
            elif not B and cls != 'warlock': s.p(13, 12, Tm); s.p(13, 13, Cm[3])                             # the brooch at the throat
            if cls == 'cleric' and B:
                for x in (11, 15): s.p(x, 12, C[1]); s.p(x, 11, C[0])                                        # the stole round the back of the neck
            if cls in ('mage', 'warlock'):                                                                  # a broad girdle, a scroll case hung at the hip
                Gd = ramp4(Tm) if r != 'unc' else ramp4('#8a6a44')
                for x in range(10, 17): s.p(x, 20, Gd[1] if x < 13 else Gd[2])
                band(s, [(16, y) for y in range(21, 26)] + [(17, y) for y in range(21, 26)], ['#c8925e', '#9a6a40', '#6c4628', '#46301e'], 1 if B else 0)
                s.p(16, 21, Gd[0]); s.p(17, 25, Gd[2])
            if b == 3:
                if B: band(s, polyp([(9, 9.8), (17.8, 9.8), (18, 12.6), (9, 12.6)]), Cm, 0)                  # the tall collar round the back
                else:
                    band(s, polyp([(9, 9.8), (11, 10.4), (11.2, 12.6), (9, 12.6)]), Cm, 0)                      # the tall collar
                    band(s, polyp([(15.8, 10.4), (17.8, 9.8), (18, 12.6), (15.8, 12.6)]), Cm, 1)
                    lit(s, 13, 13, (GEM[r] or ('#fff2b0', '#f0c050'))[1]); s.p(12, 13, T[1]); s.p(14, 13, T[1])
                if cls == 'mage' and not B:                                                                   # a stole of the trim's colour down the front
                    for (x0, k) in ((12, 0), (14, 1)):
                        for y in range(14, 30): s.p(x0, y, ramp4(Tm)[k + (1 if y > 24 else 0)])
                if cls == 'warlock':                                                                          # a bone pauldron, a skull on the shoulder
                    BN = ['#f2ead2', '#cdbf9e', '#968a72', '#5c5460']
                    band(s, ell(18.2, 13.6, 2.2, 1.9), BN, kn)
                    if not B: s.p(18, 13, '#2a2024'); s.p(19, 13, '#2a2024'); s.p(19, 14, BN[2])           # its eyes
        elif cls == 'bard':
            if b == 2:
                if B: line(s, 16, 13, 10, 22, T[1]); line(s, 17, 13, 11, 22, C[2])                          # the sash across the back
                else: line(s, 10, 13, 16, 22, T[1]); line(s, 11, 13, 17, 22, C[2])                          # a sash across
                blob(s, 18.2, 15, 1.7, 1.7, C, kn); s.p(18, 15, T[0])
            else:
                cape = polyp([(8.2, 11.6), (13, 11.6), (12.6, 24), (8.6, 25), (6.6, 20)] if not B else
                             [(8.2, 11.6), (15, 11.8), (14.6, 24.4), (8.6, 25), (6.6, 20)]); Pc = set(cape)
                band(s, cape, C, 1 if not B else 0)
                for (x, y) in Pc:
                    if (x - 1, y) not in Pc and y < 18: s.p(x, y, FURR[1])
                for x in range(8, 14 if not B else 16): s.p(x, 12, FURR[0] if x % 2 else FURR[1])
                trim_hem(s, cape, T[1])
                if not B: s.p(16, 13, T[1])
        reg82('ha_%s_%s_%d%s' % (cls, r, b, '_p' if bare else ''), s)
    for cls in CLS:
        for r in RARS:
            for b in (2, 3): ha(cls, r, b)
    # ------------------------------------------------------------------ gloves and boots, by their own rarity and band
    KIND = {'knight': 'plate', 'paladin': 'plate', 'berserker': 'leather', 'ranger': 'leather', 'rogue': 'leather', 'bard': 'leather', 'mage': 'cloth', 'warlock': 'cloth', 'cleric': 'cloth'}
    def gloves(cls, r, b):
        s = new(); kd = KIND[cls]; M = STEEL[r]; T = TRIM[r]; L = LEATH[r]; C = O(cls, r)
        for side in ('far', 'near'):
            segs = FAR if side == 'far' else NEAR; hx, hy = (8.7, 22.6) if side == 'far' else (20.8, 21); k = 1 if side == 'far' else 0
            x1, y1 = segs[1][2], segs[1][3]; xm, ym = (segs[1][0] + x1)/2, (segs[1][1] + y1)/2
            if kd == 'plate' and b >= 2:
                if b == 3: plate(s, seg(xm, ym, x1, y1, 1.3), M, k); blob(s, xm, ym, 1.6, 1.1, P5(M), k)       # the flared cuff
                else: band(s, seg(xm, ym, x1, y1, 1.15), L, k)
                band(s, ell(hx, hy, 1.3, 1.15), P5(M) if b == 3 else [M[1], M[2], M[3], M[4]], k)
                if b == 2: mail(s, ell(hx, hy, 1.3, 1.15), M, k)
                if b == 3 and r != 'unc': s.p(int(xm), int(ym) - 1, T[1])
            elif kd == 'leather' or kd == 'plate':
                band(s, ell(hx, hy, 1.25, 1.1), L, k)
                if b >= 2:
                    band(s, seg(xm - .2, ym - .2, x1, y1, 1.15), L if b == 2 else DLEATH, k)                   # the bracer
                    for (x, y) in seg(xm, ym, x1, y1, .4): s.p(x, y, HEMP[1] if b == 2 else M[1])                # its lacing, or its plates
                    if b == 3:
                        for (x, y) in seg(xm, ym, x1, y1, 1.1)[::3]: s.p(x, y, T[0])                             # studs
            else:
                band(s, ell(hx, hy, 1.2, 1.05), ramp4('#e8e0cc') if b == 1 else C, k)
                if b == 3:
                    band(s, seg(xm, ym, x1, y1, .95), C, k)
                    if GEM[r]: lit(s, int(x1), int(y1) - 1, GEM[r][1])
                    else: s.p(int(x1), int(y1) - 1, T[1])
        reg82('hgl_%s_%s_%d' % (cls, r, b), s)
    def boots(cls, r, b):
        s = new(); kd = KIND[cls]; M = STEEL[r]; T = TRIM[r]; L = LEATH[r]; C = O(cls, r)
        top = {('plate', 1): 30, ('plate', 2): 28.6, ('plate', 3): 28.6, ('leather', 1): 31.4, ('leather', 2): 29.6, ('leather', 3): 28.4, ('cloth', 1): 33, ('cloth', 2): 31.4, ('cloth', 3): 31}[(kd, b)]
        for (Lg, k, fx) in ((LEGF, 1, (9, 13)), (LEGN, 0, (14, 18))):
            ax, ay = Lg[1][2], Lg[1][3]
            if top < 33: band(s, seg(ax, top, ax, ay, 1.2), L if kd != 'cloth' else (C if b > 1 else ramp4('#7a6a5a')), k)
            foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0], fx[1])]
            if bk(): foot = [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)] + [(x, 34) for x in range(fx[0] + 1, fx[1] - (1 if k else 0))]   # from behind: the heel
            band(s, foot, L if kd != 'cloth' else ramp4('#6a5a52'), k)
            if bk(): s.p(fx[0] + 1, 33, (L if kd != 'cloth' else ramp4('#6a5a52'))[0 if not k else 1])          # the heel catching the light
            if kd == 'plate' and b >= 2:
                band(s, seg(ax, top + .4, ax, ay - .2, 1.15), P5(M), k)                                     # the greave
                if b == 3:
                    if bk(): band(s, [(x, 34) for x in range(fx[0] + 1, fx[1] - (1 if k else 0))] + [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)], P5(M), k)   # the sabaton's heel
                    else: band(s, [(x, 34) for x in range(fx[0], fx[1] + 1)] + [(x, 33) for x in range(fx[0] + 1, fx[1] - 1)], P5(M), k); s.p(fx[1], 34, M[3])   # the sabaton, pointed
                    blob(s, ax, top - .2, 1.4, 1.1, P5(M), k)
                    if not bk(): s.p(int(ax), int(top), T[1])
            if kd == 'leather' and b >= 2:
                for x in range(int(ax - 1), int(ax + 2)): s.p(x, int(top), L[0] if b == 2 else L[1])            # the cuff turned down
                if b == 3: s.p(int(ax), int(top) + 2, T[1]); s.p(int(ax) + 1, int(top) + 2, T[2])                # a buckle
            if kd == 'cloth' and b == 3 and not bk(): s.p(fx[1] - 1, 34, T[1]); s.p(fx[1] - 2, 33, T[0])        # gilded toe caps
            if kd == 'cloth' and b == 2: s.p(int(ax), int(top), T[1])
        reg82('hbt_%s_%s_%d' % (cls, r, b), s)
    for cls in CLS:
        for r in RARS:
            for b in (1, 2, 3):
                if not bk(): gloves(cls, r, b)                                                              # (a hand of two or three pixels reads the same from behind)
                boots(cls, r, b)
    # ------------------------------------------------------------------ the paths' marks: a cape behind, a crest on the head
    PATHS = {'guardian': ('#4a6a9a', '#c8d0dc'), 'warlord': ('#a83a2a', '#e8b040'), 'templar': ('#e8e0c8', '#d03a32'), 'lightwarden': ('#f4ecd0', None),
             'bloodrager': ('#7a1a1a', None), 'ravager': (None, '#e8603a'), 'beastmaster': ('#6a5030', '#a0a8b0'), 'sharpshooter': (None, '#c83a3a'),
             'assassin': ('#2a2a34', '#6aa040'), 'trickster': ('#5a3a7a', None), 'pyromancer': ('#c8481a', None), 'frostweaver': ('#4a8ac8', None),
             'oracle': ('#6a5aa8', None), 'inquisitor': ('#8a2a2a', '#e8c040'), 'demonologist': ('#3a1a3a', None), 'hexblade': (None, '#5aa040'),
             'skald': ('#8a3a2a', '#e8c860'), 'minstrel': ('#4a8a6a', None)}
    for p, (cape, crest) in PATHS.items():
        if cape and bk():                                                                                  # from behind: over the whole back, gathered at the shoulders
            s = new(); C = ramp4(cape)
            P = polyp([(8.8, 12.2), (17.4, 12.2), (17.8, 16), (18.2, 24), (17.8, 31.4), (13, 32.2), (8.2, 31.8), (7, 24), (7.8, 15)]); Ps = set(P)
            band(s, P, C, 0, (.34, .78))
            for (x0, y0, x1) in ((10, 17, 9), (12, 20, 12), (15, 18, 16)): line(s, x0, y0, x1, 31, C[2])        # its folds
            for x in range(9, 18): s.p(x, 12, C[0] if x < 13 else C[1])                                        # the fold over the shoulders
            for (x, y) in Ps:
                if (x, y + 1) not in Ps: s.p(x, y, C[3])
            reg82('hc_' + p, s)
        elif cape:
            s = new(); C = ramp4(cape)
            P = polyp([(9.4, 12.4), (17, 12.4), (16.6, 20), (15.6, 31.4), (11, 32.2), (6.4, 31.2), (6.6, 22), (8.2, 15)])
            band(s, P, C, 1, (.36, .8))
            for (x0, y0) in ((8, 19), (10, 22), (7, 26)): line(s, x0, y0, x0 - 1, 31, C[3])                   # its folds
            for (x, y) in P:
                if (x, y + 1) not in set(P): s.p(x, y, C[3])
            reg82('hc_' + p, s)
        if crest and not bk():                                                                             # (a crest reads the same from behind)
            s = new(); C = ramp4(crest)
            for (x, y, c) in ((13, 3, 0), (12, 2, 0), (11, 2, 1), (10, 2, 1), (9, 3, 1), (8, 4, 2), (12, 1, 1), (11, 1, 2), (9, 2, 2), (8, 3, 3), (7, 5, 3), (13, 2, 1)): s.p(x, y, C[c])
            reg82('hp_' + p, s)
    # the Master Emeritus's own cape (iq-m5-353, south_22): the guild's deep navy, a broad gold border down its edges and
    # along its hem, gold leaves at the shoulders, and on the back a gold cross in a laurel wreath (hc_emeritus[_bk])
    NV = ramp4('#28366a'); GD = ['#fff2b0', '#f2cf62', '#c9952e', '#8e6220']
    s = new()
    if bk():
        P = polyp([(8.6, 12.2), (17.6, 12.2), (18, 16), (18.6, 24), (18.2, 31.6), (13, 32.4), (7.8, 32), (6.6, 24), (7.6, 15)]); Ps = set(P)
        band(s, P, NV, 0, (.34, .78))
        for (x0, y0, x1) in ((10, 18, 9), (16, 18, 17)): line(s, x0, y0, x1, 31, NV[2])
        for (x, y) in Ps:
            if (x, y + 1) not in Ps or (x - 1, y) not in Ps or (x + 1, y) not in Ps: s.p(x, y, GD[1] if (x, y + 1) in Ps else GD[2])
        for x in range(9, 18): s.p(x, 12, GD[1] if x % 2 else GD[2])
        for y in range(16, 25): s.p(13, y, GD[1] if y < 21 else GD[2])                                          # the cross
        for x in (11, 12, 14, 15): s.p(x, 18, GD[1] if x < 13 else GD[2])
        for (x, y) in ((10, 21), (10, 22), (11, 23), (12, 24), (16, 21), (16, 22), (15, 23), (14, 24)): s.p(x, y, GD[2])   # the laurel round it
    else:
        P = polyp([(9.4, 12.4), (17.2, 12.4), (16.8, 20), (15.8, 31.6), (11, 32.4), (6.2, 31.4), (6.4, 22), (8, 15)]); Ps = set(P)
        band(s, P, NV, 1, (.36, .8))
        for (x0, y0) in ((8, 19), (10, 22), (7, 26)): line(s, x0, y0, x0 - 1, 31, NV[3])
        for (x, y) in Ps:
            if (x, y + 1) not in Ps or (x - 1, y) not in Ps: s.p(x, y, GD[1] if (x, y + 1) in Ps else GD[2])
        for (x, y) in ((9, 13), (10, 14), (16, 13), (15, 14)): s.p(x, y, GD[1])                                   # the gold leaves at the shoulders
    reg82('hc_emeritus', s)
    globals()['_H82_HELM'] = dict(kettle=kettle, nasal=nasal, bascinet=bascinet, greathelm=greathelm, sallet=sallet, wings=wings, hood=hood, mask=mask,      # (iq-m5-242: for tools/art/armour242.py)
        pointed=pointed, circlet=circlet, headband=headband, pelt=pelt, horned=horned, beret=beret, mitre=mitre, cowl=cowl, skull=skull, edge=edge, P5=P5,
        pauldron=pauldron, couter=couter, studs=studs, trim_hem=trim_hem, ha=ha, KIND=KIND)
    if not bk():
        globals()['_H82_META']['cover'] = COVER
        globals()['_H82_META']['paths'] = {p: [1 if c else 0, 1 if cr else 0] for p, (c, cr) in PATHS.items()}

_H82c()

# ====================================================================== weapons and off-hands, every base, material and band; the uniques
def _H82d():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']
    G = _H82_GEAR; OUT = G['OUT']
    # materials by rarity: com rusted iron and old wood; unc plain iron; rar blued steel and silver; epi bright steel, gold
    # and a gem; the uniques' legendary gilded with ember runes, ancestral blackened with red gold and crimson runes
    MAT = {
     'com': dict(m=['#cfc8bc', '#a0988a', '#706a62', '#4a4640', '#34302e'], t=['#b89a6a', '#8a6e46', '#5e4a30'], g=None, w=['#a07e56', '#76593a', '#4e3a26', '#33261c'], h=['#6e5038', '#4c3624'], s='#d8ccb0', rust='#9a5a32', f=['#b08c62', '#8a6a46', '#64492e', '#40301e'], r=None),
     'unc': dict(m=['#f0f3f7', '#bcc4ce', '#848e9c', '#555d6b', '#383c4a'], t=['#aab2be', '#7a828e', '#535a66'], g=None, w=['#b88a5c', '#8c643e', '#604228', '#3e2a1c'], h=['#8e5a34', '#62391f'], s='#e8e2d0', f=['#7aa0d8', '#4a72b0', '#2e4e82', '#1c3058'], r=None),
     'rar': dict(m=['#ffffff', '#d4e6fa', '#8eaad4', '#526c98', '#34405e'], t=['#f6f8fc', '#c2cada', '#8a94a8'], g=['#c6ecff', '#3a8ae0'], w=['#7a6c84', '#564c62', '#383042', '#241e2c'], h=['#3e5a9a', '#283c6a'], s='#f2f6ff', f=['#5a7ae0', '#3450b8', '#223482', '#141e52'], r='#a8deff'),
     'epi': dict(m=['#ffffff', '#eceef6', '#b0b8cc', '#6c7490', '#444a60'], t=['#fff4b0', '#f8cc50', '#c08a1c'], g=['#f6d6ff', '#a850e8'], w=['#ecdcbc', '#c4a87e', '#8c7050', '#5a4632'], h=['#7a2c9a', '#4e1a66'], s='#f6e8ff', f=['#b47ae8', '#8a4ccc', '#5e2a98', '#3a1666'], r='#e6b0ff'),
     'leg': dict(m=['#fff8e0', '#f6dc98', '#cc9c4c', '#80581e', '#543814'], t=['#fff4b0', '#f8cc50', '#d0941e'], g=['#fff2a8', '#f09030'], w=['#8a5a34', '#663e22', '#432614', '#2c180e'], h=['#a83a1a', '#6e2010'], s='#fff0c0', f=['#ffc878', '#f0943c', '#b85c1c', '#6e3210'], r='#ffc860'),
     'anc': dict(m=['#e4dce8', '#9c92aa', '#625872', '#36303f', '#221c2a'], t=['#ffd8a8', '#e8783e', '#a03424'], g=['#ffc0b0', '#e02840'], w=['#4a3440', '#34242e', '#20161e', '#160e14'], h=['#8a1a2a', '#560e1a'], s='#ffd0c0', f=['#ff9a8a', '#d83a40', '#901a2a', '#500c18'], r='#ff6a4a')}
    FX, FY = 21, 20.5                       # the fist (the grip is hidden in it on rows 20 and 21)
    HX, HY = 8.7, 22.6                      # the far hand
    def P5(M): return [M[0], M[1], M[3], M[4]]
    def clear_fist(s):
        for (x, y) in ((20, 20), (21, 20), (20, 21), (21, 21)): s.a[y][x] = None
    # ------------------------------------------------------------------ blades
    def blade(s, x0, y0, L, wid, sl, M, mat, band_, fuller=False, runes=None, wavy=False, curve=0.):
        pts = []
        for i in range(1, L + 1):
            t = i/L; cx = x0 + i*sl + curve*math.sin(t*math.pi)*1.6 + (math.sin(i*1.3)*.6 if wavy else 0); cy = y0 - i
            w = wid if i < L - 1 else max(1, wid - 1) if i < L else 1
            xs = [int(round(cx)) + d for d in range(w)]
            for j, x in enumerate(xs):
                c = M[0] if (j == 0 and w > 1) else M[1] if j == 0 else M[2] if j < w - 1 else M[3]
                if fuller and w >= 3 and j == 1 and 2 < i < L - 2: c = M[2]
                s.p(x, cy, c); pts.append((x, cy))
            if runes and w >= 2 and 2 < i < L - 2 and i % 2: lit(s, xs[min(1, w - 1)], cy, runes)
            if mat == 'com' and i in (3, 7): s.p(xs[-1], cy, MAT['com']['rust'])
        return pts
    def hilt(s, M, T, gw, gl, band_, gem=None, pommel=True):
        for dx in range(-gw, gw + 1): s.p(FX + dx, 19, T[1] if abs(dx) < gw else T[2])                       # the cross-guard
        s.p(FX - gw, 18, T[1]) if band_ >= 2 else None; s.p(FX + gw, 18, T[1]) if band_ >= 2 else None       # its quillons turned up
        if gem: lit(s, FX, 19, gem[1])
        for y in range(22, 22 + gl - 2): s.p(FX, y, M['h'][y % 2])                                          # the grip below the fist
        if pommel:
            py = 22 + max(0, gl - 2); s.p(FX, py, T[1]); s.p(FX + 1, py, T[2])
            if band_ == 3: s.p(FX - 1, py, T[2])
    def sword(s, var, mat, b):
        M = MAT[mat]; L = {'arming': [10, 11, 12], 'long': [12, 14, 15], 'broad': [10, 11, 12]}[var][b - 1]
        wid = 3 if var == 'broad' else 2
        blade(s, FX, 19, L, wid, .22 if var == 'long' else .26, M['m'], mat, b, fuller=b >= 2, runes=M['r'] if mat in ('epi',) and b >= 2 else None)
        hilt(s, M, M['t'], {'arming': [1, 2, 2], 'long': [2, 2, 3], 'broad': [2, 2, 2]}[var][b - 1], 3 if var == 'long' else 2, b, M['g'] if b == 3 and M['g'] else None)
        if var == 'broad' and b >= 2:
            for (x, y) in ((FX + 2, 20), (FX + 2, 21), (FX + 1, 22)): s.p(x, y, M['t'][1])                     # a basket round the fist
    def axe(s, var, mat, b, big=False):
        M = MAT[mat]; top = {1: 9, 2: 7, 3: 6}[b] - (2 if big else 0)
        for y in range(top, 26):                                                                             # the haft, leaning back a little
            x = FX if y >= 14 else FX - 1
            s.p(x, y, M['w'][0] if y % 4 == 0 else M['w'][1]); s.p(x + 1, y, M['w'][2])
        if b >= 2:
            for y in (17, 24): s.p(FX, y, M['t'][1]); s.p(FX + 1, y, M['t'][2])                              # iron bands on the haft
        t = top
        if var == 'war':
            head = polyp([(FX, t + .5), (FX + 3, t - 1.2 if b > 1 else t), (FX + 5.2, t + 2.5 - (1 if big else 0)), (FX + 5.2, t + 5 + (1 if big else 0)), (FX + 3, t + 8.4 if b > 1 else t + 7), (FX, t + 6)])
        else:
            head = polyp([(FX, t), (FX + 4, t - .2), (FX + 5, t + 2), (FX + 3.6, t + 4.4), (FX + 2.6, t + 9.8 + (1 if big else 0)), (FX + 1, t + 9.6), (FX, t + 6)])
        band(s, head, P5(M['m']), 0, (.3, .7)); H = set(head)
        for (x, y) in H:
            if (x + 1, y) not in H: s.p(x, y, M['m'][0])                                                     # the bright cutting edge
        if var == 'war' and b >= 2:                                                                          # the back spike
            for i in range(1, 3): s.p(FX - i - 1, t + 2, M['m'][2])
        if mat == 'com': s.p(FX + 2, t + 3, MAT['com']['rust']); s.p(FX + 3, t + 5, MAT['com']['rust'])
        if M['g'] and b == 3: lit(s, FX + 1, t + 3, M['g'][1])
        if mat == 'epi' and b >= 2:
            for y in range(t + 1, t + 5): lit(s, FX + 2, y, M['r']) if y % 2 else None
    def mace(s, var, mat, b):
        M = MAT[mat]
        if var == 'mace':
            for y in range(12, 25): s.p(FX, y, (M['h'][y % 2] if y > 21 else M['m'][2] if y < 15 else M['w'][1]))   # an iron-strapped haft, the grip wrapped
            s.p(FX, 25, M['t'][1])
            hx, hy = FX + .2, 10.6 - (b - 1)*.5
            band(s, ell(hx, hy, 1.8 + b*.25, 1.8 + b*.25), P5(M['m']))
            for (dx, dy) in ((-2, 0), (2, 0), (0, -2), (-1, -2), (1, -2)): s.p(int(hx + dx + (1 if b == 3 else 0)*(1 if dx > 0 else -1 if dx < 0 else 0)), int(hy + dy), M['m'][1])   # flanges
            for y in (22, 24): s.p(FX, y, M['h'][0])
            if M['g'] and b >= 2: lit(s, int(hx), int(hy), M['g'][1])
        else:                                                                                                # the flail: a short haft, a chain, a spiked ball
            for y in range(15, 25): s.p(FX, y, M['w'][1]); s.p(FX + 1, y, M['w'][2])
            for (x, y) in ((FX + 1, 14), (FX + 2, 13), (FX + 3, 13), (FX + 4, 14)): s.p(x, y, M['m'][2])
            bx, by = FX + 4.8, 16.4
            band(s, ell(bx, by, 1.6 + b*.25, 1.6 + b*.25), P5(M['m']))
            for (dx, dy) in ((0, -2.4), (2.3, 0), (0, 2.3), (-2.2, 0)): s.p(int(bx + dx*(1 + b*.12)), int(by + dy*(1 + b*.12)), M['m'][3])
    def dagger(s, var, mat, b, off=False):
        M = MAT[mat]; L = {'dirk': [5, 6, 7], 'long': [7, 8, 9], 'curved': [6, 7, 8]}[var][b - 1]
        if not off:
            blade(s, FX, 19, L, 2 if var != 'dirk' else 2, .45, M['m'], mat, b, curve=-.9 if var == 'curved' else 0)
            hilt(s, M, M['t'], 1, 2, b)
        else:                                                                                                # in the far hand, held forward and low
            for i in range(1, L + 1):
                x = int(HX + 1 + i*.8 + (-.5*math.sin(i/L*math.pi) if var == 'curved' else 0)); y = int(HY - 1 - i*.35)
                s.p(x, y, M['m'][0]); s.p(x, y + 1, M['m'][2] if i < L else None)
            s.p(int(HX + 1), int(HY - 2), M['t'][1]); s.p(int(HX + 1), int(HY), M['t'][2]); s.p(int(HX), int(HY), M['h'][0])
    def staff(s, var, mat, b, holy=False, head_col=None):
        M = MAT[mat]; orb = head_col or (M['g'] or (('#fff4dc', '#f0c080') if mat == 'com' else ('#ffe08a', '#f08a2a')))
        if var == 'staff':
            for y in range(5, 34): s.p(FX, y, M['w'][0] if y % 5 == 0 else M['w'][1]); s.p(FX + 1, y, M['w'][2])  # a long staff to the ground
            for (x, y) in ((FX - 1, 6), (FX - 1, 4), (FX + 2, 5), (FX + 2, 3)): s.p(x, y, M['w'][1])          # the gnarled head round the stone
            if holy:
                for (dx, dy) in ((0, -3), (-2, -2), (2, -2), (-2, -4), (2, -4), (0, -5)): s.p(FX + dx, 5 + dy, M['t'][1])
                lit(s, FX, 1, orb[0]); lit(s, FX, 2, orb[1]); lit(s, FX + 1, 2, orb[1])
            else:
                for (x, y, c) in ((FX, 2, 0), (FX + 1, 2, 1), (FX, 3, 1), (FX + 1, 3, 1)): lit(s, x, y, orb[c])
                if b >= 2: s.p(FX - 1, 2, M['t'][1]); s.p(FX + 2, 3, M['t'][1])
                if b == 3: lit(s, FX, 1, '#ffffff')
            for y in (12, 13): s.p(FX, y, M['t'][1]) if b >= 2 else None
        elif var == 'rod':                                                                                   # a short metal rod, a gem in its head
            for y in range(10, 26): s.p(FX, y, M['m'][1] if y < 17 else M['h'][0]); s.p(FX + 1, y, M['m'][3])
            band(s, ell(FX + .5, 9, 1.5, 1.5), P5(M['m'])); lit(s, FX, 8, orb[0]); lit(s, FX + 1, 9, orb[1])
            for y in range(13, 17, 2): s.p(FX, y, M['t'][1])
        else:                                                                                                # the crook
            for y in range(7, 34): s.p(FX, y, M['w'][1]); s.p(FX + 1, y, M['w'][2])
            for (x, y) in ((FX, 6), (FX - 1, 5), (FX - 2, 5), (FX - 3, 6), (FX - 3, 7), (FX - 2, 8)): s.p(x, y, M['w'][0] if y < 6 else M['w'][1])
            lit(s, FX - 2, 7, orb[1])
            if b >= 2: s.p(FX, 9, M['t'][1]); s.p(FX + 1, 9, M['t'][2])
    def bow(s, var, mat, b):
        M = MAT[mat]; half = {'hunt': [9, 10, 10], 'long': [12, 13, 13], 'recurve': [8, 9, 9]}[var][b - 1]
        sx = 19; y0, y1 = int(FY - half), int(FY + half)
        for y in range(y0 + 1, y1): s.p(sx, y, M['s'])                                                       # the string, straight, nearest the body
        for y in range(y0, y1 + 1):
            t = (y - FY)/half; bulge = 1 - t*t; x = sx + 1 + round(2.6*bulge + (1.2*t*t if var == 'recurve' else 0))
            if var == 'recurve' and abs(t) > .82: x = sx + 2 + (1 if abs(t) > .92 else 0)
            s.p(x, y, M['w'][0] if t < -.2 else M['w'][1]); s.p(x + 1, y, M['w'][2] if abs(t) < .9 else None)
            if b >= 2 and abs(t) > .9: s.p(x, y, M['t'][1])
        for y in (19, 22): s.p(sx + 4, y, M['h'][0])                                                         # the grip's wrapping
        if M['g'] and b == 3: lit(s, sx + 4, 18, M['g'][1])
        s.p(sx + 1, y0, M['w'][1]); s.p(sx + 1, y1, M['w'][1])
        clear_fist(s)
    # ------------------------------------------------------------------ off-hands (the far hand, or the back)
    def shield(s, var, mat, b, field=None, emb=None):
        M = MAT[mat]; F = field or M['f']; T = M['t']
        if var == 'heater': pts = [(3.4, 15), (10.6, 15), (10.8, 21), (9.2, 25.6), (7, 27.6), (4.8, 25.6), (3.2, 21)]
        elif var == 'kite': pts = [(3.6, 13.6), (10.4, 13.6), (10.6, 18), (9, 25), (7, 31), (5, 25), (3.4, 18)]
        else: pts = None
        if pts and bk():                                                                                     # from behind: its back, planks, the arm straps and the guige
            P = set(polyp(pts)); W = M['w']; band(s, P, W, 0, (.32, .7))
            for x in range(4, 11, 2):
                for y in range(13, 32):
                    if (x, y) in P and (x - 1, y) in P: s.p(x, y, W[2])
            for (x, y) in P:
                if (x - 1, y) not in P or (x + 1, y) not in P or (x, y - 1) not in P or (x, y + 1) not in P: s.p(x, y, T[1] if (x - 1, y) not in P or (x, y - 1) not in P else T[2])
            for yy in (17, 22):
                for x in range(5, 10): s.p(x, yy, '#4a2c18' if x % 4 else '#a8a090')                          # the enarmes
            s.p(5, 15, '#3a2414'); s.p(9, 15, '#3a2414')
            return
        if pts:
            P = set(polyp(pts)); band(s, P, F if mat != 'com' else M['w'], 0, (.32, .7))
            if mat == 'com':
                for x in (5, 7, 9): [s.p(x, y, M['w'][2]) for y in range(14, 31) if (x, y) in P]
            for (x, y) in P:
                if (x - 1, y) not in P or (x + 1, y) not in P or (x, y - 1) not in P or (x, y + 1) not in P: s.p(x, y, T[1] if (x - 1, y) not in P or (x, y - 1) not in P else T[2])
            cx, cy = 7, 20 if var == 'heater' else 19
            if emb == 'sun':
                for (dx, dy) in ((0, 0), (1, 0), (0, 1), (1, 1)): lit(s, cx + dx - 1, cy + dy, '#fff6c8')
                for (dx, dy) in ((-2, -1), (2, -1), (-2, 2), (2, 2), (0, -2), (0, 3)): s.p(cx + dx - 1 + (1 if dx > 0 else 0), cy + dy, T[0])
            elif b >= 2 or mat in ('rar', 'epi'):
                for d in range(-2, 3): s.p(cx, cy + d, T[0]); s.p(cx + d if abs(d) < 2 else cx, cy - 1, T[0])          # a cross
                if M['g'] and b == 3: lit(s, cx, cy - 1, M['g'][1])
            else:
                band(s, ell(cx, cy, 1.2, 1.2), P5(M['m']))                                                   # an iron boss
        else:                                                                                                # a buckler on the fist
            P = set(ell(HX - .6, HY - 1, 2.7 + b*.15, 2.9 + b*.15)); band(s, P, F if mat != 'com' else M['w'])
            for (x, y) in P:
                if (x - 1, y) not in P or (x + 1, y) not in P or (x, y - 1) not in P or (x, y + 1) not in P: s.p(x, y, T[1])
            band(s, ell(HX - .6, HY - 1, 1, 1), P5(M['m']))
            if M['g'] and b == 3: lit(s, int(HX - .6), int(HY - 1), M['g'][1])
    def tome(s, var, mat, b, cover=None):
        M = MAT[mat]; C = cover or (['#8a5a3a', '#6a3e26', '#4a2a1a', '#2e1a12'] if var == 'tome' else ['#5a4466', '#3e2e4a', '#2a1e34', '#1a1222'])
        if mat in ('rar', 'epi') and not cover: C = ramp4(hexmix(M['f'][1], '#2a2030', .3 if var == 'tome' else .55))
        P = polyp([(5.4, 19.4), (10.6, 19.4), (10.6, 25.6), (5.4, 25.6)]); band(s, P, C)
        for y in range(20, 26): s.p(10, y, '#efe6cc' if y % 2 else '#d6c8a8')                                # the pages' edge
        for (x, y) in ((5, 20), (5, 25), (9, 20), (9, 25)): s.p(x, y, M['t'][1] if b >= 2 or mat != 'com' else M['t'][2])   # corners
        if var == 'tome': s.p(7, 22, M['t'][0]); s.p(8, 22, M['t'][1]); s.p(7, 23, M['t'][1])
        else:
            lit(s, 7, 22, M['g'][1] if M['g'] else '#a8ff7a'); s.p(7, 21, C[0]); s.p(6, 22, C[0]); s.p(8, 22, C[0])
        if b == 3: s.p(10, 22, M['t'][1]); s.p(10, 23, M['t'][2])                                            # a clasp
    def quiver(s, mat, b, glow=None):
        M = MAT[mat]; L = ['#c8925e', '#9a6a40', '#6c4628', '#46301e'] if mat in ('com', 'unc') else ramp4(hexmix(M['f'][1], '#6a4028', .5))
        if bk():                                                                                             # from behind: slung across the back, hip to shoulder, the strap over it
            band(s, seg(10.6, 24.4, 15.4, 13.4, 1.5), L, 0)
            for (x, y) in seg(10.6, 24.4, 15.4, 13.4, .3)[::3]: s.p(x, y, M['t'][1] if b >= 2 else L[3])
            line(s, 9, 14, 16, 22, ['#5a3a22', '#46301e'][0])
            for i, (x, y) in enumerate(((15, 12), (16, 11), (14, 11), (15, 10), (16, 10), (17, 11))):
                if glow: lit(s, x, y, glow[i % 2])
                else: s.p(x, y, ['#f0ece0', '#c83a3a', '#e8e0d0', '#5a5a64'][i % 4])
            return
        band(s, seg(7.2, 24.6, 10, 13.6, 1.5), L, 1)
        for (x, y) in seg(7.2, 24.6, 10, 13.6, .3)[::3]: s.p(x, y, M['t'][1] if b >= 2 else L[3])
        for i, (x, y) in enumerate(((9, 12), (10, 11), (11, 12), (10, 10), (11, 10), (12, 11))):                 # the fletchings
            if glow: lit(s, x, y, glow[i % 2])
            else: s.p(x, y, ['#f0ece0', '#c83a3a', '#e8e0d0', '#5a5a64'][i % 4])
    def hatchet(s, var, mat, b):
        M = MAT[mat]
        for y in range(14, 25): s.p(int(HX), y, M['w'][1]); s.p(int(HX) + 1, y, M['w'][2])
        t = 13
        head = polyp([(HX, t), (HX - 3.2, t - .6), (HX - 4, t + 2.2 if var == 'hand' else t + 1.4), (HX - 3, t + 4.6), (HX, t + 3)])
        band(s, head, P5(M['m']))
        for (x, y) in set(head):
            if (x - 1, y) not in set(head): s.p(x, y, M['m'][0])
        if b >= 2: s.p(int(HX), 18, M['t'][1])
    def lute(s, var, mat, b, strings=None):
        M = MAT[mat]; W2 = M['w'] if mat != 'com' else ['#c68e5a', '#9c6a3e', '#744a28', '#4a2c16']
        if var == 'lute' and bk():                                                                           # from behind: the neck and pegbox over the shoulder, the strap down the back
            for i in range(2, 7): s.p(int(13 - i*.9), int(20 - i*.85), W2[2])
            band(s, [(7, 13), (6, 13), (6, 14), (7, 14)], W2, 0); s.p(6, 12, W2[1])
            line(s, 9, 14, 16, 22, '#5a3a22'); s.p(16, 23, W2[1]); s.p(17, 23, W2[2])
            return
        if var == 'lute':
            band(s, ell(14.6, 21.6, 2.8, 2.4), W2)                                                           # the bowl across the belly
            lit(s, 14, 21, '#2a1a10') if False else s.p(14, 21, W2[3])                                     # the rose
            for i in range(1, 7): s.p(int(13 - i*.9), int(20 - i*.85), W2[2]); s.p(int(13 - i*.9), int(21 - i*.85), W2[3] if i < 6 else None)   # the neck to the far shoulder
            band(s, [(7, 13), (6, 13), (6, 14), (7, 14)], W2, 1)
            for i in range(0, 4):
                c = strings or M['s']
                if strings: lit(s, 15 - i, 21 - i, c)
                else: s.p(15 - i, 22 - i, c)
            if b >= 2: s.p(16, 23, M['t'][1])
        else:                                                                                                # a small harp held at the side
            for y in range(14, 25): s.p(5, y, W2[1])
            for x in range(5, 10): s.p(x, 14 - (x - 5)//2, W2[0])
            for y in range(13, 24): s.p(10, y, W2[2]) if y > 12 + (10 - 10) else None
            for x in range(6, 10):
                for y in range(16 - (x - 5)//2, 24):
                    if (y + x) % 3 == 0: (lit(s, x, y, strings) if strings else s.p(x, y, M['s']))
            s.p(6, 24, W2[2]); s.p(9, 24, W2[2])
            if b >= 2: s.p(5, 14, M['t'][1])
    # ------------------------------------------------------------------ registering, for every calling that holds them
    MATS = ['com', 'unc', 'rar', 'epi']
    W_KINDS = {'sword': ('long', 'broad', 'arming'), 'axe': ('war', 'beard'), 'mace': ('mace', 'flail'), 'dagger': ('dirk', 'long', 'curved'), 'staff': ('staff', 'rod', 'crook'), 'bow': ('long', 'hunt', 'recurve')}
    O_KINDS = {'shield': ('heater', 'buckler', 'kite'), 'tome': ('tome', 'grim'), 'quiver': ('quiver',), 'hatchet': ('hand', 'throw'), 'dagger': ('dirk', 'long', 'curved'), 'lute': ('lute', 'harp')}
    WEAP = {'knight': ['sword', 'axe'], 'paladin': ['mace'], 'berserker': ['axe', 'sword'], 'ranger': ['bow'], 'rogue': ['dagger'], 'mage': ['staff'], 'cleric': ['mace', 'staff'], 'bard': ['sword']}
    OFFS = {'knight': ['shield'], 'berserker': ['hatchet'], 'ranger': ['quiver'], 'rogue': ['dagger'], 'mage': ['tome'], 'cleric': ['shield', 'tome'], 'bard': ['lute']}
    def draw_w(s, cls, kind, var, mat, b):
        if kind == 'sword': sword(s, var, mat, b)
        elif kind == 'axe': axe(s, var, mat, b, cls == 'berserker')
        elif kind == 'mace': mace(s, var, mat, b)
        elif kind == 'dagger': dagger(s, var, mat, b)
        elif kind == 'staff': staff(s, var, mat, b, cls == 'cleric')
        elif kind == 'bow': bow(s, var, mat, b)
    def draw_o(s, cls, kind, var, mat, b):
        if kind == 'shield': shield(s, var, mat, b)
        elif kind == 'tome': tome(s, var, mat, b)
        elif kind == 'quiver': quiver(s, mat, b)
        elif kind == 'hatchet': hatchet(s, var, mat, b)
        elif kind == 'dagger': dagger(s, var, mat, b, True)
        elif kind == 'lute': lute(s, var, mat, b)
    for cls, kinds in WEAP.items():
        for kind in kinds:
            for var in W_KINDS[kind]:
                for mat in MATS:
                    for b in (1, 2, 3):
                        s = new(); draw_w(s, cls, kind, var, mat, b); reg82('hw_%s_%s_%s_%s_%d' % (cls, kind, var, mat, b), s)
    for cls, kinds in OFFS.items():
        for kind in kinds:
            for var in O_KINDS[kind]:
                for mat in MATS:
                    for b in (1, 2, 3):
                        s = new(); draw_o(s, cls, kind, var, mat, b); reg82('ho_%s_%s_%s_%s_%d' % (cls, kind, var, mat, b), s)
    # the oldest names (tools/art/heroes4.py), the fallback when a newer one is missing: drawn the same way
    OLDW = {'knight': ['sword', 'axe'], 'ranger': ['bow'], 'mage': ['staff'], 'cleric': ['mace', 'staff']}
    OLDO = {'knight': ['shield'], 'cleric': ['shield', 'tome'], 'mage': ['tome']}
    MATOF = {'unc': ('unc', 1), 'rar': ('rar', 2), 'epi': ('epi', 2), 'leg': ('epi', 3), 'anc': ('epi', 3)}
    for cls, kinds in OLDW.items():
        for kind in kinds:
            for r in ('unc', 'rar', 'epi', 'leg', 'anc'):
                m, b = MATOF[r]; s = new(); draw_w(s, cls, kind, W_KINDS[kind][0], m, b); reg82('hw_%s_%s_%s' % (cls, kind, r), s)
    for cls, kinds in OLDO.items():
        for kind in kinds:
            for r in ('unc', 'rar', 'epi', 'leg', 'anc'):
                m, b = MATOF[r]; s = new(); draw_o(s, cls, kind, O_KINDS[kind][0], m, b); reg82('ho_%s_%s_%s' % (cls, kind, r), s)
    # ------------------------------------------------------------------ the uniques: each its own design, legendary and ancestral
    def u_emberwake(s, r):                        # a flame-bladed sword, embers running in it
        M = MAT[r]; run = '#ffc860' if r == 'leg' else '#ff4a3a'
        blade(s, FX, 19, 15, 3, .22, M['m'] if r == 'anc' else ['#fff8e8', '#f6e0b8', '#c8a070', '#7a5428'], r, 3, wavy=True, runes=run)
        hilt(s, M, M['t'], 3, 3, 3, M['g'])
        lit(s, FX + 4, 4, run)
    def u_gravesplit(s, r):                       # a great bearded axe, a skull worked in its cheek
        axe(s, 'beard', 'epi', 3, True); M = MAT[r]
        for (x, y) in [(x, y) for y in range(0, 20) for x in range(FX + 1, FX + 7) if s.get(x, y)]:
            c = s.get(x, y); s.p(x, y, M['m'][min(4, MAT['epi']['m'].index(c))] if c in MAT['epi']['m'] else c)
        for (x, y, c) in ((FX + 2, 7, '#f2ead2'), (FX + 3, 7, '#f2ead2'), (FX + 2, 8, '#2a2024'), (FX + 3, 8, '#cdbf9e')): s.p(x, y, c)
        lit(s, FX + 2, 8, M['r'])
    def u_kingsbane(s, r):                        # the black axe of a dead king: a crowned head, red gold
        axe(s, 'war', 'anc', 3, True)
        for (x, y) in ((FX, 2), (FX + 1, 1), (FX + 2, 2), (FX + 3, 1), (FX + 4, 2)): s.p(x, y, '#e8783e')
        for y in range(6, 12, 2): lit(s, FX + 3, y, '#ff4a3a')
    def u_whisper(s, r):                          # a pale bow of thorned wood, leaves at its tips
        bow(s, 'long', 'rar', 3)
        for (x, y) in ((22, 8), (23, 30), (21, 6), (21, 33)): s.p(x, y, '#7ab04a' if r == 'leg' else '#4a6a3a')
        for y in range(10, 31, 4): lit(s, 22 + (1 if 14 < y < 27 else 0), y, '#c8ffb0' if r == 'leg' else '#ff8a6a')
    def u_emberheart(s, r):                       # a staff with a burning heart caged in black iron
        staff(s, 'staff', 'leg' if r == 'leg' else 'anc', 3)
        for (x, y) in ((FX - 1, 1), (FX + 2, 1), (FX - 1, 4), (FX + 2, 4)): s.p(x, y, '#3a3040')
        for (x, y, c) in ((FX, 2, '#fff4b0'), (FX + 1, 2, '#ffc24a'), (FX, 3, '#ff7a2a'), (FX + 1, 3, '#d84020'), (FX, 1, '#ffc24a')): lit(s, x, y, c)
    def u_dawnbreak(s, r):                        # a mace whose head is a sunburst
        mace(s, 'mace', 'epi', 3); M = MAT[r]
        for (dx, dy) in ((0, -4), (-3, -3), (3, -3), (-4, 0), (4, 0), (-3, 2), (3, 2)): lit(s, FX + dx, 8 + dy, '#fff6c8' if r == 'leg' else '#ffb070')
        lit(s, FX, 8, '#ffffff'); lit(s, FX + 1, 8, M['g'][1])
    def u_nightfang(s, r, off=False):             # a black fang of a dagger, a venom gleam on it
        if not off:
            blade(s, FX, 19, 9, 2, .5, ['#9a92a8', '#5a5266', '#36303f', '#221c2a'], 'anc', 3, curve=-1.2, runes='#a8ff7a' if r == 'leg' else '#ff6a4a')
            hilt(s, MAT[r], MAT[r]['t'], 1, 2, 3)
        else: dagger(s, 'curved', 'epi', 3, True)
    def u_silverstring(s, r):                     # a lute inlaid with silver, its strings alight
        lute(s, 'lute', 'rar', 3, '#e6f6ff' if r == 'leg' else '#ffd0c0')
    def u_orra(s, r):                             # the Wall of Saint Orra: a white heater, a gold sun and a halo of studs
        shield(s, 'heater', 'epi', 3, ['#fffaf0', '#efe2c4', '#cbb68c', '#94805a'] if r == 'leg' else ['#9a92a8', '#625872', '#36303f', '#221c2a'], 'sun')
    def u_unwritten(s, r):                        # the Unwritten Page: a white book, its pages glowing
        tome(s, 'tome', 'epi', 3, ['#fffaf0', '#efe2c4', '#cbb68c', '#94805a'] if r == 'leg' else ['#5a4a5a', '#3e2e3e', '#2a1e2a', '#1a1218'])
        for y in range(20, 26): lit(s, 10, y, '#fff6c8' if r == 'leg' else '#ffb0a0')
    def u_endless(s, r):                          # the Endless Quiver: its fletchings never run out, and glow
        quiver(s, 'epi', 3, ('#fff6c8', '#ffc860') if r == 'leg' else ('#ffd0c0', '#ff4a3a'))
    def u_ravenbite(s, r):                        # a black hatchet, raven feathers bound to its haft
        hatchet(s, 'hand', 'anc', 3)
        for (x, y) in ((int(HX) - 1, 19), (int(HX) - 1, 20), (int(HX) - 2, 21)): s.p(x, y, '#2a2434')
        lit(s, int(HX) - 2, 14, '#ffc860' if r == 'leg' else '#ff4a3a')
    UW = {'emberwake': (u_emberwake, ['knight', 'berserker', 'bard']), 'gravesplit': (u_gravesplit, ['knight', 'berserker']), 'kingsbane': (u_kingsbane, ['knight', 'berserker']),
          'whisper': (u_whisper, ['ranger']), 'emberheart': (u_emberheart, ['mage', 'cleric']), 'dawnbreak': (u_dawnbreak, ['cleric', 'paladin']), 'nightfang': (u_nightfang, ['rogue'])}
    UO = {'orra': (u_orra, ['knight', 'cleric']), 'unwritten': (u_unwritten, ['cleric', 'mage']), 'endless': (u_endless, ['ranger']), 'ravenbite': (u_ravenbite, ['berserker']),
          'nightfang': (lambda s, r: u_nightfang(s, r, True), ['rogue']), 'silverstring': (u_silverstring, ['bard'])}
    for (U, p) in ((UW, 'hw'), (UO, 'ho')):
        for u, (fn, clss) in U.items():
            for r in ('leg', 'anc'):
                if u == 'kingsbane' and r == 'leg': continue
                for cls in clss:
                    s = new(); fn(s, r); reg82('%s_%s_u_%s_%s' % (p, cls, u, r), s)
    def off_backs():
        """the back pass (iq-m5-195): the off-hands that look different from behind (a quiver slung on the back, a
        shield's back, a lute's neck over the shoulder); the rest (tomes, hatchets, daggers, a harp at the side) read the same"""
        BACK_O = ('shield', 'quiver', 'lute')
        for cls, kinds in OFFS.items():
            for kind in kinds:
                if kind not in BACK_O: continue
                for var in O_KINDS[kind]:
                    if var == 'harp' or var == 'buckler': continue
                    for mat in MATS:
                        for b in (1, 2, 3):
                            s = new(); draw_o(s, cls, kind, var, mat, b); reg82('ho_%s_%s_%s_%s_%d' % (cls, kind, var, mat, b), s)
        for cls, kinds in OLDO.items():
            for kind in kinds:
                if kind not in BACK_O: continue
                for r in ('unc', 'rar', 'epi', 'leg', 'anc'):
                    m, b = MATOF[r]; s = new(); draw_o(s, cls, kind, O_KINDS[kind][0], m, b); reg82('ho_%s_%s_%s' % (cls, kind, r), s)
        for u in ('orra', 'endless', 'silverstring'):
            fn, clss = UO[u]
            for r in ('leg', 'anc'):
                for cls in clss:
                    s = new(); fn(s, r); reg82('ho_%s_u_%s_%s' % (cls, u, r), s)
    globals()['_H82_ARMS'] = dict(MAT=MAT, sword=sword, axe=axe, mace=mace, dagger=dagger, staff=staff, bow=bow, shield=shield, tome=tome, quiver=quiver, hatchet=hatchet, lute=lute,
        UW=UW, UO=UO, W_KINDS=W_KINDS, O_KINDS=O_KINDS, off_backs=off_backs)

_H82d()

# ====================================================================== the people of the realm: townsfolk, the household, the nurses
def _H82e():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']
    G = _H82_GEAR; P = _H82_PEOPLE
    STEEL, TRIM, LINEN, LEATH, DLEATH, FURR, TROUS, WOOLD, HEMP, legs, shoes, torso, skirt, belt, mail, FAR, LEGF, LEGN = (G[k] for k in
        ('STEEL', 'TRIM', 'LINEN', 'LEATH', 'DLEATH', 'FURR', 'TROUS', 'WOOLD', 'HEMP', 'legs', 'shoes', 'torso', 'skirt', 'belt', 'mail', 'FAR', 'LEGF', 'LEGN'))
    TONES, HAIRC, HAIRS, BEARDS = P['TONES'], P['HAIRC'], P['HAIRS'], P['BEARDS']
    NEARH = [(17.4, 14.2, 18.1, 18.4), (18.1, 18.6, 18.5, 21.8)]; HANDH = (18.6, 22.8)        # the near arm hanging, the hand at the hip
    def person(s, K_, face, hang=True):
        """the plain person with the near arm hanging (townsfolk), or forward (as the heroes)"""
        kf, kn = (0, 1) if bk() else (1, 0)                                                                 # (from behind the far arm is the near one)
        limb(s, 11.6, 24.4, 11.4, 28.6, 1.45, K_, 1); limb(s, 11.4, 28.8, 11.2, 32.6, 1.05, K_, 1)
        band(s, [(10, 33), (11, 33), (12, 33), (10, 34), (11, 34), (12, 34)] + ([] if bk() else [(13, 34)]), K_, 1)
        if bk(): limb(s, *NEARH[0], 1.1, K_, kn); limb(s, *NEARH[1], .95, K_, kn); blob(s, HANDH[0], HANDH[1], 1.1, 1.05, K_, kn)
        limb(s, 9.6, 14.2, 8.9, 18.4, 1.05, K_, kf); limb(s, 8.9, 18.6, 8.6, 21.6, .9, K_, kf); blob(s, 8.7, 22.6, 1.15, 1.05, K_, kf)
        poly(s, [(10, 12.6), (16.8, 12.6), (17.6, 14.2), (16.9, 18.6), (16.3, 21.5), (16.7, 24.8), (10.4, 24.8), (10.6, 21.5), (10.4, 18.6), (9.7, 14.2)], K_)
        limb(s, 14.9, 24.4, 15.2, 28.6, 1.5, K_); limb(s, 15.2, 28.8, 15.1, 32.6, 1.1, K_)
        band(s, [(14, 33), (15, 33), (16, 33), (14, 34), (15, 34), (16, 34)] + ([] if bk() else [(17, 34)]), K_)
        if not bk(): limb(s, *NEARH[0], 1.1, K_); limb(s, *NEARH[1], .95, K_); blob(s, HANDH[0], HANDH[1], 1.1, 1.05, K_)
        for y in (11, 12): dots(s, [(12, y), (13, y), (14, y)], K_[2])
        if bk():
            for y in range(15, 22): s.p(13, y, K_[2])                                                        # the spine, the shoulder blades
            s.p(11, 15, K_[0]); s.p(15, 15, K_[2])
    def sleeve(s, side, R, to='wrist', r=.3, cuff=None):
        segs = FAR if side == 'far' else NEARH; kk = 1 if side == ('near' if bk() else 'far') else 0; Q = set()
        if to in ('elbow', 'wrist', 'bell'): Q |= set(seg(*segs[0], 1.05 + r))
        if to in ('wrist', 'bell'): Q |= set(seg(*segs[1], .9 + r))
        if to == 'bell': Q |= set(ell(segs[1][2], segs[1][3] - .2, 1.6, 1.3))
        band(s, Q, R, kk)
        if cuff: s.p(int(segs[1][2]), int(segs[1][3]), cuff)
        return Q
    def apron(s, C, top=19, bottom=30):
        if bk():                                                                                            # from behind: only its strings, tied in a bow at the small of the back
            y = max(top, 20) if top > 16 else 21
            for x in range(10, 17): s.p(x, y, C[1] if x < 13 else C[2])
            for (x, yy, c) in ((12, y - 1, 0), (14, y - 1, 1), (12, y + 1, 1), (14, y + 1, 2), (13, y + 2, 2), (13, y + 3, 3)): s.p(x, yy, C[c])
            if top < 16:                                                                                     # a bib apron's strap over the nape
                for (x, yy) in ((12, 12), (13, 12), (14, 12), (12, 13), (14, 13)): s.p(x, yy, C[2])
            return set()
        A = polyp([(11.4, top), (16.2, top), (16.6, bottom), (11, bottom)]); band(s, A, C, 0, (.34, .74))
        for x in range(11, 17): s.p(x, top, C[2])
        return set(A)
    def hat(s, kind, C):
        if bk():                                                                                            # from behind (iq-m5-195)
            if kind == 'cap':
                band(s, polyp([(9.4, 7.4), (10.4, 4.4), (14.6, 4), (16.6, 6), (16.6, 7.4)]), C); s.p(13, 7, C[2]); return       # no peak
            if kind == 'coif':
                band(s, polyp([(9.2, 12), (9.4, 6.2), (11, 4.2), (14.6, 4), (16.6, 6.2), (16.8, 10.4), (15.6, 12.4), (12.6, 12.6)]), C)   # the whole head, gathered at the nape
                for y in range(5, 11): s.p(13, y, C[2])
                return
            if kind == 'wimple':
                band(s, polyp([(8.8, 14), (9, 6.2), (11, 3.8), (14.8, 3.8), (16.8, 6.2), (17, 9.6), (17.4, 14.2), (15, 16), (11, 16)]), C)   # the veil down the back
                for (x0, y0) in ((11, 9), (14, 9)): line(s, x0, y0, x0, 15, C[2])
                return
            if kind == 'bandana':
                band(s, polyp([(9.6, 7), (10.4, 4.6), (14.6, 4.2), (16.6, 6.4), (16.4, 7.4)]), C); s.p(12, 8, C[1]); s.p(13, 8, C[2]); s.p(12, 9, C[2]); s.p(13, 10, C[3]); return   # its knot and tails
            if kind == 'leather':
                band(s, polyp([(9.6, 7.2), (10.4, 4.6), (14.6, 4.2), (16.8, 6.4), (17.2, 7.2)]), C); lit(s, 14, 3, '#fff6c8'); return     # the candle's flame over the crown
            if kind == 'circlet':
                for x in range(10, 17): s.p(x, 6, C[1] if x < 14 else C[2])
                return
        if kind == 'straw':
            band(s, polyp([(7.4, 6.4), (18.6, 6.4), (17.4, 7.6), (8.6, 7.6)]), C, 1); band(s, polyp([(10, 6.6), (11, 4.2), (15, 4.2), (16, 6.6)]), C)
            for x in range(10, 17): s.p(x, 6, C[2] if x % 2 else C[1])
        elif kind == 'cap':
            band(s, polyp([(9.6, 7), (10.4, 4.4), (14.6, 4), (16.6, 6), (17.6, 7)]), C); s.p(17, 7, C[2]); s.p(16, 7, C[2])
        elif kind == 'coif':
            band(s, polyp([(9.2, 12), (9.4, 6.2), (11, 4.2), (14.6, 4), (16.6, 6.2), (16.6, 7.6), (13.2, 7.2), (12.4, 8), (12.4, 11.6)]), C)
        elif kind == 'wimple':
            band(s, polyp([(8.8, 14), (9, 6.2), (11, 3.8), (14.8, 3.8), (16.8, 6.2), (17, 9.6), (16, 7.4), (12.6, 7.4), (12.2, 12.4), (14, 13), (16.6, 12), (17.2, 14)]), C)
            for (x, y) in ((13, 12), (14, 12), (15, 12), (16, 11)): s.p(x, y, ['#fffaf0', '#e8e2d4', '#bcb4a8', '#847c78'][1])
        elif kind == 'bandana':
            band(s, polyp([(9.6, 7), (10.4, 4.6), (14.6, 4.2), (16.6, 6.4), (16.4, 7.2)]), C); s.p(9, 8, C[2]); s.p(8, 9, C[2])
        elif kind == 'feather':
            band(s, polyp([(9.4, 7), (10.2, 4.4), (13.4, 3.4), (17, 4.8), (17.6, 6.6), (14, 6.6), (11.4, 7.6)]), C)
            for (x, y, c) in ((10, 3, '#ffffff'), (9, 2, '#e8e0d0'), (8, 1, '#c8c0b0'), (11, 4, '#e8e0d0')): s.p(x, y, c)
        elif kind == 'leather':
            band(s, polyp([(9.6, 7.2), (10.4, 4.6), (14.6, 4.2), (16.8, 6.4), (17.2, 7.2)]), C); lit(s, 14, 4, '#ffd36a'); lit(s, 14, 3, '#fff6c8')   # a miner's cap, a candle on it
        elif kind == 'chef':
            band(s, polyp([(10, 7), (10.2, 3.2), (12, 2), (15, 2.4), (16.4, 3.6), (16.2, 7)]), C)
        elif kind == 'circlet':
            for x in range(10, 17): s.p(x, 6, C[1] if x < 14 else C[2])
            lit(s, 14, 6, '#c6ecff')
        elif kind == 'kettle':
            M = STEEL['unc']; band(s, ell(13, 6.2, 3.7, 3.2, lambda x, y: y <= 6), [M[0], M[1], M[3], M[4]])
            band(s, polyp([(7.6, 6.2), (18.6, 6.2), (17.6, 7.4), (8.6, 7.4)]), [M[0], M[1], M[3], M[4]], 1)
    def held(s, kind, C=None):
        hx, hy = HANDH
        if kind == 'spear':
            for y in range(1, 34): s.p(19, y, ['#a07e56', '#76593a'][y % 2] if y > 4 else None)
            for (x, y, c) in ((19, 1, '#eef0f4'), (19, 2, '#b8bec8'), (19, 3, '#b8bec8'), (18, 3, '#848c9a'), (20, 3, '#848c9a'), (19, 4, '#565c6c')): s.p(x, y, c)
        elif kind == 'staff':
            for y in range(9, 34): s.p(19, y, ['#9a6a40', '#6c4628'][y % 2]); s.p(19, 8, '#c8925e'); s.p(20, 8, '#9a6a40')
        elif kind == 'pole':
            for y in range(3, 34): s.p(19, y, '#3a3040' if y > 4 else None)
            for (x, y) in ((19, 3), (20, 3), (20, 4)): s.p(x, y, '#848c9a')
            lit(s, 20, 5, '#ffd36a')
        elif kind == 'fork':
            for y in range(6, 34): s.p(19, y, ['#c8925e', '#9a6a40'][y % 2])
            for x in (18, 19, 20): s.p(x, 5, '#848c9a'); s.p(x, 4, '#b8bec8') if x != 19 else None; s.p(x, 3, '#b8bec8') if x != 19 else None
        elif kind == 'hammer':
            for y in range(19, 25): s.p(19, y, '#6c4628')
            band(s, [(18, 25), (19, 25), (20, 25), (18, 26), (19, 26), (20, 26)], ['#b8bec8', '#848c9a', '#565c6c', '#383c4a'])
        elif kind == 'basket':
            B = ['#e8c88a', '#c09a58', '#8a6a3a', '#5a4428']; band(s, ell(hx + .8, hy + 1.6, 2.6, 1.8), B)
            for x in range(17, 22): s.p(x, int(hy + 1), B[0] if x % 2 else B[2])
            if C: dots(s, [(18, int(hy)), (19, int(hy)), (20, int(hy) - 1)], C)
        elif kind == 'book':
            band(s, [(x, y) for y in range(21, 25) for x in range(17, 20)], ['#a83a3a', '#7a2a2a', '#521c20', '#341218']); s.p(20, 22, '#efe6cc'); s.p(20, 23, '#efe6cc')
        elif kind == 'lute' and bk():                                                                        # from behind: its neck over the shoulder, its strap down the back
            W2 = ['#e0a86a', '#b07a40', '#7c5028', '#4e3018']
            for i in range(2, 7): s.p(int(13.6 - i*.9), int(20.4 - i*.85), W2[2])
            band(s, [(7, 13), (7, 14), (8, 14)], W2, 0); line(s, 9, 14, 16, 22, '#5a3a22')
        elif kind == 'satchel' and bk():
            line(s, 16, 13, 10, 21, '#6c4628'); band(s, [(x, y) for y in range(21, 25) for x in range(15, 19)], LEATH['unc'], 1)   # its strap over the back, the bag at the hip
        elif kind == 'lute':
            W2 = ['#e0a86a', '#b07a40', '#7c5028', '#4e3018']; band(s, ell(15.4, 21.6, 2.6, 2.2), W2); s.p(15, 21, W2[3])
            for i in range(1, 7): s.p(int(13.6 - i*.9), int(20.4 - i*.85), W2[2])
            band(s, [(7, 13), (7, 14), (8, 14)], W2, 1)
        elif kind == 'crate':
            band(s, polyp([(7.6, 9), (13, 9), (13, 15), (7.6, 15)]), ['#d0a070', '#a87848', '#7a5430', '#4e341e'], 1)
            line(s, 8, 12, 12, 12, '#6a4a2a'); line(s, 10, 9, 10, 15, '#6a4a2a')
        elif kind == 'sack':
            band(s, ell(9.6, 12, 3, 2.6), ['#e8d8b0', '#c4b088', '#94825e', '#62543e'], 1)
        elif kind == 'pick':
            line(s, 8, 9, 13, 20, '#7a5430'); line(s, 6, 11, 10, 7, '#848c9a'); s.p(6, 11, '#565c6c'); s.p(10, 7, '#b8bec8')
        elif kind == 'trowel':
            s.p(19, 24, '#6c4628'); s.p(19, 25, '#b8bec8'); s.p(19, 26, '#848c9a')
        elif kind == 'satchel':
            line(s, 10, 13, 16, 21, '#6c4628'); band(s, [(x, y) for y in range(21, 25) for x in range(15, 19)], LEATH['unc'])
        elif kind == 'keys':
            for (x, y) in ((18, 24), (19, 25), (18, 26)): s.p(x, y, '#d8c070')
        elif kind == 'brush':
            band(s, [(18, 23), (19, 23), (20, 23), (18, 24), (19, 24), (20, 24)], ['#c8925e', '#9a6a40', '#6c4628', '#46301e'])
        elif kind == 'towel':
            band(s, [(x, y) for y in range(20, 25) for x in range(5, 8)], ['#ffffff', '#ece6d8', '#c8bea8', '#948a74'], 1)
        elif kind == 'quill':
            s.p(19, 21, '#f0ece0'); s.p(20, 20, '#f0ece0'); s.p(18, 22, '#3a2a24')
        elif kind == 'flowers':
            for (x, y, c) in ((18, 21, '#f07a8a'), (19, 20, '#ffd36a'), (20, 21, '#f07a8a'), (19, 22, '#5a9a4a'), (19, 23, '#5a9a4a')): s.p(x, y, c)
        elif kind == 'fish':
            held(s, 'basket', '#a8c0c8')
        elif kind == 'tankard':
            band(s, [(18, 21), (19, 21), (18, 22), (19, 22), (18, 23), (19, 23)], ['#c8925e', '#9a6a40', '#6c4628', '#46301e']); s.p(18, 20, '#efe6cc'); s.p(19, 20, '#efe6cc'); s.p(20, 22, '#6c4628')
    # ------------------------------------------------------------------ outfits
    def dress(s, C, apron_c=None, shawl=None, gown=False, trim=None):
        sleeve(s, 'far', C, 'wrist'); torso(s, C, 0, .3)
        Sk = skirt(s, C, 33.8, 1.6 if gown else 1.0, top=20, split=False)
        for (x0, y0) in ((11, 24), (14, 25), (16, 23)): line(s, x0, y0, x0 + (1 if x0 > 13 else -1), 33, C[2])   # its folds
        if trim:
            for (x, y) in Sk:
                if (x, y + 1) not in Sk: s.p(x, y, trim[1])
        if apron_c: apron(s, apron_c, 20, 31)
        belt(s, ramp4(hexmix(C[1], '#3a2a24', .5)), 20, None, 11, 17)
        sleeve(s, 'near', C, 'wrist')
        if shawl and bk():                                                                                  # from behind: the shawl falls to a point down the back
            Sh = polyp([(8.6, 12.4), (17.6, 12.4), (18.2, 15.2), (13.4, 20.4), (8.4, 15.8)]); band(s, Sh, shawl)
            if trim: s.p(13, 19, trim[0]); s.p(13, 20, trim[1])
        elif shawl:
            Sh = polyp([(8.6, 12.4), (17.6, 12.4), (18.4, 15.2), (13.4, 17.4), (8.4, 16)]); band(s, Sh, shawl)
            if trim: s.p(13, 16, trim[0]); s.p(13, 17, trim[1])
    def tunic(s, C, Tr=TROUS, sl='wrist', length=27.2, shoe=None, belt_c=None):
        legs(s, Tr, 0)
        sleeve(s, 'far', C, sl); torso(s, C, 0, .3); skirt(s, C, length, .6, top=21)
        if bk():
            for y in range(14, 21): s.p(13, y, C[2])                                                         # from behind: the tunic's back seam
        belt(s, belt_c or DLEATH, 21, ('#d8c8a0', '#a8946a'))
        shoes(s, shoe or LEATH['unc'])
        sleeve(s, 'near', C, sl)
    def robe(s, C, belt_c=None):
        sleeve(s, 'far', C, 'bell'); torso(s, C, 0, .35); skirt(s, C, 33.8, 1.2, top=20, split=False)
        for (x0, y0) in ((11, 24), (14, 25)): line(s, x0, y0, x0, 33, C[2])
        belt(s, belt_c or HEMP, 20, None, 10, 17); s.p(16, 21, (belt_c or HEMP)[1]); s.p(16, 22, (belt_c or HEMP)[2])
        shoes(s, ramp4('#5a4a44')); sleeve(s, 'near', C, 'bell')
        if bk():                                                                                            # from behind: the robe's hood lying down
            hd = polyp([(10.2, 12), (16.2, 12), (15.8, 14.8), (13.2, 17.6), (10.6, 14.8)]); Hs = set(hd); band(s, hd, C, 0)
            for (x, y) in Hs:
                if (x, y + 1) not in Hs: s.p(x, y, C[3])
            s.p(13, 14, C[2])
    R = ramp4
    def front(fn):
        """a detail only on the front (a nurse's cross on her apron, a steward's chain, laces): left off the back"""
        return (lambda s: None) if bk() else fn
    def make(name, tone, face, hair, col, beard, outfit, headwear=None, hold=None, child=False, after=None):
        s = new(); Kt = TONES[tone]
        person(s, Kt, face); P['head'](s, Kt, face, tone)
        outfit(s)
        if beard and not bk(): BEARDS[beard](s, HAIRC[col])                                            # (a beard is hidden from behind)
        if hair:
            if headwear and headwear[0] not in ('circlet',):
                s2 = new(); HAIRS[hair](s2, HAIRC[col]); P['under_cap'](s2)
                for y in range(s2.h):
                    for x in range(s2.w):
                        if s2.a[y][x]: s.p(x, y, s2.a[y][x])
            else: HAIRS[hair](s, HAIRC[col])
        if headwear: hat(s, headwear[0], R(headwear[1]) if isinstance(headwear[1], str) else headwear[1])
        if hold: held(s, hold)
        if after: after(s)
        if child:                                                                                       # a child: the head kept, the body shortened
            c = new()
            for y in range(s.h):
                for x in range(s.w):
                    v = s.a[y][x]
                    if v is None: continue
                    if y <= 12: ny = y + 8
                    elif y <= 24: ny = 20 + (y - 12)*8//12
                    else: ny = 28 + (y - 25)*6//9
                    nx = x if y <= 12 else 13 + (x - 13)*4//5
                    if 0 <= ny < c.h: c.a[ny][nx] = v
            s = c
        reg82(name, s)
    W_ = R('#e6dfcf')
    NPC = [
     ('tf_man_a', 'fair', 'm', 'crop', 'brown', None, lambda s: tunic(s, R('#4f8a48')), None, None),
     ('tf_man_b', 'tan', 'mj', 'crop', 'black', 'short', lambda s: tunic(s, R('#4a6aa8'), R('#6a6470')), None, None),
     ('tf_man_c', 'pale', 'ml', 'wavy', 'ginger', 'stubble', lambda s: tunic(s, R('#c09a3a')), None, None),
     ('tf_man_d', 'brown', 'm', 'curly', 'black', None, lambda s: tunic(s, R('#a8443a'), R('#4a4652')), None, None),
     ('tf_woman_a', 'fair', 'f', 'bun', 'brown', None, lambda s: dress(s, R('#a85a6a'), R('#ece6d6')), ('coif', '#ece6d6'), None),
     ('tf_woman_b', 'olive', 'fr', 'long', 'dark', None, lambda s: dress(s, R('#3a8a84'), None, R('#d8c8a0')), None, None),
     ('tf_woman_c', 'pale', 'f', 'tied', 'auburn', None, lambda s: dress(s, R('#7a5a3a'), None, R('#5a6a3a')), None, None),
     ('tf_woman_d', 'tan', 'fr', 'braids', 'black', None, lambda s: dress(s, R('#f2ecdc'), None, None, True, R('#f0c050')), None, 'flowers'),
     ('tf_merchant', 'fair', 'mj', 'crop', 'brown', 'short', lambda s: (tunic(s, R('#e6dcc4'), R('#6a5a44'), 'wrist', 28.6, None, R('#6a4a2a')), front(lambda s: [s.p(x, y, ['#8a5a32', '#6a4024'][x > 13]) for y in range(14, 25) for x in (10, 11, 15, 16) if s.get(x, y)])(s)), ('cap', '#c8843a'), 'towel'),      # south_16 (iq-m5-353): an ochre cap, a brown vest over a cream shirt, a cloth over his arm
     ('tf_noble_m', 'pale', 'mj', 'wavy', 'golden', None, lambda s: tunic(s, R('#a82a3a'), R('#2a2430'), 'wrist', 26, R('#3a2a24'), R('#e8b848')), ('feather', '#2a2430'), None),
     ('tf_noble_f', 'fair', 'f', 'long', 'brown', None, lambda s: dress(s, R('#9a2a2a'), None, None, True, R('#e8b848')), ('circlet', R('#e8b848')), None),      # south_16: a crimson gown worked in gold, a gold net over her hair
     ('tf_guard', 'tan', 'mj', 'crop', 'dark', 'stubble', lambda s: (mail(s, legs(s, R('#8c929e'), 0), STEEL['unc']), tunic(s, R('#3a5aa8'), R('#6a6470')), [s.p(x, y, ['#ece6d6', '#c8c0b0'][y > 20]) for y in range(14, 27) for x in range(13, 17) if s.get(x, y) and ((x > 14) != (y > 20))]), ('kettle', None), 'spear'),      # south_16: a tabard quartered blue and white over mail, a kettle helm, his halberd
     ('tf_guard_b', 'fair', 'm', 'crop', 'brown', None, lambda s: tunic(s, R('#3a5aa8'), R('#6a6470')), ('kettle', None), 'spear'),
     ('tf_priest', 'pale', 'mo', 'bald', 'grey', None, lambda s: (robe(s, R('#e8e0cc'), R('#c8a040')), front(lambda s: [s.p(x, y, '#c89a3a') for (x, y) in ((13, 15), (13, 16), (13, 17), (12, 16), (14, 16), (13, 26), (13, 27), (13, 28), (12, 27), (14, 27))])(s)), None, 'book'),      # south_16: a cream vestment with gold crosses down it, his red book
     ('tf_smith', 'tan', 'mj', 'crop', 'brown', 'full', lambda s: (tunic(s, R('#c8b49a'), TROUS, 'elbow'), apron(s, R('#7a4a2a'), 13, 31)), None, 'hammer'),      # south_16: a long leather apron to the shins, his sleeves rolled, a short beard
     ('tf_child_a', 'fair', 'y', 'crop', 'flaxen', None, lambda s: tunic(s, R('#c04a4a'), TROUS, 'wrist', 26), None, None, True),
     ('tf_child_b', 'brown', 'y', 'tied', 'black', None, lambda s: dress(s, R('#4a9a4a')), None, None, True),
     ('tf_beggar', 'olive', 'fr', 'long', 'grey', None, lambda s: (robe(s, R('#7a6650'), R('#5a4a3a')), [s.p(x, y, c) for (x, y, c) in ((12, 18, '#5a4a3a'), (15, 25, '#5a4a3a'), (11, 27, '#9a8a6a'), (16, 30, '#5a4a3a'), (10, 31, '#5a4a3a'))]), ('coif', '#6a5a48'), None),      # south_16: an old woman in a ragged hooded cloak
     ('tf_docker', 'dark', 'm', 'crop', 'black', 'stubble', lambda s: tunic(s, R('#8a7258'), R('#5a5a64'), 'none', 25), None, 'sack'),
     ('tf_miner', 'fair', 'mj', 'crop', 'brown', 'stubble', lambda s: tunic(s, R('#6a6458'), R('#4a443a')), ('leather', '#6a4a34'), 'pick'),
     ('tf_farmer', 'tan', 'ml', 'crop', 'grey', 'stubble', lambda s: (tunic(s, R('#5e7a3e'), R('#6a5a44'), 'elbow', 28.4), [s.p(x, y, '#8a7a4a') for (x, y) in ((11, 17), (12, 17), (15, 22), (16, 22), (10, 25))]), ('straw', '#e8c878'), 'fork'),      # south_16: a patched green smock, a straw hat
     ('tf_bard', 'fair', 'y', 'wavy', 'auburn', None, lambda s: tunic(s, R('#3a8a6a'), R('#5a3a6a'), 'wrist', 26, R('#5a3a2a'), R('#a8742a')), ('feather', '#5a3a6a'), 'lute'),
     ('tf_elder', 'pale', 'mo', 'long', 'white', 'full', lambda s: robe(s, R('#7a5a40'), R('#4a3a30')), None, 'staff'),
     ('tf_fishwife', 'fair', 'fr', 'tied', 'ginger', None, lambda s: dress(s, R('#5a6a8a'), R('#e6dfcf')), ('coif', '#e6dfcf'), 'fish'),
     ('tf_scholar', 'olive', 'ml', 'crop', 'black', 'short', lambda s: robe(s, R('#3a3a4a'), R('#6a5a4a')), ('cap', '#2a2a34'), 'book'),
     ('tf_sailor', 'tan', 'mj', 'curly', 'dark', 'stubble', lambda s: (tunic(s, R('#3a5a9a'), R('#d8ccaa'), 'elbow', 25), front(lambda s: [s.p(x, y, ['#ece6d6', '#3a4a7a'][y % 2]) for y in range(14, 22) for x in (12, 13, 14) if s.get(x, y)] + [s.p(x, 13, '#c83a3a') for x in (12, 13, 14)])(s)), ('cap', '#2e3e6a'), None),
     ('tf_nun', 'pale', 'f', None, 'brown', None, lambda s: robe(s, R('#3a3640'), R('#5a5458')), ('wimple', R('#f4f0e6')), None),
     ('tf_wench', 'fair', 'fr', 'bun', 'auburn', None, lambda s: (dress(s, R('#8a3a3a'), R('#f2ecdc')), band(s, polyp([(10.6, 12.6), (16.4, 12.6), (16.2, 14.4), (10.8, 14.4)]), R('#f2ecdc')), front(lambda s: [s.p(13, y, '#4a2a24') for y in (15, 17, 19)])(s)), None, 'tankard'),
     ('tf_lamplighter', 'fair', 'ml', 'crop', 'grey', 'stubble', lambda s: tunic(s, R('#3a3a48'), R('#2a2a34'), 'wrist', 29), ('cap', '#2a2a34'), 'pole'),
     ('tf_porter', 'brown', 'm', 'crop', 'dark', None, lambda s: tunic(s, R('#9a7a5a'), R('#5a5040')), None, 'crate'),
     # (new, iq-m5-082) the courtesans of the inns: tasteful, gowned, a shawl over the shoulders
     ('tf_courtesan', 'olive', 'f', 'long', 'black', None, lambda s: dress(s, R('#7a1e36'), None, R('#e8c060'), True, R('#e8c060')), None, 'flowers'),
     ('tf_courtesan_b', 'fair', 'fr', 'bun', 'golden', None, lambda s: dress(s, R('#2a6a6a'), None, R('#d8c8e8'), True, R('#e8c060')), ('circlet', R('#e8c060')), None),
     # nurses and the spa's attendants
     ('np_nurse_a', 'fair', 'f', 'bun', 'ginger', None, lambda s: (dress(s, R('#6a8ac8'), W_), front(lambda s: [s.p(x, y, '#d03a3a') for (x, y) in ((13, 23), (13, 22), (13, 24), (12, 23), (14, 23))])(s)), ('coif', '#f4f0e6'), None),
     ('np_nurse_b', 'tan', 'fr', 'tied', 'dark', None, lambda s: (dress(s, R('#6a8ac8'), W_), front(lambda s: [s.p(x, y, '#d03a3a') for (x, y) in ((13, 23), (13, 22), (13, 24), (12, 23), (14, 23))])(s)), ('coif', '#f4f0e6'), None),
     ('np_nurse_c', 'dark', 'f', 'bun', 'black', None, lambda s: (dress(s, R('#6a8ac8'), W_), front(lambda s: [s.p(x, y, '#d03a3a') for (x, y) in ((13, 23), (13, 22), (13, 24), (12, 23), (14, 23))])(s)), ('coif', '#f4f0e6'), None),
     ('np_spa_a', 'olive', 'f', 'bun', 'brown', None, lambda s: robe(s, R('#f2ecdc'), R('#9ac0a0')), None, 'towel'),
     ('np_spa_b', 'brown', 'fr', 'tied', 'black', None, lambda s: robe(s, R('#f2ecdc'), R('#9ac0a0')), None, 'towel'),
    ]
    HH = [   # the household of the Guild Quarter: two of each, a and b (redressed after south_18, iq-m5-353: the sheet's dress
             # on the game's own figure, so they read as people and not as cartoons; the dyes kept quiet)
     ('novice', [('fair', 'y', 'crop', 'brown', None), ('tan', 'f', 'tied', 'black', None)], lambda s: tunic(s, R('#e2d8c0'), R('#6a5a44'), 'wrist', 28, None, HEMP), None, None),
     ('porter', [('brown', 'm', 'crop', 'black', 'stubble'), ('fair', 'mj', 'crop', 'ginger', 'short')], lambda s: (tunic(s, R('#e0d4b8'), R('#6a5a44'), 'elbow'), front(lambda s: [s.p(x, y, ['#7a5434', '#5a3e26'][x > 13]) for y in range(14, 24) for x in (10, 11, 15, 16) if s.get(x, y)])(s)), ('bandana', '#9a7a54'), 'sack'),
     ('cook', [('fair', 'mj', 'bald', 'brown', 'full'), ('olive', 'fr', 'bun', 'dark', None)], lambda s: (dress(s, R('#a24a3a'), R('#f2ecdc')), front(lambda s: [s.p(x, y, '#c8a070') for (x, y) in ((17, 19), (17, 20), (17, 21), (18, 18))])(s)), ('coif', '#f4f0e6'), None),
     ('clerk', [('pale', 'ml', 'crop', 'grey', None), ('fair', 'f', 'bun', 'auburn', None)], lambda s: tunic(s, R('#3e5274'), R('#4a4652'), 'wrist', 29, None, R('#6a4a2a')), None, 'book'),
     ('courier', [('tan', 'm', 'wavy', 'brown', None), ('fair', 'f', 'tied', 'flaxen', None)], lambda s: (tunic(s, R('#e0d4b8'), R('#5a5040'), 'wrist', 27, LEATH['epi']), band(s, polyp([(8.8, 12.6), (17.4, 12.6), (17.8, 18.6), (8.4, 18.6)]), R('#8a3a2e'))), None, 'satchel'),
     ('scout', [('olive', 'ml', 'crop', 'dark', 'stubble'), ('fair', 'f', 'tied', 'brown', None)], lambda s: (tunic(s, R('#4a5a34'), R('#4a443a')), band(s, polyp([(8.6, 12.6), (17.6, 12.6), (18, 20.4), (8.2, 20.4)]), R('#3e5a34'))), ('coif', '#3e5a34'), 'staff'),
     ('aide', [('fair', 'fr', 'bun', 'brown', None), ('brown', 'm', 'crop', 'black', None)], lambda s: (dress(s, R('#5a6e9a'), R('#ece6d6')), front(lambda s: [s.p(x, y, '#c84a3a') for (x, y) in ((13, 23), (13, 22), (13, 24), (12, 23), (14, 23))])(s)), ('coif', '#f4f0e6'), 'basket'),
     ('apprentice', [('fair', 'y', 'curly', 'ginger', None), ('tan', 'y', 'tied', 'black', None)], lambda s: (tunic(s, R('#d8ccb0'), TROUS, 'elbow'), apron(s, R('#7a5a3a'), 14, 29)), None, 'hammer'),
     ('groom', [('tan', 'mj', 'crop', 'brown', 'short'), ('fair', 'f', 'braids', 'auburn', None)], lambda s: (tunic(s, R('#e0d4b8'), R('#5a5040'), 'elbow'), front(lambda s: [s.p(x, y, ['#7a5434', '#5a3e26'][x > 13]) for y in range(14, 24) for x in (10, 11, 15, 16) if s.get(x, y)])(s)), None, 'brush'),
     ('gardener', [('brown', 'ml', 'crop', 'grey', 'short'), ('fair', 'fr', 'bun', 'brown', None)], lambda s: (tunic(s, R('#5e7a46'), R('#5a5040'), 'elbow', 29), apron(s, R('#e6dcc4'), 20, 30)), ('straw', '#e8c878'), 'trowel'),
     ('steward', [('fair', 'mo', 'crop', 'grey', 'short'), ('pale', 'ml', 'crop', 'white', 'full')], lambda s: (robe(s, R('#2e2a3e'), R('#6a5a4a')), front(lambda s: [s.p(x, y, '#e8c860') for (x, y) in ((11, 13), (12, 14), (13, 15), (14, 14), (15, 13))])(s)), None, 'keys'),
     ('squire', [('fair', 'y', 'crop', 'brown', None), ('olive', 'y', 'tied', 'black', None)], lambda s: (mail(s, torso(s, R('#8c929e'), 0, .3), STEEL['unc']), tunic(s, R('#3a5a9a'), R('#6a6470'), 'wrist', 26.6)), None, None),
    ]
    globals()['_H82_NPC'] = dict(make=make, dress=dress, tunic=tunic, R=R, front=front)      # (for tools/art/family321.py: the Master Emeritus's family, iq-m5-321)
    for (name, tone, face, hair, col, beard, outfit, hw, hold, *rest) in NPC:
        make(name, tone, face, hair, col, beard, outfit, hw, hold, bool(rest and rest[0]))
    for (role, looks, outfit, hw, hold) in HH:
        for i, (tone, face, hair, col, beard) in enumerate(looks):
            make('hs_%s%s' % (role, '_b' if i else ''), tone, face, hair, col, beard, outfit, hw, hold)

_H82e()

# ====================================================================== item icons (16x16, the HUD draws them whole) and loot on the floor
def _H82f():
    K = _H82_KIT; seg, ell, polyp, band, limb, blob, poly, lit, dots, line, rows, new, reg82, hexmix, ramp4 = (K[k] for k in
        ('seg', 'ell', 'polyp', 'band', 'limb', 'blob', 'poly', 'lit', 'dots', 'line', 'rows', 'new', 'reg82', 'hexmix', 'ramp4'))
    bk = K['bk']
    A = _H82_ARMS; MAT = A['MAT']; G = _H82_GEAR
    from PIL import Image as _I
    def P5(M): return M if len(M) < 5 else [M[0], M[1], M[3], M[4]]
    def diag(s, t0, t1, w, cols, x0=1.5, y0=14.5, x1=14.5, y1=1.5, edge=None):
        """a long thing along the icon's diagonal, from bottom-left to top-right: w pixels wide, lit on its upper side"""
        n = int((t1 - t0)*(x1 - x0)) + 1; pts = []
        for i in range(n + 1):
            t = t0 + (t1 - t0)*i/max(1, n); cx, cy = x0 + (x1 - x0)*t, y0 + (y1 - y0)*t
            for j in range(w):
                x, y = int(cx + j*.5 - (w - 1)*.25), int(cy + j*.5 - (w - 1)*.25)
                c = cols[0] if j == 0 else cols[min(len(cols) - 1, j)] if j < w - 1 else cols[-1]
                s.p(x, y, c); pts.append((x, y))
        return pts
    def at(t, x0=1.5, y0=14.5, x1=14.5, y1=1.5): return (x0 + (x1 - x0)*t, y0 + (y1 - y0)*t)
    def i_sword(s, var, M, runes=None, wavy=False, blade=None):
        Bm = blade or M['m']; w = 3 if var == 'broad' else 2; tb = {'long': .3, 'broad': .36, 'arming': .33}[var]
        if wavy:
            for i in range(30):
                t = tb + (1 - tb)*i/30; x, y = at(t); o = round(math.sin(i*.9)*.6)
                s.p(int(x) + o, int(y), Bm[0]); s.p(int(x) + 1 + o, int(y), Bm[2]); s.p(int(x) + o, int(y) + 1, Bm[3])
        else: diag(s, tb, .96, w, [Bm[0], Bm[1], Bm[2], Bm[3]])
        x, y = at(.97); s.p(int(x), int(y), Bm[0])
        gx, gy = at(tb - .02)
        for d in range(-2, 3): s.p(int(gx - d), int(gy - d), M['t'][1] if abs(d) < 2 else M['t'][2])          # the guard, across
        if M['g']: lit(s, int(gx), int(gy), M['g'][1])
        for t in (tb - .1, tb - .16): x, y = at(t); s.p(int(x), int(y), M['h'][0])                       # the grip
        x, y = at(tb - .23); s.p(int(x), int(y), M['t'][1]); s.p(int(x) - 1, int(y) + 1, M['t'][2])     # the pommel
        if runes:
            for t in (.5, .62, .74, .86): x, y = at(t); lit(s, int(x), int(y), runes)
        if M is MAT['com']: x, y = at(.55); s.p(int(x) + 1, int(y), MAT['com']['rust']); x, y = at(.75); s.p(int(x), int(y), MAT['com']['rust'])
    def i_haft(s, M, t1=.95, wood=None):
        W2 = wood or M['w']; diag(s, .02, t1, 2, [W2[0], W2[2]])
    def i_axe(s, var, M, big=False):
        i_haft(s, M, .86)
        head = polyp([(8, 2), (12, 1.2), (15, 4.8), (14.4, 9), (10.2, 8)] if var == 'war' else [(8, 2), (12.5, 1.2), (14.6, 3.8), (12.4, 6.6), (11.4, 12), (9.4, 10.2), (9.4, 6)])
        band(s, head, P5(M['m'])); H = set(head)
        for (x, y) in H:
            if (x + 1, y) not in H or (x, y + 1) not in H and x > 11: s.p(x, y, M['m'][0])
        if M['g']: lit(s, 10, 4, M['g'][1])
        if M is MAT['com']: s.p(12, 4, MAT['com']['rust'])
    def i_mace(s, var, M):
        if var == 'mace':
            diag(s, .04, .72, 2, [M['w'][1], M['h'][1]]); band(s, ell(11.5, 4.5, 2.9, 2.9), P5(M['m']))
            for (x, y) in ((11, 1), (14, 4), (8, 5), (11, 8), (14, 1), (8, 2)): s.p(x, y, M['m'][1])
            if M['g']: lit(s, 11, 4, M['g'][1])
        else:
            diag(s, .04, .46, 2, [M['w'][1], M['w'][2]])
            for (x, y) in ((8, 7), (9, 6), (10, 6), (11, 6)): s.p(x, y, M['m'][2])
            band(s, ell(12.5, 4.5, 2.6, 2.6), P5(M['m']))
            for (x, y) in ((12, 1), (15, 4), (12, 8), (9, 4)): s.p(x, y, M['m'][3])
    def i_dagger(s, var, M, curve=0, blade=None, runes=None):
        Bm = blade or M['m']
        for i in range(14):
            t = .42 + .52*i/14; x, y = at(t); o = round(-curve*math.sin(i/14*math.pi)*1.4)
            s.p(int(x) + o, int(y), Bm[0]); s.p(int(x) + 1 + o, int(y), Bm[2]) if i < 12 else None
            if runes and i % 4 == 1: lit(s, int(x) + o, int(y), runes)
        gx, gy = at(.4)
        for d in (-1, 0, 1): s.p(int(gx - d), int(gy - d), M['t'][1])
        for t in (.3, .24): x, y = at(t); s.p(int(x), int(y), M['h'][0])
        x, y = at(.17); s.p(int(x), int(y), M['t'][1])
    def i_staff(s, var, M, holy=False, orb=None):
        o = orb or (M['g'] or ('#ffe08a', '#f08a2a'))
        if var == 'rod':
            diag(s, .2, .78, 2, [M['m'][1], M['m'][3]]); band(s, ell(12, 4, 2, 2), P5(M['m'])); lit(s, 12, 4, o[0]); lit(s, 13, 4, o[1])
        elif var == 'crook':
            diag(s, .02, .8, 2, [M['w'][0], M['w'][2]])
            for (x, y) in ((12, 3), (12, 2), (13, 1), (14, 1), (15, 2), (15, 3), (15, 4)): s.p(x, y, M['w'][1])
            lit(s, 14, 4, o[1])
        else:
            diag(s, .02, .82, 2, [M['w'][0], M['w'][2]])
            for (x, y) in ((11, 2), (14, 5), (12, 1), (15, 4)): s.p(x, y, M['w'][1])
            lit(s, 12, 3, o[0]); lit(s, 13, 3, o[1]); lit(s, 12, 4, o[1]); lit(s, 13, 4, o[1])
            if holy:
                for (x, y) in ((13, 0), (15, 2), (10, 3), (13, 6)): s.p(x, y, M['t'][1])
    def i_bow(s, var, M, glow=None):
        for i in range(15):
            t = i/14; x = 2 + t*11; y = 1.5 + t*12; b = math.sin(t*math.pi)*(3.2 if var != 'recurve' else 2.6)
            px, py = int(x + b*.7), int(y - b*.7)
            if var == 'recurve' and (t < .1 or t > .9): px, py = px - 1, py + 1
            s.p(px, py, M['w'][0] if t < .5 else M['w'][1]); s.p(px + 1, py, M['w'][2])
            if glow and i % 4 == 2: lit(s, px, py, glow)
        line(s, 2, 2, 13, 14, M['s'])                                                                    # the string
        s.p(8, 8, M['h'][0]) if False else None
        x, y = 2 + .5*11 + 3.2*.7, 1.5 + .5*12 - 3.2*.7; s.p(int(x), int(y), M['h'][0]); s.p(int(x) + 1, int(y) + 1, M['h'][1])
        if M['g']: lit(s, int(x), int(y) - 1, M['g'][1])
    def i_shield(s, var, M, field=None, emb=None):
        F = field or M['f']; T = M['t']
        pts = [(2.4, 2), (13.6, 2), (13.6, 7), (11.6, 11.6), (8, 14.6), (4.4, 11.6), (2.4, 7)] if var == 'heater' else \
              [(3.4, 1.2), (12.6, 1.2), (13, 5), (10.6, 10.6), (8, 15.4), (5.4, 10.6), (3, 5)] if var == 'kite' else None
        if pts:
            Pp = set(polyp(pts)); band(s, Pp, F if M is not MAT['com'] else M['w'])
            if M is MAT['com']:
                for x in (5, 8, 11): [s.p(x, y, M['w'][2]) for y in range(1, 16) if (x, y) in Pp]
            for (x, y) in Pp:
                if (x - 1, y) not in Pp or (x + 1, y) not in Pp or (x, y - 1) not in Pp or (x, y + 1) not in Pp: s.p(x, y, T[1] if (x - 1, y) not in Pp or (x, y - 1) not in Pp else T[2])
            cx, cy = 8, 6
            if emb == 'sun':
                for (dx, dy) in ((0, 0), (-1, 0), (0, 1), (-1, 1)): lit(s, cx + dx, cy + dy, '#fff6c8')
                for (dx, dy) in ((-3, -2), (2, -2), (-3, 3), (2, 3), (-1, -3), (0, -3), (-1, 4), (0, 4), (-4, 0), (3, 0), (-4, 1), (3, 1)): s.p(cx + dx, cy + dy, T[0])
            elif M is MAT['com'] or M is MAT['unc']:
                band(s, ell(8, 6.5, 1.8, 1.8), P5(M['m']))
            else:
                for d in range(-3, 5): s.p(cx, cy + d - 1, T[0])
                for d in range(-3, 4): s.p(cx + d, cy - 1, T[0])
                if M['g']: lit(s, cx, cy - 1, M['g'][1])
        else:
            Pp = set(ell(8, 8, 6.4, 6.4)); band(s, Pp, F if M is not MAT['com'] else M['w'])
            for (x, y) in Pp:
                if (x - 1, y) not in Pp or (x + 1, y) not in Pp or (x, y - 1) not in Pp or (x, y + 1) not in Pp: s.p(x, y, T[1])
            band(s, ell(8, 8, 2.2, 2.2), P5(M['m']))
            if M['g']: lit(s, 8, 8, M['g'][1])
    def i_tome(s, var, M, cover=None, glow=None):
        C = cover or (['#8a5a3a', '#6a3e26', '#4a2a1a', '#2e1a12'] if var == 'tome' else ['#5a4466', '#3e2e4a', '#2a1e34', '#1a1222'])
        if M in (MAT['rar'], MAT['epi']) and not cover: C = ramp4(hexmix(M['f'][1], '#2a2030', .3 if var == 'tome' else .55))
        band(s, polyp([(2.6, 1.4), (12.6, 1.4), (12.6, 15), (2.6, 15)]), C)
        for y in range(2, 15): s.p(13, y, '#efe6cc' if y % 2 else '#d6c8a8'); s.p(14, y + 1, '#c8bca0') if y < 14 else None
        for (x, y) in ((3, 2), (11, 2), (3, 14), (11, 14)): s.p(x, y, M['t'][1])
        if var == 'tome':
            for d in range(-2, 3): s.p(7, 7 + d, M['t'][0]); s.p(7 + d, 6, M['t'][0])
        else:
            for (x, y) in ell(7.5, 7.5, 2.6, 2.6):
                if abs(math.hypot(x + .5 - 7.5, y + .5 - 7.5) - 2.2) < .6: s.p(x, y, M['t'][1])
            lit(s, 7, 7, (M['g'] or ('#a8ff7a', '#a8ff7a'))[1])
        for y in range(2, 15, 3): s.p(2, y, C[3])                                                         # the spine's bands
        if glow:
            for y in range(2, 15): lit(s, 13, y, glow)
    def i_quiver(s, M, glow=None):
        L = ['#c8925e', '#9a6a40', '#6c4628', '#46301e'] if M in (MAT['com'], MAT['unc']) else ramp4(hexmix(M['f'][1], '#6a4028', .5))
        band(s, seg(4, 14, 10, 5, 2.2), L)
        for (x, y) in ((5, 12), (7, 9), (9, 6)): s.p(x, y, M['t'][1])
        for (x, y, c) in ((10, 3, 0), (11, 2, 1), (12, 4, 0), (13, 3, 1), (11, 4, 2), (12, 1, 2), (9, 2, 1)):
            if glow: lit(s, x, y, glow[c % 2])
            else: s.p(x, y, ['#f0ece0', '#c83a3a', '#5a5a64'][c])
    def i_hatchet(s, var, M):
        diag(s, .06, .74, 2, [M['w'][1], M['w'][2]])
        head = polyp([(8.6, 3), (12.6, 1.4), (14.6, 4.6), (12.6, 8.6), (10.4, 6)]) if var == 'hand' else polyp([(9, 3), (13.6, 2), (14.2, 5.6), (11.6, 6.6)])
        band(s, head, P5(M['m']))
        for (x, y) in set(head):
            if (x + 1, y) not in set(head): s.p(x, y, M['m'][0])
    def i_lute(s, var, M, glow=None):
        W2 = M['w'] if M is not MAT['com'] else ['#c68e5a', '#9c6a3e', '#744a28', '#4a2c16']
        if var == 'lute':
            band(s, ell(5.6, 10.4, 4.4, 4.4), W2); s.p(5, 10, W2[3]); s.p(6, 10, W2[3])
            diag(s, .52, .9, 2, [W2[1], W2[3]]); band(s, [(13, 1), (14, 1), (13, 2), (14, 2), (12, 2)], W2, 1)
            for i in range(4):
                x, y = 6 + i, 9 - i
                if glow: lit(s, x + 1, y, glow)
                else: s.p(x + 1, y, M['s'])
        else:
            for y in range(2, 15): s.p(3, y, W2[1])
            for x in range(3, 13): s.p(x, 2 + (x - 3)//3, W2[0])
            for y in range(4, 15): s.p(12, y, W2[2])
            for x in range(4, 12, 2):
                for y in range(4 + (x - 3)//3, 14): s.p(x, y, glow or M['s']) if y % 2 else None
    def i_ring(s, var, M):
        R5 = P5(M['m']) if M is not MAT['epi'] else ['#fff4b0', '#f8cc50', '#c08a1c', '#7a5410']
        if M is MAT['com']: R5 = ['#d8b88a', '#b08c5a', '#7a5e3a', '#4e3c26']
        P_ = [(x, y) for (x, y) in ell(8, 9, 5, 4.4) if math.hypot((x + .5 - 8)/5, (y + .5 - 9)/4.4) > (.5 if var == 'band' else .66)]
        band(s, P_, R5)
        if var == 'signet': band(s, ell(8, 4.6, 2.6, 1.8), R5, 0); s.p(8, 4, R5[3]); s.p(7, 5, R5[3])
        elif M['g']: band(s, ell(8, 4.4, 1.8, 1.8), [M['g'][0], M['g'][1], M['g'][1], M['g'][1]]); lit(s, 7, 3, '#ffffff')
        elif var == 'ring': s.p(8, 4, R5[0]); s.p(7, 5, R5[1]); s.p(9, 5, R5[2])
    def i_amulet(s, var, M):
        Ch = ['#e8d898', '#b89a50', '#7a6230'] if M in (MAT['epi'], MAT['rar']) else ['#c8ccd2', '#8c929e', '#5a5e6e']
        for i in range(7): s.p(3 + i//2 + (1 if i > 3 else 0), 1 + i, Ch[i % 2]); s.p(12 - i//2 - (1 if i > 3 else 0), 1 + i, Ch[(i + 1) % 2])
        gem = M['g'] or (('#e8d8b8', '#a8946a') if M is MAT['unc'] else ('#c8a878', '#8a6a46'))
        if var == 'pendant': band(s, polyp([(8, 7.4), (10.6, 10.4), (8, 15), (5.4, 10.4)]), [gem[0], gem[1], gem[1], hexmix(gem[1], '#1c1428', .4)]); lit(s, 7, 10, '#ffffff')
        elif var == 'talisman':
            band(s, ell(8, 11, 3.4, 3.4), P5(M['m'])); s.p(8, 10, M['t'][1]); s.p(8, 12, M['t'][1]); s.p(7, 11, M['t'][1]); s.p(9, 11, M['t'][1])
            if M['g']: lit(s, 8, 11, M['g'][1])
        else:
            band(s, ell(8, 11, 2.8, 2.8), [M['t'][0], M['t'][1], M['t'][2], M['t'][2]]); band(s, ell(8, 11, 1.4, 1.4), [gem[0], gem[1], gem[1], gem[1]])
    def i_trinket(s, var, M):
        if var == 'charm':
            line(s, 3, 1, 8, 6, '#8a6a46'); line(s, 13, 1, 8, 6, '#8a6a46')
            band(s, polyp([(6.4, 6), (9.6, 6), (9, 12), (8, 15), (7, 12)]), ['#fffcf0', '#ece4cc', '#c8bc9e', '#8e846e'])
            if M['g']: lit(s, 8, 8, M['g'][1])
        elif var == 'relic':
            band(s, polyp([(3.4, 5), (12.6, 5), (12.6, 14), (3.4, 14)]), P5(M['m']) if M is not MAT['com'] else ['#c68e5a', '#9c6a3e', '#744a28', '#4a2c16'])
            band(s, polyp([(4, 2.6), (8, .8), (12, 2.6), (12, 5), (4, 5)]), [M['t'][0], M['t'][1], M['t'][2], M['t'][2]])
            for d in range(-2, 3): s.p(8, 9 + d, M['t'][0]); s.p(8 + d, 8, M['t'][0])
            if M['g']: lit(s, 8, 8, M['g'][1])
        elif var == 'die':
            band(s, polyp([(3, 5), (10, 5), (10, 13), (3, 13)]), ['#fffcf0', '#ece4cc', '#c8bc9e', '#8e846e'])
            band(s, polyp([(3, 5), (6, 2), (13, 2), (10, 5)]), ['#fffcf0', '#fffcf0', '#ece4cc', '#c8bc9e'])
            band(s, polyp([(10, 5), (13, 2), (13, 10), (10, 13)]), ['#c8bc9e', '#a89c80', '#8e846e', '#6e6452'])
            pip = (M['g'] or ('#c83a3a', '#c83a3a'))[1]
            for (x, y) in ((5, 7), (8, 10), (6, 9), (8, 3), (11, 7), (12, 5)): s.p(x, y, pip)
        elif var == 'coin':
            R5 = ['#fff4b0', '#f8cc50', '#c08a1c', '#7a5410'] if M is not MAT['com'] else ['#e8c8a0', '#c09a6a', '#8a6a46', '#5a442c']
            band(s, ell(8, 8.5, 5.4, 5.4), R5); band(s, ell(8, 8.5, 3.6, 3.6), [R5[1], R5[2], R5[1], R5[2]])
            for (x, y) in ((7, 6), (8, 6), (7, 7), (9, 8), (8, 9), (7, 10), (8, 10)): s.p(x, y, R5[0])
            if M['g']: lit(s, 8, 8, M['g'][1])
        else:                                                                                            # a grave token: a small stone tablet
            band(s, polyp([(4, 4), (6, 1.6), (10, 1.6), (12, 4), (12, 14.6), (4, 14.6)]), ['#d2d6dc', '#a4aab4', '#767e8a', '#4c525e'])
            for d in range(-2, 3): s.p(8, 7 + d, '#4c525e'); s.p(8 + d, 6, '#4c525e')
            if M['g']: lit(s, 8, 11, M['g'][1])
    def i_armour(s, slot, kind, M, mat, C):
        St = G['STEEL']['unc' if mat in ('com', 'unc') else mat]; L = G['LEATH']['unc' if mat in ('com', 'unc') else mat]; T = M['t']
        Cl = C
        if slot == 'helm':
            if kind == 'plate':
                band(s, polyp([(3.4, 2), (12.6, 2), (13, 13.6), (3, 13.6)]), P5(St))
                for x in range(5, 13): s.p(x, 7, '#1c1620')
                for y in range(3, 13): s.p(8, y, T[1]) if y != 7 else None
                for (x, y) in ((10, 10), (11, 11), (10, 11)): s.p(x, y, St[4])
            elif kind == 'leather':
                band(s, polyp([(2.6, 14), (3, 6), (5.4, 2), (10.6, 1.6), (13.4, 5.6), (13.6, 14), (11, 14.6), (11, 8), (5.6, 8), (5.4, 14.6)]), L)
                for (x, y) in ((5, 8), (6, 8), (10, 8), (11, 8)): s.p(x, y, L[3])
                band(s, polyp([(5.6, 8.4), (10.4, 8.4), (10.4, 14), (5.6, 14)]), ['#2a2024', '#2a2024', '#1c1620', '#1c1620'])
            else:
                for x in range(2, 15): s.p(x, 9, T[1] if x < 9 else T[2]); s.p(x, 10, T[2])
                for (x, y) in ((4, 8), (8, 7), (12, 8)): s.p(x, y, T[0]); s.p(x, y - 1, T[1])
                lit(s, 8, 6, (M['g'] or (T[0], T[1]))[1])
        elif slot == 'chest':
            if kind == 'plate':
                band(s, polyp([(1.6, 3), (5.4, 1.6), (10.6, 1.6), (14.4, 3), (13, 7), (12.4, 14.4), (3.6, 14.4), (3, 7)]), P5(St))
                for y in range(3, 14): s.p(8, y, St[0] if y < 8 else St[1])
                for x in range(4, 13): s.p(x, 11, St[3])
                if mat != 'com': s.p(6, 2, T[1]); s.p(9, 2, T[1])
            elif kind == 'leather':
                band(s, polyp([(1.6, 3), (5.4, 1.6), (10.6, 1.6), (14.4, 3), (13, 7), (12.8, 14.4), (3.2, 14.4), (3, 7)]), L)
                for y in range(4, 14, 2): s.p(8, y, L[3]); s.p(7, y + 1, '#dcc48c')
                for x in range(3, 13): s.p(x, 10, L[3])
                s.p(9, 10, T[1])
            else:
                band(s, polyp([(1.6, 3), (5.4, 1.6), (10.6, 1.6), (14.4, 3), (13, 7), (13.6, 15), (2.4, 15), (3, 7)]), Cl)
                for y in range(2, 15): s.p(8, y, T[1])
                for x in range(4, 12): s.p(x, 8, '#dcc48c')
        elif slot == 'gloves':
            Cm = P5(St) if kind == 'plate' else L if kind == 'leather' else Cl
            band(s, polyp([(3, 8), (4, 3), (6, 1.6), (12, 2), (13, 6), (12.6, 9.4), (10.6, 10.6), (10.4, 15), (4.6, 15), (4.6, 11)]), Cm)
            for x in (6, 8, 10): s.p(x, 2, Cm[2]); s.p(x, 3, Cm[2])
            if kind == 'plate':
                for x in range(4, 11): s.p(x, 11, St[0]); s.p(x, 12, T[1] if mat != 'com' else St[3])
            elif kind == 'leather':
                for x in range(5, 11): s.p(x, 12, '#dcc48c' if x % 2 else L[3])
            else: lit(s, 7, 12, (M['g'] or (T[0], T[1]))[1])
        else:
            Cm = P5(St) if kind == 'plate' else L if kind == 'leather' else Cl
            band(s, polyp([(4, 1), (10, 1), (10, 10), (14.6, 11.4), (14.6, 15), (3.4, 15), (4, 10)]), Cm)
            for x in range(4, 10): s.p(x, 2, Cm[0])
            if kind == 'plate':
                for y in (5, 9): [s.p(x, y, St[3]) for x in range(4, 10)]
                s.p(7, 7, T[1])
            elif kind == 'leather':
                for x in range(4, 10): s.p(x, 3, L[0])
                s.p(7, 9, T[1]); s.p(8, 9, T[2])
            else:
                for x in range(4, 10): s.p(x, 11, T[1])
                if mat in ('rar', 'epi'): s.p(13, 13, T[0])
            for x in range(3, 15): s.p(x, 15, Cm[3])
    BASES = {'sword': ('long', 'broad', 'arming'), 'axe': ('war', 'beard'), 'bow': ('long', 'hunt', 'recurve'), 'staff': ('staff', 'rod', 'crook'), 'mace': ('mace', 'flail'),
             'shield': ('heater', 'buckler', 'kite'), 'tome': ('tome', 'grim'), 'hatchet': ('hand', 'throw'), 'dagger': ('dirk', 'long', 'curved'), 'lute': ('lute', 'harp'),
             'ring': ('ring', 'band', 'signet'), 'amulet': ('amulet', 'pendant', 'talisman'), 'trinket': ('charm', 'relic', 'die', 'coin', 'token'),
             'helm': ('plate', 'leather', 'cloth'), 'chest': ('plate', 'leather', 'cloth'), 'gloves': ('plate', 'leather', 'cloth'), 'boots': ('plate', 'leather', 'cloth')}
    CLOTH = {'com': ramp4('#8a7a68'), 'unc': ramp4('#7a4ab8'), 'rar': ramp4('#3a5cb8'), 'epi': ramp4('#2a8a84')}
    def draw_icon(s, kind, var, mat):
        M = MAT[mat]
        if kind == 'sword': i_sword(s, var, M, M['r'] if mat == 'epi' else None)
        elif kind == 'axe': i_axe(s, var, M)
        elif kind == 'bow': i_bow(s, var, M)
        elif kind == 'staff': i_staff(s, var, M)
        elif kind == 'mace': i_mace(s, var, M)
        elif kind == 'shield': i_shield(s, var, M)
        elif kind == 'tome': i_tome(s, var, M)
        elif kind == 'hatchet': i_hatchet(s, var, M)
        elif kind == 'dagger': i_dagger(s, var, M, 1 if var == 'curved' else 0)
        elif kind == 'lute': i_lute(s, var, M)
        elif kind == 'ring': i_ring(s, var, M)
        elif kind == 'amulet': i_amulet(s, var, M)
        elif kind == 'trinket': i_trinket(s, var, M)
        elif kind == 'quiver': i_quiver(s, M)
        else: i_armour(s, kind, var, M, mat, CLOTH[mat])
    def icon(name, fn):
        s = S(16, 16); fn(s); reg(name, s, 8, 15)
    for kind, vs in BASES.items():
        for var in vs:
            for mat in ('com', 'unc', 'rar', 'epi'):
                icon('ic_%s_%s_%s' % (kind, var, mat), lambda s, k=kind, v=var, m=mat: draw_icon(s, k, v, m))
    for mat in ('com', 'unc', 'rar', 'epi'): icon('ic_quiver_' + mat, lambda s, m=mat: i_quiver(s, MAT[m]))
    # the oldest generic icons (empty slots, older code): drawn as the plain ones
    OLD = {'helm': ('helm', 'plate'), 'chest': ('chest', 'plate'), 'gloves': ('gloves', 'plate'), 'boots': ('boots', 'leather'), 'ring_b': ('ring', 'band'), 'ring_r': ('ring', 'ring'),
           'amulet': ('amulet', 'amulet'), 'sword': ('sword', 'arming'), 'axe': ('axe', 'war'), 'shield': ('shield', 'heater'), 'staff': ('staff', 'staff'), 'bow': ('bow', 'hunt'),
           'mace': ('mace', 'mace'), 'quiver': ('quiver', ''), 'tome': ('tome', 'tome'), 'trinket': ('trinket', 'charm')}
    for k, (kind, var) in OLD.items():
        if 'ic_' + k in SPR: icon('ic_' + k, lambda s, kk=kind, v=var: draw_icon(s, kk, v, 'unc'))
    # the uniques' icons, each its own design
    UNI = {
     'emberwake': lambda s, r: i_sword(s, 'long', MAT[r], '#ffc860' if r == 'leg' else '#ff4a3a', True, ['#fff8e8', '#f6e0b8', '#c8a070', '#7a5428'] if r == 'leg' else None),
     'gravesplit': lambda s, r: (i_axe(s, 'beard', MAT[r]), s.p(11, 4, '#f2ead2'), s.p(12, 4, '#f2ead2'), s.p(11, 5, '#2a2024'), lit(s, 12, 5, MAT[r]['r'])),
     'kingsbane': lambda s, r: (i_axe(s, 'war', MAT['anc']), [s.p(x, y, '#e8783e') for (x, y) in ((9, 1), (10, 0), (11, 1), (12, 0), (13, 1))], lit(s, 12, 5, '#ff4a3a')),
     'whisper': lambda s, r: (i_bow(s, 'long', MAT['rar'], '#c8ffb0' if r == 'leg' else '#ff8a6a'), s.p(1, 1, '#7ab04a'), s.p(14, 14, '#7ab04a')),
     'emberheart': lambda s, r: (i_staff(s, 'staff', MAT[r], False, ('#fff4b0', '#ff7a2a')), [s.p(x, y, '#3a3040') for (x, y) in ((11, 2), (14, 2), (11, 5), (14, 5))]),
     'dawnbreak': lambda s, r: (i_mace(s, 'mace', MAT['epi']), [lit(s, x, y, '#fff6c8' if r == 'leg' else '#ffb070') for (x, y) in ((11, 0), (15, 4), (11, 9), (7, 4), (14, 1), (8, 1))], lit(s, 11, 4, '#ffffff')),
     'orra': lambda s, r: i_shield(s, 'heater', MAT['epi'], ['#fffaf0', '#efe2c4', '#cbb68c', '#94805a'] if r == 'leg' else ['#9a92a8', '#625872', '#36303f', '#221c2a'], 'sun'),
     'endless': lambda s, r: i_quiver(s, MAT['epi'], ('#fff6c8', '#ffc860') if r == 'leg' else ('#ffd0c0', '#ff4a3a')),
     'unwritten': lambda s, r: i_tome(s, 'tome', MAT['epi'], ['#fffaf0', '#efe2c4', '#cbb68c', '#94805a'] if r == 'leg' else ['#5a4a5a', '#3e2e3e', '#2a1e2a', '#1a1218'], '#fff6c8' if r == 'leg' else '#ffb0a0'),
     'ravenbite': lambda s, r: (i_hatchet(s, 'hand', MAT['anc']), [s.p(x, y, '#2a2434') for (x, y) in ((4, 11), (3, 11), (3, 12), (4, 12))], lit(s, 13, 3, '#ffc860' if r == 'leg' else '#ff4a3a')),
     'nightfang': lambda s, r: i_dagger(s, 'curved', MAT[r], 1.4, ['#9a92a8', '#5a5266', '#36303f', '#221c2a'], '#a8ff7a' if r == 'leg' else '#ff6a4a'),
     'silverstring': lambda s, r: i_lute(s, 'lute', MAT['rar'], '#e6f6ff' if r == 'leg' else '#ffd0c0'),
     'crown': lambda s, r: (i_armour(s, 'helm', 'cloth', MAT[r], 'epi', CLOTH['epi']), [s.p(x, y, MAT[r]['t'][0]) for (x, y) in ((3, 6), (6, 5), (10, 5), (13, 6))], lit(s, 8, 6, MAT[r]['g'][1])),
     'mantle': lambda s, r: (i_armour(s, 'chest', 'cloth', MAT[r], 'epi', ramp4('#6a5a5a') if r == 'leg' else ramp4('#3a3040')), [lit(s, x, y, '#ffc24a') for (x, y) in ((4, 13), (12, 12), (7, 14))]),
     'gauntlets': lambda s, r: (i_armour(s, 'gloves', 'plate', MAT[r], 'epi', CLOTH['epi']), lit(s, 8, 6, MAT[r]['g'][1])),
     'treads': lambda s, r: (i_armour(s, 'boots', 'leather', MAT[r], 'leg', CLOTH['epi']), [lit(s, x, 14, MAT[r]['r']) for x in (5, 9, 13)]),
     'sixthdawn': lambda s, r: (i_ring(s, 'ring', MAT['epi']), lit(s, 8, 4, '#fff6c8' if r == 'leg' else '#ffb0a0')),
     'hollowmere': lambda s, r: (i_amulet(s, 'pendant', MAT['epi']), lit(s, 8, 10, '#9ae8ff' if r == 'leg' else '#ff6a6a'), lit(s, 8, 11, '#ffffff')),
     'seventh': lambda s, r: (i_trinket(s, 'die', MAT['epi']), lit(s, 11, 7, MAT[r]['r']))}
    for u, fn in UNI.items():
        for r in ('leg', 'anc'): icon('ic_u_%s_%s' % (u, r), lambda s, f=fn, rr=r: f(s, rr))
    # ------------------------------------------------------------------ loot on the floor (iq-m5-082): the icon laid down on the ground, turned and
    # foreshortened (a pixel each, by the nearest; the view adds its shadow, glow and motes)
    def floor_of(icn):
        im = SPR[icn][0]; src = im.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a)
        W2, H2 = 22, 14; out = _I.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = out.load()
        for y in range(H2):
            for x in range(W2):
                u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58                                                # the ground plane squashed to the eye
                sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
                if 0 <= sx < 16 and 0 <= sy < 16:
                    c = src[int(sx), int(sy)]
                    if c[3] > 0: o[x, y] = c
        b = out.getbbox()
        if b: out = out.crop(b)
        SPR['lf_' + icn[3:]] = (out, out.width//2, out.height - 2)
    for n in [k for k in list(SPR) if k.startswith('ic_') and (k.endswith('_rar') or k.endswith('_epi') or k.startswith('ic_u_'))]: floor_of(n)
    globals()['_H82_ICONS'] = dict(draw_icon=draw_icon, icon=icon, floor_of=floor_of, CLOTH=CLOTH, BASES=BASES, i_quiver=i_quiver)      # for tools/art/gear182.py (the generic legendaries)

_H82f()
