# Equipment depth: the spec (signed off 7 Nov 2026)

The user, 7 Nov: "eight equip choices, all as recommended" (1A 2A 3B 4A 5A 6A 7A 8A). Source: the proposal page https://claude.ai/artifact/B6jwXbFDB5XaGm3QWSzs7K (its text below). Builds: G1 the card and weapons that differ (decisions 1, 2, 8) with G4 the loot moment and the haul (decision 6) riding along; G2 affixes and the bosses (3, 4); G3 the powers (5) plus its art; G5 sets (7).

Equipment Depth Proposal

Ironquill · a proposal for sign-off · 7 Nov 2026 · nothing here is built

# Equipment that matters

You said equipment feels underwhelming. It already has a lot underneath: item power, six rarities, 24 stats in five tiers, unique powers, gems and sockets, a forge, and loot that lies glowing on the floor. Most of that depth is hidden or flattened, though, and some of it is cancelled out in the fight. This page sets out what is there, why it falls flat, and how to make every piece worth reading, worth watching drop and worth fighting over. Each part has a few options, with one recommended.

The recommendation in one breath. Give every piece a proper card. Show what it does to the hero who would wear it, in damage a second, toughness or healing a second, with a green or red change against what they wear now. Make weapons differ by their base: a dirk is very fast, a war axe slow and heavy. Let good gear count against bosses, within a cap. Show each affix's range. Add ten affixes that do something you can see in an autonomous fight. Today every legendary sword is Emberwake: add a library of named legendary powers tied to each calling's skills, which the forge can learn and imprint, and keep the named uniques as rarer finds. Give each rarity a beam on the dungeon floor and a short call, and end each contract with a recap of the haul. Bring item sets forward from M6, with bad-luck protection on their own quests only. Keep gear unbreakable.

This comes to about five or six builds if everything is taken as recommended, and two builds for the smallest useful version.

## The decisions

Answer like 1A 2A 3B 4A 5A 6A 7A 8A. The recommended answer for each is marked in green.

### 1 · The item card

AOne full item card everywhere: the stash, a hero's slot, a piece on the floor, shops, the auction and the haul. It shows the main number with its change, the base's trait, affixes with their ranges, power, sockets, set, level, value, condition, who it suits best, and the Steward's reason, in a frame of the rarity's colour. It fits one screen and pages itself if it ever runs long. recommended

BA compact card (name, main number and change, affixes) with a DETAILS popup for the rest.

CKeep today's lines and only add the change in damage, toughness or healing.

### 2 · Weapons that differ

AA weapon's base sets its pace and gives it one small trait. A dirk is very fast, a broadsword steady, a war axe slow and heavy. A broad blade clips the foe beside, a mace staggers, a longbow reaches further. Damage a second stays within about 5% across bases, so no base is a trap. Armour kinds get a small trait too. recommended

BBases stay cosmetic. The card still shows damage a second, worked out from the calling alone.

### 3 · Good gear against bosses

AKeep today's rule: bosses and lieutenants grow to match the party's whole kit, so gear makes a boss fight faster but never safer.

BBosses match the kit expected at the contract's level, plus half of anything above or below it. A well-geared party has a real edge and a poorly geared one feels it. The edge is capped at about 10 points of win chance, so the three-month road holds. recommended

CBosses ignore gear entirely and follow only the grade.

### 4 · Affixes

AShow every affix's range and mark a top roll. Small values get a decimal (1.6%, not 2%). Add ten new affixes that act in the fight and show when they do: finisher, close quarters, far shot, bleeding, searing and chilling blows, skill-tied affixes, shoulder to shoulder, second wind, sworn friend and road-hardened. recommended

BRanges and decimals only, with no new affixes.

CAs today.

### 5 · Legendary and ancestral powers

AA library of about 45 named powers: four or five for each calling, tied to its skills, plus some any calling can use. A legendary rolls one power for its slot. An ancestral rolls the stronger version and a greater affix. Each power's name shows in the fight when it fires. Today's 19 named uniques stay as rare finds with their own art. The forge's Armourer's Roll learns a power when a legendary is salvaged, and the forge can then imprint it on an epic piece. recommended

BThe library and the names in the fight, but no Roll and no imprinting.

CKeep the 19 uniques, one for each kind of piece (every legendary sword is Emberwake).

### 6 · The loot moment and the haul

