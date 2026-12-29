/* Reasons to go (29 Dec, the owner: "i want the game to feel ALIVE. instead of just the heroes marching place to place"):
   now and then the Company does somebody a turn on the way. A letter, a sack, a hive of bees; or somebody who walks along:
   an old man going home, a horse to its buyer. It is only ever what already lies on the journey: decided as the Company
   sets out (no roll: the kind longest unseen), taken up on one stretch and handed over on another while they walk, so it
   adds no hour, changes no road and pays nothing: no gold, renown, XP or mood. Whoever walks along does it by day, between
   one night's camp and the next and clear of what else happens on the way; things may be carried for longer. When the
   journey changes, what is held goes on with a carrier. Never with the wounded, to the healers, with the hall threatened,
   on a hunt, a raid or an epic (sights.js mayStop). Kept in g.realm.onway {n, at, last, times, cur, log, reply}; seen by
   view/onwayview.js, said by talklines/onway.js (private: counts only in reports). */
import { hashSeed, rng } from './rng.js';
import { namesInUse } from './names.js';
import { placeById, PLACES } from './world.js';
import { dayNo, NODES } from './realm.js';
import { legAt } from './travel.js';
import { mayStop } from './sights.js';
import { dateOf } from './calendar.js';
import { NAMES } from './roadfolk.js';

const HOUR = 75, DAY = 1800;
/* days between two; how long somebody walks along (hours, least and most); how near a place counts as there (map units);
   how many are remembered; days somebody seen home is about in their town */
export const ONWAY = {apart: 2.4, walk: [1.1, 3.6], near: 14, keep: 8, about: 16, step: .25};
/* k: walk (somebody or some beast goes along), p: who, hold: what a hero carries, alone: nobody hands them over, none:
   nobody waits for them, stays: seen about the town after */
export const KINDS = {
  letter: {hold: 'letter', card: 'Carrying a letter to {to}', told: 'On its way the Company carried a letter to {r}, {at}.', on: 'letter'},
  answer: {hold: 'letter', card: 'Carrying the answer back to {to}', told: 'The Company brought {r}, {at}, the answer to a letter it had carried.', on: 'answer'},
  seed: {hold: 'seed', card: 'Carrying a sack of seed corn to {to}', told: 'The Company left a sack of seed corn with {r}, {at}.', on: 'sack', months: [1, 2, 3, 4]},
  flour: {hold: 'flour', card: 'Carrying a sack of flour to {to}', told: 'The Company left a sack of flour with {r}, {at}.', on: 'sack', months: [5, 6, 7, 8, 9, 10, 11, 12]},
  bees: {hold: 'bees', card: 'Carrying a hive of bees to {to}', told: 'The Company carried a hive of bees to {r}, {at}, and nobody was stung twice.', on: 'hive', months: [2, 3, 4, 5, 6, 7, 8]},
  elder: {walk: true, p: {look: 'tf_elder', sex: 'm'}, card: 'Seeing old {p} home to {to}', told: 'The Company saw old {p} home, {at}.', stays: true},
  dog: {walk: true, p: {look: 'a_dog', beast: true}, card: 'Taking a dog to its new home: {to}', told: 'The Company brought {r}, {at}, a dog.', on: 'dog'},
  hens: {hold: 'hens', card: 'Carrying four hens to {to}', told: 'The Company carried four hens to {r}, {at}. All four arrived.', on: 'hens'},
  lad: {walk: true, p: {look: 'tf_man_c', sex: 'm', small: true}, card: 'Seeing {p} to a new master: {to}', told: 'The Company saw young {p} to a new master, {at}.', stays: true},
  horse: {walk: true, p: {look: 'a_horse_c', beast: true}, card: 'Taking a horse to its buyer: {to}', told: 'The Company brought a horse to {r}, {at}.', on: 'horse'},
  midwife: {walk: true, alone: true, p: {look: 'tf_woman_b', sex: 'f', ahead: true}, card: 'Seeing {p}, the midwife, to {to}', told: 'The Company saw {p}, the midwife, safely to a house {at}.', stays: true},
  scholar: {walk: true, alone: true, none: true, p: {look: 'tf_scholar', sex: 'm', stops: true}, card: 'With {p}, who is measuring the road to {to}', told: '{p} measured the road beside the Company, as far as {to}.', stays: true},
  child: {walk: true, alone: true, p: {look: 'tf_child_a', sex: 'm', small: true}, card: 'Taking little {p} home to {to}', told: 'The Company found little {p} by the road and took him home, {at}.'},
  cradle: {walk: true, alone: true, hold: 'cradle', p: {look: 'tf_woman_b', sex: 'f'}, card: 'Carrying a cradle home for {p}, {to}', told: 'Two of the Company carried a cradle, and who was in it, home for {p}, {at}.', stays: true},
  cook: {walk: true, alone: true, none: true, p: {look: 'tf_woman_c', sex: 'f', shares: true}, card: '{p}, a cook, is with them as far as {to}', told: '{p}, a cook, went with the Company as far as {to}.', stays: true},
};
const NEEDS = Object.keys(KINDS).filter(k => k !== 'answer');
const GIVER = ['tf_woman_a', 'tf_man_b', 'tf_farmer', 'tf_woman_d', 'tf_man_a', 'tf_merchant'], TAKER = [['tf_woman_c', 'f'], ['tf_man_d', 'm'], ['tf_farmer', 'm'], ['tf_woman_d', 'f'], ['tf_man_a', 'm'], ['tf_woman_a', 'f']];

