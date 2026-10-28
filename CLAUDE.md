# Ironquill: project memory for Claude Code (from the handoff, 27 Oct 2026, M5 steps 1–6, the feel step, the Company, the 28 Oct feedback pass, the living look, skills and the UI engine, the wider world and a changing world done, plus the grand hall)

Claude Code loads this file at the start of every session. Every plan, spec and milestone doc is in this repo:
- `docs/design-plan.md`: the full design, every engine, the roadmap table and every confirmed decision (exported 27 Oct from the Docs artifact, rev 82; the three step-3 decisions added in both, doc rev 83). The Docs artifact stays the live version; when a decision changes, update both.
- `docs/m4-realm-spec.md`: the M4 spec (levels, grades, rank, the map, the town, time away).
- `docs/m4-realm.md`: what M4 built.
- `docs/m5-living-spec.md`: the M5 spec, **approved 27 Oct** with the user's changes (rivals rise and fall, sites have several entrances, monsters are open-ended).
- `docs/m5-living.md`: what M5 has built so far, and what's next.
- `README.md` (M1), `docs/loot.md` (M2), `docs/m3-people.md` (M3), `docs/boss-playbook.md`: what each earlier milestone built.
- `docs/ai-engine-v2.html`: the hero AI engine design.

## What it is
- Ironquill is an autonomous guild-manager game that runs as a home-screen web app (PWA). It uses pixel art and isometric dungeons, and the party plays on its own. The player manages the guild, the hall and the gear.
- Live site: https://ironquill-eaa9f.web.app (Firebase project `ironquill-eaa9f`). **Not deployed yet**; the user will say when.
  - Deploy with `firebase deploy --only hosting,firestore:rules`.
- Latest build: version `iq-m5-028` (`main` of this repo).
- Sign-offs page (the user answers there; read with `ArtifactData` list, collection `answers`): https://claude.ai/artifact/2jP1tcX2AnWJU5UD5mjLoW
- Hero sheet designs (28 Oct, the user picked A and A): https://claude.ai/artifact/MFrCWQFt3iFoyH2iy4KndE
- Plan status page (28 Oct): https://claude.ai/artifact/RerxKxe1CfA1nH9YCppu6m
- The wider world (signed off 28 Oct; spec `docs/m5-world-spec.md`): https://claude.ai/artifact/XapNH6bppSF7Uo6bz6GP8B
  - Playable preview artifact: https://claude.ai/artifact/ByKryN5GvCsciGgAvLSXqL
    - It is the real game with `src/net/cloud.js` replaced by a local-save stub (no Firebase, no sign-in) and the font inlined. Republish steps are under "Working from this repo".
- **Source of truth:** this GitHub repo (`TheOfficialAK/ironquill`). Commit each milestone step with the `APP_VERSION` token in the message.
- Live design plan, a Docs artifact: https://claude.ai/artifact/EmYTzvqpyg3ibCcFkAPqQr (copy in `docs/design-plan.md`)
  - Roadmap table `m4k8pv8z5hg.49084`.
  - Decisions table `m4k8pv8z5hg.38921`.

## User rules (standing)
- English only.
- Ask at most 3 clarifying questions.
- Don't over-apologise: fix it and say what changed.
- Don't change anything the user didn't ask for without approval.
- Comparisons of plans or costs go in an HTML file.
- No football content.
- Anything "still to flesh out" needs the user's input or sign-off.
- **Single player:** the game is locked to alastairkhoolt@gmail.com, and rival guilds are simulated.
- **Feel:** it must feel like a native app: no page drag, zoom, bounce or scrollbars, and everything fits on one screen.
- **Text (27 Oct):** every text is shown in full, never cut short with "...": wrap it and let the card grow. Anything that doesn't fit goes on pages with clear left/right arrows (`pagedBlocks`/`pager` in `hud.js`), never a scroll bar. The UI audit flags any line wider than its room ("cut short").
- **Dice:** D&D-style d20 rolls add extra chance to saving throws and perception checks. **Show them in plain English** (28 Oct): the user doesn't play D&D ("LUCKY! SHRUGS IT OFF", "SPOTTED IT"), never DCs or "natural 20".
- **M4 (27 Oct):**
  - Progression must be detailed and hard to cap.
  - The game must feel alive and meaty to watch, even though it runs itself.
