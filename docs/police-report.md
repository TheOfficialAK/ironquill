# Audit & Logic Policing Engine: report

Build `iq-m5-341`, 2026-11-29 11:07 UTC, 58 s. Layers: data (default). 1 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 1 notes · 0 proposals.

## Notes

- **realm map** · The route line on its road: 675 journeys (foot 111, coach+foot 260, boat+foot 103, boat+coach+foot 174, boat+coach+foot+ship 9, coach 5, foot+ship 6, boat+coach 1, boat+foot+ship 2, coach+foot+ship 4), no loop, nothing off the roads, rivers and sea lanes.  
  _check:_ data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333)  
  _where:_ src/sim/roadline.js laidOnRoad

## Timings

**The slowest ten:** data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333) 58.3 s.

**Over budget (1):** data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333) 58.3 s of 30 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333) | 58.3 | 30 | 1 |

