# The Armoury Plan's G19 (M6.11d): the north's eight bases, hand-built part by part (the user, 30 Nov: "no compromise
# on detail and depth"), drawn from the north's sheets where they match (docs/art/north/11_gear_icons.png: the ice axe's
# frost-blue blade, the bone spear for the harpoon, the crystal staff for the rune-staff; x_items_a: the hatchet's
# haft and wraps, the horn bow's curve). Each piece is described along its own axis, grip end to tip, laid on the same
# canvas, angle, length and grip as the layer the calling already holds of that kind and band (so the hand lands where it
# always did), filled part by part (blade, back, guard, grip, pommel, bands, barbs, runes, hide, rim), lit from the upper
# left in four hue-shifted tones per material, with a coloured outline from the part it wraps, never black. Rarity reads
# by the game's own palette per part (dull iron to bright steel, blue steel, violet trim, gold-white, antique gold).
#   python3 tools/art/northbases19.py <repo> --sheet <dir>      (draw and write a contact sheet; nothing laid in)
#   python3 tools/art/northbases19.py <repo> --lay               (lay into the atlas's free space, tools/art/lay368.py)
import os, sys, re, json, math
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
repo = os.path.abspath(sys.argv[1])
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); META = json.loads(re.match(r'export const META = (\{.*?\});\n', open(mp).read(), re.S).group(1))
ATLAS = np.array(Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA'))
def src(n):
    v = META.get(n)
    if not v: return None
    x, y, w, h, ax, ay = v[:6]; return ATLAS[y:y + h, x:x + w].copy(), ax, ay

def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def R(*cs): return [hx(c) for c in cs]       # a ramp, darkest first
# the game's rarity palette per part (sampled from the knight's axe, hw_knight_axe_beard_<rar>_3)
RAR = {
  'com': dict(metal=R('#3e3630', '#6a6056', '#a0988a', '#cfc8bc'), haft=R('#2f1d13', '#4e3a26', '#76593a', '#94744c'), trim=R('#3a3430', '#5e5248', '#867868', '#a89a86')),
  'unc': dict(metal=R('#4a4e58', '#7e8692', '#bcc4ce', '#f0f3f7'), haft=R('#341f13', '#604228', '#8c643e', '#ac8456'), trim=R('#3e424a', '#686e78', '#9ca4ae', '#d0d6de')),
  'rar': dict(metal=R('#4a5a74', '#8aa2c2', '#d4e6fa', '#ffffff'), haft=R('#291b19', '#383042', '#564c62', '#746a86'), trim=R('#1e3a7a', '#3a64c0', '#6a9ae8', '#b2d0ff')),
  'epi': dict(metal=R('#5a5a72', '#a2a4b8', '#eceef6', '#ffffff'), haft=R('#402b1d', '#8c7050', '#c4a87e', '#e0caa2'), trim=R('#3a1e6a', '#6a3ab0', '#a070e4', '#d4b8ff')),
  'leg': dict(metal=R('#7a5a2e', '#c0a060', '#f6dc98', '#fff8e0'), haft=R('#2c180e', '#432614', '#663e22', '#8a5a34'), trim=R('#7a300e', '#c8621e', '#f4a040', '#ffdc96')),
  'anc': dict(metal=R('#3e3018', '#6a5420', '#9f8048', '#deb276'), haft=R('#1c1418', '#2a1c20', '#3a2a32', '#544048'), trim=R('#6a4c0e', '#b88a2a', '#ecc65a', '#fff0b0'))}
NAT = {'bone': R('#5e5440', '#9a8e72', '#d2c8ac', '#f2eadc'), 'horn': R('#2e2016', '#5e4428', '#94723e', '#c8a46c'), 'antler': R('#3e2c1c', '#6e5232', '#a88458', '#d8bc8e'),
       'hide': R('#5e4630', '#9a7c54', '#d0b484', '#efdcb4'), 'wrap': R('#2a1a10', '#4a2e1a', '#6e4626', '#8e6034'), 'stone': R('#34363e', '#575b66', '#848a96', '#b0b6c0'),
       'sinew': R('#2a1c14', '#4a3222', '#6a4a30', '#8a6640'), 'rope': R('#4a3a24', '#7a6440', '#a88e60', '#cab48a'), 'frost': R('#2e5a86', '#5a96c8', '#a2d4f4', '#e6f8ff'),
       'rune': R('#1e4e8a', '#3a86d0', '#8ad0ff', '#e8f8ff'), 'crystal': R('#3a2e8a', '#6a5ad8', '#9ad2ff', '#f0faff'), 'iron': R('#1c1a22', '#33313c', '#55535f', '#7c7a88')}
def mat(part, rar):
    """a part's ramp: the metal, haft and trim by rarity; the north's own materials (bone, horn, hide) a touch warmer
    or gilded as the rarity climbs"""
    P = RAR[rar]
    if part in P: return P[part]
    base = NAT[part]
    if rar in ('leg', 'anc') and part in ('bone', 'horn', 'antler', 'hide'):
        g = P['trim']; return [tuple(int(a*.72 + b*.28) for a, b in zip(base[i], g[i])) for i in range(4)]
    if rar == 'epi' and part in ('rune',): return RAR['epi']['trim']
    if rar in ('leg', 'anc') and part == 'rune': return P['trim']
    return base

def axis(img):
    """the source's grip end and tip, by its longest extent; the grip end is the lower one"""
    a = img[..., 3] > 40; ys, xs = np.nonzero(a)
    pts = np.stack([xs, ys], 1).astype(float); c = pts.mean(0); u, s, vt = np.linalg.svd(pts - c); d = vt[0]
    t = (pts - c) @ d; p0, p1 = c + d*t.min(), c + d*t.max()
    return (p0, p1) if p0[1] >= p1[1] else (p1, p0)

# ------------------------------------------------------------------ each base, along its axis: u from the grip end (0) to
# the tip (L), v across it (+ the edge's side). shape(u, v, L, ctx) -> a part name or None.
def seax(u, v, L, c):
    t = u/L
    if t < .07: return 'trim' if abs(v) < 1.3 else None                    # the pommel cap
    if t < .32: return ('antler' if abs(v) < .9 else None)                   # the antler grip
    if t < .37: return 'trim' if abs(v) < 1.9 else None                      # the guard
    back = -1.0 if t < .72 else -1.0 + (t - .72)/.28*2.4                    # the back runs straight, then breaks down to the point
    edge = 1.4*(1 - max(0, (t - .86)/.14))
    if back <= v <= edge: return 'metal' if v > -.2 or t > .72 else 'metal'
    return None
def iceaxe(u, v, L, c):
    t = u/L
    if t < .05: return 'metal' if abs(v) < .45 else None                    # the foot spike
    if t < .08: return 'trim' if abs(v) < .9 else None                       # its ferrule
    if t < .9 and abs(v) < .75: return 'wrap' if .14 < t < .34 else 'haft'   # the haft, wrapped at the grip
    if .68 < t < .97 and 0 < v < .8 + 3.3*math.sin((t - .68)/.29*math.pi): return 'frost' if v > 2.2 or t > .93 else 'metal'   # the blade, its frosted edge
    if .82 < t < .9 and -.75 - 2.6*(1 - (t - .82)/.08*.5) < v <= 0: return 'metal' if v > -2.8 else 'frost'      # the pick at its back
    if .9 <= t <= 1 and abs(v) < .8: return 'trim'                            # the cap
    return None
def whalebone(u, v, L, c):
    t = u/L
    if t < .06: return 'bone' if abs(v) < 1.1 else None                      # the knuckle-bone pommel
    if t < .3: return ('wrap' if (u//1) % 2 == 0 else 'sinew') if abs(v) < .85 else None   # the sealskin wrap, bound in sinew
    if t < .34: return 'trim' if abs(v) < 1.2 else None                      # a band
    w = .95 + 1.35*math.sin(min(1, (t - .34)/.6)*math.pi/2) + .25*math.sin(u*1.9)      # the club swells and knuckles
    if t > .95: w *= max(0, 1 - (t - .95)/.05*.6)
    if abs(v) < w: return 'sinew' if abs(t - .62) < .025 or abs(t - .8) < .025 else 'bone'   # two carved grooves
    return None
def sledge(u, v, L, c):
    """a forged block: its top face lit, its front in the metal's middle tones, the far striking face in shade; chamfered
    corners; an iron band round each striking face with two rivets; the wedge showing in the top where the haft goes
    through (a part named 'x^k' keeps tone k, so a face reads as one plane)"""
    t = u/L; hd = .64; F = 3.7
    if t < .05: return 'trim' if abs(v) < 1 else None
    if t < hd: return ('wrap' if .1 < t < .3 else 'haft') if abs(v) < .75 else None
    if t > 1 or abs(v) > F: return None
    e = (t - hd)/(1 - hd)                                                    # 0 at the head's underside, 1 at its top
    if abs(v) > F - .9 and (e < .12 or e > .88): return None                 # the chamfered corners
    if e > .78: return 'haft^2' if abs(v) < .5 else 'metal^3' if v < F - 1.5 else 'metal^2'      # the top face catching the light, the wedge in it
    if abs(v) > F - 1.6:                                                     # the bands round the striking faces
        if abs(e - .3) < .1 or abs(e - .62) < .1:
            if abs(abs(v) - (F - .55)) < .5: return 'trim^3'                  # two rivets in each band
        return 'iron^2' if v < 0 else 'iron^1'                                # dark iron, lit on the near face, shaded on the far
    if e < .14: return 'metal^0'                                             # the underside in shadow
    if e > .66: return 'metal^2'                                              # the front's upper edge, chamfered into the light
    return 'metal^1' if v < .6 else 'metal^0'                               # the front: its body, then turning away into shade
def harpoon(u, v, L, c):
    t = u/L
    if t < .04: return 'haft' if abs(v) < .55 else None
    if t < .66:
        dd = math.hypot((u - .38*L)/1.1, v - 2.3)                               # a loop of line coiled and tied at the shaft, open in the middle
        if abs(dd - 1.55) < .42: return 'sinew^3' if v - 2.3 < -.4 else 'sinew^2' if u < .38*L else 'sinew^1'
        if .2 < t < .3 and 1.0 < v < 1.6 + (.3 - t)*6: return 'sinew^1'           # its tail hanging down to the lashing
        if abs(v) < 1.0 and (abs(t - .27) < .025 or abs(t - .5) < .025): return 'sinew^2'   # the lashings that tie it on
        return 'haft' if abs(v) < .65 else None
    if t < .8: return 'trim' if abs(v) < .95 and t > .72 else 'haft' if abs(v) < .65 else None      # the socket
    w = 1.6*(1 - (t - .8)/.2)
    if abs(v) < max(.45, w): return 'metal'
    if .8 < t < .9 and (1.0 < abs(v) < 1.0 + (.9 - t)/.1*3.0): return 'metal'      # the barbs, swept back hard towards the line
    if .88 < t < .95 and (.8 < abs(v) < .8 + (.95 - t)/.07*1.6): return 'metal'     # a second, smaller pair
    return None
def runestaff(u, v, L, c):
    t = u/L
    if t < .86:
        if abs(v) < .9: return 'rune' if (abs(v) < .5 and int(u) % 4 == 1 and t > .18) else 'haft'
        return None
    if t < .9: return 'trim' if abs(v) < 1.2 else None                       # a binding below the fork
    if abs(v) < 1.2 and .9 < t: return 'crystal'                             # the rune-crystal it cradles
    if abs(v) < 1.7 + (t - .9)*8: return 'haft'                              # the fork's two prongs about it
    return None
SHAPES = {'seax': seax, 'iceaxe': iceaxe, 'whalebone': whalebone, 'sledge': sledge, 'harpoon': harpoon, 'rune': runestaff}

def rasterize(img, ax, ay, shape, rar, pad=4):
    """the piece on the source's canvas (grown by pad each side, the anchor moved with it), along the source's axis"""
    H, W = img.shape[:2]; g0, g1 = axis(img); L = float(np.hypot(*(g1 - g0))) + .5
    d = (g1 - g0)/max(1e-6, np.hypot(*(g1 - g0))); n = np.array([-d[1], d[0]])
    if n[0] < 0: n = -n                                                       # the edge's side to the right of the figure
    W2, H2 = W + 2*pad, H + 2*pad; lab = np.full((H2, W2), None, object)
    for y in range(H2):
        for x in range(W2):
            p = np.array([x - pad + .5, y - pad + .5]) - g0; u = p @ d; v = p @ n
            if -.6 <= u <= L + .6: lab[y, x] = shape(max(0, min(L, u)), v, L, {'rar': rar})
    return lab, ax + pad, ay + pad

def paint(lab, rar):
    """four tones per part by the light from the upper left; seams where parts meet; a coloured outline"""
    H, W = lab.shape; out = np.zeros((H, W, 4), np.uint8)
    on = lambda x, y: 0 <= x < W and 0 <= y < H and lab[y, x] is not None
    for y in range(H):
        for x in range(W):
            p = lab[y, x]
            if p is None: continue
            if '^' in p:
                q, kk = p.split('^'); out[y, x] = (*mat(q, rar)[int(kk)], 255); continue
            Rm = mat(p, rar); same = lambda xx, yy: on(xx, yy) and lab[yy, xx] == p
            k = 2
            if not same(x - 1, y) or not same(x, y - 1): k = 3                # lit on its upper left
            if not same(x + 1, y) or not same(x, y + 1): k = 1 if k == 2 else 2   # shaded on its lower right
            if not on(x + 1, y) and not on(x, y + 1): k = 1
            out[y, x] = (*Rm[k], 255)
    # the outline: outside pixels beside the piece, a deep shade of the part beside them (lighter above it)
    for y in range(H):
        for x in range(W):
            if lab[y, x] is not None: continue
            nb = [(x + dx, y + dy) for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)) if on(x + dx, y + dy)]
            if not nb: continue
            q = lab[nb[0][1], nb[0][0]].split('^')[0]; c0 = mat(q, rar)[0]; k = .55 if nb[0] == (x, y + 1) else .4
            out[y, x] = (max(14, int(c0[0]*k)), max(12, int(c0[1]*k)), max(20, int(c0[2]*k + 10)), 255)
    return out

def crop(img, ax, ay):
    a = img[..., 3] > 0; ys, xs = np.nonzero(a)
    if not len(ys): return img, ax, ay
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max(); return img[y0:y1 + 1, x0:x1 + 1], ax - x0, ay - y0

# ------------------------------------------------------------------ the horn bow and the frame drum, drawn whole
def hornbow(img, ax, ay, rar, pad=2):
    """a short composite bow of horn: a deep reflex at its tips, bone ears, the grip bound in sinew, the string taut"""
    H, W = img.shape[:2]; a = img[..., 3] > 40; ys, xs = np.nonzero(a); y0, y1 = ys.min(), ys.max()
    L = y1 - y0; cut = max(1, L//8); t0, t1 = y0 + cut, y1 - cut; mid = (t0 + t1)/2; half = (t1 - t0)/2
    W2 = W + 2*pad; lab = np.full((H, W2), None, object); sx = xs.min() + pad
    for y in range(t0, t1 + 1):
        s = (y - mid)/half; bend = 2.4*(1 - s*s) + 2.6*max(0, abs(s) - .8)/.2      # the belly forward, then the tips flaring away again (the reflex)
        x = int(round(sx + 1 + bend))
        for k in (0, 1):
            if 0 <= x + k < W2: lab[y, x + k] = 'sinew' if k and abs(s) < .82 else ('bone' if abs(s) > .82 else 'horn')
        if abs(s) < .14:
            for k in (-1, 2):
                if 0 <= x + k < W2: lab[y, x + k] = 'wrap'
        if abs(s) < .8: lab[y, sx] = 'rope'                                   # the string, to the nocks where the ears turn
    return lab, ax + pad, ay
def drum(img, ax, ay, rar, back=False, pad=3):
    """a frame drum of hide on a bentwood rim held by its cross-thongs, a beater tucked behind; from behind, the thongs'
    cross and the grip where they meet"""
    H, W = img.shape[:2]; a = img[..., 3] > 40; ys, xs = np.nonzero(a)
    low = ys > (ys.min() + ys.max())/2; cx, cy = xs[low].mean() + pad, ys[low].mean() + pad - .5; r = max(3.6, (ys.max() - ys.min())*.38)
    H2, W2 = H + 2*pad, W + 2*pad; lab = np.full((H2, W2), None, object)
    for y in range(H2):
        for x in range(W2):
            dx, dy = x + .5 - cx, y + .5 - cy; dd = math.hypot(dx, dy)
            if dd <= r:
                if dd > r - 1.1: lab[y, x] = 'haft'                           # the rim
                elif back and (abs(dx - dy) < .7 or abs(dx + dy) < .7): lab[y, x] = 'sinew'     # the cross-thongs
                elif back and dd < 1.2: lab[y, x] = 'wrap'
                else: lab[y, x] = 'trim' if (not back and dd < 1.0 and rar in ('epi', 'leg', 'anc')) else 'hide'
    # the beater: a thin stick from the grip towards the old neck
    g0, g1 = axis(img); g = g1 if g1[1] < g0[1] else g0
    for k in range(6):
        x, y = int(round(g[0] + pad + (cx - g[0] - pad)*k/10)), int(round(g[1] + pad + (cy - g[1] - pad)*k/10))
        if 0 <= x < W2 and 0 <= y < H2 and lab[y, x] is None: lab[y, x] = 'bone' if k < 2 else 'haft'
    return lab, ax + pad, ay + pad

# ------------------------------------------------------------------ who holds what, and from which layer
CALLINGS = {'dagger': [('rogue', 'hw'), ('rogue', 'ho')], 'axe': [('knight', 'hw'), ('berserker', 'hw')], 'mace': [('paladin', 'hw'), ('cleric', 'hw')],
            'bow': [('ranger', 'hw')], 'hatchet': [('berserker', 'ho')], 'staff': [('mage', 'hw'), ('cleric', 'hw')], 'lute': [('bard', 'ho')]}
NB = {'Seax': ('dagger', 'seax', 'long'), 'Ice Axe': ('axe', 'iceaxe', 'beard'), 'Whalebone Club': ('mace', 'whalebone', 'mace'), 'Sledge Maul': ('mace', 'sledge', 'mace'),
      'Horn Bow': ('bow', 'horn', 'recurve'), 'Harpoon': ('hatchet', 'harpoon', 'throw'), 'Rune-Staff': ('staff', 'rune', 'staff'), 'Frame Drum': ('lute', 'drum', 'lute')}
RARS = ['com', 'unc', 'rar', 'epi', 'leg', 'anc']
def draw(v, img, ax, ay, rar, back=False):
    if v == 'horn': lab, ax, ay = hornbow(img, ax, ay, rar)
    elif v == 'drum': lab, ax, ay = drum(img, ax, ay, rar, back)
    else: lab, ax, ay = rasterize(img, ax, ay, SHAPES[v], rar)
    return crop(paint(lab, rar), ax, ay)
NEW = {}
for base, (kind, v, sv) in NB.items():
    for cls, p in CALLINGS[kind]:
        for rar in RARS:
            for b in (1, 2, 3):
                for bk in ('', '_bk'):
                    s = src('%s_%s_%s_%s_%s_%d%s' % (p, cls, kind, sv, rar, b, bk))
                    if s: NEW['%s_%s_%s_%s_%s_%d%s' % (p, cls, kind, v, rar, b, bk)] = draw(v, s[0], s[1], s[2], rar, back=bool(bk))
    # the icon (16 x 16, the piece lying corner to corner as every icon does) and the floor sprite: drawn from a long
    # source along the same diagonal, larger than in the hand
    for rar in RARS:
        s = src('ic_%s_%s_%s' % (kind, sv, rar))
        if not s: continue
        im, iax, iay = draw(v, s[0], s[1], s[2], rar)
        c16 = np.zeros((16, 16, 4), np.uint8); h, w = im.shape[:2]
        if h > 16 or w > 16: im = np.array(Image.fromarray(im).resize((min(16, w), min(16, h)), Image.NEAREST)); h, w = im.shape[:2]
        y0, x0 = (16 - h)//2, (16 - w)//2; c16[y0:y0 + h, x0:x0 + w] = im
        NEW['ic_%s_%s_%s' % (kind, v, rar)] = (c16, 8, 15)
        if rar in ('rar', 'epi', 'leg', 'anc'):
            fl = Image.fromarray(c16); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a); W2, H2 = 22, 14
            out = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); o = out.load(); sp = fl.load()
            for yy in range(H2):
                for xx in range(W2):
                    uu, vv = xx - W2/2 + .5, (yy - H2/2 + .5)/.58; sx, sy = ca*uu + sa*vv + 8, -sa*uu + ca*vv + 8
                    if 0 <= sx < 16 and 0 <= sy < 16 and sp[int(sx), int(sy)][3] > 0: o[xx, yy] = sp[int(sx), int(sy)]
            bb = out.getbbox(); out = out.crop(bb) if bb else out
            NEW['lf_%s_%s_%s' % (kind, v, rar)] = (np.array(out), out.width//2, out.height - 2)
print('drawn', len(NEW))
if '--sheet' in sys.argv:
    od = sys.argv[sys.argv.index('--sheet') + 1]; os.makedirs(od, exist_ok=True)
    rows = []
    for base, (kind, v, sv) in NB.items():
        for cls, p in CALLINGS[kind]:
            names = ['%s_%s_%s_%s_%s_%d' % (p, cls, kind, v, r, b) for b in (1, 2, 3) for r in RARS]
            names += ['%s_%s_%s_%s_%s_3_bk' % (p, cls, kind, v, r) for r in RARS]
            olds = ['%s_%s_%s_%s_%s_3' % (p, cls, kind, sv, r) for r in ('unc', 'epi')]
            rows.append(([n for n in names if n in NEW], olds))
        rows.append((['ic_%s_%s_%s' % (kind, v, r) for r in RARS if 'ic_%s_%s_%s' % (kind, v, r) in NEW] + ['lf_%s_%s_%s' % (kind, v, r) for r in RARS if 'lf_%s_%s_%s' % (kind, v, r) in NEW], []))
    Z = 4; pad = 6; bg = (62, 58, 70, 255)
    tiles = []
    for names, olds in rows:
        ims = [Image.fromarray(NEW[n][0]) for n in names] + [Image.fromarray(src(o)[0]) for o in olds if src(o)]
        tiles.append([i.resize((i.width*Z, i.height*Z), Image.NEAREST) for i in ims] + [Image.new('RGBA', (1, 1))] + [i for i in ims])
    Wt = max(sum(t.width + pad for t in r) for r in tiles); Ht = sum(max(t.height for t in r) + pad for r in tiles)
    sheet = Image.new('RGBA', (Wt, Ht), bg); y = 0
    for r in tiles:
        x = 0
        for t in r: sheet.alpha_composite(t, (x, y + max(q.height for q in r) - t.height)); x += t.width + pad
        y += max(t.height for t in r) + pad
    sheet.save(os.path.join(od, 'bases.png')); print('sheet', sheet.size)
if '--lay' in sys.argv:
    from lay368 import pack
    A = {n: (int(ax), int(ay)) for n, (im, ax, ay) in NEW.items()}
    place, size = pack(repo, {n: Image.fromarray(im) for n, (im, ax, ay) in NEW.items()}, lambda n, w, h: A[n]); print('laid', len(place), size)
