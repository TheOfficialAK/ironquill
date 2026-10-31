# M5: the living world (what has been built, iq-m5-001 to iq-m5-030)

The spec is in `m5-living-spec.md`, approved with the user's changes.

## Step 1: rivals, done (`sim/rivals.js`)
- **The rival guilds:**
  - The realm starts with 34–41 rivals: many young, some veterans, a few famous.
  - Each has a name, a banner (two colours and a charge), a leader, a style (raider, trader, builder or glory), a home node and real heroes with levels.
  - They also carry gold, renown, a rank, boss knowledge, online hours (9 a day) and a standing with the guild (Nemesis to Ally).
- **Every in-game hour** (`rivalsHour`, from `main.advance`):
  - Online rivals may start a contract: a site their level and rank allow, and one of its entrances.
  - The trip takes travel there, the dungeon, and travel back. Their parties walk the realm roads under their own banner colours.
  - At the end of a trip: the odds come from level against the site and boss knowledge, with a penalty for long dungeons.
  - XP follows the guild's curve; gold and renown follow the site.
  - A Deathmark loss can kill one or two heroes.
  - Each clear marks the entrance "cleared by X" for 2 days.
  - Ranks go up by renown and the best grade cleared.
- **Every in-game day:**
  - wages are paid, recruits hired, and now and then a hero walks out;
  - guilds collapse when they have had too few heroes for 3 days, are deep in debt, or keep failing for 12+ days;
  - weak guilds may merge into a stronger one;
  - new guilds found: fresh, or splitting off a big guild.
- **The population:** the soft limit drifts with a slow wave and the Cult threat, so the count fluctuates. Over 240 simulated days it moved 38 → 46, with 8 disbanded and about 14 founded.
- **Entrances:** each site has 3–6 entrances, each its own dungeon (seed, level offset −1 to +2, record). The Steward picks one nobody has cleared lately. The site card lists them.
- **Meeting inside:** sharing an entrance with a rival party that is in the dungeon gives one of three encounters:
  - **help:** bosses are 15% weaker, and the rival takes 25% of the gold on a win;
  - **race:** they take 15% of the gold;
  - **rescue:** clearing the dungeon gives renown and a big standing gain.
- **Leaderboard:** tap RANK on the realm card. It lists every living guild by renown, with banner, rank and level, and colours friendly or hostile guilds.

## Step 2: the wall and requests, done
- **The wall:** the guild board's second tab. Rivals post in player style (lowercase, short forms, the odd typo).
  - Posts come from what really happened (clears, losses) and from hourly chatter: looking for group, trading, gossip, and remarks to Ironquill, warm or hostile by standing.
- **Requests:** a rival now and then asks for something, one open at a time, with a 6-hour timer:
  - lend a hero for a day (gold and a favour);
  - a sealed chest for gold (a random item);
  - a tip (a site counts as richer);
  - a truce.

  A chip on the realm screen opens it. Ignored, the Charter answers when the timer runs out.

## Step 3: the treasure room, guards and raids, done (`sim/vault.js`, raid mode in `sim/run.js`, `sim/hallgrid.js`)
Your answers (27 Oct): the stash grows with the treasure room; the gold reserve is a safe sum; guards plus heroes at home defend, and guards are paid a hero's normal wage.
- **The treasure room** (the old Vault room, now 5 levels):

  | Level | Stash | Lock slots | Safe reserve* | Defence |
  |---|---|---|---|---|
  | 0 Store room | 60 | 2 | none | nothing |
  | 1 Strongroom | 80 | 2 | 1 | iron door (raiders must break it; the noise wakes the hall) |
  | 2 Vault | 100 | 4 | 2.5 | + spike traps in the approach (a save halves them) |
  | 3 Warded vault | 120 | 6 | 5 | + a ward: the alarm goes up the moment raiders come in |
  | 4 Labyrinth | 140 | 8 | 9 | + a maze inside: each raider is lost for 2–12 s, so they arrive one by one |
  | 5 Deep vault | 160 | 10 | 15 | + a collapse trap that seals the first raider in |

  *Thousands of gold at level 90, scaled by the guild's level (powerAt). Levels 4 and 5 cost 9,600 and 18,000 gold plus materials (tune).
  - Locked items are safe from raiders (and, as before, from the Steward). The vault perk's +10 hidden slots hide the 10 best unlocked items from raiders.
  - **Trophies:** a first clear hangs the boss's trophy (`g.trophies`); older saves earn theirs from their clear record.
- **Guard duty:** a fifth duty in the Heroes tab. Wage = a rival hero's daily wage (12 × level scale), paid daily; unpaid guards lose mood. 1.5% of a contract's XP a day.
  - Shifts of 8 hours rotate: with 2+ guards, about two in three are on post (in the treasure room), the rest asleep in the barracks.
  - **Vigilant:** +2 on the d20 perception check to spot raiders. **Greedy:** 30% a day to skim up to 2% of the gold at risk (shown in the ledger). **Loyal:** always on post, never pulled into a party.
  - **Defence rating:** guards on post (level against the guild's, acumen, Vigilant) plus the level's defences. Raiders weigh it when choosing.
- **Raids:** each in-game hour, raider-style or nemesis rivals in the power band (0.75–1.35 × the guild's level) may pick the hall, more often the richer and weaker it looks; nothing happens if under 400 × level scale is at risk, or during the 2-day protection window.
  - **Scouts** are seen 21–27 in-game hours before (feed, wall chatter, a SCOUTS chip on the realm and hall screens).
  - **The raid** uses the combat engine on the hall's grid: 3–6 raiders (the rival's best heroes, in their banner colours) walk up the gate court, break the door, loot for 5 s each and run. Guards on post hold the treasure room; the off shift and the heroes at home come when the alarm goes up (asleep at night). Raiders flee when half are down. The outcome is settled from the seed when the raid starts; the hall map replays it tick by tick (`RAID` chip / Guild tab), so watching changes nothing.
  - **Lost** (any raider escapes with a sack): 15–35% of the gold above the reserve and 2–5 unlocked items, best first, scaled by how many got out with sacks; a trophy; 3% of renown + 2 × grade². Stolen goods are held 3 days for a revenge raid (M6), then gone. Hurt defenders are out 2–4 days (the infirmary shortens it).
  - **Won:** renown (3 × grade², more per raider downed), one piece of gear per downed or sealed raider, and the rival's standing falls 15.
  - Every raid is followed by 2 days of protection.
- **The treasure room sheet** (tap its plate in the hall, or Rooms): level, defence, guards on post, safe and at-risk gold, lock slots, trophies, threats, the last raid, stolen goods, the ledger.
- **Balance** (`node tools/raidtest.mjs`, 60 days, 10 seeds): fresh guild 0.43 raids a week (band: ≤ 1); guarded level-2 vault failed 3 of 18 (band: ≤ 1 in 3); unguarded level-2 60%; a fresh guild with no vault and no guards loses every raid. `node tools/raiddet.mjs` checks raid replays ("same" × 3).
- "A week of play" in the pass band is read as 7 in-game days (about 2.3 hours of play or time away). Raids, scouting, protection and the 3-day recovery window all run on in-game days.

## Step 3b: the grand hall, the vault level below, home advantage (iq-m5-003)
Your answers (27 Oct): the hall grows with guild rank; raids come through the hall and down to the vault level; a grand rebuild now.
- **The hall (`sim/hallgrid.js`)** is no longer a crypt of corridors. It now has:
  - **The great hall:** a nave between pillared aisles, with a red runner, feasting tables and benches, a dais with the guildmaster's seat, standards and braziers, and great hearths in the aisles.
  - **The transept:** it runs the full width, with the archive, chapel and trophy hall above it.
  - **The rooms:** three down each side, with two-cell doorways, furnished to their size and tier. The barracks, tavern, infirmary and archive have plank floors.
  - **The courtyard:** the training ground (a sand ring with dummies, archery butts, racks and hay; overgrown until the Training yard is built), a garden (trees, a fountain from rank D, a well, benches, planters), and a cobbled path.
  - **The gatehouse,** with statues, braziers, standards at rank B and up, and the road out.
- **Growth by rank** (`hallDims`): rank F is 34 × 41 cells; rank S is about 54 × 60.
  - Rooms grow from 7 × 5 to 10 × 8, the nave from 10 to 22 wide, and the aisles from 2 to 3 wide.
  - The courtyard grows from 8 to 14 deep, and garden features are added by rank.
  - A rank-up posts "Rank X. The hall is extended…" in the feed (`HALL_GROWTH`).
- **New art** (`tools/art/hallart.py`, run inside `sprites.py`; the atlas rebuilt from the scripts is byte-identical before the additions):
  - **Floors:** flagstones `hf`, oak planks `pf`, courtyard cobbles `cf`, grass `gr`, training sand `sf`.
  - **Walls:** dressed-limestone hall walls `hw` and `hws`, with lit windows.
  - **Props:** `f_dummy`, `f_butt`, `f_hearth`, `f_throne`, `f_fountain`, `f_tree`/`f_tree2`, `f_bench`, `f_planter`, `f_well`, `f_standard`, `f_hay`, and the `d_runner` carpet.
  - `world.js` picks floors and walls from `d.fk` and `d.wk`, and takes `run.ambient` for daylight.
- **The living hall (`view/hallmap.js`):**
  - Heroes on Train duty strike the dummies, spar in pairs, and shoot arrows or fireballs at the butts.
  - Builders work the site. Resting heroes sit in the tavern, chapel, garden or great hall.
  - Everyone sleeps in the barracks bunks at night (22:00–06:00). The wounded lie in the infirmary.
  - Guards on post stand in the vault level's alcoves; the off shift sleeps.
  - Staff appear once their room is built: the smith at the anvil, the cook at the tavern hearth, the priest at the altar, the scribe, the healer, the quartermaster and the cartographer. Two gate wardens and a gardener are always there.
  - Daylight follows the hall clock.
  - A VAULT/HALL button moves the camera between the hall and the vault level.
- **The vault level below,** reached by stairs in the treasure room. It is a separate map whose size follows the treasure room level:
  - The stairs landing.
  - An approach 8–18 cells long with guard alcoves, braziers, crates, moss and puddles.
  - Spike traps from level 2, and the iron door from level 1.
  - An antechamber.
  - The labyrinth: a real carved maze from level 4.
  - The deep vault's passage with its collapse point at level 5.
  - The treasure chamber, which grows with the level.
- **Raids** now walk the whole route. Raiders come up the road, cross the courtyard and the great hall, take the treasure room stairs, and go down through the approach, door and maze to the chamber. Then they come back up and out.
  - **Home advantage, always on:** defenders deal 20% more damage and take 20% less (`HOME`). Each defender's first blow is an ambush from cover (×1.8, `AMBUSH`), which also staggers the raider. Raiders move warily (88% speed, `WARY`) and lose time in the labyrinth.
  - Guards wait hidden in the approach's alcoves.
  - The camera follows the level where most of the raiders are.
- **Balance** (`tools/raidtest.mjs`, 10 seeds × 60 days):

  | Case | Raids a week | Raids lost |
  |---|---|---|
  | Fresh guild, no treasure room | 0.43 | 49% (was 100%) |
  | Guarded level-2 vault | 0.21 | 1 of 18 |
  | Unguarded level-2 vault | 0.29 | 36% |

  Both pass bands pass.

## Step 3c: a humble start, more environment art, a home advantage that varies (iq-m5-004)
Your notes (27 Oct): "a week of play" is 7 in-game days (confirmed). The F-rank hall should start quaint and run-down, so there is something to build towards. The home advantage should vary with the situation; the factors were left to me.
- **Size by rank** (`hallDims`): rank F is now a quaint 28 × 40, with rooms 6 × 5, a nave 8 wide and 1-cell aisles. It still grows to about 54 × 60 at rank S.
- **Condition** (`hallCondition`): 0 A ruin, 1 Patched up, 2 Kept, 3 Comfortable, 4 Fine, 5 Proud. It takes one step per 4 points; each room tier is a point and each rank another. A fresh guild starts at 0; a fully built rank S hall is 5. The hall card shows the condition and a hint.
  - **0 A ruin:** weathered, mossy walls (`hwr`); every other pillar fallen; rubble, cracks, weeds and straw underfoot; bedrolls, a woodpile and a bucket round a campfire; a broken table. The courtyard is overgrown, with a dirt track, a broken cart, a stump with an axe and weeds. The gate has rubble and a broken fence. Cobwebs and a few torches.
  - **1 Patched up:** a plain table at the head of the hall, one row of tables, one hearth lit, fewer cobwebs.
  - **2 Kept:** dressed walls, the red runner, braziers, half the tables, both hearths, kegs, a cobbled path and walk, statues at the gate.
  - **3 Comfortable:** the high seat with standards, every table, tapestries, statues in the aisles from rank E, a fountain from rank D, flower beds, benches and lamp posts.
  - **4 and up:** planters in the aisles, extra tables in a wide nave, flower borders and garden statues.
  - **Animals:** chickens roam the courtyard while the hall is rough (they leave as it is restored), a dog always, and a cat once the tavern is built.
  - **Building sites** show scaffolding, a woodpile, a bucket and crates.
- **New art** (`hallart.py`): weathered walls (`hwr_*`, `hwsr_*`), `f_weeds`/`f_weeds2`, `d_weeds`, `f_bedroll`, `f_brokentable`, `f_scaffold`, `f_woodpile`, `f_cart`, `f_stump`, `f_fence_u`/`f_fence_v`, `f_bucket`, `f_flowers`, `f_lamp`, `f_kegs`, `f_maptable`, `f_globe`, `itapestry_l`/`itapestry_r`, and the animals `a_chicken`, `a_hen`, `a_dog`, `a_cat`. The renderer gained `lamp` and `hearth` light types and small shadows for animals.
- **Home advantage** (`vault.js homeAdvantage`, `run.js homeOf`), shown in the treasure room sheet:
  - **Shared by all defenders:**
    - knowing the ground +12%;
    - the hall restored +2% per condition step;
    - drilled in the yard +2% per Training yard tier;
    - forewarned by the scouts +3%;
    - the ward +3% (Warded vault and up);
    - −4% per earlier raid by the same rival ("they know the halls"), down to −12%;
    - −3% for a raid at night.
  - **Per defender:**
    - a guard on post +5%;
    - mood above 0.3 gives +3%, below −0.3 gives −4%;
    - fighting in the vault level below +1.5% per treasure room level.
  - The total is clamped to between +0% and +40%. It applies as extra damage dealt and less damage taken.
  - **Ambush first strike:** ×2.0 for guards on post, ×1.6 for heroes at home, ×1.3 for sleepers.
- **Raid fixes:** an empty-handed raider who is running fights a blocker for at most 5 seconds before shoving past (this ended healer stalemates). Raider clerics no longer heal themselves. Raiders carrying loot can still be blocked.
- **Balance** (`tools/raidtest.mjs`, 10 seeds):

  | Case | Raids lost |
  |---|---|
  | Fresh guild | 41% |
  | Fresh guild with a strongroom | 50% |
  | Guarded level-2 vault | 0 of 18 |
  | Unguarded level-2 vault | 28% |
  | Guarded level-4 vault at level 40 | 0 of 10 |

  Both pass bands pass.

## Step 4: the monster builder, done (`sim/monsters.js`, iq-m5-005)
A dungeon no longer has a fixed list of foes. Each contract's **encounter director** (`directorRoster`) builds a
roster of five monsters (three front-line, two ranged) from two families, steering away from the combinations met in
the last 15 contracts (`g.monsters.recent`). Each floor's foe slots are filled from it: the M1 skeleton slots take
front-line roles, the bone archer slots take ranged roles, and the ashen guard slots become elites with one affix.
Bosses and lieutenants are unchanged.

- **Parts:** family (undead, cultists, grave beasts), body and look (bipeds layered body + head + weapon; four-legged,
  crawler and swarm sprites), role, element (physical, fire, frost, poison, shadow) and rank (normal, elite, champion).
  Art comes from `tools/art/monsters.py`.
- **Roles:** brutes cleave (half damage to heroes next to the target); skirmishers go round the knight for the back
  line; archers shoot; casters mark a circle on the ground (about 1.5 of their hits, 2–7% of health, telegraphed and dodgeable); healers mend
  their side from behind it (each mend about one and a half of their own blows, every 6 s); summoners call up to three lesser things.
- **Elements:** fire burns, poison stacks a little plague (capped at 0.8% of health a second), frost slows by 30%,
  shadow hits 10% harder. Fire does +20% to undead and +10% to beasts.
- **Affixes (elites and champions):** Vampiric, Splitting, Frenzied, Shielded, Volatile, Blinking, Commander.
- **Difficulty stays as tuned:** `statsFor` scales every monster so its health × damage rate matches the slot it
  fills, counting its role's, element's and affixes' extras. Elite slots stay melee (a ranged elite with the ashen
  guard's numbers was far harder). Test runs without a roster (determinism, bossfight, campaign) keep the M1 skeletons.
- **Champions:** from Grade II, about 1 contract in 4 (2.2× health, 1.25× damage, two affixes, a crown and its name
  over its head). One that downs a hero and gets away takes a title (`g.monsters.named`) and returns 3–8 contracts
  later, 15% stronger each time. Killing a named one gives a trophy, renown (2 × 3 × grade² × (escapes + deaths))
  and a guaranteed epic or legendary drop; a plain champion gives 3 × grade² renown and a rare or better drop.
- **Nothing named stays dead** (iq-m5-007, at the user's request): a slain named monster returns 8–15 contracts later
  in its family's way, with a form per death (`FORMS`): undead rise again (Risen, Twice-Risen, Thrice-Risen, the
  Undying; in shadow), the cult re-raises its own (Ash-Reborn, Twice-Reborn, Thrice-Reborn, the Unending Rite; in
  fire), a beast's brood comes to avenge it (Brood-Avenger, Second Brood, Third Brood, the Endless Brood). From the
  second death it gains a third affix. Strength is +15% per escape and +20% per death, capped at 2.5× (`namedPower`).
  Every death still pays out a trophy, renown and the drop. Bestiary completion counts any champion, so it never
  waits on a particular named monster.
- **Bestiary** (third tab on the guild board, tiered in iq-m5-006 at the user's request): each family's kills raise
  its tier: Novice 100, Hunter 400, Slayer 1,200, Bane 3,000, giving +1%, +2%, +3%, +4% damage and armour against
  it. Completing a chapter needs the Bane tier, every role beaten and 3 of the family's champions slain, and gives
  +10% damage and armour plus +10% gold and loot chance from that family (`bestiaryBonus`, passed into each run as
  `opts.guild.bestiary`). A party kills about 60–100 of a family per contract against it, so Bane takes roughly 40
  such contracts. Summoned minions and split halves don't count. Contracts settled while away add their kill totals.
- **Time away:** `summaryMonsters` settles the Bestiary and champions for contracts settled by the summary model.

### Balance (at-level fresh parties, 24 runs per grade, `MON=1 node tools/gradetest.mjs 24`)
| Grade | Old skeletons (wins / 24) | Built monsters, champions on (wins / 24) |
|---|---|---|
| I | 15 | 15 |
| II | 10 | 16 |
| III | 6 | 8 |
| IV | 5 | 6 |
| V | 13 | 7 |
| VI | 11 | 11 |
| VII | 16 | 14 |
| VIII | 21 | 19 |
| **All** | **97 / 192** | **96 / 192** |

  Grade V differs on this seed set but not on fresh seeds (no champions, 56 runs: 26 vs 27 wins); Grade VIII over 96
  fresh runs without champions: 71 vs 74% for the old skeletons. What it took: elite slots stay melee, and a healer's
  mend is about one and a half of its own blows every 6 seconds (a share of the ally's health made healers 20 points
  too strong at Grade VIII). Caster blasts are sized from the caster's own hit (2–7% of health).
  Also fixed: a contract could hang forever if the knight fell in the Deathmark arena and the rest would not go back
  in; after 60 quiet seconds the Steward now calls the retreat.

## Step 5: forge crafting, done (`sim/forge.js`, iq-m5-008)
The user's calls (27 Oct): stat gems in three grades; crafting costs salvage materials plus gold; the forge is worked
by a hero or a hired smith, with a random chance to meet a legendary master craftsman in town or on the road.

- **Recipes by forge tier** (`RECIPES`): tier 1 tempers (+5% item power, three times per piece, never past what its
  wearer can use) and fuses gems (three of a kind and grade into one of the next); tier 2 reforges (rerolls the affix
  the wearer wants least) and cuts sockets (rare and epic one, legendary and ancestral two); tier 3 forges a new piece
  for a chosen slot and hero at the guild's level (rare 63%, epic 32%, legendary 5%).
- **Costs** (`costOf`): gold that follows the item's power and rarity (temper 1.5×, reforge 2×, socket 2.5× power ×
  rarity factor) plus materials; fusing and forging scale with the guild's level. Paid up front when the work is
  queued (6 jobs at most).
- **Time and smiths:** temper 2 h, fuse 1 h, reforge 3 h, socket 4 h, forge 8 h (in-game). Work only moves with a
  smith: a hero on the new **Smith** duty (Strong ×1.2, Lazy ×0.7), a **journeyman** hired from Greywater
  (150 × price scale gold a day), or a **master** (×2). Gear worn by a hero who is away waits for them.
- **Master craftsmen** (`MASTERS`): Hulda Ironhand (weaponsmith), Brannoch Vale (armourer), Ysolde Glint (gemcutter),
  Odo Ashmark (runesmith). One turns up by chance: 5% a day in Greywater, or a road event (3% a leg) once the forge is
  built, while the guild has not employed all four. The offer stands 2 days; the player employs them **for good**
  (iq-m5-009, at the user's request: 1,500 × price scale gold a day, until let go or left unpaid) or declines; if
  the player leaves it, the Purse decides (Arm employs when the guild holds 20 days' wages, 10 more per master
  already employed). The guild can keep all four. A master works twice as fast and is better at their craft: tempers of +8% that go four deep on their slots and finer new pieces (weapon-
  and armour-smiths), fusing two gems instead of three, half-price sockets and one more per piece (gemcutter),
  best-of-three reforges at full tier and finer jewellery (runesmith).
- **Gems** (`GEMS`): ruby (damage), sapphire (armour), emerald (health), topaz (crit), onyx (damage against one
  monster family, a new `vs_` stat), each chipped, flawed or perfect. They drop from Grade III: every champion carries
  one, bosses and lieutenants 35%, elites 4% (about 1 a contract at Grade III, 2 at VI, 5 at VIII), on a random
  stream of their own so contracts replay exactly. Set and taken out instantly; set gems count in `gearStats`.
- **The Steward** (`stewardForge`, daily) by the Purse: Arm sets gems in free sockets, fuses gems, and sockets and
  tempers the party's best pieces while keeping a gold reserve; Build only sets and fuses gems; Save leaves it.
  In a 20-day test from a fresh guild with a forge, the Charter hired a passing runesmith and the forge spent
  about 2,500 gold on 12 jobs: the gold sink the economy note asked for.
- **Screens:** the Forge (tap the forge in the hall, or its room sheet): GEAR (worn and stash pieces, with temper,
  reforge, socket and set-gem buttons and their costs), GEMS (the pouch and fusing), NEW (forge a piece), SMITHS
  (who is at the anvil, the journeyman, the masters employed with LET GO, an offer with EMPLOY), QUEUE. Heroes on Smith duty hammer at the
  anvil in the living hall.

## Text in full, pages instead of scrolling (iq-m5-009, the user's rule)
- Nothing is ever cut short with "...". `fit()` in `gfx/font.js` no longer shortens: it marks the width a line has,
  and `text()` draws the whole line, closing up its word gaps if it runs long; the UI audit reports any line that is
  still wider than its room ("cut short") and any button label wider than its button.
- Cards and rows grow to hold wrapped text: the hall, realm and town cards, the realm news bar, the dungeon and boss
  cards, the loot toast, roster rows, recruits, bonds, room tiles, the results list, the arrival banner.
- Anything longer than its panel goes on pages with big left and right arrow buttons and "PAGE 1 OF N" between them
  (`pagedBlocks` and `pager` in `hud.js`): the stash, the forge's gear, gems, smiths and queue, the roster, the
  guild board's notices, the wall, the Bestiary, the merchant, the guild rankings (opening on the guild's own page),
  the realm feed and the away summary (now every contract, listed one by one). The page itself never scrolls.
- Item names are shown whole everywhere (the loot toast, the merchant and the results list used to drop the part
  after a comma).

## Step 6: the Ashen Cult, the noble houses and gatherings, done (`sim/cult.js`, `sim/houses.js`, iq-m5-010)
- **The Ashen Cult** (`cult.js`): a threat meter from 0 to 100 (`g.realm.cult`). Each day it rises by 1.2 + 0.35 ×
  the guild's rank index + 0.5 per stirring Grade III+ site, less up to 0.8 for rival guilds fighting it. A won
  Grade III+ contract takes off 1.5 × grade, an answered urgent notice 6, cultists slain 0.02 each (up to 5 a
  contract). At **40** it raids the roads (twice the ambushes, told as cultist ambushes), at **70** Greywater's prices
  rise a fifth (`priceScale`), at **90** it gathers, at **100** it plans an **assault on the hall**: a raid through
  the existing raid machinery (`R.raids.plan` with `cult: true`, `cultParty`), cultist zealots in cult looks and fire
  tint, 4 to 6 of them at the guild's level and a little above. Held: threat to 35 and +30 reputation with every
  house; lost: the raid loss rules, and threat only to 60 (`afterAssault`). Slow while the guild is small, faster
  as it rises; in a 30-day live test from a fresh guild it stayed between 8 and 14 at rank F.
- **The noble houses** (`houses.js`): House Varrow (Grades I–III, recruits a quarter cheaper), House Ashcombe (IV–VI,
  a lent coach: travel at least as fast as a guild coach), House Morrandt (VII–VIII, a vault ward: +6% home
  advantage). Reputation 0 to 1000 with tiers Unknown, Acquainted (100: patron contracts), Favoured (300), Trusted
  (600: the perk) and Sworn (1000). It rises with won contracts in the house's band (3 × grade, three times that for
  a first clear), patron contracts (+40 + 10 × grade), its Guild Ball (+15, more with more heroes there) and a held
  Cult assault (+30); a lapsed patron contract costs 10. Patron contracts name a site in the band, three days to
  clear, half again the gold (stacking with an urgent notice); the Steward weighs them like urgent notices.
- **Gatherings in Greywater:** a Guild Ball every 9 to 12 days, the houses taking turns, from 18:00 to midnight, and a
  Harvest Fair every 14 to 18 days, 08:00 to 20:00. Rival guilds come as guests (up to 6); every hero at home but the
  guards goes. The town map dresses the square (lanterns and house standards for a ball; carts, hay and stalls for
  the fair), the guests walk in under their guilds' colours, and everyone talks. Afterwards the feed tells what
  happened: moods up, bonds warmer, a dance or a quarrel with a rival guild, sometimes a patron contract; the fair
  pays a little prize money. A chip on the realm and hall maps opens the town while one is on. On ordinary days a
  few rival heroes visit town too.
