/* The crowd a town's event draws (iq-m5-440, the living world's events; the user, 14 Dec: "events that have many NPCs to
   actually have many NPCs.. like the lanterns events just had a small group"). View only, like every set piece
   (view/townstage.js): people of the town, out of their own streets and doors, in twos, threes and families, come over
   the first while, stand each on a spot of their own, look about, talk to who they came with, go home again a few at a
   time as others come, and thin out before the end. At most MASS.cap of them (the user, 24 Dec: "120 ... seems like a
   lot to handle. i still want the phone battery to not be burned through"); who stands costs next to nothing, so few are
   ever on their way at once. The event itself (what they watch, its lights and words) stays with its set piece. */
import { T } from '../sim/dungeon.js';
import { HOUR, weatherAt } from '../sim/realm.js';
export const MASS = {cap: {capital: 70, city: 35, village: 20}, fillS: 45, fill: .2, thin: .8, last: .35,      /* (come over 45 s or a fifth of it, going from .8 on, down to a third) */
  wet: .3, few: .5, gaps: .2, room: 16, reach: 44, stay: [50, 130]};
const rnd = Math.random, pick = a => a[Math.floor(rnd()*a.length)], span = r => r[0] + rnd()*(r[1] - r[0]);
export const crowdOf = c => c.L.kind === 'capital' ? MASS.cap.capital : /village|camp|fair/.test(c.L.kind) ? MASS.cap.village : MASS.cap.city;
const kidLook = () => rnd() < .5 ? 'tf_child_a' : 'tf_child_b';
/* the open ground joined to (x, y) within MASS.room steps, a spot a cell, best first by score(x, y) (lower is better, null
   is nobody's place): one in five left clear so people can pass, never a doorstep nor anywhere kept for the event */
export function spotsAt(S, x, y, score, keep){
  const c = S.c, d = c.L.d, out = [], seen = new Set(), q = [[Math.floor(x), Math.floor(y), 0]], doors = new Set(); seen.add(q[0][1]*d.W + q[0][0]);
  for (const b of c.closed || []) for (const o of b.out || []) doors.add(Math.floor(o[1])*d.W + Math.floor(o[0]));
  for (let h = 0; h < q.length; h++){ const [X, Y, n] = q[h], i = Y*d.W + X, cx = X + .5, cy = Y + .5;
    if (S.outdoor(cx, cy) && !doors.has(i) && (X*7 + Y*13 + (X*Y % 5)) % Math.round(1/MASS.gaps) && !(keep || []).some(k => Math.hypot(k[0] - cx, k[1] - cy) < k[2])){ const s = score(cx, cy); if (s != null) out.push({x: cx, y: cy, s: s + rnd()*1.4 + (c.L.wide && c.L.wide[i] && !S.inSquare(cx, cy) ? 3 : 0), i}); }
    if (n < MASS.room) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const nx = X + dx, ny = Y + dy, j = ny*d.W + nx; if (!seen.has(j) && S.free(nx + .5, ny + .5)){ seen.add(j); q.push([nx, ny, n + 1]); } } }
  return out.sort((a, b) => a.s - b.s); }
/* who may be called out: the town's people about their own business (nobody at work, at a counter, playing or serving, in
   the inn, or in the middle of something), and those already in for the night by their own door */
const free = w => (w.person || w.crowd || w.porter) && !w.cast && !w.hero && !w.rival && !w.animal && !w.cart && !w.temp && !w.dead && !w.pub && !w.work && !w.trade && !w.stall && !w.busker && !w.minstrel && !w.barmaid && !w.companion && !w.vkeep && !w.pf && !w.worker && !w.docker && !w.seatGo && !w.lying && !w.upstairs && !w.outOfTown && !w.bgone && !w.leave;
const indoors = w => w.away && w.crowd && w.door && Math.hypot(w.x - w.door[0], w.y - w.door[1]) < 1.2;
export function massBegin(S, A, g, o){
  const c = S.c, secs = Math.max(20, A.q.dur*HOUR/Math.max(.05, S.rate)), M = A.mass = {o, want: crowdOf(c), spots: spotsAt(S, o.x, o.y, o.score, o.keep), held: new Set(), groups: [], act: [], gap: 0, look: 0, secs, fill: Math.min(MASS.fill, MASS.fillS/secs), wet: false};
  M.want = Math.min(M.want, Math.floor(M.spots.length*.9)); A.crowd = A.crowd || []; A.centre = A.centre || o.at || [o.x, o.y];
  // seen for the first time with the evening well on: they are there already, nobody is watched walking in
  const k = ((g.clock || 0)/HOUR - A.q.h0)/A.q.dur; M.wet = !!weatherAt(g).shelter; if (k > .05) for (let i = 0; i < 90 && size(M) < due(S, M, k); i++) if (!bring(S, A, M, due(S, M, k) - size(M), true)) break;
  return M; }
