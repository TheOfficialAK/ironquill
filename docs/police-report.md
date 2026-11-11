# Audit & Logic Policing Engine: report

Build `iq-m5-213`, 2026-11-11 07:44 UTC, 17 s. Layers: live (quick). 1 checks.

**1 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 8 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **life in the Quarter** · the old seat in ruins (rank F): up to 100% of everyone on the move at once (63% at the busiest twentieth of the day): never everyone at once (19.78h: meal:meal free:sit free:stroll free:stroll free:sit work:stand meal:meal free:stroll).  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js

## Notes

- **life in the Quarter** · the old seat in ruins (rank F): 8 people; sleep 34%, meals 12%, work 26%, their own time 28%. By group: hero 34/13/18/36, staff 33/11/35/21 (sleep/meals/work/own); on the move (awake) hero 24%, staff 22%. Free time: read 947, chat 812, pipe 733, walk 732, fire 725, hens 386.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 7 at table, sat down over 140 minutes; dinner 8 at table, sat down over 163 minutes; supper 7 at table, sat down over 112 minutes; at most 8% of seats taken, at most 100% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 25 people; sleep 33%, meals 10%, work 31%, their own time 25%. By group: hero 33/12/10/45, staff 34/10/37/19, household 33/10/40/17 (sleep/meals/work/own); on the move (awake) hero 29%, staff 37%, household 55%. Free time: chat 2167, read 1318, game 1307, fire 1290, drink 1257, pray 1205, walk 1201, watch 1061, pipe 947.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: breakfast 12 at table, sat down over 104 minutes; dinner 22 at table, sat down over 153 minutes; supper 19 at table, sat down over 67 minutes; at most 17% of seats taken, at most 84% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 46 people; sleep 32%, meals 10%, work 35%, their own time 23%. By group: hero 29/10/24/37, staff 34/10/37/19, household 33/11/41/15 (sleep/meals/work/own); on the move (awake) hero 40%, staff 37%, household 56%. Free time: chat 6909, walk 4418, pray 3424, game 3179, drink 3143, fire 3098, watch 2872, horses 2715, read 2165, pipe 2092, fish 1843.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 10 at table, sat down over 118 minutes; dinner 32 at table, sat down over 169 minutes; supper 28 at table, sat down over 91 minutes; breakfast 14 at table, sat down over 118 minutes; dinner 30 at table, sat down over 171 minutes; supper 27 at table, sat down over 71 minutes; at most 23% of seats taken, at most 93% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 35 of 38 people spent their own time differently from one day to the next.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 36 people; sleep 0%, meals 16%, work 61%, their own time 23%. By group: hero 0/13/32/55, staff 0/17/65/18, household 0/17/72/10 (sleep/meals/work/own); on the move (awake) hero 43%, staff 29%, household 59%. Free time: game 1450, drink 1444, chat 1245, fire 1208, pipe 1056, pray 1044, read 786, dog 122.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js

## Timings

**The slowest ten:** live:life in the Quarter: a played day 17.4 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| live:life in the Quarter: a played day | 17.4 | 240 | 9 |