- **Also in this step (the user's list, 27 Oct):** the guild can be renamed on the Charter tab (`g.name`, shown in the
  rankings and on the realm map's hall); every hero, recruit, rival hero and guild leader gets a unique name from
  `names.js` (first names by class, family names, bynames); the combat log now says how long a downed hero is out
  ("out for 2 days once home", from the Infirmary), where it used to say "weeks".
- **Fixed:** the state helpers (`fixVault`, `fixForge`, `fixMonsters`, `fixTown`) built a new object on every call, so
  an update made through an older reference could be lost; they now fill in defaults in place.
- **Screens:** a HOUSES tab on the guild board (the Cult meter with its thresholds, each house's standing, perk,
  words and patron contract, the next ball and fair), the Cult line on the realm card, the assault chip
  ("CULTISTS GATHER · ASSAULT IN 9 H"), the gathering chip, the Charter's NAME row; the Charter tab now pages.

## Feel: zoom and motion, done (iq-m5-011)
- **Pinch zoom everywhere:** the dungeon, the hall, Greywater and the realm map each keep their own zoom, from 1× to
  3× (the realm map from its whole-map view up to 4×, starting at its usual 2×). While two fingers pinch, the view
  follows them smoothly; on release it eases to the nearest step where each world pixel is a whole number of screen
  pixels, so the pixel art rests crisp. A double tap on a map goes between its usual view and twice as close. Drags
  pan by as far as the finger moved at the current zoom. The dungeon zooms when no sheet is open over it.
- **Motion:** sheets slide up and fade in (0.18 s, eased) instead of appearing; a closing sheet fades out; switching
  tabs inside a sheet softens the new page in; moving between the hall, the town, the realm and a dungeon fades
  through dark (0.25 s). Taps work during the slide (the tap targets move with it).
- Cosmetic only: zoom and motion never touch the simulation (determinism unchanged).

## The Company and the squads, done (`sim/company.js`, `sim/squads.js`, iq-m5-012)
The player's purview is now **the Company**: up to four heroes (the founders at the start), followed everywhere. Every
other hero on party duty serves in an autonomous **squad**.

- **The Company** (`g.company.members`): swap or add members on the Company sheet (realm card, COMPANY). A swapped-out
  member goes back to the squads; a squad hero can be brought in the same way.
- **Stand-ins (the user's pick, 27 Oct):** a wounded member is sent home to mend; the fittest free hero (same class
  first, and the knight and cleric seats always filled) stands in, and keeps standing in until the member is fit, then
  goes back to their squad. The feed says so both ways.
- **The journey (the user's pick: "pick the next stop", 27 Oct):** the Company no longer walks home after every contract.
  It camps at the site, rests (by the Charter's Care: 1, 2.5 or 5 hours), then sets out for its next stop: the
  player's pick (any charted site the guild may take, Greywater or the hall), else the Steward's. Picks are made on the
  Company sheet's NEXT STOP tab or a site's sheet (COMPANY: GO HERE NEXT); a pick made while the Company is on the road
  or in a dungeon waits until it has arrived and rested. Travel between any two places follows the roads
  (`pathBetween`, `legHours`).
- **The Steward's choice:** home when raiders or the Cult are seen coming (and it stays home to defend until the danger
  has passed), when two members are hurt, when the Company's mood is low, or after a run of contracts away (Push 4,
  Balanced 3, Protect 2); otherwise the next contract, from wherever it is.
- **Squads:** heroes on party duty outside the Company form squads of three or four under the strongest and sharpest
  of them (up to 1 + the Barracks tier, so 4 at most), named for the leader ("Holt's Lance"). When rested and fit they
  choose their own contracts: about a level under their own, never a Deathmark battle, never a site the Company or
  another squad is headed for. They walk out, delve (0.8 h a floor) and walk home, shown on the map under their
  pennants; the contract is settled by the time-away summary model when the delve ends and pays the guild like any
  contract (gold, loot, renown, XP, wounds). Their kills count half towards the Bestiary, so the chapters stay the
  Company's to earn (a tuning value for the balance harness). Seen raiders or Cult torches keep squads home and turn
  back those still on the outward road; CALL HOME does the same on demand (a squad already inside comes home when done).
- **Where everyone is:** `awayNames(g)` (the Company's party when it is not at the hall, and every squad on a contract)
  replaces the old "the party" list everywhere: the hall, the town, guard shifts, raids, the forge's smiths, gatherings.
  The roster shows AT CAMP, IN GREYWATER, ON THE ROAD, ON CONTRACT, SQUAD ON ROAD or SQUAD CONTRACT. When the Company
  rests in Greywater, it walks the town square.
- **The map:** squads walk the roads under their pennants; the Company at camp shows a tent, a fire and its banner.
- **Saves:** an old save's trip finishes as before (a walk home ends at the hall); the Company is seeded from the
  founders, else the highest-level heroes.

## Feedback pass (iq-m5-013, the user's 13 points, 28 Oct)
- **Gold as before:** squads keep most of their takings as their own pay and upkeep and hand the guild a tenth
  (`SQ_TUNE.share` .1, raised by the Banner of the First Company), and a camp rest stands in for the old walk home
  (`CAMP_TUNE.k` 1: rest + the hours back to the hall), so the Company's contracts a day match iq-m5-011. Measured over
  20 in-game days with 10 heroes (3 seeds): iq-m5-011 about 1,010 gold a day, now about 1,030. Renown still comes from
  squads in full (about 1.8× the old pace); flagged to the user.
- **Pinch zoom follows the fingers:** the map zooms about the point between them and moves with them; letting go eases
  to a crisp step about the same point; double tap zooms about the tap. Fixed: a finger the browser took over
  (`pointercancel`) was never forgotten, so a later one-finger swipe read as a pinch (zooming instead of panning).
- **Sheets fit their content:** every sheet is drawn once out of sight to measure it (`measureSheet`, the
  `__IQ_MEASURE` hook in `font.js`/`draw.js`), then sits at the bottom of the screen only as tall as it needs, with a
  BACK/CLOSE bar under it (`sheetFoot`; BACK leaves a choice made inside the sheet first). One taller than the room
  fills the screen as before. The stash, the dungeon hero sheet, the map and the log always fill it.
- **Heroes page:** traits moved to the hero's own page (`ghero`: level and progress, job, squad or Company, what
  they are doing, traits with what they mean, mood, closest bonds, gear). The list shows level with a progress bar,
  gear strength and what each hero is doing now. Jobs are picked from a list with what each does (was: tap to cycle).
- **Stash rule:** anything no hero could use as an upgrade now or within five levels is sold or salvaged by the
  Purse straight away (`clearStash`); locked pieces stay.
- **Relics (`sim/relics.js`, `view/relicart.js`):** 12 one-of-a-kind relics, each with a guild-wide power while on a
  podium (the user's pick: display only): faster mending, +6% gold, +6% renown, +5% against a family, +4% home
  advantage, shorter rests, a slower Cult, more salvage, a bigger squad share, more monster loot. A boss win (from
  Grade II, more at higher grades), a champion slain or a named monster slain may turn one up; never a sure thing.
  2 podiums, +2 per Trophy hall tier; the rest wait in the vault. The five strongest rival guilds start with one each
  (worth raiding in M6). Raiders who get in carry off a displayed relic half the time (the Cult keeps what it takes).
  Podiums glow in the Trophy hall (or along the great hall's dais); RELICS on the stash screen opens the relics sheet.
- **Plain-English dice:** the tags over heroes say SPOTTED IT, SHARP EYES!, RESISTS: HALF HURT, LUCKY! SHRUGS IT
  OFF, CAUGHT or UNLUCKY! TAKES IT ALL; traits, affixes and uniques describe luck in words.
- **Summons:** two per summoner and four in a fight at most; built monsters and summoned things close in on a free
  side of their target instead of queueing behind each other (`flankPoint`), leaving gaps for heroes to move. Bigger
  arenas for crowded fights come with M6's giant bosses (dungeon generation unchanged so far).
- **Wounds:** a day at most (`MEND` in `hall.js`: 1, 0.75, 0.55, 0.4 days by Infirmary tier). Raid wounds on guards
  keep the plan's "out for days".
- **Copy:** the Company's waits name who is mending or which calling is missing; road events, gems and fall-backs say
  the Company (squads' lines are renamed to the squad); the Steward's board uses the Company and the player's pick.
- **Rank, gold and renown** moved from the realm card to the Guild screen (rank with its bar and what the next rank
  needs; tap the rank for the guild rankings and the full requirement).
- **Greywater's roofs** on the realm map were drawn point-down; now they are proper gables.
- **3D look:** mockups only, for the user to choose (https://claude.ai/artifact/3xufFmr33KWkTZ9WMZNCn1): A shadows,
  B + rim light, C + wall height, tile bevels and light pools (recommended). Nothing in the game changed yet.

## The living look, renown and time away (iq-m5-014, 28 Oct)
- **Deeper pixel art (the user's pick: look C, `src/gfx/depth.js`):** every figure, monster and prop is lit from the
  upper left, baked once per sprite and per mirror and cached: a 1-pixel highlight just inside the upper-left edge, a
  shade just inside the lower-right edge (the dark outline is kept), figures a little darker in their lower third;
  figures and tall props cast a short dithered shadow to the lower right; walls darken towards their foot in bands;
  stone floors get a faint bevel. Weapons are left as drawn (no dark edge, the user's ask); a legendary or ancestral
  weapon glows along its outline in its rarity's colour (`weaponGlow`). Light pools are drawn in warm bands.
- **Living fire:** every flame (wall torches, braziers, hearths, candles, campfires and the party's own torches)
  breathes: its light pool and glow swell and shrink with layered waves and a little noise, different for each fire;
  flame sprites shift and change pace; sparks rise from braziers, campfires and torches (`WorldView.ember`).
- **Renown (the user's ask: a quarter):** squads' clears and kills count a quarter of their renown
  (`SQ_TUNE.renown`), so rank comes at about the pre-squad pace (20 in-game days, 10 heroes: about 730 renown against
  650 before squads).
- **Time away slows (the user's ask):** the first 8 hours away count in full, the next 40 at half pace, anything after
  that at a quarter (`AWAY_TIERS` in `main.js`): a day away lives 16 hours, three days 34, a week 58 (was 168). "Since
  you left" says how much of the absence the realm lived.
- **Raid wounds** heal within a day too (half a day to a day, less with an Infirmary).
- **Dungeon weather (the user's ask: random, per map):** each contract rolls its weather from the site's terrain and
  the visit's seed (`visitWeather` in `trip.js`, kept in `ropts` so replays match). Marsh: fog 45, mist 25, rain 10,
  clear 20. Wood: rain 35, mist 15, wind 10, clear 40. Ash: ash 50, wind 15, clear 35. Peaks: snow 45, wind 25, clear
  30. Hills: wind 40, mist 10, rain 10, clear 40. Farm: rain 30, mist 10, clear 60 (rain doubled on a wet day outside).
  At full strength: fog cuts sight, foes' notice and trap spotting by a fifth and foe archers' range by 12%; mist cuts
  sight 10%; rain weakens fire 10%; ash strengthens fire 10% and cultists 5%; snow slows everyone 5%; wind weakens
  arrows 10%. Drawn by `src/view/weather.js` (fog banks with a clearing around the party's light, rain and splashes,
  ash and embers, snow, wind-blown dust); the dungeon card names it ("Thick fog"). Test runs, raids and the M1 tuning
  have no weather; balance with weather rolled per site: 57 of 144 at grades I–VI against 61 without (within noise).
- **The infirmary (the user's ask):** nurses in white with red-cross aprons (Sister Maribel and Nurse Tilly from
  tier 1, Nurse Rosalie at tier 3) tend the wounded at their cots (a soft healing glow) and work the apothecary shelf,
  wash stand and bandages; old Ysa stays. From tier 2 the back of the room is a spa and sauna behind linen screens, on
  tiled floor: a hot-stone stove (warm firelight), sauna bench, massage table, tub, towels, herb bundles, and at
  tier 3 ferns, a bucket and floor candles; attendants Liesel (tier 2) and Odette (tier 3) work there and steam rises
  from the stove and tub. Art in `tools/art/infirmary.py` (appended to the atlas; existing sprites unchanged).

## Skills and skill books, the UI engine (iq-m5-015, 28 Oct)
**Skills (`sim/skills.js`).** Ten per class, four carried at a time.
- Eight are learned by level (1, 5, 10, 15, 20, 30, 40, 55) and two come only from skill books:
  - knight: Cleave, Rallying Cry, Bulwark, Shield Charge, Guardian, Whirlwind, Sunder, Last Stand; books: Oath of Iron, Kingsfall;
  - ranger: Double Shot, Hunter's Mark, Volley, Snare, Eagle Eye, Barbed Arrows, Tumble, Arrow Rain; books: Windrunner, Heartseeker;
  - mage: Arc Spark, Frost Nova, Mana Shield, Meteor, Arcane Focus, Blink, Hex of Frailty, Ember Storm; books: Haste of Ages, Soulfire;
  - cleric: Prayer of Mending, Smite, Blessing, Renew, Grace, Sanctuary, Judgement, Beacon of Light; books: Aegis of Saint Orra, Dawnfire.
- **Ranks (1 to 5):** each rank adds 15% to the skill. A level skill gains a rank 30 levels after it is learned, and
  each book read for it adds one more.
- **Loadout:** the player picks the four on the hero's page (CARRY / CARRIED); without a pick, the newest are carried, book skills first.
- **In a fight** (`skillStep` in `run.js`): each kind has its own trigger (a splash when foes stand together, a heal
  when two are hurt or one is low, a stun on a target not yet stunned, and so on). There is a 1.2 s pause between skills.
  - A damaging skill takes the place of the hero's next swing.
  - Passives add to the hero's stats; buffs, marks, wards, bleeds and heals over time tick in `skillFx`.
  - Skill power is set by `SKILL_TUNE` against the at-level tuning.
  - Test runs without a site keep the M1 tuning (no skills).
- **Skill books** (`gainBook`):
  - a champion slain gives a 5% chance, a named monster 12%, each cache 1.2%;
  - an old hermit on the road gives a 2% chance per trip;
  - a trainer passing through Greywater (8% a day) sells one; the Steward buys it unless the Purse is set to Save
    or the coffers hold under four times the price.
  - A book goes to a hero of its class (the Company first, then the highest level) and is written in the feed.
- **On screen:** skills used in a fight float up in light blue; the hero page has a SKILLS section; the dungeon card
  shows the weather.
- **Balance** (`node tools/gradetest.mjs 24`, at-level fresh parties, wins out of 24 for Grades I–VIII):
  - before skills: 21, 10, 6, 5, 7, 12, 14, 19 (94 of 192);
  - with skills: 23, 24, 7, 4, 9, 15, 17, 18 (117 of 192).
  - Skills alone nearly doubled early wins. A damaging skill now replaces the next swing, and foes get up to +20%
    health and +8% damage, fading to nothing by level 60 (`SKILL_TUNE`), so Grades III–VIII stay within about 3 wins of before.
  - Grade II is now easy: to look at in the balance harness.

**The UI engine (`view/uiengine.js`, `gfx/legible.js`), the user's five points:**
1. **No light ring outside dungeons and raids:** the hall and the town are seen whole, lit by daylight by the hour
   (`daylight` in `hallmap.js`), with no torch ring and no vignette. Dungeons and raids keep the dark and the party's light.
2. **Sheets sized by the engine:**
   - every sheet is as tall as what it holds, up to the room above its BACK bar, and only then pages;
   - `pagedBlocks` reports the room its blocks need while the sheet is measured, which fixes the Company sheet
     splitting onto two pages;
   - the height eases when a tab or page changes it (`sheetHeight`) instead of snapping;
   - the Company rows are tighter and its note shorter.
3. **The chronicle ticker** in a dungeon shows the latest entries in full, up to three lines, the newest brightest.
4. **Scale 0.8:** the UI draws at 0.8 of its old size (`UI_SCALE` in `main.js`), and every scene rests at 0.8 of its
   old zoom (the realm map at 1.6×). Pinch still settles on crisp whole-pixel steps, or on the scene's default.
5. **Numbers stand out:** in body text every figure (counts, levels, gold, percentages, "Grade IV") is drawn in a warm
   tint (`numMask`, `numTint`), and coloured text is left as it is. Digits inside words and codes (m5, iq-m5-015) are not tinted.
- Also: the temple and stables sheets start their text below the X.

## The 28 Oct feedback, second pass (iq-m5-016)
1. **Fire where it belongs:** wall-torch flames sit in the torch's cup (`torchCup` in `world.js`) and brazier flames
   rise out of the coals; their light comes from the flame.
2. **Wall dressing laid out as a builder would** (`wall` in `dungeon.js`, its own random stream): torches spread evenly
   along a wall (about one per five tiles, never closer than four), other pieces keep a gap and never repeat the piece
   beside them; corridor pieces keep away from others.
3. **Jobs change only on the Heroes list:** the hero's own page no longer has CHANGE JOB.
4. **Weather above ground, felt below** (the user's pick):
   - outdoors, rain comes as a drizzle, rain or heavy rain (`weatherAt` returns `sev` and `shelter`);
   - in a downpour or a storm, townsfolk go indoors and walk slowly, heroes leave the courtyard, and carts and pilgrims
     on the map all but stop; roads slow (1.1 / 1.2 / 1.35, storm 1.4);
   - the day dims with cloud and rain (`daylight(hr, wx)`);
   - rain falls only on open ground: the hall's courtyard and the town's square and road (`d.sky`). Puddles and rings
     form in a downpour, and a storm flashes;
   - underground (`WEATHER_IN`, `visitWeather`), nothing falls from the sky:
     - drip: rain seeping in, drops falling at fixed spots into puddles (fire −5%);
     - flood: a downpour above floods about half the low rooms (`floodedRooms`), so anyone wading moves 25% slower (fire −10%);
     - mist / fog: marsh vapour;
     - ash: sifting from vents;
     - frost: rime on the walls, glinting ice, the party's breath (moves −5%);
     - draft: dust along the passages and torch flames leaning (arrows −10%).
   - Older saves' kinds map across (rain→drip, snow→frost, wind→draft).
5. **Clouds:** each is one smooth lit surface over a heap of puffs, shaded from the upper left with a flat, darker
   underside. Rain clouds are greyer; storm clouds tower into an anvil (`makeCloud` in `realmmap.js`).
6. **Light that behaves like light** (`view/lightcast.js`):
   - every light casts 120 rays over the floor plan, and walls, pillars and statues stop them;
   - the reached floor and the struck wall faces are lit, from three points round the flame for soft edges, plus a
     little bounce;
   - lights that do not move are baked once into light sprites;
   - debug switch: `LIGHTCAST.on`.
7. **Rooms of every size:**
   - dungeon rooms are cells, rooms, long galleries, broad halls and great halls, and the arena is the largest. Some
     lose a corner (L shapes) or have cut corners, though never the vault. Crypts and guard halls take the big rooms;
   - the hall's side rooms share each side's length by use (a long tavern, a snug infirmary, a big treasure room, a
     small map room and archive) and the chapel is wider;
   - Greywater's buildings are sized by use: a broad temple, a deep tavern, a small shop, long stables.
8. **Not built yet, and planned:** cities, regions and town life are set out for sign-off in
   https://claude.ai/artifact/XapNH6bppSF7Uo6bz6GP8B. It proposes iq-m5-017 regions and cities, iq-m5-018 a changing
   world, and iq-m5-019 places as scenes.
- **Balance** (`node tools/gradetest.mjs 24`, Grades I–VIII, wins of 24): 23, 22, 6, 10, 13, 12, 14, 20 (120 of 192; 117 before the room changes, so within the spread). Raid pass bands both PASS.

## The wider world, part 1 (iq-m5-017, 28 Oct; spec in `docs/m5-world-spec.md`)
1. **A continent** (`sim/world.js`, merged in `realm.js`):
   - 4400 x 3400 map px with five regions: Vellmarch (home, kept whole and shifted south-west), the Heartland, the
     Gloamfen, the Cinder Reach and the Frostspine;
   - six main places (Greywater, Highmoor, Saltmere, Cinderhold, Hrimgard, Reedmarsh) and six villages;
   - 12 new sites, three per new region;
   - the Company can stop at any of them (`isStop`, `stayHours`).
2. **Getting about** (`sim/travel.js`, the user's note): coaches on the main roads (`COACH_LINES`), riverboats on the
   Grey and the Sallow (`RIVERS`, quicker downstream), ships along the coast (`SEA_LANES`).
   - A journey takes the quickest mix the purse allows (`planTrip`); fares follow local prices, and a Save purse walks.
   - Greywater to Highmoor: 22 hours on foot, about 11 by coach. Greywater to Saltmere: 38 hours on foot, 21 by coach,
     riverboat and ship.
   - The trip keeps its legs (`T.legs`) so the map shows the coach, boat or ship (`partyAt` returns `mode`).
3. **Cities as scenes** (`view/citymap.js`, new townsfolk art from `tools/art/townsfolk.py`):

   | Place | Size | Buildings |
   |---|---|---|
   | Highmoor | 120 tiles | 115 and 87 homes |
   | Saltmere | 100 | 62 |
   | Cinderhold | 100 | 80 |
   | Hrimgard | 80 | 42 |
   | Reedmarsh | 80 | 18 |
   | Greywater | 70 | 42 |
   | villages | 36 | about 10 |

   - Every service is a furnished cutaway building, and each place has its own look (walls and castle, quays and
     ships, mines, snow and longhouses, stilts and boardwalks).
   - The people follow daily routines and shelter in heavy rain; rival guild heroes visit; the Company walks to its
     activities.
   - Floors in the hall, towns and cities are baked in chunks (`world.js`): Highmoor 42 → 24 ms a frame, the rank S
     hall 26 → 18 ms.
4. **The life engine** (`sim/life.js`, `view/lifesheet.js`, `tools/lifetest.mjs`):
   - 1,040 named people with roles, workplaces, homes, traits and ties;
   - 70 activities chosen by need and character, with outcomes into XP, mood, bonds, gold, gear (tempering), gems,
     books, recruits, rumours that chart sites, named-monster news, house standing, renown and the Cult;
   - 12 quest kinds (at most 4 open; a relic lead is rare and never certain), with `lifeAfterContract` in `settle`;
     the Steward favours quest dungeons;
   - daily life among the people of every visited place;
   - sheets: THE COMPANY HERE (NOW, QUESTS, PEOPLE) and each building.
   - **Balance** (50 stays): everyday gold about break-even (+3 to +18 a stay); gold put into gear 470 to 2,270;
     0.5% of a level a stay; replays identically.
5. **Clouds after the user's reference:** compact, a dome with puffs stepping down, a flat base, curl lines, and a
   scalloped shaded underside. Grey for rain, dark grey for storms, with rain beneath.
6. **The realm map** (`view/realmmap.js`, art in `view/realmart.js`): rebuilt as a tile world in the hall's 3/4 camera.
   - It is baked lazily in 192 px chunks, with the ground and the scenery drawn back to front; at most 60 chunks are
     kept.
   - Terrain: fields in strips with crop rows and hedges, woods of single trees, fen pools and reeds, ash with vents and
     smoke, snowy ranges, the coast with surf, and rutted roads, cobbled in towns.
   - Places and sites are drawn as what they are, with region labels.
   - Rivers come from `RIVERS`, widening downstream, with jetties at landings, bridges, and a ferry on the lower Sallow.
   - Riverboats, ships and coaches move on the map, and the Company rides in them when its leg is by coach, boat or
     ship.
   - Frame times: 1–2 ms when still, about 10 ms panning.
   - The coast was moved so the three ports sit on it; the realm zooms out to 0.5.

## A changing world, continuity and the hero sheets (iq-m5-018, 28 Oct)
1. **A changing world** (`sim/changes.js`, daily `worldDay` from `main.js`; state in `g.realm.dyn`):
   - Monster lairs (one family, gone once cleared or after 6–10 days, at most 3) and newly found ruins (14–20 days,
     at most 2) appear beside the roads, as dungeons of the region's grades near the guild's level.
   - Camps: a merchants' caravan (with a trading post, 3–6 days, at most 2) or a noble house's war camp (3–5 days);
     travelling fairs (stalls, players, a prize ring, 3–5 days); now and then a new village that stays (at most 8).
   - Dynamic sites and places join `SITES` and `PLACES` (`syncDyn`, on load and each day). A site that goes stays
     listed as gone for three weeks (`blocked` says "Gone"), so contracts, notices and quests that name it still read;
     nothing leaves while the Company, a squad or a rival is bound for it.
   - **The trading post** (Greywater, Highmoor, Saltmere and the caravans): four rare to legendary finds per three-day
     window, sold by other guilds' adventurers at five times the sale price; BUY on the building sheet while the
     Company is there. The Steward buys one clear upgrade (a quarter better) per window when the Purse is Arm. It costs
     about 12% of gold under Arm; income is unchanged.
   - **The Ashen Cult raids towns** once its threat is 60 or more: prices up and the stalls burned; if the Company is
     there it drives them off (XP, renown, the place's regard, the Cult's threat down, maybe a wound).
   - On the map: camps, fairs and new villages are drawn live with their labels; lairs and ruins as barrows and abbeys;
     the ground under them is repainted dry and clear of trees.
2. **The wounded stay with the Company** (the user's note: two heroes "magically" back at the hall). The wounded travel
   and camp with the Company (`T.carry`) and do not fight; away from the hall nobody stands in, since nobody can walk in
   from the hall. When the Company cannot fight and waiting is slower, it carries the wounded to the nearest temple or
   the hall (`mendTrip`); a temple halves what is left of a wound.
3. **The logic and continuity engine** (`sim/continuity.js`, `tools/continuity.mjs`, the user's ask): knows where every
   hero physically is and flags teleports (moving faster than a ship, or leaving or joining the Company while it is
   away), a hero in two groups, wounded heroes fighting, wounds over a day, ghosts, gone dungeons, duplicate items and
   bad numbers. `node tools/continuity.mjs 20 30` plays 20 guilds for 30 days: "no breaks". The old wounded logic
   showed 103 breaks; it also caught a crash in the rumour picker.
4. **The Heroes list** (the user's pick, design A): grouped into THE COMPANY (where it is), SQUADS and AT THE HALL; each
   row with portrait, level and class, gear, the level bar and what they are doing; on the right READY (to fight) or
   WOUNDED (heals in N h) for the Company, and the job ("Training, change job") for everyone else. The job
   "Contracts" is now "Squads".
5. **The hero page** (design A): class and level bar; chips for where, ready or wounded, mood and traits (tap a trait
   for its meaning); a paper doll with the hero at twice the size and the ten slots round them (rarity frames, power,
   a green arrow when a better piece waits in the stash); the chosen piece's card with WEAR … FROM THE STASH; every
   skill of the calling as a tile (carried lit, ranks, the level or book each comes from), tap twice to carry or set
   down.
6. **Closed buildings, as in Ragnarok's towns** (the user's note: not every home de-walled; only where heroes are):
   `view/buildart.js` paints each building once into a cached canvas (1–3 storeys by use, towers and spires, a keep,
   framed windows with shutters and flower boxes, stained glass, signs with icons, awnings, banners, steep roofs with
   ridges, gables, dormers and chimneys, icicles), in each place's own style (timber over stone, whitewash with blue
   roofs, dark stone, logs under snow, planks and thatch). Homes stay shut; a service building fades open while a guild
   hero is inside or beside it. Buildings depth-sort in 16 px strips (`view/world.js`). Lit windows at night; rain only
   on open ground. Street life: smoke, birds on ridges, cats, dogs, hens, horses, porters, carts, market crowds, a
   lamplighter's round at dusk. Camps and fairs get their own layouts (tents, horse lines, a stage and a ring, drill
   dummies at a war camp); the trading post has its own furniture; wounded Company members rest at the inn.
   Frame times about the same as the old cutaways (Highmoor 21–31 ms at 0.8).
7. **Smaller fixes:** the ruin's campfire flame sits in its ring of stones (it used a brazier's height); the Company
   is named over its heads in the hall and in towns.

## Planned towns, living roads and the first sign-offs (iq-m5-019, 28 Oct)
1. **Planned towns** (the user: "the cities look SO packed… not realistically planned"): `view/citymap.js` lays each place out
   as a planned medieval town: gated walls with towers, main streets to an open central square, side streets and lanes,
   burgage plots with fenced yards (vegetables, privies, woodstacks, washing, fruit trees, hens, beehives, kennels),
   orchards and greens; the temple on its own square with a churchyard (wall, lychgate, graves, yews); the castle in its
   bailey; noble manors with walled gardens; Saltmere's quays with cranes; hot springs in Hrimgard and Cinderhold; hedged
   fields, pasture and a windmill outside. About 40–45% of the ground is under roofs (was about 80%). The square's
   centrepiece by place: grand fountain, fountain, buttercross, market cross or well; Highmoor adds a pillory, gallows,
   statue and market carts.
2. **New street furniture**, painted once by a small ray-caster (`view/propart.js`) and cached: fountains, crosses,
   statues, wells, troughs, carts and wagons in 3D (and moving horse-and-carts on the wide streets), cranes, dovecotes,
   beehives, hedges, walls, fences, graves, yews, fruit trees, flower beds, benches, wall towers, a windmill.
3. **New places to visit** (`sim/world.js`, `sim/life.js`): the armourer (tunes gear), the spa (mood, healing), the tailor,
   the bakery, the counting house, public gardens and the churchyard, each with staff, things the Company does there,
   and its own building and furniture.
4. **Town events and street encounters** (`sim/life.js`): one event a day at most per place (market day, a tournament, a
   fire, a fever, a noble procession, a Cult preacher) that the Company joins; street encounters (a cutpurse, a brawl,
   other guilds' heroes, a lost child, an urchin's rumour, a swindler, a noble's footman, an admirer), some decided by
   plain-English dice. The town sheet shows today's event.
5. **The realm map's units** (`view/realmart.js`, `view/realmmap.js`): heroes by class with walk cycles, the Company in
   file behind its banner with the wounded in a handcart, camps (tents, fire, heroes sitting, the wounded lying), rival
   parties in their colours, squads under pennants, 3D wagons, mule trains, pilgrims, patrols, riders, shepherds and
   flocks, Cult bands, raid scouts, lanterns at night, hoods in rain.
6. **The user's sign-offs, round 1** (https://claude.ai/artifact/2jP1tcX2AnWJU5UD5mjLoW):
   - **Faster levelling:** `perLevel` is now 1.6 + 0.3L + 0.0005L² (was 2 + 0.9L + 0.012L²): level 10 in about a real
     day, 20 in about 3 days (measured), 100 in about 2½ months (estimated).
   - **Travel by day and ground:** on foot, by coach and riverboat the Company travels 06:00–21:00 and camps by the road
     overnight (`withNights` in `sim/travel.js`, a `camp` leg drawn on the map); ships sail on; fen, ash and mountain
     roads are slower (`GOING`). The Steward prefers nearer contracts (`pickContract`'s `from`); the camp rest after a
     contract is shorter (`CAMP_TUNE.k` .1) so gold per day holds.
   - **The Trophy hall** lifts resting mood 3/5/8% per trophy by tier, at most +25% (`trophyLift` in `sim/hall.js`).
   - **A stats line on the hero page** (`heroSheetStats` in `sim/run.js`): health, damage a blow, armour, and a
     healer's prayer; a better piece in the stash shows what it would add.
7. **Fixes:** the Company no longer drops its wounded when it waits in a place for work; the old Greywater scene file is
   gone; a crash-proof guard for dynamic places without positions.
8. **Balance measurements** (`tools/balance.mjs`, measure only): 60 game days: Company level 9, rank E, 82 contracts;
   raids cost about a fifth of contract income early; gold piles up with no Tavern built (no recruits, no squads);
   per grade at level (`gradetest`): Grades I–II win 90–96%, III–IV only 12–40%, V–VIII 45–80%. To tune in the balance
   pass.

## Loose ends (iq-m5-020, 28 Oct)
1. **Cult raids seen in towns:** while a town is raided (`raidedNow`), some market stalls burn: charred boards and
   awning, low flames, a column of dark smoke leaning with the wind and rising sparks (`burning` in `view/world.js`).
2. **Skill icons:** all 40 skills have their own 12 × 12 pixel icon in their own colours (`view/skillart.js`,
   `drawSkill`), drawn on the hero page's skill tiles; ranks show as five small pips under each tile (the detail line
   still says "rank 2 of 5"). Animations wait for the round 2 sign-off.
3. **The city first-open pause:** the city builder re-ran a whole-city flood fill per building; it now reruns only
   after a way is cut (identical layouts, about twice as fast). A city opened for the first time shows a dark
   "Entering Highmoor" cover while its nearby buildings and 3D things are painted 20 ms a frame (`CityMap.warmStep`,
   `arriving` in `main.js`), then fades in: the longest frame fell from about 1 s to about 0.2 s.
4. **The Company at work in a place:** each hero walks to the nearest building of its activity's kind (a market, a
   temple), not a random one across the city.
5. **Fix:** on the Company's NEXT STOP list a long place name (a war camp) wraps clear of its region and hours.

## Round 2: pace, rare skills, animations and trophies (iq-m5-021, 28 Oct)
The user approved all of round 2 (notes in `docs/design-plan.md`, decisions table).
1. **Pace:** levelling a touch slower (`perLevel` ×1.15): Company level about 8 after 60 game days (was about 9).
2. **Class skills earlier:** the eight level skills come at 1, 3, 6, 9, 12, 16, 20 and 25; rank 2 still comes at the
   old levels (`RANK2`, 31 to 85) so ranks keep marking the middle and late game. The Steward now carries skills by use
   (`KIND_V`: the party heal, crowd damage, a strong blow ahead of passives and escapes) instead of the latest learned.
   At-level win rates by grade (gradetest, 16 runs): 88/81/56/75/63/88/69/88%, Grades III–IV no longer far too hard.
3. **Rare skills** (`RARE` in `sim/skills.js`): eight per class (32 in all). Mastery ×3 (tomes read at 60/70/80; tomes
   drop rarely from Grade VII–VIII final bosses and wait on a shelf, `g.tomes`, until someone can read them), Legendary
   ×3 (deeds from level 50: a named monster slain with the Company, a Deathmark win or a Bestiary chapter, or while a
   given relic stands on a podium; `rareDeeds`), Ascended ×2 (level 100 and the rite at the Ashgate, to come with the
   Events and Quest Engine; `h.rare.rite`). Hero state in `h.rare` (tomes, deeds, rite); `startOf` passes it with the
   guild's relics and Bestiary (`rareFor`). Twenty new combat kinds in `run.js` (`rareCast`, `saveFall`, `rareFx`):
   lines, shatter, roars, mass taunts, forms (Titan, Archon, Avatar, Eternal Hunt), the rampart, leap-shots, zones,
   spirit beasts, shadow, room-wide shots, time stop, the black sun, mirror images, echo, ice tombs, falling stars,
   unmaking, resurrection, the choir, mercy, the martyr's vow, the miracle. `skillStep` now goes through `castOne`.
4. **Icons and animations:** all 72 skills have an icon (`view/skillart.js`) and an animation (`view/skillfx.js`:
   about twenty styles in each skill's colours; lasting effects for zones, forms, spirit beasts, ice tombs, falling
   stars, images, shadow, the rampart, mercy and passive auras). The hero page lists rare skills in their own row with
   what each needs.
5. **Trophies as they pile up** (`trophyDisplay` in `sim/vault.js`, `trophySpots` in `view/hallmap.js`,
   `view/trophyart.js`): a wooden rack of three by the hearth before the Trophy hall; then 6 / 12 + 2 pedestals /
   20 + 4 pedestals + a centrepiece, in two neat rows on the walls by grade from the door inward; named monsters'
   heads on pedestals in their family's look; the most famous kill as the centrepiece; the rest in a chest shown as a
   count; a stolen trophy leaves an empty hook tagged with the raider's name while it can be won back.

## The Events and Quest Engine, steps 1 and 2 (iq-m5-022, 28 Oct)
`sim/events.js` runs everything that happens outside dungeons from one library and one director.
1. **The library (`EVENTS`):** each event names where it happens (`road`, `street`, `town`), when (`tod`, weather `wx`),
   the country (`terrain`, `region`, a place's services `svc`), who it needs (`need`: a class in the party, the Cult's
   threat, a rival guild's mood, the guild's renown or rank), its weight `w`, its cool-down in days `cool`, and what it
   does: one outcome, weighted outcomes, or a `test` of the best-suited hero's knack (their class and traits, a d20,
   told in plain words). Outcomes carry a line of story and `fx`: the party's or one hero's mood, gold (in local units),
   renown (× grade), a place's regard, a noble house's reputation, a rival guild's standing, the Cult's threat, and on
   the road arriving hurt, a detour, draughts, a master craftsman or a skill book.
2. **The director:** an event is likelier after a quiet stretch (tension per kind), the realm has busy and quiet
   stretches (a phase that turns every three days), nothing repeats inside its cool-down and anything seen lately is
   less likely, each region leans to its own events (twice the weight), and dangers grow with the guild's rank (and the
   Cult's road raids). Road events are chosen and settled when the Company sets out, so a detour lengthens the journey
   from the start and nobody jumps back along the road.
3. **Moved in:** the 8 road events (from `realm.js`), the 8 street encounters and the 6 town events (from `life.js`).
4. **New, 61:** 34 on the road (storm shelter, mud, wolves, fen-lights, ash squalls, rockfalls, tolls, deserters,
   escorts, pilgrims, a wounded knight, a hidden cache, a hanged man's shade, a highwayman's duel, a wedding, a lame horse,
   a ford in spate, a she-bear, Cult waystones and a defiled shrine, rival guilds blocking or sharing a camp, looters,
   players, a courier, herbs, an old battlefield, fog, frost, a hunter, a seer, a vast shadow over the clouds, a stray
   dog, a bandit camp, an old soldier, a ferryman, the top of a pass), 17 in the street (a friendly bout, a bucket line,
   a runaway horse, heckling a Cult preacher, a bard, a debt collector, a lost ring, fried eel, a smith's apprentice,
   dice, a veteran's tale, cellar rats, the night watch, children playing at the guild, a sickbed, a lordling's insult,
   a thief), and 10 town events (a flood, a saint's day, a hanging, a horse fair, rats in the grain, a rival guild
   recruiting, storm damage, a lantern festival, a circus, a town council).
5. Measured over 60 game days (3 guilds): 60 different events fired; no single road event above a tenth of the total.
   Next (step 3): the main story and the first regional arcs, the quest journal, map markers and the Steward taking up
   quests by the Charter; then step 4, quest dungeons.

## The Events and Quest Engine, step 3: story arcs (iq-m5-023, 28 Oct)
`sim/arcs.js`: chains of steps across places, roads and dungeons.
1. **Steps:** visit (the Company reaches a place), stay (hours in a place), clear (a Company contract won at a site),
   road (told by the event director on a road in a region, ahead of other road events), rank, allies (rival guilds at
   standing 25 or more), wait (days), choice (the Steward chooses by the Charter's Temperament).
2. **The main story** (the design plan's five acts in this realm): I The Broken Charter (Greywater, the Greywater
   Catacombs, rank E), II Salt and Silt (Gullhaven, the Drowned Bell Crypt, House Ashcombe in Saltmere, the Blackwater
   Sepulchre), III Under the Mountain (Cinderhold, Emberdeep, where a Company hero is touched by the Hollow, the Cinder
   Reach, the Hall of the Slag Kings), IV The Withered Court (Reedmarsh, the Mire Fane, the Ashen Court, then the pact
   choice: Bold breaks it, Steady keeps it secret, Careful renews the seal), V Ashgate (Oswin's Tomb and Kingsbane,
   the Frost Vault, three rival guilds as allies, the Crypt of Ash). Each act opens when the last is done and the
   Company is near the act's grade.
3. **Other arcs (18):** two per region (the Miller's Ghost, Roots in the Crypt, the Kingsroad Toll, Under Highmoor, the
   Stilt-Folk's Debt, the Quiet Bells, Ashby's Lost Shift, the Black Pyre, the Barrow-Kings of Rimehold, Beyond the
   White Veil), one per noble house (a Varrow wedding, Saint Orra's bones, the Tallow-gold debt), the Ash Preacher (Cult
   threat 50+), a feud (a rival at −30 or worse), and two personal arcs (the Touched One, Old Debts). One comes up at a
   time, a few days apart, at most three open, gated by the Company's level.
4. **What you see:** the JOURNAL tab on the Guild screen (open quests with the step now and where, the town quests,
   what is done); gold and pale pennants over the places and sites the open quests want on the realm map; the story in
   the feed. **The Steward** takes up quests by the Charter (Bold: all; Steady: the story, regions, houses and the
   Cult; Careful: the story only): it goes to the places they name when nothing else calls the Company, and prefers
   the dungeons they want when they are within six levels.
5. Measured: in 120 game days each test guild finished Act I and two Vellmarch arcs; Act II waits on a Grade IV site,
   in step with the Company's level. Next: step 4, quest dungeons (a named boss, a rescue, an escort, a stolen relic).

## The user's notes on the journal and the map (iq-m5-024, 28 Oct)
1. **No counts in the journal:** no step numbers ("1 OF 4"), no tally of open or finished quests; the open ones sit
   under UNDER WAY and the finished ones under THE TALE SO FAR, so the way to the end stays unknown.
2. **The realm map with depth** ("the assets look flat, like stickers on a page"): the ground has relief (a height
   field per terrain, gentle for farmland and steep for hills and peaks, blurred across borders and shaded by a light
   from the upper left); every tree, rock, house, mountain, site and the hall keep casts a shadow down and to the
   right from its own silhouette, with a darker patch where it meets the ground (`shadowOf`), and is lit from the upper
   left (`litOf`). Bridges, jetties and boats cast none.

## Bubbles, trees and finding people (iq-m5-025, 28 Oct)
1. **Speech bubbles** follow their speaker: when the speaker is panned off screen (in a town, the hall or on the realm
   map), so is what they say; they are no longer pinned to the screen's edge.
2. **Units among the trees:** the realm map keeps each chunk's tall things (trees, rocks, houses, mountains); after the
   moving things are drawn, any that stands in front of one and overlaps it is drawn again over it, clipped round
   anything standing nearer still (`occlude`), so a party walking into a wood goes in among the trees.
3. **Finding people:** tap a hero's name over their head (in a town or the hall) or their row in THE COMPANY HERE
   (FIND) and the view pans to them, with a ring round them for a moment; tap the Company's line on the realm card and
   the map pans to the Company, wherever it is. The town's quests no longer show step counts either.

## Guild tags, the crowd budget and a fix (iq-m5-026, 28 Oct)
1. **Fix:** the realm card's road bubble (iq-m5-025) had lost its drawing code to a comment, which would have stopped
   the realm screen whenever the Company spoke on the road.
2. **Tags:** the Company on the road carries a tag with the guild's name (IRONQUILL · THE COMPANY), each squad the
   guild's and the squad's names, and each rival guild's party its own name with its colour.
3. **The crowd budget** (the realism engine): only so many ordinary travellers are drawn at once, about four groups by
   day and two by night in a phone's view (more when zoomed out), always the same ones from frame to frame; at most two
   rival parties on screen. The Company and the guild's squads always show.

## The language engine x3, hero voices and shared traps (iq-m5-027, 28 Oct)
The user's ask: "expand the possible dialogue and conversations simulations by 3x so everything is new and every hero gets their own vocal identity", and "if 1 spots a trap the rest should also avoid it".
- **Voices (`sim/voices.js`).** Twelve voices (gruff, dry, grand, warm, eager, nervous, blunt, poetic, devout, sly, cheerful, stoic), picked from a hero's traits, else their calling; the founders keep theirs (Brann gruff, Wren dry, Odrin grand, Sefa warm). On top, a personal stamp from the name: a catchphrase, a pet word, an oath. `speak(h, line, r)` now and then adds the voice's opener or closer, the catchphrase or an oath; it keeps "I" and names capitalised.
- **Dungeon talk (`sim/talk.js`).** Tables keyed by voice: 432 → 1,834 distinct lines; every topic has lines for all twelve voices. Combat barks (`BARK` in `run.js`): 42 → 126, spoken in voice (`voiceLine`).
- **Written conversations (`sim/banter.js`).** 164 → 553 conversations, 30 themes (from 10), solo musings and gear lines tripled. Old lines that named a founder now name whoever of that calling is in the party, and `{K}`/`{R}`/`{M}`/`{C}` name the heroes actually cast (`fillNames` in `talk.js`).
- **Outside dungeons.** Hall lines by activity and voice (60 → 180), hall staff (48 → 144), town folk (55 → 165, plus tables for the trades, balls and fairs), life engine activity lines (58 → 174), rival chatter (38 → 114), stand-in feed lines. A bug since iq-m5-020 that kept heroes silent in town is fixed.
- **Traps.** A spotted trap is known to the whole party at once: everyone re-plans round it, and a known trap only catches someone a fight drives onto it.
- Realm guild tags no longer draw under the realm card.
- Checks: determinism 12 same, raids same and PASS, life replay same, continuity no breaks, UI audit clean; at-level grades unchanged within noise.

## Event scenes: the road played out (iq-m5-028, 28 Oct)
The user's ask: "any quest small or otherwise should have a small instance map of the event, where i'm brought to an area view like i would to a dungeon ... bandits ambushing then a instance area appears where it happens and resolves ... unless it's like finding gold on the ground".
- **`sim/scene.js`.** `buildArea(seed, map, land)` builds a 46 x 32 piece of the road in its own country: a wandering road, the verge, trees (pines and snow in the Frostspine, stumps and ash in the Cinder Reach, pools and reeds in the fen), and a set piece by map: woods, camp (a fire, bedrolls, a woodstack), barn, ford and bridge (a stream across the road), shrine (a wayside cross), crossroads (a gallows), ruined chapel, mountain pass (cliffs), fen, farm (hedges, fences, a field, a haywain), old battlefield. Trees stand back where the scene plays out so nothing is hidden. `SCENES` stages 36 road events and 8 story-arc road steps: who is there (pedlars, pilgrims, a wounded knight, a hanged man's shade, a she-bear, wolves, bandits, rival heroes...), and the beats by outcome (walk, say, act, a bystander moves, an effect, fight, duel). Weather lines and small finds stay text (`TEXT_ONLY`: fog, frost, ash squall, shadow, the view from the pass, herbs, a lame horse, a washed-out bridge).
- **Fights (`run.js` `newScene`, `sceneStep`, `resolveScene`).** The heroes' own combat AI and skills; foes matched to the Company like a boss (health to its offence, blows to its defence; a duellist to the one hero who steps up). Bandits, cultists, looters, deserters, rival heroes, the highwayman, wolves and the she-bear (a new sprite, `mq_beast_bear`). They break and run when beaten; nobody dies in a scene (the downed are got up after). Tuned with `tools/scenetest.mjs`: an ambush leaves the party at about 55-75% health at every level from 3 to 80; the knight wins about three duels in four.
- **Settled at departure, like a raid.** `roadEvents` plays each scene out when the Company sets out (`stageScenes` in `events.js`), so watching changes nothing; a fight's hurts become each hero's own (`res.hpOf`, carried into the next contract as `mods.hpOf`, partly walked off), the duel's result picks the line, the scene's names, house and rival are the feed line's. Its length is a halt on the journey (`e.halt`; `fitScenes` spaces them; `movedFrac` in `company.js` keeps the Company still on the map while it plays).
- **Seeing it.** On the realm map a new scene takes you to it (a fade, its title, the Company's health, the chronicle with who says what, speed, BACK TO THE MAP); when it ends you are back on the map. Anywhere else a chip offers it: ON THE ROAD: A PEDLAR · WATCH. Debug: `__iq.testScene(id, luck, branch)`.
- Pace unchanged (`tools/balance.mjs 6 60`: Company level 8.2 at day 60). Checks: determinism 12 same, raids same and PASS, life replay same, continuity no breaks, UI audit clean (with scene screens).
- Next: street and town events staged inside the town scenes; quest dungeons (Events and Quest Engine step 4).

## More art, see-through, and the Audit & Logic Policing Engine (iq-m5-029, 28 Oct)
The user's asks: "more variety including tree types, town/guild hall/instance/dungeon assets"; "any object that is obstructing them should have reduced opacity so we know its in front of the person"; "an Audit & Logic Policing Engine that checks every aspect of the game ... bug and inconsistency / illogicals catching".
- **Sprites (atlas 567 -> 601, `tools/art/flora.py`, `tools/art/dress.py`).** Trees: oak, birch, snowy birch, willow, two autumn trees, dead, charred, poplar, spruce, sapling. Undergrowth: three bushes, mossy and snowy rocks, rock clusters, a fallen log, toadstools, tall grass, bracken, dead bush. Dungeon dressing: bone pile, broken pillar, iron cage, rusted rack, fallen beam, candle cluster (lit), broken sarcophagus, torn banner, stone brazier (lit), shackles, stalagmites, webs. Road scenes grow groves by country (wood, field, hills, fen, snow, ash); dungeon rooms are dressed by type from their own random stream (layouts, foes, traps and loot unchanged; solid pieces only in corners; `DRESS.on`).
- **3D models (`view/propart.js`, 34 new).** Trees (oak, birch, willow, poplar/cypress, autumn, blossom, fir), market stalls with goods, signposts, milestones, barrel and crate stacks, pumps, notice boards, rain barrels, planters, barrows, inn signs, wayside shrines, stone benches, lamp posts, hitching rails with horses, tents and pavilions; for the hall weapon racks, armour stands, targets, dummies, banner poles, sparring ropes, firewood, anvil, grindstone, pot plants, long tables. Placed through every town, camp and fair (`citymap.js`) and the hall's yard, garden and rooms (`HallMap.dress`, view only; raids unchanged). The model painter is about 30% faster (pixel-identical).
- **The realm map (`realmart.js`, `realmmap.js`).** Oak, birch (green, gold, frosted), willow, poplar, bare trees (dead, charred, winter, fen snag), stumps, saplings, bracken, flowering shrubs, mossy rocks; woods grow in groves by region, water (willows by rivers and lakes) and age; autumn woods; poplar avenues by villages; bake time unchanged.
- **See-through (`world.js`).** Anything tall drawn in front of a hero or person of interest (the Company, rival heroes, a scene's people, foes in sight; not townsfolk, staff or animals) and covering them is drawn faint: trees, walls, props, buildings, 3D things.
- **The Audit & Logic Policing Engine (`tools/police.mjs`, `tools/police/`).** Five layers (static, data, sim, live, tools). On its first runs it found and these were fixed: three story-arc road scenes keyed to the wrong arcs (never played); "into the The Quiet Bells" / "Bought the The Unwritten Page" (a third of the sites, relics and unique items start with "The": `sim/words.js` `the()`/`The()`); a quest line starting in lower case; a mage answer that always named Odrin; swapped-out gear left in the stash after the Steward fitted upgrades (now cleared at once); a stale code-map entry. `node tools/police.mjs --full` reports 0 errors.
- Checks: police --full 0 errors (determinism 12 same, raids same and PASS, life replay same, UI audit clean), continuity no breaks, scenes no timeouts, at-level grades unchanged within noise.

## A logical rescue, and the engines propose (iq-m5-030, 28 Oct)
The user: "if heroes all get knocked out then we need to be logical on how they get transported back or out ... all the engines should not be reactive but always propose additions or improvements".
- **Everyone down in a dungeon (`rescue` in `guild.js`, live runs and the summary model alike).** Nobody walks out alone: heroes of a rival party working the same halls carry them out and keep 40% of the haul; or the guild's squad on the same contract brings them out for nothing; else the Steward pays bearers from the nearest village or town to go in with lanterns and litters (a fee from the haul, then the coffers; the lesser half of what they carried left behind; 4 to 8 hours before they are found, added to the camp). The chronicle tells it ("The last of the Company falls. The dark goes quiet." ... "lantern light and voices"), the feed names who and what it cost. Wounds as usual (a day at most); nobody lost.
- **Beaten on the road.** If the whole Company goes down in a road scene, their attackers take what they can (gold) and leave; they come to an hour later and limp on (a longer journey).
- **The advisor (`tools/police/advise.mjs`, layer `advise`).** Plays three guilds for 60 days without player input and turns measurements into proposals: the Steward never builds or recruits; gold piles up; rank S is about 550 real days away; 15 of 70 road and street events never happen; street and town events are not played in the towns; supplies nobody uses; Ascended skills that can never be learned; stolen goods that can never be recovered; the end game's requirements untracked; routs and how they are rescued. Each is in `docs/police-report.md` with what to build.
- Fixed: the Squads job was still called "Contracts job" on the squads tab; handoff inconsistencies (skill levels, the item power formula, raid wounds, travel times, round 2 status).

## Natural ground and roads (iq-m5-032, 29 Oct)
The user, on the road scenes: "the paths seem a bit too unrealistic where it's angled, and the grass looks weird like a carpet, same for the dungeons".
- **The painted ground (`view/ground.js`).** Each floor pixel takes its colour from its position in the world (a pixel maps straight to a point inside its cell), so neighbouring cells join with no seams and nothing repeats: grass with broad lighter and darker patches, yellower and bluer greens, clumps, blades, clover and flowers in drifts, darker under trees, worn beside paths; dirt and sand with pebbles; the dungeon cobbles, hall flags and courtyard cobbles keep their patterns but every stone has its own tone, with wear in the open, damp and grime by the walls, moss in the corners, stains and the odd crack, and the look C bevel per stone; planks with their own boards and knots; water with depth; fords of shallow water over stepping stones. Where kinds meet, the edge is natural, not a staircase.
- **Roads at any angle.** A scene's road is drawn from a smooth centreline (`d.line`; the sim still walks the grid cells) as a band with two wheel ruts, a greening crown, soft grassy verges and worn grass beside it; streams wind along their own curve (`d.stream`).
- **Performance.** Floors are baked into chunks within a frame budget (the first frame on a new map 140 ms, then 7 ms a frame) and kept in least-recently-used caches capped at 6 and 10 megapixels; a city's first-open pause paints the ground around the camera. `GROUND.on = false` brings back the old tiles.
- **Moving freely.** The user asked: units move freely, with continuous positions; the grid only plans their routes and draws the tiles.

## Hard but fair, the Steward's hand, the end game and its pace (iq-m5-031, 29 Oct)
From the round 3 sign-offs and the user's follow-ups (28 to 29 Oct).
- **Nobody is lost for good in a fight.** A hero who falls in a Deathmark battle is gravely wounded: carried home, out for about a week (shorter with the infirmary and the Heart's relic), with a lasting scar, a trait with an upside and a downside (`SCARS` in `people.js`, `graveWound` in `guild.js`). The summary model does the same. Every screen that said a Deathmark fall was permanent now says so.
- **The Deathmark call (the user, 28 Oct).** At the lair door the party gathers for a fixed 12 seconds while the Steward weighs the odds (`bossOdds`/`doorCall` in `away.js`, the summary model's own numbers, read a little off) against the Charter's bar (Bold .22, Steady .33, Careful .48). A player watching gets THE LAIR DOOR card (the odds in words, GO IN / FALL BACK, defaulting to the Steward's call; the answer is kept in the run's options so a replay goes the same way). Turned back, they watched it from the door and know it a little better. Inside, once the fight turns, the leader calls the fall back, up to twice, and it can fail: the boss between them and the door, someone pinned, more fallen to carry; a ranger helps (`fallBack` in `run.js`, `fallbackChance`). Getting out costs a quarter of the items and a fifth of the gold, and the boss is ready for them next time (+6% health, +4% damage per time, up to three, until it is beaten; `st.remember`). Test runs without a site keep the M1 tuning.
- **The Steward builds and hires (`sim/steward.js`).** By the Purse, the Map Room first when it holds the guild back, the treasure room when raiders threaten, a recruit a week at most, never below a reserve; hero wages, hall upkeep and repairs as gold sinks, shown on the Guild screen's HALL tab; a Charter switch (BUILDING AND HIRING: THE STEWARD / IN YOUR HANDS). Short materials are bought in Greywater at 2.5 times their worth, by the Steward and now by the player at the merchant.
- **Salvage by need (the user, 28 Oct).** With a smith on site, unused gear is salvaged when it yields materials the guild needs (the next rooms, a working stock for the forge by its tier: `matNeed`) and sold when not; without one, the old rule by rarity.
- **Supplies are used (`run.js`, after `WX`).** A torch is lit where sight is cut (fog, mist, a flooded floor) and gives it back for four minutes, with a better eye for traps and hidden caches; an old scroll is read when the party is lost on a floor (it maps the stairs or the lair and the vault key); a powder bomb is lobbed into a pack of three or more (an area blow, fire, at most one a fight); a mana draught lets a mage or cleric use a waiting skill again in the boss fight. The chronicle tells each use and the icon pops over the hero; a torch widens the party's light. Grade III and VII pass rates are unchanged (35/48, 43/48 with built monsters).
- **The end game tracked (`sim/endgame.js`).** Five marks in the journal (THE END GAME, ticks, no counts): rank S, the Crypt of Ash, first among the guilds for a week, the world beast (M6), and one drawn for the realm (the Bestiary, the three houses, the hall at its finest, half the relics, every regional tale, the Cult broken, a hero at the height of their craft).
- **The Ascended rite** is taken at the shut Ashgate by the Company that ends the main story, and by any hero who later wins at the Crypt of Ash with the Company.
- **Pace, measured in true game days.** The harnesses had counted their own steps, which run about 1.7 times behind the game's days (a contract moves the clock on too); `tools/balance.mjs` and the advisor now count game days. Levels keep the agreed pace (`LV_PACE`): level 20 in about 3 real days of casual play, 40 in about 10, 60 in about 22; past about 80 they wait on rank S and Grade VIII. Renown grows as grade^1.35 (it was grade², which with a runaway, below, put rank S at a month): rank S at about 80 real days, level 88 (the Crypt) at about 85, so the end game lands at about three months. Rank thresholds unchanged.
- **Fixed, found by the long road:** renown for a returning named monster grew with every death without limit (95% of all renown by day 900; now capped like their strength); the Company staying at a fair or camp that packed up crashed the life engine (they now pack up and move on; quests there lapse); the last "Anyone who falls here is lost" line.
- **The advisor's long road** (`advise`, with `--full`): one guild for 1,500 game days, checked against the three-month target.

## Town events played in the towns (iq-m5-033, 29 Oct)
The user's roadmap item: "Play them inside the town (a brawl in the tavern, a thief running across the square, a fire with a bucket line), as the road events are on the road."
- **Recorded (`sim/happen.js`).** When a street event fires (the Company staying in a place) or a town's event of the day fires (any known place), the life engine keeps a small record in `g.life.happen` (the last 20): the event, the place, the hour it starts and how long it lasts (a street event about an hour; market day eight hours from seven or eight, a procession an hour and a half about noon, lanterns from dusk), the hero and how it went (luck, or which weighted outcome), the building it belongs to (the event's services against the place's), the district and the line. Nothing is drawn from the event's own random stream (the district, house and rival it already picked are kept; the start hour and which building come from a stream of their own), so every sim result is unchanged (lifetest and balance output identical before and after). `PIECES` names each event's set piece and its chip words.
- **Staged (`view/townstage.js`, a `TownStage` per `CityMap`).** While a record's hours cover the hall clock, the town plays it with its own people: whoever is involved leaves what they were doing and walks there (the stretch out of sight is walked as the town's people always walk it there, so they are on their way when anyone looks), onlookers drift over from nearby, strangers step out of a door or come in at the gate and leave the same way, and when it is over everyone goes back to their day. A street event whose hero is late to it finishes before it ends. Six set pieces: **fight** (brawl, bout, the night watch, a lordling's insult when it went badly: squaring up, blows, a ring of onlookers, the watch running over, the recorded winner standing), **chase** (a thief or a cutpurse, a loose horse: along the streets with the hero after them, caught or lost; a horse that gets away smashes a stall), **fire** (a chimney fire or a house on fire: flames that catch at one end of the roof and spread, windows glowing, black smoke and sparks, a bucket line from the nearest well, fountain or pump with the hero in it, buckets passed hand to hand and thrown, dying down by the end), **crowd** (a Cult preacher on a box and the hero heckling him, a bard in the tavern, children playing at the guild, market day with stalls going up, a tournament, a noble procession under its house's banners from the gate through the square to the castle, a saint's day queue for bread and candles in the windows, a hanging, a horse fair, a rival guild's drum, lanterns on the river, a circus with a bear and a fire-eater, a council arguing), **meet** (fifteen meetings told in a few lines each: a lost child walked home, an urchin's rumour, a shell game, a footman, an admirer, a debt collector, a lost ring, fried eel, a smith's apprentice, dice, an old soldier, rats in the cellar, a sickbed, another guild, a lordling) and **ambient** (flood water rising in the low streets, roofs stripped and carpenters on ladders, a queue at the temple, rats round the granary and the cats called in). 3D props (stalls, the gallows, a tent, hitching rails) keep their cells clear while they stand. Cosmetic only.
- **Watching.** In the town a chip says what is going on (IN TOWN: A BRAWL  ·  WATCH); tapped, the camera goes there, zooms in and follows it, and the line of what happened is shown above the chip in full; tapped again it goes to the next one. On the realm card and in the hall: IN THORNBY: A BRAWL  ·  WATCH when the Company's town has something going on. Debug: `__iq.testHappen(id, {luck, at, dur, k0})`; screenshots: `tools/townshots.cjs`.
- **Policing.** The data layer checks every street and town event has a set piece with its own staging (`tools/police/data.mjs`); the advisor's line about street and town events being only text is gone.
- Fixed on the way: a ground chunk whose canvas was reused was let go of by its own cache entry and drawn blank (a crash when the town camera moved).

- **Told when it happens.** A town event's feed line comes at its start hour (a fire at one in the afternoon is told then), and only if the Company is in that town then.

## Buildings and services, couriers, forward camps, following a hero, the headers and the hall's ledger (iq-m5-035, 29 Oct)

The user's 29 Oct list, built as one release.

**Buildings stay shut.** In every town, city, village, camp and fair (`view/citymap.js`) a closed building opens to view
only while the hero the player follows is inside it or within a step of its door, or while a hero of the Company is
inside (`CityMap.openFor`); when they leave it shuts. Homes never open. The guild's own buildings (`b.chapter`, the
Treasury's chapter houses from iq-m5-036) are always open, as are the hall and the forward camp. Greywater's resting
heroes no longer open what they walk past. Tapping a building's name does nothing unless the Company is in that town:
then a service's building opens its counter and any other named building what the guild knows of it. No hint says
"Tap a building" (the policing engine forbids it).

**Town services by place** (`sim/services.js`). What a place offers comes from its buildings (`PLACES[].services`):
tavern, inn or longhouse: people looking for a guild (from the guild's Known standing; 1 in a village to 4 in the
capital, new faces every 2, 3 or 4 days by size); market, armourer and the great forge: gear at the guild's level
(the forge one level up and one rarity better); apothecary: healing draughts; temple: mending (the shrine halves what is
left of a wound); smithy: honing the Company's gear (once; twice at Cinderhold's great forge); stables: the next mount;
notice board: work posted in the region (tap to make it the next stop); jeweller: gems (better in the mining town);
library: a skill book some weeks; trading post: other guilds' finds (`sim/changes.js`). Prices: the guild's level
(`priceScale`), the kind of place (`KIND_PRICE`: capital ×1.15 to village ×0.9; a mining town's smiths ×0.85), and the
place's own prices this week (the life engine's `placeRec.price`). Greywater keeps its merchant (with materials), temple,
stables and guild board (`sim/town.js`). Everything is seeded per place and window; reading an offer writes nothing.
In person only while the Company is there (`inPerson`): a recruit hired in a far town walks to the hall on their own
(`walkHome`) and joins on arrival. The guild board (notices, wall, Bestiary, houses) is now also on the Guild screen.

**Couriers** (`sim/couriers.js`). From the Guild screen's COURIERS tab the player picks a town the guild knows
(Greywater and every place the Company has stayed), puts an order together (gear, recruits, draughts, gems, a book, a
mount) and sends a rider: the fee is paid on setting out (`COURIER`: 10 + 1.2 gold an hour on the road, by the guild's
level; 3 gold to Greywater, about 8 to 50 to the far cities), it rides the real roads by day at 0.6 of the Company's
time, shops for 2 hours, buys what is still there and pays for it then, and rides home; the goods are added and the
recruits join when it reaches the hall. Greywater about 3 to 6 hours there and back; Highmoor about 28 to 50; Saltmere
about 80. At most 3 couriers out. The Steward sends one by the Purse when the guild lacks a calling (a knight or a
cleric always; any calling unless the Purse is Save) and the hall's tavern has none, never below the reserve, one hire
a week. Couriers, walking recruits and the camp's messenger are riders and walkers on the realm map inside its crowd
budget, under the guild's colours.

**Forward camps** (`sim/camps.js`, `view/campmap.js`). When the Company stays in a major city or town (not a village,
fair or Greywater) at least 12 hours' walk from the hall (`CAMP_TUNE.far`) with work at its level nearby, a card asks
SET UP CAMP / NOT NOW (in the town, on the realm map and in the hall); from 30 hours (`need`: Saltmere, Cinderhold)
the Steward sets one up itself when the Purse is not Save and the coffers hold the reserve, the setup and a week's keep,
and says so in the feed. Cost: about 55 gold × the guild's price scale × 10 to set up and 11 a day (a capital ×1.2;
about 130 and 26 at level 30). The camp stands outside the city's gate on the road home (`camp:<place>`, a stop like
the hall): the Company rests there (its run of contracts starts again, the wounded it carries have their wounds halved,
spirits lift a little), the Steward finds work near it first (`campWork`), its smith mends the Company's gear at 0.75 of
the price, the haul from nearby dungeons waits in its small stash (the Company takes the upgrades there) and the
messenger rides the rest to the hall's stash once a day. It packs up when the Company moves on (sets out for somewhere
the camp does not serve), after 4 days unused, when its keep cannot be paid, or when a chapter house stands in the city.
One camp at a time. Its scene (`buildArea(..., 'base')` in `sim/scene.js`): two tents, the banner, a fire with bedrolls,
the supply wagon, barrels and the strongbox, the smith's anvil and grindstone, the messenger's horse at the rail, all
placed by the World Builder's placer; the keeper, the smith and the messenger at work, the Company round the fire.
Overlap rule (`BASES`): the hall alone holds raids, the vault, the forge and building rooms; a camp is never set where
a chapter house stands.

**Following a hero.** In a town or the hall, a tap anywhere on a hero (`world.js` sprite hits) or their name follows
them: the camera eases after them, a card says what they are doing now (the life engine's activity and who with, a
happening they are caught up in, or their time off) and where (in or at the door of which building), with STOP
FOLLOWING and NEXT HERO; a drag lets go. THE COMPANY HERE's rows follow too.

**Headers, layout A** (`view/header.js`). Every screen (town, realm, hall, dungeon, road scene, raid, forward camp and
every sheet over them) has one strip: the place, gold, Day · time · weather, and the save light (green saved, amber
saving, red with a line saying what is wrong; tap it to read where the guild is kept). Under it one card with what
matters there; speed at its right on the realm, in a dungeon and on the road. The strip sits under the safe-area inset
plus a margin; the UI audit emulates the iPhone 17 Pro and Pro Max insets and flags anything drawn above it. Town:
"Standing: Strangers", a bar, "300 renown to Known". The dungeon's LOCAL SAVE panel is gone. First visits show one tip
(stored per device). Map labels, bubbles and name tags keep clear of the header and the bottom cards.

**No room counts.** The dungeon card and the map sheet no longer count rooms; the policing engine fails any player
text that does.

**The hall's ledger** (`sim/ledger.js`, LEDGER on the hall's card). Every change of the guild's gold goes through
`earn`/`spend`/`move` with a kind; money in: contracts, squads, sales, quests and events, other; money out: wages,
upkeep, repairs, building, hiring, the forge, couriers and camps, purchases, other. The pages are the Steward's day
books (`g.realm.steward.days`, 8 kept) plus a page per season (28 days, 4 kept), each with the balance it opened and
closed on. The sheet shows TODAY, THIS WEEK and THIS SEASON: the balance, money in and out by kind, and a line on what
changed most. An hourly `reconcile` books any unbooked change to Other and counts it; the policing engine fails on it.

**Engines.** Continuity (`sim/continuity.js`): every new hero came to the hall somehow (`h.came`), a recruit from a town
only after the journey; no courier buys before it arrives or delivers before it is home; the Company rests at a camp
only while it stands; no camp where a chapter house is; the ledger balances; camp stashes and courier loads are in the
duplicate-item check. `tools/continuity.mjs` now plays a player's hand in odd guilds (yes to camps, couriers, hires in
person) and seasoned guilds that travel to Highmoor. Policing (`tools/police/bases.mjs`): data (services by size and
kind, prices against Greywater's and the hall's, the camp only where it may stand, the bases' rule, the camp's layout
in every country), sim (the books every hour, couriers, camps against the reserve, sinks under 10% of income), advisor
proposals; static (room counts, "Tap a building"); world (the camp map). UI audit: 30 new states, the top-fade check,
`ONLY=` to run a few states.
- **Raided towns redesigned.** The user found the burned look ugly; burned buildings now show real fire damage in three levels by the building's seed (scorched, holed, gutted): roofs burned through along whole courses with charred rafters and the dark ash-floored inside, soot rising from windows and doors, blackened framing, fallen plaster showing lath, broken windows and boarded doors, ash and fallen timber at the walls and puddles from the bucket line; stalls with ragged burned awnings on snapped poles; thin smoke from about half the ruins; embers inside for ten hours, lighting the street at night; townsmen clearing the rubble by day. Rebuilt places look new.


## The World Builder engine (iq-m5-034, 29 Oct)
The user: "a world builder engine, which governs the creation of (new) environmental assets ... and how and where it is placed, working closely with the other engines." Everything placed in the world now goes through one catalogue and one placer (spec: `docs/m5-worldbuilder-spec.md`).
- `src/world/catalogue.js` says what each thing is (solid or soft, its light, its footprint and turn, its country, its 3D model); `src/world/place.js` puts things down by the same checks everywhere (road scenes, dungeons, the hall, towns); seeded layouts replay; an exception needs a stated reason.
- One nature table dresses scenes, towns and the realm's woods. Things have a condition (new, worn, ruined, burned): a town the Cult has raided stands burned, smoking roofs and charred stalls, until it is rebuilt, then looks new for two weeks.
- Lamps, lampposts, candles and ovens give real light; lamplighters light every street lamp. Grass is shaded under every tree; hens keep to their coops and dogs to their kennels; scene set pieces keep their ground clear; the hall's 3D dressing stays during raids.
- The realm map draws each town from a summary of the town as built (`src/world/towns.js`); the hall on the map shows its condition; new places sit on dry ground off the roads; districts have a real place in the city.
- For the Treasury: `addWork` gives a town a well, fountain, monument, watchtower, chapel, chapter house or paving: a work site with scaffolds and builders, then the finished piece on the same plot. Seasons are wired for M6. The dungeons have their first 3D pieces (columns, anvils).
- The policing engine's new `world` layer checks every scene, town, hall and floor as built, and proposes what is thin or unplaced. It found and fixed gate braziers inside towers, reeds on water, unlit hearths drawn lit, benches on flower beds, rubble on the vault stairs, plants from the wrong country, harbour pieces in the sea, and signposts side by side. Rotated carts, sheds and lychgates now block their true cells.
- Balance: Grade I–VIII pass rates unchanged; a few road scenes a second or two different from the cleared set-piece ground; raids identical.

## The hall rethought: the Guild Quarter (iq-m5-036, 29 Oct)
The user chose layout B, the Guild Quarter, in grey stone and slate, and "the old seat in ruins" for its first stage.
- **The old estate from day one** (`sim/hallgrid.js`, `PLAN`, `GROUNDS_B`): a low wall round lanes and greens, every building's old foundation, the square before the great hall, the training field, the range, the orchard, the kitchen garden, the pond and the paddock, in a margin of meadow. A new guild finds it overgrown and roofless, the founders camped by a fire in the great hall's one standing corner.
- **Rooms raised on their foundations:** each room has its own house (the tavern, the infirmary, the chapel, the archive, the forge, the Map Room tower, the trophy hall, the barracks and the treasure house facing each other across the square). Unbuilt, a room is a ring of broken low walls; being built, it stands in scaffolding; built, it is furnished by tier as before. Nothing is locked by rank; gold only.
- **The great hall** is mended with the condition (room tiers and rank, as before): the ruin's standing corner, then roofed but bare, then tables, banners, the high seat, statues and lamps.
- **Rank restores the grounds** (said in the feed on each rank up): E clears the lanes and patches the wall; D paves the square and raises the gate lodge; C cobbles the lanes, prunes the orchard and lays out the archery range; B digs out the pond and raises the stables and the paddock (horses graze there); A puts a fountain in the square and opens the guest house; S puts towers at the gate. The household lodge stands as a foundation until the household is signed off.
- **Stages** (`hallStage`, `STAGES`): the old seat in ruins, the hall restored (E–D), the grounds (C–B), the seat of the guild (A–S); the great hall's state holds a stage back until it is mended enough. The hall's card says the stage and the great hall's state.
- **Buildings you can see whole** (`view/buildart.js` guild style, `guildKey`): grey stone walls and slate roofs, a use each (`g_great` with a cupola from tier 3, the chapel's bell cote, the Map Room's tower, the treasure house's iron-bound door, the stables' split doors), finish by tier, a worn look while the great hall is only patched up, and the building going up in scaffolding. The guild's own houses are never shut to the player: a building's roof fades away while anyone is inside or while its sheet is open (`HallMap.closeUp`/`openStep`).
- **The grounds dressed** (`HallMap.dress`): the training field's racks and ring, banners at the doors and the gate, the kitchen garden's beds, hives and hens, rows of fruit trees, reeds at the pond, benches in the square, poplars down the avenue, trees on the greens, and undergrowth that thins with each rank.
- **Raids** come up the road, through the gate and across the square to the treasure house and down to the vault level. The barracks stand across the square from the treasure house, so the sleepers wake close to it; a defender hears raiders close by through a wall. Pass bands hold (fresh guild 47% of raids lost, was 51%; guarded tier 2 13%, unchanged); replays identical.
- **The hall on the realm map** (`hallSeat` in `view/realmart.js`) follows the stage: the broken gable and a campfire with tents, a stone hall with a cottage and a vegetable plot, the hall among houses inside a low wall, then the seat with a cupola, the Map Room tower, a gate lodge between bannered towers, an orchard, a pond and a fountain; banners wave, chimneys smoke and windows light at night.
- **Tools:** `tools/hallshots.cjs` (every stage, wide and close, and the vault level).

## The user's 12 points, the Company together and depth everywhere (iq-m5-037, 30 Oct)
The user's notes after iq-m5-036, each built:
1. **Town props redrawn** (`view/propart.js`): market carts, wagons, stalls, gazebos and the rest painted as small 3D models by the ray-caster, at the size the scale table gives them.
2. **Time stops on a decision** (`hud.deciding`): while the lair door, a forward-camp question or a rival's request waits, the run and the hall clock stand still until the player answers.
3. **Soft light** (`view/lightcast.js`): smooth falloff with no bands, area lights cast from several points so shadows have soft edges; every source (wall torches, held torches, casting staffs, fireballs, glowing weapons, lanterns) throws shadows from units and solid props.
4. **Realm-map sites as small scenes** (`siteSprite` in `view/realmart.js`): barrows, crypts, towers, abbeys, mines, gates, lairs and digs, sinister by grade and calm once cleared, lit and shadowed.
5. **Hidden skills:** skills from books, tomes and deeds stay off the hero page until learned; the rare row shows only once one is known.
6. **Since you left, in plain words:** gold earned and spent while away comes from the ledger (`tally`, `since` in `sim/ledger.js`), never "+-95".
7. **READY picks the next stop**, and **the Company keeps together** (`sim/rejoin.js`): at the hall the Company waits until every member is fit and home (stand-ins only fill empty seats); in the field the lightly wounded stay with it; a gravely wounded member goes to the nearest healers (a temple town, the forward camp or the hall) by road, coach or boat, mends (temples halve the rest), then travels to wherever the Company is, following it if it has moved on. The hero list says where each one is and how long they have to go. Pace about 5% slower, as the Company now waits for its own.
8. **One-page hero page:** gear and skills as tiles; a tap opens a brief popup with the details.
9. **Tap a quest mark or a place** on the realm map: a card with what is there and GO HERE NEXT (towns also LOOK IN).
10. **Scale** (`SCALE`, `PERSON`, `DOORWAY`, `REALM_SCALE` in `world/rules.js`): every model's height in people, doorways a person high, boats sized to their river, ships to the sea lanes; two police checks ("scale against a person", "realm map scale").
11. **The button plate** redrawn with even rounded corners.
12. **Gear and skills** (`view/gearart.js`, `view/gearfx.js`, `view/skillfx.js`, `tools/art/gear5.py`): weapons shaped by their base, material by rarity, size by power, unique designs for legendary and ancestral pieces; swings, hits and shots in the weapon's style; each skill cast in three beats (gather, release, impact) with a mark on the ground by element; rare skills add rune circles and shafts of light.

**Depth everywhere** (the user: "the guild quarter looks very painted on … this should be done for all assets across all surfaces"; `src/gfx/shade.js`, switch `SHADE.on`):
- Buildings cast their own soft shadow from body, roof and towers, with a dark band where the walls meet the ground; walls darken towards their foot. Made once and cached (`shadeOf` in `buildart.js`), fading as a building opens, fainter at night.
- 3D props get a soft sun shadow, a contact shadow and a darker foot; sprites a blurred sun shadow in the same direction and a contact shadow at the base; everyone a soft shadow underfoot.
- Outdoor trees in towns and the hall are drawn as 3D trees of their kind (oak, birch, fir, autumn, poplar, willow; snowy where the sprite was).
- Outdoor walls cast shadows baked into the ground; dungeon walls meet the floor in deeper shade.
- The ground has a gentle rise and fall lit from the upper left (`RELIEF.on` in `ground.js`).
- The great hall's standing corner in the ruin stands tall, broken down along each side, with its shadow.
- Frame time is unchanged within noise; the extra cost is in one-off painting (`tools/depthshots.cjs` measures it and takes before/after shots).

Also: the square's well (from rank E) and fountain (from rank A) drawn as real 3D models; the policing checks every file parses.

## Polish and facing (iq-m5-038, 30 Oct)
The user: "can we do a quick sweep to ensure there are not weird looking assets that dont look polished? and like for market carts in town, there should be more than 1 direction it faces right? … this falls under an engine no". Both now belong to the World Builder engine (a standing rule in CLAUDE.md).
- **Every directional asset in four facings** (`turnModel` in `view/propart.js`): carts, stalls, wagons, benches, booths, signs, troughs, rails, tents, privies and the rest are built once and turned a true quarter turn (footprint, water jets, smoke and perches turned too), lit after the turn so every side keeps its depth. Indoor sprites without a 3D model (bunks, cots, hearths, altars, the throne) get a mirrored variant to back onto either wall the camera sees.
- **Facing their context** (`front`/`facing` per catalogue entry: centre, lane, wall or free; `face` in `put`/`near`/`ring`; `PL.within` gives an area its middle): stalls, carts and benches round a square face its middle; carts and wagons run along the street; troughs and hitching rails back onto their building; inn signs hang over the street; a fair's market is a ring of 3D stalls facing the clearing; the market happening's stalls face the crier; the Guild Quarter's training gear faces the field. Deterministic; sim footprints and blocking unchanged.
- **The policing** (`facing()` in the world layer): a warning when a directional thing could face its context better, an error when a square, market, fair, field, arena, garden, stage or green has everything facing one way.
- **The polish sweep** (`tools/art/polish.py`, a small ray-caster run by `sprites.py`): the earliest flat props redrawn as lit solids: the founders' woodpile (it read as loaves), bedrolls, the ruined wall tops (no more stud holes), rubble, the broken crate, a fluted column, bucket, weeds, broken table, the old road-scene trees, bunks, benches, broken urns, scaffolding, a stump with its axe, crates, workbenches, kegs, sacks, the rowing boat, a two-masted cog, the archery butt, and the floor's cracks, pebbles, moss and weeds. Every sprite name kept.
- **Part 2:** the low walls round every foundation and the estate (`lowWall()`: stones in courses, broken tops, moss, ivy, fallen stones; each run rises and falls as one wall; broken in the ruin, patched at rank E, mended with coping from D); the small statue (a knight on his sword or a hooded saint with a book, on a moulded plinth); the blossom tree and the orchard's fruit trees (branching trunks, crowns of clumps, fruit, windfalls and petals); the ruin's floor edges slab by slab with grass in the joints instead of square steps.
- Paint cost: a few milliseconds more per model, painted once and cached; frame time unchanged.

## The round market (iq-m5-039, 30 Oct)
The user: "yes build the round market too". The capital (Highmoor) and the big port (Saltmere) trade round a circular plaza instead of a square (`ROUND`, `roundOf` in `view/citymap.js`: every capital and any port of size 4 or more; never a camp, fair or passing place). Every other town keeps its square.
- **The plaza:** 18 cells across in Highmoor round its grand fountain, 16 in Saltmere round a fountain with a market cross on its far side; paved in rings round the centre with bands of darker setts and a kerb of dark granite at the rim (`ground.js` floor kind 9), each stone shaded on its own. The four main streets come in on the radii and stay clear to the centrepiece; the houses stand back in an octagon, one across each corner with a lane behind, never wall to wall.
- **The ring:** 12 stalls, booths and market carts in Highmoor and 10 in Saltmere, each facing the middle (so every side of the models shows), a walking gap between them, never two awnings of one colour side by side; goods behind each stall (sacks, crates, barrels and a new 3D basket); benches facing the fountain, the notice board beside it, 8 lamps round the rim; the pillory, gallows and statue on the cobbles beyond.
- **Life:** traders keep their stalls and stand behind the counters, shoppers drift round the ring, the crier stands at the notice board; the market-day happening uses the plaza's own stalls.
- **The realm map** draws the round plaza for these two towns (rings, kerb, fountain, stalls, lamps lit at night). Treasury works keep off the plaza (`noWork` in `world/works.js`).
- **Policing:** a round-market check (every stall faces the middle, radial streets clear, no overlaps, centrepiece in scale, the disc paved in rings; warnings for walking gaps, traders' room, awnings side by side, rim lamps).
- Highmoor has 124 buildings instead of 133 (the plaza is bigger than the old square). Town build time unchanged.

## The pixel-world-design skill (30 Oct)
The user asked for "a claude skill written by the World Builder Engine on how to draw and design pixel art people and assets … a generic design language skill that can be used to draw or design other themed games". It lives in `.claude/skills/pixel-world-design/`: the method, twenty laws and a quality gate (`SKILL.md`), eleven references (projection and scale; colour, light and shading; people and creatures; props as solids; buildings; ground, water and nature; light, shadow and weather; world building and placement; themes and projections; quality and review; Ironquill's exact values) and scripts that draw, render and lint (`ramps.py` with theme palettes, `pixelkit.py`, `solids.py`, `lint.py`, `examples.py`).

## Great cities, streets of real width and tooltips (iq-m5-040, 30 Oct)
The user: "the capital or larger cities can be larger than you'd think … being expansive is good and creates a sense of awe"; "for cities the walkways can be larger, not cramped and small alleyways"; "do the same for Greywater and the villages"; "please ensure there are sufficient tooltips around that explains what each item is and is for".
- **Highmoor, a metropolis** (`METRO`/`metroOf` in `view/citymap.js`): 140 → 272 cells across, 124 → 406 buildings: the old town inside an inner wall round the round market; the Palace (four storeys, turrets) in a walled bailey with formal gardens and a palace square; the Cathedral of Dawn, the tallest thing in the realm (a 120 px spire), with its own square and churchyard; the merchants' quarter (three-storey houses, six guild halls, the bank); the craftsmen's quarter; five manors; the poor quarter south of the river; a park with a lake beside the arena; the Sallow with embankments, water gates and three stone bridges; barbicans, gatehouses, suburbs, fields and windmills beyond the outer wall. The crowd and street life about doubled, spread over three squares.
- **Saltmere** 122 → 176 cells (long quays, ten warehouses, a shipyard with a ship fitting out, a stone mole with a new 3D lighthouse, sailors' lanes, a merchants' hill); **Cinderhold** 112 → 162 (three mine heads under a deeper cliff, terraces with retaining walls and steps, smelting forges, the miners' rows, the Miners' Guildhall). Grandeur by order is checked: the capital biggest and tallest, its cathedral and palace above every temple and castle.
- **Streets of real width everywhere** (every lasting place): main / side / lane widths in cells: capital 6 / 3 / 2, port and mining town 5 / 3 / 2, town and hold 4 / 3 / 2, stilt town, village, camp and fair 3 / 3 / 2; no one-cell slots between houses (they share a wall or stand two cells apart); Hrimgard and Greywater grew a little, Reedmarsh's boardwalks widened. A police check holds every street to its rank's width in all twelve places.
- **The map agrees with the town:** the Sallow runs south of Highmoor's old town on both (`riverSide` in `towns.js`, `oldTownAt` in `world/rules.js`, checked); region names step aside so they never cover place names (the UI audit now checks them). The cities' map icons are larger, with the cathedral, palace, lighthouse, shipyard, foundries and bridges.
- **First open** is built in stages behind the arrival cover: the worst frame while opening Highmoor fell from about 0.6 s to about 0.12 s (headless; ordinary frames there are 40-50 ms). Placement and drawing were sped up (the placer's ledger indexed by kind; plot tests by summed tables; the frame's cell loop only over visible columns).
- **Tooltips everywhere** (`view/tips.js`, `view/tipcard.js`): about 600 explanations (180 written, 430 generated from the game's tables: every item, gem, relic, skill, service, place, room, ledger kind, recipe); a tap opens one where a tap did nothing, a long press where a tap already acts; checked by `tools/police/tips.mjs` and the UI audit.
- Left for later (found by the city work): Greywater's river lies along the town's south edge but the map runs the Grey through it; the map has the Sallow rising at Cinderhold, which has no river in town.
## The household and the Company's pack (iq-m5-041, 30 Oct)
Signed off by the user in round 4: the household of the Guild Quarter (every effect on the card) and the Company's pack.
- **The household** (`sim/household.js`): helpers who are not heroes. They never fight (in a raid they bar themselves in the chapel, or the lodge before there is one; `raidDefenders` takes heroes only). They live in the household lodge, raised on its old foundation once the hall is restored (`GROUNDS_B.lodge.stage` in `sim/hallgrid.js`; bunks, a long table and a hearth; tier by the seat's stage); its beds set the size: none at the ruin, 6 restored, 18 with the grounds, 40 at the seat (`HOUSE_TUNE.beds`). Each kind comes with its building (`roleOpen`) and the seat wants so many of each by stage (`ROLES[].want`: about 3-6, 10-18 and 24-40 in all). Effects hold in full when a kind is fully staffed for the seat, in part with fewer (`staffed`, `hhFx`): novices hall upkeep 10% less (`upkeepDue`) and now and then one with grit asks to train (at most one a season; a recruit on the hall's list for a quarter of the fee, kept when the tavern's list changes); porters one more of each supply the Company ran out of when it sets out from the hall (`g.company.short` from `settle`, `mods.sup` in `run.js`); cooks resting mood 5% faster (`tickHall`); clerks materials (`matPrice`) and courier orders (`lineNow`) 5% cheaper; couriers (rank D) fees a quarter less and 10% faster (`courierPlan`); scouts a raid spotted 2 days ahead instead of 1 (`scout` in `vault.js`); healers' aides wounds at the hall mend 10% faster (`householdHour`); apprentices forge orders 10% faster (`smithSpeed`); grooms journeys from the hall 5% quicker (`groomed`); gardeners draughts 10% cheaper (`draughtPrice`) and the grounds kept tidy (less undergrowth in the hall view); chapter stewards wired for Treasury I's chapter houses (`chapterSteward`, `g.realm.chapters`). Nothing in it gives renown or levels.
- **Hiring:** the Steward hires within the Purse while the Charter's BUILDING AND HIRING is the Steward's (`stewardHire`: by the Purse's order, two a day at most, a month of the new wage above the reserve; Save keeps about three in five); otherwise HIRE and LET GO on the Guild screen's HOUSEHOLD tab. Wages are paid daily in whole coins and booked as Household (`OUT_KINDS.household` in `sim/ledger.js`); unpaid, the last taken on walks back to Greywater. The reserve counts the household's wages.
- **Every errand a journey:** a new helper walks in from Greywater; cooks to the market daily, porters, clerks, gardeners, aides and apprentices on their own days, scouts riding out to watch the roads near the hall (`ERRANDS`, `errandAt`): on the realm map in the guild's colours within the crowd budget, and not in the Quarter while away. In the hall view the household works in its own looks (22 new sprites, `tools/art/household.py`, guild livery; `HWORK` in `view/hallmap.js`), sleeps in the lodge, goes under a roof in the rain, at most 14 about the grounds at once (the rest at work indoors).
- **The pack** (`sim/pack.js`, `g.company.pack`): what the Company buys in person, its hauls, gems, relics and quest rewards while away from the hall travel with it (`goods`, `packGear`, `gemsFound`, `relicFound`); a piece better than what a member with the Company wears goes on at once; the rest is unpacked into the stash on reaching the hall (`unpackHall`, from `tripStep`), gear into a forward camp's stash there (`unpackCamp`). Load: 24 pieces of gear and 12 gems; when full, the Company sells what nobody can use in a market town, else pays a carrier to take the surplus home (`sendCarrier` in `sim/couriers.js`, a real ride), else leaves the poorest behind. A party beaten on the road loses a third of the gear (three at most) and half the gems (`robPack`, never a relic or curio); raiders at the hall cannot reach it. Curios: entries of kind 'curio' unpack to the archive's cabinet (`g.cabinet`). The stash at the hall fits only heroes at the hall (`stewardEquip` skips those away).
- **Continuity and policing:** the continuity engine checks that goods follow the Company (nothing got away reaches the stash without travelling home; the pack empty once home; its load bounded; one place per helper; the household within its beds); `tools/police/household.mjs` (data: words, wages, sizes by stage, the card's effects exactly, no renown or levels, nobody but heroes in a raid, every look drawn; sim: a player buying in person far away, raids never touching the pack, never hiring below the reserve, whole-coin gold). Found and fixed on the way: a dynamic place that packed up stayed on the live list until the next load, so the Company could set out for a camp already gone (`worldDay` in `sim/changes.js`).
- **The UI:** the Guild screen's HOUSEHOLD tab (the lodge, who hires, each kind with how many, wage and effect, HIRE and LET GO in your hands, who is on the road, the week's wages); the Company sheet's PACK tab (each piece and who it is for, gems, relics, curios, what happened lately). Tapping a kind, the lodge, the wages or the pack shows a brief popup from `HOUSEHOLD_TIPS` and `PACK_TIPS`.
- **Balance** (`tools/householdbal.mjs`, a season with and without the household, same seeds): restored, 6 helpers, 8 gold a day, the coffers 120 down over the season; the grounds, 18 helpers, 22 a day, 939 up; the seat, 37 helpers, 48 a day (about one and a half seasoned heroes), 1,037 down on 109,000 income. About even, as asked.

## See-through in towns fixed (iq-m5-041b, 31 Oct)
The user: buildings in towns went faint with nobody of interest behind them, and furniture inside a building went faint too. Rival guild guests walking the streets counted as people of interest, and a building faded whenever its whole picture's box touched one. Now (`world.js`): in a town only the Company and the hero being followed count (`run.follow` from `citymap.js`); a building fades only where its walls (its strips in front of the person) hide at least half of them, decided once per building; any other thing (furniture, trees, props) only when it hides at least half of the person, so a table in front of a hero's legs stays solid. The UI audit fails a town screen where something went faint for anyone else (`__IQ_FADE`). Also: the realm map's region names step aside from the HUD's bottom cards (iPhone SE).

## More to do in every place, part 1 (iq-m5-042, 30 Oct)
The first batch of `docs/m5-places-spec.md`, signed off by the user in round 5: place first (each place's own things 21 to 29% of a stay; street events by region and kind of place), standing in every town (five steps from Strangers to Heroes of the town, each with a reward; the header shows the town's own), the Cabinet of Curiosities (60 curios in 6 sets, carried home in the pack, the archive's cabinet), six signatures with buildings of their own (the night fish market, the eel weirs and the Eel Run, the Drowned Lantern's tale room, Millbrook's travellers' parlour, a harvest barn in every village, the fortune-teller's tent), feasts on their own cadence (no calendar until M6), and the Steward steering to a feast by the Charter's FEASTS AND FESTIVALS, saying what it is and what it is for. Code: `sim/places.js`, `sim/curios.js`, `view/townstage.js`, `view/curioart.js`, `view/cabinetsheet.js`, `view/placetips.js`.

## More to do in every place, part 2: three scenes to watch and local legends (iq-m5-043, 30 Oct)
The rest of the first batch, as signed off.
- **Scenes in a place.** Like a road scene, each is settled from its own seed when its activity begins (`sim/placescenes.js` `beginScene`, via `sim/life.js`; the record is `g.life.scene`) and replayed in step with the clock while it lasts (`placeSceneNow`), so watching changes nothing. From the realm map or its town you are brought to it; elsewhere a chip offers it (IN CINDERHOLD: THE DEEP SEAM · WATCH); BACK TO THE TOWN returns. The Company waits for those still in a scene before it sets out (`sceneHold` in `sim/trip.js`), and a scene cut short by a place packing up is finished at once. Hurts become wounds of hours (`woundOf`, at most six), never grave. Three new maps in `sim/scene.js`: `gallery` (a timbered gallery under the town, lamps on the pit props, crypt-dark rock, the working face, and beyond it the old tunnel when the seam breaks through), `hunt` (a snowbound valley, the hunters' camp, the beast at bay under the crag), `lists` (the sanded tiltyard inside its palings, the tilt barrier, the stands, banners, a pavilion, the heralds' board). A beat `['if', 'won' | 'lost', beat]` plays only when the fight or bout went that way.
- **The deep seam (Cinderhold).** Heroes free in the hour take a shift down the seam from the pithead with the mine captain (`seamShift`); the town's seam meter (`g.realm.seam`, a bar on the pithead's sheet, never a count) moves by the hands on the shift. At the mark: an ore pocket (scrap, dust and a little essence, carried home in the pack's sacks: `matsFound`, unpacked into the stores at the hall), a geode (one or two gems), an old tunnel towards the nearest charted site (a hidden way in, below), or a breach (a short fight with deep centipedes, tunnel rats, drowned delvers or ember beetles; the Bestiary counts them). A prop can give way (a few hours' wound). Measured: a breakthrough every three or four stays.
- **The Long Hunt (Hrimgard).** Each festival month at dawn (`FEASTS.longhunt`, its own cadence; the director cries it in the town, and the Steward may steer to it like any feast) the whole fit Company rides out with the jarl and his hunters; in town they leave by the gate and are gone until they come back. Tracks, the night camp, and a great beast at bay: the cave bear, the white wolf of the pass or the old tusker, built by the monster builder at its own size (`SCENE_FOE` in `sim/run.js`, `big`, frost tint for the wolf). Brought down: its head for the trophies (`look` `hunt:bear`/`hunt:wolf`/`hunt:boar` in `view/trophyart.js`), the Bestiary, the hold's thanks, House Morrandt's regard, a small share of the pelts, two renown; got away: time and pride.
- **The King's Lists (Highmoor).** Sixteen champions on the heralds' board (`listsTable`: the best of the rival guilds' heroes and knights of the city). Once a visit a knight or ranger of the Company fights the nearest champion above who is not a guild mate (`listsBout`): the bout is settled by the odds (lower on the board, better odds; levels against a rival's hero), then played on the combat engine, a few seeded tries of the champion's style and strength, so the bout watched ends as the odds said (and where none does, what is watched stands). Won: the place taken, a renown point (at most eight a festival month), the rival guild takes it hard; lost: a place down and some pride. The heralds move the other names each day, and a guild hero who has not defended a place in a week may be challenged down one. The crowning each festival month (`listsCrown`): the top three crowned before the crowd; a hero of the guild among them brings renown, and first place the Champion's Laurel (a trophy) and, once per hero, the deed of legend (crowned Champion counts as slaying a named monster for the legendary skills: `rareMet` in `sim/skills.js`). The tiltyard's sheet shows the board.
- **Buildings.** The pithead (a stone winding house, its great chimney, crossed picks; the headframe beside it), the hunt lodge (low logs, antlers over the door; the game pole outside), the King's tiltyard (a tall hall of the lists, crossed lances, banners and the heralds' board at its gate), each through the placer by its quarter and closed by the buildings rule; six new 3D models (`pitprop`, `gamepole`, `tiltrail`, `stand`, `heraldboard`, `headframe`), each in every facing and with its scale against a person. Set pieces in the towns: the shift bell at the pithead, the Long Hunt mustering and riding out by the gate, the crowd at the tiltyard for a bout, the crowning.
- **Local legends** (`sim/legends.js`). One or two per lasting place (18 in all), and one for every new place the changing world makes, from three templates by the realm's seed. Heard at the inn on arrival or as a rumour anywhere (of that place or one the guild knows); taken up as a town quest of the 'legend' kind when the Company stays there (one step, or two when someone who remembers must be asked first). Looked into by a night out, a search of the town, or a walk out into the country (a scene on the legend's own map: woods, ruin, fen, pass, crossroads). True, a hoax or something stranger by the realm's seed. True: a keepsake for the archive (the legends' own shelf in the cabinet, never a set and never counted), a lead on a relic (the relic quest, never certain), a hidden way into the nearest site, or the region's legend beast (the black dog, the grey boar, the bog wyrm, the ember king, the snow wolf; its head for the trophies). A hoax: a laugh and a little standing; stranger: a chill and a little lore. The journal has a LEGENDS page beside THE STORY: what was heard, where, and what came of it, never how many there are.
- **Hidden ways in.** `entrances(site, g)` adds the ways the guild has found (at most three a site): a side way in, a level gentler, preferred by the Steward, never used by a rival party. A site's sheet lists them as hidden.
- **Tips and checks.** Tips for the buildings, the signatures, the feasts, the seam meter, the board, the Laurel, the Long Hunt, hidden ways, the legends and their states, every keepsake (`view/placetips.js`). The policing engine (`tools/police/places.mjs`): every branch has its beats; every foe sent exists and fights; every beast and the Laurel have their trophy look; the Champion's deed opens a legendary skill; every legend's place, endings, keepsake and map; one or two legends per place; no number in a legend's journal line; the three maps' spots on open ground and reachable; played for weeks: the seam breaks through, the hunt rides, one bout a stay, the legends heard, nobody left behind by a Company that sets out, wounds of hours. `tools/scenetest.mjs` plays the places' scenes by branch; `tools/placeshots.cjs` takes the shots.
- **Balance** (`node tools/balance.mjs 6 60`, before and after, day 60): Company level 10.5 and 10.3, rank E both, renown 624 and 623, contracts 49 and 50, gold 1,875 and 1,566 (the Steward spent more on rooms). On the three-month road; the scenes give little renown (a capped point a bout, two for a hunt, the crowning) and gold about even (miners' pay and the pelts against nothing spent).

## Line breaks, speech and wording (with iq-m5-043, 31 Oct)
The user: the cabinet's opening line read badly, and a line ended on a lone "A". `wrap` (`gfx/font.js`) now breaks like a typesetter: a short word that leans on the next (`BINDS`: a, an, the, of, to, in, on, at, by, as, or, and, is, for, I, &) goes down with it, and a last line never holds one lonely word when the line above can spare one; the UI audit fails any wrapped line ending on such a word (the old wrap gave 191 across the audited screens, now 0). Speech bubbles in the hall, towns and scenes keep clear of building and room plates and the Company's name tags, stepping up, and go unsaid when there is no room near the speaker (`drawLabels` in `world.js`). The cabinet's words and the curio tip rewritten in plain English (curios come only from each place's own trades and feasts). The realm map's region names also step aside from its middle cards (the arrival banner, the catch-up card, the camp question).

## How to play, explained everywhere (iq-m5-044, 31 Oct)
The user: "what exactly is a curio and how do we get them? please ensure each feature or part of the game is well explained so we know how to actually play or complete." The glossary said what each thing is and what it is for, but rarely how to get it, use it or finish it.
- **HOW on every tip.** The tip shape gains `how` (`view/tips.js`): the hand-written `HOW` lines for the glossary's own terms, and `howFor(key)` for every kind made from the game's tables (items, gems, relics, skills by tier and deed, books, places, sites, services and signature buildings, rooms, the Guild Quarter's buildings, household roles, ranks with their proving site, grades with their rank and Map Room tier, both standings, mounts, the end game's marks and the realm's own mark, the hall's stages and condition, the treasure room's levels, jobs, houses and favour, forge work and masters, the Bestiary's tiers, the Charter's settings, supplies and materials); `view/placetips.js` writes each curio's own (the activities and the place that turn it up, a legend's keepsake from its place), each set's and the legends' shelf. 716 of the 756 tips have one; the 40 others only describe (`NO_HOW`: weather above and below, elements, monster traits, ledger lines). Facts come from the systems (relic chances, tome grades, deed list, book sources, the lodge's beds, courier limits, camp distances, rank thresholds); hidden things stay hidden (no counts of quest steps or rooms; unlearned rare skills only by how they are come by). Two honest gaps say so in the game: stolen goods cannot be taken back yet (raiding halls is M6), and the great beast has not walked the realm yet.
- **The card.** HOW sits under a thin rule in a pale blue (`HOW_COL`), then any extra line, then HANDBOOK: <PAGE> in gold, whose tap opens that page (`hud.openHandbook`). A card taller than the room pages itself (`tipPages`, PAGE 1 OF 2; a tap on the card turns it). The household's and the pack's own popups show the same HOW.
- **The Guild's Handbook** (`view/handbook.js`, `view/handbooksheet.js`): the HANDBOOK plate beside GUILD BOARD on the Guild screen opens a contents list (paged with arrows) of 33 pages, How Ironquill plays first, then the Company, the Steward and the Charter, time, rank, the end game, contracts, heroes, wounds, skills, gear, the forge, the hall, the household, money, the treasure room, relics, the Bestiary, squads, towns, couriers, forward camps, the pack, curios, signatures and feasts, legends, the journal, the houses, the Cult, rivals, travel, events and a changing world. Each page: WHAT IT IS, WHAT YOU DO, WHAT THE GUILD DOES, HOW TO PROGRESS, WHERE TO LOOK, with CONTENTS, PREVIOUS and NEXT.
- **Policing:** `tools/police/handbook.mjs` (the data layer, "how and the handbook"); the tooltip checks hold HOW to the card's limits (at most 240 letters, 22 lines on a small phone with the handbook line). The UI audit takes six handbook screens; `tools/tipshots.cjs` shoots tips with HOW and the handbook (`hb_` shots).

## The Treasury, part I (iq-m5-045, 31 Oct)
The spec `docs/m5-treasury-spec.md` (signed off 29 Oct): late-game gold sinks that make sense in the world, every engine taking a pass. Each item has one home in the code and one place in the UI; `sim/treasury.js` holds the guardrails once.
- **Guardrails** (`sim/treasury.js`). Every price is a base times `priceScale` (`trePrice`), so a fountain is the same share of a week's income at level 40 and at level 85 (the policing checks it). Every coin goes through `trePay`: the ledger's new kind **The Treasury** (`OUT_KINDS.treasury`), the item's own tally (`g.realm.tre.spent`) and the Steward's day book (`tre`, shown in THIS WEEK on the hall tab). The Steward spends only by the Purse (Build: works, rebuilding, chapter houses, the Games; Arm: commissions, scar care, the auction; Save: the crusade fund), only while the Charter's BUILDING AND HIRING is the Steward's, never below its floor (twice the reserve plus what the next room on its list wants, or by the Arm Purse the price of hiring the next master who comes by, so the hall and the forge come first), with the cost in hand a margin over (1.5 Build, 1.6 Arm, 2.5 Save), one Treasury act a day. Renown from the Treasury (the Games, a rebuilt town's thanks) is capped each ledger season at 2% of the renown earned the season before (`treRenown`); nothing gives levels.
- **W1 Town works** (`sim/works.js`, placed by the World Builder: `world/works.js`). By kind, size and services: a well (a village without one), a fountain (a square without one), paved streets, a new chapel (a village with only a shrine: from then on its wounded are tended as at a temple), the temple's new roof, a watchtower, a gatehouse (a town without walls: two towers either side of the road in; the gate's plot is kept for it so nothing moves when it is begun), and in the cities a market hall and a craft hall (the market and craft quarters in a building each). Only what the layout has room for is offered (`world/towns.js` canBuild, rewritten by `tools/townsummary.mjs`), at most 3 to 5 a place, one under way at a time. In person while the Company is in the town; otherwise a letter of credit goes by courier (its fee) and the builders start when it arrives (`worksOf` hides the work until then). A work site with scaffolding, stone, a handcart and three builders by day, then the finished piece in the same spot; the temple's roof shows fresh for a fortnight. A work may overrun (bad ground, carts held up, rain, green timber): longer, never dearer. What it gives: regard; 1 to 2% off the town's prices (the halls 10% off their service); the chapel's healer; a watchtower turns a quarter of the Cult's raids on the place away, a gatehouse half. The Steward (Build) funds the town where the guild stands best.
- **W2 Rebuilding.** A Cult raid the Company did not stop now leaves the place scorched (`rules.js scorch`) until it is rebuilt: by itself in 3 to 5 weeks (`SELF_DAYS`), or with the guild's gold in about 5 days. Rebuilt by the guild, the place remembers: regard, a wayside shrine on its square with the Company's names, a little renown (capped) and a local who asks to join and walks to the hall when there is a bed. A place being rebuilt is never raided again until it is done.
- **C1 Commissions** (`sim/forge.js`). Each master the guild employs takes one at a time: a named piece (`Oathkeeper Blade`, `Ironvow Gauntlets`) for one hero and one slot the master works (the gemcutter makes none), the best rarity the hero's grade allows at the most power their level can wear, with its line of history (`it.made`, shown on the item). 14 days (21 for ancestral); its materials come from what the forge's working stock can spare (`MAT_STOCK`), the rest sent for. Handed over at the forge with a toast in the hall (`treNote`) when it beats what the hero wears there (never pinned, so a better find still replaces it), or kept for its hero (`it.forHero`) until they are home; meanwhile the Steward never sells it or gives it to another. It exists once (`it.cid`; continuity checks it).
- **C2 Scar care** (`sim/town.js`). A Deathmark scar is tended over 36 hours at a temple (or 48 at the hall's chapel), only while the hero is there (resting with the Company, or mending there alone); the scar's harm is left out of every fight from then on (`h.scarCare`, `run.js`), its upside kept. The hero page marks it TENDED.
- **H2 Chapter houses** (`sim/chapter.js`). One a city (Highmoor, Saltmere, Cinderhold, Hrimgard), fitted out over 10 days (a works record, then the guild's house with its banner, always open). The Company rests and mends there as at the hall (an infirmary of the first tier), the Steward sends it there instead of the long road home when it is nearer (`baseFor`), the healers' list includes it (`mendTrip`, `rejoin.js`), a chapter steward of the household keeps it (its keep 15% less). Unpaid for three days it is shut up, never sold. The overlap rule (`BASES.chapter`): no vault, forge, rooms, raids or stash; no forward camp in its city. Deferred: basing a squad there (see the open choices).
- **K3 The auction house** (`sim/auction.js`). From rank C, in Highmoor, the last day of each week at eight in the evening: four to six lots (perfect gems, mastery tomes, unique pieces, a master's contract; a relic nobody holds about one week in eight, never a sure thing). Rival guilds with gold to spare bid by their gold (never more than a fifth of it); the guild's highest bid is set on the auction sheet (or by the Steward, Arm, once a week within what is left over). The highest wins at a step over the next; the guild pays only if it wins and only if the coffers hold it; what it wins rides to the hall with the auction house's carrier (`sendGoods`). A relic a rival wins is theirs (M6).
- **F1 The Ironquill Games** (`sim/games.js`). Once a ledger season, in a city: three days of heralds, two days of tourney, archery, a melee and a fair, played in the town as a happening each day (`sig:games`, `CROWD.games`: the fair's stalls, two champions at the lists under the guild's colours, a herald, the crowd), with the WATCH chip. Rival guilds send their best; the Company competes if it is there (the Steward brings it under the Charter's FEASTS AND FESTIVALS). Each event settled as a summary (level, gear, calling, the dice). Regard in every known town (more in the host), a little renown (capped), a laurel for each event won, spirits lifted, the rivals' goodwill.
- **P2 The crusade fund** (`sim/cult.js`). Any amount, spent at 300 gold a day by the price scale. While it holds gold: the Cult's daily rise two fifths slower, road ambushes half again instead of twice, town raids a third rarer, the Ash Preacher's arc at a threat of 35 instead of 50. Its meter and gifts on the TREASURY sheet and the board's HOUSES tab.
- **UI.** A TREASURY plate beside GUILD BOARD on the Guild screen opens the Treasury sheet (the season's books by item, the works, the chapter houses, commissions with ORDER, scar care with TEND, the auction, the Games, the crusade fund, the last few acts); a WORKS chip in every lasting town (and AUCTION in Highmoor from rank C); the auction, Games and commission sheets. Tips for every item with what, what for and how (`TREASURY_TIPS`). The ledger lists The Treasury.
- **Every engine's pass.** Policing (`tools/police/treasury.mjs`, data, sim and with `--full` the long road): tips and words, costs that scale, every place's offered works all fitting at once building and finished (placed, same spot, builders' room, a way in), the overlap rules; a late guild played with the player's hand on every item and under each Purse: the books every hour, the Treasury's coins in the ledger, renown under its cap, no work funded twice, no raid on a place being rebuilt, the Company resting only at an open chapter house, works never seen before they begin, a commission once, the Steward never below the reserve, the feed's lines. Continuity (`sim/continuity.js`): chapter, works and commissioned pieces. UI audit: the Treasury sheet's pages, works in person and by letter (a city, a village, a burned town), the auction, the Games, commissions, the crusade on HOUSES. Screenshots: `node tools/treasuryshots.cjs <dir> <port>`.
- **Balance** (`node tools/balance.mjs 6 60`, before and after): identical to the figure (day 60: level 10.3, rank E, renown 623, gold 1,562); nothing in the Treasury acts in the first weeks. The long road (`node tools/treasurybal.mjs 4500 500 <seed>`, no input, the Arm Purse as a new guild has it), three seeds before and after: renown at day 4,500 624k, 593k, 588k before and 613k, 622k, 571k after (the same on average, 602k); rank S on day 4,279 for one seed of three before, on days 4,433 and 4,385 for two of three after; rank A on days 2,036, 2,201, 2,257 and 2,100, 2,116, 2,326; levels 88, 81, 81 and 83, 85, 81 at the end. Gold at day 4,500: 2.28M, 1.67M, 1.69M before; 153k, 239k, 10k after: the Treasury (commissions, almost all of it; 1.4M to 2.4M in all) takes the whole late surplus (1,000 to 1,200 a day before) from rank A on, and the coffers still rise in good stretches. The end game still lands at about three months, and no renown came from spending under Arm. By the Build Purse (seed 4100): works, rebuilding, chapter houses and the Games take about 450 to 530 gold a day from day 500 (2.0M in all, 2,718 renown, under its cap); gold still piles up late (2.30M at day 4,500 against 2.82M before), because a town has only so many works: Treasury II's Build sinks (villages, roads, wings, estates, livery, monuments) are where the rest goes. Under Save only the crusade fund spends.

## The Treasury, part II (iq-m5-046, 31 Oct)
The spec's Treasury II section (`docs/m5-treasury-spec.md`, written when Treasury I shipped): the twelve remaining ideas the user approved on 29 Oct, each with one home in the code, one place in the UI, its overlap rules and every engine's pass. Each opens at a rank (`TRE_ITEMS[].rank`, `treOpen`: livery and scholars at D; roads, statues, estates, trainers, wishes, squires and ventures at C; villages and wings at B; patronage once a house is Sworn), so the first weeks of a guild are exactly as before. Prices are a base times `priceScale`; the Steward spends by the Purse (Build: wings, statues, roads, estates, villages, decor after Treasury I's items; Arm: wishes, trainers, squires, scholars after commissions and scar care; Save: patronage and ventures after the crusade), one Treasury act a day, above its floor. Nothing gives levels or XP; only a statue's unveiling gives renown, inside the season's cap.
- **W3 Found a village** (`sim/villages.js`). From rank B: the week's three spots by the roads (`changes.js spotByRoad`, clear of places, rivers and the sea) and four names (Quillford, Brann's Cross); settlers set out from the nearest town and only make camp (the place appears) when they arrive. A settlers' camp of tents for 14 days, a village (inn, shrine, board) to day 42, then grown (tavern with recruits, smithy, market, a chapel whose healers tend the wounded). A lasting new place (`dyn: 'village', guild: true`, never gone), regard at Friends to start, prices a little lower. At most three; not counted with the changing world's own new villages; the town scene is rebuilt as it grows (`main.js townOf` keys it by stage); the realm map adds the guild's banner and, grown, more houses and a church.
- **W4 Roads, bridges and waystations** (`sim/roads.js`). The stretches on the quickest roads from the hall to every town the Company knows, the busiest first (`usedStretches`; then the realm's other roads for the Steward): paving (15% quicker on foot, 8% by coach: `travel.js` multiplies an edge's hours by `roadK`, the plans' cache keyed by `roadsKey`), a stone bridge where a road crosses a river (10% quicker over broad water where the ferry ran, 5% over a narrow one; three crossings on the realm's roads), a waystation inn on a long stretch (a journey whose path passes one meets dangers 40% less often: `events.js roadSafe`; at most six). Every work has a small keep; unpaid for three days it goes unmended (no quicker, the inn shut) until paid, never undone. The realm map draws paved stretches as dressed stone, the stone bridge in place of the ferry (which stops running), the inn with its lantern and pennant, and works under way with a cart and two builders.
- **F2 Monuments** (`sim/monuments.js`). A statue of the Company in a town it saved (`savedWhy`: a Cult raid it drove off, a rebuilding the guild paid for, or Heroes of the town), carved by the town's masons as a works record of kind `monument` (the World Builder puts it in or near the square; one work at a time in a town, but never counted among its works); in person or by letter of credit. The founders' memorial in the Guild Quarter's square (`hallgrid.js`, east of the way through, clear of the fountain and the barracks' door). Unveiling: regard, the story in the feed, a rival's remark on the wall (`rivals.js rivalSays`, `CHAT.statue`) and a little renown (capped).
- **C3 Famous trainers** (`sim/trainers.js`). A swordmaster, master archer, archmage or field surgeon stays a week at the hall (arriving the next morning; seen in the training field with lines of their own, `hallmap.js TRAINER_SAY`). Every hero of the calling at the hall a day or more takes a lesson: the lowest-ranked level skill they carry rises a rank (`h.lessons`, read by `skills.js known`; copied into every contract's and scene's party), two lessons a hero at most, never past rank 5. No XP.
- **C4 Heroes' wishes** (`sim/wishes.js`). Ten wishes weighted by traits (a horse, a debt, a mentor's gravestone, a portrait, a lute, a temple bell, a nephew's apprenticeship, a feast, a house for a sister, a wedding), 1,000 to 15,000 base, one every three to five months a hero, three open at most, 30 days to grant. Granted: +0.25 mood and `h.granted` (resting mood +0.03, +0.05 for two or more: `people.js GRANTED`, `hall.js tickHall`); let go: −0.05. Heroes are named, never gendered ("their").
- **C5 Squires** (`sim/squires.js`). A Company hero's squire (`h.squire`), a small wage a day: the master's wounds mend a tenth faster (`squiresHour`); after 70 days the squire is raised to the guild (a hero of the master's calling, six levels under the guild's, one of the master's traits) and walks to the hall when a bed is free, from wherever the master rests (never from the road, a dungeon or the healers). Unpaid for three days, a squire goes home.
- **H1 New wings** (`sim/wings.js`; plots `hallgrid.js WINGS_B`; art `buildart.js` g_library, g_observatory, g_heroes, g_menagerie, g_bathhouse). From rank B with the grounds restored, one at a time, raised in scaffolding: the library beside the archive and the observatory east of the map room inside the wall, the bathhouse, the hall of heroes and the menagerie outside it either side of the road from the gate; each two cells clear of every building and off the lanes (policed), furnished inside (`furnishWing`). Boons: studies quicker and cheaper; storms bring no extra ambushes and weather events on the road 30% rarer (`events.js`); Bestiary kills count a tenth higher (`monsters.js`, the odd tenth carried); moods rest +0.04 higher at the hall; moods settle a tenth faster. Keep 100 to 220 a day; shut while unpaid. The hall view rebuilds when a wing, the memorial or the livery changes (`hallmap.js` key).
- **H3 Estates** (`sim/estates.js`). Farmland, a vineyard, a mine or a lumber camp by a known lasting place whose country fits; a steward's wage a day; from the second week a yield every seventh day by the season's luck (fair, good, poor, nothing): grain and wine sold (the ledger's new kind **Estates and ventures**, `IN_KINDS.holdings`), the vineyard's casks lift spirits at the hall, ore and timber as salvage and dust. About three fifths of the wage comes back on average, never the price (`estateReturn`, policed under 1). At most four, one a place; the realm map draws each by its place.
- **H4 Livery and decor** (`sim/livery.js`, cosmetic only). Eight colour pairs (`guildCols`: the hall's banners via `buildart.js` P.banner, the realm map's `A.GUILD` for the Company's banner, labels and pennants) and five decor pieces drawn in the hall view (`hallmap.js dress`: banner poles down the lanes, lamps, flower beds, trophy cases) and on the realm map (the Company's own standard, a size up with a gilt fringe: `realmart.js` flag `'s'`). The Steward never changes the colours.
- **P1 Patron of a house** (`sim/houses.js`; price and pay in `treasuryhub.js`). From Sworn: a gift (+100 patronage), sponsoring the house's next Guild Ball (+250, two more guilds come), a dowry (+400, once). At 1,000: a title and a perk while the house's favour is Trusted or more: Knight-Captain of Varrow (hall upkeep 5% less), Warden of the Ashcombe Roads (road dangers a fifth rarer), Shield of Morrandt (the Cult rises a tenth slower). Shown on TREASURY, POWER and the board's HOUSES tab.
- **K1 Scholars and cartographers** (`sim/scholars.js`). A study adds a tenth of a family's next Bestiary tier and never crosses a tier itself (12 days, 8 with the library). A survey of a charted site (the cartographer's journey and three days' work) holds 45 days: the first two traps of each floor seen (`trip.mods.survey`, `run.js`) and the lair door's odds read ×1.08. Time away's summary model reads neither.
- **K4 Trade ventures** (`sim/ventures.js`). Three routes a week among known towns (caravan, or a ship where the plan goes by sea), a small or a large share and the broker's 4%; a fate from its own stream (fair 65%, poor 20%, lost 8%, windfall 7%), told on the way, paid home after two days' trading as Estates and ventures. Expected return 0.94 of the stake with the fee (`ventureEV`, policed under 1). The realm map draws the wagon or the cog. The Steward (Save) backs a small share a fortnight after its last came home.
- **UI.** The Treasury sheet in five tabs (`TRE_TABS`: BOOKS with the last six acts, WORLD, COMPANY, HOLDINGS, POWER), Treasury II blocks in `view/treasury2sheet.js`, shared cards in `view/trecards.js` (a card may stack two or three buttons); a town's WORKS lists its statue; tips with what, what for and how for every item and wing (`TREASURY_TIPS`); four handbook pages (tre-world, tre-company, tre-holdings, tre-power) mapped from twelve features.
- **Every engine's pass.** Policing (`tools/police/treasury.mjs`): the data above (wings' plots, the statue in every town with all its works, the memorial, roads, estates and ventures as sinks, village spots, liveries, wishes' words) and a late guild given every Treasury II item by the player's hand (each finishes; no level or XP changes) beside Treasury I's; each Purse's Steward spends. The Treasury I scar check now asks only when the hero was at the hall long enough (the Company may be out all the weeks played). Continuity (`sim/continuity.js`): a guild village never goes, a venture exists once, no wing or road work finishes before it begins. The UI audit covers each tab's pages and the statue on Saltmere's WORKS. Screenshots: `node tools/treasuryshots.cjs <dir> <port>` (the tabs, the wings inside and outside the wall, the memorial, a statue, a grown village, the realm map's roads, bridge, estate, venture and village).
- **Balance.** `node tools/balance.mjs 6 60`: identical to before (day 60: level 10.3, rank E, renown 623, gold 1,562). The long road (`node tools/treasurybal.mjs 4500 500 <seed> [purse]`), before and after:
  - Arm (seeds 4100, 5200): rank S on days 4,433 and 4,403 before, 4,307 and 4,387 after; renown at day 4,500 613k and 618k before, 634k and 621k after; gold at the end 153k and 258k before, 272k and 174k after. Commissions still take most (1.9M to 2.0M), wishes 0.36M to 0.41M, squires 0.13M; trainers little (heroes must be home).
  - Build (seeds 4100, 5200): the Treasury took about 450 gold a day late before and about 1,200 after (roads 1.37M in all, wings 1.0M, estates 0.33M, villages 0.2M, statues 0.16M besides Treasury I's 2.0M). Seed 4100: gold peaked at 3.11M before and 1.96M after, 2.83M and 1.42M at day 4,500. Seed 5200: 1.05M before (a run of raids took 3.5k a day at the end) and 3.62M after, still rising about 1,900 a day once every Build item is bought. Rank A on days 2,045 and 2,111 before, 1,878 and 1,941 after; rank S not reached and day 4,429 after; renown at day 4,500 557k and 497k before, 596k and 615k after (the wings' moods and the quicker roads mean a few more contracts; the Treasury's own renown stayed under its cap, 2,800 to 3,000 in all).
  - Save (seed 4100): patronage 69k and ventures (about 1M staked in all, nearly all of it back) on top of the crusade; gold behaves as before (the Save Purse keeps gold by design).
  - So: the road still lands at about three months under every Purse, nothing is shortened by spending; under Build Treasury II about doubles what the late game spends, but once every item is bought gold still grows by up to two thousand a day (see the open choices).
- **Open choices for the user (the conservative call made on each).**
  1. A standing late-game Build sink once everything is bought (a second Treasury act a day, endowing the guild's villages, more estates): not built; gold can still grow late under Build.
  2. Bridges inside towns' river districts (left from W1): not built; W4 bridges are the realm's road crossings (three).
  3. Squires are not drawn on the realm map or in towns (they ride with the baggage); trainers are drawn in the hall's training field.
  4. Wishes are granted by the Steward only under the Arm Purse; under Build or Save they lapse unless granted by hand (a small dip in spirits each).
  5. Wings stand on new plots (two inside the wall, three outside it by the road); the user may prefer them elsewhere.
  6. The Steward never changes the guild's colours; decor is bought in a fixed order.
  7. Surveys are not read by time away's summary model (like the porters' supplies).
  8. Ventures' expected return is a little under the stake (0.94 with the fee): a modest gain most of the time, a sink on average.

## More to do in every place, part 3: the second batch (iq-m5-047, 31 Oct)
The second batch of `docs/m5-places-spec.md` (signed off in round 5): one more thing for every lasting place, one for every village and every fair, and two for the whole realm. Each has its own building, raised by the World Builder (`BUILDINGS` and `SIGS` in `sim/places.js`, `SVC`/`VILLAGE_SVC` and the dressing outside in `view/citymap.js`, sign icons in `view/buildart.js`, footprints in `world/catalogue.js`), shut by the buildings rule and open while a Company hero is in it; each is played in its town as a set piece (`view/townstage.js`, `sim/happen.js` `sig:*`); every reward is small and capped. The outcomes live in `sim/pastimes.js` (`PT_TUNE`, `pastime`, `pastimeCtx`, `setOut`, `pastimeLines` for the building sheets).

- **Highmoor, court day (hm-court-day):** the Hall of Petitions below the castle, every week (10:00, six hours). From Respected the heroes speak for a petitioner: won, House Valemont's regard and the town's; a writ now and then (a week of coach fares at a third off, `writ:coach`, or a royal commission quest). The hall is 9 × 7 so Highmoor's chapter house still has room.
- **Saltmere, a ship's launch (sm-launch-day):** the shipwrights' hall by the quay with a hull on the stocks outside (the new `hull` model, 3D in four facings), every 19 to 26 days. The hull slides stern-first down the open shipyard's slipway; at Honoured or better a ship may be named after a hero (once, `g.realm.ships`, drawn under sail on the realm map with its name), with a chock from the ways for the cabinet.
- **Cinderhold, the Anvil Trial (ch-anvil-trial):** the Anvil Hall in the mines' quarter, every 28 days. The Company enters a hero to strike to the guild smith's patterns (the smith stays home: continuity); entry 3 units of materials; won, a forgemark on one piece (+5% once, never past the power cap) and a chance at a master's notice (`offerMaster(g, 'trial')`).
- **Hrimgard, the skald's saga (hg-skalds-saga):** the saga-house; the skald makes verses of the guild's trophies not yet sung (two a visit). Five verses make the saga: a saga-board for the cabinet's prizes shelf (spirits +3 at setting out while it is on the shelf), renown +2, once.
- **Reedmarsh, the stilt races (rm-stilt-races):** the stilt-makers' loft, every 11 to 14 days (stayed for, never gone to, like court day and the launches). Racers on stilts along the boardwalks, the town lining one side; someone always goes in. Prize: a ribbon; a fall costs an hour or two at most.
- **Greywater, the Grey regatta (gw-regatta):** the rowing club's boathouse by the river (skiffs drawn up, bows to the water), every 28 days. Three boats race down the Grey, the guild's flying its pennant; a win lifts standing and the rival guilds' regard of the guild a step.
- **Millbrook, the barrow watch (mb-barrow-watch):** the barrow-watch hut by the old barrows (the new `barrowmound` model). A night on watch: lights on the downs may chart the nearest uncharted lair or ruin within reach; a brooch from the turf now and then.
- **Thornby, the wild colt (th-wild-colt):** the colt barn with its hitching rail. Three visits gentle a colt for one hero (its coat dun, bay, grey or black), which then follows its rider on the realm map; a throw costs an hour.
- **Fenwick, the wisps (fw-wisp-night):** the causeway-keeper's cottage. On still nights the heroes follow the lights out on the fen; spotted, they find the old causeway: fen roads a little quicker (×0.85) for 10 days (`causewayOn`, read by `sim/roads.js`).
- **Ashby, the charcoal clamp (ab-charcoal-clamp):** the burners' bothy with clamps smoking beside it (the new `clamp` model). A night minding the clamp: a flare-up handled well is a sack of charcoal for the forge.
- **Coldwater, bringing down the flock (cw-bringing-down):** the herders' fold with its walls and trough. When a storm is coming the herders whistle the goats down and the heroes help; a goat bell for the cabinet; a twisted ankle is an hour or two.
- **Gullhaven, the lifeboat (gh-lifeboat):** the lifeboat house as near the shore as the village allows. When a ship is on the rocks in a storm, the heroes row out with the crew; renown at most +2 in 28 days; a grateful captain's ship writ (a passage at half fare within 14 days, `writ:ship`) and a ship's bell now and then.
- **Every village, the patron's wake (vil-patron-wake):** the church house by the green; each village keeps its own saint (`saintOf`, from the place); every 61 to 83 days. A blessing for the road (spirits at setting out) and the village's badge for the cabinet.
- **Every fair, the prize ring (fair-prize-ring):** the prize booth; the fair's strongman takes on challengers; renown at most +2 a fair.
- **Local names (local-epithets, realm):** a hero who keeps doing the same things in one place earns a local name there after 9 deeds and Friends standing ("the Night Haggler" in Saltmere's night market): shown on the hero page (Known as), used by townsfolk and in bards' songs and tall tales; a little luck in that place's own things (`sim/epithets.js`, `EPI_TUNE`). One name per place per hero, never two heroes with the same name in one place, and the name never names another town.
- **Friends in every town (town-friends, realm):** a townsperson who grows close to a hero becomes their friend (`sim/friends.js`, one per town per hero, never the guild's named friend of iq-m5-042): comes to the inn when the Company arrives, walks a while with their hero, asks a favour now and then (a one-step town quest), gives a free bed and meal and a tenth off at the market, sends word of their life (a child named after the hero), can be hurt in a Cult raid, can fall out (a mood dip); never a lasting loss. Shown on the hero page (Friends in town).

**New things for the cabinet:** an open shelf, "Prizes of the places" (no set boon): the court writ, the launch chock, the regatta ribbon, the saga-board, the stilt ribbon, the regatta pennant, the barrow brooch, the colt's first shoe, the wisp-glass, the charcoal sack, the goat bell, the ship's bell and each village's wake badge (`PRIZES` in `sim/places.js`; new icons in `view/curioart.js`).

**Every engine's pass.** Tips with HOW for every new thing (`view/placetips.js`); the handbook's pages (feasts, villages, names) and `FEATURES`; the policing's `tools/police/places.mjs` (`batch2`, `batch2World`, `batch2Sim`: buildings, feasts and pieces, tips, epithet forms that never name another town, friends never the guild's friend, one ship, wounds of hours, boat-builders within reach of water, boats beside them); scale rules for the new models (`world/rules.js` `SCALE`); `tools/placeshots.cjs` takes each building and set piece. The set piece's leads (the stilt racers) count for see-through while they play (`e.lead` in `view/world.js`). Found by the UI audit: the realm map's tags stepped aside only from a banner 200 wide, while THE COMPANY REACHES banner widens for a long name; they now step aside from it as drawn (`hud.js`).

**Balance.** `node tools/balance.mjs 12 60` against main (iq-m5-046), per guild at day 60: renown 673 before, 650 after (602 while the Steward also took the Company to court day, the launches and the stilt races: those three now only hold it when it is already there, `steer: false`); Company level 10.4 before, 10.6 after; contracts 52 and 50; gold 1,941 and 1,842; the Company's hours on contracts 36.7% and 36.3%, in towns 14.6% and 15.3%. `node tools/lifetest.mjs`, each place's own things as a share of a stay (target 20 to 30%): Greywater 22, Highmoor 30, Saltmere 27, Cinderhold 30, Hrimgard 29, Reedmarsh 23, Millbrook 27, Thornby 21, Fenwick 24, Ashby 29, Coldwater 23, Gullhaven 25; replays the same. Wounds from the batch's things: hours, never more than 6.

**Open choices for the user (the conservative call made on each).**
1. The Pilgrims' Way stamp at a village wake (the spec ties it to a later idea): not built.
2. One ship named after a hero, ever (the launch's renown and chock stay).
3. The saga-board lives on the cabinet's prizes shelf, not hung in the great hall; its lift applies while it is on the shelf.
4. The colt follows its rider on the realm map; the hero is not drawn riding it.
5. A local name needs 9 deeds in one place and Friends standing there; one name per place.
6. Friends' small helps (a free bed and meal, a tenth off at the market) and one favour open at a time.
7. Prize ring renown at most +2 a fair; the lifeboat at most +2 in 28 days.
8. The Anvil Trial costs 3 units of materials to enter, and a Company hero strikes to the guild smith's patterns (the smith never leaves the hall).
9. The barrow watch only charts lairs and ruins that already exist; it never makes a new one.
10. The causeway: fen roads ×0.85 for 10 days.
11. A court writ is a week of coach fares at a third off, or a royal commission quest.
12. Each village's saint comes from the place itself, the same in every realm.
13. The launch slides stern-first, as real launches do.
14. The Hall of Petitions is 9 × 7 so Highmoor keeps room for a chapter house.
15. The Steward never takes the Company to court day, a launch or the stilt races (they come round often and cost a tenth of the contracts when steered to); it stays for them when the Company is already there, and the player can pick the town.
## Round 6, part A: the gameplay answers (iq-m5-050, 31 Oct)
The user's round 6 sign-offs (CLAUDE.md "Sign-offs, round 6"), the sim part; part B (the look and the UI) follows places batch 2.
- **Relics never run out** (`sim/relics.js`; the user: "ensure there's enough relics to go around so we don't end up with no more relics in the travels + the auction"). Forty relics now, each still one of a kind (28 new, written like the first twelve, each with its icon in `view/relicart.js RELIC_ICONS` and its tip), with gentler powers; several of a kind add up only to a cap (`RELIC_CAP`; renown never past the Kingsgrave Seal's, so more relics never shorten the road). The realm keeps them in two shares fixed by its seed (`relicShare`, `RELIC_SUPPLY`): the dealers' ten (from the newer twenty-eight), from which alone the Highmoor auction draws, and the road's thirty (the first twelve always among them), from which alone the dungeons, quests and legends give (`freeRelics(g, share)`); so neither starves the other. The first twelve (`FIRST`) turn up three times as often as the newer ones, so the early game feels as it did. Relics come back: a disbanded rival's hoard is scattered at once, a living rival loses each relic about once in 150 days, the Ashen Cult about once in 60 (`relicsDay`, from `changes.js worldDay`; a line in the feed, never a count), each back to its own share. Once every podium is filled, each further find is rarer (`relicLuck`: full while a podium waits; then nearly a half, a sixth two past, a twentieth six past, a fiftieth twelve past; and once fewer than half the road's relics are unclaimed, rarer in step with them; also on a quest's relic reward); a relic waiting in the vault goes up when a podium frees (a theft) or a new one is built; the Steward bids on a relic at the auction only while a podium waits for it (or nearly). The relics sheet no longer counts those still unclaimed. The end game's relic mark is now "six relics in the hall" (half the first twelve, so the mark stays where it was). Also: a relic on its way home with a carrier is held (it could have been rolled twice), a rival with id 0 holds its relics, home relics are named in the home-advantage breakdown.
  - Supply on the long road (`node tools/relicsupply.mjs 4500 500 <seed> arm`): seed 4100, the guild holds 9 relics at day 500 (6 podiums), 15 at day 1,000 and 23 at 4,500, with 7 still free on the road and 5 for the dealers; seed 5200, 11, 16 and 24, with 6 and 7 free. Both kept finding to the end. The auction offered 74 and 66 relic lots in all (about one sale in eight), all won by rivals (the Steward bids only while a podium waits; you can bid by hand), which lose them again in time. Before round 6 the twelve were all held within the first years and nothing was left to find.
  - Policing (`tools/police/relics.mjs`): every relic drawn and worded, both shares stocked on any seed, the renown cap; a late realm fast-forwarded on the relics alone (all forty held) gives relics back to both shares; with `--full`, two guilds played 4,500 days must still have relics to find on the road and see relic lots at the auction in the last 1,500 days (`--relicroad=`).
- **Late Build gold endows the guild's villages** (`sim/villages.js`). Once the Steward has nothing else of the Build Purse's big buys left (`treasuryhub.js buildPending`: villages, wings, estates, decor), it endows a grown village of the guild's, one act a day and only out of a deep surplus (the endowment four times over, by the Purse's margin, so the works, roads and statues that come and go are never starved): a stable yard, a bakery, an apothecary, a tailor, a bathhouse, an armourer and a reading room, each with a few families (`ENDOW`; the third makes it a little market town, laid out as a town with room for the rest; the scene keyed by stage and endowments in `main.js stageOf`); then a season's purse (alms, a schoolmaster, the lanes kept) each season, bringing settlers up to 44. Regard in the village, never renown or levels. On the long road under Build (four seeds) the villages took 2.5M to 3.5M gold in all (0.2M before), about 1,200 a day late on; gold at day 4,500 was 0.1M to 0.9M (1.4M and 3.6M before on seeds 4100 and 5200). Most of it goes once the wings, estates and villages are bought (from about day 1,700), so it never stands in front of them. ENDOW on the village's card in TREASURY, WORLD; the world police lay out a fully endowed guild town and a village with two gifts.
- **Small wishes on any Purse** (`sim/wishes.js`). A wish whose base price is the portrait's or less (a horse, a debt, a mentor's stone, a portrait, a lute) is granted by the Steward under Build or Save too (`stewardSmallWish`, `treasury.js stewardMayAny`: the Charter, the floor, that Purse's margin, one act a day), before the Purse's own act; the larger ones still only by Arm or by hand. About 105k gold over 4,500 days under Build.
- **Surveys count while away.** `contractOpts` carries the trip's survey; the summary model (`away.js SURVEY_AWAY`) feels it as a real run does: floors a little quicker (0.97), a little fresher for the guardian (odds ×1.03), fewer bruised by a win (0.2 for 0.25), and the lair door read 8% surer.
- **The Treasury II pace gain, slowed a touch.** What it was: under the Build Purse the Steward paves the busiest roads from the hall and bridges their river crossings; a paved stretch was 15% quicker on foot (8% by coach) and a bridge 10% (5% on narrow water). The Company spends a good share of its days on those roads, so it reached more contracts a season and climbed the ranks sooner. Switching the boons off one at a time (on iq-m5-046, seeds 4100 and 5200) showed it: without the roads' speed rank A came on days 2,045 and 2,133 (before Treasury II: 2,045 and 2,111; with it: 1,878 and 1,941); without the waystations' safety 1,907 and 1,963 (no change); without the wings' mood boons 1,885 and 1,962 (a week or three). Trimmed: paving 10% on foot and 5% by coach, bridges 7% and 3.5%; the hall of heroes' lift .04 to .03 and the bathhouse's calm from a tenth to 7%. Rank A on Build (`node tools/treasurybal.mjs <days> <step> <seed> build`; seeds 4100, 5200, 6100, 7300): before Treasury II 2,045, 2,111, 1,944, 1,967; Treasury II (iq-m5-046) 1,878, 1,941, 1,933, 1,983; iq-m5-047 (places batch 2) 2,276, 2,021, 1,876, 1,862; now 1,988, 2,509, 1,977, 1,992. On three seeds rank A now lands where it did before Treasury II (1,986 against 1,985 on average); seed 5200 is slow under round 6 whatever the trim (2,509 with this trim, after day 2,800 with a stronger one, 2,021 on iq-m5-047 alone): its Company stays on Grade V contracts with lower win rates through days 1,200 to 2,400 and reaches rank A late; no single round 6 change was found to cause it (an open item for the balance pass). A seed's own luck moves rank A by a hundred days or more either way, so it is read on four seeds, not two.
- **The Long Hunt a little tougher** (`sim/placescenes.js`). Settled by the odds first (`huntOdds`: 0.84 with four riders, 0.72 with three, 0.58 two, 0.42 one), then shown as a close fight that ends the same way: the beast at its own strength (`beastK`: bear and tusker 6.5, the white wolf 4.4), a rung down the ladder at a time for a kill, up it for one that gets away. `node tools/hunttest.mjs`: four riders win about 83% (one hunt in six lost), three about 72%; a kill leaves the Company at 0.6 to 0.8 health with one or two down, wounds of a few hours (never more than six), nobody lost.
- **A rebuilt town's thanks only if the Company helped** (`sim/works.js`, `sim/life.js`). While a town the guild pays to rebuild is under way and the Company stays there, its heroes help of their own accord (the life engine's "helping rebuild the town": regard, a little XP and fellowship); `rebuildHelpHour` counts the hero-hours. Four or more and the town gives, when done, its recruit (when a bed is free) and a thank-you quest (`offerThanks`, Q.thanks "The Town's Thanks": a supper with the head of its temple, shrine or inn, after coming back if away; 5 units of gold, regard, the giver's friendship and two draughts). Otherwise the regard, the shrine and the capped renown only.
  - **Renown only with help, and a town's call for hands** (the user's answer to open choice 3: "no renown, but deduct actually if the heroes were nearby and were called but didn't help"). A finished rebuilding gives no renown at all unless the Company helped (`rebuildHelped`); regard and the shrine stay. While the rebuilding is under way the town sends word once (`rebuildCallHour`, hourly from `treasuryhub.js`) when the Company rests in that town or within `REBUILD_CALL.reach` (6) hours of it on the roads (`legHours(pathBetween)`), and there is time to come and work (the way there plus 8 hours before the builders finish); the feed says so and what the Steward will do. The Steward answers it (`rebuildSteer`, in `company.js stewardNext` after the hall's needs, before quests and feasts): it goes there, or stays up to a day after arriving, while nobody has helped yet; under the Charter's Care: Push only from 3 hours away or less. The life engine leans its heroes towards the work while the call stands (`ctx.called`). Called and near, and no help hours by the end (a pick of yours elsewhere, Push, or a quest): −(3 + 2 × the place's size) renown (5 for a village, 13 for the capital), never below the rank's threshold (no rank is lost), and −8 regard there, with a feed line ("Millbrook remembers the guild passed by while it rebuilt..."), once per rebuilding (`rebuildSnub`, `w.snubbed`). Excused while the hall is threatened or two of the Company are hurt. Policing: `tools/police/treasury.mjs rebuildRules` (no renown without help, no call from far away, one call, a penalty only when called, once, never when excused or helped, never below the rank). `tools/balance.mjs 6 60` unchanged.
- **The Games' tourney final on screen** (`sim/games.js`). Four hours before the Games close, the tourney is settled by its own dice (`tourneyNow`: level, gear, calling, a roll) and its top two meet in the final, fought in the tiltyard on the combat engine (scene `gamesfinal`, the lists map; the guild's finalist on the near side): a few seeded tries of the other finalist's strength until the bout ends as the dice said, like the King's Lists. Watchable while the Company is in the city (`gamesSceneNow`, `main.js` sceneView; a WATCH chip, or you are brought to it from the realm map or that town). The archery and the melee stay summaries.
- **Tools.** `tools/treasurybal.mjs` takes the Purse in any case (a lower-case "build" matched no Purse before: nothing was spent); `tools/relicsupply.mjs`, `tools/hunttest.mjs`, `tools/police/relics.mjs`.
- **Open choices for the user.** (1) The final is shown only while the Company is in the host city (the Steward steers it there when in reach). (2) The relic end-game mark became a fixed six. (3) [answered 30 Oct: no renown without help, and a penalty when called and near; see above] A rebuilt town still gives its capped renown when the Company did not help (only the recruit and the quest wait on the help). (4) Seed 5200 reaches rank A on Build about 500 days later under round 6 than on iq-m5-047 alone, with any trim; the other three seeds land where they did before Treasury II. Worth a look in the balance pass.

## Round 6, part B: rivers and bridges, the open-air tiltyard, squires, raids on the new Quarter, new districts (iq-m5-049, 31 Oct)
The look-and-world half of the user's round 6 answers (part A, the sim half, is iq-m5-048).
- **The rivers agree** (the two mismatches the city work found): the Grey now comes round Greywater's east and runs along its south edge past the landing, then turns south between the town and the hall's meadows, as in the town; it rises in the hills just west of Coldwater and runs along the village's south edge (the village has its young river now, under a small stone bridge); the Sallow rises at the foot of the cliff under Cinderhold's mine heads and runs down through the town east of its square, as the town now has it (`TOWN_RIVER` in `view/citymap.js`: a five-cell mountain river with a flagged walk along each bank, a water gate in the south wall, the terrace walks crossing it on footbridges). `sim/world.js` RIVERS carry `head` (the headwater points before the old source) so the widths further down are as before. The realm map lays a river town on its river as the town has it (`townOnMap` in `src/world/rules.js`, from `towns.js` `riverAt`: the main bridge where the place's map point is), Greywater's houses all on the north bank. The map's road crossings changed only by Greywater (s1–s3 and the road to Millbrook now cross the Grey; s1–s5 no longer), all out in the country.
- **Bridges in towns** (`buildBridges` in `view/citymap.js`, the model `bridgewall` in `view/propart.js`): wherever a street crosses a river, a bridge as wide as the street (a main street's wide enough for two carts, a side street's for one, a lane's a timber footbridge), its deck of dressed stone (planks on a footbridge), a parapet piece on every cell down each side at a man's hip, the side nearest the eye hanging its face down to the water with one, two or three arches by its span, cutwater piers and the vault's dark under each arch; newels at the ends, lamps at the stone bridges' corners, statues at a great city's main bridge. Highmoor 3 (pale stone), Greywater 1, Cinderhold 3 (dark stone and timber), Coldwater 1. The realm map draws a river town's streets over the river on stone bridges.
- **The King's Tiltyard in the open air** (`lists()` in `view/citymap.js`): 18 by 12 cells of sanded lists inside a painted paling on a street below the palace, the tilt barrier down the middle, three striped stands for the crowd facing it, the knights' pavilions at either end with racks and armour stands, banner poles at the gate and the heralds' great board just inside it. Open ground, seen whole like a market (the buildings rule shuts what has walls and a roof; `BUILDINGS.tiltyard.open`); the Lists' bouts and the crowning use it as before.
- **Squires drawn** (`view/squireview.js`, two new sprites `hs_squire`, `hs_squire_b` in `tools/art/household.py`): in the Guild Quarter and in every town each hero's squire walks a step behind and to the side, a head shorter, in the guild's navy tabard with the gold quill, the master's kite shield on its arm and a spare lance or a bundle of kit; gone whenever the master is indoors or away; never in a raid. View only.
- **Raids on the Quarter as it stands** (`hallTre` in `sim/vault.js`, `newRaid` in `sim/run.js`): a raid's inputs carry the new wings and the founders' memorial as they stood, so the raid is fought on the same Guild Quarter the view shows; a raid begun before keeps replaying as it was. `tools/raiddet.mjs` replays one on a Quarter with all five wings and the memorial.
- **New districts** (`sim/districts.js`): a city's market hall or craft hall brings a district of buildings found in no other city, raised with it on plots near it (old houses on them bought and taken down: `razeHomes` in `src/world/works.js`), each in the city's style with its own sign and something at its door: Highmoor the Merchant Companies' Hall (the jeweller 6% cheaper) and a glassworks with its cone kiln (draughts 8%); Saltmere a ship chandler's (the market 5%) and a ropewalk (the armourer 6%); Cinderhold an assay house (the jeweller 8%) and a bellfoundry with a new bell in its frame (the great forge 5%); Hrimgard a mead hall (hiring 10%) and a tannery with hides on their racks (the armourer 8%). A city's district takes a tenth off at most; no renown, no levels. Tips (WHAT, FOR, HOW), the handbook's NEW DISTRICTS page, and the Treasury's offer of a hall names its district.
- **Policing:** the world layer's map-and-rivers check (every lasting place: a river the map runs by it is in the town and the other way round; laid by `townOnMap` it runs on the same side, along the edge or through, the same way; every crossing a bridge with all its parapets, as wide as its street; the guild's road bridges stay out of the towns); the signature check accepts open ground; the works check builds a district with its hall. Found on the way: works could leave a one-cell slot against a churchyard's edge (open ground now counts as a gap); nothing is built over the lists, the arena or the gardens.
- **Open choices** (listed in `docs/checkpoint.md`): the Grey's new course near Greywater (by the east and south; the hall stays on the town's bank), Coldwater given the Grey's spring rather than moving the river off it, a district's buildings on old houses' plots, the effects chosen for each building.


## The district buildings made unmistakable (iq-m5-049b, 31 Oct)

The coordinator's review of part B's shots: the eight district buildings read as ordinary houses with a label. Each now has its own art and its trade's own things, placed by the World Builder with depth and facings:

- **Yards:** a district building stands on its plot less a yard at its east end (`yard` in `WORK_KINDS`, `applyWork` in `src/world/works.js`), dressed by `dressDistrict(b, yard, rect, open)` in `src/view/citymap.js` through the placer (`PL.put`, else `nearPut`), each yard floored for its trade (sand and ash, cobbles, flags, mud and stains).
- **Highmoor:** the Merchant Companies' Hall, grand dressed stone with quoins, a round-arched arcade on its two street sides, banners hung between the upper windows, a hip roof and a pyramid-roofed tower (`arcade()` in `buildart.js`); the glassworks in brick with great chimneys and, in its yard, a brick bottle kiln on a stone plinth rising well over the roofs, iron-banded, three furnace mouths glowing at its foot (`kiln`, 3x3).
- **Saltmere:** the ship chandler's yard under a striped awning (`shipgoods`: an anchor, oars, a coil of hawser, tar, lanterns) and a great anchor stood on its crown as its sign (`anchor`); the ropewalk, no house at all, open bays the length of its plot (`ropebay` 1x3: the head with its spinning wheel, the strands carried on T-stakes, the far end with coils of finished rope; thatch, or boards in Saltmere; `openPlace`).
- **Cinderhold:** the assay house, barred windows, an iron-bound door, quoins, and a battlemented strongroom tower beside it (`strongtower`); the bellfoundry's casting pit with a bell mould standing in it, molten bronze in its channel and a crucible on its tripod (`castpit`), a tall foundry chimney (`stack`), a new bell (now a bell's shape: flared lip, waist, shoulder) in its timber frame by the lane.
- **Hrimgard:** the mead hall, long and turf-roofed, its barge boards crossing past the ridge into carved heads on both gables (`hornsX`/`hornsY`), no chimneys but a smoke louvre on the ridge with its own little turf roof, its slats glowing with the hearth below and its smoke always rising; a fire pit and banners in its yard (`firepit`); the tannery's vats (`tanvat`) and racks of hides in several colours.
- **Fixes:** the glassworks' odd pale triangles were dormers sunk into the roof (every dormer now stands at the eave, its gable framed in timber); the orange patch was the kiln's light falling on the roof (the kiln has no light of its own; its mouths glow).
- **Scale and facing:** every new model has a `SCALE` entry (`rules.js`) and a facing (`FRONT` in `catalogue.js`); `tools/police/world.mjs` skips open district places in its hooks check.
- **Seen:** where a neighbour stands in front of a yard (the mead hall's yard behind Hrimgard's temple tower), the hall's own look carries it (turf roof, louvre, gable boards).
## The user's 27 points, the UI part (iq-m5-051, 31 Oct)
Points 3, 4, 7 (labels), 8, 10, 13, 14, 15, 19 and 23; the other helpers have the behaviour, world and content points.
- **Speech against labels (3, 7, 14).** What someone says is a rounded bubble with a tail pointing at the speaker (`speechBubble` in `gfx/draw.js`, used by `view/world.js` for the hall, towns and dungeons, and by the realm map's road-event bubble). A place's name keeps its flat square plate. On the realm map every group (the Company, squads, rival parties, couriers, the household's errands, ships) wears a rounded tag rimmed in its own colour with a point towards it (`groupTag`), so groups and places are told apart at a glance. The Company is labelled once: its tag over its banner in a town, over its tents at a site's camp, and over the party on the road or camped by it (the camp scene no longer adds a second "THE COMPANY"). Speech keeps clear of a level-up and of a roll's tag as well as of plates and name tags.
- **READY and the Steward's choice (4, 13).** READY on the Heroes page is a status only. The next stop is said once, under THE COMPANY, and on the realm card, the Guild Board's Steward line and the NEXT STOP tab: "Next stop: Greywater, the Steward's choice (for the tale night)", or "your pick". `stewardPreview` in `sim/company.js` names the place the Steward will choose and why, in a few words, the way `trip.js` decides it (the hall when threatened, rest and mending, a quest, the Games or a feast, else a contract for the party's level); a feast's full reason is in the line's tip. To make the named contract the one actually taken, `pickContract` now seeds its small tie-break by the hour the Company is ready to set out (`T.readyAt`) instead of the clock at the moment of choosing; replays stay exact. Nothing asks the player each time; CHANGE beside the line opens the choice.
- **Why the audit missed "pick next stop" (4).** The READY box was drawn with plain filled rectangles, and the UI audit only knew boxes drawn as 9-slice plates. The audit now also notes every solid filled box 9 to 40 px tall drawn on the HUD (chips, tags, status boxes, buttons) and fails any line whose middle sits in the last such box drawn under it but runs out of it (`tools/uiaudit.cjs`, "runs out of its box"); run against iq-m5-049 it flags the four READY boxes on every phone, and nothing else on the checked screens.
- **The dungeon clock (8).** The time sits at the right of the card's top line (GRADE · FLOOR), room kept for "00:00", so it never jumps between lines.
- **A calendar (10).** `sim/calendar.js`: a year of 12 months of 28 days, three to a season (spring Thawmoot, Seedtide, Blossomtide; summer Highsun, Haysel, Reaping; autumn Leaffall, Mistmoon, Hearthfall; winter Frostmoot, Deepwinter, Candlemark), shown "3 Thawmoot, Year 1137" in the strip (the first year an ordinary year of the realm, `FIRST_YEAR`; the user, 30 Oct), and "3 Thawmoot" in logs of this year: the feed (its sheet now groups lines under each date), Since you left, the wall, raids, the treasure room's ledger lines, the household, the pack, relics, curios, sites' records, the Treasury's logs and dates, made pieces, the ledger (THIS MONTH, its 28-day pages are the months). The sim keeps its day numbers. The feast cycles are unchanged; M6's seasons can read `dateOf(day).season`. Police: a static check fails "Day ${...}"/"Day 12" in source text, and the feed check warns on a day number.
- **Standing (15).** A town's header says only "Standing: Known"; the bar and the way to the next step moved into its tip ("Regard 11 of the 30 the town wants for Friends").
- **The hall's dim (19).** The dim behind a sheet is drawn once by `drawModal`, steady while any sheet is open; it eases in only when the first sheet opens over a map, and out when the last closes, never with a sheet-to-sheet slide or a tab change.
- **The level-up popup (23).** Banner titles (LEVEL 12, FLOOR 2, DEATHMARK BATTLE) are drawn in the game's own pixel letters at twice the size, centred (`bigPixel` in `hud.js`); the old outline face squeezed its letters and left wide word gaps, and was set off-centre.
- Open choices: the month names (above); the year starts in spring; the strip shows the year every time while logs leave it out for this year; the ledger's tab renamed THIS MONTH (its pages were already 28 days); the Games' day said as "the second day" instead of "day 2".
## The user's 27 points, content (iq-m5-054, 31 Oct): the sites' masters, road events worth watching, transient dungeons, the other guilds, groups on the map
Points 24, 20, 21, 18 and 11 of the user's 27 (the UI, behaviour and world/speed points are iq-m5-051 to 053).

- **24, the monster builder makes bosses too (`sim/monsters.js` `bossSpec`, `siteBosses`):** every site has its own master, seeded by the site: a family (the site's own for lairs, else what its ground breeds), a great form of that family drawn at its own size (a lich or a crowned dead with a staff or maul, a stitched ghoul, a cult hierophant or masked executioner, a cave bear, a great boar, a pack father, a brood-mother centipede, a carrion-queen beetle; 1.65 to 1.95 times a person), an element (its tint and glow), a given name and title ("Kragath the Coiled Queen", "Gorzul the Tusked King"), its own move names (a caller's Call the Brood, Bile Spit, Devour the Young, Burrowing Young; a bulwark's Tusk Sweep, Gore Charge, Venom Mark, Bristling Hide, Spore Stomp; a warden's Earthshaker, Web Cocoon, Hardened Hide, Frostbite, Den Guard), servants of its own family (built for the slots the skeletons filled, `bossAdd`) and a signature (Swift, Enduring, Savage, Brood) that reshapes it without making it stronger. It fights on one of the three tuned frames (`KIND_FRAME`: the caller, the bulwark, the warden), so the per-grade balance (`GRADES[].bossF`) holds: Grade I masters are callers or bulwarks by their body (both win 24 of 24 at level), Grade II likewise (a caller there is measured 1.06 stronger, `FRAME_K`), Grade III half bulwarks, Grade IV and up wardens. Lieutenants are built the same way on their own frames, with no signature (measured: a Swift caller lieutenant made Grade III far harder). The hand-made Bone Warden stays where the story needs it (`BOSS_KEEP`: the Crypt of Ash, Oswin's Tomb, the Ashgate Approach). In `run.js`: `dressBoss` (look, size, name, signature), `mvName`, family servants in `spawnAdds`; the summary model and the lair door read the frame's factor (`bossOdds(..., k)`); the dungeon draws a built boss at its own size with its element's glow (`view/world.js`); the boss sheet lists its own moves and signature. **The Bestiary records the masters** (`recordBoss`, `g.bestiary.bosses`, MASTERS SLAIN on the BESTIARY tab; the feed names a new one), and a site's trophy is its master's head ("The head of Kragath the Coiled Queen, master of Miller's Barrow").
- **20, road events worth watching (`sim/events.js`, `sim/scene.js`):** the toll chain bargains for real: the Company's best talker (a knight or cleric, a cheerful, brave or loyal one), the dice, the guild's standing with the lordling's house and the guild's rank decide it, told in plain words: TALKED THEM DOWN (free, renown), A BARGAIN (half), A DEAL (the toll waived for carrying his writ: coin and the house's regard), or NO DEAL; then the Charter decides: not Bold, they pay in full; Bold, they cut the chain and fight the toll men on the combat engine (won: renown, the house frowns). More events end in fights or choices: merchant wagons ambushed on the way (a fight; won, the fee doubled), the wounded knight's attackers coming back (a fight; won, his house owes the guild), the pedlar haggled down (HAGGLED HIM DOWN), and a new choice, the poachers (the Charter decides: Careful hands them over, Steady talks the keepers down, Bold may fight them). An event can settle its own branch (`pick`), and a won fight settles what it was for (`fightWon`). **People stand apart:** `standAt` places everyone a pace and a half from anyone else on open ground, the Company stands in a loose square (`knot`, `knotPts`) and stops a couple of paces short of people already at a spot, and anyone left on top of someone steps aside (`untangle`); the police check `scenes: people apart` plays every scene and branch.
- **21, more places to visit (`sim/changes.js`):** transient dungeons in four kinds (lairs, newly found ruins, caves, opened crypts; `TRANSIENT`, `isTransient`), each appearing once and gone for good once cleared (ruins too now) or when its time runs out. They open by chance (`worldDay`), or because of something on the road (`openBy`, `OPENS`: a rockfall tears open a cave, a chapel's loose flag a stair to a crypt, an old battlefield or the gallows shade a barrow, wolves come from a cave) or a rumour that proves true (road or street). Spread with the crowd budget: seven at most in the realm, two in a region, each placed as far from the others as the roads allow, near what opened it (`openSite`, `spotNear`). New map art: a cave in a crag (`SITE_ART.cave`), opened crypts drawn as crypts or barrows. Rival guilds no longer pick a cleared transient dungeon.
- **18, the other guilds fleshed out (`sim/rivals.js`):** each guild keeps its deeds (`rivalDeed`: clears, the first clear of a site in the realm, ranks, losses, founding, disbanding; the notable told in the feed) and what has passed between it and the Ironquill (`touchRival`: every meeting on the road or in town, in a dungeon, every request, raid and ambush moves its standing and is remembered; the realm hears when a guild turns rival, nemesis, friend or ally). The leaderboards the plan named (`boards`): RENOWN, DEEPEST (hardest grade cleared, then clears) and FASTEST (the quickest clear at that grade; the guild's own from contracts it played out, `st.fast`). Tap a guild on the list for its page (`view/groupsheet.js rivalSheet`: banner, leader, style and home, rank, renown, deepest and fastest clear, heroes, relics held, where its party is, its standing with a bar, BETWEEN THE GUILDS, THEIR DEEDS). Raiding halls stays M6.
- **11, tap any group on the realm map (`view/realmmap.js unitHit`, `view/groupsheet.js groupSheet`):** rival parties, the guild's squads, couriers and household helpers, the Company, travellers (merchants, carters, pilgrims, patrols, coaches, cultists; where they are going) and named ships each get a card. A rival party's card offers THEIR GUILD and LAY AN AMBUSH, with what it means spelt out: the Company lies in wait for that guild's next party on the road within three days (`layAmbush`, `ambushFor`, `ambushDay` lapses it) and fights them as a road scene (`waylay`, their heroes at their own level, `ambushParty`); won, their purses and renown (none if they were friends: the realm calls it a betrayal), but they hold a grudge (raids on the hall more likely, `vault.js`), the other guilds think a little less of the guild and the house of those roads frowns; lost, the Company is robbed and they crow on the wall. Nobody dies.
- **Checks:** `tools/police/content.mjs` (the sites' masters, people apart in scenes, transient dungeons and rivals over weeks with ambushes laid); `tools/continuity.mjs` lays ambushes and reports masters, transient dungeons and ambushes per guild; the UI audit covers the leaderboards, a guild's page and the group cards; `tools/gradetest.mjs` with `MON=1` puts the sites' masters in (and `SITES=all` averages a grade's sites); `tools/contentshots.cjs` takes the shots.
- **Balance:** see the release notes in `docs/checkpoint.md` (gradetest plain unchanged; MON=1 within its bands; `balance.mjs 6 60` close to before).
- **Open choices for the user (conservative calls made):** the masters keep the three tuned frames (new move names, servants, looks and signatures, not new mechanics; a fourth frame would need its own tuning); Grade IV and up are all wardens; the Crypt, Oswin's Tomb and the Ashgate keep the Bone Warden; lieutenants carry no signature; an ambush is laid for a guild's next party within three days, never chosen by the Steward; a toll fight only under a Bold Charter; transient dungeons capped at seven, two a region; caves and crypts last 8 to 14 days; the poachers decided by the Charter's temperament.
## The user's 27 points, the behaviour half (iq-m5-052, 31 Oct)
Points 5, 6, 7 (who camps), 16, 2 and 25 of the user's 27 (the UI, world and content halves are iq-m5-051, 053 and 054).
- **GO HERE works (5).** Root cause: on a site's sheet the sheet's own catch-all tap area was pushed before the COMPANY: GO HERE NEXT button, and taps go to the first area that holds them, so the button never ran. The button now comes first (as on a town's sheet); every GO HERE (site, town or quest mark, the Company sheet's NEXT STOP list) answers with what happens now: "The Company goes to X next; it rests about 2 more hours first" (`goLine` in `view/hud.js`). `tools/gohere.cjs` presses the real buttons at phone size with the Company at the hall, in a town and at a dungeon's camp, and checks the pick is set and the Company sets out for it.
- **The pick obeyed promptly (6).** Two causes. (a) With a pick waiting, the Company still sat out a town's whole stay (8 hours in Greywater, 20 in Highmoor) before going: now a pick cuts the stay short once the Company has rested (`T.restUntil`, `readyFor` in `sim/trip.js`). (b) After a contract with the wounded unable to fight, the Company goes to the nearest healers, and Greywater's temple is the nearest, so it went to Greywater and then lived there a whole stay: a journey to the healers (`T.mend`) now stays only for the rest and the mending, says "then on to X, as you asked", and goes on to the pick. When it must wait, the reason is shown (`pickWait`: "goes once out of the dungeon", "rests about 3 more hours first", "waits for Brann to mend (the Company sets out together)") on GO HERE, the NEXT STOP tab, and once in the feed ("The Company will go to X, as you asked, but first it ..."); a pick that can no longer be taken says so in the feed. The continuity engine's new `pick` check fails when the Company sets out with a pick waiting for anywhere but the pick (bar the healers), or sits on a pick for 30 hours with no reason the player can read; `tools/continuity.mjs` now makes picks in the even guilds.
- **The Steward's choice says what it is (13, 25).** `stewardNext` always returns `{place, why}` (the contract case: "the next contract to suit its level, near where it is"); a contract the Steward picks says why in the feed ("the Steward's choice, a quest wants X cleared" / "work near the forward camp" / "a contract to suit the Company's level (7) near Greywater"), and the NEXT STOP tab shows "The Steward's plan: ... (why)".
- **Everyone travelling camps at night (7).** Squads (`sim/squads.js`: out and home with `withNights`, `reversePath`) and the other guilds' parties (`sim/rivals.js`: `nightLegs`) now keep the Company's road hours, as couriers, carriers, recruits walking in and the household's errands already did; each is drawn camped by the road at night (`roadCamp` in `view/realmmap.js`: a fire just off the way, the group sat round it, one standing watch), and so are the map's travellers (bar the road patrols and the Cult's bands). Nobody camps just short of where they are going: within 1.5 hours of the end (`PRESS_ON` in `sim/travel.js`) they press on and make camp there (at a dungeon, the site itself). While the Company camps (by the road at night, or at a dungeon after a contract) the clock runs four times faster on screen (`campPace` in `main.js`; the speed box goes green, its tip says why); only the clock's pace changes.
- **The hall lives on (16).** While another screen is up, the Guild Quarter's people keep walking to their work a few small steps a second (`bgLife` in `main.js`), and the last town looked at likewise; cosmetic only, once the scene has been built.
- **Heroes do something inside (2).** In a town a hero at a building goes to its furniture and does what it is for (`TASKS`, `taskSpot`, `doTask` in `view/citymap.js`): the smith's anvil, a desk with a book, the altar, a table with a drink, the armourer's stands, the dummies and the butts; the follow card says it. A hero with nothing wanted goes to the town's **training yard**: open ground of packed earth near the middle beside a street, by size (`YARD_SIZE` in `sim/places.js`: 7x5 in the capital to 4x3 in a village, a plank drill deck in Reedmarsh; none at camps and fairs), dummies along its far side, the butts at one end and a weapon rack, each through the placer turned to face the yard. The life engine's new `yard` activity drills a Company hero there now and then (`DRILL` in `sim/people.js`: per session a knight or cleric +0.15% health and +0.05% armour, a ranger +0.1% critical chance and damage, a mage +0.2% damage; capped at 24 sessions; shown on the hero page as DRILLED n OF 24, with tips and a handbook line). At the hall a hero with nothing to do goes to the Steward (Osric, at the great hall's table) to ask, and does what he says (their job, the yard, the chapel, the archive, a rest).
- **Balance** (`node tools/balance.mjs 6 60`, day 60, before / after): Company level 10.2 / 11.0, renown 614 / 693, contracts 51 / 62, gold 1,999 / 1,987; time "stays in X" 14.6% / 9.3% (the healers' stays cut short).
- **Open choices:** the camp speed (four times); the healers' stay cut short also when the Steward chooses (a little faster early pace); drilling's sizes and cap; whether patrols and the Cult's bands should camp too.
## The user's 27 points, world and speed (iq-m5-053, 31 Oct)
Points 1, 9, 12, 17, 22, 26 and 27 of the user's list (the UI, behaviour and content points are iq-m5-051, 052 and 054).
- **12. Twice the walking room** (`STREETW` in `view/citymap.js`): main streets 12 cells in the capital, 10 in a port or mining town, 8 in a town or hold, 6 in a village; every side street 6 (5 in villages, the fen and camps) and every lane 4; passages between houses a step wider (`PLOT` gw); squares grown with the streets (`SQUARE`); each place about a quarter bigger (`SIZE`: Highmoor 340 cells, Saltmere 222, Cinderhold 204, Greywater 118) so the plots and yards keep their room; a port's quay as wide as a side street plus room for the cargo (`QW`); a camp's two tracks five wide. A street cut beside something already standing takes the free ground either side to keep its width (`widenStreets`); a sliver or notch of a street left beside a house is ground, not a street. Wall towers keep clear of the wider gates (`offGate`). The round market's way in is a side street's width (the main street opens onto the plaza), Saltmere's plaza a cell wider. The Guild Quarter's lanes are twice as wide too (`MX`/`MY` in `sim/hallgrid.js`: the old plan opened up where each lane runs; buildings keep their size, the lanes and the wall stretch). The street-width check reads `STREETW`, so it holds every place to the new widths; `src/world/towns.js` rewritten, so the realm map draws the towns as built.
- **1. Interiors furnished** (`enrich` in `view/citymap.js`, `KIT`/`KIT_OF`): after the pieces a trade needs, each closed building is filled out by its use to about a third to a half of its floor: goods and tools against the walls turned with their backs to them (stacks of crates and barrels, kegs, cabinets, racks, strongboxes, bookcases), more on the floor between, a long counter across a shop with its trader behind, lamps or candles enough to light it, a rug or straw, hangings and shelves along the back walls; through the placer (never the same piece side by side, a clear way from each door to the middle), each building from its own stream. Greywater's merchant is a bigger shop (9 by 7).
- **17. Carts and coaches on the ground**: on the realm map a coach or wagon carries its own ground shadow under its wheels and team (`vehicleShadow` in `view/realmart.js`), its wheels have four spokes that turn a quarter a cycle (`spokes`), its body rides its springs while the wheels stay down (the old bob lifted the whole sprite off its shadow), its team's stride and its wheels go by the ground covered (`odo`), a coach trots at about half as fast again as people walk (it was nearly a rider's gallop), and it turns to the road's way only when the road has really turned (`turnTo`); the Company's own coach the same. In towns a cart's stride and wheels go by the ground it covers (`w.odo`), its wheels turn half a spoke a step (`wheel(..., turn)` in `view/propart.js`), it eases into and out of corners, and it keeps to a lane two cells in from the kerb (`laneOf`, `toLane`).
- **9. Facing that holds** (`faceOf` in `view/world.js`): a unit's facing as drawn changes only once the new way has held for a fifth of a second (at once for a blow or a fall); the sim's facing is untouched. Dungeons, scenes, towns, the hall and camps.
- **22. A taken key leaves the pedestal bare**: the pedestal sprite carried its key on the cushion, so a taken vault key still showed; a bare pedestal `pedestal_e` (in `tools/art/sprites.py` and the atlas) is drawn once the key is taken, and under relics, trophies and the hall of heroes' pedestals.
- **26. Fog without flicker** (`fogTexture` in `view/weather.js`): the fog's one-pixel dither shimmered under a world scaled by fractions of a pixel; its banks are now soft see-through bands drifting smoothly. The realm map's clouds sit on whole pixels.
- **27. Big towns quicker, nothing culled early**: the window a town draws in follows the screen's real size (`winSize`, `inWinRect` in `view/citymap.js`: every building and 3D thing tried by its whole footprint, a margin below for tall roofs and above for shadows; filled row by row); at home (the hall, towns, camps) the ground's chunks are baked whole once and culled by the screen, instead of baked again each time the window moved a cell (`ex` in `view/world.js`); the carts' pictures fit their cache (`GO` 2.5 million pixels: they were painted again every frame). `tools/townperf.cjs [port] [places]` prints frame times and the town's own time a frame (`globalThis.__IQ_TOWN`). Frame times on this machine (headless Chromium, 402 by 874 at 3x, the same run before and after), 95th percentile while panning: Greywater 179 to 69 ms, Saltmere 229 to 88, Highmoor 240 to 69 (at 1.6x: 146 to 33, 113 to 48, 165 to 29); standing still about the same (48 to 43, 52 to 100, 45 to 70: the towns are bigger and now drawn to the screen's edge). The town's own drawing time a frame while panning (95th percentile) fell from 147 to 174 ms to 23 to 33 ms.

## Places grow (branch work-grow57, 31 Oct)
The user (30 Oct): "049 you can decide as the world builder engine, expand where needed of the cities or towns if more space is required for the changes or future changes", and: "if it's a service that heroes interact with then it can be closer to where most of the things are, but not built right at the outskirts."
- **What heroes use stays in the core** (`src/world/grow.js` `GROW.core`, `coreOf`; `placeWork` in `src/world/works.js` with `api.core`): every work kind with `use` (the market and craft halls with their district buildings, a chapel, a chapter house, any new service) stands within the core's reach of one of the place's squares (capital 70 cells, port 56, mining town 52, hold 42, town 34, village 26) and inside the old town; a free plot there first, else old houses' plots in the core, as few as will do. Before this, Saltmere's and Hrimgard's market halls stood out past the wall (x 11 and x 6) because only free ground was looked for; now every building the Treasury can raise in each lasting place stands in its core.
- **Households rehoused in a grown quarter** (`growTown` in `view/citymap.js`): the houses bought (`razeHomes`, now only those on the plot or left a one-cell slot from its wall) are counted, and the place grows a new quarter at an edge with at least as many homes (two more for the families the work brings): a main street at the side streets' width out from the old street it joins (outside the gate where the town is walled: a suburb along the road), lanes across it, houses back to back with gardens between and hedges or beds in the gaps, a green with a well and a bench, fields and trees beyond. The first houses are marked `rehoused`, every new one `grown`. The grid is widened at that edge (`regrid`; on the north or west everything already laid moves over, `shiftAll`).
- **Which edge**: one the realm map can take (`growSides`, `quarterOnMap`: dry ground, off the rivers and the sea, clear of every other place) and where the town has land along its edge and a street to join, toward the roads in first, then the gate's side. With every building heroes use that the Treasury can offer, all at once: Highmoor grows east (toward its roads in), Saltmere south (the sea is east), Cinderhold west, Hrimgard south, Millbrook west, 3 to 7 households rehoused each; the other places find free plots in their cores and do not grow. Greywater, should it ever need to, would grow west (the Grey runs round its south and east on the map).
- **Last resorts, with reasons** (`REASONS` in `src/world/rules.js`): `outskirts` (the core had no plot at all, free or bought: the building goes on a lot the new quarter keeps by its main street) and `nogrow` (no edge can take a quarter, e.g. Reedmarsh on its stilts: the houses are pulled down without rehousing). Neither happens with the works the Treasury offers today.
- **The realm map follows**: a built town leaves its growth (`noteGrowth`, by its works key); `grownLayer` in `view/realmmap.js` draws the quarter's street and houses in the place's walls and roofs from `quarterOnMap`, the same the policing checks; `main.js growWarm` lays such a town out in the background (3 ms a frame) while the map is open. `tools/townsummary.mjs` rerun (`canBuild` gains Hrimgard's craft hall).
- **The rivers** (the World Builder's call): kept as iq-m5-049 left them. Greywater on the Grey's north bank with the river along its south edge is right for the map (the Grey bends round its east about one town's width out, which is why the town grows west); Coldwater at the Grey's spring along its south edge; the young Sallow down through Cinderhold. The map-and-rivers check passes.
- **Policing** ("places grow" in `tools/police/world.mjs`): each lasting place built with every building heroes use it can be offered (`sim/works.js fits`), all finished: each in its core or out with a known reason; every bought house rehoused (or `nogrow`); the quarter's main street and lanes at their widths, reachable from the square, its buildings' doors too; no water in it; drawn on the realm map clear of rivers, roads and other places; built twice the same.
- Frame times with the works in place (`townperf` with works, 402x874 at 3x): Highmoor, Saltmere and Cinderhold within noise of before (the town's own work per frame 3 to 12 ms either way).
## The Guild Quarter walls down, richer exteriors, furniture to scale (iq-m5-055, 31 Oct)
The user's three notes on the Quarter (30 Oct), with the barracks shown as a huge roofed block of plain grey brick and its beds far too small for the people.
- **1. Walls down unless zoomed out to admire** (`view/hallmap.js` `closeUp`/`openStep`, `WHOLE_Z`; `view/world.js` `CUT`, `cutWall`, `cresset`): at the usual zoom every guild building is cut away as in The Sims: its walls stop a little under knee height (14 px) with a dressed capstone (lit upper faces, the joints between its stones, a shadow under its lip), so its rooms, furniture and people are seen; the walls' baked shadows are as short as the cut. Zoom out past 0.7 (the hall can now pull back to 0.45, and under its usual 0.8 it rests where the fingers leave it: `crispZ` in `main.js`) and every building eases up whole, roof and all, over about half a second, and eases back down when zoomed in; a little give either side of the line, so a pinch resting near it never flickers. A room's sheet keeps its own building cut away even when zoomed out. Replaces the old rule (a roof lifted only while someone was inside). On a cut wall a torch burns in an iron cresset on the capstone (and lights the room from there); banners and shelves go down with the wall; the trophy hall's wall mounts hang on a timber board stood before the cut wall. A building stood whole hides its beds and anvils; the labels lift with the roofs as before; raids (the sim's own grid), the vault camera, tap targets and the see-through rule are unchanged.
- **2. Richer exteriors** (`view/buildart.js`, the guild style; `GUILD` gains `buttress`, `ivy`, `roses`, `porch`, `ws`/`wsg`): coursed ashlar (courses of differing heights, blocks of differing lengths, now and then a half block, each stone its own tone and a breath warmer or cooler, upper and left edges lit, `ashlarAt`); dressed quoins on every guild building but the rubble-walled forge and menagerie; a plinth of big dark blocks with a lit chamfer, a string course between storeys and a cornice under the eaves (`guildBands`); stepped buttresses between the bays of the long walls (great hall, barracks, chapel, trophy hall, treasure house, library, hall of heroes); windows by storey and building (`gwin`: mullioned and leaded below with a stone sill and a lintel with a keystone, round-headed leaded lights or paired lights above under a ring of voussoirs; about half lit at night instead of a wall of lit slits); round-headed doors under voussoirs, studded, with strap hinges; a slated hood on brackets over the front door of the great hall, barracks, tavern, infirmary, lodge, guest house and bathhouse; gutters along the eaves and a downpipe near each front corner; ivy up one or two stretches of wall (more on the worn great hall), climbing roses on the tavern, infirmary, lodge, guest house and bathhouse from tier 2; chimneys with cap stones and pots; slate roofs with a crest of ridge tiles, slates from a few quarries in broad patches and moss on the lowest courses. Lamps by the doors and banners in the guild's livery from the first tiers. Raising (scaffolding) and the worn great hall read as before. The art caches' budgets are unchanged (the paintings are the same size).
- **3. Furniture to a person's scale** (`src/world/rules.js` `SCALE` bed, cot, bedroll, couch with the new measures `long` and `lie`; `SPRITE_SCALE`, `LIE_IN3D`; `src/view/propart.js` `bed`, `cot`, `bedroll`, `couch`; `src/world/catalogue.js` `in3d`, `inside3d`): a person is about one and a half cells tall, so a one-cell bed was half a person long. Beds, the infirmary's cots, bedrolls and the spa's massage couch are now 3D models two cells long (about 1.25 people, mattress about knee high), laid along the wall the old sprite backed onto with the head at its own cell (else out from the wall), in the hall, every town interior, dungeons, road scenes and the forward camp; the forge's anvils stand on their stumps in 3D indoors too. The sim's floor plans are untouched: a bed's second cell is kept clear only in the view's own copy of the grid (the hall's and the towns'), so raids and dungeons replay the same (`tools/determinism.mjs`, `tools/raiddet.mjs`). Sleepers lie along their bed on the mattress, head on the pillow, the blanket drawn up to the chest, and pick an empty bed first (`freeBed`). Tables, desks, stools, benches, casks, tubs, bookcases and the rest were measured and are already in proportion. The policing's "scale against a person" now holds the furniture sprites to `SPRITE_SCALE` and fails anything a person lies on (or an anvil) that is still a one-cell sprite.
- Shots: `node tools/hallshots55.cjs <dir> <prefix> <port>` (402x874 at 3x: early and late, walls down and whole, the barracks at night with people in bed, the infirmary, the forge, close-ups).
- **Open choices** (conservative calls made): the cut height (14 px, a little under knee height; back and side walls alike, the front walls as low as before); the zoom line at 0.7 and the new floor at 0.45; a room's sheet keeps its own building open when zoomed out; beds along the wall, head at the old bunk's cell; trophy wall mounts on a standing board while the wall is down.

## iq-m5-055 integrated (31 Oct, branch `rel/iq-m5-055`)
iq-m5-052 (main) with `work-grow57` (iq-m5-053 world and speed, then towns grow), `work-hall55` (the Guild Quarter walls down) and `work-rebuild56` (the rebuilt-town rule) merged, every side kept.
- **The town's works and the yard.** The works keep 049b's district yards (`dressDistrict(b, yard, rect, open)`) and the ropewalk's open bays (`openPlace` on the grow-aware works api) inside grow57's core rule. The round-6 yards made the ropewalk (16 x 4) and the bellfoundry (13 x 7) too big for the core's reach in Saltmere and Cinderhold, so they went out to the grown quarter; the core's reach is now 70 cells for a port and 60 for a mining town (`GROW.core`), and both stand in the core again (62 and 37 cells from a square). The training yard (052) is laid out after the works and keeps to the core like any place heroes use: first within the core's reach of a square, inside the old town, and only beyond it if the core has no ground at all; never on a square itself (Millbrook's had landed on its little square, among the stalls facing its middle, once 053 widened the streets).
- **The realm map's travellers.** 052's night camps and 053's carts together: by night every traveller but the patrols and the Cult's bands halts (`cv.camp`); coaches and wagons stand still on the road (their stride and wheels turn by the ground covered, `odo`, which does not move while camped) and the rest make a fire by the road (`roadCamp`); coaches trot at 053's speed; every group, courier and ship keeps its tap target (`unitHit`).
- **Bosses and facing.** 054's built bosses draw at their own size with 053's facing that holds (`faceOf`, the overlay turned with it) and 055's sleepers drawn over their beds.
- **The Guild Quarter.** Osric (052) keeps his table in the great hall with the walls down and in the 3D furniture; heroes with nothing to do still go and ask him; sleepers take a free bed (`freeBed`). A slip on work-hall55 left `hallView.tick` inside a comment (the hall's effects never expired); restored.
- **The rebuilt-town rule.** `rebuildSteer` returns 052's `{place, why}` (or `{place, wait, why}` to stay) and sits in `stewardNext` after the hall's needs (threats, the wounded, low spirits, a long run) and before quests, the Games and feasts, so the NEXT STOP tab and `stewardPreview` name it.
- **Policing.** The raid-replay check counts the seeds `raiddet` prints and fails on fewer "same" lines or any that differ (four seeds now).
- **Checks (31 Oct):** `police.mjs --full` 0 errors, 0 warnings (84 notes, 8 proposals; the UI audit, determinism, raid replays and pass bands, life replay inside it); `determinism.mjs` all same; `continuity.mjs 20 30` no breaks; `raiddet` same on all four seeds; `raidtest` both PASS; `gohere.cjs` GO HERE works; `MON=1 gradetest 24` and `scenetest 4 3,15,40,80` as before. `balance.mjs 6 60` at day 60: level 11.1, contracts 73, renown 788 (as iq-m5-052). `townperf` panned right, p95: Greywater 50 ms, Saltmere 53, Highmoor 50 (053 reported 69, 88, 69).

## iq-m5-056: Round 8's two exceptions, the neighbour's yard and the colt ridden (31 Oct, branch `work-r8`)
The user's Round 8 answers (all as recommended, except two) and the colt from Round 7.
- **Lieutenants get signature moves (r8_lts).** Every built lieutenant carries one move of its own (`LT_MOVES` and `ltMove` in `sim/monsters.js`, on `bossSpec(site, lt, floor).move`), a lesser cousin of its master's signature: the master's kin about three times in five (swift: a **lash**, a quick line strike at a hero behind the front; savage: a **burst** of ground where heroes bunch up; enduring: a **mend**, a rite that heals it and can be cut short by a knight's bash or a ranger's pinning shot; brood: a **call** for one servant of its own kind), else one of the others; a caller lieutenant never takes the call. Named by family, body and element (Bone Whip, Chain Lash, Raking Claws, Ember Whip; Frost Burst, Venom Spray, Grave Burst; Drink the Dark, Blood Rite, Lick its Wounds; Raise a Guard, Call an Acolyte, Call the Pack), seeded by site and floor on their own stream, so masters' names and moves are unchanged. In the fight (`ltSigStep` in `sim/run.js`, from `bossAct`): its own timer, never on top of its frame's own marked ground, read and dodged like any marked ground (zone kinds `ltlash` and `ltburst`, so the heroes learn them apart from the volatile affix's burst), plain lines in the chronicle ("... draws back for Bone Whip at Wren. Out of the line!", "... calls up a Frost Burst where the party stands close. Spread out!", "... stops to mend itself with a cold rite. Cut it short!"). Numbers: lash 18% of a hero's health every 16 s, burst 15% in a 1.3-cell ring every 18 s, mend 5% of its health every 20 s (only under 85%), call one servant every 18 s (two at most); a lieutenant carrying a move has 85% of its health (`LT_HP`), so its floor fights about as hard as before. Drawn in its element's colour (`drawLtSig`/`drawLtWind` in `view/skillfx.js`, the `ltsig` event in `view/world.js`): motes gathering while it winds up, a dashed line in its colour inside the marked ground, then a whip of light, a ring of shards and a plume, a green spiral, or a sigil where the servant rises. The boss sheet lists it last with its plain line; the lieutenant tip and the Bestiary's MASTERS SLAIN text say so. Police: `tools/police/content.mjs` bosses() checks every lieutenant on four floors of every site (a move the fight knows, named and not one of its master's, its art, no call on a caller) and the moves stay lesser (at most 35% of a hero's health, 12 s or more between).
- **A toll can turn to a fight under any Charter (r8_toll).** With no deal at the chain (`TOLL_FIGHT` in `sim/events.js`): Bold 90% (the Company cuts the chain, as before), Steady 35% (it will not pay in full and the toll men draw first: branch `refused`), Careful 12% (it pays, then the toll men want the whole purse: branch `greed`); else it pays. Both new branches are fights on the combat engine like the Bold one (`sim/scene.js` toll beats); won, `refused` costs the house a little regard (-2, against -6 when the Company breaks the chain) and `greed` gets the toll back (+0.5) with a little renown. The pay line no longer says "The Charter is not Bold". The temperament tips, a `toll` glossary tip and the handbook's Events page say how often. Scenetest (4 at levels 3, 15, 40, 80): fight 49-53 s, refused and greed 55-60 s, lowest health 0.61-0.79, nobody down, nobody beaten.
- **A neighbour's back yard moved back from a new hall (r8_yard).** When a building heroes use goes up in a town (`applyWork` in `src/world/works.js`), `tidyNeighbours` takes every thing of a household's yard within a cell of its walls (sheds, privies, washing, woodstacks, coops, hives, planters, fruit trees, fences; `YARD_OBJ`, `YARD_PROP`, found by `neighbourYard` from each yard and its house, `L.yards` from `view/citymap.js`) and moves it through the placer to the far side of its own yard, two clear cells or more from the wall; fences, a thing with no room left, and anything of a household that moved out go (`PL.clear` with the new reason `yardback` in `REASONS`). `razeHomes` now also clears the whole yard of a bought house, however deep it ran (Saltmere's market hall had a shed left by its east wall from the house its plot replaced). Across every place built with every hall it can take: 15 things moved back, 29 cleared, none left beside a wall. The world layer's "places grow" check fails any yard thing within a cell of a hero-used building's wall and any clearance without a known reason. `tools/townsummary.mjs`: unchanged (no works in the summaries).
- **The wild colt ridden on the realm map (r7_colt).** A hero with a colt (`h.colt`) now rides it in the Company's file (`realmmap.js`: the item is a horse with its rider in their own look, `horse(v, fr, rider, tack, flag)` in `realmart.js`; the lead carries the guild's standard from the saddle), keeping its place in the file at the Company's pace; camped for the night it stands tethered by the fire with a line to a stake (`campScene`); at the hall it grazes in the paddock once raised, else on the training field or the square, while its rider is home (`hallmap.js`). Coat to palette by `COLT_COAT`. The colt's tip and its feed line updated. Cosmetic only.
- **Balance (MON=1 gradetest 24):** Grades I to VIII won 24, 24, 16, 14, 19, 21, 22, 23 of 24 (iq-m5-055: 24, 23, 18, 14, 21, 22, 18, 22; 163 against 162 in all). The first pass (moves at 30%, full health) dropped Grade IV to 11, V to 15 and VIII to 16, mostly at a floor's lieutenant; the moves were cut, the lieutenant made frailer and its move kept off its frame's own marked ground. `balance.mjs 6 60`: level 11.1, 74 contracts, renown 788 (055: 11.1, 73, 788).
- **Open choices for the user:** the toll odds (Bold 90%, Steady 35%, Careful 12%) and who starts it (the toll men, under Steady and Careful); the lieutenants' moves and numbers above, and that one carrying a move is a little frailer; the colt grazing on the training field or the square before the paddock is raised; a yard thing with no room left behind its house is cleared rather than squeezed in.
- **Shots:** `node tools/shots56.cjs <dir> [prefix] [port] [only]` (lt-move, lt-sheet, toll-steady, toll-steady-2, saltmere-hall before and after, colt-day, colt-camp).

## iq-m5-057: dungeon puzzles and sprawling floors (31 Oct, branch `work-dungeons57`)
The user's round 2 sign-off (28 Oct): "dungeon puzzles smart, not repeated across dungeons often, long enough to enjoy watching", and sprawling non-linear dungeons.
- **Puzzles (`sim/puzzles.js`).** Ten kinds, 38 variants, 12 riddles: rune-locked doors (mages; old tongue, star lock, a name door, ember script), hidden pressure plates (rangers and vigilant heroes; a plate, painted tiles, a counterweight, snares in caves and dens), barred or stuck gates (knights and strong heroes; portcullis, swollen door, fall of rock, roots, a fallen beam), warded seals over restless dead (clerics; a fail and the dead rise, then the seal breaks), levers, gears, chains or bells in the right order (mages and rangers; three or four devices walked in turn), statues to turn (knights and mages), a lost key on a dead warden elsewhere on the floor (found by searching or exploring; never found, the lock is forced), a flooded passage drained at a sluice, plug, pump or sump (packs spoilt on a fail; never drained, they wade), a rotten bridge over a chasm (planks, rope, a log or a cracked stone span: tested by the knight, crossed one at a time, a rope catches whoever a plank gives under, and a rotten one may fall into the dark behind them if there is another way back), and riddle doors (a face, a sphinx, a skull). The heroes try in order of knack (calling +6, a second calling +3, a fitting trait +2, wits); the dice show in plain words over their heads (READ IT / MISREAD: IT BURNS, FOUND THE PLATE, WRONG ORDER: IT BITES, A PLANK GIVES...). Each try is staged for watching: the party gathers, the one trying walks up, works 4 to 6 seconds (a device 1.6 to 2.4 each), someone chips in, then the result and the party's reaction; a puzzle takes about 15 to 40 seconds. A fail costs a little health (3 to 4.5% of the one trying; darts or a shudder catch those near), supplies (the flood), time, or a fight (the seal). Solving opens the way, a shortcut or a sealed side room with its strongbox, 30% of the time a hidden door on the floor as well, and gives a little XP and mood. A fight breaks a puzzle off; it picks up where it was.
- **Never a dead end.** After three tries (one for a seal), a shortcut or a side room is left for the long way round, and a barrier on the only way on is forced: a powder bomb, wading, main force. The party goes to a barrier on the way when the stairs or the lair are barred, explores on when a lost key may still lie ahead, then forces the lock; with nothing left to explore any barrier it can reach. The generator checks every placement (`sound` in `sim/sprawl.js`) and undoes any that would bar the way for good. Foes on the far side of a barrier or a chasm are no longer a fight the party stands in (`barred` in `sim/path.js`: the stand-offs the first runs found).
- **Not repeated often.** Each floor's puzzles are planned from the visit's seed by the site's kind (barrow, crypt, tower, abbey, mine, gate, den, dig, cave) and country, the grade (one a floor in a cellar, two from Grade II) and the weather (floods likelier in rain, frost on levers, gates and statues, murk over plates); a dungeon never sets the same one twice, and the guild's last 16 met (`g.realm.puzzles`, noted in `settle`, passed by `contractOpts` as `pzAvoid`) are not set again while any other fits. The police plans 80 dungeons in a row and finds none met inside the span.
- **Sprawling floors (`sim/sprawl.js`, `sim/dungeon.js`).** Three loop tries (always one past Grade II), side wings (a branch of two to four rooms off the way with a strongbox at its end and a third of the usual foes; the party decides at its mouth: Bold 85%, Steady 70%, Careful 50%, less with light packs, wounds or the floor's time running long, told in the chronicle), a secret room behind a hidden door from Grade II (a perception roll as heroes pass, a ranger, a vigilant hero or a torch helping; or a puzzle's mechanism), a chasm across a big room with its bridge (likelier in mines, caves, gates and dens), the lair's raised dais and a great hall's gallery with steps (cosmetic). The time spent working a puzzle does not hurry the party off a floor. The floors' room count stays hidden; the police checks no line counts rooms.
- **The look (`view/puzzleart.js`, `view/world.js`).** Barrier doors drawn by hand in the World Builder's language (one light, hue-shifted ramps, coloured outlines, glows outside the ramps, a contact shadow), deep water, the chasm's pit with its rock faces (light crosses a chasm; walls are not drawn on it), plank, rope, log and stone bridges, the dais's steps (heroes and things on it lifted), levers that move as they are pulled, the sluice wheel, the strongbox. The minimap shows barriers. The dungeon camera rests at 0.64 (was 0.8), pinch 0.6 to 3.
- **Balance.** The guardians on a sprawling contract are 12% lighter (`SPRAWL_TUNE.boss`, 0.88, in `sim/run.js`; the lair door reads it too) to absorb the wear of puzzles and side passages. `MON=1 node tools/gradetest.mjs 24`, Grades I to VIII won 24, 23, 20, 19, 20, 19, 20, 17 of 24 (iq-m5-056: 24, 24, 16, 14, 19, 21, 22, 23; 162 against 163 in all); plain `node tools/gradetest.mjs 24` 23, 23, 16, 18, 23, 22, 22, 23 (056: 24, 19, 18, 19, 24, 23, 22, 24; 170 against 173). At 24 runs a grade swings by four or more on any change (Grade V read 13 to 22 across tunings), so the grades that moved were measured again over 48 runs against the floors without the sprawl (`NOPZ`): Grade I 47 against 47, III 33 against 31, V 40 against 38 (at 0.86), VIII 43 against 43. Gold over 48 runs: Grade I 175 against 172, III 808 against 774, V 2,399 against 2,395, VIII 11,007 against 11,847 (-7%; the stashes do not inflate the economy). Time a contract (24 runs, 056 then 057): I 4.2 to 4.3 min, II 9.5 to 9.9, III 15.9 to 17.5, IV 14.4 to 16.1, V 22.2 to 21.8, VI 22.4 to 21.8, VII 28.6 to 29.0, VIII 29.0 to 27.3; over 48 runs III 15.3 to 16.4, V 21.9 to 23.3, VIII 27.6 to 29.2 (about 4% longer on the whole, more on Grades II to IV where puzzles are a larger share of a floor). What the first passes found and fixed: puzzles' hurts too heavy (cut to a third), powder bombs and bandages spent on puzzles (they were the lair's; now kept), side wings full of foes (a third kept), stand-offs with foes across a barrier, a bridge's end under a crate, a lost key goal while the vault key lay behind a barrier. `node tools/balance.mjs 6 60` (the summary model): day 60 Company level 10.6, 70 contracts, renown 731, gold 2,090 (056: 11.1, 74, 788, 2,445; with the puzzles' 3% taken out it is exactly 056's, so the difference is the 3% and the chaos it starts). The advisor's long road (`police.mjs --full`): rank D day 131, C 429, B 934, level 60 day 1271, renown 118,981 at day 1500 (056: 165, 445, 914, 1255, 125,685); the Treasury's road reaches rank A with renown 260,057 (056: 243,938). The three-month road holds.
- **The summary model (`sim/away.js` `PZ_AWAY`).** A floor 3% longer, a lead about one contract in ten a floor deep (its own stream). `tools/awaycal.mjs`: real against summary, Grades I, II, III, V, VIII (know 0): win 100/90, 100/50, 100/20, 90/20, 60/10%, time 3.5/5.4, 10.6/8.4, 15.9/9.3, 21.0/12.9, 24.3/19.4 min; with the bosses known (know 1, Grades I, III, V, VIII): win 100/100, 80/50, 100/70, 90/60%, time 3.3/5.6, 13.9/11.5, 22.7/21.2, 27.1/26.8 min. The summary model was as far off before (056, know 0: 100/90, 90/50, 40/20, 90/20, 70/10%): its refit is the balance pass's.
- **Engines.** `tools/police/puzzles.mjs` (data, world, live layers; see CLAUDE.md), tips for every puzzle, a side wing, a secret room, a strongbox and a lead, the handbook page "Puzzles, side wings and secret rooms" (contracts, after "Contracts and dungeons"). A lead raises the relic chance by 0.03 (two at most). Also fixed: a crash in `sim/rivals.js` when an ambush lapsed (its feed line had no rival), which `tools/continuity.mjs` hit.
- **Open choices for the user:** how often a party takes a side wing (85/70/50% by temperament); the guardians 12% lighter on sprawling contracts; one puzzle on a Grade I floor and two from Grade II (none more); a fail's hurt kept light (3 to 4.5%); the camera's new rest at 0.64; the span of 16 puzzles before one comes round again.
- **Shots:** `node tools/dungeonshots57.cjs <dir> [port] [names]` (sprawl-zoomed-out, rune-door-read, lever-statue-mid-solve, collapsing-bridge, secret-room-found, side-wing-skipped, failure-and-cost).

## iq-m5-058: quest dungeons, and round 9's two changes (31 Oct, branch `work-quest58`)
The Events and Quest Engine's step 4 (round 2's sign-off: "a named boss, a rescue, an escort, a stolen relic"), and the two round 9 answers that were not as recommended.
- **Round 9.** Toll fights more often: with no deal at the chain, Bold 95% (was 90%), Steady 50% (35%), Careful 25% (12%) (`TOLL_FIGHT`, `sim/events.js`; the temperament tips, the `toll` tip and the Events page say "half the time" and "one time in four"). Side wings explored more often: Bold 95% (85%), Steady 85% (70%), Careful 70% (50%), still turned back by light packs, wounds and a floor running long (`PZ.wing`, `sim/puzzles.js`). The other cards were kept as recommended (CLAUDE.md, "Sign-offs, round 9").
- **Four kinds (`sim/questdungeons.js`, `sim/questrun.js`).**
  - *A named foe's lair:* the master at the bottom is the monster builder's own (`lairBoss`: `bossSpec` on a site of its own, so its body, size, element, moves and signature are its own, never a regular monster scaled up), on the site's grade and country, named by the story and given its words when the party comes for it ("Mother Silt: \"The moon-water rises for us, not for you.\""). It goes in the Bestiary's MASTERS SLAIN.
  - *A rescue:* the captive is held on the last floor, in the room on the way to the lair nearest it (never a dead end: the way there is the way on, and a barrier on it is forced at worst), in an iron cage, a barred cell, behind a fall of rock or wound in roots. The party hears them from the stair and goes there before the lair; the best hand at it tries (a ranger at a lock, a knight at rock or roots; callings, traits and wits, plain-English dice: PICKED THE LOCK, THE PICK SLIPS, DUG THROUGH, CUT FREE), three tries, then the strongest forces it. Freed, they walk behind the party, hang back in a fight, and are hurt by any foe that reaches them; the nearest hero steps between (the foe is taunted onto them, "Brann steps between the Cult thief and Tam Hollis."); downed, a hero carries them out over a shoulder; bandaged after a fight. A captive starts at 60% health.
  - *An escort:* a scholar, priest or skald joins the Company in their own town (the story's step before is always a visit there, so nobody appears from nowhere), travels with it, goes in behind the party from the first floor, and on the last floor walks up to what they came for (an inscribed standing stone to read, a saint's tomb to bless, a carved door that wants a verse) and does it with their own dice (READ IT, BLESSED, THE VERSE HOLDS; a slip and they begin again, the third always holds) while the party stands round. At a rune door, a riddle or a seal on the way they help the hero trying it (+4). Never into another dungeon: if the Company sets out elsewhere, they go home to wait (`qdDepart`).
  - *A stolen relic:* Cult thieves (or grave-robbers in the Cult's pay; the roster is the Cult's own) guard their cache; beaten, a hero searches it and finds the stolen thing and a purse of their takings. A real relic only ever comes from the Ashen Cult's own hoard (`holders` says 'cult'): it comes to the guild through the Company's pack; if the Cult lost it meanwhile, the Company finds only its empty case. Otherwise a keepsake (Saint Orra's bones, a churchyard's bones) goes back to its owner (a noble house's standing, a town's regard). Nothing is made up past the realm's supply.
- **Where.** A sealed part of a lasting site the story names, opened only by the quest (`way`: "a stair behind a sealed niche", "a kerbstone the quest showed them how to lift", "a postern nobody living has opened"; only the Company's contract there carries the quest), or for a town quest a short-lived site opened for it (`changes.js openSite` with `quest`: past the transient dungeons' cap of seven, within its own cap of three, at the Company's level band and the rank's reach, charted at once). Either appears only once the quest leads there, under the quest's pennant on the realm map (town quests' too now, `qdMarks`); a short-lived one is gone once its quest is done. Its sheet says QUEST DUNGEON with the kind, the quest, what it is for and how it was opened (and, for an escort, whether they must be fetched), never a count of rooms or steps; the journal adds the same words to the step.
- **Which quests.** Story steps (each arc's flavour decides): lairs for Mother Silt (Act II, the Blackwater Sepulchre), the Toll-Taker (the Kingsroad Catacomb), Hrothgar the Barrow-King (Rimehold) and the Ash Preacher (the Sixth Dawn Sepulchre); rescues of Tam Hollis (Roots in the Crypt) and Ada Kettle with Ashby's lost shift (the Cinderfield); escorts of Mother Hesk (the Miller's Ghost), Father Anselm (the Quiet Bells) and Old Sigrun the skald (Beyond the White Veil); Saint Orra's bones from the grave-robbers (House Ashcombe). Town quests: the Missing Apprentice (a rescue), the Grave-Robbers (a stolen keepsake), and three new ones: Taken by the Cult (a rescue of someone's kin), Into the Dark with a Scholar (an escort to read or bless) and the Stolen Relic (only while the Cult holds one).
- **Hard but fair.** The quest moves on only when its aim is met (`onAdvance`), not by clearing the site: a captive never reached is dragged deeper; an escort hurt before the work is done is carried out and mends two days before the next try; thieves who keep it keep it; a named foe that wins waits. Nobody is killed. A captive who came out (even if the party then fell back from the lair) is out. A town quest that lapses closes its dungeon (a captive's kin pay a ransom).
- **Nobody without travelling.** Whoever came out stays with the Company until it rests in a town or the hall; home there at once if it is theirs, else they set out by the roads (`qdWalkers`, on the realm map as travellers going home, camping by night) and their town's regard comes when they arrive. The Company sheet says who travels with them. The continuity engine checks every person's moves (`qdFaults`: joining only in their town, home only by the road or with the Company, out of a cell only when freed there).
- **The Steward** takes quest dungeons as it takes quests, by the temperament; an escort's town comes first when they wait there (`arcVisit`), and a dungeon whose escort is away or mending is not taken (`qdReady`). **Time away:** the summary model gives the aim (met 92% of won rescues, 86% of escorts, 90% of relics; 30 to 45% even when the lair is lost) and a hurt person about one time in seven (`qdSummary`), and a non-lair quest dungeon takes half a minute longer.
- **The look (`view/questart.js`).** Drawn by hand in the World Builder's language: the cage (stone footing, bars and a padlock, a shackle chain to a floor ring, its door swung open when freed), the barred cell with stone posts, the fall of rock with its dark gap, the knot of roots (cut ends on the floor); the inscribed standing stone, the saint's tomb with the carved figure, the carved door with its ring of letters, each glowing once the work is done; the thieves' cache (bedroll, sacks, an iron-bound strongbox with a hasp, open with its lid up, and a dark lantern whose light sits outside the ramps). Captives and escorts are drawn with the town folk's sprites (a scholar, priest, sister, elder, miner, townsfolk), named over their heads, with a blue health bar; their words in bubbles.
- **Explained.** Tips with a HOW for each kind, the captive, the escort and the thieves' cache; the handbook page "Quest dungeons" (after the journal's). Police: `tools/police/questdungeons.mjs` (data, sim, live layers); determinism replays a quest run of each kind; `tools/questtest.mjs` plays each kind against the same floors without a quest; `tools/questshots58.cjs` takes the shots.
- **Balance and checks:** Round 9's wings measured as iq-m5-057 did: `MON=1 node tools/gradetest.mjs 24`, Grades I to VIII won 24, 22, 20, 17, 21, 20, 20, 17 (057: 24, 23, 20, 19, 20, 19, 20, 17; 161 against 162); the two that moved over 48 runs against the floors without puzzles (`NOPZ`): Grade II 46 against 48, Grade IV 34 against 30, so no retune (Grade IV contracts 16.4 min against 14.8 without the sprawl: the extra wings). Plain `gradetest 24`: 23, 22, 17, 18, 23, 22, 22, 22 (169; 057 170). `tools/questtest.mjs 6` (each kind against the same floor without a quest, Grades I, III, V, VIII): wins of 6 at Grades I, III, V, VIII: no quest 6, 4, 3, 3, lair 6, 5, 4, 3, rescue 6, 5, 5, 2 (aim met 6, 6, 5, 5), escort 6, 6, 6, 1 (aim 6, 6, 6, 4), relic 6, 5, 4, 3 (aim 6, 5, 6, 5); time within a minute or two of the plain floor. `node tools/balance.mjs 6 60`: day 60 Company level 10.9, 63 contracts, renown 714, gold 2,292 (057: 10.6, 70, 731, 2,090; with round 9's toll odds alone and no quest dungeons: 10.1, 70, 719, 2,538): the Company spends a little more of its time on the road (moves 28% of its hours against 26%: fetching escorts, the story's own sites) and so takes fewer contracts, at the same renown. The advisor's long road (`police.mjs --full`): rank D day 169, C 395, B 1029, level 60 day 1390, renown 111,055 at day 1500 (057: 131, 429, 934, 1271, 118,981); the Treasury's road reaches rank A with 242,522 (057: 260,057). Within a seed's luck by the 057 note (rank A moves a hundred days by seed), but the direction is a little slower: for the balance pass. Determinism 16 same (four new quest replays), continuity 20 guilds 30 days no breaks, scenetest clean (toll fights 49 to 60 s, nobody down), raids same and PASS, GO HERE works, UI audit no overlaps or clipped text, police --full 0 errors and one warning (a Grade VIII escort carried out before the work, a fair fail; the check now says so).
- **Fixed on the way:** the continuity and Treasury checks read a raid's day as hours from day 0 though days count from 1 (`dayNo`), so a town raided the day before a rebuilding began read as raided while being rebuilt; a picked dungeon that went before the Company set out was still called "your pick".
- **Open choices for the user (Round 10):** (1) captives and escorts go home from the Company's next town by the roads rather than the Company detouring to take them (recommend: as built); (2) an escort hurt before their work mends two days before the next try (recommend: two days); (3) town quests' short-lived quest dungeons have their own cap of three beside the seven transient dungeons (recommend: three); (4) a real relic is only ever recovered from the Cult's own hoard, a keepsake otherwise (recommend: as built); (5) no recruit from a rescue for now (recommend: a rescued kinsman of a town's guard or a sellsword may ask to join, later, once beds allow); (6) the quest dungeon's aim sits in the room on the way nearest the lair, so the lair is always after it (recommend: as built); (7) which story steps are quest dungeons: four lairs, two rescues, three escorts, one relic (recommend: as built; more with the balance pass); (8) the Company takes slightly fewer contracts (63 against 70 by day 60) for the fetching and the story's sites (recommend: accept; look again in the balance pass).
- **Shots:** `node tools/questshots58.cjs <dir> [port]`: lair-named-foe, captive-cage-picking, captive-freed-walking-out, escort-blessing, escort-reading, relic-recovered, realm-quest-pennant, quest-dungeon-sheet.

## iq-m5-059: the chasms as real holes (31 Oct, branch `work-pits59`)
The user's note on a screenshot of Hollowmere Deep (Grade VI, floor 1, a rope bridge over a chasm): "the depth pits look weird designed". The chasm cells were flat near-black diamonds with three bands of rock stepped down from their back edges, cell by cell, so each read as a black block (or a low dark box) cut into the floor; the bridge's planks lay over black.
- **What a hole is (`view/pitart.js`, the pixel-world-design rules).** A chasm (its band, its bridge's cells and a fallen bridge's) is one hole, baked once per shape: each pixel's line of sight is followed down the hole (an iso eye looking through floor point (c, r) sees, d pixels lower, the point (c - d/16, r - d/16)) until it leaves the hole and meets an inner face of a far side, so only the two back sides show their faces, the near sides only their lip, and cells of one chasm join with faces only on its true edges. The faces are the dungeon's dressed stone in coursed blocks for the first feet over raw rock in strata and ledges (rock all the way in mines, caves and dens, a little dressed in digs and gates), the north face in half light and the west face in shade, all darker than the floor above (lighter faces read as a rise), darkening in bands every 2 px into a cool haze, never a black block. The lip is irregular (smooth noise, edge stones set back unevenly, chipped notches): a worn edge catching the light on the floor at the back, a dark crevice under it, the near lip's underside in shadow; cracks run out into the floor with a lit edge beside them, loose stones and grit at the rim (each with its shaded foot and a shadow pixel). By the site and the weather (`pitLook`): a mine's timber header along the lip, roots hanging into dens, barrows, caves and woodland sites, rime on the lip in frost, wet streaks in rain and floods, and a flooded dungeon's chasm holding dark water some 21 px down with its waterline. The torchlight (view/lightcast.js) lights the upper faces only, since the deep is already dark.
- **What moves, each frame.** Motes drifting up in the dark and drips running down the back faces, each drawn only where no face stands nearer than it (the bake keeps a depth buffer), glints on the water.
- **The bridge (`drawBridgeSpan`).** One span instead of four cells: its shadow cast down the inner wall and into the dark; sills where it rests on each lip; stringers under the deck seen through the gaps; twelve planks (each with its thickness and lit edge) sagging to the middle, a few gone or skewed while the crossing is unsafe; posts anchored on the lip with their contact shadows, hand ropes sagging with suspenders to the deck (rope), a timber rail (planks), a mossy trunk (log), a slab with kerbs, its thickness and a crack (stone). The far rail goes down with the deck under everyone; the near posts and rail go into the depth order, in front of whoever is on the bridge. A fallen bridge leaves its posts on the lip with ropes and a few planks hanging down the inner wall, swaying.
- **Also:** the wall's contact shade on the floor no longer runs along a chasm's near edge (`pitAt` in `view/world.js`). `drawPit`/`drawBridge` are gone from `view/puzzleart.js` (one thing drawn one way). Spike traps are the only other traps and are not holes; no other floor hole exists (the raid's collapse trap seals a raider in with dust, the dais and gallery are raised).
- **View only.** Nothing in the sim, pathing or layouts changed; `node tools/determinism.mjs` same throughout.
- **Speed.** A chasm's bake is one canvas of about 10,000 to 33,000 pixels, about 15 to 20 ms once when its room is first seen (`globalThis.__IQ_PIT` times it); each frame then draws one image, a handful of motes and the bridge's few dozen paths. Frame time over 4 s at the bridge (402x874 at 3x, headless): at 0.64 a median 4.4 to 4.8 ms against 5.7 to 5.8 ms for iq-m5-058 (within the run-to-run noise); at 2x 3.6 against 3.6 ms.
- **Checks:** `police.mjs --full` 0 errors, 0 warnings (90 notes, 9 proposals); determinism 16 same; continuity 20 guilds 30 days no breaks; UI audit no overlaps or clipped text.
- **Shots:** `node tools/pitshots59.cjs <dir> [port] [prefix] [names]`: bridge-rest (0.64), bridge-2x, bridge-3x, chasm-run, chasm-fallen, chasm-flood, chasm-frost, chasm-crypt (before_ and after_ in the session's scratchpad `p59/`).
- **Open choices for the user:** (1) how far down the faces show before the dark (light gone by about 30 px, the chasm reads as bottomless; recommend as built); (2) a mine's timber header along the lip (recommend keep); (3) a flooded dungeon's chasm holding water (recommend keep); (4) spike traps stay spikes, not pits (recommend as built; a pit trap would be a new sim feature).

## iq-m5-060: the balance pass (31 Oct, branch `work-balance60`)
Next on the agreed order after quest dungeons. Measured first (the before numbers are origin/main at iq-m5-059, c03c039), then the smallest clear changes; rank thresholds untouched; gold never buys levels or renown past the caps. A casual real day is about 50 game days (the advisor's `CASUAL_DAYS_PER_REAL_DAY`).

- **What the measuring found.**
  1. *Grades.* Fresh at-level parties (`MON=1 node tools/gradetest.mjs 48`, one site a grade, no weather): Grades I to VIII won 47, 46, 35, 34, 39, 40, 40, 39 of 48 (98, 96, 73, 71, 81, 83, 83, 81%). As the game builds contracts (every site of the grade, weather, `node tools/losstest.mjs 60`): 100, 78, 62, 67, 77, 80, **32, 55%**: at Grades VII and VIII half the contracts ended with the Steward turning back at the lair door (31 and 20 of 60), because its read of the odds is the summary model's and the summary model was far too gloomy. Grade III's losses are the lieutenants, not the master: the party wears down against a lieutenant at a quarter of its health (`tools/losstest.mjs` says where each loss happens).
  2. *The summary model* (`MON=1 node tools/awaycal.mjs 24`, know 0): summary against real win rates by grade 88/100, 42/92, 25/50, 33/88, 25/83, 13/83, 0/38, 4/67%. Time away was losing most contracts a real run wins, and paying about half again the gold a real run finds.
  3. *The road* (`node tools/treasurybal.mjs 4500 500 <seed>`, four seeds, Arm): no seed reached rank S in 4,500 days (renown 361k to 444k), nor level 88. Rank A came on day 2,348 to 2,759, level 60 on 1,390 to 1,513 (the target is about 1,100).
  4. *Why the road was slow* (`node tools/roadlog.mjs`): (a) **the escort loop**: the Company fetched an escort for a quest dungeon, went to a feast or another contract instead, sent the escort home (`qdDepart`), and fetched them again three days later; on seed 5200 that was 1,634 hours in 250 days (Father Anselm for "The Quiet Bells", every three days from day 442 to 760, because the Quiet Bells were more than six levels below the Company and the Steward never took them); (b) **a lost raid's renown**: 3% of all renown, late in the road two months of progress (seed 6100 lost 18,000 renown in 250 days at rank A); (c) the summary model's lost contracts; (d) renown by grade^1.35 no longer paid for a road whose days had filled with places, quests and travel.
- **What changed.**
  1. **Grades I to IV re-tuned** (`GRADES[].bossF` in `sim/realm.js`): I .78 to 1.2, II .85 to .78, III .92 to .55, IV .95 to .74; V to VIII unchanged (the M1 at-level Grade VIII intent kept). Boss strength moves Grade III little (its lieutenants, over 96 runs: .55 78%, .48 76%, .42 77%), so .55 is where it sits.
  2. **The summary model refit** (`sim/away.js` `CAL`) on 1,957 guardians of real contracts as the game builds them (`MON=1 node tools/awayfit.mjs 10 <grades> -4,0,4`, always through the lair door, then `node tools/awayfit2.mjs`): new pass odds and slope, an offset by grade (`CAL.go`, then set against 60 real contracts a grade), a floor's time, finds and XP weight by grade (`CAL.grade`), and the site's master and the sprawl read on every floor as a real run applies them (`SPRAWL_BOSS` moved to `sim/realm.js`). Since the Steward's read at the lair door is the same function, real runs stop turning back from fights they would win.
  3. **A real run finds what time away pays** (`GRADES[].gold`, 1.2 to 1.65 by grade, on `run.gs`): the summary model paid half again what a real run found, and the economy's pace (the user, 28 Oct: gold at the pre-squad pace) was set on the summary; so time away keeps its gold and a watched contract now finds as much.
  4. **Renown by grade^1.62** (`RENOWN_TUNE` in `sim/realm.js`, was 1.35; rivals read the same table): a Grade II win pays a fifth more, Grade VI about 1.6 times, Grade VIII about 1.75 times. Tried 1.6, 1.7, 1.75 and 1.8 on two to four seeds; 1.62 puts rank S at about 75 real days.
  5. **A lost raid's renown capped** (`RAID_RENOWN_WINS` in `sim/vault.js`): still 3% of renown plus 2 × grade², but never more than eight wins' worth at the guild's grade (early on 3% is less, so nothing changes there).
  6. **The escort loop fixed** (`sim/company.js`): an escort with the Company sends it straight to the escort's dungeon (`escortWaiting`, before feasts and the Games; `questSite` takes it first), an escort is fetched only for a dungeon the Company will then take (`questReach`, `arcVisit(g, here, canTake)`), and a story's dungeon is taken even when the Company has outgrown it (a town quest's still within six levels either way). Seed 5200: one fetch in 900 days (was a fetch every three days).
  7. **The King's Lists open to every calling** (round 6: "every class in the Lists after the balance pass"; `sim/life.js` `lists`, a calling's tilt knight .8, ranger .5, mage .4, cleric .4): the heralds' odds never read the calling; `node tools/liststest.mjs 16 20,45,70,90`: every calling won 61% at odds of 66%, and every bout shown ended as the dice said.
  8. **Also:** a named master takes no article at the lair door ("Ashzul the Old Bear waits beyond", was "The Ashzul..."; `bossThe` in `sim/run.js`).
- **After.**

| Grade | I | II | III | IV | V | VI | VII | VIII |
|---|---|---|---|---|---|---|---|---|
| At-level wins, one site, 48 runs: before | 98% | 96% | 73% | 71% | 81% | 83% | 83% | 81% |
| after | 90% | 92% | 79% | 77% | 81% | 83% | 83% | 81% |
| As the game builds them, every site, weather, 60 runs: before | 100% | 78% | 62% | 67% | 77% | 80% | 32% | 55% |
| after | 95% | 87% | 78% | 82% | 77% | 80% | 78% | 88% (no door turn-backs) |
| Summary model against real (know 0): before | 88/100 | 42/92 | 25/50 | 33/88 | 25/83 | 13/83 | 0/38 | 4/67 |
| after (summary over 200, real over 24–60) | 93/96 | 83/88 | 79/73 | 83/88 | 85/83 | 85/83 | 76/70 | 93/95 |

With the bosses known (know 1, 24 contracts): Grades I, III, V, VIII summary/real 100/100, 100/96, 96/92, 92/92. Time, gold, finds and XP weight within a few per cent a grade (e.g. Grade V 22.3 against 22.2 min, 3,613 against 3,498 gold, 22.0 against 21.6 finds; Grade VIII 29.6 against 30.1 min). Quest dungeons (`qdSummary`) unchanged; `node tools/questtest.mjs 6` as in iq-m5-058 within a contract or two.

| The road (game days; real days at 50 a day), Arm | Target | Before (4100, 5200, 6100, 7300) | After (same seeds) |
|---|---|---|---|
| Level 20 | ≈ 3 real days | 188, 149, 124, 152 (3.1) | 189, 135, 133, 144 (3.0) |
| Level 40 | ≈ 10 | 527, 504, 524, 508 (10.3) | 519, 486, 470, 444 (9.6) |
| Rank B | | 1,029, 1,112, 1,144, 1,163 (22.2) | 790, 790, 819, 749 (15.7) |
| Level 60 | ≈ 22 | 1,390, 1,414, 1,488, 1,513 (29.0) | 1,138, 1,098, 1,157, 1,112 (22.5) |
| Rank A | | 2,348, 2,387, 2,759, 2,398 (49.5) | 1,864, 1,778, 1,856, 1,782 (36.4) |
| Rank S | ≈ 80 | never (renown 361k to 444k at day 4,500) | 3,896, 3,751, 3,869, 3,718 (76.2) |
| Level 88 (the Crypt) | ≈ 85 | never (top level 79 to 83) | 4,140, 4,000, 4,106, 4,015 (81.3) |

Under Build (seed 4100): rank S on day 3,996, level 88 on 4,242 (Arm 3,896 and 4,140). `node tools/balance.mjs 6 60`: day 60 Company level 11.5 (10.9), renown 876 (714), gold 2,399 (2,292), heroes 7.3 (7.5), room tiers 11.5 (11.3).

- **Gold and sinks.** Before rank S the books balance on every seed (Arm, a game day at day 1,000: in about 2,100, out the same; at day 2,500 about 4,400 each way; before the pass about 1,100 and 2,600, the guild then a grade behind). Once rank S opens Grades VII and VIII income doubles and the Arm Purse's sinks (the forge, commissions, wishes, squires) fall behind: the coffers reach 1.8M to 2.7M by day 4,500 (before the pass, still at rank A, 3k to 50k). Under Build the coffers grow from rank A as before the pass (iq-m5-059 seed 4100: 122k at day 2,500, 320k at 3,000; now 409k and 587k at days 2,500 and 3,500). Save keeps what it earns by design. Gold never buys levels or renown past the caps (the Treasury's guardrails unchanged).
- **Raids.** `node tools/raidtest.mjs` PASS on both bands (fresh 0.36 raids a week; a guarded tier-2 vault 0 of 8 lost), `raiddet` same. Late in the road a lost raid now costs at most a week of renown.
- **Contracts by day 60** (open item from iq-m5-058): `node tools/balance.mjs 6 60` counts the squads' contracts too; the Company's own were 50.5 a guild before and 50.3 after, so the early weeks are as before; the real cost of quest dungeons came later, in the escort loop, now fixed (by day 60 the count reads 60 against 63, the squads' share).
- **Checks:** `police.mjs --full` 0 errors, 0 warnings (90 notes, 8 proposals; the advisor's long road on seed 4100: rank D day 133, C 349, B 790, level 60 day 1,138, renown 150,668 at day 1,500, was 111,055; the Treasury's road at days 2,100 to 2,600 takes 107% of what would be banked, coffers 27k: no runaway), determinism 16 same, continuity 20 guilds 30 days no breaks, `MON=1 gradetest 48` above, plain `gradetest 24` 24, 23, 20, 21, 23, 22, 22, 22 (iq-m5-058: 23, 22, 17, 18, 23, 22, 22, 22), `scenetest 4 3,15,40,80` clean, `raiddet` same, `raidtest` PASS both bands, GO HERE works, UI audit no overlaps or clipped text, `hunttest` 77% won (lost about 1 in 4.4; the same before the pass), `questtest 6` within a contract or two of iq-m5-058, `liststest 16` every calling 61% at odds of 66%.
- **Open choices for the user (Round 11).** (1) Where the road lands: rank S at about 76 real days, the Crypt's level at about 81, the end game's other marks after (recommend: keep; a slower renown curve would push level 60 past 22 days). (2) Gold after rank S piles to about 2M by day 4,500 under Arm, and under Build from rank A (recommend: leave it for M6's planned sinks, R1 fortifications, R2 ransom and insurance, R3 the war chest; the alternative is the Steward acting twice a day once the coffers hold ten times the reserve). (3) Grades I and II at about 90%: a gentle start that can still go wrong (recommend: keep). (4) A lost raid's renown capped at eight wins' worth at the guild's grade (recommend: keep). (5) A story's dungeon the Company has outgrown is still taken by the Steward; town quests keep the six-level band (recommend: keep). (6) Clerics in the Lists win as often as any calling but their bouts run about twice as long (95 s against 35 to 58 s): a quicker finish for a cleric's bout (recommend: later, with places as scenes). (7) Watched contracts find 1.2 to 1.65 times the gold by grade, so watching pays what time away pays (recommend: keep).
- **Page for the user:** `scratchpad/p60/balance.html` (before and after per grade, the road in real days, gold, the open choices).
## iq-m5-061: the rock between the rooms (31 Oct, branch `work-rock61`)
The user's follow-up after iq-m5-059: give the gaps between a dungeon's rooms a rock look, so they read as solid rock rather than flat black ("if it makes it look better and realistic").
- **What it is (`view/rockart.js`, the pixel-world-design rules).** Under everything in a dungeon (not the hall, towns, camps, road scenes or the deep seam's gallery) lies the bedrock the rooms are cut into, seen from above at the height of the walls' tops so it meets their capstones. Its texture is baked once per look and laid as one pattern fill: the rock broken into plates on a 16 x 8 px cellular lattice (squashed as the iso eye sees the ground), plates fused into larger masses, a crack only between some of them, each crack's edge lit toward the light and shaded on the far side, a slow lumpiness over the whole in four bands, loose scree (a lit top, a shaded foot); a fleck of ore in mines, a cold glint in caves, moss in dens. By the site's kind (`rockLook`): a crypt's, barrow's, tower's or abbey's cool grey, a mine's brown-grey, a cave's damp brown, a den's earth, a gate's dark basalt, a dig's sandy stone; with a touch of the country (moss in the marsh, warmth in the ash, cold in the peaks). Every tone is darker than the floors.
- **Where it shows.** A small mask, a texel a cell, smoothed: full within a cell and a half of any explored cell, fading out by about seven (so it never competes with the rooms, and the edge of the view stays dark as before), a slow unevenness so the 16-cell repeat never shows, and a soft shadow where it meets the walls of rooms seen. It is made from the explored cells alone: an unseen room lies under the same rock until the party finds it, so nothing is given away. The dungeon's darkness and torchlight fall on it as on everything, so only rock by a lit wall catches any light.
- **View only.** The sim is untouched; determinism same throughout.
- **Speed.** The texture (512 x 256 px) is baked a few milliseconds a frame (`ROCK.budget` 4 ms; about 40 to 80 ms in all, once per look in a session, kept across floors), the rock simply not drawn till it is ready; the mask is remade when the explored cells change (about 0.6 ms, the first time on a floor 5 to 25 ms with its unevenness). Each frame: one pattern fill and one small image scaled over it, 0.1 to 0.5 ms. Frame medians at Hollowmere (402 x 874 at 3x, headless, 4 s each, off then on twice): at 0.64, 6.2 and 4.7 ms off against 4.5 and 5.5 ms on; at 1.28, 5.3 and 4.3 off against 3.4 and 4.7 on (within the run-to-run noise).
- **The judgement.** Side by side from the same frame, the rooms read as cut into the rock rather than floating in a void; the rock stays dark and quiet at the resting zoom, and its cracks show only where a torch is near. The first try (smooth lumps and strata) read as smoke and the second (plates of one size) as paving; the plates fused into masses with cracks between only some of them read as rock.
- **Checks:** `police.mjs --full` 0 errors, 0 warnings (90 notes, 9 proposals); determinism 16 same; continuity 20 guilds 30 days no breaks; UI audit no overlaps or clipped text.
- **Shots:** `node tools/rockshots61.cjs <dir> [port]` takes each view twice from the same frame (before_ with `ROCK.on` false, after_): hollowmere-rest (0.64), hollowmere-2x, mine-emberdeep, crypt-orra, cave (Palewatch's floors with a cave's look), gate-tallow.
- **Open choices for the user:** (1) how far the rock reaches past what has been seen (full within 1.5 cells, gone by 7; recommend as built); (2) how bright (every tone darker than the floors; recommend as built, or a touch darker if it competes on a phone in daylight).

## Next (agreed with the user, 27 Oct)
1. **Feel (iq-m5-011):** done (above).
2. **The Company (iq-m5-012):** done (above).
3. **Skills and skill books (iq-m5-015):** done (above).
4. **The bigger world (iq-m5-016, the user's order, 27 Oct):** more main cities, new places appearing over time, a
   much larger map (Witcher 3-sized and more), every place richly detailed with NPCs and other guilds.
5. **The balance harness** over 60 days, with the Company, squads and gold sinks (squad Bestiary share, pace).
6. **M6 (decided 28 Oct):** raiding rival halls (their relics are the prize), and giant bosses: after a cleared
   dungeon a massive boss may wait in the next room, and the player decides whether the Company takes it on alone, calls
   guild squads as backup, or enlists other guilds; world bosses appear at random on the map. The monster builder makes
   them unique (right size and scale, their own skills), never just a bigger regular monster; arenas grow to fit.
7. **After the end game** (later, after M6): a new realm at a higher tier (the old Company become Legends), endless
   Ascension ranks after level 100, and Dynasty (heroes age and retire; heirs inherit). End-game prerequisites to
   define: rank S, every site and the Crypt's Deathmark cleared, every Bestiary chapter, the Cult broken, every house
   Sworn, a Company hero at level 100.

**The Company's journey and the world (the user's note, 27 Oct):** the player guides the Company's journey and
nothing else. When the Company is outside a dungeon at login, the player can choose where it goes next; everything
that happens at each place is autonomous. It is a live adventure the player pops into and watches from time to time.
Every town and location the Company visits must be designed in rich, expansive detail, with NPCs and other guilds
where they fit. Besides plentiful main cities, new places appear from time to time, so the places and the people in
them stay fresh as the game goes on. The scale to aim for: a Witcher 3-sized map, and more. This shapes iq-m5-012
(journey control) and the world and lushness work that follows.
