// Fits the summary model's per-guardian odds from tools/awayfit.mjs output: logit(pass) = a + s*S + k*Kn*2 - .12*floor
// - .9*max(0, floor - 2) + ln(1/(bossF*k*sprawl))*1.5 per kind (lieutenant or final), shared s, as away.js bossOdds reads
// them. A lair the party turned back from at the door (the Steward's call) is left out: it was never fought.
// Also prints, by grade, the time, gold, items and XP weight of a passed floor and deaths per Deathmark loss.
// Usage: node tools/awayfit2.mjs rows.json [more.json ...]
import fs from 'fs';
import { GRADES, powerAt } from '../src/sim/realm.js';
import { SPRAWL_TUNE } from '../src/sim/run.js';
import { fitDepth } from '../src/sim/away.js';      // a floor's depth on the fit's old scale (iq-m5-077)
const rows = process.argv.slice(2).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).filter(r => !r.door);
const groups = {}; for (const r of rows){ const k = r.kind + (r.last ? ':final' : ':lt'); (groups[k] = groups[k] || []).push(r); }
const off = r => { const fl = fitDepth(r.floor, r.gr); return -.12*fl - .9*Math.max(0, fl - 2) + Math.log(1 / (GRADES[r.gr].bossF*(r.bk || 1)*(r.pz ? SPRAWL_TUNE.boss : 1)))*1.5; };
const sig = x => 1/(1 + Math.exp(-x));
// shared s, per-group a and k, by gradient ascent on the log likelihood
const P = {s: 3}; for (const g in groups){ P['a' + g] = 0; P['k' + g] = 1; } for (let gr = 1; gr <= 8; gr++) P['g' + gr] = 0;      // and an offset by grade (iq-m5-060), held near 0
for (let it = 0; it < 8000; it++){ const G = {}; for (const key in P) G[key] = 0;
  for (const g in groups) for (const r of groups[g]){ const z = P['a' + g] + P.s*r.S + P['k' + g]*r.Kn*2 + P['g' + r.gr] + off(r), e = r.pass - sig(z);
    G['a' + g] += e; G.s += e*r.S; G['k' + g] += e*r.Kn*2; G['g' + r.gr] += e; }
  for (const key in P) P[key] += .002*G[key] - (key.startsWith('k') ? .0005*(P[key] - 1.5) : key.startsWith('g') ? .02*P[key] : 0); }
const out = {};
for (const g in groups){ const R = groups[g], fit = R.reduce((a, r) => a + sig(P['a' + g] + P.s*r.S + P['k' + g]*r.Kn*2 + P['g' + r.gr] + off(r)), 0)/R.length;
  out[g] = {a: +P['a' + g].toFixed(2), k: +P['k' + g].toFixed(2)};
  console.log(g.padEnd(18), 'n', R.length, 'pass', (R.reduce((a, r) => a + r.pass, 0)/R.length).toFixed(2), 'fit', fit.toFixed(2), 'a', P['a' + g].toFixed(2), 'k', P['k' + g].toFixed(2)); }
console.log('s', P.s.toFixed(2), ' by grade', [1, 2, 3, 4, 5, 6, 7, 8].map(gr => P['g' + gr].toFixed(2)).join(', ')); console.log('pass:', JSON.stringify(out));
// by grade: each passed floor, and the pass rate of real against fitted
for (const gr of [...new Set(rows.map(r => r.gr))].sort((a, b) => a - b)){ const R = rows.filter(r => r.gr === gr), fl = R.filter(r => r.pass), av = f => fl.reduce((a, r) => a + f(r), 0)/Math.max(1, fl.length);
  const gs = r => powerAt(r.gr === gr ? R[0].lvl || 0 : 0);
  console.log(`G${gr}: floors passed ${fl.length}/${R.length}, a floor t ${(av(r => r.t)/60).toFixed(2)} min, gold ${av(r => r.gold).toFixed(0)}, items ${av(r => r.items).toFixed(1)}, xpw ${av(r => r.xw).toFixed(0)}`); }
const dm = rows.filter(r => r.dm); console.log('deathmark losses', dm.length, 'fallen per loss', (dm.reduce((a, r) => a + (r.fallen || 0), 0)/Math.max(1, dm.length)).toFixed(2));
