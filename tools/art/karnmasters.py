"""python3 tools/art/karnmasters.py [--look out.png] [names]: the three masters of the Crucible Under Karn, modelled as
   its people are (crucible.py), front and back, on the same third page of the atlas."""
import numpy as np
import crucible as C
from crucible import *
H = C.H
P0 = lambda p: np.zeros(p.shape[:-1])
def knocker():
    """who went round and woke each shift at its window: grown to the height of the second storey, on the stilts it did it from, bent to look in"""
    P = []
    # two stilts bound on to what was left of its legs, one foot already out over the next step
    for (x0, z0, x1, z1) in ((-7, 1, -11, -2), (7, 1, 15, 9)):
        a, b = np.array((x0, 42., z0)), np.array((x1, 2., z1)); d = b - a
        P += [seg('wood', a, b, 2.3, 1.7, {'rough': .14}), ('iron', cap(a + d*.9, b + (0, -1, 0), 2.6, 3), {}), ('dark', ell(b + (0, -.6, .8), (3.4, 1.4, 4)), {})] + [('tick', ring(tuple(a + d*k), 2.9, 1.0, (0, 0, .1)), {}) for k in (.12, .17, .22, .52, .56)]
        P += [seg('drab', a + (0, 4, 0), a + d*.3, 4.6, 3.3), ('hideb', cap(a + d*.28, a + d*.4, 3.5, 3.9), {})]
    # the coat: a watchman's, to below the knee, heavy with everything hung on it
    P += [('slate', cut(cone(27, 62, 17.5, 9.2, 0, -.6, .8, 2.2, 8, 1.3), box((1, 34, 19), (4, 22, 13))), {'tex': FOLD(8, .2), 'k': .45, 'rough': .12}), ('hideb', cone(30, 58, 11, 7.6, 1, 2.4, .72, 1, 6), {'tex': FOLD(6, .14)})]
    P += [('slate', cap((0, 60, -1), (0, 76, -3.4), 9, 11), {'rough': .1}), ('slate', ell((0, 80, -4.4), (17, 7.4, 9.4)), {'rough': .1}), ('hideb', cone(74, 84, 18.6, 9, 0, -3.6, .7, 2, 9, .4), {'tex': FOLD(9, .2), 'k': .5}), ('hideb', ring((0, 59.4, -.4), 10.4, 1.5), {}), ('brass', box((1, 59.4, 9.4), (2.2, 2.2, .8), .5), {})]
    P += chit((-7, 53, 10.6), .2) + chit((-10.4, 48, 10.4), -.1) + chit((-5, 46.6, 12), .1) + chit((10.4, 52, 9.6), -.2) + chit((12.6, 46, 10), .15) + [seg('brass', (-6.6, 58, 9.6), (-9.8, 50, 10.6), .5), seg('brass', (11, 58, 8.6), (12.6, 48, 9.8), .5)]
    # a neck a hand too long, let down and forward; under the hat a long patient face, the two lamps of its eyes
    hc = np.array((1, 82., 14.5)); P += path('pallor', [(0, 82, -2), (.4, 88, 4), (.8, 87, 9.6), tuple(hc)], 3.4, 3.1) + [('brick', ring((.2, 84.6, 3), 6.2, 2.4, (.5, 0, 0)), {'rough': .2}), seg('brick', (-4, 82, 8), (-8, 62, 12), 2.5, 1.4, {'tex': FOLD(3, .2)}), seg('brick', (-2.6, 82, 8.6), (-2, 68, 12.6), 2.1, 1.2)]
    P += [('pallor', ell(hc, (5.2, 7.4, 5.4)), {'lit': .2, 'tex': P0}), ('pallor', ell(hc + (0, -5, 1.6), (4.2, 4.6, 4)), {'lit': .2, 'tex': P0}), ('pallor', cap(hc + (0, .8, 5), hc + (.2, -2.6, 6.6), .9, 1.2), {'lit': .24, 'tex': P0}), ('dark', box(hc + (.2, -6.6, 5.2), (2.1, .5, .8), .3), {})]
    for s in (-1, 1): P += [('dark', ell(hc + (s*2.5, 1.2, 4), (1.9, 1.7, 1.5)), {}), ('wick', ell(hc + (s*2.5, 1.2, 5), (1.1, 1.1, .9)), {}), ('pallor', ell(hc + (s*5.2, 0, -.4), (1.1, 2.8, 1.8)), {}), ('hairg', cap(hc + (s*4.4, 1, 1.4), hc + (s*4.2, -5.4, 2.6), 1.3, .7), {'rough': .3})]
    # a watchman's felt: a wide brim gone soft with a hundred years of steam, a low crown, a stub of candle stood in the band
    P += [('hideb', lambda p, c=hc + (0, 7.2, -2.2): (np.hypot(np.hypot(p[..., 0] - c[0], p[..., 2] - c[2]) - 7.4, (p[..., 1] - c[1] + np.hypot(p[..., 0] - c[0], p[..., 2] - c[2])*.16 - 1)*3.2) - 5.2)*.5, {'rough': .16}), ('hideb', ell(hc + (-.6, 10, -3.6), (7.4, 5.4, 7)), {'rough': .2}), ('hideb', ell(hc + (-3.4, 12.6, -6), (3.6, 3, 3.6)), {'rough': .2}), ('brick', ring(tuple(hc + (0, 8.5, -2.8)), 7.3, 1), {'rough': .1})]
    P += [('tick', cap(hc + (4.6, 8.6, 3), hc + (4.8, 13, 3), 1.2), {}), ('wick', cap(hc + (4.8, 14, 3), hc + (4.8, 16.6, 3), 1.2, .3), {})]
    # the pole: as tall again as a house door, its end an iron hand with the knuckles out, held like a pen
    a, b = np.array((27., 30, 16)), np.array((33., 114, 7)); d = b - a
    P += [seg('wood', a, b, 1.7, 1.2, {'rough': .08})] + [('tick', ring(tuple(a + d*k), 2, .7, (.1, 0, 0)), {}) for k in (.4, .44, .9)] + [('iron', cap(b, b + (.3, 4, -.3), 1.9, 1.5), {}), ('iron', box(tuple(b + (-2.2, 7, 1)), (3.4, 3, 2.2), .9, (0, 0, .16)), {})] + [('iron', cap(tuple(b + (-5.4, 9 - k*1.7, .8 + k*.1)), tuple(b + (-7, 8.6 - k*1.7, 1)), 1.05), {}) for k in range(4)]
    P += arm('slate', (14, 80, -4), (27, 66, 2), (28.2, 62.6, 12.4), 4.4, 'pallor', 2.9) + [('pallor', cap((28.2, 64 - k*1.9, 14.4), (30.6, 63.6 - k*1.9, 13), .8), {}) for k in range(3)] + [('hidea', ring((27.6, 63.6, 8.6), 3.7, 1.1, (1.5, 0, 0)), {})]
    # the other hand out to the side with the lantern it reads the doors by
    P += arm('slate', (-14, 80, -4), (-27, 70, 1), (-30, 58, 12), 4.4, 'pallor', 2.9) + [('hidea', ring((-29, 62, 8.6), 3.7, 1.1, (1.2, 0, 0)), {})]
    L = np.array((-31., 40, 13.6)); P += [seg('iron', (-31, 57, 13.4), (-31, 52, 13.6), .6), ('iron', ring((-31, 54, 13.6), 2.4, .6, (1.57, 0, 0)), {}), ('iron', cone(48, 52, 5.6, 1.4, -31, 13.6, 1), {}), ('amber', cap(tuple(L + (0, 1.6, 0)), tuple(L + (0, 6.4, 0)), 4.3), {}), ('wick', cap(tuple(L + (0, 2, 2.4)), tuple(L + (0, 6, 2.4)), 2.1, 1.2), {}), ('iron', cone(37.4, 39.6, 5.2, 5.2, -31, 13.6, 1), {})] + [seg('iron', tuple(L + (np.cos(t)*4.6, -1, np.sin(t)*4.6)), tuple(L + (np.cos(t)*4.6, 8.4, np.sin(t)*4.6)), .6) for t in (.3, 1.2, 1.95, 2.85, 4.7)]
    return P, (-31, 44, 15), 34
