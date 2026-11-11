# Audit & Logic Policing Engine: report

Build `iq-m5-227`, 2026-11-11 14:13 UTC, 11 s. Layers: static (quick).

**0 errors** (bugs a player can meet) · **1 warnings** (wrong, inconsistent, or against a standing rule) · 9 notes · 0 proposals (what to build or change next).

## Warnings

- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs

## Notes

- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/epicfoes.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _where:_ src/view, src/main.js
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _where:_ src/view/unitlight.js
- **rules** · 123 rule lines in CLAUDE.md, 143 ledger entries: 134 held by checks (7 with a gap noted), 1 by eye only, 9 about the work, 1 not built yet.  
  _where:_ tools/police/rules.mjs
- **sheets** · 65 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, rival, games, commission, buildq, lodgings, curios, beyond; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, settings, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 23 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sheets** · 65 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, rival, games, commission, buildq, lodgings, curios, beyond; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, settings, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 23 sheets used often at two taps or fewer, every sheet at three or fewer.

