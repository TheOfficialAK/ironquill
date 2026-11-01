# Ironquill M3, part 1: heroes as people, the Charter, and the conversation engine

Code: `src/sim/people.js` (traits, mood, bonds), `src/sim/talk.js` (conversation engine), `src/sim/guild.js` (what carries over between contracts), and the Guild, Heroes and hero screens in `src/view/hud.js`.

## Traits
Each hero has two traits. Tap a trait on the hero sheet to read what it does.

| Hero | Traits |
|---|---|
| Brann | Loyal, Grumpy |
| Wren | Curious, Vigilant |
| Odrin | Bookish, Lazy |
| Sefa (now Brynja, iq-m5-066c) | Pious, Cheerful |

| Trait | Effect |
|---|---|
| Brave | Drinks potions later |
| Cautious | Drinks potions sooner |
| Curious | Stops to search 30% more |
| Greedy | Prefers gold and caches, finds 10% more gold; the others resent their best finds |
| Loyal | Bonds grow 40% faster |
| Vigilant | +2 to perception checks |
| Lazy | Searches 15% slower |
| Strong | +5% health |
| Pious | Heals 5% more; bad events hit their mood less |
| Bookish | Learns boss moves 25% faster |
| Grumpy | Resting mood lower; picks at people he isn't close to |
| Cheerful | Resting mood higher; lifts the party after bad moments |
| Glory hound | +5% damage to bosses |
| Superstitious | Rattled twice as much by natural 1s and rising dead |

## Mood
- **Range:** each hero's mood runs from Shaken through Uneasy, Steady and In good spirits to Inspired.
- **What moves it:** falling, a friend falling, wins, great loot, natural 20s and 1s, failed saves, traps, rising dead, camps and caches.
- **Between events:** mood drifts back to a resting point set by the hero's traits.
- **Effects:** an Inspired hero deals 3% more damage. A Shaken hero reads fights a little worse (acumen −0.05), so they track fewer threats and react later. Mood also changes how heroes talk.
- **Between contracts:** the hall eases mood halfway back to normal.

## Bonds
- **Range:** every pair of heroes has a bond, from At odds through Cool, Neutral and Friendly to Close.
- **What builds them:**
  - heals;
  - lifting a downed friend;
  - breaking a cage;
  - handing over gear;
  - beating a boss together;
  - how the pair talk to each other (counted when the contract ends).
- **What wears them down:** a greedy hero gloating over great loot, a grumpy hero picking at people, and slow drift between contracts.
- **Effects:**
  - the cleric heals a close friend sooner;
  - the knight pulls foes off a close friend first;
  - close pairs talk warmly and cold pairs bicker.
- **Pace:** most pairs reach Friendly after a few contracts and Close after about eight.

## The Charter (Guild tab)
The Steward runs every contract by three dials and up to three Edicts. Changes take effect from the next contract.

| Dial | Choices | Effect |
|---|---|---|
| Temperament | Bold / Steady / Careful | How soon the party moves to the stairs or the boss, and how healthy it wants to be first |
| Purse | Arm / Build / Save | When the stash is full: salvage from the bottom (Arm), salvage deeper for hall materials (Build), or sell (Save) |
| Care | Push / Balanced / Protect | When the party rests, when heroes drink draughts, and when it pulls out (Push: one hero left; otherwise two down) |

The Edicts are standing orders, three at most:
- **Clear servants first** or **Go for the leader** (only one of these two can be active).
- **Guard the cleric:** the back line never strays far from the cleric.
- **Save interrupts:** Shield Bash is kept for boss casts.
- **Search everything** or **No detours** (only one of these two can be active).
- **Drink early:** heroes drink draughts sooner.

## Conversation engine
- **Blackboard:** the simulation notes what just happened, and each fact fades with time. The facts it tracks:
  - equips and great loot;
  - gold;
  - hidden caches;
  - traps spotted or sprung;
  - rising dead;
  - injuries and fallen friends;
  - a boss sighted or killed;
  - natural 20s and failed saves;
  - new floors;
  - low draughts;
  - camps;
  - interrupts;
  - kill counts;
  - rescues.
- **Topic choice:** the freshest, weightiest fact wins. Quiet stretches fall back to:
  - relationship talk (warm for close pairs, bickering for cold ones);
  - calming a Shaken hero;
  - memories of earlier contracts;
  - the written library of 164 conversations, group questions and muttering.
