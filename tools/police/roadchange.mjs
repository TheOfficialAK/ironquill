// A road that changes (view/roadchange.js, 29 Dec): what stands by the road the Company walks, by the month, the country's
// troubles and the guild's own road works. Read only, so held by laying many stretches rather than by playing:
//   sets      every piece is a drawn one, every piece of work a pose the figures have, every kind has something to say
//   year      over a year of the same road: nearly every set finds its place, none on the road, none over another piece,
//             the month's own work in its month, and no kind twice running
//   true      burned farms, the watch, the muster, refugees, paving, inns and bridges only where the realm has them
//   words     within a bubble, plain, never said twice in one sitting
//   back      looked away from for a long while and come back to, all of them are still on the road
// Its canary (canary()): a set laid on the road itself must be caught.
import { F, ROOT } from './lib.mjs';
import { stubCanvas } from './leave200.mjs';
import { guild } from './talktruth.mjs';
const A = 'a road that changes', AT = 'src/view/roadchange.js', imp = p => import(ROOT + '/src/' + p);
const TROUBLE = ['burned', 'rebuild', 'flight', 'post', 'muster', 'joy'], WORKS = ['menders', 'paved', 'inn', 'shut'], ONLY = {reap: [5], hay: [4], sow: [1], apples: [6], snowman: [8, 9, 10, 11, 0], ice: [9, 10], flood: [0, 1, 7], snow: [8, 9, 10, 11, 0]};
/* a road through the Heartland and on; what a guild with nothing going on and one with plenty would meet there */
const PTS = [[620, 2660], [700, 2500], [900, 2300], [1200, 2100], [1500, 1900]];
const quiet = seed => ({realm: {seed, rivals: {list: []}}, gold: 0}), trip = m => ({start: (m*28 + 9)*1800, end: (m*28 + 9)*1800 + 75*40, phase: 'out', path: PTS, legs: null, events: []});
export async function play(o = {}){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {};
  const out = [], bad = m => { if (out.length < 10) out.push(F('error', A, m, AT)); }, N = {sets: 0, laid: 0, kinds: new Set(), mud: 0};
  await imp('sim/guild.js'); const C = await imp('view/roadchange.js'), RS = await imp('view/roadstrip.js'), P = await imp('view/propart.js'), RD = await imp('view/rigdata.js'), { roadY } = await imp('world/streams.js'), { footOf } = await imp('world/catalogue.js');
  const poses = new Set(Object.values(RD).filter(t => t && typeof t === 'object' && !Array.isArray(t) && !(t instanceof Set) && !(t instanceof Map)).flatMap(t => Object.keys(t))), counts = C.sayCounts();
  for (const [k, S] of Object.entries(C.SETS)){ for (const q of S.objs) if (typeof P.MODELS[q.split('#')[0]] !== 'function') bad(`${k}: nothing draws a ${q}.`); for (const [, work] of S.who) if (!poses.has(work)) bad(`${k}: nobody knows how to ${work}.`); if (!counts[k]) bad(`${k}: nobody has a word for it.`); }
  for (const l of C.sayAll()) if (l.length > 84 || /[—–"%]|\bodds\b|\bchance\b|\d/.test(l)) bad(`a line that does not fit a bubble (${l.length} letters).`);
  const said = new Set(); for (let i = 0; i < 40; i++){ const q = C.saySet('burned', i); if (q){ if (said.has(q)) bad('the same words twice in one sitting.'); said.add(q); } }
  for (let m = 0; m < 12; m++){ const g = quiet(4100 + m*7), T = trip(m), G = RS.legOf(T, 0); RS.layRoad(g, T, G, 0); const was = JSON.stringify(g), by = new Map();
    for (let a = 0; a < 27; a += 9){ const R = RS.layRoad(g, T, G, a), again = RS.layRoad(g, T, G, a), d = R.d; if (o.onRoad) for (const S of R.secs) if (S.seen) d.objs.push({type: 'handcart', x: S.x0 + 5, y: Math.floor(roadY(d.line, S.x0 + 5.5)), v: 0});
      if (JSON.stringify(R.secs.map(S => [S.set, S.seen, S.going])) !== JSON.stringify(again.secs.map(S => [S.set, S.seen, S.going]))) bad('the same journey is laid two ways.');
      const taken = new Map(); for (const q of d.objs){ const [w, h] = footOf(q.type, q.v), at = q.type !== 'fence' && q.type !== 'hedge'; for (let y = q.y; y < q.y + h; y++) for (let x = q.x; x < q.x + w; x++){ if (Math.abs(y + .5 - roadY(d.line, x + .5)) < 1 && R.secs.some(S => S.seen && x >= S.x0 && x < S.x0 + 46)) bad(`a ${q.type} stands on the road.`); const k = y*d.W + x; if (at && taken.has(k) && (/^(ox|cx|tx|fx)_/.test(q.type) || /^(ox|cx|tx|fx)_/.test(taken.get(k)))) bad(`a ${q.type} stands in a ${taken.get(k)}.`); if (at) taken.set(k, q.type); } }
      for (const S of R.secs){ if (S.going === 'mud'){ N.mud++; if (m !== 0 && m !== 7) bad(`the road is mud in month ${m}.`); } if (!S.set || by.has(S.n)) continue; const k = S.set.k; N.sets++; N.kinds.add(k); if (S.seen) N.laid++;
        if (TROUBLE.includes(k) || WORKS.includes(k)) bad(`${k} by the road of a guild with neither trouble nor works.`); if (ONLY[k] && !ONLY[k].includes(m)) bad(`${k} in month ${m}.`); if (by.get(S.n - 2) === k) bad(`${k} twice running in month ${m}.`); by.set(S.n, k); } }
    if (JSON.stringify(g) !== was) bad('laying the road wrote to the guild.'); }
  if (N.laid < N.sets*.97) bad(`${N.sets - N.laid} of ${N.sets} sets find no room by the road.`); if (N.kinds.size < 14) bad(`only ${N.kinds.size} kinds of work seen in a year.`); if (!N.mud) bad('no mud in the thaw.');
  /* what the realm has, and only that */
  const at = (over, n, near = () => 0) => C.changeOf(Object.assign({month: 3, turn: 0, cult: false, war: false, joy: false, burned: [], works: []}, over), {seed: 40 + n, pt: [900, 2300], region: 'vellmarch'}, n, near), any = (over, near) => new Set(Array.from({length: 60}, (_, n) => at(over, n, near).set));
  if (!any({burned: [{pt: [900, 2300], r: 45, k: 'burned'}]}).has('burned')) bad('a farm burned beside the road is not seen.'); if (any({burned: [{pt: [900, 2300], r: 45, k: 'burned'}]}, () => 400).has('burned')) bad('a farm burned far off is seen here.');
  if (!any({cult: true}).has('post')) bad('no watch on the road while the Cult is strong.'); if (!any({war: true}).has('muster')) bad('no muster in the war.'); if (!any({joy: true}).has('joy')) bad('no bunting after the war is won.');
  const s = [...(await imp('sim/roads.js')).stretches().values()].find(q => q.river), L = (await imp('sim/roadline.js')).routeLine([s.a, s.b]), pt = L[L.length >> 1], on = (w, n = 1) => C.changeOf({month: 7, turn: 0, burned: [], works: [Object.assign({s}, w)]}, {seed: 9, pt, region: 'vellmarch'}, n, () => 0);
  if (on({k: 'pave', done: true}).going !== 'paved' || on({k: 'pave', done: true}, 3).set === 'mired') bad('a road the guild paved is still mud.'); if (on({k: 'pave', building: true}).set !== 'menders') bad('nobody at work on a road being paved.'); if (on({k: 'inn', done: true}).set !== 'inn' || on({k: 'inn', shut: true}).set !== 'shut') bad('the guild\'s waystation is not by its road.'); if (on({k: 'bridge', done: true}).map !== 'newbridge') bad('the guild\'s bridge is not on its road.');
  /* looked away from, and come back to */
  const g = await guild('day30'), { RoadWalk } = await imp('view/roadwalk.js'), TR = await imp('sim/trip.js'); if (!g) bad('no save to walk with.');
  else { const W = new RoadWalk(); let back = 0; for (let n = 0; n < 6e4 && back < 3; n++){ const T = g.realm.trip; g.clock += T && T.phase === 'out' ? 2 : 20; if (TR.tripStep(g) === 'delve') TR.tripBack(g); const q = g.realm.trip; if (!q || q.phase !== 'out' || !W.sync(g)) continue; W.tick(g, .1);
      if (n % 9 === 0){ const c = g.clock; for (const dt of [180, 260, 340]){ g.clock = c + dt; if (g.clock > q.end || !W.sync(g)) break; W.tick(g, .1); W.x = Math.min(W.x, W.target); if (!W.men || !W.men.length || W.men.some(h => !Number.isFinite(h.x))) bad('come back to after a while, the Company is not on the road.'); else back++; } } } if (!back && !out.length) bad('never looked away from: nothing judged.'); }
  out.push(F('info', A, `${N.laid} of ${N.sets} sets laid over a year, ${N.kinds.size} kinds.`, AT)); return {out, N}; }
export const live = async () => (await play()).out;
export const canary = async () => (await play({onRoad: true})).out.some(f => /stands on the road/.test(f.text));
if (import.meta.url === 'file://' + process.argv[1]){ console.time('t'); for (const f of (await play({onRoad: process.argv[2] === 'canary'})).out) console.log(f.sev, f.text); console.timeEnd('t'); }
