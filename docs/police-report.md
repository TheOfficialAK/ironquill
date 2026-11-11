# Audit & Logic Policing Engine: report

Build `iq-m5-190`, 2026-11-11 03:52 UTC, 316 s. Layers: static, data, sim.

**0 errors** (bugs a player can meet) · **8 warnings** (wrong, inconsistent, or against a standing rule) · 205 notes · 0 proposals (what to build or change next).

## Warnings

- **language** · A voice's stamp again within a few lines: 4 in 2914 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **place first** · Cragfoot: 0% of a stay on its own things (the target is 20 to 30%).  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **place first** · Fernhythe: 3% of a stay on its own things (the target is 20 to 30%).  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **stash** · Cinder Talisman went into the stash though nobody would wear it.  
  _where:_ guild 0, day 31 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Plain Grave Token went into the stash though nobody would wear it.  
  _where:_ guild 1, day 32 14:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Mace went into the stash though nobody would wear it.  
  _where:_ guild 2, day 27 13:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Worn Tome went into the stash though nobody would wear it.  
  _where:_ guild 3, day 9 4:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _where:_ tools/police/audit116.mjs
- **bases** · 4 guilds, 30 days with a player's hand: 11 forward camps, 73 couriers and walkers home, couriers and camps 2.1% of income.  
  _where:_ tools/police/bases.mjs
- **batch three** · 10 long stays in Thornby and nobody took up "hedgelay" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · 10 long stays in Varrow Mill and nobody took up "loafmass" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · Played 10 long stays in each place of the third batch: town militia 16; highmoor threads 15 localfit 4 beggarking 1; saltmere localfit 4 gullrock 39 freetrade 13; cinderhold cutters 34 localfit 4 furnacenight 1; hrimgard holmgang 6 localfit 4 icefish 18; reedmarsh knotcords 14 localfit 6 lowwater 8; millbrook millwheel 13; thornby drovers 3; fenwick herbround 3 thatchbee 8; ashby cairns 1 burnerstale 10; coldwater passlog 12 lasthearth 6; gullhaven eggs 32 moontide 1; varrowmill patronask 5 seatcourt 38; ashcombe patronask 3 seatcourt 38 roadfeast 3; morrandt seatcourt 34 patronask 8 seathunt 33 holdnight 3; renown by place: town 0, highmoor 32, saltmere 107, cinderhold 4, hrimgard 18, reedmarsh 0, millbrook 3, thornby 0, fenwick 0, ashby 0, coldwater 15, gullhaven 8, varrowmill 8, ashcombe 3, morrandt 25; worst wound 6 h.  
  _where:_ src/sim/pursuits.js
