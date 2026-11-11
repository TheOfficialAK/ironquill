# Open items: the master list (7 Nov 2026, main at iq-m5-139)

One de-duplicated list of everything agreed, signed off, queued, promised, or proposed and accepted that is not yet
built. Sources: `CLAUDE.md`, `docs/checkpoint.md`, `docs/points-7nov.md`, `docs/readiness-early.md`,
`docs/launch-wipe.md`, `docs/m5-living.md`, `docs/design-plan.md`, `docs/m5-places-spec.md` and
`docs/m5-places-ideas.json`, `docs/m5-treasury-spec.md`, the world, World Builder and M5 specs, the epic quests design
(https://claude.ai/artifact/MVwcbwyYeLh8EjfkipK2BK), and the chat from 31 Oct to 7 Nov. Each item was checked against the
code on `origin/main` (iq-m5-139); anything found built later was dropped. "check" marks an item that is uncertain.

The camp's and the dungeon nights' happenings and the heroes' lines stay private: nothing here names one.

## Agreed in chat but missing from the docs (or out of date there)

1. **The founders' family names were picked on 7 Nov:** Brann Ashford, Wren Hollowell, Odrin Vale and Brynja Stormhald.
   `docs/points-7nov.md` still says point 5 is "a proposal for the user to pick from first". Build B carries the names
   (`src/sim/people.js FOUNDERS` on `work-heroB137`). Chat, 7 Nov.
2. **Build numbers moved.** `docs/points-7nov.md` plans A to E as iq-m5-136 to 140. They were renumbered on release as
   iq-m5-140 to 144, because 136 to 139 went to the launch builds. Chat, 7 Nov.
3. **No pause after A to E.** The 4 Nov "pause and checkpoint" was lifted by "go straight on" (7 Nov, 10:19). The
   checkpoint's top still reads PAUSED. Chat, 7 Nov.
4. **Google sign-in (OAuth) is probably already done.** The readiness report still lists it as a gap. On 3 Nov the user
   was in APIs & Services › Credentials, and on 4 Nov asked why cloud saving was not working. Cloud saving failing means
   sign-in was working by then: Firestore was refusing the saves, which iq-m5-134 fixed. **check** with the user, then
   strike it from `docs/readiness-early.md`. Chat, 3 and 4 Nov.
5. **The phone already runs a fresh guild.** Re-adding the app on 4 Nov started a new guild on the phone (rank F, 0 gold,
   1 Thawmoot), because the old copy never reached the cloud. The launch wipe step is unchanged, but the guild it keeps
   aside may be that fresh one. Chat, 4 Nov.
6. **A promise if the bottom band comes back.** If the black band is still there after re-adding the app, redraw the start
   page backdrop to the full screen height and keep the buttons inside the window. Only on the user's go-ahead. Chat, 4 Nov.
7. **When raiding rival halls unlocks.** The design plan's answer, given in chat: at Act III of the story. A list of rivals
   shows what the scouts know. A party of 4 to 12 goes in. Targets are matched to the guild's strength. Then revenge
   raids, truces and alliances. Chat, 3 Nov. It is in the design plan, but not in CLAUDE.md's M6 notes.
8. **The checkpoint says "R1–R4"** for the M6 Treasury items. The Treasury spec lists R1 to R3 plus P4. **check** whether
   an R4 exists on the Treasury page (https://claude.ai/artifact/9Gi5jskCyj4s3345jKz3GD).

## Answered and done (7 Nov)

- **The Party Finder signed off (the user, 11 Nov: "party finder, all as recommended"),** A1 to G1 of `docs/designs/party-finder.md`, with F1 changed: "founder team can leave do runs themselves as long as there are 3 and with a healer (type) and tanker type. those that are out and about will rejoin the party when completed." Built as iq-m5-229 (built as iq-m5-211, branch `work-finder211`); the standing rule The Company together amended in CLAUDE.md.
- **G2's three open questions answered (the user, 8 Nov, "as recommended"):** (1) the guild's level stays as built, the middle of the Company and the longest-serving heroes up to the old barracks' count (`sim/hall.js coreRoster`); (2) the Steward hires past the old beds only while the gold also covers the Company's gear, on top of the reserve and the next room's want, and the lodgings' upkeep is lowered too if the gold is still drained: built as iq-m5-201 (`work-hire201`, `sim/steward.js gearFund`); (3) a squad's haul and gems stay in the renown pool as built. Recorded in `docs/designs/guild-growth.md`.
- **The renown gap after G2 (the user, 11 Nov: ship iq-m5-201, then hunt it down):** found and mended in iq-m5-209: the named monsters came back mostly in the squads' contracts and paid the pool's sliver; a named monster now meets a squad only as the pool's share (`sim/squads.js squadMonsters`). Renown at day 1,500 back to before G2's pace (seeds 4100 and 6100: 110,248 and 106,217 against 107,213 and 93,451). Closed.
- **The Steward and the gate wardens in a raid (the user, 8 Nov, "ok add to plan"):** they become a small defence party that wears the raiders down as much as it can and falls back only when nearly downed; added to the guild growth's G5 (`docs/designs/guild-growth.md`). Not built yet.
- **Deployed 8 Nov (the user: "reset and deploy latest"):** main at iq-m5-180 (0b1724a) is live at https://ironquill-eaa9f.web.app (hosting and the Firestore rules; the live site was at iq-m5-129). The pre-deploy save check was stopped on the user's word, since the guild is being reset. The launch wipe is the user's to run: open the game once until the save light is green, then `?newguild=launch` in Safari and type NEW GUILD, then remove and re-add the app.
- **The last seven M5 designs signed off (the user, 8 Nov: "all as recommended i assume you make it the best sense"):** every choice A (1A–19A) on https://claude.ai/artifact/Y4nUb4SqaAtrpEqLJijMYQ, text in `docs/designs/m5-designs.md`: boss mechanics by grade (a pool from Grade III, drawn by family; the fury grows faster at VII–VIII, never a wipe on a timer; the boss sheet shows a mechanic once seen), stress and earned traits (a stress bar beside mood; a virtue for the contract, kept after three; honours and fears, every fear with a way back), collections (one COLLECTIONS tile, five books, small boons under one cap, never XP or renown; deeds done and hints, never totals), the Heat dial (on the Charter, applied by the Steward; drawn modifiers you can bar; gold, materials, finer finds and deeds, never XP or renown), commissions (the Steward leans to them when cheap, you can pin one; paid in goods), dungeons that fill up again (their own kind, sometimes new tenants under the site's master; whole again after a fall-back), rumours sometimes wrong (about 1 in 4, 1 in 10 from a firm source; details only, charted facts never; told with source and how sure, settled once seen). Five builds.
- **Pulls by real battle logic (the user, 8 Nov: "you decide based on real world battle logic"):** a party falls back to a doorway whenever it is outnumbered by weight of threat (not heads) or under fire from two or more shooters it cannot reach, with a cleared passage close behind; the Charter sets the margin (Careful and the "Hold the doorways" edict small, Steady about one and a half times the party's weight or two shooters, Bold only when badly outmatched, about twice or three shooters). Built in battle AI build 3 (iq-m5-175).
- **The six small questions answered (the user, 8 Nov, "all ok"):** Google sign-in confirmed set up (strike it from `docs/readiness-early.md`); town quests lapsing kept as they are; the crones' and bound spirits' trim applied (their tricks costed a little lower in `FAMILIES[].x`, so they are a little harder as Grade IV masters; rides with the next fix build); iq-m5-115's held choices kept as built (the three halls on their old plots, the cathedral's size); the roads' meander kept; the dungeon camp shots need no look. On "keepers without work" (the made-up keepers of places the townsfolk do not staff: talk and a rumour, no quests) the user asked instead for **life in the Guild Quarter**: "NPCs can wander around the guild compound and naturally like live life do stuff that needs to be done but also just live. we should have normal stuff for our staff to do as they wish." So: the Quarter's staff, household and heroes at home do the work that needs doing (chores, deliveries, mending, the garden, the stables) and also live: meals together, free time as each likes (a walk, a game at a table, a pipe on a bench, fishing at the pond, chatting, reading, tending a pet), coming and going naturally, never idle-wandering with nothing shown. Queued as its own build after the furniture follow-up (iq-m5-165) lands.
- **The unscheduled ideas the user wants on the road (8 Nov):** Hollow Rifts (event dungeons with stacked modifiers) and guild raids of three parties or more; mythic grades past VIII, the Hollow Descent (an endless dive) and the New Chronicle (a new guild in a fresh realm with legacy perks); a Heat dial (modifiers of your own for bigger rewards); daily and weekly commissions; dungeons that repopulate; rumours that are sometimes wrong, and when wrong can turn out worse or better than told. Each gets a design for sign-off before it is built. Placed: the Heat dial, commissions, repopulating dungeons and uncertain rumours in M5 after the places batch; Hollow Rifts and guild raids with M6's raids; mythic grades, the Hollow Descent and the New Chronicle after the end game. Dropped from the list (not picked): share cards, hero story arcs in pairs, birthdays in the tavern.
- **Furniture use comes and goes (the user, 7 Nov):** "the furniture doesn't have to ALL be used and ALWAYS be used. just naturally so. comes and goes." Pieces are used at believable times, often idle, people drifting to and from them; never forced into use for a check (iq-m5-161 relaxes the check and the rule).
- **Signed off 7 Nov (later), "ok, all as proposed":** the UI redesign (https://claude.ai/artifact/CaTkRLK8239XwFqMxSGtL7): A1 the tab bar COMPANY · HEROES · MAP · HALL · GUILD, B1 dots and a leading line, C1 one quest book, D1 the Guild screen as one-tap tiles, E1 one foot bar on every sheet naming where it goes (the X goes), F1 shortcuts from where things happen; four builds, view only. The guild growth (https://claude.ai/artifact/GFoHKwTwyNsrDb4vNgTCNF): A1 a roster to 100 by beds and rank, B1 five tiers for every room (the Map Room three), C1 squads under captains with standing orders and the Muster board (warbands of eight in M6), D1 squads pay their own way and the reserve on half a wage, E1 squad renown in one capped pool (the road holds), F1 rivals grow (5 to 80) and raids scale (about a dozen a side); five builds. And the gear build's open question: the six bases without a trait (hand axe, quiver, tome, grimoire, lute, harp, and a dagger in the off hand) get a small trait each, with G2.
- **Furniture answers (7 Nov):** inns and taverns busy from dusk; training dummies, the tilt rail and the heralds' board used by heroes and the town watch; homes stay shut. And the user's note: a person using a piece is never drawn with the piece on top of them (the trough, the counter, the coop, the well in the shots): the depth order fixed.
- **The user's four points, 7 Nov (later):** (1) the UI redesigned, since key sections are hidden under several menu levels: an audit and a proposal with mock-ups first, for sign-off; (2) the Guild Quarter's buildings with more tiers, better designs and fittings, and a much larger roster (the user: the barracks' cap is too low, "actual games have much higher limits. reference guild wars game"; today 4/6/8/10, +1 by the perk; rivals keep 5 to 7): a proposal first, for sign-off; (3) every piece of furniture a person would use is used and drawn in use: built as iq-m5-155 (branch `work-furnJ155`, not on main yet; `src/world/uses.js`, `tools/police/furn155.mjs`); (4) people's movement matches their speed (no sliding, "almost like rollerblading"): being built (iq-m5-154).
- **Battle AI, more strategic (the user, 7 Nov: "redesign or fix the battle AI, it's to be more realistically strategic not just reactive. for both range and melee"):** answers: both sides (heroes and foes) fight strategically; a proposal first; keep at-level difficulty (wins about 75 to 95%, rough). Proposal https://claude.ai/artifact/Ve1EqhX2T63uxX5EZwVaEu (audit, six decisions, four builds). **Signed off 7 Nov, "all as recommended"** (1A the leader calls the plan, 2A doorways and pulls only for crowded or archer-heavy rooms with a cleared passage behind, 3A step back a few paces and regroup, 4A foes smarter by grade and family, 5A calls and a focus mark, 6A the Charter's temperament and edicts feed the plan plus two new edicts "Hold the doorways" and "Casters first"), **with two additions:** (a) it must hold when several groups or guilds fight together or near each other (an allied guild's party teaming up in a dungeon, others met inside, joint fights, road scenes, raids on the hall, squads): every side's plan reckons with the others (allies share a kill order and keep out of each other's lanes, foes reckon with every party in reach, rivals' parties fight to their own plan); (b) it covers every calling (knight, paladin, berserker, ranger, rogue, mage, warlock, cleric, bard, and their paths), since any two can join the four founders when seats 5 and 6 open. Four builds, after the in-flight builds touching `sim/run.js` land. **Build 1 built, iq-m5-167 (`work-tacticsA153`, pushed, not on main):** the fight plan for both sides and who to hit (`src/sim/tactics.js`: the leader's kill order, focus and finishing blows, the tank's line and kept taunt, the foes by role, grade and family, allies teamed up sharing the kill order and out of the lanes, the foes reckoning with them, rivals' brawlers, road scenes and raids planned too; calls and the focus mark; the edicts Casters first and Hold the doorways); measured by `tools/tactics_measure.mjs`, held by `tools/police/tactics.mjs` (`docs/m5-living.md`). **Build 2 built, iq-m5-171 (`work-tacticsB171`, pushed, not on main):** the ground (doorways and pulls only for crowded or archer-heavy rooms with the passage behind cleared, firing lanes and cover, the healer's pocket, stepping back a few paces to regroup, the tank's line in front of the back line; the foes' formations, their answer to a held passage, flight by family; allies share the passage and the regroup; the watch's night pinned against a sleeper fixed). **Build 3 built, iq-m5-225 (built as iq-m5-175, `work-tacticsC175`, pushed, not on main):** timing and leaders (skills spent for a reason: a hard fight's opening, a mark then the heavy blow, stuns kept for danger, the big skills kept near a lair and spent in its fight; healing and warding ahead of a telegraphed blow; from Grade V masters' calls followed by their servants, from Grade III guards in the tank's way and summonings by the back line; the full plan on the road and in raids), and build 2's open question settled by the user on 8 Nov ("based on real world battle logic"): chokepoints by the foes' strength against the party's, not heads, or shooters out of reach, the margin by temperament (Steady about one fight in forty). The user's answer of 11 Nov: the Steward carries a stun or a mark in the four where the calling has one, never in place of a skill the player set (built); one lieutenant a floor kept. Open from it: the Cult's raid on a town (a scene beyond the dungeon) is lost a little more often on its bad-luck branch. Build 4 next.
- **Equipment depth signed off (the user, 7 Nov: "eight equip choices, all as recommended"):** 1A a full item card everywhere, 2A weapon bases set pace and a trait, 3B bosses match the expected kit plus half the gap (capped), 4A affix ranges, top rolls and ten new fight affixes, 5A about 45 legendary powers with the Armourer's Roll and imprinting, 6A beams, plates, the call and THE HAUL, 7A item sets brought forward (bad-luck protection on set quests only), 8A no durability, condition on the card. Spec `docs/m5-equipment-spec.md`. Builds: G1 the card and weapons that differ with G4 the loot moment riding along, then G2 affixes and bosses, G3 the powers and their art, G5 sets; G1 started 7 Nov after the 23 points' builds. **G2 built, iq-m5-178 (built as iq-m5-170, `work-gearG2`, pushed, not on main):** affix ranges, top and greater rolls, decimals, the ten fight affixes and their cues; masters meet the expected kit plus half the gap, capped at about an eighth of the kit; the off hand's six bare bases given traits (the user, 8 Nov, "all as proposed"); the Steward fits by the card's numbers; the crones' and bound spirits' tricks no longer costed (the user's yes, 8 Nov). G3 and G5 next.
- **The user's answers, 7 Nov:** no Paladin tweak: the user will hire a cleric when a seat opens (the Paladin's prayers already hold back beside a cleric, `CLASS_TUNE.aura.priest`); keep the figures' new height (build B's shorter legs and torso) as long as the detail holds. Chat, 7 Nov.
- **Done, iq-m5-147 (`work-talkH147`):** conversations between the founders and any heroes who join them are accounted for in the language engines: a newcomer's own story over their first weeks, a cleric with the Paladin, talk for five and six together, and a fair share of lines for everyone in a Company of five or six (`docs/m5-living.md`). The user, 7 Nov.

## 1. In flight (the user's 23 points of 7 Nov)

| Build | Points | Plain words | Branch |
|---|---|---|---|
| A, fixes, iq-m5-140 | 1, 12, 14, 17, 18, 22, 23 | The quest NEXT line steady (no flicking between two places). Refusing a toll means turning back or going round. A gentle fade at the top, with the header moved down clear of it. Plain words for "the Cult's last tale". The raid countdown tells the truth and the raid happens; a missed raid can be watched again. FIND THE COMPANY goes only to the Company. Leaving a sheet in another town no longer jumps to Greywater. | `work-fixA136` |
| B, heroes and fights, iq-m5-141 | 2, 3, 5, 6, 13, 19 | The Paladin reworked towards damage, still able to heal in a pinch. Torches held in the hand. The founders' family names. People back to the shorter proportions first intended. A unique animation for every skill. Trophies as solid mounted heads with depth, in the trophy hall too. | `work-heroB137` |
| C, dungeons, iq-m5-142 | 4, 11 | Boss rooms at the end or somewhere logical, never mid-dungeon to be walked past and back to. Dungeon walls with real detail, not painted. | started 7 Nov |
| D, towns and the hall, iq-m5-143 | 7, 8, 9, 16, 20 | Town happenings that really happen and are worth watching (the Harvest Fair grand, the guilds and townsfolk there). Rare goods on pedestals or racks, and heroes asked to buy them. Shops and visited buildings larger and properly fitted out. NPCs and other guilds' people named in the hall, and tappable when worth it. Gullhaven's jetty and Reedmarsh rebuilt properly. | started 7 Nov |
| E, camps, control and loans, iq-m5-144 | 10, 15, 21 | Sleepers properly in bedrolls, and nobody talks to a sleeper. The player can queue rooms to build as well as the Steward. A loaned hero takes time and can be watched when it is worth it. | started 7 Nov |

Source: `docs/points-7nov.md`; chat, 7 Nov.

**Done (7 Nov, iq-m5-146, branch `work-worldG146`, pushed, not on main):** the user's note with the phone shot of THE
FERRYMAN, "Check for any map irregularities, like you see the bridge is just some plank... the World Builder is not doing
its job". The ferry is a real ferry (a flat-bottomed boat in 3D between two landing stages on piles, the rope from post to
post, the Company boards and is poled over); the washed-out bridge has its stubs and a ford upstream the Company really goes
round by; river banks have relief (a cut face, a lit lip, a wet line, the bank's shadow on the water), and so do fen pools
and shores; the ford's stones stand up out of the water; the river's cells and its painted water agree, with no tree in it;
reeds and tall grass in 3D; the graves' chest tomb and mound redrawn. Every scene kind and country was shot and audited (the
list is in `docs/m5-living.md`); `tools/police/crossings146.mjs` holds it. The realm map's crossings were checked and are
already built (iq-m5-067b). Proposals for the user: a ferryman's hut and bell, a ford's depth post, the washed-out bridge
mended a week later, the scene's ferry drawn at the realm map's own ferry.

## 2. Waiting on the user

| Item | Agreed | Source |
|---|---|---|
| **Deploy.** Say "deploy" in the deploy chat. Live is iq-m5-120 and main is at iq-m5-139, carrying the cloud-save fix, grand dungeons, camping in dungeons and fast towns. The deploy chat must pull main first, else start a fresh deploy session (uses `FIREBASE_TOKEN`). | standing; chat, 7 Nov | checkpoint top; readiness gap A |
| **The launch wipe.** After the deploy, once the save light is green, open `?newguild=launch` in Safari, type NEW GUILD, then open the home-screen app. Not run. | 27 Oct rule; built iq-m5-134 | `docs/launch-wipe.md` |
| **Google sign-in settings** on the OAuth web client: the `/__/auth/handler` redirect and the `web.app` origin. Probably done (see the flag above). **check** | 3 Nov | checkpoint "Added 3 Nov (evening)"; readiness gap B |
| **Town quests lapsing:** about two in five lapse in the first 60 days by their soft limits. Recommendation: keep it. Never answered. | 4 Nov | readiness gap E |
| ~~**The save's size**~~ **Answered by the user on 7 Nov ("saves: ok trim") and done in iq-m5-148 (built as iq-m5-145)** (branch `work-buildF145`): local storage keeps the guild once (the contract's snapshot no longer carries a copy); a save that cannot be read is picked up from the rolling copy in IndexedDB, then the copy before the update, then the cloud; what grows without end and nothing reads is trimmed at every save and by the save's migration 2 (`src/sim/trim.js`; `tools/trimproof.mjs`: the same guild with and without). Local storage at the end game about 2.7 M characters to 1.1 M. | 7 Nov | m5-living iq-m5-145 |
| **iq-m5-115's held choices:** whether the chapter house, the mead hall and the merchant companies' hall stay at their old plots; the view's own keepers without work; the cathedral's size. (The fade and the rumours were answered on 4 Nov.) Build D's bigger shops may touch these. **check** | 3 Nov | checkpoint, iq-m5-120 addendum; m5-living iq-m5-115 |
| **Crones and bound spirits** won 16 of 16 as Grade IV masters. A trim is ready if they should be harder. | 3 Nov | m5-living iq-m5-081 open choices |
| ~~**Cinderhold's proposals**~~ **Answered by the user on 7 Nov ("older proposals: yes") and done in iq-m5-148 (built as iq-m5-145)**: the Reach's own darker stall cloths; slag heaps, rails with the ore tubs on them and chain winches in the mine yards, a slag heap beside a forge (the World Builder's placer, off the streets); the forge smoke over the town on the realm map (iq-m5-087 had written it, but Cinderhold's foundries never found a free spot, so none rose). | 7 Nov | m5-living iq-m5-145 |
| ~~**The realm map's proposals**~~ **Answered by the user on 7 Nov ("older proposals: yes") and done in iq-m5-148 (built as iq-m5-145)**: snow on the roofs by the month (the Frostspine's and, in the depth of winter, the lowland's); the uncharted sites' grey cloud and the rumoured ones' dim look in the new fog's way; a farmstead's beasts in its yard and a track to its door. With the user's addition (7 Nov, "the trees clip above the fog"): the fog laid over everything that stands. | 7 Nov | m5-living iq-m5-145 |
| **The dungeon camp shots** (iq-m5-130), for the user's look. | 4 Nov | checkpoint iq-m5-130 addendum |
| **The roads' meander** (about 9% longer than straight, hours kept) never had its own answer. Low priority. **check** | 1 Nov | checkpoint, Round 13 notes; m5-living iq-m5-067 |

## 3. Agreed and queued for M5, in the agreed order

The order from the checkpoint (4 Nov) and chat (7 Nov): the 23 points (in flight), then epic quests E1 to E8, the
lushness pass, places as scenes with portraits, the rest of M5, the final weave audit (ask first), M6, the end game, launch.

### 3a. Epic quests (signed off 3 Nov: all as recommended, except 7B)
Design: https://claude.ai/artifact/MVwcbwyYeLh8EjfkipK2BK (the source was `scratchpad/epic/epic-quests.html`). None of it
is built; no Karrowdeep, Larkspire or Whitecrown in `src/`. The choices: 1A, the whole game waits while away mid-epic;
2A, the continent grows a northern band; 3A, only the player's yes starts an epic; 4A, Larkspire's gear stays within
the legendary band, with its own enchantment; 5A, the high-country epics keep to their seasons; 6A, Karrowdeep is the
pilot; **7B, the story epics are added on top of Acts III to V's steps, so the story runs longer.**

| Step | What | Source |
|---|---|---|
| E1 The epic engine | Stages, havens, a save at each stage, the hold when hidden, LEAVE FOR NOW, failure back to a haven, rewards at a contract's pace, the EPIC quest kind, Osric's TAKE IT ON / NOT YET card, the Charter's EPICS switch, the epic sheet (THE WAY SO FAR, never a count). | epic design, Build plan |
| E2 Treks | Trek maps that stream in, the director (nothing dull past about three minutes), speed that drops for events, trails as a way to travel, guides and mules, kit in the pack and drawn on the heroes, the warmth, light and food budgets. | same |
| E3 The new country | The northern band, the High Fells and the Rimefields, the Deepweald, Karrowdeep's two gates, trails and trailheads (the hamlets Cragfoot and Fernhythe), the alpine, snow and weald nature tables, new models to scale, Larkspire as a lasting place in the weald style. | same |
| E4 Foes and puzzles | Crag beasts, the Lightless, the Blight, the Rimeborn; four great beasts (the storm roc, the Gnawer, the Grey Heart, the Hollow Wind); ten new puzzle kinds and their art. | same |
| E5 The pilot | The Long Dark of Karrowdeep, end to end, with shots for the user before the rest. | same |
| E6 The other side epics | The Bell on Whitecrown; the Greenway to Larkspire (the makers, leaf-runes, the Wealdkin runner); the Lost Caravan. | same |
| E7 The story's epics | The Ninth Level (Act III), the White Causeway (Act IV), the Road to Ashgate (Act V, with the three sworn guilds' march), added on top of the steps (7B), with a pace check on four seeds. | same; chat, 3 Nov |
| E8 Checks and the long road | The epics' police check, the UI audit's cases, tips and the handbook pages; the long road measured with and without epics. (The dungeon nights' effect on the long road was left unmeasured on the user's word on 4 Nov; take it in here.) | same; checkpoint iq-m5-130 |

