"""python3 tools/art/crucible.py [--look out.png] [names]: the people of the Crucible Under Karn, modelled as hard455.py
models its own. Going down there is less of a person in each: the Kept still have a face, a Casting has one they were
given, a Blank has none. Four bodies a kind (v 0 to 3), so no two that stand together are the same one."""
import numpy as np
import hard455 as H
from hard455 import cap, ell, box, cone, ring, cut, rot, chain, noise, FOLD, ROWS
from hard456 import path, P0
H.RAMPS.update({
 'ash': ['#e6d8cc', '#c2aea6', '#988480', '#6e5e64', '#4c424e', '#322c3a'], 'pallor': ['#e8dccc', '#c8b0a0', '#a08478', '#785e60', '#54424c', '#362c38'],
 'drab': ['#a8a48c', '#848068', '#646050', '#48463f', '#333236', '#23222b'], 'slate': ['#98a8b8', '#72829a', '#54627c', '#3c4860', '#2a3246', '#1d2232'],
 'brick': ['#cc8468', '#a45e4c', '#7a4240', '#563038', '#3a222e', '#271824'], 'moss': ['#a4a86c', '#7c8450', '#5a6240', '#404636', '#2d312e', '#1f2126'],
 'plum': ['#b48ca4', '#8c667e', '#684a62', '#4a344a', '#332436', '#221926'], 'tick': ['#f0e6d4', '#d0c2b0', '#a8988c', '#7c6e6c', '#564c54', '#3a343f'],
 'hidea': ['#c89868', '#a07048', '#785036', '#54382e', '#3a2828', '#271c22'], 'hideb': ['#8a7a70', '#6a5a56', '#4e4244', '#382f36', '#28222a', '#1c1821'],
 'casti': ['#c8d0dc', '#98a4b4', '#707c90', '#50586c', '#383d50', '#262938'], 'castr': ['#d0a48c', '#a4786a', '#785654', '#563f46', '#3c2e39', '#28202b'],
 'pew': ['#ffffff', '#dce6ea', '#aebec8', '#8092a2', '#5a687c', '#3e475c'], 'wick': ['#fffdf0', '#fff0b0', '#ffd670', '#eea040', '#b46a34', '#74402c'],
 'melt': ['#fffdf4', '#fff3b4', '#ffcf62', '#fc9438', '#d8542c', '#8a2c2c'], 'hairb': ['#8c7264', '#6a5450', '#4e3e42', '#3a2f38', '#29222c', '#1c1822'],
 'hairg': ['#eceae8', '#c8c4c6', '#9c98a2', '#706e7e', '#4e4c5e', '#343344'], 'hairr': ['#e09868', '#b86c48', '#8c4c3c', '#623638', '#42262e', '#2b1a25'],
 'wood': ['#c8a47c', '#9c7858', '#745644', '#533e38', '#392c30', '#261f26'], 'ember2': ['#fffdf4', '#fff3b4', '#ffcf62', '#fc9438', '#d8542c', '#8a2c2c'], 'dark': ['#4a4250', '#383240', '#2a2632', '#201d28', '#181620', '#121018']})
H.RAMPS['amber'] = ['#fff2b8', '#ffd878', '#f8b044', '#dc8430', '#a45a2c', '#6a3a2a']; H.RAMPS['pew'] = ['#f4f8fa', '#b8c6d2', '#7e8c9e', '#566276', '#3a4358', '#272d40']
H.GLOW |= {'wick', 'melt', 'amber'}
HAIR = ['hairb', 'hairg', 'hairr', 'hairb']; GRIT = {'rough': .24, 'k': .5}
def seg(m, a, b, r0, r1=None, o=None): return (m, cap(a, b, r0, r0 if r1 is None else r1), o or {})
def ball(m, c, r, o=None): return (m, ell(c, (r, r, r) if np.isscalar(r) else r), o or {})
def legs(m, boot, hip=23, w=4.4, st=((-6.4, 1), (6.4, 3.4)), r=3.6, cuff=None):
    P = []
    for s, (x, z) in zip((-1, 1), st):
        P += [seg(m, (s*w, hip, 0), ((s*w + x)/2 + s*.8, 13, z*.6 + 2), r, r*.84), seg(m, ((s*w + x)/2 + s*.8, 13, z*.6 + 2), (x, 5, z - .6), r*.84, r*.7), (boot, ell((x*1.03, 2.3, z + 1.6), (3, 2.5, 4.9)), {}), seg(boot, (x, 3, z - .8), (x, 7, z - .6), 2.9, 3)]
        if cuff: P.append((cuff, ring((x, 8, z - .5), 2.8, .9), {}))
    return P
def arm(m, sh, el, ha, r=3.4, skin='pallor', hand=2.6, sleeve=1.):
    """sleeve 1 to the wrist, 0 rolled to the shoulder"""
    P = [seg(m, sh, el, r*1.12, r)]
    if sleeve >= 1: P += [seg(m, el, ha, r, r*.86)]
    else: P += [seg(skin, el, ha, r*.82, r*.68), (m, ring(np.array(el) + (np.array(ha) - np.array(el))*.12, r*.8, 1.2), {})]
    return P + [ball(skin, np.array(ha) + N3(np.array(ha) - np.array(el))*1.8, hand)]
