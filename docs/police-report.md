# Audit & Logic Policing Engine: report

Build `iq-m5-054`, 2026-10-31 07:14 UTC, 621 s. Layers: static, data, sim, world, live, advise, tools.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 85 notes · 8 proposals (what to build or change next).

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 2 forward camps, 47 couriers and walkers home, couriers and camps 1.4% of income.  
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
- **batch two** · Played 10 long stays in each lasting place: courtday 28, launch 10, anviltrial 3, saga 5, stiltraces 17, regatta 0, barrowwatch 36, colt 9, wisps 29, clamp 32, flock 24, lifeboat 17; renown over all those stays, by place: town 87, highmoor 394, saltmere 68, cinderhold 32, hrimgard 150, reedmarsh 15, millbrook 115, thornby 175, fenwick 30, ashby 99, coldwater 328, gullhaven 284.  
  _where:_ src/sim/pastimes.js
- **deep seam** · 16 stays in Cinderhold: 16 shifts, 5 breakthroughs (a breach, a geode, a breach, an ore pocket, a breach).  
  _where:_ src/sim/placescenes.js
- **dialogue** · A ranger's line is 93 letters long for a bubble: "Is that the Saint's Relic of the Sixth Dawn? Gerrit, I take ..." (seen 2 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..." (seen 3 times)  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **household** · 4 guilds, 30 days: 47 helpers taken on, 18 pieces bought in person away from the hall, the pack held at most 25 pieces, 3 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 875 tips say how to get, use or complete their thing (42 only describe); 42 handbook pages, 98 features each with a page; 912 tips lead to their page.  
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
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **long road** · rank E on day 12 (0 real days), lv20 on day 137 (3 real days), rank D on day 151 (3 real days), rank C on day 445 (9 real days), lv40 on day 544 (11 real days), rank B on day 923 (18 real days), lv60 on day 1268 (25 real days); at day 1500: rank B, renown 127,487, top level 63, gold 4,968.  
  _where:_ seed 4100, 1500 days, no player input
- **place first** · Greywater: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 30% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 30% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 21% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **relics** · Realm 4100, day 4500: the guild holds 23 relics (8 podiums), rivals 5; free on the road 7, for the dealers 5; in the last 1,500 days the guild came by 3 and the auction offered 24.  
  _where:_ tools/relicsupply.mjs
- **relics** · Realm 5200, day 4500: the guild holds 23 relics (8 podiums), rivals 2; free on the road 7, for the dealers 8; in the last 1,500 days the guild came by 2 and the auction offered 26.  
  _where:_ tools/relicsupply.mjs
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **tooltips** · 917 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 52,222, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,508, monument 96,375, wings 83,850, estates 62,904, livery 21,555, trainer 6,736, squire 1,340, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 48,224, games 56,135, village 525,426, roads 73,541, monument 53,890, wings 269,899, estates 243,534, livery 94,308; works 6 finished; chapter houses 0; commissions done 0; auctions 4; Games 3; crusade 0 paid; renown from the Treasury 21.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 242,515, auction 251,797, trainer 47,152, wish 12,462, squire 4,960, scholars 80,835; works 0 finished; chapter houses 0; commissions done 9; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 8,484, ventures 42,032; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 8,484 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · The long road, days 2100 to 2600: 4,197 gold a day in, 4,204 out, of which the Treasury 1,067; gold grew -7 a day to 23,591; the Treasury took 101% of what would have been banked. Rank A, renown 290,928.  
  _where:_ seed 4100, 2600 days
- **ui** · The UI audit was skipped (serve the folder with python3 -m http.server 8790, and set PORT, to include it).  
  _where:_ tools/uiaudit.cjs
- **world** · Grandeur: the capital 272 cells across with 393 buildings, its tallest 334 px (11.5 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 272 cells across, 393 buildings in its quarters (craft 51, mid 108, merchant 55, old 41, poor 59, noble 51, suburb 17); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 17 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 176 cells across, 191 buildings in its quarters (mid 65, sailor 29, merchant 22, poor 47, noble 23); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 162 cells across, 171 buildings in its quarters (craft 10, mid 78, miner 52, poor 30); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 16 cells across round its fountain and market cross, 9 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 252 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (12% of the ground taken), 17 towns (20% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 6/3/2, port 5/3/2, mining 5/3/2, town 4/3/2, hold 4/3/2, stilt 3/3/2, village 3/3/2, camp 3/3/2, fair 3/3/2; checked in all 12 lasting places.  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater: the Grey runs along the town's south edge on the realm map as in the town (54 from its middle), under 1 bridge.  
  _where:_ view/realmmap.js townOnMap
- **world** · Cinderhold: the Sallow runs down through the town east of its square on the realm map as in the town, under 3 bridges.  
  _where:_ view/realmmap.js townOnMap
- **world** · Reedmarsh: a town on stilts over the fen, the Sallow through it on the map.  
  _where:_ view/citymap.js
- **world** · Coldwater: the Grey runs along the town's south edge on the realm map as in the town (35 from its middle), under 1 bridge.  
  _where:_ view/realmmap.js townOnMap
- **world** · The realm's roads cross its rivers at 4 places, every one out in the country, clear of the towns' own bridges.  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 6 buildings and 8 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 2 buildings and 16 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cinderhold: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for the mead hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a watchtower (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapel (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Ashby: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Coldwater: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Coldwater: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Coldwater: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 12 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js

## Proposals (the advisor)

- **camps** · No forward camp was asked for or set up in 60 days without a player: the Company seldom stays far from the hall that early.  
  _where:_ 2 guilds, 60 days, no player input  
  _fix:_ Measured, not a problem: camps are a mid-game tool. A first-visit tip in a far city could tell the player they exist.
- **couriers** · The Steward sent no courier in 60 days.  
  _where:_ 2 guilds, 60 days, no player input  
  _fix:_ Measured: the Steward sends one only when the guild lacks a calling the hall's tavern cannot supply. It could also send for draughts before a hard contract.
- **difficulty** · The whole party went down 2 times in 184 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 16 of 77 road and street events never happened in 180 guild-days: shelter, waystone, defiled, shadow, waylay, swindle, footman, horse, heckle, eel, veteran, sickbed….  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.
- **treasury** · Late in the road the coffers shrink with the Treasury: the Steward spends more than the guild earns.  
  _where:_ src/sim/treasury.js TRE_TUNE  
  _fix:_ Raise the floor or the margin.
- **world** · 19 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, shrine, lamp, washline, bollard, pitprop, bellframe, hiderack, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, firepit, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

