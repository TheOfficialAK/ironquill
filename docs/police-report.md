# Audit & Logic Policing Engine: report

Build `iq-m5-030`, 2026-10-28 23:20 UTC, 17 s. Layers: static, data, sim, live, advise (quick).

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 1 notes · 6 proposals (what to build or change next).

## Notes

- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..."  
  _where:_ contract at Miller's Barrow (grade 1), party: founders

## Proposals (the advisor)

- **difficulty** · The whole party went down 1 times in 29 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **end game** · At the current pace rank S (600,000 renown) is about 9,671 in-game days away (193 real days for a casual player); renown is 420 at day 30, rising 62 a day.  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ The user's rule: the end game must be reachable by a casual player with time. Either renown should grow with the grade more steeply, or rank S should need less, or later contracts and world bosses should pay renown in proportion; measure again with the Steward building and recruiting.
- **events** · 40 of 70 road and street events never happened in 30 guild-days: master, book, deserters, escort, chapel, hanged, highwayman, wedding, ford, waystone, rivalblock, wreck….  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.
- **scenes** · Street events (25) and town events (16) are still lines in the feed, not played in the town scenes.  
  _where:_ src/sim/events.js  
  _fix:_ Play them inside the town (a brawl in the tavern, a thief running across the square, a fire with a bucket line), as the road events are on the road.