def N3(a): return a/max(1e-6, np.linalg.norm(a))
def head(c, skin='pallor', r=5, eyes='dark', nose=1, jaw=0, lean=0):
    x, y, z = c
    P = [ball(skin, c, (r*.9, r*1.1, r*.98)), ball(skin, (x, y - r*.72, z + r*.24), (r*.62 + jaw, r*.58, r*.68)), seg(skin, (x, y - r*.8, z - 1.4), (x, y - r*1.75, z - 2.4), r*.56)]
    if nose: P.append(seg(skin, (x, y + .2, z + r*.9), (x, y - 1.4, z + r*1.14), .7, 1))
    if eyes: P += [ball('dark', (x + s*r*.38, y + r*.08, z + r*.84), (1.15, .95, .9)) for s in (-1, 1)] + [ball(eyes, (x + s*r*.38, y + r*.08, z + r*1.0), (.6, .55, .5)) for s in (-1, 1) if eyes != 'dark']
    return P
def flatcap(c, m, r=5.4): x, y, z = c; return [(m, ell((x, y, z), (r*1.12, r*.52, r*1.16)), {'rough': .16}), (m, ell((x, y - r*.3, z + r*.95), (r*.78, .9, r*.5)), {})]
def scarfhead(c, m, r=5): x, y, z = c; return [(m, cut(ell((x, y + .8, z - .8), (r*1.16, r*1.3, r*1.18)), box((x, y - 1.4, z + r*1.2), (r*.84, r*1.02, r*.9), 1.4)), FOLD_O(5, .12)), seg(m, (x, y - r*1.12, z + r*.42), (x - 1.6, y - r*1.9, z + r*.9), 1.7, .9)]
def FOLD_O(k, a=.16, ph=0): return {'tex': FOLD(k, a, ph), 'rough': .1}
def hood(c, m, r=5.6): x, y, z = c; return [(m, cut(ell((x, y + .6, z - .6), (r*1.18, r*1.34, r*1.2)), ell((x, y - .6, z + r*1.26), (r*.78, r*.96, r*.8))), FOLD_O(6, .12)), (m, cone(y - r*1.9, y - r*.7, r*1.7, r*1.04, x, z - .8, .86, .6, 7), FOLD_O(7, .14))]
def beard(c, m, r=5, l=6): x, y, z = c; return [(m, cap((x, y - r*.62, z + r*.62), (x, y - r*.7 - l, z + r*.9), r*.62, r*.24), {'rough': .3, 'k': .8}), seg(m, (x - 2, y - r*.36, z + r*.98), (x + 2, y - r*.36, z + r*.98), .9)]
def chit(c, a=0): return [('brass', box(c, (1.7, 2.1, .6), .4, (0, a, 0)), {}), ('dark', box((c[0], c[1], c[2] + .6), (.9, .4, .3), .1, (0, a, 0)), {})]
# ---- the eight
def kept(v=0):
    """a hand of the works: leather to the shin, sleeves up, the long tongs that hold a thing still for the rest"""
    skin, shirt, hat = [('pallor', 'slate', 'drab'), ('ash', 'tick', 'brick'), ('pallor', 'moss', 'slate'), ('ash', 'brick', 'moss')][v]; w = [1, 1.1, .92, 1.04][v]; up = [0, -1.4, 1.6, .6][v]; hc = (0, 49 + up, 3.4 + (v == 1)*1.4)
    P = legs('drab' if v != 2 else 'hideb', 'dark', st=((-6.6, 0), (7, 4)) if v % 2 else ((-7, 4), (6.4, -.6)), cuff='hidea' if v == 1 else None)
    P += [(shirt, cap((0, 24, 0), (0, 37, .8), 7.4*w, 9.2*w), {}), (shirt, ell((0, 40 + up*.4, 0), (11.2*w, 4.8, 6.8)), {}), ('hidea' if v != 3 else 'hideb', cut(cone(7, 39, 10*w, 7.4*w, 0, 2.2, .84, 1.4, 5, .8), box((0, 20, -12), (24, 40, 11))), {**FOLD_O(4, .12), 'rough': .24}),
      ('hideb', ring((0, 26, .8), 8*w, 1.1), {}), seg('hideb', (-4.6, 38, 8), (-5.4, 43 + up*.4, 1), .9), seg('hideb', (4.6, 38, 8), (5.4, 43 + up*.4, 1), .9), ('hidea' if v != 3 else 'hideb', box((-3.4, 21, 9.6), (3, 2.8, .8), .5), {}), ('iron', cap((-4.4, 23, 10.4), (-4.4, 27, 10.4), .5), {})]
    P += head(hc, skin, eyes='glim' if v == 9 else 'dark') + chit((5.2*w, 33, 9.2))
    P += [(['brick', 'drab', 'plum', 'slate'][v], ring((0, 43 + up, 2), 4.6, 1.8), {'rough': .2}), seg(['brick', 'drab', 'plum', 'slate'][v], (2, 42 + up, 6), (3.4, 35, 9.4), 1.7, 1)]
    if v == 0: P += flatcap((0, 53.6 + up, 2.6), hat)
    elif v == 1: P += beard(hc, 'hairg', l=5) + [ball('hairg', (0, 52 + up, .6), (4.9, 3.4, 5.2), {'rough': .3}), ball(skin, (0, 53.4 + up, 3), (4, 2.6, 4)), seg('hideb', (-5, 51 + up, 3), (5, 51 + up, 3), .5)]
    elif v == 2: P += scarfhead((0, 49 + up, 3.4), 'brick')
    else: P += [ball('hairr', (0, 52.4 + up, 1.6), (5.4, 3.8, 5.6), {'rough': .34, 'k': .8}), seg('hairr', (0, 52 + up, -3), (0, 42, -6), 2.3, 1)]
    P += arm(shirt, (-9.6*w, 40 + up*.4, 0), (-13.6, 30.6, 3), (-5.4, 27, 13), 3.3, skin, sleeve=.1) + arm(shirt, (9.6*w, 40 + up*.4, 0), (14.8, 31.6, 1.6), (12, 30, 12.6), 3.3, skin, sleeve=.1)
    if v == 3: P += [('hidea', cap((11.8, 30.6, 11), (13.6, 31, 5), 3.3, 3.6), {}), ball('hidea', (11.6, 30, 14.2), 3.2)]
    # the tongs: two long reins crossed at the rivet, jaws high
    a, b, piv, tp = np.array((-6, 25.6, 15)), np.array((12, 27, 15.4)), np.array((14.4, 41, 15.6)), np.array((19, 59 + up, 15))
    P += [seg('iron', a + (4, 0, 0), piv, 1.05), seg('iron', b, piv, 1.05), ball('rust', piv, (1.9, 1.9, 1.6))] + path('iron', [piv, piv + (-.6, 6, 0), tp + (-4.6, -7, 0), tp + (-5, -1.6, 0), tp + (-1.4, 1.6, 0)], 1.35, .8) + path('iron', [piv, piv + (3, 5, 0), tp + (3, -9, 0), tp + (4.2, -3, 0), tp + (1.2, 1.6, 0)], 1.35, .8)
    return P, (0, -99, 0), 1
