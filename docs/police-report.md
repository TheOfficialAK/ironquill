# Audit & Logic Policing Engine: report

Build `iq-m5-130`, 2026-11-04 06:25 UTC, 1272 s. Layers: static, data, sim, world.

**7 errors** (bugs a player can meet) · **3 warnings** (wrong, inconsistent, or against a standing rule) · 167 notes · 0 proposals (what to build or change next).

## Errors

- **grand** · The Mire Fane (grade 5, four, floor 5): the library is cut in two (1 of its cells cannot be walked to from the rest).  
  _where:_ src/sim/dungeon.js
- **grand** · The Black Pyre (grade 7, four, floor 3): the library is cut in two (16 of its cells cannot be walked to from the rest).  
  _where:_ src/sim/dungeon.js
- **grand** · The Black Pyre (grade 7, six, floor 8): the library is cut in two (1 of its cells cannot be walked to from the rest).  
  _where:_ src/sim/dungeon.js
- **grand** · The Pale Throne (grade 8, six, floor 7): the library is cut in two (1 of its cells cannot be walked to from the rest).  
  _where:_ src/sim/dungeon.js
- **grand** · The Court of Winter (grade 6, four, floor 3): the lake is cut in two (33 of its cells cannot be walked to from the rest).  
  _where:_ src/sim/dungeon.js
- **grand** · The Frost Giants' Howe (grade 8, six, floor 8): the lake is cut in two (36 of its cells cannot be walked to from the rest).  
  _where:_ src/sim/dungeon.js
- **treasury** · saltmere: a work was funded twice (chapterhouse, rebuild, rebuild, paving).  
  _where:_ the Steward by the Build Purse, seed 7077

## Warnings

- **language** · Telling each other what both already know: 1 in 2801 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 4 in 2801 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _where:_ tools/police/audit116.mjs
- **bases** · 4 guilds, 30 days with a player's hand: 8 forward camps, 53 couriers and walkers home, couriers and camps 2.1% of income.  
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
- **batch two** · Played 10 long stays in each lasting place: courtday 27, launch 6, anviltrial 3, saga 3, stiltraces 17, regatta 0, barrowwatch 39, colt 9, wisps 30, clamp 33, flock 20, lifeboat 20; renown over all those stays, by place: town 82, highmoor 331, saltmere 125, cinderhold 41, hrimgard 153, reedmarsh 20, millbrook 88, thornby 202, fenwick 45, ashby 79, coldwater 284, gullhaven 270.  
  _where:_ src/sim/pastimes.js
- **bestiary** · 18 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _where:_ src/sim/monsters.js
- **brynja** · Brynja has 593 lines of her own (152 conversations with her part); the founders can still cast 597 of the older conversations.  
  _where:_ src/sim/banter.js
- **camp** · Guild 1: 41 camps and 48 happenings in 20 days.  
  _where:_ src/sim/campnight.js
- **camp** · Guild 2: 37 camps and 46 happenings in 20 days.  
  _where:_ src/sim/campnight.js
