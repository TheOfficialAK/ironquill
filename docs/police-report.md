# Audit & Logic Policing Engine: report

Build `iq-m5-290`, 2026-11-14 20:36 UTC, 7501 s (28997 s of checks across 4 workers). Tier: full. Layers: static, data, sim, live, tools, world, advise (full). 323 checks.

**16 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **245 warnings** · 528 notes · 11 proposals.

**The run fails:** 16 errors not in the baseline.

## Errors

- **ui** · The UI audit: iPhone 17 Pro · beast-card: tap: a list row "LET IT GO" at 47,343 taps 303x25 CSS px (under 28) / tap: a list row "HUNT WITH SQUADS (THE STEWARD'" at 47,321 taps 303x23 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro · beast-card-town: tap: a list row "HUNT WITH SQUADS (THE STEWARD'" at 47,279 taps 303x23 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro · giant-card: tap: a list row "CALL SQUADS (THE STEWARD'S CAL" at 47,281 taps 303x26 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro · giant-card: edge: "(no guild counts The Lantern Wardens of Highmoor Vale Friendly)" crosses a slate at 39,208 300x142  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro · scene-chip: tap: a list row "HUNT WITH SQUADS" at 47,302 taps 303x23 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro · scene-chip-realm: tap: a list row "HUNT WITH SQUADS" at 47,311 taps 303x23 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro · realm-after: tap: a list row "HUNT WITH SQUADS" at 47,311 taps 303x23 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro · beast-card: tap: a list row "HUNT WITH SQUADS (THE STEWARD'" at 47,362 taps 303x23 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro · giant-card: overlap: I · 8  <->  (no guild counts The Lantern Wardens of Highmoor Vale Friendly) / edge: "(no guild counts The Lantern Wardens of Highmoor Vale Friendly)" crosses a slate at 39,249 300x142  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro Max · giant-card: edge: "(no guild counts The Lantern Wardens of Highmoor Vale Friendly)" crosses a slate at 15,243 300x142  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro Max · beast-rank: overlap: Kestrel  <->  36 / overlap: Thessaly  <->  36  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro Max · giant-card: edge: "(no guild counts The Lantern Wardens of Highmoor Vale Friendly)" crosses a slate at 15,243 300x142  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro Max · beast-rank: overlap: Kestrel  <->  36 / overlap: Thessaly  <->  36  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro app · raids-targets: tap: a button "8,635" at 108,0 taps 44x39 CSS px (under 40)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro app · beast-card: tap: a list row "HUNT WITH SQUADS (THE STEWARD'" at 47,301 taps 303x23 CSS px (under 28) / tap: a list row "HUNT IT" at 47,279 taps 303x27 CSS px (under 28)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro app · giant-card: edge: "(no guild counts The Lantern Wardens of Highmoor Vale Friendly)" crosses a slate at 39,188 300x142  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs

## Warnings

- **docs** · CLAUDE.md names tools/police/ghostfoes289.mjs, which does not exist.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md
- **docs** · CLAUDE.md names tools/police/held289.mjs, which does not exist.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md
- **handbook** · The page "Time, speed and time away": WHAT YOU DO is 540 letters (at most 330: concise).  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **language** · Stagey phrasing nobody uses: 2 in 4877 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 2 in 4877 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **progress** · kingsgrave (seed 2412): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 8 at 6188 s (goal none, busy at puzzle).  
  _check:_ live:the party walks like people  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · oswin (seed 799827): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 5 at 3694 s (goal none).  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · oswin (seed 799827): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 5 at 3713 s (goal puzzle).  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · oswin (seed 799827): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 5 at 3732 s (goal none).  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · ash (seed 4636): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 118 s (goal none, busy at puzzle).  
  _check:_ live:bodies take up space  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · mirefane (seed 4362): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 239 s (goal none, busy at puzzle).  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · lowkings (seed 5365): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 164 s (goal explore).  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · quietbells (seed 2482): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 5 at 2399 s (goal stairs).  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · ashfen (seed 1183): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 331 s (goal puzzle).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · ashfen (seed 1183): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 350 s (goal none).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · ashfen (seed 1183): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 369 s (goal puzzle).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · ashfen (seed 1183): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 393 s (goal puzzle).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · quietbells (seed 1305): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 2 at 406 s (goal none).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · tallow (seed 1440): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 5 at 2050 s (goal none).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · tallow (seed 1440): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 5 at 2083 s (goal puzzle).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · tallow (seed 1440): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 5 at 2129 s (goal puzzle).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · tallow (seed 1440): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 5 at 2165 s (goal puzzle).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · longstair (seed 1501): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 4 at 2219 s (goal none, busy at puzzle).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · oswin (seed 2439060): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 397 s (goal push).  
  _check:_ live:nobody left behind  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · kingsgrave (seed 7331): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 3 at 926 s (goal none).  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 183 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 203 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 223 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 248 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 165 s (goal push).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 251 s (goal push).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 271 s (goal push).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 299 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 324 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 163 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 183 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 203 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 228 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 to M6.6 not yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · ascend100: Ascension from 100: signed off 13 Nov (docs/designs/ascension-design.html); built with the far north after M6.11, nothing of it yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **scenes** · In the road scene beyond_rescue, Brann and The village herbwife stand 0.68 cells apart while someone speaks: a huddle.  
  _check:_ live:scenes: people apart  
  _where:_ src/sim/run.js standAt, sceneWalk  
  _fix:_ People stand about a pace and a half apart (the user, 31 Oct).
- **scenes** · Scene harbourtoll ended with a foe still standing and not running. (seen 3 times)  
  _check:_ live:road scenes  
  _where:_ scene harbourtoll (greed), party: no founders
