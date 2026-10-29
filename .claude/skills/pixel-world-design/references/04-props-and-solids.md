# Props as solids: designing and drawing assets

How to make props (furniture, street furniture, goods, vehicles, boats, trees, walls, statues, fountains) that look
built rather than drawn, in every facing, at the right size, in any theme. The method: model the thing from a handful
of simple solids, ray-cast them in the game's projection with banded light, outline and seam them, give them their
own soft shadow, and cache the result.

Contents
1. Why solids instead of hand pixels
2. The primitives
3. Materials
4. The painting pipeline
5. Building like the real thing is built
6. Recipes: the shared builders
7. Worked examples
8. Four facings
9. Looks, states and seasons as separate axes
10. Animated and emissive anchors
11. Small sprites: the sprite ray-caster
12. Held items and icons: draw by role
13. Adding an asset end to end
14. Failure modes and how they were fixed
15. Checklist

---

## 1. Why solids instead of hand pixels

- **Correct perspective and proportion for free**: the projection does it.
- **Consistent light**: every prop is lit by the same sun as the buildings.
- **Free rotations**: rotate the geometry, re-light; four facings from one model.
- **Free variants**: the same model with other materials, parts removed (ruined), materials swapped (burned),
  leaves recoloured (autumn).
- **Still pixel art**: banded light into a 5-tone ramp, selective outlines and seams keep it crisp.

Hand-pixel small things that must be read by *role* (weapons, icons) instead; see section 12.

## 2. The primitives

Footprint-local coordinates: x and y in **cells** (0..w, 0..h), z in **screen pixels**.

| Primitive | Use it for |
|---|---|
| `box(x0,y0,z0,x1,y1,z1)` | slabs, boards, planks, crates, counters, walls, steps |
| `cyl(cx,cy,r,z0,z1)` / `cone(cx,cy,r0,r1,z0,z1)` | posts, barrels (two cones), trunks (tapering), basins, wells, lamp posts |
| `ell(cx,cy,cz,rx,ry,rz)` / `sph(x,y,z,r)` | foliage clumps, sacks, heads, domes, hay, bushes, ball finials |
| `rod(p, q, r)` at any angle | shafts, spokes, braces, splayed legs, arms, boughs, oars, rigging |
| `prism(cx,cy,r,z0,z1,n)` | octagonal basins, plinths, stepped bases, towers |
| `gable(...)` / `pent(...)` | roofs, awnings, lean-tos, tent ridges |
| `obox(centre, u, v, w, half)` | anything tilted: a fallen block, a sign arm, a windmill sail, a tipped table |
| `cut=[...]` | subtraction: hollow a basin, a barrel top, a crate's inside, a wheel's felloe ring |

Options: `noLine` (no outline: thin parts), `noShadow` (casts no shadow: water surfaces, grass skirts, petals),
`noSelf` (not self-shadowed), `dots=(material, p)` (speckle another material: moss on stone, fruit in leaves, snow on
firs), `glow` (emissive), `keep` (survives the burned state as a scorched copy).

**Rods at any angle are what make things look built**: shafts, spokes, braces and splayed legs instead of stacked
blocks.

## 3. Materials

A material is a **5-tone ramp (lightest first, hue-shifted) plus a texture step rule** (see
`02-colour-light-shading.md` section 8). Ironquill's set, for reference:

```
stone  ['#e2d8c2','#cdc0a6','#b2a68c','#938770','#6e6452'] block    pale   ['#f2ecde',...] block
marble ['#ffffff','#eeeef2','#d8d8e2','#b4b4c4','#868698']          dark   ['#9a94a0',...,'#3c3644'] block
bronze ['#a8d8bc','#7cbc9c','#5c9a7e','#457a62','#2e5444']  (verdigris)
gold   ['#fff2a8','#f2d266','#d8a83a','#a87a24','#6e4c14']
wood   ['#c49a6a','#a87e50','#8a643c','#6c4c2c','#46301a'] grain    oak (darker frame wood), grey (weathered) grain
iron   ['#a4a8b4','#7c808c','#5c606c','#444852','#2a2c34']          steel ['#e6eaf2',...,'#484c58']
water  ['#c8eaff','#7cc0ec','#4c98d0','#3a78b0','#2a5a8c'] water
tile   ['#e08a66','#c86c4e','#ac563c','#8c442e','#62301e'] tiles    slate (blue-grey → indigo) tiles
leaf, oakleaf, birchleaf, willow, pine, yew, hedge, blossom, autumn, rust, goldleaf  leaf
hay, straw, thatch  straw/bands;  canvas, cloth, cream; red/blue/green/ochre/purple dyes
fire, ember  glow;  soot, ash, char  (burned states)
rstone, rstone2, rstone3 (old dry-stone) rough;  mortar soil;  moss leaf;  lime (weathered statue stone) rough
```
Burned cloth is derived: `r*.62 + 8, g*.56 + 6, b*.54 + 6`.

