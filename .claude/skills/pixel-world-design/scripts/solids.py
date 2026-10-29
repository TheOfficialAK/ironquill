#!/usr/bin/env python3
"""Procedural 3D props painted as pixel art: constructive solids, ray-cast once in the game's projection with banded
light, outlined, with a soft ground shadow. A compact Python port of Ironquill's prop painter (propart.js).

Why: hand-drawing every facing and variant of a cart is slow and the light drifts. Model the thing as a handful of
solids the way it is really built (sills under planks, tyres round felloes, stones in courses), then rasterise with a
deliberately crude light so it still reads as pixel art:
- a 5-tone ramp per material, lightest first; light picks the tone by BANDS, never a gradient;
- artist diffuse f = clamp(.7 + .3*n.left + .1*n.right + .32*n_z, .5, 1.1), where `left`/`right` are the horizontal
  directions toward the viewer's left/right (in iso: +y and +x); x0.8 when the face turns from the sun or another
  part shadows it (a flat step, not a gradient); a darker foot in the lowest 7 px where things meet the ground;
- textures only nudge the tone index +-1 by a hash of the world position (no new colours);
- outline: the silhouette pixel takes the material's darkest tone x0.72 (blue x0.78+6): a deep, cool, coloured line;
  where a nearer part overlaps a farther one, the farther pixel just below/right of the edge goes two tones darker
  (a one-sided seam, like a drop shadow); `noLine` parts (spokes, hoops, stripes) get neither;
- ground shadow = a sun field (the shadow umbra) and a contact field (ambient occlusion: darkest right under low
  parts), blurred, alpha A = 1-(1-sun*.4)*(1-ao*.62), in one cool dark;
- four facings by turning the GEOMETRY a quarter and re-lighting (never mirroring a lit image).

Units (as in propart): x, y in tiles (footprint-local, 0..w, 0..h), z in pixels of height (a person stands 29 px).
Internally plan units are metric: 1 tile = K = 19.6, so circles stay round in the 2:1 iso projection.

Library use:
    from solids import *
    m = Model(1, 1, [box(.2, .2, 0, .8, .8, 12, 'wood'), cyl(.5, .5, .1, 12, 30, 'iron')])
    sprite, shadow, anchor = paint(m, iso())
    imgs = four_facings(cart(), iso())

CLI:
    python solids.py demo --out DIR          # every builder in all four iso facings + the cart top-down and side-on

Needs numpy and Pillow. Deterministic (all randomness is a hash of position and seed).
"""
import argparse
import copy
import json
import math
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

K = 19.6                                     # metric units per tile: a tile's length in z pixels (iso)
ISO_LIGHT = (-0.621, -0.186, 0.761)          # toward the sun: high, upper left (shadows fall lower right)
SHADOW_RGB = (20, 16, 34)
SEAM = 4.8                                   # metric depth step that makes a seam (propart's .3 in its t units)


# ---------------------------------------------------------------------------------------------------- hashing
_M32 = 0xFFFFFFFF


def _u32(v):
    return (np.trunc(np.asarray(v, dtype=np.float64)).astype(np.int64) & _M32).astype(np.uint32)


def hh(a, b, c):
    """The position hash propart uses (a port of its Math.imul mix): three numbers (or arrays) -> [0, 1)."""
    A, B, C = _u32(a), _u32(b), (_u32(c).astype(np.int64) + 1 & _M32).astype(np.uint32)
    with np.errstate(over='ignore'):
        h = (A * np.uint32(374761393)) ^ (B * np.uint32(668265263)) ^ (C * np.uint32(1274126177))
        h = (h ^ (h >> np.uint32(13))) * np.uint32(1274126177)
        h = h ^ (h >> np.uint32(16))
    r = h.astype(np.float64) / 4294967296.0
    return float(r) if r.ndim == 0 else r


def _norm(v):
    v = np.asarray(v, dtype=np.float64)
    if v.ndim == 1:
        return v / (np.linalg.norm(v) or 1.0)
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)


# ---------------------------------------------------------------------------------------------------- materials
def _rgb(c):
    if isinstance(c, str):
        h = c.lstrip('#')
        return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    return list(c)[:3]


class Material:
    """A 5-tone ramp (lightest first; 4 or 6+ tones are fitted to 5) plus an optional texture and emission.

    tex: 'block' 'grain' 'straw' 'bands' 'tiles' 'brick' 'leaf' 'soil' 'water' 'rough' 'birch' 'panel' 'neon'
    ('panel': sci-fi panel seams and rivets; 'neon': emissive with scanlines, implies glow).
    glow: emissive, unlit, never outlined (flames, screens, neon)."""

    def __init__(self, name, ramp5, tex=None, glow=False):
        tones = [_rgb(c) for c in ramp5]
        while len(tones) < 5:                 # a hand-made 4-tone ramp: add a darker, cooler last step
            r, g, b = tones[-1]
            tones.append([r * .7, g * .7, b * .74 + 4])
        if len(tones) > 5:
            tones = [tones[int(round(i * (len(tones) - 1) / 4.0))] for i in range(5)]
        self.name, self.tex = name, tex
        self.glow = bool(glow) or tex == 'neon'
        self.r = np.array(tones, dtype=np.float64)

    def __repr__(self):
        return 'Material(%r, tex=%r%s)' % (self.name, self.tex, ', glow' if self.glow else '')


def _M(name, tones, tex=None, glow=False):
    return Material(name, tones, tex, glow)


