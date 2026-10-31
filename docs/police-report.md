# Audit & Logic Policing Engine: report

Build `iq-m5-054`, 2026-10-31 07:03 UTC, 50 s. Layers: static, data, sim, world, live, advise (quick).

**6 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 61 notes · 6 proposals (what to build or change next).

## Errors

- **text** · Player text shows a day number ("Day N") instead of the calendar's date: "Disbanded on day ${day}."  
  _where:_ src/sim/rivals.js:101  
  _fix:_ Say the date with onDay(day, guild) or dateWord(day) from src/sim/calendar.js.
- **text** · Player text shows a day number ("Day N") instead of the calendar's date: "Founded on day ${day} by heroes who left ${parent.name}."  
  _where:_ src/sim/rivals.js:109  
  _fix:_ Say the date with onDay(day, guild) or dateWord(day) from src/sim/calendar.js.
- **text** · Player text shows a day number ("Day N") instead of the calendar's date: "Founded on day ${day}."  
  _where:_ src/sim/rivals.js:109  
  _fix:_ Say the date with onDay(day, guild) or dateWord(day) from src/sim/calendar.js.
- **text** · Player text shows a day number ("Day N") instead of the calendar's date: "An ambush is laid: the Company falls on the next party of ${q.name} it meets on "  
  _where:_ src/view/groupsheet.js:44  
  _fix:_ Say the date with onDay(day, guild) or dateWord(day) from src/sim/calendar.js.
- **text** · Player text shows a day number ("Day N") instead of the calendar's date: "Day ${e.day}: ${e.text}${e.d ? "  
  _where:_ src/view/groupsheet.js:109  
  _fix:_ Say the date with onDay(day, guild) or dateWord(day) from src/sim/calendar.js.
- **text** · Player text shows a day number ("Day N") instead of the calendar's date: "Day ${d.day}: ${d.text}"  
  _where:_ src/view/groupsheet.js:113  
  _fix:_ Say the date with onDay(day, guild) or dateWord(day) from src/sim/calendar.js.

## Notes

- **bases** · 2 guilds, 12 days with a player's hand: 0 forward camps, 5 couriers and walkers home, couriers and camps 0.7% of income.  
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
- **batch two** · Played 5 long stays in each lasting place: courtday 10, launch 5, anviltrial 0, saga 3, stiltraces 14, regatta 0, barrowwatch 20, colt 9, wisps 15, clamp 16, flock 5, lifeboat 4; renown over all those stays, by place: town 32, highmoor 190, saltmere 36, cinderhold 21, hrimgard 100, reedmarsh 13, millbrook 42, thornby 107, fenwick 30, ashby 27, coldwater 131, gullhaven 174.  
  _where:_ src/sim/pastimes.js
- **deep seam** · 8 stays in Cinderhold: 7 shifts, 2 breakthroughs (a breach, a geode).  
  _where:_ src/sim/placescenes.js
- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..."  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **household** · 2 guilds, 14 days: 14 helpers taken on, 7 pieces bought in person away from the hall, the pack held at most 22 pieces, 3 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 875 tips say how to get, use or complete their thing (42 only describe); 42 handbook pages, 98 features each with a page; 912 tips lead to their page.  
  _where:_ src/view/tips.js
- **kings lists** · Highmoor: 8 bouts in 8 stays, 7 won.  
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
- **place first** · Greywater: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 21% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 30% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **tooltips** · 917 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **treasury** · the player's hand, seed 6100, 30 days: spent works 17,522, rebuild 4,055, chapter 50,182, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 77,596, monument 96,375, wings 82,242, estates 62,088, livery 21,555, trainer 6,736, squire 860, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 30 days: spent works 39,514, games 36,365, village 525,426, roads 73,113, monument 53,890, wings 169,695, estates 240,594, livery 94,308; works 4 finished; chapter houses 0; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 30 days: spent commission 181,741, auction 141,238, trainer 33,680, squire 3,280, scholars 59,279; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 30 days: spent crusade 5,656, ventures 31,524; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 5,656 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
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
- **world** · Checked 84 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (12% of the ground taken), 8 towns (19% of the ground taken).  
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
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 12 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js

## Proposals (the advisor)

- **camps** · No forward camp was asked for or set up in 30 days without a player: the Company seldom stays far from the hall that early.  
  _where:_ 1 guilds, 30 days, no player input  
  _fix:_ Measured, not a problem: camps are a mid-game tool. A first-visit tip in a far city could tell the player they exist.
- **couriers** · The Steward sent no courier in 30 days.  
  _where:_ 1 guilds, 30 days, no player input  
  _fix:_ Measured: the Steward sends one only when the guild lacks a calling the hall's tavern cannot supply. It could also send for draughts before a hard contract.
- **events** · 44 of 77 road and street events never happened in 30 guild-days: bridge, master, shelter, mud, wolves, wisps, escort, highwayman, wedding, ford, waystone, rivalcamp….  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.
- **world** · 23 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, f_cityflag, f_cookfire, shrine, lamp, washline, bollard, pitprop, clamp, barrowmound, bellframe, hiderack, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, firepit, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

