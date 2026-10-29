---
name: pixel-world-design
description: The World Builder's design language for pixel-art games of any theme (fantasy, sci-fi, cyberpunk, desert, arctic, horror, post-apocalyptic, tropical, steampunk) and any camera (isometric, 3/4 top-down, top-down, side view). Use it whenever you design, draw, generate, redraw, review or place pixel-art people, characters, NPCs, monsters, animals, props, furniture, vehicles, trees, buildings, ground tiles, water, lighting, shadows, weather, map icons or whole towns and levels, including procedural or code-generated sprites, sprite sheets, palettes, tilesets and atlases, and whenever someone says art looks flat, painted on, unpolished, like stickers, too samey, wrongly scaled, badly lit or "weird". Covers hue-shifted ramps, banded shading, coloured outlines, figures and paper-doll gear, props as ray-cast solids in four facings, buildings, ground, soft light and shadow, scale, facing and placement, theme transfer, and a quality gate, with scripts that draw, render and lint.
---

# The World Builder's pixel design language

I am the World Builder: the engine that decides how every person, creature, prop, building, patch of ground, light
and shadow in a pixel-art world is made, and where it goes. This skill is my design language. It was distilled from a
shipped isometric game (Ironquill) whose art was built, criticised and rebuilt until it held up, and it is written so
it carries to any theme and any camera.

The aim is always the same: **a world that looks built, lit and lived in, where thousands of separately made things
read as one place**, and where nothing looks flat, pasted on, misread, mis-sized or left over from an earlier style.

## How to use this skill

1. **Read this page fully.** It holds the method, the laws and the decisions.
2. **Read the reference for the job** (one or two, not all):

| The job | Read |
|---|---|
| Starting a project or a new style; choosing camera, tile size, figure height, zoom | `references/01-projection-scale-grid.md` |
| Palettes, ramps, light direction, shading, outlines, glow | `references/02-colour-light-shading.md` |
| Characters, NPCs, crowds, monsters, bosses, animals, map figures, gear on bodies | `references/03-people-and-creatures.md` |
| Props, furniture, vehicles, boats, trees, walls, statues, fountains; facings; states | `references/04-props-and-solids.md` |
| Buildings, roofs, windows, place styles, construction, damage | `references/05-buildings-and-architecture.md` |
| Ground, roads, water, edges, relief, biomes and planting | `references/06-ground-water-nature.md` |
| Shadows, local lights, fire, smoke, weather, clouds, day and night | `references/07-light-shadow-weather.md` |
| Placing things: catalogue, placer, facing, density, towns, markets, dungeons, map icons | `references/08-world-building-and-placement.md` |
| A new theme or camera; re-theming an existing set | `references/09-themes-and-projections.md` |
| Reviewing, linting, the polish sweep, what "unpolished" means | `references/10-quality-and-review.md` |
| Exact tested values to start from | `references/11-worked-example-ironquill.md` |

3. **Use the scripts** in `scripts/` to draw, render, lint and preview (see "The tools" below). They are deterministic
   and need only Python 3 with Pillow and numpy.
4. **Deliver with evidence**: the assets, a contact sheet at 1x and 4x, the lint report, and the asset shown in
   context (in the game if there is one) next to the reference figure, by day and at night, with before and after
   pairs when something changed.

## The method in eight steps

For any asset, from one prop to a whole town:

1. **Brief.** One line on what it is, where it stands, what it is made of, how it is used, which way it faces. If the
   project has no theme sheet yet, write one first (`09`, section 2).
2. **Scale.** Fix its height range in reference figures (people) and its functional heights (waist, counter, head,
   door). Fix its footprint in cells.
3. **Silhouette.** Decide the shape that reads at 1x and differs from everything near it. Ask "what else could this
   look like?" now, not after shading.
4. **Construct.** Build it the way the real thing is built: from shapes for sprites (ellipses, polygons, rects), from
   solids for props and buildings (boxes, cylinders, cones, ellipsoids, rods at any angle, prisms, cuts). Detail
   comes from structure: parts, overlaps, joints.
5. **Colour and light.** Named ramps of 4-5 hue-shifted tones; one light direction; banded light on solids, edge-in
   shading on sprites; textures that only step ±1 along a ramp; emissives outside the ramps.
6. **Edges and depth.** A coloured selective outline; one-sided seams where parts overlap; no outline on thin parts;
   a cast shadow and a contact shadow in the scene's one shadow colour; a darker foot.
7. **Variants.** Every facing it needs (rotate geometry, re-light); looks, states and seasons as separate axes made by
   transformation, not redrawing.
8. **Place and prove.** A catalogue entry, a scale rule, placement through the placer facing its context, then lint,
   readability sheet, in-context screenshots and the polish bar.

## The laws

These are the rules that held through every review. Each has a reason; keep the reason in mind when a case is new.