# The built-in library: Ironquill's prop materials (exact values) and a sci-fi / cyberpunk set to prove transfer.
MATERIALS = {m.name: m for m in [
    _M('stone', ['#e2d8c2', '#cdc0a6', '#b2a68c', '#938770', '#6e6452'], 'block'),
    _M('pale', ['#f2ecde', '#e0d8c6', '#c8bea8', '#a89e88', '#80786a'], 'block'),
    _M('marble', ['#ffffff', '#eeeef2', '#d8d8e2', '#b4b4c4', '#868698']),
    _M('dark', ['#9a94a0', '#837d8b', '#6e6878', '#585262', '#3c3644'], 'block'),
    _M('bronze', ['#a8d8bc', '#7cbc9c', '#5c9a7e', '#457a62', '#2e5444']),
    _M('gold', ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14']),
    _M('wood', ['#c49a6a', '#a87e50', '#8a643c', '#6c4c2c', '#46301a'], 'grain'),
    _M('oak', ['#a8805a', '#8c6644', '#704e32', '#563a24', '#36240e'], 'grain'),
    _M('grey', ['#c8c0b4', '#ada69a', '#918a80', '#757068', '#524e48'], 'grain'),
    _M('iron', ['#a4a8b4', '#7c808c', '#5c606c', '#444852', '#2a2c34']),
    _M('steel', ['#e6eaf2', '#c0c6d2', '#969cab', '#6e7482', '#484c58']),
    _M('water', ['#c8eaff', '#7cc0ec', '#4c98d0', '#3a78b0', '#2a5a8c'], 'water'),
    _M('hay', ['#f4dc8a', '#e2c26a', '#c8a44e', '#a6843a', '#7c6028'], 'straw'),
    _M('straw', ['#e8c87a', '#d4ae5c', '#b89244', '#957234', '#6c5024'], 'bands'),
    _M('canvas', ['#fbf6e8', '#efe6cc', '#ddd0b0', '#c2b28e', '#988a6a']),
    _M('thatch', ['#e4c87e', '#ccac62', '#b4944e', '#94763c', '#6c5428'], 'straw'),
    _M('tile', ['#e08a66', '#c86c4e', '#ac563c', '#8c442e', '#62301e'], 'tiles'),
    _M('slate', ['#98a2b6', '#7a8498', '#646e84', '#505870', '#363c50'], 'tiles'),
    _M('leaf', ['#9cd070', '#74b04e', '#56903a', '#3e722c', '#284e1e'], 'leaf'),
    _M('oakleaf', ['#8cbe5e', '#68a046', '#4e8436', '#3a682a', '#26481c'], 'leaf'),
    _M('birchleaf', ['#d2ec90', '#b0d46c', '#8eb852', '#6e963e', '#4c6c2a'], 'leaf'),
    _M('pine', ['#6a9e70', '#4e8456', '#3a6a44', '#2a5234', '#1a3822'], 'leaf'),
    _M('hedge', ['#86c064', '#64a048', '#4c8238', '#38662a', '#244a1c'], 'leaf'),
    _M('blossom', ['#ffffff', '#fbe4ee', '#f2c4d8', '#d89ab4', '#a86a88'], 'leaf'),
    _M('turf', ['#7aa85a', '#62904a', '#4e783c', '#3e602e', '#2c4420'], 'leaf'),
    _M('moss', ['#94b45c', '#7a9a4a', '#5a7a36', '#44602a', '#30461e'], 'leaf'),
    _M('earth', ['#a88a64', '#8e704e', '#76593c', '#5c442c', '#3e2c1c'], 'soil'),
    _M('mortar', ['#b0a286', '#9c8e72', '#867a60', '#6e634e', '#524a3a'], 'soil'),
    _M('brick', ['#dc9878', '#c47a5c', '#a86248', '#8a4e3a', '#5e3226'], 'brick'),
    _M('plaster', ['#f6eedc', '#eadfc6', '#d8caa8', '#bcae8a', '#92866a']),
    _M('rope', ['#e2cc9a', '#c8ae78', '#a68c5a', '#846c42', '#5a4a2c']),
    _M('leather', ['#a06a44', '#844f30', '#683c22', '#4e2c18', '#321a0e']),
    _M('bread', ['#f4c47a', '#dca058', '#c07e3c', '#9a5e2a', '#6a3e1a']),
    _M('fire', ['#fff6c0', '#ffd860', '#ffa030', '#e86020', '#a03010'], glow=True),
    _M('soot', ['#4a4450', '#3a3440', '#2c2832', '#201c26', '#141018']),
    _M('red', ['#f08070', '#d0584c', '#a83c36', '#802a28', '#561a1a']),
    _M('blue', ['#8ab4e8', '#5e8ccc', '#4670ac', '#34568a', '#223c64']),
    _M('green', ['#9ad07a', '#6eaa56', '#50883e', '#3a6a2e', '#26481e']),
    _M('ochre', ['#f2d07a', '#d8ae54', '#b88c3a', '#94702c', '#684c1c']),
    _M('purple', ['#c4a0e8', '#9c78c8', '#7a5aa6', '#5c4282', '#3c2a58']),
    _M('cream', ['#fffaf0', '#f2ead8', '#ded2b8', '#c2b494', '#9a8c6e']),
    _M('cloth', ['#f6eedc', '#eadfc6', '#d8caa8', '#bcae8a', '#92866a']),
    _M('apple', ['#ff9a7a', '#e85a48', '#c43a34', '#962a28', '#641a1a']),
    _M('cabbage', ['#c8f09a', '#9ad070', '#74b04e', '#56903a', '#3a6a28'], 'leaf'),
    _M('pumpkin', ['#ffc070', '#f09a3a', '#d07a24', '#a45a1a', '#703c10']),
    _M('clay', ['#f2ac7c', '#da8c5e', '#bc6e46', '#925232', '#62341e']),
    _M('fish', ['#eef4f8', '#c8d6e0', '#9eb2c2', '#788ea0', '#4e6274']),
    _M('bark', ['#8e6e56', '#725640', '#5a4230', '#423022', '#2a1c12'], 'grain'),
    _M('gnarl', ['#8a7262', '#6e5a4a', '#584638', '#42342a', '#2a201a'], 'grain'),
    _M('birch', ['#f6f4ec', '#e4e0d4', '#cac4b6', '#a29c90', '#6e6a62'], 'birch'),
    _M('snow', ['#ffffff', '#f2f6fa', '#dde6f0', '#bccadc', '#8e9cb4']),
    _M('rstone', ['#e4dac2', '#d4c8ac', '#b8ab8e', '#998c70', '#74684f'], 'rough'),
    _M('rstone2', ['#dcd2b8', '#ccc0a2', '#ad9f82', '#8e8166', '#6a5f48'], 'rough'),
    _M('rstone3', ['#d6ccb2', '#c4b89c', '#a69a7e', '#877a60', '#645a44'], 'rough'),
    _M('rnew', ['#f0e8d6', '#e2d8c0', '#c8bca2', '#a89c82', '#80765e'], 'rough'),
    _M('palmleaf', ['#b4dc6a', '#86c04a', '#5e9e38', '#44802c', '#2c5a20'], 'leaf'),
    _M('palmbark', ['#c4a07a', '#a4805c', '#866446', '#684c34', '#463222'], 'bands'),
    # sci-fi and cyberpunk
    _M('hull', ['#ffffff', '#e8ecf0', '#c8d0d8', '#98a2b0', '#646e80'], 'panel'),
    _M('hull_grey', ['#c4ccd6', '#a2acba', '#848e9e', '#666f80', '#464e5e'], 'panel'),
    _M('plating', ['#8a92a2', '#6c7486', '#545c6e', '#3e4556', '#282e3c'], 'panel'),
    _M('chrome', ['#ffffff', '#c8d0e0', '#8a94ae', '#545c78', '#2c3048']),
    _M('rubber', ['#5a5c66', '#46484f', '#36383e', '#28292e', '#1a1b20']),
    _M('hazard', ['#ffe680', '#f6c83a', '#d8a020', '#a87414', '#704a0c']),
    _M('glass', ['#d8f6ff', '#9adcf0', '#6ac0dc', '#4a98b8', '#306c8c'], 'water'),
    _M('concrete', ['#bab8b4', '#a09e9a', '#86848a', '#6c6a72', '#4e4c56'], 'block'),
    _M('asphalt', ['#6a6874', '#55535e', '#43414c', '#33313c', '#24222c'], 'soil'),
    _M('rain', ['#9ab4d0', '#7090b4', '#526e96', '#3c5478', '#2a3c5a'], 'water'),
    _M('neon_cyan', ['#f0ffff', '#9af8ff', '#3ae4ff', '#14a8d4', '#0a6a94'], 'neon'),
    _M('neon_pink', ['#fff0fa', '#ff9ae0', '#ff4ac0', '#d41e94', '#8a0e62'], 'neon'),
    _M('neon_amber', ['#fff8e0', '#ffd88a', '#ffaa3a', '#d4741e', '#8a4410'], 'neon'),
    _M('glow_red', ['#ffe8e0', '#ff9a86', '#f24e4a', '#c42a36', '#801a28'], glow=True),
]}

_TEX_HINTS = (('neon', 'neon'), ('glow', None), ('wood', 'grain'), ('oak', 'grain'), ('bark', 'grain'),
              ('plank', 'grain'), ('bamboo', 'grain'), ('brick', 'brick'), ('stone', 'block'), ('concrete', 'block'),
              ('slate', 'tiles'), ('tile', 'tiles'), ('thatch', 'straw'), ('straw', 'straw'), ('hay', 'straw'),
              ('fur', 'straw'), ('leaf', 'leaf'), ('foliage', 'leaf'), ('pine', 'leaf'), ('spruce', 'leaf'),
              ('jungle', 'leaf'), ('moss', 'leaf'), ('yew', 'leaf'), ('scrub', 'leaf'), ('grass', 'leaf'),
              ('water', 'water'), ('lagoon', 'water'), ('sea', 'water'), ('ice', 'water'), ('glass', 'water'),
              ('sand', 'soil'), ('earth', 'soil'), ('dust', 'soil'), ('soil', 'soil'), ('regolith', 'soil'),
              ('rock', 'rough'), ('granite', 'rough'), ('adobe', 'rough'), ('rust', 'rough'), ('coral', 'rough'),
              ('hull', 'panel'), ('plating', 'panel'), ('panel', 'panel'), ('scrap', 'panel'))


def materials_from_theme(theme_json):
    """Theme (a dict, a JSON path or a shipped theme name) -> {name: Material}, ready for paint(materials=...).

    Each ramp comes from ramps.theme_ramps (explicit ramps are kept, 4-tone ramps get a fifth, darker tone). The
    texture comes from the material's own "tex" key, else a guess from its name (wood -> grain, stone -> block,
    leaf -> leaf, hull -> panel, ...); "glow": true (or a name containing glow/neon) makes it emissive."""
    import ramps as _ramps
    th = theme_json
    if isinstance(th, str):
        th = _ramps.load_theme(th)
    pal = _ramps.theme_ramps(th)
    specs = th.get('materials', th)
    out = {}
    for name, tones in pal.items():
        spec = specs.get(name)
        tex = spec.get('tex') if isinstance(spec, dict) else None
        glow = bool(spec.get('glow')) if isinstance(spec, dict) else False
        if tex is None:
            for key, t in _TEX_HINTS:
                if key in name:
                    tex = t
                    break
        if 'glow' in name or 'neon' in name:
            glow = True
        out[name] = Material(name, tones, tex, glow)
    return out


# ---------------------------------------------------------------------------------------------------- the solids
class Solid:
    """One convex piece (poly / ell / rod / cone) with its material and options. Build them with the primitives."""
    __slots__ = ('k', 'm', 'bb', 'pl', 'c', 'r', 'p', 'a', 'L', 'cx', 'cy', 'r0', 'r1', 'z0', 'z1',
                 'cut', 'noLine', 'noShadow', 'noSelf', 'glow', 'dots')

    def __init__(self, k, m, bb, **o):
        self.k, self.m, self.bb = k, m, list(bb)
        self.pl = self.c = self.r = self.p = self.a = None
        self.L = self.cx = self.cy = self.r0 = self.r1 = self.z0 = self.z1 = 0.0
        self.cut = o.get('cut') or []
        self.noLine = bool(o.get('noLine'))
        self.noShadow = bool(o.get('noShadow'))
        self.noSelf = bool(o.get('noSelf'))
        self.glow = bool(o.get('glow'))
        self.dots = o.get('dots')

    def clone(self):
        s = copy.copy(self)
        for f in ('pl', 'c', 'r', 'p', 'a'):
            v = getattr(self, f)
            if v is not None:
                setattr(s, f, np.array(v, dtype=np.float64))
        s.bb = list(self.bb)
        s.cut = [c.clone() for c in self.cut]
        return s

    def __repr__(self):
        return 'Solid(%s, %r)' % (self.k, getattr(self.m, 'name', self.m))


def _poly(planes, bb, m, **o):
    s = Solid('poly', m, bb, **o)
    s.pl = np.array(planes, dtype=np.float64)
    return s


def box(x0, y0, z0, x1, y1, z1, mat, **o):
    """An axis-aligned box (slab): x, y in tiles, z in px."""
    return _poly([[1, 0, 0, x1 * K], [-1, 0, 0, -x0 * K], [0, 1, 0, y1 * K], [0, -1, 0, -y0 * K],
                  [0, 0, 1, z1], [0, 0, -1, -z0]], [x0, y0, z0, x1, y1, z1], mat, **o)


def gable(x0, y0, x1, y1, z0, z1, axis, mat, **o):
    """A ridged prism (a gable roof): eaves at z0 along the long sides, the ridge at z1 along `axis` ('x' or 'y')."""
    pl = [[0, 0, -1, -z0]]
    rs = z1 - z0
    if axis == 'x':
        ym, hw = (y0 + y1) / 2 * K, (y1 - y0) / 2 * K
        n1, n2 = _norm([0, rs, hw]), _norm([0, -rs, hw])
        pl += [[1, 0, 0, x1 * K], [-1, 0, 0, -x0 * K], list(n1) + [n1[1] * ym + n1[2] * z1],
               list(n2) + [n2[1] * ym + n2[2] * z1]]
    else:
        xm, hw = (x0 + x1) / 2 * K, (x1 - x0) / 2 * K
        n1, n2 = _norm([rs, 0, hw]), _norm([-rs, 0, hw])
        pl += [[0, 1, 0, y1 * K], [0, -1, 0, -y0 * K], list(n1) + [n1[0] * xm + n1[2] * z1],
               list(n2) + [n2[0] * xm + n2[2] * z1]]
    return _poly(pl, [x0, y0, z0, x1, y1, z1], mat, **o)


def pent(x0, y0, x1, y1, z_hi, z_lo, axis, mat, **o):
    """A lean-to slab 2 px thick sloping down toward +axis ('x' or 'y') from z_hi to z_lo (awnings, sheds)."""
    t = 2
    if axis == 'y':
        n = _norm([0, z_hi - z_lo, (y1 - y0) * K])
        top = list(n) + [n[1] * y0 * K + n[2] * z_hi]
    else:
        n = _norm([z_hi - z_lo, 0, (x1 - x0) * K])
        top = list(n) + [n[0] * x0 * K + n[2] * z_hi]
    return _poly([[1, 0, 0, x1 * K], [-1, 0, 0, -x0 * K], [0, 1, 0, y1 * K], [0, -1, 0, -y0 * K],
                  [0, 0, -1, -(z_lo - t)], top], [x0, y0, z_lo - t, x1, y1, z_hi], mat, **o)


def prism(cx, cy, r, z0, z1, mat, n=8, **o):
    """An upright n-sided prism (octagonal basins, steps, plinths), radius r tiles to the faces' corners."""
    pl = [[0, 0, 1, z1], [0, 0, -1, -z0]]
    for k in range(n):
        a = (k + .5) / n * math.pi * 2
        nx, ny = math.cos(a), math.sin(a)
        pl.append([nx, ny, 0, (nx * cx + ny * cy) * K + r * K * math.cos(math.pi / n)])
    return _poly(pl, [cx - r, cy - r, z0, cx + r, cy + r, z1], mat, **o)


def obox(centre, u, v, w, half, mat, **o):
    """An oriented box: centre (tiles, tiles, px), unit axes u, v, w (metric space) and half sizes (hu, hv, hw) in
    metric units (a tile is K = 19.6, a px of height is 1). For tipped stones, sails, sign arms, panels at an angle."""
    C = np.array([centre[0] * K, centre[1] * K, centre[2]])
    pl = []
    for a, h in zip((u, v, w), half):
        a = np.asarray(a, dtype=np.float64)
        d = float(a @ C)
        pl += [list(a) + [d + h], list(-a) + [-d + h]]
    ext = [sum(abs(ax[i]) * h for ax, h in zip((u, v, w), half)) for i in range(3)]
    return _poly(pl, [centre[0] - ext[0] / K, centre[1] - ext[1] / K, centre[2] - ext[2],
                      centre[0] + ext[0] / K, centre[1] + ext[1] / K, centre[2] + ext[2]], mat, **o)


def cone(cx, cy, r0, r1, z0, z1, mat, **o):
    """An upright frustum: radius r0 (tiles) at z0, r1 at z1."""
    r = max(r0, r1)
    s = Solid('cone', mat, [cx - r, cy - r, z0, cx + r, cy + r, z1], **o)
    s.cx, s.cy, s.r0, s.r1, s.z0, s.z1 = cx * K, cy * K, r0 * K, r1 * K, float(z0), float(z1)
    return s


def cyl(cx, cy, r, z0, z1, mat, **o):
    """An upright cylinder of radius r tiles."""
    return cone(cx, cy, r, r, z0, z1, mat, **o)


def ell(cx, cy, cz, rx, ry, rz, mat, **o):
    """An axis-aligned ellipsoid: centre (tiles, tiles, px), radii rx, ry in tiles and rz in px."""
    s = Solid('ell', mat, [cx - rx, cy - ry, cz - rz, cx + rx, cy + ry, cz + rz], **o)
    s.c, s.r = np.array([cx * K, cy * K, cz], dtype=np.float64), np.array([rx * K, ry * K, rz], dtype=np.float64)
    return s


def sph(x, y, z, r, mat, **o):
    """A sphere of radius r px (round on screen)."""
    return ell(x, y, z, r / K, r / K, r, mat, **o)


def rod(p, q, r, mat, **o):
    """A cylinder from p to q ((tiles, tiles, px) each) of radius r px, at any angle (shafts, spokes, legs, boughs)."""
    P = np.array([p[0] * K, p[1] * K, p[2]], dtype=np.float64)
    Q = np.array([q[0] * K, q[1] * K, q[2]], dtype=np.float64)
    L = float(np.linalg.norm(Q - P)) or 1e-6
    rt = r / K
    s = Solid('rod', mat, [min(p[0], q[0]) - rt, min(p[1], q[1]) - rt, min(p[2], q[2]) - r,
                           max(p[0], q[0]) + rt, max(p[1], q[1]) + rt, max(p[2], q[2]) + r], **o)
    s.p, s.a, s.L, s.r0 = P, (Q - P) / L, L, float(r)
    return s


# ---------------------------------------------------------------------------------------------------- ray hits
def _hit(s, O, D):
    """Where rays O + tD (O (N,3) metric, D (3,) one direction) meet solid s.
    -> (t0, t1, n0, n1, ok): entry and exit distances, outward normals there, and which rays hit."""
    N = len(O)
    if s.k == 'poly':
        t0, t1 = np.full(N, -1e9), np.full(N, 1e9)
        n0, n1 = np.zeros((N, 3)), np.zeros((N, 3))
        ok = np.ones(N, bool)
        for p in s.pl:
            dn = p[0] * D[0] + p[1] * D[1] + p[2] * D[2]
            num = p[3] - O @ p[:3]
            if abs(dn) < 1e-9:
                ok &= num >= 0
                continue
            t = num / dn
            if dn > 0:
                m = t < t1
                t1 = np.where(m, t, t1)
                n1[m] = p[:3]
            else:
                m = t > t0
                t0 = np.where(m, t, t0)
                n0[m] = p[:3]
        return t0, t1, n0, n1, ok & (t0 <= t1)
    if s.k == 'ell':
        c, r = s.c, s.r
        o, d = (O - c) / r, D / r
        A = float(d @ d)
        B = 2 * (o @ d)
        C = (o * o).sum(1) - 1
        q = B * B - 4 * A * C
        ok = q >= 0
        sq = np.sqrt(np.maximum(q, 0))
        t0, t1 = (-B - sq) / (2 * A), (-B + sq) / (2 * A)

        def nn(t):
            return _norm((O + t[:, None] * D - c) / (r * r))
        return t0, t1, nn(t0), nn(t1), ok
    if s.k == 'rod':
        a = s.a
        w = O - s.p
        da = float(D @ a)
        wa = w @ a
        dp = D - da * a
        pp = w - wa[:, None] * a
        A = float(dp @ dp)
        B = 2 * (pp @ dp)
        C = (pp * pp).sum(1) - s.r0 * s.r0
        if A < 1e-9:
            ok = C <= 0
            t0, t1 = np.full(N, -1e9), np.full(N, 1e9)
        else:
            q = B * B - 4 * A * C
            ok = q >= 0
            sq = np.sqrt(np.maximum(q, 0))
            t0, t1 = (-B - sq) / (2 * A), (-B + sq) / (2 * A)
        side0, side1 = np.ones(N, bool), np.ones(N, bool)
        n0, n1 = np.zeros((N, 3)), np.zeros((N, 3))
        if abs(da) > 1e-9:
            ta, tb = -wa / da, (s.L - wa) / da
            na, nb = -a, a
            if da < 0:
                ta, tb, na, nb = tb, ta, nb, na
            m0 = ta > t0
            t0 = np.where(m0, ta, t0)
            n0[m0] = na
            side0 &= ~m0
            m1 = tb < t1
            t1 = np.where(m1, tb, t1)
            n1[m1] = nb
            side1 &= ~m1
        else:
            ok &= (wa >= 0) & (wa <= s.L)

        def side(t):
            x = w + t[:, None] * D
            h = x @ a
            return _norm(x - h[:, None] * a)
        n0 = np.where(side0[:, None], side(t0), n0)
        n1 = np.where(side1[:, None], side(t1), n1)
        return t0, t1, n0, n1, ok & (t0 <= t1)
    # cone / cylinder
    b = (s.r1 - s.r0) / ((s.z1 - s.z0) or 1e-9)
    hx, hy = O[:, 0] - s.cx, O[:, 1] - s.cy
    e = s.r0 + b * (O[:, 2] - s.z0)
    g = b * D[2]
    A = D[0] * D[0] + D[1] * D[1] - g * g
    B = 2 * (hx * D[0] + hy * D[1]) - 2 * e * g
    C = hx * hx + hy * hy - e * e
    ok = np.ones(N, bool)
    down, up = np.array([0, 0, -1.0]), np.array([0, 0, 1.0])
    if abs(D[2]) > 1e-12:
        za, zb = (s.z0 - O[:, 2]) / D[2], (s.z1 - O[:, 2]) / D[2]
        if D[2] > 0:
            zlo, zhi, nzlo, nzhi = za, zb, down, up
        else:
            zlo, zhi, nzlo, nzhi = zb, za, up, down
    else:
        ok &= (O[:, 2] >= s.z0) & (O[:, 2] <= s.z1)
        zlo, zhi, nzlo, nzhi = np.full(N, -1e9), np.full(N, 1e9), down, up

    def nr(t):
        return _norm(np.stack([hx + t * D[0], hy + t * D[1], -(e + g * t) * b], 1))
    if abs(A) < 1e-9:
        A = 1e-9
    q = B * B - 4 * A * C
    sq = np.sqrt(np.maximum(q, 0))
    if A > 0:
        ok &= q >= 0
        s1, s2 = (-B - sq) / (2 * A), (-B + sq) / (2 * A)
        lo, hi = np.maximum(zlo, s1), np.minimum(zhi, s2)
        nlo = np.where((zlo >= s1)[:, None], nzlo, nr(s1))
        nhi = np.where((zhi <= s2)[:, None], nzhi, nr(s2))
    else:
        s1, s2 = (-B + sq) / (2 * A), (-B - sq) / (2 * A)       # A < 0: inside is t <= s1 or t >= s2
        allin = q < 0
        c1 = ~allin & (zhi >= s2)
        c2 = ~allin & ~c1 & (zlo <= s1)
        ok &= allin | c1 | c2
        lo = np.where(c1, np.maximum(s2, zlo), zlo)
        hi = np.where(c2, np.minimum(s1, zhi), zhi)
        nlo = np.where((c1 & (s2 > zlo))[:, None], nr(s2), nzlo)
        nhi = np.where((c2 & (s1 < zhi))[:, None], nr(s1), nzhi)
    return lo, hi, nlo, nhi, ok & (lo <= hi)


def _seen(s, O, D):
    """The side of s a viewer at +t sees: the largest t inside s and outside its cuts, and the normal there."""
    t0, t1, _, n1, ok = _hit(s, O, D)
    t, n = t1.copy(), n1.copy()
    if s.cut:
        for _ in range(6):
            moved = False
            for c in s.cut:
                c0, c1, cn0, _, cok = _hit(c, O, D)
                m = ok & cok & (c0 < t - 1e-6) & (c1 >= t - 1e-6)
                if m.any():
                    t = np.where(m, c0, t)
                    n = np.where(m[:, None], -cn0, n)
                    moved = True
            ok &= t >= t0
            if not moved:
                break
    return t, n, ok


def _ray_box(bb, O, D):
    """Which rays O + tD (t >= 0) pass through the metric box bb = [x0, y0, z0, x1, y1, z1]."""
    t0, t1 = np.zeros(len(O)), np.full(len(O), 1e9)
    ok = np.ones(len(O), bool)
    for k in range(3):
        o, d, lo, hi = O[:, k], D[k], bb[k], bb[k + 3]
        if abs(d) < 1e-9:
            ok &= (o >= lo) & (o <= hi)
            continue
        ta, tb = (lo - o) / d, (hi - o) / d
        t0 = np.maximum(t0, np.minimum(ta, tb))
        t1 = np.minimum(t1, np.maximum(ta, tb))
    return ok & (t0 <= t1)


def _mbox(s):
    b = s.bb
    return [b[0] * K - 1, b[1] * K - 1, b[2] - 1, b[3] * K + 1, b[4] * K + 1, b[5] + 1]


# ---------------------------------------------------------------------------------------------------- projections
class Projection:
    """An orthographic camera over the metric world: elevation and azimuth of the direction TOWARD the viewer, and a
    screen scale (screen px per metric unit). project(x, y, z) takes tiles, tiles, px; ray(sx, sy) gives the metric
    origin and the (unit) direction toward the viewer for screen point (sx, sy). The visible surface is the hit with
    the largest t. `left`/`right` are the horizontal directions toward the viewer's left/right that the artist light
    formula weighs (iso: +y and +x). `light` is this view's default sun."""

    def __init__(self, name, elev_deg, azim_deg, scale, light=ISO_LIGHT, tile=None):
        e, a = math.radians(elev_deg), math.radians(azim_deg)
        self.name, self.elev, self.azim, self.scale, self.tile = name, elev_deg, azim_deg, scale, tile
        self.V = np.array([math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)])
        self.R = np.array([math.sin(a), -math.cos(a), 0.0])
        self.Dn = np.array([math.sin(e) * math.cos(a), math.sin(e) * math.sin(a), -math.cos(e)])
        h = np.array([math.cos(a), math.sin(a), 0.0])
        self.left, self.right = _norm(h - self.R), _norm(h + self.R)
        self.light = tuple(light)

    def project(self, x, y, z):
        """(tiles, tiles, px) -> screen (u, v) px."""
        P = np.array([x * K, y * K, z], dtype=np.float64)
        return float(self.scale * P @ self.R), float(self.scale * P @ self.Dn)

    def ray(self, sx, sy):
        """Screen px (scalars or arrays) -> (O (N,3) metric origins, D (3,) toward the viewer)."""
        sx, sy = np.atleast_1d(sx).astype(np.float64), np.atleast_1d(sy).astype(np.float64)
        O = (sx[:, None] * self.R + sy[:, None] * self.Dn) / self.scale
        return O, self.V

    def __repr__(self):
        return 'Projection(%s, elev %g, azim %g, scale %.3f)' % (self.name, self.elev, self.azim, self.scale)


