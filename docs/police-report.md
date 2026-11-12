# Audit & Logic Policing Engine: report

Build `iq-m5-272`, 2026-11-12 15:49 UTC, 1514 s (3822 s of checks across 3 workers). Tier: touched. Layers: static, data, world, sim, live (quick). 207 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **35 warnings** · 347 notes · 0 proposals.

## Warnings

- **handbook** · The page "Time, speed and time away": WHAT YOU DO is 433 letters (at most 330: concise).  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **language** · Stagey phrasing nobody uses: 1 in 4174 lines heard (in situations; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 2 in 4174 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 404 s, at 47.3,17.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 49,19.5
- **stillness** · ashfen (seed 1707): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2620 s, at 33.3,51.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 35,52.5
- **stillness** · quietbells (seed 1708): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4045 s, at 75.1,25.9. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 72.5,22.5
- **stillness** · a run: Skeleton (skel), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 7 s, at 31.9,32 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · catacombs (seed 8102): Barrow-wight (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 418 s, at 17.3,10.2 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts against the new families  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal push at 13,55.5
- **stillness** · lowkings (seed 8104): Ashith the Unbound (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2491 s, at 60,20.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts against the new families  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 61,26.5
- **stillness** · ashfen (seed 8103): Ashgath the Gutter-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 217 s, at 6.3,46.7 (and 7 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts against the new families  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 9,41.5
- **stillness** · quietbells (seed 8105): Vulzul the Giant-Jarl (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3112 s, at 71.5,68.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts against the new families  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 71,72
- **stillness** · quietbells (seed 4405): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3119 s, at 59.7,77.5 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 58,80
- **stillness** · catacombs (seed 4419): Ashzul the Bone Lord (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2078 s, at 64.5,29.5 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 60.5,35.5
- **stillness** · quietbells (seed 905): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3870 s, at 67.5,67.8 (and 12 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 65,76
- **stillness** · catacombs (seed 915): Ashzul the Bone Lord (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2157 s, at 36.5,46.5 (and 11 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 41,50.5
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 866 s, at 67.4,27.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · hollowmere (seed 1664832903): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 6177 s, at 46.2,95.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 48,94
- **stillness** · ashfen (seed 8359): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1988 s, at 13,25.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 9,26.5
- **stillness** · lowkings (seed 8412): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2434 s, at 10.1,37.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 10,37
- **stillness** · quietbells (seed 8465): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3731 s, at 12.3,57.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 13,55.5
- **stillness** · hollowmere (seed 8518): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 5914 s, at 24.4,79.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 27,80.5
- **stillness** · ashencourt (seed 8571): Ulek the Ember Prophet (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4510 s, at 53.3,21.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 51.5,22.5
- **stillness** · ash (seed 8624): Vampiric cave troll (mon), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4053 s, at 55.6,91.7 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal none
- **stillness** · scene waylay (seed 320): The Gilded Horn (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 41 s, at 32.4,16.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason between blows; goal none
- **stillness** · palewatch (seed 5298): Burning ashen summoner (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 489 s, at 47.3,19.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 51.5,19.5
- **stillness** · gloamfen (seed 5379): Odrin (warlock), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 607 s, at 34.3,41. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal explore at 26.5,41.5
- **stillness** · gloamfen (seed 7995): Tharmor the Charnel Brute (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2610 s, at 8.9,33.8. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 9,40
- **stillness** · sixthdawn (seed 15914): Vulra the Ember Prophet (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 628 s, at 35.7,60.3 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · barrowdown (seed 4680): Ashoth the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1952 s, at 40.3,65.1. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 43,66.5
- **stillness** · seasaint (seed 6524): Tam (cleric), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 540 s, at 8.6,11. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason holding a line; goal none
- **stillness** · quietbells (seed 6537): Ulra the Candle-Eater (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 844 s, at 50.5,28.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 46,25.5
- **stillness** · scene ambush (seed 117): Bandit (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 27 s, at 24.6,14.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason stunned; goal none
- **tactics** · The path guardian (knight) was not played.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ tools/police/tactics.mjs

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 780 backs drawn of 780 wanted; 135 composed looks checked; the atlas 512 x 5423.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **batch three** · 5 long stays in Cinderhold and nobody took up "furnacenight" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Thornby and nobody took up "hedgelay" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Gullhaven and nobody took up "moontide" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Gullhaven and nobody took up "eggs" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Varrow Mill and nobody took up "loafmass" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Ashcombe and nobody took up "roadfeast" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Morrandt and nobody took up "holdnight" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · Played 5 long stays in each place of the third batch: town militia 7; highmoor threads 7 localfit 4 beggarking 1; saltmere localfit 4 gullrock 20 freetrade 3; cinderhold cutters 16 localfit 4; hrimgard holmgang 3 localfit 4 icefish 10; reedmarsh knotcords 7 localfit 4 lowwater 8; millbrook millwheel 5; thornby drovers 3; fenwick herbround 3 thatchbee 3; ashby cairns 1 burnerstale 5; coldwater passlog 7 lasthearth 2; gullhaven ; varrowmill patronask 5 seatcourt 19; ashcombe patronask 3 seatcourt 19; morrandt seatcourt 19 patronask 3 seathunt 16; cragfoot fellguide 5 mulestring 54 felllamp 9; fernhythe felling 52 wealdmoot 5 firstloaf 5; renown by place: town 0, highmoor 16, saltmere 27, cinderhold 3, hrimgard 12, reedmarsh 0, millbrook 0, thornby 0, fenwick 0, ashby 0, coldwater 8, gullhaven 0, varrowmill 0, ashcombe 3, morrandt 9, cragfoot 11, fernhythe 18; worst wound 6 h.  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits.js
- **batch two** · 5 long stays in Greywater (about 25 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Cinderhold (about 25 days) and nobody took part in its "anviltrial" (it comes round every 28 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Gullhaven and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashcombe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fernhythe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 5 long stays in each lasting place: courtday 10, launch 4, anviltrial 0, saga 2, stiltraces 13, regatta 0, barrowwatch 23, colt 9, wisps 17, clamp 12, flock 5, lifeboat 3; renown over all those stays, by place: town 39, highmoor 168, saltmere 54, cinderhold 24, hrimgard 102, reedmarsh 14, millbrook 31, thornby 113, fenwick 42, ashby 27, coldwater 120, gullhaven 153, varrowmill 61, ashcombe 62, morrandt 13, cragfoot 78, fernhythe 60.  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/pastimes.js
- **bestiary** · 22 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **boss mechanics (iq-m5-226)** · 59 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 7 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · Sites laid out: 16; builders' jobs 384, poses mallet, haul, kneel, hoist, saw.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 379.  
  _check:_ world:building sites: every stage drawn for every room and tier  
  _where:_ src/view/buildart.js
- **building site** · The Quarter's talk about the building work: 136 lines in 8 situations and every voice (kept private).  
  _check:_ data:building sites: stages, kit, poses  
  _where:_ src/view/buildsite.js
- **buildings** · town: 71 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **buildings** · saltmere: 242 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 11, fords 7, bridges being mended 7 and mended 7 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **deep seam** · 8 stays in Cinderhold: 4 shifts, 1 breakthroughs (an old tunnel).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/epicfoes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **epic foes** · Epic runs: hidden 10, puzzle 25, melt 32, butt 4, pounce 11, dive 2, gust 1, gnash 3, tunnel 2, cavein 2, rot 3, bloom 2, thorns 1, rime 5, gale 3, whiteout 2.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ tools/epicfoes190.mjs
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _check:_ data:the epic quests' foes and puzzles  
  _where:_ src/sim/monsters.js
- **epics** · The pilot paid 169.6 renown an hour of the clock against 136.3 from 2 contracts at Grade VI (125%); 108 game hours, 90 minutes at normal speed.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 22 laid out, 22256 things placed (10341 sprites drawn as their 3D models, 11915 as lit sprites, of which 2761 indoors, 473 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 39608 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 6 laid out, 8473 things placed (2265 sprites drawn as their 3D models, 6208 as lit sprites, of which 430 indoors, 6 cramped by the catalogue's reasons, 0 lying low on the ground), 6839 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 15 laid out, 1545 things placed (221 sprites drawn as their 3D models, 1277 as lit sprites, of which 117 indoors, 9 searched by the catalogue's reasons, 0 lying low on the ground), 221 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 46 laid out, 5206 things placed (985 sprites drawn as their 3D models, 4221 as lit sprites, of which 2486 woods by the catalogue's reasons, 0 lying low on the ground), 1560 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 2 laid out, 326 things placed (52 sprites drawn as their 3D models, 274 as lit sprites, of which 161 woods by the catalogue's reasons, 0 lying low on the ground), 78 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 2 laid out, 548 things placed (82 sprites drawn as their 3D models, 466 as lit sprites, of which 219 woods by the catalogue's reasons, 0 lying low on the ground), 98 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 2289 pieces of country in 12 chunks baked, 2032 casting their shadow, 0 with their own baked in, 257 field bounds lit as built, 0 under 5 px lying in the grass; 42 draws of the living layer read, each with its shadow.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ view/realmmap.js
- **follow-ups** · Squads' quests and standing: 48 quests settled, every town's regard as it was.  
  _check:_ sim:squads' quests never move standing  
  _where:_ src/sim/squadquests.js
- **follow-ups** · A giant's places: 12 floors, 818 pieces at 1.45 times a person's.  
  _check:_ world:a giant's furniture in the Howe  
  _where:_ src/world/rules.js GIANT_SCALE
- **follow-ups** · Unlearned skills hidden: 81 heroes read (every calling and path, levels 1, 40, 100).  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/sim/skills.js
- **follow-ups** · The Company's rows on one page: 400 sheets paged.  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/view/uiengine.js
- **furniture in use** · 15600 pieces people use in five towns, the Quarter and a camp; 14097 (90%) with a free side, its user turned to it; 119 kinds; 18105 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **furniture in use** · Catalogue furniture: 156 used at their work, 12 seats, 10 beds, 112 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **gathering** · 7 places built: 41 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 2 guilds, 14 days: 62 pieces worn by the player's hand, 36 kept for a hero, 18 wounds tended by field care.  
  _check:_ sim:gear and care  
  _where:_ tools/police/gearcare.mjs
- **gear G1** · Damage a second across each calling's bases: knight 3.1%, ranger 0.0%, mage 0.0%, cleric 0.0%, paladin 3.1%, berserker 3.1%, rogue 4.6%, warlock 0.1%, bard 3.1%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 94%, ranger Longbow 92%, ranger Recurve 92%, mage Rod 99%, warlock Staff 96%, bard Arming Sword 92%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · A played contract's haul: 12 pieces (12 worn on the way), worn.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/haul.js
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G2** · Fight affix cues in two contracts: bleed 613, sear 631, link 298, fin 310, skill 189, chill 317, wind 16.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js
- **gear G2** · 3 parties set down in the lair after pressing on each decide at once.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js pickGoal
- **gear G2** · Close quarters at +20%: +19% damage measured.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js fightAffix
- **gear G2** · Far shot at +20%: +20% damage measured.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js fightAffix
- **gear G2** · 7153 of 7800 affixes rolled with a range, 10.5% of them top rolls.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G2** · Damage a second across each calling's off-hand pieces: knight 0.3%, mage 2.2%, cleric 2.2%, paladin 0.4%, berserker 2.8%, rogue 0.2%, warlock 2.2%, bard 0.0%.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/bases.js
- **gear G2** · kit 0.76 (expected 4.10): master's health 117% of a full match; kit 0.95 (expected 4.10): master's health 117% of a full match; kit 1.19 (expected 4.10): master's health 117% of a full match; kit 1.52 (expected 4.10): master's health 117% of a full match.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/run.js partyStrength
- **gear G2** · The Steward's line: "The Steward fitted the Blade of the Test on Brann (+25% damage a second); the Sturdy Flail went to the stash. | The Steward cleared out what nobody can use: 2 salvaged.".  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/guild.js fitLine
- **gear G2** · 4 older saves keep every piece's affixes as they were.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/save.js
- **gear G2** · Ranges, top rolls, the fight affixes' words, the off hand's traits, the boss match, the Steward's fit and old pieces all hold.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G3** · 4000 legendary and ancestral finds: 23% named uniques, 45 powers rolled.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/powers.js
- **gear G3** · The Steward counts a power: Brann's amulet 3.4% plain, 5.4% with Sunward Mercy.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/run.js heroFight
- **gear G3** · The Roll learns the stronger of two, keeps each item once, and imprints the same piece: Talisman of Sunward Mercy.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/forge.js
- **gear G3** · CHOOSE AFFIX rolls the chosen affix and only it, the plan names it before paying, and with no pick the Steward's stays.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/forge.js
- **gear G3** · 6 older saves keep every piece as it was (0 legendary and ancestral pieces among them).  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/save.js
- **gear G3** · Every legendary and ancestral base has its look: in hand for every calling and band, 98 icons, each with its floor sprite.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ tools/art/gear182.py
- **gear G3** · The powers, their rolls and size, the Steward's count, the Roll, imprinting, old pieces and the art all hold.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/powers.js
- **grand** · Grand floors built: 118 at 22 great places (four and six); corridors carved wide 2799; barriers across them 134; chasms with their bridges 95; set pieces 218; rooms of other shapes 1283.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **guildname** · Seed 4411: renamed on day 7 and played to day 12: 5101 lines in the save (76 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 7 and played to day 12: 4989 lines in the save (61 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ src/sim/names.js founderFamily
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _check:_ data:the guild's name and banner  
  _where:_ src/sim/guildname.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _check:_ static:the guild's name in the source  
  _where:_ src
- **gull rock** · Saltmere: 5 sails to Gull Rock in 8 stays (2 rough, the sea cave fought 1, cleared 1, 1 relic leads).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/gullrock.js
- **hall rooms** · Rooms judged: 60; furnished 11% to 50% (median 29%); wall pieces 389; faults 0.  
  _check:_ live:the hall's rooms furnished, back walls standing  
  _where:_ src/view/hallrooms.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 29.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
- **handbook** · The handbook maps "tales of the roads", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "text size", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "commission deeds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "item sets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "set seals", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "a set's quest", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the bell when raiders pass", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the party finder", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "finder runs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "settings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "screensaver", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Heat dial", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Heat deeds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "stress", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the check of nerve", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "honours", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "fears", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "virtues", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the houses' seats", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "local crafts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "towns that compete", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Greywater militia", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Gull Rock", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new tenants", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rumours of dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "dungeon settings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "above-ground dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "monster families", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "others in dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treasure hunters", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beyond the dungeon", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad fights", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad quests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "captains", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "standing orders", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Muster board", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the renown pool", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad purses", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "following squads", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "epic journeys", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "epics", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "havens", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treks", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Karrowdeep", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "high country", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Larkspire", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "makers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "leaf-runes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "story journeys", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "skyiron", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Underway", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "budgets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "fight plan", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "crimson mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "saved skills", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "focus mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kill order", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "shield mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pennant mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "regroup", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pull", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "callings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the party rule", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rage", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "aura", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "leap", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "life steal", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "bloodlust", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "partyRule", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "subclass", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "paths", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "reading gear", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the item card", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "weapon bases", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the haul", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "loot beams", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "gear swaps", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kept pieces", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Company's camp", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "camping", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "build queue", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lent heroes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sleepers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "field dressings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mending draughts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "friendly telegraphs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lodgings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "retainer", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "roster", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "collections", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Book of Deeds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Hall of Fame", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "tracked quests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pursued quests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest givers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "keepers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "haggling", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest choices", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "turning points", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "time limits", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the purpose of a visit", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "events on the water", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 312 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heroes** · Floor loot over 8 contracts: 168 pieces left by foes, 167 taken from the floor (75 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice; 1 lying when the whole party fell (left by the rescue, as designed).  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/run.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 1066 weapons and off-hands, 373 icons, 258 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **how** · 1832 tips say how to get, use or complete their thing (45 only describe); 75 handbook pages, 126 features each with a page; 1863 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 105 buildings to visit checked, each with someone in charge (42 keepers of the view's own, the rest the town's people, who open the talk card).  
  _check:_ data:the keeper's card in person only  
  _where:_ src/sim/keepertalk.js
- **keepers** · 51 keepers' rumours heard in person across the lasting places: 5 dungeons and 12 legends charted, once a stay each.  
  _check:_ data:keepers' rumours charted  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 7 bouts in 8 stays, 4 won.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **lair** · Floors built: 220; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **language** · A guild played 8 days (seed 5150): 1194 lines in its save read as the player reads them.  
  _check:_ sim:language: the save as read  
  _where:_ tools/police/sim.mjs player
- **language** · Natural talk: 4174 lines heard (dungeon 1080, road scene 51, camp 225, town 133, hall 26, situations 1408, camp happenings 1251); answers 451 (12 with a topic each side), named 2.0%, stamped 1.6%, stiff 0.2%; repeat 19, long 18, stamp-repeat 2, names-heavy 5, feeling-announced 3, reply-offtopic 1, stagey 1. By ear: node tools/talkaudit114.mjs --sample=40.  
  _check:_ sim:language: natural talk  
  _where:_ tools/talkaudit114.mjs
- **language** · 2 contracts and a guild's days read for raw numbers: 493 lines.  
  _check:_ sim:no raw numbers on any surface  
  _where:_ tools/police/numbers215.mjs
- **language** · 2 contracts played: 156 chronicle lines read for raw decimals (5 of them a hero fitting a find).  
  _check:_ sim:no raw decimals in the chronicle  
  _where:_ src/sim/run.js
- **language** · Line breaks: 1558 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 32052 lines from 307 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **language** · Talk for every new feature: 26 builds, 57 situations forced on and heard; the bank holds 398 lines, 194 exchanges, 47 for townsfolk, 32 for keepers, 48 for the household, 29 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · Words that fit the speaker: 19019 lines filled for 54303 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 1 turned away by a gate (the casting or the bubble) (conversations 1); reasons: speaks of their blade without one 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **legends** · Cinderhold: its legend heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Hrimgard: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Highmoor: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Reedmarsh: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Coldwater: its legend heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Saltmere: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **life steal** · Seen in fights: drain (warlock); gear (paladin, warlock, rogue, cleric, mage); smite (paladin, berserker, warlock, rogue, mage, ranger); blood (berserker); rogue (rogue); the same results with the events off.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/run.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **lighting** · 48 people measured across 12 lit frames (22 of them cut by an edge when lit the old way).  
  _check:_ live:people lit as a whole  
  _where:_ tools/unitlight113.cjs
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **monbacks** · 102 monster backs drawn of 102 wanted; 54 side-on looks on their gaits; 70 of 70 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **outskirts** · Round the towns: Fenwick withyfence 35, peatbank 5, peatstack 6; Ashby spoilheap 10, rails 2, f_orecart 3, fallenframe 1, slagheap 4, oldadit 1. Past the scenes' edges: fen road 7, ash road 6.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **packs** · 9 callings in 4 kinds of kit, each drawn from the front and from behind either way, at most 56 fills a hero a frame.  
  _check:_ data:packs on the road: every calling, front and back  
  _where:_ src/view/travelkit.js
- **peek** · town: panned over 15 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · saltmere: panned over 15 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · millbrook: panned over 15 spots; 3 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peekfade** · saltmere: 6 rooms that something stands before; 4 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _check:_ live:the room peeked into, seen  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **peekfade** · highmoor: 16 rooms that something stands before; 4 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _check:_ live:the room peeked into, seen  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **place first** · Greywater: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 31% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 28% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 30% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 23% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 23% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Varrow Mill: 19% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashcombe: 23% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Morrandt: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cragfoot: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fernhythe: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **puzzles** · Floors built: 234; with puzzles 234; secret rooms 167; chasms 112; side wings 181.  
  _check:_ world:sprawling floors  
  _where:_ src/sim/sprawl.js
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **puzzles** · "lampscript:tally" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **puzzles** · "cagelift:ore" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **quests** · 1 guilds, 15 days: 2 pursued (2 in hand in time), 0 haggles, 2 choices answered, 0 quests late, 0 lapsed; the story's step gaps 1, 11 days.  
  _check:_ sim:the quest rework: pursued, haggled, chosen, paced  
  _where:_ src/sim/questlog.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _check:_ data:the quest rework: givers, terms, choices, limits  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 71; the wall builds from 561 parts.  
  _check:_ data:scene closings, the quest log, the wall  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _check:_ data:quest dungeons  
  _where:_ src/sim/arcs.js
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **realm map** · Thawmoot: 99 chunks; eeltrap 53, game:deer 19, game:hare 49, game:heron 32, hedge 1337, mill 15, peat:cut 23, peat:stack 35, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 702, wattle 31, well 7, withy 122, work:adit 10, work:frame 8, work:pit 15, work:rails 39, work:scrub 76, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.5% (0.5% before iq-m5-209, 1.4% without the pass), cinder 4.9% (7.6% before iq-m5-209, 9.2% without the pass), heartland 4.3% (2.6% before iq-m5-209, 6.1% without the pass), vellmarch 3.8% (3.8% before iq-m5-209, 4.3% without the pass), gloamfen 0.9% (1.0% before iq-m5-209, 1.0% without the pass); Heartland hedge pieces 1276 (2231 before); placing 102 ms a chunk (100 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **renown caps** · Highmoor: 16 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Saltmere: 27 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Fernhythe: 18 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **rivals** · 1 guilds, 45 days: 1 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _check:_ sim:rivals drawn to the Company's dungeon  
  _where:_ src/sim/rivals.js pullTo
- **road scenes** · Road events by staged and fired leg: foot>foot 16, coach>coach 5, foot>camp 9.  
  _check:_ sim:road events on the leg they were staged for  
  _where:_ src/sim/events.js
- **rules** · 131 rule lines in CLAUDE.md, 151 ledger entries: 142 held by checks (5 with a gap noted), 0 by eye only, 10 about the work, 2 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-272); add them at release: node tools/savecompat.mjs --make .  
  _check:_ data:the save corpus and migrations  
  _where:_ tools/savecorpus/
- **scenefix204** · Road events by how the Company travels, the coach in a scene, the fade and the closing card; words that fit the hand; "on the way" only on the way: checked.  
  _check:_ data:road scenes by the way of travel, words that fit the hand  
  _where:_ src/sim/events.js
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene toll)
- **scenes** · Scene "passenger": a long bubble (56 letters): "There is a place up there the old folk will not go near."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene passenger)
- **scenes and portraits** · 416 busts painted (52 people, 8 expressions), with blinks, breaths, speech and both facings.  
  _check:_ data:scenes and portraits: the rig, the layouts, the tips  
  _where:_ src/view/bustrig.js
- **seats** · Seats in the registry: 14 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **sheets** · 67 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, annals, rival, games, commission, buildq, lodgings, curios, beyond, fitpick; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, settings, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 23 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _check:_ data:numbers the user signed off  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _check:_ data:every skill its own animation  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.31% of a dark view near white (p_interv); 105 foe moves each drawn, warnings red and orange, theirs never gold.  
  _check:_ data:skill and foe effects  
  _where:_ src/view/spells.js
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _check:_ sim:squads prefer a healer seat  
  _where:_ src/sim/squads.js form
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _check:_ data:a Company of six: seats, founders  
  _where:_ src/sim/trip.js bigOf
- **tactics** · Line-ups 8 at Grades 5: 654 plans, 84% of blows on the called foe, 1% of rethinks leave a living focus, longest fight 30 s; foe archers at the back line 0% (I, II) and 33% (V up), brutes at the front 100%; 8 line-ups planned for, 17 paths.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Several parties: 17780 ally-ticks teamed up, 1039 foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally 7.7% of 10520 shooting ticks; a rival's brawl fought; 10 road fights, 183 plans; 2 raids planned for.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · The ground: 4 line-ups at Grades 3, 5, Careful with Hold the doorways and Steady, 392 fights: 1 pulls and 9 passages held (3 line-ups), 80 s held, 4 regroups (chased, joined); a friend standing in the firing lane 6.8%, the back line in cover 53.3%, the cleric 3.4 paces from the tank; foes: 1384 ticks screened, 2008 ticks hanging back, 38 flights.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Freezes and retreats: 5 contracts (2 at level, Grades 5; 3 four levels under with three heroes), 40 fight-minutes: 1 group freezes, 2 heroes idle over 6 s, 0 left behind; wins 1 at level and 2 under; retreats tried 2, got clear 0; 17 stair reads, turned back 0 at level and 0 under.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Timing and leaders: 10 contracts (5 line-ups at Grades 5, 7, 11 paths): stuns in hard fights 127 (65% on danger); big skills kept 1063 times near 18 lairs, 145 spent in a master's or lieutenant's fight, 25% (18 of 72) still coming back when a master or lieutenant was met; 238 heavy blows on a marked foe, 7055 waits for a mark; 18 heals and wards ahead (10 met by the blow), 10 of 163 telegraphed blows met so; 90 masters' calls, servants on the called 59%; 2913 guard ticks, between 28%; 44 summonings by the back line; 15 road fights (0 lost), blades on the call 76%; 3 raids.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
- **talk147** · Parts cast over the library, cleric: Brann 2109, Wren 2460, Odrin 1992, Brynja 1848, Mirela 1671.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, knightRogue: Brann 2311, Wren 1523, Odrin 1586, Brynja 1670, Tamsin 1423, Corwin 1483.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, bardWarlock: Brann 2181, Wren 2025, Odrin 1077, Brynja 1944, Columba 1889, Ylva 958.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, clericRogue: Brann 2162, Wren 1522, Odrin 1613, Brynja 1893, Mirela 1684, Corwin 1494.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · A Company of five or six: 108 newcomer conversations (welcome 31, history 16, past 7, settling 28, friends 16, belong 10), 24 a cleric's (16 with the Paladin), 18 for five or six; views: 47 newcomer exchanges, 28 single lines, 12 group exchanges; muttering for rogue, warlock, bard, cleric.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/newtalk.js
- **tenants and tales (iq-m5-188)** · New tenants in 24% of 3720 resettlings worked out.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/tales.js
- **the five ticks (iq-m5-265)** · 121 resettlings with new tenants: the news wrong about 27% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the water lapping** · The realm map: 543 lap points on its rivers and lakes over the chunks looked at; 9 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **tooltips** · 1877 tips in the glossary, every one complete and within the card.  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **town life** · 22 businesses played in towns: the business, then the rest of the stint spread over what is done there.  
  _check:_ live:town life: business, then a spread  
  _where:_ src/view/perform.js
- **town life** · 170 performances for 168 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **treasury** · Save, 40 days with a relic lot every week: the Steward bid on 2 (seasons 2), won 1.  
  _check:_ sim:the Steward's relic bid under Save  
  _where:_ src/sim/auction.js stewardRelicBid
- **ui** · 2 contracts: 101 chronicle lines read at the iPhone 16 Pro's width, the longest 2 lines.  
  _check:_ sim:the chronicle in three lines  
  _where:_ src/view/hud.js ticker
- **ui** · Tap areas: 2149 buttons grown on 400 random screens, none overlapping or off the screen.  
  _check:_ data:tap areas grown, never shared  
  _where:_ src/view/tapslop.js
- **ui** · Numbers tinted whole: ranges, codes and wrapping checked; 180 item card ranges tinted whole.  
  _check:_ data:numbers and ranges one colour, whole  
  _where:_ src/gfx/legible.js
- **ui** · The forward camp's question and the deeper dungeons' note: every button pressed does its work (the realm and the hall).  
  _check:_ live:decision cards' buttons pressed  
  _where:_ tools/cardpress113.cjs
- **waits** · What waits: 8 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 312868 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 39 weather layers drawn frame by frame in the browser.  
  _check:_ live:weather frame by frame  
  _where:_ tools/weathershots94.cjs
- **white-out** · Fights watched frame by frame: 1200 frames watched; the worst jump over the quiet floor 26 (at most 38) no white-out  
  _check:_ live:never a white-out in a fight  
  _where:_ tools/washout116.cjs  
  _fix:_ see /tmp/police-washout
- **world** · places' own looks: 17 lasting places in 9 styles, every set of looks its own; 37 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-269)
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · Dungeon dressing (view only): 30 floors, 91 flat pieces and 11.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · Standing dressing by the room's kind (iq-m5-209): 84 floors, 1128 rooms, 0.77 standing pieces a room (10.3 a floor), 60% of rooms bare; 8.8 ms a floor (worst 115), 37 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · Highmoor (capital): a great city 352 cells across, 538 buildings in its quarters (craft 66, mid 188, merchant 78, noble 74, poor 82, old 8, suburb 15); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 15 suburban houses.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 232 cells across, 242 buildings in its quarters (sailor 42, merchant 25, mid 74, noble 25, poor 60); squares: market; landmarks: shipyard, lighthouse.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 212 cells across, 206 buildings in its quarters (craft 14, miner 48, mid 87, poor 48); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Checked 90 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (18% of the ground taken), 8 towns (17% of the ground taken).  
  _check:_ world:places as built  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 17 lasting places.  
  _check:_ world:places as built  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _check:_ world:places as built  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater: the Grey runs along the town's south edge on the realm map as in the town (54 from its middle), under 1 bridge.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · Cinderhold: the Sallow runs down through the town east of its square on the realm map as in the town, under 3 bridges.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · Reedmarsh: a town on stilts over the fen, the Sallow through it on the map.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Coldwater: the Grey runs along the town's south edge on the realm map as in the town (32 from its middle), under 1 bridge.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · The realm's roads cross its rivers at 6 places, every one out in the country, clear of the towns' own bridges.  
  _check:_ world:places as built  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 2 buildings and 5 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 3 buildings and 10 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _check:_ world:works, repair, seasons  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _check:_ world:realm map scale  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 5 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 13 houses, 10 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 13 houses, 8 of them for the households whose houses were bought for the guild's works in the core; 12 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 5 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 5 places built with every building heroes use; 19 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _check:_ world:places grow  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 137729 drop pixels drawn, none over a room's inside.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 ().  
  _check:_ world:the World Builder's bar for every town  
  _where:_ tools/police/towns86.mjs
- **world** · 793 older journeys compared with the build before the band: every one unchanged (hours, fares and legs).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northhours.mjs
- **world** · Cragfoot: 20 buildings (inn, tradepost, stables, shrine, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Fernhythe: 17 buildings (inn, tradepost, shrine, apothecary, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Larkspire: 57 buildings, 12 giant trees, 5 tree-halls, 23 walkway spans, 40 lantern posts, 1 falls.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · 30 new models in four facings: stormhut 2.24 people; shieling 1.60 people; ropebridge 0.96 people; chainpath 1.44 people; bellframe 1.76 people; minepillar 5.76 people; lampniche 1.32 people; oreboat 0.57 people; bellows 2.60 people; treehall 4.16 people; walkway 2.48 people; lanternpost 1.95 people; cairn 0.86 people; gianttree 30.48 people.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northmodels.mjs

## Timings

**The slowest ten:** live:the fight plan: every calling, several parties 611.7 s; live:floor loot never left or taken twice 462.5 s; live:the callings in a fight 402.2 s; live:epic journeys: the pilot played to its end 316.9 s; live:contracts against the new families 273.5 s; live:never a white-out in a fight 219.1 s; live:life steal shown, never changing a fight 187.2 s; sim:earlier builds' saves load and play on 115.3 s; live:gear G2: the fight affixes in a fight 113.7 s; world:the realm map's open country filled (iq-m5-195) 92.8 s.

**Over budget (8):** static:every file parses 46.8 s of 30 s; data:the Treasury 40.8 s of 30 s; world:the realm map's open country filled (iq-m5-195) 92.8 s of 60 s; live:contracts against the new families 273.5 s of 240 s; live:the callings in a fight 402.2 s of 240 s; live:floor loot never left or taken twice 462.5 s of 240 s; live:epic journeys: the pilot played to its end 316.9 s of 240 s; live:the fight plan: every calling, several parties 611.7 s of 240 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.0 | 15 | 3 |
| static:language: the source's words | 0.4 | 15 | 0 |
| data:language: every table and tip | 1.5 | 30 | 2 |
| data:language: talk for every new feature | 10.4 | 30 | 1 |
| data:numbers the user signed off | 0.0 | 30 | 1 |
| static:time waits for decisions | 0.0 | 15 | 0 |
| static:the realm map's crowd budget | 0.0 | 15 | 0 |
| static:a native app's feel | 0.0 | 15 | 0 |
| static:no model identifiers | 0.1 | 15 | 0 |
| static:the table of sheets and their reach | 0.2 | 15 | 1 |
| static:the UI guards wired | 0.0 | 15 | 0 |
| data:tap areas grown, never shared | 0.2 | 30 | 1 |
| data:one number formatter | 0.1 | 30 | 1 |
| static:numbers grouped by the formatter | 0.1 | 15 | 0 |
| data:numbers and ranges one colour, whole | 0.0 | 30 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 15 | 0 |
| data:scenes and portraits: the rig, the layouts, the tips | 4.6 | 30 | 1 |
| static:scenes and portraits: drawn where they belong | 0.0 | 15 | 0 |
| static:language: no dead ends | 0.1 | 15 | 1 |
| data:what waits for you | 1.6 | 30 | 1 |
| static:text rules | 0.3 | 15 | 0 |
| static:code hidden by a line comment | 0.6 | 15 | 0 |
| static:art references | 1.2 | 15 | 0 |
| static:offline shell and version | 0.0 | 15 | 0 |
| static:every file parses | 46.8 | 30 | 0 |
| static:handoff code map | 0.0 | 15 | 3 |
| data:events and scenes | 0.0 | 30 | 2 |
| data:tooltips | 0.9 | 30 | 1 |
| data:how and the handbook | 0.0 | 30 | 106 |
| static:tooltip keys | 0.0 | 15 | 0 |
| data:services, camps, couriers | 0.7 | 30 | 0 |
| data:household and pack | 0.1 | 30 | 0 |
| data:gear and care | 0.0 | 30 | 0 |
| data:worn gear fit to fight | 0.3 | 30 | 0 |
| data:skill and foe effects | 13.4 | 30 | 1 |
| data:every skill its own animation | 10.8 | 30 | 1 |
| data:heroes and fights (iq-m5-137) | 0.4 | 30 | 1 |
| data:the rig and scale | 0.0 | 30 | 0 |
| data:the callings | 0.0 | 30 | 0 |
| data:places, curios, signatures | 0.0 | 30 | 0 |
| data:story arcs | 0.0 | 30 | 0 |
| data:skills | 0.0 | 30 | 0 |
| data:monsters | 0.0 | 30 | 0 |
| data:world and roads | 0.1 | 30 | 0 |
| data:heroes, people and gear (iq-m5-082) | 0.0 | 30 | 1 |
| data:armour by type (iq-m5-242) | 0.0 | 30 | 1 |
| data:true backs (iq-m5-195) | 0.4 | 30 | 1 |
| data:monster backs (iq-m5-209) | 0.2 | 30 | 1 |
| data:gear G1: bases, the card, the haul | 13.9 | 30 | 4 |
| data:gear G2: affixes, bosses, traits, the Steward | 0.4 | 30 | 6 |
| data:gear G3: powers, the Roll, the art | 0.1 | 30 | 7 |
| data:item sets: six sets, bonuses, tips, art | 0.0 | 30 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | 0.0 | 30 | 0 |
| data:item sets: their talk | 0.0 | 30 | 1 |
| data:Brynja, her name and voice | 0.4 | 30 | 1 |
| data:talk by mood | 0.3 | 30 | 1 |
| world:signature buildings | 9.6 | 60 | 0 |
| data:the Treasury | 40.8 | 30 | 0 |
| data:relics | 0.0 | 30 | 0 |
| data:places' scenes and legends | 1.8 | 30 | 0 |
| world:the scenes' maps | 0.1 | 60 | 0 |
| data:places, the second batch | 0.0 | 30 | 0 |
| world:the second batch's buildings | 8.4 | 60 | 0 |
| data:places, the third batch | 0.3 | 30 | 0 |
| world:the third batch's buildings | 0.2 | 60 | 0 |
| data:the sites' masters | 0.0 | 30 | 0 |
| data:the new monster families | 0.0 | 30 | 1 |
| data:the epic quests' foes and puzzles | 0.1 | 30 | 1 |
| data:the unlock ladder | 0.0 | 30 | 0 |
| data:dungeon puzzles | 0.0 | 30 | 4 |
| world:sprawling floors | 4.0 | 60 | 1 |
| data:life steal, seen | 0.0 | 30 | 1 |
| data:a fuller world: roads, dungeons, families | 0.8 | 30 | 0 |
| static:the guild's name in the source | 0.1 | 15 | 1 |
| data:the guild's name and banner | 0.7 | 30 | 1 |
| data:the quest rework: givers, terms, choices, limits | 0.0 | 30 | 1 |
| data:scene closings, the quest log, the wall | 0.0 | 30 | 1 |
| data:quest dungeons | 0.0 | 30 | 1 |
| data:the hall's rooms: armoury, wall pieces | 0.0 | 30 | 1 |
| data:town life: performances and poses | 0.0 | 30 | 1 |
| data:seats: spots and facing | 0.0 | 30 | 1 |
| data:the Heat dial and commissions (iq-m5-203) | 0.1 | 30 | 1 |
| data:boss mechanics by grade (iq-m5-226) | 0.0 | 30 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | 0.0 | 30 | 1 |
| data:the five ticks (iq-m5-265) | 0.2 | 30 | 2 |
| world:each place's own looks (iq-m5-269) | 0.4 | 60 | 1 |
| world:catalogue and art | 0.3 | 60 | 0 |
| world:scale against a person | 15.5 | 60 | 1 |
| world:tables at the belt (iq-m5-195) | 0.3 | 60 | 1 |
| world:dungeon dressing, view only (iq-m5-195) | 1.5 | 60 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 6.0 | 60 | 1 |
| world:places as built | 21.9 | 60 | 15 |
| world:works, repair, seasons | 11.6 | 60 | 4 |
| world:realm map scale | 0.0 | 60 | 1 |
| world:realm map crossings and placement | 0.8 | 60 | 1 |
| world:scene crossings and the water | 2.0 | 60 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | 0.1 | 30 | 0 |
| world:realm map seasons, night and scatter | 0.0 | 60 | 1 |
| world:the realm map's open country filled (iq-m5-195) | 92.8 | 60 | 1 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 1.4 | 60 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | 0.0 | 30 | 0 |
| world:Cinderhold's industry (iq-m5-145) | 2.2 | 60 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | 0.0 | 30 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | 1.9 | 30 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | 0.4 | 30 | 1 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | 1.4 | 30 | 0 |
| world:places grow | 26.4 | 60 | 5 |
| world:offers kept, rain outside, lodging | 7.7 | 60 | 3 |
| world:gathering places bigger | 6.6 | 60 | 1 |
| data:the keeper's card in person only | 4.6 | 30 | 1 |
| world:the World Builder's bar for every town | 5.6 | 60 | 1 |
| world:weather: steady, indoors, seasons | 11.8 | 60 | 3 |
| data:the raiders' road and the raid watched (iq-m5-197) | 0.0 | 30 | 0 |
| world:the new country (iq-m5-187) | 16.3 | 60 | 5 |
| data:stress, nerve and earned traits (iq-m5-190) | 0.0 | 30 | 0 |
| data:tenants and tales (iq-m5-188) | 0.8 | 30 | 2 |
| data:a Company of six: seats, founders | 0.4 | 30 | 1 |
| data:time away's worth and words | 0.0 | 30 | 0 |
| static:time away settled unseen | 0.0 | 15 | 0 |
| data:the Company's camp: library, area, words | 0.7 | 30 | 0 |
| data:others the whole way | 0.0 | 30 | 0 |
| static:people lit as a whole, the whole screen | 0.0 | 15 | 1 |
| world:fire on its source | 0.5 | 60 | 1 |
| data:the audit's leftovers held | 0.0 | 30 | 1 |
| data:road scenes by the way of travel, words that fit the hand | 0.0 | 30 | 1 |
| data:camps, the build queue, loans: rules and words | 0.0 | 30 | 0 |
| data:epic journeys: the epics, words, tips, the director | 0.0 | 30 | 0 |
| static:epic journeys: the game waits, held, saved | 0.0 | 15 | 0 |
| data:camping inside a long dungeon: numbers, words, the model | 0.0 | 30 | 0 |
| data:furniture in use: every piece used or exempt | 0.0 | 30 | 1 |
| world:furniture in use: a free side, never drawn over its user | 8.4 | 60 | 1 |
| data:building sites: stages, kit, poses | 0.0 | 30 | 1 |
| world:building sites: every stage drawn for every room and tier | 14.6 | 60 | 1 |
| data:life in the Quarter: days, kinds, words | 0.0 | 30 | 0 |
| data:leaving together: words and paces | 0.0 | 30 | 0 |
| data:packs on the road: every calling, front and back | 0.0 | 30 | 1 |
| static:packs on the road only | 0.0 | 15 | 0 |
| data:a Company of five or six talks | 1.4 | 30 | 5 |
| data:grand dungeons: widths, art, words | 0.0 | 30 | 0 |
| world:grand floors as built | 15.2 | 60 | 1 |
| world:the lair at the end of the way | 10.9 | 60 | 1 |
| data:dungeon walls built | 0.1 | 30 | 0 |
| data:keepers' rumours charted | 7.7 | 30 | 1 |
| data:the Cult's last chapter said plainly | 0.0 | 30 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 15 | 0 |
| data:the save corpus and migrations | 4.4 | 30 | 1 |
| data:great days, goods on show, the Quarter's people | 0.0 | 30 | 0 |
| world:shops bigger and fitted out, the waterside | 4.0 | 60 | 0 |
| data:the water's edge in towns: the lap and its settings | 0.0 | 30 | 0 |
| world:the water's edge in towns | 2.2 | 60 | 0 |
| data:the water lapping and the boats bobbing | 0.1 | 30 | 0 |
| world:the lap at soft banks and on the realm map | 2.1 | 60 | 1 |
| data:the fight plan: callings, families, calls, edicts | 0.0 | 30 | 0 |
| data:follow-ups: the elk, the Howe, watch again, keepers | 0.1 | 30 | 2 |
| world:a giant's furniture in the Howe | 0.3 | 60 | 1 |
| static:the ground's stand-in while it bakes | 0.0 | 15 | 0 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | 5.5 | 30 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | 0.1 | 30 | 0 |
| data:the Party Finder: rules and words | 0.0 | 30 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | 20.3 | 60 | 7 |
| data:language: words that fit the speaker | 0.9 | 30 | 1 |
| data:five tiers for every room (iq-m5-218) | 0.0 | 30 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.0 | 60 | 0 |
| sim:language: the save as read | 4.1 | 150 | 1 |
| sim:language: natural talk | 61.1 | 150 | 3 |
| live:buildings stay shut | 4.2 | 240 | 2 |
| sim:the chronicle in three lines | 33.6 | 150 | 1 |
| sim:no raw numbers on any surface | 21.3 | 150 | 1 |
| sim:no raw decimals in the chronicle | 22.9 | 150 | 1 |
| live:gear G2: the fight affixes in a fight | 113.7 | 240 | 7 |
| sim:gear and care | 6.8 | 150 | 1 |
| sim:the callings | 0.1 | 150 | 0 |
| sim:an old save names Sefa Brynja | 0.0 | 150 | 0 |
| sim:place first | 13.9 | 150 | 17 |
| sim:relics on a late realm | 0.0 | 150 | 0 |
| sim:places' scenes and legends | 12.0 | 150 | 10 |
| sim:places, the second batch | 17.9 | 150 | 11 |
| sim:places, the third batch | 13.6 | 150 | 11 |
| live:contracts against the new families | 273.5 | 240 | 4 |
| live:the epic quests' foes in their settings | 56.4 | 240 | 2 |
| live:the callings in a fight | 402.2 | 240 | 2 |
| live:life steal shown, never changing a fight | 187.2 | 240 | 3 |
| sim:a guild renamed mid-play | 7.1 | 150 | 3 |
| sim:the quest rework: pursued, haggled, chosen, paced | 7.4 | 150 | 1 |
| live:the hall's rooms furnished, back walls standing | 2.7 | 240 | 1 |
| live:floor loot never left or taken twice | 462.5 | 240 | 7 |
| sim:collections over weeks: the cap, no XP or renown (iq-m5-191) | 7.9 | 150 | 0 |
| live:peeking in: visitable only, back walls standing | 5.9 | 240 | 3 |
| live:weather frame by frame | 70.4 | 240 | 1 |
| sim:squads called home for a raid (iq-m5-197) | 13.9 | 150 | 0 |
| sim:time away on one clock | 18.3 | 150 | 0 |
| live:people lit as a whole | 45.4 | 240 | 1 |
| live:decision cards' buttons pressed | 20.0 | 240 | 1 |
| live:never a white-out in a fight | 219.1 | 240 | 1 |
| sim:road events on the leg they were staged for | 2.6 | 150 | 1 |
| live:town life: business, then a spread | 68.3 | 240 | 1 |
| live:epic journeys: the pilot played to its end | 316.9 | 240 | 3 |
| live:building sites: the plot dressed, walls rising, builders at work | 8.7 | 240 | 1 |
| live:packs on the road: who wears them | 0.0 | 240 | 0 |
| live:the room peeked into, seen | 9.8 | 240 | 2 |
| sim:the Steward's relic bid under Save | 25.8 | 150 | 1 |
| sim:squads prefer a healer seat | 0.0 | 150 | 1 |
| sim:rivals drawn to the Company's dungeon | 19.9 | 150 | 1 |
| sim:two saves: exactly two, never one lost, never without the hold | 0.0 | 150 | 0 |
| sim:earlier builds' saves load and play on | 115.3 | 150 | 0 |
| live:the fight plan: every calling, several parties | 611.7 | 240 | 15 |
| sim:squads' quests never move standing | 0.0 | 150 | 1 |

