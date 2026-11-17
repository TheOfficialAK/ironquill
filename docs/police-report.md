# Audit & Logic Policing Engine: report

Build `iq-m5-307`, 2026-11-17 05:31 UTC, 3242 s (8928 s of checks across 3 workers). Tier: touched. Layers: static, data, world, sim, live (quick). 335 checks, 199 unchanged since they last ran (cached by their input files).

**1 errors not in the baseline** (the run fails on these) · 3 known failures (owned, in tools/police/known.json) · **131 warnings** · 537 notes · 0 proposals.

**The run fails:** 1 error not in the baseline.

## Errors

- **bodies** · KNOWN (owner `work-m66 (iq-m5-300)`, expires 2026-11-25) · A grade 4 contract at Low Kings' Rest (seed 4368): Brann and Brynja stood 0.13 tiles inside each other for over 0.6 s.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/run.js  
  _fix:_ at 1091.6 s, 63.3,57.2
- **runcard** · KNOWN (owner `iq-m5-290c (work-runcard-290)`, expires 2026-11-25) · a guild with the run cards written ends differently from one with none: the record changed the sim  
  _check:_ sim:run cards: the record never changes the sim  
  _where:_ src/sim/runcards.js
- **tactics** · KNOWN (owner `work-m66 (iq-m5-300)`, expires 2026-11-25) · A guard stands between its hero and its master only 25% of the time it guards (a quarter at least; once at blows the bodies spread round them).  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **talk147** · cleric: Mirela, new to the Company, has no conversation of their own in a contract of their first weeks.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/talk.js

## Warnings