def iso(tile_w=32, tile_h=16):
    """2:1 dimetric 'pixel isometric': a floor tile is a tile_w x tile_h diamond, +x runs down-right, +y down-left,
    z straight up 1:1 (elevation asin(tile_h/tile_w) = 30 deg, azimuth 45 deg). The metric K keeps circles round."""
    e = math.degrees(math.asin(tile_h / float(tile_w)))
    return Projection('iso', e, 45, (tile_w / 2.0) / (K * math.sin(math.radians(45))), ISO_LIGHT, (tile_w, tile_h))


def topdown(tile=16, tilt_deg=60):
    """A 3/4 top-down view: the camera looks down the screen (+y toward the viewer) from tilt_deg above the horizon.
    A tile is `tile` px wide and tile*sin(tilt) deep; heights show at cos(tilt) (60 deg: half)."""
    return Projection('topdown', tilt_deg, 90, tile / K, ISO_LIGHT, (tile, tile))


def side(tile=16, elev_deg=0):
    """A side view (platformer): +x right, z up, the viewer at +y. Tops are edge-on (elev_deg 0); a few degrees of
    elevation shows a lip of the top. Lit from the upper left and a little in front so the front faces read."""
    return Projection('side', elev_deg, 90, tile / K, (-0.6, 0.38, 0.7), (tile, tile))


# ---------------------------------------------------------------------------------------------------- the model
class Model:
    """A prop: a w x h footprint (tiles) and its solids; jets are optional animation points (x, y, z, kind, r) that
    paint() reports in screen space (sprite.info['jets']) for water, smoke or sparks drawn live."""

    def __init__(self, w, h, solids, jets=None, seed=0, name=''):
        self.w, self.h, self.solids = w, h, list(solids)
        self.jets = list(jets or [])
        self.seed, self.name = seed, name

    def copy(self):
        return Model(self.w, self.h, [s.clone() for s in self.solids], list(self.jets), self.seed, self.name)

    def __repr__(self):
        return 'Model(%s %dx%d, %d solids)' % (self.name or '?', self.w, self.h, len(self.solids))


def _swap_xy(s):
    t = s.clone()
    t.bb = [s.bb[1], s.bb[0], s.bb[2], s.bb[4], s.bb[3], s.bb[5]]
    if s.k == 'poly':
        t.pl = s.pl[:, [1, 0, 2, 3]]
    elif s.k == 'cone':
        t.cx, t.cy = s.cy, s.cx
    elif s.k == 'ell':
        t.c, t.r = s.c[[1, 0, 2]], s.r[[1, 0, 2]]
    elif s.k == 'rod':
        t.p, t.a = s.p[[1, 0, 2]], s.a[[1, 0, 2]]
    t.cut = [_swap_xy(c) for c in s.cut]
    return t


def _mirror(s, ax, L):
    """Reflect x (ax 0) or y (ax 1) about L/2 tiles."""
    t = s.clone()
    m = L * K
    b = list(s.bb)
    if ax == 0:
        b[0], b[3] = L - s.bb[3], L - s.bb[0]
    else:
        b[1], b[4] = L - s.bb[4], L - s.bb[1]
    t.bb = b
    if s.k == 'poly':
        pl = s.pl.copy()
        pl[:, 3] = pl[:, 3] - pl[:, ax] * m
        pl[:, ax] = -pl[:, ax]
        t.pl = pl
    elif s.k == 'cone':
        if ax == 0:
            t.cx = m - s.cx
        else:
            t.cy = m - s.cy
    elif s.k == 'ell':
        t.c = s.c.copy()
        t.c[ax] = m - s.c[ax]
    elif s.k == 'rod':
        t.p, t.a = s.p.copy(), s.a.copy()
        t.p[ax] = m - s.p[ax]
        t.a[ax] = -s.a[ax]
    t.cut = [_mirror(c, ax, L) for c in s.cut]
    return t


def turn(model, rot):
    """A true quarter turn of the geometry (rot 0..3, +y -> +x -> -y -> -x); the footprint swaps on odd turns.
    Light, outline and shadow are painted after the turn, so every facing is lit by the same sun."""
    rot &= 3
    md = model.copy()
    if not rot:
        return md
    W, H = model.w, model.h
    if rot == 1:
        md.solids = [_mirror(_swap_xy(s), 1, W) for s in md.solids]
        P = lambda x, y: (y, W - x)
    elif rot == 2:
        md.solids = [_mirror(_mirror(s, 0, W), 1, H) for s in md.solids]
        P = lambda x, y: (W - x, H - y)
    else:
        md.solids = [_mirror(_swap_xy(s), 0, H) for s in md.solids]
        P = lambda x, y: (H - y, x)
    md.jets = [tuple(P(j[0], j[1])) + tuple(j[2:]) for j in md.jets]
    if rot & 1:
        md.w, md.h = H, W
    return md


def translate(solids, dx=0.0, dy=0.0, dz=0.0):
    """Copies of solids moved by (dx, dy) tiles and dz px (to build runs and composites from cell models)."""
    out = []
    v = np.array([dx * K, dy * K, dz])
    for s in solids:
        t = s.clone()
        t.bb = [s.bb[0] + dx, s.bb[1] + dy, s.bb[2] + dz, s.bb[3] + dx, s.bb[4] + dy, s.bb[5] + dz]
        if s.k == 'poly':
            t.pl[:, 3] = s.pl[:, 3] + s.pl[:, :3] @ v
        elif s.k == 'cone':
            t.cx, t.cy, t.z0, t.z1 = s.cx + v[0], s.cy + v[1], s.z0 + dz, s.z1 + dz
        elif s.k == 'ell':
            t.c = s.c + v
        elif s.k == 'rod':
            t.p = s.p + v
        t.cut = translate(s.cut, dx, dy, dz)
        out.append(t)
    return out


def scale_z(solids, f):
    """Stretch solids vertically by f, girths unchanged (trees are almost always drawn too short: measure them
    against a 29-px person and stretch)."""
    out = []
    for q in solids:
        t = q.clone()
        t.bb = [q.bb[0], q.bb[1], q.bb[2] * f, q.bb[3], q.bb[4], q.bb[5] * f]
        if q.k == 'poly':
            pl = q.pl.copy()
            pl[:, 2] /= f
            ln = np.linalg.norm(pl[:, :3], axis=1, keepdims=True)
            t.pl = pl / ln
        elif q.k == 'cone':
            t.z0, t.z1 = q.z0 * f, q.z1 * f
        elif q.k == 'ell':
            t.c, t.r = q.c * [1, 1, f], q.r * [1, 1, f]
        elif q.k == 'rod':
            P = q.p * [1, 1, f]
            Q = (q.p + q.a * q.L) * [1, 1, f]
            t.p, t.L = P, float(np.linalg.norm(Q - P))
            t.a = (Q - P) / t.L
        t.cut = scale_z(q.cut, f)
        out.append(t)
    return out


def run(models, axis='x'):
    """Join cell models side by side along `axis` into one model (a wall run, a fence line, a row of stalls)."""
    solids, off = [], 0.0
    for m in models:
        solids += translate(m.solids, off if axis == 'x' else 0, off if axis == 'y' else 0)
        off += m.w if axis == 'x' else m.h
    w = off if axis == 'x' else max(m.w for m in models)
    h = off if axis == 'y' else max(m.h for m in models)
    return Model(int(round(w)), int(round(h)), solids, seed=models[0].seed, name='run')


