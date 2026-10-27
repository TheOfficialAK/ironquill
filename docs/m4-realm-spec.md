# Ironquill M4 Realm: spec (27 Oct 2026)

Alastair approved the M4 scope on 27 Oct and asked for parts 1–3 to be fleshed out and kept hard to cap. Numbers marked *(tune)* are starting values that the balance harness will adjust.

## 1. Levels, grades and renown

### Levels
- **Curve:** XP to the next level = 100 × L^1.9 × 1.035^L (from the plan). Level 10 needs about 11,000 XP, level 50 about 950,000 and level 99 about 18.7 million.
- **Where XP comes from:** kills (normal 1, elite 4, lieutenant 25, final boss 60), each floor cleared (10), rooms explored (0.5 each), caches found (3) and a win bonus. Everyone in the party shares it. A hero who goes down keeps 60%.
- **Pace** *(tune)*: an at-level party needs about 2 + 0.9L + 0.012L² three-floor contracts per level. With the guild running around the clock (the game runs while you're away):

  | Level | Real time, roughly |
  |---|---|
  | 10 (Grade II) | 2 days |
  | 20 | 8 days |
  | 40 | 5 weeks |
  | 70 | 5 months |
  | 100 | about a year |

  After 100 come the endless Ascension ranks (later milestone).
- **Level gap:**
  - Heroes more than 2 levels above a dungeon lose 12% of the XP per extra level, down to 10%.
  - Heroes 10 or more levels below the guild's best get 50% more XP (the plan's catch-up rule).
- **Training at home:** the Training Yard gives heroes at home 2/4/6% of a contract's XP per in-game day (by tier), on top of the acumen it already gives.
- **Level shapes the fight:** each level a hero stands above or below the dungeon's level changes their health, damage and healing by 2%, within 55% to 135%.
  - Bosses still match gear (the playbook rule), but they do not match level. Outlevelling a dungeon really does make it safer.
- **Milestones every 10 levels:** the hero picks a perk from three that fit their traits, so the hero decides, not you. Examples:
  - Iron Hide (+6% health);
  - Keen (+1 perception);
  - Second Wind (potions +15%);
  - Steady Hands (+5% crit);
  - Devoted (+6% healing).

  Perks stack and show on the hero sheet. A level-up shows a banner in the dungeon, and the hero celebrates at the hall.

### Item power
- **Curve:** item power at level L = 720 × 1.025^(L − 90). Every level is 2.5% more power. Grade VIII matches today's tuning exactly.

  | Grade | Dungeon levels | Item power |
  |---|---|---|
  | I | 1–10 | 80–100 |
  | II | 10–20 | 100–130 |
  | III | 20–30 | 130–165 |
  | IV | 30–40 | 165–210 |
  | V | 40–55 | 210–300 |
  | VI | 55–70 | 300–440 |
  | VII | 70–85 | 440–635 |
  | VIII | 85–100 | 635–920 |
  | Mythic | 100+ | keeps rising 2.5% a level |

- **Equip limit:** a hero can wear gear up to the power of their level + 5.
- **Numbers on screen** (health, damage, healing) grow with level, so a level-80 knight hits for hundreds where a level-1 hits for single figures. The fight's balance is unchanged by this; it is the size of the numbers.
- **Gold found** grows with the dungeon's level, as item power does.

### Grades

| Grade | Floors | Final boss | Deathmark | Best drop | Rank needed | Map Room tier |
|---|---|---|---|---|---|---|
| I | 1 | Gravecaller | no | Rare | F | none |
| II | 2 | Ashen Sentinel | no | Epic | E | none |
| III | 3 | Bone Warden | yes | Epic | D | 1 |
| IV | 3 | Bone Warden | yes | Legendary | C | 1 |
| V | 4 | Bone Warden | yes | Legendary | B | 2 |
| VI | 4 | Bone Warden | yes | Legendary | A | 2 |
| VII | 5 | Bone Warden | yes | Ancestral | S | 3 |
| VIII | 5 | Bone Warden | yes | Ancestral | S | 3 |

- Floors above the last are guarded by lieutenants, alternating the Gravecaller and the Sentinel.
- Kingsbane drops only from the Warden at Grade VII and up.
- Deathmark battles start at Grade III.

### Renown and guild rank
- **Renown comes from:**
  - winning a contract (5 × grade²);
  - a first clear of a site (×3);
  - each lieutenant (2 × grade);
  - a flawless boss (+50%).
- **Retreats and losses** give a little renown for the attempt.
- **Ranks** F → E → D → C → B → A → S at 0 / 150 / 2,500 / 15,000 / 60,000 / 200,000 / 600,000 renown *(tune)*.
- **The proving clear:** ranking up also needs a clear of the hardest site of the current grade, so the guild must earn each grade, not just grind into it.

## 2. The realm map: Vellmarch

### Geography
A hand-laid region painted in the game's pixel style: farmland and the river Grey around Greywater town in the south, then the Ashfen woods, the Gloamfen marsh, the Cinder hills, and the Ashgate peaks along the north edge. Grades rise the further north a site lies.

