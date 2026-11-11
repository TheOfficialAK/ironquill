# Epic quests, step E4: foes and puzzles (branch `work-epicE4`)

Built for the coordinator to wire into the epic engine (E1 to E3) and the Karrowdeep pilot (E5). Nothing here is reached by
an ordinary contract: `node tools/determinism.mjs` prints exactly what the branch's base prints (diffed), and every realm
site's rosters, masters and puzzle plans are unchanged (the epic families have `epic: true` and no `SITE_SET` entry; the
new puzzle kinds carry `only:` and are kept out of the planner's fallback).

## What was built

**Four families** (`src/sim/monsters.js FAMILIES`, `epic: true`): `crag` (snow cat, great ram, crag wolf, cliff drake),
`lightless` (pale blind hunters with three heads, the deep crawler), `blight` (barkhusk with three heads, briar hound,
rot stag, ash moths), `rimeborn` (shapes of packed snow with three heads and an ice shard, flurries). Roles, names,
elements, forms, return lines, titles, lieutenant great forms (their kind drawn big), move words (`FAM_WORDS`), master
moves, minions (`run.js MINION`), tactics characters (`tactics.js FAM_STYLE`), foe fx (`view/foefx.js`), crowns
(`rigdata.js CROWN_AT`), tips with a HOW (`fam:*`, `trait:*`).

Their tricks (`src/sim/epicfoes.js`, costed by `x` so a monster still costs its slot):
- crag (x 1.05): a snow cat or crag wolf leaps from the rocks onto the hero standing furthest apart (once); a ram or a
  drake butts a hero up to 1.6 paces back onto walkable ground only (never off a cliff, never into a chasm), a chill.
- dark (x 1.0): a fighting Lightless wakes its unaware kin within 8.5 paces (5 if a rogue or ranger is in the party);
  their blows land at 0.8 on a hero within 3.2 paces of a mage, cleric or paladin, or anywhere when `opts.lantern`.
- rot (x 1.05): big ones lay a rotting patch (telegraphed, then burns for 4 s); fire weak .3; paladin and cleric blows 1.2.
- rime (x 1.06): each hit lays a stack (each +4% from them); at 4 the hero is frozen stiff (2.4 s chill); a stack melts
  every 5 s, all at once in the Paladin's aura or within 3.2 paces of a mage; brutes whirl a slowing gust; half the
  front line may lie hidden in the snow (as the wights sleep).

**Four great beasts** (`GREAT_BEASTS`, `greatBeastSpec`): the Storm Roc (crag; Storm Dive, Wing Gust), the Gnawer
(lightless; Through the Stone (burrows, under the rock and untouchable for 2.2 s, bursts up under the closest knot of
heroes), Bring Down the Roof, Stone-Grinding Jaws (softer beside a light)), the Grey Heart (blight; The Rot Spreads,
Grasping Briars; blessings hurt it more), the Hollow Wind (rimeborn; The Whiteout (rime on everyone), Ice Gale). Each on the
warden frame with its family's master move on its own timer, `k` .9 (the Gnawer .86 for its third move). Drawn at their
own size: `mg_crag_stormroc`, `mgc_lightless_gnawer` (76 x 48, its own canvas, on the crawl gait), `mg_blight_greyheart`,
`mg_rime_hollowwind`.

