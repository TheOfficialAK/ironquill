# Ironquill — Design Plan

_Exported from the Docs artifact https://claude.ai/artifact/EmYTzvqpyg3ibCcFkAPqQr on 27 Oct 2026 (rev 82, with the 27 Oct M4 and world-design decisions; later revisions add the 28 Oct decisions, up to rev 111 with the 30 Oct decisions). The artifact is the live version._

2026-10-24 · @Alastair

## Vision and pillars

Ironquill is an open-ended guild management sim: you never swing a sword, you run the guild that does. You recruit and keep heroes, take contracts, kit parties out, and watch them fight through procedurally generated dungeons in real time. The loot they drag home feeds an economy, a guild hall and a realm that keeps changing whether you act or not.

The game is played on a phone as an installable PWA. It runs offline and keeps simulating while you're away.

**Five pillars**

1. **Heroes are people, not units.** Traits, moods, bonds, grudges, wages and ambitions decide how they fight and whether they stay. Losing one should hurt.
2. **The guild runs itself.** A Steward runs everything: contracts, parties, gear, wages, recruiting and building. You shape it through the guild's Charter and Edicts, answer the odd request if you feel like it, and can leave for days. Nothing ever pauses to wait for you.
3. **Every dungeon is new.** Floors are generated from a seed: room graph, traps, locks and keys, secrets, bosses. No two runs share a layout.
4. **Loot is the currency of everything.** Items roll rarity, power and affixes. Each drop is a choice: equip it, sell it, salvage it, or hold it for a hero who doesn't exist yet.
5. **The realm moves without you.** Threats grow, rival guilds compete for contracts and poach your people, markets shift and seasons turn. There is no end screen, only the next problem.

## Art direction

Every screen in Ironquill uses the reference's look: a warm, chunky top-down 3/4 view with thick stone, dark-brown outlines, pools of torchlight and loot that glows by rarity. The guild hall, town, world map and dungeons all share that one camera, so the side-on cutaway hall from the concepts is retired.

The reference is painted HD art. I'll rebuild it as hand-authored HD pixel art drawn in code, matching its camera, palette, outlines, lighting and props. The finest painterly texture will be a little simpler, which is why a style test (milestone M0) comes before any game code.

### What the reference does, and the rule we take from it

| Element | In the reference | Ironquill rule |
|---|---|---|
| Camera | Top-down 3/4. Walls are thick blocks: you see the cap and the front face | One camera for every scene: hall, town, dungeon, world map |
| Scale | About 10 tiles across the frame | 64×64 px tiles shown at 48 px, so 8 tiles across a phone screen |
| Walls | Brown stone, rounded brick caps, mortar lines, candle pillars | Autotiled wall set (47 shapes) per biome, pillars every few tiles |
| Floors | Cream flagstones, cracks, wear | 8 floor variants plus crack, moss and blood decals |
| Outlines | Dark-brown line on every object, never pure black | 1 px outline taken from the object's darkest tone |
| Shading | 3–4 tones per material, light from top left | Fixed 4-step ramps per material, soft shadow where wall meets floor |
| Light | Candles and torches throw warm pools, the void is black | Real-time light layer with flicker, darkness outside light radius |
| Loot | Gold beam for the best items, magenta for epic | Every drop glows and casts a beam in its rarity colour |
| Characters | Chibi, about 1 tile tall, big heads, health bar overhead | 2.5-head proportions, green bars for heroes, red for enemies |
| Traps | Spikes, swinging axes, boulders on stairs, all visible | Traps are always drawn, so smart routing and scouting matter |
| Props | Banners with emblem, portcullis, arches, crates, statue alcoves, key on a pedestal | Prop library per biome; the guild's own emblem goes on its banners |
| UI | Navy panels, ornate gold frames, rarity-coloured names, icon per stat line | Same frame style for every panel, tooltip and button |

### Palette

| Role | Colours |
|---|---|
| Void | #07060c |
| Stone wall, dark to cap | #3b2318 · #5a3624 · #7d4e34 · #a26a48 |
| Flagstone floor | #8d8370 · #b8ad93 · #ded3b8 |
| Torchlight | #e07a2c · #ffd36a · #fff1a8 |
| Banners | Navy #1e2a5a with gold #e8b04a |
| UI panel and frame | Panel #141428, frame #c9a227 |

### Rarity tiers

| Tier | Colour | Glow and beam |
|---|---|---|
| Common | Grey #b8b0cc | None |
| Fine | Green #5bb04a | Faint glow |
| Rare | Blue #4a8ee0 | Glow |
| Epic | Magenta #c040e0 | Glow and short beam |
| Legendary | Orange #f29e4a | Glow and tall beam |
| Ancestral | Gold #ffd36a | Tall beam, sparkles, unique icon |

### How the art gets made

- **Authored in code, baked to atlases.** Every tile, prop and sprite is defined in code, then baked to PNG atlases at build time. The app ships about 1–2 MB of art and works fully offline.
- **Six biomes, one tileset grammar.** Crypt (the reference), Sunken Sewer, Deep Mines, Elven Ruins, Ashen Forge and Frost Vault reuse the same wall and floor shapes with their own palette and props.
- **Modular heroes.** Body, head, hair, armour and weapon layers with palette swaps give thousands of distinct heroes. Equipped gear shows on the sprite, so a hero who finds the Radiant Blade carries it.
- **Animation.** Characters and monsters are built from separate parts (head, torso, arms, weapon) that move and ease independently, so motion is smooth rather than flipbook-choppy. See Finish and motion below.
- **Item icons.** A framed 64×64 icon per base item, tinted by rarity, with hand-made icons for Legendary and Ancestral uniques.
- **Type.** Cinzel for titles and item names, Alegreya Sans for body text and stats, both bundled offline.

### Finish and motion

The concept images so far were quick drafts with noisy dithering and jagged edges. Final art keeps the same chunky, outlined, torch-lit style but with a clean, polished finish, and nothing on screen ever snaps.

**Clean edges**

- **Twice the pixel density:** tiles are drawn at 64×64 and heroes at about 48×64, then shown at three-quarter size (48 px a tile) on a phone. Pixels are small enough to read as crisp illustration, still in the reference style.
- **No dithering on sprites or tiles.** Shading uses smooth 4–6 step colour ramps. Soft gradients live only in the separate light layer, so torch glow is smooth while shapes stay sharp.
- **Line rules:** consistent slopes, no stair-step jaggies, no stray single pixels, outlines that lighten on the lit side, and one softening tone on curved silhouettes.
- **Automatic checks:** every asset is scanned for stray pixels, banding and broken outlines before it ships.

**Smooth motion**

- **60 fps drawing over a 20-tick simulation.** Every position, health bar and number is interpolated between ticks, so nothing teleports or jumps.
- **Part-based animation:** limbs, weapons and capes rotate and ease independently, with breathing idles, follow-through on swings, squash and stretch on hits, and blended transitions between walk, attack and cast.
- **Camera and UI:** the camera glides and zooms with easing, panels slide and fade in 200–300 ms, lists animate when they reorder, and counters roll rather than jump.
- **Reduce Motion** setting for anyone who wants less.

**Every skill is visible**

A skill can't exist in the data without its visual recipe: a wind-up that telegraphs it, the projectile or swing, the impact, any lingering effect, and its status icon. Effects stay visible on the unit for their whole duration:

| Effect | What you see |
|---|---|
| Burn | Flickering flames and embers |
| Poison | Green bubbles and a sickly tint |
| Bleed | Red drips and a trail |
| Stun | Circling stars, the unit sways |
| Fear | Shivering and backing away |
| Shield | A translucent bubble that cracks as it absorbs damage |
| Haste and slow | Speed trails, or a blue frost tint |
| Heal | Rising green motes and green numbers |
| Critical hit | Larger numbers, hit-stop, a short flash |

**Unique items glow when worn**

- **Legendary and Ancestral items show on the hero's sprite** with an emissive rim, drifting motes and swing trails in the item's colour.
- **They light the world:** the Emberheart Staff casts real light into the dungeon light layer, which suits its Kindling power.
- **Ancestral items go further:** a slow pulsing aura and sparks at each footstep.
- **The glow shows everywhere:** in dungeons, walking around the hall, on the hero sheet and in the realm map party marker.

### NPCs and interface scenes

Every place you visit is a designed scene with a character in it, not a menu. Shopping, taking quests and recruiting get the same finish as the dungeons.

- **Portraits:** named characters get large, detailed bust portraits (about 96×112 art pixels) with 6 expressions, blinking and breathing. Generated townsfolk and rival adventurers use a modular portrait rig (faces, hair, beards, scars, outfits, colours), so thousands look distinct.
- **Shops:** a top-down interior with the merchant behind the counter and the wares on shelves and racks. Tap an item on the shelf to see its tooltip; the merchant reacts to haggling and to what you sell.
- **Guild board:** an illustrated corkboard with pinned parchment notices, wax seals, grade stamps (I–VIII, Mythic) and the client's portrait. Urgent contracts have a red ribbon; rumours are scrawled notes.
- **Tavern:** recruits sit at tables with their own idle animations. Tap one to see their sheet, traits and asking wage.
- **Town square:** the hub where you walk between the board, shops, tavern and stables, with townsfolk and simulated adventurers going about their routines.
- **Conversations:** big portraits on either side, text that types out smoothly and voice-like blips per character.

