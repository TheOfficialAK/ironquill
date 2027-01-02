"""python3 tools/art/karngear.py [--look out.png]: the Crucible Under Karn's nine pieces (src/sim/karngear.js), each its own
drawing in every hand that holds it, worn (front and back), as its icon and lying on the floor. Drawn by hand, a letter a
pixel (PAL), a dark line put round them; laid on the legendary dungeons' page (assets/legend.png, number 3)."""
import json, os, re, sys
from PIL import Image
repo = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAL = {'k': '#17131c', 'i': '#54505f', 'h': '#8d8a9e', 'j': '#34303d', 'H': '#c4c2d0', 'y': '#ffb347', 'Y': '#ffe08a', 'W': '#fffaf0', 'O': '#f0762c', 'R': '#a63c22', 'r': '#64242a',
  'b': '#4a3026', 'B': '#7a5038', 'T': '#a87850', 'c': '#b8742e', 'C': '#e8b050', 'q': '#74421f', 'Q': '#fff0b0', 'l': '#8a3a30', 's': '#d8dce8', 'S': '#a4aabc', 'z': '#6c7288', 'g': '#3f6470', 'G': '#7fb0b4', 'w': '#ece4d4', 'v': '#b8ac9c', 'u': '#d08a64', 'U': '#f4bc94', 'n': '#94543c'}
