/* How a scene is come into, where the scene itself was settled first (459; the user, 28 Dec: "instances where people walk
   from left to right to start the event, always the same movements in a different skin"). A road fight's staging is part of
   the scene (sim/staging.js); a great beast's hunt, a giant's hall, other guilds' hunts are fought as they are told, by
   their own seed, so nothing in them may move. Every one of them begins with the same walk in from the west and a stand
   before the beast. That walk is what is shown another way here: the scene goes on underneath, step for step as it was
   settled, and while it is still walking in, everyone is drawn where this beginning has them. Each comes to the very spot
   the scene has them on at the moment it gets there, and from then on all of it is the scene's own: who wins, how long it
   takes and every blow are the same by construction. View only; nothing is saved.
     tracks   in file by one of the field's other ways, whoever leads down on a knee at the beast's sign, then on
     parted   in two halves from two sides, meeting at the line
     cover    from cover to cover, low, up on it from behind
     ring     from all round their side of it, closing in
     bait     the quickest run back with it after them, the rest standing ready
     laid     there before it: at rest where they wait, up as it comes in by its own way */
import { ARRIVE, PLACES, arrive } from './arrive.js';
import { newScene, sceneStep } from '../sim/run.js';
import { findPath, lineCells, passable } from '../sim/path.js';
import { hashSeed } from '../sim/rng.js';
import { T } from '../sim/dungeon.js';
import { parseTalk, hash } from '../sim/lifefacts.js'; import { voiceFor } from '../sim/voices.js'; import { fits } from '../sim/wordfit.js'; import ENTER_TALK from '../sim/talklines/enter1.js'; import QUIET_TALK from '../sim/talklines/enter2.js';

export const ENTER = {on: true, far: 17, run: 1.9, beast: 13, gap: .8, room: .7, late: 1.6, close: 1.1};      // far: how far off they are first seen, run: a run against their walk; beast: how far off it comes from; gap: nobody nearer another than this on the way in; room: what two passing make for one another; late: the last of them in this long before the scene goes on (s); close: how long two sides take to close up from where they were drawn up (s)
const HUNT = ['tracks', 'parted', 'cover', 'ring', 'bait', 'laid'];
export const BEGINNINGS = Object.assign({beasthunt: HUNT, beyond_beasthunt: HUNT, longhunt: HUNT, legend: HUNT, giantboss: ['parted', 'cover', 'laid', 'ring', 'tracks'], beyond_beast: ['parted', 'laid', 'bait', 'ring']}, ARRIVE);      // (a bout, a deck, a place come to: view/arrive.js)
const LAST = [], MADE = new Map(), ENT = new WeakMap();      // the last few beginnings shown, and which each scene had, so one watched again begins as it did
const KEPT = ['x', 'y', 'px', 'py', 'facing'];

