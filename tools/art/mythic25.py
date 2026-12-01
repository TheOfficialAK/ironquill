# The Armoury Plan's G25: the mythic ancestral sets, five pieces each (sim/setdata.js starwell, deepship, heartwood,
# crownlight). Drawn by hand with tools/art/northsets21.py's kit (its ramps, banded shading, the shared hero head 26 x 40):
# each set's helm front and back for every calling of its type, named for the band the view looks up
# (st_<set>_hh_<calling>_{leg,anc}[_3][_bk], view/gearart.js setL), and each piece's icon and floor sprite
# (ic_st_<set>_<p>, lf_st_<set>_<p>). Laid on the atlas's second page in R8's own band (rows from 4000).
#   python3 tools/art/mythic25.py <repo> [--sheet <dir>] [--lay]
# (the main session's review of 1 Dec: their helms, icons and floor sprites redrawn by hand in tools/art/r8helms.py and
# tools/art/r8icons.py, their gloves, boots and whole-set marks in tools/art/r8wear.py: run those three after this one)
import os, sys, json, math, subprocess
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import northsets21 as K      # (only its kit: its main() runs only as a script)
from northsets21 import blank, shade, orb, dots, rect, oval, poly, line, ring, hi, metalband, strand, hood, faceshadow, glove, boot, coat, ringshape, chain, floor_of, CX, CY, RX, RY, AX, AY, GL
R = dict(K.R, **{k: K.ramp(v) for k, v in dict(stariron='#34405e', starcore='#c8dcff', verdigris='#4e8a76', bronze='#a87a3a', kelp='#3e5a32', barnacle='#d8d0bc', deepsea='#1e3e4c',
    livebark='#6a4c2e', leafg='#5a9a3a', mosssoft='#7a9a4a', seedgold='#d8b858', lightg='#7ae0b0', lightv='#b490e8', frostw='#dce8f4', veilw='#c8e0e8').items()})
NEW, COVER = {}, {}
def put(n, im, ax, ay): NEW[n] = (im, int(ax), int(ay))