def lodger(v=0):
    """whoever was at home when the door went: braces and stockinged feet, and what stood nearest the door"""
    skin = ['ash', 'pallor', 'pallor', 'ash'][v]; hc = (0, [48, 46, 47, 45][v], 4); y = hc[1]
    if v in (0, 2):
        P = legs(['drab', 0, 'brick'][v], 'tick' if v == 0 else 'hideb', st=((-7, 3), (6, -2)), r=3.3)
        P += [('tick', cap((0, 24, 0), (0, 37, 1.6), 7, 8.2), {'tex': lambda p: -.1*(np.abs((p[..., 0]*.34) % 1 - .5) > .32)}), ('tick', ell((0, 39, 1), (10, 4.4, 6.2)), {}), (['drab', 0, 'brick'][v], cone(20, 29, 8.4, 7.8, 0, .4, .84, .6, 5), {})]
        P += [seg(['brick', 0, 'hidea'][v], (s*3.6, 28, 7.4), (s*5.2, 41, 5.6), .95) for s in (-1, 1)] + [seg(['brick', 0, 'hidea'][v], (s*4, 28, -6), (s*5, 41, -4.6), .95) for s in (-1, 1)]
    else:
        g = {1: 'plum', 3: 'slate'}[v]
        P = [('hideb', ell((-5, 2.2, 5), (2.8, 2.3, 4.4)), {}), ('hideb', ell((6, 2.2, 2), (2.8, 2.3, 4.4)), {}), (g, cone(3.6, 26, 11.6, 6.4, 0, 0, .86, 1.6, 8, 1), {'tex': FOLD(8, .15), 'k': .4}), (g, cap((0, 25, 0), (0, 37, 2), 6.4, 7.6), {}), ('tick', cut(cone(6, 26, 10.6, 6.4, 0, 1.8, .88, 1.2, 6, .8), box((0, 16, -10), (24, 30, 10))), {'tex': FOLD(6, .1)}), ('tick', ring((0, 26, .6), 6.8, 1.1), {})]
        P += [({1: 'moss', 3: 'brick'}[v], cone(28, 42, 11.4, 5.6, 0, 1.2, .8, 1.4, 6, 1.8), {'tex': FOLD(7, .16), 'rough': .2})]
    P += head(hc, skin)
    if v == 0: P += [ball('hairb', (0, y + 3, 1.6), (5.4, 3.8, 5.6), {'rough': .4, 'k': .9}), seg('hairb', (-4, y + 3, 1), (-8.2, y + 4.4, 0), 1.7, .5), seg('hairb', (1.4, y + 5.4, 1), (4.4, y + 8.4, -1), 1.9, .5), seg('hairb', (4, y + 2.4, 1), (7.4, y + 3, 0), 1.5, .5)] + [seg('hairb', (-2, y - 2, 9), (2, y - 2, 9), .9)]
    elif v == 1: P += scarfhead(hc, 'brick')
    elif v == 2: P += [('tick', cone(y + 2, y + 10, 5.4, 2.4, 0, 2.4, 1, .4, 5), {}), seg('tick', (0, y + 10, 2.4), (7, y + 5, 1), 2.2, 1), ball('brick', (7.6, y + 3.8, 1), 1.7)] + beard(hc, 'hairg', l=4)
    else: P += [ball('hairg', (0, y + 2.6, 1), (5.3, 4, 5.6), {'rough': .3}), ball('hairg', (0, y + 7, -2.4), 3, {'rough': .3})]
    sl = {0: 'tick', 1: 'plum', 2: 'tick', 3: 'slate'}[v]; P += arm(sl, (-9, 38.6, 1), (-14, 30, 4), (-9.6, 31, 13), 3, skin, 2.4, sleeve=.1 if v < 2 else 1) + arm(sl, (9, 38.6, 1), (14.6, 32, 3), (15.4, 39, 11), 3, skin, 2.4, sleeve=.1 if v < 2 else 1)
    # the off hand: a pan's lid, a chair, a drawer front, a tray
    if v == 0: P += [('iron', ell((-9, 31, 16.4), (8.2, 8.2, 1.7)), {}), ('rust', ring((-9, 31, 16.8), 7.6, .8, (1.5708, 0, 0)), {}), ball('wood', (-9, 31, 18.8), 1.7)]
    elif v == 1: P += [('wood', box((-10, 31, 16), (7, 1.1, 5.4), .4, (1.35, .1, 0)), {'tex': ROWS(.4, .16)})] + [seg('wood', (-10 + a, 31 + b, 16.6), (-11 + a*1.4, 31 + b*1.3, 25), .95) for a, b in ((-5.6, 5), (5.6, 5), (-5.6, -5), (5.6, -5))]
    elif v == 2: P += [('wood', box((-10, 30.6, 16), (8.6, 6, 1.4), .7, (0, .16, .1)), {'tex': ROWS(.36, .2)}), ball('brass', (-10, 30.6, 18.2), 1.2), ('wood', box((-10, 30.6, 13), (7.6, 5, 2.6), .5, (0, .16, .1)), {})]
    else: P += [('iron', ell((-10, 31, 16), (8.8, 6.4, 1.2)), {}), ('brass', ring((-10, 31, 16.4), 6.4, .6, (1.5708, 0, 0)), {})]
    # and what they swing
    if v in (0, 3): P += [seg('wood', (15.6, 33, 12), (17, 53, 10), 1.2), ('iron', box((17.6, 59, 9.4), (4.4, 6.4, 1), .9, (-.1, 0, -.06)), {}), seg('wood', (13.6, 32.4, 12), (17.6, 32.8, 12), 1)] if v == 0 else [seg('iron', (15.4, 34, 12), (17, 60, 9.6), 1), seg('iron', (17, 60, 9.6), (20.4, 58, 9.8), .9, .4), ('brass', ring((15.3, 32.8, 12.2), 1.7, .7, (1.57, 0, 0)), {})]
    elif v == 1: P += [seg('wood', (15.6, 37, 12), (16.6, 52, 10), 2.3, 2.5), seg('wood', (15.5, 33.6, 12.4), (15.6, 37, 12), 1), seg('wood', (16.6, 52, 10), (16.9, 55.4, 9.6), 1.1)]
    else: P += [seg('wood', (15.4, 33, 12.4), (17, 57, 9.8), 1.5, 2.1), seg('iron', (16.8, 52, 10), (20.6, 54.6, 11), .5), seg('iron', (16.9, 55, 10), (13.6, 57.6, 11), .5), seg('iron', (17, 56, 10), (17.4, 57.4, 14), .5)]
    return P, (0, -99, 0), 1
