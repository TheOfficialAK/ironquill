// One contract with a chosen line-up, printed as it went (iq-m5-066): the log's last lines, the heroes at the end,
// and how often each skill and the new callings' moves fired. Usage: node tools/classdiag.mjs [grade] [seed] [party a,b,c,d]
import { newRun, step } from '../src/sim/run.js';
import { realOpts, gradeSites } from './realopts.mjs';
const gr = +(process.argv[2] || 5), seed = +(process.argv[3] || 1), line = (process.argv[4] || 'paladin,ranger,mage,berserker').split(',');
const site = gradeSites(gr)[+(process.env.SITE || 1)] || gradeSites(gr)[0], names = ['Brann', 'Wren', 'Odrin', 'Brynja'];
const o = realOpts(site, seed * 7919 + gr, seed);
const run = newRun(Object.assign(o, {seed: seed * 7919 + gr, party: line.map((cls, i) => ({name: names[i], cls, lv: site.level}))}));
const count = {}, took = {}, healed = {}, downs = [];
while (!run.result && run.t < 12000){ step(run); for (const e of run.events) if (['skill', 'leap', 'land', 'holylight', 'interrupt', 'heal'].includes(e.type)){ const k = e.type + (e.name ? ':' + e.name : '') + (e.type === 'heal' ? ':' + (run.heroes.find(h => h.id === e.src) || {}).cls : ''); count[k] = (count[k] || 0) + 1; }
  for (const e of run.events){ if (e.type === 'dmg' && e.team === 0){ const h = run.heroes.find(q => Math.abs(q.x - e.x) < .01 && Math.abs(q.y - e.y) < .01); if (h) took[h.name] = (took[h.name] || 0) + e.n; } if (e.type === 'heal' && e.id){ const h = run.heroes.find(q => q.id === e.id); if (h) healed[h.name] = (healed[h.name] || 0) + e.n; } }
  for (const h of run.heroes) if (h.downed && !h._d){ h._d = 1; downs.push(h.name + '@' + (run.t/60).toFixed(1)); } else if (!h.downed) h._d = 0; }
console.log(site.name, 'grade', gr, run.result ? (run.result.won ? 'WON' : 'LOST') : 'unfinished', (run.t/60).toFixed(1) + ' min', 'floor', run.floorIdx + 1, '/', run.floors);
for (const l of run.log.slice(-(+process.env.LOGN || 14))) console.log('  ', (l.t/60).toFixed(1), l.text);
for (const h of run.heroes) console.log('  ', h.name, h.cls, 'hp', Math.round(h.hp) + '/' + h.maxHp, h.downed ? 'DOWN' : '', 'kills', h.kills, 'rage', (h.rage || 0).toFixed(1));
console.log('took', JSON.stringify(took), 'healed', JSON.stringify(healed), 'downs', downs.join(' '));
console.log(Object.entries(count).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(' | '));
