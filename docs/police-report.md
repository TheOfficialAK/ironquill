# Audit & Logic Policing Engine: report

Build `iq-m5-343`, 2026-11-30 01:34 UTC, 3525 s (8944 s of checks across 3 workers). Tier: touched. Layers: static, data, world, sim, live (quick). 441 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **83 warnings** · 722 notes · 4 proposals.

## Warnings

- **building site** · the forge at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 4: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 4: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 4: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann is Brave, no longer Grumpy, and carries the Guild Master's own trait: Rallying Voice"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:66  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "While Brann stands, the Company holds firmer when shaken, and a shaken friend near him ste"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:67  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, the Master Emeritus, Brann's old teacher, comes home to the Quarter with his wif"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:306  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "He takes the high seat at dinner with Brann beside him; Jasmine and Jovane have their own "  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:307  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Guild Master before Brann, who taught Brann the work. He lives in his own house in its wal"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:240  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('B"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:1343  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, Guild Master before Brann, lives at the Guild Quarter with his wife Jasmine and "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:328  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Keeps the Company steady in a hard fight: fewer heroes shaken, and a shaken friend near Br"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:540  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann carries it from the start; nobody else can have it."  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:540  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **language** · Stagey phrasing nobody uses: 5 in 6607 lines heard (in situations; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 4 in 6607 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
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
- **place first** · Hythe Cross: 15% of a stay on its own things (the target is 20 to 30%).  
  _check:_ sim:place first  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 231 s (goal push).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 375 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 402 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 450 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 523 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 543 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 563 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 588 s (goal none).  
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
- **scenes** · Scene tourney ended with a foe still standing and not running. (seen 3 times)  
  _check:_ live:road scenes  
  _where:_ scene tourney, party: no founders
- **scenes** · Scene harbourtoll ended with a foe still standing and not running. (seen 2 times)  
  _check:_ live:road scenes  
  _where:_ scene harbourtoll (greed), party: no founders
- **scenes** · In the road scene beyond_rescue, Brann and The village herbwife stand 0.68 cells apart while someone speaks: a huddle.  
  _check:_ live:scenes: people apart  
  _where:_ src/sim/run.js standAt, sceneWalk  
  _fix:_ People stand about a pace and a half apart (the user, 31 Oct).
- **stash** · Tallow-gold Visor went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 5 3:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Visor went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Recurve went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Longbow went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 12:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Cuirass went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 2:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Staff went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 2:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Kite Shield went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 2:00  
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
- **stash** · Ashen Helm went into the stash though nobody would wear it (via carrier).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 13 19:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Gloves went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 13 22:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stillness** · scene beyond_cultraid (seed 561): Cultist (mage), a foe, stood still in a fight for over 6 s with no reason on floor 1 at 38 s, at 0,0.5. Known, owned by work-tacticsC175 (Battle AI build 3: freezes and stragglers) until 2026-12-12.  
  _check:_ live:road scenes  
  _where:_ src/sim/watchdog.js  
  _fix:_ state {"busy":null,"descending":false,"engaging":false,"pushOn":false,"aware":true,"doing":null,"scene":"fight"}; last reason between blows; goal none
- **tactics** · The path guardian (knight) was not played.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ tools/police/tactics.mjs
- **tooltips** · The tip "treasureRoom": its how is 374 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "quality": its what is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "captain" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moveSquad": its how is 280 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "stablesScene": its how is 362 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "colours": its forWhat is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "colours" runs to 26 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "forgeWho": its what is 242 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "staffHouse": its what is 254 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneyBout": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "prosperity": its how is 284 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "pact": its how is 253 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "setMark": its what is 255 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **world** · "famtable" has no use: nobody works or sits at it.  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/world/uses.js

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 799 backs drawn of 799 wanted; 135 composed looks checked; the atlas 512 x 6972.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **bases** · 2 guilds, 12 days with a player's hand: 3 forward camps, 19 couriers and walkers home, couriers and camps 2.7% of income.  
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
- **batch three** · Played 5 long stays in each place of the third batch: town militia 7; highmoor threads 7 localfit 4 beggarking 1; saltmere localfit 4 gullrock 20 freetrade 6; cinderhold cutters 12 localfit 4; hrimgard holmgang 4 localfit 4 icefish 8; reedmarsh knotcords 7 localfit 4 lowwater 8; millbrook millwheel 4; thornby drovers 3; fenwick herbround 3 thatchbee 3; ashby cairns 1 burnerstale 5; coldwater passlog 7 lasthearth 2; gullhaven ; varrowmill patronask 4 seatcourt 20; ashcombe patronask 3 seatcourt 20; morrandt seatcourt 20 patronask 3 seathunt 16; cragfoot fellguide 7 mulestring 54 felllamp 9; fernhythe felling 52 wealdmoot 5 firstloaf 6; stoneacre bounds 6 dressstone 53; kellbridge kellford 55 bridgevigil 8; saltcote firstsalt 5 saltpan 55; hythecross crossmarket 25 merepunt 50; westmarch sheepwash 6 shearing 52; withyholme withycut 52 basketweave 60; renown by place: town 0, highmoor 3, saltmere 17, cinderhold 3, hrimgard 18, reedmarsh 0, millbrook 0, thornby 0, fenwick 0, ashby 0, coldwater 8, gullhaven 0, varrowmill 4, ashcombe 3, morrandt 12, cragfoot 11, fernhythe 18, stoneacre 36, kellbridge 20, saltcote 0, hythecross 23, westmarch 13, withyholme 24; worst wound 6 h.  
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
- **batch two** · 5 long stays in Stoneacre and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Kellbridge and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Saltcote and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Hythe Cross and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Westmarch End and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Withy Holme and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 5 long stays in each lasting place: courtday 10, launch 4, anviltrial 0, saga 2, stiltraces 0, regatta 0, barrowwatch 28, colt 11, wisps 17, clamp 12, flock 5, lifeboat 3; renown over all those stays, by place: town 39, highmoor 208, saltmere 69, cinderhold 24, hrimgard 99, reedmarsh 14, millbrook 34, thornby 113, fenwick 42, ashby 27, coldwater 120, gullhaven 153, varrowmill 55, ashcombe 72, morrandt 13, cragfoot 79, fernhythe 86, stoneacre 104, kellbridge 11, saltcote 9, hythecross 142, westmarch 157, withyholme 83.  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/pastimes.js
- **bestiary** · 22 families; the new ten breed at barrow 27, sylvan 16, bound 8, troll 30, giant 21, gloom 16, crone 16, wraith 26, brood 23, lurker 18 sites (counted by grade); masters: barrow 4, sylvan 4, bound 1, troll 3, giant 3, gloom 2, crone 2, wraith 2, brood 2, lurker 3.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **bodies** · Sim runs watched: 98; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 36; the longest overlap: 0.50 s.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 31 people in view, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 94 people in view, the longest overlap 0.17 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 12 people, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 1211; slipped through (last resort): 86.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bonds** · bonds for every member: 6 pairs outside the Company moved past .05 in 70 days; Dunmore's Watch sent from Drowned Bell Crypt, once its contract is done on day 55  
  _check:_ sim:bonds for every member: pairs outside the Company, a squad sent to a hunt from the field by the roads (iq-m5-332)
- **bonds** · bonds for every member: the sheet's row, 3 new tips, the talk; the settle merges only its own pairs; odds within ±0.015 a floor; the drift held to its floor  
  _check:_ data:bonds for every member: the settle merges its own pairs, the squads' odds capped, the drift, the sheet (iq-m5-332)
- **boss mechanics (iq-m5-226)** · 92 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 7 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · Sites laid out: 16; builders' jobs 384, poses mallet, saw, haul, kneel, hoist.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 387.  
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
- **bunks in their places and slept in (iq-m5-335p)** · 14 lodgings at their tiers: every bunk on its own two cells inside its room, the aisle clear, its model within them, drawn before the piece beside its head; nothing hung behind them; sleepers spread by the beds.  
  _check:_ world:bunks in their places and slept in (iq-m5-335p)
- **calm numbers** · 6718 blows and heals' events, 2930 numbers made (44%), at most 8 in the air.  
  _check:_ data:calmer numbers in a played fight (iq-m5-287)  
  _where:_ src/view/floatnums.js
- **camp** · The forward camp: 12 sleepers counted in the small hours, 57 lines said.  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 5 lines in the quiet nights, 124 in the night's happenings (24 held back for the sleepers).  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 3 night(s), 107334 sleeper-ticks in bed (seeds 8806).  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/dungeoncamp.js
- **camp** · Guild 1: 20 camps and 17 happenings in 10 days.  
  _check:_ sim:the Company's camp over weeks  
  _where:_ src/sim/campnight.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **collections and M6 (CG1)** · every deed of War, Beasts and Together reached and read back; 10 curios and 2 beast relics from 10 kills; the rival's head drawn on its wall and carried home; the Hall of Fame's counts kept and read back alike; the cap held; the same twice  
  _check:_ sim:the collections catch up with M6: deeds reached, finds, a rival's head taken back (CG1)  
  _where:_ tools/police/coll310.mjs
- **collections and M6 (CG1)** · the chapters war, beasts, together (8, 12, 8 deeds), 10 beast curios, 3 beast relics, the great boards by tier, three Hall of Fame records and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/deeds.js
- **collections, the Rifts and the mythic grades (CG2)** · 27 Rifts closed (13 of the hardest kind): 3 relics, 8 curios, every deed past Grade VIII done and its skill learned; the Hall of Fame kept and read back alike; the same twice  
  _check:_ sim:the collections: the Rifts and the mythic grades (CG2)  
  _where:_ tools/police/coll310.mjs
- **collections, the Rifts and the mythic grades (CG2)** · 3 Rift relics in their own share, 8 Rift curios, the heart-shard, 9 deeds past Grade VIII, 6 new deeds of the Dungeons chapter, the Hall of Fame's Rifts and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/rifts.js
- **crash** · Swept 113 hourly and daily functions of the sim on a played guild, someone mending away and someone rejoining.  
  _check:_ data:the hourly and daily sim run without a crash (iq-m5-327)  
  _where:_ src/sim
- **crossings** · The washed-out bridge on day 1: mended by day 8, crossed new once (in play, on day 10; met while mended 2 times); 2 map ferries met under their own names.  
  _check:_ sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216)  
  _where:_ src/sim/roadcross.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 11, fords 7, bridges being mended 7 and mended 7 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **cult** · The Cult's web: three Heralds from rank D, cells grow (to 3) and raise more, a cell broken is a clue, the hold opens and falls, schemes stopped yes and landed yes, the same seed the same web yes.  
  _check:_ sim:the Cult's web: Heralds, cells and schemes (iq-m5-346)  
  _where:_ src/sim/ashcult.js
- **cult** · The Cult: a Grade II win -2, a Grade IV -6; the crusade -1.5 a day at rank D, -1 at A, held at 0; raids warned a day ahead yes; squads on urgent notices yes.  
  _check:_ sim:the Cult pushed back and its raids warned (iq-m5-327)  
  _where:_ src/sim/cult.js, src/sim/cultwarn.js, src/sim/squads.js urgentFor
- **deep seam** · 8 stays in Cinderhold: 4 shifts, 1 breakthroughs (an old tunnel).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **dismiss** · Letting a hero go: 14 refused states refused; 12 let go at the hall (3 squads took a new lead, 0 broke up), 1 in a town with the Company.  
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
- **docs** · src/sim/northplaces.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northtalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northways.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/recent.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/recentstate.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/buildlists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/crumb.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/finderlists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/namelook.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/northart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/northprops.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/northtown.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/recentsheet.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/summonfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/svclists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/tourneysheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/townstage4.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/trelists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/trophyread.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/wakeart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/masses.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **dungeon card** · the night's camp: 5 nights inside, every camp on the party's own side, nobody back over a crossing to reach it.  
  _check:_ sim:the night's camp on the party's own side (iq-m5-330c)  
  _where:_ src/sim/dungeoncamp.js
- **dungeon card** · the lair door: 3 doors reached, the card each time with the party gathered at the master's doorway.  
  _check:_ sim:the lair door's card only at the lair's door (iq-m5-330c)  
  _where:_ src/sim/run.js
- **dungeon card** · both clocks: the same gates and the same pace; the cloud never holds the game once signed in.  
  _check:_ static:both clocks, the same gates and pace (iq-m5-330c)  
  _where:_ src/main.js
- **dungeon card** · the dungeon's card: 21 modifiers and 7 weathers in plain words, 6 lines at its fullest, each with its tip.  
  _check:_ data:the dungeon's card in plain words (iq-m5-330c)  
  _where:_ src/view/dungeoncard.js
- **dungeons** · Dungeons within three and six hours of the south's towns (the walk or the Company's own journeys): Saltmere 4/7, Gullhaven 3/7, Hrimgard 2/4, Fenwick 2/4, Cinderhold 2/5, Millbrook 1/6, Varrow Mill 2/3, Morrandt 1/1, Coldwater 1/4, Reedmarsh 1/5, Ashby 1/5.  
  _check:_ data:a fuller world: roads, dungeons, families  
  _where:_ src/sim/world.js
- **endings** · fight endings: 18 fights played to their ends; every foe that won left the field, the fallen came to one by one and the party left together.  
  _check:_ live:fight endings: the foe leaves, the fallen helped up, nobody left idle (iq-m5-330c)  
  _where:_ src/sim/run.js
- **epic foes** · Epic runs: hidden 10, puzzle 21, melt 34, butt 4, pounce 8, dive 2, gust 2, gnash 3, tunnel 2, cavein 2, rot 1, bloom 2, thorns 2, rime 5, gale 2, whiteout 2.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ tools/epicfoes190.mjs
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _check:_ data:the epic quests' foes and puzzles  
  _where:_ src/sim/monsters.js
- **epics** · The pilot paid 207.9 renown an hour of the clock against 169.5 from 2 contracts at Grade VI (123%); 139 game hours, 115 minutes at normal speed.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **every guild building inside the Quarter's wall (iq-m5-336j)** · 86 layouts, every building inside its wall; the house's plot marked out in 20, being raised in 18, finished in 32.  
  _check:_ world:every guild building inside the Quarter's wall (iq-m5-336j)  
  _where:_ src/sim/hallgrid.js
