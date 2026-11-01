// Others met inside a dungeon (iq-m5-067): each kind of meeting forced on real contracts at a few grades, played twice
// to show it settles the same, with what came of it; then how often a plan happens by grade over many seeds.
// Usage: node tools/meettest.mjs [runs per kind=4] [grades=1,3,5,7]
import { newRun, step } from '../src/sim/run.js';
import { SITES } from '../src/sim/realm.js';
import { planMeet } from '../src/sim/meet.js';
import { realOpts } from './realopts.mjs';
const n = +(process.argv[2] || 4), grades = (process.argv[3] || '1,3,5,7').split(',').map(Number);
const LINE = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Sefa', 'berserker']];
const play = (site, seed, meet) => { const o = Object.assign(realOpts(site, seed, 1), {meet}); const run = newRun(Object.assign({seed, party: LINE.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, o));
  while (!run.result && run.t < 12000) step(run); return run; };
const sig = run => JSON.stringify([run.result && run.result.won, run.result && run.result.gold, Math.round(run.t*20), run.result && run.result.meet]);
let bad = 0, metN = 0, all = 0;
for (const gr of grades){ const site = SITES.find(s => s.grade === gr && !s.dyn);
  for (const kind of ['help', 'trade', 'ask', 'race', 'turn']){ let met = 0, won = 0, notes = [];
    for (let k = 1; k <= n; k++){ const seed = 1000*gr + k*97, M = {kind, who: k % 2 ? 'rival' : 'hunter', id: null, name: k % 2 ? 'The Silver Keys' : 'Corvin Ash', cols: null, n: kind === 'turn' ? 2 : 2, lv: site.level, floor: 0, temper: kind};
      const a = play(site, seed, M), b = play(site, seed, M); if (sig(a) !== sig(b)){ bad++; console.log('NOT THE SAME', gr, kind, k); }
      all++; if (!a.result){ bad++; console.log('DID NOT FINISH', gr, kind, k); continue; } const R = a.result.meet || {}; if (R.met){ met++; metN++; } if (a.result.won) won++; notes.push(R.kind === 'turn' ? (R.beaten ? 'beaten' : 'not beaten') : R.kind === 'race' ? (R.raced === true ? 'lost race' : R.raced === false ? 'won race' : 'no race') : R.kind === 'ask' ? String(R.helped) : R.kind === 'trade' ? String(R.traded) : R.helped ? 'fought beside' : 'met'); }
    console.log(`G${gr} ${kind}: met ${met}/${n}, won ${won}/${n}  ${notes.join('; ')}`); } }
// how often a meeting is planned, by grade (a guild with no rival in the site)
const g = {realm: {rivals: {list: [{id: 1, name: 'The Silver Keys', alive: true, heroes: [1, 2, 3], stand: 0, style: 'glory', banner: {cols: ['#ccc', '#335']}}]}}};
for (let gr = 1; gr <= 8; gr++){ const site = SITES.find(s => s.grade === gr && !s.dyn); let c = 0; const K = {}; for (let s = 0; s < 400; s++){ const p = planMeet(g, site, s*7 + 1, site.floors, site.level); if (p){ c++; K[p.kind] = (K[p.kind] || 0) + 1; } }
  console.log(`G${gr} (${site.floors} floors): a meeting in ${Math.round(c/4)}% of contracts  ${Object.entries(K).map(([k, v]) => k + ' ' + v).join(', ')}`); }
console.log(bad ? `${bad} meetings did not settle the same twice` : `every meeting settled the same twice; ${metN} of ${all} met`);
