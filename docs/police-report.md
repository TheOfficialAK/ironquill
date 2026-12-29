# Audit & Logic Policing Engine: report

Build `iq-m5-461`, 2026-12-29 05:26 UTC, 1150 s (2286 s of checks across 2 workers). Tier: smoke. Layers: static, data, world (quick). 431 checks, 46 unchanged since they last ran (cached by their input files).

**3 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **575 warnings** · 748 notes · 4 proposals.

**The run fails:** 3 errors not in the baseline.

## Errors

- **art** · Sprite "f_birchgold" is asked for but is not in the atlas (it would draw nothing).  
  _check:_ static:art references  
  _where:_ src/gfx/leafart.js:91  
  _fix:_ Add it in tools/art or fix the name.
- **art** · Sprite "f_birchgold" is asked for but is not in the atlas (it would draw nothing).  
  _check:_ static:art references  
  _where:_ src/view/treesway.js:18  
  _fix:_ Add it in tools/art or fix the name.
- **police** · The check was stopped after 2 minutes (twice its budget): stuck in a loop or far too slow. The worker running this check stopped (timeout).  
  _check:_ world:the realm map's open country filled (iq-m5-195)  
  _where:_ tools/checks.mjs

## Warnings

- **bosses** · The master of The Chained Path is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Stormwings' Eyrie is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Hornless Hermitage is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Glacier Door is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Wind Gallery is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Fallen Eyrie is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Sky Stair is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Lights Ring is drawn at 3.04 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The White Jarl's Howe is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of Charcoal Hollow is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Woodwards' Tower is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of Bole Hall is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Beetle Mounds is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Amber Deeps is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Nightroot Deep is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of Moonhollow is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Weald's Root is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Glass Crater is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Skyiron Vault is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of Shardfield is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Fallen Star is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Deep Strike is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Starwell is drawn at 3.04 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Rime-sealed City is drawn at 3.04 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Long Night Barrows is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of Old Frostwold is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Hungerhowe is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The World's Edge is drawn at 3.04 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Seal Caves is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Finwife's Hall is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Deep Ship is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Hornwind Caves is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Kettle Sump is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Amber Bank is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Old Bee Hollow is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Glassmere Pit is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Skerry Smugglers' Cave is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Seal Rocks is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Old Kennels is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Steam Hollow is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Wolfskin Gate is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Mere Cellars is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Lower Ledges is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Driftwrack is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Woodwards' Den is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Watchers' Pit is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Old Whaling Hold is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Tide Halls is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Lightwell Cave is drawn at 3.04 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Echoing Deep is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Whelping Den is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Frostwold Deeps is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Aurora Vault is drawn at 3.04 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Icebound Merrow is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Whalebone Isle is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Frozen Battlefield is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The Honey Halls and The Weald's Root share a master's name: Halmor the Elder Stag.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js TITLES  
  _fix:_ Every site's master should be its own.
- **bosses** · The master of The Honey Halls is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Wound in the Shatter is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Frozen Stair to the Sky-ruin is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Amber Throne is drawn at 2.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Broken Moon is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Glass Abbey is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Skerry Deep is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Wolf Jarl's Hall is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Horn Kings' Hall is drawn at 2.96 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Star Below is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of Where the Lights Stand is drawn at 3.04 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The End of the Sea is drawn at 3.19 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Levy Gate is drawn at 3.78 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Petitioners' Stair is drawn at 3.89 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Last Count is drawn at 3.78 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Cradlewood is drawn at 4.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Donors' Window is drawn at 4 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of Forty Ropes is drawn at 3.11 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Kindly Light is drawn at 4.56 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Old Flint Mines is drawn at 3.85 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Gallop Stones is drawn at 3.85 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **bosses** · The master of The Long Man's Barrow is drawn at 3.85 times a person: a boss should be great, and fit its arena.  
  _check:_ data:the sites' masters  
  _where:_ src/sim/monsters.js GREAT
- **dialogue** · A line names the founder Brann, whoever is actually there: "Reach rank S, clear the Crypt of Ash and bring all four founders, Brann, Wren, Odrin and B"  
  _check:_ static:text rules  
  _where:_ src/sim/ashfall.js:168  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The Phoenix Ember goes back into Brann's weapon: it sits in no other."  
  _check:_ static:text rules  
  _where:_ src/sim/camps.js:362  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The Phoenix Ember is taken out and kept in the forge's pouch: it sits only in Brann's weap"  
  _check:_ static:text rules  
  _where:_ src/sim/camps.js:362  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brynja, whoever is actually there: "Brynja fights harder: a skull-splitting slam, a war cry, a bladestorm and a ricochet axe."  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:81  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann can carry the Phoenix Ember, and there are three new sights to explore."  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:162  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann is Brave, no longer Grumpy, and carries the Guild Master's own trait: Rallying Voice"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:222  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "While Brann stands, the Company holds firmer when shaken, and a shaken friend near him ste"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:223  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, the Master Emeritus, Brann's old teacher, comes home to the Quarter with his wif"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:462  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "He takes the high seat at dinner with Brann beside him; Jasmine and Jovane have their own "  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:463  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "On your feet, Brann. Not yet."  
  _check:_ static:text rules  
  _where:_ src/sim/emeritus.js:73  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The old master fights beside them: his level ten above Brann's, his own three skills, and "  
  _check:_ static:text rules  
  _where:_ src/sim/emeritus.js:88  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "${Math.round(DOWN.sear*100)}% burn, the Rising · Brann only"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:44  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "A gem of living fire from phoenix down, for Brann's weapon alone."  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:103  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "the Phoenix Ember, for Brann"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:172  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge draws the Phoenix Ember out of the down, a gem that will not stop glowing. It wa"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:258  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge has made the Phoenix Ember from the phoenix's down: a gem for Brann's weapon alo"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:258  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Last Light: while Wren is the last of the Company standing, every arrow she looses is a cr"  
  _check:_ static:text rules  
  _where:_ src/sim/founders.js:16  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Odrin, whoever is actually there: "the librarian who once hid Odrin's notes"  
  _check:_ static:text rules  
  _where:_ src/sim/ownquest.js:63  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Fight Emberlings in the fire dungeons of the Cinder Reach while an ash nest is warm. The g"  
  _check:_ static:text rules  
  _where:_ src/sim/phoenix.js:90  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Only Brann can carry the Ember, and he is not in the guild"  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixdown.js:51  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "a touch of fire on every blow (${Math.round(DOWN.sear*100)}% chance a blow sets the foe bu"  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixdown.js:53  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "A gem of living fire forged from phoenix down, made for Brann alone."  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixdown.js:57  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At the forge (tier 3), on MAKE NEW: ${DOWN.ember} phoenix down, two ember shards and gold."  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixdown.js:57  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Made at a tier 3 forge from phoenix down. It sits only in Brann's weapon; it moves with hi"  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixdown.js:58  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann, struck a killing blow with the Phoenix Ember in his weapon, raises it high and stan"  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixdown.js:59  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Have you seen Brann's weapon? There's a fire in it now."  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixtalk.js:59  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "They say that gem is only for Brann. Won't sit anywhere else."  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixtalk.js:60  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann's blade hums by the hearth. That Ember gem."  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixtalk.js:60  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann says the Ember feels warm, even in the cold."  
  _check:_ static:text rules  
  _where:_ src/sim/phoenixtalk.js:61  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "before|proud|Brann walks taller with him at his shoulder."  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:839  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "after|proud|He told Brann it was well led. Brann will not say it, but he is glad."  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:840  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "No. He says it is Brann's call. He means it."  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:841  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "the founders' moments: Wren's hawk and Saving Shot, Odrin's Old Lore, Brynja's Unbroken, B"  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:2250  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: " # levy.in site.levygate first What's the board say? / Forty hands from this town. Forty f"  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/deep14.js:4  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: " # brann.wren a.n.Brann b.n.Wren ~You're humming, Brann. / I'm not. / It's the hymn again."  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/deep6.js:2  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: " # v.gruff a.v.gruff any plain Hm. / Is that a yes? / It's a hm. ~You could smile. / I am."  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/life4.js:2  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Odrin, whoever is actually there: " # ninemaids.*.in My mother would never walk through a ring. She'd go right round. / In th"  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/place1.js:3  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: " # blacksands.*.in I've got sand in my boots already. / We've only just got here. / I had "  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/place2.js:3  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: " # pennythorn.*.in What's that knocking? / The tree. / Trees don't knock. / This one's got"  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/place3.js:3  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: " # saw.ninemaids s.ninemaids h.h [a.saw.ninemaids !b.saw.ninemaids] ~How many were there, "  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/places1.js:3  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Odrin, whoever is actually there: " # at.sallowbar.folk at.sallowbar f.f [day] You've let her down crooked. / She's down. / S"  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/places2.js:4  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: " # at.chalkminster.folk at.chalkminster f.f [day] What's Tam's girl running at? / Evens. /"  
  _check:_ static:text rules  
  _where:_ src/sim/talklines/places3.js:3  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Guild Master before Brann, who taught Brann the work. He lives in his own house in its wal"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:363  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('B"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:1924  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Wren's hawk Mira scouts the next room and marks the worst foe; Wren's Saving Shot stops a "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:316  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Odrin, whoever is actually there: "Odrin reads a master at its door and opens a rune door, a ward or a riddle with a word, on"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:317  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brynja, whoever is actually there: "Brynja will not fall once a floor: she rises with a shockwave. While she rages, friends ne"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:318  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "When the line breaks, Brann's Call steadies the shaken and wards the party, once a fight."  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:319  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Five make the Phoenix Ember, a gem that sits only in Brann's weapon: a touch of fire on ev"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:350  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Once a contract, struck a killing blow, Brann rises with a third of his health, wreathed i"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:351  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge: IMPROVE A PIECE with a chest piece chosen for the lining, MAKE NEW for the Embe"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:352  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, Guild Master before Brann, lives at the Guild Quarter with his wife Jasmine and "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:371  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Stay near Brann while shaken; the fear passes."  
  _check:_ static:text rules  
  _where:_ src/view/heroeffects.js:30  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "${DOWN.line} make an ash-feather lining for a chest piece (on IMPROVE A PIECE). ${DOWN.emb"  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3703  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "for Brann's weapon only${why ? "  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3704  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge takes the order: the Phoenix Ember, for Brann."  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3705  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Each of the four founders has a signature of their own in a fight: Wren's Hawk's Eye, Odri"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:544  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Keeps the Company steady in a hard fight: fewer heroes shaken, and a shaken friend near Br"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:589  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann carries it from the start; nobody else can have it."  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:589  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **flat** · The 3D "px_liftlintel" (look 0) lays no contact shadow (every part is above 14 px or casts nothing).  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ src/view/propart.js
- **scenes** · The longhunt scene against "cavebear" ran to its time limit.  
  _check:_ data:places' scenes and legends  
  _where:_ src/sim/run.js
- **scenes** · The longhunt scene against "whitewolf" ran to its time limit.  
  _check:_ data:places' scenes and legends  
  _where:_ src/sim/run.js
- **scenes** · The longhunt scene against "elk" ran to its time limit.  
  _check:_ data:places' scenes and legends  
  _where:_ src/sim/run.js
- **text** · D&D jargon the player reads: "4a2a3c 6b3d55 945674 bd7694 dc9bb2 f1c0cf fce4ea"  
  _check:_ static:text rules  
  _where:_ src/gfx/leafart.js:12  
  _fix:_ Say it in plain English (LUCKY!, SPOTTED IT, SHRUGS IT OFF), per the dice rule.
- **text** · "the" before a name that may already start with "The" ("into the The Quiet Bells"): Steam is coming from the ${f.name}. Get out of its line!  
  _check:_ static:text rules  
  _where:_ src/sim/basefoes.js:55  
  _fix:_ Use the()/The() from src/sim/words.js.
- **text** · "the" before a name that may already start with "The" ("into the The Quiet Bells"): the ${ROOMS[id].name}  
  _check:_ static:text rules  
  _where:_ src/sim/gatebeast.js:76  
  _fix:_ Use the()/The() from src/sim/words.js.
- **text** · "the" before a name that may already start with "The" ("into the The Quiet Bells"): ${own ? 'You pay' : 'The Steward pays'} the masons for the ${ROOMS[id]  
  _check:_ static:text rules  
  _where:_ src/sim/lostraid.js:62  
  _fix:_ Use the()/The() from src/sim/words.js.
- **text** · "the" before a name that may already start with "The" ("into the The Quiet Bells"): The masons ask ${costWords(billNow(g, w.bill))} for the ${ROOMS[id].na  
  _check:_ static:text rules  
  _where:_ src/sim/lostraid.js:68  
  _fix:_ Use the()/The() from src/sim/words.js.
- **text** · "the" before a name that may already start with "The" ("into the The Quiet Bells"): the ${ROOMS[id].name}  
  _check:_ static:text rules  
  _where:_ src/sim/monraid.js:158  
  _fix:_ Use the()/The() from src/sim/words.js.
- **text** · "the" before a name that may already start with "The" ("into the The Quiet Bells"): ${f.great ? 'It is' : 'They are'} tearing up the ${w.name}!  
  _check:_ static:text rules  
  _where:_ src/sim/run.js:4883  
  _fix:_ Use the()/The() from src/sim/words.js.
- **text** · "the" before a name that may already start with "The" ("into the The Quiet Bells"): The ${w.name} is wrecked.  
  _check:_ static:text rules  
  _where:_ src/sim/run.js:4885  
  _fix:_ Use the()/The() from src/sim/words.js.
- **the new places** · Ten days in each: never seen flockfair.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/liftbridge.js
- **tooltips** · The tip "treasureRoom": its how is 374 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "cult": its what is 277 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "cult": its forWhat is 331 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "cult" runs to 26 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **docs** · CLAUDE.md names tools/police/bonds292.mjs, which does not exist.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md
- **docs** · CLAUDE.md names tools/police/bonds332.mjs, which does not exist.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md
- **flat** · The 3D "px_liftbeam" (look 0) lays no contact shadow (every part is above 14 px or casts nothing).  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ src/view/propart.js
- **item sets** · The Pilgrim's Habit: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Gravekeeper's Vigil: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Stitched Light: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Spire-Climber's Marks: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Root-Delver's Marks: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Eyrie-Keepers' Harness: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Hornwardens' Call: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Hornwardens' Call: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Sledge-Jarl's Harness: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Sledge-Jarl's Harness: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lights-Ring Veil: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lights-Ring Veil: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lightsingers' Felts: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Lightsingers' Felts: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Amber Choir: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Amber Choir: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Skyiron Harness: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Skyiron Harness: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Star-Readers' Vestments: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Star-Readers' Vestments: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Shardbreakers' Irons: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Shardbreakers' Irons: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Harpooner's Rig: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Truce-Tide Silver: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Mosslight Raiment: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Mosslight Raiment: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Long Watch: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Long Watch: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Rune-Carvers' Marks: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Rune-Carvers' Marks: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Unlit Kings' Iron: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Unlit Kings' Iron: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Grey Mother's Get: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Grey Mother's Get: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Starwatch Sights: the card's reckoning sees no gain for a ranger from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Finwife's Dowry: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Finwife's Dowry: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Starwell Harness: the card's reckoning sees no gain for a knight from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Starwell Harness: the card's reckoning sees no gain for a paladin from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Deep Ship's Gear: the card's reckoning sees no gain for a berserker from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Deep Ship's Gear: the card's reckoning sees no gain for a rogue from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Heartwood Mantle: the card's reckoning sees no gain for a cleric from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Heartwood Mantle: the card's reckoning sees no gain for a bard from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Crowned Light's Regalia: the card's reckoning sees no gain for a mage from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **item sets** · The Crowned Light's Regalia: the card's reckoning sees no gain for a warlock from the fourth piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/run.js heroFight
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 guilds together in iq-m5-291 (its own entry, guilds-together); M6.4 to M6.6 not yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · ground-nosq: Built in GROUND-NOSQ on the R8 branch (work-r8-r9); its check lands with that release.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **scenes** · Scene "explore_manor" stages an event that does not exist.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene explore_manor)
- **scenes** · Scene "explore_seacave" stages an event that does not exist.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene explore_seacave)
- **scenes** · Scene "explore_chapel" stages an event that does not exist.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene explore_chapel)
- **scenes** · Scene "sight_gullhole" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_gullhole)
- **scenes** · Scene "sight_ninemaids" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_ninemaids)
- **scenes** · Scene "sight_blacksands" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_blacksands)
- **scenes** · Scene "sight_wykehall" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_wykehall)
- **scenes** · Scene "sight_ashlow" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_ashlow)
- **scenes** · Scene "sight_whitehorse" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_whitehorse)
- **scenes** · Scene "sight_beaconhill" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_beaconhill)
- **scenes** · Scene "sight_pennythorn" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_pennythorn)
- **scenes** · Scene "sight_longfish" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_longfish)
- **scenes** · Scene "sight_rollinghut" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_rollinghut)
- **scenes** · Scene "sight_hillboat" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_hillboat)
- **scenes** · Scene "sight_mizmaze" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_mizmaze)
- **scenes** · Scene "sight_kitedown" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_kitedown)
- **scenes** · Scene "sight_emptycage" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_emptycage)
- **scenes** · Scene "sight_singingwall" is a place's own but not in PLACE_SCENES, so the town never offers to watch it.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene sight_singingwall)
- **curios** · 120 curios: the spec asks for about 60.  
  _check:_ data:places, curios, signatures  
  _where:_ src/sim/curios.js
