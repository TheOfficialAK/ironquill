# M6.7, the north's land and places (iq-m5-352): progress

Branch `work-m67-north` (from main at iq-m5-341). The design: `docs/designs/north-design.html`, signed off 13 Nov
(N1 to N10 all A). This build is the land and places only; the dungeons (M6.10, M6.11), the epics grown (M6.12, M6.13)
and the new monster families come later. Not merged, not deployed, APP_VERSION not bumped.

## Done
- **The land** (`src/sim/world.js`, the M6.7 block at its end): the map grown north (`CONTINENT.top` -1200 to -1750);
  three new regions (the Shatter in the band's middle, the Hoarfast along the new top, the Skerry Coast in the
  north-east), the three older ones kept where they were; the coast carried north with its fjords and skerries; the
  Slowwater; crater lakes, a tarn and the Hoarfast's meltwater lake; the north's marks.
- **The realm map** (`src/view/realmmap.js`, `src/view/northart.js`): new ground kinds `glass` (red grit, glassed pans,
  cracks) and `tundra` (heath, lichen, meltwater pools), the ice sheet (`rime`), fjords and skerries; the dressing:
  upthrust red plates, star-glass shards, craters, tussocks, the ice sheet's front, floes in winter and spring, seals,
  summer shielings on the Fells, Steinholt's rune stones, cairns with ribbons along the trails; snow by the north's
  regions and months; the Blight's edge moves with Greyhedge's firebreak.
- **The ways** (`src/sim/world.js` `NORTH7_ROADS`, `NORTH7_TRAILS`, `ICE_ROADS`; `src/sim/northways.js`; read by
  `src/sim/travel.js`): the North Road over the Kingsneck, the Whitecrown Saddle, the Starfall Road up the Cinder Notch,
  the Weald Road (its coach), the Hoarfast Way, the Skerry Road, eleven trails and the moving towns' tracks; the north
  sea lane from Saltmere, the Slowwater's boats; all walked only from rank C; the passes shut Frostmoot to Candlemark
  with the feed's warning a week ahead; sleds on the Rimefields and the Hoarfast all year and on every northern way in
  winter; the ice road in Deepwinter (from Frostmoot once marked); the Slowwater frozen in winter; the gorge bridges at
  the thaw; furs, a dog team, the horn calls and the Weald Road cleared change the going a little. A journey between
  two older places never goes by the north's new ways (proved for every pair with the north open and closed).
- **The twenty-six places** (`NORTH_PLACES`, listed from rank C by `sim/changes.js syncDyn`), in eight new building styles
  (`src/world/rules.js PLACE_STYLE`; twelve new walls and roofs in `src/view/buildart.js`); each with its own building
  and thing to do (`src/sim/northplaces.js`, merged into the life engine, the towns, the buildings' looks, the
  catalogue, perform, the keepers, the set pieces, the tips and a handbook page `north`); the moving towns
  Hearthwain (four grounds a year) and Driftholm (down the Slowwater Thawmoot to Leaffall), never moving while the
  guild is in them or bound there.
- **Talk** (`src/sim/northtalk.js`, FEATURES `iq-m5-352`): four situations (each place, the ways in their season, the
  north opening, the moving towns); lines private.
- **Daylight by latitude** (`sim/northways.js lightHour`): the look only (towns, camps, the realm map by where it
  looks); the Long Night in the Hoarfast's Deepwinter.
- **Checks**: `tools/police/north352.mjs` (data, sim, a canary) registered; `tools/northshots352.cjs` (shots in
  `docs/shots/north352/`); `tools/northlife352.mjs` (the places' own things' share of a stay).

## The second pass (29 Nov, the coordinator: "not yet at the standard the user signed off")
- **The north's own props** (`src/view/northprops.js`, registered into `view/propart.js`): thirty 3D models in their
  facings and to scale (whale jawbone arch, whale ribs, try-works, flensing deck, stockfish rack, upturned boat, rune
  stone, valley horn, sledge, fur bales, herders' tent, snow wall, ice carvings, log hives, raft logs, glass oven,
  star-glass, the star-stone, claim stakes, sluice box, whale-oil lamp, fire basket, eagle perch, hay fence, turf
  stack, long fire, ice-road pole, moot post, armillary, hide stall, stave post); catalogue, scale, uses;
  `tools/northprops352.mjs` (footprints and heights), `tools/northpropsheet352.cjs` (a contact sheet).
