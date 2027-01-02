/* A room of ours wrecked by monsters, and the masons putting it right (the user, 24 Dec: "yes wreck rooms"; sim/wreck.js
   says which and until when). View only.
   - in three stages by the masons' time: smashed (most of its furniture broken, its walls clawed bare, rubble on the
     floor), half cleared (the masons' trestles and boards in, new pieces standing), nearly whole.
   - which piece breaks is read from where it stands, so a room broken before your eyes in a raid (breakRoom) is the
     same room when the Quarter is next laid out (dressWrecks), and each stage mends some and breaks nothing new. */
import { wrecksOf, wrecked } from '../sim/wreck.js';

const STAGE = [.35, .7], BROKEN = [0, .8, .42, .14];      // where the stages turn; the share of its furniture still broken in each
const KEEP = /bed|bunk|cot|hearth|anvil|furnace|kiln|forge|pillar|column|stair|ladder|lamp|torch|candle|brazier|chandelier|well|gate|wall|rail|fence|tree|rug|carpet|screen|wreckage|bannerpole|beam|loft/i;
const hash = (x, y, k) => { let h = Math.imul((x | 0) + 31, 374761393) ^ Math.imul((y | 0) + 17, 668265263) ^ Math.imul(k + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
export const wreckStage = (g, id) => { if (!wrecked(g, id)) return 0; const w = wrecksOf(g)[id], k = (g.clock - w.at)/Math.max(1, w.until - w.at); return k < STAGE[0] ? 1 : k < STAGE[1] ? 2 : 3; };
export const wreckMark = g => Object.keys(wrecksOf(g)).map(id => id + wreckStage(g, id)).join();      // what redresses the Quarter
export const wreckedNow = g => Object.keys(wrecksOf(g)).filter(id => wrecked(g, id));
const inOf = R => o => { const x = o.x + ((o.w || 1) - 1)/2, y = o.y + ((o.h || 1) - 1)/2; return x >= R.x && y >= R.y && x < R.x + R.w && y < R.y + R.h; };
/* the pieces of one room that lie broken at a stage, turned to wreckage in place */
export function breakRoom(map, id, st){ const L = map.L, R = L.rooms[id], d = L.d; if (!R || !st) return; const inR = inOf(R), W = d.W;
  const bad = o => inR(o) && !KEEP.test(o.type) && hash(o.x, o.y, 5) < BROKEN[st], heap = (o, k) => ({type: 'wreckage', v: Math.floor(hash(o.x, o.y, 9 + k)*4), x: Math.floor(o.x), y: Math.floor(o.y), w: 1, h: 1, from: o.from});
  const turn = list => { const out = []; for (const o of list || []){ if (!bad(o)){ out.push(o); continue; } for (let k = 0; k < Math.max(1, (o.w || 1)*(o.h || 1)) && k < 2; k++) out.push(heap({x: o.x + (o.w > 1 ? k : 0), y: o.y + (o.w > 1 ? 0 : o.h > 1 ? k : 0), from: o.from}, k)); } return out; };
  map.r3 = turn(map.r3); const objs = turn(map.objs); map.objs.length = 0; map.objs.push(...objs);      // (the same list the ground's shade and the floor's shadows hold)
  for (const p of d.props) if (!p.r3 && !p.light && bad(p)){ p.r3 = true; map.r3.push(heap(p, 0)); }
  clawWalls(L, id, st);
  for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) if (d.tiles[y*W + x] === 1 && hash(x, y, 3) < [0, .2, .1, .03][st]) d.decals.push({c: x, r: y, type: ['d_rubble', 'd_crack', 'd_straw', 'd_dirt'][Math.floor(hash(x, y, 4)*4)]});
  map.broke = (map.broke || new Set()).add(id); }
/* its walls: every other thing that hung there torn down, claw marks in its place (re-hung walls need it again) */
export function clawWalls(L, id, st){ const R = L.rooms[id], d = L.d; if (!R || !st || st > 2) return;
  const near = q => q.c >= R.x - 1 && q.r >= R.y - 1 && q.c < R.x + R.w && q.r < R.y + R.h;
  d.deco = d.deco.filter(q => !(q.hall && near(q) && q.type !== 'itorch' && hash(q.c, q.r, 6) >= .5 && st === 1));
  for (const q of d.deco) if (q.hall && near(q) && q.type !== 'itorch' && hash(q.c, q.r, 6) < (st === 1 ? .5 : .2)){ q.type = 'wd_claw'; q.k = 'wd'; q.v = Math.floor(hash(q.c, q.r, 8)*3); q.span = 1; delete q.finish; delete q.arms; } }
/* every wrecked room, as the Quarter is laid out; put is the placer's (hallmap.js dress), for the masons' kit */
export function dressWrecks(map, g, put){ map.broke = null; for (const id of wreckedNow(g)){ const st = wreckStage(g, id), R = map.L.rooms[id]; if (!R) continue; breakRoom(map, id, st);
    let n = st === 1 ? 1 : 2; const kit = ['sawhorse', 'timberstack', 'mortarboard'];
    for (let k = 0; k < 24 && n; k++){ const x = R.x + Math.floor(hash(k, R.x, 11)*R.w), y = R.y + Math.floor(hash(k, R.y, 12)*R.h); if (put(kit[(n + st) % 3], x, y, 0)) n--; } } }
/* the mess a horde leaves about the gate and the court, by what its dead were */
const MESS = [[/^(undead|barrow|wraith|bound|hollowborn|hallowed|troll|giant|petitioner|folded|hauler|kept)$/, ['d_bones', 'd_bones', 'd_dirt']], [/^(brood|beetle)$/, ['d_straw', 'd_dirt', 'd_stain']], [/^(blight|fungal|fey|sylvan|lurker|rootbound|drowned|finfolk|wicker|wrecker)$/, ['d_moss', 'd_mud', 'd_puddle']],
  [/^(demon|storm|aurora)$/, ['d_ash', 'd_ash', 'd_crack']], [/^(cultist|crone)$/, ['d_ash', 'd_stain', 'd_papers']], [/^(construct|watchstone|clockwrought|shard|rimeborn|chalkborn)$/, ['d_rubble', 'd_crack', 'd_rubble']]];
export const messOf = fam => (MESS.find(([re]) => re.test(fam || '')) || [0, ['d_stain', 'd_mud', 'd_bones']])[1];
export function hordeMess(L, A){ const d = L.d, G = L.rooms.gate, C = L.rooms.court, K = messOf(A.fam), n = Math.min(26, 8 + Math.round((A.dead || 0)*.5));
  for (let k = 0, done = 0; k < n*4 && done < n; k++){ const R = k % 3 && C ? C : G; if (!R) break; const x = Math.floor(R.x + hash(k, 1, 21)*R.w), y = Math.floor(R.y + hash(k, 2, 22)*R.h);
    if (x > 0 && y > 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === 1){ d.decals.push({c: x, r: y, type: k % 5 === 0 ? 'd_rubble' : K[k % K.length]}); done++; } } }
