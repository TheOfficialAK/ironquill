# A fuller world (iq-m5-067), exec'd last by sprites.py so nothing before moves.
#  1. The dungeons' settings' walls (sim/settings.js, view/settinglook.js): for each a tall block in four variants
#     ('dw_<set>_0..3') and a low one in two ('dws_<set>_0..1') on the crypt wall's geometry (32 wide, the top diamond
#     and two faces), each in its own material and pattern, lit on its left face and shaded on its right, with its own
#     dressing: slime and a tide line in the sewer, timber props and ore in the mine, roots and glowing moss in the Old
#     Folk's halls, ember cracks at the forge, rime and icicles in the frost vault; weathered ashlar for the ruined fort,
#     strata and pick marks in the quarry, pale limestone in ivy at the temple court, a ship's planking with barnacles for
#     the wreck, and slabs as tall as a man for the giant's barrow.
#  2. The plan's other monster families for the monster builder (sim/monsters.js): constructs (a stone golem with three
#     heads, a cog spider, flying shards), fungal growths (a cap-headed mycelid, a cave slug, a spore cloud), the drowned
#     (a weed-hung sailor, a reef crab, gutter eels), the fey (an antlered, leaf-crowned or masked figure, a ghost stag,
#     will-o'-wisps) and demons (a horned ash brute, a hell hound, an imp pack). Bipeds on the heroes' grid (body, head,
#     the role's weapon), the rest whole sprites, so the rig (view/rig.js) cuts them as it does the older ones.
import math, random
TW67, TH67 = 32, 16

# ------------------------------------------------------------------ 1. walls
RAMP67 = {
  'sewer':  ['#9a9a6c', '#76784e', '#585c3a', '#3c4228', '#262c1a'],
  'mine':   ['#9a8670', '#76644e', '#58483a', '#3e3228', '#26201a'],
  'fey':    ['#e8eedc', '#c2ccb4', '#98a690', '#6e7c6e', '#4a564c'],
  'forge':  ['#7a6c66', '#584c48', '#403634', '#2a2322', '#181312'],
  'frost':  ['#dce8f4', '#a8c0da', '#7e9cc0', '#5c789e', '#3e5476'],
  'fort':   ['#d8caac', '#b0a286', '#887c66', '#625846', '#423a2e'],
  'quarry': ['#e8c896', '#c8a274', '#a07e56', '#765c3e', '#4e3c28'],
  'temple': ['#f0eadc', '#d0c8b4', '#aaa28e', '#807a6c', '#5a564c'],
  'wreck':  ['#b48a5c', '#8e6842', '#6c4c2c', '#4e341c', '#32200e'],
  'giant':  ['#cfd0c6', '#a8aaa0', '#84867e', '#60625c', '#40423e']}
# the courses and the blocks: course height, block length, joint darkness (0: mortar in the ramp's darkest)
PAT67 = {'sewer': (5, 7), 'mine': None, 'fey': (8, 12), 'forge': (6, 8), 'frost': (7, 10), 'fort': (6, 9), 'quarry': None, 'temple': (7, 11), 'wreck': None, 'giant': (15, 14)}
def _hx(h): h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
def _mixc(a, b, k):
    A, B = _hx(a), _hx(b); return '#%02x%02x%02x' % tuple(int(A[i]*(1 - k) + B[i]*k) for i in range(3))