# ---------------------------------------------------------------------------------------------------- textures
def _fmod(a, b):
    return np.fmod(a, b)


def _tex(tex, x, y, z, n, li, sd):
    """Nudge tone indices li (+1 darker, -1 lighter) by the material's texture rule at world points (x, y tiles, z px)."""
    nz = n[:, 2]
    f, tr = np.floor, np.trunc
    if tex == 'block':
        u, v = x * 16, y * 16
        topv = np.where((_fmod(tr(u), 7) == 0) | (_fmod(tr(v), 7) == 0), li + 1,
                        np.where(hh(tr(u / 7), tr(v / 7), sd) < .25, li + (li < 2), li))
        u2, c = (x + y) * 16, f(z / 5)
        off = (c.astype(np.int64) & 1) * 4
        side_ = np.where((_fmod(z, 5) < .9) | (_fmod(u2 + off, 8) < .9), li + 1,
                         np.where(hh(tr((u2 + off) / 8), c, sd) < .2, np.maximum(0, li - 1), li))
        return np.where(np.abs(nz) > .7, topv, side_)
    if tex == 'grain':
        top = nz > .7
        u = np.where(np.abs(nz) > .7, x * 16 + y * 3, (x + y) * 3 + z * .15)
        return np.where(hh(f(u), f(z / 3) + np.where(top, f(y * 16 / 3), 0), sd) < .16, li + 1, li)
    if tex == 'straw':
        k = hh(f((x - y) * 16 / 2), f(z / 2 + (x + y) * 4), sd)
        return np.where(k < .22, li + 1, np.where(k > .9, np.maximum(0, li - 1), li))
    if tex == 'bands':
        return np.where(f(z / 3).astype(np.int64) % 2 == 1, li + 1, li)
    if tex == 'tiles':
        c = f(z / 3)
        return np.where(_fmod(z, 3) < .8, li + 1,
                        np.where(hh(f((x - y) * 16 / 5 + (c.astype(np.int64) & 1) * .5), c, sd) < .2, li + 1, li))
    if tex == 'leaf':
        k = hh(f(x * 16 / 2), f(y * 16 / 2), f(z / 2))
        return np.where(k < .2, li + 1, np.where(k > .86, np.maximum(0, li - 1), li))
    if tex == 'soil':
        return np.where(hh(f(x * 16), f(y * 16), f(z)) < .2, li + 1, li)
    if tex == 'brick':
        c = f(z / 3)
        u = (x + y) * 16 + (c.astype(np.int64) & 1) * 3
        return np.where((_fmod(z, 3) < .8) | (_fmod(u, 6) < .8), li + 1, li)
    if tex == 'water':
        k = hh(f(x * 16 / 3), f(y * 16), 7)
        return np.where(k < .08, 0, np.where(k < .3, np.maximum(1, li - 1), li))
    if tex == 'rough':
        k = hh(f((x + y) * 16 / 1.5), f(z / 1.5) + f((x - y) * 16 / 1.5) * 13, sd + 3)
        return np.where(k < .08, li + 1, np.where(k > .95, np.maximum(0, li - 1), li))
    if tex == 'birch':
        k = hh(f((x - y) * 16 / 1.5), f(z / 1.4), sd)
        return np.where(k < .2, np.minimum(4, li + 3), np.where(k < .3, li + 1, li))
    if tex == 'panel':
        # sci-fi plating: panels 12 px high and 16 px long on the sides, a 8 px grid on tops; a seam one tone darker
        # round each panel, a rivet one tone lighter near each panel's corners, an odd panel a tone lighter
        top = np.abs(nz) > .7
        u, v = x * 16, y * 16
        seam_t = (_fmod(u, 8) < .9) | (_fmod(v, 8) < .9)
        riv_t = ((_fmod(u, 8) > 1.9) & (_fmod(u, 8) < 2.9) & (_fmod(v, 8) > 1.9) & (_fmod(v, 8) < 2.9))
        alt_t = hh(f(u / 8), f(v / 8), sd + 5) < .18
        s2 = (x + y) * 16
        seam_s = (_fmod(z, 12) < .9) | (_fmod(s2, 16) < .9)
        rz, ru = _fmod(z, 12), _fmod(s2, 16)
        riv_s = (rz > 9) & (rz < 10) & (((ru > 2) & (ru < 3)) | ((ru > 13) & (ru < 14)))
        alt_s = hh(f(s2 / 16), f(z / 12), sd + 5) < .18
        seam, riv, alt = np.where(top, seam_t, seam_s), np.where(top, riv_t, riv_s), np.where(top, alt_t, alt_s)
        return np.where(seam, li + 1, np.where(riv | alt, np.maximum(0, li - 1), li))
    return li


# ---------------------------------------------------------------------------------------------------- painting
def _mat(m, materials):
    if isinstance(m, Material):
        return m
    if materials and m in materials:
        return materials[m]
    if m in MATERIALS:
        return MATERIALS[m]
    raise KeyError('unknown material %r (pass materials=... or use Material objects)' % m)


def paint(model, proj, light=ISO_LIGHT, bands=(1.03, .93, .8, .66), shadow=True, sun=None, outline=True, seed=0,
          materials=None):
    """Ray-cast a model into a pixel-art sprite.

    model      a Model (x, y tiles in its footprint, z px).
    proj       a Projection (iso(), topdown(), side()).
    light      toward the sun (metric x, y, z). The default means "the projection's own sun" (for iso exactly this
               vector; side views use one a little in front so their front faces read).
    bands      the f thresholds for tones 0..3 (below the last is tone 4): banded light, never a gradient.
    shadow     lay the ground shadow (sun + contact fields); a side view gets a soft contact strip instead.
    sun        the shadow's sun direction (default: the light).
    outline    the silhouette outline and the one-sided seams.
    seed       texture seed (the model's own seed is added).
    materials  {name: Material} overriding the built-in MATERIALS (see materials_from_theme).

    Returns (sprite_img, shadow_img, anchor): two RGBA images of the same size and origin (draw the shadow first,
    then the sprite), and the anchor: the screen point of the footprint's centre on the ground, in image pixels.
    sprite_img.info['jets'] lists the model's jets in image pixels.
    """
    S = model.solids
    if not S:
        raise ValueError('empty model')
    if light is ISO_LIGHT:
        light = proj.light
    L = _norm(light)
    SUN = _norm(sun) if sun is not None else L
    sd = int(seed) + int(model.seed or 0) + 1
    fw, fh = model.w, model.h
    hz = max(s.bb[5] for s in S)
    # --- the canvas: every solid's corners, and the ground the shadow may fall on
    sbb = []
    X0 = Y0 = 1e9
    X1 = Y1 = -1e9
    for s in S:
        b = s.bb
        us, vs = [], []
        for x in (b[0], b[3]):
            for y in (b[1], b[4]):
                for z in (b[2], b[5]):
                    u, v = proj.project(x, y, z)
                    us.append(u)
                    vs.append(v)
        sbb.append((min(us), min(vs), max(us), max(vs)))
        X0, Y0, X1, Y1 = min(X0, min(us)), min(Y0, min(vs)), max(X1, max(us)), max(Y1, max(vs))
    flat_view = proj.V[2] < .1
    ground = None
    if shadow and not flat_view:
        sx_, sy_ = -SUN[0] / SUN[2] / K, -SUN[1] / SUN[2] / K       # tiles of shadow per px of height
        pad = .32
        ground = [min(0, sx_ * hz) - pad, min(0, sy_ * hz) - pad, fw + max(0, sx_ * hz) + pad,
                  fh + max(0, sy_ * hz) + pad]
        for x in (ground[0], ground[2]):
            for y in (ground[1], ground[3]):
                u, v = proj.project(x, y, 0)
                X0, Y0, X1, Y1 = min(X0, u), min(Y0, v), max(X1, u), max(Y1, v)
    OX, OY = int(math.floor(X0)) - 2, int(math.floor(Y0)) - 2
    CW, CH = int(math.ceil(X1)) - OX + 3, int(math.ceil(Y1)) - OY + 3
    N = CW * CH
    T = np.full(N, -1e18)
    ID = np.full(N, -1, np.int32)
    NRM = np.zeros((N, 3))
    # --- what the viewer sees: per solid, the rays through its screen box
    for si, s in enumerate(S):
        u0, v0, u1, v1 = sbb[si]
        px0, px1 = max(0, int(math.floor(u0 - OX)) - 1), min(CW - 1, int(math.ceil(u1 - OX)) + 1)
        py0, py1 = max(0, int(math.floor(v0 - OY)) - 1), min(CH - 1, int(math.ceil(v1 - OY)) + 1)
        if px1 < px0 or py1 < py0:
            continue
        gx, gy = np.meshgrid(np.arange(px0, px1 + 1), np.arange(py0, py1 + 1))
        gx, gy = gx.ravel(), gy.ravel()
        O, D = proj.ray(gx + .5 + OX, gy + .5 + OY)
        t, n, ok = _seen(s, O, D)
        idx = gy * CW + gx
        better = ok & (t > T[idx])
        idx = idx[better]
        T[idx], ID[idx], NRM[idx] = t[better], si, n[better]
    hit = np.nonzero(ID >= 0)[0]
    px, py = hit % CW, hit // CW
    O, D = proj.ray(px + .5 + OX, py + .5 + OY)
    P = O + T[hit][:, None] * D
    n = NRM[hit]
    ids = ID[hit]
    mats = [_mat(s.m, materials) for s in S]
    glow = np.array([mats[i].glow or S[i].glow for i in range(len(S))])[ids]
    no_self = np.array([s.noSelf for s in S])[ids]
    no_shadow = np.array([s.noShadow for s in S])[ids]
    # --- light: the artist's diffuse, a flat x0.8 when turned from the sun or shaded by another part, a darker foot
    f = np.clip(.7 + .3 * (n @ proj.left) + .1 * (n @ proj.right) + .32 * n[:, 2], .5, 1.1)
    away = (n @ L) < .05
    test = ~away & ~no_self & ~glow
    shaded = np.zeros(len(hit), bool)
    if test.any():
        Q = P[test] + n[test] * .6
        blocked = np.zeros(len(Q), bool)
        for s in S:
            if s.noShadow:
                continue
            m = ~blocked & _ray_box(_mbox(s), Q, L)
            if not m.any():
                continue
            _, t1, _, _, ok = _hit(s, Q[m], L)
            hitm = ok & (t1 > .8)
            sub = np.nonzero(m)[0]
            blocked[sub[hitm]] = True
        shaded[np.nonzero(test)[0]] = blocked
    f = np.where((away & ~no_self) | shaded, f * .8, f)
    foot = (P[:, 2] < 7) & (n[:, 2] < .6) & ~no_shadow
    f = np.where(foot, f * (.8 + .2 * np.maximum(0, P[:, 2]) / 7), f)
    li = np.where(f > bands[0], 0, np.where(f > bands[1], 1, np.where(f > bands[2], 2, np.where(f > bands[3], 3, 4))))
    x, y, z = P[:, 0] / K, P[:, 1] / K, P[:, 2]
    col = np.zeros((len(hit), 3))
    lvl = li.copy()
    for si, s in enumerate(S):
        m = ids == si
        if not m.any():
            continue
        M = mats[si]
        if M.glow or s.glow:
            if M.tex == 'neon':                 # scanlines: bright and less bright rows, a hot fleck here and there
                k = hh(px[m], py[m], 3)
                t = np.where(py[m] % 2 == 0, 0, 1)
                t = np.where(k < .12, 0, t)
            else:                               # a flame: tones 0/1/2 by hash, 30/40/30%
                k = hh(px[m], py[m], 3)
                t = np.where(k < .3, 0, np.where(k < .7, 1, 2))
            col[m] = M.r[t]
            lvl[m] = 0
            continue
        l2 = li[m]
        if s.dots is not None:
            dm, dp = s.dots
            dots = hh(np.floor(x[m] * 16 / 1.5), np.floor(y[m] * 16 / 1.5) + np.floor(z[m] / 1.5) * 7, 13) < dp
        else:
            dots = np.zeros(m.sum(), bool)
        t = np.clip(_tex(M.tex, x[m], y[m], z[m], n[m], l2, sd), 0, 4).astype(int)
        c = M.r[t]
        if dots.any():
            D2 = _mat(s.dots[0], materials)
            c[dots] = D2.r[np.where(l2[dots] < 2, 1, 2)]
        col[m] = c
        lvl[m] = t
    # --- outline: the silhouette darkest and cooled, a nearer part's edge over a farther one two tones darker
    out = col.copy()
    if outline:
        grid = np.full((CH + 2, CW + 2), -1, np.int32)
        grid[1:-1, 1:-1] = ID.reshape(CH, CW)
        tg = np.full((CH + 2, CW + 2), -1e18)
        tg[1:-1, 1:-1] = T.reshape(CH, CW)
        X, Y = px + 1, py + 1
        edge = (grid[Y, X + 1] < 0) | (grid[Y, X - 1] < 0) | (grid[Y + 1, X] < 0) | (grid[Y - 1, X] < 0)
        tt = T[hit]
        step = ((grid[Y - 1, X] >= 0) & (tg[Y - 1, X] - tt > SEAM)) | ((grid[Y, X - 1] >= 0) & (tg[Y, X - 1] - tt > SEAM))
        lineable = ~glow & ~np.array([s.noLine for s in S])[ids]
        R4 = np.array([mats[i].r[4] for i in range(len(S))])[ids]
        e = edge & lineable
        out[e] = R4[e] * [.72, .72, .78] + [0, 0, 6]
        st = step & ~edge & lineable
        if st.any():
            Rall = np.array([mats[i].r for i in range(len(S))])
            out[st] = Rall[ids[st], np.minimum(4, lvl[st] + 2)]
    img = np.zeros((CH, CW, 4), np.uint8)
    img[py, px, :3] = np.clip(np.round(out), 0, 255).astype(np.uint8)
    img[py, px, 3] = 255
    sprite = Image.fromarray(img, 'RGBA')
    # --- the ground shadow
    shade_img = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
    if shadow and ground is not None:
        shade_img = _ground_shadow(S, proj, ground, SUN, OX, OY, CW, CH)
    elif shadow:
        shade_img = _strip_shadow(model, proj, OX, OY, CW, CH)
    ax, ay = proj.project(fw / 2.0, fh / 2.0, 0)
    anchor = (int(round(ax - OX)), int(round(ay - OY)))
    jets = []
    for j in model.jets:
        u, v = proj.project(j[0], j[1], j[2])
        jets.append((int(round(u - OX)), int(round(v - OY))) + tuple(j[3:]))
    sprite.info['jets'] = jets
    return sprite, shade_img, anchor


