# iq-m5-216: the history audit's "built but partial" pieces

The user signed off the history audit on 11 Nov ("all as per your recommendations"). These are the five pieces iq-m5-189
had left partial (`docs/m5-living.md`, its "Conservative calls"). Tenants' news that can be wrong and the roads' tales are
left out, as the user decided on 11 Nov.

**New source files (add them to `SHELL` in `sw.js`):** `src/sim/militiabell.js`, `src/view/fitsheet.js`.
**New check module:** `tools/police/gaps216.mjs` (registered in `tools/police.mjs` as the data check "the bell, Gull Rock's
way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)", and named in the rules ledger's `raid-call`
entry, `tools/police/rules.mjs`).

## 1. The bell when raiders pass a town

- `src/sim/militiabell.js`: `BELL` (how near the road a place still hears the riders, how long the bell is talked of,
  which kinds of place have a bell), `bellPlaces(from)` (the towns and villages on a raiding guild's road to the hall, or
  close beside it, with the share of the road where they are passed), `bellHour(g, plan, raidersAt, rival)` (called from
  `sim/vault.js raidHour` every in-game hour while a plan has a road, before the raid starts: each place passed since rings
  once a raid), `bellNow(g, place)` (rung there lately: what the talk reads), `bellLine(g)` (the raiders' card and the
  treasure room), `newsOf`, `BELL_TIPS.militiaBell`.
- A ring writes: a line in the feed (Greywater's militia from its drill hall, a village's church bell, another town's
  watch; whether they rode out of it, through it or close by; the word to the hall: when they should be at the gate),
  the town's news (`g.life.news`, kind `bell`, shown under TALK OF THE TOWN), a set piece in the town (`sim/happen.js`
  `sig:militiabell`, staged as `CROWD.militiabell` in `view/townstage3.js`: a bell in its frame, the watch at the rope,
  a sergeant with a spear watching the road, folk at their doors, a runner off with the word, a ring of sound from the
  bell), and the record `plan.bells` (kept on the live raid too) and `g.realm.bells` (the last six).
- A steady Greywater militia (`sim/puhooks.js militiaLv`, the drilling of iq-m5-189) turns out and counts the riders: the
  feed line and the news say how many.
- **No change to the raid itself, on purpose.** The raid's hour, its party and its fight stay exactly as the scouting
  planned them (`tools/raidtest.mjs` bands, the Steward's call reads from the scouting): the guild already has its early
  word from the scouts (and the Beggar King's children, `beggarWarn`), so the bell is a second source of another kind, a
  sighting on the road. It never adds a day of warning and never counts as a second scouting. The check holds that the
  raid's hour is unmoved. Never for the Cult's assault (no road).
- On today's map every raiding home's road (`town`, `s13`, `s10`, `s20`, `s7`, `s14`) runs through Greywater and passes
  no other place within 120 map pixels, so in practice Greywater's bell rings, usually within an hour or two of the gate.
  The code works for any town or village on any road, including a new village the guild founds by one.
- Shown: the raiders' card (`view/groupsheet.js`) and the treasure room (`view/hud.js`) say which bells rang.
- Tip `militiaBell` with its HOW; the handbook's "The treasure room and raids" page says so; FEATURES "the bell when
  raiders pass".

## 2. Gull Rock's return crossing shown

- The day's scene (`sim/scene.js` GULL) now ends with the evening tide home: back down to the island's landing, the
  skipper calls them aboard, the smack sails back (`['ferry', 'back']`) and they step off onto Saltmere's quay; the
  scene's leave walks to where the day began (`SCENES.gullrock.turnBack`). A calm day, a rough one and a day at the sea cave
  (won or driven out) each have their own way home.
- `sim/run.js ferryBeat(run, S, sd)` takes a direction: 1 out (as before, every step and number unchanged), -1 back (the
  boat moored at the far landing boarded again, the files ordered west, the stern and seats mirrored, ashore at the quay's
  `spots.quay` or `spots.set`). `ferrySeats` the same. `view/crossart.js` turns the smack bow to the quay and puts its wake
  behind it on the way home (`B.back`).
- The day is longer by about a minute of scene time (174 to 216 s), so a scene may now have its own limit: `SCENE_CAP` 170
  (every other scene as before) and `SCENES.gullrock.cap` 240; `resolveScene` steps far enough for it. The policing's scene
  checks read a scene's own limit (`tools/police/live.mjs`, `tools/police/places.mjs`).
- Checked: every branch with four and six ends with the whole Company on the quay and the boat moored at the quay's
  landing. The six-hero day's 17 ticks of someone standing past the landing's edge are the same on main (the crossing out).
- The tip of the sail and its building say the Company comes home on the evening tide (`sim/places.js`,
  `view/placetips.js`).

## 3. A screen to pick which piece a local craft fits

- `src/view/fitsheet.js` `fitSheet`: THE FITTERS' SHOP (row `fitpick` in `view/sheets.js`, opened from the fitters' shop's
  building sheet by CHOOSE THE PIECE, its bar BACK TO the shop). What the craft does here; in person only (else greyed with
  why); whether this stay's fitting is done; whose piece is next (yours or the Steward's); then every worn piece of the
  Company here on a slot the craft works on, with its icon and rarity, marked YOUR PICK, THE STEWARD'S PICK, already fitted,
  another piece of the hero's fitted, or what fitting it would replace. Tap to choose, tap your pick again to let the
  Steward choose; a long press opens the piece's item card. Paged, never scrolled.
