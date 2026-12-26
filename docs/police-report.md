# Audit & Logic Policing Engine: report

Build `iq-m5-437`, 2026-12-26 17:08 UTC, 32 s (31 s of checks across 2 workers). Tier: full. Layers: static (quick). 2 checks.

**1 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 0 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **police** · The check was stopped after 1 minutes (twice its budget): stuck in a loop or far too slow. The worker running this check stopped (timeout).  
  _check:_ static:code: no undefined names  
  _where:_ tools/checks.mjs

## Timings

**The slowest ten:** static:code: no undefined names 30.0 s; static:code hidden by a line comment 0.9 s.

**Over budget (1):** static:code: no undefined names 30.0 s of 15 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:code hidden by a line comment | 0.9 | 15 | 0 |
| static:code: no undefined names | 30.0 | 15 | 1 |

