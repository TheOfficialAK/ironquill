# Audit & Logic Policing Engine: report

Build `iq-m5-402`, 2026-12-11 16:47 UTC, 215 s (215 s of checks across 3 workers). Tier: preflight. Layers: preflight (quick). 1 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 3 notes · 0 proposals.

## Notes

- **camp** · The forward camp: 12 sleepers counted in the small hours, 36 lines said.  
  _check:_ preflight:sleepers in every camp, short  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 4 lines in the quiet nights, 129 in the night's happenings (24 held back for the sleepers).  
  _check:_ preflight:sleepers in every camp, short  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 5 night(s), 235940 sleeper-ticks in bed (seeds 8806).  
  _check:_ preflight:sleepers in every camp, short  
  _where:_ src/sim/dungeoncamp.js

## Timings

**The slowest ten:** preflight:sleepers in every camp, short 214.5 s.

**Over budget (1):** preflight:sleepers in every camp, short 214.5 s of 120 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| preflight:sleepers in every camp, short | 214.5 | 120 | 3 |

