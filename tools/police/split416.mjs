// The reward split (wishlist item 1; Alastair 14 Dec: "the balancing is just by default the typical amount gained to be split
// amongst the number of monsters"; 15 Dec: "Boss on top"): a floor laid deeper (sim/dungeon.js DEEP, more foes and rooms)
// must pay what the same floor pays laid as usual, at any head count: its ordinary foes' XP, gold and find chance, and its
// rooms' XP, summed through the kill path's own killWorth (sim/run.js) at several sizes, within rounding; the master and
// the lieutenants keep their own pay, the same at every size.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'the reward split: a deeper floor pays its usual total, the boss on top (wishlist 1)', AT = 'src/sim/dungeon.js DEEP worthOf, src/sim/run.js killWorth';
const SIZES = [[1, 1.5], [1, 2], [2, 3]], CASES = [[3, 'crypt', 3], [6, 'fort', 4], [9, 'temple', 5]];

/* one floor's pay at the given size: {ord: {xp, gold, find}, own: xp of the master and lieutenants, rooms: room XP} */
export async function payAt(seed, idx, gr, kind, floors, size){
  const D = await imp('src/sim/dungeon.js'), R = await imp('src/sim/run.js'), { XPW } = await imp('src/sim/realm.js'), was = Object.assign({}, D.DEEP);
  Object.assign(D.DEEP, {big: size[0], more: size[1]});
  try { const d = D.generateFloor(seed, idx, {sprawl: true, gen: D.DEEP.gen, grade: gr, floors, where: {kind}}), run = {share: d.share || 1};
    const P = {ord: {xp: 0, gold: 0, find: 0}, own: 0, rooms: d.rooms.length*XPW.room*(d.roomShare || 1), n: d.foes.length};
    for (const f of d.foes){ const w = R.killWorth(run, f); if (f.boss || f.lt) P.own += w.xp; else { P.ord.xp += w.xp; P.ord.gold += w.gold; P.ord.find += w.find; } }
    return P; } finally { Object.assign(D.DEEP, was); }
}
export async function sim(){ const out = [];
  for (const [gr, kind, floors] of CASES) for (let idx = 0; idx < floors; idx++){ const seed = 4100 + gr*17 + idx, U = await payAt(seed, idx, gr, kind, floors, [0, 1]);
    for (const sz of SIZES){ const P = await payAt(seed, idx, gr, kind, floors, sz), at = `Grade ${gr} ${kind}, floor ${idx + 1}, size ${sz.join(':')} (${P.n} foes against ${U.n})`;
      if (P.n <= U.n) out.push(F('error', AREA, `${at}: the deeper floor holds no more foes than the usual one.`, AT));
      for (const k of ['xp', 'gold']) if (Math.abs(P.ord[k] - U.ord[k]) > .01*U.ord[k] + .5) out.push(F('error', AREA, `${at}: the ordinary foes pay ${P.ord[k].toFixed(1)} ${k} where the usual floor pays ${U.ord[k].toFixed(1)}.`, AT));
      if (Math.abs(P.rooms - U.rooms) > .01) out.push(F('error', AREA, `${at}: its rooms pay ${P.rooms.toFixed(2)} XP where the usual floor's pay ${U.rooms.toFixed(2)}.`, AT));
      if (Math.abs(P.own - U.own) > .01) out.push(F('error', AREA, `${at}: the master and lieutenants pay ${P.own} XP, not their own ${U.own}.`, AT)); } }
  if (!out.length) out.push(F('info', AREA, `${CASES.length} sites, every floor, sizes ${SIZES.map(s => s.join(':')).join(', ')}: the usual total at every head count, the master and lieutenants on top.`, AT));
  return out; }
/* the canary: with the share left out (every kill its full pay) the deeper floor must pay more than the usual one */
export async function canary(){ const D = await imp('src/sim/dungeon.js'), R = await imp('src/sim/run.js'), was = Object.assign({}, D.DEEP); Object.assign(D.DEEP, {big: 1, more: 2});
  try { const d = D.generateFloor(4151, 0, {sprawl: true, gen: D.DEEP.gen, grade: 3, floors: 3, where: {kind: 'crypt'}}), U = D.generateFloor(4151, 0, {sprawl: true, gen: D.DEEP.gen, grade: 3, floors: 3, where: {kind: 'crypt'}, deepOff: true});
    const sum = (fl, run) => fl.foes.reduce((a, f) => a + (f.boss || f.lt ? 0 : R.killWorth(run, f).xp), 0);
    return sum(d, {share: 1}) > sum(U, {share: 1}) + 1; } finally { Object.assign(D.DEEP, was); } }
