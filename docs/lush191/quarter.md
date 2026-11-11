# iq-m5-193, the lushness and realism pass: tables at the belt, the Guild Quarter's grounds, dungeon dressing

One of four helpers' parts of build iq-m5-193. View only throughout: nothing the sim reads was changed.

## 1. Tables and desks at a person's belt (agreed 1 Nov)

A table's or desk's top now stands at .37 to .45 of a person as drawn today (25 px: 9 to 11 px), held by
`src/world/rules.js TABLE_TOP` with the pieces it applies to in `TABLE_SPRITES` and `TABLE_MODELS`. Counters
(`counter`, stalls, the fish slab) stay at the waist as they were.

How a top is measured (the same in the game and the check, `src/gfx/tabletop.js tableTop`): from the front leg's foot
(the lowest opaque row) up the leg to the board's underside (the first row where the run through the leg is wider than
a leg), plus a 2 px board (`TABLE_BOARD`). The same measure on the seats gives a stool .20 and a bench .24 of a person,
on the `SEAT` rule, so it agrees with how the rest of the furniture was measured.

| Piece | Kind | Top before | Top after | How |
|---|---|---|---|---|
| `f_table` | sprite | 11 px, .44 | 10 px, .40 | one row out of its legs as the atlas loads |
| `f_desk` | sprite | 11 px, .44 | 10 px, .40 | one row |
| `f_maptable` | sprite | 12 px, .48 (over) | 10 px, .40 | two rows |
| `longtable` | 3D model | 13.4 px, .54 (the chest) | 10 px, .40 | board, legs and everything on it lowered; its benches' seats 9 px (.36) to 6 px (.24, the hip) |
| `clothtable` | 3D model | 11 px, .44 | 10 px, .40 | board lowered, the bolts on it with it |

- `src/gfx/tabletop.js` (new): `tableTop`, `lowerRows` (takes rows out of the legs two rows under the board, so the board,
  what lies on it and the feet stay as drawn), `TABLE_LOWER`, `lowerAtlas`. `src/gfx/draw.js`: the atlas is lowered once
  when it loads (`atlas` is now `export let`, a canvas with `complete` set; every reader, `depth.js`, `rig.js`,
  `gearart.js`, `world.js`, `hud.js`, `portrait.js`, draws from it as before). No art pipeline run; `assets/atlas.png`
  untouched. If the atlas's tables are redrawn later, `TABLE_LOWER` and the check say how far to lower them.
- `src/view/propart.js`: `longtable` (T 10, benches B 6; `dims: {top, seat}`), `clothtable` (T 10; `dims.top`).
- `src/world/rules.js`: `TABLE_TOP`, `TABLE_SPRITES`, `TABLE_MODELS`; `SCALE.longtable` {h .45 to .65 (old person), top,
  seat}, `SCALE.clothtable` {h .55 to .85, top}; `scaleFaults` reads `top`. `SPRITE_SCALE` for the table sprites is left
  as it was: it measures the whole sprite from its anchor (not the top), and the lowered pixels do not change META.
- Users: `src/world/uses.js USES` hands at f_table .38, f_desk .40, f_maptable .45, longtable .38, clothtable .38: all
  within their poses' reach and within .08 of the new tops, so nothing in `uses.js`, `seats.js` or `rigdata.js` needed
  changing. A chair's seat (.24) sits .16 under a top, a sitter's lap.
- Check: `tools/police/tables191.mjs tables()` (world layer, "tables at the belt (iq-m5-193)"): every table sprite read
  from the atlas as the game draws it, every 3D table's `dims.top` in every variant, the longtable's benches at the hip,
  each table's `USES` hands in reach and meeting the top, a chair's seat a lap under every top, the feet never moved.
  Named in the rules ledger under `p24-scale` and `p12-scale`.
- Shots: `docs/shots/lush191/table-before.png`, `table-after.png` (each piece with its user, from the furniture contact
  sheet `tools/furnstrip155.html`, `SHEET_ONLY=... node tools/shots155.cjs`).

## 2. The Guild Quarter's grounds fuller

