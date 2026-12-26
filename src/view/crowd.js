/* Bodies in the view's crowds (iq-m5-065b, 1 Nov, the user: "prevent units from clipping into each other... have the
   AI intelligently move themselves out of the way to prevent stuck"). The towns' and villages' people, the Guild
   Quarter's heroes, staff and animals, the forward camp's and the squires: everyone the view walks has a body
   (sim/bodies.js bodyR) and nobody walks through anyone.

   crowdStep runs once a frame after a map has moved its walkers: each one that moved has its step taken again round the
   bodies near it (sliding past, or turning to the freer side when it meets someone head on); someone standing about who
   is walked into steps aside (away from the one coming, else on ahead in a narrow lane); people step out of a cart's
   way; a walker held up more than CROWD.thru seconds slips through for a moment (the last resort, so nobody is stuck);
   what overlap is left (a walker set down on a busy spot) is pushed apart, those at work, seated or in a set piece's
   place held still. Only bodies near the screen are touched (a spatial hash, CROWD.pad cells round the view); a walker
   far off is "simply there" as before.

   Purely the view's: it moves the view's own walkers and never touches the guild or the sim (the sim's units have
   their own bodies in sim/run.js). */
import { BODY, bodyR, stepAround, BodyHash } from '../sim/bodies.js';
import { passable } from '../sim/path.js';
import { hashSeed } from '../sim/rng.js';
import { SIT_WORK } from './rigdata.js';

export const CROWD = {on: true, hz: 30, pad: 4, thru: 1.3, thruDur: 1, give: 1.4, push: .7, maxBodies: 220,
  look: 1.5, dodge: .9, side: .8, sideHold: .8, near: 1.1, stuck: .12, noNearer: 2.5,
  pin: {deep: .06, after: .15, rings: [.35, .7, 1.05], speed: 2.4}};      // pinned: past this much overlap for this long, a step towards the nearest free spot (stage 3)      // passing: someone coming the other way within `look` tiles makes both keep to their right for `dodge` s, `side` of a step aside
export const crowdStats = {frames: 0, bodies: 0, moved: 0, thru: 0, gave: 0, ms: 0};

const bid = w => w._bid || (w._bid = (hashSeed('body', String(w.id)) & 0x7fffffff) || 1);
/* held to its spot: at work at furniture, seated, at an anvil or stall, or held by a set piece */
/* (w.lying: lying down and asleep in the Guild Quarter, never pushed off the bed, iq-m5-168) */
export const fixedOf = w => !!(w.glide || w.task || w.hold || w.lying || w.climbing || w.seated ||      /* (w.climbing: up or down the loft's ladder, iq-m5-336a) */
   (w.anim && (SIT_WORK.has(w.anim.work) || w.anim.work === 'pray')) || (w.anim && w.anim.work === 'pry' && !w.path)
  || !(w.path && w.path.length) && (w.mass /* (come to see a town's event, on their own spot, iq-m5-443) */ || (w.job && w.job.spot && (w.job.lean || w.job.door)) || w.useLean));      /* (job.door: a guard on a door's post stands their ground, RAID-HALL) */      // (the Guild Quarter's people and the camp's at their furniture too, iq-m5-161)
/* bound for a piece of furniture or a seat (iq-m5-161): a walker nearly there is never stopped short of it, nor stepped
   off the way to it by the pinned stage; it slips through instead, so whoever uses a piece stands at it */
const toPiece = w => !!(w.seatGo || w.next || (w.trade && w.trade.type) || (w.pf && w.pf.spot) || (w.job && w.job.spot && w.job.lean) || w.useAt);
/* not a body at all: lying down (asleep, hurt, carried), gone, out of sight indoors, in the air */
/* (and one still out on the road waiting its turn to come in, view/leave.js: not there yet, so nobody walking in bumps into
   it; 15 Dec) */
const noBody = (w, o) => !w || w.away || w.downed || w.outOfTown || w.dead || w.alive === false || w.ghost || (w.leave && w.leave.state === 'wait' && w.leave.grp && w.leave.grp.kind === 'arrive') || (o.skip && o.skip(w));

