// R10, canvas tents (the user, 1 Dec: every tent in the game in canvas, never stone): every building laid out in a camp
// (a caravan, a war camp, the settlers' camp, the Foot of the Unending) and a fair stands on canvas walls (wall kind 5,
// view/canvaswall.js), never a stone kind. Canary: a tent with one stone wall cell.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const A0 = 'canvas tents';
const SAMPLE = [
  {id: 'tc_caravan', name: 'The test caravan', kind: 'camp', region: 'vellmarch', x: 900, y: 1500, size: 1, pop: 18, districts: ['camp'], services: ['tradepost', 'market', 'stables', 'board']},
  {id: 'tc_war', name: 'The test war camp', kind: 'camp', region: 'vellmarch', x: 900, y: 1500, size: 1, pop: 22, districts: ['camp'], services: ['barracks', 'smithy', 'temple', 'board']},
  {id: 'tc_fair', name: 'The test fair', kind: 'fair', region: 'vellmarch', x: 900, y: 1500, size: 1, pop: 32, districts: ['fairground'], services: ['market', 'stage', 'arena', 'tavern', 'board']}];
/* the faults in a laid-out place: a building's wall cell that is not canvas */
export function judge(L, id, CANVAS){ const out = [], d = L.d;
  for (const b of (L.bld || []).filter(b => !b.open)){ let bad = 0;
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ if (x !== b.x && y !== b.y && x !== b.x + b.w - 1 && y !== b.y + b.h - 1) continue; const i = y*d.W + x; if (d.tiles[i] === 0 && d.wk[i] !== CANVAS) bad++; }
    if (bad) out.push(F('error', A0, `${id}: its ${b.svc} tent draws ${bad} wall cells in stone.`, 'src/view/citymap.js building')); }
  return out; }
async function lay(){ const W = await imp('src/sim/world.js'), U = await imp('src/sim/unending.js'), CM = await imp('src/view/citymap.js'), CW = await imp('src/view/canvaswall.js');
  const adds = [...SAMPLE, U.FOOT_PLACE], fresh = adds.filter(p => !W.placeById(p.id)); W.PLACES.push(...fresh);
  try { return {CANVAS: CW.CANVAS_WK, T: CM.T, list: adds.map(p => [p.id, CM.buildCity(p.id)])}; } finally { for (const p of fresh){ const k = W.PLACES.indexOf(p); if (k >= 0) W.PLACES.splice(k, 1); } } }
export async function world(){ const {CANVAS, list} = await lay(), out = [];
  for (const [id, L] of list){ if (!(L.bld || []).some(b => !b.open)) out.push(F('error', A0, `${id}: laid out with no tents at all (the check sees nothing).`)); out.push(...judge(L, id, CANVAS)); }
  const src = (await import('node:fs')).readFileSync(new URL('../../src/view/world.js', import.meta.url), 'utf8');
  if (!/hw === CANVAS_WK/.test(src)) out.push(F('error', A0, 'the renderer no longer draws wall kind 5 as canvas.', 'src/view/world.js'));
  return out; }
export async function canary(){ const {CANVAS, list} = await lay(), [id, L] = list[0], b = L.bld.find(q => !q.open), i = b.y*L.d.W + b.x; L.d.wk[i] = 1; L.d.tiles[i] = 0; return judge(L, id, CANVAS); }
