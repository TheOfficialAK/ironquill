# Audit & Logic Policing Engine: report

Build `iq-m5-344`, 2026-11-30 12:39 UTC, 27 s. Layers: static, data (default). 3 checks.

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

**The slowest ten:** static:code: no undefined names 16.6 s; data:gear G1: bases, the card, the haul 10.1 s; data:armour by type (iq-m5-242) 0.1 s.

**Over budget (1):** static:code: no undefined names 16.6 s of 15 s.

| Check | Seconds | Budget | Findings |
|---|---|---|---|
| static:code: no undefined names | 16.6 | 15 | 0 |
| data:armour by type (iq-m5-242) | 0.1 | 30 | 1 |
| data:gear G1: bases, the card, the haul | 10.1 | 30 | 4 |

