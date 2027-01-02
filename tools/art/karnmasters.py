"""python3 tools/art/karnmasters.py [--look out.png] [names]: the three masters of the Crucible Under Karn and the four who stand over its floors, modelled as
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
    a, b = np.array((27., 30, 16)), np.array((33., 112, -7)); d = b - a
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
def renttaker():
    """called on Fridays: a long coat gone green, a soft cap with a quill in it, a ledger on a strap, every key in the row on one ring, and the bag"""
    P = legs('slate', 'dark', 30, 4.8, ((-6.6, 0), (8, 5)), 3.5)
    P += [('moss', cut(cone(15, 46, 15.5, 8.6, 0, -.6, .84, 1.8, 7, .9), box((1.4, 22, 16), (3.4, 16, 12))), {'tex': FOLD(7, .2), 'k': .45, 'rough': .1}), ('moss', cap((0, 44, 0), (0, 57, .6), 8.8, 11), {'rough': .1}), ('moss', ell((0, 61, 0), (14.6, 5.4, 7.6)), {'rough': .1}), ('plum', cap((0, 44, 5.4), (0, 58, 6.2), 4.6, 5), {}), ('tick', cap((0, 58, 7), (0, 64, 5), 2.6, 2.2), {})]
    P += [ball('brass', (s*3.6, 40 + k*5.4, 9.8 - k*.2), .9) for s in (-1, 1) for k in range(4)] + [('hideb', cut(cone(60, 68, 11, 6.4, 0, -1.8, .8, .6, 6), box((0, 66, 8), (6, 8, 8))), {}), seg('hideb', (-9, 62, 5), (9, 42, 8.6), 1.3), seg('brass', (-2, 48, 11), (5, 45, 10.6), .5)]
    hc = (0, 72, 5); P += head(hc, 'pallor', 5.6, jaw=.4) + [ball('hairg', (s*5.4, 70, 3), (1.7, 4.6, 2.6), {'rough': .3}) for s in (-1, 1)] + [seg('hairg', (-3.4, 69.4, 10.6), (3.4, 69.4, 10.6), 1)] + [('moss', cone(54, 69, 17.5, 7, 0, -.8, .84, 1.8, 9, .5), {'tex': FOLD(8, .2), 'k': .5, 'rough': .12}), ('hideb', ring((0, 68, 1), 7.4, 1.4), {})] + [seg('wood', (x, 41, 9.4), (x + .5, 30 - k % 2*3, 11.4), 1) for k, x in enumerate((1, 3.6, 6.2, 8.6))]
    P += [('plum', ell((.6, 79.6, 3), (7.6, 4.4, 7.6)), {'rough': .14, 'tex': FOLD(7, .14)}), ('plum', ell((5.4, 80.4, 1.4), (5, 3.2, 5)), {'rough': .14}), ('hideb', ring((0, 77.4, 4), 6.6, 1.3), {}), seg('hairg', (-4.6, 78.6, 7.6), (-10, 87, 3), 1, .6), ball('brass', (-4.4, 78.4, 8.4), 1.3)]
    # the ledger open against his front, the pen hand over it; the keys high in the other
    P += arm('moss', (12.6, 60, 0), (18, 48, 2), (9, 46, 14), 4, 'pallor', 2.7) + [('hidea', box((3, 45, 15.4), (7.4, 1, 5.6), .4, (.5, 0, 0)), {}), ('tick', box((3, 46.2, 15.2), (6.8, .8, 5), .3, (.5, 0, 0)), {}), seg('hairg', (7, 48, 17), (11, 57, 16), .6, 1.1)]
    P += arm('moss', (-12.6, 60, 0), (-21, 56, 3), (-25, 68, 10), 4, 'pallor', 2.8) + [('brass', ring((-25.4, 63, 12), 5.6, .8, (1.57, 0, 0)), {})]
    for k in range(9): a = -2.5 + k*.62; x, y = -25.4 + np.sin(a)*5.6, 63 - abs(np.cos(a*.5))*5.6; P += [seg('iron' if k % 3 else 'brass', (x, y, 12.6 + k % 2), (x + np.sin(a)*2, y - 9 - k % 3*2, 13.4), .75), ('iron' if k % 3 else 'brass', box((x + np.sin(a)*2 + .9, y - 9 - k % 3*2, 13.4), (1.3, 1, .5), .2), {})]
    P += [('hideb', box((-10.4, 24, 11), (5.2, 6, 3), 1.6), {'rough': .14}), ('brass', box((-10.4, 28, 14), (2, .8, .5), .2), {}), seg('hideb', (-10, 30, 10), (-4, 45, 8), .9)]
    return P, (0, -99, 0), 1
def gaffer():
    """whoever had the say of a gang: short, wide, a leather hood with a candle stuck on it, a whistle on a chain, and the long hook he moved them along with"""
    P = legs('hideb', 'dark', 24, 6.4, ((-9, 2), (9.6, 0)), 5)
    P += [('hidea', cap((0, 25, 0), (0, 40, 1.6), 12, 14.4), {'rough': .1}), ('hidea', ell((0, 48, 0), (18.6, 7.4, 10)), {'rough': .1}), ('tick', cut(cap((0, 27, 5), (0, 46, 7), 8.4, 7.6), box((0, 38, -6), (20, 30, 12))), {'tex': FOLD(4, .1)}), ('hideb', ring((0, 26, .6), 12.4, 1.7), {}), ('brass', box((0, 26, 13), (2.6, 2, .6), .4), {}), ('brick', ring((0, 53, 3), 6.6, 2.4), {'rough': .2})]
    P += [seg('hideb', (s*6, 26, 12), (s*9, 51, 7.6), 1.2) for s in (-1, 1)] + path('brass', [(-6, 44, 12.4), (-1, 38, 14), (5, 43, 13)], .6, .6) + [seg('brass', (5, 43, 13.4), (5.6, 38.6, 14.4), 1.2), ('hideb', cone(13, 26, 12.6, 11.6, 0, 1.4, .86, .7, 5), FOLD_O(5, .12))]
    hc = (0, 59, 6); P += head(hc, 'ash', 6.8, jaw=1.4) + beard(hc, 'hairr', 6.8, 5) + [seg('hairr', (s*6, 60, 3), (s*5.4, 53, 7), 2.4, 2) for s in (-1, 1)] + [('hidea', ell((0, 64.6, 3.4), (8, 7.4, 8)), {'rough': .16}), ('hidea', cone(48, 62, 13.4, 7.6, 0, .4, .86, 1.2, 8, .5), {'tex': FOLD(8, .18), 'k': .5}), ('hideb', ring((0, 62.4, 4.4), 8, 1), {}), ball('melt', (0, 66.6, 11), (1.9, 1.5, 1.4), {}), seg('tick', (0, 67, 11), (0, 71.6, 11), 1.2), ('wick', cap((0, 72.4, 11), (0, 75.4, 11), 1.3, .3), {})]
    # one arm up and pointing where somebody is to go, the other up to the bar on the shoulder
    P += arm('tick', (-16.4, 49, 0), (-27, 50, 6), (-34, 58, 15), 5.6, 'ash', 3.6, .1) + [seg('ash', (-35, 59.6, 16), (-39, 63.4, 20), 1.3, 1)]
    P += arm('tick', (16.4, 49, 0), (22, 37, 6), (20.6, 51, 14), 5.6, 'ash', 3.6, .1) + [seg('wood', (21.6, 30, 18), (17, 82, 2), 1.7)] + path('iron', [(17, 80, 2), (16.6, 90, 0), (21, 95, 0), (26.6, 92, 1), (27.4, 85.6, 2)], 2, 1) + [seg('iron', (16.6, 88, 0), (9.6, 91.4, 0), 1.7, .6)] + [('tick', ring((21.2 - k*.42, 34 + k*4.7, 16.8 - k*1.45), 2.1, .6), {}) for k in (0, 1, 8, 9)]
    return P, (0, -99, 0), 1
def patternmaker():
    """carved the shape each thing was cast from: thin as lath, a wooden face worn over the one it has, half a person under its arm"""
    P = legs('drab', 'hideb', 34, 4, ((-5.4, 3), (6.6, -1)), 2.9)
    P += [('tick', cap((0, 34, 0), (0, 52, 2), 6.4, 8), {}), ('tick', ell((0, 56, 1.4), (11.4, 4.6, 6)), {}), ('hideb', cut(cone(10, 53, 11.4, 6.6, 0, 2.4, .8, 1.4, 5, .5), box((0, 28, -14), (26, 50, 14))), {**FOLD_O(5, .14), 'rough': .14}), ('hidea', box((0, 29, 10.6), (7.6, 4.2, 1.2), .5), {})]
    for k, (x, m) in enumerate(((-5.4, 'wood'), (-2.6, 'pew'), (.4, 'wood'), (3.2, 'brick'), (5.8, 'pew'))): P += [seg(m, (x, 31, 11.8), (x + (k - 2)*.4, 38 + k % 2*2, 12), .9, .8)]
    hc = (0, 66, 5); P += [seg('pallor', (0, 57, 2), (0, 63, 4), 2.6), ball('hairb', (0, 67, 2.6), (6, 7, 6.2), {'rough': .24}), seg('hairb', (-4.6, 64, 1), (-5.6, 55, 2), 1.9, 1), seg('hairb', (4.6, 64, 1), (5.4, 56, 1), 1.9, 1)]
    P += [('wood', cut(ell((0, 65.6, 6.4), (5.8, 8, 5)), box((0, 66, -6), (12, 20, 10))), {'rough': .05, 'tex': lambda p: -.14*(np.abs((p[..., 0]*.5 + np.sin(p[..., 1]*.4)*.3) % 1 - .5) < .1)}), seg('wood', (0, 67, 11), (0, 63.6, 12.2), .9, 1.3), seg('dark', (-2, 60.6, 10.4), (2, 60.6, 10.4), .6)] + [('dark', ell((s*2.4, 67.4, 10.7), (1.5, 1, 1)), {}) for s in (-1, 1)] + [ball('wick', (2.4, 67.3, 11.3), .6), ('hideb', ring((0, 68.6, 3), 6.3, .7), {})]
    # a carved half-figure held like a parcel: head, shoulder, an arm pegged on
    P += [('wood', cap((-16, 40, 8), (-15, 56, 9), 5.6, 7), {'rough': .05}), ('wood', ell((-15, 67, 9.6), (4.4, 5.6, 4.6)), {'rough': .03}), seg('wood', (-15, 58, 9), (-15, 63, 9.4), 2.2), seg('wood', (-21, 55, 10), (-25, 44, 13), 2.6, 2), ball('brass', (-21, 55.4, 12.6), .9), seg('dark', (-16.6, 67.6, 14), (-13.4, 67.6, 14), .5)] + [('dark', ring((-15.6, 45 + k*7, 8.4), 6.5 + k*.4, .5), {}) for k in range(2)]
    P += arm('tick', (-9.4, 55, 1), (-15, 46, -2), (-12, 42, 15), 2.9, 'pallor', 2.4, .5) + arm('tick', (9.4, 55, 1), (21, 50, 2), (25, 60, 4), 2.9, 'pallor', 2.4, .5)
    P += [seg('wood', (25, 56, 4), (26, 62, 3.6), 1.4), seg('pew', (26, 62, 3.6), (30, 72, -2), 1.7, 1.1), ('wood', box((30, 72, -2), (7.4, 4.4, 4.4), 1.2, (0, 0, -.3)), {'rough': .1}), ('hidea', box((30, 72, -2), (1.6, 4.9, 4.9), .5, (0, 0, -.3)), {})] + [('wood', ell((9 + k*4, 5 + k % 2*3, 9 + k*2), (1.8, .7, 1)), {}) for k in range(4)]
    return P, (0, -99, 0), 1
def twincast(only=0):
    """two poured into one mould by somebody in a hurry, joined from the hip to the shoulder, each leaning to be rid of the other"""
    P = []
    for s, m in ((-1, 'casti'), (1, 'castr')):
        if only and s != only: continue
        o = {'rough': .08, 'k': .5}; X = s*11
        P += [seg(m, (s*6, 30, 0), (s*9, 17, 2), 5.6, 4.8, o), seg(m, (s*9, 17, 2), (s*(11 if s > 0 else 9), 4, 1 - s*3), 4.8, 4.4, o), (m, ell((s*(11.6 if s > 0 else 9.6), 2.8, 3.4 - s*3), (4.4, 3, 6.6)), o), seg(m, (s*1.6, 30, 1), (s*2.6, 5, 3 + s), 4.4, 3.8, o)]
        P += [(m, cap((s*5, 31, 0), (s*9.6, 50, 1), 9, 10.4), o), (m, ell((s*14, 55, 0), (11.4, 6.8, 8.6)), o), (m, ell((s*12, 50, 7.6), (5.4, 4.6, 3.6)), o)]
        P += [('hidea' if s < 0 else 'hideb', cut(cone(11, 38, 14.6, 11, s*7.4, 1.4, .84, 1.4, 5, .5), box((s*8, 24, -13), (26, 30, 11))), {**FOLD_O(5, .2), 'rough': .18}), ('iron', ring((s*9, 36.4, 1), 10.4, 1.5), {}), ('brass', box((s*9, 36.4, 11.4), (2, 1.9, .6), .4), {})]
        P += [(m, ell((s*(13 + 2*(k % 2)), 41 + k*4.2, 8.4), (4.4, .7, 1.4)), o) for k in range(3)] + [seg('rust', (s*(16 + k*3.6), 61 - k*1.6, 1), (s*(17 + k*4.6), 67 - k*2.4, 0), 2, 2.3) for k in range(3)] + [seg('dark', (s*6.6, 54, 9), (s*12, 46, 9.4), .5), seg('dark', (s*12, 46, 9.4), (s*9.4, 40, 10), .5)]
        hc = np.array((s*17.4, 70., 4 + s)); P += [seg(m, (s*13, 57, 1), tuple(hc), 4, 3.8, o), (m, ell(hc, (6, 7.6, 6.2)), {**o, 'tex': P0, 'lit': .1}), (m, ell(hc + (0, -5, 2), (4.4, 3.4, 4)), {**o, 'tex': P0}), seg(m, hc + (0, 1, 5.6), hc + (0, -2, 7), .9, 1.2), ('dark', box(tuple(hc + (0, -5, 5.8)), (2.2, .6, .6), .2), {})] + [('dark', ell(hc + (q*2.5, 1.4, 5.2), (1.6, 1, 1)), {}) for q in (-1, 1)] + [('melt', ell(hc + (q*2.5, 1.3, 5.9), (.8, .5, .5)), {}) for q in (-1, 1)]
        P += [(m, ell(hc + (-s*.6, 7.4, -1), (2.6, 2, 2.6)), o), ('dark', ring(tuple(hc + (0, 4, 0)), 6.1, .4), {})]
        if s < 0: P += arm(m, (-22, 56, 0), (-31, 45, 5), (-29, 32, 16), 5.2, m, 4.2, .1) + [seg('iron', (-29, 14, 20), (-29, 60, 14), 1.7), ('iron', box((-29, 62, 14), (8, 5, 5), 1), {'rough': .12}), ('rust', box((-29, 62, 14), (3, 5.8, 5.8), .6), GRIT)]
        else: P += arm(m, (22, 56, 0), (34, 50, 2), (37, 61, 3), 5.2, m, 4.2, .1) + [seg('iron', (37, 56, 3), (38, 67, 2), 2), ('iron', ell((38.4, 71, 2), (4.6, 6, 4.6)), {'rough': .2}), ('melt', ell((38.4, 72, 6), (1.8, 3, 1)), {})]
    if only:      # one of them, come away: the torn side open from the neck to the hip and running
        m = 'casti' if only < 0 else 'castr'; x = only*3
        P = [(k, (lambda p, d=d: d(p + np.array((only*11., 0, 0)))), o) for k, d, o in P]; e = -only
        return P + path('melt', [(e*9, 59, 6.6), (e*11.4, 51, 7.6), (e*9.6, 43, 8.6), (e*11, 34, 6), (e*8, 27, 5)], 2.6, 1.7) + path('melt', [(e*13, 57, -1), (e*13.6, 47, 0), (e*12.4, 37, 0)], 2.8, 2) + path('rust', [(e*10.6, 61, 2), (e*13.4, 53, 4.6), (e*12, 42, 5.4), (e*12.4, 32, 2.6)], 2.6, 1.9, GRIT) + [seg(m, (e*11, 55, 1), (e*18, 58, 3), 2.8, 1), seg(m, (e*11, 45, 2), (e*17, 43, 4), 2.6, .9), seg(m, (e*10, 34, 1), (e*15, 31, 2), 2.4, .9)], (e*8, 42, 12), 26
    # the seam they share: never ground off, and still moving
    P += path('melt', [(0, 58, 7.4), (1.4, 50, 10), (-1, 42, 10.4), (.8, 34, 10), (0, 27, 7)], 1.5, 1.1) + path('rust', [(-1.4, 60, 4), (3, 56, 8.6), (-3, 47, 10.4), (2.4, 38, 10.6), (-2, 29, 9)], 2, 1.4, GRIT) + [seg('castr', (-2, 52, 7), (8, 56, 7.6), 3, 3.4), seg('casti', (2, 40, 8), (-8, 36, 7.6), 3, 3.4)]
    return P, (0, 42, 14), 26
H.FIGS.clear(); H.FIGS.update({'mg_karn_knocker': (knocker, 92, 142, 44, 134, (255, 206, 120)), 'mg_karn_tilter': (tilter, 122, 104, 61, 96, (255, 150, 70)), 'mg_karn_forewoman': (forewoman, 96, 146, 46, 136, (255, 150, 70)),
  'mg_karn_renttaker': (renttaker, 80, 104, 42, 96, (255, 206, 120)), 'mg_karn_gaffer': (gaffer, 92, 104, 48, 96, (255, 206, 120)), 'mg_karn_patternmaker': (patternmaker, 74, 100, 36, 92, (255, 206, 120)), 'mg_karn_twincast': (twincast, 96, 96, 48, 88, (255, 150, 70)),
  'mg_karn_twinpale': (lambda: twincast(-1), 76, 96, 42, 88, (255, 150, 70)), 'mg_karn_twinred': (lambda: twincast(1), 76, 96, 34, 88, (255, 150, 70))})
if __name__ == '__main__': H.main()
