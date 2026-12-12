# Audit & Logic Policing Engine: report

Build `iq-m5-401`, 2026-12-12 02:27 UTC, 1811 s (5409 s of checks across 3 workers). Tier: touched. Layers: static, data, world, sim, live (quick). 518 checks, 61 unchanged since they last ran (cached by their input files).

**3 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **376 warnings** · 872 notes · 4 proposals.

**The run fails:** 3 errors not in the baseline.

## Errors

- **furniture in use** · "grandstand" (furniture) is neither used by anyone nor exempt: give it a use (src/world/uses.js USES: its pose, side, height and users) or say why it is only looked at (EXEMPT).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **the rooflines** · cinderhold: the homes at 67,41 and 71,41 share one roofline  
  _check:_ world:neighbouring homes never share a roofline (R10b)  
  _where:_ src/view/rangeart.js
- **treasury** · Cinderhold: a chapter house is offered but there is no room for it beside the town's other works (building).  
  _check:_ data:the Treasury  
  _where:_ src/sim/works.js offers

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
- **building site** · the forge at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the forge at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 4: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the chapel at stage 4: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 1: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 2: a builder works in "saw", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **building site** · the archive at stage 4: a builder works in "hoist", not one of the stage's poses.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js siteJob
- **curios** · 120 curios: the spec asks for about 60.  
  _check:_ data:places, curios, signatures  
  _where:_ src/sim/curios.js
- **dialogue** · A line names the founder Brann, whoever is actually there: "Reach rank S, clear the Crypt of Ash and bring all four founders, Brann, Wren, Odrin and B"  
  _check:_ static:text rules  
  _where:_ src/sim/ashfall.js:123  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The Phoenix Ember goes back into Brann's weapon: it sits in no other."  
  _check:_ static:text rules  
  _where:_ src/sim/camps.js:219  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The Phoenix Ember is taken out and kept in the forge's pouch: it sits only in Brann's weap"  
  _check:_ static:text rules  
  _where:_ src/sim/camps.js:219  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brynja, whoever is actually there: "Brynja fights harder: a skull-splitting slam, a war cry, a bladestorm and a ricochet axe."  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:23  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann can carry the Phoenix Ember, and there are three new sights to explore."  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:104  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann is Brave, no longer Grumpy, and carries the Guild Master's own trait: Rallying Voice"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:164  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "While Brann stands, the Company holds firmer when shaken, and a shaken friend near him ste"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:165  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, the Master Emeritus, Brann's old teacher, comes home to the Quarter with his wif"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:404  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "He takes the high seat at dinner with Brann beside him; Jasmine and Jovane have their own "  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:405  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "On your feet, Brann. Not yet."  
  _check:_ static:text rules  
  _where:_ src/sim/emeritus.js:64  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The old master fights beside them: his level ten above Brann's, his own three skills, and "  
  _check:_ static:text rules  
  _where:_ src/sim/emeritus.js:71  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "${Math.round(DOWN.sear*100)}% burn, the Rising · Brann only"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:41  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "A gem of living fire from phoenix down, for Brann's weapon alone."  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:100  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "the Phoenix Ember, for Brann"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:155  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge draws the Phoenix Ember out of the down, a gem that will not stop glowing. It wa"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:210  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge has made the Phoenix Ember from the phoenix's down: a gem for Brann's weapon alo"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:210  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Last Light: while Wren is the last of the Company standing, every arrow she looses is a cr"  
  _check:_ static:text rules  
  _where:_ src/sim/founders.js:16  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Odrin, whoever is actually there: "the librarian who once hid Odrin's notes"  
  _check:_ static:text rules  
  _where:_ src/sim/ownquest.js:65  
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
- **dialogue** · A line names the founder Brann, whoever is actually there: "At the forge (tier 3), on MAKE: ${DOWN.ember} phoenix down, two ember shards and gold. Onl"  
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
  _where:_ src/sim/talkbank.js:654  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "after|proud|He told Brann it was well led. Brann will not say it, but he is glad."  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:655  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "No. He says it is Brann's call. He means it."  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:656  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "the founders' moments: Wren's hawk and Saving Shot, Odrin's Old Lore, Brynja's Unbroken, B"  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:1906  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Guild Master before Brann, who taught Brann the work. He lives in his own house in its wal"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:334  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('B"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:1557  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Wren's hawk Mira scouts the next room and marks the worst foe; Wren's Saving Shot stops a "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:304  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Odrin, whoever is actually there: "Odrin reads a master at its door and opens a rune door, a ward or a riddle with a word, on"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:305  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brynja, whoever is actually there: "Brynja will not fall once a floor: she rises with a shockwave. While she rages, friends ne"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:306  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "When the line breaks, Brann's Call steadies the shaken and wards the party, once a fight."  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:307  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Five make the Phoenix Ember, a gem that sits only in Brann's weapon: a touch of fire on ev"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:338  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Once a contract, struck a killing blow, Brann rises with a third of his health, wreathed i"  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:339  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge: WORK with a chest piece chosen for the lining, MAKE for the Ember; the Steward "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:340  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, Guild Master before Brann, lives at the Guild Quarter with his wife Jasmine and "  
  _check:_ static:text rules  
  _where:_ src/view/handbook.js:359  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Stay near Brann while shaken; the fear passes."  
  _check:_ static:text rules  
  _where:_ src/view/heroeffects.js:30  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "${DOWN.line} make an ash-feather lining for a chest piece (on WORK). ${DOWN.ember} make th"  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3276  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "for Brann's weapon only${why ? "  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3277  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge takes the order: the Phoenix Ember, for Brann."  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3278  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Each of the four founders has a signature of their own in a fight: Wren's Hawk's Eye, Odri"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:518  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Keeps the Company steady in a hard fight: fewer heroes shaken, and a shaken friend near Br"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:563  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann carries it from the start; nobody else can have it."  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:563  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **epics** · The pilot pays 137% of a contract's renown an hour (the design: within a tenth or so).  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js EPIC_RATE, epicAfterDeep
- **item sets** · Four-piece powers that never went off in 4 contracts: set_watch, set_saltoil, set_wolves, set_reed, set_poacher, set_candle, set_boglamp, set_pilgrim, set_vigil, set_pennies, set_militia, set_slag, set_gravelord, set_wintercourt, set_riftward, set_hollowstep, set_seamseek, set_unmade, set_stitched, set_hollowreg, set_spiremarks, set_rootmarks, set_lesserhunt, set_elderhunt, set_eyrie, set_hornward, set_sledgejarl, set_lightsveil, set_lightsing, set_woodward, set_amber, set_skyiron, set_starread, set_shardbreak, set_harpoon, set_truce, set_mosslight, set_longwatch, set_runecarve, set_unlitiron, set_greymother, set_starwatch, set_finwife, set_starwell, set_deepship, set_heartwood, set_crownlight (some want a kill, a hurt hero or an ally beside).  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/run.js pwSet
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
- **language** · Stagey phrasing nobody uses: 8 in 15426 lines heard (in situations; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · A voice's stamp again within a few lines: 6 in 15426 lines heard (in dungeon; node tools/talkaudit114.mjs --examples=4 lists them).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js  
  _fix:_ The rule: natural talk (3 Nov).
- **language** · The same line again inside a stay: 7347 of 14175 lines heard (in dungeon).  
  _check:_ sim:language: natural talk  
  _where:_ src/sim/voices.js, src/sim/talk.js, src/sim/mood.js, src/sim/chitchat.js
- **logic** · The contract's own pace changed: check a watched scene still keeps the same.  
  _check:_ static:a watched scene keeps the game's pace (iq-m5-289)  
  _where:_ src/main.js frame
- **place first** · Kellbridge: 16% of a stay on its own things (the target is 20 to 30%).  
  _check:_ sim:place first  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **place first** · Hythe Cross: 15% of a stay on its own things (the target is 20 to 30%).  
  _check:_ sim:place first  
  _where:_ src/sim/places.js PLACE_TUNE  
  _fix:_ Tune its home weight or reserved block; measure with node tools/lifetest.mjs.
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 171 s (goal push).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 1) on floor 1 at 250 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 2) on floor 1 at 270 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 3) on floor 1 at 299 s (goal stairs).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **progress** · sumps (seed 2516): nothing new for a quarter of an hour, so the way on was forced (rung 4) on floor 1 at 324 s (goal none).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js  
  _fix:_ the last resort played: find what held the party
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 guilds together in iq-m5-291 (its own entry, guilds-together); M6.4 to M6.6 not yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · ground-nosq: Built in GROUND-NOSQ on the R8 branch (work-r8-r9); its check lands with that release.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **scenes** · Scene tourney ended with a foe still standing and not running. (seen 3 times)  
  _check:_ live:road scenes  
  _where:_ scene tourney, party: no founders
- **scenes** · Scene harbourtoll ended with a foe still standing and not running. (seen 2 times)  
  _check:_ live:road scenes  
  _where:_ scene harbourtoll (greed), party: no founders
- **scenes** · In the road scene beyond_rescue, Brann and The village herbwife stand 0.68 cells apart while someone speaks: a huddle.  
  _check:_ live:scenes: people apart  
  _where:_ src/sim/run.js standAt, sceneWalk  
  _fix:_ People stand about a pace and a half apart (the user, 31 Oct).
- **scenes** · Scene "explore_manor" stages an event that does not exist.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene explore_manor)
- **scenes** · Scene "explore_seacave" stages an event that does not exist.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene explore_seacave)
- **scenes** · Scene "explore_chapel" stages an event that does not exist.  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene explore_chapel)
- **stash** · Tallow-gold Visor went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 5 3:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Visor went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Staff went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Crook went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 8 11:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Hauberk went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Tallow-gold Cowl went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Throwing Axe went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 0, day 11 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Bone-charm Cleaver went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 4 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Hand Axe went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 4 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Cinder Gauntlets went into the stash though nobody would wear it (via company). (seen 2 times)  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · The Miller's Flail went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Circlet went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Bone Charm went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Dirk went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 8 10:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Grave-iron Throwing Axe went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 13 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Ashen Dirk went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 13 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Gloam Lucky Coin went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 13 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **stash** · Sexton's Brigandine went into the stash though nobody would wear it (via company).  
  _check:_ sim:guilds over weeks  
  _where:_ guild 1, day 13 17:00  
  _fix:_ The stash keeps only upgrades; sell or salvage the rest.
- **tactics** · The path guardian (knight) was not played.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ tools/police/tactics.mjs
- **the Armoury Plan, the south** · Powers that never went off in 58 contracts: set_vigil, set_wintercourt, set_spiremarks, set_rootmarks, set_hornward, set_lightsing, set_starwell, u_hartsbane, u_ossuaryward, u_mirehymnal, u_lamplighter, u_whalesend (some want a kill, a hurt ally, a trap or a condition).  
  _check:_ live:the Armoury Plan, the south: every new power in a fight (iq-m5-353)  
  _where:_ src/sim/armouryfx.js
- **tooltips** · The tip "treasureRoom": its how is 374 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "quality": its what is 257 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "captain" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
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
- **tooltips** · The tip "ascOwnPlay": its how is 389 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climbTogether": its what is 238 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climb": its how is 413 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "climb" runs to 23 lines on a small phone (at most 22 with its HOW and handbook line).  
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
- **tooltips** · The tip "stablesScene": its how is 362 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "colours": its forWhat is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "colours" runs to 26 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "forgeWho": its what is 242 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "northUniques": its what is 272 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tre:chapter": its how is 322 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tre:seat": its how is 348 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "tre:seat" runs to 25 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "staffHouse": its what is 254 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "keepsake": its how is 247 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "deed:heat3_steinvault": its title takes two lines.  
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
- **tooltips** · The tip "tourneyBout": its how is 249 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "emBattle": its what is 236 letters (at most 230).  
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
- **tooltips** · The tip "bossPhase": its what is 322 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bossPhase": its how is 242 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bossPhase" runs to 24 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "greatBeast": its what is 282 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "beastTiers": its what is 313 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "beastPrize": its what is 236 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall": its what is 273 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall": its how is 440 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall" is too long for the card (793 letters).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "ashfall" runs to 27 lines on a small phone (at most 22 with its HOW and handbook line).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "prosperity": its how is 284 letters (at most 240).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "pact": its how is 253 letters (at most 240).  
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
- **tooltips** · The tip "obj:caches": its forWhat is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "obj:search": its forWhat is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "obj:slay": its forWhat is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **tooltips** · The tip "obj:saints": its forWhat is 252 letters (at most 230).  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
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
- **world** · Cinderhold (mining): the realm map's summary (src/world/towns.js) no longer matches the town (buildings, homes, roofs, walling).  
  _check:_ world:places as built  
  _where:_ src/world/towns.js  
  _fix:_ Run node tools/townsummary.mjs.
- **world** · Cinderhold: the bellfoundry stands in the grown quarter (117 cells from a square): the core had no plot for it, free or bought (reason "outskirts").  
  _check:_ world:places grow  
  _where:_ src/world/works.js placeWork  
  _fix:_ Give the core more room (src/world/grow.js GROW.core) or a smaller footprint.
- **world** · The 3D model "grandstand" has no scale rule: nothing says how big it should stand against a person.  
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
- **world** · The temple floors' standing dressing shows little of its own kind: f_barrels, f_kegs, f_table, shieldrack, cratestack, weaponrack, f_crate_broken, f_bonepile, f_urn, f_candelabra, boneshelf2, sarcophagus, boneshelf3, bookcase, f_urn_s, f_urn_broken, f_stool, armourstand (wanted f_altar, f_sarc, boneshelf, f_urn).  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · The crater floors' standing dressing shows little of its own kind: f_rocks, starshard, anvil, f_standard, f_quench, coalbin, grindstone (wanted starshard, starstone).  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · The seacave floors' standing dressing shows little of its own kind: creelheap, f_rocks, bookcase (wanted creelheap, whaleribs).  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · "famtable" has no use: nobody works or sits at it.  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/world/uses.js

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 817 backs drawn of 817 wanted; 135 composed looks checked; the atlas 1024 x 7807.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **bases** · 2 guilds, 12 days with a player's hand: 2 forward camps, 19 couriers and walkers home, couriers and camps 2.4% of income.  
  _check:_ sim:ledger, couriers, camps  
  _where:_ tools/police/bases.mjs
