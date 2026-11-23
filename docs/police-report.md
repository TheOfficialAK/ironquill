# Audit & Logic Policing Engine: report

Build `iq-m5-330`, 2026-11-23 03:17 UTC, 8502 s (23427 s of checks across 3 workers). Tier: full. Layers: static, data, sim, live, tools, world, advise (full). 403 checks.

**22 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **142 warnings** · 693 notes · 11 proposals.

**The run fails:** 22 errors not in the baseline.

## Errors

- **logic** · G1 Miller's Barrow (paladin, ranger, mage, berserker): Brann ran a charge at 3.3 paces a second, past the top of 3.2.  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/run.js  
  _fix:_ seed 1100
- **logic** · G1 Miller's Barrow (knight, warlock, bard, cleric): Belra the Candle-Eater's charge crossed a wall cell between (14.9, 53.0) and (15.1, 53.0).  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/run.js  
  _fix:_ seed 1107
- **logic** · G3 Ashfen Barrows (knight, warlock, bard, cleric): Brann's charge crossed a wall cell between (41.0, 35.0) and (41.0, 35.0).  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/run.js  
  _fix:_ seed 2729
- **pace** · The pace has drifted past 15% from main (2dcf5eb): seed 6100: rankC was on day 456, now never reached.  
  _check:_ sim:the pace guard  
  _where:_ tools/police/pace.json  
  _fix:_ A change to the pace needs the user's sign-off; if it is agreed, store the new values with node tools/paceguard.mjs --store.
- **stillness** · quietbells (seed 931): Brynja (mage), a hero, stood still in a fight for over 6 s with no reason on floor 6 at 2834 s, at 73.6,71.7.  
  _check:_ live:the callings in a fight  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":true,"doing":null,"scene":null}; last reason between blows; goal arena at 68.5,58
- **stillness** · palewatch (seed 807741): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 4 at 2724 s, at 61.9,57.3.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":true,"pushOn":false,"doing":null,"scene":null}; last reason between blows; goal arena at 68,52
- **stillness** · sexton (seed 3967420): Odrin (mage), a hero, stood still in a fight for over 6 s with no reason on floor 2 at 464 s, at 11.5,25.6.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":null}; last reason search; goal quest at 18.5,10.5
- **stillness** · scene beyond_cultraid (seed 561): Cultist (mage), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 38 s, at 0,0.5.  
  _check:_ live:road scenes  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason between blows; goal none
