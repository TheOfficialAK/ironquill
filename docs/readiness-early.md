# Soft-launch readiness: the first half of the game (iq-m5-132, 4 Nov 2026)

The user: "if everything needed for the early part of the game is done and built, lets proceed, if there is any gaps that
have yet to be filled or built, lets clear those first beforehand now." The first half is ranks F to C, dungeon Grades I
to IV, the first story acts, the towns, the hall from its ruin, the Company of four, and the first weeks of real play at
about an hour a day plus time away.

**Verdict: ready to soft-launch once the two launch steps below are done by the user** (the deploy, and the Google
sign-in settings on the live site). Every gap found in the first half that was small or medium is fixed on this branch;
what is left needs the user (listed at the end with a recommendation each). The release checks hold on this build except
six errors in the grand dungeons' floors (Grades V to VIII, from iq-m5-126 on main), which are not in the first half but
must be cleared before any release, the launch included.

Legend: **ready** (met as built, with the evidence), **fixed here** (a gap found and fixed on `work-ready132`), **gap for
the user** (needs a choice or a step only the user can take).

## How it was audited
- A brand-new guild, headless, at casual pace: `node tools/balance.mjs 6 60` (six guilds, sixty game days),
  `node tools/roadlog.mjs 700 50 4100` (one guild, seven hundred days, the ranks and grades as they come),
  `node tools/questlogtest.mjs 4 60` (the quest log), `MON=1 SITES=all node tools/gradetest.mjs 48 1,2,3,4` (at-level
  wins on every site of Grades I to IV), `node tools/continuity.mjs 20 30`, `node tools/determinism.mjs`.
