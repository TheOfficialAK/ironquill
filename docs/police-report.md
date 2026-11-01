# Audit & Logic Policing Engine: report

<<<<<<< HEAD
Build `iq-m5-066`, 2026-11-01 03:56 UTC, 447 s. Layers: sim, live.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 41 notes · 0 proposals (what to build or change next).

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 3 forward camps, 31 couriers and walkers home, couriers and camps 1.5% of income.  
=======
Build `iq-m5-064`, 2026-11-01 02:55 UTC, 1568 s. Layers: static, data, sim, world, live, advise, tools.

**1 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 105 notes · 6 proposals (what to build or change next).

## Errors

- **world** · The Undercroft of Old Varn was cleared but is still on the map more than a day later.  
  _where:_ seed 6203, day 12 12:00

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 5 forward camps, 39 couriers and walkers home, couriers and camps 2.1% of income.  
>>>>>>> origin/main
  _where:_ tools/police/bases.mjs
- **batch two** · 10 long stays in Greywater (about 50 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 10 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 10 long stays in each lasting place: courtday 28, launch 11, anviltrial 3, saga 3, stiltraces 18, regatta 0, barrowwatch 34, colt 10, wisps 33, clamp 34, flock 25, lifeboat 16; renown over all those stays, by place: town 82, highmoor 316, saltmere 45, cinderhold 20, hrimgard 147, reedmarsh 20, millbrook 96, thornby 194, fenwick 58, ashby 96, coldwater 306, gullhaven 309.  
  _where:_ src/sim/pastimes.js
- **deep seam** · 16 stays in Cinderhold: 10 shifts, 3 breakthroughs (a breach, an old tunnel, an ore pocket).  
  _where:_ src/sim/placescenes.js
<<<<<<< HEAD
- **dialogue** · A cleric's line is 81 letters long for a bubble: "Bless that Bone-charm Quiver, Corwin. And the one who wears ..." (seen 3 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: no founders
- **dialogue** · A ranger's line is 98 letters long for a bubble: "Is that the Helm of Hollowmere? Gerrit, I take back everythi..." (seen 3 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: two knights
- **dialogue** · A mage's line is 84 letters long for a bubble: "I have read about the Gauntlets of Hollowmere. I did not exp..." (seen 2 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **gear** · 3 guilds, 24 days: 152 pieces worn by the player's hand, 66 kept for a hero, 34 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **household** · 4 guilds, 30 days: 48 helpers taken on, 17 pieces bought in person away from the hall, the pack held at most 27 pieces, 11 lost or left behind.  
  _where:_ tools/police/household.mjs
- **kings lists** · Highmoor: 12 bouts in 16 stays, 9 won.  
=======
- **dialogue** · A ranger's line is 98 letters long for a bubble: "Is that the Helm of Hollowmere? Gerrit, I take back everythi..." (seen 4 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: two knights
- **dialogue** · A cleric's line is 84 letters long for a bubble: "The Gloam Buckler suits you, Halvard. Everything suits you! ..."  
  _where:_ contract at Ashfen Barrows (grade 3), party: two knights
- **dialogue** · A knight's line is 88 letters long for a bubble: "Here, the light was with you today, Halvard. The Grave Token..."  
  _where:_ contract at Ashfen Barrows (grade 3), party: two knights
- **dialogue** · A mage's line is 83 letters long for a bubble: "Ah, the Sexton's Helm. Respectable workmanship, Brann. Late ..." (seen 2 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **gear** · 3 guilds, 24 days: 163 pieces worn by the player's hand, 75 kept for a hero, 29 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **handbook** · The handbook maps "gear swaps", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kept pieces", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "field dressings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mending draughts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "friendly telegraphs", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "tracked quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the purpose of a visit", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **household** · 4 guilds, 30 days: 48 helpers taken on, 14 pieces bought in person away from the hall, the pack held at most 24 pieces, 0 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 926 tips say how to get, use or complete their thing (42 only describe); 45 handbook pages, 105 features each with a page; 959 tips lead to their page.  
  _where:_ src/view/tips.js
- **kings lists** · Highmoor: 12 bouts in 16 stays, 8 won.  
>>>>>>> origin/main
  _where:_ src/sim/placescenes.js
- **legends** · Cinderhold: its legend heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Hrimgard: its legends heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Highmoor: its legends heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Reedmarsh: its legends heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Coldwater: its legend heard; looked into.  
  _where:_ src/sim/legends.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
<<<<<<< HEAD
=======
- **long road** · rank E on day 12 (0 real days), rank D on day 172 (3 real days), lv20 on day 182 (4 real days), rank C on day 402 (8 real days), lv40 on day 519 (10 real days), rank B on day 863 (17 real days), lv60 on day 1166 (23 real days); at day 1500: rank B, renown 147,492, top level 63, gold 14,777.  
  _where:_ seed 4100, 1500 days, no player input
>>>>>>> origin/main
- **place first** · Greywater: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 20% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 19% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 32% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
<<<<<<< HEAD
- **puzzles** · Contracts played: 24; puzzles solved 93, forced 5, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · 2 guilds, 30 days: 5 quests tracked, 5 worked; 1068 posts on the wall (17.8 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 9 opened (escort 2, rescue 3, lair 4), 5 done, 5 people home again.  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 32; the aim met in 29.  
  _where:_ src/sim/questrun.js
- **straggle** · Contracts watched: 40; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 6 s; regrouped by the last resort: 0.  
  _where:_ src/sim/run.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,542, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,204, monument 96,375, wings 83,314, estates 62,632, livery 21,555, trainer 6,736, squire 1,180, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 33,121, rebuild 16,215, chapter 50,548, games 34,151, village 525,426, roads 79,034, monument 53,890, wings 172,371, estates 242,646, livery 94,308; works 6 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 20.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 183,165, scar 5,927, auction 165,933, trainer 29,638, squire 4,304, scholars 81,912; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
=======
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · Floors built: 162; with puzzles 162; secret rooms 122; chasms 73; side wings 111.  
  _where:_ src/sim/sprawl.js
- **puzzles** · Contracts played: 24; puzzles solved 82, forced 2, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · Scenes with a closing: 55; the wall builds from 389 parts.  
  _where:_ src/sim/scene.js
- **quests** · 2 guilds, 30 days: 3 quests tracked, 3 worked; 1074 posts on the wall (17.9 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 10 opened (escort 2, rescue 4, lair 4), 6 done, 5 people home again.  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 32; the aim met in 31.  
  _where:_ src/sim/questrun.js
- **relics** · Realm 4100, day 4500: the guild holds 25 relics (8 podiums), rivals 5; free on the road 5, for the dealers 5; in the last 1,500 days the guild came by 4 and the auction offered 24.  
  _where:_ tools/relicsupply.mjs
- **relics** · Realm 5200, day 4500: the guild holds 23 relics (8 podiums), rivals 3; free on the road 7, for the dealers 7; in the last 1,500 days the guild came by 3 and the auction offered 26.  
  _where:_ tools/relicsupply.mjs
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **straggle** · Contracts watched: 40; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 10 s; regrouped by the last resort: 0.  
  _where:_ src/sim/run.js
- **tooltips** · 968 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,151, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,052, monument 96,375, wings 83,077, estates 62,470, livery 21,555, trainer 6,736, squire 1,088, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 33,796, rebuild 16,184, chapter 95,430, games 35,018, village 525,426, roads 63,532, monument 53,890, wings 177,055, estates 242,938, livery 94,308; works 8 finished; chapter houses 2; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 183,165, auction 174,431, trainer 43,110, squire 4,000, scholars 74,368; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
>>>>>>> origin/main
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 11,886, ventures 33,626; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 11,886 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
<<<<<<< HEAD
=======
- **treasury** · The long road, days 2100 to 2600: 4,436 gold a day in, 4,245 out, of which the Treasury 1,087; gold grew 191 a day to 115,719; the Treasury took 85% of what would have been banked. Rank A, renown 343,532.  
  _where:_ seed 4100, 2600 days
- **world** · Grandeur: the capital 340 cells across with 526 buildings, its tallest 334 px (11.5 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 340 cells across, 526 buildings in its quarters (craft 76, merchant 67, mid 188, noble 67, poor 78, old 24, suburb 15); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 15 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 222 cells across, 243 buildings in its quarters (sailor 36, mid 86, merchant 27, poor 62, noble 27); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 204 cells across, 206 buildings in its quarters (craft 10, mid 84, miner 63, poor 48); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 252 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (11% of the ground taken), 17 towns (16% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 12 lasting places.  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater: the Grey runs along the town's south edge on the realm map as in the town (54 from its middle), under 1 bridge.  
  _where:_ view/realmmap.js townOnMap
- **world** · Cinderhold: the Sallow runs down through the town east of its square on the realm map as in the town, under 3 bridges.  
  _where:_ view/realmmap.js townOnMap
- **world** · Reedmarsh: a town on stilts over the fen, the Sallow through it on the map.  
  _where:_ view/citymap.js
- **world** · Coldwater: the Grey runs along the town's south edge on the realm map as in the town (32 from its middle), under 1 bridge.  
  _where:_ view/realmmap.js townOnMap
- **world** · The realm's roads cross its rivers at 4 places, every one out in the country, clear of the towns' own bridges.  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 2 buildings and 8 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 2 buildings and 11 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cinderhold: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Ashby: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Ashby: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Coldwater: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 12 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 7 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Millbrook: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 12 places built with every building heroes use; 25 of those buildings in their place's core; 5 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js

## Proposals (the advisor)

- **difficulty** · The whole party went down 1 times in 187 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 18 of 77 road and street events never happened in 180 guild-days: waystone, defiled, shadow, waylay, urchin, swindle, footman, bout, heckle, eel, children, sickbed….  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **world** · 24 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, shrine, lamp, washline, bollard, hotspring, pitprop, bellframe, hiderack, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, firepit, bed, cot, bedroll, couch, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js
- **world** · The Pell caravan (camp): 20% of its open ground has nothing within three cells (429 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _where:_ src/world/rules.js
- **world** · Rook's Fair (fair): 14% of its open ground has nothing within three cells (282 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _where:_ src/world/rules.js
>>>>>>> origin/main

