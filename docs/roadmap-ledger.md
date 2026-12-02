# The roadmap ledger (1 Dec 2026, rel/iq-m5-346)

Every signed-off design, plan, queue item and promise, checked against the code. Held by `data:the roadmap ledger`
(`tools/police/ledger.mjs`). A line: `ID | item | source | status | evidence | release`. Status is one of built, partly,
missing, dropped. Release is `live` (on main, deployed up to iq-m5-345), `iq-m5-346` (this release, with the founders' moments, Alastair in battle,
Moving the Seat and chapter houses), or the later step it belongs to. A new sign-off adds its lines the same day; a release
updates the lines it touches.

## MISSED

Signed off or promised, missing or partly built, and not on the roadmap page's plan. Largest first.

- R1-A to R1-F: the dungeons' assets reworked (multi-cell pieces whole, traps as mechanisms, rune doors and seals by kind, grand set pieces at scale, the check); the user, 1 Dec.
- U4: armour redrawn richer (bodies, bands, helms, gloves, boots, set pieces, path capes and forms). About 18 h.
- U3: weapons and off-hands redrawn richer, the 40 named pieces, icons and floor sprites. About 14 h.
- U8: monsters, great forms and beasts with detail and eye-fire (also the 24 Nov "other monster families later"). About 14 h.
- U6: the chunky berserker (half by name hash, Brynja always; its own rig family and armour cut). About 13 h.
- U5: the backs of U3 and U4's new gear. About 10 h.
- U7: townsfolk, household and nurses with detail, and their backs. About 8 h.
- N-RIV: the north's two rival guilds with northern halls (Frostwold, the Starfall claim company); a winter raid north waiting on the passes.
- N-TOG: the north's together events (Greyhedge's firebreak held together, a sledge train escorted).
- CQ5: chapter houses redesigned in the Quarter's stone, furnished rooms, their own people, three stages by rank (queue item 5, 24 Nov).
- CQ4b: heroes in no squad given jobs by the Steward by the Charter (queue item 4, 24 Nov).
- CQ4c: SAVE FOR THE COMPANY on a hero's page (queue item 4, 24 Nov).
- AL-RET: a retinue for every great beast fight and for raiders, not only Alastair's (asked 18 Nov).
- AW6: the elder beasts made massive and the lesser a little larger (W9); the roadmap says "no change" without the user's word.
- G-ADAPT: four G10 set powers built differently from the design, never put to the user.
- N-PACE: the north's long road measured rank by rank once the north is whole (M6.14).

## The richer units plan (art-sample-330, U1 to U9; signed off 22 Nov, U1 dropped 1 Dec)

