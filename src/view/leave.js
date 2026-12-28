/* Leaving together (iq-m5-194, the user, 8 Nov: "when heroes leave locations they should gather then walk out the entrance
   not just disappear suddenly from the map"). When a group the player can see leaves a place (the Company, a rival
   guild's party, heroes setting out from the Guild Quarter), its members are not taken off the map at once: each breaks
   off what it was doing (up from a seat, down from the inn's rooms, out of a building), walks to a gathering place by
   the way out (open ground near the gate, clear of furniture, found once by gatherAt), waits there till all are
   gathered, then they walk out through the entrance together in their marching order (the front first, the wounded
   helped along in the middle at their pace, the ranged at the back) and are gone only once through it. Arrivals match:
   in by the same entrance, a moment gathered, then about their business.

   A cosmetic tail only: the sim already has them on the road (sim/trip.js); nothing here reads or changes the guild's
   state. It plays only while the place is being looked at (a map drawn within LEAVE.seen seconds); a place not looked
   at, or built after they left, drops them as before. LEAVE.cap bounds it, so the scene never lags far behind the sim
   (at the town's pace a game hour is fifty seconds of play; the tail is at most LEAVE.cap of those).

   A map hands an adapter A: {d (the grid), gate [x, y] (the entrance), inward [x, y] (towards the place's heart), from [a, b] (steps in from the gate, else LEAVE.from), has(w) (still on the map), remove(w), prep(w) (break off what
   they are doing), inView(x, y) (on screen; off it a walker is simply where it is going, as the town's own rule), speed}.
   The map calls leaveTick(map, A, dt) once a tick and skips its own steps for walkers with w.leave.

   A.road (a guild's hall, view/hallmap.js; Alastair, 27 Dec: "walk all the way from the end. not just appear near the
   gates"): the whole road from its far end to the gate, running on past the map's foot, always out of the picture before
   it ends. A group with it is somewhere on that road from the first: just out of the picture as it starts up it, and one
   going walks on down it till nothing of the way left is in the picture. Nobody first shows, fades or is put anywhere in
   sight, no cap cuts the walk and nobody runs it. */
import { leaveLine } from '../sim/talkbank.js';
import { findPath } from '../sim/path.js';
const WAY = {ground: true, cap: 16000};      /* (the lanes and the road before the grass: sim/path.js GROUND) */
import { T } from '../sim/dungeon.js';
import { turnTo } from './steady.js';
import { isFront, isTank, isHealer, isRanged } from '../sim/classes.js';

export const LEAVE = {
  on: true,
  seen: 1.5,        // s: a map drawn within this long is being looked at
  near: 1.15,       // a member within this of its place is gathered
  hold: [1.1, 1.9], // s the group stands gathered before setting out
  arriveHold: [1.2, 2.2],
  gap: .65,         // s between each setting out in file
  stuck: 3,         // s a walker on its way to its place may make no headway (pushed back by someone standing there) before it stops where it is, if near (iq-m5-273)
  stuckNear: 2.6,   // tiles: near enough to stand with the group where it is
  hurry: 45,        // s: past this the last ones hurry along (a run)
  cap: 90,          // s: the whole tail never longer (at the town's pace under two game hours)
  walk: 1.35, run: 2.4, hurt: .8,      // tiles a second (the wounded helped along: the group keeps to their pace)
  from: [3, 9],     // the gathering place: this many steps in from the gate
  past: 4,          // steps on down the road beyond the gate, fading out as they go
  wait: 3,          // s the gathered stand with nobody more coming up before they set out and the stragglers follow on (iq-m5-336g, the user: a group stood at the Quarter's gate "for ages"; halved 11 Dec, the user: heroes "still stand around when arriving or departing without moving on")
  waitMax: 8,       // s at most from the first of them gathered, however many are still coming (was 15)
  file: 8,          // s at most for the whole file to set out, however many there are (each gap shortened to fit, never under gapMin)
  gapMin: .3,
  // coming home in numbers (iq-m5-410, the owner, 15 Dec: "everyone crowding then slowly moving off but a team(s) still
  // stand around waiting"): each squad comes in as its own group, one after another, to its own places a little further in
  // than the leavers' (inFrom), fading in on the road just outside; never more than arriveCap seconds standing about
  inFrom: [6, 12],
  groupGap: 2.2,    // s between one squad's first through the gate and the next's
  groupGapMax: 14,  // s at most for every group to start in, however many come home at once
  arriveCap: 24,    // s: a group coming in is about its business by then, whoever is where (never taken off and sent round again)
  fadeIn: .7,       // s from the road outside to full sight
  // the road outside (15 Dec, the owner: "everyone just appears right in front of the gate, not walking in from outside"):
  // arrivals come up the road from the grounds' edge (or from off the screen) to the gate and in; leavers go on down it
  // till they are off the screen or at the edge, fading only there. The road: the walkable ground outside the gate (away
  // from the place's heart), the furthest point out within outSteps, a way (a lane, a road, a paved walk) before grass
  outSteps: 34,     // steps out from the gate at most
  outMin: 7,        // fewer than this outside (a camp's edge, a town gate at the map's rim): a few steps past the gate, as before
  outS: 20,         // s at most walking the road outside, at the group's pace (the far end cut off, never the gate end)
  outFade: 2.5,     // tiles before the road's end a leaver still in sight fades out
  column: 1,        // tiles between ranks walking up the road (two abreast where the road takes two), so a squad never jams
  lane: .55,        // tiles either side of the road's middle for the two abreast
  squadSpace: 2.5,  // tiles of road between one squad's last rank and the next squad's first
  outLeave: 6,      // s at most a leaver walks on down the road before fading (the whole tail stays inside cap)
  whole: 180,       // s past cap a group on a whole road (A.road) may still be walking out of the picture
  unseen: 6,        // tiles before the gate they start when none of a whole road is in the picture
};
/* what the card says (main.js townDoing, hallDoing; view/campmap.js) */
export const LEAVE_WORDS = {
  break: 'Leaving what they were doing to meet the others',
  gather: 'Gathering by the way out',
  wait: 'Waiting by the way out for the others',
  out: 'Setting out',
  helped: 'Setting out, helped along by the others',
  arrive: 'Home, coming in through the gate',
  road: 'Home, coming up the road to the gate',
  letgo: 'Leaving the guild for good',
};
/* the policing's eyes (tools/police/leave200.mjs): every walker taken off, with where and whether it could be seen */
export const LEAVE_LOG = {on: false, gone: [], groups: []};

