# Audit & Logic Policing Engine: report

Build `iq-m5-269`, 2026-11-12 03:39 UTC, 240 s. Layers: static, data, world (default). 163 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **3 warnings** · 286 notes · 0 proposals.

## Warnings

- **handbook** · The page "Time, speed and time away": WHAT YOU DO is 433 letters (at most 330: concise).  
  _check:_ data:how and the handbook  
  _where:_ src/view/handbook.js
- **rules** · early-ideas: Not built yet: enemies that adapt (a design for sign-off first, with M6), the Ascension I quest (with Ascension), Hollow Rifts, guild raids and mythic grades (M6), the Hollow Descent (after the end game).  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _check:_ data:the audit's leftovers held  
  _where:_ tools/police/audit116.mjs
- **backs** · 780 backs drawn of 780 wanted; 135 composed looks checked; the atlas 512 x 5423.  
  _check:_ data:true backs (iq-m5-195)  
  _where:_ tools/art/backs191.py
- **backs: crowns and mythic masters (iq-m5-261)** · the crown's back on its front's grid; 3 mythic masters drawn from behind; shots: node tools/shots238.cjs <dir> [port]  
  _check:_ data:the crowns and the mythic masters from behind (iq-m5-261)  
  _where:_ tools/shots238.cjs
- **bestiary** · 22 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _check:_ data:the new monster families  
  _where:_ src/sim/monsters.js
- **boss mechanics (iq-m5-226)** · 59 masters' ways drawn: one at III and IV, two at V and VI, three at VII and VIII, the same each time; Tyrant one more; every family worded; 7 battle kinds in every voice (counts only).  
  _check:_ data:boss mechanics by grade (iq-m5-226)  
  _where:_ src/sim/bossmech.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _check:_ data:Brynja, her name and voice  
  _where:_ src/sim/banter.js
- **building site** · The Quarter's talk about the building work: 136 lines in 8 situations and every voice (kept private).  
  _check:_ data:building sites: stages, kit, poses  
  _where:_ src/view/buildsite.js
- **building site** · Rooms painted at every stage and tier: 15; pictures 379.  
  _check:_ world:building sites: every stage drawn for every room and tier  
  _where:_ src/view/buildart.js
- **collections (iq-m5-191)** · The Armourer's Roll is a hook: when G3 lands, give it its sheet, its row in the table of sheets and its boon (src/sim/collections.js ROLL).  
  _check:_ data:collections: the books, the cap, never a count (iq-m5-191)  
  _where:_ src/sim/collections.js
- **crossings** · The crossings' pieces (iq-m5-216): ferries 33, fords 21, bridges being mended 21 and mended 21 built and held.  
  _check:_ world:scene crossings and the water  
  _where:_ src/sim/scene.js
- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/epicfoes.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _check:_ static:handoff code map  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **epic foes** · 4 families, 4 great beasts, 4 settings, 10 puzzle kinds checked.  
  _check:_ data:the epic quests' foes and puzzles  
  _where:_ src/sim/monsters.js
- **fire on its source** · Flames on their sources: 4 sprites with a fire's light, the wall torch, the walls-down cresset, the realm map's torch posts and the held torch.  
  _check:_ world:fire on its source  
  _where:_ src/world/catalogue.js
- **flat** · towns: 22 laid out, 22256 things placed (10341 sprites drawn as their 3D models, 11915 as lit sprites, of which 2761 indoors, 473 cramped, 6 woods by the catalogue's reasons, 0 lying low on the ground), 39608 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · quarter: 18 laid out, 22764 things placed (6709 sprites drawn as their 3D models, 16055 as lit sprites, of which 1341 indoors, 24 cramped by the catalogue's reasons, 0 lying low on the ground), 21566 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · dungeons: 60 laid out, 6649 things placed (1009 sprites drawn as their 3D models, 5437 as lit sprites, of which 519 indoors, 30 searched by the catalogue's reasons, 0 lying low on the ground), 1009 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · scenes: 69 laid out, 7405 things placed (1080 sprites drawn as their 3D models, 6325 as lit sprites, of which 3970 woods by the catalogue's reasons, 0 lying low on the ground), 1948 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the forward camp: 3 laid out, 509 things placed (57 sprites drawn as their 3D models, 452 as lit sprites, of which 284 woods by the catalogue's reasons, 0 lying low on the ground), 96 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · the camp by the road: 3 laid out, 808 things placed (87 sprites drawn as their 3D models, 721 as lit sprites, of which 413 woods by the catalogue's reasons, 0 lying low on the ground), 111 3D models standing on their contact shadows.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ tools/police/flat216.mjs
- **flat** · The realm map: 6756 pieces of country in 42 chunks baked, 5798 casting their shadow, 1 with their own baked in, 957 field bounds lit as built, 0 under 5 px lying in the grass; 42 draws of the living layer read, each with its shadow.  
  _check:_ world:no flat sprite on any surface (iq-m5-216)  
  _where:_ view/realmmap.js
- **follow-ups** · Unlearned skills hidden: 81 heroes read (every calling and path, levels 1, 40, 100).  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/sim/skills.js
- **follow-ups** · The Company's rows on one page: 400 sheets paged.  
  _check:_ data:follow-ups: the elk, the Howe, watch again, keepers  
  _where:_ src/view/uiengine.js
- **follow-ups** · A giant's places: 12 floors, 818 pieces at 1.45 times a person's.  
  _check:_ world:a giant's furniture in the Howe  
  _where:_ src/world/rules.js GIANT_SCALE
