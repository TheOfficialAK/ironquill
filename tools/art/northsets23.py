# The Armoury Plan's G23: the north's legendary sets II (the Mosslight Raiment, the Long Watch, the Rune-Carvers' Marks)
# and the first ancestral sets of the north (the Unlit Kings' Iron, the Grey Mother's Get, the Starwatch Sights, the
# Finwife's Dowry). Drawn by hand with the same kit and on the same plan as tools/art/mythic25.py (its main lays them):
# each set's helm front and back for every calling of its type, each piece's icon and floor sprite, on the atlas's second
# page in R8's band.
#   python3 tools/art/northsets23.py <repo> [--sheet <dir>] [--lay]
# (the main session's review of 1 Dec: their helms, icons and floor sprites redrawn by hand in tools/art/r8helms.py and
# tools/art/r8icons.py, their gloves, boots and whole-set marks in tools/art/r8wear.py: run those three after this one)
import os, sys, math
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import mythic25 as M
from northsets21 import blank, shade, orb, dots, rect, oval, poly, line, ring, hi, metalband, strand, hood, faceshadow, cloth_edge, glove, boot, coat, ringshape, chain, CX, CY, RX, RY, AX, AY, GL
import northsets21 as K
R = dict(M.R, **{k: K.ramp(v) for k, v in dict(barkcloth='#5a5a3a', glowmoss='#9ae070', whale='#e4dcc4', bear='#5a4030', firepot='#e88a2a', lampiron='#4a4a52', lampglow='#ffc860',
    wolfgrey='#8a8a92', wolfdark='#4a4a54', moonw='#e8ecf4', lensbrass='#c8a050', chartnavy='#2a3456', pearl='#eeeae0', netcord='#7a8a8a', sealdark='#3a4a50', runeblue='#7aa8e0').items()})

def helm(sid, back, icon=False):
    im = blank(K.W0, K.H0); f = not back
    if sid == 'mosslight':      # a cowl of dun barkcloth, its edges ragged, patches of the deep weald's glowing moss sewn on and shining green in the folds
        cells = hood(im, R['barkcloth'], f)
        for (x, y) in ((9, 5), (11, 3), (10, 10), (12, 11)) + (((17, 11),) if f else ((15, 4), (16, 9))): dots(im, [(x, y), (x + 1, y)], R['glowmoss'][3]); dots(im, [(x, y + 1)], R['glowmoss'][1])
        dots(im, [(11, 3)], GL['aurora'])
    elif sid == 'longwatch':    # a helm of whalebone plates laced over a cap, a brim of bearskin round it, a nasal of bone
        cap = [p for p in oval(CX, CY, RX, RY) if p[1] <= 8]; orb(im, R['whale'], cap, CX, CY, RX, RY, shine=True)
        for x in range(9, 19, 2): dots(im, [(x, y) for y in range(3, 8)], R['whale'][1])
        for x in range(7, 20): dots(im, [(x, 8 + (x % 2)), (x, 9)], R['bear'][2 if x % 3 else 3])
        if f: orb(im, R['whale'], rect(16, 8, 17, 11), 16.5, 9.5, 1.2, 2, shine=True)
        else: dots(im, [(x, 10) for x in range(9, 18)], R['bear'][1])
    elif sid == 'unlitiron':    # a crown of black iron worked like a mattock's head, and at its brow a little caged lamp burning amber
        cap = [p for p in oval(CX, CY, RX, RY) if p[1] <= 9]; orb(im, R['lampiron'], cap, CX, CY, RX, RY, shine=True)
        for x in (9, 12, 15, 18) if f else (9, 12, 15, 17): dots(im, [(x, 1), (x, 2), (x, 3), (x + 1, 3)], R['lampiron'][1]); dots(im, [(x, 1), (x, 2)], R['lampiron'][3])
        metalband(im, R['lampiron'], 8)
        if f: shade(im, R['lampiron'], rect(15, 3, 17, 6)); dots(im, [(16, 4), (16, 5)], GL['amber']); dots(im, [(15, 4), (17, 5)], R['lampglow'][2])
        else: dots(im, [(13, 4), (13, 5)], R['lampglow'][1])
    elif sid == 'greymother':   # a wolf's head worn as a hood: the grey pelt down the back, the ears up, the muzzle over the brow with its teeth
        cells = hood(im, R['wolfgrey'], f)
        for (x0, y0) in ((9, 1), (15, 1)) if f else ((10, 1), (16, 1)):
            ear = poly([(x0, 4), (x0 + 1, y0), (x0 + 3, 4)]); shade(im, R['wolfgrey'], ear); dots(im, [(x0 + 1, 3)], R['wolfdark'][1])
        if f: shade(im, R['wolfgrey'], rect(16, 3, 20, 5)); dots(im, [(20, 4)], R['wolfdark'][0]); dots(im, [(17, 6), (19, 6)], R['moonw'][3]); dots(im, [(18, 3)], R['wolfdark'][0])
        else: dots(im, [(13, y) for y in range(4, 13)], R['wolfdark'][2]); dots(im, [(12, y) for y in range(5, 12, 2)], R['moonw'][1])
    elif sid == 'starwatch':    # a navy hood, and over its brow a pair of brass-rimmed reading lenses pushed up, one catching the light
        cells = hood(im, R['chartnavy'], f)
        if f:
            for cx in (15, 18): dots(im, ring(cx, 5, .5, 1.6), R['lensbrass'][2]); dots(im, [(cx, 5)], R['glass'][3])
            dots(im, [(15, 4)], GL['glass']); dots(im, [(x, 5) for x in range(10, 14)], R['lensbrass'][1])
        else: dots(im, [(x, 5) for x in range(9, 18)], R['lensbrass'][1]); dots(im, [(13, y) for y in range(6, 12)], R['chartnavy'][3])
        dots(im, [(11, 9), (12, 11)] + ([(10, 4)] if f else [(15, 9)]), R['bead'][3])
    elif sid == 'finwife':      # a net of grey cord over the hair, a pearl at every knot, longer strings of pearls falling at the sides
        for (x, y) in [p for p in oval(CX, CY, RX, RY) if p[1] <= 9 and ((p[0] + p[1]) % 3 == 0 or (p[0] - p[1]) % 3 == 0)]: dots(im, [(x, y)], R['netcord'][2])
        for (x, y) in [p for p in oval(CX, CY, RX, RY) if p[1] <= 9 and (p[0] + p[1]) % 3 == 0 and (p[0] - p[1]) % 3 == 0]: dots(im, [(x, y)], R['pearl'][3])
        for x in ((8, 9) if f else (8, 18)):
            for y in range(9, 15, 2): dots(im, [(x, y)], R['pearl'][3]); dots(im, [(x, y + 1)], R['netcord'][1])
    b = im.getbbox(); return (im.crop(b), AX - b[0], AY - b[1])