const free = (d, x, y) => x >= 0 && y >= 0 && x < d.W && y < d.H && d.tiles[y*d.W + x] === T.FLOOR && !(d.block && d.block[y*d.W + x]);
const openAt = (d, x, y) => { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (free(d, x + dx, y + dy)) n++; return n; };

/* the gathering place by an entrance: open ground (a cell with all eight round it free) LEAVE.from steps in from the gate
   along the ground people walk, the most open nearest the middle of that band; and a place for each of n members round
   it (free cells nearest it, never the same twice). Cached on the grid by the gate */
export function gatherAt(d, gate, n, key, inward, from){
  const F = from || LEAVE.from;
  const K = '_gather' + (key || '') + Math.floor(gate[0]) + ',' + Math.floor(gate[1]); let G = d[K];
  if (!G){ const W = d.W, N = W*d.H, dist = new Int16Array(N).fill(-1), q = []; let gx = Math.floor(gate[0]), gy = Math.floor(gate[1]);
    if (!free(d, gx, gy)){ let best = null; for (let r = 1; r < 5 && !best; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!best && free(d, gx + dx, gy + dy)) best = [gx + dx, gy + dy]; if (best) [gx, gy] = best; }
    if (free(d, gx, gy)){ dist[gy*W + gx] = 0; q.push(gy*W + gx); }
    for (let k = 0; k < q.length; k++){ const i = q[k], x = i % W, y = (i / W) | 0; if (dist[i] >= F[1] + 4) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (!free(d, nx, ny)) continue; const j = ny*W + nx; if (dist[j] >= 0) continue; dist[j] = dist[i] + 1; q.push(j); } }
    let best = null, bs = -1e9; const mid = (F[0] + F[1])/2;
    for (const i of q){ const s0 = dist[i]; if (s0 < F[0] || s0 > F[1]) continue; const x = i % W, y = (i / W) | 0, o = openAt(d, x, y);
      let ring = 0; for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 1], [-2, -1], [1, 2], [-1, -2]]) if (free(d, x + dx, y + dy)) ring++;
      if (inward && Math.hypot(x + .5 - inward[0], y + .5 - inward[1]) > Math.hypot(gx + .5 - inward[0], gy + .5 - inward[1]) - 1.5) continue;      // (inside the gate, never on the road beyond it)
      const s = o*3 + ring - Math.abs(s0 - mid)*.8; if (s > bs){ bs = s; best = i; } }
    if (best == null) best = q.length ? q[Math.min(q.length - 1, 4)] : gy*W + gx;
    const at = [best % W + .5, ((best / W) | 0) + .5];
    // the places round it, nearest first (out to two steps, then whatever is near)
    const S = []; for (let r = 0, big = n > 30; r <= (big ? 8 : 5) && S.length < (big ? Math.min(140, Math.ceil(n*1.6)) : 40); r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = Math.floor(at[0]) + dx, y = Math.floor(at[1]) + dy; if (free(d, x, y)) S.push([x + .5, y + .5]); }
    S.sort((a, b) => Math.hypot(a[0] - at[0], a[1] - at[1]) - Math.hypot(b[0] - at[0], b[1] - at[1]));
    G = d[K] = {at, slots: S.length ? S : [at], gate: [gx + .5, gy + .5], steps: dist[best]}; }
  return G;
}

/* the marching order: the front first, then the rest, the healers and the wounded in the middle, the ranged at the back */
function rankOf(w){ if (w.animal) return 4; if (w.hurt) return 2.5; const c = w.cls; if (!c) return 1; if (isTank(c)) return 0; if (isFront(c)) return .5; if (isRanged(c)) return 3; if (isHealer(c)) return 2; return 1; }
export function marchOrder(ws){ return ws.slice().sort((a, b) => rankOf(a) - rankOf(b) || String(a.name || a.id).localeCompare(String(b.name || b.id))); }

/* is any of a way in the picture? */
const sees = (P, inView) => { if (!P || !P.length) return false; for (let i = 0; i < P.length; i += 2) if (inView(P[i][0], P[i][1])) return true; const e = P[P.length - 1]; return inView(e[0], e[1]); };

/* a map's adapter's looked-at test: drawn within LEAVE.seen */
export const looking = map => !!(map && map.seenT && (typeof performance !== 'undefined' ? performance.now() : Date.now()) - map.seenT < LEAVE.seen*1000);

