# The south's monster families redrawn from the user's reference sheets (iq-m5-353; docs/art/south/south_01 to south_11,
# the user's notes in docs/art/README.md applied: the fungal walker eerier). Each sheet holds one family's looks and its
# master; each figure is found on the magenta, shrunk by the mode to the height the look stood at before (its old sprite's
# own height, so a troll stays a head over a man), cut to a small palette, cleaned of flecks and grounded, and laid in the
# old box with the old anchor (feet on the same point). Bipeds become one whole figure per look (and per role where the
# sheet draws one: the skeleton archer, the cult's torch-priest), `mr_<look>[_<role>]`, read by sim/monsters.js
# layersFor in place of body + head + weapon; their backs `_bk` are the front turned, the face's rows filled with the
# head's own darker colour. Beasts, crawlers and great forms replace their old sprites in the same boxes (masters' backs
# too). Facing: every sprite faces right (flip where the sheet's figure faces left).
#   python3 tools/art/ref353/south353.py <repo> [--dry <sheet.png>]
import os, sys, json, re
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from refkit import load, blobs, crop, redraw2, place, mirror_back

REPO = os.path.abspath(sys.argv[1]); DRY = sys.argv[3] if len(sys.argv) > 3 and sys.argv[2] == '--dry' else None
SOUTH = os.path.join(REPO, 'docs', 'art', 'south')
def sheet(n): return os.path.join(SOUTH, [f for f in os.listdir(SOUTH) if f.startswith('south_%02d' % n)][0])
# (sheet, figure, name, like (the old sprite(s) whose box and height it takes), flip, back, tweak)
MAP = [
 (1, 0, 'mr_skel', 'mb_undead_skel+mh_undead_skull', True, True, None),
 (1, 1, 'mr_skel_archer', 'mb_undead_skel+mh_undead_skull', True, True, None),
 (1, 2, 'mr_ghoul', 'mb_undead_ghoul+mh_undead_ghoul', True, True, None),
 (1, 3, 'mg_undead_lich', 'mg_undead_lich', True, True, None),
 (2, 0, 'mr_red', 'mb_cultist_red+mh_cultist_hood', True, True, None),
 (2, 1, 'mr_black', 'mb_cultist_black+mh_cultist_mask', True, True, None),
 (2, 2, 'mr_red_caster', 'mb_cultist_red+mh_cultist_hood', False, True, None),
 (2, 3, 'mg_cultist_hierophant', 'mg_cultist_hierophant', True, True, None),
 (3, 0, 'mq_beast_wolf', 'mq_beast_wolf', False, False, None),
 (3, 1, 'mq_beast_boar', 'mq_beast_boar', False, False, None),
 (3, 2, 'mq_beast_bear', 'mq_beast_bear', False, False, None),
 (3, 3, 'mgq_beast_wolf', 'mgq_beast_wolf', False, False, None),
 (4, 0, 'mg_construct_colossus', 'mg_construct_colossus', False, True, None),
 (4, 1, 'mr_golem', 'mb_construct_golem+mh_construct_stone', False, True, None),
 (4, 2, 'mr_drowned', 'mb_drowned_body+mh_drowned_weed', True, True, None),
 (5, 0, 'mr_myco', 'mb_fungal_myco+mh_fungal_red', False, True, 'eerie'),
 (4, 3, 'mr_drowned_brute', 'mb_drowned_body+mh_drowned_weed', False, True, None),
 (4, 4, 'mg_drowned_captain', 'mg_drowned_captain', True, True, None),
 (5, 1, 'mc_fungal_slug', 'mc_fungal_slug', False, False, None),
 (5, 2, 'mr_fey', 'mb_fey_body+mh_fey_antler', False, True, None),
 (5, 3, 'mr_fey_brute', 'mb_fey_body+mh_fey_antler', False, True, None),
 (5, 4, 'mg_fey_lord', 'mg_fey_lord', False, True, None),
 (6, 1, 'mr_demon', 'mb_demon_body+mh_demon_horns', False, True, None),
 (6, 0, 'mr_demon_skirmisher', 'mb_demon_body+mh_demon_horns', False, True, None),
 (6, 2, 'mq_demon_hound', 'mq_demon_hound', False, False, None),
 (6, 3, 'mr_frostsp', 'mb_bound_frost+mh_bound_frost', False, True, None),
 (6, 4, 'mg_bound_great', 'mg_bound_great', False, True, None),
 (7, 0, 'mr_wight', 'mb_barrow_wight+mh_barrow_helm', True, True, None),
 (7, 1, 'mg_barrow_thane', 'mg_barrow_thane', False, True, None),
 (7, 2, 'mg_sylvan_elder', 'mg_sylvan_elder', False, True, None),
 (7, 3, 'mr_barkling', 'mb_sylvan_bark+mh_sylvan_moss', False, True, None),
 (8, 0, 'mr_troll', 'mb_troll_body+mh_troll_cave', True, True, None),
 (8, 1, 'mg_troll_old', 'mg_troll_old', False, True, None),
 (8, 2, 'mr_giant', 'mb_giant_body+mh_giant_hill', True, True, None),
 (8, 3, 'mg_giant_jarl', 'mg_giant_jarl', False, True, None),
 (9, 0, 'mr_sightless', 'mb_gloom_body+mh_gloom_blind', True, True, None),
 (9, 1, 'mr_crone', 'mb_crone_body+mh_crone_hag', False, True, None),
 (9, 2, 'mr_mother', 'mb_wraith_mother+mh_wraith_veil', False, True, None),
 (10, 0, 'mc_brood_spider', 'mc_brood_spider', True, False, None),
 (10, 1, 'mc_brood_weaver', 'mc_brood_weaver', False, False, None),
 (10, 2, 'mr_drowned_skirmisher', 'mb_drowned_body+mh_drowned_weed', True, True, None),
 (11, 0, 'mq_crag_ram', 'mq_crag_ram', False, False, None),
 (11, 1, 'mq_crag_drake', 'mq_crag_drake', False, False, None),
 (11, 2, 'mr_pale', 'mb_lightless_pale+mh_lightless_blind', False, True, None),
 (11, 3, 'mr_husk', 'mb_blight_husk+mh_blight_hollow', False, True, None),
 (11, 4, 'mr_rime', 'mb_rime_shape+mh_rime_drift', False, True, None)]