def _blur(f, r, passes=2):
    for _ in range(passes):
        for ax in (1, 0):
            p = np.pad(f, [(r, r) if i == ax else (0, 0) for i in range(2)], mode='edge')
            c = np.cumsum(p, axis=ax)
            c = np.concatenate([np.zeros_like(c.take([0], axis=ax)), c], axis=ax)
            n = f.shape[ax]
            f = (c.take(range(2 * r + 1, 2 * r + 1 + n), axis=ax) - c.take(range(0, n), axis=ax)) / (2 * r + 1)
    return f


def _shadow_rgba(alpha, CW, CH):
    im = np.zeros((CH, CW, 4), np.uint8)
    im[..., 0], im[..., 1], im[..., 2] = SHADOW_RGB
    im[..., 3] = np.clip(np.round(alpha * 255), 0, 255).astype(np.uint8)
    return Image.fromarray(im, 'RGBA')


def _ground_shadow(S, proj, ground, SUN, OX, OY, CW, CH):
    """Sun field (1 where a ray from the ground toward the sun hits a part taller than 1 px) and contact field (how
    low the nearest thing overhead is: 1 on the ground, 0 by 14 px up), blurred r1 and r2, laid as
    A = 1 - (1 - sun*.4)(1 - ao*.62) in the cool shadow colour."""
    gx, gy = np.meshgrid(np.arange(CW), np.arange(CH))
    gx, gy = gx.ravel(), gy.ravel()
    O, D = proj.ray(gx + .5 + OX, gy + .5 + OY)
    t = -O[:, 2] / D[2]
    G = O + t[:, None] * D
    G[:, 2] = .5
    x, y = G[:, 0] / K, G[:, 1] / K
    inside = (x >= ground[0]) & (x <= ground[2]) & (y >= ground[1]) & (y <= ground[3])
    sunf, ao = np.zeros(len(G)), np.zeros(len(G))
    idx = np.nonzero(inside)[0]
    Gi = G[idx]
    lit = np.zeros(len(idx), bool)
    for s in S:
        if s.noShadow or s.bb[5] <= 1:
            continue
        m = ~lit & _ray_box(_mbox(s), Gi, SUN)
        if not m.any():
            continue
        _, t1, _, _, ok = _hit(s, Gi[m], SUN)
        sub = np.nonzero(m)[0]
        lit[sub[ok & (t1 > 0)]] = True
    sunf[idx] = lit
    UP = np.array([0, 0, 1.0])
    o = np.zeros(len(idx))
    for s in S:
        if s.noShadow or s.bb[2] >= 14:
            continue
        b = s.bb
        m = (Gi[:, 0] / K >= b[0] - .02) & (Gi[:, 0] / K <= b[3] + .02) & (Gi[:, 1] / K >= b[1] - .02) & \
            (Gi[:, 1] / K <= b[4] + .02) & (o < 1)
        if not m.any():
            continue
        t0, t1, _, _, ok = _hit(s, Gi[m], UP)
        ok &= t1 > 0
        zz = np.maximum(0, t0 + .5)
        sub = np.nonzero(m)[0][ok]
        o[sub] = np.maximum(o[sub], 1 - zz[ok] / 14)
    ao[idx] = np.clip(o, 0, 1)
    sunf = _blur(sunf.reshape(CH, CW), 1)
    ao = _blur(ao.reshape(CH, CW), 2)
    A = 1 - (1 - np.minimum(1, sunf) * .4) * (1 - np.minimum(1, ao) * .62)
    return _shadow_rgba(np.where(A < .01, 0, A), CW, CH)


def _strip_shadow(model, proj, OX, OY, CW, CH):
    """A flat (side) view cannot show the ground: a soft contact strip under the base instead."""
    us = [proj.project(x, y, 0)[0] for x in (0, model.w) for y in (0, model.h)]
    cx = (min(us) + max(us)) / 2 - OX
    rx = (max(us) - min(us)) / 2 + 2
    cy = proj.project(model.w / 2, model.h / 2, 0)[1] - OY
    ry = 2.2
    yy, xx = np.mgrid[0:CH, 0:CW]
    d = ((xx + .5 - cx) / rx) ** 2 + ((yy + .5 - cy) / ry) ** 2
    return _shadow_rgba(np.where(d < 1, np.power(np.clip(1 - d, 0, 1), .8) * .55, 0), CW, CH)


def flatten(sprite, shadow, ground=None):
    """Shadow under sprite on one image (optionally on a ground colour)."""
    base = Image.new('RGBA', sprite.size, ground if ground else (0, 0, 0, 0))
    if isinstance(ground, str):
        h = ground.lstrip('#')
        base = Image.new('RGBA', sprite.size, tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,))
    return Image.alpha_composite(Image.alpha_composite(base, shadow), sprite)


def height_people(model, ref_h=29):
    """The model's true height in people: its tallest solid's top (z pixels) over the reference figure's height.
    Use this, not the sprite's screen height, to check a prop against a scale table (on screen an iso prop also
    rises by half its footprint's depth)."""
    return max(s.bb[5] for s in model.solids) / float(ref_h)


def four_facings(model, proj, **kw):
    """The model turned a quarter at a time (rot 0..3) and painted each time: [Image x4], each the sprite composited
    over its own shadow. Pass paint() options as keywords."""
    out = []
    for r in range(4):
        sp, sh, _ = paint(turn(model, r), proj, **kw)
        out.append(flatten(sp, sh))
    return out


def turntable_sheet(model, proj, path, scale=3, ground='#6a9a46', **kw):
    """A review sheet of the four facings, enlarged, on a ground colour, with a 1x row. Returns the path."""
    import pixelkit
    imgs = four_facings(model, proj, **kw)
    nm = model.name or 'model'
    pixelkit.contact_sheet([('%s rot %d' % (nm, r), im) for r, im in enumerate(imgs)], path, scale, ground=ground,
                           cols=4)
    return path


# ---------------------------------------------------------------------------------------------------- builders: parts
def wheel(cx, cy, r, axis='y', felloe='oak', tyre='iron', spokes='wood'):
    """An upright spoked wheel: an iron tyre round a wooden felloe, 6/8/10 spokes by size from a turned hub, a cap.
    (cx, cy) the centre on the ground in tiles, r its radius in px, its axle along `axis`. -> [Solid]."""
    t = .075 if r >= 7 else .06
    dx, dy = (t, 0) if axis == 'x' else (0, t)
    A = lambda k: [cx - dx * k, cy - dy * k, r]
    B = lambda k: [cx + dx * k, cy + dy * k, r]
    out = [rod(A(1), B(1), r, tyre, cut=[rod(A(2), B(2), r - 1.1, tyre)]),
           rod(A(.8), B(.8), r - 1, felloe, cut=[rod(A(2), B(2), r - 2.6, felloe)])]
    n = 10 if r >= 9 else 8 if r >= 6 else 6
    hub = max(1.5, r * .22)
    for k in range(n):
        a = (k + .5) / n * math.pi * 2
        c, s = math.cos(a), math.sin(a)
        at = (lambda rr: [cx, cy + c * rr / K, r + s * rr]) if axis == 'x' else \
             (lambda rr: [cx + c * rr / K, cy, r + s * rr])
        out.append(rod(at(hub * .7), at(r - 2), .7 if r >= 8 else .55, spokes, noLine=True))
    out += [rod(A(1.6), B(1.6), hub, felloe), rod(A(2.3), B(2.3), hub * .55, tyre)]
    return out


def crown(cx, cy, z, R, Rz, n, mat, seed=0, flat=.8, dots=None, a0=0.0):
    """Foliage as lumps: a core ellipsoid and n clumps round it plus one on top, each lit and self-shadowed on its
    own so the crown reads as masses with shade between them (never one ball). (cx, cy) tiles, z px the crown's
    middle, R its radius in tiles, Rz its half height in px. -> [Solid]."""
    o = {'dots': dots} if dots else {}
    out = [ell(cx, cy, z, R * .78, R * .78, Rz * .78, mat, **o)]
    for k in range(n):
        a = (k + hh(k, seed, 1) * .7) / n * math.pi * 2 + a0
        rr = R * (.42 + .22 * hh(k, seed, 2))
        zz = z + (hh(k, seed, 3) - .45) * Rz * .9
        s = R * (.36 + .16 * hh(k, seed, 4))
        out.append(ell(cx + math.cos(a) * rr, cy + math.sin(a) * rr, zz, s, s, s * K * flat, mat, **o))
    t = R * .44
    out.append(ell(cx + (hh(9, seed, 5) - .5) * R * .3, cy + (hh(9, seed, 6) - .5) * R * .3, z + Rz * .62, t, t,
                   t * K * flat, mat, **o))
    return out


def awning(x0, y0, x1, y1, z_hi, z_lo, m1, m2, frame='oak'):
    """A striped awning high at the back (y0) and low at the front (y1), stripes m1/m2 down the slope, a scalloped
    valance along the front edge and a rail. -> [Solid]."""
    n = max(2, int(round((x1 - x0) / .3)))
    sw = (x1 - x0) / n
    out = []
    for k in range(n):
        a, b = x0 + k * sw, x0 + (k + 1) * sw
        m = m2 if k % 2 else m1
        out += [pent(a, y0, b, y1, z_hi, z_lo, 'y', m), box(a, y1 - .015, z_lo - 4.6, b, y1 + .015, z_lo, m, noLine=True),
                ell((a + b) / 2, y1, z_lo - 4.6, sw * .5, .02, 1.8, m, noLine=True, noShadow=True)]
    out.append(rod([x0, y1 + .01, z_lo - .4], [x1, y1 + .01, z_lo - .4], .7, frame, noLine=True))
    return out


def _barrel_parts(x, y, z, r, h, mat='oak', hoop='iron', lid='wood'):
    return [cone(x, y, r * .9, r, z, z + h / 2, mat), cone(x, y, r, r * .9, z + h / 2, z + h, mat),
            cyl(x, y, r * 1.02, z + h * .18, z + h * .18 + 1.2, hoop, noLine=True),
            cyl(x, y, r * 1.02, z + h * .78, z + h * .78 + 1.2, hoop, noLine=True),
            cyl(x, y, r * .86, z + h, z + h + .6, lid, noLine=True)]


def _crate_parts(x0, y0, z, sx, sy, hgt, mat='wood', frame='oak', contents=None):
    x1, y1 = x0 + sx, y0 + sy
    o = {'cut': [box(x0 + .03, y0 + .03, z + 2, x1 - .03, y1 - .03, z + 30, mat)]} if contents else {}
    out = [box(x0, y0, z, x1, y1, z + hgt, mat, **o)]
    for f in (.28, .72):
        out.append(box(x0 - .008, y0 - .008, z + hgt * f - .5, x1 + .008, y1 + .008, z + hgt * f + .5, frame,
                       noLine=True))
    if contents:
        fr = 2.8 if contents == 'pumpkin' else 2.2
        for i in range(3):
            for j in range(2):
                out.append(sph(x0 + sx * (i + .5) / 3, y0 + sy * (j + .5) / 2, z + hgt - .6, fr, contents))
    else:
        out.append(box(x0 - .01, y0 - .01, z + hgt, x1 + .01, y1 + .01, z + hgt + 1, frame))
    return out


def _sack(x, y, z, r, up, m):
    if up:
        return [ell(x, y, z + 5.6, r, r * .88, 6, m), ell(x, y, z + 11.8, r * .42, r * .38, 2.4, m),
                cyl(x, y, r * .3, z + 10, z + 11, 'rope', noLine=True)]
    return [ell(x, y, z + 3.8, r * 1.3, r * .9, 4.2, m), ell(x + r * 1.25, y, z + 3.8, r * .36, r * .32, 2, m),
            rod([x + r * 1.02, y, z + 3.8], [x + r * 1.12, y, z + 3.8], 1.9, 'rope', noLine=True)]


def _basket(x, y, z, r, fm, sd):
    out = [cone(x, y, r * .78, r, z, z + 5, 'straw', cut=[cyl(x, y, r * .84, z + 2, z + 20, 'straw')]),
           cyl(x, y, r * 1.03, z + 4.2, z + 5.1, 'wood', noLine=True)]
    if fm == 'bread':
        for k in range(3):
            a = k * 2.1 + hh(k, sd, 3)
            out.append(ell(x + math.cos(a) * r * .38, y + math.sin(a) * r * .38, z + 5.4, r * .42, r * .26, 2.2, 'bread'))
        return out
    fr = 3 if fm == 'pumpkin' else 2.7 if fm == 'cabbage' else 2
    for k in range(6):
        a = k / 6 * math.pi * 2 + hh(k, sd, 4)
        out.append(sph(x + math.cos(a) * r * .5, y + math.sin(a) * r * .5, z + 4.6 + hh(k, sd, 5), fr, fm))
    out.append(sph(x, y, z + 6.8, fr, fm))
    return out


