# Audit & Logic Policing Engine: report

Build `iq-m5-099`, 2026-11-03 09:01 UTC, 144 s. Layers: static, data.

**89 errors** (bugs a player can meet) · **3 warnings** (wrong, inconsistent, or against a standing rule) · 49 notes · 0 proposals (what to build or change next).

## Errors

- **language** · A line puts "the" before the guild's name: "Rank E. The houses of the realm remember the Godhand's name."  
  _where:_ src/sim/arcs.js:40  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Broken Charter is mended, line by line. The Godhand has a purpose again."  
  _where:_ src/sim/arcs.js:41  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Win three rival guilds round to stand with the Godhand at the Ashgate."  
  _where:_ src/sim/arcs.js:67  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Three rival guilds swear to stand with the Godhand when it goes down to the Ashgate."  
  _where:_ src/sim/arcs.js:67  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Ashgate. The story of the Godhand's oath is told. The Unending begins."  
  _where:_ src/sim/arcs.js:69  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A rival guild has sworn to break the Godhand. Watch the roads."  
  _where:_ src/sim/arcs.js:156  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Win one rival guild's friendship, to show the realm the Godhand is not alone."  
  _where:_ src/sim/arcs.js:158  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Another guild stands with the Godhand, and {rival} finds itself short of friends."  
  _where:_ src/sim/arcs.js:158  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Crossed the Godhand in a feud."  
  _where:_ src/sim/arcs.js:212  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "K: For the Godhand."  
  _where:_ src/sim/banter.js:628  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "For the Godhand."  
  _where:_ src/sim/banter.js:890  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Every mark of the end game is met. The Godhand's name will outlast the realm itself."  
  _where:_ src/sim/endgame.js:58  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand Games in ${P.name}"  
  _where:_ src/sim/games.js:57  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "${by === 'steward' ? 'The Steward calls' : 'The guild calls'} the Godhand Games in ${P.name}: ${Math"  
  _where:_ src/sim/games.js:60  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand Games in ${P.name}, ${['the first', 'the second', 'the third', 'the fourth', 'the fifth'"  
  _where:_ src/sim/games.js:72  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand Games open in ${P.name}: banners on every roof, stalls round the square, and the realm's"  
  _where:_ src/sim/games.js:73  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The final of the tourney at the Godhand Games in ${P.name}"  
  _where:_ src/sim/games.js:96  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The tourney final at the Godhand Games in ${P.name}: ${who(a)} against ${who(b)}, in the tiltyard be"  
  _where:_ src/sim/games.js:100  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The ${ev.laurel} Laurel of the Godhand Games, won by ${w.name} in ${P.name}"  
  _where:_ src/sim/games.js:132  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand Games close in ${P.name}: ${said.length ? said.join('; ') : 'a thin field in the rain, b"  
  _where:_ src/sim/games.js:143  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "stays in ${P.name} for the Godhand Games, to compete in the guild's own festival"  
  _where:_ src/sim/games.js:157  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "for the Godhand Games in ${P.name}, the guild's own festival, to compete"  
  _where:_ src/sim/games.js:159  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Fought a boss alongside the Godhand in ${s.name}."  
  _where:_ src/sim/guild.js:250  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Raced the Godhand through ${s.name}."  
  _where:_ src/sim/guild.js:250  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Were brought out of ${s.name} by the Godhand."  
  _where:_ src/sim/guild.js:250  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Were trapped in ${s.name}; the Godhand could not reach them."  
  _where:_ src/sim/guild.js:250  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "the Godhand Games"  
  _where:_ src/sim/happen.js:100  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Kingsbane, Oath of the Godhand"  
  _where:_ src/sim/items.js:115  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Cleared a level of ${siteName} beside the Godhand."  
  _where:_ src/sim/meet.js:118  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Traded with the Godhand in ${siteName}."  
  _where:_ src/sim/meet.js:118  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Were helped by the Godhand when hurt in ${siteName}."  
  _where:_ src/sim/meet.js:118  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Beat the Godhand to a cache in ${siteName}."  
  _where:_ src/sim/meet.js:119  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Raced the Godhand for a cache in ${siteName}, and lost."  
  _where:_ src/sim/meet.js:119  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Turned on the Godhand in ${siteName}, and were beaten."  
  _where:_ src/sim/meet.js:119  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Turned on the Godhand in ${siteName}."  
  _where:_ src/sim/meet.js:119  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The crypt beneath the Ashgate. The Godhand was founded to keep it shut."  
  _where:_ src/sim/realm.js:156  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A stone from the Godhand's first hearth: the hall knows its own."  
  _where:_ src/sim/relics.js:51  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand turned down their ${({lend: 'request for a hero', trade: 'offer of a chest', tip: 'tip',"  
  _where:_ src/sim/rivals.js:176  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "${n} of the Godhand spent a day with them."  
  _where:_ src/sim/rivals.js:180  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand bought a chest from them."  
  _where:_ src/sim/rivals.js:181  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand took their tip."  
  _where:_ src/sim/rivals.js:182  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A truce with the Godhand."  
  _where:_ src/sim/rivals.js:183  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "${q.name} now count the Godhand as ${now === 'Nemesis' ? 'their nemesis' : now === 'Rival' ? 'a riva"  
  _where:_ src/sim/rivals.js:207  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "${q.name} think better of the Godhand: ${now === 'Ally' ? 'allies now' : now === 'Friendly' ? 'frien"  
  _where:_ src/sim/rivals.js:207  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand ambushed one of their parties on the road, and won."  
  _where:_ src/sim/rivals.js:246  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A party of ${q.name} was ambushed on the road by the Godhand."  
  _where:_ src/sim/rivals.js:248  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand tried to ambush one of their parties on the road, and was beaten."  
  _where:_ src/sim/rivals.js:251  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "${q.name} beat off an ambush by the Godhand on the road."  
  _where:_ src/sim/rivals.js:252  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand? Let them through. Let them through!"  
  _where:_ src/sim/scene.js:255  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Always, for the Godhand."  
  _where:_ src/sim/scene.js:282  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "{hero} wins the tourney of the Godhand Games!"  
  _where:_ src/sim/scene.js:351  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "{foe} wins the tourney of the Godhand Games!"  
  _where:_ src/sim/scene.js:351  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Not bad, for one of the Godhand."  
  _where:_ src/sim/scene.js:359  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Banner of the Godhand"  
  _where:_ src/sim/skills.js:142  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Epic of the Godhand"  
  _where:_ src/sim/skills.js:225  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand Games"  
  _where:_ src/sim/treasury.js:36  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Their scouts were seen watching the Godhand hall."  
  _where:_ src/sim/vault.js:142  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Their raid on the Godhand hall was beaten off."  
  _where:_ src/sim/vault.js:209  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "They raided the Godhand hall and got away with it."  
  _where:_ src/sim/vault.js:224  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "the Godhand Games are on in {town}"  
  _where:_ src/sim/wall.js:75  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The guild starts out as the Godhand, a name you can change. It is said everywhere: by heroes and tow"  
  _where:_ src/view/handbook.js:270  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand Games! Take your places!"  
  _where:_ src/view/townstage.js:535  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Hear now the saga of the Godhand!"  
  _where:_ src/view/townstage.js:737  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "THE GODHAND GAMES"  
  _where:_ src/view/treasurysheet.js:107  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Rank E. The houses of the realm remember the Godhand's name."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Broken Charter is mended, line by line. The Godhand has a purpose again."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Win three rival guilds round to stand with the Godhand at the Ashgate."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Three rival guilds swear to stand with the Godhand when it goes down to the Ashgate."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Ashgate. The story of the Godhand's oath is told. The Unending begins."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A rival guild has sworn to break the Godhand. Watch the roads."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Win one rival guild's friendship, to show the realm the Godhand is not alone."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Another guild stands with the Godhand, and {rival} finds itself short of friends."  
  _where:_ src/sim/arcs.js ARCS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "For the Godhand."  
  _where:_ src/sim/banter.js CONVOS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The crypt beneath the Ashgate. The Godhand was founded to keep it shut."  
  _where:_ src/sim/company.js SITES  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "the Godhand Games"  
  _where:_ src/sim/happen.js PIECES  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Kingsbane, Oath of the Godhand"  
  _where:_ src/sim/items.js UNIQUE  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A stone from the Godhand's first hearth: the hall knows its own."  
  _where:_ src/sim/questdungeons.js RELICS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand? Let them through. Let them through!"  
  _where:_ src/sim/scene.js SCENES  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Always, for the Godhand."  
  _where:_ src/sim/scene.js SCENES  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "{hero} wins the tourney of the Godhand Games!"  
  _where:_ src/sim/scene.js SCENES  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "{foe} wins the tourney of the Godhand Games!"  
  _where:_ src/sim/scene.js SCENES  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Not bad, for one of the Godhand."  
  _where:_ src/sim/scene.js SCENES  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Banner of the Godhand"  
  _where:_ src/sim/skills.js RARE  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "Epic of the Godhand"  
  _where:_ src/sim/skills.js RARE  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The Godhand Games"  
  _where:_ src/sim/treasury.js TREASURY_TIPS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "the Godhand Games are on in {town}"  
  _where:_ src/sim/wall.js WALL_CORE  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "The guild starts out as the Godhand, a name you can change. It is said everywhere: by heroes and tow"  
  _where:_ src/view/handbook.js HANDBOOK  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A relic, one of a kind. A stone from the Godhand's first hearth: the hall knows its own."  
  _where:_ src/view/tips.js TIPS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".
- **language** · A line puts "the" before the guild's name: "A Grade VIII site in the peaks, 7 floors deep. The crypt beneath the Ashgate. The Godhand was founde"  
  _where:_ src/view/tips.js TIPS  
  _fix:_ The rule: the user, 1 and 3 Nov: "the guild is just Godhand".

## Warnings

- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **rules** · peek: Peeking in is not on main yet; its check comes with the build (homes stay shut is held by "buildings stay shut").  
  _where:_ tools/police/rules.mjs
- **rules** · quest-rework: The quest rework is not on main yet; its checks come with the build.  
  _where:_ tools/police/rules.mjs

## Notes

- **brynja** · Brynja has 594 lines of her own (152 conversations with her part); the founders can still cast 597 of the older conversations.  
  _where:_ src/sim/banter.js
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **guildname** · No line the player reads hard-codes the guild's name.  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _where:_ src/sim/guildname.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 15.  
  _where:_ src/sim/hall.js
- **handbook** · The handbook maps "dungeon settings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "above-ground dungeons", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "monster families", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "others in dungeons", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "treasure hunters", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beyond the dungeon", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad fights", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "squad quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "following squads", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "callings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the party rule", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "rage", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "aura", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "leap", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "life steal", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "bloodlust", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "partyRule", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "subclass", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "paths", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "gear swaps", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kept pieces", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "field dressings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mending draughts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "friendly telegraphs", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "tracked quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the purpose of a visit", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **how** · 1159 tips say how to get, use or complete their thing (42 only describe); 53 handbook pages, 118 features each with a page; 1192 tips lead to their page.  
  _where:_ src/view/tips.js
- **language** · Line breaks: 1449 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 17202 lines from 162 modules, every tip, chit-chat in three places and the calendar: 25 faults.  
  _where:_ src
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _where:_ src/sim/run.js LEECH_SOURCES
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, rain 7, feast 7, crypt 7, depths 6, tavern 6, burned 6, hardfight 6, night 6, fog 6, bossdoor 6, camp 6, victory 6, road 5, town 5, sewer 5, wreck 5, dawn 5, ruin 5, hall 5, snow 5, frostvault 5, forge 5, fey 5, flood 4, wealth 4, mine 4, wounded 4, ash 4, puzzle 4, elite 4, lowsupply 4, clear 4, cult 4, hardship 4, frost 4, named 4, draft 3, drip 3, rival 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _where:_ src/sim/mood.js
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **quests** · Scenes with a closing: 59; the wall builds from 412 parts.  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **rules** · 89 rule lines in CLAUDE.md, 108 ledger entries: 97 held by checks (4 with a gap noted), 1 by eye only, 10 about the work, 3 not built yet.  
  _where:_ tools/police/rules.mjs
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **seats** · Seats in the registry: 13 kinds.  
  _where:_ src/world/seats.js
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _where:_ tools/police/rulechecks.mjs
- **text** · Double space in "fff obo  fff"  
  _where:_ src/view/skillart2.js:16
- **text** · Double space in "eee  eee eee"  
  _where:_ src/view/skillart2.js:31
- **tooltips** · 1201 tips in the glossary, every one complete and within the card.  
  _where:_ src/view/tips.js
- **town life** · 127 performances for 125 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js

