# Audit & Logic Policing Engine: report

Build `iq-m5-423`, 2026-12-23 09:57 UTC, 51 s. Layers: static (default). 43 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **54 warnings** · 198 notes · 0 proposals.

## Warnings

- **dialogue** · A line names the founder Brann, whoever is actually there: "Reach rank S, clear the Crypt of Ash and bring all four founders, Brann, Wren, Odrin and B"  
  _check:_ static:text rules  
  _where:_ src/sim/ashfall.js:168  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The Phoenix Ember goes back into Brann's weapon: it sits in no other."  
  _check:_ static:text rules  
  _where:_ src/sim/camps.js:313  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The Phoenix Ember is taken out and kept in the forge's pouch: it sits only in Brann's weap"  
  _check:_ static:text rules  
  _where:_ src/sim/camps.js:313  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brynja, whoever is actually there: "Brynja fights harder: a skull-splitting slam, a war cry, a bladestorm and a ricochet axe."  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:45  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann can carry the Phoenix Ember, and there are three new sights to explore."  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:126  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann is Brave, no longer Grumpy, and carries the Guild Master's own trait: Rallying Voice"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:186  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "While Brann stands, the Company holds firmer when shaken, and a shaken friend near him ste"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:187  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, the Master Emeritus, Brann's old teacher, comes home to the Quarter with his wif"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:426  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "He takes the high seat at dinner with Brann beside him; Jasmine and Jovane have their own "  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:427  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "On your feet, Brann. Not yet."  
  _check:_ static:text rules  
  _where:_ src/sim/emeritus.js:64  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The old master fights beside them: his level ten above Brann's, his own three skills, and "  
  _check:_ static:text rules  
  _where:_ src/sim/emeritus.js:77  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "${Math.round(DOWN.sear*100)}% burn, the Rising · Brann only"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:42  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "A gem of living fire from phoenix down, for Brann's weapon alone."  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:101  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "the Phoenix Ember, for Brann"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:157  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge draws the Phoenix Ember out of the down, a gem that will not stop glowing. It wa"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:219  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge has made the Phoenix Ember from the phoenix's down: a gem for Brann's weapon alo"  
  _check:_ static:text rules  
  _where:_ src/sim/forge.js:219  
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
  _where:_ src/sim/talkbank.js:655  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "after|proud|He told Brann it was well led. Brann will not say it, but he is glad."  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:656  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "No. He says it is Brann's call. He means it."  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:657  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "the founders' moments: Wren's hawk and Saving Shot, Odrin's Old Lore, Brynja's Unbroken, B"  
  _check:_ static:text rules  
  _where:_ src/sim/talkbank.js:1907  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Guild Master before Brann, who taught Brann the work. He lives in his own house in its wal"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:347  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('B"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:1734  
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
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge: IMPROVE A PIECE with a chest piece chosen for the lining, MAKE NEW for the Embe"  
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
- **dialogue** · A line names the founder Brann, whoever is actually there: "${DOWN.line} make an ash-feather lining for a chest piece (on IMPROVE A PIECE). ${DOWN.emb"  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3552  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "for Brann's weapon only${why ? "  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3553  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge takes the order: the Phoenix Ember, for Brann."  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3554  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Each of the four founders has a signature of their own in a fight: Wren's Hawk's Eye, Odri"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:535  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Keeps the Company steady in a hard fight: fewer heroes shaken, and a shaken friend near Br"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:580  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann carries it from the start; nobody else can have it."  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:580  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **logic** · The contract's own pace changed: check a watched scene still keeps the same.  
  _check:_ static:a watched scene keeps the game's pace (iq-m5-289)  
  _where:_ src/main.js frame
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · m6-sooner: M6: signed off 13 Nov (docs/designs/m6-design.html); M6.1 raiding rival halls built in iq-m5-276 (its own entry, raiding) and M6.2 the great beasts in iq-m5-277 (its own entry, beasts), both in iq-m5-290; M6.3 guilds together in iq-m5-291 (its own entry, guilds-together); M6.4 to M6.6 not yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · ground-nosq: Built in GROUND-NOSQ on the R8 branch (work-r8-r9); its check lands with that release.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Notes

- **docs** · src/gfx/glbatch.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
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
- **docs** · src/sim/ashfall.js is not in CLAUDE.md's code map.  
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
- **docs** · src/sim/callsquads.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/camptalk.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/finderlists.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/rangeart.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/warmustersheet.js is not in CLAUDE.md's code map.  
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
- **docs** · src/view/watchframe.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/watchtips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/workreel.js is not in CLAUDE.md's code map.  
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
- **guildname** · No line the player reads hard-codes the guild's name.  
  _check:_ static:the guild's name in the source  
  _where:_ src
- **language** · No dead ends: 9 lines on sheets and cards name a place on screen; 9 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **memory** · main.js trims its towns and the caches on every trim; no trim touches the offline shell or the saves.  
  _check:_ static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325)  
  _where:_ src/main.js
- **names** · 927 fixed names, none alike; checked against 1799 names of the world.  
  _check:_ static:every gear name its own (iq-m5-302)  
  _where:_ src/sim/gearnames.js
