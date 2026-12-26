# Audit & Logic Policing Engine: report

Build `iq-m5-436`, 2026-12-26 16:37 UTC, 191 s. Layers: sim, live (default). 7 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 12 notes · 0 proposals.

## Notes

- **raids** · 6 guilds, 50 days: 7 raids scouted, 7 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _check:_ sim:raids come when they say  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **talk that is true** · veteran, supper or noon, the Company in a dungeon: 27 people on the screen, 3.7 bubbles at once (7 at most), 61 lines a minute.  
  _check:_ live:the hall talks, and says what is so  
  _where:_ src/view/hallmap.js
- **talk that is true** · day120, supper or noon, the Company in a dungeon: 22 people on the screen, 2.9 bubbles at once (8 at most), 52 lines a minute.  
  _check:_ live:the hall talks, and says what is so  
  _where:_ src/view/hallmap.js
- **talk that is true** · day120, supper or noon, the Company home: 25 people on the screen, 3.4 bubbles at once (8 at most), 60 lines a minute.  
  _check:_ live:the hall talks, and says what is so  
  _where:_ src/view/hallmap.js
- **talk that is true** · veteran, night, the Company in a dungeon: 0 people on the screen, 0.0 bubbles at once (0 at most), 0 lines a minute.  
  _check:_ live:the hall talks, and says what is so  
  _where:_ src/view/hallmap.js
- **talk that is true** · Names kept clear of the speech in 12519 frames of a fight.  
  _check:_ live:speech bubbles point at their speakers  
  _where:_ src/view/world.js
- **talk that is true** · the hall at supper: 39 lines, 5 bubbles at most, 0 without room, every pointer looked at.  
  _check:_ live:speech bubbles point at their speakers  
  _where:_ src/view/world.js
- **talk that is true** · the hall at noon: 42 lines, 4 bubbles at most, 0 without room, every pointer looked at.  
  _check:_ live:speech bubbles point at their speakers  
  _where:_ src/view/world.js
- **talk that is true** · Greywater at noon: 27 lines, 4 bubbles at most, 0 without room, every pointer looked at.  
  _check:_ live:speech bubbles point at their speakers  
  _where:_ src/view/world.js
- **talk that is true** · the forward camp at dusk: 7 lines, 3 bubbles at most, 0 without room, every pointer looked at.  
  _check:_ live:speech bubbles point at their speakers  
  _where:_ src/view/world.js
- **white-out** · No game server on port 8765: the white-out frames were not watched (tools/washout116.cjs).  
  _check:_ live:never a white-out in a fight  
  _where:_ tools/washout116.cjs
- **world** · The camp struck: in 18 camps nobody stands inside another while they pack and load.  
  _check:_ sim:the camp struck: nobody stands inside another (iq-m5-290)  
  _where:_ src/view/campstrike.js

## Timings

**The slowest ten:** sim:raids come when they say 102.6 s; sim:time away on one clock 72.6 s; live:speech bubbles point at their speakers 9.1 s; live:the hall talks, and says what is so 6.2 s; sim:the camp struck: nobody stands inside another (iq-m5-290) 0.2 s; live:never a white-out in a fight 0.1 s; sim:two saves: exactly two, never one lost, never without the hold 0.1 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| sim:time away on one clock | 72.6 | 150 | 0 |
| live:never a white-out in a fight | 0.1 | 240 | 1 |
| sim:the camp struck: nobody stands inside another (iq-m5-290) | 0.2 | 150 | 1 |
| live:the hall talks, and says what is so | 6.2 | 240 | 4 |
| live:speech bubbles point at their speakers | 9.1 | 240 | 5 |
| sim:raids come when they say | 102.6 | 150 | 1 |
| sim:two saves: exactly two, never one lost, never without the hold | 0.1 | 150 | 0 |

