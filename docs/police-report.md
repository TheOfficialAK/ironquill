# Audit & Logic Policing Engine: report

Build `iq-m5-268`, 2026-11-12 01:47 UTC, 138 s. Layers: world (quick). 37 checks.

**1 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 63 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **world (iq-m5-145)** · The Cinder Reach's stalls are no longer in its own darker cloths.  
  _check:_ world:Cinderhold's industry (iq-m5-145)  
  _where:_ src/view/propart.js

## Notes

- **building site** · Rooms painted at every stage and tier: 15; pictures 379.  
  _check:_ world:building sites: every stage drawn for every room and tier  
  _where:_ src/view/buildart.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 11, fords 7, bridges being mended 7 and mended 7 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 22 laid out, 22267 things placed (10341 sprites drawn as their 3D models, 11926 as lit sprites, of which 2766 indoors, 473 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 39513 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 6 laid out, 8473 things placed (2265 sprites drawn as their 3D models, 6208 as lit sprites, of which 430 indoors, 6 cramped by the catalogue's reasons, 0 lying low on the ground), 6839 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 15 laid out, 1545 things placed (221 sprites drawn as their 3D models, 1277 as lit sprites, of which 117 indoors, 9 searched by the catalogue's reasons, 0 lying low on the ground), 221 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 46 laid out, 5206 things placed (985 sprites drawn as their 3D models, 4221 as lit sprites, of which 2486 woods by the catalogue's reasons, 0 lying low on the ground), 1560 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 2 laid out, 326 things placed (52 sprites drawn as their 3D models, 274 as lit sprites, of which 161 woods by the catalogue's reasons, 0 lying low on the ground), 78 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 2 laid out, 548 things placed (82 sprites drawn as their 3D models, 466 as lit sprites, of which 219 woods by the catalogue's reasons, 0 lying low on the ground), 98 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 2289 pieces of country in 12 chunks baked, 2032 casting their shadow, 0 with their own baked in, 257 field bounds lit as built, 0 under 5 px lying in the grass; 42 draws of the living layer read, each with its shadow.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ view/realmmap.js
- **follow-ups** · A giant's places: 12 floors, 818 pieces at 1.45 times a person's.  
  _check:_ world:a giant's furniture in the Howe  
  _where:_ src/world/rules.js GIANT_SCALE
- **furniture in use** · 15570 pieces people use in five towns, the Quarter and a camp; 14095 (91%) with a free side, its user turned to it; 119 kinds; 18080 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **gathering** · 7 places built: 41 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **grand** · Grand floors built: 118 at 22 great places (four and six); corridors carved wide 2799; barriers across them 134; chasms with their bridges 95; set pieces 218; rooms of other shapes 1283.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **lair** · Floors built: 220; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **outskirts** · Round the towns: Fenwick withyfence 35, peatbank 5, peatstack 6; Ashby spoilheap 10, rails 2, f_orecart 3, fallenframe 1, slagheap 4, oldadit 1. Past the scenes' edges: fen road 7, ash road 6.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **puzzles** · Floors built: 234; with puzzles 234; secret rooms 167; chasms 112; side wings 181.  
  _check:_ world:sprawling floors  
  _where:_ src/sim/sprawl.js
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **realm map** · Thawmoot: 99 chunks; eeltrap 53, game:deer 19, game:hare 49, game:heron 32, hedge 1337, mill 15, peat:cut 23, peat:stack 35, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 702, wattle 31, well 7, withy 122, work:adit 10, work:frame 8, work:pit 15, work:rails 39, work:scrub 76, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.5% (0.5% before iq-m5-209, 1.4% without the pass), cinder 4.9% (7.6% before iq-m5-209, 9.2% without the pass), heartland 4.3% (2.6% before iq-m5-209, 6.1% without the pass), vellmarch 3.8% (3.8% before iq-m5-209, 4.3% without the pass), gloamfen 0.9% (1.0% before iq-m5-209, 1.0% without the pass); Heartland hedge pieces 1276 (2231 before); placing 59 ms a chunk (58 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **the water lapping** · The realm map: 543 lap points on its rivers and lakes over the chunks looked at; 9 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 312868 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **world** · places' own looks: 17 lasting places in 9 styles, every set of looks its own; 32 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-268)
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · Dungeon dressing (view only): 30 floors, 91 flat pieces and 11.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · Standing dressing by the room's kind (iq-m5-209): 84 floors, 1128 rooms, 0.77 standing pieces a room (10.3 a floor), 60% of rooms bare; 2.2 ms a floor (worst 5), 37 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · Highmoor (capital): a great city 352 cells across, 538 buildings in its quarters (craft 66, mid 188, merchant 78, noble 74, poor 82, old 8, suburb 15); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 15 suburban houses.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 232 cells across, 242 buildings in its quarters (sailor 42, merchant 25, mid 74, noble 25, poor 60); squares: market; landmarks: shipyard, lighthouse.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 212 cells across, 206 buildings in its quarters (craft 14, miner 48, mid 87, poor 48); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Checked 90 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (18% of the ground taken), 8 towns (17% of the ground taken).  
  _check:_ world:places as built  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 17 lasting places.  
  _check:_ world:places as built  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _check:_ world:places as built  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater: the Grey runs along the town's south edge on the realm map as in the town (54 from its middle), under 1 bridge.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · Cinderhold: the Sallow runs down through the town east of its square on the realm map as in the town, under 3 bridges.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · Reedmarsh: a town on stilts over the fen, the Sallow through it on the map.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Coldwater: the Grey runs along the town's south edge on the realm map as in the town (32 from its middle), under 1 bridge.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · The realm's roads cross its rivers at 6 places, every one out in the country, clear of the towns' own bridges.  
  _check:_ world:places as built  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 2 buildings and 5 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 3 buildings and 10 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _check:_ world:works, repair, seasons  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _check:_ world:realm map scale  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 5 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 13 houses, 10 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 13 houses, 8 of them for the households whose houses were bought for the guild's works in the core; 12 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 5 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 5 places built with every building heroes use; 19 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _check:_ world:places grow  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 137729 drop pixels drawn, none over a room's inside.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 ().  
  _check:_ world:the World Builder's bar for every town  
  _where:_ tools/police/towns86.mjs
- **world** · 793 older journeys compared with the build before the band: every one unchanged (hours, fares and legs).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northhours.mjs
- **world** · Cragfoot: 20 buildings (inn, tradepost, stables, shrine, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Fernhythe: 17 buildings (inn, tradepost, shrine, apothecary, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Larkspire: 57 buildings, 12 giant trees, 5 tree-halls, 23 walkway spans, 40 lantern posts, 1 falls.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · 30 new models in four facings: stormhut 2.24 people; shieling 1.60 people; ropebridge 0.96 people; chainpath 1.44 people; bellframe 1.76 people; minepillar 5.76 people; lampniche 1.32 people; oreboat 0.57 people; bellows 2.60 people; treehall 4.16 people; walkway 2.48 people; lanternpost 1.95 people; cairn 0.86 people; gianttree 30.48 people.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northmodels.mjs

## Timings

**The slowest ten:** world:the realm map's open country filled (iq-m5-195) 37.7 s; world:places as built 10.6 s; world:the new country (iq-m5-187) 9.4 s; world:places grow 9.2 s; world:grand floors as built 6.8 s; world:weather: steady, indoors, seasons 6.7 s; world:scale against a person 6.6 s; world:no flat sprite on any surface (iq-m5-216) 5.8 s; world:works, repair, seasons 5.6 s; world:building sites: every stage drawn for every room and tier 5.2 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| world:signature buildings | 4.7 | 60 | 0 |
| world:the scenes' maps | 0.1 | 60 | 0 |
| world:the second batch's buildings | 3.5 | 60 | 0 |
| world:the third batch's buildings | 0.1 | 60 | 0 |
| world:sprawling floors | 2.1 | 60 | 1 |
| world:each place's own looks (iq-m5-268) | 0.4 | 60 | 1 |
| world:catalogue and art | 0.2 | 60 | 0 |
| world:scale against a person | 6.6 | 60 | 1 |
| world:tables at the belt (iq-m5-195) | 0.2 | 60 | 1 |
| world:dungeon dressing, view only (iq-m5-195) | 0.5 | 60 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 1.7 | 60 | 1 |
| world:places as built | 10.6 | 60 | 15 |
| world:works, repair, seasons | 5.6 | 60 | 4 |
| world:realm map scale | 0.1 | 60 | 1 |
| world:realm map crossings and placement | 0.2 | 60 | 1 |
| world:scene crossings and the water | 0.6 | 60 | 1 |
| world:realm map seasons, night and scatter | 0.0 | 60 | 1 |
| world:the realm map's open country filled (iq-m5-195) | 37.7 | 60 | 1 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 0.3 | 60 | 1 |
| world:Cinderhold's industry (iq-m5-145) | 0.5 | 60 | 1 |
| world:places grow | 9.2 | 60 | 5 |
| world:offers kept, rain outside, lodging | 3.3 | 60 | 3 |
| world:gathering places bigger | 1.9 | 60 | 1 |
| world:the World Builder's bar for every town | 2.5 | 60 | 1 |
| world:weather: steady, indoors, seasons | 6.7 | 60 | 3 |
| world:the new country (iq-m5-187) | 9.4 | 60 | 5 |
| world:fire on its source | 0.0 | 60 | 1 |
| world:furniture in use: a free side, never drawn over its user | 2.9 | 60 | 1 |
| world:building sites: every stage drawn for every room and tier | 5.2 | 60 | 1 |
| world:grand floors as built | 6.8 | 60 | 1 |
| world:the lair at the end of the way | 4.5 | 60 | 1 |
| world:shops bigger and fitted out, the waterside | 2.5 | 60 | 0 |
| world:the water's edge in towns | 0.6 | 60 | 0 |
| world:the lap at soft banks and on the realm map | 0.4 | 60 | 1 |
| world:a giant's furniture in the Howe | 0.2 | 60 | 1 |
| world:no flat sprite on any surface (iq-m5-216) | 5.8 | 60 | 7 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.0 | 60 | 0 |

