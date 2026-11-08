# Audit & Logic Policing Engine: report

Build `iq-m5-193`, 2026-11-08 14:00 UTC, 66 s. Layers: static, data.

**96 errors** (bugs a player can meet) · **20 warnings** (wrong, inconsistent, or against a standing rule) · 114 notes · 0 proposals (what to build or change next).

## Errors

- **batch three** · The place idea "Friends in every town" (town-friends) is not built.  
  _where:_ src/sim/pursuits.js
- **batch three** · The place idea "Known by name" (local-epithets) is not built.  
  _where:_ src/sim/pursuits.js
- **batch three** · The place idea "The Pilgrims' Way" (pilgrims-way) is not built.  
  _where:_ src/sim/pursuits.js
- **furniture in use** · "gullsmack" (vehicle) is neither used by anyone nor exempt: give it a use (src/world/uses.js USES: its pose, side, height and users) or say why it is only looked at (EXEMPT).  
  _where:_ src/world/uses.js
- **furniture in use** · "wreck" (set) is neither used by anyone nor exempt: give it a use (src/world/uses.js USES: its pose, side, height and users) or say why it is only looked at (EXEMPT).  
  _where:_ src/world/uses.js
- **handbook** · The tip "sig:fair-mummers" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:mummerscart" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:fair-beast-show" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:beastwagon" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:car-ride-along" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:car-far-tales" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:masterwagon" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:war-sortie" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:war-drill" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:commandtent" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:nv-first-year" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:settlerhut" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:local-craft" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:fitter" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "fitting" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "challenge" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:town-rivalries" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "curio:pz_sortie" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "curio:pz_mask" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "curio:pz_collar" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "curio:pz_seal" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "curio:pz_fartale" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "curio:pz_stone" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:sm-island-run" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:smackhouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "curio:pz_gullrock" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:house-seats" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:seathall" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:loafmass" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:roadfeast" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:holdnight" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:hm-reading-room" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:hm-beggar-king" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:sm-free-traders" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:ch-cutters-mark" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:ch-furnace-night" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:hg-ice-fishing" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:hg-holmgang" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:rm-knot-cords" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:rm-low-water" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:gw-militia" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:mb-mill-wheel" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:th-hedge-laying" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:th-drovers-night" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:fw-thatching-bee" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:fw-herb-wife" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:ab-burners-eyes" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:ab-ash-cairns" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:cw-pass-log" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:cw-last-hearth" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:gh-moon-tide" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "sig:gh-cliff-eggs" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:rollsroom" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:ragcourt" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:customhouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:cuttershall" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:furnacehouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:icehut" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:lawhouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:cordhouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:bellhut" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:militiahall" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:sluicehouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:hedgeshed" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:droveyard" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:reedstore" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:herbhouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:cartyard" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:passhouse" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:refuge" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:driftstore" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "svc:eggerhut" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:furnace" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:lowwater" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:hedgelay" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:drovers" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "feast:moontide" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "threadLead" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "beggarWatch" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "nightShore" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "cutterMark" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "knotReading" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "militia" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "flourSaved" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "fenTonic" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "ashCairns" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **handbook** · The tip "passLog" is mapped to a page "places3" that does not exist.  
  _where:_ src/view/handbook.js
- **release** · src/sim/fitting.js is not in the service worker's SHELL: the installed app breaks offline when it is needed.  
  _where:_ sw.js  
  _fix:_ Add it to SHELL.
- **release** · src/sim/gullmap.js is not in the service worker's SHELL: the installed app breaks offline when it is needed.  
  _where:_ sw.js  
  _fix:_ Add it to SHELL.
- **rig** · The rig reaches into the sim; it must only read what a unit shows.  
  _where:_ src/view/rig.js
- **seats** · "bld_seathall" looks like a seat but is not in the seat registry: nobody can sit on it.  
  _where:_ src/world/seats.js  
  _fix:_ Give it its sitting spots and facing in src/world/seats.js.

## Warnings

