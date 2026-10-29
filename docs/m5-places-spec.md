# More to do in every place: the spec (signed off 30 Oct)

**The user's answers (sign-offs page, round 5, 30 Oct):**
- **First batch:** build it as proposed, *"ensure there are also new unique buildings"*: every signature gets a building of its own (the King's Lists' tiltyard, the night fish market's hall, the deep seam's pithead, the Long Hunt's lodge, the eel weirs, the Drowned Lantern's tale-telling room, the fortune-teller's tent, the archive's cabinet), closed by the buildings rule and opening while the Company is in it.
- **The calendar:** wait for M6's seasons. Until then there is no feast calendar: the Long Hunt, the Eel Run, Harvest Home and the King's Lists' crowning come round on their own cadence (by the events director), and the calendar takes them over in M6.
- **Feasts and the Steward:** the Steward may steer the Company towards a feast or signature event, and must say what the event is and what it is for (on the next-stop card and in the feed).
- **Curios:** they travel home in the Company's pack (round 4, approved), then go to the archive's cabinet.
- **The other ideas:** all of them, after the first batch, in the order proposed, *"more special buildings and things to do like brothels or etc. just really many things heroes can do while in the town that gently moves the needle of progression for either the guild/self/story"*. Kept tasteful and off-screen where adult (a pleasure house is a closed building with a lantern, never shown inside).
- **Round 4 (same day):** the household of the Guild Quarter, all effects approved; the Company's pack approved.

# More to do in every place: inventory and proposal (30 Oct)

The user: "there can be more unique or creative things to do in cities or towns (or for each location) anything that adds depth to the game".

