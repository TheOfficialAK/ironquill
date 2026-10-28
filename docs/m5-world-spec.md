# The wider world: spec (iq-m5-017 to 019)

Signed off by the user on 28 Oct (three builds in this order; five regions and six main places as proposed). The
user's added requirements (28 Oct):
- Every town is bigger than you'd think, given the size of the guild hall, and naturally full of people.
- When the Company visits, its heroes go on autonomously and do a great number of things. Each gently pushes the
  story or progression of the heroes, the guild, a dungeon, their equipment, or a quest.
- An engine is built to handle the tens of thousands of varied interactions between people.
- The realm map is reworked: it must have the same detail as the guild hall.

Seasons stay in M6 (the user did not ask to move them).

## 1. The continent (`sim/world.js`, merged in `sim/realm.js`)
- **Size:** 4400 x 3400 map pixels. Travel costs 95 px an hour, so Greywater to Highmoor is about 22 hours.
- **Vellmarch** keeps its layout and its 24 sites, shifted by `VELLMARCH_AT` to the south-west. It joins the world by
  three roads:
  - Greywater east to Millbrook;
  - the high road (s18) to Thornby;
  - the peaks (s17) north to Coldwater and the Frostspine pass.
- **The five regions** (`REGIONS`):

  | Region | Ground | Grades |
  |---|---|---|
  | Vellmarch | farm | I–VIII |
  | The Heartland | farm | II–IV |
  | The Gloamfen | marsh | III–V |
  | The Cinder Reach | ash | V–VII |
  | The Frostspine | peaks | VI–VIII |

  The coast lies east of `COAST`.
- **Places** (`PLACES`):

  | Place | Kind | Region |
  |---|---|---|
  | Greywater (`town`) | town | Vellmarch |
  | Highmoor | capital | Heartland |
  | Saltmere | port | Heartland |
  | Cinderhold | mining | Cinder Reach |
  | Hrimgard | hold | Frostspine |
  | Reedmarsh | stilt | Gloamfen |
  | Millbrook, Thornby, Fenwick, Ashby, Coldwater, Gullhaven | village | various |

  Each place has districts, services (the kinds of building in it, from `SERVICES`) and a population size.
- **New sites:** 12, three in each new region (`WORLD_SITES`).
- **Travel:** the Company's next stop can be any place (`isStop` in `company.js`). There it stays its rest plus
  `stayHours` (capital 20, port and mining 16, hold and stilt 12, town 8, village 3) while the life engine runs.

## 2. The realm map (`view/realmmap.js`)
- The design plan says one camera for every scene (hall, town, dungeon, world map), so the map becomes a tile world in
  the same top-down 3/4 view and pixel style as the hall, at the same level of detail.
- **Terrain by region:**
  - fields with crop rows, hedgerows and stone walls;
  - woods of single trees;
  - marsh with reeds and pools;
  - ash hills with vents and smoke;
  - snowy peaks with rock faces;
  - the coast and sea with surf;
  - rivers with banks and bridges;
  - roads with ruts, cobbled near cities.
- **Settlements** are drawn as what they are:
  - the walled capital with its keep, towers and districts;
  - Saltmere's docks and ships;
  - Cinderhold's chimneys and mine heads;
  - Hrimgard's keep and longhouses;
  - Reedmarsh on stilts;
  - villages with a mill or an inn;
  - Greywater, and the hall as it is.
- **Sites** are drawn as structures by kind: a crypt mouth, a tower, an abbey, a mine, barrows.
- **The living layer** is kept and redrawn in the new view: clouds (the user's style), rain, carts, pilgrims and
  patrols, birds, smoke, the Company and its path, rival parties, squads, scouts and the Cult.
- The `RealmMap` interface used by `main.js` and `hud.js` stays the same. Chunks are baked lazily so it runs well on a
  phone.

## 3. Cities (`view/citymap.js`)
- `new CityMap(placeId)`, with the same interface as `TownMap`. Sizes in tiles:

  | Place | Size |
  |---|---|
  | Highmoor | about 120 x 120 |
  | Saltmere, Cinderhold | about 100 |
  | Hrimgard, Reedmarsh | about 80 |
  | Greywater | about 70 (it grows from its square) |
  | villages | about 36 |

  For comparison, a rank S hall is about 54 x 60.
- **The layout:** districts joined by streets and squares, walls and gates where they fit, and a building for every
  service sized by its use. Each building is a cutaway interior with its furniture, among many homes. Streets are
  dressed with stalls, carts, wells, fountains, trees and lamps, with each kind of place in its own style.
- **The people:** the place's population (`population` in `sim/life.js`) on daily routines. They go to work at their
  service and home at night, the taverns fill, and everyone shelters in a downpour.
- **Others in the city:** rival guild heroes, and squads passing through.
- **The Company:** its heroes walk to the building of what they are doing (`lifeNow`).
- **Greywater** keeps its tag ids (tavern, merchant, temple, stables, board), so its shop sheets still open.

## 4. The life engine (`sim/life.js`)
- **The people:** each place's named people (`population`), generated the same every time, with a role, a workplace,
  a home district and traits. Their memory is kept sparsely in the save, only once they have met the guild:
  relationship to each hero, favours owed, quests given.
- **What the Company does:** each in-game hour in a place, each member continues or picks an activity by need and
  character (rest, mood, coin, gear, faith, fame, curiosity, bonds). Activities come from a large library, combined
  with the place's people and buildings and the hero's traits, so the variety runs to tens of thousands. Each one
  takes hours and ends in an outcome, some with plain-English dice. Outcomes gently push:
  - the hero: XP, mood, bonds, skill ranks or books, small wounds;
  - the guild: renown, standing with a house, recruits, contacts, coin in and out;
  - a dungeon: rumours that chart a site, open an entrance or warn of a boss's moves, and word of a named monster;
  - equipment: smiths' work, gems, trades;
  - quests: chains of steps across people, places and dungeons, with rewards (a few rare).
- **The people among themselves:** each day in each place, its people trade, gossip, quarrel, court, steal and hold
  festivals. These are shown in the city and the feed, and move prices, standing and rumours.
- **Speed and balance:** cheap enough to run hourly in time away. Gold stays at the agreed pace (activities about
  break even), and XP and items stay small beside contracts.
- **What you see:** a city sheet shows what each Company member is doing now, today's story, the quest journal, and
  the people the guild knows.

## 5. Builds
- **iq-m5-017:** sections 1 to 4.
- **iq-m5-018:** a changing world: places that come and go, town encounters, the trading post, and town events.
- **iq-m5-019:** shop, tavern and guild-board interiors, and portraits.
