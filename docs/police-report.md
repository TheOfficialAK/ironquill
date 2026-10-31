# Audit & Logic Policing Engine: report

Build `iq-m5-058`, 2026-10-31 14:08 UTC, 17 s. Layers: static, data.

**0 errors** (bugs a player can meet) · **1 warnings** (wrong, inconsistent, or against a standing rule) · 9 notes · 0 proposals (what to build or change next).

## Warnings

- **tooltips** · The tip "toll": its how is 244 letters (at most 240).  
  _where:_ src/view/tips.js

## Notes

- **docs** · src/sim/questdungeons.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/questrun.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/questart.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **how** · 902 tips say how to get, use or complete their thing (42 only describe); 44 handbook pages, 105 features each with a page; 935 tips lead to their page.  
  _where:_ src/view/tips.js
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)

