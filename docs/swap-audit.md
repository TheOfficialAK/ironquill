# Changing heroes in the Company: audit (iq-m5-093, 3 Nov)

**Scope changed the same day (the user):** the four founders now stay in the Company for good; the Company grows to six
(a fifth seat at rank C, a sixth at rank A) and only those extra seats are filled, changed or emptied by the player. What
this audit found about the ripple of a change (where people physically are, the hand-over, squires and colts, gear and
the pack, voices, quests, mid-dungeon changes) now applies to the extra seats; the founders' part of it (swapping a
founder out) is gone: `swapWhy` and `dismiss` refuse a founder, and an older save with a founder out puts them back.
The build is described in `docs/m5-living.md` (A Company of six).

The user (3 Nov): "does the game account for if i wish to change heroes out from the company? account for meaning
entire conversations between the heroes, skills, equipment, the whole she-bang ripple effect."

How it was checked: a seasoned guild (level 24, rank C, five spare heroes) played hour by hour as time away plays it
(`tools/police/sim.mjs player`), a swap made in each situation below, then played on for 12 days against the continuity
engine and the swap's own rules (`tools/police/swap.mjs`, now in the policing engine's data and sim layers).

## Before (main at iq-m5-090)

The swap was `promote(g, n, out)` in `src/sim/company.js`: the member list changed and a feed line said "X goes back to
the squads". Nothing else followed. Played:

| Situation | What happened |
|---|---|
| At the hall | Fine: the next party is built from the members (`companyParty`). |
| Resting in a town far away | **Break.** The newcomer walked out from the hall (`rejoinHour`), but the one leaving never left: when the newcomer arrived, **five** heroes went into the next dungeon (seen: "5 heroes go into catacombs: Brann, Wren, Odrin, Brynja, Ysolde Marr"). The one leaving travelled and fought with the Company until it next came home, days later. |
| Camped at a dungeon | Same: five in the dungeon, the leaver kept fighting. |
| Inside a dungeon | The UI allowed the swap. Same five-in-the-party break after the newcomer caught up. |
| On the road | Same. |
| The leaver carried wounded | **Break.** Once mended, the leaver (no longer a member, not in the Company's party list) was drafted by a squad while still with the Company: the continuity engine's "double" (with the Company and a squad at once); they never left the Company. |
| The leaver away with the healers | Their journey still ended by rejoining the Company (`q.home` stayed false), so they came back to a Company they were no longer in. |
| Newcomer out on a squad's contract | At the hall a stand-in went in their place; when they caught up the stand-in never left: five again. |
| A stand-in made a member | The stand-in stayed; the one swapped out stayed too. |
| At a forward camp | As in a town. |
| SWAP on a Company that is not full | **Bug.** `promote` added the newcomer and kept the one being swapped out (it only replaced when the Company was full), though the sheet said "X goes back to the squads". |
| A swap that leaves no healer (or no one at the front) | **Stuck.** Allowed with no warning. At the hall the Company then waited for ever ("has nobody free who heals", though a free cleric might be at the hall: stand-ins only fill empty seats); away from the hall it would sit "short of hands" for ever. |

Other systems:

| System | Finding |
|---|---|
| Where each hero is (continuity) | The continuity engine had no rule for more than four in the party or for a non-member travelling with the Company, so `tools/continuity.mjs` said "no breaks" through all of the above. |
| Lone travellers on the realm map | **Gap.** A hero on a journey of their own (to the healers, to the Company, home) was not drawn on the realm map at all; only the Heroes list said "On the road alone". |
| Conversations | OK. Parts are cast from whoever is present by calling (`castParts`, `sim/classes.js`); a written line that names an absent founder names whoever plays the part (`fillNames`, `sim/talk.js`); the live layer runs a founder-free party. The new mix can always be cast (checked per situation). |
| Founders' voices | OK. Fixed by name (`voices.js FIXED`, `OWN_STAMP`): a founder's voice and stamp stay theirs whoever they travel with. |
| Chit-chat | OK: by speaker and place (`sim/chitchat.js`), from who is there. |
| Bonds and mood | Bonds are per pair (`g.bonds`): a newcomer starts Neutral with everyone and the old pairs keep theirs. Nothing marks the change itself (see proposals). |
| The party rule | See above: no check at all. |
| Skills, loadout, subclasses | OK: all on the hero (`h.loadout`, `h.books`, `h.sub`); they go with them. Skill books and tomes favour Company members wherever they are (unchanged, not swap-specific). |
| Gear | OK: pieces change hands only between heroes in one place (`gear.js gearSpot` reads where heroes physically are), so the one leaving keeps what they wear and the newcomer brings theirs. A piece KEPT FOR the one leaving stays in the pack until the Company unpacks at the hall or a camp; it is never fitted on another. |
| The pack, care | OK: the pack is the Company's and stays with it (`pack.js`); field dressings go to whoever is physically with the Company (`care.js withCo`). |
| Worn gear | OK: per hero (`wear.js`). |
| Squires, colts | OK: `h.squire` and `h.colt` stay with their own hero (checked hourly in every situation). A squire's master out of the Company is still served and raised at the hall. |
| Quests | The quest log, escorts and town quests are the guild's, not a member's: OK. **Gap:** the Company's own tales (`own_touched`, `own_debts`, kind personal) went on without their hero: "Take {touched} down Hollowmere Deep" was cleared, and the journal told it, with that hero at the hall. |
| Local names, friends, town standing | OK: names and friends are the hero's, standing is the guild's. |
| Squads | **Break** (above): the Company's wounded and anyone on a journey of their own could be drafted. |
| Stand-ins | A stand-in whose member came back in the field also stayed (five again); now released the same way. |
| The hall's beds, the household | OK: unaffected. |
| Town scenes | Minor: the one leaving vanishes from the town's walkers when they set out (no walk to the gate). The follow card stops with them. |
| Feed, Since you left | The feed said "X goes back to the squads" even far from home. Now says what follows. |
| Tips and handbook | The Company's tip and page only said "add or swap members on the Company sheet"; the Company tab said "the wounded mend at home while the fittest hero stands in", which has not been true since 30 Oct. |

## Fixed (iq-m5-093, branch `work-swap93`)

- **The hand-over** (`src/sim/company.js promote`, `C.hand`; `src/sim/rejoin.js releaseLeavers`, `sendHome`): who is
  in the Company changes at once; where everyone is follows the roads. At the hall the one leaving stays home. Out in
  the field the newcomer travels to the Company from wherever they are (`sendToCompany`, following it if it moves), and
  the one leaving keeps the seat (fighting on inside a dungeon) until the newcomer arrives, so the Company is never
  short; then, where it rests, they hand over and go home by the roads ("Wren hands their place in the Company to Pell
  Ashdown and sets out from the camp at Catacombs for the hall (2 hours)"). The wounded among them stay with the
  Company until mended. Someone mending away who is swapped out goes home after; someone swapped in on the way home
  turns to the Company; a newcomer swapped out again before arriving goes home and the seat-keeper keeps it for the
  next. A stand-in whose member is back goes home the same way. Never more than four go into a dungeon.
- **Seats** (`swapWhy`): a swap that would leave nobody at the front or nobody who heals is refused; the picker shows
  the reason under the hero's name. `dismiss` holds the same rule.
- **SWAP on a Company that is not full** replaces the one swapped out.
- **Squads** never draft the Company's wounded or anyone on a journey of their own; nobody on such a journey stands
  in at the hall (`companyParty`).
- **A tale of a hero's own** waits while they are out of the Company (`arcs.js ownAway`: no step done without them;
  the journal and the quest log say "It waits for Odrin to be back in the Company: the tale is theirs.").
- **The UI**: the picker says what follows ("Whoever you choose travels to meet the Company at Highmoor; Brann keeps
  the seat until they arrive, then heads home to the hall."); a member's row says "Brann keeps the seat"; the Company
  tab's line is true again; the feed says what follows.
- **The realm map** draws a hero on a journey of their own walking the road, tagged "NAME · TO THE COMPANY",
  "GOING HOME" or "TO THE HEALERS".
- **Tips and the handbook**: the Company's tip and page say how to swap and what follows (seats, the hand-over, what
  goes with the hero, the pack, tales of their own).
- **Policing**: the continuity engine now fails more than four travelling or fighting with the Company and anyone with
  it who is neither of it nor keeping a seat (`keptWith`); `tools/police/swap.mjs` plays every situation above.

After: all eleven situations played with no breaks; the newcomer joins and the one leaving is away in the same hour,
between 1 hour (at the hall, a stand-in) and about 69 hours (a swap inside a dungeon while the Company kept moving),
and home 1 to 20 hours later.

## Proposals (need the user's call)

1. **The Company waits for a newcomer who is close.** Today it carries on with its plans and the newcomer follows; in
   the runs the hand-over took up to about three days of game time while the Company moved from stop to stop (the one
   leaving fighting on meanwhile). Recommendation: while a newcomer is under about 8 hours away, the Company stays where
   it rests until they arrive (it says so: "waits for Ysolde Marr to join it"), unless the hall needs it.
2. **Settling in.** A newcomer starts Neutral with everyone. Recommendation: a short settling-in (a few days) where
   their bonds with the others grow a little faster after fights side by side, plus a welcoming line in the hero's
   voice; no penalty.
3. **The one leaving.** Recommendation: no lasting harm; a small, short mood dip (a day) for a hero swapped out who
   had been in the Company a long time, softened by Loyal or Lazy traits, and a parting line on the wall or in the feed.
   Founders could take it harder (they are the family).
4. **A seat empty mid-journey** (only reachable through `dismiss`, which the UI does not offer): the stand-in comes
   only from the hall. Recommendation: leave as is.
5. **Lone travellers at night.** Heroes on journeys of their own move straight through the night (as before); squads,
   couriers and the Company camp by the road. Recommendation: give them nights by the road like everyone else.
6. **The one leaving in a town scene** vanishes from the streets when they set out. Recommendation: walk them to the
   gate (view only).