- **tooltips** · The tip "cultHelp": its how is 300 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "urgentSquad": its how is 258 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "squads": its forWhat is 272 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "quality": its what is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "drawing": its how is 246 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "captain" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "renownPool": its what is 272 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "squadCard": its how is 377 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "squadCard" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "saveFor": its how is 263 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moveSquad": its how is 280 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "jobs": its how is 318 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "use:g_gatelodge": its forWhat is 362 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:ruby:1": its how is 250 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:ruby:2": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:sapphire:1": its how is 250 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:sapphire:2": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:emerald:1": its how is 250 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:emerald:2": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:topaz:1": its how is 250 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:topaz:2": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:onyx:1": its how is 250 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gem:onyx:2": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:guardian": its forWhat is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:warlord": its forWhat is 258 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:templar": its forWhat is 287 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:lightwarden": its forWhat is 258 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:bloodrager": its forWhat is 275 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:ravager": its forWhat is 261 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:beastmaster": its forWhat is 254 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:sharpshooter": its forWhat is 256 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:assassin": its forWhat is 260 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:trickster": its forWhat is 269 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:pyromancer": its forWhat is 291 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:oracle": its forWhat is 265 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:inquisitor": its forWhat is 250 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:demonologist": its forWhat is 273 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:hexblade": its forWhat is 250 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:skald": its forWhat is 288 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sub:minstrel": its forWhat is 249 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "subclass": its forWhat is 253 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ascOwnPlay": its how is 389 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climbTogether": its what is 238 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climbTogether": its how is 294 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climbTogether" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climb": its how is 413 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climb" runs to 25 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:hawk": its what is 444 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:hawk" is too long for the card (804 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:hawk" runs to 28 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:lore": its what is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:lore" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:unbroken": its what is 353 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:unbroken" runs to 25 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:call": its what is 392 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:call": its forWhat is 268 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:call" is too long for the card (844 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "moment:call" runs to 28 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:cistern": its what is 232 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:graincut": its what is 234 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:firstmound": its what is 237 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:lowtower": its what is 249 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:ninebells": its what is 247 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:tallyman": its what is 255 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:menagerie": its what is 245 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:refectory": its what is 261 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:mastwood": its what is 234 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:lowtide": its what is 262 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:stayedfair": its what is 239 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:goodwell": its what is 260 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:levygate": its what is 235 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:longpetition": its what is 264 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:lastcount": its what is 287 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:cradlewood": its what is 263 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:donorglass": its what is 305 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:donorglass" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:fortyropes": its what is 269 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:kindlylight": its what is 292 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:gallopstones": its what is 250 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:beaconcamp": its what is 253 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:twiceditch": its what is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:giantsbed": its what is 233 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:coldharbour": its what is 242 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:wethersfold": its what is 237 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "site:blackbowl": its what is 237 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "stablesScene": its how is 362 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "colours": its forWhat is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "colours" runs to 26 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "fightMeter": its what is 607 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "fightMeter" is too long for the card (868 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "fightMeter" runs to 28 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "runTally": its what is 286 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bringAlong": its how is 510 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bringAlong" is too long for the card (779 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bringAlong" runs to 27 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "learner": its forWhat is 367 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "learner": its how is 399 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "learner" is too long for the card (895 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "learner" runs to 30 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "chronAll": its what is 259 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "heroArrows": its what is 266 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "heroStatus": its what is 246 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "forgeWho": its what is 242 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "forgeHero": its what is 241 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "forgeHero": its how is 258 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "forgeWork": its how is 279 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "forgeHouse": its what is 248 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "couriersOrder": its what is 263 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "orderGear": its what is 240 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "namedEpic": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "rideSets": its what is 310 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "rideSteward": its what is 242 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "northUniques": its what is 272 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:mr-feast-watch": its what is 242 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:or-airing": its what is 253 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:gm-ring": its how is 314 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:bf-cold-watch": its what is 231 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:bf-cold-watch": its forWhat is 261 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:bf-cold-watch" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:dp-scouring": its what is 263 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:sx-stone-watch": its what is 245 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "svc:marshalhall": its how is 314 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "svc:marshalhall" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bld:marshalhall": its how is 314 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bld:marshalhall" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tre:chapter": its how is 322 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tre:rites": its how is 265 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tre:seat": its how is 306 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tre:seat" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "warRaids": its how is 278 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "emeritus": its how is 254 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "companyRoad": its how is 277 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "staffHouse": its what is 254 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "wearIt": its how is 244 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "wearLater": its how is 349 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "keepsake": its how is 247 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "itemCard": its what is 261 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "cardChange": its what is 232 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "stewardLine": its how is 248 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "legPower": its how is 271 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "powerTurns": its how is 305 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "cardDetails": its what is 274 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "hallPeople": its what is 346 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "hallPeople" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "dungeonCamp": its what is 301 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "deed:heat3_steinvault": its title takes two lines.  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "deed:heat3_refectory": its title takes two lines.  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "deed:heat3_stavechurch": its title takes two lines.  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "deed:heat3_whitecrownthrone": its title takes two lines.  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "deed:heat5_whitecrownthrone": its title takes two lines.  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "raidCall": its what is 301 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "raidCall" is too long for the card (788 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "raidCall" runs to 28 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourney": its forWhat is 309 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourney" is too long for the card (764 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourney" runs to 27 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneyFour": its forWhat is 246 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneyFour": its how is 332 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneyJoust": its forWhat is 270 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneyBout": its how is 293 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneyWatchBout": its what is 237 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneySideBout": its what is 236 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tourneyEvents": its forWhat is 259 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "heroTitle": its forWhat is 320 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "heroTitle" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "raidForce": its forWhat is 268 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "raidForce" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "emBattle": its what is 236 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "emBattle": its forWhat is 352 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "emBattle": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "emBattle" is too long for the card (858 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "emBattle" runs to 28 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "armourType": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "armourType" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:mail": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:scale": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:brig": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:plate": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:leather": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:studded": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:padded": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:gambeson": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:hide": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:robes": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:lamellar": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:parka": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:felt": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:feather": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:vest": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:mantled": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:coif": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:kettle": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:nasal": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:sallet": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:great": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:hood": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:cap": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:pelt": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:cowl": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:circlet": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:hat": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "atype:goggled": its how is 307 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "packs": its what is 299 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bossPhase": its what is 322 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bossPhase": its how is 242 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bossPhase" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "monStir": its how is 661 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "monStir" is too long for the card (996 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "monStir" runs to 32 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "horde": its how is 263 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "horde" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "stirSquad": its how is 254 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "nightOrders": its how is 318 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "night:deep": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "hordeLoot": its how is 314 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "gateBeast": its how is 247 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "greatBeast": its what is 282 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "beastTiers": its what is 313 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "beastRivals": its what is 291 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "beastPrize": its what is 236 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall": its what is 339 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall": its how is 440 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall" is too long for the card (859 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall" runs to 29 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "warMuster": its what is 376 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "warGround": its what is 295 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "phoenixDown": its how is 247 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "prosperity": its how is 284 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sights": its forWhat is 262 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sights": its how is 282 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sights" runs to 26 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sight:pennythorn": its how is 242 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sight:hillboat": its how is 241 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sight:emptycage": its how is 244 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sight:singingwall": its what is 254 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "pact": its how is 253 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "allyCall": its how is 374 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "callsMode": its how is 378 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "whileGone" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "watchFrame": its how is 379 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "watchFrame" is too long for the card (763 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "watchFrame" runs to 25 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "setSeal": its how is 243 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "setPlan": its how is 257 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "setMark": its what is 255 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:spiremarks": its forWhat is 267 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:rootmarks": its forWhat is 270 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:unlitiron": its forWhat is 306 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:unlitiron" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:greymother": its forWhat is 299 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:greymother" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:starwatch": its forWhat is 270 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:finwife": its forWhat is 302 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:starwell": its forWhat is 328 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:starwell" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:deepship": its forWhat is 306 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:deepship" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:heartwood": its forWhat is 246 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:crownlight": its forWhat is 358 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "iset:crownlight" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "setCompare": its how is 244 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "takeBack": its how is 278 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **world** · hall rank F, condition 0: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 0  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 1: hx_fletchtable at 100,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 1  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 1: hx_carvingtable at 69,34 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 1  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 1: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 1  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 4: hx_buffwheel at 91,62 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 4: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 4: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 4: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 5: hx_prayerrail at 89,13 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 5  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank F, condition 5: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank F, condition 5  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 1: hx_carvingtable at 69,34 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 1  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 1: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 1  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 2: hx_fletchtable at 100,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 2  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 2: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 2  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 4: hx_buffwheel at 91,62 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 4: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 4: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 4: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 4  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 5: hx_prayerrail at 89,13 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 5  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · hall rank B, condition 5: hx_bulliontruck at 38,63 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ hall rank B, condition 5  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Greywater (town): tx_thatchbundles at 15,102 does not face its context (lane): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Greywater (town)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Highmoor (capital): hx_cornbin at 201,36 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Highmoor (capital)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Saltmere (port): netrack at 192,140 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Saltmere (port)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Saltmere (port): hx_applerack at 147,79 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Saltmere (port)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Saltmere (port): hx_applerack at 175,56 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Saltmere (port)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Cinderhold (mining): tx_breadstall at 106,107 does not face its context (centre): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Cinderhold (mining)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Cinderhold (mining): tx_slagbench at 41,171 does not face its context (centre): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Cinderhold (mining)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Reedmarsh (stilt): hx_toolwall at 30,46 does not face its context (a point): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Reedmarsh (stilt)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Brightwell (village): tx_henhouse at 27,62 does not face its context (lane): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Brightwell (village)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Quillford (town): tx_caskrack at 31,53 does not face its context (lane): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Quillford (town)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Quillford (town): tx_saltstall at 63,53 does not face its context (centre): it could turn to face it.  
  _check:_ world:places as built  
  _where:_ Quillford (town)  
  _fix:_ Give it its context (PL.within) or its facing in src/world/catalogue.js FRONT.
- **world** · Greywater (town): the realm map's summary (src/world/towns.js) no longer matches the town (buildings, homes, roofs, walling).  
  _check:_ world:places as built  
  _where:_ src/world/towns.js  
  _fix:_ Run node tools/townsummary.mjs.
- **world** · Highmoor (capital): the realm map's summary (src/world/towns.js) no longer matches the town (buildings, homes, roofs, walling, suburbs).  
  _check:_ world:places as built  
  _where:_ src/world/towns.js  
  _fix:_ Run node tools/townsummary.mjs.
- **world** · Saltmere (port): the realm map's summary (src/world/towns.js) no longer matches the town (buildings, homes, cranes, roofs, walling).  
  _check:_ world:places as built  
  _where:_ src/world/towns.js  
  _fix:_ Run node tools/townsummary.mjs.
- **world** · Cinderhold (mining): the realm map's summary (src/world/towns.js) no longer matches the town (buildings, homes, stalls, roofs, walling).  
  _check:_ world:places as built  
  _where:_ src/world/towns.js  
  _fix:_ Run node tools/townsummary.mjs.
- **world** · The 3D model "grandstand" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "kingstand" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "destrier" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "heraldbox" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "unendbase" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_oathstair" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_belfries" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_gardens" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_cloisters" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_stormcrown" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_heights" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_orrery" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_shattered" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_sunward" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_crown" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_underash" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_roothalls" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_undercroft" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_orchards" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_lightless" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_lungs" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_veins" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_mirror" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_cistern" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The 3D model "tc_heart" has no scale rule: nothing says how big it should stand against a person.  
  _check:_ world:scale against a person  
  _where:_ src/world/rules.js  
  _fix:_ Add it to SCALE with its height in people.
- **world** · The temple floors' standing dressing shows little of its own kind: f_barrels, f_kegs, cratestack, f_bonepile, f_candelabra, boneshelf2, boneshelf3, sarcophagus, shieldrack, armourstand, f_urn, dx_rubblefan, bier, dx_gravecandles, bookcase, weaponrack, dx_torchstand (wanted f_altar, f_sarc, boneshelf, f_urn).  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · The crater floors' standing dressing shows little of its own kind: dx_starcrater, starshard, dx_crystal1, f_rocks, anvil, dx_bellows, dx_geode, f_standard, f_quench, coalbin, dx_crucible (wanted starshard, starstone).  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · The seacave floors' standing dressing shows little of its own kind: creelheap, f_rocks, dx_flowstone, dx_netdrape, dx_sunkboat (wanted creelheap, whaleribs).  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · "famtable" has no use: nobody works or sits at it.  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/world/uses.js

## Notes

- **a hello once, then friends** · 8 pairs greeted each other at the hall, each once; after each dungeon: settling, friends, friends.  
  _check:_ data:a hello once, then friends (456)  
  _where:_ src/sim/newtalk.js
- **Alastair's health over his head in every fight** · a bar with his name in every kind of fight, as full as his health, at his head in a huddle; none by day.  
  _check:_ data:Alastair's health over his head in every fight (456)  
  _where:_ src/view/world.js
- **a crowded dungeon page** · 552 pages drawn, the fullest with 5 buttons.  
  _check:_ data:a crowded dungeon page: every button a thumb's size, clear of the foot (438)  
  _where:_ src/view/hud.js
- **a press lights the button alone** · 15 buttons, tabs, chips and rows pressed on 7 pieces of the game's own interface: each lit within its edges, none left lit.  
  _check:_ data:a press lights the button alone (441)
- **a raid's numbers and ground (iq-m5-425)** · The raid opens on whole ground after 32 frames of its cover.  
  _check:_ data:a raid's numbers and ground (iq-m5-425)  
  _where:_ src/view/world.js
- **a raid's numbers and ground (iq-m5-425)** · Another guild's hall painted in 24 s of the ride, 2390 ms in all.  
  _check:_ data:a raid's numbers and ground (iq-m5-425)  
  _where:_ src/view/ridepaint.js
- **a set's showpiece** · 53 suits cast.  
  _check:_ data:a set's showpiece and its moments  
  _where:_ src/view/setshow.js
- **another guild's hall lived in while it is raided** · 64 people at home in two halls (one with a ward that wakes it at the gate, one without), 48 in shelter while it lasts, 2 by the 2 fallen after.  
  _check:_ world:another guild's hall lived in while it is raided  
  _where:_ src/view/rivallife.js
- **asking first** · Asking first: the card fits at 402 and 320 wide and changes nothing until confirmed; 20 buttons ask, 4 keep their own confirm.  
  _check:_ data:asking first: the card, every change that asks, nothing the game does itself  
  _where:_ src/view/askfirst.js
- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 817 backs drawn of 817 wanted; 135 composed looks checked; the atlas 1024 x 7807.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **bestiary** · 43 families; the new ten breed at barrow 57, sylvan 30, bound 16, troll 42, giant 32, gloom 32, crone 25, wraith 45, brood 38, lurker 34 sites (counted by grade); masters: barrow 17, sylvan 8, bound 3, troll 7, giant 9, gloom 7, crone 5, wraith 4, brood 4, lurker 5.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **big moments (457)** · Big moments: 101 readings, 1 in the first part of a contract, the same contract with and without.  
  _check:_ data:big moments (457)  
  _where:_ src/view/bigmoment.js
- **big text** · 1975 names written large: all fit in two lines.  
  _check:_ data:big text on whole pixels, every name in two lines (433)  
  _where:_ src/gfx/bigtext.js
- **bigbodies** · Big bodies: past 2.05 people, radius 0.36 a person up to 1.3 tiles, a footprint a cell either side.  
  _check:_ data:the north's big bodies (M6.8)  
  _where:_ src/sim/bodies.js BIG, src/sim/path.js findPath, src/sim/run.js tryMove
- **boss mechanics (iq-m5-226)** · 260 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 9 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **boss phases (R10c)** · Marks by grade, every stance worded and called, the turn's talk in every voice.  
  _check:_ data:boss phases: marks, stances and words (R10c)  
  _where:_ src/sim/phases.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 387.  
  _check:_ world:building sites: every stage drawn for every room and tier  
  _where:_ src/view/buildart.js
- **building site** · The Quarter's talk about the building work: 136 lines in 8 situations and every voice (kept private).  
  _check:_ data:building sites: stages, kit, poses  
  _where:_ src/view/buildsite.js
- **bunks in their places and slept in (iq-m5-335p)** · 21 lodgings at their tiers: every bunk on its own two cells inside its room, the aisle clear, its model within them, drawn before the piece beside its head; nothing hung behind them; sleepers spread by the beds.  
  _check:_ world:bunks in their places and slept in (iq-m5-335p)
- **calm numbers** · 7233 blows and heals' events, 5678 numbers made (79%), at most 8 in the air.  
  _check:_ data:calmer numbers in a played fight (iq-m5-287)  
  _where:_ src/view/floatnums.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **collections and M6 (CG1)** · the chapters war, beasts, together (8, 12, 8 deeds), 18 beast curios, 3 beast relics, the great boards by tier, three Hall of Fame records and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/deeds.js
- **collections, the Rifts and the mythic grades (CG2)** · 3 Rift relics in their own share, 8 Rift curios, the heart-shard, 9 deeds past Grade VIII, 6 new deeds of the Dungeons chapter, the Hall of Fame's Rifts and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/rifts.js
- **crash** · Swept 135 hourly and daily functions of the sim on a played guild, someone mending away and someone rejoining.  
  _check:_ data:the hourly and daily sim run without a crash (iq-m5-327)  
  _where:_ src/sim
- **crossings** · The crossings' pieces (iq-m5-216): ferries 11, fords 7, bridges being mended 7 and mended 7 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **data** · The new lands' ways hold from both seats (hours, today's hall then the middle: downs 7, sound 8, meres 14, gorges 15, isles 14, steps 18, downs 14, sound 16, meres 14, gorges 23, isles 22, steps 24).  
  _check:_ data:the new lands: opened by rank, reached from both seats  
  _where:_ src/sim/newlands.js
- **docs** · src/gfx/iron.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/gfx/picture.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/gfx/war-meta.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/arenamap.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/armouryfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/armourytips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/ascension.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/beds.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/blows.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/camptalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/epicfoes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/fametitles.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/finale.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/finaletalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/followtalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/founders.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/gearnames.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/gemkeep.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/hamlets.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/keepsakes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/keyguard.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/localpair.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/makes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/naming.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northcurios.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northdeeptalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northdungeons.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northdungeons2.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northfoes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northlegends.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northplaces.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northrivals.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northsettalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northspecial.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northtalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northtransient.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/northunique.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/ownhook.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/ownquest.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/patrol.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/phases.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/phoenixdown.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/phoenixtalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/recent.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/recentstate.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/renowned.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/renownplay.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/rivalarms.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/rivalcamps.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/rollnames.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/sentby.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/sethooks.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talkhook.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep10.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep11.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep12.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep14.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep2.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep3.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep4.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep5.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep6.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep7.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep8.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/deep9.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/dungeonA.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/everydayFolk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/feastTre.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsCamp.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsDeep.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsHall.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsPairs.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsRoad.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/friendsTown.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/jokes2.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/jokes3.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/jokes4.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life11.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life2.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life3.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life4.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life5.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life6.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life7.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/life9.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/m6.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/places2.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/pursuit.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/puzzle.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/roadA.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/roadB.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/sigA.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/sigB.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/street.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talklines/waterTown.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/talknote.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/theft.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/touches.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/tourneyevents.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/tourneyseen.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/towerhaz.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/types.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/unending.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/uniquedata.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/vaultfill.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/verdict.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/war.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/warfield.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/wartac.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/wartalk.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/askfirst.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/beastheads.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/buildlists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/canvaswall.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/cardacts.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/chronsheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/climbmustersheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/counterrooms.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/crumb.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/dungates.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/dunlong.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/dunskin.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/emeritusfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/estategate.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/finale.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/finaleart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/finalemodels.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/finaleviews.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/founderfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/framebudget.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/frameguard.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/framemeter.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/grandfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/heal.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/heroeffects.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/interiors.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/ironhead.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/longprops.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/mira.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/more/dun.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/more/tower.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/more/townb.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/namelook.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/northart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/objtips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/paintworker.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/phoenixfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/present.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/raidload.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/recentsheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/rideart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/ridehall.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/ridenote.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/rides.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/ridetips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/setfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/shoprooms.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/shoprow.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/softpatch.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/stature.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/stillframe.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/summonfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/svclists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/tapfeel.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/taverns.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/tourneyart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/tourneyclips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/tourneyground.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/tourneysheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/towerdress.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/towerfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/towermap.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/trelists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/trophyread.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/unendingsheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/wakeart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/warart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/warmustersheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/warwalls.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/watchframe.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/watchtips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/atlasrules.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/masses.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/more/dun.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/more/tower.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/more/townb.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/placerules.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/sizes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **dungeon card** · both clocks: the same gates and the same pace; the cloud never holds the game once signed in.  
  _check:_ static:both clocks, the same gates and pace (iq-m5-330c)  
  _where:_ src/main.js
- **dungeon card** · the dungeon's card: 21 modifiers and 7 weathers in plain words, 5 lines at its fullest, each with its tip.  
  _check:_ data:the dungeon's card in plain words (iq-m5-330c)  
  _where:_ src/view/dungeoncard.js
- **dungeon pieces whole** · 132 floors searched; 842 pieces laid whole, 149 gates across their barriers, 253 traps as mechanisms, 232 pieces' facing checked.  
  _check:_ world:dungeon pieces whole  
  _where:_ src/sim/dungeon.js
- **dungeons** · Dungeons within three and six hours of the south's towns (the walk or the Company's own journeys): Saltmere 5/11, Gullhaven 4/12, Hrimgard 3/6, Fenwick 3/5, Cinderhold 4/8, Millbrook 2/7, Varrow Mill 2/4, Morrandt 1/1, Coldwater 1/5, Reedmarsh 1/7, Ashby 1/7.  
  _check:_ data:a fuller world: roads, dungeons, families  
  _where:_ src/sim/world.js
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _check:_ data:the epic quests' foes and puzzles  
  _where:_ src/sim/monsters.js
- **every guild building inside the Quarter's wall (iq-m5-336j)** · 86 layouts, every building inside its wall; the house's plot marked out in 20, being raised in 18, finished in 32.  
  _check:_ world:every guild building inside the Quarter's wall (iq-m5-336j)  
  _where:_ src/sim/hallgrid.js
- **everyday talk** · 2043 everyday lines and exchanges for the Company, the guild's heroes, townsfolk, keepers, the household and other guilds; 501 fitted to a moment.  
  _check:_ data:everyday talk, fitted to the moment (iq-m5-307)  
  _where:_ src/sim/everyday.js
- **everyone walks the whole road** · a raider felled as they catch up: every frame drawn.  
  _check:_ data:everyone walks the whole road: a raider felled as they catch up (456)  
  _where:_ src/view/raidroad.js
- **exalted, and ranks that matter** · Each rank stands clear of the one under it, exalted opens at Grade III, and older pieces keep their rank and lose nothing.  
  _check:_ data:exalted, and ranks that matter (453)
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 68 laid out, 41786 things placed (21657 sprites drawn as their 3D models, 20129 as lit sprites, of which 3893 indoors, 1339 cramped, 10 woods by the catalogue's reasons, 0 lying low on the ground), 83081 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 6 laid out, 14363 things placed (4349 sprites drawn as their 3D models, 10014 as lit sprites, of which 190 indoors by the catalogue's reasons, 0 lying low on the ground), 12909 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 29 laid out, 6255 things placed (2333 sprites drawn as their 3D models, 3810 as lit sprites, of which 234 indoors, 11 searched by the catalogue's reasons, 0 lying low on the ground), 1976 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 86 laid out, 10362 things placed (2552 sprites drawn as their 3D models, 7810 as lit sprites, of which 3435 woods by the catalogue's reasons, 0 lying low on the ground), 4938 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 2 laid out, 551 things placed (71 sprites drawn as their 3D models, 480 as lit sprites, of which 297 woods by the catalogue's reasons, 0 lying low on the ground), 251 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 2 laid out, 548 things placed (83 sprites drawn as their 3D models, 465 as lit sprites, of which 219 woods by the catalogue's reasons, 0 lying low on the ground), 95 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 1869 pieces of country in 12 chunks baked, 1621 casting their shadow, 0 with their own baked in, 248 field bounds lit as built, 0 under 5 px lying in the grass; 47 draws of the living layer read, each with its shadow.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ view/realmmap.js
- **follow-ups** · A giant's places: 12 floors, 1934 pieces at 1.45 times a person's.  
  _check:_ world:a giant's furniture in the Howe  
  _where:_ src/world/rules.js GIANT_SCALE
- **follow-ups** · Unlearned skills hidden: 81 heroes read (every calling and path, levels 1, 40, 100).  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/sim/skills.js
- **follow-ups** · The Company's rows on one page: 400 sheets paged.  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/view/uiengine.js
- **frame pacing at 60, 90 and 120 Hz (412)** · 60 Hz: smooth 60.0, default 30.0, quiet 5.0; 60 Hz with jitter: smooth 60.0, default 30.1, quiet 5.1; 90 Hz: smooth 60.0, default 30.0, quiet 5.0; 90 Hz with jitter: smooth 60.1, default 30.1, quiet 5.1; 120 Hz: smooth 60.0, default 30.0, quiet 5.0; 120 Hz with jitter: smooth 60.1, default 30.1, quiet 5.1  
  _check:_ data:frame pacing at 60, 90 and 120 Hz: SMOOTH 60, the default 30 (412)  
  _where:_ src/view/framepace.js drawNow
- **frames** · The drawing lint: fewer than the baseline in src/gfx/draw.js; node tools/police/drawlint.mjs --write brings it down.  
  _check:_ static:the drawing lint: no canvas made each frame, no pixel at a time in a loop (iq-m5-405)  
  _where:_ tools/police/drawlint.json
- **furniture in use** · 15703 pieces people use in five towns, the Quarter and a camp; 14315 (91%) with a free side, its user turned to it; 286 kinds; 18891 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **furniture in use** · Catalogue furniture: 560 used at their work, 62 seats, 19 beds, 835 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **furniture that spans cells** · 234 surfaces built and searched; 330 long pieces laid in the towns.  
  _check:_ world:furniture that spans cells  
  _where:_ src/world/place.js
- **gathering** · 20 places built: 66 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear for the whole guild** · A rare in the stash reaches those at home within the day and a squad as it sets out; the pack sends home what they would wear.  
  _check:_ data:gear for the whole guild (453)
- **gear G1** · Damage a second across each calling's bases: knight 5.0%, ranger 3.0%, mage 2.3%, cleric 2.3%, paladin 5.0%, berserker 5.0%, rogue 4.5%, warlock 2.4%, bard 5.0%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against six measured fights (seeds 11 to 16, averaged): knight Broadsword 100%, paladin Mace 107%, berserker War Axe 98%, rogue Dirk 96%, rogue Curved Dagger 97%, ranger Longbow 97%, ranger Recurve 98%, mage Rod 99%, warlock Staff 100%, bard Arming Sword 99%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · One verdict: 120 readings of 60 pieces in a shop and the stash, 108 better for someone; the card and the shop's row agree.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/verdict.js
- **gear G1** · A played contract's haul: 27 pieces (23 worn on the way), worn, sold, salvaged.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/haul.js
- **gear G1** · Downgrades by the card: 566 pieces read, 0 with a blended gain but a falling card number held back.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js fitGain
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G2** · 8754 of 9500 affixes rolled with a range, 9.9% of them top rolls.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G2** · Damage a second across each calling's off-hand pieces: knight 0.6%, ranger 1.4%, mage 2.1%, cleric 3.0%, paladin 0.2%, berserker 3.8%, rogue 0.3%, warlock 2.8%, bard 3.0%.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/bases.js
- **gear G2** · The Steward's line: "The Steward fitted the Blade of the Test on Brann (+29% damage a second); the Sturdy War Hammer went to the stash. | The Steward cleared out what nobody can use: 2 salvaged.".  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/guild.js fitLine
- **gear G2** · 4 older saves keep every piece's affixes as they were.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/save.js
- **gear G2** · Ranges, top rolls, the fight affixes' words, the off hand's traits, the boss match, the Steward's fit and old pieces all hold.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G3** · 4000 legendary and ancestral finds: 23% named uniques, 45 powers rolled.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/powers.js
- **gear G3** · The Steward counts a power: Brann's amulet 3.9% plain, 5.9% with Sunward Mercy.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/run.js heroFight
- **gear G3** · The Roll learns the stronger of two, keeps each item once, and imprints the same piece: Amulet of Sunward Mercy.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/forge.js
- **gear G3** · CHOOSE AFFIX rolls the chosen affix and only it, the plan names it before paying, and with no pick the Steward's stays.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/forge.js
- **gear G3** · 6 older saves keep every piece as it was (4 legendary and ancestral pieces among them).  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/save.js
- **gear G3** · Every legendary and ancestral base has its look: in hand for every calling and band, 148 icons, each with its floor sprite.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ tools/art/gear182.py
- **gear G3** · The powers, their rolls and size, the Steward's count, the Roll, imprinting, old pieces and the art all hold.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/powers.js
- **gear rules 433** · A better piece or set that comes in later takes the place of a choice or an order, said in the feed; what the guild had already never does.  
  _check:_ data:the item page: a later, better piece over your choice (433)  
  _where:_ src/sim/gear.js
- **gear rules 433** · WEAR IT WHEN HOME: a better or a worse piece, on when the two meet, off again with nothing changed, ended by itself when it cannot happen.  
  _check:_ data:the item page: WEAR IT WHEN HOME kept, and off again (433)  
  _where:_ src/sim/gear.js
- **gear rules 433** · A set made whole rides out as one, goes on as one, from the stash, the pack or the camp, over a piece you chose only once one of its pieces came in after.  
  _check:_ data:a finished set rides out whole to its hero (433)  
  _where:_ src/sim/couriers.js
- **gear rules 433** · The guild's only copy of a set piece is never sold, salvaged on the road or lost for good; a full pack still settles.  
  _check:_ data:the guild's only copy of a set piece never lost on the road (433)  
  _where:_ src/sim/pack.js
- **gear rules 433** · WEAR IT for a better and a worse piece, from the stash and the pack, your choice until you allow upgrades, a reason in a line where it cannot be done.  
  _check:_ data:the item page: WEAR IT, better or worse, or why not (433)  
  _where:_ src/view/cardacts.js
- **gear rules 433** · What the Company needs out of a squad's bags comes home whatever the squads' share; the rest is shared as before, and what they wore stays theirs.  
  _check:_ data:a squad's finds seen by the Company first (433)  
  _where:_ src/sim/guild.js
- **glow** · 13 glowing outlines held against their pieces in 884 frames; 0 off.  
  _check:_ data:a glowing outline lines up with its piece (iq-m5-408)  
  _where:_ src/view/gearart.js
- **grand** · Grand floors built: 118 at 115 great places (four and six); corridors carved wide 2796; barriers across them 135; chasms with their bridges 93; set pieces 218; rooms of other shapes 1273.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **grander casts** · 235 skills by stature 0 to 4: 63, 46, 54, 54, 18; foes in order at every grade; the dimming at most a sixth, the shake two pixels for a quarter second in a fight only; warnings drawn over every cast; the great casts one at a time, the room turned darker at most by half, their marks under the warnings and never on water.  
  _check:_ data:grander casts (iq-m5-308)  
  _where:_ src/view/stature.js
- **grandstands** · The tourney's grandstands: four tiers inside their cells in every look, the town sat along them, both facing the lists.  
  _check:_ data:the tourney's grandstands (iq-m5-404)  
  _where:_ src/view/propart.js
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _check:_ data:the guild's name and banner  
  _where:_ src/sim/guildname.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _check:_ static:the guild's name in the source  
  _where:_ src
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 74.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
- **handbook** · Every way a curio is found (10 places in the sim) and every curio set is told on the page "Curios and the cabinet"; every curio's tip says how.  
  _check:_ data:how a curio is found, on its page  
  _where:_ src/view/handbook.js
- **handbook** · The handbook maps "orders for the night", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "big moments", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the clean screen", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the director", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "parties brought along", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "a recruit to learn", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "monsters that will not fight", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "something that does not belong", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "large dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "monsters at the hall", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "wrecked rooms", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "ascension", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Hall of Arms", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Ascension rites", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rime-forged", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Steinholt's stones", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Ascension's marks", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "moving the seat", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the new seat", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the founders' moments", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Mira", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Saving Shot", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Unbroken", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Guild Master's Call", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Ashfall War", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Ashgrave's parts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Ember Heart", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the phoenix's down", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Phoenix Ember", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Cult's web", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Cult cells", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Heralds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Cult's schemes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Master Emeritus", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Master Emeritus's house", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Truehold", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sights", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the south's hamlets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the turning year", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the feast calendar", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "themed seasons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "loyalty", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "hero stats", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "enemies that adapt", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "guild raids", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Deep Wards", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the mythic grades", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mythic masters in grand dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Hollow Rifts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Rifts' conditions", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pacts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "alliances", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "joint runs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the waiting room", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the coalition", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "a town held together", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "a caravan escorted together", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "raiding rival halls", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the warband", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the war chest", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the War Room", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "great beasts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the phoenix", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "ash nests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Emberlings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Undying Flame", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the hunts board", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "boss fights to watch again", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "hunts with squads", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "world bosses", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the hunt", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "giant bosses", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "battlefields", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "dismissing a hero", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sound", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "music", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sound effects", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "tales of the roads", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "text size", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "commission deeds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "item sets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "set seals", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "a set's quest", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the bell when raiders pass", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the party finder", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "finder runs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "settings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "screensaver", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Heat dial", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Heat deeds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "stress", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the check of nerve", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "honours", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "fears", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "virtues", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the houses' seats", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "local crafts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "towns that compete", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Greywater militia", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Gull Rock", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new tenants", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rumours of dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "dungeon settings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "above-ground dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "monster families", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "others in dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treasure hunters", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beyond the dungeon", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad fights", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad quests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "captains", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "standing orders", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Muster board", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the renown pool", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad purses", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "following squads", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "named pieces", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "named epics", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "masterworks", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "uniques", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rival guilds' arms", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beastcraft", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Great Hunt", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "regional makes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "epic sets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Rift sets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "finale", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Unending", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Foot of the Unending", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Keepers of the Stair", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the record stone", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "climbs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "landings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "wardens", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "epic journeys", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "epics", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "havens", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treks", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Karrowdeep", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "high country", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Starfall", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Beyond the Hoarfast", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "great stars", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Larkspire", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "makers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "leaf-runes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "story journeys", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "skyiron", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Underway", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "budgets", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "fight plan", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "crimson mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "saved skills", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "focus mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kill order", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "shield mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pennant mark", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "regroup", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pull", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "callings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the party rule", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rage", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "aura", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "leap", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "life steal", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "bloodlust", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "partyRule", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "subclass", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "paths", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "reading gear", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the item card", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "weapon bases", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the haul", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "loot beams", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "gear swaps", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kept pieces", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Company's camp", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "camping", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "build queue", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lent heroes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sleepers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "field dressings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mending draughts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "friendly telegraphs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lodgings", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "retainer", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "roster", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "collections", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Book of Deeds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "Hall of Fame", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "tracked quests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pursued quests", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest givers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "keepers", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "haggling", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest choices", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "turning points", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "time limits", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the purpose of a visit", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "chapter houses' stages", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "spare hands", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "saved for the Company", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "events on the water", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the White Downs", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the new lands", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the north", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the high passes", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sleds", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the ice road", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the moving towns", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the north's places", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the north's dungeons", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **handbook** · The page "Rare skills, tomes and deeds" tells a tome's odds and grade, the levels, every deed and the rite as the code has them; 100 rare skills' and the book's tips have a HOW and lead to it.  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 320 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 2973 weapons and off-hands, 934 icons, 751 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **how** · 3760 tips say how to get, use or complete their thing (47 only describe); 118 handbook pages, 137 features each with a page; 3727 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **hunts** · the beasts made usable: 10 tips, the hunts page, the board's row and tile, the talk; the odds from 0.50 with one party to 0.75 with eight, under 0.9  
  _check:_ data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330)
- **huntway** · squads to a hunt: a road cut either way, nobody left behind; an older save's bonds dropped and nothing else; no sheet, tile or tip of theirs  
  _check:_ data:squads to a hunt from wherever they are: the road cut, nobody left behind, an older save's bonds dropped (iq-m5-332)
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **joining a town's happening** · The tourney, the fire and the rats: decided by level, kit, calling and skills, the same every time, once per happening, the record kept short.  
  _check:_ data:joining a town's happening (iq-m5-403)  
  _where:_ src/sim/townjoin.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 212 buildings to visit checked, each with someone in charge (135 keepers of the view's own, the rest the town's people, who open the talk card).  
  _check:_ data:the keeper's card in person only  
  _where:_ src/sim/keepertalk.js
- **keepers** · 96 keepers' rumours heard in person across the lasting places: 23 dungeons and 22 legends charted, once a stay each.  
  _check:_ data:keepers' rumours charted  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **lair** · Floors built: 252; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **language** · Talk for every new feature: 33 builds, 220 situations forced on and heard; the bank holds 2109 lines, 976 exchanges, 520 for townsfolk, 272 for keepers, 238 for the household, 40 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · Line breaks: 1771 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 150695 lines from 770 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · Words that fit the speaker: 22985 lines filled for 113324 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 4 turned away by a gate (the casting or the bubble) (conversations 1, the dungeon's exchanges 2, battle banter 1); reasons: speaks of their blade without one 2, speaks of their bow without one 1, offers to heal, and cannot 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **language** · No dead ends: 12 lines on sheets and cards name a place on screen; 12 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **legs** · 8 walkers turned on busy frames (792 frames, 0 without legs); 26 looks walked in eight directions (2080 frames, 0 with a part missing).  
  _check:_ data:walking figures never lose their legs (iq-m5-407)  
  _where:_ src/view/rig.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **logic** · Reaches: ranger 9, mage 9, warlock 9, bard 8.25, cleric 8.25; foes skel_archer 8.25, gravecaller 8.25, r_ranger 9, r_mage 9; roles archer 8.25, caster 7.5, summoner 6.75.  
  _check:_ data:the ranged reach half as far again (iq-m5-289a)  
  _where:_ src/sim/classes.js
- **logic** · The Steward's list: packed by the place and the party, each with its reason; finds to what is short, the rest sold.  
  _check:_ data:the Steward's packing list: by the place and the party, each with its reason (15 Dec)  
  _where:_ tools/police/packs411.mjs
- **logic** · A squad's contract, a lent hero's day and a Party Finder run are told in the feed, no longer offered to watch (the user, 14 Nov); rescues and the Cult's raids are.  
  _check:_ data:a squad's contract no longer offered to watch (iq-m5-289)  
  _where:_ src/sim/beyond.js WATCHABLE
- **logic** · Every grade a rank opens is charted and open; every story dungeon reachable (the Crypt of Ash from rank S).  
  _check:_ data:every grade a rank opens is charted and open (iq-m5-275)  
  _where:_ src/sim/realm.js
- **logic** · A watched scene keeps the game's pace: never the camp's four times.  
  _check:_ static:a watched scene keeps the game's pace (iq-m5-289)  
  _where:_ src/main.js campPace
- **memory** · The trims let go only of idle art; a change of scene and the sweep trim; the safety valve runs once on frames kept slow.  
  _check:_ data:memory kept in bounds: the trims (iq-m5-325)  
  _where:_ src/view/memtrim.js
- **memory** · main.js trims its towns and the caches on every trim; no trim touches the offline shell or the saves.  
  _check:_ static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325)  
  _where:_ src/main.js
- **monbacks** · 167 monster backs drawn of 167 wanted; 100 side-on looks on their gaits; 71 of 71 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **monsters at the hall** · 8 fighters drawn in the living hall, 30 in shelter, all back out after.  
  _check:_ world:a raid fought in the living hall  
  _where:_ src/view/hallsiege.js
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **names** · 992 fixed names, none alike; checked against 2234 names of the world.  
  _check:_ static:every gear name its own (iq-m5-302)  
  _where:_ src/sim/gearnames.js
- **names and looks** · 29 looks from names and marks, each drawn on a test blade and none black; the card's words and a named legendary's line; tips and the page.  
  _check:_ data:the name is the look (iq-m5-304)  
  _where:_ src/view/namelook.js
- **no hard edge in the light** · The floor the party has left behind dims softly, and each lamp is one soft pool.  
  _check:_ data:no hard edge in the light (iq-m5-424)  
  _where:_ src/view/unseen.js
- **nobody drawn behind their own seat (437)** · 342 seats with somebody passing, the high seat among them.  
  _check:_ world:nobody drawn behind their own seat (437)  
  _where:_ src/view/steady.js
- **north** · The north's uniques: 12, each on its dungeon and each rule as it says.  
  _check:_ data:the north's uniques, each its rule (M6.11c)  
  _where:_ src/sim/northunique.js
- **north** · The north's talk: 4 situations, 147 lines and exchanges.  
  _check:_ data:the north: its regions, places, styles, buildings, tips and talk (iq-m5-352)  
  _where:_ src/sim/northtalk.js
- **north** · The north's dungeons: 115 by grade as designed, each its setting, families, master, score and dressing; shut before rank C, Karrowdeep's halls behind the Long Dark; no epic puzzle on an ordinary floor.  
  _check:_ data:the north's dungeons held whole (M6.8)  
  _where:_ src/sim/northdungeons.js
- **off-hands from behind** · 481 off-hands drawn from behind; 272 shields drawn side-on; 246 keep their front, each by a stated reason.  
  _check:_ data:off-hands from behind: every shield, book, quiver and lute its own back, the rest a stated reason  
  _where:_ src/gfx/atlas-meta.js
- **onebody** · 252 monsters in motion (17136 frames), 0 come apart.  
  _check:_ data:a monster's body in one piece, in every frame (423)  
  _where:_ src/view/rig.js
- **opening** · The opening: a foe's beat 0.75 to 1.25 s, a hero's 0.2 to 0.50 s; 4 banter kinds, 156 lines (kept private).  
  _check:_ data:fights start realistically (iq-m5-327)  
  _where:_ src/sim/opening.js, src/sim/run.js openBeat, openFight
- **outskirts** · Round the towns: Fenwick withyfence 31, peatbank 4, peatstack 5; Ashby spoilheap 10, rails 2, f_orecart 2, slagheap 4, fallenframe 2. Past the scenes' edges: fen road 7, ash road 6.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **packs** · 9 callings in 4 kinds of kit, each drawn from the front and from behind either way, at most 56 fills a hero a frame.  
  _check:_ data:packs on the road: every calling, front and back  
  _where:_ src/view/travelkit.js
- **parties** · parties together: 84 master forms each with its own art; the parties' weight 0.55, 0.85, 1.02; a crowd's way 5 against 3  
  _check:_ data:parties together: every master drawn, the growth, the crowd's floors, the words (iq-m5-330b)  
  _where:_ src/sim/parties.js
- **patrols** · Patrols: 30% of rooms at Grade I to 50% at VIII, packs of 2 at most, 4 banter kinds.  
  _check:_ data:monsters on patrol (iq-m5-353)  
  _where:_ src/sim/patrol.js, src/sim/run.js enterFloor, foeAct
- **phoenix down** · the Ember never rolled, Brann's weapon only, moved home, made once; a lining one a hero; 94 lines of talk  
  _check:_ data:the phoenix's down: the lining, the Ember for Brann alone (iq-m5-353)
- **pieces drawn in their true order (iq-m5-341)** · The Quarter at rank D: 2431 pieces, 3769 shared columns, 0 out of order; The Quarter at rank B: 2835 pieces, 5761 shared columns, 0 out of order; The Quarter at rank S: 2825 pieces, 5849 shared columns, 0 out of order; greywater: 1448 pieces, 2575 shared columns, 0 out of order; saltmere: 3617 pieces, 5165 shared columns, 0 out of order.  
  _check:_ world:pieces drawn in their true order (iq-m5-341)  
  _where:_ src/view/steady.js
- **puzzles** · Floors built: 234; with puzzles 234; secret rooms 168; chasms 115; side wings 183.  
  _check:_ world:sprawling floors  
  _where:_ src/sim/sprawl.js
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **puzzles** · "lampscript:tally" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **puzzles** · "cagelift:ore" try trails off with "...": fine in speech, never in a label.  
  _check:_ data:dungeon puzzles  
  _where:_ src/sim/puzzles.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _check:_ data:the quest rework: givers, terms, choices, limits  
  _where:_ src/sim/questkinds.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _check:_ data:quest dungeons  
  _where:_ src/sim/arcs.js
- **quests** · Scenes with a closing: 96; the wall builds from 615 parts.  
  _check:_ data:scene closings, the quest log, the wall  
  _where:_ src/sim/scene.js
- **real winter snow, trees by the month (iq-m5-336k)** · Deepwinter's lawn: Vellmarch dry sd 15.3, 353 tones, 90% white, 1% grass; Heartland 74% white, 20% grass; drizzle mean 142 against 234.  
  _check:_ world:real winter snow, trees by the month (iq-m5-336k)  
  _where:_ src/view/snowlie.js
- **realm map** · The route line on its road: 1533 journeys (foot 605, coach+foot 571, boat+foot 115, boat+coach+foot+ship 26, coach 5, boat+coach+foot 204, boat+coach 1, boat+foot+ship 6), no loop, nothing off the roads, rivers and sea lanes.  
  _check:_ data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333)  
  _where:_ src/sim/roadline.js laidOnRoad
- **realm map** · the open country by the atlas's rows: 0 rings of standing stones on rises off the roads, 3 windmills on high ground clear of the farms, 3 wells dry by their farms, 7 peat stacks on dry hummocks.  
  _check:_ world:the realm map's open country by the atlas's rows: stones and mills on rises, wells and peat on dry ground (place7)  
  _where:_ tools/police/place7.mjs
- **realm map** · Crossings on the realm map: 12 bridge stone, 5 bridge timber, 2 ferry timber; 14 landings, 263 dungeons' pictures, 364 roads and streets walked (1057 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **RECENT (iq-m5-334z)** · Every kind recorded where it is answered or shown (16 kinds); the sheet two taps from the tab bar, on the Guild screen and the realm feed; the tips with their HOW.  
  _check:_ data:RECENT: every card and note recorded, two taps away, tips with HOW (iq-m5-334z)
- **rival layouts** · 80 halls built (40 guilds at two ranks): 50 laid out the other way about, every one crossed by the raiders to the hall and the stair, every door onto floor, each the same built twice and none like another.  
  _check:_ data:rival compounds laid out their own way (iq-m5-306)  
  _where:_ src/sim/hallgrid.js
- **rules** · 195 rule lines in CLAUDE.md, 215 ledger entries: 200 held by checks (8 with a gap noted), 0 by eye only, 17 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-461); add them at release: node tools/savecompat.mjs --make .  
  _check:_ data:the save corpus and migrations  
  _where:_ tools/savecorpus/
- **saves** · the saves kept safe: the cloud's two cards, a contract picked up whole, the local pair, the return to the app (412).  
  _check:_ data:the saves kept safe: the cloud's two cards, a contract picked up whole, the local pair, the return (412)  
  _where:_ tools/savesafe412.mjs
- **scenefix204** · Road events by how the Company travels, the coach in a scene, the fade and the closing card; words that fit the hand; "on the way" only on the way: checked.  
  _check:_ data:road scenes by the way of travel, words that fit the hand  
  _where:_ src/sim/events.js
- **scenes** · Watched whole: bout (236 pictures, 11 buttons), joust (225 pictures, 11 buttons), archery (155 pictures, 11 buttons), melee (271 pictures, 12 buttons); the interface kept through 5 broken frames.  
  _check:_ data:a watched scene drawn whole, its buttons kept (431)  
  _where:_ src/main.js
- **scenes** · Scene "jointsledge": a long bubble (57 letters): "Two guilds by my sledges. The wolves can count, they say."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene jointsledge)
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene toll)
- **scenes** · Scene "tourney": a long bubble (54 letters): "The Guild Tourney! The «G» against {foe}, for {round}!"  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene tourney)
- **scenes** · Scene "joust": a long bubble (56 letters): "The joust! {hero} for the «G», against {foe} of {guild}!"  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene joust)
- **scenes** · Scene "tourneymelee": a long bubble (55 letters): "The melee! {hero} of {hguild} against {foe} of {guild}!"  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene tourneymelee)
- **scenes** · Scene "passenger": a long bubble (56 letters): "There is a place up there the old folk will not go near."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene passenger)
- **scenes** · Story step "arc:main2" on the road has no scene.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js
- **scenes** · Story step "arc:main4" on the road has no scene.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js
- **scenes** · Story step "arc:main5" on the road has no scene.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js
- **scenes and portraits** · 416 busts painted (52 people, 8 expressions), with blinks, breaths, speech and both facings.  
  _check:_ data:scenes and portraits: the rig, the layouts, the tips  
  _where:_ src/view/bustrig.js
