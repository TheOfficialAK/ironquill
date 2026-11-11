# Contact sheets for true back views and the armour bands (iq-m5-193).
# Usage: python3 tools/art/backsheet191.py <repo root> <outdir> [scale=4]
#   armour-<calling>.png  the calling's armour by rarity and band (unc 1, unc 2, unc 3, rar 2, epi 2, epi 3, leg 3, anc 3),
#                         front above, back below, then the same two rows at 1x (as the game draws them)
#   armour-all.png        every calling's lineup front and back at 2x on one sheet
#   backs-people.png      every townsperson, the household and the nurses, front and back
#   backs-hair.png        every hairstyle (and under headgear) and skin, front and back
# The back is composed as view/rig.js composes it (backLayers): each layer's `_bk` where one is drawn, the front where
# HERO_ART.backs says it reads the same, nothing where it is hidden from behind (a beard); the path's cape over the
# back, under the hair and the helm; the weapon behind the body, the off-hand over it.
import sys, json, re, os
from PIL import Image, ImageDraw
root, out = sys.argv[1], sys.argv[2]
S = int(sys.argv[3]) if len(sys.argv) > 3 else 4
os.makedirs(out, exist_ok=True)
_src = open(root + '/src/gfx/atlas-meta.js').read()
meta = json.loads(re.search(r'META = (\{.*?\});', _src, re.S).group(1))
_ha = re.search(r'HERO_ART = (\{.*?\});\n', _src, re.S); HERO_ART = json.loads(_ha.group(1)) if _ha else {}
BACKS = HERO_ART.get('backs', {})
NONE = re.compile(BACKS.get('none', '^$')); SAME = re.compile(BACKS.get('same', '^$'))
A = Image.open(root + '/assets/atlas.png').convert('RGBA')
def spr(n):
    x, y, w, h, ax, ay = meta[n]; return A.crop((x, y, x + w, y + h)), ax, ay
CLS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']
SET = [('unc', 1), ('unc', 2), ('unc', 3), ('rar', 2), ('epi', 2), ('epi', 3), ('leg', 3), ('anc', 3)]
DEF = {'knight': 'sword_long', 'ranger': 'bow_hunt', 'mage': 'staff_staff', 'cleric': 'staff_staff', 'paladin': 'mace_mace', 'berserker': 'axe_war', 'rogue': 'dagger_dirk', 'warlock': 'staff_staff', 'bard': 'sword_arming'}
OFF = {'knight': 'shield_heater', 'paladin': 'shield_kite', 'mage': 'tome_tome', 'cleric': 'tome_tome', 'ranger': 'quiver_quiver', 'warlock': 'tome_grim', 'bard': 'lute_lute', 'rogue': 'dagger_curved', 'berserker': 'hatchet_hand'}
HAND_AS = {'paladin': {'sword': 'knight', 'axe': 'knight', 'shield': 'knight'}, 'warlock': {'staff': 'mage', 'tome': 'mage'}}
FACE = {'paladin': ('fair_mj', 'spiky_golden', None), 'ranger': ('fair_f', 'tied_brown', None), 'mage': ('fair_mo', 'long_white', 'long_white'), 'berserker': ('fair_f', 'braids_flaxen', None),
        'knight': ('tan_mj', 'crop_dark', 'short_dark'), 'rogue': ('olive_ml', 'crop_black', 'stubble_black'), 'warlock': ('pale_ml', 'long_black', None), 'cleric': ('brown_fr', 'bun_dark', None), 'bard': ('fair_y', 'wavy_auburn', None)}
def held(p, cls, kv, m, b):
    k = kv.split('_')[0]; c = HAND_AS.get(cls, {}).get(k, cls); n = f'{p}_{c}_{kv}_{m}_{b}'
    return n if n in meta else None