mp = os.path.join(REPO, 'src', 'gfx', 'atlas-meta.js'); TEXT = open(mp).read()
m = re.match(r'export const META = (\{.*?\});\n', TEXT, re.S); META = json.loads(m.group(1)); REST = TEXT[m.end():]
ATLAS = Image.open(os.path.join(REPO, 'assets', 'atlas.png')).convert('RGBA')
# the looks' old sizes are read from the atlas before this build (7dd661a), so a second run never shrinks them again
import subprocess, io
BASE = Image.open(io.BytesIO(subprocess.check_output(['git', '-C', REPO, 'show', '7dd661a:assets/atlas.png']))).convert('RGBA')
BMETA = json.loads(re.match(r'export const META = (\{.*?\});\n', subprocess.check_output(['git', '-C', REPO, 'show', '7dd661a:src/gfx/atlas-meta.js']).decode(), re.S).group(1))
def old(names):
    """the old look composed: its box, anchor and opaque height"""
    ns = names.split('+'); x, y, w, h, ax, ay = BMETA[ns[0]]; c = Image.new('RGBA', (w, h))
    for n in ns:
        X, Y, W2, H2, AX, AY = BMETA[n]; c.alpha_composite(BASE.crop((X, Y, X + W2, Y + H2)), (ax - AX, ay - AY))
    a = np.asarray(c)[..., 3] > 0; ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
    return w, h, ax, ay, (ys[-1] - ys[0] + 1) if len(ys) else h - 4, (xs[-1] - xs[0] + 1) if len(xs) else w - 4
