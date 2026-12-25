/* Bodies take up space (iq-m5-065b, 1 Nov, the user: "prevent units from clipping into each other meaning, they can't
   walk through each other and would essentially block a path, but have the AI intelligently move themselves out of the
   way to prevent stuck").

   Every unit that walks has a round body on the ground (a radius in tiles, from its size: a person 0.28, a child or a
   dog smaller, a champion or a great beast bigger, never past 0.6 so a melee blow still reaches it). A step that would
   take a body into another is cut to the part that slides past it (round the other's side); a step straight into
   someone turns to the freer side to go round. What is left of an overlap (a knock-back, a leap's landing, two set down
   on one spot) is pushed apart, the lighter one moving more.

   The give-way rules (`sim/run.js` for the sim's units, `view/crowd.js` for the view's walkers) are written once here:
   who yields to whom (`rank`), a swap (two friends nose to nose squeeze past shoulder to shoulder, `squeeze`), a
   re-plan round anyone standing still (`occupied`), and the last resort (a unit held up too long walks through its
   friends for a moment, then through anyone, so nothing is ever stuck for good).

   This file is pure: no random numbers and no state of its own, so the sim stays deterministic and seeded; the view
   uses the same numbers on its own copies. */

export const BODY = {
  on: true,
  r: .28,            // a grown person's radius, in tiles (a tile is about two paces)
  min: .14, max: .6, // the smallest and the largest body (the largest still within every melee reach: a rogue's 1.1 x .8)
  tol: .03,          // overlap allowed before a step is cut (the rounding of one tick's move)
  push: .8,          // the share of an overlap pushed apart in one tick
  squeeze: .7,       // two friends passing in a narrow place (a bridge, a door): shoulder to shoulder, turned sideways (this much of the gap)
  swapT: .45,        // nose to nose this long (each held by the other): they squeeze past
  planT: .6,         // held up this long: plan again, round anyone standing still
  ghostT: 2.6,       // held up this long out of a fight: walk through friends for a moment (the last resort)
  ghostAllT: 5,      // and this long: through anyone
  fightGhostT: 10,   // in a fight a monster held behind its own waits much longer (it takes a free side meanwhile)
  ghostDur: 1.2,     // how long the last resort lasts
  occCost: 7,        // a cell where someone stands still, when planning round them
  sideT: .8          // head on round someone, the side chosen is kept this long (the sim's walkers, iq-m5-171; the view keeps its own)
};

/* big bodies (M6.8, the user, 29 Nov: "monsters should not be limited to single cell size and be bigger if necessary"):
   in the north's dungeons a foe drawn more than twice a person's size (a master's great form, an elder giant, the Elder
   Stag) takes up the room it is drawn at: a radius past the old cap, a footprint a cell either side of its own that every
   path it takes must fit through (sim/path.js findPath foot), its whole width kept off the walls (sim/run.js tryMove), and
   every reach measured to its edge (sim/run.js dist reads `over`), so a sword still finds it and its blows still find the
   party. A passage narrower than its footprint is one it never enters (it waits at the mouth, said as its reason for
   standing). Only where run.where.north: the south's fights are as they were. */
export const BIG = {on: true, k: .36, max: 1.3, from: 2.05, wall: .85};
export function bigBody(run, e){
  if (!BIG.on || !run || !run.where || !run.where.north || run.scene || run.raid) return;
  const s = e.bodySize || sizeOf(e); if (s < BIG.from) return;
  const r = Math.min(BIG.max, BIG.k*s); if (r <= BODY.max) return;
  e.bodyR = r; e.over = r - BODY.max; e.foot = 1;
}
/* the drawn size of a unit, as view/world.js draws it (1 a grown person) */
export function sizeOf(e){
  if (e.bspec && e.big) return e.big;
  if (e.kind === 'boss') return 2;
  if (e.rank === 'champion') return 1.5;
  if (e.big) return e.big;
  if (e.cart) return 2.1;
  if (e.animal === 'horse') return 1.5;
  if (e.animal) return .5;
  if (e.small) return .75;
  return 1;
}
/* Math.hypot of two, to the last bit as the browser's own engine works it (the larger taken out, its two squares, the
   root), at a quarter of its cost: a raid of a hundred and more asks it millions of times */
export function hyp(x, y){ x = Math.abs(x); y = Math.abs(y); const m = x > y ? x : y; if (!(m > 0 && m < Infinity)) return Math.hypot(x, y); const a = x/m, b = y/m; return Math.sqrt(a*a + b*b)*m; }
/* a body's radius on the ground, in tiles */
export function bodyR(e){
  if (e.bodyR) return e.bodyR;
  const r = BODY.r*sizeOf(e);
  return r < BODY.min ? BODY.min : r > BODY.max ? BODY.max : r;
}
/* the side a unit fights on: heroes, townsfolk, escorts and captives together; foes and raiders on the other */
export const sideOf = e => e.team === 1 ? 1 : 0;
export const friends = (a, b) => sideOf(a) === sideOf(b);

/* a step (dx, dy) for the body e among others (each {x, y} with its radius from rOf), cut so it never goes into anyone:
   the part toward a body it would overlap is taken off (it slides past round them); a step straight into someone turns
   to the freer side (open(x, y) says whether ground is walkable; a tie goes by the unit's own id, so it is the same
   every time). skip(o) leaves a body out (the last resort, a body that is not there); minOf(o) its distance, if not the
   two radii; idOf(e) a number for the tie (else e.id); side(e, q, s) the side to go round q on, given the one chosen (the view's, to hold it). Returns [dx, dy, hit] (hit the first body that held the step, or null). */