- **seats** · Seats in the registry: 64 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **sets look the part** · 53 full-set marks front and back, trims for every calling of each set's type, the mark only on a hero of its type, the call naming the set or SET COMPLETE!, tips and the page.  
  _check:_ data:sets look the part (iq-m5-305)  
  _where:_ tools/art/sets305.py
- **shade** · 1640 kinds of piece, each with its shadow.  
  _check:_ world:a shadow under everything that stands (458)
- **sheets** · 86 sheets and 8 scenes in the table. Taps from the tab bar today: 3: couriers, bestiary, deeds, fame, trophies, annals, tomes, houses, allies, tourney, waitroom, handbook, settings, changelog, banner, rival, commission, buildq, lodgings, curios, runcard, calendar, setshow, graid, beyond, climbmuster, fitpick; 2: charter, guildgroup, epic, ledger, treasury, household, notices, collections, recent, gate, raids, works, auction, build, room, vault, forge, ghero, muster, squad, night, stirsquad, bring, recruits, stash, relics, finder, company, site, place, group, feed, unending, warmuster, hunts, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 20 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sights** · 20 sights and 6 hamlets placed, drawn, tipped and talked of.  
  _check:_ data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309)  
  _where:_ src/sim/sights.js
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _check:_ data:numbers the user signed off  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 245 cast skills, each its own animation: the closest pair (c_renew, p_light) shares 73% of its shapes (fails at 75%).  
  _check:_ data:every skill its own animation  
  _where:_ src/view/spellbook.js
