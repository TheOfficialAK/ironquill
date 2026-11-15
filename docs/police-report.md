# Audit & Logic Policing Engine: report

Build `iq-m5-290`, 2026-11-15 06:58 UTC, 0 s. Tier: smoke. Layers: static (quick). 1 checks, 1 unchanged since they last ran (cached by their input files).

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **4 warnings** · 1 notes · 0 proposals.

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
- **rules** · ascend100: Ascension from 100: signed off 13 Nov (docs/designs/ascension-design.html); built with the far north after M6.11, nothing of it yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Notes

- **rules** · 136 rule lines in CLAUDE.md, 156 ledger entries: 144 held by checks (5 with a gap noted), 0 by eye only, 11 about the work, 4 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Timings

**The slowest ten:** none.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | unchanged | 15 | 5 |

