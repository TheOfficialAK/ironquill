# Buildings and architecture

How to design buildings that read as solid, lived-in architecture: rasterised volumes with textured walls, windows,
doors, signs and roofs, styled by place and region, with visible construction, damage and growth.

Contents
1. Paint buildings as volumes, not sprites
2. Face light and the cooling shade
3. Grounding: the foot, the plinth and the eave shadow
4. Wall materials and their textures
5. Timber framing, quoins and weathering
6. Windows, doors, signs and dressing
7. Roofs
8. Building kinds by use
9. Place styles: one record drives the close view and the map
10. Growth as finish on a fixed footprint
11. Construction as a visible state
12. Damage that follows structure
13. Opening a closed building
14. Building shadows
15. Checklist

---

## 1. Paint buildings as volumes, not sprites

Use a tiny software rasteriser with a depth buffer: each face is a convex polygon of 3D points, scan-converted column
by column; every pixel is inverse-mapped to its 3D point (x, y, z) and coloured by a function of that point. Return
"nothing" to leave a hole (arches, broken roofs). Lift decals (windows, signs) by a small depth bias (.02-.08) so they
win over the wall. Tag each pixel with its part (wall, roof, window, chimney, floor) so conditions and night layers can
recolour by part later.

Primitives: `quad` (an upright rectangle), `box` (four sides and a top), `pyramid` (four triangles to an apex),
gables and hips for roofs. Canvas from the footprint: width `(w + h)*TW + 32`, height `(w + h)*TH + top + 14`.

Only two walls are ever seen in iso: the front-left (+y) and the front-right (+x). Paint back walls only where they
show (through a fallen roof, at corners).

## 2. Face light and the cooling shade

| Face | Factor |
|---|---|
| lit front wall (A, +y) | 1.0 |
| shaded side wall (B, +x) | .8 |
| back faces | .7 |
| roof slope facing the eye | 1.0 |
| roof east end | .84 |
| roof back slope | .72 |
| roof west end | .68 |

Shade is darker **and cooler**: `f >= 1 ? colour*f : (r*f, g*f, b*f + (1 - f)*26)`. The near corner of the lit wall
catches the light (tone 0).

## 3. Grounding: the foot, the plinth and the eave shadow

- **Walls darken toward their foot** (ambient occlusion where wall meets ground): below 10 px,
  `k = .74 + .26*(z/10)^.75`, blue lifted `+ (1 - k)*14`.
- **The bottom 1.2 px** is the base material's darkest tone: a plinth line.
- **The top 4 px under the eave** are darkened (×.8, blue +4): the eave shadow.
- A stone **plinth** (base material) under timber or plaster walls: a storey high for 2+ storeys with a different
  base, else 5 px.

These three lines are what stop a building looking pasted onto the ground.

## 4. Wall materials and their textures

Five-tone ramps: index 0 catch-light, 1-3 body, 4 mortar or groove. Ironquill's set:
```
stone ['#dcd0b8','#c8baa0','#b0a288','#94866c','#706450']   darkstone ['#8e8894',...,'#38343e']
plaster ['#f4ead2','#eadec2','#ddd0b2','#c9ba98','#a89a7a'] whitewash ['#ffffff','#f6f4ee','#eae6dc','#d6d0c4','#b8b2a2']
brick ['#d48e6e','#bc7256','#a45e46','#884a38','#d8c8b0']   logs ['#c0905c','#a07246','#845a36','#644226','#3a2614']
planks ['#ae8a5e',...,'#3e2c1a']  timber ['#70503a',...,'#2a180c']  canvas ['#f6eedc',...,'#9e8e6c']  wattle ['#eadcba',...,'#8e7c5c']
greystone ['#aaa4b0','#8a8490','#7e7884','#726c78','#5a5562']
```
Textures in wall coordinates (u along the wall in px, z up in px):

| Material | Pattern |
|---|---|
| stone | courses 6 px high, blocks 9 wide, alternate courses offset half a block, mortar tone 4, block tone by hash (20 % tone 1, 55 % tone 2, 25 % tone 3) |
| darkstone | 11 × 7 blocks |
| heavy stone | 14 × 8 blocks |
| rough rubble | 5 px courses, blocks 5-10 wide at random |
| brick | 3 px courses, 6 px bricks, offset 3 |
| logs | 5 px bands: groove, lit top, body, body, underside |
| planks | vertical boards 5 px wide |
| canvas | stripes 6 px wide or seams every 8 px |
| plaster, wattle, whitewash | per-pixel hash speckle (6 % tone 3, 14 % tone 2, else tone 1) |

## 5. Timber framing, quoins and weathering