### Soft text and parchment

Text should feel written, not printed. Panels, tooltips, the guild board and dialogue sit on parchment instead of flat text windows.

- **Parchment panels:** warm paper with darkened, slightly uneven edges, faint fibres and a wax seal in the item's or speaker's colour.
- **Ink, not pixels:** body text is dark brown ink in a soft humanist serif (Alegreya), with a faint ink bleed so letters never look razor-sharp.
- **On dark backgrounds** such as the dungeon HUD, text is warm cream with a soft shadow rather than pure white.
- **Rarity colours are deepened for paper,** so gold, violet and blue stay readable on parchment.

## Core loops

The expedition is the core loop. It sits between a loop of seconds-long tactical moments and two slower loops that make each expedition matter: weekly guild management and years of legacy.

Each loop's results feed the one below it. One fight's wounds shape the expedition, each expedition's loot and scars shape the season, and seasons build the guild's legend.

## The engines

Eight engines run side by side, and the depth comes from how they feed each other rather than from any one of them. Each is specified below, followed by examples of the chains they create.

### 1. Heroes

- **Eight classes:** Knight (tank), Berserker (melee damage), Ranger (ranged), Rogue (traps, locks, crits), Mage (area damage), Cleric (healing), Warlock (curses, summons), Bard (buffs, morale). Each splits into two subclasses at level 10.
- **Stats:** Strength, Dexterity, Intellect, Will, Vitality, which drive HP, armour, crit, speed and resistances.
- **Traits:** 2–4 per hero from a pool of about 60, such as Brave, Greedy, Claustrophobic, Glory Hound, Cautious, Pyromaniac, Devout. Traits change both combat behaviour and needs. New ones are earned: a scar, a phobia after a near-death, "Dragonslayer".
- **Condition:** HP, wounds that take days to heal, fatigue, stress and morale. At 100 stress a hero is Shaken for one fight and recovers at the next camp; sometimes they find a virtue instead.
- **Bonds:** friendships, rivalries and mentors form from shared fights. Friends fight better together; rivals steal kills and argue at camp.
- **Career:** levels 1–100 and then Ascension ranks, wages and loyalty. Heroes don't age; retiring is always your choice. Falling is not dying: a fallen hero is out for a recovery period and may keep a lasting injury. Only Deathmark battles kill for good, and the fallen there go to the Hall of Fame and leave heirlooms.

### 2. Combat

- **Live and free-moving, not tile-based**, like a roguelike or action RPG: heroes and monsters move continuously, dodge, kite and get knocked back. Tiles are only how the walls and floors are drawn. Simulated at 20 ticks a second, and it never pauses for input.
- **Hero AI** explores and fights with its own judgement and a dose of randomness; see Hero AI below.
- **Doctrine, not orders:** before departure you set the party's doctrine: formation, target priorities, when to drink potions, when to retreat and how deep to push. The party carries it out alone. You can nudge a live fight, but you never have to.
- **Positioning matters:** threat and aggro, chokepoints, line of sight and light radius. Fighting in the dark lowers accuracy. Traps hit both sides, so luring enemies onto spikes works.
- **Status effects:** burn, bleed, poison, stun, fear, vulnerable, shield.
- **Morale:** heroes and monsters both break and flee when a fight turns.
- **Enemies:** families per biome with roles (brute, archer, caster, swarm, elite), and bosses with phases.

### 3. Dungeon generator

- **Seeded pipeline:** room graph (entrance, fights, key, locked vault, side branches, boss) → rooms placed on the grid → corridors → biome tiles → props → traps → enemies by difficulty budget → loot.
- **Depth:** 3–8 floors per dungeon. The dungeon's grade sets its difficulty and loot (see Dungeon grades below), and each floor down adds a little on top.
- **Locks and keys:** keys on pedestals (as in the reference), levers, portcullises, secret walls only a Rogue spots.
- **Traps:** spikes, pendulum axes, boulder staircases, dart walls, collapsing floors. Rogues disarm; others take the hit.
- **Room types:** guard room, shrine (a blessing or a curse), treasury, library, prison (rescue a recruit), campfire (rest), boss arena.
- **Supplies:** torches, rations and potions are carried in. Running out raises stress and shrinks the light radius.

**What makes each dungeon unpredictable**

- **Several generators, mixed per floor:** carved caves, built halls, flooded ruins, mazes and hand-made vault rooms stitched in. One dungeon can change character from floor to floor.
- **Hidden modifiers:** each dungeon rolls 2–4 traits that are only revealed inside: Flooded, Lightless, Infested, Haunted, Unstable (corridors collapse and reroute mid-run), Fortified, Cursed Loot, Rich Vein.
- **Mid-run events:** a cave-in seals the way back, a wandering elite hunts the party, a rival guild's party is in the same dungeon, a trapped merchant, a portal to a secret floor, the boss wakes early.
- **Dungeons are alive:** one left half-cleared repopulates and grows. Enemies adapt, so a trick that worked last time works less well.
- **Imperfect intel:** a contract lists rumours about the dungeon, and some are wrong. The Archive and a Rogue's scouting make them more reliable.
- **Seed revealed afterwards:** every run still has a seed for replays and sharing, but you only learn it once the run is over.

### 4. Loot and items

- **An item is** a base type × rarity × item power × affixes, across 10 slots: main hand, off hand, helm, chest, gloves, boots, amulet, two rings and a trinket.
- **Affixes:** about 120, pooled by slot, with ranges that scale with item power. Legendary items add one unique power; Ancestral items add a greater affix and higher power.
- **Extras:** gem sockets and 2- and 4-piece sets. Gear never breaks and never loses stats, but a hard fight wears it: it is mended before those heroes take another contract, alongside the rest they take anyway, so only a hard fight adds a few hours; a smith shortens it; the repairs bill stays gold (the user, 1 Nov: "gears don't break but gets worn so heroes can't just back to back do stuff"; iq-m5-067j).
- **Tooltips** follow the reference: damage per second, the comparison against what's equipped, every affix with its icon, sell value.
- **People care about loot.** Greedy heroes expect a share, and passing someone over for an Ancestral drop costs loyalty.

**Dungeon grades and item power**

Difficulty lives in the dungeon's grade, shown on every contract. The grade promises a level of challenge and a range of loot. (M4 replaced the item-power numbers below with the curve in `m4-realm-spec.md`.)

| Grade | Hero level | Item power drops | Best rarity possible |
|---|---|---|---|
| I | 1–10 | 1–100 | Rare |
| II | 10–20 | 80–200 | Epic |
| III | 20–30 | 180–300 | Epic |
| IV | 30–40 | 260–400 | Legendary |
| V | 40–55 | 360–500 | Legendary |
| VI | 55–70 | 460–600 | Legendary |
| VII | 70–85 | 560–700 | Ancestral |
| VIII | 85–100 | 660–800 | Ancestral |
| Mythic 1, 2, 3 … | 100 and Ascension | 800 and up, slowly rising | Ancestral, better odds each tier |

- **Item power sets the size of every number;** rarity sets how many affixes an item has and whether it carries a unique power. A Legendary sword at item power 150 has about 60 damage per second, a Common one at 700 about 520, so a high-level Common beats a low-level Legendary on raw stats.
- **Rarity still matters** through its unique power and extra affixes, and because a rare drop at your level is a real jump.
- **Item power needs hero level:** a hero can equip items up to about 8 × their level, so gear can't outrun the hero.
- **Grades scale without end:** Mythic tiers keep rising after grade VIII, with better Ancestral odds each step.

### 5. Economy

- **Gold in:** contracts, selling loot, crafted goods, noble patrons.
- **Gold out:** weekly wages, upkeep, repairs, supplies, buildings, recruitment fees, taxes and ransoms.
- **Simple prices:** every item has a clear value and sells for a fixed share of it. Occasional town events, such as a weapons fair or a shortage, shift a few prices for a few days. The economy is never something you have to manage.
- **Materials:** salvaging items gives materials for the forge to craft and upgrade gear.

### 6. Guild hall

You lay the hall out yourself, room by room on the same top-down grid as the dungeons.

| Room | What it does |
|---|---|
| Barracks | Hero capacity |
| Infirmary | Wound healing speed |
| Training yard | XP for heroes left at home |
| Forge | Crafting, repairs, salvage |
| Armoury | Racks and stands for spare gear: mending at the hall quicker (twice that beside a built forge), the repairs bill a little less (iq-m5-073) |
| Archive | Research, appraising items, dungeon maps |
| Tavern | Recruit pool, stress relief |
| Chapel | Stress relief, lifting curses |
| Vault | Storage cap, theft risk |
| Trophy hall | Renown and morale from boss trophies |
| Map room | How far away you can take contracts |