/* a scene's beginnings in the order to try them: from its own seed, one of the last two shown only when nothing else can be laid on its ground */
export const entrances = o => { const L = BEGINNINGS[o.id] || /^epic:/.test(o.id) && BEGINNINGS['epic:' + o.id.split(':').pop()]; if (!L || (o.id === 'legend' && !(o.foes || []).length)) return []; const was = MADE.get(o.id + '|' + (o.seed >>> 0)); if (was) return [was]; return L.map(k => [k, LAST.lastIndexOf(k), hashSeed('enter', o.seed >>> 0, k)]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(k => k[0]); };
function choose(o){ for (const k of entrances(o)){ const P = planEntrance(o, k) || planEntrance(o, k, true); if (!P) continue; const key = o.id + '|' + (o.seed >>> 0); if (!MADE.has(key)){ MADE.set(key, k); LAST.push(k); if (LAST.length > 2) LAST.shift(); if (MADE.size > 60) MADE.delete(MADE.keys().next().value); } return P; } return null; }

/* a way over open ground as a line with its lengths: straight where nothing stands between, corners taken wide */
const clear = (d, a, b) => lineCells(a[0], a[1], b[0], b[1]).every(c => passable(d, c[0], c[1]));
function wayTo(d, a, b){ const P = findPath(d, a[0], a[1], b[0], b[1]); if (!P) return null; const A = [a, ...P.slice(0, -1), b], Q = [a]; let i = 0;
  while (i < A.length - 1){ let j = A.length - 1; while (j > i + 1 && !clear(d, A[i], A[j])) j--; Q.push(A[j]); i = j; }
  let R = Q; for (let k = 0; k < 2; k++){ const S = [R[0]]; for (let n = 1; n < R.length - 1; n++){ const m = q => [R[n][0] + (q[0] - R[n][0])*.3, R[n][1] + (q[1] - R[n][1])*.3], u = m(R[n - 1]), w = m(R[n + 1]); if (clear(d, u, w)) S.push(u, w); else S.push(R[n]); } S.push(R[R.length - 1]); R = S; }
  return R; }
const lens = R => { const L = [0]; for (let i = 1; i < R.length; i++) L.push(L[i - 1] + Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1])); return L; };
function along(R, L, s){ if (s <= 0) return R[0]; for (let i = 1; i < R.length; i++) if (s <= L[i]){ const k = (s - L[i - 1])/(L[i] - L[i - 1] || 1); return [R[i - 1][0] + (R[i][0] - R[i - 1][0])*k, R[i - 1][1] + (R[i][1] - R[i - 1][1])*k]; } return R[R.length - 1]; }
/* a person's whole way in as stretches one after another: {t0, t1, R, L} walked, {t0, t1, at, pose, face} stood */
function plan(d, stops, v, end, late, first){
  const legs = []; for (let i = 1; i < stops.length; i++){ const R = wayTo(d, stops[i - 1].at, stops[i].at); if (!R) return null; legs.push({R, L: lens(R)}); }
  const len = legs.reduce((a, g) => a + g.L[g.L.length - 1], 0), stood = stops.slice(1).reduce((a, s) => a + (s.wait || 0), 0), pace = i => v*(stops[i + 1].v || 1), need = legs.reduce((a, g, i) => a + g.L[g.L.length - 1]/pace(i), 0) + stood; let slack = end - late - need, wk = 1; if (slack < 0 && stood){ wk = Math.max(0, 1 + slack/stood); slack += stood*(1 - wk); if (wk < .25){ slack += stood*wk; wk = 0; } }      // (short of time: less standing about first)
  const spare = stops.findIndex((s, i) => i && s.slack), more = spare > 0 && slack > 0 ? slack : 0; if (more) slack = 0;      // (time to spare is stood at the stop that asks for it, view/quietroad.js, not before they set out)
  const S = []; if (slack < 0){ let cut = -slack; S.cut = true; for (let i = 0; i < legs.length && cut > 0; i++){ const g = legs[i], G = g.L[g.L.length - 1], q = Math.min(G, cut*pace(i)); g.from = q; cut -= q/pace(i); } slack = 0; }      // (too far for the time there is: seen first that much nearer)
  let t = 0; if (slack > 0 || first){ S.push({t0: 0, t1: slack, at: along(legs[0].R, legs[0].L, legs[0].from || 0), pose: stops[0].pose || 0, face: stops[0].face}); t = slack; }
  legs.forEach((g, i) => { const s0 = g.from || 0, dt = (g.L[g.L.length - 1] - s0)/pace(i); S.push({t0: t, t1: t + dt, R: g.R, L: g.L, s0, v: pace(i)}); t += dt; const w = (stops[i + 1].wait || 0)*wk + (i + 1 === spare ? more : 0); if (w){ S.push({t0: t, t1: t + w, at: stops[i + 1].at, pose: stops[i + 1].pose, face: stops[i + 1].face}); t += w; } });
  S.end = t; S.last = stops[stops.length - 1].at; return S; }
