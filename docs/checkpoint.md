# Checkpoint: pending and planned work (31 Oct 2026, after iq-m5-047; round 6 part B is iq-m5-049)

The single list to resume from. `CLAUDE.md` holds the standing rules and the code map; this file holds what is in flight and what comes next, in order. Update it whenever something starts, finishes or changes.

## RESUME HERE (saved 30 Oct 2026; resume set for 31 Oct 15:00 GMT+8 = 07:00 UTC as the user asked)
Released on `main`: iq-m5-050 (round 6 part A), iq-m5-050b (district buildings redrawn). Preview at iq-m5-050b.
In flight, in this order on resume:
1. **iq-m5-051 (the 27 points, UI part)**: merged on branch `rel/iq-m5-051` (pushed); its full checks were running. Rerun them (`PORT=… node tools/police.mjs --full`, continuity 20 30, MON=1 gradetest 24, scenetest), commit the police report, fast-forward `main`, republish the preview (new file `src/sim/calendar.js`), send shots from `scratchpad/p51/after/`. Ask the user about the month names (Thawmoot … Candlemark, year from spring).
2. **iq-m5-054 (content)**: done, commit `94ef586` on branch `work-content54` (worktree `.claude/worktrees/agent-a22b6bbff1b01c795`, pushed). Merge onto main after 051, expect small conflicts (`view/world.js`, `hud.js`, `realmmap.js`, `run.js`); full checks; release; shots `scratchpad/p54/`; its open choices (masters on the three tuned kits, wardens from Grade IV, the Bone Warden kept at three sites, lieutenants without signatures, ambush player-only for 3 days, toll fights only under a Bold Charter, at most seven short-lived dungeons, poachers by temperament) go to the sign-offs page as Round 8.
3. **iq-m5-052 (behaviour) done**: commit `3da8de1` on `work-beh52` (pushed; based on rel/iq-m5-049; its CLAUDE.md, checkpoint and m5-living edits will conflict: keep both sides). Merge after 054. Its open choices for Round 8: the camp clock at 4×, short healer stays when the Steward chose the trip, drilling's sizes and cap (24 sessions), road patrols and Cult bands not camping. **iq-m5-053 (world, art, speed) done**: commit `4faec5b` on `work-world53` (pushed; merge last, after 052; the hall's lanes have no screenshot yet; open choices for Round 8: places a quarter bigger, round markets' way in at side-street width, a chapter house on an old house's plot, the hall's lanes opened out, interiors a third to a half full). (Earlier: helpers were building on branches `work-beh52` and `work-world53` (worktrees `.claude/worktrees/agent-a89fd3451f977a9e2` and `agent-a601a1a93e267932e`). If the helpers are gone, check those worktrees for commits (snapshots of their unsaved work at checkpoint time are on `wip/iq-m5-052` and `wip/iq-m5-053`), then finish them (briefs: CLAUDE.md "The user's 27 points"; 052 = points 2, 5, 6, 7 behaviour, 16, 25; 053 = points 1, 9, 12, 17, 22, 26, 27).
4. Round 7 answered (all as recommended; build the colt ridden on the realm map) and the calendar approved (year from 1137, done). Answers still owed by the user: iq-m5-050's choices (the tourney final shown only in the host city; the end game's relic mark a fixed six; a rebuilt town keeps its capped renown when the Company didn't help; seed 5200's slow road to look at in the balance pass); iq-m5-049's open choices (in this file below).
5. Helpers started 30 Oct: `work-hall55` (iq-m5-055 the Guild Quarter walls-down, richer exteriors, furniture scale; from work-world53) and `work-rebuild56` (rebuilt towns: no renown without help, a loss when called nearby and absent; from main). Merge both after 053. iq-m5-049's choices: the user left them to the World Builder; towns grow where space is needed (helper on `work-grow57`, from work-world53; merge after 055).
Then the order after the 27 points: dungeon puzzles and sprawling dungeons, quest dungeons, the balance pass, places as scenes, the lushness pass; the rest of the place ideas.

## In flight right now
1. **iq-m5-043 released** (31 Oct): the deep seam, the Long Hunt, the King's Lists, local legends, line breaks, speech clear of plates, the cabinet's words; with it two fixes from the release checks ("plague plague beetle" in champion names; gear taken off far from home had no id, so the Steward could not sell it at home).
2. **iq-m5-044 released (31 Oct): How to play, explained everywhere**: a HOW line on 716 of 756 tips (the rest only describe), the tip card's HOW part and its HANDBOOK link, THE GUILD'S HANDBOOK (33 pages, from the Guild screen), the police's "how and the handbook" check.

3. **Treasury I done (iq-m5-045, 31 Oct):** W1 town works, W2 rebuilding Cult-burned places, C1 master commissions, C2 scar care, H2 chapter houses, K3 the Highmoor auction, F1 the Ironquill Games, P2 the crusade fund; every engine's pass (`tools/police/treasury.mjs`, continuity, the UI audit, `tools/treasuryshots.cjs`, `tools/treasurybal.mjs`). Details in `docs/m5-living.md`. Open choices for the user (conservative calls made, listed there and below): a squad based at a chapter house (deferred), bridges (left for W4), full town walls (a gatehouse stands for them), the bouts settled as summaries, the auction from rank C, relic lots about one week in eight, the Steward strictly by its Purse (under Build gold still piles up late until Treasury II's Build sinks come).

