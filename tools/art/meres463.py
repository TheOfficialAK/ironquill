"""python3 tools/art/meres463.py [--look out.png]: the Hundred Meres' own figures (src/sim/meres.js), modelled, lit and laid as
the harder dungeons' are (hard455.py): the Nixen, drowned-pale people in the good coats they went to a dance in, with a fiddle,
weed for hair and water running from their hems; and their master in a wedding gown with a train of lily leaves."""
import numpy as np
import hard455 as H
from hard455 import cap, ell, box, cone, ring, cut, noise
H.RAMPS.update({
 'wan': ['#f2fbf0', '#cfe6da', '#a3c6be', '#76a0a0', '#517682', '#385464'], 'weedh': ['#b8c86c', '#86a04c', '#5c7c40', '#3f5e3c', '#2b4438', '#1e3032'],
 'coat': ['#7f9fae', '#587a90', '#405e78', '#30475f', '#243449', '#1a2436'], 'waist': ['#d8a26c', '#b0744e', '#884e42', '#643a3c', '#462a34', '#2e1e2a'],
 'linen': ['#fbfdf2', '#dbe8de', '#b0c8c4', '#84a2a8', '#5e7c8a', '#425a6c'], 'gown': ['#f6fbf2', '#d3e6de', '#a8c8c6', '#7ca2aa', '#577c8c', '#3c5a6e'],
 'varn': ['#e6a45c', '#bc7238', '#8e4e2c', '#683628', '#482626', '#2e1a20'], 'pad': ['#a6cc74', '#74a456', '#4e7f48', '#386240', '#284a3a', '#1c3432'],
 'lily': ['#ffffff', '#fdf4f6', '#f3dbe4', '#cc97b6', '#9c6c94', '#6c4a70'], 'brass2': ['#fff0a8', '#ecc65c', '#bc9038', '#866230', '#5a402c', '#3a2a24']})
RUN = lambda k=.5, a=.22: lambda p: -a*(np.abs((p[..., 0]*k + noise(p, .16)*1.1) % 1 - .5) > .34)      # (wet cloth hanging in long folds)
def hair(P, y, z, r, falls, m='weedh'):
    """weed for hair: a cap of it and long locks down past the shoulders, each going its own way"""
    P.append((m, ell((0, y, z), (r*1.08, r*.92, r*1.06)), {'tex': RUN(.9, .3)}))
    for x0, z0, x1, y1, z1, w in falls: P += [(m, cap((x0, y, z0), ((x0 + x1)/2*1.06, (y + y1)/2, (z0 + z1)/2 - .6), w, w*.86), {'tex': RUN(.9, .3)}), (m, cap(((x0 + x1)/2*1.06, (y + y1)/2, (z0 + z1)/2 - .6), (x1, y1, z1), w*.86, .5), {})]
def face(P, y, z, r):
    P += [('wan', ell((0, y, z), (r, r*1.24, r)), {}), ('wan', ell((0, y - r*.3, z + r*.96), (r*.24, r*.3, r*.3)), {})]
    for s in (-1, 1): P += [('coat', ell((s*r*.42, y + r*.14, z + r*.8), (r*.3, r*.26, r*.24)), {}), ('glim', ell((s*r*.42, y + r*.12, z + r*.98), (r*.15, r*.16, r*.12)), {})]
    P.append(('waist', cap((-r*.24, y - r*.66, z + r*.84), (r*.24, y - r*.62, z + r*.84), r*.09, r*.09), {}))
