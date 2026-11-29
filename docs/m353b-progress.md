# iq-m5-353 (helper B, branch work-353b-fix): progress

From rel/iq-m5-343. No version bump, no merge, no deploy.

| # | Item | State |
|---|---|---|
| 1 | Owned faults fixed and struck (known.json) | measuring which still fire (full-length runs) |
| 2 | Gems never lost | built: `src/sim/gemkeep.js`; check `tools/police/gems353.mjs` (data, sim, canary) |
| 3 | The phoenix's down: ash-feather lining, the Phoenix Ember gem, the Rising | built: `src/sim/phoenixdown.js`, `view/phoenixfx.js`, `sim/phoenixtalk.js`; check `tools/police/phoenixdown353.mjs` |
| 4 | The south filled, SF5 | built: three explorable sights, the short-lived weighting; long road on four seeds to run |
| 5 | Grade V at level | to do |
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
