# R6, richer units: scoped against today's art (30 Nov)

The plan (`docs/designs/units-art-plan.html` on `art-sample-330`, signed off 22 Nov, six decisions) was written against the
22 Nov atlas. Since then: armour redrawn with depth (work-345-armour, three batches), the Armoury's sets, uniques and named
pieces (armoury353, 199 named weapons and 196 named off-hands), off-hands from behind (offbacks23), the north's bases, gear,
people and families from the user's sheets, the great beasts and giants (beasts333b), the canines (canines330c), the epic
masters' great forms (great330b). U1 (the brighter base look) was dropped by the user: today's ramps and outline stay.

How it was judged: contact sheets of today's atlas (`python3 tools/art/r6sheet.py <repo> <out> <regex>`, both pages;
`tools/art/herosheet82.py` now reads page 2 too) beside the plan's sample (`docs/shots/art-sample/` on `art-sample-330`).
Atlas today: 10,503 sprites, page 1 1024 x 7,807, page 2 1024 x 192.

## What each U still needs

| U | The plan's bar | Today | Still to do | Sprites |
|---|---|---|---|---|
| U3 weapons and off-hands | 16 weapon and 13 off-hand bases by rarity and band in full detail (fullers, guards, wrapped grips, pommels, flanges, limbs and strings, carving, gems by rarity); 40 named; icons; floor sprites | Named and unique pieces: **met** (armoury353, G22; detailed, own designs). The north's eight bases: **met** (north19). The **southern bases are the gap**: swords a 1 px blade with a dot guard, axes a white blob, maces a knob, bows a bare arc, staves a stick; the epic glint is the only rarity mark. Their icons and floor sprites the same. | Redraw the southern weapon bases part by part for every calling, rarity and band, on today's canvas and anchor (the rig unchanged); then their icons (`ic_<base>_<rar>`) and floor sprites (`lf_`). Off-hand bases: shields, quivers and tomes were relit in 345 batch 3 and have backs; a lighter pass for rim, boss, device and clasp detail by rarity. Reference: **south_15** (sword, axe, mace, spear, bow, staff, dagger, shield by rarity; ancestral gold, not teal, the user's note). | about 1,040 hw, 200 ic, 130 lf; off-hands about 590 (lighter pass) |
| U4 armour | Bodies, bands, helms, gloves, boots with plates, trims, rivets, straps; legendary and ancestral trims and stones lit (decision 4); set pieces, path capes, crests, forms | **Largely met** by work-345-armour (bodies, helms, bands, gloves, boots relit with depth, plates and belts) and G21's helms. Set pieces (sets305, northsets21) and forms (forms319) drawn since. | Lit trims and stones on legendary and ancestral pieces where 345 left them flat (to be listed from a leg/anc sheet); the path capes `hc_` (17 fronts) and crests `hp_` (10), unchanged since iq-m5-082, given folds, lining and edge. | about 150 to 250, counted before drawing |
| U5 backs | Every U3 and U4 back | Weapons draw the same both sides (no `hw_ _bk`, by rule); off-hands have true backs (offbacks23). | Only the backs of what U4 touches (capes, trims). | about 60 to 120 |
| U6 the chunky berserker | `hashOf(name+'|brute') % 100 < 50`, Brynja always, `FAMILY.brute`, its own cut of every armour piece (A), an oversized axe | **Missing**: no `brute` anywhere. | The look test in `view/herolook.js`; `FAMILY.brute` in `view/rigdata.js`; the chunky body by skin tone with today's faces; the berserker's own cut of every piece it can wear (701 berserker sprites today: hb 112, hh 138, ha 42, hgl 15, hbt 30, hw 208, ho 63, st 93, fronts and backs) as `_brute` twins chosen by `gearLayers`; the axe oversized. Reference: south_12 to 14 (the berserker in fur with a huge axe, front, back, legendary). | about 700 new, page 2 |
| U7 townsfolk and household | Today's shapes exactly, detail added (aprons, belts, pouches, held tools), backs | The north's 34 townsfolk: **met** (from the user's sheets). Southern townsfolk (69 with backs), household (48) and nurses (10) carry iq-m5-082's detail: faces and clothes read, but belts, pouches, aprons, trims and held goods are thin beside the sample. | A detail pass on the southern `tf_`, `hs_`, `np_` on today's shapes, fronts and backs. Reference: south_16 to 18. | about 125 |
| U8 monsters and great forms | Today's shapes, detail and eye-fire, backs | Met: the great beasts and giants (334d), the canines (330c), the epic masters (330b), the north's families. **Gap**: the southern families' bodies, heads and weapons (`mb_` 66, `mh_` 154, `mw_` 13, `mc_`, `ms_`) and the older great forms (`mg_` from 067d and 080, about 22) still at iq-m5-080's detail, no eye-fire. | Detail and eye-fire on those, fronts and backs, shapes kept. Reference: south_01 to 11 (every southern family and master). | about 280 |

## The order

As the plan has it, with the scope above: **U3** (the biggest visible gap, every hero carries one), **U4** and **U5** (small
now), **U6** (the riskiest, the rig; clips of walk, sit, sleep, carried and every attack), **U7**, **U8**. Each family
drawn in a script of its own in `tools/art/` (r6weapons.py, r6trims.py, r6brute.py, r6people.py, r6monsters.py), a
contact sheet sent before each lay-in, laid with `lay368.py pack(..., page=2)` (page 1 untouched), the art checks run
(true backs, flat216, gearG1, heroes82, armour242, offbacks23, the pages; rig and stride154 for U6; bestiary81, beasts277,
monbacks209 for U8), the preflight tier before each push. View only: no sim, save or fight change.

Page 2's room: about 2,600 new or redrawn sprites at mostly 20 to 40 px fit well inside its 8,192 rows.

## Not in R6

U1 (dropped), U2 (glows and light pools; not in this brief), U9 (long furniture; its own release).

## What was built (30 Nov to 1 Dec)

| U | Built | Script | Sprites (page 2) |
|---|---|---|---|
| U3 | The 27 southern weapon bases by calling, rarity and band from south_15, with icons and floor sprites, on today's hand point. The off-hand bases were reviewed and judged met (work-345-armour's batch 3, offbacks23). | `tools/art/r6weapons.py` | 1,188 |
| U4 and U5 | The path capes and the raiders' cloak: folds, collar, hem and each path's device, front and back, silhouettes kept. Legendary and ancestral trims were already lit. | `tools/art/r6capes.py` | 32 |
| U6 | The chunky berserker: `isBrute` (Brynja always, 519 of 1,000 names); the rig's own family (`BRUTE`, `FAMILY.brute`, `PROP.cuts.brute`, `widen`), so every piece he wears is cut broad below the neck with the face kept; oversized axes and swords (`_bru`). | `src/view/herolook.js`, `rigdata.js`, `rig.js`, `gearart.js`; `tools/art/r6weapons.py` | 162 |
| U7 | The south's townsfolk, household and nurses, fronts and backs: folds, belt, buckle and pouch, neckline, each trade's own pieces from south_16 to 18. | `tools/art/r6people.py` | 122 |
| U8 | The south's 18 families' bodies, heads and weapons, the beasts and crawlers not redrawn since, and 19 older great forms: rim light and shade, each family's surface, eye-fire. Head backs were left as they were. | `tools/art/r6monsters.py` | 167 |

Lay-in: `python3 tools/art/r6lay.py <repo> <dir>` (each script writes PNGs and `anchors.json`). Checks added or fixed:
- `tools/police/brute346.mjs` and its canary.
- The true-backs and monster-backs checks now read each sprite from its own page.
- The proportions check covers the brute.
- `herosheet82.py` reads page 2.
