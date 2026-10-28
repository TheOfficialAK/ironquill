# Monster parts for the monster builder (M5 step 4). Exec'd inside sprites.py after hallart.py, so S, reg, the palettes,
# head/face/legs/sword and the character grid (CW x CH, feet at FX, FY) are in scope.
# Bipeds are drawn on the heroes' grid and layered like the heroes: a body ('mb_*'), a head ('mh_*') and the role's
# weapon in the right hand ('mw_*', hand at about 18,16). Beasts, crawlers and swarms are whole sprites ('mq_*', 'mc_*',
# 'ms_*') anchored at their feet. Elements are a tint the world view lays over the layers; a champion wears a crown.
import math, random

GHOUL = ['#b8c8a0', '#8fa47a', '#6a7e58', '#48583c']
ROBE_RED = ['#c84a4a', '#9a2a32', '#6e1a24', '#46101a']
ROBE_BLK = ['#5a5266', '#3e3848', '#2a2632', '#18151e']
FUR = ['#9a8a74', '#7a6a56', '#5a4c3c', '#3c3228']
CHITIN = ['#6a7a5a', '#4e5c42', '#36422e', '#222a1c']
BONEC = BONE

# ---------------- biped bodies (no head, no weapon arm item)
def bone_body():
    s = S(CW, CH); B = BONE
    for (x0, x1) in ((9, 8), (14, 15)):
        s.line(x0, 20, x1, 24, B[1]); s.p(x1 - 1 if x1 < 12 else x1 + 1, 24, B[2])
    s.rect(9, 19, 6, 2, B[2]); s.p(10, 19, B[1]); s.p(12, 20, OUT)
    for y in range(13, 19): s.p(12, y, B[1])
    for y in (14, 16):
        for x in range(9, 16): s.p(x, y, B[1] if x != 12 else B[0])
        s.p(9, y + 1, B[2]); s.p(15, y + 1, B[2])
    s.line(9, 14, 7, 18, B[2]); s.line(15, 14, 17, 16, B[1])
    s.rect(10, 12, 5, 1, B[2])                                                                 # the jaw's hinge at the neck
    return s
def ghoul_body():
    s = S(CW, CH); G = GHOUL
    legs(s, G, G[3], 1)
    torso = [(x, y) for y in range(13, 21) for x in range(8 - (y > 17), 16 + (y > 17))]
    s.shade(torso, G, 0, 1, 2)
    for y in (15, 17): s.line(9, y, 14, y, G[2])                                              # ribs under the skin
    s.rect(8, 19, 8, 2, '#4a3a2a'); s.p(11, 20, '#6a5a3a')                                     # a rag at the waist
    s.line(8, 14, 5, 19, G[1]); s.p(5, 20, G[2]); s.p(4, 20, G[2])                              # a long back arm, clawed
    s.line(15, 14, 17, 16, G[1])
    return s