const store = g => g.realm.onway || (g.realm.onway = {n: 0, at: -99, last: {}, times: {}, cur: null, log: [], reply: null});
const pathAt = (p, f) => { const x = Math.max(0, Math.min(1, f))*(p.length - 1), i = Math.min(p.length - 2, Math.floor(x)), k = x - i; return [p[i][0] + (p[i + 1][0] - p[i][0])*k, p[i][1] + (p[i + 1][1] - p[i][1])*k]; };
const ptOf = P => P.x != null ? [P.x, P.y] : NODES[P.node] || null;
/* the lasting place nearest a point on the map, and how far */
function nearest(pt){ let best = null, bd = Infinity; for (const q of PLACES){ const a = !q.dyn && !q.late && q.kind !== 'hall' && ptOf(q); if (!a) continue; const d = Math.hypot(a[0] - pt[0], a[1] - pt[1]); if (d < bd){ bd = d; best = q; } } return best && {id: best.id, name: best.name, d: bd}; }

/* the journey from clock c on, a quarter of an hour at a time, as it is planned: afoot, by day, clear of what happens on
   the way; run: which unbroken stretch of that each moment belongs to */
const halted = T => { const span = Math.max(1, T.end - T.start); return (T.events || []).map(e => ({e, a: e.firedAt != null ? e.firedAt : T.start + e.at*span, h: e.halt || 0, s: e.scene ? e.scene.time || 0 : 0})); };
/* the seconds of walking behind the Company at clock t, halts left out, and what has happened by then */
export function walkedBy(T, t){ const E = halted(T); return {moved: t - T.start - E.reduce((s, e) => s + Math.min(e.h, Math.max(0, t - e.a)), 0), met: new Set(E.filter(e => e.a <= t).map(e => e.e))}; }
function moments(T, c){
  const span = Math.max(1, T.end - T.start), ev = halted(T), halts = ev.reduce((s, e) => s + e.h, 0), M = Math.max(1, span - halts), out = [];
  if (!T.path || T.path.length < 2) return out; let run = 0, was = false;
  for (let t = Math.max(c, T.start) + .3*HOUR; t < T.end - .2*HOUR; t += ONWAY.step*HOUR){
    const L = legAt(T.legs, walkedBy(T, t).moved/M), hr = (t % DAY)/HOUR;
    const ok = L.mode === 'foot' && hr > 6.2 && hr < 20 && !ev.some(e => t > e.a - .5*HOUR && t < e.a + Math.max(e.h, e.s) + .5*HOUR);
    if (ok){ if (!was) run++; out.push({t, run, l: L.l}); } was = ok; }
  for (const m of out) m.near = nearest(pathAt(T.path, m.l)); return out; }
