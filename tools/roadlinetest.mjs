// The roads' own lines (iq-m5-067): each stretch, how much longer its curve is than its chord, and any that stayed
// straight or broke the land's rules. Usage: node tools/roadlinetest.mjs [v]
import { roadLine, roadFaults, lineLen, chordLen } from '../src/sim/roadline.js';
import { ROADS } from '../src/sim/realm.js';
const V = process.argv[2] === 'v', f = roadFaults(), seen = new Set(); let st = 0, sum = 0, n = 0;
for (const rd of ROADS) for (let i = 0; i + 1 < rd.length; i++){ const a = rd[i], b = rd[i + 1], k = [a, b].sort().join(); if (seen.has(k)) continue; seen.add(k);
  const p = roadLine(a, b), r = lineLen(p)/chordLen(a, b); n++; sum += r;
  if (p.length <= 2){ st++; console.log('straight', a, b, Math.round(chordLen(a, b))); } else if (V) console.log(a, b, p.length, r.toFixed(2)); }
console.log(`${n} stretches, ${f.curved} curved, ${st} straight, the curve ${(sum/n).toFixed(2)} times the chord on average; faults: ${f.faults.length ? f.faults.join('; ') : 'none'}`);
