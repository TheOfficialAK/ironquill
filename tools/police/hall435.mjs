// The hall lives (iq-m5-435, the living world's first part; the user, 14 and 15 December: "people shouldn't all move at
// once", everyone in their own bed, "be more... real.. breathe!"). On view/quarterday.js (own hours), view/hallmap.js
// (own beds, setting out in time, a redress nobody drops their work for, the masons by the road), view/steady.js
// (peopleOrder: a sleeper never drawn before their own bed). View only: nothing here is in the sim or the save.
//
// live: a hall of forty heroes played from the evening to the small hours and through the morning: they turn in and rise a
//       few at a time, nearly all of them are lying down by one, each keeps one bed two nights running and nobody
//       shares; a redress leaves nearly everyone at what they were at and the view where it was; the masons come up the
//       road and go back down it.
// Run on its own: node tools/police/hall435.mjs
import { F } from './lib.mjs';
import { quarterGuild } from './quarter168.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const HMF = 'src/view/hallmap.js', AT = 'src/view/quarterday.js', SF = 'src/view/steady.js', NAME = 'the hall lives';
/* the most of the heroes at home who turn in, or get up, in ten seconds of the game at 1x; how many lie down by one; how
   many keep their bed; how many keep at it through a redress */
export const HALL435 = {heroes: 40, burst: .25, abed: .95, own: 1, keep: .9};
function seeded(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const own = async fn => { const R0 = Math.random; Math.random = seeded(435); try { return await fn(); } finally { Math.random = R0; } };

export async function fullHall(n){ const g = await quarterGuild('A', 3, {}), f = Object.values(g.heroes)[0];
  for (let k = Object.keys(g.heroes).length; k < n; k++){ const nm = 'Hero' + k; g.heroes[nm] = Object.assign(JSON.parse(JSON.stringify(f)), {name: nm, duty: ['train', 'rest', 'guard', 'smith', 'party'][k % 5], traits: [], mood: 0}); }
  return g; }
const heroes = hm => [...hm.walkers.values()].filter(w => !w.staff && !w.animal), asleep = w => !!(w.job && w.job.act === 'sleep'), bedOf = w => asleep(w) && w.downed && !w.job.ground ? w.job.spot.at.join() + (w.job.spot.bed ? 'u' : '') : null;

/* the busiest ten seconds of an evening or a morning: the share of the heroes who turn in, or get up, in it */
export async function burst(g, from, to, rising){ const HM = await imp(HMF), H = await imp('src/sim/hall.js'), hm = new HM.HallMap(), perH = H.DAY/24, dt = .1, was = new Map(), at = [];
  g.clock = from*perH; hm.sync(g, new Set());
  for (let t = 0; g.clock < to*perH; t++){ g.clock += dt*1.5; if (t % 5 === 0) hm.sync(g, new Set()); hm.tick(g, dt); for (const w of heroes(hm)){ const a = asleep(w), b = was.get(w.id); if (b !== undefined && b !== a && a !== rising) at.push(t*dt); was.set(w.id, a); } }
  let most = 0; for (let i = 0, j = 0; i < at.length; i++){ while (at[i] - at[j] > 10) j++; most = Math.max(most, i - j + 1); }
  return {most: most/heroes(hm).length, n: heroes(hm).length, due: heroes(hm).filter(w => g.heroes[w.name].duty !== 'guard').length, abed: heroes(hm).filter(w => g.heroes[w.name].duty !== 'guard' && (w.downed || w.upstairs || w.onLoft)).length, hm}; }

export async function live(){ return own(async () => { const out = [], bad = (s, f) => out.push(F('error', NAME, s, f || HMF)), HM = await imp(HMF), H = await imp('src/sim/hall.js'), perH = H.DAY/24, g = await fullHall(HALL435.heroes);
  const E = await burst(g, 20.5, 25, false), M = await burst(g, 28.5, 33.5, true), pc = q => Math.round(q*100) + '%';
  if (E.most > HALL435.burst) bad(`${pc(E.most)} of ${E.n} heroes turned in within ten seconds: never most of them at once.`, AT);
  if (M.most > HALL435.burst) bad(`${pc(M.most)} of ${M.n} heroes got up within ten seconds: never most of them at once.`, AT);
  if (E.abed < E.due*HALL435.abed) bad(`only ${E.abed} of the ${E.due} heroes with no watch to stand were lying down by one in the morning: they set out for bed too late, or were held up on the way.`);
  // one bed each, the same two nights running, each night a fresh look at the Quarter
  const night = d => { const hm = new HM.HallMap(); g.clock = (d*24 + 3)*perH; for (let i = 0; i < 40; i++){ hm.sync(g, new Set()); hm.tick(g, .1); } return new Map(heroes(hm).map(w => [w.id, bedOf(w)]).filter(q => q[1])); };
  const A = night(1), B = night(2), both = [...A.keys()].filter(k => B.has(k)), same = both.filter(k => A.get(k) === B.get(k)).length;
  if (both.length < E.n*.6) bad(`only ${both.length} of ${E.n} heroes were in a bed at three on both nights.`);
  if (same < both.length*HALL435.own) bad(`${both.length - same} of ${both.length} heroes slept in another bed the next night: everyone keeps their own.`);
  if (new Set(A.values()).size < A.size) bad(`${A.size - new Set(A.values()).size} beds held two at once.`);
  // a redress: the season's livery, a work a stage on; nobody drops what they are at, nor does the view jump
  for (const h of [23.5, 10.5, 19]){ const hm = new HM.HallMap(); g.clock = (72 + h)*perH; for (let t = 0; t < 300; t++){ if (t % 10 === 0) hm.sync(g, new Set()); g.clock += .15; hm.tick(g, .1); }
    const P = [...hm.walkers.values()].filter(w => !w.animal && w.job), J = new Map(P.map(w => [w, [w.job, w.x, w.y]])), cam = hm.cam = [50, 50]; hm.key = ''; hm.sync(g, new Set());
    const kept = P.filter(w => w.job === J.get(w)[0]).length, moved = P.filter(w => Math.hypot(w.x - J.get(w)[1], w.y - J.get(w)[2]) > .01).length;
    if (kept < P.length*HALL435.keep) bad(`a redress at ${h} o'clock had ${P.length - kept} of ${P.length} people drop what they were doing.`);
    if (moved) bad(`a redress at ${h} o'clock moved ${moved} people without a step.`); if (hm.cam !== cam) bad(`a redress at ${h} o'clock moved the view.`); }
  // back after hours away (the clock on from the afternoon to the small hours with nobody looking): found in bed, not setting out for it
  { const hm = new HM.HallMap(); g.clock = (120 + 15)*perH; for (let t = 0; t < 200; t++){ if (t % 5 === 0) hm.sync(g, new Set()); g.clock += .15; hm.tick(g, .1); } g.clock = (144 + 2.5)*perH; for (let t = 0; t < 10; t++){ hm.sync(g, new Set()); hm.tick(g, .1); }
    const due = heroes(hm).filter(w => g.heroes[w.name].duty !== 'guard'), up = due.filter(w => !w.downed && !w.upstairs && !w.onLoft).length; if (up > due.length*(1 - HALL435.abed)) bad(`back after half a day away at half past two in the morning, ${up} of ${due.length} heroes were still on their feet.`); }
  // the masons: up the road, and back down it
  { let hm = new HM.HallMap(); g.clock = (96 + 6.8)*perH; g.project = {room: 'forge', tier: 4, days: 9, left: 6, craftsmen: true}; hm.sync(g, new Set()); hm.vw = 402; hm.vh = 600;
    const go = to => { const D = []; for (let t = 0; g.clock < (96 + to)*perH; t++){ g.clock += .15; hm.seenT = performance.now() + 60000;      /* (watched, as the game's own frame says it) */ const b = [...hm.walkers.values()].filter(w => w.staff && w.staff.mason).map(w => [w.id, w.x, w.y]); if (t % 5 === 0) hm.sync(g, new Set()); hm.tick(g, .1); for (const q of b) if (!hm.walkers.has(q[0])) D.push(q); } return D; };
    const gate = hm.leaveA().gate; hm.cam = gate.slice(); go(7.05); const M0 = [...hm.walkers.values()].filter(w => w.staff && w.staff.mason);
    if (M0.length !== 3) bad(`${M0.length} masons came to work at seven, not 3.`); if (M0.some(w => Math.hypot(w.x - gate[0], w.y - gate[1]) < 4)) bad('a mason stood at the gate from one moment to the next, not up the road.');
    hm = new HM.HallMap(); g.clock = (96 + 17.7)*perH; hm.sync(g, new Set()); hm.vw = 402; hm.vh = 600; hm.cam = gate.slice(); const D = go(20.5); if (D.length !== 3) bad(`${3 - D.length} masons were still in the Quarter at half past eight.`); if (D.some(q => Math.hypot(q[1] - gate[0], q[2] - gate[1]) < 4)) bad('a mason was gone at the gate, not down the road.'); g.project = null; }
  out.push(F('info', NAME, `${E.n} heroes: at most ${pc(E.most)} turned in and ${pc(M.most)} got up within ten seconds; ${E.abed} lying down by one; ${same} of ${both.length} in the same bed two nights running.`, HMF));
  return out; }); }

/* data: a sleeper keeps their place after their own bed whoever sleeps level with them (view/steady.js peopleOrder) */
export async function data(order){ const S = order ? null : await imp(SF), ord = order || S.peopleOrder, D = [], u = (id, laid) => ({u: {id}, laid});
  const lie = [[10.02, 'z'], [10.06, 'a'], [10.1, 'm']]; for (const [k, id] of lie){ D.push([k - .01, () => {}, 'bed ' + id]); D.push([k, () => {}, null, u(id, true)]); } D.push([10.04, () => {}, null, u('w2')], [10.03, () => {}, null, u('w3')]); D.sort((a, b) => a[0] - b[0]); ord(D);
  const at = id => D.findIndex(q => q[3] && q[3].u.id === id), out = [];
  for (const [, id] of lie) if (at(id) !== D.findIndex(q => q[2] === 'bed ' + id) + 1) out.push(F('error', NAME, `sleeper ${id} was drawn before their own bed, or away from it.`, SF));
  if (at('w2') > at('w3')) out.push(F('error', NAME, 'two walkers side by side lost their steady order.', SF)); return out; }

/* the old timetable (everyone's bedtime the same) and the old order (sleepers put in order with everyone else) are caught */
export async function canary(){ return own(async () => { const Q = await imp(AT), S = await imp(SF), k = {late: Q.QDAY.late, rise: Q.QDAY.rise, jitter: Q.QDAY.jitter}; let E;
  Object.assign(Q.QDAY, {late: 0, rise: 0}); try { E = await burst(await fullHall(HALL435.heroes), 28.5, 32, true); } finally { Object.assign(Q.QDAY, k); }
  const old = (await data(D => { for (const q of D) if (q[3]) q[3].laid = false; return S.peopleOrder(D); })).length > 0;
  return E.most > HALL435.burst && old ? '' : `the old timetable (${Math.round(E.most*100)}% up within ten seconds) or the old drawing order (${old ? 'caught' : 'not caught'}) was let by.`; }); }

if (import.meta.url === 'file://' + process.argv[1]){ for (const f of [...await data(), ...await live()]) console.log(f.sev, f.text); console.log('canary:', await canary() || 'caught'); }
