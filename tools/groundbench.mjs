// Bake time and memory for view/ground.js: paints every 24-cell chunk (as view/world.js does) of road scenes, a
// dungeon floor and the biggest city, and prints the time per chunk and the pixels painted.
// Usage: node tools/groundbench.mjs
import { buildArea } from '../src/sim/scene.js';
import { generateFloor } from '../src/sim/dungeon.js';
import { groundChunk, groundStats, GROUND } from '../src/view/ground.js';
const TW = 16, TH = 8, CH = 24;
function bakeAll(d){ const t0 = performance.now(); let n = 0, px = 0;
  for (let r0 = 0; r0 < d.H; r0 += CH) for (let c0 = 0; c0 < d.W; c0 += CH){
    const u0 = (c0 - (r0 + CH - 1))*TW - 24, u1 = ((c0 + CH - 1) - r0)*TW + 24, v0 = (c0 + r0)*TH - 48, v1 = (c0 + CH - 1 + r0 + CH - 1)*TH + 40;
    groundChunk(d, c0, r0, CH, u0, v0, u1 - u0, v1 - v0, n + 1); n++; px += (u1 - u0)*(v1 - v0); }
  const ms = performance.now() - t0;
  return {cells: d.W + 'x' + d.H, chunks: n, ms: +ms.toFixed(1), msPerChunk: +(ms/n).toFixed(1), mpx: +(px/1e6).toFixed(2), mb: +(px*4/1048576).toFixed(1)}; }
GROUND.bufPx = 1e9;
const out = {};
bakeAll(buildArea(1, 'road', {terrain: 'farm', region: 'vellmarch'}));            // warm the JIT
out.sceneWoods = bakeAll(buildArea(12345, 'woods', {terrain: 'forest', region: 'vellmarch'}));
out.sceneCrossroads = bakeAll(buildArea(999, 'crossroads', {terrain: 'farm', region: 'heartland'}));
try { const d = generateFloor(4242, 3, {}); out.dungeon = bakeAll(d.d || d); } catch (e) { out.dungeon = String(e).slice(0, 160); }
try { const {buildCity} = await import('../src/view/citymap.js'); const L = buildCity('highmoor'); out.capital = bakeAll(L.d); } catch (e) { out.capital = String(e).slice(0, 200); }
console.log(JSON.stringify(out, null, 1)); console.log(JSON.stringify(groundStats()));