- **stillness** · scene highwayman (seed 723087171): Wren (ranger), a hero, stood still in a fight for over 6 s with no reason on floor 1 at 29 s, at 21.2,16.7.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":null,"scene":"duel"}; last reason with the party; goal none
- **tactics** · A bow or a spell could neither see nor reach a foe in the fight for over 8 s 6 times (mage master 2; ranger master 4).  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **ui** · The UI audit: iPhone 17 Pro · changelog: dead end: A new HUNTS board on the Guild screen lists every beast, Rift and giant, and the last ten boss fights to watch again.  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro · changelog: dead end: A new HUNTS board on the Guild screen lists every beast, Rift and giant, and the last ten boss fights to watch again.  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro Max · svc-jeweller: tap: a button at 272,557 taps 29x44 CSS px (under 40)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 16 Pro Max · changelog: dead end: A new HUNTS board on the Guild screen lists every beast, Rift and giant, and the last ten boss fights to watch again.  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro Max · svc-jeweller: tap: a button at 272,557 taps 29x44 CSS px (under 40)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro Max · changelog: dead end: A new HUNTS board on the Guild screen lists every beast, Rift and giant, and the last ten boss fights to watch again.  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro installed · changelog: dead end: A new HUNTS board on the Guild screen lists every beast, Rift and giant, and the last ten boss fights to watch again.  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro installed · tab-company-back: press: "HUNT WITH SQUADS" at 101,299 141x143 is covered: a tap on it reaches "HUNT IT" at 47,340 284x28 (() => { const said = Q.A ? answerBeast(G, r.v, 'yo)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro installed · start-closed: press: "HUNT WITH SQUADS" at 101,299 141x143 is covered: a tap on it reaches "HUNT IT" at 47,340 284x28 (() => { const said = Q.A ? answerBeast(G, r.v, 'yo)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro installed · epic-waits: press: "HUNT WITH SQUADS" at 101,299 141x143 is covered: a tap on it reaches "HUNT IT" at 47,337 284x28 (() => { const said = Q.A ? answerBeast(G, r.v, 'yo)  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro installed · epic-end: press: "HUNT WITH SQUADS" at 101,299 141x143 is covered: a tap on it reaches "The Mirecoil, thrice-come, a f" at 39,239 300x200 (() => {})  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs
- **ui** · The UI audit: iPhone 17 Pro app · changelog: dead end: A new HUNTS board on the Guild screen lists every beast, Rift and giant, and the last ten boss fights to watch again.  
  _check:_ tools:release checks  
  _where:_ tools/uiaudit.cjs

## Warnings

- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, the Master Emeritus, Brann's old teacher, comes home to the Quarter with his wif"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:72  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "He takes the high seat at dinner with Brann beside him; Jasmine and Jovane have their own "  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:73  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Guild Master before Brann, who taught Brann the work. He lives in his own house beyond the"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:232  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('B"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:1233  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, Guild Master before Brann, lives at the Guild Quarter with his wife Jasmine and "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:319  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **gear G1** · The haul's contract did not finish.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ tools/police/gearG1.mjs
- **language** · Stagey phrasing nobody uses: 5 in 6095 lines heard (in situations; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 6 in 6095 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **logic** · The contract's own pace changed: check a watched scene still keeps the same.  
  _check:_ static:a watched scene keeps the game's pace (iq-m5-289)  
  _where:_ src/main.js frame
- **place first** · Kellbridge: 16% of a stay on its own things (the target is 20 to 30%).  
  _check:_ sim:place first  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 196 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 216 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 236 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · hobhollow (seed 2410): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 261 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 248 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 395 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 415 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 435 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 460 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 217 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 237 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 257 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · greyscar (seed 2622): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 282 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **relics** · Realm 5200: the guild came by no relic in the last 1,500 days of 4500.  
  _check:_ advise:relics on the long road  
  _where:_ src/sim/relics.js relicLuck
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 guilds together in iq-m5-291 (its own entry, guilds-together); M6.4 to M6.6 not yet.  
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
- **stash** · Tallow-gold Visor went into the stash though nobody would wear it (via company). (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 5 3:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Visor went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Staff went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Crook went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Greaves went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Throwing Axe went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Crook went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Talisman went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Recurve went into the stash though nobody would wear it (via company). (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Long Knife went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Amulet went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Amulet went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 15 16:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Longbow went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 15 16:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Talisman went into the stash though nobody would wear it. (seen 3 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 15 21:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Cuirass went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 20 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Sandals went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 20 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Gauntlets went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 20 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Hunting Bow went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 26 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Curved Dagger went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 26 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Bone Charm went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 26 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Recurve went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 26 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Bearded Axe went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 26 16:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Buckler went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 30 1:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Cuirass went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 32 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Bracers went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 32 2:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Talisman went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 32 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Gauntlets went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 35 9:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Slippers went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 36 13:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Grave Token went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 36 13:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Bone Charm went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 39 15:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Curved Dagger went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 4 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Hand Axe went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 4 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Gauntlets went into the stash though nobody would wear it (via company). (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Circlet went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Bone Charm went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Dirk went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Gloves went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 13 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Longsword went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 17 3:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Sabatons went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 17 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Band went into the stash though nobody would wear it. (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 17 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Talisman went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 22 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Boots went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 22 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Dirk went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 22 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Amulet went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 26 0:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Buckler went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 31 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Gloves went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 31 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Longsword went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 33 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Treads went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 35 6:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Helm went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 35 6:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Broadsword went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 36 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Treads went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 36 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Cuirass went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 36 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Saint's Relic went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 36 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Mitts went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 36 1:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Long Knife went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 7 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Helm went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 7 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Hauberk went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 12 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Greaves went into the stash though nobody would wear it (via carrier). (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 12 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Broadsword went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 12 5:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Dirk went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 12 9:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Cowl went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 15 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Hauberk went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 15 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Harp went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 15 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Cowl went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 15 23:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Cowl went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 18 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Long Knife of the Drowned Moon went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 19 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Bone Charm went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 19 20:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Talisman went into the stash though nobody would wear it. (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 19 20:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Gauntlets went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 23 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Greaves went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 23 21:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Greaves went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 25 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Rod went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 25 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Carved Die went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 26 15:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Dirk went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 26 15:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Visor went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 27 20:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Slippers went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 27 20:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Brigandine went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 28 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Vestment went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 28 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Sabatons went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 30 16:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Longsword went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 32 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Signet went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 35 18:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Cap went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 37 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Dirk of the Ashen Court went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 37 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Mace of Quiet Bells went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 37 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Flail went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 39 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Kite Shield went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 39 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Grimoire went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 40 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Band went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 40 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Bone Charm went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 2, day 40 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Curved Dagger went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 6 3:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Helm went into the stash though nobody would wear it (via company). (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 10 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Sandals went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 10 8:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Mitts went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 15 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Sandals went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 19 1:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Pendant went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 19 4:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Militia Broadsword went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 21 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Pendant went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 21 20:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Visor of Quiet Bells went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 22 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Curved Dagger of the Low Kings went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 22 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Brigandine went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 26 9:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Bracers went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 27 0:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Pendant went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 32 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Curved Dagger of Quiet Bells went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 32 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Saint's Relic went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 32 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sturdy Saint's Relic went into the stash though nobody would wear it.  
  _check:_ sim:guilds over weeks  
  _where:_ guild 3, day 37 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stillness** · brackley (seed 562): Wenna Flint (rogue), a other, stood still outside a fight for over 20 s with no reason on floor 2 at 290 s, at 32.9,18.5 (and 1 more of this kind there). Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":"walk","scene":null}; last reason work; goal explore at 57.5,28.5
- **stillness** · millers (seed 1229): Ottilie Crane (mage), a other, stood still outside a fight for over 20 s with no reason on floor 1 at 63 s, at 18.5,8.4. Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"doing":"walk","scene":null}; last reason work; goal explore at 29.5,36.5
- **stillness** · ashfen (seed 1854): Mags Thimble (knight), a other, stood still outside a fight for over 20 s with no reason on floor 3 at 930 s, at 29.5,40.8 (and 1 more of this kind there). Known, owned by work-ai227 (battle AI build 4) until 2026-11-25.  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":true,"doing":"walk","scene":null}; last reason work; goal push at 65,53.5
- **tooltips** · The tip "quality": its what is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "captain" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "stablesScene": its how is 362 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "setMark": its what is 255 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **world** · "famtable" has no use: nobody works or sits at it.  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/world/uses.js

## Notes

- **advise** · The new country could take: a shepherd and his flock on the High Fells' meadows in summer; ice-fishers' huts out on the Rimefields' mere in winter; deer at the Deepweald's edge at dusk; smoke from Fernhythe's charcoal clamps drifting over the trees (each the realm map's live layer, cosmetic).  
  _check:_ advise:the new country  
  _where:_ view/realmmap.js
- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 782 backs drawn of 782 wanted; 135 composed looks checked; the atlas 512 x 5889.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **bases** · 4 guilds, 30 days with a player's hand: 13 forward camps, 83 couriers and walkers home, couriers and camps 2.5% of income.  
  _check:_ sim:ledger, couriers, camps  
  _where:_ tools/police/bases.mjs
- **batch three** · 10 long stays in Thornby and nobody took up "hedgelay" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 10 long stays in Varrow Mill and nobody took up "loafmass" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · Played 10 long stays in each place of the third batch: town militia 16; highmoor threads 15 localfit 4 beggarking 2; saltmere localfit 6 gullrock 39 freetrade 14; cinderhold cutters 33 localfit 4 furnacenight 1; hrimgard holmgang 7 localfit 4 icefish 13; reedmarsh knotcords 14 localfit 6 lowwater 8; millbrook millwheel 10; thornby drovers 3; fenwick herbround 3 thatchbee 8; ashby cairns 1 burnerstale 10; coldwater passlog 12 lasthearth 6; gullhaven eggs 36 moontide 4; varrowmill patronask 4 seatcourt 38; ashcombe patronask 3 seatcourt 38 roadfeast 3; morrandt seatcourt 34 patronask 9 seathunt 33 holdnight 3; cragfoot fellguide 15 mulestring 106 felllamp 17; fernhythe felling 104 wealdmoot 10 firstloaf 13; stoneacre bounds 12 dressstone 107; kellbridge kellford 110 bridgevigil 19; saltcote firstsalt 10 saltpan 108; hythecross crossmarket 58 merepunt 102; westmarch sheepwash 12 shearing 105; withyholme withycut 106 basketweave 120; renown by place: town 10, highmoor 29, saltmere 111, cinderhold 3, hrimgard 21, reedmarsh 0, millbrook 8, thornby 0, fenwick 0, ashby 0, coldwater 15, gullhaven 8, varrowmill 12, ashcombe 3, morrandt 24, cragfoot 24, fernhythe 54, stoneacre 56, kellbridge 38, saltcote 0, hythecross 43, westmarch 18, withyholme 59; worst wound 6 h.  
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
- **batch two** · 10 long stays in Gullhaven and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Varrow Mill and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Ashcombe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Morrandt and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Cragfoot and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fernhythe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Stoneacre and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Kellbridge and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Saltcote and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Hythe Cross and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Westmarch End and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Withy Holme and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 10 long stays in each lasting place: courtday 28, launch 4, anviltrial 2, saga 3, stiltraces 7, regatta 0, barrowwatch 37, colt 11, wisps 32, clamp 26, flock 24, lifeboat 20; renown over all those stays, by place: town 99, highmoor 384, saltmere 110, cinderhold 44, hrimgard 141, reedmarsh 17, millbrook 99, thornby 178, fenwick 45, ashby 74, coldwater 311, gullhaven 271, varrowmill 113, ashcombe 71, morrandt 75, cragfoot 140, fernhythe 107, stoneacre 153, kellbridge 118, saltcote 148, hythecross 335, westmarch 276, withyholme 145.  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/pastimes.js
- **bestiary** · 22 families; the new ten breed at barrow 27, sylvan 16, bound 8, troll 30, giant 21, gloom 16, crone 16, wraith 26, brood 23, lurker 18 sites (counted by grade); masters: barrow 4, sylvan 4, bound 1, troll 3, giant 3, gloom 2, crone 2, wraith 2, brood 2, lurker 3.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **bodies** · Sim runs watched: 105; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 6; squeezed past a friend: 116; the longest overlap: 0.50 s.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 34 people in view, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 106 people in view, the longest overlap 0.17 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 2235; slipped through (last resort): 210.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **boss mechanics (iq-m5-226)** · 92 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 7 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · Sites laid out: 16; builders' jobs 384, poses mallet, haul, kneel, saw, hoist.  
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
- **calm numbers** · 6092 blows and heals' events, 2752 numbers made (45%), at most 8 in the air.  
  _check:_ data:calmer numbers in a played fight (iq-m5-287)  
  _where:_ src/view/floatnums.js
- **camp** · The forward camp: 12 sleepers counted in the small hours, 110 lines said.  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 9 lines in the quiet nights, 124 in the night's happenings (24 held back for the sleepers).  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 2 night(s), 66879 sleeper-ticks in bed (seeds 8806, 8807).  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/dungeoncamp.js
- **camp** · Guild 1: 38 camps and 34 happenings in 20 days.  
  _check:_ sim:the Company's camp over weeks  
  _where:_ src/sim/campnight.js
- **camp** · Guild 2: 36 camps and 37 happenings in 20 days.  
  _check:_ sim:the Company's camp over weeks  
  _where:_ src/sim/campnight.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **collections and M6 (CG1)** · every deed of War, Beasts and Together reached and read back; 8 curios and 2 beast relics from 8 kills; the rival's head drawn on its wall and carried home; the Hall of Fame's counts kept and read back alike; the cap held; the same twice  
  _check:_ sim:the collections catch up with M6: deeds reached, finds, a rival's head taken back (CG1)  
  _where:_ tools/police/coll310.mjs
- **collections and M6 (CG1)** · the chapters war, beasts, together (8, 9, 8 deeds), 8 beast curios, 3 beast relics, the great boards by tier, three Hall of Fame records and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/deeds.js
- **collections, the Rifts and the mythic grades (CG2)** · 27 Rifts closed (13 of the hardest kind): 3 relics, 8 curios, every deed past Grade VIII done and its skill learned; the Hall of Fame kept and read back alike; the same twice  
  _check:_ sim:the collections: the Rifts and the mythic grades (CG2)  
  _where:_ tools/police/coll310.mjs
- **collections, the Rifts and the mythic grades (CG2)** · 3 Rift relics in their own share, 8 Rift curios, the heart-shard, 9 deeds past Grade VIII, 6 new deeds of the Dungeons chapter, the Hall of Fame's Rifts and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/rifts.js
- **crash** · Swept 97 hourly and daily functions of the sim on a played guild, someone mending away and someone rejoining.  
  _check:_ data:the hourly and daily sim run without a crash (iq-m5-327)  
  _where:_ src/sim
- **crossings** · The washed-out bridge on day 1: mended by day 8, crossed new once (in play, on day 10; met while mended 2 times); 2 map ferries met under their own names.  
  _check:_ sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216)  
  _where:_ src/sim/roadcross.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 33, fords 21, bridges being mended 21 and mended 21 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **cult** · The Cult: a Grade II win -2, a Grade IV -6; the crusade -1.5 a day at rank D, -1 at A, held at 0; raids warned a day ahead yes; squads on urgent notices yes.  
  _check:_ sim:the Cult pushed back and its raids warned (iq-m5-327)  
  _where:_ src/sim/cult.js, src/sim/cultwarn.js, src/sim/squads.js urgentFor
- **deep seam** · 16 stays in Cinderhold: 8 shifts, 2 breakthroughs (an old tunnel, a geode).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **dialogue** · A mage's line is 82 letters long for a bubble: "I've read about the Sabatons of Quiet Bells. I didn't expect..."  
  _check:_ live:contracts  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **dismiss** · Letting a hero go: 14 refused states refused; 10 let go at the hall (2 squads took a new lead, 0 broke up), 1 in a town with the Company.  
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
- **docs** · src/sim/gearnames.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/hamlets.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/naming.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/rollnames.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/sights.js is not in CLAUDE.md's code map.  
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
- **docs** · src/sim/talklines/everydayFolk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/feastTre.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsCamp.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsDeep.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsHall.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsPairs.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsRoad.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsTown.js is not in CLAUDE.md's code map.  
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
- **docs** · src/sim/types.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/vaultfill.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/namelook.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/quarterlights.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/setfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/stature.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/trophyread.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/vaultdress.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/masses.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **dungeons** · Dungeons within three and six hours of the south's towns (the walk or the Company's own journeys): Saltmere 4/7, Gullhaven 3/7, Hrimgard 2/4, Fenwick 2/4, Cinderhold 2/5, Millbrook 1/6, Varrow Mill 2/3, Morrandt 1/1, Coldwater 1/4, Reedmarsh 1/5, Ashby 1/5.  
  _check:_ data:a fuller world: roads, dungeons, families  
  _where:_ src/sim/world.js
- **epic foes** · Epic runs: hidden 9, butt 4, puzzle 24, melt 36, pounce 9, dive 2, gust 1, gnash 3, tunnel 2, cavein 1, rot 4, bloom 3, thorns 2, rime 1, gale 2, whiteout 2.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ tools/epicfoes190.mjs
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _check:_ data:the epic quests' foes and puzzles  
  _where:_ src/sim/monsters.js
- **epics** · a Company of 4 at level 54: never beaten, so the carry back to a haven was not seen here.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Bell on Whitecrown: 67 game hours, 56 minutes at normal speed, 2 deeps, 0 beaten, renown +275.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Greenway to Larkspire: 82 game hours, 69 minutes at normal speed, 2 deeps, 0 beaten, renown +382.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Lost Caravan: 64 game hours, 53 minutes at normal speed, 2 deeps, 0 beaten, renown +333.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Ninth Level: 46 game hours, 38 minutes at normal speed, 2 deeps, 0 beaten, renown +286.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The White Causeway: 50 game hours, 42 minutes at normal speed, 2 deeps, 0 beaten, renown +202.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The Road to Ashgate: 60 game hours, 50 minutes at normal speed, 2 deeps, 0 beaten, renown +312.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **epics** · The pilot paid 234.6 renown an hour of the clock against 216.9 from 5 contracts at Grade VI (108%); 126 game hours, 105 minutes at normal speed.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **everyday talk** · 2043 everyday lines and exchanges for the Company, the guild's heroes, townsfolk, keepers, the household and other guilds; 501 fitted to a moment.  
  _check:_ data:everyday talk, fitted to the moment (iq-m5-307)  
  _where:_ src/sim/everyday.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 28 laid out, 24295 things placed (11817 sprites drawn as their 3D models, 12478 as lit sprites, of which 2840 indoors, 494 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 45178 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 18 laid out, 22741 things placed (7641 sprites drawn as their 3D models, 15100 as lit sprites, of which 745 indoors, 24 cramped by the catalogue's reasons, 0 lying low on the ground), 22740 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 60 laid out, 6649 things placed (1009 sprites drawn as their 3D models, 5437 as lit sprites, of which 519 indoors, 30 searched by the catalogue's reasons, 0 lying low on the ground), 1009 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 78 laid out, 9725 things placed (1198 sprites drawn as their 3D models, 8527 as lit sprites, of which 5388 woods by the catalogue's reasons, 0 lying low on the ground), 2857 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 3 laid out, 819 things placed (72 sprites drawn as their 3D models, 747 as lit sprites, of which 489 woods by the catalogue's reasons, 0 lying low on the ground), 333 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 3 laid out, 808 things placed (87 sprites drawn as their 3D models, 721 as lit sprites, of which 413 woods by the catalogue's reasons, 0 lying low on the ground), 111 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 6658 pieces of country in 42 chunks baked, 5718 casting their shadow, 1 with their own baked in, 939 field bounds lit as built, 0 under 5 px lying in the grass; 43 draws of the living layer read, each with its shadow.  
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
- **furniture in use** · Stood idle all of a played day (natural, never forced): boltrack, cutwheel, doorlantern, dovecote, f_beam, f_bedroll, f_stall_b, firepit, fishslab, garmentrail, goodsshelf, haywain, herbtable, hiderack, hotspring, mooring, netrack, orecart, sluicegate, spinwheel, stand, toychest, well.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 29 of 30 patrons in, 39 in the room; The Crown in Highmoor: 25 of 26 patrons in, 34 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 43 in the room; The Kingsroad Arms in Cinderhold: 30 of 30 patrons in, 40 in the room; The Iron Kettle in Millbrook: 22 of 22 patrons in, 36 in the room.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 120 of 143 kinds of furniture present were used (23 not); at most 5% of the pieces in sight in use at once (930 looks); 66614 looks at people at their piece, 0 out of reach, 364 off their spot. Kinds used by: staff 100, folk 46, hero 21, sitter 29, watch 1, lamplighter 1.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · 15653 pieces people use in five towns, the Quarter and a camp; 14172 (91%) with a free side, its user turned to it; 148 kinds; 18231 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **furniture in use** · Catalogue furniture: 198 used at their work, 23 seats, 12 beds, 131 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **gathering** · 23 places built: 90 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 3 guilds, 24 days: 155 pieces worn by the player's hand, 69 kept for a hero, 19 wounds tended by field care.  
  _check:_ sim:gear and care  
  _where:_ tools/police/gearcare.mjs
- **gear G1** · Damage a second across each calling's bases: knight 3.1%, ranger 0.0%, mage 0.0%, cleric 0.0%, paladin 3.1%, berserker 3.1%, rogue 4.6%, warlock 0.1%, bard 3.1%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 96%, ranger Longbow 95%, ranger Recurve 94%, mage Rod 91%, warlock Staff 101%, bard Arming Sword 98%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G2** · Fight affix cues in two contracts: chill 520, bleed 565, fin 282, skill 209, sear 570, link 234, wind 14.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js
- **gear G2** · 3 parties set down in the lair after pressing on each decide at once.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js pickGoal
- **gear G2** · Close quarters at +20%: +19% damage measured.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js fightAffix
- **gear G2** · Far shot at +20%: +19% damage measured.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js fightAffix
- **gear G2** · 7153 of 7800 affixes rolled with a range, 10.5% of them top rolls.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G2** · Damage a second across each calling's off-hand pieces: knight 0.3%, mage 2.2%, cleric 2.2%, paladin 0.4%, berserker 2.8%, rogue 0.2%, warlock 2.2%, bard 0.0%.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/bases.js
- **gear G2** · kit 0.78 (expected 4.10): master's health 117% of a full match; kit 0.98 (expected 4.10): master's health 117% of a full match; kit 1.22 (expected 4.10): master's health 117% of a full match; kit 1.56 (expected 4.10): master's health 117% of a full match.  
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
- **gear G3** · Powers fired in nine contracts: 45 of 45 (bell 363, dawnoath 242, barbs 214, swift 211, bloodprice 140, patient 135, snare 134, sunder 131, ...).  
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
- **grand** · Grand contracts played: 10, about 102 minutes each.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/run.js
- **grand** · Grand floors built: 387 at 27 great places (four and six); corridors carved wide 9113; barriers across them 476; chasms with their bridges 233; set pieces 667; rooms of other shapes 3966.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **grander casts** · 226 skills by stature 0 to 4: 63, 46, 45, 54, 18; foes in order at every grade; the dimming at most a sixth, the shake two pixels for a quarter second in a fight only; warnings drawn over every cast.  
  _check:_ data:grander casts (iq-m5-308)  
  _where:_ src/view/stature.js
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 7130 lines in the save (61 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 7443 lines in the save (75 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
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
- **hall rooms** · Rooms judged: 62; furnished 11% to 50% (median 29%); wall pieces 411; faults 0.  
  _check:_ live:the hall's rooms furnished, back walls standing  
  _where:_ src/view/hallrooms.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 37.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
- **handbook** · The handbook maps "the Master Emeritus", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Master Emeritus's house", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Truehold", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sights", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the south's hamlets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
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
- **handbook** · The handbook maps "the hunts board", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "boss fights to watch again", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "hunts with squads", which the policing's feature list does not know.  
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
- **handbook** · The page "Rare skills, tomes and deeds" tells a tome's odds and grade, the levels, every deed and the rite as the code has them; 91 rare skills' and the book's tips have a HOW and lead to it.  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **handbook** · Every way a curio is found (10 places in the sim) and every curio set is told on the page "Curios and the cabinet"; every curio's tip says how.  
  _check:_ data:how a curio is found, on its page  
  _where:_ src/view/handbook.js
- **heat and commissions (iq-m5-203)** · 900 days at the dial's top: 356 contracts, 249 under Heat; commissions posted 2652, met 1786, gold paid 43051; Heat deeds won1, clean1, won2, clean2.  
  _check:_ sim:Heat and commissions over months (iq-m5-203)  
  _where:_ src/sim/heat.js
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 320 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heroes** · Floor loot over 16 contracts: 282 pieces left by foes, 282 taken from the floor (117 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/run.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 1066 weapons and off-hands, 381 icons, 258 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **household** · 4 guilds, 30 days: 47 helpers taken on, 12 pieces bought in person away from the hall, the pack held at most 37 pieces, 0 lost or left behind.  
  _check:_ sim:household and pack  
  _where:_ tools/police/household.mjs
- **how** · 2234 tips say how to get, use or complete their thing (46 only describe); 94 handbook pages, 134 features each with a page; 2259 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **hunts** · the beasts made usable: company sent on day 7, 2 fights noted, 2 won; squads sent on day 68, 1 fight noted, 1 won; room sent on day 7, 2 fights noted, 2 won  
  _check:_ sim:the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330)
- **hunts** · the beasts made usable: 6 tips, the hunts page, the board's row and tile, the talk; the odds from 0.50 with one party to 0.75 with eight, under 0.9  
  _check:_ data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330)
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
- **iq-m5-324b** · Nights by the realm's clock: 11 made, 11 woken.  
  _check:_ live:dungeon nights by the realm's clock (iq-m5-324b)  
  _where:_ src/sim/dungeoncamp.js
- **item sets** · 4 Grade V contracts with whole sets worn: 5 set powers went off; 2 set pieces left beside a master, 2 carried out.  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/run.js
- **item sets** · Quest runs to a piece: 2.3 on average, 5 at the worst (never said to the player).  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Set pieces beside 6.0% of Grade V+ masters, the quest's own runs aside.  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Bad-luck protection only on the Company's own quest runs, sure by the end; quests open and close with the pieces; the only copy kept, seconds to seals, seals to a missing piece.  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 120 buildings to visit checked, each with someone in charge (51 keepers of the view's own, the rest the town's people, who open the talk card).  
  _check:_ data:the keeper's card in person only  
  _where:_ src/sim/keepertalk.js
- **keepers** · 69 keepers' rumours heard in person across the lasting places: 16 dungeons and 17 legends charted, once a stay each.  
  _check:_ data:keepers' rumours charted  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 12 bouts in 16 stays, 7 won.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **known** · A known failure was not seen: tools:release checks "/The UI audit: .* · tab-heroes-stash: edge: "[^"]*(materials the forge lacked|lacked sent for)[^"]*" crosses a slate/" (owner work-uifix203). If it is fixed, strike it from tools/police/known.json.  
  _check:_ tools:release checks  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/Low Kings' Rest \(seed 4368\): Brann and Brynja stood 0\.13 tiles/" (owner work-m66 (iq-m5-300)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:the fight plan: every calling, several parties "/A guard stands between its hero and its master only 2[0-9]%/" (owner work-m66 (iq-m5-300)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/Sexton's Cellar \(seed 4208\): Frost howe-caller and Shadow cult invoker stood 0\.1[0-9] tiles/" (owner main (fails on iq-m5-297, b4f945a)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/Ashfen Barrows \(seed 4301\): Bone archer and Bone archer stood 0\.1[0-9] tiles/" (owner rel/iq-m5-306 (hero stats move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:town life: doing what they say "/stood about or wandered with an activity set for over 3 s: market/" (owner main (flaky)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:town life: doing what they say  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: tools:the navigation round trip and the anti-flicker probe "/the realm map \(the Company\): .* swapped which is drawn in front and back again/" (owner main (flaky)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ tools:the navigation round trip and the anti-flicker probe  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:grand contracts with four and six "/ash \(seed 6157\): Brynja \(berserker\), a hero, moved faster than a run/" (owner work-m66 (iq-m5-300: hero stats move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:grand contracts with four and six  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/The Quiet Bells \(seed 4435\): Shadow wisp-thrower and Lantern-mother stood 0\.1[0-9] tiles/" (owner work-passive318 (passives move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **lair** · Contracts played: 5; floors turned to their end: 30; the end passed first: 0.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/run.js
- **lair** · Floors built: 372; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **language** · A guild played 16 days (seed 5150): 1388 lines in its save read as the player reads them.  
  _check:_ sim:language: the save as read  
  _where:_ tools/police/sim.mjs player
- **language** · Natural talk: 6095 lines heard (dungeon 1420, road scene 69, camp 313, town 108, hall 14, situations 2920, camp happenings 1251); answers 759 (12 with a topic each side), named 2.6%, stamped 1.5%, stiff 0.3%; long 78, repeat 23, stamp-repeat 6, feeling-announced 4, names-heavy 33, stagey 5, reply-offtopic 1, double-open 1. By ear: node tools/talkaudit114.mjs --sample=40.  
  _check:_ sim:language: natural talk  
  _where:_ tools/talkaudit114.mjs
- **language** · 5 contracts and a guild's days read for raw numbers: 1549 lines.  
  _check:_ sim:no raw numbers on any surface  
  _where:_ tools/police/numbers215.mjs
- **language** · 5 contracts played: 400 chronicle lines read for raw decimals (25 of them a hero fitting a find).  
  _check:_ sim:no raw decimals in the chronicle  
  _where:_ src/sim/run.js
- **language** · Line breaks: 1652 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 113473 lines from 412 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **language** · Talk for every new feature: 30 builds, 105 situations forced on and heard; the bank holds 866 lines, 408 exchanges, 163 for townsfolk, 113 for keepers, 135 for the household, 40 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · Words that fit the speaker: 21798 lines filled for 95974 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 2 turned away by a gate (the casting or the bubble) (conversations 1, battle banter 1); reasons: speaks of their blade without one 1, offers to heal, and cannot 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **leaving together** · Greywater, the Company: 4 gathered in 14 s, through the entrance by 22 s; Saltmere, the Company: 4 gathered in 20 s, through the entrance by 28 s; Greywater, a rival party: 3 gathered in 7 s, through the entrance by 14 s; the Guild Quarter, the Company: 4 gathered in 44 s, through the entrance by 50 s; a forward camp, one wounded: 4 gathered in 19 s, through the entrance by 45 s; the camp by the road, struck: 4 gathered in 14 s, through the entrance by 59 s.  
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
- **life in the Quarter** · the old seat in ruins (rank F): 8 people; sleep 34%, meals 12%, work 25%, their own time 29%. By group: hero 34/13/15/38, staff 33/11/36/20 (sleep/meals/work/own); on the move (awake) hero 18%, staff 18%. Free time: fire 1483, read 1207, pipe 818, walk 424, chat 374, hens 193.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 8 at table, sat down over 137 minutes; lunch 8 at table, sat down over 176 minutes; dinner 7 at table, sat down over 67 minutes; at most 9% of seats taken, at most 75% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 25 people; sleep 34%, meals 11%, work 31%, their own time 25%. By group: hero 34/12/9/46, staff 34/11/36/18, household 32/9/41/17 (sleep/meals/work/own); on the move (awake) hero 32%, staff 32%, household 52%. Free time: chat 1946, drink 1627, walk 1423, read 1305, fire 1208, game 1084, pipe 1014, pray 995, watch 938.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: breakfast 14 at table, sat down over 99 minutes; lunch 17 at table, sat down over 166 minutes; dinner 17 at table, sat down over 95 minutes; at most 12% of seats taken, at most 88% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 52 people; sleep 33%, meals 10%, work 35%, their own time 22%. By group: hero 30/9/24/37, staff 34/10/37/19, household 33/11/41/15 (sleep/meals/work/own); on the move (awake) hero 33%, staff 32%, household 52%. Free time: chat 7847, walk 5279, pray 4031, game 3648, fire 3636, read 3387, drink 3073, horses 2537, pipe 2272, watch 2086, fish 1716, bed 531, sit 97, dog 63, play 42.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 28 at table, sat down over 119 minutes; lunch 32 at table, sat down over 191 minutes; dinner 30 at table, sat down over 89 minutes; breakfast 28 at table, sat down over 57 minutes; lunch 30 at table, sat down over 138 minutes; dinner 28 at table, sat down over 114 minutes; at most 19% of seats taken, at most 83% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 38 of 41 people spent their own time differently from one day to the next.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 42 people; sleep 0%, meals 15%, work 60%, their own time 24%. By group: hero 0/15/36/49, staff 1/15/60/23, household 0/16/73/11 (sleep/meals/work/own); on the move (awake) hero 37%, staff 28%, household 45%. Free time: chat 2069, drink 1452, read 1438, fire 1159, game 1057, pipe 923, walk 684, pray 617, sit 314, horses 181, bed 121, play 97.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life steal** · Seen in fights: drain (warlock); blood (berserker); rogue (rogue); gear (rogue, paladin, warlock, knight, mage, ranger); smite (berserker, rogue, paladin, warlock, mage, ranger); the same results with the events off.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/run.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **lighting** · 47 people measured across 12 lit frames (19 of them cut by an edge when lit the old way).  
  _check:_ live:people lit as a whole  
  _where:_ tools/unitlight113.cjs
- **live** · Standing dressing under foot (iq-m5-209): 8 contracts; out of a fight 0.17% of hero-time on a piece's cell (beside a back wall at all: 6.9%), in a fight 0.55%; most at Miller's Barrow (Grade 1) 0.9%.  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/view/dundress.js
- **loans** · Loans: 4 set out, 10 home.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/loans.js
- **logic** · watched scenes: 2 kinds at the game's own pace with the Company camped  
  _check:_ tools:a watched scene keeps the game's pace: measured in the browser (iq-m5-289)  
  _where:_ tools/watchpace289.cjs
- **logic** · 3 contracts: the longest a foe stood unstirred in plain sight of the party 0.0 s (fails past 3 s).  
  _check:_ live:foes notice the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 6 contracts: 2745 ranged shots, the middle one from 6.1 paces (a quarter 4.9, three quarters 7.3); 12.4% of the ranged's fighting time within 3 of a blade; 175 dashes and leaps (52 charges run, 123 leaps), 3180 ticks of charging, none through a wall or past the top.  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/run.js
- **logic** · 6 scouted raids: the first blow 6, 6, 6, 6, 6, 6 paces from the gate, 6 held; unscouted, the same raids' first blows at 2, 2, 3, 3, 2, 2 (the late alarm kept).  
  _check:_ live:a scouted raid met at the gate (iq-m5-289a)  
  _where:_ src/sim/run.js turnOut
- **logic** · 6 contracts with a friendly party (6 met): 336 heals of the Company's reached them, 21 of theirs reached the Company.  
  _check:_ live:heals reach a friendly party (iq-m5-289a)  
  _where:_ src/sim/run.js friendHeal
- **logic** · 8 contracts in clear air and fog: 585 foe-ticks drawn waiting, 392 of them posed, 7 kinds of waiting (sway:sway, guard:shift, chant:idle, sway:idle, guard:idle, pair:mutter, guard:look); the largest step in a drawn alpha 0.125 a tick.  
  _check:_ live:waiting monsters  
  _where:_ src/view/waitfoes.js
- **logic** · Nobody held nose to nose: 5 contracts at Miller's Barrow and the Greywater Catacombs; the leader never stood more than 10 s making no way to a goal (the progress watchdog climbed 0 rungs in all).  
  _check:_ live:nobody held nose to nose (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · A cornered archer shoots: 6 of 6 archers set in a dead end with a blade before them loosed their bows.  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · Monsters never stand about ignored: 23 contracts at every grade (sites of different settings, a quest dungeon, grand floors); no living foe stood within 1.6 paces of the party for 8 s with neither side fighting; 2342 foes fell and a view that never saw them fall drew none, a watching view each only while it faded (37312 frames of fading).  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · 3 contracts in the Greywater Catacombs with a party of three at level 7: the longest with no new room, fight or puzzle 169 s (fails past 1200 s).  
  _check:_ live:no floor holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 6 contracts with the lost key: 15 locks met, 0 broken open, the longest held 160 s (fails past 300 s).  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 5 contracts: the longest anyone stood about 6.6 s (fails past 18 s).  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/dungeoncamp.js
- **logic** · The progress watchdog's rungs played naturally: 9 contracts at Grades 2, 4, 6 with its patience at 20 s: rungs climbed 1: 4, 2: 3, 3: 3, 4: 3; 21 floors left down their stairs, 3 walked out, 3 barriers broken by a hero at them (0 at the watchdog's call).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js
- **logic** · Carried out, never strolling: 9 rescues borne on litters and shoulders, 4 lost fights carrying their fallen.  
  _check:_ sim:carried out, never strolling (iq-m5-289)  
  _where:_ src/sim/run.js carryBeat
- **logic** · THE GUILD'S BONDS read against 2 played saves, their edge cases and a hundred-hero guild: 769 pairs, every one read right, nothing written.  
  _check:_ sim:the guild's bonds read right against the save (iq-m5-292)  
  _where:_ src/sim/bondread.js
- **logic** · Reaches: ranger 9, mage 9, warlock 9, bard 8.25; foes skel_archer 8.25, gravecaller 8.25, r_ranger 9, r_mage 9; roles archer 8.25, caster 7.5, summoner 6.75.  
  _check:_ data:the ranged reach half as far again (iq-m5-289a)  
  _where:_ src/sim/classes.js
- **logic** · Every grade a rank opens is charted and open; every story dungeon reachable (the Crypt of Ash from rank S).  
  _check:_ data:every grade a rank opens is charted and open (iq-m5-275)  
  _where:_ src/sim/realm.js
- **logic** · A squad's contract, a lent hero's day and a Party Finder run are told in the feed, no longer offered to watch (the user, 14 Nov); rescues and the Cult's raids are.  
  _check:_ data:a squad's contract no longer offered to watch (iq-m5-289)  
  _where:_ src/sim/beyond.js WATCHABLE
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **long road** · rank E on day 12 (0 real days), rank D on day 136 (3 real days), lv20 on day 141 (3 real days), rank C on day 459 (9 real days), lv40 on day 558 (11 real days), rank B on day 1182 (24 real days), lv60 on day 1426 (29 real days); at day 1500: rank B, renown 99,410, top level 61, gold 64,038.  
  _check:_ advise:the long road  
  _where:_ seed 4100, 1500 days, no player input
- **meetings** · A ask party at Brackley Fort worked its own way and never crossed the Company's (iq-m5-110: they work the whole dungeon; tools/police/others110.mjs holds the meetings).  
  _check:_ live:meetings inside, beyond the dungeon  
  _where:_ src/sim/meet.js
- **memory** · The trims let go only of idle art; a change of scene and the sweep trim; the safety valve runs once on frames kept slow.  
  _check:_ data:memory kept in bounds: the trims (iq-m5-325)  
  _where:_ src/view/memtrim.js
- **memory** · main.js trims its towns and the caches on every trim; no trim touches the offline shell or the saves.  
  _check:_ static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325)  
  _where:_ src/main.js
- **memory** · A long watch held: heap at most 86.8 MB, canvases at most 78.96 Mpx, towns kept at most 3; the next round's peaks 86.8 MB and 78.96 Mpx against the first's 77.9 and 63.84.  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/memwatch325.cjs
- **memory** · town:saltmere: the fullest trim left a paused screen as it was (0 pixels, 0 on their own).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/memwatch325.cjs
- **memory** · hall: the fullest trim left a paused screen as it was (0 pixels, 0 on their own).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/memwatch325.cjs
- **memory** · realm: the fullest trim left a paused screen as it was (0 pixels, 0 on their own).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/memwatch325.cjs
- **memory** · run:catacombs: the fullest trim left a paused screen as it was (5 pixels, 2 on their own).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/memwatch325.cjs
- **memory** · After a full trim the game loaded and played with the network cut (clock 4436 to 4503; caches iq-m5-330,iq-start).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ sw.js
- **monbacks** · 107 monster backs drawn of 107 wanted; 63 side-on looks on their gaits; 70 of 70 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **mood** · Two real contracts: 140 conversations told, 36 of them mood exchanges.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/talk.js
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **names** · 162 named pieces in a played guild, every name its own; a second unique made one of a kind; named the same twice.  
  _check:_ sim:a played guild's pieces each named once (iq-m5-304)  
  _where:_ src/sim/naming.js
- **names** · 350 fixed names, none alike; checked against 994 names of the world.  
  _check:_ static:every gear name its own (iq-m5-302)  
  _where:_ src/sim/gearnames.js
- **names and looks** · 29 looks from names and marks, each drawn on a test blade and none black; the card's words and a named legendary's line; tips and the page.  
  _check:_ data:the name is the look (iq-m5-304)  
  _where:_ src/view/namelook.js
- **next stop** · 2 guilds, 8 days: the next stop read 4608 times and through 14 contracts; it changed 44 times, never back and forth.  
  _check:_ sim:the next stop holds  
  _where:_ src/realm.js pickSalt, src/sim/company.js stewardPreview
- **nightcamp** · Contracts played: 8; nights inside: 17 (the summary model 15); happenings: 10, of them fought: 3.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/dungeoncamp.js
- **opening** · 6 contracts, 248 fights: 561 foes took their beat, 186 charged or lay in wait, 376 heroes readied, the party saw them first 12 times; still with no reason 0.  
  _check:_ live:fights start realistically: the beat, ambushers, nobody still (iq-m5-327)  
  _where:_ src/sim/opening.js, src/sim/run.js openBeat, openFight
- **opening** · The opening: a foe's beat 0.75 to 1.25 s, a hero's 0.2 to 0.50 s; 4 banter kinds, 156 lines (kept private).  
  _check:_ data:fights start realistically (iq-m5-327)  
  _where:_ src/sim/opening.js, src/sim/run.js openBeat, openFight
- **others** · 18 contracts with others forced in: met in 18; the longest anyone stood idle outside a set piece 3.5 s; endings ahead 3, back 8, beaten 4, robbed 3.  
  _check:_ live:others the whole way  
  _where:_ src/sim/others.js
- **others** · 9 contracts with others: joined a fight in 5, stood off in 2, 449 shots of theirs; the longest a friend stood by a fight 0.2 s (fails past 4 s).  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/meet.js
- **outskirts** · Round the towns: Reedmarsh eeltrap 4; Fenwick withyfence 35, peatbank 5, peatstack 6; Cinderhold slagheap 6, fallenframe 4, spoilheap 6, rails 1, f_orecart 1; Ashby spoilheap 10, rails 2, f_orecart 3, fallenframe 1, slagheap 4, oldadit 1. Past the scenes' edges: fen road 7, fen woods 8, fen camp 7, fen ford 7, fen bridge 7, fen ferry 8, ash road 6, ash woods 8, ash camp 6, ash ford 6, ash bridge 4, ash ferry 8.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **pace** · The pace guard, 500 days: seed 4100: lv20 141, lv40 never, rankD 136, rankC 459, renown300 8917; seed 6100: lv20 135, lv40 never, rankD 132, rankC never, renown300 8345.  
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
- **place first** · Saltmere: 32% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 29% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 27% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 28% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 25% of a stay on its own things.  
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
- **place first** · Ashcombe: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Morrandt: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cragfoot: 22% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fernhythe: 20% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Stoneacre: 18% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Saltcote: 22% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Hythe Cross: 18% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Westmarch End: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Withy Holme: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **puzzles** · Contracts played: 24; puzzles solved 77, forced 5, left for the long way round 0 (last floors).  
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
- **quests** · Quest contracts played: 32; the aim met in 25.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/questrun.js
- **quests** · 2 guilds, 30 days: 6 pursued (6 in hand in time), 2 haggles, 7 choices answered, 1 quests late, 2 lapsed; the story's step gaps 2, 16, 2, 6, 6, 0, 2, 14, 2, 7 days.  
  _check:_ sim:the quest rework: pursued, haggled, chosen, paced  
  _where:_ src/sim/questlog.js
- **quests** · 2 guilds, 30 days: 8 quests tracked, 8 worked; 1085 posts on the wall (18.1 a day).  
  _check:_ sim:quests worked, the wall  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 8 opened (relic 1, escort 2, rescue 3, lair 2), 8 done, 5 people home again.  
  _check:_ sim:quest dungeons over weeks  
  _where:_ src/sim/questdungeons.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _check:_ data:the quest rework: givers, terms, choices, limits  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 76; the wall builds from 615 parts.  
  _check:_ data:scene closings, the quest log, the wall  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _check:_ data:quest dungeons  
  _where:_ src/sim/arcs.js
- **queue** · In the player's hands: queued chapel1, chapel2, forge1, yard1; started chapel1, chapel2, forge1, yard1.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **queue** · The Steward building: queued archive1, chapel1; started archive1, chapel1, barracks1, forge1, tavern1, infirmary1, maproom1, yard1, vault1, barracks2, forge2, armoury1, yard2, tavern2, infirmary2, trophy1, barracks3, forge3, armoury2, yard3.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **raiding rival halls (iq-m5-276)** · 8 raids on rival halls, 7 won; the last guild raided by rivals 1 times.  
  _check:_ sim:raids on rival halls over weeks (iq-m5-276)  
  _where:_ tools/police/raid276.mjs
- **raids** · 6 guilds, 50 days: 6 raids scouted, 6 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _check:_ sim:raids come when they say  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 95 dungeons' pictures, 283 roads and streets walked (964 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **realm map** · Thawmoot: 99 chunks; eeltrap 52, game:deer 18, game:hare 46, game:heron 30, hedge 1286, mill 15, peat:cut 21, peat:stack 31, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 731, wattle 30, well 7, withy 116, work:adit 10, work:frame 8, work:pit 14, work:rails 39, work:scrub 69, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.9% (0.9% before iq-m5-209, 2.0% without the pass), cinder 5.2% (7.9% before iq-m5-209, 9.4% without the pass), heartland 4.6% (3.0% before iq-m5-209, 6.3% without the pass), vellmarch 3.8% (3.8% before iq-m5-209, 4.3% without the pass), gloamfen 1.0% (1.1% before iq-m5-209, 1.1% without the pass); Heartland hedge pieces 1225 (2138 before); placing 76 ms a chunk (75 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **realm map** · Deepwinter: 99 chunks; eeltrap 52, game:deer 18, game:hare 46, game:heron 30, hedge 1286, mill 15, peat:cut 21, peat:stack 31, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 731, wattle 30, well 7, withy 116, work:adit 10, work:frame 8, work:pit 14, work:rails 39, work:scrub 69, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.9% (0.9% before iq-m5-209, 2.0% without the pass), cinder 5.2% (7.9% before iq-m5-209, 9.4% without the pass), heartland 5.3% (3.4% before iq-m5-209, 7.3% without the pass), vellmarch 3.8% (3.8% before iq-m5-209, 4.3% without the pass), gloamfen 1.0% (1.1% before iq-m5-209, 1.1% without the pass); Heartland hedge pieces 1225 (2138 before); placing 67 ms a chunk (61 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **relics** · Realm 4100, day 4500: the guild holds 19 relics (12 podiums), rivals 5; free on the road 12, for the dealers 5; in the last 1,500 days the guild came by 1 and the auction offered 24.  
  _check:_ advise:relics on the long road  
  _where:_ tools/relicsupply.mjs
- **relics** · Realm 5200, day 4500: the guild holds 20 relics (12 podiums), rivals 0; free on the road 10, for the dealers 10; in the last 1,500 days the guild came by 0 and the auction offered 26.  
  _check:_ advise:relics on the long road  
  _where:_ tools/relicsupply.mjs
- **renown caps** · Saltmere: 111 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Fernhythe: 54 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Stoneacre: 56 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Kellbridge: 38 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Hythe Cross: 43 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Withy Holme: 59 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **rival layouts** · 80 halls built (40 guilds at two ranks): 50 laid out the other way about, every one crossed by the raiders to the hall and the stair, every door onto floor, each the same built twice and none like another.  
  _check:_ data:rival compounds laid out their own way (iq-m5-306)  
  _where:_ src/sim/hallgrid.js
- **rivals** · 2 guilds, 90 days: 9 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _check:_ sim:rivals drawn to the Company's dungeon  
  _where:_ src/sim/rivals.js pullTo
- **road scenes** · Road events by staged and fired leg: foot>foot 27, coach>coach 16, foot>camp 30, boat>boat 2.  
  _check:_ sim:road events on the leg they were staged for  
  _where:_ src/sim/events.js
- **rules** · 151 rule lines in CLAUDE.md, 171 ledger entries: 159 held by checks (5 with a gap noted), 0 by eye only, 13 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-330); add them at release: node tools/savecompat.mjs --make .  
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
- **scenes** · Story step "arc:main2" on the road has no scene.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js
- **scenes** · Story step "arc:main4" on the road has no scene.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js
- **scenes** · Story step "arc:main5" on the road has no scene.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js
- **scenes and portraits** · 416 busts painted (52 people, 8 expressions), with blinks, breaths, speech and both facings.  
  _check:_ data:scenes and portraits: the rig, the layouts, the tips  
  _where:_ src/view/bustrig.js
- **seats** · In Greywater: 158 seats, 18 people sat down in 60 s (at most 10 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 436 seats, 118 people sat down in 60 s (at most 44 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 740 seats, 80 people sat down in 60 s (at most 25 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 61 seats, 10 people sat down in 60 s (at most 7 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 152 seats, 19 people sat down in 60 s (at most 19 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1547; people who sat down: 245; faults: 0.  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats in the registry: 25 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **sets look the part** · A hero in a whole set noted once, for the feed and the talk.  
  _check:_ sim:a whole set noted once (iq-m5-305)  
  _where:_ src/sim/sets.js
- **sets look the part** · 6 full-set marks front and back, trims for every calling of each set's type, the mark only on a hero of its type, the call naming the set or SET COMPLETE!, tips and the page.  
  _check:_ data:sets look the part (iq-m5-305)  
  _where:_ tools/art/sets305.py
- **sheets** · 78 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, annals, tomes, warrecord, waitroom, changelog, rival, games, commission, buildq, lodgings, curios, runcard, graid, beyond, fitpick; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, raids, allies, handbook, settings, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, calendar, bonds, recruits, stash, relics, finder, company, site, place, group, feed, hunts, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 25 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sights** · Through the trip engine, 120 days from Highmoor: 13 stops planned, 13 reached; the sights by the planner over 480 journeys: 120 stops (whitehorse 12, ninemaids 17, blacksands 14, ashlow 16, drownedtower 11, slaggiant 13, kellwood 10, beaconhill 15, gulllighthouse 12).  
  _check:_ sim:sights: the Steward stops only on the way, never twice a month, capped (iq-m5-309)  
  _where:_ src/sim/sights.js
- **sights** · 9 sights and 6 hamlets placed, drawn, tipped and talked of.  
  _check:_ data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309)  
  _where:_ src/sim/sights.js
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _check:_ data:numbers the user signed off  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 236 cast skills, each its own animation: the closest pair (c_renew, p_light) shares 73% of its shapes (fails at 75%).  
  _check:_ data:every skill its own animation  
  _where:_ src/view/spellbook.js
- **skill fx** · 262 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.38% of a dark view near white (p_interv); 106 foe moves each drawn, warnings red and orange, theirs never gold.  
  _check:_ data:skill and foe effects  
  _where:_ src/view/spells.js
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _check:_ sim:squads prefer a healer seat  
  _where:_ src/sim/squads.js form
- **stillness** · The watchdogs: 1420 runs and maps watched (findings from 5 checks: quest dungeons played, bodies take up space, road scenes, epic journeys: the pilot played to its end, the watchdog never skips ahead (iq-m5-257)), 75984 units watched over 12510945 ticks: still with no reason 4, sprinting 0, never noticing 0, another party standing by 0, fights stalled 0; the way forced 13 times.  
  _check:_ live:the watchdogs: summary  
  _where:_ src/sim/watchdog.js, src/sim/progress.js
- **straggle** · Contracts watched: 55; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 6 s; regrouped by the last resort: 1.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/run.js
- **stride** · dungeons, heroes exploring: 5781 steps at about 2.4 m/s (1.48 tiles a second; run 35% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.9 (95th 22.0); the feet at most 5.4 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, foes: 321 steps at about 2.9 m/s (1.84 tiles a second; run 1% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 12.2 (95th 21.2); the feet at most 4.3 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, beasts and crawlers: 156 steps at about 2.9 m/s (1.81 tiles a second; run 74% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 5.8 (95th 18.4); the feet at most 6.5 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, heroes in a fight: 2101 steps at about 4.4 m/s (2.72 tiles a second; run 82% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 12.0 (95th 20.4); the feet at most 6.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, heroes on the road: 469 steps at about 3.2 m/s (2.00 tiles a second; run 86% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 18.2 (95th 21.2); the feet at most 5.0 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, people and foes on the road: 97 steps at about 6.4 m/s (3.97 tiles a second; run 96% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 18.4); the feet at most 6.1 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, defenders in a raid: 88 steps at about 4.5 m/s (2.84 tiles a second; run 80% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 11.4 (95th 21.2); the feet at most 6.3 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, raiders: 229 steps at about 3.9 m/s (2.41 tiles a second; run 85% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 18.8); the feet at most 5.4 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, townsfolk: 6049 steps at about 1.9 m/s (1.19 tiles a second; run 8% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 15.1 (95th 30.1); the feet at most 4.8 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, animals in town: 828 steps at about 0.9 m/s (0.55 tiles a second; run 27% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.8 (95th 26.0); the feet at most 5.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, the Guild Quarter's people: 13 steps at about 1.0 m/s (0.64 tiles a second; run 5% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 28.6 (95th 30.4); the feet at most 4.4 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, animals in the Quarter: 345 steps at about 1.8 m/s (1.11 tiles a second; run 92% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 19.7 (95th 32.1); the feet at most 6.0 px from the hips (99th).  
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
- **swap** · Changes to the extra seats played in 13 situations, no breaks. hall (at the hall): Ysolde Marr with the Company after 1 h, Pell Ashdown away from it after 1 h and home after 1 h; town (resting in fernhythe): Ysolde Marr with the Company after 35 h, Pell Ashdown away from it after 35 h and home after 50 h; sitecamp (camped at catacombs): Ysolde Marr with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 14 h; delve (inside a dungeon): Ysolde Marr with the Company after 29 h, Pell Ashdown away from it after 29 h and home after 33 h; road (on the road): Ysolde Marr with the Company after 116 h, Pell Ashdown away from it after 116 h and home after 120 h; carried (with the one leaving carried wounded): Ysolde Marr with the Company after 14 h, Pell Ashdown away from it after 14 h and home after 15 h; healers (with the one leaving away with the healers): Ysolde Marr with the Company after 4 h, Pell Ashdown away from it after 1 h and home after 80 h; onsquad (with Corwen Lisle out on a squad's contract): Corwen Lisle with the Company after 11 h, Pell Ashdown away from it after 11 h and home after 12 h; camp (at the forward camp highmoor): Ysolde Marr with the Company after 26 h, Pell Ashdown away from it after 26 h and home after 47 h; twice (camped at catacombs): Garran Holt with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 15 h; add (added resting in fernhythe): Ysolde Marr with the Company after 59 h, nobody leaving; empty (emptied resting in fernhythe): nobody new, Pell Ashdown away from it after 1 h and home after 33 h; six (camped at catacombs): Ysolde Marr with the Company after 8 h, Pell Ashdown away from it after 8 h and home after 12 h.  
  _check:_ sim:the extra seats in every situation  
  _where:_ tools/police/swap.mjs
- **swap** · Larger dungeons for five or six: 27 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _check:_ data:a Company of six: seats, founders  
  _where:_ src/sim/trip.js bigOf
- **tactics** · Line-ups 8 at Grades 2, 5: 3335 plans, 90% of blows on the called foe, 1% of rethinks leave a living focus, longest fight 85 s; foe archers at the back line 26% (I, II) and 38% (V up), brutes at the front 87%; 27 line-ups planned for, 18 paths.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Several parties: 23206 ally-ticks teamed up, 1436 foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally 6.6% of 14794 shooting ticks; a rival's brawl fought; 10 road fights, 168 plans; 2 raids planned for.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · The ground: 4 line-ups at Grades 3, 5, Careful with Hold the doorways and Steady, 442 fights: 2 pulls and 19 passages held (3 line-ups), 158 s held, 17 regroups (chased, joined); a friend standing in the firing lane 8.8%, the back line in cover 49.9%, the cleric 2.7 paces from the tank; foes: 1390 ticks screened, 1979 ticks hanging back, 33 flights.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Freezes and retreats: 21 contracts (15 at level, Grades 2, 4, 6; 6 four levels under with three heroes), 165 fight-minutes: 0 group freezes, 0 heroes idle over 6 s, 0 left behind; wins 12 at level and 6 under; retreats tried 4, got clear 2; 65 stair reads, turned back 0 at level and 0 under.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Timing and leaders: 27 contracts (9 line-ups at Grades 3, 5, 7, 17 paths): stuns in hard fights 350 (70% on danger); big skills kept 4071 times near 70 lairs, 509 spent in a master's or lieutenant's fight, 20% (51 of 257) still coming back when a master or lieutenant was met; 1120 heavy blows on a marked foe, 22242 waits for a mark; 93 heals and wards ahead (37 met by the blow), 40 of 492 telegraphed blows met so; 202 masters' calls, servants on the called 63%; 7712 guard ticks, between 31%; 136 summonings by the back line; 15 road fights (0 lost), blades on the call 75%; 3 raids.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **talk bank moods** · 2093 bank lines read: every key a known mood or the situation's own; 96 written with a mood read as its nearest.  
  _check:_ data:talk bank moods the engine knows (iq-m5-307)  
  _where:_ src/sim/talkbank.js
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
- **talk everywhere** · 368 kinds of event in 33 families; every Company voice has fitting lines for 368, some for 0, none for 0.  
  _check:_ data:talk everywhere: every event kind has its row and its lines (iq-m5-307)  
  _where:_ src/sim/talkhook.js
- **talk147** · cleric (the newcomers in their first weeks): dungeon talk Brann 25%, Wren 22%, Odrin 16%, Brynja 13%, Mirela 25%; chatter Brann 19%, Wren 18%, Odrin 19%, Brynja 18%, Mirela 27%; newcomer lines 31 in the dungeon, 72 in the views; group exchanges 2 in the dungeon, 8 in the views.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/talk.js
- **talk147** · knightRogue (the newcomers in their first weeks): dungeon talk Brann 26%, Wren 17%, Odrin 15%, Brynja 13%, Tamsin 18%, Corwin 13%; chatter Brann 16%, Wren 14%, Odrin 17%, Brynja 15%, Tamsin 18%, Corwin 21%; newcomer lines 7 in the dungeon, 74 in the views; group exchanges 2 in the dungeon, 3 in the views.  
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
- **talk326** · Talk over 21 days of a played guild: 3059 lines (road 86, dungeon 1587, camp 1016, town 316, hall 54); looking back 0.0% (worst span 0.0%), 0 memories, 0 come round inside 14 days; distinct lines a hundred: mean 96, worst 88; the talk proper 1424 lines, looking back 0.0%, 996 distinct (counts only).  
  _check:_ sim:memories rare and earned, talk varied  
  _where:_ src/sim/talk.js, src/sim/chitchat.js, src/sim/mood.js, src/sim/talklines/friends.js
- **talk326** · Friends' talk: 704 lines and 368 exchanges (351 drifting on past their answer, 53 left hanging) over 5 places and 13 voices; 21 running jokes between particular heroes (counts only).  
  _check:_ data:friends' talk whole  
  _where:_ src/sim/talklines/friends.js
- **tenants and tales (iq-m5-188)** · New tenants in 24% of 5700 resettlings worked out.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/tales.js
- **tenants travel, tales settle (iq-m5-188)** · 5 sites held or sought by new tenants, 14 tales told, 6 settled, in the guilds played.  
  _check:_ sim:tenants travel, tales settle (iq-m5-188)  
  _where:_ src/sim/refill.js
- **the chase** · A copy for each hero of the type, the quest open until each has the whole set and again when one is lost; fitted armour and refitting, renewing within the limit, the forge's piece as chosen, the Steward's set plan never over your pick, one whole set at a time, the drop's chance unchanged.  
  _check:_ sim:the chase for sets: copies, refits, renewing, the Steward's plan (iq-m5-303)  
  _where:_ src/sim/sets.js
- **the five ticks (iq-m5-265)** · guilds played: 7 road tales heard, 6 settled on the roads travelled, 0 new tenants seen for themselves  
  _check:_ sim:the five ticks played (iq-m5-265)
- **the five ticks (iq-m5-265)** · 183 resettlings with new tenants: the news wrong about 31% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the great beasts (iq-m5-277)** · a hunt (179.9 s, slain) and a guild's beasts over 20 days the same twice  
  _check:_ sim:the great beasts the same twice (iq-m5-277)
- **the great beasts (iq-m5-277)** · the fight's ranking: 3 hunts won, each naming its top five and best healer, the first's prize at the grade's best rarity and kept for them, the healer's lesser; another guild's winner takes it home; no XP or renown  
  _check:_ sim:the fight's ranking: harm, healing, prizes (iq-m5-289)
- **the great beasts (iq-m5-277)** · the Company hunting at rank D: 4 beasts, 4 cards, 3 hunts (3 won), 0 giants, rivals 1 kills in 1 tries; rivals hunting what the Company lets go: 3 beasts, 7 cards, 0 hunts (0 won), 0 giants, rivals 3 kills in 16 tries; the dragon at rank S: 3 beasts, 3 cards, 2 hunts (2 won), 1 giants, rivals 0 kills in 0 tries  
  _check:_ sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)
- **the great beasts (iq-m5-277)** · 54 battlefields built (9 kinds in six countries): large, walkable, three ways in or more, with cover; every beast's fields laid four ways (at most 64% alike) with its own spoor  
  _check:_ world:the great beasts' battlefields (iq-m5-277)
- **the great beasts (iq-m5-277)** · 8 kinds in three tiers, each with art, homes, fields, moves drawn and a trophy; tips, page, deeds, the end game's mark and the talk in place  
  _check:_ data:the great beasts: kinds, tiers, art, tips (iq-m5-277)
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the mass grammar** · 19 Quarter buildings shaped by their masses at tier V, every mass inside its footprint; homes keep the old box.  
  _check:_ data:the mass grammar: masses inside their footprints (iq-m5-306)  
  _where:_ src/world/masses.js
- **the path's second step (iq-m5-319)** · Six contracts at Grade V: 17 of 18 carried skills cast (323 casts), the same twice; the moment marked once at rest.  
  _check:_ sim:the path's second step: every form skill cast, the moment at rest (iq-m5-319)  
  _where:_ src/sim/pathforms.js
- **the path's second step (iq-m5-319)** · The widest path's dungeon header is 181 units today; every form's held to 181.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/view/calling.js
- **the path's second step (iq-m5-319)** · 18 higher forms, each its own title, two skills, cast, icons and look front and back.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/sim/pathforms.js
- **the Quarter's lights** · The lights are the view's alone: the sim's hall grid is unchanged.  
  _check:_ sim:the Quarter's lights are the view's alone (iq-m5-306)  
  _where:_ src/sim/hallgrid.js
- **the Quarter's lights** · Rank F: {"door":0,"lane":0,"square":0,"greens":0,"brazier":1,"founders":2}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank E: {"door":17,"lane":20,"square":0,"greens":0,"brazier":4,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank D: {"door":19,"lane":20,"square":4,"greens":0,"brazier":3,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank C: {"door":20,"lane":20,"square":4,"greens":5,"brazier":3,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank A: {"door":33,"lane":20,"square":4,"greens":5,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the treasure room** · The treasure room follows what it holds (more gold, more coin; a raid, less), the walkway is kept and the raid's map is unchanged.  
  _check:_ world:the treasure room filled by what it holds (iq-m5-311)  
  _where:_ src/view/vaultdress.js
- **the trophy hall** · Trophies shown once each (29), the best few in the great hall, a shelf, the great places, each story told; the vault's talk in every voice.  
  _check:_ data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311)  
  _where:_ src/view/hallmap.js
- **the water lapping** · The realm map: 1746 lap points on its rivers and lakes over the chunks looked at; 9 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **tolls** · 15 toll scenes where the Company would not or could not pay: it turned back every time. On the road, 24 of 24 went round (5 by another road, 19 by a track round the chain), 0 to 5.2 hours more, and 24 reached where they were going.  
  _check:_ live:a toll not paid goes round  
  _where:_ src/sim/trip.js tollRound, src/sim/scene.js toll, src/sim/run.js leave
- **tomes and deeds (iq-m5-312)** · 4 tomes (2 on the shelf) and 7 deeds done, each with its hero and day; nothing unlearned named on the sheet or in its tips; nothing left counted; nothing written; an old save and 20 saves of the corpus read back the same  
  _check:_ sim:tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312)  
  _where:_ src/sim/tomebook.js
- **tomes and deeds (iq-m5-312)** · TOMES AND DEEDS under COLLECTIONS, its row, its tips and its talk; no boon; a new guild's book names nothing unlearned and counts nothing left  
  _check:_ data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312)  
  _where:_ src/sim/tomebook.js
- **town life** · Flicker in towns over 125.2 person-minutes (Greywater's square by day 77 people; Highmoor's market at noon 103 people; the Drowned Lantern at night 61 people): order 0.25, facing 0.66, pose 0.93, jitter 13.79 a person-minute.  
  _check:_ live:town life: no flicker  
  _where:_ src/view/steady.js
- **town life** · Greywater: 19 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 100%, gone at two 100%; 10 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 99%, gone at two 100%; 42 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · 141 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 82% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 78% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · 22 businesses played in towns: the business, then the rest of the stint spread over what is done there.  
  _check:_ live:town life: business, then a spread  
  _where:_ src/view/perform.js
- **town life** · 182 performances for 180 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **treasury** · The long road, days 2100 to 2600: 3,827 gold a day in, 3,645 out, of which the Treasury 261; gold grew 182 a day to 106,338; the Treasury took 59% of what would have been banked. Rank A, renown 216,514.  
  _check:_ advise:the Treasury on the long road  
  _where:_ seed 4100, 2600 days
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,285, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,101, monument 96,373, wings 83,247, estates 62,530, livery 21,555, trainer 6,736, squire 1,120, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _check:_ sim:the Treasury  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 25,839, chapter 48,283, games 34,151, village 525,426, roads 47,144, monument 53,890, wings 171,201, estates 248,180, livery 94,308, fort 33,682; works 4 finished; chapter houses 0; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 177,510, auction 218,186, trainer 20,546, wish 13,464, squire 4,134, scholars 64,074; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent auction 26,945, crusade 8,484, ventures 31,524, insure 1,344; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 8,484 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 70 days with a relic lot every week: the Steward bid on 4 (seasons 4), won 1.  
  _check:_ sim:the Steward's relic bid under Save  
  _where:_ src/sim/auction.js stewardRelicBid
- **types** · 3 Grade V contracts with sets worn by path (a Ravager, a Pyromancer, a Beastmaster): 4 set powers went off.  
  _check:_ live:set powers by type in a fight (iq-m5-302)  
  _where:_ src/sim/run.js
- **types** · Five types: nine callings at home, eighteen paths placed once; every set's power for its whole type and no other; no old bonus lost; readings by seat the same size; migration 6 records types and cuts.  
  _check:_ data:the five types of hero, no old bonus lost (iq-m5-302)  
  _where:_ src/sim/types.js
- **ui** · The 11 Nov notes pressed in the game: the feed scrolls newest last, a rival page goes back, the HALL tab, the raid camera, the heroes' pins, the screensaver, speech clear of the dungeon's HUD.  
  _check:_ tools:the 11 Nov notes pressed in the game  
  _where:_ tools/uifix203.cjs
- **ui** · the navigation round trip: navigation round trips hold  
  _check:_ tools:the navigation round trip and the anti-flicker probe  
  _where:_ tools/navtrip215.cjs
- **ui** · the anti-flicker probe: nothing flickers (3126 frames watched)  
  _check:_ tools:the navigation round trip and the anti-flicker probe  
  _where:_ tools/flicker215.cjs
- **ui** · road scenes' camera: 62 scenes hold their frame  
  _check:_ tools:road scenes hold their frame: every scene in the browser  
  _where:_ tools/scenecam274.cjs
- **ui** · the camp's frame in the browser: 8 camps framed and still  
  _check:_ tools:the camp framed in the browser (iq-m5-285)  
  _where:_ tools/camp285.cjs
- **ui** · 4 contracts: 171 chronicle lines read at the iPhone 16 Pro's width, the longest 2 lines.  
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
- **ui** · The dungeon card reads its master whole: 94 names at four widths (1128 cases).  
  _check:_ data:the dungeon card reads its master whole (iq-m5-289)  
  _where:_ src/view/masterline.js
- **ui** · INSTINCTS on the hero page, its tip plain: the calling's own moves, always used; skills learned, four carried.  
  _check:_ data:the hero page's INSTINCTS (iq-m5-289)  
  _where:_ src/view/hud.js
- **ui** · The sweep's finds hold: the struck camp's card, the welcome card clear of the region names, the booth's boarded back, the camp's words by the hour.  
  _check:_ data:the visual sweep's finds hold (iq-m5-290)  
  _where:_ tools/police/sweep290.mjs
- **ui** · THE GUILD'S BONDS: a row, a tile, three ways in, 2 taps from the tab bar, 14 tips with a HOW and a handbook page.  
  _check:_ data:the guild's bonds: the sheet's ways in and its words (iq-m5-292)  
  _where:_ src/view/bondsheet.js
- **ui** · The camp framed: 14 camps on 2 phones, every piece and person inside the space between the header and the foot at zoom 1.00 to 2.00, its middle in the middle, held still.  
  _check:_ data:the camp framed on the phones and held still (iq-m5-285)  
  _where:_ src/view/campframe.js
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · The speed box shows on every screen where game time runs (hallmap, realm, town, camp, bivouac, scene, run).  
  _check:_ static:the speed box wherever game time runs (iq-m5-290)  
  _where:_ src/view/hud.js
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **ui** · The forward camp's question and the deeper dungeons' note: every button pressed does its work (the realm and the hall).  
  _check:_ live:decision cards' buttons pressed  
  _where:_ tools/cardpress113.cjs
- **waits** · What waits: 12 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes, form on heroes, rift on map, season on guild, pact on guild); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **walk** · Walking watched: 426.7 min; bunched 5%, lockstep 1%, crossings 0.11 a minute, starting or stopping together 22.2%.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/run.js
- **water** · Afloat: 149 events in 300 river journeys (about 3.9% an hour), 190 in 300 sea journeys (about 2.0% an hour, capped a journey).  
  _check:_ sim:events on water journeys (iq-m5-256)  
  _where:_ src/sim/events.js
- **wear** · 3 guilds, 24 days, hard wear laid on: 63 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 7 picks of a contract while worn.  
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
- **white-out** · Fights watched frame by frame: 1200 frames watched; the worst jump over the quiet floor 21 (at most 38) no white-out  
  _check:_ live:never a white-out in a fight  
  _where:_ tools/washout116.cjs  
  _fix:_ see /tmp/police-washout
- **world** · the realm map fills when zoomed out, on two phones and three spots  
  _check:_ tools:the realm map fills when zoomed out: in the browser  
  _where:_ tools/realmholes292.cjs
- **world** · The camp struck: in 18 camps nobody stands inside another while they pack and load.  
  _check:_ sim:the camp struck: nobody stands inside another (iq-m5-290)  
  _where:_ src/view/campstrike.js
- **world** · Striking the camp: 19 camps struck before they go, 15 to 45 s at the scene's pace: everyone up, every bedroll rolled and carried, the fire doused, the canvas down, the load on.  
  _check:_ sim:the camp struck before they go (iq-m5-285)  
  _where:_ src/view/campstrike.js
- **world** · places' own looks: 23 lasting places in 9 styles, every set of looks its own; 37 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-269)
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40, famtable 0.42, feasttable2 0.40, feasttable5 0.40, feasttable8 0.40, hightable3 0.42, hightable8 0.42 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · Dungeon dressing (view only): 30 floors, 91 flat pieces and 11.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · Standing dressing by the room's kind (iq-m5-209): 84 floors, 1128 rooms, 0.77 standing pieces a room (10.3 a floor), 60% of rooms bare; 5.0 ms a floor (worst 34), 37 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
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
- **world** · Stoneacre: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Kellbridge: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltcote: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltcote: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Hythe Cross: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Hythe Cross: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Westmarch End: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Withy Holme: no room for a new temple roof (the Treasury should not offer it there).  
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
- **world** · Checked 270 road scenes (12% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (17% of the ground taken), 29 towns (18% of the ground taken).  
  _check:_ world:places as built  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 23 lasting places.  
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
- **world** · Cinderhold: grows a quarter on its east side (27 cells): 13 houses, 8 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 3 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Thornby: grows a quarter on its south side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 5 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Varrow Mill: grows a quarter on its north side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Ashcombe: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 7 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Morrandt: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 6 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Fernhythe: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 23 places built with every building heroes use; 34 of those buildings in their place's core; 9 places grew a quarter to rehouse households.  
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
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Thornby (village) 100 (); Fenwick (village) 94 (repeats -6); Ashby (village) 100 (); Coldwater (village) 80 (repeats -20); Gullhaven (village) 94 (repeats -6); Varrow Mill (village) 100 (); Ashcombe (village) 100 (); Morrandt (village) 100 (); Cragfoot (village) 100 (); Fernhythe (village) 100 (); Stoneacre (village) 100 (); Kellbridge (village) 100 (); Saltcote (village) 100 (); Hythe Cross (village) 100 (); Westmarch End (village) 100 (); Withy Holme (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 (); Emberwick (village, new) 100 (); Oathstead (village, new) 100 (); The Pell caravan (camp, new) 100 (); A war camp (camp, new) 100 (); Rook's Fair (fair, new) 100 ().  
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
- **world** · Sleepers in their beds: 16 beds (f_bunk, f_cot, f_massage, f_bedroll) in every facing, the head on the pillow, the body and blanket inside the bed, drawn after its base.  
  _check:_ world:sleepers in their beds, every bed and facing (iq-m5-285)  
  _where:_ src/view/bedlay.js
- **world** · Sitters on their seats: 238 spots on 25 kinds of seat in every facing, the hips on the seat at its height, drawn over a seat with no back from either side, behind only a backrest.  
  _check:_ world:sitters on their seats, every seat and facing (iq-m5-285)  
  _where:_ src/world/seats.js
- **world** · The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.  
  _check:_ static:the realm map fills when zoomed out  
  _where:_ src/view/realmmap.js
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js

## Proposals (the advisor)

- **camps** · 1 of 2 forward camps packed up within a day of going up.  
  _check:_ advise:couriers and camps  
  _where:_ 2 guilds, 60 days, no player input  
  _fix:_ Let the Steward prefer work near a standing camp for longer, or ask only when the Company has work nearby for several days.
- **crossings** · The ferry: a lantern on the rope post for the evening crossings, lit from dusk, and the ferryman's smoke and a lamp in his hut's window at night.  
  _check:_ advise:the scenes' crossings  
  _where:_ src/sim/scene.js
- **crossings** · The mended bridge: the realm map could show the washed-out stretch's works too (a gap in the road while it is out, scaffolding while it is mended), as the Treasury's road works are shown.  
  _check:_ advise:the scenes' crossings  
  _where:_ src/sim/scene.js
- **crossings** · The decks (iq-m5-256): gulls wheeling over a ship and settling on its yards, a towpath horse on a river's bank hauling a barge past, the riverboat's cook at a brazier on deck at dusk.  
  _check:_ advise:the scenes' crossings  
  _where:_ src/sim/scene.js
- **difficulty** · The whole party went down 1 times in 150 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _check:_ advise:proposals from play  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **economy** · Gold piles up: 15,994 on average at day 60 with little to spend it on.  
  _check:_ advise:proposals from play  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Add steady sinks that make sense: hero wages by level, hall upkeep by size, gear repairs after contracts, a tithe to the temple for mending, tolls on the roads. Each should be visible on the Guild screen.
- **events** · 16 of 80 road and street events never happened in 180 guild-days: waystone, defiled, fog, frost, shadow, waylay, jointcaravan, horse, heckle, debt, thief, snowball….  
  _check:_ advise:proposals from play  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **flat** · Under the sky these lit sprites have no 3D model yet (the most placed first): f_bush_flower 1764, f_bracken 1408, f_bush 1404, f_deadtree 825, f_bush_berry 808, f_stump 670. Ray-cast models of them in four facings (view/propart.js) would carry the 3D look past the towns' furniture.  
  _check:_ advise:what would want a 3D model next (iq-m5-216)  
  _where:_ src/view/propart.js
- **world** · 124 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, f_bonepile, f_orepile, shrine, wall_hi, hallcolumn, greathearth, feasttable6, feastbench6, feasttable7, feastbench7, feasttable8, feastbench8, hightable2, hightable3, hightable4, hightable5, hightable6, hightable7, hightable8, pitprop, tollchain, weddingarch, minehead, reeds, ferryboat, banktimber, bridgedeck, bridgework, gullsmack, riverboat, shipdeck, mast, deckhouse, seal, wreck, seacave, hermitcell, bellframe, stormhut, shieling, ropebridge, chainpath, minepillar, lampniche, oreboat, bellows, drift, windcrust, foxglove, serac, crevasse, cornice, icefall, wallow, wolfden, shedskin, mammothbed, eyrie, stagring, ashvent, hoard, charbones, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, palisade, drystone, flintwall, basaltwall, turfbank, ashlarwall, spoilpole, chevaux, tradescales, bankerstone, stele, gatewreck, tradebales, citygate, citywall, countingtable, gloryseat, hallmodel, longhearth, boneshelf, bier, coalbin, rimeurn, hullribs, ropecoil, nest, culvert, bed, cot, bedroll, couch, leanto, litter, packmule, overhang, delvemouth, coinheap, reservecoffer, chestpile, lockcage, treasurestand, raidspoils, kingbed, childbed, masterchair, highchair, timberstack, slatestack, mortarboard, limetub, framestack, ginpole. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _check:_ advise:the world builder  
  _where:_ src/world/catalogue.js
- **world** · The Pell caravan (camp): 19% of its open ground has nothing within three cells (409 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _check:_ advise:the world builder  
  _where:_ src/world/rules.js
- **world** · Rook's Fair (fair): 13% of its open ground has nothing within three cells (250 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _check:_ advise:the world builder  
  _where:_ src/world/rules.js

## Timings

**The slowest ten:** advise:relics on the long road 3663.2 s; tools:release checks 2301.7 s; live:nobody left behind 1818.7 s; tools:road scenes hold their frame: every scene in the browser 1019.9 s; advise:the Treasury on the long road 891.1 s; live:the fight plan: every calling, several parties 763.9 s; tools:earlier builds' saves in the real game 757.6 s; live:a long watch holds its memory, then plays offline (iq-m5-325) 677.7 s; live:quest dungeons played 638.7 s; live:grand contracts with four and six 636.9 s.

**Over budget (2):** live:nobody left behind 1818.7 s of 720 s; live:the fight plan: every calling, several parties 763.9 s of 720 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.0 | 45 | 4 |
| static:language: the source's words | 0.5 | 45 | 0 |
| data:language: every table and tip | 1.4 | 90 | 2 |
| sim:language: the save as read | 2.0 | 450 | 1 |
| sim:language: natural talk | 35.3 | 450 | 3 |
| data:language: talk for every new feature | 10.3 | 90 | 1 |
| data:numbers the user signed off | 0.0 | 90 | 1 |
| static:time waits for decisions | 0.0 | 45 | 0 |
| static:the realm map's crowd budget | 0.0 | 45 | 0 |
| static:a native app's feel | 0.0 | 45 | 0 |
| static:no model identifiers | 0.2 | 45 | 0 |
| live:buildings stay shut | 1.7 | 720 | 2 |
| static:the table of sheets and their reach | 0.2 | 45 | 1 |
| static:the UI guards wired | 0.0 | 45 | 0 |
| data:tap areas grown, never shared | 0.0 | 90 | 1 |
| sim:the chronicle in three lines | 29.5 | 450 | 1 |
| tools:the navigation round trip and the anti-flicker probe | 176.1 | 5400 | 2 |
| data:one number formatter | 0.0 | 90 | 1 |
| static:numbers grouped by the formatter | 0.1 | 45 | 0 |
| sim:no raw numbers on any surface | 31.0 | 450 | 1 |
| data:the cloud never asks needlessly (iq-m5-289) | 16.9 | 90 | 0 |
| data:the changelog | 0.0 | 90 | 0 |
| data:every place and effect has a sound | 0.0 | 90 | 0 |
| static:the sound settings and the Sound page | 0.0 | 45 | 0 |
| sim:sound never touches the sim | 4.1 | 450 | 0 |
| data:numbers and ranges one colour, whole | 0.0 | 90 | 1 |
| sim:no raw decimals in the chronicle | 38.7 | 450 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 45 | 0 |
| tools:the 11 Nov notes pressed in the game | 49.2 | 5400 | 1 |
| data:scenes and portraits: the rig, the layouts, the tips | 0.8 | 90 | 1 |
| static:scenes and portraits: drawn where they belong | 0.0 | 45 | 0 |
| static:language: no dead ends | 0.0 | 45 | 1 |
| data:what waits for you | 1.6 | 90 | 1 |
| static:text rules | 0.9 | 45 | 5 |
| static:code hidden by a line comment | 0.7 | 45 | 0 |
| static:code: no undefined names | 21.7 | 45 | 0 |
| static:art references | 1.4 | 45 | 0 |
| static:offline shell and version | 0.0 | 45 | 0 |
| static:every file parses | 14.3 | 90 | 0 |
| static:handoff code map | 0.1 | 45 | 38 |
| data:events and scenes | 0.0 | 90 | 5 |
| data:tooltips | 0.3 | 90 | 4 |
| data:how and the handbook | 0.0 | 90 | 147 |
| static:tooltip keys | 0.1 | 45 | 0 |
| data:services, camps, couriers | 0.1 | 90 | 0 |
| data:household and pack | 0.0 | 90 | 0 |
| data:gear and care | 0.0 | 90 | 0 |
| data:worn gear fit to fight | 0.0 | 90 | 0 |
| data:skill and foe effects | 7.9 | 90 | 1 |
| data:grander casts (iq-m5-308) | 0.0 | 90 | 1 |
| data:every skill its own animation | 7.4 | 90 | 1 |
| data:heroes and fights (iq-m5-137) | 0.2 | 90 | 1 |
| data:the rig and scale | 0.0 | 90 | 0 |
| data:the callings | 0.0 | 90 | 0 |
| data:places, curios, signatures | 0.0 | 90 | 0 |
| data:story arcs | 0.0 | 90 | 0 |
| data:skills | 0.0 | 90 | 0 |
| data:monsters | 0.0 | 90 | 0 |
| data:world and roads | 0.1 | 90 | 0 |
| data:heroes, people and gear (iq-m5-082) | 0.0 | 90 | 1 |
| data:armour by type (iq-m5-242) | 0.0 | 90 | 1 |
| data:true backs (iq-m5-195) | 0.1 | 90 | 1 |
| data:monster backs (iq-m5-209) | 0.2 | 90 | 1 |
| data:how a curio is found, on its page | 0.0 | 90 | 1 |
| sim:the pace guard | 246.8 | 450 | 2 |
| sim:guilds over weeks | 24.4 | 450 | 105 |
| sim:ledger, couriers, camps | 21.1 | 450 | 1 |
| sim:household and pack | 34.6 | 450 | 1 |
| data:gear G1: bases, the card, the haul | 10.9 | 90 | 4 |
| data:gear G2: affixes, bosses, traits, the Steward | 0.2 | 90 | 6 |
| live:gear G2: the fight affixes in a fight | 36.7 | 720 | 4 |
| data:gear G3: powers, the Roll, the art | 0.1 | 90 | 7 |
| live:gear G3: every power in a fight | 41.5 | 720 | 1 |
| data:item sets: six sets, bonuses, tips, art | 0.0 | 90 | 1 |
| static:every gear name its own (iq-m5-302) | 0.2 | 45 | 1 |
| sim:a played guild's pieces each named once (iq-m5-304) | 0.0 | 450 | 1 |
| data:the name is the look (iq-m5-304) | 0.0 | 90 | 1 |
| data:sets look the part (iq-m5-305) | 0.0 | 90 | 1 |
| sim:a whole set noted once (iq-m5-305) | 0.0 | 450 | 1 |
| data:the five types of hero, no old bonus lost (iq-m5-302) | 0.0 | 90 | 1 |
| live:set powers by type in a fight (iq-m5-302) | 8.1 | 720 | 1 |
| sim:the chase for sets: copies, refits, renewing, the Steward's plan (iq-m5-303) | 0.2 | 450 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | 0.0 | 90 | 0 |
| sim:the Annals: a page a month, no counts, fits | 53.4 | 450 | 0 |
| sim:item sets: drops, quests, bad-luck protection, seals | 0.1 | 450 | 3 |
| data:item sets: their talk | 0.0 | 90 | 1 |
| live:item sets in a fight | 21.6 | 720 | 1 |
| sim:gear and care | 17.3 | 450 | 1 |
| sim:worn gear fit to fight | 13.5 | 450 | 1 |
| sim:the callings | 0.1 | 450 | 0 |
| data:Brynja, her name and voice | 0.2 | 90 | 1 |
| data:talk by mood | 0.1 | 90 | 1 |
| live:talk by mood, live | 29.3 | 720 | 1 |
| sim:an old save names Sefa Brynja | 0.0 | 450 | 0 |
| sim:place first | 17.1 | 450 | 23 |
| world:signature buildings | 8.1 | 180 | 0 |
| data:the Treasury | 27.8 | 90 | 0 |
| data:relics | 0.0 | 90 | 0 |
| sim:relics on a late realm | 0.0 | 450 | 0 |
| sim:the Treasury | 66.4 | 450 | 4 |
| data:places' scenes and legends | 1.0 | 90 | 0 |
| world:the scenes' maps | 0.0 | 180 | 0 |
| sim:places' scenes and legends | 8.8 | 450 | 10 |
| data:places, the second batch | 0.0 | 90 | 0 |
| world:the second batch's buildings | 6.2 | 180 | 0 |
| sim:places, the second batch | 27.0 | 450 | 19 |
| data:places, the third batch | 0.4 | 90 | 0 |
| world:the third batch's buildings | 0.2 | 180 | 0 |
| sim:places, the third batch | 22.4 | 450 | 9 |
| data:the sites' masters | 0.0 | 90 | 0 |
| live:scenes: people apart | 2.2 | 720 | 1 |
| sim:transient dungeons and rivals | 9.8 | 450 | 0 |
| data:the new monster families | 0.0 | 90 | 1 |
| live:contracts against the new families | 90.4 | 720 | 0 |
| data:the epic quests' foes and puzzles | 0.0 | 90 | 1 |
| live:the epic quests' foes in their settings | 11.8 | 720 | 1 |
| data:the unlock ladder | 0.0 | 90 | 0 |
| sim:the ladder's variety | 0.0 | 450 | 0 |
| live:contracts with the ladder | 203.0 | 720 | 0 |
| data:dungeon puzzles | 0.0 | 90 | 4 |
| world:sprawling floors | 4.6 | 180 | 1 |
| live:puzzles never a dead end | 208.6 | 720 | 1 |
| live:the callings in a fight | 111.5 | 720 | 1 |
| data:life steal, seen | 0.0 | 90 | 1 |
| live:life steal shown, never changing a fight | 70.3 | 720 | 1 |
| data:a fuller world: roads, dungeons, families | 1.1 | 90 | 1 |
| live:meetings inside, beyond the dungeon | 53.1 | 720 | 2 |
| static:the guild's name in the source | 0.3 | 45 | 1 |
| data:the guild's name and banner | 0.2 | 90 | 1 |
| sim:a guild renamed mid-play | 11.4 | 450 | 3 |
| data:the quest rework: givers, terms, choices, limits | 0.0 | 90 | 1 |
| sim:the quest rework: pursued, haggled, chosen, paced | 13.1 | 450 | 1 |
| data:scene closings, the quest log, the wall | 0.0 | 90 | 1 |
| sim:quests worked, the wall | 10.7 | 450 | 1 |
| data:quest dungeons | 0.0 | 90 | 1 |
| sim:quest dungeons over weeks | 16.7 | 450 | 1 |
| live:quest dungeons played | 638.7 | 720 | 2 |
| live:nobody left behind | 1818.7 | 720 | 1 |
| live:the party walks like people | 350.1 | 720 | 1 |
| live:feet never slide | 13.4 | 720 | 21 |
| live:bodies take up space | 262.5 | 720 | 6 |
| data:the hall's rooms: armoury, wall pieces | 0.0 | 90 | 1 |
| live:the hall's rooms furnished, back walls standing | 1.0 | 720 | 1 |
| data:town life: performances and poses | 0.0 | 90 | 1 |
| live:town life: no flicker | 11.4 | 720 | 1 |
| live:town life: staff keep their hours | 29.1 | 720 | 2 |
| live:town life: doing what they say | 197.9 | 720 | 3 |
| data:seats: spots and facing | 0.0 | 90 | 1 |
| live:anyone may sit on any seat | 13.6 | 720 | 6 |
| live:floor loot never left or taken twice | 323.1 | 720 | 1 |
| live:contracts | 55.7 | 720 | 1 |
| live:road scenes | 11.8 | 720 | 2 |
| data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330) | 0.0 | 90 | 1 |
| sim:the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330) | 77.2 | 450 | 1 |
| data:the Heat dial and commissions (iq-m5-203) | 0.0 | 90 | 1 |
| data:boss mechanics by grade (iq-m5-226) | 0.0 | 90 | 1 |
| data:the great beasts: kinds, tiers, art, tips (iq-m5-277) | 0.0 | 90 | 1 |
| sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277) | 94.0 | 450 | 1 |
| world:the great beasts' battlefields (iq-m5-277) | 0.9 | 180 | 1 |
| sim:the great beasts the same twice (iq-m5-277) | 12.4 | 450 | 1 |
| sim:the fight's ranking: harm, healing, prizes (iq-m5-289) | 19.9 | 450 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | 0.0 | 90 | 1 |
| data:the five ticks (iq-m5-265) | 0.0 | 90 | 2 |
| sim:the five ticks played (iq-m5-265) | 44.8 | 450 | 1 |
| sim:Heat and commissions over months (iq-m5-203) | 303.8 | 450 | 1 |
| world:each place's own looks (iq-m5-269) | 1.8 | 180 | 1 |
| world:catalogue and art | 0.7 | 180 | 0 |
| world:scale against a person | 17.3 | 180 | 1 |
| world:tables at the belt (iq-m5-195) | 0.3 | 180 | 2 |
| world:dungeon dressing, view only (iq-m5-195) | 1.5 | 180 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 3.3 | 180 | 1 |
| live:standing dressing beside the walk (iq-m5-209) | 71.2 | 720 | 1 |
| world:places as built | 33.9 | 180 | 15 |
| world:works, repair, seasons | 20.3 | 180 | 36 |
| world:realm map scale | 0.0 | 180 | 1 |
| world:realm map crossings and placement | 0.5 | 180 | 1 |
| world:scene crossings and the water | 4.0 | 180 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | 0.0 | 90 | 0 |
| sim:events on water journeys (iq-m5-256) | 24.3 | 450 | 1 |
| advise:the scenes' crossings | 0.5 | 900 | 3 |
| world:realm map seasons, night and scatter | 0.0 | 180 | 1 |
| world:the realm map's open country filled (iq-m5-195) | 125.9 | 180 | 2 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 2.8 | 180 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | 0.0 | 90 | 0 |
| world:Cinderhold's industry (iq-m5-145) | 0.5 | 180 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | 0.0 | 90 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | 0.5 | 90 | 0 |
| sim:beds, hires and the retainer over months (iq-m5-163) | 87.8 | 450 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | 0.1 | 90 | 1 |
| sim:collections over weeks: the cap, no XP or renown (iq-m5-191) | 22.1 | 450 | 0 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | 0.5 | 90 | 0 |
| sim:squads at scale over weeks (iq-m5-173) | 45.4 | 450 | 0 |
| world:places grow | 16.0 | 180 | 10 |
| world:offers kept, rain outside, lodging | 7.7 | 180 | 3 |
| world:gathering places bigger | 8.1 | 180 | 1 |
| live:peeking in: visitable only, back walls standing | 2.4 | 720 | 3 |
| data:the keeper's card in person only | 1.8 | 90 | 1 |
| world:the World Builder's bar for every town | 4.7 | 180 | 1 |
| world:weather: steady, indoors, seasons | 9.4 | 180 | 3 |
| live:weather frame by frame | 45.5 | 720 | 1 |
| data:Hollow Rifts: numbers, tips, talk, the Charter, art (M6.5) | 0.0 | 90 | 0 |
| sim:Hollow Rifts over weeks at ranks D to A (M6.5) | 50.7 | 450 | 0 |
| sim:Hollow Rifts the same twice (M6.5) | 5.7 | 450 | 0 |
| data:the mythic grades IX and X (M6.5) | 0.0 | 90 | 0 |
| sim:guild raids of three parties over weeks (M6.5) | 23.1 | 450 | 0 |
| sim:enemies that adapt over months (M6.5) | 99.2 | 450 | 0 |
| data:hero stats: calling, level, gear, drilling; the checks only (M6.6) | 0.0 | 90 | 0 |
| data:the turning year: seasons, the feast calendar, themed seasons (M6.4) | 0.0 | 90 | 0 |
| data:guilds together: ranks, tips, talk, sheets (iq-m5-291) | 0.0 | 90 | 0 |
| sim:guilds together: every flow, and weeks of pacts (iq-m5-291) | 182.4 | 450 | 0 |
| sim:guilds together the same twice (iq-m5-291) | 11.5 | 450 | 0 |
| data:raiding rival halls (iq-m5-276) | 0.9 | 90 | 0 |
| sim:raids on rival halls over weeks (iq-m5-276) | 39.4 | 450 | 1 |
| data:the raiders' road and the raid watched (iq-m5-197) | 0.0 | 90 | 0 |
| sim:squads called home for a raid (iq-m5-197) | 24.1 | 450 | 0 |
| world:the new country (iq-m5-187) | 25.9 | 180 | 5 |
| advise:the new country | 0.0 | 900 | 1 |
| data:stress, nerve and earned traits (iq-m5-190) | 0.0 | 90 | 0 |
| sim:stress over months (iq-m5-190) | 34.3 | 450 | 0 |
| live:stress in contracts: no Shaken past its camp (iq-m5-190) | 419.4 | 720 | 0 |
| data:tenants and tales (iq-m5-188) | 0.3 | 90 | 2 |
| sim:tenants travel, tales settle (iq-m5-188) | 42.1 | 450 | 1 |
| advise:proposals from play | 27.4 | 900 | 3 |
| advise:couriers and camps | 16.0 | 900 | 1 |
| advise:the world builder | 13.4 | 900 | 3 |
| advise:the long road | 405.0 | 5400 | 1 |
| advise:the Treasury on the long road | 891.1 | 5400 | 1 |
| advise:relics on the long road | 3663.2 | 5400 | 3 |
| data:a Company of six: seats, founders | 0.2 | 90 | 1 |
| sim:the extra seats in every situation | 49.4 | 450 | 1 |
| live:contracts with five and six | 324.7 | 720 | 1 |
| data:time away's worth and words | 0.0 | 90 | 0 |
| static:time away settled unseen | 0.0 | 45 | 0 |
| sim:time away on one clock | 25.1 | 450 | 0 |
| data:the Company's camp: library, area, words | 0.5 | 90 | 0 |
| sim:the Company's camp over weeks | 16.4 | 450 | 2 |
| live:the Company's camp: every happening played | 1.6 | 720 | 0 |
| data:others the whole way | 0.0 | 90 | 0 |
| live:others the whole way | 264.6 | 720 | 1 |
| live:foes notice the party (iq-m5-200) | 30.0 | 720 | 1 |
| static:waiting monsters: one reach (iq-m5-281) | 0.0 | 45 | 0 |
| data:the ranged reach half as far again (iq-m5-289a) | 0.0 | 90 | 1 |
| live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a) | 69.7 | 720 | 4 |
| live:heals reach a friendly party (iq-m5-289a) | 74.5 | 720 | 1 |
| live:a scouted raid met at the gate (iq-m5-289a) | 0.9 | 720 | 1 |
| data:calmer numbers (iq-m5-287) | 0.0 | 90 | 0 |
| data:calmer numbers in a played fight (iq-m5-287) | 34.2 | 90 | 1 |
| data:the battery saver (iq-m5-287) | 0.0 | 90 | 0 |
| live:waiting monsters | 74.7 | 720 | 1 |
| live:monsters never stand about ignored (iq-m5-289) | 139.3 | 720 | 2 |
| live:nobody held nose to nose (iq-m5-289) | 19.1 | 720 | 1 |
| live:others join the Company's fights (iq-m5-200) | 94.5 | 720 | 3 |
| live:no lock holds the party (iq-m5-200) | 99.4 | 720 | 1 |
| live:no floor holds the party (iq-m5-200) | 13.6 | 720 | 1 |
| live:nobody stands about (iq-m5-204) | 81.1 | 720 | 1 |
| data:memory kept in bounds: the trims (iq-m5-325) | 0.0 | 90 | 1 |
| static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325) | 0.0 | 45 | 1 |
| live:a long watch holds its memory, then plays offline (iq-m5-325) | 677.7 | 720 | 6 |
| static:people lit as a whole, the whole screen | 0.0 | 45 | 1 |
| live:people lit as a whole | 32.8 | 720 | 1 |
| live:decision cards' buttons pressed | 63.4 | 720 | 1 |
| world:fire on its source | 0.7 | 180 | 1 |
| data:the audit's leftovers held | 0.0 | 90 | 1 |
| live:never a white-out in a fight | 202.2 | 720 | 1 |
| data:every grade a rank opens is charted and open (iq-m5-275) | 0.0 | 90 | 1 |
| static:the map to browse holds still (iq-m5-275) | 0.0 | 45 | 1 |
| data:the quest book one tap from where you look (iq-m5-289) | 0.0 | 90 | 1 |
| data:the dungeon card reads its master whole (iq-m5-289) | 0.0 | 90 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | 0.0 | 45 | 1 |
| tools:a watched scene keeps the game's pace: measured in the browser (iq-m5-289) | 18.7 | 5400 | 1 |
| data:a squad's contract no longer offered to watch (iq-m5-289) | 0.0 | 90 | 1 |
| sim:carried out, never strolling (iq-m5-289) | 7.7 | 450 | 1 |
| data:the hero page's INSTINCTS (iq-m5-289) | 0.0 | 90 | 1 |
| static:the speed box wherever game time runs (iq-m5-290) | 0.0 | 45 | 1 |
| world:the Quarter lit at night, every lamp a real light (iq-m5-306) | 5.8 | 180 | 5 |
| data:rival compounds laid out their own way (iq-m5-306) | 1.2 | 90 | 1 |
| sim:the Quarter's lights are the view's alone (iq-m5-306) | 0.6 | 450 | 1 |
| data:the mass grammar: masses inside their footprints (iq-m5-306) | 0.0 | 90 | 1 |
| data:talk everywhere: every event kind has its row and its lines (iq-m5-307) | 0.0 | 90 | 1 |
| data:everyday talk, fitted to the moment (iq-m5-307) | 0.0 | 90 | 1 |
| data:talk bank moods the engine knows (iq-m5-307) | 0.0 | 90 | 1 |
| sim:the camp struck: nobody stands inside another (iq-m5-290) | 0.3 | 450 | 1 |
| data:the visual sweep's finds hold (iq-m5-290) | 0.0 | 90 | 1 |
| data:skill slots: set down stays free, carry fills, a chosen slot replaced (iq-m5-314) | 0.1 | 90 | 0 |
| data:passives always on: never in a slot, applied when not carried (iq-m5-318) | 0.1 | 90 | 0 |
| static:a wrapped line keeps its colour (iq-m5-321) | 0.4 | 45 | 0 |
| data:the Master Emeritus: the family, the house and the talk (iq-m5-321) | 0.1 | 90 | 0 |
| world:the Master Emeritus at the high table: each seat kept for its own (iq-m5-321) | 1.3 | 180 | 0 |
| world:the Master Emeritus's family in the Quarter: Jovane never far from her mother, their house their own (iq-m5-321) | 34.1 | 180 | 0 |
| data:quests in hand: the limit by rank, quests that cannot finish lapse (iq-m5-317b) | 0.8 | 90 | 0 |
| sim:quests in hand: every open quest in the book, one count (iq-m5-317b) | 13.4 | 450 | 0 |
| data:the guild's bonds: the sheet's ways in and its words (iq-m5-292) | 0.0 | 90 | 1 |
| sim:the guild's bonds read right against the save (iq-m5-292) | 20.5 | 450 | 1 |
| world:the treasure room filled by what it holds (iq-m5-311) | 12.1 | 180 | 1 |
| data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311) | 0.9 | 90 | 1 |
| data:the collections catch up with M6: chapters, curios, relics, trophies (CG1) | 0.2 | 90 | 2 |
| sim:the collections catch up with M6: deeds reached, finds, a rival's head taken back (CG1) | 1.5 | 450 | 1 |
| sim:the collections: the Rifts and the mythic grades (CG2) | 1.0 | 450 | 1 |
| data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319) | 0.0 | 90 | 2 |
| sim:the path's second step: every form skill cast, the moment at rest (iq-m5-319) | 60.6 | 450 | 1 |
| data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312) | 0.1 | 90 | 1 |
| sim:tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312) | 2.4 | 450 | 1 |
| data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309) | 0.1 | 90 | 1 |
| sim:sights: the Steward stops only on the way, never twice a month, capped (iq-m5-309) | 60.9 | 450 | 1 |
| static:the realm map fills when zoomed out | 0.0 | 45 | 1 |
| tools:the realm map fills when zoomed out: in the browser | 17.6 | 5400 | 1 |
| static:road scenes hold their frame | 0.0 | 45 | 1 |
| tools:road scenes hold their frame: every scene in the browser | 1019.9 | 5400 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | 0.0 | 45 | 1 |
| world:sleepers in their beds, every bed and facing (iq-m5-285) | 0.0 | 180 | 1 |
| world:sitters on their seats, every seat and facing (iq-m5-285) | 0.0 | 180 | 1 |
| data:the camp framed on the phones and held still (iq-m5-285) | 1.4 | 90 | 1 |
| sim:the camp struck before they go (iq-m5-285) | 0.2 | 450 | 1 |
| tools:the camp framed in the browser (iq-m5-285) | 77.7 | 5400 | 1 |
| data:road scenes by the way of travel, words that fit the hand | 0.0 | 90 | 1 |
| sim:road events on the leg they were staged for | 9.9 | 450 | 1 |
| live:town life: business, then a spread | 56.1 | 720 | 1 |
| data:camps, the build queue, loans: rules and words | 0.0 | 90 | 0 |
| sim:the build queue and loans over weeks | 48.1 | 450 | 3 |
| live:sleepers in every camp | 40.4 | 720 | 3 |
| data:epic journeys: the epics, words, tips, the director | 0.0 | 90 | 0 |
| static:epic journeys: the game waits, held, saved | 0.0 | 45 | 0 |
| live:epic journeys: the pilot played to its end | 636.3 | 720 | 9 |
| live:dungeon nights by the realm's clock (iq-m5-324b) | 146.7 | 720 | 1 |
| sim:gear first, the stash and the rider (iq-m5-324b) | 1.7 | 450 | 0 |
| sim:squads by rank, captains, the forge's ceiling, the way changed (iq-m5-324b) | 0.1 | 450 | 0 |
| sim:resources first: founders, then seats 5 and 6, then the rest (iq-m5-324b) | 0.0 | 450 | 0 |
| data:camping inside a long dungeon: numbers, words, the model | 0.0 | 90 | 0 |
| live:camping inside a long dungeon: every night played | 336.1 | 720 | 1 |
| data:furniture in use: every piece used or exempt | 0.0 | 90 | 1 |
| world:furniture in use: a free side, never drawn over its user | 3.7 | 180 | 1 |
| live:furniture in use: used naturally, coming and going | 27.7 | 720 | 3 |
| data:building sites: stages, kit, poses | 0.0 | 90 | 1 |
| world:building sites: every stage drawn for every room and tier | 6.2 | 180 | 1 |
| live:building sites: the plot dressed, walls rising, builders at work | 4.4 | 720 | 1 |
| data:life in the Quarter: days, kinds, words | 0.0 | 90 | 0 |
| live:life in the Quarter: a played day | 21.9 | 720 | 8 |
| data:leaving together: words and paces | 0.0 | 90 | 0 |
| live:leaving together: gathered, then out by the entrance | 4.5 | 720 | 1 |
| data:packs on the road: every calling, front and back | 0.0 | 90 | 1 |
| static:packs on the road only | 0.0 | 45 | 0 |
| live:packs on the road: who wears them | 0.0 | 720 | 0 |
| data:the hourly and daily sim run without a crash (iq-m5-327) | 1.4 | 90 | 1 |
| sim:the Cult pushed back and its raids warned (iq-m5-327) | 0.0 | 450 | 1 |
| data:fights start realistically (iq-m5-327) | 0.0 | 90 | 1 |
| live:fights start realistically: the beat, ambushers, nobody still (iq-m5-327) | 84.1 | 720 | 1 |
| data:friends' talk whole | 0.0 | 90 | 1 |
| sim:memories rare and earned, talk varied | 46.3 | 450 | 1 |
| data:a Company of five or six talks | 1.1 | 90 | 5 |
| live:everyone in a Company of five or six speaks | 14.2 | 720 | 2 |
| data:grand dungeons: widths, art, words | 0.0 | 90 | 0 |
| world:grand floors as built | 16.4 | 180 | 1 |
| live:grand contracts with four and six | 636.9 | 720 | 1 |
| world:the lair at the end of the way | 7.0 | 180 | 1 |
| live:the lair never passed and walked back to | 164.3 | 720 | 1 |
| data:dungeon walls built | 0.3 | 90 | 0 |
| live:the room peeked into, seen | 8.5 | 720 | 2 |
| data:keepers' rumours charted | 6.5 | 90 | 1 |
| sim:the Steward's relic bid under Save | 75.8 | 450 | 1 |
| sim:squads prefer a healer seat | 0.0 | 450 | 1 |
| sim:rivals drawn to the Company's dungeon | 64.1 | 450 | 1 |
| sim:the next stop holds | 5.2 | 450 | 1 |
| sim:raids come when they say | 5.6 | 450 | 1 |
| live:a toll not paid goes round | 3.7 | 720 | 1 |
| data:the Cult's last chapter said plainly | 0.0 | 90 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 45 | 0 |
| sim:two saves: exactly two, never one lost, never without the hold | 0.1 | 450 | 0 |
| data:letting a hero go: the hold, the card, tips, talk | 0.0 | 90 | 0 |
| sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling | 41.0 | 450 | 1 |
| sim:letting a hero go: reading it never changes the save | 3.2 | 450 | 0 |
| data:run cards: tips, handbook, sheets, openings, trim | 0.0 | 90 | 0 |
| sim:run cards: every kind written, read whole, opened from the feed, bounded | 12.4 | 450 | 0 |
| sim:run cards: the record never changes the sim | 11.2 | 450 | 0 |
| data:the save corpus and migrations | 4.1 | 90 | 1 |
| sim:earlier builds' saves load and play on | 227.6 | 450 | 0 |
| tools:earlier builds' saves in the real game | 757.6 | 5400 | 0 |
| data:great days, goods on show, the Quarter's people | 0.0 | 90 | 0 |
| world:shops bigger and fitted out, the waterside | 3.0 | 180 | 0 |
| data:the water's edge in towns: the lap and its settings | 0.0 | 90 | 0 |
| world:the water's edge in towns | 3.2 | 180 | 0 |
| data:the water lapping and the boats bobbing | 0.0 | 90 | 0 |
| world:the lap at soft banks and on the realm map | 4.2 | 180 | 1 |
| data:the fight plan: callings, families, calls, edicts | 0.0 | 90 | 0 |
| live:the fight plan: every calling, several parties | 763.9 | 720 | 6 |
| live:the watchdog never skips ahead (iq-m5-257) | 110.1 | 720 | 14 |
| data:follow-ups: the elk, the Howe, watch again, keepers | 0.0 | 90 | 2 |
| world:a giant's furniture in the Howe | 0.7 | 180 | 1 |
| sim:squads' quests never move standing | 0.0 | 450 | 1 |
| static:the ground's stand-in while it bakes | 0.0 | 45 | 0 |
| sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216) | 2.3 | 450 | 1 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | 1.7 | 90 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | 0.1 | 90 | 0 |
| data:the Party Finder: rules and words | 0.0 | 90 | 0 |
| sim:the Party Finder: runs over weeks | 50.9 | 450 | 0 |
| sim:the Party Finder: the Company carries on or waits | 3.3 | 450 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | 14.0 | 180 | 7 |
| advise:what would want a 3D model next (iq-m5-216) | 5.2 | 900 | 1 |
| data:language: words that fit the speaker | 0.2 | 90 | 1 |
| data:five tiers for every room (iq-m5-218) | 0.0 | 90 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.0 | 180 | 0 |
| sim:rivals of five to eighty, warbands and the Steward's defence party (iq-m5-218) | 31.8 | 450 | 0 |
| live:the watchdogs: summary | 0.0 | 720 | 1 |
| tools:release checks | 2301.7 | 10800 | 12 |

