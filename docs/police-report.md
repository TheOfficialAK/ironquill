# Audit & Logic Policing Engine: report

Build `iq-m5-211`, 2026-11-11 07:48 UTC, 3301 s. Layers: static, data, sim, live, world, advise (quick).

**3 errors** (bugs a player can meet) · **7 warnings** (wrong, inconsistent, or against a standing rule) · 407 notes · 15 proposals (what to build or change next).

## Errors

- **life in the Quarter** · the old seat in ruins (rank F): up to 100% of everyone on the move at once (63% at the busiest twentieth of the day): never everyone at once (20.25h: free:sit free:stroll free:stroll free:stroll free:sit work:stand meal:meal free:stroll).  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: up to 95% of everyone on the move at once (81% at the busiest twentieth of the day): never everyone at once (7.19h: wake:use meal:sit meal:sit meal:sit wake:use wake:use meal:sit meal:sit).  
  _where:_ src/view/hallmap.js
- **realm map** · Thawmoot: cinder leaves 10.0% of its land open grass (over 10%).  
  _where:_ src/view/realmmap.js

## Warnings

- **camp** · No night was made inside Hollowmere Deep to watch the sleepers.  
  _where:_ src/sim/dungeoncamp.js
- **language** · A voice's stamp again within a few lines: 3 in 2616 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **place first** · Cragfoot: 0% of a stay on its own things (the target is 20 to 30%).  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **place first** · Fernhythe: 7% of a stay on its own things (the target is 20 to 30%).  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **tactics** · The path guardian (knight) was not played.  
  _where:_ tools/police/tactics.mjs
- **talk147** · cleric: Odrin has 5.6% of the written conversations' lines.  
  _where:_ src/sim/talk.js

## Notes

- **advise** · The new country could take: a shepherd and his flock on the High Fells' meadows in summer; ice-fishers' huts out on the Rimefields' mere in winter; deer at the Deepweald's edge at dusk; smoke from Fernhythe's charcoal clamps drifting over the trees (each the realm map's live layer, cosmetic).  
  _where:_ view/realmmap.js
- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _where:_ tools/police/audit116.mjs
- **backs** · 744 backs drawn of 744 wanted; 135 composed looks checked; the atlas 512 x 3665.  
  _where:_ tools/art/backs191.py
- **bases** · 2 guilds, 12 days with a player's hand: 3 forward camps, 18 couriers and walkers home, couriers and camps 2.5% of income.  
  _where:_ tools/police/bases.mjs
- **batch three** · 5 long stays in Cinderhold and nobody took up "furnacenight" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Thornby and nobody took up "hedgelay" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Gullhaven and nobody took up "moontide" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Gullhaven and nobody took up "eggs" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Varrow Mill and nobody took up "loafmass" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Ashcombe and nobody took up "roadfeast" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Morrandt and nobody took up "holdnight" (some come round only in their weather, season or feast).  
  _where:_ src/sim/life.js
- **batch three** · Played 5 long stays in each place of the third batch: town militia 7; highmoor threads 7 localfit 4 beggarking 1; saltmere localfit 4 gullrock 20 freetrade 3; cinderhold cutters 16 localfit 4; hrimgard holmgang 3 localfit 4 icefish 10; reedmarsh knotcords 7 localfit 4 lowwater 8; millbrook millwheel 5; thornby drovers 3; fenwick herbround 3 thatchbee 3; ashby cairns 1 burnerstale 5; coldwater passlog 7 lasthearth 2; gullhaven ; varrowmill patronask 5 seatcourt 19; ashcombe patronask 3 seatcourt 19; morrandt seatcourt 19 patronask 3 seathunt 16; renown by place: town 0, highmoor 16, saltmere 27, cinderhold 3, hrimgard 12, reedmarsh 0, millbrook 0, thornby 0, fenwick 0, ashby 0, coldwater 8, gullhaven 0, varrowmill 0, ashcombe 3, morrandt 9; worst wound 6 h.  
  _where:_ src/sim/pursuits.js
