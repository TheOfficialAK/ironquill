# Audit & Logic Policing Engine: report

Build `iq-m5-343`, 2026-11-29 17:35 UTC, 0 s. Layers: data, static (default). 2 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **21 warnings** · 2 notes · 0 proposals.

## Warnings

- **item sets** · The Pilgrim's Habit: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Gravekeeper's Vigil: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Stitched Light: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lesser Hunt: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Elder Hunt: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight

## Notes

- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **names** · 562 fixed names, none alike; checked against 994 names of the world.  
  _check:_ static:every gear name its own (iq-m5-302)  
  _where:_ src/sim/gearnames.js

## Timings

**The slowest ten:** data:item sets: six sets, bonuses, tips, art 0.1 s; static:every gear name its own (iq-m5-302) 0.1 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| data:item sets: six sets, bonuses, tips, art | 0.1 | 30 | 22 |
| static:every gear name its own (iq-m5-302) | 0.1 | 15 | 1 |