/* d: the grid; list: the map's walkers; o: {near(x, y): in the part of the map being looked at, skip(w): leave out,
   speed(w): its walking speed}; dt the frame's seconds */
export function crowdStep(d, list, dt, o){
  if (!CROWD.on || !(dt > 0)) return; o = o || {};
  // thirty times a second at most (a frame's step is a hair's breadth; the steps since are taken again together). A walker
  // held up steps into the one ahead on the frame between and is pulled back on the next: under a thirtieth of a tile,
  // which the drawing never shows (view/steady.js posOf, gaitOf, depthOf; iq-m5-083 measured every frame as well, the
  // same to the eye at twice the cost)
  o._acc = (o._acc || 0) + dt; if (o._acc < 1/CROWD.hz - 1e-4) return; dt = Math.min(.25, o._acc); o._acc = 0;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const H = o._hash || (o._hash = new BodyHash(1.25)); H.clear();
  // who is near the view: looked for among all the map's walkers every few frames (it changes slowly), kept between
  const C0 = o._C || (o._C = []); if (!o._cn || --o._cn <= 0){ o._cn = 4; C0.length = 0; for (const w of list){ if (!noBody(w, o) && (!o.near || o.near(w.x, w.y, 2))) C0.push(w); } }
  const B = o._B || (o._B = []); B.length = 0;
  for (let i = 0; i < C0.length; i++){ const w = C0[i]; if (w.away || w.downed || w.outOfTown || w.alive === false) continue;
    if (w._r == null) w._r = bodyR(w); if (w._cx == null){ w._cx = w.px; w._cy = w.py; } w._mv = Math.abs(w.x - w._cx) + Math.abs(w.y - w._cy) > 1e-5; w._fx = fixedOf(w) || !!w.cart;
    if (w._thru > 0) w._thru -= dt; if (w._sqT > 0) w._sqT -= dt; if (w._shuf > 0) w._shuf -= dt; if (w._sdT > 0) w._sdT -= dt;
    B.push(w); H.add(w); if (B.length >= CROWD.maxBodies) break; }
  const open = (x, y) => passable(d, Math.floor(x), Math.floor(y), true), near = o._near || (o._near = []);
  const opts = o._opts || (o._opts = {rOf: q => q._r, open, skip: q => q._thru > 0, idOf: q => bid(q) % 9973,
    side: (w, q, s) => { if (w._sdQ === q && w._sdT > 0) return w._sd; w._sdQ = q; w._sd = s; w._sdT = CROWD.sideHold; return s; },      // round someone on one side, held a moment (iq-m5-083: it wavered left and right frame by frame)
    minOf: (a, b) => (a._r + b._r)*((a._sqT > 0 && a._sq === b) || (b._sqT > 0 && b._sq === a) ? BODY.squeeze : 1)});
  opts.open = open;
  // 1. every step taken again round the others (in a steady order, so nothing jitters frame to frame)
  for (let i = 0; i < B.length; i++){ const w = B[i]; if (!w._mv){ w._bkT = 0; w._vx = w._vy = 0; continue; }
    let dx = w.x - w._cx, dy = w.y - w._cy; const st = Math.hypot(dx, dy);
    // slipping through people is never slipping through furniture: pushed off its way first, the straight line back to it
    // cut across a bench's cell; it slides along the edge instead, and only a step shut both ways is left as it is
    if (w._thru > 0 && st <= 1.2 && w.path && w.path.length && !w.glide && !w.climbing && !w.seated && open(w._cx, w._cy) && !open(w.x, w.y)){ if (open(w.x, w._cy)) w.y = w._cy; else if (open(w._cx, w.y)) w.x = w._cx; }
    if (st > 1.2 || w._thru > 0 || w.glide || w.seated) continue;      // (settling onto a seat or getting up from it: a glide, not a step, src/view/seating.js)      // a jump (a door, the stairs, "simply there"), or slipping through: left as it is
    w.x = w._cx; w.y = w._cy;
    // passing someone coming the other way: both keep to their right a little before they meet (as people do), so two
    // in a street never walk nose to nose; where the right is a wall, the left
    if (w._dgT > 0) w._dgT -= dt;
    if (!(w._dgT > 0) && !w.cart){ const ux = dx/st, uy = dy/st; H.near(w.x, w.y, CROWD.look, near);
      for (const q of near){ if (q === w || !q._vx && !q._vy || q._thru > 0) continue; const rx = q.x - w.x, ry = q.y - w.y, ahead = rx*ux + ry*uy; if (ahead <= 0 || ahead > CROWD.look) continue;
        const lat = rx*uy - ry*ux, ql = Math.hypot(q._vx, q._vy), toward = (q._vx*ux + q._vy*uy)/ql; if (Math.abs(lat) > w._r + q._r + .1 || toward > -.3 && !q._fx && ql > 1e-4) continue;
        let px = uy, py = -ux; const room = s => open(w.x + s*px*(w._r + .45), w.y + s*py*(w._r + .45)); const s = room(1) ? 1 : room(-1) ? -1 : 0; if (!s) break;
        w._dgx = px*s; w._dgy = py*s; w._dgT = CROWD.dodge; crowdStats.dodged = (crowdStats.dodged || 0) + 1; break; } }
    if (w._dgT > 0){ const k = st*CROWD.side, nx = w.x + dx + w._dgx*k, ny = w.y + dy + w._dgy*k; if (open(nx, ny)){ dx += w._dgx*k; dy += w._dgy*k; } }
    H.near(w.x, w.y, st + w._r + BODY.max, near);
    if (w.cart) for (const q of near){ if (q === w || q._fx || q.animal === 'horse') continue; give(w, q, dx/st, dy/st, Math.max(st*1.6, CROWD.give*dt), open); }
    const [mx, my, hit] = stepAround(w, dx, dy, near, opts);
    const nx = w.x + mx, ny = w.y + my; if (open(nx, ny)){ w.x = nx; w.y = ny; } else if (open(nx, w.y)) w.x = nx; else if (open(w.x, ny)) w.y = ny;
    crowdStats.moved++;
    const got = Math.hypot(w.x - w._cx, w.y - w._cy);
    if (hit && got < st*.5){ w._bkT = (w._bkT || 0) + dt; w._bkBy = hit;
      if (!hit._mv && !hit._fx){ give(w, hit, dx/st, dy/st, CROWD.give*dt, open); crowdStats.gave++; }
      else if (hit._mv && !hit._fx && w._bkT > .25 && !(w._sqT > 0)){ w._sq = hit; hit._sq = w; w._sqT = hit._sqT = 1; crowdStats.sq = (crowdStats.sq || 0) + 1; }      // two walking into each other: squeeze past
      // nearly there and someone stands on the very spot: stop here (iq-m5-083: a trader pressed into the shopper at their
      // stall for ever, creeping in and pushed back out, a flicker); the map arrives them where they stand
      const P = w.path; if (P && P.length === 1 && w._bkT > .25 && Math.hypot(P[0][0] - w.x, P[0][1] - w.y) < CROWD.near && !toPiece(w)){ P[0] = [w.x, w.y]; w._bkT = 0; crowdStats.near = (crowdStats.near || 0) + 1; }
      else if (w._bkT > CROWD.thru){ w._thru = CROWD.thruDur; w._bkT = 0; crowdStats.thru++; } }
    else w._bkT = 0;
    // getting nowhere (iq-m5-083): a walker that slides a hair this way and that against a knot of people, never held up
    // long enough above to count, is noticed by its progress over half a second: stopped where it stands when nearly
    // there, else let slip through as above
    if (w.path && w.path.length){ if (w._pgT == null || w._pgT <= 0){ const far = w._pgX == null ? 1 : Math.hypot(w.x - w._pgX, w.y - w._pgY);
        w._stk = far < CROWD.stuck ? (w._stk || 0) + 1 : 0; w._pgX = w.x; w._pgY = w.y; w._pgT = .5;
        if (w._stk >= 2){ const P = w.path, L = P[P.length - 1]; w._stk = 0;
          if (Math.hypot(L[0] - w.x, L[1] - w.y) < CROWD.near*1.6 && !toPiece(w)){ w.path = [[w.x, w.y]]; crowdStats.near = (crowdStats.near || 0) + 1; } else { w._thru = CROWD.thruDur; crowdStats.thru++; } } }
      else w._pgT -= dt;
      // the same for one swinging to and fro in front of somebody who holds their place (a seller behind a stall, square on
      // the way, iq-m5-443): it moves enough for the half second above, yet no nearer the next step of its way
      const P = w.path, L = P[0], to = L ? Math.hypot(L[0] - w.x, L[1] - w.y) : 0; if (w._nrN !== P.length || to < w._nr - CROWD.stuck){ w._nrN = P.length; w._nr = to; w._nrT = 0; }
      else if ((w._nrT += dt) > CROWD.noNearer){ w._nrT = 0; w._thru = CROWD.thruDur; crowdStats.thru++; } }
    else { w._pgX = null; w._stk = 0; w._nrN = 0; }
  }
  // 2. what overlap is left, pushed apart (the one at work or in place held still; two held both left as they are)
  for (let i = 0; i < B.length; i++) B[i]._ov = false;
  for (let i = 0; i < B.length; i++){ const a = B[i]; if (a._thru > 0 || a._fx) continue; H.near(a.x, a.y, a._r + BODY.max, near);      // (from each that can move: two held never pushed)
    for (const b of near){ if (b === a || b._thru > 0 || (!b._fx && bid(b) <= bid(a))) continue;
      const min = opts.minOf(a, b), dx = b.x - a.x, dy = b.y - a.y; if (dx > min || dx < -min || dy > min || dy < -min) continue;
      let l = Math.hypot(dx, dy); if (l >= min - BODY.tol) continue; a._ov = b._ov = true;
      let ux, uy; if (l < 1e-6){ const ang = (bid(a) % 628)/100; ux = Math.cos(ang); uy = Math.sin(ang); l = 0; } else { ux = dx/l; uy = dy/l; }
      const wa = a._fx ? 0 : a._mv && !b._mv && !b._fx ? .35 : 1, wb = b._fx ? 0 : b._mv && !a._mv && !a._fx ? .35 : 1, k = (min - l)*CROWD.push/(wa + wb || 1);
      if (wa){ const x = a.x - ux*k*wa, y = a.y - uy*k*wa; if (open(x, y)){ a.x = x; a.y = y; } }
      if (wb){ const x = b.x + ux*k*wb, y = b.y + uy*k*wb; if (open(x, y)){ b.x = x; b.y = y; } } } }
  // 3. pinned (iq-m5-156): someone standing about whom the pushes above cannot free, pressed between a wall, a stall or a
  // cart and the people on the other side (the pushes act along the line between two bodies, so two from opposite sides
  // cancel out), steps to the nearest spot round them where nobody stands, a little at a time. The bodies check found a
  // browser pressed against a shop wall and a cart pinning a passer-by to a wall, each for over half a second
  for (let i = 0; i < B.length; i++){ const w = B[i]; if (!w._ov){ w._pinT = 0; continue; }      /* (nobody pressed into them above: nothing to look for, iq-m5-436) */
    if (w._fx || w._thru > 0 || w.cart || toPiece(w) && w.path && w.path.length === 1 && Math.hypot(w.path[0][0] - w.x, w.path[0][1] - w.y) < 1.2) { w._pinT = 0; continue; }      // (in place at a piece, or the last step to it: never moved off it, iq-m5-161)
    H.near(w.x, w.y, w._r + BODY.max + 1, near); const deepAt = (x, y) => { let s = 0; for (const q of near){ if (q === w || q._thru > 0) continue; const m = opts.minOf(w, q) - BODY.tol, l = Math.hypot(q.x - x, q.y - y); if (l < m) s += m - l; } return s; };
    const now = deepAt(w.x, w.y); if (now < CROWD.pin.deep){ w._pinT = 0; continue; }
    w._pinT = (w._pinT || 0) + dt; if (w._pinT < CROWD.pin.after) continue;
    let best = null; for (const r of CROWD.pin.rings) for (let k = 0; k < 12; k++){ const a = k*Math.PI/6 + (bid(w) % 7)*.13, x = w.x + Math.cos(a)*r, y = w.y + Math.sin(a)*r;
      if (!open(x, y) || !open(x + Math.cos(a)*w._r, y + Math.sin(a)*w._r) || !clearTo(w.x, w.y, x, y, open)) continue; const sc = deepAt(x, y) + .04*r; if (!best || sc < best[2]) best = [x, y, sc]; }
    if (!best || best[2] >= now) continue;
    const dx = best[0] - w.x, dy = best[1] - w.y, l = Math.hypot(dx, dy), m = Math.min(l, CROWD.pin.speed*dt);
    if (open(w.x + dx/l*m, w.y + dy/l*m)){ w.x += dx/l*m; w.y += dy/l*m; } else { w.x = best[0]; w.y = best[1]; } w._shuf = .35;      /* (a step that would end in furniture goes the whole way to the free spot, 15 Dec) */ if (w.anim) w.anim.walk = (w.anim.walk || 0) + m; crowdStats.pinned = (crowdStats.pinned || 0) + 1; }
  for (let i = 0; i < B.length; i++){ const w = B[i]; if (w._mv){ w._vx = w.x - w._cx; w._vy = w.y - w._cy; } w._cx = w.x; w._cy = w.y; }
  crowdStats.frames++; crowdStats.bodies += B.length; if (t0) crowdStats.ms += performance.now() - t0;
}
/* the straight way from (ax, ay) to (bx, by) open all along (414: a guard pinned by a wall's end stepped the whole way
   to a free spot round its corner, through the wall's last cell; tools/police/guardpaths397.mjs) */
