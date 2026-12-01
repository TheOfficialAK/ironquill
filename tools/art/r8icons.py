# The R8 sets' icons and floor sprites redrawn by hand (the main session's review of 1 Dec: "icons with a clear
# silhouette in 3 or 4 bands; floor sprites legible at 1x"). On the game's own icon grid, 16 x 16 like every other
# icon (ic_*), so they sit in the same slots. Each piece is a pixel map: its own silhouette by what it is (a robe, a
# cuirass, a lamellar, a pelt, a coat, a mantle, a hauberk; a gauntlet, a mitt, a glove, claws, wraps; a sabaton, a
# boot, a shoe, a slipper; a ring, a necklace and the set's own trinkets), filled in the set's materials in four bands
# lit from the upper left, its outline the material's deep ink, its trim and glows its own. A helm's icon is its
# helm's front (tools/art/r8helms.py). The floor sprite is the icon laid on the ground: squashed by whole rows (never
# resampled, so no pixel smears), its outline kept, a soft contact shadow under it.
#   python3 tools/art/r8icons.py <repo> [--sheet <dir>]
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from PIL import Image
from r8wear import MAT, GLOW, deeper
from r8helms import HELMS

# 1-4: the main material's bands, o its ink; a-d: the trim's bands, x its ink; glows as GLOW (g moss, a amber, r rune,
# s star, l and v the lights, w white, c pale lens)
T = {
 'robe': ['................', '......oooo......', '.....o4aa2o.....', '....o44aa22o....', '...o443aa322o...', '..o4o43aa32o2o..',
          '..oo443aa322oo..', '....o43aa32o....', '....o43aa32o....', '...o443aa322o...', '...o443aa322o...', '..o4433aa3222o..',
          '..o4433aa3222o..', '..oddddddddddo..', '...oooooooooo...', '................'],
 'cuirass': ['................', '..ooo......ooo..', '.o44ooooooo22o..', '.o443444333222o.', '.oo4434a333222o.', '..o443a4a33222o.',
          '..o4434a333222o.', '..o44433333222o.', '...o443333222o..', '...o4433332220..'.replace('0', 'o'), '...oaaaaaaaaao..', '...o443333222o..',
          '....o4333322o...', '.....oooooooo...', '................', '................'],
 'lamellar': ['................', '...ooo....ooo...', '..oxxxooooxxxo..', '..o413131212o...', '..o413131212o...', '..o131312121o...',
          '..o413131212o...', '..o413131212o...', '..o131312121o...', '..o413131212o...', '..o413131212o...', '..oaaaaaaaaao...',
          '..o413131212o...', '...ooooooooo....', '................', '................'],
 'pelt': ['................', '...o.......o....', '..o4o.....o2o...', '..o44ooooo22o...', '.o4443333322o...', '.o44a433322ao...',
          'o444a43332a22o..', 'o44a443332a222o.', 'o4a4433332a222o.', '.oa443333322ao..', '..o443333322o...', '..o44333332o....',
          '..o4o3o3o2o2o...', '..oaoaoaoaoao...', '................', '................'],
 'coat': ['................', '....oo....oo....', '...o4aooooa2o...', '..o44a3333a22o..', '.o443a3333a222o.', '.o43o433332o22o.',
          '.oo.o433332o.oo.', '....o4s3332o....', '....o433s32o....', '....o4333s2o....', '....o4s3332o....', '....o433332o....',
          '....oaaaaaao....', '....o4o33o2o....', '....oo.oo.oo....', '................'],
 'mantle': ['................', '.....oooooo.....', '....o4a33a2o....', '...o44a33a22o...', '..o444a33a222o..', '..o44433332222o.',
          '.o444433332222o.', '.o4444333322222o', '.o4443333332222o', 'o44443333332222o', 'o44433333332222o', 'o4433333333222o.',
          '.o2o2o2o2o2o2o..', '................', '................', '................'],
 'hauberk': ['................', '...ooo....ooo...', '..o4aaooooaa2o..', '.o44a4343a3222o.', '.o4o434343a2o2o.', '.oo.343434322oo.',
          '....o434343o....', '....o343432o....', '....o434343o....', '....o343432o....', '....oaaaaaao....', '....o434343o....',
          '....o3o3o3o2o...', '....oo.oo.oo....', '................', '................'],
 'gauntlet': ['................', '................', '.....ooooo......', '....o44332o.....', '....o43322o.....', '....oaaaaao.....',
          '...o443332o.....', '...o4a3a32ooo...', '...o4433322o2o..', '...o443332222o..', '...o4o3o3o22o...', '...oo4o3o2oo....',
          '....oo.o.oo.....', '................', '................', '................'],
 'mitt': ['................', '................', '.....oooooo.....', '....oaaaaaao....', '....oaaaaaao....', '....o443332o....',
          '...o4443332ooo..', '...o4443332o2o..', '...o44433322o...', '...o4443332o....', '...o4443332o....', '....o443322o....',
          '.....ooooooo....', '................', '................', '................'],
 'glove': ['................', '................', '.....ooooo......', '....oa333ao.....', '....o43332o.....', '....o43332o.....',
          '...o443332oo....', '...o44333322o...', '...o4433322o....', '...o4o3o3o2o....', '...o4o3o3o2o....', '...o4o3o3o2o....',
          '....o.o.o.o.....', '................', '................', '................'],
 'claws': ['................', '................', '.....ooooo......', '....oa333ao.....', '....o43332o.....', '....o43332o.....',
          '...o443332oo....', '...o44333322o...', '...o4433322o....', '...o4o3o3o2o....', '...o4o3o3o2o....', '...owowowowo.....',
          '...w.w.w.w......', '................', '................', '................'],
 'wraps': ['................', '................', '.....ooooo......', '....o4aaa2o.....', '....oa333ao.....', '....o4aaa2o.....',
          '...oa43332ao....', '...o4aaaaa2o....', '...oa433322o....', '...o4aaaa22o....', '...o4o3o3o2o....', '...o4o3o3o2o....',
          '....o.o.o.o.....', '................', '................', '................'],
 'sabaton': ['................', '................', '....oooooo......', '....o44322o.....', '....oaaaaao.....', '....o44322o.....',
          '....o43322o.....', '....oaaaaao.....', '....o433222o....', '...o4433322ooo..', '...o44433222222o', '...o44333222222o',
          '...oddddddddddo.', '....oooooooooo..', '................', '................'],
 'boot': ['................', '................', '....oaaaaao.....', '....oaaaaao.....', '....o44322o.....', '....o43322o.....',
          '....o43322o.....', '....o43322o.....', '....o433222o....', '...o4433322ooo..', '...o44433322222o', '...o44333322222o',
          '...oddddddddddo.', '....oooooooooo..', '................', '................'],
 'shoe': ['................', '................', '................', '................', '................', '................',
          '................', '....ooooo.......', '...o4aaa2o......', '...o433322oooo..', '..o4433332222o..', '..o44333322222o.',
          '..oddddddddddo..', '...oooooooooo...', '................', '................'],
 'slipper': ['................', '................', '................', '................', '................', '................',
          '................', '................', '...ooooo........', '..o4a3a2oooo....', '..o433332222oo..', '..o4333322222ao.',
          '..ooddddddddoo..', '....oooooooo....', '................', '................'],
 'ring': ['................', '................', '................', '.......ooo......', '......oSSSo.....', '......oSsSo.....',
          '.....oooooooo...', '....o4433322o...', '...o44o...o22o..', '...o4o.....o2o..', '...o4o.....o2o..', '...o33o...o22o..',
          '....o333222o....', '.....oooooo.....', '................', '................'],
 'necklace': ['................', '..o..........o..', '..o3........2o..', '...o3......2o...', '...o3......2o...', '....o3....2o....',
          '.....o3..2o.....', '......oSSo......', '.....oSSssSo.....'[:16], '.....oSssSSo....', '......oSSo......', '.......oo.......',
          '................', '................', '................', '................'],
}
# the set's own trinkets
T.update({
 'amberstring': ['................', '..o..........o..', '..3a........a2..', '...3..........2.', '...a3......2a...', '....3a....a2....',
          '.....3aaaa2.....', '......aAAa......', '.....aAgAAa.....', '......aAAa......', '.......aa.......', '................',
          '................', '................', '................', '................'],
 'firepot': ['......o.........', '.....o.o........', '......o.........', '.....ooo........', '....o434o.......', '...oo4o3oo......',
          '..o44a3a32o.....', '..o4a4a3a2o.....', '..o443a332o.....', '..o4a4a3a2o.....', '..o443a332o.....', '...o433322o.....',
          '....oooooo......', '................', '................', '................'],
 'torc': ['................', '................', '.....oooooo.....', '...oo443322oo...', '..o44o....o22o..', '.o4ro......o2o..',
          '.o4o........ro..', '.o3o........o2o.', '.oSo........oSo.', '..o..........o..', '................', '................',
          '................', '................', '................', '................'],
 'runestone': ['................', '................', '....oooooo......', '...o4443332o....', '..o44r443322o...', '..o44r4r3322o...',
          '..o44rr43222o...', '..o443r33222o...', '..o443r33222o...', '..o44r3r3222o...', '..o4433332222o..', '...o433332222o..',
          '....ooooooooo...', '................', '................', '................'],
 'lampchain': ['..o..........o..', '..o3........2o..', '...o3......2o...', '....o3....2o....', '.....o3..2o.....', '......o32o......',
          '......o32o......', '.....ooooo......', '....o4o3o2o.....', '....o4oao2o.....', '....o4aaa2o.....', '....o4oao2o.....',
          '.....ooooo......', '................', '................', '................'],
 'tooth': ['..o..........o..', '...o3......2o...', '.....o3..2o.....', '.......oo.......', '......oaao......', '......oaaao.....',
          '......oaaao.....', '......oabao.....', '......oaaao.....', '.......oaao.....', '.......oaao.....', '........oao.....',
          '........oo......', '................', '................', '................'],
 'comb': ['................', '................', '.......oo.......', '......oSSo......', '..oooooooooooo..', '..o4444333222o..',
          '..o4444333222o..', '..oooooooooooo..', '..o4o4o3o3o2o...', '..o4o4o3o3o2o...', '..o4o4o3o3o2o...', '..o4o4o3o3o2o...',
          '..o.o.o.o.o.o...', '................', '................', '................'],
 'pearlchain': ['................', '.oSo........oSo.', '..o3o......o2o..', '...oSo....oSo...', '....o3o..o2o....', '.....oSooSo.....',
          '......o32o......', '.....oSSSSo.....', '.....oSssSo.....', '.....oSSSSo.....', '......oooo......', '................',
          '................', '................', '................', '................'],
 'seed': ['..o..........o..', '..o3........2o..', '...o3......2o...', '....o3....2o....', '......o32o......', '.....oaaaao.....',
          '....oabbbbao....', '....oabLbbao....', '....oabbbbao....', '.....oaaaao.....', '......oaao......', '.......LL.......',
          '......L..L......', '................', '................', '................'],
 'shard': ['........o.......', '.......olo......', '.......olo......', '......oslvo.....', '......olvlo.....', '.....olvlvo.....',
          '.....oslvlvo....', '....olvlvlvo....', '....olvlvlvo....', '.....olvlvo.....', '......olvo......', '.......oo.......',
          '................', '................', '................', '................'],
})
# each piece: (template, main material, trim material, extra letters); helms come from the helm maps
D = lambda **k: k
PIECES = {
 'mosslight': [('helm',), ('robe', 'barkcloth', 'moss', D(d=('barkcloth', 0))), ('amberstring', 'leather', 'amber', D(A=('amber', 3))), ('ring', 'root', 'moss', D(S=('moss', 3), s='g'))],
 'longwatch': [('helm',), ('lamellar', 'whale', 'bearfur', D(**{'1': ('whale', 1)})), ('mitt', 'bearfur', 'bearfur', {}), ('firepot', 'iron', 'amber', D(a='a'))],
 'runecarve': [('robe', 'seal', 'runeblue', D(d=('seal', 0), a=('seal', 0))), ('glove', 'leather', 'leather', D(a=('leather', 3))), ('torc', 'silver', 'silver', D(r='r', S=('silver', 3))), ('runestone', 'barnacle', 'barnacle', D(r='r'))],
 'unlitiron': [('helm',), ('cuirass', 'iron', 'iron', D(a=('amber', 2))), ('gauntlet', 'iron', 'iron', D(a=('iron', 1))), ('sabaton', 'iron', 'iron', D(a=('iron', 1), d=('iron', 0))), ('lampchain', 'iron', 'amber', D(a='a'))],
 'greymother': [('helm',), ('pelt', 'wolf', 'wolfpale', D(a=('wolfpale', 2))), ('claws', 'wolf', 'wolfpale', D(a=('wolf', 3), w=('wolfpale', 3))), ('boot', 'wolf', 'wolfpale', D(a=('wolfpale', 2), d=('wolf', 0))), ('tooth', 'leather', 'wolfpale', D(a=('wolfpale', 3), b=('wolfpale', 1)))],
 'starwatch': [('helm',), ('coat', 'navy', 'brass', D(a=('brass', 2), s=('starthread', 3))), ('glove', 'navy', 'brass', D(a=('brass', 3))), ('necklace', 'brass', 'brass', D(S=('brass', 3), s='c')), ('ring', 'brass', 'brass', D(S=('lens', 3), s='c'))],
 'finwife': [('helm',), ('mantle', 'sealgrey', 'pearl', D(a=('pearl', 3))), ('comb', 'whale', 'whale', D(S=('pearl', 3))), ('ring', 'silver', 'silver', D(S=('pearl', 3), s='w')), ('pearlchain', 'silver', 'pearl', D(S=('pearl', 3), s='w'))],
 'starwell': [('helm',), ('cuirass', 'starsteel', 'silver', D(a=('silver', 3))), ('gauntlet', 'starsteel', 'silver', D(a=('silver', 3))), ('sabaton', 'starsteel', 'silver', D(a=('silver', 3), d=('starblue', 0))), ('necklace', 'silver', 'starblue', D(S=('starblue', 2), s='s'))],
 'deepship': [('helm',), ('hauberk', 'seagreen', 'bronze', D(a=('bronze', 2))), ('wraps', 'leather', 'rope', D(a=('rope', 2))), ('boot', 'seagreen', 'bronze', D(a=('bronze', 2), d=('seagreen', 0))), ('ring', 'bronze', 'coral', D(S=('coral', 3), s='w'))],
 'heartwood': [('helm',), ('robe', 'bark', 'leaf', D(a=('leaf', 2), d=('bark', 0))), ('wraps', 'root', 'leaf', D(a=('leaf', 2))), ('shoe', 'bark', 'moss', D(a=('moss', 3), d=('moss', 1))), ('seed', 'leather', 'seed', D(a=('seed', 1), b=('seed', 3), L=('leaf', 3)))],
 'crownlight': [('helm',), ('robe', 'silver', 'lightsg', D(a=('lightsv', 2), d=('lightsg', 2))), ('wraps', 'silver', 'lightsg', D(a=('lightsg', 3))), ('slipper', 'silver', 'lightsv', D(a=('lightsv', 3), d=('silver', 0))), ('shard', 'silver', 'silver', {})],
}

