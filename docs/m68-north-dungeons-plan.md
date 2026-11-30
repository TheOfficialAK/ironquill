# The north's dungeons, M6.8 to M6.11: the plan (helper of the main session, branch `work-m68-north-dungeons`, from `wall344`)

Source: `docs/designs/north-design.html` (N1 to N10 all A, section 4 "Dungeons" and the build order), the M6 roadmap, and the
user's direction of 29 Nov: northern dungeons more majestic by grade (wider halls and corridors, more foes, richer dressing and
set pieces), the grand ones larger again, and big monsters with true bodies of more than one cell.

The design numbered the north's builds M6.7 (land), M6.8 (great places), M6.9 (villages), M6.10 (dungeons I), M6.11
(dungeons II). M6.7 as built (iq-m5-352) already holds the land and all 26 places, so the dungeons take M6.8 to M6.11 here.

## What exists (read from the code, 30 Nov)
- 26 northern places, their roads and trails (`sim/world.js NORTH7_*`), opened from rank C (`sim/northways.js northOpen`).
- No northern dungeon. Mythic Grades IX and X exist with three southern dungeons (`sim/realm.js MYTHIC_ROWS`, `mythicTop`).
- Four epic settings (`karrow`, `rimeice`, `weald`, `fells`) and four epic families (`crag`, `lightless`, `blight`, `rimeborn`)
  met only inside epics (`epic: true`). Wall looks for them exist (`view/wallart.js`), realm-map pictures do not.
- Bodies capped at 0.6 tiles (`sim/bodies.js BODY.max`); paths are cell paths that ignore size (`sim/path.js`).
- Patrols (`sim/patrol.js`) only plan the plain floor's kinds and brute and skirmisher roles: they read built monsters too.

## The steps

### M6.8: foundations (nothing northern is offered yet)
1. Bodies of more than one cell: a foe whose drawn size is big (a master's great form, a giant, the Elder Stag) gets a
   footprint (`foot` 2 or 3 cells) and a radius past the old cap; it paths only where its whole footprint is open (a
   footprint-aware path in `sim/path.js`), its blows reach from its edge (reach + radius), the party stands round its edge,
   and the depth sort reads its footprint's near corner. Held by a check (`tools/police/bigbodies.mjs`: no big body inside a
   wall, the party reaches it, it reaches them, a floor still clears).
2. The twelve northern settings in `sim/settings.js` (eight new: starfall crater, the rootdeep, canopy ruins, eyrie cliffs, the
   ice-locked city, the ship-howe, sea caves, the lights ring; the four epic ones opened for ordinary sites, their epic
   puzzles kept to their own country), each its families, weights, kind, walls, floor, air and words. Wall looks in
   `view/wallart.js` (glassed basalt with skyiron spikes, root-bound earth with amber seams, living timber halls, weathered
   cliff with nest ledges, blue-iced ashlar, tarred longship strakes and turf, wave-worn sea rock with weed, frost-split
   menhir stone), airs in `view/settinglook.js`, pictures on the realm map in `view/realmart.js SITE_ART` (twelve new).
3. The seven new families in `sim/monsters.js` (the Shardborn, the Stormwings, the weald beetles, the Moonborn, the Gaunt,
   the Finfolk, the Aurora Host) with their bodies, roles, elements, traits (glance, gust, plate, turn, chill, tide, dazzle)
   played in `sim/run.js famTrait`, and the four epic families freed (their `epic` flag kept for the epics' own rules, a
   northern site breeding them by its setting).
4. Their art from the user's north sheets (`docs/art/north/01` to `07`): bipeds on the monsters' grid with three heads each,
   quads, crawlers and swarms, the seven masters as great forms front and back; a standalone script appended to the
   committed atlas (as `tools/art/append352.py` did), a contact sheet beside the references in `docs/shots/m68/`.
5. Majesty by grade for the north (`sim/dungeon.js`): a northern site's corridors and rooms a step wider than a southern
   site's of its grade, more foes a room by grade, a northern grand dungeon larger again (a floor more, rooms larger), and
   dressing groups and set pieces of each setting's own (`view/dundress.js`).