- **Timber framing**: posts every 16 px (1.6 px wide) and at the ends, a beam at each storey and under the eave,
  braces in some bays (by hash: 30 % `/`, 15 % `\`).
- **Quoins** on important stone buildings: long and short dressed blocks in turn (12 / 7 px) up each corner, 8 px
  courses, one tone lighter.
- **Worn**: moss rising from the ground in a noisy band (`3 + hash*8 + noise*6` px high, tinted toward
  `70,100,46`), rare pale lichen, rain streaks below the eaves in 3 px columns (×.7).

## 6. Windows, doors, signs and dressing

- **Windows** on both seen faces of every storey, 1.5-1.7 cells apart (never over a door); .38 cells wide (lancets
  .5); frame, cross mullion and transom; glass `#2c3648` (lit face) or `#283244`; a **2 × 3 px highlight `#8ea6c6`
  top-left**; stained glass in 2 × 3 px cells of 5 colours; bars every 3 px for strongrooms.
- **Shutters** (.17 cells each side, planked every 4 px) in one of six accent colours; **flower boxes** under 70 %
  of them (petals in 5 colours on a leaf green).
- **At night** windows are lit by chance (homes 55 %, others 80 %): recolour exactly the glass pixels to warm tones
  (`255,214,130` / `255,196,104` / `255,228,160`), add a glow on the glass and a soft spill 3 px round it.
- **Doors** a person high (Ironquill 27 px for 29 px people; two-leaf 1.25 cells wide), planks every 3 px, iron straps,
  a brass handle, a stone step; arched doors a circle on a rectangle; studded iron doors for vaults.
- **Shop signs** on an iron bracket at about 28 px: a board with a 6 × 6 icon (mug, bed, anvil, sword, shoe, bottle,
  gem, scales, shield, shears, bread, coin, cross) in gold.
- **Awnings**: striped in 5 px bands, sloped out .9 cells and down 7 px, with a scalloped valance.
- **Banners**: two per wide front, forked bottom, on a rod. Door **lanterns** with lit glass on important buildings.

## 7. Roofs

Roof coordinates: s along the slope, q down it; t = 0 at the ridge, 1 at the eave.

| Roof | Pattern |
|---|---|
| tile | courses 4 px, tiles 6 wide, offset 3; joint tone 3; a course shadow line tone 4; a catch-light row tone 0; body tones 1-2 by hash |
| slate | courses 3 px, slates 7 wide, offset 4 |
| big slate (important) | courses 4 px, slates 10 wide, offset 5, a clean eave; when worn: slipped slates, mismatched patches, moss on the lower courses |
| thatch | 2 × 7 px tufts, a line every 7 px, a dark eave band at t > .93 |
| snow | speckle; the eave shows planks; icicles 2-7 px long under half the columns |

- Ridge in the darker tone for t < .035. Barge boards on timber gables; stone coping on stone gables.
- **Pitch**: rise = `min(cap, run * 11 * steep) + 4` (run = half the span across the ridge); thatch ×1.12 steeper.
  Hip roofs for big plans (area ≥ 120 cells), gables otherwise; ridge along the longer side.
- **Dormers** on the street slope of big roofs, every 3 cells.
- **Chimneys** on the ridge (.55 cells; forges .9), rising 8-12 px over it, a dark mouth `#141018`; material follows
  the wall (timber houses get stone chimneys). Smoke kinds: normal (only ~72 % smoke), forge black, steam, an always-lit
  hearth.
- **Towers**: a spire with a copper cap (64 px) on slate roofs, pyramid caps, bell cotes with a brass bell, four
  corner towers with slate pyramids for castles; gilded finials on spires and pyramids; crenellated roofs with a 5 px
  parapet and merlons every .7 cells.

## 8. Building kinds by use

A `USE` table gives each kind its storeys, chimneys, sign, tower, roof and extras:
```
home {st [1,2], chim 1}             inn {st [2,3], chim 2, sign bed, flowers}       tavern {st [2,2], sign mug}
smithy {st [1,1], big, sign anvil, soot}   temple {st [2,2], tower spire, tall 1.35, arched}   shrine {tower bell, arched}
barracks {roof crenel, banner}     manor {st [2,3], roof hip, chim 2, banner, flowers, dormers}   castle {st [3,3], crenel, 4 towers}
guild {st [2,3], tower pyramid, banner}   longhouse {st [1,1], tall 1.5, steep 1.3}
```
Storeys by place: capital homes 2 (30 % 3), town 1-2, village 1 (25 % 2); always 1 if poor. Buildings on the near side
of a square are kept low so the square is seen.

## 9. Place styles: one record drives the close view and the map

A **place style** is a small record: wall material, base, roof options (repeated entries act as weights), an
"important" look and a "poor" look, optional timber framing, soot, steepness. Region overrides kind. The same table
drives the map icon, so the town you walk into is the town you saw on the map.

```
town     {wall plaster, base stone, timber, roofs [tilebrown ×2, tile, thatch], imp {stone, slate}, poor {wattle, thatch}}
capital  {wall plaster, base stone, timber, roofs [tile, slate, tile, tilebrown], imp {stone, slate}, tall}
port     {wall whitewash, roofs [blue ×3, tile]}
mining   {wall darkstone, roofs [darkslate ×2, slate], poor {planks, darkslate}, soot}
hold     {wall logs, base stone, roofs [snow], steep 1.25}          stilt {wall planks, roofs [thatch]}
village  {wall wattle, base stone, timber, roofs [thatch ×2, tilebrown]}
camp/fair {tent (striped at fairs)}      guild {wall greystone, roofs [guildslate]}
```
Cyberpunk districts would be styles too (megablock concrete, neon market sheet metal, corporate glass), each with
important and poor looks.

## 10. Growth as finish on a fixed footprint

Let progress add **finish** to a building that keeps its footprint: banners, lamps, a cupola (then a weather vane),
a rose window, flowers, quoins. Progress is visible without relayout, and nothing has to move. Ironquill's guild
buildings gain finish by tier 1-5, and a worn hall shows moss, streaks and odd slates that go away as it is restored:
growth reads as **restoration**.

## 11. Construction as a visible state

Never pop a building in. Show it being raised: walls standing to a fraction of their height (rounded to quarters),
thick, with dressed tops and a course being laid; inside, trodden earth, stone chips, stacks of dressed blocks and a
mortar trough; **scaffolding** .42 cells out (poles every ~2 cells, ledgers every 13 px, a plank walk at the top lift,
a ladder, blocks at the foot); from 80 % the roof's **bare rafters** (purlins at .36 and .7 of the slope). Openings are
dark holes with a lit sill.

## 12. Damage that follows structure

Damage must follow the material's structure and use **smooth noise, never per-pixel noise** (per-pixel black speckle
was the "ugly and pixelated" first version).

