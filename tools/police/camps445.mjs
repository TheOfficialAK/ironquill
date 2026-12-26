// the forward camp lives by day and by night (iq-m5-445; the user, 15 Dec: "the guild hall, camps, etc ... everything feels
// alive", "be more... real.. breathe!"). A camp is lived through from noon to the next noon:
//   hours    nobody of the Company abed before 21:00, everyone up by 06:30; the Company and the hands turn in and get up
//            one by one, never all at once, and the same person early or late every night
//   meals    supper, breakfast and the midday meal find most of the camp round the fire, eating
//   guests   off the road by it at dusk, asleep at night, gone by it after breakfast; on some evenings and not on others
//   road     at the Company's camp by the road nobody jumps between the fire and their bed as the hour turns: they walk
//   room     never more than 16 people, never two on one seat
// Its canary: everyone's hours made the same must be caught. On its own: node tools/police/camps445.mjs
import { F } from './lib.mjs'; import { setupFail } from './honest.mjs'; import { guild } from './talktruth.mjs'; import { stubCanvas } from './leave200.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url)), CP = 'src/view/campmap.js', AW = 'src/sim/awake.js', AREA = 'living camps', DAY = 1800, HOUR = 75;
export async function lived(id, day0){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; const C = await imp(CP), g = await guild('day120'); if (!g) return null;
  const c = {id, place: 'saltmere', at: 0}, names = Object.keys(g.heroes).slice(0, 6); g.realm.trip = Object.assign({}, g.realm.trip, {phase: 'home', place: id, party: names, carry: []}); g.clock = day0*DAY + 12*HOUR; const m = new C.CampMap(c); m.sync(g); m.vw = 502; m.vh = 1092;
  const R = {down: {}, up: {}, meal: {}, most: 0, twice: 0, guests: new Set(), byRoad: 0, slept: new Set(), off: 0, left: 0, H: []}, was = new Map(), had = new Set();
  for (let i = 0; i < 24*HOUR*20; i++){ if (i % 20 === 0) m.sync(g); m.seenT = performance.now(); m.tick(g, .05); g.clock += .05; if (i % 20) continue;
    const h = g.clock % DAY/HOUR, W = [...m.walkers.values()].filter(w => !w.animal), seat = new Set(); R.most = Math.max(R.most, W.filter(w => !w.leave || w.leave.grp.kind !== 'leave').length);
    for (const w of W){ const z = !!(w.lying || w.inTent); if (was.has(w.id) && z !== was.get(w.id)) (z ? R.down : R.up)[w.id] = h; was.set(w.id, z); if (w.seated && !w.glide){ const k = w.seated.sx + ',' + w.seated.sy; if (seat.has(k)) R.twice++; seat.add(k); }
      if (w.role === 'guest'){ if (!R.guests.has(w.id)){ R.guests.add(w.id); if (w.leave && w.leave.grp.kind === 'arrive') R.byRoad++; } if (z) R.slept.add(w.id); if (w.leave && w.leave.grp.kind === 'leave') had.add(w.id); } }
    for (const id of had) if (!m.walkers.has(id)){ had.delete(id); R.left++; }
    for (const [k, a] of [['supper', 19.2], ['breakfast', 7.6], ['midday', 12.95]]) if (Math.abs(h - a) < .1){ const E = W.filter(w => w.role !== 'guard' && !z0(w)), n = E.filter(w => /^(eat|sip|talk)/.test(w.anim.work || '')).length; const q = R.meal[k] || (R.meal[k] = [0, 0, 0]); q[0] += n; q[1] += E.length; q[2]++; }
    if (process.env.V && i % (HOUR*20) === 0) R.H.push(h.toFixed(0) + ': ' + W.map(w => (w.name || w.id).split(' ')[0].slice(0, 8) + '=' + (w.lying ? 'bed' : w.inTent ? 'tent' : w.anim.work || (w.path && w.path.length ? 'walks' : 'stands'))).join(' ')); }
  R.names = names.map(n => 'h_' + n); return R; }
/* the camp by the road watched from 21:00 to 07:00: the leaps, and who is not where the hour has them ten seconds before it ends */
export async function road(still){ stubCanvas(); if (!globalThis.Image) globalThis.Image = class {}; const CW = await imp('src/view/campwatch.js'), CN = await imp('src/sim/campnight.js'), g = await guild('day120'), V = new CW.CampWatch(), R = {leaps: 0, walked: 0, late: 0}; if (still) V.turnIn = () => null;
  g.clock = 200*DAY + 20.9*HOUR; CN.testRecord(g, {party: Object.keys(g.heroes).slice(0, 5), loc: 'forest', kit: {shelter: 'roll'}}); let at = new Map(), hour = 0;
  for (let i = 0; i < 10*HOUR/.3; i++){ g.clock += .3; const run = V.sync(g); if (!run) break; for (const h of run.heroes){ const p = at.get(h.name); if (p && Math.hypot(h.x - p[0], h.y - p[1]) > .25) R.leaps++; }
    V.tick(g, .05); V.view(g, null, 1); if (V.turning) R.walked++; for (const h of run.heroes){ const p = at.get(h.name); if (p && Math.hypot(h.x - p[0], h.y - p[1]) > .25) R.leaps++; } at = new Map(run.heroes.map(h => [h.name, [h.x, h.y]])); const f = g.clock % HOUR; if (f > HOUR - 5 && f < HOUR - 4.7 && V.turning) R.late++; }
  return R; }