- **deep seam** · 16 stays in Cinderhold: 13 shifts, 5 breakthroughs (a geode, a geode, a geode, a breach, a breach).  
  _where:_ src/sim/placescenes.js
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _where:_ src/world/catalogue.js
- **gathering** · 12 places built: 65 gathering places, each at its new size; every service built.  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 3 guilds, 24 days: 150 pieces worn by the player's hand, 60 kept for a hero, 15 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **grand** · Grand floors built: 322 at 22 great places (four and six); corridors carved wide 7508; barriers across them 408; chasms with their bridges 219; set pieces 569; rooms of other shapes 3385.  
  _where:_ src/sim/dungeon.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 4224 lines in the save (80 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 4706 lines in the save (69 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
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
- **household** · 4 guilds, 30 days: 53 helpers taken on, 18 pieces bought in person away from the hall, the pack held at most 28 pieces, 19 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 1213 tips say how to get, use or complete their thing (44 only describe); 56 handbook pages, 119 features each with a page; 1248 tips lead to their page.  
  _where:_ src/view/tips.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 71 buildings to visit checked, each with someone in charge (20 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keepers** · 33 keepers' rumours heard in person across the lasting places: 3 dungeons and 4 legends charted, once a stay each.  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 12 bouts in 16 stays, 8 won.  
  _where:_ src/sim/placescenes.js
- **language** · Line breaks: 1464 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 20158 lines from 202 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _where:_ src
- **language** · A guild played 16 days (seed 5150): 956 lines in its save read as the player reads them.  
  _where:_ tools/police/sim.mjs player
- **language** · Natural talk: 2801 lines heard (dungeon 1106, road scene 60, camp 231, town 89, hall 64, camp happenings 1251); named 2.7%, stamped 2.4%, stiff 0.3%; repeat 8, long 1, exposition 1, stamp-repeat 4, stamp-heavy 1, feeling-announced 3. By ear: node tools/talkaudit114.mjs --sample=40.  
  _where:_ tools/talkaudit114.mjs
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
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _where:_ src/view/unitlight.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, feast 7, rain 7, crypt 7, depths 6, burned 6, hardfight 6, victory 6, bossdoor 6, night 6, camp 6, fog 6, tavern 6, fey 5, snow 5, road 5, sewer 5, dawn 5, hall 5, frostvault 5, forge 5, wreck 5, ruin 5, town 5, frost 4, hardship 4, wealth 4, named 4, ash 4, puzzle 4, wounded 4, lowsupply 4, cult 4, flood 4, elite 4, mine 4, clear 4, drip 3, rival 3, draft 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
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
- **puzzles** · Floors built: 234; with puzzles 233; secret rooms 162; chasms 104; side wings 195.  
  _where:_ src/sim/sprawl.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _where:_ src/sim/questkinds.js
- **quests** · 2 guilds, 30 days: 6 pursued (6 in hand in time), 2 haggles, 10 choices answered, 0 quests late, 2 lapsed; the story's step gaps 1, 31, 3, 1, 15, 3, 5, 2 days.  
  _where:_ src/sim/questlog.js
- **quests** · Scenes with a closing: 59; the wall builds from 430 parts.  
  _where:_ src/sim/scene.js
- **quests** · 2 guilds, 30 days: 7 quests tracked, 7 worked; 1152 posts on the wall (19.2 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 11 opened (relic 2, escort 2, rescue 3, lair 4), 8 done, 5 people home again.  
  _where:_ src/sim/questdungeons.js
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 202 roads and streets walked (809 points over water, each on a deck).  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _where:_ src/view/realmmap.js
- **rivals** · 2 guilds, 90 days: 11 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _where:_ src/sim/rivals.js pullTo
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
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _where:_ src/sim/squads.js form
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 93 rooms for four, 133 for six.  
  _where:_ src/sim/trip.js bigOf
- **swap** · Changes to the extra seats played in 13 situations, no breaks. hall (at the hall): Ysolde Marr with the Company after 1 h, Pell Ashdown away from it after 1 h and home after 1 h; town (resting in fenwick): Ysolde Marr with the Company after 101 h, Pell Ashdown away from it after 101 h and home after 108 h; sitecamp (camped at catacombs): Ysolde Marr with the Company after 16 h, Pell Ashdown away from it after 16 h and home after 17 h; delve (inside a dungeon): Ysolde Marr with the Company after 77 h, Pell Ashdown away from it after 77 h and home after 115 h; road (on the road): Ysolde Marr with the Company after 45 h, Pell Ashdown away from it after 45 h and home after 71 h; carried (with the one leaving carried wounded): Ysolde Marr with the Company after 54 h, Pell Ashdown away from it after 54 h and home after 92 h; healers (with the one leaving away with the healers): Ysolde Marr with the Company after 18 h, Pell Ashdown away from it after 1 h and home after 57 h; onsquad (with Corwen Lisle out on a squad's contract): Corwen Lisle with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 11 h; camp (at the forward camp highmoor): Ysolde Marr with the Company after 25 h, Pell Ashdown away from it after 25 h and home after 47 h; twice (camped at catacombs): Garran Holt with the Company after 12 h, Pell Ashdown away from it after 12 h and home after 14 h; add (added resting in fenwick): Ysolde Marr with the Company after 56 h, nobody leaving; empty (emptied resting in fenwick): nobody new, Pell Ashdown away from it after 1 h and home after 51 h; six (camped at catacombs): Ysolde Marr with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 14 h.  
  _where:_ tools/police/swap.mjs
- **tooltips** · 1257 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **town life** · 127 performances for 125 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,253, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,110, monument 96,375, wings 83,222, estates 62,514, livery 21,555, trainer 6,736, squire 1,112, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 36,310, rebuild 36,799, chapter 50,540, games 34,154, village 525,426, roads 65,867, monument 75,652, wings 172,851, estates 242,610, livery 94,308; works 9 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 28.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 228,385, scar 6,076, auction 259,560, trainer 45,032, wish 17,262, squire 4,436, scholars 99,777; works 0 finished; chapter houses 0; commissions done 8; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent auction 26,945, crusade 14,714, ventures 42,032; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 14,714 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 70 days with a relic lot every week: the Steward bid on 4 (seasons 4), won 1.  
  _where:_ src/sim/auction.js stewardRelicBid
- **wear** · 3 guilds, 24 days, hard wear laid on: 53 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 8 picks of a contract while worn.  
  _where:_ tools/police/wear92.mjs
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 320503 pixels fell, 0 inside; 123100 puddles, 0 inside.  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _where:_ src/view/wxmix.js
- **world** · Grandeur: the capital 352 cells across with 561 buildings, its tallest 334 px (11.1 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 352 cells across, 561 buildings in its quarters (craft 66, merchant 89, mid 196, old 9, poor 85, noble 75, suburb 14); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 14 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 228 cells across, 233 buildings in its quarters (sailor 33, mid 80, merchant 21, poor 58, noble 25); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 212 cells across, 223 buildings in its quarters (craft 11, miner 64, mid 96, poor 43); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 252 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (12% of the ground taken), 17 towns (17% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 12 lasting places.  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater: the Grey runs along the town's south edge on the realm map as in the town (54 from its middle), under 1 bridge.  
  _where:_ view/realmmap.js townOnMap
- **world** · Cinderhold: the Sallow runs down through the town east of its square on the realm map as in the town, under 3 bridges.  
  _where:_ view/realmmap.js townOnMap
- **world** · Reedmarsh: a town on stilts over the fen, the Sallow through it on the map.  
  _where:_ view/citymap.js
- **world** · Coldwater: the Grey runs along the town's south edge on the realm map as in the town (32 from its middle), under 1 bridge.  
  _where:_ view/realmmap.js townOnMap
- **world** · The realm's roads cross its rivers at 6 places, every one out in the country, clear of the towns' own bridges.  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 2 buildings and 7 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 3 buildings and 10 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cinderhold: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for a gatehouse (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for the mead hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Ashby: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Coldwater: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 4 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 13 houses, 9 of them for the households whose houses were bought for the guild's works in the core; 12 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 8 of them for the households whose houses were bought for the guild's works in the core; 5 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Thornby: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 12 places built with every building heroes use; 25 of those buildings in their place's core; 5 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 139653 drop pixels drawn, none over a room's inside.  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 98 (repeats -2); Highmoor (capital) 100 (); Saltmere (port) 97 (repeats -3); Cinderhold (mining) 94 (repeats -6); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 97 (repeats -3); Millbrook (village) 100 (); Thornby (village) 100 (); Fenwick (village) 100 (); Ashby (village) 100 (); Coldwater (village) 100 (); Gullhaven (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 (); Emberwick (village, new) 100 (); Oathstead (village, new) 92 (cramped signatures -8); The Pell caravan (camp, new) 100 (); A war camp (camp, new) 100 (); Rook's Fair (fair, new) 100 ().  
  _where:_ tools/police/towns86.mjs

