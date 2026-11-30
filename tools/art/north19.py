# The Armoury Plan's G19 (M6.11d): the north's eight bases drawn in every hand that holds them, every rarity and band,
# front and back, with their icons and floor sprites, each the north's own outline (never a southern base renamed): the
# nearest existing base's layer reshaped (tools/art/armoury353.py's helpers and reshapings, read from that script, so
# both draw alike) and given its northern material, then packed into the atlas's free space (tools/art/lay368.py pack).
#   python3 tools/art/north19.py <repo>
import os, sys, re
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
src = open(os.path.join(here, 'armoury353.py')).read()
ARGS = list(sys.argv); G = {'__name__': 'armoury353'}; sys.argv = [sys.argv[0], sys.argv[1]]
exec(src[:src.index('# ------------------------------------------------------------------ the tables')], G)
exec(src[src.index('def reshape(im, op):'):src.index('NEW_BASES = {')], G)
from PIL import Image
from lay368 import pack
get, put, NEW, holders, HAND_AS, floor_of, reshape, recolour, ramp = (G[k] for k in ('get', 'put', 'NEW', 'holders', 'HAND_AS', 'floor_of', 'reshape', 'recolour', 'ramp'))
def light(c, t): return tuple(min(255, int(q + (255 - q)*t)) for q in c[:3]) + (c[3],)
def dark(c, t): return tuple(int(q*(1 - t)) for q in c[:3]) + (c[3],)
def pts_of(im):
    px = im.load(); return px, [(x, y) for y in range(im.height) for x in range(im.width) if px[x, y][3] > 40]