- **everyday talk** · 2043 everyday lines and exchanges for the Company, the guild's heroes, townsfolk, keepers, the household and other guilds; 501 fitted to a moment.  
  _check:_ data:everyday talk, fitted to the moment (iq-m5-307)  
  _where:_ src/sim/everyday.js
- **fights with weight** · 2 contracts played the same with the fight's weight as without; 1151 of 2492 numbers shown for 7191 blows.  
  _check:_ sim:fights with weight never touch the sim (iq-m5-342)  
  _where:_ src/view/weight.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 54 laid out, 36936 things placed (17912 sprites drawn as their 3D models, 19024 as lit sprites, of which 4195 indoors, 1296 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 68585 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 6 laid out, 14686 things placed (4326 sprites drawn as their 3D models, 10360 as lit sprites, of which 217 indoors by the catalogue's reasons, 0 lying low on the ground), 12245 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 15 laid out, 1545 things placed (221 sprites drawn as their 3D models, 1277 as lit sprites, of which 117 indoors, 9 searched by the catalogue's reasons, 0 lying low on the ground), 221 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 52 laid out, 6900 things placed (1079 sprites drawn as their 3D models, 5821 as lit sprites, of which 3435 woods by the catalogue's reasons, 0 lying low on the ground), 2052 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 2 laid out, 553 things placed (71 sprites drawn as their 3D models, 482 as lit sprites, of which 296 woods by the catalogue's reasons, 0 lying low on the ground), 245 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 2 laid out, 548 things placed (82 sprites drawn as their 3D models, 466 as lit sprites, of which 219 woods by the catalogue's reasons, 0 lying low on the ground), 98 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 2269 pieces of country in 12 chunks baked, 2024 casting their shadow, 0 with their own baked in, 245 field bounds lit as built, 0 under 5 px lying in the grass; 43 draws of the living layer read, each with its shadow.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ view/realmmap.js
- **follow-ups** · A giant's places: 12 floors, 818 pieces at 1.45 times a person's.  
  _check:_ world:a giant's furniture in the Howe  
  _where:_ src/world/rules.js GIANT_SCALE
- **follow-ups** · Unlearned skills hidden: 81 heroes read (every calling and path, levels 1, 40, 100).  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/sim/skills.js
- **follow-ups** · The Company's rows on one page: 400 sheets paged.  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/view/uiengine.js
- **follow-ups** · Squads' quests and standing: 48 quests settled, every town's regard as it was.  
  _check:_ sim:squads' quests never move standing  
  _where:_ src/sim/squadquests.js
- **furniture in use** · Stood idle all of a played day (natural, never forced): alembic, armstable, boltrack, chainwinch, crane, curio_cabinet, cutwheel, doorlantern, dovecote, f_basin, f_bedroll, f_brazier_stone, f_globe, f_orecart, f_stall_b, f_urn, firepit, fishslab, goodsshelf, helmshelf, herbtable, hiderack, hitchrail, iforge, locker, loom, mooring, netrack, orecart, shieldrack, sluicegate, stand, trough, wagon, well.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 29 of 30 patrons in, 41 in the room; The Crown in Highmoor: 25 of 26 patrons in, 34 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 46 in the room; The Kingsroad Arms in Cinderhold: 30 of 30 patrons in, 38 in the room; The Iron Kettle in Millbrook: 22 of 22 patrons in, 28 in the room.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 111 of 146 kinds of furniture present were used (35 not); at most 5% of the pieces in sight in use at once (930 looks); 48951 looks at people at their piece, 0 out of reach, 206 off their spot. Kinds used by: staff 94, folk 40, hero 6, sitter 31, watch 1, lamplighter 1, patron 1.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · 15894 pieces people use in five towns, the Quarter and a camp; 14398 (91%) with a free side, its user turned to it; 145 kinds; 18510 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **furniture in use** · Catalogue furniture: 202 used at their work, 30 seats, 14 beds, 191 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **gathering** · 9 places built: 45 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 2 guilds, 14 days: 65 pieces worn by the player's hand, 23 kept for a hero, 7 wounds tended by field care.  
  _check:_ sim:gear and care  
  _where:_ tools/police/gearcare.mjs
- **gear G1** · Damage a second across each calling's bases: knight 3.1%, ranger 0.0%, mage 0.0%, cleric 0.0%, paladin 3.1%, berserker 3.1%, rogue 4.6%, warlock 0.1%, bard 3.1%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 96%, ranger Longbow 95%, ranger Recurve 94%, mage Rod 91%, warlock Staff 101%, bard Arming Sword 98%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · A played contract's haul: 27 pieces (25 worn on the way), worn, stash, salvaged.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/haul.js
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G2** · Fight affix cues in two contracts: bleed 689, fin 312, skill 386, chill 277, sear 663, link 327, wind 16.  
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
- **gear G2** · kit 0.78 (expected 4.10): master's health 116% of a full match; kit 0.98 (expected 4.10): master's health 117% of a full match; kit 1.22 (expected 4.10): master's health 117% of a full match; kit 1.56 (expected 4.10): master's health 117% of a full match.  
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
- **gear G3** · Powers fired in nine contracts: 45 of 45 (bell 354, dawnoath 330, barbs 284, swift 269, patient 204, snare 196, ironrally 170, renewal 169, ...).  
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
- **grand** · Grand contracts played: 6, about 110 minutes each.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/run.js
- **grand** · Grand floors built: 118 at 27 great places (four and six); corridors carved wide 2799; barriers across them 134; chasms with their bridges 95; set pieces 218; rooms of other shapes 1283.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **grander casts** · 226 skills by stature 0 to 4: 63, 46, 45, 54, 18; foes in order at every grade; the dimming at most a sixth, the shake two pixels for a quarter second in a fight only; warnings drawn over every cast.  
  _check:_ data:grander casts (iq-m5-308)  
  _where:_ src/view/stature.js
- **guildname** · Seed 4411: renamed on day 7 and played to day 12: 4458 lines in the save (62 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 7 and played to day 12: 5291 lines in the save (81 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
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
- **hall rooms** · Rooms judged: 73; furnished 11% to 48% (median 31%); wall pieces 463; faults 0.  
  _check:_ live:the hall's rooms furnished, back walls standing  
  _where:_ src/view/hallrooms.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 42.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
- **hand** · Contracts watched: 2; rooms left unfinished: 0; rooms given up after HAND.most: 0.  
  _check:_ live:a room at hand finished (iq-m5-336l)  
  _where:_ src/sim/run.js
- **handbook** · The handbook maps "the Cult's web", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Cult cells", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Heralds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Cult's schemes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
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
- **handbook** · The handbook maps "the phoenix", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "ash nests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Emberlings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Undying Flame", which the policing's feature list does not know.  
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
- **handbook** · The handbook maps "the north", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the high passes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sleds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the ice road", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the moving towns", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the north's places", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The page "Rare skills, tomes and deeds" tells a tome's odds and grade, the levels, every deed and the rite as the code has them; 91 rare skills' and the book's tips have a HOW and lead to it.  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **handbook** · Every way a curio is found (10 places in the sim) and every curio set is told on the page "Curios and the cabinet"; every curio's tip says how.  
  _check:_ data:how a curio is found, on its page  
  _where:_ src/view/handbook.js
- **heat and commissions (iq-m5-203)** · 400 days at the dial's top: 176 contracts, 85 under Heat; commissions posted 1247, met 822, gold paid 18693; Heat deeds won1, clean1, won2, clean2.  
  _check:_ sim:Heat and commissions over months (iq-m5-203)  
  _where:_ src/sim/heat.js
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 320 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heroes** · Floor loot over 8 contracts: 153 pieces left by foes, 153 taken from the floor (45 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/run.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 1066 weapons and off-hands, 383 icons, 260 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **household** · 2 guilds, 14 days: 21 helpers taken on, 5 pieces bought in person away from the hall, the pack held at most 37 pieces, 0 lost or left behind.  
  _check:_ sim:household and pack  
  _where:_ tools/police/household.mjs
- **how** · 2543 tips say how to get, use or complete their thing (46 only describe); 100 handbook pages, 134 features each with a page; 2562 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **hunts** · the beasts made usable: company sent on day 7, 1 fight noted, 1 won; squads sent on day 55, 1 fight noted, 1 won; room sent on day 7, 2 fights noted, 2 won  
  _check:_ sim:the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330)
- **hunts** · the beasts made usable: 10 tips, the hunts page, the board's row and tile, the talk; the odds from 0.50 with one party to 0.75 with eight, under 0.9  
  _check:_ data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330)
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
- **iq-m5-324b** · Nights by the realm's clock: 15 made, 15 woken.  
  _check:_ live:dungeon nights by the realm's clock (iq-m5-324b)  
  _where:_ src/sim/dungeoncamp.js
- **item sets** · 4 Grade V contracts with whole sets worn: 5 set powers went off; 1 set pieces left beside a master, 1 carried out.  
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
- **kings lists** · Highmoor: 5 bouts in 8 stays, 2 won.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **known** · A known failure was not seen: live:bodies take up space "/Low Kings' Rest \(seed 4368\): Brann and Brynja stood 0\.13 tiles/" (owner work-m66 (iq-m5-300)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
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
- **known** · A known failure was not seen: live:grand contracts with four and six "/ash \(seed 6157\): Brynja \(berserker\), a hero, moved faster than a run/" (owner work-m66 (iq-m5-300: hero stats move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:grand contracts with four and six  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/The Quiet Bells \(seed 4435\): Shadow wisp-thrower and Lantern-mother stood 0\.1[0-9] tiles/" (owner work-passive318 (passives move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:the fight plan: every calling, several parties "/A friend stands still in a ranged hero's firing lane .* of the time \(a tenth at most\)/" (owner iq-m5-330c). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:the fight plan: every calling, several parties "/A bow or a spell could neither see nor reach a foe in the fight for over 8 s \d+ times/" (owner iq-m5-330c). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a) "/(ran a charge at [\d.]+ paces a second, past the top|charge crossed a wall cell)/" (owner iq-m5-330c). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:road scenes "/scene beyond_cultraid \(seed 561\): Cultist \(mage\), a foe, stood still in a fight/" (owner iq-m5-330c). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:road scenes  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:epic journeys: the pilot played to its end "/a Company of 6|a party without founders/" (owner iq-m5-334). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:nobody left behind "/palewatch \(seed 2399460\): Wren \(ranger\), a hero, stood still in a fight/" (owner iq-m5-334). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:nobody left behind  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277) "rivals hunting what the Company lets go: cult: a fallen Herald's cells linger in gloamfen" (owner iq-m5-346 (the Cult's web, on main)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:everyone in a Company of five or six speaks "/knightRogue: (Tamsin|Corwin), new to the Company, has no conversation of their own in a contract of their first weeks/" (owner main at iq-m5-342 (the talk's builds)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:a long watch holds its memory, then plays offline (iq-m5-325) "/The canvases' peak grew from [\d.]+ to [\d.]+ million pixels from the first round of places to the next/" (owner main at iq-m5-342 (the memory trim, iq-m5-325)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/police/known.json
- **lair** · Contracts played: 3; floors turned to their end: 13; the end passed first: 0.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/run.js
- **lair** · Floors built: 238; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **language** · Natural talk: 6607 lines heard (dungeon 1245, road scene 50, camp 253, town 85, hall 14, situations 3709, camp happenings 1251); answers 886 (15 with a topic each side), named 3.0%, stamped 1.4%, stiff 0.3%; stamp-repeat 4, repeat 18, names-heavy 60, feeling-announced 5, long 98, stagey 5, reply-offtopic 1, double-open 1. By ear: node tools/talkaudit114.mjs --sample=40.  
  _check:_ sim:language: natural talk  
  _where:_ tools/talkaudit114.mjs
- **language** · 2 contracts played: 160 chronicle lines read for raw decimals (5 of them a hero fitting a find).  
  _check:_ sim:no raw decimals in the chronicle  
  _where:_ src/sim/run.js
- **language** · 2 contracts and a guild's days read for raw numbers: 708 lines.  
  _check:_ sim:no raw numbers on any surface  
  _where:_ tools/police/numbers215.mjs
- **language** · Talk for every new feature: 30 builds, 147 situations forced on and heard; the bank holds 1201 lines, 557 exchanges, 227 for townsfolk, 150 for keepers, 167 for the household, 40 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · Line breaks: 1682 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 118812 lines from 459 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · A guild played 8 days (seed 5150): 1039 lines in its save read as the player reads them.  
  _check:_ sim:language: the save as read  
  _where:_ tools/police/sim.mjs player
- **language** · Words that fit the speaker: 21858 lines filled for 96874 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 2 turned away by a gate (the casting or the bubble) (conversations 1, battle banter 1); reasons: speaks of their blade without one 1, offers to heal, and cannot 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **language** · No dead ends: 6 lines on sheets and cards name a place on screen; 6 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **leaving the Quarter** · stage 0 (rank F): 25 out by 52 s, company 4 stood 6 s, 3 following, guild 21 stood 15 s, 16 following; stage 1 (rank E): 25 out by 62 s, company 4 stood 7 s, 2 following, guild 21 stood 6 s, 20 following; stage 1 (rank D): 25 out by 63 s, company 4 stood 6 s, 3 following, guild 21 stood 8 s, 19 following; stage 2 (rank C): 25 out by 63 s, company 4 stood 12 s, 1 following, guild 21 stood 6 s, 20 following; stage 2 (rank B): 25 out by 65 s, company 4 stood 10 s, 1 following, guild 21 stood 15 s, 18 following; stage 3 (rank A): 25 out by 72 s, company 4 stood 7 s, 0 following, guild 21 stood 7 s, 19 following; stage 3 (rank S): 25 out by 77 s, company 4 stood 6 s, 3 following, guild 21 stood 7 s, 18 following.  
  _check:_ live:leaving the Quarter: never stuck at the gate, every stage (iq-m5-336g)  
  _where:_ src/view/leave.js
- **leaving together** · Greywater, the Company: 4 gathered in 15 s, through the entrance by 22 s; Saltmere, the Company: 4 gathered in 17 s, through the entrance by 26 s; Greywater, a rival party: 3 gathered in 8 s, through the entrance by 14 s; the Guild Quarter, the Company: 4 gathered in 13 s, through the entrance by 51 s; a forward camp, one wounded: 4 gathered in 20 s, through the entrance by 45 s; the camp by the road, struck: 4 gathered in 17 s, through the entrance by 60 s.  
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
- **life in the Quarter** · the old seat in ruins (rank F): 8 people; sleep 34%, meals 12%, work 29%, their own time 26%. By group: hero 34/13/15/38, staff 34/11/42/14 (sleep/meals/work/own); on the move (awake) hero 24%, staff 20%. Free time: fire 1031, read 931, pipe 829, walk 530, hens 329, chat 314.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 8 at table, sat down over 125 minutes; lunch 6 at table, sat down over 78 minutes; dinner 5 at table, sat down over 28 minutes; at most 4% of seats taken, at most 0% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 28 people; sleep 33%, meals 9%, work 38%, their own time 20%. By group: hero 34/10/14/41, staff 32/9/47/12, household 33/10/41/16 (sleep/meals/work/own); on the move (awake) hero 32%, staff 31%, household 45%. Free time: chat 2181, walk 1562, drink 1408, watch 973, game 941, pipe 801, pray 760, fire 675, read 629.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: lunch 11 at table, sat down over 86 minutes; dinner 14 at table, sat down over 109 minutes; at most 7% of seats taken, at most 80% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 55 people; sleep 34%, meals 9%, work 38%, their own time 20%. By group: hero 30/9/25/37, staff 35/8/42/15, household 34/11/41/14 (sleep/meals/work/own); on the move (awake) hero 35%, staff 36%, household 45%. Free time: walk 6341, chat 5417, pray 3925, drink 3776, read 3585, fire 3427, horses 2731, fish 2700, game 2143, watch 1762, pipe 1722, bed 714, play 87, sit 4, dog 3.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 10 at table, sat down over 63 minutes; lunch 21 at table, sat down over 102 minutes; dinner 21 at table, sat down over 94 minutes; breakfast 11 at table, sat down over 70 minutes; lunch 24 at table, sat down over 97 minutes; dinner 25 at table, sat down over 127 minutes; at most 8% of seats taken, at most 78% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 40 of 43 people spent their own time differently from one day to the next.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 44 people; sleep 3%, meals 14%, work 60%, their own time 22%. By group: hero 0/15/34/50, staff 7/14/61/19, household 0/15/74/10 (sleep/meals/work/own); on the move (awake) hero 40%, staff 35%, household 50%. Free time: chat 2010, fire 1499, drink 1458, game 930, read 929, pipe 796, pray 781, walk 529, sit 299, horses 262, bed 203, play 33.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life steal** · Seen in fights: drain (warlock); blood (berserker); rogue (rogue); gear (paladin, rogue, warlock, mage); smite (berserker, rogue, paladin, warlock, mage, ranger); the same results with the events off.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/run.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **lighting** · 47 people measured across 12 lit frames (21 of them cut by an edge when lit the old way).  
  _check:_ live:people lit as a whole  
  _where:_ tools/unitlight113.cjs
- **live** · Standing dressing under foot (iq-m5-209): 4 contracts; out of a fight 0.23% of hero-time on a piece's cell (beside a back wall at all: 14.9%), in a fight 0.99%; most at The Quiet Bells (Grade 5) 0.5%.  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/view/dundress.js
- **loans** · Loans: 1 set out, 2 home.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/loans.js
- **logic** · 8 contracts in clear air and fog: 833 foe-ticks drawn waiting, 647 of them posed, 6 kinds of waiting (sway:sway, guard:look, guard:shift, sway:idle, guard:idle, pair:mutter); the largest step in a drawn alpha 0.125 a tick.  
  _check:_ live:waiting monsters  
  _where:_ src/view/waitfoes.js
- **logic** · The kit refreshed: 6 real contracts, 14 vaults opened, 7 keys left behind, 4 ropes tied, 9 antidotes drunk; never two keys.  
  _check:_ sim:the kit refreshed: never two keys, rope and antidotes used where they belong (iq-m5-334t)  
  _where:_ sim/itemuse.js
- **logic** · 5 contracts: the longest anyone stood about 2.2 s (fails past 18 s).  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/dungeoncamp.js
- **logic** · Items made to matter: 4 real contracts, 105 uses drawn and kept (bomb, rope, scroll, key, pot_hp, bandage, antidote, bread, pot_mp, torch), 0 breathers; every use kept and said on the belt's sheet.  
  _check:_ sim:items made to matter: every use seen, bread at camp, packs by the dungeon's length, each item's record (iq-m5-333)  
  _where:_ sim/itemuse.js
- **logic** · The progress watchdog's rungs played naturally: 3 contracts at Grades 4 with its patience at 20 s: rungs climbed 1: 3, 2: 2, 3: 2, 4: 1; 6 floors left down their stairs, 1 walked out, 3 barriers broken by a hero at them (0 at the watchdog's call).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js
- **logic** · 3 contracts with the lost key: 6 locks met, 0 broken open, the longest held 26 s (fails past 300 s).  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · A cornered archer shoots: 6 of 6 archers set in a dead end with a blade before them loosed their bows.  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · Monsters never stand about ignored: 5 contracts at every grade (sites of different settings, a quest dungeon, grand floors); no living foe stood within 1.6 paces of the party for 8 s with neither side fighting; 362 foes fell and a view that never saw them fall drew none, a watching view each only while it faded (5792 frames of fading).  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · 1 contracts with a friendly party (1 met): 67 heals of the Company's reached them, 7 of theirs reached the Company.  
  _check:_ live:heals reach a friendly party (iq-m5-289a)  
  _where:_ src/sim/run.js friendHeal
- **logic** · 2 contracts: 1240 ranged shots, the middle one from 5.9 paces (a quarter 4.7, three quarters 6.9); 11.1% of the ranged's fighting time within 3 of a blade; 84 dashes and leaps (35 charges run, 49 leaps), 1420 ticks of charging, none through a wall or past the top.  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/run.js
- **logic** · 2 contracts: the longest a foe stood unstirred in plain sight of the party 0.0 s (fails past 3 s).  
  _check:_ live:foes notice the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · THE GUILD'S BONDS read against 2 played saves, their edge cases and a hundred-hero guild: 828 pairs, every one read right, nothing written.  
  _check:_ sim:the guild's bonds read right against the save (iq-m5-292)  
  _where:_ src/sim/bondread.js
- **logic** · Reaches: ranger 9, mage 9, warlock 9, bard 8.25; foes skel_archer 8.25, gravecaller 8.25, r_ranger 9, r_mage 9; roles archer 8.25, caster 7.5, summoner 6.75.  
  _check:_ data:the ranged reach half as far again (iq-m5-289a)  
  _where:_ src/sim/classes.js
- **logic** · 1 contracts in the Greywater Catacombs with a party of three at level 7: the longest with no new room, fight or puzzle 109 s (fails past 1200 s).  
  _check:_ live:no floor holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · Nobody held nose to nose: 2 contracts at Miller's Barrow and the Greywater Catacombs; the leader never stood more than 10 s making no way to a goal (the progress watchdog climbed 0 rungs in all).  
  _check:_ live:nobody held nose to nose (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · Carried out, never strolling: 9 rescues borne on litters and shoulders, 5 lost fights carrying their fallen.  
  _check:_ sim:carried out, never strolling (iq-m5-289)  
  _where:_ src/sim/run.js carryBeat
- **logic** · 3 scouted raids: the first blow 6, 6, 6 paces from the gate, 3 held; unscouted, the same raids' first blows at 2, 2, 3 (the late alarm kept).  
  _check:_ live:a scouted raid met at the gate (iq-m5-289a)  
  _where:_ src/sim/run.js turnOut
- **logic** · Every grade a rank opens is charted and open; every story dungeon reachable (the Crypt of Ash from rank S).  
  _check:_ data:every grade a rank opens is charted and open (iq-m5-275)  
  _where:_ src/sim/realm.js
- **logic** · A squad's contract, a lent hero's day and a Party Finder run are told in the feed, no longer offered to watch (the user, 14 Nov); rescues and the Cult's raids are.  
  _check:_ data:a squad's contract no longer offered to watch (iq-m5-289)  
  _where:_ src/sim/beyond.js WATCHABLE
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **memory** · The trims let go only of idle art; a change of scene and the sweep trim; the safety valve runs once on frames kept slow.  
  _check:_ data:memory kept in bounds: the trims (iq-m5-325)  
  _where:_ src/view/memtrim.js
- **memory** · main.js trims its towns and the caches on every trim; no trim touches the offline shell or the saves.  
  _check:_ static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325)  
  _where:_ src/main.js
- **memory** · A long watch held: heap at most 85.4 MB, canvases at most 55.19 Mpx, towns kept at most 3; late on 2.7 MB and 0.5 Mpx a minute.  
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
- **memory** · run:catacombs: the fullest trim left a paused screen as it was (0 pixels, 0 on their own).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/memwatch325.cjs
- **memory** · After a full trim the game loaded and played with the network cut (clock 3085 to 3152; caches iq-m5-343,iq-start).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ sw.js
- **monbacks** · 112 monster backs drawn of 112 wanted; 69 side-on looks on their gaits; 70 of 70 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **mood** · Two real contracts: 62 conversations told, 13 of them mood exchanges.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/talk.js
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **names** · 354 fixed names, none alike; checked against 1050 names of the world.  
  _check:_ static:every gear name its own (iq-m5-302)  
  _where:_ src/sim/gearnames.js
- **names** · 162 named pieces in a played guild, every name its own; a second unique made one of a kind; named the same twice.  
  _check:_ sim:a played guild's pieces each named once (iq-m5-304)  
  _where:_ src/sim/naming.js
- **names and looks** · 29 looks from names and marks, each drawn on a test blade and none black; the card's words and a named legendary's line; tips and the page.  
  _check:_ data:the name is the look (iq-m5-304)  
  _where:_ src/view/namelook.js
- **next stop** · 1 guilds, 5 days: the next stop read 1440 times and through 5 contracts; it changed 13 times, never back and forth.  
  _check:_ sim:the next stop holds  
  _where:_ src/realm.js pickSalt, src/sim/company.js stewardPreview
- **nightcamp** · Contracts played: 4; nights inside: 13 (the summary model 11); happenings: 7, of them fought: 1.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/dungeoncamp.js
- **north** · 368 older journeys compared with the north open and closed: 0 moved.  
  _check:_ sim:the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places' own things (iq-m5-352)  
  _where:_ src/sim/travel.js
- **north** · The north's own things taken up in Thawmoot, Haysel and Deepwinter: 26 of 26.  
  _check:_ sim:the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places' own things (iq-m5-352)  
  _where:_ src/sim/northplaces.js
- **north** · The north's talk: 4 situations, 147 lines and exchanges.  
  _check:_ data:the north: its regions, places, styles, buildings, tips and talk (iq-m5-352)  
  _where:_ src/sim/northtalk.js
- **opening** · 6 contracts, 283 fights: 642 foes took their beat, 193 charged or lay in wait, 409 heroes readied, the party saw them first 12 times; still with no reason 0.  
  _check:_ live:fights start realistically: the beat, ambushers, nobody still (iq-m5-327)  
  _where:_ src/sim/opening.js, src/sim/run.js openBeat, openFight
- **opening** · The opening: a foe's beat 0.75 to 1.25 s, a hero's 0.2 to 0.50 s; 4 banter kinds, 156 lines (kept private).  
  _check:_ data:fights start realistically (iq-m5-327)  
  _where:_ src/sim/opening.js, src/sim/run.js openBeat, openFight
- **other guilds' calls (iq-m5-337a)** · Board calls posted over 30 days with the chance lifted: 30.  
  _check:_ sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a)  
  _where:_ src/sim/callboard.js
- **other guilds' calls (iq-m5-337a)** · Calls a week: hold 0.13, caravan 1.69 (an ally's 0.75, a Neutral guild's 1.44); joint runs posted 0.69 by allies, 3.13 on the board.  
  _check:_ sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a)  
  _where:_ src/sim/callboard.js
- **other guilds' calls (iq-m5-337a)** · Joint raids, the raiders' wins: weaker 0/12, matched 13/36, stronger 9/12 (no target share).  
  _check:_ sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a)  
  _where:_ src/sim/callboard.js
- **others** · 12 contracts with others forced in: met in 11; the longest anyone stood idle outside a set piece 2.7 s; endings boss 1, back 6, beaten 2, robbed 2, ahead 1.  
  _check:_ live:others the whole way  
  _where:_ src/sim/others.js
- **others** · 3 contracts with others: joined a fight in 1, stood off in 1, 117 shots of theirs; the longest a friend stood by a fight 0.2 s (fails past 4 s).  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/meet.js
- **outskirts** · Round the towns: Fenwick withyfence 35, peatbank 5, peatstack 6; Ashby spoilheap 10, rails 2, f_orecart 3, fallenframe 1, slagheap 4, oldadit 1. Past the scenes' edges: fen road 7, ash road 6.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **packs** · 9 callings in 4 kinds of kit, each drawn from the front and from behind either way, at most 56 fills a hero a frame.  
  _check:_ data:packs on the road: every calling, front and back  
  _where:_ src/view/travelkit.js
- **parties** · parties together: a joint run watched 150 s with 8 heroes, floor 1, 42 foes on it.  
  _check:_ live:parties together: a joint run and a guild raid on the same floors, nobody pinned (iq-m5-330b)  
  _where:_ src/sim/parties.js
- **parties** · parties together: a guild raid watched 150 s with 12 heroes, floor 1, 54 foes on it.  
  _check:_ live:parties together: a joint run and a guild raid on the same floors, nobody pinned (iq-m5-330b)  
  _where:_ src/sim/parties.js
- **parties** · parties together: 46 master forms each with its own art; the parties' weight 0.55, 0.85, 1.02; a crowd's way 5 against 3  
  _check:_ data:parties together: every master drawn, the growth, the crowd's floors, the words (iq-m5-330b)  
  _where:_ src/sim/parties.js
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
- **pieces drawn in their true order (iq-m5-341)** · The Quarter at rank D: 2353 pieces, 3183 shared columns, 0 out of order; The Quarter at rank B: 2700 pieces, 4818 shared columns, 0 out of order; The Quarter at rank S: 2685 pieces, 4836 shared columns, 0 out of order; greywater: 1511 pieces, 2569 shared columns, 0 out of order; saltmere: 3716 pieces, 5233 shared columns, 0 out of order.  
  _check:_ world:pieces drawn in their true order (iq-m5-341)  
  _where:_ src/view/steady.js
- **place first** · Greywater: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 30% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 29% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 32% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 28% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 23% of a stay on its own things.  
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
- **place first** · Coldwater: 22% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Varrow Mill: 20% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashcombe: 24% of a stay on its own things.  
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
- **place first** · Stoneacre: 20% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Saltcote: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Westmarch End: 19% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Withy Holme: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **puzzles** · Contracts played: 8; puzzles solved 38, forced 2, left for the long way round 0 (last floors).  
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
- **quests** · Quest contracts played: 8; the aim met in 8.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/questrun.js
- **quests** · 1 guilds, 15 days: 2 pursued (2 in hand in time), 0 haggles, 2 choices answered, 1 quests late, 0 lapsed; the story's step gaps 2, 16 days.  
  _check:_ sim:the quest rework: pursued, haggled, chosen, paced  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 1 guilds over 15 days: 4 opened (relic 1, escort 1, rescue 1, lair 1), 3 done, 2 people home again.  
  _check:_ sim:quest dungeons over weeks  
  _where:_ src/sim/questdungeons.js
- **quests** · 1 guilds, 15 days: 1 quests tracked, 1 worked; 255 posts on the wall (17.0 a day).  
  _check:_ sim:quests worked, the wall  
  _where:_ src/sim/questlog.js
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
- **queue** · The Steward building: queued archive1, chapel1; started archive1, chapel1, barracks1, forge1, tavern1, infirmary1, vault1, maproom1, yard1, barracks2, forge2, armoury1, yard2.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **raiding rival halls (iq-m5-276)** · 1 raids on rival halls, 1 won; the last guild raided by rivals 2 times.  
  _check:_ sim:raids on rival halls over weeks (iq-m5-276)  
  _where:_ tools/police/raid276.mjs
- **raids** · 3 guilds, 40 days: 1 raids scouted, 1 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _check:_ sim:raids come when they say  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **real winter snow, trees by the month (iq-m5-336k)** · Deepwinter's lawn: Vellmarch dry sd 15.3, 353 tones, 90% white, 1% grass; Heartland 74% white, 20% grass; drizzle mean 142 against 234.  
  _check:_ world:real winter snow, trees by the month (iq-m5-336k)  
  _where:_ src/view/snowlie.js
- **realm map** · The route line on its road: 675 journeys (foot 111, coach+foot 260, boat+foot 103, boat+coach+foot 174, boat+coach+foot+ship 9, coach 5, foot+ship 6, boat+coach 1, boat+foot+ship 2, coach+foot+ship 4), no loop, nothing off the roads, rivers and sea lanes.  
  _check:_ data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333)  
  _where:_ src/sim/roadline.js laidOnRoad
- **realm map** · Thawmoot: 99 chunks; eeltrap 52, game:deer 19, game:hare 46, game:heron 30, hedge 1291, mill 15, peat:cut 21, peat:stack 31, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 725, wattle 30, well 6, withy 116, work:adit 10, work:frame 8, work:pit 14, work:rails 39, work:scrub 69, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 1.1% (1.1% before iq-m5-209, 2.2% without the pass), cinder 5.4% (8.1% before iq-m5-209, 9.7% without the pass), heartland 4.8% (3.1% before iq-m5-209, 6.5% without the pass), vellmarch 4.1% (4.1% before iq-m5-209, 4.6% without the pass), gloamfen 1.0% (1.1% before iq-m5-209, 1.1% without the pass); Heartland hedge pieces 1227 (2134 before); placing 58 ms a chunk (57 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **realm map** · Crossings on the realm map: 13 bridge stone, 4 bridge timber, 2 ferry timber; 14 landings, 95 dungeons' pictures, 375 roads and streets walked (1042 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **RECENT (iq-m5-334z)** · Taken up again, the same as a yes then: a great beast let go, a quest turned down, a request turned down, a pact declined, an ally's call declined, a truce refused, a forward camp turned down, a seat left for later, an epic answered not yet; passed entries never open again; the list kept to 30; recording changes nothing.  
  _check:_ sim:RECENT: a no taken up again is a yes then, passed stays passed, bounded, recording changes nothing (iq-m5-334z)
- **RECENT (iq-m5-334z)** · Every kind recorded where it is answered or shown (16 kinds); the sheet two taps from the tab bar, on the Guild screen and the realm feed; the tips with their HOW.  
  _check:_ data:RECENT: every card and note recorded, two taps away, tips with HOW (iq-m5-334z)
- **renown caps** · Saltmere: 17 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Hrimgard: 18 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Fernhythe: 18 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Stoneacre: 36 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Kellbridge: 20 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Hythe Cross: 23 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Withy Holme: 24 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **rival layouts** · 80 halls built (40 guilds at two ranks): 50 laid out the other way about, every one crossed by the raiders to the hall and the stair, every door onto floor, each the same built twice and none like another.  
  _check:_ data:rival compounds laid out their own way (iq-m5-306)  
  _where:_ src/sim/hallgrid.js
- **rivals** · 1 guilds, 45 days: 4 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _check:_ sim:rivals drawn to the Company's dungeon  
  _where:_ src/sim/rivals.js pullTo
- **road scenes** · Road events by staged and fired leg: foot>foot 11, coach>coach 6, foot>camp 10, boat>boat 2.  
  _check:_ sim:road events on the leg they were staged for  
  _where:_ src/sim/events.js
- **rules** · 154 rule lines in CLAUDE.md, 174 ledger entries: 162 held by checks (6 with a gap noted), 0 by eye only, 13 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-343); add them at release: node tools/savecompat.mjs --make .  
  _check:_ data:the save corpus and migrations  
  _where:_ tools/savecorpus/
- **scenefix204** · Road events by how the Company travels, the coach in a scene, the fade and the closing card; words that fit the hand; "on the way" only on the way: checked.  
  _check:_ data:road scenes by the way of travel, words that fit the hand  
  _where:_ src/sim/events.js
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene toll)
- **scenes** · Scene "tourney": a long bubble (54 letters): "The Guild Tourney! The «G» against {foe}, for {round}!"  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene tourney)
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
- **seats** · In Greywater: 158 seats, 11 people sat down in 30 s (at most 9 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 436 seats, 92 people sat down in 30 s (at most 54 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 740 seats, 48 people sat down in 30 s (at most 22 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 61 seats, 5 people sat down in 30 s (at most 4 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 274 seats, 18 people sat down in 30 s (at most 18 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1669; people who sat down: 174; faults: 0.  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats in the registry: 32 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **sets look the part** · 6 full-set marks front and back, trims for every calling of each set's type, the mark only on a hero of its type, the call naming the set or SET COMPLETE!, tips and the page.  
  _check:_ data:sets look the part (iq-m5-305)  
  _where:_ tools/art/sets305.py
- **sets look the part** · A hero in a whole set noted once, for the feed and the talk.  
  _check:_ sim:a whole set noted once (iq-m5-305)  
  _where:_ src/sim/sets.js
- **sheets** · 83 sheets and 6 scenes in the table. Taps from the tab bar today: 3: couriers, wall, bestiary, deeds, fame, trophies, annals, tomes, warrecord, houses, allies, tourney, waitroom, handbook, settings, changelog, banner, ranks, rival, games, commission, buildq, lodgings, curios, runcard, calendar, graid, beyond, fitpick; 2: charter, guildgroup, epic, ledger, treasury, household, notices, collections, recent, raids, works, auction, build, room, vault, forge, ghero, muster, squad, bonds, recruits, stash, relics, finder, company, site, place, group, feed, hunts, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 21 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sights** · Through the trip engine, 120 days from Highmoor: 15 stops planned, 15 reached; the sights by the planner over 480 journeys: 120 stops (whitehorse 12, ninemaids 17, blacksands 14, ashlow 16, drownedtower 11, slaggiant 13, kellwood 10, beaconhill 15, gulllighthouse 12).  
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
- **stillness** · The watchdogs: 441 runs and maps watched (findings from 0 checks: none), 23616 units watched over 4575789 ticks: still with no reason 1, sprinting 0, never noticing 0, another party standing by 0, fights stalled 0; the way forced 0 times.  
  _check:_ live:the watchdogs: summary  
  _where:_ src/sim/watchdog.js, src/sim/progress.js
- **straggle** · Contracts watched: 21; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 4 s; regrouped by the last resort: 0.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/run.js
- **stride** · dungeons, heroes exploring: 1280 steps at about 2.5 m/s (1.55 tiles a second; run 38% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 16.6 (95th 20.1); the feet at most 5.5 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, foes: 46 steps at about 2.8 m/s (1.76 tiles a second; run 24% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 6.4 (95th 19.2); the feet at most 4.5 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, beasts and crawlers: 18 steps at about 5.6 m/s (3.47 tiles a second; run 78% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.3 (95th 21.0); the feet at most 5.9 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, heroes in a fight: 277 steps at about 4.4 m/s (2.74 tiles a second; run 87% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 13.0 (95th 19.7); the feet at most 6.1 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, heroes on the road: 470 steps at about 3.2 m/s (2.00 tiles a second; run 91% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 18.4 (95th 21.1); the feet at most 5.0 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, people and foes on the road: 59 steps at about 4.9 m/s (3.05 tiles a second; run 56% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.4 (95th 18.4); the feet at most 5.6 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, defenders in a raid: 150 steps at about 5.0 m/s (3.13 tiles a second; run 88% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 16.6 (95th 19.3); the feet at most 6.1 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, raiders: 283 steps at about 4.0 m/s (2.51 tiles a second; run 89% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 12.8 (95th 18.8); the feet at most 5.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, townsfolk: 1105 steps at about 2.2 m/s (1.39 tiles a second; run 8% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 21.9 (95th 31.0); the feet at most 4.8 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, animals in town: 345 steps at about 0.9 m/s (0.55 tiles a second; run 35% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 11.2 (95th 25.0); the feet at most 5.4 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, animals in the Quarter: 264 steps at about 1.8 m/s (1.12 tiles a second; run 97% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 20.1 (95th 52.3); the feet at most 6.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the forward camp, the forward camp's people: 203 steps at about 1.9 m/s (1.16 tiles a second; run 0% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 27.0); the feet at most 4.5 px from the hips (99th).  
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
- **tactics** · Line-ups 8 at Grades 5: 591 plans, 84% of blows on the called foe, 2% of rethinks leave a living focus, longest fight 32 s; foe archers at the back line 0% (I, II) and 41% (V up), brutes at the front 100%; 9 line-ups planned for, 17 paths.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Several parties: 17870 ally-ticks teamed up, 810 foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally 6.0% of 11465 shooting ticks; a rival's brawl fought; 10 road fights, 171 plans; 2 raids planned for.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · The ground: 4 line-ups at Grades 3, 5, Careful with Hold the doorways and Steady, 364 fights: 8 pulls and 5 passages held (3 line-ups), 90 s held, 15 regroups (chased, joined); a friend standing in the firing lane 9.7%, the back line in cover 49.7%, the cleric 2.6 paces from the tank; foes: 1364 ticks screened, 655 ticks hanging back, 33 flights.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Freezes and retreats: 6 contracts (3 at level, Grades 5; 3 four levels under with three heroes), 47 fight-minutes: 0 group freezes, 0 heroes idle over 6 s, 0 left behind; wins 3 at level and 0 under; retreats tried 3 (in 0 contracts at level and 2 under), got clear 1; 20 stair reads, turned back 0 at level and 0 under.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Timing and leaders: 10 contracts (5 line-ups at Grades 5, 7, 11 paths): stuns in hard fights 106 (52% on danger); big skills kept 1971 times near 21 lairs, 239 spent in a master's or lieutenant's fight, 16% (17 of 109) still coming back when a master or lieutenant was met; 391 heavy blows on a marked foe, 7432 waits for a mark; 27 heals and wards ahead (13 met by the blow), 13 of 173 telegraphed blows met so; 93 masters' calls, servants on the called 59%; 2284 guard ticks, between 37%; 37 summonings by the back line; 15 road fights (0 lost), blades on the call 71%; 3 raids.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **talk bank moods** · 2859 bank lines read: every key a known mood or the situation's own; 173 written with a mood read as its nearest.  
  _check:_ data:talk bank moods the engine knows (iq-m5-307)  
  _where:_ src/sim/talkbank.js
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
- **talk everywhere** · 420 kinds of event in 33 families; every Company voice has fitting lines for 420, some for 0, none for 0.  
  _check:_ data:talk everywhere: every event kind has its row and its lines (iq-m5-307)  
  _where:_ src/sim/talkhook.js
- **talk147** · cleric (the newcomers in their first weeks): dungeon talk Brann 27%, Wren 25%, Odrin 16%, Brynja 16%, Mirela 15%; chatter Brann 19%, Wren 19%, Odrin 17%, Brynja 19%, Mirela 27%; newcomer lines 15 in the dungeon, 46 in the views; group exchanges 1 in the dungeon, 5 in the views.  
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
- **talk326** · Talk over 14 days of a played guild: 1475 lines (road 83, dungeon 597, camp 582, town 185, hall 28); looking back 0.0% (worst span 0.0%), 0 memories, 0 come round inside 14 days; distinct lines a hundred: mean 96, worst 90; the talk proper 654 lines, looking back 0.0%, 508 distinct (counts only).  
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
- **tenants travel, tales settle (iq-m5-188)** · 2 sites held or sought by new tenants, 7 tales told, 3 settled, in the guilds played.  
  _check:_ sim:tenants travel, tales settle (iq-m5-188)  
  _where:_ src/sim/refill.js
- **the chase** · A copy for each hero of the type, the quest open until each has the whole set and again when one is lost; fitted armour and refitting, renewing within the limit, the forge's piece as chosen, the Steward's set plan never over your pick, one whole set at a time, the drop's chance unchanged.  
  _check:_ sim:the chase for sets: copies, refits, renewing, the Steward's plan (iq-m5-303)  
  _where:_ src/sim/sets.js
- **the five ticks (iq-m5-265)** · guilds played: 8 road tales heard, 8 settled on the roads travelled, 0 new tenants seen for themselves  
  _check:_ sim:the five ticks played (iq-m5-265)
- **the five ticks (iq-m5-265)** · 183 resettlings with new tenants: the news wrong about 31% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the grand vault** · a poor guild: 0 bars, reservecoffer 1, lockcage 1, chestpile 2, vaultarmour 1, vaultplinth 1, vaultdoor 1, treasurestand 2; a middling guild: 12 bars, reservecoffer 2, lockcage 1, chestpile 2, hoardmound 1, vaultplinth 2, vaultarmour 1, goldrack 2, ingotstack 2, vaultdoor 1, treasurestand 3; a rich guild: 30 bars, reservecoffer 3, lockcage 1, chestpile 2, hoardmound 2, hoardpile 1, vaultarmour 1, vaultplinth 3, vaultrack 1, goldrack 2, ingotstack 5, vaultdoor 1, treasurestand 3.  
  _check:_ world:the grand vault drawn by the coffers (iq-m5-342)  
  _where:_ src/view/vaultdress.js
- **the great beasts (iq-m5-277)** · the Company hunting at rank D: 2 beasts, 3 cards, 2 hunts (1 won), 0 giants, rivals 0 kills in 0 tries; rivals hunting what the Company lets go: 2 beasts, 4 cards, 0 hunts (0 won), 0 giants, rivals 1 kills in 9 tries; the dragon at rank S: 2 beasts, 2 cards, 2 hunts (2 won), 0 giants, rivals 0 kills in 0 tries  
  _check:_ sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)
- **the great beasts (iq-m5-277)** · the fight's ranking: 1 hunts won, each naming its top five and best healer, the first's prize at the grade's best rarity and kept for them, the healer's lesser; another guild's winner takes it home; no XP or renown  
  _check:_ sim:the fight's ranking: harm, healing, prizes (iq-m5-289)
- **the great beasts (iq-m5-277)** · a hunt (177.7 s, not slain) and a guild's beasts over 20 days the same twice  
  _check:_ sim:the great beasts the same twice (iq-m5-277)
- **the great beasts (iq-m5-277)** · 60 battlefields built (10 kinds in six countries): large, walkable, three ways in or more, with cover; every beast's fields laid four ways (at most 64% alike) with its own spoor  
  _check:_ world:the great beasts' battlefields (iq-m5-277)
- **the great beasts (iq-m5-277)** · 10 kinds in three tiers, each with art, homes, fields, moves drawn and a trophy; tips, page, deeds, the end game's mark and the talk in place  
  _check:_ data:the great beasts: kinds, tiers, art, tips (iq-m5-277)
- **the guild growth G3 to G5 (iq-m5-218)** · Day 300: 4 other guilds at rank B or above; the top Gilded Lantern A 199537, Hollow Oath B 62057, Emberhorn B 59443, Willow Keys B 58875.  
  _check:_ sim:several rival guilds grow, not one (iq-m5-334j)  
  _where:_ src/sim/rivals.js
- **the Guild Quarter grown tier by tier (iq-m5-336a)** · 12 rooms grow tier by tier on their own ground; the lodge sleeps on its loft.  
  _check:_ world:the Guild Quarter grown tier by tier, the lodge's loft (iq-m5-336a)  
  _where:_ src/sim/hallgrid.js
- **the Guild Quarter spread out (iq-m5-348)** · Seats against the roster: F t1/0: 8 beds, 30 seats (+6 high); F t5/3: 100 beds, 118 seats (+8 high); E t1/0: 8 beds, 30 seats (+8 high); E t1/0: 8 beds, 30 seats (+8 high); E t5/3: 100 beds, 118 seats (+8 high); D t1/0: 8 beds, 30 seats (+8 high); D t2/1: 44 beds, 74 seats (+8 high); D t5/3: 100 beds, 118 seats (+8 high); C t1/0: 8 beds, 30 seats (+10 high); C t3/2: 69 beds, 106 seats (+10 high); C t5/3: 100 beds, 118 seats (+10 high); B t1/0: 8 beds, 30 seats (+10 high); B t4/3: 96 beds, 118 seats (+10 high); B t5/3: 100 beds, 118 seats (+10 high); A t1/0: 8 beds, 30 seats (+10 high); A t5/3: 100 beds, 118 seats (+10 high); A t5/3: 100 beds, 118 seats (+10 high); S t1/0: 8 beds, 30 seats (+10 high); S t5/3: 100 beds, 118 seats (+10 high); S t5/3: 100 beds, 118 seats (+10 high).  
  _check:_ world:the Guild Quarter spread out, the great hall seating the roster (iq-m5-348)  
  _where:_ src/sim/hallgrid.js
- **the Guild Quarter spread out (iq-m5-348)** · 6 saves of iq-m5-289 and iq-m5-290 laid into the spread Quarter and played.  
  _check:_ live:old saves laid into the spread Quarter (iq-m5-348)  
  _where:_ src/sim/hallgrid.js
- **the guild's guards on their rounds (iq-m5-336a)** · Rank B: 2 guards, 18 greetings, corners 9/8, the longest stand 0 s.  
  _check:_ live:the guild's guards on their rounds (iq-m5-336a)  
  _where:_ src/view/hallmap.js
- **the guild's guards on their rounds (iq-m5-336a)** · Rank S: 3 guards, 28 greetings, corners 9/8/8, the longest stand 0 s.  
  _check:_ live:the guild's guards on their rounds (iq-m5-336a)  
  _where:_ src/view/hallmap.js
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the mass grammar** · 19 Quarter buildings shaped by their masses at tier V, every mass inside its footprint; homes keep the old box.  
  _check:_ data:the mass grammar: masses inside their footprints (iq-m5-306)  
  _where:_ src/world/masses.js
- **the path's second step (iq-m5-319)** · Six contracts at Grade V: 17 of 18 carried skills cast (380 casts), the same twice; the moment marked once at rest.  
  _check:_ sim:the path's second step: every form skill cast, the moment at rest (iq-m5-319)  
  _where:_ src/sim/pathforms.js
- **the path's second step (iq-m5-319)** · The widest path's dungeon header is 181 units today; every form's held to 181.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/view/calling.js
- **the path's second step (iq-m5-319)** · 18 higher forms, each its own title, two skills, cast, icons and look front and back.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/sim/pathforms.js
- **the phoenix (iq-m5-337e)** · four hunts of the grown bird (3 slain, 4 pyres, never two in a fight), the Flame the same twice, 52 Emberlings met and 21 rose once from their ash  
  _check:_ live:the phoenix: the pyre once a fight, an Emberling's rise (iq-m5-337e)
- **the phoenix (iq-m5-337e)** · the cycle holds: nest where it fell, risen on day 80 after with 2 beasts between, one answer, the Flame at rank S burning down unhunted, a rival's kill, Emberlings only where they belong  
  _check:_ sim:the phoenix: the nest, the rising, the Undying Flame, rivals, Emberlings (iq-m5-337e)
- **the phoenix (iq-m5-337e)** · two forms, their moves, the Eyrie and its spoor, prizes, curios, trophies, deeds, tips, the page and the talk in place  
  _check:_ data:the phoenix: forms, moves, the Eyrie, prizes, deeds, tips (iq-m5-337e)
- **the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)** · 12 Quarters laid and looked over: runs, rugs and the trophy hall.  
  _check:_ world:the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)  
  _where:_ src/view/hallmap.js
- **the Quarter's lights** · Rank F: {"door":0,"lane":0,"square":0,"greens":0,"brazier":1,"founders":2}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank E: {"door":18,"lane":33,"square":0,"greens":0,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank D: {"door":23,"lane":33,"square":4,"greens":0,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank C: {"door":25,"lane":31,"square":4,"greens":5,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank A: {"door":43,"lane":25,"square":4,"greens":3,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · The lights are the view's alone: the sim's hall grid is unchanged.  
  _check:_ sim:the Quarter's lights are the view's alone (iq-m5-306)  
  _where:_ src/sim/hallgrid.js
- **the treasure room** · The treasure room follows what it holds (more gold, more coin; a raid, less), the walkway is kept and the raid's map is unchanged.  
  _check:_ world:the treasure room filled by what it holds (iq-m5-311)  
  _where:_ src/view/vaultdress.js
- **the trophy hall** · Every trophy placed, the finest nearest the door, the chest only for what nothing can hold (the trophy hall holds 1000035 at tier 1, 1000045 at tier 2, 1000051 at tier 3, 1000054 at tier 4, 1000060 at tier 5).  
  _check:_ data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l)  
  _where:_ src/view/trophyplace.js
- **the trophy hall** · Trophies shown once each (37), the cases of smaller finds, the grand piece, each story told; the vault's talk in every voice.  
  _check:_ data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311)  
  _where:_ src/view/hallmap.js
- **the water lapping** · The realm map: 543 lap points on its rivers and lakes over the chunks looked at; 14 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **through** · Contracts watched: 2; puzzles opened: 14; left not gone through: 0.  
  _check:_ live:through the door it opened (iq-m5-336h)  
  _where:_ src/sim/run.js
- **tolls** · 15 toll scenes where the Company would not or could not pay: it turned back every time. On the road, 10 of 10 went round (4 by another road, 6 by a track round the chain), 0 to 4.4 hours more, and 10 reached where they were going.  
  _check:_ live:a toll not paid goes round  
  _where:_ src/sim/trip.js tollRound, src/sim/scene.js toll, src/sim/run.js leave
- **tomes and deeds (iq-m5-312)** · 4 tomes (2 on the shelf) and 7 deeds done, each with its hero and day; nothing unlearned named on the sheet or in its tips; nothing left counted; nothing written; an old save and 20 saves of the corpus read back the same  
  _check:_ sim:tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312)  
  _where:_ src/sim/tomebook.js
- **tomes and deeds (iq-m5-312)** · TOMES AND DEEDS under COLLECTIONS, its row, its tips and its talk; no boon; a new guild's book names nothing unlearned and counts nothing left  
  _check:_ data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312)  
  _where:_ src/sim/tomebook.js
- **town life** · 40 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 78% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 75% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Greywater: 19 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 100%, gone at two 100%; 10 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 95%, gone at two 100%; 42 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · 22 businesses played in towns: the business, then the rest of the stint spread over what is done there.  
  _check:_ live:town life: business, then a spread  
  _where:_ src/view/perform.js
- **town life** · Flicker in towns over 45.9 person-minutes (Greywater's square by day 60 people; Highmoor's market at noon 86 people; the Drowned Lantern at night 55 people): order 0.24, facing 0.61, pose 0.65, jitter 11.88 a person-minute.  
  _check:_ live:town life: no flicker  
  _where:_ src/view/steady.js
- **town life** · 208 performances for 206 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **treasury** · the player's hand, seed 6100, 30 days: spent works 17,522, rebuild 4,055, chapter 49,670, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 77,479, monument 96,373, wings 82,041, estates 61,884, livery 21,555, trainer 6,736, squire 740, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _check:_ sim:the Treasury  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 30 days: spent works 25,839, chapter 47,272, games 34,151, village 525,426, roads 46,897, monument 53,890, wings 169,143, estates 239,134, livery 146,851, fort 33,682; works 3 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 30 days: spent commission 117,855, auction 164,053, trainer 20,546, squire 2,258, scholars 30,932; works 0 finished; chapter houses 0; commissions done 3; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 30 days: spent auction 26,945, crusade 5,656, ventures 21,016, insure 840; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 5,656 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 40 days with a relic lot every week: the Steward bid on 2 (seasons 2), won 1.  
  _check:_ sim:the Steward's relic bid under Save  
  _where:_ src/sim/auction.js stewardRelicBid
- **types** · 3 Grade V contracts with sets worn by path (a Ravager, a Pyromancer, a Beastmaster): 4 set powers went off.  
  _check:_ live:set powers by type in a fight (iq-m5-302)  
  _where:_ src/sim/run.js
- **types** · Five types: nine callings at home, eighteen paths placed once; every set's power for its whole type and no other; no old bonus lost; readings by seat the same size; migration 6 records types and cuts.  
  _check:_ data:the five types of hero, no old bonus lost (iq-m5-302)  
  _where:_ src/sim/types.js
- **ui** · 2 contracts: 97 chronicle lines read at the iPhone 16 Pro's width, the longest 2 lines.  
  _check:_ sim:the chronicle in three lines  
  _where:_ src/view/hud.js ticker
- **ui** · The camp framed: 14 camps on 2 phones, every piece and person inside the space between the header and the foot at zoom 1.00 to 2.00, its middle in the middle, held still.  
  _check:_ data:the camp framed on the phones and held still (iq-m5-285)  
  _where:_ src/view/campframe.js
- **ui** · iq-m5-333: zoom in quarters, the belt tight, names over heads at a third in fights, the HEROES list, five feed lines, portraits from the gear, the wagon's file and the packs by length all read right.  
  _check:_ data:iq-m5-333: zoom in quarters, the belt, the names over heads, the HEROES list, the wagon's file, the feed's five lines, portraits from the gear (iq-m5-333)  
  _where:_ tools/police/ui333.mjs
- **ui** · Tap areas: 2149 buttons grown on 400 random screens, none overlapping or off the screen.  
  _check:_ data:tap areas grown, never shared  
  _where:_ src/view/tapslop.js
- **ui** · The dungeon card reads its master whole: 94 names at four widths (1128 cases).  
  _check:_ data:the dungeon card reads its master whole (iq-m5-289)  
  _where:_ src/view/masterline.js
- **ui** · The speed box shows on every screen where game time runs (hallmap, realm, town, camp, bivouac, scene, run).  
  _check:_ static:the speed box wherever game time runs (iq-m5-290)  
  _where:_ src/view/hud.js
- **ui** · The kit refreshed: rope and antidotes packed by length with words, tips and icons; nine slots on the belt at most, the key only while held.  
  _check:_ data:the kit refreshed: rope, antidotes, nine slots, the key only while held (iq-m5-334t)  
  _where:_ tools/police/kit334t.mjs
- **ui** · The sweep's finds hold: the struck camp's card, the welcome card clear of the region names, the booth's boarded back, the camp's words by the hour.  
  _check:_ data:the visual sweep's finds hold (iq-m5-290)  
  _where:_ tools/police/sweep290.mjs
- **ui** · Numbers tinted whole: ranges, codes and wrapping checked; 180 item card ranges tinted whole.  
  _check:_ data:numbers and ranges one colour, whole  
  _where:_ src/gfx/legible.js
- **ui** · The quest book is one tap from the Company's card everywhere, the Guild screen and HEROES (2 taps from the tab bar).  
  _check:_ data:the quest book one tap from where you look (iq-m5-289)  
  _where:_ src/view/sheets.js
- **ui** · THE GUILD'S BONDS: a row, a tile, three ways in, 2 taps from the tab bar, 14 tips with a HOW and a handbook page.  
  _check:_ data:the guild's bonds: the sheet's ways in and its words (iq-m5-292)  
  _where:_ src/view/bondsheet.js
- **ui** · INSTINCTS on the hero page, its tip plain: the calling's own moves, always used; skills learned, four carried.  
  _check:_ data:the hero page's INSTINCTS (iq-m5-289)  
  _where:_ src/view/hud.js
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **ui** · The forward camp's question and the deeper dungeons' note: every button pressed does its work (the realm and the hall).  
  _check:_ live:decision cards' buttons pressed  
  _where:_ tools/cardpress113.cjs
- **waits** · What waits: 12 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes, form on heroes, rift on map, season on guild, pact on guild); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **walk** · Walking watched: 82.9 min; bunched 5.8%, lockstep 0.3%, crossings 0.13 a minute, starting or stopping together 21.7%.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/run.js
- **water** · Afloat: 149 events in 300 river journeys (about 3.9% an hour), 190 in 300 sea journeys (about 2.0% an hour, capped a journey).  
  _check:_ sim:events on water journeys (iq-m5-256)  
  _where:_ src/sim/events.js
- **wear** · 2 guilds, 12 days, hard wear laid on: 25 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 1 picks of a contract while worn.  
  _check:_ sim:worn gear fit to fight  
  _where:_ tools/police/wear92.mjs
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 322228 pixels fell, 0 inside; 130200 puddles, 0 inside.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 39 weather layers drawn frame by frame in the browser.  
  _check:_ live:weather frame by frame  
  _where:_ tools/weathershots94.cjs
- **white-out** · Fights watched frame by frame: 1085 frames watched; the worst jump over the quiet floor 18 (at most 38) no white-out  
  _check:_ live:never a white-out in a fight  
  _where:_ tools/washout116.cjs  
  _fix:_ see /tmp/police-washout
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
- **world** · Checked 90 road scenes (12% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (18% of the ground taken), 8 towns (17% of the ground taken).  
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
- **world** · Places grow: 5 places built with every building heroes use; 19 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _check:_ world:places grow  
  _where:_ src/world/grow.js
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
- **world** · Greywater: no room for a town grown prosperous (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Highmoor: no room for a town grown prosperous (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a town grown prosperous (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _check:_ world:works, repair, seasons  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/catalogue.js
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
- **world** · Standing dressing by the room's kind (iq-m5-209): 84 floors, 1128 rooms, 0.77 standing pieces a room (10.3 a floor), 60% of rooms bare; 4.8 ms a floor (worst 16), 37 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · places' own looks: 23 lasting places in 9 styles, every set of looks its own; 37 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-269)
- **world** · Dungeon dressing (view only): 30 floors, 91 flat pieces and 11.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40, famtable 0.42, feasttable2 0.40, feasttable5 0.40, feasttable8 0.40, hightable3 0.42, hightable8 0.42 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · The camp struck: in 18 camps nobody stands inside another while they pack and load.  
  _check:_ sim:the camp struck: nobody stands inside another (iq-m5-290)  
  _where:_ src/view/campstrike.js
- **world** · Striking the camp: 19 camps struck before they go, 15 to 45 s at the scene's pace: everyone up, every bedroll rolled and carried, the fire doused, the canvas down, the load on.  
  _check:_ sim:the camp struck before they go (iq-m5-285)  
  _where:_ src/view/campstrike.js
- **world** · Realm scale: 11 riverboat runs, 14 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _check:_ world:realm map scale  
  _where:_ src/world/rules.js
- **world** · The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.  
  _check:_ static:the realm map fills when zoomed out  
  _where:_ src/view/realmmap.js
- **world** · Sleepers in their beds: 16 beds (f_bunk, f_cot, f_massage, f_bedroll) in every facing, the head on the pillow, the body and blanket inside the bed, drawn after its base.  
  _check:_ world:sleepers in their beds, every bed and facing (iq-m5-285)  
  _where:_ src/view/bedlay.js
- **world** · Sitters on their seats: 286 spots on 32 kinds of seat in every facing, the hips on the seat at its height, drawn over a seat with no back from either side, behind only a backrest.  
  _check:_ world:sitters on their seats, every seat and facing (iq-m5-285)  
  _where:_ src/world/seats.js
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js

## Proposals (the advisor)

- **realm map** · The landing at g_dh0 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh1 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh2 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh3 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js

## Timings

**The slowest ten:** live:nobody left behind 631.7 s; live:a long watch holds its memory, then plays offline (iq-m5-325) 451.3 s; live:grand contracts with four and six 446.4 s; live:contracts with five and six 423.3 s; live:camping inside a long dungeon: every night played 412.4 s; live:the fight plan: every calling, several parties 397.1 s; live:floor loot never left or taken twice 283.8 s; live:dungeon nights by the realm's clock (iq-m5-324b) 233.9 s; live:others the whole way 231.6 s; live:never a white-out in a fight 187.9 s.

**Over budget (5):** static:code: no undefined names 19.9 s of 15 s; live:floor loot never left or taken twice 283.8 s of 240 s; live:a long watch holds its memory, then plays offline (iq-m5-325) 451.3 s of 240 s; live:camping inside a long dungeon: every night played 412.4 s of 240 s; live:the fight plan: every calling, several parties 397.1 s of 240 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.0 | 15 | 4 |
| static:language: the source's words | 0.9 | 15 | 0 |
| data:language: every table and tip | 2.2 | 30 | 2 |
| data:language: talk for every new feature | 12.4 | 30 | 1 |
| data:numbers the user signed off | 0.0 | 30 | 1 |
| static:time waits for decisions | 0.0 | 15 | 0 |
| static:the realm map's crowd budget | 0.0 | 15 | 0 |
| static:a native app's feel | 0.0 | 15 | 0 |
| static:no model identifiers | 0.3 | 15 | 0 |
| static:the table of sheets and their reach | 0.2 | 15 | 1 |
| static:the UI guards wired | 0.0 | 15 | 0 |
| data:tap areas grown, never shared | 0.0 | 30 | 1 |
| data:one number formatter | 0.0 | 30 | 1 |
| static:numbers grouped by the formatter | 0.0 | 15 | 0 |
| data:the cloud never asks needlessly (iq-m5-289) | 16.7 | 30 | 0 |
| data:the changelog | 0.0 | 30 | 0 |
| data:every place and effect has a sound | 0.0 | 30 | 0 |
| static:the sound settings and the Sound page | 0.0 | 15 | 0 |
| data:numbers and ranges one colour, whole | 0.0 | 30 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 15 | 0 |
| data:scenes and portraits: the rig, the layouts, the tips | 1.8 | 30 | 1 |
| static:scenes and portraits: drawn where they belong | 0.0 | 15 | 0 |
| static:language: no dead ends | 0.1 | 15 | 1 |
| data:what waits for you | 2.9 | 30 | 1 |
| static:text rules | 0.5 | 15 | 9 |
| static:code hidden by a line comment | 0.5 | 15 | 0 |
| static:code: no undefined names | 19.9 | 15 | 0 |
| static:art references | 0.9 | 15 | 0 |
| static:offline shell and version | 0.0 | 15 | 0 |
| static:every file parses | 18.2 | 30 | 0 |
| static:handoff code map | 0.1 | 15 | 54 |
| data:events and scenes | 0.0 | 30 | 6 |
| data:tooltips | 0.4 | 30 | 13 |
| data:how and the handbook | 0.0 | 30 | 161 |
| static:tooltip keys | 0.0 | 15 | 0 |
| data:services, camps, couriers | 0.4 | 30 | 0 |
| data:household and pack | 0.0 | 30 | 0 |
| data:gear and care | 0.0 | 30 | 0 |
| data:worn gear fit to fight | 0.0 | 30 | 0 |
| data:skill and foe effects | 8.4 | 30 | 1 |
| data:grander casts (iq-m5-308) | 0.0 | 30 | 1 |
| data:every skill its own animation | 5.7 | 30 | 1 |
| data:heroes and fights (iq-m5-137) | 0.1 | 30 | 1 |
| data:the rig and scale | 0.0 | 30 | 0 |
| data:the callings | 0.0 | 30 | 0 |
| data:places, curios, signatures | 0.0 | 30 | 0 |
| data:story arcs | 0.0 | 30 | 0 |
| data:skills | 0.0 | 30 | 0 |
| data:monsters | 0.0 | 30 | 0 |
| data:world and roads | 0.1 | 30 | 0 |
| data:heroes, people and gear (iq-m5-082) | 0.0 | 30 | 1 |
| data:armour by type (iq-m5-242) | 0.0 | 30 | 1 |
| data:true backs (iq-m5-195) | 0.1 | 30 | 1 |
| data:monster backs (iq-m5-209) | 0.5 | 30 | 1 |
| data:how a curio is found, on its page | 0.0 | 30 | 1 |
| data:gear G1: bases, the card, the haul | 8.8 | 30 | 4 |
| data:gear G2: affixes, bosses, traits, the Steward | 0.1 | 30 | 6 |
| data:gear G3: powers, the Roll, the art | 0.2 | 30 | 7 |
| data:item sets: six sets, bonuses, tips, art | 0.0 | 30 | 1 |
| static:every gear name its own (iq-m5-302) | 0.1 | 15 | 1 |
| data:the name is the look (iq-m5-304) | 0.0 | 30 | 1 |
| data:sets look the part (iq-m5-305) | 0.0 | 30 | 1 |
| data:the five types of hero, no old bonus lost (iq-m5-302) | 0.0 | 30 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | 0.0 | 30 | 0 |
| data:item sets: their talk | 0.0 | 30 | 1 |
| data:Brynja, her name and voice | 0.3 | 30 | 1 |
| data:talk by mood | 0.1 | 30 | 1 |
| world:signature buildings | 4.3 | 60 | 0 |
| data:the Treasury | 18.0 | 30 | 0 |
| data:relics | 0.0 | 30 | 0 |
| data:places' scenes and legends | 0.9 | 30 | 0 |
| world:the scenes' maps | 0.0 | 60 | 0 |
| data:places, the second batch | 0.0 | 30 | 0 |
| world:the second batch's buildings | 3.6 | 60 | 0 |
| data:places, the third batch | 0.4 | 30 | 0 |
| world:the third batch's buildings | 0.1 | 60 | 0 |
| data:the sites' masters | 0.0 | 30 | 0 |
| data:the new monster families | 0.0 | 30 | 1 |
| data:the epic quests' foes and puzzles | 0.0 | 30 | 1 |
| data:the unlock ladder | 0.0 | 30 | 0 |
| data:dungeon puzzles | 0.0 | 30 | 4 |
| world:sprawling floors | 2.1 | 60 | 1 |
| data:life steal, seen | 0.0 | 30 | 1 |
| data:a fuller world: roads, dungeons, families | 2.1 | 30 | 1 |
| static:the guild's name in the source | 0.3 | 15 | 1 |
| data:the guild's name and banner | 0.3 | 30 | 1 |
| data:the quest rework: givers, terms, choices, limits | 0.0 | 30 | 1 |
| data:scene closings, the quest log, the wall | 0.0 | 30 | 1 |
| data:quest dungeons | 0.0 | 30 | 1 |
| data:the hall's rooms: armoury, wall pieces | 0.0 | 30 | 1 |
| data:town life: performances and poses | 0.0 | 30 | 1 |
| data:seats: spots and facing | 0.0 | 30 | 1 |
| data:the dungeon's card in plain words (iq-m5-330c) | 0.0 | 30 | 1 |
| static:both clocks, the same gates and pace (iq-m5-330c) | 0.0 | 15 | 1 |
| data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330) | 0.0 | 30 | 1 |
| data:parties together: every master drawn, the growth, the crowd's floors, the words (iq-m5-330b) | 0.1 | 30 | 1 |
| data:the Heat dial and commissions (iq-m5-203) | 0.0 | 30 | 1 |
| data:boss mechanics by grade (iq-m5-226) | 0.0 | 30 | 1 |
| data:the great beasts: kinds, tiers, art, tips (iq-m5-277) | 0.0 | 30 | 1 |
| data:the phoenix: forms, moves, the Eyrie, prizes, deeds, tips (iq-m5-337e) | 0.0 | 30 | 1 |
| world:the great beasts' battlefields (iq-m5-277) | 0.2 | 60 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | 0.0 | 30 | 1 |
| data:the five ticks (iq-m5-265) | 0.0 | 30 | 2 |
| world:each place's own looks (iq-m5-269) | 0.7 | 60 | 1 |
| world:catalogue and art | 0.3 | 60 | 0 |
| world:scale against a person | 6.9 | 60 | 1 |
| world:tables at the belt (iq-m5-195) | 0.0 | 60 | 2 |
| world:dungeon dressing, view only (iq-m5-195) | 0.7 | 60 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 2.5 | 60 | 1 |
| world:places as built | 20.8 | 60 | 15 |
| world:works, repair, seasons | 8.0 | 60 | 7 |
| world:realm map scale | 0.0 | 60 | 1 |
| world:realm map crossings and placement | 0.3 | 60 | 5 |
| world:scene crossings and the water | 0.7 | 60 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | 0.0 | 30 | 0 |
| world:realm map seasons, night and scatter | 0.0 | 60 | 1 |
| world:the realm map's open country filled (iq-m5-195) | 39.0 | 60 | 1 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 0.5 | 60 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | 0.0 | 30 | 0 |
| world:Cinderhold's industry (iq-m5-145) | 0.5 | 60 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | 0.0 | 30 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | 0.6 | 30 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | 0.2 | 30 | 1 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | 0.5 | 30 | 0 |
| world:places grow | 10.2 | 60 | 5 |
| world:offers kept, rain outside, lodging | 4.7 | 60 | 3 |
| world:gathering places bigger | 2.3 | 60 | 1 |
| data:the keeper's card in person only | 1.2 | 30 | 1 |
| world:the World Builder's bar for every town | 3.2 | 60 | 1 |
| world:weather: steady, indoors, seasons | 7.1 | 60 | 3 |
| data:Hollow Rifts: numbers, tips, talk, the Charter, art (M6.5) | 0.0 | 30 | 0 |
| data:the mythic grades IX and X (M6.5) | 0.0 | 30 | 0 |
| data:hero stats: calling, level, gear, drilling; the checks only (M6.6) | 0.0 | 30 | 0 |
| data:the turning year: seasons, the feast calendar, themed seasons (M6.4) | 0.0 | 30 | 0 |
| data:guilds together: ranks, tips, talk, sheets (iq-m5-291) | 0.0 | 30 | 0 |
| data:town works that matter: works by country, plaques, finishing touches (iq-m5-341) | 0.0 | 30 | 0 |
| world:town works that matter: towns laid out with the guild's works (iq-m5-341) | 2.1 | 60 | 0 |
| data:renown made visible: tips, shell, wall pieces, talk (iq-m5-345) | 0.0 | 30 | 0 |
| data:other guilds' calls: one waiting room, the CALLS switch (iq-m5-337a) | 0.0 | 30 | 0 |
| data:more with other guilds: asks, the tourney, raiders in force (iq-m5-344) | 0.0 | 30 | 0 |
| data:the staff house, the favour's sash, the hoard's lid, watching the tourney (iq-m5-349) | 0.0 | 30 | 0 |
| world:the staff house at every rank (iq-m5-349) | 0.2 | 60 | 0 |
| data:raiding rival halls (iq-m5-276) | 0.7 | 30 | 0 |
| data:the raiders' road and the raid watched (iq-m5-197) | 0.0 | 30 | 0 |
| world:the new country (iq-m5-187) | 41.1 | 60 | 5 |
| data:stress, nerve and earned traits (iq-m5-190) | 0.0 | 30 | 0 |
| data:tenants and tales (iq-m5-188) | 0.1 | 30 | 2 |
| data:a Company of six: seats, founders | 0.2 | 30 | 1 |
| data:time away's worth and words | 0.0 | 30 | 0 |
| static:time away settled unseen | 0.0 | 15 | 0 |
| data:the Company's camp: library, area, words | 0.2 | 30 | 0 |
| data:others the whole way | 0.0 | 30 | 0 |
| static:waiting monsters: one reach (iq-m5-281) | 0.0 | 15 | 0 |
| data:the ranged reach half as far again (iq-m5-289a) | 0.0 | 30 | 1 |
| data:calmer numbers (iq-m5-287) | 0.0 | 30 | 0 |
| data:calmer numbers in a played fight (iq-m5-287) | 28.9 | 30 | 1 |
| data:the battery saver (iq-m5-287) | 0.0 | 30 | 0 |
| data:memory kept in bounds: the trims (iq-m5-325) | 0.0 | 30 | 1 |
| static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325) | 0.0 | 15 | 1 |
| static:people lit as a whole, the whole screen | 0.0 | 15 | 1 |
| world:fire on its source | 0.4 | 60 | 1 |
| data:the audit's leftovers held | 0.0 | 30 | 1 |
| data:every grade a rank opens is charted and open (iq-m5-275) | 0.0 | 30 | 1 |
| static:the map to browse holds still (iq-m5-275) | 0.0 | 15 | 1 |
| data:the quest book one tap from where you look (iq-m5-289) | 0.0 | 30 | 1 |
| data:the dungeon card reads its master whole (iq-m5-289) | 0.0 | 30 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | 0.0 | 15 | 1 |
| data:a squad's contract no longer offered to watch (iq-m5-289) | 0.0 | 30 | 1 |
| data:the hero page's INSTINCTS (iq-m5-289) | 0.0 | 30 | 1 |
| static:the speed box wherever game time runs (iq-m5-290) | 0.0 | 15 | 1 |
| world:the Quarter lit at night, every lamp a real light (iq-m5-306) | 11.2 | 60 | 5 |
| data:rival compounds laid out their own way (iq-m5-306) | 0.4 | 30 | 1 |
| data:the mass grammar: masses inside their footprints (iq-m5-306) | 0.0 | 30 | 1 |
| data:talk everywhere: every event kind has its row and its lines (iq-m5-307) | 0.0 | 30 | 1 |
| data:everyday talk, fitted to the moment (iq-m5-307) | 0.0 | 30 | 1 |
| data:talk bank moods the engine knows (iq-m5-307) | 0.0 | 30 | 1 |
| data:the visual sweep's finds hold (iq-m5-290) | 0.0 | 30 | 1 |
| data:skill slots: set down stays free, carry fills, a chosen slot replaced (iq-m5-314) | 0.0 | 30 | 0 |
| data:skill slots: a fifth at level 40, a sixth at 80, locked slots shown (iq-m5-331) | 0.0 | 30 | 0 |
| data:bonds for every member: the settle merges its own pairs, the squads' odds capped, the drift, the sheet (iq-m5-332) | 0.0 | 30 | 1 |
| data:the kit refreshed: rope, antidotes, nine slots, the key only while held (iq-m5-334t) | 0.0 | 30 | 1 |
| data:RECENT: every card and note recorded, two taps away, tips with HOW (iq-m5-334z) | 0.0 | 30 | 1 |
| data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333) | 100.0 | 120 | 1 |
| data:iq-m5-333: zoom in quarters, the belt, the names over heads, the HEROES list, the wagon's file, the feed's five lines, portraits from the gear (iq-m5-333) | 0.1 | 30 | 1 |
| data:passives always on: never in a slot, applied when not carried (iq-m5-318) | 0.1 | 30 | 0 |
| static:a wrapped line keeps its colour (iq-m5-321) | 0.2 | 15 | 0 |
| data:the Master Emeritus: the family, the house and the talk (iq-m5-321) | 0.0 | 30 | 0 |
| world:the Master Emeritus at the high table: each seat kept for its own (iq-m5-321) | 2.5 | 60 | 0 |
| world:the Master Emeritus's family in the Quarter: Jovane never far from her mother, their house their own (iq-m5-321) | 21.3 | 60 | 0 |
| data:quests in hand: the limit by rank, quests that cannot finish lapse (iq-m5-317b) | 0.5 | 30 | 0 |
| data:the guild's bonds: the sheet's ways in and its words (iq-m5-292) | 0.0 | 30 | 1 |
| world:the treasure room filled by what it holds (iq-m5-311) | 35.7 | 60 | 1 |
| data:fights with weight: numbers only for big hits, crits and kills (iq-m5-342) | 0.0 | 30 | 0 |
| data:fights with weight: the hit-pause, recoil and turns (iq-m5-342) | 0.0 | 30 | 0 |
| world:the grand vault drawn by the coffers (iq-m5-342) | 5.0 | 60 | 1 |
| data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311) | 1.4 | 30 | 1 |
| data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l) | 25.3 | 30 | 1 |
| data:the collections catch up with M6: chapters, curios, relics, trophies (CG1) | 0.1 | 30 | 2 |
| data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319) | 0.0 | 30 | 2 |
| data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312) | 0.0 | 30 | 1 |
| data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309) | 0.0 | 30 | 1 |
| world:snow lying on the buildings: a cap, uneven, never one tone (iq-m5-352) | 0.7 | 60 | 1 |
| data:the north: its regions, places, styles, buildings, tips and talk (iq-m5-352) | 3.4 | 30 | 1 |
| static:the realm map fills when zoomed out | 0.0 | 15 | 1 |
| static:road scenes hold their frame | 0.0 | 15 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | 0.0 | 15 | 1 |
| world:sleepers in their beds, every bed and facing (iq-m5-285) | 0.0 | 60 | 1 |
| world:sitters on their seats, every seat and facing (iq-m5-285) | 0.0 | 60 | 1 |
| data:the camp framed on the phones and held still (iq-m5-285) | 0.7 | 30 | 1 |
| data:road scenes by the way of travel, words that fit the hand | 0.0 | 30 | 1 |
| data:camps, the build queue, loans: rules and words | 0.0 | 30 | 0 |
| data:epic journeys: the epics, words, tips, the director | 0.0 | 30 | 0 |
| static:epic journeys: the game waits, held, saved | 0.0 | 15 | 0 |
| data:camping inside a long dungeon: numbers, words, the model | 0.0 | 30 | 0 |
| data:furniture in use: every piece used or exempt | 0.0 | 30 | 1 |
| world:furniture in use: a free side, never drawn over its user | 4.6 | 60 | 1 |
| data:building sites: stages, kit, poses | 0.0 | 30 | 1 |
| world:building sites: every stage drawn for every room and tier | 6.7 | 60 | 1 |
| data:life in the Quarter: days, kinds, words | 0.0 | 30 | 0 |
| data:leaving together: words and paces | 0.0 | 30 | 0 |
| data:packs on the road: every calling, front and back | 0.0 | 30 | 1 |
| static:packs on the road only | 0.0 | 15 | 0 |
| data:the hourly and daily sim run without a crash (iq-m5-327) | 0.7 | 30 | 1 |
| data:fights start realistically (iq-m5-327) | 0.0 | 30 | 1 |
| data:friends' talk whole | 0.0 | 30 | 1 |
| data:a Company of five or six talks | 0.5 | 30 | 5 |
| data:grand dungeons: widths, art, words | 0.0 | 30 | 0 |
| world:grand floors as built | 6.2 | 60 | 1 |
| world:the lair at the end of the way | 4.8 | 60 | 1 |
| data:dungeon walls built | 0.1 | 30 | 0 |
| data:keepers' rumours charted | 3.7 | 30 | 1 |
| data:the Cult's last chapter said plainly | 0.0 | 30 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 15 | 0 |
| data:letting a hero go: the hold, the card, tips, talk | 0.0 | 30 | 0 |
| data:run cards: tips, handbook, sheets, openings, trim | 0.0 | 30 | 0 |
| data:the save corpus and migrations | 2.9 | 30 | 1 |
| data:great days, goods on show, the Quarter's people | 0.0 | 30 | 0 |
| world:shops bigger and fitted out, the waterside | 2.9 | 60 | 0 |
| data:the water's edge in towns: the lap and its settings | 0.0 | 30 | 0 |
| world:the water's edge in towns | 0.9 | 60 | 0 |
| data:the water lapping and the boats bobbing | 0.0 | 30 | 0 |
| world:the lap at soft banks and on the realm map | 0.7 | 60 | 1 |
| data:the fight plan: callings, families, calls, edicts | 0.0 | 30 | 0 |
| data:follow-ups: the elk, the Howe, watch again, keepers | 0.0 | 30 | 2 |
| world:a giant's furniture in the Howe | 0.4 | 60 | 1 |
| static:the ground's stand-in while it bakes | 0.0 | 15 | 0 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | 1.4 | 30 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | 0.1 | 30 | 0 |
| data:the Party Finder: rules and words | 0.0 | 30 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | 14.8 | 60 | 7 |
| data:language: words that fit the speaker | 0.2 | 30 | 1 |
| data:five tiers for every room (iq-m5-218) | 0.0 | 30 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.0 | 60 | 0 |
| world:soldiers' quarters: rows, the aisle, two-tier bunks (iq-m5-334g) | 0.2 | 60 | 0 |
| world:bunks in their places and slept in (iq-m5-335p) | 0.1 | 60 | 1 |
| world:the Guild Quarter grown tier by tier, the lodge's loft (iq-m5-336a) | 0.5 | 60 | 1 |
| world:real winter snow, trees by the month (iq-m5-336k) | 0.8 | 60 | 1 |
| world:every guild building inside the Quarter's wall (iq-m5-336j) | 0.4 | 60 | 1 |
| world:the Guild Quarter spread out, the great hall seating the roster (iq-m5-348) | 23.9 | 60 | 1 |
| world:pieces drawn in their true order (iq-m5-341) | 4.8 | 60 | 1 |
| world:the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b) | 16.1 | 60 | 1 |
| sim:language: the save as read | 1.1 | 150 | 1 |
| sim:language: natural talk | 40.0 | 150 | 3 |
| live:buildings stay shut | 1.6 | 240 | 2 |
| sim:the chronicle in three lines | 24.5 | 150 | 1 |
| sim:no raw numbers on any surface | 13.9 | 150 | 1 |
| sim:sound never touches the sim | 2.7 | 150 | 0 |
| sim:no raw decimals in the chronicle | 14.9 | 150 | 1 |
| sim:guilds over weeks | 2.8 | 150 | 15 |
| sim:ledger, couriers, camps | 4.0 | 150 | 1 |
| sim:household and pack | 5.4 | 150 | 1 |
| live:gear G2: the fight affixes in a fight | 49.9 | 240 | 4 |
| live:gear G3: every power in a fight | 69.0 | 240 | 1 |
| sim:a played guild's pieces each named once (iq-m5-304) | 0.0 | 150 | 1 |
| sim:a whole set noted once (iq-m5-305) | 0.0 | 150 | 1 |
| live:set powers by type in a fight (iq-m5-302) | 11.1 | 240 | 1 |
| sim:the chase for sets: copies, refits, renewing, the Steward's plan (iq-m5-303) | 0.0 | 150 | 1 |
| sim:the Annals: a page a month, no counts, fits | 41.3 | 150 | 0 |
| sim:item sets: drops, quests, bad-luck protection, seals | 0.1 | 150 | 3 |
| live:item sets in a fight | 26.7 | 240 | 1 |
| sim:gear and care | 4.8 | 150 | 1 |
| sim:worn gear fit to fight | 3.1 | 150 | 1 |
| sim:the callings | 0.0 | 150 | 0 |
| live:talk by mood, live | 9.4 | 240 | 1 |
| sim:an old save names Sefa Brynja | 0.0 | 150 | 0 |
| sim:place first | 7.5 | 150 | 23 |
| sim:relics on a late realm | 0.0 | 150 | 0 |
| sim:the Treasury | 39.8 | 150 | 4 |
| sim:places' scenes and legends | 3.7 | 150 | 10 |
| sim:places, the second batch | 12.0 | 150 | 21 |
| sim:places, the third batch | 12.4 | 150 | 15 |
| live:scenes: people apart | 2.4 | 240 | 1 |
| sim:transient dungeons and rivals | 3.4 | 150 | 0 |
| live:contracts against the new families | 105.5 | 240 | 0 |
| live:the epic quests' foes in their settings | 19.4 | 240 | 1 |
| sim:the ladder's variety | 0.0 | 150 | 0 |
| live:contracts with the ladder | 121.0 | 240 | 0 |
| live:puzzles never a dead end | 174.0 | 240 | 1 |
| live:the callings in a fight | 175.6 | 240 | 0 |
| live:life steal shown, never changing a fight | 120.6 | 240 | 1 |
| live:meetings inside, beyond the dungeon | 37.0 | 240 | 0 |
| sim:a guild renamed mid-play | 4.0 | 150 | 3 |
| sim:the quest rework: pursued, haggled, chosen, paced | 3.2 | 150 | 1 |
| sim:quests worked, the wall | 1.8 | 150 | 1 |
| sim:quest dungeons over weeks | 2.3 | 150 | 1 |
| live:quest dungeons played | 87.8 | 240 | 1 |
| live:nobody left behind | 631.7 | 900 | 1 |
| live:through the door it opened (iq-m5-336h) | 46.4 | 900 | 1 |
| live:a room at hand finished (iq-m5-336l) | 45.9 | 900 | 1 |
| live:the party walks like people | 132.6 | 240 | 1 |
| live:feet never slide | 3.4 | 240 | 20 |
| live:bodies take up space | 55.5 | 240 | 5 |
| live:the hall's rooms furnished, back walls standing | 4.1 | 240 | 1 |
| live:town life: no flicker | 6.5 | 240 | 1 |
| live:town life: staff keep their hours | 37.6 | 240 | 2 |
| live:town life: doing what they say | 56.2 | 240 | 3 |
| live:anyone may sit on any seat | 10.4 | 240 | 6 |
| live:floor loot never left or taken twice | 283.8 | 240 | 1 |
| live:contracts | 10.2 | 240 | 0 |
| live:road scenes | 17.8 | 240 | 3 |
| sim:the night's camp on the party's own side (iq-m5-330c) | 39.7 | 150 | 1 |
| sim:the lair door's card only at the lair's door (iq-m5-330c) | 40.4 | 150 | 1 |
| sim:the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330) | 53.5 | 150 | 1 |
| sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277) | 37.3 | 150 | 1 |
| sim:the phoenix: the nest, the rising, the Undying Flame, rivals, Emberlings (iq-m5-337e) | 0.0 | 150 | 1 |
| live:the phoenix: the pyre once a fight, an Emberling's rise (iq-m5-337e) | 21.1 | 240 | 1 |
| sim:the great beasts the same twice (iq-m5-277) | 8.8 | 150 | 1 |
| sim:the fight's ranking: harm, healing, prizes (iq-m5-289) | 19.7 | 150 | 1 |
| sim:the five ticks played (iq-m5-265) | 31.3 | 150 | 1 |
| sim:Heat and commissions over months (iq-m5-203) | 79.0 | 150 | 1 |
| live:standing dressing beside the walk (iq-m5-209) | 63.1 | 240 | 1 |
| sim:events on water journeys (iq-m5-256) | 17.7 | 150 | 1 |
| sim:beds, hires and the retainer over months (iq-m5-163) | 22.2 | 150 | 0 |
| sim:collections over weeks: the cap, no XP or renown (iq-m5-191) | 5.0 | 150 | 0 |
| sim:squads at scale over weeks (iq-m5-173) | 9.0 | 150 | 0 |
| live:peeking in: visitable only, back walls standing | 1.6 | 240 | 3 |
| live:weather frame by frame | 50.0 | 240 | 1 |
| sim:Hollow Rifts over weeks at ranks D to A (M6.5) | 23.9 | 150 | 0 |
| sim:Hollow Rifts the same twice (M6.5) | 5.8 | 150 | 0 |
| sim:guild raids of three parties over weeks (M6.5) | 5.9 | 150 | 0 |
| sim:enemies that adapt over months (M6.5) | 63.3 | 150 | 0 |
| sim:guilds together: every flow, and weeks of pacts (iq-m5-291) | 89.7 | 150 | 0 |
| sim:guilds together the same twice (iq-m5-291) | 9.5 | 150 | 0 |
| sim:town works that matter: prosperity and what each work does (iq-m5-341) | 0.1 | 150 | 0 |
| sim:renown made visible: small, capped, read only (iq-m5-345) | 0.1 | 150 | 0 |
| sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a) | 30.7 | 150 | 3 |
| sim:more with other guilds: asks by warmth, the tourney, raiders in force (iq-m5-344) | 0.8 | 150 | 0 |
| sim:the Guild Tourney watched live (iq-m5-349) | 1.7 | 150 | 0 |
| sim:raids on rival halls over weeks (iq-m5-276) | 9.8 | 150 | 1 |
| sim:squads called home for a raid (iq-m5-197) | 22.5 | 150 | 0 |
| sim:stress over months (iq-m5-190) | 6.3 | 150 | 0 |
| live:stress in contracts: no Shaken past its camp (iq-m5-190) | 111.5 | 240 | 0 |
| sim:tenants travel, tales settle (iq-m5-188) | 6.5 | 150 | 1 |
| sim:the extra seats in every situation | 30.2 | 150 | 1 |
| live:contracts with five and six | 423.3 | 450 | 1 |
| sim:time away on one clock | 10.5 | 150 | 0 |
| sim:the Company's camp over weeks | 3.6 | 150 | 1 |
| live:the Company's camp: every happening played | 1.2 | 240 | 0 |
| live:others the whole way | 231.6 | 240 | 1 |
| live:foes notice the party (iq-m5-200) | 18.0 | 240 | 1 |
| live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a) | 18.0 | 240 | 1 |
| live:heals reach a friendly party (iq-m5-289a) | 17.7 | 240 | 1 |
| live:a scouted raid met at the gate (iq-m5-289a) | 0.8 | 240 | 1 |
| live:waiting monsters | 116.7 | 240 | 1 |
| live:monsters never stand about ignored (iq-m5-289) | 27.0 | 240 | 2 |
| live:nobody held nose to nose (iq-m5-289) | 5.6 | 240 | 1 |
| live:others join the Company's fights (iq-m5-200) | 24.2 | 240 | 1 |
| live:no lock holds the party (iq-m5-200) | 41.6 | 240 | 1 |
| live:no floor holds the party (iq-m5-200) | 5.8 | 240 | 1 |
| live:nobody stands about (iq-m5-204) | 110.4 | 240 | 1 |
| live:a long watch holds its memory, then plays offline (iq-m5-325) | 451.3 | 240 | 6 |
| live:people lit as a whole | 35.5 | 240 | 1 |
| live:decision cards' buttons pressed | 82.9 | 240 | 1 |
| live:never a white-out in a fight | 187.9 | 240 | 1 |
| sim:carried out, never strolling (iq-m5-289) | 4.1 | 150 | 1 |
| sim:the Quarter's lights are the view's alone (iq-m5-306) | 1.6 | 150 | 1 |
| sim:the camp struck: nobody stands inside another (iq-m5-290) | 0.2 | 150 | 1 |
| sim:skill slots: six skills taken into a fight at level 85 and used (iq-m5-331) | 2.0 | 150 | 0 |
| sim:bonds for every member: pairs outside the Company, a squad sent to a hunt from the field by the roads (iq-m5-332) | 22.4 | 150 | 1 |
| sim:the kit refreshed: never two keys, rope and antidotes used where they belong (iq-m5-334t) | 114.8 | 150 | 1 |
| sim:RECENT: a no taken up again is a yes then, passed stays passed, bounded, recording changes nothing (iq-m5-334z) | 24.5 | 150 | 1 |
| sim:items made to matter: every use seen, bread at camp, packs by the dungeon's length, each item's record (iq-m5-333) | 94.3 | 150 | 1 |
| sim:quests in hand: every open quest in the book, one count (iq-m5-317b) | 1.8 | 150 | 0 |
| sim:the guild's bonds read right against the save (iq-m5-292) | 13.3 | 150 | 1 |
| sim:fights with weight never touch the sim (iq-m5-342) | 57.9 | 150 | 1 |
| sim:the collections catch up with M6: deeds reached, finds, a rival's head taken back (CG1) | 1.2 | 150 | 1 |
| sim:the collections: the Rifts and the mythic grades (CG2) | 0.9 | 150 | 1 |
| sim:the path's second step: every form skill cast, the moment at rest (iq-m5-319) | 56.4 | 150 | 1 |
| sim:tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312) | 0.3 | 150 | 1 |
| sim:sights: the Steward stops only on the way, never twice a month, capped (iq-m5-309) | 32.3 | 150 | 1 |
| sim:the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places' own things (iq-m5-352) | 5.8 | 150 | 2 |
| sim:the camp struck before they go (iq-m5-285) | 0.2 | 150 | 1 |
| sim:road events on the leg they were staged for | 2.1 | 150 | 1 |
| live:town life: business, then a spread | 37.9 | 240 | 1 |
| sim:the build queue and loans over weeks | 12.5 | 150 | 3 |
| live:sleepers in every camp | 77.6 | 240 | 3 |
| live:epic journeys: the pilot played to its end | 158.2 | 240 | 1 |
| live:dungeon nights by the realm's clock (iq-m5-324b) | 233.9 | 240 | 1 |
| sim:gear first, the stash and the rider (iq-m5-324b) | 0.0 | 150 | 0 |
| sim:squads by rank, captains, the forge's ceiling, the way changed (iq-m5-324b) | 0.0 | 150 | 0 |
| sim:resources first: founders, then seats 5 and 6, then the rest (iq-m5-324b) | 0.0 | 150 | 0 |
| live:camping inside a long dungeon: every night played | 412.4 | 240 | 1 |
| live:furniture in use: used naturally, coming and going | 26.6 | 240 | 3 |
| live:building sites: the plot dressed, walls rising, builders at work | 20.3 | 240 | 25 |
| live:life in the Quarter: a played day | 52.4 | 240 | 8 |
| live:leaving together: gathered, then out by the entrance | 5.4 | 240 | 1 |
| live:leaving the Quarter: never stuck at the gate, every stage (iq-m5-336g) | 25.4 | 240 | 1 |
| live:packs on the road: who wears them | 0.0 | 240 | 0 |
| sim:the Cult pushed back and its raids warned (iq-m5-327) | 0.0 | 150 | 1 |
| sim:the Cult's web: Heralds, cells and schemes (iq-m5-346) | 0.0 | 150 | 1 |
| live:fights start realistically: the beat, ambushers, nobody still (iq-m5-327) | 149.9 | 240 | 1 |
| sim:memories rare and earned, talk varied | 16.3 | 150 | 1 |
| live:everyone in a Company of five or six speaks | 10.3 | 240 | 1 |
| live:grand contracts with four and six | 446.4 | 600 | 1 |
| live:the lair never passed and walked back to | 92.4 | 240 | 1 |
| live:the room peeked into, seen | 4.8 | 240 | 2 |
| sim:the Steward's relic bid under Save | 24.9 | 150 | 1 |
| sim:squads prefer a healer seat | 0.0 | 150 | 1 |
| sim:rivals drawn to the Company's dungeon | 7.5 | 150 | 1 |
| sim:the next stop holds | 0.8 | 150 | 1 |
| sim:raids come when they say | 5.9 | 150 | 1 |
| live:a toll not paid goes round | 2.0 | 240 | 1 |
| sim:two saves: exactly two, never one lost, never without the hold | 0.0 | 150 | 0 |
| sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling | 27.8 | 150 | 1 |
| sim:letting a hero go: reading it never changes the save | 2.6 | 150 | 0 |
| sim:run cards: every kind written, read whole, opened from the feed, bounded | 6.1 | 150 | 0 |
| sim:run cards: the record never changes the sim | 5.8 | 150 | 0 |
| sim:earlier builds' saves load and play on | 101.5 | 150 | 0 |
| live:the fight plan: every calling, several parties | 397.1 | 240 | 6 |
| live:the watchdog never skips ahead (iq-m5-257) | 50.5 | 240 | 9 |
| live:parties together: a joint run and a guild raid on the same floors, nobody pinned (iq-m5-330b) | 10.3 | 240 | 2 |
| live:fight endings: the foe leaves, the fallen helped up, nobody left idle (iq-m5-330c) | 9.8 | 240 | 1 |
| sim:squads' quests never move standing | 0.0 | 150 | 1 |
| sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216) | 1.2 | 150 | 1 |
| sim:the Party Finder: runs over weeks | 5.9 | 150 | 0 |
| sim:the Party Finder: the Company carries on or waits | 3.4 | 150 | 0 |
| live:old saves laid into the spread Quarter (iq-m5-348) | 10.3 | 240 | 1 |
| live:the guild's guards on their rounds (iq-m5-336a) | 33.4 | 240 | 2 |
| sim:several rival guilds grow, not one (iq-m5-334j) | 47.3 | 150 | 1 |
| sim:rivals of five to eighty, warbands and the Steward's defence party (iq-m5-218) | 8.9 | 150 | 0 |
| live:the watchdogs: summary | 0.0 | 240 | 1 |

