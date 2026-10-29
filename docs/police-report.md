# Audit & Logic Policing Engine: report

Build `iq-m5-046`, 2026-10-29 22:14 UTC, 577 s. Layers: static, data, sim, world, live, advise, tools.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 66 notes · 5 proposals (what to build or change next).

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 4 forward camps, 43 couriers and walkers home, couriers and camps 1.7% of income.  
  _where:_ tools/police/bases.mjs
- **deep seam** · 16 stays in Cinderhold: 16 shifts, 6 breakthroughs (a breach, a geode, a breach, a breach, a geode, an ore pocket).  
  _where:_ src/sim/placescenes.js
- **dialogue** · A ranger's line is 93 letters long for a bubble: "Is that the Saint's Relic of the Sixth Dawn? Gerrit, I take ..." (seen 2 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..." (seen 3 times)  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **household** · 4 guilds, 30 days: 47 helpers taken on, 13 pieces bought in person away from the hall, the pack held at most 24 pieces, 3 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 744 tips say how to get, use or complete their thing (42 only describe); 38 handbook pages, 80 features each with a page; 781 tips lead to their page.  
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
- **long road** · rank E on day 17 (0 real days), lv20 on day 145 (3 real days), rank D on day 154 (3 real days), rank C on day 400 (8 real days), lv40 on day 511 (10 real days), rank B on day 862 (17 real days), lv60 on day 1161 (23 real days); at day 1500: rank B, renown 124,495, top level 64, gold 6,896.  
  _where:_ seed 4100, 1500 days, no player input
- **place first** · Greywater: 21% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 32% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 20% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 21% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **tooltips** · 786 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,967, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,394, monument 96,375, wings 83,716, estates 62,802, livery 21,555, trainer 6,736, squire 1,280, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 39,328, games 55,650, village 525,426, roads 72,853, monument 53,890, wings 267,553, estates 243,418, livery 94,308; works 5 finished; chapter houses 0; commissions done 0; auctions 4; Games 3; crusade 0 paid; renown from the Treasury 21.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 204,278, auction 240,279, trainer 47,152, wish 12,462, squire 4,640, scholars 91,613; works 0 finished; chapter houses 0; commissions done 7; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 8,484, ventures 42,032; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 8,484 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · The long road, days 2100 to 2600: 4,242 gold a day in, 4,203 out, of which the Treasury 1,232; gold grew 39 a day to 31,053; the Treasury took 97% of what would have been banked. Rank A, renown 285,645.  
  _where:_ seed 4100, 2600 days
- **world** · Grandeur: the capital 272 cells across with 404 buildings, its tallest 334 px (11.5 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 272 cells across, 404 buildings in its quarters (craft 54, mid 116, merchant 53, old 42, poor 60, noble 54, suburb 14); squares: market, palace, cathedral; landmarks: palace, cathedral, lake; its river under 3 bridges; 14 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 176 cells across, 193 buildings in its quarters (mid 65, sailor 32, merchant 21, poor 47, noble 23); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 162 cells across, 189 buildings in its quarters (craft 14, miner 56, mid 85, poor 33); squares: market; landmarks: guildhall; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 16 cells across round its fountain and market cross, 9 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 252 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (12% of the ground taken), 15 towns (20% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 6/3/2, port 5/3/2, mining 5/3/2, town 4/3/2, hold 4/3/2, stilt 3/3/2, village 3/3/2, camp 3/3/2, fair 3/3/2; checked in all 12 lasting places.  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater (town): a Cult raid burns 6 buildings and 7 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 5 buildings and 16 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cinderhold: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for a gatehouse (the Treasury should not offer it there).  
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

- **difficulty** · The whole party went down 1 times in 158 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 17 of 75 road and street events never happened in 180 guild-days: mud, wedding, waystone, defiled, fog, shadow, child, footman, heckle, eel, sickbed, insult….  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.
- **world** · 8 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, shrine, lamp, washline, bollard, pitprop, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

