# World building and placement

Assets only look good where they are put well. This is how the World Builder decides *what* stands *where*, *which
way* it faces and *how much* there is, so places read as planned, lived-in and real, and never as random scatter.

Contents
1. Separate what, where and why
2. The catalogue entry
3. The placer and its ordered refusals
4. Named exceptions
5. Facing: every directional thing faces its context
6. Spacing, repeats, density
7. Planning settlements as growth
8. The market square and the round market
9. Dressing streets, yards and trades
10. Special precincts
11. Interiors and dungeons
12. Wilderness and road scenes
13. Overview maps: dioramas, not glyphs
14. Conditions, change and growth
15. Crowds and life budgets
16. Determinism and reachability
17. Engines that propose
18. Checklist

---

## 1. Separate what, where and why

- **What**: one catalogue entry per asset, read by every view (so a bench is never solid in one view and soft in
  another).
- **Where**: one placer with an ordered list of named refusals.
- **Why an exception**: named reasons that lift specific checks, never ad-hoc overrides.

## 2. The catalogue entry

```
{id, group, kind ('sprite'|'model'|'walker'|'wall'|'decal'|'ground'|'building'|'light'),
 block ('solid' | 'soft' walked over | 'walk' walked under or through), foot [w, h], turn (variants from here are turned),
 front (0 +y, 1 +x, 2 -y, 3 -x as built), facing ('centre'|'lane'|'wall'|'free'), mirror (sprite fallback),
 light {kind, z flame height, schedule, street round}, low (drawn into the ground), opaque (stops light),
 tree (crown radius), bush, biomes, aff (where it belongs: square, market, churchyard, yard, docks, inn...),
 space (least distance to its own kind), solo (never side by side with its kind), cond (has burned/ruined looks),
 season, life ({perch, home: bees|hens|dog|doves, walks, workers}), as3d (its 3D twin outdoors), unused ('why')}
```
Groups: building, furniture, street, decor, nature, water, animal, home, wall, decal, ground, vehicle, light, set,
trap. **Art without an entry, or an entry without art, is an error.**

"One thing drawn one way": if a sprite has a 3D twin, draw the twin outdoors; never a flat sprite bench beside a 3D one.

## 3. The placer and its ordered refusals

`fits(id, x, y, variant, options)` returns *why not*, or nothing:
```
'unknown' → 'out' (bounds) → 'ground' (wrong floor, or water for wet things) → 'taken' (cells used)
→ 'kept' (doorways, walks, kept lanes) → 'road' → 'reserved' (a set piece's ground) → 'spacing' (its own kind too near)
→ 'light spacing' (other lights too near) → 'repeat' (a solo landmark or no-repeat thing touching its own kind)
→ a custom test
```
- `put(id, x, y, v, o)`: works out the facing, tries the model's rotations best first, takes the first that fits,
  else refuses with the first reason; models mark used and blocked cells (or low), sprites go to props, decals flat.
- Helpers: `near` (rings outward), `scatter` (cells × density), `avenue` (one every gap cells by distance, corners
  included: lamps, avenue trees), `ring` (round a rectangle: hedges, fences, low walls), `grove` (a stand of one kind,
  ~45 % fill, spaced so crowns stay clear), `wallDeco` (torches about one per 5 slots, at least 4 apart; other pieces
  never adjacent and never the same as the nearest neighbours), `reserve`, `undo`.
- Every placement goes into a **ledger** the checks read.

## 4. Named exceptions

Exceptions need a reason, each lifting only listed checks (never bounds):

| Reason | Lifts | Example |
|---|---|---|
| gate | taken | a lychgate standing over its path |
| structure | kept | a hall's pillars and braziers on its walk; a fountain's own footprint |
| centrepiece | kept | the square's fountain |
| loose | taken, kept | candles between cells |
| setpiece | reserved | a road scene's shrine on its green |
| works | reserved | a building site |
| dressing | nothing | ordinary dressing |

An unknown reason is an error.

## 5. Facing: every directional thing faces its context

The single loudest "this is generated" tell is a plaza where every stall faces the same way. Rules:
- Every directional asset declares a **front** (as built) and a **facing rule**:
  - `centre`: the middle of what it stands round (a square's fountain, a fair's clearing, a camp's fire, a training
    field);
  - `lane`: the nearest street, road or kept walk (carts and wagons run along it; signs face it);
  - `wall`: its back to the nearest wall (troughs, hitching rails, racks, ovens, beds);
  - `free`: nothing to face (round things, runs of fence, rows of graves, statues by their own pattern).
- Areas with a middle are placed inside a context: `within({centre: [x, y], tag: 'square'}, fn)`.
- `aim(mode)`: centre → the context's centre; lane → the pull of lane cells within 3 (`Σ d/d²`; none in the middle of
  a street); wall → away from walls within 2.
- The placer tries turns in order of how well they face; footprints swap on odd turns.
- **Checks**: warn when a directional thing could face its context better; **error** when a square, market, fair,
  field, arena, garden, stage or green has all its directional pieces facing one way, or more than a quarter turning
  their backs on its middle.