const size = M => M.groups.reduce((n, G) => n + G.ws.length, 0);
/* how many there should be now: coming in, there, thinning out; fewer in a downpour, and with TOWN CROWDS: FEWER */
export const due = (S, M, k) => Math.round(M.want*(M.wet ? MASS.wet : 1)*(S.c.fewer ? MASS.few : 1)*(k < M.fill ? k/M.fill : k < MASS.thin ? 1 : 1 - (1 - MASS.last)*(k - MASS.thin)/(1 - MASS.thin)));
/* one party of them, n at most: onto spots side by side, the front filled first */
function bring(S, A, M, most, now){
  const c = S.c, open = M.spots.filter(p => !M.held.has(p.i)).slice(0, 14); if (!open.length) return false;
  const at = pick(open), n = Math.min(most, rnd() < .18 ? 1 : rnd() < .5 ? 2 : rnd() < .65 ? 3 : 4), near = M.spots.filter(p => !M.held.has(p.i) && Math.hypot(p.x - at.x, p.y - at.y) < 2.3).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)).slice(0, n);
  const far = w => Math.abs(w.x - at.x) + Math.abs(w.y - at.y), can = [...c.walkers.values()].filter(w => free(w) && (w.away ? indoors(w) : true) && far(w) < MASS.reach && !/child|urchin/.test(w.role || '')).sort((a, b) => far(a) - far(b));
  const ins = can.filter(w => w.away), first = ins.length && (rnd() < .6 || ins.length === can.length) ? pick(ins.slice(0, 12)) : can.length ? pick(can.slice(0, 8)) : null, G = {ws: [], t: 0, stay: span(MASS.stay)*Math.sqrt(80/M.cap)}      /* (in a small crowd the coming and going is seen more: they stay longer) */;
  const door = first ? [first.x, first.y] : S.homeDoor(at.x, at.y), kin = first ? can.filter(w => w !== first && Math.hypot(w.x - first.x, w.y - first.y) < 7).slice(0, 3) : [];
  for (let i = 0; i < near.length; i++){ const p = near[i], kid = i > 1 && i === near.length - 1; let w = kid ? null : i ? kin.shift() : first;
    if (!w){ if (!kid && i && first && !first.away && c.inWin(first.x, first.y, 2)) break;      /* (nobody appears beside someone in the street) */
      if (kid && first && !first.away && c.inWin(first.x, first.y, 2)) break;
      w = S.spawn(A, kid ? kidLook() : pick(i % 2 ? WOMEN : MEN), door.slice()); w.exit = first && first.door ? first.door.slice() : door.slice(); w.kid = kid; } else { S.take(A, w); w.away = false; }
    w.mass = p; w.spd = 1.35 + rnd()*.35; M.held.add(p.i); G.ws.push(w); A.crowd.push(w); w.anim.work = null; w.anim.lone = null; p.see = M.o.see && M.o.see(p.x, p.y) || A.centre; w.look = p.see; if (M.o.dress) M.o.dress(w, G, i);
    const x = p.x + (rnd() - .5)*.36, y = p.y + (rnd() - .5)*.36; w.goal = [x, y]; if (now){ w.x = w.px = x; w.y = w.py = y; w.path = null; } else { S.go(w, x, y, w.spd); if (!w.path && Math.abs(w.x - x) + Math.abs(w.y - y) > 1) drop(S, A, M, w, true); } }
  G.ws = G.ws.filter(w => w.mass); A.crowd = A.crowd.filter(w => w.cast === A.key);
  if (!G.ws.length) return false; M.groups.push(G); return true; }
