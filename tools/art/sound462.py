"""python3 tools/art/sound462.py [--look out.png]: the Grey Sound's own figures (src/sim/sound.js), modelled, lit and laid as
the harder dungeons' are (hard455.py): the Heronkin, tall grey waders on two legs with an eel spear, and their master, with its
wings half open and a lamp hung out over the water."""
import numpy as np
import hard455 as H
from hard455 import cap, ell, box, cone, ring, cut, noise
H.RAMPS.update({
 'slate': ['#dfe8ee', '#b4c2ce', '#8797a8', '#61708a', '#454f6c', '#2f344e'], 'down': ['#ffffff', '#e8ecea', '#c6ccd2', '#9aa2b2', '#6c7490', '#484e6a'],
 'crest': ['#7d86a0', '#565e7c', '#3c425e', '#2a2d46', '#1e1f34', '#141424'], 'bill': ['#fbe79a', '#eec152', '#cc9238', '#9a6434', '#6a4232', '#42292a'],
 'shank': ['#d8c67c', '#ab9858', '#82744a', '#5e5440', '#433b38', '#2c2730'], 'ash2': ['#d0b088', '#a48262', '#78594a', '#543c3a', '#382830', '#241c26'],
 'tine': ['#d8e0e8', '#98a2b4', '#687088', '#484e66', '#32344c', '#202034']})
BARBS = lambda k=.42, a=.22: lambda p: -a*(np.abs((p[..., 1]*k + p[..., 0]*.12 + noise(p, .2)*.9) % 1 - .5) > .36)      # (the edges of the feathers, laid like slates)
def leg(P, x, z, h, knee=3.4):
    """a wader's leg: up from three long toes, the joint bending backward"""
    for dx, dz in ((-3, 3.6), (.4, 5.2), (3.4, 3.4), (0, -3.4)): P.append(('shank', cap((x, 1.4, z), (x + dx, .8, z + dz), 1, .55), {}))
    P.append(('shank', cap((x, 1.4, z), (x*.92, h*.52, z - knee), 1.15, 1.5), {})); P.append(('shank', ell((x*.92, h*.52, z - knee), (1.9, 2, 1.9)), {})); P.append(('shank', cap((x*.92, h*.52, z - knee), (x*.8, h, z*.2), 1.4, 2.2), {}))
def neck(P, pts, r0, r1, m='down'):
    for i in range(len(pts) - 1):
        a, b = i/(len(pts) - 1), (i + 1)/(len(pts) - 1); P.append((m, cap(pts[i], pts[i + 1], r0 + (r1 - r0)*a, r0 + (r1 - r0)*b), {}))
def eye(P, x, y, z, r=1.05):
    for s in (-1, 1): P += [('crest', ell((s*x, y, z), (r*1.5, r*1.3, r*1.2)), {}), ('glim', ell((s*x*1.12, y, z + r*.9), (r*.7, r*.75, r*.6)), {})]
def heronkin():
    P = []; leg(P, -4.2, 1, 23); leg(P, 4.4, 3.4, 23)
    P += [('slate', cone(19, 41, 9.6, 6.6, 0, -1, .8, 1.2, 6, 1.6), {'tex': BARBS()}), ('slate', ell((0, 33, -1), (9.2, 10, 7.4)), {'tex': BARBS()}), ('down', ell((0, 31, 4.4), (4.6, 8.4, 4.4)), {'tex': BARBS(.6, .14)}),
      ('slate', ell((-8.6, 32, -.6), (3.4, 11, 5.6)), {'tex': BARBS(.5)}), ('slate', ell((8.6, 33, -.4), (3.4, 10, 5.4)), {'tex': BARBS(.5)}), ('crest', ell((-9.2, 23.4, -2), (2.4, 6.4, 3.8)), {'tex': BARBS(.6)}), ('crest', ell((9.2, 24.6, -2), (2.4, 6, 3.8)), {'tex': BARBS(.6)}),
      ('crest', cap((0, 24, -6), (0, 14.6, -9), 3.4, 1.6), {'tex': BARBS(.6)})]
    neck(P, [(0, 40, 1), (.4, 45.4, 5.4), (.6, 50, 4.6), (.2, 54.4, 1.6), (0, 57.4, 3.6)], 3.3, 2.3)
    for y in (43, 46.4, 49.4): P.append(('crest', ell((.5, y, 9 - abs(y - 46)*.4), (.8, 1.5, .8)), {}))
    P += [('down', ell((0, 58.4, 4.6), (3.7, 3.3, 4.6)), {}), ('bill', cap((0, 57.4, 8.6), (0, 53, 20.4), 1.9, .5), {}), ('crest', cap((0, 60.4, 4), (1.4, 60.8, -6.4), 1.6, .4), {}), ('crest', cap((0, 60, 3), (-1.6, 57.4, -7.4), 1.3, .35), {})]
    eye(P, 2.9, 58.8, 7)
    # the hands: at the bend of each wing, one on the spear
    P += [('slate', cap((9.6, 39, 1), (13.4, 32.6, 7), 2.6, 2), {'tex': BARBS(.6)}), ('shank', ell((14, 31.4, 8.6), (2, 1.9, 2)), {}), ('slate', cap((-9.6, 39, 1), (-12, 30.4, 5), 2.6, 1.9), {'tex': BARBS(.6)}), ('shank', ell((-12.4, 28.6, 5.8), (1.8, 1.9, 1.8)), {}),
      ('ash2', cap((14.4, 3, 10.4), (14.2, 52, 7), 1.05, .95), {}), ('tine', ring((14.2, 51.4, 7), 1.5, .8), {})]
    for dx in (-2.8, 0, 2.8): P.append(('tine', cap((14.2, 52, 7), (14.2 + dx, 60.4 - abs(dx)*.4, 6.4), .9, .4), {}))
    return P, (0, 60, 22), .1
