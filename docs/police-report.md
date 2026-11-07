# Audit & Logic Policing Engine: report

Build `iq-m5-132`, 2026-11-07 08:12 UTC, 6 s. Layers: static (quick).

**0 errors** (bugs a player can meet) · **1 warnings** (wrong, inconsistent, or against a standing rule) · 5 notes · 0 proposals (what to build or change next).

## Warnings

- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs

## Notes

- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/topfade.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _where:_ src/view/unitlight.js
- **rules** · 97 rule lines in CLAUDE.md, 116 ledger entries: 106 held by checks (6 with a gap noted), 1 by eye only, 10 about the work, 1 not built yet.  
  _where:_ tools/police/rules.mjs

