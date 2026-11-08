# Epic quests, E3: the new country (branch `work-epicE3`)

Built for the epic quests' step E3 (design `docs/designs/epic-quests.md`, "The new country" and "How the World Builder
lays them out"; choice 2A in `docs/open-items.md` 3a: the continent grows a northern band and nothing existing moves).
No version bump; the coordinator merges and releases.

## What was built

### The northern band (`src/sim/world.js`)
- `CONTINENT.top = -1200`: the map now runs from y -1200 to 3400 (about a third more land); nothing south of y 0 moved.
  `sim/realm.js MAP_TOP` reads it; the realm map's clamp and chunk range follow.
- Three regions in `REGIONS`, each marked `north: true`: `fells` (The High Fells, ground `fells`), `rimefields` (The
  Rimefields, ground `snow`), `deepweald` (The Deepweald, ground `weald`).
- **Every older lookup reads only the older five south of the band's edge** (`NORTH_EDGE` 0): `regionsAt(x, y)` gives the
  band's regions north of it and the five older ones south of it; `nearRegion(x, y)`. Every nearest-region loop in the
  sim was switched to it (`travel.js goingOf`, `roadline.js groundAt`, `changes.js regionAt`, `services.js regionAt`,
  `events.js regionNear`, `life.js regionOfSite`, `pastimes.js inFen`, `curios.js siteRegion`, `world/crossings.js
  regionOf`; the realm map's `makeBiome` and `regionAt`). Without it the Hrimgard roads' going changed (720 journeys
  moved before the fix).
- The coast runs on north (`COAST` gains three points north of y 0; its line south of 0 is the same).
- The Rimefields' frozen mere is a lake (`LAKES` last entry, at [690, -830]); the map paints it as ice.
- Landmarks the map draws and treks may aim at: `NORTH_MARKS` (whitecrown, hermitage, mere, bellridge, ashblight).

### Ways: roads and trails
- `NORTH_ROADS`: Ashby to Fernhythe (`v_ashby > r_fern1 > r_fern2 > v_fernhythe`), a road with a coach run on it (pushed
  onto `COACH_LINES`). It crosses the k2-k3 road once on the map without a junction (no node), so no older journey can
  turn onto it.
- `TRAILS` (a new kind of way): `cragtrail` Hrimgard > t_crag1 > Cragfoot; `doorstair` Hrimgard > the West Door;
  `gatestair` Cinderhold > the East Gate; `greenway` Fernhythe > t_green1 > Larkspire. Drawn along the roads' own lines
  (`roadline.js roadLine`, the fells' ground winding in switchbacks) and thinner than roads; walked on foot or with
  mules only: `travel.js` adds them as foot edges with a negative going, which `edgeHours` reads as "no mount's pace"
  (`TRAIL_GOING`, `trailGoing`: farm 1.15, wood 1.3, hills 1.4, marsh 1.5, ash 1.3, peaks 1.6, fells 1.55, snow 1.9,
  weald 1.45, a carved stair 1.8; read at eight points along the chord). No coach line, river or sea lane uses a trail.
- None of these ways is in `realm.js ROADS` (which `changes.js pickRoad` and other realm draws read), so no older draw
  moves. `realm.js NORTH_WAYS`, `TRAIL_WAYS`; `route()`'s graph takes them; `MAP_ROADS` takes the Fernhythe road.
- Every new way is a spur that leaves the older graph at one node: no older journey can be shortened through it.

Hours (no stables, a clear day, `node tools/northtrips.mjs`): Hrimgard to Cragfoot 14.8 h on foot (14.8 with the best
mounts: they do not help on a trail); Hrimgard to the West Door 5.8 h; Cinderhold to the East Gate 6.9 h; Ashby to
Fernhythe 23.6 h walked, by coach 14 h; Fernhythe to Larkspire 14.7 h.

### Karrowdeep's gates and the exports asked for
- `export const KARROW = {west: [1010, 965], east: [2180, 500]}` (nodes `k_west`, `k_east`). The East Gate stands
  north-west of Cinderhold, above its cliff and west of the young Sallow (a gate east of it put its stair across the
  river's head). The realm map draws both gates (the site art's gate, cut into the mountainside) and, when
  `((g.realm.epics || {}).walked || {}).karrow`, a dashed line under the mountains between them (`karrowWalked(g)`).
- `export const TRAILHEADS = {karrow: 'hrimgard', bell: 'cragfoot', greenway: 'fernhythe', caravan: 'hrimgard'}`.
- Also exported: `NORTH_NODES`, `NORTH_ROADS`, `TRAILS`, `NORTH_MARKS`, `LARKSPIRE`, `HIDDEN_PLACES`,
  `larkspireReached(g)`, `karrowWalked(g)`, `regionsAt`, `nearRegion`, `NORTH_EDGE`.

### The places
- **Cragfoot** (`cragfoot`, node `v_cragfoot` [830, 400], kind `village`, `hamlet: true`, region `fells`): inn, trading
  post (guides, furs, rope), stables (mules), shrine, notice board; the fells' style (`PLACE_STYLE.fells`: rubble stone,
  turf roofs). It stands at the High Fells' foot in the Frostspine's north (the band starts at y 0); the Bell epic's
  trek goes up from it.
- **Fernhythe** (`fernhythe`, node `v_fernhythe` [3300, 40], village, hamlet, region `deepweald`): inn, trading post,
  shrine, apothecary, notice board; logs and thatch (`PLACE_STYLE.wealdedge`).
- **Larkspire** (`LARKSPIRE`, id `larkspire`, node `c_larkspire` [3460, -660], kind `town`, `style: 'weald'`, `hid:
  'larkspire'`): inn, tavern, market, temple, apothecary, jeweller, tailor, gardens, library, notice board. Laid out by
  the placer as a town (its river on the south edge), in the new `weald` style (`view/buildart.js`: `livewood` walls of
  living trunks with carved bands and a living twig now and then, `carved` pale stone, `leafshingle` roofs), then
  dressed by `view/citymap.js` (the `P.style === 'weald'` block): 12 giant trees, 5 tree-halls, 23 walkway spans, 40
  lantern posts of coloured glass, the falls. No windmill in the north's places.
- **Hidden until reached**: Larkspire is not in `PLACES` for a guild until `((g.realm.epics || {}).reached ||
  {}).larkspire`; `changes.js syncDyn` lists it then (and takes it out for a guild that has not), so the Steward, the
  map's labels, couriers, `knownPlaces`, `stewardNext` and the quests never see it before. `buildCity`, the tips and
  the tools find it through `HIDDEN_PLACES`. The realm map shows only its lanterns among the trees (twinkling, coloured,
  brighter at dusk and night) until it is reached, then the town itself (it lays its places out again then).
- `src/world/towns.js` regenerated (`node tools/townsummary.mjs`, now with the hidden places): the older towns' entries
  unchanged, three added.

### The one nature table (`src/world/rules.js`)
- `NATURE.alpine` (the High Fells), `NATURE.glacier` (the high snow and the Rimefields), `NATURE.weald` (the Deepweald),
  `NATURE.under` (underground: nothing); each with `decals` and a `fog` share for the treks. `REGION_COUNTRY`,
  `placeCountry`, `countryOf` (via `NORTH_COUNTRY`), `townFlora` and `realmWoods` read them.
- New species: `larch`, `krummholz`, `juniper`, `giant` (the giant tree), `wealdoak`, `wealdyew`.
- **`sceneFlora(c, o)`**: as before for a country (`sceneFlora('snow')` is still the Frostspine road scenes' table, so
  their layouts replay); with `o.land` it takes a trek map's land word: `sceneFlora('fells', {land: true})`,
  `sceneFlora('snow', {land: true})` (the glacier table), `sceneFlora('weald', {land: true})`, `sceneFlora('under',
  {land: true})`. Also `sceneFlora('alpine' | 'glacier' | 'weald' | 'under')` directly. Returns `{trees, under}` and, for
  the new countries, `decals` and `fog`. Their trees and undergrowth are 3D model ids the placer puts on their
  footprints (`PL.put` takes models).

### The models (`src/view/propart.js`, `src/world/catalogue.js`, `src/world/rules.js SCALE`)
All built facing +y, turned to every facing by `turnModel`, with catalogue entries (footprint, blocking, light, front
and facing rule, biomes) and a scale rule in people:

| type | foot | height (people) | notes |
|---|---|---|---|
| `stormhut` | 2x2 | 2.24 | mortared stone, stone-slab roof weighted with rocks, iron-bound door, chimney, woodpile; look 1 snow on the roof |
| `shieling` | 2x2 | 1.60 | drystone, turf roof, a sheep pen against it |
| `ropebridge` | 3x1 | 0.96 | sagging plank deck on rope stringers, hand ropes, posts and stays; look 1 a slat missing; walked over |
| `chainpath` | 1x1 | 1.44 | a ledge on the rock with iron pins and a chain at the hip; back to the wall |
| `bellframe` | 1x1 | 1.76 (look 0) | from look 8: the Brothers' great frame on Whitecrown's ridge (A-frames pinned to the rock, the great bell, its wheel; look 9 snow on the beam). Looks under 8 are the bellfoundry's frame as before |
| `minepillar` | 2x2 | 5.76 | dressed granite on a stepped plinth, carved bands, flared capital; look 1 cracked, a block fallen |
| `lampniche` | 1x1 | 1.32 | carved niche with a skyiron lamp, lit (look 0) or cold (look 1); gives light |
| `oreboat` | 3x1 | 0.57 | iron-bound barge heaped with ore; afloat |
| `bellows` | 3x2 | 2.60 | undershot water wheel in its race driving two leather bellows in a timber frame |
| `treehall` | 3x3 | 4.16 | a hall of living timber raised on root-footed posts, carved rail, stair at the front, leaf-shingle roof, coloured-glass lanterns (look % 3: amber, rose, teal) |
| `walkway` | 1x1 | 2.48 | a span at a man and a half's height, hand ropes; look 0 has its post, look 1 none (laid between) |
| `lanternpost` | 1x1 | 1.95 | carved post, a crook with a coloured-glass lantern (look % 3); gives light at dusk |
| `cairn` | 1x1 | 0.86 | flat stones in a pile; look 1 a pole with weathered ribbons, look 2 snow on top |
| `gianttree` | 4x4 | 30.5 | thirty people tall: fluted bole, buttress roots, moss streak, bracket fungus, tiered crown on great limbs; look 1 a hollow at the foot, looks 2, 3 leaner |
| nature | | | `larch` 2.7, `krummholz` 2x1, `juniper`, `meadow`, `scree`, `drift`, `windcrust`, `serac` 2x2, `crevasse` 2x1, `cornice` 2x1, `icefall` 2x2, `fern`, `foxglove`, `buttress` 2x2, `nurselog` 3x1, `waterfall` 3x2 |

New materials in `propart.js` (`ice`, `dice`, `livewood`, `carved`, `leafshingle`, `wealdleaf`, `larchleaf`, `granite`,
`skyiron`, `lichen`, `fungus`, `foxbell`, `crag`, `wool`, and the glowing `glassamber`, `glassrose`, `glassteal`).

### The realm map (`src/view/realmmap.js`)
- The band painted from `makeBiome`'s north branch (north of a ragged edge, so the old map's top blends in): the High
  Fells by an elevation field (`northElev`, rising to the region's heart and to Whitecrown): `peaks` where highest (the
  mountains stand on them by the existing range rule, the biggest of the map), `pines` (larch and dwarf pine) on the
  flanks, `hills` (alpine meadow and scree, flowers in summer); the Rimefields a new ground `rime` (wind-scoured snow,
  rimed pine woods, the frozen mere); the Deepweald `wood` massed (thicker canopy, fewer clearings, giant crowns), a
  few glades, and the Ashblight as grey dead ground at its south-west edge (no vents).
