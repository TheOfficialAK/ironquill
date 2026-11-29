# iq-m5-353 (helper B, branch work-353b-fix): progress

From rel/iq-m5-343. No version bump, no merge, no deploy.

| # | Item | State |
|---|---|---|
| 1 | Owned faults fixed and struck (known.json) | measuring which still fire (full-length runs) |
| 2 | Gems never lost | built: `src/sim/gemkeep.js`; check `tools/police/gems353.mjs` (data, sim, canary) |
| 3 | The phoenix's down: ash-feather lining, the Phoenix Ember gem, the Rising | to do |
| 4 | The south filled, SF5 | to do |
| 5 | Grade V at level | to do |
| 6 | Guild raids' hooks | to do |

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