export function whereAt(S, t){ for (const q of S) if (t < q.t1){ if (q.at) return {p: q.at, pose: q.pose, face: q.face}; return {p: along(q.R, q.L, q.s0 + (t - q.t0)*q.v), pose: 0}; } return {p: S.last, pose: t - S.end > .5 ? 'ready' : 0}; }

/* the beginning worked out: the plain scene played to the end of its walk (a few ms), then everyone's way there */
export function groundOf(o, bare){
  const q = newScene(o), S = q.scene; if (!S || q.camp || !S.beats[0] || S.beats[0][0] !== 'walk' || S.open || q.ride) return null;
  const x0 = q.heroes.map(h => [h.x, h.y]); let n = 0; while (S.bi === 0 && !q.result && n++ < 400) sceneStep(q); if (S.bi === 0) return null;
  while (q.tick < 90 && !q.result && S.beats[S.bi] && S.beats[S.bi][0] === 'say' && /^npc/.test(S.beats[S.bi][1]) && n++ < 400) sceneStep(q); if (q.tick < 60) return null;      // (only a step or two to go: they are still coming while the herald calls them or the skipper waves them aboard)
  const d = q.d, sp = d.spots, end = q.t, H = q.heroes, N = H.length, B = q.foes.filter(f => !f.hidden && f.alive), M = B.find(f => f.wb || f.great || f.boss) || B[0]; if (!M && !bare || !N) return null;
  const h01 = k => (hashSeed('enterat', q.seed, k) % 1000)/1000, v = Math.max(1.6, Math.max(...H.map((h, i) => Math.hypot(h.x - x0[i][0], h.y - x0[i][1])))/end), C = [H.reduce((a, h) => a + h.x, 0)/N, H.reduce((a, h) => a + h.y, 0)/N], D = [0, 1].map(k => H.reduce((a, h, i) => a + h[k ? 'y' : 'x'] - x0[i][k], 0)/N), Dl = Math.hypot(...D) || 1, G = M ? [M.x, M.y] : [C[0] + D[0]/Dl*5, C[1] + D[1]/Dl*5];
  const open = new Uint8Array(d.W*d.H), Q = [Math.floor(C[1])*d.W + Math.floor(C[0])]; open[Q[0]] = 1; while (Q.length){ const i = Q.pop(), x = i % d.W; for (const j of [x ? i - 1 : -1, x < d.W - 1 ? i + 1 : -1, i - d.W, i + d.W]) if (j >= 0 && j < open.length && !open[j] && d.tiles[j] === T.FLOOR && !d.block[j]){ open[j] = 1; Q.push(j); } }
  const took = [], free = (p, gap = 1.3) => { let best = null, bd = 1e9; for (let y = Math.max(1, Math.floor(p[1] - 11)); y <= Math.min(d.H - 2, p[1] + 11); y++) for (let x = Math.max(1, Math.floor(p[0] - 11)); x <= Math.min(d.W - 2, p[0] + 11); x++){ if (!open[y*d.W + x]) continue; const c = [x + .5, y + .5], k = Math.hypot(c[0] - p[0], c[1] - p[1]); if (k < bd && !took.some(z => Math.hypot(z[0] - c[0], z[1] - c[1]) < gap)){ bd = k; best = c; } } if (best) took.push(best); return best; };
  // behind a rock, a log, whatever stands within a few steps of there; else the spot itself
  const by = p => { let b = p, m = 4.5; for (let y = Math.max(1, Math.floor(p[1] - 4)); y <= Math.min(d.H - 2, p[1] + 4); y++) for (let x = Math.max(1, Math.floor(p[0] - 4)); x <= Math.min(d.W - 2, p[0] + 4); x++){ if (!open[y*d.W + x]) continue; const k = Math.hypot(x + .5 - p[0], y + .5 - p[1]), ux = Math.sign(Math.round((G[0] - x)/9)), uy = Math.sign(Math.round((G[1] - y)/9)); if (k < m && (ux || uy) && d.block[(y + uy)*d.W + x + ux] && !took.some(z => Math.hypot(z[0] - x - .5, z[1] - y - .5) < 1.3)){ m = k; b = [x + .5, y + .5]; } } return free(b); };
  return {q, d, sp, end, H, N, B, M, C, G, x0, v, h01, open, took, free, by}; }
