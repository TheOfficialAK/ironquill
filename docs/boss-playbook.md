# Ironquill boss playbook

How Ironquill bosses are built so that better gear helps but never guarantees a win. The party has to read the fight and use the right ability at the right moment. These are rules for every boss we add, then the three M1 bosses written against them.

## What the market does, and what we take from it

| Pattern | Where it comes from | What it tests | Ironquill rule |
|---|---|---|---|
| Every big hit is telegraphed, with a window to answer it | General boss design practice ("every attack must be telegraphed... a window to respond") | Reading and reacting | Every heavy hit marks the ground or shows a cast bar before it lands |
| Mechanic damage as a share of max health | MMO affix and raid design. A 9-year-old FFXIV dungeon still kills over-geared groups that ignore its adds and HP thresholds | Execution, not stats | Telegraphed hits, cages, rot and ash deal % of max HP. Armour and gear do not reduce them; only the cleric's Ward does |
| Phase gates at HP thresholds | FFXIV-style HP thresholds; Halicarnassus punishes overdamaging before the adds are handled | Not skipping a phase with burst | The Warden turns immune at 70% and 40%. Damage past the gate is lost, and its guard must be cleared |
| Punish attacking at the wrong time | Slay the Spire's Guardian (Sharp Hide thorns in Defensive Mode) | Holding fire, timing damage | The Sentinel's Bulwark reflects 6% max HP per hit and halves damage taken. Heroes who read it stop attacking |
| A boss that asks for specific answers | Darkest Dungeon (Necromancer Apprentice summons, the Hag's pot, the Siren's charm) | Composition and target priority | Each boss has a counter-ability: interrupts, back-row reach, cage-breaking, cleanse |
| Soft enrage | WoW (Gruul gains damage every 30 s; Vaelastrasz drains healers) | Overall pace (the one place gear matters most) | Bosses gain +12% damage every 20 s after their enrage time |
| What we avoid: power creep that deletes the fight | Diablo 4's Uber Lilith killed in seconds by a billion-damage build | — | Boss health, damage and summoned adds scale with the party's gear, and phase gates cap burst |

## How heroes read a fight (AI engine v2)

No dice decide whether a hero thinks. Skill shows up as better decisions, and mistakes come from overload, not bad luck.

- **Acumen** (per hero, 0–1) sets two things. Gear never raises it.
  - **Span:** how many threats a hero can track at once. Green (0.4) tracks 1, average (0.6–0.78) tracks 2, sharp (0.92) tracks 3.
  - **Read speed:** how quickly a threat is understood once the hero is paying attention to it.
  - M1 values: Brann 0.74, Wren 0.78, Odrin 0.60, Sefa (now Brynja) 0.70. Growth from fights adds up to +0.15.
- **Attention:** every tick each hero ranks what is happening (marked ground they stand in, casts, cages, adds, rot, their own target) by how much it matters to them, and only the top few get attention. Inexperienced heroes spend part of their span on their own target (tunnel vision).
- **Lessons** (per hero, per boss move, 0–3): learned by being hit by a move (+1) or seeing it land nearby (+⅓). A move never seen before takes 2.2× as long to read, and a mastered one 0.7×. Lessons persist between contracts. A recruit knows nothing, so losing a veteran costs their lessons.
- **What lessons unlock** besides faster reading:
  - a knight who knows the slam steps out as the wind-up starts;
  - back-liners keep clear of a coming slam or stomp and of rotting allies;
  - adds are cleared sooner;
  - a hero marked by Death Bolt drinks a potion before it lands;
  - the cleric wards the marked hero when nobody can interrupt;
  - knowing the Warden can be broken makes the knight save Bash and the mage save Emberlance for that moment.
- **What stays random:** maps, loot, damage spread, crits and blocks, which back-liner the boss targets, and the d20 rolls below.
- **Gear:** boss health, damage and summoned adds scale fully with the party's whole kit (power, affixes and unique powers), and heals scale with health. Better gear makes fights faster, not easier to survive.

