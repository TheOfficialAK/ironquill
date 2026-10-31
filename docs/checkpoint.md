# Checkpoint: pending and planned work (31 Oct 2026, after iq-m5-047; round 6 part B is iq-m5-049)

The single list to resume from. `CLAUDE.md` holds the standing rules and the code map; this file holds what is in flight and what comes next, in order. Update it whenever something starts, finishes or changes.

## In flight right now
1. **iq-m5-043 released** (31 Oct): the deep seam, the Long Hunt, the King's Lists, local legends, line breaks, speech clear of plates, the cabinet's words; with it two fixes from the release checks ("plague plague beetle" in champion names; gear taken off far from home had no id, so the Steward could not sell it at home).
2. **iq-m5-044 released (31 Oct): How to play, explained everywhere**: a HOW line on 716 of 756 tips (the rest only describe), the tip card's HOW part and its HANDBOOK link, THE GUILD'S HANDBOOK (33 pages, from the Guild screen), the police's "how and the handbook" check.

3. **Treasury I done (iq-m5-045, 31 Oct):** W1 town works, W2 rebuilding Cult-burned places, C1 master commissions, C2 scar care, H2 chapter houses, K3 the Highmoor auction, F1 the Ironquill Games, P2 the crusade fund; every engine's pass (`tools/police/treasury.mjs`, continuity, the UI audit, `tools/treasuryshots.cjs`, `tools/treasurybal.mjs`). Details in `docs/m5-living.md`. Open choices for the user (conservative calls made, listed there and below): a squad based at a chapter house (deferred), bridges (left for W4), full town walls (a gatehouse stands for them), the bouts settled as summaries, the auction from rank C, relic lots about one week in eight, the Steward strictly by its Purse (under Build gold still piles up late until Treasury II's Build sinks come).

4. **Treasury II done (iq-m5-046, 31 Oct):** W3 found a village, W4 roads/bridges/waystations, C3 famous trainers, C4 heroes' wishes, C5 squires, H1 new wings, H3 estates, H4 livery and decor, P1 patron of a house, K1 scholars and cartographers, K4 trade ventures, F2 monuments; the spec's Treasury II section (`docs/m5-treasury-spec.md`), every engine's pass, the Treasury sheet in five tabs. Details, balance and the open choices for the user in `docs/m5-living.md` (Treasury II).

5. **More to do in every place, the second batch done (iq-m5-047, 31 Oct):** one more for every lasting place (court day, a ship's launch, the Anvil Trial, the skald's saga, the stilt races, the Grey regatta, the barrow watch, the wild colt, the wisps, the charcoal clamp, bringing down the flock, the lifeboat), the village wake, the fair's prize ring, local names and friends in every town; each with its own building and set piece. Details, balance and 15 open choices (conservative calls made) in `docs/m5-living.md`.

6a. **iq-m5-053 done (31 Oct): the 27 points, world and speed** (points 1, 9, 12, 17, 22, 26, 27; `docs/m5-living.md`). Open choices: the streets' doubled widths make every place about a quarter bigger with more houses (Highmoor 340 cells); the round market's way in kept a side street wide; a chapter house may take an old house's plot in a full city; the hall's lanes widened by opening the old plan out (buildings keep their size).

6b. **iq-m5-055 done (31 Oct, branch `work-hall55`): the Guild Quarter walls down, richer exteriors, furniture to scale** (`docs/m5-living.md`). Walls cut away at the usual zoom, whole when zoomed out past 0.7 (down to 0.45); ashlar, quoins, plinth, string courses, buttresses, leaded and round-headed windows with sills, voussoirs, porches, gutters, ivy and roses, ridge tiles and moss; beds, cots, bedrolls and the massage couch two cells long in 3D everywhere, sleepers in them. Open choices: the cut height, the zoom line, a room's sheet keeping its building open, bed placement, trophy boards. To merge with `work-beh52` (the Steward at the great hall's table in `hallmap.js`).

## Next, in the agreed order
6. **The rest of the place ideas** (`docs/m5-places-ideas.json`, after the second batch) plus many more special buildings and things heroes can do in town (adult places tasteful and off-screen); proposals to the user for sign-off before building.

## Round 6 answers to build (31 Oct; see CLAUDE.md "Sign-offs, round 6")
- A (sim): relics never run out (pool and supply for travels and the auction); late Build gold endows the guild's villages; the Steward grants small wishes on any purse; surveys count while away; the Treasury II pace gain slowed a touch; the Long Hunt a little tougher; a rebuilt town's recruit and thank-you quest only if the Company helped; the Games' tourney final fought on screen.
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
- Treasury II's open choices (conservative calls made; listed in `docs/m5-living.md`): a standing late-game Build sink once everything is bought (gold can still grow late under Build); wishes granted by the Steward only under Arm; the wings' plots; the Steward never picks colours; surveys not read by time away; ventures a little under the stake on average.

## After M5
- M6: raiding rival halls, giant bosses after a cleared dungeon, world bosses, seasons and the feast calendar, R1–R3 and P4 of the Treasury.
- The end game, then New realm, Ascension and Dynasty (gentle), L1–L3 and K2 of the Treasury.
- **The final weave audit:** once everything on the roadmap is built, the policing, continuity and logic engines and the advisor audit how everything connects. **Ask the user first.**
- Before the live launch: wipe everything; the guild starts from zero; deploy only when the user says.

## Where things live
- Release routine and checks: `CLAUDE.md` (Working from this repo).
- Preview: https://claude.ai/artifact/ByKryN5GvCsciGgAvLSXqL (build folder `scratchpad/preview`, cloud stub `scratchpad/cloud-stub.js`).
- Sign-offs page: https://claude.ai/artifact/2jP1tcX2AnWJU5UD5mjLoW. Design plan Docs artifact: https://claude.ai/artifact/EmYTzvqpyg3ibCcFkAPqQr (decisions table last row `.79270`, rev 111).
