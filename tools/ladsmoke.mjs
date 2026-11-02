// The unlock ladder on real contracts (iq-m5-077): what each grade's contracts held and met, and whether they finished.
// Usage: node tools/ladsmoke.mjs [n] [grades]
import { newRun, step } from '../src/sim/run.js';
import { realOpts, gradeSites } from './realopts.mjs';
const n = +(process.argv[2] || 4), grades = (process.argv[3] || '2,3,4,5,6,7,8').split(',').map(Number);
for (const gr of grades){ const pool = gradeSites(gr), tally = {}; let won = 0, t = 0, lines = new Set();
  for (let s = 1; s <= n; s++){ const site = pool[s % pool.length], seed = s*7717 + gr, opts = realOpts(site, seed, s);
    const party = [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker']].map(([name, cls]) => ({name, cls, lv: site.level}));
    const run = newRun(Object.assign({seed, party}, opts)); let lastLog = 0;
    while (!run.result && run.t < 14000){ step(run); }
    if (!run.result){ console.log('UNFINISHED', gr, site.id); continue; }
    if (run.result.won) won++; t += run.t; const L = run.result.ladder || {};
    for (const k of [...(L.mods || []).map(m => 'mod:' + m), L.event ? 'ev:' + L.event + (L.eventMet ? '' : '(unmet)') : null, ...(L.metAuras || []).map(a => 'aura:' + a), L.twist ? 'twist:' + L.twist : null, L.mythicMet ? 'mythic' : null].filter(Boolean)) tally[k] = (tally[k] || 0) + 1;
    if (process.env.LOG) for (const l of run.log || []) if (/shrine|scout|Ambush|mythic|legend|vault|roof|shade|stonework|guardian stirs|echo|gutter|curse|ash|water/i.test(l.text || '')) lines.add(l.text); }
  console.log(`G${gr}: won ${won}/${n} ${(t/n/60).toFixed(1)} min`, JSON.stringify(tally));
  if (process.env.LOG) for (const l of [...lines].slice(0, 14)) console.log('   ', l); }
