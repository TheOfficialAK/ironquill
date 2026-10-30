# Audit & Logic Policing Engine: report

Build `iq-m5-050b`, 2026-10-30 05:04 UTC, 26 s. Layers: world.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 42 notes · 0 proposals (what to build or change next).

## Notes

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