- **furniture in use** · Catalogue furniture: 156 used at their work, 12 seats, 10 beds, 112 only looked at (EXEMPT, each with its reason).  
  _check:_ data:furniture in use: every piece used or exempt  
  _where:_ src/world/uses.js
- **furniture in use** · 15600 pieces people use in five towns, the Quarter and a camp; 14097 (90%) with a free side, its user turned to it; 119 kinds; 18105 places a user stands, 0 with the piece drawn over them.  
  _check:_ world:furniture in use: a free side, never drawn over its user  
  _where:_ src/world/uses.js
- **gathering** · 17 places built: 78 gathering places, each at its new size; every service built.  
  _check:_ world:gathering places bigger  
  _where:_ src/view/citymap.js SVC, GATHER
- **gear G1** · Damage a second across each calling's bases: knight 3.1%, ranger 0.0%, mage 0.0%, cleric 0.0%, paladin 3.1%, berserker 3.1%, rogue 4.6%, warlock 0.1%, bard 3.1%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 94%, ranger Longbow 92%, ranger Recurve 92%, mage Rod 99%, warlock Staff 96%, bard Arming Sword 92%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · A played contract's haul: 12 pieces (12 worn on the way), worn.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/haul.js
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G2** · 7153 of 7800 affixes rolled with a range, 10.5% of them top rolls.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/items.js
- **gear G2** · Damage a second across each calling's off-hand pieces: knight 0.3%, mage 2.2%, cleric 2.2%, paladin 0.4%, berserker 2.8%, rogue 0.2%, warlock 2.2%, bard 0.0%.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/bases.js
- **gear G2** · kit 0.76 (expected 4.10): master's health 117% of a full match; kit 0.95 (expected 4.10): master's health 117% of a full match; kit 1.19 (expected 4.10): master's health 117% of a full match; kit 1.52 (expected 4.10): master's health 117% of a full match.  
  _check:_ data:gear G2: affixes, bosses, traits, the Steward  
  _where:_ src/sim/run.js partyStrength
- **gear G2** · The Steward's line: "The Steward fitted the Blade of the Test on Brann (+25% damage a second); the Sturdy Flail went to the stash. | The Steward cleared out what nobody can use: 2 salvaged.".  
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
- **gear G3** · The Steward counts a power: Brann's amulet 3.4% plain, 5.4% with Sunward Mercy.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/run.js heroFight
- **gear G3** · The Roll learns the stronger of two, keeps each item once, and imprints the same piece: Talisman of Sunward Mercy.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/forge.js
- **gear G3** · CHOOSE AFFIX rolls the chosen affix and only it, the plan names it before paying, and with no pick the Steward's stays.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/forge.js
- **gear G3** · 6 older saves keep every piece as it was (0 legendary and ancestral pieces among them).  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/save.js
- **gear G3** · Every legendary and ancestral base has its look: in hand for every calling and band, 98 icons, each with its floor sprite.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ tools/art/gear182.py
- **gear G3** · The powers, their rolls and size, the Steward's count, the Roll, imprinting, old pieces and the art all hold.  
  _check:_ data:gear G3: powers, the Roll, the art  
  _where:_ src/sim/powers.js
- **grand** · Grand floors built: 322 at 22 great places (four and six); corridors carved wide 7500; barriers across them 395; chasms with their bridges 202; set pieces 568; rooms of other shapes 3374.  
  _check:_ world:grand floors as built  
  _where:_ src/sim/dungeon.js
- **guildname** · No line the player reads hard-codes the guild's name.  
  _check:_ static:the guild's name in the source  
  _where:_ src
- **guildname** · Every written line follows the guild's name; the banner has its divisions, emblems, tips and page.  
  _check:_ data:the guild's name and banner  
  _where:_ src/sim/guildname.js
- **hall rooms** · The Armoury: Gear is mended at the hall 45% quicker (90% with the Forge built beside it); the repairs bill is 15% less. Wall pieces: 29.  
  _check:_ data:the hall's rooms: armoury, wall pieces  
  _where:_ src/sim/hall.js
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
- **handbook** · The handbook maps "events on the water", which the policing's feature list does not know.  
  _check:_ data:how and the handbook  
  _where:_ tools/police/handbook.mjs
- **heat and commissions (iq-m5-203)** · Talk: 2 dungeon topics in 13 voices, 312 lines in all (chronicle, chit-chat, wall).  
  _check:_ data:the Heat dial and commissions (iq-m5-203)  
  _where:_ src/sim/heattalk.js
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 1066 weapons and off-hands, 373 icons, 258 floor sprites.  
  _check:_ data:heroes, people and gear (iq-m5-082)  
  _where:_ tools/art/heroes82.py
- **how** · 1832 tips say how to get, use or complete their thing (45 only describe); 75 handbook pages, 126 features each with a page; 1863 tips lead to their page.  
  _check:_ data:how and the handbook  
  _where:_ src/view/tips.js
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _check:_ data:heroes and fights (iq-m5-137)  
  _where:_ tools/police/heroB137.mjs
- **item sets** · Six sets of four: worn whole by their callings, bonuses at two and four, powers for their own callings only, tips, a page and art for every piece.  
  _check:_ data:item sets: six sets, bonuses, tips, art  
  _where:_ src/sim/setdata.js
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 105 buildings to visit checked, each with someone in charge (42 keepers of the view's own, the rest the town's people, who open the talk card).  
  _check:_ data:the keeper's card in person only  
  _where:_ src/sim/keepertalk.js