4. **Treasury II done (iq-m5-046, 31 Oct):** W3 found a village, W4 roads/bridges/waystations, C3 famous trainers, C4 heroes' wishes, C5 squires, H1 new wings, H3 estates, H4 livery and decor, P1 patron of a house, K1 scholars and cartographers, K4 trade ventures, F2 monuments; the spec's Treasury II section (`docs/m5-treasury-spec.md`), every engine's pass, the Treasury sheet in five tabs. Details, balance and the open choices for the user in `docs/m5-living.md` (Treasury II).

5. **More to do in every place, the second batch done (iq-m5-047, 31 Oct):** one more for every lasting place (court day, a ship's launch, the Anvil Trial, the skald's saga, the stilt races, the Grey regatta, the barrow watch, the wild colt, the wisps, the charcoal clamp, bringing down the flock, the lifeboat), the village wake, the fair's prize ring, local names and friends in every town; each with its own building and set piece. Details, balance and 15 open choices (conservative calls made) in `docs/m5-living.md`.

6a. **The user's 27 points, the UI part done (iq-m5-051, 31 Oct, branch `work-ui51`):** points 3, 4, 7 (labels), 8, 10, 13, 14, 15, 19, 23: speech bubbles against place plates and group tags, READY a status with the Steward's choice named, the UI audit's box check, the dungeon clock, the calendar ("3 Thawmoot, Year 1"), standing in its tip, the steady dim, the banner's letters. Open choices in `docs/m5-living.md`. The behaviour (052), world and speed (053) and content (054) parts are with the other helpers.

## Next, in the agreed order
6. **The rest of the place ideas** (`docs/m5-places-ideas.json`, after the second batch) plus many more special buildings and things heroes can do in town (adult places tasteful and off-screen); proposals to the user for sign-off before building.

## Round 6 answers to build (31 Oct; see CLAUDE.md "Sign-offs, round 6")
- A (sim) **done as iq-m5-050** (details in `docs/m5-living.md`, "Round 6, part A"): relics never run out (pool and supply for travels and the auction); late Build gold endows the guild's villages; the Steward grants small wishes on any purse; surveys count while away; the Treasury II pace gain slowed a touch; the Long Hunt a little tougher; a rebuilt town's recruit and thank-you quest only if the Company helped; the Games' tourney final fought on screen.
- B (look and UI) **done (iq-m5-049, 31 Oct; `docs/m5-living.md`):** DELVE renamed ADVENTURE and the Guild card's "Tap the rank for more" dropped (iq-m5-046b); the two river mismatches fixed (Greywater on the Grey's north bank, the young Sallow down through Cinderhold, Coldwater given the Grey's spring) and bridges in towns at every street that crosses a river; the King's Tiltyard open-air with stands; squires drawn following their masters; raids fought on the Quarter with its wings and memorial; new districts with buildings varying by city (two a city: Highmoor, Saltmere, Cinderhold, Hrimgard).
- B's open choices: the Grey's new course near Greywater (round the town's east and along its south; the hall stays on the town's bank); Coldwater given the Grey's spring instead of moving the river off it; a district's buildings raised on old houses' plots (bought and taken down); each district building's small effect (a price off one service in its city, a tenth at most); Saltmere's two on its market hall (a port has no craft hall).

## Awaiting the user
- The second batch's open choices (iq-m5-047, listed in `docs/m5-living.md`): the Pilgrims' Way stamp at wakes, one named ship, the saga-board on the prizes shelf, the colt not ridden, local names' threshold, friends' helps, renown caps, the Anvil Trial's fee, the barrow watch, the causeway, the court writ, saints by place, the stern-first launch, the Hall of Petitions' size, feasts the Steward stays for but never goes to.

## Still open from earlier rounds
- Dungeon puzzles solved by skills and stats, and sprawling non-linear dungeons (round 2 sign-off).
- Quest dungeons (Events and Quest Engine step 4).
- Places as scenes (interiors, portraits).
- The balance pass (Grades III–IV hard, I–II easy; raids; gold piling up), refit the summary model (`tools/awayfit.mjs`).
- The lushness and realism pass near the end of the roadmap (realm map, hall, dungeons).
- Lone travellers on the realm map for `g.realm.rejoin` (optional).
- Rough edges from iq-m5-043: no elk sprite (the old tusker stands in); the mine gallery reuses crypt walls; duels lean on class (only knights and rangers enter the Lists); the hunt is rarely lost; the UI audit does not yet reach the three new scenes; a herald's line is long for a bubble. (The King's Tiltyard is open ground since iq-m5-049.)
- Treasury II's open choices: all answered in round 6 (part A built in iq-m5-050; bridges in towns and squires drawn are part B; the wings stay where they are; the Steward never picks colours; ventures as they are).

## After M5
- M6: raiding rival halls, giant bosses after a cleared dungeon, world bosses, seasons and the feast calendar, R1–R3 and P4 of the Treasury.
- The end game, then New realm, Ascension and Dynasty (gentle), L1–L3 and K2 of the Treasury.
- **The final weave audit:** once everything on the roadmap is built, the policing, continuity and logic engines and the advisor audit how everything connects. **Ask the user first.**
- Before the live launch: wipe everything; the guild starts from zero; deploy only when the user says.

## Where things live
- Release routine and checks: `CLAUDE.md` (Working from this repo).
- Preview: https://claude.ai/artifact/ByKryN5GvCsciGgAvLSXqL (build folder `scratchpad/preview`, cloud stub `scratchpad/cloud-stub.js`).
- Sign-offs page: https://claude.ai/artifact/2jP1tcX2AnWJU5UD5mjLoW. Design plan Docs artifact: https://claude.ai/artifact/EmYTzvqpyg3ibCcFkAPqQr (decisions table last row `.79270`, rev 111).