const MEN = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_farmer'], WOMEN = ['tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d'];
function send(S, A, M, G){ for (const w of G.ws) drop(S, A, M, w, true); M.groups = M.groups.filter(q => q !== G); }
function drop(S, A, M, w, home){ M.held.delete(w.mass && w.mass.i); w.mass = null; if (home && w.cast === A.key){ w.anim.work = null; w.anim.lone = null; S.release(A, w); } return false; }
/* standing where they came to stand */
export const settled = w => !!w.mass && !(w.path && w.path.length) && Math.abs(w.x - w.mass.x) + Math.abs(w.y - w.mass.y) < 1.1;
export function massStep(S, A, dt, g){ const M = A.mass, c = S.c; if (!M) return;
  if ((M.look -= dt) <= 0){ M.look = 1; M.wet = !!weatherAt(g).shelter;
    for (const G of M.groups){ G.t++; G.ws = G.ws.filter(w => w.cast === A.key && !w.gone || drop(S, A, M, w)); }      /* (called to the ring or the butts, or their day went on) */
    if (M.guests) M.guests = M.guests.filter(([w, i]) => w.pf && w.pf.act === M.o.act && c.walkers.get(w.id) === w || (M.held.delete(i), false));
    M.groups = M.groups.filter(G => G.ws.length); A.crowd = A.crowd.filter(w => w.cast === A.key); }
  const n = due(S, M, A.k), have = size(M), over = have > n + Math.min(2, M.want/20), pace = M.fill*M.secs/Math.max(4, M.want/2.4);
  if ((M.gap -= dt) <= 0){ M.gap = pace*(.5 + rnd())*(Math.abs(n - have) > 2 ? .4 : 1);      // (behind the hour, coming or going: sooner)
    if (have < n) bring(S, A, M, n - have); else { const old = M.groups.filter(G => G.t > (over ? 0 : G.stay) && G.ws.every(settled)); if (old.length) send(S, A, M, over ? pick(old) : old[0]); if (!over) M.gap *= 2.5; } }
  // small things done: a word with who they came with, pointing something out, a cup raised, a child's hop
  M.act = M.act.filter(a => { if ((a.t -= dt) > 0 && settled(a.w) && a.w.cast === A.key) return true; for (const w of a.ws) if (w.mass){ w.look = w.mass.see; if (w.anim.work === a.pose) w.anim.work = null; } if (a.end && a.w.mass && a.w.cast === A.key) a.end(a.w); return false; });
  if (M.groups.length && rnd() < dt*(.25 + M.groups.length*.045)){ const G = pick(M.groups), w = pick(G.ws); if (settled(w) && !w.anim.work && !M.act.some(a => a.ws.includes(w))){ const q = G.ws.find(v => v !== w && settled(v) && !v.anim.work), arm = !w.hold, r = rnd();
      if (q && r < .5){ w.look = [q.x, q.y]; q.look = [w.x, w.y]; if (arm) w.anim.work = 'talk'; M.act.push({w, ws: [w, q], pose: 'talk', t: 3 + rnd()*5}); }
      else if (arm){ const pose = w.kid ? 'cheer' : pick(M.o.poses || ['point', 'look', 'wave']); w.anim.work = pose; M.act.push({w, ws: [w], pose, t: pose === 'look' ? 3 + rnd()*3 : 1.4 + rnd()*1.4}); } } } }
/* the last of them, as the event ends: home by their own streets */
export function massEnd(S, A){ const M = A.mass; if (!M) return; for (const G of [...M.groups]) send(S, A, M, G); A.mass = null; }
/* a hero of ours come to it (sim/attend.js): a place of their own among the crowd, near the front, or null */
export const massOf = (S, act) => [...S.acts.values()].find(A => A.mass && A.mass.o.act === act && !A.over && A.mass.held.size < A.mass.spots.length) || null;
export function placeAt(S, act, w){ const A = massOf(S, act); if (!A) return null; const M = A.mass, p = M.spots.find(q => !M.held.has(q.i)), f = M.o.see && M.o.see(p.x, p.y) || A.centre;
  M.held.add(p.i); (M.guests = M.guests || []).push([w, p.i]); return {at: [p.x, p.y], face: {x: f[0], y: f[1]}}; }
/* the best open bank for a crowd: near (x, y), with room to stand; a spot a step or two from the water, or null */
export function bankBy(S, x, y){ const d = S.c.L.d, seen = new Set(), L = [], ok = (px, py) => S.free(px, py) && S.outdoor(px, py);
  for (let i = 0; i < d.W*d.H; i++) if (d.tiles[i] === T.WATER){ const X = i % d.W, Y = Math.floor(i/d.W); for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]){ const k = (Y + dy)*d.W + X + dx; if (!seen.has(k)){ seen.add(k); if (ok(X + dx + .5, Y + dy + .5)) L.push([X + dx + .5, Y + dy + .5, Math.hypot(X + dx - x, Y + dy - y)]); } } }
  L.sort((a, b) => a[2] - b[2]); let best = null, bs = 1e9; for (const p of L.slice(0, 160)){ let n = 0; for (let j = -6; j <= 6; j += 2) for (let i = -6; i <= 6; i += 2) if (ok(p[0] + i, p[1] + j)) n++; const s = p[2] - n*1.2; if (s < bs){ bs = s; best = p; } }
  return best && best.slice(0, 2); }
/* the nearest water to a spot within r cells: its cell's middle, or null */
export function wetBy(S, x, y, r){ const d = S.c.L.d; let b = null, bd = 1e9; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const X = Math.floor(x) + dx, Y = Math.floor(y) + dy; if (X < 0 || Y < 0 || X >= d.W || Y >= d.H || d.tiles[Y*d.W + X] !== T.WATER) continue; const k = Math.hypot(dx, dy); if (k < bd){ bd = k; b = [X + .5, Y + .5]; } } return b; }
