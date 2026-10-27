# Ironquill M5 Living World: spec (approved 27 Oct 2026, with the user's changes)

From the roadmap: rival guilds that behave like real players, the guild board, the treasure room and guards, defending against raids, the monster builder, crafting and balance testing. Faction threats and noble houses moved here from M4. Raid rules already decided in the plan are kept as written. Numbers marked *(tune)* are starting values.

## 1. Rival guilds (simulated players)
- **No fixed number:** the population rises and falls as it would in a real realm, under a soft limit set by how much work there is.
  - New guilds form more often when contracts go unclaimed and the Cult threat is high.
  - Guilds collapse when they have lost most of their heroes, run out of gold for wages, or are raided into ruin. Weak guilds sometimes merge into a stronger one.
  - The count is expected to settle at about 25–70 and drift over weeks *(tune)*.
- **Each rival has:**
  - a name, a banner (colours and charge), a leader with a personality, and a home town on the map;
  - a play style: **raider**, **trader**, **careful builder** or **glory hunter**;
  - a roster of real heroes (levels, gear power, boss knowledge) that grows and shrinks.
- **The same rules as the player:**
  - Each rival climbs levels, grades and ranks with the same curves, and takes contracts through the same summary model as time away.
  - They clear, fail, lose heroes in Deathmark battles and recruit replacements.
  - Some rise; some collapse and disband. New guilds form to keep the count near 40.
- **Online hours:** each rival has a timezone-like schedule (evenings busy, nights quiet). Their halls are weaker while they are offline.
- **They appear in the world:**
  - their parties walk the realm roads (these replace the cosmetic parties);
  - **each site is a region with 3–6 entrances**, each its own seeded dungeon with its own record (quiet, grown, "recently cleared by Blackhorn");
  - rivals take entrances the way the guild does, so the parties rarely collide;
  - the guild's party meets a rival party inside only when both took the same entrance, or rarely on a shared lower floor. Then the rival helps with a boss and splits the loot, races for the vault, or needs rescuing.
- **Memory and relations:** each rival keeps a standing with the guild from −100 to +100: nemesis, rival, neutral, friendly, ally.
  - Raids, rescues, trades and board talk move it.
  - Allies may join a boss fight; nemeses raid more often.
- **Leaderboards:** guild rank, deepest grade cleared, fastest boss kill and renown, with the player ranked among the 40.

## 2. The guild board (rival chatter) and the Realm Feed
- **The town's guild board** gains a chat wall where rivals post the way players write: short lowercase lines, slang, the odd typo, trash talk, trade offers and calls for help ("anyone got a cleric lv40+ for gallows hill tonight").
- **Posts come from what really happened** (a clear, a death, a rare drop, a raid) through the conversation engine's chat register, so they are seeded and never repeat word for word.
- **The Realm Feed** mixes rival deeds with the guild's own ("Blackhorn slew the Ash Warden").
- **Requests:** now and then a rival asks the guild for something, such as joining a raid, lending a hero for a day, or trading an item. Ignored, the Charter decides when the timer runs out.

## 3. Treasure room, guards and being raided
- **The Vault room becomes the treasure room.** The five levels from the plan (Strongroom, Vault, Warded vault, Labyrinth, Deep vault) are its tiers.
  - Each level holds 20/40/60/80/100 items and a gold reserve, with 2 lock slots per level.
- **Guard duty:**
  - a new hero duty, paid per shift (gold per in-game day, scaling with level), with a little XP;
  - Vigilant guards spot raiders sooner, Greedy guards may skim gold (shown in the ledger), Loyal guards never leave the post;
  - shifts rotate, so the guards are not always the same heroes.
- **Defence rating:** guard strength and acumen, plus the traps, doors and layout of the vault level.
- **Raids on the hall:**
  - Raider and nemesis rivals choose targets in their power band.
  - Scouts are seen near the hall a day before.
  - The raid plays out live on the hall map with the same combat engine: guards against 3–6 raiders.
- **A failed defence** (the plan's rules):
  - 15–35% of unlocked vault gold and 2–5 unlocked items are lost, best first;
  - fallen guards are out for days;
  - a trophy and some renown are lost;
  - there are 3 days to recover stolen items with a revenge raid (the raid itself is M6);
  - then 2 days of protection.
- **A won defence:** renown, the raiders' dropped gear, and the rival's standing falls further.

## 4. Monster builder
- **Open-ended:** a dungeon has no fixed list of foe types. Every floor draws its foes from the whole parts pool, steered by an encounter director that avoids repeating recent fights. The biome sets the look and the families that suit it, never a closed list.
- **Families for the crypt biome:** undead (skeletons, ghouls), cultists, grave beasts. The other biomes arrive with their acts in M6.
- **The layers from the plan:**
  - **body:** biped, quadruped, crawler, swarm;
  - **role:** brute, skirmisher, archer, caster, healer, summoner;
  - **element:** physical, fire, frost, poison, shadow;
  - **rank:** normal, elite, champion;
  - **elite affixes:** Vampiric, Splitting, Frenzied, Shielded, Volatile, Blinking, Commander.
- **Each role has its own AI**, built on the current foe AI. Each elite affix is a rule-bending twist with a visible effect.
- **Named monsters remember:** a champion that downs a hero may survive, take a title ("Grakka the Hero-Breaker") and turn up again, stronger, until the guild settles the score. The settling gives a trophy and renown.
- **An encounter director** steers away from repeats of the last few contracts.
- **A Bestiary** fills in with every new combination, and gives a small permanent bonus per family completed.

## 5. Crafting at the forge
- **Salvage materials become crafting materials.** Scrap, dust, essence and shards already exist.
- **Recipes by forge tier:**
  - **reforge:** reroll one affix;
  - **temper:** +5% item power, up to the level cap;
  - **socket:** add a gem slot; gems drop from Grade III and up;
  - **forge a piece:** a chosen slot at the guild's level, with a rarity chance by tier.
- **The Steward crafts by the Purse dial,** and the player can queue a craft by hand.
- **Crafting takes in-game hours** with a smith at the forge (a hero on build duty or a hired smith).

## 6. Faction threat and noble houses (moved from M4)
- **The Ashen Cult** has a threat meter from 0 to 100 that rises over time and with Grade III+ sites left uncleared, and falls with clears and urgent notices answered.
  - At 40 it raids roads: more ambushes.
  - At 70 it raises Greywater's prices by 20%.
  - At 100 it assaults the hall: a raid defence with cultists.
- **Three noble houses** (one per region band) each keep a reputation with the guild. It unlocks patron contracts (better pay, specific targets) and one perk each:
  - cheaper recruits;
  - a free coach;
  - a vault ward.

## 7. Balance testing
- **A headless harness** plays the whole realm (the guild plus 40 rivals) for 60 simulated days.
- **It reports:**
  - the player's place on the leaderboards over time;
  - raid frequency and loss rates;
  - gold sources and sinks;
  - how often named monsters return.
- **Pass bands:**
  - a raid on a fresh guild no more than once a week of play;
  - a failed defence no more than 1 in 3 with a guarded tier-2 vault;
  - the player ranks in the top third by day 30 under a Steady Charter.

## Build order proposed
1. Rivals and the realm simulation, with their parties on the map, the leaderboards and the Realm Feed.
2. The guild board chat and requests.
3. The treasure room, guard duty and raid defence.
4. The monster builder and named monsters.
5. Crafting.
6. Faction threat and noble houses.
7. The balance harness, run throughout.

The art for rival banners, new monsters and the raid scenes is functional at first, and gets the full detail in the end-stage realism pass.
