// Guilds together on the long road (iq-m5-291, M6.3): guilds played hour by hour as tools/beastroad277.mjs plays them
// (contracts by the summary model, hunts and scenes as the game plays them), started at a rank and level, with the
// player's hand standing in for you: every pact offered is sworn, every ally's call answered (or declined with `no`),
// a joint run hosted now and then and other guilds' listings joined. Prints the pacts, the calls, the waiting room, the
// help given both ways and continuity.
// node tools/together291.mjs [guilds=2] [days=60] [rank=C] [level=34] [answer=yes|no|none] [v=0]. Used by tools/police/together291.mjs.
import { playGuild } from './beastroad277.mjs';
import { fixTogether, answerPact, answerCall, openCall, togetherFaults, pacts } from '../src/sim/together.js';
import { roomView, hostJoint, jointSites, joinWithCompany, sendHeroes } from '../src/sim/waitroom.js';
import { dayNo } from '../src/sim/realm.js';

export function playTogether(k, days, o){
  o = o || {}; const seen = {offers: 0, sworn: 0, calls: 0, answered: 0, hosted: 0, joined: 0, sent: 0, listings: new Set(), faults: [], ends: 0};
  const hook = g => {
    const T = fixTogether(g); if (!T) return;
    // a friendly guild or two to begin with, so pacts come (the realm's standing starts at nothing)
    if (!g._seeded){ g._seeded = 1; const L = (g.realm.rivals && g.realm.rivals.list) || []; const lv = o.level || 34, near = q => Math.abs(q.heroes.reduce((a, h) => a + h.lv, 0)/q.heroes.length - lv); L.filter(q => q.alive && !q.cult && q.heroes.length >= 4).sort((a, b) => near(a) - near(b) || a.id - b.id).slice(0, o.friends || 3).forEach(q => q.stand = 35); }
    if (T.offer && T.offer.seenBy !== 1){ T.offer.seenBy = 1; seen.offers++; if (o.answer !== 'none'){ const was = pacts(g).length; answerPact(g, o.answer !== 'no'); if (pacts(g).length > was) seen.sworn++; } }
    const C = openCall(g); if (C && !C.seenBy){ C.seenBy = 1; seen.calls++; if (o.answer === 'yes'){ answerCall(g, C.n, true); seen.answered++; } else if (o.answer === 'no') answerCall(g, C.n, false); }
    for (const L of roomView(g)) seen.listings.add(L.k + ':' + L.n);
    if (o.answer === 'yes' && (g.clock / 3600 | 0) % 97 === 5){ const RV = roomView(g).filter(L => !L.ours);
      const J = RV.find(L => !L.companyWhy && !L.company); if (J && !joinWithCompany(g, J.n)) seen.joined++;
      else { const S = RV.find(L => L.sendable && L.sendable.length); if (S && !sendHeroes(g, S.n, S.sendable.slice(0, 2))) seen.sent++; }
      if (!roomView(g).some(L => L.k === 'joint' && L.ours)){ const s = jointSites(g, 2)[0]; if (s && !hostJoint(g, s.id)) seen.hosted++; } }
    for (const f of togetherFaults(g)) seen.faults.push(`day ${dayNo(g)}: ${f}`);
  };
  const out = playGuild(k, days, Object.assign({rank: o.rank || 'C', level: o.level || 34, hook}, o.seed ? {seed: o.seed} : {}));
  out.seen = seen; out.T = fixTogether(out.g); return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const G = +(process.argv[2] || 2), D = +(process.argv[3] || 60), rank = process.argv[4] || 'C', lv = +(process.argv[5] || 34), ans = process.argv[6] || 'yes', v = +(process.argv[7] || 0);
  for (let k = 0; k < G; k++){ const t0 = Date.now(), R = playTogether(k, D, {rank, level: lv, answer: ans}), S = R.seen, T = R.T;
    console.log(`guild ${k}: ${D} days at rank ${R.g.realm.rank} (${Math.round((Date.now() - t0)/1000)} s): offers ${S.offers}, sworn ${S.sworn}, pacts now ${T.pacts.map(p => `${p.name} ${Math.round(p.warm)}`).join(', ') || 'none'}; calls ${S.calls} (answered ${S.answered}); listings seen ${S.listings.size} (${[...S.listings].map(x => x.split(':')[0]).join(' ')}); hosted ${S.hosted}, joined ${S.joined}, sent ${S.sent}`);
    const kinds = {}; for (const e of T.log) kinds[e.k] = (kinds[e.k] || 0) + 1; console.log('  log:', JSON.stringify(kinds));
    console.log(`  continuity: ${R.breaks.length ? R.breaks.length + ' breaks' : 'no breaks'}; faults: ${S.faults.length ? S.faults.slice(0, 5).join(' | ') : 'none'}`);
    if (v){ for (const b of R.breaks.slice(0, 8)) console.log('   break', JSON.stringify(b).slice(0, 200)); for (const f of R.g.realm.feed.filter(x => /pact|allies|joint run|coalition|waiting room|side by side|merchant's wagons|answer the call|hunt at/i.test(x.text)).slice(-20)) console.log('   feed:', f.day, f.text.slice(0, 200)); } }
}