| Grade | Sites (dungeon level) |
|---|---|
| I | Miller's Barrow (1), Sexton's Cellar (4), Hollow Oak Tomb (8) |
| II | Greywater Catacombs (11), Drowned Bell Crypt (15), Thornfield Ossuary (19) |
| III | Ashfen Barrows (21), The Pale Watch (25), Gallows Hill Vault (29) |
| IV | Low Kings' Rest (31), Saint Orra's Reliquary (35), Cinderfield Mausoleum (39) |
| V | The Quiet Bells (42), Gloamfen Necropolis (47), Sixth Dawn Sepulchre (53) |
| VI | Hollowmere Deep (57), The Sunless Abbey (63), Tallow-gold Vaults (68) |
| VII | The Ashen Court (72), Kingsgrave (78), The Long Stair (84) |
| VIII | Crypt of Ash (88), Oswin's Tomb (94), The Ashgate Approach (99) |

### How sites change over time
- **Unknown → rumoured → charted:**
  - rumours come from cleared sites, the tavern and road travellers;
  - the Map Room charts everything within its range.
- **Cleared:**
  - the guild's banner flies over it, and it stays quiet for 2–4 days;
  - then it stirs and fills back up.
- **Left alone:** a site the guild ignores for a long time grows (+1 to +3 levels, richer loot) and its marker darkens.
- **Each site has its own seed,** so its floors are new on every visit.

### Travel
- **Distance:** roads join the town to every site. Travel takes in-game hours (1 in-game hour is 50 real seconds at 1x): 1–3 hours to Grade I sites, 8–12 hours to Grade VIII.
- **Weather** (clear, rain, fog, storm) changes each in-game day. Rain and storms slow travel, and fog hides the road.
- **Road events** are seeded and change the game:
  - **Ambush:** bandits or ghouls; the party arrives a little hurt, and a hero may take a light wound.
  - **Wayside shrine:** moods lift.
  - **Pedlar:** the party buys supplies with the gold it carries.
  - **Lost traveller:** renown and a rumour.
  - **Washed-out bridge:** a detour of 1–2 hours.
  - **A rival party passing by:** cosmetic until M5.
- **The day:** the party walks out, runs the dungeon, walks home, rests by the Charter's Care dial, and the Steward picks the next contract.

### The Steward's pick
- **Temperament sets how hard a contract the Steward takes:**
  - Bold: up to 2 levels above the party's average;
  - Steady: at the party's level;
  - Careful: 2 levels below.
- **Among the sites it may take,** it prefers, in order:
  1. sites that serve an accepted hall objective;
  2. first clears;
  3. sites that have stirred again;
  4. the best XP and gold for the trip.
- **It never takes:**
  - a grade above the guild's rank;
  - a site outside the Map Room's range;
  - a Deathmark the Charter forbids.

### What moves on the map
- **The world:**
  - the day–night tint follows the hall clock;
  - drifting clouds and their shadows, rain or fog by weather;
  - the river shimmering;
  - smoke from Greywater's chimneys;
  - birds over the woods;
  - lights in town windows at night.
- **The guild:**
  - the party walks the road under the guild banner, with a dust trail;
  - an event bubble pops up when something happens on the road.
- **Other people:**
  - merchants' carts, pilgrims and town patrols travel the roads;
  - other adventuring parties come and go from sites (cosmetic until M5).
- **Site markers:**
  - a grade stamp, plus a skull where a Deathmark waits;
  - the guild banner once a site is cleared, and a red pulse when it stirs.
- **Tapping a site** opens its card: grade, level, floors, boss, last visit, rumours, travel time, and whether the Steward would take it and why.

## 3. Greywater (town): spec now, built next session
- **The square:**
  - an isometric scene like the hall, outdoors, with cobbles, timber houses, a well and market stalls;
  - townsfolk on daily routines: market by day, the tavern at night, lamps lit at dusk, and shutters closed in a storm.
- **The guild board:** pinned notices with grade stamps and wax seals, showing the Steward's next pick, rumours, and urgent contracts (a red ribbon, with a bonus for a fast clear).
- **The Drowned Lantern (tavern):**
  - recruits sit at tables with their own idle animations;
  - tap one to see their sheet;
  - the hall tavern's tier sets how many there are and how good.
- **Merchant:**
  - always open, fixed prices;
  - sells potions and supplies, plus gear at the town's stock level;
  - buys loot;
  - the Steward shops here by the Purse dial.
- **Temple:** pay to mend wounds faster.
- **Stables:** buy a mule, then a wagon, then a coach, each cutting travel time. This is a long-term gold sink.
- **Town standing:** grows with renown and with clears near town, and raises the merchant's stock tier and the quality of recruits.

## 4. Time away (up to 7 days)
- **The contract in progress** finishes in full detail.
- **Contracts after it** are resolved by a summary model using the same inputs: levels, gear, boss knowledge, Charter and dice. It is calibrated against thousands of real runs. A phone can't replay a week of full combat in a sensible time, so this is how "faster summary" works.
- **The first 24 hours** report each contract. Beyond that, the report gives a line per day.
- **"Since you left"** covers contracts, levels gained, loot, injuries and losses, rooms finished, rank changes, and how the sites moved.

## 5. Party rule
- **Every party has 1 melee and 1 healer.** The other two seats go to volunteers:
  - heroes ask to go by their traits, mood and ambition (Glory hounds want boss sites, Greedy heroes want rich ones, Cautious heroes avoid Deathmarks);
  - the Steward takes the keenest fit.
- **Wounded heroes** never go.

## 6. Fresh start
- **A new guild starts from zero:**
  - the four founders at level 1, in rags;
  - no gold, a ruined hall, rank F;
  - only the Grade I sites charted.
- **The current save is kept for testing** as a veteran guild until the pre-launch wipe.

## Not in M4
Faction threats (the Ashen Cult meter), noble houses and reputation, seasons, and simulated rival guilds all come in M5.