- **batch two** · 5 long stays in Greywater (about 25 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Cinderhold (about 25 days) and nobody took part in its "anviltrial" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Gullhaven and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashcombe and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fernhythe and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 5 long stays in each lasting place: courtday 10, launch 4, anviltrial 0, saga 2, stiltraces 13, regatta 0, barrowwatch 23, colt 9, wisps 17, clamp 12, flock 5, lifeboat 3; renown over all those stays, by place: town 28, highmoor 168, saltmere 54, cinderhold 24, hrimgard 102, reedmarsh 14, millbrook 31, thornby 113, fenwick 42, ashby 27, coldwater 120, gullhaven 153, varrowmill 61, ashcombe 62, morrandt 13, cragfoot 90, fernhythe 85.  
  _where:_ src/sim/pastimes.js
- **bestiary** · 22 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _where:_ src/sim/monsters.js
- **bodies** · Sim runs watched: 80; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 26; the longest overlap: 0.20 s.  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 34 people in view, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 92 people in view, the longest overlap 0.13 s.  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.03 s.  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 1404; slipped through (last resort): 74.  
  _where:_ src/view/crowd.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _where:_ src/sim/banter.js
- **building site** · The Quarter's talk about the building work: 136 lines in 8 situations and every voice (kept private).  
  _where:_ src/view/buildsite.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 267.  
  _where:_ src/view/buildart.js
- **building site** · Sites laid out: 16; builders' jobs 384, poses haul, kneel, mallet, hoist, saw.  
  _where:_ src/view/hallmap.js
- **buildings** · town: 71 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _where:_ src/view/citymap.js tick (openFor)
- **buildings** · saltmere: 242 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _where:_ src/view/citymap.js tick (openFor)
- **camp** · Guild 1: 24 camps and 23 happenings in 10 days.  
  _where:_ src/sim/campnight.js
- **camp** · The forward camp: 12 sleepers counted in the small hours, 51 lines said.  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 8 lines in the quiet nights, 124 in the night's happenings (24 held back for the sleepers).  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 0 night(s), 0 sleeper-ticks in bed.  
  _where:_ src/sim/dungeoncamp.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _where:_ src/sim/collections.js
- **deep seam** · 8 stays in Cinderhold: 4 shifts, 1 breakthroughs (an old tunnel).  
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
- **epic foes** · Epic runs: hidden 5, melt 40, puzzle 28, rime 6, pounce 10, butt 5, dive 2, gust 1, gnash 3, tunnel 2, cavein 1, rot 3, bloom 3, thorns 2, gale 2, whiteout 2.  
  _where:_ tools/epicfoes190.mjs
- **epics** · The pilot paid 154.7 renown an hour of the clock against 124.7 from 2 contracts at Grade VI (124%); 113 game hours, 94 minutes at normal speed.  
  _where:_ src/sim/epic.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _where:_ src/world/catalogue.js
- **follow-ups** · Unlearned skills hidden: 81 heroes read (every calling and path, levels 1, 40, 100).  
  _where:_ src/sim/skills.js
- **follow-ups** · The Company's rows on one page: 400 sheets paged.  
  _where:_ src/view/uiengine.js
- **follow-ups** · A giant's places: 12 floors, 818 pieces at 1.45 times a person's.  
  _where:_ src/world/rules.js GIANT_SCALE
- **follow-ups** · Squads' quests and standing: 48 quests settled, every town's regard as it was.  
  _where:_ src/sim/squadquests.js
- **furniture in use** · Catalogue furniture: 154 used at their work, 12 seats, 10 beds, 87 only looked at (EXEMPT, each with its reason).  
  _where:_ src/world/uses.js
- **furniture in use** · 15617 pieces people use in five towns, the Quarter and a camp; 14125 (90%) with a free side, its user turned to it; 118 kinds; 18042 places a user stands, 0 with the piece drawn over them.  
  _where:_ src/world/uses.js
- **furniture in use** · Stood idle all of a played day (natural, never forced): candles, clothtable, curio_cabinet, cutwheel, dovecote, f_beam, f_bedroll, f_globe, f_maptable, f_orecart, f_stall_b, firepit, haywain, hiderack, hotspring, iforge, mooring, sluicegate, spinwheel, stand, wagon, well.  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 30 of 30 patrons in, 39 in the room; The Grey Heron in Highmoor: 29 of 30 patrons in, 35 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 37 in the room; The Kingsroad Arms in Cinderhold: 30 of 30 patrons in, 39 in the room; The Iron Kettle in Millbrook: 24 of 24 patrons in, 32 in the room.  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 97 of 119 kinds of furniture present were used (22 not); at most 5% of the pieces in sight in use at once (930 looks); 47959 looks at people at their piece, 0 out of reach, 509 off their spot. Kinds used by: staff 83, folk 42, hero 8, sitter 14, watch 1, lamplighter 2, smith 1.  
  _where:_ src/world/uses.js
- **gathering** · 7 places built: 41 gathering places, each at its new size; every service built.  
  _where:_ src/view/citymap.js SVC, GATHER
- **gathering** · 7 places built: 41 gathering places, each at its new size; every service built.  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 2 guilds, 14 days: 61 pieces worn by the player's hand, 33 kept for a hero, 13 wounds tended by field care.  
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
- **gear G2** · Fight affix cues in two contracts: bleed 383, sear 404, link 139, fin 187, skill 168, chill 159, wind 13.  
  _where:_ src/sim/run.js
- **gear G2** · 3 parties set down in the lair after pressing on each decide at once.  
  _where:_ src/sim/run.js pickGoal
- **gear G2** · Close quarters at +20%: +19% damage measured.  
  _where:_ src/sim/run.js fightAffix
- **gear G2** · Far shot at +20%: +20% damage measured.  
  _where:_ src/sim/run.js fightAffix
- **grand** · Grand floors built: 118 at 22 great places (four and six); corridors carved wide 2799; barriers across them 134; chasms with their bridges 95; set pieces 218; rooms of other shapes 1283.  
  _where:_ src/sim/dungeon.js
- **grand** · Grand contracts played: 6, about 77 minutes each.  
  _where:_ src/sim/run.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **guildname** · Seed 4411: renamed on day 7 and played to day 12: 4667 lines in the save (73 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 7 and played to day 12: 3774 lines in the save (79 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _where:_ src/sim/names.js founderFamily
- **gull rock** · Saltmere: 5 sails to Gull Rock in 8 stays (2 rough, the sea cave fought 1, cleared 1, 1 relic leads).  
  _where:_ src/sim/gullrock.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 16.  
  _where:_ src/sim/hall.js
- **hall rooms** · Rooms judged: 45; furnished 11% to 46% (median 29%); wall pieces 287; faults 0.  
  _where:_ src/view/hallrooms.js
- **handbook** · The handbook maps "the party finder", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "finder runs", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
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
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 748 weapons and off-hands, 251 icons, 136 floor sprites.  
  _where:_ tools/art/heroes82.py
- **heroes** · Floor loot over 8 contracts: 146 pieces left by foes, 146 taken from the floor (60 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice.  
  _where:_ src/sim/run.js
- **household** · 2 guilds, 14 days: 12 helpers taken on, 9 pieces bought in person away from the hall, the pack held at most 26 pieces, 0 lost or left behind.  
  _where:_ tools/police/household.mjs
- **how** · 1594 tips say how to get, use or complete their thing (45 only describe); 67 handbook pages, 119 features each with a page; 1630 tips lead to their page.  
  _where:_ src/view/tips.js
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _where:_ tools/police/heroB137.mjs
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 103 buildings to visit checked, each with someone in charge (40 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 103 buildings to visit checked, each with someone in charge (40 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keepers** · 49 keepers' rumours heard in person across the lasting places: 5 dungeons and 12 legends charted, once a stay each.  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 7 bouts in 8 stays, 4 won.  
  _where:_ src/sim/placescenes.js
- **lair** · Floors built: 220; the end a gateway or on a loop 0; rooms beyond it 0.  
  _where:_ src/sim/dungeon.js
- **lair** · Contracts played: 3; floors turned to their end: 15; the end passed first: 0.  
  _where:_ src/sim/run.js
- **language** · Line breaks: 1518 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 25531 lines from 264 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _where:_ src
- **language** · A guild played 8 days (seed 5150): 799 lines in its save read as the player reads them.  
  _where:_ tools/police/sim.mjs player
- **language** · Natural talk: 2616 lines heard (dungeon 1017, road scene 50, camp 173, town 70, hall 55, camp happenings 1251); answers 188 (3 with a topic each side), named 2.9%, stamped 2.3%, stiff 0.4%; repeat 10, long 4, stamp-repeat 3, stamp-heavy 1, feeling-announced 3. By ear: node tools/talkaudit114.mjs --sample=40.  
  _where:_ tools/talkaudit114.mjs
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _where:_ src/view, src/main.js
- **leaving together** · Greywater, the Company: 4 gathered in 5 s, through the entrance by 13 s; Saltmere, the Company: 4 gathered in 17 s, through the entrance by 26 s; Greywater, a rival party: 3 gathered in 7 s, through the entrance by 14 s; the Guild Quarter, the Company: 4 gathered in 15 s, through the entrance by 25 s; a forward camp, one wounded: 4 gathered in 14 s, through the entrance by 33 s; the camp by the road, struck: 4 gathered in 25 s, through the entrance by 47 s.  
  _where:_ src/view/leave.js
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
- **life in the Quarter** · the old seat in ruins (rank F): 8 people; sleep 33%, meals 12%, work 24%, their own time 30%. By group: hero 34/13/14/40, staff 33/12/35/21 (sleep/meals/work/own); on the move (awake) hero 26%, staff 20%. Free time: read 1195, walk 911, pipe 837, chat 801, fire 594, hens 340.  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 7 at table, sat down over 140 minutes; dinner 8 at table, sat down over 165 minutes; supper 7 at table, sat down over 117 minutes; at most 8% of seats taken, at most 100% on the move at once.  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 25 people; sleep 33%, meals 10%, work 32%, their own time 24%. By group: hero 34/11/12/43, staff 34/10/37/19, household 33/9/42/16 (sleep/meals/work/own); on the move (awake) hero 28%, staff 38%, household 49%. Free time: chat 2268, drink 1555, read 1286, pray 1282, game 1192, watch 1094, fire 1036, walk 987, pipe 691.  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: breakfast 14 at table, sat down over 104 minutes; dinner 21 at table, sat down over 155 minutes; supper 19 at table, sat down over 104 minutes; at most 18% of seats taken, at most 84% on the move at once.  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 46 people; sleep 33%, meals 11%, work 34%, their own time 23%. By group: hero 30/10/23/37, staff 34/10/37/19, household 33/12/40/15 (sleep/meals/work/own); on the move (awake) hero 39%, staff 36%, household 58%. Free time: chat 5627, pray 4629, read 3675, walk 3481, game 3394, fire 3208, watch 2864, drink 2596, horses 2559, pipe 2111, fish 1912.  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 12 at table, sat down over 95 minutes; dinner 32 at table, sat down over 171 minutes; supper 24 at table, sat down over 76 minutes; breakfast 14 at table, sat down over 110 minutes; dinner 30 at table, sat down over 166 minutes; supper 24 at table, sat down over 84 minutes; at most 21% of seats taken, at most 95% on the move at once.  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 36 of 37 people spent their own time differently from one day to the next.  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 36 people; sleep 0%, meals 16%, work 61%, their own time 23%. By group: hero 0/15/34/51, staff 0/17/65/18, household 0/16/73/11 (sleep/meals/work/own); on the move (awake) hero 44%, staff 29%, household 55%. Free time: drink 1537, fire 1265, pipe 1226, chat 1160, pray 1146, read 1053, game 724.  
  _where:_ src/view/quarterday.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _where:_ src/sim/run.js LEECH_SOURCES
- **life steal** · Seen in fights: drain (warlock); gear (paladin, warlock, rogue, knight, cleric, mage, ranger); smite (paladin, berserker, rogue, warlock, mage, ranger); blood (berserker); rogue (rogue); the same results with the events off.  
  _where:_ src/sim/run.js
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _where:_ src/view/unitlight.js
- **lighting** · The people-lit-as-a-whole frames were skipped (serve the folder and set PORT to include them).  
  _where:_ tools/unitlight113.cjs
- **loans** · Loans: 2 set out, 4 home.  
  _where:_ src/sim/loans.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, feast 7, rain 7, crypt 7, depths 6, burned 6, hardfight 6, victory 6, bossdoor 6, night 6, camp 6, fog 6, tavern 6, fey 5, snow 5, road 5, sewer 5, dawn 5, hall 5, frostvault 5, forge 5, wreck 5, ruin 5, town 5, frost 4, hardship 4, wealth 4, named 4, ash 4, puzzle 4, wounded 4, lowsupply 4, cult 4, flood 4, elite 4, mine 4, clear 4, drip 3, rival 3, draft 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _where:_ src/sim/mood.js
- **mood** · Two real contracts: 122 conversations told, 40 of them mood exchanges.  
  _where:_ src/sim/talk.js
- **next stop** · 1 guilds, 5 days: the next stop read 1440 times and through 5 contracts; it changed 19 times, never back and forth.  
  _where:_ src/realm.js pickSalt, src/sim/company.js stewardPreview
- **nightcamp** · Contracts played: 4; nights inside: 8 (the summary model 8); happenings: 6, of them fought: 1.  
  _where:_ src/sim/dungeoncamp.js
- **others** · 12 contracts with others forced in: met in 10; the longest anyone stood idle outside a set piece 3 s; endings boss 1, back 5, ahead 4, robbed 2.  
  _where:_ src/sim/others.js
- **peek** · town: panned over 15 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · saltmere: panned over 15 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · millbrook: panned over 15 spots; 3 buildings peeked into, one at a time; homes shut; back walls standing.  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · town: panned over 15 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · saltmere: panned over 15 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · millbrook: panned over 15 spots; 3 buildings peeked into, one at a time; homes shut; back walls standing.  
  _where:_ src/view/citymap.js peekAt, tick
- **peekfade** · saltmere: 6 rooms that something stands before; 4 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **peekfade** · highmoor: 16 rooms that something stands before; 4 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **place first** · Greywater: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 30% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Varrow Mill: 19% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashcombe: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Morrandt: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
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
- **puzzles** · Contracts played: 8; puzzles solved 40, forced 2, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _where:_ src/sim/questkinds.js
- **quests** · 1 guilds, 15 days: 1 pursued (1 in hand in time), 1 haggles, 1 choices answered, 0 quests late, 2 lapsed; the story's step gaps 1 days.  
  _where:_ src/sim/questlog.js
- **quests** · Scenes with a closing: 59; the wall builds from 465 parts.  
  _where:_ src/sim/scene.js
- **quests** · 1 guilds, 15 days: 2 quests tracked, 2 worked; 289 posts on the wall (19.3 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **quests** · Quest dungeons in 1 guilds over 15 days: 4 opened (relic 2, escort 1, rescue 1), 3 done, 2 people home again.  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 8; the aim met in 7.  
  _where:_ src/sim/questrun.js
- **queue** · In the player's hands: queued chapel1, chapel2, forge1, yard1; started chapel1, chapel2, forge1, yard1.  
  _where:_ src/sim/steward.js
- **queue** · The Steward building: queued archive1, chapel1; started archive1, chapel1, barracks1, forge1, tavern1, infirmary1, maproom1, yard1, vault1, barracks2, forge2, armoury1, vault2.  
  _where:_ src/sim/steward.js
- **raids** · 3 guilds, 40 days: 5 raids scouted, 5 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _where:_ src/view/realmmap.js
- **realm map** · Thawmoot: 42 chunks; game:deer 2, game:hare 19, game:heron 20, hedge 935, mill 3, ruin:cairn 2, ruin:chapel 2, ruin:ring 2, ruin:tower 4, ruin:wall 5, wall 377, wattle 15, well 2; open grass by region frostspine 0.3% (was 1.7%), cinder 10.0% (was 12.9%), heartland 3.7% (was 6.9%), vellmarch 4.8% (was 6.6%), gloamfen 0.8% (was 0.8%); placing 72 ms a chunk (71 without).
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _where:_ src/view/realmmap.js
- **renown caps** · Highmoor: 16 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Saltmere: 27 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _where:_ src/sim/pursuits1.js
- **rivals** · 1 guilds, 45 days: 3 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _where:_ src/sim/rivals.js pullTo
- **road scenes** · Road events by staged and fired leg: foot>foot 12, foot>camp 7, coach>coach 4.  
  _where:_ src/sim/events.js
- **rules** · 118 rule lines in CLAUDE.md, 138 ledger entries: 129 held by checks (7 with a gap noted), 1 by eye only, 9 about the work, 1 not built yet.  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-211); add them at release: node tools/savecompat.mjs --make .  
  _where:_ tools/savecorpus/
- **scenefix204** · Road events by how the Company travels, the coach in a scene, the fade and the closing card; words that fit the hand; "on the way" only on the way: checked.  
  _where:_ src/sim/events.js
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **scenes and portraits** · 416 busts painted (52 people, 8 expressions), with blinks, breaths, speech and both facings.  
  _where:_ src/view/bustrig.js
- **seats** · Seats in the registry: 14 kinds.  
  _where:_ src/world/seats.js
- **seats** · In Greywater: 169 seats, 12 people sat down in 30 s (at most 7 at once).  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 512 seats, 90 people sat down in 30 s (at most 52 at once).  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 822 seats, 49 people sat down in 30 s (at most 23 at once).  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 68 seats, 6 people sat down in 30 s (at most 5 at once).  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 96 seats, 13 people sat down in 30 s (at most 13 at once).  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1667; people who sat down: 170; faults: 0.  
  _where:_ src/view/seating.js
- **sheets** · 63 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, rival, games, commission, buildq, lodgings, curios, beyond; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 23 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sheets** · 63 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, rival, games, commission, buildq, lodgings, curios, beyond; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 23 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.31% of a dark view near white (p_interv); 105 foe moves each drawn, warnings red and orange, theirs never gold.  
  _where:_ src/view/spells.js
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _where:_ src/sim/squads.js form
- **straggle** · Contracts watched: 21; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 8 s; regrouped by the last resort: 1.  
  _where:_ src/sim/run.js
- **stride** · dungeons, heroes exploring: 1049 steps at about 2.5 m/s (1.56 tiles a second; run 40% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 15.3 (95th 19.9); the feet at most 5.2 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · dungeons, foes: 59 steps at about 1.6 m/s (0.99 tiles a second; run 5% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 5.8 (95th 19.0); the feet at most 4.3 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · dungeons, beasts and crawlers: 15 steps at about 4.6 m/s (2.90 tiles a second; run 70% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 9.5 (95th 19.2); the feet at most 6.1 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · dungeons, heroes in a fight: 256 steps at about 4.4 m/s (2.74 tiles a second; run 89% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.8 (95th 34.2); the feet at most 6.3 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · road scenes, heroes on the road: 469 steps at about 3.2 m/s (2.00 tiles a second; run 90% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 18.4 (95th 22.1); the feet at most 5.0 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · road scenes, people and foes on the road: 93 steps at about 7.1 m/s (4.45 tiles a second; run 95% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 19.4); the feet at most 5.9 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · a raid, defenders in a raid: 149 steps at about 4.6 m/s (2.89 tiles a second; run 99% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 6.3 (95th 18.8); the feet at most 6.4 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · a raid, raiders: 222 steps at about 3.8 m/s (2.38 tiles a second; run 88% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 18.8); the feet at most 5.7 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · towns, townsfolk: 766 steps at about 2.2 m/s (1.38 tiles a second; run 6% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 21.6 (95th 31.0); the feet at most 4.5 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · towns, animals in town: 300 steps at about 0.9 m/s (0.55 tiles a second; run 34% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.8 (95th 30.9); the feet at most 5.3 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, the Guild Quarter's people: 263 steps at about 2.5 m/s (1.58 tiles a second; run 1% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 27.7 (95th 28.6); the feet at most 4.4 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, animals in the Quarter: 178 steps at about 1.8 m/s (1.12 tiles a second; run 92% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 19.7 (95th 54.4); the feet at most 6.3 px from the hips (99th).  
  _where:_ src/view/rig.js
- **stride** · The stride check could not build the forward camp here (it wants a browser; its walkers go by the same view/steady.js and rig as a town's): document is not defined  
  _where:_ src/view/rig.js
- **stride** · The realm map's walkers at 1.9 map px a second: a foot's drift 2.5 px a step at the 95th centile, 0.31 px for each pixel covered (the old seven frames a second: 4 a step, 3.18 a pixel).  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's walkers at 1.4 map px a second: a foot's drift 2.5 px a step at the 95th centile, 0.3 px for each pixel covered (the old seven frames a second: 4 a step, 4.5 a pixel).  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's riders and mules at 3.6 map px a second: a foot's drift 1 px a step at the 95th centile, 0.25 px for each pixel covered (the old seven frames a second: 1 a step, 0.49 a pixel).  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's riders and mules at 0.84 map px a second: a foot's drift 1 px a step at the 95th centile, 0.24 px for each pixel covered (the old seven frames a second: 2 a step, 3.65 a pixel).  
  _where:_ src/view/realmmap.js
- **stride** · a townsperson (1.4 tiles a second): walks, 0.35 tiles a step (8 px across the screen), 4.0 steps a second, the feet up to 4.4 px either side.  
  _where:_ src/view/rigdata.js
- **stride** · a hero exploring (1.9): runs, 0.60 tiles a step (13 px across the screen), 3.3 steps a second, the feet up to 4.8 px either side.  
  _where:_ src/view/rigdata.js
- **stride** · a hero in a fight (2.8): runs, 0.67 tiles a step (15 px across the screen), 4.3 steps a second, the feet up to 5.4 px either side.  
  _where:_ src/view/rigdata.js
- **stride** · a slow stroll (0.6): walks, 0.27 tiles a step (6 px across the screen), 2.3 steps a second, the feet up to 3.3 px either side.  
  _where:_ src/view/rigdata.js
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _where:_ src/sim/trip.js bigOf
- **swap** · Changes to the extra seats played in 13 situations, no breaks. hall (at the hall): Ysolde Marr with the Company after 1 h, Pell Ashdown away from it after 1 h and home after 1 h; town (resting in saltmere): Ysolde Marr with the Company after 80 h, Pell Ashdown away from it after 80 h and home after 95 h; sitecamp (camped at catacombs): Ysolde Marr with the Company after 6 h, Pell Ashdown away from it after 6 h and home after 11 h; delve (inside a dungeon): Ysolde Marr with the Company after 24 h, Pell Ashdown away from it after 47 h and home after never; road (on the road): Ysolde Marr with the Company after 47 h, Pell Ashdown away from it after 47 h and home after 88 h; carried (with the one leaving carried wounded): Ysolde Marr with the Company after 25 h, Pell Ashdown away from it after 19 h and home after 19 h; healers (with the one leaving away with the healers): Ysolde Marr with the Company after 7 h, Pell Ashdown away from it after 1 h and home after 57 h; onsquad (with Corwen Lisle out on a squad's contract): Corwen Lisle with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 11 h; camp (at the forward camp highmoor): Ysolde Marr with the Company after 25 h, Pell Ashdown away from it after 25 h and home after 47 h; twice (camped at catacombs): Garran Holt with the Company after 12 h, Pell Ashdown away from it after 12 h and home after 14 h; add (added resting in saltmere): Ysolde Marr with the Company after 79 h, nobody leaving; empty (emptied resting in saltmere): nobody new, Pell Ashdown away from it after 1 h and home after 33 h; six (camped at catacombs): Ysolde Marr with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 14 h.  
  _where:_ tools/police/swap.mjs
- **swap** · Contracts with five and six (the larger dungeons where they grow) finish, every line names only who is there.  
  _where:_ tools/police/swap.mjs
- **tactics** · Line-ups 8 at Grades 5: 593 plans, 88% of blows on the called foe, 2% of rethinks leave a living focus, longest fight 27 s; foe archers at the back line 0% (I, II) and 32% (V up), brutes at the front 100%; 8 line-ups planned for, 17 paths.  
  _where:_ src/sim/tactics.js
- **tactics** · Several parties: 17956 ally-ticks teamed up, 533 foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally 4.1% of 12636 shooting ticks; a rival's brawl fought; 10 road fights, 207 plans; 2 raids planned for.  
  _where:_ src/sim/tactics.js
- **tactics** · The ground: 4 line-ups at Grades 3, 5, Careful with Hold the doorways and Steady, 380 fights: 1 pulls and 37 passages held (3 line-ups), 368 s held, 3 regroups (joined); a friend standing in the firing lane 8.1%, the back line in cover 50.7%, the cleric 3.3 paces from the tank; foes: 1115 ticks screened, 8272 ticks hanging back, 42 flights.  
  _where:_ src/sim/tactics.js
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
- **talk147** · cleric (the newcomers in their first weeks): dungeon talk Brann 29%, Wren 22%, Odrin 18%, Brynja 13%, Mirela 17%; chatter Brann 14%, Wren 19%, Odrin 19%, Brynja 20%, Mirela 28%; newcomer lines 14 in the dungeon, 47 in the views; group exchanges 1 in the dungeon, 5 in the views.  
  _where:_ src/sim/talk.js
- **tenants and tales (iq-m5-188)** · New tenants in 24% of 3720 resettlings worked out.  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _where:_ src/sim/tales.js
- **tenants travel, tales settle (iq-m5-188)** · 0 sites held or sought by new tenants, 12 tales told, 7 settled, in the guilds played.  
  _where:_ src/sim/refill.js
- **tolls** · 15 toll scenes where the Company would not or could not pay: it turned back every time. On the road, 10 of 10 went round (3 by another road, 7 by a track round the chain), 0 to 3.7 hours more, and 10 reached where they were going.  
  _where:_ src/sim/trip.js tollRound, src/sim/scene.js toll, src/sim/run.js leave
- **tooltips** · 1639 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **town life** · 164 performances for 162 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js
- **town life** · Flicker in towns over 45.7 person-minutes (Greywater's square by day 54 people; Highmoor's market at noon 90 people; the Drowned Lantern at night 63 people): order 0.42, facing 0.5, pose 0.9, jitter 13.61 a person-minute.  
  _where:_ src/view/steady.js
- **town life** · Greywater: 19 staff with hours; at work while open 99%, closed up and gone by half an hour after closing 100%, gone at two 100%; 10 buildings shut at two, every light out.  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 100%, gone at two 100%; 42 buildings shut at two, every light out.  
  _where:_ src/view/perform.js
- **town life** · 40 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 81% of the time.  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 77% of the time.  
  _where:_ src/view/perform.js
- **town life** · 22 businesses played in towns: the business, then the rest of the stint spread over what is done there.  
  _where:_ src/view/perform.js
- **treasury** · the player's hand, seed 6100, 30 days: spent works 17,522, rebuild 4,055, chapter 49,587, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 77,367, monument 96,375, wings 81,840, estates 61,850, livery 21,555, trainer 6,736, squire 720, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 30 days: spent works 28,297, rebuild 9,727, chapter 48,856, games 34,154, village 525,426, roads 46,958, monument 90,266, wings 169,467, estates 239,502, livery 94,308; works 3 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 30 days: spent commission 122,565, auction 133,724, trainer 37,118, squire 2,558, scholars 47,503; works 0 finished; chapter houses 0; commissions done 3; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 30 days: spent auction 26,945, crusade 8,484, ventures 31,524; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 8,484 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 40 days with a relic lot every week: the Steward bid on 2 (seasons 2), won 1.  
  _where:_ src/sim/auction.js stewardRelicBid
- **ui** · The decision cards' buttons were not pressed (serve the folder and set PORT to include it).  
  _where:_ tools/cardpress113.cjs
- **waits** · What waits: 8 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes); 6 brought about and dealt with; each dot cleared.  
  _where:_ src/view/waits.js
- **walk** · Walking watched: 73.5 min; bunched 5.2%, lockstep 0.3%, crossings 0.18 a minute, starting or stopping together 22.2%.  
  _where:_ src/sim/run.js
- **wear** · 2 guilds, 12 days, hard wear laid on: 21 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 4 picks of a contract while worn.  
  _where:_ tools/police/wear92.mjs
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 315836 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _where:_ src/view/wxmix.js
- **weather** · The frame-by-frame weather check was skipped (serve the folder and set PORT to include it).  
  _where:_ tools/weathershots94.cjs
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 311168 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _where:_ src/view/wxmix.js
- **weather** · The frame-by-frame weather check was skipped (serve the folder and set PORT to include it).  
  _where:_ tools/weathershots94.cjs
- **white-out** · No game server on port 8765: the white-out frames were not watched (tools/washout116.cjs).  
  _where:_ tools/washout116.cjs
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _where:_ view/buildart.js GRAND
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40 (band 0.37 to 0.45).  
  _where:_ src/gfx/tabletop.js
- **world** · Dungeon dressing (view only): 30 floors, 95 flat pieces and 1.9 standing a floor.  
  _where:_ src/view/dundress.js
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
- **world** · Checked 90 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (18% of the ground taken), 8 towns (17% of the ground taken).  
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
- **world** · Places grow: 5 places built with every building heroes use; 19 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 140003 drop pixels drawn, none over a room's inside.  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 ().  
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
- **world** · Checked 90 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (18% of the ground taken), 8 towns (17% of the ground taken).  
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
- **world** · Places grow: 5 places built with every building heroes use; 19 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 123493 drop pixels drawn, none over a room's inside.  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 ().  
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

## Proposals (the advisor)

- **camps** · No forward camp was asked for or set up in 30 days without a player: the Company seldom stays far from the hall that early.  
  _where:_ 1 guilds, 30 days, no player input  
  _fix:_ Measured, not a problem: camps are a mid-game tool. A first-visit tip in a far city could tell the player they exist.
- **crossings** · The ferry: a ferryman's hut by the west landing with a bell on a post to call him over, and a lantern on the rope post for the evening crossings.  
  _where:_ src/sim/scene.js
- **crossings** · The ford: a depth post beside the stones (marked in notches, the flood's line on it), and a wayside cross on the far bank where travellers give thanks.  
  _where:_ src/sim/scene.js
- **crossings** · The washed-out bridge: carpenters at work on the stub when the Company comes back that way a week later, then a new span (a road works record like the town works).  
  _where:_ src/sim/scene.js
- **crossings** · The gullrock map has water (1016 cells) but few reeds (0.0): reed beds, ducks on the water and a heron on the bank.  
  _where:_ src/sim/scene.js
- **crossings** · Boats on the realm map's rivers at the scene's crossing: the same ferry drawn at the map's own ferry when the Company is there (src/world/crossings.js), so the map and the scene agree.  
  _where:_ src/sim/scene.js
- **crossings** · The ferry: a ferryman's hut by the west landing with a bell on a post to call him over, and a lantern on the rope post for the evening crossings.  
  _where:_ src/sim/scene.js
- **crossings** · The ford: a depth post beside the stones (marked in notches, the flood's line on it), and a wayside cross on the far bank where travellers give thanks.  
  _where:_ src/sim/scene.js
- **crossings** · The washed-out bridge: carpenters at work on the stub when the Company comes back that way a week later, then a new span (a road works record like the town works).  
  _where:_ src/sim/scene.js
- **crossings** · The gullrock map has water (1016 cells) but few reeds (0.0): reed beds, ducks on the water and a heron on the bank.  
  _where:_ src/sim/scene.js
- **crossings** · Boats on the realm map's rivers at the scene's crossing: the same ferry drawn at the map's own ferry when the Company is there (src/world/crossings.js), so the map and the scene agree.  
  _where:_ src/sim/scene.js
- **difficulty** · The whole party went down 1 times in 21 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 44 of 77 road and street events never happened in 30 guild-days: ambush, master, book, shelter, mud, wolves, wisps, deserters, pilgrims, hanged, shoe, ford….  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **world** · 84 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, f_bonepile, f_orepile, f_cityflag, f_cookfire, shrine, bollard, pitprop, tollchain, weddingarch, minehead, clamp, barrowmound, boatshed, reeds, ferryboat, gullsmack, seal, wreck, seacave, hermitcell, bellframe, stormhut, shieling, treehall, ropebridge, chainpath, walkway, minepillar, lampniche, oreboat, bellows, lanternpost, cairn, gianttree, larch, krummholz, juniper, meadow, scree, drift, windcrust, fern, foxglove, serac, crevasse, cornice, icefall, buttress, nurselog, waterfall, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, cagewagon, stagewagon, cattlepen, sluicegate, reedstack, bed, cot, bedroll, couch, leanto, litter, packmule, overhang, delvemouth, quench, blockpile, timberstack, slatestack, mortarboard, limetub, framestack, ginpole, sawhorse, setline. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