- **keepers** · 51 keepers' rumours heard in person across the lasting places: 5 dungeons and 12 legends charted, once a stay each.  
  _check:_ data:keepers' rumours charted  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **lair** · Floors built: 357; the end a gateway or on a loop 0; rooms beyond it 0.  
  _check:_ world:the lair at the end of the way  
  _where:_ src/sim/dungeon.js
- **language** · Line breaks: 1558 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _check:_ data:language: every table and tip  
  _where:_ src/gfx/font.js
- **language** · The language engine read 31693 lines from 307 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _check:_ data:language: every table and tip  
  _where:_ src
- **language** · Talk for every new feature: 26 builds, 57 situations forced on and heard; the bank holds 398 lines, 194 exchanges, 47 for townsfolk, 32 for keepers, 48 for the household, 29 for leaving (counts only).  
  _check:_ data:language: talk for every new feature  
  _where:_ src/sim/talkbank.js
- **language** · One formatter: 21 cases, 4001 values through the older helpers, 5 raw-number rules, 0 wrong.  
  _check:_ data:one number formatter  
  _where:_ src/sim/numfmt.js
- **language** · No dead ends: 1 lines on sheets and cards name a place on screen; 1 sit beside the button that goes there.  
  _check:_ static:language: no dead ends  
  _where:_ src/view, src/main.js
- **language** · Words that fit the speaker: 19019 lines filled for 54303 speakers (every calling, weapon kind, founder or not); mismatches 0 where nothing gates them, 1 turned away by a gate (the casting or the bubble) (conversations 1); reasons: speaks of their blade without one 1.  
  _check:_ data:language: words that fit the speaker  
  _where:_ src/sim/wordfit.js
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _check:_ data:life steal, seen  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _check:_ static:people lit as a whole, the whole screen  
  _where:_ src/view/unitlight.js
- **monbacks** · 102 monster backs drawn of 102 wanted; 54 side-on looks on their gaits; 70 of 70 monster looks resolve from behind.  
  _check:_ data:monster backs (iq-m5-209)  
  _where:_ tools/art/monbacks209.py
- **mood** · Talk by mood: 271 openings in 54 families, 468 answers and 52 push-backs over 13 voices, 90 townsfolk lines; 20332 two-line exchanges; 82 written conversations by family. Sampled 266 exchanges: storm 8, crowd 8, feast 7, rain 7, crypt 7, depths 6, hardfight 6, camp 6, night 6, newhands 6, fog 6, victory 6, waterside 6, cinder 6, fenland 6, bossdoor 6, pack 6, tavern 6, burned 6, squadsout 6, town 5, ruin 5, road 5, captains 5, hall 5, snow 5, nemesis 5, fey 5, wreck 5, frostvault 5, dawn 5, forge 5, sewer 5, elite 4, lowsupply 4, named 4, hardship 4, clear 4, puzzle 4, wounded 4, tight 4, wealth 4, ash 4, flood 4, mine 4, frost 4, cult 4, rival 3, training 3, drip 3, draft 3, guarding 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _check:_ data:talk by mood  
  _where:_ src/sim/mood.js
- **outskirts** · Round the towns: Reedmarsh eeltrap 4; Fenwick withyfence 35, peatbank 5, peatstack 6; Cinderhold slagheap 6, fallenframe 4, spoilheap 6, rails 1, f_orecart 1; Ashby spoilheap 10, rails 2, f_orecart 3, fallenframe 1, slagheap 4, oldadit 1. Past the scenes' edges: fen road 7, fen woods 8, fen camp 7, fen ford 7, fen bridge 7, fen ferry 8, ash road 6, ash woods 8, ash camp 6, ash ford 6, ash bridge 4, ash ferry 8.  
  _check:_ world:the fen's and the Reach's working country round towns and scenes (iq-m5-209)  
  _where:_ src/view/outskirts209.js
- **packs** · 9 callings in 4 kinds of kit, each drawn from the front and from behind either way, at most 56 fills a hero a frame.  
  _check:_ data:packs on the road: every calling, front and back  
  _where:_ src/view/travelkit.js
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
- **puzzles** · Floors built: 234; with puzzles 234; secret rooms 167; chasms 112; side wings 181.  
  _check:_ world:sprawling floors  
  _where:_ src/sim/sprawl.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _check:_ data:the quest rework: givers, terms, choices, limits  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 71; the wall builds from 561 parts.  
  _check:_ data:scene closings, the quest log, the wall  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _check:_ data:quest dungeons  
  _where:_ src/sim/arcs.js
- **realm map** · Crossings on the realm map: 12 bridge stone, 3 bridge timber, 2 ferry timber; 9 landings, 62 dungeons' pictures, 215 roads and streets walked (809 points over water, each on a deck).  
  _check:_ world:realm map crossings and placement  
  _where:_ src/world/crossings.js
- **realm map** · Seasons by the calendar: Thawmoot bud, Seedtide fresh, Blossomtide fresh, Highsun summer, Haysel summer, Reaping summer, Leaffall turn, Mistmoon autumn, Hearthfall fall, Frostmoot bare, Deepwinter bare, Candlemark bare; night from 21:00, a quarter of the windows or fewer lit by midnight.  
  _check:_ world:realm map seasons, night and scatter  
  _where:_ src/view/realmmap.js