AA beam for every rarity from rare up, taller and brighter as the rarity climbs. Epic and finer pieces show a name plate while they lie on the floor, and you can tap any lying piece to read its card. A legendary, ancestral or set piece gets a short call ("ANCESTRAL!") and a gold line in the chronicle, and the finder reacts. Every contract ends with THE HAUL: every piece found, who wears it and what it changed, what went to the stash or the pack, and what was salvaged or learned. recommended

BOnly THE HAUL. The floor stays as it is (glow from rare, beams from epic).

### 7 · Item sets

ABring sets forward from M6 into this work. Start with six sets of four pieces, each with a two-piece and a four-piece bonus, and each with a home region whose dungeons drop them. Each set also has its own quest, and bad-luck protection applies only there (as decided on 25 Oct): the quest's runs make a piece more likely each time, and it always comes in the end. recommended

BKeep sets in M6 as planned.

### 8 · Durability

ANo durability, as you decided on 1 Nov: gear never breaks. The card shows the wearer's gear condition from the mending that already exists ("Condition: light wear, fit to fight"). recommended

BPer-piece durability that wears down and must be repaired. This would reverse the 1 Nov decision.

1A 2A 3B 4A 5A 6A 7A 8A

What gear is today

The item card, each rarity

Weapons that differ

Good gear against bosses

Affixes

Legendary and ancestral powers

Sockets, gems and the forge

The loot moment

The haul

The Steward's choice, in plain words

Item sets

Durability

Gear seen on heroes

Builds and guardrails

## What gear is today

I read sim/items.js, sim/forge.js, sim/gear.js, view/gearsheet.js, view/gearart.js, view/gearfx.js, view/floorloot.js, the loot code in sim/run.js, the stash and the results in view/hud.js, the item tips, sim/wear.js and docs/loot.md. There is more depth than it feels like.

PartStateNotes

Item power, six rarities, ten slotsbuiltPower follows the approved curve (720 × 1.025L−90); a hero can wear power up to that of their level + 5.

Affixesbuilt24 stats in 5 tiers, pooled by slot; 0 to 4 by rarity; an ancestral's first is greater (×1.5); each rolls within ±20% of its tier. The range and tier are never shown, and small values round away (1% life steal at 0.8 and 1.2 alike).

Unique powersthin19 in all, but one for each kind of piece: every legendary or ancestral sword is Emberwake, every mace Dawnbreaker. A legendary and an ancestral of a kind carry the same power. Powers act silently: nothing in the fight names them.

Weapon basescosmeticLongsword, dirk, war axe, recurve and the rest change only the art. The calling sets damage and pace.

ComparisonpartlyThe stash says "+37" (a weighted score, not anything a hero does). The slot popup shows health, damage a blow, armour and healing changes, but not attack speed, critical hits or powers. There is no damage a second.

Sockets and gemsbuilt, unseenFive gems in three grades, sockets cut at the forge (rare and epic one, legendary and ancestral two, one more with the gemcutter). The item lines never show the sockets.

ForgebuiltTemper (+5% power, three times), reforge, socket, fuse, forge a piece, masters, commissions.

Loot on the floorbuiltRare and finer pieces lie glowing where they fell. Epic and finer get a pillar of light, legendary and ancestral motes. The finder stoops, and the piece arcs into the wearer's hands.

RecappartlyThe contract's end shows the best six pieces that went to the stash. Pieces worn on the way are only counted ("4 upgrades").

Against bossescancelledBosses and lieutenants grow to match the party's kit (health to its offence1.35, blows to its defence1.1). A better piece makes a boss fight faster, never safer. This is the main reason an upgrade can feel like nothing.

Setsnot builtIn the design plan ("sets and comparisons") and on the M6 list, with bad-luck protection on farming quests.

DurabilitydecidedNo durability (1 Nov). Heroes' gear wears and is mended for a few hours after a hard fight (sim/wear.js), with a fit-to-fight threshold.

Today, from the game: Emberwake, an ancestral sword, on Brann's weapon slot. The lines are all there, but they don't show ranges, sockets, damage a second or anything the power does in the fight. The alternative's change is in health and damage a blow.
Today, from the game: an epic piece lying in the Miller's Barrow with its violet pillar. Rare pieces only glow, and legendary and ancestral pieces get the same pillar, a little taller.

## The item card, each rarity

