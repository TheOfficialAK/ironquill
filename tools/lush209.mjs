// The fen's and the Cinder Reach's working country and the Heartland's lighter hedges (iq-m5-209), measured in Node on a
// stand-in canvas (nothing drawn, everything placed): open grass by region, hedge pieces by region, the new pieces by kind
// and a chunk's bake time, with view/realmdress209.js on and off (DRESS209.on) on the same world.
// Usage: node tools/lush209.mjs [month] [stride]
import { stubCanvas } from './police/lush191stub.mjs';
import { openShare } from './police/lush191realm.mjs';
const month = +(process.argv[2] || 0), stride = +(process.argv[3] || 2);
const undo = stubCanvas(); globalThis.__IQ_LUSHPROBE = true;
const M = await import('../src/view/realmmap.js'), D = await import('../src/view/realmdress209.js');
function run(on){ D.DRESS209.on = on; const W = new M.World(1, month), chunks = [];
  for (let cj = 1; cj < 19; cj += stride) for (let ci = 1; ci < 22; ci += stride) chunks.push(W.bake(ci, cj));
  const cnt = {}, hedge = {}; for (const ch of chunks) for (const [k, x, y] of ch.lush){ cnt[k] = (cnt[k] || 0) + 1; if (k === 'hedge'){ const r = W.regionAt(x, y); hedge[r] = (hedge[r] || 0) + 1; } }
  return {W, chunks, cnt, hedge, open: openShare(W, chunks)}; }
const off = run(false), on = run(true);
const pc = v => (v*100).toFixed(1) + '%';
console.log('open grass by region (before -> after):'); for (const r of Object.keys(on.open)) console.log(`  ${r.padEnd(11)} ${pc(off.open[r] || 0)} -> ${pc(on.open[r])}`);
console.log('hedge pieces by region (before -> after):'); for (const r of new Set([...Object.keys(off.hedge), ...Object.keys(on.hedge)])) console.log(`  ${r.padEnd(11)} ${off.hedge[r] || 0} -> ${on.hedge[r] || 0}`);
console.log('new pieces:', Object.entries(on.cnt).filter(([k]) => !(k in off.cnt)).map(([k, v]) => `${k} ${v}`).join(', '));
// the bake's time: a third of the chunks, each baked with the dressing on and off in turn, the least of four kept
const sub = on.chunks.filter((c, k) => k % 3 === 0).map(c => [Math.floor(c.X0/192), Math.floor(c.Y0/192)]); let son = 0, soff = 0, won = 0, woff = 0;
for (const [i, j] of sub){ let bon = 1e9, boff = 1e9; for (let rd = 0; rd < 4; rd++) for (const o of rd & 1 ? [false, true] : [true, false]){ D.DRESS209.on = o; const t0 = performance.now(); on.W.bake(i, j); const d = performance.now() - t0; if (o) bon = Math.min(bon, d); else boff = Math.min(boff, d); }
  son += bon; soff += boff; won = Math.max(won, bon); woff = Math.max(woff, boff); }
console.log(`chunk bake (Node, placing only; least of four, ${sub.length} chunks): mean ${(soff/sub.length).toFixed(1)} -> ${(son/sub.length).toFixed(1)} ms, worst ${woff.toFixed(1)} -> ${won.toFixed(1)} ms`);
D.DRESS209.on = true; undo();
