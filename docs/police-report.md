# Audit & Logic Policing Engine: report

Build `iq-m5-130`, 2026-11-04 05:48 UTC, 170 s. Layers: static, data.

**1 errors** (bugs a player can meet) · **6 warnings** (wrong, inconsistent, or against a standing rule) · 64 notes · 0 proposals (what to build or change next).

## Errors

- **camp** · The player's words name a happening ("BREAKING CAMP"): keep the library private.  
  _where:_ src/view/handbook.js

## Warnings

- **handbook** · The page "The Company's camp": WHAT IT IS is 573 letters (at most 330: concise).  
  _where:_ src/view/handbook.js
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **tooltips** · The tip "dungeonCamp": its what is 331 letters (at most 230).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "dungeonCamp": its how is 300 letters (at most 240).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "dungeonCamp" is too long for the card (770 letters).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "dungeonCamp" runs to 27 lines on a small phone (at most 22 with its HOW and handbook line).  
  _where:_ src/view/tips.js

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _where:_ tools/police/audit116.mjs
- **bestiary** · 18 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _where:_ src/sim/monsters.js
- **brynja** · Brynja has 593 lines of her own (152 conversations with her part); the founders can still cast 597 of the older conversations.  
  _where:_ src/sim/banter.js
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 15.  
  _where:_ src/sim/hall.js
- **handbook** · The handbook maps "dungeon settings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "above-ground dungeons", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "monster families", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "others in dungeons", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treasure hunters", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beyond the dungeon", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad fights", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "following squads", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "callings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the party rule", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rage", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "aura", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "leap", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "life steal", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "bloodlust", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "partyRule", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "subclass", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "paths", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "gear swaps", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kept pieces", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Company's camp", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "camping", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "field dressings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mending draughts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "friendly telegraphs", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "tracked quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pursued quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest givers", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "keepers", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "haggling", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest choices", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "turning points", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "time limits", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the purpose of a visit", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 658 weapons and off-hands, 251 icons, 136 floor sprites.  
  _where:_ tools/art/heroes82.py
- **how** · 1213 tips say how to get, use or complete their thing (44 only describe); 56 handbook pages, 119 features each with a page; 1248 tips lead to their page.  
  _where:_ src/view/tips.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 71 buildings to visit checked, each with someone in charge (20 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keepers** · 33 keepers' rumours heard in person across the lasting places: 3 dungeons and 4 legends charted, once a stay each.  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **language** · Line breaks: 1464 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 20158 lines from 202 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _where:_ src
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _where:_ src/view/unitlight.js
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, feast 7, rain 7, crypt 7, depths 6, burned 6, hardfight 6, victory 6, bossdoor 6, night 6, camp 6, fog 6, tavern 6, fey 5, snow 5, road 5, sewer 5, dawn 5, hall 5, frostvault 5, forge 5, wreck 5, ruin 5, town 5, frost 4, hardship 4, wealth 4, named 4, ash 4, puzzle 4, wounded 4, lowsupply 4, cult 4, flood 4, elite 4, mine 4, clear 4, drip 3, rival 3, draft 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _where:_ src/sim/mood.js
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 59; the wall builds from 430 parts.  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **rules** · 96 rule lines in CLAUDE.md, 115 ledger entries: 105 held by checks (7 with a gap noted), 1 by eye only, 10 about the work, 1 not built yet.  
  _where:_ tools/police/rules.mjs
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **seats** · Seats in the registry: 13 kinds.  
  _where:_ src/world/seats.js
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _where:_ tools/police/rulechecks.mjs
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.02% of a dark view near white (s_fore); 82 foe moves each drawn, warnings red and orange, theirs never gold.  
  _where:_ src/view/spells.js
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 93 rooms for four, 133 for six.  
  _where:_ src/sim/trip.js bigOf
- **town life** · 127 performances for 125 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js

