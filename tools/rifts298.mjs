// Hollow Rifts on the long road (M6.5): guilds played hour by hour as tools/beastroad277.mjs plays them, started at a rank
// and level, the Charter's RIFTS as given. Prints the Rifts opened, who closed them, the sure pieces, the conditions,
// renown and continuity. node tools/rifts298.mjs [guilds=2] [days=40] [rank=C] [level=34] [mode=steward|ask|never] [v=0].
// Used by tools/police/rifts298.mjs.
import { playGuild } from './beastroad277.mjs';
import { fixRifts, riftFaults, isRift, setRiftsMode } from '../src/sim/rifts.js';
import { SITES, dayNo } from '../src/sim/realm.js';

export function playRifts(k, days, o){
  o = o || {}; const seen = {opened: new Set(), conds: [], faults: [], max: 0, pieces: 0, hard: 0};
  const hook = g => {
    if (!g._rmode){ g._rmode = 1; setRiftsMode(g, o.mode || 'steward'); }
    const live = SITES.filter(s => isRift(s) && !s.gone); seen.max = Math.max(seen.max, live.length);
    for (const s of live) if (!seen.opened.has(s.id)){ seen.opened.add(s.id); seen.conds.push(s.rift.mods.length); if (s.rift.hard) seen.hard++; }
    if ((g.clock / 3600 | 0) % 24 === 3) for (const f of riftFaults(g, SITES)) seen.faults.push(`day ${dayNo(g)}: ${f}`);
  };
  const out = playGuild(k, days, Object.assign({rank: o.rank || 'C', level: o.level || 34, hook}, o.seed ? {seed: o.seed} : {}));
  out.seen = seen; out.F = fixRifts(out.g); out.pieces = (out.g.stash || []).concat(...Object.values(out.g.heroes).map(h => Object.values(h.gear || {}))).filter(it => it && it.rift).length;
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const G = +(process.argv[2] || 2), D = +(process.argv[3] || 40), rank = process.argv[4] || 'C', lv = +(process.argv[5] || 34), mode = process.argv[6] || 'steward', v = +(process.argv[7] || 0);
  for (let k = 0; k < G; k++){ const t0 = Date.now(), R = playRifts(k, D, {rank, level: lv, mode}), S = R.seen, F = R.F;
    const by = {}; for (const e of F.log) by[e.k] = (by[e.k] || 0) + 1;
    console.log(`guild ${k}: ${D} days at rank ${R.g.realm.rank} (${Math.round((Date.now() - t0)/1000)} s): rifts opened ${S.opened.size} (hardest ${S.hard}), at most ${S.max} open at once, conditions ${S.conds.join(' ')}; log ${JSON.stringify(by)}; clears ${F.clears.length} (company ${F.clears.filter(c => c.by === 'company').length}); sure pieces kept ${R.pieces}`);
    console.log(`  continuity: ${R.breaks.length ? R.breaks.length + ' breaks' : 'no breaks'}; faults: ${S.faults.length ? S.faults.slice(0, 5).join(' | ') : 'none'}`);
    if (v){ for (const b of R.breaks.slice(0, 6)) console.log('   break', JSON.stringify(b).slice(0, 200)); for (const f of R.g.realm.feed.filter(x => /Rift/.test(x.text)).slice(-12)) console.log('   feed:', f.day, f.text.slice(0, 220)); } }
}
