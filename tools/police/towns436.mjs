// The towns live (iq-m5-436, the living world's second part; the user, 14 December: "towns reworked so its more alive",
// 24 December: "i still want the phone battery to not be burned through"). On view/citymap.js (own hours, a door to go in
// by, the square's cap) and view/perform.js (passGoal, openStalls). View only: nothing here is in the sim or the save.
//
// live: a village and a town played through an evening, a morning and a market forenoon: the passers-by go in and come out
//       a few at a time and by their own doors, never gone in the open; by day most of those standing are at something,
//       the open stalls are kept, and no more are about the square than it holds.
// Run on its own: node tools/police/towns436.mjs
import { F } from './lib.mjs';
import { quarterGuild } from './quarter168.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const CF = 'src/view/citymap.js', PF = 'src/view/perform.js', NAME = 'the towns live';
/* the most of the passers-by who go in, or come out, in ten seconds at 1x; the least of those standing about by day who are
   at something; the least of the stalls that can be kept with a seller at them; how far over its cap a square may run (those
   already on their way when it filled); least: the fewest people about each square of a forenoon (iq-m5-435 had 10 and 26) */
export const TOWNS436 = {places: ['millbrook', 'town'], burst: .34, busy: .6, kept: .6, over: 1.2, least: {millbrook: 13, town: 32}};
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const own = async fn => { const R0 = Math.random; Math.random = seeded(436); try { return await fn(); } finally { Math.random = R0; } };

/* a place played from one hour to another; each(c, t) once a second */
export async function play(id, g, from, to, each){ const CM = await imp(CF), H = await imp('src/sim/hall.js'), perH = H.DAY/24, c = new CM.CityMap(id), dt = .1, [sx, sy] = c.L.square;
  c.ready = true; g.clock = (48 + from)*perH; c.sync(g, new Set()); c.win = {u: sx - sy, v: sx + sy, ...c.winSize()}; c.cam = c.cam || [sx, sy];
  for (let t = 0; g.clock < (48 + to)*perH; t++){ g.clock += dt*1.5; if (t % 20 === 0) c.sync(g, new Set()); c.tick(g, dt); if (t % 5 === 0) each(c, t*dt); }
  return c; }
const passers = c => [...c.walkers.values()].filter(w => w.crowd && !w.cast);
const outdoors = (c, w) => !w.away && !w.animal && !w.cart && c.owner[Math.floor(w.y)*c.L.d.W + Math.floor(w.x)] < 0;

/* the busiest ten seconds of an evening or a morning, and whoever in sight was gone, or there, in the open away from a door (off the screen a walker is simply where it is going) */
export async function comings(id, g, from, to, prod){ const was = new Map(), at = [], open = [], stood = new Map(), leaps = [];
  const c = await play(id, g, from, to, (c, t) => { if (prod) prod(c, t); leapt(c, t, stood, leaps); for (const w of passers(c)){ const b = was.get(w.id), a = !!w.away; if (b && b[0] !== a && t > 5){ at.push(t); const [x, y] = a ? [b[1], b[2]] : [w.x, w.y], D = w.door; if (c.inWin(x, y, 0) && (!D || Math.hypot(x - D[0], y - D[1]) > 2.5)) open.push(w.id); } was.set(w.id, [a, w.x, w.y]); } });
  let most = 0; for (let i = 0, j = 0; i < at.length; i++){ while (at[i] - at[j] > 10) j++; most = Math.max(most, i - j + 1); }
  const n = passers(c).length; return {n, most: most/Math.max(1, n), moves: at.length, open, leaps}; }
/* a townsperson who is somewhere else half a second later with either place on the screen (447: a keeper going home was sent
   to a corner shut in behind the furniture, and with no way there was gone from the square) */
function leapt(c, t, stood, out){ for (const w of c.walkers.values()){ if (!w.crowd && w.own == null || w.animal || w.cart) continue; const o = stood.get(w.id);
  if (o && t > 5 && !w.away && !o[2] && Math.hypot(o[0] - w.x, o[1] - w.y) > 2.5 && (c.onScreen(o[0], o[1]) || c.onScreen(w.x, w.y))) out.push(w.id); stood.set(w.id, [w.x, w.y, !!w.away]); } }

