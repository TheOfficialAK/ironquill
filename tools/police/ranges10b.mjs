// R10b, buildings redesigned (signed off 1 Dec): a town's homes, inns, shops, temples and guildhalls as ranges and bays
// (src/view/rangeart.js, painted by view/buildart.js paintRanged).
//   data  every kind in every country it is built in, at small to great footprints with a front door: each building's
//         solids inside its footprint (eaves, signs and dormers a hand over it), never under the ground; never one great
//         roof (no roof's span across its ridge past MAX_SPAN cells); a door or arch at the ground where the sim has a door
// Run on its own: node tools/police/ranges10b.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const MAX_SPAN = 6.4, OVER = .8;      /* (a hanging sign reaches out over the street) */
const STYLES = ['town', 'capital', 'port', 'village', 'stilt'], SVCS = ['home', 'inn', 'tavern', 'apothecary', 'temple', 'shrine', 'guild', 'lawhouse'], SIZES = [[4, 3], [6, 5], [9, 8], [14, 12], [8, 14]];
export async function judge(mutate){ await imp('src/view/citymap.js'); const BA = await imp('src/view/buildart.js'), PA = await imp('src/view/propart.js'), bad = []; let n = 0;
  for (const style of STYLES) for (const svc of SVCS) for (const [w, h] of SIZES){ const sp = BA.makeSpec({svc, x: 0, y: 0, w, h, doors: [[Math.floor(w/2), h, 0, 1]]}, {id: 'p-' + style, kind: style === 'capital' ? 'capital' : style === 'village' ? 'village' : 'town', style}); const R = sp.range; if (!R) continue; n++;
    let S = PA.RANGE_BUILD(R.kind, R.land, R.o, w, h, {doors: sp.doors, v: R.v, st: R.st, wall: R.wall, base: R.base, roof: R.roof}).solids; if (mutate) S = mutate(S, w, h); const at = `${style} ${svc} ${w}x${h} (${R.kind} ${R.o})`;
    for (const q of S){ const b = q.bb; if (b[0] < -OVER || b[1] < -OVER || b[3] > w + OVER || b[4] > h + OVER){ bad.push(`${at}: a part outside its footprint [${b.slice(0, 2).map(v => v.toFixed(1))} .. ${[b[3], b[4]].map(v => v.toFixed(1))}]`); break; } if (b[2] < -.5){ bad.push(`${at}: a part under the ground`); break; } }
    const roofs = S.filter(q => q.k === 'poly' && q.pl.length === 5 && q.bb[5] - q.bb[2] > 8), big = roofs.find(q => Math.min(q.bb[3] - q.bb[0], q.bb[4] - q.bb[1]) > MAX_SPAN);
    if (big) bad.push(`${at}: one great roof, ${Math.min(big.bb[3] - big.bb[0], big.bb[4] - big.bb[1]).toFixed(1)} cells across its ridge`);
    if (!S.some(q => q.m === 'dark' && q.bb[2] <= .5 && q.bb[4] >= h - .4)) bad.push(`${at}: no door or arch on its front`); }
  return {bad, n}; }
export async function data(){ const {bad, n} = await judge(), out = [];
  for (const b of bad.slice(0, 8)) out.push(F('error', 'the ranges', b, 'src/view/rangeart.js'));
  if (!bad.length) out.push(F('info', 'the ranges', `${n} town buildings as ranges, each inside its footprint, no roof past ${MAX_SPAN} cells across, a door on every front.`, 'src/view/rangeart.js'));
  return out; }
/* the canary: a part pushed past the footprint and one great roof over a whole building must be caught */
export async function canary(){ const a = (await judge((S, w, h) => S.concat([Object.assign({}, S[0], {bb: [0, 0, 0, w + 2, h, 10]})]))).bad.some(s => /outside its footprint/.test(s));
  const b = (await judge((S, w, h) => S.concat([{k: 'poly', pl: [0, 1, 2, 3, 4], bb: [0, 0, 40, w, h, 90], m: 'tile'}]))).bad.some(s => /one great roof/.test(s));
  return a && b && !(await judge()).bad.length; }
if (import.meta.url === `file://${process.argv[1]}`){ for (const f of await data()) console.log(f.sev, f.text); console.log('canary', await canary()); }