COVER = {'mosslight': 'full', 'longwatch': 'cap', 'unlitiron': 'cap', 'greymother': 'full', 'starwatch': 'full', 'finwife': 'open'}

ICONS = {}
def I(f): ICONS[f.__name__[2:]] = f; return f
ih = M.icon_helm
# The Mosslight Raiment
@I
def i_mosslight_0(): return ih('mosslight')
@I
def i_mosslight_1():  # the Barkcloth Robe: beaten barkcloth, dun and ridged, glowing moss at the hem
    c = blank(16, 16); coat(c, R['barkcloth'])
    for y in (5, 8, 11): dots(c, [(x, y) for x in range(5, 12)], R['barkcloth'][1])
    dots(c, [(4, 15), (6, 14), (9, 15), (11, 14)], R['glowmoss'][3]); return c
@I
def i_mosslight_2():  # the Amber String: beads of weald amber on a cord, one with a glowcap caught in it
    c = blank(16, 16); chain(c, R['netcord'])
    for (x, y) in ((4, 7), (6, 9), (8, 10), (10, 9), (12, 7)): shade(c, R['amber'], [(x, y), (x + 1, y), (x, y + 1)])
    dots(c, [(8, 10)], R['glowmoss'][3]); return c
@I
def i_mosslight_3():  # the Glow-Cap Ring: a ring of dark root, a tiny glowing mushroom growing out of it
    c = blank(16, 16); ringshape(c, R['livebark']); dots(c, [(8, 5), (8, 6)], R['moss'][2]); shade(c, R['glowmoss'], [(7, 3), (8, 3), (9, 3), (8, 2)]); dots(c, [(8, 2)], GL['aurora']); return c
# The Long Watch
@I
def i_longwatch_0(): return ih('longwatch')
@I
def i_longwatch_1():  # the Watch Lamellar: whalebone plates laced on sealskin, a wolf-fur collar
    c = blank(16, 16); coat(c, R['sealdark'])
    for y in range(4, 14, 2): dots(c, [(x, y) for x in range(5, 12) if (x + y) % 2], R['whale'][2])
    shade(c, R['wolfgrey'], rect(5, 2, 11, 3)); return c