def _load(kind, x0, y0, x1, y1, z, sd):
    """A cart's load on the bed from (x0, y0) to (x1, y1) at height z."""
    xm, ym, Ln, Wd = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
    h = lambda k: hh(k, sd, 61)
    out = []
    if kind == 'hay':
        out += [ell(xm, ym, z + 9, Ln / 2 + .1, Wd / 2 + .16, 15, 'hay'),
                ell(xm - Ln * .18, ym - .04, z + 20, Ln * .3, Wd * .42, 8, 'hay'),
                ell(xm + Ln * .2, ym + .05, z + 19, Ln * .27, Wd * .4, 7.5, 'hay')]
        for k in range(8):
            x, upw = x0 + .08 + h(k) * (Ln - .16), h(k + 9) < .5
            y = y0 - .15 if upw else y1 + .15
            out.append(rod([x, y, z + 7 + h(k + 3) * 8], [x + (h(k + 5) - .5) * .12, y + (-.04 if upw else .04),
                                                           z + h(k + 4) * 3], .6, 'straw', noLine=True))
    elif kind == 'logs':
        for dy, dz in ((.17, 3.4), (.39, 3.4), (.61, 3.4), (.83, 3.4), (.28, 9.6), (.5, 9.6), (.72, 9.6), (.39, 15.6),
                       (.61, 15.6)):
            y = y0 + dy * Wd
            out += [rod([x0 - .12, y, z + dz], [x1 + .12, y, z + dz], 3.3, 'bark'),
                    rod([x1 + .1, y, z + dz], [x1 + .13, y, z + dz], 2.6, 'wood', noLine=True)]
    elif kind == 'barrels':
        n = max(1, int(round(Ln / .38)))
        r = min(.17, Ln / n * .44)
        rows = [y0 + Wd * .27, y1 - Wd * .27] if Wd > .45 else [ym]
        for i in range(n):
            for y in rows:
                out += _barrel_parts(x0 + (i + .5) * Ln / n, y, z, r, 11)
    elif kind == 'sacks':
        n = max(1, int(round(Ln / .3)))
        for i in range(n):
            for j, y in ((0, y0 + Wd * .28), (1, y1 - Wd * .28)):
                out += _sack(x0 + (i + .5) * Ln / n - (0 if j else .04), y, z, .12, h(i * 3 + j + 20) < .45,
                             'canvas' if h(i * 2 + j) < .7 else 'cloth')
    elif kind == 'produce':
        n = max(1, int(round(Ln / .32)))
        r = min(.15, Ln / n * .44)
        for i in range(n):
            for j, y in ((0, y0 + Wd * .28), (1, y1 - Wd * .28)):
                k = h(i * 5 + j)
                out += _basket(x0 + (i + .5) * Ln / n, y, z, r, 'apple' if k < .3 else 'cabbage' if k < .55 else
                               'pumpkin' if k < .78 else 'bread', sd + i * 2 + j)
    elif kind == 'crates':
        n = max(1, int(round(Ln / .36)))
        cw = Ln / n
        lanes = [(y0 + .01, Wd / 2 - .02), (ym + .01, Wd / 2 - .02)] if Wd > .45 else [(y0 + .01, Wd - .02)]
        for i in range(n):
            for yy, ww in lanes:
                k = h(i * 7 + int(round(yy * 10)))
                out += _crate_parts(x0 + i * cw + .015, yy, z, cw - .03, ww, 7.5, 'oak' if k > .8 else 'wood', 'oak',
                                    ['apple', 'cabbage', 'pumpkin'][i % 3] if k < .45 else None)
    elif kind == 'cloth':
        C = ['red', 'blue', 'ochre', 'green', 'purple', 'cream']
        n = max(2, int(round(Ln / .16)))
        for i in range(n):
            out.append(rod([x0 + (i + .5) * Ln / n, y0 + .03, z + 2.6], [x0 + (i + .5) * Ln / n, y1 - .03, z + 2.6], 2.5,
                           C[int(h(i) * len(C))]))
    return out


# ---------------------------------------------------------------------------------------------------- builders: props
def crate(size=.58, height=12, mat='wood', frame='oak', contents=None, stacked=False):
    """A slatted crate (two battens round it, a lid) or open with `contents` heaped in it ('apple', 'cabbage',
    'pumpkin'); stacked puts a smaller one on top. -> Model 1x1."""
    o = (1 - size) / 2
    s = _crate_parts(o, o, 0, size, size, height, mat, frame, contents)
    if stacked:
        q = size * .7
        s += _crate_parts(.5 - q / 2 + .03, .5 - q / 2 - .02, height + 1, q, q, height * .75, frame, frame)
    return Model(1, 1, s, name='crate')


def barrel(r=.28, h=20, mat='oak', hoop='iron', lid='wood'):
    """A barrel standing: two cones bulging at the middle, two iron hoops, a lid. r tiles, h px. -> Model 1x1."""
    return Model(1, 1, _barrel_parts(.5, .5, 0, r, h, mat, hoop, lid), name='barrel')


def bench(seat='oak', ends='iron', back=True):
    """A park bench: a slatted seat at 7-9 px (a seat is a quarter of a person), a back to 16 px, two cast ends."""
    s = [box(.08, .38, 7, .92, .62, 9, seat), box(.12, .4, 0, .2, .6, 7, ends), box(.8, .4, 0, .88, .6, 7, ends)]
    if back:
        s.append(box(.08, .6, 9, .92, .66, 16, seat))
    return Model(1, 1, s, name='bench')


def lamp(pole='iron', flame='fire', foot='stone', kind='caged'):
    """A street lamp about 1.6-1.8 people tall: 'caged' (a lantern of four bars over a glowing core on a stone foot)
    or 'double' (two lanterns on a crossarm). The flame material is emissive (no light, no outline)."""
    s = []
    if kind == 'double':
        s += [prism(.5, .5, .12, 0, 4, pole, 8), cyl(.5, .5, .045, 4, 40, pole), rod([.2, .5, 40], [.8, .5, 40], 1, pole),
              sph(.5, .5, 42, 1.8, pole)]
        for x in (.22, .78):
            s += [rod([x, .5, 40], [x, .5, 37], .4, pole, noLine=True), box(x - .07, .43, 30, x + .07, .57, 36.5, flame),
                  cone(x, .5, .1, .02, 36.5, 39, pole), box(x - .075, .425, 29, x + .075, .575, 30, pole, noLine=True)]
    else:
        s += [prism(.5, .5, .18, 0, 4, foot, 6), prism(.5, .5, .12, 4, 8, foot, 6), cyl(.5, .5, .05, 8, 36, pole),
              cyl(.5, .5, .08, 35, 37, pole), box(.41, .41, 37, .59, .59, 46, flame)]
        for x, y in ((.41, .41), (.59, .41), (.41, .59), (.59, .59)):
            s.append(box(x - .02, y - .02, 37, x + .02, y + .02, 46, pole, noLine=True))
        s += [cone(.5, .5, .15, .02, 46, 51, pole), sph(.5, .5, 52, 1.2, pole)]
    return Model(1, 1, s, name='lamp')


def cart(kind='market', canopy=True, colours=('red', 'cream'), seed=0, wheel_r=10.5, four=False):
    """A two-wheeled market cart along +x (2x1): sills, a planked bed at 13 px (a little over a man's waist), boarded
    sides on stakes (or hay racks for 'hay'/'logs'), spoked wheels under the middle, shafts propped level on a stick;
    a striped canopy on four poles (high at the back, 45 px, low at the front, 37 px) and a trader's board.
    kind: the load: 'market' (baskets of produce and sacks), 'crates', 'sacks', 'barrels', 'hay', 'logs', 'cloth'.
    four=True: a four-wheeled wagon (front pair smaller). -> Model 2x1."""
    x0, ln, y0, wd = .08, 1.28, .17, .66
    x1, y1, ym = x0 + ln, y0 + wd, y0 + wd / 2
    bz, sh = 13.0, 4.6
    top = bz + 1.6 + sh
    s = [box(x0 + .03, y0 + .08, bz - 2.2, x1 - .02, y0 + .16, bz, 'oak'),
         box(x0 + .03, y1 - .16, bz - 2.2, x1 - .02, y1 - .08, bz, 'oak')]
    npl = max(3, int(round(ln / .17)))
    for k in range(npl):
        s.append(box(x0 + k * ln / npl, y0, bz, x0 + (k + 1) * ln / npl, y1, bz + 1.6, 'wood' if k % 2 else 'oak',
                     noLine=k > 0))
    racks = kind in ('hay', 'logs')
    if not racks:
        for ya, yb in ((y0, y0 + .05), (y1 - .05, y1)):
            s += [box(x0, ya, bz + 1.6, x1, yb, bz + 1.6 + sh * .48, 'wood'),
                  box(x0, ya, bz + 1.6 + sh * .55, x1, yb, top, 'wood')]
            x = x0 + .04
            while x < x1:
                s.append(box(x - .025, ya - .02, bz - 1.5, x + .025, yb + .02, top + 1.2, 'oak'))
                x += max(.26, ln / 5)
        s += [box(x0, y0, bz + 1.6, x0 + .05, y1, top, 'wood'), box(x1 - .05, y0, bz + 1.6, x1, y1, top - 1, 'wood')]
    else:
        for y in (y0 - .02, y1 + .02):
            s += [rod([x0 - .02, y, top + 2], [x1 + .02, y, top + 2], .9, 'wood'),
                  rod([x0, y, bz + 5], [x1, y, bz + 5], .8, 'wood', noLine=True)]
            for i in range(6):
                s.append(rod([x0 + .05 + i * ln / 5, y, bz], [x0 + .05 + i * ln / 5, y, top + 2.6], .75, 'oak'))
    wx = [x0 + .3, x1 - .3] if four else [x0 + ln * .5]
    for x in wx:
        r = wheel_r * .84 if four and x > x0 + ln / 2 else wheel_r
        for y in (y0 - .09, y1 + .09):
            s += wheel(x, y, r, 'y')
        s += [rod([x, y0 - .04, r], [x, y1 + .04, r], 1.3, 'iron', noLine=True),
              box(x - .07, y0 + .1, min(r, bz - 2.2), x + .07, y1 - .1, bz - 1.8, 'oak')]
    if kind == 'market':
        xs = x0 + ln * .58
        s += _load('produce', x0 + .06, y0 + .06, xs, y1 - .06, bz + 1.6, seed)
        s += _load('sacks', xs + .02, y0 + .06, x1 - .06, y1 - .06, bz + 1.6, seed)
    else:
        s += _load(kind, x0 + .06, y0 + .06, x1 - .06, y1 - .06, bz + 1.6, seed)
    # the shafts, propped level on a stick
    sx, ez = x1 + .62, bz - 2
    for y in (ym - .27, ym + .27):
        s += [rod([x0 + .1, y, bz - 1], [x1, y, bz - 1], 1.1, 'oak', noLine=True), rod([x1 - .05, y, bz - 1], [sx, y, ez], 1.1, 'wood')]
    s += [rod([x1 + .3, ym - .27, (bz - 1) * .6 + ez * .4], [x1 + .3, ym + .27, (bz - 1) * .6 + ez * .4], .7, 'wood', noLine=True),
          rod([sx - .08, ym, ez], [sx + .02, ym, 0], 1, 'oak'), rod([sx - .08, ym - .27, ez], [sx - .08, ym + .27, ez], .8, 'oak', noLine=True)]
    if canopy:
        m1, m2 = colours
        for x, y, z in ((x0 + .03, y0 + .03, 45), (x1 - .03, y0 + .03, 45), (x0 + .03, y1 - .03, 37), (x1 - .03, y1 - .03, 37)):
            s.append(box(x - .025, y - .025, 13, x + .025, y + .025, z, 'oak'))
        s += awning(x0 - .04, y0 - .06, x1 + .04, y1 + .12, 46, 36, m1, m2)
        s += [box(x0 + .25, y0 + .02, 30, x0 + .7, y0 + .05, 37, 'cream'),
              box(x0 + .27, y0 + .015, 32, x0 + .68, y0 + .02, 35, m1, noLine=True)]
    return Model(2, 1, s, seed=seed, name='cart')


