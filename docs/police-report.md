# Audit & Logic Policing Engine: report

Build `iq-m5-034`, 2026-10-29 04:36 UTC, 376 s. Layers: static, data, sim, live, world, advise, tools.

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 21 notes · 7 proposals (what to build or change next).

## Notes

- **bases** · 4 guilds, 30 days with a player's hand: 4 forward camps, 31 couriers and walkers home, couriers and camps 1.4% of income.  
  _where:_ tools/police/bases.mjs
- **dialogue** · A ranger's line is 93 letters long for a bubble: "Is that the Saint's Relic of the Sixth Dawn? Gerrit, I take ..." (seen 2 times)  
  _where:_ contract at The Quiet Bells (grade 5), party: two knights
- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..." (seen 3 times)  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **docs** · src/sim/camps.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/couriers.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/ledger.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/sim/services.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/campmap.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/header.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/view/servicesheet.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **long road** · rank E on day 18 (0 real days), lv20 on day 131 (3 real days), rank D on day 138 (3 real days), rank C on day 380 (8 real days), lv40 on day 481 (10 real days), rank B on day 803 (16 real days), lv60 on day 1111 (22 real days); at day 1500: rank B, renown 152,554, top level 64, gold 300,834.  
  _where:_ seed 4100, 1500 days, no player input
- **world** · Checked 252 road scenes (11% of the ground taken), 36 dungeon floors (9% of the ground taken), 18 halls (13% of the ground taken), 15 towns (22% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Greywater (town): a Cult raid burns 7 buildings and 5 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 10 buildings and 25 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Reedmarsh: no room for a watchtower (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapel (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Reedmarsh: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Fenwick: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Gullhaven: no room for a chapter house (the Treasury should not offer it there).  
  _where:_ src/world/works.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js

## Proposals (the advisor)

- **camps** · No forward camp was asked for or set up in 60 days without a player: the Company seldom stays far from the hall that early.  
  _where:_ 2 guilds, 60 days, no player input  
  _fix:_ Measured, not a problem: camps are a mid-game tool. A first-visit tip in a far city could tell the player they exist.
- **couriers** · The Steward sent no courier in 60 days.  
  _where:_ 2 guilds, 60 days, no player input  
  _fix:_ Measured: the Steward sends one only when the guild lacks a calling the hall's tavern cannot supply. It could also send for draughts before a hard contract.
- **difficulty** · The whole party went down 1 times in 178 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 15 of 70 road and street events never happened in 180 guild-days: wisps, ford, waystone, defiled, fog, shadow, brawl, footman, horse, heckle, apprentice, veteran….  
  _where:_ 3 fresh guilds, 60 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.
- **world** · 5 catalogued things were never placed in any sampled scene, town, hall or floor: shrine, lamp, dovecote, scaffold, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