def caller(v=0):
    """who wakes the stair: a long coat, a hat with a stub of candle, and a length of rail to beat"""
    coat, hat = [('slate', 'hideb'), ('moss', 'brick'), ('plum', 'slate'), ('hideb', 'drab')][v]; up = [2, -2, 0, 3][v]; y = 53 + up; hc = (0, y, 3.4)
    P = legs('drab', 'dark', 24, 3.8, ((-6, 3.6), (6.6, -1)), 3)
    P += [(coat, cut(cone(8, 30, 11.4, 6.6, 0, -.6, .82, 1.8, 7, 1.6), box((0, 14, 14), (2.4, 15, 9))), {'tex': FOLD(7, .16), 'k': .4}), (coat, cap((0, 28, 0), (0, 41 + up, 1), 6.6, 7.6), {}), (coat, ell((0, 44 + up, .4), (10, 4, 6)), {}), (coat, cone(43 + up, 48 + up, 6.6, 5, 0, 1, .92, .6, 5), {})]
    P += [ball('brass', (1.6, h, 8.4), .9) for h in (30, 35, 40)] + [seg('dark', (-8, 44 + up, 5), (7, 29, 7.4), .9)] + head(hc, 'pallor' if v % 2 else 'ash', 4.7) + [(['brick', 'drab', 'moss', 'plum'][v], ring((0, 47.6 + up, 2.6), 4.6, 1.7), {})]
    if v in (0, 2): P += [(hat, cone(y + 3, y + 11 + v, 5.4, 4.8, 0, 2.4, 1, .3, 5), {'rough': .2}), (hat, ell((0, y + 3.2, 2.6), (8.2, 1.1, 8.4)), {}), ('dark', ring((0, y + 4.6, 2.4), 5.2, .8), {})]
    else: P += flatcap((0, y + 4, 2.6), hat, 5) + [('hideb', ring((0, y + 2.6, 2.8), 5, .8), {})]
    ct = (0, y + (9.4 if v in (0, 2) else 5.4), 7.6 if v % 2 == 0 else 8.2); P += [seg('tick', ct, (ct[0], ct[1] + 3.4, ct[2]), 1.2), seg('tick', (ct[0] - 1, ct[1] + .6, ct[2] + .5), (ct[0] - 1.2, ct[1] - 2, ct[2] + .6), .6), ('wick', cap((ct[0], ct[1] + 5, ct[2]), (ct[0], ct[1] + 8, ct[2]), 1.4, .4), {})]
    if v == 1: P += beard(hc, 'hairb', 4.7, 7)
    # the rail held up by its cord, the hammer drawn back
    P += arm(coat, (-9, 43 + up, 0), (-15, 40, 6), (-13, 48, 14), 3, 'hidea', 2.4) + arm(coat, (9, 43 + up, 0), (15.6, 38, 2), (18, 45, 10), 3, 'hidea', 2.4)
    P += [seg('wood', (-13, 51, 16), (-13, 45, 16), .5), ('iron', box((-13, 33, 16.4), (2.1, 11, 1), .4, (0, .3, .05)), {}), ('iron', box((-13, 33, 16.4), (.7, 11, 2.2), .3, (0, .3, .05)), {}), ('rust', box((-12.8, 25, 16.4), (2.3, 2.6, 1.6), .4, (0, .3, .05)), GRIT)]
    P += [seg('wood', (18.4, 43, 12.6), (14.6, 56, 13), 1), ('iron', box((14.2, 57.4, 13), (4.4, 2, 2), .6, (0, 0, .28)), {})]
    return P, (ct[0], ct[1] + 6, ct[2] + 3), 15
