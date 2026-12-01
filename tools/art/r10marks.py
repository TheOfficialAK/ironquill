# R10 G26: the Unending's marks sets drawn (the Spire-Climber's Marks, the Root-Delver's Marks): each set's helm on the
# shared hero head for every calling, front and back (st_<set>_hh_<cls>_anc[_3][_bk]), each piece's icon and floor sprite
# (ic_st_<set>_<p>, lf_st_<set>_<p>), laid on the atlas's second page in R10's band (tools/art/r6lay.py, rows 5600 and up),
# and each helm's hair cover written into HERO_ART.cover. Icons are the piece's base icon in the set's two ramps with the
# set's sign, as tools/art/armoury353.py makes every newer set's.
#   python3 tools/art/r10marks.py <repo> <outdir>      then      python3 tools/art/r6lay.py <repo> <outdir> 5600
import json, os, re, sys, math, colorsys
from PIL import Image

repo, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); os.makedirs(out, exist_ok=True)
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read()
META = json.loads(re.match(r'export const META = (\{.*?\});\n', text, re.S).group(1))
PAGES = {0: Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA'), 1: Image.open(os.path.join(repo, 'assets', 'atlas2.png')).convert('RGBA')}
def src(n):
    v = META.get(n)
    if not v: return None
    return PAGES[1 if len(v) > 6 and v[6] == 1 else 0].crop((v[0], v[1], v[0] + v[2], v[1] + v[3]))
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def ramp(col):
    r, g, b = [c/255 for c in rgb(col)]; h, s, v = colorsys.rgb_to_hsv(r, g, b); o = []
    for k, (dv, dh, ds) in enumerate([(.42, .025, .12), (.66, .01, .05), (.88, -.005, 0), (1.12, -.02, -.12)]):
        o.append(tuple(int(c*255) for c in colorsys.hsv_to_rgb((h + dh) % 1, max(0, min(1, s + ds)), max(.12, min(1, v*dv + (.06 if k == 3 else 0))))))
    return o
def band(v): return 0 if v < .3 else 1 if v < .52 else 2 if v < .78 else 3
def recolour(im, B, T):
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255); warm = s > .35 and (h < .17 or h > .9) and v > .25
            px[x, y] = (T if warm else B)[band(v)] + (a,)
    return im
W0, H0, AX, AY = 26, 40, 13, 34
def canvas(): return Image.new('RGBA', (W0, H0), (0, 0, 0, 0))
def shade(im, R, cells):
    px = im.load(); S = set(cells)
    for (x, y) in S:
        if not (0 <= x < W0 and 0 <= y < H0): continue
        edge = any((x + dx, y + dy) not in S for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        px[x, y] = R[0 if edge else 3 if ((x - 1, y) not in S or (x, y - 1) not in S) else 1 if ((x + 1, y) not in S or (x, y + 1) not in S) else 2] + (255,)
def dots(im, cells, col):
    px = im.load()
    for (x, y) in cells:
        if 0 <= x < W0 and 0 <= y < H0: px[x, y] = col + (255,)
def rect(x0, y0, x1, y1): return [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
def oval(cx, cy, rx, ry): return [(x, y) for x in range(int(cx - rx) - 1, int(cx + rx) + 2) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) if ((x - cx)/rx)**2 + ((y - cy)/ry)**2 <= 1.05]

STAR, VIOL = (255, 246, 216), (196, 150, 255)
SILV, IRON, ROOT = ramp('#c8d4e8'), ramp('#4a4450'), ramp('#6a4a3a')
def helm(sid, back):
    """the shared head: x 9 to 18, y 4 to 11, the face to the right (front only)"""
    im = canvas(); f = not back
    if sid == 'spiremarks':      # a thin pale-silver circlet, two tines swept up and back like wings, a small star at the brow that glints
        shade(im, SILV, rect(9, 5, 18, 6))
        for (x, y) in ((10, 4), (10, 3), (9, 2), (11, 4), (11, 3)): dots(im, [(x, y)], SILV[2])
        for (x, y) in ((17, 4), (17, 3), (18, 2), (16, 4)) if back else ((12, 4), (12, 3), (11, 2)): dots(im, [(x, y)], SILV[3])
        if f: dots(im, [(16, 4), (15, 3), (17, 3), (16, 2), (16, 3)], STAR); dots(im, [(16, 1)], SILV[3])
        else: dots(im, [(x, 6) for x in range(10, 18, 2)], SILV[1])
    else:                        # a dark iron lamp-crown: a deep band riveted, a small caged lamp at the brow burning violet, root-ends trailing at the back
        shade(im, IRON, rect(9, 4, 18, 6)); dots(im, [(x, 5) for x in range(10, 18, 3)], IRON[3])
        if f: shade(im, IRON, rect(15, 1, 17, 3)); dots(im, [(16, 2)], VIOL); dots(im, [(16, 1)], (236, 214, 255)); dots(im, [(15, 0), (17, 0)], IRON[1])
        else:
            for x0 in (10, 13, 16): dots(im, [(x0, y) for y in range(7, 11)] + [(x0 + 1, 11)], ROOT[1]); dots(im, [(x0, 7)], ROOT[2])
    b = im.getbbox(); return im.crop(b), AX - b[0], AY - b[1]
COVER = {'spiremarks': 'open', 'rootmarks': 'open'}
SIGN = {'spiremarks': ['..1..', '11211', '.121.', '1.1.1', '.....'], 'rootmarks': ['.111.', '.121.', '12221', '.121.', '.111.']}      # a star; a lamp
def stamp(im, mask, T):
    im = im.copy(); px = im.load(); W, H = im.size; pts = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] > 40]
    best = max(pts, key=lambda p: p[0] - p[1]); cx, cy = best[0] - 2, best[1] + 2
    for j, row in enumerate(mask):
        for i, ch in enumerate(row):
            x, y = cx + i - 2, cy + j - 2
            if ch != '.' and 0 <= x < W and 0 <= y < H and px[x, y][3] >= 40: px[x, y] = (T[3] if ch == '2' else T[2]) + (255,)
    return im
