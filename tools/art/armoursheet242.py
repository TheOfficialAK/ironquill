# Contact sheets of armour by type (iq-m5-242): one sheet a calling, a row a chest type, columns the five rarities at band 1
# and band 3 (band 3 with its pieces, ha_..._p), front then back; a last block of helms by type. Composed from the atlas as
# src/view/gearart.js does (skin, body, boots, gloves, band pieces, hair, helm), at 1x and enlarged.
#   python3 tools/art/armoursheet242.py <root> <outdir> [scale]
import sys, json, re, os
from PIL import Image, ImageDraw
root, out = sys.argv[1], sys.argv[2]; Z = int(sys.argv[3]) if len(sys.argv) > 3 else 4
os.makedirs(out, exist_ok=True)
src = open(os.path.join(root, 'src/gfx/atlas-meta.js')).read()
META = json.loads(re.search(r'export const META = (\{.*?\});\n', src, re.S).group(1))
ART = json.loads(re.search(r'export const HERO_ART = (\{.*\});', src, re.S).group(1))
atlas = Image.open(os.path.join(root, 'assets/atlas.png')).convert('RGBA')
POOL, HELMS = ART['armour']['pool'], ART['armour']['helms']
KIND = {'knight': 'plate', 'paladin': 'plate', 'berserker': 'leather', 'ranger': 'leather', 'rogue': 'leather', 'bard': 'leather', 'mage': 'cloth', 'warlock': 'cloth', 'cleric': 'cloth'}
FACE = {'knight': ('fair', 'mj'), 'paladin': ('fair', 'm'), 'berserker': ('pale', 'f'), 'ranger': ('olive', 'f'), 'rogue': ('tan', 'ml'), 'bard': ('brown', 'm'), 'mage': ('fair', 'mo'), 'warlock': ('pale', 'ml'), 'cleric': ('dark', 'fr')}
RARS = ['unc', 'rar', 'epi', 'leg', 'anc']
BARE = {'knight', 'paladin', 'berserker', 'ranger', 'rogue'}
def blit(c, n, bk):
    m = META.get(n + '_bk') if bk and (n + '_bk') in META else META.get(n)
    if not m: return
    x, y, w, h, ax, ay = m; c.alpha_composite(atlas.crop((x, y, x + w, y + h)), (13 - ax, 34 - ay))
def figure(cls, typ, r, b, helm, bk):
    c = Image.new('RGBA', (26, 40)); tone, face = FACE[cls]
    cov = ART['cover'].get(helm, 'open') if helm else None
    hair = 'hr_crop_brown' + ('_c' if cov in ('cap', 'coif') else '')
    for n in ['hk_%s_%s' % (tone, face), 'hb_%s_%s_%s' % (cls, typ, r), 'hbt_%s_%s_%d' % (typ, r, b), 'hgl_%s_%s_%d' % (typ, r, b)]: blit(c, n, bk)
    if b >= 2: blit(c, 'ha_%s_%s_%d%s' % (cls, r, b, '_p' if cls in BARE else ''), bk)
    if cov != 'full': blit(c, hair, bk)
    if helm: blit(c, helm, bk)
    return c
for cls, kd in KIND.items():
    types = POOL[kd]; hs = HELMS[kd]; cols = len(RARS)*2*2; rws = len(types) + len(hs)
    W, Hh = 30, 44; sheet = Image.new('RGBA', (90 + cols*W, 20 + rws*Hh), (58, 52, 46, 255)); d = ImageDraw.Draw(sheet)
    for j, typ in enumerate(types):
        d.text((4, 20 + j*Hh + 16), typ, fill=(240, 228, 200, 255))
        for i, r in enumerate(RARS):
            for bi, b in enumerate((1, 3)):
                helm = 'hh_%s_%s_%s%s' % (cls, hs[(j + i) % len(hs)], r, '_3' if b == 3 else '')
                for v, bk in enumerate((False, True)):
                    sheet.alpha_composite(figure(cls, typ, r, b, helm, bk), (90 + ((i*2 + bi)*2 + v)*W, 20 + j*Hh))
    for j, hm in enumerate(hs):
        jj = len(types) + j; d.text((4, 20 + jj*Hh + 16), 'helm ' + hm, fill=(240, 228, 200, 255))
        for i, r in enumerate(RARS):
            for bi, b in enumerate((1, 3)):
                for v, bk in enumerate((False, True)):
                    sheet.alpha_composite(figure(cls, POOL[kd][0], r, 1, 'hh_%s_%s_%s%s' % (cls, hm, r, '_3' if b == 3 else ''), bk), (90 + ((i*2 + bi)*2 + v)*W, 20 + jj*Hh))
    for i, r in enumerate(RARS): d.text((90 + i*4*W + 4, 4), '%s  b1 front/back, b3 front/back' % r, fill=(240, 228, 200, 255))
    sheet.save(os.path.join(out, 'armour_%s_1x.png' % cls))
    sheet.resize((sheet.width*Z, sheet.height*Z), Image.NEAREST).save(os.path.join(out, 'armour_%s.png' % cls))
# the named legendary armour on every calling
sheet = Image.new('RGBA', (90 + 9*4*30, 64), (58, 52, 46, 255))
for i, cls in enumerate(KIND):
    for v, (r, bk) in enumerate((('leg', False), ('leg', True), ('anc', False), ('anc', True))):
        c = Image.new('RGBA', (26, 40)); tone, face = FACE[cls]
        for n in ['hk_%s_%s' % (tone, face), 'hb_%s_u_mantle_%s' % (cls, r), 'hbt_u_treads_%s' % r, 'hgl_u_gauntlets_%s' % r, 'hr_crop_brown', 'hh_%s_u_crown_%s' % (cls, r)]: blit(c, n, bk)
        sheet.alpha_composite(c, (90 + (i*4 + v)*30, 12))
ImageDraw.Draw(sheet).text((4, 28), 'uniques', fill=(240, 228, 200, 255))
sheet.resize((sheet.width*Z, sheet.height*Z), Image.NEAREST).save(os.path.join(out, 'armour_uniques.png'))
print('sheets in', out)
