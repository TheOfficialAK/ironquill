# The R8 sets' helms redrawn by hand (the main session's review of 1 Dec: "the Starwell is a blocky shape and the
# Finwife a white checker; each helm its own shape, lit, with a coloured outline"). Each helm is a pixel map over the
# hero's head (the 26 x 40 canvas, the head at x 9 to 17 and y 4 to 12, the face near-frontal): front and back, lit
# from the upper left in four bands of its own material, its outline its material's own deep ink, glows where a lamp,
# a lens or the lights shine. The same helm for every calling of the set's type and band (st_<set>_hh_<calling>_<rar>
# [_3][_bk]); laid over the layers northsets23.py and mythic25.py drew.
#   python3 tools/art/r8helms.py <repo> [--sheet <dir>]
import os, sys, re, json
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from PIL import Image
from r8wear import MAT, GLOW, deeper, paint

MAT.update({k: v for k, v in [(k, __import__('northsets21').ramp(c)) for k, c in dict(bone='#e8dcc0', bronze='#a8783a', coral='#d0705a', wood='#7a5a32',
    redfelt='#a83a2a', starsteel='#9ab0d8', gold='#d8b050').items()]})
GLOW.update({'w': (255, 250, 230), 'c': (200, 236, 255)})
# key: a letter's material and band; '1'..'4' a helm's main material's bands; the outline 'o'
def P(main, **more):
    d = {'o': (main, 'o'), '1': (main, 0), '2': (main, 1), '3': (main, 2), '4': (main, 3)}; d.update(more); return d

HELMS = {
  # a cowl of dun barkcloth framing the face, ragged at the shoulders, tufts of glowing moss sewn on
  'mosslight': ('full', P('barkcloth', m=('moss', 3)), [
     '...ooooo...',
     '..o34432o..',
     '.o344g332o.',
     '.o3g44322o.',
     'o34433322o.',
     'o33o...o2o.',
     'o3g.....o2o',
     'o33.....o2o',
     'o32o...o22o',
     'o3322o2222o',
     '.o32m2222o.',
     '..o2o2o2o..'], [
     '...ooooo...',
     '..o34432o..',
     '.o344g332o.',
     '.o34443322o',
     'o344433322o',
     'o3g4433222o',
     'o34433g222o',
     'o3443332m2o',
     'o3343332222o',
     '.o33332222o',
     '..o3222g2o.',
     '...o2o2o2o.']),
  # whalebone plates laced over a cap, a brim of bearskin round it, a nasal of bone down the brow
  'longwatch': ('cap', P('whale', f=('bearfur', 1), F=('bearfur', 2), n=('bone', 3)), [
     '...ooooo...',
     '..o4o4o3o..',
     '.o43o43o2o.',
     '.o43o43o2o.',
     'oFFFFFFFFfo',
     'ofFfFnFfFfo',
     '.....n.....'], [
     '...ooooo...',
     '..o4o4o3o..',
     '.o43o43o2o.',
     '.o43o43o2o.',
     'o43o43o32o.',
     'oFFFFFFFFfo',
     'ofFfFfFfFfo']),
  # a crown of black iron worked like a mattock's head, its points up, and at its brow a little caged lamp burning amber
  'unlitiron': ('cap', P('iron'), [
     '.o.o.o.o.o.',
     '.4o3o3o2o2.',
     'o4434333322o',
     'o4333o3o222o',
     'o333oao2222o',
     'o2222o22222o',
     '.o11111111o.'], [
     '.o.o.o.o.o.',
     '.4o3o3o2o2.',
     'o4433333222o',
     'o3333332222o',
     'o3333322222o',
     'o2222222222o',
     '.o11111111o.']),
  # a wolf's head worn as a hood: the ears up, the muzzle over the brow with its fangs, the grey pelt down the back
  'greymother': ('full', P('wolf', w=('wolfpale', 3), W=('wolfpale', 2), d=('wolf', 0)), [
     '.o.....o...',
     'o4o...o3o..',
     'o43ooo32o..',
     'o4444333oo.',
     'o443W3W32Wo',
     'oo3wdddw33o',
     'o3o.....o2o',
     'o3.......2o',
     'o33.....22o',
     'o332...222o',
     '.o3322222o.',
     '..o2o2o2o..'], [
     '.o.....o...',
     'o4o...o3o..',
     'o43ooo32o..',
     'o444443332o',
     'o44443332o.',
     'o443W33322o',
     'o443W33222o',
     'o44333322o.',
     'o3333W222o.',
     '.o3332222o.',
     '..o33222o..',
     '...o2o2o...']),
  # a navy hood, and pushed up over its brow a pair of brass-rimmed reading lenses, one catching the light
  'starwatch': ('full', P('navy', b=('brass', 2), B=('brass', 3)), [
     '...ooooo...',
     '..o34432o..',
     '.oBbB2BbBo.',
     '.ob c b c bo'.replace(' ', ''),
     'o3BbBoBbB2o',
     'o33o...o22o',
     'o3.......2o',
     'o3.......2o',
     'o33.....22o',
     'o3332o2222o',
     '.o3332222o.',
     '..o2o2o2o..'], [
     '...ooooo...',
     '..o34432o..',
     '.o3444322o.',
     '.obbbbbbbo.',
     'o344443322o',
     'o344433222o',
     'o34433322o.',
     'o3443332222o',
     'o3433322222o',
     '.o33322222o',
     '..o332222o.',
     '...o2o2o2o.']),
  # a net of grey cord over the hair, curving down to the temples, a pearl at four of its knots and a string of pearls
  # hanging at each side
  'finwife': ('open', P('netcord', p=('pearl', 3), q=('pearl', 2)), [
     '...o3o3o...',
     '..3...p..2.',
     '.3.3.3.2.2.',
     '.p.......q.',
     '3.........2',
     'p.........q',
     '3.........2',
     'q.........p'], [
     '...o3o3o...',
     '..3.3.3.2..',
     '.3.p.3.p.2.',
     '.3.3.3.2.2.',
     '3.3.p.2.2.2',
     '.3.3.2.2.2.',
     'p.3.2.2.2.q',
     '3.........2',
     'q.........p']),
  # the Starwell helm: a domed great helm of pale star-steel, rounded, its cheek-plates swept back, a slit of the well's
  # light across its eyes, a fin of a crest down its middle ending in a star at the brow
  'starwell': ('full', P('starsteel', S=('silver', 3), s=('silver', 2)), [
     '....oSo....',
     '..oo4s3oo..',
     '.o444s3332o',
     'o4443s33322o',
     'o4433S33222o',
     'o4ccccccc2o',
     'o443o3o322o',
     'o4433333222o',
     '.o43333222o',
     '.o4o3332o2o',
     '..o.o22o.o.'], [
     '....oSo....',
     '..oo4s3oo..',
     '.o444s3332o',
     'o4443s33322o',
     'o4433s33222o',
     'o443333322o',
     'o443s33222o',
     'o4433333222o',
     '.o43333222o',
     '.o4333322o.',
     '..oo222oo..']),
  # the Sea-King's helm: a bronze helm green with the sea, barnacles crusted on it, a fin of a crest, coral at the brow,
  # the face open under a rim
  'deepship': ('cap', P('bronze', b=('barnacle', 3), B=('barnacle', 2), c=('coral', 3), g=('seagreen', 2)), [
     '....o4o....',
     '...o443o...',
     '..o4b33go..',
     '.o44g3B32o.',
     'o443bc322o.',
     'o4o32c32o2o',
     'oo.......oo'], [
     '....o4o....',
     '...o443o...',
     '..o4b33go..',
     '.o44g3B32o.',
     'o443b3g322o',
     'o4433B3222o',
     'o4332g3222o',
     '.oo22222oo.']),
  # the Heartwood crown: living branches of pale wood rising round the head like a stag's, new leaves at their tips
  'heartwood': ('open', P('wood', L=('leaf', 3), l=('leaf', 2), S=('seed', 3)), [
     'L.l.....L.l',
     '4o.o...o.3o',
     '.4o.....o3.',
     '..44o3o33..',
     '..o43S32o..',
     '.o4.....3o.'], [
     'L.l.....L.l',
     '4o.o...o.3o',
     '.4o.....o3.',
     '..44o3o33..',
     '..o433332o.',
     '.o43333332o']),
  # the Crown of the Lights: a thin silver circlet, standing shards of ice on it, the lights moving in them green and violet
  'crownlight': ('open', P('silver', g=('lightsg', 3), v=('lightsv', 3)), [
     '..l.v.l.v..',
     '..g.V.g.V..'.replace('V', 'v'),
     '.olovolovo.',
     '.o4433322o.',
     '.o.......o.'], [
     '..l.v.l.v..',
     '..g.v.g.v..',
     '.olovolovo.',
     '.o4433322o.',
     '.o3332222o.'])}