/* the group ws (walkers on the map) leaves: true when it will be played, false when the map should drop them now */
export function beginLeave(map, A, ws, o){
  o = o || {}; ws = ws.filter(Boolean); if (!ws.length) return true;
  if (!LEAVE.on || !looking(map)) return false;
  const list = map._leave || (map._leave = []);
  const order = marchOrder(ws), G = gatherAt(A.d, A.gate, order.length, A.key, A.inward, A.from), grp = {kind: 'leave', id: o.id || 'g' + list.length, who: o.who || '', words: o.words || null, members: order, t: 0, phase: 'gather', G, holdFor: LEAVE.hold[0] + Math.random()*(LEAVE.hold[1] - LEAVE.hold[0]) + Math.max(0, o.delay || 0), pace: Math.min(...order.map(w => w.hurt ? LEAVE.hurt : LEAVE.walk))};
  // the places: the first of the file nearest the gate, never one another group gathering there now holds (iq-m5-336g:
  // the Company and the guild's other heroes leaving the Quarter at once were sent to the same cells and shoved each
  // other off them)
  const held = new Set(); for (const q of list) if (q.G === G && (q.phase === 'gather' || q.phase === 'in')) for (const m of q.members) if (m.leave && m.leave.slot) held.add(m.leave.slot[0] + ',' + m.leave.slot[1]);
  const all = G.slots.slice().sort((a, b) => Math.hypot(a[0] - G.gate[0], a[1] - G.gate[1]) - Math.hypot(b[0] - G.gate[0], b[1] - G.gate[1])), open = all.filter(s => !held.has(s[0] + ',' + s[1])), slots = open.length >= order.length ? open : all;
  order.forEach((w, k) => { const prev = w.leave; if (prev && prev.grp && prev.grp !== grp) drop(prev.grp, w);
    try { A.prep && A.prep(w); } catch (e) {}
    w.leave = {grp, k, slot: slots[k % slots.length], state: 'go', words: LEAVE_WORDS.break}; w.path = null; w.wait = 0; w.task = null; w.next = null; w.dance = 0; if (w.anim){ w.anim.work = null; w.anim.atk = 0; } });
  if (A.road) for (const w of order) if (w.y > A.gate[1] + 1){ const L = w.leave; L.state = 'road'; L.words = LEAVE_WORDS.out; w.path = A.road.filter(q => q[1] > w.y).reverse(); }      // (still coming up the road: they turn back down it)
  grp.pace = Math.min(...order.map(w => w.hurt ? LEAVE.hurt : LEAVE.walk));      // (after breaking off: a carried hero is on their feet now, helped along)
  if (A.own){ grp.A = A; G.road = G.beyond = null; }      /* (a way out that is not the place's gate, view/footlife.js: gone at its end, no road beyond) */
  if (!list.length) map._leaveAt = 0;      /* (nobody was on the way: the last tick's time is an older group's, and the next to go would read as unseen and vanish) */
  list.push(grp); if (LEAVE_LOG.on) LEAVE_LOG.groups.push({id: grp.id, who: grp.who, n: order.length, kind: 'leave', gatheredAt: null, outAt: null});
  if (order.length > 1) talk(A, grp, 'gather', order[0]);
  return true;
}
/* a group comes in by the entrance (the members just made at the gate): in, a moment gathered, then their own way.
   o.delay: seconds before its first comes through (the squads coming home at once, one after another: LEAVE.groupGap);
   its places are a little further in than the leavers' (LEAVE.inFrom) and never those another group stands on.
   o.keep: they are out on the road already (wanted back on their way out): up it again from where they are */
export function beginArrive(map, A, ws, o){
  o = o || {}; ws = ws.filter(Boolean); if (!LEAVE.on || !ws.length || !looking(map)) return false;      /* (one alone walks in up the road too, 15 Dec) */
  const list = map._leave || (map._leave = []), order = marchOrder(ws), G = gatherAt(A.d, A.gate, order.length, (A.key || '') + 'in', A.inward, LEAVE.inFrom);
  const grp = {kind: 'arrive', id: o.id || 'a' + list.length, who: o.who || '', words: o.words || null, members: order, t: 0, phase: 'in', G, holdFor: LEAVE.arriveHold[0] + Math.random()*(LEAVE.arriveHold[1] - LEAVE.arriveHold[0]), pace: Math.min(...order.map(w => w.hurt ? LEAVE.hurt : LEAVE.walk))};
  const held = new Set(); for (const q of list) if (q.G === G && q.phase === 'in') for (const m of q.members) if (m.leave && m.leave.slot) held.add(m.leave.slot[0] + ',' + m.leave.slot[1]);
  const all = G.slots.slice().sort((a, b) => Math.hypot(a[0] - G.gate[0], a[1] - G.gate[1]) - Math.hypot(b[0] - G.gate[0], b[1] - G.gate[1])), open = all.filter(q => !held.has(q[0] + ',' + q[1])), slots = open.length >= order.length ? open : all;
  const gap = Math.max(LEAVE.gapMin, Math.min(LEAVE.gap, LEAVE.file/Math.max(1, order.length))), inView = A.inView || (() => true), d0 = Math.max(0, o.delay || 0);
  if (A.road) return wholeIn(map, A, grp, slots, inView, d0, o.keep);
  let R = roadIn(A, G, grp.pace); if (R){ const k = R.findIndex(q => inView(q[0], q[1])); if (k > 1) R = R.slice(k - 1); if (R.length < 2) R = null; }      // (the stretch out of sight is not walked: they come into sight on it)
  const B = R ? null : beyond(A, G), from = R ? R[0] : B || G.gate;
  if (R){      // up the road two abreast in ranks LEAVE.column apart: the first squad home already on the road, the next after the last's tail at LEAVE.squadSpace (one procession, never a crowd on one spot, 15 Dec)
    const sp = LEAVE.column, pace = grp.pace, rows = Math.ceil(order.length/2), prev = list.filter(q => q.kind === 'arrive' && q.road && q.G === G && q.phase === 'in'), free = prev.length ? Math.max(...prev.map(q => q.roadFree - q.t)) : null;
    const lead = free == null ? Math.max(0, Math.min(wayLen(R) - 1.5, (rows - 1)*sp)) : 0, d = free == null ? d0 : Math.max(d0, free + LEAVE.squadSpace/pace);
    let tail = 0;
    order.forEach((w, k) => { const r = (k/2) | 0, pos = lead - r*sp, at = d + Math.max(0, -pos)/pace, P = along(A.d, R, Math.max(0, pos), order.length > 1 ? (k % 2 ? 1 : -1)*LEAVE.lane : 0); tail = Math.max(tail, at);
      w.x = w.px = P[0][0]; w.y = w.py = P[0][1]; w.fadeK = 0; w.leave = {grp, k, slot: slots[k % slots.length], state: 'wait', words: LEAVE_WORDS.road, at, road: P.slice(1)}; w.path = null; w.wait = 0; });
    grp.road = R; grp.roadFree = tail + sp/pace; grp.capT = LEAVE.arriveCap + LEAVE.outS + tail;
  } else {
    grp.capT = LEAVE.arriveCap + d0 + order.length*gap;
    order.forEach((w, k) => { w.x = w.px = from[0]; w.y = w.py = from[1]; w.fadeK = 0; w.leave = {grp, k, slot: slots[k % slots.length], state: 'wait', words: LEAVE_WORDS.arrive, at: d0 + k*gap}; w.path = null; w.wait = 0; }); }
  if (!list.length) map._leaveAt = 0;
  list.push(grp); return true;
}
/* a group on its way up the whole road (A.road), two abreast: its first just out of the picture, or behind the last of those
   already coming, the rest in their ranks behind on the road itself */
