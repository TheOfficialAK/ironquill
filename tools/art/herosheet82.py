# Contact sheets of the people (iq-m5-082): heroes by calling and rarity with their gear, the founders and a spread of
# recruits, townsfolk, the household and the scene NPCs, gear layers by rarity, weapons and icons; a built monster at
# the head of each people row for scale, on a floor's grey-brown.
# Usage: python3 tools/art/herosheet82.py <repo root> <outdir> [scale=3]
#   writes <outdir>/heroes.png, people.png, gear.png, weapons.png, icons.png
import sys, json, re, os
from PIL import Image, ImageDraw
root, out = sys.argv[1], sys.argv[2]
S = int(sys.argv[3]) if len(sys.argv) > 3 else 3
os.makedirs(out, exist_ok=True)
_src = open(root + '/src/gfx/atlas-meta.js').read()
meta = json.loads(re.search(r'META = (\{.*?\});', _src, re.S).group(1))
_ha = re.search(r'HERO_ART = (\{.*?\});\n', _src, re.S); HERO_ART = json.loads(_ha.group(1)) if _ha else {}
A = Image.open(root + '/assets/atlas.png').convert('RGBA')
A2 = Image.open(root + '/assets/atlas2.png').convert('RGBA') if os.path.exists(root + '/assets/atlas2.png') else A
def spr(n):
    x, y, w, h, ax, ay = meta[n][:6]; return (A2 if len(meta[n]) > 6 and meta[n][6] == 1 else A).crop((x, y, x + w, y + h)), ax, ay
CLS = ['knight', 'paladin', 'berserker', 'ranger', 'rogue', 'mage', 'warlock', 'cleric', 'bard']
RARS = ['unc', 'rar', 'epi', 'leg', 'anc']
DEF = {'knight': 'sword_long', 'ranger': 'bow_hunt', 'mage': 'staff_staff', 'cleric': 'staff_staff', 'paladin': 'mace_mace', 'berserker': 'axe_war', 'rogue': 'dagger_dirk', 'warlock': 'staff_staff', 'bard': 'sword_arming'}
OFF = {'knight': 'shield_heater', 'paladin': 'shield_kite', 'mage': 'tome_tome', 'cleric': 'tome_tome', 'ranger': 'quiver_quiver', 'warlock': 'tome_grim', 'bard': 'lute_lute', 'rogue': 'dagger_curved', 'berserker': 'hatchet_hand'}
HAND_AS = {'paladin': {'sword': 'knight', 'axe': 'knight', 'shield': 'knight'}, 'warlock': {'staff': 'mage', 'tome': 'mage'}}
def held(p, cls, kv, m, b):
    k = kv.split('_')[0]; c = HAND_AS.get(cls, {}).get(k, cls)
    n = f'{p}_{c}_{kv}_{m}_{b}'
    return n if n in meta else None
# each calling drawn on a face of its own (the founders' for theirs): skin, hair (cut under the headgear), beard
FACE = {'paladin': ('fair_mj', 'spiky_golden', None), 'ranger': ('fair_f', 'tied_brown', None), 'mage': ('fair_mo', 'long_white', 'long_white'), 'berserker': ('fair_f', 'braids_flaxen', None),
        'knight': ('tan_mj', 'crop_dark', 'short_dark'), 'rogue': ('olive_ml', 'crop_black', 'stubble_black'), 'warlock': ('pale_ml', 'long_black', None), 'cleric': ('brown_fr', 'bun_dark', None), 'bard': ('fair_y', 'wavy_auburn', None)}
COV = meta.get('__cover__', {})
def person(cls, helm):
    sk, hr, bd = FACE[cls]; cov = HERO_ART.get('cover', {}).get(helm, 'none') if helm else 'none'
    L = ['hk_' + sk]
    return L, ([] if cov == 'full' else ['hr_' + hr + ('' if cov in ('none', 'open') else '_c')]), ([] if not bd or cov in ('full', 'coif') else ['hd_' + bd])
def hero(cls, rar, band, look=None):
    m = 'epi' if rar in ('leg', 'anc') else rar
    hh = 'hh_%s_%s' % (cls, rar); hh = hh + '_3' if band == 3 and hh + '_3' in meta else hh
    sk, hr, bd = person(cls, hh)
    L = sk + ['hb_%s_%s' % (cls, rar)]
    if look: L += [n for n in look if n in meta]
    if band >= 2: L.append('ha_%s_%s_%d' % (cls, rar, band))
    L.append('hbt_%s_%s_%d' % (cls, rar, band)); L.append('hgl_%s_%s_%d' % (cls, rar, band)); L += bd + hr + [hh]
    o = held('ho', cls, OFF[cls], m, band)
    if o: L.append(o)
    w = held('hw', cls, DEF[cls], m, band)
    if w: L.append(w)
    return L