export async function live(){ return own(async () => { const out = [], bad = (s, f) => out.push(F('error', NAME, s, f || CF)), g = await quarterGuild('A', 3, {}), CM = await imp(CF), P = await imp(PF), pc = q => Math.round(q*100) + '%';
  for (const id of TOWNS436.places){
    const E = await comings(id, g, 18.5, 24), M = await comings(id, g, 28, 33);
    for (const [q, what] of [[E, 'went in of an evening'], [M, 'came out of a morning']]){
      if (q.most > TOWNS436.burst) bad(`${id}: ${pc(q.most)} of ${q.n} passers-by ${what} within ten seconds: never most of them at once.`);
      if (q.moves < q.n*.8) bad(`${id}: only ${q.moves} of ${q.n} passers-by ${what}.`);
      if (q.leaps.length) bad(`${id}: ${q.leaps.length} townspeople were suddenly somewhere else in sight, not walked there (${q.leaps.slice(0, 3).join(', ')}).`);
      if (q.open.length > q.n*.05) bad(`${id}: ${q.open.length} passers-by were gone, or there, in the open away from their own door (${q.open.slice(0, 3).join(', ')}).`); }
    let still = 0, busy = 0, near = 0, k = 0, kept = 0, S = 0, top = 0;
    const cap = CM.SQ_CAP[(await play(id, g, 10, 12.5, (c, t) => { if (t < 30) return; const [sx, sy] = c.L.square; let n = 0;
      for (const w of c.walkers.values()){ if (!outdoors(c, w)) continue; if (Math.hypot(w.x - sx, w.y - sy) < 9) n++; if (!w.crowd || w.path && w.path.length) continue; still++; if (w.task || w.seated || w.glide || w.anim.work || w.sell) busy++; }
      near += n; top = Math.max(top, n); k++; const O = P.openStalls(c).filter(s => s.w); S += O.length; kept += O.filter(s => Math.hypot(s.w.x - s.back[0], s.w.y - s.back[1]) < 1).length; })).L.kind] || CM.SQ_CAP.other;
    if (still && busy < still*TOWNS436.busy) bad(`${id}: ${pc(busy/still)} of the passers-by standing about by day were at something.`, PF);
    if (!S) bad(`${id}: no stall has a seller by day.`, PF); else if (kept < S*TOWNS436.kept) bad(`${id}: sellers stood at their stalls ${pc(kept/S)} of a market forenoon.`, PF);
    if (near/k > cap*TOWNS436.over) bad(`${id}: ${(near/k).toFixed(0)} people about the square, past the ${cap} it holds.`);
    if (near/k < TOWNS436.least[id]) bad(`${id}: only ${(near/k).toFixed(0)} people about the square of a forenoon, fewer than ${TOWNS436.least[id]}.`);
    out.push(F('info', NAME, `${id}: ${E.n} passers-by, at most ${pc(E.most)} in and ${pc(M.most)} out within ten seconds; about ${(near/k).toFixed(0)} people by the square of a forenoon (${top} at most), ${pc(busy/still)} of those standing at something, stalls kept ${pc(kept/S)}.`, CF)); }
  return out; }); }

/* everyone on the town's one clock (the old way) is caught */
export async function canary(){ return own(async () => { const CM = await imp(CF), k = Object.assign({}, CM.TOWN_OWN); let M; Object.assign(CM.TOWN_OWN, {rise: 0, bed: 0});
  try { M = await comings('millbrook', await quarterGuild('A', 3, {}), 28, 32); } finally { Object.assign(CM.TOWN_OWN, k); }
  { let k = 0; const L = await comings('millbrook', await quarterGuild('A', 3, {}), 28, 28.3, (c, t) => { if (k || t < 8) return; for (const w of c.walkers.values()) if (w.own != null && !w.away && !w.cart && !w.animal && c.onScreen(w.x, w.y)){ k = 1; w.path = null; w.wait = 9; w.x = w.px = w.x + 6; break; } });
    if (!L.leaps.length) return 'a townsperson put down six paces off in sight was let by.'; }
  return M.most > TOWNS436.burst ? '' : `a village all on one clock (${Math.round(M.most*100)}% out within ten seconds) was let by.`; }); }

if (import.meta.url === 'file://' + process.argv[1]){ for (const f of await live()) console.log(f.sev, f.text); console.log('canary:', await canary() || 'caught'); process.exit(0); }
