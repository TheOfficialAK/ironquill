# Audit & Logic Policing Engine: report

Build `iq-m5-111`, 2026-11-03 14:51 UTC, 489 s. Layers: static, data, sim.

**0 errors** (bugs a player can meet) · **4 warnings** (wrong, inconsistent, or against a standing rule) · 101 notes · 0 proposals (what to build or change next).

## Warnings

- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **rules** · peek: Peeking in is not on main yet; its check comes with the build (homes stay shut is held by "buildings stay shut").  
  _where:_ tools/police/rules.mjs
- **rules** · answers-3nov-late: A Company of six and others in the dungeon the whole way are being built; their checks come with the builds.  
  _where:_ tools/police/rules.mjs
- **tooltips** · The tip "questHaggle": its what is 238 letters (at most 230).  
  _where:_ src/view/tips.js

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 9 forward camps, 55 couriers and walkers home, couriers and camps 2.4% of income.  
  _where:_ tools/police/bases.mjs
- **batch two** · 10 long stays in Greywater (about 50 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 10 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 10 long stays in each lasting place: courtday 27, launch 6, anviltrial 3, saga 3, stiltraces 17, regatta 0, barrowwatch 39, colt 9, wisps 30, clamp 33, flock 20, lifeboat 20; renown over all those stays, by place: town 82, highmoor 339, saltmere 125, cinderhold 41, hrimgard 153, reedmarsh 20, millbrook 88, thornby 202, fenwick 45, ashby 79, coldwater 284, gullhaven 270.  
  _where:_ src/sim/pastimes.js
- **brynja** · Brynja has 594 lines of her own (152 conversations with her part); the founders can still cast 597 of the older conversations.  
  _where:_ src/sim/banter.js
- **camp** · Guild 1: 39 camps and 41 happenings in 20 days.  
  _where:_ src/sim/campnight.js
- **camp** · Guild 2: 33 camps and 38 happenings in 20 days.  
  _where:_ src/sim/campnight.js
- **deep seam** · 16 stays in Cinderhold: 13 shifts, 5 breakthroughs (a geode, a geode, a geode, a breach, a breach).  
  _where:_ src/sim/placescenes.js
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **gear** · 3 guilds, 24 days: 158 pieces worn by the player's hand, 52 kept for a hero, 21 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 4181 lines in the save (78 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 4754 lines in the save (80 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _where:_ src/sim/names.js founderFamily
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
- **household** · 4 guilds, 30 days: 51 helpers taken on, 18 pieces bought in person away from the hall, the pack held at most 27 pieces, 24 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 1195 tips say how to get, use or complete their thing (44 only describe); 55 handbook pages, 118 features each with a page; 1230 tips lead to their page.  
  _where:_ src/view/tips.js
- **kings lists** · Highmoor: 12 bouts in 16 stays, 8 won.  
  _where:_ src/sim/placescenes.js
- **language** · Line breaks: 1459 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 19075 lines from 189 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _where:_ src
- **language** · A guild played 16 days (seed 5150): 955 lines in its save read as the player reads them.  
  _where:_ tools/police/sim.mjs player
- **legends** · Cinderhold: its legend heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Hrimgard: its legends heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Highmoor: its legends heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Reedmarsh: its legends heard; looked into.  
  _where:_ src/sim/legends.js
- **legends** · Coldwater: its legend heard; looked into.  
  _where:_ src/sim/legends.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _where:_ src/sim/run.js LEECH_SOURCES
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, rain 7, feast 7, crypt 7, depths 6, tavern 6, burned 6, hardfight 6, night 6, fog 6, bossdoor 6, camp 6, victory 6, road 5, town 5, sewer 5, wreck 5, dawn 5, ruin 5, hall 5, snow 5, frostvault 5, forge 5, fey 5, flood 4, wealth 4, mine 4, wounded 4, ash 4, puzzle 4, elite 4, lowsupply 4, clear 4, cult 4, hardship 4, frost 4, named 4, draft 3, drip 3, rival 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _where:_ src/sim/mood.js
- **place first** · Greywater: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 18% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _where:_ src/sim/questkinds.js
- **quests** · 2 guilds, 30 days: 6 pursued (6 in hand in time), 2 haggles, 10 choices answered, 0 quests late, 2 lapsed; the story's step gaps 1, 31, 3, 1, 15, 3, 5, 2 days.  
  _where:_ src/sim/questlog.js
- **quests** · Scenes with a closing: 59; the wall builds from 420 parts.  
  _where:_ src/sim/scene.js
- **quests** · 2 guilds, 30 days: 6 quests tracked, 6 worked; 1108 posts on the wall (18.5 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 12 opened (relic 1, escort 3, rescue 4, lair 4), 8 done, 6 people home again.  
  _where:_ src/sim/questdungeons.js
- **rules** · 92 rule lines in CLAUDE.md, 111 ledger entries: 100 held by checks (6 with a gap noted), 1 by eye only, 10 about the work, 3 not built yet.  
  _where:_ tools/police/rules.mjs
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **seats** · Seats in the registry: 13 kinds.  
  _where:_ src/world/seats.js
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _where:_ tools/police/rulechecks.mjs
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.02% of a dark view near white (s_fore); 24 foe moves each drawn, warnings red and orange, theirs never gold.  
  _where:_ src/view/spells.js
- **town life** · 127 performances for 125 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,117, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,051, monument 96,375, wings 83,046, estates 62,462, livery 21,555, trainer 6,736, squire 1,080, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 41,646, rebuild 32,172, chapter 50,215, games 34,154, village 525,426, roads 61,831, monument 104,847, wings 172,129, estates 242,030, livery 94,308; works 9 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 183,734, auction 245,825, trainer 51,193, wish 13,472, squire 4,352, scholars 99,157; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 11,970, ventures 31,787; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 11,970 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **wear** · 3 guilds, 24 days, hard wear laid on: 53 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 7 picks of a contract while worn.  
  _where:_ tools/police/wear92.mjs