def eerie(px):
    """the fungal walker made eerier (the user's note): its flesh drained grey-green and darkened, its brights a sick pale glow"""
    out = px.copy(); a = out[..., 3] > 0; c = out[..., :3].astype(np.float64); lum = c.mean(2, keepdims=True)
    c = (c*.4 + lum*.6)*.78; c = c*np.array([.84, .96, .9]); hi = (lum[..., 0] > 175)
    c[hi] = np.array([168, 186, 150]); out[..., :3] = np.where(a[..., None], np.clip(c, 0, 255), out[..., :3]).astype(np.uint8); return out

SHEETS = {}
def figs(n):
    if n not in SHEETS: rg = load(sheet(n)); SHEETS[n] = (rg, blobs(rg))
    return SHEETS[n]
OUT = {}
for (sh, i, name, like, flip, back, tweak) in MAP:
    rg, bs = figs(sh)
    if i >= len(bs): print('missing figure', sh, i, name); continue
    c = crop(rg, bs[i]); W, H, AX, AY, oh, ow = old(like)
    fh = min(H - 1, oh); k = fh/c.shape[0]; fw = int(round(c.shape[1]*k))
    if fw > W - 1: fh = int(fh*(W - 1)/fw)
    px = redraw2(c, max(8, fh - 2), 12 if fh < 40 else 16, line=True)
    if flip: px = px[:, ::-1].copy()
    if tweak == 'eerie': px = eerie(px)
    OUT[name] = (place(px, W, H, AX, AY), AX, AY)
    if back and name + '_bk' not in OUT:
        a = px[..., 3] > 0; ys = np.where(a.any(1))[0]; top = ys[0]; hh = ys[-1] - top + 1
        bk = mirror_back(px, (top + max(1, int(hh*.06)), top + max(2, int(hh*.2))))
        OUT[name + '_bk'] = (place(bk, W, H, AX, AY), AX, AY)

if DRY:
    ims = [OUT[n][0] for n in OUT if not n.endswith('_bk') or '--backs' in sys.argv]; per = 12; cw = max(i.width for i in ims) + 2; ch = max(i.height for i in ims) + 2
    rows = (len(ims) + per - 1)//per; sh = Image.new('RGBA', (cw*per, ch*rows), (90, 100, 80, 255))
    for j, im in enumerate(ims): sh.alpha_composite(im, ((j % per)*cw, (j//per)*ch + ch - 2 - im.height))
    sh.resize((sh.width*4, sh.height*4), Image.NEAREST).save(DRY); print('dry', len(OUT)); sys.exit()

# into the atlas: an old name of the same box is painted in its own slot; a new one laid in rows below the foot
pad = 1; Wd = ATLAS.width; new = [n for n in OUT if n not in META or META[n][2:4] != list(OUT[n][0].size)]
y0 = ATLAS.height + pad; x = 0; y = y0; rowh = 0; place_ = {}
for n in new:
    im = OUT[n][0]
    if x + im.width + pad > Wd: x = 0; y += rowh + pad; rowh = 0
    place_[n] = [x, y, im.width, im.height, OUT[n][1], OUT[n][2]]; x += im.width + pad; rowh = max(rowh, im.height)
Hn = y + rowh + 1 if new else ATLAS.height; out = Image.new('RGBA', (Wd, max(ATLAS.height, Hn)), (0, 0, 0, 0)); out.paste(ATLAS, (0, 0))
for n, (im, ax, ay) in OUT.items():
    if n in place_:
        if n in META: out.paste(Image.new('RGBA', tuple(META[n][2:4])), tuple(META[n][:2]))
        out.paste(im, tuple(place_[n][:2])); META[n] = place_[n]
    else:
        X, Y, w, h = META[n][:4]; out.paste(Image.new('RGBA', (w, h)), (X, Y)); out.paste(im, (X, Y)); META[n][4] = ax; META[n][5] = ay
out.save(os.path.join(REPO, 'assets', 'atlas.png')); open(mp, 'w').write('export const META = ' + json.dumps(META) + ';\n' + REST)
print('in place', len(OUT) - len(new), 'appended', len(new), 'atlas', out.size)
