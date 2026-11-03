# Audit & Logic Policing Engine: report

Build `iq-m5-112`, 2026-11-03 17:42 UTC, 10476 s. Layers: live.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 31 notes · 0 proposals (what to build or change next).

## Notes

- **bodies** · Sim runs watched: 87; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 127; the longest overlap: 0.35 s.  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 22 people in view, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 108 people in view, the longest overlap 0.20 s.  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 2861; slipped through (last resort): 173.  
  _where:_ src/view/crowd.js
- **buildings** · town: 58 closed buildings ticked 12 s at noon with nobody followed: 0 opened without a reason.  
  _where:_ src/view/citymap.js tick (openFor)
- **buildings** · saltmere: 243 closed buildings ticked 12 s at noon with nobody followed: 0 opened without a reason.  
  _where:_ src/view/citymap.js tick (openFor)
- **dialogue** · A ranger's line is 91 letters long for a bubble: "Is that the Carved Die of the Pale Watch? Halvard, I take ba..." (seen 2 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A mage's line is 82 letters long for a bubble: "I have read about the Bracers of Hollowmere. I did not expec..." (seen 8 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **dialogue** · A cleric's line is 82 letters long for a bubble: "Somebody hid that hoping we would not come. We came. Well do..." (seen 6 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **hall rooms** · Rooms judged: 45; furnished 11% to 46% (median 29%); wall pieces 287; faults 0.  
  _where:_ src/view/hallrooms.js
- **heroes** · Floor loot over 16 contracts: 249 pieces left by foes, 249 taken from the floor (115 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice.  
  _where:_ src/sim/run.js
- **life steal** · Seen in fights: drain (warlock); rogue (rogue); blood (berserker); smite (paladin, rogue, berserker, warlock, mage, ranger); gear (rogue, paladin, cleric, mage, knight); the same results with the events off.  
  _where:_ src/sim/run.js
- **mood** · Two real contracts: 111 conversations told, 27 of them mood exchanges.  
  _where:_ src/sim/talk.js
- **puzzles** · Contracts played: 24; puzzles solved 110, forced 4, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · Quest contracts played: 32; the aim met in 30.  
  _where:_ src/sim/questrun.js
- **seats** · In Greywater: 93 seats, 20 people sat down in 60 s (at most 15 at once).  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 245 seats, 84 people sat down in 60 s (at most 33 at once).  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 534 seats, 71 people sat down in 60 s (at most 20 at once).  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 46 seats, 7 people sat down in 60 s (at most 5 at once).  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 81 seats, 3 people sat down in 60 s (at most 3 at once).  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 999; people who sat down: 185; faults: 0.  
  _where:_ src/view/seating.js
- **straggle** · Contracts watched: 40; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 9 s; regrouped by the last resort: 16.  
  _where:_ src/sim/run.js
- **town life** · Flicker in towns over 135.3 person-minutes (Greywater's square by day 65 people; Highmoor's market at noon 122 people; the Drowned Lantern at night 68 people): order 0.71, facing 0.61, pose 1.02, jitter 19.94 a person-minute.  
  _where:_ src/view/steady.js
- **town life** · Greywater: 19 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 93%, gone at two 100%; 9 buildings shut at two, every light out.  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 90%, gone at two 100%; 40 buildings shut at two, every light out.  
  _where:_ src/view/perform.js
- **town life** · 117 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 66% of the time.  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 66% of the time.  
  _where:_ src/view/perform.js
- **walk** · Walking watched: 270.3 min; bunched 9.1%, lockstep 1.2%, crossings 0.18 a minute, starting or stopping together 21.8%.  
  _where:_ src/sim/run.js
- **weather** · The frame-by-frame weather check was skipped (serve the folder and set PORT to include it).  
  _where:_ tools/weathershots94.cjs