One card, drawn in the game's own pixel letters, slate panels and rarity colours (taken from the code and the atlas). The frame grows with the rarity: none for common, a thin rule for uncommon, studs for rare, corner brackets for epic, a crest for legendary, and a double frame with a crest, gem and glow for ancestral. The mock-ups are 220 game pixels wide. In the game the card takes the sheet's width and pages itself if it ever runs past the screen, never with a scroll bar. Every line can be tapped for its tip with a HOW, as the tooltip rule asks.

The numbers are from real rolls at level 60 (makeItem, grade floor 2), for Brann the paladin unless the card says otherwise. Damage a second, toughness and the bases' traits are proposals.

### Anatomy, top to bottom

- Name in the rarity's colour, in the big pixel letters, with the icon in its rarity ring. Under it: rarity, base and slot ("Epic broadsword · weapon hand"), then item power.

- The main number for the hero the card is for. A weapon shows damage a second; armour shows toughness (how much it takes to bring them down); a healer's piece shows healing a second. Next to it is the change against what they wear now, green or red with an arrow. Under it come the blow and the pace: "51 to 71 a blow · 1.0 a second · Steady".

- The base's trait (decision 2), set off by a diamond.

- Affixes, each with a small icon by kind (red for offence, blue for defence, green for support, gold for utility) and its range on the right in faint letters. A greater affix is gold with a star, and a top roll gets a gold pip.

- The power of a legendary or ancestral piece: its name in orange capitals, then what it does.

- The set, if it belongs to one: its name in sea-green and the bonuses, lit for those the wearer has.

- Sockets, each as a small round setting, empty or with its gem and what the gem gives. Then the forge's marks ("Tempered twice").

- Who and what it's worth: who can wear it and from what level; what it sells for and what it salvages into; and the wearer's gear condition when it is worn.

- BEST FOR: every hero who could wear it, with their own change (only those it betters are green).

- The Steward's line in plain words (see below).

### Against what is worn

Two full cards side by side (as in your reference) don't fit a phone's width in the game's letters. Instead the change sits on the card itself, and a WORN NOW tab flips to the piece it would replace. Try the tabs:

THIS PIECEWORN NOW

The epic broadsword against Brann's mace. Every line that differs is marked on the WORN NOW side.

## Weapons that differ

Today a dirk and a war axe hit alike in the same hands. The proposal: a base sets the pace and one small trait, and the blow's size is set so that damage a second is about the same across a calling's bases (within 5%). The choice is then about how a weapon fights, not a hidden best pick. You see it in the fight: a rogue's dirks flicker, a berserker's war axe falls slow and heavy, a longbow ranger stands further back. The rig already has a blow for each weapon, so it only needs timing.

BasePaceTrait (a proposal; values small)

Dirk, Curved Dagger, Long KnifeVery fastDirk: +5% critical chance · Curved: blows open a bleed · Long knife: +10% from behind

Arming SwordFast+4% critical chance

BroadswordSteadyBroad blade: each blow clips a foe beside the target for a fifth of it

LongswordSteadyReach: strikes from half a pace further

MaceSlowFlanged head: staggers foes more often

FlailSlowAround the shield: ignores some of a foe's block

War Axe, Bearded AxeSlowWar axe: +10% to lieutenants · Bearded: hooks, slowing the foe a moment

Hand Axe, Throwing AxeFast (off hand)Throwing axe: one thrown at a fleeing foe

Longbow, Hunting Bow, RecurveSlow · Steady · FastLongbow: shoots from two paces further · Hunting: +10% to beasts · Recurve: +5% attack speed while kiting

Staff, Rod, CrookSteady · Fast · SteadyStaff: spells strike a little wider · Rod: casts a little faster · Crook: +5% healing done

Shield, Buckler, Kite Shield—Shield: block · Buckler: a counter-blow after a block · Kite: less from arrows and bolts

Plate, leather, cloth—Plate: takes a little less from blows · Leather: moves a little faster · Cloth: skills recover a little faster