OY = {'mosslight': 2, 'longwatch': 2, 'unlitiron': 1, 'greymother': 1, 'starwatch': 2, 'finwife': 2, 'starwell': 2, 'deepship': 1, 'heartwood': 0, 'crownlight': 1}

def build():
    NEW, COVER = {}, {}
    D = json.loads(re.match(r'export const META = (\{.*?\});\n', open(os.path.join(here, '..', '..', 'src/gfx/atlas-meta.js')).read(), re.S).group(1))
    for sid, (cover, key, front, back) in HELMS.items():
        f, b = paint(front, key, 8, OY[sid]), paint(back, key, 8, OY[sid])
        for n in D:
            m = re.match(r'^st_%s_hh_[a-z]+_(leg|anc)(_3)?(_bk)?$' % sid, n)
            if m: NEW[n] = b if m.group(3) else f
    return NEW

if __name__ == '__main__':
    root = sys.argv[1]; NEW = build()
    if '--sheet' in sys.argv:
        od = sys.argv[sys.argv.index('--sheet') + 1]; sys.path.insert(0, od); from fig import META, spr
        row = []
        for sid in HELMS:
            for bk in ('', '_bk'):
                n = [k for k in NEW if k.startswith('st_%s_hh_' % sid) and k.endswith(bk or 'c') and not k.endswith('_3' + bk)]
                n = [k for k in NEW if k.startswith('st_%s_hh_' % sid) and (k.endswith('_bk') == bool(bk))][0]
                im = Image.new('RGBA', (26, 22), (60, 56, 52, 255))
                for L in ('hk_pale_m' + bk, 'hr_brown_m' + bk):
                    if L in META: s, ax, ay = spr(L); im.alpha_composite(s, (13 - ax, 34 - ay))
                s, ax, ay = NEW[n]; im.alpha_composite(s, (13 - ax, 34 - ay)); row.append(im)
        S = Image.new('RGBA', (len(row)*28, 22), (40, 40, 40, 255))
        for i, im in enumerate(row): S.alpha_composite(im, (i*28, 0))
        S.resize((S.width*6, S.height*6), Image.NEAREST).save(od + '/helms6.png')
    else:
        import lay368
        ims = {n: v[0] for n, v in NEW.items()}; an = {n: (v[1], v[2]) for n, v in NEW.items()}
        place, size = lay368.pack(root, ims, lambda n, w, h: an[n], page=2, y0=4000); print('laid', len(place), size)
