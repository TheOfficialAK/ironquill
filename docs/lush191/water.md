# Depth at every water's edge in towns (iq-m5-195, the lushness pass)

Part of the lushness and realism pass (agreed 2 Nov), under the standing rules World design (27 Oct), Depth everywhere
(30 Oct), Crossings and water (7 Nov) and Polish and facing. View only: the sim never reads any of it
(`node tools/determinism.mjs`: every line "same").

## What was built

### The faces of what is built at the water (`src/view/ground.js`)
A town's map now carries `d.waterside` (set by `view/citymap.js` when it has water). Where its water meets something
built, the face that looks towards the eye hangs down into the water below the edge, baked into the ground chunks with
everything else (no cost a frame). `townFace`, `faceAt`, `edgeKind`, `WSIDE`:

1. **Timber wharves, jetties, piers and decks on piles** (planks): the lit lip, the edge board, fenders standing down the
   face, the dark under the deck with the piles going down into the water, cross-bracing between them (some X-braced),
   a ladder now and then, green weed at the waterline on the piles.
2. **Stone quays, embankments and the mole** (cobbles, flags, stone): the coping (lit top, its nose, the nose's
   shadow), coursed blocks in a running bond with darker joints and lit upper arrises, iron rings on their staples with
   a rust run, a flight of steps built out from the face going down along it into the water every so often (each tread
   lit, the flight's side below it; the bottom step wet and green, the lower treads seen under the water), the wet band
   with weed in it, weed reaching up the joints, the waterline.
3. **A wall's foot in the water** (a town wall's water gate, a building against the river, Cinderhold's cliff): coursed
   stone, damp and weed at the foot.
4. **A house on stilts** (Reedmarsh): the dark under its floor and the stilts down into the water.

The face hangs plumb: its texture is read straight up the screen to the edge (`al - d/16`), so joints, posts, fenders
and ladders stand upright rather than following the iso diagonal. Below each face the water holds the face's
reflection (mirrored, darkened, broken by ripples and every third row), the face's shadow, and a pale lap line at its
foot. Where a built edge looks away from the eye (the water beyond it, up the screen), the edge's arris catches the
light and the water laps pale along it. Bridges keep their own art (`d.waterside.span`: decks and parapets).

### Soft banks in towns
The scene banks of iq-m5-146 (`bankAt`: the cut face of earth with stones and roots, the wet line, the bank's shadow on
the water, the lit lip, gravel) now run in towns too, from a distance field made from soft ground (grass, earth) only
and kept off what is built (`info`: the waterside field; `softN`, the bank's own earth at its lip). A town's cobbled
quay never takes the soft ragged edge with its water (`softMat`). Greywater's and Coldwater's river banks, Highmoor's
park lake, Gullhaven's shingle and Reedmarsh's fen banks all take it.

### What moves (`src/view/waterlap.js`, new; in `sw.js` SHELL)
`lapLayer(d)`, on the town's ground layer under everyone (`CityMap.lapGround`, joined to a happening's own ground
draws): short pale laps running along the foot of every face and every edge turned away, breathing in and out a pixel,
each edge cell its own phase; only the edges on screen. And each boat's mooring line from its bow down towards the water
and up to the post, ring or cleat it is made fast to, with its faint shadow on the water (a small iron cleat drawn on a
deck's or quay's edge). `waterEdges(d)` lists the edges once per map. Off with `LAP.on`.

### Layouts (`src/view/citymap.js`; `src/world/towns.js` rewritten by `node tools/townsummary.mjs`)
- **Saltmere's quays**: a stone quay (cobbled, the port's own lane) with a straight front at the shore, its face built in
  coursed stone down into the water; the piers stay timber on their piles. (It was a timber wharf whose front stepped
  in and out with the sea's wobble.) One more crane now fits on the quay (towns.js cranes 10 to 11). Creels by each
  pier's root; the mole's bollards moved onto its edge over the water.
- **Boats moored**: `moorBoat` and `moorTo` put a rowing boat in 3D (`skiff`, wholly on the water) and its line to the
  nearest edge: alongside Saltmere's piers and the mole, on Greywater's river (to a new mooring post on the bank), on
  Highmoor's Sallow against its embankments (to a ring in the face), on Coldwater's young river (to a post), on
  Highmoor's park lake, at Reedmarsh's landing (to a cleat). The old flat `f_boat` only where the 3D boat has no room.
  All through the World Builder's placer, by hashes, clear of bridges; a post never on a street.
- **A boat never half on a deck**: `allWet` before a boat is put afloat (Gullhaven's first moored skiff lay half on the
  jetty, a fen punt half under a yard's deck); a boat that a later deck was laid half over is taken back out (`PL.undo`).

### A new model (`src/view/propart.js`)
`mooring`: a stout oak post with a rounded weathered head, an iron band, the rope taken twice round with its end hanging
and a coil at its foot; look 1 a mooring stone with its iron ring. Catalogued (`src/world/catalogue.js`, street,
facing free), its scale (`src/world/rules.js` 0.35 to 0.75 people), its use (`src/world/uses.js`: leant on, a rope made
fast, by dockers, sailors, fishers, boatmen).

## Frame times and a town's first open

`node tools/townperf.cjs 19303 saltmere,town,highmoor`, with and without the faces and lap (`WATER=0`, added to
`townperf.cjs` and `townopen135.cjs` for this), interleaved twice (the machine is shared by four helpers, so runs swing
by 10 to 30%). p50 / p95 frame in ms, town draw ms:

| view | without (2 runs) | with (2 runs) |
|---|---|---|
| Saltmere still | 39.7/97.6, 33.0/51.5 (draw 15.8, 13.8) | 37.1/76.3, 32.9/49.4 (draw 16.1, 15.4) |
| Saltmere pan right | 44.7/67.1, 36.4/72.1 (draw 17.4, 15.5) | 40.0/88.4, 34.1/69.9 (draw 17.8, 15.6) |
| Saltmere pan at 1.6x | 17.9/26.2, 17.3/34.5 (draw 4.1, 4.2) | 18.5/29.5, 20.4/31.9 (draw 4.7, 5.0) |
| Greywater still | 29.2/44.8, 28.5/43.4 (draw 6.4, 6.4) | 30.7/41.1, 27.2/36.7 (draw 6.9, 5.9) |
| Highmoor still | 30.6/43.8, 35.4/112.3 (draw 14.0, 15.2) | 30.2/72.9, 35.1/87.9 (draw 13.4, 16.0) |

Within the noise, but for the lap at 1.6x over Saltmere's long quays: about 0.6 ms more draw a frame. With `SLOW=4`
(Saltmere): still 301/445 without, 339/513 with; panned at 1.6x 153/225 without, 138/167 with (noise dominates).

A town's first open, cold (`node tools/townopen135.cjs 19303 saltmere,town cold`, interleaved twice): Saltmere 7275 and
6784 ms without, 7479 and 7482 with (about +450 ms, +6%: the painted faces and the towns' bank field); Greywater 5977
and 5397 without, 5913 and 4638 with (noise). The baseline before any change, on a quieter machine: Saltmere 4931,
Greywater 3462.

## Checks

- **New: `tools/police/water191.mjs`**, registered in `tools/police.mjs` (data: "the water's edge in towns: the lap and
  its settings"; world: "the water's edge in towns") and named in the rules ledger (`tools/police/rules.mjs`, the
  Crossings and water entry `cross146`). For every town with water (Saltmere, Greywater, Highmoor, Cinderhold,
  Coldwater, Gullhaven, Reedmarsh): every side where its water meets the town is a face, an edge turned away, a bank, a
  junction or a bridge, never bare (`ground.js waterSides`); a sample of faces really painted (the pixels below the edge
  are stone or timber); mooring posts and bollards on the edge, never in the water, a post never on a street or a
  door's step; every boat afloat wholly on water (a rowing boat may be drawn up ashore); every mooring line from the
  edge or a post to a boat on the water, short. It found 44 problems on the way (the lines' cleats on the wrong side of
  the edge, Gullhaven's skiff and a fen punt half on a deck); all fixed. Now: all clear.
- `node tools/police.mjs --only=static,data,world`: 0 errors, 0 warnings once the mooring post's height and use were
  given (the old checks `crossings146`, `townD143`, `towns86`, `world`, `furn155`, scale, catalogue all pass).
- `node tools/determinism.mjs`: every line "same".
- `node tools/townsummary.mjs` run; the world layer's "towns.js stale" check passes.
- The engine pass, `node tools/enginepass.mjs --since origin/main --engines=world,lighting,weather`:

| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |
|---|---|---|---|---|---|---|
| world | 49 | 99 of 105 | 0 | 2 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |
| lighting | 18 | 53 of 55 | 0 | 1 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |
| weather | 5 | 24 of 26 | 0 | 1 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |

Warnings (none from this change): no night camp made inside Hollowmere Deep in the sampled run; no rival drawn to the
Company's dungeon in one guild's 45 days; the giant bosses not built yet (M6). An earlier run of the pass caught two
errors, both fixed or explained: the new check painted pixels while another check had left a `document` about
(`ImageData is not defined`; now it paints without one, restored in a `finally`), and "nobody worked at the oven and
bread rack in a played day" (furniture in use, live), which passed when run on its own and in the second full pass: a
flaky result under the machine's load, not this change.

## Shots (`docs/shots/lush191/`, `node tools/watershots191.cjs <dir> [prefix] [port] [views]`)
Before and after from the same camera where both exist (device scale 1, 320 px crops): Saltmere's wharf by day, its
mole; Greywater's bridge and bank; Highmoor's embankment; Gullhaven's cove; Reedmarsh's landing. After only: Saltmere's
wharf at dusk and close, its boats moored; Greywater's boats moored to their posts; Highmoor's park lake; Cinderhold's
river walks.

## Open questions
1. Saltmere's quay is now stone (cobbled) with timber piers, where it was all timber. It reads as a great port's
   harbour, but it is a change of look the user did not name: keep, or keep the timber wharf (its face and piles are
   drawn the same way)?
2. The lap is a pale line moving along the foot of each face; soft banks have only their baked lap. A moving lap on soft
   banks too would follow the bank's noisy edge (cost and care); wanted?
3. Boats are still: they do not bob at their moorings (only the water's shimmer moves, as the brief asked). A gentle
   bob would need the 3D boats drawn per frame.
4. Where a quay meets the natural shore (a few cells in each town), the soft side keeps its soft edge without the cut
   bank's relief (the check allows up to a fifth of a town's soft banks so).
