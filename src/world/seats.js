/* Seats everywhere (iq-m5-068, the user, Round 12 notes: "anyone may sit on any seat"). One registry, read by every
   view that walks people (the towns, the Guild Quarter, the forward camps): each seat-like thing in the World Builder's
   catalogue says where a person sits on it (its sitting spots, in its own cells as built, before its turn) and which
   way they face (its front as placed, away from its middle for a fountain's rim, or turned to what is near for a stool,
   a log or a stump). From a laid-out map the registry finds every spot (seatsOf), and a book (SeatBook) hands them out
   one to a person, so two never sit on one; a spot is let go when its sitter gets up.

   Nothing here is random and nothing reaches the sim: the views decide who sits and when (src/view/seating.js), and
   the sim's own seats (a road scene's beats) are untouched. No DOM: the policing reads it (tools/police/seats.mjs). */
import { CATALOGUE, footOf, frontOf, rotOf, DIRS } from './catalogue.js';
import { LONG_IDS } from '../view/longprops.js';      /* (furniture that spans cells, U9 in R1) */
import { pieceKey, segN, segAt } from '../view/steady.js';
import { MORE } from './more/index.js';      /* (twice the art, 15 Dec: a new seat's own record) */      // a piece's depth as the view draws it (iq-m5-341)

/* A seat: spots [[u, v], ...] in the thing's cells as built; ring {c: [u, v], r, n} for a round rim (n spots round it);
   face 'front' (the way its front faces), 'out' (away from its middle), 'any' (turned at the time to what is near);
   rest: 1 a seat with a back to lean on (a bench, a settle, a pew, a chair, a throne), which hides a sitter whose back is
   turned to the eye; a seat without one (a log, a stump, a stool, a rim) never does: whoever sits on it is drawn over it,
   seen from either side (iq-m5-285, the user: "they sit beside or in front of them, off the seat");
   h the seat's height in pixels, at a sitter's hip (src/world/rules.js BODY.seat: 7 of a 30 pixel person, 6 of the 25 pixel one since iq-m5-137; a stool,
   a log or a rim a pixel or two either side); what it is, in words for the checks */
