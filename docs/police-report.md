# Audit & Logic Policing Engine: report

Build `iq-m5-066`, 2026-11-01 03:56 UTC, 447 s. Layers: sim, live.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 41 notes · 0 proposals (what to build or change next).

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 3 forward camps, 31 couriers and walkers home, couriers and camps 1.5% of income.  
  _where:_ tools/police/bases.mjs
- **batch two** · 10 long stays in Greywater (about 50 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _where:_ src/sim/life.js
- **batch two** · 10 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 10 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 10 long stays in each lasting place: courtday 28, launch 11, anviltrial 3, saga 3, stiltraces 18, regatta 0, barrowwatch 34, colt 10, wisps 33, clamp 34, flock 25, lifeboat 16; renown over all those stays, by place: town 82, highmoor 316, saltmere 45, cinderhold 20, hrimgard 147, reedmarsh 20, millbrook 96, thornby 194, fenwick 58, ashby 96, coldwater 306, gullhaven 309.  
  _where:_ src/sim/pastimes.js
- **deep seam** · 16 stays in Cinderhold: 10 shifts, 3 breakthroughs (a breach, an old tunnel, an ore pocket).  
  _where:_ src/sim/placescenes.js
- **dialogue** · A cleric's line is 81 letters long for a bubble: "Bless that Bone-charm Quiver, Corwin. And the one who wears ..." (seen 3 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: no founders
- **dialogue** · A ranger's line is 98 letters long for a bubble: "Is that the Helm of Hollowmere? Gerrit, I take back everythi..." (seen 3 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: two knights
- **dialogue** · A mage's line is 84 letters long for a bubble: "I have read about the Gauntlets of Hollowmere. I did not exp..." (seen 2 times)  
  _where:_ contract at Ashfen Barrows (grade 3), party: founders
- **gear** · 3 guilds, 24 days: 152 pieces worn by the player's hand, 66 kept for a hero, 34 wounds tended by field care.  
  _where:_ tools/police/gearcare.mjs
- **household** · 4 guilds, 30 days: 48 helpers taken on, 17 pieces bought in person away from the hall, the pack held at most 27 pieces, 11 lost or left behind.  
  _where:_ tools/police/household.mjs
- **kings lists** · Highmoor: 12 bouts in 16 stays, 9 won.  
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
- **place first** · Greywater: 23% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 26% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 20% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 27% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 19% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 25% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 32% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 29% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 28% of a stay on its own things.  
  _where:_ tools/lifetest.mjs
- **puzzles** · Contracts played: 24; puzzles solved 93, forced 5, left for the long way round 0 (last floors).  
  _where:_ src/sim/run.js
- **quests** · 2 guilds, 30 days: 5 quests tracked, 5 worked; 1068 posts on the wall (17.8 a day).  
  _where:_ src/sim/questlog.js
- **quests** · Quest dungeons in 2 guilds over 35 days: 9 opened (escort 2, rescue 3, lair 4), 5 done, 5 people home again.  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 32; the aim met in 29.  
  _where:_ src/sim/questrun.js
- **straggle** · Contracts watched: 40; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 6 s; regrouped by the last resort: 0.  
  _where:_ src/sim/run.js
- **treasury** · the player's hand, seed 6100, 45 days: spent works 17,522, rebuild 4,055, chapter 51,542, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 78,204, monument 96,375, wings 83,314, estates 62,632, livery 21,555, trainer 6,736, squire 1,180, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 45 days: spent works 33,121, rebuild 16,215, chapter 50,548, games 34,151, village 525,426, roads 79,034, monument 53,890, wings 172,371, estates 242,646, livery 94,308; works 6 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 20.  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 45 days: spent commission 183,165, scar 5,927, auction 165,933, trainer 29,638, squire 4,304, scholars 81,912; works 0 finished; chapter houses 0; commissions done 6; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 45 days: spent crusade 11,886, ventures 33,626; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 11,886 paid; renown from the Treasury 0.  
  _where:_ the Steward by the Save Purse, seed 9031

