# Off-hands seen from behind (the user, 30 Nov, from the G22 sheet: "the shield shows its front from the back"). Until
# now an off-hand with no `_bk` of its own was drawn the same from behind (HERO_ART.backs.same), so a hero walking away
# still showed the shield's face, emblem and all. This draws a true back for every off-hand whose back differs and has
# none yet, each from its own front's outline so it fits the hand and the anchor exactly:
#   shields (bucklers, targes, the uniques', named epics', masterworks' and the rival guilds' arms): the inner face, the
#     planks of a wooden shield or the plain metal of a steel one in darker tones under a darker rim, the two arm straps
#     with their buckle, the grip between them, the boss's bolt heads; cut away where that calling's body stands in
#     front of it from behind, a shadowed edge along the cut, so it reads as held at the arm, partly covered by the body
#   tomes and grimoires (the plain ones by rarity and the named and unique ones): the back cover, the spine on the near
#     side, the page edges showing on the far one, the clasps, no emblem
#   lutes, fiddles and drums made as uniques or named pieces: their base's own back, in the piece's two colours
# What truly reads the same either side keeps its front, each with its reason in HERO_ART.backs.why (a blade or an axe
# held at the side, a harp held upright, a scroll rolled). Laid on the atlas's second page (tools/art/lay368.py), nothing
# on the first page moved; tools/police/offbacks23.mjs holds it.
#   python3 tools/art/offbacks23.py <repo> [--sheet <dir>] [--lay]
import os, sys, re, json, colorsys, subprocess
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
repo = os.path.abspath(sys.argv[1])
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read()
META = json.loads(re.match(r'export const META = (\{.*?\});\n', text, re.S).group(1))
HA = json.loads(re.search(r'export const HERO_ART = (\{.*?\});', text, re.S).group(1))
PAGES = {1: Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA'), 2: Image.open(os.path.join(repo, 'assets', 'atlas2.png')).convert('RGBA')}
def src(n):
    v = META.get(n)
    if not v: return None
    P = PAGES[2 if len(v) > 6 and v[6] == 1 else 1]; return (P.crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5])
NEW = {}
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def ramp(col):
    r, g, b = [c/255 for c in rgb(col)]; h, s, v = colorsys.rgb_to_hsv(r, g, b); out = []
    for k, (dv, dh, ds) in enumerate([(.42, .025, .12), (.66, .01, .05), (.88, -.005, 0), (1.12, -.02, -.12)]):
        hh = (h + dh) % 1; ss = max(0, min(1, s + ds)); vv = max(.12, min(1, v*dv + (.06 if k == 3 else 0)))
        out.append(tuple(int(c*255) for c in colorsys.hsv_to_rgb(hh, ss, vv)))
    return out
WOOD, STEEL, STRAP, BRASS, PAGE = ramp('#6a4630'), ramp('#6a7480'), ramp('#7a5030'), ramp('#c89838'), ramp('#d8ccb0')
def dark(c, t=.35): return tuple(int(q*(1 - t)) for q in c[:3])
def mask_of(im): px = im.load(); return {(x, y) for y in range(im.height) for x in range(im.width) if px[x, y][3] > 40}
def stats(im):
    px = im.load(); sat = []; cols = {}
    for (x, y) in mask_of(im):
        r, g, b, a = px[x, y]; h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255); sat.append(s); cols[(r, g, b)] = cols.get((r, g, b), 0) + 1
    return (sum(sat)/max(1, len(sat))), max(cols, key=cols.get) if cols else (90, 70, 50)