export function planEntrance(o, kind, other){
  const Y = groundOf(o, PLACES.has(kind)); if (!Y) return null; if (PLACES.has(kind)) return arrive(Y, kind, other, finish); const {H, N, B, M, C, G, v, h01, end, free, by} = Y;
  const a0 = Math.atan2(C[1] - G[1], C[0] - G[0]), from = (a, r, c = C) => [c[0] + Math.cos(a)*r, c[1] + Math.sin(a)*r], home = h => ({at: [h.x, h.y]}), side = (h01(1) < .5) !== !!other ? -1 : 1, W = {}, F = {}, face = G; let eye = null;
  const order = H.slice().sort((a, b) => Math.hypot(a.x - G[0], a.y - G[1]) - Math.hypot(b.x - G[0], b.y - G[1])), beast = (a, r, vv, late, pose, via, wait) => { for (const f of B){ const p = free(from(a, r + (f === M ? 0 : 2), [f.x, f.y]), f === M ? .5 : 1.2); if (p) F[f.id] = {stops: [{at: p, pose, face: C}, {at: via(), pose, wait, face: C}, home(f)], v: vv, late}; } };
  // a phone shows far more up and down than across: of the ways round from lo to hi, one that keeps them on the screen longest (its x is c - r)
  const seen = (b, lo, hi, k) => { let w = b, m = 9; for (let i = 0; i <= 8; i++){ const a = b + lo + (hi - lo)*i/8, q = Math.abs(Math.cos(a) - Math.sin(a)) + h01(k + i)*.35; if (q < m){ m = q; w = a; } } return w; };
  const A = side > 0 ? seen(a0, 1, 1.9, 20) : seen(a0, -1.9, -1, 30);
  if (kind === 'tracks') order.forEach((h, i) => { const s = free(from(A, ENTER.far + i*1.5)), k = i < 1 && free(from(A, 9.5)), l = i && free(from(A, 11 + i*1.1)); W[h.id] = {stops: [{at: s}, i < 1 ? {at: k, pose: 'kneel', wait: 2.6, face} : {at: l, pose: i % 3 === 1 ? 'look' : 0, wait: 2.2 - i*.12, face}, home(h)]}; });
  else if (kind === 'parted') order.forEach((h, i) => { const g = i % 2 ? 1 : -1; W[h.id] = {stops: [{at: free(from(g > 0 ? seen(a0, 1, 1.9, 20) : seen(a0, -1.9, -1, 30), ENTER.far + (i >> 1)*1.5))}, home(h)]}; });
  else if (kind === 'cover') order.forEach((h, i) => { const g = i % 2 ? 1 : -1, w = a0 + g*(.2 + (i >> 1)*.17), free = by; W[h.id] = {stops: [{at: free(from(w, 10.5 + (i >> 1)*1.1)), pose: 'kneel', face}, {at: free(from(w + g*.12, 8)), pose: 'kneel', wait: 1.3 + (i % 3)*.3, face}, {at: free(from(w, 3.6)), pose: 'kneel', wait: 1 + (i % 2)*.4, face}, home(h)]}; });
  else if (kind === 'ring') order.forEach((h, i) => { const w = a0 + ((i + .5)/N - .5)*3.1; W[h.id] = {stops: [{at: free(from(w, 13.5, G))}, {at: free(from(w, 9.5, G)), pose: 'look', wait: 1.2 + (i % 3)*.5, face}, home(h)]}; });
  else if (kind === 'bait' || kind === 'laid'){
    const back = seen(a0 + Math.PI, -1.1, 1.1, 40), turn = side*(.55 + h01(4)*.3), mid = r => free(from(back, r, G), 1), run = kind === 'bait' ? H.slice().sort((a, b) => (a.cls === 'ranger' || a.cls === 'rogue' ? 0 : 1) - (b.cls === 'ranger' || b.cls === 'rogue' ? 0 : 1)).slice(0, N > 6 ? 2 : 1) : [], SEAT = ['sit', 'mend', 'eatsit', 'look', 'sipsit', 'wipe'], O = from(a0, 4.5);
    order.forEach((h, i) => { if (run.includes(h)) W[h.id] = {stops: [{at: free(from(back + turn, ENTER.far - 2 + run.indexOf(h)*1.4, G))}, {at: mid(7.5 - run.indexOf(h)), v: ENTER.run, pose: 'look', wait: .5, face: from(back, 30, G)}, Object.assign(home(h), {v: ENTER.run})], late: end*.5}; else if (kind === 'laid') W[h.id] = {stops: [{at: free(from(a0 + i/N*6.28, 2.4 + (N > 7 ? 1.2 : 0), O)), pose: i ? SEAT[(i + Math.floor(h01(5)*6)) % 6] : 'look', face: i ? O : face}, home(h)], late: end*.45 - i*.2}; else W[h.id] = {stops: [{at: free([h.x + Math.cos(a0)*2, h.y + Math.sin(a0)*2], .9), pose: i % 2 ? 'look' : 0, face}, home(h)], late: end*.5 + 1 - i*.15}; });
    if (kind === 'bait') beast(back + turn, ENTER.beast + 6, v*ENTER.run*.96, .3, 0, () => mid(4), end*.5 - 2.5); else beast(back + turn, ENTER.beast, v*1.05, .5, 0, () => mid(4.5), 9); eye = from(back, 4.5, G); }
  const P = finish(Y, W, F, kind, eye); if (P && kind === 'bait') P.run = Number(Object.keys(W).find(id => W[id].v)) || order.find(h => W[h.id].stops[1] && W[h.id].stops[1].v).id; return P; }