- **skill fx** · 271 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 0.97% of a dark view near white (r_ghost); 120 foe moves each drawn, warnings red and orange, theirs never gold.  
  _check:_ data:skill and foe effects  
  _where:_ src/view/spells.js
- **squad names** · 500 squad names in 45 groups, checked against 3367 names of the world and 24 words of the other guilds'.  
  _check:_ data:the squads' names: no clash, no repeat, plain grammar (433)  
  _where:_ src/sim/squadnames.js
- **stolen pieces** · Stolen pieces: every lead came (seed 4100: back, fence, back; seed 6100: back, fence, rival; seed 7300: back, fence, rival; robbed on a real road by Red Anvil); bought back from the fence by the Steward and by your hand; won back by an ambush, a raid, a pact; sold on when a guild fell; never two copies; the save keeps them.  
  _check:_ data:stolen pieces won back: a lead for each, the fence, the guild that holds it, never two copies, the save (413)  
  _where:_ src/sim/theft.js
- **stores** · Every picture store keeps the whole of a view past its room and lets the rest go; the rain laid in strips is the same rain.  
  _check:_ data:what is on the screen never let go for room, and the rain laid in strips (433)  
  _where:_ tools/police/stores433.mjs
- **swap** · Larger dungeons for five or six: 115 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _check:_ data:a Company of six: seats, founders  
  _where:_ src/sim/trip.js bigOf
- **talk bank moods** · 5091 bank lines read: every key a known mood or the situation's own; 418 written with a mood read as its nearest.  
  _check:_ data:talk bank moods the engine knows (iq-m5-307)  
  _where:_ src/sim/talkbank.js
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
- **talk everywhere** · 485 kinds of event in 33 families; every Company voice has fitting lines for 485, some for 0, none for 0.  
  _check:_ data:talk everywhere: every event kind has its row and its lines (iq-m5-307)  
  _where:_ src/sim/talkhook.js
- **talk inside dungeons** · 48 jokes that come back in a later dungeon, 696 conversations.  
  _check:_ data:talk inside dungeons whole  
  _where:_ src/sim/deeptalk.js