def nixen():
    P = []
    for s, z in ((-1, 0), (1, 3)): P += [('coat', cap((s*3.6, 3, z), (s*3.2, 23, 0), 2.1, 2.9), {}), ('varn', ell((s*3.8, 1.8, z + 1.8), (2.2, 1.7, 3.8)), {})]
    # the tailcoat: open in front over a waistcoat, its skirts wet through and longer on one side
    P += [('waist', ell((0, 32, 1.4), (6, 9.4, 4.8)), {}), ('linen', ell((0, 39, 4.6), (2.6, 4, 2)), {}), ('coat', cone(24, 42, 8, 7, 0, -1.4, .74, .7, 5, 1.2), {'tex': RUN(.4, .14)}),
      ('waist', box((0, 32.6, 5), (2.5, 7.6, 1.5)), {})]
    for y in (28, 31.4, 34.8): P.append(('brass2', ell((0, y, 6.9), (.7, .7, .5)), {}))
    for s, y1, w in ((-1, 8, 3.4), (1, 11.6, 3)): P += [('coat', cap((s*5.6, 25, -2.4), (s*7.4, y1, -4), w, w*.8), {'tex': RUN(.6, .2)}), ('weedh', cap((s*7, y1 + 1, -3), (s*7.8, y1 - 5.6, -2.6), 1, .4), {})]
    for s in (-1, 1): P.append(('coat', cap((s*1.9, 41, 4), (s*3.8, 33, 6), 1.5, .8), {}))      # (lapels)
    # the fiddle under the chin, the bow across it
    P += [('coat', cap((8, 40, 0), (12.4, 32.6, 5), 2.7, 2.2), {}), ('coat', cap((12.4, 32.6, 5), (13.6, 41, 12), 2.2, 1.7), {}), ('linen', ell((13.7, 41.6, 12.4), (1.7, 1.4, 1.7)), {}), ('wan', ell((14, 43.6, 13.2), (1.6, 1.7, 1.6)), {}),
      ('varn', ell((4.8, 43.4, 8.4), (3, 1.4, 2.6)), {}), ('varn', ell((8.4, 43.5, 10.2), (2.5, 1.3, 2.3)), {}), ('coat', cap((8.6, 44.8, 10.4), (16.2, 45.6, 14.4), .8, .6), {}), ('varn', ell((17, 45.8, 14.8), (1.1, 1.1, 1.1)), {}),
      ('coat', cap((-8, 40, 0), (-12.6, 34, 6), 2.7, 2.1), {}), ('coat', cap((-12.6, 34, 6), (-7.4, 40, 14), 2.1, 1.6), {}), ('linen', ell((-7, 40.6, 14.2), (1.6, 1.5, 1.6)), {}), ('wan', ell((-5.6, 42, 14.8), (1.6, 1.6, 1.6)), {}),
      ('brass2', cap((-7.4, 41.4, 15.6), (13, 48, 11), .5, .42), {})]
    P.append(('wan', cap((0, 42, .6), (0, 47, 1), 2.2, 2), {})); face(P, 51, 1.4, 4.2)
    hair(P, 53.8, .2, 4.4, [(-3.8, 0, -6.4, 35, 3.4, 1.7), (3.8, -.4, 6.4, 38, -1, 1.6), (-2, -3, -3.4, 33, -5.6, 2), (2.4, -3, 3, 31, -5.6, 2), (-3.4, 2.4, -4.4, 43, 4.6, 1.1)])
    P += [('lily', cone(55, 58.4, .6, 2.2, 3, 2.6, 1, 0), {}), ('brass2', ell((3, 58.6, 2.8), (1, .8, 1)), {})]
    return P, (0, 52, 20), .1
