# Audit & Logic Policing Engine: report

Build `iq-m5-344`, 2026-11-30 15:29 UTC, 0 s. Layers: static (default). 1 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **3 warnings** · 1 notes · 0 proposals.

## Warnings

- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 guilds together in iq-m5-291 (its own entry, guilds-together); M6.4 to M6.6 not yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · ascend100: Ascension from 100: signed off 13 Nov (docs/designs/ascension-design.html); built with the far north after M6.11, nothing of it yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Notes

- **rules** · 156 rule lines in CLAUDE.md, 176 ledger entries: 163 held by checks (7 with a gap noted), 0 by eye only, 14 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Timings

**The slowest ten:** static:the rules ledger 0.1 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.1 | 15 | 4 |