- **talk inside dungeons** · 2337 conversations on 426 topics, beside the 1571 dungeons had.  
  _check:_ data:talk inside dungeons whole  
  _where:_ src/sim/deeptalk.js
- **talk that belongs to a place** · 577 conversations in scenes on 122 topics, 469 of the same places in towns, on the road and at home on 99; 221 of one dungeon on 57.  
  _check:_ data:talk that belongs to a place (461)  
  _where:_ src/sim/placetalk.js
- **talk that is true** · 2578 conversations on 408 topics, 76% of them about life.  
  _check:_ data:talk that is true and about life  
  _where:_ src/view/lifetalk.js
- **talk that is true** · 47 lines that say how things stand, each tested as it is said and while it shows.  
  _check:_ data:talk that is true and about life  
  _where:_ src/sim/talktruth.js
- **talk147** · Parts cast over the library, cleric: Brann 2109, Wren 2460, Odrin 1992, Brynja 1848, Mirela 1671.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, knightRogue: Brann 2311, Wren 1523, Odrin 1586, Brynja 1670, Tamsin 1423, Corwin 1483.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, bardWarlock: Brann 2181, Wren 2025, Odrin 1077, Brynja 1944, Columba 1889, Ylva 958.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, clericRogue: Brann 2162, Wren 1522, Odrin 1613, Brynja 1893, Mirela 1684, Corwin 1494.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/banter.js
- **talk147** · A Company of five or six: 108 newcomer conversations (welcome 31, history 16, past 8, settling 27, friends 16, belong 10), 24 a cleric's (16 with the Paladin), 18 for five or six; views: 47 newcomer exchanges, 28 single lines, 12 group exchanges; muttering for rogue, warlock, bard, cleric.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/newtalk.js
- **talk326** · Friends' talk: 704 lines and 368 exchanges (351 drifting on past their answer, 53 left hanging) over 5 places and 13 voices; 21 running jokes between particular heroes (counts only).  
  _check:_ data:friends' talk whole  
  _where:_ src/sim/talklines/friends.js
- **tenants and tales (iq-m5-188)** · New tenants in 25% of 15780 resettlings worked out.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/tales.js
- **the atlas's pages** · 6287 sprites on the first page, 4216 on the second; each reads back from its own page.  
  _check:_ data:the atlas's pages: every sprite read back from its own page (G21)  
  _where:_ src/gfx/atlas-meta.js
- **the director and the clean screen (457)** · fights cut to and seen out, quiet places held, people picked, cards and pages let through, a touch ends it  
  _check:_ data:the director and the clean screen (457)  
  _where:_ src/view/director.js
- **the fancy skills on the chip (wishlist 1)** · On the chip: sparks 2.5x, rings and heat on the great casts, up to 12 warps a frame; Classic as before.  
  _check:_ data:the fancy skills on the chip: denser sparks, rings and heat (wishlist 1)  
  _where:_ src/view/quality.js, src/view/grandfx.js
- **the five ticks (iq-m5-265)** · 526 resettlings with new tenants: the news wrong about 29% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the forward camp lasts and grows** · 10 camps grown to the full, every piece placed.  
  _check:_ world:the forward camp grown, its pieces placed  
  _where:_ src/view/campmap.js
- **the grand vault** · a poor guild: 0 bars, reservecoffer 1, lockcage 1, chestpile 2, vaultarmour 2, vaultdoor 1, treasurestand 2; a middling guild: 12 bars, reservecoffer 2, lockcage 1, chestpile 2, hoardmound 3, vaultplinth 1, vaultrack 1, ingotstack 2, vaultdoor 1, treasurestand 2; a rich guild: 30 bars, reservecoffer 3, lockcage 1, chestpile 2, hoardmound 5, vaultarmour 2, vaultplinth 1, vaultrack 2, ingotstack 3, vaultdoor 1, treasurestand 2.  
  _check:_ world:the grand vault drawn by the coffers (iq-m5-342)  
  _where:_ src/view/vaultdress.js
- **the great beasts (iq-m5-277)** · 84 battlefields built (14 kinds in six countries): large, walkable, three ways in or more, with cover; every beast's fields laid four ways (at most 64% alike) with its own spoor  
  _check:_ world:the great beasts' battlefields (iq-m5-277)
- **the great beasts (iq-m5-277)** · 18 kinds in three tiers, each with art, homes, fields, moves drawn and a trophy; tips, page, deeds, the end game's mark and the talk in place  
  _check:_ data:the great beasts: kinds, tiers, art, tips (iq-m5-277)
- **the great hall's feast boards and benches drawn where they stand (414)** · feasttable3 look 5: 2 sections, 924 px, 0 moved, 0 doubled; feasttable3 look 1: 2 sections, 924 px, 0 moved, 0 doubled; feasttable5 look 5: 3 sections, 1472 px, 0 moved, 0 doubled; feasttable5 look 1: 3 sections, 1474 px, 0 moved, 0 doubled; feasttable8 look 5: 4 sections, 2275 px, 0 moved, 0 doubled; feasttable8 look 1: 4 sections, 2279 px, 0 moved, 0 doubled; feastbench3 look 5: 2 sections, 487 px, 0 moved, 0 doubled; feastbench3 look 1: 2 sections, 487 px, 0 moved, 0 doubled; feastbench5 look 5: 3 sections, 790 px, 0 moved, 0 doubled; feastbench5 look 1: 3 sections, 791 px, 0 moved, 0 doubled; feastbench8 look 5: 4 sections, 1237 px, 0 moved, 0 doubled; feastbench8 look 1: 4 sections, 1237 px, 0 moved, 0 doubled.  
  _check:_ world:the great hall's feast boards and benches drawn where they stand (414)  
  _where:_ src/view/steady.js
- **the great hall's hearth and high seat in clear sight (412)** · The great hall at rank E (condition 1): the hearth (grandhearth at 40, 40) 0% hidden; The great hall at rank E (condition 2): the hearth (grandhearth at 40, 40) 0% hidden; The great hall at rank E (condition 2): the high seat (masterchair at 56, 30) 0% hidden; The great hall at rank E (condition 3): the hearth (grandhearth at 40, 40) 0% hidden; The great hall at rank E (condition 3): the high seat (f_throne at 55, 30) 0% hidden; The great hall at rank D (condition 4): the hearth (grandhearth at 40, 40) 0% hidden; The great hall at rank D (condition 4): the high seat (f_throne at 55, 30) 0% hidden; The great hall at rank B (condition 5): the hearth (grandhearth at 40, 40) 0% hidden; The great hall at rank B (condition 5): the high seat (f_throne at 55, 30) 0% hidden; The great hall at rank S (condition 5): the hearth (grandhearth at 40, 40) 0% hidden; The great hall at rank S (condition 5): the high seat (f_throne at 55, 30) 0% hidden.  
  _check:_ world:the great hall's hearth and high seat in clear sight (412)  
  _where:_ src/view/hallrooms.js
- **the Guild Quarter grown tier by tier (iq-m5-336a)** · 12 rooms grow tier by tier on their own ground; the lodge sleeps on its loft.  
  _check:_ world:the Guild Quarter grown tier by tier, the lodge's loft (iq-m5-336a)  
  _where:_ src/sim/hallgrid.js
- **the Guild Quarter spread out (iq-m5-348)** · Seats against the roster: F t1/0: 8 beds, 34 seats (+6 high); F t5/3: 100 beds, 130 seats (+8 high); E t1/0: 8 beds, 34 seats (+8 high); E t1/0: 8 beds, 34 seats (+8 high); E t5/3: 100 beds, 130 seats (+8 high); D t1/0: 8 beds, 34 seats (+8 high); D t2/1: 52 beds, 94 seats (+8 high); D t5/3: 100 beds, 130 seats (+8 high); C t1/0: 8 beds, 34 seats (+10 high); C t3/2: 79 beds, 130 seats (+10 high); C t5/3: 100 beds, 130 seats (+10 high); B t1/0: 8 beds, 34 seats (+10 high); B t4/3: 100 beds, 130 seats (+10 high); B t5/3: 100 beds, 130 seats (+10 high); A t1/0: 8 beds, 34 seats (+10 high); A t5/3: 100 beds, 130 seats (+10 high); A t5/3: 100 beds, 130 seats (+10 high); S t1/0: 8 beds, 34 seats (+10 high); S t5/3: 100 beds, 130 seats (+10 high); S t5/3: 100 beds, 130 seats (+10 high).  
  _check:_ world:the Guild Quarter spread out, the great hall seating the roster (iq-m5-348)  
  _where:_ src/sim/hallgrid.js
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the lasting line clear of cards and buttons** · 24 screens drawn.  
  _check:_ data:the lasting line clear of cards and buttons (437)  
  _where:_ src/view/hud.js
- **the map's taps** · The Company's line pans on both cards; a press lights 90 pixels and paints none outside; 180 clouds with uneven undersides; 576 looks at the sky, none with three clouds in a line or two of a form together.  
  _check:_ data:the map's taps and clouds: the row pans, no box, no straight cut
- **the mass grammar** · 19 Quarter buildings shaped by their masses at tier V, every mass inside its footprint; homes keep the old box.  
  _check:_ data:the mass grammar: masses inside their footprints (iq-m5-306)  
  _where:_ src/world/masses.js
- **the mist lies in banks** · the marsh vapour: at most 177 banks on a phone, 2 alike the same way apart, 0.10 px and 0.001 of strength a frame.  
  _check:_ data:the mist lies in banks (iq-m5-424)  
  _where:_ src/view/mist.js
- **the mist lies in banks** · the thick fog: at most 177 banks on a phone, 2 alike the same way apart, 0.10 px and 0.001 of strength a frame.  
  _check:_ data:the mist lies in banks (iq-m5-424)  
  _where:_ src/view/mist.js
- **the mist lies in banks** · the fog above ground: at most 150 banks on a phone, 2 alike the same way apart, 0.11 px and 0.001 of strength a frame.  
  _check:_ data:the mist lies in banks (iq-m5-424)  
  _where:_ src/view/mist.js
- **the new places** · 14 places; 10 barges under the bar, 868 people over it, the longest wait and walk 35 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/liftbridge.js
- **the north lit (N9b)** · 10 northern figures lit from the upper left across their bodies.  
  _check:_ data:the north lit (N9b)  
  _where:_ tools/art/north9b.py
- **the north's sets I** · 12 northern sets: each power plays as its card says, each quest in its region, every piece drawn.  
  _check:_ data:the north's sets I: each power plays, each quest in its region, every piece drawn (G21)  
  _where:_ src/sim/setdata.js
- **the north's uniques and named epics** · 12 northern uniques each in its region on its base, their powers playing; 24 named epics, four a region, each its master's own; every piece drawn.  
  _check:_ data:the north's uniques and named epics: each held to its region and base, each new power played, each named epic its master's own, every piece drawn (G22)  
  _where:_ src/sim/uniquedata.js
- **the old painting** · 1200 buildings in seven places, every one through the range composer but the great cities' landmarks.  
  _check:_ world:every building on the range composer (BLD-RE)  
  _where:_ src/view/rangeart.js
- **the path's second step (iq-m5-319)** · The widest path's dungeon header is 181 units today; every form's held to 181.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/view/calling.js
- **the path's second step (iq-m5-319)** · 18 higher forms, each its own title, two skills, cast, icons and look front and back.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/sim/pathforms.js
- **the phoenix (iq-m5-337e)** · two forms, their moves, the Eyrie and its spoor, prizes, curios, trophies, deeds, tips, the page and the talk in place  
  _check:_ data:the phoenix: forms, moves, the Eyrie, prizes, deeds, tips (iq-m5-337e)
- **the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)** · 12 Quarters laid and looked over: runs, rugs and the trophy hall.  
  _check:_ world:the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)  
  _where:_ src/view/hallmap.js
- **the Quarter's lights** · Rank F: {"door":1,"lane":0,"square":0,"greens":0,"brazier":1,"founders":2}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank E: {"door":20,"lane":33,"square":0,"greens":0,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank D: {"door":25,"lane":33,"square":4,"greens":0,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank C: {"door":26,"lane":32,"square":4,"greens":5,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank A: {"door":44,"lane":26,"square":3,"greens":3,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the ranges** · 379 town buildings as ranges, each inside its footprint, no roof past 6.4 cells across, a door on every front.  
  _check:_ data:town buildings as ranges, never one great roof (R10b)  
  _where:_ src/view/rangeart.js
- **the roadmap ledger** · 417 lines, 29 designs covered.  
  _check:_ data:the roadmap ledger  
  _where:_ docs/roadmap-ledger.md
- **the rooflines** · 171 pairs of neighbouring homes, no two sharing a roofline.  
  _check:_ world:neighbouring homes never share a roofline (R10b)  
  _where:_ src/view/rangeart.js
- **the still frame on the chip (413)** · Pieces kept as their pictures go, the camera moves and the chip is lost: every frame as drawn whole. On the chip: 17 of 20 frames kept, 0 pixels off; 118 calls a frame against 235 drawn whole (Classic 86). A hall-sized scene (3600 fixed pieces, 30 moving): 606.2 calls a frame on the chip against 3642 drawn whole (Classic 564.6), about 33 boxes a patch, 0 pixels off.  
  _check:_ data:the still frame kept on the graphics chip, pixel for pixel (413)  
  _where:_ src/view/stillframe.js
- **the sweep: a scene's edge in its country** · the margin laid over the background's fill.  
  _check:_ static:the sweep: a scene's edge in its country  
  _where:_ src/view/world.js
- **the sweep: bosses and mobs in 3D** · 327 monster sprites on both pages read for their bands and fills.  
  _check:_ data:the sweep: bosses and mobs in 3D  
  _where:_ tools/police/sweep7.mjs
- **the sweep: names over a huddle** · 5 heroes a pace apart: every name clear of every bar and every other name.  
  _check:_ data:the sweep: names over a huddle  
  _where:_ src/view/world.js
- **the sweep: nobody inside furniture** · 3 towns and Quarters ticked a day, 16300 walkers looked at.  
  _check:_ world:the sweep: nobody inside furniture  
  _where:_ src/view/citymap.js
- **the sweep: tags over outsiders** · Other guilds' people and hired hands tagged, our own not; one tag for a few together; clear of names and bars.  
  _check:_ data:the sweep: tags over outsiders  
  _where:_ src/view/outtags.js
- **the treasure room** · The treasure room follows what it holds (more gold, more coin; a raid, less), the walkway is kept and the raid's map is unchanged.  
  _check:_ world:the treasure room filled by what it holds (iq-m5-311)  
  _where:_ src/view/vaultdress.js
- **the trophy hall** · Every trophy placed, the finest nearest the door, the chest only for what nothing can hold (the trophy hall holds 1000041 at tier 1, 1000060 at tier 2, 1000068 at tier 3, 1000086 at tier 4, 1000117 at tier 5).  
  _check:_ data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l)  
  _where:_ src/view/trophyplace.js
- **the trophy hall** · Trophies shown once each (37), the cases of smaller finds, the grand piece, each story told; the vault's talk in every voice.  
  _check:_ data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311)  
  _where:_ src/view/hallmap.js
- **the water lapping** · The realm map: 648 lap points on its rivers and lakes over the chunks looked at; 14 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **the White Downs** · Open lands lie clear on five realms; 14, 12, 14, 15, 13 in a hundred of them over two hours from anything.  
  _check:_ world:the new lands lie clear and full on every realm  
  _where:_ src/view/newland.js
- **the White Downs** · 5 places and 26 dungeons from rank E, a master each, one young guild at level 6.5.  
  _check:_ data:the White Downs: its places, masters, guild and pace  
  _where:_ src/sim/downs.js
- **tomes and deeds (iq-m5-312)** · TOMES AND DEEDS under COLLECTIONS, its row, its tips and its talk; no boon; a new guild's book names nothing unlearned and counts nothing left  
  _check:_ data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312)  
  _where:_ src/sim/tomebook.js
- **town life** · 2 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/perform.js
- **town life** · 2 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.0 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/perform.js
- **town life** · 2 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.0 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/perform.js
- **town life** · 2 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.3 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/perform.js
- **town life** · 2 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.3 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/perform.js
- **town life** · 2 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.3 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/perform.js
- **town life** · 2 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.3 s.  
  _check:_ data:the new places (iq-m5-426)  
  _where:_ src/view/perform.js
- **town life** · 249 performances for 246 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **trades of their own** · 72 shop builds (9 trades, 4 footprints, both door sides): each inside its footprint, its door to its own street, no two trades alike.  
  _check:_ data:trades of their own (iq-m5-403)  
  _where:_ src/view/rangeart.js
- **traps where the way must cross them (412)** · 128 floors: 384 traps, 49 of them fields across a hall; none a lone plate, every passage trap wall to wall.  
  _check:_ world:traps where the way must cross them, larger in larger rooms (412)  
  _where:_ src/sim/dungeon.js
- **types** · Five types: nine callings at home, eighteen paths placed once; every set's power for its whole type and no other; no old bonus lost; readings by seat the same size; migration 6 records types and cuts.  
  _check:_ data:the five types of hero, no old bonus lost (iq-m5-302)  
  _where:_ src/sim/types.js
- **ui** · The start page draws at the size the game laid; the frame meter has its own row.  
  _check:_ static:the start page draws at the size the game laid (start-screen-401)  
  _where:_ src/boot.js
- **ui** · The camp framed: 14 camps on 2 phones, every piece and person inside the space between the header and the foot at zoom 1.00 to 2.00, its middle in the middle, held still.  
  _check:_ data:the camp framed on the phones and held still (iq-m5-285)  
  _where:_ src/view/campframe.js