def lampman(v=0):
    """the yoke of lamps that goes from landing to landing: where it stands the hurt get up again"""
    g, sh = [('plum', 'tick'), ('drab', 'brick'), ('slate', 'moss'), ('brick', 'slate')][v]; y = [47, 49, 46, 48][v]; hc = (0, y, 5)
    P = [('hideb', ell((-4.6, 2.2, 5), (2.8, 2.3, 4.4)), {}), ('hideb', ell((5.6, 2.2, 1.6), (2.8, 2.3, 4.4)), {}), (g, cone(3.2, 27, 12, 6.8, 0, 0, .86, 1.7, 8, 1), {'tex': FOLD(8, .16), 'k': .4}), (g, cap((0, 26, 0), (0, 38, 2.4), 6.8, 8), {}), (sh, cone(24, 42, 12.4, 6, 0, 1.4, .82, 1.8, 7, 2), {'tex': FOLD(7, .16), 'rough': .2}), (sh, seg('x', (-4, 38, 9), (3, 27, 10.6), 2, 1)[1], {})]
    P += head(hc, 'pallor' if v % 2 else 'ash') + (hood(hc, sh, 5.2) if v in (0, 3) else scarfhead(hc, 'tick') if v == 2 else flatcap((0, y + 4.4, 4), 'slate') + beard(hc, 'hairg', l=9))
    # yoke across the shoulders, three lamps, the tall one in front
    P += path('wood', [(-22, 45, -2), (-11, 46.4, -3.4), (0, 45.6, -4), (11, 46.4, -3.4), (20, 45, -2)], 1.6, 1.6) + arm(sh, (-8.4, 38.6, 1.6), (-14, 34, 4), (-15.4, 42, 4), 3, 'pallor', 2.3) + arm(sh, (8.4, 38.6, 1.6), (13, 32, 4), (13.4, 33, 12.6), 3, 'pallor', 2.4)
    def lamp(x, y0, z, k=1.): return [seg('iron', (x, y0 + 10*k, z), (x, y0 + 14*k, z), .5), ('iron', cone(y0 + 7.6*k, y0 + 10*k, 3.7*k, 1.1*k, x, z, 1), {}), ('amber', cap((x, y0 + 2*k, z), (x, y0 + 6.4*k, z), 3.1*k), {}), ('wick', cap((x, y0 + 3*k, z + 2.6*k), (x, y0 + 5*k, z + 2.6*k), 1.2*k), {}), ('iron', cone(y0, y0 + 1.4*k, 3.4*k, 3.4*k, x, z, 1), {})] + [seg('iron', (x + np.cos(a)*3.1*k, y0, z + np.sin(a)*3.1*k), (x + np.cos(a)*3.1*k, y0 + 8*k, z + np.sin(a)*3.1*k), .42) for a in (.5, 1.57, 2.64, 4.7)]
    P += lamp(-21.6, 22 + (v % 2)*2, -1.6, 1.45) + [seg('iron', (-21.6, 40, -1.6), (-21.6, 45, -2), .4)] + lamp(20.6, 23 + (v == 2)*2, -1.6, 1.3) + [seg('iron', (20.6, 40, -1.6), (20.6, 45, -2), .4)]
    P += [seg('wood', (13.6, 2, 14), (14.4, 56, 13.4), 1.25), seg('iron', (14.4, 56, 13.4), (14.4, 57.6, 13.4), 2, 2.6)] + lamp(14.4, 57.6, 13.4, 1.3)
    return P, (14.4, 62, 14), 24
def chainer(v=0):
    """a slinger off the hoists: more harness than man, the chain wound on him and the hook swung low"""
    skin, vest = [('pallor', 'hideb'), ('ash', 'hidea'), ('pallor', 'slate'), ('ash', 'brick')][v]; w = [1.12, 1.24, 1.06, 1.18][v]; y = [50, 48, 52, 49][v]; hc = (0, y, 5)
    P = legs('drab' if v % 2 else 'slate', 'dark', 24, 5, ((-9, 4), (8.4, -1)) if v % 2 else ((-8.4, -1), (9, 4)), 4.1, 'iron')
    P += [(['drab', 'slate'][v] if v < 2 else vest, cap((0, 25, 0), (0, 37, 1.6), 8*w, 10.4*w), {}), (['drab', 'slate'][v] if v < 2 else vest, ell((0, 41, .6), (13.4*w, 5.8, 8)), {}), (vest, cone(20, 29, 9.6*w, 8.6*w, 0, .4, .86, .7, 5), {}), ('hidea', ring((0, 28, .8), 9*w, 1.7), {}), ('iron', ring((0, 28, 10.4*w), 2.6, .9, (1.57, 0, 0)), {})]
    P += [seg('hidea', (s*8.6*w, 45, 4), (0, 34, 10.8*w), 1.7) for s in (-1, 1)] + [('iron', ring((0, 34, 11.4*w), 2.2, .9, (1.57, 0, 0)), {}), seg('hidea', (0, 34, 10.8*w), (0, 28, 10*w), 1.6)] + [seg('hidea', (s*8.6*w, 45, -4), (0, 30, -9), 1.7) for s in (-1, 1)]
    P += head(hc, skin, 4.8, jaw=.7)
    if v == 0: P += [('iron', cut(ell((0, y + 3.4, 3.6), (5.8, 4.6, 6)), box((0, y - 1.6, 4), (9, 4, 12))), {}), ('iron', ell((0, y + 2.6, 3.6), (7, .8, 7.4)), {})] + [seg('dark', (0, y + 7.4, 1), (0, y + 7.4, 7), .8)]
    elif v == 1: P += beard(hc, 'hairr', 4.8, 9) + [ball('hairr', (0, y + 1, 1), (5.2, 3.4, 5.2), GRIT)]
    elif v == 2: P += [('hidea', cut(ell((0, y + .8, 4.4), (5.7, 6.4, 5.9)), box((0, y - 2, 11), (3.6, 5, 5), 1)), {'tex': ROWS(.3, .12)}), ('brass', ring((-2, y + .4, 9.6), 1.6, .6, (1.57, 0, 0)), {}), ('brass', ring((2, y + .4, 9.6), 1.6, .6, (1.57, 0, 0)), {})]
    else: P += scarfhead(hc, 'drab', 4.8)
    P += arm(vest, (-12*w, 42, 0), (-18*w, 32, 3), (-15, 24, 11), 4, skin, 3, .7) + arm(vest, (12*w, 42, 0), (19*w, 34, 2), (18, 37, 13), 4, skin, 3, .7) + [('iron', ring((-16*w, 27.6, 7.4), 3.3, 1.1, (.8, 0, .2)), {}), ('iron', ring((18.4*w, 35.4, 7.6), 3.3, 1.1, (1.2, 0, 0)), {})]
    # wound shoulder to hip, then from hand to hand, then the hook
    for k in range(2): P += [('iron', ring((0, 36 + k*2.4, 0), 12.4*w + k*.4, 1.15, (.06*k, 0, .66)), {'tex': lambda p: .3*np.sign(np.sin(np.arctan2(p[..., 2], p[..., 0])*17)), 'rough': .04})]
    P += chain((18, 34, 15), (-14, 22, 14), 13, 1.35, 4) + chain((18, 40, 15), (25, 52, 13), 5, 1.35, -.6) + path('iron', [(25.4, 53, 13), (26, 58, 13), (29.6, 60.6, 13), (33, 58, 13), (32.6, 53, 13), (30, 51.4, 13)], 1.9, .7) + [('rust', ring((25.2, 52, 13), 1.9, .9, (1.57, 0, 0)), {})] + chain((-15, 21, 14), (-17, 4, 15), 7, 1.35, 0)
    return P, (0, -99, 0), 1