## Dice on top (D&D style)

Skill decides what a hero tries; a d20 decides how it lands. The bonus is from acumen (−1 green, +2 average, +4 sharp), plus what the hero has learned of that boss move (+0 to +3), plus gear (at most +3, or more with a unique power). A natural 20 always succeeds and a natural 1 always fails. Every roll shows above the hero.

- **Saving throws:** a hero caught by a mechanic rolls to dive clear and take half damage. The difficulty is 17 for big telegraphed hits, Death Bolt and the bone cage, 15 for smaller marks and 12 for spike traps.
- **Perception checks:** a hero passing a hidden spike trap or a hidden cache rolls once to notice it. The difficulty is 13 (traps) or 14 (caches), plus the floor number. Rangers get +3 for traps and +2 for caches. A spotted trap is walked around. A spotted cache becomes a strongbox under a loose flagstone, worth searching.

## Hero abilities that answer mechanics

| Hero | Ability | Answers | Without the know-how |
|---|---|---|---|
| Knight | Shield Bash (12 s) | Interrupts a channel up close | A knight who doesn't know the boss has a cast worth cutting spends it on whatever is in front of him |
| Ranger | Pinning Shot (16 s) | Interrupts from range, and quickly spots cages | — |
| Mage | Emberlance (14 s, 3.2× burst) | Lands in a stagger window for +60% | A mage who doesn't know the Warden can be broken fires it the moment it is ready |
| Cleric | Ward (18 s) | Shields the party for 22% of max HP before a telegraphed hit | Late or missed if she doesn't read the cast |
| Cleric | Cleanse (7 s) | Removes Grave Rot before it spreads | — |
| Everyone | Dodge | Step out of marked ground, then hold position just outside | Missed when the hero is tracking too much, or read too late on a first meeting |

## The M1 bosses

### Floor 1: The Gravecaller (lieutenant)
A hooded necromancer that keeps its distance.
- **Call the Dead:** raises 3 servants (4 in phase 2). They grow with the party's gear, as the Gravecaller does. While 2 or more stand, it takes half damage.
- **Death Bolt:** a 2.5 s interruptible channel that hits one back-liner for 70% of max HP. Interrupt it with Bash or Pinning Shot.
- **Feast:** with 3 or more servants up, it eats one to heal 10%. Clear the adds.
- **Grasping Dead (phase 2):** marks a circle under every hero (1.3 s, 45%). Everyone has to move.
- **Enrage:** after 110 s.

### Floor 2: The Ashen Sentinel (lieutenant)
An armoured tank with a tower shield.
- **Ash Sweep:** a line toward its target (1.1 s, 55% of max HP). Dodge sideways.
- **Ash Charge:** a line at the farthest hero beyond 3 tiles (1.1 s, 45%).
- **Ember Brand:** marks a back-liner for 4 s. When it bursts, everyone near them takes 65% and the marked hero 20%. Spread out.
- **Bulwark:** each time it loses a fifth of its health, it raises spikes for 6 s. Every hit reflects 6% of the attacker's max HP. Hold fire.
- **Ember Stomp (phase 2):** a circle (1.3 s, 70%) that leaves burning ash. Leave and stay out.
- **Enrage:** after 95 s.

### Floor 3: The Bone Warden (Deathmark)
A skeleton king. Anyone who falls here is lost for good.
- **Grave Slam:** a circle around it (1.3 s, 70% of max HP), every 9 s (7.5 s in phase 3). Ward and dodge. In phase 3 it leaves ash.
- **Bone Prison:** cages a non-tank hero. Break the cage in 8 s or the hero takes 50%.
- **Ashen Ward (phase 2+):** a 3 s channel. Interrupted, the Warden staggers for 5 s and takes +60% damage (the Emberlance window). If it completes, the Warden gains a 15% shield and hits harder.
- **Grave Rot (phase 2+):** 4% per second on two heroes for 8 s, then spreads to anyone close. Cleanse it.
- **Bone shell at 70% and 40%:** immune, calls 4 guards. Kill them, or after 20 s it absorbs the survivors and heals 5% each.
- **Enrage:** after 150 s.