### 3b. The lushness and realism pass
**Built in iq-m5-195** (branch `work-lush191`; `docs/m5-living.md`, `docs/lush191/`): all five parts below; open questions listed there.
| Part | Agreed | Source |
|---|---|---|
| A fuller realm map: hedgerows, stone walls, farmsteads, windmills, wells, fences, flowers, rocks, ruins and wildlife; travellers and other heroes on the roads; no open grass between features. The same for the hall and the dungeons. (iq-m5-087 began this with clusters and farmsteads.) | 27 Oct | CLAUDE.md "Next", lushness |
| Depth at every water's edge: quays, wharves, jetties, harbour walls, riverbanks and lakeshores with real faces, piles, steps, mooring posts, wet lines, shadow, reflection and lapping water, in towns and on the realm map. Start with Saltmere's wharf. (Build D does Gullhaven's jetty and Reedmarsh.) Nothing on main. | 2 Nov | checkpoint, 2 Nov night; chat, 2 Nov |
| True back views: drawn backs for the nine callings' bodies and helms, and for townsfolk (today a back is the front with the face covered; townsfolk with no back sit facing the eye). | 1 and 2 Nov | m5-living iq-m5-065 (2), iq-m5-068 (4) |
| Tables and desks at a person's belt (.37 to .45), not the chest. Still .4 to .65 in `SPRITE_SCALE`. | 1 Nov | m5-living iq-m5-065 (1) |
| Armour tiers reading clearly on the heroes. **check** what is still wanted after iq-m5-063 and 082. | 1 Nov | checkpoint queue (3 Nov) |
| (Path skill icons, once on this list, were done in iq-m5-098; dropped.) | | |

### 3c. Places as scenes, with portraits (built as iq-m5-185, branch `work-scenes192`: shops, the tavern's recruits, the boards, busts with expressions, conversations with portraits either side; still open: other places' interiors as scenes, rivals' busts on their page)
| Item | Agreed | Source |
|---|---|---|
| Shops, the guild board and the tavern as designed scenes: the merchant behind the counter with wares on shelves and racks (tap an item for its tip), the board as a corkboard of notices with seals and grade stamps, recruits at tavern tables you can tap. | 25 Oct decision (NPC art) | design plan "NPCs and interface scenes"; `docs/m5-world-spec.md` (iq-m5-019) |
| Portraits: large bust portraits of named characters with expressions, blinking and breathing; a modular portrait rig for townsfolk and rivals; conversations with portraits either side. (Quest givers have small portraits since iq-m5-111; a hero's slot portrait is their head doubled.) | 25 Oct | same |

### 3d. The rest of M5 (the original plan's missing pieces, re-audited 31 Oct)
| Item | State on main | Source |
|---|---|---|
| **Stress and traits:** stress, Shaken for a fight at the top, recovery at camp, a virtue sometimes; traits earned from deeds (a phobia after a near-death, "Dragonslayer"). | not built (only a mood word "Shaken") | CLAUDE.md, 24 points; design plan §1 |
| **Collections:** an item codex, a Hall of Fame and achievements with small lasting guild bonuses. The Bestiary and the Cabinet already exist. | not built | design plan, "Easy to pick up"; CLAUDE.md, 24 points |
| **The rest of the place ideas** (approved in rounds 4 and 5: "all the other ideas after the first batch, plus many more special buildings and things heroes can do in town", adult places tasteful and off-screen). The 32 not built: Threads in the Great Library; the Beggar King of the Warrens; a day's sail to Gull Rock; the Free Traders or the Customs House; the gem-cutters' marks; Furnace Night; ice-fishing on the lake; holmgang; the knot-cord keepers; the bell tower at low water; drilling the Greywater militia; the mill wheel in flood; the hedge-laying match; drovers' night; a thatching bee; the herb-wife's round; what the burners see; raising the ash-road cairns; reading the pass; the last hearth; the moon tide; egging on the cliffs; the mummers play the guild; the beast show; riding with the caravan; tales from the edge of the map; the house's sortie; drill with the house's men; the first year (a new village); towns that compete; local crafts against the weather; the houses' seats. | not built (no ids in `src/`) | `docs/m5-places-ideas.json`, `docs/m5-places-spec.md`; CLAUDE.md, rounds 4 and 5 |
| **New puzzle kinds and new boss mechanics per grade**, the unlock ladder's missing parts. A design for sign-off first. (E4's puzzle kinds cover part of it.) | not built | checkpoint "Missed or partly built" 6; m5-living iq-m5-116 |
| (Done since, dropped: eight classes and paths, part-based animation, six settings (ten built), eight monster families (eighteen), dungeon modifiers and mid-run events (the unlock ladder).) | | |

## 4. Small agreed follow-ups and fixes not yet built

| Item | Agreed | Source |
|---|---|---|
| ~~An elk for the Long Hunt (the old tusker still stands in), through the art pipeline.~~ Built in iq-m5-192. | 3 Nov (missed items, accepted) | checkpoint "Missed" 7; m5-living iq-m5-116 |
| ~~The Frost Giants' Howe at a giant's scale: furniture and doors scaled up in its rooms (a World Builder job).~~ Built in iq-m5-192. | 3 Nov (realism audit) | checkpoint, realism audit "Dungeons"; m5-living iq-m5-116 |
| ~~A WATCH list of older happenings beyond the dungeon (the chip now lasts a day; the list is still missing).~~ Built in iq-m5-192 (WATCH AGAIN, from the realm feed). | 3 Nov (missed items) | checkpoint "Missed" 8 |
| ~~The rules ledger's gaps held only by eye: the Company's four never split over pages, the lair door card in the UI audit, squads' quests and standing, unlearned book skills hidden, natural talk's replies, the start page's still land. Each wants a check.~~ Built in iq-m5-192 (the chronicle's three lines remains). | 3 Nov (every rule held by a check) | `tools/police/rules.mjs` gap entries; readiness "rules ledger" |
| ~~The ground's fallback: a checkerboard flashes in the Guild Quarter while a ground chunk is still baking under heavy load.~~ Built in iq-m5-192 (a plain tone a floor). | 3 Nov | m5-living iq-m5-094 "Not done" |
| ~~A keeper stands beside the hero, not across the counter, where the counter is against a wall. Minor.~~ Built in iq-m5-192 (at the counter's end; held by a check). | 3 Nov | m5-living iq-m5-083 "Open" |
| The local-storage copy and record trimming (see section 2, if the user says yes). | 7 Nov | m5-living iq-m5-134 |

## 5. M6

| Item | Agreed | Source |
|---|---|---|
| **Raiding rival halls:** relics are the prize; it unlocks at Act III; a scouts' list of targets matched to strength; a party of 4 to 12; the revenge raid within 3 days to win back stolen items; truces and alliances. | 27 and 28 Oct; chat, 3 Nov | CLAUDE.md M6; design plan; m5-living-spec |
| **Giant bosses** after a cleared dungeon: the Company alone, called squads or enlisted guilds; unique builds at their own size; arenas grow to fit. | 28 Oct | CLAUDE.md "Giant bosses"; rules ledger `giant-bosses` (todo) |
| **World bosses** at random on the map, dragons among them; damage leaderboards and shared rewards; the end game's "a particular world boss slain" mark (`E.bossSlain`, never set until then). | 28 Oct | design plan; `sim/monsters.js WORLD_BOSS_HOOK` |
| **Joint dungeon raids and teamwork events** with alliances: a dungeon cleared with an allied guild's party; a town held against the Cult together; a shared caravan escort; a coalition against a nemesis. A design for sign-off first. | 3 Nov ("yes") | checkpoint "Added 3 Nov"; CLAUDE.md "Answers, 3 Nov (later)" |
| **Seasons and the feast calendar:** the calendar takes over the feasts (Harvest Home at harvest, Furnace Night, the Eel Run, the Long Hunt, the Lists' crowning); seasonal effects on travel. (Towns already follow the month's look since iq-m5-116.) | 28 Oct; round 4 | `docs/m5-places-spec.md`; design plan "Getting about" |
| **Hero stats** (Strength, Dexterity, Intellect, Will, Vitality). | 31 Oct re-audit | CLAUDE.md, 24 points; design plan §1 |
| **Loyalty and poaching:** rivals court your heroes; passing someone over costs loyalty, with a floor and warnings. | 31 Oct re-audit | same; design plan "Gentle reactions" |
| **Item sets** (2 and 4 piece) with **bad-luck protection on rare drops** (only on farming quests). | 25 Oct (anti-grind); 31 Oct | design plan; checkpoint "For M6 and later" |
| **Audio.** | 31 Oct re-audit | CLAUDE.md, 24 points |
| **The Treasury's war items:** R1 fortifications, R2 ransom and insurance, R3 war chest, P4 mercenaries and allies (and R4 if it exists: **check**). Also the M6 sinks for gold after rank S (about 2M by day 4,500 under Arm). | 29 Oct; Round 11 | `docs/m5-treasury-spec.md`; m5-living iq-m5-060 |
| **Raiders' own kits for the new callings.** | 3 Nov | checkpoint "For M6 and later" |
| **Chapter-house squads** (round 6 says "later, after M6"; the checkpoint lists it with M6). | 31 Oct | CLAUDE.md round 6 |
| **Hollow Rifts** (limited-time event dungeons with stacked modifiers) and **guild raids** (three parties of four in one huge dungeon). In the confirmed 25 Oct story decision ("an endless endgame of Rifts, raids, world bosses and seasons") but never put on a build list. **check** whether they belong to M6 or after the end game. | 25 Oct | design plan "After the story: the Unending"; decisions "Story" |

## 6. After the end game

| Item | Agreed | Source |
|---|---|---|
| A new realm at a higher tier (the old Company become Legends with a lasting bonus). | 27 Oct | design plan decisions "Beyond the end game" |
| Endless Ascension ranks after level 100, unique skills from an Ascension tree, the crest and aura. | 25 Oct | design plan "Levels and Ascension" |
| Dynasty, gentle: heroes age slowly over years and retire with honours, never dying of age; an heir or apprentice inherits part of the level, a keepsake and the story; founders may stay on as mentors (or quartermaster, hall keeper). | 28 Oct | CLAUDE.md round 3; design plan |
| The Treasury's legacy items: L1 pensions and heirs, L2 the new realm's founding fund, L3 Ascension rites, K2 expeditions. | 29 Oct | `docs/m5-treasury-spec.md` |
| Mythic grades past VIII, the Hollow Descent (an endless dive), the New Chronicle (a new guild in a fresh realm with legacy perks). In the 25 Oct plan; never scheduled. **check** | 25 Oct | design plan decisions "Difficulty"; "the Unending" |

## 7. Launch

| Item | Agreed | Source |
|---|---|---|
| A text size setting. | 31 Oct re-audit | CLAUDE.md, 24 points; design plan phone rules |
| A reduce-motion setting for the whole game (today only the start page follows the system's setting). | 31 Oct | same; `view/startpage.js` |
| Save slots (and with them a NEW GUILD; there is none until then). | 31 Oct; chat, 3 Nov | CLAUDE.md; start page notes |
| **The final weave audit** of how everything connects. **Ask the user first.** | 30 Oct | CLAUDE.md "The final weave audit" |
| The wipe (the launch wipe above), the final deploy when the user says, then remove and re-add the app on the Home Screen. | 27 Oct; 3 and 4 Nov | `docs/launch-wipe.md`; checkpoint |

## From the 25 Oct design plan, never put on a build list (**check** with the user)
Kept here so nothing is lost; none was signed off as a build. The "Easy to pick up" ideas were offered as "tick the ones
you want", and no ticks are recorded: a Heat dial (modifiers of your own for bigger rewards); share cards (a one-tap image
of a drop, a kill or the banner); optional daily and weekly guild commissions that bank up for a week; hero story arcs in
pairs, and a personal quest at Ascension I. From the engines: doctrine set before a run (the Charter does most of this);
dungeons that repopulate and enemies that adapt; contract rumours that are sometimes wrong; the seed shown after a run;
birthdays in the tavern. The "while you were away" highlight replays were overruled on 2 Nov (no replay, the summary only).

## Answers, 11 Nov (the history audit, recommendation 17; records only)
| Item | Answer | Source |
|---|---|---|
| The epic pilot (The Long Dark of Karrowdeep) | Kept as built: about two hours, the Gnawer's strength, a third of a deep's finds left on a wipe. | the user, 11 Nov; `docs/designs/history-audit.html` |
| The gear G2 boss match cap | Kept at about an eighth. | the same |
| The crossings' proposals of iq-m5-146 | Yes to all four: built in iq-m5-216. | the same |
| The partial pieces (recommendation 18) | Built in iq-m5-216, except tenants' news that can be wrong and roads' tales (later). | the same |

## Early ideas decided (11 Nov; the user's choices on the 25 Oct plan's undecided ideas above)
| Idea | Decision |
|---|---|
| Enemies that adapt (a family the Company keeps beating the same way slowly shifts its make-up, small and never unfair) | Yes: a design for sign-off first, with M6's designs (it touches difficulty). |
| A personal quest at Ascension I (a hero's own quest from their past when they first pass level 100) | Yes: built with Ascension, after the end game. |
| Hollow Rifts (short-lived event dungeons with stacked modifiers) | In M6. |
| Guild raids (three parties of four in one huge dungeon) | In M6. |
| Mythic grades past VIII | In M6. |
| The Hollow Descent (an endless dive, its record in the Hall of Fame) | After the end game. |
| Share cards, birthdays in the tavern, the seed shown after a run, story arcs for pairs of heroes | Not wanted. |
| Daily and weekly commissions, dungeons that repopulate, rumours sometimes wrong, the Heat dial | Built (iq-m5-188, iq-m5-203; tenants' news and roads' tales iq-m5-265). |