function clearTo(ax, ay, bx, by, open){ const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)*8));
  for (let k = 1; k < n; k++){ if (!open(ax + (bx - ax)*k/n, ay + (by - ay)*k/n)) return false; } return true; }
/* q steps out of w's way: to the side away from w's line, else ahead along it (a narrow lane) */
function give(w, q, ux, uy, sp, open){
  const cx = q.x - w.x, cy = q.y - w.y, min = (w._r || bodyR(w)) + (q._r || bodyR(q)) + .15; if (cx*cx + cy*cy > (min + sp*2)*(min + sp*2)) return;
  if (cx*ux + cy*uy < -.05) return;      // behind the one coming: nothing to do
  const cr = ux*cy - uy*cx, s = cr >= 0 ? 1 : -1;
  for (const [ax, ay] of [[-uy*s, ux*s], [(-uy*s + ux)*.7071, (ux*s + uy)*.7071], [ux, uy]]){ const x = q.x + ax*sp, y = q.y + ay*sp; if (!open(x, y)) continue;
    q.x = x; q.y = y; if (q.anim) q.anim.walk = (q.anim.walk || 0) + sp; q._shuf = .35; return; }      // (a step aside: drawn stepping, still facing the way it was, view/steady.js; iq-m5-083)
}
/* a squire (or anyone the map does not walk itself) kept clear of the bodies round it: it gives way, never them */
export function keepClear(s, others, d){
  const rs = bodyR(s);
  for (const q of others){ if (q === s || noBody(q, {})) continue; const min = rs + bodyR(q), dx = s.x - q.x, dy = s.y - q.y; if (dx > min || dx < -min || dy > min || dy < -min) continue;
    const l = Math.hypot(dx, dy); if (l >= min - BODY.tol) continue; const ux = l > 1e-6 ? dx/l : 1, uy = l > 1e-6 ? dy/l : 0, x = q.x + ux*min, y = q.y + uy*min;
    if (!d || passable(d, Math.floor(x), Math.floor(y), true)){ s.x = x; s.y = y; } }
}