- **Each town laid out its own way** (`src/view/northtown.js`, hooks in `view/citymap.js`): its square's or green's
  centrepiece and what stands round it, its ground (boards, packed earth, flags, turf), hide stalls and sledges, the
  north's lamps or none, log seats, hay meadows with drying fences (none on the ice or the grit), the country's own
  growth (new `coast`, `tundra`, `shatter` in `src/world/rules.js NATURE`), each place's own things set about its
  square, lanes, yards, gates and shore; the south's square furniture swapped out at the end of the build; no round
  market; the ground recoloured by country (`view/ground.js northTone`); inner walls of their own
  (`view/wallart.js NORTH_WALL`) and board floors.
- **Buildings** (`view/buildart.js NORTH_FORM`, new places only): low longhouses under long steep roofs, few small
  windows, carved gable horns on stave and hold halls, stone smoke-stacks without pots, no pale ashlar; sod roofs drawn
  as turf; Hearthwain's sledge-houses and great tents of felt.
- **People** (`tools/art/north352.py`, appended to the atlas by `tools/art/append352.py` with nothing moved): 17
  northern townsfolk front and back (wool, fur collars and caps, hoods, oilskins, a herder, a trapper, the hold's
  guard); every walker in a northern place drawn in them (`view/folklook.js northLook`).
- **The realm map's north raised** (`view/realmmap.js`, `view/northart.js`): the Shatter's mesas, plates, craters
  with star-glass clusters, spires, scree and rust-brush in clusters by noise; nunataks and pressure ridges on the ice
  sheet; sea stacks on the Skerry Coast; sled runs' twin tracks; the ice road's spruce poles in winter; rope bridges
  sagging over the high north's gorges (`world/crossings.js`, `realmart.js span`); places as low longhouses behind
  palisades (no stone curtain walls), herders' tents round Hearthwain and the trappers' post, each place's mark.
- **Set pieces** (`src/view/townstage4.js`, `sim/happen.js`, `sim/life.js SIG_PIECE`): all 26 signatures staged in
  their towns (crowds round their props, work with tools swinging, quiet ones with a lamp); `tools/northpieces352.cjs`.
