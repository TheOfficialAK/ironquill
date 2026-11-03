// Others in the dungeon the whole way (iq-m5-067, iq-m5-110): each temperament forced on real contracts at a few grades,
// played twice to show it settles the same, with how it ended and the longest anyone stood idle outside a set piece; then
// how often others are planned by grade over many seeds, and the haul with and without them (MEET_AWAY in sim/meet.js).
// Usage: node tools/meettest.mjs [runs per temper=3] [grades=1,3,5,7] [haul runs=0]
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { planMeet } from '../src/sim/meet.js';
import { realOpts } from './realopts.mjs';
const n = +(process.argv[2] || 3), grades = (process.argv[3] || '1,3,5,7').split(',').map(Number), haul = +(process.argv[4] || 0);
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'berserker']];
const play = (site, seed, meet, watch) => { const o = Object.assign(realOpts(site, seed, 1), {meet}); const run = newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, o));
  let deaths = 0; while (!run.result && run.t < 14000){ step(run); for (const e of run.events) if (e.type === 'die' && run.foes.some(f => f.id === e.id && (f.spare || f.meetOf != null))) deaths++; if (watch) watch(run); } run.othersDeaths = deaths; return run; };
const sig = run => JSON.stringify([run.result && run.result.won, run.result && run.result.gold, Math.round(run.t*20), run.result && run.result.meet]);
let bad = 0, metN = 0, all = 0; const ENDS = {};
for (const gr of grades){ const site = SITES.find(s => s.grade === gr && !s.dyn);
  for (const temper of ['friendly', 'trader', 'needy', 'neutral', 'greedy', 'cutthroat']){ let met = 0, won = 0, idle = 0; const notes = [];
    for (let k = 1; k <= n; k++){ const seed = 1000*gr + k*97, M = {temper, who: k % 2 ? 'rival' : 'hunter', id: null, name: k % 2 ? 'The Silver Keys' : 'Corvin Ash', cols: k % 2 ? ['#3a5a9a', '#e8d8a0'] : null, n: k % 2 ? 4 : 2, cls: k % 2 ? ['knight', 'ranger', 'mage', 'cleric'] : ['ranger', 'rogue'], lv: site.level, siteLv: site.level, head: (k % 3)*.5 - .3, pace: 1};
      const a = play(site, seed, M), b = play(site, seed, M); if (sig(a) !== sig(b)){ bad++; console.log('NOT THE SAME', gr, temper, k); }
      all++; if (!a.result){ bad++; console.log('DID NOT FINISH', gr, temper, k); continue; } const R = a.result.meet || {}; if (R.met){ met++; metN++; } if (a.result.won) won++; idle = Math.max(idle, R.idleMax || 0);
      if (a.othersDeaths){ bad++; console.log('SOMEONE DIED', gr, temper, k); }
      ENDS[R.end] = (ENDS[R.end] || 0) + 1; notes.push(`${R.end}${R.met ? '' : ' (unmet)'}${R.meets > 1 ? ' x' + R.meets : ''}${R.raced != null ? ' race:' + (R.raced ? 'theirs' : 'ours') : ''}${R.beaten ? ' beaten' : ''}${R.robbed ? ' robbed us' : ''}${R.carried ? ' carried' : ''}${R.joined ? ' joined' : ''} k${R.kills} c${R.chests}`); }
    console.log(`G${gr} ${temper}: met ${met}/${n}, won ${won}/${n}, idle max ${idle}s  ${notes.join('; ')}`); } }
console.log('endings', JSON.stringify(ENDS));
const g = {realm: {rivals: {list: [{id: 1, name: 'The Silver Keys', alive: true, heroes: [{cls: 'knight', lv: 5}, {cls: 'ranger', lv: 5}, {cls: 'mage', lv: 5}], stand: 0, style: 'glory', banner: {cols: ['#ccc', '#335']}}]}}};
for (let gr = 1; gr <= 8; gr++){ const site = SITES.find(s => s.grade === gr && !s.dyn); let c = 0; const K = {}; for (let s = 0; s < 400; s++){ const p = planMeet(g, site, s*7 + 1, site.floors, site.level); if (p){ c++; K[p.temper] = (K[p.temper] || 0) + 1; } }
  console.log(`G${gr}: others in ${Math.round(c/4)}% of contracts  ${Object.entries(K).map(([k, v]) => k + ' ' + v).join(', ')}`); }
if (haul){ for (const gr of grades){ const site = SITES.find(s => s.grade === gr && !s.dyn); let g0 = 0, g1 = 0, w0 = 0, w1 = 0, t0 = 0, t1 = 0;
    for (let k = 0; k < haul; k++){ const seed = 77 + k*131, P = planMeet({realm: {}}, site, seed, site.floors, site.level) || {temper: ['friendly', 'trader', 'needy', 'neutral', 'greedy', 'cutthroat'][k % 6], who: 'hunter', name: 'Corvin Ash', n: 2, cls: ['ranger', 'rogue'], lv: site.level, siteLv: site.level, head: .3, pace: 1};
      const a = play(site, seed, null), b = play(site, seed, P); g0 += a.result.gold; g1 += b.result.gold; w0 += a.result.won; w1 += b.result.won; t0 += a.t; t1 += b.t; }
    console.log(`G${gr} haul with others ${(g1/Math.max(1, g0)).toFixed(3)} of without; wins ${w1}/${haul} against ${w0}/${haul}; time ${(t1/t0).toFixed(3)}`); } }
console.log(bad ? `${bad} problems` : `every meeting settled the same twice and ended; ${metN} of ${all} met`);
