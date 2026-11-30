import json, os, sys
from PIL import Image, ImageDraw
S = os.path.dirname(os.path.abspath(__file__)); N = S + '/out1'; A = json.load(open(N + '/anchors.json'))
def put(c, n, dx=0, dy=0):
    p = N + '/' + n + '.png'
    if not os.path.exists(p): return
    i = Image.open(p).convert('RGBA'); ax, ay = A[n]; c.alpha_composite(i, (13 - ax + dx, 34 - ay + dy))
RARS = ['unc', 'rar', 'epi', 'leg', 'anc']
# caps: 4 callings x (5 rarities band1 + leg/anc band3) front and back, head-crops 26x16
caps = Image.new('RGBA', (26*14 + 60, 16*4 + 14), (74, 80, 70, 255)); d = ImageDraw.Draw(caps)
for j, cls in enumerate(['ranger', 'rogue', 'bard', 'berserker']):
    for i, (r, b3) in enumerate([(r, False) for r in RARS] + [('epi', True), ('anc', True)]):
        for k, bkk in enumerate(('', '_bk')):
            c = Image.new('RGBA', (26, 40)); put(c, 'hh_%s_goggled_%s%s%s' % (cls, r, '_3' if b3 else '', bkk))
            caps.alpha_composite(c.crop((0, 0, 26, 16)), (60 + (i*2 + k)*26, 14 + j*16))
    d.text((2, 16 + j*16), cls, fill=(240, 236, 220))
d.text((60, 2), 'goggled cap: unc rar epi leg anc, epi+anc band 3 (front, back each)', fill=(240, 236, 220))
# gloves and boots: 4 types x 5 rarities x 3 bands, lower body crops 26x20 (y 18..38), front then back boots
gb = Image.new('RGBA', (26*15 + 60, 20*8 + 14), (74, 80, 70, 255)); d2 = ImageDraw.Draw(gb)
for j, t in enumerate(['lamellar', 'parka', 'felt', 'feather']):
    for i, r in enumerate(RARS):
        for b in (1, 2, 3):
            for k, bkk in enumerate(('', '_bk')):
                c = Image.new('RGBA', (26, 40)); put(c, 'hbt_%s_%s_%d%s' % (t, r, b, bkk))
                if not bkk: put(c, 'hgl_%s_%s_%d' % (t, r, b))
                gb.alpha_composite(c.crop((0, 18, 26, 38)), (60 + (i*3 + b - 1)*26, 14 + (j*2 + k)*20))
    d2.text((2, 18 + j*40), t + '\n(back below)', fill=(240, 236, 220))
d2.text((60, 2), 'gloves and boots: unc rar epi leg anc, bands 1 2 3', fill=(240, 236, 220))
caps.resize((caps.width*4, caps.height*4), Image.NEAREST).save(sys.argv[1])
gb.resize((gb.width*4, gb.height*4), Image.NEAREST).save(sys.argv[2])
