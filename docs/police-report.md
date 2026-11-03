# Audit & Logic Policing Engine: report

Build `iq-m5-088`, 2026-11-03 08:43 UTC, 143 s. Layers: static, data.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 45 notes · 0 proposals (what to build or change next).

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 10 forward camps, 60 couriers and walkers home, couriers and camps 2.9% of income.  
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
- **batch two** · Played 10 long stays in each lasting place: courtday 27, launch 10, anviltrial 1, saga 4, stiltraces 17, regatta 0, barrowwatch 41, colt 10, wisps 36, clamp 30, flock 23, lifeboat 14; renown over all those stays, by place: town 96, highmoor 416, saltmere 119, cinderhold 32, hrimgard 138, reedmarsh 20, millbrook 88, thornby 199, fenwick 69, ashby 87, coldwater 285, gullhaven 249.  
  _where:_ src/sim/pastimes.js
- **bestiary** · 18 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _where:_ src/sim/monsters.js
- **bodies** · Sim runs watched: 87; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 1; squeezed past a friend: 127; the longest overlap: 0.35 s.  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 23 people in view, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 129 people in view, the longest overlap 0.43 s.  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.03 s.  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 2811; slipped through (last resort): 73.  
  _where:_ src/view/crowd.js
- **brynja** · Brynja has 594 lines of her own (152 conversations with her part); the founders can still cast 597 of the older conversations.  
  _where:_ src/sim/banter.js
- **deep seam** · 16 stays in Cinderhold: 12 shifts, 4 breakthroughs (a breach, an old tunnel, an old tunnel, an ore pocket).  
  _where:_ src/sim/placescenes.js
- **dialogue** · A ranger's line is 91 letters long for a bubble: "Is that the Carved Die of the Pale Watch? Halvard, I take ba..." (seen 2 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A mage's line is 82 letters long for a bubble: "I have read about the Bracers of Hollowmere. I did not expec..." (seen 8 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **dialogue** · A cleric's line is 82 letters long for a bubble: "Somebody hid that hoping we would not come. We came. Well do..." (seen 6 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **gear** · 3 guilds, 24 days: 163 pieces worn by the player's hand, 89 kept for a hero, 18 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 4463 lines in the save (64 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 4615 lines in the save (81 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _where:_ src/sim/names.js founderFamily
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 15.  
  _where:_ src/sim/hall.js
- **hall rooms** · Rooms judged: 45; furnished 11% to 46% (median 29%); wall pieces 287; faults 0.  
  _where:_ src/view/hallrooms.js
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
- **handbook** · The handbook maps "the purpose of a visit", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **how** · 1159 tips say how to get, use or complete their thing (42 only describe); 53 handbook pages, 118 features each with a page; 1192 tips lead to their page.  
  _where:_ src/view/tips.js
- **kings lists** · Highmoor: 12 bouts in 16 stays, 7 won.  
  _where:_ src/sim/placescenes.js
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
- **life steal** · Seen in fights: drain (warlock); rogue (rogue); blood (berserker); smite (paladin, rogue, berserker, warlock, mage, ranger); gear (rogue, paladin, cleric, mage, knight); the same results with the events off.  
  _where:_ src/sim/run.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **long road** · rank E on day 12 (0 real days), rank D on day 120 (2 real days), lv20 on day 129 (3 real days), rank C on day 375 (8 real days), lv40 on day 446 (9 real days), rank B on day 898 (18 real days), lv60 on day 1164 (23 real days); at day 1500: rank B, renown 129,834, top level 64, gold 412,722.  
  _where:_ seed 4100, 1500 days, no player input
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, rain 7, feast 7, crypt 7, depths 6, tavern 6, burned 6, hardfight 6, night 6, fog 6, bossdoor 6, camp 6, victory 6, road 5, town 5, sewer 5, wreck 5, dawn 5, ruin 5, hall 5, snow 5, frostvault 5, forge 5, fey 5, flood 4, wealth 4, mine 4, wounded 4, ash 4, puzzle 4, elite 4, lowsupply 4, clear 4, cult 4, hardship 4, frost 4, named 4, draft 3, drip 3, rival 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _where:_ src/sim/mood.js
- **mood** · Two real contracts: 106 conversations told, 30 of them mood exchanges.  
  _where:_ src/sim/talk.js
- **place first** · Greywater: 24% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 30% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 22% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 18% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 31% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **quests** · Scenes with a closing: 59; the wall builds from 412 parts.  
  _where:_ src/sim/scene.js
- **quests** · 2 guilds, 30 days: 5 quests tracked, 5 worked; 1116 posts on the wall (18.6 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **seats** · Seats in the registry: 13 kinds.  
  _where:_ src/world/seats.js
- **seats** · In Greywater: 93 seats, 19 people sat down in 60 s (at most 12 at once).  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 245 seats, 92 people sat down in 60 s (at most 37 at once).  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 540 seats, 51 people sat down in 60 s (at most 17 at once).  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 45 seats, 7 people sat down in 60 s (at most 5 at once).  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 81 seats, 2 people sat down in 60 s (at most 2 at once).  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1004; people who sat down: 171; faults: 0.  
  _where:_ src/view/seating.js
- **straggle** · Contracts watched: 40; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 5 s; regrouped by the last resort: 11.  
  _where:_ src/sim/run.js
- **text** · Double space in "fff obo  fff"  
  _where:_ src/view/skillart2.js:16
- **text** · Double space in "eee  eee eee"  
  _where:_ src/view/skillart2.js:31
- **tooltips** · 1201 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **town life** · 127 performances for 125 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js

## Proposals (the advisor)

- **camps** · No forward camp was asked for or set up in 60 days without a player: the Company seldom stays far from the hall that early.  
  _where:_ 2 guilds, 60 days, no player input  
  _fix:_ Measured, not a problem: camps are a mid-game tool. A first-visit tip in a far city could tell the player they exist.
- **events** · 18 of 77 road and street events never happened in 180 guild-days: bear, defiled, shadow, waylay, urchin, footman, admirer, bout, horse, heckle, ring, eel….  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **world** · 25 catalogued things were never placed in any sampled scene, town, hall or floor: f_fence_u, f_fountain, shrine, lamp, washline, bollard, hotspring, pitprop, bellframe, hiderack, kiln, stack, strongtower, castpit, shipgoods, ropebay, tanvat, anchor, firepit, bed, cot, bedroll, couch, quench, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js
- **world** · The Pell caravan (camp): 20% of its open ground has nothing within three cells (429 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _where:_ src/world/rules.js
- **world** · Rook's Fair (fair): 14% of its open ground has nothing within three cells (279 cells). The rules could give it life there: a grove, a pasture with a haystack, a shrine by the road.  
  _where:_ src/world/rules.js

