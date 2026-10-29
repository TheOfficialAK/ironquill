#!/usr/bin/env python3
"""A small 2D pixel-sprite toolkit: draw with shapes, shade by region, outline by what you wrap, bake the light,
lay the shadows, stack paper-doll layers and pack an atlas.

The house style it encodes (from a shipped game, Ironquill):
- Draw with *shapes* (ellipses, polygons, rects, lines) into a grid of colours: no anti-aliasing, no gradients,
  no dithering. Paint back to front: the draw order is the depth order.
- `Sprite.shade` is "edge-in" region shading: a 1-px lit rim on the region's top/left edge, a 1-px dark rim on its
  bottom/right edge, a flat middle. Pick the ramp indices by depth: (0,1,2) normal, (1,2,3) for things behind
  (capes, back legs), (0,1,3) for polished metal.
- `Sprite.outline` is the selective outline: grown 1 px outside the shape, each outline pixel a deep warm shade of
  the darkest pixel it wraps (lighter over top edges k .5, sides .44, underneath .34). Glow pixels neither get
  nor seed an outline, so light reads as emitted.
- `bake_light` (the "look C" post-pass): a rim light in from the top/left, a shade in from the bottom/right,
  figures' lower third a little darker. Run it after mirroring so the light stays on the left.
- `cast_shadow`: the silhouette sheared along the sun by each pixel's height above the anchor, blurred, in a cool
  dark (never black), ~.34 alpha. `contact_shadow`: a soft ellipse under the feet, alpha (1-d)^0.8.
- One canvas and one anchor per family (people: 26x40, feet at (13, 34)) so layers stack and flip together.

Library use:
    from pixelkit import Sprite, bake_light, cast_shadow, contact_shadow, compose, Atlas, contact_sheet, upscale
    s = Sprite(26, 40)
    body = s.poly([(8, 18), (17, 18), (16.6, 26), (8.4, 26)])
    s.shade(body, ['#8ec06a', '#649a48', '#46722f', '#2c4a1e'])
    img = bake_light(s.img(), 'figure', (13, 34))

CLI (a quick look at any PNG with the light and shadows applied):
    python pixelkit.py stage sprite.png --anchor 13,34 [--kind figure] --out staged.png [--scale 4]
    python pixelkit.py sheet DIR --out sheet.png [--scale 4] [--ground '#6a9a46']

Needs Pillow (and numpy for the shadow blur). Deterministic.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

SHADOW_RGB = (20, 16, 34)        # the one cool dark every shadow is laid in
SUN_PX = (0.467, 0.433)          # screen px of shadow per px of height (iso sun high to the upper left)
OUTLINE_LUM = 42                 # bake_light: pixels darker than this are outline and are left alone


# ---------------------------------------------------------------------------------------------------- colours
def rgba(c):
    """Any colour ('#rrggbb', '#rrggbbaa', (r,g,b), (r,g,b,a)) -> an (r, g, b, a) tuple of ints."""
    if c is None:
        return None
    if isinstance(c, str):
        h = c.lstrip('#')
        if len(h) == 3:
            h = ''.join(x * 2 for x in h)
        a = int(h[6:8], 16) if len(h) == 8 else 255
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
    c = tuple(int(round(v)) for v in c)
    return c if len(c) == 4 else c + (255,)


def lum(c):
    """Luminance 0..255 (.3r + .59g + .11b)."""
    return c[0] * .3 + c[1] * .59 + c[2] * .11


def _font(size=10):
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


# ---------------------------------------------------------------------------------------------------- the sprite
class Sprite:
    """A w x h grid of colours drawn pixel by pixel.

    Every drawing method that fills an area returns the list of (x, y) pixels it touched, so the area can be shaded
    as one region with `shade`. Coordinates are clipped to the canvas. Colours may be hex strings or tuples.
    `outline=True` means `img()` adds the selective outline (see `outline`).
    """

    def __init__(self, w, h, outline=True):
        self.w, self.h, self.o = w, h, outline
        self.a = [[None] * w for _ in range(h)]
        self.no = set()          # glow pixels: never outlined, never seed an outline

    # -- single pixels
    def p(self, x, y, c):
        """Set one pixel (clipped). c None clears it."""
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h:
            self.a[y][x] = rgba(c)

    def get(self, x, y):
        """The (r, g, b, a) at (x, y), or None when empty or off the canvas."""
        return self.a[y][x] if 0 <= x < self.w and 0 <= y < self.h else None

    def glow(self, x, y, c):
        """Set an emissive pixel: it is never outlined and never seeds an outline (eye glows, neon, embers)."""
        self.p(x, y, c)
        self.no.add((int(x), int(y)))

    # -- shapes (each returns its pixels)
    def rect(self, x, y, w, h, c):
        """A filled w x h rectangle at (x, y)."""
        pts = [(xx, yy) for yy in range(int(y), int(y) + int(h)) for xx in range(int(x), int(x) + int(w))
               if 0 <= xx < self.w and 0 <= yy < self.h]
        for (xx, yy) in pts:
            self.p(xx, yy, c)
        return pts

    def ell(self, cx, cy, rx, ry, c, cond=None):
        """A filled ellipse by the pixel-centre test ((x+.5-cx)/rx)^2 + ((y+.5-cy)/ry)^2 <= 1.

        cond(x, y) -> bool masks it (e.g. hair that covers only the crown and the back of the head).
        c None draws nothing but still returns the pixels.
        """
        pts = []
        for y in range(max(0, int(cy - ry - 1)), min(self.h, int(cy + ry + 2))):
            for x in range(max(0, int(cx - rx - 1)), min(self.w, int(cx + rx + 2))):
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1 and (cond is None or cond(x, y)):
                    pts.append((x, y))
                    if c is not None:
                        self.p(x, y, c)
        return pts

    def poly(self, points, c=None):
        """A filled polygon by the even-odd rule at pixel centres (x+.5, y+.5). Returns its pixels; fills when c."""
        n = len(points)
        ys = [p[1] for p in points]
        out = []
        for y in range(max(0, int(min(ys)) - 1), min(self.h, int(max(ys)) + 2)):
            py = y + .5
            xs = []
            for i in range(n):
                (xi, yi), (xj, yj) = points[i], points[i - 1]
                if (yi > py) != (yj > py):
                    xs.append(xi + (py - yi) * (xj - xi) / (yj - yi))
            xs.sort()
            for k in range(0, len(xs) - 1, 2):
                for x in range(max(0, int(xs[k] - .5) - 1), min(self.w, int(xs[k + 1]) + 2)):
                    if xs[k] < x + .5 < xs[k + 1]:
                        out.append((x, y))
        if c is not None:
            for (x, y) in out:
                self.p(x, y, c)
        return out

    def line(self, x0, y0, x1, y1, c):
        """A 1-px Bresenham line. Returns its pixels."""
        x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
        e, pts = dx + dy, []
        while True:
            pts.append((x0, y0))
            self.p(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * e
            if e2 >= dy:
                e += dy
                x0 += sx
            if e2 <= dx:
                e += dx
                y0 += sy
        return pts

    def stamp(self, x, y, rows, key):
        """ASCII art: rows of characters, key {char: colour}; characters not in key (or mapped to None) are skipped."""
        pts = []
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if key.get(ch) is not None:
                    self.p(x + i, y + j, key[ch])
                    pts.append((x + i, y + j))
        return pts

    # -- shading and outline
    def shade(self, pixels, ramp, li=0, mid=1, dk=2):
        """Edge-in shading of one region: the first pixel in from its top or left edge takes ramp[li] (lit), the last
        pixel at its bottom or right edge ramp[dk] (shade), the inside ramp[mid]. Edges are the region's own, so every
        part gets its own rim and the figure reads as chunky volumes. Returns the pixels."""
        P = set(pixels)
        for (x, y) in pixels:
            if (x, y - 1) not in P or (x - 1, y) not in P:
                self.p(x, y, ramp[li])
            elif (x, y + 1) not in P or (x + 1, y) not in P:
                self.p(x, y, ramp[dk])
            else:
                self.p(x, y, ramp[mid])
        return pixels

    def outline(self):
        """The selective outline, grown 1 px outside the shape (in place).

        Each empty pixel next to the shape takes the darkest of its filled 4-neighbours (by luminance), weighted by
        where that neighbour is: below it (so this pixel is on the shape's TOP edge) k = .5, beside it .44, above it
        (UNDER the shape) .34; colour = (r*k*.62 + 26, g*k*.58 + 15, b*k*.55 + 10): a deep, warm shade of what it
        wraps, lighter on the lit top, darkest underneath. Glow pixels (`self.no`) are skipped as seeds.
        After this, img() does not outline again.
        """
        add = []
        for y in range(self.h):
            for x in range(self.w):
                if self.a[y][x] is not None:
                    continue
                best = None
                for dx, dy, k in ((0, 1, .5), (1, 0, .44), (-1, 0, .44), (0, -1, .34)):
                    n = self.get(x + dx, y + dy)
                    if n is None or (x + dx, y + dy) in self.no or n[3] < 128:
                        continue
                    L = lum(n)
                    if best is None or L < best[0]:
                        best = (L, n, k)
                if best:
                    _, (r, g, b, _a), k = best
                    add.append((x, y, (int(r * k * .62 + 26), int(g * k * .58 + 15), int(b * k * .55 + 10), 255)))
        for x, y, c in add:
            self.a[y][x] = c
        self.o = False
        return self

    def mirror(self):
        """Flip left-right in place (glow marks follow). Bake light AFTER mirroring so it stays on the left."""
        for row in self.a:
            row.reverse()
        self.no = {(self.w - 1 - x, y) for (x, y) in self.no}
        return self

    def copy(self):
        s = Sprite(self.w, self.h, self.o)
        s.a = [row[:] for row in self.a]
        s.no = set(self.no)
        return s

    def img(self):
        """The sprite as an RGBA PIL image, with the selective outline when enabled (the sprite itself is unchanged)."""
        src = self.copy().outline() if self.o else self
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        px = im.load()
        for y in range(self.h):
            for x in range(self.w):
                c = src.a[y][x]
                if c:
                    px[x, y] = c
        return im


# ---------------------------------------------------------------------------------------------------- baked light
def _arr(img):
    return np.array(img.convert('RGBA'), dtype=np.float32)


def bake_light(img, kind='figure', anchor=None):
    """The "look C" light pass on a finished sprite (returns a new image; pixels and palette otherwise kept).

    - the first non-outline pixel in from a top or left edge is tinted toward white: +.26 (figures) / +.20 (props);
    - the first non-outline pixel in from a bottom or right edge toward black: -.26 / -.22;
    - outline pixels (luminance < 42, or a silhouette pixel clearly darker than the pixel inside it) are left as
      they are; when the edge pixel is outline, the tint goes one pixel further in;
    - figures at least 26 px tall: every other non-outline pixel in their lower 36% (measured from the top of the
      opaque pixels to the anchor row, or the bottom row without an anchor) is darkened by 10%: the legs sit in the
      body's own shade, which grounds the figure.
    kind 'figure' | 'prop'. Light from the upper left: mirror first, then bake.
    """
    a = _arr(img)
    h, w = a.shape[:2]
    op = a[..., 3] > 40
    L = a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11

    def opq(x, y):
        return 0 <= x < w and 0 <= y < h and op[y, x]

    def is_line(x, y):
        if L[y, x] < OUTLINE_LUM:
            return True
        # a silhouette pixel much darker than the pixel inward of it is outline too (selective outlines run
        # brighter than 42 over light materials)
        if not (opq(x - 1, y) and opq(x + 1, y) and opq(x, y - 1) and opq(x, y + 1)):
            inner = [L[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if opq(x + dx, y + dy)]
            if inner and L[y, x] < .72 * max(inner):
                return True
        return False

    line = np.zeros((h, w), bool)
    for y in range(h):
        for x in range(w):
            if op[y, x]:
                line[y, x] = is_line(x, y)
    hi, lo = (.26, -.26) if kind == 'figure' else (.20, -.22)
    out = a.copy()
    done = np.zeros((h, w), bool)

    def tint(x, y, f):
        for c in range(3):
            v = out[y, x, c]
            out[y, x, c] = v + (255 - v) * f if f > 0 else v * (1 + f)
        done[y, x] = True

    for y in range(h):
        for x in range(w):
            if not op[y, x]:
                continue
            if not opq(x, y - 1) or not opq(x - 1, y):
                tx, ty = x, y
                if line[y, x]:
                    if not opq(x, y - 1):
                        ty += 1
                    else:
                        tx += 1
                if opq(tx, ty) and not line[ty, tx] and not done[ty, tx]:
                    tint(tx, ty, hi)
            if not opq(x, y + 1) or not opq(x + 1, y):
                tx, ty = x, y
                if line[y, x]:
                    if not opq(x, y + 1):
                        ty -= 1
                    else:
                        tx -= 1
                if opq(tx, ty) and not line[ty, tx] and not done[ty, tx]:
                    tint(tx, ty, lo)
    if kind == 'figure':
        rows = np.where(op.any(axis=1))[0]
        if len(rows):
            top = rows[0]
            bot = anchor[1] if anchor else rows[-1]
            if bot - top + 1 >= 26:
                y0 = int(top + (bot - top + 1) * .64)
                for y in range(y0, h):
                    for x in range(w):
                        if op[y, x] and not line[y, x] and not done[y, x]:
                            for c in range(3):
                                out[y, x, c] *= .9
    return Image.fromarray(np.clip(out + .5, 0, 255).astype(np.uint8), 'RGBA')


# ---------------------------------------------------------------------------------------------------- shadows
def _blur(f, r, passes=2):
    """Box blur of radius r along x then y, `passes` times (edges clamped)."""
    if r <= 0:
        return f
    for _ in range(passes):
        for ax in (1, 0):
            p = np.pad(f, [(r, r) if i == ax else (0, 0) for i in range(2)], mode='edge')
            c = np.cumsum(p, axis=ax, dtype=np.float64)
            c = np.concatenate([np.zeros_like(c.take([0], axis=ax)), c], axis=ax)
            n = f.shape[ax]
            f = (c.take(range(2 * r + 1, 2 * r + 1 + n), axis=ax) - c.take(range(0, n), axis=ax)) / (2 * r + 1)
    return f.astype(np.float32)


def _alpha_image(field, rgb, k):
    field = np.clip(field * k, 0, 1)
    im = np.zeros(field.shape + (4,), np.uint8)
    im[..., 0], im[..., 1], im[..., 2] = rgb
    im[..., 3] = np.round(field * 255).astype(np.uint8)
    return Image.fromarray(im, 'RGBA')


def cast_shadow(img, anchor, sun=SUN_PX, alpha=.34, blur=1, rgb=SHADOW_RGB):
    """The sprite's cast shadow on the ground: each opaque pixel at height hg = ay - y above the anchor row is laid at
    (x + hg*sun[0], ay - 1 + hg*sun[1]), the field box-blurred (radius `blur`, 2 passes) and laid at `alpha` in a
    cool dark. Use alpha .34 for figures, .38 for props. sun is screen px of shadow per px of height (default: the iso
    sun high to the upper left, so shadows fall to the lower right).

    Returns (shadow_img, (ox, oy)): draw the shadow at the sprite's top-left + (ox, oy), then the sprite over it.
    """
    a = _arr(img)
    ax, ay = anchor
    ys, xs = np.nonzero(a[..., 3] > 40)
    keep = ys <= ay                                     # only what stands above the ground line casts
    xs, ys = xs[keep], ys[keep]
    if not len(xs):
        return Image.new('RGBA', (1, 1), (0, 0, 0, 0)), (0, 0)
    hg = ay - ys
    X = np.round(xs + hg * sun[0]).astype(int)
    Y = (ay - 1 + np.round(hg * sun[1])).astype(int)
    P = 2 * blur + 1
    x_lo, y_lo = int(X.min()) - P, int(Y.min()) - P
    f = np.zeros((int(Y.max()) - y_lo + P + 1, int(X.max()) - x_lo + P + 1), np.float32)
    f[Y - y_lo, X - x_lo] = 1
    f = _blur(f, blur, 2)
    return _alpha_image(f, rgb, alpha), (x_lo, y_lo)


def contact_shadow(rx, ry, k=.55, rgb=SHADOW_RGB):
    """A soft contact shadow: an rx x ry ellipse (px), alpha (1 - d)^0.8 * k with d the squared normalised distance,
    darkest at its middle. For a person rx 7, ry 2.6 (about half the figure's width each side). The image has 2 px
    of padding; centre it under the feet, 1 px to the right (the sun is to the upper left)."""
    P = 2
    w, h = int(np.ceil(rx * 2 + P * 2)), int(np.ceil(ry * 2 + P * 2))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = ((xx + .5 - w / 2) / rx) ** 2 + ((yy + .5 - h / 2) / ry) ** 2
    f = np.where(d < 1, np.power(np.clip(1 - d, 0, 1), .8), 0).astype(np.float32)
    return _alpha_image(f, rgb, k)


def stage(img, anchor, kind='figure', bake=True, cast=True, contact=True, ground=None, pad=4):
    """Everything at once, for previews and contact sheets: bake the light, lay the contact shadow and the cast
    shadow under the sprite on one canvas. Returns (image, anchor_in_image). ground: an optional colour to fill the
    background with (shadows only read on a ground)."""
    im = bake_light(img, kind, anchor) if bake else img.convert('RGBA')
    ax, ay = anchor
    parts = []
    if cast:
        s, (ox, oy) = cast_shadow(im, anchor, alpha=.34 if kind == 'figure' else .38)
        parts.append((s, ox, oy))
    if contact:
        ys, xs = np.nonzero(np.array(im)[max(0, ay - 3):ay + 1, :, 3] > 40)
        half = (xs.max() - xs.min() + 1) / 2.0 if len(xs) else 4
        if kind == 'figure':                           # about half the figure's width each side (a person: 7 x 2.6)
            cols = np.nonzero((np.array(im)[..., 3] > 40).any(axis=0))[0]
            rx = float(np.clip((cols.max() - cols.min() + 1) * .42, 4, 9)) if len(cols) else 6.0
        else:                                          # the base's half width and a little more
            rx = max(3.0, min(half + 1.5, im.width * .45))
        ry = max(1.6, rx * .38)
        c = contact_shadow(rx, ry)
        parts.append((c, int(round(ax - c.width / 2 + 1)), int(round(ay - c.height / 2))))
    x0 = min([0] + [p[1] for p in parts]) - pad
    y0 = min([0] + [p[2] for p in parts]) - pad
    x1 = max([im.width] + [p[1] + p[0].width for p in parts]) + pad
    y1 = max([im.height] + [p[2] + p[0].height for p in parts]) + pad
    can = Image.new('RGBA', (x1 - x0, y1 - y0), rgba(ground) if ground else (0, 0, 0, 0))
    for s, ox, oy in parts:
        layer = Image.new('RGBA', can.size, (0, 0, 0, 0))
        layer.paste(s, (ox - x0, oy - y0))
        can = Image.alpha_composite(can, layer)
    layer = Image.new('RGBA', can.size, (0, 0, 0, 0))
    layer.paste(im, (-x0, -y0))
    can = Image.alpha_composite(can, layer)
    return can, (ax - x0, ay - y0)


# ---------------------------------------------------------------------------------------------------- layers
def compose(layers, anchor):
    """Paper-doll stacking: draw layers back to front on one canvas sharing `anchor`.

    Each layer is a Sprite, an Image, or a (Sprite|Image, (ax, ay)) pair for a layer with its own anchor (it is moved
    so its anchor lands on `anchor`). The canvas is the size of the largest layer; anything a moved layer pushes past
    the canvas is clipped. Sprites are turned into images with their own outlines (each layer outlines its own
    silhouette, as gear overlays do)."""
    items = []
    for L in layers:
        own = None
        if isinstance(L, tuple):
            L, own = L
        im = L.img() if isinstance(L, Sprite) else L.convert('RGBA')
        items.append((im, own))
    W = max(i.width for i, _ in items)
    H = max(i.height for i, _ in items)
    can = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for im, own in items:
        dx, dy = (anchor[0] - own[0], anchor[1] - own[1]) if own else (0, 0)
        layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        layer.paste(im, (dx, dy))
        can = Image.alpha_composite(can, layer)
    return can


def upscale(img, k):
    """Nearest-neighbour enlargement by an integer k (never smooth: pixel art stays crisp)."""
    return img.resize((img.width * int(k), img.height * int(k)), Image.NEAREST)


# ---------------------------------------------------------------------------------------------------- the atlas
class Atlas:
    """Sprites packed into one sheet with a name -> [x, y, w, h, ax, ay] table (the anchor travels with the sprite).

    Shelf packing in insertion order. Re-adding a name replaces its image but keeps its place in the order, so new
    art appended later never moves older sprites (pack the same list and the old rects stay put as long as the
    replaced sprite keeps its size)."""

    def __init__(self):
        self.items = {}

    def add(self, name, img, anchor=None):
        """Add (or replace) a sprite; anchor defaults to its bottom centre (w // 2, h - 1)."""
        if isinstance(img, Sprite):
            img = img.img()
        self.items[name] = (img.convert('RGBA'), tuple(anchor) if anchor else (img.width // 2, img.height - 1))
        return self

    def pack(self, width=512, pad=1):
        """-> (atlas_img, meta) with meta[name] = [x, y, w, h, ax, ay]. Rows wrap when the next sprite won't fit."""
        meta, x, y, row_h = {}, 0, 0, 0
        for name, (im, (ax, ay)) in self.items.items():
            if im.width > width:
                raise ValueError('%s is wider (%d) than the atlas (%d)' % (name, im.width, width))
            if x + im.width > width:
                x, y, row_h = 0, y + row_h + pad, 0
            meta[name] = [x, y, im.width, im.height, ax, ay]
            x += im.width + pad
            row_h = max(row_h, im.height)
        H = y + row_h
        atlas = Image.new('RGBA', (width, max(1, H)), (0, 0, 0, 0))
        for name, (im, _) in self.items.items():
            atlas.paste(im, tuple(meta[name][:2]))
        return atlas, meta

    def save(self, png_path, meta_json_path, width=512, pad=1):
        """Pack and write the atlas PNG and its meta JSON. Returns the meta."""
        atlas, meta = self.pack(width, pad)
        atlas.save(png_path)
        with open(meta_json_path, 'w') as f:
            json.dump(meta, f, indent=0)
        return meta


# ---------------------------------------------------------------------------------------------------- review sheets
def _ground_tile(w, h, ground):
    """A ground patch to judge a sprite on: a colour, an Image (tiled), or a named ground with a little texture."""
    if isinstance(ground, Image.Image):
        t = Image.new('RGBA', (w, h))
        for yy in range(0, h, ground.height):
            for xx in range(0, w, ground.width):
                t.paste(ground, (xx, yy))
        return t
    named = {'grass': ('#6a9a46', '#5e8c3e', '#76a650'), 'dirt': ('#9a7c58', '#8a6c4a', '#a88a64'),
             'stone': ('#a29a8c', '#938b7e', '#b0a898'), 'sand': ('#e2c890', '#d4b880', '#ecd6a2'),
             'snow': ('#e8eef6', '#d8e2ee', '#f4f8fc'), 'asphalt': ('#3c3a44', '#34323c', '#46444e'),
             'floor': ('#5a5a66', '#50505c', '#64646e')}
    base, dk, lt = named.get(ground, (ground, None, None))
    t = Image.new('RGBA', (w, h), rgba(base))
    if dk:
        px = t.load()
        for yy in range(h):
            for xx in range(w):
                v = ((xx * 73856093) ^ (yy * 19349663)) % 97
                if v < 9:
                    px[xx, yy] = rgba(dk)
                elif v > 92:
                    px[xx, yy] = rgba(lt)
    return t


def contact_sheet(items, path, scale=4, bg='#3c2e26', ground=None, cols=None, label=True):
    """A review sheet: every item enlarged `scale`x (nearest neighbour) in a grid with its name, optionally standing
    on a ground patch, and a final row with every item at 1x, so readability at true size can be judged.

    items: [(name, img), ...] (images already staged with shadows if wanted). ground: None, a colour, an Image, or
    'grass' | 'dirt' | 'stone' | 'sand' | 'snow' | 'asphalt' | 'floor'."""
    if not items:
        raise ValueError('no items')
    n = len(items)
    cols = cols or min(n, max(1, int(np.ceil(np.sqrt(n * 1.6)))))
    cw = max(im.width for _, im in items) * scale + 12
    ch = max(im.height for _, im in items) * scale + (18 if label else 6)
    rows = int(np.ceil(n / float(cols)))
    one_w = sum(im.width + 6 for _, im in items) + 12
    one_h = max(im.height for _, im in items) + 26
    W = max(cols * cw + 12, min(one_w, 2400))
    # wrap the 1x row if it is very long
    one_rows, xx, row = [], 6, []
    for nm, im in items:
        if xx + im.width + 6 > W and row:
            one_rows.append(row)
            row, xx = [], 6
        row.append((nm, im))
        xx += im.width + 6
    one_rows.append(row)
    H = rows * ch + 16 + len(one_rows) * (one_h - 14) + 20
    sheet = Image.new('RGBA', (W, H), rgba(bg))
    d = ImageDraw.Draw(sheet)
    f = _font(10)
    for i, (nm, im) in enumerate(items):
        cx, cy = 6 + (i % cols) * cw, 6 + (i // cols) * ch
        big = upscale(im, scale)
        bx, by = cx + (cw - 12 - big.width) // 2, cy + (ch - (18 if label else 6) - big.height)
        if ground is not None:
            g = _ground_tile((cw - 12) // scale + 1, (ch - (18 if label else 6)) // scale + 1, ground)
            sheet.paste(upscale(g, scale).crop((0, 0, cw - 12, ch - (18 if label else 6))), (cx, cy))
        layer = Image.new('RGBA', sheet.size, (0, 0, 0, 0))
        layer.paste(big, (bx, by))
        sheet = Image.alpha_composite(sheet, layer)
        d = ImageDraw.Draw(sheet)
        if label:
            d.text((cx, cy + ch - 16), nm, fill=(236, 226, 206), font=f)
    y = rows * ch + 12
    d.text((6, y), 'at 1x (true size):', fill=(200, 190, 170), font=f)
    y += 14
    for row in one_rows:
        x = 6
        rh = max(im.height for _, im in row)
        for nm, im in row:
            if ground is not None:
                sheet.paste(_ground_tile(im.width, im.height, ground), (x, y + rh - im.height))
            layer = Image.new('RGBA', sheet.size, (0, 0, 0, 0))
            layer.paste(im, (x, y + rh - im.height))
            sheet = Image.alpha_composite(sheet, layer)
            x += im.width + 6
        y += rh + 6
    sheet = sheet.crop((0, 0, W, min(H, y + 6)))
    sheet.save(path)
    return path


# ---------------------------------------------------------------------------------------------------- CLI
def _main(argv=None):
    ap = argparse.ArgumentParser(description='Pixel sprite toolkit: stage a sprite or make a review sheet.')
    sub = ap.add_subparsers(dest='cmd', required=True)
    s1 = sub.add_parser('stage', help='bake light and lay shadows under one PNG')
    s1.add_argument('png')
    s1.add_argument('--anchor', help='x,y (default: bottom centre)')
    s1.add_argument('--kind', default='figure', choices=['figure', 'prop'])
    s1.add_argument('--out', required=True)
    s1.add_argument('--scale', type=int, default=4)
    s1.add_argument('--ground', default='grass')
    s2 = sub.add_parser('sheet', help='a contact sheet of every PNG in a folder')
    s2.add_argument('dir')
    s2.add_argument('--out', required=True)
    s2.add_argument('--scale', type=int, default=4)
    s2.add_argument('--ground', default=None)
    a = ap.parse_args(argv)
    if a.cmd == 'stage':
        im = Image.open(a.png).convert('RGBA')
        anc = tuple(int(v) for v in a.anchor.split(',')) if a.anchor else (im.width // 2, im.height - 1)
        st, _ = stage(im, anc, a.kind)
        contact_sheet([('flat', im), ('staged', st)], a.out, a.scale, ground=a.ground)
        print('wrote', a.out)
    else:
        files = sorted(f for f in os.listdir(a.dir) if f.lower().endswith('.png'))
        items = [(os.path.splitext(f)[0], Image.open(os.path.join(a.dir, f)).convert('RGBA')) for f in files]
        contact_sheet(items, a.out, a.scale, ground=a.ground)
        print('wrote', a.out, '(%d sprites)' % len(items))
    return 0


if __name__ == '__main__':
    sys.exit(_main())