- **batch three** · 5 long stays in Cinderhold and nobody took up "furnacenight" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Thornby and nobody took up "hedgelay" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Gullhaven and nobody took up "moontide" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Gullhaven and nobody took up "eggs" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Varrow Mill and nobody took up "loafmass" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Ashcombe and nobody took up "roadfeast" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · 5 long stays in Morrandt and nobody took up "holdnight" (some come round only in their weather, season or feast).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/life.js
- **batch three** · Played 5 long stays in each place of the third batch: town militia 7; highmoor threads 7 localfit 4 beggarking 1; saltmere localfit 4 gullrock 20 freetrade 6; cinderhold cutters 13 localfit 4; hrimgard holmgang 4 localfit 4 icefish 8; reedmarsh knotcords 7 localfit 4 lowwater 8; millbrook millwheel 4; thornby drovers 3; fenwick herbround 3 thatchbee 3; ashby cairns 1 burnerstale 5; coldwater passlog 7 lasthearth 2; gullhaven ; varrowmill patronask 4 seatcourt 20; ashcombe patronask 3 seatcourt 20; morrandt seatcourt 20 patronask 3 seathunt 16; cragfoot fellguide 7 mulestring 54 felllamp 9; fernhythe felling 52 wealdmoot 5 firstloaf 6; stoneacre bounds 6 dressstone 53; kellbridge kellford 55 bridgevigil 8; saltcote firstsalt 5 saltpan 55; hythecross crossmarket 25 merepunt 50; westmarch sheepwash 6 shearing 52; withyholme withycut 52 basketweave 60; renown by place: town 0, highmoor 3, saltmere 17, cinderhold 0, hrimgard 18, reedmarsh 0, millbrook 0, thornby 0, fenwick 0, ashby 0, coldwater 8, gullhaven 0, varrowmill 4, ashcombe 3, morrandt 12, cragfoot 11, fernhythe 18, stoneacre 36, kellbridge 20, saltcote 0, hythecross 23, westmarch 13, withyholme 24; worst wound 6 h.  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits.js
- **batch two** · 5 long stays in Greywater (about 25 days) and nobody took part in its "regatta" (it comes round every 28 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Cinderhold (about 25 days) and nobody took part in its "anviltrial" (it comes round every 28 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Reedmarsh (about 25 days) and nobody took part in its "stiltraces" (it comes round every 12 days).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/life.js
- **batch two** · 5 long stays in Millbrook and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Thornby and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fenwick and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashby and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Coldwater and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Gullhaven and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Varrow Mill and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Ashcombe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Morrandt and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Cragfoot and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Fernhythe and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Stoneacre and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Kellbridge and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Saltcote and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Hythe Cross and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Westmarch End and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · 5 long stays in Withy Holme and its wake did not come round (it comes every two or three festival months).  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/places.js FEASTS.wake
- **batch two** · Played 5 long stays in each lasting place: courtday 10, launch 4, anviltrial 0, saga 2, stiltraces 0, regatta 0, barrowwatch 28, colt 11, wisps 17, clamp 12, flock 5, lifeboat 3; renown over all those stays, by place: town 39, highmoor 208, saltmere 69, cinderhold 24, hrimgard 99, reedmarsh 14, millbrook 34, thornby 113, fenwick 42, ashby 27, coldwater 120, gullhaven 153, varrowmill 55, ashcombe 72, morrandt 13, cragfoot 79, fernhythe 86, stoneacre 104, kellbridge 11, saltcote 9, hythecross 142, westmarch 157, withyholme 83.  
  _check:_ sim:places, the second batch  
  _where:_ src/sim/pastimes.js
- **bestiary** · 35 families; the new ten breed at barrow 48, sylvan 24, bound 10, troll 34, giant 26, gloom 24, crone 16, wraith 33, brood 32, lurker 26 sites (counted by grade); masters: barrow 13, sylvan 6, bound 1, troll 4, giant 5, gloom 3, crone 2, wraith 2, brood 2, lurker 3.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **bigbodies** · The Stormwings' Eyrie: the master's body 0.83 tiles, won.  
  _check:_ live:the north's big bodies: a footprint, never in a wall, reached (M6.8)  
  _where:_ src/sim/bodies.js BIG, src/sim/path.js findPath, src/sim/run.js tryMove
- **bigbodies** · Big bodies: past 2.05 people, radius 0.36 a person up to 1.3 tiles, a footprint a cell either side.  
  _check:_ data:the north's big bodies (M6.8)  
  _where:_ src/sim/bodies.js BIG, src/sim/path.js findPath, src/sim/run.js tryMove
- **bodies** · Sim runs watched: 103; overlaps past 0.6 s: 0; held up too long: 0; the last resort (walked through): 1; squeezed past a friend: 88; the longest overlap: 0.50 s.  
  _check:_ live:bodies take up space  
  _where:_ src/sim/run.js
- **bodies** · greywater: about 41 people in view, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · highmoor: about 93 people in view, the longest overlap 0.13 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · The Guild Quarter: about 13 people, the longest overlap 0.00 s.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bodies** · Crowds watched: 3; overlaps past 0.6 s: 0; held up too long: 0; stepped aside: 1405; slipped through (last resort): 71.  
  _check:_ live:bodies take up space  
  _where:_ src/view/crowd.js
- **bonds** · bonds for every member: 12 pairs outside the Company moved past .05 in 70 days; Mottram's Hounds sent from Highmoor, once its work there is done on day 53  
  _check:_ sim:bonds for every member: pairs outside the Company, a squad sent to a hunt from the field by the roads (iq-m5-332)
- **bonds** · bonds for every member: the sheet's row, 3 new tips, the talk; the settle merges only its own pairs; odds within ±0.015 a floor; the drift held to its floor  
  _check:_ data:bonds for every member: the settle merges its own pairs, the squads' odds capped, the drift, the sheet (iq-m5-332)
- **boss mechanics (iq-m5-226)** · 202 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 9 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **boss phases (R10c)** · Masters fought from their lairs, turns taken of their marks: Ashfen Barrows (Grade 3) 1/1; Low Kings' Rest (Grade 4) 1/1; The Quiet Bells (Grade 5) 2/2; Hollowmere Deep (Grade 6) 2/2; The Ashen Court (Grade 7) 2/2; Crypt of Ash (Grade 8) 2/2; The Ember Throne (mythic) 3/3; every turn with its cast, line, look, name and the plan's answer; the same fight twice the same.  
  _check:_ live:boss phases: every master turns at its marks (R10c)  
  _where:_ src/sim/phases.js
- **boss phases (R10c)** · Marks by grade, every stance worded and called, the turn's talk in every voice.  
  _check:_ data:boss phases: marks, stances and words (R10c)  
  _where:_ src/sim/phases.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 387.  
  _check:_ world:building sites: every stage drawn for every room and tier  
  _where:_ src/view/buildart.js
- **building site** · Sites laid out: 16; builders' jobs 384, poses haul, mallet, saw, kneel, hoist.  
  _check:_ live:building sites: the plot dressed, walls rising, builders at work  
  _where:_ src/view/hallmap.js
- **building site** · The Quarter's talk about the building work: 136 lines in 8 situations and every voice (kept private).  
  _check:_ data:building sites: stages, kit, poses  
  _where:_ src/view/buildsite.js
- **buildings** · town: 64 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **buildings** · saltmere: 239 closed buildings ticked 6 s at noon with nobody followed: 0 opened without a reason.  
  _check:_ live:buildings stay shut  
  _where:_ src/view/citymap.js tick (openFor)
- **bunks in their places and slept in (iq-m5-335p)** · 14 lodgings at their tiers: every bunk on its own two cells inside its room, the aisle clear, its model within them, drawn before the piece beside its head; nothing hung behind them; sleepers spread by the beds.  
  _check:_ world:bunks in their places and slept in (iq-m5-335p)
- **calm numbers** · 5923 blows and heals' events, 2947 numbers made (50%), at most 8 in the air.  
  _check:_ data:calmer numbers in a played fight (iq-m5-287)  
  _where:_ src/view/floatnums.js
- **camp** · The forward camp: 12 sleepers counted in the small hours, 52 lines said.  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campmap.js
- **camp** · The Company's camp: 7 lines in the quiet nights, 125 in the night's happenings (24 held back for the sleepers).  
  _check:_ live:sleepers in every camp  
  _where:_ src/view/campwatch.js
- **camp** · A night inside Hollowmere Deep: 3 night(s), 143812 sleeper-ticks in bed (seeds 8806).  
  _check:_ live:sleepers in every camp  
  _where:_ src/sim/dungeoncamp.js
- **camp** · Guild 1: 20 camps and 24 happenings in 10 days.  
  _check:_ sim:the Company's camp over weeks  
  _where:_ src/sim/campnight.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **collections and M6 (CG1)** · every deed of War, Beasts and Together reached and read back; 18 curios and 3 beast relics from 18 kills; the rival's head drawn on its wall and carried home; the Hall of Fame's counts kept and read back alike; the cap held; the same twice  
  _check:_ sim:the collections catch up with M6: deeds reached, finds, a rival's head taken back (CG1)  
  _where:_ tools/police/coll310.mjs
- **collections and M6 (CG1)** · the chapters war, beasts, together (8, 12, 8 deeds), 18 beast curios, 3 beast relics, the great boards by tier, three Hall of Fame records and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/deeds.js
- **collections, the Rifts and the mythic grades (CG2)** · 27 Rifts closed (13 of the hardest kind): 3 relics, 8 curios, every deed past Grade VIII done and its skill learned; the Hall of Fame kept and read back alike; the same twice  
  _check:_ sim:the collections: the Rifts and the mythic grades (CG2)  
  _where:_ tools/police/coll310.mjs
- **collections, the Rifts and the mythic grades (CG2)** · 3 Rift relics in their own share, 8 Rift curios, the heart-shard, 9 deeds past Grade VIII, 6 new deeds of the Dungeons chapter, the Hall of Fame's Rifts and the talk in place  
  _check:_ data:the collections catch up with M6: chapters, curios, relics, trophies (CG1)  
  _where:_ src/sim/rifts.js
- **crash** · Swept 122 hourly and daily functions of the sim on a played guild, someone mending away and someone rejoining.  
  _check:_ data:the hourly and daily sim run without a crash (iq-m5-327)  
  _where:_ src/sim
- **crossings** · The washed-out bridge on day 1: mended by day 8, crossed new once (in play, on day 8; met while mended 3 times); 2 map ferries met under their own names.  
  _check:_ sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216)  
  _where:_ src/sim/roadcross.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 11, fords 7, bridges being mended 7 and mended 7 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **cult** · The Cult's web: three Heralds from rank D, cells grow (to 3) and raise more, a cell broken is a clue, the hold opens and falls, schemes stopped yes and landed yes, the same seed the same web yes.  
  _check:_ sim:the Cult's web: Heralds, cells and schemes (iq-m5-346)  
  _where:_ src/sim/ashcult.js
- **cult** · The Cult: a Grade II win -2, a Grade IV -6; the crusade -1.5 a day at rank D, -1 at A, held at 0; raids warned a day ahead yes; squads on urgent notices yes.  
  _check:_ sim:the Cult pushed back and its raids warned (iq-m5-327)  
  _where:_ src/sim/cult.js, src/sim/cultwarn.js, src/sim/squads.js urgentFor
- **deep seam** · 8 stays in Cinderhold: 4 shifts, 1 breakthroughs (an old tunnel).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **dismiss** · Letting a hero go: 14 refused states refused; 10 let go at the hall (2 squads took a new lead, 0 broke up), 1 in a town with the Company.  
  _check:_ sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling  
  _where:_ src/sim/dismiss.js
- **docs** · src/gfx/war-meta.js is not in CLAUDE.md's code map.  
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
- **docs** · src/sim/ashfall.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/climb.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/emeritus.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/epicfoes.js is not in CLAUDE.md's code map.  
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
- **docs** · src/sim/rollnames.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/sethooks.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/sights.js is not in CLAUDE.md's code map.  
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
- **docs** · src/sim/talklines/m6.js is not in CLAUDE.md's code map.  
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
- **docs** · src/sim/towerhaz.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/townjoin.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/finderlists.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/founderfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/framemeter.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/gateart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/grandcamp.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/grandfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/heroeffects.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/phoenixfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/rangeart.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/recentsheet.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/setfx.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/towerring.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/trapart.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/warfx.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/warhud.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/warview.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/warwalls.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/masses.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **dungeon card** · the lair door: 3 doors reached, the card each time with the party gathered at the master's doorway.  
  _check:_ sim:the lair door's card only at the lair's door (iq-m5-330c)  
  _where:_ src/sim/run.js
- **dungeon card** · the night's camp: 5 nights inside, every camp on the party's own side, nobody back over a crossing to reach it.  
  _check:_ sim:the night's camp on the party's own side (iq-m5-330c)  
  _where:_ src/sim/dungeoncamp.js
- **dungeon card** · the dungeon's card: 21 modifiers and 7 weathers in plain words, 5 lines at its fullest, each with its tip.  
  _check:_ data:the dungeon's card in plain words (iq-m5-330c)  
  _where:_ src/view/dungeoncard.js
- **dungeon card** · both clocks: the same gates and the same pace; the cloud never holds the game once signed in.  
  _check:_ static:both clocks, the same gates and pace (iq-m5-330c)  
  _where:_ src/main.js
- **dungeon pieces whole** · 132 floors searched; 757 pieces laid whole, 149 gates across their barriers, 257 traps as mechanisms, 232 pieces' facing checked.  
  _check:_ world:dungeon pieces whole  
  _where:_ src/sim/dungeon.js
- **dungeons** · Dungeons within three and six hours of the south's towns (the walk or the Company's own journeys): Saltmere 4/7, Gullhaven 3/7, Hrimgard 2/6, Fenwick 2/4, Cinderhold 2/7, Millbrook 1/6, Varrow Mill 2/3, Morrandt 1/1, Coldwater 1/4, Reedmarsh 1/5, Ashby 1/5.  
  _check:_ data:a fuller world: roads, dungeons, families  
  _where:_ src/sim/world.js
- **endings** · fight endings: 18 fights played to their ends; every foe that won left the field, the fallen came to one by one and the party left together.  
  _check:_ live:fight endings: the foe leaves, the fallen helped up, nobody left idle (iq-m5-330c)  
  _where:_ src/sim/run.js
- **epic foes** · Epic runs: hidden 6, butt 2, puzzle 28, melt 28, pounce 8, dive 2, gust 2, gnash 3, tunnel 2, cavein 1, rot 2, bloom 3, thorns 2, rime 4, gale 3, whiteout 3.  
  _check:_ live:the epic quests' foes in their settings  
  _where:_ tools/epicfoes190.mjs
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _check:_ data:the epic quests' foes and puzzles  
  _where:_ src/sim/monsters.js
- **epics** · The pilot paid 304.3 renown an hour of the clock against 221.5 from 2 contracts at Grade VI (137%); 215 game hours, 179 minutes at normal speed.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ src/sim/epic.js
- **every guild building inside the Quarter's wall (iq-m5-336j)** · 86 layouts, every building inside its wall; the house's plot marked out in 20, being raised in 18, finished in 32.  
  _check:_ world:every guild building inside the Quarter's wall (iq-m5-336j)  
  _where:_ src/sim/hallgrid.js
- **everyday talk** · 2043 everyday lines and exchanges for the Company, the guild's heroes, townsfolk, keepers, the household and other guilds; 501 fitted to a moment.  
  _check:_ data:everyday talk, fitted to the moment (iq-m5-307)  
  _where:_ src/sim/everyday.js
