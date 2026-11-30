# Audit & Logic Policing Engine: report

Build `iq-m5-344`, 2026-11-30 12:21 UTC, 1 s. Layers: world, data (default). 2 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 2 notes · 4 proposals.

## Notes

- **realm map** · Crossings on the realm map: 12 bridge stone, 4 bridge timber, 2 ferry timber; 14 landings, 205 dungeons' pictures, 304 roads and streets walked (1042 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **sights** · 12 sights and 6 hamlets placed, drawn, tipped and talked of.  
  _check:_ data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309)  
  _where:_ src/sim/sights.js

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

**The slowest ten:** world:realm map crossings and placement 1.0 s; data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309) 0.1 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| world:realm map crossings and placement | 1.0 | 60 | 5 |
| data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309) | 0.1 | 30 | 1 |

