// Every guild building inside the Quarter's wall (iq-m5-336j; the user, 26 Nov, of the household lodge out in the
// meadow: "why is the building outside the grounds now? weird right", and the Master Emeritus's house "should be inside
// the grounds too"; with the user's addition: the house's plot shows something before the family comes home):
//   inside   the Guild Quarter laid at every seat's stage (0 to 3) and every rank (F to S), the rooms at sampled tiers and
//            every Treasury wing raised: every building, wing, lodging and the Master Emeritus's house (and its walled
//            garden) stands inside the low wall's ring (the Garrison Ward's own buildings inside the ward's wall); the
//            household lodge's three feet and every wing's plot whatever is raised; rival halls (the same code, laid by
//            sim/rivalhall.js) at two ranks
//   plot     the house's plot never empty and never finished before the family is home: marked out before rank D, raised
//            by the masons from rank D (its building stage never falling as the guild comes on), whole once they are home
// canary(): a building laid past the wall and the house standing finished before the family is home must be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'every guild building inside the Quarter\'s wall (iq-m5-336j)', AT = 'src/sim/hallgrid.js';
/* strictly inside a ring {x, y, w, h} (its wall cells on the ring's edge) */
const within = (q, R) => q.x > R.x && q.y > R.y && q.x + q.w - 1 < R.x + R.w - 1 && q.y + q.h - 1 < R.y + R.h - 1;
const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];

/* the guild at a rank with its rooms at a tier (the seat's stage follows), the wings raised when asked, renown at a share
   of the way to the next rank */
async function guildAt(rank, tier, o){ o = o || {}; const { quarterGuild } = await imp('tools/police/quarter168.mjs'), RK = await imp('src/sim/ranks.js');
  const g = await quarterGuild(rank, tier, {helpers: 2}); const i = RK.rankIndex(rank), lo = RK.RANKS[i][1], hi = (RK.RANKS[i + 1] || RK.RANKS[i])[1];
  g.realm.renown = Math.round(lo + (hi - lo)*(o.share == null ? .5 : o.share));
  if (o.wings){ g.realm.tre = g.realm.tre || {}; g.realm.tre.wings = {}; for (const id of ['library', 'observatory', 'bathhouse', 'heroes', 'menagerie']) g.realm.tre.wings[id] = {start: 0, done: 0}; }
  return g; }

/* the faults of a layout: every building inside the wall (a Garrison Ward building inside the ward) */
export function layoutFaults(L, HG, what, ring){ const W0 = HG.qmx ? HG.qmx(L.d).r(HG.WARD) : HG.WARD, out = [], R = ring || HG.WALL_RING, Wd = {x: W0.x - 1, y: W0.y - 1, w: W0.w + 2, h: W0.h + 2},      /* (a mirrored seat's Ward read through the transform, Moving the Seat) */ wardIds = new Set(Object.keys(HG.WARD_B));
  for (const b of L.bld || []){ const inWard = wardIds.has(b.id);
    if (!within(b, inWard ? Wd : R)) out.push(`${what}: ${b.name || b.id} (${b.x}, ${b.y}, ${b.w} by ${b.h}) stands outside ${inWard ? 'the Garrison Ward\'s wall' : 'the Quarter\'s wall'}.`); }
  return out; }

/* the house's plot: never empty, never finished before the family is home, marked out before rank D, raised after */
export function houseFaults(Q, home, S, fromD, what){ const out = [];
  if (!Q) return [`${what}: the Master Emeritus's plot stands empty.`];
  if (home && Q.state !== 'built') out.push(`${what}: the family is home and their house is not finished.`);
  if (!home && Q.state === 'built') out.push(`${what}: the Master Emeritus's house stands finished before the family is home.`);
  if (!home && Q.state === 'plot' && fromD) out.push(`${what}: the house's plot only marked out from rank D on.`);
  if (!home && Q.state === 'raising' && !(S && S.stage >= 1 && S.stage <= 4)) out.push(`${what}: the house is being raised with no building stage.`);
  return out; }

