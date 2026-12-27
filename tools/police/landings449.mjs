// The tower's landings (449, src/sim/landingmap.js, src/view/landing.js): every stop on the stair can be walked, from the
// flight in to the middle, to the Keeper and out by the flight on; the lift's hatch is nobody's floor; no two Keepers'
// landings running are laid the same and no Keeper is met twice; the fire is there and lit; and a
// landing come to again is the same; and what stands there belongs (misplaced): seats at the fire and looking at it, no made
// bed, bedrolls by the fire or a wall, stores by the lift. Canaries: a chest across the way, the same landing twice, and seats
// turned about with a cot in the open.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the tower\'s landings', MAP = 'src/sim/landingmap.js';
const mods = async () => ({L: await imp('src/sim/landingmap.js'), C: await imp('src/sim/climb.js'), S: await imp('src/sim/scene.js'), D: await imp('src/sim/dungeon.js'), Q: await imp('src/world/seats.js'), K: await imp('src/world/catalogue.js')});
/* the cells walked to from the stair's foot */
function reach(M, d){ const T = M.D.T, seen = new Uint8Array(d.W*d.H), [sx, sy] = d.spots.start.map(Math.floor), Q = [sy*d.W + sx]; seen[Q[0]] = 1; while (Q.length){ const i = Q.pop(); for (const j of [i - 1, i + 1, i - d.W, i + d.W]) if (!seen[j] && d.tiles[j] === T.FLOOR && !d.block[j]){ seen[j] = 1; Q.push(j); } } return seen; }
/* what is set down and why it is there (his word: "the furniture in the tower looks misplaced.. beds??"): every seat looks at a
   fire near it, nobody has a made bed, what is slept on lies by the fire or against the wall, stores stand by the lift, and
   nothing has a corner in the round wall */
const FIRE = /^(firepit|firebasket)$/, BED = /^(cot|bed$|bunk)/, ROLL = /^bedroll/, STORE = /^(cratestack|sacks|cx_waterbutt|cx_bedrolls)$/;
export function misplaced(M, d, haven){ const out = [], fire = d.objs.filter(q => FIRE.test(q.type)), far = (q, f) => { const [w, h] = M.K.footOf(q.type, q.v) || [1, 1]; return Math.hypot(q.x + w/2 - f.x - .5, q.y + h/2 - f.y - .5); };
  for (const s of M.Q.seatsOf(d, d.objs)) if (!fire.some(f => { const x = f.x + .5 - s.x, y = f.y + .5 - s.y, r = Math.hypot(x, y), D = M.K.DIRS[s.dir]; return r < 4 && D && (x*D[0] + y*D[1])/r > .5; })) out.push(`a seat (${s.type}) looks at nothing`);
  for (const q of d.objs){ const [w, h] = M.K.footOf(q.type, q.v) || [1, 1], c = M.L.LANDING.C + .5; let wall = false; for (let y = q.y - 1; y <= q.y + h; y++) for (let x = q.x - 1; x <= q.x + w; x++) if (d.tiles[y*d.W + x] === M.D.T.VOID){ wall = true; if (x >= q.x && x < q.x + w && y >= q.y && y < q.y + h) out.push(`${q.type} stands in the wall`); }
    if (BED.test(q.type)) out.push(`a made bed (${q.type}) on the stair`);
    if (ROLL.test(q.type) && !wall && !fire.some(f => far(q, f) < 4)) out.push('a bedroll lies out in the open');
    if (haven && STORE.test(q.type) && Math.hypot(q.x - d.landing.hatch.x - 1, q.y - d.landing.hatch.y - 1) > 7 && !wall && !(q.type === 'cx_bedrolls' && fire.some(f => far(q, f) < 4))) out.push(`${q.type} stands away from the lift and the wall`); }
  return out; }
export function judge(M, o = {}){ const out = [], e = (m, w) => out.push(F('error', AREA, m, w || MAP)); let n = 0;
  for (const way of ['spire', 'roots']) for (const sn of [1, 2]){ let last = null; const met = new Set();
    for (const S of M.C.climbStages(way, 1, 120, sn)){ if (S.map !== 'landing'){ e(`${way} floor ${S.n}: a stop on the stair is not laid as a landing.`, 'src/sim/climb.js'); continue; } n++;
      const at = `${way} floor ${S.n}${S.k === 'haven' ? '\'s landing' : ''}`, d = M.S.buildArea(S.n*7 + sn, 'landing', S.land); if (o.spoil) o.spoil(d); const seen = reach(M, d);
      for (const k of ['mid', 'set', 'north', 'south', 'end']){ const [x, y] = d.spots[k].map(Math.floor); if (!seen[y*d.W + x]) e(`${at}: nobody can walk to its ${k}.`); }
      for (const m of misplaced(M, d, S.k === 'haven')) e(`${at}: ${m}.`);
      if (S.k !== 'haven') continue; const lay = o.same ? 'gallery' : S.land.layout, h = d.landing.hatch;
      if (lay === last) e(`${at}: laid as the one before it was.`); last = lay; if (met.has(S.keeper.name)) e(`${at}: ${S.keeper.name} is met twice.`); met.add(S.keeper.name);
      if (!M.L.LAYOUTS[S.land.layout]) e(`${at}: no such layout.`); if (!d.olights.some(q => q.type === 'firepit')) e(`${at}: no fire.`);
      for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) if (seen[(h.y + y)*d.W + h.x + x]) e(`${at}: the lift's hatch can be walked into.`);
      if (JSON.stringify(M.S.buildArea(S.n*7 + sn, 'landing', S.land).objs) !== JSON.stringify(d.objs) && !o.spoil) e(`${at}: laid otherwise when come to again.`); } }
  if (n < 400) e(`only ${n} landings could be read.`); return out; }
export async function data(){ return judge(await mods()); }
export async function canary(){ const M = await mods(), a = judge(M, {spoil: d => { for (let x = 0; x < d.W; x++) d.block[(d.spots.start[1] - 3 | 0)*d.W + x] = 1; }}), b = judge(M, {same: true}),
  c = judge(M, {spoil: d => { for (const q of d.objs) if (/bench|pew|logseat/.test(q.type)) q.v = M.K.faced(q.v, (M.K.rotOf(q.type, q.v) + 2) & 3); d.objs.push({type: 'cot', x: 12, y: 13, v: 0}); }});
  return a.some(x => /nobody can walk/.test(JSON.stringify(x))) && b.some(x => /laid as the one before/.test(JSON.stringify(x))) && c.some(x => /looks at nothing/.test(JSON.stringify(x))) && c.some(x => /a made bed/.test(JSON.stringify(x))) ? a : []; }
