# Audit & Logic Policing Engine: report

Build `iq-m5-191`, 2026-11-11 03:52 UTC, 193 s. Layers: static, data, world.

**0 errors** (bugs a player can meet) · **7 warnings** (wrong, inconsistent, or against a standing rule) · 278 notes · 0 proposals (what to build or change next).

## Warnings

- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **world** · Fernhythe (village): f_rock_moss grows at 2,23, but it belongs to fen, hills, wood, field, not weald.  
  _where:_ Fernhythe (village)
- **world** · Fernhythe with works building: f_rock_moss grows at 2,23, but it belongs to fen, hills, wood, field, not weald.  
  _where:_ Fernhythe with works building
- **world** · Fernhythe with works finished: f_rock_moss grows at 2,23, but it belongs to fen, hills, wood, field, not weald.  
  _where:_ Fernhythe with works finished
- **world** · Fernhythe (village): f_rock_moss grows at 2,23, but it belongs to fen, hills, wood, field, not weald.  
  _where:_ Fernhythe (village)
- **world** · Fernhythe with works building: f_rock_moss grows at 2,23, but it belongs to fen, hills, wood, field, not weald.  
  _where:_ Fernhythe with works building
- **world** · Fernhythe with works finished: f_rock_moss grows at 2,23, but it belongs to fen, hills, wood, field, not weald.  
  _where:_ Fernhythe with works finished

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _where:_ tools/police/audit116.mjs
- **bestiary** · 22 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _where:_ src/sim/monsters.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _where:_ src/sim/banter.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _where:_ src/sim/collections.js
- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/epicfoes.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _where:_ src/sim/monsters.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _where:_ src/world/catalogue.js
- **furniture in use** · Catalogue furniture: 153 used at their work, 12 seats, 10 beds, 78 only looked at (EXEMPT, each with its reason).  
  _where:_ src/world/uses.js
- **furniture in use** · 15525 pieces people use in five towns, the Quarter and a camp; 14027 (90%) with a free side, its user turned to it; 116 kinds; 17947 places a user stands, 0 with the piece drawn over them.  
  _where:_ src/world/uses.js
- **gathering** · 17 places built: 78 gathering places, each at its new size; every service built.  
  _where:_ src/view/citymap.js SVC, GATHER
- **gathering** · 17 places built: 78 gathering places, each at its new size; every service built.  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear G1** · Damage a second across each calling's bases: knight 3.1%, ranger 0.0%, mage 0.0%, cleric 0.0%, paladin 3.1%, berserker 3.1%, rogue 4.6%, warlock 0.1%, bard 3.1%.  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 94%, ranger Longbow 92%, ranger Recurve 92%, mage Rod 99%, warlock Staff 96%, bard Arming Sword 92%.  
  _where:_ src/sim/run.js heroFight
- **gear G1** · A played contract's haul: 19 pieces (18 worn on the way), worn, salvaged.  
  _where:_ src/sim/haul.js
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _where:_ src/sim/bases.js
- **gear G2** · 7157 of 7800 affixes rolled with a range, 10.1% of them top rolls.  
  _where:_ src/sim/items.js
- **gear G2** · Damage a second across each calling's off-hand pieces: knight 0.3%, mage 2.2%, cleric 2.2%, paladin 0.4%, berserker 2.8%, rogue 0.2%, warlock 2.2%, bard 0.0%.  
  _where:_ src/sim/bases.js
- **gear G2** · kit 0.76 (expected 4.10): master's health 117% of a full match; kit 0.95 (expected 4.10): master's health 117% of a full match; kit 1.19 (expected 4.10): master's health 117% of a full match; kit 1.52 (expected 4.10): master's health 117% of a full match.  
  _where:_ src/sim/run.js partyStrength
- **gear G2** · The Steward's line: "The Steward fitted the Blade of the Test on Brann (+25% damage a second); the Sturdy Flail went to the stash. | The Steward cleared out what nobody can use: 2 salvaged.".  
  _where:_ src/sim/guild.js fitLine
- **gear G2** · 4 older saves keep every piece's affixes as they were.  
  _where:_ src/sim/save.js
- **gear G2** · Ranges, top rolls, the fight affixes' words, the off hand's traits, the boss match, the Steward's fit and old pieces all hold.  
  _where:_ src/sim/items.js
- **grand** · Grand floors built: 322 at 22 great places (four and six); corridors carved wide 7500; barriers across them 395; chasms with their bridges 202; set pieces 568; rooms of other shapes 3374.  
  _where:_ src/sim/dungeon.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 16.  
  _where:_ src/sim/hall.js
