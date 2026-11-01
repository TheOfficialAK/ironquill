// Real runs, floor by floor: how often a party passes each guardian (lieutenant or final boss) by grade, level gap and
// boss knowledge, plus gold, items, XP weight and time per floor and deaths per Deathmark loss. Feeds CAL in away.js.
// Usage: node tools/awayfit.mjs [n] [grades] [gaps] > rows.json   (then node tools/awayfit2.mjs rows.json)
// MON=1 (iq-m5-060) plays contracts as the game builds them (tools/realopts.mjs: built monsters and champions, the site's
// own master and lieutenants, weather, puzzles and sprawl), every site of the grade in turn; without it, the M1 floors.
// KNOW=0|1 limits the knowledge passes (both by default).
import { newRun, step } from '../src/sim/run.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { strength, knowledge, bossKit } from '../src/sim/away.js';
import { realOpts, gradeSites } from './realopts.mjs';
const n = +(process.argv[2] || 10), grades = (process.argv[3] || '1,3,5').split(',').map(Number), gaps = (process.argv[4] || '-5,0,5').split(',').map(Number), MON = !!process.env.MON;
const names = (process.env.PARTY === 'old' ? ['knight', 'ranger', 'mage', 'cleric'] : process.env.PARTY ? process.env.PARTY.split(',') : ['paladin', 'ranger', 'mage', 'berserker']).map((c, i) => [['Brann', 'Wren', 'Odrin', 'Brynja'][i], c, [.74, .78, .6, .7][i]]);      // the founders since round 11 (PARTY=old for the old four, or any four callings)
function learned(){ const k = {}; for (const [nm] of names) for (const m of ['bolt', 'adds', 'hands', 'sweep', 'charge', 'brand', 'bulwark', 'stomp', 'slam', 'prison', 'ward', 'rot']) k[nm + '.' + m] = 2; return k; }
const rows = [];
for (const K of (process.env.KNOW ? [+process.env.KNOW] : [0, 1])) for (const gr of grades) for (const gap of gaps){
  const G = GRADES[gr], pool = MON ? gradeSites(gr) : [SITES.filter(s => s.grade === gr)[1]];
  for (let s = 1; s <= n; s++){
    const site = pool[s % pool.length], lv = Math.max(1, site.level + gap), seed = s*104729 + gr*31 + gap*7 + K;
    const lts = Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller');
    const opts = MON ? realOpts(site, seed, s) : {level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts, name: site.name, site: site.id};
    const party = names.map(([name, cls, acumen]) => ({name, cls, lv, acumen}));
    const know = K ? learned() : {};
    const run = newRun(Object.assign({seed, know, party, door: 'in'}, opts));      // always through the lair door: the fit wants every guardian fought (the door call reads these odds)
    const BF = opts.bosses && opts.bosses.final, bk = BF && BF.kind === opts.finalBoss ? BF.k : 1;
    let f0 = 0, tf = 0, g0 = 0, i0 = 0, x0 = 0;
    const S0 = strength(run.heroes, site.level);
    while (!run.result && run.t < 14000){ step(run);
      if (run.floorIdx !== f0){ const kind = bossKit(opts.lts[f0]); rows.push({gr, gap, K, kind, last: false, pass: 1, S: S0, Kn: knowledge(run.heroes, know, kind), floor: f0, t: run.t - tf, gold: run.gold - g0, items: run.items.length - i0, xw: run.stats.xp - x0, bk, pz: MON ? 1 : 0});
        f0 = run.floorIdx; tf = run.t; g0 = run.gold; i0 = run.items.length; x0 = run.stats.xp; } }
    if (!run.result) continue;
    const last = f0 === G.floors - 1, kind = bossKit(last ? opts.finalBoss : opts.lts[f0]);
    rows.push({gr, gap, K, kind, last, pass: run.result.won ? 1 : 0, S: S0, Kn: knowledge(run.heroes, know, kind), floor: f0, t: run.t - tf, gold: run.gold - g0, items: run.items.length - i0, xw: run.stats.xp - x0, fallen: run.result.fallen.length, dm: G.deathmark && last && !run.result.won, door: !!run.result.doorBack, bk, pz: MON ? 1 : 0});
  }
  process.stderr.write(`done G${gr} gap ${gap} K${K}\n`);
}
console.log(JSON.stringify(rows));