export async function judge(o){ o = o || {}; await imp('src/view/citymap.js'); const HG = await imp(AT), A = await imp('src/sim/alastair.js'), HS = await imp('src/sim/hallstage.js'), bad = [], info = {layouts: 0, plot: 0, raising: 0, home: 0};
  const ring = o.ring || HG.WALL_RING;
  // the plots themselves: the lodge's three feet, every wing's plot, the house and its garden
  for (let st = 1; st <= 3; st++){ const f = HG.lodgeFoot(st); if (!within(f, ring)) bad.push(`The household lodge's foot at stage ${st} stands outside the Quarter's wall.`); }
  for (const [id, f] of Object.entries(HG.WINGS_B)) if (!within(f, ring)) bad.push(`The ${f.name || id}'s plot stands outside the Quarter's wall.`);
  if (!within(A.QUARTERS, ring)) bad.push('The Master Emeritus\'s house stands outside the Quarter\'s wall.');
  if (!within(A.EM_GARDEN, {x: ring.x - 1, y: ring.y - 1, w: ring.w + 2, h: ring.h + 2})) bad.push('The Master Emeritus\'s garden stands outside the Quarter\'s wall.');
  if (!within(A.QUARTERS, A.EM_GARDEN)) bad.push('The Master Emeritus\'s house stands outside its walled garden.');
  // every rank at sampled tiers, the wings raised at half of them; the house's plot by the way
  let last = 0;
  for (let ri = 0; ri < RANKS.length; ri++) for (const tier of [0, 1, 2, 3, 5]) for (const share of [.1, .9]){
    const g = await guildAt(RANKS[ri], tier, {share, wings: tier >= 2}); if (o.tweak) o.tweak(g);
    const L = HG.buildHall(g), st = HS.hallStage(g), what = `rank ${RANKS[ri]}, rooms at tier ${tier}, the seat's stage ${st}`; info.layouts++;
    bad.push(...layoutFaults(L, HG, what, ring));
    const Q = L.bld.find(b => b.id === 'quarters'), home = A.familyHome(g), S = A.houseSite(g);
    bad.push(...houseFaults(Q, home, S, ri >= A.HOUSE_RANK, what)); if (!Q) continue;
    if (tier === 3){ const n = home ? 5 : S && S.state === 'raising' ? S.stage : 0; if (n < last) bad.push(`${what}: the house's building stage fell back as the guild came on.`); last = n; }
    info[home ? 'home' : Q.state === 'plot' ? 'plot' : 'raising']++; }
  // rival halls: the same code, their own looks
  if (!o.fast){ const RH = await imp('src/sim/rivalhall.js');
    for (let id = 1; id <= 8; id++){ const q = {id, name: 'G' + id, style: ['raider', 'trader', 'builder', 'glory'][id % 4], home: 'town', banner: null}, LK = RH.hallLook(q, 4100);
      for (const rank of ['C', 'A']){ const g = {rooms: {great: 3, vault: 2, barracks: 2, forge: 2, tavern: 1, trophy: 1, maproom: 1, chapel: 1}, realm: {rank, war: {fort: 2}}, clock: 0};
        const L = HG.buildHall(g, {raid: true, look: LK}), R2 = LK.mirror ? Object.assign({}, ring, {x: HG.QW - ring.x - ring.w}) : ring;      /* (a hall laid the other way about stands mirrored in the grid, its ring with it) */
        bad.push(...layoutFaults(L, HG, `guild G${id}'s hall at rank ${rank}${LK.mirror ? ', laid the other way about' : ''}`, R2)); info.layouts++; } } }
  return {bad, info}; }

export async function check(){ const {bad, info} = await judge(), out = [...new Set(bad)].slice(0, 12).map(b => F('error', NAME, b, AT));
  if (!bad.length) out.push(F('info', NAME, `${info.layouts} layouts, every building inside its wall; the house's plot marked out in ${info.plot}, being raised in ${info.raising}, finished in ${info.home}.`, AT));
  return out; }

/* the canary: the wall drawn in to the old line (the lodge and the house outside it), and a house stood finished before
   the family is home */
export async function canary(){ const HG = await imp(AT), R = HG.WALL_RING, r1 = await judge({fast: true, ring: {x: R.x, y: R.y, w: 87, h: R.h}});
  const early = houseFaults({state: 'built'}, false, null, true, 'rank D');
  return r1.bad.some(s => /outside the Quarter's wall/.test(s)) && early.some(s => /finished before/.test(s)); }
