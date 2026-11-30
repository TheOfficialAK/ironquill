# Contact sheet of the north's seven families (M6.8) from the committed atlas: each family's row (bipeds composed body,
# head and what is held, front and back; beasts, crawlers, swarms; the master), at 1x on snow and 3x on stone, with the
# user's reference sheet beside it. Usage: python3 tools/art/northsheet368.py <out.png>
import sys, json, re
from PIL import Image, ImageDraw
A = Image.open('assets/atlas.png').convert('RGBA'); M = json.loads(re.match(r'export const META = (\{.*?\});\n', open('src/gfx/atlas-meta.js').read(), re.S).group(1))
def spr(n): x, y, w, h, ax, ay = M[n]; return A.crop((x, y, x + w, y + h)), ax, ay
def comp(names):
    parts = [spr(n) for n in names if n in M]; L = max(p[1] for p in parts); T = max(p[2] for p in parts)
    W = max(L + p[0].width - p[1] for p in parts); H = max(T + p[0].height - p[2] for p in parts); c = Image.new('RGBA', (W, H))
    for im, ax, ay in parts: c.alpha_composite(im, (L - ax, T - ay))
    return c
ROWS = [('01b_shardborn.png', [['mb_shard_plate', 'mh_shard_spire', 'mw_shard_blade'], ['mb_shard_plate', 'mh_shard_crown'], ['mb_shard_plate_bk', 'mh_shard_split_bk'], ['mq_shard_hound'], ['mc_shard_moth'], ['ms_shard_splinters'], ['mg_shard_heart'], ['mg_shard_heart_bk']]),
  ('02_stormwings.png', [['mb_storm_hag', 'mh_storm_wild', 'mw_storm_talons'], ['mb_storm_hag', 'mh_storm_beak'], ['mb_storm_hag_bk', 'mh_storm_skull_bk'], ['ms_storm_feathers'], ['mg_storm_mother'], ['mg_storm_mother_bk']]),
  ('03_weald_beetles.png', [['mc_beetle_stag'], ['mc_beetle_borer'], ['mc_beetle_fire'], ['ms_beetle_grubs'], ['mgc_beetle_elderstag']]),
  ('04_moonborn.png', [['mb_moon_kin', 'mh_moon_hood', 'mw_bow'], ['mb_moon_kin', 'mh_moon_braid'], ['mb_moon_kin_bk', 'mh_moon_hood_bk'], ['mb_moon_were', 'mh_were_grey', 'mw_moon_claws'], ['mb_moon_were', 'mh_were_black'], ['mb_moon_were_bk', 'mh_were_white_bk'], ['mq_moon_wolf'], ['mgq_moon_greymother']]),
  ('05_gaunt.png', [['mb_gaunt_body', 'mh_gaunt_lank'], ['mb_gaunt_body', 'mh_gaunt_hood', 'mw_staff'], ['mb_gaunt_body_bk', 'mh_gaunt_crown_bk'], ['ms_gaunt_breath'], ['mg_gaunt_jarl'], ['mg_gaunt_jarl_bk']]),
  ('06_finfolk.png', [['mb_fin_body', 'mh_fin_knot', 'mw_fin_spear'], ['mb_fin_body', 'mh_fin_braid'], ['mb_fin_body_bk', 'mh_fin_crest_bk'], ['mq_fin_seal'], ['ms_fin_skuas'], ['mg_fin_wife'], ['mg_fin_wife_bk']]),
  ('07b_aurora_host.png', [['mb_aurora_body', 'mh_aurora_veil', 'mw_aurora_glow'], ['mb_aurora_body', 'mh_aurora_star'], ['mb_aurora_body_bk', 'mh_aurora_crown_bk'], ['ms_aurora_glimmer'], ['mg_aurora_crown'], ['mg_aurora_crown_bk']])]
K = 3; RH = 92*K; out = Image.new('RGBA', (2300, RH*len(ROWS) + 20), (58, 52, 50, 255)); d = ImageDraw.Draw(out)
for i, (ref, items) in enumerate(ROWS):
    y0 = 10 + i*RH; r = Image.open('docs/art/north/' + ref).convert('RGBA'); r = r.resize((int(r.width*(RH - 10)/r.height), RH - 10)); out.paste(r, (10, y0))
    x = 30 + r.width
    for names in items:
        c = comp(names); big = c.resize((c.width*K, c.height*K), Image.NEAREST)
        out.paste((150, 150, 158, 255), (x - 4, y0, x + big.width + 4, y0 + RH - 10)); out.alpha_composite(big, (x, y0 + RH - 14 - big.height))
        out.paste((232, 238, 244, 255), (x, y0 + 2, x + c.width + 2, y0 + c.height + 4)); out.alpha_composite(c, (x + 1, y0 + 3))
        x += big.width + 14
out.save(sys.argv[1]); print(sys.argv[1], out.size)