- The building sheet (`view/lifesheet.js`) shows the next pick and the button.
- `sim/wayfare.js`: `fitChoices` (the rows, the Steward's own pick without yours, yours, this stay done; read only) and
  `setFitFor` (in person only; never a piece that already carries the fitting; null clears it). The pick is kept as
  `g.realm.wayfare.fitFor {hero, slot, place}` (the sim already read `fitFor` first in `fitPick`; it is now held to its own
  town). Worn pieces only: a fitting acts from what is worn.
- Tip `fitPick`; the `fitting` tip's HOW and the handbook's "Still more in every place" say you may choose it.
- UI audit states `fitter-bld` and `fitpick` (`tools/uiaudit.cjs`).

## 4. The Pilgrims' stamp at a village wake

The rule, written in the tip `wakeMark` and the handbook's "Village nights and fair days":
- A hero on the Way (pious, a cleric or a paladin, or with a stamp already) who walks a village wake's procession has the
  scrip marked with that village saint's wake mark, once a village.
- At a village that is itself a station of the Way (Millbrook, Gullhaven), the procession to its shrine is an act of faith
  there and counts as that station's stamp.
- Elsewhere the wake mark is a lesser mark: it never stands for a station (the Pilgrim's Badge still wants all seven), but
  it lifts the hero's spirits that day (`PILGRIM.wake` .03) and stays on the scrip (`h.scrip.wakes [{place, saint, day}]`),
  shown on the hero's page (`scripLine`).
- `src/sim/pilgrims.js wakeMark`, reached from `pilgrimStamp` with the life engine's 'wake' act (no change to `life.js`).

## 5. The time-away model reads tonics and fittings

- `src/sim/away.js`: `WX_AWAY` (each dungeon weather's bite on a fight and on a floor's time, in the model's terms, from the
  multipliers of `sim/run.js wxMods` at full strength) and `wxAway(party, weather, tonic)`: a fen tonic carried into fog
  or mist clears all of that weather's bite (as `run.js` gives back sight and range); a fitting blunts `WX_FIT.soft` (.4)
  of its weather's bite by the share of the party fitted against it, on the fight and, for frost and flood, on the time.
  Read in `resolveContract` on every guardian's odds (`wxOdds`, a shift of the logit by `CAL.s` per unit) and on each
  floor's time. A tonic in thick fog reads +.05 strength (about three points of win chance near even), one of two fitted
  against hard frost +.004 and floors .6% quicker: light, as watched play gives.
- With no tonic and no fitting matching the visit's weather the numbers are exactly as before (no new dice; the same floats).
- Mending draughts and field dressings (`sim/care.js`) already act between contracts in the hourly round, which runs while
  away too, so they needed nothing.

## Talk added (counts and kinds only)

- The bell: 1 feed line built from 3 openings and 3 sightings, with a steady militia's count; the town's news 1; keepers'
  talk 4 lines and 1 rumour while it is fresh; townsfolk 6, tavern patrons 3; the Company in town 6 and at the hall 4; the
  set piece's watch 4 calls and its crowd 5.
- Gull Rock's way home: 11 scene lines over the calm, rough and sea-cave homecomings (won or driven out); the Company in
  Saltmere the same day 12 (calm, rough and after the cave).
- The fitters' pick: the Company 5 (a hero whose own piece was fitted here that day).
- The wake mark: 1 feed line; the Company 5 (the hero marked that day).
- All through the existing banks (`sim/chitchat.js NOW_SAY`, `sim/mood.js FOLK`/`PATRON`, `sim/keepertalk.js ON`,
  `sim/scene.js`, `view/townstage3.js`), said in each speaker's voice by `sim/voices.js speak` as those banks are.
- **Situation kinds added** (for a talk bank's FEATURES list): `bell` (raiders passed a town on their road to the hall:
  in that town, and at the hall once the word came), `gullback` (back from Gull Rock today; rough and cave-lost variants),
  `fitted` (a hero's own piece fitted by a local craft today), `wakemark` (a wake mark on a hero's scrip today).

## Checks and results

See the report at the end of this file (filled in after the runs).