**Four settings** (`src/sim/settings.js SETTINGS`, `epic: true`, with `how`): `karrow` (kind `karrow`, walls built by
`view/wallart.js` style `karrow` with lit lamp niches `lampniche`), `rimeice` (kind `icecave`, blue ice), `weald` (open,
kind `weald`, rooted ruin), `fells` (open, kind `fells`, bedded rock with rime). Air for the two underground
(`settinglook.js AIR`); snow lying on the floor of `fells` and `rimeice` (`settinglook.js snowOf`, read by
`view/ground.js` through the look's `snow`).

**Ten puzzle kinds** (`src/sim/puzzles.js PUZZLES`, each 3 variants, `only:` its settings' kinds, `trek:` its trek
difficulty and hours lost): `cairns`, `snowbridge` (bridge role), `lampscript`, `relight` (device `pz_lamp`),
`lightwell` (levers), `cagelift` (device `pz_weight`), `singing`, `roots`, `bellwheel`, `icecross` (bridge role). The
older `bars`, `levers`, `flood`, `bridge`, `key` also fit the epic kinds (keys added only for the new kinds). Art in
`view/puzzleart.js` (`drawEpicBarrier`, `drawFloorLamp`, `drawWeight`; drawn by `view/world.js`), catalogue entries for
the two devices. `crossDone` and the bridge's hurt now read the puzzle's own kind (unchanged for `bridge`).

## Exports for the coordinator
- `greatBeastSpec(id, level)` (`monsters.js`): `{site: 'great:<id>', great, kind: 'boss', frame: 'warden', fam, look,
  layers, size, el, tint, glow, given: '', title, name, moves, sig: null, k, move, own, level}`. Use
  `newRun({finalBoss: spec.kind, bosses: {final: spec, lts: []}, ...})`. Also `GREAT_BEASTS` {id: {name, family, look,
  layers, size, el, k, move, own, what, words}} and `recordGreat(g, id, day)` for the Bestiary (`g.bestiary.great`).
- `epicRoster(fams, grade, seed)` (`monsters.js`): `{list, champ}` as `contractOpts(...).monsters`.
- `trekPuzzle(kind, heroes, r)` (`puzzles.js`): `{solved, by, say, cost, hurt}`; `say` is plain words with the dice word
  (e.g. "SPOTTED THE NEXT ONE: Wren finds the next cairn..."), `cost` hours (from the kind's `trek.cost`), `hurt` small.
- A run in an epic setting: pass `where: {set: 'karrow', kind: 'karrow', terrain: 'peaks'}` (kinds: `karrow`,
  `icecave`, `weald`, `fells`); optional `lantern: true` (the Company's lanterns, for the Lightless). See
  `tools/epicfoes190.mjs epicRun` for a working example.

## run.js changes (small and local)
New import of `sim/epicfoes.js`; `epicApi(run)` (a WeakMap'd helper next to `pzApi`); `newRun`: `run.lantern`;
`dressBoss`: `f.great`, `run.epic`; `hurt`: one line calling `epicHurt` when `run.epic` (and `epicAfter` before the
element block); `FT.rime`; `famTrait`: hands the four new tricks to `epicTrait`; `spawnMonster`: the Rimeborn may lie
hidden (not niched), sets `run.epic`; `dormantStep`: the Rimeborn's wake words; `bossAct`: one line calling `greatStep`
after the stagger check; `MINION`: the four families' minions.

Other edits: `endgame.js bestiaryMark`, `scholars.js`, `view/treasury2sheet.js`, `view/hud.js` (the Bestiary list
shows an epic family once met) leave the epic families out, so the end game and the scholars are as before.

## Numbers
`node tools/epicfoes190.mjs 2 5 50` (Grade V, level 50, the founders, three floors with the great beast at the end):
storm roc 2/2, Gnawer 2/2, Grey Heart 2/2, Hollow Wind 1/2; each trick and move shows in the chronicle. A small sample,
meant only as a sanity check (balance is rough by design); the coordinator's epic floors and grade will decide the band.

## Checks and shots
- `tools/police/foes190.mjs` (registered in `tools/police.mjs`: data and live).
- `tools/epicfoes190.mjs [runs] [grade] [level]`.
- `node tools/foeshots190.cjs <dir> [port]` (renamed at the merge); the shots are in `docs/shots/epic190/foes/`.

## Open questions
- Lieutenants of the epic families are their kind drawn big (no great forms of their own); masters are the great beasts.
- The rime's "fire" is a mage near by; a camp fire or a torch could lift it too if the epic's kit carries one.
- The Lightless's noise call wakes only kin already placed on the floor (no extra spawns).

## Checks run
- `node tools/determinism.mjs`: "same" everywhere, and its whole output identical to the base commit's (diffed).
- `MON=1 node tools/gradetest.mjs 6 3,5`: identical to the base commit's (Grade III 5/6, Grade V 6/6).
- `node tools/police.mjs --only=static,data`: 0 errors (the one warning, M6's giant bosses, is the base's).
- `tools/police/foes190.mjs` live: all four great beasts' runs finish; every trick and own move shows in the chronicle.
- The shots' header names the Pale Watch: the shots tool stages the epic settings through `__iq.testRun` on a realm
  site with `where` overridden (the epic engine will give its own header).