def hero(cls, rar, band, arms=True):
    """the layers in the order src/view/gearart.js gearLayers lays them"""
    m = 'epi' if rar in ('leg', 'anc') else rar
    hh = 'hh_%s_%s' % (cls, rar); hh = hh + '_3' if band == 3 and hh + '_3' in meta else hh
    cov = HERO_ART.get('cover', {}).get(hh, 'none'); sk, hr, bd = FACE[cls]
    L = ['hk_' + sk, 'hb_%s_%s' % (cls, rar), 'hbt_%s_%s_%d' % (cls, rar, band), 'hgl_%s_%s_%d' % (cls, rar, band)]
    if band >= 2: L.append('ha_%s_%s_%d' % (cls, rar, band))
    if bd and cov not in ('full', 'coif'): L.append('hd_' + bd)
    if cov != 'full': L.append('hr_' + hr + ('' if cov in ('none', 'open') else '_c'))
    L.append(hh)
    if arms:
        o = held('ho', cls, OFF[cls], m, band); w = held('hw', cls, DEF[cls], m, band)
        if o: L.append(o)
        if w: L.append(w)
    return L
def backOf(layers):
    """the back as the rig composes it (src/view/rig.js backLayers): weapons first (behind), the body's layers in their
    back order with each one's back, a cape over the back, the off-hand last"""
    body, cape, offs, weap = [], [], [], []
    for n in layers:
        if n.startswith('hw_'): weap.append(n); continue
        b = n + '_bk' if n + '_bk' in meta else (None if NONE.search(n) else n)
        if not b: continue
        if n.startswith('ho_'): offs.append(b)
        elif n.startswith('hc_'): cape.append(b)
        else: body.append(b)
    # the cape over the back, under the hair and the headgear
    i = next((k for k, n in enumerate(body) if re.match(r'^(hr_|hh_|hp_)', n)), len(body))
    return weap + body[:i] + cape + body[i:] + offs
def cell(layers, CW=40, CH=50, bg=(74, 68, 66, 255)):
    c = Image.new('RGBA', (CW, CH), bg)
    for n in layers:
        if n not in meta: continue
        im, ax, ay = spr(n); c.alpha_composite(im, (CW // 2 - ax, CH - 7 - ay))
    return c
def sheet(rows, name, CW=40, CH=50, scale=S, label=True, ones=False):
    ncol = max(len(r[1]) for r in rows)
    H = CH*len(rows)*scale + (CH*len(rows) + 4 if ones else 0)
    img = Image.new('RGBA', (max(CW*ncol*scale, 10), H), (40, 38, 46, 255)); d = ImageDraw.Draw(img)
    for r, (lab, looks) in enumerate(rows):
        for c, layers in enumerate(looks):
            img.paste(cell(layers, CW, CH).resize((CW*scale, CH*scale), Image.NEAREST), (c*CW*scale, r*CH*scale))
            if ones: img.paste(cell(layers, CW, CH), (c*CW, CH*len(rows)*scale + 4 + r*CH))
        if label: d.text((4, r*CH*scale + 2), lab, fill=(255, 255, 255, 255))
    img.save(os.path.join(out, name)); print('saved', name, img.size)
for cls in CLS:
    fr = [hero(cls, r, b) for (r, b) in SET]
    sheet([(cls + ' front', fr), (cls + ' back', [backOf(L) for L in fr])], 'armour-%s.png' % cls, 34, 46, S, True, True)
rows = []
for cls in CLS:
    fr = [hero(cls, r, b) for (r, b) in SET]; rows.append((cls, fr)); rows.append(('', [backOf(L) for L in fr]))
sheet(rows, 'armour-all.png', 34, 46, 2, False)
tf = [n for n in meta if re.match(r'^(tf_|hs_|np_)', n) and not n.endswith('_bk') and n != 'tf_cart']
rows = []
for i in range(0, len(tf), 12):
    grp = tf[i:i + 12]; rows.append(('people', [[n] for n in grp])); rows.append(('', [backOf([n]) for n in grp]))
sheet(rows, 'backs-people.png', 30, 44, 3, False)
if HERO_ART:
    rows = []
    for st in HERO_ART['hair']:
        f = [['hk_fair_m', 'hb_ranger_unc', 'hr_%s_%s' % (st, c)] for c in ('brown', 'golden', 'black', 'grey')] + [['hk_tan_f', 'hb_mage_unc', 'hr_%s_auburn_c' % st, 'hh_mage_unc']]
        rows.append((st, f + [backOf(L) for L in f]))
    sheet(rows, 'backs-hair.png', 30, 44, 3, True)