For new themes: `panel` (seams and rivets), `glass`, `neon` (glow with scanlines), `rust`, `concrete`, `adobe`,
`palm thatch`, `hull plating`, `chrome` (5 tones with a hard specular step).

## 4. The painting pipeline

1. **Project** every solid's corners to size the canvas (pad 2-3 px).
2. **Ray-cast** each pixel: unproject along the view ray (iso: elevation 30°, azimuth 45°; direction
   (0.612, 0.612, 0.5)); the visible surface is the nearest entry (walk back through `cut` solids).
3. **Light** the hit with the banded model (`f`, ×.8 self-shadow by a shadow ray toward the sun, a darker foot in
   the lowest 7 px), pick the band, let the texture nudge it ±1.
4. **Edges**: silhouette pixels → darkest tone × .72, cooled; pixels whose up or left neighbour is farther by more
   than a small threshold → two tones darker (one-sided seam). `noLine` parts skip both.
5. **Ground shadow**: two alpha fields over the ground under and beyond the footprint:
   - *sun*: 1 where a ray from the ground point toward the sun hits any solid taller than 1 px;
   - *contact (AO)*: how low the nearest thing overhead is, `1 - z/14` (darkest on the ground, gone by 14 px);
   - blur (sun r 1 × 2 passes, AO r 2 × 2), compose `A = 1 - (1 - sun*.4)*(1 - ao*.62)` in the shadow colour.
6. **Slice** the canvas into tile-wide strips for depth sorting if the footprint is larger than about 2x1.
7. **Cache** by (kind, look, facing, condition, season) in a pixel-budget LRU; paint within a frame budget.

`scripts/solids.py` implements this pipeline in Python for iso, 3/4 top-down and side view.

## 5. Building like the real thing is built

Detail comes from **structure** (part count, overlaps, seams), not from noise. Ask how the real thing is made and
build it that way, at real proportions against a person:

- **A cart**: sills under a planked bed (alternating plank tones, inner planks `noLine`), boarded sides in two boards
  on stakes, wheels (iron tyre as a rod cut to a ring, wooden felloe as a cut ring, 6-10 spokes as `noLine` rods, hub,
  cap), axles, shafts, a load. A 10 px wheel alone is 10 parts; a cart is 100-160 solids.
- **A wall**: stones of varied length (0.26-0.42 cells) laid in courses (4 px high) with a small gap and alternating
  offsets, each with a slightly different depth and tone, on a mortar core.
- **A tree**: a tapering trunk, a root flare, boughs as rods, then a crown of many clumps (never one ball).
- **A statue**: a plinth of stepped mouldings, then a figure of ~30 primitives (legs, skirt, chest, cloak, arms,
  hands, a sword or a book), broadened to a person's build.
- **Soft goods** (bedrolls, cushions, sacks, tarpaulins): a cylinder intersected with slabs, giving rounded edges and
  a flat top; detail painted in surface coordinates.

Sci-fi transfer: a cargo hauler is chassis rails, deck plates, wheel hubs with tread rings and cargo pods strapped
down: the same cart pattern.

## 6. Recipes: the shared builders

Write a small library of builders and compose every prop from them:

