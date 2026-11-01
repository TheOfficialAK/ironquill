# Audit & Logic Policing Engine: report

Build `iq-m5-067c`, 2026-11-01 19:51 UTC, 2995 s. Layers: static, data, sim, world, live, advise, tools.

**2 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 137 notes · 7 proposals (what to build or change next).

## Errors

- **bodies** · A grade 8 contract at Oswin's Tomb (seed 4677): Ada and Bo stood 0.13 tiles inside each other for over 0.6 s.  
  _where:_ src/sim/run.js  
  _fix:_ at 339 s, 28.3,39.6
- **treasury** · Continuity: a piece Jory Hollins wore with the Company went into the hall's stash without travelling there  
  _where:_ the Steward by the Arm Purse, seed 8054

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 4 forward camps, 37 couriers and walkers home, couriers and camps 2.4% of income.  
  _where:_ tools/police/bases.mjs
- **batch two** · 10 long stays in Greywater (about 50 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 10 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 10 long stays in each lasting place: courtday 27, launch 10, anviltrial 1, saga 4, stiltraces 17, regatta 0, barrowwatch 41, colt 10, wisps 36, clamp 30, flock 23, lifeboat 14; renown over all those stays, by place: town 96, highmoor 416, saltmere 119, cinderhold 32, hrimgard 138, reedmarsh 20, millbrook 88, thornby 199, fenwick 69, ashby 87, coldwater 285, gullhaven 249.  
  _where:_ src/sim/pastimes.js
- **bodies** · Sim runs watched: 87; overlaps past 0.6 s: 1; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 91; the longest overlap: 0.65 s.  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 19 people in view, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 118 people in view, the longest overlap 0.13 s.  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.03 s.  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 3880; slipped through (last resort): 16.  
  _where:_ src/view/crowd.js
- **brynja** · Brynja has 538 lines of her own (114 conversations with her part); the founders can still cast 553 of the older conversations.  
  _where:_ src/sim/banter.js
- **deep seam** · 16 stays in Cinderhold: 12 shifts, 4 breakthroughs (a breach, an old tunnel, an old tunnel, an ore pocket).  
  _where:_ src/sim/placescenes.js
- **dialogue** · A ranger's line is 98 letters long for a bubble: "Is that the Visor of the Drowned Moon? Gerrit, I take back e..." (seen 3 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: two knights
- **dialogue** · A mage's line is 90 letters long for a bubble: "As I was saying, before we were so rudely interrupted. I sha..." (seen 2 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **dialogue** · A cleric's line is 88 letters long for a bubble: "Well found, Brann. The Saint's Relic of the Low Kings. Now w..." (seen 2 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **docs** · src/sim/bodies.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/crowd.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **gear** · 3 guilds, 24 days: 153 pieces worn by the player's hand, 54 kept for a hero, 25 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 4166 lines in the save (69 in the feed, 60 on the wall), none says Ironquill; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 4149 lines in the save (80 in the feed, 60 on the wall), none says Ironquill; the simulation matched the unrenamed guild.  
  _where:_ seed 9137
- **handbook** · The handbook maps "dungeon settings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "above-ground dungeons", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "monster families", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "others in dungeons", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treasure hunters", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beyond the dungeon", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad fights", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "callings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the party rule", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rage", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "aura", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "leap", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "life steal", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "bloodlust", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "partyRule", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "subclass", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "paths", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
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
- **household** · 4 guilds, 30 days: 50 helpers taken on, 10 pieces bought in person away from the hall, the pack held at most 28 pieces, 11 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 1115 tips say how to get, use or complete their thing (42 only describe); 50 handbook pages, 107 features each with a page; 1148 tips lead to their page.  
  _where:_ src/view/tips.js
- **kings lists** · Highmoor: 12 bouts in 16 stays, 7 won.  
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
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _where:_ src/sim/run.js LEECH_SOURCES
- **life steal** · Seen in fights: drain (warlock); blood (berserker); smite (paladin, berserker, warlock, rogue, ranger, mage); rogue (rogue); gear (paladin, rogue, cleric, knight, mage, ranger); the same results with the events off.  
  _where:_ src/sim/run.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **long road** · rank E on day 15 (0 real days), rank D on day 167 (3 real days), lv20 on day 169 (3 real days), rank C on day 474 (9 real days), lv40 on day 568 (11 real days), rank B on day 973 (19 real days), lv60 on day 1323 (26 real days); at day 1500: rank B, renown 128,458, top level 62, gold 19,365.  
  _where:_ seed 4100, 1500 days, no player input
- **place first** · Greywater: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 30% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 18% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · Floors built: 162; with puzzles 162; secret rooms 122; chasms 67; side wings 111.  
  _where:_ src/sim/sprawl.js
- **puzzles** · Contracts played: 24; puzzles solved 75, forced 6, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · Scenes with a closing: 59; the wall builds from 389 parts.  
  _where:_ src/sim/scene.js
- **quests** · 2 guilds, 30 days: 6 quests tracked, 6 worked; 914 posts on the wall (15.2 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 11 opened (escort 3, rescue 3, relic 1, lair 4), 7 done, 6 people home again.  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 32; the aim met in 29.  
  _where:_ src/sim/questrun.js
- **relics** · Realm 4100, day 4500: the guild holds 18 relics (8 podiums), rivals 5; free on the road 12, for the dealers 5; in the last 1,500 days the guild came by 1 and the auction offered 24.  
  _where:_ tools/relicsupply.mjs
- **relics** · Realm 5200, day 4500: the guild holds 25 relics (8 podiums), rivals 2; free on the road 5, for the dealers 8; in the last 1,500 days the guild came by 3 and the auction offered 26.  
  _where:_ tools/relicsupply.mjs
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **straggle** · Contracts watched: 40; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 11 s; regrouped by the last resort: 95.  
  _where:_ src/sim/run.js
- **text** · Double space in "fff obo  fff"  
  _where:_ src/view/skillart2.js:16
- **text** · Double space in "eee  eee eee"  
  _where:_ src/view/skillart2.js:31
- **tooltips** · 1157 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,372, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,129, monument 96,375, wings 83,180, estates 62,564, livery 21,555, trainer 6,736, squire 1,140, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 47,842, chapter 93,318, games 34,151, village 525,426, roads 76,172, monument 53,890, wings 172,735, estates 242,966, livery 94,308; works 7 finished; chapter houses 2; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 183,022, auction 203,781, trainer 43,110, squire 4,128, scholars 74,368; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 11,312, ventures 31,524; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 11,312 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · The long road, days 2100 to 2600: 4,206 gold a day in, 4,271 out, of which the Treasury 1,224; gold grew -65 a day to 29,784; the Treasury took 106% of what would have been banked. Rank A, renown 306,632.  
  _where:_ seed 4100, 2600 days
- **ui** · The UI audit was skipped (serve the folder with python3 -m http.server 8765, and set PORT, to include it).  
  _where:_ tools/uiaudit.cjs
- **world** · Grandeur: the capital 340 cells across with 526 buildings, its tallest 334 px (11.1 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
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
- **world** · The realm's roads cross its rivers at 6 places, every one out in the country, clear of the towns' own bridges.  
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
- **world** · Realm scale: 7 riverboat runs, 9 landings and 13 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 7 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Millbrook: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 12 places built with every building heroes use; 25 of those buildings in their place's core; 5 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js

## Proposals (the advisor)

- **difficulty** · The whole party went down 2 times in 175 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 19 of 77 road and street events never happened in 180 guild-days: hanged, waystone, defiled, fog, shadow, waylay, urchin, footman, bout, heckle, bard, ring….  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **treasury** · Late in the road the coffers shrink with the Treasury: the Steward spends more than the guild earns.  
  _where:_ src/sim/treasury.js TRE_TUNE  
  _fix:_ Raise the floor or the margin.
- **world** · 25 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, shrine, lamp, settle, washline, bollard, hotspring, pitprop, bellframe, hiderack, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, firepit, bed, cot, bedroll, couch, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js
- **world** · The Pell caravan (camp): 20% of its open ground has nothing within three cells (429 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _where:_ src/world/rules.js
- **world** · Rook's Fair (fair): 14% of its open ground has nothing within three cells (282 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _where:_ src/world/rules.js

