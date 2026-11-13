# iq-m5-283: sound and music, made in the browser (report)

Branch `work-sound-283`, from main at 312c285 (iq-m5-279). Not merged, not deployed, no PR. The M6 design's item 24 (B, signed off 13 Nov), built early as a release of its own at the user's word. Hero stats and loyalty are not part of it.

## What was built

All sound is made by the game itself on the Web Audio API: oscillators, noise and plucked-string buffers worked out once. No sound files, nothing downloaded, so it works offline.

| File | What it does |
|---|---|
| `src/audio/engine.js` | The context (made silently on the first touch), the master and its limiter, three buses (score, effects, ambience), one shared echo, one shared vibrato, voice caps (16 notes, 10 effects), noise and plucked-string buffers, the switches, the volume, hidden and the screensaver. Never throws without an AudioContext. |
| `src/audio/voices.js` | 21 instruments (lute, harp, dulcimer, cittern; flute, recorder, shawm, fiddle, viol; choir, organ, hum, horn; bell, chime, gong, anvil, drip; tabor, frame drum, heartbeat), 6 drones, and 21 effect recipes (blows by style, bow, arrow, spells by 20 elements, heal, footsteps on 9 grounds, thud, trap, coins, level gained, the loot call by rarity, door, anvil, thunder, bell, bird, crackle, a murmured voice, a soft tap, a page). |
| `src/audio/scores.js` | Every place's score as data, and how a moment becomes a score's key. |
| `src/audio/composer.js` | Plays a score a bar at a time, scheduled 1.2 s ahead in one batch every 0.3 s (never every frame). |
| `src/audio/hear.js` | Reads the events the view already draws into effect cues. Read only. |
| `src/audio/sound.js` | What `main.js` calls: once a frame, the score and the ambience; a step's cues; a button's tap. |

Also changed: `src/main.js` (the calls), `src/view/saver.js` (`settingsOf` music, fx, vol; `SOUND_SWITCH`), `src/view/hud.js` (SETTINGS: MUSIC and EFFECTS side by side, VOLUME QUIET / MEDIUM / LOUD), `src/view/tips.js` (three tips, each with a HOW), `src/view/handbook.js` (a new short page, Sound), `index.html` and `sw.js` (iq-m5-283; the six files in SHELL).

### How the score adapts

