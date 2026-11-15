# Audit & Logic Policing Engine: report

Build `iq-m5-280`, 2026-11-13 10:29 UTC, 20 s (19 s of checks across 3 workers). Tier: canary. Layers: canary (quick). 17 checks.
Build `iq-m5-289f`, 2026-11-14 17:00 UTC, 115 s (110 s of checks across 3 workers). Tier: canary. Layers: canary (quick). 21 checks.

**1 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 0 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **canary** · sound: the sim check would not catch a cue read that nudged the run.  
  _check:_ canary:sound never touches the sim  
  _where:_ tools/police/sound283.mjs

## Timings

**The slowest ten:** canary:waiting monsters 7.4 s; canary:determinism 4.6 s; canary:bodies take up space 2.8 s; canary:nobody left behind 2.7 s; canary:the continuity engine 1.0 s; canary:tooltips 0.6 s; canary:every file parses 0.1 s; canary:how and the handbook 0.0 s; canary:every check seeded 0.0 s; canary:the language engine's word rules 0.0 s.
**The slowest ten:** canary:waiting monsters 31.8 s; canary:monsters never stand about ignored 20.7 s; canary:sound never touches the sim 16.9 s; canary:determinism 12.3 s; canary:nobody left behind 11.4 s; canary:nobody held nose to nose 7.8 s; canary:bodies take up space 4.3 s; canary:the continuity engine 2.3 s; canary:tooltips 1.6 s; canary:every file parses 0.4 s.

**Over budget (1):** canary:waiting monsters 31.8 s of 30 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| canary:code hidden by a line comment | 0.0 | 30 | 0 |
| canary:the known failures | 0.0 | 30 | 0 |
| canary:the pace guard | 0.0 | 30 | 0 |
| canary:sound never touches the sim | 16.9 | 30 | 1 |
| canary:every check seeded | 0.3 | 30 | 0 |
| canary:every check isolated | 0.0 | 30 | 0 |
| canary:a check that cannot set up its case | 0.0 | 30 | 0 |
| canary:the language engine's word rules | 0.0 | 30 | 0 |
| canary:the rules ledger | 0.0 | 30 | 0 |
| canary:nobody left behind | 2.7 | 30 | 0 |
| canary:bodies take up space | 2.8 | 30 | 0 |
| canary:the continuity engine | 1.0 | 30 | 0 |
| canary:tooltips | 0.6 | 30 | 0 |
| canary:every file parses | 0.1 | 30 | 0 |
| canary:how and the handbook | 0.0 | 30 | 0 |
| canary:determinism | 4.6 | 30 | 0 |
| canary:letting a hero go | 0.0 | 30 | 0 |
| canary:waiting monsters | 7.4 | 30 | 0 |
| canary:nobody left behind | 11.4 | 30 | 0 |
| canary:bodies take up space | 4.3 | 30 | 0 |
| canary:the continuity engine | 2.3 | 30 | 0 |
| canary:tooltips | 1.6 | 30 | 0 |
| canary:every file parses | 0.4 | 30 | 0 |
| canary:how and the handbook | 0.1 | 30 | 0 |
| canary:determinism | 12.3 | 30 | 0 |
| canary:waiting monsters | 31.8 | 30 | 0 |
| canary:sleepers, sitters and the struck camp | 0.3 | 30 | 0 |
| canary:monsters never stand about ignored | 20.7 | 30 | 0 |
| canary:nobody held nose to nose | 7.8 | 30 | 0 |
| canary:calmer numbers | 0.0 | 30 | 0 |