Read-only research on `main` (iq-m5-039 era). Numbers come from the code and from a measurement: 30 stays in each of the 12 lasting places with a level-30 Company, using the life engine as it runs in the game (`lifeHour` hour by hour, the stay's real length from `stayHours` plus the rest). The scripts are `/tmp/claude-0/-home-user-ironquill/5748cee4-d987-573f-8166-be26fb381dfd/scratchpad/stays.mjs` and `/tmp/claude-0/-home-user-ironquill/5748cee4-d987-573f-8166-be26fb381dfd/scratchpad/uniq.mjs`.

Everything proposed keeps the standing rules: the player only steers the Company's journey and everything in a place is autonomous and watchable; each activity gently moves heroes, the guild, a dungeon, gear or a quest; hard but fair (wounds of hours, never grave from these; anything dropped has a way back); dice in plain English; no football; rivals simulated; and no overlap with the Treasury, services, events, arcs, happenings, houses, the Cult, rivals, the forge, skills and books, relics, forward camps or couriers (each idea names its overlap and the rule that keeps it apart).

## 1. Inventory: what each place offers today

### The libraries
- **Life engine activities:** 84 (`ACTIVITIES` in `src/sim/life.js`; its header comment still says 70). Each is set in a kind of building, so a place gets an activity only if it has that service. 18 of the 84 are possible nearly everywhere (12 or more of the 15 kinds of place).
- **Quests:** 12 kinds (`QUESTS`), all generic, offered by whoever works at the right service in any place.
- **Events:** 45 road, 25 street, 16 town events of the day (`src/sim/events.js`). Street events are gated only by services, never by region or kind of place. Town events are gated by services, size or weather.
- **People:** 1,040 named people with roles, traits and ties (kin, love, rival, debt), and a memory of each hero once met.
- **Gatherings:** the Guild Ball (every 9 to 12 days) and the Harvest Fair (every 14 to 18) are held only in Greywater's square and only for heroes at home, never the Company (`src/sim/houses.js`).
- **Story arcs** (`src/sim/arcs.js`) use places as checkpoints (visit, stay); the regional arcs are the only place-specific story.

### Activities by place

| Place | Kind | Possible activities | Its own (at most 2 places have it) | Distinct activities in 30 stays | What the Company actually does most |
|---|---|---|---|---|---|
| Highmoor | capital | 68 | 12: library (study, lore), manor (noble), gardens, tourney, duel, wager, feast, race, tailor, counting house, alms | 35 | sleep 20%, study 10%, pray 9%, tutor 7%, fitting 7%; arena 2.5%; noble, gardens, feast, stage, duel, wager, race: 0 |
| Saltmere | port | 58 | 5: smugglers, boat, tailor, counting house, alms | 31 | sleep 18%, temper 10%, fitting 10%, pray 9%, pilgrims 6%; fishing under 1%; docks, boat, smugglers, tattoo: 0 |
| Cinderhold | mining | 53 | 2: great forge (masterwork), mine | 27 | sleep 22%, **masterwork 13%**, fitting 7%, tutor 7%; mine: 0 |
| Hrimgard | hold | 47 | 3: longhouse, feast, race | 28 | sleep 20%, temper 9%, fitting 8%, pray 7%; longhouse once in 592 choices |
| Reedmarsh | stilt | 47 | 1: boat (shared with Saltmere) | 28 | sleep 16%, pray 10%, spar 9%, plan 7%; fishing and boat together about 1% |
| Greywater | town | 44 | 0 | 24 | sleep 15%, temper 13%, pilgrims 9%, pray 9%, spar 8% |
| Millbrook, Thornby, Fenwick, Ashby, Coldwater, Gullhaven | village | 23 to 25 | 0 | 12 to 17 | the same five everywhere: sleep, spar, the hermit (11 to 14%), plan, hunt or help |
| Travelling fair | fair | 31 | 3 (arena ones, shared with Highmoor) | - | nothing of a fair's own (no fortune-teller, prize ring, players) |
| Caravan camp, war camp | camp | 23, 21 | 0 | - | nothing of their own |
| New village | village | about 22 | 0 | - | the same as every village |

### Findings
1. **Place character exists on paper but almost never happens.** The activities that make a place itself (Saltmere's docks and smugglers, Hrimgard's longhouse, Cinderhold's mine, Highmoor's manor, gardens and stage) lose to rest, gear and faith needs in the scoring (`choose` in `life.js`: needs times weights, a penalty for recent things, the top six squared). Only Cinderhold's great forge and Highmoor's library show through. Activities possible in 8 or more of the 12 places make up 37 to 55% of the choices made in the towns and 70 to 82% in the villages.
2. **The six villages are interchangeable.** 12 to 17 distinct activities a stay, the same top five, differing by one service each (a smithy, stables, an apothecary or docks).
3. **Street events are the same everywhere.** Urchins, cutpurses, shell games and thieves come in a stilt village as in the capital; fried eel sells in Highmoor's market. None has a region or a kind of place.
4. **Town regard does almost nothing.** Each place keeps a regard from −50 to 100, moved by about twenty outcomes, but it only gates the castle feast (10 or more) and a sentence on the town sheet. The header's "Standing: Strangers" comes from the guild's renown (`town.js` `standing`), the same in every town.
5. **No calendar.** Festivals are random (one of the people's daily events, `rec.fest`, with a random name), town events are random, and only Greywater has fixed gatherings, for heroes at home. The player, who only steers the journey, has no reason to aim the Company at a place on a given day.
6. **Changing-world places have no life of their own.** Fairs, caravans, war camps and new villages get only what their service list allows. The fair's folk (fortune-teller, fire-eater, acrobat) are named in `FOLK` but have nothing to do.
7. **The noble houses' seats** (Varrow Mill, Ashcombe Hall, the Morrandt Keep) are named in `houses.js` but are not places on the map.
8. **People are deep but don't recur.** Relationships per hero are kept, and the deaths, weddings and illnesses of people the guild knows reach the feed, but a friend never greets the Company or asks for anything.
9. **A small slip found on the way:** the town event "a lantern festival" (`events.js` `lanterns`, "floats a thousand lanterns down the river") can fire in Hrimgard, which has no river (it allows any place of size 3 or more). Worth a line in the policing engine's data layer.

## 2. Proposals by place

63 ideas: 4 for each city, 3 for Greywater and each village, 11 for kinds of place and changing-world places, and 11 realm-wide systems. The machine-readable list is `ideas.json` beside this file. "Festival month" means the realm calendar's 28-day month until M6's seasons arrive (see the realm-wide `festival-calendar`).

### Highmoor (the capital)
Today its own things (library, manor, gardens, castle feast, stage, arena) exist but mostly never fire; study and tutoring carry it.

#### The King's Lists `hm-kings-lists` (first batch)
- **On screen:** The capital keeps a standing table of 16 champions (rival guilds' heroes and the city's own knights). Whenever the Company is in Highmoor a hero can fight the champion one place above in the arena; the heralds move the names on a great board, and at the end of each festival month the top three are crowned before the crowd.
- **Moves:** Hero XP and mood; renown (capped per month); rival guild standing; first place brings the Champion's Laurel for the trophy hall and, once per hero, counts as a deed towards a Legendary skill.
- **How often:** A bout each visit; a crowning each festival month
- **Cost or risk:** A lost bout drops a place on the table and some pride; a hard fall is a few hours' wound, never grave.
- **Hooks into:** events.js tourney (becomes a round of the Lists), life.js arena/duel/wager (never chosen today), rivals.js heroes, the combat engine's summary bout, trophyart.js, skills.js deeds
- **Art and scene:** The arena exists; add the heralds' board and a laurel trophy
- **Size:** M
- **Overlap:** F1 Ironquill Games (Treasury I) is the guild's own festival in any city once a season; the Lists are the capital's standing ladder. A Games held in Highmoor pauses the Lists that week.

#### Threads in the Great Library `hm-reading-room`
- **On screen:** A bookish hero follows one thread through the stacks across several visits (who sealed the Undervault, the Kingsroad dead's toll rolls), the librarian turning up the next roll each time, until the thread ends in a find.
- **Moves:** A dungeon: a hidden entrance or one boss habit known before the Company goes in; hero XP; sometimes a skill book.
- **How often:** One thread at a time, about three visits long
- **Cost or risk:** Only time; a thread can run cold.
- **Hooks into:** life.js study/lore (already 10% of Highmoor hours), site entrances (M5 step 1), boss knowledge in run.js, skills.js gainBook
- **Art and scene:** The library interior exists
- **Size:** S
- **Overlap:** K1 scholars and cartographers (Treasury II) buys the same kind of knowledge with gold. Threads are earned by a hero's hours, are slower, story-shaped and give one lead each.

#### Court day petitions `hm-court-day`
- **On screen:** Once a week the castle hears petitions. A Company hero in good standing stands in the throne room and speaks for one petitioner (a village wronged, a widow's claim, a debtor in the Warrens), and the herald reads the ruling.
- **Moves:** A noble house's reputation; regard in the petitioner's home town elsewhere in the realm; now and then a royal writ (coach fares waived for a week, a toll lifted, a contract posted).
- **How often:** Weekly
- **Cost or risk:** Speaking for the side the court rules against cools one house a little.
- **Hooks into:** houses.js addRep, the castle building, life.js placeRec for another place, travel.js fares, town standing tiers
- **Art and scene:** The castle and the throne exist; add a herald and a line of petitioners
- **Size:** M
- **Overlap:** P1 patron of a house (Treasury II) buys reputation with gold; court day is words, weekly and small.

#### The Beggar King of the Warrens `hm-beggar-king`
- **On screen:** In Highmoor's poor quarter a blind old man holds court over the city's beggars and urchins. Alms and an evening of listening buy what his children have seen: who is watching the guild's hall, which rival is hiring cutthroats, where the Cult meets.
- **Moves:** Raids: a rival's raid is known two days ahead instead of one, so the Steward can bring the Company home in time; Cult and rival news in the feed.
- **How often:** Once a visit
- **Cost or risk:** Alms cost gold; now and then his word is wrong.
- **Hooks into:** vault.js raid scouting (raidHour), cult.js, rivals.js, life.js almsgiving
- **Art and scene:** The Warrens exist; one blind old man on a crate
- **Size:** S
- **Overlap:** Raid odds do not change, only how early the guild hears.

### Saltmere (the port)
Today: docks, boat, smugglers and tattoo were chosen 0 times in 30 stays; fishing under 1% of hours.

#### The night fish market `sm-night-market` (first batch)
- **On screen:** From three in the morning the quay fills with lanterns, ice and the catch of the far islands. Heroes haggle in the cold for the odd and the rare while the gulls wait.
- **Moves:** A curio now and then; sea materials for the forge (pearl, sharkskin, ambergris); provisions for the next contract (an extra draught, or a meal that lifts the road's mood).
- **How often:** Nightly while the Company is in Saltmere
- **Cost or risk:** Gold at the night's prices; a bad catch spoils.
- **Hooks into:** life.js (a night activity at the fish market with a home bonus), forge.js materials, trip mods (pot), the curios
- **Art and scene:** Fish market stalls, crates, baskets and lamps exist; add ice on the quay
- **Size:** S
- **Overlap:** The trading post sells other guilds' gear; the night market sells only the sea's odd things.

#### A day's sail to Gull Rock `sm-island-run`
- **On screen:** A fishing smack takes the Company out to an island off the coast for the day: a seal colony, a wreck on the rocks, a hermit's cell and a sea cave, played as a scene from the crossing to the landing, the search and a fight if something lives in the cave.
- **Moves:** Loot, a curio, sometimes a lead on a relic (never certain); the Bestiary (sea beasts); hero XP; the fishers' regard.
- **How often:** Once a stay, weather allowing (never in a storm)
- **Cost or risk:** A rough crossing (mood), a fight in the cave, a hero soaked to the bone (a few hours).
- **Hooks into:** scene.js (a new 'isle' map beside 'wreck'), monsters.js, travel.js ships, weather
- **Art and scene:** A boat and a jetty exist; a rocky island map is new
- **Size:** L
- **Overlap:** K2 expeditions (after the end game) open new regions beyond the map; the island run stays within sight of the coast.

#### The Free Traders or the Customs House `sm-free-traders`
- **On screen:** Smugglers already work Saltmere's night shore. The guild leans one way by its Charter (Bold helps the Free Traders land their boats, Careful walks the shore with the Customs men), and each side remembers.
- **Moves:** Free Traders: gold, a cheap passage by ship, now and then a forbidden book; Customs: regard, a reward, fewer Cult arms on the coast (a small drop in the Cult's threat).
- **How often:** A night run or a patrol now and then while in Saltmere
- **Cost or risk:** Caught smuggling: a fine and lost standing; a fight on the shore either way.
- **Hooks into:** life.js smugglers (never chosen today), the Charter's temperament, cult.js shiftThreat, travel.js fares, skills.js books
- **Art and scene:** A boat with no lights, lanterns, the steps down to the shore
- **Size:** M
- **Overlap:** The existing smugglers activity becomes one side of this rather than a second system.

#### Launch day at the shipyard `sm-launch-day`
- **On screen:** When a ship is finished the whole port turns out. The Company helps knock out the props and the hull slides down into the bay; a guild in high standing is asked to name it.
- **Moves:** Mood and regard; once, a ship named after a hero sails the sea lane on the realm map for good.
- **How often:** Now and then
- **Cost or risk:** None.
- **Hooks into:** travel.js SEA_LANES (named ships drawn on the map), town standing, the feed
- **Art and scene:** Cranes and scaffolding exist; a hull on the slipway
- **Size:** S
- **Overlap:** F2 monuments (Treasury II) are bought; a ship's name is earned.

### Cinderhold (the mines)
Today: the great forge (masterwork, 13% of hours) is the one place character that shows; the mine was never chosen.

#### The deep seam `ch-deep-seam` (first batch)
- **On screen:** Heroes take shifts down Cinderhold's deep seam with the mine captain. A seam meter for the town fills shift by shift, and at each mark the miners break through to something: an ore pocket, a geode, or an old tunnel into a site nearby.
- **Moves:** Materials and gems; a hidden entrance to Emberdeep or another nearby site; now and then a breach, a short fight underground with a monster family (the Bestiary).
- **How often:** Shifts on any day; a breakthrough every few visits
- **Cost or risk:** A prop gives way: a few hours' wound; a breach is a real fight.
- **Hooks into:** life.js mine (never chosen today), forge.js materials and rollGem, site entrances, scene.js (a mine gallery map) or a one-room floor from dungeon.js
- **Art and scene:** The mine head exists; a mine-gallery scene is new
- **Size:** M
- **Overlap:** H3 estates (Treasury II) lets the guild own a mine for income; the seam is the town's, worked for finds, not money.

#### The gem-cutters' marks `ch-cutters-mark`
- **On screen:** The cutters' guild takes a hero as an apprentice over several visits: an Apprentice's, then a Journeyman's, then a Master's mark. With each mark the guild may bring its own gems to the benches to be recut a grade finer.
- **Moves:** Gems a grade up (once per gem); hero XP; the cutters' regard.
- **How often:** A lesson a visit; one recut a visit
- **Cost or risk:** A recut can crack (the gem keeps its grade and the fee is lost).
- **Hooks into:** forge.js GEMS, rollGem, addGems; the jeweller service; life.js jeweller
- **Art and scene:** The jeweller's benches exist; add a cutting wheel
- **Size:** M
- **Overlap:** To check against the forge's fuse step: if fusing already raises a gem's grade, the marks only make it cheaper and safer here.

#### The Anvil Trial `ch-anvil-trial`
- **On screen:** Once a festival month Cinderhold's forgemasters hold a trial: smiths from across the realm each make one piece before the crowd. With a smith on the guild's books (a hero on Smith duty or a master) the guild may enter.
- **Moves:** A won trial: a forgemark on one Company piece (one temper past the town's usual limit), renown, and the masters' interest (a master's offer, as the road event gives now).
- **How often:** Each festival month
- **Cost or risk:** An entry fee and the smith's day; losing costs nothing more.
- **Hooks into:** forge.js masters and offerMaster, Smith duty, life.js masterwork
- **Art and scene:** The great forge exists; a crowd and three judges
- **Size:** S
- **Overlap:** C1 commissions (Treasury I) are ordered work; the trial is a contest.

#### Furnace Night `ch-furnace-night`
- **On screen:** Once a festival month the great furnaces are relit. A river of molten iron is poured through the square, and the bold walk the fire-path barefoot over the cooling slag while the town counts.
- **Moves:** Mood and bonds; a hero who walks it (told plainly: WALKS THROUGH UNSCATHED) wins an Ember charm curio; regard.
- **How often:** Each festival month, on the calendar
- **Cost or risk:** Scorched feet: a few hours' wound and some pride.
- **Hooks into:** the realm's calendar, townstage.js crowd set piece, the curios
- **Art and scene:** A glowing slag channel and sparks (fire flicker exists)
- **Size:** S
- **Overlap:** None.

### Hrimgard (the hold)
Today: the longhouse was chosen once in 30 stays; nothing else is Hrimgard's own.

#### The Long Hunt `hg-long-hunt` (first batch)
- **On screen:** Once a festival month the jarl leads a hunt into the Frostspine for a great beast (a frost elk, a cave bear, a white wolf of the pass). The Company rides with the hold's hunters: tracks in the snow, a night camp, and the beast at bay, played as a scene.
- **Moves:** A trophy for the hall's trophy display; the Bestiary; hero XP; the hold's regard and House Morrandt's reputation; the pelt goes to the furriers for a fitting.
- **How often:** Each festival month, on the calendar
- **Cost or risk:** A real fight: wounds of hours, never grave; a failed hunt costs time and pride.
- **Hooks into:** scene.js pass and camp maps, monsters.js championSpec (a great beast built to its size), trophyart.js, houses.js (Morrandt)
- **Art and scene:** The snow road scene exists; one great beast per hunt from the monster builder
- **Size:** M
- **Overlap:** Not a world boss (M6): a great beast of the region, built by the monster builder at its own size, never a scaled-up regular monster.

#### The skald's saga `hg-skalds-saga`
- **On screen:** Hrimgard's skald makes a verse for each great deed the guild has done since its last visit and sings it in the longhouse with the Company at the benches. Five verses make a saga, carved on a board the Company carries home.
- **Moves:** Mood and bonds; renown once per saga; the saga board hangs in the great hall and gives the Company heart when hurt (a small morale help in its next few fights).
- **How often:** Each visit after deeds
- **Cost or risk:** None.
- **Hooks into:** life.js longhouse (1 pick in 30 stays today), the feed's deeds (named monsters, Deathmark battles, rescues), voices.js, the great hall's walls
- **Art and scene:** The longhouse interior exists; a carved saga board
- **Size:** S
- **Overlap:** Bard street events give a renown point now and then; the saga records real deeds.

#### Ice-fishing on the lake `hg-ice-fishing`
- **On screen:** At dawn the hold's folk cut holes in the lake ice and sit on stools over them. A hero joins: patience, a pull, a fish, or a crack in the ice and a rescue.
- **Moves:** Mood and bonds (patient and lazy heroes love it); provisions for the next contract; regard.
- **How often:** Any cold morning (winter when M6's seasons come)
- **Cost or risk:** Through the ice: a chill (a few hours' wound) and wet gear.
- **Hooks into:** life.js (an activity with a home bonus), weather, trip mods
- **Art and scene:** A frozen lake with holes, stools and a hut
- **Size:** S
- **Overlap:** None.

#### Holmgang `hg-holmgang`
- **On screen:** A hold warrior who thinks little of southern guilds challenges a Company hero to a formal duel inside hazel poles. First blood ends it, and the whole hold watches.
- **Moves:** Win: the hold's respect (a jump in regard) and a warrior from the longhouse asks to join; lose: pride (mood).
- **How often:** Now and then, more often as renown grows
- **Cost or risk:** A few hours' wound and lost face.
- **Hooks into:** events.js (a street event only in the Frostspine), services.js longhouse recruits, the combat engine's summary bout
- **Art and scene:** Hazel poles and a cloak on the ground
- **Size:** S
- **Overlap:** Close to the duel and bout events; this is Hrimgard's own ritual, with the hold's regard and a recruit at stake.

### Reedmarsh (the stilt town)
Today: nothing of its own; boat and fishing, shared with Saltmere, about 1% of hours.

#### The Eel Run `rm-eel-run` (first batch)
- **On screen:** At the dark of the moon the eels run down the channels. The whole town is out on the weirs with traps, nets and lanterns, and the Company works the weirs till dawn.
- **Moves:** Gold (the catch), provisions, regard; the nets bring up odd things: a curio, an old ring, or something drowned that still moves (a rumour of a named monster).
- **How often:** Each festival month, on the calendar
- **Cost or risk:** Cold, wet, a bite; a few hours at worst.
- **Hooks into:** the realm's calendar, life.js fishing/boat, the curios, monsters.js named rumours, townstage.js crowd
- **Art and scene:** Eel weirs and traps on the boardwalks (the stilt town exists); lanterns
- **Size:** S
- **Overlap:** Feeds the Reedmarsh and Fenwick rivalry over eel rights.

#### Stilt-races on the boardwalks `rm-stilt-races`
- **On screen:** On feast days the young of Reedmarsh race on stilts across the channels and boardwalks, and guests may try. Most fall in.
- **Moves:** Mood and bonds, regard; a carved stilt trophy for a winner; laughter.
- **How often:** Feast days
- **Cost or risk:** A dunking (mood) or a twisted ankle (hours).
- **Hooks into:** the realm's calendar, townstage.js (a race set piece, new), dice told plainly (KEEPS THEIR FEET)
- **Art and scene:** People on stilts (a new pose) and splashes
- **Size:** M
- **Overlap:** None.

#### The knot-cord keepers `rm-knot-cords`
- **On screen:** The stilt-folk keep their records in knotted cords. As the guild's standing grows, the elders untie the old cords for it and read out what lies in the drowned crypts: where the floors flood, which doors are false.
- **Moves:** A dungeon: some traps and flooded rooms of the Gloamfen's sites are known before the Company goes in; hero lore.
- **How often:** A reading a visit, once the guild is among Reedmarsh's friends
- **Cost or risk:** None.
- **Hooks into:** town standing tiers, run.js shared trap knowledge, visitWeather (flooded rooms), arcs.js main4 (the cords already appear in the story)
- **Art and scene:** An elder with cords at the temple
- **Size:** S
- **Overlap:** K1 sells such knowledge for gold; the cords are earned by standing and only for the fen.

#### The bell tower at low water `rm-low-water`
- **On screen:** Once a festival month the water drops far enough to reach the top room of the old bell tower, sunk when the marsh rose. A boatman takes a hero in for an hour before the water returns.
- **Moves:** A curio, a lead on a relic (rare, never certain), part of the drowned bell's legend; hero XP.
- **How often:** Each festival month
- **Cost or risk:** The water comes back early: soaked, and anything dropped is fished out next month (a way back).
- **Hooks into:** scene.js ruin map with water, local legends, the curios
- **Art and scene:** The drowned bell tower is already a sight; a one-room scene
- **Size:** M
- **Overlap:** None.

### Greywater (the home town)
Today: nothing of its own in the life engine; its Guild Ball and Harvest Fair are for heroes at home.

#### Tall tales at the Drowned Lantern `gw-tall-tales` (first batch)
- **On screen:** On the guild's own tavern night heroes stand on a bench and tell the tale of their last contract to a packed room; the best tale wins a round from the house and the room's cheers.
- **Moves:** Mood and bonds; renown 1; more people looking for a guild at the tavern the next day; a good tale becomes the next bard's song.
- **How often:** Weekly
- **Cost or risk:** A flat tale earns jeers (mood).
- **Hooks into:** services.js tavern recruits, voices.js (each hero tells it in their own voice from the last run's chronicle), the feed
- **Art and scene:** The Drowned Lantern's interior exists
- **Size:** S
- **Overlap:** None.

#### Drilling the Greywater militia `gw-militia`
- **On screen:** Knights of the guild drill Greywater's militia on the green: shield walls, pikes, the watch bell. Over weeks the militia grows from a rabble to a steady company.
- **Moves:** Hero XP (teaching); regard; a drilled militia beats off a Cult raid on Greywater even when the Company is away (fewer burned stalls, prices hold) and rings the bell when raiders pass towards the hall.
- **How often:** A drill a visit; the militia slackens if left
- **Cost or risk:** Time; the militia never fights in the hall's raids.
- **Hooks into:** changes.js cultRaids, vault.js raid scouting (the warning), town standing
- **Art and scene:** Militia with pikes (knight sprites), the green
- **Size:** M
- **Overlap:** W1 town walls halve Cult raids on a town and R1 fortifies the hall (M6); the militia is people, Greywater only, and never changes hall raid odds.

#### The Grey regatta `gw-regatta`
- **On screen:** Once a festival month the river town races coracles and barges on the Grey. The Company crews one boat against the millers, the bargemen and a rival guild.
- **Moves:** Mood and bonds (a crew win lifts the whole Company), rival standing, regard; a pennant for the hall.
- **How often:** Each festival month
- **Cost or risk:** Capsized: soaked and teased.
- **Hooks into:** the realm's calendar, rivals.js stand, townstage.js (a race set piece)
- **Art and scene:** Coracles and barges on the river (boat art exists)
- **Size:** S
- **Overlap:** The Guild Ball and Harvest Fair stay for heroes at home; the regatta is for the Company when it is in town.

### Millbrook
#### Who's at the inn tonight `mb-notables` (first batch)
- **On screen:** Millbrook's inn stands on the Highmoor road, and each night someone worth meeting sits in the common room: a bishop on pilgrimage, a master smith, a cartographer, a famous duellist, a disgraced lord.
- **Moves:** One existing offer at a time: a master's offer (forge), a skill book for sale, a house's reputation, a rumour of a far site, a recruit; or just a good evening (mood).
- **How often:** Each night in Millbrook
- **Cost or risk:** Some notables are frauds: a fee lost.
- **Hooks into:** forge.js offerMaster, skills.js books, houses.js, rumourText, recruits
- **Art and scene:** The inn exists; a named notable with a sprite
- **Size:** S
- **Overlap:** C3 famous trainers (Treasury II) are hired to the hall for gold; notables are met by chance and never stay.

#### The mill wheel in flood `mb-mill-wheel`
- **On screen:** When the brook floods, the wheel jams with branches and the millrace runs wild. Strong heroes wade in with poles and ropes to free it.
- **Moves:** Regard; the flour is saved, so bread stays cheap in Greywater and Highmoor for days (one place's prices moved by another's).
- **How often:** In heavy rain
- **Cost or risk:** Swept off their feet: a few hours' wound.
- **Hooks into:** weather, life.js placeRec price in other places, events.js flood
- **Art and scene:** The mill exists; a flooded brook
- **Size:** S
- **Overlap:** None.

#### The barrow watch `mb-barrow-watch`
- **On screen:** Since the miller's ghost was laid, Millbrook keeps a night watch on the barrows behind the mill. A Company hero takes a turn with a lantern.
- **Moves:** Now and then lights on the downs: the next monster lair or new ruin appears nearby on the map, already charted; hero XP.
- **How often:** Nightly while in Millbrook
- **Cost or risk:** Something walks out of the dark: a short fight.
- **Hooks into:** changes.js lair and ruin spawns, arcs.js v_millers, events.js
- **Art and scene:** A lantern and barrows at night
- **Size:** S
- **Overlap:** Uses the changing world's own spawns; it never adds lairs, only says where the next one is.

### Thornby
#### The hedge-laying match `th-hedge-laying`
- **On screen:** Thornby's pride is its hedges. On match day every man and woman lays a length with billhook and stakes; guests are given a stretch and judged with the rest.
- **Moves:** Mood and regard; strong heroes shine; a winner's billhook for the hall.
- **How often:** Each festival month
- **Cost or risk:** Cut hands (an hour).
- **Hooks into:** the realm's calendar, life.js, townstage.js
- **Art and scene:** Hedges exist; stakes and billhooks
- **Size:** S
- **Overlap:** None.

#### Gentling a colt `th-wild-colt`
- **On screen:** Thornby's stables buy wild colts off the moors. A ranger or knight spends an hour each visit gentling one; after a few visits it is theirs, named, and walks with the Company.
- **Moves:** Hero mood; a named horse drawn with the Company on the road (looks only, no change to travel speed); the ostler's regard.
- **How often:** An hour a visit
- **Cost or risk:** Thrown: bruises (an hour).
- **Hooks into:** the stables service, the Company on the realm map, the hero page
- **Art and scene:** Horse sprites exist
- **Size:** S
- **Overlap:** The guild's travel (mule, wagon, coach) stays the one rule for speed.

#### Drovers' night `th-drovers-night`
- **On screen:** Twice a festival month the drovers bring herds down from the north and fill the coaching inn. Their stories come from the Frostspine and the Cinder Reach, and their herds need guards for a stretch of road.
- **Moves:** Rumours of northern sites (charted sooner); a paid escort scene on the road; regard.
- **How often:** Twice a festival month
- **Cost or risk:** Rustlers on the road: a fight.
- **Hooks into:** scene.js escort, rumourText, events.js
- **Art and scene:** Cattle and drovers on the road
- **Size:** S
- **Overlap:** The escort quest is a trader's; this is Thornby's herds.

### Fenwick
#### A thatching bee `fw-thatching-bee`
- **On screen:** When a roof needs new reed the village holds a bee: the reed-cutters bring bundles, everyone climbs, the roof is done by sundown and there is a supper.
- **Moves:** Regard, bonds and mood; strong and cheerful heroes most.
- **How often:** Now and then
- **Cost or risk:** A fall from the ladder: hours.
- **Hooks into:** life.js help, townstage.js crowd, world/rules.js placeState (the roof drawn new for 14 days)
- **Art and scene:** Scaffold exists; reed bundles
- **Size:** S
- **Overlap:** Not a paid work (W1): labour, one roof.

#### Following the wisps `fw-wisp-night`
- **On screen:** On still nights lights move over the fen. Fenwick says they lead the lost to their deaths, or to the old causeways. A hero follows with a ranger's eye.
- **Moves:** SPOTTED IT: an old causeway (the fen road is quicker for a while) or a hidden cache; missed: led astray, a cold night (mood).
- **How often:** Still nights
- **Cost or risk:** Lost in the fen: hours and mood.
- **Hooks into:** scene.js wisps (the road event), travel.js (a road bonus for some days), the curios
- **Art and scene:** Exists
- **Size:** S
- **Overlap:** The road event stays on the road; this is Fenwick's own night.

#### The herb-wife's round `fw-herb-wife`
- **On screen:** Fenwick's herb-wife walks the fen at dawn for marsh herbs; a hero carries the basket and learns which plants do what.
- **Moves:** Fen tonic draughts (lift the fog's blindness once in a marsh dungeon); hero lore; regard.
- **How often:** Mornings
- **Cost or risk:** Leech bites.
- **Hooks into:** apothecary service, run.js wxMods (fog), draughts
- **Art and scene:** A basket; reeds exist
- **Size:** S
- **Overlap:** Not scar care (C2): the tonic only answers the fen's weather.

### Ashby
#### Minding the clamp `ab-charcoal-clamp`
- **On screen:** The burners' clamps smoulder for days and must be watched all night. A hero sits up with the burners, patching any breath of flame with turf.
- **Moves:** Charcoal for the guild's forge (materials) or a share of the sale; the burners' trust.
- **How often:** Nightly
- **Cost or risk:** A clamp flares: scorched hands and the charcoal lost.
- **Hooks into:** forge.js materials, life.js
- **Art and scene:** A turf mound with smoke
- **Size:** S
- **Overlap:** None.

#### What the burners see `ab-burners-eyes`
- **On screen:** The burners live in the woods all season and see who passes at night. Over the clamp they tell it: hooded men, carts with no marks, a camp in a hollow.
- **Moves:** The Cult: a cell found (a short scene, or the threat lowered); a Cult camp marked on the map; news of rival guilds.
- **How often:** Once a visit
- **Cost or risk:** Acting on it can mean a fight.
- **Hooks into:** cult.js shiftThreat, changes.js, scene.js
- **Art and scene:** None new
- **Size:** S
- **Overlap:** P2 crusade fund pays spies across the realm; the burners are one village's eyes.

#### Raising the ash-road cairns `ab-ash-cairns`
- **On screen:** Ash and wind knock down the cairns that mark the road to Cinderhold. The carters ask the Company to raise the fallen ones on its way out.
- **Moves:** For some days fewer 'lost on the road' events and a little less time on the ash road; the carters' regard.
- **How often:** After ash storms
- **Cost or risk:** Hours on the road.
- **Hooks into:** events.js road events, travel.js leg hours, weather
- **Art and scene:** Cairns (stonepile exists)
- **Size:** S
- **Overlap:** W4 roads and waystations (Treasury II) are paid and lasting; cairns are labour and wear off.

### Coldwater
#### Reading the pass `cw-pass-log`
- **On screen:** Coldwater keeps the log of the pass. A hero climbs to the col with the innkeeper's son to look at the snow, and the log then says open, heavy or shut for the next days.
- **Moves:** Travel: the Frostspine roads' state is known (heavy snow slows, shut sends coaches round); an avalanche warned of saves a day; regard.
- **How often:** Each stay
- **Cost or risk:** A small slide: hours.
- **Hooks into:** travel.js planTrip and leg hours, weather, the realm map (snow on the pass)
- **Art and scene:** The snow scene exists
- **Size:** M
- **Overlap:** None.

#### Bringing down the flock `cw-bringing-down`
- **On screen:** When a storm is coming the herders bring the goats down off the high pastures. A hero helps on the scree with a dog.
- **Moves:** Regard and mood; a lost kid found (SPOTTED IT); after the Rimehold tale, the herders' thanks.
- **How often:** Before storms
- **Cost or risk:** A turned ankle.
- **Hooks into:** weather, arcs.js s_rime
- **Art and scene:** Goats (animal art exists in the hall)
- **Size:** S
- **Overlap:** None.

#### The last hearth `cw-last-hearth`
- **On screen:** Travellers come down from the pass half-frozen. The Company carries them in and sits them by the fire: a pedlar, a pilgrim, sometimes a hurt hero of a rival guild.
- **Moves:** A rival guild's standing (a big lift if it is one of theirs); a pilgrim's blessing (mood); a recruit.
- **How often:** Now and then
- **Cost or risk:** None.
- **Hooks into:** rivals.js stand, events.js, recruits
- **Art and scene:** None new
- **Size:** S
- **Overlap:** None.

### Gullhaven
#### The lifeboat `gh-lifeboat`
- **On screen:** A ship founders on the rocks off the cove in a storm. The fishers launch the lifeboat and the Company rows with them, played as a scene in the surf.
- **Moves:** Lives saved: regard and renown; now and then a grateful captain (free passage by ship for a while) and a curio from the wreck.
- **How often:** In storms
- **Cost or risk:** Overturned: soaked and bruised; nobody drowns.
- **Hooks into:** scene.js wreck map, weather, travel.js fares
- **Art and scene:** The wreck scene exists; a lifeboat
- **Size:** M
- **Overlap:** None.

#### The moon tide `gh-moon-tide`
- **On screen:** At the full moon's lowest tide the cove's sands give up what the sea took: drift timber, bottles, coins from the drowned. Gullhaven goes beachcombing with lanterns.
- **Moves:** A curio, salvage materials, now and then a message in a bottle (a short local legend).
- **How often:** Each festival month
- **Cost or risk:** The tide turns fast: wet boots.
- **Hooks into:** the realm's calendar, the curios, local legends, arcs.js main2
- **Art and scene:** Sand, lanterns, driftwood
- **Size:** S
- **Overlap:** The main story's drowned bells are told here; after that tale the moon tide is quieter work.

#### Egging on the cliffs `gh-cliff-eggs`
- **On screen:** While the gulls nest, the cove's young go down the cliffs on ropes for eggs, and a ranger is welcome on the rope.
- **Moves:** Mood, regard and a little gold; dice told plainly.
- **How often:** While the gulls nest
- **Cost or risk:** A slip: hours.
- **Hooks into:** life.js, rangers' dice
- **Art and scene:** A cliff and a rope
- **Size:** S
- **Overlap:** None.

## 3. By kind of place, and the changing world

### Every village
#### Harvest Home `vil-harvest-home` (first batch)
- **On screen:** Every village keeps its own Harvest Home: the last sheaf is cut and dressed as a corn dolly, the cart is drawn home with singing, and there is supper in a barn. The Company works the last field and stays for the supper.
- **Moves:** Mood and bonds; regard; a corn dolly curio from each village.
- **How often:** Every few festival months in each village (at harvest once M6's seasons arrive)
- **Cost or risk:** None.
- **Hooks into:** the realm's calendar, the curios, townstage.js
- **Art and scene:** Haywain and haystack exist
- **Size:** S
- **Overlap:** Greywater's Harvest Fair (houses.js) stays the big fair for heroes at home.

#### The village wake `vil-patron-wake`
- **On screen:** Each village has its own saint (from its seed) and keeps the saint's day as a wake: a procession to the shrine, a fair on the green, a tug of war against the next village.
- **Moves:** Mood and regard; the saint's blessing (a small mood shield for the next contract); a stamp for the Pilgrims' Way.
- **How often:** Every few festival months, on the village's own saint's day
- **Cost or risk:** None.
- **Hooks into:** events.js saintsday (always Saint Orra today), the Pilgrims' Way
- **Art and scene:** Shrine and bunting
- **Size:** S
- **Overlap:** Gives the generic saint's day a saint per place.

### Travelling fairs
#### The fortune-teller's tent `fair-fortune` (first batch)
- **On screen:** A fortune-teller reads a hero's palm and gives a warning for the next contract in plain words ('beware the third door', 'a friend falls and a friend lifts them').
- **Moves:** Mood; the warning is drawn from the next run's own seed and comes true more often than not (a trap seen, a boss's move expected), so it helps a little, and worries the hero when it does not.
- **How often:** Once a fair
- **Cost or risk:** A coin; a gloomy reading.
- **Hooks into:** run.js (a small read on the next run from the same seed), life.js, banter
- **Art and scene:** A tent exists
- **Size:** S
- **Overlap:** None.

#### The prize ring `fair-prize-ring`
- **On screen:** The fair's strongman and its wrestlers take on all comers in a roped ring for a purse.
- **Moves:** Gold and renown (small); a strong hero's mood.
- **How often:** Daily at a fair
- **Cost or risk:** Bruises and pride.
- **Hooks into:** life.js arena (fairs already have the arena service), the ringrope model
- **Art and scene:** Ringrope exists
- **Size:** S
- **Overlap:** The arena activities already run at fairs; this gives them the fair's own look and people.

#### The mummers play the guild `fair-mummers`
- **On screen:** The travelling players stage the guild's own deeds from what the feed has told the realm: badly, loudly, with a painted dragon. The Company watches itself.
- **Moves:** Mood (or embarrassment) and renown; heroes with a deed in the play get a laugh line.
- **How often:** Once a fair
- **Cost or risk:** None.
- **Hooks into:** the stage service, the feed's deeds, voices.js
- **Art and scene:** A stage exists
- **Size:** S
- **Overlap:** None.

#### The beast show `fair-beast-show`
- **On screen:** A showman keeps a caged beast (a young wyvern, an owlbear cub). The Company can buy it free and see it back to the wild, or it breaks out and must be caught in the fairground.
- **Moves:** The Bestiary (a family noted); regard; mood; an escape is a chase set piece.
- **How often:** Now and then
- **Cost or risk:** Gold to free it; a fight if it breaks out.
- **Hooks into:** monsters.js FAMILIES, townstage.js chase
- **Art and scene:** A cage on a wagon
- **Size:** S
- **Overlap:** H1 new wings (Treasury II) has a menagerie: a freed beast goes there once it is built.

### Caravan camps
#### Riding with the caravan `car-ride-along`
- **On screen:** When a caravan is heading where the Company wants to go, the Company can sign on as its guards: slower than a coach, but paid, with the caravan's wagons beside it in every road scene.
- **Moves:** Gold; the merchants' goods at a guard's discount; road events with a caravan in them.
- **How often:** When a caravan's road matches the next stop
- **Cost or risk:** Slower; caravans draw bandits.
- **Hooks into:** changes.js caravans, travel.js planTrip (a caravan leg), scene.js escort
- **Art and scene:** Caravan wagons exist
- **Size:** M
- **Overlap:** K4 trade ventures (Treasury II) is gold behind a cargo; this is the Company's labour on the road.

#### Tales from the edge of the map `car-far-tales`
- **On screen:** Round the caravan's fire the merchants talk of where they came from: the far coasts, the lands past the Frostspine.
- **Moves:** Rumours that chart distant sites; a curio from far away; it hints at K2 expeditions.
- **How often:** A night in a caravan camp
- **Cost or risk:** None.
- **Hooks into:** rumourText, the curios
- **Art and scene:** The campfire exists
- **Size:** S
- **Overlap:** None.

### War camps
#### The house's sortie `war-sortie`
- **On screen:** A noble house's war camp musters against a lair or a Cult camp nearby. The Company rides out with the house's soldiers and fights beside them, played as a battle scene.
- **Moves:** A house's reputation (large); hero XP; the lair cleared; a cut of the spoils.
- **How often:** While the camp stands
- **Cost or risk:** A real fight: wounds of hours.
- **Hooks into:** changes.js war camps and lairs, scene.js battle map, houses.js
- **Art and scene:** The battle scene exists; soldiers in the house's colours
- **Size:** M
- **Overlap:** Counts as the house's fight, not a guild contract (no contract loot table, no Deathmark).

#### Drill with the house's men `war-drill`
- **On screen:** The camp's sergeants run drills from dawn, and Company knights join in and teach.
- **Moves:** Hero XP; a house's reputation (small).
- **How often:** Mornings at a war camp
- **Cost or risk:** None.
- **Hooks into:** life.js drill at the barracks service
- **Art and scene:** Exists
- **Size:** S
- **Overlap:** Like the hall of arms drill, with a house's reputation.

### New villages
#### The first year `nv-first-year`
- **On screen:** A new village needs everything at once: a well dug, a barn raised, a fence set. Each time the Company stops there it lends a hand, and the village remembers who helped it stand.
- **Moves:** Regard; the village grows its next service sooner (an inn gains a smithy or a shrine); a founding stone with the guild's name.
- **How often:** On each stay in a new village
- **Cost or risk:** None.
- **Hooks into:** changes.js new villages, services, world/works.js placeWork (the well or barn drawn going up)
- **Art and scene:** Scaffold and well exist
- **Size:** S
- **Overlap:** W3 found a village (Treasury II) is the guild paying for a place; this is lending a hand to one the world made.

## 4. Realm-wide systems

These give the place ideas somewhere to land (standing, a calendar, a collection) and make places differ from each other everywhere, not only where a signature idea is built.

#### Place first (the life engine's tilt) `place-first` (first batch)
- **On screen:** Each place's own activities get a home bonus and one reserved slot among a hero's top choices, so a stay in Saltmere is mostly docks, boats and the fish market rather than sleep, prayer and sparring. Street events get a region and a kind of place, with local versions (snowball fights in Hrimgard, ash-cough in Cinderhold, fried eel only by the fen and the sea).
- **Moves:** Indirectly everything: the place's own activities actually happen (target 20 to 30% of a stay's hours, measured per place by tools/lifetest.mjs).
- **How often:** Every hour in a place
- **Cost or risk:** None; gold stays about break-even (checked with lifetest).
- **Hooks into:** life.js choose() (a home weight and a reserved slot), events.js street events (region, kind), tools/lifetest.mjs per-place report, a policing check for place character
- **Art and scene:** None
- **Size:** S
- **Overlap:** None. It fixes the measured gap: smugglers, docks, boat, tattoo, mine, longhouse, noble, gardens, feast and the stage are almost never chosen.

#### Standing in every town `town-standing` (first batch)
- **On screen:** The regard each place already keeps (−50 to 100, now nearly unused) becomes five steps: Strangers, Known, Friends, Freemen of the town, Heroes of the town. Each step is marked on screen: the crier calls it in the square, the header's standing bar fills, and at the top the town gives the Company its freedom in a small ceremony.
- **Moves:** The guild: prices (a few per cent a step), better recruits and a free bed among Friends, a named friend at Freemen, first word of local quests and rumours; Heroes of the town unlocks the place's top signature reward.
- **How often:** Grows over many visits; slips slowly when ignored or after misdeeds
- **Cost or risk:** Smuggling, brawls and lost bouts cost standing; a raided town the Company was not in cools a little (as now).
- **Hooks into:** life.js placeRec.regard, services.js priceK and recruitsAt, header.js standing bar (the 29 Oct headers decision), town.js STANDING_NAME, camps.js (a forward camp cheaper among Friends)
- **Art and scene:** The crier at the notice board exists; a small plaque
- **Size:** M
- **Overlap:** town.js standing is global and comes from renown: the header should show the place's own standing. W1 town works already give regard, so works and standing add up.

#### The realm's calendar `festival-calendar` (first batch)
- **On screen:** Every place keeps its own feast days on a fixed calendar (a festival month of 28 days until M6's seasons arrive): the Eel Run at the dark of the moon, Furnace Night, the Long Hunt, Harvest Home in the villages. The journal and the realm card show what is on soon, and the Steward (or the player choosing the next stop) can aim the Company at one.
- **Moves:** Gives the player a reason to steer the journey; each feast carries its own rewards.
- **How often:** A few feasts somewhere each week
- **Cost or risk:** None in itself.
- **Hooks into:** life.js rec.fest and festName (random today), events.js townEvent (fixed dates beside the random ones), houses.js balls and fairs, the journal (arcs.js), company.js setNext and stewardNext, world/rules.js SEASON later
- **Art and scene:** Bunting, banners and lamps exist; each feast reuses a set piece in townstage.js
- **Size:** M
- **Overlap:** Seasons are M6 and the user has not moved them: the calendar runs on its own festival month now and takes up seasons later. The Guild Ball and Harvest Fair stay as they are.

#### The Cabinet of Curiosities `curios` (first batch)
- **On screen:** About 60 regional curios (a mermaid's comb from the night market, a Slag King's coin from the seam, a runestone rubbing from Hrimgard, a knotted cord from Reedmarsh), found by the places' own activities, never simply bought. Each goes home in the Company's pack and onto the archive's shelves with a line of where it came from.
- **Moves:** A collection (the design plan's 'collections with small rewards'): a full set of a region's curios gives a small lasting boon there (+2% gold or renown from its contracts, or a little help on its dice), capped.
- **How often:** A curio every few stays
- **Cost or risk:** None: never stealable, no combat power.
- **Hooks into:** a new sim/curios.js; life.js outcomes, the archive building in the Guild Quarter (shelves drawn), the Guild screen's journal, the Company's pack (proposed on the sign-offs page)
- **Art and scene:** An icon per curio in the gear-icon style; shelves in the archive
- **Size:** M
- **Overlap:** Relics (12, powers, stealable) and trophies (monster heads) stay separate; H4 livery and decor is bought, curios are found.

#### Local legends `local-legends` (first batch)
- **On screen:** Each place has one or two seeded legends (the white stag above Coldwater, the bell under Reedmarsh, the drowned ship off Gullhaven, the king in the Highmoor well). Heard as rumours, they can be looked into during a stay (a night out, a search, a short road scene), and each turns out true, a hoax, or something stranger.
- **Moves:** Quests and the Bestiary: a true legend gives a curio, a lead on a relic (never certain), a hidden entrance to a nearby site or a rare beast; a hoax a laugh.
- **How often:** One or two per place; new ones as new places appear
- **Cost or risk:** Some end in a fight or a soaking; a few hours' wound at worst.
- **Hooks into:** life.js rumourText and QUESTS (a one- or two-step 'legend' kind), the journal (a LEGENDS page), scene.js maps (woods, ruin, fen, shrine), site entrances
- **Art and scene:** Reuses road-scene maps; one legend creature per region from the monster builder
- **Size:** M
- **Overlap:** Story arcs are long and fixed; legends are short, local and seeded per realm, and never give big rewards.

#### Friends in every town `town-friends`
- **On screen:** The townsfolk the Company grows close to (already tracked per hero) become recurring characters: they come to the inn when the Company arrives, walk a while with a hero, send word when they wed or fall ill, ask a favour, name a child after a hero.
- **Moves:** Hero mood and bonds; each friend gives a small local help (a free bed, first pick of a stall, a warning of trouble); favours become one-step quests.
- **How often:** On arrival and through a stay; news between visits
- **Cost or risk:** A friend can be hurt in a Cult raid on their town or fall out with a hero (mood); never a permanent loss for the guild.
- **Hooks into:** life.js npcRec (rel per hero, ties), worldDay news (ill, wed, death already told for people the guild knows), lifesheet.js, tap-to-follow
- **Art and scene:** None new
- **Size:** M
- **Overlap:** C4 heroes' wishes is about the heroes' own families; friends are townsfolk. Must not double the feed lines worldDay already writes.

#### Towns that compete `town-rivalries`
- **On screen:** Neighbouring places keep old rivalries: Highmoor and Saltmere (court against harbour), Cinderhold and Hrimgard (iron for furs), Reedmarsh and Fenwick (eel rights), Millbrook and Thornby (the better inn on the road). A great deed for one makes its rival a little cooler and sometimes sends that town's champion to challenge the Company at its next feast.
- **Moves:** Standing in two places at once; a challenge (a bout or a contest, told plainly); trade between them moves prices.
- **How often:** Now and then, after deeds
- **Cost or risk:** Winning for one town can cost a little standing in the other.
- **Hooks into:** life.js placeRec regard and price, events.js townEvent (a challenge), the calendar
- **Art and scene:** None new
- **Size:** S
- **Overlap:** None.

#### Known by name `local-epithets`
- **On screen:** A hero who does enough in one place earns a local name: Brann the Eel-King in Reedmarsh, Maud the Saltmere Lantern, Oswin of the Long Hunt. Townsfolk greet them by it, bards use it, and it sits on the hero page.
- **Moves:** Hero: a local title with a small upside in that region (mood, a little help on local dice); renown once.
- **How often:** Once per hero per place
- **Cost or risk:** None.
- **Hooks into:** the hero page popup, voices.js greetings, town standing
- **Art and scene:** None
- **Size:** S
- **Overlap:** Scars are traits with an upside and a downside; a title is only an upside and only local.

#### The Pilgrims' Way `pilgrims-way`
- **On screen:** A chain of seven temples and shrines across the five regions, each with its own saint and blessing. A pious hero (or the Company's cleric) has a pilgrim's scrip stamped at each, and walking the whole Way earns the Pilgrim's Badge.
- **Moves:** Hero: mood, and a lasting trait (Pilgrim: mood recovers faster, a little help on faith's dice); feeds the faith need in the life engine.
- **How often:** Once per hero, over months
- **Cost or risk:** None; it only shapes where a pious hero hopes to go (the Steward weighs it).
- **Hooks into:** life.js pray and blessing, temple and shrine services, the journal, stewardNext
- **Art and scene:** A saint's statue at each shrine (statue_small exists)
- **Size:** S
- **Overlap:** L3 Ascension rites (after the end game) include pilgrimages; the Way is before the end game and once per hero.

#### Local crafts against the weather `local-craft`
- **On screen:** Each place's craftsmen make one thing nobody else does: Hrimgard fur linings, Reedmarsh oilcloth, Cinderhold ash veils, Saltmere sharkskin grips, Highmoor silk padding. Fitted to a piece while the Company stays, it shows on the hero and helps in the dungeon weather it is made for.
- **Moves:** Gear: one fitting per piece, a small resistance to one dungeon weather (frost, flood, fog, ash or drafts, which wxMods already make heroes feel).
- **How often:** A fitting takes a few hours of a stay
- **Cost or risk:** Gold at local prices; a new fitting replaces the old.
- **Hooks into:** run.js wxMods and visitWeather, items.js (a fitting on an item), gearart.js (a lining or wrap on the sprite), the tailor, armourer and longhouse
- **Art and scene:** A small overlay per fitting on the paper-doll gear
- **Size:** M
- **Overlap:** The forge's sockets, gems and tempering raise power; fittings only blunt the weather, one per piece, so they never stack with gems.

#### The houses' seats `house-seats`
- **On screen:** The three noble houses' seats, named today but not on the map (Varrow Mill, Ashcombe Hall, the Morrandt Keep), become places the Company can stay: a manor and its village, where the house holds court, hunts and feasts.
- **Moves:** A house's reputation; the house's own feast days on the calendar; a patron contract asked in person; the house's perk shown where it comes from.
- **How often:** Visits; feasts on the calendar
- **Cost or risk:** None beyond the road.
- **Hooks into:** world.js PLACES (a 'seat' kind), citymap.js, houses.js, the calendar
- **Art and scene:** A manor scene in each house's style (manors exist in Highmoor)
- **Size:** L
- **Overlap:** P1 patron of a house (Treasury II) is gold; the seats are places. The Guild Ball stays in Greywater's square.

## 5. Recommended first batch

Fourteen ideas, picked for depth per unit of work: four realm-wide foundations that every later place idea plugs into, then cheap signatures across the map (a city, a port, the fen, the home town, a village road, every village, the fairs), then three watchable scenes, then legends. Each of the twelve lasting places gains at least one thing of its own in this batch through the foundations (the home weight, standing, the calendar) and the signatures.

| Idea | Place | Size | Cadence |
|---|---|---|---|
| The King's Lists (`hm-kings-lists`) | highmoor | M | A bout each visit; a crowning each festival month |
| The night fish market (`sm-night-market`) | saltmere | S | Nightly while the Company is in Saltmere |
| The deep seam (`ch-deep-seam`) | cinderhold | M | Shifts on any day; a breakthrough every few visits |
| The Long Hunt (`hg-long-hunt`) | hrimgard | M | Each festival month, on the calendar |
| The Eel Run (`rm-eel-run`) | reedmarsh | S | Each festival month, on the calendar |
| Tall tales at the Drowned Lantern (`gw-tall-tales`) | town | S | Weekly |
| Who's at the inn tonight (`mb-notables`) | millbrook | S | Each night in Millbrook |
| Harvest Home (`vil-harvest-home`) | villages | S | Every few festival months in each village (at harvest once M6's seasons arrive) |
| The fortune-teller's tent (`fair-fortune`) | fair | S | Once a fair |
| Place first (the life engine's tilt) (`place-first`) | realm | S | Every hour in a place |
| Standing in every town (`town-standing`) | realm | M | Grows over many visits; slips slowly when ignored or after misdeeds |
| The realm's calendar (`festival-calendar`) | realm | M | A few feasts somewhere each week |
| The Cabinet of Curiosities (`curios`) | realm | M | A curio every few stays |
| Local legends (`local-legends`) | realm | M | One or two per place; new ones as new places appear |

### Order
1. **Place first** (`place-first`, S). The cheapest, broadest change and the measure for everything after it: a home weight and one reserved slot for each place's own activities, region and kind tags on street events, and a per-place report in `tools/lifetest.mjs` (target: 20 to 30% of a stay on the place's own things; gold still about break-even). Fix the lanterns slip at the same time.
2. **Standing in every town** (`town-standing`, M). Gives regard its five steps and its rewards, and the header its own town's standing. Every later idea pays out in it.
3. **The Cabinet of Curiosities** (`curios`, M). The collection the signatures fill; it rides home in the Company's pack (already proposed on the sign-offs page; if the pack is not approved, curios go straight to the archive).
4. **The realm's calendar** (`festival-calendar`, M). Fixed feast days per place in a festival month, shown in the journal and on the realm card, weighed by the Steward. Needs a word with the user, since seasons were kept for M6: this runs without seasons and adopts them later.
5. **Cheap signatures, in one pass:** the night fish market (`sm-night-market`), the Eel Run (`rm-eel-run`), tall tales at the Drowned Lantern (`gw-tall-tales`), who's at the inn tonight (`mb-notables`), Harvest Home (`vil-harvest-home`), the fortune-teller (`fair-fortune`). All S, mostly life-engine activities and `townstage.js` set pieces with existing art.
6. **Three scenes to watch:** the deep seam (`ch-deep-seam`), the Long Hunt (`hg-long-hunt`), the King's Lists (`hm-kings-lists`). M each; they use `scene.js`, the monster builder and the combat engine's summary bout.
7. **Local legends** (`local-legends`, M), last, since it draws on the curios, scenes and the journal.

Sizes in total: 7 S and 7 M. As with everything, each engine takes a pass before release: the policing engine (a place-character check per place, every new curio and feast with its text and art, no "...", nothing counted in the journal), continuity (nobody joins a feast in a place they are not in; a hunt party leaves and comes back together), logic and realism (feasts at sensible hours and weather; nobody fishes through ice in summer once seasons arrive), the UI audit (the standing step, the calendar and the cabinet fit one phone screen), and balance (`tools/balance.mjs`: renown from feasts and the Lists capped so the end game stays at about three months; gold about break-even).

### Next after the first batch
The rest of the city signatures (court day, the Beggar King, the Free Traders, the cutters' marks, the skald's saga, holmgang, the knot cords, the militia), the village trios, the fairs' prize ring, mummers and beast show, the caravan ride-along and the war-camp sortie; then the bigger pieces (the island run, the houses' seats). Gullhaven's lifeboat and Coldwater's pass log are good candidates for the second batch because they make weather matter to the journey.

### Questions for the user (at most three)
1. May the calendar run on its own 28-day festival month now, with M6's seasons taking it over later?
2. Should the Steward steer the Company towards feasts by itself (by the Charter), or only show them and leave the choice to the player?
3. Curios: go home in the Company's pack (proposed in round 4) or straight to the archive?
