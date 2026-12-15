# The statue redrawn (15 Dec; the owner, of a dungeon statue in the Pale Watch: "it looks like a npc sitting on a bench lol").
# The old 'statue' sprite was a pale, near-white block of a body on a wide flat slab: at play size it read as a person sat on
# a bench. Drawn again, on its own canvas and anchor (14x30, anchor 7,29) so nothing moves in the atlas:
#   - a standing knight's effigy, both hands on the pommel of a sword planted point-down before it, so the silhouette is a
#     tall upright figure (head, broad shoulders, a robe falling to the feet), never a seated one;
#   - a stepped plinth under the feet (a base course, a die, a moulded cap), clearly taller than a bench, its corners chipped
#     and its faces cracked, so no edge is a straight cut;
#   - weathered stone, not white: a warm grey ramp lit from the upper left (four bands, hue-shifted, never black), damp
#     streaks running down from the cap, lichen at the foot and on the shoulders; one stone, so it reads as carved, not worn.
# The World Builder's language (.claude/skills/pixel-world-design): ramps not colours, one sun, texture nudging the ramp by
# one step, a coloured selective outline from what it wraps.
#
# Run on its own to draw it into assets/atlas.png at its box (python3 tools/art/statue410.py <repo>), or exec'd last by
# sprites.py, where it replaces SPR['statue'] in place (same size, same key, so the packing is unchanged).
import sys
from PIL import Image

def _h(c): c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), 255)
# stone: lit, mid, shade, deep (warm lights, cool darks); lichen; the deep line of a crack
ST = [_h('#bdb5a3'), _h('#948d7f'), _h('#6c6862'), _h('#4a4850')]
PL = [_h('#a8a091'), _h('#827c71'), _h('#5f5c58'), _h('#403f47')]      # the plinth a step darker than the figure, so the two read apart
MOSS = [_h('#7d8650'), _h('#55603a')]
CRACK = _h('#35343b')
W_, H_ = 14, 30

def _statue():
    px = {}
    def p(x, y, c):
        if 0 <= x < W_ and 0 <= y < H_: px[(x, y)] = c
    def band(t, ramp, top=False):      # t 0 at the lit (left) edge, 1 at the shaded (right) edge
        i = 0 if t < .28 else 1 if t < .62 else 2 if t < .9 else 3
        if top and i > 0: i -= 1
        return ramp[i]
    def span(y, a, b, ramp, top=False):
        for x in range(a, b + 1): p(x, y, band((x - a)/max(1, b - a), ramp, top))
    # --- the plinth: base course, die, moulded cap ---
    for y in (27, 28): span(y, 1, 12, PL)
    for y in range(23, 27): span(y, 2, 11, PL)
    span(22, 1, 12, PL); span(21, 1, 12, PL, top=True)
    for x in range(2, 12): p(x, 21, PL[0] if x < 9 else PL[1])      # the cap's top face catches the light
    for x in range(2, 12): p(x, 23, PL[3] if x > 3 else PL[2])      # the cap's shadow on the die
    span(27, 1, 12, PL, top=True)
    # chipped corners and a broken edge (no straight cut)
    for q in ((1, 21), (12, 21), (12, 22), (1, 28), (12, 28), (7, 28), (8, 28)): px.pop(q, None)
    p(2, 27, PL[0]); p(10, 22, PL[3])
    # cracks: one down the die from the cap, one across the base
    for x, y in ((9, 24), (9, 25), (10, 26)): p(x, y, CRACK)
    for x, y in ((3, 28), (4, 28)): p(x, y, CRACK)
    # damp streaks down the die under the cap's drip
    for x, y in ((4, 24), (4, 25), (6, 24)): p(x, y, PL[2])
    # lichen at the foot and in the cap's angle
    for x, y in ((2, 28), (10, 28), (11, 27), (11, 26), (2, 22)): p(x, y, MOSS[(x + y) % 2])
    # --- the figure, standing on the cap ---
    # helmed head and its crest, a slit of shadow for the visor
    p(6, 0, ST[0]); p(7, 0, ST[1])
    for y in range(1, 5): span(y, 5, 8, ST, top=(y == 1))
    p(6, 3, ST[3]); p(7, 3, ST[3]); p(5, 4, ST[1])
    p(6, 5, ST[2]); p(7, 5, ST[3])      # the neck
    # broad shoulders, the chest
    span(6, 3, 10, ST, top=True)
    for y in range(7, 12): span(y, 4, 9, ST)
    # the arms down the sides, bent in to the pommel at the chest
    for y in (7, 8, 9): p(3, y, ST[1]); p(10, y, ST[3])
    p(4, 10, ST[0]); p(9, 10, ST[2])
    # hands on the pommel, the cross under them
    p(5, 10, ST[0]); p(6, 10, ST[0]); p(7, 10, ST[1]); p(8, 10, ST[2])
    p(6, 9, ST[0]); p(7, 9, ST[1])
    for x in range(4, 10): p(x, 11, ST[1] if x < 7 else ST[2])
    # the belt, then the long robe to the feet, the sword's blade before it
    span(12, 4, 9, ST); p(4, 12, ST[1]); p(9, 12, ST[3])
    for y in range(13, 20): span(y, 4, 9, ST)
    span(19, 3, 10, ST); p(3, 19, ST[1])
    for y in (14, 17): p(5, y, ST[1]); p(8, y, ST[3])      # the robe's folds, a step along the ramp
    for y in range(12, 19): p(6, y, ST[0]); p(7, y, ST[2])
    p(6, 19, ST[1]); p(7, 19, ST[2])
    # the feet either side of the blade's point
    p(4, 20, ST[1]); p(5, 20, ST[1]); p(6, 20, ST[2]); p(7, 20, ST[3]); p(8, 20, ST[2]); p(9, 20, ST[3])
    # weathering on the figure: a crack over the shoulder, lichen on the shoulders' tops
    for x, y in ((9, 7), (9, 8), (8, 9)): p(x, y, CRACK)
    p(3, 6, MOSS[0]); p(10, 6, MOSS[1])
    # --- a coloured selective outline: a deep shade of what it wraps, lighter above, darker below ---
    out = {}
    def deep(c, k): return (int(c[0]*k), int(c[1]*k), int(c[2]*k) + 6, 255)
    for y in range(H_):
        for x in range(W_):
            if (x, y) in px: continue
            for dx, dy, k in ((0, -1, .38), (-1, 0, .42), (1, 0, .42), (0, 1, .5)):
                c = px.get((x + dx, y + dy))
                if c: out[(x, y)] = deep(c, k); break
    px.update(out)
    im = Image.new('RGBA', (W_, H_), (0, 0, 0, 0))
    for (x, y), c in px.items(): im.putpixel((x, y), tuple(min(255, v) for v in c))
    return im

STATUE410 = _statue()
if 'SPR' in globals():
    if 'statue' in SPR and SPR['statue'][0].size == STATUE410.size: SPR['statue'] = (STATUE410, 7, 29)
elif __name__ == '__main__':
    import json, re
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    meta = open(root + '/src/gfx/atlas-meta.js').read()
    x, y, w, h, ax, ay = json.loads(re.search(r'"statue": (\[[^\]]*\])', meta).group(1))[:6]
    assert (w, h, ax, ay) == (W_, H_, 7, 29), 'the statue\'s box has changed'
    atlas = Image.open(root + '/assets/atlas.png').convert('RGBA')
    atlas.paste(Image.new('RGBA', (w, h), (0, 0, 0, 0)), (x, y)); atlas.paste(STATUE410, (x, y))
    atlas.save(root + '/assets/atlas.png'); print('drawn statue at', x, y)
