# iq-m5-353 (helper B, branch work-353b-fix): progress

From rel/iq-m5-343. No version bump, no merge, no deploy.

| # | Item | State |
|---|---|---|
| 1 | Owned faults fixed and struck (known.json) | eleven entries struck (the six, then the five watchdog entries); Karrowdeep six re-owned with its cause; a base-branch talk147 sample owned; the charge pushed past its top fixed |
| 2 | Gems never lost | built: `src/sim/gemkeep.js`; check `tools/police/gems353.mjs` (data, sim, canary) |
| 3 | The phoenix's down: ash-feather lining, the Phoenix Ember gem, the Rising | built: `src/sim/phoenixdown.js`, `view/phoenixfx.js`, `sim/phoenixtalk.js`; check `tools/police/phoenixdown353.mjs` |
| 4 | The south filled, SF5 | built: three explorable sights, the short-lived weighting (softened for the pace); long road on four seeds run, pace guard within 15% |
| 5 | Grade V at level | floors eased (depK .75), then the master .71 to .67 at the main session's word: 20/24 (83%) at level |
| 6 | Guild raids' hooks | built: squads in a wing, WATCH A PARTY |

## 2. Gems never lost
Cause: a piece's gems sat in `it.sockets` and went with it wherever it went: `guild.js sell`/`salvage` spliced the
piece out with them, the pack's full-load sale and leaving behind dropped them, and every swap (the Steward's fitting,
`equip`, `handOver`, the pack's `wearNow`, the camp's fitting, by hand in `gear.js`, a find in a dungeon `run.js obtain`
and the summary model's `away.js upgrade`) put the old piece in the stash or pack with its gems still in it.
Fix: `takeGems` before a piece leaves (to the pouch at the hall, the pack while away, a contract's `gemsBack`), and
`moveGems` on every swap (into the new piece's free sockets, finest first; the rest to the pouch or pack, or inside a
contract to `run.gemsBack`, which is never the squads' pool share). A dropped piece on a fall back gives its gems up too.
The item card and THE HAUL say where they went (`gemWords`, tip `gemsKept`). Robbers and raiders still take what they
take (designed losses, counted by `gemSpent` for the check). Check: a guild over 60 days with every worn piece set:
83 gems at the start, 40 at the end, 43 fused, never one vanished.

## 3. The phoenix's down
- Forge recipes `line` (tier 2, 2 down, a chest piece, one lined piece a hero, 15% less harm from fire: `run.js hurt`, `h.ash`)
  and `ember` (tier 3, 5 down and 2 ember shards, one Ember held at a time).
- The Phoenix Ember is a gem (`GEMS.phoenix`, not enumerable, so never rolled, bought, fused or in the auction; the
  seeded rolls unchanged): 12% searing blows (the existing `sear` stat) and the Rising. `setGem` refuses any piece but
  Brann's weapon; `bestGemFor` offers it only there; `emberHome` (hourly, `camps.js basesHour`) takes it out of any other
  piece, into Brann's weapon or the pouch; `moveGems` carries it to his next weapon.
- The Rising (`run.js phoenixRise`): on a killing blow Brann (`h.phx`: his name, our guild, never an ally or raider)
  stands with a third of his health, once a run (every kind of fight: contracts, lairs, scenes, beasts, raids), dots
  cleared, a gold line in the chronicle, mood and talk (`phoenix_rise`, private). The view (`view/phoenixfx.js`): the
  weapon's glow while ready, the flare (a column of fire and a gold ring, 1.6 s), the gold-and-amber glow to the fight's
  end, then a faint ember; all through `takeGlow`. Sound `phxrise`.
- The Steward: the Ember first (outside Save), then linings for the Company's chest pieces; he sets the Ember in Brann's
  weapon whatever the Purse. The summary model reads it (`away.js PHX_AWAY`: .18 for Brann, .02 for a lining).
- Tips `mat:down`, `recipe:line`, `recipe:ember`, `gem:phoenix`, `phoenixRising`, `ashLined`; handbook page `phoenixdown`.
- Check: 4 under-levelled contracts, Brann rose in 2, never twice, with a third; a paladin not Brann never; the same twice.
- At-level band: the Ember is made only from phoenix down (scarce), and the gradetest party carries none, so the band is
  unchanged by construction; the Rising's worth is one life in a contract.

## 6. Guild raids' hooks (`GR_HOOKS`)
- Squads: `wingParties` offers the guild's own squads (three fit or more, within ten levels of the dungeon, a way there by
  the roads, `sim/squadway.js waysTo`) after the other guilds; `launchGraid` sets a chosen squad on its way to the dungeon
  (`setWay`, `{graid}`), where it waits; `graidOpts` sends it in beside the Company only once it is there (a wing whose
  party is not there yet is led by the Company, `run.js leader`); its heroes are real heroes of the run (`h.sq`), and
  `graidSettle` gives them their growth and wounds (`R.squadGrow`, or under the summary model the at-level share of the
  contract's XP) and sends the squad home; a raid called off or lapsed sends it home too. Played 30 days with eight more
  heroes: squads took a wing in 4 of 5 raids, no continuity break, no fault (`tools/police/rifts298.mjs graid`).
- Watching a wing: since 330b the wings are played in the one run; WATCH A PARTY under the dungeon's card (whenever
  parties go in beside the Company) points the camera at one party, then the next, then all (`view/world.js`, `main.js
  view.wing`). Tips `watchWing`, `graidSquad`.

## 4. The south filled, SF5
- Three explorable sights (`sim/sights.js`, `explore`): the Ruin of Wyke Hall (Thornby road, beasts), Gull Hole (a sea
  cave below the lighthouse road, the drowned), St Brede's Chapel (the Brede road, the restless dead). Each its own art
  (`view/realmart.js` `manor`, `seacave`, `chapel`), keepsake (`sg_manorkey`, `sg_cavecoin`, `sg_chapelglass`) and talk.
  A stop: about half the time beasts are there, staged as a road scene and shown (`sim/events.js stageSight`, scenes
  `explore_*` in `sim/scene.js`); won, a cache of a few coins (2 to 12) and now and then the keepsake; driven out, nothing
  and a little mood lost. Never a contract, renown or experience (`tools/police/sights309.mjs`).
- Short-lived dungeons drawn to the bare stretches (`sim/changes.js openSite`: six spots by the roads, the one with the
  fewest lasting dungeons near first, then the furthest from the others); the Heartland holds three (`regionCapOf`).

## 1. Owned faults
Full-length runs of the five checks on the branch (before the fixes below): the fight plan (every calling, several
parties) 0 errors at its release length, so the firing lane (10% at most) and the blind bow or spell no longer fire;
the ranged and the dashes 0 errors (no charge past the top or through a wall); nobody left behind 0 errors at its
release length (the Pale Watch escort's ranger no longer stands); all four struck.
- beyond_cultraid seed 561: a road scene's caster (`sim/run.js sceneFoe`) with a hero within 2.2 paces stepped straight
  away from them and never cast; backed into the map's corner it stood 12 s. Now, no way made for 0.8 s, it shoots
  where it stands for 2.5 s (as the dungeon's archers do since iq-m5-289f). Struck.
- Karrowdeep with six: re-owned (iq-m5-353, 12 Dec) with what was measured: lost only when a knight is one of the two
  beside the founders (cleric and rogue never beaten, cleric and warlock once, the founders and a knight as five never);
  not the guardians' growth with party size (exponent 1.15 still lost) nor the bigger floors. The policing's 'party
  without founders' is the same six (the founders always stay in the Company).
- The five watchdog entries of 12 Dec (freezes and stragglers, foes held short, idle figures, the others' follower):
  the full live layer on the branch watched 178,343 units over 32.9 M ticks: still with no reason 0, sprinting 0,
  never noticing 0, standing by 0, fights stalled 0 (the way forced 19 times, as warnings). All five struck.
- New in the full run, fixed: a charger shoved along by a friend's body (`run.js separate`, then `giveWay` stepping it
  aside) ran 3.6 paces a second, past `DASH.top` 3.2 (G5, the Quiet Bells, the knight's line, seed 4351). A body on a
  charge is now never pushed nor stepped aside; the dash check at Grade V clean (106 charges, 3,421 ticks), determinism
  the same. Latent: the same contract on rel/iq-m5-343 just never put a body in the way.
- New in the full run, owned: talk147's knightRogue newcomers (no written conversation of their own in one 900 s
  contract) fail the same on rel/iq-m5-343 unchanged (both newcomers there, one here): a single short contract is too
  small a sample now conversations are rarer. Owned to rel/iq-m5-343 until 12 Dec, for a check with two contracts.

## 5. Grade V at level
`MON=1 node tools/losstest.mjs 48 5`: 31 of 48 (65%) on the branch before; 12 of the 17 losses on the last floor, most
by a fall back with the master at a quarter to three quarters of its health, a few to the floor's guardians. Nudge:
`GRADES[5].depK` .75, the floors' foes and guardians counted a quarter less deep at Grade V (`run.js` `run.dep`; the
master keeps its own depth, `run.depRaw`). After: 35 of 48 (73%), still a little under the band, and the losses still
at the master's floor (11 of 13). The further lever is the master (bossF .71), which the brief kept out: for the user.

### The long road and the pace guard (end of the build)
Rank C's day on four seeds, 500 days, no input (the pace guard's milestones):

| seed | rel/iq-m5-343 | first weighting | softened (`TRANSIENT.few` 2) |
|---|---|---|---|
| 4100 | 499 | not by 500 | 481 |
| 6100 | 430 | 488 | 449 |
| 5200 | 457 | 454 | 414 |
| 7300 | 471 | 382 | not by 500 |

With the weighting off, 4100 and 6100 come back to 422 and 465, so it was the weighting that moved the guard's seeds: every
new short-lived dungeon drawn to the barest stretch put the first ones far from the Company. Softened, a stretch with two
lasting dungeons near counts as filled; the barest still wins among the rest. Pace guard: within 15% of main (renown on
day 300 8,832 and 9,564 against 9,171 and 9,940 stored). Four seeds together about even with the base; a seed's luck
swings by a month either way.

### Preflight (end of the build)
Clean but the two known (the Shatter's one-way beast links, failing on rel/iq-m5-343, owned). Fixed on the way: the
four new files in the offline shell (`sw.js` SHELL, VERSION untouched); the three new sights' talk keys; a fallen hero
nobody carried laid asleep in a bed 11 cells off at a night's camp (`dungeoncamp.js settle`: he lies where he fell,
mending, seed 8806 four nights now); the sights' log line keeps the sight's own name (`events.js stageSight` logTitle).

### Shots (`docs/shots/fix353/`, iPhone 16 Pro)
forge-make-down, forge-lining, card-ember, card-moved, fight-ember (the Pale Watch, setting out: no fight in frame),
fight-risen (the same moment, the Rising's mark forced), scene-wykehall, realm-sights.

### After the parent's answers
Grade V's master .67 (20 of 24 at level, 83%); merged rel/iq-m5-343 (the Shatter's links both ways; its known.json kept, the Pale Watch entry left struck); the pace kept as stored; Karrowdeep six stays owned. Preflight on the merge: 0 errors.

## Decisions
- SF5 explorable sights: a scene only when beasts are there (the coordinator, 29 Nov: the default stands, by the rule "only fights on the road shown").
- From 29 Nov the ponytail rule applies to code: the smallest change, reuse, no new layers.
