// What a wet place is worth to a party, read ahead (sim/elements.js plays it): lightning and frost carried into flooded
// halls catch more of the foe at once, and storm spirits do the same to us. The Steward leans a little by it when he
// picks who goes where, and the summary of a contract nobody watches counts it, each by what the heroes really carry.
import { loadout } from './skills.js';
import { STORM_SK } from './elements.js';
import { FROST_SK, CRACK_SK } from './ice.js';
import { weatherAt } from './realm.js';
export const RR = {away: .04, lean: .6, tide: .6, rain: .25};      // of a fight's reading at full water; of the Steward's; how much of the Tide Halls lies under water, and of low halls in a downpour
/* how much of the water these heroes can use: 0 to 1.5 */
export function roomHand(heroes, g){ let storm = 0, frost = 0, crack = 0; for (const h of heroes) if (h) for (const q of loadout(h, g)){ if (STORM_SK.has(q.id)) storm = 1; if (FROST_SK[q.id]) frost = 1; if (CRACK_SK[q.id]) crack = 1; }
  return storm + frost*.3 + (frost && crack ? .2 : 0); }
/* the summary's: opts as a contract's */
export function roomAway(heroes, opts, g){ if (!opts.ground) return 0; const W = opts.weather, wet = W && W.k === 'flood' ? W.strength || 1 : opts.where && opts.where.special === 'tide' ? RR.tide : 0; if (!wet) return 0;
  const foe = ((opts.monsters || {}).list || []).some(m => m && m.look === 'stormsp') ? 1 : 0; return RR.away*wet*(roomHand(heroes, g) - foe); }
/* the Steward's: a site for these heroes, as the weather stands today */
export function roomLean(g, names, site){ const A = weatherAt(g) || {}, wet = site.special === 'tide' ? RR.tide : (A.k === 'rain' || A.k === 'storm') && A.sev >= 3 && site.terrain !== 'ash' ? RR.rain : 0;
  return wet ? RR.lean*wet*roomHand(names.map(n => g.heroes[n]), g) : 0; }
