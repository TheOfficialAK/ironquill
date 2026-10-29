#!/usr/bin/env python3
"""A complete small asset set built end to end with the toolkit, as a worked example to copy from.

    python examples.py --out DIR

Writes to DIR:
  figures/  townsperson_medieval.png and townsperson_cyberpunk.png (the same body re-themed by ramps + part swaps:
            jacket, visor with one glow pixel, dyed hair), flat and lit, plus readability strips
  props/    a market cart and a crate in four facings, an oak, a low wall run (whole into ruin), a cargo pod (in the
            sci-fi theme's materials) and a desert-themed cart (the same builder, materials swapped by name)
  atlas.png + atlas.json     every sprite packed with its anchor
  contact_sheet.png          everything staged with light and shadows on grass, plus the 1x row
  lint_report.txt            the lint findings for every sprite

The figure follows the house recipe: a 26x40 canvas with the feet at (13, 34), cartoon proportions (a head of ~10
px on a ~29 px body, about 1:2.5 to 1:3), a 3/4 face looking to the viewer's right (eyes right of centre, the ear on
the back side, the shade on the right and under the jaw), parts painted back to front (back hair, legs, torso, apron,
belt, arms, face, hair, hat), each part shaded edge-in from the theme's ramps, the selective outline, then the baked
light and the contact and cast shadows.
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from PIL import Image  # noqa: E402

import lint as L  # noqa: E402
import pixelkit as pk  # noqa: E402
import ramps  # noqa: E402
import solids as so  # noqa: E402

OY = 6                       # template rows are drawn 6 px down so hats and spiky hair fit above the head
AX, AY = 13, 34              # the feet: every person layer shares this anchor
EYE, BLUSH, MOUTH = '#2a160e', '#f49a8a', '#a8503a'


# ---------------------------------------------------------------------------------------------------- body parts
def _P(s, x, y, c):
    s.p(x, y + OY, c)


def _poly(s, pts):
    return s.poly([(x, y + OY) for x, y in pts])


def _ell(s, cx, cy, rx, ry, cond=None):
    return s.ell(cx, cy + OY, rx, ry, None, cond)


def legs(s, C, shoe):
    """Two 3-px legs (rows 20-27), each its own region so each gets its own rim; shoes on row 28."""
    for x0 in (9, 13):
        s.shade([(x, y + OY) for x in range(x0, x0 + 3) for y in range(20, 28)], C, 0, 1, 2)
    for x0 in (9, 13):
        for x in range(x0, x0 + 3):
            _P(s, x, 28, shoe)


def boots(s, C):
    """Chunky boots (rows 25-28, 4 px wide): sci-fi and street wear."""
    for x0 in (8, 13):
        s.shade([(x, y + OY) for x in range(x0, x0 + 4) for y in range(25, 29)], C, 0, 1, 2)


def torso(s, C, pts=((8, 12), (17, 12), (16.6, 20), (8.4, 20))):
    return s.shade(_poly(s, pts), C, 0, 1, 2)


def apron(s, C):
    s.shade(_poly(s, [(9.6, 13.4), (15.4, 13.4), (15.4, 19), (16.4, 26.4), (8.6, 26.4), (9.6, 19)]), C, 0, 1, 2)


def belt(s, C, buckle):
    for x in range(9, 16):
        _P(s, x, 19, C)
    _P(s, 12, 19, buckle)


def arms(s, C, skin):
    """Sleeves at x 6-8 and 17-19 from the shoulder (row 12.4) to row 18, two skin pixels for each hand."""
    for x0, x1 in ((6, 8), (17, 19)):
        s.shade(_poly(s, [(x0, 12.4), (x1 + 1, 12.4), (x1 + 1, 18), (x0, 18)]), C, 0, 1, 2)
    for x in (7, 18):
        _P(s, x, 18, skin[1])
        _P(s, x, 19, skin[2])


def face(s, skin, eyes=True):
    """The 3/4 face: a skin ellipse, shade on the right and under the jaw (light from the upper left), the ear on
    the back (left) side, two 3-px eyes right of centre with a white catch-light, blush, a 1-px mouth."""
    for (x, y) in _ell(s, 12.8, 7.6, 4.7, 5.0):
        s.p(x, y, skin[2] if (x >= 16 or y >= 11 + OY) else skin[1])
    _P(s, 9, 8, skin[2])
    _P(s, 9, 9, skin[2])
    if eyes:
        for ex in (13, 16):
            for y in (7, 8, 9):
                _P(s, ex, y, EYE)
        _P(s, 13, 7, '#ffffff')
        _P(s, 16, 7, '#ffffff')
        _P(s, 12, 10, BLUSH)
        _P(s, 17, 10, BLUSH)
    _P(s, 15, 11, MOUTH)
    _P(s, 11, 5, skin[0])
    _P(s, 12, 4, skin[0])


def hair_short(s, H):
    """Hair over the crown and the back of the head (the side away from the face): lit on the upper left, dark at
    the back."""
    for (x, y) in _ell(s, 12.6, 5.0, 5.0, 3.2, lambda x, y: y <= 5 + OY or x <= 10):
        s.p(x, y, H[0] if y <= 3 + OY else H[2] if x <= 9 else H[1])


def hair_spiky(s, H):
    """Spikes that break the silhouette (a dyed crest): the same crown, then tufts up and back."""
    hair_short(s, H)
    for x, y in ((9, 1), (10, 0), (11, -1), (12, 0), (13, -2), (14, -1), (15, -1), (16, 0), (17, 2), (8, 2)):
        _P(s, x, y, H[1])
    for x, y in ((11, 0), (13, -1), (14, 0), (10, 1), (12, 1), (15, 0)):
        _P(s, x, y, H[0])
    for x, y in ((9, 2), (8, 3), (16, 1)):
        _P(s, x, y, H[2])


def cap(s, C):
    """A soft cap with a short brim to the front (right)."""
    s.shade(_poly(s, [(8.4, 4.4), (16.6, 4.4), (15.6, 1.4), (9.4, 1.4)]), C, 0, 1, 2)
    for x in range(15, 19):
        _P(s, x, 4, C[2])


def jacket(s, C, shirt, trim):
    """A street jacket: square shoulders, longer hem (row 21), an open front showing the shirt, popped collar."""
    torso(s, C, ((7.4, 12), (17.6, 12), (17.2, 21.4), (7.8, 21.4)))
    for y in range(13, 21):
        _P(s, 12, y, shirt[1])
        _P(s, 13, y, shirt[2])
    for x, y in ((9, 11), (10, 11), (15, 11), (16, 11), (10, 12), (15, 12)):
        _P(s, x, y, C[0])
    for y in range(13, 21):                       # a 1-px seam beside the opening
        _P(s, 11, y, C[2])
    for x in (8, 16):                             # pockets
        _P(s, x + (1 if x == 8 else 0), 18, C[2])
    for x in range(8, 17):
        _P(s, x, 21, trim)


def visor(s, glass, glow):
    """A visor band across the eyes (rows 7-9): dark glass, lit edge on top, ONE emissive pixel (it never gets an
    outline, so it reads as light, not paint)."""
    for x in range(10, 19):
        for y in (7, 8):
            _P(s, x, y, glass[0] if y == 7 else glass[2])
    for x in range(10, 19):
        _P(s, x, 9, glass[3])
    s.glow(16, 8 + OY, glow)
    s.glow(17, 8 + OY, glow)


# ---------------------------------------------------------------------------------------------------- the figures
def townsperson(theme='medieval'):
    """The same body in two themes: the ramps change, and a few parts are swapped (cap -> spiky hair, tunic and apron
    -> jacket, eyes -> visor, shoes -> boots)."""
    pal = ramps.theme_ramps(ramps.load_theme(theme))
    s = pk.Sprite(26, 40)
    if theme == 'cyberpunk':
        skin = pal['skin']
        legs(s, pal['trousers'], pal['jacket'][3])
        boots(s, pal['jacket'])
        jacket(s, pal['jacket_synth'], pal['plastic'], pal['jacket_synth'][3])
        belt(s, pal['jacket'][3], pal['chrome'][1])
        arms(s, pal['jacket_synth'], skin)
        face(s, skin, eyes=False)
        visor(s, pal['glass_dark'], pal['neon_cyan'][1])
        hair_spiky(s, pal['hair'])
        for x, y in ((18, 17), (19, 17)):         # a glowing cuff band: emissive, never outlined
            s.glow(x, y + OY, pal['neon_pink'][2])
    else:
        skin = pal['skin']
        legs(s, pal['trousers'], pal['leather'][3])
        torso(s, pal['tunic'])
        apron(s, pal['linen'])
        belt(s, pal['leather'][2], pal['gold'][1])
        arms(s, pal['tunic'], skin)
        face(s, skin)
        hair_short(s, pal['hair_brown'])
        cap(s, pal['dye_red'])
    return s


# ---------------------------------------------------------------------------------------------------- the props
def wall_run():
    """A low wall that runs whole, then breaks into ruin: broken cells choose their end heights (bit 1 start, bit 2
    end) so neighbours meet at the same height, and the run rises and falls as one wall."""
    ends = [1, 0, 1, 1, 0]
    looks = [0, 2, 1] + [8 + ends[i] + 2 * ends[i + 1] + (4 if i == 1 else 0) for i in range(4)]
    return so.run([so.low_wall(lk, seed=i) for i, lk in enumerate(looks)])


def desert_materials():
    """Re-theme a builder by name: the cart asks for 'wood', 'oak', 'red', 'cream'...; map those names to the desert
    theme's materials (palm wood, indigo and linen cloth, clay pots)."""
    d = so.materials_from_theme('desert')
    return {'wood': d['palmwood'], 'oak': so.Material('palm_dark', ramps.ramp('#7a5a3e'), 'grain'),
            'red': d['indigo'], 'cream': d['linen'], 'canvas': d['linen'], 'cloth': d['saffron'],
            'iron': d['rust'], 'straw': d['palmleaf'], 'apple': d['clay'], 'pumpkin': d['saffron']}