/* where it is handed over: the moment nearest a place, of those far enough on; else a house by the road */
function dropFrom(L, t0, lo, hi, run, not){ let best = null; for (const m of L){ const h = (m.t - t0)/HOUR; if (h < lo || h > hi || run != null && m.run !== run || !m.near) continue; const score = (m.near.id === not ? 400 : 0) + m.near.d + (m.near.d > ONWAY.near ? 100 - h : 0); if (!best || score < best.score) best = {m, score}; } return best && best.m; }
const spot = m => ({place: m.near.id, name: m.near.name, there: m.near.d <= ONWAY.near});

/* what the Company takes up on the journey it has just set out on (called as g.realm.trip is made), or null */
export function planOnWay(g){
  const T = g.realm.trip, S = store(g), c = g.clock || 0, d = c/DAY; pass(g, T);
  if (S.cur || d - S.at < ONWAY.apart || !T || T.phase !== 'out' || T.door || (T.events || []).some(e => e.folk) || !mayStop(g, T.party, {mend: T.mend, carry: T.carry, raid: T.raid, hunt: T.hunt})) return null;
  const L = moments(T, c); if (!L.length) return null; const month = dateOf(dayNo(g)).month + 1;
  const walk = () => { let b = null; for (const a of L){ const e = dropFrom(L, a.t, ONWAY.walk[0], ONWAY.walk[1], a.run, null); if (!e) continue; const s = (e.near.d <= ONWAY.near ? 0 : 50) + (a.t - c)/HOUR; if (!b || s < b.s) b = {a, e, s}; } return b; };
  const thing = () => { const a = L[0], e = dropFrom(L, a.t, 1.6, 90, null, a.near && a.near.id); return e && {a, e}; };
  let k = null, W = null; const R = S.reply;
  if (R && dayNo(g) - R.day >= 3){ const a = L[0], e = a.near && a.near.id === R.from && L.filter(m => m.t > a.t + HOUR && m.near.id === R.to && m.near.d <= ONWAY.near)[0]; if (e){ k = 'answer'; W = {a, e}; } else if (dayNo(g) - R.day > 60) S.reply = null; }
  if (!k){ const by = {true: walk(), false: thing()}, fit = NEEDS.filter(q => by[!!KINDS[q].walk] && (!KINDS[q].months || KINDS[q].months.includes(month))).sort((p, q) => (S.last[p] || 0) - (S.last[q] || 0) || hashSeed('onway', g.realm.seed, p) - hashSeed('onway', g.realm.seed, q)); k = fit[0]; if (!k) return null; W = by[!!KINDS[k].walk]; }
  const Q = KINDS[k], n = S.n + 1, r = rng(hashSeed('onway', g.realm.seed, n, k)), used = new Set([...namesInUse(g)].map(x => String(x).split(' ')[0])), name = sx => { const N = NAMES[sx].filter(x => !used.has(x)), v = r.pick(N.length ? N : NAMES[sx]); used.add(v); return v; }, turn = hashSeed('onwayfolk', g.realm.seed) % 6 + n, gv = GIVER[(turn + 2) % 6], tk = TAKER[turn % 6]      /* (never the same face twice running) */, party = (T.party || []).filter(x => g.heroes[x]); if (!party.length) return null;
  S.cur = {n, k, start: T.start, end: T.end, t1: W.a.t, t2: W.e.t, from: spot(W.a), to: spot(W.e), g: {name: name(gv.includes('woman') ? 'f' : 'm'), look: gv}, r: k === 'answer' && R.who ? R.who : {name: name(tk[1]), look: tk[0]}, p: Q.p ? {name: Q.p.sex ? name(Q.p.sex) : null, look: Q.p.look} : null, hero: party[n % party.length], v: S.times[k] || 0, got: false, done: false};
  return S.cur; }