function wholeIn(map, A, grp, slots, inView, d0, keep){
  const list = map._leave, R = A.road, L = wayLen(R), order = grp.members, k = R.findIndex(q => inView(q[0], q[1])), pace = grp.pace;
  let s0 = (k < 0 ? L - LEAVE.unseen : wayLen(R.slice(0, Math.max(1, k)))) - d0*pace, low = L;
  for (const q of list) if (q.kind === 'arrive' && q.whole) for (const w of q.members) if (w.leave && w.leave.to) s0 = Math.min(s0, L - toGate(w) - LEAVE.squadSpace);
  order.forEach((w, i) => { const lane = order.length > 1 ? (i % 2 ? 1 : -1)*LEAVE.lane : 0, pos = keep ? L - R.reduce((b, q, n) => { const e = Math.hypot(q[0] - w.x, q[1] - w.y); return e < b.e ? {e, l: wayLen(R.slice(n))} : b; }, {e: 1e9, l: 0}).l : s0 - ((i/2) | 0)*LEAVE.column, P = along(A.d, R, Math.max(0, pos), lane);
    if (!keep){ w.x = w.px = P[0][0]; w.y = w.py = P[0][1]; } low = Math.min(low, pos);
    w.fadeK = null; w.leave = {grp, k: i, slot: slots[i % slots.length], state: 'wait', words: LEAVE_WORDS.road, at: Math.max(0, -pos)/pace, road: P.slice(1), to: G0(grp)}; w.path = null; w.wait = 0; });
  grp.whole = grp.road = R; grp.d = A.d; grp.capT = LEAVE.arriveCap + (L - low)/pace;
  if (!list.length) map._leaveAt = 0;
  list.push(grp); return true; }
/* how much of the road one coming up it still has to walk, as far as the gate */
const toGate = w => { const g = w.leave.to; return w.y > g[1] ? Math.hypot(w.x - g[0], w.y - g[1]) : 0; };
/* the squads coming home at once, each its own group (keyOf(w): the squad's or the Company's name), one after another */
export function arriveGroups(map, A, ws, keyOf, o){
  const by = new Map(); for (const w of ws){ const k = keyOf(w) || ''; if (!by.has(k)) by.set(k, []); by.get(k).push(w); }
  const G = [...by.values()], gap = Math.min(LEAVE.groupGap, LEAVE.groupGapMax/Math.max(1, G.length - 1)), out = [];
  G.forEach((g, i) => { if (!beginArrive(map, A, g, Object.assign({}, o, {id: (o && o.id || 'in') + ':' + i, delay: i*gap}))) out.push(...g); });
  return out;      // (those not played: a lone hero, or the place not looked at; they simply walk in as before)
}
/* how many are on the grounds still on their way out (the hall's count: HUD's "N setting out", iq-m5-410) */
export const settingOut = map => ((map && map._leave) || []).reduce((n, q) => n + (q.kind === 'leave' ? q.members.filter(w => !w.staff && !w.animal).length : 0), 0);
/* someone of a leaving group wanted back (the Company turned back for them, or is staying after all): theirs again */
export function cancelLeave(map, w){ const L = w && w.leave; if (!L) return; drop(L.grp, w); w.leave = null; w.path = null; w.wait = 0; w.doing = null; }
function drop(grp, w){ const i = grp.members.indexOf(w); if (i >= 0) grp.members.splice(i, 1); }

/* the words for the card: null when the walker is not leaving or coming in */
export function leaveWords(w){ const L = w && w.leave; return L ? (L.grp && L.grp.who === 'letgo' ? LEAVE_WORDS.letgo : L.grp && L.grp.words || L.words) : null; }      /* (a hero let go, iq-m5-280) */

/* off the screen a walker is simply where it is going (the town's own rule): it is put on its path just short of where
   the path comes into view, and walks from there */
function skipAhead(w, inView){ const P = w.path; if (!P || !P.length) return; let k = P.findIndex(p => inView(p[0], p[1])); if (k < 0) k = P.length - 1; else k = Math.max(0, k - 1);
  const q = P[k]; w.x = w.px = q[0]; w.y = w.py = q[1]; P.splice(0, k + 1); }