def robe_body(R):
    s = S(CW, CH)
    robe = [(x, y) for y in range(13, 25) for x in range(8 - (y - 13)//4, 16 + (y - 13)//4)]
    s.shade(robe, R, 0, 1, 2)
    s.rect(11, 14, 2, 11, R[3]); s.rect(8, 19, 8, 1, GOLD[2]); s.p(12, 19, GOLD[1])           # a sash with a gold clasp
    s.line(8, 14, 6, 19, R[1]); s.p(6, 20, SKIN2[2])
    s.line(15, 14, 17, 16, R[1]); s.p(18, 16, SKIN2[2])
    for k in range(3): s.p(9 + k*2, 24, R[3])
    return s
reg('mb_undead_skel', bone_body(), FX, FY); reg('mb_undead_ghoul', ghoul_body(), FX, FY)
reg('mb_cultist_red', robe_body(ROBE_RED), FX, FY); reg('mb_cultist_black', robe_body(ROBE_BLK), FX, FY)

# ---------------- heads
def skull(horned=False, helm=False):
    s = S(CW, CH); B = BONE
    sk = s.ell(12.0, 8.0, 5.6, 5.0, B[1]); s.shade(sk, B, 0, 1, 2)
    s.rect(10, 12, 5, 1, B[2]); s.p(11, 12, OUT); s.p(13, 12, OUT)
    for ex in (9, 13): s.rect(ex, 8, 3, 2, EYE)
    s.p(10, 8, '#ff6a4a'); s.p(14, 8, '#ff6a4a'); s.no.update({(10, 8), (14, 8)}); s.p(12, 10, EYE)
    if horned:
        for (x0, d) in ((7, -1), (17, 1)):
            for k in range(5): s.p(x0 + d*(k // 2), 5 - k, B[0] if k < 3 else B[2])
    if helm:
        hm = s.ell(12.0, 6.0, 6.4, 4.2, STEEL[2], lambda x, y: y <= 6); s.shade(hm, STEEL, 1, 2, 3)
        s.rect(5, 7, 14, 1, STEEL[3]); s.p(12, 1, RED[1]); s.p(11, 0, RED[1]); s.p(13, 0, RED[2])
    return s
def ghoul_head():
    s = S(CW, CH); G = GHOUL
    hd = s.ell(12.5, 8.5, 5.4, 4.8, G[1]); s.shade(hd, G, 0, 1, 2)
    s.rect(10, 11, 6, 2, '#3a2a22'); s.p(11, 11, BONE[0]); s.p(13, 11, BONE[0]); s.p(15, 11, BONE[0])   # a gaping mouth of teeth
    s.p(11, 7, '#e8f080'); s.p(14, 7, '#e8f080'); s.no.update({(11, 7), (14, 7)})
    for x in (9, 12, 15): s.p(x, 3, '#4a4a3a')                                                 # lank hair
    return s
def hood(R, mask=False, horns=False):
    s = S(CW, CH)
    hd = s.ell(12.0, 8.0, 6.2, 5.8, R[1]); s.shade(hd, R, 0, 1, 2)
    face_ = s.ell(12.5, 9.0, 3.4, 3.2, '#1a1418')
    if mask:
        mk = s.ell(12.5, 9.0, 3.0, 2.8, GOLD[1]); s.shade(mk, GOLD, 0, 1, 2)
        s.p(11, 8, '#1a1418'); s.p(14, 8, '#1a1418'); s.rect(12, 11, 2, 1, GOLD[3])
    else:
        s.p(11, 8, '#ff5a3a'); s.p(14, 8, '#ff5a3a'); s.no.update({(11, 8), (14, 8)})
    if horns:
        for (x0, d) in ((7, -1), (17, 1)):
            for k in range(6): s.p(x0 + d*(k // 2), 4 - k + (k > 3), '#2a2420' if k < 4 else '#5a4a3a')
    s.p(12, 2, R[0]); s.p(11, 3, R[0])
    return s
reg('mh_undead_skull', skull(), FX, FY); reg('mh_undead_horned', skull(horned=True), FX, FY); reg('mh_undead_helm', skull(helm=True), FX, FY)
reg('mh_undead_ghoul', ghoul_head(), FX, FY)
reg('mh_cultist_hood', hood(ROBE_RED), FX, FY); reg('mh_cultist_mask', hood(ROBE_BLK, mask=True), FX, FY); reg('mh_cultist_horns', hood(ROBE_RED, horns=True), FX, FY)
reg('mh_cultist_hoodk', hood(ROBE_BLK), FX, FY)

# ---------------- weapons, in the right hand
def maul():
    s = S(CW, CH)
    s.line(17, 18, 21, 6, WOOD[2]); s.line(18, 18, 22, 6, WOOD[1])
    hd = [(x, y) for x in range(18, 24) for y in range(2, 8)]; s.shade(hd, BONE, 0, 1, 2)
    s.p(20, 4, OUT); s.p(22, 6, OUT)
    return s
def daggers():
    s = S(CW, CH)
    for i in range(1, 6): s.p(18 + i, 16 - i, STEEL[1]); s.p(19 + i, 16 - i, STEEL[3])
    s.p(18, 16, LEATH[2]); s.p(17, 17, LEATH[2])
    for i in range(1, 4): s.p(5 - i, 19 - i, STEEL[1])                                           # the off-hand blade
    return s
def bow():
    s = S(CW, CH)
    for (x, y) in [(18, 10), (19, 11), (19, 12), (20, 13), (20, 14), (20, 15), (20, 16), (19, 17), (19, 18), (18, 19), (18, 20)]: s.p(x, y, WOOD[2])
    s.line(18, 11, 17, 15, '#d8d0bc'); s.line(17, 15, 18, 19, '#d8d0bc')
    return s
def staff():
    s = S(CW, CH)
    s.line(18, 22, 19, 5, WOOD[2]); s.line(19, 22, 20, 5, WOOD[1])
    orb = s.ell(19.5, 3.5, 2.4, 2.4, PURP[1]); s.shade(orb, PURP, 0, 1, 2); s.p(19, 2, '#ffffff')
    for p in orb: s.no.add(p)
    return s
def censer():
    s = S(CW, CH)
    s.line(18, 16, 19, 20, IRON[2])
    pts = s.ell(19.5, 21.5, 2.6, 2.2, BRONZE[1]); s.shade(pts, BRONZE, 0, 1, 2)
    s.p(19, 21, '#b8f0a0'); s.p(20, 20, '#d8ffc0'); s.no.update({(19, 21), (20, 20)})           # a green healing glow
    for k in range(3): s.p(20 + k % 2, 17 - k*2, '#c8e8c0')                                      # smoke
    return s
def tome():
    s = S(CW, CH)
    s.rect(17, 13, 6, 5, '#4a2a5a'); s.rect(17, 13, 6, 1, '#6a4a7a'); s.rect(18, 14, 4, 3, '#e8dcc0'); s.line(20, 14, 20, 16, '#8a7a60')
    s.p(19, 12, '#c8a0f0'); s.p(21, 11, '#c8a0f0'); s.p(20, 10, '#e8d0ff'); s.no.update({(19, 12), (21, 11), (20, 10)})   # motes rising off the page
    return s
for n, f in (('maul', maul), ('daggers', daggers), ('bow', bow), ('staff', staff), ('censer', censer), ('tome', tome)): reg('mw_' + n, f(), FX, FY)

def crown():
    s = S(CW, CH)
    s.rect(7, 2, 10, 2, GOLD[1]); s.rect(7, 3, 10, 1, GOLD[2])
    for x in (7, 10, 13, 16): s.p(x, 1, GOLD[1]); s.p(x, 0, GOLD[0])
    s.p(12, 2, RED[1]); s.p(9, 2, '#7ad8ff')
    return s
reg('mx_crown', crown(), FX, FY + 1)

# ---------------- beasts on four legs (side view, facing right; feet at the anchor)
def quad(name, col, bony=False, tusks=False, w=30, h=22):
    s = S(w, h); r = random.Random(len(name))
    by, bx = h - 11, w // 2 - 1
    body = s.ell(bx, by, 9, 4.2, col[1]); s.shade(body, col, 0, 1, 2)
    for lx in (bx - 6, bx - 3, bx + 4, bx + 7):                                                 # legs
        s.rect(lx, by + 3, 2, 6, col[2] if lx < bx else col[1]); s.p(lx, by + 8, col[3]); s.p(lx + 1, by + 8, col[3])
    hd = s.ell(bx + 10, by - 3, 4.2, 3.2, col[1]); s.shade(hd, col, 0, 1, 2)
    s.rect(bx + 12, by - 2, 4, 2, col[2])                                                        # the snout
    s.p(bx + 11, by - 4, '#ff5a3a' if bony else '#f0d040'); s.no.add((bx + 11, by - 4))
    s.p(bx + 8, by - 7, col[2]); s.p(bx + 9, by - 6, col[2])                                     # an ear
    s.line(bx - 9, by - 1, bx - 13, by - 5, col[2])                                              # the tail
    if bony:
        for k in range(-6, 8, 3): s.p(bx + k, by - 4, BONE[0]); s.p(bx + k, by - 3, BONE[2])      # a spine of bare vertebrae
        for k in range(-5, 6, 2): s.p(bx + k, by + 1, OUT)                                       # ribs showing
    if tusks: s.p(bx + 15, by - 1, BONE[0]); s.p(bx + 16, by - 2, BONE[0])
    for k in range(6): s.p(bx - 6 + r.randint(0, 12), by - 3 + r.randint(0, 4), col[0] if r.random() < .5 else col[2])
    reg(name, s, bx, h - 2)
quad('mq_undead_hound', BONE, bony=True); quad('mq_beast_wolf', FUR); quad('mq_beast_boar', ['#8a6a5a', '#6a4a3e', '#4e342a', '#32221a'], tusks=True)
BEAR = ['#8a6040', '#5a3a24', '#42291a', '#2e1e12']
def bear(name, col=BEAR, w=30, h=22):
    """a she-bear on all fours, facing right, on the wolf's frame and feet line (anchor 14, 20): a heavy body with the
    shoulder hump, the head carried low, round ears, a short pale muzzle, thick short legs and no tail"""
    s = S(w, h); r = random.Random(len(name) * 11)
    bx, by = w // 2 - 1, h - 11
    for lx in (bx - 6, bx + 1):                                                                  # the far legs, in shade
        s.rect(lx, by + 3, 2, 6, col[3])
    body = set(s.ell(bx - 2, by - 0.3, 9.5, 4.7, col[1]))
    body |= set(s.ell(bx - 8, by - 0.6, 4.4, 4.2, col[1]))                                       # the rump
    body |= set(s.ell(bx + 2, by - 3.0, 5.0, 4.2, col[1]))                                       # the hump over the shoulders
    s.shade(sorted(body), col, 0, 1, 2)
    for x in range(bx - 9, bx + 5): s.p(x, by + 4, col[2])                                       # the belly in shade
    for lx in (bx - 10, bx + 4):                                                                 # the near legs, thick
        s.rect(lx, by + 3, 3, 6, col[1]); s.rect(lx + 2, by + 4, 1, 4, col[2])
        s.rect(lx, by + 8, 4, 1, col[3]); s.p(lx + 3, by + 8, BONE[2])                           # the paw and a claw
    s.p(bx - 4, by + 8, BONE[3]); s.p(bx + 3, by + 8, BONE[3])
    hd = s.ell(bx + 10.0, by + 0.2, 3.6, 3.1, col[1]); s.shade(hd, col, 0, 1, 2)                # the head, carried low
    s.rect(bx + 12, by - 4, 2, 1, col[2]); s.p(bx + 12, by - 5, col[2])                          # round ears: the far one peeks out
    s.rect(bx + 9, by - 6, 2, 1, col[0]); s.rect(bx + 8, by - 5, 4, 2, col[1])                   # and the near one,
    s.p(bx + 8, by - 5, col[0]); s.p(bx + 10, by - 5, col[3]); s.p(bx + 10, by - 4, col[2])      # dark inside
    for x in range(bx + 9, bx + 11): s.p(x, by - 3, col[1])                                          # the ear grows from the head
    mz = [(x, y) for x in range(bx + 13, bx + 16) for y in range(by, by + 3)]                   # a short, pale muzzle
    s.shade(mz, ['#b08a62', '#94704c', '#6e5034'], 0, 1, 2)
    s.p(bx + 15, by, '#140c08'); s.p(bx + 14, by + 2, col[3]); s.p(bx + 15, by + 2, col[3])      # the nose, the mouth
    s.p(bx + 12, by - 1, '#120a06'); s.p(bx + 12, by - 2, col[0])                                # a small dark eye under the brow
    for x in sorted({xx for (xx, yy) in body}):                                                  # rim light along the back
        if bx - 11 <= x <= bx + 4 and (x + r.randint(0, 2)) % 3: s.p(x, min(yy for (xx, yy) in body if xx == x), '#a87a52')
    for k in range(10):                                                                          # shaggy fur
        x, y = bx - 10 + r.randint(0, 15), by - 3 + r.randint(0, 6)
        if (x, y) in body and (x, y - 1) in body and (x, y + 1) in body: s.p(x, y, col[0] if r.random() < .4 else col[2])
    s.line(bx + 5, by - 1, bx + 6, by + 2, col[2])                                               # the shoulder's edge
    reg(name, s, bx, h - 2)
bear('mq_beast_bear')

# ---------------- crawlers (low, many legs)
def crawler(name, col, kind):
    w, h = 30, 18; s = S(w, h); cx, cy = 15, 10
    if kind == 'spider':
        for k in range(4):
            for d in (-1, 1):
                x0, y0 = cx + d*2, cy + k - 1
                s.line(x0, y0, x0 + d*(6 + k), y0 - 3 + k*2, col[2]); s.line(x0 + d*(6 + k), y0 - 3 + k*2, x0 + d*(8 + k), y0 + 4, col[2])
        b = s.ell(cx - 2, cy, 5, 3.6, col[1]); s.shade(b, col, 0, 1, 2)
        hd = s.ell(cx + 4, cy - 1, 3, 2.6, col[1]); s.shade(hd, col, 0, 1, 2)
        for x in (cx + 4, cx + 6): s.p(x, cy - 2, '#ff5a3a'); s.no.add((x, cy - 2))
    elif kind == 'beetle':
        for k in range(3):
            for d in (-1, 1): s.line(cx - 3 + k*3, cy + 2, cx - 3 + k*3 + d*2, cy + 6, col[3])
        b = s.ell(cx - 1, cy, 8, 4.5, col[1]); s.shade(b, col, 0, 1, 2)
        s.line(cx - 1, cy - 4, cx - 1, cy + 4, col[3])                                           # the split of the wing cases
        hd = s.ell(cx + 7, cy + 1, 3, 2.4, col[2]); s.p(cx + 10, cy, col[3]); s.p(cx + 11, cy - 1, col[3])   # mandibles
        s.p(cx - 4, cy - 2, col[0]); s.p(cx + 2, cy - 3, col[0])
    else:   # centipede
        for k in range(7):
            x = cx - 11 + k*3; y = cy + int(math.sin(k*1.1)*1.5)
            seg = s.ell(x, y, 2.4, 2.2, col[1] if k % 2 else col[2]); s.shade(seg, col, 0, 1, 2)
            s.p(x, y + 3, col[3]); s.p(x - 1, y + 4, col[3])
        s.p(cx + 9, cy - 1, '#ff5a3a'); s.no.add((cx + 9, cy - 1)); s.p(cx + 11, cy - 2, col[3]); s.p(cx + 11, cy + 1, col[3])
    reg(name, s, cx, h - 3)
crawler('mc_undead_crawler', BONE, 'spider'); crawler('mc_beast_beetle', CHITIN, 'beetle'); crawler('mc_beast_centipede', ['#b06a3a', '#8a4a26', '#62321a', '#40200e'], 'centipede')

# ---------------- swarms (a knot of small things)
def swarm(name, kind):
    w, h = 30, 20; s = S(w, h); r = random.Random(len(name) * 7)
    spots = [(8, 14), (15, 15), (22, 13), (11, 9), (19, 8), (14, 4)]
    for (x, y) in spots[: 6 if kind != 'bats' else 5]:
        if kind == 'mites':
            pts = s.ell(x, y, 2.6, 2.3, BONE[1]); s.shade(pts, BONE, 0, 1, 2); s.p(x - 1, y, EYE); s.p(x + 1, y, EYE); s.p(x, y + 1, '#ff6a4a')
        elif kind == 'rats':
            pts = s.ell(x, y, 3, 1.8, '#6a5a52'); s.shade(pts, ['#8a7a70', '#6a5a52', '#4a3c36']); s.p(x + 3, y - 1, '#e8a0a0'); s.p(x + 2, y - 1, EYE); s.line(x - 3, y, x - 6, y - 1, '#c89a90')
        else:
            s.rect(x - 1, y - 1, 3, 2, '#3a2e3e'); s.line(x - 5, y - 2, x - 1, y, '#4a3c50'); s.line(x + 1, y, x + 5, y - 2, '#4a3c50'); s.p(x, y - 1, '#ff5a3a')
    reg(name, s, 15, h - 3)
swarm('ms_undead_mites', 'mites'); swarm('ms_beast_rats', 'rats'); swarm('ms_beast_bats', 'bats')