Rooms have three upgrade tiers, adjacency bonuses (the forge next to the armoury repairs faster: the armoury's foundation stands beside the forge's, iq-m5-073) and staff such as a smith, a healer and a quartermaster.

### 7. Realm

- **World map:** regions, towns, roads and dungeon sites. Travel takes time, carries risk and changes with the seasons and weather.
- **Threats:** factions such as the Ashen Cult carry a threat meter. Ignored, they spread, raid towns, raise prices and eventually assault your hall.
- **Towns and noble houses:** reputation with each unlocks contracts and patrons.
- **Rival guilds:** AI guilds take contracts, climb the ranks, poach your heroes and sabotage you. You can compete, ally with them or buy them out.

### 8. Renown

- **Guild rank F to S** comes from renown and unlocks contract tiers, hall rooms and deeper dungeons.
- **No ending.** Long play brings Ascension ranks, veterans you choose to make mentors, heirlooms passed down, a Hall of Fame and a chronicle the game writes from what happened. The story and endgame below keep it going.

### How the engines interweave

| It starts with | And leads to |
|---|---|
| A claustrophobic ranger on a crypt contract | Stress rises underground → accuracy drops → fights drag → torches run low → darkness → more wounds → the infirmary fills → too few heroes for the next contract |
| A weapons fair in town | Blades sell for 20% more for three days → spare swords turn into gold → the forge upgrade arrives a week early |
| Ignoring the Ashen Cult | Threat grows → towns are raided → food prices rise → heroes demand higher wages |
| An Ancestral sword drop | You give it to the knight → the greedy berserker grumbles for two days → a rival guild notices and sends a recruiting letter, which he laughs off if his mood is good |
| Building the forge beside the armoury | Faster repairs → the Company sets out sooner after a hard fight → deeper floors become possible |

### Levels and Ascension

Heroes level from 1 to 100 on a curve that steepens as they climb, then keep growing through endless Ascension ranks that grant unique skills instead of more grinding for stats.

- **Experience to the next level** = 100 × level^1.9 × 1.035^level. Level 10 needs about 11,000 XP, level 50 about 950,000, level 99 about 18.7 million.
- **Pacing targets:** level 20 by the end of Act I, about 60 by the end of the story, and 100 as a long-term goal for your best heroes.
- **Catch-up:** heroes far below the guild's best earn bonus XP, and heroes resting or training at the hall still gain some, so a new recruit is never hopeless.
- **Ascension at 100:** the hero keeps all their power and starts earning Ascension ranks (I, II, III and onward), each costing a little more than the last.
- **Every rank gives something:** ranks 1, 5, 10, 15 and 20 unlock a unique skill chosen from three in the hero's Ascension tree; other ranks add a small buff of your choice. After rank 20 the buffs continue with diminishing returns.
- **It shows:** an Ascension crest on the portrait and an aura on the sprite that grows at ranks 10, 25 and 50.

### No ageing

Heroes don't age and never retire unless you ask them to. A hero can serve forever.

- **Birthdays are celebrations,** not countdowns: a small party in the tavern and a morale boost.
- **Retiring is a reward.** You can make a veteran a mentor (training bonus for a class), a quartermaster (cheaper supplies) or a hall keeper (faster building). They stay at the hall and can be brought back.

### Gentle reactions

Heroes react to everything, but the reactions are mostly colour, not punishment.

- **Small and short:** a reaction changes morale by about 5% for a day or two, then fades by itself.
- **Balanced:** positive reactions (pride, gratitude, a celebration) happen as often as negative ones.
- **Nobody storms out:** loyalty has a floor that reactions alone can't break, and a hero only considers leaving after weeks of being ignored, with plenty of warning.
- **Breaks are brief:** a stress break means one fight Shaken, then recovery at camp.
- **Still fun to watch:** grumbles, boasts, toasts and banter play out as speech bubbles in the hall and the dungeon.

### 9. Monster builder

Monsters are assembled from parts rather than picked from a fixed list, so the same dungeon type keeps producing creatures you haven't fought before, in looks and in behaviour.

| Layer | Options | What it changes |
|---|---|---|
| Family | 3–4 per biome: undead, beasts, cultists, constructs, fungal, drowned, fey, demons | Theme, palette, weaknesses |
| Body | Biped, quadruped, crawler, swarm, floating, giant | Sprite rig, size, movement |
| Parts | Heads, armour, weapons, growths, size and colour variation | How it looks; equipment changes stats |
| Role | Brute, skirmisher, archer, caster, healer, summoner, assassin | AI behaviour and positioning |
| Element | Physical, fire, frost, lightning, poison, shadow, holy | Damage, resistances, visual effects |
| Affixes (elites) | Vampiric, Splitting, Frenzied, Shielded, Volatile, Blinking, Mirrored, Commander | Rule-bending twists that change how you fight |
| Rank | Normal, Elite, Champion, Boss | Health, affix count, loot |

- **Bosses are built from phases:** 2–4 phases drawn from a pool of mechanics (summon waves, arena hazards, a shield to break, enrage, swapping elements, splitting into two) with a health threshold for each.
- **Monsters remember you:** a monster that knocks one of your heroes out may survive, gain a title ("Grakka the Hero-Breaker") and turn up again, stronger, in later dungeons until your guild settles the score.
- **Variety is enforced:** an encounter director tracks what you've fought recently and steers away from repeats.
- **The Bestiary fills in** with every new combination, a collection of its own.

### 10. Living world: the realm's other adventurers

The realm is full of simulated adventurers and guilds that behave like other players in an online game. They follow the same rules as your guild: they level up, gear up, win and lose.

- **30–60 other guilds** (M5: no fixed number; the population rises and falls), each with a leader personality, a roster, a banner and ambitions. Some rise, some collapse, new ones form.
- **Encounters in dungeons:** another party fighting in the next room. They might help you with a boss and split the loot, race you for a chest, need rescuing, or leave a trail of bodies and an empty vault.
- **Encounters in towns:** adventurers looking to join, travelling traders with rare stock, challengers offering friendly arena duels, bards spreading rumours.
- **The Realm Feed:** a scrolling feed of what others are doing ("Blackhorn slew the Ash Warden", "Sable Lantern recruited a Rank IV Ascendant") that also mentions your guild's deeds.
- **Trading post:** adventurers from other guilds sell the odd rare find, a simple and lively way to spend gold.
- **Leaderboards:** guild rank, deepest dive, fastest boss kill and world-boss damage, with you competing against them.
- **Recurring characters:** guilds remember you and become friends, trading partners or nemeses over time.

### 11. Hero AI

Parties explore and fight like real adventurers. They don't beeline to the exit: they weigh curiosity, greed, caution and fatigue, and they make different choices each run.

**Exploring**

- **A party brain and individual minds.** The party picks goals together (scout this wing, rest, loot that vault, head for the stairs), and each hero acts on their own within that goal.
- **Drives, not scripts.** Each unexplored room, sound, glint or locked door gets a score from the party's drives and the doctrine you set. The party chooses among the top few with weighted randomness, so two runs of the same dungeon play out differently.
- **Traits colour the choices:** a Greedy hero argues for the treasure room, a Cautious one for resting, a Curious one for the side passage, a Glory Hound for the boss.
- **Real exploring behaviour:** a Rogue scouts ahead and reports back, the party checks walls for secrets, backtracks for a missed key, avoids a trap it spotted, retreats to a cleared room to rest, and turns home when supplies or carrying space run out.
- **Thoroughness is rewarded:** clearing side rooms gives more loot, XP and lore, so a full sweep is usually worth it.

**Fighting**

- **Three tiers of tactics,** improving as heroes level and gain Will:
  - Basic: attack the nearest threat, drink a potion when low, run when beaten.
  - Skilled: focus fire, protect the healer, step out of telegraphed attacks, kite slow enemies, save big skills for elites.
  - Expert: pull enemies to chokepoints, interrupt casters, use traps and terrain, swap targets on shields and phases, cover a falling ally.
- **Imperfect on purpose:** reaction time, accuracy and judgement vary with stats, fatigue, stress and mood, so even a great party makes the odd mistake.
- **Readable intent:** small icons and speech bubbles show what a hero is about to do ("I'll take the archer!", "Falling back"), so you can follow the plan.

### 12. Realism engine

One set of rules governs how everything behaves, for your guild, the simulated guilds, townsfolk and monsters alike. Nothing happens without a cause, and every cause can be traced in the chronicle.