def tilter():
    """one worker grown into the crane: bolted in at the waist, its arms gone to chain, its hands the two ladles"""
    P = []
    # the carriage: four wheels on a truck of riveted plate, the stub of its rails still under it
    P += [('iron', box((0, 15, 0), (30, 5.6, 13), 1), {'tex': ROWS(.18, .25) if 'ROWS' in globals() else None} if False else {'rough': .16}), ('rust', box((0, 21.4, 0), (26, 1.4, 11), .5), GRIT), ('hideb', box((0, 15, 13.4), (19, 3.4, .8), .4), {})] + [('brass', ell((x, 18.6, 13.6), (1.1, 1.1, .8)), {}) for x in range(-27, 28, 6)] + [('brass', ell((x, 11.4, 13.6), (1.1, 1.1, .8)), {}) for x in (-27, 27)]
    for x in (-21, 21):
        for z in (-11.6, 14.6): P += [('iron', lambda p, x=x, z=z: np.maximum(np.hypot(p[..., 0] - x, p[..., 1] - 8.4) - 8.2, np.abs(p[..., 2] - z) - 1.9), {}), ('rust', lambda p, x=x, z=z: np.maximum(np.hypot(p[..., 0] - x, p[..., 1] - 8.4) - 5.2, np.abs(p[..., 2] - z) - 2.2), GRIT), ('brass', ell((x, 8.4, z + 2), (1.9, 1.9, 1)), {})]
    # the mast behind and the beam over it, the worker hung in the fork of them
    P += [('iron', box((s*10, 52, -7), (2.4, 31, 2.6), .6, (0, 0, -s*.06)), {'rough': .1}) for s in (-1, 1)] + [seg('rust', (-10, 30 + k*13, -5), (10, 40 + k*13, -5), 1.2) for k in range(3)] + [seg('rust', (10, 30 + k*13, -7), (-10, 40 + k*13, -7), 1.2) for k in range(3)]
    P += [('iron', box((0, 86, -5), (43, 4, 3.6), .8), {'rough': .1}), ('rust', box((0, 90.6, -5), (41, 1, 4.6), .4), GRIT)] + [('brass', ell((x, 86, -1), (1.2, 1.2, .9)), {}) for x in range(-38, 39, 7)] + [('iron', lambda p, x=x: np.maximum(np.hypot(p[..., 0] - x, p[..., 1] - 79) - 6, np.abs(p[..., 2] + 2) - 2.2), {}) for x in (-37, 37)] + [('brass', ell((x, 79, .4), (1.8, 1.8, 1)), {}) for x in (-37, 37)]
    # the worker: chest bare but for the apron, straps to the mast, shoulders that end in iron
    P += [('hideb', ring((0, 31, 1), 11.6, 3, (0, 0, 0)), {}), ('iron', ring((0, 27.6, 1), 13, 2), {}), ('ash', cap((0, 30, 1), (0, 46, 2.6), 9.4, 12.4), {}), ('ash', ell((0, 52, 1.6), (17, 8.6, 9.6)), {}), ('ash', ell((-6, 51, 8), (7, 5.4, 4.6)), {}), ('ash', ell((6, 51, 8), (7, 5.4, 4.6)), {}), ('hidea', cut(cone(24, 50, 15, 9.6, 0, 3, .86, 1.8, 6, .8), box((0, 24, -14), (30, 44, 14))), {**FOLD_O(5, .14), 'rough': .2}), seg('hidea', (-7, 49, 12), (-13, 60, 2), 1.7), seg('hidea', (7, 49, 12), (13, 60, 2), 1.7), ('brass', ell((-7.4, 50, 12.8), (1.8, 1.8, 1)), {}), ('brass', ell((7.4, 50, 12.8), (1.8, 1.8, 1)), {})]
    hc = (0, 64, 8); P += [seg('ash', (0, 56, 3), hc, 5), ('ash', ell(hc, (6.2, 7, 6.2)), {}), ('ash', ell((0, 59.4, 10), (5, 4, 4)), {}), ('hairg', ell((0, 57, 11), (5.4, 6, 3.6)), {'rough': .34, 'k': .8}), ('hideb', cut(ell((0, 66, 7), (7.4, 7.2, 7.4)), box((0, 58, 12), (9, 6.4, 9))), {'rough': .1}), ('iron', box((0, 65.4, 13.6), (5.4, 1.9, 1), .6), {}), ('melt', box((0, 65.4, 14.4), (4, .55, .5), .2), {}), ('dark', box((0, 59.2, 13.9), (2.4, .7, .7), .3), {})]
    for s in (-1, 1):
        P += [('iron', ell((s*17.6, 55, 0), (6.6, 6.4, 6.6)), {}), ('rust', ring((s*17.6, 55, 0), 6.7, 1.1, (0, 0, 1.3*s)), {}), seg('ash', (s*13, 54, 3), (s*18, 54, 2), 6), ('iron', cap((s*20, 56, 1), (s*33, 68, 1), 3.6, 2.6), {}), ('hideb', ring((s*26, 61.6, 1), 4, 1.3, (0, 0, s*.8)), {})]
        # the chain over the sheave and down to what it carries
        n = 9 if s < 0 else 6; x = s*39; top = 73
        for k in range(n): P.append(('iron', ring((x, top - k*3.7, 2), 2.3, .75, (1.57, 1.57*(k % 2), 0)), {}))
        y = top - n*3.7 - 1; tilt = -s*.34 if s > 0 else .12; c = np.array((x, y - 15, 4))
        P += [seg('iron', (x, y + 1, 3), (x - 11, y - 8, 4), 1.2), seg('iron', (x, y + 1, 3), (x + 11, y - 8, 4), 1.2), ('iron', ell((x, y + 1.6, 3), (2.2, 2.2, 2)), {})]
        R = np.array([[np.cos(tilt), np.sin(tilt)], [-np.sin(tilt), np.cos(tilt)]])
        def pot(p, c=c, R=R): q = p - c; u = q[..., 0]*R[0, 0] + q[..., 1]*R[0, 1]; w = q[..., 0]*R[1, 0] + q[..., 1]*R[1, 1]; r = np.hypot(u, q[..., 2]); return np.maximum(r - (9.4 + (w + 8)*.16), np.abs(w) - 8.6)
        def lid(p, c=c, R=R): q = p - c; u = q[..., 0]*R[0, 0] + q[..., 1]*R[0, 1]; w = q[..., 0]*R[1, 0] + q[..., 1]*R[1, 1]; r = np.hypot(u, q[..., 2]); return np.maximum(r - 10.4, np.abs(w - 8.4) - .8)
        def band(p, c=c, R=R, h=0): q = p - c; u = q[..., 0]*R[0, 0] + q[..., 1]*R[0, 1]; w = q[..., 0]*R[1, 0] + q[..., 1]*R[1, 1]; r = np.hypot(u, q[..., 2]); return np.maximum(np.abs(r - 11.4) - 1, np.minimum(np.abs(w - 2) - 1.2, np.minimum(np.abs(w + 6) - 1, np.abs(w - 8.4) - 1)))
        P += [('rust', pot, GRIT), ('melt', lid, {}), ('iron', band, {})]
        lip = c + np.array((-s*9.6, 7.4, 3)); P += path('melt', [tuple(lip), tuple(lip + (-s*3, -2, 1)), tuple(lip + (-s*3.8, -9, 1.2)), tuple(lip + (-s*3.6, -15 if s > 0 else -6, 1.2))], 1.7, .7) if s > 0 else [('melt', cap(tuple(lip), tuple(lip + (2, -4, 1.4)), 1.2, .6), {})]
    return P, (30, 34, 14), 46
