# Audit & Logic Policing Engine: report

Build `iq-m5-318`, 2026-11-18 02:20 UTC, 313 s. Layers: live (default). 1 checks.

**1 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **7 warnings** · 0 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **swap** · A team-up with six took 65 of 187 gold, past its cap.  
  _check:_ live:contracts with five and six  
  _where:_ Low Kings' Rest, six, others friendly

## Warnings

- **stillness** · millers (seed 4114): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 228 s, at 39.7,51.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · mirefane (seed 4182): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 255 s, at 54.7,64.7 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 53,62.5
- **stillness** · millers (seed 4113): Pell Ashdown (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 297 s, at 11.5,25.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 10,23.5
- **stillness** · lowkings (seed 5365): Frost troll whelp (mon), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 93 s, at 7.8,35.1 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 9.5,32.5
- **stillness** · lowkings (seed 5365): Pell Ashdown (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2081 s, at 34.3,54 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal explore at 35.5,63.5
- **stillness** · palewatch (seed 1670912): Pell Ashdown (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 3 at 2188 s, at 23.7,34.8 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal explore at 23.5,31.5
- **stillness** · palewatch (seed 1670912): Howe-runner (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2560 s, at 14.9,33.1. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal quest at 9.5,51.5

## Timings

**The slowest ten:** live:contracts with five and six 313.3 s.

**Over budget (1):** live:contracts with five and six 313.3 s of 240 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| live:contracts with five and six | 313.3 | 240 | 8 |

