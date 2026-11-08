# Audit & Logic Policing Engine: report

Build `iq-m5-193`, 2026-11-08 14:01 UTC, 57 s. Layers: data, live (quick).

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 8 notes · 0 proposals (what to build or change next).

## Notes

- **furniture in use** · Stood idle all of a played day (natural, never forced): anvil, candles, chainwinch, creels, curio_cabinet, cutwheel, dovecote, f_beam, f_gold, f_maptable, f_stall_b, firepit, hiderack, hitchrail, hotspring, shieldrack, sluicegate, spinwheel, trough, wagon, well.  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 30 of 30 patrons in, 50 in the room; The Grey Heron in Highmoor: 29 of 30 patrons in, 35 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 38 in the room; The Kingsroad Arms in Cinderhold: 30 of 30 patrons in, 37 in the room; The Iron Kettle in Millbrook: 24 of 24 patrons in, 32 in the room.  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 96 of 117 kinds of furniture present were used (21 not); at most 5% of the pieces in sight in use at once (930 looks); 49351 looks at people at their piece, 0 out of reach, 400 off their spot. Kinds used by: staff 81, folk 43, hero 6, sitter 13, watch 1, lamplighter 1, the poor 1.  
  _where:_ src/world/uses.js
- **town life** · 164 performances for 162 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js
- **town life** · Flicker in towns over 43.9 person-minutes (Greywater's square by day 55 people; Highmoor's market at noon 85 people; the Drowned Lantern at night 56 people): order 0.23, facing 0.64, pose 0.87, jitter 14.07 a person-minute.  
  _where:_ src/view/steady.js
- **town life** · 40 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 81% of the time.  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 71% of the time.  
  _where:_ src/view/perform.js