- Severity by seed: scorched (30 %), holed (42 %), gutted (28 %).
- Scorched: a patch of roof with tiles fallen and battens bare; soot over a window or two.
- Holed: the roof fallen in over one room; the hole's edge follows the **tile courses** (whole tiles gone), or wavers
  for thatch; inside, **charred rafters every 12 px** (some burned through), a purlin, and through it the floor's ash
  and fallen joists and the far walls' blackened inner faces. Soot reaches further **up** the slope (fire climbs);
  slipped tiles near the edge; snow melts back near the fire.
- Gutted: thatch burned to the frame, every window out, timbers charred.
- Windows: glass gone with 1-2 shards left, a void, a charred frame; one shutter gone, one hanging by its lower
  hinge. Doors charred, hanging open or **boarded with fresh planks**.
- Walls: soot plumes rising from the openings the fire came out of, plaster fallen to show lath, cracks from window
  corners, planks burned above a ragged line.
- **Aftermath on the ground**: a lobed scorch halo, an ash rim, charred beams lying on the ground, tiles slid off,
  **puddles where the bucket line stood**.
- **A time curve**: embers glowing for ~10 game hours with a slow pulse, dark full smoke while fresh, then a pale
  thread.
- Other conditions: ruined (holes by smooth noise, grey mossy walls), new (saturation ×1.15, brightness ×1.06-1.1:
  fresh thatch and timber), worn (roofs desaturated, a little moss). A rebuilt place reads as new for a while.

Sci-fi: blast scoring round breaches, hull panels missing in whole panels, exposed frames, coolant puddles.

## 13. Opening a closed building

Buildings are closed volumes; the inside is shown by **fading the roof and near walls** while someone the player
follows is inside or at the door (open faster than close: 3/s vs 1.6/s), keeping the shadow at alpha ≥ .25. Homes
stay shut; the player cannot tap into a building just to look.

## 14. Building shadows

Project the shadow volume (the footprint at z 0 and at the wall top, the eave corners, the ridge or apex, towers and
cupola) along the sun (`[x + z*SUN.x, y + z*SUN.y]`), fill the convex hull into a half-size alpha field, add a contact
field (the footprint grown by .2), blur both (r 2, 2 passes), compose (`.36` sun, `.58` contact) in the shadow colour,
draw scaled ×2 with smoothing. At night multiply by the ambient (moon shadows are fainter). Building shadows are long:
narrow streets sit in shade, which is realistic; tune the strength (one number) if the street becomes too dark.

## 15. Checklist

- [ ] Rasterised as a volume; only the seen faces lit at 1.0 / .8; shade cooler.
- [ ] Foot darkened, plinth line, eave shadow.
- [ ] Wall texture in wall coordinates; varied blocks; mortar tone 4.
- [ ] Windows with mullions and a top-left highlight; lit at night by chance.
- [ ] Doors a person high; signs, shutters, flowers, banners by use.
- [ ] Roof texture by material; ridge, chimneys, dormers, towers by kind.
- [ ] Place style decides materials; the map icon uses the same record.
- [ ] Growth adds finish on a fixed footprint; construction is visible.
- [ ] Damage follows structure with smooth noise; aftermath and a time curve.
- [ ] Roof fades open while occupied; soft sun shadow and contact shadow.