`src/view/estate.js` (new) `dressEstate`, called from `HallMap.dress` after the old grounds and before the undergrowth.
Through the same placer as the rest of the Quarter (`put`: never on a lane, a doorway, a kept walk, where anyone works,
rests or trains, the archers' lanes, and the raiders' way in stays open), or for soft cover a foot walks through, as
view props on free cells. Seeded by the cell; the season from `SEASON.month` (added to the hall's redress key).
`ESTATE` holds its numbers.

- The ruin (by rank, thinning as the grounds are restored): brambles, nettles and ferns over every roofless
  foundation's free floor (brambles thicker at its walls' feet), self-sown saplings in a foundation's corners to rank D;
  fallen stones, old logs and stumps about the lawns at ranks F and E.
- Kept grounds: hedges down every long lane in runs of four with gaps of three to cross by (never against a building's
  wall; tall hedges from rank A); a woodstack against the forge and the tavern, firewood by the great hall; rain butts at
  the great hall, lodge, barracks, stables and infirmary; a well on the green; log seats on the lawns; a dovecote with
  its birds by the kitchen garden from rank C; the kitchen garden's vegetable rows (the ground's `g_veg`); flower beds
  either side of the kept buildings' doorways (not in winter); flowering shrubs and tall grass in the lawns.
- Every bare 5 by 5 patch inside the wall gets one thing: in the ruin a bramble thicket round a sapling, a tumble of
  stones or an old log; kept, a clump of two trees with shrubs at their feet, a tree with a seat under it, a log pile or
  a few flower beds.
- The meadow outside the low wall: trees in ones and twos along it, drifts of tall grass, flowering shrubs and ferns
  where a smooth field lies high (bracken and brambles in the ruin's years), rocks and logs at the wall's foot.
- Kept out on purpose: the boxed `f_flowers` sprite (it is a planter and read as one on a lawn); the painted grass
  carries its own small flowers.
- Placement found counts at rank A (one realm): hedges 103, flower beds 18, rain butts 5, woodstacks 3, log seats 4,
  dovecote 1, well 1, vegetable rows 24 cells; at rank F about 300 pieces of overgrowth.
- Shots (before | after, 402x874 at 1x, by day): `docs/shots/lush191/quarter-ruin-e.png`, `quarter-ruin-s.png`,
  `quarter-d-e.png`, `quarter-d-s.png`, `quarter-a-e.png`, `quarter-a-s.png`. Tool: `node tools/lushquarter191.cjs <dir>
  [prefix] [port] quarter` (`CAMS`, `Z` to move the camera); `node tools/lushmap191.cjs [port] [rank]` prints the Quarter
  as a character map of what stands where (how the bare lawns were found).

## 3. Dungeon dressing, view only

The sim's dressing (`sim/dungeon.js DRESS_BY`, one or two pieces a room) is unchanged. `src/view/dundress.js` (new)
adds what each kind of place gathers, kept beside the floor in a WeakMap (the floor object the sim plays on is never
touched; the check proves it), seeded by the floor's seed and the cell:

- `KINDS`: crypt, the Cult's ash crypts, sewer, cave, den, mine, fey hall, forge, frost, fort, temple, quarry, wreck;
  each with flat pieces for the walls' feet (rubble, fallen stones, bones, moss, damp, puddles, roots as weeds, dirt,
  ash, straw, rime), a few for the open floor, and standing pieces (a broken crate, casks, an ore cart, a timber, a
  heap of ore, skulls, a stalagmite). `dressKind(where)` from the setting, else the site's kind and country.
- Flat pieces are painted into the floor's baked chunks with its own decals (`decalsOf`: no cost a frame); standing ones
  drawn with the props in the depth sort (`propsOf`), only against a back wall (a corner first), at most one or two a
  room, never within two cells of a doorway nor beside a prop.
- Never on: a doorway, stairs, gates, seals, water (two cells round), traps, puzzles' cells, chasms, bridges, a dais,
  hidden rooms, solid props, keys, chests and puzzle devices (a cell round them), loot, a rug, circle, runner, rails or
  coins. Wear and weathering decals may lie under more.
- About 95 flat pieces and 1.9 standing a floor (30 floors, ten kinds, Grades I, IV and VII).
- `src/view/world.js`: three call sites (`decalsOf` for the two floor paints, `propsOf` for the props loop) and the floor
  chunk cache keyed by `DUNDRESS.on` so before/after shots come from one frame.
- Check: `tools/police/tables191.mjs dressing()` (world layer, "dungeon dressing, view only (iq-m5-193)"): the floor
  untouched, nothing where it must not lie, the same dressing a second time, not thin. Named in the ledger under `lush`.
