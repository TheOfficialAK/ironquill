// Fits the summary model's per-guardian odds from tools/awayfit.mjs output: logit(pass) = a + s*S + k*Kn - .12*floor + ln(1/bossF)*1.5
// per kind (lieutenant or final), shared s. Also prints per-floor gold, items, XP weight, time and deaths per Deathmark loss.
import fs from 'fs';
import { GRADES } from '../src/sim/realm.js';
const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const groups = {}; for (const r of rows){ const k = r.kind + (r.last ? ':final' : ':lt'); (groups[k] = groups[k] || []).push(r); }
const off = r => -.12*r.floor + Math.log(1 / GRADES[r.gr].bossF)*1.5;
const sig = x => 1/(1 + Math.exp(-x));
// shared s, per-group a and k, by gradient ascent on the log likelihood
const P = {s: 3}; for (const g in groups){ P['a' + g] = 0; P['k' + g] = 1; }
for (let it = 0; it < 6000; it++){ const G = {}; for (const key in P) G[key] = 0;
  for (const g in groups) for (const r of groups[g]){ const z = P['a' + g] + P.s*r.S + P['k' + g]*r.Kn*2 + off(r), e = r.pass - sig(z);
    G['a' + g] += e; G.s += e*r.S; G['k' + g] += e*r.Kn*2; }
  for (const key in P) P[key] += .002*G[key] - (key.startsWith('k') ? .0005*(P[key] - 1.5) : 0); }
for (const g in groups){ const R = groups[g]; console.log(g.padEnd(18), 'n', R.length, 'pass', (R.reduce((a, r) => a + r.pass, 0)/R.length).toFixed(2), 'a', P['a' + g].toFixed(2), 'k', P['k' + g].toFixed(2)); }
console.log('s', P.s.toFixed(2));
const fl = rows.filter(r => r.pass); const avg = f => (fl.reduce((a, r) => a + f(r), 0)/fl.length);
console.log('per passed floor: t', (avg(r => r.t)/60).toFixed(1), 'min  gold/gs', avg(r => r.gold / (720*Math.pow(1.025, ({1: 4, 2: 15, 3: 25, 5: 47})[r.gr] - 90) / 720)).toFixed(0), ' items', avg(r => r.items).toFixed(1), ' xpw', avg(r => r.xw).toFixed(0));
const dm = rows.filter(r => r.dm); console.log('deathmark losses', dm.length, 'fallen per loss', (dm.reduce((a, r) => a + r.fallen, 0)/Math.max(1, dm.length)).toFixed(2));
