# Ironquill M4 Realm: what was built (27 Oct 2026, build iq-m4-002)

The full spec is in `m4-realm-spec.md`. This file covers what is in the build and what is left for later.

## In this build
- **Levels and XP** (`sim/realm.js`, `sim/run.js`):
  - Levels 1–100 on the plan's curve.
  - XP is earned during a contract from kills, rooms, caches, floors and the win. A level-up happens mid-fight, with a banner and a "LEVEL n" popup over the hero.
  - Every 10 levels the hero picks one of 15 perks, leaning on their traits and class.
  - Level gap: 3.5% per level of health, damage and healing (between 50% and 140%). Bosses don't match it.
  - XP is cut for heroes well above the dungeon and boosted for heroes far below the guild's best.
  - The Training Yard gives 2/4/6% of a contract's XP a day.
- **Item power and numbers:**
  - Power at level L is 720 × 1.025^(L−90). Grade VIII at level 90 is exactly the old tuning, and all M1 replays and boss numbers are unchanged.
  - The equip limit is the power of the hero's level + 5.
  - Gold scales with the dungeon's level.
  - Damage and heal numbers on screen grow with level. This is display only: a fight's balance stays relative.
- **Grades I–VIII:**
  - **Floors:** 1/2/3/3/4/4/5/5.
  - **Final boss:** the Gravecaller at I, the Sentinel at II, the Warden from III, which is also where Deathmark battles start.
  - **Best drop:** capped by grade. Kingsbane drops only from a Grade VII+ Warden.
  - **Boss strength:** reduced a little at Grades I–III (0.78 / 0.85 / 0.92).
- **Rank and renown:**
  - Ranks F to S at 0 / 150 / 2,500 / 15,000 / 60,000 / 200,000 / 600,000 renown.
  - Each rank-up also needs a proving clear of the hardest site of the current grade.
  - The Steward only takes grades the rank allows.
- **The realm map** (`view/realmmap.js`):
  - Vellmarch, painted from a seed: farmland, woods, the Gloamfen marsh, hills, the ash fields, the Ashgate peaks, the river Grey with bridges, Greywater town and Ironquill Hall.
  - 24 sites, 3 per grade, each with its own entrance art. Charted, rumoured and the cloud edge of the unknown follow rank and the Map Room.
  - **Living layer:**
    - a day–night tint from the hall clock, with lit windows at night;
    - clouds and their shadows, rain, fog, and storms with lightning;
    - river glints, chimney smoke and birds;
    - carts, pilgrims, patrols and other adventuring parties on the roads;
    - the guild's party walking under its banner, with dust and a speech bubble when something happens on the road.
  - Drag to pan; pinch or double-tap to zoom (2× by default). Tap a site for its card.
- **Trips** (`sim/trip.js`):
  - The guild's day: set out → road → dungeon → road home → rest (by the Care dial) → the Steward's next pick.
  - Travel takes in-game hours, slower in rain, fog and storms.
  - Seeded road events change the game: an ambush (the party arrives at 85% health), a shrine (+mood), a pedlar (+2 draughts for gold), a lost traveller (+renown), a washed-out bridge (+1.5 hours), and rival parties passing.
  - Sites go quiet for 2–4 days after a clear, and grow up to +3 levels if left alone.
- **The Steward's pick:**
  - Temperament sets how hard: Bold +2 levels, Steady at level, Careful −2.
  - It prefers first clears and grown sites, avoids quiet ones, and never takes a site above its reach while something fits.
- **Party rule:** one knight and one cleric, then two volunteers who ask to go by traits, mood and the site.
  - Glory hounds want a Deathmark, the cautious avoid one.
  - The greedy want rich sites, the curious want new ones.
  - The lazy and the gloomy hang back.
  - The wounded never go. If the party is short, heroes on other duties step in.
- **Map Room:** a 10th hall room (charts up to Grades II / IV / VI / VIII by tier). The hall layout gains a row, with the gate court moved to the bottom.
- **Time away** (`main.js`, `sim/away.js`):
  - Up to 7 days. The contract under way is played out in full detail, in slices across frames, behind a progress card.
  - Later contracts are resolved by the summary model (`sim/away.js`), calibrated against real runs (`tools/awayfit.mjs`, `tools/awaycal.mjs`).
  - "Since you left" lists the first contracts one by one and the rest grouped by spans of days, plus levels, gold, renown, rank and losses.
- **Fresh start:**
  - A new guild has its four founders at level 1, with no gold, a ruined hall and rank F, and only the Grade I sites charted. It starts at 08:00 on day 1.
  - A save from before M4 is kept as a veteran guild: rank S, every site charted.
- **Screens:**
  - The Quests tab is now Realm.
  - New: the site card, the Realm Feed, "Since you left", the catch-up card, and the arrival banner with WATCH.
  - Results show renown and level-ups; CONTINUE returns to the map.
  - The hero sheet shows an XP bar; the roster shows levels and "on the road".

- **Greywater town** (`sim/town.js`, `view/townmap.js`): tap Greywater on the map.
  - **The square:** an isometric scene with the guild board, the founder's statue, lamps and market stalls. Eight townsfolk keep a day and night routine, and the guild's resting heroes come into town.
  - **Guild board:** the Steward's current job and next pick, the urgent notice, rumours and news.
    - An urgent notice is posted with a 30% chance each day and lasts 2 days. Clearing it in time pays half again the gold and renown, and the Steward favours it.
  - **The Drowned Lantern:** the recruits. The hall's Tavern tier sets how many there are.
  - **Merchant:** draughts (4 at a time, packed for the next party) and six pieces of gear at the guild's level.
    - New stock every two days; the rarity improves with the town's standing.
    - Price is 4 × the item's sale value.
    - When the Purse is set to Arm, the Steward buys draughts and clear upgrades here before each contract.
  - **Temple:** pay to mend a wound at once. The Steward does this itself when Care is set to Protect.
  - **Stables:** a mule, a wagon, then a coach (800 / 6,000 / 40,000 gold), making travel 15 / 28 / 40% faster.
  - **Standing:** from Strangers to Legendary as renown grows (300 / 3,000 / 20,000 / 100,000 / 400,000).
- **Balance by grade:** boss strength is now set per grade (I .78, II .85, III .92, IV .95, V .7, VI .68, VII .68, VIII .6), so that an at-level party that knows the bosses wins about 4 times in 5. Measured: III 83%, IV ~80%, V ~80%, VI 92%, VII 92%, VIII 83% (12 runs each).
  - Long dungeons now count depth relative to their length, and pack supplies for every floor past the third.
  - Test runs without a site keep the M1 tuning exactly.

## Tools
- `tools/gradetest.mjs [n] [grades] [gap]`: at-level parties against one site per grade.
- `tools/awayfit.mjs` / `tools/awaycal.mjs`: fit and check the summary model against real runs.
- `tools/uiaudit.cjs` now covers the realm, site, feed, away and catch-up screens. `window.__iq.testRun(opts)` drops the party into any contract.

## Left for later
- **The lushness and realism pass,** near the end of the roadmap, as the user asked: the realm map, the town (outdoor tiles, timber houses, townsfolk sprites), the hall and the dungeons, all with dense environmental assets, NPCs and other heroes.
- **The gold economy against hall costs:** gold piles up because the Steward doesn't build.
