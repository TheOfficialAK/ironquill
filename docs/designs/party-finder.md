# The Party Finder

Signed off 11 November: "party finder, all as recommended" (A1, B1, C1, D1, E1, F1, G1), with one change to F1 (below, "F1 as amended"). Built in iq-m5-211 (branch `work-finder211`), PF1 to PF5.

Your point 21 (11 Nov): "There should be a guild party finding queue that we can get our extra heroes not in a squad, or if we want to send a single hero to assist, founder or otherwise, to join in other guild dungeon runs. and this should be reflected in the guild chats as well as a request to join their run."

In short: a PARTY FINDER where you (or the Steward, by the Charter) put a free hero on the queue. Other guilds post on the wall when a run of theirs wants a hand ("going into the Drowned Crypt at dawn, want a healer, level 28 or better"), and our queue posts our offers there too ("a ranger of level 34 free for a run"). When a match is made the hero walks to the dungeon by the roads, goes in with the other guild's real party on its real trip, and comes home with a share of the haul, XP and the other guild's goodwill. You can watch it, as you watch a lent hero today. A founder may go too, under a rule set out below, because the Company comes and goes together.

## How it works today

| | Where | What it does now |
|---|---|---|
| Lending a hero | `sim/loans.js`, `rivals.js answerRequest` | Another guild asks on the wall's request line for "a hero for a day". If you (or the Charter, when the six hours run out) say yes, the Steward picks the best free hero by level. The hero walks there by the roads, does a day's work (the result settled as it begins, on its own seeded stream: 84% won), can be watched as a short scene (`beyond.js`), walks home, and only then the pay (about 400 gold at the guild's scale), the favour (+15 standing), 8% of a level's XP and any knock (a day at most). Founders and the Company are never lent. One request open at a time, about one in 25 hours. |
| Rival trips | `sim/rivals.js rivalsHour` | Each guild's party plans a real trip: out by the roads (`oh` hours), inside the site (`ih` hours), home. Where it is at any hour is read from the trip (`rivalAt`). |
| Rival parties inside a dungeon | `sim/others.js`, `sim/meet.js` | When the Company is in the same dungeon, a rival party whose own trip has it inside works the dungeon end to end: its own way in, rooms, foes, chests, the stair, the lair door. Its temperament comes from its standing with the guild and its style (friendly, trader, needy, neutral, greedy, cutthroat). |
| The wall | `sim/wall.js` | The guild chats: each guild's voice, posts put together from parts, threads and replies, never the same text inside 160 posts, posts tied to what happens in the realm. |
| Squads | `sim/squads.js`, `sim/muster.js` | Squads of four under captains on standing orders, paying their own way from their purse, their renown in one pool with a ceiling (`poolK`). |
| The retainer | `sim/steward.js RETAINER` | A hero at home outside the Company and the squads draws half a wage. |
| The Company | `sim/company.js` | The four founders and seats 5 and 6 come and go together. At the hall it waits until every member is fit and home; stand-ins only fill a mending founder's or an empty seat. |

What point 21 adds: a queue you choose who goes on, requests both ways on the wall, a whole run rather than a day's work, a share of the haul, and a founder able to go.

## The proposal

### Who can go on the queue

- Any hero at home who is fit, not on a guard post, not in a squad, not mending a grave wound and not already away. These are the heroes on the retainer.
- The Company's own (the founders and seats 5 and 6) only by your hand, under the Company's rule (decision F).
- A hero on the queue stays at the hall and keeps their retainer until a run takes them. They can be taken off at any time before they set out.
- The hero page gets a line, ON THE FINDER, and a button, PUT ON THE FINDER or TAKE OFF THE FINDER.

### Two ways round, both on the wall

1. **They ask for a hand.** A guild planning a trip posts on the wall what it wants: a calling or a seat (a healer, someone at the front, a ranged hand), a level, the site, when it sets out, what it pays (a fee as well as a share). Threads follow: other guilds reply, and one of ours on the queue who fits is offered to you in the request.
2. **We offer one.** Each hero on the queue is posted on the wall under the guild's own name («G»): calling, level, "free for a run". A guild whose next trip fits answers within a few hours ("we'll take her, the Barrow of Hesk on the 6th, a share by heads").

Either way you get the request card with the guild, its standing, its name for fair dealing, the site, the grade, when they go in, how long the hero is away, the fee and share, and YES or NO. If you are not there when the timer runs out, the Charter answers, as it does today.

### What the hero does there

- **Out:** the hero walks, rides or takes a boat from the hall to the dungeon's mouth by the roads, camping by the road at night like everyone travelling (`rejoin.js trek`). Nobody appears without travelling.
- **The meeting:** the other guild's party waits at the mouth for them. A run is only agreed when the hero can be there within about half a day of the party; the party holds the door until then.
- **Inside:** the hero fights in the other guild's party as one of them: their leader calls the plan (`sim/tactics.js`), their temperament decides whether they press on or turn back, their run. The result is settled as they go in, on the run's own seeded stream, from the mixed party's strength through the summary model the game already uses for squads and time away.
- **Watched:** a WATCH chip on the realm card while they are inside, as for a lent hero, and the hero is seen on the realm map with the other guild's party, wearing our colours on their tag. If the Company is in the same dungeon at the time, that party is the one met inside (`others.js`), with our hero in it, and the meeting is friendly.
- **Home:** by the roads again, and only then what they earned.

### What comes back

- **A share of the haul** by heads, as a team-up inside a dungeon is split today (`meet.js`): gold, and any piece the run found that is an upgrade for someone at home, carried home in the hero's pack to the stash. The stash rule still holds (only upgrades and relics are kept; the rest is sold or salvaged).
- **A fee** when they asked for a hand, at the lending scale, less if the run went badly.
- **XP** at the rate the hero would earn on a contract of that grade and length, with no bonus.
- **Standing** with that guild: more for a won run, a little for a hard one, a little lost if the hero is turned away or the guild short-changes us.
- **The wall's words:** the guild posts its thanks, or its grumbles, in its own voice; other guilds reply. A hero who is asked for again by name is noted on their page.
- **Renown** for the guild only through the squads' pool (decision E), so the road to rank S does not shorten.

### The risks

- **Hurt:** knocks heal within a day, as everywhere. A run that reaches a Deathmark fight can leave a grave wound, as in the Company's own runs; the hero is then carried to the nearest healers (`rejoin.js sendToMend`), mends for about a week with a scar, and comes home. Nobody is lost for good.
- **A bad party:** a weak or green party loses more often. The request says so plainly ("a young guild, a hard site"). A loss pays less (the fee cut, a small share) and teaches a little less.
- **A cutthroat guild:** a guild that does not like us may short the share. They never harm the hero or take what the hero wears. A short share costs them standing and shows on the wall.
- **A run that falls through:** the other guild changes its plans or is beaten on the road before the mouth. The hero comes home with a small fee for the trouble.

### How it differs from lending and from squads

| | Lending today | Squads | The Party Finder |
|---|---|---|---|
| Who chooses the hero | The Steward, the best free hero by level | The Steward forms the squads; you set orders | You, or the Steward by the Charter |
| Whose run | A day's work beside the other guild | Our own squad, our own contract | The other guild's real trip, their party, their choices |
| Who asks | Only they ask | Nobody asks | Both ways: they ask, or we offer |
| How long | Travel and a day | A contract, then home | Travel and their whole run |
| What comes back | A fixed fee, a favour, a little XP | The squad's takings to its purse, a tenth to the guild | A share of the haul, a fee if they asked, XP, standing |
| Founders | Never | Never | By your hand, under the Company's rule |
| On the wall | One request line | Nothing | Asks, offers and the threads after |

## Guardrails

- **The three-month road holds.** Gold and XP come at the rates a contract of that grade pays, shared by heads; renown only through the squads' pool and its ceiling; standing gains capped per guild per season, as all standing is.
- **Nobody lost for good.** The worst is a grave wound and a week's mending.
- **Continuity.** The hero travels there and back by the roads; the realm map and the Heroes list always say where they are (`heroWhere`, `awayNames`, the continuity engine's `whereAll`). The hero is never on a squad, a guard post or a stand-in's seat meanwhile.
- **The sim stays seeded.** Every draw is on its own stream; the watched scene changes nothing.
- **Old saves keep working.** New fields with defaults; the old lend requests in flight finish as loans.
- **Time away.** Settled hour by hour like loans, so time away and watched play agree.
- **Crowds.** Rival parties carrying our hero count in the realm map's crowd budget like any rival party.

## Decisions for you

Seven choices. Each has a recommendation; "all as recommended" is a complete answer.

### A. Who puts a hero on the queue

- **A1** You, or the Steward by a Charter switch, PARTY FINDER: OFF, YOUR CHOICE ONLY, or THE STEWARD'S (the default). The Steward only puts retainer heroes on it, never the Company's own, and more often under a Bold Charter. **recommended**
- **A2** Only you.
- **A3** Only the Steward.

A1 keeps the queue useful while you are away and leaves the founders and the Company entirely in your hands.

### B. How runs are matched

- **B1** Both ways on the wall: guilds post asks for a calling and a level, and our queue posts offers; you answer each request, or the Charter does when its timer runs out. **recommended**
- **B2** Only they ask (today's lending, but for whole runs).
- **B3** Only we offer, and guilds answer.

Your point asks for both the guild chats and a request to join their run; B1 gives both.

### C. Watching

- **C1** As a lent hero today: the WATCH chip while they are inside, a scene of the run's hardest fight that ends as the run was settled, the hero seen with the other guild's party on the realm map, and met for real inside when the Company shares the dungeon. **recommended**
- **C2** The whole run built from its seed when you tap WATCH and played floor by floor, ending as settled. Heavier: a second dungeon beside the Company's, so it would be slower on a phone and needs its own build.
- **C3** The feed and the wall only.

C1 reuses what exists and is light on a phone; C2 can follow later if you want more.

### D. Lending

- **D1** Fold lending into the finder: a guild's request for a hero becomes an ask for a hand on its real run, and you choose who goes (the Steward's pick offered first). `loans.js`'s journey and watching are reused. **recommended**
- **D2** Keep lending as it is, beside the finder.

Two features that both send a hero to another guild would confuse; D1 makes one.

### E. Renown

- **E1** Into the squads' pool with its ceiling, so finder runs and squads together bring what the pool allows. **recommended**
- **E2** No renown for the guild; standing, gold and XP only.
- **E3** A small ceiling of its own.

E1 follows the rule you set for squads and keeps the road at three months.

### F. A founder or seat 5 or 6 sent out

- **F1** Only by your hand, and only while the Company is staying somewhere (the hall, a town, a forward camp or a chapter house). The Company waits there for them, as a family does: no stand-in for its own, its next stop held, its card saying "waiting for Wren, back from a run with the Ashen Lanterns, about 30 hours". The request says how long they will be away before you say yes. Never while the hall is under threat, and never into a Deathmark (the founder steps back at the lair door and the run's share is a little smaller). **recommended**
- **F2** The Company goes on with a stand-in and the founder rejoins it wherever it is by the roads (`rejoin.js sendToCompany`). This breaks the rule that the Company does not take stand-ins for its own fit members.
- **F3** Founders never go; only seats 5 and 6 and the rest.

F1 lets you send a founder, as you asked, and keeps the family together: the Company waits for them rather than moving on without them.

**F1 as amended (the user, 11 Nov):** "founder team can leave do runs themselves as long as there are 3 and with a healer (type) and tanker type. those that are out and about will rejoin the party when completed." So, as built:

- A founder, or seat 5 or 6, goes out on a finder run only by your hand, never while the hall is under threat, and never into a Deathmark: they step back at the lair door (the share a little smaller).
- While they are away the rest of the Company need not wait. If at least three remain with someone who fills the healer seat and someone who fills the tank seat (`sim/classes.js` `isHealer`, `isTank`; a paladin fills both), the Company carries on with its own journey and contracts as a party of three or more.
- No stand-in is taken for the one away (the Company's own rule stays: no stand-ins for its own fit members).
- If fewer than three remain, or those seats are not filled, the Company waits where it stays, as F1 first said.
- When the run is done the hero travels back and rejoins the Company wherever it is now, by the roads (`sim/rejoin.js` `sendToCompany`, `companyGoal`), following it if it has moved on. Nobody appears without travelling.
- The Company's card and the HEROES list say who is out, with whom and when they will be back.
- Fights already scale to the party's size (`PARTY_TUNE`); a party of three is checked to play sensibly, the summary model for time away too.

**F1 refined (the user, 11 Nov, by the parent session):** "stand-in can help out. but will leave when the main hero is returning. if no stand-in available, they should only agree to enter a dungeon or otherwise if it isnt a suicide mission." and "the hero returning will join in the dungeon as an additional member for the remainder of the trip. before the stand-in leaves after." So, as built:

- A stand-in may fill the seat of the one away: the fittest free hero at the hall for that seat (`sim/finder.js pickStandIn`). At the hall they simply go with the Company; away from it they travel to the Company by the roads (`sim/rejoin.js sendToCompany`) and join it where it stays. Nobody appears without travelling.
- The stand-in hands the seat back where the Company is when the member rejoins and walks home by the roads (`sim/rejoin.js releaseLeavers`); inside a contract they stay to its end and leave after it.
- With nobody in the seat, a Company of three or more with a healer and a tank takes on a contract only if it isn't a suicide mission: the Steward's read of the short Company's odds at every floor's guardian (`sim/away.js bossOdds`, as at the lair door) against the Charter's bar; under 0.6 of the bar it waits instead and says why (`longOdds`).
- A member back while the Company is inside a contract goes in after it by the dungeon's way in, walks up to the party and fights with it for the rest of the contract as one more (up to seven with a Company of six): `sim/run.js joinRun`, the join kept in the run's options so a replay is the same; the foes met from then on grow with the party, the rewards are shared as the party's at the end. If the contract has ended before they get there, they rejoin at the camp and the stand-in leaves then.
- The Company's card says who is standing in for whom, and until when.


### G. How many at once, and with whom

- **G1** One hero out on the finder at a time at ranks F and E, two at D and C, three from B. Never with a guild that counts us as Nemesis; a guild at Rival standing or a raiding style may short the share, and the request says so. **recommended**
- **G2** One at a time, any guild.
- **G3** As many as are on the queue, only guilds at Friendly or better.

G1 keeps it a side road beside the squads and the Company, and keeps the risk honest without hiding it.

### The UI (part of the build, not a choice)

- **HEROES › FINDER:** a tab of the HEROES sheet beside HEROES, STASH, TAVERN and RELICS, two taps from anywhere. It shows who is on the queue, the asks open on the wall that fit them, who is out (where, with whom, when home) and the last few runs.
- **The hero page:** ON THE FINDER, with PUT ON THE FINDER or TAKE OFF THE FINDER.
- **The wall:** an ask or an offer drawn with its button (› OPEN IN THE FINDER), so no line is a dead end.
- **What waits:** a dot on HEROES and on the FINDER tab while a request is open (`view/waits.js`, a new kind).
- **The Charter:** the PARTY FINDER switch.
- **Tips and the handbook:** every new thing with its HOW, and a handbook page "The Party Finder".
- A row for the FINDER sheet in `view/sheets.js` so the reach check holds it.

## Build plan

Five steps, after the builds in flight that touch the same files. Every step keeps old saves loading and playing and runs the engines its change touches.

1. **PF1 The queue and the run, in the rules.** `sim/finder.js`: the queue (`g.realm.finder`), who may go, asks and offers matched to rival trips (a trip planned to wait at the mouth), the journey out and home reusing `loans.js`, the result settled on its own stream through the summary model, the share by heads, the fee, XP, standing, renown into the squads' pool, the risks, the per-rank cap, lending folded in, save defaults. Engines: logic and continuity, policing.
2. **PF2 The wall.** Asks, offers, thanks and grumbles in each guild's voice, with threads and replies, never repeating inside the wall's span; the request card. Engines: language, policing.
3. **PF3 The screens.** HEROES › FINDER, the hero page's line and button, the wall's buttons, the dot, the Charter switch, tips and the handbook page, the sheets table row. Engines: UI, language.
4. **PF4 Watching.** The WATCH chip and its scene, the hero on the realm map with the other guild's party, and the hero met inside when the Company shares the dungeon (`others.js`, `meet.js`). Engines: logic and continuity, lighting and weather for the scene, UI.
5. **PF5 The Company's rule and the long road.** Founders and seats 5 and 6 sent by your hand, the Company carrying on with three, a healer and a tank or else waiting where it stays (F1 as amended), its card's line; the Steward's queue by the Charter; the long road measured on the four usual seeds before release (rough, not precise). Engines: logic and continuity, policing, language.

## Technical appendix

- **Where it hooks in.** `sim/rivals.js wallHour` (the request line, kept for trade, tip and truce; lend becomes a finder ask), `rivalsHour` (a rival trip that took one of ours waits at the mouth and carries them; a guild that answered an offer plans its trip to fit), `loans.js` (`trek`, `loanAt`, `loanLine`, `loanWhere` reused for the journey and the map), `beyond.js noteBeyond` (the watched scene), `sim/away.js resolveContract` (the mixed party's run), `meet.js` (the split by heads, the temperament), `muster.js notePool`/`poolK` (renown), `steward.js` (the retainer stops while the hero is out on a run that pays them), `company.js awayNames`/`heroWhere` and the continuity engine's `whereAll`, `view/waits.js`, `view/sheets.js`, `hud.js heroTabs`.
- **State.** `g.realm.finder = {queue: [names], asks: [...], out: [...], log: [...]}`; old saves start with it empty.
- **Checks to write.** `tools/police/finder.mjs`: nobody on the queue who may not be; every hero out travels there and back; never two places at once; a founder only by the player's hand and the Company waiting; the share, fee and XP within the contract rates; renown never past the pool; standing caps; no Nemesis guild; the wall's words through the language engine; the FINDER sheet within two taps.
- **Engines that took a pass on this proposal.** Logic and realism and continuity (the journey, the waiting party, the Company's rule), the policing engine (the numbers and caps), the language engine (the wall's posts, the guild's name as «G», plain words), the UI engine (two taps, no dead ends, the dot). The World Builder, lighting and weather have nothing new to place until PF4's scene, which uses the existing scene kit.
