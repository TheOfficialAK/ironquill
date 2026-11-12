# The final weave audit (iq-m5-275, 12 Nov 2026, branch `work-weave275`)

The standing rule (CLAUDE.md, "The final weave audit"): the engines that govern how everything connects (the Audit & Logic
Policing Engine with the continuity engine and the logic and realism checks, and the advisor) run one whole-game audit of
the interconnections: every system feeding the others, nothing orphaned, nothing contradicting, every place, item, event
and story thread reachable and explained. With it, at the user's word, the road scenes' camera rule (`src/main.js
SCENE_CAM`, `tools/scenecam274.cjs`) and the other panning views.

Run on the launch build (iq-m5-275 at 35a00a7), in two hours on a machine shared with the full release tier, so every run
was short and taken once.

## What was checked

1. **The interconnection read** (static): every export in `src/` against its readers (186 exports nothing else reads, 90
   of them not even a tool; listed below), every `g.realm` field written and read, every Charter switch and edict to the
   code that obeys it, every `g.settings` field, every sheet kind opened against its row in `src/view/sheets.js`, every
   fault list (`*Faults`) against the continuity engine, every story step's dungeon and place against the world, every
   gate written as "the rank's index + 1" (the off-by-one iq-m5-274 found in `blocked`), the end game's five marks and
   the realm's own extra mark, the events' ids and what each waits on.
2. **The whole-game engines, once each, short:** `node tools/continuity.mjs 6 20` (and again after the fixes),
   `node tools/eventseen.mjs 2 60`, `node tools/storyroad272.mjs 2200 4100 without 250` (the story on the long road with
   the new renown), the advisor's layer (`node tools/police.mjs --only=advise --quick`), the reach, dead-end, tooltip and
   handbook checks, the rules ledger, the comment lint, every file parses, the code map; `node tools/determinism.mjs`
   after the sim changes.
3. **The panning rule:** how each view moves its camera (towns, the Guild Quarter, the forward camp, the Company's camp,
   road scenes, raids, the realm map), anything that follows or pans unasked, and where each opens.

## Findings

### Blocking for launch (fixed)

