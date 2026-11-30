# The Armoury Plan's G20: the north's eighteen masterworks, drawn by the method of tools/art/armoury353.py (each piece's own
# base in the hand that holds it, in its two colours, with its sign at its head read from its look's words; its icon and
# floor sprite), its helpers taken from that script as they stand. A weapon on one of the north's eight bases is drawn from
# that base's own art (tools/art/northbases19.py); an armour piece made the north's way (lamellar, felt, sealskin) from
# its type's own layers (tools/art/northarmour19.py), so it reads as what it is. Laid in the atlas's free space
# (tools/art/lay368.py), nothing already there moved.
#   python3 tools/art/northmw20.py <repo> [--sheet <dir>] [--lay]
import os, sys, re, json
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
A353 = open(os.path.join(here, 'armoury353.py')).read()
a = A353.index('# ------------------------------------------------------------------ the tables, read from the game\'s own data files (node)')
exec(A353[:a])
VAR_OF.update({'Seax': 'seax', 'Ice Axe': 'iceaxe', 'Whalebone Club': 'whalebone', 'Sledge Maul': 'sledge', 'Horn Bow': 'horn', 'Harpoon': 'harpoon',
               'Rune-Staff': 'rune', 'Frame Drum': 'drum', 'Rod': 'rod', 'Round Shield': 'round', 'Fiddle': 'fiddle', 'Grimoire': 'grim'})
DEF_VAR['lute'] = 'lute'
import subprocess
D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "const N = await import('./src/sim/renowned.js'); console.log(JSON.stringify(N.MASTERWORKS));"], cwd=repo).decode())
NORTH = {'fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry'}
MW = {k: v for k, v in D.items() if v['region'] in NORTH}
b = A353.index("def piece_art("); e = A353.index('for uid, U in D[\'uniques\'].items():')
exec(A353[b:e])
# an armour piece made the north's way: its type's own layers stand in for the plain epic ones piece_art reads
_get = get
def get(n):
    m = re.match(r'^(hb|hh)_(\w+?)_epi(_bk)?$', n or '')
    if TYPED and m:
        t = '%s_%s_%s_%s%s' % (m.group(1), m.group(2), TYPED, TRAR[0], m.group(3) or '')
        if have(t): FROM[0] = True; return _get(t)
    m = re.match(r'^(hgl|hbt)_knight_epi_2(_bk)?$', n or '')
    if TYPED and m:
        t = '%s_%s_%s_2%s' % (m.group(1), TYPED, TRAR[0], m.group(2) or '')
        if have(t): FROM[0] = True; return _get(t)
    FROM[0] = False; return _get(n)
FROM = [False]; TRAR = ['epi']
AT_RAR = {'hearthfeltcoat': 'leg'}      # (the Hearthwain coat's red-and-cream border is the felt's red one)
_recolour = recolour
def recolour(im, B, T, *a):
    return im.copy() if TYPED and FROM[0] else _recolour(im, B, T, *a)      # (a piece made the north's way keeps its type's own colours; only its sign is laid on)
TYPED = None
for nid, N in MW.items():
    TYPED = N.get('at'); TRAR[0] = AT_RAR.get(nid, 'epi')
    piece_art('n', nid, N['kind'] if N['slot'] in ('weapon', 'offhand') else N['slot'], N['slot'], N.get('base'), N['cols'], N['look'] + ' ' + N['name'], ['epi'])
TYPED = None
print('drawn', len(NEW))
if '--sheet' in sys.argv:
    from PIL import Image
    od = sys.argv[sys.argv.index('--sheet') + 1]; os.makedirs(od, exist_ok=True)
    rows = []
    for nid in MW:
        ims = [NEW[n][0] for n in sorted(NEW) if re.search(r'_n_%s(_bk)?$' % nid, n) and not n.startswith('lf_')][:12]
        rows.append(ims)
    Z, pad = 4, 4; Wt = max(sum(i.width*Z + pad for i in r) for r in rows if r); Ht = sum(max(i.height*Z for i in r) + pad for r in rows if r)
    sh = Image.new('RGBA', (Wt, Ht), (62, 58, 70, 255)); y = 0
    for r in rows:
        if not r: continue
        x = 0; hh = max(i.height*Z for i in r)
        for i in r: sh.alpha_composite(i.resize((i.width*Z, i.height*Z), Image.NEAREST), (x, y + hh - i.height*Z)); x += i.width*Z + pad
        y += hh + pad
    sh.save(os.path.join(od, 'g20-masterworks.png')); print('sheet', sh.size)
if '--lay' in sys.argv:
    from lay368 import pack
    place, size = pack(repo, {n: im for n, (im, ax, ay) in NEW.items()}, lambda n, w, h: (int(NEW[n][1]), int(NEW[n][2]))); print('laid', len(place), size)