| Builder | What it makes | Notes |
|---|---|---|
| `wheel(c, r, axis)` | tyre, felloe, spokes by radius, hub | spokes `noLine` |
| `cart(x0, len, y0, wid, kind, load, ...)` | sills, bed, sides, wheels, shafts, optional horse and canopy | kinds: market, crates, cloth, hay, logs |
| `barrel(c, r, z0, z1)` | two cones bulging at the middle, two hoops, a lid | stacks, racks (rods), rain barrels |
| `crate(x, y, w, h)` | slatted sides, two battens, optional open top with goods | |
| `sack(standing/lying)` | body ellipsoid, neck, rope tie | |
| `awning(x0, y0, x1, y1, zHi, zLo, c1, c2)` | striped pent strips with a scalloped valance of small ellipsoids | |
| `crown(cx, cy, z, R, Rz, n, mat, seed)` | a core ellipsoid + n clumps round it + one on top | foliage reads as masses with shade between |
| `low_wall(look, seed)` | courses of varied stones, coping or broken top | look bits choose ends so runs rise and fall as one wall |
| `figure(kind)` | a human statue from ~30 primitives | "a shape at the front, a shape behind" so it reads from every side |
| `horse()` | ellipsoid body, rod neck, head, ears, mane, tail, two-segment legs | legs swing ±3 px for 2 walk frames |

Ironquill's `crown()`:
```js
function crown(cx, cy, z, R, Rz, n, m, sd, out){
  out.push(ell(cx, cy, z, R*.78, R*.78, Rz*.78, m));                                  // a core
  for (let k = 0; k < n; k++){
    const a = (k + hh(k, sd, 1)*.7)/n*2*Math.PI, rr = R*(.42 + .22*hh(k, sd, 2)),
          zz = z + (hh(k, sd, 3) - .45)*Rz*.9, s = R*(.36 + .16*hh(k, sd, 4));
    out.push(ell(cx + Math.cos(a)*rr, cy + Math.sin(a)*rr, zz, s, s, s*K*.8, m)); }   // n clumps round it
  const t = R*.44; out.push(ell(cx, cy, z + Rz*.62, t, t, t*K*.8, m)); }              // one on top
```
Each clump is lit and self-shadowed separately, and the seams separate them.

## 7. Worked examples

