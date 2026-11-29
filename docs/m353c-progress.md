# iq-m5-353 (session C): the Armoury Plan's southern part, G10 to G18

Branch `work-353c-armoury`, from `rel/iq-m5-343`. Kept current as the build goes.

## Done so far
- **G10 epic sets** (`src/sim/setdata.js`): the eleven of three pieces (Greywater Watch, Saltwatch Oilskins, Road Wolves' Colours, Reedcutter's Garb, Poacher's Lot, Candle Scholars, Bog-Lantern Charms, Pilgrim's Habit, Gravekeeper's Vigil, Low Kings' Pennies, Militia's Colours), `rar: 'epi'`, Grades II to IV from rank E, each its quest dungeon (all exist); drops by `sim/sets.js planSet` at each set's own grades, the Militia's from any master of II to IV; an epic set's piece takes the master's own find's place (`run.js dropLoot`, replace never add); a Pilgrims' Way stamp opens the Pilgrim's Habit early.
- **G11 beastcraft and the Great Hunt**: the Lesser Hunt (3) and the Elder Hunt (4), made at the forge from a part of a great beast the guild helped kill (`sets.js beastPart`, `craftPiece`, `stewardCraft`; `beasts.js huntEnd` through `sim/sethooks.js`); the Great Hunt over the beasts' prizes worn across the party (two: less from beasts and giants; four: first blows crit; six: the beast's moves slower, `beastfight.js` `A.fury`).
- **G16 Rift sets**: five of four (`src: 'rift'`, each leaning to one themed season) and the Hollow Regalia (ancestral, five, steps 3/4/5, the hardest Rifts from rank A), a Rift's sure piece now and then (`sets.js riftSetPiece`, `rifts.js riftSettle`).
- **G17**: the Slag Kings' Harness, the Grave-Lord's Regalia, the Winter Court's Grace.
- **Set powers** on the fight's hooks (`src/sim/armouryfx.js`: armDeal, armTake, armKill, armCast, armTrap, armStep; no dice of their own).
- **G12, G13 uniques** (`src/sim/uniquedata.js`): 15 for the bases that had none, 10 regional seconds (two a region, by the piece's hash in a dungeon of that region), 8 armour, 6 jewellery; their powers kept on POWERS but not enumerable (`u_<id>`), played by the same hooks (kiteShot, shove, tollbreak, returnFirst, toll, mireShot, frostBite, scorch, and the existing kinds).

- **G13 rival guilds' arms** (`src/sim/rivalarms.js`): the six great guilds' own piece, won in half the raids on their halls, ridden back for in a raid on ours; a power only against that guild.
- **G14 named epics** (`src/sim/renowned.js` NAMED, `src/sim/renownplay.js`): 20 masters' own pieces in place of the master's drop (likeliest on a first clear) and 10 won by deeds (the Lists, the Anvil Trial, the fair, the regatta, the Long Hunt, the Games, the auction), each once.
- **G15 masterworks**: 18, ten on the stands of the great towns' shops (bought in person), all now and then in place of an epic find in their region.
- **G18 makes and bases**: five regional makes (`src/sim/makes.js`, drawn by `view/namelook.js`), 17 new bases (`sim/bases.js`), their art.
- **Art** (`tools/art/armoury353.py`, from south 12 to 15 and x_items): 3,200 sprites laid in the right half of an atlas made 1024 wide (nothing moved; other sessions append at x 512 or more); every ancestral weapon gilded (268 re-laid). Contact sheets `docs/shots/armoury353/`.
- **The card, tips, handbook, talk**: the card's renowned block (maker, quirk, look); 101 tips with a HOW (`src/sim/armourytips.js`); handbook pages `named`, `beastcraft`; talk `renowned_piece`, `beast_forge`, `set_found` (FEATURES `iq-m5-353`, private); the forge's BEASTCRAFT on the MAKE tab; the name registry's `named epic` and `masterwork` tables.
- **Checks**: `tools/police/armoury353.mjs` (data: every power played, art, tips, beast parts, names; sim: replace never add; live: every new set worn whole and every southern unique carried in real contracts, 54 of 59 powers seen going off, the other five wanting a rare moment: below a quarter or 30% health, wet ground, traps in fog) and its canary; `tools/police/sets217.mjs` generalised for sets of three, four and five. Related checks run: item sets (data, sim, talk, live), every gear name its own, a played guild's pieces named once, the name is the look, sets look the part, a whole set noted once, set powers by type, the chase for sets, gear G1, G2, G3 (data and live), tooltips, how and the handbook, tooltip keys, language (tables and tips, talk for every new feature): 0 errors. Warnings left: three bard-on-healer-set reckonings (the card counts a bard's healing lightly) and the old six-set live check not dressing the new sets (covered by the new live check).
- **Grade test**: `SETWEAR=1` dresses each hero in a whole set of their type for the grade.

## Still to do
Balance measure (rough), preflight.

## Adapted from the design (to raise with the user)
- Saltwatch's Breakwater: "less from a master's or lieutenant's blows" (the fight has no general shove on heroes to shrug off).
- Riftwarden's Anchored: "the wearer and the ally beside take less while the floor lies under a condition" (reads the floor's conditions like the other Rift sets).
- The Gravekeeper's Vigil: healing on an ally below a quarter half again as strong (not "the first heal doubled").
- The Beggar King's Rags: foes overlook the wearer for the first seconds of a fight (the fight's target choice is the tactics engine's).
