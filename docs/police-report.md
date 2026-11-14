# Audit & Logic Policing Engine: report

Build `iq-m5-290`, 2026-11-14 21:40 UTC, 2464 s. Layers: tools (full). 1 checks.

**2 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 1 notes · 0 proposals.

**The run fails:** 2 errors not in the baseline.

## Errors

- **ui** · The UI audit: iPhone 17 Pro · finder: tap: a button "PUT ON" at 310,519 taps 52x38 CSS px (under 40)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro · finder-sheet-request: tap: a button "PUT ON" at 310,560 taps 52x38 CSS px (under 40)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs

## Notes

- **known** · A known failure was not seen: tools:release checks "/The UI audit: .* · tab-heroes-stash: edge: "[^"]*(materials the forge lacked|lacked sent for)[^"]*" crosses a slate/" (owner work-uifix203). If it is fixed, strike it from tools/police/known.json.  
  _check:_ tools:release checks  
  _where:_ tools/police/known.json

## Timings

**The slowest ten:** tools:release checks 2464.3 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| tools:release checks | 2464.3 | 3600 | 2 |

