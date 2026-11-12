/* Where the guild's renown comes from on the long road (iq-m5-274): one guild played with no input (the policing's
   player, as tools/roadlog.mjs), and every [step] days the renown a day by source: the Company's contracts by grade
   (won of taken, with the named monsters met in them), the squads' pool, and the rest (the life engine's deeds, raids,
   rescues, the Treasury, the Games). Also the rank-ups' days and the Company's level.
     node tools/renownroad274.mjs [days=2500] [step=250] [seed=4100]
   Rough on purpose. */
import { player } from './police/sim.mjs';
const DAYS = +(process.argv[2] || 2500), STEP = +(process.argv[3] || 250), SEED = +(process.argv[4] || 4100);
const {g, advance, M, hooks} = await player(SEED), Re = M.Re;
let by = {}, co = 0, rn0 = 0, sq0 = 0, prev = 0, rank = g.realm.rank; const ranks = [], lvAt = {};
hooks.settled.push(S => { const s = Re.siteById(S.site), k = s ? s.grade : '?', b = by[k] || (by[k] = {w: 0, n: 0, rn: 0}); b.n++; if (S.result.won) b.w++; b.rn += S.result.renown || 0; co += S.result.renown || 0; });
const lv = () => { const m = M.Co.fixCompany(g).members; return Math.round(m.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, m.length)); };
while (Re.dayNo(g) < DAYS){ advance(Re.HOUR); const d = Re.dayNo(g);
  if (g.realm.rank !== rank){ rank = g.realm.rank; ranks.push(`${rank} day ${d} (level ${lv()})`); }
  for (const L of [20, 40, 60, 80]) if (lvAt[L] == null && lv() >= L) lvAt[L] = d;
  if (d - prev >= STEP){ const n = d - prev, tot = (g.realm.renown || 0) - rn0, sq = ((g.realm.sqPool || {}).all || 0) - sq0;
    console.log(`day ${d}: rank ${rank}, level ${lv()}, renown ${Math.round(g.realm.renown).toLocaleString('en')}, +${Math.round(tot/n)}/day: Company ${Math.round(co/n)} (${Object.entries(by).map(([k, b]) => `G${k} ${b.w}/${b.n} +${Math.round(b.rn/b.w || 0)} each`).join(', ')}), squads ${Math.round(sq/n)}, other ${Math.round((tot - co - sq)/n)}`);
    by = {}; co = 0; rn0 = g.realm.renown || 0; sq0 = (g.realm.sqPool || {}).all || 0; prev = d; } }
console.log('ranks: ' + ranks.join(', ')); console.log('Company level 20/40/60/80 on day ' + [20, 40, 60, 80].map(L => lvAt[L] ?? '-').join('/'));