- **local names** · Saltmere's own "gullrock" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Varrow Mill's own "seatcourt" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Varrow Mill's own "loafmass" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Varrow Mill's own "patronask" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Ashcombe's own "seatcourt" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Ashcombe's own "roadfeast" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Ashcombe's own "patronask" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Morrandt's own "seatcourt" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Morrandt's own "holdnight" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Morrandt's own "patronask" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **local names** · Morrandt's own "seathunt" gives no local name.  
  _where:_ src/sim/epithets.js BY_ACT
- **rules** · giant-bosses: M6: the giant bosses are not built yet; the monster builder's masters are held now.  
  _where:_ tools/police/rules.mjs
- **tooltips** · The tip "sig:sm-island-run": its how is 531 letters (at most 240).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:sm-island-run" is too long for the card (850 letters).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "sig:sm-island-run" runs to 28 lines on a small phone (at most 22 with its HOW and handbook line).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "svc:smackhouse": its how is 307 letters (at most 240).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "bld:smackhouse": its how is 307 letters (at most 240).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "fitting": its what is 271 letters (at most 230).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "fitting": its forWhat is 261 letters (at most 230).  
  _where:_ src/view/tips.js
- **tooltips** · The tip "challenge": its what is 234 letters (at most 230).  
  _where:_ src/view/tips.js

## Notes

- **audit leftovers** · Seasons by the month, the scenes' own things, dungeon looks by kind, the Pilgrims' Way and a rescue's recruit held.  
  _where:_ tools/police/audit116.mjs
- **bestiary** · 18 families; the new ten breed at barrow 17, sylvan 9, bound 7, troll 19, giant 14, gloom 11, crone 11, wraith 20, brood 14, lurker 13 sites (counted by grade); masters: barrow 2, sylvan 1, bound 1, troll 1, giant 1, gloom 1, crone 1, wraith 1, brood 1, lurker 1.  
  _where:_ src/sim/monsters.js
- **brynja** · Brynja has 594 lines of her own (153 conversations with her part); the founders can still cast 618 of the older conversations.  
  _where:_ src/sim/banter.js
- **docs** · src/sim/displaytips.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/fitting.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/gullmap.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/gullrock.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/houseseats.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/lodging.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/puhooks.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/pursuits.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/pursuits1.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/wayfare.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/townstage3.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **furniture in use** · Catalogue furniture: 151 used at their work, 12 seats, 10 beds, 68 only looked at (EXEMPT, each with its reason).  
  _where:_ src/world/uses.js
- **gear G1** · Damage a second across each calling's bases: knight 3.1%, ranger 0.0%, mage 0.0%, cleric 0.0%, paladin 3.1%, berserker 3.1%, rogue 4.6%, warlock 0.1%, bard 3.1%.  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 94%, ranger Longbow 92%, ranger Recurve 92%, mage Rod 99%, warlock Staff 96%, bard Arming Sword 92%.  
  _where:_ src/sim/run.js heroFight
- **gear G1** · A played contract's haul: 19 pieces (18 worn on the way), worn, salvaged.  
  _where:_ src/sim/haul.js
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _where:_ src/sim/bases.js
- **gear G2** · 7157 of 7800 affixes rolled with a range, 10.1% of them top rolls.  
  _where:_ src/sim/items.js
- **gear G2** · Damage a second across each calling's off-hand pieces: knight 0.3%, mage 2.2%, cleric 2.2%, paladin 0.4%, berserker 2.8%, rogue 0.2%, warlock 2.2%, bard 0.0%.  
  _where:_ src/sim/bases.js
- **gear G2** · kit 0.76 (expected 4.10): master's health 117% of a full match; kit 0.95 (expected 4.10): master's health 117% of a full match; kit 1.19 (expected 4.10): master's health 117% of a full match; kit 1.52 (expected 4.10): master's health 117% of a full match.  
  _where:_ src/sim/run.js partyStrength
- **gear G2** · The Steward's line: "The Steward fitted the Blade of the Test on Brann (+25% damage a second); the Sturdy Flail went to the stash. | The Steward cleared out what nobody can use: 2 salvaged.".  
  _where:_ src/sim/guild.js fitLine