BODY = {}
def body_mask(cls):
    """where that calling's body stands from behind, in the hero's frame (26 x 40, feet at 13, 34), the edges eased in"""
    if cls in BODY: return BODY[cls]
    m = set()
    for n in ('hb_%s_leg_bk' % cls, 'hk_pale_m_bk'):
        s = src(n)
        if not s: continue
        im, ax, ay = s
        for (x, y) in mask_of(im): m.add((x + 13 - ax, y + 34 - ay))
    # the torso only: from behind the shield is held out on the arm, so the arm never covers it; the trunk passes in
    # front of its inner edge. Each row's left edge plus the arm's width (three pixels) is where the trunk begins
    rows = {}
    for (x, y) in m: rows[y] = min(rows.get(y, 99), x)
    core = {(x, y) for (x, y) in m if x >= rows[y] + 3}
    BODY[cls] = core; return core
def cool(c, t=.3, k=.12):
    """a colour taken to the inside of a thing: darker by t, a little cooler (bluer) by k"""
    r, g, b = c[:3]; r, g, b = r*(1 - t), g*(1 - t), b*(1 - t); return (int(r*(1 - k)), int(g*(1 - k*.4)), int(min(255, b + (255 - b)*k*.3)))
def material(im, M, rim):
    """what a shield is made of, read from its front: the main colour of its face (its rim left out), and whether that is
    wood (a brown of middling strength), metal (barely any colour) or a clear, pale thing (ice, glass: bright and cool)"""
    px = im.load(); cols = {}
    for p in M:
        if p in rim: continue
        c = px[p][:3]; q = (c[0]//12*12, c[1]//12*12, c[2]//12*12); cols[q] = cols.get(q, 0) + 1
    if not cols: cols = {px[next(iter(M))][:3]: 1}
    main = max(cols, key=cols.get); h, sa, v = colorsys.rgb_to_hsv(*(x/255 for x in main))
    kind = 'wood' if (.02 < h < .13 and .25 < sa < .8 and v < .75) else 'clear' if (v > .7 and .45 < h < .7) else 'metal' if sa < .2 else 'plain'
    return main, kind
def shield_back(im, ax, ay, cls):
    W, H = im.size; M = mask_of(im); px0 = im.load(); out = Image.new('RGBA', (W, H)); px = out.load()
    edge1 = {p for p in M if any((p[0] + dx, p[1] + dy) not in M for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    edge2 = {p for p in M - edge1 if any((p[0] + dx, p[1] + dy) in edge1 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    main, kind = material(im, M, edge1 | edge2); R = ramp('#%02x%02x%02x' % cool(main, .22, .1)) if kind != 'wood' else WOOD
    xs = [p[0] for p in M]; ys = [p[1] for p in M]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys); cx, cy = (x0 + x1)//2, (y0 + y1)//2
    for (x, y) in M:
        if (x, y) in edge1: px[x, y] = dark(px0[x, y], .2) + (255,); continue      # the rim: the front's own edge, a shade darker
        if (x, y) in edge2: px[x, y] = cool(px0[x, y], .3, .05) + (255,); continue      # its trim's inner turn, gold on a legendary's
        t = (x - x0)/max(1, x1 - x0); k = 2 if t < .35 else 1
        if kind == 'wood' and (x - x0) % 3 == 0: k = 0      # the seam between two planks
        if kind == 'metal' and y == y0 + 2: k = 3      # a lit line where the plate turns
        c = R[k]
        if kind == 'clear':      # ice or glass: the front's layers and cracks seen through it, cooled and dimmed
            fv = sum(px0[(W - 1 - x) if (W - 1 - x, y) in M else x, y][:3])/765; c = R[3] if fv > .8 else R[2] if fv > .55 else R[1]
        px[x, y] = c + (255,)
    if H >= 8 and W >= 6:      # the arm straps across, a buckle at the near end, the grip between them
        for sy in (y0 + round((y1 - y0)*.32), y0 + round((y1 - y0)*.64)):
            run = [x for x in range(x0 + 2, x1 - 1) if (x, sy) in M and (x - 1, sy) in M and (x + 1, sy) in M]
            for x in run: px[x, sy] = STRAP[2] + (255,)
            if run: px[run[0], sy] = BRASS[3] + (255,)
        for y in range(y0 + round((y1 - y0)*.32) + 1, y0 + round((y1 - y0)*.64)):
            if (cx, y) in M: px[cx, y] = STRAP[1] + (255,)
    bolts = [(cx - 1, cy - 1), (cx + 1, cy - 1), (cx - 1, cy + 1), (cx + 1, cy + 1)] if W >= 7 and H >= 7 else [(cx, cy)]
    for (x, y) in bolts:
        if (x, y) in M and (x + 1, y + 1) in M: px[x, y] = STEEL[3] + (255,); px[x + 1, y + 1] = STEEL[0] + (255,)
    B = body_mask(cls); ox, oy = 13 - ax, 34 - ay; cut = [(x, y) for (x, y) in M if (x + ox, y + oy) in B]      # what the body covers from behind
    for (x, y) in cut: px[x, y] = (0, 0, 0, 0)
    for (x, y) in M:
        if px[x, y][3] and any((x + dx, y + dy) in cut for dx, dy in ((1, 0), (-1, 0))): px[x, y] = R[0] + (255,)      # the shadow where it passes behind
    if not mask_of(out): out = Image.new('RGBA', (W, H)); px = out.load(); x, y = min(M); px[x, y] = R[0] + (255,)      # (wholly behind the body: a sliver of its rim, so the back is never empty)
    return out
def book_back(im):
    W, H = im.size; M = mask_of(im); _, main = stats(im); C = ramp('#%02x%02x%02x' % main); px0 = im.load(); out = Image.new('RGBA', (W, H)); px = out.load()
    xs = [p[0] for p in M]; ys = [p[1] for p in M]; x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    for (x, y) in M:
        edge = any((x + dx, y + dy) not in M for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge: px[x, y] = dark(px0[x, y], .4) + (255,); continue
        t = (x - x0)/max(1, x1 - x0); px[x, y] = (C[1] if t < .25 else C[1] if t > .7 else C[2] if t < .5 else C[1]) + (255,)
        if x == x0 + 1: px[x, y] = C[0] + (255,)      # the spine's turn on the near side
        if x == x1 - 1 and y0 < y < y1: px[x, y] = PAGE[3 if y % 2 else 2] + (255,)      # the page edges on the far side
    if x1 - x0 >= 6 and y1 - y0 >= 6:      # a blind-tooled border pressed into the cover, an inset of its own, lit on its lower and right edges
        for x in range(x0 + 2, x1 - 1):
            for y in (y0 + 2, y1 - 2):
                if (x, y) in M: px[x, y] = (C[0] if y == y0 + 2 else C[3]) + (255,)
        for y in range(y0 + 2, y1 - 1):
            if (x0 + 2, y) in M: px[x0 + 2, y] = C[0] + (255,)
            if (x1 - 2, y) in M: px[x1 - 2, y] = C[3] + (255,)
    for y in (y0 + (y1 - y0)//3, y0 + 2*(y1 - y0)//3):
        if (x1, y) in M: px[x1, y] = BRASS[3] + (255,)
        if (x1 - 1, y) in M: px[x1 - 1, y] = BRASS[1] + (255,)
    return out
def recol(im, cols):
    B, T = ramp(cols[0]), ramp(cols[1]); out = im.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255); warm = s > .35 and (h < .17 or h > .9) and v > .25; k = 0 if v < .3 else 1 if v < .52 else 2 if v < .78 else 3
            px[x, y] = (T if warm else B)[k] + (a,)
    return out
# ------------------------------------------------------------------ what each off-hand is
D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const U = await import('./src/sim/uniquedata.js'), N = await import('./src/sim/renowned.js'), I = await import('./src/sim/guild.js').then(() => import('./src/sim/items.js')); const o = {}; for (const [k, u] of Object.entries(I.UNIQUE)) o['u_' + k] = {kind: u[1], cols: ['#6a6a70', '#c8a050'], base: null}; for (const [k, u] of Object.entries(U.UNIQUES)) o['u_' + k] = {kind: u[1], cols: u[9], base: u[10] || u[3]}; for (const [k, d] of Object.entries(Object.assign({}, N.NAMED, N.MASTERWORKS))) o['n_' + k] = {kind: d.kind, cols: d.cols, base: d.base}; console.log(JSON.stringify(o));"], cwd=repo).decode())
LUTE_VAR = {'Lute': 'lute', 'Fiddle': 'fiddle', 'Frame Drum': 'drum', 'Harp': 'harp'}
def kind_of(n):
    m = re.match(r'^ho_([a-z]+)_(shield|tome|quiver|lute|dagger|hatchet)_([a-z]+)_', n)
    if m: return m.group(2), m.group(3), m.group(1)
    m = re.match(r'^ho_([a-z]+)_(tome|shield)_(com|unc|rar|epi|leg|anc)(_\d)?$', n)
    if m: return m.group(2), 'plain', m.group(1)
    m = re.match(r'^ho_([a-z]+)_(u|n)_([a-z0-9_]+?)(_(leg|anc))?$', n)
    if m:
        P = D.get(m.group(2) + '_' + m.group(3)) or ({'kind': m.group(3).split('_')[1]} if m.group(3).startswith('arms_') else None)
        if P: return P['kind'], m.group(2) + '_' + m.group(3), m.group(1)
    return None, None, None
done = {'shield': 0, 'tome': 0, 'lute': 0}
for n in sorted(META):
    if not n.startswith('ho_') or n.endswith('_bk'): continue
    kind, var, cls = kind_of(n)
    if n + '_bk' in META and kind != 'shield': continue      # (every shield's back drawn again by this method, the old base ones moved to the second page)
    s = src(n)
    if not s or not kind: continue
    im, ax, ay = s
    if kind == 'shield': NEW[n + '_bk'] = (shield_back(im, ax, ay, cls), ax, ay); done['shield'] += 1
    elif kind == 'tome' and var != 'scroll': NEW[n + '_bk'] = (book_back(im), ax, ay); done['tome'] += 1
    elif kind == 'lute' and var.startswith(('u_', 'n_')):
        P = D[var]; bv = LUTE_VAR.get(P.get('base') or '', 'lute')
        if bv == 'harp': continue
        rar = 'leg' if n.endswith('_leg') else 'anc' if n.endswith('_anc') else 'epi'
        sb = src('ho_%s_lute_%s_%s_1_bk' % (cls, bv, rar)) or src('ho_bard_lute_%s_%s_1_bk' % (bv, rar))
        if sb: NEW[n + '_bk'] = (recol(sb[0], P['cols']), sb[1], sb[2]); done['lute'] += 1
print('backs', done, len(NEW))
# ------------------------------------------------------------------ what keeps its front, and why
WHY = {'^(hgl_|st_[a-z]+_hgl_)': 'gloves: a hand of two or three pixels reads the same either side',
       '^hp_': 'a path\'s crest stands up off the head and reads the same either side',
       '^ho_[a-z]+_(dagger|hatchet)_': 'a blade or an axe held at the side: its edge and haft read the same either side',
       '^ho_[a-z]+_lute_harp_': 'a harp held upright at the side: its frame and strings read the same either side',
       '^ho_[a-z]+_tome_scroll_': 'a rolled scroll reads the same either side'}
same_u = sorted(k[2:] for k, P in D.items() if k.startswith('u_') and (P['kind'] in ('dagger', 'hatchet') or (P['kind'] == 'lute' and LUTE_VAR.get(P.get('base') or '') == 'harp')))
same_n = sorted(k[2:] for k, P in D.items() if k.startswith('n_') and (P['kind'] in ('dagger', 'hatchet') or (P['kind'] == 'lute' and LUTE_VAR.get(P.get('base') or '') == 'harp')))
WHY['^ho_[a-z]+_u_(%s)_' % '|'.join(same_u)] = 'a unique blade, axe or harp held at the side reads the same either side'
WHY['^ho_[a-z]+_n_(%s|arms_dagger|arms_hatchet)$' % '|'.join(same_n)] = 'a named blade, axe or harp held at the side reads the same either side'
SAME = '|'.join('(?:%s)' % k for k in WHY)
if '--sheet' in sys.argv:
    od = sys.argv[sys.argv.index('--sheet') + 1]; os.makedirs(od, exist_ok=True); Z = 4
    from PIL import ImageDraw
    pick = []
    for pat in (r'^ho_knight_shield_heater_leg_2$', r'^ho_paladin_shield_kite_anc_3$', r'^ho_knight_shield_round_epi_2$', r'^ho_knight_shield_tower_rar_1$', r'^ho_knight_shield_buckler_leg_2$', r'^ho_knight_shield_targe_leg_2$', r'^ho_cleric_shield_buckler_epi_3$', r'^ho_knight_u_hearthguard_leg$', r'^ho_knight_u_millersluck_leg$', r'^ho_knight_u_ossuaryward_anc$',
                r'^ho_knight_n_calvingshield$', r'^ho_knight_n_lanternshield$', r'^ho_paladin_n_jarlshield$', r'^ho_knight_n_shellboss$', r'^ho_knight_n_morrandtkite$', r'^ho_knight_n_arms_shield$',
                r'^ho_mage_tome_tome_leg_2$', r'^ho_warlock_tome_grim_anc_3$', r'^ho_mage_u_blackleaf_leg$', r'^ho_cleric_n_reedtome$', r'^ho_mage_tome_leg$', r'^ho_bard_n_stavefiddle$', r'^ho_bard_n_tidedrum$', r'^ho_bard_n_courtlute$'):
        pick += [k for k in META if re.match(pat, k)][:1]
    def hero(cls, off, bk):
        im = Image.new('RGBA', (26, 40))
        for nn in ('hk_pale_m' + bk, 'hb_%s_leg%s' % (cls, bk)):
            s = src(nn)
            if s: im.alpha_composite(s[0], (13 - s[1], 34 - s[2]))
        o = NEW.get(off) or src(off)
        if o: im.alpha_composite(o[0], (13 - o[1], 34 - o[2]))
        return im
    tiles = []
    for nn in pick:
        cls = nn.split('_')[1]; tiles.append((nn, [hero(cls, nn, ''), hero(cls, nn + '_bk', '_bk'), src(nn)[0], (NEW.get(nn + '_bk') or src(nn + '_bk'))[0]]))
    W, H = 4*26*Z + 5*8 + 260, len(tiles)*(40*Z + 8) + 8; sh = Image.new('RGBA', (W, H), (74, 78, 70, 255)); d = ImageDraw.Draw(sh); y = 8
    for nn, ims in tiles:
        d.text((8, y + 70), nn.replace('ho_', ''), fill=(240, 236, 220, 255)); x = 260
        for i, im in enumerate(ims):
            k = Z if i < 2 else Z*2; sh.alpha_composite(im.resize((im.width*k, im.height*k), Image.NEAREST), (x, y + 40*Z - im.height*k)); x += (26*Z if i < 2 else 13*Z*2) + 8
        y += 40*Z + 8
    sh.save(os.path.join(od, 'offbacks23.png')); print('sheet', sh.size, len(tiles))
if '--lay' in sys.argv:
    from lay368 import pack
    place, size = pack(repo, {n: im for n, (im, ax, ay) in NEW.items()}, lambda n, w, h: (NEW[n][1], NEW[n][2]), page=2); print('laid', len(place), size)
    t = open(mp).read(); hm = re.search(r'export const HERO_ART = (\{.*?\});', t, re.S); H = json.loads(hm.group(1)); H['backs']['same'] = SAME; H['backs']['why'] = WHY
    t = t[:hm.start(1)] + json.dumps(H) + t[hm.end(1):]; open(mp, 'w').write(t); print('same and why written')