- **realm map** · Thawmoot: 99 chunks; eeltrap 53, game:deer 19, game:hare 49, game:heron 32, hedge 1337, mill 15, peat:cut 23, peat:stack 35, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 702, wattle 31, well 7, withy 122, work:adit 10, work:frame 8, work:pit 15, work:rails 39, work:scrub 76, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.5% (0.5% before iq-m5-209, 1.4% without the pass), cinder 4.9% (7.6% before iq-m5-209, 9.2% without the pass), heartland 4.3% (2.6% before iq-m5-209, 6.1% without the pass), vellmarch 3.8% (3.8% before iq-m5-209, 4.3% without the pass), gloamfen 0.9% (1.0% before iq-m5-209, 1.0% without the pass); Heartland hedge pieces 1276 (2231 before); placing 59 ms a chunk (59 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **realm map** · Deepwinter: 99 chunks; eeltrap 53, game:deer 19, game:hare 49, game:heron 32, hedge 1337, mill 15, peat:cut 23, peat:stack 35, ruin:cairn 7, ruin:chapel 4, ruin:ring 4, ruin:tower 5, ruin:wall 5, wall 702, wattle 31, well 7, withy 122, work:adit 10, work:frame 8, work:pit 15, work:rails 39, work:scrub 76, work:spoil 49, work:tip 23, work:tub 5; open grass by region frostspine 0.5% (0.5% before iq-m5-209, 1.4% without the pass), cinder 4.9% (7.6% before iq-m5-209, 9.2% without the pass), heartland 5.0% (3.1% before iq-m5-209, 7.1% without the pass), vellmarch 3.8% (3.8% before iq-m5-209, 4.3% without the pass), gloamfen 0.9% (1.0% before iq-m5-209, 1.0% without the pass); Heartland hedge pieces 1276 (2231 before); placing 62 ms a chunk (61 without).  
  _check:_ world:the realm map's open country filled (iq-m5-195)
- **rules** · 131 rule lines in CLAUDE.md, 151 ledger entries: 142 held by checks (5 with a gap noted), 0 by eye only, 10 about the work, 2 not built yet.  
  _check:_ static:the rules ledger  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-269); add them at release: node tools/savecompat.mjs --make .  
  _check:_ data:the save corpus and migrations  
  _where:_ tools/savecorpus/
- **scenefix204** · Road events by how the Company travels, the coach in a scene, the fade and the closing card; words that fit the hand; "on the way" only on the way: checked.  
  _check:_ data:road scenes by the way of travel, words that fit the hand  
  _where:_ src/sim/events.js
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene toll)
- **scenes** · Scene "passenger": a long bubble (56 letters): "There is a place up there the old folk will not go near."  
  _check:_ data:events and scenes  
  _where:_ src/sim/scene.js (scene passenger)
- **scenes and portraits** · 416 busts painted (52 people, 8 expressions), with blinks, breaths, speech and both facings.  
  _check:_ data:scenes and portraits: the rig, the layouts, the tips  
  _where:_ src/view/bustrig.js
- **seats** · Seats in the registry: 14 kinds.  
  _check:_ data:seats: spots and facing  
  _where:_ src/world/seats.js
- **sheets** · 67 sheets and 6 scenes in the table. Taps from the tab bar today: 3: bestiary, deeds, fame, annals, rival, games, commission, buildq, lodgings, curios, beyond, fitpick; 2: charter, epic, ledger, treasury, household, couriers, notices, wall, collections, houses, handbook, settings, banner, ranks, works, auction, build, room, vault, forge, ghero, muster, recruits, stash, relics, finder, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, makers, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _check:_ static:the table of sheets and their reach  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 23 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _check:_ data:numbers the user signed off  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _check:_ data:every skill its own animation  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.31% of a dark view near white (p_interv); 105 foe moves each drawn, warnings red and orange, theirs never gold.  
  _check:_ data:skill and foe effects  
  _where:_ src/view/spells.js
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _check:_ data:a Company of six: seats, founders  
  _where:_ src/sim/trip.js bigOf
- **talk banks** · Item sets' talk: 204 lines in the dungeon and the views, and the talk bank's situation for iq-m5-217; kept private.  
  _check:_ data:item sets: their talk  
  _where:_ src/sim/settalk.js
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
- **tenants and tales (iq-m5-188)** · New tenants in 24% of 3720 resettlings worked out.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/refill.js
- **tenants and tales (iq-m5-188)** · Tales off 26% (firm 10%), worse 50% of those.  
  _check:_ data:tenants and tales (iq-m5-188)  
  _where:_ src/sim/tales.js
- **the five ticks (iq-m5-265)** · 121 resettlings with new tenants: the news wrong about 27% of the time, the true family never changed  
  _check:_ data:the five ticks (iq-m5-265)  
  _where:_ src/sim/refill.js
- **the five ticks (iq-m5-265)** · 5 commission deeds, the news and the road tales sometimes wrong, the text size in 3 steps, the build's talk in the bank  
  _check:_ data:the five ticks (iq-m5-265)
- **the history audit's partial pieces (iq-m5-216)** · The bell: 18 rings over 18 raids from six homes.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the history audit's partial pieces (iq-m5-216)** · The summary model: a tonic in thick fog +0.050 strength; one of two fitted against hard frost +0.0040, floors x0.9940.  
  _check:_ data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216)
- **the water lapping** · The realm map: 1746 lap points on its rivers and lakes over the chunks looked at; 9 landings' boats bobbing.  
  _check:_ world:the lap at soft banks and on the realm map  
  _where:_ src/view/realmlap.js chunkLap
- **tooltips** · 1877 tips in the glossary, every one complete and within the card.  
  _check:_ data:tooltips  
  _where:_ src/view/tips.js