def ladler(v=0):
    """a pourer: hides to the floor, smoked glass for a face, and what is in the ladle never sets"""
    h, a = [('hidea', 'hideb'), ('hideb', 'hidea'), ('casti', 'hideb'), ('castr', 'hidea')][v]; y = [50, 48, 51, 49][v]; hc = (0, y, 4)
    P = [('dark', ell((-6, 2.6, 5), (3.6, 2.7, 5.6)), {}), ('dark', ell((7.4, 2.6, 1.6), (3.6, 2.7, 5.6)), {}), (h, cone(14, 27, 11, 8.4, 0, 0, .84, 1.2, 5, .8), {'tex': FOLD(5, .13), 'k': .36, 'rough': .2}), ('dark', cap((-6, 4, 0), (-5, 17, 0), 3.8, 4.4), {}), ('dark', cap((7.4, 4, -2), (5.4, 17, 0), 3.8, 4.4), {}), ('iron', ring((-6, 11, 0), 4, .8), {}), ('iron', ring((6.6, 11, -1.2), 4, .8), {}), (h, cap((0, 26, 0), (0, 39, 1), 8.4, 10), {}), (h, ell((0, 42, .4), (12.4, 5, 7.4)), {}), (a, cut(cone(11, 43, 10.4, 8, 0, 2.6, .86, 1, 4, .7), box((0, 24, -11), (24, 40, 11))), {'tex': FOLD(3, .1), 'rough': .3, 'k': .4}), ('hideb', ring((0, 27, 1), 9.2, 1.2), {})]
    P += [(a, ell((s*11.6, 43.6, 0), (5.4, 4, 6.4)), {'rough': .2}) for s in (-1, 1)]
    # the hood and its window
    P += [(h, cut(cap((0, y - 5, 2.6), (0, y + 2.4, 2.8), 7, 6.6), box((0, y + .6, 11), (4.6, 3.2, 4.6), .8)), {'rough': .16}), ('dark', box((0, y + .6, 7.4), (4.9, 3.4, 1), .6), {}), ('melt', box((-1.4, y + 1.4, 8.5), (1.8, .5, .3), .2), {}), ('melt', box((2.4, y - .6, 8.5), (.8, .4, .3), .2), {}), ('iron', cut(box((0, y + .6, 8.6), (5.6, 4.2, .7), .8), box((0, y + .6, 8.6), (4.4, 3, 4), .5)), {}), (h, cone(y - 13, y - 5, 10.6, 6.6, 0, 1.6, .86, .8, 6), {'tex': FOLD(6, .1)})]
    if v % 2: P += [seg('iron', (0, y + 8, 2), (0, y + 11.4, 1), 1.4), ('iron', ring((0, y + 12.6, 1), 1.6, .6, (1.57, 0, 0)), {})]
    else: P += [(h, cone(y + 4, y + 7, 9.4, 5.4, 0, 2.6, 1, .4, 5), {})]
    P += arm(h, (-11, 41, 0), (-15.6, 31, 4), (-6, 27, 15), 4, a, 3.6) + arm(h, (11, 41, 0), (17.4, 32, 4), (14, 33, 15), 4, a, 3.6)
    # the ladle: shaft across both hands, the bowl out in front, full
    ex = [0, 6, -3, 3][v]; b = np.array((25., 38. + ex, 21.)); R9 = rot(-.75, 0, .18)
    P += [seg('iron', (-15, 24, 15), tuple(b + (-6, -1, -2)), 1.3), seg('wood', (-16, 23.6, 15), (-23, 21, 14), 1.9)] + [('iron', lambda p: cut(ell((0, 0, 0), (8.4, 8.4, 8.4)), box((0, 10, 0), (12, 9.6, 12)))((p - b) @ R9.T), {}), ('melt', lambda p: ell((0, -.2, 0), (7.2, 1.5, 7.2))((p - b) @ R9.T), {}), ('rust', lambda p: ring((0, .4, 0), 8, 1.1)((p - b) @ R9.T), {})] + path('melt', [tuple(b + (6, -4, 7)), tuple(b + (6.6, -11, 7.4)), tuple(b + (6.4, -16, 7.4))], 1.1, .5) + [ball('melt', tuple(b + (6.6, -21, 7.4)), 1.3)]
    return P, (27, 44 + ex, 26), 30