def lantern():
    """the oldest of them: twice the height, wings half open like a cloak held out, a long crest, and a lamp on a bent pole"""
    P = []; leg(P, -6.4, 1, 41, 5.4); leg(P, 6.8, 5, 41, 5.4)
    P += [('slate', cone(33, 68, 14.6, 9.4, 0, -1, .8, 1.6, 7, 2.2), {'tex': BARBS(.3)}), ('slate', ell((0, 55, -1), (14, 15, 10.6)), {'tex': BARBS(.3)}), ('down', ell((0, 52, 6.4), (7, 13, 6)), {'tex': BARBS(.4, .15)}), ('crest', cap((0, 42, -8), (0, 24, -13), 5.4, 2.4), {'tex': BARBS(.4)})]
    for i, x in enumerate((-3.4, 0, 3.2)): P.append(('down', cap((x, 45, 9.6), (x*1.2, 33 - (i == 1)*4, 11), 1.7, .5), {}))      # (the long breast plumes)
    for s in (-1, 1):
        P += [('slate', cap((s*11, 64, 0), (s*23, 70, -1), 5, 3.8), {'tex': BARBS(.4)}), ('slate', cap((s*23, 70, -1), (s*28.4, 58, 1), 3.8, 3), {'tex': BARBS(.4)})]
        for j, (x0, y0, x1, y1) in enumerate(((27.6, 60, 31, 33), (24.6, 64, 26, 28), (20.6, 66, 21, 27), (16.4, 65, 16.4, 30))):
            P.append(('crest' if j < 2 else 'slate', cap((s*x0, y0, -1.4 - j*.5), (s*x1, y1 + (s > 0)*2, -2.4 - j*.6), 2.9, 1.4), {'tex': BARBS(.5)}))
    neck(P, [(0, 66, 2), (.8, 73, 8.4), (1, 80, 8), (.4, 87, 3), (0, 91.6, 4.6)], 4.7, 3)
    for y in (69.6, 73, 76.6, 80): P.append(('crest', ell((.9, y, 13.4 - abs(y - 75)*.4), (1, 1.9, .9)), {}))
    P += [('down', ell((0, 93.4, 6), (5, 4.4, 6.2)), {}), ('bill', cap((0, 92, 11), (0, 85, 26), 2.6, .7), {}), ('crest', cap((0, 96, 5), (2.4, 98.4, -10), 2.2, .5), {}), ('crest', cap((0, 95.4, 4), (-3, 93, -13), 1.9, .5), {}), ('crest', cap((0, 95, 3), (0, 88, -14), 1.6, .4), {})]
    eye(P, 4, 94, 9, 1.35)
    P += [('shank', ell((28.6, 55.4, 5), (2.8, 2.6, 2.8)), {}), ('ash2', cap((29, 2, 8), (29, 92, 4), 1.6, 1.4), {}), ('ash2', cap((29, 92, 4), (23, 99, 9), 1.4, 1), {}), ('ash2', cap((23, 99, 9), (18, 96, 14), 1, .7), {}),
      ('tine', cap((18, 96, 14), (18, 90.4, 14), .6, .6), {}), ('tine', cone(87, 91, 3.8, 1, 18, 14, .7, 1), {}), ('glim', ell((18, 83.6, 14), (2.6, 3.6, 2.6)), {}), ('tine', ring((18, 79.6, 14), 3, .8), {})]
    P += [('tine', cap((18 + dx, 80, 14 + dz), (18 + dx, 87, 14 + dz), .5, .5), {}) for dx, dz in ((-3, 0), (3, 0), (0, 3))]
    P += [('shank', ell((-28.6, 55, 3.4), (2.6, 2.6, 2.6)), {})] + [('shank', cap((-28.6, 54, 4), (-28.6 + dx, 48.6, 7), 1.1, .5), {}) for dx in (-2.4, 0, 2.4)]
    return P, (0, 88, 20), 14
PALE = (255, 226, 160)
H.FIGS = {'mt_heronkin': (heronkin, 56, 66, 27, 61, PALE), 'mg_heronkin_lantern': (lantern, 76, 118, 36, 111, PALE)}
if __name__ == '__main__': H.main()
