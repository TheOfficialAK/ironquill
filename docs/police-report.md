# Audit & Logic Policing Engine: report

Build `iq-m5-275`, 2026-11-13 05:19 UTC, 0 s. Layers: static (default). 1 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **3 warnings** · 1 notes · 0 proposals.

## Warnings

- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); built in M6.1 to M6.6, nothing of it yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Notes

- **rules** · 134 rule lines in CLAUDE.md, 154 ledger entries: 143 held by checks (5 with a gap noted), 0 by eye only, 11 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Timings

**The slowest ten:** static:the rules ledger 0.1 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.1 | 15 | 4 |