def helm(sid, back, icon=False):
    im = blank(K.W0, K.H0); f = not back; FACE = set(oval(16.6, 8.4, 2.4, 2.8)) if f else set()
    if sid == 'starwell':       # a closed helm of near-black star-iron: a tall domed shell, a raised keel down the crown, a cross-shaped sight, a white star-core set in the brow that lights the metal round it
        shell = [p for p in oval(CX, 7.2, RX + .3, RY + .7) if p[1] <= 12] + rect(8, 9, 18, 12); orb(im, R['stariron'], shell, CX, 7.4, RX + .3, RY + .7, shine=True, drape=10)
        keel = [(12, y) for y in range(1, 10)] if f else [(13, y) for y in range(1, 12)]; dots(im, keel, R['stariron'][3]); dots(im, [(x + 1, y) for x, y in keel], R['stariron'][0])
        if f:
            dots(im, [(x, 8) for x in range(15, 20)] + [(17, y) for y in range(7, 12)], R['stariron'][0]); dots(im, [(18, 8), (17, 9)], GL['star'])      # the cross sight, lit from inside
            dots(im, [(15, 4), (16, 4), (15, 5)], R['starcore'][3]); dots(im, [(16, 5)], GL['star']); dots(im, [(14, 4), (17, 4), (15, 3), (15, 6)], R['starcore'][1])
        else: dots(im, [(x, 11) for x in range(9, 18)], R['stariron'][1]); dots(im, [(10, 6), (16, 6), (11, 10), (15, 10)], R['starcore'][1])
        for (x, y) in ((9, 6), (10, 10), (11, 3)): dots(im, [(x, y)], R['starcore'][2])      # flecks of star-glass in the iron
    elif sid == 'deepship':     # a sea-king's helm of bronze gone green: a low dome, a fin crest of beaten bronze, cheek guards, barnacles and a trail of weed at the nape
        cap = [p for p in oval(CX, CY, RX, RY) if p[1] <= 9]; orb(im, R['verdigris'], cap, CX, CY, RX, RY, shine=True)
        metalband(im, R['bronze'], 8)
        fin = poly([(10, 3), (12, -1), (16, -1), (17, 1), (13, 3)]) if f else poly([(9, 3), (11, -1), (15, -1), (17, 3)]); fin = [q for q in fin if q[1] >= 0]
        shade(im, R['bronze'], fin); dots(im, [(x, 1) for x in range(12, 16)], R['bronze'][1])
        if f: shade(im, R['verdigris'], rect(17, 9, 18, 12)); dots(im, [(17, 10)], R['verdigris'][3]); faceshadow(im, R['verdigris'], f)
        else: dots(im, line(10, 9, 9, 14) + line(12, 9, 12, 13), R['kelp'][2]); dots(im, [(9, 14), (12, 13)], R['kelp'][3])
        for (x, y) in ((10, 6), (11, 7), (15, 7) if f else (16, 6)): dots(im, [(x, y)], R['barnacle'][3]); dots(im, [(x + 1, y)], R['barnacle'][1])
    elif sid == 'heartwood':    # a crown grown, not made: a ring of living bark round the brow, twigs rising from it into a crown of new leaves, moss in the crooks, one golden seed-bud at the front
        metalband(im, R['livebark'], 8, rows=2)
        for (bx, h) in ((9, 4), (11, 6), (13, 7), (15, 6), (17, 4)) if f else ((9, 4), (12, 7), (14, 7), (17, 4)):
            tw = [q for q in line(bx, 7, bx + (1 if bx > 13 else -1 if bx < 13 else 0), 7 - h) if q[1] >= 0]; dots(im, tw, R['livebark'][2]); dots(im, tw[:2], R['livebark'][3])
            tip = tw[-1]; shade(im, R['leafg'], [(tip[0] + dx, tip[1] + dy) for dx, dy in ((0, 0), (1, 0), (0, -1), (-1, 0)) if tip[1] + dy >= 0])
        dots(im, [(10, 8), (16, 8)], R['mosssoft'][3])
        if f: shade(im, R['seedgold'], [(14, 7), (15, 7), (14, 8), (15, 8)]); dots(im, [(14, 7)], hi(R['seedgold'][3], .5))
    elif sid == 'crownlight':   # the Crown of the Lights: a thin silver circlet of frost-white points, and the lights themselves standing up off it in green and violet, ribbons falling behind to the shoulders
        for k, x in enumerate(range(8, 19, 2) if f else range(8, 20, 2)):
            h = 3 + (k % 2)*2; L = [(x, y) for y in range(8 - h, 8) if y >= 0]; dots(im, L, R['frostw'][2]); dots(im, L[:1], R['frostw'][3])
            col = R['lightg'] if k % 2 else R['lightv']; aur = [(x + 1, y) for y in range(max(0, 8 - h - 2), 7)]; dots(im, aur, col[2]); dots(im, aur[:1], hi(col[3], .4))
        metalband(im, R['frostw'], 8)
        hx = (8, 10) if f else (9, 12, 15, 17)
        for i, x in enumerate(hx): strand(im, x, 9, 7 + i % 3, R['lightg'][2] if i % 2 else R['lightv'][2], ph=i)
        if f: dots(im, [(17, 8)], GL['aurora'])
    b = im.getbbox(); return (im.crop(b), AX - b[0], AY - b[1])
