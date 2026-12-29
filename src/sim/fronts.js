/* The ground each squad of a raid stands on (the user, 29 Dec: "not just spamming of attacks"; seen from a phone it was
   still one bright heap). A side fights in two or three places with open paving between them, never all at one: each
   squad has a place and a way it faces, its shields in the front rank, its blades a step behind, the ranged behind those
   and whoever heals last; it holds that rank, answers whoever comes at its place, and leaves the next place to the squad
   that has it. A squad of the enemy's meets it face to face, a second comes at its side, any more wait behind for their
   turn and come up when one is spent. The archers hold until their captain gives the word. Both sides by these same
   rules; no dice, nobody stronger for it. Hordes and great beasts come as they will: only squads against squads */
import { isFront, isBack, isHealer, isTank } from './classes.js';

export const FRONT = {
  most: 3, apart: 12, deep: 11,      // places fought at at once; how far one is from the next; how far inside the gate
  touch: 2, side: 3.6,            // between two front ranks that have met; how far round its side a second squad comes in
  col: 1.9, row: [0, 1.5, 4, 5.4],      // the ranks: shields, blades, the ranged, whoever heals
  hold: 5.2,                        // how far from their place the blades go for anybody
  across: 2.7,                      // a blade takes whoever stands this near across from its own spot before anybody else
  loose: 9.5,                       // the word to the archers, with the enemy this near
  behind: 8,                        // where a squad waits its turn
  tired: .55, fresh: .6,            // a squad this spent is relieved by one this sound
  pace: 1.1,                        // how far a place moves on in half a second once nobody holds against it
  wave: 6, look: 4,                 // seconds a place is fought at before a second squad comes at its side; before a squad nobody comes for goes to its friends
  lend: 3.4,                        // a squad nobody faces goes on until it is this near them, so nobody stands by while friends fight
  near: 10, chase: 24,              // the enemy this near, a squad with no place takes one; how far it looks for the next
};
const hyp = Math.hypot, up = u => u.alive && !u.downed && !u.safe, shot = u => u.cls ? isBack(u) && !isFront(u) : !!(u.k && u.k.proj), heals = u => u.cls ? isHealer(u) && !isFront(u) : !!(u.k && u.k.heal);
const rank = u => heals(u) ? 3 : shot(u) ? 2 : !u.cls || isTank(u) ? 0 : 1, away = (q, p) => hyp(q.x - p[0], q.y - p[1]);
const open = (run, x, y) => { const d = run.d, X = Math.floor(x), Y = Math.floor(y); return X >= 0 && Y >= 0 && X < d.W && Y < d.H && d.tiles[Y*d.W + X] === 1 && !d.block[Y*d.W + X]; };
const unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = hyp(x, y) || 1; return [x/l, y/l]; };
const face = (q, at, to) => { q.at = at; q.dir = unit(at, to); };
/* the nearest open ground to a point, or none within two paces */
function ground(run, x, y){ if (open(run, x, y)) return [x, y]; let b = null, bd = 9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++){ const X = Math.floor(x + i) + .5, Y = Math.floor(y + j) + .5, a = hyp(X - x, Y - y); if (a < bd && open(run, X, Y)){ bd = a; b = [X, Y]; } } return b; }
/* everyone's own spot in the rank, filled in again as people fall */
function ranks(run, q, L){ const R = [[], [], [], []]; for (const u of L) if (!u.own) R[rank(u)].push(u); if (!R[0].length) R[0] = R[1].splice(0);
  const [dx, dy] = q.dir; R.forEach((row, r) => row.sort((a, b) => a.id - b.id).forEach((u, i) => { const c = (i - (row.length - 1)/2 + (r === 1 && row.length % 2 === R[0].length % 2 ? .5 : 0))*FRONT.col*(r === 1 && R[0].length > 1 && row.length === 2 ? 1.6 : 1), b = FRONT.row[r]; u.slot = ground(run, q.at[0] - dy*c - dx*b, q.at[1] + dx*c - dy*b) || q.at; })); }

/* a scouted raid: the squads already drawn up in the yard as it begins, two or three abreast in a wide half circle about
   the gate, one behind them to come up, the rest where they hold the hall (run.js turnOut) */
