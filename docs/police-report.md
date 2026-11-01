# Audit & Logic Policing Engine: report

Build `iq-m5-067`, 2026-11-01 13:40 UTC, 246 s. Layers: static, data, sim, world, live, advise (quick).

**0 errors** (bugs a player can meet) · **5 warnings** (wrong, inconsistent, or against a standing rule) · 110 notes · 4 proposals (what to build or change next).

## Warnings

- **place first** · Ashby: 33% of a stay on its own things (the target is 20 to 30%).  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **scenes** · Scene "beyond_squad" stages an event that does not exist.  
  _where:_ src/sim/scene.js (scene beyond_squad)
- **scenes** · Scene "beyond_lend" stages an event that does not exist.  
  _where:_ src/sim/scene.js (scene beyond_lend)
- **scenes** · Scene "beyond_rescue" stages an event that does not exist.  
  _where:_ src/sim/scene.js (scene beyond_rescue)
- **scenes** · Scene "beyond_cultraid" stages an event that does not exist.  
  _where:_ src/sim/scene.js (scene beyond_cultraid)

## Notes

- **bases** · 2 guilds, 12 days with a player's hand: 1 forward camps, 12 couriers and walkers home, couriers and camps 2.5% of income.  
  _where:_ tools/police/bases.mjs
- **batch two** · 5 long stays in Greywater (about 25 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Cinderhold (about 25 days) and nobody took part in its "anviltrial" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Gullhaven and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 5 long stays in each lasting place: courtday 10, launch 5, anviltrial 0, saga 2, stiltraces 12, regatta 0, barrowwatch 20, colt 10, wisps 16, clamp 18, flock 6, lifeboat 3; renown over all those stays, by place: town 31, highmoor 202, saltmere 21, cinderhold 18, hrimgard 93, reedmarsh 17, millbrook 37, thornby 118, fenwick 55, ashby 30, coldwater 123, gullhaven 170.  
  _where:_ src/sim/pastimes.js
- **deep seam** · 8 stays in Cinderhold: 5 shifts, 1 breakthroughs (a breach).  
  _where:_ src/sim/placescenes.js
- **docs** · src/sim/beyond.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/meet.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/roadline.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/settings.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/beyondscene.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/packstrip.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/settinglook.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **gear** · 2 guilds, 14 days: 54 pieces worn by the player's hand, 23 kept for a hero, 6 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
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
- **household** · 2 guilds, 14 days: 19 helpers taken on, 4 pieces bought in person away from the hall, the pack held at most 22 pieces, 0 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 1091 tips say how to get, use or complete their thing (42 only describe); 49 handbook pages, 105 features each with a page; 1124 tips lead to their page.  
  _where:_ src/view/tips.js
- **kings lists** · Highmoor: 7 bouts in 8 stays, 6 won.  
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
- **life steal** · Seen in fights: drain (warlock); blood (berserker); smite (paladin, rogue, warlock, berserker, mage, ranger); rogue (rogue); gear (warlock, rogue, mage, cleric, paladin, ranger); the same results with the events off.  
  _where:_ src/sim/run.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **place first** · Greywater: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 30% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 19% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · Floors built: 162; with puzzles 162; secret rooms 122; chasms 67; side wings 111.  
  _where:_ src/sim/sprawl.js
- **puzzles** · Contracts played: 8; puzzles solved 34, forced 0, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · Scenes with a closing: 59; the wall builds from 389 parts.  
  _where:_ src/sim/scene.js
- **quests** · 1 guilds, 15 days: 2 quests tracked, 2 worked; 231 posts on the wall (15.4 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **quests** · Quest dungeons in 1 guilds over 15 days: 5 opened (escort 2, relic 2, rescue 1), 4 done, 3 people home again.  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 8; the aim met in 8.  
  _where:_ src/sim/questrun.js
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **straggle** · Contracts watched: 16; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 6 s; regrouped by the last resort: 0.  
  _where:_ src/sim/run.js
- **text** · Double space in "fff obo  fff"  
  _where:_ src/view/skillart2.js:16
- **text** · Double space in "eee  eee eee"  
  _where:_ src/view/skillart2.js:31
- **tooltips** · 1133 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **treasury** · the player's hand, seed 6100, 30 days: spent works 17,522, rebuild 4,055, chapter 49,587, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 77,357, monument 96,375, wings 81,840, estates 61,850, livery 21,555, trainer 6,736, squire 720, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 30 days: spent works 25,840, chapter 89,645, games 34,153, village 525,426, roads 46,915, monument 53,890, wings 169,076, estates 239,270, livery 94,308; works 3 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 30 days: spent commission 120,967, scar 2,694, auction 107,111, trainer 21,555, squire 2,224, scholars 30,178; works 0 finished; chapter houses 0; commissions done 3; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 30 days: spent crusade 8,484, ventures 21,016; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 8,484 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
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
- **world** · Checked 84 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (11% of the ground taken), 8 towns (15% of the ground taken).  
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
- **world** · The realm's roads cross its rivers at 5 places, every one out in the country, clear of the towns' own bridges.  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 2 buildings and 8 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 2 buildings and 11 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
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
- **world** · Places grow: 5 places built with every building heroes use; 19 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js

## Proposals (the advisor)

- **difficulty** · The whole party went down 1 times in 25 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 37 of 77 road and street events never happened in 30 guild-days: pedlar, bridge, master, wedding, ford, bear, waystone, rivalcamp, herbs, battlefield, defiled, frost….  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **world** · 29 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, f_cityflag, f_cookfire, shrine, lamp, settle, washline, bollard, hotspring, pitprop, clamp, barrowmound, bellframe, hiderack, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, firepit, bed, cot, bedroll, couch, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

