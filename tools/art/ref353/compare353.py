# Before and after against the user's sheet (iq-m5-353): python3 tools/art/ref353/compare353.py <repo> <base-ref> <outdir>
# For each south sheet 01-11: the sheet on top, the base's sprites, then this tree's, each 4x, front and back.
import sys, json, re, io, subprocess
from PIL import Image, ImageDraw
repo, base, out = sys.argv[1:4]
def meta(t): return json.loads(re.match(r'export const META = (\{.*?\});\n', t, re.S).group(1))
git = lambda p: subprocess.run(['git', '-C', repo, 'show', f'{base}:{p}'], capture_output=True, check=True).stdout
OLD = (Image.open(io.BytesIO(git('assets/atlas.png'))).convert('RGBA'), meta(git('src/gfx/atlas-meta.js').decode()))
NEW = (Image.open(repo + '/assets/atlas.png').convert('RGBA'), meta(open(repo + '/src/gfx/atlas-meta.js').read()))
SETS = {'01': 'mb_undead_skel+mh_undead_skull,mb_undead_ghoul+mh_undead_ghoul,mg_undead_lich', '02': 'mb_cultist_red+mh_cultist_hood,mb_cultist_red+mh_cultist_mask,mg_cultist_hierophant,mg_cultist_pyre,mg_cultist_headsman',
        '03': 'mq_beast_wolf,mq_beast_boar,mgq_beast_wolf,mgq_beast_boar', '04': 'mb_construct_golem+mh_construct_stone,mg_construct_colossus,mg_drowned_captain', '05': 'mb_fungal_myco+mh_fungal_red,mg_fungal_bloom',
        '06': 'mb_bound_frost+mh_bound_frost,mg_bound_great,mg_demon_lord', '07': 'mb_barrow_wight+mh_barrow_helm,mg_barrow_thane,mg_sylvan_elder', '08': 'mg_troll_old,mg_giant_jarl',
        '09': 'mb_lightless_pale+mh_lightless_blind,mb_crone_body+mh_crone_hag,mg_lightless_hulk', '10': 'mc_brood_spider,mgc_brood_queen', '11': 'mq_crag_ram,mq_crag_drake,mb_blight_husk+mh_blight_cap,mb_rime_shape+mh_rime_drift,mgq_crag_oldhorn'}
def row(A, groups, back):
    ims = []
    for g in groups:
        ns = [n + ('_bk' if back else '') for n in g.split('+')]
        if back and not all(n in A[1] for n in ns): continue
        W = max(A[1][n][2] for n in ns); H = max(A[1][n][3] for n in ns); c = Image.new('RGBA', (W, H), (90, 100, 80, 255))
        for n in ns: x, y, w, h = A[1][n][:4]; c.alpha_composite(A[0].crop((x, y, x + w, y + h)))
        ims.append(c)
    W = sum(i.width + 2 for i in ims) or 1; H = max([i.height for i in ims] or [1]); o = Image.new('RGBA', (W, H), (50, 50, 50, 255)); x = 0
    for i in ims: o.paste(i, (x, H - i.height)); x += i.width + 2
    return o.resize((W*4, H*4), Image.NEAREST)
import glob
for k, g in SETS.items():
    sh = Image.open(glob.glob(f'{repo}/docs/art/south/south_{k}.*')[0]).convert('RGBA'); sh.thumbnail((900, 360))
    rows = [('THE SHEET', sh), ('BEFORE', row(OLD, g.split(','), 0)), ('AFTER', row(NEW, g.split(','), 0)), ('BEFORE, BACK', row(OLD, g.split(','), 1)), ('AFTER, BACK', row(NEW, g.split(','), 1))]
    W = max(r[1].width for r in rows) + 8; H = sum(r[1].height + 18 for r in rows)
    o = Image.new('RGBA', (W, H), (34, 34, 38, 255)); d = ImageDraw.Draw(o); y = 0
    for (t, im) in rows: d.text((4, y + 3), t, fill=(230, 220, 190, 255)); o.paste(im, (4, y + 16)); y += im.height + 18
    o.convert('RGB').save(f'{out}/south_{k}_compare.png')
