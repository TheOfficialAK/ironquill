// The Cult's web on the long road (iq-m5-346): node tools/ash346.mjs [days=700] [seed=4100]. Prints what the web did
// (kinds and days only): cells opened and broken, schemes launched, stopped and landed, Heralds found and fallen.
import { player } from './police/sim.mjs';
const DAYS = +(process.argv[2] || 700), SEED = +(process.argv[3] || 4100);
const {g, advance, M} = await player(SEED), Re = M.Re, count = {}, seen = new Set();
const note = e => { const k = e.k + (e.kind ? ':' + e.kind : ''); count[k] = (count[k] || 0) + 1; };
while (Re.dayNo(g) < DAYS){ advance(Re.HOUR); for (const e of ((g.realm.ash || {}).log || [])){ const key = JSON.stringify(e); if (!seen.has(key)){ seen.add(key); note(e); } } }
const A = g.realm.ash || {};
console.log('rank', g.realm.rank, 'day', Re.dayNo(g), 'threat', g.realm.cult && g.realm.cult.threat);
console.log('the web:', JSON.stringify(count));
for (const H of Object.values(A.heralds || {})) console.log('herald', H.reg, 'clue', H.clue, 'fallen', H.fallen, 'held', (H.held || []).length, 'turned', (H.turned || []).length);
const S = A.schemes || []; console.log('schemes kept', S.length, S.map(s => `${s.k}@${s.from}-${s.done}${s.stopped ? 's' : s.done ? 'L' : ''}`).join(' '));
console.log('preacher done', ((g.arcs || {}).done || {}).cult_preacher, 'on', !!((g.arcs || {}).on || {}).cult_preacher, 'over', A.over);