def north(im, op):
    """the north's own outlines, on top of armoury353's reshapings"""
    if op == 'seax':        # a broken-backed blade: the back stepped down a third from the tip
        im = reshape(im, 'broad'); px, pts = pts_of(im)
        if pts:
            y0 = min(p[1] for p in pts); y1 = max(p[1] for p in pts); s = max(1, y1 - y0)
            for (x, y) in pts:
                if y < y0 + s*.18 and (x - 1 < 0 or px[x - 1, y][3] < 40): px[x, y] = (0, 0, 0, 0)
        return im
    if op == 'iceaxe':      # a long-hafted axe with a pick at its back and a spike at its foot
        im = reshape(im, 'spike'); px, pts = pts_of(im)
        if pts:
            y1 = max(p[1] for p in pts); bx = [p[0] for p in pts if p[1] == y1][0]
            if y1 + 1 < im.height: px[bx, y1 + 1] = (200, 210, 220, 255)
        return im
    if op == 'maul':        # a sledge: the head squared off and made broad and heavy
        return reshape(reshape(im, 'flat'), 'broad')
    if op == 'harpoon':     # a barbed throwing spear: the haft only, a barbed iron head
        px, pts = pts_of(im)
        if not pts: return im
        xs = sorted(p[0] for p in pts); mid = xs[len(xs)//2]; y0 = min(p[1] for p in pts)
        out = Image.new('RGBA', im.size, (0, 0, 0, 0)); o = out.load()
        for (x, y) in pts:
            if abs(x - mid) <= 0: o[x, y] = (118, 92, 62, 255) if y > y0 + 3 else (190, 198, 208, 255)
        for dx, dy, c in ((-1, 2, (150, 160, 172, 255)), (1, 2, (110, 118, 130, 255)), (-1, 3, (120, 128, 140, 255)), (0, y0 - y0 - 1 + 0, (226, 232, 240, 255))):
            x, y = mid + dx, y0 + dy
            if 0 <= x < im.width and 0 <= y < im.height: o[x, y] = c
        return out
    if op == 'runes':       # cut runes along the shaft, pale blue in the wood
        px, pts = pts_of(im)
        for i, (x, y) in enumerate(sorted(pts, key=lambda p: p[1])):
            if i % 7 == 3 and px[x, y][3] > 200: px[x, y] = (150, 210, 255, 255)
        return im
    if op == 'drum':        # a frame drum: a round hide face in a wooden rim, the neck gone
        px, pts = pts_of(im)
        if not pts: return im
        cx = sum(p[0] for p in pts)/len(pts); ys = [p[1] for p in pts]; y1 = max(ys); cy = y1 - (y1 - min(ys))*.3; r = max(2.5, (y1 - min(ys))*.3)
        out = Image.new('RGBA', im.size, (0, 0, 0, 0)); o = out.load()
        for y in range(im.height):
            for x in range(im.width):
                d = ((x - cx)**2 + (y - cy)**2)**.5
                if d <= r: o[x, y] = (226, 206, 160, 255) if d < r - 1.2 and (x - cx) + (y - cy) < 0 else (196, 172, 124, 255) if d < r - 1.2 else (112, 76, 44, 255)
        return out
    return reshape(im, op)
# base: (kind, variant, source variant, the reshaping, the north's material ramp or None)
NB = {'Seax': ('dagger', 'seax', 'long', 'seax', None), 'Ice Axe': ('axe', 'iceaxe', 'beard', 'iceaxe', None),
      'Whalebone Club': ('mace', 'whalebone', 'mace', 'flat', '#e6dcc4'), 'Sledge Maul': ('mace', 'sledge', 'mace', 'maul', None),
      'Horn Bow': ('bow', 'horn', 'recurve', 'short', '#9a8460'), 'Harpoon': ('hatchet', 'harpoon', 'throw', 'harpoon', None),
      'Rune-Staff': ('staff', 'rune', 'staff', 'runes', None), 'Frame Drum': ('lute', 'drum', 'lute', 'drum', None)}
RARS = ['com', 'unc', 'rar', 'epi', 'leg', 'anc']
def dress(im, mat):
    return recolour(im, mat, '#c8a050') if mat else im
for base, (kind, v, sv, op, mat) in NB.items():
    for c, p in holders(kind):
        if HAND_AS.get(c, {}).get(kind, c) != c: continue
        for rar in RARS:
            for b in (1, 2, 3):
                for bk in ('', '_bk'):
                    s = get('%s_%s_%s_%s_%s_%d%s' % (p, c, kind, sv, rar, b, bk))
                    if s: put('%s_%s_%s_%s_%s_%d%s' % (p, c, kind, v, rar, b, bk), dress(north(s[0], op), mat if rar in ('com', 'unc', 'rar') else None), s[1], s[2])
    key = '%s_%s' % (kind, v); skey = '%s_%s' % (kind, sv)
    for rar in RARS:
        s = get('ic_%s_%s' % (skey, rar))
        if not s: continue
        im = s[0].rotate(-45, resample=Image.NEAREST, expand=True); im = dress(north(im, op), mat if rar in ('com', 'unc', 'rar') else None); im = im.rotate(45, resample=Image.NEAREST, expand=True)
        b = im.getbbox(); im = im.crop(b) if b else im
        if im.width > 16 or im.height > 16: im = im.resize((min(16, im.width), min(16, im.height)), Image.NEAREST)
        c16 = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); c16.paste(im, ((16 - im.width)//2, (16 - im.height)//2), im)
        put('ic_%s_%s' % (key, rar), c16, 8, 15)
        if rar in ('rar', 'epi', 'leg', 'anc'): put('lf_%s_%s' % (key, rar), *floor_of(c16))
if '--sheet' in ARGS:
    od = ARGS[ARGS.index('--sheet') + 1]; os.makedirs(od, exist_ok=True)
    for n, (im, ax, ay) in NEW.items(): im.save(os.path.join(od, n + '.png'))
print('drawn', len(NEW))
if '--dry' not in ARGS:
    A = {n: (ax, ay) for n, (im, ax, ay) in NEW.items()}
    place, size = pack(ARGS[1], {n: im for n, (im, ax, ay) in NEW.items()}, lambda n, w, h: A[n]); print('laid', len(place), size)