export const SEATS = {
  // the 3D street and garden seats (src/view/propart.js), built facing -y (their backs to +y)
  bench: {spots: [[.5, .5], [1.5, .5]], face: 'front', h: 7, rest: 1, what: 'a park bench, room for two'},
  stonebench: {spots: [[.5, .5], [1.5, .5]], face: 'front', h: 7, what: 'a stone bench, room for two'},
  settle: {spots: [[.5, .5]], face: 'front', h: 7, rest: 1, what: 'a settle by a door or a fire'},
  pew: {spots: [[.5, .5], [1.5, .5]], face: 'front', h: 7, rest: 1, what: 'a chapel pew, room for two'},
  chair: {spots: [[.5, .5]], face: 'front', h: 7, rest: 1, what: 'a chair at a table'},
  // the living rooms' (iq-m5-336a): the high-backed settle by the hearth, an armchair, the fireside bench, a wing chair, a trestle bench
  hisettle: {spots: [[.5, .5], [1.5, .5]], face: 'front', h: 7.2, rest: 1, what: 'a high-backed settle, room for two by the fire'},
  armchair: {spots: [[.5, .5]], face: 'front', h: 7.2, rest: 1, what: 'a high-backed chair with arms'},
  firebench: {spots: [[.5, .5], [1.5, .5]], face: 'any', h: 7.2, what: 'a low bench by the fire'},
  hearthchair: {spots: [[.5, .5]], face: 'front', h: 7.2, rest: 1, what: 'a cushioned wing chair by the hearth'},
  trestlebench: {spots: [[.5, .4], [1.5, .4]], face: 'front', h: 6.4, what: 'a bench at the trestle board'},
  logseat: {spots: [[.5, .5], [1.5, .5]], face: 'any', h: 6, what: 'a log rolled up to sit on'},
  bonebench: {spots: [[.5, .5], [1.5, .5]], face: 'any', h: 6, what: 'a driftwood plank on two whale\'s vertebrae'},
  stumpseat: {spots: [[.5, .5]], face: 'any', h: 6, what: 'a sawn stump to sit on'},
  // the low rim of a small fountain (a big one's basin stands too high for a seat, at a person's waist: none there)
  fountain_small: {ring: {c: [1, 1], r: 1.12, n: 4, a0: Math.PI/4}, face: 'out', h: 7, what: 'the rim of a small fountain'},
  // indoors and at a camp, the sprites (src/gfx/atlas): a bench and a stool by a table, the sauna's bench, a log and a stump
  f_bench: {spots: [[.5, .5]], face: 'any', h: 7, what: 'a bench'},
  f_stool: {spots: [[.5, .5]], face: 'any', h: 6, what: 'a stool'},
  f_sauna_bench: {spots: [[.5, .5]], face: 'front', h: 8, what: 'a sauna bench'},
  f_log: {spots: [[.5, .5]], face: 'any', h: 6, what: 'a fallen log'},
  f_stump: {spots: [[.5, .5]], face: 'any', h: 7, what: 'a stump'},
  // a seat of state (iq-m5-155: every piece of furniture used): the lord's throne in a castle or a court, the great hall's high seat
  f_throne: {spots: [[.5, .5]], face: 'any', h: 8, rest: 1, what: 'a throne'},
  gloryseat: {spots: [[1, .55]], face: 'front', h: 8, what: 'a guild master\'s high seat'},
  // the high table's own (iq-m5-321): the Guild Master's plainer high-backed chair beside the high seat; a small child's raised chair at the family's side table
  masterchair: {spots: [[.5, .5]], face: 'front', h: 7, rest: 1, what: 'the Guild Master\'s chair at the high table'},
  famchair: {spots: [[.5, .5]], face: 'front', h: 7.8, rest: 1, what: 'a carved chair at the family\'s own table'},
  sofa: {spots: [[.5, .5], [1.5, .5]], face: 'front', h: 7.6, rest: 1, what: 'a velvet sofa before the family\'s hearth, room for two'},      /* (iq-m5-336m) */
  highchair: {spots: [[.5, .5]], face: 'front', h: 9, rest: 1, child: true, what: 'a child\'s raised chair at table'},      /* (child: raised past a grown sitter's hip on purpose, so a toddler sits up at the table) */
  // a feast's long bench, a place at every cell, turned to its table (iq-m5-320, view/propart.js feastBench)
  // furniture that spans cells (U9 in R1, view/longprops.js): a place at every cell, each at its own depth
  ...Object.fromEntries(LONG_IDS.filter(id => /^(backbench|pew|logseat)/.test(id)).map(id => { const n = +id.match(/\d+$/)[0], k = id.replace(/\d+$/, '');
    return [id, {spots: Array.from({length: n}, (_, j) => [j + .5, .5]), face: k === 'logseat' ? 'any' : 'front', h: k === 'logseat' ? 6 : 7, per: 1, rest: k === 'logseat' ? undefined : 1,
      what: {backbench: `a high-backed bench, room for ${n}`, pew: `a pew, room for ${n}`, logseat: `a long log by the fire, room for ${n}`}[k]}]; })),
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map(n => ['feastbench' + n, {spots: Array.from({length: n}, (_, k) => [k + .5, .5]), face: 'any', h: 6, per: 1, what: `a long bench at a feast's table, room for ${n}`}]))};      // (another guild's great hall, iq-m5-276)
/* what a sitter turns to when the seat has no front of its own: the nearest of these within reach */
/* a table one eats or drinks at */
export const TABLES = /^(f_table|longtable|trestleboard|bx_pubtable|barcounter\d|feasttable\d|hightable\d|hx_messboard)$/;
export const FOCUS = /^(f_table|f_desk|f_maptable|longtable|trestleboard|bx_pubtable|bx_servery|barcounter\d|feasttable\d|hightable\d|hx_messboard|f_hearth|f_stove|campfire|f_cookfire|firepit|fountain|fountain_small|fountain_grand|well|f_altar|cookpot|loom|spinwheel)$/;
export const SEAT_TUNE = {fwd: .1, focusR: 2.6};
/* a thing that looks like a seat by its name must be in SEATS (the policing's check) */
export const SEAT_LIKE = /^(?!bld_).*((?<!work|oil)bench|stool|settle(?!r)|chair|pew|seat|f_log$|f_stump$)/;      // (a building's catalogue entry, such as the seats' great hall, is never a seat; nor a workbench or an oiling bench)
export const isSeat = id => !!SEATS[id];