Ironquill's FRONT table: stalls, booths and market carts face the centre; handcarts, wagons, haywains and barrows the
lane; benches the centre (a fountain); notice boards, milestones, shrines, pumps and lamp posts the lane; inn signs
the lane; troughs, hitching rails, weapon racks, ovens and strongboxes the wall; targets and dummies the field's
centre; hedges, walls, fences, long tables, washing lines, graves, statues free.

Theme-independent: vending machines face the corridor, turrets face the centre, cargo crates back onto walls.

## 6. Spacing, repeats, density

- **Spacing**: lamps at least 4 apart (street lamps every 7 cells on main streets, 11 on side streets); avenue trees
  5 apart and 3 from lamps.
- **Solo landmarks never side by side**: fountains, crosses, wells, pumps, notice boards, signposts, milestones, inn
  signs, shrines, cranes, windmills, dovecotes, lamps.
- **Wall dressing never repeats twice running** (the standing rule "wall pieces spaced and never repeated side by
  side").
- **Density bands** of open ground occupied, per view (Ironquill): road scene .02-.35, town .03-.5, hall .02-.45,
  dungeon .02-.32. Too low reads as bare; too high as clutter.
- "Lush" does not mean packed: an advisor flags thin ground (more than 12 % of open cells with nothing within 3
  cells) and proposes what would give it life (a grove, a pasture with a haystack, a shrine by the road).

## 7. Planning settlements as growth

Plan towns the way they grew, never as random scatter:
1. Roads come in at the gates and become the **main streets** (wide, lamp-lined; trees in a capital), meeting at the
   **market square**.
2. Walls, corner and gate towers, gate braziers and flags.
3. The castle in its own bailey.
4. **Special places** touching a street: the temple on its own little square with a churchyard; the arena; public
   gardens; the stage; noble houses behind a court with walled gardens; the docks with quays and cranes.
5. **Side streets** and **lanes** cut until no block is too big.
6. **Services** on street fronts by street rank (the inn and the smithy near the gate, the market on the square,
   jewellers on the main street).
7. **Houses on burgage plots**: a narrow front on the street, the house, then a **yard behind** (Ironquill plots:
   poor front 4-5, depth 4-5, yard 1-2; middling 5-7 / 4-6 / 2-6; noble 7-9 / 6-7 / 3-6), with passages between
   houses by chance. **Never wall to wall**: every block has open ground inside.
8. **Yards** fenced down one side and along the back: a vegetable patch, a privy, a woodpile or shed, washing, a fruit
   tree, hens, hives, a kennel.
9. Greens, orchards, allotments, back lanes in the leftovers.
10. The square's dressing, then street dressing.
11. **The country**: fields in hedgerows, a windmill, haystacks, woods, signposts and milestones on the roads out.

Keep the **near side of a square low** (one storey) so the square is seen from the camera. Size towns generously
("bigger than you'd think"): Ironquill's capital is 140 cells across, a village 58.

A space-station hub plans the same way: concourse, corridors, module plots with service bays, a central atrium with a
monument.

## 8. The market square and the round market

**The square**: open in the middle; the centrepiece by place size (capital: a grand fountain; port: a fountain;
town: a roofed market cross; small: a cross; village: a well with a trough). Inside the square's context: stalls in a
ring a cell in from the houses with gaps where streets come in, each **turned to face the middle**; a notice board
facing the centre; benches round the centrepiece facing it; lamps at the corners; a pillory in towns, gallows in a
capital; a monument in a capital or port; two or three market carts; straw, cracks and stains on a few cells.

**The round market** (capitals and big ports): a circular plaza round a grand fountain, paved in rings round the
centre with a kerb of darker setts at the rim; radial streets enter it; the buildings round it form a curved or
polygonal frontage with lanes between; 8-12 stalls, booths and carts on a ring between the fountain and the rim, every
one facing in (so all four sides of the models show round the ring), with gaps for walking and the radial streets
kept clear; benches facing the fountain; lamps round the rim; goods by the stalls; awning colours varied, never two
identical stalls side by side; traders behind the counters, a crier by the fountain.

## 9. Dressing streets, yards and trades

- Main streets: lamps, occasional benches and planters; side streets: lamps further apart, goods, a handcart, the odd
  pump or shrine; lanes: barrels, crates, a barrow, straw.
- **By shop doors, what the trade leaves out**: inn (trough, kegs, inn sign, hitching rail); smithy (cargo,
  grindstone, anvil); stables (haywain, trough, rail); trading post (cargo and stacks).
- Rule of thumb: every object should have a *reason* to be where it is (a woodpile by a hearth's wall, a trough by
  stables, a crane at the quay).

## 10. Special precincts

- **Churchyard**: a lychgate, a path, graves in rows, yews along the wall.
- **Gardens**: hedges, gravel walks in a cross and a ring, a fountain, flower beds, topiary, benches facing the
  fountain.
- **Training field**: weapon racks along one edge, a banner pole, armour stands, a grindstone and dummies facing the
  field, a roped sparring ring.
- **Docks**: quays, cranes, cargo, bollards with ropes, boats.
- **A guild's grounds**: an orchard in staggered rows, a kitchen garden with beds, hives and hens, a pond with reeds,
  a paddock with a haystack and trough, stables with a hitching rail.

## 11. Interiors and dungeons

- Dress **after** gameplay is settled, from its **own seed**, so layout, foes, traps and loot are exactly what they
  were without it; undo any piece that breaks connectivity.
- Pieces per room `1 + floor(w*h/22)`, each type at most once per room, from a weighted pool per room type (crypt:
  bones, broken sarcophagi, webs, candles, broken pillars; guard room: shackles, cages, rusted racks, a torn banner, a
  brazier; boss room: cages, bones, braziers, pillars, stalagmites).
- **Solid clutter in corners** ("dead space nobody fights through"); webs only in back corners; lights at least 4
  apart and not next to searchables or foes; doorways clear.
- Rooms of every size and shape (archetypes, L-shapes), never all rectangles of one size.
- Furniture backs onto walls; beds and hearths are mirrored to the wall the camera sees.

## 12. Wilderness and road scenes

- A scene map big enough that the edge of the world is seldom on screen (Ironquill 46 × 32 cells).
- The road wanders across it two cells wide; a stream may cross it by a ford or a plank bridge.
- The set piece (a shrine, a camp, a ruin, a battle) beside the road at the middle, its ground **reserved**.
- Groves of one kind running into each other with bushes, bracken, logs and mossy rocks between; thicker in woods,
  thin in passes and fens; where the action plays out, only walk-through things grow and the trees stand back.

## 13. Overview maps: dioramas, not glyphs

Map icons should be little **dioramas**: a landmark, its ground, its props and a light, each piece standing on its own
foot with its own shadow, sorted by depth. Ironquill's dungeon sites (once "a hill with a hole"): a barrow is a grassed
mound with a stone-lintelled passage, a ring of standing stones with one fallen and a torch post; a mine is a
headframe, spoil heaps, a timbered adit, rails and an ore cart; a gate is a colossal carved doorway in a cliff between
two stone guardians and braziers.

**Encode state with environmental cues**: danger as withered grass, bones, dead trees, mist and a red glow from
within; safety (cleared) as green again, flowers and a calm torch; unknown (rumoured) as dim, desaturated haze with
lights off. Scale the diorama by tier. A settlement's map icon is drawn from its real layout summary, so the town you
walk into is the town you saw.

## 14. Conditions, change and growth

- Conditions: `new` (for a while after rebuilding), `worn`, `ruined`, `burned`; a raided town stays burned until
  rebuilt; burning probability falls with distance from where the raid struck.
- Construction sites stand on the plot with builders, then the finished piece on the same plot.
- Growth reads as **restoration**: an estate that is overgrown and roofless at the start has its lanes cleared, walls
  patched, square paved, orchard pruned, pond dug as it rises; undergrowth thins with each step.
- Places come and go (camps, fairs, new villages) through the same placer.

## 15. Crowds and life budgets

- Set a **crowd budget per view** so a map never looks artificially crowded (Ironquill's realm map: about 4 traveller
  groups by day, 2 by night, 2 rival parties).
- Town life by place size (a capital: crowd 34, cats 7, dogs 5, porters 8, carts 4, lamplighters 3).
- People are at activities with reasons (working, shopping, walking home), go to the nearest building of their
  activity, and do not teleport.
- Animals always move: they peck, sniff, sit, wander.

## 16. Determinism and reachability

- The placer takes **no random numbers of its own**: the caller's seeded stream (simulation layouts) or a hash of id
  and position (views). The same place looks the same every visit, and layouts can be tested.
- Every placement in a walkable area re-runs a **reachability flood** from the entry and is undone if any reachable
  area is lost; buildings must be walkable into from their square; roads stay clear.

## 17. Engines that propose

Checks should not only catch problems but **propose** improvements: catalogued things never placed anywhere, thin
ground that could take a grove or a pasture, a landmark missing from a square, events never seen. Keep a ledger of
every placement for this.

## 18. Checklist

- [ ] Every asset has one catalogue entry; every entry has art.
- [ ] Placed through the placer; exceptions only by named reason.
- [ ] Directional things face their context; no square faces one way.
- [ ] Solo landmarks apart; wall dressing never twice running; lamps spaced.
- [ ] Density within the band for the view; thin ground flagged with a proposal.
- [ ] Settlements planned as growth with yards and open ground; never wall to wall.
- [ ] Centrepiece grandeur by place size; the near side of squares kept low.
- [ ] Dressing seeded separately; connectivity and doorways preserved.
- [ ] Map icons are dioramas with state cues; drawn from the real layout.
- [ ] Crowd budgets respected; animals move; nothing teleports.
