# The north's dungeons, M6.8 to M6.11: the plan (helper of the main session, branch `work-m68-north-dungeons`, from `wall344`)

Source: `docs/designs/north-design.html` (N1 to N10 all A, section 4 "Dungeons" and the build order), the M6 roadmap, and the
user's direction of 29 Nov: northern dungeons more majestic by grade (wider halls and corridors, more foes, richer dressing and
set pieces), the grand ones larger again, and big monsters with true bodies of more than one cell.

The design numbered the north's builds M6.7 (land), M6.8 (great places), M6.9 (villages), M6.10 (dungeons I), M6.11
(dungeons II). M6.7 to M6.9 are built and live (iq-m5-343). This branch is the design's **M6.10 and M6.11** (the main
session's word of 30 Nov). The steps below were first written as "M6.8 to M6.11"; they are renamed to the design's numbers:
the old "M6.8" is **M6.10a**, the rest follows.

**Widened by the user, 30 Nov** (through the main session): about 110 lasting northern dungeons, not 58 (the design's 58 kept,
about 52 more so no stretch of the north is bare, weighted late: IV 18, V 20, VI 20, VII 20, VIII 22, and the mythic ones),
northern short-lived dungeons as the south has; three specials (the Wound in the Shatter, a tidal dungeon on the Skerry
Coast, the aurora vault in the Hoarfast); and "even more unique ones that the south does not have": at least ten
one-of-a-kind northern dungeons, each with a mechanic or form the south has none of, its own look, monsters, master, talk
and a reason in the north's lore.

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

## The steps as now built (the design's numbers)
- **M6.10a** (done, as "M6.8"): bodies, the 8 settings and the 4 epic ones opened, the 7 families and their art, majesty,
  the design's 58 sites in the data, talk, the handbook, dressing, the checks.