def floor_of(icon):
    s = icon.load(); a = math.radians(-28); ca, sa = math.cos(a), math.sin(a); W2, H2 = 22, 14
    o = Image.new('RGBA', (W2, H2), (0, 0, 0, 0)); q = o.load()
    for y in range(H2):
        for x in range(W2):
            u, v = x - W2/2 + .5, (y - H2/2 + .5)/.58; sx, sy = ca*u + sa*v + 8, -sa*u + ca*v + 8
            if 0 <= sx < icon.width and 0 <= sy < icon.height and s[int(sx), int(sy)][3]: q[x, y] = s[int(sx), int(sy)]
    b = o.getbbox(); o = o.crop(b); return o, o.width//2, o.height - 2

S = json.loads(os.popen("cd '%s' && node --input-type=module -e \"const S = await import('./src/sim/setdata.js'); console.log(JSON.stringify({spiremarks: S.SETS.spiremarks, rootmarks: S.SETS.rootmarks}))\"" % repo).read())
CALLINGS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']
ACC = {'spiremarks': '#f2d88a', 'rootmarks': '#b48aff'}
anchors = {}
def put(n, im, ax, ay): im.save(os.path.join(out, n + '.png')); anchors[n] = [ax, ay]
for sid, T in S.items():
    B, A = ramp(T['col']), ramp(ACC[sid])
    for c in CALLINGS:
        for sfx in ('anc', 'anc_3'):
            n = 'st_%s_hh_%s_%s' % (sid, c, sfx); put(n, *helm(sid, False)); put(n + '_bk', *helm(sid, True))
    for p, (slot, nm, ikey) in enumerate(T['pieces']):
        s = next((src(k) for k in ('ic_%s_anc' % ikey, 'ic_%s_leg' % ikey, 'ic_%s_epi' % ikey) if src(k)), None)
        if s is None: raise SystemExit('no icon to draw from for ' + ikey)
        ic = stamp(recolour(s, B, A), SIGN[sid], A); v = META['ic_%s_leg' % ikey] if 'ic_%s_leg' % ikey in META else None
        put('ic_st_%s_%d' % (sid, p), ic, v[4] if v else 8, v[5] if v else 15); put('lf_st_%s_%d' % (sid, p), *floor_of(ic))
json.dump(anchors, open(os.path.join(out, 'anchors.json'), 'w'))
# the helms' hair cover
text = open(mp).read(); hm = re.search(r'export const HERO_ART = (\{.*?\});', text, re.S); HA = json.loads(hm.group(1))
for n in anchors:
    if '_hh_' in n: HA['cover'][n] = COVER[n.split('_')[1]]
open(mp, 'w').write(text[:hm.start(1)] + json.dumps(HA) + text[hm.end(1):])
print('drawn', len(anchors))
