// The great hall's long feast boards and benches drawn where they stand (414; the user, 20 Dec, of the great hall on his
// iPhone: "how does it even look close to right"):
//   world   every long feast board and bench (feasttable, feastbench, 3 to 8 cells, both ways round), painted as the game
//           paints it (view/propart.js modelPix) and laid in its two-cell sections where world.js lays them
//           (view/steady.js segXY), must cover exactly the pixels of the whole picture laid at the piece's own cell:
//           any pixel moved, missing or doubled is a fault. 412 laid each section at the picture's corner plus its own
//           offset (the offset counted twice), so every board and bench stood far up and to the left of its cells,
//           over the runner and the next row, while its shadow and its diners stayed in place.
// canary(): with SEG_XY.fix off (the sections laid as 412 laid them) the moved sections must be caught.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the great hall\'s feast boards and benches drawn where they stand (414)', AT = 'src/view/steady.js';

export async function judge(o){ o = o || {}; const PA = await imp('src/view/propart.js'), ST = await imp('src/view/steady.js'), CA = await imp('src/world/catalogue.js'), RNG = await imp('src/sim/rng.js');
  const bad = [], rows = [];
  for (const kind of o.kinds || ['feasttable', 'feastbench']) for (const n of o.ns || [3, 5, 8]) for (const v of o.vs || [5, 1]){ const type = kind + n, mk = PA.MODELS[type]; if (!mk){ bad.push(`no model ${type} to paint (the check sees nothing)`); continue; }
    const lk = CA.lookOf(v), md = mk(lk, RNG.hashSeed('prop', type, lk), '', 0); md.seed = RNG.hashSeed(type, lk); PA.turnModel(md, CA.rotOf(type, v));
    const it = PA.modelPix(md); let r; while (!(r = it.next()).done); const P = r.value;
    if (!P.segs || !P.segs.length){ bad.push(`the ${type} (look ${v}) was not cut into sections (view/steady.js segN): the check sees nothing`); continue; }
    const whole = new Map(); for (let y = 0; y < P.ch; y++) for (let x = 0; x < P.cw; x++){ const c = P.out[y*P.cw + x]; if (c) whole.set((P.oy + y)*65536 + P.ox + x, c); }
    const laid = new Map(); let dup = 0; const X = P.ox, Y = P.oy;      // (the cell's screen point at 0, 0: the whole picture at its own offset)
    for (const sg of P.segs){ const [sx, sy] = ST.segXY(X, Y, P, sg); for (let y = 0; y < sg.ch; y++) for (let x = 0; x < sg.cw; x++){ const c = sg.px[y*sg.cw + x]; if (!c) continue; const k = (sy + y)*65536 + sx + x; if (laid.has(k)) dup++; laid.set(k, c); } }
    let moved = 0; for (const [k, c] of whole) if (laid.get(k) !== c) moved++; for (const k of laid.keys()) if (!whole.has(k)) moved++;
    rows.push(`${type} look ${v}: ${P.segs.length} sections, ${whole.size} px, ${moved} moved, ${dup} doubled`);
    if (moved || dup) bad.push(`the ${type} (look ${v}): laid in its ${P.segs.length} sections as the hall view lays them, ${moved} of its ${whole.size} pixels are not where the whole piece stands${dup ? ` and ${dup} drawn twice` : ''}: the boards and benches stand away from their cells, their shadows and their diners (view/steady.js segXY, view/world.js)`); }
  return {bad, rows}; }

export async function world(){ const {bad, rows} = await judge(); const out = bad.map(t => F('error', NAME, t, AT)); out.push(F('info', NAME, rows.join('; ') + '.', AT)); return out; }

/* the canary: the sections laid as 412 laid them (the picture's offset counted twice), they must be caught */
export async function canary(){ const ST = await imp('src/view/steady.js'), on = ST.SEG_XY.fix; let r;
  try { ST.SEG_XY.fix = false; r = await judge({kinds: ['feasttable'], ns: [8], vs: [5]}); } finally { ST.SEG_XY.fix = on; }
  return r.bad.length > 0; }

if (import.meta.url === 'file://' + process.argv[1]){ const r = await world(); for (const f of r) console.log(f.sev, f.text); if (process.argv.includes('--canary')) console.log('canary caught:', await canary()); }