/* everyone's stops made into ways that all end as the scene goes on; null where the ground will not have it */
export function finish(Y, W, F, kind, eye){ const {q, d, end, C, G, v} = Y;
  const P = {end, kind, look: eye ? [(C[0] + eye[0])/2, (C[1] + eye[1])/2] : [C[0] + (G[0] - C[0])*.5, C[1] + (G[1] - C[1])*.5], at: {}}, V = L => { for (const [id, w] of Object.entries(L)){ if (w.stops.some(s => !s.at)) return false; const p = plan(d, w.stops, w.v || v, end, w.late ?? ENTER.late*(.2 + .8*(Number(id) % 5)/4), true); if (!p || Y.whole && p.cut) return false; P.at[id] = p; } return true; };
  if (!V(W) || !V(F)) return null;
  // nobody through anybody: whoever comes too near another on the way goes a little later, then a little earlier
  const ids = Object.keys(W), hits = (id, S) => { let k = 0; for (const j of ids) if (j !== id && P.at[j]) for (let t = 0; t < end; t += .25){ const a = whereAt(S, t).p, b = whereAt(P.at[j], t).p; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < ENTER.gap) k++; } return k; };
  for (const id of ids){ let k = hits(id, P.at[id]); for (const late of [2.4, 1.2, .3, 3.2, .8]){ if (!k) break; const S = plan(d, W[id].stops, W[id].v || v, end, W[id].late ? Math.max(.3, W[id].late + late - 1.6) : late, true), m = S && !(Y.whole && S.cut) ? hits(id, S) : 1e9; if (m < k){ k = m; P.at[id] = S; } } }
  return P; }

/* what they say on the way in (sim/talklines/enter1.js has the format): one conversation a beginning at most, between
   those near one another, never one heard lately; hung over their heads by the view alone, broken off as the scene goes on */
