# iq-m5-353 (session A, branch work-353a-art): the art and life pass, progress

Branch from rel/iq-m5-343. Not bumped, not merged, not deployed.

## Done
- **Patrols** (`src/sim/patrol.js`, wired in `sim/run.js enterFloor` and `foeAct`): as a floor is laid, each room (not the
  lair, the way in or a vault) sends a patrol with a chance by grade (`PATROL.share`, .3 at I to .5 at VIII) on a stream
  of its own: up to two of its brutes and skirmishers (the plain floor's skeletons and their elites) walk its round out
  along the corridor into a neighbouring room and back, at a walk, standing a few seconds at each end looking about (a
  reason to stand for the stillness watchdog). Casters, archers, healers, summoners, sleepers, masters and lieutenants
  keep their posts. Noticing is unchanged (`NOTICE`, `sightReach`); a patrol that sees the party wakes its own fellows
  and anyone within six paces of where it stands, never its far-off room (`patrolAlerts`). After a lost chase it walks
  back to its post (`backToPost`) and takes its round up again. Talk: four battle kinds (`PATROL_TALK`: seen first and
  its answer, walked into and its answer, in every voice, private), joined to `talk.js BATTLE`, said by `openFight`
  with a chronicle line. `PATROL=0` in `tools/gradetest.mjs` for a before and after; the run counts `run.patrols`,
  `run.patrolMet`.
- **The phoenix's own move drawings** (`view/foefx.js` `ashring`, `emberfall`, `featherfall`; `sim/beastfight.js` the
  moves' `fx` now those keys, cosmetic), **its own light** and **its lift in the Ember Dive** (`view/world.js phxLift`,
  read from its cast and dash), **the trophy brazier** under its great mount (`view/trophyart.js drawPyreBrazier`).
- **The themed season's bunting** (`view/guildlivery.js`: across the Quarter's court on its own poles when no feast is
  on; round a town's market square, `seasonTown`, in `view/citymap.js`), in `sim/themes.js themeCols`.
- **A set piece's weapon glows sea-green** (`view/gearart.js drawGearFx`, `gfx/depth.js RGL.set`).
- **Truehold broader** (`view/emeritusart.js`: the blade seven wide, square-cut point with a clipped corner, from south_22
  and the user's note).

## The art, from the user's reference sheets (docs/art/), with their notes applied
- **South monsters (south_01 to 11), redone by hand after the coordinator's review** ("the sheet shrunk, not redrawn"):
  the shrunk figures and their `mr_` wiring reverted (the old sprites back in their boxes, `sim/monsters.js`,
  `view/rigdata.js`, `tools/police/rig.mjs` as at 7dd661a). Each sheet's DESIGN carried into the game's own generators
  (`tools/art/monsters80.py`, `bestiary81.py`, `epic190.py`, `great330b.py`, `canines330c.py`), so every sprite stays a
  hand-built pixel figure and its back is a real back through `monbacks209.py` (edited where the design changed):
  01 skeletons' leather kilt and rusted pauldron, the ghoul's torn trousers, the lich's gold crown with red stones and
  torn hem; 02 the cult's sun on robes, tome and tabard, the hierophant's and pyre-priest's old bearded faces (red cowl,
  a gold circlet under the horns), the headsman's iron mask and red tabard front and back; 03 slate-grey amber-eyed
  wolves, warm brown scarred boars; 04 blue-grey boulder golems, the drowned captain's weedy beard and cutlass;
  05 the fungal walkers eerier (the user's note: pallid bruised stalks, mould, bracket fungi, hollow sockets with a pin
  of light, a slack mouth, the cap's torn edge); 06 chains wound round the bound spirits and the Unbound, iron cuffs on
  the demon lord; 07 faded red burial cloaks, a round shield on the wight, moss on the Elder Bark; 08 the Old Troll in
  stone grey, the Giant-Jarl a blue frost giant in a white fur mantle with an axe and a braided beard; 09 the Sightless
  sallow in torn rags, the crone's rust shawl and grey-bunned face; 10 a slate brood spider, the Brood Queen brown with
  a clutch of eggs; 11 golden curled horns on the rams, olive drakes with tan bellies, bracket fungi on the husk, a
  draugr's belt and furs on the rime shape. Kept as they were where ours already matched or the sheet would change what
  the family is (the fey lord, the lurker fish, the bear, the imp). Regenerated in place by
  `tools/art/ref353/regen353.py`; sheet / before / after / backs in `docs/shots/art353/monsters/` (`compare353.py`).
- **Townsfolk (south_16, 17) and the household (south_18)**: redressed on the game's own figure (`tools/art/heroes82.py`
  NPC and HH tables: the merchant's ochre cap and vest, the guard's quartered tabard and halberd, the smith's long apron,
  the priest's crossed vestment and book, the noblewoman's crimson and gold, the patched farmer, the beggar-woman's
  hooded rags, the sailor's striped shirt and neckerchief; the household's novice, porter with his sack, cook in her
  bonnet, clerk in blue with his book, courier in her red cloak, scout hooded in green, aide with her basket, apprentice,
  groom, gardener). A first try shrinking the sheet's people (15 x 33) came out mushy-faced and was dropped: these keep
  the game's figure so the rig, the feet and the faces hold, which is also what "less cartoonish" asks.
  `tools/art/ref353/regen353.py <repo> <regex>` regenerates named sprites from the pipeline into the atlas in place.
