# Audit & Logic Policing Engine: report

Build `iq-m5-067j`, 2026-11-02 00:53 UTC, 70 s. Layers: sim.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 38 notes · 0 proposals (what to build or change next).

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 4 forward camps, 35 couriers and walkers home, couriers and camps 2.3% of income.  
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
- **deep seam** · 16 stays in Cinderhold: 12 shifts, 4 breakthroughs (a breach, an old tunnel, an old tunnel, an ore pocket).  
  _where:_ src/sim/placescenes.js
- **gear** · 3 guilds, 24 days: 147 pieces worn by the player's hand, 73 kept for a hero, 23 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **guildname** · Seed 4411: renamed on day 14 and played to day 24: 4423 lines in the save (67 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 14 and played to day 24: 4401 lines in the save (71 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _where:_ src/sim/names.js founderFamily
- **household** · 4 guilds, 30 days: 51 helpers taken on, 14 pieces bought in person away from the hall, the pack held at most 26 pieces, 18 lost or left behind.  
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
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _where:_ src/sim/placescenes.js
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
- **quests** · 2 guilds, 30 days: 4 quests tracked, 4 worked; 1086 posts on the wall (18.1 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 12 opened (rescue 3, escort 3, relic 2, lair 4), 8 done, 6 people home again.  
  _where:_ src/sim/questdungeons.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,202, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,053, monument 96,375, wings 83,046, estates 62,496, livery 21,555, trainer 6,736, squire 1,100, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 25,840, rebuild 32,152, chapter 92,845, games 34,154, village 525,426, roads 64,649, monument 53,890, wings 171,899, estates 242,468, livery 94,308; works 9 finished; chapter houses 2; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 33.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 183,734, auction 230,970, trainer 44,457, wish 12,125, squire 4,432, scholars 77,601; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 12,460, ventures 33,626; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 12,460 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031

