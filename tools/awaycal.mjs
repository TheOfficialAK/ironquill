// Calibrates the time-away summary model against real runs: win rate, floors, gold, items, XP weight and time, for
// parties at a level gap and with or without boss knowledge. Usage: node tools/awaycal.mjs [n] [grades] [gaps] [know: 0|1]
// MON=1 (iq-m5-060): both sides get the contract as the game builds it (tools/realopts.mjs: built monsters, the site's
// master, weather, puzzles), every site of the grade in turn, as time away meets them.
import { newRun, step } from '../src/sim/run.js';
import { resolveContract } from '../src/sim/away.js';
import { SITES, GRADES } from '../src/sim/realm.js';
import { placeWhere } from '../src/sim/puzzles.js';
import { realOpts, gradeSites } from './realopts.mjs';
import { SUBS_OF } from '../src/sim/subclasses.js'; import { FORM_TUNE } from '../src/sim/pathforms.js'; if (process.env.FORMOFF) FORM_TUNE.on = false;
const n = +(process.argv[2] || 10), grades = (process.argv[3] || '1,2,3').split(',').map(Number), gaps = (process.argv[4] || '0').split(',').map(Number), K = +(process.argv[5] || 0), MON = !!process.env.MON;
const names = (process.env.PARTY === 'old' ? ['knight', 'ranger', 'mage', 'cleric'] : process.env.PARTY ? process.env.PARTY.split(',') : ['paladin', 'ranger', 'mage', 'berserker']).map((c, i) => [['Brann', 'Wren', 'Odrin', 'Brynja'][i], c, [.74, .78, .6, .7][i]]);      // the founders since round 11 (PARTY=old for the old four, or any four callings)
function learned(){ const k = {}; for (const [nm] of names) for (const m of ['bolt', 'adds', 'hands', 'sweep', 'charge', 'brand', 'bulwark', 'stomp', 'slam', 'prison', 'ward', 'rot']) k[nm + '.' + m] = 2; k.gravecaller = k.sentinel = k.warden = 4; return k; }
const all = [];
for (const gr of grades) for (const gap of gaps){
  const G = GRADES[gr], pool = MON ? gradeSites(gr) : [SITES.filter(s => s.grade === gr)[1]];
  const acc = {real: [0, 0, 0, 0, 0, 0, 0], sum: [0, 0, 0, 0, 0, 0, 0]};
  for (let s = 1; s <= n; s++){
    const site = pool[s % pool.length], lv = Math.max(1, site.level + gap), seed = s*7919 + gr*31 + gap;
    const opts = MON ? realOpts(site, seed, s) : {level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, lts: Array.from({length: G.floors}, (_, i) => i % 2 ? 'sentinel' : 'gravecaller'), name: site.name, site: site.id, where: placeWhere(site)};
    const party = names.map(([name, cls, acumen], i) => Object.assign({name, cls, lv, acumen}, process.env.SUBS ? {sub: (SUBS_OF[cls] || [])[process.env.SUBS === 'alt' ? 1 : process.env.SUBS === 'mix' ? i % 2 : 0] || null} : {}));      // SUBS=1|alt|mix: paths, so heroes past 40 fight in their higher forms (iq-m5-319); FORMOFF=1 leaves the forms out
    const gs = {party, heroes: {}, bonds: {}, best: lv};
    const run = process.env.SUMONLY ? {result: null} : newRun(Object.assign({seed, know: K ? learned() : {}, party}, opts)); while (!run.result && run.t < 12000) step(run);      // SUMONLY=1: the summary side alone (quick)
    if (run.result){ const R = run.result; const a = acc.real; a[0] += R.won; a[1] += R.floors; a[2] += R.gold; a[3] += R.items.length; a[4] += R.stats.xp; a[5] += run.t; a[6] += R.fallen.length; }
    const S = resolveContract(gs, opts, seed + 5, K ? learned() : {}), R2 = S.result, b = acc.sum;
    b[0] += R2.won; b[1] += R2.floors; b[2] += R2.gold; b[3] += R2.items.length; b[4] += R2.stats.xp; b[5] += S.t; b[6] += R2.fallen.length;
  }
  const f = a => `win ${Math.round(100*a[0]/n)}%  floors ${(a[1]/n).toFixed(1)}  gold ${Math.round(a[2]/n)}  items ${(a[3]/n).toFixed(1)}  xpw ${Math.round(a[4]/n)}  t ${(a[5]/n/60).toFixed(1)}m  fallen ${a[6]}`;
  console.log(`G${gr} gap ${gap} know ${K}:\n  real ${f(acc.real)}\n  sum  ${f(acc.sum)}`);
  all.push({gr, gap, real: Math.round(100*acc.real[0]/n), sum: Math.round(100*acc.sum[0]/n)});
}
if (all.length > 1) console.log('win real/summary: ' + all.map(q => `G${q.gr}${q.gap ? (q.gap > 0 ? '+' : '') + q.gap : ''} ${q.real}/${q.sum}`).join(', '));