const turnPt = (u, v, rot, W, H) => rot === 1 ? [v, W - u] : rot === 2 ? [W - u, H - v] : rot === 3 ? [H - v, u] : [u, v];
/* the screen: a dir's facing (1 right, -1 left) and whether the eye sees the sitter's back */
export const fcOf = dir => dir === 1 || dir === 2 ? 1 : -1;
export const backOf = dir => dir === 2 || dir === 3;

/* every spot on one placed thing {type, x, y, v, w, h} (a model) or a sprite prop {type, x, y, face}; each spot {x, y}
   where the sitter is, dir (0 +y, 1 +x, 2 -y, 3 -x; null to be turned at the time), cell [cx, cy], key (the thing's own
   draw order, so the sitter is drawn just in front of it, or just behind a back turned to the eye), of (the thing) */
export function spotsOf(t, model){
  const S = SEATS[t.type]; if (!S) return [];
  const out = [];
  if (model){ const e = CATALOGUE[t.type], f0 = (e && e.foot) || [1, 1], rot = rotOf(t.type, t.v), [w, h] = footOf(t.type, t.v), key0 = pieceKey(t.x, t.y, w, h, t.dk);      /* (t.dk: a chair drawn up to a long table, its sitter drawn behind the board, iq-m5-321) */
    const pts = S.ring ? Array.from({length: S.ring.n}, (_, k) => { const a = (S.ring.a0 || 0) + k/S.ring.n*Math.PI*2; return [S.ring.c[0] + Math.cos(a)*S.ring.r, S.ring.c[1] + Math.sin(a)*S.ring.r, a]; }) : S.spots;
    for (const p of pts){ const [u, v] = turnPt(p[0], p[1], rot, f0[0], f0[1]); let dir = null;
      if (S.face === 'front') dir = frontOf(t.type, t.v);
      else if (S.face === 'out'){ const [cu, cv] = turnPt(S.ring ? S.ring.c[0] : f0[0]/2, S.ring ? S.ring.c[1] : f0[1]/2, rot, f0[0], f0[1]), dx = u - cu, dy = v - cv; dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); }
      const x = t.x + u, y = t.y + v, sn = S.per ? segN(t.type, w, h) : 0, key = sn ? pieceKey(...segAt(t.x, t.y, w, h, sn, x, y), t.dk) : S.per ? Math.floor(x) + Math.floor(y) + 1 - .01 : key0;      /* (a long bench: each place at its own cell's depth, so a diner on the far side is behind the board, iq-m5-320; a bench drawn in two-cell sections, at its section's, so a diner is drawn after the section they sit on, 412) */
      out.push({x, y, dir, cell: [Math.floor(x), Math.floor(y)], key, of: t, type: t.type, out: S.face === 'out', h: S.h, rest: !!S.rest, own: t.own || null}); } }
  else { const x = Math.floor(t.x), y = Math.floor(t.y), key = t.x + t.y - (t.solid ? 0 : .6) + (t.dk || 0);
    const dir = S.face === 'front' && t.face != null ? t.face : S.face === 'front' && t.flip != null ? (t.flip ? 1 : 0) : null;
    out.push({x: x + .5, y: y + .5, dir, cell: [x, y], key, of: t, type: t.type, h: S.h, rest: !!S.rest, own: t.own || null}); }
  return out; }