def scifi_materials():
    t = so.materials_from_theme('scifi')
    return {'hull': t['hull'], 'plating': t['plating'], 'hazard': t['hazard'], 'neon_cyan': t['glow'],
            'glow_red': t['glow_red']}


# ---------------------------------------------------------------------------------------------------- build it all
def build(out):
    os.makedirs(os.path.join(out, 'figures'), exist_ok=True)
    os.makedirs(os.path.join(out, 'props'), exist_ok=True)
    atlas, staged, report, n_err = pk.Atlas(), [], [], 0

    def check(name, img, anchor, kind, people=None):
        nonlocal n_err
        fs = L.lint(img, anchor, kind, people=people)
        n_err += len(L.errors(fs))
        report.append('%s: %d error(s), %d warning(s)' % (name, len(L.errors(fs)), sum(f.severity == 'warn' for f in fs)))
        report.extend('  ' + f.line() for f in fs)

    # the figures: flat (as drawn) and lit; lint the flat one (the baked light is a post-pass)
    for theme in ('medieval', 'cyberpunk'):
        nm = 'townsperson_' + theme
        flat = townsperson(theme).img()
        lit = pk.bake_light(flat, 'figure', (AX, AY))
        flat.save(os.path.join(out, 'figures', nm + '_flat.png'))
        lit.save(os.path.join(out, 'figures', nm + '.png'))
        L.readability(lit, os.path.join(out, 'figures', nm + '_readability.png'))
        check(nm, flat, (AX, AY), 'figure', people=(.9, 1.2))
        atlas.add(nm, lit, (AX, AY))
        st, _ = pk.stage(flat, (AX, AY), 'figure')
        staged.append((nm, st))

    # the props: each facing painted from the turned geometry; the sprite is linted, the shadow is its own layer
    iso = so.iso()
    props = [('cart', so.cart(), None, 4), ('crate', so.crate(contents='apple'), None, 4),
             ('oak', so.tree('oak', 0), None, 1), ('wall_run', wall_run(), None, 1),
             ('cargo_pod', so.cargo_pod(glow='neon_cyan'), scifi_materials(), 2),
             ('cart_desert', so.cart(colours=('red', 'cream'), seed=5), desert_materials(), 2)]
    for name, model, mats, facings in props:
        for r in range(facings):
            nm = '%s_r%d' % (name, r) if facings > 1 else name
            sp, sh, anc = so.paint(so.turn(model, r), iso, materials=mats)
            sp.save(os.path.join(out, 'props', nm + '.png'))
            sh.save(os.path.join(out, 'props', nm + '_shadow.png'))
            check(nm, sp, anc, 'prop')
            atlas.add(nm, sp, anc)
            atlas.add(nm + '_shadow', sh, anc)
            staged.append((nm, so.flatten(sp, sh)))

    meta = atlas.save(os.path.join(out, 'atlas.png'), os.path.join(out, 'atlas.json'))
    with open(os.path.join(out, 'props', 'anchors.json'), 'w') as f:
        json.dump({k: v[4:] for k, v in meta.items()}, f)
    pk.contact_sheet(staged, os.path.join(out, 'contact_sheet.png'), 3, ground='grass', cols=6)
    pk.contact_sheet([(n, im) for n, im in staged if n.startswith('townsperson')],
                     os.path.join(out, 'figures_sheet.png'), 6, ground='grass')
    with open(os.path.join(out, 'lint_report.txt'), 'w') as f:
        f.write('\n'.join(report) + '\n')
    print('\n'.join(r for r in report if not r.startswith('  ') or 'ERROR' in r or 'WARN' in r))
    print('%d sprites in the atlas, %d lint error(s); wrote %s' % (len(meta), n_err, out))
    return n_err


def _main(argv=None):
    ap = argparse.ArgumentParser(description='Build the example asset set end to end.')
    ap.add_argument('--out', required=True)
    a = ap.parse_args(argv)
    return 1 if build(a.out) else 0


if __name__ == '__main__':
    sys.exit(_main())
