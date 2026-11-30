# Audit & Logic Policing Engine: report

Build `iq-m5-344`, 2026-11-30 12:30 UTC, 26 s. Layers: static, data, sim (default). 5 checks.

**0 errors not in the baseline** (the run fails on these) · 0 known failures (owned, in tools/police/known.json) · **0 warnings** · 4 notes · 0 proposals.

## Notes

- **gear G1** · Damage a second across each calling's bases: knight 5.0%, ranger 3.0%, mage 2.3%, cleric 2.3%, paladin 5.0%, berserker 5.0%, rogue 4.6%, warlock 2.4%, bard 5.0%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js
- **gear G1** · The card's damage a second against a measured fight: knight Broadsword 98%, paladin Mace 104%, berserker War Axe 99%, rogue Dirk 95%, rogue Curved Dagger 96%, ranger Longbow 95%, ranger Recurve 94%, mage Rod 91%, warlock Staff 101%, bard Arming Sword 98%.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/run.js heroFight
- **gear G1** · A played contract's haul: 19 pieces (19 worn on the way), worn, stash.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/haul.js
- **gear G1** · Bases, the card's numbers, its tips and handbook page, THE HAUL and the view-only loot moment all hold.  
  _check:_ data:gear G1: bases, the card, the haul  
  _where:_ src/sim/bases.js

## Timings

**The slowest ten:** static:code: no undefined names 14.5 s; data:gear G1: bases, the card, the haul 10.7 s; data:services, camps, couriers 0.6 s; data:the Armoury Plan, the south: powers played, art, tips, names (iq-m5-353) 0.2 s; sim:the Armoury Plan, the south: replace, never add (iq-m5-353) 0.0 s.

**Every check within its budget.**

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:code: no undefined names | 14.5 | 15 | 0 |
| data:services, camps, couriers | 0.6 | 30 | 0 |
| data:gear G1: bases, the card, the haul | 10.7 | 30 | 4 |
| data:the Armoury Plan, the south: powers played, art, tips, names (iq-m5-353) | 0.2 | 30 | 0 |
| sim:the Armoury Plan, the south: replace, never add (iq-m5-353) | 0.0 | 150 | 0 |