def stall(goods=0, colours=None, seed=0):
    """A market stall (2x1): trestles under a counter at a trader's waist (15 px), a cloth skirt in folds with a
    coloured hem, posts, a back shelf of stock, a striped awning high at the back (49) and a head over the counter at
    the front (37). goods 0 apples, 1 greens, 2 fish, 3 cloth, 4 pots and bread."""
    g = goods % 5
    m1, m2 = colours or [('red', 'cream'), ('green', 'cream'), ('blue', 'cream'), ('purple', 'ochre'), ('ochre', 'cream')][g]
    x0, x1, z = .06, 1.94, 15.0
    W = x1 - x0
    s = []
    for x in (x0 + .1, x1 - .1):
        s += [rod([x, .44, 0], [x, .62, z - 1.6], .9, 'oak'), rod([x, .86, 0], [x, .68, z - 1.6], .9, 'oak'),
              rod([x, .5, 5], [x, .8, 5], .6, 'oak', noLine=True)]
    s += [box(x0 + .02, .4, z - 1.6, x1 - .02, .9, z, 'oak'), box(x0, .38, z - .4, x1, .92, z, 'wood')]
    nf = max(4, int(round(W / .13)))
    for k in range(nf):
        a = x0 + .03 + k * (W - .06) / nf
        b = a + (W - .06) / nf
        d = .012 if k % 2 else 0
        s += [box(a, .905 + d, 3.5, b, .925 + d, z - .4, 'cream', noLine=k > 0),
              box(a, .907 + d, 3.5, b, .928 + d, 5.4, m1, noLine=True)]
    for x in (x0 + .04, x1 - .04):
        s += [box(x - .035, .28, 0, x + .035, .35, 48, 'oak'), box(x - .035, .9, 0, x + .035, .97, 36, 'oak')]
    s += [box(x0 + .08, .28, 24, x1 - .08, .4, 25.4, 'wood'), rod([x0 + .04, .31, 34], [x1 - .04, .31, 34], .7, 'oak', noLine=True)]
    n = max(2, int(round(W / .22)))
    for i in range(n):
        x, k = x0 + .14 + i * (W - .28) / max(1, n - 1), hh(i, seed, 21)
        if g == 3:
            s.append(rod([x, .31, 27.4], [x, .38, 27.4], 2.2, ['red', 'blue', 'ochre', 'green', 'purple'][i % 5]))
        elif g == 2:
            s += [rod([x, .33, 33.5], [x, .33, 27], .3, 'rope', noLine=True), ell(x, .33, 24.5, .03, .025, 3.5, 'fish')]
        else:
            s += [cone(x, .34, .045, .055, 25.4, 29.4 + k * 3, 'clay' if k < .5 else 'cream'),
                  cyl(x, .34, .035, 29.4 + k * 3, 30.4 + k * 3, 'oak', noLine=True)]
    s += awning(x0 - .02, .2, x1 + .02, 1.06, 49, 37, m1, m2)
    if g == 0:
        for i in range(3):
            x = x0 + W * (i + .5) / 3
            s.append(box(x - .24, .43, z, x + .24, .86, z + 4, 'wood', cut=[box(x - .2, .47, z + 2, x + .2, .82, z + 20, 'wood')]))
            for dx, dy in ((-.12, -.08), (.12, -.08), (0, .08), (-.13, .1), (.13, .1), (0, -.06)):
                s.append(sph(x + dx, .64 + dy, z + 5, 2.3, 'green' if i == 1 else 'apple'))
    elif g == 1:
        x = x0 + .2
        while x < x1 - .1:
            s += [sph(x, .55, z + 3, 3.3, 'cabbage'), sph(x + .12, .76, z + 2.6, 2.8, 'pumpkin' if hh(x * 10, seed, 2) < .5 else 'cabbage')]
            x += .33
    elif g == 2:
        s.append(box(x0 + .06, .42, z, x1 - .06, .88, z + 1.2, 'pale', noLine=True))
        for y in (.52, .66, .8):
            x = x0 + .18
            while x < x1 - .1:
                s.append(ell(x + (.12 if y == .66 else 0), y, z + 2.4, .13, .045, 1.8, 'fish'))
                x += .3
    elif g == 3:
        C = ['red', 'blue', 'ochre', 'green', 'purple', 'cream']
        for k in range(int(round(W / .21))):
            s.append(rod([x0 + .16 + k * .21, .44, z + 2.6], [x0 + .16 + k * .21, .84, z + 2.6], 2.6, C[k % 6]))
    else:
        x = x0 + .2
        while x < x1 - .1:
            s += [cone(x, .56, .09, .12, z, z + 6, 'clay', cut=[cyl(x, .56, .07, z + 3, z + 12, 'clay')]),
                  cyl(x, .56, .08, z + 6, z + 7, 'clay'), ell(x + .17, .77, z + 2, .09, .05, 2.4, 'bread')]
            x += .42
    return Model(2, 1, s, seed=seed, name='stall')


def tree(kind='oak', seed=0, leaf=None, bark=None, snow=False):
    """A tree, stretched to a believable height against a 29-px person (oak ~2.3 people, birch ~2.0, pine ~2.5):
    'oak' (2x2: a tapering trunk, a root flare, three boughs, a crown of lumps), 'birch' (slim white trunk, airy
    crown), 'pine' (tiers of cones, snow-dusted with snow=True), 'fruit' (a gnarled trunk splitting into five
    crooked boughs, a clump at each end, fruit dotted in), 'palm' (a leaning ringed trunk, drooping fronds,
    coconuts). leaf/bark override the materials."""
    s = []
    if kind == 'oak':
        # a short, stout trunk splitting into boughs that show under a broad crown of lumps (the crown sits low:
        # a grown oak's foliage starts about a man's height up), stretched 1.25 to ~2.3 people
        c, m, b = 1.0, leaf or ['oakleaf', 'leaf', 'oakleaf', 'hedge'][seed % 4], bark or 'bark'
        big = seed % 2 == 0
        R, zc = (1.08, 35) if big else (.92, 32)
        s.append(cone(c, c, .22, .14, 0, 22, b))
        for k in range(4):
            a = k * math.pi / 2 + .5 + hh(k, seed, 11) * .6
            s.append(ell(c + math.cos(a) * .17, c + math.sin(a) * .17, 1, .15, .15, 2.8, b))
        for k in range(5):
            a = k * 2 * math.pi / 5 + .3 + hh(k, seed, 12) * .5
            mid = [c + math.cos(a) * .3, c + math.sin(a) * .3, 24 + hh(k, seed, 13) * 3]
            s += [rod([c, c, 16 + k], mid, 2.3 - k * .2, b),
                  rod(mid, [c + math.cos(a) * .62, c + math.sin(a) * .62, 30 + hh(k, seed, 14) * 4], 1.4, b)]
        s += crown(c, c, zc, R, 14, 10, m, seed)
        for k in range(3):                            # lower clumps hanging off the boughs, so the crown has a skirt
            a = k * 2.1 + 1 + hh(k, seed, 15)
            s.append(ell(c + math.cos(a) * R * .7, c + math.sin(a) * R * .7, zc - 9, R * .32, R * .32, R * .32 * K * .7, m))
        return Model(2, 2, scale_z(s, 1.25), seed=seed, name='oak')
    if kind == 'birch':
        c, m, b = .5, leaf or 'birchleaf', bark or 'birch'
        s += [cone(c, c, .09, .055, 0, 36, b), rod([c, c, 22], [c + .16, c - .08, 30], 1, b)]
        if seed % 2:
            s.append(rod([c + .04, c + .04, 0], [c + .22, c + .16, 32], 2, b))
            s += crown(c + .2, c + .15, 32, .24, 8, 3, m, seed + 7, flat=.9)
        s += crown(c, c, 33, .44, 14, 7, m, seed, flat=.95)
        return Model(1, 1, scale_z(s, 1.3), seed=seed, name='birch')
    if kind == 'pine':
        c, m = .5, leaf or 'pine'
        tall = seed % 2
        s.append(cyl(c, c, .06, 0, 8, bark or 'bark'))
        tiers = [[.44, 4, 22], [.37, 14, 33], [.3, 25, 44], [.22, 36, 55], [.13, 47, 66]] if tall else \
            [[.46, 4, 24], [.37, 16, 36], [.27, 28, 47], [.16, 40, 57]]
        for r, z0, z1 in tiers:
            s.append(cone(c, c, r, .03, z0, z1, m, **({'dots': ('snow', .42)} if snow else {})))
        if snow:
            r, z0, z1 = tiers[-1]
            s.append(cone(c, c, r * .55, .02, z0 + (z1 - z0) * .45, z1 + 1, 'snow'))
        return Model(1, 1, scale_z(s, 1.25), seed=seed, name='pine')
    if kind == 'fruit':
        c, m, b = .5, leaf or 'leaf', bark or 'gnarl'
        fr = 'apple' if seed % 2 else 'ochre'
        h = lambda a, q: hh(a, q, 400 + seed % 4)
        s += [ell(c, c, 0, .44, .44, 1, 'turf', noShadow=True, noLine=True), ell(c, c, .6, .13, .11, 1.8, b)]
        t1 = [c + (h(1, 1) - .5) * .08, c + (h(1, 2) - .5) * .08, 5]
        t2 = [c + (h(2, 1) - .5) * .06, c + (h(2, 2) - .5) * .06, 9]
        s += [rod([c, c, 0], t1, 2.7, b), rod(t1, t2, 2.4, b)]
        for k in range(5):
            a = (k + .2 + h(k, 3) * .6) / 5 * math.pi * 2
            r, bz = .34 + h(k, 4) * .08, 18 + h(k, 5) * 4
            mid = [c + math.cos(a) * .17, c + math.sin(a) * .17, 12 + h(k, 6) * 2]
            tip = [c + math.cos(a) * r, c + math.sin(a) * r, bz]
            s += [rod(t2, mid, 1.8, b), rod(mid, tip, 1.2, b)]
            s += crown(tip[0], tip[1], bz + 5, .28, 6, 4, m, seed + k * 17, flat=.7, dots=(fr, .07))
        return Model(1, 1, scale_z(s, 1.35), seed=seed, name='fruit')
    if kind == 'palm':
        c, m, b = .5, leaf or 'palmleaf', bark or 'palmbark'
        lean = .1 + .08 * hh(1, seed, 2)
        a0 = hh(2, seed, 3) * math.pi * 2
        pts = [[c + math.cos(a0) * lean * (i / 6.0) ** 1.6, c + math.sin(a0) * lean * (i / 6.0) ** 1.6, i * 9.0]
               for i in range(7)]
        for i in range(6):
            s.append(rod(pts[i], pts[i + 1], 2.6 - i * .15, b))
        tx, ty, tz = pts[-1]
        s.append(sph(tx, ty, tz + 1, 3.2, b))
        for k in range(3):
            a = k * 2.1 + hh(k, seed, 9)
            s.append(sph(tx + math.cos(a) * .08, ty + math.sin(a) * .08, tz - 1.5, 1.8, 'bark'))
        n = 8
        for k in range(n):
            a = (k + hh(k, seed, 5) * .5) / n * math.pi * 2
            mid = [tx + math.cos(a) * .32, ty + math.sin(a) * .32, tz + 4 + hh(k, seed, 6) * 2]
            tip = [tx + math.cos(a) * .62, ty + math.sin(a) * .62, tz - 8 - hh(k, seed, 7) * 5]
            s += [rod([tx, ty, tz + 1], mid, 1.9, m), rod(mid, tip, 1.5, m)]
            for f in (.35, .7):                     # leaflets: a fringe along each frond
                p = [mid[i] + (tip[i] - mid[i]) * f for i in range(3)]
                s.append(ell(p[0], p[1], p[2] - 1, .07, .07, 2.4, m, noLine=True))
        return Model(1, 1, s, seed=seed, name='palm')
    raise ValueError('unknown tree kind %r' % kind)


def low_wall(look=0, seed=0, stones=('rstone', 'rstone2', 'rstone3'), mortar='mortar', moss='moss', turf='turf'):
    """A low dry-stone wall one tile long along x: stones laid in 4 courses of 4 px on a mortar core, each stone its
    own length (.26-.42 tiles) and tone with the joints showing, moss from the foot, grass at it.
    look & 15: 0-7 whole with a coping along the top (look % 4: 0 as built, 1 patched with new stones, 2 mossy,
    3 ivy); 8-15 broken: bit 1 / bit 2 = 2 or 3 courses at the start / end, bit 4 a dip in the middle, so a run of
    cells picks ends that match its neighbours and rises and falls as one ruin; weeds rooted in the top, a stone or
    two fallen on the grass. -> Model 1x1."""
    look &= 15
    ruin, k = look >= 8, look & 7
    sd = 300 + look + seed * 16
    h = lambda a, b: hh(a, b, sd)
    Lh, Rh, dip = (3.3 if k & 1 else 2.2), (3.3 if k & 2 else 2.2), k & 4
    xs = .25 + h(7, 7) * .5
    smooth = lambda t: t * t * (3 - 2 * t)

    def prof(x):
        if not ruin:
            return 3
        v = Lh + (Rh - Lh) * smooth(x)
        if dip:
            v -= 1.25 * math.exp(-(((x - .5) / .16) ** 2))
        if Lh + Rh < 5 and not dip:
            v += 1.1 * math.exp(-(((x - xs) / .12) ** 2))
        return v
    STONES = [stones[0], stones[1 % len(stones)], stones[2 % len(stones)], stones[0], stones[1 % len(stones)]]
    mos = [.1, .03, 0, 0] if ruin else [.18, .07, 0, 0] if k % 4 == 2 else [.06, 0, 0, 0]
    Y0, Y1, CH = .3, .7, 4
    s, top = [ell(.5, .5, 0, .5, .3, 1.6 if ruin or k % 4 == 2 else 1.1, turf, noShadow=True, noLine=True)], []
    for c in range(4):
        z0, z1 = (c * CH + .9 if c else 0), (c + 1) * CH
        x = -(.12 + h(c, 9) * .1) if c % 2 else 0
        i, runx = 0, [None]

        def core():
            if runx[0]:
                s.append(box(runx[0][0], Y0 + .035, max(0, z0 - 1), runx[0][1], Y1 - .035, z1 - .4, mortar, noLine=True))
            runx[0] = None
        while x < 1 - 1e-6:
            ln = .26 + .16 * h(c, i)
            a, b = max(0, x), min(1, x + ln)
            mid = (a + b) / 2
            nn = prof(mid) + ((h(c, i + 40) - .5) * .6 if ruin and c >= 2 else 0)
            x += ln
            i += 1
            if b - a < .05 or nn < c + 1:
                core()
                continue
            ga = .022 if (a > 0 or c % 2 == 0) else 0
            gb = .022 if (b < 1 or c % 2 == 0) else 0
            last = ruin and nn < c + 2
            hole = ruin and not last and c == 1 and h(c, i + 70) < .1
            m = 'rnew' if (not ruin and k % 4 == 1 and h(c, i + 90) < .3) else STONES[int(h(c, i + 20) * 5)]
            j0, j1 = h(c, i + 30) * .02, h(c, i + 50) * .02
            zt = z1 - (h(c, i + 60) * 1.1 if last else 0)
            dt = {'dots': (moss, max(mos[c], .1 if last else 0))} if (mos[c] or last) else {}
            if hole:
                s.append(box(a + ga, Y0 - j0 + .08, z0, b - gb, Y1 - .1, zt, mortar))
            else:
                s.append(box(a + ga, Y0 - j0, z0, b - gb, Y1 + j1, zt, m, **dt))
            runx[0] = [a, b] if not runx[0] else [runx[0][0], b]
            if last:
                top.append((mid, zt, b - a))
        core()
    if not ruin:
        for q in range(2):
            a, b = q * .5 + .016, q * .5 + .484
            m = 'rnew' if (k % 4 == 1 and q) else stones[0]
            s += [box(a - .016, .27, 12, b + .016, .73, 13.6, m, **({'dots': (moss, .12)} if k % 4 == 2 else {})),
                  box(a, .32, 13.6, b, .68, 14.6, m)]
        if k % 4 == 3:
            for i in range(9):
                x, z = .08 + h(i, 111) * .84, 1 + h(i, 112) * 9
                s.append(ell(x, Y1 + .03, z, .07, .025, 1.6 + h(i, 113), 'hedge' if i % 3 else 'pine', noLine=i % 2 == 1))
    for i in range(3 if ruin else 2):
        x = .1 + h(i, 121) * .8
        y = Y1 + .06 if h(i, 122) < .6 else Y0 - .06
        ln = 2.5 + h(i, 123) * 2.5
        s.append(rod([x, y, 0], [x + (h(i, 124) - .5) * .08, y + (.05 if y > .5 else -.05), ln], .5,
                     'hedge' if i % 2 else moss, noLine=True))
    if ruin:
        for i, (x, z, w) in enumerate(top):
            q = h(i, 131)
            if q < .3:
                s.append(rod([x - w * .2, .5, z], [x - w * .2 + (h(i, 132) - .5) * .06, .5 + (h(i, 133) - .5) * .1,
                                                   z + 2 + h(i, 134) * 3], .5, 'hedge', noLine=True))
            elif q < .55:
                s.append(ell(x, .5, z + .4, w * .3, .1, 1, moss, noLine=True))
        for i in range(2 if dip else 1):
            a = h(i, 141) * math.pi
            x = .2 + h(i, 142) * .6
            y = .84 + h(i, 144) * .06 if h(i, 143) < .7 else .1 + h(i, 144) * .06
            hu, hv, hw = (.08 + h(i, 145) * .04) * K, (.05 + h(i, 146) * .02) * K, 1.3 + h(i, 147) * .5
            s.append(obox([x, y, hw - .3], [math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1],
                          (hu, hv, hw), STONES[i % 3], dots=(moss, .15)))
    return Model(1, 1, s, seed=seed, name='low_wall')