export function drawUp(run, s){
  const G = run.d.raid.gate, gx = G.x + G.w/2, gy = G.y, by = new Map(run.heroes.map(h => [h.id, h])), S = s.squads.map(q => ({q, L: q.ids.map(i => by.get(i)).filter(h => up(h) && !h.res)}));
  for (const {L} of S) for (const h of L) h.own = h.rear || !!h.emeritus || h.post === 'guard' || undefined;
  const A = S.filter(e => e.L.filter(h => !h.own).length >= 2).sort((a, b) => b.L.filter(h => !h.own && rank(h) < 2).length - a.L.filter(h => !h.own && rank(h) < 2).length || a.q.i - b.q.i), n = Math.min(FRONT.most, A.length <= 2 ? A.length : A.length - 1), W = FRONT.apart;
  const P = n === 1 ? [[0, 0]] : n === 2 ? [[-W*.55, 0], [W*.55, 0]] : [[0, 1.5], [-W, -.5], [W, -.5]];
  A.slice(0, n + 1).forEach((e, i) => { const wait = i === n, p = wait ? [0, FRONT.behind + 1.5] : P[i], at = ground(run, gx + p[0], gy - FRONT.deep - p[1]); if (!at) return; face(e.q, at, [gx, gy]); e.q.wait = wait; e.q.post = at; ranks(run, e.q, e.L); for (const h of e.L) if (!h.own && h.slot){ h.x = h.px = h.slot[0]; h.y = h.py = h.slot[1]; h.home = h.slot; h.stand = 'gate'; h.back = null; } });
  A.slice(n + 1).forEach(e => { for (const h of e.L) if (h.back){ h.home = h.back; h.x = h.px = h.back[0]; h.y = h.py = h.back[1]; h.stand = 'hall'; h.back = null; } }); }

/* twice a second, after the captains have looked round (captains.js capOrders): each squad's place and who it answers.
   live, foes: the squads with someone standing; U, V: the two sides' people; order: how an order is given */