### M6.9: the 28 dungeons of Grades IV to VI
The design's list, each placed by its town or road (`sim/world.js`, after every older site so nothing moves), its setting,
its master (a family of its setting), its words; charted by the grade's own rank and only once the north is open; the
Steward weighs them by hours as any site. Talk, tips, the handbook page `north-dungeons`, the Bestiary's new chapters.

### M6.10: the 23 dungeons of Grades VII and VIII
The design's list with its grand ones (the Glacier Door, the Wind Gallery, the Throne of Whitecrown, Nightroot, the Grey
Court, the Crownfall, the Fallen Star, the Deep Strike, the Rime-sealed City, the Hungerhowe, the Finwife's Hall, the
Mattock Kings' Tombs), and Karrowdeep's side halls off the Underway, open only once the Long Dark has been walked.

### M6.11: the seven mythic dungeons and the close
The Sky Stair, the Heartwood, the Starwell, the Heart of the Ice, the World's Edge, the Deep Ship, the Unlit Kings (Grade IX
and X by `mythicTop`); the rank-by-rank road measured (the pace guard, a rough at-level check per grade); the CG4 masters'
trophies and the Bestiary marks.

### The Armoury and the collections scheduled alongside
G19 to G22 (the north's makes, bases and armour types; masterworks; northern legendary sets I; uniques and named epics) and
CG3 and CG4 are scheduled by their designs with M6.8 to M6.11. Decision (by recommendation, the dungeons first): they are
built after the dungeons are whole, as their own steps M6.11b and M6.11c, so no dungeon step waits on them; what is left is
said in each report.

## Decisions (by recommendation, no compromise on detail)
- D1. The design's step numbers are kept for the dungeons as above (M6.8 foundations, M6.9 IV to VI, M6.10 VII to VIII, M6.11
  mythic); the plan says so in every report.
- D2. A big body is a footprint of whole cells (2 x 2 for great forms and giants, 3 x 3 for the masters of grand dungeons),
  never a radius alone, so walls and doorways truly bar it; a doorway narrower than its footprint is one it cannot pass,
  so a big foe never stands in a corridor it cannot fit, and the floor generator widens the master's way in to fit.
- D3. Northern grandeur is a step on top of the grade's own widths (`widthsOf`) and foe counts (a quarter more foes a room
  from Grade V, a half more at VIII), and every check of the band is a quick one per grade, not long tuning.
- D4. The epic families stay `epic: true` for the epics' own tricks and budgets; ordinary breeding reads a new flag `north`.

- D2 as built. A big body (drawn size past 2.05 people, in a northern dungeon, never a scene or a raid) has a radius of
  .36 a person up to 1.3 tiles and a footprint of one cell either side of its own (3 x 3): it paths only where the whole
  footprint is open, keeps off walls by its radius, reaches from its edge (`dist` less its overhang), and where no way fits
  it holds its ground with the reason "too big for the way" (a doorway can hold it back). The floor needs no widening: the
  north's wider ways (D3) carry it. Held by `tools/police/bigbodies368.mjs` and its canary.
- D5. The end game's Bestiary mark leaves the north's seven out, as it leaves the epic four (`sim/endgame.js`), so the
  three-month road is unchanged; their chapters fill the Bestiary as any family's do.
- D6. All 58 sites went into the data in M6.8 (appended after every older site, so nothing moves); M6.9 to M6.11 are the
  grades' looks in play, the rough band check per grade, contact sheets of their walls and map pictures, and Karrowdeep's
  and the mythic gates proved.
- D7. Talk (`sim/northdeeptalk.js`): the deeps spoken of at the hall and in towns, each setting inside, each family met,
  a master too big for the doors; the handbook page `northdeeps` with four tips. The north's rooms dressed by setting
  (`view/dundress.js`) with seven new pieces of their own in `view/northprops.js` (rootknot, eyrienest, icestall,
  oarrack, creelheap, lightstone, canopyrail) beside M6.7's northern props.

## Progress (kept current)
- [x] M6.8 1 bodies   - [x] 2 settings   - [x] 3 families   - [x] 4 art (first pass)   - [x] 5 majesty   - [x] talk, tips, handbook, dressing
- [ ] M6.9   - [ ] M6.10   - [ ] M6.11
