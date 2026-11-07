# The user's 23 points (7 Nov 2026), and the plan

Builds (each: its related engines, checks, docs; no suggested-task cards):
- **A, fixes (iq-m5-136):** 1, 12, 14, 17 (wording), 18, 22, 23. **Built** on `work-fixA136` (7 Nov), released as iq-m5-140; details in `docs/m5-living.md`.
- **B, heroes and fights (iq-m5-137):** 2, 3, 6, 13, 19.
- **C, dungeons (iq-m5-138):** 4, 11.
- **D, towns and the hall (iq-m5-139):** 7, 8, 9, 16, 20.
- **E, camps, control and loans (iq-m5-140, built as iq-m5-144 on `work-campE144`):** 10, 15, 21. **Done.**
- **5, the founders' last names:** picked by the user (Brann Ashford, Wren Hollowell, Odrin Vale, Brynja Stormhald); built in iq-m5-137.

1. The quest NEXT line often flickers between two places the Steward picks. **Done in iq-m5-140 (build A, built as iq-m5-136).**
2. The Paladin's skills lean too much on healing and not enough on damage: rework. **Done (iq-m5-137):** a holy warrior (Radiant Smite, Crusader's Charge, Radiant Strike, Divine Storm, Consecration, the Hammer of Judgement on the mightiest foe), Holy Light and Lay on Hands kept; his prayers wait for a cleric who stands with him.
3. Heroes lighting the dungeon should be seen holding the torch. **Done (iq-m5-137):** a torch in the fist, held out with its flame beside the head, moving with the walk and the fight; a lantern where the dungeon calls for one (mines, sewers, wrecks, digs, vaults, the fens).
4. Boss rooms should not sit in the middle of a dungeon you walk past (unseen, then unlocked, then walked back to): at the end, or somewhere logical.
5. The four founders should have last names too. **Done (iq-m5-137):** Brann Ashford, Wren Hollowell, Odrin Vale, Brynja Stormhald (the user's pick), on the hero page and the Heroes list; old saves get them on load.
6. People, heroes included, look too tall: back to the proportions first intended. **Done (iq-m5-137):** every person drawn about a head shorter in the legs and torso (five rows; children four), 25 px instead of 30; the scale rules measured on the new figure.
7. Things happening in town should really happen and be worth watching: the Harvest Fair grand, the guilds and other people visibly there.
8. A smith or shop's rare goods on pedestals or racks, and the player able to ask heroes to buy them.
9. Shops and every building the player visits larger, realistically fitted out with the right space; towns should not look like empty boxes.
10. Camps realistic: sleepers properly in bedrolls; no hero asking a sleeper to pass something. **Done (iq-m5-144):** the forward camp sleeps at night (bedrolls round the fire, the guild's tent for the rest, one on watch; the smith and messenger in the hands' tent), the Company's camp never sits a sleeper up, the long dungeon's watch walks back to bed awake, groups camped by the road on the realm map lie in bedrolls at the dead of night; `sim/awake.js` keeps sleepers to a murmur and nobody speaks to or of one as if awake; the check "sleepers in every camp".
11. Dungeon walls with more detail, so they don't look painted.
12. Road encounters: if the Company won't pay a toll, it should turn back or go round, realistically. **Done in iq-m5-140 (build A, built as iq-m5-136).**
13. Every skill its own unique animation. **Done (iq-m5-137):** each skill its own release and impact; a check fails two skills that move alike in another colour.
14. With the app filled to the bottom, a gentle fade at the top so it isn't cut hard to black, and the top bar moved down clear of the fade. **Done in iq-m5-140 (build A, built as iq-m5-136).**
15. The player can queue builds (rooms) as well as letting the Steward choose. **Done (iq-m5-144):** ADD TO YOUR QUEUE on a room's sheet, YOUR BUILD QUEUE on the ROOMS tab (what each waits on, UP, DOWN, REMOVE); the Steward builds it first by the Purse and never below the reserve, then its own pick; with building in the player's hands, only the queue.
16. NPCs and other guilds' members named in the guild hall, and tappable when there is something worth seeing.
17. The Cult's "last tale" is unclear wording (it means the Ashen Cult story's final chapter, the hunt for its leader). **Done in iq-m5-140 (build A, built as iq-m5-136).**
18. A rival's raid countdown kept resetting ("any time", then "1 hour") and never happened; a missed raid should be watchable as a replay. **Done in iq-m5-140 (build A, built as iq-m5-136).**
19. Trophies (beast heads) look flat: realistic, with depth, also in the trophy hall. **Done (iq-m5-137):** modelled heads ray-cast in the sun on carved shield boards with cast shadows, a look for every family, the centrepiece on a stand.
20. Gullhaven's jetty and Reedmarsh still look poorly and unrealistically built.
21. A loaned hero should not resolve instantly; watch them work when it is interesting (as with similar events). **Done (iq-m5-144):** `sim/loans.js`: the hero travels to the other guild's dungeon by the roads (camping at night), works most of a day (WATCH while they are at it), walks home; pay, favour, XP and any knock only at the end; seen on the realm map with a card, away from the hall the whole time.
22. FIND THE COMPANY should go to the Company only, not another guild's party. **Done in iq-m5-140 (build A, built as iq-m5-136).**
23. Tapping away from a place sheet in another town sends the view back to Greywater. **Done in iq-m5-140 (build A, built as iq-m5-136).**