- Snow by height and month in the band (`snowCover`, the paint's snow line, `snowyAt` for the trees): the fells' rock
  and meadows bare in summer and white in winter, the Deepweald only in the depth of winter, the Rimefields always.
- Whitecrown drawn as three of the greatest mountains stood together; the gates; the trails a footpath a pixel or two
  wide (trodden snow on snow); Larkspire's lights; the dashed way once walked.
- Region labels show the band's three names.

### Supporting tables
- Legends (one each, as the spec wants for every place): Cragfoot's lamp on the fell, Fernhythe's hart of the Greenway
  (`sim/legends.js`); local names (`sim/epithets.js BY_PLACE`): Fell-Walker, of the Greenwood, Leaf-Friend.
- Weathering for the three new styles (`view/buildart.js WEATHERING` weald, fells, wealdedge); trims (`TRIM_OF`).
- `src/world/uses.js EXEMPT` gives the looked-at and walked-over pieces their reasons (ropebridge, chainpath, walkway,
  minepillar, lampniche, oreboat, bellows, lanternpost, cairn).
- Catalogue biomes take the new countries where the hamlets' gardens grow them (oak, birch, willow, blossom, fir, yew,
  fruit trees, the sprite trees, tall grass, mushrooms); the larch is seasonal (gold in autumn, bare in winter).