- **fights with weight** · 2 contracts played the same with the fight's weight as without; 1073 of 2187 numbers shown for 6009 blows.  
  _check:_ sim:fights with weight never touch the sim (iq-m5-342)  
  _where:_ src/view/weight.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 54 laid out, 36810 things placed (17884 sprites drawn as their 3D models, 18926 as lit sprites, of which 4153 indoors, 1226 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 67793 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 6 laid out, 14275 things placed (4304 sprites drawn as their 3D models, 9971 as lit sprites, of which 218 indoors by the catalogue's reasons, 0 lying low on the ground), 12844 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 27 laid out, 2702 things placed (649 sprites drawn as their 3D models, 1976 as lit sprites, of which 196 indoors, 39 searched by the catalogue's reasons, 0 lying low on the ground), 513 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 52 laid out, 6888 things placed (1079 sprites drawn as their 3D models, 5809 as lit sprites, of which 3435 woods by the catalogue's reasons, 0 lying low on the ground), 2058 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 2 laid out, 551 things placed (71 sprites drawn as their 3D models, 480 as lit sprites, of which 296 woods by the catalogue's reasons, 0 lying low on the ground), 246 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 2 laid out, 548 things placed (82 sprites drawn as their 3D models, 466 as lit sprites, of which 219 woods by the catalogue's reasons, 0 lying low on the ground), 94 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 2297 pieces of country in 12 chunks baked, 2049 casting their shadow, 0 with their own baked in, 248 field bounds lit as built, 0 under 5 px lying in the grass; 45 draws of the living layer read, each with its shadow.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ view/realmmap.js
- **follow-ups** · A giant's places: 12 floors, 819 pieces at 1.45 times a person's.  
  _check:_ world:a giant's furniture in the Howe  
  _where:_ src/world/rules.js GIANT_SCALE
- **follow-ups** · Unlearned skills hidden: 81 heroes read (every calling and path, levels 1, 40, 100).  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/sim/skills.js
- **follow-ups** · The Company's rows on one page: 400 sheets paged.  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/view/uiengine.js
- **follow-ups** · Squads' quests and standing: 48 quests settled, every town's regard as it was.  
  _check:_ sim:squads' quests never move standing  
  _where:_ src/sim/squadquests.js
- **furniture in use** · Stood idle all of a played day (natural, never forced): armstable, barcounter2, barcounter3, barcounter4, candles, countdesk2, countdesk3, countdesk4, cutwheel, doorlantern, dovecote, f_basin, f_beam, f_bedroll, f_brazier_stone, f_globe, f_maptable, f_quench, f_urn, fishslab, flowerbed, garmentrail, haywain, hiderack, hitchrail, iforge, locker, loom, mooring, netrack, orecart, polerack, shieldrack, stand, wagon, well.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · Of an evening, half past seven: The Grey Heron in Greywater: 24 of 24 patrons in, 35 in the room; The Crown in Highmoor: 26 of 26 patrons in, 33 in the room; The Reed Lantern in Saltmere: 30 of 30 patrons in, 39 in the room; The Kingsroad Arms in Cinderhold: 29 of 30 patrons in, 33 in the room; The Iron Kettle in Millbrook: 18 of 18 patrons in, 25 in the room.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/view/citymap.js
- **furniture in use** · A played day: 118 of 154 kinds of furniture present were used (36 not); at most 7% of the pieces in sight in use at once (930 looks); 48483 looks at people at their piece, 0 out of reach, 232 off their spot. Kinds used by: staff 98, folk 43, hero 10, sitter 31, watch 1, lamplighter 1, patron 1.  
  _check:_ live:furniture in use: used naturally, coming and going  
  _where:_ src/world/uses.js
- **furniture in use** · 15424 pieces people use in five towns, the Quarter and a camp; 14018 (91%) with a free side, its user turned to it; 153 kinds; 18394 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **furniture in use** · Catalogue furniture: 225 used at their work, 37 seats, 14 beds, 308 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **furniture that spans cells** · 149 surfaces built and searched; 434 long pieces laid in the towns.  
  _check:_ world:furniture that spans cells  
  _where:_ src/world/place.js
- **gathering** · 17 places built: 60 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear** · 2 guilds, 14 days: 62 pieces worn by the player's hand, 18 kept for a hero, 12 wounds tended by field care.  
  _check:_ sim:gear and care  
  _where:_ tools/police/gearcare.mjs
- **gear G1** · Damage a second across each calling's bases: knight 5.0%, ranger 3.0%, mage 2.3%, cleric 2.3%, paladin 5.0%, berserker 5.0%, rogue 4.6%, warlock 2.4%, bard 5.0%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 96%, ranger Longbow 95%, ranger Recurve 94%, mage Rod 91%, warlock Staff 101%, bard Arming Sword 98%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · A played contract's haul: 17 pieces (13 worn on the way), worn, stash.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/haul.js
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G2** · Fight affix cues in two contracts: chill 577, skill 151, fin 306, bleed 700, sear 694, link 349, wind 11.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js
- **gear G2** · 3 parties set down in the lair after pressing on each decide at once.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js pickGoal
- **gear G2** · Close quarters at +20%: +19% damage measured.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js fightAffix
- **gear G2** · Far shot at +20%: +19% damage measured.  
  _check:_ live:gear G2: the fight affixes in a fight  
  _where:_ src/sim/run.js fightAffix
- **gear G2** · 7153 of 7800 affixes rolled with a range, 10.5% of them top rolls.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G2** · Damage a second across each calling's off-hand pieces: knight 0.4%, ranger 1.4%, mage 2.2%, cleric 2.9%, paladin 0.2%, berserker 3.8%, rogue 0.2%, warlock 2.7%, bard 2.9%.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/bases.js
- **gear G2** · kit 0.79 (expected 4.10): master's health 117% of a full match; kit 0.98 (expected 4.10): master's health 117% of a full match; kit 1.23 (expected 4.10): master's health 117% of a full match; kit 1.58 (expected 4.10): master's health 117% of a full match.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/run.js partyStrength
- **gear G2** · The Steward's line: "The Steward fitted the Blade of the Test on Brann (+25% damage a second); the Sturdy War Hammer went to the stash. | The Steward cleared out what nobody can use: 2 salvaged.".  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/guild.js fitLine
- **gear G2** · 4 older saves keep every piece's affixes as they were.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/save.js
- **gear G2** · Ranges, top rolls, the fight affixes' words, the off hand's traits, the boss match, the Steward's fit and old pieces all hold.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G3** · Powers fired in nine contracts: 46 of 45 (bell 685, dawnoath 382, swift 298, barbs 264, patient 183, bloodprice 175, snare 161, agony 147, ...).  
  _check:_ live:gear G3: every power in a fight  
  _where:_ src/sim/run.js
- **gear G3** · 4000 legendary and ancestral finds: 23% named uniques, 45 powers rolled.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/powers.js
- **gear G3** · The Steward counts a power: Brann's amulet 3.4% plain, 5.4% with Sunward Mercy.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/run.js heroFight
- **gear G3** · The Roll learns the stronger of two, keeps each item once, and imprints the same piece: Talisman of Sunward Mercy.  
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
- **gems** · Gems never lost: guild 3531 over 60 days, 83 gems at the start, 78 at the end, 6 gone by design (6 fused).  
  _check:_ sim:gems never lost over months (iq-m5-353)  
  _where:_ src/sim/gemkeep.js
- **grand** · Grand contracts played: 6, about 117 minutes each.  
  _check:_ live:grand contracts with four and six  
  _where:_ src/sim/run.js
- **grand** · Grand floors built: 118 at 49 great places (four and six); corridors carved wide 2803; barriers across them 133; chasms with their bridges 94; set pieces 218; rooms of other shapes 1278.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **grander casts** · 235 skills by stature 0 to 4: 63, 46, 54, 54, 18; foes in order at every grade; the dimming at most a sixth, the shake two pixels for a quarter second in a fight only; warnings drawn over every cast; the great casts one at a time, the room turned darker at most by half, their marks under the warnings and never on water.  
  _check:_ data:grander casts (iq-m5-308)  
  _where:_ src/view/stature.js
- **grandstands** · The tourney's grandstands: four tiers inside their cells in every look, the town sat along them, both facing the lists.  
  _check:_ data:the tourney's grandstands (iq-m5-404)  
  _where:_ src/view/propart.js
- **guards never walk through anything (iq-m5-397)** · Rank D: 18 guards over a day and night, 213022 steps sampled, 0 clips, 0 stuck.  
  _check:_ live:guards never walk through anything (iq-m5-397)  
  _where:_ src/view/hallmap.js
- **guards never walk through anything (iq-m5-397)** · Rank B: 22 guards over a day and night, 252088 steps sampled, 0 clips, 0 stuck.  
  _check:_ live:guards never walk through anything (iq-m5-397)  
  _where:_ src/view/hallmap.js
- **guards never walk through anything (iq-m5-397)** · Rank S: 24 guards over a day and night, 275419 steps sampled, 0 clips, 0 stuck.  
  _check:_ live:guards never walk through anything (iq-m5-397)  
  _where:_ src/view/hallmap.js
- **guildname** · Seed 4411: renamed on day 7 and played to day 12: 6671 lines in the save (73 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 4411
- **guildname** · Seed 9137: renamed on day 7 and played to day 12: 6820 lines in the save (80 in the feed, 60 on the wall), none says Godhand; the simulation matched the unrenamed guild.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ seed 9137
- **guildname** · A fresh guild is Godhand; an old unrenamed save becomes Godhand once, a renamed one keeps its name; Oswin's family name over 40 realms: Tallow, Kemble, Dunmore, Stroud, Ingram, Harrow, Penhallow, Oakes... (19 in all), the same for each realm.  
  _check:_ sim:a guild renamed mid-play  
  _where:_ src/sim/names.js founderFamily
- **guildname** · No line the player reads hard-codes the guild's name.  
  _check:_ static:the guild's name in the source  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _check:_ data:the guild's name and banner  
  _where:_ src/sim/guildname.js
- **gull rock** · Saltmere: 5 sails to Gull Rock in 8 stays (2 rough, the sea cave fought 1, cleared 1, 1 relic leads).  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/gullrock.js
- **hall rooms** · Rooms judged: 76; furnished 12% to 48% (median 33%); wall pieces 482; faults 0.  
  _check:_ live:the hall's rooms furnished, back walls standing  
  _where:_ src/view/hallrooms.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 44.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
- **hand** · Contracts watched: 2; rooms left unfinished: 0; rooms given up after HAND.most: 0.  
  _check:_ live:a room at hand finished (iq-m5-336l)  
  _where:_ src/sim/run.js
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
- **handbook** · The handbook maps "bonds between heroes", which the policing's feature list does not know.  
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
- **handbook** · Every way a curio is found (10 places in the sim) and every curio set is told on the page "Curios and the cabinet"; every curio's tip says how.  
  _check:_ data:how a curio is found, on its page  
  _where:_ src/view/handbook.js
- **heat and commissions (iq-m5-203)** · 400 days at the dial's top: 178 contracts, 80 under Heat; commissions posted 1250, met 817, gold paid 19679; Heat deeds won1, clean1, won2, clean2.  
  _check:_ sim:Heat and commissions over months (iq-m5-203)  
  _where:_ src/sim/heat.js
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 320 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heroes** · Floor loot over 8 contracts: 148 pieces left by foes, 148 taken from the floor (50 the moment they fell, at a hero's feet: the view shows those lying a moment first, view/floorloot.js), 0 left behind, 0 taken twice.  
  _check:_ live:floor loot never left or taken twice  
  _where:_ src/sim/run.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 2701 weapons and off-hands, 934 icons, 751 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **household** · 2 guilds, 14 days: 23 helpers taken on, 4 pieces bought in person away from the hall, the pack held at most 36 pieces, 0 lost or left behind.  
  _check:_ sim:household and pack  
  _where:_ tools/police/household.mjs
- **how** · 3360 tips say how to get, use or complete their thing (46 only describe); 112 handbook pages, 134 features each with a page; 3338 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **hunts** · the beasts made usable: company sent on day 7, 3 fights noted, 3 won; squads sent on day 53, 2 fights noted, 1 won; room sent on day 7, 2 fights noted, 2 won  
  _check:_ sim:the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330)
- **hunts** · the beasts made usable: 10 tips, the hunts page, the board's row and tile, the talk; the odds from 0.50 with one party to 0.75 with eight, under 0.9  
  _check:_ data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330)
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
- **iq-m5-324b** · Nights by the realm's clock: 13 made, 13 woken.  
  _check:_ live:dungeon nights by the realm's clock (iq-m5-324b)  
  _where:_ src/sim/dungeoncamp.js
- **item sets** · 4 Grade V contracts with whole sets worn: 6 set powers went off; 1 set pieces left beside a master, 1 carried out.  
  _check:_ live:item sets in a fight  
  _where:_ src/sim/run.js
- **item sets** · Quest runs to a piece: 2.5 on average, 5 at the worst (never said to the player).  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Set pieces beside 5.6% of Grade V+ masters, the quest's own runs aside.  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Bad-luck protection only on the Company's own quest runs, sure by the end; quests open and close with the pieces; the only copy kept, seconds to seals, seals to a missing piece.  
  _check:_ sim:item sets: drops, quests, bad-luck protection, seals  
  _where:_ src/sim/sets.js
- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **joining a town's happening** · The tourney, the fire and the rats: decided by level, kit, calling and skills, the same every time, once per happening, the record kept short.  
  _check:_ data:joining a town's happening (iq-m5-403)  
  _where:_ src/sim/townjoin.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 212 buildings to visit checked, each with someone in charge (127 keepers of the view's own, the rest the town's people, who open the talk card).  
  _check:_ data:the keeper's card in person only  
  _where:_ src/sim/keepertalk.js
- **keepers** · 69 keepers' rumours heard in person across the lasting places: 16 dungeons and 17 legends charted, once a stay each.  
  _check:_ data:keepers' rumours charted  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **kings lists** · Highmoor: 5 bouts in 8 stays, 2 won.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **known** · A known failure was not seen: live:bodies take up space "/Low Kings' Rest \(seed 4368\): Brann and Brynja stood 0\.13 tiles/" (owner work-m66 (iq-m5-300)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/Sexton's Cellar \(seed 4208\): Frost howe-caller and Shadow cult invoker stood 0\.1[0-9] tiles/" (owner main (fails on iq-m5-297, b4f945a)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/Ashfen Barrows \(seed 4301\): Bone archer and Bone archer stood 0\.1[0-9] tiles/" (owner rel/iq-m5-306 (hero stats move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:town life: doing what they say "/stood about or wandered with an activity set for over 3 s: market/" (owner main (flaky)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:town life: doing what they say  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:grand contracts with four and six "/ash \(seed 6157\): Brynja \(berserker\), a hero, moved faster than a run/" (owner work-m66 (iq-m5-300: hero stats move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:grand contracts with four and six  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/The Quiet Bells \(seed 4435\): Shadow wisp-thrower and Lantern-mother stood 0\.1[0-9] tiles/" (owner work-passive318 (passives move the seeded dice)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277) "rivals hunting what the Company lets go: cult: a fallen Herald's cells linger in gloamfen" (owner iq-m5-346 (the Cult's web, on main)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:everyone in a Company of five or six speaks "/knightRogue: (Tamsin|Corwin), new to the Company, has no conversation of their own in a contract of their first weeks/" (owner main at iq-m5-342 (the talk's builds)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:a long watch holds its memory, then plays offline (iq-m5-325) "/The canvases' peak grew from [\d.]+ to [\d.]+ million pixels from the first round of places to the next/" (owner main at iq-m5-342 (the memory trim, iq-m5-325)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:epic journeys: the pilot played to its end "/a party without founders/" (owner work-r4r5 (R5; next: the founderless four's own fight in the Drowned Workings)). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:epic journeys: the pilot played to its end  
  _where:_ tools/police/known.json
- **known** · A known failure was not seen: live:bodies take up space "/Sexton's Cellar \(seed 4208\): Ada and Bo stood 0\.14 tiles/" (owner work-raidheroes job 3). If it is fixed, strike it from tools/police/known.json.  
  _check:_ live:bodies take up space  
  _where:_ tools/police/known.json
- **lair** · Contracts played: 3; floors turned to their end: 16; the end passed first: 0.  
  _check:_ live:the lair never passed and walked back to  
  _where:_ src/sim/run.js
- **lair** · Floors built: 238; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **language** · Natural talk: 15426 lines heard (dungeon 1292, road scene 53, camp 223, town 88, hall 14, situations 12505, camp happenings 1251); answers 2560 (43 with a topic each side), named 4.8%, stamped 0.9%, stiff 0.3%; stamp-repeat 6, repeat 7347, feeling-announced 9, stamp-heavy 1, long 650, names-heavy 237, stagey 8, reply-offtopic 3, double-open 2. By ear: node tools/talkaudit114.mjs --sample=40.  
  _check:_ sim:language: natural talk  
  _where:_ tools/talkaudit114.mjs
- **language** · Talk for every new feature: 31 builds, 184 situations forced on and heard; the bank holds 1590 lines, 711 exchanges, 302 for townsfolk, 201 for keepers, 200 for the household, 40 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · 2 contracts played: 160 chronicle lines read for raw decimals (10 of them a hero fitting a find).  
  _check:_ sim:no raw decimals in the chronicle  
  _where:_ src/sim/run.js
- **language** · 2 contracts and a guild's days read for raw numbers: 782 lines.  
  _check:_ sim:no raw numbers on any surface  
  _where:_ tools/police/numbers215.mjs
- **language** · Line breaks: 1742 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 133788 lines from 542 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · A guild played 8 days (seed 5150): 1979 lines in its save read as the player reads them.  
  _check:_ sim:language: the save as read  
  _where:_ tools/police/sim.mjs player
- **language** · Words that fit the speaker: 22402 lines filled for 104904 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 4 turned away by a gate (the casting or the bubble) (conversations 1, the dungeon's exchanges 2, battle banter 1); reasons: speaks of their blade without one 2, speaks of their bow without one 1, offers to heal, and cannot 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **language** · No dead ends: 8 lines on sheets and cards name a place on screen; 8 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **leaving the Quarter** · stage 0 (rank F): 25 out by 59 s, company 4 stood 3 s, 3 following, guild 21 stood 3 s, 20 following; stage 1 (rank E): 25 out by 65 s, company 4 stood 3 s, 3 following, guild 21 stood 5 s, 19 following; stage 1 (rank D): 25 out by 63 s, company 4 stood 3 s, 3 following, guild 21 stood 4 s, 19 following; stage 2 (rank C): 25 out by 63 s, company 4 stood 4 s, 2 following, guild 21 stood 3 s, 19 following; stage 2 (rank B): 25 out by 68 s, company 4 stood 3 s, 3 following, guild 21 stood 4 s, 19 following; stage 3 (rank A): 25 out by 64 s, company 4 stood 5 s, 2 following, guild 21 stood 5 s, 19 following; stage 3 (rank S): 25 out by 66 s, company 4 stood 3 s, 3 following, guild 21 stood 3 s, 19 following.  
  _check:_ live:leaving the Quarter: never stuck at the gate, every stage (iq-m5-336g)  
  _where:_ src/view/leave.js
- **leaving together** · Greywater, the Company: 4 gathered in 18 s, through the entrance by 25 s; Saltmere, the Company: 4 gathered in 42 s, through the entrance by 48 s; Greywater, a rival party: 3 gathered in 9 s, through the entrance by 14 s; the Guild Quarter, the Company: 4 gathered in 13 s, through the entrance by 52 s; a forward camp, one wounded: 4 gathered in 17 s, through the entrance by 44 s; the camp by the road, struck: 4 gathered in 17 s, through the entrance by 60 s.  
  _check:_ live:leaving together: gathered, then out by the entrance  
  _where:_ src/view/leave.js
- **legends** · Cinderhold: its legend heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Hrimgard: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Highmoor: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Reedmarsh: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Coldwater: its legend heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **legends** · Saltmere: its legends heard; looked into.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/legends.js
- **life in the Quarter** · the old seat in ruins (rank F): 10 people; sleep 34%, meals 10%, work 36%, their own time 21%. By group: hero 34/13/19/34, staff 34/7/47/12 (sleep/meals/work/own); on the move (awake) hero 24%, staff 20%. Free time: read 1248, pipe 923, fire 737, hens 524, walk 350, chat 153.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the old seat in ruins (rank F): meals together: breakfast 7 at table, sat down over 108 minutes; lunch 5 at table, sat down over 96 minutes; dinner 4 at table, sat down over 45 minutes; at most 4% of seats taken, at most 0% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · a restored hall (rank D): 49 people; sleep 42%, meals 6%, work 40%, their own time 12%. By group: hero 34/12/9/45, staff 44/4/45/6, household 32/9/41/18 (sleep/meals/work/own); on the move (awake) hero 37%, staff 29%, household 54%. Free time: chat 2220, drink 1862, read 1309, fire 1271, walk 1256, pipe 1118, pray 971, game 909.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a restored hall (rank D): meals together: breakfast 5 at table, sat down over 71 minutes; lunch 16 at table, sat down over 58 minutes; dinner 14 at table, sat down over 110 minutes; at most 6% of seats taken, at most 88% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 77 people; sleep 38%, meals 7%, work 40%, their own time 15%. By group: hero 30/10/24/37, staff 42/5/44/9, household 33/11/41/14 (sleep/meals/work/own); on the move (awake) hero 37%, staff 33%, household 58%. Free time: chat 7257, walk 5398, fire 5215, drink 4364, pray 3523, horses 3143, read 2774, pipe 2759, fish 2658, game 2172, bed 739, sit 291, play 89, dog 3.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · the seat at rank A, two days, a full household: meals together: breakfast 9 at table, sat down over 32 minutes; lunch 32 at table, sat down over 111 minutes; dinner 27 at table, sat down over 120 minutes; breakfast 11 at table, sat down over 68 minutes; lunch 25 at table, sat down over 113 minutes; dinner 24 at table, sat down over 76 minutes; at most 9% of seats taken, at most 88% on the move at once.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/hallmap.js
- **life in the Quarter** · the seat at rank A, two days, a full household: 46 of 49 people spent their own time differently from one day to the next.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life in the Quarter** · a stormy day at rank B: 65 people; sleep 10%, meals 11%, work 57%, their own time 22%. By group: hero 0/15/39/46, staff 15/10/54/22, household 0/14/75/10 (sleep/meals/work/own); on the move (awake) hero 40%, staff 34%, household 51%. Free time: chat 2058, fire 2049, drink 1659, read 1029, walk 972, pray 882, pipe 724, game 680, horses 237, bed 211, sit 162, dog 38, play 28.  
  _check:_ live:life in the Quarter: a played day  
  _where:_ src/view/quarterday.js
- **life steal** · Seen in fights: drain (warlock); gear (paladin, warlock, rogue, mage, cleric); smite (berserker, paladin, rogue, warlock, ranger, mage); blood (berserker); rogue (rogue); the same results with the events off.  
  _check:_ live:life steal shown, never changing a fight  
  _where:_ src/sim/run.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **lighting** · The people-lit-as-a-whole frames were skipped (serve the folder and set PORT to include them).  
  _check:_ live:people lit as a whole  
  _where:_ tools/unitlight113.cjs
- **live** · Standing dressing under foot (iq-m5-209): 4 contracts; out of a fight 0.15% of hero-time on a piece's cell (beside a back wall at all: 4.0%), in a fight 0.67%; most at The Quiet Bells (Grade 5) 0.2%.  
  _check:_ live:standing dressing beside the walk (iq-m5-209)  
  _where:_ src/view/dundress.js
- **loans** · Loans: 2 set out, 2 home.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/loans.js
- **logic** · 2 contracts: the longest a foe stood unstirred in plain sight of the party 0.2 s (fails past 3 s).  
  _check:_ live:foes notice the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 8 contracts in clear air and fog: 870 foe-ticks drawn waiting, 657 of them posed, 6 kinds of waiting (sway:idle, sway:sway, guard:look, guard:shift, pair:mutter, guard:idle); the largest step in a drawn alpha 0.125 a tick.  
  _check:_ live:waiting monsters  
  _where:_ src/view/waitfoes.js
- **logic** · Nobody held nose to nose: 2 contracts at Miller's Barrow and the Greywater Catacombs; the leader never stood more than 10 s making no way to a goal (the progress watchdog climbed 0 rungs in all).  
  _check:_ live:nobody held nose to nose (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · 3 contracts with the lost key: 6 locks met, 0 broken open, the longest held 25 s (fails past 300 s).  
  _check:_ live:no lock holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 1 contracts in the Greywater Catacombs with a party of three at level 7: the longest with no new room, fight or puzzle 86 s (fails past 1200 s).  
  _check:_ live:no floor holds the party (iq-m5-200)  
  _where:_ src/sim/run.js
- **logic** · 5 contracts: the longest anyone stood about 4.9 s (fails past 18 s).  
  _check:_ live:nobody stands about (iq-m5-204)  
  _where:_ src/sim/dungeoncamp.js
- **logic** · The progress watchdog's rungs played naturally: 3 contracts at Grades 4 with its patience at 20 s: rungs climbed 1: 2, 2: 1, 3: 1, 4: 1; 6 floors left down their stairs, 1 walked out, 3 barriers broken by a hero at them (0 at the watchdog's call).  
  _check:_ live:the watchdog never skips ahead (iq-m5-257)  
  _where:_ src/sim/progress.js
- **logic** · Items made to matter: 4 real contracts, 91 uses drawn and kept (bomb, rope, key, scroll, pot_hp, antidote, bread, pot_mp, torch), 0 breathers; every use kept and said on the belt's sheet.  
  _check:_ sim:items made to matter: every use seen, bread at camp, packs by the dungeon's length, each item's record (iq-m5-333)  
  _where:_ sim/itemuse.js
- **logic** · The kit refreshed: 6 real contracts, 14 vaults opened, 3 keys left behind, 4 ropes tied, 9 antidotes drunk; never two keys.  
  _check:_ sim:the kit refreshed: never two keys, rope and antidotes used where they belong (iq-m5-334t)  
  _where:_ sim/itemuse.js
- **logic** · 2 contracts: 1423 ranged shots, the middle one from 5.8 paces (a quarter 4.9, three quarters 6.8); 6.5% of the ranged's fighting time within 3 of a blade; 107 dashes and leaps (65 charges run, 42 leaps), 2189 ticks of charging, none through a wall or past the top.  
  _check:_ live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a)  
  _where:_ src/sim/run.js
- **logic** · THE GUILD'S BONDS read against 2 played saves, their edge cases and a hundred-hero guild: 818 pairs, every one read right, nothing written.  
  _check:_ sim:the guild's bonds read right against the save (iq-m5-292)  
  _where:_ src/sim/bondread.js
- **logic** · A cornered archer shoots: 6 of 6 archers set in a dead end with a blade before them loosed their bows.  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · Monsters never stand about ignored: 5 contracts at every grade (sites of different settings, a quest dungeon, grand floors); no living foe stood within 1.6 paces of the party for 8 s with neither side fighting; 392 foes fell and a view that never saw them fall drew none, a watching view each only while it faded (6164 frames of fading).  
  _check:_ live:monsters never stand about ignored (iq-m5-289)  
  _where:_ src/sim/run.js
- **logic** · 1 contracts with a friendly party (1 met): 76 heals of the Company's reached them, 4 of theirs reached the Company.  
  _check:_ live:heals reach a friendly party (iq-m5-289a)  
  _where:_ src/sim/run.js friendHeal
- **logic** · Reaches: ranger 9, mage 9, warlock 9, bard 8.25; foes skel_archer 8.25, gravecaller 8.25, r_ranger 9, r_mage 9; roles archer 8.25, caster 7.5, summoner 6.75.  
  _check:_ data:the ranged reach half as far again (iq-m5-289a)  
  _where:_ src/sim/classes.js
- **logic** · Carried out, never strolling: 9 rescues borne on litters and shoulders, 5 lost fights carrying their fallen.  
  _check:_ sim:carried out, never strolling (iq-m5-289)  
  _where:_ src/sim/run.js carryBeat
- **logic** · 3 scouted raids: the first blow 1, 2, 1 paces from the gate, 3 held; unscouted, the same raids' first blows at 2, 2, 3 (the late alarm kept).  
  _check:_ live:a scouted raid met at the gate (iq-m5-289a)  
  _where:_ src/sim/run.js turnOut
- **logic** · Every grade a rank opens is charted and open; every story dungeon reachable (the Crypt of Ash from rank S).  
  _check:_ data:every grade a rank opens is charted and open (iq-m5-275)  
  _where:_ src/sim/realm.js
- **logic** · A squad's contract, a lent hero's day and a Party Finder run are told in the feed, no longer offered to watch (the user, 14 Nov); rescues and the Cult's raids are.  
  _check:_ data:a squad's contract no longer offered to watch (iq-m5-289)  
  _where:_ src/sim/beyond.js WATCHABLE
- **long hunt** · Hrimgard: the Long Hunt ridden 1 times, the beast brought down 1.  
  _check:_ sim:places' scenes and legends  
  _where:_ src/sim/placescenes.js
- **memory** · The trims let go only of idle art; a change of scene and the sweep trim; the safety valve runs once on frames kept slow.  
  _check:_ data:memory kept in bounds: the trims (iq-m5-325)  
  _where:_ src/view/memtrim.js
- **memory** · main.js trims its towns and the caches on every trim; no trim touches the offline shell or the saves.  
  _check:_ static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325)  
  _where:_ src/main.js
- **memory** · The long watch was skipped (serve the folder and set PORT to include it).  
  _check:_ live:a long watch holds its memory, then plays offline (iq-m5-325)  
  _where:_ tools/memwatch325.cjs
- **monbacks** · 159 monster backs drawn of 159 wanted; 100 side-on looks on their gaits; 71 of 71 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **mood** · Two real contracts: 152 conversations told, 33 of them mood exchanges.  
  _check:_ live:talk by mood, live  
  _where:_ src/sim/talk.js
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **names** · 927 fixed names, none alike; checked against 1799 names of the world.  
  _check:_ static:every gear name its own (iq-m5-302)  
  _where:_ src/sim/gearnames.js
- **names** · 162 named pieces in a played guild, every name its own; a second unique made one of a kind; named the same twice.  
  _check:_ sim:a played guild's pieces each named once (iq-m5-304)  
  _where:_ src/sim/naming.js
- **names and looks** · 29 looks from names and marks, each drawn on a test blade and none black; the card's words and a named legendary's line; tips and the page.  
  _check:_ data:the name is the look (iq-m5-304)  
  _where:_ src/view/namelook.js
- **next stop** · 1 guilds, 5 days: the next stop read 1440 times and through 5 contracts; it changed 13 times, never back and forth.  
  _check:_ sim:the next stop holds  
  _where:_ src/realm.js pickSalt, src/sim/company.js stewardPreview
- **nightcamp** · Contracts played: 4; nights inside: 14 (the summary model 11); happenings: 7, of them fought: 2.  
  _check:_ live:camping inside a long dungeon: every night played  
  _where:_ src/sim/dungeoncamp.js
- **north** · The uniques in play: creepglacier 7, stonegiant 14, skyruin 18, steamhollow 1, whaleisle 4, frozenfield 1.  
  _check:_ live:the north's uniques in play (M6.11c)  
  _where:_ src/sim/northunique.js
- **north** · 368 older journeys compared with the north open and closed: 0 moved.  
  _check:_ sim:the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places' own things (iq-m5-352)  
  _where:_ src/sim/travel.js
- **north** · The north's own things taken up in Thawmoot, Haysel and Deepwinter: 26 of 26.  
  _check:_ sim:the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places' own things (iq-m5-352)  
  _where:_ src/sim/northplaces.js
- **north** · The north's talk: 4 situations, 147 lines and exchanges.  
  _check:_ data:the north: its regions, places, styles, buildings, tips and talk (iq-m5-352)  
  _where:_ src/sim/northtalk.js
- **north** · The north's dungeons: 110 by grade as designed, each its setting, families, master, score and dressing; shut before rank C, Karrowdeep's halls behind the Long Dark; no epic puzzle on an ordinary floor.  
  _check:_ data:the north's dungeons held whole (M6.8)  
  _where:_ src/sim/northdungeons.js
- **north** · The north's uniques: 12, each on its dungeon and each rule as it says.  
  _check:_ data:the north's uniques, each its rule (M6.11c)  
  _where:_ src/sim/northunique.js
- **off-hands from behind** · 481 off-hands drawn from behind; 246 keep their front, each by a stated reason.  
  _check:_ data:off-hands from behind: every shield, book, quiver and lute its own back, the rest a stated reason  
  _where:_ src/gfx/atlas-meta.js
- **opening** · 6 contracts, 334 fights: 721 foes took their beat, 180 charged or lay in wait, 507 heroes readied, the party saw them first 5 times; still with no reason 0.  
  _check:_ live:fights start realistically: the beat, ambushers, nobody still (iq-m5-327)  
  _where:_ src/sim/opening.js, src/sim/run.js openBeat, openFight
- **opening** · The opening: a foe's beat 0.75 to 1.25 s, a hero's 0.2 to 0.50 s; 4 banter kinds, 156 lines (kept private).  
  _check:_ data:fights start realistically (iq-m5-327)  
  _where:_ src/sim/opening.js, src/sim/run.js openBeat, openFight
- **other guilds' calls (iq-m5-337a)** · Board calls posted over 30 days with the chance lifted: 30.  
  _check:_ sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a)  
  _where:_ src/sim/callboard.js
- **other guilds' calls (iq-m5-337a)** · Calls a week: hold 0.13, caravan 1.69 (an ally's 0.75, a Neutral guild's 1.44); joint runs posted 0.69 by allies, 3.13 on the board.  
  _check:_ sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a)  
  _where:_ src/sim/callboard.js
- **other guilds' calls (iq-m5-337a)** · Joint raids, matched: the fight decides, the raiders won 3 of 36.  
  _check:_ sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a)  
  _where:_ src/sim/callboard.js
- **other guilds' calls (iq-m5-337a)** · Joint raids, the raiders' wins: weaker 0/12, matched 3/36, stronger 8/12 (no target share).  
  _check:_ sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a)  
  _where:_ src/sim/callboard.js
- **others** · 12 contracts with others forced in: met in 10; the longest anyone stood idle outside a set piece 2.6 s; endings boss 1, back 7, ahead 2, robbed 2.  
  _check:_ live:others the whole way  
  _where:_ src/sim/others.js
- **others** · 3 contracts with others: joined a fight in 2, stood off in 1, 83 shots of theirs; the longest a friend stood by a fight 0.2 s (fails past 4 s).  
  _check:_ live:others join the Company's fights (iq-m5-200)  
  _where:_ src/sim/meet.js
- **outskirts** · Round the towns: Fenwick withyfence 31, peatbank 4, peatstack 5; Ashby spoilheap 8, rails 2, f_orecart 2, slagheap 5, fallenframe 2. Past the scenes' edges: fen road 7, ash road 6.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **packs** · 9 callings in 4 kinds of kit, each drawn from the front and from behind either way, at most 56 fills a hero a frame.  
  _check:_ data:packs on the road: every calling, front and back  
  _where:_ src/view/travelkit.js
- **parties** · parties together: a joint run watched 150 s with 8 heroes, floor 1, 45 foes on it.  
  _check:_ live:parties together: a joint run and a guild raid on the same floors, nobody pinned (iq-m5-330b)  
  _where:_ src/sim/parties.js
- **parties** · parties together: a guild raid watched 150 s with 12 heroes, floor 1, 54 foes on it.  
  _check:_ live:parties together: a joint run and a guild raid on the same floors, nobody pinned (iq-m5-330b)  
  _where:_ src/sim/parties.js
- **parties** · parties together: 73 master forms each with its own art; the parties' weight 0.55, 0.85, 1.02; a crowd's way 5 against 3  
  _check:_ data:parties together: every master drawn, the growth, the crowd's floors, the words (iq-m5-330b)  
  _where:_ src/sim/parties.js
- **patrols** · 3 contracts: 31 patrols set, 18 met the party; still with no reason 0.  
  _check:_ live:monsters on patrol: set, met, never a master, nobody still (iq-m5-353)  
  _where:_ src/sim/patrol.js, src/sim/run.js enterFloor, foeAct
- **patrols** · Patrols: 30% of rooms at Grade I to 50% at VIII, packs of 2 at most, 4 banter kinds.  
  _check:_ data:monsters on patrol (iq-m5-353)  
  _where:_ src/sim/patrol.js, src/sim/run.js enterFloor, foeAct
- **peek** · town: panned over 15 spots; 2 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · saltmere: panned over 15 spots; 3 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peek** · millbrook: panned over 15 spots; 4 buildings peeked into, one at a time; homes shut; back walls standing.  
  _check:_ live:peeking in: visitable only, back walls standing  
  _where:_ src/view/citymap.js peekAt, tick
- **peekfade** · saltmere: 7 rooms that something stands before; 3 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _check:_ live:the room peeked into, seen  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **peekfade** · highmoor: 15 rooms that something stands before; 4 peeked into, what stood before each faint, nothing else, homes shut, no flicker.  
  _check:_ live:the room peeked into, seen  
  _where:_ src/view/citymap.js PEEK_FADE, peekBlockers
- **phoenix down** · 3 contracts under-levelled with the Ember: Brann rose in 1, never twice; another paladin never; the same twice  
  _check:_ live:the Rising: once a contract, Brann alone (iq-m5-353)
- **phoenix down** · the Ember never rolled, Brann's weapon only, moved home, made once; a lining one a hero; 94 lines of talk  
  _check:_ data:the phoenix's down: the lining, the Ember for Brann alone (iq-m5-353)
- **pieces drawn in their true order (iq-m5-341)** · The Quarter at rank D: 2463 pieces, 3532 shared columns, 0 out of order; The Quarter at rank B: 2807 pieces, 5335 shared columns, 0 out of order; The Quarter at rank S: 2788 pieces, 5380 shared columns, 0 out of order; greywater: 1415 pieces, 2472 shared columns, 0 out of order; saltmere: 3519 pieces, 4811 shared columns, 0 out of order.  
  _check:_ world:pieces drawn in their true order (iq-m5-341)  
  _where:_ src/view/steady.js
- **place first** · Greywater: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Highmoor: 30% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Saltmere: 29% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cinderhold: 32% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Hrimgard: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Reedmarsh: 28% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Millbrook: 23% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Thornby: 23% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fenwick: 25% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashby: 26% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Coldwater: 22% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Gullhaven: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Varrow Mill: 20% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Ashcombe: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Morrandt: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Cragfoot: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Fernhythe: 19% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Stoneacre: 20% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Saltcote: 21% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Westmarch End: 19% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **place first** · Withy Holme: 24% of a stay on its own things.  
  _check:_ sim:place first  
  _where:_ tools/lifetest.mjs
- **puzzles** · Contracts played: 8; puzzles solved 42, forced 0, left for the long way round 0 (last floors).  
  _check:_ live:puzzles never a dead end  
  _where:_ src/sim/run.js
- **puzzles** · Floors built: 234; with puzzles 234; secret rooms 165; chasms 113; side wings 179.  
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
- **quests** · Quest dungeons in 1 guilds over 15 days: 4 opened (relic 1, escort 2, rescue 1), 4 done, 3 people home again.  
  _check:_ sim:quest dungeons over weeks  
  _where:_ src/sim/questdungeons.js
- **quests** · Quest contracts played: 8; the aim met in 8.  
  _check:_ live:quest dungeons played  
  _where:_ src/sim/questrun.js
- **quests** · 1 guilds, 15 days: 2 pursued (2 in hand in time), 1 haggles, 2 choices answered, 0 quests late, 1 lapsed; the story's step gaps 2, 11 days.  
  _check:_ sim:the quest rework: pursued, haggled, chosen, paced  
  _where:_ src/sim/questlog.js
- **quests** · 1 guilds, 15 days: 2 quests tracked, 2 worked; 432 posts on the wall (28.8 a day).  
  _check:_ sim:quests worked, the wall  
  _where:_ src/sim/questlog.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _check:_ data:the quest rework: givers, terms, choices, limits  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 81; the wall builds from 615 parts.  
  _check:_ data:scene closings, the quest log, the wall  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _check:_ data:quest dungeons  
  _where:_ src/sim/arcs.js
- **queue** · In the player's hands: queued chapel1, chapel2, forge1, yard1; started chapel1, chapel2, forge1, yard1.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **queue** · The Steward building: queued archive1, chapel1; started archive1, chapel1, barracks1, vault1, vault2, forge1, tavern1, infirmary1, maproom1, yard1, barracks2, forge2.  
  _check:_ sim:the build queue and loans over weeks  
  _where:_ src/sim/steward.js
- **raiding rival halls (iq-m5-276)** · 1 raids on rival halls, 0 won; the last guild raided by rivals 2 times.  
  _check:_ sim:raids on rival halls over weeks (iq-m5-276)  
  _where:_ tools/police/raid276.mjs
- **raids** · 3 guilds, 40 days: 0 raids scouted, 0 came, 0 called off; the countdown never went back up. 4 of 4 raids watched again ended as fought.  
  _check:_ sim:raids come when they say  
  _where:_ src/sim/vault.js raidCountdown, startRaid, raidReplays
- **real winter snow, trees by the month (iq-m5-336k)** · Deepwinter's lawn: Vellmarch dry sd 15.3, 353 tones, 90% white, 1% grass; Heartland 74% white, 20% grass; drizzle mean 142 against 234.  
  _check:_ world:real winter snow, trees by the month (iq-m5-336k)  
  _where:_ src/view/snowlie.js
- **realm map** · Thawmoot: 99 chunks; eeltrap 52, game:deer 18, game:hare 46, game:heron 30, hedge 1270, mill 15, peat:cut 21, peat:stack 31, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 6, wall 722, wattle 29, well 8, withy 116, work:adit 10, work:frame 9, work:pit 14, work:rails 40, work:scrub 69, work:spoil 50, work:tip 23, work:tub 5; open grass by region frostspine 0.7% (0.7% before iq-m5-209, 1.6% without the pass), cinder 5.2% (8.0% before iq-m5-209, 9.4% without the pass), heartland 4.6% (3.0% before iq-m5-209, 6.3% without the pass), vellmarch 4.4% (4.4% before iq-m5-209, 4.8% without the pass), gloamfen 1.0% (1.1% before iq-m5-209, 1.1% without the pass); Heartland hedge pieces 1212 (2121 before); placing 52 ms a chunk (51 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **realm map** · The route line on its road: 675 journeys (foot 111, coach+foot 260, boat+foot 103, boat+coach+foot 174, boat+coach+foot+ship 9, coach 5, foot+ship 6, boat+coach 1, boat+foot+ship 2, coach+foot+ship 4), no loop, nothing off the roads, rivers and sea lanes.  
  _check:_ data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333)  
  _where:_ src/sim/roadline.js laidOnRoad
- **realm map** · Crossings on the realm map: 12 bridge stone, 4 bridge timber, 2 ferry timber; 14 landings, 205 dungeons' pictures, 304 roads and streets walked (1042 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **RECENT (iq-m5-334z)** · Taken up again, the same as a yes then: a great beast let go, a quest turned down, a request turned down, a pact declined, an ally's call declined, a truce refused, a forward camp turned down, a seat left for later, an epic answered not yet; passed entries never open again; the list kept to 30; recording changes nothing.  
  _check:_ sim:RECENT: a no taken up again is a yes then, passed stays passed, bounded, recording changes nothing (iq-m5-334z)
- **RECENT (iq-m5-334z)** · Every kind recorded where it is answered or shown (16 kinds); the sheet two taps from the tab bar, on the Guild screen and the realm feed; the tips with their HOW.  
  _check:_ data:RECENT: every card and note recorded, two taps away, tips with HOW (iq-m5-334z)
- **renown caps** · Saltmere: 17 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Hrimgard: 18 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Fernhythe: 18 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Stoneacre: 36 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Kellbridge: 20 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Hythe Cross: 23 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **renown caps** · Withy Holme: 24 renown in 5 stays in the hours the batch's things began (the hour's other renown counts too; the batch's own is capped in sim/pursuits1.js and sim/wayfare.js).  
  _check:_ sim:places, the third batch  
  _where:_ src/sim/pursuits1.js
- **rival layouts** · 80 halls built (40 guilds at two ranks): 50 laid out the other way about, every one crossed by the raiders to the hall and the stair, every door onto floor, each the same built twice and none like another.  
  _check:_ data:rival compounds laid out their own way (iq-m5-306)  
  _where:_ src/sim/hallgrid.js
- **rivals** · 1 guilds, 45 days: 1 rival parties set out for the Company's dungeon, each from its own home along the roads.  
  _check:_ sim:rivals drawn to the Company's dungeon  
  _where:_ src/sim/rivals.js pullTo
- **road scenes** · Road events by staged and fired leg: foot>foot 14, coach>coach 5, foot>camp 4.  
  _check:_ sim:road events on the leg they were staged for  
  _where:_ src/sim/events.js
- **rules** · 162 rule lines in CLAUDE.md, 182 ledger entries: 168 held by checks (8 with a gap noted), 0 by eye only, 16 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-401); add them at release: node tools/savecompat.mjs --make .  
  _check:_ data:the save corpus and migrations  
  _where:_ tools/savecorpus/
- **scenefix204** · Road events by how the Company travels, the coach in a scene, the fade and the closing card; words that fit the hand; "on the way" only on the way: checked.  
  _check:_ data:road scenes by the way of travel, words that fit the hand  
  _where:_ src/sim/events.js
- **scenes** · Scene "jointsledge": a long bubble (57 letters): "Two guilds by my sledges. The wolves can count, they say."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene jointsledge)
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene toll)
- **scenes** · Scene "tourney": a long bubble (54 letters): "The Guild Tourney! The «G» against {foe}, for {round}!"  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene tourney)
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
- **seats** · In Greywater: 136 seats, 9 people sat down in 30 s (at most 7 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Saltmere: 428 seats, 93 people sat down in 30 s (at most 53 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Highmoor: 745 seats, 48 people sat down in 30 s (at most 23 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In Millbrook: 47 seats, 5 people sat down in 30 s (at most 5 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · In the Guild Quarter: 285 seats, 27 people sat down in 30 s (at most 26 at once).  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats watched: 1641; people who sat down: 182; faults: 0.  
  _check:_ live:anyone may sit on any seat  
  _where:_ src/view/seating.js
- **seats** · Seats in the registry: 39 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **sets look the part** · 53 full-set marks front and back, trims for every calling of each set's type, the mark only on a hero of its type, the call naming the set or SET COMPLETE!, tips and the page.  
  _check:_ data:sets look the part (iq-m5-305)  
  _where:_ tools/art/sets305.py
- **sets look the part** · A hero in a whole set noted once, for the feed and the talk.  
  _check:_ sim:a whole set noted once (iq-m5-305)  
  _where:_ src/sim/sets.js
- **sheets** · 85 sheets and 7 scenes in the table. Taps from the tab bar today: 3: couriers, wall, bestiary, deeds, fame, trophies, annals, tomes, warrecord, houses, allies, tourney, waitroom, handbook, settings, changelog, banner, ranks, rival, games, commission, buildq, lodgings, curios, runcard, calendar, graid, beyond, fitpick; 2: charter, guildgroup, epic, ledger, treasury, household, notices, collections, recent, gate, raids, works, auction, build, room, vault, forge, ghero, muster, squad, bonds, recruits, stash, relics, finder, company, site, place, group, feed, unending, hunts, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 21 sheets used often at two taps or fewer, every sheet at three or fewer.
- **sights** · Through the trip engine, 120 days from Highmoor: 17 stops planned, 17 reached; the sights by the planner over 480 journeys: 157 stops (whitehorse 14, ninemaids 15, blacksands 15, ashlow 15, drownedtower 12, slaggiant 15, gullhole 14, stbrede 12, kellwood 5, wykehall 9, beaconhill 16, gulllighthouse 15).  
  _check:_ sim:sights: the Steward stops only on the way, never twice a month, capped (iq-m5-309)  
  _where:_ src/sim/sights.js
- **sights** · 12 sights and 6 hamlets placed, drawn, tipped and talked of.  
  _check:_ data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309)  
  _where:_ src/sim/sights.js
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _check:_ data:numbers the user signed off  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 245 cast skills, each its own animation: the closest pair (c_renew, p_light) shares 73% of its shapes (fails at 75%).  
  _check:_ data:every skill its own animation  
  _where:_ src/view/spellbook.js
- **skill fx** · 271 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 0.97% of a dark view near white (r_ghost); 113 foe moves each drawn, warnings red and orange, theirs never gold.  
  _check:_ data:skill and foe effects  
  _where:_ src/view/spells.js
- **squads** · Squads take a free healer, trade for one at home, and still form without one.  
  _check:_ sim:squads prefer a healer seat  
  _where:_ src/sim/squads.js form
- **stillness** · The watchdogs: 1528 runs and maps watched (findings from 0 checks: none), 24928 units watched over 4019710 ticks: still with no reason 0, sprinting 0, never noticing 0, another party standing by 0, fights stalled 0; the way forced 0 times.  
  _check:_ live:the watchdogs: summary  
  _where:_ src/sim/watchdog.js, src/sim/progress.js
- **straggle** · Contracts watched: 21; heroes left behind past 20 s: 0; the longest anyone was over 12 tiles behind: 5 s; regrouped by the last resort: 1.  
  _check:_ live:nobody left behind  
  _where:_ src/sim/run.js
- **stride** · dungeons, heroes exploring: 1001 steps at about 2.8 m/s (1.76 tiles a second; run 50% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 16.1 (95th 21.2); the feet at most 5.6 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, foes: 117 steps at about 2.5 m/s (1.56 tiles a second; run 5% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 9.5 (95th 19.9); the feet at most 4.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, beasts and crawlers: 768 steps at about 3.5 m/s (2.22 tiles a second; run 2% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 19.9); the feet at most 4.6 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · dungeons, heroes in a fight: 464 steps at about 4.5 m/s (2.81 tiles a second; run 86% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 13.0 (95th 22.0); the feet at most 6.1 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, heroes on the road: 469 steps at about 3.2 m/s (2.00 tiles a second; run 91% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 18.4 (95th 21.2); the feet at most 5.0 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · road scenes, people and foes on the road: 59 steps at about 4.9 m/s (3.05 tiles a second; run 56% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 10.4 (95th 18.4); the feet at most 5.6 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, defenders in a raid: 269 steps at about 5.0 m/s (3.13 tiles a second; run 95% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.5 (95th 22.0); the feet at most 6.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · a raid, raiders: 943 steps at about 4.2 m/s (2.64 tiles a second; run 97% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 17.9 (95th 22.1); the feet at most 5.6 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, townsfolk: 843 steps at about 2.2 m/s (1.39 tiles a second; run 9% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 24.2 (95th 31.0); the feet at most 4.7 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · towns, animals in town: 409 steps at about 0.9 m/s (0.55 tiles a second; run 31% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 11.7 (95th 31.0); the feet at most 5.2 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · the Guild Quarter, animals in the Quarter: 223 steps at about 1.8 m/s (1.12 tiles a second; run 97% of the time): a foot's drift 0.0 px a step (95th 0.0, worst 0.0); the old rig 20.6 (95th 52.3); the feet at most 5.5 px from the hips (99th).  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · The stride check could not build the forward camp here (it wants a browser; its walkers go by the same view/steady.js and rig as a town's): document is not defined  
  _check:_ live:feet never slide  
  _where:_ src/view/rig.js
- **stride** · The realm map's walkers at 1.9 map px a second: a foot's drift 2.5 px a step at the 95th centile, 0.31 px for each pixel covered (the old seven frames a second: 4 a step, 3.18 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's walkers at 1.4 map px a second: a foot's drift 2.5 px a step at the 95th centile, 0.3 px for each pixel covered (the old seven frames a second: 4 a step, 4.5 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's riders and mules at 3.6 map px a second: a foot's drift 1 px a step at the 95th centile, 0.25 px for each pixel covered (the old seven frames a second: 1 a step, 0.49 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · The realm map's riders and mules at 0.84 map px a second: a foot's drift 1 px a step at the 95th centile, 0.24 px for each pixel covered (the old seven frames a second: 2 a step, 3.65 a pixel).  
  _check:_ live:feet never slide  
  _where:_ src/view/realmmap.js
- **stride** · a townsperson (1.4 tiles a second): walks, 0.35 tiles a step (8 px across the screen), 4.0 steps a second, the feet up to 4.4 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **stride** · a hero exploring (1.9): runs, 0.60 tiles a step (13 px across the screen), 3.3 steps a second, the feet up to 4.8 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **stride** · a hero in a fight (2.8): runs, 0.67 tiles a step (15 px across the screen), 4.3 steps a second, the feet up to 5.4 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **stride** · a slow stroll (0.6): walks, 0.27 tiles a step (6 px across the screen), 2.3 steps a second, the feet up to 3.3 px either side.  
  _check:_ live:feet never slide  
  _where:_ src/view/rigdata.js
- **swap** · Changes to the extra seats played in 13 situations, no breaks. hall (at the hall): Ysolde Marr with the Company after 1 h, Pell Ashdown away from it after 1 h and home after 1 h; town (resting in fernhythe): Ysolde Marr with the Company after 35 h, Pell Ashdown away from it after 35 h and home after 50 h; sitecamp (camped at catacombs): Ysolde Marr with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 14 h; delve (inside a dungeon): Ysolde Marr with the Company after 29 h, Pell Ashdown away from it after 29 h and home after 33 h; road (on the road): Ysolde Marr with the Company after 115 h, Pell Ashdown away from it after 115 h and home after 119 h; carried (with the one leaving carried wounded): Ysolde Marr with the Company after 14 h, Pell Ashdown away from it after 14 h and home after 15 h; healers (with the one leaving away with the healers): Ysolde Marr with the Company after 4 h, Pell Ashdown away from it after 1 h and home after 80 h; onsquad (with Corwen Lisle out on a squad's contract): Corwen Lisle with the Company after 11 h, Pell Ashdown away from it after 11 h and home after 12 h; camp (at the forward camp highmoor): Ysolde Marr with the Company after 26 h, Pell Ashdown away from it after 26 h and home after 47 h; twice (camped at catacombs): Garran Holt with the Company after 10 h, Pell Ashdown away from it after 10 h and home after 15 h; add (added resting in fernhythe): Ysolde Marr with the Company after 59 h, nobody leaving; empty (emptied resting in fernhythe): nobody new, Pell Ashdown away from it after 1 h and home after 33 h; six (camped at catacombs): Ysolde Marr with the Company after 8 h, Pell Ashdown away from it after 8 h and home after 12 h.  
  _check:_ sim:the extra seats in every situation  
  _where:_ tools/police/swap.mjs
- **swap** · Contracts with five and six (the larger dungeons where they grow) finish, every line names only who is there.  
  _check:_ live:contracts with five and six  
  _where:_ tools/police/swap.mjs
- **swap** · Larger dungeons for five or six: 49 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 139 for six.  
  _check:_ data:a Company of six: seats, founders  
  _where:_ src/sim/trip.js bigOf
- **tactics** · Line-ups 8 at Grades 5: 768 plans, 86% of blows on the called foe, 1% of rethinks leave a living focus, longest fight 32 s; foe archers at the back line 0% (I, II) and 53% (V up), brutes at the front 98%; 8 line-ups planned for, 17 paths.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Several parties: 21995 ally-ticks teamed up, 954 foe-ticks on the allies (the foes reckon with them), the Company's lanes blocked by an ally 7.8% of 11240 shooting ticks; a rival's brawl fought; 10 road fights, 150 plans; 2 raids planned for.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · The ground: 4 line-ups at Grades 3, 5, Careful with Hold the doorways and Steady, 515 fights: 6 pulls and 14 passages held (3 line-ups), 148 s held, 30 regroups (joined, chased, hurt); a friend standing in the firing lane 8.7%, the back line in cover 53.6%, the cleric 2.8 paces from the tank; foes: 967 ticks screened, 1371 ticks hanging back, 36 flights.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Freezes and retreats: 6 contracts (3 at level, Grades 5; 3 four levels under with three heroes), 55 fight-minutes: 0 group freezes, 0 heroes idle over 6 s, 0 left behind; wins 3 at level and 3 under; retreats tried 0 (in 0 contracts at level and 0 under), got clear 0; 23 stair reads, turned back 0 at level and 0 under.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **tactics** · Timing and leaders: 10 contracts (5 line-ups at Grades 5, 7, 11 paths): stuns in hard fights 80 (54% on danger); big skills kept 1830 times near 25 lairs, 262 spent in a master's or lieutenant's fight, 11% (13 of 120) still coming back when a master or lieutenant was met; 424 heavy blows on a marked foe, 5017 waits for a mark; 33 heals and wards ahead (13 met by the blow), 14 of 170 telegraphed blows met so; 95 masters' calls, servants on the called 70%; 1862 guard ticks, between 36%; 31 summonings by the back line; 15 road fights (0 lost), blades on the call 65%; 3 raids.  
  _check:_ live:the fight plan: every calling, several parties  
  _where:_ src/sim/tactics.js
- **talk bank moods** · 3715 bank lines read: every key a known mood or the situation's own; 296 written with a mood read as its nearest.  
  _check:_ data:talk bank moods the engine knows (iq-m5-307)  
  _where:_ src/sim/talkbank.js
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
- **talk everywhere** · 424 kinds of event in 33 families; every Company voice has fitting lines for 424, some for 0, none for 0.  
  _check:_ data:talk everywhere: every event kind has its row and its lines (iq-m5-307)  
  _where:_ src/sim/talkhook.js
- **talk147** · cleric (the newcomers in their first weeks): dungeon talk Brann 28%, Wren 17%, Odrin 14%, Brynja 26%, Mirela 16%; chatter Brann 21%, Wren 21%, Odrin 20%, Brynja 15%, Mirela 23%; newcomer lines 20 in the dungeon, 41 in the views; group exchanges 0 in the dungeon, 3 in the views.  
  _check:_ live:everyone in a Company of five or six speaks  
  _where:_ src/sim/talk.js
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
- **talk147** · A Company of five or six: 108 newcomer conversations (welcome 31, history 16, past 7, settling 28, friends 16, belong 10), 24 a cleric's (16 with the Paladin), 18 for five or six; views: 47 newcomer exchanges, 28 single lines, 12 group exchanges; muttering for rogue, warlock, bard, cleric.  
  _check:_ data:a Company of five or six talks  
  _where:_ src/sim/newtalk.js
- **talk326** · Talk over 14 days of a played guild: 1934 lines (road 47, dungeon 900, camp 613, town 328, hall 46); looking back 0.0% (worst span 0.0%), 0 memories, 0 come round inside 14 days; distinct lines a hundred: mean 96, worst 84; the talk proper 939 lines, looking back 0.0%, 713 distinct (counts only).  
  _check:_ sim:memories rare and earned, talk varied  
  _where:_ src/sim/talk.js, src/sim/chitchat.js, src/sim/mood.js, src/sim/talklines/friends.js
- **talk326** · Friends' talk: 704 lines and 368 exchanges (351 drifting on past their answer, 53 left hanging) over 5 places and 13 voices; 21 running jokes between particular heroes (counts only).  
  _check:_ data:friends' talk whole  
  _where:_ src/sim/talklines/friends.js
- **tenants and tales (iq-m5-188)** · New tenants in 25% of 12300 resettlings worked out.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/tales.js
- **tenants travel, tales settle (iq-m5-188)** · 2 sites held or sought by new tenants, 2 tales told, 1 settled, in the guilds played.  
  _check:_ sim:tenants travel, tales settle (iq-m5-188)  
  _where:_ src/sim/refill.js
- **the Armoury Plan, the south** · 58 contracts with the new sets worn and the southern uniques carried: 84 of 96 powers went off.  
  _check:_ live:the Armoury Plan, the south: every new power in a fight (iq-m5-353)  
  _where:_ src/sim/armouryfx.js
- **the atlas's pages** · 7989 sprites on the first page, 3727 on the second; each reads back from its own page.  
  _check:_ data:the atlas's pages: every sprite read back from its own page (G21)  
  _where:_ src/gfx/atlas-meta.js
- **the chase** · A copy for each hero of the type, the quest open until each has the whole set and again when one is lost; fitted armour and refitting, renewing within the limit, the forge's piece as chosen, the Steward's set plan never over your pick, one whole set at a time, the drop's chance unchanged.  
  _check:_ sim:the chase for sets: copies, refits, renewing, the Steward's plan (iq-m5-303)  
  _where:_ src/sim/sets.js
- **the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL)** · Rank E: guards s_cguard2, s_cguard1, the longest gap 0.0 s, Osric's work in his desk hours at the desk 100% (4 tasks).  
  _check:_ sim:the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL)  
  _where:_ src/view/hallmap.js
- **the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL)** · Rank B: guards s_cguard2, s_cguard1, the longest gap 0.0 s, Osric's work in his desk hours at the desk 100% (4 tasks).  
  _check:_ sim:the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL)  
  _where:_ src/view/hallmap.js
- **the five ticks (iq-m5-265)** · guilds played: 11 road tales heard, 9 settled on the roads travelled, 0 new tenants seen for themselves  
  _check:_ sim:the five ticks played (iq-m5-265)
- **the five ticks (iq-m5-265)** · 409 resettlings with new tenants: the news wrong about 29% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the grand vault** · a poor guild: 0 bars, reservecoffer 1, lockcage 1, chestpile 2, vaultarmour 1, vaultplinth 1, vaultdoor 1, treasurestand 2; a middling guild: 12 bars, reservecoffer 2, lockcage 1, chestpile 2, hoardmound 3, vaultplinth 2, vaultarmour 1, ingotstack 1, vaultdoor 1, treasurestand 2; a rich guild: 30 bars, reservecoffer 3, lockcage 1, chestpile 2, hoardmound 5, vaultarmour 1, vaultplinth 3, vaultrack 1, goldrack 2, ingotstack 1, vaultdoor 1, treasurestand 2.  
  _check:_ world:the grand vault drawn by the coffers (iq-m5-342)  
  _where:_ src/view/vaultdress.js
- **the great beasts (iq-m5-277)** · the Company hunting at rank D: 4 beasts, 4 cards, 3 hunts (3 won), 0 giants, rivals 0 kills in 0 tries; rivals hunting what the Company lets go: 4 beasts, 7 cards, 0 hunts (0 won), 0 giants, rivals 3 kills in 14 tries; the dragon at rank S: 6 beasts, 6 cards, 4 hunts (4 won), 0 giants, rivals 0 kills in 0 tries  
  _check:_ sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277)
- **the great beasts (iq-m5-277)** · a hunt (164.5 s, slain) and a guild's beasts over 20 days the same twice  
  _check:_ sim:the great beasts the same twice (iq-m5-277)
- **the great beasts (iq-m5-277)** · the fight's ranking: 5 hunts won, each naming its top five and best healer, the first's prize at the grade's best rarity and kept for them, the healer's lesser; another guild's winner takes it home; no XP or renown  
  _check:_ sim:the fight's ranking: harm, healing, prizes (iq-m5-289)
- **the great beasts (iq-m5-277)** · 84 battlefields built (14 kinds in six countries): large, walkable, three ways in or more, with cover; every beast's fields laid four ways (at most 64% alike) with its own spoor  
  _check:_ world:the great beasts' battlefields (iq-m5-277)
- **the great beasts (iq-m5-277)** · 18 kinds in three tiers, each with art, homes, fields, moves drawn and a trophy; tips, page, deeds, the end game's mark and the talk in place  
  _check:_ data:the great beasts: kinds, tiers, art, tips (iq-m5-277)
- **the guild growth G3 to G5 (iq-m5-218)** · Day 300: 3 other guilds at rank B or above; the top Frost Company S 589882, Golden Spears A 188440, Night Keys B 60861, Ash Pact C 17354.  
  _check:_ sim:several rival guilds grow, not one (iq-m5-334j)  
  _where:_ src/sim/rivals.js
- **the Guild Quarter grown tier by tier (iq-m5-336a)** · 12 rooms grow tier by tier on their own ground; the lodge sleeps on its loft.  
  _check:_ world:the Guild Quarter grown tier by tier, the lodge's loft (iq-m5-336a)  
  _where:_ src/sim/hallgrid.js
- **the Guild Quarter spread out (iq-m5-348)** · Seats against the roster: F t1/0: 8 beds, 30 seats (+6 high); F t5/3: 100 beds, 118 seats (+8 high); E t1/0: 8 beds, 30 seats (+8 high); E t1/0: 8 beds, 30 seats (+8 high); E t5/3: 100 beds, 118 seats (+8 high); D t1/0: 8 beds, 30 seats (+8 high); D t2/1: 44 beds, 74 seats (+8 high); D t5/3: 100 beds, 118 seats (+8 high); C t1/0: 8 beds, 30 seats (+10 high); C t3/2: 69 beds, 106 seats (+10 high); C t5/3: 100 beds, 118 seats (+10 high); B t1/0: 8 beds, 30 seats (+10 high); B t4/3: 96 beds, 118 seats (+10 high); B t5/3: 100 beds, 118 seats (+10 high); A t1/0: 8 beds, 30 seats (+10 high); A t5/3: 100 beds, 118 seats (+10 high); A t5/3: 100 beds, 118 seats (+10 high); S t1/0: 8 beds, 30 seats (+10 high); S t5/3: 100 beds, 118 seats (+10 high); S t5/3: 100 beds, 118 seats (+10 high).  
  _check:_ world:the Guild Quarter spread out, the great hall seating the roster (iq-m5-348)  
  _where:_ src/sim/hallgrid.js
- **the Guild Quarter spread out (iq-m5-348)** · 6 saves of iq-m5-289 and iq-m5-290 laid into the spread Quarter and played.  
  _check:_ live:old saves laid into the spread Quarter (iq-m5-348)  
  _where:_ src/sim/hallgrid.js
- **the guild's guards on their rounds (iq-m5-336a)** · Rank B: 2 guards, 73 greetings, corners 9/9, the longest stand 0 s.  
  _check:_ live:the guild's guards on their rounds (iq-m5-336a)  
  _where:_ src/view/hallmap.js
- **the guild's guards on their rounds (iq-m5-336a)** · Rank S: 4 guards, 79 greetings, corners 8/9/9/9, the longest stand 0 s.  
  _check:_ live:the guild's guards on their rounds (iq-m5-336a)  
  _where:_ src/view/hallmap.js
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the mass grammar** · 19 Quarter buildings shaped by their masses at tier V, every mass inside its footprint; homes keep the old box.  
  _check:_ data:the mass grammar: masses inside their footprints (iq-m5-306)  
  _where:_ src/world/masses.js
- **the north lit (N9b)** · 10 northern figures lit from the upper left across their bodies.  
  _check:_ data:the north lit (N9b)  
  _where:_ tools/art/north9b.py
- **the north's sets** · 14 of 14 powers went off in played contracts.  
  _check:_ live:the north's sets in played contracts (R8)  
  _where:_ src/sim/armouryfx.js
- **the north's sets I** · 12 northern sets: each power plays as its card says, each quest in its region, every piece drawn.  
  _check:_ data:the north's sets I: each power plays, each quest in its region, every piece drawn (G21)  
  _where:_ src/sim/setdata.js
- **the north's uniques and named epics** · 12 northern uniques each in its region on its base, their powers playing; 24 named epics, four a region, each its master's own; every piece drawn.  
  _check:_ data:the north's uniques and named epics: each held to its region and base, each new power played, each named epic its master's own, every piece drawn (G22)  
  _where:_ src/sim/uniquedata.js
- **the old painting** · 1194 buildings in seven places, every one through the range composer but the great cities' landmarks.  
  _check:_ world:every building on the range composer (BLD-RE)  
  _where:_ src/view/rangeart.js
- **the path's second step (iq-m5-319)** · Six contracts at Grade V: 17 of 18 carried skills cast (343 casts), the same twice; the moment marked once at rest.  
  _check:_ sim:the path's second step: every form skill cast, the moment at rest (iq-m5-319)  
  _where:_ src/sim/pathforms.js
- **the path's second step (iq-m5-319)** · The widest path's dungeon header is 181 units today; every form's held to 181.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/view/calling.js
- **the path's second step (iq-m5-319)** · 18 higher forms, each its own title, two skills, cast, icons and look front and back.  
  _check:_ data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319)  
  _where:_ src/sim/pathforms.js
- **the phoenix (iq-m5-337e)** · the cycle holds: nest where it fell, risen on day 26 after with 2 beasts between, one answer, the Flame at rank S burning down unhunted, a rival's kill, Emberlings only where they belong  
  _check:_ sim:the phoenix: the nest, the rising, the Undying Flame, rivals, Emberlings (iq-m5-337e)
- **the phoenix (iq-m5-337e)** · four hunts of the grown bird (4 slain, 4 pyres, never two in a fight), the Flame the same twice, 84 Emberlings met and 33 rose once from their ash  
  _check:_ live:the phoenix: the pyre once a fight, an Emberling's rise (iq-m5-337e)
- **the phoenix (iq-m5-337e)** · two forms, their moves, the Eyrie and its spoor, prizes, curios, trophies, deeds, tips, the page and the talk in place  
  _check:_ data:the phoenix: forms, moves, the Eyrie, prizes, deeds, tips (iq-m5-337e)
- **the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)** · 12 Quarters laid and looked over: runs, rugs and the trophy hall.  
  _check:_ world:the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b)  
  _where:_ src/view/hallmap.js
- **the Quarter's lights** · Rank F: {"door":1,"lane":0,"square":0,"greens":0,"brazier":1,"founders":2}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank E: {"door":19,"lane":33,"square":0,"greens":0,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank D: {"door":24,"lane":33,"square":4,"greens":0,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank C: {"door":25,"lane":32,"square":4,"greens":5,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · Rank A: {"door":43,"lane":26,"square":4,"greens":3,"brazier":2,"founders":0}, every lamp a real light, lit by night and out by day.  
  _check:_ world:the Quarter lit at night, every lamp a real light (iq-m5-306)  
  _where:_ src/view/quarterlights.js
- **the Quarter's lights** · The lights are the view's alone: the sim's hall grid is unchanged.  
  _check:_ sim:the Quarter's lights are the view's alone (iq-m5-306)  
  _where:_ src/sim/hallgrid.js
- **the ranges** · 379 town buildings as ranges, each inside its footprint, no roof past 6.4 cells across, a door on every front.  
  _check:_ data:town buildings as ranges, never one great roof (R10b)  
  _where:_ src/view/rangeart.js
- **the roadmap ledger** · 245 lines, 29 designs covered.  
  _check:_ data:the roadmap ledger  
  _where:_ docs/roadmap-ledger.md
- **the sweep: a scene's edge in its country** · the margin laid over the background's fill.  
  _check:_ static:the sweep: a scene's edge in its country  
  _where:_ src/view/world.js
- **the sweep: bosses and mobs in 3D** · 311 monster sprites on both pages read for their bands and fills.  
  _check:_ data:the sweep: bosses and mobs in 3D  
  _where:_ tools/police/sweep7.mjs
- **the sweep: names over a huddle** · 5 heroes a pace apart: every name clear of every bar and every other name.  
  _check:_ data:the sweep: names over a huddle  
  _where:_ src/view/world.js
- **the sweep: nobody inside furniture** · 3 towns and Quarters ticked a day, 15230 walkers looked at.  
  _check:_ world:the sweep: nobody inside furniture  
  _where:_ src/view/citymap.js
- **the treasure room** · The treasure room follows what it holds (more gold, more coin; a raid, less), the walkway is kept and the raid's map is unchanged.  
  _check:_ world:the treasure room filled by what it holds (iq-m5-311)  
  _where:_ src/view/vaultdress.js
- **the trophy hall** · Every trophy placed, the finest nearest the door, the chest only for what nothing can hold (the trophy hall holds 1000043 at tier 1, 1000066 at tier 2, 1000074 at tier 3, 1000085 at tier 4, 1000117 at tier 5).  
  _check:_ data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l)  
  _where:_ src/view/trophyplace.js
- **the trophy hall** · Trophies shown once each (37), the cases of smaller finds, the grand piece, each story told; the vault's talk in every voice.  
  _check:_ data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311)  
  _where:_ src/view/hallmap.js
- **the water lapping** · The realm map: 543 lap points on its rivers and lakes over the chunks looked at; 14 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **through** · Contracts watched: 2; puzzles opened: 12; left not gone through: 0.  
  _check:_ live:through the door it opened (iq-m5-336h)  
  _where:_ src/sim/run.js
- **tolls** · 15 toll scenes where the Company would not or could not pay: it turned back every time. On the road, 10 of 10 went round (2 by another road, 8 by a track round the chain), 0 to 5.6 hours more, and 10 reached where they were going.  
  _check:_ live:a toll not paid goes round  
  _where:_ src/sim/trip.js tollRound, src/sim/scene.js toll, src/sim/run.js leave
- **tomes and deeds (iq-m5-312)** · 4 tomes (2 on the shelf) and 7 deeds done, each with its hero and day; nothing unlearned named on the sheet or in its tips; nothing left counted; nothing written; an old save and 20 saves of the corpus read back the same  
  _check:_ sim:tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312)  
  _where:_ src/sim/tomebook.js
- **tomes and deeds (iq-m5-312)** · TOMES AND DEEDS under COLLECTIONS, its row, its tips and its talk; no boon; a new guild's book names nothing unlearned and counts nothing left  
  _check:_ data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312)  
  _where:_ src/sim/tomebook.js
- **town life** · 40 activities played: the card matched what was seen 100% of the time; the longest stretch doing nothing said 0.5 s.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Greywater by day: townsfolk with a trade at it or on the way 85% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · Highmoor by day: townsfolk with a trade at it or on the way 75% of the time.  
  _check:_ live:town life: doing what they say  
  _where:_ src/view/perform.js
- **town life** · 22 businesses played in towns: the business, then the rest of the stint spread over what is done there.  
  _check:_ live:town life: business, then a spread  
  _where:_ src/view/perform.js
- **town life** · Greywater: 19 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 100%, gone at two 100%; 10 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · Highmoor: 49 staff with hours; at work while open 100%, closed up and gone by half an hour after closing 98%, gone at two 100%; 42 buildings shut at two, every light out.  
  _check:_ live:town life: staff keep their hours  
  _where:_ src/view/perform.js
- **town life** · Flicker in towns over 49.4 person-minutes (Greywater's square by day 61 people; Highmoor's market at noon 106 people; the Drowned Lantern at night 55 people): order 0.24, facing 0.75, pose 0.83, jitter 14.55 a person-minute.  
  _check:_ live:town life: no flicker  
  _where:_ src/view/steady.js
- **town life** · 208 performances for 206 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **trades of their own** · 72 shop builds (9 trades, 4 footprints, both door sides): each inside its footprint, its door to its own street, no two trades alike.  
  _check:_ data:trades of their own (iq-m5-403)  
  _where:_ src/view/rangeart.js
- **treasury** · the player's hand, seed 6100, 30 days: spent works 17,522, rebuild 4,055, chapter 49,415, games 19,293, commission 19,400, scar 2,694, auction 28,360, crusade 50,000, village 175,142, roads 77,291, monument 96,373, wings 81,706, estates 61,782, livery 21,555, trainer 6,736, squire 680, scholars 8,083, patron 40,417, ventures 10,508; works 4 finished; chapter houses 1; commissions done 1; auctions 4; Games 1; crusade 50,000 paid; renown from the Treasury 5.  
  _check:_ sim:the Treasury  
  _where:_ the player's hand, seed 6100
- **treasury** · the Steward by the Build Purse, seed 7077, 30 days: spent works 25,839, chapter 47,302, games 34,151, village 525,426, roads 46,928, monument 53,890, wings 169,372, estates 246,020, livery 146,851, fort 33,682; works 4 finished; chapter houses 1; commissions done 0; auctions 4; Games 2; crusade 0 paid; renown from the Treasury 13.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Build Purse, seed 7077
- **treasury** · the Steward by the Arm Purse, seed 8054, 30 days: spent commission 118,326, auction 157,160, trainer 28,291, squire 2,300, scholars 32,334; works 0 finished; chapter houses 0; commissions done 3; auctions 4; Games 0; crusade 0 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Arm Purse, seed 8054
- **treasury** · the Steward by the Save Purse, seed 9031, 30 days: spent auction 26,945, crusade 2,828, ventures 21,016, insure 840; works 0 finished; chapter houses 0; commissions done 0; auctions 4; Games 0; crusade 2,828 paid; renown from the Treasury 0.  
  _check:_ sim:the Treasury  
  _where:_ the Steward by the Save Purse, seed 9031
- **treasury** · Save, 40 days with a relic lot every week: the Steward bid on 2 (seasons 2), won 1.  
  _check:_ sim:the Steward's relic bid under Save  
  _where:_ src/sim/auction.js stewardRelicBid
- **types** · 3 Grade V contracts with sets worn by path (a Ravager, a Pyromancer, a Beastmaster): 4 set powers went off.  
  _check:_ live:set powers by type in a fight (iq-m5-302)  
  _where:_ src/sim/run.js
- **types** · Five types: nine callings at home, eighteen paths placed once; every set's power for its whole type and no other; no old bonus lost; readings by seat the same size; migration 6 records types and cuts.  
  _check:_ data:the five types of hero, no old bonus lost (iq-m5-302)  
  _where:_ src/sim/types.js
- **ui** · 2 contracts: 122 chronicle lines read at the iPhone 16 Pro's width, the longest 2 lines.  
  _check:_ sim:the chronicle in three lines  
  _where:_ src/view/hud.js ticker
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **ui** · The camp framed: 14 camps on 2 phones, every piece and person inside the space between the header and the foot at zoom 1.00 to 2.00, its middle in the middle, held still.  
  _check:_ data:the camp framed on the phones and held still (iq-m5-285)  
  _where:_ src/view/campframe.js
- **ui** · iq-m5-333: zoom in quarters, the belt tight, names over heads at a third in fights, the HEROES list, five feed lines, portraits from the gear, the wagon's file and the packs by length all read right.  
  _check:_ data:iq-m5-333: zoom in quarters, the belt, the names over heads, the HEROES list, the wagon's file, the feed's five lines, portraits from the gear (iq-m5-333)  
  _where:_ tools/police/ui333.mjs
- **ui** · The dungeon card reads its master whole: 203 names at four widths (2436 cases).  
  _check:_ data:the dungeon card reads its master whole (iq-m5-289)  
  _where:_ src/view/masterline.js
- **ui** · Tap areas: 2149 buttons grown on 400 random screens, none overlapping or off the screen.  
  _check:_ data:tap areas grown, never shared  
  _where:_ src/view/tapslop.js
- **ui** · The speed box shows on every screen where game time runs (hallmap, realm, town, camp, bivouac, scene, run, war).  
  _check:_ static:the speed box wherever game time runs (iq-m5-290)  
  _where:_ src/view/hud.js
- **ui** · The sweep's finds hold: the struck camp's card, the welcome card clear of the region names, the booth's boarded back, the camp's words by the hour.  
  _check:_ data:the visual sweep's finds hold (iq-m5-290)  
  _where:_ tools/police/sweep290.mjs
- **ui** · The kit refreshed: rope and antidotes packed by length with words, tips and icons; nine slots on the belt at most, the key only while held.  
  _check:_ data:the kit refreshed: rope, antidotes, nine slots, the key only while held (iq-m5-334t)  
  _where:_ tools/police/kit334t.mjs
- **ui** · Numbers tinted whole: ranges, codes and wrapping checked; 180 item card ranges tinted whole.  
  _check:_ data:numbers and ranges one colour, whole  
  _where:_ src/gfx/legible.js
- **ui** · The quest book is one tap from the Company's card everywhere, the Guild screen and HEROES (2 taps from the tab bar).  
  _check:_ data:the quest book one tap from where you look (iq-m5-289)  
  _where:_ src/view/sheets.js
- **ui** · THE GUILD'S BONDS: a row, a tile, three ways in, 2 taps from the tab bar, 14 tips with a HOW and a handbook page.  
  _check:_ data:the guild's bonds: the sheet's ways in and its words (iq-m5-292)  
  _where:_ src/view/bondsheet.js
- **ui** · INSTINCTS on the hero page, its tip plain: the calling's own moves, always used; skills learned, four carried.  
  _check:_ data:the hero page's INSTINCTS (iq-m5-289)  
  _where:_ src/view/hud.js
- **ui** · The decision cards' buttons were not pressed (serve the folder and set PORT to include it).  
  _check:_ live:decision cards' buttons pressed  
  _where:_ tools/cardpress113.cjs
- **waits** · What waits: 12 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes, form on heroes, rift on map, season on guild, pact on guild); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **walk** · Walking watched: 78.8 min; bunched 6.3%, lockstep 0.7%, crossings 0.18 a minute, starting or stopping together 20.2%.  
  _check:_ live:the party walks like people  
  _where:_ src/sim/run.js
- **wandering streets** · 44 of 50 towns with wandering main streets, their whole width every row, no service lost and their homes kept.  
  _check:_ data:wandering main streets (iq-m5-403)  
  _where:_ src/view/citymap.js
- **war** · In the game: day 3 lost, day 16 lost, day 34 lost.  
  _check:_ sim:the Ashfall War in the game: gathered, marched, won or lost (AW5)  
  _where:_ src/sim/war.js, src/sim/wartac.js, src/sim/warfield.js
- **war** · A full force at level 88 won 6 of 8, 23.5 minutes on average; 2 orders of breaking.  
  _check:_ sim:the Ashfall War played to its end (AW2, AW3)  
  _where:_ src/sim/war.js, src/sim/wartac.js, src/sim/warfield.js
- **war field** · Fields: broken+road+village, broken+ford+road, village+broken+road, broken+road, village+ford+road.  
  _check:_ world:the Ashfall War's field (AW1)  
  _where:_ src/sim/war.js, src/sim/wartac.js, src/sim/warfield.js
- **water** · Afloat: 149 events in 300 river journeys (about 3.9% an hour), 190 in 300 sea journeys (about 2.0% an hour, capped a journey).  
  _check:_ sim:events on water journeys (iq-m5-256)  
  _where:_ src/sim/events.js
- **wear** · 2 guilds, 12 days, hard wear laid on: 17 contracts set out for, 0 heroes set out with light wear, 0 hours the Company was held by gear past fit, 0 picks of a contract while worn.  
  _check:_ sim:worn gear fit to fight  
  _where:_ tools/police/wear92.mjs
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 313571 pixels fell, 0 inside; 130400 puddles, 0 inside.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · The frame-by-frame weather check was skipped (serve the folder and set PORT to include it).  
  _check:_ live:weather frame by frame  
  _where:_ tools/weathershots94.cjs
- **white-out** · No game server on port 8765: the white-out frames were not watched (tools/washout116.cjs).  
  _check:_ live:never a white-out in a fight  
  _where:_ tools/washout116.cjs
- **world** · 793 older journeys compared with the build before the band: every one unchanged (hours, fares and legs).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northhours.mjs
- **world** · Cragfoot: 20 buildings (inn, tradepost, stables, shrine, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Fernhythe: 18 buildings (inn, tradepost, shrine, apothecary, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Larkspire: 60 buildings, 9 giant trees, 4 tree-halls, 19 walkway spans, 40 lantern posts, 1 falls.  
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
- **world** · Cinderhold (mining): a great city 212 cells across, 204 buildings in its quarters (craft 12, miner 57, mid 83, poor 43); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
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
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 23 lasting places.  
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
- **world** · The realm's roads cross its rivers at 6 places, every one out in the country, clear of the towns' own bridges.  
  _check:_ world:places as built  
  _where:_ src/sim/roads.js
- **world** · Greywater (town): a Cult raid burns 2 buildings and 5 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 5 buildings and 11 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 6 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 13 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its south side (37 cells): 11 houses, 6 of them for the households whose houses were bought for the guild's works in the core; in it, for want of a central plot: bellfoundry; 18 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 3 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 5 places built with every building heroes use; 18 of those buildings in their place's core; 4 places grew a quarter to rehouse households.  
  _check:_ world:places grow  
  _where:_ src/world/grow.js
- **world** · Grandeur: the capital 352 cells across with 540 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 137878 drop pixels drawn, none over a room's inside.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/weather.js
- **world** · 9 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/citymap.js lodgeFor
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
- **world** · The dungeons' first 3D pieces: 51 columns and anvils across 6 floors.  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/catalogue.js
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 93 (repeats -7); Cinderhold (mining) 96 (repeats -4); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 ().  
  _check:_ world:the World Builder's bar for every town  
  _where:_ tools/police/towns86.mjs
- **world** · Standing dressing by the room's kind (iq-m5-209): 132 floors, 1770 rooms, 0.62 standing pieces a room (8.3 a floor), 66% of rooms bare; 5.2 ms a floor (worst 28), 39 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · places' own looks: 23 lasting places in 9 styles, every set of looks its own; 37 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-269)
- **world** · Dungeon dressing (view only): 30 floors, 89 flat pieces and 10.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40, famtable 0.42, feasttable2 0.40, feasttable5 0.40, feasttable8 0.40, hightable3 0.42, hightable8 0.42 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · The camp struck: in 18 camps nobody stands inside another while they pack and load.  
  _check:_ sim:the camp struck: nobody stands inside another (iq-m5-290)  
  _where:_ src/view/campstrike.js
- **world** · Striking the camp: 19 camps struck before they go, 15 to 45 s at the scene's pace: everyone up, every bedroll rolled and carried, the fire doused, the canvas down, the load on.  
  _check:_ sim:the camp struck before they go (iq-m5-285)  
  _where:_ src/view/campstrike.js
- **world** · Realm scale: 11 riverboat runs, 14 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _check:_ world:realm map scale  
  _where:_ src/world/rules.js
- **world** · The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.  
  _check:_ static:the realm map fills when zoomed out  
  _where:_ src/view/realmmap.js
- **world** · Sitters on their seats: 378 spots on 39 kinds of seat in every facing, the hips on the seat at its height, drawn over a seat with no back from either side, behind only a backrest.  
  _check:_ world:sitters on their seats, every seat and facing (iq-m5-285)  
  _where:_ src/world/seats.js
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js
- **world** · Sleepers in their beds: 16 beds (f_bunk, f_cot, f_massage, f_bedroll) in every facing, the head on the pillow, the body and blanket inside the bed, drawn after its base.  
  _check:_ world:sleepers in their beds, every bed and facing (iq-m5-285)  
  _where:_ src/view/bedlay.js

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

**The slowest ten:** live:the fight plan: every calling, several parties 374.4 s; live:floor loot never left or taken twice 306.7 s; live:the callings in a fight 270.4 s; sim:grand camp: the followers at the way in by day and the camp by night, never in a fight 223.2 s; live:dungeon nights by the realm's clock (iq-m5-324b) 213.1 s; live:life steal shown, never changing a fight 189.4 s; live:epic journeys: the pilot played to its end 172.0 s; world:the new country (iq-m5-187) 145.4 s; sim:the Treasury 141.3 s; sim:guilds together: every flow, and weeks of pacts (iq-m5-291) 134.4 s.

**Over budget (5):** static:code: no undefined names 17.1 s of 15 s; live:the callings in a fight 270.4 s of 240 s; live:floor loot never left or taken twice 306.7 s of 240 s; sim:grand camp: the followers at the way in by day and the camp by night, never in a fight 223.2 s of 150 s; live:the fight plan: every calling, several parties 374.4 s of 240 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.0 | 15 | 4 |
| static:language: the source's words | 0.8 | 15 | 0 |
| data:language: every table and tip | 3.0 | 30 | 2 |
| data:language: talk for every new feature | 20.2 | 30 | 1 |
| data:numbers the user signed off | 0.0 | 30 | 1 |
| static:time waits for decisions | 0.0 | 15 | 0 |
| static:the realm map's crowd budget | 0.0 | 15 | 0 |
| static:a native app's feel | 0.0 | 15 | 0 |
| static:no model identifiers | 0.3 | 15 | 0 |
| static:the table of sheets and their reach | 0.2 | 15 | 1 |
| static:the UI guards wired | 0.0 | 15 | 0 |
| data:tap areas grown, never shared | 0.0 | 30 | 1 |
| data:one number formatter | 0.0 | 30 | 1 |
| static:numbers grouped by the formatter | 0.0 | 15 | 0 |
| data:the cloud never asks needlessly (iq-m5-289) | 17.3 | 30 | 0 |
| data:the changelog | 0.0 | 30 | 0 |
| data:every place and effect has a sound | 0.0 | 30 | 0 |
| static:the sound settings and the Sound page | 0.0 | 15 | 0 |
| data:numbers and ranges one colour, whole | 0.0 | 30 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 15 | 0 |
| data:scenes and portraits: the rig, the layouts, the tips | 2.6 | 30 | 1 |
| static:scenes and portraits: drawn where they belong | 0.0 | 15 | 0 |
| static:language: no dead ends | 0.1 | 15 | 1 |
| data:what waits for you | 1.6 | 30 | 1 |
| static:text rules | 0.7 | 15 | 50 |
| static:code hidden by a line comment | 0.7 | 15 | 0 |
| static:code: no undefined names | 17.1 | 15 | 0 |
| static:art references | 2.1 | 15 | 0 |
| static:offline shell and version | 0.0 | 15 | 0 |
| static:every file parses | 19.8 | 30 | 0 |
| static:handoff code map | 0.1 | 15 | 127 |
| data:events and scenes | 0.0 | 30 | 10 |
| data:tooltips | 0.4 | 30 | 99 |
| data:how and the handbook | 0.1 | 30 | 204 |
| static:tooltip keys | 0.0 | 15 | 0 |
| data:services, camps, couriers | 0.3 | 30 | 0 |
| data:household and pack | 0.0 | 30 | 0 |
| data:gear and care | 0.0 | 30 | 0 |
| data:worn gear fit to fight | 0.0 | 30 | 0 |
| data:skill and foe effects | 10.4 | 30 | 1 |
| data:grander casts (iq-m5-308) | 0.0 | 30 | 1 |
| data:every skill its own animation | 5.1 | 30 | 1 |
| data:heroes and fights (iq-m5-137) | 0.4 | 30 | 1 |
| data:the rig and scale | 0.0 | 30 | 0 |
| data:the callings | 0.0 | 30 | 0 |
| data:places, curios, signatures | 0.0 | 30 | 1 |
| data:story arcs | 0.0 | 30 | 0 |
| data:skills | 0.0 | 30 | 0 |
| data:monsters | 0.0 | 30 | 0 |
| data:world and roads | 0.2 | 30 | 0 |
| data:heroes, people and gear (iq-m5-082) | 0.0 | 30 | 1 |
| data:armour by type (iq-m5-242) | 0.0 | 30 | 1 |
| data:true backs (iq-m5-195) | 1.0 | 30 | 1 |
| data:monster backs (iq-m5-209) | 1.8 | 30 | 1 |
| data:how a curio is found, on its page | 0.0 | 30 | 1 |
| data:gear G1: bases, the card, the haul | 7.6 | 30 | 4 |
| data:gear G2: affixes, bosses, traits, the Steward | 0.1 | 30 | 6 |
| data:gear G3: powers, the Roll, the art | 0.1 | 30 | 7 |
| data:item sets: six sets, bonuses, tips, art | 0.1 | 30 | 70 |
| static:every gear name its own (iq-m5-302) | 0.1 | 15 | 1 |
| data:the Armoury Plan, the south: powers played, art, tips, names (iq-m5-353) | 0.3 | 30 | 0 |
| data:the name is the look (iq-m5-304) | 0.0 | 30 | 1 |
| data:sets look the part (iq-m5-305) | 0.0 | 30 | 1 |
| data:the five types of hero, no old bonus lost (iq-m5-302) | 0.1 | 30 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | 0.0 | 30 | 0 |
| data:item sets: their talk | 0.0 | 30 | 1 |
| data:Brynja, her name and voice | 0.3 | 30 | 1 |
| data:talk by mood | 0.1 | 30 | 1 |
| world:signature buildings | 5.4 | 60 | 0 |
| data:the Treasury | 23.4 | 30 | 1 |
| data:relics | 0.0 | 30 | 0 |
| data:places' scenes and legends | 0.9 | 30 | 0 |
| world:the scenes' maps | 0.0 | 60 | 0 |
| data:places, the second batch | 0.0 | 30 | 0 |
| world:the second batch's buildings | 6.7 | 60 | 0 |
| data:places, the third batch | 0.5 | 30 | 0 |
| world:the third batch's buildings | 0.1 | 60 | 0 |
| data:the sites' masters | 0.0 | 30 | 69 |
| data:the new monster families | 0.0 | 30 | 1 |
| data:the epic quests' foes and puzzles | 0.0 | 30 | 1 |
| data:the unlock ladder | 0.0 | 30 | 0 |
| data:dungeon puzzles | 0.0 | 30 | 4 |
| world:sprawling floors | 2.2 | 60 | 1 |
| data:life steal, seen | 0.0 | 30 | 1 |
| data:a fuller world: roads, dungeons, families | 4.7 | 30 | 1 |
| static:the guild's name in the source | 0.2 | 15 | 1 |
| data:the guild's name and banner | 0.3 | 30 | 1 |
| data:the quest rework: givers, terms, choices, limits | 0.0 | 30 | 1 |
| data:scene closings, the quest log, the wall | 0.0 | 30 | 1 |
| data:quest dungeons | 0.0 | 30 | 1 |
| data:the hall's rooms: armoury, wall pieces | 0.0 | 30 | 1 |
| data:town life: performances and poses | 0.0 | 30 | 1 |
| world:furniture that spans cells | 9.3 | 60 | 1 |
| world:dungeon pieces whole | 2.9 | 60 | 1 |
| world:the sweep: nobody inside furniture | 6.6 | 60 | 1 |
| data:the sweep: bosses and mobs in 3D | 1.1 | 30 | 1 |
| data:the sweep: names over a huddle | 0.0 | 30 | 1 |
| data:the north lit (N9b) | 1.1 | 30 | 1 |
| static:the sweep: a scene's edge in its country | 0.0 | 15 | 1 |
| data:the war field drawn whole | 0.1 | 30 | 0 |
| data:seats: spots and facing | 0.0 | 30 | 1 |
| data:the dungeon's card in plain words (iq-m5-330c) | 0.0 | 30 | 1 |
| static:both clocks, the same gates and pace (iq-m5-330c) | 0.0 | 15 | 1 |
| data:the beasts made usable: tips, the board, the odds, the growth (iq-m5-330) | 0.0 | 30 | 1 |
| data:parties together: every master drawn, the growth, the crowd's floors, the words (iq-m5-330b) | 0.0 | 30 | 1 |
| data:the Heat dial and commissions (iq-m5-203) | 0.0 | 30 | 1 |
| data:boss mechanics by grade (iq-m5-226) | 0.0 | 30 | 1 |
| data:the great beasts: kinds, tiers, art, tips (iq-m5-277) | 0.0 | 30 | 1 |
| data:the phoenix's down: the lining, the Ember for Brann alone (iq-m5-353) | 0.0 | 30 | 1 |
| data:gems never lost: moved to the new piece, out before a piece leaves (iq-m5-353) | 0.0 | 30 | 0 |
| data:the phoenix: forms, moves, the Eyrie, prizes, deeds, tips (iq-m5-337e) | 0.0 | 30 | 1 |
| world:the great beasts' battlefields (iq-m5-277) | 0.4 | 60 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | 0.0 | 30 | 1 |
| data:the five ticks (iq-m5-265) | 0.0 | 30 | 2 |
| world:each place's own looks (iq-m5-269) | 0.8 | 60 | 1 |
| world:catalogue and art | 0.3 | 60 | 0 |
| world:scale against a person | 13.0 | 60 | 23 |
| world:tables at the belt (iq-m5-195) | 0.5 | 60 | 2 |
| world:dungeon dressing, view only (iq-m5-195) | 0.9 | 60 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 5.3 | 60 | 4 |
| world:places as built | 23.9 | 60 | 19 |
| world:works, repair, seasons | 9.7 | 60 | 8 |
| world:realm map scale | 0.0 | 60 | 1 |
| world:realm map crossings and placement | 0.4 | 60 | 5 |
| world:scene crossings and the water | 0.8 | 60 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | 0.0 | 30 | 0 |
| world:realm map seasons, night and scatter | 0.0 | 60 | 1 |
| world:the realm map's open country filled (iq-m5-195) | unchanged | 60 | 1 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 0.6 | 60 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | 0.0 | 30 | 0 |
| world:Cinderhold's industry (iq-m5-145) | 0.8 | 60 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | 0.0 | 30 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | 0.8 | 30 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | 0.2 | 30 | 1 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | 0.7 | 30 | 0 |
| world:places grow | 14.3 | 60 | 6 |
| world:offers kept, rain outside, lodging | 9.6 | 60 | 3 |
| world:gathering places bigger | 3.8 | 60 | 1 |
| data:the keeper's card in person only | 3.8 | 30 | 1 |
| world:the World Builder's bar for every town | 4.3 | 60 | 1 |
| world:weather: steady, indoors, seasons | 6.9 | 60 | 3 |
| data:Hollow Rifts: numbers, tips, talk, the Charter, art (M6.5) | 0.0 | 30 | 0 |
| data:the mythic grades IX and X (M6.5) | 0.0 | 30 | 0 |
| data:hero stats: calling, level, gear, drilling; the checks only (M6.6) | 0.0 | 30 | 0 |
| data:the turning year: seasons, the feast calendar, themed seasons (M6.4) | 0.0 | 30 | 0 |
| data:guilds together: ranks, tips, talk, sheets (iq-m5-291) | 0.0 | 30 | 0 |
| data:town works that matter: works by country, plaques, finishing touches (iq-m5-341) | 0.0 | 30 | 0 |
| world:town works that matter: towns laid out with the guild's works (iq-m5-341) | 2.0 | 60 | 0 |
| data:renown made visible: tips, shell, wall pieces, talk (iq-m5-345) | 0.0 | 30 | 0 |
| data:other guilds' calls: one waiting room, the CALLS switch (iq-m5-337a) | 0.0 | 30 | 0 |
| data:more with other guilds: asks, the tourney, raiders in force (iq-m5-344) | 0.0 | 30 | 0 |
| data:the staff house, the favour's sash, the hoard's lid, watching the tourney (iq-m5-349) | 0.0 | 30 | 0 |
| world:the staff house at every rank (iq-m5-349) | 0.3 | 60 | 0 |
| data:raiding rival halls (iq-m5-276) | 1.9 | 30 | 0 |
| data:the raiders' road and the raid watched (iq-m5-197) | 0.0 | 30 | 0 |
| world:ground overlays never cut to their cell (GROUND-NOCUT, the art pass of 11 Dec) | 0.5 | 60 | 0 |
| world:a plot for every climbing guild at the Foot (FOOT-PLOTS, the art pass of 11 Dec) | 0.0 | 60 | 0 |
| world:the new country (iq-m5-187) | 145.4 | 300 | 5 |
| data:stress, nerve and earned traits (iq-m5-190) | 0.0 | 30 | 0 |
| data:tenants and tales (iq-m5-188) | 0.3 | 30 | 2 |
| data:a Company of six: seats, founders | 0.2 | 30 | 1 |
| data:time away's worth and words | 0.0 | 30 | 0 |
| static:time away settled unseen | 0.0 | 15 | 0 |
| data:the Company's camp: library, area, words | 0.2 | 30 | 0 |
| data:others the whole way | 0.0 | 30 | 0 |
| static:waiting monsters: one reach (iq-m5-281) | 0.0 | 15 | 0 |
| data:the ranged reach half as far again (iq-m5-289a) | 0.0 | 30 | 1 |
| data:calmer numbers (iq-m5-287) | 0.0 | 30 | 0 |
| data:calmer numbers in a played fight (iq-m5-287) | 24.2 | 30 | 1 |
| data:the battery saver (iq-m5-287) | 0.0 | 30 | 0 |
| data:trades of their own (iq-m5-403) | 0.0 | 30 | 1 |
| data:joining a town's happening (iq-m5-403) | 0.0 | 30 | 1 |
| data:wandering main streets (iq-m5-403) | 19.2 | 30 | 1 |
| data:the tourney's grandstands (iq-m5-404) | 0.0 | 30 | 1 |
| data:memory kept in bounds: the trims (iq-m5-325) | 0.0 | 30 | 1 |
| static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325) | 0.0 | 15 | 1 |
| static:people lit as a whole, the whole screen | 0.0 | 15 | 1 |
| world:fire on its source | 0.0 | 60 | 1 |
| data:the audit's leftovers held | 0.0 | 30 | 1 |
| data:every grade a rank opens is charted and open (iq-m5-275) | 0.0 | 30 | 1 |
| static:the map to browse holds still (iq-m5-275) | 0.0 | 15 | 1 |
| data:the quest book one tap from where you look (iq-m5-289) | 0.0 | 30 | 1 |
| data:the dungeon card reads its master whole (iq-m5-289) | 0.0 | 30 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | 0.0 | 15 | 1 |
| data:a squad's contract no longer offered to watch (iq-m5-289) | 0.0 | 30 | 1 |
| data:the hero page's INSTINCTS (iq-m5-289) | 0.0 | 30 | 1 |
| static:the speed box wherever game time runs (iq-m5-290) | 0.0 | 15 | 1 |
| world:the Quarter lit at night, every lamp a real light (iq-m5-306) | 9.8 | 60 | 5 |
| data:rival compounds laid out their own way (iq-m5-306) | 0.4 | 30 | 1 |
| data:the mass grammar: masses inside their footprints (iq-m5-306) | 0.0 | 30 | 1 |
| data:town buildings as ranges, never one great roof (R10b) | 0.2 | 30 | 1 |
| world:neighbouring homes never share a roofline (R10b) | 4.5 | 60 | 1 |
| world:every building on the range composer (BLD-RE) | 4.4 | 60 | 1 |
| data:talk everywhere: every event kind has its row and its lines (iq-m5-307) | 0.0 | 30 | 1 |
| data:everyday talk, fitted to the moment (iq-m5-307) | 0.0 | 30 | 1 |
| data:talk bank moods the engine knows (iq-m5-307) | 0.0 | 30 | 1 |
| data:the visual sweep's finds hold (iq-m5-290) | 0.0 | 30 | 1 |
| data:skill slots: set down stays free, carry fills, a chosen slot replaced (iq-m5-314) | 0.0 | 30 | 0 |
| data:grand camp: the followers' talk and the camp's pieces | 0.0 | 30 | 0 |
| data:skill slots: a fifth at level 40, a sixth at 80, locked slots shown (iq-m5-331) | 0.0 | 30 | 0 |
| data:the founders' moments: each founder's own, never on anyone else, growing at 40 and 80 | 0.0 | 30 | 0 |
| data:Alastair in battle: joins every major battle once home, said beforehand, drawn; the retinues | 0.0 | 30 | 0 |
| data:the Steward's spare hands and SAVE FOR THE COMPANY: orders, tips, talk | 0.0 | 30 | 0 |
| world:the chapter houses: the Quarter's stone, their rooms, yard and stages in each city | 9.2 | 60 | 0 |
| data:the north's epics doubled, their ways and their saves (R8) | 0.0 | 30 | 0 |
| data:the Starfall and Beyond the Hoarfast (R8) | 0.0 | 30 | 0 |
| data:the north's elder beasts: art, moves, fields, prizes, heads, spoor (R8) | 0.0 | 30 | 0 |
| data:the story epics grown by about half, saves kept (R8) | 0.0 | 30 | 0 |
| data:the mythic ancestral sets: five pieces, each power plays, every piece drawn (R8) | 0.0 | 30 | 0 |
| data:the north's sets II and first ancestral sets: each power plays, every piece drawn (R8) | 0.0 | 30 | 0 |
| data:the epics' keepsakes: slots by level, nothing else in them (R8) | 0.0 | 30 | 0 |
| data:every rival's great hall laid in whole pieces, never one-cell tables or goods (R8) | 0.4 | 30 | 0 |
| data:raids through the great hall: the treasure room behind it, the defence spread (RAID-HALL) | 0.1 | 30 | 0 |
| data:Moving the Seat: three sites, the item at rank A, the words | 0.0 | 30 | 0 |
| data:bonds for every member: the settle merges its own pairs, the squads' odds capped, the drift, the sheet (iq-m5-332) | 0.0 | 30 | 1 |
| data:the kit refreshed: rope, antidotes, nine slots, the key only while held (iq-m5-334t) | 0.0 | 30 | 1 |
| data:RECENT: every card and note recorded, two taps away, tips with HOW (iq-m5-334z) | 0.0 | 30 | 1 |
| data:the route line laid on its road: no loops, no shortcut, every kind of journey (iq-m5-333) | unchanged | 120 | 1 |
| data:iq-m5-333: zoom in quarters, the belt, the names over heads, the HEROES list, the wagon's file, the feed's five lines, portraits from the gear (iq-m5-333) | 0.1 | 30 | 1 |
| data:passives always on: never in a slot, applied when not carried (iq-m5-318) | 0.0 | 30 | 0 |
| static:a wrapped line keeps its colour (iq-m5-321) | 0.2 | 15 | 0 |
| data:the Master Emeritus: the family, the house and the talk (iq-m5-321) | 0.0 | 30 | 0 |
| world:the Master Emeritus at the high table: each seat kept for its own (iq-m5-321) | 2.2 | 60 | 0 |
| world:the Master Emeritus's family in the Quarter: Jovane never far from her mother, their house their own (iq-m5-321) | 48.5 | 60 | 0 |
| data:quests in hand: the limit by rank, quests that cannot finish lapse (iq-m5-317b) | 0.6 | 30 | 0 |
| data:the guild's bonds: the sheet's ways in and its words (iq-m5-292) | 0.0 | 30 | 1 |
| world:the treasure room filled by what it holds (iq-m5-311) | 32.2 | 60 | 1 |
| data:fights with weight: numbers only for big hits, crits and kills (iq-m5-342) | 0.0 | 30 | 0 |
| data:fights with weight: the hit-pause, recoil and turns (iq-m5-342) | 0.0 | 30 | 0 |
| world:the grand vault drawn by the coffers (iq-m5-342) | 4.0 | 60 | 1 |
| data:the trophy hall: rows, great places, the shelf, a trophy's story (iq-m5-311) | 1.3 | 30 | 1 |
| data:the trophy hall shows its trophies: walls first, finest nearest the door, the chest last (iq-m5-335l) | 23.9 | 30 | 1 |
| data:the collections catch up with M6: chapters, curios, relics, trophies (CG1) | 0.1 | 30 | 2 |
| data:the path's second step: forms, names, kinds, casts, icons, looks, rows (iq-m5-319) | 0.0 | 30 | 2 |
| data:tomes and deeds: the book, its tips, its talk, no boon (iq-m5-312) | 0.0 | 30 | 1 |
| data:sights and hamlets: placed, drawn, tipped, talked of (iq-m5-309) | 0.1 | 30 | 1 |
| world:snow lying on the buildings: a cap, uneven, never one tone (iq-m5-352) | 0.7 | 60 | 1 |
| data:the north: its regions, places, styles, buildings, tips and talk (iq-m5-352) | 3.3 | 30 | 1 |
| static:the realm map fills when zoomed out | 0.0 | 15 | 1 |
| static:road scenes hold their frame | 0.0 | 15 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | 0.0 | 15 | 1 |
| world:sleepers in their beds, every bed and facing (iq-m5-285) | 0.0 | 60 | 1 |
| world:sitters on their seats, every seat and facing (iq-m5-285) | 0.0 | 60 | 1 |
| data:the camp framed on the phones and held still (iq-m5-285) | 0.5 | 30 | 1 |
| data:road scenes by the way of travel, words that fit the hand | 0.0 | 30 | 1 |
| data:camps, the build queue, loans: rules and words | 0.0 | 30 | 0 |
| data:epic journeys: the epics, words, tips, the director | 0.0 | 30 | 0 |
| static:epic journeys: the game waits, held, saved | 0.0 | 15 | 0 |
| data:camping inside a long dungeon: numbers, words, the model | 0.0 | 30 | 0 |
| data:furniture in use: every piece used or exempt | 0.0 | 30 | 2 |
| world:furniture in use: a free side, never drawn over its user | 6.1 | 60 | 1 |
| data:building sites: stages, kit, poses | 0.0 | 30 | 1 |
| world:building sites: every stage drawn for every room and tier | 23.8 | 60 | 1 |
| data:life in the Quarter: days, kinds, words | 0.0 | 30 | 0 |
| data:leaving together: words and paces | 0.0 | 30 | 0 |
| data:packs on the road: every calling, front and back | 0.0 | 30 | 1 |
| static:packs on the road only | 0.0 | 15 | 0 |
| data:the atlas's pages: every sprite read back from its own page (G21) | 0.9 | 30 | 1 |
| data:the roadmap ledger | unchanged | 30 | 1 |
| data:the finale: eight beats, every mark's scene, due once (R10) | 0.0 | 30 | 1 |
| data:the climb: floors, landings, wardens, bands, down by the lift while away (R10) | 0.0 | 30 | 1 |
| world:canvas tents: no tent draws a stone wall (R10) | 0.1 | 60 | 0 |
| data:climbs together: three parties, never a Nemesis, a wing a party, every guild credited (R10 U6) | 0.0 | 30 | 0 |
| data:the north's sets I: each power plays, each quest in its region, every piece drawn (G21) | 0.0 | 30 | 1 |
| data:the north's uniques and named epics: each held to its region and base, each new power played, each named epic its master's own, every piece drawn (G22) | 0.0 | 30 | 1 |
| data:off-hands from behind: every shield, book, quiver and lute its own back, the rest a stated reason | 0.0 | 30 | 1 |
| data:the chunky berserker: Brynja always, about half by name, his own rig rows and weapons (R6 U6) | 0.0 | 30 | 1 |
| data:Ascension from 100: ranks by banked XP, marks capped, no renown (R9) | 0.0 | 30 | 1 |
| data:the hourly and daily sim run without a crash (iq-m5-327) | 0.8 | 30 | 1 |
| data:fights start realistically (iq-m5-327) | 0.0 | 30 | 1 |
| data:monsters on patrol (iq-m5-353) | 0.0 | 30 | 1 |
| data:the north's big bodies (M6.8) | 0.0 | 30 | 1 |
| data:the north's dungeons held whole (M6.8) | 0.2 | 30 | 1 |
| data:the north's uniques, each its rule (M6.11c) | 0.0 | 30 | 1 |
| world:the Ashfall War's field (AW1) | 0.0 | 60 | 1 |
| data:friends' talk whole | 0.0 | 30 | 1 |
| data:a Company of five or six talks | 0.5 | 30 | 5 |
| data:grand dungeons: widths, art, words | 0.0 | 30 | 0 |
| world:grand floors as built | 6.9 | 60 | 1 |
| world:the lair at the end of the way | 4.8 | 60 | 1 |
| data:dungeon walls built | 0.2 | 30 | 0 |
| data:keepers' rumours charted | 5.4 | 30 | 1 |
| data:the Cult's last chapter said plainly | 0.0 | 30 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 15 | 0 |
| data:letting a hero go: the hold, the card, tips, talk | 0.0 | 30 | 0 |
| data:run cards: tips, handbook, sheets, openings, trim | 0.0 | 30 | 0 |
| data:the save corpus and migrations | 2.6 | 30 | 1 |
| data:great days, goods on show, the Quarter's people | 0.0 | 30 | 0 |
| world:shops bigger and fitted out, the waterside | 4.3 | 60 | 0 |
| data:the water's edge in towns: the lap and its settings | 0.0 | 30 | 0 |
| world:the water's edge in towns | 2.3 | 60 | 0 |
| data:the water lapping and the boats bobbing | 0.0 | 30 | 0 |
| world:the lap at soft banks and on the realm map | 1.0 | 60 | 1 |
| data:the fight plan: callings, families, calls, edicts | 0.0 | 30 | 0 |
| data:follow-ups: the elk, the Howe, watch again, keepers | 0.0 | 30 | 2 |
| world:a giant's furniture in the Howe | 0.5 | 60 | 1 |
| static:the ground's stand-in while it bakes | 0.0 | 15 | 0 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | 1.4 | 30 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | 0.0 | 30 | 0 |
| data:the Party Finder: rules and words | 0.0 | 30 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | 18.0 | 60 | 7 |
| data:language: words that fit the speaker | 0.3 | 30 | 1 |
| data:five tiers for every room (iq-m5-218) | 0.0 | 30 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.0 | 60 | 0 |
| world:soldiers' quarters: rows, the aisle, two-tier bunks (iq-m5-334g) | 0.2 | 60 | 0 |
| world:bunks in their places and slept in (iq-m5-335p) | 0.1 | 60 | 1 |
| world:the Guild Quarter grown tier by tier, the lodge's loft (iq-m5-336a) | 0.7 | 60 | 1 |
| world:real winter snow, trees by the month (iq-m5-336k) | 0.9 | 60 | 1 |
| world:every guild building inside the Quarter's wall (iq-m5-336j) | 0.8 | 60 | 1 |
| world:the Guild Quarter spread out, the great hall seating the roster (iq-m5-348) | 20.8 | 60 | 1 |
| world:pieces drawn in their true order (iq-m5-341) | 5.0 | 60 | 1 |
| world:the Quarter rework, part 2: runs, rugs, trophies (iq-m5-336b) | 13.5 | 60 | 1 |
| data:boss phases: marks, stances and words (R10c) | 0.0 | 30 | 1 |
| sim:language: the save as read | 1.2 | 150 | 1 |
| sim:language: natural talk | 45.7 | 150 | 4 |
| live:buildings stay shut | 1.9 | 240 | 2 |
| sim:the chronicle in three lines | 23.3 | 150 | 1 |
| sim:no raw numbers on any surface | 13.3 | 150 | 1 |
| sim:sound never touches the sim | 2.4 | 150 | 0 |
| sim:no raw decimals in the chronicle | 15.2 | 150 | 1 |
| sim:guilds over weeks | 2.6 | 150 | 18 |
| sim:ledger, couriers, camps | 7.4 | 150 | 1 |
| sim:household and pack | 14.9 | 150 | 1 |
| live:gear G2: the fight affixes in a fight | 34.8 | 240 | 4 |
| live:gear G3: every power in a fight | unchanged | 240 | 1 |
| sim:the Armoury Plan, the south: replace, never add (iq-m5-353) | unchanged | 150 | 0 |
| live:the Armoury Plan, the south: every new power in a fight (iq-m5-353) | unchanged | 240 | 2 |
| sim:a played guild's pieces each named once (iq-m5-304) | 0.0 | 150 | 1 |
| sim:a whole set noted once (iq-m5-305) | 0.0 | 150 | 1 |
| live:set powers by type in a fight (iq-m5-302) | 10.4 | 240 | 1 |
| sim:the chase for sets: copies, refits, renewing, the Steward's plan (iq-m5-303) | 0.1 | 150 | 1 |
| sim:the Annals: a page a month, no counts, fits | unchanged | 150 | 0 |
| sim:item sets: drops, quests, bad-luck protection, seals | 0.4 | 150 | 3 |
| live:item sets in a fight | 17.9 | 240 | 2 |
| sim:gear and care | 6.6 | 150 | 1 |
| sim:worn gear fit to fight | 2.6 | 150 | 1 |
| sim:the callings | 0.0 | 150 | 0 |
| live:talk by mood, live | unchanged | 240 | 1 |
| sim:an old save names Sefa Brynja | 0.0 | 150 | 0 |
| sim:place first | 7.6 | 150 | 23 |
| sim:relics on a late realm | 0.0 | 150 | 0 |
| sim:the Treasury | 141.3 | 150 | 4 |
| sim:places' scenes and legends | 3.9 | 150 | 10 |
| sim:places, the second batch | 14.1 | 150 | 21 |
| sim:places, the third batch | 12.7 | 150 | 15 |
| live:scenes: people apart | 2.6 | 240 | 1 |
| sim:transient dungeons and rivals | 3.3 | 150 | 0 |
| live:contracts against the new families | 117.1 | 240 | 0 |
| live:the epic quests' foes in their settings | 16.4 | 240 | 1 |
| sim:the ladder's variety | 0.0 | 150 | 0 |
| live:contracts with the ladder | unchanged | 240 | 0 |
| live:puzzles never a dead end | unchanged | 240 | 1 |
| live:the callings in a fight | 270.4 | 240 | 0 |
| live:life steal shown, never changing a fight | 189.4 | 240 | 1 |
| live:meetings inside, beyond the dungeon | unchanged | 240 | 0 |
| sim:a guild renamed mid-play | 5.5 | 150 | 3 |
| sim:the quest rework: pursued, haggled, chosen, paced | 5.8 | 150 | 1 |
| sim:quests worked, the wall | 2.1 | 150 | 1 |
| sim:quest dungeons over weeks | unchanged | 150 | 1 |
| live:quest dungeons played | unchanged | 240 | 1 |
| live:nobody left behind | unchanged | 900 | 1 |
| live:through the door it opened (iq-m5-336h) | unchanged | 900 | 1 |
| live:a room at hand finished (iq-m5-336l) | unchanged | 900 | 1 |
| live:the party walks like people | unchanged | 240 | 1 |
| live:feet never slide | 3.4 | 240 | 20 |
| live:bodies take up space | 61.9 | 240 | 5 |
| live:the hall's rooms furnished, back walls standing | 3.5 | 240 | 1 |
| live:town life: no flicker | 8.0 | 240 | 1 |
| live:town life: staff keep their hours | 33.7 | 240 | 2 |
| live:town life: doing what they say | 50.8 | 240 | 3 |
| live:anyone may sit on any seat | 10.6 | 240 | 6 |
| live:floor loot never left or taken twice | 306.7 | 240 | 1 |
| live:contracts | 10.3 | 240 | 0 |
| live:road scenes | 14.5 | 240 | 2 |
| sim:the night's camp on the party's own side (iq-m5-330c) | 39.1 | 150 | 1 |
| sim:the lair door's card only at the lair's door (iq-m5-330c) | 41.9 | 150 | 1 |
| sim:the beasts made usable: the card from anywhere, squads, a waiting room, the fights kept (iq-m5-330) | unchanged | 150 | 1 |
| sim:the great beasts over months: roaming, the card, rivals, the dragon (iq-m5-277) | unchanged | 150 | 1 |
| live:the Rising: once a contract, Brann alone (iq-m5-353) | unchanged | 240 | 1 |
| sim:gems never lost over months (iq-m5-353) | 31.9 | 150 | 1 |
| sim:the phoenix: the nest, the rising, the Undying Flame, rivals, Emberlings (iq-m5-337e) | unchanged | 150 | 1 |
| live:the phoenix: the pyre once a fight, an Emberling's rise (iq-m5-337e) | unchanged | 240 | 1 |
| sim:the great beasts the same twice (iq-m5-277) | unchanged | 150 | 1 |
| sim:the fight's ranking: harm, healing, prizes (iq-m5-289) | unchanged | 150 | 1 |
| sim:the five ticks played (iq-m5-265) | unchanged | 150 | 1 |
| sim:Heat and commissions over months (iq-m5-203) | unchanged | 150 | 1 |
| live:standing dressing beside the walk (iq-m5-209) | 47.2 | 240 | 1 |
| sim:events on water journeys (iq-m5-256) | unchanged | 150 | 1 |
| sim:beds, hires and the retainer over months (iq-m5-163) | unchanged | 150 | 0 |
| sim:collections over weeks: the cap, no XP or renown (iq-m5-191) | 6.0 | 150 | 0 |
| sim:squads at scale over weeks (iq-m5-173) | 31.4 | 150 | 0 |
| live:peeking in: visitable only, back walls standing | 2.6 | 240 | 3 |
| live:weather frame by frame | 0.0 | 240 | 1 |
| sim:Hollow Rifts over weeks at ranks D to A (M6.5) | 31.5 | 150 | 0 |
| sim:Hollow Rifts the same twice (M6.5) | 11.1 | 150 | 0 |
| sim:guild raids of three parties over weeks (M6.5) | 15.3 | 150 | 0 |
| sim:enemies that adapt over months (M6.5) | 127.4 | 150 | 0 |
| sim:guilds together: every flow, and weeks of pacts (iq-m5-291) | 134.4 | 150 | 0 |
| sim:guilds together the same twice (iq-m5-291) | 10.4 | 150 | 0 |
| sim:town works that matter: prosperity and what each work does (iq-m5-341) | 0.0 | 150 | 0 |
| sim:renown made visible: small, capped, read only (iq-m5-345) | 0.1 | 150 | 0 |
| sim:other guilds' calls: the Steward's switch and joint raids (iq-m5-337a) | 57.4 | 150 | 4 |
| sim:more with other guilds: asks by warmth, the tourney, raiders in force (iq-m5-344) | 0.7 | 150 | 0 |
| sim:the Guild Tourney watched live (iq-m5-349) | 0.7 | 150 | 0 |
| sim:raids on rival halls over weeks (iq-m5-276) | 28.6 | 150 | 1 |
| sim:squads called home for a raid (iq-m5-197) | 95.1 | 150 | 0 |
| sim:stress over months (iq-m5-190) | 8.2 | 150 | 0 |
| live:stress in contracts: no Shaken past its camp (iq-m5-190) | unchanged | 240 | 0 |
| sim:tenants travel, tales settle (iq-m5-188) | unchanged | 150 | 1 |
| sim:the extra seats in every situation | unchanged | 150 | 1 |
| live:contracts with five and six | unchanged | 450 | 1 |
| sim:time away on one clock | 15.1 | 150 | 0 |
| sim:the Company's camp over weeks | 4.1 | 150 | 1 |
| live:the Company's camp: every happening played | 1.3 | 240 | 0 |
| live:others the whole way | unchanged | 240 | 1 |
| live:foes notice the party (iq-m5-200) | unchanged | 240 | 1 |
| live:the ranged keep their distance, dashes keep to the floor (iq-m5-289a) | 25.4 | 240 | 1 |
| live:heals reach a friendly party (iq-m5-289a) | 14.5 | 240 | 1 |
| live:a scouted raid met at the gate (iq-m5-289a) | 1.9 | 240 | 1 |
| live:waiting monsters | unchanged | 240 | 1 |
| live:monsters never stand about ignored (iq-m5-289) | 23.7 | 240 | 2 |
| live:nobody held nose to nose (iq-m5-289) | unchanged | 240 | 1 |
| live:others join the Company's fights (iq-m5-200) | unchanged | 240 | 1 |
| live:no lock holds the party (iq-m5-200) | unchanged | 240 | 1 |
| live:no floor holds the party (iq-m5-200) | unchanged | 240 | 1 |
| live:nobody stands about (iq-m5-204) | unchanged | 240 | 1 |
| live:a long watch holds its memory, then plays offline (iq-m5-325) | 0.0 | 240 | 1 |
| live:people lit as a whole | 0.0 | 240 | 1 |
| live:decision cards' buttons pressed | 0.0 | 240 | 1 |
| live:never a white-out in a fight | 0.0 | 240 | 1 |
| sim:carried out, never strolling (iq-m5-289) | 3.5 | 150 | 1 |
| sim:the Quarter's lights are the view's alone (iq-m5-306) | 2.0 | 150 | 1 |
| sim:the camp struck: nobody stands inside another (iq-m5-290) | 0.1 | 150 | 1 |
| sim:grand camp: the followers at the way in by day and the camp by night, never in a fight | 223.2 | 150 | 0 |
| sim:skill slots: six skills taken into a fight at level 85 and used (iq-m5-331) | 1.7 | 150 | 0 |
| sim:the founders' moments fire as written in a fight | 7.5 | 150 | 0 |
| sim:Alastair fights beside them and never goes on the books | unchanged | 150 | 0 |
| sim:the Steward sets spare hands to work, your pick kept; a saved hero kept for the Company | 0.0 | 150 | 0 |
| sim:the north's own guilds and the passes in winter (R8) | unchanged | 150 | 0 |
| sim:the epics' keepsakes never lost or doubled: settle, dismiss, a raid (R8) | unchanged | 150 | 0 |
| sim:the north together: Greyhedge's firebreak and the sledge train (R8) | unchanged | 150 | 0 |
| sim:the Counting House: its pieces, its door never unguarded, the Steward at his desk (RAID-HALL) | 80.0 | 150 | 2 |
| live:the north's sets in played contracts (R8) | unchanged | 240 | 1 |
| sim:Moving the Seat: paid in parts, rooms raised, the hall moved, once only | 0.3 | 150 | 0 |
| sim:bonds for every member: pairs outside the Company, a squad sent to a hunt from the field by the roads (iq-m5-332) | unchanged | 150 | 1 |
| sim:the kit refreshed: never two keys, rope and antidotes used where they belong (iq-m5-334t) | 83.5 | 150 | 1 |
| sim:RECENT: a no taken up again is a yes then, passed stays passed, bounded, recording changes nothing (iq-m5-334z) | 76.6 | 150 | 1 |
| sim:items made to matter: every use seen, bread at camp, packs by the dungeon's length, each item's record (iq-m5-333) | 100.1 | 150 | 1 |
| sim:quests in hand: every open quest in the book, one count (iq-m5-317b) | 4.7 | 150 | 0 |
| sim:the guild's bonds read right against the save (iq-m5-292) | 25.7 | 150 | 1 |
| sim:fights with weight never touch the sim (iq-m5-342) | 53.8 | 150 | 1 |
| sim:the collections catch up with M6: deeds reached, finds, a rival's head taken back (CG1) | 1.4 | 150 | 1 |
| sim:the collections: the Rifts and the mythic grades (CG2) | 1.9 | 150 | 1 |
| sim:the path's second step: every form skill cast, the moment at rest (iq-m5-319) | unchanged | 150 | 1 |
| sim:tomes and deeds: every tome and deed in the book, nothing unlearned named (iq-m5-312) | 0.4 | 150 | 1 |
| sim:sights: the Steward stops only on the way, never twice a month, capped (iq-m5-309) | 45.8 | 150 | 1 |
| sim:the north: closed before rank C, older journeys unchanged, every place reachable every month, the passes, the ice road, the moving towns, the places' own things (iq-m5-352) | 7.0 | 150 | 2 |
| sim:the camp struck before they go (iq-m5-285) | 0.1 | 150 | 1 |
| sim:road events on the leg they were staged for | 2.0 | 150 | 1 |
| live:town life: business, then a spread | 37.4 | 240 | 1 |
| sim:the build queue and loans over weeks | 14.8 | 150 | 3 |
| live:sleepers in every camp | 62.9 | 240 | 3 |
| live:epic journeys: the pilot played to its end | 172.0 | 240 | 2 |
| live:dungeon nights by the realm's clock (iq-m5-324b) | 213.1 | 240 | 1 |
| sim:gear first, the stash and the rider (iq-m5-324b) | 0.2 | 150 | 0 |
| sim:squads by rank, captains, the forge's ceiling, the way changed (iq-m5-324b) | 0.0 | 150 | 0 |
| sim:resources first: founders, then seats 5 and 6, then the rest (iq-m5-324b) | 0.0 | 150 | 0 |
| live:camping inside a long dungeon: every night played | unchanged | 900 | 1 |
| live:furniture in use: used naturally, coming and going | 24.1 | 240 | 3 |
| live:building sites: the plot dressed, walls rising, builders at work | 15.9 | 240 | 16 |
| live:life in the Quarter: a played day | 107.4 | 240 | 8 |
| live:leaving together: gathered, then out by the entrance | 7.2 | 240 | 1 |
| live:leaving the Quarter: never stuck at the gate, every stage (iq-m5-336g) | 22.0 | 240 | 1 |
| live:packs on the road: who wears them | 0.0 | 240 | 0 |
| sim:the Ashen Cult's last raid: planned once, warned, sized, the Cult broken (iq-m5-395) | 0.0 | 150 | 0 |
| sim:the tower's round halls: a floor of every band played (R10) | unchanged | 150 | 0 |
| sim:the war's climax replayed from its snapshot ends as it did (R10) | 0.8 | 150 | 1 |
| sim:Ascension's crowns: every path's fourth skill cast (R9) | unchanged | 150 | 1 |
| sim:the Cult pushed back and its raids warned (iq-m5-327) | 0.0 | 150 | 1 |
| sim:the Cult's web: Heralds, cells and schemes (iq-m5-346) | unchanged | 150 | 1 |
| live:fights start realistically: the beat, ambushers, nobody still (iq-m5-327) | unchanged | 240 | 1 |
| live:monsters on patrol: set, met, never a master, nobody still (iq-m5-353) | unchanged | 240 | 1 |
| live:the north's uniques in play (M6.11c) | unchanged | 240 | 1 |
| live:the north's big bodies: a footprint, never in a wall, reached (M6.8) | unchanged | 240 | 1 |
| sim:the Ashfall War played to its end (AW2, AW3) | 4.1 | 150 | 1 |
| sim:the Ashfall War in the game: gathered, marched, won or lost (AW5) | 13.4 | 150 | 1 |
| sim:memories rare and earned, talk varied | 21.3 | 150 | 1 |
| live:everyone in a Company of five or six speaks | 10.6 | 240 | 1 |
| live:grand contracts with four and six | unchanged | 900 | 1 |
| live:the lair never passed and walked back to | unchanged | 240 | 1 |
| live:the room peeked into, seen | 5.3 | 240 | 2 |
| sim:the Steward's relic bid under Save | 29.7 | 150 | 1 |
| sim:squads prefer a healer seat | 0.0 | 150 | 1 |
| sim:rivals drawn to the Company's dungeon | 21.4 | 150 | 1 |
| sim:the next stop holds | 1.0 | 150 | 1 |
| sim:raids come when they say | 86.3 | 150 | 1 |
| live:a toll not paid goes round | 2.6 | 240 | 1 |
| sim:two saves: exactly two, never one lost, never without the hold | 0.0 | 150 | 0 |
| sim:letting a hero go: refused and allowed, gear, ledger, squads, nothing left dangling | 42.3 | 150 | 1 |
| sim:letting a hero go: reading it never changes the save | 2.0 | 150 | 0 |
| sim:run cards: every kind written, read whole, opened from the feed, bounded | 6.5 | 150 | 0 |
| sim:run cards: the record never changes the sim | 5.0 | 150 | 0 |
| sim:earlier builds' saves load and play on | unchanged | 150 | 0 |
| live:the fight plan: every calling, several parties | 374.4 | 240 | 6 |
| live:the watchdog never skips ahead (iq-m5-257) | unchanged | 240 | 6 |
| live:parties together: a joint run and a guild raid on the same floors, nobody pinned (iq-m5-330b) | unchanged | 240 | 2 |
| live:fight endings: the foe leaves, the fallen helped up, nobody left idle (iq-m5-330c) | unchanged | 240 | 1 |
| sim:squads' quests never move standing | 0.0 | 150 | 1 |
| sim:the crossings remembered: the bridge mended, the map's ferry (iq-m5-216) | 1.9 | 150 | 1 |
| sim:the Party Finder: runs over weeks | 6.6 | 150 | 0 |
| sim:the Party Finder: the Company carries on or waits | 3.9 | 150 | 0 |
| live:old saves laid into the spread Quarter (iq-m5-348) | 9.6 | 240 | 1 |
| live:the guild's guards on their rounds (iq-m5-336a) | 92.1 | 240 | 2 |
| live:guards never walk through anything (iq-m5-397) | 118.5 | 240 | 3 |
| sim:several rival guilds grow, not one (iq-m5-334j) | 69.6 | 150 | 1 |
| sim:rivals of five to eighty, warbands and the Steward's defence party (iq-m5-218) | 27.5 | 150 | 0 |
| live:boss phases: every master turns at its marks (R10c) | 3.9 | 240 | 1 |
| live:the watchdogs: summary | 0.0 | 240 | 1 |

