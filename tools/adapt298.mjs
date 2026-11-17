// Enemies that adapt (M6.5): a guild played as tools/beastroad277.mjs plays it with the same line-up throughout, then
// (with `switch`) its seats 5 and 6 changed half way. Prints each family's step and way, the feed's lines and continuity.
// node tools/adapt298.mjs [days=60] [rank=C] [level=34]. Used by tools/police/rifts298.mjs.
import { playGuild } from './beastroad277.mjs';
import { fixAdapt, adaptFaults } from '../src/sim/adapt.js';
import { dayNo } from '../src/sim/realm.js';
export function playAdapt(k, days, o){ o = o || {}; const seen = {faults: [], maxStep: 0, ups: 0, fades: 0};
  const hook = g => { const A = fixAdapt(g); for (const F of Object.values(A.fam)) seen.maxStep = Math.max(seen.maxStep, F.step || 0); if ((g.clock / 75 | 0) % 24 === 5) for (const f of adaptFaults(g)) seen.faults.push(`day ${dayNo(g)}: ${f}`); };
  const out = playGuild(k, days, Object.assign({rank: o.rank || 'C', level: o.level || 34, hook}, o.seed ? {seed: o.seed} : {}));
  const A = fixAdapt(out.g); seen.ups = A.log.filter(e => e.k === 'up').length; seen.fades = A.log.filter(e => e.k === 'fade').length; out.seen = seen; out.A = A; return out; }
if (import.meta.url === `file://${process.argv[1]}`){
  const D = +(process.argv[2] || 60), rank = process.argv[3] || 'C', lv = +(process.argv[4] || 34);
  const t0 = Date.now(), R = playAdapt(0, D, {rank, level: lv}), S = R.seen;
  console.log(`${D} days at rank ${R.g.realm.rank} (${Math.round((Date.now() - t0)/1000)} s): steps up ${S.ups}, faded ${S.fades}, highest step ${S.maxStep}; families: ${Object.entries(R.A.fam).map(([f, F]) => `${f} ${F.step} (${F.way}, ${F.wins} wins)`).join(', ')}`);
  console.log(`  continuity: ${R.breaks.length ? R.breaks.length + ' breaks' : 'no breaks'}; faults: ${S.faults.length ? S.faults.slice(0, 4).join(' | ') : 'none'}`);
  for (const f of R.g.realm.feed.filter(x => /learned|old ways/.test(x.text)).slice(-6)) console.log('   feed:', f.day, f.text); }
