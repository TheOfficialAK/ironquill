// The lushness pass's placing cost in Node (iq-m5-193): the same chunks baked with the pass on and off, alternately, the
// least of three rounds kept (the machine is shared). Nothing is drawn (tools/police/lush191stub.mjs): the browser's
// paint is measured by PERF=1 node tools/realmshots87.cjs.   node tools/lush191bench.mjs [month]
import { stubCanvas } from './police/lush191stub.mjs';
stubCanvas();
const M = await import('../src/view/realmmap.js');
const month = +(process.argv[2] || 0), W = new M.World(1, month), list = []; for (let cj = 1; cj < 19; cj += 3) for (let ci = 1; ci < 22; ci += 3) list.push([ci, cj]);
const best = {on: 1e9, off: 1e9};
for (let r = 0; r < 3; r++) for (const on of [true, false]){ M.LUSH_TUNE.on = on; let t = 0; for (const [i, j] of list){ const t0 = performance.now(); W.bake(i, j); t += performance.now() - t0; } best[on ? 'on' : 'off'] = Math.min(best[on ? 'on' : 'off'], t/list.length); }
console.log(JSON.stringify({chunks: list.length, on: +best.on.toFixed(1), off: +best.off.toFixed(1), k: +(best.on/best.off).toFixed(2)}));
