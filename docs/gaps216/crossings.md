# iq-m5-216 helper: the crossings' proposals of iq-m5-146, built

The user said yes to all four of the World Builder's crossing proposals (the advisor's "the scenes' crossings" in
`tools/police/crossings146.mjs`, iq-m5-146). Built on a branch from origin/main at 5bf706d, for the parent's
`work-gaps216` (no version bump, no `sw.js` change: see "For the parent" below).

## What was built

1. **The ferryman's hut and the bell.**
   - Two new 3D models (`src/view/propart.js`): `ferryhut` (2x2: plank walls on a stone footing, corner posts, a
     reed-thatched roof with its ridge roll, look 1 stone slates for the hard country, a squat stone chimney that smokes,
     a shuttered window, a plank door with strap and latch, a bench by the door, a spare pole and an oar against the wall,
     a coil of rope on its peg) and `ferrybell` (1x1: two posts and a crossbeam under a lean-to hood, a bright bell with its
     clapper and pull rope, a stone footing; looks 2 and 4 the bell swung either way).
   - Placed by the World Builder's placer on the `ferry` map (`src/sim/scene.js buildArea`): a bell at the bank end of
     each landing, north of the road, on dry ground (reason `setpiece` lifts the staging reserve), and the hut on dry
     ground back from the water by a landing, its door turned to the road (`lane`). The near bell is `live`: drawn by
     `view/crossart.js` so it can swing, and left out of the scene's static buildings (`main.js sceneFrame`).
   - The beats (`src/sim/run.js`): the boat now waits at the **far** landing with the ferryman aboard (`d.ferry.call`,
     his spot `far`, `exact` placement for an NPC over water). New beat `bell`: whoever of the Company stands nearest the
     bell steps up and pulls its rope (pose `ring`, mapped to the rig's `pump`), `S.bell` marks when; new beat `fetch`:
     the ferryman poles the boat back across to the near landing (`S.boat.ph` 'come') and steps onto the landing beside
     the gangway, then the old `ferry` beat boards, crosses and lands as before. The sim stays seeded and deterministic
     (positions set like the ferry's, no random stream used; the ringer is the nearest by distance, ties by id).
   - The view (`src/view/crossart.js`): the bell swung one way and the other while rung, its sound shown as arcs of short
     pale strokes with a dark edge spreading from it and fading (`BELL_VIEW`), its shadow on the ground; the boat drawn
     at the far landing until fetched, the wake and the pole reversed while it comes over (`dir`).

2. **The ford's depth post and wayside cross.**
   - Models `depthpost` (1x1, in the water: a squared oak post, tarred where wet, cream bands a foot apart with notches,
     the flood's mark in red, an iron cap, weed at its foot) and `waycross` (1x1: a timber cross on a stepped plinth under
     a broad gabled hood with braces, a boss on the crossing, a posy and a candle stub on the step, a ribbon on the arm).
   - Placed on the `ford` map: the post in a water cell just below or above the ford's stones (`water: true`, reason
     `crossing`), the cross on dry ground on the far bank a cell off the road, facing it (`spots.cross`).
   - The ford scene reads the post before crossing (its lines name it) and its closing walks to the cross, where the
     Company's healer kneels and says a word before going on. The water laps round the post (`crossart.js laps`).

3. **The washed-out bridge mended a week later.**
   - `src/sim/roadcross.js` (new): `g.realm.washouts` (written only when one is met, so old saves read as none):
     `{x, y, day, near}` per bridge found washed out (rounded point on the road; `near` the nearest place's name),
     `WASH = {mend: 7, keep: 42, near: 4, max: 12}`; `washState` mending (days 0 to 6), mended (to day 41), gone.
   - `src/sim/events.js placeCrossings` (after `fitRide`, before the scenes are staged): a 'bridge' event is noted where
     it falls (`e.wash`, recorded when it fires: `fireRoad` → `noteWash`); a 'bridge' event that falls on a recorded
     stretch is dropped (it does not wash out there again); a journey that passes a record **being mended** meets it once
     as the new event `bridgemend` (the long way round again, the carpenters at work; `w.met`), one that passes it
     **mended** and not yet seen meets `newbridge` once (straight over the new span; `w.seen`). Both are never chosen by
     the dice (`need: () => false`), settled from their own stream (`hashSeed('washout', ...)`), never the journey's, so
     nothing else on the road moves.
   - New maps `bridgemend` and `newbridge` (`src/world/streams.js` the same river as `bridge`): being mended, the stubs
     as before plus the new bent raised in the stream (`bridgework`, 1x2: piles and cap in fresh timber, shear legs and a
     block and tackle, a plank across, a stringer laid ready) and the sawn timber on the bank (`timberstack`, 2x1: baulks
     on bearers under planks, a sawhorse with a half-sawn log and the saw in the cut, sawdust), two carpenters at work on
     the banks (`work`, `work2`); mended, both stubs mended (`bridgestub` look 2: a new course of mortar, a new bent,
     stringers whole, boarded to the end, rails on posts, all in fresh pine `newwood`) and the span between on its own
     bent (`bridgedeck`, 1x2), the road over it dry (no ford used), the leftover timber stacked. The people on the span
     stand on its boards (`crossart.js bridgeLift`: rising with the abutment's top, drawn over the span they stand on).
   - Titles MENDING THE BRIDGE and THE BRIDGE MENDED.

4. **The road scene's ferry is the realm map's own.**
   - `roadcross.js ferriesOn(g, path)`: the realm map's ferries (`world/crossings.js mapCrossings`, two today, both on the
     Sallow) that a planned journey goes over (within 4 map px of its line, on the roads' own lines), with where on the
     journey (`timeAt`: length share to time share), the name from the nearest place (`ferryName`: "Fenwick Ferry"), the
     river (`waterAt`), its breadth, and which bank the Company comes to first. A ferry the guild has bridged (sim/roads.js)
     takes nobody over.
   - The ferryman event (`events.js`) now needs a map ferry on the way (`need`), is three times as likely there, and is
     moved to where the ferry is (`placeCrossings`); its scene gets `land.ferry` (name, river, breadth, hut bank) and a
     subtitle "At Fenwick Ferry, over the Sallow, on the road to ..."; the scene's river is as broad as the map's lets it
     be within the scene (`streams.js ferryHw`); the hut stands on the bank the map has it (near or across the water).
     The feed line names the ferry and the river (`{ferryOf}`, `{river}`; plain words for an event planned before).
   - The realm map draws its ferries as the scene's craft (`realmart.js vessel('raft')` now the flat-bottomed scow:
     raised planked sides round an open well, the aprons' lit edges, the rope post with its ring), the ferryman with his
     pole down into the water, his hut by the first slipway on dry ground (`waterAt`), a bell on its post at each
     slipway, and a tap opens the ferry's own card (`groupsheet.js` 'ferry', tip `ferries`).

All new pieces are ray-cast 3D models in four facings (checked: `buildModel` per turn matches the catalogue's
footprint), registered in the catalogue (`src/world/catalogue.js`: groups, footprints, `wet` for the post, `b` walk for
the span, facings `lane` for the hut, bell and cross), measured in people (`src/world/rules.js SCALE`: the hut a man and
a half to its chimney with its door at DOORWAY, the bell's frame a head over a man, the post a man high out of the
water), exempt from "furniture in use" with their reasons (`src/world/uses.js EXEMPT`), and placed through the placer.
Lit, shaded, outlined and shadowed by the prop painter like every other model; the pixel-world-design quality gate was
followed (silhouettes judged in context: the bell's green bronze read as a lump and became bright, the wayside cross's
small hood read as a head and became a broad roof over braces).

## Talk added (counts and kinds only)

- Scene lines (`src/sim/scene.js FERRY_SAY`, `FORD_SAY`, `MEND_SAY`; each say beat picks one from the scene's talk
  stream and puts it in the speaker's voice): the ferry bell heard (5), the ferryman's greeting when he comes over (5),
  asking the fare (4), the fare, fair (4) and greedy (3), the Company sore at the price (3); the ford read off the depth
  post (4, and 3 when it is too high), a word at the wayside cross (4); the carpenters (4), the Company at the mending
  (4) and its leader (3), the new bridge seen (4), remembered (4), praised (3), crossed dry (3). 60 lines.
- Hero chit-chat in town and camp (`src/sim/chitchat.js BRIDGE_SAY`): while the bridge they found out is mended (4),
  for a few days after they crossed it new (4). 8 lines.
- Keepers' rumours (`src/sim/keepertalk.js BRIDGE_RUMOUR`, weighted in `keeperRumour` when a record is near the town):
  a bridge being mended (3), mended (3). 6 lines.
- Feed lines: the ferryman's two outcomes reworded to name the ferry and river; `bridgemend` and `newbridge` (1 each).
- Situation kinds for the talk bank's FEATURES list: `ferry-bell` (calling the ferry), `ferry-fetch` (the ferryman
  comes over), `ferry-fare`, `ford-depth` (reading the post), `ford-cross` (thanks at the wayside cross),
  `bridge-mending` (carpenters at work, the long way round again), `bridge-mended` (the new bridge seen and crossed),
  `bridge-rumour` (a keeper's word of a bridge out or mended).

## Files

New: `src/sim/roadcross.js` (**add to SHELL in `sw.js`**), `docs/gaps216/crossings.md`, `docs/shots/gaps216/*.png`.
Changed: `src/sim/events.js`, `src/sim/scene.js`, `src/sim/run.js`, `src/sim/chitchat.js`, `src/sim/keepertalk.js`,
`src/view/propart.js`, `src/view/crossart.js`, `src/view/realmart.js`, `src/view/realmmap.js`, `src/view/groupsheet.js`,
`src/view/tips.js`, `src/view/rigdata.js` (`ring` pose), `src/main.js` (live objects left to their own view),
`src/world/catalogue.js`, `src/world/rules.js`, `src/world/streams.js`, `src/world/uses.js`, `tools/police.mjs`,
`tools/police/crossings146.mjs`, `tools/police/data.mjs` (the new spots and fill marks), `tools/police/quests64.mjs`
(beats `bell`, `fetch`), `tools/police/rules.mjs` (`cross146`).

## Checks

- `tools/police/crossings146.mjs`: `scenes` (world layer, "scene crossings and the water") now also builds the ferry at
  the map's own (hut far and near) and holds the new pieces (`pieces`): every ferry with one hut and two bells on dry
  ground off the road, the near bell rung, the hut on the map's bank, the scene named for the map's ferry; every ford
  with its depth post in the water by the stones and a cross on dry ground off the road; the mending with its bent in
  the stream and timber on dry ground; the mended bridge with mended stubs, a span, no road in the water and no ford;
  each model in four facings matching its footprint. Quick pass: ferries 11, fords 7, mending 7, mended 7 built, 0
  errors. New `sim` (sim layer, "the crossings remembered: the bridge mended, the map's ferry (iq-m5-216)"): a guild
  played 8 days (quick; 11 full) with a wash-out forced on the hall to Greywater road on day 1: met once while mended
  in play, mended by day 8, crossed new once (in play, on day 8), never met again nor washed out there again;
  `washFaults` clean; both map ferries met by the ferryman under their own names with the scene's river at the map's
  breadth; the ferryman never met where the road has no ferry. 0 errors.
- The advisor's proposals of iq-m5-146 replaced by the next ones (a lantern on the rope post for evening crossings;
  the realm map showing the washed-out stretch's works).
- `node tools/police.mjs --quick --only=static,data,world`: 2 errors, neither from this work's sim or art:
  `src/sim/roadcross.js` not in `sw.js` SHELL (the parent adds it), and "the realm map's open country filled":
  "Thawmoot: cinder leaves 10.0% of its land open grass", which fails the same on a clean export of 5bf706d.
- `node tools/determinism.mjs`: 23 same, none different (the road scenes, raids, camps, quests and weather included).
- `node tools/scenetest.mjs 4 3,15,40,80`: sane; at each level ferryman 60 to 66 s (was about 35: the bell, the
  fetching over), ford 45 to 56 s, bridge 45 to 47 s, bridgemend 49 to 52 s, newbridge 40 to 44 s; nobody hurt.
- Engine pass. `--engines=world,lighting,language` was stopped by the session's 30-minute limit for a background
  run, inside the language engine's long live checks (grand contracts with four and six); every language check it had
  run passed: the source's words, every table and tip, the save as read, natural talk (0 errors, 1 warning), no dead
  ends, a Company of five or six talks, scene closings and the quest log. Three errors on the way, each checked: the
  realm map's cinder grass (main's own, above); "floor loot never left or taken twice" (2 errors under the shared
  machine's load; 0 on a rerun, and 0 on main); "squads called home for a raid (iq-m5-197)" quick (its two seeds no
  longer meet a raid that reads as lost, the journeys now take other road events; at its full five seeds it passes, 0
  errors). Then `--engines=world,lighting` ran to its end (1,964 s):

| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |
|---|---|---|---|---|---|---|
| world | 53 | 118 of 126 | 1 | 4 | FAIL | Thawmoot: cinder leaves 10.0% of its land open grass (over 10%). |
| lighting | 20 | 59 of 63 | 0 | 1 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |

  The world engine's one error is the realm map's cinder grass, which main has too.

## Shots (`docs/shots/gaps216/`, phone size from `tools/sceneshots146.cjs` and `tools/realmshots67b.cjs`, port 18422)

`crossings-ferry-bell.png` (the bell rung, its sound shown, the hut by the near landing), `crossings-ferry-fetch.png`
(the ferryman casting off from the far landing), `crossings-ford.png` (the depth post by the stones),
`crossings-ford-cross.png` (the wayside cross after the crossing), `crossings-bridge-mending.png` (the new bent and
scaffold in the stream, a carpenter, the timber), `crossings-bridge-mended.png` (the Company on the new span),
`crossings-realm-ferry.png` (the realm map's ferry with its scow, hut and bells).

## Left, and why

- The realm map does not show a washed-out bridge's stretch (the wash-outs are mostly on byways' small streams the map
  does not draw; proposed by the advisor instead).
- A lantern on the rope post and a lit hut window for evening crossings: not asked; proposed.
- The second carpenter stands on the far bank, often off screen at the usual zoom.
- The ringing moment is short (2.6 s); at speed it passes quickly. The sound cue is deliberately soft (pale strokes),
  not a white flash (the fx budget).
- The ferryman event is now met only at the realm map's two ferries (both on the Sallow: Fenwick Ferry and Highmoor Ferry), so
  it is rarer across the realm than before, and common on those roads: the map and the scene agree. If the user wants
  it met elsewhere, more ferries would need to be laid on the map.

## For the parent

- Add `src/sim/roadcross.js` to `SHELL` in `sw.js` (the offline-shell check fails until then).
- The CLAUDE.md code map could gain a row for `sim/roadcross.js` and mention the new models and beats; the rules ledger's
  `cross146` entry already carries them.
