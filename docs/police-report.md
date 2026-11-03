# Audit & Logic Policing Engine: report

Build `iq-m5-093`, 2026-11-03 10:28 UTC, 2969 s. Layers: live (quick).

**1 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 25 notes · 0 proposals (what to build or change next).

## Errors

- **town life** · Activities never got to in 40 s from a street nearby: gardens, graves.  
  _where:_ src/view/perform.js

## Notes

- **bodies** · Sim runs watched: 79; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 33; the longest overlap: 0.45 s.  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 23 people in view, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 97 people in view, the longest overlap 0.13 s.  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 1357; slipped through (last resort): 62.  
  _where:_ src/view/crowd.js
- **hall rooms** · Rooms judged: 45; furnished 11% to 46% (median 29%); wall pieces 287; faults 0.  
  _where:_ src/view/hallrooms.js
- **life steal** · Seen in fights: drain (warlock); rogue (rogue); blood (berserker); smite (berserker, paladin, warlock, rogue, mage, ranger); gear (warlock, rogue, mage, cleric, knight, paladin, ranger); the same results with the events off.  
  _where:_ src/sim/run.js
- **mood** · Two real contracts: 135 conversations told, 30 of them mood exchanges.  
  _where:_ src/sim/talk.js
- **puzzles** · Contracts played: 8; puzzles solved 42, forced 3, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · Quest contracts played: 8; the aim met in 8.  
  _where:_ src/sim/questrun.js
- **seats** · In Greywater: 93 seats, 14 people sat down in 30 s (at most 10 at once).  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 245 seats, 54 people sat down in 30 s (at most 25 at once).  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 534 seats, 40 people sat down in 30 s (at most 18 at once).  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 46 seats, 5 people sat down in 30 s (at most 4 at once).  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 81 seats, 2 people sat down in 30 s (at most 2 at once).  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 999; people who sat down: 115; faults: 0.  
  _where:_ src/view/seating.js
- **straggle** · Contracts watched: 16; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 4 s; regrouped by the last resort: 3.  
  _where:_ src/sim/run.js
- **swap** · Contracts with five and six (the larger dungeons where they grow) finish, every line names only who is there.  
  _where:_ tools/police/swap.mjs
- **town life** · Flicker in towns over 45.8 person-minutes (Greywater's square by day 50 people; Highmoor's market at noon 99 people; the Drowned Lantern at night 48 people): order 0.41, facing 0.85, pose 0.57, jitter 19.48 a person-minute.  
  _where:_ src/view/steady.js
- **town life** · Greywater: 19 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 93%, gone at two 100%; 9 buildings shut at two, every light out.  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 90%, gone at two 100%; 40 buildings shut at two, every light out.  
  _where:_ src/view/perform.js
- **town life** · 40 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 72% of the time.  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 66% of the time.  
  _where:_ src/view/perform.js
- **walk** · Walking watched: 49.3 min; bunched 7.9%, lockstep 0.5%, crossings 0.10 a minute, starting or stopping together 21.1%.  
  _where:_ src/sim/run.js

