# Audit & Logic Policing Engine: report

Build `iq-m5-276`, 2026-11-13 12:31 UTC, 199 s. Layers: sim (default). 1 checks.

**1 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **2 warnings** · 1 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **language** · 1 lines heard are longer than a bubble takes (84 letters), in situations.  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js

## Warnings

- **language** · Stagey phrasing nobody uses: 2 in 4750 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 2 in 4750 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).

## Notes

- **language** · Natural talk: 4750 lines heard (dungeon 1366, road scene 66, camp 257, town 207, hall 28, situations 1575, camp happenings 1251); answers 542 (10 with a topic each side), named 2.3%, stamped 1.7%, stiff 0.2%; repeat 28, stagey 2, names-heavy 5, reply-offtopic 2, stamp-repeat 2, stamp-heavy 1, feeling-announced 3, long 28. By ear: node tools/talkaudit114.mjs --sample=40.  
  _check:_ sim:language: natural talk  
  _where:_ tools/talkaudit114.mjs

## Timings

**The slowest ten:** sim:language: natural talk 199.1 s.

**Over budget (1):** sim:language: natural talk 199.1 s of 150 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| sim:language: natural talk | 199.1 | 150 | 4 |

