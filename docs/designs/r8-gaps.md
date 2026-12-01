# R8 gaps: the five unnamed epic keepsakes (G24)

The Armoury Plan (G24) gives one keepsake at the end of each of the six northern epics but names only one: the Bell-Rope of Whitecrown (an amulet that rings once a fight to steady a shaken ally). Five more need the user's sign-off.

Rules for all six, as with the Bell-Rope:
- each is one of a kind and given once, to the hero who did most on the epic's last fight;
- each is in the legendary band at the epic's own grade, with ordinary rolled affixes;
- each has one small effect, capped, at most once a fight or a few points;
- its look is drawn on the hero and as its own icon and floor sprite;
- it never gives XP or renown.

Karrowdeep's side halls need nothing new: they already open as ordinary dungeons once the epic is walked (handbook page `karrowHalls`).

## The five, as recommended (A)

| Epic | Keepsake | Slot | What it does | What you see |
|---|---|---|---|---|
| The Long Dark of Karrowdeep | **The Lamp of the Ninth Level** | trinket | In a dark or lightless dungeon, the party's light reaches 2 tiles further and the bearer is never ambushed. | A dwarf-made miner's lamp of blackened brass at the belt, a small steady flame behind thick glass. |
| The Greenway to Larkspire | **The Leaf of the Quiet Glade** | ring | Once a fight, when an ally drops under a quarter of their health, they are healed for 8% of their health. | A ring of pale wood with one living leaf pressed under clear resin; it turns gold in winter. |
| The Lost Caravan | **The Caravan-Master's Seal** | ring2 | Road events go a little better: a toll costs 15% less, and the pack carries 2 more pieces. | A heavy bronze signet with the caravan's lost house mark, worn smooth. |
| The Starfall | **A Shard of the Great Star** | amulet | Once a fight, the bearer's first skill strikes 15% harder against the master or a lieutenant. | A splinter of glassy black star-iron on a cord, with a cold blue point of light inside. |
| Beyond the Hoarfast | **The Hoarfast Ward-Knot** | offhand charm | Frost damage taken is 10% less, and cold and winter roads never slow the bearer. | A knot of white whale-gut and ice-pale beads, rimed with frost, carried in the off hand. |

The Bell-Rope of Whitecrown stays as the plan names it (amulet, rings once a fight to steady a shaken ally).

## The option not recommended (B)

The five as looks only, with no effects: like a trophy, worn for the story alone. This is not recommended, because the plan calls them keepsakes in the gear list beside pieces that act.

## What building it adds

- the six pieces as `sim/keepsakes.js` (the effects read through the existing power hooks, `sim/powers.js` style, not enumerable);
- given by `epic.js` at the master's fall;
- art on atlas page 2 in R8's band;
- the card's line, tips, the handbook's epics page, and the talk (lines private);
- a check, with a canary (a keepsake given twice).
