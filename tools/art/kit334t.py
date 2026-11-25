# The kit's two new belt icons (iq-m5-334t): a coil of rope and an antidote. Run from sprites.py last (exec'd, as the
# other appended sets are, so nothing moves), or on its own (python3 tools/art/kit334t.py <repo>) to append the two
# 16 x 16 icons to the built atlas and its meta without rebuilding the rest.
KIT_OUT = '#3a2418'
KIT_ROWS = {
  'rope': (["................", "....oooooooo....", "...oRRrRRrRRo...", "..oRrddddddrRo..", "..oRdRRrRRrdRo..", "..oRdRddddRdRo..",
            "..oRdRdoodRdRo..", "..oRdRddddRdRo..", "..oRdRRrRRrdRo..", "..oRrddddddrRo..", "...oRRrRRrRRoRo.", "....ooooooooRRo.",
            "............oRo.", ".............o..", "................", "................"],
           {'o': KIT_OUT, 'R': '#c89a58', 'r': '#ecc890', 'd': '#7a5a2e'}),
  'antidote': (["................", "......oooo......", "......oCCo......", ".......oo.......", "......oWWo......", ".....oGGGGo.....",
                "....oGgGGGGo....", "...oGgGGLGGGo...", "...oGGGLLLGdo...", "...oGGGGLGddo...", "....oGGGGddo....", ".....oooooo.....",
                "................", "................", "................", "................"],
               {'o': KIT_OUT, 'C': '#9c6a3e', 'W': '#dfe6ee', 'G': '#5cb85a', 'g': '#c4f2a8', 'd': '#2e6e34', 'L': '#eaf6dc'}),
}
for _k, (_r, _p) in KIT_ROWS.items(): assert len(_r) == 16 and all(len(x) == 16 for x in _r), _k
if 'reg' in globals() and 'icon' in globals():
    for _k, (_r, _p) in KIT_ROWS.items(): reg('c_' + _k, icon(_r, _p), 8, 8)
if __name__ == '__main__' and 'reg' not in globals():
    import sys, json
    from PIL import Image
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    mp = root + '/src/gfx/atlas-meta.js'; t = open(mp).read()
    i0 = t.index('{'); i1 = t.index('};') + 1; meta = json.loads(t[i0:i1])
    at = Image.open(root + '/assets/atlas.png').convert('RGBA')
    new = [k for k in KIT_ROWS if 'c_' + k not in meta]
    if new:
        y = at.height + 1; out = Image.new('RGBA', (at.width, y + 16), (0, 0, 0, 0)); out.paste(at, (0, 0))
        def hx(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
        for n, k in enumerate(new):
            rows, pal = KIT_ROWS[k]; x0 = n*17
            for yy, row in enumerate(rows):
                for xx, ch in enumerate(row):
                    if ch != '.': out.putpixel((x0 + xx, y + yy), hx(pal[ch]))
            meta['c_' + k] = [x0, y, 16, 16, 8, 8]
        out.save(root + '/assets/atlas.png')
        open(mp, 'w').write(t[:i0] + json.dumps(meta) + t[i1:])
    print('appended', new)