def draw(rows, main, trim, extra):
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); px = im.load(); RM, RT = MAT[main], MAT[trim]
    for y, row in enumerate(rows):
        for x, ch in enumerate(row[:16]):
            if ch == '.': continue
            if ch in extra:
                e = extra[ch]; c = GLOW[e] if isinstance(e, str) else (deeper(MAT[e[0]][0]) if e[1] == 'o' else MAT[e[0]][e[1]])
            elif ch == 'o': c = deeper(RM[0])
            elif ch in '1234': c = RM[int(ch) - 1]
            elif ch == 'x': c = deeper(RT[0])
            elif ch in 'abcd': c = RT[3 - 'abcd'.index(ch)]
            elif ch in GLOW: c = GLOW[ch]
            else: raise ValueError('no colour for %r' % ch)
            px[x, y] = c + (255,)
    return im

def helm_icon(sid):
    from r8wear import paint
    cover, key, front, back = HELMS[sid]; im, ax, ay = paint(front, key, 0, 0)
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); out.alpha_composite(im, ((16 - im.width)//2, (16 - im.height)//2)); return out

def floor(icon):
    """the icon laid on the ground: its rows squashed by whole rows (about three in five kept, the outline's top and
    bottom rows always), never resampled, a contact shadow under it"""
    b = icon.getbbox(); ic = icon.crop(b); w, h = ic.size; keep = sorted({0, h - 1} | {int(i*h/max(1, round(h*.6))) for i in range(max(1, round(h*.6)))})
    out = Image.new('RGBA', (w + 2, len(keep) + 2), (0, 0, 0, 0)); sh = Image.new('RGBA', (w, 1), (16, 12, 22, 110))
    out.alpha_composite(sh, (2, len(keep) + 1)); src = ic.load()
    for j, y in enumerate(keep):
        for x in range(w):
            c = src[x, y]
            if c[3]: out.putpixel((x + 1, j), c)
    return out, out.width//2, out.height - 2

def build():
    NEW = {}
    for sid, L in PIECES.items():
        for p, spec in enumerate(L):
            ic = helm_icon(sid) if spec[0] == 'helm' else draw(T[spec[0]], spec[1], spec[2], spec[3])
            NEW['ic_st_%s_%d' % (sid, p)] = (ic, 8, 15); NEW['lf_st_%s_%d' % (sid, p)] = floor(ic)
    return NEW

if __name__ == '__main__':
    root = sys.argv[1]; NEW = build()
    if '--sheet' in sys.argv:
        od = sys.argv[sys.argv.index('--sheet') + 1]; rows = []
        for sid, L in PIECES.items(): rows.append([NEW['ic_st_%s_%d' % (sid, p)][0] for p in range(len(L))] + [NEW['lf_st_%s_%d' % (sid, p)][0] for p in range(len(L))])
        S = Image.new('RGBA', (10*24, len(rows)*20), (60, 56, 52, 255))
        for j, r in enumerate(rows):
            for i, im in enumerate(r): S.alpha_composite(im, (i*24 + 2, j*20 + 2))
        S.save(od + '/icons1x.png'); S.resize((S.width*5, S.height*5), Image.NEAREST).save(od + '/icons5x.png')
    else:
        import lay368
        ims = {n: v[0] for n, v in NEW.items()}; an = {n: (v[1], v[2]) for n, v in NEW.items()}
        place, size = lay368.pack(root, ims, lambda n, w, h: an[n], page=2, y0=4000); print('laid', len(place), size)