- **M6.10b**: about 52 more lasting dungeons (`sim/northdungeons2.js`, appended after the 58 so nothing moves), spread by a
  coverage pass so every northern place has a dungeon within a day's walk at most grades; northern short-lived dungeons
  (`sim/changes.js openSite` with the north's kinds and families, only once the north is open). Talk, tips, checks.
- **M6.11a**: the rough band per grade VII to X in the north, Karrowdeep's and the mythic gates seen in play, the pace guard.
- **M6.11b**: the three specials (below), each its own module, its sim and view, talk, a check.
- **M6.11c**: the northern uniques (below), each its own mechanic in a module of its own, talk, a check.
- **M6.11d/e**: G19 to G22 and CG3/CG4 after the dungeons (as decided before).

## The three specials (M6.11b)
- **The Wound in the Shatter** (Grade VIII, grand, mythic floors below): the largest dungeon in the game. A crater sinking
  floor on floor; a run there takes several in-game days, the Company camping inside (the long-dungeon camp,
  `sim/dungeoncamp.js`) on ledges between floors; three ways in (the Rim Stair, the Glass Chute, the Miners' Drift), each
  starting on a different floor; other guilds' parties working it at the same time (`sim/others.js`, met inside, racing or
  teaming by temperament) far more often than anywhere; the floor reached kept as the guild's record (`g.realm.wound.deepest`),
  a Hall of Fame line for reaching the bottom, where its own master waits (the Shardheart's elder, the Star Below, a great form
  of its own). The floors' look sinks from glassed basalt to raw star-glass to the star's cold heart.
- **The Tide Halls of the Skerry Coast** (Grade VI): entered only at low tide (the tide by the clock, two a day, said on its
  card and by the Steward, who waits for it); during the run the sea comes back on its own clock: the lowest rooms fill (a
  flooded cell is slow, then impassable), the party presses on, holds high ground or turns back; the layout shifts with the
  tide (passages under water at high tide, open at low). Finfolk and seals; the Finwife's daughter its master.
- **The Aurora Vault in the Hoarfast** (Grade VII): appears only on a winter night (Frostmoot to Candlemark) when the lights
  are up (seeded by the night), gone at dawn: a contract must finish by dawn or the party is put out on the snow with what it
  carries (a fall back without the loss). Inside, the light moves (sight wavers with the aurora's pulse), the Aurora Host
  and the Gaunt; a rare find: a piece of the lights (an aurora-touched item or a relic from the dealers' share).

## The northern uniques (M6.11c, at least ten; the south has none of these)
1. **The Creeping Glacier** (Fells, VI): its halls are cut in a moving glacier: the layout is seeded by the visit's month,
   so it is never the same twice; ice walls groan and a passage can close behind the party (a way shut, another opens).
2. **The Icebound Merrow** (Hoarfast, VII): a sunk ship frozen in pack ice, its decks tilted: a floor on a slant (walking
   uphill slower), holds full of frozen cargo, Finfolk and the drowned crew.
3. **The Stone Giant's Hollow** (Shatter, VIII): a dungeon inside a petrified giant lying in the snow: the rooms are its
   chest, skull and hand; its heart still beats (a pulse every so often shakes the floor, staggering whoever stands).
4. **The Deepbreak** (Hoarfast mines, VII): a mine that breaks into an older dwarf-hold mid-run: past a set floor the walls,
   foes and look change to the Mattock Kings' (karrow) and the lightless come up out of the dark.
5. **The Frozen Stair to the Sky-ruin** (Fells, VIII): a stair cut in ice up a peak to a ruin in the clouds; the wind
   pushes the party across open terraces (the Stormwings' gust as a hazard of the place, not a foe), the floors rising.
6. **The Lightwell Cave** (Rimefields, VI): lit only by the aurora through its ice ceiling: no torch is needed when the lights
   are up, and the dark is total when they are not (sight by the sky, read from the realm's clock).
7. **The Steam Hollow** (Deepweald hot springs, V): steam limits sight to a few cells; the warm rooms are rests (mending and
   stress let out as a camp's breather), the cold ones bite (the Gaunt).
8. **The Cathedral of the Drowned** (Skerry Coast, VIII): an ice cathedral where the sea's dead were laid: a choir of the
   drowned that sings (while it sings the foes are emboldened; silencing the singers first is the plan's job).
9. **The Whalebone Isle** (Skerry Coast, VII): the Finfolk's burial isle, reached by boat; ribs for walls, a skull for a
   gate; the dead rise as the tide turns (more foes each quarter hour inside).
10. **The Echoing Deep** (Shatter, VI): every sound carries: a fight is heard rooms away and draws the next room's foes
    (the notice reach doubled); a careful party (the Charter) goes slower and quieter.
11. **The Frozen Battlefield** (Rimefields, VII): an old war frozen in place: the dead of both sides in the ice thaw where
    fires are lit (a brazier lit by the party opens a way and wakes the dead round it).
12. **Moonhollow** (Deepweald, VII, the design's own site): the Moonborn's court: by the moon's phase (the realm's calendar) its wolves are
   men or beasts, and at the full the master turns at the start of the fight.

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
- [x] M6.10a (the old "M6.8"); walls and map-picture sheets in docs/shots/m68/
- [x] M6.10b 52 more (110 in all: IV 18, V 20, VI 20, VII 20, VIII 22, IX 8, X 2) and short-lived northern dungeons (sim/northdungeons2.js, sim/northtransient.js)
- [x] M6.11a band (north, 4 runs a grade: IV 4/4, V 3/4, VI 4/4, VII 4/4, VIII 4/4)   - [x] M6.11b specials in the sim (sim/northspecial.js: the tide, the vault's nights and dawn, the Wound's ways, depth, others and Hall of Fame line), talk, tips   - [x] M6.11c uniques (sim/northunique.js; tools/police/northunique368.mjs: every rule alone and six in play)   - [ ] M6.11d/e Armoury, collections

- Art redo (the main session, 30 Nov: the first pass read as blocks): the seven families taken from the user's sheets by tools/art/northref368.py, sheet docs/shots/m68/families-ref.png; waiting on the main session's word before laying them in.