U1 | The look's base: brighter ramps and a bold coloured outline across the atlas | art-sample-330:docs/designs/units-art-plan.html | dropped | the user, 1 Dec (main session brief): U1 dropped by the user's choice | none
U2 | Glows as light: halo, motes, glint; pools 48 px .4 (legendary) and 56 px .48 (ancestral), four-pool cap, fxbudget share | art-sample-330:docs/designs/units-art-plan.html | built | pools by rarity, the four finest on screen (ancestral first, nearest the middle), the rest at the old 36 px .3, each through takeGlow (view/world.js GLOW_POOL); halo, motes and glint as before (view/gearart.js drawGearFx, gfx/depth.js weaponGlow) | iq-m5-347
U9 | Furniture that spans cells: long seats, tables, counters, shelves in 2 to 4 cells and four facings; longest-fit placer; a seat and work spot per cell; world check spans330 and its canary | art-sample-330:docs/designs/units-art-plan.html | built | view/longprops.js (28 long pieces, built backs, each place's wood), world/place.js spanRuns and SPAN, laid in towns (view/citymap.js spanIn), the Quarter (view/hallmap.js), road scenes and camps (sim/scene.js) and dungeon libraries (view/dundress.js joinCases); tools/police/spans330.mjs (306 surfaces) and its canary | iq-m5-347
R10b | Buildings redesigned: medieval outsides by kind and country (ranges and bays, jettied storeys, steep roofs, gables, dormers, chimneys, towers, arcades, signs), the great hall and Reedmarsh's homes; signed off 1 Dec (the user: "as recommended, move the great hall options as needed"): houses A in rows and B alone, inns A and taverns B, shops A in cities and B in towns, temples A and B for shrines, guildhalls A in market towns and B for lawhouses, the great hall B with its rooms moved into the ranges (old saves' rooms and tiers kept), Reedmarsh B | docs/designs/buildings-redesign.html | built | view/rangeart.js (rangeModels: ranges and bays by kind and country, the south, coast, north and Cinder Reach; the Guild Quarter by quarterRange with the great hall's nave, porch, twin towers and verdigris spire, banners in the guild's livery from sim/livery.js); painted by view/propart.js paintModelSteps and spread by view/buildart.js paintRangedSteps (RANGE_SPREAD, PAINT_COST); view/estate.js the forecourt; checks tools/police/ranges10b.mjs (data, world rooflines, a canary); sheets tools/roofsheet.cjs, tools/hallcourt10b.cjs, tools/paint10b.cjs, docs/shots/buildings/ | iq-m5-347
BLD-RE | Buildings re-drawn as built (the range composer in every town and the Quarter): what stands now | docs/designs/buildings-redesign.html | built | every building of every place through view/rangeart.js but the great cities' grand landmarks (kept by the design): poor homes, the fells' and weald's hamlets, the hot trades with their furnace mouths (X.furn, glowing on the spread painter), yards, halls, lodgings, castles and manors in dressed stone (rangeOf CIVIC); rival halls and the moved seat in their own country's walls and roofs (view/buildart.js HALL_LAND); checks tools/police/ranges10b.mjs everyOne and rooflines; sheets tools/bldre.cjs, docs/shots/buildings/bldre-before.png, bldre-after.png | work-final-b
U3 | Weapons and off-hands richer: 16 weapon and 13 off-hand bases by rarity and band, 40 named pieces, icons, floor sprites | art-sample-330:docs/designs/units-art-plan.html | built | the 27 southern weapon bases redrawn part by part from south_15 for every calling, rarity and band, their icons and floor sprites (tools/art/r6weapons.py, 1,188 sprites on page 2, docs/shots/r6/); named and north pieces met before (armoury353, north19, G22); the off-hand bases judged met on review (devices, rims, bosses, clasps and fletchings from work-345-armour's batch 3, true backs from offbacks23; docs/shots/r6/) | iq-m5-347
U4 | Armour richer: bodies by type, bands, helms, gloves, boots, set pieces, path capes, crests and forms | art-sample-330:docs/designs/units-art-plan.html | built | bodies, bands, helms, gloves and boots by work-345-armour and G21, legendary and ancestral trims and stones lit (met, docs/r6-scope.md); the 16 path capes and the raiders' given folds, collar, hem and each path's own device (tools/art/r6capes.py, silhouettes kept, docs/shots/r6/u4-capes.png) | iq-m5-347
U5 | Backs of every new U3 and U4 piece | art-sample-330:docs/designs/units-art-plan.html | built | the capes' backs with their devices (tools/art/r6capes.py); weapons read the same either side by rule (HERO_ART.backs); off-hand backs laid in (58b270af) | iq-m5-347
U6 | The chunky berserker: hashOf(name+'|brute') under 50, Brynja always, FAMILY.brute, own armour cut (A), oversized axe | art-sample-330:docs/designs/units-art-plan.html | built | view/herolook.js isBrute, view/rigdata.js BRUTE, FAMILY.brute, PROP.cuts.brute, view/rig.js widen and bruteBody (three columns a side below the neck, the helm spread at its outer columns, the face kept; seven rows cut), the wolf-pelt mantle hpelt_brute front and back (tools/art/r6brute.py; view/backs.js lays it over the cape), oversized _bru axes near his height and swords (tools/art/r6weapons.py), tools/police/brute346.mjs and its canary, docs/shots/r6/u6-brute.png | iq-m5-347
U7 | Townsfolk, household and nurses: detail on today's shapes, their backs | art-sample-330:docs/designs/units-art-plan.html | built | the south's townsfolk, the household and the nurses, 122 fronts and backs, silhouettes and faces kept: folds, belt, buckle and pouch, neckline and each trade's own pieces from south_16 to 18 (tools/art/r6people.py, docs/shots/r6/u7-people.png); the north's from the user's sheets before; Jasmine and Jovane kept | iq-m5-347
U8 | Monsters, great forms and great beasts: detail and eye-fire, their backs | art-sample-330:docs/designs/units-art-plan.html | built | the south's 18 families' bodies, heads and weapons, the beasts and crawlers not redrawn since, and their 19 older great forms, 167 sprites with their body and great-form backs, silhouettes kept: rim light and shade, each family's surface, eye-fire in its colour on every face but the blind and veiled (tools/art/r6monsters.py, docs/shots/r6/u8-*.png); met before: the great beasts and giants (beasts333b), the canines (canines330c), the epic masters (great330b), the north's families (northref368) | iq-m5-347
U-D6 | Stools along a bar stay stools (open question to the user) | art-sample-330:docs/designs/units-art-plan.html | missing | never answered | with U9
R1-A | Dungeon audit: every multi-cell asset (long tables, sarcophagi, altars, bookcases, forges, statues on plinths, bridges, gates, collapsed masonry, pillars, colonnades), every trap and puzzle device, and the grand set pieces, checked for single-cell repeats | the user, 1 Dec, main session | built | the audit over 132 floors of every kind at grades I, IV and VII with grand ones: every barrier 2 to 6 cells drawn as copies, 255 traps one sprite, bookcases in rows to 16, ossuary shelves and tombs in pairs; sheets docs/shots/dungeon/ | iq-m5-347
R1-B | Dungeon multi-cell objects laid as one piece across their footprint, in their facings, with depth | the user, 1 Dec, main session | built | view/dunlong.js (sarcophagus, altar2, greatforge, statueplinth, boneshelf2 to 4, fallen), sim/dungeon.js bigPut, tomb, joinCases (a tomb with no room a coffin, never cut to one cell); view/dundress.js joinCases (shelves and cases in a dressing row) and caseBeside; world/catalogue.js dungeon3d draws the head, hides the parts | iq-m5-347
R1-C | Traps as real mechanisms: armed and sprung states, each its own animation (a blade on its arm, spikes through slots, darts from wall holes) | the user, 1 Dec, main session | built | view/trapart.js trapspikes, trapblade (a crescent on its pivot arm, a smear on the swing), trapdarts (a carved head, the plate sinking, darts in flight), the kind by its cell, the frame from the sim's own countdown; view/dungates.js trapBuildings; the old sprite only off a dungeon floor | iq-m5-347
R1-D | Rune doors and seals by the dungeon's kind and country, stages that light as they are worked, an opening animation | the user, 1 Dec, main session | built | view/gateart.js gate2 to gate6 in eight styles (crypt, fey with living roots and thorns, frost, forge, temple, cult, timber, sewer) and seven looks, four stages lit as the work goes, six opening frames; view/dungates.js gateBuildings (one gate across a 2 to 6 cell barrier, debris at the jambs; a fall of rock and the epic looks keep their own door) | iq-m5-347
R1-E | The grand set pieces at their scale, grander in the grander dungeons | the user, 1 Dec, main session | built | sim/dungeon.js: the throne's dais3, dais4 in a grand dungeon with braziers, statues on plinths, a grand hall's fallen masonry, the forge room's great forge, the shrine's long altar (the Cult's own), the cistern's statues | iq-m5-347
R1-F | One check failing a multi-cell object drawn as repeated single cells in a dungeon; contact sheets before anything goes in | the user, 1 Dec, main session | built | tools/police/dunpieces330.mjs (world: 132 floors, a repeated one-cell piece with a whole form, a barrier not drawn as one gate, a trap not a mechanism) and its canary 'two tombs cut to one cell'; contact sheets tools/gatesheet.cjs, docs/shots/dungeon/ | iq-m5-347

## M6 (m6-design.html, signed off 13 Nov)

M6-01 | Raid targets near the guild's strength with scouts' reports sometimes wrong | docs/designs/m6-design.html | built | sim/warband.js raidTargets, sendScouts; tools/police/raid276.mjs | live
M6-02 | The warband: the Company and up to two squads, four to twelve | docs/designs/m6-design.html | built | sim/warband.js proposeWarband, launchRaid | live
M6-03 | Played on the rival's own hall, live or as a replay | docs/designs/m6-design.html | built | sim/rivalhall.js hallLook, view/rivalhall.js dressRival | live
M6-04 | Takings by the raid rules, renown capped | docs/designs/m6-design.html | built | sim/warband.js settleWar | live
M6-05 | The Charter's RAIDS (ASK ME, THE STEWARD'S, NEVER) | docs/designs/m6-design.html | built | sim/warband.js raidsMode, stewardRaids | live
M6-06 | Grudges, revenge, truces, two days' protection | docs/designs/m6-design.html | built | sim/warband.js answerAsk, sim/vault.js REVENGE_P | live
M6-07 | Raiders' kits for every calling, front and back | docs/designs/m6-design.html | built | tools/art/raid276.py | live
M6-08 | World bosses roam a region about two weeks then journey on, never vanishing | docs/designs/m6-design.html | built | sim/beasts.js beastsDay; tools/police/beasts277.mjs | live
M6-08b | The Company's first chance; rivals after two weeks, one in four; a lost beast returns having learned | docs/designs/m6-design.html | built | sim/beasts.js stewardCall, answerBeast; sim/beastdata.js ANSWER | live
M6-08c | Hunts, giants and joint runs in the Party Finder's waiting room | docs/designs/m6-design.html | built | sim/waitroom.js lobbyOf; view/togethersheet.js | live
M6-09 | Three tiers of beast, each its own forms and size | docs/designs/m6-design.html | built | sim/beastdata.js TIERS, KINDS | live
M6-10 | Every beast fight on its own battlefield laid by the World Builder | docs/designs/m6-design.html | built | sim/battlefield.js buildField, SPOOR | live
M6-11 | A kill earns a great trophy, a legendary piece, a deed, a Hall of Fame line | docs/designs/m6-design.html | built | sim/beastdata.js PRIZES; sim/vault.js GREAT_MOUNTS; sim/deeds.js | live
M6-12 | Giant bosses beyond a cleared dungeon from Grade V, one clear in eight | docs/designs/m6-design.html | built | sim/beasts.js giantAfter, answerGiant | live
M6-13 | Alliances from rank D, two at most, souring when neglected | docs/designs/m6-design.html | built | sim/together.js; tools/police/together291.mjs | live
M6-14 | Joint runs, a town held, a caravan escorted, a coalition from rank A | docs/designs/m6-design.html | built | sim/together.js, sim/callboard.js; tools/police/calls337.mjs | live
M6-15 | Hollow Rifts from rank D, a new set each season | docs/designs/m6-design.html | built | sim/rifts.js; sim/themes.js; Rift sets sim/setdata.js | live
M6-16 | Guild raids of three parties, levers, watch any wing | docs/designs/m6-design.html | built | sim/guildraid.js (GR_HOOKS squads and watchWing iq-m5-353) | live
M6-17 | Mythic Grades IX and X | docs/designs/m6-design.html | built | sim/realm.js GRADES[9], mythicTop; sim/mythic.js | live
M6-18 | Enemies that adapt | docs/designs/m6-design.html | built | sim/adapt.js | live
M6-19 | Seasons that matter (roads, prices, fords, fairs) | docs/designs/m6-design.html | built | sim/year.js; tools/police/year301.mjs | live
M6-20 | The feast calendar and THE CALENDAR page | docs/designs/m6-design.html | built | sim/places.js feastDay, ON_YEAR; view/calendarsheet.js | live
M6-21 | Themed seasons of four real weeks with cosmetic rewards and their bunting | docs/designs/m6-design.html | built | sim/themes.js themeCols; view/guildlivery.js seasonTown | live
M6-22 | Hero stats read by checks | docs/designs/m6-design.html | built | sim/herostats.js; tools/police/stats299.mjs | live
M6-23 | Loyalty with a floor; poaching | docs/designs/m6-design.html | built | sim/loyalty.js; poaching dropped by the user 17 Nov (CLAUDE.md Next, decision 5) | live
M6-24 | Sound made in the browser (on by default, the user's 13 Nov pick) | docs/designs/m6-design.html | built | src/audio/; tools/police/sound283.mjs | live
M6-25 | R1 walls, R2 insurance and ransom, R3 war chest, P4 sellswords | docs/designs/m6-design.html | built | sim/warchest.js raiseFort, insurePayout, payRansom, hireSellswords | live
M6-26 | The War Room | docs/designs/m6-design.html | built | sim/hall.js War Room tier; world/catalogue.js | live
M6-27 | Spoils on the walls: taken banners, beasts' great mounts | docs/designs/m6-design.html | built | view/walldeco.js wd_taken; sim/vault.js GREAT_MOUNTS | live
M6-28 | The beast seen on the map: shadow, trail, shut roads, a WATCH chip | docs/designs/m6-design.html | built | view/beastmap.js drawBeastsOnMap | live
M6-29 | The War Record, a seventh book | docs/designs/m6-design.html | built | sim/warband.js noteRecord; view/collectsheet.js warRecordSheet | live
M6-30 | Strike while they are out | docs/designs/m6-design.html | built | sim/warband.js outAt, homeAt | live
M6-31 | A raid's aftermath on the Quarter | docs/designs/m6-design.html | built | view/propart.js gatewreck; talk bank | live

## The north (north-design.html, N1 to N10, signed off 13 Nov; widened 30 Nov)

N1 | The three regions filled, the Shatter, the map grown north for the Hoarfast and the Skerry Coast | docs/designs/north-design.html | built | sim/world.js NORTH7_*; tools/police/north352.mjs | live
N2 | 58 dungeons, widened 30 Nov to about 110 with northern short-lived ones | docs/designs/north-design.html | built | sim/northdungeons.js, northdungeons2.js, northtransient.js | live
N2b | The three specials: the Wound, the Tide Halls, the Aurora Vault | docs/m68-north-dungeons-plan.md | built | sim/northspecial.js | live
N2c | At least ten one-of-a-kind northern dungeons | docs/m68-north-dungeons-plan.md | built | sim/northunique.js; tools/police/northunique368.mjs | live
N3 | Roads, towns and four Grade IV dungeons from rank C | docs/designs/north-design.html | built | sim/northways.js northOpen | live
N4 | 26 lasting places, each its own thing, two that move | docs/designs/north-design.html | built | sim/northplaces.js; view/northtown.js | live
N5 | Passes closed Frostmoot to Candlemark, sled ways and ice roads, daylight by latitude | docs/designs/north-design.html | built | sim/northways.js longNight | live
N6 | The northern epics about twice as long | docs/designs/north-design.html | built | sim/epic.js EPICS karrow, bell, greenway, caravan (19, 16, 17, 15 stages; ways offWay; two-phase masters; STAGES_WAS regrow for saves mid-epic; the Blight held back, northplaces.js blightK); talk epic_grown; tools/police/r8.mjs and its canary; measured 1.5 to 1.8 times as long by tools/epicplay.mjs | iq-m5-347
N7 | Two new epics: the Starfall and Beyond the Hoarfast | docs/designs/north-design.html | built | sim/epic.js EPICS starfall (15 stages, after a great star: northplaces.js greatStar, greatStarSince) and hoarfast (20 stages, Deepwinter, the longest); talk great_star, epic_north; handbook page northepics; tips greatStar, hoarfastEpic; tools/police/r8.mjs n7 and its canary | iq-m5-347
N8 | The story epics grow by about half | docs/designs/north-design.html | built | sim/epic.js EPICS ninth (9 stages, the abandoned levels, the Hollow's roots, the cage-men's ledge), causeway (10: the last stilt village, the drowned shrine, the court's root-cellars), ashgate (10: the frozen barracks, the avalanche track, the allies' camp); STAGES_WAS keeps an epic begun before; measured by tools/epicplay.mjs seed 4100 at 1x: the Ninth Level 44 to 61 min, the White Causeway 42 to 52, the Road to Ashgate 65 to 90; talk epic_grown (r8-story); tools/police/r8.mjs story and its canary | iq-m5-347
N9 | Seven new families and the four epic families freed into northern dungeons | docs/designs/north-design.html | built | sim/monsters.js, sim/settings.js; art tools/art/north368.py | live
N9b | The seven families' art from the user's sheets (second pass) | docs/m68-north-dungeons-plan.md | built | tools/art/northref368.py (the first pass from the user's sheets), then the ten flattest by their light's fall from the upper left (mb_moon_were_x, mb_fin_body2, mb_moon_were, mg_gaunt_jarl, mq_moon_wolf, mb_fin_body_x, mb_shard_plate_x, mgq_moon_greymother, mb_shard_plate, mq_shard_hound, fronts and backs) given volume and banded light in place by tools/art/north9b.py (correlation about 0 to .2 to .6); check tools/police/sweep7.mjs north9b and its canary; docs/shots/north9b/before-after.png | work-final-b
N10 | Woven into M6's order | docs/designs/north-design.html | built | process | live
N-ELD | Four northern elder beasts (the Hornfather, Old Tusk, the Thunder Elk, the Skerry Serpent) and their battlefields; beasts roam the Shatter, Hoarfast and Skerry | docs/designs/north-design.html | built | sim/beastdata.js KINDS hornfather, oldtusk, thunderelk, skerry (NORTH, NEIGHBOURS both ways), their PRIZES, RETINUE; beastfight.js MOVES horncrash, rockfall, snowslide, antlers, thunder, breaker; battlefield.js bf_icefall, bf_crater, bf_fjord with SPOOR; trophy heads; art tools/art/elder_r8.py on atlas page 2 from row 4000; talk elder_north; check data:the north's elder beasts (R8) and its canary; side-on both ways, the standing rule for beasts on gaits (iq-m5-209) | iq-m5-347
N-RIV | Two rival guilds with northern halls (Frostwold, the Starfall claim company); a winter raid north waits on the passes | docs/designs/north-design.html | built | src/sim/northrivals.js (the Rime Oath at Frostwold, the Starfall Claim Company, founded once from northways.js northDay); sim/rivalhall.js COUNTRY hoarfast and shatter with their own yards, view/rivalhall.js HALL_STONE and the Shatter's grit; northWait in sim/warband.js whyNot and sim/vault.js raidHour (no raid over the shut passes either way); talk north_guilds (r8-rivals); tools/police/r8.mjs nriv and its canary; shots docs/shots/r8/halls (NORTH=1 tools/rivalhalls276.cjs) | iq-m5-347
GROUND-NOSQ | The ground and floors never square-ish anywhere: no cell patches or checker (the user, 1 Dec: "for the ground/floor we should never see square-ish visuals") | the user via the main session, 1 Dec | built | tools/groundsq.cjs and tools/groundsqmetric.mjs (the jump across cells' edges against inside them, the Quarter, a town, a rival hall in snow, a dungeon), tools/police/groundsq.mjs live (tools layer) and its canary a cell-checker ground; view/world.js keeps frames coming while the ground bakes; a northern hold's lanes trodden snow (view/rivalhall.js) | iq-m5-347
RAID-HALL | The treasure room behind the great hall on every hall, ours and every rival's, reached only through its back door; the defence spread (wardens at the gate falling back, guards in the courtyard, the great hall and at the treasure door) and a falling withdrawal; talk for the hall breached, the high table held and the last stand | the user via the main session, 1 Dec | built | src/sim/hallgrid.js TREASURE_BEHIND, src/sim/run.js turnOut, STAND, holding; talkbank WARD_SAY hallin, hightable, laststand; tools/police/raidhall.mjs and its canary; raidtest PASS, raiddet same; shots docs/shots/r8/raidhall-sheet.png | iq-m5-347
RAID-HALL-CH | The Counting House on our old treasure house's plot: the Steward's office and the ledger's own house, standing from the start, its own pieces (wall-high ledger shelves with a rolling ladder, pigeonholes, the Steward's carved desk), Osric there at his desk hours, the clerks and couriers by day, a guard at its door every hour relieved in shifts so it is never left, tapped for THE LEDGER; ours alone | the user's choice via the main session, 1 Dec | built | src/sim/hallgrid.js COUNTING; src/view/propart.js ledgershelf, pigeonholes, stewarddesk; src/view/hallmap.js doorJob, doorPost, deskHours; hud.js openBuilding; talkbank counting_house; tips g_counting; tools/police/counting.mjs and its canary; shots tools/countingshots.cjs, docs/shots/r8/counting-sheet.png | iq-m5-347
R8-HALLS-VARY | Each rival great hall its own by country and ways: the floor, the runner or none, rushes, a hearth line, the board pattern; the Shatter ringed with dry stone; a northern hold's carved timber posts and figure-posts; bales of sacking with cords, marks and a tarred cloth | the main session's notes of 1 Dec | built | src/sim/rivalhall.js COUNTRY hall, WAYS tables; src/view/feasthall.js; propart.js carvedpost, figurepost, balelot; shots docs/shots/r8/halls-six.png, halls-north-great.png, hold-props.png | iq-m5-347
N-TOG | Holding Greyhedge's firebreak together; escorting a sledge train | docs/designs/north-design.html | built | src/sim/together.js (a call 'firebreak' while the north is open and the Blight not burnt back, fireFor, fireDone: a held line two cuts of the firebreak, the Blight's edge drawn back; a caravan out of or into a northern town a sledge train, C.sledge); road scenes jointfirebreak, jointsledge (sim/events.js, sim/scene.js); talk ally_call 'fire', 'sledge'; tips jointFirebreak, jointSledge; tools/police/r8.mjs ntog and its canary | iq-m5-347
N-PACE | The north's long road measured once whole, and the road to ranks B and A tuned back to the old pace (the user's choice A of 1 Dec: Grade IV's renown with V to VIII) | docs/designs/north-design.html; the user via the main session, 1 Dec | built | src/sim/realm.js RENOWN_TUNE.high IV 1.75, V 2.75, VI 2.25, VII 1.85, VIII 1.9 (were 1.05, 2.2, 1.8, 1.5, 1.55); node tools/storyroad272.mjs <days> <seed> with 100: seed 4100 before rank C 449, B 1,175, A about 2,400; after C 396, B 930, A about 2,125; seed 6100 after C 427, B 953, A 1,912 (targets B ~976, A ~1,960); ranks F to C's thresholds unchanged; the pace guard stored again (tools/police/pace.json) | iq-m5-347

## The Armoury Plan (gear-design.html, G6 to G26, signed off 15 Nov; drafts F and O folded into it)

G6 | Types: five types and every path's second, the old six re-bound, the name registry | docs/designs/gear-design.html | built | sim/setdata.js type; tools/police/gearnames.mjs | live
G7 | The chase: a copy for each hero of the type, refitting, the Steward's set plan | docs/designs/gear-design.html | built | sim/sets.js; sim/gearfirst.js | live
G8 | The name is the look | docs/designs/gear-design.html | built | view/namelook.js | live
G9 | Sets look the part: marks, SET COMPLETE!, the realm map's cloak | docs/designs/gear-design.html | built | view/setfx.js; view/realmmap.js setCloak; tools/police/setlook305.mjs | live
G10 | Eleven epic sets with their quests | docs/designs/gear-design.html | built | sim/setdata.js (rar epi); tools/police/armoury353.mjs | live
G-ADAPT | Four G10 set powers adapted from the design (Breakwater, Anchored, the Vigil, the Rags), to raise with the user | docs/m353c-progress.md | built | built as adapted (sim/armouryfx.js); accepted 1 Dec on the user's standing word to follow the recommendations | live
G11 | Beastcraft and the Great Hunt | docs/designs/gear-design.html | built | sim/sets.js beastPart, craftPiece | live
G12 | The south's weapon uniques | docs/designs/gear-design.html | built | sim/uniquedata.js | live
G13 | Armour and jewellery uniques; the great guilds' own arms | docs/designs/gear-design.html | built | sim/uniquedata.js; sim/rivalarms.js | live
G14 | The south's named epics | docs/designs/gear-design.html | built | sim/renowned.js NAMED; sim/renownplay.js | live
G15 | The south's masterworks | docs/designs/gear-design.html | built | sim/renowned.js | live
G16 | Rift sets and the Hollow Regalia | docs/designs/gear-design.html | built | sim/sets.js riftSetPiece | live
G17 | Three new southern legendary sets | docs/designs/gear-design.html | built | sim/setdata.js | live
G18 | The south's makes and bases | docs/designs/gear-design.html | built | sim/makes.js; sim/bases.js | live
G19 | The north's makes, bases and armour types | docs/designs/gear-design.html | built | commits 2adad1ec, b4523b91 | live
G20 | The north's eighteen masterworks | docs/designs/gear-design.html | built | commit 365a6d21 | live
G21 | Northern legendary sets I (twelve) | docs/designs/gear-design.html | built | tools/police/northsets21.mjs | live
G22 | The north's twelve uniques and twenty-four named epics | docs/designs/g22-draft.md | built | tools/police/northuq22.mjs; tools/art/northuq22.py | live
G23 | Northern legendary II and the first ancestral sets (with their back pieces and trails) | docs/designs/gear-design.html | built | sim/setdata.js SETS mosslight, longwatch, runecarve (legendary II, four pieces, Grade VII) and unlitiron, greymother, starwatch, finwife (ancestral, five pieces, steps); powers Glowcap Bloom, Keep the Fire, Cut Deep, Hold the Dark, Under the Moon, Read the Fall, High Water in sim/armouryfx.js; art tools/art/northsets23.py (helms front and back by calling, icons, floor sprites; page 2 from row 4000); talk north_sets2 (g23); tools/police/r8.mjs g23 and its canary. The back pieces and trails: the whole-set mark of G7 (the set's colour) covers them, nothing set-specific drawn | iq-m5-347
G24 | Epic keepsakes, one at each northern epic's end | docs/designs/gear-design.html | built | src/sim/keepsakes.js (KEEPSAKES, KEEP_POWERS, makeKeepsake); KEEPSAKE slots of their own, one, a second at 40, a third at 80 (KEEP_SLOTS, KEEP_LEVELS; items.js ALL_SLOTS, slotFor, canUse; gear.js fitsSlot), a locked slot with its level on the hero page (hud.js); given at epicEnd to the hero who did most; the Steward fills open slots (guild.js stewardEquip); never sold, salvaged or carried off by raiders (vault.js exposedItems); the powers played in armouryfx.js, delve.js, run.js lightOf, events.js, pack.js, year.js; talk 'keepsake'; tools/police/r8.mjs keeps, keepLife, liveSets | iq-m5-347
G25 | Mythic ancestral sets and the elder prizes | docs/designs/gear-design.html | built | sim/setdata.js SETS starwell, deepship, heartwood (Grade IX) and crownlight (X), five pieces, ancestral, steps 3/4/5; powers Burn Bright, Pull of the Deep, Rooted Fast, The Lights Come Down in sim/armouryfx.js (great step at five); art tools/art/mythic25.py (helms by calling front and back, icons, floor sprites; atlas page 2 from row 4000); talk mythic_sets (g25); tips iset:*; the elder prizes in sim/beastdata.js PRIZES join the Great Hunt by it.beast; tools/police/r8.mjs mythic and its canary | iq-m5-347
G24-P | The five unnamed epic keepsakes: names, slots, effects, looks (proposal A, recommended) | docs/designs/r8-gaps.md | built | signed off 1 Dec with the user's change (a KEEPSAKE slot of its own); the Lamp, the Leaf, the Seal, the Shard and the Ward-Knot in src/sim/keepsakes.js, icons tools/art/keepsakes_r8.py, docs/shots/r8/keepsakes.png | iq-m5-347
G26 | The Spire and the Roots' marks sets | docs/designs/gear-design.html | built | src/sim/setdata.js spiremarks, rootmarks (ancestral, five each, for anyone, every piece its own name), SET_POWERS set_spiremarks, set_rootmarks (Higher Still, Deeper Still: 2% a warden felled that way, a fifth at most, the rough middle); sim/climb.js MARKS, towerSetDrop (a warden's piece, one lacking first, sure by the fourth dry warden: bad-luck protection on the wardens alone); helms front and back for every calling, icons and floor sprites by tools/art/r10marks.py; the whole-set finish is the tower look (FN-U8); tools/police/climb_r10.mjs | iq-m5-347
G-D1 | D1C: the Skald a striker and the Beastmaster a caster by path | docs/designs/gear-design.html | built | sim/setdata.js type by path | live
G-D2 | D2A: the Unending's marks sets act only inside the Unending | docs/designs/gear-design.html | built | src/sim/armouryfx.js towerK (run.tower, set by sim/epic.js epicDeepOpts for a climb's floor only); outside it the marks give their two-piece bonus and look; tools/police/climb_r10.mjs (outside and inside, canary) | iq-m5-347
G-D3 | D3A: a named piece the guild holds never drops again (set pieces excepted) | docs/designs/gear-design.html | built | sim/renownplay.js (never one the guild holds) | live
G-DF | Draft F, folded into the combined plan | docs/designs/gear-draft-f.html | dropped | superseded by gear-design.html (the user, 15 Nov) | none
G-DO | Draft O, folded into the combined plan | docs/designs/gear-draft-o.html | dropped | superseded by gear-design.html (the user, 15 Nov) | none

## Collections grow with the world (collections-design.html, signed off 17 Nov)

CG1 | Catch up with M6: War, Beasts, Together chapters, beast trophies, curios and relics, Hall of Fame records | docs/designs/collections-design.html | built | sim/deeds.js; tools/police/coll310.mjs | live
CG2 | The Rifts and the mythic grades: three Rift relics, curios, nine mythic deeds | docs/designs/collections-design.html | built | commit 0d6fd4ff | live
CG3 | The north's places: 36 legends, six curio sets, prizes, the North chapter | docs/designs/collections-design.html | built | sim/northcurios.js, northlegends.js (commit 7f877fc4) | live
CG4 | The north's dungeons: 24 relics, nine tomes, every master's trophy, THE NORTH in the Bestiary | docs/designs/collections-design.html | built | sim/relics.js (70 relics); commits ab4ab25c, c4c8f304, 1673229c | live
CG5 | The Unending's deeds and records (D4's fifth chapter) | docs/designs/collections-design.html | built | src/sim/deeds.js CHAPTERS unending, eight deeds un_* (a floor climbed, a warden each way, fifty floors, the hundredth, the far reaches, a season's best, climbed with other guilds), read from g.realm.unending; the records on the boards and the Hall of Fame's titles (FN-U6, FN-U8) | iq-m5-347
CG-D6 | A beast felled by a rival hangs in the rival's hall, raidable | docs/designs/collections-design.html | built | sim/warband.js | live

## Talk everywhere (talk-design.html, signed off 17 Nov)

TK1 | The hook and the reaction table, its check | docs/designs/talk-design.html | built | sim/talkhook.js; tools/police/talkhook.mjs | live
TK2 | The road: events and scenes in every voice | docs/designs/talk-design.html | built | sim/talklines/roadA.js, roadB.js | live
TK3 | Dungeons: the ladder, puzzles, others met | docs/designs/talk-design.html | built | sim/talklines/dungeonA.js | live
TK4 | Towns: pursuits, signatures, feasts, yards | docs/designs/talk-design.html | built | sim/talklines/pursuit.js, sigA.js, sigB.js | live
TK5 | The Treasury and the hall | docs/designs/talk-design.html | built | sim/talklines/feastTre.js | live
TK6 | The guild's other heroes' own moments | docs/designs/talk-design.html | built | sim/talklines/guildheroes.js | live
TK7 | Other guilds in person | docs/designs/talk-design.html | built | sim/talklines/m6.js | live
TK-D5 | D5 as changed: far more everyday small talk, fitted to the moment, private | docs/designs/talk-design.html | built | sim/everyday.js ctxOf, fitsNow | live

## The south filled (south-design.html, signed off 17 Nov)

SF1 | The Heartland: ten dungeons, Highmoor's ways in, two hamlets, four sights | docs/designs/south-design.html | built | commits b3d8de4b, 00bd9c2f; sim/hamlets.js | live
SF2 | The coast: seven dungeons, the Sumps' way in, hamlets, the lighthouse and the wreck | docs/designs/south-design.html | built | commit c714ba1d | live
SF3 | The quiet villages: seven dungeons, one hamlet | docs/designs/south-design.html | built | commit c714ba1d | live
SF4 | The Gloamfen and the Cinder Reach | docs/designs/south-design.html | built | commit c714ba1d | live
SF5 | Explorable sights and short-lived dungeons drawn to bare stretches, the road measured | docs/designs/south-design.html | built | commits d3554856, d037f063; tools/police/sights309.mjs | live

## Buildings with character (buildings-design.html, signed off 17 Nov)

BC1 | The Quarter's lights from the first night | docs/designs/buildings-design.html | built | tools/police/lights306.mjs | live
BC2 | The mass grammar | docs/designs/buildings-design.html | built | view/buildart.js masses; tools/police/masses307.mjs | live
BC3 | The great hall outside, five tiers, the clock and bell tower (its bell for a raid and a great win) | docs/designs/buildings-design.html | built | view/buildart.js m.clock; audio/sound.js hall bell | live
BC4 | The great hall inside | docs/designs/buildings-design.html | built | commit ae9aad11; view/hallrooms.js | live
BC5 | The Quarter's rooms, wings and Ward each their own shape | docs/designs/buildings-design.html | built | commit ae9aad11 | live
BC6 | Towns' southern landmarks | docs/designs/buildings-design.html | built | commit ae9aad11 | live
BC7 | Rival halls in the same grammar, laid out their own way | docs/designs/buildings-design.html | built | tools/police/rivallayout306.mjs | live

## Grander late skills and foes (grandeur-design.html, signed off 17 Nov)

GR1 | Stature and the reserved warnings | docs/designs/grandeur-design.html | built | view/stature.js; tools/police/grand308.mjs | live
GR2 | Heroes from level 16 and the paths | docs/designs/grandeur-design.html | built | view/stature.js | live
GR3 | Lieutenants and masters by grade | docs/designs/grandeur-design.html | built | view/stature.js | live
GR4 | The grandest: mythic masters, beasts, giants, the shake | docs/designs/grandeur-design.html | built | view/stature.js; view/foefx.js dangerRim | live
GR5 | Rare and Ascended skills' stature; Ascension's path skills when built | docs/designs/grandeur-design.html | built | rare skills done; the 18 path crowns at Ascension V (src/sim/pathforms.js CROWNS; casts view/spellbook.js cr_*, view/spells.js crownrise; icons with a gold crown) | iq-m5-347

## Ascension from 100 (ascension-design.html, signed off 13 Nov)

AS1 | Ascension's core: ranks from banked XP, marks, titles, the hero page, squads, the summary model | docs/designs/ascension-design.html | built | src/sim/ascension.js (ascHour, rankOf, MARKS, titleOf); run.js perkList, away.js and guild.js startOf carry the marks; skills.js rareMet (Ascended skills at I or the rite); view/hud.js hero page and Heroes list; talk self:asc100, self:ascend, self:ascrank, the topic ascended; tools/police/asc_r9.mjs and its canary | iq-m5-347
AS2 | Each hero's own quest through the epic engine | docs/designs/ascension-design.html | built | src/sim/ownquest.js (drawQuest, ownSpec, registerOwn, squadOwnDay), epic.js kind 'own', view/epicview.js A HERO'S OWN; tools/epicplay.mjs own:<name> | iq-m5-347
AS3 | The founders' four quests by hand | docs/designs/ascension-design.html | built | src/sim/ownquest.js FOUNDER_OWN (each founder's thread, home, ending, words and master by hand; private) | iq-m5-347
ASC-PLAY | Only the Company plays a hero's own quest out (the founders, seats 5 and 6); every other hero settles theirs on their own by the odds | the user, 1 Dec (via the main session) | built | sim/ownquest.js squadOwnDay, OWNQ; epic.js epicOpen (members only) and epicEntries; tip ascOwnPlay; tools/police/asc_r9.mjs | iq-m5-347
AS4 | The far north's part: Steinholt's stones, the Hall of Arms, the rites (Treasury L3 moved here) | docs/designs/ascension-design.html | built | sim/ascension.js takeArms, holdRite, stewardRite; ownquest.js ownDone (g.realm.stones, each stone with where the quest truly ended), view/realmmap.js draws them by Steinholt; the quests end in the Hoarfast and the Skerry Coast; Beyond the Hoarfast's havens (the whalebone shelter, the rune-carvers' last stone, the ship in the ice) a quest's last hearth when begun at rank S in Deepwinter and its thread ends in the Hoarfast (ownquest.js BEYOND, beyondNow, endingOf, latched once begun); talk own_far; tools/police/asc_r9.mjs, OWNFAR= in tools/epicplay.mjs | R9, work-final-a
AS5 | Looks and crowns: three looks by calling and path, 18 path crowns | docs/designs/ascension-design.html | built | the rim of light at I (view/rig.js ascRim), the path's mantle at VII and the calling's crown of light at X, worn in depth with its glow and motes (tools/art/asc_r9.py, page 2 from row 5000; view/gearart.js ascTier, crownGlow); the hero's banner in the great hall at VII and their likeness in the hall of heroes at X (view/walldeco.js wd_ascbanner, wd_asclikeness); 18 crowns at V (sim/pathforms.js CROWNS); docs/shots/r9/ | iq-m5-347
AS6 | Northern finishes at Frostwold and Starfall | docs/designs/ascension-design.html | built | sim/ascension.js FINISH, finishPiece (one affix to its own top, never past; it.finish), the item card's line and a drift off the weapon | iq-m5-347
AS7 | Mythic endings: quest stages in Grades IX and X | docs/designs/ascension-design.html | built | sim/ownquest.js MYTH, MYTH_AT, mythFor: once Grade IX opens (sim/realm.js mythicTop) a quest's last deep and its master are fought in a mythic dungeon of the north by its ending and thread (the Heart of the Ice, the Starwell, the Sky Stair, the Deep Ship, the Heartwood at IX; the World's Edge at X), at that grade and level (sim/epic.js epicDeepOpts reads a stage's own grade); latched once begun; played end to end headless (OWNFAR=9|10 node tools/epicplay.mjs own:<hero>); talk own_far; tools/police/asc_r9.mjs | work-final-a
AS8 | The echo at Ascension X and Dynasty's hooks | docs/designs/ascension-design.html | missing | not in src | after the end (roadmap step 8)

## The finale and the Unending (finale-design.html, signed off 13 Nov)

FN-U1 | The finale cutscene, skip and replay, THE UNENDING page, the start page's spire | docs/designs/finale-design.html | built | src/sim/finale.js, src/view/finale.js, finaleart.js, finalemodels.js; the war's record kept and replayed (sim/ashfall.js A.last.rec); tools/police/finale_r10.mjs; tools/shotsR10.cjs | iq-m5-347
FN-U2 | The tower and the Foot, its keepers, the record stone, the Charter switch | docs/designs/finale-design.html | built | src/sim/unending.js (the tower opens the day after the last mark, the Foot a lasting place, THE UNENDING on the Charter), view/towermap.js, propart.js recordstone, places.js keepers (the Keepers of the Stair's lodge and field hospital); the other guilds' pavilions each its own by the guild's ways in its livery (FN-U6), the guild's own pavilion the Company's lodging | work-final-a
FN-TENT | Every tent in canvas: sagging panels, seams, poles, guy ropes, never stone (camps, fairs, war camps, caravans, the Foot) | the user, 1 Dec (through the main session) | built | src/view/canvaswall.js (wall kind 5), view/citymap.js building (a camp's or fair's walls canvas), view/world.js; tools/police/tents_r10.mjs and its canary | iq-m5-347
FN-U3 | The climb: floors as contracts, budgets, records, time away holding it | docs/designs/finale-design.html | built | src/sim/climb.js (a climb on the epic engine: a floor a contract, a landing every fifth, a warden every tenth, conditions by band, the Keepers carry a wipe to the last landing, records and opened bands), sim/epic.js climbAwayStart (an absence takes the lift down at the next landing, the floor after it kept, main.js beginAway), view/unendingsheet.js (THE UNENDING page), talkbank.js climbing; tools/police/climb_r10.mjs | iq-m5-347
FN-U4 | The Spire, bands one to five | docs/designs/finale-design.html | built | src/sim/climb.js BANDS (the Oathstair, the Belfries, the Hanging Gardens, the Glass Cloisters, the Stormcrown: families, set piece and warden names), sim/towerhaz.js (each band's hazard played), view/towerfx.js (each drawn); the Watchstones, the Hallowed and the Clockwrought and each warden's own form from the user's sheets (R10 U7, sim/monsters.js, sim/climb.js WARDEN_ART); each band's own wall style, floor tone, air and two props (view/towerdress.js, each band's wall built as its own (view/wallart.js built: timber frames, vines, arcades, brass and charts, marble, ribs, ossuary, panes, chains), view/settinglook.js, view/dundress.js, 60 models in view/propart.js, three a band at a person's scale; contact sheets with a townsperson docs/shots/r10/bands-*.png, tools/towerbands.cjs; lairs docs/shots/r10/band-lair-*.png); talk run:tower_* (sim/talkrun.js) | iq-m5-347
FN-U5 | The Roots, bands one to five | docs/designs/finale-design.html | built | src/sim/climb.js BANDS (the Under-Ash, the Root Halls, the Drowned Undercroft, the Bone Orchards, the Lightless Deep), sim/towerhaz.js (ash falls, grasping roots, the tide, bone fruit, the dark that eats light; epic.js BURN.deepdark), view/towerfx.js; the Rootbound, the Hollowborn and the Moonlost and each warden's own form from the user's sheets (R10 U7); each band's own wall style, floor tone, air and two props (view/towerdress.js, each band's wall built as its own (view/wallart.js built: timber frames, vines, arcades, brass and charts, marble, ribs, ossuary, panes, chains), view/settinglook.js, view/dundress.js, 60 models in view/propart.js, three a band at a person's scale; contact sheets with a townsperson docs/shots/r10/bands-*.png, tools/towerbands.cjs; lairs docs/shots/r10/band-lair-*.png); talk run:tower_* (sim/talkrun.js) | iq-m5-347
FN-U6 | Guilds together on the climbs | docs/designs/finale-design.html | built | src/sim/waitroom.js (climb listings: hostClimb, INVITE, three parties at most, never a Nemesis, the short share said; climbRoomDay a great guild's own from two weeks after the tower rose; climbGo, climbSettle; climbWaiting holds the Company at the Foot, sim/trip.js), sim/climb.js (alliesOf: a wing a party on an ordinary floor, every party together in a warden's hall; credit every guild named together; climbSummary; season and all-time records), sim/rivals.js boards spire/roots, view/hud.js ranksSheet SPIRE and ROOTS, view/unendingsheet.js HOST A CLIMB, talk climb_together; tools/police/together_r10.mjs and its canary; the other guilds' pavilions at the Foot each its own by the guild's ways (view/propart.js raidtent, tradetent, buildtent and the great pavilion, view/citymap.js footClimbers tent; livery by view/bannerart.js liveryCloth; sheet docs/shots/r10/foot-pavilions.png, tools/footpavilions.cjs), their heroes about the Foot (view/citymap.js visitors), talk foot_pavilions | work-final-a
FN-R10P | Tower polish: the band's pieces in a warden's hall, the Bone Orchards' ossuary never a checker in low light, the Frozen Heights' and the Shattered Sky's walls built their own way | the main session, 2 Dec | built | view/dundress.js towerPieces (a warden's arena: the band's pieces stood up on its ledge, lifted with it, dressBuildings heave); view/wallart.js ossuary (stacked long bones end-on and lengthwise with rows of skulls, each its own width; gaps a bone's shade), icefall and snowjoint (falls of ice from the coping, snow in the courses, a drift at the foot), breach and cramps (blocks fallen out to the sky, the top broken, iron cramps across joints); view/towerdress.js; the Frozen Heights' floor snow painted (view/settinglook.js snowOf), no square snow decals | work-final-a
FN-U7 | Bands six to ten each way | docs/designs/finale-design.html | built | src/sim/climb.js BANDS (the Frozen Heights, the Orrery, the Shattered Sky, the Sunward Court, the Crown; the Hollow's Lungs, the Furnace Veins, the Mirror Dark, the Moon Cistern, the Heart of the Hollow), WARDEN_ART (19 wardens from the user's sheets t101 to t129, tools/art/r10tower.py on grid7b, laid on page 2 from row 5700, drawn 1:1 by view/rigdata.js NATIVE after R7b's merge); sim/monsters.js the six tower families; sim/towerhaz.js ten hazards played by the five mechanics (`as`); the far reaches pair all ten bands; shots tools/shotsR10tower.cjs, docs/shots/r10/tower-*, review docs/shots/r10/u7-review*; the Other Company the climbing Company's own reflections (sim/run.js mirrorCompany, MIRROR; view/world.js e.mirror: the heroes' own rig and gear, cold and dark, eyes lit, a little taller, each by its seat), shot docs/shots/r10/tower-roots80-*; each band's walls, floor and props (FN-U4, FN-U5); talk run:tower_meet, tower_warden, tower_mirror, tower_hazard | iq-m5-347
FN-U8 | Prestige: titles, trophies, the hall's spire and well-head | docs/designs/finale-design.html | built | src/sim/climb.js TITLES, towerTitles, bestTitles (titles at 10, 25, 50, 75, 100 each way, h.tower), the warden's crest (trophyart.js warden:*), sim/livery.js setMark, markOpen (the star and root-knot marks, bannerart.js toneAt), view/buildart.js the needle spire (hallgrid.js spireMark), propart.js rootwell (rootsMark), realmart.js hallSeat spire, talk tower_title, hud.js and fame.js titles; the tower look on gear (the user, 1 Dec, 1A: climb.js towerLookOpen, setTowerLook, nextTowerLook, it.tlook; gearart.js TOWER_LOOK; itemcard.js LOOK button), the crests' own wall (2A: trophyplace.js class crest, the trophy hall's west wall kept for them, s.crest; tools/police/together_r10.mjs) | iq-m5-347
FN-U9 | The far reaches and the tower's seasons | docs/designs/finale-design.html | built | src/sim/climb.js FAR, farBand (past the tenth band two earlier bands' countries under a new sky or dark, a warden for the pairing, never a pair under a sky twice; bands 6 to 10 still the fifth's until U7's art), floorSeed and CLIMB.seed (sim/epic.js: a floor by the realm, the way, the season and the floor), sim/unending.js the turning's feed line (U.sn, U.snDay), the season's records (seasonBest), talk tower_turned (talkbank.js r10-reaches); tools/police/climb_r10.mjs far reaches and seasons with a canary | iq-m5-347
FN-R10H1 | The tower's floors as round halls, arena-style (the user: "round walls, since it's a tower") | the main session, 1 Dec (R10) | built | src/sim/dungeon.js towerRooms (room 0 round, alcoves through the wall), src/view/towerring.js (one curved coursed wall, far arc a storey and a half, near arc cut low, pierced at the alcoves), src/view/wallart.js ringTile | iq-m5-347
FN-R10H2 | Each band's light, centrepiece and pillar ring in its round hall | the main session, 1 Dec (R10) | built | src/view/towerdress.js amb, src/view/propart.js tc_<band> (20 centrepieces, 5 by 5), src/sim/dungeon.js (stood solid, twelve pillars), src/view/dundress.js towerPieces; shots tools/towerhall.cjs, docs/shots/r10/halls-round.png | iq-m5-347
FN-R10H3 | The tower's dungeon card, a summon crash fixed, the halls a little harder | the main session, 1 Dec (R10) | built | src/view/dungeoncard.js (floor and band's warden), src/sim/run.js kinMinion, TOWER_FOE; tools/police/towerhall_r10.mjs | iq-m5-347

## The Ashfall War (war-design.html, signed off 30 Nov)

AW1 | The reference prompts and the war field before Highmoor | docs/designs/war-design.html | built | origin/work-war-ashfall b241e5ef | live
AW2 | The mass battle: companies, morale, lines, engines, waves | docs/designs/war-design.html | built | origin/work-war-ashfall b241e5ef | live
AW3 | Ashgrave in parts, then the Unbound | docs/designs/war-design.html | built | origin/work-war-ashfall b241e5ef, c9d2d5ae, 939883ad | live
AW4 | Your hand and the watching: council, lull and strike cards, the war's screen, sound, talk | docs/designs/war-design.html | built | origin/work-war-ashfall a636f997, 1d6688df (src/view/warhud.js there) | live
AW5 | Win and loss, rewards, the Hall of Fame, the finale linked in, the checks | docs/designs/war-design.html | built | origin/work-war-ashfall 7b9f7de0; the finale linked in on work-r10-finale (the war the last mark, its record replayed from the Hall of Fame) | iq-m5-345
AW6 | W9: the elder beasts made massive, the lesser a little larger | docs/designs/war-design.html | built | measured 30 Nov: the elder beasts already stand about four times a person's height, the lesser about three, which is W9's "three to four times"; no redraw, accepted on the user's standing word | live
AW-XP | Grades VIII to X a tenth harder with double XP (the user, 30 Nov) | docs/designs/war-design.html | built | origin/work-war-ashfall efb896e5 | live
AW-SYL | Since you left: one line per squad (the user, 30 Nov) | docs/checkpoint.md | built | origin/work-war-ashfall 43c94e9e | live

## Moving the Seat (seat-design.html, signed off 29 Nov)

ST1 | S1 A: three sites the World Builder offers between the old lands and the north | docs/designs/seat-design.html | built | src/sim/newseat.js SEAT_SITES, siteHours; view/treasury2sheet.js seatBlocks | iq-m5-346
ST2 | S2 A: about two seasons of masons' work | docs/designs/seat-design.html | built | src/sim/newseat.js SEAT.days 56, workDay (winter .7, porters 1.15) | iq-m5-346
ST3 | S3 A: the dearest item, a fifth up front then monthly | docs/designs/seat-design.html | built | src/sim/newseat.js moveCost (two seasons' income, never under trePrice), beginMove, moveDay | iq-m5-346
ST4 | S4 A: rooms work at the new seat as each is raised | docs/designs/seat-design.html | built | src/sim/newseat.js S.raised in the queue's order, told in the feed; the rooms' effects do not depend on where the seat stands, so a room raised there works there as told | iq-m5-346
ST5 | S5 A: the vault's convoy may be raided; winter slows the masons | docs/designs/seat-design.html | built | src/sim/newseat.js moveHour (a Rival or Nemesis, squads on guard and the Company at home), workDay | iq-m5-346
ST6 | S6 A: once only; the old seat a chapter house | docs/designs/seat-design.html | built | src/sim/newseat.js moveWhy, applySeat ('oldseat'), sim/chapter.js; tools/police/seat.mjs | iq-m5-346
ST7 | The new seat laid out its own way: mirrored by its ground (the Slowwater's river side, the Kingsneck's open side; the Weald's clearing kept), its own ground round the wall, every reader of the plan's places through one transform | the main session, 30 Nov | built | src/sim/hallgrid.js qmx, opts.mirror, seatGrounds; src/view/hallmap.js rounds, memorialPlot, doorPost; view/quarterlights.js, view/estate.js; tools/police/seat.mjs mirrorFaults and its canary | iq-m5-346
ST-RULE | A standing rule in CLAUDE.md and an entry in tools/police/rules.mjs | docs/designs/seat-design.html | built | CLAUDE.md Moving the Seat; rules.mjs moving-seat | iq-m5-346

## The phoenix (phoenix-design.html, signed off 26 Nov)

PX1 | P1 C to P12: Emberlings, the grown bird, the Undying Flame, the nest, rivals and memory, the Eyrie, prizes, trophy, talk | docs/designs/phoenix-design.html | built | sim/phoenix.js, sim/phoenixdown.js, sim/phoenixtalk.js; tools/police/phoenix337.mjs | live
PX-NEST | Its nest moves to the Shatter once the Shatter exists | docs/designs/phoenix-design.html | built | sim/phoenix.js SHATTER, homesOf | live
PX-FX | The moves' own drawings; the bird's own light and lift in its dive | docs/designs/phoenix-design.html | built | Ash Wings, Ember Dive, Firestorm (ashring, emberfall, featherfall) and now the Heat Haze, the pyre, the rising and the Emberling's flare (heathaze, pyrefall, phxrise, emberflare in view/foefx.js FOE_FX), the haze and pyre drawn while they hold (foefx.js phoenixState), the moves' and the trophy brazier's light (view/world.js PHX_LIGHT), embers off the mounted head, the brazier's glow through fxbudget; tools/police/phoenix337.mjs phxDraws and its canary | iq-m5-347

## The Party Finder (party-finder.md and .html, signed off 11 Nov)

PF1 | The queue and the run in the rules | docs/designs/party-finder.md | built | sim/finder.js; tools/police/finder.mjs | live
PF2 | The wall's asks and offers | docs/designs/party-finder.md | built | sim/wall.js pf_* | live
PF3 | The screens: HEROES › FINDER | docs/designs/party-finder.html | built | view/findersheet.js | live
PF4 | Watching, and met inside | docs/designs/party-finder.md | built | sim/meet.js planMeet | live
PF5 | The Company's rule (F1 as amended) and the long road | docs/designs/party-finder.md | built | sim/finder.js canCarryOn; sim/rejoin.js | live

## Godhand grows (guild-growth.md, signed off 7 Nov)

GG1 | The roster and the lodgings in the rules | docs/designs/guild-growth.md | built | sim/hall.js BEDS, LODGINGS | live
GG2 | Squads at scale under captains | docs/designs/guild-growth.md | built | sim/muster.js; view/mustersheet.js | live
GG3 | Five tiers for every room | docs/designs/guild-growth.md | built | sim/hall.js TIER_FX; tools/police/guild218.mjs | live
GG4 | The look: lodgings drawn, the Garrison Ward | docs/designs/guild-growth.md | built | sim/hallgrid.js WARD | live
GG5 | Rivals of five to eighty, warbands, the Steward and wardens as a defence party | docs/designs/guild-growth.md | built | sim/vault.js warbandSize, wardensAt | live

## The M5 designs (m5-designs.md, signed off 8 Nov)

M5D-1 | New boss mechanics by grade | docs/designs/m5-designs.md | built | sim/bossmech.js | live
M5D-2 | Stress and earned traits | docs/designs/m5-designs.md | built | sim/stress.js | live
M5D-3 | Collections: five books, the shared cap | docs/designs/m5-designs.md | built | sim/collections.js, deeds.js, fame.js | live
M5D-4 | The Heat dial | docs/designs/m5-designs.md | built | sim/heat.js | live
M5D-5 | Daily and weekly commissions | docs/designs/m5-designs.md | built | sim/commissions.js | live
M5D-6 | Dungeons that fill again | docs/designs/m5-designs.md | built | sim/refill.js | live
M5D-7 | Rumours sometimes wrong | docs/designs/m5-designs.md | built | sim/tales.js | live

## Epic journeys (epic-quests.md, signed off 3 Nov)

EP1 | E1 to E5: the engine, treks, the new country, foes and puzzles, the pilot | docs/designs/epic-quests.md | built | sim/epic.js; tools/police/epics.mjs | live
EP2 | E6: the Bell on Whitecrown, the Greenway to Larkspire, the Lost Caravan | docs/designs/epic-quests.md | built | sim/epic.js EPICS; sim/makers.js | live
EP3 | E7: the story's epics on top of Acts III to V (7B) | docs/designs/epic-quests.md | built | sim/arcs.js EPS | live
EP4 | E8: the checks and the long road with and without | docs/designs/epic-quests.md | built | tools/epicroad219.mjs | live

## Battle AI (battle-ai.md, signed off 7 Nov)

BA1 | Build 1: the plan and who to hit | docs/designs/battle-ai.md | built | sim/tactics.js heroPlan | live
BA2 | Build 2: the ground | docs/designs/battle-ai.md | built | sim/tactics.js doorPlan | live
BA3 | Build 3: timing and leaders | docs/designs/battle-ai.md | built | sim/tactics.js skillOrder, masterCall | live
BA4 | Build 4: the band and time away | docs/designs/battle-ai.md | built | sim/away.js CAL | live

## Finding your way (ui-redesign.md, signed off 7 Nov) and the menus made clear (25 Nov)

UI1 | One way out, the X gone, titles as paths | docs/designs/ui-redesign.md | built | view/sheets.js; tools/police/reach.mjs | live
UI2 | The tab bar COMPANY · HEROES · MAP · HALL · GUILD | docs/designs/ui-redesign.md | built | view/hud.js drawNav | live
UI3 | One place for each thing: tiles, one quest book | docs/designs/ui-redesign.md | built | view/sheets.js GUILD_TILES | live
UI4 | What waits, and shortcuts | docs/designs/ui-redesign.md | built | view/waits.js | live
MN1 | The menus made clear (M1 to M7), the handbook revamped, the Guild screen grouped | docs/checkpoint.md | built | view/nextstop.js, gearlists.js, guildlists.js, charterparts.js, trelists.js, svclists.js, finderlists.js | live

## The history audit (history-audit.html, signed off 11 Nov)

HA1 | Recommendations 1 to 13: main green, the comment lint, the watchdogs, round trips, worst-case UI, one formatter, talk coverage, words that fit, anti-flicker, honest checks, the pace guard, the tiers | docs/designs/history-audit.html | built | tools/police/known.mjs, commentlint.mjs, watch.mjs, uiguard215.mjs, numbers215.mjs, pace.mjs; tools/checks.mjs | live
HA2 | 14: savecompat back after the wipe | docs/designs/history-audit.html | built | tools/savecompat.mjs | live
HA3 | 15: time away by the server clock, CHOOSE AFFIX, no flat sprite | docs/designs/history-audit.html | built | net/servertime.js; view/fitsheet.js; tools/police/flat216.mjs | live
HA4 | 16: a read at each stair | docs/designs/history-audit.html | built | sim/run.js stairRead | live
HA5 | 17 and 18: the waiting questions and the partial pieces | docs/designs/history-audit.html | built | sim/militiabell.js, roadtales.js, refill.js NEWS | live

## More great beasts (beasts-more.html, signed off 2 Dec, all as recommended)

BM1 | Four new lesser beasts at rank D: the Gallows Drake, Old Bruin, the Ironshell, Mother Loom, each its retinue, trophy and prize | docs/designs/beasts-more.html | built | sim/beastdata.js KINDS, PRIZES, RETINUE; sim/run.js SCENE_FOE rt_crow, rt_cockdrake, rt_cub, rt_hatch, rt_spiderling; view/trophyart.js beast:drake, beast:bear, beast:turtle, beast:spider | work-final-a
BM2 | New moves: Carrion Cloud, Shell Up, Web Snare; Den Roar and Hatch the Brood as calls | docs/designs/beasts-more.html | built | sim/beastfight.js MOVES carrion, shellup, websnare, denroar, brood, SHELL, shellK; sim/run.js zoneStep (web, rot cleansed by a healer), cageStep (a web holds, never crushes); view/world.js web drawn | work-final-a
BM3 | The river ford battlefield (bf_ford), spoor models for each new kind, Mother Loom's fields strung with web | docs/designs/beasts-more.html | built | sim/battlefield.js bf_ford, SPOOR, d.shallow; sim/run.js moveToward; view/propart.js gibbetroost, denmouth, clawtrunk, eggclutch, shellscrape, cocoons | work-final-a
BM4 | Art from the user's pair sheets, front and back, and the prizes' icons, on atlas page 2 | docs/designs/beasts-more.html | built | tools/art/beasts354.py; assets/atlas2.png | work-final-a
BM5 | Several roaming at once: 2 from rank D, 3 from B, 4 from A and S; never two in a region or of a kind; each place its own clock; never two arrivals within 7 days | docs/designs/beasts-more.html | built | sim/beasts.js BEAST.slots, slotsFor, heldRegions, beastsDay B.due, spawn, roamDay; beastFaults | work-final-a
BM6 | One card at a time, the nearest; the rest on the HUNTS board | docs/designs/beasts-more.html | built | sim/beasts.js beastsHour (nearest within reach); sim/hunts.js huntTargets | work-final-a
BM7 | Harm trimmed by count, beast renown for two kills a fortnight, at most two rival hunts at once | docs/designs/beasts-more.html | built | sim/beasts.js BEAST.harm, fame, rivals; beastShare B.fame; rivalDay | work-final-a
BM8 | Talk for the new beasts and for several roaming; the beasts check and a canary | docs/designs/beasts-more.html | built | sim/talkbank.js beast_four, beasts_many, FEATURES beasts-more; tools/police/beasts277.mjs sim, canaryMany | work-final-a

## Queues and promises outside the designs (checkpoint.md, CLAUDE.md, m5-living.md, open-items.md)

AL1 | Alastair, Jasmine and Jovane at the Quarter | CLAUDE.md | built | sim/alastair.js; tools/police/alastair321.mjs | live
AL2 | Alastair in battle: joins every major battle, said beforehand, foes scaled | CLAUDE.md | built | src/sim/emeritus.js (joins, words, EMB.foe); vault.js startRaid, beasts.js huntBegin/giantBegin, guildraid.js graidOpts, warband.js raidInputs, ashfall.js warInputs and answerAsh (war.js warHero, newWar EMB.foe.war host 1.3 Ashgrave 1.22: 11 of 16 won with and without him), view/warhud.js marchCard; view/emeritusfx.js; tools/police/emeritus.mjs | iq-m5-346
AL3 | His level ten above Brann's, his words to Brann, the family's hiding in the raid replay | docs/m5-living.md | built | sim/emeritus.js emLevel, EM_TALK (run.js emSay); the family in the house in a raid since iq-m5-321 | iq-m5-346
AL-RET | A retinue for every great beast fight and for raiders, bigger with him | docs/m5-living.md | built | sim/beastdata.js RETINUE, retinueFoes, RET_K; sim/vault.js raidRetinue; tools/police/emeritus.mjs | iq-m5-346
FM1 | The founders' signature moments (Wren, Odrin, Brynja, Brann), growing at 40 and 80 | docs/checkpoint.md | built | src/sim/founders.js, src/view/founderfx.js, src/view/mira.js, tools/police/founders.mjs; at-level wins with the moments and FM_FOE: Grades II 23/24, IV 23/24, VI 22/24 | iq-m5-346
CQ4a | MOVE TO SQUAD | docs/checkpoint.md | built | sim/squads.js moveToSquad | live
CQ4b | Heroes in no squad given jobs by the Steward by the Charter, the player's pick kept | docs/checkpoint.md | built | sim/squads.js stewardJobs, FREE_JOBS, FREE_CAP (h.dutyBy, h.dutyYou from hud.js); talk free_hands; tools/police/r3.mjs and its canary | iq-m5-346
CQ4c | SAVE FOR THE COMPANY on a hero's page | docs/checkpoint.md | built | sim/company.js saveForCompany, stewardSeat; loans.js lendable; finder.js finderWhy; hud.js hero page chip; tip saveFor; tools/police/r3.mjs | iq-m5-346
CQ5 | Chapter houses redesigned: grey stone with each city's touch, furnished rooms, their own people, three stages by rank | docs/checkpoint.md | built | sim/chapter.js CHAPTER_STAGE, chapterStage, CHAPTER_PEOPLE, chapterMend (the old seat at III); view/buildart.js g_chapter, CHAPTER_TOUCH; world/works.js chapterYard; view/citymap.js furnish and its people; talk chapter_here; tools/police/r3.mjs world, its canary; tools/chapter.cjs, docs/shots/chapter-r3/ | iq-m5-346
CQ3k | Why six lose Karrowdeep's first deep where four and five win | docs/checkpoint.md | built | three causes fixed at the root: the masters grew by size^1.75 in health and harm against a party grown by its size (PARTY_TUNE boss and bossDmg 1.2, foes hp 1.3 and dmg 1.15), a master's own mending a share of that pool (run.js mendK, sim/bossmech.js), the Steward reading a six as near twice four at the door and stairs (run.js sizeRead); five's second-healer charge .85 to .25; at-level Grade IV wins five and six 16 to 18 of 24 (were 4 to 7 of 12); the knight six clears Karrowdeep unbeaten; known.json entry struck; tools/police/epics.mjs sizeFaults and its canary | iq-m5-347
VS1 | The visual sweep of every surface (13 Nov) | CLAUDE.md | built | every surface in real shots (tools/sweep7.cjs towns at day and night, the Quarter, camps, bosses and the realm map in R7; dungeons by style tools/dunshots330.cjs, road scenes in every country tools/sceneshots146.cjs, 2 Dec), each fault fixed at its cause with a check in tools/police/sweep7.mjs: nobody inside furniture, nobody warmed in a fire, bosses and mobs in 3D (its atlas read mended: it had read no pixel), names over a huddle (view/world.js stackNames), a scene's edge in its country (view/world.js the margin over the fill, view/margin.js the Reach's grit); before and after in docs/shots/sweep/ | work-final-b
SQ1 | Squires follow their masters inside dungeons (17 Nov) | CLAUDE.md | built | view/world.js squiresFor in dungeons | live
RM1 | A reduce-motion setting | docs/open-items.md | dropped | the user, 17 Nov: "reduce motion will never be a thing" | none
WV1 | The final weave audit (asks the user first) | CLAUDE.md | missing | waits on the roadmap's end | weave audit (roadmap step 7)
TR1 | Treasury I and II, every item but P3 | CLAUDE.md | built | sim/treasury.js TRE_ITEMS | live
TR-P3 | Bounties | CLAUDE.md | dropped | not approved (29 Oct) | none
TR-L1 | L1 pensions and heirs | CLAUDE.md | missing | not in src | after the end (roadmap step 8)
TR-L2 | L2 the new realm's founding fund | CLAUDE.md | missing | not in src | after the end (roadmap step 8)
TR-L3 | L3 Ascension rites (moved into Ascension) | docs/designs/ascension-design.html | built | sim/ascension.js holdRite, ritePrice (Treasury item rites, Build Purse, looks only) | iq-m5-347
TR-K2 | K2 expeditions | CLAUDE.md | missing | not in src | after the end (roadmap step 8)
DY1 | Dynasty, gentle | CLAUDE.md | missing | not in src | after the end (roadmap step 8)
NR1 | The new realm, a new continent (design first) | CLAUDE.md | missing | not in src | after the end (roadmap step 8)
CH-SQ | Chapter-house squads (round 6: after M6) | CLAUDE.md | missing | not in src | after the end (roadmap step 8)
HD1 | The Hollow Descent | CLAUDE.md | dropped | replaced by the Unending (the user, 13 Nov) | none
NOT1 | Share cards, tavern birthdays, the seed after a run, paired arcs | CLAUDE.md | dropped | the user, 11 Nov: not wanted | none

## Rules ledger entries out of date (tools/police/rules.mjs)

These `todo` and `gap` notes say work is unbuilt that is now built: early-ideas (adapt, Rifts, guild raids, mythic all built),
m6-sooner (M6.4 to M6.6 built), ashfall-war (built on work-war-ashfall), phoenix (art built in work-350), guild-grow (G3 to
G5 built), collections (the Roll built in G3), epics (E6 to E8 built). Left as they are; to be refreshed with the next
release that touches them.
GRANDCAMP | Grand dungeons' camp followers: the Company's squires and two guards wait at the floor's way in by day, come up through cleared rooms to the night's camp, never in a fight; the guards keep the night's watch on rounds so every hero sleeps through, and shout the camp awake; a grander camp (shelter, spit, weapon rack, mending bench, bedrolls in a row); talk for it | the user, 1 Dec, main session | built | src/view/grandcamp.js, src/sim/followtalk.js, talkrun.js gc_stay/gc_catch/gc_camp, tools/police/grandcamp.mjs | iq-m5-347
BEAST-KINDS | Three or four more lesser great beasts at rank D, each its own look, moves, battlefield and trophy | docs/designs/beasts-more.html | missing | signed off 2 Dec, all A; building on work-final-a | R10d
BEAST-MANY | More than one great beast roaming at a time, growing with rank | docs/designs/beasts-more.html | missing | signed off 2 Dec, all A; building on work-final-a | R10d
BOSS-PHASES | Boss phases that matter: turns at set marks with a cast, a stance by family, the plan answering, the mechanics folded in, a turn for beasts and giants | docs/designs/boss-phases.html | missing | signed off 2 Dec, all A; building on work-final-c | R10c