- **gear G2** · 4 older saves keep every piece's affixes as they were.  
  _where:_ src/sim/save.js
- **gear G2** · Ranges, top rolls, the fight affixes' words, the off hand's traits, the boss match, the Steward's fit and old pieces all hold.  
  _where:_ src/sim/items.js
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
- **handbook** · The handbook maps "fight plan", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "focus mark", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kill order", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "shield mark", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pennant mark", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "regroup", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pull", which the policing's feature list does not know.  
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
- **handbook** · The handbook maps "reading gear", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the item card", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "weapon bases", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the haul", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "loot beams", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "gear swaps", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "kept pieces", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the Company's camp", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "camping", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "build queue", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lent heroes", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "sleepers", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "field dressings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "mending draughts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "friendly telegraphs", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "lodgings", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "beds", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "retainer", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "roster", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "new districts", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "tracked quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "pursued quests", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest givers", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "keepers", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "haggling", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "quest choices", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "turning points", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "time limits", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **handbook** · The handbook maps "the purpose of a visit", which the policing's feature list does not know.  
  _where:_ tools/police/handbook.mjs
- **heroes** · People: 6 skin tones, 8 faces, 10 hair styles in 9 colours, 6 beards; 658 weapons and off-hands, 251 icons, 136 floor sprites.  
  _where:_ tools/art/heroes82.py
- **iq-m5-137** · The founders' family names, the Paladin a holy warrior, the light held, the sturdier people and the modelled trophies hold.  
  _where:_ tools/police/heroB137.mjs
- **keeper** · 21 keepers' talk read in person (Saltmere's and a weir-keeper), none away; 97 buildings to visit checked, each with someone in charge (38 keepers of the view's own, the rest the town's people, who open the talk card).  
  _where:_ src/sim/keepertalk.js
- **keepers** · 45 keepers' rumours heard in person across the lasting places: 5 dungeons and 12 legends charted, once a stay each.  
  _where:_ src/sim/keepertalk.js keeperRumour, hearKeeper
- **language** · Line breaks: 1479 handbook and tip texts wrapped at four widths; 0 bad breaks.  
  _where:_ src/gfx/font.js
- **language** · The language engine read 23534 lines from 233 modules, every tip, chit-chat in three places and the calendar: 0 faults.  
  _where:_ src
- **life steal** · 13 sources of life steal, each drawn in one of 6 looks.  
  _where:_ src/sim/run.js LEECH_SOURCES
- **lighting** · People are lit as a whole by the light where they stand; the canvas fills the screen to its foot and the strip to its top.  
  _where:_ src/view/unitlight.js
- **mood** · Talk by mood: 207 openings in 42 families, 468 answers and 52 push-backs over 13 voices, 81 townsfolk lines; 15808 two-line exchanges; 82 written conversations by family. Sampled 202 exchanges: storm 8, feast 7, rain 7, crypt 7, depths 6, burned 6, hardfight 6, victory 6, bossdoor 6, night 6, camp 6, fog 6, tavern 6, fey 5, snow 5, road 5, sewer 5, dawn 5, hall 5, frostvault 5, forge 5, wreck 5, ruin 5, town 5, frost 4, hardship 4, wealth 4, named 4, ash 4, puzzle 4, wounded 4, lowsupply 4, cult 4, flood 4, elite 4, mine 4, clear 4, drip 3, rival 3, draft 3, mist 2, fallen 1. Lines by context: node tools/moodsample.mjs.  
  _where:_ src/sim/mood.js
- **puzzles** · "runes:oldtongue" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **puzzles** · "plates:tiles" try trails off with "...": fine in speech, never in a label.  
  _where:_ src/sim/puzzles.js
- **quests** · Town quest kinds: 24, with a choice: 10; turning points in the story: 5.  
  _where:_ src/sim/questkinds.js
- **quests** · Scenes with a closing: 59; the wall builds from 430 parts.  
  _where:_ src/sim/scene.js
