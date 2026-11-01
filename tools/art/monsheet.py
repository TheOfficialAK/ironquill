# A contact sheet of every monster family's looks from the atlas, for review at phone size (iq-m5-067d).
# Usage: python3 tools/art/monsheet.py <repo root> <out.png> [scale=3]
import sys, json, re
from PIL import Image, ImageDraw
root, out = sys.argv[1], sys.argv[2]
meta = json.loads(re.search(r'META = (\{.*?\});', open(root + '/src/gfx/atlas-meta.js').read(), re.S).group(1))
A = Image.open(root + '/assets/atlas.png').convert('RGBA')
def spr(n):
    x, y, w, h, ax, ay = meta[n]; return A.crop((x, y, x + w, y + h)), ax, ay
ROWS = [
 ('undead', [['mb_undead_skel', 'mh_undead_skull'], ['mb_undead_skel', 'mh_undead_horned'], ['mb_undead_ghoul', 'mh_undead_ghoul'], ['mq_undead_hound'], ['mc_undead_crawler'], ['ms_undead_mites']]),
 ('cultist', [['mb_cultist_red', 'mh_cultist_hood'], ['mb_cultist_black', 'mh_cultist_mask'], ['mb_cultist_red', 'mh_cultist_horns']]),
 ('beast', [['mq_beast_wolf'], ['mq_beast_boar'], ['mq_beast_bear'], ['mc_beast_beetle'], ['mc_beast_centipede'], ['ms_beast_rats'], ['ms_beast_bats']]),
 ('construct', [['mb_construct_golem', 'mh_construct_stone'], ['mb_construct_golem', 'mh_construct_iron'], ['mb_construct_golem', 'mh_construct_rune'], ['mc_construct_cog'], ['ms_construct_shards']]),
 ('fungal', [['mb_fungal_myco', 'mh_fungal_red'], ['mb_fungal_myco', 'mh_fungal_brown'], ['mb_fungal_myco', 'mh_fungal_glow'], ['mc_fungal_slug'], ['ms_fungal_spores']]),
 ('drowned', [['mb_drowned_body', 'mh_drowned_weed'], ['mb_drowned_body', 'mh_drowned_bloat'], ['mb_drowned_body', 'mh_drowned_helm'], ['mc_drowned_crab'], ['ms_drowned_eels']]),
 ('fey', [['mb_fey_body', 'mh_fey_antler'], ['mb_fey_body', 'mh_fey_leaf'], ['mb_fey_body', 'mh_fey_mask'], ['mq_fey_stag'], ['ms_fey_wisps']]),
 ('demon', [['mb_demon_body', 'mh_demon_horns'], ['mb_demon_body', 'mh_demon_ram'], ['mb_demon_body', 'mh_demon_flame'], ['mq_demon_hound'], ['ms_demon_imps']]),
 ('great', [['mq_beast_bear'], ['mg_construct_colossus'], ['mg_fungal_bloom'], ['mg_drowned_captain'], ['mg_fey_lord'], ['mg_demon_lord']]),
]
S = int(sys.argv[3]) if len(sys.argv) > 3 else 3
CW, CH = 64, 56
img = Image.new('RGBA', (CW * 7 * S, CH * len(ROWS) * S), (40, 38, 46, 255)); d = ImageDraw.Draw(img)
for r, (fam, looks) in enumerate(ROWS):
    for c, layers in enumerate(looks):
        cell = Image.new('RGBA', (CW, CH), (58, 56, 64, 255))
        for n in layers:
            if n not in meta: continue
            im, ax, ay = spr(n); cell.alpha_composite(im, (CW // 2 - ax, CH - 6 - ay))
        img.paste(cell.resize((CW * S, CH * S), Image.NEAREST), (c * CW * S, r * CH * S))
    d.text((4, r * CH * S + 2), fam, fill=(255, 255, 255, 255))
img.save(out)
print('saved', out)
