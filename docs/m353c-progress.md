# iq-m5-353 (session C): the Armoury Plan's southern part, G10 to G18

Branch `work-353c-armoury`, from `rel/iq-m5-343`. Kept current as the build goes.

## Done so far
- **G10 epic sets** (`src/sim/setdata.js`): the eleven of three pieces (Greywater Watch, Saltwatch Oilskins, Road Wolves' Colours, Reedcutter's Garb, Poacher's Lot, Candle Scholars, Bog-Lantern Charms, Pilgrim's Habit, Gravekeeper's Vigil, Low Kings' Pennies, Militia's Colours), `rar: 'epi'`, Grades II to IV from rank E, each its quest dungeon (all exist); drops by `sim/sets.js planSet` at each set's own grades, the Militia's from any master of II to IV; an epic set's piece takes the master's own find's place (`run.js dropLoot`, replace never add); a Pilgrims' Way stamp opens the Pilgrim's Habit early.
- **G11 beastcraft and the Great Hunt**: the Lesser Hunt (3) and the Elder Hunt (4), made at the forge from a part of a great beast the guild helped kill (`sets.js beastPart`, `craftPiece`, `stewardCraft`; `beasts.js huntEnd` through `sim/sethooks.js`); the Great Hunt over the beasts' prizes worn across the party (two: less from beasts and giants; four: first blows crit; six: the beast's moves slower, `beastfight.js` `A.fury`).
- **G16 Rift sets**: five of four (`src: 'rift'`, each leaning to one themed season) and the Hollow Regalia (ancestral, five, steps 3/4/5, the hardest Rifts from rank A), a Rift's sure piece now and then (`sets.js riftSetPiece`, `rifts.js riftSettle`).
- **G17**: the Slag Kings' Harness, the Grave-Lord's Regalia, the Winter Court's Grace.
- **Set powers** on the fight's hooks (`src/sim/armouryfx.js`: armDeal, armTake, armKill, armCast, armTrap, armStep; no dice of their own).
- **G12, G13 uniques** (`src/sim/uniquedata.js`): 15 for the bases that had none, 10 regional seconds (two a region, by the piece's hash in a dungeon of that region), 8 armour, 6 jewellery; their powers kept on POWERS but not enumerable (`u_<id>`), played by the same hooks (kiteShot, shove, tollbreak, returnFirst, toll, mireShot, frostBite, scorch, and the existing kinds).

## Still to do
G13 rival guilds' arms; G14 named epics; G15 masterworks; G18 makes and bases; art (`tools/art/armoury353.py`, ancestral weapons gold); card, tips, handbook, talk; name registry; checks; balance.

## Adapted from the design (to raise with the user)
- Saltwatch's Breakwater: "less from a master's or lieutenant's blows" (the fight has no general shove on heroes to shrug off).
- Riftwarden's Anchored: "the wearer and the ally beside take less while the floor lies under a condition" (reads the floor's conditions like the other Rift sets).
- The Gravekeeper's Vigil: healing on an ally below a quarter half again as strong (not "the first heal doubled").
- The Beggar King's Rags: foes overlook the wearer for the first seconds of a fight (the fight's target choice is the tactics engine's).
