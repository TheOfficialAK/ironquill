# Ground, water and nature

How to paint floors that never repeat, edges that look natural, roads at any angle, water that sparkles, and planting
that reads as one country.

Contents
1. Paint the ground from world-space fields, not stamped tiles
2. The noise toolkit
3. Grass
4. Dirt, sand and pebbles
5. Roads and paths along curves
6. Stone, flags, cobbles and planks
7. Water, shallows and fords
8. Natural edges between ground kinds
9. Relief
10. Shade from trees and walls
11. Baking and budgets
12. Nature: one biome table for every view
13. Trees, bushes and undergrowth
14. Theme transfer
15. Checklist

---

## 1. Paint the ground from world-space fields, not stamped tiles

The first version of Ironquill's ground stamped one small tile per cell, "so grass, sand and stone repeated like a
carpet" (the user: "grass like a carpet"). The fix: **every floor pixel's colour comes from its world position**, so
nothing repeats and cells join with no seams.

Rules:
- Colours come only from the material's palette (or a shade next to it). **Steps are chosen by thresholds or a 4 × 4
  ordered dither, never blended.**
- Each stone, slab or plank is **one flat tone** (quantise its tone: `round(f/.05)*.05`) plus a bevel; that is what
  keeps it reading as pixel art.
- Paint once per chunk and cache; never per frame.

## 2. The noise toolkit

| Tool | Use |
|---|---|
| integer hash `h2(x, y, seed)` → [0, 1) | per-pixel and per-stone decisions |
| value noise `vn(x, y, seed)` with smoothstep fade | broad patches, hue, dryness, moss, stains |
| 4 × 4 Bayer matrix (−.5..+.5) | dithering steps inside a field |
| Voronoi (one jittered point per unit, `.15 + h*.7`), returning nearest, second nearest, cell id and offset | cobbles, flagstones, cracked earth, scales, hex plating; `V2 - V1` is the distance to the grout line |
| **corner fields** | evaluate slow fields only at a cell's four corners and blend bilinearly: they match at shared corners (no seams) and cost 4 lookups per cell, not 256 |

Ironquill's frequencies (cycles per cell): broad patches .085 and .3, hue .05, dryness .13, flower presence .16,
flower colour .09, moss .45, stains .32, tone .15, dirt .35, water .4, joints .5.

## 3. Grass

Palettes of six tones in four moods (Ironquill):
```
base   ['#33572a','#3c652c','#4a7a36','#5a9040','#6fa64a','#80b456']
yellow ['#3c5626','#4a662c','#5b7a34','#6e8e3c','#84a246','#98b252']   (sun, meadow)
blue   ['#2c5030','#355e36','#427242','#4f854e','#62995a','#76aa68']   (shade, damp)
dry    ['#4e5a30','#5e6a36','#727c40','#87904a','#9ca456','#b0b462']
```
- Level `t = .62 + (N1 - .5)*.7 + (N2 - .5)*.45 + (n3 - .5)*.4 - shade*.5 - wear*.1 + bayer*.3` → one of six tones.
- The ramp is chosen by slow fields: dryness → dry, hue → yellower or bluer.
- Clover patches lift the tone; white clover heads in the clover.
- **Blades**: a hashed pixel lifts +2 (the tip), the pixel below +1, two below −1 (the dark root): three pixels
  standing up.
- **Flowers in drifts of one colour** (a slow field picks the colour), never confetti.
- Bare earth where paths wear it; soil under trees in deep shade.

## 4. Dirt, sand and pebbles

Eight tones (`#5e4c36` … `#e6d2a4`) by `t = .5 + lift + (dirt - .5)*.5 + (vn - .5)*.32 + bayer*.2 - rut`.
Pebbles on about 1.1 % of pixels, lit, **each with a shadow pixel at its lower right**; scuffs at 1.5 %.

## 5. Roads and paths along curves

