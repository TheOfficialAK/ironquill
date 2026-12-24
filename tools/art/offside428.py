# Quivers behind the hero and shields turned side-on (the user, 24 Dec: a quiver "should appear behind the hero", a
# shield "held and hero is standing sideways it should appear correct"; "just the quick fix will do").
#   a back quiver's front picture: only what shows over the far shoulder, the fletched ends of the arrows and the quiver's
#     mouth (view/rig.js draws it behind the body and the strap across the chest); its back picture as it was
#   a hip quiver: a short one, whole, hung from the belt at the far hip, the plain tube and its hanger from behind
#   a shield's side picture, `<name>_sd`: the face squeezed towards its far edge as a bowed board seen nearly edge-on, a
#     lit rim before it and the board's thickness behind, from each shield's own pixels
# After armour405.py (tools/police/offbacks23.mjs holds a side for every shield).
#   python3 tools/art/offside428.py <repo>
import os, sys, re, json
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from lay368 import pack
repo = os.path.abspath(sys.argv[1]); mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js')
load = lambda: json.loads(re.match(r'export const META = (\{.*?\});\n', open(mp).read(), re.S).group(1))
META = load(); PAGES = [Image.open(os.path.join(repo, 'assets', f)).convert('RGBA') for f in ('atlas.png', 'atlas2.png')]
def src(n): v = META[n]; return PAGES[1 if len(v) > 6 and v[6] == 1 else 0].crop((v[0], v[1], v[0] + v[2], v[1] + v[3]))
lum = lambda c: c[0]*.3 + c[1]*.59 + c[2]*.11
mix = lambda a, b, k: tuple(int(a[i] + (b[i] - a[i])*k) for i in range(3))

OVER = ['.e.....e..', 'fF.e..fF..', 'fF.fF.fF..', '.s.fF.s...', '.s..s.s...', '..oRRRRRo.', '..ohmmglo.', '...ohmmlo.', '...ohmmlo.', '....ohmlo.']      # over the far shoulder
HIP = ['.f..f..', 'fF.fFf.', 'fF.fFfF', '.s..s.s', 'oRRRRRo', 'ohmmmlo', 'ohmgmlo', 'ohmmlo.', 'ohmmlo.', 'ohmglo.', 'ohmmlo.', '.ohmlo.', '..ooo..']
HIPB = HIP[:4] + ['oRmmmRo', 'ohRRRlo', 'ohmRmlo', 'ohmRlo.', 'ohRRRo.', 'ohmmlo.', 'ohmmlo.', '.ohmlo.', '..ooo..']      # its back: the plain tube and the hanger it swings from
def quiver(n, art):
    q = src(n); p = q.load(); w, h = q.size      # the tube's own tones, off its front picture's lower half (left to right: rim, light, middle, dark)
    body = [p[x, y][:3] for y in range(7, h - 2) for x in range(w) if p[x, y][3] > 200]
    gold = [c for c in body if c[0] > 200 and c[1] > 130]; body = sorted([c for c in body if c not in gold], key=lum); at = lambda k: body[min(len(body) - 1, int(k*len(body)))]
    fe = sorted([p[x, y][:3] for y in range(0, 4) for x in range(w) if p[x, y][3] > 200], key=lambda c: -(max(c) - min(c))); pale = max((p[x, y][:3] for y in range(0, 5) for x in range(w) if p[x, y][3] > 200), key=lum)
    f = max(fe[:4], key=lum); T = {'o': at(.04), 'l': at(.3), 'm': at(.6), 'h': at(.92), 'R': mix(at(.92), (255, 236, 196), .35), 'g': gold[0] if gold else at(.7), 'f': f, 'F': mix(f, (40, 20, 40), .4), 'e': pale, 's': (196, 164, 116)}
    out = Image.new('RGBA', (len(art[0]), len(art)), (0, 0, 0, 0))
    for y, r in enumerate(art):
        for x, c in enumerate(r):
            if c != '.': out.putpixel((x, y), T[c] + (255,))
    return out

def side(im):
    """the shield nearly edge-on: (picture, columns taken off its near side)"""
    W, H = im.size; px = im.load(); w = 5 if W >= 10 else 4; out = Image.new('RGBA', (w, H), (0, 0, 0, 0))
    rows = {y: [x for x in range(W) if px[x, y][3] > 100] for y in range(H)}; full = max(len(r) for r in rows.values()); ys = [y for y in rows if rows[y]]
    for y in ys:
        a, b = rows[y][0], rows[y][-1]; s = b - a + 1; n = max(2, round(w*s/full)) if s > 2 else s
        n = min(n, w); face = [px[min(b, a + 1 + int(k*(s - 2))), y][:3] for k in (.22, .5, .8)] if s > 3 else [px[a, y][:3]]*3
        rim, back = px[a, y][:3], px[b, y][:3]; x0 = (w - n + 1)//2      # (bowed: the narrow ends towards the arm)
        # left to right: the rim to the eye, the face turning away (light to shade), the board's far edge
        inner = {0: [], 1: [face[1]], 2: [face[0], face[2]], 3: [face[0], face[1], face[2]]}[max(0, n - 2)]
        for i, c in enumerate(([mix(rim, (255, 246, 226), .18)] + inner + [mix(back, (22, 16, 30), .35)])[:n]):
            if x0 + i < w: out.putpixel((x0 + i, y), c + (255,))
    return out

NEW, AT = {}, {}
if '--sides' not in sys.argv:
    for n in [n for n in META if re.match(r'ho_ranger_', n) and not n.endswith('_bk')]:
        if '_hip_' in n: NEW[n] = quiver(n, HIP); AT[n] = (9, 16); NEW[n + '_bk'], AT[n + '_bk'] = quiver(n, HIPB), AT[n]
        elif META[n][3] > 12: NEW[n] = quiver(n, OVER); AT[n] = (9, 27)      # (12 high at most: drawn already)
for n in [n for n in META if n.startswith('ho_knight_') and not re.search(r'_(bk|sd)$', n)]:
    s = side(src(n)); v = META[n]
    for c in ('knight', 'paladin', 'cleric'):
        k = n.replace('knight', c, 1)
        if k in META: NEW[k + '_sd'] = s; AT[k + '_sd'] = (v[4] - 2, v[5])
place, size = pack(repo, NEW, lambda n, w, h: AT[n], page=2)
print(len(NEW), 'pictures, page 2', size)
