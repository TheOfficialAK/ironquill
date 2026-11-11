// Talk under Heat, counted (iq-m5-199): plays Heat contracts and counts the chronicle's Heat lines and the conversations
// on the Heat topics, with Heat off for comparison. Counts only: the lines stay private.
// Usage: node tools/heattalk199.mjs [contracts]
import { newRun, step } from '../src/sim/run.js';
import { applyHeat } from '../src/sim/heat.js';
import { realOpts, gradeSites } from './realopts.mjs';
import { HEAT_LOG, HEAT_T } from '../src/sim/heattalk.js';
const GUARD = Object.values(HEAT_T.heat_guard.open).flat().map(t => t.split('{boss}').sort((a, b) => b.length - a.length)[0].trim()).filter(x => x.length > 6);
const N = +(process.argv[2] || 4), heatLine = t => HEAT_LOG.in.concat(HEAT_LOG.guard).some(L => new RegExp('^' + L.split(/\{[a-z]+\}/).map(s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('.*') + '$').test(t));
for (const on of [true, false]){ let logs = 0, topics = {}, done = 0;
  for (let i = 0; i < N; i++){ const gr = 3 + (i % 5), site = gradeSites(gr)[i % 2], seed = 9100 + i, opts = realOpts(site, seed, 3), mods = ['fortified', 'hunted', 'rations'].slice(0, Math.min(3, gr - 2)), heat = on ? {n: mods.length, mods} : null;
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const R = newRun(Object.assign({seed, party}, opts, {ladder: heat ? applyHeat(JSON.parse(JSON.stringify(opts.ladder)), heat, opts.floors, seed) : opts.ladder, heat}));
    let seen = new Set(); for (let t = 0; t < 60000 && !R.result; t++){ step(R); for (const b of R.bubbles || []) if (!seen.has(b.text) && GUARD.some(x => b.text.includes(x.replace(/[.!?]$/, '')))){ seen.add(b.text); topics['bark:heat_guard'] = (topics['bark:heat_guard'] || 0) + 1; } } done++;
    logs += (R.log || []).filter(l => heatLine(l.text || l.t || String(l))).length;
    for (const id of R.heard || []) { const tp = String(id).split('.')[1]; if (/^heat|^boss/.test(tp)) topics['said:' + tp] = (topics['said:' + tp] || 0) + 1; }
    for (const f of R.bb || []) if (/^heat/.test(f.k)) topics['noted:' + f.k] = (topics['noted:' + f.k] || 0) + 1; }
  console.log(on ? 'Heat on ' : 'Heat off', `${done} contracts: chronicle Heat lines ${logs}; Heat facts and talk`, JSON.stringify(Object.fromEntries(Object.entries(topics).filter(([k]) => /heat|boss/.test(k))))); }