Roads must run at any angle, not along the grid ("paths too unrealistic where angled"). Compute the signed distance
across a curved centreline (a sine: `cy = y0 + sin((x - .5)*f + ph)*amp`, normalised by the slope), with a noisy half
width (`hw + (vn(along*.55) - .5)*.34 + (vn(along*2.3) - .5)*.14`).
- **Two wheel ruts** at a fixed offset from the centre, each with a dark core, a softer band and a **lighter lip**.
- The crown greens over in patches; the **verge creeps in** at the edges (grass wins near the edge by noise).
- A second line gives a crossing; streams work the same way; fords where road meets stream (stepping stones), plank
  decks on bridges.
- The walk grid the simulation uses stays unchanged: the curve is painted, not simulated.

## 6. Stone, flags, cobbles and planks

| Floor | Recipe |
|---|---|
| **Dungeon cobbles** | Voronoi at 3 stones per cell; grout where `edge < .09`, mossy by nearness to walls and corners; per stone one of 4 three-tone palettes by hash; **bevel per stone** from the offset to its centre (`k = (-ox - oy)/|o|`: lit where `edge < .22 && k > .35`, shade where `k < -.35`); cracks through 9 % of stones; stains dithered; tone quantised to .05 |
| **Hall flagstones** | courses of 1/1.5 cell, each offset by hash, 22 % of slabs halved, mortar lines, bevel by position in the slab, 3 % wear specks, 5 % cracked, tone quantised .04 |
| **Planks** | boards of 1/3 cell, joints by hash, gaps, grain as a sine along the board, knots on 12 %, darker near walls |
| **Courtyard cobbles** | Voronoi 2.1 per cell, joints filled with grass and moss by a slow field, same bevel rule |

Moss and damp grow from walls and corners (use the distance to the nearest wall and the count of wall neighbours).

## 7. Water, shallows and fords

```
WATER   ['#183856','#1c4060','#24506f','#2e5f86','#3a6e94','#5a8cb4','#a8d0ec']
SHALLOW ['#2e5a72','#3a6c80','#4a7e8e','#6a9aa0','#8eb4b0']
```
- Five depth tones by noise plus Bayer.
- **Glints as short level streaks**, not dots: where `sin((x + y)*6.5 + noise*9) > .9` and a second noise agrees.
- Sparkles on 0.4 % of pixels in the lightest tone.
- Shallows and fords: **stepping stones** by Voronoi, lit on the upper left.
- Live water (fountain jets, spills, ripples round waders, rain rings) is drawn on top, not baked.

## 8. Natural edges between ground kinds

Where kinds meet (grass and sand, flags and grass, road and verge), sample the material at a **warped point**:
`wx = x + (vn(1.15) - .5)*amp*2 + (vn(3.1) - .5)*.18` with `amp ≈ .42` (.32 for water); the kind with the most
bilinear weight among the four nearest cells wins. The share of "other" becomes wear. Result: irregular edges instead
of a staircase of diamonds.

**Breaking flags into grass**: decide per slab, not per pixel: each slab is kept or gone by the fraction of paved
cells round it plus noise; grass grows in the joints near the edge; a lifted slab leaves bare earth; one at the edge
sits sunk a shade darker. "The edge runs slab by slab, never along the cells."

## 9. Relief

A gentle rise and fall lit from the same sun: height `vn(.11)*.65 + vn(.29)*.35`; slope toward the light
`sl = (h(x - e) - h(x + e)) + .3*(h(y - e) - h(y + e))`; `relief = clamp(sl*1.5 + (h - .5)*.1, -.08, .07)`; multiply
grass and sand by `1 + relief`. On overview maps scale the amplitude by terrain (sea 0, sand .15, marsh .1, farm .35,
wood .5, hills 1.1, pines 1.3, peaks 1.8).

## 10. Shade from trees and walls

- Each tree adds shade in the grass within its crown radius (~2.1 cells), offset a touch toward the shadow side;
  bushes add less.
- Where floor meets a back wall, bake a contact shade in bands (`[[0, .34], [3, .16], [6, .07]]` px → alpha) of a
  near-black.
