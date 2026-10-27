# Ironquill loot (M2)

How items, the stash and the guild's gear work. The code is in `src/sim/items.js` (items), `src/sim/guild.js` (stash and guild) and `src/view/hud.js` (screens).

## Items
- **Ten slots:** weapon, off-hand, head, chest, hands, feet, amulet, two rings and a trinket.
- **Item power** sets the size of every number. It follows the dungeon grade and floor.
- **Rarity** sets how many affixes an item rolls and whether it has a unique power:

| Rarity | Affixes | Unique power |
|---|---|---|
| Common | 0 | — |
| Uncommon | 1 | — |
| Rare | 2 | — |
| Epic | 3 | — |
| Legendary | 3 | yes |
| Ancestral | 4, one of them greater (×1.5) | yes |

- **Affixes:** 24 stats in 5 tiers, 120 in all, pooled by slot. The tier follows item power, so Grade VIII gear rolls tier IV. Weapons lean to damage, armour to survival, and jewellery and trinkets to utility.
- **The 24 stats:**
  - **offence:** damage, attack speed, critical chance, critical damage, bane of bosses, bane of servants, armour piercing, life steal, opportunist (bonus damage to staggered foes)
  - **defence:** vitality, armour, block, thorns, draught lore (potions), mending (healing received)
  - **support:** healing power, warding, haste (cooldowns)
  - **utility:** fleetness, fortitude (saving throws), keen eye (perception), greed (gold), fortune (finer loot), quick hands (search speed)
- **Gear never raises acumen.** Saving-throw and perception bonuses from affixes are capped at +2 (saves) and +3 (perception), so gear can tip a roll but never decide it.
- **Unique powers (16):**

| Item | Power |
|---|---|
| Emberwake | Every fourth swing bursts in flame |
| Gravesplitter | Cleaves lesser foes |
| Whisperthorn | Pinning Shot recovers 40% faster |
| Emberheart Staff | Emberlance recovers in 9 seconds |
| Dawnbreaker | Heals splash to nearby allies |
| Wall of Saint Orra | Blocks one melee blow in five |
| Endless Quiver | Attacks 15% faster |
| The Unwritten Page | +15% spell critical chance |
| Crown of Ruin | +1 to saving throws; a natural 2 counts as a 20 |
| Mantle of Ash | Half damage from ash and rot |
| Gauntlets of Ruin | Critical hits deal ×2.4 |
| Treads of the Long Road | Moves 15% faster |
| Band of Sixth Dawn | +3 to perception checks |
| Heart of Hollowmere | Survives one killing blow per contract |
| Die of the Seventh Saint | Rerolls one failed saving throw per fight |
| Kingsbane | +30% damage to bosses (the Warden's drop) |

## The guild between contracts
- **Heroes keep their gear between contracts.** A new hero starts in a common and uncommon starter kit.
- **What comes home goes to the stash.** Anything the party carries home that nobody wears lands in the stash (60 slots), and the contract's gold goes into the coffers.
- **The Steward fits clear upgrades** from the stash before each contract. It never replaces a piece you put on a hero yourself.
- **When the stash is full,** the Steward salvages the least valuable unlocked pieces first and sells only if that isn't enough. Locked items are never touched.
- **Selling** gives a fixed share of an item's value.
- **Salvaging** gives materials for the forge (M5):
  - iron scrap (common to rare)
  - arcane dust (rare and epic)
  - grave essence (epic and up)
  - ember shards (legendary and ancestral)
- **Bosses scale to the party's whole kit**, so better gear makes fights faster rather than safer.

## Stash screen
- Opened from the **Stash** tab, which replaced Market.
- **The grid** holds 30 items per page across 2 pages and never scrolls.
- **Tap an item** to see:
  - its affixes and unique power;
  - which hero it would suit best and by how much;
  - a button for each hero who can wear it (it goes on from the next contract);
  - **Sell**, **Salvage** and **Lock**.
- **The hero sheet** shows all ten slots and full item details.

## Saving
The guild (heroes' gear, stash, gold, materials) is stored on the device and in the cloud save. Each contract also records the guild as it stood when the contract began, so replaying the contract from its seed gives the same result.