- **Voices:**
  - Brann is gruff and terse.
  - Wren is dry and sharp.
  - Odrin is pompous and scholarly.
  - Sefa is warm and devout. (Since iq-m5-066c she is Brynja, a berserker with a fierce voice of her own.)
  - Mood bends the voice: an uneasy hero falters, and an inspired one crows.
- **Line building:** each exchange is an opener, a reply and sometimes a third voice, built from per-voice pieces with names, items, bosses and numbers filled in.
- **Interruptions:** a fight cuts a conversation off with a short line ("Later. Shields up."), and it may pick back up afterwards ("As I was saying").
- **Memory:** the guild keeps the 30 most recent notable moments (bosses beaten, heroes who fell, retreats), and heroes bring them up later.
- **Repeats:** every exchange heard is remembered, and a repeat is usually skipped. In a five-contract test, all 71 lines spoken were different.
- **Effect on the game:** none. It uses the cosmetic dice, so replays of a contract stay exact.

## The hall (Guild tab, The Hall)
- **In-game days:** one day is 20 minutes of play at 1x, or of time away (counted up to 24 hours). Days don't pass while the game is paused.
- **Nine rooms,** each with three tiers. You can build one at a time.

| Room | What its tiers give |
|---|---|
| Barracks | Room for 4 / 6 / 8 / 10 heroes |
| Tavern | Recruits (2–4 on offer, refreshed every 3 to 2 days); resting heroes cheer up faster |
| Infirmary | Wounded heroes recover in 2 → 1.4 → 1 → 0.7 days |
| Training yard | Heroes on training duty gain acumen each day |
| Archive | Heroes at home learn 25 / 50 / 75% of what the party learned of each boss |
| Forge | +25 / 50 / 75% salvage |
| Chapel | Heroes at home recover their mood faster |
| Vault | Stash holds 80 / 100 / 120 items |
| Trophy hall | Boss trophies lift everyone's resting mood |

- **Paying for a build:**
  - **Gold:** always part of the cost.
  - **Salvage materials:** can cover up to 40% of the gold.
  - **Town craftsmen:** cost half again as much and build 70% faster.
  - **Hero labour:** each hero on building duty adds +30% speed (Strong +45%, Lazy +15%).
- **Build times:**
  - **Tier 1:** 2–3 days (about an hour of play).
  - **Tier 3:** 7–10 days.
- **Optional objectives:** every project offers two, such as "Find 3 hidden caches in one contract", "Beat a lieutenant with nobody falling" or "Roll three natural 20s in one contract".
  - **Rewards:** one finishes 40% of the build at once; the other gives the room a permanent perk.
  - **Steward:** accepted objectives become priorities, and the party searches more when an objective needs it.

## Roster and duties (Heroes tab)
- **Duties:** every hero has a duty: Contracts, Train, Build or Rest. The Steward sends the best fit of each class on contract duty.
- **Wounds:** heroes who went down stay home wounded for a few days. If one must go anyway, they start hurt and uneasy.
- **Deaths:** a hero who falls in a Deathmark battle is gone for good, along with their bonds.
- **Empty classes:** if nobody of a class is left, the Steward takes on a green volunteer from town.
- **The Tavern** offers recruits with random traits, level and acumen. Hiring needs a free bed (Barracks) and the fee.

## Access
- **Owner only:** the game is locked to the owner's Google account. Any other account is signed straight back out, and the Firestore rules refuse every account but the owner's.
- **Deploying:** deploy the rules as well as the site: `firebase deploy --only hosting,firestore:rules`.

## The hall map (Guild tab)
- **The Guild tab now opens the hall itself.** It is drawn on the same grid as the dungeons: a great hall and gate court, with the nine rooms around them.
- **What you see in each room:**
  - rooms you haven't built are dark and full of rubble;
  - built rooms gain furniture, torches and banners with each tier;
  - the room being built has crates and sacks of materials.
- **Heroes at home walk to wherever their duty takes them:**
  - builders go to the project;
  - trainees go to the yard;
  - resting heroes wander between the tavern, chapel, barracks and archive;
  - the wounded lie in the infirmary.
- **Chatter:** now and then a hero says something about what they are doing, in their own voice. A shaken hero talks about the dungeon instead.
- **Controls:** drag to look around, and tap a room's name plate to open it. The card at the top shows gold, the day, the build in progress and buttons for Rooms, Charter and Heroes.
- **Effect on the game:** none. It only reads the guild, so it never changes it.