- Walls outdoors cast sun shadows (the hull of their base and top corners projected along the sun, blurred) baked
  into the ground chunk.

## 11. Baking and budgets

Bake the ground in chunks (24 × 24 cells) within a per-frame time budget (a few ms), resuming next frame; warm the
chunks round the camera nearest first; keep pixel buffers and canvases in separate pixel-budget LRUs. A switch to bring
back the old tiles is useful for A/B comparisons.

## 12. Nature: one biome table for every view

Keep **one** table of species and countries, read by every view (scene sprites, 3D town planting, map woods):
```
SPECIES  oak: {sprite: 'f_oak', model: 'oak', map: 'oak'},  pine_snow: {sprite: 'f_pine_snow', model: 'fir', map: 'pine'}, ...
NATURE[country] = {trees: [[species, weight]], under: [[sprite, weight]], forest: [...], waterside: [...],
                   town: {wild, green, garden, yard, avenue}}
snow  trees pine_snow 4, birch_snow 2, spruce 1, pine 1; under snowy rocks, logs, dead bushes
ash   trees charred 4, dead 3; under dead bushes, rocks, rubble, boulders
fen   trees willow 4, dead 2, birch 1; under reeds 3, tall grass 2, mushrooms, mossy rocks, logs
hills trees spruce, pine, birch 2 each, oak 1; under rocks, mossy rocks, bracken, bushes
field trees poplar 3, oak 2, autumn; under tall grass, flowering bushes
wood  trees oak 3, lime, rowan, birch 2, autumn, poplar, pine, spruce, sapling; under bracken 3, bushes 3, berries, flowers, moss rocks, logs, mushrooms, stumps
WET   willow 4, alder 2, birch 1 (along water)
```
"A few kinds per place so it reads as one place." Groves of one kind running into each other, with undergrowth
between, thicker in woods and thin in passes and fens.

## 13. Trees, bushes and undergrowth

- Trees are 2-3 people tall; crowns are **many lit clumps** round a core with seams between them, never a ball on a
  stick (the "lollipop" failure).
- Trunks taper, flare at the root and fork; boughs are rods.
- Orchard trees are short and gnarled with low wide crowns, fruit under the leaves and windfalls in the grass;
  blossom trees drop petals.
- Map trees: a crown of 3-5 overlapping clumps, each three discs (body, an upper-left lit disc, a small highlight),
  dark speckles at each clump's lower right, a trunk with a lit left pixel, a ground shadow strip.
- Seasons recolour the same models (section 9 of `04-props-and-solids.md`).

## 14. Theme transfer

- **Desert**: dune ripples from `sin(dot(p, wind) + noise)`, wind-swept sand in the ripple valleys, cracked earth by
  Voronoi, scrub and palms in the biome table, heat shimmer as a weather layer.
- **Arctic**: snow fields with blue shade, wind-packed ridges, ice with crack lines (Voronoi grout), pressure ridges.
- **Sci-fi**: Voronoi as deck plates, grout as seams, "moss" as grime and coolant leaks near walls, hazard stripes as a
  road-like line.
- **Cyberpunk**: wet asphalt with reflections (a glint field tinted by nearby neon), cracked pavement, manhole and
  grate decals, litter drifts.
- **Alien jungle**: fungus towers and glow-pods in the biome table; bioluminescent "flowers" as emissive pixels.
- Top-down needs no change: it is still per pixel in world space.

## 15. Checklist

- [ ] Every floor pixel from world position; no visible repeat at any zoom.
- [ ] Steps by threshold or ordered dither; units quantised to one flat tone with a bevel.
- [ ] Grass in moods (base, sunlit, damp, dry) with blades and flower drifts.
- [ ] Roads curve at any angle, with ruts, a lit lip and a creeping verge.
- [ ] Natural edges between kinds by a warped sample point; flags break slab by slab.
- [ ] Water glints as streaks; shallows with stepping stones.
- [ ] Relief lit by the same sun; tree and wall shade in the ground.
- [ ] One biome table for every view; a few kinds per place.