- **quests** · Story steps into quest dungeons: 10 (lair, escort, rescue, relic); town quests: 5.  
  _where:_ src/sim/arcs.js
- **rules** · 108 rule lines in CLAUDE.md, 128 ledger entries: 119 held by checks (11 with a gap noted), 1 by eye only, 9 about the work, 1 not built yet.  
  _where:_ tools/police/rules.mjs
- **saves** · This build's own saves are not in the corpus yet (iq-m5-193); add them at release: node tools/savecompat.mjs --make .  
  _where:_ tools/savecorpus/
- **scenes** · Scene "toll": a long bubble (69 letters): "Carry this writ to the next town. The road is yours, and coin for it."  
  _where:_ src/sim/scene.js (scene toll)
- **scenes** · Scene "gullrock": a long bubble (68 letters): "A holy thing was kept on this rock once, before the raiders took it."  
  _where:_ src/sim/scene.js (scene gullrock)
- **scenes** · Scene "gullrock": a long bubble (68 letters): "A holy thing was kept on this rock once, before the raiders took it."  
  _where:_ src/sim/scene.js (scene gullrock)
- **seats** · Seats in the registry: 14 kinds.  
  _where:_ src/world/seats.js
- **sheets** · 56 sheets and 6 scenes in the table. Taps from the tab bar today: 3: rival, games, commission, buildq, lodgings; 2: charter, ledger, treasury, household, couriers, notices, wall, bestiary, houses, handbook, banner, ranks, works, auction, build, room, vault, forge, curios, ghero, recruits, stash, relics, company, site, place, group, feed, request, away, quests, quest, life, building, keeper, talk, svcs, svc, merchant, temple, stables, campstash, hero, item, supply, contract, boss, map, log; 1: guild, roster.  
  _where:_ src/view/sheets.js SHEETS  
  _fix:_ Within the budgets: 22 sheets used often at two taps or fewer, every sheet at three or fewer.
- **signed off** · Every signed-off number checked stands as the user signed it.  
  _where:_ tools/police/rulechecks.mjs
- **skill animation** · 209 cast skills, each its own animation: the closest pair (g_death, s_mark) shares 67% of its shapes (fails at 75%).  
  _where:_ src/view/spellbook.js
- **skill fx** · 217 skills, each its own look and icon; friend and harm told apart for each; the brightest cast lights 1.31% of a dark view near white (p_interv); 82 foe moves each drawn, warnings red and orange, theirs never gold.  
  _where:_ src/view/spells.js
- **swap** · Larger dungeons for five or six: 22 lasting sites (Saint Orra's Reliquary, Cinderfield Mausoleum, Hollowmere Deep, Kingsgrave, The Long Stair, Crypt of Ash...); six sample floors 95 rooms for four, 135 for six.  
  _where:_ src/sim/trip.js bigOf
- **talk147** · Parts cast over the library, cleric: Brann 2109, Wren 2460, Odrin 1992, Brynja 1848, Mirela 1671.  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, knightRogue: Brann 2311, Wren 1523, Odrin 1586, Brynja 1670, Tamsin 1423, Corwin 1483.  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, bardWarlock: Brann 2181, Wren 2025, Odrin 1077, Brynja 1944, Columba 1889, Ylva 958.  
  _where:_ src/sim/banter.js
- **talk147** · Parts cast over the library, clericRogue: Brann 2162, Wren 1522, Odrin 1613, Brynja 1893, Mirela 1684, Corwin 1494.  
  _where:_ src/sim/banter.js
- **talk147** · A Company of five or six: 108 newcomer conversations (welcome 31, history 16, past 7, settling 28, friends 16, belong 10), 24 a cleric's (16 with the Paladin), 18 for five or six; views: 38 newcomer exchanges, 28 single lines, 12 group exchanges; muttering for rogue, warlock, bard, cleric.  
  _where:_ src/sim/newtalk.js
- **town life** · 164 performances for 162 activities; 25 trades for the townsfolk.  
  _where:_ src/view/perform.js