- **rules** · 171 rule lines in CLAUDE.md, 191 ledger entries: 177 held by checks (8 with a gap noted), 0 by eye only, 16 about the work, 3 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **sheets** · 83 sheets and 7 scenes in the table. Taps from the tab bar today: 3: couriers, bestiary, deeds, fame, trophies, annals, tomes, houses, allies, tourney, waitroom, handbook, settings, changelog, banner, rival, commission, buildq, lodgings, curios, runcard, calendar, graid, beyond, climbmuster, fitpick; 2: charter, guildgroup, epic, ledger, treasury, household, notices, collections, recent, gate, raids, works, auction, build, room, vault, forge, ghero, muster, squad, bonds, recruits, stash, relics, finder, company, site, place, group, feed, unending, warmuster, hunts, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 21 sheets used often at two taps or fewer, every sheet at three or fewer.
- **the sweep: a scene's edge in its country** · the margin laid over the background's fill.  
  _check:_ static:the sweep: a scene's edge in its country  
  _where:_ src/view/world.js
- **ui** · The map to browse holds still; COMPANY's map follows the Company on the road.  
  _check:_ static:the map to browse holds still (iq-m5-275)  
  _where:_ src/main.js realm
- **ui** · The speed box shows on every screen where game time runs (hallmap, realm, town, camp, bivouac, scene, run, war).  
  _check:_ static:the speed box wherever game time runs (iq-m5-290)  
  _where:_ src/view/hud.js
- **ui** · The start page draws at the size the game laid; the frame meter has its own row.  
  _check:_ static:the start page draws at the size the game laid (start-screen-401)  
  _where:_ src/boot.js
- **ui** · Road scenes hold their frame: a still camera that re-frames only when the Company would leave the screen, panned by a drag.  
  _check:_ static:road scenes hold their frame  
  _where:_ src/main.js sceneFrame
- **world** · The realm map keeps every chunk in view painted, whatever the zoom, and draws the road ahead.  
  _check:_ static:the realm map fills when zoomed out  
  _where:_ src/view/realmmap.js
- **world** · Sleepers laid at their beds in the bed's own order with the blanket after; sitters on their seats; the camps struck before they go; framed by view/campframe.js.  
  _check:_ static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285)  
  _where:_ src/view/world.js

## Timings

**The slowest ten:** static:code: no undefined names 23.1 s; static:every file parses 22.3 s; static:art references 2.5 s; static:language: the source's words 0.6 s; static:code hidden by a line comment 0.5 s; static:text rules 0.4 s; static:the drawing lint: no canvas made each frame, no pixel at a time in a loop (iq-m5-405) 0.2 s; static:the guild's name in the source 0.2 s; static:handoff code map 0.2 s; static:a wrapped line keeps its colour (iq-m5-321) 0.1 s.

**Over budget (1):** static:code: no undefined names 23.1 s of 15 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.1 | 15 | 4 |
| static:language: the source's words | 0.6 | 15 | 0 |
| static:time waits for decisions | 0.0 | 15 | 0 |
| static:the realm map's crowd budget | 0.0 | 15 | 0 |
| static:a native app's feel | 0.0 | 15 | 0 |
| static:no model identifiers | 0.1 | 15 | 0 |
| static:the table of sheets and their reach | 0.1 | 15 | 1 |
| static:the drawing lint: no canvas made each frame, no pixel at a time in a loop (iq-m5-405) | 0.2 | 15 | 0 |
| static:every scene's frame budget checked before a deploy (iq-m5-405) | 0.0 | 15 | 0 |
| static:the UI guards wired | 0.0 | 15 | 0 |
| static:numbers grouped by the formatter | 0.1 | 15 | 0 |
| static:the sound settings and the Sound page | 0.1 | 15 | 0 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 15 | 0 |
| static:scenes and portraits: drawn where they belong | 0.0 | 15 | 0 |
| static:language: no dead ends | 0.1 | 15 | 1 |
| static:text rules | 0.4 | 15 | 50 |
| static:code hidden by a line comment | 0.5 | 15 | 0 |
| static:code: no undefined names | 23.1 | 15 | 0 |
| static:art references | 2.5 | 15 | 0 |
| static:offline shell and version | 0.0 | 15 | 0 |
| static:every file parses | 22.3 | 30 | 0 |
| static:handoff code map | 0.2 | 15 | 183 |
| static:tooltip keys | 0.0 | 15 | 0 |
| static:every gear name its own (iq-m5-302) | 0.1 | 15 | 1 |
| static:the guild's name in the source | 0.2 | 15 | 1 |
| static:the sweep: a scene's edge in its country | 0.0 | 15 | 1 |
| static:both clocks, the same gates and pace (iq-m5-330c) | 0.0 | 15 | 1 |
| static:time away settled unseen | 0.0 | 15 | 0 |
| static:waiting monsters: one reach (iq-m5-281) | 0.0 | 15 | 0 |
| static:memory kept in bounds: towns, caches, offline untouched (iq-m5-325) | 0.0 | 15 | 1 |
| static:people lit as a whole, the whole screen | 0.0 | 15 | 1 |
| static:the map to browse holds still (iq-m5-275) | 0.0 | 15 | 1 |
| static:a watched scene keeps the game's pace (iq-m5-289) | 0.0 | 15 | 1 |
| static:the speed box wherever game time runs (iq-m5-290) | 0.0 | 15 | 1 |
| static:a wrapped line keeps its colour (iq-m5-321) | 0.1 | 15 | 0 |
| static:the realm map fills when zoomed out | 0.0 | 15 | 1 |
| static:the start page draws at the size the game laid (start-screen-401) | 0.0 | 15 | 1 |
| static:road scenes hold their frame | 0.0 | 15 | 1 |
| static:camps: sleepers at their beds, sitters on their seats, struck and framed (iq-m5-285) | 0.0 | 15 | 1 |
| static:epic journeys: the game waits, held, saved | 0.0 | 15 | 0 |
| static:packs on the road only | 0.0 | 15 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 15 | 0 |
| static:the ground's stand-in while it bakes | 0.0 | 15 | 0 |