let LIB = null; const HEARD = [];
export const library = () => LIB || (LIB = parseTalk([ENTER_TALK, QUIET_TALK]));
const UNDER = m => m === 'gallery', FROST = new Set(['frostspine', 'rimefields', 'hoarfast', 'fells']), LAND = {snow: (L, m) => !UNDER(m) && L.flora !== 'alpine' && (FROST.has(L.region) || L.terrain === 'peaks' || /lake|icefall/.test(m)), ash: (L, m) => L.region === 'cinder' || m === 'bf_vents', fen: (L, m) => m === 'bf_mere' || m === 'fen', wood: (L, m) => m === 'bf_clearing' || m === 'woods', rain: (L, m) => !UNDER(m) && /rain|drizzle|storm/.test(L.wx || '')};      // (by the ground they stand on: a burnt village in the fen is no fen)
export const TALK_WORDS = [...Object.keys(LAND), 'night', 'many', 'giant'];
export function holds(tok, W, o){ const not = tok[0] === '!', k = not ? tok.slice(1) : tok, m = /^([a-d])\.([ncv])\.(.+)$/.exec(k); let r; if (m){ const h = W[m[1]]; r = !!h && (m[2] === 'n' ? h.name : m[2] === 'c' ? h.cls : voiceFor(h)) === m[3]; } else r = k === 'many' ? o.party.length > 6 : k === 'giant' ? o.id === 'giantboss' : k === 'night' ? !!o.night : o.id !== 'giantboss' && !!(LAND[k] && LAND[k](o.land || {}, o.map)); return r !== not; }
export function pickTalk(run, o, P){ if (P.say === null) return null; const L = library().find(q => q.id === (P.say || P.kind)); if (!L) return null; const at = id => whereAt(P.at[id], (P.sayAt || 1.2) + 1.3).p, H = run.heroes.filter(h => h.alive && P.at[h.id]), D = P.run && H.find(h => h.id === P.run), S = H.filter(h => h !== D), R = [];
  for (const a of S) for (const b of S){ if (a === b) continue; const p = at(a.id), q = at(b.id); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 6) continue; const W = {a, b, d: D};
    for (const l of L.lines){ const key = hash(l.turns.map(t => t[1]).join('/')); if (!HEARD.includes(key) && l.cond.every(c => holds(c, W, o)) && l.turns.every(t => t[1] === '...' || fits(t[1], W[t[0]]))) R.push([hashSeed('entersay', run.seed, key, a.id, b.id) % 1000 - l.cond.length*110, l, W, key]); } }
  if (!R.length) return null; R.sort((x, y) => x[0] - y[0]); const [, l, W, key] = R[0]; HEARD.push(key); if (HEARD.length > 60) HEARD.shift();
  let t = P.sayAt || 1.2; return l.turns.map(q => { const s = q[1] === '...' ? 1.3 : 1.1 + q[1].length*.045, u = {t, s, id: W[q[0]].id, text: q[1]}; t += s; return u; }); }
function speak(run, E){ const q = E.say && E.say[0]; if (!q || run.t < q.t) return; E.say.shift(); if (run.t + q.s*.7 > E.P.end){ E.say = null; return; } if (run.bubbles.some(b => b.id === q.id)){ E.say = null; return; } run.bubbles.push({id: q.id, text: q.text, t: q.s + .3}); }

/* a scene just begun: its beginning laid over it, if it has one. Before each step of the scene everyone is put back where
   the scene has them (unmask), and after it drawn where the beginning does (mask) */
export function enter(run, o){ if (!ENTER.on || !run || !run.scene || o.stage) return run; let P = null; try { P = choose(o); } catch (e){ try { console.error('entrance', e); } catch (_) {} }      /* (it is only how the scene looks: on a fault it begins as it always did) */
  if (P) layOver(run, o, P); return run; }
