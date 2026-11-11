# Audit & Logic Policing Engine: report

Build `iq-m5-202`, 2026-11-11 04:43 UTC, 931 s. Layers: live.

**3 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 6 notes · 0 proposals (what to build or change next).

## Errors

- **bodies** · A grade 3 contract at The Pale Watch (seed 4342): Bo and Cy stood 0.16 tiles inside each other for over 0.6 s.  
  _where:_ src/sim/run.js  
  _fix:_ at 2347.3 s, 19.3,64.8
- **bodies** · A race meeting at Brackley Fort: Corvin Ash and Old Pell stood 0.28 tiles inside each other for over 0.6 s.  
  _where:_ src/sim/run.js  
  _fix:_ at 212.6 s, 31.4,7.2
- **nightcamp** · Hollowmere Deep (six, seed 8879): the watch stands 3.9 cells from the doorway an hour into the night.  
  _where:_ src/sim/dungeoncamp.js

## Notes

- **bodies** · Sim runs watched: 87; overlaps past 0.6 s: 2; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 92; the longest overlap: 2.85 s.  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 29 people in view, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 105 people in view, the longest overlap 0.20 s.  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.03 s.  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 2692; slipped through (last resort): 204.  
  _where:_ src/view/crowd.js
- **nightcamp** · Contracts played: 8; nights inside: 22 (the summary model 20); happenings: 15, of them fought: 3.  
  _where:_ src/sim/dungeoncamp.js

