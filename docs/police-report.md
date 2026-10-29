# Audit & Logic Policing Engine: report

Build `iq-m5-032`, 2026-10-29 02:00 UTC, 8 s. Layers: static, data, sim, live, advise (quick).

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 3 notes · 4 proposals (what to build or change next).

## Notes

- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..."  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **docs** · src/sim/happen.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/townstage.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.

## Proposals (the advisor)

- **difficulty** · The whole party went down 1 times in 29 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 39 of 70 road and street events never happened in 30 guild-days: master, book, shelter, mud, wisps, rockfall, wedding, ford, waystone, herbs, battlefield, defiled….  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.