**Market cart (2x1 cells, 1.3-1.9 people).** Bed at 19.2 px (a little over a person's waist), headroom under the
canopy 36 px (1.24 people), canopy poles 45 px at the back and 37 px at the front so it slopes toward the customer,
striped canopy in one of four colour pairs, goods by kind (market mix, crates, cloth), a trader's board, propped level
on a stick.

**Grand fountain (6x6 cells, 2.76-2.84 people).** A stepped octagonal basin (prism r 2.98) with a cut-out bowl and a
water prism; a moulded rim (a slightly wider slab on top of the wall); a raised inner basin with four bronze spouts;
a three-tier column with bowls at 36, 54 and 64 px, each a cone flaring outward, cut by a cylinder, filled with a
water disc 0.5-1 px below its rim; a bronze figure or a gilt finial on top; water as `noShadow, noLine` slabs; every
bowl exports a spill anchor so water falls from it live.

**Oak (2x2 cells, 2.2-2.5 people).** A tapering trunk cone 0-26 px, four root-flare ellipsoids, three boughs as rods
rising outward, `crown()` with 8 clumps at 37-41 px, then stretched ×1.25 in height (trees are drawn too short
otherwise). Leaves in one of four foliage materials by look.

**Ruined low wall (1x1 run cell, .3-.6 people).** Looks 0-7 whole (coping; as built, patched with new stones, mossy,
ivy); 8-15 broken: two bits choose two or three courses at each end and one bit a dip in the middle, so a run of cells
chooses ends that match its neighbours and the wall rises and falls as one. Broken top stones lose up to 1.1 px, a
10 % chance of a missing stone, moss heavier on the lowest course, weeds rooted in the top, one or two fallen stones
(tilted boxes) on the grass. Height profile `prof(x) = L + (R - L)*smooth(x) - dip*1.25*gauss((x - .5)/.16) + bump`.

**Statue (1x1, 1.3-1.9 people).** A knight resting on a sword (sabatons, rod legs, a tabard cone, a belt cylinder, a
breastplate ellipsoid, a cloak behind, pauldrons, rod arms to sphere hands, a sword point-down, a crested helm) or a
hooded saint with a staff and an open book (robe cone, hem, six `noLine` fold rods, mantle, hood), broadened ×1.4 to a
person's build, on a 17 px moulded plinth of six stepped boxes with inscribed panels, moss and a turf ellipse.

## 8. Four facings

Every directional asset must exist in every facing the camera can see it from (3 or 4), and placement turns it to
face its context (see `08-world-building-and-placement.md`).

- **Rotate the geometry, never mirror a lit image.** A true quarter turn maps (x, y) → (y, W - x) etc., swaps the
  footprint on odd turns, turns every animated anchor too (water jets, smoke, perches, spout angles), then lights,
  outlines and shadows are painted *after* the turn, so every facing is lit by the same sun.
- Build each model facing as first drawn (its declared `front`); never turn inside the model function.
- Encode the turn in the variant number (Ironquill: `faced(look, rot) = (look & 1023) | 4096 | (rot << 10)`), so look
  and facing are separate axes.
- Sprite-only assets with no model can make do with a **mirrored** variant when only the two camera-facing sides are
  ever needed (beds and hearths against the two visible walls of a cutaway room), accepting that the baked light
  flips.

## 9. Looks, states and seasons as separate axes

Cache key = `kind : look @ facing : condition ~ season`. Derive states by transforming the model, not by redrawing:

| State | Transformation |
|---|---|
| burned | cloth above 14 px gone 75 % of the time, the rest soot; wood → char; goods → char; hay squashed to 45 % height as a black heap; an ash ellipse under it; `keep` parts become scorched copies |
| ruined | 28 % of parts above 4 px removed; wood and cloth → weathered grey; goods removed |
| new | saturation ×1.15, brightness ×1.06-1.1 |
| worn | roof desaturated 14 %, 5 % mossy |
| autumn | leaves → 40 % autumn, 30 % rust, 30 % gold |
| winter | 70 % of leaf clumps dropped to bare bark with snow dots (evergreens keep leaves with snow) |
| spring | 35 % of clumps dotted with white blossom |

**Damage follows structure and uses smooth noise.** Black per-pixel speckle reads as "ugly and pixelated" (the user's
words). Real fire damage: charred structure, scraps of scorched cloth, ash, embers, smoke.

Sci-fi: damaged = panels removed in whole panels, scorch material round breaches, exposed frames; powered off = glow
materials swapped to dark.

## 10. Animated and emissive anchors

Bake the static solid once; overlay cheap procedural animation at anchor points the model exports:
- `jets`: fountain water (a vertical jet with falling droplets; a bowl rim spilling 12 drips round an ellipse; a spout
  arcing out), colours `rgba(214,240,255,.85)` with white tips;
- `chim`: smoke (house grey `158,156,166` with ~28 % idle, forge soot `46,42,48`, steam `240,244,250`), 9-11 puffs
  rising 44 px and drifting 16 px, radius growing 2.2 → 9;
- `perch`: where birds sit, peck, shuffle and fly off;
- flames: a `fire` glow material in the model plus a live glow on top;
- moving vehicles: 4 directions × 2 leg frames, cached.
The model owns *where*; the renderer owns *how it moves*.

## 11. Small sprites: the sprite ray-caster

For atlas sprites (props on the floor, clutter, decals), use a tiny ray-caster in the **same projection and light**
as the 3D props so old sprites and new models share one visual language.

- Primitives as convex intersections of constraints: `slab(axis, lo, hi)`, `cyl(about an axis)`, `ell`, `plane`.
- Light `LD = normalise(-0.34, 0.56, 0.76)`; shadow rays toward it; tone bands at .74 / .5 / .24 / 0.
- **The material is a function of the hit** (`mat(hit) → colour`) with access to the normal and surface coordinates,
  so detail wraps the form: sawn log ends with a dark bark rim, a pale grain face split lit and unlit by a diagonal and
  a darker heart; bark furrows; a turned-back blanket corner; woven stripes; a spiral on a rolled cloak's end; a strap
  with a brass buckle; fluting on a column; painted rings on a target.
- **Dark seams** where a nearer piece overlaps a farther one (darken toward deep brown at 55 %), so heaps read apart.
- A soft translucent **ground shadow** (three rings at alpha 120/84/40), and **litter** pixels (chips, petals,
  straw) lying flat, unoutlined.
- Anchor floor props at the centre of their floor tile; decals at the tile's top vertex, partly transparent, no
  outline.

The woodpile, as built (split firewood on two rails, sawn ends to the front, a pyramid of rows 4-3-2 with jitter,
some logs split, a split piece laid on top, chips in front) replaced a drawing that read as loaves of bread.

## 12. Held items and icons: draw by role

Weapons, tools and icons are too small for ray-casting to help. Hand-place them by **material role** (metal tones,
trim, gem, wood, grip, string, rune, rust) and look colours up per tier, so one drawing function renders every
material. Size by power band, shape by base type (see `03-people-and-creatures.md` section 7). Glowing pixels skip
the outline.

## 13. Adding an asset end to end

An asset is art **plus** a data entry **plus** placement rules **plus** checks:

1. **Model** (or sprite): build it facing its front, derive looks from `v % n`, jitter from a seeded hash, mark thin
   parts `noLine` and skirts `noShadow`, report named heights (`bed`, `counter`, `clear`, `door`).
2. **Catalogue entry**: footprint, blocking (solid / soft walked over / walk-through), front and facing rule (or
   mirror), light (kind and flame height on the model, schedule), where it belongs (affinity), biomes, low (drawn into
   the ground), solo (never side by side with its kind), spacing, conditions, seasons, life (birds perch, bees home),
   a 3D twin for outdoor use, or `unused: why` if made but not placed.
3. **Scale rule**: height range in people, across, named heights.
4. **Placement** through the placer, inside a context where it has a middle to face.
5. **Checks**: art exists for the entry and the entry for the art; footprint after turning equals the model's;
   height within its range; facing; density; no repeats; then screenshots before and after.

## 14. Failure modes and how they were fixed

| Old asset | Why it looked bad | Fixed as |
|---|---|---|
| woodpile | read as loaves of bread | split logs on rails with sawn ends, dark rims, bark furrows, chips |
| bedroll | a flat brown box with a white pillow | a wool blanket with rounded edges, a turned-back corner, a rolled cloak, a pack with a buckle |
| rubble | a grey stump on three grey lumps | a fluted column drum and tipped ashlar blocks with bright arrises and moss |
| broken crate | a tangle of brown strokes (a "dead spider") | a staved-in crate with an empty dark inside, lid, staves, straw |
| floor crack decal | a black three-legged mark | a meandering hairline with a lit lip, partly transparent |
| pillar | a flat grey bar | plinth, moulded base, fluted shaft with drum joints, capital |
| bunk | read as bread | a plank bed, headboard, straw mattress, folded blanket, pillow |
| boat, ship | flat side views | a clinker hull with thwarts and oars; a two-masted cog with castle, sails and rigging |
| archery butt | a flat paper disc on sticks | a coiled straw boss on a tripod with painted rings and arrows |
| ruined wall tops | stud-like holes (Lego) | a broken top showing a rubble core with moss and weeds |
| low walls | uniform pale blocks | stones in courses, broken tops rising and falling as one wall, moss, ivy |
| statue | a smooth cone on a plinth (a rocket) | a knight or a saint figure |
| blossom and fruit trees | a ball on a stick (a lollipop) | forked gnarled trunks, crowns of clumps, fruit, windfalls, petals |
| market carts | the earliest flat sprite beside detailed art | 3D models at scale |
| raided roofs | black speckle | real fire damage following tile courses |

The recurring causes: (a) flat fills with no plane change read as stickers; (b) a silhouette that matches a
*different* everyday object; (c) uniform repeated units instead of varied ones; (d) per-pixel noise as damage;
(e) an older, simpler style beside detailed art; (f) everything facing one way; (g) wrong size against a person.

## 15. Checklist

- [ ] Built from solids the way the real thing is built; detail from structure.
- [ ] Banded light, three planes distinct; hue-shifted 5-tone ramps; texture ±1 only.
- [ ] Silhouette outline coloured; thin parts unoutlined; seams between parts.
- [ ] Sun shadow and contact shadow; a darker foot.
- [ ] Height within its range in people; functional heights right.
- [ ] Four facings by rotation, re-lit; footprint swaps on odd turns.
- [ ] Looks, states and seasons as separate axes; damage follows structure.
- [ ] The silhouette at 1x reads as this object and nothing else.
- [ ] Catalogue entry, scale rule, placement and checks added.
