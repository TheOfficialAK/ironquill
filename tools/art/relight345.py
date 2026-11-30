# Flat faces relit (iq-m5-345, the user, 30 Nov: "lets redraw so we dont get any of this type of block armour. very
# unpolished", then "do the same for all armour and equipments"): every held shield, quiver, hammer head and plate piece's
# icon whose face was one flat colour gets banded light from the upper left (a warm lit band on its left and top, the
# colour itself, a cool shaded band on its right and foot, never black), and the plate armour's icons and floor sprites a
# step deeper so they read as steel, not a pale block. Read from and appended to the committed atlas without moving any
# other sprite (as tools/art/armoury353.py): run once, after it, in any rebuild (a second run would light twice).
#   python3 tools/art/relight345.py <repo> [--sheet <png>]
import json, os, re, sys, collections
from PIL import Image
repo = os.path.abspath(sys.argv[1]); sheet = sys.argv[sys.argv.index('--sheet') + 1] if '--sheet' in sys.argv else None
mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read()
m = re.search(r'export const META = (\{.*?\});\n', text, re.S); META = json.loads(m.group(1))
A = Image.open(os.path.join(repo, 'assets', 'atlas.png')).convert('RGBA')
FLAT = re.compile(r'^(ho_[a-z]+_(shield|quiver)_|ho_[a-z]+_u_|lf_quiver|(ic|lf)_(mace_hammer|shield_|u_))')
PLATE = re.compile(r'^(ic|lf)_(chest|helm|gloves|boots)_plate')
def mix(c, t, k): return tuple(int(round(c[i] + (t[i] - c[i])*k)) for i in range(3))
WARM, COOL = (255, 244, 220), (28, 20, 40)
def relight(im, share=.25):
    """the commonest colour, where it covers a quarter of the piece, banded by each pixel's place in its row and column"""
    px = im.load(); W, H = im.size; pts = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] > 200]
    if len(pts) < 30: return False
    c, n = collections.Counter(px[x, y][:3] for (x, y) in pts).most_common(1)[0]
    if n/len(pts) < share: return False
    if (c[0]*.3 + c[1]*.59 + c[2]*.11) < 40: return False                                                  # a dark field stays dark (an ebon shield)
    near = lambda q: sum((q[i] - c[i])**2 for i in range(3)) < 34**2                                        # its face's dither taken in with it
    F = {(x, y) for (x, y) in pts if near(px[x, y][:3])}
    x0, x1 = min(x for x, y in F), max(x for x, y in F); y0, y1 = min(y for x, y in F), max(y for x, y in F)        # the face's whole bounds: clean diagonal bands
    for (x, y) in F:
        rx = (x - x0 + .5)/(x1 - x0 + 1); ry = (y - y0 + .5)/(y1 - y0 + 1)
        v = rx*.65 + ry*.35
        col = mix(c, WARM, .32) if v < .3 else c if v < .6 else mix(c, COOL, .26) if v < .84 else mix(c, COOL, .44)
        px[x, y] = col + (px[x, y][3],)
    return True
def deepen(im):
    """a pale plate a step towards the deep steel: the light planes come down, the dark keep their place"""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r*.3 + g*.59 + b*.11) > 120: px[x, y] = mix((r, g, b), (52, 58, 78), .3) + (a,)
NEW = {}
for n, v in META.items():
    if not (FLAT.match(n) or PLATE.match(n)): continue
    im = A.crop((v[0], v[1], v[0] + v[2], v[1] + v[3])).copy()
    if PLATE.match(n): deepen(im); relight(im, .2); NEW[n] = (im, v[4], v[5])
    elif relight(im): NEW[n] = (im, v[4], v[5])
if sheet:
    out = Image.new('RGBA', (min(40, len(NEW))*2*34, ((len(NEW) + 39)//40)*44), (64, 56, 50, 255))
    for i, (n, (im, ax, ay)) in enumerate(sorted(NEW.items())):
        v = META[n]; old = A.crop((v[0], v[1], v[0] + v[2], v[1] + v[3])); x, y = (i % 40)*68, (i//40)*44
        out.alpha_composite(old, (x + 1, y + 1)); out.alpha_composite(im, (x + 34, y + 1))
    out.resize((out.width*2, out.height*2), Image.NEAREST).save(sheet); print('sheet', sheet, len(NEW)); sys.exit()
x = 0; y = A.height + 1; rowh = 0; place = {}
for n, (im, ax, ay) in NEW.items():
    if x + im.width + 1 > A.width: x = 0; y += rowh + 1; rowh = 0
    place[n] = (x, y); x += im.width + 1; rowh = max(rowh, im.height)
out = Image.new('RGBA', (A.width, y + rowh + 1), (0, 0, 0, 0)); out.paste(A, (0, 0))
for n, (im, ax, ay) in NEW.items(): out.paste(im, place[n]); META[n] = [place[n][0], place[n][1], im.width, im.height, ax, ay]
out.save(os.path.join(repo, 'assets', 'atlas.png')); open(mp, 'w').write(text[:m.start(1)] + json.dumps(META) + text[m.end(1):])
print('relit', len(NEW), 'atlas', A.size, '->', out.size)