/* a few steps on past the gate, away from the place's heart, on ground that can be walked (null when there is none) */
function beyond(A, G){ if (G.beyond !== undefined) return G.beyond; G.beyond = null; const inw = A.inward; if (!inw) return null;
  const ux = G.gate[0] - inw[0], uy = G.gate[1] - inw[1], l = Math.hypot(ux, uy) || 1;
  for (const k of [LEAVE.past, LEAVE.past - 1, LEAVE.past - 2]){ if (k < 1.5) break; const x = G.gate[0] + ux/l*k, y = G.gate[1] + uy/l*k, p = findPath(A.d, G.gate[0], G.gate[1], x, y); if (p && p.length && p.length <= k*2 && free(A.d, Math.floor(x), Math.floor(y))){ G.beyond = [Math.floor(x) + .5, Math.floor(y) + .5]; break; } }
  return G.beyond; }
/* the road outside the gate (15 Dec): from the gate out along the walkable ground away from the place's heart to the
   furthest point within LEAVE.outSteps, a way before grass and the further the better, and the way walked between them
   (the grass costed, so it keeps to the road); null when there is too little outside (LEAVE.outMin). Cached with G */
const GRASS = 4;
function roadOut(A, G){ if (A.road) return A.road; if (G.road !== undefined) return G.road; G.road = null; const d = A.d, inw = A.inward; if (!inw) return null;
  const W = d.W, N = W*d.H, dist = new Int16Array(N).fill(-1), q = [], gx = Math.floor(G.gate[0]), gy = Math.floor(G.gate[1]), g0 = Math.hypot(gx + .5 - inw[0], gy + .5 - inw[1]);
  if (!free(d, gx, gy)) return null; dist[gy*W + gx] = 0; q.push(gy*W + gx);
  for (let k = 0; k < q.length; k++){ const i = q[k], x = i % W, y = (i / W) | 0; if (dist[i] >= LEAVE.outSteps) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = x + dx, ny = y + dy; if (!free(d, nx, ny)) continue; const j = ny*W + nx; if (dist[j] >= 0) continue;
      if (Math.hypot(nx + .5 - inw[0], ny + .5 - inw[1]) < g0 - .5) continue;      // (outside: never back in past the gate)
      dist[j] = dist[i] + 1; q.push(j); } }
  let best = -1, bs = -1e9; for (const i of q){ const s0 = dist[i]; if (s0 < LEAVE.outMin) continue; const x = i % W, y = (i / W) | 0, way = !d.fk || d.fk[i] !== GRASS;
    const s = s0 + (way ? 8 : 0) + Math.hypot(x + .5 - inw[0], y + .5 - inw[1])*.25; if (s > bs){ bs = s; best = i; } }
  if (best < 0) return null; const P = findPath(d, best % W + .5, ((best / W) | 0) + .5, G.gate[0], G.gate[1], WAY); if (!P || P.length < LEAVE.outMin) return null;
  P.unshift([best % W + .5, ((best / W) | 0) + .5]); P[P.length - 1] = G.gate.slice(); return (G.road = P); }
const wayLen = P => { let n = 0; for (let i = 1; i < P.length; i++) n += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return n; };
/* the road from distance pos along R on (its first point where to stand), each point stepped sideways by lane (to the
   right of the way in, negative the left) where that ground is free, else on the road's own line */
function along(d, R, pos, lane){ let k = 0, x = R[0][0], y = R[0][1];
  while (k < R.length - 1){ const a = R[k], b = R[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (pos <= l){ const f = l ? pos/l : 0; x = a[0] + (b[0] - a[0])*f; y = a[1] + (b[1] - a[1])*f; break; } pos -= l; k++; x = b[0]; y = b[1]; }
  const pts = [[x, y]].concat(R.slice(k + 1).map(q => q.slice()));
  if (lane) for (let i = 0; i < pts.length - 1; i++){ const a = pts[i], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1])/l*lane, ny = (b[0] - a[0])/l*lane, X = a[0] + nx, Y = a[1] + ny;
    if (free(d, Math.floor(X), Math.floor(Y)) || Y >= d.H){ a[0] = X; a[1] = Y; } }
  return pts; }
/* the road in for a group walking at pace: its far end cut so the walk takes at most LEAVE.outS (from the edge to the gate) */
function roadIn(A, G, pace, secs){ const P = roadOut(A, G); if (!P || A.road) return P; const max = (secs || LEAVE.outS)*pace; let k = 0; while (k < P.length - 2 && wayLen(P.slice(k)) > max) k++; const R = P.slice(k); return R.length >= 2 ? R : null; }
/* still being brought out by the map (getting up from a seat is a glide the map plays) */
const busy = (A, w) => A.busy ? A.busy(w) : !!w.glide;
function pathTo(A, w, x, y){ const p = findPath(A.d, w.x, w.y, x, y, WAY); if (p && p.length){ p[p.length - 1] = [x, y]; return p; }
  if (Math.hypot(w.x - x, w.y - y) < 1.5) return [[x, y]]; return null; }      /* (no way there: null, never a straight line through the walls, iq-m5-336g) */
/* one step along the walker's path at the given speed; true when at its end */
function stepAlong(w, sp, dt){
  if (!w.path || !w.path.length) return true; let left = sp*dt;
  while (left > 0 && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy);
    if (dist <= left){ w.x = tx; w.y = ty; w.path.shift(); left -= dist; } else { w.x += dx/dist*left; w.y += dy/dist*left; left = 0; } turnTo(w, dx, dy); }
  w.anim.walk += dt; return !w.path.length; }
/* still outside the gate (further from the place's heart than the gate)? null with no heart known */
const passedGate = (w, G, A) => A.inward ? Math.hypot(w.x - A.inward[0], w.y - A.inward[1]) < Math.hypot(G.gate[0] - A.inward[0], G.gate[1] - A.inward[1]) + .3 : null;
const faceGate = (w, G) => { const f = G.gate; w.facing = (f[0] - w.x - (f[1] - w.y)) >= 0 ? 1 : -1; };

