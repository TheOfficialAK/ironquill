#!/usr/bin/env python3
"""Hue-shifted tone ramps and theme palettes for pixel art.

A *ramp* is the handful of tones (4 or 5, lightest first) one material is painted with. The house style:
- tones are hue-shifted, not just darkened: lights lean warm (toward yellow-orange), shadows lean cool (toward
  blue-violet), so a stone goes cream -> olive -> brown and a steel goes white -> blue-grey -> slate;
- the lights are a little paler (less saturated), the darks a little richer;
- the darkest tone never drops below a luminance floor: no pure black anywhere, outlines included.

A *theme* is a named palette: ~20 materials (skin, hair, cloth dyes, wood, stone, metal, foliage, ground, water,
glow, outline seed, shadow, sky) plus the light direction and the cast-shadow colour. Themes live as JSON files in
`themes/` next to this script; `theme_ramps()` turns one into `{name: [hex, ...]}`.

Library use:
    from ramps import ramp, theme_ramps, load_theme, swatch
    ramp('#7a8a5a')                       # ['#d0d8a6', ..., '#2e3a36'] lightest first
    pal = theme_ramps(load_theme('desert'))
    swatch(pal, 'desert.png')

CLI:
    python ramps.py '#7a8a5a' --n 5                     # print one ramp
    python ramps.py --theme themes/desert.json --out swatch.png
    python ramps.py --theme desert --out swatch.png     # a bare name looks in themes/
    python ramps.py --all --out DIR                      # every shipped theme to DIR/<name>.png

Only Pillow is needed (and only for `swatch`). Output is deterministic.
"""
import argparse
import colorsys
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
THEME_DIR = os.path.join(HERE, 'themes')

WARM_POLE = 48.0     # hue (degrees) the lights lean toward: a sunlit yellow-orange
COOL_POLE = 252.0    # hue the shadows lean toward: a sky-filled blue-violet
LUM_FLOOR = 18.0     # the darkest tone's minimum luminance (0..255): never black
DEFAULT_SAT = (-0.22, 0.2)   # saturation change at the lightest / darkest end of a ramp


