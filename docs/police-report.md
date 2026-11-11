# Audit & Logic Policing Engine: report

Build `iq-m5-217`, 2026-11-11 08:44 UTC, 36 s. Layers: sim.

**1 errors** (bugs a player can meet) · **1 warnings** (wrong, inconsistent, or against a standing rule) · 1 notes · 0 proposals (what to build or change next).

## Errors

- **language** · 1 lines heard are longer than a bubble takes (84 letters), in dungeon.  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js

## Warnings

- **language** · A voice's stamp again within a few lines: 4 in 3649 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).

## Notes

- **language** · Natural talk: 3649 lines heard (dungeon 1338, road scene 64, camp 274, town 92, hall 61, situations 569, camp happenings 1251); answers 414 (8 with a topic each side), named 2.4%, stamped 1.8%, stiff 0.2%; repeat 18, feeling-announced 5, long 4, stamp-repeat 4. By ear: node tools/talkaudit114.mjs --sample=40.  
  _where:_ tools/talkaudit114.mjs

