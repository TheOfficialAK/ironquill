# A contact sheet of every monster look from the atlas, for review at phone size (iq-m5-067d; iq-m5-080: every family,
# every head with its role's weapon, the beasts, crawlers and swarms, the masters' great forms, the M1 crypt's own, and a
# hero at the head of each row for scale, on a dungeon floor's grey-brown).
# Usage: python3 tools/art/monsheet.py <repo root> <out.png> [scale=3]
import sys, json, re
from PIL import Image, ImageDraw
root, out = sys.argv[1], sys.argv[2]
meta = json.loads(re.search(r'META = (\{.*?\});', open(root + '/src/gfx/atlas-meta.js').read(), re.S).group(1))
A = Image.open(root + '/assets/atlas.png').convert('RGBA')
def spr(n):
    x, y, w, h, ax, ay = meta[n]; return A.crop((x, y, x + w, y + h)), ax, ay
HERO = ['hb_knight_unc', 'hh_knight_unc']
ROWS = [
 ('undead', [['mb_undead_skel', 'mh_undead_skull', 'mw_maul'], ['mb_undead_skel', 'mh_undead_horned', 'mw_staff'], ['mb_undead_skel', 'mh_undead_helm', 'mw_bow'], ['mb_undead_ghoul', 'mh_undead_ghoul', 'mw_daggers'], ['mq_undead_hound'], ['mc_undead_crawler'], ['ms_undead_mites']]),
 ('cultist', [['mb_cultist_red', 'mh_cultist_hood', 'mw_tome'], ['mb_cultist_black', 'mh_cultist_mask', 'mw_daggers'], ['mb_cultist_red', 'mh_cultist_horns', 'mw_censer'], ['mb_cultist_black', 'mh_cultist_hoodk', 'mw_bow'], ['mb_undead_skel', 'mh_undead_skull', 'mw_maul', 'mx_crown']]),
 ('beast', [['mq_beast_wolf'], ['mq_beast_boar'], ['mq_beast_bear'], ['mc_beast_beetle'], ['mc_beast_centipede'], ['ms_beast_rats'], ['ms_beast_bats']]),
 ('construct', [['mb_construct_golem', 'mh_construct_stone', 'mw_maul'], ['mb_construct_golem', 'mh_construct_iron', 'mw_daggers'], ['mb_construct_golem', 'mh_construct_rune', 'mw_staff'], ['mc_construct_cog'], ['ms_construct_shards']]),
 ('fungal', [['mb_fungal_myco', 'mh_fungal_red', 'mw_maul'], ['mb_fungal_myco', 'mh_fungal_brown', 'mw_bow'], ['mb_fungal_myco', 'mh_fungal_glow', 'mw_censer'], ['mc_fungal_slug'], ['ms_fungal_spores']]),
 ('drowned', [['mb_drowned_body', 'mh_drowned_weed', 'mw_maul'], ['mb_drowned_body', 'mh_drowned_bloat', 'mw_daggers'], ['mb_drowned_body', 'mh_drowned_helm', 'mw_staff'], ['mc_drowned_crab'], ['ms_drowned_eels']]),
 ('fey', [['mb_fey_body', 'mh_fey_antler', 'mw_staff'], ['mb_fey_body', 'mh_fey_leaf', 'mw_bow'], ['mb_fey_body', 'mh_fey_mask', 'mw_daggers'], ['mq_fey_stag'], ['ms_fey_wisps']]),
 ('demon', [['mb_demon_body', 'mh_demon_horns', 'mw_maul'], ['mb_demon_body', 'mh_demon_ram', 'mw_tome'], ['mb_demon_body', 'mh_demon_flame', 'mw_staff'], ['mq_demon_hound'], ['ms_demon_imps']]),
 ('great', [['mg_undead_lich'], ['mg_undead_knight'], ['mg_undead_ghoulking'], ['mg_cultist_hierophant'], ['mg_cultist_headsman'], ['mg_cultist_pyre']]),
 ('great', [['mg_construct_colossus'], ['mg_fungal_bloom'], ['mg_drowned_captain'], ['mg_fey_lord'], ['mg_demon_lord'], ['gravecaller'], ['warden']]),
 ('m1', [['skel'], ['skel_archer'], ['skel_elite'], ['sentinel']]),
]
S = int(sys.argv[3]) if len(sys.argv) > 3 else 3
CW, CH = 46, 56
img = Image.new('RGBA', (CW * 8 * S, CH * len(ROWS) * S), (40, 38, 46, 255)); d = ImageDraw.Draw(img)
for r, (fam, looks) in enumerate(ROWS):
    for c, layers in enumerate([HERO] + looks):
        cell = Image.new('RGBA', (CW, CH), (74, 68, 66, 255) if c else (60, 56, 58, 255))
        for n in layers:
            if n not in meta: continue
            im, ax, ay = spr(n); cell.alpha_composite(im, (CW // 2 - ax, CH - 5 - ay))
        img.paste(cell.resize((CW * S, CH * S), Image.NEAREST), (c * CW * S, r * CH * S))
    d.text((4, r * CH * S + 2), fam, fill=(255, 255, 255, 255))
img.save(out)
print('saved', out)
