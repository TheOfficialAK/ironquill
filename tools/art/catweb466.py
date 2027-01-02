# The cat and the cobwebs drawn again (the look over, rows 28 and 32: a cat read as a rat, a cobweb as noise), each at the
# size, place and foot it has in the atlas, so the gait and the walls that wear them are as before.
# Run from the repo: python3 tools/art/catweb466.py
import json, math, os, re
from PIL import Image
repo = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
meta = open(os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'), encoding='utf8').read()
at = os.path.join(repo, 'assets', 'atlas.png'); A = Image.open(at).convert('RGBA')
rect = lambda n: json.loads(re.search(r'"%s": (\[[^\]]*\])' % n, meta).group(1))
def put(n, im):
    x, y, w, h = rect(n)[:4]; assert im.size == (w, h), (n, im.size, (w, h)); A.paste((0, 0, 0, 0), (x, y, x + w, y + h)); A.paste(im, (x, y))

# a ginger tabby in profile: the tail carried up with its tip curled, the back long and low, pricked ears, a white bib,
# muzzle and socks, stripes across the back, slim legs well apart (o outline, l lit, g ginger, d stripe, s shade, w white,
# W white in shade, e eye, n nose, p ear's pink)
CAT = ["oo........o..o",
       "olo......opoop",
       ".olo.....olglo",
       ".ogo.....lgeg.",
       ".ogoooooogggwn",
       "..ogldldlggwo.",
       "..ogggdgggwwo.",
       "..osggggsgwo..",
       "..ogossso.ow..",
       "..og.os.ow.o..",
       "..ow.ow..w.w.."]
PAL = {'o': '#4a2414', 'l': '#f6b468', 'g': '#dc8a3c', 'd': '#a85a24', 's': '#b86a2c', 'w': '#fbf4e6', 'W': '#d8ccb8', 'e': '#2c4a1c', 'n': '#c8645a', 'p': '#e8a088'}
im = Image.new('RGBA', (14, 11))
for y, row in enumerate(CAT):
    assert len(row) == 14, row
    for x, ch in enumerate(row):
        if ch != '.': im.putpixel((x, y), tuple(bytes.fromhex(PAL[ch][1:])) + (255,))
put('a_cat', im)

# a cobweb in the top corner of a wall: spokes drawn taut from the corner, the spiral slung slack between them, the spider
# let down on her thread; drawn on the wall's own slope (side 1 the left wall, -1 the right)
def web(side, h):
    im = Image.new('RGBA', (16, h)); P = lambda u, w: (u, w + u*.5 if side > 0 else w + 8 - u*.5)
    def line(a, b, col):
        (x0, y0), (x1, y1) = P(*a), P(*b); n = max(1, int(max(abs(x1 - x0), abs(y1 - y0))*2)); last = None
        for k in range(n + 1):
            p = (round(x0 + (x1 - x0)*k/n), round(y0 + (y1 - y0)*k/n))
            if p != last and 0 <= p[0] < 16 and 0 <= p[1] < h and im.getpixel(p)[3] < col[3]: im.putpixel(p, col)
            last = p
    A5 = [0, 36, 62, 90] if side > 0 else [0, 24, 46, 68, 90]; n5 = len(A5); R = [15, 15, 14, 15.5, 15][:n5 - 1] + [15]; at5 = lambda i, r: (r*math.cos(math.radians(A5[i])), r*math.sin(math.radians(A5[i])))
    for i in range(n5): line((0, 0) if i in (0, n5 - 1) else at5(i, 4), at5(i, R[i]), (232, 232, 240, 235))
    for r in ((6.5, 12) if side > 0 else (5.5, 9.5, 13.2)):
        for i in range(n5 - 1):
            a, b = at5(i, r), at5(i + 1, r); m = ((a[0] + b[0])/2*.84, (a[1] + b[1])/2*.84); line(a, m, (206, 206, 220, 170)); line(m, b, (206, 206, 220, 170))
    sx, sy = P(10.5, 10.5); sx, sy = round(sx), round(sy)
    for y in range(sy, min(h - 2, sy + 4)): im.putpixel((sx, y), (214, 214, 226, 190))
    y = min(h - 2, sy + 4)
    for d in (-1, 1): im.putpixel((sx + d*1, y), (38, 30, 36, 255)); 
    im.putpixel((sx, y), (58, 46, 52, 255)); im.putpixel((sx, y + 1), (38, 30, 36, 255))
    return im
put('web_l', web(1, rect('web_l')[3])); put('web_r', web(-1, rect('web_r')[3]))
A.save(at)