@I
def i_longwatch_2():  # the Bearskin Mitts: huge mitts of bear fur, a leather palm, a thong round the wrist
    c = blank(16, 16); glove(c, R['bear'], rect(3, 11, 11, 15), R['bear']); dots(c, [(x, 11) for x in range(3, 12)], R['leather'][1]); dots(c, [(6, 5), (9, 7), (7, 9)], R['bear'][3]); return c
@I
def i_longwatch_3():  # the Fire-Pot: an iron pot on a chain with a hearthstone glowing in it through its pierced lid
    c = blank(16, 16); dots(c, line(8, 1, 8, 5), R['iron'][1]); shade(c, R['iron'], oval(8, 10, 4, 4)); shade(c, R['firepot'], oval(8, 9, 2, 1.5))
    for (x, y) in ((6, 11), (8, 12), (10, 11)): dots(c, [(x, y)], GL['amber']); return c
# The Rune-Carvers' Marks
@I
def i_runecarve_0():  # the Sealskin Rune-Robe: a dark sealskin robe with runes cut and stained pale blue down its front
    c = blank(16, 16); coat(c, R['sealdark'])
    for y in (4, 7, 10, 13): dots(c, [(7, y), (8, y + 1), (9, y)], R['runeblue'][3])
    return c
@I
def i_runecarve_1():  # the Carving Gloves: leather gloves, the fingertips cut away, a carving knife's wear on the thumb
    c = blank(16, 16); glove(c, R['leather'], rect(3, 11, 11, 15), R['sealdark']); dots(c, [(6, 3), (8, 3), (10, 3)], R['deer'][3]); dots(c, [(5, 13), (9, 13)], R['runeblue'][2]); return c
@I
def i_runecarve_2():  # the Rune-Cut Torc: a heavy silver torc with runes cut along it, their cuts glowing faintly blue
    c = blank(16, 16); arc = [(round(8 + 6*math.cos(a)), round(9 - 5*math.sin(a))) for a in [math.pi*(.15 + 1.7*k/18) for k in range(19)]]
    cells = []
    for p in arc: cells += [p, (p[0], p[1] + 1), (p[0] + 1, p[1]), (p[0] + 1, p[1] + 1)]
    shade(c, R['silver'], cells); dots(c, arc[2::3], R['runeblue'][3]); return c
@I
def i_runecarve_3():  # the Carver's Rune Stone: a flat grey stone with one great rune cut deep, rime in the cut
    c = blank(16, 16); shade(c, R['iron'], oval(8, 9, 5, 5)); dots(c, line(6, 6, 10, 12) + line(10, 6, 6, 12) + line(8, 5, 8, 13), R['runeblue'][3]); dots(c, [(8, 9)], GL['glass']); return c
# The Unlit Kings' Iron
@I
def i_unlitiron_0(): return ih('unlitiron')
@I
def i_unlitiron_1():  # the Mattock Plate: black iron plate with a mattock's head worked across the breast
    c = blank(16, 16); shade(c, R['lampiron'], poly([(3, 3), (13, 3), (13, 10), (8, 15), (3, 10)])); dots(c, line(4, 7, 12, 7), R['lampiron'][3]); dots(c, line(8, 5, 8, 12), R['lampiron'][3]); dots(c, [(8, 7)], R['lampglow'][2]); return c
@I
def i_unlitiron_2():  # the Delver's Gauntlets: black iron gauntlets, the knuckles worn bright from rock
    c = blank(16, 16); glove(c, R['lampiron'], rect(3, 11, 11, 15), R['lampiron']); dots(c, [(6, 4), (8, 4), (10, 4)], hi(R['lampiron'][3], .5)); return c
@I
def i_unlitiron_3():  # the Deep-Road Sabatons: heavy iron boots, their soles studded for the deep roads
    c = blank(16, 16); boot(c, R['lampiron']); dots(c, [(x, 15) for x in range(4, 16, 2)], R['lampiron'][3]); return c
@I
def i_unlitiron_4():  # the Lamp-Chain: a chain with a little caged lamp hanging from it, still lit
    c = blank(16, 16); chain(c, R['lampiron']); shade(c, R['lampiron'], rect(6, 8, 10, 13)); dots(c, [(8, 10), (8, 11)], GL['amber']); dots(c, [(7, 11), (9, 10)], R['lampglow'][2]); return c
# The Grey Mother's Get
@I
def i_greymother_0(): return ih('greymother')
@I
def i_greymother_1():  # the Moonborn Pelt: a grey pelt worn as a coat, the fur paler where the moon caught it
    c = blank(16, 16); coat(c, R['wolfgrey'])
    for y in range(4, 15, 3): dots(c, [(x, y) for x in range(5, 12, 2)], R['moonw'][2])
    return c