LINE = (23, 19, 28, 255)
def art(rows, line=True):
    rows = [r for r in rows.strip('\n').split('\n')]; w = max(map(len, rows)); im = Image.new('RGBA', (w + 2, len(rows) + 2)); p = im.load()
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in PAL: h = PAL[c]; p[x + 1, y + 1] = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:], 16), 255)
    if line:
        q = im.copy().load()
        for y in range(im.height):
            for x in range(im.width):
                if not q[x, y][3] and any(0 <= x + a < im.width and 0 <= y + b < im.height and q[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): p[x, y] = LINE
    for y, r in enumerate(rows):      # (a bowstring is a single line of light, never outlined)
        for x, c in enumerate(r):
            if c == '|': p[x + 1, y + 1] = (176, 182, 200, 255)
    return im
# the Second Pour: a crucible bound to a haft for its head, still half full, the metal run down its face and set
HAMMER = art('''
..jjjjjjjjjj..
.yHHHHhhhhhij.
YWhiiiiiiiiij.
WWhiiiOyiiijj.
WYiiiOYyOiijj.
YyhiiiYOiiijj.
yOhiiOYiiijjj.
ORjiiiOiijjjj.
..jjCCQCCjjj..
....cCCCc.....
.....BT.......
.....bB.......
.....BT.......
.....bB.......
.....BT.......
.....bB.......
.....cC.......
.....bB.......
.....ll.......
.....lR.......
.....ll.......
.....lR.......
.....bB.......
.....cC.......
.....CQ.......
''')
# Gaffer's Patience: a glassblower's iron, the gather still turning at its end; and the same iron bent to a bow
STAFF = art('''
..yOO..
.YWyOO.
.WWYyO.
.YWyOR.
.OyyOR.
..OOR..
...h...
...H...
...h...
...i...
...h...
..CQc..
...i...
...h...
...i...
...h...
...i...
..TBb..
..BTb..
..TBb..
..BTb..
..TBb..
..cCc..
...h...
...i...
...h...
...i...
...h...
...i...
...h...
..CQc..
..cCc..
''')
BOW = art('''
...OY..
..yWyO.
..|OhR.
..|.ih.
..|..h.
..|..Hi
..|...h
..|...h
..|...H
..|...i
..|..CQ
..|..TB
..|..BT
..|..TB
..|..BT
..|..cC
..|...i
..|...H
..|...h
..|...h
..|..Hi
..|..h.
..|.ih.
..|OhR.
..yWyO.
...OY..
''')
# the Nightshift Lantern: a pit lamp, wire over its glass, somebody's tally hung from it
LANTERN = art('''
...hh...
..i..i..
...CC...
..cCQc..
.jihhij.
.hyYYyh.
.iYWWYi.
.hYWYyh.
.iyYyOi.
.jihhij.
..cCCc..
....z...
....sS..
''')
# Kettleward: the lid of a boiler, its rivets, its spout stopped with lead, a face dented into it by somebody's boot
KETTLE = art('''
....uUUun....
..uUUuuuunn..
.UUCuuuuCnnn.
.UuuuUUuunnn.
uUuuUHHnuunnn
uuuUHhhinunnn
uuCuHhiijuCnq
uuuuHiiijunnq
uunuuijjnunnq
.uunnnnnnnnq.
.unCnnnnnCqq.
..nnnnnnnqq..
....nnqqq....
''')
# Longspan Hooks: a loading hook on its grip, a few links of the long chain left on
HOOK = art('''
...sSz...
..sS.zz..
.sS...z..
.sS......
.Ss......
..Ssz....
....Sz...
....sz...
...lCl...
...l8l...
...lll...
...CQc...
....z....
...z.z...
....z....
''')
OFFHOOK = HOOK.transpose(Image.FLIP_LEFT_RIGHT)
# ---- the icons, 16 across
IC = {
 'secondpour': '''
.jjjjjjjjjj...
YyHHHHhhhhij..
WYhiiOiiiiij..
WWhiOYyiiijj..
WYhiiYOiiijj..
YyhiOYiiiijj..
.jjjCCQCjjj...
....cBTc......
.....bBTb.....
......bBTb....
.......bBTb...
........cCC...
.........lRb..
...........CQ.
''',
 'gaffer': '''
.........yOO..
........YWyOO.
........WWYyO.
........YWyOR.
.........hOR..
.......hH.....
......iH......
.....CQ.......
....hHc.......
...TB.........
..BTb.........
.TBb..........
.cC...........
.c............
''',
 'gafferbow': '''
...........OYO
........iihyWW
......ihhi.OYO
.....ihi..||..
...iH....||...
..CQ....||....
..TB...||.....
.BT...||......
.TB..||.......
.CQ||.........
.hi|..........
OYO...........
WWy...........
OYO...........
''',
 'nightlamp': '''
.....hh.....
....i..i....
....h..h....
....cCQc....
...cCCCCc...
..jihhhhij..
..hyYYYYyh..
..iYWWWYyi..
..hYWWYYyh..
..iyYYyyOi..
..jihhhhij..
...cCCCCc...
......z.....
......sSS...
''',
 'kettleward': '''
....uUUUun....
..uUUuuuuunn..
.UUCuuuuuCnnn.
.UuuuuuuuunnnQ
uUuuuUUUnuunnn
uUuuUHHhhnunnn
uuuuHHhhiinnnn
uuuuHhhiijunnq
uuuunhiijnunnq
uunuunnnnunnnq
.uuCunnnnnCnq.
.uunnnnnnnnqq.
..nnnnnnnnqq..
....nnnqqq....
''',
 'longhooks': '''
...sSz....zSs.
..sS.zz..zz.Ss
.sS...z..z..Ss
.sS.........Ss
.Ssz.......zsS
..SSz.....zSS.
...sSz...zSs..
....lCl.lCl...
....l.l.l.l...
....lll.lll...
....CQc.cQC...
.....z...z....
......z.z.....
.......z......
''',
 'clinkerskin': '''
.jj.......jj..
jihj.jjj.jihj.
ihhiihhhiihhij
hiOiihhiiOiihj
.jiyihhiyiijj.
.jiiOyYOiiij..
.jihiiWyiiij..
.jhhiiYiiOij..
.jhiiyOiyiij..
.jihOiiOiiij..
.jiiyihiyijj..
.jjiiOhiijjj..
..jjiiiijjj...
...jjjjjj.....
''',
 'slagwalkers': '''
..jihj..jihj..
..jhij..jhij..
..jiij..jiij..
..CCCc..CCCc..
..jihj..jihj..
..jhiO..jhiO..
..jiiyjjjiiyjj
.jihiiiijhiiij
.jhiOiiijiOiij
jjiiyOijjiyOij
jjjjjjjjjjjjjj
.OyYOyOOyYOyO.
..R.O.RR.O.R..
''',
 'doorbell': '''
.hhhhhhh......
.i.....hh.....
.i.....cCc....
.i....cCQCc...
.j....cCQCq...
.....cCCQCcq..
.....cCQCCcq..
....cCCQCCccq.
....CCCCCCccq.
...QQCCCCCcccq
......qkkq....
.......ll.....
.......l......
......wl......
''',
 'mothermould': '''
.....RR.......
...wwwwvvvv...
..wvvvYOvvvn..
..wvvYWWOvvn..
..wvvYWWOvvn..
..wvvvYOvvvn..
..RRRRYORRRR..
..wvYYWWOOvn..
..wvYvWWvOvn..
..wvYvWWvOvn..
..wvvvYOvvvn..
..RRRYYOORRR..
..wvvYvvOvvn..
...nnnnnnnn...
'''}
def floor_of(ic):
    import math
    s = ic.load(); a = math.radians(-14); ca, sa = math.cos(a), math.sin(a); W2, H2 = 26, 19; out = Image.new('RGBA', (W2, H2)); o = out.load()
    for y in range(H2):
        for x in range(W2):
            u, v = x - W2/2 + .5, (y - H2/2 + .5)/.8; sx, sy = ca*u + sa*v + ic.width/2, -sa*u + ca*v + ic.height/2
            if 0 <= sx < ic.width and 0 <= sy < ic.height and s[int(sx), int(sy)][3]: o[x, y] = s[int(sx), int(sy)]
    out = out.crop(out.getbbox()); return out, out.width//2, out.height - 2
def main():
    mp = os.path.join(repo, 'src', 'gfx', 'atlas-meta.js'); text = open(mp).read(); m = re.search(r'export const META = (\{.*?\});\n', text, re.S); META = json.loads(m.group(1))
    pg = {0: 'atlas.png', 1: 'atlas2.png', 3: 'legend.png'}; IM = {k: Image.open(os.path.join(repo, 'assets', f)).convert('RGBA') for k, f in pg.items()}
    def get(n): v = META[n]; return IM[v[6] if len(v) > 6 else 0].crop((v[0], v[1], v[0] + v[2], v[1] + v[3])), v[4], v[5]
    N = {}
    for c in ('paladin', 'cleric'): N[f'hw_{c}_n_secondpour'] = (HAMMER, 1, 32)
    for c in ('mage', 'cleric', 'warlock'): N[f'hw_{c}_n_gaffer'] = (STAFF, -4, 35)
    N['hw_ranger_n_gafferbow'] = (BOW, -4, 27)
    for c in ('mage', 'cleric', 'warlock'): N[f'ho_{c}_n_nightlamp'] = (LANTERN, 10, 14)
    # the lid from behind: the plain hollow of it, the rivets' other ends, a strap and a wooden grip
    KB = KETTLE.copy(); kp = KB.load(); cx, cy = KB.width/2 - .5, KB.height/2 - .5; RIM = [(74, 45, 50, 255), (98, 60, 56, 255), (122, 80, 66, 255), (150, 100, 78, 255)]
    for y in range(KB.height):
        for x in range(KB.width):
            if not kp[x, y][3] or kp[x, y][:3] == LINE[:3]: continue
            e = max(abs(x - cx)/(KB.width/2), abs(y - cy)/(KB.height/2)); d = ((x - cx)/(KB.width/2))**2 + ((y - cy)/(KB.height/2))**2
            kp[x, y] = RIM[3] if d > .66 else RIM[0 if x + y < cx + cy - 2 else 2 if x + y > cx + cy + 3 else 1]
            if abs(x - cx) < 1 and abs(y - cy) < 4: kp[x, y] = (168, 120, 80, 255)
            elif abs(y - cy) in (4, 4.5) and abs(x - cx) < 3: kp[x, y] = (40, 30, 34, 255)
    for c in ('knight', 'paladin'): N[f'ho_{c}_n_kettleward'] = (KETTLE, 13, 20); N[f'ho_{c}_n_kettleward_bk'] = (KB, 13, 20)
    if 'longhooks|nightlamp' not in text: text = text.replace('n_(ashbyaxe|', 'n_(longhooks|nightlamp|ashbyaxe|')      # (a hook and a lamp read the same from either side)
    N['hw_rogue_n_longhooks'] = (HOOK, -3, 23); N['ho_rogue_n_longhooks'] = (OFFHOOK, 14, 23); N['ho_berserker_n_longhooks'] = (OFFHOOK, 15, 24)
    # Clinkerskin: slag set over the calling's own plate, lit from inside along its cracks, thicker at the shoulders
    def lum(q): return .3*q[0] + .59*q[1] + .11*q[2]
    SL = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in ('#1a151f', '#39333f', '#564d59', '#786b74', '#a3949a')]; HOT = [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in ('#a63c22', '#f0762c', '#ffb347', '#ffe08a')]
    CR = {(6, 6): 2, (7, 7): 3, (8, 8): 2, (8, 9): 1, (7, 10): 2, (6, 11): 1, (10, 7): 1, (9, 8): 2, (10, 10): 0, (5, 5): 0, (9, 12): 1, (3, 7): 1, (3, 8): 0, (13, 6): 1, (13, 7): 0, (6, 17): 1, (6, 18): 0, (11, 19): 1, (11, 20): 0}
    CB = {(6, 5): 1, (7, 6): 2, (8, 6): 3, (9, 7): 2, (9, 8): 1, (8, 10): 1, (8, 11): 2, (7, 12): 1, (4, 8): 0, (13, 9): 1, (6, 18): 1, (10, 17): 0}
    for c in ('knight', 'paladin'):
        for bk in ('', '_bk'):
            s, ax, ay = get(f'hb_{c}_leg{bk}'); im = Image.new('RGBA', (s.width + 4, s.height + 2)); p, q = im.load(), s.load()
            for y in range(s.height):
                for x in range(s.width):
                    a = q[x, y]
                    if a[3]: k = lum(a)/255; g = (x*7 + y*13 + (x*y) % 5) % 9; p[x + 2, y + 2] = SL[max(0, min(4, int(k*4.3 + (.8 if g < 2 else .3 if g < 7 else -.2))))] + (255,)
            for (x, y), v in (CB if bk else CR).items():
                if p[x + 2, y + 2][3]: p[x + 2, y + 2] = HOT[v] + (255,)
            LUMP = ('.12334.', '1233443', '0123342', '0112321', '.01121.', '..000..')
            for side in (0, 1):
                for y, r in enumerate(LUMP):
                    for x, ch in enumerate(r):
                        if ch != '.': p[(im.width - 1 - x if side else x), y + 3] = SL[max(0, int(ch) - side)] + (255,)
            for x, y, v in ((2, 6, 1), (3, 5, 2), (im.width - 4, 6, 1), (im.width - 3, 7, 0)): p[x, y] = HOT[v] + (255,)
            N[f'hb_{c}_n_clinkerskin{bk}'] = (im, ax + 2, ay + 2)
    # Slagwalkers: the metal walked in till it took the shape of the foot, a seam of it still hot along each sole
    for bk in ('', '_bk'):
        s, ax, ay = get(f'hbt_knight_leg_2{bk}'); im = Image.new('RGBA', (s.width + 2, s.height + 1)); p, q = im.load(), s.load(); bot = s.height - 1
        for y in range(s.height):
            for x in range(s.width):
                a = q[x, y]
                if a[3]: k = lum(a)/255; p[x + 1, y] = SL[max(0, min(4, int(k*3.9 + ((x*5 + y*3) % 4 == 0)*.6)))] + (255,)
        for x in range(im.width):
            if any(p[x + d, bot - 1][3] for d in (0, 1, -1) if 0 <= x + d < im.width) and not (x == im.width//2): p[x, bot] = HOT[(x*2 + 1) % 3] + (255,); p[x, bot + 1] = SL[0] + (255,)
        N[f'hbt_n_slagwalkers{bk}'] = (im, ax + 1, ay)
    for k, rows in IC.items():
        im = art(rows); t = Image.new('RGBA', (max(16, im.width), max(16, im.height))); t.paste(im, ((t.width - im.width)//2, (t.height - im.height)//2)); N[f'ic_n_{k}'] = (t, t.width//2, t.height - 1); N[f'lf_n_{k}'] = floor_of(t)
    if '--look' in sys.argv:
        K = 9; L = [('hb_paladin_leg', 'hw_paladin_n_secondpour', 'ho_paladin_n_kettleward'), ('hb_mage_leg', 'hw_mage_n_gaffer', 'ho_mage_n_nightlamp'), ('hb_ranger_leg', 'hw_ranger_n_gafferbow'), ('hb_rogue_leg', 'hw_rogue_n_longhooks', 'ho_rogue_n_longhooks'), ('hb_berserker_leg', 'ho_berserker_n_longhooks'), ('hb_knight_n_clinkerskin', 'hbt_n_slagwalkers'), ('hb_knight_n_clinkerskin_bk', 'hbt_n_slagwalkers_bk')] + [(f'ic_n_{k}',) for k in IC] + [(f'lf_n_{k}',) for k in IC]
        cw, ch = 34, 42; cols = 9; O = Image.new('RGBA', (cols*cw*K//1, ((len(L) + cols - 1)//cols)*ch*K), (74, 72, 84, 255))
        for i, ns in enumerate(L):
            for n in ns:
                im, ax, ay = N[n] if n in N else get(n); x, y = (i % cols)*cw*K + int((cw/2 - ax)*K), (i//cols)*ch*K + int((ch - 5 - ay)*K); O.alpha_composite(im.resize((im.width*K, im.height*K), 0), (max(0, x), max(0, y)))
        O.convert('RGB').save(sys.argv[sys.argv.index('--look') + 1]); return
    P = IM[3]; low = max(v[1] + v[3] for v in META.values() if len(v) > 6 and v[6] == 3 and not any(v is META.get(n) for n in N)); x = 0; y = low; rh = 0; out = Image.new('RGBA', (1024, low + 300)); out.paste(P.crop((0, 0, 1024, low)), (0, 0))
    for n, (im, ax, ay) in sorted(N.items(), key=lambda t: (-t[1][0].height, t[0])):
        if x + im.width > 1024: x = 0; y += rh; rh = 0
        out.paste(im, (x, y)); META[n] = [x, y, im.width, im.height, ax, ay, 3]; x += im.width + 1; rh = max(rh, im.height + 1)
    out = out.crop((0, 0, 1024, y + rh)); out.save(os.path.join(repo, 'assets', 'legend.png')); text = text[:m.start(1)] + json.dumps(META) + text[m.end(1):]
    open(mp, 'w').write(text); print(len(N), 'laid; legend', out.size)
if __name__ == '__main__': main()
