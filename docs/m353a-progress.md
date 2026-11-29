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

## Measuring
- `MON=1 node tools/gradetest.mjs 24` with and without `PATROL=0` (results below when done).

## Reference art
- `tools/art/ref353/refkit.py`: a sheet's figures found on the magenta, keyed, shrunk by the mode with the ink kept,
  palette cut, outlined. Tried on south_01: big subjects read; small figures (30 x 38) come out noisy and need hand work.