- **town life** · 170 performances for 168 activities; 25 trades for the townsfolk.  
  _check:_ data:town life: performances and poses  
  _where:_ src/view/perform.js
- **ui** · Tap areas: 2149 buttons grown on 400 random screens, none overlapping or off the screen.  
  _check:_ data:tap areas grown, never shared  
  _where:_ src/view/tapslop.js
- **ui** · Numbers tinted whole: ranges, codes and wrapping checked; 180 item card ranges tinted whole.  
  _check:_ data:numbers and ranges one colour, whole  
  _where:_ src/gfx/legible.js
- **waits** · What waits: 8 kinds (haul on company, offer on company, lend on map, raise on hall, request on guild, finder on heroes, urgent on guild, path on heroes); 6 brought about and dealt with; each dot cleared.  
  _check:_ data:what waits for you  
  _where:_ src/view/waits.js
- **weather** · Lightning: 3.7 flashes a minute in a full storm, at most 0.14 white at the top of the view, rising 0.023 a frame, never under 5.0 s apart.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **weather** · 10 open rooms watched through rain, sleet and snow: 312868 pixels fell, 0 inside; 122900 puddles, 0 inside.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/weather.js
- **weather** · 330 days of three realms by the game minute (239 changes of weather): the sky's levels move by at most 0.015 a minute (wet), the light by 1.67 levels; layers slide 0.19 px a frame panning, puddles 0.00.  
  _check:_ world:weather: steady, indoors, seasons  
  _where:_ src/view/wxmix.js
- **world** · places' own looks: 17 lasting places in 9 styles, every set of looks its own; 37 sign devices, 9 house forms, 6 hall layouts, 4 market layouts.  
  _check:_ world:each place's own looks (iq-m5-269)