# ---------------------------------------------------------------------------------------------------- colour helpers
def hex_to_rgb(h):
    """'#rrggbb' (or 'rrggbb', '#rgb') -> (r, g, b) ints."""
    h = h.strip().lstrip('#')
    if len(h) == 3:
        h = ''.join(c * 2 for c in h)
    if len(h) != 6:
        raise ValueError('not a hex colour: %r' % h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgb_to_hex(rgb):
    """(r, g, b) (floats or ints, clamped) -> '#rrggbb'."""
    return '#' + ''.join('%02x' % max(0, min(255, int(round(c)))) for c in rgb[:3])


def lum(rgb):
    """Perceived luminance 0..255 with the weights the house style uses everywhere (.3, .59, .11)."""
    r, g, b = rgb[:3]
    return r * .3 + g * .59 + b * .11


def _toward(h, pole, amount):
    """Rotate hue h (degrees) toward `pole` by `amount` degrees, never overshooting it."""
    d = ((pole - h + 180.0) % 360.0) - 180.0           # signed shortest way round
    step = max(-abs(d), min(abs(d), amount if d >= 0 else -amount))
    return (h + step) % 360.0


def _shift_hue(h, amount, warm=WARM_POLE, cool=COOL_POLE):
    """amount > 0 leans the hue toward the warm pole, amount < 0 toward the cool pole (degrees)."""
    if amount >= 0:
        return _toward(h, warm, amount)
    return _toward(h, cool, -amount)


# ---------------------------------------------------------------------------------------------------- one ramp
def ramp(base_hex, n=5, light_hue=+12, dark_hue=-20, spread=0.55, sat_curve=DEFAULT_SAT, base_index=None,
         lum_floor=LUM_FLOOR, light_pole=WARM_POLE, dark_pole=COOL_POLE):
    """A hue-shifted ramp of `n` tones, lightest first, built around a mid colour.

    base_hex   the material's body colour (what a flat-lit surface shows). It lands at `base_index`
               (default: round((n-1)*0.4): tone 1 of 4, tone 2 of 5), with lighter tones before it.
    light_hue  degrees the lightest tone's hue leans: > 0 toward warm (yellow-orange), < 0 toward cool.
    dark_hue   degrees the darkest tone's hue leans: < 0 toward cool (blue-violet, the default), > 0 toward warm.
               Pass light_hue < 0 and dark_hue > 0 to invert the scheme (a cold-lit sci-fi set).
    spread     how far the ends reach: the lightest tone takes ~spread*1.1 of the headroom to white, the darkest
               keeps (1 - spread*0.72) of the base value. 0.55 matches the Ironquill ramps.
    sat_curve  (light, dark): saturation added at the lightest and darkest ends (lights paler, darks richer).
    lum_floor  the darkest tone is lifted until its luminance (.3r+.59g+.11b) is at least this: never black.
    light_pole, dark_pole
               the hues (degrees) "warm" and "cool" mean: default 48 (sunlit yellow-orange) and 252 (blue-violet).
               A neon city might use light_pole=200 (cyan sky glow) and dark_pole=300 (magenta shade).

    Greys get a little chroma injected toward the ends so the hue shift still shows (a grey stone's shadow turns
    slate, its highlight cream), as in the hand-made ramps.
    """
    if n < 2:
        raise ValueError('a ramp needs at least 2 tones')
    r, g, b = (c / 255.0 for c in hex_to_rgb(base_hex))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    h *= 360.0
    bi = int(round((n - 1) * 0.4)) if base_index is None else int(base_index)
    bi = max(0, min(n - 1, bi))
    out = []
    for i in range(n):
        if i == bi:
            hi, si, vi = h, s, v
        elif i < bi:                                   # toward the light
            t = (bi - i) / float(bi)
            # a grey has no hue of its own: start it at the pole its lights lean to
            hi = _shift_hue(h, light_hue * t, light_pole, dark_pole) if s >= 0.04 else \
                (light_pole if light_hue >= 0 else dark_pole)
            # a dark material's highlight stays dark: the reach to white shrinks with the base value
            want = v + (1.0 - v) * min(1.0, spread * 1.1) * (0.4 + 0.6 * v) * t + 0.04 * t
            vi = min(1.0, want)
            over = max(0.0, want - 1.0)                # past white: the rest comes out of saturation
            si = s + sat_curve[0] * t * (0.6 + 0.4 * s) - over * 1.6
            if s < 0.12:
                si = max(si, 0.05 * t)                 # a warm (or cool) breath in a grey's highlight
        else:                                          # toward the shadow
            t = (i - bi) / float(n - 1 - bi)
            hi = _shift_hue(h, dark_hue * t, light_pole, dark_pole) if s >= 0.04 else \
                (dark_pole if dark_hue <= 0 else light_pole)
            vi = v * (1.0 - spread * 0.72 * t)
            si = s + sat_curve[1] * t * (1.0 - s)
            if s < 0.12:
                si = max(si, 0.11 * t)
        si = max(0.0, min(1.0, si))
        rr, gg, bb = colorsys.hsv_to_rgb(hi / 360.0, si, max(0.0, min(1.0, vi)))
        out.append([rr * 255, gg * 255, bb * 255])
    # the luminance floor: lift the dark end (value only, hue kept) until it clears the floor
    for i in range(bi + 1, n):
        c = out[i]
        guard = 0
        while lum(c) < lum_floor and guard < 60:
            c = [min(255.0, x * 1.05 + 1.0) for x in c]
            guard += 1
        out[i] = c
    # keep the ramp strictly ordered light -> dark (a guard for extreme parameters)
    for i in range(1, n):
        if lum(out[i]) >= lum(out[i - 1]):
            out[i] = [x * 0.92 for x in out[i]]
    return [rgb_to_hex(c) for c in out]


def resample(tones, n):
    """Stretch or shrink an explicit ramp to n tones (picks the nearest tones; never invents colours)."""
    if len(tones) == n:
        return list(tones)
    if n == 1:
        return [tones[len(tones) // 2]]
    return [tones[int(round(i * (len(tones) - 1) / float(n - 1)))] for i in range(n)]


# ---------------------------------------------------------------------------------------------------- themes
def load_theme(name_or_path):
    """Load a theme JSON: a path, or a bare name looked up in themes/ ('desert' -> themes/desert.json)."""
    p = name_or_path
    if not os.path.exists(p):
        p = os.path.join(THEME_DIR, name_or_path if name_or_path.endswith('.json') else name_or_path + '.json')
    with open(p) as f:
        return json.load(f)


def list_themes():
    """The names of the shipped themes."""
    if not os.path.isdir(THEME_DIR):
        return []
    return sorted(f[:-5] for f in os.listdir(THEME_DIR) if f.endswith('.json'))


def theme_ramps(theme):
    """A theme -> {material name: [hex, ...] lightest first}.

    `theme` is either a flat {name: base_hex} mapping or a full theme dict:
        {"name": ..., "n": 5,
         "light": {"dir": [x, y, z], "warm_cool": 1.0, "light_hue": 12, "dark_hue": -20},
         "shadow_rgb": [20, 16, 34],
         "materials": {name: spec}}
    where each material spec is
        "#rrggbb"                       a base colour; the ramp is generated with the theme's hue shifts;
        ["#..", "#..", ...]             an explicit hand-made ramp, kept as it is (lightest first);
        {"base": "#..", "n": 4, "light_hue": .., "dark_hue": .., "spread": .., "sat": [l, d], "tex": .., "glow": true}
                                        a base colour with per-material overrides (extra keys are ignored here and
                                        read by solids.materials_from_theme).
    The theme's `light` block also sets the defaults every generated ramp uses: `light_hue`, `dark_hue`, `spread`,
    `sat` [light, dark] and the hue poles `light_pole` / `dark_pole` (degrees; default 48 warm, 252 cool).
    `light.warm_cool` scales both hue shifts: 1 = full shift, 0 = none, negative = inverted (lights lean to the
    dark pole and shadows to the light pole).
    """
    full = isinstance(theme, dict) and 'materials' in theme
    mats = theme['materials'] if full else theme
    light = theme.get('light', {}) if full else {}
    wc = float(light.get('warm_cool', 1.0))
    g = dict(light_hue=float(light.get('light_hue', 12)), dark_hue=float(light.get('dark_hue', -20)),
             spread=float(light.get('spread', 0.55)), sat=tuple(light.get('sat', DEFAULT_SAT)),
             light_pole=float(light.get('light_pole', WARM_POLE)), dark_pole=float(light.get('dark_pole', COOL_POLE)))
    n0 = int(theme.get('n', 5)) if full else 5
    out = {}
    for name, spec in mats.items():
        if isinstance(spec, list):
            out[name] = list(spec)
            continue
        if isinstance(spec, str):
            spec = {'base': spec}
        if not isinstance(spec, dict):
            raise ValueError('material %r: unknown spec %r' % (name, spec))
        if 'ramp' in spec:
            out[name] = list(spec['ramp'])
            continue
        o = dict(g)
        o.update({k: spec[k] for k in ('light_hue', 'dark_hue', 'spread', 'sat', 'light_pole', 'dark_pole') if k in spec})
        out[name] = ramp(spec['base'], int(spec.get('n', n0)), float(o['light_hue']) * wc, float(o['dark_hue']) * wc,
                         float(o['spread']), tuple(o['sat']), light_pole=float(o['light_pole']),
                         dark_pole=float(o['dark_pole']))
    return out


# ---------------------------------------------------------------------------------------------------- preview
def _font(size=10):
    from PIL import ImageFont
    try:
        return ImageFont.load_default(size=size)
    except TypeError:                                  # older Pillow: the fixed bitmap font
        return ImageFont.load_default()


def swatch(ramps, path, scale=16):
    """Write a PNG preview: one row per ramp, `scale`-px squares, the name on the left and each tone's hex below.

    The row's last cell shows the ramp painted as a lit sphere (edge-in banding, light from the upper left), so the
    hue shift can be judged in use, not only in squares.
    """
    from PIL import Image, ImageDraw
    names = list(ramps)
    n_max = max(len(r) for r in ramps.values())
    label_w = 112
    cell = scale
    col = max(cell + 4, 42)                            # wide enough for the hex label under each tone
    row_h = cell + 14
    W = label_w + (n_max + 1) * col + 16
    H = 8 + len(names) * row_h + 4
    im = Image.new('RGB', (W, H), (36, 30, 38))
    d = ImageDraw.Draw(im)
    f = _font(10)
    fs = _font(8)
    for j, name in enumerate(names):
        tones = ramps[name]
        y = 8 + j * row_h
        d.text((8, y + cell // 2 - 6), name, fill=(230, 222, 206), font=f)
        for i, t in enumerate(tones):
            x = label_w + i * col
            d.rectangle([x, y, x + cell - 1, y + cell - 1], fill=hex_to_rgb(t))
            d.text((x, y + cell + 1), t[1:], fill=(150, 140, 150), font=fs)
        # a little sphere in this ramp: banded light from the upper left, nothing in between the bands
        x0 = label_w + n_max * col + 4
        R = cell / 2.0 - 0.5
        cx, cy = x0 + cell / 2.0, y + cell / 2.0
        k = len(tones)
        for py in range(y, y + cell):
            for px in range(x0, x0 + cell):
                dx, dy = (px + .5 - cx) / R, (py + .5 - cy) / R
                q = dx * dx + dy * dy
                if q > 1:
                    continue
                nz = (1 - q) ** .5
                lit = -.55 * dx - .55 * dy + .63 * nz          # n . L, light from the upper left
                idx = 0 if lit > .78 else 1 if lit > .45 else 2 if lit > .12 else 3 if lit > -.25 else 4
                im.putpixel((px, py), hex_to_rgb(tones[min(k - 1, int(idx * (k - 1) / 4.0 + .5))]))
    im.save(path)
    return path


# ---------------------------------------------------------------------------------------------------- CLI
def _main(argv=None):
    ap = argparse.ArgumentParser(description='Hue-shifted pixel-art ramps and theme palettes.')
    ap.add_argument('base', nargs='?', help="a base colour, e.g. '#7a8a5a'")
    ap.add_argument('--n', type=int, default=5, help='tones in the ramp (default 5)')
    ap.add_argument('--light-hue', type=float, default=12, help='hue lean of the lights (+ warm, - cool)')
    ap.add_argument('--dark-hue', type=float, default=-20, help='hue lean of the darks (- cool, + warm)')
    ap.add_argument('--spread', type=float, default=0.55)
    ap.add_argument('--theme', help='a theme JSON path, or a shipped theme name: ' + ', '.join(list_themes()))
    ap.add_argument('--all', action='store_true', help='every shipped theme (needs --out DIR)')
    ap.add_argument('--out', help='swatch PNG to write (a directory with --all)')
    ap.add_argument('--scale', type=int, default=16)
    a = ap.parse_args(argv)
    if a.all:
        if not a.out:
            ap.error('--all needs --out DIR')
        os.makedirs(a.out, exist_ok=True)
        for t in list_themes():
            p = os.path.join(a.out, t + '.png')
            swatch(theme_ramps(load_theme(t)), p, a.scale)
            print(p)
        return 0
    if a.theme:
        th = load_theme(a.theme)
        pal = theme_ramps(th)
        for k, v in pal.items():
            print('%-14s %s' % (k, ' '.join(v)))
        if a.out:
            swatch(pal, a.out, a.scale)
            print('wrote', a.out)
        return 0
    if not a.base:
        ap.error('give a base colour or --theme')
    r = ramp(a.base, a.n, a.light_hue, a.dark_hue, a.spread)
    print(' '.join(r))
    if a.out:
        swatch({a.base: r}, a.out, a.scale)
        print('wrote', a.out)
    return 0


if __name__ == '__main__':
    sys.exit(_main())
