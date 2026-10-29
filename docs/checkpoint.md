# Checkpoint: pending and planned work (31 Oct 2026)

The single list to resume from. `CLAUDE.md` holds the standing rules and the code map; this file holds what is in flight and what comes next, in order. Update it whenever something starts, finishes or changes.

## In flight right now
1. **iq-m5-043 release** (branch `rel/iq-m5-043`): the deep seam, the Long Hunt, the King's Lists, local legends (helper's ef758df), merged with the line-break rule, speech bubbles clear of plates and tags, the cabinet's new words, and region names avoiding the realm's middle cards. Steps left: the full checks (`PORT=8790 node tools/police.mjs --full` 0 errors, `continuity 20 30` no breaks, `MON=1 gradetest 24`, `scenetest 4 3,15,40,80`), commit the police report, fast-forward `main`, push, republish the preview (new files `src/sim/placescenes.js`, `src/sim/legends.js`), send the user shots from `scratchpad/places3/`.
2. **Done (iq-m5-044, branch `work`): How to play, explained everywhere** (the user, 31 Oct: "ensure each feature or part of the game is well explained so we know how to actually play or complete"): every tooltip gains a third line, HOW (how to get it, use it or complete it), next to WHAT and FOR; an in-game handbook (THE GUILD'S HANDBOOK) with a page per feature: what it is, what you do, what the guild does on its own, how to finish or complete it; a police check that every obtainable or completable thing has its HOW and every feature its page. Planned as iq-m5-044.

## Next, in the agreed order
3. **Treasury I (iq-m5-045):** W1 town works, W2 rebuilding Cult-burned villages, C1 master commissions, C2 scar care, H2 chapter houses, K3 the auction house, F1 the Ironquill Games, P2 the crusade fund. Spec `docs/m5-treasury-spec.md`; every engine takes a pass; no overlap with forward camps and chapter houses (`BASES` in `sim/camps.js`).
4. **Treasury II (iq-m5-046):** W3 found a village, W4 roads/bridges/waystations, C3 famous trainers, C4 heroes' wishes, C5 squires, H1 new wings, H3 estates, H4 livery and decor, P1 patron of a house, K1 scholars and cartographers, K4 trade ventures, F2 monuments.
5. **The rest of the place ideas** (`docs/m5-places-ideas.json`, 49 after the first batch) plus many more special buildings and things heroes can do in town (adult places tasteful and off-screen); local names for heroes; proposals to the user for sign-off before building.

## Still open from earlier rounds
- Dungeon puzzles solved by skills and stats, and sprawling non-linear dungeons (round 2 sign-off).
- Quest dungeons (Events and Quest Engine step 4).
- Places as scenes (interiors, portraits).
- The balance pass (Grades III–IV hard, I–II easy; raids; gold piling up), refit the summary model (`tools/awayfit.mjs`).
- The lushness and realism pass near the end of the roadmap (realm map, hall, dungeons).
- Two map/town river mismatches: Greywater's river, and the Sallow at Cinderhold (no river in town). Offered to the user, no answer yet.
- Lone travellers on the realm map for `g.realm.rejoin` (optional).
- Rough edges from iq-m5-043: no elk sprite (the old tusker stands in); the mine gallery reuses crypt walls; duels lean on class (only knights and rangers enter the Lists); the hunt is rarely lost; the UI audit does not yet reach the three new scenes; a herald's line is long for a bubble. The King's Tiltyard is drawn as a roofed hall: a tiltyard is usually open ground (raise with the user).
- The guild card still says "Tap the rank for more" (a tap hint; the rule bans tap hints on buildings and headers; worth rewording).

## After M5
- M6: raiding rival halls, giant bosses after a cleared dungeon, world bosses, seasons and the feast calendar, R1–R3 and P4 of the Treasury.
- The end game, then New realm, Ascension and Dynasty (gentle), L1–L3 and K2 of the Treasury.
- **The final weave audit:** once everything on the roadmap is built, the policing, continuity and logic engines and the advisor audit how everything connects. **Ask the user first.**
- Before the live launch: wipe everything; the guild starts from zero; deploy only when the user says.

## Where things live
- Release routine and checks: `CLAUDE.md` (Working from this repo).
- Preview: https://claude.ai/artifact/ByKryN5GvCsciGgAvLSXqL (build folder `scratchpad/preview`, cloud stub `scratchpad/cloud-stub.js`).
- Sign-offs page: https://claude.ai/artifact/2jP1tcX2AnWJU5UD5mjLoW. Design plan Docs artifact: https://claude.ai/artifact/EmYTzvqpyg3ibCcFkAPqQr (decisions table last row `.79270`, rev 111).