- **world** · Grandeur: the capital 352 cells across with 538 buildings, its tallest 334 px (13.4 people: the cathedral's spire), its palace 224 px; next Greywater 237 px, Saltmere 237 px.  
  _check:_ world:scale against a person  
  _where:_ view/buildart.js GRAND
- **world** · Tables and desks at the belt: f_table 0.40, f_desk 0.40, f_maptable 0.40, longtable 0.40, clothtable 0.40 (band 0.37 to 0.45).  
  _check:_ world:tables at the belt (iq-m5-195)  
  _where:_ src/gfx/tabletop.js
- **world** · Dungeon dressing (view only): 30 floors, 91 flat pieces and 11.1 standing a floor.  
  _check:_ world:dungeon dressing, view only (iq-m5-195)  
  _where:_ src/view/dundress.js
- **world** · Standing dressing by the room's kind (iq-m5-209): 84 floors, 1128 rooms, 0.77 standing pieces a room (10.3 a floor), 60% of rooms bare; 2.4 ms a floor (worst 5), 37 walks worked out a floor.  
  _check:_ world:standing dressing by the room's kind (iq-m5-209)  
  _where:_ src/view/dundress.js
- **world** · Highmoor (capital): a great city 352 cells across, 538 buildings in its quarters (craft 66, mid 188, merchant 78, noble 74, poor 82, old 8, suburb 15); squares: market, palace, cathedral; landmarks: palace, cathedral, lake, tiltyard; its river under 3 bridges; 15 suburban houses.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Saltmere (port): a great city 232 cells across, 242 buildings in its quarters (sailor 42, merchant 25, mid 74, noble 25, poor 60); squares: market; landmarks: shipyard, lighthouse.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Cinderhold (mining): a great city 212 cells across, 206 buildings in its quarters (craft 14, miner 48, mid 87, poor 48); squares: market; landmarks: guildhall; its river under 3 bridges; 2 terraces.  
  _check:_ world:places as built  
  _where:_ view/citymap.js METRO
- **world** · Highmoor (capital): a round market 18 cells across round its fountain_grand, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Saltmere (port): a round market 18 cells across round its fountain, 10 stalls, booths and carts on its ring facing in, 8 lamps round the rim.  
  _check:_ world:places as built  
  _where:_ view/citymap.js ROUND
- **world** · Checked 270 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (17% of the ground taken), 23 towns (18% of the ground taken).  
  _check:_ world:places as built  
  _where:_ tools/police/world.mjs
- **world** · Street widths in cells (main, side, lane): capital 12/6/4, port 10/6/4, mining 10/6/4, town 8/6/4, hold 8/6/4, stilt 6/5/4, village 6/5/4, camp 5/5/4, fair 5/5/4; checked in all 17 lasting places.  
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
- **world** · Highmoor (capital): a Cult raid burns 3 buildings and 10 stalls, carts and sheds about its square.  
  _check:_ world:places as built  
  _where:_ view/citymap.js
- **world** · Highmoor: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Saltmere: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Cinderhold: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Hrimgard: no room for a gatehouse (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapter house (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Millbrook: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Thornby: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Ashby: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Coldwater: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Varrow Mill: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Varrow Mill: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Ashcombe: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Morrandt: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Cragfoot: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a new temple roof (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a market hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Fernhythe: no room for a craft hall (the Treasury should not offer it there).  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _check:_ world:works, repair, seasons  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _check:_ world:works, repair, seasons  
  _where:_ src/world/catalogue.js
- **world** · Realm scale: 7 riverboat runs, 9 landings and 2 ferries held to their rivers; craft rowing boat 5 < riverboat 13 < cog 20 < carrack 30; a person 9 high under a ridge of 11 or more.  
  _check:_ world:realm map scale  
  _where:_ src/world/rules.js
- **world** · Highmoor: grows a quarter on its east side (27 cells): 8 houses, 5 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Saltmere: grows a quarter on its south side (27 cells): 13 houses, 10 of them for the households whose houses were bought for the guild's works in the core; 10 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Cinderhold: grows a quarter on its west side (27 cells): 13 houses, 8 of them for the households whose houses were bought for the guild's works in the core; 12 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Hrimgard: grows a quarter on its south side (27 cells): 12 houses, 7 of them for the households whose houses were bought for the guild's works in the core; 5 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Thornby: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Varrow Mill: grows a quarter on its south side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Ashcombe: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Morrandt: grows a quarter on its west side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Fernhythe: grows a quarter on its east side (27 cells): 8 houses, 1 of them for the households whose houses were bought for the guild's works in the core; 8 houses on the realm map.  
  _check:_ world:places grow  
  _where:_ view/citymap.js growTown
- **world** · Places grow: 17 places built with every building heroes use; 30 of those buildings in their place's core; 9 places grew a quarter to rehouse households.  
  _check:_ world:places grow  
  _where:_ src/world/grow.js
- **world** · Every one of the 12 lasting places keeps every work it was offered.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ src/world/towns.js
- **world** · A storm over 5 open inns and taverns: 137729 drop pixels drawn, none over a room's inside.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/weather.js
- **world** · 5 lasting places have an inn and a tavern, each with rooms upstairs; the heroes choose between them by temperament.  
  _check:_ world:offers kept, rain outside, lodging  
  _where:_ view/citymap.js lodgeFor
- **world** · The World Builder's bar (80): Greywater (town) 100 (); Highmoor (capital) 99 (repeats -1); Saltmere (port) 96 (repeats -4); Cinderhold (mining) 97 (repeats -3); Hrimgard (hold) 90 (repeats -10); Reedmarsh (stilt) 94 (repeats -6); Millbrook (village) 100 (); Thornby (village) 100 (); Fenwick (village) 94 (repeats -6); Ashby (village) 100 (); Coldwater (village) 80 (repeats -20); Gullhaven (village) 94 (repeats -6); Varrow Mill (village) 100 (); Ashcombe (village) 100 (); Morrandt (village) 100 (); Cragfoot (village) 100 (); Fernhythe (village) 100 (); Brightwell (village, new) 100 (); Mirewick (village, new) 100 (); Rimeholt (village, new) 100 (); Emberwick (village, new) 100 (); Oathstead (village, new) 100 (); The Pell caravan (camp, new) 100 (); A war camp (camp, new) 100 (); Rook's Fair (fair, new) 100 ().  
  _check:_ world:the World Builder's bar for every town  
  _where:_ tools/police/towns86.mjs
- **world** · 793 older journeys compared with the build before the band: every one unchanged (hours, fares and legs).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northhours.mjs
- **world** · Cragfoot: 20 buildings (inn, tradepost, stables, shrine, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Fernhythe: 17 buildings (inn, tradepost, shrine, apothecary, board).  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · Larkspire: 57 buildings, 12 giant trees, 5 tree-halls, 23 walkway spans, 40 lantern posts, 1 falls.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ view/citymap.js
- **world** · 30 new models in four facings: stormhut 2.24 people; shieling 1.60 people; ropebridge 0.96 people; chainpath 1.44 people; bellframe 1.76 people; minepillar 5.76 people; lampniche 1.32 people; oreboat 0.57 people; bellows 2.60 people; treehall 4.16 people; walkway 2.48 people; lanternpost 1.95 people; cairn 0.86 people; gianttree 30.48 people.  
  _check:_ world:the new country (iq-m5-187)  
  _where:_ tools/northmodels.mjs

## Timings

**The slowest ten:** world:the realm map's open country filled (iq-m5-195) 76.2 s; world:places as built 13.3 s; data:the Treasury 13.0 s; world:grand floors as built 12.6 s; world:no flat sprite on any surface (iq-m5-216) 12.1 s; static:every file parses 8.3 s; world:the new country (iq-m5-187) 8.2 s; world:works, repair, seasons 7.9 s; world:places grow 7.4 s; world:weather: steady, indoors, seasons 6.1 s.

**Over budget (1):** world:the realm map's open country filled (iq-m5-195) 76.2 s of 60 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:the rules ledger | 0.0 | 15 | 3 |
| static:language: the source's words | 0.3 | 15 | 0 |
| data:language: every table and tip | 0.6 | 30 | 2 |
| data:language: talk for every new feature | 3.4 | 30 | 1 |
| data:numbers the user signed off | 0.0 | 30 | 1 |
| static:time waits for decisions | 0.0 | 15 | 0 |
| static:the realm map's crowd budget | 0.0 | 15 | 0 |
| static:a native app's feel | 0.0 | 15 | 0 |
| static:no model identifiers | 0.0 | 15 | 0 |
| static:the table of sheets and their reach | 0.1 | 15 | 1 |
| static:the UI guards wired | 0.0 | 15 | 0 |
| data:tap areas grown, never shared | 0.0 | 30 | 1 |
| data:one number formatter | 0.0 | 30 | 1 |
| static:numbers grouped by the formatter | 0.0 | 15 | 0 |
| data:numbers and ranges one colour, whole | 0.0 | 30 | 1 |
| static:the feed scrolls, the screen kept awake, the ways back | 0.0 | 15 | 0 |
| data:scenes and portraits: the rig, the layouts, the tips | 0.5 | 30 | 1 |
| static:scenes and portraits: drawn where they belong | 0.0 | 15 | 0 |
| static:language: no dead ends | 0.0 | 15 | 1 |
| data:what waits for you | 0.6 | 30 | 1 |
| static:text rules | 0.2 | 15 | 0 |
| static:code hidden by a line comment | 0.2 | 15 | 0 |
| static:art references | 0.7 | 15 | 0 |
| static:offline shell and version | 0.0 | 15 | 0 |
| static:every file parses | 8.3 | 30 | 0 |
| static:handoff code map | 0.0 | 15 | 3 |
| data:events and scenes | 0.0 | 30 | 2 |
| data:tooltips | 0.2 | 30 | 1 |
| data:how and the handbook | 0.0 | 30 | 106 |
| static:tooltip keys | 0.0 | 15 | 0 |
| data:services, camps, couriers | 0.1 | 30 | 0 |
| data:household and pack | 0.0 | 30 | 0 |
| data:gear and care | 0.0 | 30 | 0 |
| data:worn gear fit to fight | 0.0 | 30 | 0 |
| data:skill and foe effects | 4.9 | 30 | 1 |
| data:every skill its own animation | 3.5 | 30 | 1 |
| data:heroes and fights (iq-m5-137) | 0.1 | 30 | 1 |
| data:the rig and scale | 0.0 | 30 | 0 |
| data:the callings | 0.0 | 30 | 0 |
| data:places, curios, signatures | 0.0 | 30 | 0 |
| data:story arcs | 0.0 | 30 | 0 |
| data:skills | 0.0 | 30 | 0 |
| data:monsters | 0.0 | 30 | 0 |
| data:world and roads | 0.0 | 30 | 0 |
| data:heroes, people and gear (iq-m5-082) | 0.0 | 30 | 1 |
| data:armour by type (iq-m5-242) | 0.0 | 30 | 1 |
| data:true backs (iq-m5-195) | 0.2 | 30 | 1 |
| data:monster backs (iq-m5-209) | 0.1 | 30 | 1 |
| data:gear G1: bases, the card, the haul | 4.7 | 30 | 4 |
| data:gear G2: affixes, bosses, traits, the Steward | 0.1 | 30 | 6 |
| data:gear G3: powers, the Roll, the art | 0.1 | 30 | 7 |
| data:item sets: six sets, bonuses, tips, art | 0.0 | 30 | 1 |
| data:Charter presets: the dials only, never Heat or your picks | 0.0 | 30 | 0 |
| data:item sets: their talk | 0.0 | 30 | 1 |
| data:Brynja, her name and voice | 0.1 | 30 | 1 |
| data:talk by mood | 0.1 | 30 | 1 |
| world:signature buildings | 3.4 | 60 | 0 |
| data:the Treasury | 13.0 | 30 | 0 |
| data:relics | 0.0 | 30 | 0 |
| data:places' scenes and legends | 0.7 | 30 | 0 |
| world:the scenes' maps | 0.0 | 60 | 0 |
| data:places, the second batch | 0.0 | 30 | 0 |
| world:the second batch's buildings | 2.3 | 60 | 0 |
| data:places, the third batch | 0.2 | 30 | 0 |
| world:the third batch's buildings | 0.0 | 60 | 0 |
| data:the sites' masters | 0.0 | 30 | 0 |
| data:the new monster families | 0.0 | 30 | 1 |
| data:the epic quests' foes and puzzles | 0.0 | 30 | 1 |
| data:the unlock ladder | 0.0 | 30 | 0 |
| data:dungeon puzzles | 0.0 | 30 | 4 |
| world:sprawling floors | 1.7 | 60 | 1 |
| data:life steal, seen | 0.0 | 30 | 1 |
| data:a fuller world: roads, dungeons, families | 0.4 | 30 | 0 |
| static:the guild's name in the source | 0.1 | 15 | 1 |
| data:the guild's name and banner | 0.1 | 30 | 1 |
| data:the quest rework: givers, terms, choices, limits | 0.0 | 30 | 1 |
| data:scene closings, the quest log, the wall | 0.0 | 30 | 1 |
| data:quest dungeons | 0.0 | 30 | 1 |
| data:the hall's rooms: armoury, wall pieces | 0.0 | 30 | 1 |
| data:town life: performances and poses | 0.0 | 30 | 1 |
| data:seats: spots and facing | 0.0 | 30 | 1 |
| data:the Heat dial and commissions (iq-m5-203) | 0.0 | 30 | 1 |
| data:boss mechanics by grade (iq-m5-226) | 0.0 | 30 | 1 |
| data:the crowns and the mythic masters from behind (iq-m5-261) | 0.0 | 30 | 1 |
| data:the five ticks (iq-m5-265) | 0.0 | 30 | 2 |
| world:each place's own looks (iq-m5-269) | 0.6 | 60 | 1 |
| world:catalogue and art | 0.1 | 60 | 0 |
| world:scale against a person | 4.8 | 60 | 1 |
| world:tables at the belt (iq-m5-195) | 0.0 | 60 | 1 |
| world:dungeon dressing, view only (iq-m5-195) | 0.5 | 60 | 1 |
| world:standing dressing by the room's kind (iq-m5-209) | 1.7 | 60 | 1 |
| world:places as built | 13.3 | 60 | 15 |
| world:works, repair, seasons | 7.9 | 60 | 28 |
| world:realm map scale | 0.0 | 60 | 1 |
| world:realm map crossings and placement | 0.2 | 60 | 1 |
| world:scene crossings and the water | 1.3 | 60 | 1 |
| data:events on the water: scenes, decks, slots (iq-m5-256) | 0.0 | 30 | 0 |
| world:realm map seasons, night and scatter | 0.0 | 60 | 1 |
| world:the realm map's open country filled (iq-m5-195) | 76.2 | 60 | 2 |
| world:the fen's and the Reach's working country round towns and scenes (iq-m5-209) | 1.1 | 60 | 1 |
| data:the save kept once and trimmed (iq-m5-145) | 0.0 | 30 | 0 |
| world:Cinderhold's industry (iq-m5-145) | 0.3 | 60 | 0 |
| data:the realm map: fog over all, snow by the month (iq-m5-145) | 0.0 | 30 | 0 |
| data:beds and lodgings by rank, the retainer (iq-m5-163) | 0.3 | 30 | 0 |
| data:collections: the books, the cap, never a count (iq-m5-191) | 0.1 | 30 | 1 |
| data:captains, orders, purses and the renown pool (iq-m5-173) | 0.3 | 30 | 0 |
| world:places grow | 7.4 | 60 | 10 |
| world:offers kept, rain outside, lodging | 2.8 | 60 | 3 |
| world:gathering places bigger | 2.2 | 60 | 1 |
| data:the keeper's card in person only | 0.7 | 30 | 1 |
| world:the World Builder's bar for every town | 2.3 | 60 | 1 |
| world:weather: steady, indoors, seasons | 6.1 | 60 | 3 |
| data:the raiders' road and the raid watched (iq-m5-197) | 0.0 | 30 | 0 |
| world:the new country (iq-m5-187) | 8.2 | 60 | 5 |
| data:stress, nerve and earned traits (iq-m5-190) | 0.0 | 30 | 0 |
| data:tenants and tales (iq-m5-188) | 0.1 | 30 | 2 |
| data:a Company of six: seats, founders | 0.1 | 30 | 1 |
| data:time away's worth and words | 0.0 | 30 | 0 |
| static:time away settled unseen | 0.0 | 15 | 0 |
| data:the Company's camp: library, area, words | 0.2 | 30 | 0 |
| data:others the whole way | 0.0 | 30 | 0 |
| static:people lit as a whole, the whole screen | 0.0 | 15 | 1 |
| world:fire on its source | 0.0 | 60 | 1 |
| data:the audit's leftovers held | 0.0 | 30 | 1 |
| data:road scenes by the way of travel, words that fit the hand | 0.0 | 30 | 1 |
| data:camps, the build queue, loans: rules and words | 0.0 | 30 | 0 |
| data:epic journeys: the epics, words, tips, the director | 0.0 | 30 | 0 |
| static:epic journeys: the game waits, held, saved | 0.0 | 15 | 0 |
| data:camping inside a long dungeon: numbers, words, the model | 0.0 | 30 | 0 |
| data:furniture in use: every piece used or exempt | 0.0 | 30 | 1 |
| world:furniture in use: a free side, never drawn over its user | 2.5 | 60 | 1 |
| data:building sites: stages, kit, poses | 0.0 | 30 | 1 |
| world:building sites: every stage drawn for every room and tier | 4.6 | 60 | 1 |
| data:life in the Quarter: days, kinds, words | 0.0 | 30 | 0 |
| data:leaving together: words and paces | 0.0 | 30 | 0 |
| data:packs on the road: every calling, front and back | 0.0 | 30 | 1 |
| static:packs on the road only | 0.0 | 15 | 0 |
| data:a Company of five or six talks | 0.4 | 30 | 5 |
| data:grand dungeons: widths, art, words | 0.0 | 30 | 0 |
| world:grand floors as built | 12.6 | 60 | 1 |
| world:the lair at the end of the way | 5.3 | 60 | 1 |
| data:dungeon walls built | 0.0 | 30 | 0 |
| data:keepers' rumours charted | 2.4 | 30 | 1 |
| data:the Cult's last chapter said plainly | 0.0 | 30 | 0 |
| static:two saves: the start page's buttons and the hold | 0.0 | 15 | 0 |
| data:the save corpus and migrations | 1.5 | 30 | 1 |
| data:great days, goods on show, the Quarter's people | 0.0 | 30 | 0 |
| world:shops bigger and fitted out, the waterside | 2.2 | 60 | 0 |
| data:the water's edge in towns: the lap and its settings | 0.0 | 30 | 0 |
| world:the water's edge in towns | 2.3 | 60 | 0 |
| data:the water lapping and the boats bobbing | 0.0 | 30 | 0 |
| world:the lap at soft banks and on the realm map | 2.3 | 60 | 1 |
| data:the fight plan: callings, families, calls, edicts | 0.0 | 30 | 0 |
| data:follow-ups: the elk, the Howe, watch again, keepers | 0.0 | 30 | 2 |
| world:a giant's furniture in the Howe | 0.2 | 60 | 1 |
| static:the ground's stand-in while it bakes | 0.0 | 15 | 0 |
| data:the bell, Gull Rock's way home, the fitters' pick, the wake mark, the summary's weather (iq-m5-216) | 1.3 | 30 | 2 |
| data:names: never "Lark Lark" (iq-m5-233) | 0.0 | 30 | 0 |
| data:the Party Finder: rules and words | 0.0 | 30 | 0 |
| world:no flat sprite on any surface (iq-m5-216) | 12.1 | 60 | 7 |
| data:language: words that fit the speaker | 0.1 | 30 | 1 |
| data:five tiers for every room (iq-m5-218) | 0.0 | 30 | 0 |
| world:the Garrison Ward and one bed a hero (iq-m5-218) | 0.0 | 60 | 0 |