- **handbook** · The handbook maps "the houses' seats", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "local crafts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "towns that compete", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Greywater militia", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Gull Rock", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new tenants", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rumours of dungeons", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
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
- **handbook** · The handbook maps "captains", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "standing orders", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Muster board", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the renown pool", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad purses", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "following squads", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "epic journeys", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "epics", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "havens", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treks", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Karrowdeep", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "budgets", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "fight plan", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "focus mark", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kill order", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "shield mark", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pennant mark", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "regroup", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pull", which the policing's feature list does not know.  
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
- **handbook** · The handbook maps "reading gear", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the item card", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "weapon bases", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the haul", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "loot beams", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "gear swaps", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kept pieces", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Company's camp", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "camping", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "build queue", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lent heroes", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sleepers", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "field dressings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mending draughts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "friendly telegraphs", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lodgings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beds", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "retainer", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "roster", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "collections", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Book of Deeds", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Hall of Fame", which the policing's feature list does not know.  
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
- **how** · 1571 tips say how to get, use or complete their thing (44 only describe); 65 handbook pages, 119 features each with a page; 1606 tips lead to their page.  
  _where:_ src/view/tips.js
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _where:_ tools/police/heroB137.mjs
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 103 buildings to visit checked, each with someone in charge (40 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 103 buildings to visit checked, each with someone in charge (40 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keepers** · 49 keepers' rumours heard in person across the lasting places: 5 dungeons and 12 legends charted, once a stay each.  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **lair** · Floors built: 357; the end a gateway or on a loop 0; rooms beyond it 0.  
  _where:_ src/sim/dungeon.js
- **language** · Line breaks: 1509 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 25093 lines from 250 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _where:_ src
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _where:_ src/view, src/main.js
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
- **puzzles** · "lampscript:tally" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "cagelift:ore" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · Floors built: 234; with puzzles 234; secret rooms 167; chasms 112; side wings 181.  
  _where:_ src/sim/sprawl.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 59; the wall builds from 430 parts.  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _where:_ src/view/realmmap.js
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _where:_ src/view/realmmap.js
- **rules** · 112 rule lines in CLAUDE.md, 132 ledger entries: 123 held by checks (12 with a gap noted), 1 by eye only, 9 about the work, 1 not built yet.  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-191); add them at release: node tools/savecompat.mjs --make .  
  _where:_ tools/savecorpus/
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **scenes and portraits** · 416 busts painted (52 people, 8 expressions), with blinks, breaths, speech and both facings.  
  _where:_ src/view/bustrig.js
- **seats** · Seats in the registry: 14 kinds.  
  _where:_ src/world/seats.js
- **sheets** · 61 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, rival, games, commission, buildq, lodgings, curios; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 22 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sheets** · 61 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, rival, games, commission, buildq, lodgings, curios; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 22 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.31% of a dark view near white (p_interv); 105 foe moves each drawn, warnings red and orange, theirs never gold.  
  _where:_ src/view/spells.js
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _where:_ src/sim/trip.js bigOf
- **talk147** · Parts cast over the library, cleric: Brann 2109, Wren 2460, Odrin 1992, Brynja 1848, Mirela 1671.  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, knightRogue: Brann 2311, Wren 1523, Odrin 1586, Brynja 1670, Tamsin 1423, Corwin 1483.  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, bardWarlock: Brann 2181, Wren 2025, Odrin 1077, Brynja 1944, Columba 1889, Ylva 958.  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, clericRogue: Brann 2162, Wren 1522, Odrin 1613, Brynja 1893, Mirela 1684, Corwin 1494.  
  _where:_ src/sim/banter.js
- **talk147** · A Company of five or six: 108 newcomer conversations (welcome 31, history 16, past 7, settling 28, friends 16, belong 10), 24 a cleric's (16 with the Paladin), 18 for five or six; views: 38 newcomer exchanges, 28 single lines, 12 group exchanges; muttering for rogue, warlock, bard, cleric.  
  _where:_ src/sim/newtalk.js
- **tenants and tales (iq-m5-188)** · New tenants in 24% of 3720 resettlings worked out.  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _where:_ src/sim/tales.js
- **tooltips** · 1615 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **town life** · 164 performances for 162 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js
- **waits** · What waits: 7 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, urgent on guild, path on heroes); 6 brought about and dealt with; each dot cleared.  
  _where:_ src/view/waits.js
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 318098 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _where:_ src/view/wxmix.js
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 311025 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _where:_ src/view/wxmix.js
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 352 cells across, 538 buildings in its quarters (craft 66, mid 188, merchant 78, noble 74, poor 82, old 8, suburb 15); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 15 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 232 cells across, 242 buildings in its quarters (sailor 42, merchant 25, mid 74, noble 25, poor 60); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 212 cells across, 206 buildings in its quarters (craft 14, miner 48, mid 87, poor 48); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 270 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (12% of the ground taken), 23 towns (18% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 17 lasting places.  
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
- **world** · Greywater (town): a Cult raid burns 2 buildings and 4 stalls, carts and sheds about its square.  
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
- **world** · Varrow Mill: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Varrow Mill: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Ashcombe: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 5 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 13 houses, 10 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 13 houses, 8 of them for the households whose houses were bought for the guild's works in the core; 12 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 5 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Thornby: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Varrow Mill: grows a quarter on its south side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Ashcombe: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Morrandt: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Fernhythe: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 17 places built with every building heroes use; 30 of those buildings in their place's core; 9 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 137123 drop pixels drawn, none over a room's inside.  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Thornby (village) 100 (); Fenwick (village) 94 (repeats -6); Ashby (village) 100 (); Coldwater (village) 80 (repeats -20); Gullhaven (village) 94 (repeats -6); Varrow Mill (village) 100 (); Ashcombe (village) 100 (); Morrandt (village) 100 (); Cragfoot (village) 100 (); Fernhythe (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 (); Emberwick (village, new) 100 (); Oathstead (village, new) 100 (); The Pell caravan (camp, new) 100 (); A war camp (camp, new) 100 (); Rook's Fair (fair, new) 100 ().  
  _where:_ tools/police/towns86.mjs
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Highmoor (capital): a great city 352 cells across, 538 buildings in its quarters (craft 66, mid 188, merchant 78, noble 74, poor 82, old 8, suburb 15); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 15 suburban houses.  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 232 cells across, 242 buildings in its quarters (sailor 42, merchant 25, mid 74, noble 25, poor 60); squares: market; landmarks: shipyard, lighthouse.  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 212 cells across, 206 buildings in its quarters (craft 14, miner 48, mid 87, poor 48); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _where:_ view/citymap.js ROUND
- **world** · Checked 270 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (12% of the ground taken), 23 towns (18% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 17 lasting places.  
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
- **world** · Greywater (town): a Cult raid burns 2 buildings and 4 stalls, carts and sheds about its square.  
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
- **world** · Varrow Mill: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Varrow Mill: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Ashcombe: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a new temple roof (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a market hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a craft hall (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 5 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 13 houses, 10 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 13 houses, 8 of them for the households whose houses were bought for the guild's works in the core; 12 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 5 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Thornby: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Varrow Mill: grows a quarter on its south side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Ashcombe: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Morrandt: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Fernhythe: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 17 places built with every building heroes use; 30 of those buildings in their place's core; 9 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 124949 drop pixels drawn, none over a room's inside.  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Thornby (village) 100 (); Fenwick (village) 94 (repeats -6); Ashby (village) 100 (); Coldwater (village) 80 (repeats -20); Gullhaven (village) 94 (repeats -6); Varrow Mill (village) 100 (); Ashcombe (village) 100 (); Morrandt (village) 100 (); Cragfoot (village) 100 (); Fernhythe (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 (); Emberwick (village, new) 100 (); Oathstead (village, new) 100 (); The Pell caravan (camp, new) 100 (); A war camp (camp, new) 100 (); Rook's Fair (fair, new) 100 ().  
  _where:_ tools/police/towns86.mjs
- **world** · 793 older journeys compared with the build before the band: every one unchanged (hours, fares and legs).  
  _where:_ tools/northhours.mjs
- **world** · Cragfoot: 18 buildings (inn, tradepost, stables, shrine, board).  
  _where:_ view/citymap.js
- **world** · Fernhythe: 19 buildings (inn, tradepost, shrine, apothecary, board).  
  _where:_ view/citymap.js
- **world** · Larkspire: 57 buildings, 12 giant trees, 5 tree-halls, 23 walkway spans, 40 lantern posts, 1 falls.  
  _where:_ view/citymap.js
- **world** · 30 new models in four facings: stormhut 2.24 people; shieling 1.60 people; ropebridge 0.96 people; chainpath 1.44 people; bellframe 1.76 people; minepillar 5.76 people; lampniche 1.32 people; oreboat 0.57 people; bellows 2.60 people; treehall 4.16 people; walkway 2.48 people; lanternpost 1.95 people; cairn 0.86 people; gianttree 30.48 people.  
  _where:_ tools/northmodels.mjs