- **ui** · iq-m5-333: zoom in quarters, the belt tight, names over heads at a third in fights, the HEROES list, five feed lines, portraits from the gear, the wagon's file and the packs by length all read right.  
  _check:_ data:iq-m5-333: zoom in quarters, the belt, the names over heads, the HEROES list, the wagon's file, the feed's five lines, portraits from the gear (iq-m5-333)  
  _where:_ tools/police/ui333.mjs
- **ui** · The dungeon card reads its master whole: 261 names at four widths (3132 cases).  
  _check:_ data:the dungeon card reads its master whole (iq-m5-289)  
  _where:_ src/view/masterline.js
- **ui** · Tap areas: 2149 buttons grown on 400 random screens, none overlapping or off the screen.  
  _check:_ data:tap areas grown, never shared  
  _where:_ src/view/tapslop.js
- **ui** · The sweep's finds hold: the struck camp's card, the welcome card clear of the region names, the booth's boarded back, the camp's words by the hour.  
  _check:_ data:the visual sweep's finds hold (iq-m5-290)  
  _where:_ tools/police/sweep290.mjs
- **ui** · The speed box shows on every screen where game time runs (hallmap, realm, town, camp, bivouac, road, scene, run, war).  
  _check:_ static:the speed box wherever game time runs (iq-m5-290)  
  _where:_ src/view/hud.js
- **ui** · The kit refreshed: rope and antidotes packed by length with words, tips and icons; nine slots on the belt at most, the key only while held.  
  _check:_ data:the kit refreshed: rope, antidotes, nine slots, the key only while held (iq-m5-334t)  
  _where:_ tools/police/kit334t.mjs
- **ui** · INSTINCTS on the hero page, its tip plain: the calling's own moves, always used; skills learned, four carried.  
  _check:_ data:the hero page's INSTINCTS (iq-m5-289)  
  _where:_ src/view/hud.js
- **ui** · The quest book is one tap from the Company's card everywhere, the Guild screen and HEROES (2 taps from the tab bar).  
  _check:_ data:the quest book one tap from where you look (iq-m5-289)  
  _where:_ src/view/sheets.js
- **ui** · Numbers tinted whole: ranges, codes and wrapping checked; 180 affix ranges tinted whole.  
  _check:_ data:numbers and ranges one colour, whole  
  _where:_ src/gfx/legible.js
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **waits** · What waits: 14 kinds (haul on company, offer on company, lend on map, raise on hall, reforge on hall, request on guild, finder on heroes, urgent on guild, path on heroes, form on heroes, rift on map, stir on map, season on guild, pact on guild); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **wandering streets** · 52 of 64 towns with wandering main streets, their whole width every row, no service lost and their homes kept.  
  _check:_ data:wandering main streets (iq-m5-403)  
  _where:_ src/view/citymap.js
- **war field** · Fields: broken+road+village, broken+ford+road, village+broken+road, broken+road, village+ford+road.  
  _check:_ world:the Ashfall War's field (AW1)  
  _where:_ src/sim/war.js, src/sim/wartac.js, src/sim/warfield.js
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 348989 pixels fell, 0 inside; 130400 puddles, 0 inside.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.26 px a frame panning, puddles 0.00.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **while you were gone (457)** · 4 moments of five, 64 seconds, each ending as it ended, nothing of the guild changed  
  _check:_ data:while you were gone (457)  
  _where:_ src/view/gonereel.js
- **words that can be read** · 863 readings of the start page's lines: all stand clear of what is behind them.  
  _check:_ data:the start page's lines stand clear of its pictures (441)  
  _where:_ src/view/startpage.js
- **words that can be read** · 992 written lines read; 7 dark inks, none with a dark shadow.  
  _check:_ static:no dark shadow under dark letters (441)  
  _where:_ src/gfx/font.js
- **words that fit the speaker's place in a fight** · 1054 pools of a fight's words, 34 lines that call people in, asked 28458 times over every calling.  
  _check:_ data:words that fit the speaker's place in a fight (441)  
  _where:_ src/sim/fightplace.js
- **world** · the open world's placement: 54 road scenes and 42 battlefields break no atlas row; 16 war fields with nothing standing on another.  
  _check:_ world:the open world's placement: road scenes and battlefields by the open-world atlas's rows, nothing on another in the war field (place6)  
  _where:_ tools/police/place6.mjs
- **world** · the grand camp's placement: 1 night camps, 7 pieces: no atlas row broken, none on another, none on a doorway or cutting the room.  
  _check:_ world:the grand camp's placement: each night's camp by the open-world atlas's camp rows, none on another, no doorway or room cut (place10)  
  _where:_ tools/police/place10.mjs
- **world** · 258 vaults with their chest, each in place of a heap of gold.  
  _check:_ world:the vault's chest in its vault, in place of a heap of its gold  
  _where:_ src/sim/dungeon.js