| Area | How it behaves |
|---|---|
| Time and weather | A day–night cycle and weather change light, travel speed, monster activity and mood |
| People's routines | Townsfolk, shopkeepers and heroes have schedules: they work, eat, sleep, drink and gossip; shops are always open and restock regularly |
| Monster ecology | Monsters have territories, patrol, sleep, guard lairs, hunt each other and flee when outmatched; undead never sleep |
| Senses | Vision cones, light and darkness, and sound: a fight is heard in nearby rooms and can draw more monsters, for heroes and monsters alike |
| Physical rules | Knockback, line of sight, collision, carrying weight that slows a party, and doors, levers and traps that work the same for everyone |
| Economy | Kept deliberately simple: clear fixed prices, with the occasional town event (a weapons fair, a shortage) for colour |
| Memory | Heroes, townsfolk, rival guilds and named monsters remember what happened and act on it |
| Consistency | The same rules run whether you're watching, fast-forwarding or away, so the world never cheats in either direction |

### 13. Autonomy: the Steward runs the guild

The guild runs itself end to end. A Steward makes every decision a guild master would, and you shape how the Steward thinks instead of making the decisions yourself.

**What the Steward does, unprompted**

- Takes contracts and forms parties from whoever is rested, healthy and suited.
- Picks each party's stance (Reckless, Steady or Wary) per contract.
- Buys, equips, salvages and sells gear, pays wages, recruits and upgrades the hall.
- Commits to a Deathmark battle only when the party meets the Charter's bar.

**What heroes do between runs.** They volunteer for contracts that fit their ambitions, spend their wages on gear, train, rest, bond and argue, and sometimes leave for a rival guild. The Steward approves or refuses their asks by the Charter.

**How you influence it (all optional)**

| Lever | What it does | Example |
|---|---|---|
| Charter | The guild's standing personality, set once and changed any time | Ambitious; protect the young; spend on gear; no Deathmark fights below two grades of headroom |
| Edicts | Specific standing orders the Steward must follow | Never sell Ancestral items; Brann leads every boss fight; farm the Crypt until the Kingsbane set is complete |
| Requests | Now and then the Steward or a hero asks you something; ignored, the Charter decides when its timer runs out | Wren wants to join a rival guild's raid. Allow it? |

Requests come now and then: a few in a day of play, plus every Deathmark battle and every hero who wants to leave. Nothing ever waits on you.

**Real-time pacing**

| Run | Real time |
|---|---|
| One-floor dungeon | 10–15 minutes |
| Multi-floor dungeon | 10–15 minutes per floor, so a 5-floor dungeon takes about an hour |
| Season | About a real week |

**Leave and come back.** An iPhone stops the app while it is closed, so on reopening the game simulates everything that happened while you were away, under the same rules, for up to 7 days: full detail for the first 24 hours, a faster summary beyond that. You return to a "Since you left" report of highlights, loot, injuries, requests that resolved themselves and how the realm moved.

### 14. Building the hall

Every room and upgrade is a building project with a cost and a build time. For each project you choose how the guild pays for it, and you can mix ways. The Steward proposes a mix based on the Charter's Purse dial, and you can change it.

| Way to contribute | What it costs | Effect on the build |
|---|---|---|
| Coin | Gold | Normal speed |
| Materials | Salvage materials (scrap, dust, essence, shards) | Replaces part of the gold cost |
| Hero labour | Heroes at home work the site instead of training or resting | Faster per worker. Traits matter: Strong builds quicker, Lazy slacks off, and long shifts tire people out |
| Town craftsmen | Extra gold | Fastest, and frees the heroes |
| Special objective | An optional task out in the world | A big speed boost or a permanent bonus on that room |

**Special objectives** are opt-in. Each project offers one or two, tied to what is already happening:

- Bring back Ashwood beams from floor 2 of the Crypt: the barracks finish two days sooner.
- Beat the Sentinel with nobody falling: the training yard gets the Sentinel's shield as a trophy (+5% XP for heroes left at home).
- Find three hidden caches in one contract: the treasure room gets a secret compartment (+10 slots that raiders can't see).

Accepted objectives become Steward priorities. The Steward picks contracts that serve them, and heroes mention them in conversation. Objectives never expire.

### 15. Treasure room, guards and guild raids

The treasure room holds the guild's gold reserve and its best items. It can be upgraded, staffed with heroes as guards, and raided. Late in the game the guild can raid other guilds' halls.

**The treasure room**

| Level | Holds | Defence |
|---|---|---|
| 1 Strongroom | 20 items and a gold reserve | One iron door |
| 2 Vault | 40 items | Spike traps in the approach |
| 3 Warded vault | 60 items | A ward that alerts the guards |
| 4 Labyrinth | 80 items | A short maze that makes raiders split up |
| 5 Deep vault | 100 items | A collapse trap that seals one raider in |

- **Guards:** heroes you assign to guard duty stay home on paid shifts and earn a little XP. Traits matter: a Vigilant guard spots raiders sooner, a Greedy one may skim gold (it shows up in the ledger), and a Loyal one never leaves the post.
- **Defence rating:** guard strength and acumen, plus traps, doors and the room layout. Heroes rotate shifts, so guards are not always the same people.

**Rival guilds that behave like real players.** Each rival is simulated as if a person were playing it:

- **Identity:** a name, banner and leader, plus a play style (raider, trader, careful builder, glory hunter).
- **Online hours:** rivals log on in the evenings and go quiet at night, and their halls are weaker while they're away.
- **Same rules as you:** they progress the way you do, clearing dungeons, gearing up, recruiting and building.
- **Guild board:** they post the way players write, with short lowercase messages, slang, the odd typo, trash talk, trade offers and calls for help.
- **Memory:** they remember you. Raid them and they hold a grudge; help them and they may offer an alliance.

**Being raided.** A raid comes with warning signs: scouts are seen near the hall a day before. The raid plays out live on the hall map, guards against raiders, using the same combat engine. What raiders can take is capped at a share of unlocked gold and items. Locked heirlooms are never taken, and a guild that has just been raided gets a protection window.

**Raiding (endgame).** From Act III you can pick a rival from a list showing what your scouts know: hall level, estimated guards and when they were last seen online. The Steward plans the raid, and a party of 4 to 12 breaks in through traps, chokepoints and guards. Rewards are a share of the rival's vault, a trophy for your hall and renown. Expect revenge raids, truces and alliances. Targets are matched to your power band, so nobody is farmed.

### 16. Conversation engine

One engine runs all the talk in the game: heroes in dungeons and at the hall, townsfolk, rival guild players and the Steward's reports. It reacts to what is on screen and rarely repeats. It works offline and reproduces exactly on replay, and it never calls an online AI service.

1. **Blackboard:** every moment the engine keeps a list of what is true right now, such as where the party is, what just happened, who is hurt, what dropped, which boss is near, moods and grudges. Each fact carries a weight that fades with time.
2. **Topic choice:** possible topics are scored like hero decisions, by urgency, recency, who is present, mood and how long since it last came up. The best topic wins, so a near-death beats small talk, and small talk fills the quiet stretches.
3. **Voices:** each speaker has a voice: words they favour, sentence length, formality, humour, catchphrases and verbal tics. Traits and mood bend it, so a scared Brann sounds different from a cocky Brann.
4. **Line building:** lines are built from pieces (opener, body, reaction, closer) with slots filled from the blackboard, such as names, items, numbers and places. Tens of thousands of combinations come from a few thousand pieces.
5. **Turn-taking:** a conversation runs two to six turns of questions, answers, jokes, teases, disagreements and agreement. Anything urgent cuts it off ("Later. Shields up."), and it can pick back up afterwards.
6. **Memory:** heroes refer back to real past events ("like the Sentinel last week"). What was said shifts bonds, and every line heard is remembered across devices so repeats stay rare.
7. **Registers:** heroes talk in voice, townsfolk briefly, and rival players in chat style (lowercase, short forms). The Steward writes plain reports.

## Story and the endless endgame

A five-act story of roughly 40–60 hours teaches the game, unlocks the biomes and explains why dungeons keep changing. Its ending opens a world that never runs out of things to do.

### The lore

Two centuries ago the Ironquill was the greatest guild in the realm of Vellmarch. Its founder, Oswin Ironquill, swore an oath to keep the Ashgate sealed. Beneath the gate lies the Hollow, a living underworld that pushes up through the earth as dungeons. That is why no two dungeons are alike, and why they shift, collapse and regrow. The guild fell, the oath was forgotten, and the Ashen Cult now digs toward the gate. You inherit a ruined hall, a torn charter and a founder's journal with its last pages missing.

### The acts

| Act | Setting | What happens |
|---|---|---|
| I · The Broken Charter | Crypt of Ash | Rebuild the hall, recruit your first heroes, find the founder's journal and recover Kingsbane from his tomb |
| II · Salt and Silt | Sunken Sewer, the port of Gullhaven | The rival guild Blackhorn, noble houses and a drowned cult that worships the Hollow's moon |
| III · Under the Mountain | Deep Mines | The Hollow is growing. One of your heroes is touched by it and starts to change: a personal story arc |
| IV · The Withered Court | Elven Ruins | The truth: Oswin never sealed the gate, he made a pact. Your choice here reshapes factions for the rest of the game |
| V · Ashgate | Ashen Forge, Frost Vault | Unite rival guilds against the Ash King in a Deathmark final battle |

Choices in Acts II–V branch the story, so a second guild sees different alliances, villains and endings.

### After the story: the Unending

The gate can't be closed, only held. The Hollow keeps breaching, which drives an endgame with no final level:

- **Hollow Rifts:** random event dungeons that open for a limited time with stacked modifiers, themed monsters and loot found nowhere else.
- **World bosses:** realm-wide threats that every guild attacks, with damage leaderboards and shared rewards.
- **Guild raids:** three parties of four (12 heroes) run separate wings of one huge dungeon at the same time. One party pulling a lever opens the path for another.
- **Inter-guild raids:** besiege a rival guild's hall, or defend yours. The way you laid out your hall, with traps, chokepoints and guards, matters here.
- **The Hollow Descent:** an endless dive where every floor is harder, ranked on the leaderboards.
- **Seasons:** themed seasons of about four real weeks, each with a story chapter, a new Rift set and cosmetic rewards.
- **New Chronicle:** start a new guild in a freshly generated realm with a different map, factions and story branches, carrying a few legacy perks over.

## Easy to pick up, hard to put down

These are my suggestions for keeping Ironquill simple to start and lasting without feeling like a grind. Tick the ones you want and they become part of the plan.

- **Systems unlock gradually.** The first session shows only the hall, three heroes and one dungeon. The forge, market, realm map and politics open up during Act I, so the story is the tutorial.
- **Built for short check-ins.** A 2–10 minute visit is enough. The "while you were away" report includes short highlight replays of the best moments: crits, rare drops, narrow escapes.
- **Loot rules instead of inventory chores.** Set rules once (salvage Commons automatically, equip clear upgrades, hold anything Epic or better for you) and the stash looks after itself.
- **No fear of missing out.** Optional daily and weekly guild commissions bank up for a week. Skipping days never costs you anything.
- **A Heat dial.** Add dungeon modifiers of your own choosing for bigger rewards, so you decide how hard the game is.
- **Guild identity.** Design your banner and colours. They appear on the hall, on heroes' tabards and on flags your parties plant in cleared dungeons.
- **Collections with small rewards.** Bestiary, item codex, Hall of Fame and achievements each give small permanent guild bonuses, which rewards exploring widely over farming one thing.
- **Hero story arcs.** Pairs of heroes develop arcs (rivals who become friends, a mentor and student) told in short scenes at the hall, plus a personal quest for each hero at Ascension I.
- **Share cards.** A one-tap image of a legendary drop, a boss kill or your guild's banner and rank.
- **Bad-luck protection on farming quests.** Only applies to quests that need a rare drop: every failed run raises its drop chance, and the item is guaranteed after a set number of tries. Nothing else in the game is limited or reduced.

## Screens and mobile UI

Three living maps carry the game (Hall, Realm, Dungeon) and four management screens sit on top. Everything is reachable one-handed from a five-tab bar: Hall, Realm, Dungeon, Heroes, Stash.

| Screen | What you see | What you do |
|---|---|---|
| Hall | Your guild hall from above, heroes walking about: training, drinking, healing, arguing | Build and upgrade rooms, assign staff, tap anyone to inspect them |
| Realm | World map with towns, dungeon sites, roads, parties on the move and threat zones | Pick contracts, send parties, watch threats spread, deal with rivals |
| Dungeon | The live run in the reference style, with health bars, loot beams and a minimap top right | Watch, follow a hero, switch floors, fast-forward, nudge doctrine if you want |
| Heroes | Sprite in their current gear, stats, traits, bonds, wounds, history | Read by default; override any of the Steward's choices (equip, train, promote, pay, rest, dismiss) |
| Stash | Item grid with rarity frames | Long-press for a reference-style tooltip with comparison; equip, sell, salvage, lock |
| Contracts | Board of jobs with difficulty, reward, travel time and risks | See what the Steward has taken on and why, with each party's odds; override if you want |
| Forge and Market | Crafting recipes, repair queue, live prices | Craft, repair, salvage, buy and sell |
| Chronicle | The guild's history, written by the game | Read back what happened; share a moment |

**Phone rules**

- Every map pans by dragging and zooms by pinching. Nothing is a fixed frame.
- Tooltips open as bottom sheets on a phone and as floating panels on a tablet.
- Speed control (pause, 1×, 2×, 4×) sits on every live map.
- Important events raise a banner you can tap to jump straight to the scene.
- Tap targets are at least 44 px. Text has a size setting, and motion can be reduced.

## Technical architecture

Ironquill is a PWA on Firebase: installable, fully playable offline, with Google sign-in and cloud saves so a guild follows you between devices. The simulation runs separately from the drawing, so the world keeps its rules whether you're watching, fast-forwarding or away.

| Part | How it's built | Why |
|---|---|---|
| App shell | One installable web app with a manifest, service worker and app icon | Opens full-screen from the home screen and works with no signal |
| Renderer | Canvas with crisp scaling, drawn in layers: floor, back walls, characters sorted by depth, front walls, light, then glows | The depth and lighting of the reference at 60 fps on a mid-range phone |
| Simulation | Seeded, deterministic rules at 20 ticks a second with free movement and real pathfinding, running in a background worker | Smooth screen, repeatable dungeons, fast-forward for free |
| Away time | On reopening, the worker replays the time you were gone under the same rules: full detail for 24 hours, a faster summary up to 7 days | Expeditions finish and the realm moves on, then a "while you were away" report |
| Saves | Autosave every 30 seconds and when the app is hidden, 3 slots, export and import, versioned upgrades; synced to the cloud when signed in | Nothing lost, and saves survive game updates |
| Content | Classes, traits, affixes, enemies and room types live in data tables, not code | Balancing means editing numbers |
| Balance testing | A headless harness plays thousands of expeditions with bot guilds | Catches broken economies and impossible dungeons before you do |
| Art pipeline | Authoring scripts bake every sprite to PNG atlases at build time | Consistent style, small download, fast loading |
| Audio | Generated in the browser: torches, footsteps, steel, spells, music | No audio files, still works offline |

### Firebase: hosting, sign-in and cloud saves

The game is served by Firebase Hosting on its free `.web.app` address, which is also the sign-in domain; that is Google's documented fix for Safari blocking sign-in on web apps (confirmed 25 Oct).

| Part | How it works |
|---|---|
| Hosting | Firebase Hosting on the free `.web.app` address; installable and offline as before |
| Sign-in | Play as a guest straight away; Google sign-in links the guest save to the account, so nothing is lost |
| Who runs the guild | One device at a time: opening the game on a device takes over, and any other device pulls the latest save before it carries on |
| Offline on two devices | Both versions are shown (for example Phone: Day 214, Laptop: Day 212); you pick one and the other is kept as a backup slot |
| Save layout | Separate Firestore documents for guild, heroes, stash, realm and a chronicle per season, each well under the 1 MB limit |
| When it saves | On change, every couple of minutes, and whenever the app is hidden |
| Time away | Measured with Firebase's server clock, so changing devices or the phone clock can't skip or repeat time |
| Safeguards | No cloud write before a confirmed read in the session; a skipped save is queued, never dropped; nothing is ever deleted automatically |
| Cost | Within the free plan: 50,000 reads and 20,000 writes a day, far above one player's use |

Sources: Firebase redirect sign-in best practices, Firebase pricing plans.

### Native app feel

Installed from the home screen, Ironquill behaves like a native app, not a web page.

- **No accidental web behaviour:** text can't be selected, images can't be dragged, there's no long-press menu, no tap flash, no pull-to-refresh, no rubber-band bounce and no page zoom. Pinch-to-zoom works only inside the game maps.
- **Full screen, edge to edge:** the game world is drawn behind the iPhone status bar and home indicator.
- **Status bar handled cleanly:** a soft dark gradient sits under the clock so it stays readable, and every control starts just below the safe area. Nothing is hidden by the notch or the home indicator.
- **Locked to portrait,** with a dark launch colour so opening the app never flashes white.

## Build roadmap

The build starts with M0, a style test that proves the reference look can be matched before any game code is written. After that, each milestone ends in something you can install and play on your phone.

M1 is the first playable game: one dungeon run end to end. Each later milestone adds a layer without rebuilding earlier ones.

Estimated effort, in working sessions the length of the 25 Oct session:

| Milestone | What you get | Sessions |
|---|---|---|
| M1 Dungeon slice + Firebase | One full isometric run on your phone, Google sign-in, cloud saves | 4–5 |
| M2 Loot | Rarities, affixes, stash, gear shown on heroes (built 27 Oct) | 2–3 |
| M3 Heroes and hall | Traits, moods, bonds, the Steward and Charter, the hall with building choices and optional objectives, the conversation engine | 4–6 |
| M4 Realm | World map, town, dungeon grades, time away | 3–4 |
| M5 Living world | Rival guilds that behave like real players, guild board, treasure room and guards, defending against raids, monster builder, crafting, balance testing | 5–7 |
| M6 Full release | Story Acts I–V, endgame including raids on rival halls, all biomes and classes, audio | 5–7 |

About 24–33 sessions in all; the first playable build on your phone comes after M1.

## Decisions

Alastair confirmed these on 24 Oct 2026.

| Decision | Confirmed |
|---|---|
| How you play | Fully hands-off. A Steward runs the guild and its parties; you influence it through the Charter, Edicts and occasional requests, and the game never waits for you (updated 25 Oct). |
| Steward | Runs contracts, parties, stance, gear, wages, recruiting, building and Deathmark calls by the Charter (25 Oct). |
| Requests | Now and then; each resolves itself by the Charter if ignored (25 Oct). |
| Expedition time | 10–15 real minutes per floor; multi-floor dungeons scale with depth (25 Oct). |
| Away time | Leave any time; up to 7 days are simulated on return, with a "Since you left" report (25 Oct). |
| Item depth | Full depth: item power, about 120 affixes, unique powers, sockets, sets and comparisons (no durability: gear never breaks; worn gear is mended for a few hours after a hard fight, 1 Nov). |
| Hero death | Semi-permanent. A hero who falls is out for a recovery period (days to weeks, with a chance of a lasting injury). Death is permanent only in Deathmark battles, such as the final boss of a multi-floor dungeon, and the game flags these before the party commits. |
| Dungeons | Unpredictable by design: mixed generators, hidden modifiers, mid-run events and imperfect intel. |
| Art finish | Same style, clean polished edges: double pixel density, no dithering on sprites, smooth light layer (25 Oct). |
| Motion | 60 fps with interpolation, part-based animation, eased camera and UI; nothing snaps; every skill has a visible effect (25 Oct). |
| Unique items | Legendary and Ancestral items glow on the hero when worn (25 Oct). |
| Living world | Simulated adventurers and guilds that act like other players (25 Oct). |
| Hero reactions | Mild and short-lived, never heavily penalising (25 Oct). |
| Levels | 1–100 on a steepening curve, then endless Ascension ranks with unique skills and buffs (25 Oct). |
| Ageing | None. Heroes serve forever; retiring is a choice and a reward (25 Oct). |
| The Treasury | Late-game gold sinks: every idea on the Treasury page except bounties, built in order: Treasury I (town works, rebuilding Cult-burned villages, master commissions, scar care, chapter houses, the auction house, the Ironquill Games, the crusade fund), Treasury II (founding a village, roads and waystations, trainers, heroes' wishes, squires, new wings, estates, livery, house patronage, scholars and cartographers, trade ventures, monuments), defence and raid sinks with M6, legacy sinks after the end game. Costs scale with the guild; gold never shortens the three-month road (29 Oct). |
| Buildings and services | Buildings stay shut and cannot be tapped into; one opens to view only while a followed hero is in it or at its door, or a Company hero is inside; the hall and the guild's chapter houses are always open. Every town and city has its own services by size and kind; they are used in person only while the Company is there; from the hall a courier can be sent to a known town's services (slower, a fee, goods and recruits travel back by road). Forward camps: a temporary small base (rest and mending, a small stash, a travelling smith's repairs, a messenger, a place to set out from) offered when the Company stays in a major town far from the hall, or set up by the Steward with word to the player; it costs gold, packs up when the Company moves on or it lies unused, and is never used where a chapter house stands. Hints describe only what works (29 Oct). |
| The hall's ledger | The guild hall keeps an accounting ledger: where the money comes from and where it goes, simplified (29 Oct). |
| Screen headers | One layout on every screen: a slim status strip (the place, gold, day, time, weather, a save light), then one card for what matters there, speed at its right; below the iOS top fade on every phone (29 Oct). |
| Dungeon mystery | No room counts in dungeons: never how many rooms a floor has or how many are left (29 Oct). |
| The guild hall's layout | The Guild Quarter in grey stone and slate: the great hall in the middle of separate buildings on lanes and greens inside a low wall, growing into a guild town with a square, gardens, an orchard, a pond, a paddock and an archery range. It begins as the old seat in ruins: the whole estate's wall, lanes and foundations overgrown from day one, the founders camped in the hall's one standing corner; each room is raised on its old foundation whenever the gold allows, and rank restores the wider grounds (29 Oct). |
| The Company together | The Company is a family and comes and goes together. At the hall it waits until every member is fit and home (stand-ins only fill empty seats). In the field the lightly wounded stay with it; a gravely wounded member goes to the nearest healers (a temple town, a forward camp or the hall) by road, coach or boat, mends there, then travels back to wherever the Company is (30 Oct). |
| Depth everywhere | Every asset on every surface (the hall, towns, scenes, dungeons, the realm) has real depth: cast shadows, contact shadows at the base, light and shade, relief; never painted on (30 Oct). |
| Decisions and surprises | Time stops while a decision card waits for the player. Skills from books, tomes and deeds stay hidden on the hero page until learned. The hero page is one page, with a brief popup for details (30 Oct). |
| Expansive cities | The capital and the larger cities are larger than you'd think: districts, several squares, grand avenues and landmarks that inspire awe; streets of realistic width by rank in every town and village (no cramped one-cell alleys) (30 Oct). |
| The household and the pack | The Guild Quarter's household of helpers (novices, porters, cooks, clerks, couriers, scouts, healers' aides, apprentices, grooms, gardeners, chapter stewards) with small, capped effects and wages in the ledger; the Company carries a pack, so what it buys or finds away travels home with it (30 Oct). |
| More to do in every place | Every place has its own things to do and its own buildings (first batch: place first, standing in every town, the Cabinet of Curiosities, six signatures, three scenes, local legends; then 49 more and many more special buildings), all autonomous and gently moving the hero, the guild or the story; no feast calendar until M6's seasons; the Steward may steer to feasts and says what each is for; curios travel in the pack (30 Oct). |
| Story | Five acts leading into an endless endgame of Rifts, raids, world bosses and seasons (25 Oct). |
| Monsters | Built from parts by a monster builder so encounters don't repeat (25 Oct). |
| Movement | Live, free-moving roguelike action, not tile-based; tiles are only how the world is drawn (25 Oct). |
| Hero AI | Parties explore and fight with drives, traits, tactics tiers and weighted randomness; they don't rush the exit (25 Oct). |
| Difficulty | Set by dungeon grade (I–VIII, then endless Mythic tiers), which sets item power and rarity odds; item power outweighs rarity (25 Oct). |
| NPC art | Shops, guild board, tavern and town are fully designed scenes with detailed, animated portraits (25 Oct). |
| Realism engine | One rule set for time, weather, routines, monster ecology, senses, physics, economy and memory (25 Oct). |
| Boss difficulty | Skill over gear. A fresh guild clears the Grade VIII Crypt about 1 time in 3; familiarity with each boss and the Charter's retreat rules raise that. Rules in the boss playbook (26 Oct). |
| Charter | Three dials plus Edicts (26 Oct). Temperament (Bold / Steady / Careful): how hard the contracts, the margin needed before a boss or Deathmark, and how soon it retreats. Purse (Arm the heroes / Build the hall / Save): where gold goes first, and what loot it keeps or sells. Care (Push them / Balanced / Protect them): rest, recovery, keeping new heroes out of risky fights, and how picky recruiting is. Edicts stay as specific standing orders. |
| Opening | Ruined hall, three starting heroes, the Crypt of Ash as the first contract; the Steward explains as the story goes, no tutorial screens (26 Oct). Superseded by "Starting heroes and parties" below. |
| Living environments | Every area (hall, town, world map, each dungeon biome) gets detailed, living surroundings: furnished rooms, ambient people and creatures, animated props, weather and particles, so nothing reads as empty space (26 Oct). |
| Camera and speed | Wide bird's-eye camera; the standard speed is 1.5 times the original pace. All UI stays clear of the iOS status-bar fade and the home indicator (26 Oct). |
| Firebase | Project ironquill-eaa9f: Guest and Google sign-in on, Firestore in Singapore (asia-southeast1), hosted at ironquill-eaa9f.web.app (26 Oct). |
| Players | Single player: only Alastair's Google account can sign in and play. All rival guilds are simulated (27 Oct). |
| Being raided | It should hurt. A failed defence loses 15–35% of unlocked vault gold and 2–5 unlocked items, best first. Guards who fall are out for days, and the hall loses a trophy and renown. Lock slots are few (2 per vault level), so not everything is safe. Stolen items sit in the raider's vault: a revenge raid within 3 in-game days can take them back. A 2-day protection window follows (27 Oct). |
| Game time | Building runs on in-game days. One in-game day is 20 minutes of play or time away. A small room takes 2–3 days (about an hour), and a big upgrade 6–10 days (2–3+ hours). Days pass whether or not a contract is running (27 Oct). |
| Plan sections 14–16 | Hall building, treasure room and raids, and the conversation engine: approved as written (27 Oct). |
| Time away (M4) | Up to 7 days, as planned. The contract under way finishes in full detail; later contracts are resolved by a summary model calibrated against real runs, with a "Since you left" report (27 Oct). |
| Starting heroes and parties | Four founders, not three. Every party has 1 melee and 1 healer; the other two seats go to heroes who volunteer by their own traits and mood (27 Oct). |
| Fresh start | Before the final live launch, everything is wiped and the guild starts from absolute zero: level-1 founders, no gold, a ruined hall, Grade I (27 Oct). |
| M4 scope | Levels and grades, the world map and the town, all fleshed out and hard to cap; travel and time away. Faction threats and noble-house reputation move to M5. It must feel detailed and alive to watch (27 Oct). Spec: `docs/m4-realm-spec.md`. |
| World design | Every map, zone and view is lush and full of environmental assets, with realistic-looking assets, NPCs and other heroes. Built near the end of the roadmap, after the other milestones (27 Oct). |
| M5 spec | Approved (27 Oct) with changes: rival guilds rise and fall with no fixed number, each site has several entrances, and monsters are not limited to a fixed set of types per dungeon. Spec: `docs/m5-living-spec.md`. |
| Treasure room and stash | The stash stays the one store. The Vault room becomes the treasure room, 5 levels (Strongroom, Vault, Warded vault, Labyrinth, Deep vault) that raise the stash cap by 20/40/60/80/100 (80 → 160). Raiders can take any unlocked stash item; locked items are safe, with 2 lock slots per level (the store room before level 1 keeps 2) (27 Oct). |
| Gold reserve | Each treasure room level shelters a safe sum of gold that raiders can't touch, growing with the level and the guild's level; only gold above it is at risk of the 15–35% loss (27 Oct). |
| Guards | A Guard duty in the Heroes tab. Guards are paid a hero's normal daily wage (no premium), earn a little XP and rotate 8-hour shifts, about two in three on post. Heroes at home also defend, joining late from their rooms. Loyal guards never leave the post (27 Oct). |
| Guild hall | Grand, not a dungeon: a great hall with pillared aisles, a dais and feasting tables, a transept, side rooms, a courtyard training ground with activity, a garden and a gatehouse. It grows with guild rank, F to S (27 Oct). |
| Vault level | The treasure room leads down to a separate, larger vault level that grows with the treasure room level: an approach with guard alcoves, traps, the iron door, a labyrinth and the deep vault. Raiders come in at the gate, cross the hall, then go down (27 Oct). |
| Humble start | The hall a new guild inherits is small and run-down (a ruin with bedrolls round a campfire and an overgrown yard), and it is restored step by step as rooms are built and the guild ranks up, so there is always something visible to work towards (27 Oct). |
| Raid frequency | "A week of play" in the raid pass band means 7 in-game days (27 Oct). |
| Home advantage | Defenders always fight with a bonus that varies with the situation: knowing the ground, how far the hall is restored, yard drilling, the scouts' and the ward's warning, guards on post, mood and the fortified vault level; less if the same rival has raided before or it is night (+0 to +40%), plus an ambush first strike (27 Oct). |
| Bestiary | Tiered by kills of each family: 100 / 400 / 1,200 / 3,000 kills give +1% / +2% / +3% / +4% damage and armour against it. The chapter is complete at the top tier with every role (brute, skirmisher, archer, caster, healer, summoner) beaten and 3 of its champions slain: +10% damage and armour, and +10% gold and loot chance from that family, for good (27 Oct, revised the same day). |
| Named monsters | Champions appear in about 1 contract in 4 from Grade II. One that downs a hero and survives takes a title and returns 3–8 contracts later, 15% stronger each time. Slaying one gives a trophy, renown and a guaranteed rare-or-better drop, but nothing named stays dead: it returns 8–15 contracts later in its family's way (undead rise again, the cult re-raises its own, a beast's brood avenges it), 20% stronger per death, capped at 2.5× (27 Oct, revised the same day). |
| Monster difficulty | Kept as tuned: every built monster is scaled to cost the same as the slot it fills (the M1 skeleton, archer and elite), counting its role, element and affixes; elite slots stay melee (27 Oct). |
| Forge crafting | Recipes by forge tier: temper (+5% power, three times) and gem fusing at tier 1; reforge and sockets at tier 2; forging a new piece at tier 3. Costs are salvage materials plus gold. Gems: ruby, sapphire, emerald, topaz and onyx (damage vs one monster family), chipped, flawed and perfect, dropping from Grade III; three fuse into one of the next grade (27 Oct). |
| Smiths | Crafting takes in-game hours and needs a smith: a hero on Smith duty or a journeyman hired from Greywater for a daily wage. A legendary master craftsman (weaponsmith, armourer, gemcutter or runesmith) turns up by chance in town or on the road and can be employed for good on a daily wage (until let go or unpaid); the guild can keep all four. Masters work twice as fast and are better at their own craft (27 Oct, revised the same day). |
| Text and paging | Every text is shown in full, never cut short with an ellipsis; anything that does not fit goes on pages with clear left and right arrows. No scroll bars anywhere (27 Oct). |
| Ashen Cult | Threat 0–100, rising daily (faster as the guild's rank rises and while Grade III+ sites stir), falling with Grade III+ clears, urgent notices and cultists slain. 40: road raids; 70: Greywater prices +20%; 100: an assault on the hall (a raid defence against zealots). Held: threat to 35 and the houses' thanks; lost: threat to 60 (27 Oct). |
| Noble houses | Varrow (Grades I–III, recruits 25% cheaper), Ashcombe (IV–VI, a lent coach), Morrandt (VII–VIII, a vault ward +6% home advantage). Reputation 0–1000: Acquainted 100 posts patron contracts (+50% gold, 3 days), Trusted 600 grants the perk, Sworn 1000 (27 Oct). |
| Gatherings | A Guild Ball every 9–12 days (houses take turns) and a Harvest Fair every 14–18 days in Greywater's square, with rival guilds as guests, shown on the town map and told in the feed (27 Oct). |
| Names | Every hero, recruit, rival hero and guild leader has a unique name; the guild can be renamed (27 Oct). |
| The Company | The player's purview is the Company: the founders (up to 4), followed through towns, roads and dungeons. Every other hero is autonomous, in squads that take their own contracts, earn for the guild, defend the hall when called and can be promoted into the Company (27 Oct). |
| Beyond the end game | A new realm at a higher difficulty tier (the old Company become Legends with a lasting bonus), endless Ascension ranks after level 100, and Dynasty (heroes age and retire; heirs inherit). Built after M6 (27 Oct). |
| The Company's journey | The player guides only the Company's journey: when it is outside a dungeon at login, the player can choose where it goes next; everything at each place is autonomous, a live adventure to drop in on and watch. Every town and location is richly detailed, with NPCs and other guilds. Besides plentiful main cities, new places appear from time to time so places and people stay fresh. Scale: a Witcher 3-sized map, and more (27 Oct). |
| Company stand-ins | A wounded Company member stays home to mend; the fittest free hero (same class first) stands in until they are fit, then goes back to their squad (27 Oct). |
| Company journey control | Pick the next stop: whenever the Company is not in a dungeon, the player can name any charted site, Greywater or the hall as its next stop; without a pick the Steward chooses. The Company travels site to site and camps or rests in town, going home when the hall needs it, someone is hurt or it has been out a while (27 Oct). |
| Squads | Every party-duty hero outside the Company serves in an autonomous squad of 3–4 under a leader (up to 1 + Barracks tier squads). Squads take their own contracts (a touch under their level, never a Deathmark), settled by the summary model; they pay the guild, their kills count half towards the Bestiary, and threats or CALL HOME bring them back (iq-m5-012, 27 Oct). |
| The bigger world | Its own step after skills (iq-m5-014): more main cities, new places appearing over time, a much larger map (27 Oct). |
| Relics | One-of-a-kind relics with guild-wide powers, on only while on a podium (display only). Rare and never guaranteed: a boss, champion or named monster may carry one. Raiders can steal them; rival guilds hold relics too, which makes raiding them worth the risk (28 Oct). |
| Stash | The stash keeps relics and pieces that are an upgrade for some hero; everything else is sold at market or salvaged for materials (28 Oct). |
| Giant and world bosses | M6: after a cleared dungeon a massive boss may wait in the next room; the player decides whether the Company takes it alone, calls guild squads as backup, or enlists other guilds. World bosses appear at random. The monster builder makes them unique in size, scale and skills, never a bigger regular monster (28 Oct). |
| Pace and wounds | The guild's gold grows at the pre-squad pace (squads keep most of their takings); wounds last a day at most (28 Oct). |
| Dice in plain English | Luck is shown in words ("Lucky! Shrugs it off", "Spotted it"), never as D&D terms (28 Oct). |
| The deeper look | Look C: cast shadows, edge light and shade, darker wall bases, stone floor bevels and banded light pools, in the existing pixel style; weapons keep their own look (no dark edge), legendary and ancestral ones glow in their colour; every fire flickers (28 Oct). |
| Time away and renown | Time away slows the longer the absence (8 hours in full, then half pace to 2 days, then a quarter), and squads earn a quarter of their renown, so a long absence never leaps the guild up the ranks (28 Oct). |
| Dungeon weather | Weather by terrain, random per visit: fog and mist in marshes (less vision), rain, ash, snow and wind, each with a modest effect (28 Oct). |
| Infirmary and spa | Nurses tend the wounded; from tier 2 a spa and sauna with attendants behind the ward (28 Oct). |
| Skills and skill books | Ten skills per class, four carried: eight learned by level, two only from books. Ranks 1–5. Books come by chance from champions, named monsters, caches, a road hermit or a trainer in Greywater. A damaging skill takes the place of the next swing, and foes hold up a little more when skills are on, so at-level difficulty is unchanged (28 Oct). |
| The UI engine | One set of rules for every screen: the UI and scenes at 0.8 of their old size; sheets as tall as their content up to the BACK bar, paging only beyond it; heights ease between tabs; numbers tinted in body text; the dungeon chronicle up to three lines; no light ring outside dungeons and raids (28 Oct). |
| Weather above and below | Weather plays above ground: rain as a drizzle, rain or a downpour; a downpour or storm sends people under cover and slows travel. Underground it is only felt: seeping drips, flooded low rooms, marsh vapour, ash, frost, drafts. Never rain indoors (28 Oct). |
| Light and rooms | Light is cast by rays and stopped by walls and pillars, with soft edges. Rooms come in every size and shape (cells, galleries, great halls, L-shapes) in dungeons, the hall and towns. Wall dressing is spaced and never repeats side by side (28 Oct). |
| The wider world | A continent of five regions (Vellmarch, the Heartland, the Gloamfen, the Cinder Reach, the Frostspine) with six main places and six villages. Every town is bigger than the hall and full of people. The Company lives autonomously in a place (the life engine), and each activity gently moves the heroes, the guild, a dungeon, gear or a quest (28 Oct). |
| Getting about | Nobody has to walk everywhere: coaches on the main roads, riverboats on the Grey and the Sallow, ferries where roads cross rivers, ships along the coast. A journey takes the quickest way the purse allows, at local fares. Seasons stay in M6 (28 Oct). |
| Continuity | Everything must flow and make sense: nobody appears anywhere without travelling there; the wounded stay with the Company and travel with it to a temple or the hall; a continuity check plays guilds for weeks before each release and must find no breaks (28 Oct). |
| Towns as in Ragnarok | Buildings stay closed; homes never open; a key building opens only while heroes are inside or walking past (28 Oct). |
| Hero sheets | The Heroes list grouped into the Company, squads and the hall, READY or WOUNDED on the right, the job button for everyone else; the hero page as a paper doll with skills as tiles (designs A, 28 Oct). |
| A changing world | Monster lairs, newly found ruins, caravans, war camps and fairs come and go; new villages are founded now and then; a trading post sells other guilds' finds, and the Steward buys one clear upgrade every three days under the Arm purse (kept, 28 Oct). |
| Faster levelling | Level 100 should feel attainable, not a year away: level 10 in about a real day, 20 in about 3 days, 100 in about 2½ months (28 Oct). |
| Travel by day | On foot, by coach and by riverboat the Company travels from dawn to dusk and camps by the road at night; ships sail on; rain, fen and mountain roads slow it (28 Oct). |
| Trophy hall | Each trophy lifts resting mood 3/5/8% by tier, at most +25% (28 Oct). |
| Planned towns | Towns are planned, not packed: gates, main streets, an open square with a fountain in big cities, yards behind houses, churchyards, gardens; more places to visit (armourer, spa, tailor, bakery, counting house, gardens, churchyard) (28 Oct). |
| Round 2 sign-offs | All approved on 28 Oct, with notes: the Events and Quest Engine (more robust and detailed), puzzles and sprawling dungeons (smart, not repeating puzzle types across dungeons often, long enough to enjoy watching), rare skills (more variety; class skills unlocked earlier so mid and late play is about choices and gear), trophies shown neatly as they pile up, the end game with one more unique requirement, levelling a touch slower. |
| Skills, round 2 | Class skills come at levels 1, 3, 6, 9, 12, 16, 20 and 25; rank 2 still comes at the old levels (31 to 85). The Steward carries skills by use (party heal, crowd damage, a strong blow ahead of passives). Eight rare skills per class: 3 Mastery (tomes read at 60, 70, 80), 3 Legendary (deeds from level 50: a named monster, a Deathmark win or a Bestiary chapter, a relic on a podium), 2 Ascended (level 100 and the rite at the Ashgate). Every skill has its own icon and animation (28 Oct). |
| Trophy display | No Trophy hall: a rack of 3 by the hearth; tier 1: 6 wall mounts; tier 2: 12 and 2 pedestals; tier 3: 20, 4 pedestals and a centrepiece. Named monsters on pedestals, the most famous kill in the centre, the rest by grade from the door inward; the others in a chest shown as a count; a stolen trophy leaves an empty hook with a tag while it can be won back (28 Oct). |
| Levelling, round 2 | A touch slower (about 12%): Company level about 8 after 60 game days (28 Oct). |
| Ranks and item power | Approved as proposed: renown thresholds F 0, E 150, D 2,500, C 15,000, B 60,000, A 200,000, S 600,000, with the proving clear; item power 720 × 1.025^L − 90, gear up to the hero's level + 5 (28 Oct). |
| End game requirements | Reachable with time, the Steward steering towards them: the guild at rank S; the Crypt of Ash cleared; top guild (first among all rival guilds by renown for 7 in-game days running); a particular world boss slain (it appears at random, M6); and one more requirement drawn at random for each realm, changing from realm to realm. Legacy marks stay optional boons (28 Oct). |
| Zoom and motion | Pinch zoom on every view: dungeon, hall and town 1–3×, realm map 1–4× (starts at 2×), each scene keeping its own; smooth while pinching, easing to a crisp whole-pixel step on release; double tap toggles 2×. Sheets slide and fade in, tabs soften in, scenes fade through dark (iq-m5-011, 27 Oct). |
| Deathmark falls | A hero who falls in a Deathmark battle is gravely wounded, never killed: carried home, out for about a week, with a lasting scar (a trait with an upside and a downside). Nobody is lost for good in a fight (round 3, 28 Oct). |
| Worn gear | Gear never breaks but wears: mending takes a little time after hard fights (floors fought, a hero down, a loss, a retreat), run alongside the rest after a contract; only a contract waits for it; a smith shortens it (a town's smithy or armoury, the forward camp's smith, the hall's forge and whoever works it, a master's apprentice with the Company); the repairs bill stays (the user, 1 Nov; iq-m5-067j). |
| The Steward builds | The Steward builds rooms and hires recruits by the Charter's Purse, with gold sinks (hero wages, hall upkeep, repairs) shown on the Guild screen, and a Charter switch to keep building in the player's hands (round 3, 28 Oct). |
| End game pace | A casual player (about an hour a day plus time away) reaches the end game in about three months; renown is paced to that, rank thresholds unchanged (round 3, 28 Oct). |
| Hard but fair | Setbacks cost time, gold, mood and pride and leave marks, but never take a hero or a keepsake for good without a way back (28 Oct). |
| Deathmark calls | The Steward weighs the odds at the lair door against the Charter's bar; when you are watching, a card asks GO IN / FALL BACK and defaults to its call. Inside, the party tries to fall back when the fight turns, carrying its fallen, but not always successfully (cornered, the boss in the way, the slowest pinned). A retreat costs a share of the loot; the boss heals and remembers them (28 Oct). |
| Materials and salvage | The Steward buys short materials in Greywater at 2.5× their worth, and so can you. With a smith on site, unused gear is salvaged when the guild needs materials and sold when it doesn't (28 Oct). |
| Ageing | Dynasty, gentle (after M6): heroes age slowly over years of game time and retire with honours, never dying of age; an heir or apprentice inherits part of their level, a keepsake and the story; founders may stay on as mentors (28 Oct). |

| Decision | Confirmed |
|---|---|
| Shops | Always open (25 Oct). |
| Economy | Deliberately simple: fixed prices and occasional town events; nothing to manage (25 Oct). |
| Anti-grind | Only bad-luck protection on rare-drop farming quests; nothing else is limited (25 Oct). |
| Text | Custom pixel lettering drawn on the art grid, on slate-purple panels with title plates (replaces parchment, 25 Oct). |
| Camera | Isometric, Diablo-style, for dungeons, the guild hall and town; front walls cut away to low stubs; dark crypts lit by the party's light radius and fire (25 Oct). |
| Hero sprites | Cartoon proportions (about 1:2.5 head to body, big expressive faces) with layered costume detail (25 Oct). |
| App feel | Behaves like a native app: no text selection, dragging or zoom; edge to edge with the status bar handled (25 Oct). |
| M0 | Style test built and sent for review (25 Oct). |

- Review the item designs and tooltips
- Approve the M0 style test before game code starts
