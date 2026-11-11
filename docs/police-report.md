# Audit & Logic Policing Engine: report

Build `iq-m5-197`, 2026-11-11 06:38 UTC, 6 s. Layers: live (default). 1 checks.

**1 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 3 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **camp** · The check could not set up its case: No night was made inside Hollowmere Deep to watch the sleepers.  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/dungeoncamp.js

## Notes

- **camp** · The forward camp: 12 sleepers counted in the small hours, 107 lines said.  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 11 lines in the quiet nights, 124 in the night's happenings (24 held back for the sleepers).  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 0 night(s), 0 sleeper-ticks in bed.  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/dungeoncamp.js

## Timings

**The slowest ten:** live:sleepers in every camp 6.5 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| live:sleepers in every camp | 6.5 | 240 | 4 |

