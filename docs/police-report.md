# Audit & Logic Policing Engine: report

Build `iq-m5-093`, 2026-11-03 12:53 UTC, 21 s. Layers: static.

**0 errors** (bugs a player can meet) · **4 warnings** (wrong, inconsistent, or against a standing rule) · 5 notes · 0 proposals (what to build or change next).

## Warnings

- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **rules** · peek: Peeking in is not on main yet; its check comes with the build (homes stay shut is held by "buildings stay shut").  
  _where:_ tools/police/rules.mjs
- **rules** · quest-rework: The quest rework is not on main yet; its checks come with the build.  
  _where:_ tools/police/rules.mjs
- **rules** · answers-3nov-late: Others in the dungeon the whole way is being built; its checks come with that build.  
  _where:_ tools/police/rules.mjs

## Notes

- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **rules** · 91 rule lines in CLAUDE.md, 110 ledger entries: 99 held by checks (5 with a gap noted), 1 by eye only, 10 about the work, 4 not built yet.  
  _where:_ tools/police/rules.mjs
- **text** · Double space in "fff obo  fff"  
  _where:_ src/view/skillart2.js:16
- **text** · Double space in "eee  eee eee"  
  _where:_ src/view/skillart2.js:31