- **docs** · CLAUDE.md names tools/police/gearnames.mjs, which does not exist.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md
- **epics** · The pilot pays 189% of a contract's renown an hour (the design: within a tenth or so).  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js EPIC_RATE, epicAfterDeep
- **gear G1** · The haul's contract did not finish.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ tools/police/gearG1.mjs
- **handbook** · The page "Time, speed and time away": WHAT YOU DO is 540 letters (at most 330: concise).  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **handbook** · The page "The turning year": WHAT IT IS is 423 letters (at most 330: concise).  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **language** · Stagey phrasing nobody uses: 1 in 4736 lines heard (in situations; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 4 in 4736 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 181 s (goal push).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 299 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 322 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 342 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 367 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 guilds together in iq-m5-291 (its own entry, guilds-together); M6.4 to M6.6 not yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · ascend100: Ascension from 100: signed off 13 Nov (docs/designs/ascension-design.html); built with the far north after M6.11, nothing of it yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **runcard** · no Party Finder run settled in 40 days of seed 4100  
  _check:_ sim:run cards: every kind written, read whole, opened from the feed, bounded  
  _where:_ src/sim/runcards.js
- **scenes** · Scene harbourtoll ended with a foe still standing and not running. (seen 2 times)  
  _check:_ live:road scenes  
  _where:_ scene harbourtoll (greed), party: no founders
- **scenes** · In the road scene beyond_rescue, Brann and The village herbwife stand 0.68 cells apart while someone speaks: a huddle.  
  _check:_ live:scenes: people apart  
  _where:_ src/sim/run.js standAt, sceneWalk  
  _fix:_ People stand about a pace and a half apart (the user, 31 Oct).
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 223 s, at 23.6,52.7 (and 37 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:puzzles never a dead end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 19,50.5
- **stillness** · a run: Bel (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 1986 s, at 35.1,37.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:puzzles never a dead end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal puzzle at 10,31.5
- **stillness** · quietbells (seed 4405): H3 (berserker), a hero, stood still in a fight for over 6 s with no reason on floor 6 at 2813 s, at 27.7,45.2 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal explore at 35.5,45.5
- **stillness** · quietbells (seed 4405): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4017 s, at 58.6,77.9 (and 7 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 58,80
- **stillness** · catacombs (seed 4419): Yskune the Hollow Priest (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 237 s, at 54.6,16.7 (and 13 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · quietbells (seed 905): Skeleton cutthroat (mon), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2942 s, at 69.5,56.6 (and 17 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal puzzle at 68.5,65.5
- **stillness** · catacombs (seed 941): Yskune the Hollow Priest (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 203 s, at 34.3,5.3 (and 17 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · quietbells (seed 957): Brynja (cleric), a hero, stood still in a fight for over 6 s with no reason on floor 6 at 4625 s, at 43.1,13.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal key at 12.5,16.5
- **stillness** · lowkings (seed 8104): Ashith the Unbound (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2441 s, at 61.5,15.1 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts against the new families  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 61,26.5
- **stillness** · quietbells (seed 8105): Vulzul the Giant-Jarl (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4039 s, at 69.5,52.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts against the new families  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 71,72
- **stillness** · ashfen (seed 8103): Plague chitterer drone (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1970 s, at 43.5,55.5 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts against the new families  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 38,57.5
- **stillness** · barrowdown (seed 5156): Ashoth the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2129 s, at 18.4,15.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 18.5,23.5
- **stillness** · mirefane (seed 5158): Tharvul the Brood Mother (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1219 s, at 8.5,19.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 11,15.5
- **stillness** · blackpyre (seed 5160): Skethune the Dung-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 467 s, at 74.7,57.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 72,62.5
- **stillness** · lowkings (seed 2212): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2110 s, at 63,26.1 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 63,30.5
- **stillness** · ash (seed 2424): Cult zealot (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2100 s, at 9.1,12.5 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason lost them; goal explore at 11.5,10.5
- **stillness** · sexton (seed 799820): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 511 s, at 11.7,53 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal quest at 26.5,25.5
- **stillness** · sexton (seed 799820): Ghoul (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 593 s, at 54.1,40.6 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal quest at 26.5,25.5
- **stillness** · orra (seed 799823): Halek the Carrion Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 223 s, at 54.5,61.5 (and 16 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · orra (seed 799823): Brynja (cleric), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2657 s, at 47.5,31.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason search; goal explore at 53.5,37.5
- **stillness** · bell (seed 19763): Halra the Last Sexton (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 742 s, at 60.7,27.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal stairs at 59,28.5
- **stillness** · kingsroad (seed 19765): Commander howe-runner (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 838 s, at 37,18.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 33.5,15.5
- **stillness** · sixthdawn (seed 19857): Halvul the Ash Hierophant (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 148 s, at 33.3,13.7 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · sixthdawn (seed 19857): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 344 s, at 16.5,36.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 16,46.5
- **stillness** · mirefane (seed 19858): Thargath the Rime Sovereign (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2944 s, at 16.5,47.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 16,47
- **stillness** · quietbells (seed 1830): Plague gulper (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 967 s, at 50,48.3 (and 11 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal puzzle at 34.5,58.5
- **stillness** · gloamfen (seed 1840): Tharmor the Charnel Brute (boss), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2023 s, at 47.7,58.9 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 36,60
- **stillness** · lowkings (seed 1870): Frenzied troll whelp (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 909 s, at 27.1,43.3 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason lost them; goal explore at 26.5,50.5
- **stillness** · ashfen (seed 1707): Plague barrow boar (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 940 s, at 51.9,3.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 47.5,5.5
- **stillness** · quietbells (seed 1708): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4313 s, at 75.6,26.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 72.5,22.5
- **stillness** · a run: Skeleton (skel), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 7 s, at 31.9,32 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · ashfen (seed 4293): Frost skull mite (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1069 s, at 62.6,62.8 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 59,63.5
- **stillness** · lowkings (seed 4368): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2258 s, at 17.4,13.8 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 17,13.5
- **stillness** · sexton (seed 3967420): Bone brute (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 310 s, at 45.4,39.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason lost them; goal quest at 18.5,10.5
- **stillness** · brackley (seed 531): Grave rat (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 401 s, at 30.5,28.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal key at 45.5,23.5
- **stillness** · brackley (seed 531): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 424 s, at 27.4,37. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal arena at 27,28.5
- **stillness** · millers (seed 8253): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 505 s, at 28.5,13.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 15,12.5
- **stillness** · ashfen (seed 8359): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2066 s, at 18.3,25.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 9,26.5
- **stillness** · lowkings (seed 8412): Troll whelp (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2579 s, at 7.4,36.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 10,37
- **stillness** · quietbells (seed 8465): Ulra the Candle-Eater (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 761 s, at 57.7,16.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 56,17.5
- **stillness** · hollowmere (seed 8518): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4741 s, at 24.9,79.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 27,80.5
- **stillness** · ashencourt (seed 8571): Ulek the Ember Prophet (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4305 s, at 52.9,21.2 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 51.5,22.5
- **stillness** · ash (seed 8624): Kravul the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4134 s, at 61.5,4.5 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 63,5.5
- **stillness** · millers (seed 1411): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 229 s, at 4.4,53.7 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others the whole way  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason holding a line; goal none
- **stillness** · quietbells (seed 5397): Splitting shadow rook-crone (mon), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 1903 s, at 58,72.6 (and 10 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others the whole way  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 56.5,70.5
- **stillness** · ashfen (seed 2982): Volatile crone talon (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1193 s, at 60.8,22 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:foes notice the party (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal none
- **stillness** · ashfen (seed 2722): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1253 s, at 65,13.2 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 65,25.5
- **stillness** · ashfen (seed 3097): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2277 s, at 49.7,60.7 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:heals reach a friendly party (iq-m5-289a)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 53.5,61.5
- **stillness** · mirefane (seed 4182): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 439 s, at 54.7,64.7 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 53,62.5
- **stillness** · mirefane (seed 4181): Pell Ashdown (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 258 s, at 21.7,10.9 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 23,14.5
- **stillness** · lowkings (seed 5404): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2493 s, at 22.2,31.4 (and 7 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 22,30.5
- **stillness** · lowkings (seed 5391): Pell Ashdown (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 1970 s, at 37.2,48.2 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal explore at 27.5,50.5
- **stillness** · palewatch (seed 1670912): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 530 s, at 3.8,33.4 (and 9 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 6,51.5
- **stillness** · palewatch (seed 1670912): Howe-runner (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2478 s, at 44.6,36 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal quest at 9.5,51.5
- **stillness** · millers (seed 2891): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 307 s, at 6.8,18.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody held nose to nose (iq-m5-289)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason holding a line; goal none
- **stillness** · millers (seed 2891): Kragath the Coiled Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 692 s, at 24.3,43.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody held nose to nose (iq-m5-289)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 29.5,40.5
- **stillness** · millers (seed 1061): Plague skeleton cutthroat (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 721 s, at 13.7,41.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 18.5,38.5
- **stillness** · catacombs (seed 1122): Yskune the Hollow Priest (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 257 s, at 53.7,36.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 51,37.5
- **stillness** · ashfen (seed 1183): Frost skull mite (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1020 s, at 43.6,26.7 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal puzzle at 20,37.5
- **stillness** · ashfen (seed 1183): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2316 s, at 52.7,59.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal explore at 44.5,66.5
- **stillness** · lowkings (seed 1244): Skull mite (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2420 s, at 27.5,47.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 19,46
- **stillness** · quietbells (seed 1305): Wisp mote (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 502 s, at 40.7,12.3 (and 7 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 28.5,19.5
- **stillness** · quietbells (seed 1305): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 6 at 4580 s, at 32.2,39.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal arena at 20,40.5
- **stillness** · hollowmere (seed 1366): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 746 s, at 75.5,69.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason holding a line; goal none
- **stillness** · hollowmere (seed 1366): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 6102 s, at 75.3,18.1 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 79,43.5
- **stillness** · ashencourt (seed 1427): Shadow-veiled bone crawler (mon), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 2587 s, at 48.6,7.5 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason lost them; goal push at 75,19.5
- **stillness** · ash (seed 1488): Kravul the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4697 s, at 96.7,16.3 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 94,17.5
- **stillness** · orra (seed 2212): Yskune the Ember Prophet (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2338 s, at 68.1,28.7 (and 8 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 69.5,34
- **stillness** · mirefane (seed 2265): Thargath the Rime Sovereign (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3794 s, at 63.4,34.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 64.5,39
- **stillness** · sexton (seed 2383620): Tharune the Last Sexton (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 198 s, at 3.4,6.5 (and 6 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 8,6.5
- **stillness** · sexton (seed 2383620): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 430 s, at 47.9,51.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal quest at 53.5,10.5
- **stillness** · brackley (seed 1019): Grave rat (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 275 s, at 38.4,54.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · millers (seed 1019): Kragath the Coiled Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 641 s, at 29.3,6.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · ashfen (seed 2480): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1833 s, at 15.1,12.1 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 13,17
- **stillness** · ashfen (seed 2480): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 1843 s, at 25.3,8.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal arena at 13,17
- **stillness** · quietbells (seed 3946): Barrow boar (mon), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2711 s, at 55.6,67.9 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 44,67.5
- **stillness** · ashfen (seed 1856): Frost grave wolf (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2128 s, at 14.6,29.6 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 15,28.5
- **stillness** · ashfen (seed 7304): Frost grave wolf (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2121 s, at 51.5,64.4 (and 6 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 58.5,64
- **stillness** · hollowmere (seed 8808): Fungal hulk (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 969 s, at 46.1,75.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 44.5,74.5
- **stillness** · gloamfen (seed 3999100): Plague rook flock (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 490 s, at 31.6,14.1 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 30.5,16.5
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2405 s, at 8.5,16.5 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 11,19.5
- **stillness** · hollowmere (seed 1664832903): Skethra the Candle-Eater (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 264 s, at 3.3,21.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 7,17.5
- **stillness** · sunless (seed 2717701970): Graek the Ash Hierophant (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4271 s, at 30.5,55. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 34.5,58.5
- **stillness** · sunless (seed 7366): Fire-wreathed burning ashen blade (mon), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3001 s, at 15.4,63.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason lost them; goal arena at 16.5,63.5
- **stillness** · hollowmere (seed 7366): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4520 s, at 27,60.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 32,62.5
- **stillness** · hollowmere (seed 8878): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 6013 s, at 42.5,23 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 42,26.5
- **stillness** · hollowmere (seed 8879): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 5 at 4117 s, at 83.2,93.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal stairs at 85,97.5
- **stillness** · quietbells (seed 8811): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2875 s, at 14,59.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 23,56.5
- **stillness** · ravenscar (seed 2499): Beloth the Bone Lord (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1908 s, at 63.1,11 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 62,10.5
- **stillness** · sumps (seed 2516): Brann (paladin), a hero, stood still outside a fight for over 20 s with no reason on floor 1 at 366 s, at 8.7,22.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal stairs at 27,6.5
- **stillness** · quietbells (seed 2175): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1118 s, at 36.4,7.8 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 35.5,11
- **stillness** · gloamfen (seed 2176): Tharmor the Charnel Brute (boss), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2255 s, at 13.7,34.9. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 9,40.5
- **stillness** · brackley (seed 531): Shadow howe-runner (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 299 s, at 58.5,27.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal push at 27,27
- **stillness** · scene beyond_squad (seed 2302572969): Drowned bosun (mon), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 31 s, at 19.4,18.5 (and 14 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason stunned; goal none
- **stillness** · hollowmere (seed 6142): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 6 at 2970 s, at 83.7,64.9 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason looking round; goal explore at 91.5,63.5
- **stillness** · hollowmere (seed 6142): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 6019 s, at 95.4,27.4 (and 7 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 95,22.5
- **stillness** · quietbells (seed 7805): Bracken (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 616 s, at 5.3,18.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal stairs at 6,17.5
- **stillness** · quietbells (seed 7805): Skeleton (skel), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 867 s, at 8.6,4.4 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal none
- **stillness** · millers (seed 943): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 103 s, at 37.5,48.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · lowkings (seed 1068): Gormor the Pale Abbot (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 860 s, at 35.7,57.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 33,55.5
- **stillness** · catacombs (seed 1777): Yskune the Hollow Priest (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 177 s, at 52.7,9.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal none
- **stillness** · scene waylay (seed 95): The Gilded Horn (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 42 s, at 35.6,16.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason lost them; goal none
- **stillness** · ashfen (seed 5310): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 345 s, at 39.5,44.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason holding a line; goal stairs at 32,51.5
- **stillness** · ashfen (seed 5310): Dreeune the Brood Mother (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 664 s, at 13.7,39.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 10,36.5
- **stillness** · gloamfen (seed 5379): Shadow skull mite (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 847 s, at 6.6,41.1 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 4.5,40.5
- **stillness** · sixthdawn (seed 15914): Skethek the Barrow-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 2721 s, at 6.3,46.7 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 8,40.5
- **stillness** · barrowdown (seed 4680): Volatile bone crawler (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1967 s, at 42.3,65.2 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason lost them; goal arena at 43,66.5
- **stillness** · quietbells (seed 919): A cleric of the Silver Keys (cleric), a other, stood still outside a fight for over 20 s with no reason on floor 6 at 2633 s, at 52.7,55.6 (and 1 more of this kind there). Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":"walk","scene":null}; last reason work; goal explore at 23.5,17.5
- **stillness** · scene highwayman (seed 408): Halvard (knight), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 25 s, at 23.2,12.8 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:road scenes  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":"duel"}; last reason beat; goal none
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 362 s, at 47.3,17.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 49,19.5
- **stillness** · millers (seed 835): Ashen guard (skel_elite), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 479 s, at 23.6,24 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal push at 10.5,18
- **tactics** · The path guardian (knight) was not played.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ tools/police/tactics.mjs
- **tooltips** · The tip "quality": its what is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 780 backs drawn of 780 wanted; 135 composed looks checked; the atlas 512 x 5689.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **bases** · 2 guilds, 12 days with a player's hand: 2 forward camps, 13 couriers and walkers home, couriers and camps 2% of income.  
  _check:_ sim:ledger, couriers, camps  
  _where:_ tools/police/bases.mjs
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
- **batch three** · Played 5 long stays in each place of the third batch: town militia 7; highmoor threads 7 localfit 4 beggarking 1; saltmere localfit 6 gullrock 20 freetrade 5; cinderhold cutters 16 localfit 4; hrimgard holmgang 3 localfit 4 icefish 10; reedmarsh knotcords 7 localfit 4 lowwater 8; millbrook millwheel 5; thornby drovers 3; fenwick herbround 3 thatchbee 3; ashby cairns 1 burnerstale 5; coldwater passlog 7 lasthearth 2; gullhaven ; varrowmill patronask 4 seatcourt 19; ashcombe patronask 3 seatcourt 19; morrandt seatcourt 19 patronask 3 seathunt 16; cragfoot fellguide 5 mulestring 54 felllamp 9; fernhythe felling 52 wealdmoot 5 firstloaf 5; renown by place: town 0, highmoor 16, saltmere 16, cinderhold 3, hrimgard 12, reedmarsh 0, millbrook 0, thornby 0, fenwick 0, ashby 0, coldwater 8, gullhaven 0, varrowmill 4, ashcombe 3, morrandt 9, cragfoot 11, fernhythe 18; worst wound 6 h.  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits.js
- **batch two** · 5 long stays in Greywater (about 25 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Cinderhold (about 25 days) and nobody took part in its "anviltrial" (it comes round every 28 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Reedmarsh (about 25 days) and nobody took part in its "stiltraces" (it comes round every 12 days).  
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
- **batch two** · 5 long stays in Varrow Mill and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashcombe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Morrandt and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Cragfoot and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fernhythe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 5 long stays in each lasting place: courtday 10, launch 3, anviltrial 0, saga 2, stiltraces 0, regatta 0, barrowwatch 23, colt 10, wisps 17, clamp 12, flock 5, lifeboat 3; renown over all those stays, by place: town 39, highmoor 168, saltmere 57, cinderhold 24, hrimgard 102, reedmarsh 14, millbrook 31, thornby 113, fenwick 42, ashby 27, coldwater 120, gullhaven 153, varrowmill 60, ashcombe 62, morrandt 13, cragfoot 79, fernhythe 60.  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/pastimes.js
- **bestiary** · 22 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 22, giant 17, gloom 11, crone 11, wraith 23, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **bodies** · Sim runs watched: 97; overlaps past 0.6 s: 1; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 64; the longest overlap: 0.70 s.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 31 people in view, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 91 people in view, the longest overlap 0.10 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 1338; slipped through (last resort): 56.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **boss mechanics (iq-m5-226)** · 62 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 7 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · The Quarter's talk about the building work: 136 lines in 8 situations and every voice (kept private).  
  _check:_ data:building sites: stages, kit, poses  
  _where:_ src/view/buildsite.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 387.  
  _check:_ world:building sites: every stage drawn for every room and tier  
  _where:_ src/view/buildart.js
- **building site** · Sites laid out: 16; builders' jobs 384, poses kneel, haul, mallet, hoist, saw.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js
- **buildings** · town: 71 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **buildings** · saltmere: 242 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **calm numbers** · 6343 blows and heals' events, 2933 numbers made (46%), at most 8 in the air.  
  _check:_ data:calmer numbers in a played fight (iq-m5-287)  
  _where:_ src/view/floatnums.js
- **camp** · The forward camp: 12 sleepers counted in the small hours, 53 lines said.  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 6 lines in the quiet nights, 125 in the night's happenings (24 held back for the sleepers).  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 2 night(s), 71063 sleeper-ticks in bed (seeds 8806, 8807, 8808).  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/dungeoncamp.js
- **camp** · Guild 1: 20 camps and 26 happenings in 10 days.  
  _check:_ sim:the Company's camp over weeks  
  _where:_ src/sim/campnight.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 11, fords 7, bridges being mended 7 and mended 7 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **crossings** · The washed-out bridge on day 1: mended by day 8, crossed new once (in play, on day 10; met while mended 2 times); 2 map ferries met under their own names.  
  _check:_ sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216)  
  _where:_ src/sim/roadcross.js
- **deep seam** · 8 stays in Cinderhold: 4 shifts, 1 breakthroughs (an old tunnel).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **dismiss** · Letting a hero go: 14 refused states refused; 4 let go at the hall (1 squads took a new lead, 0 broke up), 1 in a town with the Company.  
  _check:_ sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling  
  _where:_ src/sim/dismiss.js
- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/epicfoes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/everyday.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talkhook.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/dungeonA.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/everyday.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/everydayFolk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/feastTre.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/guildheroes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/m6.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/pursuit.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/puzzle.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/roadA.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/roadB.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/sigA.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/sigB.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/street.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/waterTown.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talknote.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _check:_ data:the epic quests' foes and puzzles  
  _where:_ src/sim/monsters.js
- **epic foes** · Epic runs: hidden 9, butt 5, puzzle 22, melt 30, pounce 11, dive 2, gust 1, gnash 3, tunnel 2, cavein 1, rot 3, bloom 2, thorns 2, rime 2, gale 2, whiteout 2.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ tools/epicfoes190.mjs
- **epics** · The pilot paid 219.3 renown an hour of the clock against 115.7 from 2 contracts at Grade VI (189%); 134 game hours, 112 minutes at normal speed.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **everyday talk** · 2043 everyday lines and exchanges for the Company, the guild's heroes, townsfolk, keepers, the household and other guilds; 501 fitted to a moment.  
  _check:_ data:everyday talk, fitted to the moment (iq-m5-307)  
  _where:_ src/sim/everyday.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 22 laid out, 22077 things placed (10341 sprites drawn as their 3D models, 11736 as lit sprites, of which 2646 indoors, 473 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 39705 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 6 laid out, 8469 things placed (2265 sprites drawn as their 3D models, 6204 as lit sprites, of which 430 indoors, 6 cramped by the catalogue's reasons, 0 lying low on the ground), 6843 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 15 laid out, 1545 things placed (221 sprites drawn as their 3D models, 1277 as lit sprites, of which 117 indoors, 9 searched by the catalogue's reasons, 0 lying low on the ground), 221 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 52 laid out, 6900 things placed (1079 sprites drawn as their 3D models, 5821 as lit sprites, of which 3435 woods by the catalogue's reasons, 0 lying low on the ground), 2052 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 2 laid out, 326 things placed (52 sprites drawn as their 3D models, 274 as lit sprites, of which 161 woods by the catalogue's reasons, 0 lying low on the ground), 78 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 2 laid out, 548 things placed (82 sprites drawn as their 3D models, 466 as lit sprites, of which 219 woods by the catalogue's reasons, 0 lying low on the ground), 98 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 2289 pieces of country in 12 chunks baked, 2032 casting their shadow, 0 with their own baked in, 257 field bounds lit as built, 0 under 5 px lying in the grass; 43 draws of the living layer read, each with its shadow.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ view/realmmap.js
- **follow-ups** · Unlearned skills hidden: 81 heroes read (every calling and path, levels 1, 40, 100).  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/sim/skills.js
- **follow-ups** · The Company's rows on one page: 400 sheets paged.  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/view/uiengine.js
- **follow-ups** · A giant's places: 12 floors, 818 pieces at 1.45 times a person's.  
  _check:_ world:a giant's furniture in the Howe  
  _where:_ src/world/rules.js GIANT_SCALE
- **follow-ups** · Squads' quests and standing: 48 quests settled, every town's regard as it was.  
  _check:_ sim:squads' quests never move standing  
  _where:_ src/sim/squadquests.js
- **furniture in use** · Catalogue furniture: 176 used at their work, 13 seats, 10 beds, 118 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **furniture in use** · 15607 pieces people use in five towns, the Quarter and a camp; 14129 (91%) with a free side, its user turned to it; 135 kinds; 18181 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **furniture in use** · Stood idle all of a played day (natural, never forced): boltrack, cutwheel, dovecote, f_beam, f_bedroll, f_urn, goodsshelf, haywain, herbtable, hiderack, hitchrail, hotspring, iforge, mooring, netrack, orecart, shieldrack, sluicegate, topiary, trestle, trough, wagon, well.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 29 of 30 patrons in, 40 in the room; The Crown in Highmoor: 23 of 24 patrons in, 34 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 41 in the room; The Kingsroad Arms in Cinderhold: 28 of 28 patrons in, 37 in the room; The Iron Kettle in Millbrook: 20 of 20 patrons in, 31 in the room.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 113 of 136 kinds of furniture present were used (23 not); at most 6% of the pieces in sight in use at once (930 looks); 48295 looks at people at their piece, 0 out of reach, 264 off their spot. Kinds used by: staff 96, folk 43, hero 5, sitter 15, watch 2, the poor 1, lamplighter 2, patron 1.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **gathering** · 7 places built: 41 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 2 guilds, 14 days: 64 pieces worn by the player's hand, 26 kept for a hero, 17 wounds tended by field care.  
  _check:_ sim:gear and care  
  _where:_ tools/police/gearcare.mjs
- **gear G1** · Damage a second across each calling's bases: knight 3.1%, ranger 0.0%, mage 0.0%, cleric 0.0%, paladin 3.1%, berserker 3.1%, rogue 4.6%, warlock 0.1%, bard 3.1%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 94%, ranger Longbow 94%, ranger Recurve 94%, mage Rod 90%, warlock Staff 97%, bard Arming Sword 99%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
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
- **gear G2** · Fight affix cues in two contracts: bleed 624, sear 623, fin 326, skill 319, link 328, chill 286, wind 11.  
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
- **gear G3** · 6 older saves keep every piece as it was (4 legendary and ancestral pieces among them).  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/save.js
- **gear G3** · Every legendary and ancestral base has its look: in hand for every calling and band, 98 icons, each with its floor sprite.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ tools/art/gear182.py
- **gear G3** · The powers, their rolls and size, the Steward's count, the Roll, imprinting, old pieces and the art all hold.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/powers.js
- **gear G3** · Powers fired in nine contracts: 45 of 45 (bell 474, dawnoath 318, barbs 270, swift 265, renewal 191, agony 176, bloodprice 172, snare 168, ...).  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/run.js
- **grand** · Grand floors built: 118 at 23 great places (four and six); corridors carved wide 2799; barriers across them 134; chasms with their bridges 95; set pieces 218; rooms of other shapes 1283.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **grand** · Grand contracts played: 6, about 95 minutes each.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/run.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _check:_ static:the guild's name in the source  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _check:_ data:the guild's name and banner  
  _where:_ src/sim/guildname.js
- **guildname** · Seed 4411: renamed on day 7 and played to day 12: 6491 lines in the save (67 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 7 and played to day 12: 5789 lines in the save (61 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ src/sim/names.js founderFamily
- **gull rock** · Saltmere: 5 sails to Gull Rock in 8 stays (2 rough, the sea cave fought 1, cleared 1, 1 relic leads).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/gullrock.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 37.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
- **hall rooms** · Rooms judged: 60; furnished 11% to 50% (median 29%); wall pieces 389; faults 0.  
  _check:_ live:the hall's rooms furnished, back walls standing  
  _where:_ src/view/hallrooms.js
- **handbook** · The handbook maps "the turning year", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the feast calendar", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "themed seasons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "loyalty", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "hero stats", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "enemies that adapt", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "guild raids", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Deep Wards", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the mythic grades", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mythic masters in grand dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Hollow Rifts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Rifts' conditions", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pacts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "alliances", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "joint runs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the waiting room", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the coalition", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "a town held together", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "a caravan escorted together", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "raiding rival halls", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the warband", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the war chest", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the War Room", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "great beasts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "world bosses", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the hunt", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "giant bosses", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "battlefields", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "bonds between heroes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "dismissing a hero", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sound", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "music", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sound effects", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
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
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 320 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heat and commissions (iq-m5-203)** · 400 days at the dial's top: 180 contracts, 107 under Heat; commissions posted 1235, met 814, gold paid 20001; Heat deeds won1, clean1, won2, clean2.  
  _check:_ sim:Heat and commissions over months (iq-m5-203)  
  _where:_ src/sim/heat.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 1066 weapons and off-hands, 381 icons, 258 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **heroes** · Floor loot over 8 contracts: 162 pieces left by foes, 162 taken from the floor (55 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/run.js
- **household** · 2 guilds, 14 days: 16 helpers taken on, 3 pieces bought in person away from the hall, the pack held at most 31 pieces, 0 lost or left behind.  
  _check:_ sim:household and pack  
  _where:_ tools/police/household.mjs
- **how** · 1943 tips say how to get, use or complete their thing (46 only describe); 87 handbook pages, 127 features each with a page; 1974 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **item sets** · 4 Grade V contracts with whole sets worn: 5 set powers went off; 1 set pieces left beside a master, 1 carried out.  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/run.js
- **item sets** · Quest runs to a piece: 2.3 on average, 5 at the worst (never said to the player).  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Set pieces beside 6.1% of Grade V+ masters, the quest's own runs aside.  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Bad-luck protection only on the Company's own quest runs, sure by the end; quests open and close with the pieces; the only copy kept, seconds to seals, seals to a missing piece.  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 105 buildings to visit checked, each with someone in charge (42 keepers of the view's own, the rest the town's people, who open the talk card).  
  _check:_ data:the keeper's card in person only  
  _where:_ src/sim/keepertalk.js
- **keepers** · 51 keepers' rumours heard in person across the lasting places: 6 dungeons and 12 legends charted, once a stay each.  
  _check:_ data:keepers' rumours charted  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 7 bouts in 8 stays, 4 won.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **lair** · Floors built: 220; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **lair** · Contracts played: 3; floors turned to their end: 16; the end passed first: 0.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/run.js
- **language** · Line breaks: 1617 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 105623 lines from 372 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · Talk for every new feature: 29 builds, 85 situations forced on and heard; the bank holds 622 lines, 296 exchanges, 100 for townsfolk, 73 for keepers, 100 for the household, 40 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **language** · Words that fit the speaker: 19097 lines filled for 55459 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 2 turned away by a gate (the casting or the bubble) (conversations 1, battle banter 1); reasons: speaks of their blade without one 1, offers to heal, and cannot 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **language** · A guild played 8 days (seed 5150): 1134 lines in its save read as the player reads them.  
  _check:_ sim:language: the save as read  
  _where:_ tools/police/sim.mjs player
- **language** · Natural talk: 4736 lines heard (dungeon 1039, road scene 51, camp 237, town 134, hall 27, situations 1997, camp happenings 1251); answers 567 (8 with a topic each side), named 2.5%, stamped 1.2%, stiff 0.2%; repeat 18, long 39, names-heavy 21, stamp-repeat 4, stamp-heavy 3, feeling-announced 4, reply-offtopic 1, stagey 1, double-open 1. By ear: node tools/talkaudit114.mjs --sample=40.  
  _check:_ sim:language: natural talk  
  _where:_ tools/talkaudit114.mjs
- **language** · 2 contracts and a guild's days read for raw numbers: 665 lines.  
  _check:_ sim:no raw numbers on any surface  
  _where:_ tools/police/numbers215.mjs
- **language** · 2 contracts played: 160 chronicle lines read for raw decimals (8 of them a hero fitting a find).  
  _check:_ sim:no raw decimals in the chronicle  
  _where:_ src/sim/run.js
- **leaving together** · Greywater, the Company: 4 gathered in 14 s, through the entrance by 21 s; Saltmere, the Company: 4 gathered in 18 s, through the entrance by 27 s; Greywater, a rival party: 3 gathered in 6 s, through the entrance by 13 s; the Guild Quarter, the Company: 4 gathered in 34 s, through the entrance by 43 s; a forward camp, one wounded: 4 gathered in 13 s, through the entrance by 32 s; the camp by the road, struck: 4 gathered in 14 s, through the entrance by 59 s.  
  _check:_ live:leaving together: gathered, then out by the entrance  
  _where:_ src/view/leave.js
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
- **life in the Quarter** · the old seat in ruins (rank F): 8 people; sleep 34%, meals 12%, work 27%, their own time 28%. By group: hero 34/13/17/36, staff 33/11/36/20 (sleep/meals/work/own); on the move (awake) hero 22%, staff 19%. Free time: fire 1104, read 985, pipe 943, walk 653, chat 484, hens 147.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 8 at table, sat down over 137 minutes; dinner 8 at table, sat down over 178 minutes; supper 5 at table, sat down over 41 minutes; at most 9% of seats taken, at most 75% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 25 people; sleep 34%, meals 11%, work 31%, their own time 24%. By group: hero 34/12/10/44, staff 34/11/37/18, household 32/10/41/18 (sleep/meals/work/own); on the move (awake) hero 31%, staff 33%, household 57%. Free time: chat 2678, game 1479, pray 1444, drink 1292, fire 1028, walk 974, pipe 924, read 885, watch 560.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: breakfast 15 at table, sat down over 117 minutes; dinner 17 at table, sat down over 168 minutes; supper 21 at table, sat down over 86 minutes; at most 17% of seats taken, at most 84% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 46 people; sleep 33%, meals 10%, work 34%, their own time 23%. By group: hero 30/9/23/37, staff 34/11/36/19, household 34/11/41/14 (sleep/meals/work/own); on the move (awake) hero 33%, staff 33%, household 51%. Free time: chat 6251, pray 4013, drink 3677, game 3371, horses 3357, walk 3220, read 2829, fire 2644, pipe 2280, fish 1860, watch 1834.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 23 at table, sat down over 129 minutes; dinner 28 at table, sat down over 63 minutes; supper 24 at table, sat down over 91 minutes; breakfast 23 at table, sat down over 55 minutes; dinner 30 at table, sat down over 173 minutes; supper 28 at table, sat down over 125 minutes; at most 20% of seats taken, at most 81% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 38 of 38 people spent their own time differently from one day to the next.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 36 people; sleep 0%, meals 16%, work 62%, their own time 22%. By group: hero 0/15/36/50, staff 0/16/65/19, household 0/16/73/11 (sleep/meals/work/own); on the move (awake) hero 36%, staff 27%, household 46%. Free time: chat 1820, pipe 1289, drink 1206, fire 1173, game 980, pray 750, read 645, horses 192.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **life steal** · Seen in fights: drain (warlock); blood (berserker); gear (paladin, warlock, rogue, knight, cleric, mage); smite (berserker, paladin, rogue, warlock, ranger, mage); rogue (rogue); the same results with the events off.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/run.js
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **lighting** · 48 people measured across 12 lit frames (22 of them cut by an edge when lit the old way).  
  _check:_ live:people lit as a whole  
  _where:_ tools/unitlight113.cjs
- **live** · Standing dressing under foot (iq-m5-209): 4 contracts; out of a fight 0.22% of hero-time on a piece's cell (beside a back wall at all: 10.1%), in a fight 0.66%; most at The Ashen Court (Grade 7) 0.4%.  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/view/dundress.js
- **loans** · Loans: 1 set out, 2 home.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/loans.js
- **logic** · Reaches: ranger 9, mage 9, warlock 9, bard 8.25; foes skel_archer 8.25, gravecaller 8.25, r_ranger 9, r_mage 9; roles archer 8.25, caster 7.5, summoner 6.75.  
  _check:_ data:the ranged reach half as far again (iq-m5-289a)  
  _where:_ src/sim/classes.js
- **logic** · Every grade a rank opens is charted and open; every story dungeon reachable (the Crypt of Ash from rank S).  
  _check:_ data:every grade a rank opens is charted and open (iq-m5-275)  
  _where:_ src/sim/realm.js
- **logic** · A watched scene keeps the game's pace: never the camp's four times.  
  _check:_ static:a watched scene keeps the game's pace (iq-m5-289)  
  _where:_ src/main.js campPace
- **logic** · A squad's contract, a lent hero's day and a Party Finder run are told in the feed, no longer offered to watch (the user, 14 Nov); rescues and the Cult's raids are.  
  _check:_ data:a squad's contract no longer offered to watch (iq-m5-289)  
  _where:_ src/sim/beyond.js WATCHABLE
- **logic** · 2 contracts: the longest a foe stood unstirred in plain sight of the party 0.0 s (fails past 3 s).  
  _check:_ live:foes notice the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 2 contracts: 1234 ranged shots, the middle one from 6.0 paces (a quarter 5.2, three quarters 7.0); 8.3% of the ranged's fighting time within 3 of a blade; 127 dashes and leaps (78 charges run, 49 leaps), 3637 ticks of charging, none through a wall or past the top.  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/run.js
- **logic** · 1 contracts with a friendly party (1 met): 75 heals of the Company's reached them, 1 of theirs reached the Company.  
  _check:_ live:heals reach a friendly party (iq-m5-289a)  
  _where:_ src/sim/run.js friendHeal
- **logic** · 3 scouted raids: the first blow 6, 6, 6 paces from the gate, 3 held; unscouted, the same raids' first blows at 2, 2, 3 (the late alarm kept).  
  _check:_ live:a scouted raid met at the gate (iq-m5-289a)  
  _where:_ src/sim/run.js turnOut
- **logic** · A cornered archer shoots: 6 of 6 archers set in a dead end with a blade before them loosed their bows.  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · Monsters never stand about ignored: 5 contracts at every grade (sites of different settings, a quest dungeon, grand floors); no living foe stood within 1.6 paces of the party for 8 s with neither side fighting; 425 foes fell and a view that never saw them fall drew none, a watching view each only while it faded (6576 frames of fading).  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · Nobody held nose to nose: 2 contracts at Miller's Barrow and the Greywater Catacombs; the leader never stood more than 10 s making no way to a goal (the progress watchdog climbed 0 rungs in all).  
  _check:_ live:nobody held nose to nose (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · 8 contracts in clear air and fog: 596 foe-ticks drawn waiting, 463 of them posed, 8 kinds of waiting (sway:sway, chant:idle, chant:chant, guard:shift, guard:look, guard:idle, pair:mutter, sway:idle); the largest step in a drawn alpha 0.125 a tick.  
  _check:_ live:waiting monsters  
  _where:_ src/view/waitfoes.js
- **logic** · 1 contracts in the Greywater Catacombs with a party of three at level 7: the longest with no new room, fight or puzzle 88 s (fails past 1200 s).  
  _check:_ live:no floor holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 3 contracts with the lost key: 9 locks met, 0 broken open, the longest held 42 s (fails past 300 s).  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 5 contracts: the longest anyone stood about 7.1 s (fails past 18 s).  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/dungeoncamp.js
- **logic** · The progress watchdog's rungs played naturally: 3 contracts at Grades 4 with its patience at 20 s: rungs climbed 1: 2, 2: 1, 3: 1, 4: 1; 6 floors left down their stairs, 1 walked out, 3 barriers broken by a hero at them (0 at the watchdog's call).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js
- **logic** · Carried out, never strolling: 9 rescues borne on litters and shoulders, 5 lost fights carrying their fallen.  
  _check:_ sim:carried out, never strolling (iq-m5-289)  
  _where:_ src/sim/run.js carryBeat
- **logic** · THE GUILD'S BONDS read against 2 played saves, their edge cases and a hundred-hero guild: 779 pairs, every one read right, nothing written.  
  _check:_ sim:the guild's bonds read right against the save (iq-m5-292)  
  _where:_ src/sim/bondread.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **monbacks** · 107 monster backs drawn of 107 wanted; 63 side-on looks on their gaits; 70 of 70 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **mood** · Two real contracts: 144 conversations told, 44 of them mood exchanges.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/talk.js
- **next stop** · 1 guilds, 5 days: the next stop read 1440 times and through 7 contracts; it changed 23 times, never back and forth.  
  _check:_ sim:the next stop holds  
  _where:_ src/realm.js pickSalt, src/sim/company.js stewardPreview
- **nightcamp** · Contracts played: 4; nights inside: 10 (the summary model 8); happenings: 6, of them fought: 1.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/dungeoncamp.js
- **others** · 12 contracts with others forced in: met in 11; the longest anyone stood idle outside a set piece 3.1 s; endings ahead 3, back 7, robbed 2.  
  _check:_ live:others the whole way  
  _where:_ src/sim/others.js
- **others** · 3 contracts with others: joined a fight in 2, stood off in 1, 215 shots of theirs; the longest a friend stood by a fight 0.2 s (fails past 4 s).  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/meet.js
- **outskirts** · Round the towns: Fenwick withyfence 35, peatbank 5, peatstack 6; Ashby spoilheap 10, rails 2, f_orecart 3, fallenframe 1, slagheap 4, oldadit 1. Past the scenes' edges: fen road 7, ash road 6.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **pace** · The pace guard, 500 days: seed 4100: lv20 155, lv40 never, rankD 130, rankC 481, renown300 8185; seed 6100: lv20 140, lv40 never, rankD 132, rankC 461, renown300 9390.  
  _check:_ sim:the pace guard  
  _where:_ tools/police/pace.mjs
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
- **place first** · Reedmarsh: 28% of a stay on its own things.  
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
- **place first** · Fernhythe: 19% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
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
- **puzzles** · Floors built: 234; with puzzles 234; secret rooms 167; chasms 112; side wings 181.  
  _check:_ world:sprawling floors  
  _where:_ src/sim/sprawl.js
- **puzzles** · Contracts played: 8; puzzles solved 43, forced 4, left for the long way round 0 (last floors).  
  _check:_ live:puzzles never a dead end  
  _where:_ src/sim/run.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _check:_ data:the quest rework: givers, terms, choices, limits  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 76; the wall builds from 615 parts.  
  _check:_ data:scene closings, the quest log, the wall  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _check:_ data:quest dungeons  
  _where:_ src/sim/arcs.js
- **quests** · Quest contracts played: 8; the aim met in 8.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/questrun.js
- **quests** · 1 guilds, 15 days: 1 pursued (1 in hand in time), 2 haggles, 2 choices answered, 0 quests late, 2 lapsed; the story's step gaps 1, 13 days.  
  _check:_ sim:the quest rework: pursued, haggled, chosen, paced  
  _where:_ src/sim/questlog.js
- **quests** · 1 guilds, 15 days: 1 quests tracked, 1 worked; 286 posts on the wall (19.1 a day).  
  _check:_ sim:quests worked, the wall  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 1 guilds over 15 days: 4 opened (relic 2, escort 1, rescue 1), 4 done, 2 people home again.  
  _check:_ sim:quest dungeons over weeks  
  _where:_ src/sim/questdungeons.js
- **queue** · In the player's hands: queued chapel1, chapel2, forge1, yard1; started chapel1, chapel2, forge1, yard1.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **queue** · The Steward building: queued archive1, chapel1; started archive1, chapel1, barracks1, forge1, tavern1, infirmary1, maproom1, yard1, vault1, barracks2, armoury1, tavern2, trophy1, forge2.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **raiding rival halls (iq-m5-276)** · 3 raids on rival halls, 2 won; the last guild raided by rivals 2 times.  
  _check:_ sim:raids on rival halls over weeks (iq-m5-276)  
  _where:_ tools/police/raid276.mjs
- **raids** · 3 guilds, 40 days: 3 raids scouted, 3 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _check:_ sim:raids come when they say  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 65 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **realm map** · Thawmoot: 99 chunks; eeltrap 53, game:deer 19, game:hare 49, game:heron 32, hedge 1339, mill 15, peat:cut 23, peat:stack 35, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 703, wattle 31, well 5, withy 122, work:adit 10, work:frame 8, work:pit 15, work:rails 39, work:scrub 76, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.5% (0.5% before iq-m5-209, 1.4% without the pass), cinder 4.9% (7.6% before iq-m5-209, 9.2% without the pass), heartland 4.3% (2.7% before iq-m5-209, 6.1% without the pass), vellmarch 3.8% (3.8% before iq-m5-209, 4.3% without the pass), gloamfen 0.9% (1.0% before iq-m5-209, 1.0% without the pass); Heartland hedge pieces 1278 (2238 before); placing 48 ms a chunk (47 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **renown caps** · Highmoor: 16 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Saltmere: 16 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Fernhythe: 18 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **rivals** · 1 guilds, 45 days: 3 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _check:_ sim:rivals drawn to the Company's dungeon  
  _where:_ src/sim/rivals.js pullTo
- **road scenes** · Road events by staged and fired leg: foot>foot 15, coach>coach 2, foot>camp 11.  
  _check:_ sim:road events on the leg they were staged for  
  _where:_ src/sim/events.js
- **rules** · 141 rule lines in CLAUDE.md, 161 ledger entries: 150 held by checks (5 with a gap noted), 0 by eye only, 11 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-307); add them at release: node tools/savecompat.mjs --make .  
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
- **seats** · Seats in the registry: 15 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **seats** · In Greywater: 158 seats, 11 people sat down in 30 s (at most 9 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 432 seats, 90 people sat down in 30 s (at most 50 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 731 seats, 50 people sat down in 30 s (at most 24 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 62 seats, 5 people sat down in 30 s (at most 4 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 129 seats, 16 people sat down in 30 s (at most 16 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1512; people who sat down: 172; faults: 0.  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **sheets** · 75 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, annals, warrecord, waitroom, rival, games, commission, buildq, lodgings, curios, runcard, graid, beyond, fitpick; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, raids, allies, handbook, settings, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, calendar, bonds, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 25 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _check:_ data:numbers the user signed off  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _check:_ data:every skill its own animation  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.33% of a dark view near white (p_interv); 106 foe moves each drawn, warnings red and orange, theirs never gold.  
  _check:_ data:skill and foe effects  
  _where:_ src/view/spells.js
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _check:_ sim:squads prefer a healer seat  
  _where:_ src/sim/squads.js form
- **stillness** · The watchdogs: 124 runs and maps watched (findings from 9 checks: the callings in a fight, the party walks like people, gear G3: every power in a fight, gear G2: the fight affixes in a fight, nobody left behind, no lock holds the party (iq-m5-200), sleepers in every camp, camping inside a long dungeon: every night played, the watchdog never skips ahead (iq-m5-257)), 18714 units watched over 3320697 ticks: still with no reason 143, sprinting 0, never noticing 0, another party standing by 0, fights stalled 0; the way forced 5 times.  
  _check:_ live:the watchdogs: summary  
  _where:_ src/sim/watchdog.js, src/sim/progress.js
- **straggle** · Contracts watched: 21; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 18 s; regrouped by the last resort: 0.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/run.js
- **stride** · dungeons, heroes exploring: 896 steps at about 2.4 m/s (1.51 tiles a second; run 39% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 16.1 (95th 21.4); the feet at most 5.3 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, foes: 109 steps at about 2.4 m/s (1.52 tiles a second; run 18% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 6.7 (95th 19.3); the feet at most 4.6 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, beasts and crawlers: 16 steps at about 5.2 m/s (3.27 tiles a second; run 72% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.8 (95th 18.2); the feet at most 5.8 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, heroes in a fight: 339 steps at about 4.4 m/s (2.78 tiles a second; run 92% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.8 (95th 22.0); the feet at most 6.4 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, heroes on the road: 470 steps at about 3.2 m/s (2.00 tiles a second; run 86% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 18.4 (95th 21.1); the feet at most 5.0 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, people and foes on the road: 97 steps at about 6.4 m/s (3.97 tiles a second; run 96% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 18.4); the feet at most 6.1 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, defenders in a raid: 149 steps at about 4.6 m/s (2.89 tiles a second; run 99% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 6.3 (95th 18.8); the feet at most 6.4 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, raiders: 222 steps at about 3.8 m/s (2.38 tiles a second; run 88% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 18.8); the feet at most 5.7 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, townsfolk: 1063 steps at about 2.2 m/s (1.39 tiles a second; run 8% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 21.0 (95th 31.0); the feet at most 4.8 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, animals in town: 347 steps at about 0.9 m/s (0.55 tiles a second; run 36% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 11.2 (95th 24.0); the feet at most 5.1 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, animals in the Quarter: 213 steps at about 1.8 m/s (1.12 tiles a second; run 98% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 19.7 (95th 33.3); the feet at most 5.0 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · The stride check could not build the forward camp here (it wants a browser; its walkers go by the same view/steady.js and rig as a town's): document is not defined  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · The realm map's walkers at 1.9 map px a second: a foot's drift 2.5 px a step at the 95th centile, 0.31 px for each pixel covered (the old seven frames a second: 4 a step, 3.18 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's walkers at 1.4 map px a second: a foot's drift 2.5 px a step at the 95th centile, 0.3 px for each pixel covered (the old seven frames a second: 4 a step, 4.5 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's riders and mules at 3.6 map px a second: a foot's drift 1 px a step at the 95th centile, 0.25 px for each pixel covered (the old seven frames a second: 1 a step, 0.49 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's riders and mules at 0.84 map px a second: a foot's drift 1 px a step at the 95th centile, 0.24 px for each pixel covered (the old seven frames a second: 2 a step, 3.65 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · a townsperson (1.4 tiles a second): walks, 0.35 tiles a step (8 px across the screen), 4.0 steps a second, the feet up to 4.4 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **stride** · a hero exploring (1.9): runs, 0.60 tiles a step (13 px across the screen), 3.3 steps a second, the feet up to 4.8 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **stride** · a hero in a fight (2.8): runs, 0.67 tiles a step (15 px across the screen), 4.3 steps a second, the feet up to 5.4 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **stride** · a slow stroll (0.6): walks, 0.27 tiles a step (6 px across the screen), 2.3 steps a second, the feet up to 3.3 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **swap** · Larger dungeons for five or six: 23 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _check:_ data:a Company of six: seats, founders  
  _where:_ src/sim/trip.js bigOf
- **swap** · Contracts with five and six (the larger dungeons where they grow) finish, every line names only who is there.  
  _check:_ live:contracts with five and six  
  _where:_ tools/police/swap.mjs
- **swap** · Changes to the extra seats played in 13 situations, no breaks. hall (at the hall): Ysolde Marr with the Company after 1 h, Pell Ashdown away from it after 1 h and home after 1 h; town (resting in saltmere): Hesta Brook with the Company after 71 h, Pell Ashdown away from it after 85 h and home after 91 h; sitecamp (camped at catacombs): Ysolde Marr with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 14 h; delve (inside a dungeon): Garran Holt with the Company after 75 h, Pell Ashdown away from it after 75 h and home after 112 h; road (on the road): Ysolde Marr with the Company after 46 h, Pell Ashdown away from it after 46 h and home after 76 h; carried (with the one leaving carried wounded): Ysolde Marr with the Company after 14 h, Pell Ashdown away from it after 14 h and home after 15 h; healers (with the one leaving away with the healers): Ysolde Marr with the Company after 9 h, Pell Ashdown away from it after 1 h and home after 65 h; onsquad (with Corwen Lisle out on a squad's contract): Corwen Lisle with the Company after 11 h, Pell Ashdown away from it after 11 h and home after 12 h; camp (at the forward camp highmoor): Ysolde Marr with the Company after 26 h, Pell Ashdown away from it after 26 h and home after 47 h; twice (camped at catacombs): Garran Holt with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 15 h; add (added resting in saltmere): Ysolde Marr with the Company after 79 h, nobody leaving; empty (emptied resting in saltmere): nobody new, Pell Ashdown away from it after 1 h and home after 31 h; six (camped at catacombs): Ysolde Marr with the Company after 8 h, Pell Ashdown away from it after 8 h and home after 12 h.  
  _check:_ sim:the extra seats in every situation  
  _where:_ tools/police/swap.mjs
- **tactics** · Line-ups 8 at Grades 5: 690 plans, 80% of blows on the called foe, 2% of rethinks leave a living focus, longest fight 27 s; foe archers at the back line 0% (I, II) and 41% (V up), brutes at the front 93%; 8 line-ups planned for, 17 paths.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Several parties: 21936 ally-ticks teamed up, 948 foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally 9.4% of 14726 shooting ticks; a rival's brawl fought; 10 road fights, 144 plans; 2 raids planned for.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · The ground: 4 line-ups at Grades 3, 5, Careful with Hold the doorways and Steady, 431 fights: 2 pulls and 18 passages held (3 line-ups), 149 s held, 6 regroups (joined); a friend standing in the firing lane 6.6%, the back line in cover 58.8%, the cleric 3.7 paces from the tank; foes: 2192 ticks screened, 3232 ticks hanging back, 37 flights.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Freezes and retreats: 5 contracts (2 at level, Grades 5; 3 four levels under with three heroes), 49 fight-minutes: 0 group freezes, 6 heroes idle over 6 s, 0 left behind; wins 2 at level and 3 under; retreats tried 0, got clear 0; 18 stair reads, turned back 0 at level and 0 under.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Timing and leaders: 10 contracts (5 line-ups at Grades 5, 7, 11 paths): stuns in hard fights 99 (58% on danger); big skills kept 720 times near 12 lairs, 143 spent in a master's or lieutenant's fight, 16% (10 of 62) still coming back when a master or lieutenant was met; 204 heavy blows on a marked foe, 6769 waits for a mark; 19 heals and wards ahead (13 met by the blow), 13 of 111 telegraphed blows met so; 85 masters' calls, servants on the called 58%; 1831 guard ticks, between 25%; 20 summonings by the back line; 15 road fights (0 lost), blades on the call 69%; 3 raids.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
- **talk everywhere** · 344 kinds of event in 33 families; every Company voice has fitting lines for 344, some for 0, none for 0.  
  _check:_ data:talk everywhere: every event kind has its row and its lines (iq-m5-307)  
  _where:_ src/sim/talkhook.js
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
- **talk147** · cleric (the newcomers in their first weeks): dungeon talk Brann 21%, Wren 19%, Odrin 16%, Brynja 26%, Mirela 18%; chatter Brann 18%, Wren 17%, Odrin 24%, Brynja 19%, Mirela 21%; newcomer lines 0 in the dungeon, 30 in the views; group exchanges 3 in the dungeon, 4 in the views.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/talk.js
- **tenants and tales (iq-m5-188)** · New tenants in 24% of 3900 resettlings worked out.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/tales.js
- **tenants travel, tales settle (iq-m5-188)** · 0 sites held or sought by new tenants, 8 tales told, 6 settled, in the guilds played.  
  _check:_ sim:tenants travel, tales settle (iq-m5-188)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 125 resettlings with new tenants: the news wrong about 27% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the five ticks (iq-m5-265)** · guilds played: 13 road tales heard, 11 settled on the roads travelled, 0 new tenants seen for themselves  
  _check:_ sim:the five ticks played (iq-m5-265)
- **the great beasts (iq-m5-277)** · 8 kinds in three tiers, each with art, homes, fields, moves drawn and a trophy; tips, page, deeds, the end game's mark and the talk in place  
  _check:_ data:the great beasts: kinds, tiers, art, tips (iq-m5-277)
- **the great beasts (iq-m5-277)** · 54 battlefields built (9 kinds in six countries): large, walkable, three ways in or more, with cover; every beast's fields laid four ways (at most 64% alike) with its own spoor  
  _check:_ world:the great beasts' battlefields (iq-m5-277)
- **the great beasts (iq-m5-277)** · a hunt (166.5 s, slain) and a guild's beasts over 20 days the same twice  
  _check:_ sim:the great beasts the same twice (iq-m5-277)
- **the great beasts (iq-m5-277)** · the fight's ranking: 3 hunts won, each naming its top five and best healer, the first's prize at the grade's best rarity and kept for them, the healer's lesser; another guild's winner takes it home; no XP or renown  
  _check:_ sim:the fight's ranking: harm, healing, prizes (iq-m5-289)
- **the great beasts (iq-m5-277)** · the Company hunting at rank D: 2 beasts, 2 cards, 2 hunts (2 won), 0 giants, rivals 0 kills in 0 tries; rivals hunting what the Company lets go: 2 beasts, 4 cards, 0 hunts (0 won), 0 giants, rivals 1 kills in 9 tries; the dragon at rank S: 2 beasts, 2 cards, 1 hunts (1 won), 1 giants, rivals 0 kills in 0 tries  
  _check:_ sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the water lapping** · The realm map: 543 lap points on its rivers and lakes over the chunks looked at; 9 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **tolls** · 15 toll scenes where the Company would not or could not pay: it turned back every time. On the road, 10 of 10 went round (4 by another road, 6 by a track round the chain), 0 to 10.7 hours more, and 10 reached where they were going.  
  _check:_ live:a toll not paid goes round  
  _where:_ src/sim/trip.js tollRound, src/sim/scene.js toll, src/sim/run.js leave
- **town life** · 170 performances for 168 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **town life** · 22 businesses played in towns: the business, then the rest of the stint spread over what is done there.  
  _check:_ live:town life: business, then a spread  
  _where:_ src/view/perform.js
- **town life** · 40 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 80% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 77% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Greywater: 19 staff with hours; at work while open 99%, closed up and gone by half an hour after closing 100%, gone at two 100%; 10 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 95%, gone at two 100%; 42 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · Flicker in towns over 45.9 person-minutes (Greywater's square by day 60 people; Highmoor's market at noon 90 people; the Drowned Lantern at night 50 people): order 0.37, facing 0.35, pose 0.7, jitter 15.46 a person-minute.  
  _check:_ live:town life: no flicker  
  _where:_ src/view/steady.js
- **treasury** · the player's hand, seed 6100, 30 days: spent works 17,522, rebuild 4,055, chapter 49,415, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 77,301, monument 96,373, wings 81,706, estates 61,782, livery 21,555, trainer 6,736, squire 680, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _check:_ sim:the Treasury  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 30 days: spent works 25,839, chapter 47,692, games 34,151, village 525,426, roads 46,905, monument 53,890, wings 169,199, estates 245,966, livery 94,308, fort 33,682; works 3 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 30 days: spent commission 118,999, auction 178,915, trainer 37,118, squire 2,654, scholars 53,027; works 0 finished; chapter houses 0; commissions done 3; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 30 days: spent auction 26,945, crusade 8,554, ventures 21,016, insure 1,057; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 8,554 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 40 days with a relic lot every week: the Steward bid on 2 (seasons 2), won 1.  
  _check:_ sim:the Steward's relic bid under Save  
  _where:_ src/sim/auction.js stewardRelicBid
- **ui** · Tap areas: 2149 buttons grown on 400 random screens, none overlapping or off the screen.  
  _check:_ data:tap areas grown, never shared  
  _where:_ src/view/tapslop.js
- **ui** · Numbers tinted whole: ranges, codes and wrapping checked; 180 item card ranges tinted whole.  
  _check:_ data:numbers and ranges one colour, whole  
  _where:_ src/gfx/legible.js
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · The quest book is one tap from the Company's card everywhere, the Guild screen and HEROES (2 taps from the tab bar).  
  _check:_ data:the quest book one tap from where you look (iq-m5-289)  
  _where:_ src/view/sheets.js
- **ui** · The dungeon card reads its master whole: 64 names at four widths (768 cases).  
  _check:_ data:the dungeon card reads its master whole (iq-m5-289)  
  _where:_ src/view/masterline.js
- **ui** · INSTINCTS on the hero page, its tip plain: the calling's own moves, always used; skills learned, four carried.  
  _check:_ data:the hero page's INSTINCTS (iq-m5-289)  
  _where:_ src/view/hud.js
- **ui** · The speed box shows on every screen where game time runs (hallmap, realm, town, camp, bivouac, scene, run).  
  _check:_ static:the speed box wherever game time runs (iq-m5-290)  
  _where:_ src/view/hud.js
- **ui** · The sweep's finds hold: the struck camp's card, the welcome card clear of the region names, the booth's boarded back, the camp's words by the hour.  
  _check:_ data:the visual sweep's finds hold (iq-m5-290)  
  _where:_ tools/police/sweep290.mjs
- **ui** · THE GUILD'S BONDS: a row, a tile, three ways in, 2 taps from the tab bar, 14 tips with a HOW and a handbook page.  
  _check:_ data:the guild's bonds: the sheet's ways in and its words (iq-m5-292)  
  _where:_ src/view/bondsheet.js
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **ui** · The camp framed: 14 camps on 2 phones, every piece and person inside the space between the header and the foot at zoom 1.00 to 2.00, its middle in the middle, held still.  
  _check:_ data:the camp framed on the phones and held still (iq-m5-285)  
  _where:_ src/view/campframe.js
- **ui** · 2 contracts: 106 chronicle lines read at the iPhone 16 Pro's width, the longest 2 lines.  
  _check:_ sim:the chronicle in three lines  
  _where:_ src/view/hud.js ticker
- **ui** · The forward camp's question and the deeper dungeons' note: every button pressed does its work (the realm and the hall).  
  _check:_ live:decision cards' buttons pressed  
  _where:_ tools/cardpress113.cjs
- **waits** · What waits: 11 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes, rift on map, season on guild, pact on guild); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **walk** · Walking watched: 74.3 min; bunched 5%, lockstep 0.6%, crossings 0.20 a minute, starting or stopping together 21.1%.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/run.js
- **water** · Afloat: 149 events in 300 river journeys (about 3.9% an hour), 190 in 300 sea journeys (about 2.0% an hour, capped a journey).  
  _check:_ sim:events on water journeys (iq-m5-256)  
  _where:_ src/sim/events.js
- **wear** · 2 guilds, 12 days, hard wear laid on: 25 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 2 picks of a contract while worn.  
  _check:_ sim:worn gear fit to fight  
  _where:_ tools/police/wear92.mjs
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 311662 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 39 weather layers drawn frame by frame in the browser.  
  _check:_ live:weather frame by frame  
  _where:_ tools/weathershots94.cjs
- **white-out** · Fights watched frame by frame: 1200 frames watched; the worst jump over the quiet floor 15 (at most 38) no white-out  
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
- **world** · Standing dressing by the room's kind (iq-m5-209): 84 floors, 1128 rooms, 0.77 standing pieces a room (10.3 a floor), 60% of rooms bare; 3.2 ms a floor (worst 15), 37 walks worked out a floor.  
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
- **world** · A storm over 5 open inns and taverns: 120970 drop pixels drawn, none over a room's inside.  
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
- **world** · The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.  
  _check:_ static:the realm map fills when zoomed out  
  _where:_ src/view/realmmap.js
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js
- **world** · Sleepers in their beds: 16 beds (f_bunk, f_cot, f_massage, f_bedroll) in every facing, the head on the pillow, the body and blanket inside the bed, drawn after its base.  
  _check:_ world:sleepers in their beds, every bed and facing (iq-m5-285)  
  _where:_ src/view/bedlay.js
- **world** · Sitters on their seats: 88 spots on 15 kinds of seat in every facing, the hips on the seat at its height, drawn over a seat with no back from either side, behind only a backrest.  
  _check:_ world:sitters on their seats, every seat and facing (iq-m5-285)  
  _where:_ src/world/seats.js
- **world** · The camp struck: in 18 camps nobody stands inside another while they pack and load.  
  _check:_ sim:the camp struck: nobody stands inside another (iq-m5-290)  
  _where:_ src/view/campstrike.js
- **world** · Striking the camp: 19 camps struck before they go, 15 to 41 s at the scene's pace: everyone up, every bedroll rolled and carried, the fire doused, the canvas down, the load on.  
  _check:_ sim:the camp struck before they go (iq-m5-285)  
  _where:_ src/view/campstrike.js

## Timings

**The slowest ten:** live:the fight plan: every calling, several parties 1118.7 s; live:grand contracts with four and six 1018.4 s; live:camping inside a long dungeon: every night played 452.4 s; live:nobody left behind 440.3 s; live:contracts with five and six 372.3 s; sim:the pace guard 242.5 s; live:never a white-out in a fight 217.8 s; live:meetings inside, beyond the dungeon 207.1 s; live:town life: doing what they say 194.4 s; live:the callings in a fight 192.0 s.

**Over budget (7):** sim:the pace guard 242.5 s of 150 s; live:nobody left behind 440.3 s of 240 s; live:contracts with five and six 372.3 s of 240 s; live:camping inside a long dungeon: every night played 452.4 s of 240 s; live:grand contracts with four and six 1018.4 s of 240 s; sim:earlier builds' saves load and play on 158.4 s of 150 s; live:the fight plan: every calling, several parties 1118.7 s of 240 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | unchanged | 15 | 4 |
| static:language: the source's words | unchanged | 15 | 0 |
| data:language: every table and tip | unchanged | 30 | 2 |
| data:language: talk for every new feature | unchanged | 30 | 1 |
| data:numbers the user signed off | unchanged | 30 | 1 |
| static:time waits for decisions | unchanged | 15 | 0 |
| static:the realm map's crowd budget | unchanged | 15 | 0 |
| static:a native app's feel | unchanged | 15 | 0 |
| static:no model identifiers | unchanged | 15 | 0 |
| static:the table of sheets and their reach | unchanged | 15 | 1 |
| static:the UI guards wired | unchanged | 15 | 0 |
| data:tap areas grown, never shared | unchanged | 30 | 1 |
| data:one number formatter | unchanged | 30 | 1 |
| static:numbers grouped by the formatter | unchanged | 15 | 0 |
| data:the cloud never asks needlessly (iq-m5-289) | unchanged | 30 | 0 |
| data:every place and effect has a sound | unchanged | 30 | 0 |
| static:the sound settings and the Sound page | unchanged | 15 | 0 |
| data:numbers and ranges one colour, whole | unchanged | 30 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | unchanged | 15 | 0 |
| data:scenes and portraits: the rig, the layouts, the tips | unchanged | 30 | 1 |
| static:scenes and portraits: drawn where they belong | unchanged | 15 | 0 |
| static:language: no dead ends | unchanged | 15 | 1 |
| data:what waits for you | unchanged | 30 | 1 |
| static:text rules | unchanged | 15 | 0 |
| static:code hidden by a line comment | unchanged | 15 | 0 |
| static:art references | unchanged | 15 | 0 |
| static:offline shell and version | unchanged | 15 | 0 |
| static:every file parses | unchanged | 30 | 0 |
| static:handoff code map | unchanged | 15 | 22 |
| data:events and scenes | unchanged | 30 | 2 |
| data:tooltips | unchanged | 30 | 1 |
| data:how and the handbook | unchanged | 30 | 140 |
| static:tooltip keys | unchanged | 15 | 0 |
| data:services, camps, couriers | unchanged | 30 | 0 |
| data:household and pack | unchanged | 30 | 0 |
| data:gear and care | unchanged | 30 | 0 |
| data:worn gear fit to fight | unchanged | 30 | 0 |
| data:skill and foe effects | unchanged | 30 | 1 |
| data:every skill its own animation | unchanged | 30 | 1 |
| data:heroes and fights (iq-m5-137) | unchanged | 30 | 1 |
| data:the rig and scale | unchanged | 30 | 0 |
| data:the callings | unchanged | 30 | 0 |
| data:places, curios, signatures | unchanged | 30 | 0 |
| data:story arcs | unchanged | 30 | 0 |
| data:skills | unchanged | 30 | 0 |
| data:monsters | unchanged | 30 | 0 |
| data:world and roads | unchanged | 30 | 0 |
| data:heroes, people and gear (iq-m5-082) | unchanged | 30 | 1 |
| data:armour by type (iq-m5-242) | unchanged | 30 | 1 |
| data:true backs (iq-m5-195) | unchanged | 30 | 1 |
| data:monster backs (iq-m5-209) | unchanged | 30 | 1 |
| data:gear G1: bases, the card, the haul | unchanged | 30 | 4 |
| data:gear G2: affixes, bosses, traits, the Steward | unchanged | 30 | 6 |
| data:gear G3: powers, the Roll, the art | unchanged | 30 | 7 |
| data:item sets: six sets, bonuses, tips, art | unchanged | 30 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | unchanged | 30 | 0 |
| data:item sets: their talk | unchanged | 30 | 1 |
| data:Brynja, her name and voice | unchanged | 30 | 1 |
| data:talk by mood | unchanged | 30 | 1 |
| world:signature buildings | unchanged | 60 | 0 |
| data:the Treasury | unchanged | 30 | 0 |
| data:relics | unchanged | 30 | 0 |
| data:places' scenes and legends | unchanged | 30 | 0 |
| world:the scenes' maps | unchanged | 60 | 0 |
| data:places, the second batch | unchanged | 30 | 0 |
| world:the second batch's buildings | unchanged | 60 | 0 |
| data:places, the third batch | unchanged | 30 | 0 |
| world:the third batch's buildings | unchanged | 60 | 0 |
| data:the sites' masters | unchanged | 30 | 0 |
| data:the new monster families | unchanged | 30 | 1 |
| data:the epic quests' foes and puzzles | unchanged | 30 | 1 |
| data:the unlock ladder | unchanged | 30 | 0 |
| data:dungeon puzzles | unchanged | 30 | 4 |
| world:sprawling floors | unchanged | 60 | 1 |
| data:life steal, seen | unchanged | 30 | 1 |
| data:a fuller world: roads, dungeons, families | unchanged | 30 | 0 |
| static:the guild's name in the source | unchanged | 15 | 1 |
| data:the guild's name and banner | unchanged | 30 | 1 |
| data:the quest rework: givers, terms, choices, limits | unchanged | 30 | 1 |
| data:scene closings, the quest log, the wall | unchanged | 30 | 1 |
| data:quest dungeons | unchanged | 30 | 1 |
| data:the hall's rooms: armoury, wall pieces | unchanged | 30 | 1 |
| data:town life: performances and poses | unchanged | 30 | 1 |
| data:seats: spots and facing | unchanged | 30 | 1 |
| data:the Heat dial and commissions (iq-m5-203) | unchanged | 30 | 1 |
| data:boss mechanics by grade (iq-m5-226) | unchanged | 30 | 1 |
| data:the great beasts: kinds, tiers, art, tips (iq-m5-277) | unchanged | 30 | 1 |
| world:the great beasts' battlefields (iq-m5-277) | unchanged | 60 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | unchanged | 30 | 1 |
| data:the five ticks (iq-m5-265) | unchanged | 30 | 2 |
| world:each place's own looks (iq-m5-269) | unchanged | 60 | 1 |
| world:catalogue and art | unchanged | 60 | 0 |
| world:scale against a person | unchanged | 60 | 1 |
| world:tables at the belt (iq-m5-195) | unchanged | 60 | 1 |
| world:dungeon dressing, view only (iq-m5-195) | unchanged | 60 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | unchanged | 60 | 1 |
| world:places as built | unchanged | 60 | 15 |
| world:works, repair, seasons | unchanged | 60 | 4 |
| world:realm map scale | unchanged | 60 | 1 |
| world:realm map crossings and placement | unchanged | 60 | 1 |
| world:scene crossings and the water | unchanged | 60 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | unchanged | 30 | 0 |
| world:realm map seasons, night and scatter | unchanged | 60 | 1 |
| world:the realm map's open country filled (iq-m5-195) | unchanged | 60 | 1 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | unchanged | 60 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | unchanged | 30 | 0 |
| world:Cinderhold's industry (iq-m5-145) | unchanged | 60 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | unchanged | 30 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | unchanged | 30 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | unchanged | 30 | 1 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | unchanged | 30 | 0 |
| world:places grow | unchanged | 60 | 5 |
| world:offers kept, rain outside, lodging | unchanged | 60 | 3 |
| world:gathering places bigger | unchanged | 60 | 1 |
| data:the keeper's card in person only | unchanged | 30 | 1 |
| world:the World Builder's bar for every town | unchanged | 60 | 1 |
| world:weather: steady, indoors, seasons | unchanged | 60 | 3 |
| data:Hollow Rifts: numbers, tips, talk, the Charter, art (M6.5) | unchanged | 30 | 0 |
| data:the mythic grades IX and X (M6.5) | unchanged | 30 | 0 |
| data:hero stats: calling, level, gear, drilling; the checks only (M6.6) | unchanged | 30 | 0 |
| data:the turning year: seasons, the feast calendar, themed seasons (M6.4) | unchanged | 30 | 0 |
| data:guilds together: ranks, tips, talk, sheets (iq-m5-291) | unchanged | 30 | 0 |
| data:raiding rival halls (iq-m5-276) | unchanged | 30 | 0 |
| data:the raiders' road and the raid watched (iq-m5-197) | unchanged | 30 | 0 |
| world:the new country (iq-m5-187) | unchanged | 60 | 5 |
| data:stress, nerve and earned traits (iq-m5-190) | unchanged | 30 | 0 |
| data:tenants and tales (iq-m5-188) | unchanged | 30 | 2 |
| data:a Company of six: seats, founders | unchanged | 30 | 1 |
| data:time away's worth and words | unchanged | 30 | 0 |
| static:time away settled unseen | unchanged | 15 | 0 |
| data:the Company's camp: library, area, words | unchanged | 30 | 0 |
| data:others the whole way | unchanged | 30 | 0 |
| static:waiting monsters: one reach (iq-m5-281) | unchanged | 15 | 0 |
| data:the ranged reach half as far again (iq-m5-289a) | unchanged | 30 | 1 |
| data:calmer numbers (iq-m5-287) | unchanged | 30 | 0 |
| data:calmer numbers in a played fight (iq-m5-287) | unchanged | 30 | 1 |
| data:the battery saver (iq-m5-287) | unchanged | 30 | 0 |
| static:people lit as a whole, the whole screen | unchanged | 15 | 1 |
| world:fire on its source | unchanged | 60 | 1 |
| data:the audit's leftovers held | unchanged | 30 | 1 |
| data:every grade a rank opens is charted and open (iq-m5-275) | unchanged | 30 | 1 |
| static:the map to browse holds still (iq-m5-275) | unchanged | 15 | 1 |
| data:the quest book one tap from where you look (iq-m5-289) | unchanged | 30 | 1 |
| data:the dungeon card reads its master whole (iq-m5-289) | unchanged | 30 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | unchanged | 15 | 1 |
| data:a squad's contract no longer offered to watch (iq-m5-289) | unchanged | 30 | 1 |
| data:the hero page's INSTINCTS (iq-m5-289) | unchanged | 30 | 1 |
| static:the speed box wherever game time runs (iq-m5-290) | unchanged | 15 | 1 |
| data:talk everywhere: every event kind has its row and its lines (iq-m5-307) | unchanged | 30 | 1 |
| data:everyday talk, fitted to the moment (iq-m5-307) | unchanged | 30 | 1 |
| data:the visual sweep's finds hold (iq-m5-290) | unchanged | 30 | 1 |
| data:the guild's bonds: the sheet's ways in and its words (iq-m5-292) | unchanged | 30 | 1 |
| static:the realm map fills when zoomed out | unchanged | 15 | 1 |
| static:road scenes hold their frame | unchanged | 15 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | unchanged | 15 | 1 |
| world:sleepers in their beds, every bed and facing (iq-m5-285) | unchanged | 60 | 1 |
| world:sitters on their seats, every seat and facing (iq-m5-285) | unchanged | 60 | 1 |
| data:the camp framed on the phones and held still (iq-m5-285) | unchanged | 30 | 1 |
| data:road scenes by the way of travel, words that fit the hand | unchanged | 30 | 1 |
| data:camps, the build queue, loans: rules and words | unchanged | 30 | 0 |
| data:epic journeys: the epics, words, tips, the director | unchanged | 30 | 0 |
| static:epic journeys: the game waits, held, saved | unchanged | 15 | 0 |
| data:camping inside a long dungeon: numbers, words, the model | unchanged | 30 | 0 |
| data:furniture in use: every piece used or exempt | unchanged | 30 | 1 |
| world:furniture in use: a free side, never drawn over its user | unchanged | 60 | 1 |
| data:building sites: stages, kit, poses | unchanged | 30 | 1 |
| world:building sites: every stage drawn for every room and tier | unchanged | 60 | 1 |
| data:life in the Quarter: days, kinds, words | unchanged | 30 | 0 |
| data:leaving together: words and paces | unchanged | 30 | 0 |
| data:packs on the road: every calling, front and back | unchanged | 30 | 1 |
| static:packs on the road only | unchanged | 15 | 0 |
| data:a Company of five or six talks | unchanged | 30 | 5 |
| data:grand dungeons: widths, art, words | unchanged | 30 | 0 |
| world:grand floors as built | unchanged | 60 | 1 |
| world:the lair at the end of the way | unchanged | 60 | 1 |
| data:dungeon walls built | unchanged | 30 | 0 |
| data:keepers' rumours charted | unchanged | 30 | 1 |
| data:the Cult's last chapter said plainly | unchanged | 30 | 0 |
| static:two saves: the start page's buttons and the hold | unchanged | 15 | 0 |
| data:letting a hero go: the hold, the card, tips, talk | unchanged | 30 | 0 |
| data:run cards: tips, handbook, sheets, openings, trim | unchanged | 30 | 0 |
| data:the save corpus and migrations | unchanged | 30 | 1 |
| data:great days, goods on show, the Quarter's people | unchanged | 30 | 0 |
| world:shops bigger and fitted out, the waterside | unchanged | 60 | 0 |
| data:the water's edge in towns: the lap and its settings | unchanged | 30 | 0 |
| world:the water's edge in towns | unchanged | 60 | 0 |
| data:the water lapping and the boats bobbing | unchanged | 30 | 0 |
| world:the lap at soft banks and on the realm map | unchanged | 60 | 1 |
| data:the fight plan: callings, families, calls, edicts | unchanged | 30 | 0 |
| data:follow-ups: the elk, the Howe, watch again, keepers | unchanged | 30 | 2 |
| world:a giant's furniture in the Howe | unchanged | 60 | 1 |
| static:the ground's stand-in while it bakes | unchanged | 15 | 0 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | unchanged | 30 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | unchanged | 30 | 0 |
| data:the Party Finder: rules and words | unchanged | 30 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | unchanged | 60 | 7 |
| data:language: words that fit the speaker | unchanged | 30 | 1 |
| data:five tiers for every room (iq-m5-218) | unchanged | 30 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | unchanged | 60 | 0 |
| sim:language: the save as read | 5.9 | 150 | 1 |
| sim:language: natural talk | 114.4 | 150 | 3 |
| live:buildings stay shut | 4.0 | 240 | 2 |
| sim:the chronicle in three lines | 78.2 | 150 | 1 |
| sim:no raw numbers on any surface | 41.1 | 150 | 1 |
| sim:sound never touches the sim | 7.8 | 150 | 0 |
| sim:no raw decimals in the chronicle | 34.0 | 150 | 1 |
| sim:the pace guard | 242.5 | 150 | 1 |
| sim:guilds over weeks | 6.3 | 150 | 0 |
| sim:ledger, couriers, camps | 7.9 | 150 | 1 |
| sim:household and pack | 12.4 | 150 | 1 |
| live:gear G2: the fight affixes in a fight | 34.0 | 240 | 7 |
| live:gear G3: every power in a fight | 52.3 | 240 | 4 |
| sim:the Annals: a page a month, no counts, fits | 80.4 | 150 | 0 |
| sim:item sets: drops, quests, bad-luck protection, seals | 0.2 | 150 | 3 |
| live:item sets in a fight | 188.2 | 240 | 3 |
| sim:gear and care | 10.0 | 150 | 1 |
| sim:worn gear fit to fight | 14.4 | 150 | 1 |
| sim:the callings | 0.2 | 150 | 0 |
| live:talk by mood, live | 132.0 | 240 | 3 |
| sim:an old save names Sefa Brynja | 0.0 | 150 | 0 |
| sim:place first | 14.2 | 150 | 17 |
| sim:relics on a late realm | 0.0 | 150 | 0 |
| sim:the Treasury | 23.4 | 150 | 4 |
| sim:places' scenes and legends | 4.6 | 150 | 10 |
| sim:places, the second batch | 14.9 | 150 | 15 |
| sim:places, the third batch | 15.1 | 150 | 11 |
| live:scenes: people apart | 6.8 | 240 | 1 |
| sim:transient dungeons and rivals | 3.6 | 150 | 0 |
| live:contracts against the new families | 91.1 | 240 | 3 |
| live:the epic quests' foes in their settings | 29.4 | 240 | 2 |
| sim:the ladder's variety | 0.0 | 150 | 0 |
| live:contracts with the ladder | 104.1 | 240 | 3 |
| live:puzzles never a dead end | 140.1 | 240 | 3 |
| live:the callings in a fight | 192.0 | 240 | 3 |
| live:life steal shown, never changing a fight | 140.8 | 240 | 4 |
| live:meetings inside, beyond the dungeon | 207.1 | 240 | 2 |
| sim:a guild renamed mid-play | 7.0 | 150 | 3 |
| sim:the quest rework: pursued, haggled, chosen, paced | 5.9 | 150 | 1 |
| sim:quests worked, the wall | 5.7 | 150 | 1 |
| sim:quest dungeons over weeks | 5.7 | 150 | 1 |
| live:quest dungeons played | 67.7 | 240 | 5 |
| live:nobody left behind | 440.3 | 240 | 16 |
| live:the party walks like people | 72.0 | 240 | 3 |
| live:feet never slide | 9.9 | 240 | 20 |
| live:bodies take up space | 65.0 | 240 | 10 |
| live:the hall's rooms furnished, back walls standing | 3.9 | 240 | 1 |
| live:town life: no flicker | 22.9 | 240 | 1 |
| live:town life: staff keep their hours | 173.0 | 240 | 2 |
| live:town life: doing what they say | 194.4 | 240 | 3 |
| live:anyone may sit on any seat | 19.1 | 240 | 6 |
| live:floor loot never left or taken twice | 181.5 | 240 | 8 |
| live:contracts | 21.0 | 240 | 1 |
| live:road scenes | 33.6 | 240 | 2 |
| sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277) | 52.2 | 150 | 1 |
| sim:the great beasts the same twice (iq-m5-277) | 14.1 | 150 | 1 |
| sim:the fight's ranking: harm, healing, prizes (iq-m5-289) | 22.0 | 150 | 1 |
| sim:the five ticks played (iq-m5-265) | 49.1 | 150 | 1 |
| sim:Heat and commissions over months (iq-m5-203) | 129.3 | 150 | 1 |
| live:standing dressing beside the walk (iq-m5-209) | 39.0 | 240 | 2 |
| sim:events on water journeys (iq-m5-256) | 31.9 | 150 | 1 |
| sim:beds, hires and the retainer over months (iq-m5-163) | 46.0 | 150 | 0 |
| sim:collections over weeks: the cap, no XP or renown (iq-m5-191) | 14.7 | 150 | 0 |
| sim:squads at scale over weeks (iq-m5-173) | 19.3 | 150 | 0 |
| live:peeking in: visitable only, back walls standing | 6.6 | 240 | 3 |
| live:weather frame by frame | 72.9 | 240 | 1 |
| sim:Hollow Rifts over weeks at ranks D to A (M6.5) | 27.2 | 150 | 0 |
| sim:Hollow Rifts the same twice (M6.5) | 6.0 | 150 | 0 |
| sim:guild raids of three parties over weeks (M6.5) | 5.5 | 150 | 0 |
| sim:enemies that adapt over months (M6.5) | 93.2 | 150 | 0 |
| sim:guilds together: every flow, and weeks of pacts (iq-m5-291) | 102.0 | 150 | 0 |
| sim:guilds together the same twice (iq-m5-291) | 18.1 | 150 | 0 |
| sim:raids on rival halls over weeks (iq-m5-276) | 19.3 | 150 | 1 |
| sim:squads called home for a raid (iq-m5-197) | 20.9 | 150 | 0 |
| sim:stress over months (iq-m5-190) | 13.2 | 150 | 0 |
| live:stress in contracts: no Shaken past its camp (iq-m5-190) | 83.3 | 240 | 5 |
| sim:tenants travel, tales settle (iq-m5-188) | 17.0 | 150 | 1 |
| sim:the extra seats in every situation | 22.5 | 150 | 1 |
| live:contracts with five and six | 372.3 | 240 | 7 |
| sim:time away on one clock | 9.7 | 150 | 0 |
| sim:the Company's camp over weeks | 5.6 | 150 | 1 |
| live:the Company's camp: every happening played | 1.4 | 240 | 0 |
| live:others the whole way | 150.7 | 240 | 3 |
| live:foes notice the party (iq-m5-200) | 13.2 | 240 | 2 |
| live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a) | 17.8 | 240 | 2 |
| live:heals reach a friendly party (iq-m5-289a) | 12.5 | 240 | 2 |
| live:a scouted raid met at the gate (iq-m5-289a) | 1.1 | 240 | 1 |
| live:waiting monsters | 70.0 | 240 | 6 |
| live:monsters never stand about ignored (iq-m5-289) | 22.4 | 240 | 2 |
| live:nobody held nose to nose (iq-m5-289) | 7.3 | 240 | 3 |
| live:others join the Company's fights (iq-m5-200) | 31.5 | 240 | 2 |
| live:no lock holds the party (iq-m5-200) | 32.5 | 240 | 2 |
| live:no floor holds the party (iq-m5-200) | 3.7 | 240 | 1 |
| live:nobody stands about (iq-m5-204) | 109.1 | 240 | 2 |
| live:people lit as a whole | 42.7 | 240 | 1 |
| live:decision cards' buttons pressed | 21.1 | 240 | 1 |
| live:never a white-out in a fight | 217.8 | 240 | 1 |
| sim:carried out, never strolling (iq-m5-289) | 4.1 | 150 | 1 |
| sim:the camp struck: nobody stands inside another (iq-m5-290) | 0.2 | 150 | 1 |
| sim:the guild's bonds read right against the save (iq-m5-292) | 21.4 | 150 | 1 |
| sim:the camp struck before they go (iq-m5-285) | 0.2 | 150 | 1 |
| sim:road events on the leg they were staged for | 2.5 | 150 | 1 |
| live:town life: business, then a spread | 30.1 | 240 | 1 |
| sim:the build queue and loans over weeks | 19.3 | 150 | 3 |
| live:sleepers in every camp | 61.4 | 240 | 4 |
| live:epic journeys: the pilot played to its end | 132.1 | 240 | 5 |
| live:camping inside a long dungeon: every night played | 452.4 | 240 | 4 |
| live:furniture in use: used naturally, coming and going | 29.3 | 240 | 3 |
| live:building sites: the plot dressed, walls rising, builders at work | 4.8 | 240 | 1 |
| live:life in the Quarter: a played day | 31.8 | 240 | 8 |
| live:leaving together: gathered, then out by the entrance | 9.2 | 240 | 1 |
| live:packs on the road: who wears them | 0.0 | 240 | 0 |
| live:everyone in a Company of five or six speaks | 14.7 | 240 | 2 |
| live:grand contracts with four and six | 1018.4 | 240 | 3 |
| live:the lair never passed and walked back to | 123.7 | 240 | 3 |
| live:the room peeked into, seen | 17.6 | 240 | 2 |
| sim:the Steward's relic bid under Save | 29.8 | 150 | 1 |
| sim:squads prefer a healer seat | 0.0 | 150 | 1 |
| sim:rivals drawn to the Company's dungeon | 10.2 | 150 | 1 |
| sim:the next stop holds | 1.9 | 150 | 1 |
| sim:raids come when they say | 4.7 | 150 | 1 |
| live:a toll not paid goes round | 10.3 | 240 | 1 |
| sim:two saves: exactly two, never one lost, never without the hold | 0.2 | 150 | 0 |
| sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling | 49.2 | 150 | 1 |
| sim:letting a hero go: reading it never changes the save | 3.6 | 150 | 0 |
| sim:run cards: every kind written, read whole, opened from the feed, bounded | 11.1 | 150 | 1 |
| sim:run cards: the record never changes the sim | 9.5 | 150 | 1 |
| sim:earlier builds' saves load and play on | 158.4 | 150 | 0 |
| live:the fight plan: every calling, several parties | 1118.7 | 240 | 17 |
| live:the watchdog never skips ahead (iq-m5-257) | 54.6 | 240 | 8 |
| sim:squads' quests never move standing | 0.0 | 150 | 1 |
| sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216) | 2.5 | 150 | 1 |
| sim:the Party Finder: runs over weeks | 11.3 | 150 | 0 |
| sim:the Party Finder: the Company carries on or waits | 5.3 | 150 | 0 |
| sim:rivals of five to eighty, warbands and the Steward's defence party (iq-m5-218) | 23.6 | 150 | 0 |
| live:the watchdogs: summary | 0.0 | 240 | 1 |