export function stepAround(e, dx, dy, others, o){
  const st = hyp(dx, dy); if (st < 1e-7) return [dx, dy, null];
  const re = o.rOf(e), eid = o.idOf ? o.idOf(e) : (e.id | 0); let mx = dx, my = dy, hit = null, turned = false;
  if (others.length > 6){ const lim = re + BODY.max + st, F = o._f || (o._f = []); F.length = 0;      // (a long list: only those within a step's reach)
    for (let i = 0; i < others.length; i++){ const q = others[i], ox = q.x - e.x, oy = q.y - e.y; if (q !== e && ox < lim && ox > -lim && oy < lim && oy > -lim) F.push(q); } others = F; }
  for (let pass = 0; pass < 3; pass++){ let any = false;
    for (let i = 0; i < others.length; i++){ const q = others[i]; if (q === e) continue; const ox = q.x - e.x, oy = q.y - e.y;
      if (o.near){ const far = re + o.rOf(q) + st; if (ox > far || ox < -far || oy > far || oy < -far) continue; }      /* (minOf never past the two radii: out of reach, passed over before anything is asked of it) */
      if (o.skip && o.skip(q)) continue; const min = o.minOf ? o.minOf(e, q) : re + o.rOf(q), reach = min + st;
      if (ox > reach || ox < -reach || oy > reach || oy < -reach) continue;
      const ax = ox - mx, ay = oy - my; if (ax*ax + ay*ay >= (min - BODY.tol)*(min - BODY.tol)) continue;      // still clear after the step
      let l = hyp(ox, oy); let ux, uy; if (l < 1e-6){ const a = (eid*2.399) % (Math.PI*2); ux = Math.cos(a); uy = Math.sin(a); l = 1e-6; } else { ux = ox/l; uy = oy/l; }
      const along = mx*ux + my*uy; if (along <= 0) continue;      // moving apart (or round): let it
      mx -= along*ux; my -= along*uy; hit = hit || q; any = true;
      if (!turned && hyp(mx, my) < st*.35){      // head on: go round on the freer side
        turned = true; const cr = dx*uy - dy*ux; let s = Math.abs(cr) > st*.05 ? (cr > 0 ? 1 : -1) : (eid % 2 ? 1 : -1);
        if (o.side) s = o.side(e, q, s);      // (the view keeps the side it chose round someone for a moment, so a walker never wavers left and right: view/crowd.js, iq-m5-083; the sim passes none)
        const free = k => !o.open || o.open(e.x - uy*k*(re + .3), e.y + ux*k*(re + .3));
        if (!free(s) && free(-s)) s = -s;
        mx += -uy*s*st*.75; my += ux*s*st*.75; }
    }
    if (!any) break; }
  // what still goes deeper into anyone is dropped
  for (let i = 0; i < others.length; i++){ const q = others[i]; if (q === e) continue; const ox = q.x - e.x, oy = q.y - e.y;
    if (o.near){ const far = re + o.rOf(q) + st; if (ox > far || ox < -far || oy > far || oy < -far) continue; }
    if (o.skip && o.skip(q)) continue; const min = o.minOf ? o.minOf(e, q) : re + o.rOf(q);
    if (ox > min + st || ox < -min - st || oy > min + st || oy < -min - st) continue;
    const ax = ox - mx, ay = oy - my, before = ox*ox + oy*oy, after = ax*ax + ay*ay;
    if (after < (min - BODY.tol)*(min - BODY.tol) && after < before - 1e-9){ return [0, 0, hit || q]; } }
  return [mx, my, hit];
}

/* who gives way (the higher keeps its way): a cart, then someone carrying the wounded (or a fighter holding the front line in a fight, on purpose), then the leader of a party, then anyone walking with a purpose, then
   anyone standing about; someone at work, seated or held (a cage, a set piece) does not move at all (Infinity) */
export const RANK = {fixed: Infinity, cart: 5, carrying: 4, hold: 4, leader: 3, walking: 2, idle: 1};

/* a uniform-grid spatial hash for many bodies (the view's crowds): cells of `cell` tiles; near(x, y, r) the bodies
   whose cells touch the square round (x, y) */
export class BodyHash {
  constructor(cell){ this.cell = cell || 1.5; this.m = new Map(); this.used = []; }
  clear(){ for (const a of this.used) a.length = 0; this.used.length = 0; if (this.m.size > 4096) this.m.clear(); }      // (the cells' lists kept for the next frame)
  key(cx, cy){ return ((cx + 1024) & 4095)*4096 + ((cy + 1024) & 4095); }      // (a small whole number: the map hashes it fast; a wrap far off only adds a few to check)
  add(b){ const k = this.key(Math.floor(b.x/this.cell), Math.floor(b.y/this.cell)); let a = this.m.get(k); if (!a) this.m.set(k, a = []); if (!a.length) this.used.push(a); a.push(b); }
  near(x, y, r, out){ out = out || []; out.length = 0; const c = this.cell, x0 = Math.floor((x - r)/c), x1 = Math.floor((x + r)/c), y0 = Math.floor((y - r)/c), y1 = Math.floor((y + r)/c);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++){ const a = this.m.get(this.key(cx, cy)); if (a) for (let i = 0; i < a.length; i++) out.push(a[i]); }
    return out; }
}
