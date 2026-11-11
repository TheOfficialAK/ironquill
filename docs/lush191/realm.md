# iq-m5-195, the lushness pass: a fuller realm map

The user's lushness pass (agreed 27 Oct; "Lushness and realism pass" in CLAUDE.md's Next; World design (27 Oct); Depth
everywhere; the World Builder decides layouts). This part: the realm map's open country. View only: the sim never reads
any of it (the police check fails any `src/sim` file importing the map's view).

## What was thin

Baked and shot every region (`tools/lushshots191.cjs`, `tools/realmshots87.cjs`). The map already had woods in stands,
crags, farmsteads with tracks and yard beasts, flocks with shepherds, village windmills and birds (iq-m5-087, 145). What
was still missing or flat:

- the fields' hedges were a 2-pixel line painted into the ground, no height, no shadow;
- the hills (the Heartland's downs, Vellmarch's uplands, the Frostspine's lower slopes) were open ground between stands;
- no windmills out in the country, no wells in the farmyards, no ruins in the open land, no wild animals;
- lake and river banks were one flat brown band all round.

## What was built

All in `src/view/realmmap.js` (`World.bake`, the live layer in `RealmMap.draw`) and `src/view/realmart.js` (the art).
Sizes in `src/world/rules.js REALM_SCALE.lush` with three new `SCALE_RULES` (`lushBounds`, `lushMill`, `lushGame`).
`LUSH_TUNE` in `realmmap.js` holds the odds (and `on: false` gives the map as it was, for before and after shots and timings).

### Field bounds that stand up (`A.bound(kind, axis, v, {len, leaf, snow, bloom, look, tumbled})`)

- Laid on the field grid (`World.field`, 40-pixel blocks and their strips) exactly where the ground paints a hedge, in
  runs of 8-map-pixel pieces along the map's x or y, each piece sorted in depth with the trees.
- **Hedgerows** in the lowland (Heartland, Vellmarch): a mounded row of leafy clumps, dark mass, lit tops to the light,
  flecks on the crown; by the month (`REALM_SEASON` leaf): spring's fresh green, the olive of first leaves, summer's deep
  green, autumn russet and gold, winter's bare twigs; hawthorn in flower in Seedtide and Blossomtide. The hedgerow trees
  (iq-m5-087's runs) stay; the loose bushes on the hedge lines mostly give way to the standing hedge.
- **Drystone walls** in the uplands, the north and the Cinder Reach, and where farmland meets the hills: a low stone box,
  joints between the stones, cope stones on edge, now and then a tumbled stretch with its stones in the grass; grey, moss
  (the fen), dark (the Cinder Reach), frost under snow.
- **Walled upland pastures**: half the blocks on hills ground get stone walls on their west and north edges.
- **Wattle hurdles** in the fen and by the marsh: woven hazel between stakes (thin: no outline).
- A gateway gap in about two runs in three; hedges thin here and there; walls and hurdles run on to their gate.
- Snow on a bound only where the ground under it is painted under snow (the ground's own snow test, `groundSnow`).
- Each run has a **run outline** (`runOutline`: the map's dark along its foot, a deep shade of itself along its top,
  nothing at its ends) and skips `litOf`'s per-sprite gradient (`s.run`), so the pieces join with no seam; its cast
  shadow is continuous (no contact patch a piece in `shadowOf`).
- Walls and hurdles keep the trees off their line (`lushK`), hedges keep their hedgerow trees.

### Windmills on the rises (`A.towerMill(v, look, snow)`)

A round tapering tower (whitewashed in the lowland, stone in the north and the Cinder Reach, tarred black in the fen),
stone foot, door, windows, a stage rail, a boat-shaped cap (snow on it in winter); 22 px to the cap (`REALM_SCALE.lush.mill`,
over a farmhouse ridge, under the least city landmark). At most one a chunk (`LUSH_TUNE.mill` .3), on the highest of 16
spots on farmland near farms or fields (`hG`, the relief's height). The sails turn and are drawn live with the villages'
mills (`chunk.mills`).

### Wells in the farmyards

The villages' well (`A.well`, one thing drawn one way) beside a farmstead's yard, off its track, at six farms in ten.

### Ruins in the open country (`A.ruin(kind, v, pk)`)

From the site art's own parts (`roundTower`, `ruinWall`, `menhir`, `sbox`, `compose`): a broken round tower, a roofless
chapel (its gable end with the window, the far wall with another, the near walls to their footings, the door's gap, a fallen
stone), a ring of seven to nine standing stones with one fallen, a tumbled stretch of wall with its blocks, a cairn on the
tops. On a 96-pixel grid at about one cell in five (`LUSH_TUNE.ruin` .22), by the ground: pasture (not a field), hills,
the fen's dry ground, a wood's clearing, the peaks' moor (cairns, a ring), the ash (tower, wall); in the country's stone
(grey, moss in the fen, dark in the Cinder Reach, frost on the tops). Kept clear by their radius, away from farms.

### The wild things (`A.deer`, `A.hare`, `A.heron`), drawn live by day only

- Red deer in small herds of two to four by the woods' edge and out on the hills (a stag with antlers one in three), grazing
  and looking up; hares in the fields (sat up, crouched in their form; white only in the Frostspine's winter); herons at the
  fen's pool edges and by rivers and lakes (standing tall, hunched to the water).
- On a 48-pixel grid at about one cell in seven (more in the fen for herons); each keeps a 7-pixel room so no tree stands
  before it. They never walk (a frame and a turn now and then, no glide), so nothing slides (feet never slide, 7 Nov).
- Not travellers: the crowd budget (about four groups by day, two by night, two rival parties) is untouched.

### The water's edges at the map's scale

As `view/ground.js` cuts a scene's banks, painted in the ground bake: the light comes from the screen's left (map -x, a
little +y: the relief's own); a bank on the water's lit side lays a band of shadow on the water (up to about 3 map pixels,
by how squarely it faces the light), a bank across the water turns its cut face to the light as a lit lip of bare earth, a
dark wet line along every waterline. Lakes (the band measured in map pixels, so a big lake's is no wider than a small one's)
and rivers (by the side of the stream against the light). The sea coast kept its foam and wet strand (a beach casts no
bank shadow).

## Numbers

Over 99 chunks (every other chunk of the map), Thawmoot (`node tools/police.mjs --only=world` reports them):

| | count |
|---|---|
| hedge pieces | ~2,320 |
| wall pieces | ~1,410 |
| wattle pieces | ~64 |
| windmills | 15 |
| wells | 7 (of 12 farmsteads in those chunks) |
| ruins | 25 (tower 5, chapel 4, ring 4, wall 5, cairn 7) |
| wild things | 102 (deer 20, hares 50, herons 32) |

Open grass by region (land more than 12 to 24 map pixels from anything standing, outside a painted field), before → after:
frostspine 1.4% → 0.5%, cinder 9.2% → 7.5%, heartland 6.1% → 2.6%, vellmarch 4.3% → 3.8%, gloamfen 1.0% → 1.0%
(the Cinder Reach's ash is bare by design).

Bake and frame times, `PERF=1 node tools/realmshots87.cjs` (the pass off with `LUSH=0`, same tree), run twice each,
alternating, the better of the two runs (the machine is shared with three other helpers; frames especially are noisy):

| | before (pass off) | after |
|---|---|---|
| chunk bake, median of 54 | 20.9 ms | 22.8 ms (+9%) |
| chunk bake, worst | 33.5 ms | 35.1 ms |
| 54 chunks in all | 1,132 ms | 1,180 ms (+4%) |
| items a chunk | 122 | 145 |
| frame by day, median / p90 | 9.6 / 79 ms | 9.4 / 64 ms |
| frame at night | 10.7 / 48 ms | 9.6 / 34 ms |
| panning by day | 5.9 / 42 ms | 6.8 / 41 ms |
| fog | 3.9 / 32 ms | 7.9 / 33 ms |

The frames differ within the runs' own spread (the same "before" ran 9.6 and 19 ms by day). The placing alone in Node
(`node tools/lush191bench.mjs`, each chunk on and off in turn, least of rounds): 23 ms against 24 to 29 ms, within noise;
the police check holds it to 1.35x + 4 ms.

## Checks run

- `node tools/police/lush191realm.mjs` through the police (world layer, "the realm map's open country filled (iq-m5-195)"):
  0 errors, 0 warnings (Thawmoot and Deepwinter at full length; quick in the engine pass).
- `node tools/police.mjs --only=static,data,world`: **0 errors**, 1 warning (the rules ledger's standing note that the M6
  giant bosses are not built yet, not from this change), 162 notes.
- `node tools/determinism.mjs`: every line "same" (ladder 7, grand four and six, night camp four and six among them; the
  sim is not touched).
- `node tools/enginepass.mjs --since origin/main --engines=world,lighting,weather` (quick, 1,947 s):

| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |
|---|---|---|---|---|---|---|
| world | 49 | 98 of 104 | 1 | 2 | FAIL | the old seat in ruins (rank F): up to 100% of everyone on the move at once (63% at the busiest twentieth of th |
| lighting | 18 | 51 of 53 | 1 | 1 | FAIL | the old seat in ruins (rank F): up to 100% of everyone on the move at once (63% at the busiest twentieth of th |
| weather | 5 | 24 of 26 | 0 | 1 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |

  The one error is the live check "life in the Quarter: a played day" (`src/view/hallmap.js`, the Guild Quarter, not
  touched here; it reads the Quarter by the wall clock on a machine shared with three other helpers). Run again on its own
  (`node tools/police.mjs "--checks=life in the Quarter: a played day"`): **0 errors** (at most 75% on the move at
  rank F). Every check this change touches passed in the pass: the realm map's crowd budget, realm map scale, realm map
  seasons, night and scatter, realm map crossings and placement, the open country filled (0 errors each). Rules held by
  eye for these engines: `lush` (tools/worldshots.cjs; this part's own shots are tools/lushshots191.cjs), `depth`.
- An earlier engine pass (stopped at its 30-minute limit) caught this check's own timing failing under load (81 ms with
  the pass against 52 without, from whole rounds); the timing is now taken chunk by chunk, on and off in turn, the least
  of four kept.

## Tools

- `node tools/lushshots191.cjs <dir> <port> [names] [month]` (`BEFORE=1` the pass off): the map alone (no HUD), each region
  by day, one at night, zoomed out, 400 x 400 at deviceScaleFactor 1.
- `node tools/lushsheet191.cjs <out.png> <port>`: the art's contact sheet at 1x and 4x with its shadows (every bound in both
  runs and every month and look, runs laid end to end, the mills, the ruins, the wild things).
- `node tools/lush191bench.mjs [month]`: the placing's cost in Node, the pass on and off in turn.
- `PERF=1 [LUSH=0] node tools/realmshots87.cjs <dir> <port>`: bake and frame times (LUSH=0 the pass off).
- `tools/police/lush191realm.mjs` (world layer, "the realm map's open country filled (iq-m5-195)"), baking the map in Node
  on a stand-in canvas (`tools/police/lush191stub.mjs`): everything clear of roads, water, places, sites and crossings and on
  its own ground; one mill a chunk; each kind laid; open grass per region under 10% and no higher than without the pass; a
  chunk baked twice lays the same; the placing within 1.35x + 4 ms of the map without the pass; the scale rules; the crowd
  budget's line; the wild things by day only and never walked; the sim never imports the map. Its ledger entry: the `lush`
  rule in `tools/police/rules.mjs`.
- `World` is now exported from `realmmap.js` (for the check), and a chunk carries `lush`, `game`, `mills` and, only while
  `globalThis.__IQ_LUSHPROBE` is set, `probe`.

Shots: `docs/shots/lush191/realm-*.png` (before on the left, after on the right; `realm-seasons.png` Blossomtide and
Deepwinter after; `realm-art-sheet.png` the contact sheet).

## Open questions

- Travellers and other heroes on the roads: not changed in this part (they are already the realm art's people, riders,
  coaches and carts with guild tags; no close review of them was done here); the budget untouched. Say if any group still
  reads basic and it can be the next step.
- The Gloamfen's open fen and the Cinder Reach's ash stay the barest ground on the map (by design: open fen and ash
  fields). More for them (peat cuttings and stacks, eel traps and staithes in the fen; slag tips and charred stumps in the
  ash) is a proposal for sign-off.
- The coast: kept its foam and strand; a wet line along the sand's waterline is a small next step if wanted.
- Hedges are a strong pattern over the Heartland's wheatland (bocage); the odds are in `LUSH_TUNE` (and the gate and gap
  odds) if the user wants it lighter.