Cost: a sim change (pace and trait by base, read by the fight's swing timer), the rig's blow timings, the card, and a policing check that damage a second stays within 5% across a calling's bases. Saves keep their pieces: the base is already in each piece's name, so old pieces gain their pace and trait as they are.

## Good gear against bosses

This is the root of "underwhelming". In sim/run.js a boss's health follows the party's offence (to the power of 1.35) and its blows follow the party's defence, both measured from the gear actually worn. So an upgrade to the Company makes the master tougher by about the same, and the win chance barely moves. That was decided in M2 to keep at-level contracts near 80%.

OptionA boss matchesWhat you feelRisk

A as todayThe kit actually wornUpgrades make boss fights quicker, never saferNone to balance; gear stays flat

B recommendedThe kit expected at the contract's level, plus half of the party's lead or lagA well-kitted Company wins more often and a poorly kitted one less, by up to about 10 points of win chance either waySmall. The edge is capped, and renown, ranks and grades still pace the road. Measured on the balance tools before it ships.

CThe grade onlyGear decides boss fights outrightA forge-heavy guild could outrun the three-month road. Not advised.

The ordinary floors already scale by level, not gear, so gear there is felt as it should be. B only changes masters and lieutenants. Checked with MON=1 tools/gradetest.mjs, tools/losstest.mjs and the long road on four seeds.

## Affixes

### Ranges and quality

Each affix line shows its range for that tier on the right ("15–22%"). Values under 10% get one decimal. A roll in the top tenth of its range gets a gold pip, and an ancestral's greater affix is gold with a star. A reforge at the forge says the range it rolls in. No hidden count is involved: these are properties of the piece, not of a quest or a floor.

### Ten new affixes that act in the fight

The current 24 are mostly percentages that never show. These ten each do something the party does on its own, and each has a small cue so you can see it work. They join the slot pools beside the old ones, at the same tier values, so an item's strength stays where it is.

AffixSlotsIn the fightSeen as

Finisherweapon, gloves+X% damage to foes below a third of healthA sharper hit spark on the killing blow

Close quartersweapon, chest+X% damage to foes within two pacesMelee callings' pick

Far shotweapon, gloves+X% damage to foes over four paces awayRewards the ranged keeping their distance (they already kite)

Bleeding blowsweapon, ringX% chance a blow opens a bleed for a share over 4 sRed drips on the foe

Searing / chilling blowsweapon, amuletX% chance to burn or slow (the existing elements)The element's mark

Skill-tiedhelm, amulet, off hand"Cleave hits 20% harder" or "Holy Light recovers 15% faster", for the wearer's calling onlyThe skill's cast, stronger

Shoulder to shoulderchest, bootsTakes X% less while an ally stands beside themA faint link between the two

Second windchest, amuletOnce a fight, below 30% health, heals X% over 3 sA green breath rising

Sworn friendring, trinket+X% damage while a bonded friend fights in the party (the existing bonds)Nothing in the fight; the hero page says who

Road-hardenedboots, glovesTheir gear wears X% slower (the existing mending)The condition line on the card

Unchanged: gear never raises acumen, and luck from gear still only tips a roll (saves +2 at most, spotting +3), told in plain words, never as numbers to beat.

## Legendary and ancestral powers

Today there is one power for each kind of piece, so the fifth legendary sword is the same as the first. The proposal is a library of named powers, each tied to a calling and its skills, so finding one is personal. A legendary rolls a power that fits its slot and the calling it suits, with a strength in a range shown on the card. An ancestral rolls the top of that range or the power's stronger version, plus its greater affix. The 19 named uniques (Emberwake, Dawnbreaker, Kingsbane and the rest) stay as rarer finds with their own art and fixed powers.

### A taste of the library

CallingPowerWhat it does

KnightOath of the WallBulwark lasts 2 seconds longer and shields an ally beside him for a third as much.

KnightSundering EdgeA foe hit by Sunder takes 15% more from everyone for 4 seconds.

PaladinSunward MercyHoly Light also mends the next most hurt ally for 40% as much.

PaladinHammer's EchoHammer of Judgement falls again a second later at half strength.

BerserkerRed HarvestA kill while raging adds two rage at once.

BerserkerSkyfall TremorThe leap's shockwave staggers foes twice as long.

RangerSplit FletchingDouble Shot looses a third arrow.

RangerPatient HunterHer first shot at a foe that hasn't seen her always strikes critically.

RogueViper's KissBackstab on a poisoned foe has a 25% chance to strike twice.

MageKindled SparkArc Spark leaps to one more foe.

MageRime GroundFrost Nova leaves the ground slick, slowing foes for 3 seconds.

WarlockHungering PactDrain Life also heals the most hurt ally for a third.

ClericBeacon's EchoBeacon of Light also wards its target.

BardEncoreBallad of Valour lasts half again as long.

AnyLantern-heartIn fog, flood and the deep floors, the wearer sees two paces further.

### Seen in the fight

When a power fires, its name rises over the hero in orange, as skill names already do in blue ("ARC SPARK"), and its effect is drawn in the power's own look. To keep the screen calm, each hero shows at most one power name every few seconds, and the first time a power fires in a contract it gets a chronicle line ("Brann's Sunward Mercy mends Wren too").

### The Armourer's Roll (the forge)

Salvaging a legendary teaches the forge its power, at the strength that piece had. The Roll keeps the best strength learned. At forge tier 3 the forge can imprint a known power on an epic piece, making it legendary, for gold, ember shards and a day's work. This gives a spare legendary a purpose and fits the rule that the stash keeps only upgrades: a legendary nobody wants is salvaged into the Roll, and the Steward says so. The Roll is also the "item codex" the design plan lists under collections, with a small lasting bonus for each calling's page filled. Larkspire's own enchantment (epic quests, 4A) would be one entry it can never imprint.

The Armourer's Roll on the forge's sheet (a mock-up). Powers learned, the best strength kept, IMPRINT on an epic piece.

## Sockets, gems and the forge

- Shown at last. Sockets appear on every card, as a round setting either empty or holding its gem in the gem's colour, with what it gives. A tap on an empty socket says HOW: cut at the forge (tier 2), and set from the GEMS tab or by the Steward.

- Tempering shown as a forge mark ("Tempered twice") and the master who did it, like a commission's line of history.

- Reforge says the range it rolls in before you pay, and lets you choose which affix to reroll. Today it always picks the one the wearer wants least, which can still be the choice offered first.

- Salvage with the Roll (decision 5) can also yield a power, not just materials. Sets (decision 7) salvage into a set's seal, and four seals buy a piece of that set you are missing from the forge, at its home's grade.

- No changes to gem values, fusing, masters or costs.

## The loot moment

The floor already does a lot. The proposal is to make each rarity read at a glance and give the finest a moment. Beams from rare up, each taller and brighter: blue for rare, violet for epic, orange for legendary, gold for ancestral, sea-green for a set piece, with a ring of light on the ground from legendary up. An epic or finer piece shows its name on a flat plate at its foot while it lies. A tap on any lying piece opens its card, and the game keeps running. A legendary, ancestral or set piece gets a short call over it (ANCESTRAL!), a gold chronicle line, and the finder's word ("Ooh, mine!", in their own voice). It is still the sim's own pick-up, so nothing about who gets what changes. Common and uncommon pieces keep their small sparkle, so rooms don't fill with clutter.
A mock-up over the same frame of the Miller's Barrow: rare, epic, legendary and ancestral pieces lying after a fight, with name plates, the call and the finder's word. The beams pulse and the motes rise.

Cost: view only (beams, plates, the call, a tap on a lying piece). The beams join the light-cast system as the glow does today. The one sim touch is a chronicle line.

## The haul

The end of a contract says what came of it: every piece in order of rarity, who wears it and what changed, what went to the stash or the pack, and what was salvaged or learned for the Roll. A tap on any row opens its card. It replaces "BEST OF WHAT CAME HOME" and the bare "4 upgrades". After time away, the same list sits in "Since you left", folded by contract.

THE HAUL at the end of a contract (a mock-up), in the results panel's style.

## The Steward's choice, in plain words

Today the Steward fits a piece when its weighted score for that calling is more than 2% above what is worn (by power, the affixes the calling wants, a unique power and set gems). It never fits over a piece you chose unless you allow upgrades, and it follows the Charter's GEAR switch. The rule is good. It just isn't visible. The proposal keeps it and says it with the card's own numbers:

- The Steward judges by the seat the hero fills: damage a second for a hero who fights, healing a second for a healer, toughness for whoever holds the front (a paladin weighs both). It fits a piece only when that number rises by more than 2%.

- The card's last line gives the reason: "The Steward would put it on Brann: +17% damage a second, and nobody else gains more." Or: "The Steward would sell it: nobody here wears it better." Or: "Kept for Wren: the Steward will not sell it or give it to anyone else."

- The feed says the same when it acts: "The Steward fitted Emberwake on Brann (+37% damage a second); his mace went to the stash."

- The stash still keeps only upgrades. A piece nobody would wear better is sold or salvaged as now, after its power is learned if it is a legendary.

## Item sets

Sets are in the design plan ("sets and comparisons") and on the M6 list. They would fit this work, because they need the card, the powers and the forge's seals. The proposal is six sets to begin with, four pieces each: one per region plus the wanderers', each leaning to two or three callings. Each has a two-piece bonus (a stat) and a four-piece bonus (a set power, like a legendary's). Set pieces sit in the legendary band, in sea-green.

- Where they come from: any Grade V or harder dungeon in the set's home region, rarely; and the set's own quest.

- Bad-luck protection, only on the set's quest (the 25 Oct decision: nothing else is limited). Each run of the quest's dungeon without a piece makes the next more likely, and a piece always comes in the end. The card and the journal never say how many runs that takes.

- Seals: salvaging a set piece you already have gives its set's seal, and the forge turns four seals into a missing piece.

- Seen: a set's look on the hero (a shared trim and colour on the four pieces, through the art pipeline), and the set lines lit on the card as pieces are worn.

## Durability

Your reference shows "Durability 100/100". On 1 Nov you chose that gear never breaks but wears, and is mended for a few hours after a hard fight, with a fit-to-fight threshold since 3 Nov. That works well for an autonomous game: nobody misses a broken boot on a run they were not watching. The proposal keeps it and puts it on the card, for the worn piece only: "Condition: light wear, fit to fight (mended by 16:00)". Road-hardened (decision 4) gives the affix a reason to exist. Per-piece durability would bring back the chore you ruled out.

## Gear seen on heroes

Done well already: every calling wears its armour by rarity and band, with weapons and off-hands for every base and calling, the uniques' own designs, gloves and boots (iq-m5-063), a glow on legendary and ancestral weapons, and portraits with helms (iq-m5-082). Gaps worth closing with this work:

- Generic legendaries need art if decision 5 is A: a legendary of a base without a unique design would wear the epic art with an orange trim and runes. That is an art pipeline pass (icons, floor sprites and in-hand layers by base).

- Set trims (decision 7) on the four pieces.

- Gems in sockets could show as a glint on the worn piece's art (a pixel or two in the gem's colour). This is optional.

- Pace (decision 2): the blow timings per base in the rig.

## Builds and guardrails

G1
The card and weapons that differ (decisions 1, 2, 8). One card component used everywhere it is needed. Damage a second, toughness and healing a second, with their changes. BEST FOR and the Steward's line, sockets, forge marks and condition shown, rarity frames drawn in canvas, and the bases' pace and traits. Tips with a HOW for every new term, plus a handbook page "Reading gear". One build.

G2
Affixes and the bosses (decisions 3, 4). Ranges, decimals and top rolls; the ten new affixes with their cues; the boss match changed and measured (grade tests, losses, the long road on four seeds). One build.

G3
The powers (decision 5). The library of about 45 powers, their names and looks in the fight, the Armourer's Roll and imprinting, and old saves' uniques kept. The art for generic legendaries goes through the art pipeline. One build, plus one for the art.

G4
The loot moment and the haul (decision 6). Beams, plates, the call, a tap on a lying piece, THE HAUL, and Since you left. Can ride with G1, or be its own small build.

G5
Sets (decision 7). Six sets, their quests with bad-luck protection, seals and set trims. One build.

All as recommended: 5 to 6 builds. The smallest useful version (1A 2B 3A 4B 5C 6B 7B 8A) is 2 builds: the card with its numbers, ranges, sockets shown and THE HAUL. Where it goes in the order (after the 23 points now in flight, before or after the epic quests) is your call.

### Guardrails kept

- The item power curve and the equip limit are as approved: 720 × 1.025L−90, worn up to the power of level + 5. Affix tiers and values stay; new affixes use the same tier values.

- Balance is not fussy: the boss change is capped and measured; damage a second within 5% across bases; powers sized like today's uniques. At-level wins stay about 80% for an at-level kit.

- Nothing the design hides is shown: no rooms, quest steps, unlearned skills or how many runs bad-luck protection takes. A set shows the pieces worn, which you can see anyway.

- The dice rule: gear's luck is told in plain words ("a little luckier shrugging off spells"), never as numbers to beat.

- The stash keeps only upgrades. Kept-for and chosen-by-you are untouched. Gear changes hands only in one place, never inside a dungeon.

- One screen, paged, never a scroll bar. Numbers tinted in body text, typesetter line breaks, and a tip with a HOW on every new term, under the policing's checks (UI audit, tips, handbook).

- The sim stays seeded and deterministic. Beams, plates and calls are view only.

Mock-ups drawn live in your browser with the game's own bitmap letters (from gfx/font.js), Jersey 10, the slate and plate panels and item icons from assets/atlas.png, and the colours from view/hud.js. The two "today" images and the dungeon frame are screenshots of the game at iq-m5-140.