/* every leaving and arriving group moved one tick */
/* a word as they go (iq-m5-202, the talk bank's LEAVE_SAY): once a group and a kind at most, now and then, never from
   someone asleep; the map's adapter puts it in a bubble in the speaker's voice (A.say). Cosmetic: the views' random */
export const LEAVE_TALK = {gather: .55, wait: .5, go: .6, hurt: .8, arrive: .5, waitAfter: 4};
function talk(A, grp, kind, w){ if (!A.say || grp.who === 'staff' || !w || w.asleep || w.lying || !(grp.members || []).some(q => q !== w && !q.asleep && !q.lying && Math.hypot(q.x - w.x, q.y - w.y) < 6)) return;      /* (with one of them near enough to hear, iq-m5-431) */
  const S = grp.said || (grp.said = {}); if (S[kind]) return; S[kind] = true;
  if (Math.random() >= (LEAVE_TALK[kind] || .5)) return; const k = grp.who === 'letgo' ? 'letgo' : String(grp.who || '').startsWith('r') && kind !== 'hurt' ? 'rival' : kind; try { A.say(w, leaveLine(k)); } catch (e) {} }
export function leaveTick(map, A0, dt){
  const list = map._leave, nowT = typeof performance !== 'undefined' ? performance.now() : Date.now(), gap = map._leaveAt ? nowT - map._leaveAt : 0; map._leaveAt = nowT; if (!list || !list.length) return;
  // (13 Nov, the user: Brynja and Wren still walking out of the Quarter when the Company was halfway to Millbrook): a map not
  // ticked for a while (looked away from, the app put away) never resumes a gathering left half done; they are simply gone
  const seen = looking(map) && gap <= LEAVE.seen*1000, inView = A0.inView || (() => true);
  for (const grp of list.slice()){ const A = grp.A || A0;
    grp.t += dt; const G = grp.G; let M = grp.members.filter(w => !A.has || A.has(w)); grp.members = M;
    if (!M.length){ list.splice(list.indexOf(grp), 1); continue; }
    // not looked at any more (the player went elsewhere), or past the cap: the rest go as the map would have them go
    const whole = grp.kind === 'arrive' ? grp.whole : A.road, cap = whole ? Math.max(LEAVE.cap + LEAVE.whole, grp.capT || 0) : LEAVE.cap;
    if (grp.kind === 'arrive' && (!seen || grp.t > cap)){ arriveDone(map, grp, true); continue; }      // (home already: in at their places, never taken off the map to come in again, 15 Dec)
    // (those already through the gate and on down the road walk on out of sight, a few seconds at most, never popped off in
    // sight at the cap; the rest as before, every one of them: the list is copied first, finish() takes each out of it)
    if (!seen || grp.t > cap){ const keep = seen && grp.t <= cap + LEAVE.outLeave ? M.filter(w => w.leave && w.leave.state === 'road') : [];
      for (const w of M.slice()) if (!keep.includes(w)) finish(map, A, grp, w, !seen ? 'unseen' : 'cap'); if (!keep.length){ list.splice(list.indexOf(grp), 1); continue; } }
    const hurry = grp.t > LEAVE.hurry, pace = hurry && !(whole && grp.kind === 'arrive') ? LEAVE.run : grp.pace;
    if (grp.kind === 'arrive'){ arriveTick(map, A, grp, dt, pace, inView); continue; }
    // on down the whole road, till none of what is left of it is in the picture
    if (whole){ for (const w of M.filter(w => w.leave.state === 'road')) if (stepAlong(w, grp.pace, dt) || !inView(w.x, w.y) && !sees(w.path, inView)) finish(map, A, grp, w, 'out');
      M = grp.members.filter(w => w.leave.state !== 'road'); if (!M.length){ if (!grp.members.length) list.splice(list.indexOf(grp), 1); continue; } }
    // gathering: each to its place; once all are there (or the stragglers out of sight), a moment, then out in file
    if (grp.phase === 'gather'){ let all = true;
      for (const w of M){ const L = w.leave; if (busy(A, w)){ all = false; continue; }
        if (L.state === 'go'){ if (!inView(w.x, w.y) && !inView(L.slot[0], L.slot[1])){ w.x = w.px = L.slot[0]; w.y = w.py = L.slot[1]; w.path = null; L.state = 'there'; }
          else { if (!w.path && !L.apart){ w.path = pathTo(A, w, L.slot[0], L.slot[1]); if (!w.path) L.apart = true; else if (!inView(w.x, w.y)) skipAhead(w, inView); }
            if (L.apart){ all = false; continue; }      /* (no way to the gathering place: never waited for; it follows on once they set out) */
            L.words = Math.hypot(w.x - L.slot[0], w.y - L.slot[1]) > 6 ? LEAVE_WORDS.break : LEAVE_WORDS.gather; if (stepAlong(w, hurry ? LEAVE.run : w.hurt ? LEAVE.hurt : LEAVE.walk, dt) || Math.hypot(w.x - L.slot[0], w.y - L.slot[1]) < .2){ L.state = 'there'; w.path = null; } } }
        if (L.state === 'go'){ const d0 = Math.hypot(w.x - L.slot[0], w.y - L.slot[1]);      // no headway (the crowd pushing it back off a place someone stands on): stand where it is, near, or find the way again
          if (L.best == null || d0 < L.best - .05){ L.best = d0; L.stuckT = 0; } else if ((L.stuckT = (L.stuckT || 0) + dt) > LEAVE.stuck){ L.stuckT = 0; L.best = null;
            if (d0 < LEAVE.stuckNear){ L.slot = [w.x, w.y]; w.path = null; L.state = 'there'; } else { w.path = pathTo(A, w, L.slot[0], L.slot[1]); if (!w.path) L.apart = true; } } }
        if (L.state === 'there'){ faceGate(w, G); L.words = LEAVE_WORDS.wait; if (w.anim) w.anim.work = null; if (L.thereAt == null) L.thereAt = grp.t; }
        if (L.state !== 'there' || Math.hypot(w.x - L.slot[0], w.y - L.slot[1]) > LEAVE.near + .8) all = false; }
      if (!all && grp.t > LEAVE_TALK.waitAfter){ const there = M.find(w => w.leave && w.leave.state === 'there'); if (there) talk(A, grp, 'wait', there); }
      // never waiting for ever (iq-m5-336g): once nobody more has come up for LEAVE.wait, or the first of them has stood
      // gathered LEAVE.waitMax, or every one who can reach the place is there, they set out, and whoever is still on the
      // way (or has no way to it) follows on to the gate
      if (!all){ const there = M.filter(w => w.leave.state === 'there' && w.leave.thereAt != null), at = there.map(w => w.leave.thereAt), first = there.length ? Math.min(...at) : null, last = there.length ? Math.max(...at) : null, reach = M.filter(w => !w.leave.apart);
        const reachAll = reach.length && reach.every(w => w.leave.state === 'there' && Math.hypot(w.x - w.leave.slot[0], w.y - w.leave.slot[1]) <= LEAVE.near + .8);
        if ((there.length && (grp.t - last > LEAVE.wait || grp.t - first > LEAVE.waitMax)) || reachAll || !reach.length){ all = true; if (!reachAll) grp.ready = Math.max(grp.ready || 0, grp.holdFor); } }
      if (all){ grp.ready = (grp.ready || 0) + dt; if (grp.ready >= grp.holdFor){ grp.phase = 'out'; { const hurt = M.find(w => w.hurt), by = M.find(w => !w.hurt); if (hurt && by) talk(A, grp, 'hurt', by); else talk(A, grp, 'go', M[0]); } grp.tOut = 0; if (LEAVE_LOG.on){ const R = LEAVE_LOG.groups.find(q => q.id === grp.id); if (R){ R.gatheredAt = grp.t - grp.ready; R.outAt = grp.t; R.spread = Math.max(...M.filter(w => w.leave.state === 'there').map(w => Math.hypot(w.x - G.at[0], w.y - G.at[1])), 0); R.stand = Math.max(0, ...M.map(w => w.leave.thereAt != null ? grp.t - w.leave.thereAt : 0)); R.following = M.filter(w => w.leave.state !== 'there').length; } }
          const gap = Math.max(LEAVE.gapMin, Math.min(LEAVE.gap, LEAVE.file/Math.max(1, M.length)));
          M.forEach((w, k) => { const L = w.leave; if (L.state === 'there'){ L.state = 'wait'; L.at = k*gap; } else { L.state = 'follow'; L.at = 0; } }); } }
      continue; }
    // out: each in turn through the gate, at the group's pace (the slowest), gone once through it
    grp.tOut += dt;
    for (const w of M){ const L = w.leave;
      if (L.state === 'follow'){ L.state = 'walk'; w.path = pathTo(A, w, G.gate[0], G.gate[1]); if (!w.path){ finish(map, A, grp, w, inView(w.x, w.y) ? 'stranded' : 'out'); continue; } }      // (still on the way, or kept apart: straight on to the gate after them; with no way to it at all, gone as the map would have them)
      if (L.state === 'wait'){ L.words = LEAVE_WORDS.out; faceGate(w, G); if (grp.tOut < L.at) continue; L.state = 'walk'; w.path = pathTo(A, w, G.gate[0], G.gate[1]) || [G.gate.slice()]; }
      L.words = M.some(q => q.hurt) ? LEAVE_WORDS.helped : LEAVE_WORDS.out;
      if (!inView(w.x, w.y) && !inView(G.gate[0], G.gate[1])){ if (!whole || !sees(whole, inView)){ finish(map, A, grp, w, 'out'); continue; } w.x = w.px = G.gate[0]; w.y = w.py = G.gate[1]; w.path = null; }      // (the road in the picture and the gate not: at the gate already, and down it)
      if (L.state === 'walk'){ const d0 = Math.hypot(w.x - G.gate[0], w.y - G.gate[1]);      // no headway to the gate (someone standing in the gateway, a warden at the gate's post, the crowd pushing back off them): slip past them, as the crowd's own last resort does (view/crowd.js _thru; iq-m5-320, found by the full tier: a hero held in the gateway till the cap)
        if (L.gbest == null || d0 < L.gbest - .05){ L.gbest = d0; L.gT = 0; } else if ((L.gT = (L.gT || 0) + dt) > LEAVE.stuck){ L.gT = 0; L.gbest = null; w._thru = 1.5; w.path = pathTo(A, w, G.gate[0], G.gate[1]) || [G.gate.slice()]; } }
      if (L.state === 'walk' && (stepAlong(w, pace, dt) || Math.hypot(w.x - G.gate[0], w.y - G.gate[1]) < .35)){ const R = roadIn(A, G, pace, LEAVE.outLeave);      // through the gate: on down the road outside till out of sight or at its end (15 Dec), else a few steps beyond, fading out
        if (R){ L.state = 'road'; w.path = R.slice(0, -1).reverse().map(q => q.slice()); L.end = R[0]; }
        else { const B = beyond(A, G); if (!B){ finish(map, A, grp, w, 'gate'); continue; } L.state = 'past'; L.from = [w.x, w.y]; w.path = [B.slice()]; } }
      if (L.state === 'road' && !whole){ const done = stepAlong(w, pace, dt), left = Math.hypot(w.x - L.end[0], w.y - L.end[1]) + (w.path ? Math.max(0, wayLen([[w.x, w.y], ...w.path]) - Math.hypot(w.x - L.end[0], w.y - L.end[1])) : 0);
        if (Math.hypot(w.x - G.gate[0], w.y - G.gate[1]) > 1.5 && !inView(w.x, w.y)){ w.fadeK = null; finish(map, A, grp, w, 'out'); continue; }      // (off the screen down the road: gone)
        w.fadeK = left < LEAVE.outFade ? Math.max(0, left/LEAVE.outFade) : null; if (done || left < .15){ w.fadeK = null; finish(map, A, grp, w, 'past'); continue; } }
      if (L.state === 'past'){ const done = stepAlong(w, pace, dt), D = Math.hypot(G.beyond[0] - L.from[0], G.beyond[1] - L.from[1]) || 1, k = Math.min(1, Math.hypot(w.x - L.from[0], w.y - L.from[1])/D); w.fadeK = Math.max(0, 1 - k);
        if (done || k >= 1){ w.fadeK = null; finish(map, A, grp, w, 'past'); } } }
    if (!grp.members.length) list.splice(list.indexOf(grp), 1);
  }
}
function arriveTick(map, A, grp, dt, pace, inView){
  const G = grp.G, M = grp.members; grp.tIn = (grp.tIn || 0) + dt;
  if (grp.phase === 'in'){ let all = true;
    for (const w of M){ const L = w.leave; if (L.state === 'wait'){ if (grp.tIn < L.at){ all = false; continue; } L.state = 'walk'; L.inT = 0;
        if (grp.road){ const inn = findPath(A.d, G.gate[0], G.gate[1], L.slot[0], L.slot[1], WAY); w.path = (L.road || []).concat(inn && inn.length ? (inn[inn.length - 1] = L.slot.slice(), inn) : [L.slot.slice()]); L.road = null;      // up the road from outside, through the gate, to its place
          if (!inView(w.x, w.y)){ w.fadeK = null; L.inT = null; } }      // (off the screen: walks on and comes into sight up the road, its rank kept)
        else w.path = pathTo(A, w, L.slot[0], L.slot[1]) || [L.slot.slice()]; }
      if (L.inT != null && w.fadeK != null){ L.inT += dt; w.fadeK = L.inT >= LEAVE.fadeIn ? null : L.inT/LEAVE.fadeIn; }      // (in from the road outside, never popping up in the gateway)
      if (L.state === 'walk'){ L.words = grp.road && w.path && w.path.length && passedGate(w, G, A) === false ? LEAVE_WORDS.road : LEAVE_WORDS.arrive;
        if (!inView(w.x, w.y) && !inView(L.slot[0], L.slot[1]) && !(grp.whole && sees(w.path, inView))){ w.x = w.px = L.slot[0]; w.y = w.py = L.slot[1]; w.path = null; w.fadeK = null; L.state = 'there'; } else if (stepAlong(w, pace, dt)){ L.state = 'there'; w.path = null; } }
      if (L.state === 'walk'){ const d0 = Math.hypot(w.x - L.slot[0], w.y - L.slot[1]);      // no headway to its place (11 Dec, the user: arrivals stood in the gateway "without moving on"): stand where it is if near, else slip past whoever is in the way
        if (L.best == null || d0 < L.best - .05){ L.best = d0; L.stuckT = 0; } else if ((L.stuckT = (L.stuckT || 0) + dt) > LEAVE.stuck){ L.stuckT = 0; L.best = null;
          if (d0 < LEAVE.stuckNear){ L.slot = [w.x, w.y]; w.path = null; L.state = 'there'; } else { w._thru = 1.5; w.path = pathTo(A, w, L.slot[0], L.slot[1]) || [L.slot.slice()]; } } }
      if (L.state === 'there'){ if (!grp.spoke && M.length > 1){ grp.spoke = true; talk(A, grp, 'arrive', w); }
        w.leave = null; w.path = null; w.fadeK = null; w.wait = Math.random()*.8; } else all = false; }
    // nobody waits for anyone at home (15 Dec, the owner: parties wait for each other only "outside the town or city or
    // hall ... to wait before starting an event of instance"): each through the gate is about their business the moment
    // they reach their place; the group only spaces them as they file in
    for (let i = M.length - 1; i >= 0; i--) if (!M[i].leave) M.splice(i, 1);
    if (all || !M.length) grp.phase = 'done';
    if (grp.phase === 'in' && grp.tIn > (grp.capT || LEAVE.arriveCap)) grp.phase = 'done'; }
  if (grp.phase === 'done') arriveDone(map, grp, false);
}
/* a group in: every member theirs again, where they are (or at their place, when nobody is looking), never taken off */
function arriveDone(map, grp, place){
  for (const w of grp.members){ const L = w.leave; if ((place || grp.d && w.y >= grp.d.H) && L && L.slot && L.state !== 'there'){ w.x = w.px = L.slot[0]; w.y = w.py = L.slot[1]; } w.leave = null; w.path = null; w.fadeK = null; w.wait = Math.random()*.8; }
  const i = map._leave.indexOf(grp); if (i >= 0) map._leave.splice(i, 1); }
function finish(map, A, grp, w, how){
  drop(grp, w); w.leave = null; w.fadeK = null;
  if (LEAVE_LOG.on) LEAVE_LOG.gone.push({id: w.id, grp: grp.id, kind: grp.kind, how, x: w.x, y: w.y, gate: G0(grp), past: Math.hypot(w.x - grp.G.gate[0], w.y - grp.G.gate[1]), seen: how !== 'unseen' && (A.inView ? A.inView(w.x, w.y) : true), phase: grp.phase, t: grp.t});
  A.remove(w);
}
const G0 = grp => grp.G.gate.slice();