/* a beginning laid over a scene that is about to start (also for the quiet moments of the road, view/quietroad.js) */
export function layOver(run, o, P){ const E = {P, real: null, shown: {}, off: {}, say: null}; ENT.set(run, E); try { E.say = pickTalk(run, o, P); } catch (e){ try { console.error('entrance talk', e); } catch (_) {} } mask(run); }
export const entering = run => { const E = ENT.get(run); return E ? E.P.kind : null; };
/* where to look while they come in */
export const lookOf = run => { const E = ENT.get(run); return E && run.t < E.P.end ? E.P.look : null; };
export function unmask(run){ const E = ENT.get(run); if (!E || !E.real) return; for (const [e, r] of E.real){ for (const k of KEPT) e[k] = r[k]; if (e.anim) e.anim.work = r.work; } E.real = null; }
export function mask(run){ const E = ENT.get(run); if (!E) return; if (run.result || run.t >= E.P.end && !E.P.room){ ENT.delete(run); return; } if (run.t >= E.P.end) return drawnUp(run, E); E.real = []; const all = [...run.heroes, ...run.foes].filter(e => E.P.at[e.id] && e.alive), ease = Math.min(1, (E.P.end - run.t)/.8), O = E.off;
  const at = all.map(e => whereAt(E.P.at[e.id], run.t)); all.forEach((e, i) => { const o = O[e.id] || (O[e.id] = [0, 0]); o[0] *= .94; o[1] *= .94; for (let j = 0; j < i; j++){ const q = O[all[j].id], dx = at[i].p[0] + o[0] - at[j].p[0] - q[0], dy = at[i].p[1] + o[1] - at[j].p[1] - q[1], g = Math.hypot(dx, dy); if (g < ENTER.room){ const k = Math.min(.05, (ENTER.room - g)/2), ux = g > .01 ? dx/g : 1, uy = g > .01 ? dy/g : 0; o[0] += ux*k; o[1] += uy*k; q[0] -= ux*k; q[1] -= uy*k; } } });      // (room made for one another as they pass)
  for (let n = 0; n < all.length; n++){ const e = all[n], w = at[n], r = {work: e.anim && e.anim.work}; for (const k of KEPT) r[k] = e[k]; E.real.push([e, r]);
    const o = O[e.id], p = [w.p[0] + o[0]*ease, w.p[1] + o[1]*ease], at1 = passable(run.d, Math.floor(p[0]), Math.floor(p[1])) ? p : w.p, z = E.shown[e.id] || at1, dx = at1[0] - z[0], dy = at1[1] - z[1]; e.px = z[0]; e.py = z[1]; e.x = at1[0]; e.y = at1[1]; E.shown[e.id] = at1;
    if (Math.abs(dx - dy) > .004) e.facing = dx - dy > 0 ? 1 : -1; else if (w.face) e.facing = w.face[0] - e.x - (w.face[1] - e.y) >= 0 ? 1 : -1; else if (E.f && E.f[e.id]) e.facing = E.f[e.id]; (E.f || (E.f = {}))[e.id] = e.facing;
    if (e.anim) e.anim.work = w.pose === 'ready' ? 0 : w.pose || 0; } }
/* two sides drawn up for a bout stand a name's width apart until it begins, then close to where the scene has them as they go in */
function drawnUp(run, E){ const b = run.scene.beats[run.scene.bi]; if (E.go == null && !(b && /^(say|npc|wait)$/.test(b[0]))) E.go = run.t; const k = E.go == null ? 1 : 1 - (run.t - E.go)/ENTER.close; if (k <= 0){ ENT.delete(run); return; } E.real = [];
  for (const e of [...run.heroes, ...run.foes]){ const q = E.P.room[e.id]; if (!q || !e.alive) continue; const r = {work: e.anim && e.anim.work}, z = E.shown[e.id] || [e.x, e.y], p = [e.x + q[0]*k, e.y + q[1]*k], at = passable(run.d, Math.floor(p[0]), Math.floor(p[1])) ? p : [e.x, e.y]; for (const j of KEPT) r[j] = e[j]; E.real.push([e, r]); e.px = z[0]; e.py = z[1]; e.x = at[0]; e.y = at[1]; E.shown[e.id] = at; } }
/* one step of a watched scene */
export function stepShown(run){ if (!ENT.has(run)) return sceneStep(run); unmask(run); sceneStep(run); mask(run); const E = ENT.get(run); if (E) speak(run, E); }
