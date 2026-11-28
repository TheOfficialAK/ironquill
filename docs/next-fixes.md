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
