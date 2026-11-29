# Audit & Logic Policing Engine: report

Build `iq-m5-341`, 2026-11-29 11:16 UTC, 33 s. Layers: world (default). 2 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 6 notes · 4 proposals.

## Notes

- **realm map** · Crossings on the realm map: 12 bridge stone, 4 bridge timber, 2 ferry timber; 14 landings, 95 dungeons' pictures, 304 roads and streets walked (1044 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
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

## Proposals (the advisor)

- **realm map** · The landing at g_dh0 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh1 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh2 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh3 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js

## Timings

**The slowest ten:** world:the new country (iq-m5-187) 32.5 s; world:realm map crossings and placement 0.6 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| world:realm map crossings and placement | 0.6 | 60 | 5 |
| world:the new country (iq-m5-187) | 32.5 | 60 | 5 |

