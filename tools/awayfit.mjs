// Real runs, floor by floor: how often a party passes each guardian (lieutenant or final boss) by grade, level gap and
// boss knowledge, plus gold, items, XP weight and time per floor and deaths per Deathmark loss. Feeds CAL in away.js.
import { newRun, step } from '../src/sim/run.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { strength, knowledge } from '../src/sim/away.js';
const n = +(process.argv[2] || 10), grades = (process.argv[3] || '1,3,5').split(',').map(Number), gaps = (process.argv[4] || '-5,0,5').split(',').map(Number);
const names = [['Brann', 'knight', .74], ['Wren', 'ranger', .78], ['Odrin', 'mage', .6], ['Sefa', 'cleric', .7]];
function learned(){ const k = {}; for (const [nm] of names) for (const m of ['bolt', 'adds', 'hands', 'sweep', 'charge', 'brand', 'bulwark', 'stomp', 'slam', 'prison', 'ward', 'rot']) k[nm + '.' + m] = 2; return k; }
const rows = [];
for (const K of [0, 1]) for (const gr of grades) for (const gap of gaps){
  const site = SITES.filter(s => s.grade === gr)[1], G = GRADES[gr], lv = Math.max(1, site.level + gap);
  const lts = Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
  const opts = {level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts, name: site.name, site: site.id};
  for (let s = 1; s <= n; s++){
    const party = names.map(([name, cls, acumen]) => ({name, cls, lv, acumen}));
    const know = K ? learned() : {};
    const run = newRun(Object.assign({seed: s*104729 + gr*31 + gap*7 + K, know, party}, opts));
    let f0 = 0, tf = 0, g0 = 0, i0 = 0, x0 = 0;
    const S0 = strength(run.heroes, site.level);
    while (!run.result && run.t < 14000){ step(run);
      if (run.floorIdx !== f0){ const kind = lts[f0]; rows.push({gr, gap, K, kind, last: false, pass: 1, S: S0, Kn: knowledge(run.heroes, know, kind), floor: f0, t: run.t - tf, gold: run.gold - g0, items: run.items.length - i0, xw: run.stats.xp - x0});
        f0 = run.floorIdx; tf = run.t; g0 = run.gold; i0 = run.items.length; x0 = run.stats.xp; } }
    if (!run.result) continue;
    const last = f0 === G.floors - 1, kind = last ? ({gravecaller: 'gravecaller', sentinel: 'sentinel', boss: 'warden'})[G.final] : lts[f0];
    rows.push({gr, gap, K, kind, last, pass: run.result.won ? 1 : 0, S: S0, Kn: knowledge(run.heroes, know, kind), floor: f0, t: run.t - tf, gold: run.gold - g0, items: run.items.length - i0, xw: run.stats.xp - x0, fallen: run.result.fallen.length, dm: G.deathmark && last && !run.result.won});
  }
  process.stderr.write(`done G${gr} gap ${gap} K${K}\n`);
}
console.log(JSON.stringify(rows));