- **No Grade VIII dungeon was ever charted, so Act V and the end game's Crypt of Ash could never be reached.**
  `src/sim/realm.js chart` charts a site when `s.grade <= Math.min(reach, ri + 1)`; at rank S `ri + 1` is 7, so the eight
  Grade VIII dungeons (the Crypt of Ash, Oswin's Tomb, the Ashgate Approach, the Frost Vault, the Court Under the Hill, the
  Pale Throne, the Wreck of the Black Gannet, the Frost Giants' Howe) stayed rumours for ever and `blocked` answered "Not
  charted yet". iq-m5-274 mended the same off-by-one in `blocked` ("Needs rank S" at rank S) but not here, so its fix had
  no effect in play. Act V's three steps (Oswin's Tomb, the Frost Vault, the Crypt of Ash), the end game's "Clear the
  Crypt of Ash" mark, a Grade VIII master's under-vault (`changes.js openDeep` opens it through `openSite`, which charts by
  `chart`), the Heat deed for the deepest dungeon and the ladder's mythic spoils all waited on it. Proved with a rank S
  guild and the Map Room at its full reach: before, all eight "rumour, Not charted yet"; after, all eight charted and open.
  - Fix: `src/sim/realm.js gradeTop(rank)` (the highest grade whose own rank the guild holds: the old `index + 1` for
    ranks F to A, 8 at rank S), used by `chart` (`realm.js` line 283). The same cap in the life engine:
    `src/sim/life.js siteNear` (a town quest's dungeon near by, line 752), the keepers' tale of a dungeon near by (line
    763) and a town quest dungeon's grade (`qdSpec`, line 1016), which made a level 90 Company's quest dungeon Grade VII.
  - The rank-up note at rank S said "Grade VII contracts open up"; it now says "Grades VII and VIII" (`realm.js rankUp`).
  - Check: `tools/police/weave275.mjs data`, in the policing as `data:every grade a rank opens is charted and open
    (iq-m5-275)`: a guild at every rank with the Map Room at its full reach, `chart`, and every lasting dungeon whose
    grade's rank is held must be charted and open (and none before its rank); every story step's dungeon must open at some
    rank; the Crypt of Ash must open. On the launch build it fails with the three Act V steps and the Crypt mark; on this
    branch it passes.
  - Rough effect: none before rank S (the condition is the same for ranks F to A), so the first two thousand days and the
    pace guard do not move; determinism same.

### Should fix soon (not built: a balance or design call)

- **Rival guilds never enter a Grade VIII dungeon, even at rank S.** `src/sim/rivals.js` line 77 (`s.grade <= ri + 1`,
  their own trips) and `src/sim/finder.js siteFor` line 156 (a guild's run in the Party Finder) carry the same cap as
  `chart`. A rank S rival's renown, its DEEPEST row and a Party Finder ask stop at Grade VII. Left as it is because it
  moves the rivals' renown at the top, and with it the end game's "first among all the guilds for a week" mark; a one-line
  change (`gradeTop(q.rank)`) once the user wants the rivals there too. `src/sim/wall.js pickSite` (line 191, which
  dungeon a rival's post names) has it too and is words only.
- **The end game cannot be completed at launch.** Its fourth mark, "Slay the great beast that walks the realm when it
  comes", is met only by `E.bossSlain` (`src/sim/endgame.js` line 58), which nothing sets: the world boss is M6's. The
  journal shows the mark without saying it is not in the realm yet. The user's call: leave it (it says "when it comes"),
  word it as to come, or hold the mark back until M6.
- **The realm's own extra mark can be lost for good.** When it is drawn as "See every regional tale to its end" or "Break
  the Ashen Cult" (`endgame.js EXTRA.regions`, `EXTRA.cult`), a side tale given up in the quest book (`arcs.js takes`:
  a dropped tale that is not the main story is never taken again), the Charter's QUESTS at NONE, or a tale whose level
  window passes before it comes up (`arcs.js arcDay`: a side tale opens only while the Company is within its grade's
  levels plus 25, three open at most) leaves that mark unreachable in that realm. Not seen on the runs here (the window is
  wide), but nothing guards it. The user's call: let a given-up tale be taken up again, or have the extra mark count only
  the tales still possible.

### Later

- **Two events share an id each:** `rivals` (a road event, `src/sim/events.js` line 69, and a street event, line 271) and
  `rats` (a street event, line 305, and a town event). They share a cool-down and a count (`events.js mark`, `D.seen`),
  and `eventById` finds only the first; the town event keeps its own key (`town:` prefix), so only the road and street
  `rivals` touch. Harmless now; renaming one changes old saves' cool-downs and the events' draws, so it waits.
- **Larkspire's makers' fault list was asked by nothing** (`src/sim/makers.js makersFaults`, written in iq-m5-219, the only
  `*Faults` nothing called). Now read by the continuity engine (`src/sim/continuity.js`, kind `makers`); continuity no
  breaks after it.
- **Dead helpers:** 90 exports nothing reads, not even a tool (the rest are read by tools only). None is a missing wire:
  each is a duplicate of words or a reckoning done elsewhere (e.g. `tactics.js TACTICS_TIPS`, whose words live in
  `view/tips.js tacHold`, `tacCalled` and the edicts' lines; `stress.js stressHeal`, done through `h.vHeal`;
  `wishes.js wishRest`, read through `people.js GRANTED`; `arcs.js arcQdFix`; `refill.js tenantsComing`), or a table kept
  for a check (`chitchat.js counterTalkCount`, `talkrun.js runBankCounts`, `mechtalk.js mechTalkCounts`). Two fields are
  written and never read: `g.realm.vet` (a veteran guild, `guild.js` line 83) and `g.swappedAt` (`twosaves.js` line 57),
  both for a reader's eye. In a road scene met by coach `src/main.js sceneFrame` works out `cam2` and never uses it.
  None is worth touching before launch.
- **The handbook's "Time, speed and time away"** WHAT YOU DO is 433 letters against the 330 the handbook check asks for
  (a warning only).
- **Events not seen in 120 guild-days** (`tools/eventseen.mjs 2 60`): every water event, the night wisps of the Gloamfen,
  and 12 street events (among them the snowball fight in the north, the ash cough in the Cinder Reach, the gulls at a
  port, the fen's channel, the dice at night, the chimney fire's bucket line). Every one's need was read: each waits on
  where the Company goes in its first two months (no boat journey, nowhere north, no fen town, a tavern at night) or on
  the Cult's threat or rank, never on something that cannot be; about 32 street events in 120 guild-days over 30 kinds
  leaves a dozen unseen by chance. The water's own check (`tools/police/water229.mjs`) plays them.

- **A raid's countdown to take stolen goods back leads nowhere** (the advisor, `src/sim/vault.js`): the treasure room
  shows how long is left to win back what a raid took, but the revenge raid is M6's, so nothing can be done in the time.
  Word it as lost (or as "until M6") before players wait on it, or leave it for M6; the user's call.

### Design questions for the user

- The four above (the rivals at Grade VIII, the end game's world boss, the extra mark that can be lost, the raid's
  countdown) (the rivals at Grade VIII, the end game's world boss, the extra mark that can be lost).
- **COMPANY in a town opens the town where its camera was left** (at first its square), not on the Company: the card
  says where they are, and tapping a hero follows them. Should COMPANY bring the camera to the Company in a town, as it
  glides to them on the map?

## The panning rule

The user's rule (12 Nov): outside dungeons nothing pans or follows unasked, and no view rests on empty ground.

| View | How the camera moves | Opens on | Verdict |
|---|---|---|---|
| Road scenes | `main.js sceneCamAt`: set once between the Company and the meeting spot, re-framed only when the Company would leave the box, a drag holds it 10 s | the Company and the meeting | holds (the 274 build; `tools/scenecam274.cjs`) |
| Towns | still; eases to a hero only when the player follows one (`followIn`, line 834), to a happening only from its WATCH chip (`stage.follow`, let go by a drag), a tapped name jumps once | the town's square | holds |
| The Guild Quarter | still; a followed hero or a tapped person only (`followIn`, `npcCard`'s NEXT) | the great hall | holds |
| A raid on the hall | follows the raiders' fight (an instance, as a dungeon is); a drag frees it, a tap follows anyone (the user, 11 Nov) | the fight | as the rule allows |
| Forward camp, the Company's camp | still (`campmap.js`, `campwatch.js camHome`) | the fire (and the camp's mouth) | holds |
| The realm map | COMPANY glides to the Company and follows it on the road (asked); a followed squad (asked); **MAP, the map to browse, also kept following the Company** | the Company, else its site or place | **fixed** |

- **Found and fixed:** the realm map's `follow` (`src/view/realmmap.js` line 1199) was set the first time the map was
  drawn with the Company on the road, whatever tab drew it, and by COMPANY (`main.js onCompanyMap`); MAP opened the same
  map and never let go, so the map to browse kept easing after the Company until the player dragged it. Now `main.js`
  lets go of it whenever the map on screen is not the Company's (`hud.realmCo`, which reads the sheets stacked over it
  too, so a card opened over COMPANY's map keeps it following); COMPANY takes it up again. View only. Check:
  `tools/police/weave275.mjs statics` (`static:the map to browse holds still (iq-m5-275)`).
- No view opens on empty ground: each opens on a named place (the square, the great hall, the fire, the Company or its
  site). A road scene with no meeting spot frames the Company itself (`sceneFrameAt`).
- The user's ask for a check of panning issues beyond road scenes: the static check above holds the realm map's rule;
  a browser check for towns, the Quarter and the camps in the manner of `tools/scenecam274.cjs` (the camera never
  moving with nobody followed) is left for a later build.

## Fixes in this branch

| File | Change | Check |
|---|---|---|
| `src/sim/realm.js` `gradeTop`, `chart`, `rankUp` | Grade VIII charted and open at rank S; the rank S note | `data:every grade a rank opens is charted and open (iq-m5-275)` |
| `src/sim/life.js` `siteNear`, the keepers' near tale, `qdSpec` | the same cap: Grade VIII near dungeons and quest dungeons at rank S | the same, determinism |
| `src/main.js` (the realm branch of the frame) | MAP holds still; only COMPANY's map follows the Company | `static:the map to browse holds still (iq-m5-275)` |
| `src/sim/continuity.js` | the makers' faults read | `node tools/continuity.mjs 6 20` |
| `tools/police/weave275.mjs`, `tools/police/registry.mjs` | the two checks | |

## The runs

| Run | Result |
|---|---|
| `node tools/continuity.mjs 6 20` (before and after the fixes) | no breaks, both times |
| `node tools/eventseen.mjs 2 60` | 63 of 89 road, street and water events happened; the rest read above |
| `node tools/storyroad272.mjs 2200 4100 without 250` (stopped at day 2,000, the launch code) | Act II's Blackwater waits for rank C (day 42 to 402), Act III opens day 425, rank B day 976, Emberdeep then the Slag Kings wait for rank A, rank A day 1,960 (level 66), Act III done day 1,966, Act IV's Mire Fane and The White Causeway by day 1,980, then the Ashen Court waits for rank S: as iq-m5-274 measured; Act V's Grade VIII steps are the ones this audit opened (rank S is about day 4,200, so the long road does not reach them in a short run; `weave275.mjs data` proves them open) |
| `node tools/police.mjs --only=advise --quick` | 0 errors, 8 proposals: the raid's countdown (above), forward camps seldom asked for in the first 30 days, events unseen in 30 days, 101 catalogued things never placed in the sampled places, the props still lit sprites under the sky (bushes and bracken first), three for the crossings (a ferry lantern at dusk, the washed-out stretch on the realm map, gulls and a towpath horse by the decks) |
| the reach, dead-end, tooltip, handbook checks and the rules ledger | 0 errors; 3 warnings (the handbook page's length above, and the ledger's two notes that M6's giant bosses and the early ideas are not built) |
| every file parses, the code map, the comment lint | 0 errors |
| `node tools/determinism.mjs` (after the sim changes) | 25 of 25 same |
| the two new checks (`weave275.mjs`) | pass on this branch; on the launch build the data check fails with the three Act V steps and the Crypt of Ash, the static one with the map following |

Not run, by the brief: save compatibility (the guild is wiped at launch), the full tier (running in the launch tree).