## Tuning targets and current results
Measured with `node tools/bossfight.mjs 40`: 40 seeds per row, each fight staged in isolation with starter gear at Grade VIII. "Learned" first fights the boss twice on other seeds and keeps the heroes' lessons.

| Party | Target | Gravecaller (F1) | Sentinel (F2) | Bone Warden (F3) |
|---|---|---|---|---|
| First meeting (acumen 0.6–0.78) | 30–50% | 40% | 55% | 35% |
| Learned (3rd try) | 75–90% | 88% | 83% | 78% |
| Green (acumen 0.40) | 0–30% | 15% | 5% | 10% |
| Green + gear +80% | 0–35% | 10% | 3% | 18% |
| Sharp (acumen 0.92), first meeting | 55–80% | 90% | 85% | 78% |
| Gear +80%, first meeting | 30–65% | 35% | 30% | 60% |

Gear check (`node tools/vetkit.mjs 8 4 5`): the same staged fights with gear from four contracts of play (lessons wiped) versus starter gear.

| Boss | Starter gear | Veteran gear |
|---|---|---|
| Gravecaller | 40% | 58% |
| Sentinel | 55% | 55% |
| Bone Warden | 35% | 68% |

Bosses scale to the party's offence (health) and defence (blow weight) measured from power, affixes and unique powers, rechecked when the fight starts. Better gear helps somewhat but still loses about a third of Warden fights.

These include saving throws, M2 gear and per-boss tuning (`TUNE` in `src/sim/run.js`). `node tools/tune.mjs <boss> 20 '{"hp":1.1}'` tries a setting quickly.

Full contracts (`node tools/campaign.mjs 30 6`), with the guild keeping gear and lessons between contracts:
- A fresh guild clears the whole Crypt about 1 time in 4 (27%). Most losses come on floor 1.
- A guild that keeps going climbs to about 60–70% by its second or third contract and stays there. It never reaches a sure thing.

How to read it:
- Results follow the party's knowledge and sharpness, not dice. Learning a boss lifts the win rate by 30–40 points.
- Gear shortens fights but doesn't change survival: a green party in +80% gear still loses.
- Sharp heroes win most first meetings because they read unfamiliar moves fast enough.

## Rules for every future boss
1. At least two mechanics that deal % of max HP, each with a telegraph and a counter.
2. At least one mechanic that needs a specific ability (interrupt, cleanse, reach, burst window), so party composition matters.
3. At least one moment where doing more damage is wrong (gate, bulwark, overkill threshold).
4. A soft enrage, so a party far below the expected power still loses.
5. Test it with `node tools/bossfight.mjs`; every row should land in its target band. Use `tools/mindlog.mjs` and `tools/dmglog.mjs` to see which mechanics land and where damage comes from.
6. Every telegraph must be short enough that an average hero meeting it for the first time is often caught, and long enough that one who knows it gets out.

## Sources
- [What makes a good boss fight](https://choostgames.com/blog/what-makes-a-good-boss-fight/) (telegraphs, response windows, phases)
- [Enrage timers, hard and soft](https://warcraft.wiki.gg/wiki/Enrage_timer) (Warcraft Wiki)
- [The Guardian](https://slaythespire.wiki.gg/wiki/Guardian) (Slay the Spire Wiki: mode shift and thorns)
- [Darkest Dungeon boss guide](https://www.gameskinny.com/tips/darkest-dungeon-boss-guide/) (mechanic-specific counters)
- [FFXIV dungeon kills over-geared players](https://mein-mmo.de/en/page/1381/?term=lali) (adds and HP thresholds)
- [Uber Lilith killed in seconds](https://www.weareplaystation.fr/communautes/diablo-iv/astuces/wiki/diablo-4-ce-build-inflige-1-milliard-de-degats-uber-lilith-meurt-en-quelques-secondes) (the power-creep failure we design against)