def cell(layers, CW=40, CH=50, bg=(74, 68, 66, 255)):
    c = Image.new('RGBA', (CW, CH), bg)
    for n in layers:
        if n not in meta: continue
        im, ax, ay = spr(n); c.alpha_composite(im, (CW // 2 - ax, CH - 7 - ay))
    return c
def sheet(rows, name, CW=40, CH=50, label=True):
    ncol = max(len(r[1]) for r in rows)
    img = Image.new('RGBA', (CW * ncol * S, CH * len(rows) * S), (40, 38, 46, 255)); d = ImageDraw.Draw(img)
    for r, (lab, looks) in enumerate(rows):
        for c, layers in enumerate(looks):
            img.paste(cell(layers, CW, CH).resize((CW * S, CH * S), Image.NEAREST), (c * CW * S, r * CH * S))
        if label: d.text((4, r * CH * S + 2), lab, fill=(255, 255, 255, 255))
    # a 1x strip of the first rows at the bottom-right is left to the phone shots; this is the review sheet
    img.save(os.path.join(out, name)); print('saved', name, img.size)
MON = ['mb_cultist_red', 'mh_cultist_hood', 'mw_tome']
# heroes: each calling by rarity (band 1 for unc/rar, 2 for epi, 3 for leg/anc) after a monster for scale
rows = []
for cls in CLS:
    rows.append((cls, [MON] + [hero(cls, r, {'unc': 1, 'rar': 1, 'epi': 2, 'leg': 3, 'anc': 3}[r]) for r in RARS] + [hero(cls, 'unc', 2), hero(cls, 'rar', 3)]))
# recruits: a spread of skins, faces, hair and beards in plain clothes
if HERO_ART:
    T, Fc, Hr, Cl, Bd = HERO_ART['tones'], HERO_ART['faces'], HERO_ART['hair'], HERO_ART['hairCol'], HERO_ART['beards']
    for row in range(3):
        looks = []
        for i in range(7):
            k = row*7 + i; f = Fc[(k*3) % len(Fc)]; L = ['hk_%s_%s' % (T[k % len(T)], f), 'hb_%s_unc' % CLS[k % len(CLS)]]
            if f.startswith('m') and k % 3: L.append('hd_%s_%s' % (Bd[k % len(Bd)], Cl[(k*5) % len(Cl)]))
            L.append('hr_%s_%s' % (Hr[(k*7) % len(Hr)], Cl[(k*5) % len(Cl)])); looks.append(L)
        rows.append(('recruits', [MON] + looks))
sheet(rows, 'heroes.png')
# people: townsfolk, the household, nurses, the old skeletons, a hero for scale
tf = [n for n in meta if re.match(r'^(tf_|hs_|np_|npc_)', n) and n != 'tf_cart']
rows = [('people', [MON] + [[n] for n in tf[i:i + 10]]) for i in range(0, len(tf), 10)]
sheet(rows, 'people.png')
# gear layers alone by rarity and band: helm, armour, gloves, boots on the body of each calling
rows = []
for cls in CLS:
    seq = []
    for r in RARS:
        for b in (1, 2, 3):
            hh = 'hh_%s_%s' % (cls, r); hh = hh + '_3' if b == 3 and hh + '_3' in meta else hh
            sk, hr, bd = person(cls, hh); L = sk + ['hb_%s_%s' % (cls, r)]
            if b >= 2: L.append('ha_%s_%s_%d' % (cls, r, b))
            L += ['hbt_%s_%s_%d' % (cls, r, b), 'hgl_%s_%s_%d' % (cls, r, b)] + bd + hr + [hh]
            seq.append(L)
    rows.append((cls, seq))
sheet(rows, 'gear.png', 30, 44)
# weapons: every hw_ and ho_ of the knight, ranger, mage, rogue, bard, berserker on their own
for pre, fn in (('hw_', 'weapons.png'), ('ho_', 'offhands.png')):
    ws = [n for n in meta if n.startswith(pre)]
    rows = [(pre, [[n] for n in ws[i:i + 24]]) for i in range(0, min(len(ws), 24 * 18), 24)]
    sheet(rows, fn, 30, 44, False)
ic = [n for n in meta if n.startswith('ic_')]
rows = [('ic', [[n] for n in ic[i:i + 26]]) for i in range(0, len(ic), 26)]
sheet(rows, 'icons.png', 20, 20, False)
lf = [n for n in meta if n.startswith('lf_')]
if lf:
    rows = [('lf', [[n] for n in lf[i:i + 20]]) for i in range(0, len(lf), 20)]
    sheet(rows, 'floorloot.png', 26, 20, False)
