# The launch wipe: a new guild from zero (iq-m5-131)

**Since iq-m5-223 the game also has NEW GAME on the start page** (the user, 11 Nov: two saves, rolling): see the last section. The launch wipe below is unchanged and still separate.

The standing rule: before the live launch, wipe everything; the guild starts from absolute zero. This is how it is
done, once, for the soft launch. **Since 12 Nov 2026 the launch build runs it for the user** (the user: "the launch wipe,
do it for me"; see "The launch build's own wipe" below). By hand it runs only with the address below and the typed
confirmation.

## What it does

- The four founders start again at level 1 in the ruined hall, with nothing else: a new realm, no gold, no rooms, no
  quests, no relics, no lessons about bosses (`src/sim/save.js newGuildFromZero`, the same guild a first launch makes).
- The old guild is kept aside, never deleted:
  - on the device that does it, in the backup slot (IndexedDB, `src/net/backup.js`);
  - in the cloud, as the document `guilds/<uid>/lanes/run_prelaunch` (written and confirmed **before** anything is
    replaced; if the cloud cannot keep it, nothing changes and the game says so).
- The new guild carries the wipe's id (`g.wipe = 'launch'`). Any other device that still holds the old guild gives way
  to it the next time it opens (`src/net/cloud.js settle`): it keeps its own copy aside as the cloud's `run_backup` and
  takes the new guild, without asking. (Without this, a phone with the old guild would show the "two saves disagree"
  card, and picking the wrong side would bring the old guild back.)
- Local storage of the game is cleared except the sign-in and the device's id (`ironquill.device`, `.account`, `.uid`):
  the tips, the heard conversations and what the heroes learned start from nothing too.
- The id is used once: the device remembers it (`ironquill.wiped`), the guild carries it, and the page's address is
  cleaned at once, so a reload or opening the same link again never asks a second time.

## It cannot happen by accident

- It is asked for only by opening the game with `?newguild=launch` in the address. Nothing in the game's screens leads
  there (NEW GAME on the start page, since iq-m5-223, is its own path: it keeps the old guild as the previous one).
- It waits until the game is signed in and has read the cloud (or the cloud is off), with nothing else on screen (the
  start page and time away finished, no "two saves disagree" or "playing elsewhere" card).
- Then a question names the guild that would be replaced (its name, date, rank, heroes and gold) and asks the player to
  **type NEW GUILD**. Anything else, or Cancel, changes nothing ("Nothing was changed: the guild plays on.").

## Step by step, for the user to confirm

1. Make sure the release with this (iq-m5-134 or later: it also fixes the cloud save) is deployed: `firebase deploy --only hosting` (the rules are unchanged; `--only hosting,firestore:rules` does no harm). Check the save light is green after a minute of play: the old guild must have reached the cloud before it can be kept aside there.
2. On the iPhone, close the home-screen app fully (swipe it away), so it does not hold the guild while the wipe runs.
3. In Safari (not the home-screen app), open
   `https://ironquill-eaa9f.web.app/?newguild=launch`
   and sign in with alastairkhoolt@gmail.com if asked. If a card says the guild is playing on another device, choose to
   take over.
4. Press CONTINUE on the start page. A question appears naming the guild. Type `NEW GUILD` and press OK.
5. The game keeps the old guild aside, saves the new one to the cloud, and starts again on day 1 with the four
   founders in the ruined hall.
6. Open the home-screen app. It finds the cloud's new guild, keeps its own old copy aside, and opens on the new guild.
   (The home-screen app has its own storage on iOS, which is why step 6 matters and why the cloud carries the wipe.)
7. Any other device (a desktop browser) does the same the next time it opens.

To undo on the device that did it, before playing on: the backup slot holds the old guild (`__iq.restoreBackup()` in a
desktop browser's console); the cloud's `run_prelaunch` document holds it too.

## What was checked

- `tools/cloudtest.mjs`: "cloud started over for the launch -> adopt, keep ours" and "both started over -> as usual".
- `tools/savecompat.mjs`: the saves of iq-m5-106, 120, 125, 128 load and play on in this build, so builds after the
  launch keep the new guild's save working.

## NEW GAME and the two saves (iq-m5-223)

- The game keeps two guilds: the one in play and one other, the previous one. NEW GAME (small, below CONTINUE) puts the
  guild in play aside as the previous one, replacing any older previous one, which is then gone, and starts a new guild
  from zero the way the launch wipe does (`src/sim/save.js newGuildFromZero`; the game's local storage cleared except
  the sign-in and the device's id). SWITCH TO PREVIOUS GUILD swaps the two; neither is lost.
- Each is confirmed on its own card by holding a button for two seconds. NEW GAME's card says which guild is wiped for good
  (the one kept aside; "To keep it, switch to it first") or that nothing is wiped, and which moves to the previous slot;
  a second hold is asked only when a guild is wiped.
- The previous guild is kept on the device (IndexedDB, key `other`) and in the cloud as `guilds/<uid>/lanes/run_previous`,
  written in one batch with the guild's own lane **before** anything on the device is replaced; if either cannot keep
  it, nothing changes and the card says so. It needs the account signed in and online.
- The guild swapped in carries a new wipe id, so other devices take it without the "two saves disagree" card, keeping
  their own copy aside as `run_backup`.
- To undo a NEW GAME: SWITCH TO PREVIOUS GUILD on the start page.

## The launch build's own wipe (12 Nov 2026)

The user asked for the wipe to be done for them. The launch build carries it (`src/net/backup.js LAUNCH`, `autoWipe`;
`src/main.js` calls `wipeForLaunch(id, true)`): the first time a device opens the launch build, signed in with the cloud
read (or with no cloud) and nothing else on screen, a guild that predates the build starts again from zero by the very
path above, without the typed question:

- the old guild kept aside first, on the device (the backup slot) and in the cloud (`run_prelaunch`); if the cloud
  cannot keep it, nothing changes and the game says so;
- the new guild carries the id `launch`, so the home-screen app and every other device take it from the cloud, keeping
  their own old copy aside as `run_backup`, and are never wiped themselves;
- never a guild started from zero after `LAUNCH.from` (a NEW GAME or a new account after the launch build was made),
  never twice (the guild's id, the device's `ironquill.wiped`), never after `LAUNCH.until` (26 Nov 2026), never a
  brand-new guild with the cloud off, and never in the checks' automated browsers (`navigator.webdriver`, unless a test
  sets `__IQ_WIPETEST`);
- checked: `node tools/cloudtest.mjs` (the launch cases), and a browser run that loads an old guild in the launch build:
  an automated browser leaves it, a phone-like run starts it from zero once, and a second load keeps the new guild.