- Tips: `place:larkspire` (opened only from its own label, once reached), `trail`; the band's regions take their tips
  from the regions' loop.
- `tools/police/realm67b.mjs` reads the coach runs against the new road too.

## Checks and numbers
- `node tools/northhours.mjs` with `BASE=` a checkout of the build before: **5550 journeys compared, hours unchanged**
  (every pair of the hall, the older places and every lasting site, under four guilds: weather, stables 0 to 3, purses
  Arm, Save and Build, gold for fares; hours, fares and each leg's mode and hours).
- `tools/police/country190.mjs` (world layer, "the new country (iq-m5-190)", and an advise line): a 793-journey
  fingerprint from the build before (`tools/police/northhours.base.json`), every new way a spur, the older regions
  south of the edge on a 50-pixel grid, trails on dry ground, walked and slower than roads, trailheads, the gates never
  joined by a way, Larkspire hidden until reached (and listed once reached), the three places' services and Larkspire's
  dressing and roofs, the models (`tools/northmodels.mjs`: four facings, footprints, heights), the nature tables and
  `sceneFlora`'s land words. The world layer's "places as built" now lays out the hidden places too.
- Tools: `tools/northhours.mjs`, `tools/northtrips.mjs`, `tools/northmodels.mjs`, `tools/northart190.cjs` (+ `.html`:
  the models in four facings beside a person), `tools/northshots190.cjs` (the band on the map, the places walked into;
  `PERF=1` bake and frame times).
- `node tools/police.mjs --only=static,data,world`: 0 errors (the build before: 0), the one warning the build before had,
  nothing new. `node tools/determinism.mjs`: "same" throughout. `node tools/continuity.mjs 20 30`: "no breaks".
  `node tools/savecompat.mjs --quick`: 46 saves "all load and play on".
- The realm map's bake (`PERF=1 node tools/northshots190.cjs`, a fresh world each, phone viewport): a chunk of the band
  bakes in 35 to 150 ms once its sprites exist (the first chunk of a new country up to about 590 ms while its trees and
  mountains are painted the first time), against 145 to 270 ms for the heartland's; frame times panning, median 3 to
  5 ms in the band against 7 ms in the heartland (the 90th centile about 90 ms everywhere while chunks bake).
- Shots in `docs/shots/epic190/country/` (25 PNGs, 1.4 MB, the map and towns at half size): the band, the Fells,
  Whitecrown in winter, the Rimefields, the Crag Trail, both gates, the Deepweald and the Ashblight, Fernhythe,
  Larkspire's lights before and the town after it is reached, the way under the mountains walked; Cragfoot,
  Fernhythe and Larkspire walked into (Larkspire's square, halls, falls and night); every model in four facings.

## For the coordinator to wire
1. When the Company reaches Larkspire, set `g.realm.epics.reached.larkspire = true` and call `syncDyn(g)`
   (`sim/changes.js`) so it joins `PLACES` at once (it is also listed at every load through `fixGuild`).
2. When Karrowdeep has been walked, set `g.realm.epics.walked.karrow = true` (the map draws the dashed way).
3. Trek maps: `sceneFlora(land, {land: true})` with `land` one of `fells`, `snow`, `weald`, `under`; the props by the
   model names above (`stormhut`, `shieling`, `ropebridge`, `chainpath`, `bellframe` look 8 or 9 for the great frame,
   `minepillar`, `lampniche`, `oreboat`, `bellows`, `treehall`, `walkway`, `lanternpost`, `cairn`, `gianttree`).
4. To walk a trail, plan with the node ids: e.g. `planTrip(g, 'c_hrimgard', 'k_west', ...)`, or `pathBetween(a, b, g)`
   between place ids (Cragfoot, Fernhythe, and Larkspire once listed).
5. The Rimefields have no way of their own (the design: by sledge and snowshoe from Hrimgard in winter): the trek's
   map is the coordinator's; `NORTH_MARKS.mere` is the mere's point.

## Decisions taken here (open to the user)
- The band's sim edge is y 0 exactly; the painting's edge is ragged (+-45 map pixels) so the old map's top blends in.
- Cragfoot stands just south of the band in the Frostspine's north (the Fells begin above it); a trailhead further
  north would have made the trail over a day long.
- Fernhythe is on the Deepweald's southern edge, about a day's road from Ashby (the coach halves it).
- Larkspire is kind `town` in the `weald` style (so the life engine, services and stays treat it as a town).
- The East Gate moved west of the Sallow's head (see above).

## Open questions
- Larkspire's square takes the town kind's buttercross (drawn as a gazebo): a Wealdkin centrepiece (a carved well or a
  lantern tree) would suit it better.
- Cragfoot and Fernhythe are ordinary villages to the life engine: they now appear in its random picks (rumours,
  escorts) like any village, which changes later draws for existing saves (no journey's hours change).
- Fernhythe's road crosses the k2-k3 road on the map without a crossroads.
