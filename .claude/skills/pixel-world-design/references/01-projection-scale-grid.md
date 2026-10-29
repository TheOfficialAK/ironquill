# Projection, grid, scale and crispness

The first decisions of any pixel-art world. Everything else (shading planes, shadows, sorting, placement, the scale
table) is expressed in these units, so get them right before drawing a single asset.

Contents
1. Choose the projection
2. Units: footprints in cells, heights in screen pixels
3. Keeping circles round
4. The reference figure and the scale table
5. Functional heights (the ones the eye checks)
6. Grandeur: scale grows with importance
7. Dual scale on overview maps
8. Draw order and depth sorting
9. Walls, cutaways and see-through
10. Crisp pixels: device scale, zoom, UI layer
11. Checklist

---

## 1. Choose the projection

| Projection | Screen from world (x, y on the ground, z up) | Planes the eye sees | Sort key | Good for |
|---|---|---|---|---|
| **2:1 dimetric "pixel isometric"** | `sx = (x - y)*TW`, `sy = (x + y)*TH - z` with TW = 2*TH | top, front-left, front-right | `x + y` | towns, management, tactics |
| **3/4 top-down** | `sx = x*T`, `sy = y*T*k - z*k2` (k ≈ .6-1) | top, front | `y` (foot line) | RPGs, roguelikes |
| **Pure top-down** | `sx = x*T`, `sy = y*T` | top only | layer, then `y` | shooters, strategy |
| **Side view** | `sx = x*T`, `sy = -z` | front (top as a 1-2 px lip) | layer, then `x` | platformers, brawlers |

**Why 2:1.** A diamond twice as wide as tall gives clean, regular 1-px staircases (2 across, 1 down) at 26.565°.
Any other ratio produces irregular stair steps (jaggies) on every edge. Keep TW and TH as *half* sizes so projection
is two adds and two shifts.

Ironquill: a floor diamond is 32x16 px (`TW = 16, TH = 8` half sizes); a point at height z is drawn at
`[(x - y)*16, (x + y)*8 - z]`.

**Screen to cell** (iso): `u = (px - ox)/TW, v = (py - oy)/TH, c = floor((u + v)/2), r = floor((v - u)/2)`.
**Pixel in a diamond**: `|x + .5 - 16|/16 + |y + .5 - 8|/8 <= 1`; its position inside the cell is
`u = (a + b)/2, v = (b - a)/2` with `a = (x + .5 - 16)/16, b = (y + .5)/8`. This is how ground pixels get *world*
coordinates so neighbouring cells join with no seams.

## 2. Units: footprints in cells, heights in screen pixels