/* every seat on a map: d (its grid: tiles, block, W, H, props), objs (its 3D things, the sprites drawn in 3D among them
   with .from) and an optional test(x, y) of where people may sit (a hall's rooms, a town's ground). The sprites drawn
   as a 3D model (p.r3) are found through their model. A spot is kept only where a person can get to it: a free floor
   cell in front of it (or beside it), its approach. */
export function seatsOf(d, objs, o){
  o = o || {}; const W = d.W, H = d.H, out = [], free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && (d.tiles[y*W + x] === 1 || d.tiles[y*W + x] === 3) && !d.block[y*W + x] && !(o.taken && o.taken(x, y));
  const shut = [], add = (s) => { if (o.test && !o.test(s.cell[0], s.cell[1])) return;
    // the approach: the cell the seat faces, else the free cell beside it nearest its front, else (a soft seat) its own
    const [cx, cy] = s.cell, tries = s.dir != null ? [DIRS[s.dir], DIRS[(s.dir + 1) & 3], DIRS[(s.dir + 3) & 3], DIRS[(s.dir + 2) & 3]] : DIRS;
    // (o.walk: only a cell one can walk to, iq-m5-351: a bench whose only free side was closed in by other furniture was
    // sat at by someone who then stood walled in)
    const walk = (x, y) => !o.walk || o.walk(x, y);
    let ap = null; for (const [dx, dy] of tries){ const x = cx + dx, y = cy + dy; if (free(x, y) && walk(x, y) && !(s.of && inThing(s.of, x, y))){ ap = [x + .5, y + .5]; break; } }
    if (!ap && !d.block[cy*W + cx] && walk(cx, cy)) ap = [cx + .5, cy + .5];
    if (!ap){ if (s.of) shut.push(s); return; } s.ap = ap; s.id = out.length; out.push(s); };
  for (const t of objs || []) if (SEATS[t.type]) for (const s of spotsOf(t, true)) add(s);
  for (const p of d.props || []) if (SEATS[p.type] && !p.r3) for (const s of spotsOf(p, false)) add(s);
  // the inner place of a booth or a wall bench: reached by sliding along from the place beside it (437)
  for (const s of shut){ const q = out.find(q => q.of === s.of && Math.hypot(q.x - s.x, q.y - s.y) < 1.3 && Math.abs(Math.floor(q.ap[0]) - Math.floor(s.x)) < 2 && Math.abs(Math.floor(q.ap[1]) - Math.floor(s.y)) < 2); /* (one place along and no further: nobody slides the length of a bench to a seat walled in, 437) */ if (q){ s.ap = q.ap.slice(); s.id = out.length; out.push(s); } }
  // a seat with no front of its own turns to what is near it (a table, the hearth, a fire, a fountain), else to the eye
  const foci = []; for (const p of d.props || []) if (FOCUS.test(p.type)) foci.push([Math.floor(p.x) + .5, Math.floor(p.y) + .5, p.type]);
  for (const t of objs || []) if (FOCUS.test(t.type)) foci.push([t.x + t.w/2, t.y + t.h/2, t.type, Math.max(t.w, t.h) >= 3 ? [t.x, t.y, t.w, t.h] : null]);      // (a long table, iq-m5-320: faced at its nearest point, not its middle)
  if (o.foci) for (const f of o.foci) foci.push(f);
  for (const s of out){ if (s.dir != null) continue; let best = null, bd = SEAT_TUNE.focusR;
    for (const [fx0, fy0, ft, R] of foci){ const fx = R ? Math.max(R[0], Math.min(R[0] + R[2], s.x)) : fx0, fy = R ? Math.max(R[1], Math.min(R[1] + R[3], s.y)) : fy0, dd = Math.hypot(fx - s.x, fy - s.y); if ((dd > .3 || R) && dd < bd){ bd = dd; best = [fx, fy, ft]; } }
    s.focus = best; s.focusType = best && best[2] || null; if (best){ const dx = best[0] - s.x, dy = best[1] - s.y; s.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); } else s.dir = ((s.cell[0]*7 + s.cell[1]*13) >>> 0) % 2; }
  // a chair or a bench drawn up to a table: its table is what it faces, so it is a seat at table (a meal's; every table since
  // 437: a bench or a booth, whose way is its own, was never one but at the high table, so nobody sat down to eat at them)
  for (const s of out){ if (s.focus || s.dir == null) continue; const [dx, dy] = DIRS[s.dir], x = s.cell[0] + dx, y = s.cell[1] + dy;
    const t = (objs || []).find(o => TABLES.test(o.type) && x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)) || (d.props || []).find(o => !o.r3 && TABLES.test(o.type) && Math.floor(o.x) === x && Math.floor(o.y) === y); if (t){ s.focus = [x + .5, y + .5, t.type]; s.focusType = t.type; } }
  // where the sitter is drawn: a little forward of the seat's middle, towards its front (the knees over the edge)
  for (const s of out){ const [dx, dy] = DIRS[s.dir]; s.sx = s.x + dx*SEAT_TUNE.fwd; s.sy = s.y + dy*SEAT_TUNE.fwd;
    s.dk = (backOf(s.dir) && s.rest ? s.key - .03 : s.key + .03) - (s.sx + s.sy); s.fc = fcOf(s.dir); s.back = backOf(s.dir); }
  return out; }