- **Choosing:** each moment has a key: the start page; the Guild Quarter by its stage (0 to 3) and day or night; a town by its id and day or night; the realm map and the road by country; a dungeon by its setting or kind; a master's lair; a camp (by the road, the forward camp, inside a dungeon). Fights don't change the key: they play on the same score.
- **Each place its own:** a town's score starts from its country's consort, then its kind (capital, port, mining, hold, stilt town, village, fair, camp, the guild's own village), then its own seed (root, harmony, pace and its tune). Nights are slower and softer, the harp in place of the lute. The policing holds that every place has a score with a signature of its own.
- **Never an obvious loop:** each place's tune is a motif of 4 to 6 notes seeded by the place. Each bar a hash of the place and the bar decides the chord's colour and whether the motif is turned to the chord, inverted, run backwards, moved up or thinned. Sections of eight bars (everything, the accompaniment alone, the tune alone, or near silence) are drawn by the hash and the score's air, so it breathes.
- **Fights:** a drum comes in with the danger (the party's health, the foes in the fight, a master among them, a hero down), fills as it worsens, and the accompaniment quickens. A master's fight switches to the lair's score: its dungeon's air made graver (a frame drum, the choir, a horn).
- **Cross-fades:** each score has its own gain; the next fades in over 3.2 s as the last fades out. The shared echo eases to the new score's air.

### Each place's character, in a line

The Guild Quarter
- Ruins: wind over broken stone and one far-off flute (aeolian, slow, three-time).
- Restored: a lute by the fire, a recorder answering (dorian).
- The grounds: lute and flute, an organ's low note, a chime (mixolydian).
- The seat of the guild: harp, fiddle, the chapel's choir and the tower bell (lydian).

The countries (for towns; the road and the map derive from them)
- Vellmarch: a river town's dorian waltz on lute and recorder.
- The Heartland: bright ionian on harp and fiddle.
- The Gloamfen: black water, a low shawm's drone, dulcimer drops in the mist, slow.
- The Cinder Reach: the hijaz mode under smoke, a horn, frame drums and anvils.
- The Frostspine: cold and high, bells and a lone flute over long silences.
- The High Fells: a highland air in six, fiddle over a frame drum, the pipes' drone.
- The Rimefields: a lydian chime and a choir's breath on the snow, almost still.
- The Deepweald: old trees, harp and recorder in six, slow and green.

Town kinds on top: the capital's bells and choir, a port's jig with a tabor, a mining town's anvils in time, a hold's horn, the stilt town's dulcimer over water, a village thinner and slower, a fair quicker, a camp's march, the guild's own village with the Quarter's chime.

Dungeons
- Crypt: locrian under the vaults, a choir far off, a knell now and then.
- Barrow: a slow heartbeat, a flute like breath through a crack.
- Tower: the dulcimer's high spirals in phrygian over an organ.
- Abbey: the brothers' chant, the organ, a bell for the hours.
- Deep mine: low, drips like a struck chime, picks far off.
- Great gate: the hijaz on a horn, a deep drum at the walls.
- Den: close and pentatonic, a quick heartbeat, the shawm's growl.
- Old dig: the dulcimer picking through the spoil.
- Cave: a hum and water dripping into a great echo.
- Sunken sewer: phrygian and wet, drips, a long low echo.
- The Old Folk's halls: lydian and strange, harp spirals, chimes, a flute too high.
- Ashen forge: a horn over anvils in time.
- Frost vault: glassy bells, a choir like breath, very slow.
- Ruined fort: a soldier's air on the fiddle, a march, the pipes.
- Open quarry: open-air mixolydian, dulcimer and a chisel's ring.
- Overgrown temple court: a gong under green light, a choir.
- Wreck at low tide: the harp like water, the sea in the echo.
- Giant's hall: very low, a horn as big as the hall, a slow huge drum.
- The Mattock Kings' deep: a low choir of the old miners, horn and anvils.
- The blue ice caves: a gong and chimes, glacial.
- The blighted weald: locrian and wrong, shawm and harp out of step.
- The high ledges: wind and a pentatonic flute on the drop.

Camps and the start page
- By the road at night: a harp by the fire, a flute, the slowest air of all.
- The forward camp: the lute by the guild's tent.
- Inside a dungeon at night: a hum under the lantern, one string now and then.
- The start page: a horn's call, harp and choir.

### Effects

Read only from what the view already draws (`view/world.js ingest`), never from or into the sim: blows by the weapon in hand (the rig's own `heroStyle`; foes by family: bites and claws for beasts, smashes for brutes), bows and loosed shots, spells by element, heals, a level gained, the loot call by rarity, coins, deaths, traps, doors (a building peeked into in a town, a room's sheet opened in the Quarter), coins when gold is spent just after a tap, a soft tap on every button. Footsteps are the Company's own: a step each half pace, on the ground there is (stone, cobbles, boards, grass, dirt, snow, mud, wet stone, sand), two walkers heard at most. Ambience: wind and rain from the eased weather (`view/wxmix.js`), a crowd murmur by the town's size and the hour, voices in it, water by ports, stilt towns and the fen, fire in camps and by night, birds by day, an anvil in mining towns and the Quarter, the temple's bell on the hour, thunder after the view's own lightning. Each placed by distance from the party (or the camera) and panned left or right; at most six heard a frame, ten sounding at once.

### Behaviour

- On by default; MUSIC, EFFECTS and VOLUME on SETTINGS, kept in the save (`g.settings`); both off is silent and the engine does almost nothing.
- The first touch unlocks it silently; before it nothing is made. On Safari it asks for the "ambient" audio session, so it mixes with the phone's own audio and keeps to the silent switch.
- Hidden: the context is suspended. Screensaver: silent, the score and the effects alike (the score's bars let pass unscheduled, so it picks up in time on waking).
- Nothing throws where there is no AudioContext, and nothing waits.

## CPU (the user's phone heats up)

Measured in Chromium on a phone's shape (`node tools/sound283.cjs`), each scene with sound on and then with MUSIC and EFFECTS off. Two numbers:

- **The sound code itself on the main thread** (timed directly round every call), milliseconds of each played second.

| Scene | Score chosen | Most voices at once | Notes / effects in the window | Sound code, on | Sound code, both switches off | Main thread on / off |
|---|---|---|---|---|---|---|
| The Guild Quarter (ruins) | `quarter:0:day` | 9 | 12 / 1 | 1.65 ms/s | 1.14 ms/s | 986 / 955 ms/s |
| Greywater | `town:town:day` | 17 | 30 / 16 | 3.55 ms/s | 0.75 ms/s | 778 / 743 ms/s |
| The realm map | `realm:vellmarch` | 10 | 12 / 3 | 1.40 ms/s | 0.47 ms/s | 575 / 578 ms/s |
| A dungeon fight | `dun:barrow:fight` | 24 | 32 / 112 | 5.18 ms/s | 1.23 ms/s | 961 / 996 ms/s |

  So the sound costs about 0.15% to 0.5% of the main thread (a busy fight the most). Each window was 6 s, twice over, on against off; `docs/sound283/cpu.json` has the raw figures. The "off" column is still about 1 ms/s in these windows because the ambience is still fading out in the 1.5 s after the switch; once everything has let go, both-off returns at once.
- **The main thread's busy time** (Chrome's TaskDuration): on this machine the headless browser draws the game with all the CPU it has (600 to 1,000 ms a second either way), so the difference between on and off is within its noise. The direct timing above is the honest figure.

The synthesis itself runs on the browser's audio thread, not the main thread. To keep it light: the score is scheduled in small batches, plucked notes are buffers worked out once, the room's air is one delay line rather than a convolution reverb, the vibrato is one shared oscillator, ambience beds stop once silent, and voices are capped.

## Checks

| Check | Result |
|---|---|
| `tools/police/sound283.mjs` (registered: data "every place and effect has a sound", static "the sound settings and the Sound page", sim "sound never touches the sim") | 0 errors: the engine runs with no AudioContext and never throws; all 8 Quarter scores, every town (day and night), the road and the map in 8 countries, 22 dungeon settings and kinds, their lairs, 3 camps and the start page each have a score with a signature of its own; every event type `view/world.js` ingests has an entry; every effect has a recipe; a contract read every step for cues ends identically to one not read; the switches survive a save round trip; on by default |
| Canary "sound never touches the sim" (`tools/police/canaries.mjs`) | alive: passes on the shipped engine, and the sim check's comparison catches a reader that nudges the run |
| `node tools/checks.mjs --tier=smoke` | 168 checks, 0 errors (warnings were there before this build) |
| `node tools/checks.mjs --tier=touched --since origin/main` (run by the engine pass) | 183 checks, 0 errors, 53 warnings, none from this build |
| `node tools/checks.mjs --tier=canary` | 16 canaries, 0 errors |
| `node tools/determinism.mjs` | "same" in all 25 cases |
| UI audit on SETTINGS (`PORT=… ONLY=settings node tools/uiaudit.cjs`) | "no overlaps or clipped text"; no tap target under 44 CSS px |
| `node tools/sound283.cjs` (Playwright, Chromium, phone shape) | "sound plays": no AudioContext before a touch; one key press (a touch's stand-in) unlocks it and it runs; each visit chose its own score; the fight was heard; nothing threw |

Engine pass, `node tools/enginepass.mjs --since origin/main --engines=ui,language,logic,continuity`:

| Engine | Rules | Checks run | Errors | Warnings | Result | What it caught |
|---|---|---|---|---|---|---|
| language | 44 | 119 of 146 | 0 | 35 | pass | warnings only: the "Time, speed and time away" page is over its length guide (already so on main) |
| ui | 50 | 106 of 136 | 0 | 32 | pass | warnings only (the same) |
| logic | 79 | 149 of 199 | 0 | 50 | pass | warnings only (the same) |
| continuity | 31 | 84 of 115 | 0 | 35 | pass | warnings only: one stagey line in 4,229 heard (already so on main) |

No rule broken; every engine passed. The World Builder, lighting and weather engines weren't run: nothing they own changed (no art, places or weather drawing; the sound only reads the eased weather).

Found and fixed on the way: (1) the check's first stub of a canvas leaked into the checks after it (four false errors in the smoke tier); it now uses the shared stub, restored afterwards. (2) Greywater's first section of eight bars came up near-silent, so a town could sit 13 s with only its drone; a score never opens on its near silence now, and near silence keeps one soft note a bar. (3) The voice count leaned on "ended" callbacks and could creep up; voices are now counted by their own end times, which can't leak.

## Samples

Twenty scores rendered offline (OfflineAudioContext, 9 s, mono, 16 kHz) under `docs/sound283/`: `start`, `quarter-0-day`, `quarter-2-day`, `quarter-3-night`, `town-town-day` (Greywater), `town-highmoor-day`, `town-saltmere-day`, `town-cinderhold-day`, `town-hrimgard-day`, `town-reedmarsh-night`, `realm-vellmarch`, `road-fells`, `dun-crypt`, `dun-sewer`, `dun-feyhall`, `dun-forge`, `dun-frost`, `dun-crypt-fight`, `lair-giant`, `camp-road`. Each sample is normalised; in the game the score sits quieter under the effects.

## Decided (13 Nov) and open

1. **Hearing it on the phone:** no changes asked for yet. These samples are the first true check of the character. Every place's mode, instruments and pace are data in `src/audio/scores.js`, so any place that sounds wrong is a quick change.
2. **The default volume:** MEDIUM (0.7). Decided: kept as built.
3. **The silent switch:** on Safari the game follows the phone's silent switch (the "ambient" audio session), so a phone on silent plays nothing. Decided: kept as built (ambient).
4. **Not on the iPhone yet:** checked in Chromium only. iOS Safari's first-touch unlock and its suspend-on-lock follow the same code paths, but the real phone is the true test once it's deployed.
5. **The screensaver:** decided: fully silent (it had carried on at a third). `SOUND.saverDuck` 0; nothing is scheduled while it is on (`Player.skip`).