- **Plan in cells** (the gameplay grid). A cart is 2x1 cells; a fountain 6x6.
- **Height in screen pixels**, 1:1, everywhere: a person 29 px, a storey 30 px, a wall 44 px, a lamp 46 px.
- Things may overhang their footprint (shafts, a crane's jib): the image grows, the blocked cells do not.
- Movement can be continuous (units at fractional cell positions); the grid is for planning, blocking and drawing.

Mixing the units on purpose is what makes the scale table readable ("a counter at 15 px") and placement simple
("a 2x1 stall").

## 3. Keeping circles round

In iso, a cell edge is 22.63 px long in true length (32/√2) and a vertical pixel is foreshortened by cos 30°. Define
one constant that converts a cell to z-pixels so a cylinder of radius r cells is a true circle in plan and a sphere is
round on screen:

```
K = 22.63 * 0.866 = 19.6     # Ironquill: "a tile's length in z pixels, so round things stay round"
metric(x, y, z) = (x*K, y*K, z)
```

Without it, barrels, wheels, wells and domes look squashed. For top-down, choose K from the tilt; for side view,
K = 1 (z and x are both screen pixels).

## 4. The reference figure and the scale table

**Fix one reference body and measure everything in it.** Ironquill: `PERSON = 29` px (heroes and townsfolk at 1x are
28-29 px; a storey is about one person).

Write every asset's height as a **range in people**, over all its variants, and check it by machine:

| Group | Heights in people (Ironquill) |
|---|---|
| Centrepieces | grand fountain 2.4-3.4 (5-7 cells across), fountain 1.6-2.4 (4-5), market cross 2.4-3.4, cross 1.4-2.2, well 1.1-1.6, monument 2.2-3.2, small statue 1.3-1.9 |
| Street furniture | pump 1-1.5, trough .18-.4, notice board 1.1-1.6, signpost 1.2-1.8, milestone .3-.9, inn sign 1.3-1.9, shrine .9-1.5, stone bench .25-.5, bench .4-.7, lamp 1.4-2.1, bollard .4-.7 |
| Market | stall 1.4-1.9, market cart 1.3-1.9, handcart .5-1.1, haywain 1.2-1.8, wagon 1-1.6 |
| Goods | barrel stack .5-1.1, crate .35-.9, sacks .35-.7, haystack .8-1.6, firewood .45-.9 |
| Yards | privy 1.15-1.6, shed 1.1-1.6, kennel .4-.7, coop .6-1, dovecote 1.8-2.6, tent 1-1.9 |
| Great things | crane 2.4-3.2, windmill 3.2-4.5, tower 2.5-4.5, column 1.6-2.2 |
| Trees | oak 2.1-3, birch 1.8-2.6, poplar 2.2-3, fir 2.1-3, fruit tree 1.3-1.9 |
| Low things | hedge .35-.7, low wall .3-.6, fence .3-.6, grave .25-.7, flower bed .15-.3 |
| Gear | weapon rack .8-1.7, target .8-1.2, anvil .6-.9, long table .6-.8 |

**Trees are always drawn too short.** A grown tree tops a cottage's eaves: 2-3 people. Scale trees against buildings.

For another theme, set PERSON to your trooper, citizen or robot and keep the method: a hover-car's canopy clears a
seated pilot's head; a vending machine is 1.2-1.4 people; a bulkhead door 1.1-1.3.

## 5. Functional heights (the ones the eye checks)

The eye compares props with the people beside them at a few named heights. Name them in the scale rules:

| Name | Range in people | Example |
|---|---|---|
| `waist` | .5-.82 | a cart's side boards, a table top |
| `counter` | .45-.62 | a stall's counter, a bar |
| `head` / `clear` | 1.02-1.6 | headroom under an awning, a gate, a lychgate roof |
| `door` | .92-1.2 | a lintel a person walks under (Ironquill's doors were once 20-22 px for 29 px people: "shorter than the people going in") |

## 6. Grandeur: scale grows with importance

A sense of grandeur comes from the *ordering* of landmarks by place importance, not from making everything big.
Ironquill: a village's square has a well; a town's a roofed market cross with a head of room; a port's a fountain; a
capital's a grand fountain several cells across with a tiered column well over a man. The check orders
`well < cross < buttercross < fountain < grand fountain` by bulk (height × width × depth). Apply the same ordering to
temples, gates, statues and towers.

## 7. Dual scale on overview maps

A good map draws the **land** and the **figures** at different scales: the land at about 1.5 m per map pixel (heights
raised a little so buildings rise), the figures larger (about 5 px per metre) so a traveller reads at a glance, but
**never larger than what they move among**. Write the relational rules and check them:

- a boat fits its river (beam under half the river's width);
- a carrack is at least 2x a riverboat, a riverboat 2x a rowboat;
- a ship is longer than a house;
- a person stands lower than the smallest roof ridge;
- a horse is taller than a person but less than 1.5x;
- a cart is narrower than the road and the bridge.

Ironquill's map sizes (map px): road half-width 3; rivers 4-10 half-width growing toward the mouth; person 9 tall,
4 wide; horse 12 tall, 9 long; wagon 9x4.6; rowboat 5x2; riverboat 13x3.2 (mast 13); cog 20x5.6 (mast 19);
carrack 30x8 (mast 27); house wall 7-9, roof 4-6, footprint 8-14.

## 8. Draw order and depth sorting

Frame order (back to front):
1. Background fill.
2. **Ground**, baked in chunks (24x24 cells): painted floor, contact shade where floor meets walls, decals, wall
   shadows, low things (fences, hedges, graves drawn into the ground), short shadows.
3. Ground weather (puddles, flood, rime), set pieces on the ground.
4. Building shadows (soft fields), scorch scars.
5. Danger zones, auras.
6. **The depth-sorted list** of everything that stands, sorted by key.
7. The **light** pass (multiply).
8. Air weather; rain on open ground only.
9. Unseen-but-explored areas dimmed.
10. **Emissives last**: flames, glows, embers, projectiles, effects (after the darkness multiply, so they glow).

Sort keys in iso (`x + y` of the front-most cell, with small biases): wall cell `c + r + 1`, wall dressing
`+ .01`, gates `- .1`, prop sprites `x + y` (flat props `- .6` so they sit under people), units `x + y` from
continuous positions.

**Slice anything wider than one tile.** A 6x4 building is not one sprite with one depth: cut its image into 16 px
(one tile-width) vertical strips, each keyed by the front-most footprint cell under that column, so people walk in
front of, beside and behind it correctly. Large 3D props use the same strips. Smoke and birds sort with the strip
they rise from. In top-down, slice by rows; in side view slicing is rarely needed.

## 9. Walls, cutaways and see-through

- **Cut the near walls away indoors.** A wall cell is drawn full height (44 px) only where floor lies in front and
  none behind; otherwise it is an 8 px stub, so a room is always seen.
- **Roofs fade, not pop.** A building's roof fades out while someone the player follows is inside (open at 3/s,
  close at 1.6/s), keeping a floor alpha (.25) on its shadow so the volume is still felt.
- **Protect the player's characters, not the crowd.** Anything drawn after a focus unit (heroes, rivals, scene
  actors, visible foes; not townsfolk or animals) that covers its box `[x-9, y-34, x+9, y+2]` draws at alpha .38.
  Buildings fade as a whole. On overview maps, redraw trees and houses in front of moving figures with a clip so
  parties walk *in among* the trees.

## 10. Crisp pixels: device scale, zoom, UI layer

- Render the world at native art pixels into a low-resolution canvas with smoothing off, then scale up by an
  **integer**. Ironquill: `ws = max(2, round(screenWidth/390))` device px per art px.
- Zoom may be fractional **only while the fingers move**; on release, ease to the nearest whole-pixel step
  (`round(ws*z)/ws`) or the default. Never rest at a fractional ratio.
- Camera positions rounded to whole pixels.
- **Text on its own, sharper UI layer** (name tags, damage numbers, bubbles), at its own scale (Ironquill
  `UI_SCALE = .8`), so the world can stay chunky while text stays legible.
- Fractional *sprite* scales are acceptable only for monsters in motion (1.4x, 1.5x); important figures stay 1x or 2x.

## 11. Checklist

- [ ] Projection chosen; TW = 2*TH for iso; one constant K keeps circles round.
- [ ] Footprints in cells, heights in screen pixels, consistently.
- [ ] PERSON set; every asset has a height range in people and named functional heights.
- [ ] Landmark grandeur ordered by place importance.
- [ ] Map scale rules written as relations and checked.
- [ ] Wide things sliced for sorting; emissives drawn after the light multiply.
- [ ] Near walls cut away; roofs fade; occluders fade over the player's people only.
- [ ] Integer scale at rest; UI text on its own layer.