/* where to, in a sentence: the place, or a farm near it */
const toOf = C => C.to.there ? C.to.name : `a farm near ${C.to.name}`, atOf = C => C.to.there ? `at ${C.to.name}` : `near ${C.to.name}`;
export const onWayFill = (C, s) => s.replace(/\{(\w+)\}/g, (m, q) => q === 'to' ? toOf(C) : q === 'at' ? atOf(C) : q === 'from' ? C.from.name : q === 'town' ? C.to.name : q === 'p' ? (C.p || {}).name || '' : q === 'r' ? C.r.name : q === 'g' ? C.g.name : q === 'h' ? C.hero : m);
/* what goes with the Company on this journey, for the view and the card (null: nothing, or not this journey) */
export function onWay(g){ const C = g && g.realm && g.realm.onway && g.realm.onway.cur, T = C && g.realm.trip; return T && T.phase === 'out' && T.start === C.start ? C : null; }
export function onWayLine(g){ const C = onWay(g); return C && C.got && !C.done ? onWayFill(C, KINDS[C.k].card) : null; }
export const onWayAsk = C => KINDS[C.k];
const say = (g, text) => g.realm.feed.push({day: dayNo(g), text, good: true});
/* the journey is not the one it was taken up on: what is held goes on with somebody else */
function pass(g, T){ const S = g.realm.onway, C = S && S.cur; if (!C || T && T.phase === 'out' && T.start === C.start) return; if (C.got && !C.done) say(g, C.p && C.p.name ? `The Company turned another way, and a carter took ${C.p.name} on to ${toOf(C)}.` : `The Company turned another way, and a carter took the ${KINDS[C.k].on} on to ${toOf(C)}.`); S.cur = null; }
/* the clock has come to it: taken up, handed over (from trip.js tripStep, before anything else of the journey) */
export function onWayTick(g){
  const S = g.realm.onway, C = S && S.cur; if (!C) return; const T = g.realm.trip, now = g.clock || 0; pass(g, T); if (!S.cur || C.done) return; if (!C.got && (T.hunt || T.raid)){ S.cur = null; return; }
  if (T.end !== C.end){ C.end = T.end;      /* (round by another road, or held up) */
    if (!C.got){ S.cur = null; return; } if (C.t2 > now){ const L = moments(T, now), e = dropFrom(L, now, 0, 90, KINDS[C.k].walk && L[0] ? L[0].run : null, null); if (!e){ C.start = -1; pass(g, T); return; } C.t2 = e.t; C.to = spot(e); } }
  if (!C.got && now >= C.t1){ C.got = true; S.n = C.n; S.at = now/DAY; S.last[C.k] = dayNo(g); S.times[C.k] = (S.times[C.k] || 0) + 1; if (C.k === 'answer') S.reply = null; }
  if (C.got && now >= C.t2){ C.done = true; say(g, onWayFill(C, KINDS[C.k].told)); S.log.push({n: C.n, k: C.k, day: dayNo(g), to: C.to.place, p: C.p}); while (S.log.length > ONWAY.keep) S.log.shift();
    if (C.k === 'letter' && C.from.place !== C.to.place) S.reply = {from: C.to.place, to: C.from.place, day: dayNo(g), who: C.g}; } }
/* those the Company saw home of late, about in their town (view/citymap.js, with roadfolk.js folkIn) */
export const seenHome = (g, place) => { const S = g.realm && g.realm.onway, d = dayNo(g); return S ? S.log.filter(q => q.to === place && q.p && q.p.name && KINDS[q.k].stays && d - q.day <= ONWAY.about).slice(-3).map(q => ({id: 'w' + q.n, name: q.p.name, look: q.p.look})) : []; };
export const ONWAY_TIPS = {
  onWay: {title: 'ON THE WAY', what: 'Somebody\'s letter, sack or beast, or somebody going the same road, that the Company sees to its door as it passes.',
    forWhat: 'It pays nothing and costs no time: the Company only takes up what lies on the journey it is already making. Those it sees home may be met by name in their town for a while after.', how: 'It comes by itself, now and then, while the Company travels on foot by day with nobody hurt and the hall not threatened. COMPANY shows it: who hands it over, who walks along, and who is waiting at the other end. If the Company turns another way, a carter takes it on.'}};
