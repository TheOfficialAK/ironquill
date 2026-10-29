# Audit & Logic Policing Engine: report

Build `iq-m5-033`, 2026-10-29 03:10 UTC, 11 s. Layers: static, data, sim, live, world, advise (quick).

**0 errors** (bugs a player can meet) · **0 warnings** (wrong, inconsistent, or against a standing rule) · 12 notes · 5 proposals (what to build or change next).

## Notes

- **dialogue** · A mage's line is 101 letters long for a bubble: "Ah, the Sexton's Talisman. Respectable workmanship, Sefa. La..."  
  _where:_ contract at Miller's Barrow (grade 1), party: founders
- **docs** · src/gfx/lru.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/catalogue.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/place.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/rules.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/towns.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **docs** · src/world/works.js is not in CLAUDE.md's code map.  
  _where:_ CLAUDE.md  
  _fix:_ Keep the handoff current.
- **world** · Checked 78 road scenes (11% of the ground taken), 12 dungeon floors (9% of the ground taken), 12 halls (15% of the ground taken), 7 towns (22% of the ground taken).  
  _where:_ tools/police/world.mjs
- **world** · Greywater (town): a Cult raid burns 7 buildings and 5 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Highmoor (capital): a Cult raid burns 10 buildings and 25 stalls, carts and sheds about its square.  
  _where:_ view/citymap.js
- **world** · Seasons (M6): 15 sprite trees wait for seasonal art (f_pine_snow, f_birch_snow, f_spruce, f_pine, f_charred, f_deadtree...); the 3D trees, hedges, beds and roofs are ready.  
  _where:_ tools/art
- **world** · The dungeons' first 3D pieces: 12 columns and anvils across 6 floors.  
  _where:_ src/world/catalogue.js

## Proposals (the advisor)

- **difficulty** · The whole party went down 1 times in 29 contracts; each time they were carried out (a fee, loot left behind, hours lost).  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Measured, not a problem. If it happens often at a grade, the Steward should pick easier contracts after a rout.
- **events** · 39 of 70 road and street events never happened in 30 guild-days: master, book, shelter, mud, wisps, rockfall, wedding, ford, waystone, herbs, battlefield, defiled….  
  _where:_ 1 fresh guilds, 30 days, no player input  
  _fix:_ Check their conditions (region, weather, rank, needs) and weights; an event the player never meets is wasted work.
- **raids** · Stolen gold and items show a countdown to take them back, but there is no way to take them back: they are lost for good.  
  _where:_ src/sim/vault.js  
  _fix:_ The revenge raid (M6): within 3 days, send the Company or a squad against the raiders' hall to recover what they took.
- **scenes** · 8 road events stay a line in the feed: bridge, ashsquall, shoe, herbs, fog, frost, shadow, pass.  
  _where:_ src/sim/scene.js  
  _fix:_ Small finds and weather can stay text; anything with a person in it should be a scene.
- **world** · 11 catalogued things were never placed in any sampled scene, town, hall or floor: f_stall_r, f_stall_g, f_stall_y, f_cityflag, f_cookfire, shrine, lamp, dovecote, tent, scaffold, stonepile. Give each a home in the rules (where it belongs), or list it as unused on purpose.  
  _where:_ src/world/catalogue.js

