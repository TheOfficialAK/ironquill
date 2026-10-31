// The quest log and the purpose of a visit (iq-m5-064), played: guilds for weeks as the game plays them while you are
// away, with the player's hand on the log now and then (a quest tracked, one taken up, one set aside). Prints the log's
// states, what each stay was for, how fast a tracked quest is worked, and the policing's faults (sim/questlog.js
// questFaults). Usage: node tools/questlogtest.mjs [guilds=3] [days=40] [verbose]
import { player } from './police/sim.mjs';
const GUILDS = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 40), V = !!process.argv[4];
const QL = await import('../src/sim/questlog.js'), RE = await import('../src/sim/realm.js');
const tot = {states: {}, purposes: {}, tracked: 0, worked: [], faults: {}, firstPicks: 0, firstServe: 0, stays: 0, notWorked: 0};
for (let k = 0; k < GUILDS; k++){
  const {g, advance} = await player(5100 + k*7919); let tr = null, trackedAt = null, lastStay = null;
  for (let h = 0; h < DAYS*24; h++){ advance(RE.HOUR); const day = RE.dayNo(g);
    // the player tracks the first accepted quest with somewhere to go, every 8 days; stops when it is worked or done
    if (h % 24 === 12 && day % 8 === 3 && !g.qlog?.track){ const e = QL.questLog(g).find(e => e.state === 'accepted' && e.target && !e.target.wait); if (e){ const r = QL.trackQuest(g, e.key); tr = e.key; trackedAt = h; tot.tracked++; if (V) console.log(`g${k} d${day} track ${e.title}: ${r}`); } }
    if (tr){ const e = QL.questEntry(g, tr); if (!e || e.state === 'inhand' || e.state === 'done'){ tot.worked.push(h - trackedAt); if (V) console.log(`g${k} d${day} ${e ? e.state : 'gone'} after ${h - trackedAt} h`); tr = null; g.qlog.track = null; }
      else if (h - trackedAt > 24*6){ tot.notWorked++; if (V) console.log(`g${k} d${day} not worked in 6 days: ${e.title} (${e.state}) ${JSON.stringify(e.target)}`); tr = null; g.qlog.track = null; } }
    // the player takes up an offered one now and then
    if (h % 24 === 18 && day % 5 === 0){ const e = QL.questLog(g).find(e => e.state === 'offered'); if (e){ const r = QL.acceptQuest(g, e.key); if (V) console.log(`g${k} d${day} accept ${e.title}: ${r}`); } }
    for (const f of QL.questFaults(g)) tot.faults[f.k + ': ' + f.text.replace(/\d+/g, '#')] = (tot.faults[f.k + ': ' + f.text.replace(/\d+/g, '#')] || 0) + 1;
    const L = g.life; if (L && L.place && L.since !== lastStay){ lastStay = L.since; tot.stays++; const p = (L.purpose || {}).k || 'none'; tot.purposes[p] = (tot.purposes[p] || 0) + 1; }
    if (L && L.purpose && L.place) for (const [n, a] of Object.entries(L.acts || {})) if (a.from === L.since || a.from === L.since + 1){ const key = n + ':' + L.since; if (!tot['_' + key]){ tot['_' + key] = 1; tot.firstPicks++; if (/the reason the Company came|for a quest/.test(a.why || '')) tot.firstServe++; } }
  }
  for (const e of QL.questLog(g)) tot.states[e.state] = (tot.states[e.state] || 0) + 1;
  if (V){ console.log(`guild ${k}: the log at day ${DAYS}`); for (const e of QL.questLog(g).slice(0, 14)) console.log(`   ${e.state.padEnd(8)} ${e.tracked ? '*' : ' '} ${e.kind} · ${e.title} · ${e.need} · ${e.where || ''}${e.target && e.target.wait ? ' · WAIT ' + e.target.wait : ''}`); }
}
console.log(`${GUILDS} guilds, ${DAYS} days`);
console.log('log states at the end:', JSON.stringify(tot.states));
console.log('stays by purpose:', JSON.stringify(tot.purposes), `(${tot.stays} stays)`);
console.log(`first pick of a stay serving its purpose or a quest: ${tot.firstServe} of ${tot.firstPicks}`);
console.log(`tracked: ${tot.tracked}; worked within 6 days: ${tot.worked.length} (hours ${tot.worked.join(', ')}); not worked: ${tot.notWorked}`);
const F = Object.entries(tot.faults); console.log(F.length ? 'faults:\n' + F.map(([k, n]) => `   ${n} × ${k}`).join('\n') : 'no faults');