- **batch two** · 10 long stays in Greywater (about 50 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 10 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Ashcombe and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fernhythe and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 10 long stays in each lasting place: courtday 27, launch 10, anviltrial 2, saga 3, stiltraces 18, regatta 0, barrowwatch 39, colt 9, wisps 32, clamp 26, flock 24, lifeboat 17; renown over all those stays, by place: town 85, highmoor 453, saltmere 95, cinderhold 47, hrimgard 163, reedmarsh 17, millbrook 88, thornby 202, fenwick 45, ashby 74, coldwater 311, gullhaven 279, varrowmill 105, ashcombe 71, morrandt 75, cragfoot 155, fernhythe 98.  
  _where:_ src/sim/pastimes.js
- **bestiary** · 22 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _where:_ src/sim/monsters.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _where:_ src/sim/banter.js
- **camp** · Guild 1: 40 camps and 44 happenings in 20 days.  
  _where:_ src/sim/campnight.js
- **camp** · Guild 2: 36 camps and 45 happenings in 20 days.  
  _where:_ src/sim/campnight.js
- **deep seam** · 16 stays in Cinderhold: 8 shifts, 2 breakthroughs (an old tunnel, a geode).  
  _where:_ src/sim/placescenes.js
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
- **furniture in use** · Catalogue furniture: 153 used at their work, 12 seats, 10 beds, 78 only looked at (EXEMPT, each with its reason).  
  _where:_ src/world/uses.js
- **gear** · 3 guilds, 24 days: 153 pieces worn by the player's hand, 95 kept for a hero, 22 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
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
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 5796 lines in the save (64 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 5495 lines in the save (67 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _where:_ src/sim/names.js founderFamily
- **gull rock** · Saltmere: 6 sails to Gull Rock in 16 stays (2 rough, the sea cave fought 2, cleared 2, 1 relic leads).  
  _where:_ src/sim/gullrock.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 15.  
  _where:_ src/sim/hall.js
- **handbook** · The handbook maps "stress", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the check of nerve", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "honours", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "fears", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "virtues", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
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
- **household** · 4 guilds, 30 days: 46 helpers taken on, 21 pieces bought in person away from the hall, the pack held at most 26 pieces, 0 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 1538 tips say how to get, use or complete their thing (44 only describe); 65 handbook pages, 119 features each with a page; 1573 tips lead to their page.  
  _where:_ src/view/tips.js
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _where:_ tools/police/heroB137.mjs
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 103 buildings to visit checked, each with someone in charge (40 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keepers** · 49 keepers' rumours heard in person across the lasting places: 5 dungeons and 12 legends charted, once a stay each.  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 12 bouts in 16 stays, 7 won.  
  _where:_ src/sim/placescenes.js
- **language** · Line breaks: 1509 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 24694 lines from 247 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _where:_ src
- **language** · A guild played 16 days (seed 5150): 981 lines in its save read as the player reads them.  
  _where:_ tools/police/sim.mjs player
- **language** · Natural talk: 2914 lines heard (dungeon 1223, road scene 64, camp 233, town 82, hall 61, camp happenings 1251); named 3.2%, stamped 1.9%, stiff 0.2%; repeat 9, long 1, names-heavy 1, stamp-repeat 4, feeling-announced 3. By ear: node tools/talkaudit114.mjs --sample=40.  
  _where:_ tools/talkaudit114.mjs
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _where:_ src/view, src/main.js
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
- **legends** · Saltmere: its legends heard; looked into.  
  _where:_ src/sim/legends.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _where:_ src/view/unitlight.js
- **loans** · Loans: 6 set out, 6 home.  
  _where:_ src/sim/loans.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, feast 7, rain 7, crypt 7, depths 6, burned 6, hardfight 6, victory 6, bossdoor 6, night 6, camp 6, fog 6, tavern 6, fey 5, snow 5, road 5, sewer 5, dawn 5, hall 5, frostvault 5, forge 5, wreck 5, ruin 5, town 5, frost 4, hardship 4, wealth 4, named 4, ash 4, puzzle 4, wounded 4, lowsupply 4, cult 4, flood 4, elite 4, mine 4, clear 4, drip 3, rival 3, draft 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _where:_ src/sim/mood.js
- **next stop** · 2 guilds, 8 days: the next stop read 4608 times and through 14 contracts; it changed 53 times, never back and forth.  
  _where:_ src/realm.js pickSalt, src/sim/company.js stewardPreview
- **place first** · Greywater: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 21% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Varrow Mill: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashcombe: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Morrandt: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "lampscript:tally" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "cagelift:ore" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _where:_ src/sim/questkinds.js
- **quests** · 2 guilds, 30 days: 4 pursued (4 in hand in time), 2 haggles, 5 choices answered, 0 quests late, 2 lapsed; the story's step gaps 1, 31, 1, 13, 2, 7, 4 days.  
  _where:_ src/sim/questlog.js
- **quests** · Scenes with a closing: 59; the wall builds from 430 parts.  
  _where:_ src/sim/scene.js
- **quests** · 2 guilds, 30 days: 7 quests tracked, 7 worked; 1065 posts on the wall (17.8 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 10 opened (relic 2, escort 2, rescue 2, lair 4), 7 done, 4 people home again.  
  _where:_ src/sim/questdungeons.js
- **queue** · In the player's hands: queued chapel1, chapel2, forge1, yard1; started chapel1, chapel2, forge1, yard1.  
  _where:_ src/sim/steward.js
- **queue** · The Steward building: queued archive1, chapel1; started archive1, chapel1, barracks1, forge1, tavern1, infirmary1, maproom1, yard1, vault1, barracks2, armoury1, forge2, yard2, vault2, tavern2, infirmary2, trophy1, barracks3, forge3.  
  _where:_ src/sim/steward.js
- **raids** · 6 guilds, 50 days: 11 raids scouted, 11 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **renown caps** · Highmoor: 32 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Saltmere: 107 renown in 10 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _where:_ src/sim/pursuits1.js
- **rivals** · 2 guilds, 90 days: 11 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _where:_ src/sim/rivals.js pullTo
- **rules** · 112 rule lines in CLAUDE.md, 132 ledger entries: 123 held by checks (11 with a gap noted), 1 by eye only, 9 about the work, 1 not built yet.  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-190); add them at release: node tools/savecompat.mjs --make .  
  _where:_ tools/savecorpus/
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **scenes and portraits** · 416 busts painted (52 people, 8 expressions), with blinks, breaths, speech and both facings.  
  _where:_ src/view/bustrig.js
- **seats** · Seats in the registry: 14 kinds.  
  _where:_ src/world/seats.js
- **sheets** · 58 sheets and 6 scenes in the table. Taps from the tab bar today: 3: rival, games, commission, buildq, lodgings; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, bestiary, houses, handbook, banner, ranks, works, auction, build, room, vault, forge, curios, ghero, muster, recruits, stash, relics, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 22 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sheets** · 58 sheets and 6 scenes in the table. Taps from the tab bar today: 3: rival, games, commission, buildq, lodgings; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, bestiary, houses, handbook, banner, ranks, works, auction, build, room, vault, forge, curios, ghero, muster, recruits, stash, relics, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 22 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.31% of a dark view near white (p_interv); 105 foe moves each drawn, warnings red and orange, theirs never gold.  
  _where:_ src/view/spells.js
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _where:_ src/sim/squads.js form
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _where:_ src/sim/trip.js bigOf
- **swap** · Changes to the extra seats played in 13 situations, no breaks. hall (at the hall): Ysolde Marr with the Company after 1 h, Pell Ashdown away from it after 1 h and home after 1 h; town (resting in saltmere): Ysolde Marr with the Company after 80 h, Pell Ashdown away from it after 80 h and home after 95 h; sitecamp (camped at catacombs): Ysolde Marr with the Company after 6 h, Pell Ashdown away from it after 6 h and home after 11 h; delve (inside a dungeon): Ysolde Marr with the Company after 23 h, Pell Ashdown away from it after 23 h and home after 27 h; road (on the road): Ysolde Marr with the Company after 47 h, Pell Ashdown away from it after 47 h and home after 88 h; carried (with the one leaving carried wounded): Ysolde Marr with the Company after 25 h, Pell Ashdown away from it after 19 h and home after 19 h; healers (with the one leaving away with the healers): Ysolde Marr with the Company after 7 h, Pell Ashdown away from it after 1 h and home after 57 h; onsquad (with Corwen Lisle out on a squad's contract): Corwen Lisle with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 11 h; camp (at the forward camp highmoor): Ysolde Marr with the Company after 25 h, Pell Ashdown away from it after 25 h and home after 47 h; twice (camped at catacombs): Garran Holt with the Company after 12 h, Pell Ashdown away from it after 12 h and home after 14 h; add (added resting in saltmere): Ysolde Marr with the Company after 79 h, nobody leaving; empty (emptied resting in saltmere): nobody new, Pell Ashdown away from it after 1 h and home after 33 h; six (camped at catacombs): Ysolde Marr with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 14 h.  
  _where:_ tools/police/swap.mjs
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
- **tenants travel, tales settle (iq-m5-188)** · 4 sites held or sought by new tenants, 14 tales told, 7 settled, in the guilds played.  
  _where:_ src/sim/refill.js
- **tooltips** · 1582 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **town life** · 164 performances for 162 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,270, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,117, monument 96,375, wings 83,169, estates 62,520, livery 21,555, trainer 6,736, squire 1,116, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 36,814, rebuild 32,041, chapter 50,212, games 34,154, village 525,426, roads 64,753, monument 53,890, wings 172,412, estates 242,046, livery 94,308, wish 2,021; works 9 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 27.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 228,416, auction 293,815, trainer 44,023, wish 20,714, squire 4,382, scholars 86,169; works 0 finished; chapter houses 0; commissions done 8; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent auction 26,945, crusade 15,288, ventures 46,236; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 15,288 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 70 days with a relic lot every week: the Steward bid on 4 (seasons 4), won 1.  
  _where:_ src/sim/auction.js stewardRelicBid
- **waits** · What waits: 7 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, urgent on guild, path on heroes); 6 brought about and dealt with; each dot cleared.  
  _where:_ src/view/waits.js
- **wear** · 3 guilds, 24 days, hard wear laid on: 54 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 11 picks of a contract while worn.  
  _where:_ tools/police/wear92.mjs