- **world** · 793 older journeys compared with the build before the band: every one unchanged (hours, fares and legs).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northhours.mjs
- **world** · Cragfoot: 20 buildings (inn, tradepost, stables, shrine, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Fernhythe: 18 buildings (inn, tradepost, shrine, apothecary, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Larkspire: 60 buildings, 8 giant trees, 4 tree-halls, 19 walkway spans, 40 lantern posts, 1 falls.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · 30 new models in four facings: stormhut 2.24 people; shieling 1.60 people; ropebridge 0.96 people; chainpath 1.44 people; bellframe 1.76 people; minepillar 5.76 people; lampniche 1.32 people; oreboat 0.57 people; bellows 2.60 people; treehall 4.16 people; walkway 2.48 people; lanternpost 1.95 people; cairn 0.86 people; gianttree 30.48 people.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northmodels.mjs
- **world** · Highmoor (capital): a great city 352 cells across, 540 buildings in its quarters (craft 61, mid 202, merchant 78, noble 75, old 7, poor 76, suburb 14); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 14 suburban houses.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 232 cells across, 239 buildings in its quarters (sailor 34, noble 36, mid 66, merchant 24, poor 63); squares: market; landmarks: shipyard, lighthouse.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 212 cells across, 210 buildings in its quarters (craft 9, miner 57, mid 91, poor 44); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Checked 90 road scenes (12% of the ground taken), 12 dungeon floors (10% of the ground taken), 12 halls (18% of the ground taken), 8 towns (17% of the ground taken).  
  _check:_ world:places as built  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 32 lasting places.  
  _check:_ world:places as built  
  _where:_ view/citymap.js STREETW
- **world** · Highmoor: the river runs south of the old town on the realm map, as in the town (82 from its middle).  
  _check:_ world:places as built  
  _where:_ view/realmmap.js oldTownAt
- **world** · Greywater: the Grey runs along the town's south edge on the realm map as in the town (54 from its middle), under 1 bridge.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · Cinderhold: the Sallow runs down through the town east of its square on the realm map as in the town, under 3 bridges.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · Reedmarsh: a town on stilts over the fen, the Sallow through it on the map.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Coldwater: the Grey runs along the town's south edge on the realm map as in the town (32 from its middle), under 1 bridge.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · Sallowbar: the Sallow runs down through the town east of its square on the realm map as in the town, under 1 bridges.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · The Halfspan: the Sallow runs along the town's south edge on the realm map as in the town (50 from its middle), under 1 bridge.  
  _check:_ world:places as built  
  _where:_ view/realmmap.js townOnMap
- **world** · The realm's roads cross its rivers at 6 places, every one out in the country, clear of the towns' own bridges.  
  _check:_ world:places as built  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 2 buildings and 5 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 5 buildings and 11 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · 52 edges of 13 maps painted on past with no seam; underground, no floor alone in the rock past an edge (5676 squares run on).  
  _check:_ world:the ground past the edge of a map with no seam  
  _where:_ src/view/ground.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 13 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its south side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 3 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 5 places built with every building heroes use; 19 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _check:_ world:places grow  
  _where:_ src/world/grow.js
- **world** · Grandeur: the capital 352 cells across with 540 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
- **world** · 378 wall_lo, 1702 paling, 5493 hedge, 890 fence, 837 brickwall, 106 whitewall, 1040 driftwood, 979 tarboards, 550 drystone, 1212 logs, 653 palisade, 932 wattle; 1064 gates; 4764 cells of city wall, 222 cracked or mended.  
  _check:_ world:yards and city walls by country, gates only where there is a way (world growth 6)  
  _where:_ src/view/bounds.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 137878 drop pixels drawn, none over a room's inside.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/weather.js
- **world** · 9 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/citymap.js lodgeFor
- **world** · towns' placement: 4 towns (the rules counted in 4), 15322 standing pieces, 1674 seats: none on another, no seat facing a thing's side; rule breaks 370 -> 181 with the nearby search, 11 pieces lost of 28037. Still breaking, with no clean spot near: f_woodpile (anchor) 59, trestleboard (anchor) 28, f_hearth (clearance) 25, weaponrack (anchor) 14, woodstack (anchor) 8, f_rack (anchor) 6.  
  _check:_ world:towns' placement: nothing on another, no seat facing a thing, each piece on the nearest spot its rule allows (place4)  
  _where:_ tools/police/place4.mjs
- **world** · Greywater: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Greywater: no room for a town grown prosperous (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Highmoor: no room for a town grown prosperous (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a town grown prosperous (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _check:_ world:works, repair, seasons  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 45 columns and anvils across 6 floors.  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/catalogue.js
- **world** · 10 countries' own grounds painted; the straightest 1.04 times the step between its cells' lines.  
  _check:_ world:the open country's own grounds, never cut along a cell (world growth 2)  
  _where:_ src/view/openland.js
- **world** · 1404 homes: 96 cruck, 191 catslide, 64 wealden, 29 byre, 38 villa, 14 court, 115 hovel, 25 turfhut, 113 shack, 56 turret, 18 netloft, 21 boatshed, 41 collier, 20 skali, 39 loft, 45 reedcot.  
  _check:_ world:homes by country and by means, each on a plot that suits it (world growth 4)  
  _where:_ src/view/homeart.js
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 93 (repeats -7); Cinderhold (mining) 94 (repeats -6); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 ().  
  _check:_ world:the World Builder's bar for every town  
  _where:_ tools/police/towns86.mjs
- **world** · Standing dressing by the room's kind (iq-m5-209): 132 floors, 1770 rooms, 0.49 standing pieces a room (6.6 a floor), 70% of rooms bare; 3.9 ms a floor (worst 14), 38 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · the hall's placement: 187 rooms, 3705 standing pieces, 547 seats: none on another, no room cut in two, no seat facing the side of a thing.  
  _check:_ world:the hall's placement: nothing on another, no room cut, no seat facing a thing (place3)  
  _where:_ tools/police/place3.mjs
- **world** · No border of the new land runs straight (the straightest stretch 113 px).  
  _check:_ world:the new lands: no border straight, nothing old under the cloud  
  _where:_ src/view/newland.js
- **world** · 32 open-air dungeons' country painted on past their walls (tiles of 320).  
  _check:_ world:the open country round a dungeon under the sky (447)  
  _where:_ src/view/settinglook.js
- **world** · places' own looks: 32 lasting places in 10 styles, every set of looks its own; 37 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-269)
- **world** · 12 stones over 119 dungeons; 11 mosaics and 18 secret rooms on the floors read.  
  _check:_ world:a dungeon's floor in its own stone, hiding what is hidden (world growth 1)  
  _where:_ src/view/paving.js
- **world** · 174 doorways on 16 floors: 68 leaves, 25 raised, 16 broken, 65 bare.  
  _check:_ world:a dungeon's doorways, its chest and its traps as they were left (world growth 3)  
  _where:_ src/view/dundoors.js
- **world** · 15 natural grounds; 64 breaches on 24 built floors (0 with none).  
  _check:_ world:the natural floors, and walls broken where they may be (world growth 5)  
  _where:_ src/view/cavefloor.js
- **world** · Realm scale: 11 riverboat runs, 14 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _check:_ world:realm map scale  
  _where:_ src/world/rules.js
- **world** · Dungeon dressing (view only): 30 floors, 90 flat pieces and 8.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · dungeon placement: 52 floors, 707 rooms, 4007 standing pieces: none on another, none on a doorway, no room cut in two, every wall piece against its wall.  
  _check:_ world:dungeon placement: nothing on another, on a doorway or cutting a room (place2)  
  _where:_ tools/police/place2.mjs
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40, famtable 0.42, feasttable2 0.40, feasttable5 0.40, feasttable8 0.40, hightable3 0.42, hightable8 0.42 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · camps' placement: 24 camps, 288 standing pieces, 102 seats, 146 dressing pieces: no atlas row broken, none on another, no seat facing a thing's side.  
  _check:_ world:camps' placement: every camp and its dressing by the open-world atlas's rows, none on another, no seat facing a thing (place5)  
  _where:_ tools/police/place5.mjs
- **world** · Sitters on their seats: 596 spots on 64 kinds of seat in every facing, the hips on the seat at its height, drawn over a seat with no back from either side, behind only a backrest.  
  _check:_ world:sitters on their seats, every seat and facing (iq-m5-285)  
  _where:_ src/world/seats.js
- **world** · The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.  
  _check:_ static:the realm map fills when zoomed out  
  _where:_ src/view/realmmap.js
- **world** · Sleepers in their beds: 16 beds (f_bunk, f_cot, f_massage, f_bedroll) in every facing, the head on the pillow, the body and blanket inside the bed, drawn after its base.  
  _check:_ world:sleepers in their beds, every bed and facing (iq-m5-285)  
  _where:_ src/view/bedlay.js
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js

## Proposals (the advisor)

- **realm map** · The landing at g_dh0 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh1 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh2 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js
- **realm map** · The landing at g_dh3 has no road to it: travellers would step off the riverboat into the fields.  
  _check:_ world:realm map crossings and placement  
  _where:_ src/sim/world.js

## Timings

**The slowest ten:** world:the new country (iq-m5-187) 387.2 s; world:the realm map's open country filled (iq-m5-195) 120.1 s; world:the treasure room filled by what it holds (iq-m5-311) 86.8 s; data:the Treasury 74.3 s; data:the start page's lines stand clear of its pictures (441) 69.1 s; data:the cloud never asks needlessly (iq-m5-289) 68.6 s; world:places as built 65.8 s; data:language: talk for every new feature 65.5 s; data:calmer numbers in a played fight (iq-m5-287) 63.8 s; static:every file parses 60.5 s.

**Over budget (13):** data:language: talk for every new feature 65.5 s of 30 s; data:a monster's body in one piece, in every frame (423) 48.9 s of 30 s; data:the cloud never asks needlessly (iq-m5-289) 68.6 s of 30 s; static:code: no undefined names 47.4 s of 15 s; static:every file parses 60.5 s of 30 s; data:the Treasury 74.3 s of 30 s; world:places as built 65.8 s of 60 s; world:the realm map's open country filled (iq-m5-195) 120.1 s of 60 s; world:the new country (iq-m5-187) 387.2 s of 300 s; data:calmer numbers in a played fight (iq-m5-287) 63.8 s of 30 s; data:wandering main streets (iq-m5-403) 45.8 s of 30 s; world:the treasure room filled by what it holds (iq-m5-311) 86.8 s of 60 s; data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l) 36.8 s of 30 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.0 | 15 | 4 |
| static:language: the source's words | 1.9 | 15 | 0 |
| data:language: every table and tip | 4.6 | 30 | 2 |
| data:language: talk for every new feature | 65.5 | 30 | 1 |
| data:numbers the user signed off | 0.0 | 30 | 1 |
| static:time waits for decisions | 0.0 | 15 | 0 |
| static:the realm map's crowd budget | 0.0 | 15 | 0 |
| static:a native app's feel | 0.0 | 15 | 0 |
| static:no model identifiers | 0.3 | 15 | 0 |
| static:the table of sheets and their reach | 0.5 | 15 | 1 |
| data:pictures gone blank healed, a light not cut by its bands (iq-m5-418) | 0.1 | 30 | 0 |
| data:no hard edge in the light (iq-m5-424) | 0.1 | 30 | 1 |
| data:the mist lies in banks (iq-m5-424) | unchanged | 30 | 3 |
| world:large dungeons truly large (438) | 3.3 | 60 | 0 |
| data:a crowded dungeon page: every button a thumb's size, clear of the foot (438) | 13.7 | 30 | 1 |
| data:the lasting line clear of cards and buttons (437) | 4.2 | 30 | 1 |
| data:orders for the night drawn | 1.9 | 30 | 0 |
| world:a raid fought in the living hall | unchanged | 60 | 1 |
| data:watched fights left and come back to | 0.0 | 30 | 0 |
| data:a raid's numbers and ground (iq-m5-425) | 4.6 | 30 | 2 |
| data:a watched scene drawn whole, its buttons kept (431) | 26.3 | 90 | 1 |
| data:the new places (iq-m5-426) | 13.2 | 30 | 9 |
| data:a lost dungeon costs renown (430) | 0.1 | 30 | 0 |
| data:the map's taps and clouds: the row pans, no box, no straight cut | 6.0 | 30 | 1 |
| world:another guild's hall lived in while it is raided | 25.7 | 60 | 1 |
| world:the forward camp grown, its pieces placed | 3.1 | 60 | 1 |
| data:walking figures never lose their legs (iq-m5-407) | 3.1 | 30 | 1 |
| data:a monster's body in one piece, in every frame (423) | 48.9 | 30 | 1 |
| data:a glowing outline lines up with its piece (iq-m5-408) | 6.4 | 30 | 1 |
| data:the still frame kept on the graphics chip, pixel for pixel (413) | unchanged | 30 | 1 |
| data:what is on the screen never let go for room, and the rain laid in strips (433) | 0.0 | 30 | 1 |
| static:the drawing lint: no canvas made each frame, no pixel at a time in a loop (iq-m5-405) | 1.3 | 15 | 1 |
| static:every scene's frame budget checked before a deploy (iq-m5-405) | 0.0 | 15 | 0 |
| static:the UI guards wired | 0.0 | 15 | 0 |
| data:tap areas grown, never shared | 0.1 | 30 | 1 |
| data:one number formatter | 0.0 | 30 | 1 |
| static:numbers grouped by the formatter | 0.2 | 15 | 0 |
| data:the cloud never asks needlessly (iq-m5-289) | 68.6 | 30 | 0 |
| data:the saves kept safe: the cloud's two cards, a contract picked up whole, the local pair, the return (412) | 4.8 | 30 | 1 |
| data:the changelog | 0.0 | 30 | 0 |
| data:GPU drawing by default | 0.0 | 30 | 0 |
| data:every place and effect has a sound | 0.3 | 30 | 0 |
| static:the sound settings and the Sound page | 0.0 | 15 | 0 |
| data:numbers and ranges one colour, whole | 0.0 | 30 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 15 | 0 |
| data:scenes and portraits: the rig, the layouts, the tips | 3.2 | 30 | 1 |
| static:scenes and portraits: drawn where they belong | 0.0 | 15 | 0 |
| static:language: no dead ends | 0.2 | 15 | 1 |
| data:what waits for you | 4.0 | 30 | 1 |
| static:text rules | 1.0 | 15 | 67 |
| static:code hidden by a line comment | 1.2 | 15 | 0 |
| static:code: no undefined names | 47.4 | 15 | 0 |
| static:deploy checks play one guild | 0.1 | 15 | 0 |
| static:art references | 2.8 | 15 | 2 |
| static:offline shell and version | 0.0 | 15 | 0 |
| static:every file parses | 60.5 | 30 | 0 |
| static:handoff code map | 0.6 | 15 | 193 |
| data:events and scenes | 0.5 | 30 | 27 |
| data:tooltips | 0.7 | 30 | 266 |
| data:how and the handbook | 0.1 | 30 | 216 |
| static:tooltip keys | 0.1 | 15 | 0 |
| data:services, camps, couriers | 0.7 | 30 | 0 |
| data:household and pack | unchanged | 30 | 0 |
| data:gear and care | 0.0 | 30 | 0 |
| data:worn gear fit to fight | 0.0 | 30 | 0 |
| data:skill and foe effects | 9.8 | 30 | 1 |
| data:grander casts (iq-m5-308) | 0.0 | 30 | 1 |
| data:every skill its own animation | 6.2 | 30 | 1 |
| data:heroes and fights (iq-m5-137) | 0.9 | 30 | 1 |
| data:the rig and scale | 0.0 | 30 | 0 |
| data:the callings | 0.0 | 30 | 0 |
| data:places, curios, signatures | 0.0 | 30 | 1 |
| data:story arcs | 0.0 | 30 | 0 |
| data:skills | 0.0 | 30 | 0 |
| data:monsters | 0.0 | 30 | 0 |
| data:world and roads | 0.7 | 30 | 0 |
| data:heroes, people and gear (iq-m5-082) | 0.0 | 30 | 1 |
| data:armour by type (iq-m5-242) | 0.0 | 30 | 1 |
| data:true backs (iq-m5-195) | 1.6 | 30 | 1 |
| data:monster backs (iq-m5-209) | 2.5 | 30 | 1 |
| data:how a curio is found, on its page | 0.1 | 30 | 1 |
| data:gear G1: bases, the card, the haul | 28.4 | 30 | 6 |
| data:gear G2: affixes, bosses, traits, the Steward | 0.4 | 30 | 5 |
| data:gear G3: powers, the Roll, the art | 0.3 | 30 | 7 |
| data:item sets: six sets, bonuses, tips, art | 0.2 | 30 | 70 |
| static:every gear name its own (iq-m5-302) | unchanged | 15 | 1 |
| data:the Armoury Plan, the south: powers played, art, tips, names (iq-m5-353) | 0.5 | 30 | 0 |
| data:the name is the look (iq-m5-304) | 0.0 | 30 | 1 |
| data:sets look the part (iq-m5-305) | 0.0 | 30 | 1 |
| data:the five types of hero, no old bonus lost (iq-m5-302) | 0.2 | 30 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | 0.0 | 30 | 0 |
| data:item sets: their talk | 0.0 | 30 | 1 |
| data:Brynja, her name and voice | 0.5 | 30 | 1 |
| data:talk by mood | unchanged | 30 | 1 |
| world:signature buildings | 9.8 | 60 | 0 |
| data:the Treasury | 74.3 | 30 | 0 |
| data:relics | 0.0 | 30 | 0 |
| data:places' scenes and legends | 3.5 | 30 | 3 |
| world:the scenes' maps | 0.1 | 60 | 0 |
| data:places, the second batch | 0.0 | 30 | 0 |
| world:the second batch's buildings | 9.1 | 60 | 0 |
| data:places, the third batch | 0.9 | 30 | 0 |
| world:the third batch's buildings | 0.3 | 60 | 0 |
| data:the sites' masters | unchanged | 30 | 79 |
| data:the new monster families | 0.0 | 30 | 1 |
| data:the epic quests' foes and puzzles | 0.1 | 30 | 1 |
| data:the unlock ladder | 0.0 | 30 | 0 |
| data:dungeon puzzles | 0.0 | 30 | 4 |
| world:sprawling floors | 6.4 | 60 | 1 |
| data:life steal, seen | 0.1 | 30 | 1 |
| data:a fuller world: roads, dungeons, families | 9.2 | 30 | 1 |
| static:the guild's name in the source | 0.4 | 15 | 1 |
| data:the guild's name and banner | 0.7 | 30 | 1 |
| data:the quest rework: givers, terms, choices, limits | 0.0 | 30 | 1 |
| data:scene closings, the quest log, the wall | 0.0 | 30 | 1 |
| data:quest dungeons | 0.0 | 30 | 1 |
| data:the hall's rooms: armoury, wall pieces | 0.0 | 30 | 1 |
| data:folding screens along their row (424) | 1.9 | 30 | 0 |
| data:town life: performances and poses | 0.0 | 30 | 1 |
| world:the atlas's placement rules, every row read (place1) | unchanged | 60 | 0 |
| world:dungeon placement: nothing on another, on a doorway or cutting a room (place2) | 2.1 | 60 | 1 |
| world:the hall's placement: nothing on another, no room cut, no seat facing a thing (place3) | 5.6 | 60 | 1 |
| world:towns' placement: nothing on another, no seat facing a thing, each piece on the nearest spot its rule allows (place4) | 17.8 | 60 | 1 |
| world:camps' placement: every camp and its dressing by the open-world atlas's rows, none on another, no seat facing a thing (place5) | 0.6 | 60 | 1 |
| world:the open world's placement: road scenes and battlefields by the open-world atlas's rows, nothing on another in the war field (place6) | unchanged | 60 | 1 |
| world:the realm map's open country by the atlas's rows: stones and mills on rises, wells and peat on dry ground (place7) | 4.6 | 60 | 1 |
| world:the grand camp's placement: each night's camp by the open-world atlas's camp rows, none on another, no doorway or room cut (place10) | unchanged | 60 | 1 |
| world:furniture that spans cells | 11.6 | 60 | 1 |
| world:dungeon pieces whole | 5.4 | 60 | 1 |
| world:traps where the way must cross them, larger in larger rooms (412) | unchanged | 60 | 1 |
| data:the fancy skills on the chip: denser sparks, rings and heat (wishlist 1) | 0.0 | 30 | 1 |
| data:frame pacing at 60, 90 and 120 Hz: SMOOTH 60, the default 30 (412) | 0.0 | 30 | 1 |
| world:the sweep: nobody inside furniture | 14.3 | 60 | 1 |
| data:the sweep: bosses and mobs in 3D | 1.6 | 30 | 1 |
| data:the sweep: names over a huddle | 0.0 | 30 | 1 |
| data:the sweep: tags over outsiders | 0.0 | 30 | 1 |
| data:the north lit (N9b) | 1.3 | 30 | 1 |
| static:the sweep: a scene's edge in its country | 0.0 | 15 | 1 |
| data:the war field drawn whole | 0.2 | 30 | 0 |
| data:seats: spots and facing | 0.0 | 30 | 1 |
| data:the dungeon's card in plain words (iq-m5-330c) | 0.0 | 30 | 1 |
| static:both clocks, the same gates and pace (iq-m5-330c) | 0.0 | 15 | 1 |
| data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330) | 0.0 | 30 | 1 |
| data:parties together: every master drawn, the growth, the crowd's floors, the words (iq-m5-330b) | 0.3 | 30 | 1 |
| data:the Heat dial and commissions (iq-m5-203) | 0.0 | 30 | 1 |
| data:boss mechanics by grade (iq-m5-226) | 0.0 | 30 | 1 |
| data:the great beasts: kinds, tiers, art, tips (iq-m5-277) | 0.0 | 30 | 1 |
| data:the phoenix's down: the lining, the Ember for Brann alone (iq-m5-353) | 0.0 | 30 | 1 |
| data:gems never lost: moved to the new piece, out before a piece leaves (iq-m5-353) | unchanged | 30 | 0 |
| data:the phoenix: forms, moves, the Eyrie, prizes, deeds, tips (iq-m5-337e) | 0.0 | 30 | 1 |
| world:the great beasts' battlefields (iq-m5-277) | 1.2 | 60 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | 0.0 | 30 | 1 |
| data:the five ticks (iq-m5-265) | 0.1 | 30 | 2 |
| world:each place's own looks (iq-m5-269) | 1.4 | 60 | 1 |
| world:catalogue and art | 1.4 | 60 | 0 |
| world:scale against a person | 19.3 | 60 | 26 |
| world:every piece against a hero (iq-m5-403) | 2.9 | 60 | 0 |
| world:tables at the belt (iq-m5-195) | 1.2 | 60 | 2 |
| world:dungeon dressing, view only (iq-m5-195) | 1.8 | 60 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 5.8 | 60 | 4 |
| world:places as built | 65.8 | 60 | 52 |
| world:works, repair, seasons | 16.3 | 60 | 8 |
| world:realm map scale | 0.0 | 60 | 1 |
| world:realm map crossings and placement | 1.8 | 60 | 5 |
| world:scene crossings and the water | 2.8 | 60 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | 0.0 | 30 | 0 |
| world:realm map seasons, night and scatter | 0.0 | 60 | 1 |
| world:the realm map's open country filled (iq-m5-195) | 120.1 | 60 | 1 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 1.1 | 60 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | 0.0 | 30 | 0 |
| world:Cinderhold's industry (iq-m5-145) | 1.7 | 60 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | 0.0 | 30 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | 1.3 | 30 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | 0.3 | 30 | 1 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | 3.1 | 30 | 0 |
| world:places grow | 25.2 | 60 | 5 |
| world:offers kept, rain outside, lodging | 17.0 | 60 | 3 |
| world:gathering places bigger | 5.9 | 60 | 1 |
| data:the keeper's card in person only | 5.5 | 30 | 1 |
| world:the World Builder's bar for every town | 8.2 | 60 | 1 |
| world:weather: steady, indoors, seasons | 9.0 | 60 | 3 |
| data:Hollow Rifts: numbers, tips, talk, the Charter, art (M6.5) | 0.0 | 30 | 0 |
| data:Red Rifts: one in ten from Grade IV, the Company only, three tries, its floors and their pay (447) | 4.5 | 30 | 0 |
| data:the mythic grades IX and X (M6.5) | 0.0 | 30 | 0 |
| data:hero stats: calling, level, gear, drilling; the checks only (M6.6) | 0.0 | 30 | 0 |
| data:the turning year: seasons, the feast calendar, themed seasons (M6.4) | 0.0 | 30 | 0 |
| data:guilds together: ranks, tips, talk, sheets (iq-m5-291) | 0.0 | 30 | 0 |
| data:town works that matter: works by country, plaques, finishing touches (iq-m5-341) | 0.0 | 30 | 0 |
| world:town works that matter: towns laid out with the guild's works (iq-m5-341) | 4.8 | 60 | 0 |
| data:renown made visible: tips, shell, wall pieces, talk (iq-m5-345) | 0.0 | 30 | 0 |
| data:the fight's meter: tips, shell, the top ten from four parties (the owner, 14 Dec) | 0.0 | 30 | 0 |
| data:the forge from a hero: what helps, best first, and it gives what it says (442) | 0.4 | 30 | 0 |
| data:three designs before you pay: the same till the month turns, and made as drawn (442) | 0.0 | 30 | 0 |
| data:a reforge keeps the old bonus or the new, never without asking (442) | 0.0 | 30 | 0 |
| data:work ordered for a hero who is away waits for them (442) | 0.0 | 30 | 0 |
| data:the forge's hero picker: everyone once, squad by squad, found by name (442) | 0.1 | 30 | 0 |
| data:other guilds' calls: one waiting room, the CALLS switch (iq-m5-337a) | 0.0 | 30 | 0 |
| data:ally calls: any squad can answer, the card offers them (411) | 0.0 | 30 | 0 |
| data:the Cult and the squads: SEND HELP and a squad for the urgent notice on the board (412) | 0.0 | 30 | 0 |
| data:the forge raised from its own sheet: THE FORGE tab, its tier and RAISE (412) | 0.0 | 30 | 0 |
| data:more with other guilds: asks, the tourney, raiders in force (iq-m5-344) | 0.0 | 30 | 0 |
| data:the staff house, the favour's sash, the hoard's lid, watching the tourney (iq-m5-349) | 0.0 | 30 | 0 |
| world:the staff house at every rank (iq-m5-349) | 7.1 | 60 | 0 |
| data:the Guild Tourney: the purse and what decides a bout, told (iq-m5-403) | 0.0 | 30 | 0 |
| data:the Guild Tourney: the band, the queue and the live bout shown (iq-m5-404) | 0.0 | 30 | 0 |
| data:the Guild Tourney: its ground, its beast and the joust set out (iq-m5-404, 15 Dec) | 0.4 | 30 | 0 |
| world:the tourney ground's barrier kept, its crowd alive and off the sand (iq-m5-404, 15 Dec) | 0.9 | 60 | 0 |
| world:the vault's chest in its vault, in place of a heap of its gold | unchanged | 60 | 1 |
| world:the vault key earned: in its own chamber, its keeper over it, the vault always reached (DUNGEON_GEN 3) | unchanged | 60 | 0 |
| data:raiding rival halls (iq-m5-276) | unchanged | 30 | 0 |
| data:the raiders' road and the raid watched (iq-m5-197) | 0.2 | 30 | 0 |
| world:a dungeon's floor in its own stone, hiding what is hidden (world growth 1) | 2.4 | 60 | 1 |
| world:the natural floors, and walls broken where they may be (world growth 5) | 2.7 | 60 | 1 |
| world:yards and city walls by country, gates only where there is a way (world growth 6) | 17.6 | 60 | 1 |
| world:homes by country and by means, each on a plot that suits it (world growth 4) | 10.4 | 60 | 1 |
| world:a dungeon's doorways, its chest and its traps as they were left (world growth 3) | 2.9 | 60 | 1 |
| world:the open country's own grounds, never cut along a cell (world growth 2) | 16.2 | 60 | 1 |
| world:trees that grow where they stand, no two neighbours alike (462) | 0.2 | 60 | 0 |
| world:ground overlays never cut to their cell (GROUND-NOCUT, the art pass of 11 Dec) | 1.3 | 60 | 0 |
| world:a plot for every climbing guild at the Foot (FOOT-PLOTS, the art pass of 11 Dec) | 0.3 | 60 | 0 |
| world:the new country (iq-m5-187) | 387.2 | 300 | 5 |
| data:stress, nerve and earned traits (iq-m5-190) | 0.0 | 30 | 0 |
| data:tenants and tales (iq-m5-188) | 0.5 | 30 | 2 |
| world:the ground past the edge of a map with no seam | 40.2 | 60 | 1 |
| world:the open country round a dungeon under the sky (447) | 4.6 | 60 | 1 |
| data:the squads' names: no clash, no repeat, plain grammar (433) | 0.3 | 30 | 1 |
| data:a Company of six: seats, founders | 1.2 | 30 | 1 |
| data:time away's worth and words | 0.1 | 30 | 0 |
| static:time away settled unseen | 0.0 | 15 | 0 |
| data:the Company's camp: library, area, words | 0.5 | 30 | 0 |
| data:others the whole way | 0.0 | 30 | 0 |
| static:waiting monsters: one reach (iq-m5-281) | unchanged | 15 | 0 |
| data:the ranged reach half as far again (iq-m5-289a) | unchanged | 30 | 1 |
| data:calmer numbers (iq-m5-287) | 0.0 | 30 | 0 |
| data:calmer numbers in a played fight (iq-m5-287) | 63.8 | 30 | 1 |
| data:the battery saver (iq-m5-287) | 0.0 | 30 | 0 |
| data:trades of their own (iq-m5-403) | 0.1 | 30 | 1 |
| data:joining a town's happening (iq-m5-403) | 0.0 | 30 | 1 |
| data:wandering main streets (iq-m5-403) | 45.8 | 30 | 1 |
| data:the tourney's grandstands (iq-m5-404) | 0.0 | 30 | 1 |
| data:memory kept in bounds: the trims (iq-m5-325) | 0.0 | 30 | 1 |
| static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325) | 0.0 | 15 | 1 |
| static:people lit as a whole, the whole screen | 0.0 | 15 | 1 |
| world:fire on its source | 0.0 | 60 | 1 |
| data:the audit's leftovers held | 0.0 | 30 | 1 |
| data:every grade a rank opens is charted and open (iq-m5-275) | 0.0 | 30 | 1 |
| static:the map to browse holds still (iq-m5-275) | 0.0 | 15 | 1 |
| data:the quest book one tap from where you look (iq-m5-289) | 0.0 | 30 | 1 |
| data:the dungeon card reads its master whole (iq-m5-289) | 0.1 | 30 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | 0.0 | 15 | 1 |
| data:a squad's contract no longer offered to watch (iq-m5-289) | 0.0 | 30 | 1 |
| data:the hero page's INSTINCTS (iq-m5-289) | 0.0 | 30 | 1 |
| static:the speed box wherever game time runs (iq-m5-290) | 0.0 | 15 | 1 |
| world:the Quarter lit at night, every lamp a real light (iq-m5-306) | 10.3 | 60 | 5 |
| data:rival compounds laid out their own way (iq-m5-306) | 5.2 | 30 | 1 |
| data:the mass grammar: masses inside their footprints (iq-m5-306) | 0.0 | 30 | 1 |
| data:town buildings as ranges, never one great roof (R10b) | 0.4 | 30 | 1 |
| world:neighbouring homes never share a roofline (R10b) | 5.8 | 60 | 1 |
| world:every building on the range composer (BLD-RE) | 7.3 | 60 | 1 |
| data:talk everywhere: every event kind has its row and its lines (iq-m5-307) | 0.0 | 30 | 1 |
| data:everyday talk, fitted to the moment (iq-m5-307) | 0.0 | 30 | 1 |
| data:talk bank moods the engine knows (iq-m5-307) | 0.0 | 30 | 1 |
| data:the visual sweep's finds hold (iq-m5-290) | 0.0 | 30 | 1 |
| data:skill slots: set down stays free, carry fills, a chosen slot replaced (iq-m5-314) | 0.1 | 30 | 0 |
| data:grand camp: the followers' talk and the camp's pieces | unchanged | 30 | 0 |
| data:skill slots: a fifth at level 40, a sixth at 80, locked slots shown (iq-m5-331) | 0.1 | 30 | 0 |
| data:the founders' moments: each founder's own, never on anyone else, growing at 40 and 80 | 0.0 | 30 | 0 |
| data:Alastair in battle: joins every major battle once home, said beforehand, drawn; the retinues | 0.0 | 30 | 0 |
| data:the Steward's spare hands and SAVE FOR THE COMPANY: orders, tips, talk | 0.0 | 30 | 0 |
| world:the chapter houses: the Quarter's stone, their rooms, yard and stages in each city | 14.1 | 60 | 0 |
| data:the north's epics doubled, their ways and their saves (R8) | 0.0 | 30 | 0 |
| data:the Starfall and Beyond the Hoarfast (R8) | 0.0 | 30 | 0 |
| data:the north's elder beasts: art, moves, fields, prizes, heads, spoor (R8) | 0.0 | 30 | 0 |
| data:the story epics grown by about half, saves kept (R8) | 0.0 | 30 | 0 |
| data:the mythic ancestral sets: five pieces, each power plays, every piece drawn (R8) | 0.0 | 30 | 0 |
| data:the north's sets II and first ancestral sets: each power plays, every piece drawn (R8) | 0.0 | 30 | 0 |
| data:the epics' keepsakes: slots by level, nothing else in them (R8) | 0.0 | 30 | 0 |
| data:every rival's great hall laid in whole pieces, never one-cell tables or goods (R8) | 4.9 | 30 | 0 |
| data:raids through the great hall: the treasure room behind it, the defence spread (RAID-HALL) | unchanged | 30 | 0 |
| data:the White Downs: its places, masters, guild and pace | 0.0 | 30 | 1 |
| world:a shadow under everything that stands (458) | 0.1 | 60 | 1 |
| world:the new lands lie clear and full on every realm | 5.4 | 60 | 1 |
| data:the new lands: opened by rank, reached from both seats | 1.6 | 30 | 1 |
| world:the new lands: no border straight, nothing old under the cloud | 5.7 | 60 | 1 |
| data:Moving the Seat: one place in the middle, the item at rank A, the words | 0.4 | 30 | 0 |
| data:squads to a hunt from wherever they are: the road cut, nobody left behind, an older save's bonds dropped (iq-m5-332) | 0.1 | 30 | 1 |
| data:the kit refreshed: rope, antidotes, nine slots, the key only while held (iq-m5-334t) | 0.0 | 30 | 1 |
| data:the Steward's packing list: by the place and the party, each with its reason (15 Dec) | unchanged | 30 | 1 |
| data:RECENT: every card and note recorded, two taps away, tips with HOW (iq-m5-334z) | 0.0 | 30 | 1 |
| data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333) | unchanged | 120 | 1 |
| data:iq-m5-333: zoom in quarters, the belt, the names over heads, the HEROES list, the wagon's file, the feed's five lines, portraits from the gear (iq-m5-333) | 0.3 | 30 | 1 |
| data:passives always on: never in a slot, applied when not carried (iq-m5-318) | 0.1 | 30 | 0 |
| static:a wrapped line keeps its colour (iq-m5-321) | 0.5 | 15 | 0 |
| data:the Master Emeritus: the family, the house and the talk (iq-m5-321) | 1.9 | 30 | 0 |
| world:the Master Emeritus at the high table: each seat kept for its own (iq-m5-321) | 3.8 | 60 | 0 |
| world:the Master Emeritus's family in the Quarter: Jovane never far from her mother, their house their own (iq-m5-321) | 55.6 | 60 | 0 |
| data:the butts face their archers; Truehold a pointed longsword near his height (12 Dec) | 5.9 | 30 | 0 |
| world:Alastair in his own high seat, nobody at the high table who should not be, Jovane never running to and fro, one or two at the butts by day (12 Dec) | 27.2 | 60 | 0 |
| data:quests in hand: the limit by rank, quests that cannot finish lapse (iq-m5-317b) | 1.6 | 30 | 0 |
| world:the treasure room filled by what it holds (iq-m5-311) | 86.8 | 60 | 1 |
| data:fights with weight: numbers only for big hits, crits and kills (iq-m5-342) | 0.0 | 30 | 0 |
| data:fights with weight: the hit-pause, recoil and turns (iq-m5-342) | 0.0 | 30 | 0 |
| world:the grand vault drawn by the coffers (iq-m5-342) | 5.0 | 60 | 1 |
| data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311) | 2.6 | 30 | 1 |
| data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l) | 36.8 | 30 | 1 |
| data:the collections catch up with M6: chapters, curios, relics, trophies (CG1) | 0.1 | 30 | 2 |
| data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319) | 0.0 | 30 | 2 |
| data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312) | 0.1 | 30 | 1 |
| data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309) | 0.1 | 30 | 1 |
| world:snow lying on the buildings: a cap, uneven, never one tone (iq-m5-352) | 1.5 | 60 | 1 |
| data:the north: its regions, places, styles, buildings, tips and talk (iq-m5-352) | 5.5 | 30 | 1 |
| static:the realm map fills when zoomed out | 0.0 | 15 | 1 |
| data:a set's showpiece and its moments | 5.7 | 30 | 1 |
| static:the start page draws at the size the game laid (start-screen-401) | 3.5 | 15 | 1 |
| static:road scenes hold their frame | 0.0 | 15 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | 0.0 | 15 | 1 |
| world:sleepers in their beds, every bed and facing (iq-m5-285) | 0.0 | 60 | 1 |
| world:sitters on their seats, every seat and facing (iq-m5-285) | 0.0 | 60 | 1 |
| data:the camp framed on the phones and held still (iq-m5-285) | 1.0 | 30 | 1 |
| data:road scenes by the way of travel, words that fit the hand | 0.0 | 30 | 1 |
| data:camps, the build queue, loans: rules and words | 0.0 | 30 | 0 |
| data:epic journeys: the epics, words, tips, the director | 0.0 | 30 | 0 |
| data:epic journeys: nobody stuck for good, beaten or at the trailhead (459) | 0.1 | 30 | 0 |
| static:epic journeys: the game waits, held, saved | 0.0 | 15 | 0 |
| data:the start page's lines stand clear of its pictures (441) | 69.1 | 120 | 1 |
| static:no dark shadow under dark letters (441) | 0.7 | 15 | 1 |
| data:a press lights the button alone (441) | 3.1 | 30 | 1 |
| static:big text only from its one drawer (433) | unchanged | 15 | 0 |
| data:big text on whole pixels, every name in two lines (433) | unchanged | 30 | 1 |
| data:the item page: WEAR IT, better or worse, or why not (433) | 0.0 | 30 | 1 |
| data:the item page: WEAR IT WHEN HOME kept, and off again (433) | 0.0 | 30 | 1 |
| data:the item page: a later, better piece over your choice (433) | 0.0 | 30 | 1 |
| data:the guild's only copy of a set piece never lost on the road (433) | 0.0 | 30 | 1 |
| data:gear for the whole guild (453) | unchanged | 30 | 1 |
| data:exalted, and ranks that matter (453) | 0.1 | 30 | 1 |
| data:a finished set rides out whole to its hero (433) | 0.1 | 30 | 1 |
| data:a squad's finds seen by the Company first (433) | 0.0 | 30 | 1 |
| data:camping inside a long dungeon: numbers, words, the model | 0.0 | 30 | 0 |
| data:furniture in use: every piece used or exempt | 0.0 | 30 | 1 |
| world:furniture in use: a free side, never drawn over its user | 8.9 | 60 | 1 |
| data:building sites: stages, kit, poses | 0.6 | 30 | 1 |
| world:building sites: every stage drawn for every room and tier | 40.7 | 60 | 1 |
| data:life in the Quarter: days, kinds, words | 0.0 | 30 | 0 |
| data:everyone walks the whole road: a raider felled as they catch up (456) | 0.0 | 30 | 1 |
| data:the hall lives: no sleeper drawn before their bed (iq-m5-435) | 0.0 | 30 | 0 |
| data:leaving together: words and paces | 0.0 | 30 | 0 |
| world:eating rooms: what belongs in each, no plain back to the eye, a seat at every table (437) | 14.1 | 60 | 0 |
| data:packs on the road: every calling, front and back | 0.0 | 30 | 1 |
| static:packs on the road only | 0.1 | 15 | 0 |
| data:the high dungeons: every rank opens some by the hall | unchanged | 30 | 0 |
| data:the atlas's pages: every sprite read back from its own page (G21) | 1.7 | 30 | 1 |
| data:the roadmap ledger | 0.0 | 30 | 1 |
| data:the finale: eight beats, every mark's scene, due once (R10) | 0.0 | 30 | 1 |
| data:the climb: floors, landings, wardens, bands, down by the lift while away (R10) | unchanged | 30 | 1 |
| data:the tower's landings: every stop can be walked, no two alike | unchanged | 30 | 0 |
| data:the tower's floors: gaps in the far wall, and who has been here | 7.3 | 30 | 0 |
| world:canvas tents: no tent draws a stone wall (R10) | 0.1 | 60 | 0 |
| data:climbs together: three parties, never a Nemesis, a wing a party, every guild credited (R10 U6) | 0.1 | 30 | 0 |
| data:team-ups: squads and guilds picked for the Unending and the Ashfall War (iq-m5-403) | unchanged | 30 | 0 |
| data:the north's sets I: each power plays, each quest in its region, every piece drawn (G21) | unchanged | 30 | 1 |
| data:the north's uniques and named epics: each held to its region and base, each new power played, each named epic its master's own, every piece drawn (G22) | unchanged | 30 | 1 |
| data:off-hands from behind: every shield, book, quiver and lute its own back, the rest a stated reason | 0.0 | 30 | 1 |
| data:the chunky berserker: Brynja always, about half by name, his own rig rows and weapons (R6 U6) | 0.0 | 30 | 1 |
| data:Ascension from 100: ranks by banked XP, marks capped, no renown (R9) | unchanged | 30 | 1 |
| data:the hourly and daily sim run without a crash (iq-m5-327) | 2.5 | 30 | 1 |
| data:fights start realistically (iq-m5-327) | unchanged | 30 | 1 |
| data:monsters on patrol (iq-m5-353) | unchanged | 30 | 1 |
| data:the north's big bodies (M6.8) | unchanged | 30 | 1 |
| data:the north's dungeons held whole (M6.8) | 0.7 | 30 | 1 |
| data:the north's uniques, each its rule (M6.11c) | unchanged | 30 | 1 |
| world:the Ashfall War's field (AW1) | 0.0 | 60 | 1 |
| data:a crowded fight never adds up to white (iq-m5-434) | unchanged | 30 | 0 |
| data:the director and the clean screen (457) | 0.1 | 30 | 1 |
| data:big moments (457) | unchanged | 30 | 1 |
| data:while you were gone (457) | 12.0 | 30 | 1 |
| data:body language: laughing, sulking, hugging | 0.0 | 30 | 0 |
| data:mishaps: burnt dinners, pranks, lost bets | 0.0 | 30 | 0 |
| data:talk that is true and about life | 2.7 | 30 | 2 |
| data:talk that belongs to a place (461) | unchanged | 30 | 1 |
| data:words that fit the speaker's place in a fight (441) | unchanged | 30 | 1 |
| data:a hello once, then friends (456) | unchanged | 30 | 1 |
| data:Alastair's health over his head in every fight (456) | 0.0 | 30 | 1 |
| data:talk inside dungeons whole | unchanged | 30 | 2 |
| data:friends' talk whole | 0.0 | 30 | 1 |
| data:a Company of five or six talks | 0.9 | 30 | 5 |
| data:grand dungeons: widths, art, words | 0.0 | 30 | 0 |
| world:grand floors as built | 15.2 | 60 | 1 |
| world:the lair at the end of the way | unchanged | 60 | 1 |
| data:dungeon walls built | unchanged | 30 | 0 |
| data:keepers' rumours charted | 12.0 | 30 | 1 |
| data:the Cult's last chapter said plainly | 0.0 | 30 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 15 | 0 |
| data:choices taken back: every choice button has its way back, or says why not (439) | 1.6 | 30 | 0 |
| data:asking first: the card, every change that asks, nothing the game does itself | 0.1 | 30 | 1 |
| data:the pack at a glance: real place names, never raw ids; better for someone, else scrap, else sell (iq-m5-408) | 0.3 | 30 | 0 |
| data:stolen pieces won back: a lead for each, the fence, the guild that holds it, never two copies, the save (413) | unchanged | 30 | 1 |
| data:watching your own sends: marked by a tap, never by the clock, the words | 0.0 | 30 | 0 |
| data:letting a hero go: the hold, the card, tips, talk | 0.0 | 30 | 0 |
| data:out of the party: the button above DISMISS, asked first, tips | 0.0 | 30 | 0 |
| data:run cards: tips, handbook, sheets, openings, trim | 0.0 | 30 | 0 |
| data:the save corpus and migrations | unchanged | 30 | 1 |
| data:great days, goods on show, the Quarter's people | 0.0 | 30 | 0 |
| world:shops bigger and fitted out, the waterside | 7.0 | 60 | 0 |
| data:the water's edge in towns: the lap and its settings | 0.0 | 30 | 0 |
| world:the water's edge in towns | 3.4 | 60 | 0 |
| data:the water lapping and the boats bobbing | 0.1 | 30 | 0 |
| world:the lap at soft banks and on the realm map | 2.0 | 60 | 1 |
| data:the fight plan: callings, families, calls, edicts | 0.0 | 30 | 0 |
| data:follow-ups: the elk, the Howe, watch again, keepers | 0.1 | 30 | 2 |
| world:a giant's furniture in the Howe | 3.2 | 60 | 1 |
| static:the ground's stand-in while it bakes | 0.0 | 15 | 0 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | 2.5 | 30 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | unchanged | 30 | 0 |
| data:the Party Finder: rules and words | 0.0 | 30 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | 37.2 | 60 | 9 |
| data:language: words that fit the speaker | 0.2 | 30 | 1 |
| data:five tiers for every room (iq-m5-218) | 0.0 | 30 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.7 | 60 | 0 |
| world:soldiers' quarters: rows, the aisle, two-tier bunks (iq-m5-334g) | 3.7 | 60 | 0 |
| world:bunks in their places and slept in (iq-m5-335p) | 5.2 | 60 | 1 |
| world:the Guild Quarter grown tier by tier, the lodge's loft (iq-m5-336a) | 5.3 | 60 | 1 |
| world:real winter snow, trees by the month (iq-m5-336k) | 2.1 | 60 | 1 |
| world:every guild building inside the Quarter's wall (iq-m5-336j) | 23.5 | 60 | 1 |
| world:the Guild Quarter spread out, the great hall seating the roster (iq-m5-348) | 49.7 | 60 | 1 |
| world:pieces drawn in their true order (iq-m5-341) | 6.4 | 60 | 1 |
| world:nobody drawn behind their own seat (437) | 2.8 | 60 | 1 |
| world:the great hall's hearth and high seat in clear sight (412) | 9.4 | 60 | 1 |
| world:the great hall's feast boards and benches drawn where they stand (414) | 0.5 | 60 | 1 |
| world:the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b) | 13.5 | 60 | 1 |
| data:boss phases: marks, stances and words (R10c) | 0.0 | 30 | 1 |
| data:the war's field: ranks like people, the lull's work | 0.2 | 30 | 0 |