def casting(v=0):
    """poured, not born: the same worker each time, seams down the sides, the stub of the pour left on, and one fault"""
    m = ['casti', 'castr', 'casti', 'castr'][v]; hot = v != 3; o = {'rough': .1, 'k': .7}
    P = [(m, cap((-5, 24, 0), (-6.6, 13, 1), 4.4, 3.9), o), (m, cap((-6.6, 13, 1), (-6.8, 4, 0), 3.9, 3.7), o), (m, cap((5, 24, 0), (6.6, 13, 1), 4.4, 3.9), o), (m, cap((6.6, 13, 1), (6.8, 4, 0), 3.9, 3.7), o), (m, ell((-7, 2.6, 2.4), (4, 2.8, 5.8)), o), (m, ell((7, 2.6, 2.4), (4, 2.8, 5.8)), o),
      (m, cap((0, 26, 0), (0, 38, 0), 9, 11.4), o), (m, ell((0, 41.6, 0), (15.4, 6.4, 8.2)), o), (m, cut(cone(10, 38, 10.6, 9, 0, 1.6, .88, 0, 4), box((0, 22, -11), (24, 40, 11))), {'tex': lambda p: -.16*(np.abs(p[..., 1] - 27) < 1.1), **o}), (m, ring((0, 27, .6), 9.8, 1.3), o)]
    hd = (0, 51, 1.4); P += [(m, ell(hd, (5.4, 6.6, 6)), o), (m, cap((0, 46, .6), (0, 43, 0), 4, 5), o), (m, ell((0, 57, .6), (5.9, 2.2, 6.3)), o), (m, ell((0, 56, 6.4), (3.8, .8, 2.4)), o)]      # (cap and all, in one piece)
    if v != 3: P += [('dark', ell((s*2, 51.4, 7), (1.3, .8, 1)), {}) for s in (-1, 1)] + [(m, cap((0, 52.4, 7), (0, 50, 8), .9, 1.4), o), (m, ell((0, 47.6, 5.4), (2.6, 1.6, 2)), o)]
    else: P += [('dark', ell((2.2, 51.2, 6.8), (1.4, .8, 1)), {}), (m, ell((-2.4, 50.8, 6.4), (2, 1.4, 1.2)), o)]      # (one eye never opened in the sand)
    P += [('dark', box((0, 47.8, 6.8), (1.7, .35, .8), .2), {})]
    # the flash along the parting line, and the sprue
    P += [(m, cut(box((0, 34, 0), (20, 28, .55), .3), box((0, 34, 0), (0, 0, 0))), o)] if 0 else []
    for s in (-1, 1): P += [(m, cap((s*15.2, 44, 0), (s*18.6, 33, 0), 5, 4.4), o), (m, cap((s*18.6, 33, 0), (s*17, 24, 6), 4.6, 4.8), o), (m, ell((s*16.6, 21.6, 8), (4.4, 4.6, 4.4)), o), (m, box((s*21.6, 38, -.4), (1.4, 7, .5), .2, (0, 0, s*.3)), o), (m, box((s*6, 52, 1.2), (1.2, 4.6, .5), .2), o), (m, box((s*10.4, 14, .4), (1.2, 7, .5), .2, (0, 0, s*.1)), o)]
    P += [(m, cap((3, 58, -.6), (3.6, 63 + v % 3*1.6, -1), 2.2, 2.7), o)] + ([(m, cap((-3, 58, -.6), (-3.2, 60.6, -1), 1.6, 1.8), o)] if v else [])
    crack = [[(-3, 37, 11.6), (-1, 33, 11.8), (-3.4, 29, 11.4)], [(4, 40, 10.6), (1.4, 35.6, 12), (4.6, 32, 11.4), (2.6, 25, 11.6)], [(-6, 41, 9.6), (-3, 36.6, 11.6), (-6, 33, 10.8), (-3, 28, 11.6), (-5, 20, 11.6)], [(6, 24, 11), (3, 19, 12), (5, 14, 12)]][v]
    P += path('melt' if hot else 'dark', crack, 1.05, .5)
    if v == 2: P += path('melt', [(17, 34, 6), (20, 30.6, 6), (18, 27, 9)], .9, .5)
    # a maul, or a pick
    P += [('wood', cap((17, 14, 10), (21.4, 54, 12), 1.7), {})] + ([('iron', cap((13, 56, 11), (30.6, 54.6, 13), 4.6), {}), ('rust', cap((19.6, 55.4, 12), (24, 55, 12), 4.9), {})] if v != 1 else path('iron', [(8, 50, 10), (14, 55, 11), (21.6, 56.6, 12), (29, 55, 13), (35, 49.6, 14)], 2.2, .8))
    return P, ((crack[1][0], crack[1][1], 18) if hot else (0, -99, 0)), 13
