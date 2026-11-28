# Next: the user's list of 27 and 28 Nov (prep, not started)

Order: ship iq-m5-337g, then one fixes release, then the five designs, then the north (M6.7 to 6.14), Ascension, the finale. After the end is bookmarked (28 Nov): the game ends with the Unending.

## Fixes (one release)
| # | What | Where to start |
|---|---|---|
| 1 | Status strip always two lines, save light kept right | `view/header.js statusStrip` |
| 3 | Dungeon camera: drag to look, glides back to the party | `main.js` dungeon camera, `panScene`/drag |
| 4 | Hall fireplace placed wrong; forward camp guard stuck behind a tent | `view/hallrooms.js FURNISH` (great hall hearth), `view/campmap.js` guard spots |
| 5 | Household hire past its cap ("2 of 1") | `sim/household.js hireHelper` (line ~147): refuse at the kind's cap; the sheet's HIRE greyed |
| 6 | Couriers back without recruits | `sim/couriers.js` line ~179 already says "gone before it got there": likely real (recruits leave the town's window). Check `recruitsAt` window against the courier's hours; say it on ordering ("may be gone by arrival") or hold the recruit |
| 7 | Only founders, Alastair's family and captains at the high table | `view/feasthall.js` seat assignment |
| 8 | Dungeon card's time by the realm's clock; a quiet night inside much faster | `view/dungeoncard.js` time line; `sim/dungeoncamp.js DCAMP.pace` 4 (line 38), `nightPace` (line 348), main.js clock; view-side pace only, sim unchanged |
| 12 | Frame rate, heat, battery in dungeons | measure first: `tools/calm287.cjs`, `tools/fps281.cjs`; suspects moving-light rays, fog, effects redrawn while unchanged |
| 14 | Fights a touch harder per hero | `sim/run.js PARTY_TUNE`, `partySize`; measure `MON=1 tools/gradetest.mjs` with four and six |
| 15 | Staff sleep in the lodge or staff quarters, walk to bed | `view/quarterday.js` sleep, `view/hallmap.js sleepJob`/`freeBed` |
| 17 | Company turned home for a raid only if it arrives before it | `sim/company.js stewardNext` line ~282 (`RD.plan` → defend): compare `pathBetween(...).hours` with the raid's hour, as `sim/raidcall.js homeBy` does for squads; feed line why not |
| 18 | Gate wardens and guards on watch keep posts in rain | `view/quarterday.js QDAY.rainOut` (line 24) applies to free time; check `view/hallmap.js` wardens' jobs under wet ≥ 2; cloaks, the arch, braziers |
| + | Cloud save "did not take the last save" (FIRESTORE INTERNAL) | `net/cloud.js` write path, `cloudform.js plainError` |
| + | Since you left: "0 contracts" while squads cleared | `view/hud.js` away sheet line; say "the Company's contracts" |

## Designs for sign-off
2 the guild's buildings and town works · 9, 10 more with other guilds and an arena · 11 raiders in force, sized by the raiding guild's own strength · 13 the treasure room as a grand vault · 16 fights with weight (fewer numbers, impact, each skill its moment).

## Still open from before
337g (re-run the route-line check alone, the 16 Pro Max audit), 337d doorway pull (24-run win check), phoenix sim (rank S rejoin break, two user choices), phoenix art.

# After the fixes: prep for back-to-back builds

## The five designs (one sign-off page, answered together)
Each design: what changes, two or three choices with a recommendation, what it costs the pace, its checks.
- **2 Buildings and town works.** Start from `docs/designs/buildings-design.html` (signed off 17 Nov, part built in iq-m5-306: silhouettes, lights). What is new: what the guild can raise in towns and elsewhere (`sim/works.js WORKS`, `world/works.js WORK_KINDS`) given landmark looks, and the Quarter's rooms past tier V. Art through the World Builder, pixel-world-design rules.
- **9, 10 Other guilds and an arena.** Builds on `sim/together.js` (pacts), `sim/waitroom.js`. Asks by warmth of the pact (lend a hero, share a run, escort, hold a town, train together, trade gear or materials); the arena: a guild-against-guild tourney ring in Highmoor's tiltyard (`sim/placescenes.js` lists) or each hall's yard, fought on the combat engine, prize and standing, never renown past caps.
- **11 Raiders in force.** `sim/vault.js warbandSize`, `RAID_TUNE`, `raidDefenders`: the raiding guild sends what its own roster and level make sense of (several parties at rank, the user's 27 Nov rule: no fixed odds, the real heroes decide); the defence widened to match (squads home by `raidcall.js`, allies, wardens); measure raids won both ways after.
- **13 The treasure room as a grand vault.** `sim/vault.js` levels, `view/hallrooms.js FURNISH` vault, `view/trophyplace.js`. Gold drawn by what the guild holds (heaps, chests, coin racks scaling with gold), best pieces on racks and plinths, relics lit on podiums, banners; view only.
- **16 Fights with weight.** View only: `view/floatnums.js` (fewer, bigger), `view/rig.js`/`rigdata.js` hit reactions (stagger, knockback drawn, hit-pause on crits), `view/spells.js`/`skillfx.js` wind-up and impact beats, a small shake on heavy blows within `view/fxbudget.js`; sim pace unchanged, determinism must stay "same".

## The north (M6.7 to 6.14), from `docs/designs/north-design.html` (signed off 13 Nov, N1 to N10 all A)
Rule: every asset its own, never a southern piece renamed (Unique and detailed). Each block ships on its own.
- **M6.7 to 6.9 land and places** (3 helpers, by region: the High Fells and the Rimefields; the Deepweald and the Shatter; the Hoarfast and the Skerry Coast). `sim/world.js` (map grown north, `REGIONS`, `PLACES`, roads, passes by season with sled ways and ice roads), `world/towns.js` via `tools/townsummary.mjs`, `view/realmmap.js` looks, `world/identity.js` each place's own forms, talk banks. Checks: world layer, `tools/police/realm67b.mjs`, continuity, pace guard.
- **M6.10 to 6.11 dungeons, monsters, gear** (4 helpers: dungeons and settings `sim/settings.js`, `realm.js SITES`; the seven monster families and freed epic families `sim/monsters.js`, art script `tools/art/north*.py`; gear Armoury G10 to G26 from `docs/designs/gear-design.html` `sim/setdata.js`, names registry `tools/police/gearnames.mjs`; talk). The north's seven mythic dungeons with Grades IX and X.
- **M6.12 to 6.14 epics and weaving** (2 helpers): `sim/epic.js EPICS` the northern epics twice as long, the Starfall and Beyond the Hoarfast, story epics half again; the elder beasts north (`sim/beastdata.js NORTH`); the long road measured, the pace guard stored at the user's word.
- **Ascension** after M6.11: `docs/designs/ascension-design.html` (1 to 8 all A).
- **The finale and the Unending**: `docs/designs/finale-design.html` (U1 to U10 all A). The game ends here for now; after the end is bookmarked.

Per step: tell the user the helpers and time, wait for the go-ahead; helpers run preflight once; the main session runs touched or full and canaries detached; deploy only at the user's word.

## Signed off 28 Nov
The five designs all as recommended: 2A (works in the town's own style, plaque and banner) and past tier V as decor only, 9A asks by a pact's warmth, 10A the seasonal Guild Tourney in Highmoor, 11A raiders sized by the raiding guild's roster (the user: if a big group attacks and help cannot be there in time, so be it), 13A the vault drawn by what the guild holds, 16A fights with weight. Proposed for sign-off on the same page (https://claude.ai/artifact/4aVPXGc9YaCTs4FefZ57QK): town works that matter (T1 prosperity, T2 works with a purpose), the livery that matters (L1), the Ashen Cult as a real enemy (C1 faces and places, C2 schemes).
Also signed off 28 Nov: T1A, T2A (town works that matter), L1A (the livery recognised in the realm), C1A, C2A (the Ashen Cult with faces, places and schemes), and the livery in the Guild Quarter (the user: "ensure liveries are actually visible on the guild grounds"): the colours on staff and guards' tabards, hangings, runners, lane banners, the gate's flag, feast bunting, heraldic glass, the standard at the high table, painted shields over the gate; decor that draws better recruits and rivals' respect and lifts mood at home a little; a raid's marks on it until mended. Checked by shots of the grounds at the usual zoom.

## Overnight, 28 Nov (the user's answers)
- Helpers may start without asking, up to three at once, for everything up to the leftovers; the north waits for the user's go-ahead.
- Deploy each release as soon as it is green.
- The phoenix: both choices kept (two other great beasts between risings; an unhunted Undying Flame burns out after 28 days with no prize).
- The pace guard: a drift that comes from a design itself is stored up to about 25%; past that, hold that build and ask.
- The speed pass (after 339): the realm map, towns, the Quarter and camps, fixed as the dungeon was; anything that changes what is seen is shown before and after and asked first.
- Grade III's harder masters and the slower road to rank C: accepted ("as long as it's always based on hero stats and equipment").