def fountain(kind='port', stone='stone', trim='pale', water='water', bronze='bronze'):
    """'port' (5x5, 2 people tall): a round basin with a moulded rim, a two-bowl column on an octagonal pedestal,
    a pine-cone finial, four bronze spouts. 'small' (2x2): a round basin, a column and a ball. Water surfaces are
    noShadow, noLine slabs a little below each rim; jets mark where live water spills."""
    W = {'noShadow': True, 'noLine': True}
    if kind == 'small':
        c = 1.0
        s = [cyl(c, c, .95, 0, 7, stone, cut=[cyl(c, c, .78, 4, 20, stone)]), cyl(c, c, .8, 0, 5.6, water, **W),
             cyl(c, c, .16, 0, 16, trim), sph(c, c, 18, 2.6, trim)]
        return Model(2, 2, s, jets=[(c, c, 20, 0)], name='fountain')
    c, wm = 2.5, trim
    s = [cyl(c, c, 2.44, 0, 2.4, stone), cyl(c, c, 2.3, 2.4, 11, wm, cut=[cyl(c, c, 2.04, 6, 30, wm)]),
         cyl(c, c, 2.38, 10, 12.4, stone, cut=[cyl(c, c, 2.02, 6, 30, wm)]), cyl(c, c, 2.06, 2.4, 8.6, water, **W),
         prism(c, c, .5, 2.4, 16, stone), prism(c, c, .58, 15, 17.4, wm), cyl(c, c, .26, 17, 36, wm),
         cone(c, c, .28, 1.02, 32, 38, wm, cut=[cyl(c, c, .92, 36.2, 60, wm)]), cyl(c, c, .94, 32, 37.4, water, **W),
         cyl(c, c, .16, 38, 50, wm), cone(c, c, .18, .56, 47, 51, wm, cut=[cyl(c, c, .47, 49.6, 70, wm)]),
         cyl(c, c, .49, 47, 50.4, water, **W), cone(c, c, .13, .04, 51, 58, wm), sph(c, c, 52.5, 2.4, wm)]
    jets = [(c, c, 58, 0), (c, c, 51, 1, .56), (c, c, 38, 1, 1.02)]
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        s.append(sph(c + math.cos(a) * .54, c + math.sin(a) * .54, 18, 2.2, bronze))
        jets.append((c + math.cos(a) * .64, c + math.sin(a) * .64, 18, 2, a))
    return Model(5, 5, s, jets=jets, name='fountain')


def cargo_pod(length=1.6, hull='hull', frame='plating', trim='hazard', glow='neon_cyan', light='glow_red', seed=0):
    """A sci-fi cargo pod (2x1) to show the painter is theme-agnostic: the same cart idea (chassis, deck, load) in
    panelled hull plates on skids, bumper frames at both ends with hazard bands, a glowing status strip along the
    side, grab rails on the lid and a red beacon. Panel texture gives seams and rivets that step +-1 on the ramp."""
    x0 = (2 - length) / 2
    x1 = x0 + length
    y0, y1 = .2, .8
    s = []
    for y in (.3, .7):                                       # the skids and their feet
        s += [rod([x0 + .05, y, 1.6], [x1 - .05, y, 1.6], 1.5, frame),
              box(x0 + .12, y - .05, 0, x0 + .22, y + .05, 3, frame), box(x1 - .22, y - .05, 0, x1 - .12, y + .05, 3, frame)]
    s.append(box(x0 + .08, y0 + .04, 3, x1 - .08, y1 - .04, 5, frame))                        # the chassis
    s.append(box(x0 + .1, y0, 5, x1 - .1, y1, 20, hull))                                      # the body
    s.append(box(x0 + .16, y0 + .05, 20, x1 - .16, y1 - .05, 23, hull))                        # the lid
    for xa, xb in ((x0, x0 + .1), (x1 - .1, x1)):                                              # bumper frames
        s.append(box(xa, y0 - .03, 3.5, xb, y1 + .03, 22, frame))
        for zz in (7, 13):
            s.append(box(xa - .006, y0 - .036, zz, xb + .006, y1 + .036, zz + 2.4, trim, noLine=True))
    s.append(box(x0 + .2, y1, 11, x1 - .2, y1 + .012, 13, glow))                              # status strip (front)
    s.append(box(x0 + .2, y0 - .012, 11, x1 - .2, y0, 13, glow))
    for y in (y0 + .14, y1 - .14):                                                            # grab rails on the lid
        s += [rod([x0 + .35, y, 23], [x0 + .35, y, 26], .8, frame, noLine=True),
              rod([x1 - .35, y, 23], [x1 - .35, y, 26], .8, frame, noLine=True),
              rod([x0 + .35, y, 26], [x1 - .35, y, 26], .8, frame)]
    s.append(cyl(x1 - .28, .5, .05, 23, 26, frame))
    s.append(sph(x1 - .28, .5, 27.2, 1.6, light))
    s.append(box(x0 + .4, y1, 15, x0 + .62, y1 + .008, 18, trim, noLine=True))                 # a hazard label
    return Model(2, 1, s, seed=seed, name='cargo_pod')


def street_terminal(sign='neon_pink', screen='neon_cyan', body='plating', base='concrete', trim='chrome',
                    cable='rubber', puddle='rain', seed=0):
    """A cyberpunk street kiosk (1x1, ~1.8 people with its sign): a concrete plinth, a plated body with a glowing
    screen and a keypad under a chrome visor, a neon sign on a short mast, cables down to the street and a rain
    puddle at its foot. Glow materials are emissive: unlit, never outlined."""
    s = [ell(.6, .7, 0, .42, .24, .6, puddle, noShadow=True, noLine=True),
         box(.15, .2, 0, .85, .8, 3, base),
         box(.28, .32, 3, .72, .68, 33, body),
         box(.3, .68, 17, .7, .69, 30, trim),                                   # the screen's bezel
         box(.33, .69, 19, .67, .7, 28.5, screen),                              # the screen (front, +y)
         box(.36, .68, 11, .64, .73, 15, trim),                                 # the keypad shelf
         box(.22, .26, 33, .78, .78, 35.5, trim),                               # the visor
         cyl(.5, .45, .035, 35.5, 44, trim),
         box(.16, .43, 44, .84, .5, 54, body),                                  # the sign's housing
         box(.19, .5, 45.5, .81, .51, 52.5, sign),                              # the neon face
         rod([.72, .4, 20], [.86, .3, 0], .9, cable, noLine=True),
         rod([.72, .58, 8], [.9, .62, 0], .8, cable, noLine=True)]
    for i in range(3):                                                          # keys
        s.append(box(.4 + i * .08, .73, 13.5, .45 + i * .08, .735, 14.5, screen, noLine=True))
    return Model(1, 1, s, seed=seed, name='street_terminal')


BUILDERS = {
    'crate': lambda: crate(contents='apple', stacked=False),
    'crate_stack': lambda: crate(stacked=True),
    'barrel': barrel,
    'bench': bench,
    'lamp': lamp,
    'cart': cart,
    'cart_hay': lambda: cart('hay', canopy=False, seed=3),
    'stall': lambda: stall(0),
    'stall_cloth': lambda: stall(3, seed=2),
    'oak': lambda: tree('oak', 0),
    'birch': lambda: tree('birch', 1),
    'pine': lambda: tree('pine', 1, snow=True),
    'fruit_tree': lambda: tree('fruit', 1),
    'palm': lambda: tree('palm', 4),
    'low_wall': lambda: low_wall(0),
    'wall_ruin': lambda: low_wall(9 + 4),
    'fountain_small': lambda: fountain('small'),
    'fountain': fountain,
    'cargo_pod': cargo_pod,
    'street_terminal': street_terminal,
}


# ---------------------------------------------------------------------------------------------------- CLI
def _demo(out):
    import time
    import pixelkit
    os.makedirs(out, exist_ok=True)
    P = iso()
    items = []
    for name, fn in BUILDERS.items():
        t = time.time()
        m = fn()
        m.name = name
        imgs = four_facings(m, P)
        for r, im in enumerate(imgs):
            im.save(os.path.join(out, '%s_r%d.png' % (name, r)))
            items.append(('%s r%d' % (name, r), im))
        pixelkit.contact_sheet([('%s r%d' % (name, r), im) for r, im in enumerate(imgs)],
                               os.path.join(out, 'turntable_%s.png' % name), 3, ground='#6a9a46', cols=4)
        print('%-16s %3d solids  %.2fs' % (name, len(m.solids), time.time() - t))
    for pj in (topdown(), side()):
        imgs = four_facings(cart(), pj)
        for r, im in enumerate(imgs):
            im.save(os.path.join(out, 'cart_%s_r%d.png' % (pj.name, r)))
            items.append(('cart %s r%d' % (pj.name, r), im))
        pixelkit.contact_sheet([('cart %s r%d' % (pj.name, r), im) for r, im in enumerate(imgs)],
                               os.path.join(out, 'turntable_cart_%s.png' % pj.name), 3, ground='#6a9a46', cols=4)
    pixelkit.contact_sheet(items, os.path.join(out, 'contact_sheet.png'), 2, ground='#6a9a46', cols=8)
    print('wrote', out)


def _main(argv=None):
    ap = argparse.ArgumentParser(description='Ray-cast 3D props into pixel art.')
    sub = ap.add_subparsers(dest='cmd', required=True)
    d = sub.add_parser('demo', help='render every builder in four iso facings (+ the cart top-down and side-on)')
    d.add_argument('--out', required=True)
    r = sub.add_parser('render', help='render one builder: solids.py render cart --out cart.png [--proj iso]')
    r.add_argument('name', choices=sorted(BUILDERS))
    r.add_argument('--out', required=True)
    r.add_argument('--proj', default='iso', choices=['iso', 'topdown', 'side'])
    r.add_argument('--theme', help='a theme name or JSON path: its materials override the built-ins by name')
    r.add_argument('--each', action='store_true',
                   help='also save every facing at true size (1x) as <out>_r0.png .. _r3.png with its shadow layer '
                        '<out>_rN_shadow.png and print its ground anchor, ready for lint.py --anchor; '
                        '--out itself is an enlarged review sheet')
    a = ap.parse_args(argv)
    if a.cmd == 'demo':
        _demo(a.out)
    else:
        mats = materials_from_theme(a.theme) if a.theme else None
        proj = {'iso': iso, 'topdown': topdown, 'side': side}[a.proj]()
        turntable_sheet(BUILDERS[a.name](), proj, a.out, materials=mats)
        print('wrote', a.out)
        if a.each:
            base = a.out[:-4] if a.out.lower().endswith('.png') else a.out
            for r in range(4):
                sp, sh, (ax, ay) = paint(turn(BUILDERS[a.name](), r), proj, materials=mats)
                sp.save('%s_r%d.png' % (base, r)); sh.save('%s_r%d_shadow.png' % (base, r))
                print('wrote %s_r%d.png (+ _shadow), anchor %d,%d' % (base, r, ax, ay))
            print('true height %.2f people (of 29 px)' % height_people(BUILDERS[a.name]()))
    return 0


if __name__ == '__main__':
    sys.exit(_main())
