# Audit & Logic Policing Engine: report

Build `iq-m5-029`, 2026-10-28 17:05 UTC, 211 s. Layers: static, data, sim, live, advise, tools.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 2 notes · 15 proposals (what to build or change next).

## Notes

- **dialogue** · A ranger's line is 93 letters long for a bubble: "Is that the Saint's Relic of the Sixth Dawn? Gerrit, I take ..." (seen 2 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..." (seen 2 times)  
  _where:_ contract at Miller's Barrow (grade 1), party: founders

## Proposals (the advisor)

- **difficulty** · The whole party went down 3 times in 185 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **economy** · Gold piles up: 9,378 on average at day 60 with little to spend it on.  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Add steady sinks that make sense: hero wages by level, hall upkeep by size, gear repairs after contracts, a tithe to the temple for mending, tolls on the roads. Each should be visible on the Guild screen.
- **end game** · At the current pace rank S (600,000 renown) is about 39,858 in-game days away (554 real days at 20 minutes a day); renown is 795 at day 60, rising 15 a day.  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ The user's rule: the end game must be reachable by a casual player with time. Either renown should grow with the grade more steeply, or rank S should need less, or later contracts and world bosses should pay renown in proportion; measure again with the Steward building and recruiting.
- **end game** · Nothing tracks the end game's five requirements (rank S, the Crypt of Ash cleared, top guild by renown 7 days running, the world boss, the random requirement).  
  _where:_ src/sim  
  _fix:_ Track them, show them on the Guild screen without counts that give away the road (each one ticks when met), and end the realm when all five are met.
- **events** · 15 of 70 road and street events never happened in 180 guild-days: master, waystone, defiled, fog, shadow, footman, bout, horse, heckle, ring, dice, veteran….  
  _where:_ 3 fresh guilds, 60 days, no player input  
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
- **skills** · Ascended rare skills need the rite at the Ashgate, which nothing ever grants: they can never be learned.  
  _where:_ src/sim/skills.js  
  _fix:_ Grant the rite at the end of the main story (Act V), or as the reward of a world boss.
- **steward** · After 60 days the guild has built 0.0 room tiers on its own; gold sits at 9,378.  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Let the Steward build by the Charter's Purse (Build: rooms first; Arm: the forge and the armoury; Save: only what pays for itself), and tell it in the feed. The hall is half the game and it stays a ruin unless the player taps.
- **steward** · After 60 days the guild still has 4.0 heroes: the Steward never recruits, so there are no squads, guards or smiths.  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Let the Steward hire a recruit when the barracks has room and the purse allows (one a week at most), choosing callings the guild lacks.
- **supplies** · The party packs and finds torches, but nothing uses them.  
  _where:_ src/sim/run.js  
  _fix:_ Light: deep floors are dark; a torch widens sight (the fog of war) and holds off a shade. Or stop packing them, and drop the line that says they come later.
- **supplies** · The party packs and finds scrolls, but nothing uses them.  
  _where:_ src/sim/run.js  
  _fix:_ A scroll: read once to reveal a floor's map, or to break a ward. Or stop packing them, and drop the line that says they come later.
- **supplies** · The party packs and finds powder bombs, but nothing uses them.  
  _where:_ src/sim/run.js  
  _fix:_ A bomb: thrown at a pack of adds or to blast a cracked wall open (a secret room). Or stop packing them, and drop the line that says they come later.
- **supplies** · The party packs and finds mana draughts, but nothing uses them.  
  _where:_ src/sim/run.js  
  _fix:_ A mana draught: a caster drinks one to cast a skill again at once. Or stop packing them, and drop the line that says they come later.

