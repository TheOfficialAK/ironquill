// The tower's landings (449, src/sim/landingmap.js, src/view/landing.js): every stop on the stair can be walked, from the
// flight in to the middle, to the Keeper and out by the flight on; the lift's hatch is nobody's floor; no two Keepers'
// landings running are laid the same and no Keeper is met twice; the fire is there and lit; and a
// landing come to again is the same. Canaries: a chest across the way, and the same landing twice.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the tower\'s landings', MAP = 'src/sim/landingmap.js';
const mods = async () => ({L: await imp('src/sim/landingmap.js'), C: await imp('src/sim/climb.js'), S: await imp('src/sim/scene.js'), D: await imp('src/sim/dungeon.js')});
/* the cells walked to from the stair's foot */
function reach(M, d){ const T = M.D.T, seen = new Uint8Array(d.W*d.H), [sx, sy] = d.spots.start.map(Math.floor), Q = [sy*d.W + sx]; seen[Q[0]] = 1; while (Q.length){ const i = Q.pop(); for (const j of [i - 1, i + 1, i - d.W, i + d.W]) if (!seen[j] && d.tiles[j] === T.FLOOR && !d.block[j]){ seen[j] = 1; Q.push(j); } } return seen; }
export function judge(M, o = {}){ const out = [], e = (m, w) => out.push(F('error', AREA, m, w || MAP)); let n = 0;
  for (const way of ['spire', 'roots']) for (const sn of [1, 2]){ let last = null; const met = new Set();
    for (const S of M.C.climbStages(way, 1, 120, sn)){ if (S.map !== 'landing'){ e(`${way} floor ${S.n}: a stop on the stair is not laid as a landing.`, 'src/sim/climb.js'); continue; } n++;
      const at = `${way} floor ${S.n}${S.k === 'haven' ? '\'s landing' : ''}`, d = M.S.buildArea(S.n*7 + sn, 'landing', S.land); if (o.spoil) o.spoil(d); const seen = reach(M, d);
      for (const k of ['mid', 'set', 'north', 'south', 'end']){ const [x, y] = d.spots[k].map(Math.floor); if (!seen[y*d.W + x]) e(`${at}: nobody can walk to its ${k}.`); }
      if (S.k !== 'haven') continue; const lay = o.same ? 'gallery' : S.land.layout, h = d.landing.hatch;
      if (lay === last) e(`${at}: laid as the one before it was.`); last = lay; if (met.has(S.keeper.name)) e(`${at}: ${S.keeper.name} is met twice.`); met.add(S.keeper.name);
      if (!M.L.LAYOUTS[S.land.layout]) e(`${at}: no such layout.`); if (!d.olights.some(q => q.type === 'firepit')) e(`${at}: no fire.`);
      for (let y = 0; y < h.h; y++) for (let x = 0; x < h.w; x++) if (seen[(h.y + y)*d.W + h.x + x]) e(`${at}: the lift's hatch can be walked into.`);
      if (JSON.stringify(M.S.buildArea(S.n*7 + sn, 'landing', S.land).objs) !== JSON.stringify(d.objs) && !o.spoil) e(`${at}: laid otherwise when come to again.`); } }
  if (n < 400) e(`only ${n} landings could be read.`); return out; }
export async function data(){ return judge(await mods()); }
export async function canary(){ const M = await mods(), a = judge(M, {spoil: d => { for (let x = 0; x < d.W; x++) d.block[(d.spots.start[1] - 3 | 0)*d.W + x] = 1; }}), b = judge(M, {same: true});
  return a.some(x => /nobody can walk/.test(JSON.stringify(x))) && b.some(x => /laid as the one before/.test(JSON.stringify(x))) ? a : []; }
