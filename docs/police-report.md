# Audit & Logic Policing Engine: report

Build `iq-m5-082`, 2026-11-03 06:00 UTC, 4784 s. Layers: sim, live.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 60 notes · 0 proposals (what to build or change next).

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
- **bodies** · Sim runs watched: 87; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 0; squeezed past a friend: 101; the longest overlap: 0.45 s.  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 21 people in view, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 129 people in view, the longest overlap 0.47 s.  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 2756; slipped through (last resort): 61.  
  _where:_ src/view/crowd.js
- **deep seam** · 16 stays in Cinderhold: 12 shifts, 4 breakthroughs (a breach, an old tunnel, an old tunnel, an ore pocket).  
  _where:_ src/sim/placescenes.js
- **dialogue** · A mage's line is 93 letters long for a bubble: "Writing in places like this is either a warning or a curse. ..." (seen 5 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: no founders
- **dialogue** · A ranger's line is 81 letters long for a bubble: "Is that the Wall of Saint Orra? Halvard, I take back everyth..." (seen 3 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A cleric's line is 84 letters long for a bubble: "Right, then. Strap that Grave-iron Shield down tight, Brann...." (seen 5 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **gear** · 3 guilds, 24 days: 163 pieces worn by the player's hand, 89 kept for a hero, 18 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 4450 lines in the save (64 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 4600 lines in the save (81 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _where:_ src/sim/names.js founderFamily
- **hall rooms** · Rooms judged: 45; furnished 11% to 46% (median 29%); wall pieces 287; faults 0.  
  _where:_ src/view/hallrooms.js
- **heroes** · Floor loot over 16 contracts: 220 pieces left by foes, 220 taken from the floor (84 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice.  
  _where:_ src/sim/run.js
- **household** · 4 guilds, 30 days: 49 helpers taken on, 17 pieces bought in person away from the hall, the pack held at most 26 pieces, 1 lost or left behind.  
  _where:_ tools/police/household.mjs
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
- **life steal** · Seen in fights: drain (warlock); rogue (rogue); blood (berserker); smite (berserker, paladin, warlock, rogue, mage, ranger); gear (warlock, rogue, mage, cleric, knight, paladin, ranger); the same results with the events off.  
  _where:_ src/sim/run.js
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
- **mood** · Two real contracts: 121 conversations told, 29 of them mood exchanges.  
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
- **puzzles** · Contracts played: 24; puzzles solved 109, forced 8, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · 2 guilds, 30 days: 5 quests tracked, 5 worked; 1116 posts on the wall (18.6 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 12 opened (escort 3, rescue 4, lair 4, relic 1), 8 done, 7 people home again.  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 32; the aim met in 26.  
  _where:_ src/sim/questrun.js
- **seats** · In Greywater: 93 seats, 16 people sat down in 60 s (at most 8 at once).  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 245 seats, 82 people sat down in 60 s (at most 31 at once).  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 540 seats, 59 people sat down in 60 s (at most 21 at once).  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 45 seats, 9 people sat down in 60 s (at most 6 at once).  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 81 seats, 2 people sat down in 60 s (at most 2 at once).  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1004; people who sat down: 168; faults: 0.  
  _where:_ src/view/seating.js
- **straggle** · Contracts watched: 40; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 20 s; regrouped by the last resort: 9.  
  _where:_ src/sim/run.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,117, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,052, monument 96,375, wings 83,046, estates 62,462, livery 21,555, trainer 6,736, squire 1,080, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 49,594, rebuild 13,665, chapter 92,918, games 34,156, village 525,426, roads 61,941, monument 79,386, wings 172,745, estates 242,758, livery 94,308; works 9 finished; chapter houses 2; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 184,020, auction 247,436, trainer 43,110, wish 13,742, squire 4,156, scholars 100,235; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 11,312, ventures 31,524; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 11,312 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031
- **walk** · Walking watched: 357.0 min; bunched 9.2%, lockstep 1.1%, crossings 0.17 a minute, starting or stopping together 22.3%.  
  _where:_ src/sim/run.js

