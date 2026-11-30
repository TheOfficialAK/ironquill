import json, os, sys
from PIL import Image, ImageDraw
S = os.path.dirname(os.path.abspath(__file__)); N, R = S + '/out1', S + '/out1_ref'
A = json.load(open(N + '/anchors.json')); A.update(json.load(open(R + '/anchors.json')))
def im(n):
    for d in (N, R):
        p = d + '/' + n + '.png'
        if os.path.exists(p): return Image.open(p).convert('RGBA')
def fig(layers):
    c = Image.new('RGBA', (26, 40), (0, 0, 0, 0))
    for n in layers:
        i = im(n)
        if i is None: continue
        ax, ay = A[n]; c.alpha_composite(i, (13 - ax, 34 - ay))
    return c
RARS = ['unc', 'rar', 'epi', 'leg', 'anc']
ROWS = [('knight', 'lamellar', 'plate'), ('paladin', 'lamellar', 'brig'),
        ('ranger', 'parka', 'hide'), ('rogue', 'parka', 'leather'), ('bard', 'parka', 'padded'), ('berserker', 'parka', 'hide'),
        ('ranger', 'felt', 'gambeson'), ('rogue', 'felt', 'studded'), ('bard', 'felt', 'gambeson'), ('berserker', 'felt', 'leather'),
        ('mage', 'feather', 'mantled'), ('warlock', 'feather', 'mantled'), ('cleric', 'feather', 'mantled')]
HELM = {'lamellar': None, 'parka': 'goggled', 'felt': 'goggled', 'feather': None}
SK = {'knight': 'hk_fair_m', 'paladin': 'hk_tan_m', 'ranger': 'hk_brown_f', 'rogue': 'hk_olive_m', 'bard': 'hk_pale_m', 'berserker': 'hk_fair_f',
      'mage': 'hk_dark_m', 'warlock': 'hk_pale_mo', 'cleric': 'hk_tan_fo'}
HR = {'knight': 'hr_bald_brown', 'paladin': 'hr_bald_golden', 'mage': 'hr_bald_grey', 'warlock': 'hr_bald_black', 'cleric': 'hr_braids_flaxen'}
def person(cls, typ, r, back, ref=False):
    b = '_bk' if back else ''; t = typ; band = 3 if r in ('leg', 'anc') else 2 if r == 'epi' else 1
    L = [SK[cls] + b, 'hb_%s_%s_%s%s' % (cls, t, r, b)]
    if not ref: L += ['hbt_%s_%s_%d%s' % (t, r, band, b), 'hgl_%s_%s_%d' % (t, r, band)]
    if cls in HR: L.append(HR[cls] + '_c' + b if False else HR[cls] + b)
    h = HELM.get(typ)
    if h and not ref: L.append('hh_%s_%s_%s%s%s' % (cls, h, r, '_3' if band == 3 else '', b))
    return fig(L)
Z = int(sys.argv[2]) if len(sys.argv) > 2 else 4
cw, ch = 28, 40; W = (1 + 10)*cw + 70; Hh = len(ROWS)*ch + 16
sh = Image.new('RGBA', (W, Hh), (74, 80, 70, 255)); d = ImageDraw.Draw(sh)
for j, (cls, typ, ref) in enumerate(ROWS):
    y = 16 + j*ch
    sh.alpha_composite(person(cls, ref, 'rar', False, True), (70, y)); d.rectangle([70 + cw - 1, y, 70 + cw, y + ch - 2], fill=(50, 54, 48))
    for i, r in enumerate(RARS):
        sh.alpha_composite(person(cls, typ, r, False), (70 + (1 + i)*cw, y))
        sh.alpha_composite(person(cls, typ, r, True), (70 + (6 + i)*cw, y))
    d.text((2, y + 14), '%s\n%s' % (cls, typ), fill=(240, 236, 220))
d.text((70, 2), 'was', fill=(240, 236, 220)); d.text((70 + cw, 2), 'front: unc rar epi leg anc', fill=(240, 236, 220)); d.text((70 + 6*cw, 2), 'back', fill=(240, 236, 220))
big = sh.resize((W*Z, Hh*Z), Image.NEAREST)
big.save(sys.argv[1]); sh.save(sys.argv[1].replace('.png', '_1x.png'))
