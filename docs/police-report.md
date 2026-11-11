# Audit & Logic Policing Engine: report

Build `iq-m5-213`, 2026-11-11 07:56 UTC, 17 s. Layers: live (default). 1 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 8 notes · 0 proposals.

## Notes

- **life in the Quarter** · the old seat in ruins (rank F): 8 people; sleep 34%, meals 12%, work 26%, their own time 29%. By group: hero 34/13/16/37, staff 33/11/35/20 (sleep/meals/work/own); on the move (awake) hero 20%, staff 17%. Free time: fire 1509, read 1094, walk 595, hens 442, chat 429, pipe 387.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 8 at table, sat down over 109 minutes; dinner 8 at table, sat down over 163 minutes; supper 7 at table, sat down over 68 minutes; at most 8% of seats taken, at most 75% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 25 people; sleep 33%, meals 11%, work 31%, their own time 25%. By group: hero 34/13/9/45, staff 34/11/36/19, household 32/9/41/17 (sleep/meals/work/own); on the move (awake) hero 29%, staff 33%, household 47%. Free time: chat 2954, pray 1261, read 1209, drink 1158, fire 1112, walk 1098, pipe 1064, game 1059, watch 754.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: breakfast 16 at table, sat down over 119 minutes; dinner 21 at table, sat down over 158 minutes; supper 20 at table, sat down over 90 minutes; at most 21% of seats taken, at most 80% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 46 people; sleep 33%, meals 10%, work 34%, their own time 23%. By group: hero 30/10/24/36, staff 34/11/36/19, household 33/11/41/15 (sleep/meals/work/own); on the move (awake) hero 34%, staff 34%, household 50%. Free time: chat 7430, pray 4191, game 3312, fire 3192, drink 2877, walk 2809, horses 2655, read 2578, watch 2563, pipe 2226, fish 2042.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 27 at table, sat down over 134 minutes; dinner 33 at table, sat down over 174 minutes; supper 22 at table, sat down over 66 minutes; breakfast 29 at table, sat down over 122 minutes; dinner 25 at table, sat down over 175 minutes; supper 24 at table, sat down over 61 minutes; at most 26% of seats taken, at most 83% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 37 of 38 people spent their own time differently from one day to the next.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 36 people; sleep 0%, meals 15%, work 62%, their own time 23%. By group: hero 0/15/36/49, staff 0/16/65/19, household 0/15/73/11 (sleep/meals/work/own); on the move (awake) hero 38%, staff 29%, household 46%. Free time: chat 1645, drink 1571, fire 1447, pray 1074, read 898, pipe 801, game 517, dog 171.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js

## Timings

**The slowest ten:** live:life in the Quarter: a played day 17.0 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| live:life in the Quarter: a played day | 17.0 | 240 | 8 |

