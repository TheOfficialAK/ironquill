# iq-m5-193 lushness and realism pass: true back views and the armour bands

My part of the lushness and realism pass covers two things: true back views (agreed 1 and 2 Nov) and armour bands that read clearly on the heroes (agreed 1 Nov). View only: the sim is untouched.

## 1. True back views

### Before
A figure walking up the screen was drawn from its front. `backData` in `src/view/rig.js` read the colours round the face and painted over it in the hair's colour. Everything else stayed the front: buttons, buckles, emblems, laces, the breastplate's ridge, the nasal, the visor slit, the beard's outline, the mage's front panel and the cleric's cross. The ranger's cloak only showed on the far side. The people of the realm (townsfolk, household, nurses) were never shown from behind. They walked up the screen face-on and could not sit facing away.

### What was built
Every layer of a hero and every person of the realm now has a back drawn of its own. Each back is registered as `<front name>_bk` with the front's own anchor, so the rig can swap it in without anything moving.

| Layers | Back | What is seen from behind |
|---|---|---|
| `hk_<tone>_<face>` (48) | `hk_..._bk` | the scalp in the one sun, the ear on the near side, the nape, the spine and shoulder blades, the backs of the knees, the heels; the arms' shading swapped (the far arm of the front is the near one from behind, and the rig draws it over the body) |
| `hr_<style>_<col>[_c]` (180) | `hr_..._bk` | the whole back of the head covered: crop and spiky with the clipped nape, long hair drawn in at the nape and spread over the shoulders, a tail down the middle, a bun on the back of the head, two war-braids with red ties, a crest down a shaved head, wavy ends, a bald man's fringe; `_c` shows everything below the crown, because the headgear is drawn over it |
| `hb_<calling>_<rar>` (45) | `hb_..._bk` | knight: a backplate with the spine's groove and strap rivets, the surcoat's back seam, the mail coif's fold; paladin: the sun on the surcoat's back; berserker: the harness crossed over the back with a ring, the sash knotted at the side, the fur lower; ranger: the cloak over the back from shoulders to knees with the hood lying on it; rogue: straps crossed and buckled, the scarf's knot and its ends; mage: the robe's back seam and its hood lying down; warlock: the high collar round the back of the neck; cleric: the scapular plain at the back; bard: the doublet's back seam, the half-cape over the back. No buttons, buckles, gems or front emblems on any back. |
| `hh_<calling>_<rar>[_3]` (90) | `hh_..._bk` | the kettle's rivets and dome seam; the nasal helm's seam and neck guard; the bascinet's aventail closed behind, or its tail lames; the great helm's riveted seam and lacing (no sight, no breaths); the sallet's comb to its flared tail; hoods and cowls whole with their seams; the rogue's mask as a tie only; the mage hat's cone seam and the knot of its band; the circlet's clasp with no stone; the headband's knot and tails; the pelt's spine and the backs of the ears; the horned helm's neck guard; the mitre's two lappets; the beret's bow |
| `ha_<calling>_<rar>_<band>` (90) | `ha_..._bk` | see section 2; a culet stands in for the tassets, straps cross the other way, a knife lies across the small of the back, a sigil is worked on the mantle |
| `hbt_<calling>_<rar>_<band>` (135) | `hbt_..._bk` | the heel catching the light, the toe pointing away (shorter); no sabaton point or gilded toe caps |
| `hc_<path>` (15) | `hc_..._bk` | the path's cape over the whole back, gathered at the shoulders, with its folds |
| off-hands (90 `ho_..._bk`) | | the quiver slung across the back from hip to shoulder with its fletchings above the shoulder; a shield's back (planks, the arm straps, the rim); a lute's neck and pegbox over the shoulder with its strap down the back (every material, band and unique of these kinds) |
| `tf_`, `hs_`, `np_` (61) | `..._bk` | the same figure from behind: no beard; apron strings tied in a bow at the small of the back (a bib apron's strap over the nape too); a shawl falling to a point; the robe's hood lying down; the coif and wimple whole down the nape; a cap without its peak; the bandana's knot; the miner's candle flame over the crown; a satchel's strap over the back; a nurse's cross, a steward's chain and a wench's laces left off |

That makes 754 backs. Nothing already in the atlas moved, and the front of every layer is pixel for pixel as before except the armour pieces changed in section 2. I checked this by comparing every old sprite against the new atlas.

Some layers are deliberately not drawn twice. `HERO_ART.backs` in `src/gfx/atlas-meta.js`, written by `tools/art/backs191.py`, lists them:
- **`none`** (hidden from behind): beards (`hd_`).
- **`same`** (reads the same either side):
  - gloves (`hgl_`, a hand of two or three pixels)
  - the paths' crests (`hp_`)
  - tomes, hatchets and daggers in the off hand
  - the harp held at the side and the buckler on the fist
  - the unwritten tome, Ravenbite and Nightfang
- **`dup`** (backs that came out identical to their fronts and were dropped): empty, and the police check fails if anything ever lands there.

Every other look keeps the old way (`backData`). That is the monsters (no built family shows the faces' eye colours, so nothing on them changes) and the oldest single-sprite figures that still carry a face (`knight`, `knight_idle`, `ranger`, `mage`, `cleric`, `bones`: the fallbacks from before iq-m5-082).

### How it is drawn and composed
- `tools/art/heroes82.py`
  - The back pass flag `_BK` and the kit's `bk()`. While the flag is set, `reg82` registers `<name>_bk`.
  - Back branches added to `sleeve` (shading turned), `shoes`, `belt`, the nine bodies (with the new `b_ranger_back`), every headgear, `ha`, `boots`, the paths' capes, `quiver`, `shield` and `lute`.
  - `off_backs` (exported in `_H82_ARMS`).
  - In the townsfolk: `person`, `sleeve`, `apron`, `hat`, `held` (lute, satchel), the shawl, the tunic's seam and the robe's hood. Front-only details are wrapped in `front()`.
  - With the flag off, every function draws exactly as before.
- `tools/art/backs191.py` (new, exec'd last by `tools/art/sprites.py`, so nothing earlier in the atlas moves):
  - `head_back`, `nude_back` and the hair backs `BACK_HAIRS`, with `under_cap_back`
  - runs `_H82b`, `_H82c`, `off_backs` and `_H82e` with the flag on; the townsfolk are drawn with the back of the head and hair injected into `_H82_PEOPLE`
  - writes `HERO_ART.backs` and drops any back identical to its front, listing it under `dup`
- `src/view/backs.js` (new, added to `SHELL` in `sw.js`):
  - `backName(n)` gives the layer's `_bk`, the layer itself, `''` (hidden) or `null` (no back).
  - `backLayers(names)` gives a look's layers from behind in the order they are seen. A path's cape goes over the back, under the hair and the headgear. It returns `null` if any layer has no back.
- `src/view/rig.js`:
  - `buildLook` composes `backLayers(bodyN)` through the same build (`rebuild`) and the sturdier cut (`squat`) as the front, as `L.B`.
  - The look's box holds the back too, `L.trueBack` is set, and the fallback `backData` stays for looks without one.
  - An off-hand seen from behind is `L.OB`, used for the 'back' set in `setOf`.
  - A crowd (people, children) is now seen from behind when it has a true back (`crowd && !L.trueBack`). Before, crowds were front-only to save frames.
  - A sitter on a seat that faces away (`e.seatView === 'back'`) sits with their back to the eye. Every person now has a back, so `e.noBack` no longer keeps anyone off those seats.
- `src/view/rigdata.js`: **not changed.**

### Atlas
- Before: 512 × 3144 (1,609,728 px), 2,536 sprites.
- After: 512 × 3569 (1,827,328 px), 3,290 sprites.
- That is +425 rows, +13.5 % pixels. The PNG is 577,903 bytes before and 711,026 bytes after (+23 %).
- The rig's LRU budgets (`LOOKS` 2.2 M px, `RIG_BUDGET` 2 ms) are unchanged. A look's `px` still counts its back (`CW*CH*7`).

## 2. Armour bands that read

### What was unclear
I lined up every calling's armour at unc 1, unc 2, unc 3, rar 2, epi 2, epi 3, leg 3 and anc 3, front and back, at 4x and at 1x (`tools/art/backsheet191.py`).

- **Band 1 against band 2** could not be told apart for any calling. Band 2 added:
  - for the knight and paladin: a gorget and two small shoulder cops inside the outline
  - for the berserker: a light fur mantle the same colour as the fur the body already wears
  - for the ranger and rogue: a quilted collar and one small pauldron, in near-black colours for the rogue
  - for the mage and cleric: a mantle a shade lighter than the robe, hidden under a long beard
  - for the warlock: a mantle in the robe's accent
  - for the bard: a sash (this one read)
- **Band 3** read for the knight, paladin and berserker (plate, great helms, horns) and the ranger and bard (capelets). It did not read for:
  - the rogue (a capelet the colour of the hood)
  - the mage (a collar hidden by the hair)
  - the warlock (a collar in black)
  - the cleric (a cloth mantle)

### What changed (`ha` in `tools/art/heroes82.py`)
The rule now is:
- band 1 is the clothes alone
- band 2 adds a medium layer that changes the figure's value
- band 3 changes its silhouette

| Calling | Band 2 | Band 3 |
|---|---|---|
| knight, paladin | gorget, spaulders past the arm's edge with a dark lame under each, couters on both elbows | great pauldrons raised above the shoulder line with two lames and a lit flange, couters with trim, knee cops and tassets (a culet from behind) |
| berserker | a grey mail byrnie over the chest and upper arms, the harness over it, the light fur mantle | the byrnie, a heavy dark pelt, an iron spaulder with spikes, a chain across |
| ranger | a darker studded brigandine over the jerkin (steel rivets), a quilted collar, leather cops on both shoulders | the brigandine, a capelet trimmed at its hem, leather spaulders studded with steel |
| rogue | a studded vest, a bandolier of throwing knives (a strap and a knife across the small of the back from behind), the collar, leather cops | the vest and knives, a capelet with a light trimmed hem, studded spaulders |
| mage | a mantle deeper than the robe with a trimmed hem and brooch (a sigil on its back), a broad girdle with a scroll case at the hip | the mantle longer, the standing collar and gem, a stole of the trim's colour down the front |
| warlock | the mantle in the accent colour with trim, the girdle and scroll case | the tall collar, a bone pauldron with a skull on the near shoulder |
| cleric | a cloth mantle and the stole (the stole round the back of the neck from behind) | a mail tippet over the shoulders, the stole over it, the standing collar and gem |
| bard | the sash (the other diagonal from behind), a puffed shoulder | the half-cape with fur at the collar and a trimmed hem (wider over the back) |

The other layers are unchanged: the clothes, helms, gloves and boots and their rarity colours. The shots compare the old fronts, the new fronts and the new backs for each calling, with the same at 1x below them.

### Open questions on the bands
- At 1x the band 1 to 2 step for the knight is still the smallest step of any calling. The steel shoulders sit on steel mail. I can make the knight's band 2 a coloured brigandine instead if you want a louder step.
- The founders' faces dominate the mage's and cleric's chests (Odrin's long white beard covers most of a mantle). The step there is carried by the girdle, the case and the band 3 stole.

## Frame times (the machine is shared: the timings swing between runs)
All runs were on this machine at its own speed, with other helpers' checks running beside them, so the numbers swing from run to run. Each was measured with the old atlas and rig swapped in, then with the new ones.

| Measure | Before | After |
|---|---|---|
| `tools/rigbench65.cjs` µs a figure, walking (3 runs) | 26.0, 25.6, 32.1 | 28.3, 22.3 (lazy back) |
| the same, walking away up the screen (`rigBackUs`, 3 runs) | 37.1, 24.9, 23.8 (the old covered face) | 23.2, 23.2 |
| the same, idle | 15.8, 13.0, 13.4 | 18.1, 17.1 |
| `tools/fightperf65.cjs` p50 / p95 ms (seeds 31, 44, 57) | 23.7/37.1, 27.8/47.7, 18.5/45.5 | 19.0/35.0, 20.5/41.4, 17.6/48.1 |
| `tools/townperf.cjs` Greywater, still: p50 ms, draw ms | 37.1, 10.3 | 34.2, 9.4 |
| Greywater, panned right: p50 ms, draw ms | 51.4, 16.3 | 49.8, 16.2 |
| Greywater, panned at 1.6x: p50 ms, draw ms | 17.5, 2.3 | 18.1, 3.0 |

The first version composed every look's back as soon as the look was built. Greywater's draw rose by about 6 ms panning, because every person newly in view paid for a back they might never show. Now a back is composed only the first time the look is seen from behind (`L.mkB`, inside the rig's frame budget), and the town's frame times match the old ones within the noise.

## Checks
- `node tools/police.mjs --only=static,data,world`: 0 errors, 1 warning. The warning was already there: the rules ledger's giant bosses, M6, not built yet. The new data check "true backs (iq-m5-193)" (`tools/police/backs191.mjs`, in the rules ledger under Polish and facing) reports 744 backs drawn of 744 wanted and 135 composed looks checked. "heroes, people and gear (iq-m5-082)" passes.
- `PORT=19304 node tools/police.mjs --checks="feet never slide|people lit as a whole|the rig and scale|true backs (iq-m5-193)|heroes, people and gear (iq-m5-082)"` after the last rig change: 0 errors, 0 warnings.
- `node tools/heldlight82.cjs 19304`: "held lights match".
- `node tools/determinism.mjs`: "same" on all 23 cases (seeds, rosters, weather, quests, ladder, grand, night camps). View only.
- Every sprite in the old atlas compared with the new one: unchanged except the 81 armour pieces changed on purpose (`ha_`).
- Engine pass `node tools/enginepass.mjs --since origin/main --engines=world,lighting,ui` (table below).

| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |
|---|---|---|---|---|---|---|
| ui | 36 | 62 of 71 | 0 | 3 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |
| world | 49 | 98 of 104 | 0 | 2 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |
| lighting | 18 | 51 of 53 | 0 | 1 | pass | warnings only: No night was made inside Hollowmere Deep to watch the sleepers. |

Every engine passed (2061 s, quick). The three warnings are one finding, and it was already there: "No night was made inside Hollowmere Deep to watch the sleepers" (the sleepers check, `src/sim/dungeoncamp.js`). No rule is broken.

An earlier attempt at the same pass was stopped by a time limit before it wrote its table. In that attempt, "life in the Quarter: a played day" reported 2 errors while two browser checks ran beside it. Run alone three times afterwards it passed each time, and it passed in the full run above. I take it to be flaky under load: the check drives the hall's people and does not touch how figures are drawn.

## Shots (`docs/shots/lush191/`)
- `armour-<calling>.png` (nine files): the old fronts (band 1 to 3 across the rarities), then the new fronts and the new backs, then the same at 1x.
- `backs-walk.png`: the nine callings in fine gear with their paths, walking away, before (the covered face) and after.
- `backs-people.png`: townsfolk, the household and nurses walking away, before (always face-on) and after.
- `backs-sitter.png`: sat with their backs to the eye on a bench that faces away: heroes and people.

## Tools
- `python3 tools/art/backsheet191.py <root> <outdir> [scale]`
  - `armour-<calling>.png`: lineups by rarity and band, front over back, and the same at 1x
  - `armour-all.png`
  - `backs-people.png`
  - `backs-hair.png`
- `node tools/rigshots65.cjs <dir> <port> backgear,backfolk,sitback`: new sets for strips of the rig itself.
- `tools/rigbench65.cjs` now also prints `rigBackUs`, the time per figure walking away.
- `tools/rigstrip.html` passes a strip's `seatView`.

## Open questions
1. Crowds are now seen from behind. That paints up to twice the frames for a town's people as they turn, all inside the rig's frame budget. The numbers are above; say if a slow phone shows it.
2. Monsters are drawn as before from behind (no built family shows a face for `backData` to cover). Drawing monster backs (spines, tails, the backs of hoods and helms) is a separate job if you want it.
3. Packs and bedrolls are not on the heroes in front or behind; no layer carries one. The Company's pack lives in `sim/pack.js` as goods, not on the body. I can add a pack layer if the Company should be seen carrying one on the road.
4. The weapon arm goes behind the body from behind, as the rig already did. Slung weapons are drawn across the back only in the rig's stowed pose (`P.stow`), as before.