def _wall_px(style, r, tones, face, u, ht, h):
    R = RAMP67[style]; base = 1 if face == 'L' else 2
    pat = PAT67[style]
    if pat:
        ch, bl = pat; course = int(ht // ch); hv = ht % ch; off = (bl // 2) if course % 2 else 0
        ux = u + off + (3 if face == 'R' else 0); idx = ux // bl; jx = ux % bl
        if hv < 1 or jx == 0: return R[4]
        key = (face, course, idx)
        if key not in tones: tones[key] = r.choice((-1, 0, 0, 1))
        i = max(0, min(3, base + tones[key]))
        if hv > ch - 1.2: i = max(0, i - 1)                 # the top edge of each block caught by the light
        if jx == bl - 1: i = min(4, i + 1)                  # and its right edge in shade
        return R[i]
    if style == 'mine':                                     # raw rock: lumps of its own tone, cracks between
        key = (face, int(u // 3), int(ht // 3))
        if key not in tones: tones[key] = r.choice((-1, 0, 0, 1, 1))
        if r.random() < .05: return R[4]
        return R[max(0, min(3, base + tones[key]))]
    if style == 'quarry':                                   # strata, each its own tone, and the cut steps
        band = int(ht // 4)
        key = (face, band)
        if key not in tones: tones[key] = r.choice((-1, 0, 1))
        if ht % 4 < .8: return R[min(4, base + 2)]
        return R[max(0, min(3, base + tones[key]))]
    if style == 'wreck':                                    # the hull's planking, seams staggered, a dark caulked line
        course = int(ht // 4); hv = ht % 4; off = 5 if course % 2 else 0; seg = (u + off) // 13
        if hv < .9: return R[4]
        if (u + off) % 13 == 0: return R[3]
        key = (face, course, seg)
        if key not in tones: tones[key] = r.choice((-1, 0, 0, 1))
        return R[max(0, min(3, base + tones[key] + (0 if hv > 2.6 else 1)))]
    return R[base]
def wall67(style, seed, h):
    r = random.Random(seed); s = S(TW67, TH67 + h, False); tones = {}; R = RAMP67[style]
    for y in range(TH67 + h):
        for x in range(TW67):
            if x < 16:
                yb = 8 + x*.5 + h; ht = yb - (y + .5)
                if 0 <= ht <= h and y + .5 >= 8 + x*.5: s.p(x, y, _wall_px(style, r, tones, 'L', x, ht, h))
            else:
                yb = 16 - (x - 16)*.5 + h; ht = yb - (y + .5)
                if 0 <= ht <= h and y + .5 >= 16 - (x + 1 - 16)*.5: s.p(x, y, _wall_px(style, r, tones, 'R', x - 16, ht, h))
    # the top: its own stone, a lit rim at the back edges
    for y in range(TH67):
        for x in range(TW67):
            e = abs(x + .5 - 16)/16 + abs(y + .5 - 8)/8
            if e <= 1.0: s.p(x, y, R[0] if e > .86 and y < 8 else R[3] if e > .86 else (R[2] if (x*7 + y*3) % 11 else R[1]))
    for y in range(16, TH67 + h):
        if s.get(15, y): s.p(15, y, R[3])
    for x in range(16): s.p(x, int(8 + x*.5), R[0])
    for x in range(16, 32): s.p(x, int(16 - (x - 15)*.5), R[1])
    faces = [(x, y) for y in range(TH67, TH67 + h) for x in range(TW67) if s.get(x, y) and y > (8 + x*.5 if x < 16 else 16 - (x - 16)*.5)]
    foot = lambda x: int(8 + x*.5 + h) if x < 16 else int(16 - (x - 16)*.5 + h)
    if style == 'sewer':                                    # slime run down from the joints; a tide line and green damp at the foot
        for k in range(5 if h > 20 else 2):
            x = r.randint(1, 30); y0 = r.randint(TH67, TH67 + h - 6)
            for d in range(r.randint(3, 10)):
                if s.get(x, y0 + d): s.p(x, y0 + d, '#5e7a3a' if d % 3 else '#7a9a48')
        for x in range(TW67):
            fy = foot(x)
            for d in range(min(6, h)):
                c = s.get(x, fy - d)
                if c: s.p(x, fy - d, _mixc(c if isinstance(c, str) else '#000000', '#2a3a26', .55 - d*.07))
            if s.get(x, fy - 6) and h > 20: s.p(x, fy - 6, '#8a9a6a')
    elif style == 'mine':                                   # a timber prop at the corner and a cap beam; flecks of ore
        if h > 20:
            for y in range(TH67, TH67 + h):
                for x in (13, 14):
                    if s.get(x, y): s.p(x, y, '#8a6238' if x == 13 else '#5e3e20')
            for x in range(0, 16):
                y = int(8 + x*.5) + 3
                s.p(x, y, '#7a5430'); s.p(x, y + 1, '#4a3018')
        for k in range(6):
            x, y = r.choice(faces) if faces else (8, 20)
            s.p(x, y, r.choice(('#e8c060', '#c88a4a', '#b8c8d0')))
    elif style == 'fey':                                    # roots down the stone, and moss that glows faintly
        for k in range(3 if h > 20 else 1):
            x = r.randint(2, 29); y = TH67 - 2 + r.randint(0, 6)
            for d in range(r.randint(8, min(26, h + 4))):
                if s.get(x, y + d): s.p(x, y + d, '#6a4a2a' if d % 4 else '#8a6a42')
                if r.random() < .3: x += r.choice((-1, 1))
        for k in range(5):
            x, y = r.choice(faces) if faces else (8, 20)
            s.p(x, y, '#9af0d0'); s.no.add((x, y))
    elif style == 'forge':                                  # ember cracks glowing in the joints
        for k in range(4 if h > 20 else 1):
            x, y = r.choice(faces) if faces else (8, 20)
            for d in range(r.randint(3, 8)):
                if s.get(x, y): s.p(x, y, '#ff8a2a' if d % 3 else '#ffd060'); s.no.add((x, y))
                x += r.choice((-1, 0, 1)); y += 1
    elif style == 'frost':                                  # rime along the top, icicles hanging off its edges
        for x in range(TW67):
            y = int(8 + x*.5) if x < 16 else int(16 - (x - 15)*.5)
            s.p(x, y + 1, '#ffffff')
            if r.random() < .35 and h > 12:
                for d in range(r.randint(2, 6)):
                    if s.get(x, y + 2 + d): s.p(x, y + 2 + d, '#f4fbff' if d < 2 else '#cfe4f4')
    elif style == 'fort':                                   # moss at the foot and chips knocked out of the courses
        for x in range(TW67):
            fy = foot(x)
            for d in range(r.randint(0, 3)): s.p(x, fy - d, '#5e6e3a' if d else '#4a5a2e')
        for k in range(4):
            x, y = r.choice(faces) if faces else (8, 20); s.p(x, y, RAMP67['fort'][4]); s.p(x + 1, y, RAMP67['fort'][3])
    elif style == 'quarry':                                 # pick marks
        for k in range(10):
            x, y = r.choice(faces) if faces else (8, 20); s.p(x, y, RAMP67['quarry'][3]); s.p(x + 1, y + 1, RAMP67['quarry'][0])
    elif style == 'temple':                                 # ivy climbing the pale stone
        for k in range(2 if h > 20 else 1):
            x = r.randint(2, 29); y = foot(x)
            for d in range(r.randint(8, h + 6)):
                for dx in (-1, 0, 1):
                    if r.random() < .55 and s.get(x + dx, y - d): s.p(x + dx, y - d, r.choice(('#3e6a2a', '#56883a', '#2c4e1e')))
                if r.random() < .25: x += r.choice((-1, 1))
    elif style == 'wreck':                                  # barnacles and weed at the foot, a row of iron nails
        for x in range(TW67):
            fy = foot(x)
            for d in range(r.randint(1, 5)):
                if s.get(x, fy - d): s.p(x, fy - d, r.choice(('#3a5a32', '#4e6e3a', '#d8d4c8', '#2e4a2a')))
        for x in range(2, 30, 6):
            y = (int(8 + x*.5) if x < 16 else int(16 - (x - 16)*.5)) + 10
            if s.get(x, y): s.p(x, y, '#2a2a30')
    elif style == 'giant':                                  # lichen on the great slabs
        for k in range(8):
            x, y = r.choice(faces) if faces else (8, 20); s.p(x, y, '#c8c050'); s.p(x + 1, y, '#a8a040')
    return s
for st, (k0) in (('sewer', 0), ('mine', 1), ('fey', 2), ('forge', 3), ('frost', 4), ('fort', 5), ('quarry', 6), ('temple', 7), ('wreck', 8), ('giant', 9)):
    for k in range(4): reg(f'dw_{st}_{k}', wall67(st, 6700 + k0*31 + k, WH), 16, 0)
    for k in range(2): reg(f'dws_{st}_{k}', wall67(st, 6900 + k0*31 + k, 8), 16, 0)

# ------------------------------------------------------------------ 2. monsters
def recol67(s, ramp):
    """an S's colours to a light-to-dark ramp of four by their brightness (glows kept)"""
    for y in range(s.h):
        for x in range(s.w):
            c = s.a[y][x]
            if c is None or (x, y) in s.no: continue
            rr, gg, bb = (H(c) if isinstance(c, str) else c)[:3]; L = rr*.3 + gg*.59 + bb*.11
            s.a[y][x] = ramp[0 if L > 185 else 1 if L > 130 else 2 if L > 80 else 3]
    return s
STONE67 = ['#c4c0b8', '#9a968e', '#6e6a64', '#46423e']
IRON67 = ['#a8b0bc', '#7a828e', '#545a64', '#34383e']
MYCO67 = ['#f0e4c8', '#d4c09a', '#a8946e', '#6e5e44']
DROWN67 = ['#a8c4b4', '#7a9a8c', '#527064', '#34483e']
FEY67 = ['#c8e8b0', '#8cc070', '#5a8a48', '#365a2c']
DEMON67 = ['#e8806a', '#b84a3a', '#7e2a24', '#4a1614']
# --- constructs
def golem_body():
    s = S(CW, CH); G = STONE67
    for lx in (8, 13):                                      # thick block legs
        pts = [(x, y) for x in range(lx, lx + 4) for y in range(20, 25)]; s.shade(pts, G, 0, 1, 2)
        s.rect(lx, 24, 4, 1, G[3])
    torso = [(x, y) for y in range(12, 21) for x in range(7, 18)]; s.shade(torso, G, 0, 1, 2)
    s.line(9, 15, 15, 15, G[3]); s.line(12, 12, 12, 20, G[3])                # the seams between its stones
    s.p(12, 17, '#ff9a3a'); s.no.add((12, 17))                              # the heart-rune glowing in its chest
    for (x0, y0) in ((4, 13), (17, 13)):                                     # boulder shoulders and arms
        sh = s.ell(x0 + 1.5, y0 + 1.5, 2.6, 2.4, G[1]); s.shade(sh, G, 0, 1, 2)
    s.rect(4, 16, 3, 5, G[2]); s.rect(18, 15, 3, 3, G[1])
    return s
def golem_head(kind):
    s = S(CW, CH)
    if kind == 'iron':
        hd = [(x, y) for x in range(8, 17) for y in range(4, 12)]; s.shade(hd, IRON67, 0, 1, 2)
        s.rect(9, 7, 7, 1, '#1a1a20'); s.p(11, 7, '#ff6a3a'); s.p(14, 7, '#ff6a3a'); s.no.update({(11, 7), (14, 7)})
        for x in (9, 15): s.p(x, 5, IRON67[0]); s.p(x, 10, IRON67[0])                      # rivets
    else:
        hd = [(x, y) for x in range(8, 17) for y in range(5, 12)]; s.shade(hd, STONE67, 0, 1, 2)
        s.rect(9, 8, 3, 1, '#1a1814'); s.rect(13, 8, 3, 1, '#1a1814')
        glowc = '#7ae0ff' if kind == 'rune' else '#ffb04a'
        s.p(10, 8, glowc); s.p(14, 8, glowc); s.no.update({(10, 8), (14, 8)})
        if kind == 'rune':
            for (x, y) in ((12, 5), (12, 6), (11, 6), (13, 6)): s.p(x, y, '#7ae0ff'); s.no.add((x, y))
        s.p(10, 5, STONE67[0]); s.p(16, 9, STONE67[3])
    return s
reg('mb_construct_golem', golem_body(), FX, FY)
for k in ('stone', 'iron', 'rune'): reg('mh_construct_' + k, golem_head(k), FX, FY)
def cog67():
    w, h = 30, 18; s = S(w, h); cx, cy = 15, 10
    for k in range(4):
        for d in (-1, 1):
            x0, y0 = cx + d*2, cy + k - 1
            s.line(x0, y0, x0 + d*(6 + k), y0 - 3 + k*2, IRON67[2]); s.line(x0 + d*(6 + k), y0 - 3 + k*2, x0 + d*(7 + k), y0 + 4, IRON67[3])
    b = s.ell(cx - 1, cy, 5.5, 3.8, IRON67[1]); s.shade(b, IRON67, 0, 1, 2)
    for a in range(8):                                                       # a cog's teeth round its back
        x = int(cx - 1 + math.cos(a*math.pi/4)*5.4); y = int(cy + math.sin(a*math.pi/4)*3.6); s.p(x, y, '#c8a050')
    s.p(cx - 1, cy, '#d8b060'); s.p(cx + 4, cy - 1, '#ff5a3a'); s.no.add((cx + 4, cy - 1))
    reg('mc_construct_cog', s, cx, h - 3)
cog67()
def shards67():
    w, h = 30, 20; s = S(w, h)
    for (x, y) in [(8, 13), (15, 15), (22, 12), (11, 8), (19, 7), (14, 3)]:
        pts = [(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1), (x, y - 1), (x + 2, y)]
        s.shade(pts, STONE67, 0, 1, 2); s.p(x + 1, y - 1, '#7ae0ff'); s.no.add((x + 1, y - 1))
    reg('ms_construct_shards', s, 15, h - 3)
shards67()
# --- fungal growths
def myco_body():
    s = robe_body(MYCO67)
    for (x, y) in ((9, 18), (14, 21), (10, 23), (15, 16)): s.p(x, y, '#c87a5a')                 # blotches on its stalk
    return s
def myco_head(kind):
    s = S(CW, CH)
    cap = {'red': ['#ff8a7a', '#d84a3a', '#a02a24', '#6a1414'], 'brown': ['#d8b080', '#a87e4e', '#7a5630', '#4e3418'], 'glow': ['#c8f0ff', '#7ac8e8', '#4a8ab0', '#2a5272']}[kind]
    face_ = s.ell(12.0, 9.5, 3.6, 2.8, MYCO67[1]); s.shade(face_, MYCO67, 0, 1, 2)
    s.p(11, 9, '#2a1a10'); s.p(13, 9, '#2a1a10')
    c = s.ell(12.0, 5.5, 7.4, 3.6, cap[1], lambda x, y: y <= 7); s.shade(c, cap, 0, 1, 2)
    for x in range(6, 19): s.p(x, 7, cap[3])                                                     # the rim of the cap
    if kind == 'red':
        for (x, y) in ((9, 4), (13, 3), (15, 5), (11, 6)): s.p(x, y, '#fff6e8')
    if kind == 'glow':
        for x in range(8, 17, 2): s.p(x, 8, '#bff8ff'); s.no.add((x, 8))                         # glowing gills under the cap
    return s
reg('mb_fungal_myco', myco_body(), FX, FY)
for k in ('red', 'brown', 'glow'): reg('mh_fungal_' + k, myco_head(k), FX, FY)
def slug67():
    w, h = 30, 18; s = S(w, h); cx, cy = 15, 11; C = ['#d8d0a0', '#a8a070', '#7a7448', '#4e4a2c']
    b = s.ell(cx - 2, cy + 1, 10, 3.4, C[1]); s.shade(b, C, 0, 1, 2)
    for x in range(cx - 10, cx + 7, 3): s.p(x, cy + 3, '#c8e070')                                # the slime it leaves
    s.line(cx + 6, cy - 1, cx + 8, cy - 5, C[2]); s.line(cx + 4, cy - 1, cx + 5, cy - 5, C[2])
    s.p(cx + 8, cy - 6, '#1a1a10'); s.p(cx + 5, cy - 6, '#1a1a10')
    for (x, y) in ((cx - 5, cy - 1), (cx - 1, cy - 2), (cx + 2, cy)): s.p(x, y, '#c87a5a')
    reg('mc_fungal_slug', s, cx, h - 3)
slug67()
def spores67():
    w, h = 30, 20; s = S(w, h)
    for (x, y) in [(8, 14), (15, 15), (22, 13), (11, 9), (19, 8), (14, 4)]:
        pts = s.ell(x, y, 2.4, 2.2, MYCO67[1]); s.shade(pts, MYCO67, 0, 1, 2); s.p(x - 1, y - 1, '#ffffff')
        s.p(x + 2, y - 3, '#b8e870'); s.no.add((x + 2, y - 3))
    reg('ms_fungal_spores', s, 15, h - 3)
spores67()
# --- the drowned
def drowned_body():
    s = recol67(ghoul_body(), DROWN67)
    for x in (9, 12, 15):                                                                        # weed hanging off it
        for d in range(5): s.p(x + (d % 2), 14 + d*2, '#3e6a32')
    s.p(10, 16, '#e8e4d8'); s.p(14, 19, '#e8e4d8')                                               # barnacles
    return s
def drowned_head(kind):
    if kind == 'helm':
        s = S(CW, CH); hd = s.ell(12.0, 8.0, 6.0, 5.4, '#c89a50'); s.shade(hd, ['#f0c878', '#c89a50', '#8a6630', '#5a4018'], 0, 1, 2)
        g = s.ell(12.5, 8.5, 3.0, 2.6, '#1a3038'); s.p(12, 8, '#7ae8d0'); s.no.add((12, 8))       # a diver's brass helm, the glass gone green
        s.p(7, 10, '#3e6a32'); s.p(17, 11, '#3e6a32'); return s
    s = recol67(ghoul_head(), DROWN67)
    if kind == 'bloat':
        for (x, y) in ((8, 9), (16, 9), (8, 10), (16, 10)): s.p(x, y, DROWN67[0])
    for x in range(7, 18, 2):                                                                    # lank weed for hair
        for d in range(3 + (x % 3)): s.p(x, 3 + d, '#2e5a28' if d % 2 else '#4a7a3a')
    s.p(11, 7, '#bff0e0'); s.p(14, 7, '#bff0e0'); s.no.update({(11, 7), (14, 7)})
    return s
reg('mb_drowned_body', drowned_body(), FX, FY)
for k in ('weed', 'bloat', 'helm'): reg('mh_drowned_' + k, drowned_head(k), FX, FY)
def crab67():
    w, h = 30, 18; s = S(w, h); cx, cy = 15, 10; C = ['#ff9a6a', '#d8603a', '#a03a24', '#682014']
    for k in range(3):
        for d in (-1, 1): s.line(cx + d*3, cy + 1 + k, cx + d*(8 + k), cy + 4 + k, C[3])
    b = s.ell(cx, cy, 6.5, 3.6, C[1]); s.shade(b, C, 0, 1, 2)
    for d in (-1, 1):                                                                             # the claws, raised
        cl = s.ell(cx + d*9, cy - 3, 2.4, 2.0, C[1]); s.shade(cl, C, 0, 1, 2); s.p(cx + d*10, cy - 5, C[0]); s.line(cx + d*5, cy - 1, cx + d*8, cy - 2, C[2])
    s.p(cx - 1, cy - 4, '#1a1010'); s.p(cx + 1, cy - 4, '#1a1010'); s.p(cx - 3, cy - 1, '#e8e4d8')
    reg('mc_drowned_crab', s, cx, h - 3)
crab67()
def eels67():
    w, h = 30, 20; s = S(w, h)
    for (x, y, ph) in [(8, 14, 0), (16, 15, 1), (22, 11, 2), (12, 8, 3)]:
        for k in range(7):
            yy = y + int(math.sin(k*.9 + ph)*1.5); s.p(x - 3 + k, yy, '#3e5a3a' if k else '#2a3a28'); s.p(x - 3 + k, yy + 1, '#26362a')
        s.p(x + 3, y + int(math.sin(6*.9 + ph)*1.5) - 1, '#e8f080'); s.no.add((x + 3, y + int(math.sin(6*.9 + ph)*1.5) - 1))
    reg('ms_drowned_eels', s, 15, h - 3)
eels67()
# --- the fey
def fey_body():
    s = recol67(robe_body(ROBE_RED), FEY67)
    for x in range(8, 17, 2): s.p(x, 24, '#c8e070')                                               # a hem of leaves
    s.rect(8, 19, 8, 1, '#e8d070'); s.p(12, 19, '#fff4b0')                                        # a gold girdle
    return s
def fey_head(kind):
    s = S(CW, CH); SK = ['#f4f0e0', '#d8d4bc', '#a8a48c', '#7a7860']
    hd = s.ell(12.0, 8.5, 4.8, 5.2, SK[1]); s.shade(hd, SK, 0, 1, 2)
    if kind == 'mask':
        mk = s.ell(12.0, 8.5, 4.2, 4.0, '#c8ccd8'); s.shade(mk, ['#ffffff', '#c8ccd8', '#8a90a0', '#5a6070'], 0, 1, 2)
        s.line(10, 8, 11, 8, '#1a1a2a'); s.line(13, 8, 14, 8, '#1a1a2a')
    else:
        s.p(10, 8, '#3aa8a0'); s.p(14, 8, '#3aa8a0'); s.no.update({(10, 8), (14, 8)}); s.p(12, 11, SK[3])
    if kind == 'antler':
        for d in (-1, 1):
            x, y = 12 + d*3, 4
            for k in range(5): s.p(x + d*(k // 2), y - k, '#e8dcc0')
            s.p(x + d*3, y - 3, '#e8dcc0'); s.p(x + d*4, y - 4, '#e8dcc0'); s.p(x - d, y - 3, '#e8dcc0')
    if kind in ('leaf', 'mask'):
        for x in range(7, 18):
            if x % 2 == 0: s.p(x, 3 + (x % 4 == 0), r67.choice(('#5a8a48', '#8cc070', '#c8a040')))
    return s
r67 = random.Random(67)
reg('mb_fey_body', fey_body(), FX, FY)
for k in ('antler', 'leaf', 'mask'): reg('mh_fey_' + k, fey_head(k), FX, FY)
quad('mq_fey_stag', ['#f0ece0', '#c8c4b4', '#9a968a', '#6a6860'])
def _antlers(name):
    im, ax, ay = SPR[name]; px = im.load(); hx, hy = ax + 10, ay - 12
    for (dx, dy) in ((0, 0), (-1, -1), (-1, -2), (-2, -3), (-1, -4), (-3, -4), (1, -2), (2, -3), (2, -4), (3, -5), (0, -4), (0, -5), (-4, -5)):
        x, y = hx + dx, hy + dy
        if 0 <= x < im.width and 0 <= y < im.height: px[x, y] = (232, 220, 192, 255)
    px[ax + 11, ay - 7] = (120, 230, 220, 255)                                                  # a pale eye
_antlers('mq_fey_stag')
def wisps67():
    w, h = 30, 20; s = S(w, h, False)
    for (x, y) in [(8, 13), (16, 15), (22, 10), (12, 7), (18, 4)]:
        for (dx, dy, c) in ((0, 0, '#ffffff'), (1, 0, '#c8f4ff'), (-1, 0, '#c8f4ff'), (0, 1, '#8ae0ff'), (0, -1, '#c8f4ff'), (1, 1, '#4ab0e8'), (-1, 1, '#4ab0e8'), (0, 2, '#2a80c0')):
            s.p(x + dx, y + dy, c)
    reg('ms_fey_wisps', s, 15, h - 3)
wisps67()
# --- demons
def demon_body():
    s = recol67(ghoul_body(), DEMON67)
    s.line(8, 21, 4, 23, DEMON67[2]); s.p(3, 22, DEMON67[1]); s.p(3, 24, '#2a0e0a')                # a tail with its barb
    for (x, y) in ((10, 15), (13, 17), (11, 19)): s.p(x, y, '#ffb04a'); s.no.add((x, y))         # cracks of fire in its hide
    return s
def demon_head(kind):
    s = S(CW, CH); hd = s.ell(12.0, 8.5, 5.0, 4.6, DEMON67[1]); s.shade(hd, DEMON67, 0, 1, 2)
    s.p(10, 8, '#ffe060'); s.p(14, 8, '#ffe060'); s.no.update({(10, 8), (14, 8)}); s.rect(10, 11, 5, 1, '#2a0e0a'); s.p(11, 11, '#fff4e0'); s.p(13, 11, '#fff4e0')
    if kind == 'horns':
        for d in (-1, 1):
            for k in range(6): s.p(12 + d*(4 + k // 2), 5 - k, '#2a2020' if k < 4 else '#6a5a4a')
    elif kind == 'ram':
        for d in (-1, 1):
            for (dx, dy) in ((4, 5), (5, 4), (6, 4), (7, 5), (7, 6), (6, 7), (5, 7)): s.p(12 + d*dx, dy, '#5a4a3a')
    else:
        for x in range(8, 17):                                                                      # a crown of fire for hair
            for d in range(2 + (x*7) % 4):
                s.p(x, 4 - d, '#ffe060' if d == 0 else '#ff8a2a' if d < 3 else '#c8401a'); s.no.add((x, 4 - d))
    return s
reg('mb_demon_body', demon_body(), FX, FY)
for k in ('horns', 'ram', 'flame'): reg('mh_demon_' + k, demon_head(k), FX, FY)
quad('mq_demon_hound', ['#7a3a2e', '#4e2018', '#341410', '#200a08'], bony=True)
def _mane(name):
    im, ax, ay = SPR[name]; px = im.load()
    for k in range(-6, 6, 2):
        x, y = ax + k, ay - 14 + (abs(k) // 3)
        for d, c in ((0, (255, 200, 80, 255)), (1, (255, 120, 40, 255))):
            if 0 <= x < im.width and 0 <= y - d < im.height: px[x, y - d] = c
_mane('mq_demon_hound')
def imps67():
    w, h = 30, 20; s = S(w, h)
    for (x, y) in [(8, 14), (16, 15), (22, 11), (12, 8), (19, 5)]:
        b = s.ell(x, y, 1.8, 2.2, DEMON67[1]); s.shade(b, DEMON67, 0, 1, 2)
        s.line(x - 4, y - 2, x - 1, y, '#3a1410'); s.line(x + 1, y, x + 4, y - 2, '#3a1410')            # bat wings
        s.p(x - 1, y - 3, '#2a1010'); s.p(x + 1, y - 3, '#2a1010'); s.p(x, y - 1, '#ffe060'); s.no.add((x, y - 1))
    reg('ms_demon_imps', s, 15, h - 3)
imps67()
