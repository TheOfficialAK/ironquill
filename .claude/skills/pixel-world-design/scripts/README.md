# pixel-world-design scripts

Python 3 with Pillow and numpy; nothing else. Every output is deterministic (seeded hashes, no `random`).
Run from this folder (the scripts import each other).

| Script | What it does | CLI |
|---|---|---|
| `ramps.py` | Hue-shifted tone ramps (lightest first, warm lights, cool darks, never black) and theme palettes from `themes/*.json` (medieval, desert, arctic, scifi, cyberpunk, postapoc, gothic, tropical) | `python ramps.py '#7a8a5a' --n 5` · `python ramps.py --theme desert --out swatch.png` · `python ramps.py --all --out DIR` |
| `pixelkit.py` | 2D sprites: `Sprite` (shapes, edge-in `shade`, selective `outline`, `glow`), `bake_light`, `cast_shadow`, `contact_shadow`, `stage`, `compose` (paper doll), `Atlas`, `contact_sheet`, `upscale` | `python pixelkit.py stage s.png --anchor 13,34 --out staged.png` · `python pixelkit.py sheet DIR --out sheet.png` |
| `solids.py` | 3D props from solids (`box cyl cone ell sph rod prism gable pent obox`, `cut=`), ray-cast with banded light, coloured outline, seams, sun + contact shadow; `iso()`, `topdown()`, `side()`; `turn`, `four_facings`; builders (cart, stall, crate, barrel, bench, lamp, tree, low_wall, fountain, cargo_pod, street_terminal) | `python solids.py demo --out DIR` · `python solids.py render cart --proj iso --theme desert --out cart.png [--each]` (`--each`: every facing at 1x with its shadow layer, anchors and true height) |
| `lint.py` | The quality gate: strays, orphan outline, black, colour budget and gradients, semi-transparency, jaggies, pillow shading, missing outline, anchor, height in people; `readability()` strip | `python lint.py s.png --anchor 13,34 --kind figure --people 0.9,1.2 --readability r.png` · `python lint.py --sheet DIR --kind prop` · `python lint.py --atlas a.png --meta meta.json` (exit 1 on errors) |
| `examples.py` | A full set end to end: a townsperson in medieval and cyberpunk, a cart and crate in four facings, an oak, a wall run, a sci-fi cargo pod, a desert-themed cart; linted, packed, contact sheet | `python examples.py --out DIR` |

## Quick start

```python
import ramps, pixelkit as pk, solids as so, lint
pal = ramps.theme_ramps(ramps.load_theme('medieval'))      # {name: [hex, ...]} lightest first
s = pk.Sprite(26, 40)                                       # people: 26x40, feet at (13, 34)
s.shade(s.poly([(8, 18), (17, 18), (16.6, 26), (8.4, 26)]), pal['tunic'])   # edge-in shading per part
img = pk.bake_light(s.img(), 'figure', (13, 34))           # img() adds the selective outline
sprite, shadow, anchor = so.paint(so.cart(), so.iso())     # a prop: two layers + its ground anchor
print([f.line() for f in lint.lint(sprite, anchor, 'prop')])
pk.contact_sheet([('cart', so.flatten(sprite, shadow))], 'cart.png', 4, ground='grass')
```

Re-theme a prop by mapping the material names its builder uses to a theme's materials:
`so.paint(so.cart(), so.iso(), materials={'wood': so.materials_from_theme('desert')['palmwood']})`.

Checking a prop against a scale table: `so.height_people(so.cart())` gives its true height in people (29 px); lint's
`--people` measures screen height, which for an iso prop includes half its footprint's depth, so use it for figures
and flat sprites.