def bride():
    """twice the height, in a gown that never dried: a crown of open lilies, a veil of weed, a bow as long as an oar, and behind
    and round about, the train, flat leaves lying on water that isn't there"""
    P = []
    P += [('gown', cone(2, 52, 19.6, 7.2, 0, -2, .8, 3, 7, 3.4), {'tex': RUN(.26, .26)}), ('gown', ell((0, 60, 0), (8.6, 12, 6.4)), {'tex': RUN(.5, .12)}), ('linen', cone(43, 52, 10, 7, 0, -1, .8, .8, 9, 1.4), {'tex': RUN(.5, .2)})]
    rng = np.random.RandomState(7)
    for i in range(24):      # the train: leaf over leaf
        a = .35 + i*2.399; r = 17 + 15*((i*.618) % 1); x = np.cos(a)*r*1.02; z = np.sin(a)*r*.72 - 3; y = 1.4 + max(0, 21 - r)*1.1 + (i % 3)*.5
        P.append(('pad', ell((x, y, z), (5.6 - (i % 4)*.6, .8, 4.6 - (i % 3)*.5)), {}))
        if i % 4 == 1: P += [('lily', cone(y + .4, y + 4.6, 1, 3.4, x, z, 1, .9, 6), {}), ('brass2', ell((x, y + 4.2, z), (1.4, 1.1, 1.4)), {})]
    for i, x in enumerate((-5, 0, 4.6)): P.append(('weedh', cap((x, 50, 7.4), (x*2.1, 26 - (i % 2)*7, 14), 1.3, .5), {}))
    for y in (56, 60, 64): P.append(('brass2', ell((0, y, 6.7), (.9, .9, .6)), {}))
    # one arm out with the long bow, the other holding the old fiddle against the breast
    P += [('gown', cap((9, 68, 0), (19, 60, 6), 3.6, 4.8), {'tex': RUN(.5)}), ('wan', cap((19, 60, 6), (26, 66, 11), 2.1, 1.8), {}), ('wan', ell((26.8, 66.8, 11.4), (2.4, 2.4, 2.4)), {}), ('gown', cap((18, 58, 6), (19.6, 42, 6), 4, 1), {'tex': RUN(.5)}),
      ('varn', cap((29.6, 6, 14), (25.4, 100, 8), 1.4, 1.1), {}), ('varn', cap((25.4, 100, 8), (21.4, 104.4, 9), 1.3, .7), {}), ('linen', cap((26.6, 9, 14.6), (21.6, 103, 9.6), .5, .5), {}), ('waist', box((28.4, 12, 14), (2, 2.6, 1.6)), {}),
      ('gown', cap((-9, 68, 0), (-16, 57, 6), 3.6, 4.6), {'tex': RUN(.5)}), ('wan', cap((-16, 57, 6), (-6, 60, 12.6), 2.1, 1.7), {}), ('gown', cap((-15.4, 56, 5), (-18, 40, 5), 3.8, 1), {'tex': RUN(.5)}),
      ('varn', ell((-9, 53.4, 11), (4.8, 6, 2.6)), {}), ('varn', ell((-7, 62.4, 11), (4, 5, 2.4)), {}), ('coat', cap((-7.8, 55, 13.6), (-3.6, 78, 12.4), 1.2, .9), {}), ('wan', ell((-5.6, 60.4, 14), (2.2, 2.6, 1.9)), {})]
    P.append(('wan', cap((0, 70, .4), (0, 78, 1), 2.8, 2.4), {})); face(P, 83.6, 1.6, 5.4)
    hair(P, 87, 0, 5.7, [(-5, 0, -12, 47, 1, 2.3), (5, -.6, 11, 50, -3, 2.2), (-3.4, -4, -8, 34, -9, 3), (3, -4, 7, 32, -9.4, 3), (0, -5, -1, 28, -11, 3.2), (-4.4, 3, -6.4, 62, 6.4, 1.5), (4.4, 3, 6, 66, 6, 1.3)])
    for i in range(7):      # the crown
        a = i/7*6.283 + .3; x = np.cos(a)*5.2; z = np.sin(a)*4.8 + .2; P += [('lily', cone(91.6, 95 + (i % 2)*1.6, 1, 3.1, x, z, 1, .7, 5), {}), ('brass2', ell((x, 94.8 + (i % 2)*1.6, z), (1, 1, 1)), {})]
    return P, (0, 84, 20), 14
COOL = (196, 240, 220)
H.FIGS = {'mt_nixen': (nixen, 56, 66, 27, 61, COOL), 'mg_nixen_bride': (bride, 90, 132, 44, 116, COOL)}
if __name__ == '__main__': H.main()