const z0 = w => w.lying || w.inTent || w.away;
export async function live(){ const out = [], bad = (s, f) => out.push(F('error', AREA, s, f || CP)), R = await lived('fc1', 200); if (!R) return [setupFail(AREA, 'No guild to camp with.', CP)];
  const spread = (T, ids) => { const V = ids.map(n => T[n]).filter(v => v != null).map(v => v < 12 ? v + 24 : v).sort((a, b) => a - b); return [V.length, V[V.length - 2] - V[1]]; } /* (without the first and the last: the watch keeps hours of its own) */, co = R.names, hands = ['smith', 'messenger', 'cook', 'groom', 'quarter', 'surgeon'].filter(k => R.down[k] != null);
  for (const [who, ids] of [['the Company', co], ['the camp\'s hands', hands]]) for (const [T, w] of [[R.down, 'turn in'], [R.up, 'get up']]){ const [n, s] = spread(T, ids); if (n < 3) bad(`At the forward camp only ${n} of ${who} ever ${w} in a day.`); else if (s < .2) bad(`At the forward camp ${who} all ${w} within ${Math.round(s*60)} minutes of each other.`, AW); }
  for (const [k, q] of Object.entries(R.meal)) if (q[0]/q[1] < .5) bad(`At ${k} only ${(q[0]/q[2]).toFixed(1)} of the ${(q[1]/q[2]).toFixed(1)} people up at the forward camp are eating.`); if (Object.keys(R.meal).length < 3) bad('A meal at the forward camp was never looked at.');
  if (R.most > 16) bad(`${R.most} people at the forward camp at once.`); if (R.twice) bad(`Two people on one seat at the forward camp (${R.twice} seconds).`);
  // the guests over many evenings, then one night with some
  const { campGuests } = await imp(CP), E = Array.from({length: 40}, (_, d) => campGuests('fc1', d*DAY + 23*HOUR, 0).length); if (!E.includes(0) || !E.some(n => n > 0)) bad('Guests come to the forward camp every evening, or never.');
  const d = E.findIndex((n, i) => i > 5 && n > 0), G = await lived('fc1', d); if (!G.guests.size) bad('A guest due at the forward camp never comes.'); else { if (G.byRoad < G.guests.size) bad('A guest at the forward camp appears out of nowhere.'); if (G.slept.size < G.guests.size) bad('A guest at the forward camp never sleeps.'); if (G.left < G.guests.size) bad('A guest at the forward camp vanishes or never goes on.'); } if (G.most > 16) bad(`${G.most} people at the forward camp at once.`);
  const Q = await road(); if (Q.leaps) bad(`At the camp by the road somebody leaps from one place to another as the hour turns (${Q.leaps} times in a night).`, 'src/view/campwatch.js'); if (!Q.walked) bad('At the camp by the road nobody ever turns in or gets up.', 'src/view/campwatch.js'); if (Q.late) bad('At the camp by the road somebody is still on their way when the next hour comes.', 'src/view/campwatch.js');
  if (process.env.V) console.log(R.H.join('\n') + '\n' + G.H.join('\n'), '\n', JSON.stringify([R.down, R.up, R.meal, R.most, G.most, E]), G.guests.size, G.byRoad, G.slept.size, G.left);
  out.push(F('info', AREA, `A day and a night at the forward camp: ${R.most} people at most, ${Math.round(R.meal.supper[0]/R.meal.supper[1]*100)}% of those up at supper, ${G.guests.size} guest(s) in and out by the road.`, CP)); return out; }
export async function canary(){ const two = await canary2(); if (two) return two; const A = await imp(AW), k = {down: A.CAMP_NIGHT.down, up: A.CAMP_NIGHT.up}; A.CAMP_NIGHT.down = [22, 0]; A.CAMP_NIGHT.up = [5, 0]; try { return (await live()).some(f => /the Company all (turn in|get up)/.test(JSON.stringify(f))) ? '' : 'a camp that all lies down at once goes by'; } finally { Object.assign(A.CAMP_NIGHT, k); } }
export async function canary2(){ return (await road(true)).leaps ? '' : 'people who leap into bed go by'; }
if (process.argv[1] && process.argv[1].endsWith('camps445.mjs')) for (const f of await live()) console.log(JSON.stringify(f));
