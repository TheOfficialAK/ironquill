// Guild raids of three parties (M6.5): a guild played as tools/beastroad277.mjs plays it, at a rank and level, with the
// player's hand sending a guild raid on a Deep Wards dungeon whenever one can be sent. Prints the raids set, how each
// wing went, the heart, and continuity. node tools/graid298.mjs [guilds=1] [days=30] [rank=B] [level=50] [v=0].
// Used by tools/police/rifts298.mjs.
import { playGuild } from './beastroad277.mjs';
import { fixGraid, raidDungeons, proposeGraid, launchGraid, graidWhy, graidFaults } from '../src/sim/guildraid.js';
import { GRAID_API } from '../src/sim/guildraid.js';
import { dayNo } from '../src/sim/realm.js';

export function playGraid(k, days, o){
  o = o || {}; const seen = {sent: 0, why: {}, faults: [], meets: 0};
  const hook = g => {
    const G = fixGraid(g), BH = g.realm.beasts; if ((g.clock / 75 | 0) % 24 !== 9 || G.plan || (BH && (BH.hunt || BH.ask || BH.pending))) return;      // (never over a beast's hunt the Steward has taken up)
    for (const D of raidDungeons(GRAID_API)){ const w = graidWhy(g, GRAID_API, D.site); if (w){ seen.why[w.split(':')[0]] = (seen.why[w.split(':')[0]] || 0) + 1; continue; }
      const P = proposeGraid(g, GRAID_API, D.site); const e = launchGraid(g, GRAID_API, P); if (!e){ seen.sent++; break; } seen.why[e] = (seen.why[e] || 0) + 1; }
    for (const f of graidFaults(g, GRAID_API)) seen.faults.push(`day ${dayNo(g)}: ${f}`);
  };
  const out = playGuild(k, days, Object.assign({rank: o.rank || 'B', level: o.level || 50, hook}, o.seed ? {seed: o.seed} : {}));
  out.seen = seen; out.G = fixGraid(out.g); return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const N = +(process.argv[2] || 1), D = +(process.argv[3] || 30), rank = process.argv[4] || 'B', lv = +(process.argv[5] || 50), v = +(process.argv[6] || 0);
  for (let k = 0; k < N; k++){ const t0 = Date.now(), R = playGraid(k, D, {rank, level: lv}), S = R.seen, G = R.G;
    console.log(`guild ${k}: ${D} days at rank ${R.g.realm.rank} (${Math.round((Date.now() - t0)/1000)} s): raids sent ${S.sent}, done ${G.log.length} (won ${G.log.filter(r => r.won).length}, shut ${G.log.filter(r => r.shut).length}, gone round ${G.log.filter(r => r.round).length}); not sent: ${JSON.stringify(S.why)}`);
    console.log(`  continuity: ${R.breaks.length ? R.breaks.length + ' breaks' : 'no breaks'}; faults: ${S.faults.length ? S.faults.slice(0, 4).join(' | ') : 'none'}`);
    if (v){ for (const b of R.breaks.slice(0, 6)) console.log('   break', JSON.stringify(b).slice(0, 200)); for (const f of R.g.realm.feed.filter(x => /guild raid|Deep Wards/i.test(x.text)).slice(-10)) console.log('   feed:', f.day, f.text.slice(0, 220)); } }
}
