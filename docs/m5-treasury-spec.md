# The Treasury: spec (signed off 29 Oct)

The user approved every idea on the Treasury page (https://claude.ai/artifact/9Gi5jskCyj4s3345jKz3GD) except P3 (bounties), "as long as no overlap issues", in the suggested order, and asked that **every engine takes a pass at everything** so each one works and blends into the game neatly, detailed and expansive.

## Why
Late in the game a guild earns about 10,000 gold a day and spends about 7,000; once every room is built (about game day 1,000) it banks 2,000 to 3,000 a day and holds 4 to 7 million by the end game, with nothing to spend it on (long road, iq-m5-031).

## Guardrails (all items)
- **Costs grow with the guild.** Every price is a base times `priceScale(g)` (sim/town.js), so a sink that matters at day 300 still matters at day 4,000. Big works also scale with the place's size.
- **The road stays three months.** Nothing bought gives renown or levels beyond small, capped amounts (a festival's renown is capped per season; a commission is capped at the grade's rarity and the hero's level + 5; trainers work within the level pace).
- **Seen and optional.** Every spend is a line in the Steward's books (`sim/steward.js` day books: a new `treasury` column) and on the Guild screen. The Steward spends only by the Purse: Build on works, rebuilding, chapter houses, the Games; Arm on commissions, scar care, the auction; Save on the crusade fund. Never below the reserve; the Charter's BUILDING AND HIRING switch covers these too.
- **Realistic.** Works are built by workers over days, seen in the town scene; nothing appears from nowhere (continuity). Investments can go wrong but never ruin the guild (hard but fair).
- **No overlap.** Each item has one home in the code and one place in the UI; where two meet (a town work and a Cult raid on the same town, a chapter house and the hall), the rule is written below.

## Treasury I (iq-m5-037, after the World Builder engine, iq-m5-034, buildings and town services, iq-m5-035, and the hall rethought, iq-m5-036)
- **W1 Town works (`sim/works.js`, new; new buildings and pieces are placed by the World Builder engine).** Each place offers works by its kind, size and services: a well or fountain (villages and towns without one), paved streets, a bridge (river districts), a temple roof or a new chapel (temple or chapel service), a watchtower, town walls (towns and cities), a new district (cities: a market quarter, a craft quarter). Each: cost (base × size × priceScale), days to build, workers and scaffolding in the town scene (`CityMap` reads the works: a work site while building, the finished piece after; city layouts stay deterministic from the place id plus its finished works), and effects: regard, lower prices, a new service where it makes sense, Cult raids on that place halved by walls. State `g.realm.works[place] = [{id, start, done}]`. UI: the town's sheet gets a WORKS tab (fund, progress, what it gives). The Steward funds one at a time by the Build purse when the surplus is there.
- **W2 Rebuilding.** A Cult-raided place (`changes.js` `rec.raided`) now stays scorched (burnt stalls and roofs in the town scene) until rebuilt, by the town slowly (weeks) or by the guild (cost, days, workers). Rebuilt with the guild's gold, the place remembers: regard, a shrine with the Company's names, a quest or a recruit. A place under rebuilding cannot be raided again until done (overlap rule).
- **C1 Commissions (`sim/forge.js`).** With a master employed, order a named piece for one hero and one slot: weeks of work, materials sent for (the Steward buys short ones), a story at the handover (feed and a hall moment). The piece is the best rarity the hero's grade allows, power at the hero's level + 5, a unique name and a line of history; one commission at a time per master.
- **C2 Scar care (`sim/town.js`, temples).** At a temple (Greywater or any place with one), a scarred hero can be tended over days while the Company rests there or at the hall: the scar's downside fades, its upside stays (`h.scarCare[id] = done`). Cost per scar by priceScale.
- **H2 Chapter houses (`sim/chapter.js`, new).** Buy a guildhouse in a city (one per city): it becomes a home place. The Company rests and mends there as at the hall (mending at infirmary tier 1 unless upgraded), a squad can be based there (its contracts from that region), the Steward can send the Company there instead of the long road home. Upkeep a day. In the town scene it is a building with the guild's banner, open when the Company is in. Overlap rule: the hall stays the one place for raids, the vault, the forge and building rooms. A chapter house replaces a forward camp in its city (iq-m5-035): where one stands, the Company uses it and no camp is offered.
- **K3 The auction house (`sim/auction.js`, new).** In the capital, a weekly auction of 4 to 6 lots (relics, skill tomes, perfect gems, unique pieces, a master's contract), each with a reserve; rival guilds bid by their gold and wants (simulated, seeded); the player bids on the auction sheet, the Steward by the Purse (Arm). Prices rise with the guilds' wealth. Relics won by rivals are held by them (M6 raids). Results in the feed.
- **F1 The Ironquill Games (`sim/games.js`, new).** Once a season the guild may host a festival in a city: two days of tourney, archery, a mêlée and a fair; rival guilds take part; Company heroes compete (bouts settled on the combat engine's summary); crowds, stalls and banners in the town scene, watchable with the WATCH chip. Regard everywhere, a little renown (capped), trophies, and a story.
- **P2 The crusade fund (`sim/cult.js`).** A realm-wide campaign against the Ashen Cult the guild pays into (any amount; the Steward under Save): soldiers on the roads (fewer Cult road raids), wardens at temples, spies; the Cult's daily rise slows while the fund runs, and its last tale opens sooner. A meter on the Guild screen's houses tab.

## Treasury II (iq-m5-046; written 31 Oct, when Treasury I shipped)
The user approved every idea on the Treasury page (29 Oct) "as long as no overlap issues", with every engine taking a pass. Each item below has one home in the code, one place in the UI (the Treasury sheet, now in five tabs: BOOKS, WORLD, COMPANY, HOLDINGS, POWER) and one name in the books (`TRE_ITEMS`); the guardrails above hold for all of them. Prices are a base times `priceScale` (sim/town.js): the gold figures here are the base. Nothing in Treasury II gives levels; only a monument's unveiling gives renown, inside the Treasury's season cap. Each item opens at a rank, so the first weeks of a new guild are exactly as before, and the Steward spends on it only by its Purse, out of what is left over, one Treasury act a day.

Why more Build sinks: on the long road (`tools/treasurybal.mjs`, the Build Purse) Treasury I takes about 450 gold a day, but the surplus grows to 1,300 to 1,800 a day from day 1,500 and gold still reaches about 2.3 million: a town has only so many works. Treasury II's Build items (villages, roads, wings, estates, livery, monuments) are sized to take most of the rest, and several carry a daily keep, so the late surplus has a standing home.

### W3 Found a village (`sim/villages.js`; Build; rank B)
- **What.** The guild founds a village of its own by a road. Three spots are offered at a time (by the realm's seed and the villages already founded; each by a road, clear of places, rivers and the sea) and four names (from the country and the guild: Quillford, Brann's Cross). Settlers set out from the nearest town and arrive in a day or two: nothing stands there before they do.
- **Cost and time.** 260,000, paid at once to the settlers' reeve. A settlers' camp of tents (14 days), then a village (an inn, a shrine, a notice board, a well), then from day 42 grown (a tavern with recruits, a smithy, a market and a chapel whose healers tend the wounded).
- **Effects.** A lasting place on the map, never gone: the Company can stay, rest, mend (once grown) and hire there; its standing starts at Friends and its prices are a little lower for the guild. No renown, no levels.
- **State.** `g.realm.dyn.places` (a new village with `guild: true`, `stage`, `founded`, `grows`, `until: null`), `g.realm.tre.villages`.
- **UI.** TREASURY, WORLD: FOUND A VILLAGE (the spots, NAME to change the name, FOUND), and each founded village with its stage. The town scene and the realm map draw it like any village (tents first).
- **Overlap.** The changing world's own new villages (`sim/changes.js`) carry on as before and are not counted with the guild's; neither is placed near the other. Town works are not offered in a guild village: its growth is its works. A settlers' camp is never raided (camps never are); a grown village can be, like any new village, and new places do not stay burned. At most three guild villages.

### W4 Roads, bridges and waystations (`sim/roads.js`; Build; rank C)
- **What.** The stretches of road the guild uses (each road between two waypoints on the quickest roads from the hall to the towns the Company knows, the busiest first): pave a stretch, bridge it where the road crosses a broad river by ferry, or raise a waystation inn on a long stretch.
- **Cost and time.** Paving 5,000 for every 100 paces of road (a day of work for every 40 paces) and 2 a day for every 100 paces to keep; a stone bridge 60,000 (18 days) and 15 a day; a waystation 50,000 (14 days) and 40 a day. At most six waystations. Every road work has its keep (menders, a mason, a warden and a cook): unpaid for three days it goes unmended (no quicker, the inn shut) until paid, never undone. Once the stretches the guild uses are done, the Steward goes on to the realm's other roads, the longest first.
- **Effects.** Faster journeys for everyone on that stretch (`sim/travel.js`): paved, 15% quicker on foot and 8% by coach; bridged, 10% quicker (no wait for the ferry). Safer: a journey whose road passes a waystation meets dangers 40% less often (`sim/events.js`). The realm map draws the paved stretch, the stone bridge in place of the ferry and the waystation with the guild's pennant; road works show stone, a cart and builders while they last.
- **State.** `g.realm.roads[stretch] = {pave, bridge, inn}`, each `{start, until, done, by}`.
- **UI.** TREASURY, WORLD: ROADS (each stretch the guild uses, with PAVE, BRIDGE or INN).
- **Overlap.** Travel plans are cached by the roads' state, so a finished stretch is used at once. A waystation is not a forward camp: the Company never stops there for long; it only makes the road safer. Couriers, squads, rivals and the household's errands use the same roads and are quicker too.

### F2 Monuments (`sim/monuments.js`; Build; rank C)
- **What.** A statue of the Company in the square of a town it saved (one where it drove off the Cult, rebuilt what the Cult burned, or is counted among the Heroes of the town), and a founders' memorial in the Guild Quarter's square.
- **Cost and time.** A town's statue 45,000 by the town's size, 16 days; the memorial 80,000, 20 days.
- **Effects.** Seen for good: placed by the World Builder (`world/works.js` monument) in the town's square, the memorial in the hall's square (`sim/hallgrid.js`). Regard in that town; its unveiling is told in the feed and a rival guild remarks on it on the wall; a little renown inside the Treasury's season cap.
- **State.** A works record of kind `monument` (`g.realm.works[place]`, with the Company's names when it was funded); `g.realm.tre.memorial`.
- **UI.** TREASURY, WORLD: MONUMENTS; a town's WORKS sheet lists its statue.
- **Overlap.** A statue is the town's masons' work: one work at a time in a town, as for town works, but it does not count among the town's works (a town's needs come first) and is offered only where the layout has room (`world/towns.js` canBuild). One a town. The memorial stands clear of the square's way through and its centrepiece.

### C3 Famous trainers (`sim/trainers.js`; Arm; rank C)
- **What.** A swordmaster (knights), a master archer (rangers), an archmage (mages) or a field surgeon (clerics) comes to stay a week at the hall.
- **Cost and time.** 10,000 a week; they arrive the next morning.
- **Effects.** Every hero of that calling who spends a day or more at the hall during the week takes a lesson: one of the skills they carry rises a rank (+15% power), the lowest first, never past rank 5, at most two lessons a hero in all. No XP, no levels. The trainer is seen in the training yard.
- **State.** `g.realm.tre.trainer = {kind, from, until, hours}`, `h.lessons {skill: n}` (read by `sim/skills.js known`).
- **UI.** TREASURY, COMPANY: TRAINERS (HIRE by calling, who would learn, the lessons given).
- **Overlap.** Skill books (a rank a book) and lessons (a rank each, two a hero) are kept apart and both count; rare skills take no lessons. Training XP in the yard (a hero's job) is unchanged.

### C4 Heroes' wishes (`sim/wishes.js`; Arm; rank C)
- **What.** Now and then a hero who has served a month or more asks for something of their own: a horse, a debt cleared, a gravestone for a mentor, a portrait in the hall, a fine instrument, a gift to their home temple, an apprenticeship for a nephew, a feast for their home village, a house for a sister, a wedding.
- **Cost and time.** 1,000 to 15,000 by the wish; a wish waits 30 days. At most three open at once, about one every three to five months for each hero.
- **Effects.** Granted: spirits lifted at once, and for good the hero is contented (their mood rests a little higher, a little more for a second wish, no more after that); told in the feed. Let go: a small dip in spirits, never more.
- **State.** `g.realm.tre.wishes = [{hero, kind, day, until, cost, state}]`, `h.granted`.
- **UI.** TREASURY, COMPANY: WISHES (GRANT).
- **Overlap.** Mood from wishes adds to the Trophy hall's and the cooks' but stays small; it is not a trait (a hero's voice and traits never change).

### C5 Squires (`sim/squires.js`; Arm; rank C)
- **What.** Each hero of the Company may take a squire who rides with the baggage, binds wounds and learns the trade.
- **Cost and time.** 30 a day in wages while they serve.
- **Effects.** The hero's wounds mend a tenth faster wherever they are. After 70 days the squire is ready: raised to the guild as a hero of the master's calling, a few levels under the guild's, with one of the master's traits, and walks to the hall once a bed is free (else serves on until one is). Squires never fight; unpaid for three days, a squire goes home (no harm done).
- **State.** `h.squire = {name, since}`.
- **UI.** TREASURY, COMPANY: SQUIRES (TAKE A SQUIRE for each Company hero without one, and how far each has come).
- **Overlap.** The household's apprentices are the forge's (they live in the lodge, on the household's books); squires belong to a hero, go where the hero goes (to the healers too) and are booked under the Treasury. A squire raised to the guild is a new hero, never a levelled one.

### H1 New wings (`sim/wings.js`, plots in `sim/hallgrid.js` WINGS; Build; rank B)
- **What.** Five new buildings for the Guild Quarter on ground the old estate never built on (two inside the wall, three outside it by the road, two cells clear of everything): a library beside the archive, an observatory tower, a hall of heroes, a menagerie and a bathhouse.
- **Cost and time.** 120,000 to 200,000 each and 100 to 220 a day to keep (the menagerie's beasts eat most); raised in scaffolding over 20 to 30 days, one at a time.
- **Effects (small, for good).** Library: the scholars' studies (K1) take two thirds of the time and cost a fifth less. Observatory: the Steward reads the weather ahead: storms no longer make ambushes likelier and weather's mishaps on the road are 30% rarer. Menagerie: live beasts studied up close: the Bestiary counts kills a tenth higher. Hall of heroes: every hero's mood rests a little higher at the hall. Bathhouse: moods at the hall settle a tenth faster. Unpaid for three days, a wing is shut (its boon sleeps) until paid, never sold.
- **State.** `g.realm.tre.wings[id] = {start, until, done, shut, unpaid}`.
- **UI.** TREASURY, HOLDINGS: WINGS (BUILD); the hall view draws each wing (grey stone and slate, scaffolding while raised).
- **Overlap.** Wings are not rooms: no tiers, no part of the hall's condition or of a raid's goals; the rooms come first (the Steward's floor holds the next room's price). The library holds books, the archive (a room) keeps the boss lore. The bathhouse is for the hale; the infirmary's spa tends the wounded. The hall of heroes is not the trophy hall (trophies stay there).

### H3 Estates (`sim/estates.js`; Build; rank C)
- **What.** Farmland, a vineyard, a mine or a lumber camp by a known lasting place whose country fits, run by a steward the guild pays.
- **Cost and time.** 90,000 to buy (by kind) and 50 a day for its steward; it starts yielding after a week.
- **Effects.** Each week a yield: grain and wine sold (gold), the vineyard's casks also lift spirits at the hall, the mine's ore and the lumber camp's offcuts as materials for the forge. Seasons vary (a good harvest, blight, a cave-in, a fine vintage). On average an estate returns about two thirds of what its steward costs, never its price: a slow return, never a money engine (the policing checks it). At most four estates, one a place.
- **State.** `g.realm.tre.estates[place] = {kind, bought, from, last, shut, unpaid}`; yields in the ledger as Estates and ventures (`IN_KINDS.holdings`).
- **UI.** TREASURY, HOLDINGS: ESTATES (BUY by each known place); the realm map draws the estate by its place under the guild's pennant.

### H4 Livery and decor (`sim/livery.js`; Build; rank D)
- **What.** The guild's colours (eight heraldic pairs) and five pieces of decor: banners down the lanes, flower beds, lamps along the lanes, trophy cases in the trophy hall, and the Company's own standard.
- **Cost and time.** New colours 12,000; decor 20,000 to 40,000 a piece; ready in a few days.
- **Effects.** Purely for looks, shown where the guild goes: the hall's banners, the chapter houses' and the wings' banners, the guild's pennants and labels on the realm map; the decor in the hall view; the standard carried by the Company on the realm map. Nothing in the simulation reads them.
- **State.** `g.livery = {cols, decor: {id: {start, ready}}}`.
- **UI.** TREASURY, HOLDINGS: LIVERY AND DECOR.

### P1 Patron of a house (`sim/houses.js`, patronage; Save; Sworn)
- **What.** Once a house counts the guild as Sworn, the guild may become its patron: gifts, sponsoring the house's next Guild Ball, a dowry for a match.
- **Cost.** A gift 6,000 (+100 patronage); sponsoring a ball 20,000 (+250; once a ball, and more guilds come); a dowry 60,000 (+400; once a house).
- **Effects.** At 1,000 patronage the house grants a title and a perk, and a seat at its table: Knight-Captain of Varrow (the hall's keep 5% less: Varrow's granaries), Warden of the Ashcombe Roads (dangers on every road a fifth rarer), Shield of Morrandt (the Ashen Cult rises a tenth slower: a voice at the war council). A perk sleeps while the house's favour is under Trusted.
- **State.** `g.realm.houses.pat[house]`, `.titles`, `.dowry`.
- **UI.** The board's HOUSES tab and TREASURY, POWER: PATRONAGE.
- **Overlap.** Favour (0 to 1,000, from deeds) is never bought: patronage only starts at Sworn. The titles' perks are apart from the Trusted perks and from the crusade fund (Morrandt's stacks with it, both small).

### K1 Scholars and cartographers (`sim/scholars.js`; Arm; rank D)
- **What.** Scholars study a monster family; a cartographer surveys a charted site before the Company goes in.
- **Cost and time.** A study 8,000 by the family's tier, 12 days (8 with the library); a survey 5,000 by the site's grade, the cartographer's journey there and three days of work.
- **Effects.** A study adds to the Bestiary a tenth of what its next tier asks (once a family a tier; it never completes a chapter: the roles and champions must still be met). A survey holds for 45 days: contracts there know the first two traps of each floor, and the Steward reads the odds at the lair door surer (+8%).
- **State.** `g.realm.tre.studies`, `g.realm.tre.surveys[site] = {start, ready, until}`; a survey reaches a contract as `trip.mods.survey` (`sim/run.js`).
- **UI.** TREASURY, POWER: SCHOLARS AND CARTOGRAPHERS (STUDY by family, SURVEY by site).
- **Overlap.** The Map Room charts which sites the guild knows (a survey needs a charted site); the archive keeps the boss lore heroes learn in a fight. A fortune-teller's warning and a survey mark the same traps without counting twice. The summary model (time away) does not read surveys, like the porters' supplies.

### K4 Trade ventures (`sim/ventures.js`; Save; rank C)
- **What.** Back a caravan between two known towns, or a ship's cargo between two ports; it travels the real roads and sea lanes (`sim/travel.js`) and meets the road's fortunes.
- **Cost and time.** A share of 15,000 or 45,000, and the broker's 4%; the journey's own time and two days' trading. At most two under way; the Steward (Save) backs a small share now and then, a fortnight after the last came home.
- **Effects.** Usually a modest return (5 to 12%), sometimes a loss (bandits, a wreck: part or all of the share) or a windfall; on average a little under what was put in once the broker is paid: never a money engine. A feed story either way. Returns in the ledger as Estates and ventures.
- **State.** `g.realm.tre.ventures = [{id, from, to, mode, stake, start, until, fate, told}]`; the fate is drawn from its own seeded stream when it sets out and told when it happens.
- **UI.** TREASURY, POWER: TRADE VENTURES (three routes a week, SMALL or LARGE); the realm map draws the guild's wagon or ship under its label.
- **Overlap.** Ventures carry goods, never items: the trading post sells adventurers' finds and the auction its lots; the changing world's caravans are their own.

### Every engine's pass (Treasury II)
- **Policing** (`tools/police/treasury.mjs`): words and tips with how for every item, a handbook page for each chest; costs scale; wing plots inside the Quarter's meadow and clear of buildings, lanes and grounds; a statue fits every town; villages and roads on real spots and stretches; estates and ventures are sinks on average; a late guild with the player's hand on every item, and then under each Purse: every item finishes, the books balance, nothing gives levels, renown under its cap, continuity.
- **Continuity:** a guild village never goes; a squire is where their hero is; a wing, a road work or a statue never shows before it is paid and begun; a venture exists once.
- **UI audit:** every Treasury tab and the sheets it opens.
- **Balance** (`tools/balance.mjs 6 60`: unchanged; the long road under each Purse): the end game still lands at about three months, and gold no longer piles up under Build.

## With M6, and after the end game
R1 fortifications, R2 ransom and insurance, R3 war chest, P4 mercenaries and allies (M6). L1 pensions and heirs, L2 the new realm's founding fund, L3 Ascension rites, K2 expeditions (after the end game).

## Every engine's pass (before each release)
- **Policing (`tools/police.mjs`):** data: every work, lot kind and festival event has its art and text, nothing reads "..."; sim: costs scale (a work at day 300 and at day 4,000 is a similar share of a week's income), the books balance, renown from spending stays under its cap, no work is funded twice, a rebuilding place is not raided, chapter houses never hold the vault or rooms; the advisor measures how much of the late surplus the Treasury absorbs (target: most of it, with gold still able to grow slowly) and proposes changes.
- **Continuity (`sim/continuity.js`):** the Company only rests at a chapter house it is in; workers and finished works never appear before they are paid and built; a commissioned piece exists once.
- **Logic and realism:** works take days and people; the Steward never spends below the reserve; a town's prices and regard move with what was built there.
- **UI (`tools/uiaudit.cjs`):** the new sheets (WORKS, the auction, the Games, the crusade meter, the treasury books) fit one phone screen with no clipped or overlapping text.
- **Balance (`tools/balance.mjs`, the long road):** the end game still lands at about three months; gold no longer piles up.
