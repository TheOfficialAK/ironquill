// The realm map's open country by the atlas's rows (place7, 21 Dec; the user: "All items"; the realm map is view only and
// lays its scenery by its own room-keeping, src/view/realmmap.js): the map's chunks baked in Node on the stand-in canvas
// (tools/police/lush191stub.mjs) and each piece the atlas has a row for read against it. Errors:
//   standing stones (the ruin's ring; open-world N30 "on a visible rise away from busy paths"): on a rise (above the
//             ground 24 map pixels round) and more than 20 map pixels from any road
//   a windmill (settlements HB18 "on exposed high ground clear of roofs"): on a rise, clear of every farmstead
//   a well (open-world N33 "on firm ground near former habitation"): on dry ground, within 40 of a farmstead
//   a peat stack (open-world M01 "on raised hummocks"): never on wet ground
// Ruins (N28) and field bounds follow lines the art draws itself; the wild things and the Reach's workings have no row.
import { F } from './lib.mjs';
import { stubCanvas } from './lush191stub.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const MAP = 'src/view/realmmap.js';
const segDist = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };
export const ROWS = {ringRoad: 20, steadMill: 14, wellStead: 40, look: 24};
export async function world({quick = false} = {}){
  const out = [], say = t => { if (out.length < 30) out.push(F('error', 'realm map', t, MAP, 'Lay it where its atlas row allows (src/view/realmmap.js riseAt, the ruins\' and the windmill\'s spots; src/view/realmdress209.js dryFen).')); };
  const undo = stubCanvas(), was = globalThis.__IQ_LUSHPROBE; globalThis.__IQ_LUSHPROBE = true; const n = {ring: 0, mill: 0, well: 0, peat: 0};
  try { const M = await imp(MAP), stride = quick ? 3 : 1;
    for (const month of quick ? [0] : [0, 10]){ const W = new M.World(1, month);
      for (let cj = 1; cj < 19; cj += stride) for (let ci = 1; ci < 22; ci += stride){ const ch = W.bake(ci, cj), P = ch.probe; if (!P || !P.hG) { say('the bake\'s probe no longer carries the ground\'s height (hG): the rows cannot be read.'); return out; }
        const rise = (x, y) => { const h = P.hG(x, y); let m = 0; for (let a = 0; a < 8; a++) m += P.hG(x + Math.cos(a*Math.PI/4)*ROWS.look, y + Math.sin(a*Math.PI/4)*ROWS.look); return h - m/8; };
        const stead = (x, y) => Math.min(999, ...P.stead.map(([a, b]) => Math.hypot(x - a, y - b))), at = (x, y) => `(${x.toFixed(0)}, ${y.toFixed(0)}), month ${month}`;
        for (const [k, x, y] of ch.lush){
          if (k === 'ruin:ring'){ n.ring++; if (rise(x, y) <= 0) say(`standing stones at ${at(x, y)} stand in a hollow, not on a rise.`);
            const rd = Math.min(999, ...P.roads.map(([a, b, c, d]) => segDist(x, y, a, b, c, d))); if (rd < ROWS.ringRoad) say(`standing stones at ${at(x, y)} stand ${rd.toFixed(0)} from a road (${ROWS.ringRoad} at least).`); }
          if (k === 'mill'){ n.mill++; if (rise(x, y) <= 0) say(`a windmill at ${at(x, y)} stands in a hollow, not on high ground.`); if (stead(x, y) < ROWS.steadMill) say(`a windmill at ${at(x, y)} stands among a farm's roofs.`); }
          if (k === 'well'){ n.well++; if (P.wetAt(x, y)) say(`a well at ${at(x, y)} stands on wet ground.`); if (stead(x, y) > ROWS.wellStead) say(`a well at ${at(x, y)} stands far from any farm.`); }
          if (k === 'peat:stack'){ n.peat++; if (P.wetAt(x, y)) say(`a peat stack at ${at(x, y)} stands on wet ground.`); } } } }
  } finally { undo(); globalThis.__IQ_LUSHPROBE = was; }
  if (!out.length) out.push(F('info', 'realm map', `the open country by the atlas's rows: ${n.ring} rings of standing stones on rises off the roads, ${n.mill} windmills on high ground clear of the farms, ${n.well} wells dry by their farms, ${n.peat} peat stacks on dry hummocks.`, 'tools/police/place7.mjs'));
  return out; }