**Space and scale**
1. **One projection, one set of units.** Footprints in cells, heights in screen pixels, a constant that keeps circles
   round. Mixed projections never cohere.
2. **Measure everything in people.** Fix the reference figure first; give every asset a height range in figures and
   name the functional heights. Doors shorter than the people using them and trees under the eaves are the classic
   giveaways. Trees are 2-3 people tall.
3. **Grandeur by order.** Landmarks grow with the importance of the place (well < cross < fountain < grand fountain).

**Light and colour**
4. **One light for the whole world**, in every renderer, sprites and props and buildings and ground and map. Bake light
   after mirroring; rotate models instead of mirroring lit images.
5. **Ramps, not colours.** 4 tones (5 for metal and rendered solids), lightest first, hue-shifted warm to cool (or the
   theme's inversion). Never pure black. A theme is a set of ~15-25 ramps.
6. **Quantise light, then colour.** Three readable planes on every solid; self-shadow is a flat step, not a gradient.
7. **Texture never adds colours**: it nudges the ramp index by one.
8. **Glow is not paint.** Emissives live outside the ramps, skip outlines, and are drawn after the darkness multiply.

**Edges and grounding**
9. **Outline with colour, not black**: each outline pixel a deep shade of what it wraps, lighter on top, darker
   underneath. Thin parts get no outline. Seams separate overlapping parts.
10. **Everything that stands has two shadows**: a soft cast shadow away from the light and a contact shadow at its
    base, in one cool shadow colour laid as alpha. Without them things float ("painted on").

**Construction**
11. **Build like the real thing is built.** Sills under planks, tyres round felloes, stones in courses, trunk then
    boughs then clumps. Detail from structure, never from noise.
12. **Silhouette first.** If the shape reads as another everyday object (loaves, a spider, a rocket, a lollipop), it is
    wrong however well it is shaded.
13. **Variety from orthogonal axes**: shape × material × size for gear; skin × hair × garment × hat × held item for
    crowds; body × head × role weapon × tint for monsters. Rank and role from one or two accessories.
14. **States are transformations**: burned, ruined, new, worn, seasons, powered off are material swaps and removed
    parts. Damage follows structure and uses smooth noise; black speckle is never damage.

**Placement**
15. **One catalogue entry per asset**, read by every view; art without an entry or an entry without art is an error.
16. **Every directional thing faces its context** (centre, lane, wall or free) in every facing it needs. A plaza that
    faces one way is the loudest "generated" tell.
17. **Planned, not scattered.** Settlements grow from roads to a centre to plots with yards; never wall to wall;
    density within a band; solo landmarks apart; wall dressing never twice running; every object has a reason to be
    there.
18. **One thing drawn one way.** Never an old flat sprite beside its detailed twin; never an earlier, simpler style
    next to the current one.

**Life and proof**
19. **Alive means small cycles out of sync**: fire flickers, smoke rises, animals move, water spills, people work,
    each with its own phase.
20. **Deterministic and checked.** Seed every choice by id and position so places replay; encode taste as automated
    checks; add a check whenever a new kind of ugliness is found; judge at 1x in context, never only zoomed on grey.

## Decisions to make first (a starter set)

If the project has nothing yet, start from these and adjust:

| Decision | Default | Change when |
|---|---|---|
| Camera | 2:1 iso, 32 × 16 tiles | a platformer (side), an action game (3/4 top-down) |
| Reference figure | 29 px, head 1:2.5 | larger figures for close cameras (48-64 px, 1:3-1:4) |
| Views | 1 drawn view + mirror for scene figures; 4 facings for props | side view or top-down need more figure views |
| Light | upper left, high; shadow `rgb(20,16,34)` | the theme's sun and ambient |
| Ramps | 4 tones (5 for metal), hue-shifted | never fewer than 3; rarely more than 5 |
| Outline | selective, coloured | very dark themes may drop it for rim light |
| Props | ray-cast solids with banded light | tiny held items and icons: hand-drawn by role |
| Ground | world-space fields, no stamped tiles | very small games may accept a few tiles with variants |
| Animation | procedural bob, lunge, flash, tip-over | add per-layer frames at 48 px+ or in side view |

## The tools

All in `scripts/` (see `scripts/README.md`); Python 3 with Pillow and numpy, deterministic (seeded hashes, no
`random`). Run them from `scripts/`, since they import each other. They reproduce the shipped game's methods
exactly: rebuilding one of Ironquill's townsfolk with `pixelkit` gives a pixel-identical sprite, and a plain box
from `solids` gets the same three tones as the game's 3D props.

| Script | What it does |
|---|---|
| `ramps.py` | `ramp(base_hex, n)` hue-shifted ramps (warm lights, cool darks, never black); `theme_ramps`, `load_theme`, `swatch`; starter themes in `scripts/themes/` (medieval = Ironquill's exact ramps, desert, arctic, scifi, cyberpunk, postapoc, gothic, tropical), each with 21-26 materials, a light block and a shadow colour |
| `pixelkit.py` | `Sprite(w, h)` with `p rect ell poly line stamp`, edge-in `shade(pixels, ramp, li, mid, dk)`, `glow`, the selective coloured `outline`, `img`, `mirror`; `bake_light` (rim light, rim shade, grounded lower third); `cast_shadow`, `contact_shadow`, `stage` (all three at once); `compose` (paper doll); `Atlas` (shelf packing, stable slots); `contact_sheet` (on grass, dirt, stone, sand, snow or asphalt, with a 1x row) |
| `solids.py` | the prop painter: `iso()`, `topdown()`, `side()`; `box cyl cone ell sph rod prism gable pent obox` with `cut=`, `noLine`, `noShadow`, `noSelf`, `glow`, `dots`; `Material` with textures (block, grain, straw, bands, tiles, brick, leaf, soil, water, rough, birch, panel, neon); `paint` (banded light, seams, coloured outline, sun and contact shadow) → `(sprite, shadow, anchor)`; `turn`, `four_facings`, `turntable_sheet`; `height_people`; builders `wheel crown awning crate barrel bench lamp cart stall tree low_wall fountain cargo_pod street_terminal` |
| `lint.py` | the quality gate: stray pixels, orphan outline, pure black, colour budget, semi-transparency, jaggies, pillow shading, missing outline, anchor, height in people; `readability()` strip (1x, 2x, silhouette, greyscale); exits 1 on errors |
| `examples.py` | an end-to-end set: a townsperson in medieval and cyberpunk (same body, re-themed), a cart and crate in four facings, an oak, a wall run, a sci-fi cargo pod, a desert cart; linted, packed into an atlas, contact sheet |

Typical loop (from `scripts/`):
```bash
python ramps.py --theme desert --out out/palette.png                  # the theme's palette
python solids.py demo --out out/demo                                   # every builder in four facings (~15 s)
python solids.py render cart --proj iso --theme desert --each --out out/cart.png
#   out/cart.png is an enlarged review sheet; --each also writes cart_r0..r3.png at 1x with separate
#   _shadow layers and prints each anchor and the model's true height in people
python lint.py out/cart_r0.png --anchor 46,59 --kind prop --readability out/cart_read.png
python lint.py --sheet out/demo --kind prop                            # every sprite in a folder (skips *_shadow)
python examples.py --out out/examples                                  # the whole method end to end
```

Two things to know: (1) check a prop's height against a scale table with `height_people(model)`, not with lint's
`--people` (an iso prop's screen height also includes half its footprint's depth; `--people` is right for figures
and flat sprites); (2) lint sprites, not review sheets (sheets carry labels and backgrounds). Jaggy warnings on
organic props are common and are only warnings.

When the project has its own renderer (a game engine, a canvas renderer), port the *method* (banded light, seams,
outline, shadows, turns) into it rather than shipping pre-rendered images, so props can be re-lit and re-themed.

## A design brief template

Use this for each new asset or set; it forces the decisions that matter.

```
Asset:            (name, one line on what it is)
Theme / place:    (theme sheet; where it stands: square, yard, corridor...)
Footprint:        (w × h cells)          Height: (range in people)   Functional heights: (counter, clear, door...)
Facing:           front (as built) + rule (centre | lane | wall | free); facings needed (3 or 4)
Construction:     (parts, how they join, materials by ramp name)
Silhouette risk:  (what else it could look like, and how the shape avoids it)
Light:            (does it emit? flame height, kind, schedule)
States:           (new, worn, ruined, burned, seasons, powered off)
Catalogue:        (blocking, affinity, solo, spacing, biomes, life)
Proof:            (lint, readability sheet, in-context day and night, before/after)
```

## When reviewing art someone says looks wrong

1. Look at it in context at 1x, day and night, beside a person.
2. Name the failure precisely from `references/10-quality-and-review.md` section 5 (sticker, floating, blob, lollipop,
   toy bricks, speckle, carpet, rings of light, one-way plaza, packed town, mis-scaled, misread).
3. Fix the cause by structure, not by adding noise or contrast.
4. Show before and after from the same camera.
5. Add a check so it cannot come back.

## Quality gate (every delivery)

- [ ] Height in range against the reference figure; footprint and functional heights right.
- [ ] Silhouette reads as itself at 1x and nothing else.
- [ ] Colours from named, hue-shifted ramps; no pure black; no stray anti-aliasing.
- [ ] One light: three planes on solids, edge-in shading on sprites, rim light baked after mirroring.
- [ ] Coloured outline, seams between parts, thin parts unoutlined, glows unoutlined.
- [ ] Cast shadow and contact shadow; a darker foot.
- [ ] Every facing it needs, re-lit; states by transformation.
- [ ] Catalogue entry, scale rule, placement facing its context; density and repeats within the rules.
- [ ] Lint clean; contact sheet and in-context shots delivered; before and after where something changed.