- Shots (before | after from the same frame): `docs/shots/lush191/dungeon-sewer.png`, `dungeon-mine.png`. Tool: `node
  tools/lushquarter191.cjs <dir> x [port] dungeon` (shots from `tools/lushdungeon191.cjs`: nine kinds).

## Frame times (ms a frame, p50 / p95; the machine is shared, so read them as rough)

Same seat, base (1901977) then this branch, back to back on port 19302; other helpers' builds were running on the same
machine during the after runs, so the after numbers carry that load too.

| Where | Before | After |
|---|---|---|
| Quarter rank S full household, still (`tools/hallperf168.cjs`) | 49.8 / 98.5 | 52.3 / 73.7 |
| ... panned | 39.9 / 59.9 | 42.6 / 60.4 |
| ... panned at 1.6x | 25.2 / 39 | 30.8 / 65 |
| ... whole (zoomed out) | 49.6 / 67.3 | 61.9 / 80.5 |
| A busy fight (`tools/fightperf65.cjs`, seeds 31 / 44 / 57) | 17.1, 20.2, 18.5 / 32.6, 32.6, 34.2 | 15.8, 17.5, 16.9 / 31.2, 48.5, 31.7 |
| Greywater still (`tools/townperf.cjs`) | 37.5 / 55.8 | 34.8 / 74.5 |
| Greywater panned | 36.1 / 65.9 | 48.1 / 88 |
| Greywater panned at 1.6x | 18.2 / 32.2 | 18.3 / 40.5 |

The dungeon's flat dressing is baked into the floor chunks (no frame cost), the tables' change is the atlas once at load.
The Quarter has more 3D pieces now (about 100 hedges at rank A); the zoomed-out view may cost a few ms a frame; a clean
A/B on an idle machine would tell (`node tools/hallperf168.cjs <port>` against each tree).

## Checks

- `node tools/determinism.mjs`: "same" on every line (contracts, grand four and six, night camps four and six).
- `node tools/savecompat.mjs --quick`: 46 saves from iq-m5-106 to 169 "all load and play on" (node half).
- `node tools/police.mjs --only=static,data,world`: 0 errors after fixes (it had caught 4 errors, a shrub under a log seat,
  and 50 warnings, meadow rocks laid as soft props though solid; both fixed in 7f14f74). New checks: "tables at the belt
  (iq-m5-193)" and "dungeon dressing, view only (iq-m5-193)", 0 errors.
- Live: "anyone may sit on any seat", "furniture in use: used naturally", "life in the Quarter: a played day", "the hall's
  rooms furnished, back walls standing": 0 errors. `furn155` world and data, `seats` data, `hallrooms`, `quarter168`
  data pass in the layers above.
- One earlier engine-pass run (with PORT) showed "floor loot never left or taken twice" with 2 errors; that check is
  sim-only (`sim/run.js`, `guild.js`, `trip.js`, `realm.js`), which this work does not touch, and the full rerun below
  passed it with 0.

## Engine pass (`node tools/enginepass.mjs --since origin/main --engines=world,lighting,ui`)

| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |
|---|---|---|---|---|---|---|
| ui | 36 | 62 of 71 | 0 | 3 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |
| world | 49 | 99 of 105 | 0 | 2 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |
| lighting | 18 | 51 of 53 | 0 | 1 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |

**No rule broken.**

No rule broken. Every engine passed (2,075 s, quick). The warnings were "no night was made inside Hollowmere Deep to watch
the sleepers" in the night-camp check, which this work does not touch.

## Open questions

- The dungeon dressing is modest by design (flat, low, mostly at the walls' feet); in the dark of a dungeon much of it
  reads only in torchlight. More could stand (crates, casks, carts) if the party may sometimes walk through a back
  corner piece; I kept standing pieces to one or two a room against a back wall so nobody is drawn walking through one.
- Cobwebs in corners are left to the sim's own `f_web` (as a flat floor piece a web would be cut by the wall drawn after
  the floor).
- Birds over the grounds: only the dovecote's (on its roof, leaving at dusk, as the towns' are); no flying birds added.
- Flower borders and the lawns' shrubs follow the month (none in winter); the trees' own seasons are the world's.
- `SPRITE_SCALE`'s table entries still measure the whole sprite from its anchor (.5 of the old person); I did not narrow
  them to .37 to .45 because that measure is not the top. Say if you want that rule rewritten around the top instead.
