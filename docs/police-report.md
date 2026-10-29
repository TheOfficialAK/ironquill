# Audit & Logic Policing Engine: report

Build `iq-m5-042`, 2026-10-29 15:24 UTC, 18 s. Layers: static, data, sim, world, live, advise (quick).

**0 errors** (bugs a player can meet) · **1 warnings** (wrong, inconsistent, or against a standing rule) · 34 notes · 5 proposals (what to build or change next).

## Warnings

- **place first** · Ashby: 17% of a stay on its own things (the target is 20 to 30%).  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.

## Notes

- **bases** · 2 guilds, 12 days with a player's hand: 0 forward camps, 6 couriers and walkers home, couriers and camps 0.5% of income.  
  _where:_ tools/police/bases.mjs
- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..."  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **docs** · src/sim/curios.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/places.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/cabinetsheet.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/curioart.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/placetips.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **household** · 2 guilds, 14 days: 16 helpers taken on, 6 pieces bought in person away from the hall, the pack held at most 23 pieces, 0 lost or left behind.  
  _where:_ tools/police/household.mjs
- **place first** · Greywater: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 21% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 19% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **tooltips** · 723 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **world** · Grandeur: the capital 272 cells across with 406 buildings, its tallest 334 px (11.5 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 272 cells across, 406 buildings in its quarters (craft 51, mid 120, merchant 55, old 44, poor 59, noble 52, suburb 14); squares: market, palace, cathedral; landmarks: palace, cathedral, lake; its river under 3 bridges; 14 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 176 cells across, 194 buildings in its quarters (mid 65, sailor 33, merchant 21, poor 47, noble 23); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 162 cells across, 188 buildings in its quarters (craft 15, miner 54, mid 84, poor 34); squares: market; landmarks: guildhall; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 16 cells across round its fountain and market cross, 9 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 84 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (12% of the ground taken), 7 towns (19% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 6/3/2, port 5/3/2, mining 5/3/2, town 4/3/2, hold 4/3/2, stilt 3/3/2, village 3/3/2, camp 3/3/2, fair 3/3/2; checked in all 12 lasting places.  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater (town): a Cult raid burns 5 buildings and 8 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 6 buildings and 14 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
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
- **events** · 42 of 75 road and street events never happened in 30 guild-days: bridge, master, book, shelter, rockfall, pilgrims, wedding, ford, bear, waystone, wreck, defiled….  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.
- **world** · 12 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, f_sign, f_cityflag, f_cookfire, shrine, lamp, washline, bollard, orecart, longtable, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

