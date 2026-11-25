# Audit & Logic Policing Engine: report

Build `iq-m5-334x`, 2026-11-25 10:42 UTC, 32 s. Layers: static (default). 39 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **10 warnings** · 53 notes · 0 proposals.

## Warnings

- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, the Master Emeritus, Brann's old teacher, comes home to the Quarter with his wif"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:181  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "He takes the high seat at dinner with Brann beside him; Jasmine and Jovane have their own "  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:182  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Guild Master before Brann, who taught Brann the work. He lives in his own house beyond the"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:232  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('B"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:1234  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, Guild Master before Brann, lives at the Guild Quarter with his wife Jasmine and "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:319  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **logic** · The contract's own pace changed: check a watched scene still keeps the same.  
  _check:_ static:a watched scene keeps the game's pace (iq-m5-289)  
  _where:_ src/main.js frame
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 guilds together in iq-m5-291 (its own entry, guilds-together); M6.4 to M6.6 not yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · ascend100: Ascension from 100: signed off 13 Nov (docs/designs/ascension-design.html); built with the far north after M6.11, nothing of it yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · phoenix: Not built yet: its country and build to be proposed.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Notes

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
- **docs** · src/view/buildlists.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/svclists.js is not in CLAUDE.md's code map.  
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
- **dungeon card** · both clocks: the same gates and the same pace; the cloud never holds the game once signed in.  
  _check:_ static:both clocks, the same gates and pace (iq-m5-330c)  
  _where:_ src/main.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _check:_ static:the guild's name in the source  
  _where:_ src
- **language** · No dead ends: 5 lines on sheets and cards name a place on screen; 5 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **memory** · main.js trims its towns and the caches on every trim; no trim touches the offline shell or the saves.  
  _check:_ static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325)  
  _where:_ src/main.js
- **names** · 350 fixed names, none alike; checked against 994 names of the world.  
  _check:_ static:every gear name its own (iq-m5-302)  
  _where:_ src/sim/gearnames.js
- **rules** · 154 rule lines in CLAUDE.md, 174 ledger entries: 161 held by checks (5 with a gap noted), 0 by eye only, 13 about the work, 4 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **sheets** · 80 sheets and 6 scenes in the table. Taps from the tab bar today: 3: couriers, wall, bestiary, deeds, fame, annals, tomes, warrecord, houses, allies, waitroom, handbook, settings, changelog, banner, ranks, rival, games, commission, buildq, lodgings, curios, runcard, calendar, graid, beyond, hunts, fitpick; 2: charter, guildgroup, epic, ledger, treasury, household, notices, collections, raids, works, auction, build, room, vault, forge, ghero, muster, squad, bonds, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 20 sheets used often at two taps or fewer, every sheet at three or fewer.
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · The speed box shows on every screen where game time runs (hallmap, realm, town, camp, bivouac, scene, run).  
  _check:_ static:the speed box wherever game time runs (iq-m5-290)  
  _where:_ src/view/hud.js
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **world** · The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.  
  _check:_ static:the realm map fills when zoomed out  
  _where:_ src/view/realmmap.js
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js

## Timings

**The slowest ten:** static:code: no undefined names 15.3 s; static:every file parses 13.6 s; static:art references 0.8 s; static:language: the source's words 0.5 s; static:code hidden by a line comment 0.4 s; static:text rules 0.4 s; static:the guild's name in the source 0.1 s; static:a wrapped line keeps its colour (iq-m5-321) 0.1 s; static:the rules ledger 0.1 s; static:the table of sheets and their reach 0.1 s.

**Over budget (1):** static:code: no undefined names 15.3 s of 15 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.1 | 15 | 5 |
| static:language: the source's words | 0.5 | 15 | 0 |
| static:time waits for decisions | 0.0 | 15 | 0 |
| static:the realm map's crowd budget | 0.0 | 15 | 0 |
| static:a native app's feel | 0.0 | 15 | 0 |
| static:no model identifiers | 0.1 | 15 | 0 |
| static:the table of sheets and their reach | 0.1 | 15 | 1 |
| static:the UI guards wired | 0.0 | 15 | 0 |
| static:numbers grouped by the formatter | 0.0 | 15 | 0 |
| static:the sound settings and the Sound page | 0.1 | 15 | 0 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 15 | 0 |
| static:scenes and portraits: drawn where they belong | 0.0 | 15 | 0 |
| static:language: no dead ends | 0.1 | 15 | 1 |
| static:text rules | 0.4 | 15 | 5 |
| static:code hidden by a line comment | 0.4 | 15 | 0 |
| static:code: no undefined names | 15.3 | 15 | 0 |
| static:art references | 0.8 | 15 | 0 |
| static:offline shell and version | 0.0 | 15 | 0 |
| static:every file parses | 13.6 | 30 | 0 |
| static:handoff code map | 0.1 | 15 | 40 |
| static:tooltip keys | 0.0 | 15 | 0 |
| static:every gear name its own (iq-m5-302) | 0.1 | 15 | 1 |
| static:the guild's name in the source | 0.1 | 15 | 1 |
| static:both clocks, the same gates and pace (iq-m5-330c) | 0.0 | 15 | 1 |
| static:time away settled unseen | 0.0 | 15 | 0 |
| static:waiting monsters: one reach (iq-m5-281) | 0.0 | 15 | 0 |
| static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325) | 0.0 | 15 | 1 |
| static:people lit as a whole, the whole screen | 0.0 | 15 | 1 |
| static:the map to browse holds still (iq-m5-275) | 0.0 | 15 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | 0.0 | 15 | 1 |
| static:the speed box wherever game time runs (iq-m5-290) | 0.0 | 15 | 1 |
| static:a wrapped line keeps its colour (iq-m5-321) | 0.1 | 15 | 0 |
| static:the realm map fills when zoomed out | 0.0 | 15 | 1 |
| static:road scenes hold their frame | 0.0 | 15 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | 0.0 | 15 | 1 |
| static:epic journeys: the game waits, held, saved | 0.0 | 15 | 0 |
| static:packs on the road only | 0.0 | 15 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 15 | 0 |
| static:the ground's stand-in while it bakes | 0.0 | 15 | 0 |