const inThing = (t, x, y) => t.w != null && x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h;

/* the book of who sits where: one person a spot, a spot let go when they get up; found by a coarse grid (8 cells) */
export class SeatBook {
  constructor(spots){ this.spots = spots || []; this.by = new Map(); this.who = new Map(); this.grid = new Map();
    for (const s of this.spots){ const k = (s.cell[0] >> 3) + ',' + (s.cell[1] >> 3); let L = this.grid.get(k); if (!L) this.grid.set(k, L = []); L.push(s); } }
  get size(){ return this.spots.length; }
  /* the nearest free spot within R cells of (x, y) that ok(s) allows, or null; nearest first, ties by id */
  /* (a seat kept for one person, s.own, iq-m5-321: offered only to them, by who) */
  near(x, y, R, ok, who){ let best = null, bd = R*R; const gx0 = (Math.floor(x - R)) >> 3, gx1 = (Math.floor(x + R)) >> 3, gy0 = (Math.floor(y - R)) >> 3, gy1 = (Math.floor(y + R)) >> 3;
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++){ const L = this.grid.get(gx + ',' + gy); if (!L) continue;
      for (const s of L){ if (this.by.has(s.id) || (s.own && s.own !== who)) continue; const dx = s.x - x, dy = s.y - y, dd = dx*dx + dy*dy; if (dd < bd && (!ok || ok(s))){ bd = dd; best = s; } } }
    return best; }
  /* every free spot within R of (x, y) */
  all(x, y, R, ok, who){ const out = [], gx0 = (Math.floor(x - R)) >> 3, gx1 = (Math.floor(x + R)) >> 3, gy0 = (Math.floor(y - R)) >> 3, gy1 = (Math.floor(y + R)) >> 3;
    for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++){ const L = this.grid.get(gx + ',' + gy); if (!L) continue;
      for (const s of L) if (!this.by.has(s.id) && !(s.own && s.own !== who) && Math.hypot(s.x - x, s.y - y) <= R && (!ok || ok(s))) out.push(s); }
    return out; }
  claim(s, id){ if (!s || this.by.has(s.id) && this.by.get(s.id) !== id || (s.own && s.own !== id)) return false; this.free(id); this.by.set(s.id, id); this.who.set(id, s); return true; }
  free(id){ const s = this.who.get(id); if (s){ this.by.delete(s.id); this.who.delete(id); } }
  of(id){ return this.who.get(id) || null; }
  taken(s){ return this.by.has(s.id); }
}
for (const [id, e] of Object.entries(MORE)) if (e.seat) SEATS[id] = e.seat;      /* (twice the art, 15 Dec) */