- The real UI on a phone shape (Playwright, the iPhone 17 Pro, 402 by 874 at 3x, touch): `node tools/firstrun132.cjs
  <dir> <port>` (new): a fresh browser with no save, the start page, BEGIN pressed by a real tap, the first minutes, the
  hall, the realm map, HEROES, the Guild screen, the handbook, QUESTS, a site's sheet, Greywater, a room, a day later,
  the first contract watched, its end, the first town, time away of eight hours and "Since you left", on the iPhone 17 Pro
  and the iPhone SE, with no console errors. The sign-in gate (signed out, a stranger's account, offline) from the start
  page's test hook. Shots in the session scratchpad's `ready132/final/` (the build as it stands) and `ready132/flow/` (main
  before the fixes), the gate in `ready132/gate_*.png`.
- The rules ledger (`tools/police/rules.mjs`) for anything not built or with a gap in the first half, and the policing
  engine's warnings.

## The checklist

### First open, sign-in and the save
| Item | State | Evidence |
|---|---|---|
| Start page paints at once, a loading bar tied to real steps, then BEGIN | ready | first paint 1.2 to 2.1 s, BEGIN ready 3.0 to 5.0 s (localhost, headless, a busy shared machine); shot `final/iphone17pro_02_start_ready.png` |
| BEGIN pressed by a finger goes in | ready | a real touch on the button's middle went in (`tools/firstrun132.cjs`) |
| Sign-in gate: SIGN IN WITH GOOGLE; a stranger's account turned away; offline TRY AGAIN | ready | shots `gate_signin.png`, `gate_private.png`, `gate_offline.png`; `firestore.rules` lets only the owner's verified account read or write; `cloud.js` signs any other account straight back out |
| The launch wipe ("Before the live launch: wipe everything") | **fixed here** | there was no way to do it: now `src/net/epoch.js` (the save's epoch `launch-1`): on the first open of the deployed build a device's old guild, contract, talk memory, start summary and first-time hints are put away (the account, the device id and the boot counter stay) and the guild starts from nothing; the cloud's save from before is copied once to `guilds/<uid>/lanes/run_prelaunch` (never deleted) and the new guild takes its place. `node tools/wipe132.cjs <port>` "launch wipe works" (a browser), `node tools/wipecloud132.mjs` "cloud wipe and sync work" (a stub Firestore), the policing's `static:the launch wipe` |
| A second device never pushes a new guild over the real one | **fixed here** | a bug found while building the wipe: with no contract under way on either side both saves carry no seed, `settle` read that as "the same contract", and a device that had never synced pushed its brand-new guild over the cloud's. A device that has never synced and holds only a new guild now takes the cloud's guild; one out of step asks (the existing conflict card). `node tools/wipecloud132.mjs` |
| The cloud's retry timer | **fixed here** | `flush` stored its retry timer in `this.retry`, the TRY AGAIN method's own name, so TRY AGAIN after a failed push would have thrown; the timer is `retryT` now |
| Offline and updates (PWA) | ready | every file under `src/` is in the offline shell (`sw.js SHELL`, checked); cache first, the service worker fetched fresh (`no-cache`), a new token replaces the old cache; the Firebase SDK comes from the network, so offline a device that has signed in before plays on its local save and pushes when back online (`cloud.js gate`, `flush`) |
| Google sign-in on the live site | **gap for the user** | the OAuth web client must list `https://ironquill-eaa9f.web.app/__/auth/handler` and the `web.app` origin (checkpoint, 3 Nov); this session cannot reach the live site or the console to confirm |

### The first minutes
| Item | State | Evidence |
|---|---|---|
| A new guild starts from absolute zero | ready | four founders at level 1 with no gear, 0 gold, rank F, the hall in ruins, 1 Thawmoot 1137 at 08:00 (`newGuild`; `static:the launch wipe` checks it) |
| A new player knows what the game is and what is theirs to do | **fixed here** | before: the first screen was the realm map with the Company already on the road and nothing saying what to do (the hall's and towns' first-time hints only say "drag" and "tap a hero"). Now a WELCOME TO THE GUILD card on the map and in the hall, once, until GOT IT: the guild starts from nothing; the Company and the Steward run on their own; what is the player's (the next stop, rooms, gear, the cards that ask); tap any word to learn it; HOW IT PLAYS opens the handbook's first page. Shots `final/iphone17pro_03_first_frame.png`, `final/iphone17pro_05_hall.png`, `final/iphonese_03_first_frame.png` (and the UI audit's `welcome`, `welcome-hall`, `welcome-done`) |
| The first lines in the feed made sense | **fixed here** | a new guild's first two feed lines were "The coffers could not cover 4 heroes' wages today" (and each founder's mood fell), on days 1 and 2, before any contract could pay. The founders draw no wage until the first contract pays (`steward.js stewardDay0`); the wages tip and the handbook's money page say so |
| The Company sets out on its own | ready | at 08:00 on day 1 for Miller's Barrow (Grade I), "the Steward's choice, a contract to suit the Company's level (1) near the hall"; the realm card names the next stop and why |
| The first quest | ready | QUESTS: "I · The Broken Charter: take the torn charter found in the ruined hall to the archivist at Greywater's temple", the Steward fitting it in; after the first contract the next stop is Greywater "for I · The Broken Charter" |
| The first contract, watched | ready | ADVENTURE: Grade I, floor 1, the master named, the chronicle, the party, the belt; won with 78 slain, +634 gold, 16 items, +25 renown (shot `final/iphone17pro_16_first_contract.png`) |
| HEROES, the Guild screen or STASH tapped while a contract's result card is up | **fixed here** | they opened nothing visible until CONTINUE (the card covered the sheet); a tab now puts the card away as CONTINUE does |
| The hall's first room | ready | ROOMS: every foundation there, gold only (Barracks 500 gold and 10 scrap, two days); CAN'T START says why; the Guild screen says the Steward builds the Barracks next when the coffers hold 1,454 gold; the Steward raised two room tiers by day 10 (balance) |
| Greywater, the first town | ready, slow to open | the town opens behind "Entering Greywater"; on this busy machine 19 s for Greywater and 27 s for Highmoor (65 s at a quarter of the CPU); their layouts alone take 1.5 s and 8 s here (`new CityMap`), the rest is painting behind the cover. See "gaps for the user", C |
| Time away and "Since you left" | ready | eight hours away: "the realm lived 40 minutes of it", about two days, two contracts cleared, +21 renown, gold in plain words, levels 1 to 2 (shot `final/iphone17pro_22_since_you_left.png`); `tools/awaycheck.cjs` in the release checks |
| Every feature explained (tips, HOW, handbook) | ready | the policing's `handbook` and `tips` checks pass; the handbook's 33 pages open from the Guild screen and from the welcome card |

### The early game, played (ranks F to C, Grades I to IV)
| Item | State | Evidence |
|---|---|---|
| Levelling and rank pace | ready | six guilds, 60 days: Company level 4.5 at day 10, 7.5 at 20, 10.2 at 40, 12.5 at 60; rank E by day 20; one guild, 700 days (seed 4100): rank E by day 50, D by day 150, C by day 400 (about 8 real days of casual play); Company level 11, 23, 38 there |
| Gold early | ready | coffers about 1,250 at day 10 and 2,000 to 2,700 from day 20 to 60 while the Steward builds 12,700 of rooms by day 60; wages, upkeep and repairs well covered |
| At-level wins, Grades I to IV (aim about 80 to 92%) | ready | every site of the grade, 48 runs each, built monsters: Grade I 43/48 (90%), II 42/48 (88%), III 38/48 (79%), IV 43/48 (90%) |
| Contracts won on the long road | ready | Grade I 177 of 181, II 35 of 35 (balance, 60 days); III 21 of 22 and IV 19 of 20 a block (road log) |
| The story and town quests move | ready | four guilds, 60 days: 31 quests done, 6 in hand, 24 lapsed; every tracked quest worked within 6 days (16 of 16); no faults (`questFaults`) |
| The Steward never stuck, nobody teleports | ready | continuity 20 guilds by 30 days "no breaks"; the policing's sim layer (guilds for weeks, every hour) |
| Determinism | ready | `node tools/determinism.mjs`: 21 "same" |

### Towns, the hall and the world
| Item | State | Evidence |
|---|---|---|
| Staff keep their hours (the coordinator's flaky check) | **fixed here** | the live check "town life: staff keep their hours" sat at 83 to 84% against 85%. Both causes found: (1) a real bug: a shopkeeper at a task of their trade when the shop shut worked on until the task's time ran out, up to half an hour of the clock, then closed up, so a shut shop still had its people in it (`citymap.js` now ends the task on the hour, `perform.js shutNow`); (2) the check counted a market trader at home in the house beside the market as "still at work" (Highmoor). Fixed the cause, not the threshold: Greywater 90.7% to 100%, Highmoor 82.5% to 93.1% from the code fix alone and 99.4% with the check reading home as home (`townlife.mjs` now "closed up and gone by half an hour after closing" 100% and 98%) |
| Seasons in towns | ready | the rules ledger still said towns keep summer; that was built in iq-m5-116 and is held by `audit116`'s seasons check: the stale gap taken out |
| Weather and fog | ready | the policing's weather checks; Miller's Barrow plays with marsh vapour and a torch lit against it in the first contract |
| Visual bugs on the phone shapes | ready | the UI audit on this build (below), the iPhone SE, 17 Pro, Pro Max, Android and the installed 17 Pro |

### The rules ledger in the first half
- Not built: only the giant bosses (M6). Nothing else marked `todo`.
- Gaps (held only by eye): the Company's four never split over pages, the lair door card in the UI audit, squads' quests and
  standing, unlearned book skills hidden, natural talk's replies, the start page's still land (iq-m5-103 tool). None blocks
  the first half.
- The launch wipe was a "process" rule done by hand; it is now built and held by `static:the launch wipe`.

## Gaps for the user (each with a recommendation)
A. **The deploy and the launch wipe.** The wipe fires on each device the first time the deployed build opens (its old
   guild is put away; the cloud keeps the old save in `run_prelaunch`). Recommendation: before deploying, close the app on
   every device; deploy this build from a fresh session with `FIREBASE_TOKEN`; open it on the phone first and play the
   first minutes there, then open other devices (they take the phone's new guild). Never change `SAVE_EPOCH` unless you
   want another wipe.
B. **Google sign-in on the live site.** Add `https://ironquill-eaa9f.web.app/__/auth/handler` and the `web.app` origin to
   the OAuth web client in the Google Cloud Console (the checkpoint's 3 Nov note); this session cannot check it.
C. **A town's first open is slow.** Each cold launch builds a town the first time it is opened (Greywater 19 s here on a
   busy machine; likely a few seconds on the phone; Highmoor longer). Recommendation: build the Company's current or next
   town in the background while the map or the hall is open (as the grown quarters already are, `growWarm`), so tapping
   into it opens at once. A view-only change, about a day's work; say yes and it is next.
D. **The grand dungeons' floors (Grades V to VIII).** Six errors in the policing's "grand floors as built" on main (a
   library or a cavern lake cut in two at the Mire Fane, the Black Pyre, the Pale Throne, the Court of Winter and the
   Frost Giants' Howe). Not in the first half, but the release rule is 0 errors: recommendation, fix them in
   `sim/dungeon.js` (iq-m5-126's owner) before the launch deploy.
E. **Town quests lapsing.** About two in five town quests lapse in the first 60 days by their soft time limits (the quest
   rework's design). Recommendation: keep it (the Steward and the log say why, and the story never lapses); revisit only if
   the log feels like a list of misses in real play.

## Changed on this branch
`src/net/epoch.js` (new), `src/boot.js`, `src/net/cloud.js`, `sw.js` (the wipe, the fresh device, the retry timer);
`src/sim/steward.js`, `src/view/tips.js`, `src/view/handbook.js` (no wages before the first contract pays);
`src/view/hud.js` (the welcome card, a tab puts the result card away); `src/view/citymap.js`, `src/view/perform.js`
(staff down tools at closing); `src/main.js` (a debug read of a town's readiness for the tools);
`tools/firstrun132.cjs`, `tools/wipe132.cjs`, `tools/wipecloud132.mjs` (new), `tools/police/rulechecks.mjs` (the launch
wipe check), `tools/police/rules.mjs` (the wipe held by checks, the stale seasons gap), `tools/police/townlife.mjs` (home
counts as gone), `tools/uiaudit.cjs` (the welcome card's states), `tools/startperf.cjs` (its saves carry the epoch),
`tools/roadlog.mjs` (the Map Room's column read the wrong key).