def blank(v=0):
    """the last of them down: white metal and no face, the feeders it was poured through still branching off it, one hand out for whatever is given"""
    m = 'pew'; o = {'rough': .05, 'k': .4}; t = [0, .1, -.08, .05][v]; y = [57, 55, 58, 56][v]; seamed = {'tex': lambda p: -.3*(np.abs(p[..., 0] + p[..., 2]*.2) < .5) - .22*(np.abs((p[..., 1] % 9) - 4.5) < .45), **o}
    P = [(m, cap((-3.6, 29, 0), (-5, 16, 2), 3.5, 2.7), o), (m, cap((-5, 16, 2), (-5.4, 4, 0), 2.7, 1.9), o), (m, cap((3.6, 29, 0), (6, 16, 1), 3.5, 2.7), o), (m, cap((6, 16, 1), (7, 4, -2), 2.7, 1.9), o), (m, ell((-5.6, 1.9, 2.2), (2.5, 1.9, 4.6)), o), (m, ell((7.2, 1.9, .2), (2.5, 1.9, 4.6)), o),
      (m, cap((0, 29, 0), (0, 41, 1), 5.8, 7.4), o), (m, ell((0, 45, .4), (10.4, 4.6, 5.8)), o), (m, cap((0, 47, .6), (0, y - 6, 1.6), 2.6), o), (m, ell((0, y, 2.2), (4.6, 7, 5.2)), o)]
    P += path(m, [(0, 30, 6), (-.4, 38, 8.2), (0, 45, 6.4)], .6, .6, o)
    P += [(m, cap((-9.4, 45, 0), (-14.4, 35, 3), 3.1, 2.5), o), (m, cap((-14.4, 35, 3), (-11, 34, 14), 2.5, 1.9), o), (m, ell((-10.4, 34.4, 16.6), (2.6, 1.3, 3)), o)] + [(m, cap((-10.4 + d, 34.6, 18.6), (-10.4 + d*1.8, 35.6, 22.6), .8, .55), o) for d in (-1.6, 0, 1.6)]
    P += [(m, cap((9.4, 45, 0), (15, 36, 2), 3.1, 2.5), o), (m, cap((15, 36, 2), (17, 40, 11), 2.5, 2), o), (m, ell((17.4, 41, 13), (2.4, 2.4, 2.4)), o)]
    # where the metal went in: short square stubs sawn off at the crown and the shoulders, and the parting line all round
    for x, y0, z, l in [((-2.4, y + 5.6, .4, 4.6), (7.6, 49, -.6, 4)), ((2, y + 5.8, .6, 6), (-8, 49, -.6, 5)), ((0, y + 6, .4, 3.6), (-7, 49, -.4, 6), (7, 49, -.4, 3)), ((-1, y + 6, .4, 7), (8, 48.6, -.4, 5))][v]: P.append((m, box((x, y0 + l/2, z), (1.9, l/2, 1.9), .3), o))
    P = [(q[0], cut(q[1], ell((0, y - .4, 7.8), (3.1, 5, 4.4))), q[2]) if n_ == 9 else q for n_, q in enumerate(P)] + [('melt', ell((0, y - 1, 2.6), (3, 4.2, 2.6)), {})]      # (no face: a hole, and the heat of the pour far back in it)
    P += path('melt', [[(-3, 44, 6.6), (0, 40, 8.6), (-1.6, 36, 8), (1.4, 32, 7)], [(4, 45, 6.4), (1, 41, 8.4), (3, 37, 8)], [(-4, 46, 6), (-2, 41, 8.2), (2, 39, 8.6), (.4, 33, 7.6), (2, 30, 6.6)], [(0, 45, 7), (2.4, 40, 8.2), (-1, 35, 8)]][v], .9, .45)
    P += [(m, ring((0, 29.6, .4), 6.4, .9), o)] + [(m, ell((s_*x, y0, z), (2.9, 2.9, 2.9)), o) for s_, x, y0, z in ((-1, 14.4, 35, 3), (1, 15, 36, 2), (-1, 5, 16, 2), (1, 6, 16, 1))]
    # its blade: a runner of metal, set as it ran
    P += path(m, [(17.4, 37, 13.4), (18, 46, 13.6), (20.6, 55, 13.4), (19.4, 63, 13.2), (22.6, 71 + v % 2*3, 13)], 1.5, .5, o) + path(m, [(20, 53, 13.4), (24, 58, 13.4), (24.4, 62, 13.2)], 1, .4, o) + path('melt', [(20, 60, 14.2), (19.6, 63, 14.2), (22.4, 70, 14)], .8, .5)
    P += []
    return [(q[0], q[1], seamed) if q[0] == m and q[2] is o else q for q in P], (0, y - 2, 16), 22
WARM, WIN = (255, 150, 70), (255, 206, 120)
KINDS = {'kept': (kept, 56, 72, 26, 66, WARM), 'lodger': (lodger, 58, 72, 28, 66, WARM), 'caller': (caller, 56, 78, 26, 72, WIN), 'lampman': (lampman, 62, 84, 31, 78, WIN), 'chainer': (chainer, 72, 72, 29, 66, WARM), 'ladler': (ladler, 72, 72, 29, 65, WARM), 'casting': (casting, 60, 74, 27, 68, WARM), 'blank': (blank, 56, 84, 26, 78, WARM)}
# the Kept are people still, drawn nearer a hero's size than the Poured are (sim/monsters.js B.big the same)
SMALL = {k: .86 for k in ('kept', 'lodger', 'caller', 'lampman', 'ladler')}; SMALL['chainer'] = .84; SMALL['casting'] = .95; SMALL['blank'] = .94
def sized(f, z):
    P, at, reach = f(); return [(q[0], lambda p, g=q[1]: g(p/z)*z, dict(q[2], tex=(lambda p, t=q[2]['tex']: t(p/z))) if q[2].get('tex') else q[2]) for q in P], tuple(a*z for a in at), reach*z
H.PAGE[:] = ['legend.png', 3]
H.FIGS.clear(); H.FIGS.update({f'cu_{k}{v}': ((lambda f=q[0], v=v, z=SMALL.get(k, 1): sized(lambda: f(v), z)),) + q[1:] for k, q in KINDS.items() for v in range(4)})
if __name__ == '__main__': H.main()