- **stash** · Worn Tome went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 25 6:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Plain Tome went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 28 15:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Talisman went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 31 13:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Militia Gloves went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 7 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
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
- **stillness** · quietbells (seed 1830): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1072 s, at 34.8,52.5 (and 8 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 36.5,51.5
- **stillness** · gloamfen (seed 1840): Tharmor the Charnel Brute (boss), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2026 s, at 40.3,60.8 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 36,60
- **stillness** · lowkings (seed 1870): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2378 s, at 17.6,13.5 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 21,14.5
- **stillness** · quietbells (seed 2175): Ulra the Candle-Eater (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 482 s, at 9.4,8.5 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 11,10.5
- **stillness** · gloamfen (seed 2176): Gorgath the Crowned Dead (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 305 s, at 8.3,8.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal stairs at 10,10.5
- **stillness** · catacombs (seed 7802): Ashen guard (skel_elite), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 371 s, at 28.5,58. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal stairs at 29,55.5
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
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 404 s, at 47.3,17.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 49,19.5
- **stillness** · sinks (seed 10309): Ashith the Tide King (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1979 s, at 19.6,38.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 17.5,37.5
- **stillness** · mirefane (seed 5158): Tharvul the Brood Mother (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2313 s, at 8.3,19.7 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 11,15.5
- **stillness** · coldiron (seed 10311): Yskoth the Weaver in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3922 s, at 61.9,11.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 64.5,13
- **stillness** · blackpyre (seed 5160): Skethune the Dung-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 532 s, at 74.7,57.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 72,62.5
- **stillness** · hollowkings (seed 10313): Yskgath the Stone Colossus (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 832 s, at 41.5,73.5 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with the ladder  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 37,75.5
- **stillness** · quietbells (seed 905): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3870 s, at 67.5,67.8 (and 12 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 65,76
- **stillness** · catacombs (seed 915): Ashzul the Bone Lord (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2157 s, at 36.5,46.5 (and 11 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 41,50.5
- **stillness** · quietbells (seed 4405): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3119 s, at 59.7,77.5 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 58,80
- **stillness** · catacombs (seed 4419): Ashzul the Bone Lord (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2078 s, at 64.5,29.5 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 60.5,35.5
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 162 s, at 23.7,52.7 (and 107 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:puzzles never a dead end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 19,50.5
- **stillness** · brackley (seed 562): Wenna Flint (rogue), a other, stood still outside a fight for over 20 s with no reason on floor 2 at 288 s, at 32.9,18.4 (and 3 more of this kind there). Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"doing":"walk","scene":null}; last reason work; goal push at 22,53.5
- **stillness** · scene beyond_squad (seed 2847472062): Drowned bosun (mon), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 28 s, at 26.1,22.3 (and 10 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason stunned; goal none
- **stillness** · scene beyond_cultraid (seed 817123177): Cultist (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 26 s, at 17.2,17.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason between blows; goal none
- **stillness** · millers (seed 2053): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 197 s, at 9.8,24.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 15,23.5
- **stillness** · bell (seed 2147): Snapper fry (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1000 s, at 17.6,50.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 20.5,47.5
- **stillness** · palewatch (seed 2200): Skeletal hexer (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 515 s, at 4.5,39.5 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 6,39.5
- **stillness** · lowkings (seed 2212): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2496 s, at 64,24.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 63,30.5
- **stillness** · orra (seed 2253): Dreegath the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 644 s, at 60.5,66.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 61,64.5
- **stillness** · quietbells (seed 2265): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3105 s, at 83.4,38.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 79.5,24
- **stillness** · gloamfen (seed 2306): Skethmor the Coiled Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1219 s, at 12.7,44.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 11,39.5
- **stillness** · hollowmere (seed 2318): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 5630 s, at 30.5,77.1 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 30.5,77.5
- **stillness** · sunless (seed 2359): Ashra the Dung-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2453 s, at 39.7,11.7 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 37,8.5
- **stillness** · ashencourt (seed 2371): Ulek the Ember Prophet (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4244 s, at 78.9,36.1. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 76,37.5
- **stillness** · kingsgrave (seed 2412): Krakka the Crowned Dead (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 939 s, at 64.7,82.5 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 60,76.5
- **stillness** · ash (seed 2424): The Bone Warden (boss), a foe, stood still in a fight for over 6 s with no reason on floor 8 at 6275 s, at 105.3,68.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 104,65
- **stillness** · oswin (seed 2465): The Bone Warden (boss), a foe, stood still in a fight for over 6 s with no reason on floor 8 at 5699 s, at 89.7,79.8. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 91,78.5
- **stillness** · sexton (seed 799820): Tharune the Last Sexton (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 123 s, at 3.3,40.7 (and 22 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 5,37.5
- **stillness** · sexton (seed 799820): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 207 s, at 19.9,51.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal explore at 24.5,45.5
- **stillness** · palewatch (seed 799822): Tharith the Thousand-Legs (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 186 s, at 27.7,7.3 (and 16 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · palewatch (seed 799822): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 3 at 2042 s, at 29.7,8.7 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal stairs at 41,13.5
- **stillness** · gloamfen (seed 799824): Gorgath the Crowned Dead (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 211 s, at 12.7,36.3 (and 23 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · gloamfen (seed 799824): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 3 at 792 s, at 55.9,8.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason with the party; goal stairs at 61,6.5
- **stillness** · oswin (seed 799827): Gragath the Pale Abbot (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1194 s, at 4.3,15.3 (and 18 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · oswin (seed 799827): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2309 s, at 34.5,28.9. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal explore at 34.5,37.5
- **stillness** · ashfen (seed 4301): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2438 s, at 55.9,16.2 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 56,16.5
- **stillness** · quietbells (seed 4435): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3119 s, at 47,72.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 44,72.5
- **stillness** · ash (seed 4636): The Bone Warden (boss), a foe, stood still in a fight for over 6 s with no reason on floor 8 at 6701 s, at 45,59.2 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 41.5,59.5
- **stillness** · oswin (seed 4677): Cy (berserker), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2478 s, at 84.7,67.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 81,71.5
- **stillness** · sexton (seed 3967420): Tharune the Last Sexton (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 149 s, at 3.5,12.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · sexton (seed 3967420): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 377 s, at 10.6,27.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal quest at 18.5,10.5
- **stillness** · gloamfen (seed 3999100): Tharmor the Charnel Brute (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4302 s, at 50.2,76.6 (and 6 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 42.5,77.5
- **stillness** · brackley (seed 531): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 605 s, at 26.1,38.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal arena at 27,28.5
- **stillness** · millers (seed 835): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 155 s, at 16.4,21.3 (and 10 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · ashfen (seed 861): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 458 s, at 53.5,31.5 (and 12 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 52,28.5
- **stillness** · quietbells (seed 887): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 468 s, at 47.1,34.3 (and 15 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 49,34.5
- **stillness** · scene waylay (seed 284): The Gilded Horn (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 38 s, at 34.3,15.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:road scenes  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason lost them; goal none
- **stillness** · scene beyond_cultraid (seed 561): Cultist (mage), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 46 s, at 8.8,4.1. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:road scenes  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason lost them; goal none
- **stillness** · scene highwayman (seed 408): Halvard (knight), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 25 s, at 23.2,12.8 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:road scenes  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":"duel"}; last reason beat; goal none
- **stillness** · scene toll (seed 222): Toll man (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 32 s, at 24,15.8 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:road scenes  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason between blows; goal none
- **stillness** · bell (seed 8337): Shadow bone archer (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 569 s, at 34.5,3.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal none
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
- **stillness** · gloamfen (seed 8496): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 393 s, at 50.5,60.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · gloamfen (seed 8496): Frost gulper (mon), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 2195 s, at 9.3,14.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason dormant; goal stairs at 11,10.5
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
- **stillness** · oswin (seed 8655): The Bone Warden (boss), a foe, stood still in a fight for over 6 s with no reason on floor 8 at 6143 s, at 27.2,101.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 26.5,105.5
- **stillness** · barrowdown (seed 4300): Ashoth the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2263 s, at 18.3,12.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 17,13.5
- **stillness** · millers (seed 4114): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 213 s, at 39.7,51.3 (and 9 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · millers (seed 4114): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 869 s, at 54.4,42.4 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"doing":null,"scene":null}; last reason holding a line; goal arena at 40,51.5
- **stillness** · mirefane (seed 4182): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 397 s, at 54.7,64.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 53,62.5
- **stillness** · lowkings (seed 5378): Garran Holt (knight), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 363 s, at 36.4,50.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 38,48.5
- **stillness** · lowkings (seed 5378): Yskek the Dung-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 442 s, at 34.5,48.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 38,48.5
- **stillness** · palewatch (seed 1670912): Garran Holt (knight), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2150 s, at 33.8,50.4 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:contracts with five and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal quest at 9.5,51.5
- **stillness** · quietbells (seed 4936): Shadow crone talon (mon), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 2328 s, at 47.3,36.9 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:foes notice the party (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 46.5,34.5
- **stillness** · brackley (seed 1019): Grave rat (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 340 s, at 32.5,11.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason none; goal arena at 34.5,12
- **stillness** · ashfen (seed 2480): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1833 s, at 15.6,14.1 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 13,17
- **stillness** · quietbells (seed 3946): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2721 s, at 50.5,67.7 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:waiting monsters  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 44,67.5
- **stillness** · brackley (seed 19734): Graith the Crowned Dead (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 184 s, at 5.4,10.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · gorsedown (seed 19735): Yskith the Pale Devourer (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 125 s, at 54.7,6.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 53,10.5
- **stillness** · millers (seed 19736): Splitting barrow boar (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 336 s, at 3.5,22 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 5.5,24.5
- **stillness** · gallows (seed 19795): Morkka the Last Sexton (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2253 s, at 27.8,63.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 30,66
- **stillness** · barrowdown (seed 19796): Ashoth the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2036 s, at 40.2,24.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 39.5,26
- **stillness** · reedcrypt (seed 19797): Belra the Red Invoker (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2273 s, at 27.6,36.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 30,36.5
- **stillness** · gloamfen (seed 19856): Thorn-backed shadow crone talon (mon), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 695 s, at 53,17.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 50.5,16.5
- **stillness** · sixthdawn (seed 19857): Noxmor the Last Sexton (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2578 s, at 75,10.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 76,11.5
- **stillness** · mirefane (seed 19858): Tharvul the Brood Mother (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2038 s, at 8.3,14.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 10,15.5
- **stillness** · emberdeep (seed 19859): Graix the Smoke-Speaker (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 161 s, at 5.3,45.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · weeping (seed 19860): Halith the Feathered Hag (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 738 s, at 51.3,66.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · longstair (seed 19919): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4726 s, at 106.7,97.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · blackpyre (seed 19920): Kradra the Ember Prophet (boss), a foe, stood still in a fight for over 6 s with no reason on floor 8 at 5859 s, at 41.1,10.1. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 36,13.5
- **stillness** · whiteveil (seed 19921): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4823 s, at 100.3,44.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal none
- **stillness** · rimevault (seed 19922): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4829 s, at 102.7,4.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:stress in contracts: no Shaken past its camp (iq-m5-190)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · lowkings (seed 4397): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1226 s, at 7.4,33.3 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others the whole way  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 8,30.5
- **stillness** · ashencourt (seed 7397): Old Pell (rogue), a other, stood still outside a fight for over 20 s with no reason on floor 2 at 307 s, at 44.4,23.1. Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:others the whole way  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"doing":"walk","scene":null}; last reason work; goal key at 51.5,53.5
- **stillness** · ashencourt (seed 7397): Ulek the Ember Prophet (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 4359 s, at 52,78.5 (and 8 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others the whole way  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 56,78.5
- **stillness** · millers (seed 1228): Kragath the Coiled Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 930 s, at 25.3,29.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 31,35
- **stillness** · millers (seed 1229): Ottilie Crane (mage), a other, stood still outside a fight for over 20 s with no reason on floor 1 at 63 s, at 18.5,8.4. Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":"walk","scene":null}; last reason work; goal explore at 29.5,36.5
- **stillness** · ashfen (seed 1856): Ysolde Varre (mage), a other, stood still outside a fight for over 20 s with no reason on floor 3 at 1928 s, at 28.2,8.6. Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":"walk","scene":null}; last reason work; goal stairs at 6,63.5
- **stillness** · ashfen (seed 1855): Plague beetle (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 885 s, at 39.5,54.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 44,53.5
- **stillness** · quietbells (seed 2482): Dreedra the Coiled Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2053 s, at 12.3,70.7 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 15,66.5
- **stillness** · ashfen (seed 7304): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2390 s, at 53.4,63.5 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 58.5,64
- **stillness** · ashfen (seed 7304): A cleric of the Silver Keys (cleric), a other, stood still outside a fight for over 20 s with no reason on floor 2 at 469 s, at 30.3,11.5. Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":"walk","scene":null}; last reason busy:puzzle; goal explore at 30.5,28.5
- **stillness** · quietbells (seed 7506): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3693 s, at 48.7,24.8 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 50,26.5
- **stillness** · catacombs (seed 1122): Ashzul the Bone Lord (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2093 s, at 9.5,32.5 (and 5 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 13.5,38.5
- **stillness** · ashfen (seed 1183): Brann (knight), a hero, stood still outside a fight for over 20 s with no reason on floor 1 at 298 s, at 8.5,43.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason talk; goal puzzle at 44.5,18
- **stillness** · palewatch (seed 1220): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 3 at 1124 s, at 60.3,12.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 61,9.5
- **stillness** · gallows (seed 1257): Frost barrow-wight (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 554 s, at 51.4,46 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 54.5,47.5
- **stillness** · lowkings (seed 1244): Vulra the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2229 s, at 20.8,43.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 19,46
- **stillness** · orra (seed 1281): Yskune the Ember Prophet (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2574 s, at 25.5,36.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason lost them; goal arena at 20.5,40.5
- **stillness** · cinderfield (seed 1318): Noxdra the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2658 s, at 49.3,62.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 49.5,60
- **stillness** · quietbells (seed 1305): Wisp mote (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 688 s, at 51.3,15.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 51,13.5
- **stillness** · gloamfen (seed 1342): Gorgath the Crowned Dead (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 231 s, at 40.3,4.3 (and 13 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 41,5.5
- **stillness** · sixthdawn (seed 1379): Vulra the Ember Prophet (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 2129 s, at 15.3,35.7 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 16,31.5
- **stillness** · hollowmere (seed 1366): Frenzied shadow great spider (mon), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2940 s, at 92.5,68.9 (and 6 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 92.5,67.5
- **stillness** · sunless (seed 1403): Ashra the Dung-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1424 s, at 51.4,3.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 56,5.5
- **stillness** · ashencourt (seed 1427): Splitting bone crawler (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1180 s, at 36.1,39.5 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal none
- **stillness** · kingsgrave (seed 1464): Noxra the Plague Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 2994 s, at 8.4,57.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 14,55.5
- **stillness** · longstair (seed 1501): Vuloth the Hollow Priest (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1182 s, at 46.7,9.7 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · ash (seed 1488): Kravul the Cinder Saint (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 854 s, at 28.3,4.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · oswin (seed 1525): Halgath the Ash Hierophant (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 1136 s, at 4.5,22.5 (and 13 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 6,23.5
- **stillness** · ashgate (seed 1562): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 7 at 2724 s, at 78.9,33.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal explore at 82.5,30.5
- **stillness** · ashgate (seed 1562): The Bone Warden (boss), a foe, stood still in a fight for over 6 s with no reason on floor 8 at 4545 s, at 22.4,76.6 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 26.5,76
- **stillness** · cinderfield (seed 2253): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 311 s, at 6.6,15.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal stairs at 7,14.5
- **stillness** · mirefane (seed 2265): Tharvul the Brood Mother (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2197 s, at 49.5,78.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · weeping (seed 2306): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 114 s, at 68.7,44.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal explore at 53.5,39.5
- **stillness** · weeping (seed 2306): Halith the Feathered Hag (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1185 s, at 9.3,84.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · seasaint (seed 2347): Halmor the Spore King (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3833 s, at 84.3,14.8 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal arena at 84.5,21.5
- **stillness** · giantsbarrow (seed 2359): Belgath the Rune-Bound (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 904 s, at 74.3,85.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 75,78.5
- **stillness** · giantsbarrow (seed 2359): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 3 at 2981 s, at 86.8,98.4 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · sulphur (seed 2400): Morix the Carrion Queen (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4470 s, at 9.3,78.7 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal stairs at 11,77.5
- **stillness** · blackpyre (seed 2453): Skethune the Dung-King (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 506 s, at 44.7,65.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · sexton (seed 2383620): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 4466 s, at 13.2,21.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal quest at 53.5,10.5
- **stillness** · sexton (seed 2383620): Tharune the Last Sexton (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 279 s, at 3.5,6.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · palewatch (seed 2399460): The Toll-Taker (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2175 s, at 11.4,59.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 11,60.5
- **stillness** · gloamfen (seed 2415300): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 920 s, at 42.6,28.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason with the party; goal explore at 41.5,21.5
- **stillness** · oswin (seed 2439060): Brann (knight), a hero, stood still outside a fight for over 20 s with no reason on floor 1 at 421 s, at 42.6,41.9. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason talk; goal stairs at 13,63.5
- **stillness** · hollowmere (seed 8806): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 5023 s, at 13.1,72. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 13,76
- **stillness** · kingsgrave (seed 7331): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 940 s, at 85.2,79.4 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 86,82.5
- **stillness** · gloamfen (seed 3999100): Kraune the Bone Lord (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 2937 s, at 77.7,50.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · ashfen (seed 14793): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 188 s, at 54.7,11.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 49,8.5
- **stillness** · ashfen (seed 14793): Corwin (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 311 s, at 54.1,26.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason with the party; goal explore at 54.5,23.5
- **stillness** · catacombs (seed 14762): The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 139 s, at 31.7,48.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 29,43.5
- **stillness** · quietbells (seed 7355): Burning ashen summoner (mon), a foe, stood still in a fight for over 6 s with no reason on floor 5 at 1079 s, at 29.6,36.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason stunned; goal explore at 26.5,34.5
- **stillness** · mirefane (seed 7355): Tharvul the Brood Mother (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2368 s, at 67.3,55.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · frostvault (seed 7388): Frost skeleton cutthroat (mon), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 2597 s, at 68.3,80.6 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason unaware; goal explore at 75.5,82.5
- **stillness** · ash (seed 7388): Kravul the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 4352 s, at 8.3,25.7 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 11,21.5
- **stillness** · orra (seed 8852): Dreegath the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 489 s, at 9.3,49.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · orra (seed 8853): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2867 s, at 4.2,46.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · hollowmere (seed 8878): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 6630 s, at 42.5,23.4 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 42,26.5
- **stillness** · hollowmere (seed 8879): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 8 at 6676 s, at 29,65.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"doing":null,"scene":null}; last reason with the party; goal puzzle at 113.5,45.5
- **stillness** · kingsgrave (seed 8891): Frenzied frost lantern-mother (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 408 s, at 38.3,27.4 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 47.5,30.5
- **stillness** · kingsgrave (seed 8892): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 338 s, at 75.8,3.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 76,4.5
- **stillness** · quietbells (seed 8811): Halvul the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2768 s, at 22,55.8. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 23,56.5
- **stillness** · orra (seed 6128): Dreegath the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 665 s, at 10.6,68.5 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal none
- **stillness** · orra (seed 6129): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 3783 s, at 20.6,16.1 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal stairs at 15,11.5
- **stillness** · hollowmere (seed 6142): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 6352 s, at 95.4,22.9 (and 22 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 95,22.5
- **stillness** · ash (seed 6156): Kravul the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3865 s, at 77.3,19.7 (and 6 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 80,15.5
- **stillness** · ash (seed 6157): Tam (rogue), a hero, stood still in a fight for over 6 s with no reason on floor 6 at 5902 s, at 4.9,5.6 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal stairs at 4,5.5
- **stillness** · kingsroad (seed 2393): Frost pack mother (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 898 s, at 47.8,58.4 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal explore at 48.5,57.5
- **stillness** · blackwater (seed 2482): Kraix the Crowned Dead (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 720 s, at 60.3,10.7 (and 4 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal stairs at 63,6.5
- **stillness** · sumps (seed 2516): Brann (paladin), a hero, stood still outside a fight for over 20 s with no reason on floor 1 at 295 s, at 8.7,22.3 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason talk; goal stairs at 27,6.5
- **stillness** · giantsbarrow (seed 2588): Tharzul the Rime Sovereign (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 5629 s, at 32.4,91.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 34,88
- **stillness** · greyscar (seed 2622): Brann (paladin), a hero, stood still outside a fight for over 20 s with no reason on floor 1 at 162 s, at 13,41.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason busy:puzzle; goal stairs at 13,44.5
- **stillness** · bell (seed 4162): Plague spitting lurker (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 383 s, at 30.5,20.5 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 28.5,22.5
- **stillness** · gloamfen (seed 4269): Gorgath the Crowned Dead (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 404 s, at 44.7,52.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 42,48.5
- **stillness** · scene waylay (seed 320): The Gilded Horn (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 41 s, at 32.4,16.3. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason between blows; goal none
- **stillness** · palewatch (seed 5298): Burning ashen summoner (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 489 s, at 47.3,19.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 51.5,19.5
- **stillness** · gloamfen (seed 5379): Odrin (warlock), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 607 s, at 34.3,41. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason talk; goal explore at 26.5,41.5
- **stillness** · kingsroad (seed 23794): Shadow skeleton cutthroat (mon), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1050 s, at 55.2,52 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal explore at 55.5,52.5
- **stillness** · orra (seed 7982): Dreegath the Grave-Bishop (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 747 s, at 52.3,7.3 (and 2 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 54,8.5
- **stillness** · cinderfield (seed 15901): Noxdra the Barrow Boar (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 2542 s, at 66.9,10.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 59.5,11.5
- **stillness** · highvault (seed 23820): Bone archer (mon), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 250 s, at 19.5,8.5 (and 8 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 18,9.5
- **stillness** · sunless (seed 8008): Graek the Ash Hierophant (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2852 s, at 65.4,25.4. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 63.5,26.5
- **stillness** · tallow (seed 15927): Vulith the Rime Sovereign (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 3914 s, at 18.6,72.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 18.5,73
- **stillness** · slagkings (seed 23846): Burning iron crawler (mon), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2546 s, at 56.5,41.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason unaware; goal puzzle at 79.5,69.5
- **stillness** · barrowdown (seed 4680): Ashoth the Moon-Eater (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1952 s, at 40.3,65.1. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 43,66.5
- **stillness** · hobhollow (seed 6206): Plague wildcaller (mon), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 269 s, at 34.3,38.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":null}; last reason swinging; goal explore at 35.5,36.5
- **stillness** · ashfen (seed 6463): Ashzul the Old Bear of the Barrows (boss), a foe, stood still in a fight for over 6 s with no reason on floor 4 at 1050 s, at 62.5,19.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 62,21
- **stillness** · gallows (seed 6489): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 601 s, at 15.5,36.5 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal stairs at 11,36.5
- **stillness** · reedcrypt (seed 6515): Ulvul the Lantern Lich (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 1089 s, at 30.3,64.6. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 33,61.5
- **stillness** · emberdeep (seed 6589): Graix the Smoke-Speaker (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 272 s, at 14.7,14.7. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 12,9.5
- **stillness** · scene ambush (seed 117): Bandit (knight), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 27 s, at 24.6,14.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason stunned; goal none
- **stillness** · a run: The Gravecaller (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 866 s, at 67.4,27.7 (and 119 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal none
- **stillness** · a run: Corwin Dale (knight), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 398 s, at 11.4,7.1 (and 16 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal stairs at 11,10.5
- **stillness** · scene highwayman (seed 723087171): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 31 s, at 22.4,14.7 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":"duel"}; last reason with the party; goal none
- **stillness** · hollowmere (seed 1664832903): Ulith the Howler in the Dark (boss), a foe, stood still in a fight for over 6 s with no reason on floor 7 at 6177 s, at 46.2,95.2. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal arena at 48,94
- **stillness** · tallow (seed 2499122990): Gradra the Cinder Saint (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 3 at 903 s, at 66.7,28.6 (and 1 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason stunned; goal stairs at 64,25.5
- **stillness** · slagkings (seed 3430537688): Skethgath the Bone Lord (gravecaller), a foe, stood still in a fight for over 6 s with no reason on floor 2 at 823 s, at 18.7,3.3 (and 3 more of this kind there). Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":true,"engaging":false,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason swinging; goal stairs at 13,3.5
- **stillness** · rimehold (seed 2995450389): Ulkka the Ash Hierophant (boss), a foe, stood still in a fight for over 6 s with no reason on floor 6 at 2885 s, at 79.9,46. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-11-18.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"aware":true,"doing":null,"scene":null}; last reason between blows; goal arena at 79,49.5
- **talk147** · cleric: Brynja says 10.6% of the dungeon's talk (an even share 20%).  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/talk.js
- **tooltips** · The tip "quality": its what is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js

## Notes

- **advise** · The new country could take: a shepherd and his flock on the High Fells' meadows in summer; ice-fishers' huts out on the Rimefields' mere in winter; deer at the Deepweald's edge at dusk; smoke from Fernhythe's charcoal clamps drifting over the trees (each the realm map's live layer, cosmetic).  
  _check:_ advise:the new country  
  _where:_ view/realmmap.js
- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 780 backs drawn of 780 wanted; 135 composed looks checked; the atlas 512 x 5689.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **bases** · 4 guilds, 30 days with a player's hand: 8 forward camps, 74 couriers and walkers home, couriers and camps 1.7% of income.  
  _check:_ sim:ledger, couriers, camps  
  _where:_ tools/police/bases.mjs
- **batch three** · 10 long stays in Thornby and nobody took up "hedgelay" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 10 long stays in Varrow Mill and nobody took up "loafmass" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · Played 10 long stays in each place of the third batch: town militia 16; highmoor threads 15 localfit 4 beggarking 1; saltmere localfit 4 gullrock 39 freetrade 13; cinderhold cutters 34 localfit 4 furnacenight 1; hrimgard holmgang 6 localfit 4 icefish 18; reedmarsh knotcords 14 localfit 6 lowwater 8; millbrook millwheel 13; thornby drovers 3; fenwick herbround 3 thatchbee 8; ashby cairns 1 burnerstale 10; coldwater passlog 12 lasthearth 6; gullhaven eggs 32 moontide 1; varrowmill patronask 5 seatcourt 38; ashcombe patronask 3 seatcourt 38 roadfeast 3; morrandt seatcourt 34 patronask 8 seathunt 33 holdnight 3; cragfoot fellguide 12 mulestring 108 felllamp 17; fernhythe felling 104 wealdmoot 10 firstloaf 12; renown by place: town 0, highmoor 32, saltmere 107, cinderhold 4, hrimgard 18, reedmarsh 0, millbrook 3, thornby 0, fenwick 0, ashby 0, coldwater 15, gullhaven 8, varrowmill 8, ashcombe 3, morrandt 25, cragfoot 27, fernhythe 44; worst wound 6 h.  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits.js
- **batch two** · 10 long stays in Greywater (about 50 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 10 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Ashcombe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fernhythe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 10 long stays in each lasting place: courtday 27, launch 10, anviltrial 2, saga 3, stiltraces 18, regatta 0, barrowwatch 39, colt 9, wisps 32, clamp 26, flock 24, lifeboat 17; renown over all those stays, by place: town 77, highmoor 453, saltmere 95, cinderhold 47, hrimgard 163, reedmarsh 17, millbrook 88, thornby 202, fenwick 45, ashby 74, coldwater 311, gullhaven 279, varrowmill 105, ashcombe 71, morrandt 83, cragfoot 139, fernhythe 81.  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/pastimes.js
- **bestiary** · 22 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **bodies** · Sim runs watched: 104; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 94; the longest overlap: 0.50 s.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 35 people in view, the longest overlap 0.03 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 104 people in view, the longest overlap 0.13 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 3411; slipped through (last resort): 176.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **boss mechanics (iq-m5-226)** · 59 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 7 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · Sites laid out: 16; builders' jobs 384, poses mallet, haul, kneel, hoist, saw.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 387.  
  _check:_ world:building sites: every stage drawn for every room and tier  
  _where:_ src/view/buildart.js
- **building site** · The Quarter's talk about the building work: 136 lines in 8 situations and every voice (kept private).  
  _check:_ data:building sites: stages, kit, poses  
  _where:_ src/view/buildsite.js
- **buildings** · town: 71 closed buildings ticked 12 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **buildings** · saltmere: 242 closed buildings ticked 12 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **calm numbers** · 6649 blows and heals' events, 2928 numbers made (44%), at most 8 in the air.  
  _check:_ data:calmer numbers in a played fight (iq-m5-287)  
  _where:_ src/view/floatnums.js
- **camp** · The forward camp: 12 sleepers counted in the small hours, 109 lines said.  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 14 lines in the quiet nights, 125 in the night's happenings (24 held back for the sleepers).  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 2 night(s), 72407 sleeper-ticks in bed (seeds 8806).  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/dungeoncamp.js
- **camp** · Guild 1: 40 camps and 45 happenings in 20 days.  
  _check:_ sim:the Company's camp over weeks  
  _where:_ src/sim/campnight.js
- **camp** · Guild 2: 37 camps and 43 happenings in 20 days.  
  _check:_ sim:the Company's camp over weeks  
  _where:_ src/sim/campnight.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **crossings** · The washed-out bridge on day 1: mended by day 8, crossed new once (in play, on day 8; met while mended 2 times); 2 map ferries met under their own names.  
  _check:_ sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216)  
  _where:_ src/sim/roadcross.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 33, fords 21, bridges being mended 21 and mended 21 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **deep seam** · 16 stays in Cinderhold: 8 shifts, 2 breakthroughs (an old tunnel, a geode).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **dialogue** · A ranger's line is 82 letters long for a bubble: "Is that the Gauntlets of the Ashen Court? I take back everyt..." (seen 2 times)  
  _check:_ live:contracts  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dismiss** · Letting a hero go: 14 refused states refused; 8 let go at the hall (2 squads took a new lead, 0 broke up), 1 in a town with the Company.  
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
- **epics** · a Company of 4 at level 54: never beaten, so the carry back to a haven was not seen here.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Bell on Whitecrown: 50 game hours, 42 minutes at normal speed, 2 deeps, 0 beaten, renown +382.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Greenway to Larkspire: 78 game hours, 65 minutes at normal speed, 2 deeps, 0 beaten, renown +471.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Lost Caravan: 100 game hours, 83 minutes at normal speed, 3 deeps, 1 beaten, renown +256.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Ninth Level: 53 game hours, 44 minutes at normal speed, 2 deeps, 0 beaten, renown +325.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The White Causeway: 50 game hours, 42 minutes at normal speed, 2 deeps, 0 beaten, renown +270.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Road to Ashgate: 65 game hours, 54 minutes at normal speed, 2 deeps, 0 beaten, renown +400.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The pilot paid 303.1 renown an hour of the clock against 291.8 from 5 contracts at Grade VI (104%); 108 game hours, 90 minutes at normal speed.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 22 laid out, 22077 things placed (10341 sprites drawn as their 3D models, 11736 as lit sprites, of which 2646 indoors, 473 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 39705 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 18 laid out, 22752 things placed (6709 sprites drawn as their 3D models, 16043 as lit sprites, of which 1341 indoors, 24 cramped by the catalogue's reasons, 0 lying low on the ground), 21578 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 60 laid out, 6649 things placed (1009 sprites drawn as their 3D models, 5437 as lit sprites, of which 519 indoors, 30 searched by the catalogue's reasons, 0 lying low on the ground), 1009 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 78 laid out, 9725 things placed (1198 sprites drawn as their 3D models, 8527 as lit sprites, of which 5388 woods by the catalogue's reasons, 0 lying low on the ground), 2857 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 3 laid out, 509 things placed (57 sprites drawn as their 3D models, 452 as lit sprites, of which 284 woods by the catalogue's reasons, 0 lying low on the ground), 96 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 3 laid out, 808 things placed (87 sprites drawn as their 3D models, 721 as lit sprites, of which 413 woods by the catalogue's reasons, 0 lying low on the ground), 111 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 6756 pieces of country in 42 chunks baked, 5798 casting their shadow, 1 with their own baked in, 957 field bounds lit as built, 0 under 5 px lying in the grass; 43 draws of the living layer read, each with its shadow.  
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
- **furniture in use** · Stood idle all of a played day (natural, never forced): boltrack, curio_cabinet, cutwheel, f_beam, f_bedroll, f_orecart, garmentrail, herbtable, hiderack, hotspring, iforge, mooring, netrack, orecart, shieldrack, sluicegate, well.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 29 of 30 patrons in, 42 in the room; The Crown in Highmoor: 23 of 24 patrons in, 30 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 42 in the room; The Kingsroad Arms in Cinderhold: 28 of 28 patrons in, 43 in the room; The Iron Kettle in Millbrook: 20 of 20 patrons in, 34 in the room.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 120 of 137 kinds of furniture present were used (17 not); at most 6% of the pieces in sight in use at once (930 looks); 67558 looks at people at their piece, 0 out of reach, 285 off their spot. Kinds used by: staff 97, folk 47, hero 10, sitter 16, watch 1, lamplighter 1, smith 2, messenger 1, keeper 1.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · 15607 pieces people use in five towns, the Quarter and a camp; 14129 (91%) with a free side, its user turned to it; 135 kinds; 18181 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **furniture in use** · Catalogue furniture: 176 used at their work, 13 seats, 10 beds, 118 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **gathering** · 17 places built: 78 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 3 guilds, 24 days: 155 pieces worn by the player's hand, 100 kept for a hero, 31 wounds tended by field care.  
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
- **gear G3** · Powers fired in nine contracts: 45 of 45 (bell 446, dawnoath 314, swift 279, barbs 221, renewal 186, snare 168, ironrally 160, patient 159, ...).  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/run.js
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
- **grand** · Grand contracts played: 10, about 92 minutes each.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/run.js
- **grand** · Grand floors built: 322 at 22 great places (four and six); corridors carved wide 7500; barriers across them 395; chasms with their bridges 202; set pieces 568; rooms of other shapes 3374.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 6992 lines in the save (67 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 6784 lines in the save (76 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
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
- **gull rock** · Saltmere: 6 sails to Gull Rock in 16 stays (2 rough, the sea cave fought 2, cleared 2, 1 relic leads).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/gullrock.js
- **hall rooms** · Rooms judged: 60; furnished 11% to 50% (median 29%); wall pieces 389; faults 0.  
  _check:_ live:the hall's rooms furnished, back walls standing  
  _where:_ src/view/hallrooms.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 37.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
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
- **heat and commissions (iq-m5-203)** · 900 days at the dial's top: 335 contracts, 237 under Heat; commissions posted 2706, met 1810, gold paid 47531; Heat deeds won1, clean1, won2, clean2.  
  _check:_ sim:Heat and commissions over months (iq-m5-203)  
  _where:_ src/sim/heat.js
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 312 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heroes** · Floor loot over 16 contracts: 336 pieces left by foes, 335 taken from the floor (142 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice; 1 lying when the whole party fell (left by the rescue, as designed).  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/run.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 1066 weapons and off-hands, 381 icons, 258 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **household** · 4 guilds, 30 days: 47 helpers taken on, 19 pieces bought in person away from the hall, the pack held at most 25 pieces, 0 lost or left behind.  
  _check:_ sim:household and pack  
  _where:_ tools/police/household.mjs
- **how** · 1889 tips say how to get, use or complete their thing (46 only describe); 78 handbook pages, 126 features each with a page; 1920 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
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
- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 105 buildings to visit checked, each with someone in charge (42 keepers of the view's own, the rest the town's people, who open the talk card).  
  _check:_ data:the keeper's card in person only  
  _where:_ src/sim/keepertalk.js
- **keepers** · 51 keepers' rumours heard in person across the lasting places: 5 dungeons and 12 legends charted, once a stay each.  
  _check:_ data:keepers' rumours charted  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 12 bouts in 16 stays, 7 won.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **known** · A known failure was not seen: tools:release checks "/The UI audit: .* · tab-heroes-stash: edge: "[^"]*(materials the forge lacked|lacked sent for)[^"]*" crosses a slate/" (owner work-uifix203). If it is fixed, strike it from tools/police/known.json.  
  _check:_ tools:release checks  
  _where:_ tools/police/known.json
- **lair** · Contracts played: 5; floors turned to their end: 29; the end passed first: 0.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/run.js
- **lair** · Floors built: 357; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **language** · A guild played 16 days (seed 5150): 1508 lines in its save read as the player reads them.  
  _check:_ sim:language: the save as read  
  _where:_ tools/police/sim.mjs player
- **language** · Natural talk: 4877 lines heard (dungeon 1366, road scene 66, camp 248, town 198, hall 25, situations 1723, camp happenings 1251); answers 555 (10 with a topic each side), named 2.5%, stamped 1.8%, stiff 0.2%; repeat 28, stagey 2, names-heavy 11, reply-offtopic 2, stamp-repeat 2, stamp-heavy 1, feeling-announced 3, long 37. By ear: node tools/talkaudit114.mjs --sample=40.  
  _check:_ sim:language: natural talk  
  _where:_ tools/talkaudit114.mjs
- **language** · 5 contracts and a guild's days read for raw numbers: 1296 lines.  
  _check:_ sim:no raw numbers on any surface  
  _where:_ tools/police/numbers215.mjs
- **language** · 5 contracts played: 396 chronicle lines read for raw decimals (16 of them a hero fitting a find).  
  _check:_ sim:no raw decimals in the chronicle  
  _where:_ src/sim/run.js
- **language** · Line breaks: 1572 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 33498 lines from 334 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · Talk for every new feature: 28 builds, 72 situations forced on and heard; the bank holds 506 lines, 254 exchanges, 76 for townsfolk, 57 for keepers, 79 for the household, 40 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **language** · Words that fit the speaker: 19019 lines filled for 54303 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 1 turned away by a gate (the casting or the bubble) (conversations 1); reasons: speaks of their blade without one 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **leaving together** · Greywater, the Company: 4 gathered in 14 s, through the entrance by 22 s; Saltmere, the Company: 4 gathered in 19 s, through the entrance by 28 s; Greywater, a rival party: 3 gathered in 8 s, through the entrance by 15 s; the Guild Quarter, the Company: 4 gathered in 14 s, through the entrance by 24 s; a forward camp, one wounded: 4 gathered in 16 s, through the entrance by 35 s; the camp by the road, struck: 4 gathered in 19 s, through the entrance by 65 s.  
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
- **life in the Quarter** · the old seat in ruins (rank F): 8 people; sleep 34%, meals 12%, work 27%, their own time 28%. By group: hero 34/13/19/34, staff 33/11/35/21 (sleep/meals/work/own); on the move (awake) hero 21%, staff 20%. Free time: fire 1413, read 918, pipe 860, walk 381, chat 368, hens 317.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 7 at table, sat down over 105 minutes; dinner 8 at table, sat down over 167 minutes; supper 6 at table, sat down over 45 minutes; at most 9% of seats taken, at most 75% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 25 people; sleep 33%, meals 11%, work 32%, their own time 24%. By group: hero 34/11/14/41, staff 34/11/36/19, household 32/10/41/17 (sleep/meals/work/own); on the move (awake) hero 31%, staff 35%, household 51%. Free time: chat 2370, game 1709, drink 1570, fire 1065, pipe 1040, pray 946, walk 886, watch 729, read 624.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: breakfast 16 at table, sat down over 107 minutes; dinner 18 at table, sat down over 157 minutes; supper 22 at table, sat down over 101 minutes; at most 18% of seats taken, at most 80% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 46 people; sleep 33%, meals 10%, work 34%, their own time 23%. By group: hero 30/10/23/38, staff 34/11/36/19, household 33/11/42/14 (sleep/meals/work/own); on the move (awake) hero 30%, staff 32%, household 52%. Free time: chat 6855, pray 3758, game 3740, fire 3116, walk 3096, drink 3053, horses 2928, watch 2602, read 2481, fish 2146, pipe 2011.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 21 at table, sat down over 124 minutes; dinner 29 at table, sat down over 172 minutes; supper 28 at table, sat down over 85 minutes; breakfast 21 at table, sat down over 111 minutes; dinner 27 at table, sat down over 171 minutes; supper 23 at table, sat down over 105 minutes; at most 20% of seats taken, at most 86% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 38 of 38 people spent their own time differently from one day to the next.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 36 people; sleep 0%, meals 15%, work 63%, their own time 21%. By group: hero 0/15/39/46, staff 0/16/66/18, household 0/15/74/11 (sleep/meals/work/own); on the move (awake) hero 41%, staff 30%, household 48%. Free time: chat 1562, drink 1519, pray 1259, fire 1234, pipe 778, read 712, game 663.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life steal** · Seen in fights: drain (warlock); gear (paladin, warlock, rogue, cleric, mage); smite (paladin, berserker, warlock, rogue, mage, ranger); blood (berserker); rogue (rogue); the same results with the events off.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/run.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **lighting** · 47 people measured across 12 lit frames (23 of them cut by an edge when lit the old way).  
  _check:_ live:people lit as a whole  
  _where:_ tools/unitlight113.cjs
- **live** · Standing dressing under foot (iq-m5-209): 8 contracts; out of a fight 0.11% of hero-time on a piece's cell (beside a back wall at all: 5.6%), in a fight 0.55%; most at Miller's Barrow (Grade 1) 0.5%.  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/view/dundress.js
- **loans** · Loans: 4 set out, 14 home.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/loans.js
- **logic** · watched scenes: 2 kinds at the game's own pace with the Company camped  
  _check:_ tools:a watched scene keeps the game's pace: measured in the browser (iq-m5-289)  
  _where:_ tools/watchpace289.cjs
- **logic** · 3 contracts: the longest a foe stood unstirred in plain sight of the party 0.6 s (fails past 3 s).  
  _check:_ live:foes notice the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 8 contracts in clear air and fog: 873 foe-ticks drawn waiting, 622 of them posed, 9 kinds of waiting (guard:shift, sway:sway, chant:idle, guard:idle, guard:look, pair:mutter, bow:tend, bow:look); the largest step in a drawn alpha 0.125 a tick.  
  _check:_ live:waiting monsters  
  _where:_ src/view/waitfoes.js
- **logic** · 3 contracts in the Greywater Catacombs with a party of three at level 7: the longest with no new room, fight or puzzle 123 s (fails past 1200 s).  
  _check:_ live:no floor holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 6 contracts with the lost key: 15 locks met, 0 broken open, the longest held 176 s (fails past 300 s).  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 5 contracts: the longest anyone stood about 3.1 s (fails past 18 s).  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/dungeoncamp.js
- **logic** · The progress watchdog's rungs played naturally: 9 contracts at Grades 2, 4, 6 with its patience at 20 s: rungs climbed 1: 4, 2: 3, 3: 3, 4: 3; 20 floors left down their stairs, 3 walked out, 4 barriers broken by a hero at them (0 at the watchdog's call).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js
- **logic** · Carried out, never strolling: 9 rescues borne on litters and shoulders, 6 lost fights carrying their fallen.  
  _check:_ sim:carried out, never strolling (iq-m5-289)  
  _where:_ src/sim/run.js carryBeat
- **logic** · Every grade a rank opens is charted and open; every story dungeon reachable (the Crypt of Ash from rank S).  
  _check:_ data:every grade a rank opens is charted and open (iq-m5-275)  
  _where:_ src/sim/realm.js
- **logic** · A squad's contract, a lent hero's day and a Party Finder run are told in the feed, no longer offered to watch (the user, 14 Nov); rescues and the Cult's raids are.  
  _check:_ data:a squad's contract no longer offered to watch (iq-m5-289)  
  _where:_ src/sim/beyond.js WATCHABLE
- **logic** · A watched scene keeps the game's pace: never the camp's four times.  
  _check:_ static:a watched scene keeps the game's pace (iq-m5-289)  
  _where:_ src/main.js campPace
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **long road** · rank E on day 12 (0 real days), lv20 on day 131 (3 real days), rank D on day 132 (3 real days), rank C on day 402 (8 real days), lv40 on day 495 (10 real days), rank B on day 948 (19 real days), lv60 on day 1160 (23 real days); at day 1500: rank B, renown 139,428, top level 64, gold 37,735.  
  _check:_ advise:the long road  
  _where:_ seed 4100, 1500 days, no player input
- **meetings** · A ask party at Brackley Fort worked its own way and never crossed the Company's (iq-m5-110: they work the whole dungeon; tools/police/others110.mjs holds the meetings).  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/meet.js
- **monbacks** · 107 monster backs drawn of 107 wanted; 63 side-on looks on their gaits; 70 of 70 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **mood** · Two real contracts: 116 conversations told, 35 of them mood exchanges.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/talk.js
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **next stop** · 2 guilds, 8 days: the next stop read 4608 times and through 21 contracts; it changed 57 times, never back and forth.  
  _check:_ sim:the next stop holds  
  _where:_ src/realm.js pickSalt, src/sim/company.js stewardPreview
- **nightcamp** · Contracts played: 8; nights inside: 22 (the summary model 19); happenings: 15, of them fought: 3.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/dungeoncamp.js
- **others** · 18 contracts with others forced in: met in 17; the longest anyone stood idle outside a set piece 3.9 s; endings boss 1, back 10, ahead 2, robbed 2, beaten 3.  
  _check:_ live:others the whole way  
  _where:_ src/sim/others.js
- **others** · 9 contracts with others: joined a fight in 6, stood off in 2, 386 shots of theirs; the longest a friend stood by a fight 0.0 s (fails past 4 s).  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/meet.js
- **outskirts** · Round the towns: Reedmarsh eeltrap 4; Fenwick withyfence 35, peatbank 5, peatstack 6; Cinderhold slagheap 6, fallenframe 4, spoilheap 6, rails 1, f_orecart 1; Ashby spoilheap 10, rails 2, f_orecart 3, fallenframe 1, slagheap 4, oldadit 1. Past the scenes' edges: fen road 7, fen woods 8, fen camp 7, fen ford 7, fen bridge 7, fen ferry 8, ash road 6, ash woods 8, ash camp 6, ash ford 6, ash bridge 4, ash ferry 8.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **pace** · The pace guard, 500 days: seed 4100: lv20 145, lv40 495, rankD 132, rankC 402, renown300 10000; seed 6100: lv20 132, lv40 never, rankD 119, rankC 424, renown300 10180.  
  _check:_ sim:the pace guard  
  _where:_ tools/police/pace.mjs
- **packs** · 9 callings in 4 kinds of kit, each drawn from the front and from behind either way, at most 56 fills a hero a frame.  
  _check:_ data:packs on the road: every calling, front and back  
  _where:_ src/view/travelkit.js
- **peek** · town: panned over 30 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · saltmere: panned over 30 spots; 5 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · millbrook: panned over 30 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peekfade** · saltmere: 6 rooms that something stands before; 5 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _check:_ live:the room peeked into, seen  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **peekfade** · highmoor: 16 rooms that something stands before; 8 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _check:_ live:the room peeked into, seen  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **place first** · Greywater: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 28% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 31% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 28% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 23% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 27% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 28% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 27% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Varrow Mill: 22% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashcombe: 22% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Morrandt: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cragfoot: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fernhythe: 22% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **puzzles** · Contracts played: 24; puzzles solved 79, forced 8, left for the long way round 0 (last floors).  
  _check:_ live:puzzles never a dead end  
  _where:_ src/sim/run.js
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
- **quests** · Quest contracts played: 32; the aim met in 28.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/questrun.js
- **quests** · 2 guilds, 30 days: 7 pursued (6 in hand in time), 1 haggles, 5 choices answered, 0 quests late, 1 lapsed; the story's step gaps 1, 11, 2, 4, 1, 10, 2, 8, 3 days.  
  _check:_ sim:the quest rework: pursued, haggled, chosen, paced  
  _where:_ src/sim/questlog.js
- **quests** · 2 guilds, 30 days: 5 quests tracked, 5 worked; 1268 posts on the wall (21.1 a day).  
  _check:_ sim:quests worked, the wall  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 14 opened (relic 2, escort 5, rescue 3, lair 4), 11 done, 7 people home again.  
  _check:_ sim:quest dungeons over weeks  
  _where:_ src/sim/questdungeons.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _check:_ data:the quest rework: givers, terms, choices, limits  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 75; the wall builds from 581 parts.  
  _check:_ data:scene closings, the quest log, the wall  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _check:_ data:quest dungeons  
  _where:_ src/sim/arcs.js
- **queue** · In the player's hands: queued chapel1, chapel2, forge1, yard1; started chapel1, chapel2, forge1, yard1.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **queue** · The Steward building: queued archive1, chapel1; started archive1, chapel1, barracks1, forge1, tavern1, infirmary1, maproom1, yard1, vault1, barracks2, vault2, forge2, armoury1, trophy1, tavern2, yard2, infirmary2, chapel2.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **raiding rival halls (iq-m5-276)** · 8 raids on rival halls, 6 won; the last guild raided by rivals 2 times.  
  _check:_ sim:raids on rival halls over weeks (iq-m5-276)  
  _where:_ tools/police/raid276.mjs
- **raids** · 6 guilds, 50 days: 14 raids scouted, 14 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _check:_ sim:raids come when they say  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **realm map** · Thawmoot: 99 chunks; eeltrap 53, game:deer 18, game:hare 49, game:heron 32, hedge 1328, mill 15, peat:cut 23, peat:stack 35, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 4, wall 695, wattle 31, well 7, withy 122, work:adit 10, work:frame 8, work:pit 15, work:rails 39, work:scrub 76, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.5% (0.5% before iq-m5-209, 1.4% without the pass), cinder 4.9% (7.5% before iq-m5-209, 9.1% without the pass), heartland 4.3% (2.7% before iq-m5-209, 6.2% without the pass), vellmarch 4.3% (4.3% before iq-m5-209, 4.6% without the pass), gloamfen 0.9% (1.0% before iq-m5-209, 1.0% without the pass); Heartland hedge pieces 1267 (2222 before); placing 73 ms a chunk (72 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **realm map** · Deepwinter: 99 chunks; eeltrap 53, game:deer 18, game:hare 49, game:heron 32, hedge 1328, mill 15, peat:cut 23, peat:stack 35, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 4, wall 695, wattle 31, well 7, withy 122, work:adit 10, work:frame 8, work:pit 15, work:rails 39, work:scrub 76, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.5% (0.5% before iq-m5-209, 1.4% without the pass), cinder 4.9% (7.5% before iq-m5-209, 9.1% without the pass), heartland 5.1% (3.1% before iq-m5-209, 7.2% without the pass), vellmarch 4.3% (4.3% before iq-m5-209, 4.6% without the pass), gloamfen 0.9% (1.0% before iq-m5-209, 1.0% without the pass); Heartland hedge pieces 1267 (2222 before); placing 80 ms a chunk (78 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **relics** · Realm 4100, day 4500: the guild holds 23 relics (12 podiums), rivals 5; free on the road 7, for the dealers 5; in the last 1,500 days the guild came by 1 and the auction offered 24.  
  _check:_ advise:relics on the long road  
  _where:_ tools/relicsupply.mjs
- **relics** · Realm 5200, day 4500: the guild holds 23 relics (12 podiums), rivals 2; free on the road 7, for the dealers 8; in the last 1,500 days the guild came by 5 and the auction offered 26.  
  _check:_ advise:relics on the long road  
  _where:_ tools/relicsupply.mjs
- **renown caps** · Highmoor: 32 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Saltmere: 107 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Fernhythe: 44 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **rivals** · 2 guilds, 90 days: 8 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _check:_ sim:rivals drawn to the Company's dungeon  
  _where:_ src/sim/rivals.js pullTo
- **road scenes** · Road events by staged and fired leg: foot>foot 46, coach>coach 10, foot>camp 27, boat>boat 2.  
  _check:_ sim:road events on the leg they were staged for  
  _where:_ src/sim/events.js
- **rules** · 138 rule lines in CLAUDE.md, 158 ledger entries: 147 held by checks (5 with a gap noted), 0 by eye only, 11 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-290); add them at release: node tools/savecompat.mjs --make .  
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
- **seats** · In Greywater: 158 seats, 14 people sat down in 60 s (at most 9 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 432 seats, 123 people sat down in 60 s (at most 49 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 731 seats, 80 people sat down in 60 s (at most 30 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 62 seats, 10 people sat down in 60 s (at most 8 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 129 seats, 16 people sat down in 60 s (at most 16 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1512; people who sat down: 243; faults: 0.  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats in the registry: 15 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **sheets** · 69 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, annals, warrecord, rival, games, commission, buildq, lodgings, curios, beyond, fitpick; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, raids, handbook, settings, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 23 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _check:_ data:numbers the user signed off  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _check:_ data:every skill its own animation  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.31% of a dark view near white (p_interv); 106 foe moves each drawn, warnings red and orange, theirs never gold.  
  _check:_ data:skill and foe effects  
  _where:_ src/view/spells.js
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _check:_ sim:squads prefer a healer seat  
  _where:_ src/sim/squads.js form
- **stillness** · The watchdogs: 177 runs and maps watched (findings from 7 checks: life steal shown, never changing a fight, quest dungeons played, floor loot never left or taken twice, stress in contracts: no Shaken past its camp (iq-m5-190), no lock holds the party (iq-m5-200), sleepers in every camp, grand contracts with four and six), 42755 units watched over 6256535 ticks: still with no reason 199, sprinting 0, never noticing 0, another party standing by 1, fights stalled 0; the way forced 3 times.  
  _check:_ live:the watchdogs: summary  
  _where:_ src/sim/watchdog.js, src/sim/progress.js
- **straggle** · Contracts watched: 55; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 6 s; regrouped by the last resort: 42.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/run.js
- **stride** · dungeons, heroes exploring: 5793 steps at about 2.5 m/s (1.54 tiles a second; run 38% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 21.6); the feet at most 5.5 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, foes: 333 steps at about 2.7 m/s (1.71 tiles a second; run 1% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 8.0 (95th 20.2); the feet at most 4.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, beasts and crawlers: 203 steps at about 2.7 m/s (1.72 tiles a second; run 72% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 6.3 (95th 21.4); the feet at most 6.6 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, heroes in a fight: 2331 steps at about 4.5 m/s (2.81 tiles a second; run 88% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.2 (95th 20.0); the feet at most 6.4 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, heroes on the road: 472 steps at about 3.2 m/s (2.00 tiles a second; run 86% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.9 (95th 21.2); the feet at most 5.0 px from the hips (99th).  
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
- **stride** · towns, townsfolk: 5997 steps at about 2.0 m/s (1.25 tiles a second; run 8% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 15.2 (95th 30.1); the feet at most 4.9 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, animals in town: 835 steps at about 0.9 m/s (0.55 tiles a second; run 28% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 11.2 (95th 25.0); the feet at most 5.3 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, the Guild Quarter's people: 472 steps at about 2.5 m/s (1.58 tiles a second; run 0% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 27.7 (95th 28.6); the feet at most 4.5 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, animals in the Quarter: 454 steps at about 1.8 m/s (1.12 tiles a second; run 97% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 20.6 (95th 52.3); the feet at most 5.9 px from the hips (99th).  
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
- **swap** · Contracts with five and six (the larger dungeons where they grow) finish, every line names only who is there.  
  _check:_ live:contracts with five and six  
  _where:_ tools/police/swap.mjs
- **swap** · Changes to the extra seats played in 13 situations, no breaks. hall (at the hall): Ysolde Marr with the Company after 1 h, Pell Ashdown away from it after 1 h and home after 1 h; town (resting in saltmere): Ysolde Marr with the Company after 95 h, Pell Ashdown away from it after 95 h and home after 98 h; sitecamp (camped at catacombs): Ysolde Marr with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 14 h; delve (inside a dungeon): Ysolde Marr with the Company after 25 h, Pell Ashdown away from it after 25 h and home after 29 h; road (on the road): Ysolde Marr with the Company after 47 h, Pell Ashdown away from it after 47 h and home after 88 h; carried (with the one leaving carried wounded): Ysolde Marr with the Company after 16 h, Pell Ashdown away from it after 16 h and home after 17 h; healers (with the one leaving away with the healers): Ysolde Marr with the Company after 9 h, Pell Ashdown away from it after 1 h and home after 65 h; onsquad (with Corwen Lisle out on a squad's contract): Corwen Lisle with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 11 h; camp (at the forward camp highmoor): Ysolde Marr with the Company after 25 h, Pell Ashdown away from it after 25 h and home after 47 h; twice (camped at catacombs): Garran Holt with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 15 h; add (added resting in saltmere): Ysolde Marr with the Company after 80 h, nobody leaving; empty (emptied resting in saltmere): nobody new, Pell Ashdown away from it after 1 h and home after 33 h; six (camped at catacombs): Ysolde Marr with the Company after 9 h, Pell Ashdown away from it after 9 h and home after 13 h.  
  _check:_ sim:the extra seats in every situation  
  _where:_ tools/police/swap.mjs
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _check:_ data:a Company of six: seats, founders  
  _where:_ src/sim/trip.js bigOf
- **tactics** · Line-ups 8 at Grades 2, 5: 3864 plans, 90% of blows on the called foe, 1% of rethinks leave a living focus, longest fight 116 s; foe archers at the back line 19% (I, II) and 42% (V up), brutes at the front 88%; 21 line-ups planned for, 18 paths.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Several parties: 17780 ally-ticks teamed up, 1039 foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally 7.7% of 10520 shooting ticks; a rival's brawl fought; 10 road fights, 183 plans; 2 raids planned for.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · The ground: 4 line-ups at Grades 3, 5, Careful with Hold the doorways and Steady, 392 fights: 1 pulls and 9 passages held (3 line-ups), 80 s held, 4 regroups (chased, joined); a friend standing in the firing lane 6.8%, the back line in cover 53.3%, the cleric 3.4 paces from the tank; foes: 1384 ticks screened, 2008 ticks hanging back, 38 flights.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Freezes and retreats: 15 contracts (9 at level, Grades 2, 4, 6; 6 four levels under with three heroes), 111 fight-minutes: 10 group freezes, 3 heroes idle over 6 s, 0 left behind; wins 9 at level and 5 under; retreats tried 3, got clear 0; 44 stair reads, turned back 0 at level and 0 under.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Timing and leaders: 27 contracts (9 line-ups at Grades 3, 5, 7, 17 paths): stuns in hard fights 381 (62% on danger); big skills kept 4040 times near 75 lairs, 511 spent in a master's or lieutenant's fight, 24% (57 of 234) still coming back when a master or lieutenant was met; 1148 heavy blows on a marked foe, 23931 waits for a mark; 71 heals and wards ahead (32 met by the blow), 34 of 509 telegraphed blows met so; 195 masters' calls, servants on the called 63%; 10651 guard ticks, between 44%; 157 summonings by the back line; 15 road fights (0 lost), blades on the call 76%; 3 raids.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
- **talk147** · cleric (the newcomers in their first weeks): dungeon talk Brann 24%, Wren 24%, Odrin 15%, Brynja 11%, Mirela 27%; chatter Brann 22%, Wren 18%, Odrin 20%, Brynja 17%, Mirela 24%; newcomer lines 17 in the dungeon, 56 in the views; group exchanges 1 in the dungeon, 4 in the views.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/talk.js
- **talk147** · knightRogue (the newcomers in their first weeks): dungeon talk Brann 29%, Wren 17%, Odrin 12%, Brynja 12%, Tamsin 19%, Corwin 11%; chatter Brann 15%, Wren 15%, Odrin 18%, Brynja 16%, Tamsin 16%, Corwin 19%; newcomer lines 12 in the dungeon, 70 in the views; group exchanges 1 in the dungeon, 5 in the views.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/talk.js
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
- **tenants travel, tales settle (iq-m5-188)** · 1 sites held or sought by new tenants, 13 tales told, 8 settled, in the guilds played.  
  _check:_ sim:tenants travel, tales settle (iq-m5-188)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · guilds played: 6 road tales heard, 6 settled on the roads travelled, 0 new tenants seen for themselves  
  _check:_ sim:the five ticks played (iq-m5-265)
- **the five ticks (iq-m5-265)** · 121 resettlings with new tenants: the news wrong about 27% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the great beasts (iq-m5-277)** · a hunt (187.1 s, slain) and a guild's beasts over 20 days the same twice  
  _check:_ sim:the great beasts the same twice (iq-m5-277)
- **the great beasts (iq-m5-277)** · the fight's ranking: 3 hunts won, each naming its top five and best healer, the first's prize at the grade's best rarity and kept for them, the healer's lesser; another guild's winner takes it home; no XP or renown  
  _check:_ sim:the fight's ranking: harm, healing, prizes (iq-m5-289)
- **the great beasts (iq-m5-277)** · the Company hunting at rank D: 4 beasts, 4 cards, 4 hunts (4 won), 0 giants, rivals 0 kills in 0 tries; rivals hunting what the Company lets go: 4 beasts, 8 cards, 0 hunts (0 won), 0 giants, rivals 3 kills in 15 tries; the dragon at rank S: 1 beasts, 12 cards, 1 hunts (0 won), 1 giants, rivals 0 kills in 0 tries  
  _check:_ sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)
- **the great beasts (iq-m5-277)** · 54 battlefields built (9 kinds in six countries): large, walkable, three ways in or more, with cover; every beast's fields laid four ways (at most 64% alike) with its own spoor  
  _check:_ world:the great beasts' battlefields (iq-m5-277)
- **the great beasts (iq-m5-277)** · 8 kinds in three tiers, each with art, homes, fields, moves drawn and a trophy; tips, page, deeds, the end game's mark and the talk in place  
  _check:_ data:the great beasts: kinds, tiers, art, tips (iq-m5-277)
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the water lapping** · The realm map: 1746 lap points on its rivers and lakes over the chunks looked at; 9 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **tolls** · 15 toll scenes where the Company would not or could not pay: it turned back every time. On the road, 24 of 24 went round (9 by another road, 15 by a track round the chain), 0 to 3.7 hours more, and 24 reached where they were going.  
  _check:_ live:a toll not paid goes round  
  _where:_ src/sim/trip.js tollRound, src/sim/scene.js toll, src/sim/run.js leave
- **town life** · Flicker in towns over 134.7 person-minutes (Greywater's square by day 77 people; Highmoor's market at noon 115 people; the Drowned Lantern at night 60 people): order 0.26, facing 0.89, pose 0.89, jitter 17.37 a person-minute.  
  _check:_ live:town life: no flicker  
  _where:_ src/view/steady.js
- **town life** · Greywater: 19 staff with hours; at work while open 99%, closed up and gone by half an hour after closing 100%, gone at two 100%; 10 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 100%, gone at two 100%; 42 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · 141 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 79% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 76% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · 22 businesses played in towns: the business, then the rest of the stint spread over what is done there.  
  _check:_ live:town life: business, then a spread  
  _where:_ src/view/perform.js
- **town life** · 170 performances for 168 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **treasury** · The long road, days 2100 to 2600: 5,182 gold a day in, 5,211 out, of which the Treasury 1,006; gold grew -30 a day to 48,823; the Treasury took 103% of what would have been banked. Rank A, renown 322,065.  
  _check:_ advise:the Treasury on the long road  
  _where:_ seed 4100, 2600 days
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,355, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,115, monument 96,375, wings 83,172, estates 62,550, livery 21,555, trainer 6,736, squire 1,136, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _check:_ sim:the Treasury  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 29,079, rebuild 4,057, chapter 49,799, games 37,567, village 525,426, roads 28,892, monument 79,371, wings 171,124, estates 241,074, livery 71,404, fort 33,682; works 6 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 21.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 180,651, auction 238,745, trainer 42,642, wish 18,643, squire 4,060, scholars 69,329; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent auction 26,945, crusade 11,312, ventures 31,524, insure 1,383; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 11,312 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 70 days with a relic lot every week: the Steward bid on 4 (seasons 4), won 1.  
  _check:_ sim:the Steward's relic bid under Save  
  _where:_ src/sim/auction.js stewardRelicBid
- **ui** · The 11 Nov notes pressed in the game: the feed scrolls newest last, a rival page goes back, the HALL tab, the raid camera, the heroes' pins, the screensaver, speech clear of the dungeon's HUD.  
  _check:_ tools:the 11 Nov notes pressed in the game  
  _where:_ tools/uifix203.cjs
- **ui** · the navigation round trip: navigation round trips hold  
  _check:_ tools:the navigation round trip and the anti-flicker probe  
  _where:_ tools/navtrip215.cjs
- **ui** · the anti-flicker probe: nothing flickers (1812 frames watched)  
  _check:_ tools:the navigation round trip and the anti-flicker probe  
  _where:_ tools/flicker215.cjs
- **ui** · the camp's frame in the browser: 8 camps framed and still  
  _check:_ tools:the camp framed in the browser (iq-m5-285)  
  _where:_ tools/camp285.cjs
- **ui** · road scenes' camera: 61 scenes hold their frame  
  _check:_ tools:road scenes hold their frame: every scene in the browser  
  _where:_ tools/scenecam274.cjs
- **ui** · 4 contracts: 176 chronicle lines read at the iPhone 16 Pro's width, the longest 2 lines.  
  _check:_ sim:the chronicle in three lines  
  _where:_ src/view/hud.js ticker
- **ui** · Tap areas: 2149 buttons grown on 400 random screens, none overlapping or off the screen.  
  _check:_ data:tap areas grown, never shared  
  _where:_ src/view/tapslop.js
- **ui** · Numbers tinted whole: ranges, codes and wrapping checked; 180 item card ranges tinted whole.  
  _check:_ data:numbers and ranges one colour, whole  
  _where:_ src/gfx/legible.js
- **ui** · The quest book is one tap from the Company's card everywhere, the Guild screen and HEROES (2 taps from the tab bar).  
  _check:_ data:the quest book one tap from where you look (iq-m5-289)  
  _where:_ src/view/sheets.js
- **ui** · The dungeon card reads its master whole: 61 names at four widths (732 cases).  
  _check:_ data:the dungeon card reads its master whole (iq-m5-289)  
  _where:_ src/view/masterline.js
- **ui** · INSTINCTS on the hero page, its tip plain: the calling's own moves, always used; skills learned, four carried.  
  _check:_ data:the hero page's INSTINCTS (iq-m5-289)  
  _where:_ src/view/hud.js
- **ui** · The camp framed: 14 camps on 2 phones, every piece and person inside the space between the header and the foot at zoom 1.00 to 2.00, its middle in the middle, held still.  
  _check:_ data:the camp framed on the phones and held still (iq-m5-285)  
  _where:_ src/view/campframe.js
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **ui** · The forward camp's question and the deeper dungeons' note: every button pressed does its work (the realm and the hall).  
  _check:_ live:decision cards' buttons pressed  
  _where:_ tools/cardpress113.cjs
- **waits** · What waits: 8 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **walk** · Walking watched: 405.6 min; bunched 5%, lockstep 1.1%, crossings 0.09 a minute, starting or stopping together 22.4%.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/run.js
- **water** · Afloat: 149 events in 300 river journeys (about 3.9% an hour), 190 in 300 sea journeys (about 2.0% an hour, capped a journey).  
  _check:_ sim:events on water journeys (iq-m5-256)  
  _where:_ src/sim/events.js
- **wear** · 3 guilds, 24 days, hard wear laid on: 53 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 5 picks of a contract while worn.  
  _check:_ sim:worn gear fit to fight  
  _where:_ tools/police/wear92.mjs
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
- **white-out** · Fights watched frame by frame: 1200 frames watched; the worst jump over the quiet floor 27 (at most 38) no white-out  
  _check:_ live:never a white-out in a fight  
  _where:_ tools/washout116.cjs  
  _fix:_ see /tmp/police-washout
- **world** · Striking the camp: 19 camps struck before they go, 15 to 42 s at the scene's pace: everyone up, every bedroll rolled and carried, the fire doused, the canvas down, the load on.  
  _check:_ sim:the camp struck before they go (iq-m5-285)  
  _where:_ src/view/campstrike.js
- **world** · places' own looks: 17 lasting places in 9 styles, every set of looks its own; 37 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-269)
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · Dungeon dressing (view only): 30 floors, 91 flat pieces and 11.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
- **world** · Standing dressing by the room's kind (iq-m5-209): 84 floors, 1128 rooms, 0.77 standing pieces a room (10.3 a floor), 60% of rooms bare; 3.6 ms a floor (worst 19), 37 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Cinderhold: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapter house (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Ashby: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Coldwater: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Varrow Mill: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Varrow Mill: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Ashcombe: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a craft hall (the Treasury should not offer it there).  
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
- **world** · Checked 270 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (17% of the ground taken), 23 towns (18% of the ground taken).  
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
- **world** · Thornby: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Varrow Mill: grows a quarter on its south side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Ashcombe: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Morrandt: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Fernhythe: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 17 places built with every building heroes use; 30 of those buildings in their place's core; 9 places grew a quarter to rehouse households.  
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
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Thornby (village) 100 (); Fenwick (village) 94 (repeats -6); Ashby (village) 100 (); Coldwater (village) 80 (repeats -20); Gullhaven (village) 94 (repeats -6); Varrow Mill (village) 100 (); Ashcombe (village) 100 (); Morrandt (village) 100 (); Cragfoot (village) 100 (); Fernhythe (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 (); Emberwick (village, new) 100 (); Oathstead (village, new) 100 (); The Pell caravan (camp, new) 100 (); A war camp (camp, new) 100 (); Rook's Fair (fair, new) 100 ().  
  _check:_ world:the World Builder's bar for every town  
  _where:_ tools/police/towns86.mjs
- **world** · Sleepers in their beds: 16 beds (f_bunk, f_cot, f_massage, f_bedroll) in every facing, the head on the pillow, the body and blanket inside the bed, drawn after its base.  
  _check:_ world:sleepers in their beds, every bed and facing (iq-m5-285)  
  _where:_ src/view/bedlay.js
- **world** · Sitters on their seats: 88 spots on 15 kinds of seat in every facing, the hips on the seat at its height, drawn over a seat with no back from either side, behind only a backrest.  
  _check:_ world:sitters on their seats, every seat and facing (iq-m5-285)  
  _where:_ src/world/seats.js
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
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js

## Proposals (the advisor)

- **camps** · No forward camp was asked for or set up in 60 days without a player: the Company seldom stays far from the hall that early.  
  _check:_ advise:couriers and camps  
  _where:_ 2 guilds, 60 days, no player input  
  _fix:_ Measured, not a problem: camps are a mid-game tool. A first-visit tip in a far city could tell the player they exist.
- **crossings** · The ferry: a lantern on the rope post for the evening crossings, lit from dusk, and the ferryman's smoke and a lamp in his hut's window at night.  
  _check:_ advise:the scenes' crossings  
  _where:_ src/sim/scene.js
- **crossings** · The mended bridge: the realm map could show the washed-out stretch's works too (a gap in the road while it is out, scaffolding while it is mended), as the Treasury's road works are shown.  
  _check:_ advise:the scenes' crossings  
  _where:_ src/sim/scene.js
- **crossings** · The decks (iq-m5-256): gulls wheeling over a ship and settling on its yards, a towpath horse on a river's bank hauling a barge past, the riverboat's cook at a brazier on deck at dusk.  
  _check:_ advise:the scenes' crossings  
  _where:_ src/sim/scene.js
- **difficulty** · The whole party went down 2 times in 142 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _check:_ advise:proposals from play  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 12 of 79 road and street events never happened in 180 guild-days: wedding, defiled, shadow, waylay, footman, heckle, bard, watch, sickbed, snowball, ashcough, gulls.  
  _check:_ advise:proposals from play  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **flat** · Under the sky these lit sprites have no 3D model yet (the most placed first): f_bush_flower 1694, f_bracken 1409, f_bush 1391, f_bush_berry 798, f_deadtree 798, f_stump 662. Ray-cast models of them in four facings (view/propart.js) would carry the 3D look past the towns' furniture.  
  _check:_ advise:what would want a 3D model next (iq-m5-216)  
  _where:_ src/view/propart.js
- **treasury** · Late in the road the coffers shrink with the Treasury: the Steward spends more than the guild earns.  
  _check:_ advise:the Treasury on the long road  
  _where:_ src/sim/treasury.js TRE_TUNE  
  _fix:_ Raise the floor or the margin.
- **world** · 99 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, f_bonepile, f_orepile, shrine, wall_hi, pitprop, tollchain, weddingarch, minehead, reeds, ferryboat, banktimber, bridgedeck, bridgework, gullsmack, riverboat, shipdeck, mast, deckhouse, seal, wreck, seacave, hermitcell, bellframe, stormhut, shieling, ropebridge, chainpath, minepillar, lampniche, oreboat, bellows, drift, windcrust, foxglove, serac, crevasse, cornice, icefall, wallow, wolfden, shedskin, mammothbed, eyrie, stagring, ashvent, hoard, charbones, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, palisade, drystone, flintwall, basaltwall, turfbank, ashlarwall, spoilpole, chevaux, tradescales, bankerstone, stele, gatewreck, tradebales, countingtable, gloryseat, hallmodel, longhearth, boneshelf, bier, coalbin, rimeurn, hullribs, ropecoil, nest, culvert, bed, cot, bedroll, couch, leanto, litter, packmule, overhang, delvemouth, blockpile, timberstack, slatestack, mortarboard, limetub, framestack, ginpole, sawhorse. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _check:_ advise:the world builder  
  _where:_ src/world/catalogue.js
- **world** · The Pell caravan (camp): 19% of its open ground has nothing within three cells (409 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _check:_ advise:the world builder  
  _where:_ src/world/rules.js
- **world** · Rook's Fair (fair): 13% of its open ground has nothing within three cells (250 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _check:_ advise:the world builder  
  _where:_ src/world/rules.js

## Timings

**The slowest ten:** advise:relics on the long road 4907.7 s; tools:release checks 2965.9 s; live:nobody left behind 2381.7 s; live:epic journeys: the pilot played to its end 1634.2 s; advise:the Treasury on the long road 1569.3 s; tools:earlier builds' saves in the real game 1054.3 s; tools:road scenes hold their frame: every scene in the browser 1035.4 s; live:quest dungeons played 996.4 s; advise:the long road 896.2 s; live:grand contracts with four and six 822.7 s.

**Over budget (6):** live:quest dungeons played 996.4 s of 720 s; live:nobody left behind 2381.7 s of 720 s; live:epic journeys: the pilot played to its end 1634.2 s of 720 s; live:camping inside a long dungeon: every night played 790.6 s of 720 s; live:grand contracts with four and six 822.7 s of 720 s; live:the fight plan: every calling, several parties 785.0 s of 720 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.0 | 45 | 4 |
| static:language: the source's words | 0.7 | 45 | 0 |
| data:language: every table and tip | 2.1 | 90 | 2 |
| sim:language: the save as read | 3.1 | 450 | 1 |
| sim:language: natural talk | 52.8 | 450 | 3 |
| data:language: talk for every new feature | 4.7 | 90 | 1 |
| data:numbers the user signed off | 0.0 | 90 | 1 |
| static:time waits for decisions | 0.0 | 45 | 0 |
| static:the realm map's crowd budget | 0.0 | 45 | 0 |
| static:a native app's feel | 0.0 | 45 | 0 |
| static:no model identifiers | 0.1 | 45 | 0 |
| live:buildings stay shut | 2.9 | 720 | 2 |
| static:the table of sheets and their reach | 0.2 | 45 | 1 |
| static:the UI guards wired | 0.0 | 45 | 0 |
| data:tap areas grown, never shared | 0.0 | 90 | 1 |
| sim:the chronicle in three lines | 50.8 | 450 | 1 |
| tools:the navigation round trip and the anti-flicker probe | 234.2 | 5400 | 2 |
| data:one number formatter | 0.0 | 90 | 1 |
| static:numbers grouped by the formatter | 0.1 | 45 | 0 |
| sim:no raw numbers on any surface | 47.2 | 450 | 1 |
| data:the cloud never asks needlessly (iq-m5-289) | 10.7 | 90 | 0 |
| data:every place and effect has a sound | 0.1 | 90 | 0 |
| static:the sound settings and the Sound page | 0.0 | 45 | 0 |
| sim:sound never touches the sim | 6.7 | 450 | 0 |
| data:numbers and ranges one colour, whole | 0.0 | 90 | 1 |
| sim:no raw decimals in the chronicle | 56.8 | 450 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 45 | 0 |
| tools:the 11 Nov notes pressed in the game | 57.2 | 5400 | 1 |
| data:scenes and portraits: the rig, the layouts, the tips | 1.2 | 90 | 1 |
| static:scenes and portraits: drawn where they belong | 0.0 | 45 | 0 |
| static:language: no dead ends | 0.1 | 45 | 1 |
| data:what waits for you | 0.8 | 90 | 1 |
| static:text rules | 0.4 | 45 | 0 |
| static:code hidden by a line comment | 0.5 | 45 | 0 |
| static:art references | 1.0 | 45 | 0 |
| static:offline shell and version | 0.0 | 45 | 0 |
| static:every file parses | 12.5 | 90 | 0 |
| static:handoff code map | 0.1 | 45 | 5 |
| data:events and scenes | 0.0 | 90 | 2 |
| data:tooltips | 0.3 | 90 | 1 |
| data:how and the handbook | 0.0 | 90 | 119 |
| static:tooltip keys | 0.1 | 45 | 0 |
| data:services, camps, couriers | 0.1 | 90 | 0 |
| data:household and pack | 0.0 | 90 | 0 |
| data:gear and care | 0.0 | 90 | 0 |
| data:worn gear fit to fight | 0.0 | 90 | 0 |
| data:skill and foe effects | 7.3 | 90 | 1 |
| data:every skill its own animation | 6.1 | 90 | 1 |
| data:heroes and fights (iq-m5-137) | 0.2 | 90 | 1 |
| data:the rig and scale | 0.0 | 90 | 0 |
| data:the callings | 0.0 | 90 | 0 |
| data:places, curios, signatures | 0.0 | 90 | 0 |
| data:story arcs | 0.0 | 90 | 0 |
| data:skills | 0.0 | 90 | 0 |
| data:monsters | 0.0 | 90 | 0 |
| data:world and roads | 0.0 | 90 | 0 |
| data:heroes, people and gear (iq-m5-082) | 0.0 | 90 | 1 |
| data:armour by type (iq-m5-242) | 0.0 | 90 | 1 |
| data:true backs (iq-m5-195) | 0.1 | 90 | 1 |
| data:monster backs (iq-m5-209) | 0.2 | 90 | 1 |
| sim:the pace guard | 191.1 | 450 | 1 |
| sim:guilds over weeks | 16.1 | 450 | 4 |
| sim:ledger, couriers, camps | 16.2 | 450 | 1 |
| sim:household and pack | 19.5 | 450 | 1 |
| data:gear G1: bases, the card, the haul | 7.0 | 90 | 4 |
| data:gear G2: affixes, bosses, traits, the Steward | 0.3 | 90 | 6 |
| live:gear G2: the fight affixes in a fight | 71.6 | 720 | 7 |
| data:gear G3: powers, the Roll, the art | 0.1 | 90 | 7 |
| live:gear G3: every power in a fight | 110.8 | 720 | 4 |
| data:item sets: six sets, bonuses, tips, art | 0.0 | 90 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | 0.0 | 90 | 0 |
| sim:the Annals: a page a month, no counts, fits | 36.6 | 450 | 0 |
| sim:item sets: drops, quests, bad-luck protection, seals | 0.1 | 450 | 3 |
| data:item sets: their talk | 0.0 | 90 | 1 |
| live:item sets in a fight | 30.6 | 720 | 3 |
| sim:gear and care | 8.6 | 450 | 1 |
| sim:worn gear fit to fight | 8.2 | 450 | 1 |
| sim:the callings | 0.0 | 450 | 0 |
| data:Brynja, her name and voice | 0.3 | 90 | 1 |
| data:talk by mood | 0.1 | 90 | 1 |
| live:talk by mood, live | 45.4 | 720 | 2 |
| sim:an old save names Sefa Brynja | 0.0 | 450 | 0 |
| sim:place first | 11.2 | 450 | 17 |
| world:signature buildings | 5.2 | 180 | 0 |
| data:the Treasury | 23.1 | 90 | 0 |
| data:relics | 0.0 | 90 | 0 |
| sim:relics on a late realm | 0.0 | 450 | 0 |
| sim:the Treasury | 28.8 | 450 | 4 |
| data:places' scenes and legends | 1.1 | 90 | 0 |
| world:the scenes' maps | 0.0 | 180 | 0 |
| sim:places' scenes and legends | 7.0 | 450 | 10 |
| data:places, the second batch | 0.0 | 90 | 0 |
| world:the second batch's buildings | 3.8 | 180 | 0 |
| sim:places, the second batch | 18.0 | 450 | 9 |
| data:places, the third batch | 0.2 | 90 | 0 |
| world:the third batch's buildings | 0.1 | 180 | 0 |
| sim:places, the third batch | 18.5 | 450 | 6 |
| data:the sites' masters | 0.0 | 90 | 0 |
| live:scenes: people apart | 4.6 | 720 | 1 |
| sim:transient dungeons and rivals | 6.4 | 450 | 0 |
| data:the new monster families | 0.0 | 90 | 1 |
| live:contracts against the new families | 163.8 | 720 | 4 |
| data:the epic quests' foes and puzzles | 0.0 | 90 | 1 |
| live:the epic quests' foes in their settings | 20.4 | 720 | 2 |
| data:the unlock ladder | 0.0 | 90 | 0 |
| sim:the ladder's variety | 0.0 | 450 | 0 |
| live:contracts with the ladder | 322.9 | 720 | 5 |
| data:dungeon puzzles | 0.0 | 90 | 4 |
| world:sprawling floors | 2.6 | 180 | 1 |
| live:puzzles never a dead end | 338.3 | 720 | 2 |
| live:the callings in a fight | 268.8 | 720 | 2 |
| data:life steal, seen | 0.0 | 90 | 1 |
| live:life steal shown, never changing a fight | 135.6 | 720 | 3 |
| data:a fuller world: roads, dungeons, families | 0.3 | 90 | 0 |
| live:meetings inside, beyond the dungeon | 79.8 | 720 | 4 |
| static:the guild's name in the source | 0.2 | 45 | 1 |
| data:the guild's name and banner | 0.2 | 90 | 1 |
| sim:a guild renamed mid-play | 9.4 | 450 | 3 |
| data:the quest rework: givers, terms, choices, limits | 0.0 | 90 | 1 |
| sim:the quest rework: pursued, haggled, chosen, paced | 9.8 | 450 | 1 |
| data:scene closings, the quest log, the wall | 0.0 | 90 | 1 |
| sim:quests worked, the wall | 8.2 | 450 | 1 |
| data:quest dungeons | 0.0 | 90 | 1 |
| sim:quest dungeons over weeks | 8.2 | 450 | 1 |
| live:quest dungeons played | 996.4 | 720 | 12 |
| live:nobody left behind | 2381.7 | 720 | 45 |
| live:the party walks like people | 521.8 | 720 | 15 |
| live:feet never slide | 24.3 | 720 | 21 |
| live:bodies take up space | 431.7 | 720 | 14 |
| data:the hall's rooms: armoury, wall pieces | 0.0 | 90 | 1 |
| live:the hall's rooms furnished, back walls standing | 1.3 | 720 | 1 |
| data:town life: performances and poses | 0.0 | 90 | 1 |
| live:town life: no flicker | 18.9 | 720 | 1 |
| live:town life: staff keep their hours | 43.6 | 720 | 2 |
| live:town life: doing what they say | 284.2 | 720 | 3 |
| data:seats: spots and facing | 0.0 | 90 | 1 |
| live:anyone may sit on any seat | 21.0 | 720 | 6 |
| live:floor loot never left or taken twice | 521.7 | 720 | 11 |
| live:contracts | 141.6 | 720 | 4 |
| live:road scenes | 23.1 | 720 | 5 |
| data:the Heat dial and commissions (iq-m5-203) | 0.0 | 90 | 1 |
| data:boss mechanics by grade (iq-m5-226) | 0.0 | 90 | 1 |
| data:the great beasts: kinds, tiers, art, tips (iq-m5-277) | 0.0 | 90 | 1 |
| sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277) | 43.4 | 450 | 1 |
| world:the great beasts' battlefields (iq-m5-277) | 0.4 | 180 | 1 |
| sim:the great beasts the same twice (iq-m5-277) | 6.0 | 450 | 1 |
| sim:the fight's ranking: harm, healing, prizes (iq-m5-289) | 7.8 | 450 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | 0.0 | 90 | 1 |
| data:the five ticks (iq-m5-265) | 0.0 | 90 | 2 |
| sim:the five ticks played (iq-m5-265) | 28.8 | 450 | 1 |
| sim:Heat and commissions over months (iq-m5-203) | 295.3 | 450 | 1 |
| world:each place's own looks (iq-m5-269) | 0.8 | 180 | 1 |
| world:catalogue and art | 0.3 | 180 | 0 |
| world:scale against a person | 7.0 | 180 | 1 |
| world:tables at the belt (iq-m5-195) | 0.2 | 180 | 1 |
| world:dungeon dressing, view only (iq-m5-195) | 1.0 | 180 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 2.2 | 180 | 1 |
| live:standing dressing beside the walk (iq-m5-209) | 122.4 | 720 | 3 |
| world:places as built | 17.0 | 180 | 15 |
| world:works, repair, seasons | 15.7 | 180 | 28 |
| world:realm map scale | 0.0 | 180 | 1 |
| world:realm map crossings and placement | 0.3 | 180 | 1 |
| world:scene crossings and the water | 2.5 | 180 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | 0.0 | 90 | 0 |
| sim:events on water journeys (iq-m5-256) | 21.1 | 450 | 1 |
| advise:the scenes' crossings | 1.1 | 900 | 3 |
| world:realm map seasons, night and scatter | 0.0 | 180 | 1 |
| world:the realm map's open country filled (iq-m5-195) | 104.3 | 180 | 2 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 2.1 | 180 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | 0.0 | 90 | 0 |
| world:Cinderhold's industry (iq-m5-145) | 0.4 | 180 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | 0.0 | 90 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | 0.7 | 90 | 0 |
| sim:beds, hires and the retainer over months (iq-m5-163) | 73.1 | 450 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | 0.2 | 90 | 1 |
| sim:collections over weeks: the cap, no XP or renown (iq-m5-191) | 15.5 | 450 | 0 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | 0.6 | 90 | 0 |
| sim:squads at scale over weeks (iq-m5-173) | 34.7 | 450 | 0 |
| world:places grow | 10.8 | 180 | 10 |
| world:offers kept, rain outside, lodging | 4.7 | 180 | 3 |
| world:gathering places bigger | 4.3 | 180 | 1 |
| live:peeking in: visitable only, back walls standing | 2.6 | 720 | 3 |
| data:the keeper's card in person only | 1.1 | 90 | 1 |
| world:the World Builder's bar for every town | 3.1 | 180 | 1 |
| world:weather: steady, indoors, seasons | 8.2 | 180 | 3 |
| live:weather frame by frame | 60.3 | 720 | 1 |
| data:raiding rival halls (iq-m5-276) | 0.7 | 90 | 0 |
| sim:raids on rival halls over weeks (iq-m5-276) | 22.0 | 450 | 1 |
| data:the raiders' road and the raid watched (iq-m5-197) | 0.1 | 90 | 0 |
| sim:squads called home for a raid (iq-m5-197) | 21.3 | 450 | 0 |
| world:the new country (iq-m5-187) | 11.0 | 180 | 5 |
| advise:the new country | 0.0 | 900 | 1 |
| data:stress, nerve and earned traits (iq-m5-190) | 0.0 | 90 | 0 |
| sim:stress over months (iq-m5-190) | 21.8 | 450 | 0 |
| live:stress in contracts: no Shaken past its camp (iq-m5-190) | 625.9 | 720 | 15 |
| data:tenants and tales (iq-m5-188) | 0.3 | 90 | 2 |
| sim:tenants travel, tales settle (iq-m5-188) | 27.8 | 450 | 1 |
| advise:proposals from play | 31.6 | 900 | 2 |
| advise:couriers and camps | 21.6 | 900 | 1 |
| advise:the world builder | 23.7 | 900 | 3 |
| advise:the long road | 896.2 | 5400 | 1 |
| advise:the Treasury on the long road | 1569.3 | 5400 | 2 |
| advise:relics on the long road | 4907.7 | 5400 | 2 |
| data:a Company of six: seats, founders | 0.2 | 90 | 1 |
| sim:the extra seats in every situation | 22.9 | 450 | 1 |
| live:contracts with five and six | 299.7 | 720 | 8 |
| data:time away's worth and words | 0.0 | 90 | 0 |
| static:time away settled unseen | 0.0 | 45 | 0 |
| sim:time away on one clock | 16.8 | 450 | 0 |
| data:the Company's camp: library, area, words | 0.4 | 90 | 0 |
| sim:the Company's camp over weeks | 9.4 | 450 | 2 |
| live:the Company's camp: every happening played | 1.9 | 720 | 0 |
| data:others the whole way | 0.0 | 90 | 0 |
| live:others the whole way | 421.0 | 720 | 4 |
| live:foes notice the party (iq-m5-200) | 53.2 | 720 | 2 |
| static:waiting monsters: one reach (iq-m5-281) | 0.0 | 45 | 0 |
| data:calmer numbers (iq-m5-287) | 0.0 | 90 | 0 |
| data:calmer numbers in a played fight (iq-m5-287) | 28.6 | 90 | 1 |
| data:the battery saver (iq-m5-287) | 0.0 | 90 | 0 |
| live:waiting monsters | 116.8 | 720 | 4 |
| live:others join the Company's fights (iq-m5-200) | 140.9 | 720 | 7 |
| live:no lock holds the party (iq-m5-200) | 144.9 | 720 | 4 |
| live:no floor holds the party (iq-m5-200) | 14.4 | 720 | 1 |
| live:nobody stands about (iq-m5-204) | 148.4 | 720 | 4 |
| static:people lit as a whole, the whole screen | 0.0 | 45 | 1 |
| live:people lit as a whole | 36.3 | 720 | 1 |
| live:decision cards' buttons pressed | 17.4 | 720 | 1 |
| world:fire on its source | 0.0 | 180 | 1 |
| data:the audit's leftovers held | 0.0 | 90 | 1 |
| live:never a white-out in a fight | 206.5 | 720 | 1 |
| data:every grade a rank opens is charted and open (iq-m5-275) | 0.0 | 90 | 1 |
| static:the map to browse holds still (iq-m5-275) | 0.0 | 45 | 1 |
| data:the quest book one tap from where you look (iq-m5-289) | 0.0 | 90 | 1 |
| data:the dungeon card reads its master whole (iq-m5-289) | 0.0 | 90 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | 0.0 | 45 | 1 |
| tools:a watched scene keeps the game's pace: measured in the browser (iq-m5-289) | 20.8 | 5400 | 1 |
| data:a squad's contract no longer offered to watch (iq-m5-289) | 0.0 | 90 | 1 |
| sim:carried out, never strolling (iq-m5-289) | 4.0 | 450 | 1 |
| data:the hero page's INSTINCTS (iq-m5-289) | 0.0 | 90 | 1 |
| static:road scenes hold their frame | 0.0 | 45 | 1 |
| tools:road scenes hold their frame: every scene in the browser | 1035.4 | 5400 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | 0.0 | 45 | 1 |
| world:sleepers in their beds, every bed and facing (iq-m5-285) | 0.0 | 180 | 1 |
| world:sitters on their seats, every seat and facing (iq-m5-285) | 0.0 | 180 | 1 |
| data:the camp framed on the phones and held still (iq-m5-285) | 0.9 | 90 | 1 |
| sim:the camp struck before they go (iq-m5-285) | 0.1 | 450 | 1 |
| tools:the camp framed in the browser (iq-m5-285) | 93.1 | 5400 | 1 |
| data:road scenes by the way of travel, words that fit the hand | 0.0 | 90 | 1 |
| sim:road events on the leg they were staged for | 6.1 | 450 | 1 |
| live:town life: business, then a spread | 80.4 | 720 | 1 |
| data:camps, the build queue, loans: rules and words | 0.0 | 90 | 0 |
| sim:the build queue and loans over weeks | 21.5 | 450 | 3 |
| live:sleepers in every camp | 65.8 | 720 | 4 |
| data:epic journeys: the epics, words, tips, the director | 0.0 | 90 | 0 |
| static:epic journeys: the game waits, held, saved | 0.0 | 45 | 0 |
| live:epic journeys: the pilot played to its end | 1634.2 | 720 | 15 |
| data:camping inside a long dungeon: numbers, words, the model | 0.0 | 90 | 0 |
| live:camping inside a long dungeon: every night played | 790.6 | 720 | 8 |
| data:furniture in use: every piece used or exempt | 0.0 | 90 | 1 |
| world:furniture in use: a free side, never drawn over its user | 3.7 | 180 | 1 |
| live:furniture in use: used naturally, coming and going | 36.4 | 720 | 3 |
| data:building sites: stages, kit, poses | 0.0 | 90 | 1 |
| world:building sites: every stage drawn for every room and tier | 7.3 | 180 | 1 |
| live:building sites: the plot dressed, walls rising, builders at work | 6.4 | 720 | 1 |
| data:life in the Quarter: days, kinds, words | 0.0 | 90 | 0 |
| live:life in the Quarter: a played day | 27.8 | 720 | 8 |
| data:leaving together: words and paces | 0.0 | 90 | 0 |
| live:leaving together: gathered, then out by the entrance | 6.3 | 720 | 1 |
| data:packs on the road: every calling, front and back | 0.0 | 90 | 1 |
| static:packs on the road only | 0.0 | 45 | 0 |
| live:packs on the road: who wears them | 0.0 | 720 | 0 |
| data:a Company of five or six talks | 0.6 | 90 | 5 |
| live:everyone in a Company of five or six speaks | 22.8 | 720 | 6 |
| data:grand dungeons: widths, art, words | 0.0 | 90 | 0 |
| world:grand floors as built | 19.0 | 180 | 1 |
| live:grand contracts with four and six | 822.7 | 720 | 6 |
| world:the lair at the end of the way | 8.5 | 180 | 1 |
| live:the lair never passed and walked back to | 171.3 | 720 | 5 |
| data:dungeon walls built | 0.1 | 90 | 0 |
| live:the room peeked into, seen | 6.3 | 720 | 2 |
| data:keepers' rumours charted | 4.5 | 90 | 1 |
| sim:the Steward's relic bid under Save | 27.3 | 450 | 1 |
| sim:squads prefer a healer seat | 0.0 | 450 | 1 |
| sim:rivals drawn to the Company's dungeon | 26.5 | 450 | 1 |
| sim:the next stop holds | 3.0 | 450 | 1 |
| sim:raids come when they say | 6.7 | 450 | 1 |
| live:a toll not paid goes round | 3.9 | 720 | 1 |
| data:the Cult's last chapter said plainly | 0.0 | 90 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 45 | 0 |
| sim:two saves: exactly two, never one lost, never without the hold | 0.0 | 450 | 0 |
| data:letting a hero go: the hold, the card, tips, talk | 0.0 | 90 | 0 |
| sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling | 19.0 | 450 | 1 |
| sim:letting a hero go: reading it never changes the save | 1.8 | 450 | 0 |
| data:the save corpus and migrations | 3.2 | 90 | 1 |
| sim:earlier builds' saves load and play on | 101.3 | 450 | 0 |
| tools:earlier builds' saves in the real game | 1054.3 | 5400 | 0 |
| data:great days, goods on show, the Quarter's people | 0.0 | 90 | 0 |
| world:shops bigger and fitted out, the waterside | 3.0 | 180 | 0 |
| data:the water's edge in towns: the lap and its settings | 0.0 | 90 | 0 |
| world:the water's edge in towns | 3.1 | 180 | 0 |
| data:the water lapping and the boats bobbing | 0.0 | 90 | 0 |
| world:the lap at soft banks and on the realm map | 4.2 | 180 | 1 |
| data:the fight plan: callings, families, calls, edicts | 0.0 | 90 | 0 |
| live:the fight plan: every calling, several parties | 785.0 | 720 | 24 |
| live:the watchdog never skips ahead (iq-m5-257) | 145.8 | 720 | 19 |
| data:follow-ups: the elk, the Howe, watch again, keepers | 0.0 | 90 | 2 |
| world:a giant's furniture in the Howe | 0.2 | 180 | 1 |
| sim:squads' quests never move standing | 0.0 | 450 | 1 |
| static:the ground's stand-in while it bakes | 0.0 | 45 | 0 |
| sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216) | 1.1 | 450 | 1 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | 2.2 | 90 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | 0.1 | 90 | 0 |
| data:the Party Finder: rules and words | 0.0 | 90 | 0 |
| sim:the Party Finder: runs over weeks | 16.6 | 450 | 0 |
| sim:the Party Finder: the Company carries on or waits | 1.3 | 450 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | 15.9 | 180 | 7 |
| advise:what would want a 3D model next (iq-m5-216) | 8.0 | 900 | 1 |
| data:language: words that fit the speaker | 0.3 | 90 | 1 |
| data:five tiers for every room (iq-m5-218) | 0.0 | 90 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.0 | 180 | 0 |
| sim:rivals of five to eighty, warbands and the Steward's defence party (iq-m5-218) | 107.9 | 450 | 0 |
| live:the watchdogs: summary | 0.0 | 720 | 1 |
| tools:release checks | 2965.9 | 10800 | 16 |