HELM_COVER = {'starwell': 'full', 'deepship': 'cap', 'heartwood': 'open', 'crownlight': 'open'}
def icon_helm(sid):
    im, ax, ay = helm(sid, False, True); c = blank(16, 16); w, h = im.size
    if w > 16 or h > 16: im = im.crop((max(0, w - 16)//2, max(0, h - 16), max(0, w - 16)//2 + min(16, w), h)); w, h = im.size
    c.alpha_composite(im, ((16 - w)//2, 15 - h)); return c

ICONS = {}
def I(f): ICONS[f.__name__[2:]] = f; return f
# The Starwell Harness
@I
def i_starwell_0(): return icon_helm('starwell')
@I
def i_starwell_1():   # the Starwell Cuirass: a breastplate of near-black star-iron, a white star burning at its heart, cracks of light running out from it
    c = blank(16, 16); shade(c, R['stariron'], poly([(3, 3), (13, 3), (13, 10), (8, 15), (3, 10)])); dots(c, line(8, 4, 8, 13), R['stariron'][3])
    dots(c, line(8, 8, 5, 5) + line(8, 8, 11, 11) + line(8, 8, 11, 5), R['starcore'][1]); shade(c, R['starcore'], [(7, 7), (8, 7), (7, 8), (8, 8)]); dots(c, [(7, 7)], GL['star']); return c
@I
def i_starwell_2():   # the Starwell Gauntlets: plated star-iron fingers, a star-glass stud at each knuckle
    c = blank(16, 16); glove(c, R['stariron'], rect(3, 11, 11, 15), R['stariron'])
    for x in (6, 8, 10): dots(c, [(x, 6)], R['starcore'][3])
    dots(c, [(x, 12) for x in range(4, 11)], R['starcore'][1]); return c
@I
def i_starwell_3():   # the Starwell Sabatons: articulated star-iron boots, the lames lit along their edges, a pale glow at the toe
    c = blank(16, 16); boot(c, R['stariron'])
    for y in (5, 8, 11): dots(c, [(x, y) for x in range(5, 10)], R['stariron'][3])
    dots(c, [(14, 13), (13, 12)], R['starcore'][3]); return c
@I
def i_starwell_4():   # the Heart of the Starwell: a cold white star caught in a cage of black iron, on a heavy chain
    c = blank(16, 16); chain(c, R['stariron']); shade(c, R['starcore'], oval(8, 10, 3, 3)); dots(c, [(7, 9)], GL['star'])
    dots(c, line(5, 10, 11, 10) + line(8, 7, 8, 13) + [(6, 8), (10, 12), (10, 8), (6, 12)], R['stariron'][1]); return c
# The Deep Ship's Gear
@I
def i_deepship_0(): return icon_helm('deepship')
@I
def i_deepship_1():   # the Drowned Hauberk: a scaled sea-leather coat dark as deep water, bronze scales at the shoulders gone green, weed caught in the hem
    c = blank(16, 16); coat(c, R['deepsea'])
    for y in (4, 7, 10, 13): dots(c, [(x, y + (x % 2)) for x in range(5, 12)], R['deepsea'][3])
    shade(c, R['verdigris'], [(3, 3), (4, 3), (12, 3), (13, 3), (4, 4), (12, 4)]); dots(c, [(5, 15), (8, 15), (11, 15), (6, 14)], R['kelp'][2]); return c
@I
def i_deepship_2():   # the Oar-Callused Grips: tarred leather gloves worn smooth by an oar, a bronze ring riveted at the wrist
    c = blank(16, 16); glove(c, R['tar'], rect(3, 11, 11, 15), R['bronze']); dots(c, [(6, 8), (8, 8), (10, 8)], R['tar'][3]); dots(c, [(5, 13), (9, 13)], R['verdigris'][2]); return c
@I
def i_deepship_3():   # the Deck-Walker's Boots: high sea-leather boots, barnacled at the heel, bronze buckles green with the sea
    c = blank(16, 16); boot(c, R['deepsea']); dots(c, [(x, 5) for x in range(6, 10)] + [(x, 9) for x in range(6, 10)], R['verdigris'][3]); dots(c, [(5, 13), (6, 12)], R['barnacle'][3]); return c
@I
def i_deepship_4():   # the Ship-King's Ring: a heavy bronze signet gone green, a longship cut in its face
    c = blank(16, 16); ringshape(c, R['bronze']); shade(c, R['verdigris'], rect(5, 3, 11, 7)); dots(c, [(6, 5), (7, 6), (8, 6), (9, 6), (10, 5)], R['verdigris'][0]); dots(c, [(8, 4), (8, 5)], R['barnacle'][2]); return c
# The Heartwood Mantle
@I
def i_heartwood_0(): return icon_helm('heartwood')
@I
def i_heartwood_1():  # the Living-Bark Robe: a long robe of grown bark, moss in its folds, new leaves budding at the shoulders
    c = blank(16, 16); coat(c, R['livebark']); dots(c, line(6, 4, 5, 14) + line(10, 4, 11, 14), R['livebark'][1]); dots(c, [(7, 9), (9, 12), (6, 13)], R['mosssoft'][3])
    shade(c, R['leafg'], [(3, 2), (4, 2), (12, 2), (13, 2), (4, 1), (12, 1)]); return c
@I
def i_heartwood_2():  # the Root-Knot Gloves: gloves of plaited root, knotted at the knuckles, a green shoot from the cuff
    c = blank(16, 16); glove(c, R['livebark'], rect(3, 11, 11, 15), R['livebark'])
    for y in (5, 7, 9): dots(c, [(x, y + (x % 2)) for x in range(5, 12, 2)], R['livebark'][3])
    dots(c, [(3, 10), (2, 9), (2, 8)], R['leafg'][3]); return c
@I
def i_heartwood_3():  # the Moss-Soled Shoes: soft bark shoes on thick soles of living moss
    c = blank(16, 16); boot(c, R['livebark'], rect(4, 13, 15, 15), R['mosssoft']); dots(c, [(6, 6), (8, 9)], R['mosssoft'][2]); return c
@I
def i_heartwood_4():  # the Seed of the First Tree: a golden seed the size of a plum, a pale shoot curling from it, on a cord of bark
    c = blank(16, 16); chain(c, R['livebark']); shade(c, R['seedgold'], oval(8, 11, 2.6, 3)); dots(c, [(7, 10)], hi(R['seedgold'][3], .5))
    dots(c, [(9, 8), (10, 7), (10, 6)], R['leafg'][3]); return c
# The Crowned Light's Regalia
@I
def i_crownlight_0(): return icon_helm('crownlight')
@I
def i_crownlight_1(): # the Veil-Robe: a robe of frost-white veil, the lights running down it in green and violet bands
    c = blank(16, 16); coat(c, R['veilw'])
    for k, x in enumerate((5, 7, 9, 11)): dots(c, [(x + round(math.sin(y*.7 + k)), y) for y in range(4, 15)], (R['lightg'] if k % 2 else R['lightv'])[2])
    return c
@I
def i_crownlight_2(): # the Light-Wound Wraps: hands bound in strips of light, green over violet, frost-white at the cuff
    c = blank(16, 16); glove(c, R['veilw'], rect(3, 11, 11, 15), R['frostw'])
    for y in (5, 7, 9): dots(c, [(x, y + (x % 2)) for x in range(5, 12)], (R['lightg'] if y == 7 else R['lightv'])[2])
    return c
@I
def i_crownlight_3(): # the Frost Slippers: soft slippers of frost-white felt, rime along the toe that glints
    c = blank(16, 16); boot(c, R['frostw']); dots(c, [(x, 13) for x in range(6, 15, 2)], GL['glass']); dots(c, [(7, 4), (8, 4)], R['lightg'][2]); return c
@I
def i_crownlight_4(): # the Shard of the Lights: a long splinter of clear ice with the lights moving inside it
    c = blank(16, 16); shade(c, R['veilw'], poly([(8, 1), (11, 6), (9, 15), (6, 15), (5, 6)]))
    dots(c, line(8, 3, 7, 13), R['lightg'][2]); dots(c, line(9, 5, 8, 12), R['lightv'][2]); dots(c, [(7, 4)], GL['aurora']); return c

IDS = ['starwell', 'deepship', 'heartwood', 'crownlight']
SHEET = 'g25-sets.png'      # (tools/art/northsets23.py sets IDS, SHEET, helm, ICONS and HELM_COVER and runs this main for G23)
def main():
    repo = os.path.abspath(sys.argv[1])
    D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
    const S = await import('./src/sim/setdata.js'), T = await import('./src/sim/types.js');
    const TC = {}; for (const t of T.TYPE_IDS) TC[t] = [...T.TYPES[t].home, ...T.TYPES[t].paths.map(p => T.PATH_CALLING[p])].filter((c, i, a) => a.indexOf(c) === i);
    console.log(JSON.stringify({sets: S.SETS, types: TC}));"""], cwd=repo).decode())
    for sid in IDS:
        S = D['sets'][sid]
        for p, pc in enumerate(S['pieces']):
            if pc[0] == 'helm':
                for c in D['types'][S['type']]:
                    for band in ('leg', 'anc'):
                        for b3 in ('', '_3'):
                            n = 'st_%s_hh_%s_%s%s' % (sid, c, band, b3); put(n, *helm(sid, False)); put(n + '_bk', *helm(sid, True)); COVER[n] = COVER[n + '_bk'] = HELM_COVER[sid]
            ic = ICONS['%s_%d' % (sid, p)](); put('ic_st_%s_%d' % (sid, p), ic, 8, 15); put('lf_st_%s_%d' % (sid, p), *floor_of(ic))
    print('drawn', len(NEW))
    if '--sheet' in sys.argv:
        od = sys.argv[sys.argv.index('--sheet') + 1]; os.makedirs(od, exist_ok=True); Z = 5
        BODY = {'mender': 'cleric', 'front': 'knight', 'caster': 'mage', 'slayer': 'berserker', 'hunter': 'ranger'}
        def hero(cls, hl, back=False):
            im = blank(K.W0, K.H0); sfx = '_bk' if back else ''
            for n in ('hk_pale_m' + sfx, 'hb_%s_anc%s' % (cls, sfx)):
                s = K.src(n) or K.src(n.replace('_bk', ''))
                if s: im.alpha_composite(s[0], (AX - s[1], AY - s[2]))
            im.alpha_composite(hl[0], (AX - hl[1], AY - hl[2])); return im
        from PIL import Image, ImageDraw
        rows = []
        for sid in IDS:
            S = D['sets'][sid]; cls = BODY[S['type']]; hn = 'st_%s_hh_%s_anc' % (sid, cls); n = len(S['pieces'])
            r = ([hero(cls, NEW[hn]), hero(cls, NEW[hn + '_bk'], True)] if hn in NEW else []) + [NEW['ic_st_%s_%d' % (sid, p)][0] for p in range(n)] + [NEW['lf_st_%s_%d' % (sid, p)][0] for p in range(n)]
            rows.append((S['name'], r))
        pad = 6; Wt = max(sum(i.width*Z + pad for i in r) for _, r in rows) + pad; Ht = sum(max(i.height*Z for i in r) + pad + 14 for _, r in rows) + pad
        sh = Image.new('RGBA', (Wt, Ht), (58, 62, 54, 255)); d = ImageDraw.Draw(sh); y = pad
        for nm, r in rows:
            d.text((pad, y), nm, fill=(235, 230, 210, 255)); y += 14; x = pad; hh = max(i.height*Z for i in r)
            for i in r: sh.alpha_composite(i.resize((i.width*Z, i.height*Z), Image.NEAREST), (x, y + hh - i.height*Z)); x += i.width*Z + pad
            y += hh + pad
        sh.save(os.path.join(od, SHEET)); print('sheet', sh.size)
    if '--lay' in sys.argv:
        import re
        from lay368 import pack
        place, size = pack(repo, {n: im for n, (im, ax, ay) in NEW.items()}, lambda n, w, h: (NEW[n][1], NEW[n][2]), page=2, y0=4000); print('laid', len(place), size)
        mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); t = open(mp).read()
        hm = re.search(r'export const HERO_ART = (\{.*?\});', t, re.S); HA = json.loads(hm.group(1)); HA['cover'].update(COVER)
        t = t[:hm.start(1)] + json.dumps(HA) + t[hm.end(1):]; open(mp, 'w').write(t); print('covers', len(COVER))
if __name__ == '__main__': main()
