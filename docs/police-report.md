# Audit & Logic Policing Engine: report

Build `iq-m5-039`, 2026-10-29 14:10 UTC, 6 s. Layers: world.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 17 notes · 0 proposals (what to build or change next).

## Notes

- **world** · Grandeur: the capital 256 cells across with 377 buildings, its tallest 334 px (11.5 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 256 cells across, 377 buildings in its quarters (craft 47, merchant 41, mid 97, old 64, poor 60, noble 43, suburb 14); squares: market, palace, cathedral; landmarks: palace, cathedral, lake; its river under 3 bridges; 14 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 165 cells across, 192 buildings in its quarters (mid 68, sailor 31, merchant 18, poor 51, noble 19); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 150 cells across, 191 buildings in its quarters (craft 13, miner 58, mid 78, poor 41); squares: market; landmarks: guildhall; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 12 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 16 cells across round its fountain and market cross, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 252 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (12% of the ground taken), 15 towns (21% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Greywater (town): a Cult raid burns 7 buildings and 5 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 11 buildings and 13 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Reedmarsh: no room for a watchtower (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapel (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 12 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js