export function fronts(run, side, s, o, live, foes, U, V, order){
  const t = run.t, of = (L, q) => L.filter(u => u.sq === q.i && u.phase !== 'out'), set = q => q.at && !q.wait, off = q => q.job === 'vault' || (q.job === 'flank' && q.leg < 2);
  for (const q of live) if (q.metT == null || !q.loose){ const L = of(U, q); let m = 99; for (const u of L) for (const f of V){ const a = hyp(u.x - f.x, u.y - f.y); if (a < m) m = a; } if (m < 2.3 && q.metT == null) q.metT = t; if (!q.loose && (m < 5 || m < FRONT.loose && !q.wait)){ q.loose = t; if (q.at && L.filter(shot).length > 1 && !s.volley){ s.volley = t; order(run, side, q, 'loose'); } } }
  /* the spent relieved by whoever is waiting behind them */
  for (const q of live) if (set(q) && (q.hp < FRONT.tired || q.n*2 <= q.ids.length) && !(t - (q.backAt || -99) < 12)){ const p = live.filter(p => p.at && p.wait && p.hp > FRONT.fresh && p.n > q.n - 1 && p.z === q.z).sort((a, b) => away(a, q.at) - away(b, q.at) || a.i - b.i)[0]; if (!p) continue;
    Object.assign(p, {at: q.at, dir: q.dir, foe: q.foe, hand: q.hand, wait: false, post: q.post}); q.wait = true; q.backAt = t; q.backT = 0; q.at = ground(run, q.at[0] - q.dir[0]*FRONT.behind, q.at[1] - q.dir[1]*FRONT.behind) || q.at; q.post = q.at; order(run, side, p, 'up'); }
  if (side === 1){ const on = new Map(); let out = 0;
    for (const q of live.slice().sort((a, b) => (set(b) ? 1 : 0) - (set(a) ? 1 : 0) || a.i - b.i)){ if (off(q)){ q.at = null; continue; }
      const c = foes.filter(e => set(e) && e.z === q.z && (on.get(e.i) || []).length < 2).sort((a, b) => cost(a) - cost(b) || a.i - b.i), E = c[0]; function cost(e){ return away(q, e.at) + 14*(on.get(e.i) || []).length - (q.foe === e.i && set(q) ? 8 : 0); }
      const first = E && (on.get(E.i) || [])[0], late = first && !(q.foe === E.i && set(q)) && !(first.metT != null && t - first.metT > FRONT.wave);      /* (one squad to a place at first: the next comes at its side once that one has its hands full) */
      if (E && !late){ const L = on.get(E.i) || []; on.set(E.i, L.concat(q)); const [dx, dy] = E.dir, rx = -dy, ry = dx; if (q.foe !== E.i || q.hand == null) q.hand = null; if (!L.length) q.hand = 0; else if (!q.hand) q.hand = q.job === 'flank' ? q.side || 1 : (q.x - E.at[0])*rx + (q.y - E.at[1])*ry >= 0 ? 1 : -1; if (first && q.wait) order(run, side, q, 'up'); q.foe = E.i; q.wait = false;
        const p = q.hand ? [E.at[0] + rx*q.hand*FRONT.side + dx*.2, E.at[1] + ry*q.hand*FRONT.side + dy*.2] : [E.at[0] + dx*FRONT.touch, E.at[1] + dy*FRONT.touch], held = of(V, E).some(u => hyp(u.x - p[0], u.y - p[1]) < FRONT.hold); face(q, ground(run, ...(held ? p : [E.x, E.y])) || [q.x, q.y], held ? E.at : [E.x + dx*-.1, E.y + dy*-.1]); continue; }
      const F = live.filter(p => p !== q && set(p) && p.z === q.z).sort((a, b) => away(q, a.at) - away(q, b.at) || a.i - b.i)[0]; if (F){ q.wait = true; q.foe = F.foe; const G = run.d.raid && run.d.raid.gate, k = out++, w = ((k + 1) >> 1)*(k & 1 ? -1 : 1)*FRONT.apart*.6, p = G && q.z === 0 && q.y > G.y - 3 ? [G.x + G.w/2 + w, G.y + 4.5] : [F.at[0] - F.dir[0]*FRONT.behind - F.dir[1]*w, F.at[1] - F.dir[1]*FRONT.behind + F.dir[0]*w]; face(q, ground(run, ...p) || [q.x, q.y], F.at); } else { q.at = null; q.wait = false; } } }
  else for (const q of live){
    const mine = foes.filter(e => e.z === q.z && e.foe === q.i && set(e)), E = mine.concat(foes.filter(e => e.z === q.z && !e.wait)).sort((a, b) => (mine.includes(b) ? 1 : 0) - (mine.includes(a) ? 1 : 0) || away(q, [a.x, a.y]) - away(q, [b.x, b.y]) || a.i - b.i)[0];
    if (!q.at){ if (!E || away(q, [E.x, E.y]) > FRONT.near || of(U, q).filter(u => !u.own).length < 2) continue; const F = live.filter(p => p !== q && set(p) && p.z === q.z), to = [E.x, E.y], dir = unit([q.x, q.y], to); let at = null; if (F.length < FRONT.most) for (const k of [0, 1, -1]){ const p = ground(run, q.x - dir[1]*k*6, q.y + dir[0]*k*6); if (p && F.every(f => hyp(f.at[0] - p[0], f.at[1] - p[1]) > 6.5)){ at = p; break; } }
      if (at){ face(q, at, to); q.wait = false; q.post = null; } else if (F.length){ const f = F.sort((a, b) => away(q, a.at) - away(q, b.at) || a.i - b.i)[0]; q.wait = true; face(q, ground(run, f.at[0] - f.dir[0]*FRONT.behind, f.at[1] - f.dir[1]*FRONT.behind) || [q.x, q.y], f.at); } else continue; }
    /* a place two squads have come at: whoever is free comes to its side */
    if (q.wait && !q.post){ const F = live.find(p => p !== q && set(p) && p.z === q.z && foes.filter(e => e.foe === p.i && set(e)).length > 1 && !live.some(z => z.by === p.i && set(z))), e = F && foes.find(e => e.foe === F.i && set(e) && e.hand); if (e){ const p = ground(run, F.at[0] - F.dir[1]*e.hand*4.6, F.at[1] + F.dir[0]*e.hand*4.6); if (p){ q.wait = false; q.by = F.i; q.foe = e.i; face(q, p, e.at); order(run, side, q, 'up'); continue; } } }
    if (q.wait) q.by = null; if (E) q.foe = E.i; if (q.wait || !E) continue;
    /* nobody left at its place: it goes on to the next, a pace at a time, or home to where it stood */
    if (!V.some(f => f.phase !== 'out' && hyp(f.x - q.at[0], f.y - q.at[1]) < (mine.length ? FRONT.hold + 1.5 : FRONT.lend))){ const met = q.metT != null || s.met != null && t - s.met > FRONT.look, T = met && hyp(E.x - q.at[0], E.y - q.at[1]) < FRONT.chase ? [E.x, E.y] : null; if (T){ const l = hyp(T[0] - q.at[0], T[1] - q.at[1]), k = Math.min(FRONT.pace, Math.max(0, l - 2)), d = unit(q.at, T), p = ground(run, q.at[0] + d[0]*k, q.at[1] + d[1]*k); if (p) face(q, p, T); if (!q.on && k > .5){ q.on = true; order(run, side, q, 'on'); } } }
    else { q.on = false; if (mine[0] && hyp(mine[0].x - q.at[0], mine[0].y - q.at[1]) > 1.5) q.dir = unit(q.at, [mine[0].x, mine[0].y]); } }
  for (const q of live) if (q.at) ranks(run, q, of(U, q)); }

/* who a unit answers of those in its reach: whoever is at its own squad's place or set on it, and the ranged nobody until
   their captain's word */
export function answers(run, u, L, q, o){
  if (!q || u.own || !L.length) return L; if (!q.at) return q.job === 'flank' && q.leg < 2 ? L.filter(f => hyp(f.x - u.x, f.y - u.y) < 3) : L; const a = q.at, theirs = f => f.sq == null || f.sq === q.foe || (o.squads[f.sq] || {}).foe === q.i || hyp(f.x - a[0], f.y - a[1]) < 3;
  if (shot(u)) return L.filter(f => hyp(f.x - u.x, f.y - u.y) < 3 || q.loose && theirs(f));
  const A = L.filter(f => hyp(f.x - u.x, f.y - u.y) < 1.7 && f.target === u || hyp(f.x - a[0], f.y - a[1]) < FRONT.hold && theirs(f)), S = u.slot, B = S && A.length > 1 ? A.filter(f => hyp(f.x - S[0], f.y - S[1]) < FRONT.across) : [];      /* (each man his own across the line, so it stays a line) */
  return B.length ? B : A; }
