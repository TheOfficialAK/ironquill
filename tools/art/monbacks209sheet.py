# Contact sheets for iq-m5-209: the monsters seen from behind and the knight's armour band 2.
# Usage: python3 tools/art/monbacks209sheet.py <repo root> <outdir> [scale=3]
#   knight-bands.png   the knight in every rarity at bands 1, 2 and 3, front above, back below, then the same at 1x
#   monsters-backs.png every biped look the monster builder makes (body, head, its role's weapon), front then back
#   monsters-great.png every great form and the M1 crypt's three, front then back
# A back is composed as view/rig.js composes it: each layer's `_bk` (the weapon behind the body); where none is drawn
# (an older atlas) the front is shown, as the game drew a monster walking away before.
import sys, json, re, os
from PIL import Image, ImageDraw
root, out = sys.argv[1], sys.argv[2]
S = int(sys.argv[3]) if len(sys.argv) > 3 else 3
os.makedirs(out, exist_ok=True)
_src = open(root + '/src/gfx/atlas-meta.js').read()
meta = json.loads(re.search(r'META = (\{.*?\});', _src, re.S).group(1))
_ha = re.search(r'HERO_ART = (\{.*?\});\n', _src, re.S); HERO_ART = json.loads(_ha.group(1)) if _ha else {}
NONE = re.compile(HERO_ART.get('backs', {}).get('none', '^$'))
A = Image.open(root + '/assets/atlas.png').convert('RGBA')
def spr(n):
    x, y, w, h, ax, ay = meta[n]; return A.crop((x, y, x + w, y + h)), ax, ay
def back(layers):
    weap = [n for n in layers if n.startswith(('hw_', 'mw_'))]; rest = []
    for n in layers:
        if n in weap: continue
        b = n + '_bk' if n + '_bk' in meta else (None if NONE.search(n) else n)
        if b: rest.append(b)
    return weap + rest
def cell(layers, CW, CH, bg):
    c = Image.new('RGBA', (CW, CH), bg)
    for n in layers:
        if n not in meta: continue
        im, ax, ay = spr(n); c.alpha_composite(im, (CW // 2 - ax, CH - 5 - ay))
    return c
def sheet(rows, name, CW, CH, scale, ones=False):
    ncol = max(len(r[1]) for r in rows)
    H = CH*len(rows)*scale + (CH*len(rows) + 4 if ones else 0)
    img = Image.new('RGBA', (CW*ncol*scale, H), (40, 38, 46, 255)); d = ImageDraw.Draw(img)
    for r, (lab, looks) in enumerate(rows):
        for c, layers in enumerate(looks):
            bg = (74, 68, 66, 255) if r % 2 == 0 else (66, 62, 70, 255)
            img.paste(cell(layers, CW, CH, bg).resize((CW*scale, CH*scale), Image.NEAREST), (c*CW*scale, r*CH*scale))
            if ones: img.paste(cell(layers, CW, CH, bg), (c*CW, CH*len(rows)*scale + 4 + r*CH))
        if lab: d.text((3, r*CH*scale + 2), lab, fill=(255, 255, 255, 255))
    img.save(os.path.join(out, name)); print('saved', name, img.size)
# the knight, bands 1 to 3 in every rarity
SET = [(r, b) for r in ('unc', 'rar', 'epi', 'leg', 'anc') for b in (1, 2, 3)]
def knight(r, b):
    hh = 'hh_knight_%s' % r; hh = hh + '_3' if b == 3 and hh + '_3' in meta else hh
    L = ['hk_tan_mj', 'hb_knight_%s' % r, 'hbt_knight_%s_%d' % (r, b), 'hgl_knight_%s_%d' % (r, b)]
    if b >= 2: L.append('ha_knight_%s_%d' % (r, b))
    L += ['hr_crop_dark_c', hh]
    return L
fr = [knight(r, b) for (r, b) in SET]
sheet([('knight: unc 1 2 3, rar 1 2 3, epi, leg, anc (front)', fr), ('back', [back(L) for L in fr])], 'knight-bands.png', 30, 44, S, True)
# the monster builder's bipeds, each head with a weapon of a role
src = open(root + '/src/sim/monsters.js').read()
looks = []
WPN = ['mw_maul', 'mw_daggers', 'mw_bow', 'mw_staff', 'mw_censer', 'mw_tome']
for i, m in enumerate(re.finditer(r"heads: \[([^\]]+)\], base: '([^']+)', hp: '([^']+)'(?:, el: '[a-z]+')?(?:, wpn: '([^']+)')?", src)):
    for j, h in enumerate(x.strip().strip("'") for x in m.group(1).split(',')):
        looks.append([m.group(2), m.group(3) + h, m.group(4) or WPN[(i + j) % len(WPN)]])
rows = []
for k in range(0, len(looks), 9):
    g = looks[k:k + 9]; rows.append(('', [x for L in g for x in (L, back(L))]))
sheet(rows, 'monsters-backs.png', 34, 44, S)
great = [n for n in meta if re.match(r'^mg_', n) and not n.endswith('_bk') and n != 'mg_crag_stormroc'] + ['gravecaller', 'sentinel', 'warden']
rows = []
for k in range(0, len(great), 7):
    g = great[k:k + 7]; rows.append(('', [x for n in g for x in ([n], back([n]))]))
sheet(rows, 'monsters-great.png', 64, 60, max(2, S - 1))
