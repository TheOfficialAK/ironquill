# Audit & Logic Policing Engine: report

Build `iq-m5-033`, 2026-10-29 02:07 UTC, 297 s. Layers: static, data, sim, live, advise, tools.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 3 notes · 4 proposals (what to build or change next).

## Notes

- **dialogue** · A ranger's line is 93 letters long for a bubble: "Is that the Saint's Relic of the Sixth Dawn? Gerrit, I take ..." (seen 2 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..." (seen 3 times)  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **long road** · rank E on day 18 (0 real days), lv20 on day 131 (3 real days), rank D on day 138 (3 real days), rank C on day 380 (8 real days), lv40 on day 481 (10 real days), rank B on day 777 (16 real days), lv60 on day 1054 (21 real days); at day 1500: rank B, renown 158,063, top level 64, gold 291,946.  
  _where:_ seed 4100, 1500 days, no player input

## Proposals (the advisor)

- **difficulty** · The whole party went down 1 times in 177 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 13 of 70 road and street events never happened in 180 guild-days: wisps, ford, waystone, defiled, shadow, footman, horse, heckle, apprentice, veteran, watch, sickbed….  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.