@I
def i_greymother_2():  # the Moonborn Claws: gloves of wolf hide, a hooked claw set at each fingertip
    c = blank(16, 16); glove(c, R['wolfdark'], rect(3, 11, 11, 15), R['wolfgrey'])
    for x in (6, 8, 10): dots(c, [(x, 2), (x + 1, 1)], R['moonw'][3])
    return c
@I
def i_greymother_3():  # the Moonborn Treads: soft wolf-hide boots, the paws' pads sewn on the soles
    c = blank(16, 16); boot(c, R['wolfgrey'], rect(4, 13, 15, 15), R['wolfdark']); dots(c, [(6, 6), (8, 9)], R['moonw'][2]); return c
@I
def i_greymother_4():  # the Moon-Tooth: a great white fang on a thong, a crescent scratched in it
    c = blank(16, 16); chain(c, R['leather']); shade(c, R['moonw'], poly([(7, 7), (10, 7), (9, 14), (8, 14)])); dots(c, [(8, 9), (9, 10)], R['wolfgrey'][1]); return c
# The Starwatch Sights
@I
def i_starwatch_0(): return ih('starwatch')
@I
def i_starwatch_1():  # the Chart-Coat: a navy coat with star charts stitched on it in pale thread
    c = blank(16, 16); coat(c, R['chartnavy'])
    for (x, y) in ((6, 5), (9, 6), (7, 9), (10, 11), (6, 12)): dots(c, [(x, y)], R['bead'][3])
    dots(c, line(6, 5, 9, 6) + line(9, 6, 7, 9), R['bead'][1]); return c
@I
def i_starwatch_2():  # the Starwatch Gloves: fine navy gloves, a brass sighting ring at the wrist
    c = blank(16, 16); glove(c, R['chartnavy'], rect(3, 11, 11, 15), R['lensbrass']); return c
@I
def i_starwatch_3():  # the Star-Glass Pendant: a lens of star-glass in a brass rim, a star seen in it
    c = blank(16, 16); chain(c, R['lensbrass']); dots(c, ring(8, 11, 1.5, 3), R['lensbrass'][2]); shade(c, R['glass'], oval(8, 11, 1.5, 1.5)); dots(c, [(8, 11)], GL['star']); return c
@I
def i_starwatch_4():  # the Reader's Ring: a brass ring with a tiny lens set in it
    c = blank(16, 16); ringshape(c, R['lensbrass']); shade(c, R['glass'], [(7, 4), (8, 4), (7, 5), (8, 5)]); dots(c, [(7, 4)], GL['glass']); return c
# The Finwife's Dowry
@I
def i_finwife_0(): return ih('finwife')
@I
def i_finwife_1():  # the Finwife's Mantle: a sealskin mantle that never dries, beads of water on it
    c = blank(16, 16); coat(c, R['sealgrey'], sleeves=False)
    for (x, y) in ((6, 5), (10, 7), (7, 10), (9, 13)): dots(c, [(x, y)], GL['glass'])
    return c
@I
def i_finwife_2():  # the Whalebone Comb: a carved whalebone comb, a pearl set in its spine
    c = blank(16, 16); shade(c, R['whale'], rect(3, 6, 13, 8))
    for x in range(3, 14, 2): dots(c, [(x, y) for y in range(9, 13)], R['whale'][2])
    shade(c, R['pearl'], [(8, 6), (9, 6)]); return c
@I
def i_finwife_3():  # the Tide-Pearl Ring: a sea-silver ring holding one great grey pearl
    c = blank(16, 16); ringshape(c, R['seasilver']); shade(c, R['pearl'], oval(8, 4, 2, 2)); dots(c, [(7, 3)], hi(R['pearl'][3], .5)); return c
@I
def i_finwife_4():  # the Dowry Chain: a chain of pearls and sea-silver links
    c = blank(16, 16); chain(c, R['seasilver'])
    for (x, y) in ((5, 7), (8, 8), (11, 7)): shade(c, R['pearl'], [(x, y), (x + 1, y), (x, y + 1)])
    return c

M.IDS = ['mosslight', 'longwatch', 'runecarve', 'unlitiron', 'greymother', 'starwatch', 'finwife']; M.SHEET = 'g23-sets.png'
M.helm = helm; M.HELM_COVER = COVER; M.ICONS = ICONS; M.R = R
if __name__ == '__main__': M.main()
