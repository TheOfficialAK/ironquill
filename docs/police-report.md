# Audit & Logic Policing Engine: report

Build `iq-m5-369`, 2026-12-03 16:47 UTC, 2 s. Layers: data, static (default). 2 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **49 warnings** · 2 notes · 0 proposals.

## Warnings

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
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann can carry the Phoenix Ember, and there are three new sights to explore."  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:70  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann is Brave, no longer Grumpy, and carries the Guild Master's own trait: Rallying Voice"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:130  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "While Brann stands, the Company holds firmer when shaken, and a shaken friend near him ste"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:131  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Alastair, the Master Emeritus, Brann's old teacher, comes home to the Quarter with his wif"  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:370  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "He takes the high seat at dinner with Brann beside him; Jasmine and Jovane have their own "  
  _check:_ static:text rules  
  _where:_ src/sim/changelog.js:371  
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
  _where:_ src/sim/talkbank.js:1891  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Guild Master before Brann, who taught Brann the work. He lives in his own house in its wal"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:308  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "At ${B.tag || 'table'} in the high seat at the head of the high table${this.walkers.get('B"  
  _check:_ static:text rules  
  _where:_ src/view/hallmap.js:1484  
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
  _where:_ src/view/hud.js:3261  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "for Brann's weapon only${why ? "  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3262  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "The forge takes the order: the Phoenix Ember, for Brann."  
  _check:_ static:text rules  
  _where:_ src/view/hud.js:3263  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Wren, whoever is actually there: "Each of the four founders has a signature of their own in a fight: Wren's Hawk's Eye, Odri"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:516  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Keeps the Company steady in a hard fight: fewer heroes shaken, and a shaken friend near Br"  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:561  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.
- **dialogue** · A line names the founder Brann, whoever is actually there: "Brann carries it from the start; nobody else can have it."  
  _check:_ static:text rules  
  _where:_ src/view/tips.js:561  
  _fix:_ Use the hero who is present (a placeholder), or say it without a name.

## Notes

- **language** · Line breaks: 1742 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 130682 lines from 531 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src

## Timings

**The slowest ten:** data:language: every table and tip 1.7 s; static:text rules 0.4 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| data:language: every table and tip | 1.7 | 30 | 2 |
| static:text rules | 0.4 | 15 | 49 |