- **Before the live launch:** wipe everything; the guild starts from absolute zero.
- **World design (27 Oct):** every map, zone and view must be lush and full of environmental assets, with realistic-looking assets, NPCs and other heroes. Read as detailed, lifelike pixel art in the existing style. This applies to the realm map, the town, the hall and the dungeons.
- **The Company's journey and the world (27 Oct):** the player only guides the Company's journey: when it is outside a dungeon at login, the player can choose where it goes; everything at each place is autonomous, a live adventure the player pops into and watches. Every town and location must be richly detailed, with NPCs and other guilds where they fit. Besides plentiful main cities, new places appear from time to time so places and people stay fresh. Scale: a Witcher 3-sized map, and more. Applies from iq-m5-012 on.
- **Never suggest starting a new chat:** context compacts on its own.
- **Continuity (28 Oct):** everything must flow and make sense: nobody appears anywhere without travelling there; the wounded stay with the Company (they never go home alone); `tools/continuity.mjs` must print "no breaks" before a release.
- **Towns (28 Oct):** Ragnarok-like closed buildings: homes stay shut; a key building opens only while heroes are in it or beside it. Towns are planned (squares, fountains in big cities, yards, lanes, churchyards), never packed wall to wall.
- **Realism engine, crowds (28 Oct):** the realm map never looks artificially crowded: a crowd budget per view (about 4 traveller groups by day, 2 by night, 2 rival parties); parties carry guild tags.
- **Journal and map (28 Oct):** never show how many quests or steps there are (the road to the end stays unknown); world assets must have depth (relief, cast shadows, light), never look like flat stickers.
- **Sign-offs, round 2 (28 Oct):** all approved with notes: the Events and Quest Engine more robust and detailed; dungeon puzzles smart, not repeated across dungeons often, long enough to enjoy watching; more rare skills and class skills unlocked earlier; trophies always neat; the end game plus one unique requirement; levelling a touch slower.
- **Sign-offs, round 1 (28 Oct):** faster levelling (level 100 should feel attainable, not a year); travel by day (camp by the road at night, slower in rain, fen and mountains); the Trophy hall bonus capped at +25%; a stats line on the hero page (healing shown for healers); the end game must be reachable by a casual player with time; the work order approved. Asked for, awaiting design sign-off (round 2): an Events and Quest Engine for everything outside dungeons; dungeon puzzles solved by heroes' skills and stats, and sprawling non-linear dungeons; rare, hard-to-obtain class skills and an animation and icon for every skill; how trophies are displayed as they pile up. Ranks and item power approved as proposed (28 Oct). Backup work goes to one branch, `wip/<version>` (this session cannot delete branches).
- **28 Oct feedback (standing):** gold grows at the pre-squad pace (squads hand the guild a tenth); wounds last a day at most; sheets sit at the bottom sized to their content with a BACK bar (never make the player reach for the X); pinch zoom follows the fingers; the stash keeps only upgrades (the rest is sold or salvaged) plus relics; rank, gold and renown live on the Guild screen, not the realm card; hero traits live on the hero's own page; jobs are picked from a list.
- **UI (28 Oct, iq-m5-015):** the UI engine governs every sheet: concise where it can be, one page when the content fits the screen (the Company's four never split), heights ease between tabs; everything at 0.8 of the old size; numbers in body text are tinted; the dungeon chronicle ticker shows up to 3 lines; no light ring or vignette outside dungeons and raids (the hall and town are seen whole).
- **The wider world (28 Oct, iq-m5-017):** towns are bigger than you'd think and full of people; the Company in a place lives autonomously (the life engine) and every activity gently moves the heroes, the guild, a dungeon, gear or a quest; the realm map has the hall's detail; nobody has to walk everywhere (coaches, riverboats, ferries, ships). Clouds follow the user's reference: compact, flat base, soft scalloped underside, grey only in rain or storm.
- **Realism (28 Oct, iq-m5-016):** flames sit on their torches; wall pieces spaced and never repeated side by side; jobs change only on the Heroes list; weather plays above ground (drizzle, rain, heavy rain that sends people under cover and slows travel) and is only felt below (drips, floods, vapour, ash, frost, drafts), never rain indoors; realistic clouds; ray-cast light with soft shadows; rooms of every size and shape in dungeons, the hall and towns. "Where's the realism!" is the bar for everything.
- **Look and pace (28 Oct, iq-m5-014):** look C (shadows, edge light, wall bases, floor bevels, banded light), weapons without the dark edge (legendary/ancestral ones glow in their colour); fire always flickers; squads give a quarter of their renown; time away slows (8 h full, then half to 48 h, then a quarter); raid wounds heal within a day; dungeon weather by terrain (fog in marshes limits vision).
- **Relics (28 Oct):** display-only powers (on a podium = on), stealable by raiders, rival guilds hold them too (worth raiding in M6). Never a guaranteed drop.
- **Giant bosses (28 Oct, M6):** after a cleared dungeon a massive boss may wait in the next room; the player chooses: the Company alone, call guild squads as backup, or enlist other guilds. World bosses appear at random. The monster builder makes them unique (right size and scale, own skills), never a scaled-up regular monster; arenas grow to fit.
- **Context:** keep this handoff current so a chat can be continued or restarted at any point.

## Code map (`src/`)
| File | Role |
|---|---|
| `main.js` | Fixed-step loop at 20 Hz (DT .05, PACE 1.5). Calls `squadsHour` each in-game hour; away lists come from `awayNames`. Holds the guild and the live run, which replays from seed + ticks + `ropts`. Runs the hall clock (`advance`). Drives trips: `startRun` when a party arrives, `settleRun` then `tripBack`. Time away: `beginAway` / `awayStep` / `finishAway`. Modes: hall, realm or run. Drag pans the hall and the realm; pinch or double-tap zooms the realm. Debug handle: `window.__iq` (`advance`, `away`, `testRun`, `step`) |
| `sim/realm.js` | XP curve, `powerAt`, `levelFactor`, `numScale`, `GRADES`, `RANKS` and the proving clear, the 24 `SITES`, roads and `route`, weather, `chart`, `blocked`, `pickContract`, road events, `gainXp` |
| `sim/trip.js` | The Company's journey (`realm.trip`): rest at a place (`T.place`: hall, town or a site's camp) → out (`kind` contract or move, `T.path`) → delve → camp at the site → next stop. Also `contractOpts`, `visitSeed`, road-event effects, `partyAt` |
| `sim/company.js` | The Company (`g.company.members`, up to 4, founders first): `companyParty` (fit members + stand-ins), `promote`/`dismiss`, places and roads between them (`pathBetween`, `legHours`, `placeName`), the next stop (`setNext`/`nextStop`, `realm.next`), `stewardNext`, `awayNames` (everyone out of the hall), `heroWhere` |
| `sim/relics.js` | Relics: `RELICS` (12, one of a kind), `fixRelics` (`g.relics.owned`/`shown`), `podiums` (2 + 2 per Trophy hall tier), `relicPower(g, kind)` (wired into gold, renown, mending, rests, the Cult, home advantage, salvage, the squad share, family bonuses and loot via `withRelics`), `rollRelic`/`gainRelic` (in `settle`), `stealRelic` (in `settleRaid`), `seedRivalRelics`, `holders` |
| `sim/skills.js` | Skills: `SKILLS` (10 per class: 8 by level 1/5/10/15/20/30/40/55, 2 from books only), ranks 1–5 (`known`, `rankMul`), the 4 carried (`loadout`, `toggleSkill`, `h.loadout`), books (`rollBook` in `settle`, `gainBook`; road hermit, Greywater trainer). In `run.js`: `skillStep`, `skillFx`, `buffV`, `SKILL_TUNE` (skill power and the foe offset when skills are on) |
| `sim/scene.js` | Event scenes: `buildArea` (a piece of road by map and country), `SCENES` (who is there and the beats by outcome), `TEXT_ONLY`, `sceneTitle`. In `run.js`: `newScene`/`sceneStep`/`resolveScene` (`SCENE_FOE`, `NPC_NAME`); settled at departure by `stageScenes` in `events.js`; `sceneNow`/`movedFrac` for the view; `__iq.testScene`; `tools/scenetest.mjs` |
| `sim/voices.js` | The language engine's voices: `VOICES` (12), `voiceFor(h)` (traits, else calling; founders fixed), `stampOf(name)` (catchphrase, pet word, oath), `speak(h, line, r)`; dialogue tables in `talk.js`, `hallmap.js`, `citymap.js` are keyed by voice |
| `view/uiengine.js` | The UI engine's rules: 0.8 scale (`UI_SCALE`/`ZOOM` in `main.js`), sheets sized to content up to the BACK bar (`pagedBlocks` reports its need while measuring), `sheetHeight` eases height changes; legibility via `gfx/legible.js` (`numMask`/`numTint`: numbers tinted in body text, used by `font.text`) |
| `sim/world.js` | The continent: `CONTINENT`, `VELLMARCH_AT` (Vellmarch shifted), `REGIONS`, `COAST`, `PLACES` (cities, towns, villages: kind, districts, services, pop), `SERVICES`, `WORLD_NODES`/`WORLD_ROADS`/`WORLD_SITES`, `STAY`/`stayHours`, `RIVERS`, `SEA_LANES`, `COACH_LINES`, `TRAVEL` |
| `sim/travel.js` | Journeys over roads, coaches, riverboats and ships: `planTrip` (quickest the purse allows, fares, cached), `legAt` (where on the path and how), used by `company.js` `pathBetween(a, b, g)` (carries `.hours`, `.fare`, `.legs`) |
| `sim/events.js` | The Events and Quest Engine: `EVENTS` (where, when, needs, weight, cool-down, test or outcomes, fx), the director (`fixEvents`, `g.ev`: seen, tension, log), `roadEvents`/`fireRoad`, `streetEvent`, `townEvent`, `TOWN_TITLE` |
| `sim/arcs.js` | Story arcs: `ARCS`, `fixArcs` (`g.arcs`: on, done, choices, touched), `arcDay` (from `changes.worldDay`), `arcHour` (from `lifeHour`), `arcAfterContract` (from `settle`), `arcRoad`/`arcRoadDone` (via `events.js`), `arcSites`/`arcVisit` (the Steward), `arcMarks` (map), `journal` (Guild screen) |
| `sim/life.js` | The life engine: `population` (1,040 named people), `lifeHour` (hourly, the Company's activities in a place), `lifeNow`, `lifeAfterContract` (quest steps), `questSites`, daily town life; `view/lifesheet.js` draws THE COMPANY HERE and building sheets; `tools/lifetest.mjs` balances it |
| `sim/changes.js` | A changing world: `worldDay` (lairs, ruins, caravans, war camps, fairs, new villages; Cult raids on towns), `syncDyn` (dynamic entries in `SITES`/`PLACES`, gone sites kept 21 days), the trading post (`postStock`, `buyPost`, `postHour`); state `g.realm.dyn` |
| `sim/continuity.js` | The logic and continuity engine: `whereAll` (where every hero is), `continuity(g, prev)` (teleports, doubles, wounded fighting, long wounds, ghosts, gone sites, duplicate items, numbers), `checkDelve`; `tools/continuity.mjs` plays guilds for weeks |
| `view/propart.js` | Street furniture and props painted once by a small ray-caster (fountains, crosses, carts and wagons in 3D, cranes, graves, hedges, trees, furniture) and cached |
| `view/buildart.js` | Closed city buildings painted once into cached canvases (storeys, towers, windows, signs, roofs by place style); LRU cache |
| `view/citymap.js` | `CityMap(placeId)`: every city, town and village as a big scene (districts, furnished buildings per service, homes, people on routines, rival heroes, the Company at its activities); `main.js` keeps one per place (`townOf`), the HUD's `townPlace` picks it |
| `view/lightcast.js` | Light that behaves like light: `castLight` (120 rays over the floor plan, stopped by walls, pillars and statues), `lightShape` (soft, from 3 points, cached), `tracePath` (the lit floor and wall faces); `world.js` bakes static lights into light sprites; `LIGHTCAST.on` |
| `gfx/depth.js` | The deeper look: `lit(n, flip)` bakes and caches each sprite's light, shade and cast shadow (used by `spr` in `draw.js` when `DEPTH.on`); `weaponGlow` for legendary/ancestral weapons |
| `view/weather.js` | Underground: `drawGroundWeather` (flood water, puddles, rime) and `drawWeather` (drips, vapour, ash, frost, drafts) from `visitWeather` in `trip.js` via `ropts` (effects `wxMods`, `floodedRooms` in `run.js`). Above ground: `drawSky` (rain on open cells, `d.sky` or courtyard floors; puddles, lightning, cloud shadows) from `weatherAt` |
| `view/skillart.js` | `drawSkill`: each of the 72 skills' pixel icons (hero page tiles) |
| `view/skillfx.js` | `SKILL_ANIM`, `drawSkillFx` (one cast), `drawLasting` (zones, forms, spirit beasts, tombs, falling stars, passive auras) |
| `view/trophyart.js` | `drawMount`/`drawStanding`: trophy plaques and heads by kind; placed by `HallMap.trophySpots` from `trophyDisplay` |
| `view/relicart.js` | `drawRelic`: each relic's pixel icon with its glow and motes; podiums in the hall (`HallMap.podiumSpots`, drawn by `world.js`) and the relics sheet |
| `sim/squads.js` | Autonomous squads of 3–4 from party-duty heroes outside the Company (`g.squads.list`, cap 1 + Barracks tier): `squadsHour` (form, pick, walk, settle by the summary model, come home), `squadAt`, `recall`, `squadLine`. Kills count half towards the Bestiary |
| `sim/town.js` | Greywater: standing, prices, the merchant's stock, draughts, temple mending, stables, urgent notices (`townDay`), `stewardShop` (called before each contract) |
| `view/townmap.js` | The town square scene (buildings, townsfolk routines, resting heroes); the town HUD and sheets live in `hud.js` |
| `sim/monsters.js` | M5 monster builder: `FAMILIES`, roles, elements, `AFFIX`, `statsFor` (slot-cost scaling), `layersFor`, `directorRoster`, `championSpec`, `settleMonsters` (Bestiary, named monsters), `summaryMonsters`. `run.js` fills floor slots from `opts.monsters` (`spawnMonster`, `monsterAct`, `monsterDown`) |
| `sim/forge.js` | M5 forge: `RECIPES`, `costOf`, `order` (queue), `forgeTick` (called from `tickHall`), `forgeDay` (wages, master offers, `stewardForge`), `GEMS`/`rollGem`, `MASTERS`, `offerMaster`/`hireMaster`, `setGem`. Gem stats are summed in `items.js` `gearStats` |
| `sim/cult.js` | The Ashen Cult: `fixCult`, `cultDay` (the meter, the assault plan), `shiftThreat`, `roadMult`/`priceMult`, `cultParty` and `afterAssault` (used by `vault.js`), `cultAfterContract` |
| `sim/houses.js` | Noble houses: `HOUSES`, `REP_TIERS`, `addRep`, `hasPerk`, patron contracts (`patronFor`, `patronBonus`), `housesDay`/`housesHour` (balls and fairs), `gathering` |
| `sim/names.js` | Unique names for heroes, recruits, rival heroes and leaders: `heroName`, `namesInUse`, `nameRivals` |
| `sim/away.js` | The time-away summary model `resolveContract` (with `CAL`), `strength`, `knowledge` |
| `sim/run.js` | Contract simulation. Since M4 it also has `run.level`, `lvF` per hero, `earn`/`levelUp`, the gold scale `gs`, rarity caps, `finalBoss`/`lts`/`deathmarkOn`/`arena`. M5: raid mode (`newRaid`, `raidStep`, `resolveRaid`) on the hall grid, raider foe kinds |
| `sim/vault.js` | Treasure room levels (safe reserve, lock slots, exposed loot), trophies, guard shifts, wages and skimming (`vaultDay`), raid scouting, start and settle (`raidHour`, `settleRaid`) with the plan's loss rules |
| `sim/hallgrid.js` | The grand hall's grid, growing with rank (`hallDims`, `HALL_GROWTH`): nave, aisles, transept, rooms, courtyard and training ground, gatehouse; and the vault level below (approach, alcoves, traps, iron door, labyrinth, deep vault, chamber). `d.raid` holds the raid points; `d.fk`/`d.wk` hold the floor and wall looks |
| `sim/dungeon.js` | Floor generator. `opts.final`, `opts.lts` |
| `sim/items.js` | Loot. Item power follows `powerAt(level)`; `canUse(cls, it, lv)` applies the equip limit |
| `sim/guild.js` | Guild state; `realm` lives here. `startOf(g, site, names)`; `settle` also runs `settleSite` (renown, rank, feed). A save without a realm becomes a veteran guild (rank S, all charted) |
| `sim/people.js` | Traits, mood, bonds, founders, the 15 level `PERKS`, `pickPerk` |
| `sim/hall.js` | 10 rooms, including the Map Room. Training XP; recruits at the guild's level; `chooseParty(g, site)`: 1 knight + 1 cleric + 2 volunteers |
| `view/realmmap.js` | `paintRealm(seed)` bakes the map; `RealmMap` draws the living layer, zoom, labels and hits |
| `view/hallmap.js` | The living hall: heroes training (dummies, archery butts, sparring), resting, sleeping in bunks at night, guards in the vault level; the hall's staff at work; daylight; the VAULT/HALL camera. During a raid, `main.js` draws the raid replay instead |
| `view/hud.js` | All screens. New: `realmHud`, the site, feed and away sheets, the catch-up card, the arrival banner; the Realm tab |
| `view/world.js` | Iso renderer. Numbers scale by `run.ns`; level-up popups |

**Rule:** the simulation is deterministic and seeded. Anything cosmetic (banter, the hall map, the realm map's traffic and weather) must not affect sim state.

**On every release,** bump `APP_VERSION` in `index.html` and `VERSION` in `sw.js` together, and never reuse a token. Add new files to `SHELL` in `sw.js`.

## Tools
- **UI check:** serve the folder with `python3 -m http.server 8765`, then run `node tools/uiaudit.cjs <outdir>`. It covers the realm screens too, and must report "no overlaps or clipped text".
- **Balance:**
  - `tools/bossfight.mjs` and `tools/campaign.mjs`: the M1 at-level Grade VIII tuning.
  - `tools/gradetest.mjs`: at-level parties per grade.
  - `tools/awayfit.mjs` → `tools/awayfit2.mjs`: fit the summary model. `tools/awaycal.mjs` checks it against real runs.

## Status
- **M1 Core, M2 Loot, M3 People and hall: done.**
  - At-level Grade VIII is unchanged from M1.
  - Campaign benchmark: 21% fresh, then 0% → 25% → 63% → 75% by contract.
- **M4 Realm: built.** Session 2 added Greywater town and the per-grade boss balance. Levels and XP, grades I–VIII, rank and renown, the Vellmarch map with its living layer, trips and road events, the Steward's pick, the party rule, the Map Room, 7-day time away with "Since you left", a fresh start from zero. Details are in `docs/m4-realm.md`.
  - Since iq-m5-019 a fresh guild reaches level 10 in about a real day and level 20 in about 3 days (`tools/balance.mjs`).

## Next
- **Art pipeline:** `tools/art/sprites.py` writes to `/home/claude/ironquill`. Copy `tools/art` to a scratch folder, change that path, run it, then copy `assets/atlas.png` and `src/gfx/atlas-meta.js` back.
- **Lushness and realism pass, near the end of the roadmap** (the user's order, 27 Oct): the realm map still has open grass between features. Add many more environmental assets: hedgerows, stone walls, farmsteads, windmills, wells, fences, flowers, rocks, ruins and wildlife, plus NPCs and other heroes on the roads. Apply the same to the hall and the dungeons.
- **M5 in progress** (details in `docs/m5-living.md`):
  - **Step 1 done:** rival guilds (`sim/rivals.js`), site entrances, shared-entrance encounters, the leaderboard, rival parties on the map.
  - **Step 2 done:** the wall (rival chatter, a tab on the guild board) and rival requests, answered by the player or by the Charter when the timer runs out.
  - **Step 3 done (iq-m5-002):** the treasure room (5 levels, safe gold reserve, 2 lock slots per level, trophies), guard duty (normal hero wage, shifts, Vigilant/Greedy/Loyal), raids by raider and nemesis rivals (scouts a day before, played on the hall map with the combat engine) and the plan's loss rules. Details and balance in `docs/m5-living.md`.
  - **Grand hall (iq-m5-003):** the hall grows with rank and the treasure room leads down to a vault level that grows with its level. Raids cross the hall and go down there. Defenders always get a home advantage (+20% damage dealt, −20% damage taken) and an ambush first strike. New hall art comes from `tools/art/hallart.py`.
  - **Humble start (iq-m5-004):** the hall starts as a small run-down ruin at rank F and is restored step by step (`hallCondition`, 0–5, from room tiers and rank). There is more environment art, and animals roam the courtyard. The home advantage now varies (`homeAdvantage` in `vault.js` plus the per-defender `homeOf` in `run.js`); the treasure room sheet shows the breakdown.
  - **Step 4 done (iq-m5-005):** the monster builder (`sim/monsters.js`): an encounter director builds each contract's roster from families, bodies, roles, elements and affixes, each monster scaled to the slot it fills; champions (about 1 in 4 contracts from Grade II) that down a hero become named and return +15% each time until killed; the Bestiary (guild board tab) is tiered by kills (100/400/1200/3000: +1/2/3/4% damage and armour against the family); top tier + every role + 3 champions completes it for +10% and +10% gold and loot (iq-m5-006). Named monsters never stay dead: a slain one returns 8–15 contracts later in its family's form (Risen / Ash-Reborn / Brood-Avenger…), +20% per death, capped at 2.5× (iq-m5-007). Details and balance in `docs/m5-living.md`.
  - **Step 5 done (iq-m5-008):** forge crafting (`sim/forge.js`): temper, fuse gems (tier 1), reforge, sockets (tier 2), forge a piece (tier 3); costs are materials + gold; work needs a smith (Smith duty, a hired journeyman, or a legendary master met by chance in town or on the road, employed for good on a daily wage, up to all four; iq-m5-009); stat gems in 3 grades drop from Grade III; the Steward crafts by the Purse. Forge screen with GEAR/GEMS/NEW/SMITHS/QUEUE tabs. iq-m5-009 also made every text show in full (no "...") with paging arrows for long lists.
  - **Step 6 done (iq-m5-010):** the Ashen Cult (`sim/cult.js`: threat 0–100; 40 road raids, 70 prices +20%, 100 an assault on the hall through the raid machinery), three noble houses (`sim/houses.js`: reputation tiers, patron contracts, perks at Trusted: cheaper recruits, a coach, a vault ward), the Guild Ball and Harvest Fair in Greywater's square (rival guests, feed stories), guild rename, unique names for everyone (`sim/names.js`), knock-out wording fixed. Board tab HOUSES.
  - **Feel done (iq-m5-011):** pinch zoom on the dungeon, hall, town (1–3×) and realm map (1–4×, default 2×), per scene, smooth while pinching and easing to a crisp whole-pixel step on release; double tap on a map toggles its usual view and 2×. Sheets slide and fade in, closing sheets fade out, tab changes soften in, scene changes fade through dark (`Hud.anim`, `Hud.tick`; `ZOOM`/`sceneScale`/`fitWorld` in `main.js`). Debug: `__iq.zoom(z, mode)`.
  - **The Company done (iq-m5-012):** the Company (up to 4, founders first) is followed everywhere and its journey is the player's to guide: the next stop (a site, Greywater or the hall) is picked on the Company sheet (realm card, COMPANY) or a site's sheet, else the Steward picks. It camps at a site after a contract instead of walking home; the Steward brings it home when the hall is threatened (and it stays to defend), two members are hurt, mood is low, or after 4/3/2 contracts (Care). A wounded member mends at home and the fittest free hero stands in. Every other party-duty hero serves in an autonomous squad (own contracts a touch under their level, no Deathmark, summary model, pennants on the map, called home by threats or CALL HOME). Details in `docs/m5-living.md`.
  - **Feedback pass done (iq-m5-013, 28 Oct):** the user's 13 points: gold back to the pre-squad pace (squad share .1, camp rest ≈ the old walk home), pinch zoom about the fingers and the stuck-pinch fix, sheets sized to content at the bottom with a BACK bar (`measureSheet`), the Heroes page (level bar, gear, activity; traits on the `ghero` page; job menu), the stash rule (`clearStash`), relics with glowing podiums, plain-English dice, summon caps and flanking (`flankPoint`), wounds a day at most (`MEND`), copy fixes, rank/gold/renown on the Guild screen, Greywater's roofs. 3D-look mockups await the user's choice: https://claude.ai/artifact/3xufFmr33KWkTZ9WMZNCn1. Details in `docs/m5-living.md`.
  - **Living look done (iq-m5-014, 28 Oct):** look C via `gfx/depth.js`, flickering fire and embers (`world.js`), squads' renown a quarter (`SQ_TUNE.renown`), time away slowed (`AWAY_TIERS` in `main.js`), raid wounds within a day, the infirmary's nurses and spa/sauna (`tools/art/infirmary.py`, `hallgrid.js`, `hallmap.js` STAFF), dungeon weather (`visitWeather`, `wxMods`, `view/weather.js`). Skills are now iq-m5-015, the bigger world iq-m5-016.
  - **Skills and the UI engine done (iq-m5-015, 28 Oct):** skills and skill books (`sim/skills.js`; a damaging skill takes the place of the next swing; foes are a little tougher when skills are on so at-level difficulty holds), the UI engine (`view/uiengine.js`, `gfx/legible.js`) with the user's five points. Plan status page: https://claude.ai/artifact/RerxKxe1CfA1nH9YCppu6m. Next: iq-m5-016 the bigger world.
  - **Feedback, second pass done (iq-m5-016, 28 Oct):** fires anchored, wall dressing spaced, jobs only on the Heroes list, weather above ground and felt below with rain strengths and shelter, cumulus clouds, ray-cast lighting (`view/lightcast.js`), varied room sizes and shapes (dungeon archetypes and L-shapes, hall rooms by use, Greywater buildings by use). The wider world awaits sign-off (proposed iq-m5-017 regions and cities with the Company seen in them, 018 a changing world and town life, 019 places as scenes with portraits): https://claude.ai/artifact/XapNH6bppSF7Uo6bz6GP8B
  - **Event scenes done (iq-m5-028, 28 Oct):** road events and story road steps play out on a small area map like a dungeon (`sim/scene.js`): fights on the combat engine, the rest staged in beats; settled at departure like a raid; you are taken there from the realm map, else a WATCH chip. Next: street and town events inside the town scenes, then quest dungeons (step 4).
  - **Language x3 and shared traps done (iq-m5-027, 28 Oct):** twelve hero voices with personal stamps (`sim/voices.js`), every dialogue table tripled (talk 1,834 lines, barks 126, conversations 553, hall/town/life/rivals x3), founders' names never pinned on others, a spotted trap is known to the whole party. Next: iq-m5-028 event scenes (`sim/scene.js`: road events played on a small area map, fights on the combat engine, the rest staged).
  - **Bubbles, trees and finding people (iq-m5-025, 28 Oct):** bubbles hide with an off-screen speaker; realm units are hidden behind trees and houses in front of them (`occlude`); tapping a hero's name (town, hall, THE COMPANY HERE) pans to them (`hud.onFindHero`), tapping the realm card's Company line pans the map to the Company (`hud.onFindCompany`).
  - **The user's notes done (iq-m5-024, 28 Oct):** the journal shows no counts (the end stays unknown); the realm map has relief shading, cast shadows and lit sprites (`shadowOf`, `litOf` in `realmmap.js`).
  - **Events and Quest Engine step 3 done (iq-m5-023, 28 Oct):** story arcs (`sim/arcs.js`: the main story in five acts, 10 regional, 3 house, Cult, rival and 2 personal arcs; steps visit/stay/clear/road/rank/allies/wait/choice), the JOURNAL tab on the Guild screen, quest pennants on the realm map, the Steward taking quests by the Charter (`arcVisit`, `arcSites`). Next: step 4, quest dungeons.
  - **Events and Quest Engine steps 1–2 done (iq-m5-022, 28 Oct):** `sim/events.js`: one library (`EVENTS`, 83 road, street and town events with plain-English dice) and a director (tension, busy and quiet phases, cool-downs, regional lean, danger by rank); road events settled at departure (`roadEvents`, `fireRoad` in `trip.js`); street and town events via `streetEvent`/`townEvent` from `life.js`. Next: step 3 (main story, regional arcs, quest journal, map markers, the Steward taking quests), step 4 (quest dungeons).
  - **Round 2 signed off (28 Oct), first part done (iq-m5-021):** levelling a touch slower; class skills at 1/3/6/9/12/16/20/25 (rank 2 at the old levels) and the Steward carries skills by use; 32 rare skills (Mastery tomes, Legendary deeds, Ascended rite; `RARE` in `sim/skills.js`, `rareCast` in `run.js`); an icon and animation for all 72 skills (`view/skillart.js`, `view/skillfx.js`); trophies shown neatly as they pile up (`trophyDisplay`, `trophySpots`, `view/trophyart.js`). Next: the Events and Quest Engine (4 steps, "more robust and detailed"), then dungeon puzzles and sprawling layouts, then places as scenes and the balance pass. End game (decided 28 Oct): rank S, the Crypt of Ash cleared, top guild by renown for 7 days running, a particular world boss slain (appears at random), and one more requirement drawn at random per realm.
  - **Loose ends done (iq-m5-020, 28 Oct):** burning stalls in Cult-raided towns, icons for all 40 skills (`view/skillart.js`) with rank pips, the city first-open pause (cover + sliced painting, `CityMap.warmStep`; faster city build), heroes go to the nearest building of their activity. Next: round 2 sign-offs (still unanswered), places as scenes (interiors, portraits), the balance pass.
  - **Planned towns, living roads and the first sign-offs done (iq-m5-019, 28 Oct):** planned towns and 3D street furniture (`view/propart.js`), seven new places to visit, town events and street encounters, the realm map's units, faster levelling (`perLevel`), travel by day and ground (`withNights`, `GOING`), nearer contracts, the Trophy hall lift, the hero stats line, the balance harness (`tools/balance.mjs`). Details in `docs/m5-living.md`. Next: round 2 sign-offs, then loose ends (skill icons, name tags stacking, Cult raids seen in towns, the city first-open pause), places as scenes, the balance pass (Grades III–IV too hard, I–II too easy; raids; gold piling up).
  - **A changing world, continuity and the hero sheets done (iq-m5-018, 28 Oct):** places that come and go (`sim/changes.js`), the trading post, Cult raids on towns, the wounded stay with the Company (`T.carry`, `mendTrip`), the continuity engine, the Heroes list and hero page (designs A), closed Ragnarok-like city buildings (`view/buildart.js`), Company name tags. Details in `docs/m5-living.md`. Next (the user, 28 Oct): rework the realm map's units (they are basic sprites), and more realistic town assets and places to visit (3D carts, fountains in big cities, an armoury, a spa and the like); then interiors and portraits, then the balance harness.
  - **The wider world, part 1 done (iq-m5-017, 28 Oct):** the continent (`sim/world.js`), journeys by coach, boat and ship (`sim/travel.js`), cities as scenes (`view/citymap.js`), the life engine (`sim/life.js`), the realm map as a tile world, the user's clouds. Next: iq-m5-018 a changing world (places that come and go, town encounters, the trading post, town events), iq-m5-019 places as scenes (interiors, portraits), then the balance harness.
  - **Agreed order (27 Oct):** iq-m5-011 feel (pinch zoom 1–3× everywhere, eased sheets and tabs); iq-m5-012 the Company + autonomous squads; iq-m5-013 the feedback pass; iq-m5-014 the living look; iq-m5-015 skills (≈10 per class, 4 equipped) and skill books; iq-m5-016 the bigger world (more main cities, new places appearing, a much larger map; the user's order, 27 Oct); then the balance harness; after M6, the end game: new realm at a higher tier, Ascension, Dynasty.
  - **Decided (27 Oct):** the player's purview is **the Company** (the founders, up to 4, followed everywhere); every other hero is autonomous in squads with AI realism. Beyond the end game: **New realm + Ascension + Dynasty**. Plan page: https://claude.ai/artifact/S4UXA8J5PWZKPRP7Yy2HDa
- **Balance done:**
  - Boss strength is set per grade (`GRADES[].bossF`), so an at-level party that knows the bosses wins about 80%.
  - Long dungeons count depth relative to their length (`run.dep`) and pack more supplies.
  - Test runs without a site keep the M1 tuning exactly.
  - The summary model is within about 30 points of real runs at Grades V–VIII. Refit it with `tools/awayfit.mjs` when the M5 balance harness exists.
- **Gold economy:** gold piled up because the Steward doesn't build. Guard wages (step 3) and the forge (step 5: crafting, journeyman and master wages) are now gold sinks; check the totals in the balance harness.
- **Confirmed (27 Oct):** "a week of play" in the raid pass band is 7 in-game days. The Trophy hall's mood bonus is wired (iq-m5-019, capped at +25%).
- **M4 numbers (28 Oct):** all approved: pace (made faster, then a touch slower in round 2), the clock, grades, roads, ranks and renown (F 0, E 150, D 2,500, C 15,000, B 60,000, A 200,000, S 600,000, with the proving clear) and item power (720 × 1.025^L − 90, equip limit level + 5).
- **M5:** treasure-room guards, simulated rival guilds that feel like real players, defending against raids, faction threats (the Ashen Cult) and noble-house reputation.
- **M6:** raiding rival halls.
- **Raid rules already decided (in the plan):**
  - a failed defence loses 15–35% of unlocked vault gold and 2–5 unlocked items, best first;
  - fallen guards are out for days;
  - you lose a trophy and some renown;
  - 2 lock slots per vault level;
  - you have 3 days to recover stolen items with a revenge raid;
  - a raid is followed by 2 days of protection.
- **Game time:** 1 in-game day = 20 minutes of play or time away. Time away counts up to 7 days. Travel takes 1–12 in-game hours.

## Working from this repo (Claude Code)
- Commit each M5 step on `main` (or open a pull request), with the version token in the message. Bump `APP_VERSION` and the `sw.js` `VERSION` together on every release.
- **Preview artifact** (https://claude.ai/artifact/ByKryN5GvCsciGgAvLSXqL), to republish:
  1. Copy `src/`, `assets/atlas.png` and `icons/icon-512.png` into a build folder.
  2. Replace `src/net/cloud.js` with the local-save stub (a `Cloud` class with `mode 'off'`, `gate false` and no-op methods), and delete `src/net/firebase-config.js`.
  3. Write an `index.html` with no doctype, html, head or body tags, the font inlined as a data URI, and `<script type="module" src="src/main.js">`.
  4. Publish it with the Artifact tool to that URL, passing every file in `files`.
- **Checks before each release:**
  - `python3 -m http.server 8765` then `node tools/uiaudit.cjs <dir>`, which must report "no overlaps or clipped text";
  - `node tools/determinism.mjs`, which must print "same" three times;
  - `MON=1 node tools/gradetest.mjs 24` compares built-monster contracts against the plain one (`node tools/gradetest.mjs 24`);
  - `node tools/raiddet.mjs` (raid replays, "same" three times) and `node tools/raidtest.mjs` (raid pass bands, both PASS);
  - `node tools/continuity.mjs 20 30`, which must print "no breaks";
  - `node tools/balance.mjs 6 60` (pace, ranks, gold flows, where the Company's hours go) to see what a change does;
  - `node tools/scenetest.mjs 4 3,15,40,80` (every road scene: time, how hurt the party ends, duels) after touching scenes or combat.