- **Relic and curio icons (south_20, 21)**: `tools/art/ref353/icons353.py`: `icr_<relic>` (the sun pendant as the ember,
  the broken crown, the horn, the reliquary as the icon, the lion signet as the seal, the lantern, the griffin banner,
  the black mirror, the chalice, the ash key) and `icc_<curio>` (the comb, the gamepiece, the painted egg, the ship in
  its bottle, the compass, the seal stamp, the coin, the knotted cord, the bell), drawn by `view/relicart.js drawRelic`
  and `view/curioart.js drawCurio` where present. The sheet's dice, plumed helm, pressed flower, fossil and wooden horse
  name nothing the game has.
- **Furniture (south_19)**: the sheet's pieces are already 3D models of the same design (longtable, kingbed, bunkbed,
  wardrobe, the forge's hearth); a shrunk altar and bookcase were tried and read worse than the drawn sprites: unchanged.
- **Alastair (south_22)**: Truehold a third broader (the user's note), his own navy cape with its gold border and the
  cross in a laurel on its back (`hc_emeritus`, `view/emeritusart.js emLayers`), grey swept hair and a full beard
  (`view/herolook.js`). His gold plate follows from ancestral gold (session C's).
- **The north's people (north_09, 10)**: `tools/art/north352.py` redressed (the red-hooded woman, the woodcutter, the
  miner with goggles and a blue scarf, the hooded traveller with his staff, the moss-cloaked weald elder, the
  shieldmaiden in a bear's hide, the woad-blue net-mender, the antlered reindeer herder, the hooded rune-keeper).
- **North props (x_props_nature)**: the hide stall's stag skull and antlers, horn lantern, crate and hides. The north's
  buildings (north_12) were checked against the sheet: turf roofs with hanging tufts, fieldstone and log walls, carved
  gable horns are already there; not reworked this pass. North icons: none exist in the game to redraw (the gear icons
  of north_11 are session C's).
- Contact sheets `docs/shots/art353/contact_south_*.png` (sheet / before / after), in the game
  `docs/shots/art353/after/*.png` (`node tools/shots353.cjs <dir> <port> [groups json]`), Alastair
  `docs/shots/art353/alastair/`.

## Checks
- `tools/police/patrol353.mjs` (data, live, canary) registered; Grades I, III, V: 34 patrols set, 21 met, nobody still.

## Measuring
- At-level wins, `MON=1 node tools/gradetest.mjs 24`, without patrols (`PATROL=0`) / with: I 21/22, II 18/23, III 20/20,
  IV 20/21, V 17/16, VI 20/23, VII 22/18, VIII 21/24 (159 and 167 of 192, 83% and 87%): within the noise of 24 runs.
  Grade V sits below the band either way (as on the base). Patrols a contract: about 3 set and 2 met at Grade I, 40 and
  25 at Grade VIII.
- The summary model (`MON=1 node tools/awaycal.mjs 12 2,4,6`), real against summary wins: II 92/83, IV 75/92, VI 75/67:
  within its usual spread on 12 runs; no refit.
- Preflight tier: 274 checks, 2 errors, both on the base (the Shatter's beast neighbours, below).

## Reference art
- `tools/art/ref353/refkit.py`: a sheet's figures found on the magenta, keyed, shrunk by the mode with the ink kept,
  palette cut, outlined. Tried on south_01: big subjects read; small figures (30 x 38) come out noisy and need hand work.

## Notes for the merge
- Atlas: every change append-only below the foot or in a sprite's own box (in place 82 monsters, people and backs;
  appended the `mr_*`, `icr_*`, `icc_*`, `hc_emeritus`, and a few people whose box grew). Never widened or repacked, so
  it recombines with session C's 1024-wide atlas.
- Pre-existing on the base (iq-m5-343, not this build): "the great beasts ... shatter leads to cinder/fells but not back".
- Helper A-1 (session_013ExT9ggYWDNsrB7hv7s4cd, branch work-353a-art-1): the north's buildings after north_12.
- Also on the base when run alone (`node tools/police.mjs --checks="world:places as built"`, 3 errors: the Lightswatch's
  doors, Ambermouth's one-cell slots, Frostwold's keep district); the smoke tier's own run reports it clean.
- Helper A-1 merged (8e8138b): northern longhalls' painted shield rows and dragon-head finials, turf tufts over the
  eaves, a northern smithy's forge glow (north_12). Skipped by it: a stilt mining house (no northern mining place on
  stilts), the tree house and the sledge hut (no building they belong to).