- **Checks**: `tools/police/north352.mjs data` now also holds every place laid out its own way (its centrepiece and
  own things present, none of the south's square furniture), the props fit, the people drawn, every signature staged.

## Snow lying on the buildings (the coordinator's addition, 29 Nov; the user: "for snow on buildings it has to look real not just the roof shaded or washed white")
- Every building in every town, village and the Guild Quarter (`src/view/buildart.js snowLying`, after the building is
  painted, so the scene's light, lamps and windows fall on it): a cap with a crisp lit ridge and a rounded lip over the
  eaves by a pixel or two (a cornice where the wind piled it), its underside's shade on the wall below; icicles of
  varied length, longer and more under a lived-in roof; each plane in its own light (the lit slope near white, the far
  one blue-grey) with broad soft swells of drift dithered across it; drifts banked on the windward side of chimneys and
  walls rising through the roof, melted on a warm chimney's lee; snow on the sills, lintels and ledges; a faint sparkle
  by day; the old dark blotches gone.
- How deep by the calendar's month and country, the same the ground's snow uses (`view/snowlie.js snowBase`;
  `seasonTag` in buildart: `winter1` a dusting at a long winter's first month, to `winter4` deep; `t` at the thaw, the
  roof's own covering showing in broad wet patches with slushy rims). Read by `view/citymap.js lookOf` and
  `view/hallmap.js`. The props already carry their own snow caps (`propart.js`); the ground banks against the walls.
- The realm map: a house's roof carries snow wherever its town's scene does (`realmmap.js roofSnow` reads `snowBase`;
  before, nothing south of the old snow line, so Greywater and the Quarter were bare on the map in Deepwinter), with
  the lip, its shade, icicles, a crisp ridge and dithered swells (`realmart.js roofSnow`).
- Check `tools/police/roofsnow352.mjs` (world layer, and its canary: the old flat wash caught): twelve town styles
  painted in Deepwinter, at the thaw and at a dusting: snow on the roof, at least five tones, a lip or icicles past the
  eaves, broad bare patches at the thaw, the covering seen through a dusting.
- Shots before and after: `docs/shots/north352/roofsnow/` (`before_*`, `after_*`: Kettlewick and Greywater by day and
  night, Highmoor, the Quarter by day and night zoomed out, Greywater at the thaw, Kettlewick's first dusting, the
  realm map on Greywater and Kettlewick); `node tools/roofsnow352.cjs <dir> <port>`.

## Checks run
- `tools/police/north352.mjs` data, sim and its canary: clean (368 older journeys compared with the north open and shut,
  none moved; all twenty-six places' own things taken up; the canary caught).
- `tools/northhours.mjs`: 12,210 older journeys unchanged at rank F and at rank A.
- `node tools/checks.mjs --tier=preflight`: clean of this build's errors after the fixes (sprite names, the handbook's
  groups, set-piece staging, the Ambermouth river mouth); the warnings left fail the same on main.
- `node tools/paceguard.mjs`: seed 4100 rank D 130, level 20 140, renown on day 300 9,171, rank C 499; seed 6100 139,
  148, 9,993, 430; the same as main at iq-m5-341: no drift.
- Shots (iPhone 16 Pro): `docs/shots/north352/` (summer) and `docs/shots/north352/winter/`.

## Checks run, the second pass (29 Nov)
- The smoke tier's faults of this build fixed (the north's props used or exempt, the children's height, Ambermouth's
  streets off the Slowwater, the offline shell, the honey hunters' ladder); `tools/police/north352.mjs` data, sim and
  canary clean (368 older journeys, 0 moved; 26 of 26 own things taken up); `tools/police/roofsnow352.mjs` clean, its
  canary caught; `node tools/checks.mjs --tier=preflight`: 270 checks, 0 errors, 27 warnings.
- Shots reshot and looked at, summer (Haysel) and winter (Deepwinter): `docs/shots/north352/` and
  `docs/shots/north352/winter/` (`map_*` every region, `town_*` all 26 places, `town_*_own` each one's own things).

## The third pass, the towns (29 Nov, the coordinator: no warehouses, buildings at a person's scale, worn ground)
- Hearthwain a herders' camp of round felt yurts and hide lavvus (`view/northprops.js tentHouse`, painted by the props'
  ray-caster through `view/buildart.js paintRound`, on a round footing with the ground running in to the felt; a chief's
  yurt with a second felt layer and banner; smoke holes, crown rings, painted doors, girth and guy ropes), fires, drying
  racks, sledges and tethered reindeer (`reindeer`) between them; nothing square.
- Every northern town's buildings at a person's scale: halls and inns about nine by seven, shops two thirds of the
  south's, cottages four or five on a side set apart (`citymap.js northFit`, `PLOT.north`); each cottage its own walls,
  roof covering, height and gable turned by its seed (`buildart.js NORTH_HOME`), a third low cots, some narrow
  two-storey lofts; no brick in the north but the red grit's own stone.
- Whalesend: whale-bone fences and benches (`bonefence`, `bonebench`), more stockfish racks, boathouses, casks on the
  shore; Skerryholm and Selsound boathouses. Ambermouth in tarred timber and logs on fell-stone (`rules.js` amber).
- The north's earth worn: damp hollows, tussocks of the country's grass, stones lying lit on their upper left, gravel
  (`ground.js northWear`).
- The own-things shots framed inside the map. Checks: north352 clean, preflight 0 errors.

## Whalesend's shore (29 Nov, the coordinator's last ask)
- The Skerry Coast's shore laid as beach within three paces of the sea: dark wet sand with a sheen at the water, a wrack
  line of weed and the odd shell, then a shingle bank of rounded stones lit on their upper left (`citymap.js` `d.coast`,
  `ground.js northShore`).
- Gulls: on roofs (the roof birds of a coast town drawn as gulls, `world.js bird`), on racks, ribs, boats and the
  whale-arch, and wheeling over the flensing deck by day in the whaling season (`citymap.js gull`).
- The slipway beside the flensing deck: in the whaling season (Highsun to Leaffall) a whale drawn up, half flensed, its
  ribs showing, the blubber laid in strips on the shingle and the hauling rope to its tail (`whalecarcass`); out of
  season the slipway bare. The try-works smoke from their own chimneys.
- Shots: `docs/shots/north352/shore/` (Haysel, Haysel zoomed, Frostmoot); `node tools/whaleshore352.cjs <out> [month]`.

## Next (later builds)
- great beasts roaming the three new regions (with M6.14; the regions marked `beastsLater`);
- Larkspire's growth by tier.

## Open questions
- none.