def forewoman():
    """made from what she made: the gown run in one pour over a bell mould, the feeders never cut off, left standing for a crown"""
    m = 'pew'; o = {'rough': .06, 'k': .4}; P = []
    bell = lambda p: -.26*(np.abs((p[..., 1] % 10.5) - 5) < .5) - .3*(np.abs(np.sin(np.arctan2(p[..., 2], p[..., 0])*4)) < .05)
    P += [(m, cone(2, 46, 27, 10, 0, 0, .9, 1.5, 10, .6), {'tex': bell, **o}), (m, ring((0, 3.4, 0), 27.4, 1.9), o), (m, ring((0, 15, 0), 22.6, .9), o), (m, cone(44, 48, 10, 9, 0, 0, .9), o), ('hidea', cut(cone(9, 48, 24.6, 9.6, 0, 2.4, .9, 2, 7, .2), box((0, 26, -20), (40, 50, 21.6))), {**FOLD_O(6, .15), 'rough': .2}), ('hideb', ring((0, 47.4, 1), 10, 1.5), {})]
    P += [(m, cap((0, 46, 0), (0, 62, 1.4), 8, 10), o), (m, ell((0, 66, .4), (15, 5.4, 7.4)), o), (m, ell((-4.4, 62, 7), (5, 4.4, 3.8)), o), (m, ell((4.4, 62, 7), (5, 4.4, 3.8)), o), (m, cut(cone(66, 80, 6.4, 10.4, 0, -2.4, .8, .5, 8), box((0, 78, 8), (14, 9, 9.6))), o)] + [('brass', ell((0, 51 + k*4.2, 9.4 + k*.5), (1.1, 1.1, .8)), {}) for k in range(4)]
    hc = np.array((0, 84., 3)); P += [(m, cap((0, 68, 1), (0, 78, 2.2), 3.1), o), (m, ell(hc, (5.8, 7.2, 5.8)), {**o, 'lit': .12, 'tex': P0}), (m, ell(hc + (0, -4.4, 1.4), (4.2, 3.8, 3.9)), {**o, 'lit': .12, 'tex': P0}), (m, cap(hc + (0, 1.4, 5.6), hc + (0, -1.2, 6.3), .7, .9), o), ('dark', box(tuple(hc + (0, -4.2, 5.6)), (1.7, .4, .6), .2), {})]
    for s in (-1, 1): P += [('dark', ell(hc + (s*2.6, 1.2, 5), (1.7, 1.2, 1.2)), {}), ('melt', ell(hc + (s*2.6, 1.1, 5.7), (1.1, .7, .8)), {}), (m, cap(hc + (s*1.2, 3.2, 5.6), hc + (s*4.6, 3.8, 4), .6), o)]
    P += [(m, ell(hc + (0, 3.4, -2.6), (6.6, 6.2, 5.6)), {'rough': .2}), (m, ell(hc + (0, 7.6, -5), (4, 3.6, 3.8)), {'rough': .24})]
    # the crown: runners from the nape fanning up, a riser on the end of each, the middle ones still hot
    for k, a in enumerate(np.linspace(-1.05, 1.05, 7)):
        L = [20, 26, 30, 33, 30, 26, 20][k]; b = hc + (0, 2, -5.4); e = b + np.array((np.sin(a)*L, np.cos(a)*L*.94, -1.4)); mid = b + (e - b)*.55 + np.array((np.sin(a)*2.6, 0, 0))
        P += path(m, [tuple(b), tuple(mid), tuple(e)], 1.7, 1.3, o) + [(m, cone(e[1] - 1, e[1] + 6.4, 2.1, 3, e[0], e[2], 1), o), ('melt' if 1 < k < 5 else 'dark', ell((e[0], e[1] + 6.2, e[2]), (2.3, .9, 2.3)), {})]
        if k not in (0, 6): P.append((m, cap(tuple(mid), tuple(mid + (np.sign(a or 1)*5.4, 3.4, 0)), 1, .8), o))
    P += path(m, [tuple(hc + (np.sin(a)*17, 2 + np.cos(a)*16, -5.8)) for a in np.linspace(-1.2, 1.2, 9)], 1.2, 1.2, o)
    # seams that never closed
    P += path('melt', [(-7, 61, 8.6), (-3, 56, 10), (-5, 50, 9.6)], 1, .5) + path('melt', [(20, 14, 13), (16, 22, 13.4), (17, 30, 9)], 1.2, .5) + path('melt', [(-22, 8, 10), (-19, 18, 9.6), (-20.4, 26, 5)], 1.2, .5) + path('melt', [(3, 89, 7.4), (1, 86, 8.6)], .6, .4)
    # the shift book open on one arm, a pattern-hammer as long as herself in the other hand
    P += arm(m, (-13, 66, 0), (-20, 54, 3), (-11, 50, 15), 3.6, m, 2.6, .1) + [('hideb', box((-12, 53, 18), (8, .9, 5.4), .4, (.22, .1, 0)), {}), ('tick', box((-16, 54.4, 18), (3.7, .8, 4.8), .3, (.22, .1, .1)), {}), ('tick', box((-8.2, 54.4, 18), (3.7, .8, 4.8), .3, (.22, .1, -.1)), {}), seg('brick', (-12, 54, 22), (-12.4, 46, 23), .7)]
    P += arm(m, (13, 66, 0), (22, 56, 2), (24, 58, 13), 3.6, m, 2.8, .1) + [seg('wood', (25, 4, 16), (25.6, 78, 12.6), 1.9), ('iron', cap((25, 2, 16), (25, 8, 15.8), 2.4), {}), ('iron', box((25.6, 82, 12.4), (8.4, 5.2, 4.8), 1), {}), ('iron', box((34.6, 82, 12.4), (1.6, 6.2, 5.6), .6), {}), ('melt', box((36.4, 82, 12.4), (.7, 4.8, 4.2), .3), {}), ('brass', ring((25.6, 76, 12.7), 2.7, .9), {})]
    P += [('brass', ring((7, 42, 11.6), 3, .7, (1.57, .2, 0)), {})] + [seg('brass', (7 + d, 39, 12), (7 + d*1.9, 32, 13), .7) for d in (-1.6, 0, 1.6)]
    return P, (36, 82, 12), 30
H.FIGS.clear(); H.FIGS.update({'mg_karn_knocker': (knocker, 92, 142, 44, 134, (255, 206, 120)), 'mg_karn_tilter': (tilter, 122, 104, 61, 96, (255, 150, 70)), 'mg_karn_forewoman': (forewoman, 96, 146, 46, 136, (255, 150, 70))})
if __name__ == '__main__': H.main()
