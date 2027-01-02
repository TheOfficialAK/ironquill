/* The World Builder engine's placer (iq-m5-034): the one kernel every view builds through. A placer is made over a
   view's grid (a road scene, a dungeon floor, the hall, a town) and puts things on it by the catalogue
   (src/world/catalogue.js): it checks the footprint (turned with its variant), the ground, the cells already taken,
   the cells kept clear (doorways, walks, the road), reserved ground (a clearing, a set piece, a work site), spacing
   from others of its kind and from other lights, no repeat side by side, and any check the caller adds (a room that
   must stay walkable); and it says why when it refuses. Nothing skips the checks: a thing that must stand where
   others may not names a reason from the rules (src/world/rules.js REASONS), which lifts only the checks it names.
   It takes no random numbers of its own: the caller's stream (sim layouts) or a hash (views) chooses, so a layout
   replays exactly. Every placement goes in a ledger the policing reads (tools/police/world.mjs). No DOM. */
import { entry, blockOf, footOf, lightOf, isLow, DIRS, faced, lookOf, rotOf, rotsToward, mirrorOf, frontOf, blankBack } from './catalogue.js';
import { REASONS } from './rules.js';
import { ruleBreak, ruleHelpers } from './placerules.js';      // the atlas's rules, for a grid that names its zone (place2)
import { pieceRules } from './atlasrules.js';
/* a ring's pieces by their place in the run (P.ring, iq-m5-336b): 'fence' a look of its own (view/propart.js fence, from 128:
   bit 2 along y, 3 a post at its start, 4 a post at its end, 5-6 the rails' wood and wear); 'wall_lo' a field's rubble
   wall (view/propart.js rubbleWall: bits 0-1 how it has been kept, 4-7 whose hand laid it, from 1), its turn by side */
const rh = (x, y, k) => { let h = Math.imul(x + 41, 374761393) ^ Math.imul(y + 23, 668265263) ^ Math.imul(k + 5, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
export const RUN_RING = {
  fence: (x, y, vert, i, prev, next) => 4096 | (vert ? 1 << 10 : 0) | 128 | (vert ? 4 : 0) | (!prev || i % 3 === 0 ? 8 : 0) | (!next ? 16 : 0) | ((rh(x, y, 1) % 4) << 5),      /* (faced, iq-m5-360: a bare 128+ read as turned on every side) */
  wall_lo: (x, y, vert, i) => 4096 | (vert ? 1 << 10 : 0) | (1 + rh(x, y, 2) % 8) << 4 | [0, 1, 0, 2, 0, 1, 0, 3][(i*3 + (rh(x, y, 2) >> 4) % 2) % 8]};


const FLOOR = 1;
const RULE_WHY = new Set(['anchor', 'clearance', 'away', 'doorway', 'split', 'seat']);      // (the atlas's rules' refusals, src/world/placerules.js)
/* G: {W, H, tiles, used, block, props, objs, decals, deco, keep, road, res, open(i), soil(i), view}; soil(i): the ground grows
   things (a town's planks do not: iq-m5-086);
   used/block/keep/road/res are per-cell arrays (keep may be a Set of cell indices); open(i) says the ground takes a
   thing (default: a floor cell) */
export function placer(G){
  const at = (x, y) => x < 0 || y < 0 || x >= G.W || y >= G.H ? -1 : y*G.W + x;      // (read from G each time: a town's grid may grow, src/world/grow.js)
  const kept = i => G.keep ? (G.keep.has ? G.keep.has(i) : !!G.keep[i]) : false;
  const open = G.open || (i => G.tiles[i] === FLOOR);
  const P = {G, at, why: null, ledger: [], refused: {}, lights: [], moved: [], breaches: [], breach: null};
  /* (place2) who stands on each cell, for the atlas's rules: G.own may be seeded by the caller (a finished floor's pieces) */
  const own = G.own || (G.own = new Map()), taken = i => !!(G.used && G.used[i]) || own.has(i);
  const RH = G.zone ? ruleHelpers(G, at, G.ruleOpen || open, taken, i => own.get(i) || null) : null;      /* (G.ruleOpen, place10: the rules read a room's whole floor where the placer itself keeps ways clear: the grand camp) */
  const ownFace = G.ownFace || (G.ownFace = new Map());
  const owns = (x, y, w, h, id, f) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0) continue; if (id){ own.set(i, id); if (f != null) ownFace.set(i, f); else ownFace.delete(i); } else { own.delete(i); ownFace.delete(i); } } };
  const lift = o => { if (!o || !o.why) return null; const R = REASONS[o.why]; if (!R) throw new Error(`placer: no reason "${o.why}" in the rules`); return R.lifts; };
  /* the ledger's entries of one kind, indexed as the ledger grows (rebuilt when it was cut back or an entry undone), so
     the spacing and repeat checks read only their own kind: a great city places thousands (view/citymap.js METRO) */
  let IX = new Map(), ixN = 0, ixLast = null;
  const ofKind = id => { const L = P.ledger; if (ixN > L.length || (ixN && L[ixN - 1] !== ixLast)){ IX = new Map(); ixN = 0; }
    for (; ixN < L.length; ixN++){ const q = L[ixN]; let a = IX.get(q.id); if (!a) IX.set(q.id, a = []); a.push(q); } ixLast = ixN ? L[ixN - 1] : null; return IX.get(id) || []; };
  /* why (x, y) will not take id (variant v), or null when it will */
  P.fits = (id, x, y, v, o) => {
    o = o || {}; const L = lift(o) || [], [w, h] = o.foot || footOf(id, v), E = entry(id);
    if (!E && !o.any) return 'unknown';
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0) return 'out';
      if (!(o.water ? G.tiles[i] === 2 || (E && E.wet && open(i)) : open(i)) && !L.includes('ground')) return 'ground';
      if (G.soil && E && E.g === 'nature' && !G.soil(i, E) && !L.includes('ground')) return 'ground';      // (iq-m5-086: nothing grows through a deck, a pier or a boardwalk, nor pokes up over one)
      if (G.used && G.used[i] && !L.includes('taken')) return 'taken';
      if (kept(i) && !L.includes('kept')) return 'kept';
      if (G.road && G.road[i] && !o.road && !L.includes('road')) return 'road';
      if (G.res && G.res[i] && G.res[i] !== o.into && !L.includes('reserved')) return 'reserved'; }
    const sp = o.space != null ? o.space : E && E.space;
    if (sp) for (const q of ofKind(id)) if (q.id === id && Math.hypot(q.x + q.w/2 - x - w/2, q.y + q.h/2 - y - h/2) < sp) return 'spacing';
    if (o.lightGap && lightOf(id) != null) for (const [lx, ly] of P.lights) if (Math.hypot(lx - x - .5, ly - y - .5) < o.lightGap) return 'light spacing';
    if (o.noRepeat || E && E.solo) for (const q of ofKind(id)) if (q.id === id && q.x <= x + w && x <= q.x + q.w && q.y <= y + h && y <= q.y + q.h) return 'repeat';
    if (o.test){ const r = o.test(x, y, w, h); if (r) return r === true ? 'test' : r; }
    if (RH && !L.includes('rules')){ const r = ruleBreak(G, RH, id, x, y, w, h, v, o.faceDir); if (r){ if (!G.ruleSoft || P.strict) return r; P.breach = r; } else if (G.hardOnly){ G.hardOnly = false; try { P.breach = ruleBreak(G, RH, id, x, y, w, h, v, o.faceDir); } finally { G.hardOnly = true; } } }      // (a spot kept clear but still against the atlas's own rule is reported)      // (G.ruleSoft: a layout drawn up by hand whose breaches are reported, not refused: sim/hallgrid.js)      // the atlas's rules (src/world/placerules.js)
    return null; };
  /* facing (30 Oct, the user: "there should be more than 1 direction it faces"): the way a thing at (x, y) over w x h
     should face, as a vector, or null where nothing says. mode: a way (0 +y, 1 +x, 2 -y, 3 -x), a point [x, y] to face,
     'centre' (the context's middle: P.within), 'lane' (the nearest street, road or kept walk), 'wall' (its back to the
     nearest wall). No random numbers: the nearest by distance, ties by the order the cells are read */
  const laneAt = i => G.lane ? G.lane(i) : !!(G.road && G.road[i]) || kept(i), wallAt = i => G.tiles[i] === 0;
  const nearest = (x, y, w, h, f, R) => { const cx = x + w/2, cy = y + h/2;
    for (let r = 1; r <= R; r++){ let best = null, bd = 1e9; for (let yy = y - r; yy < y + h + r; yy++) for (let xx = x - r; xx < x + w + r; xx++){ if (xx > x - r && xx < x + w + r - 1 && yy > y - r && yy < y + h + r - 1) continue;
        const i = at(xx, yy); if (i < 0 || !f(i)) continue; const d = Math.hypot(xx + .5 - cx, yy + .5 - cy); if (d < bd - 1e-9){ bd = d; best = [xx + .5 - cx, yy + .5 - cy]; } }
      if (best) return best; } return null; };
  /* the pull of the cells f marks within R of the footprint (each by 1/d^2): undefined when there are none, null when they
     stand evenly all round (the middle of a street: nothing to turn to) */
  const pull = (x, y, w, h, f, R) => { const cx = x + w/2, cy = y + h/2; let sx = 0, sy = 0, tot = 0;
    for (let yy = y - R; yy < y + h + R; yy++) for (let xx = x - R; xx < x + w + R; xx++){ if (xx >= x && xx < x + w && yy >= y && yy < y + h) continue; const i = at(xx, yy); if (i < 0 || !f(i)) continue;
      const dx = xx + .5 - cx, dy = yy + .5 - cy, d2 = dx*dx + dy*dy; sx += dx/d2; sy += dy/d2; tot += 1/Math.sqrt(d2); }
    if (!tot) return undefined; return Math.hypot(sx, sy) < .12*tot ? null : [sx, sy]; };
  P.aim = (mode, x, y, w, h) => { const cx = x + w/2, cy = y + h/2;
    if (typeof mode === 'number') return DIRS[mode & 3].slice();
    if (Array.isArray(mode)) return [mode[0] - cx, mode[1] - cy];
    if (mode === 'centre'){ if (P.ctx && P.ctx.centre){ const t = [P.ctx.centre[0] - cx, P.ctx.centre[1] - cy]; if (Math.hypot(t[0], t[1]) > .3) return t; } return P.aim('lane', x, y, w, h); }
    if (mode === 'lane'){ const t = pull(x, y, w, h, laneAt, 3); return t === undefined ? nearest(x, y, w, h, laneAt, 8) : t; }      // towards the open street round it; off it, the nearest
    if (mode === 'wall'){ const t = pull(x, y, w, h, wallAt, 2); return t ? [-t[0], -t[1]] : P.ctx && P.ctx.centre ? P.aim('centre', x, y, w, h) : null; }      // no wall near: it faces what it stands round
    return null; };
  P.ctx = null;
  /* place within a context (a square, a fair's clearing, a camp round its fire): {centre: [x, y], tag} */
  P.within = (ctx, fn) => { const was = P.ctx; P.ctx = ctx; try { return fn(); } finally { P.ctx = was; } };
  /* put id at (x, y): a sprite thing on its cell, a model on its footprint, a decal flat on the floor. Returns what was
     placed, or null (P.why says why). A thing with a front is turned to face its context: o.face names it (and may turn
     its footprint, the turns tried best first), else the catalogue's facing does (keeping the footprint asked for) */
  const put0 = (id, x, y, v, o) => {
    o = o || {}; v = v | 0; P.breach = null; const E0 = entry(id), mode = o.face !== undefined ? o.face : E0 && E0.front != null && E0.facing !== 'free' ? E0.facing : null;
    let want = null, face = null, flip = null;
    if (mode != null && E0 && E0.front != null){ const [w0, h0] = footOf(id, v); want = P.aim(mode, x, y, w0, h0);
      if (want && Math.hypot(want[0], want[1]) > 1e-6){
        if (E0.k === 'model'){ const base = rotOf(id, v), sq = !E0.foot || E0.foot[0] === E0.foot[1], rots = o.face !== undefined || sq ? [base, base + 1 & 3, base + 2 & 3, base + 3 & 3] : [base, base + 2 & 3];
          const order = rotsToward(id, lookOf(v), want[0], want[1], rots), look = lookOf(v); let first = null;
          for (const rt of order){ const vv = faced(look, rt), why = P.fits(id, x, y, vv, o); if (!why){ v = vv; first = null; break; } if (!first) first = why; if (RULE_WHY.has(why)) break; }      /* (place3: a piece the atlas's rules refuse is moved, never turned its back on the room to dodge them: the great hall's hearth faced its wall) */
          if (first){ P.why = first; P.refused[first] = (P.refused[first] || 0) + 1; return null; } }
        else { const f0 = E0.front, cand = E0.mirror ? [f0, mirrorOf(f0)] : [0, 1, 2, 3]; let bs = -1e9;
          for (const d of cand){ const s = DIRS[d][0]*want[0] + DIRS[d][1]*want[1]; if (s > bs + 1e-9){ bs = s; face = d; } } if (E0.mirror) flip = face !== f0; } } }
    const r = P.fits(id, x, y, v, face != null && o.faceDir == null ? Object.assign({}, o, {faceDir: face}) : o);
    if (r || (G.eye && blankBack(id, v) && G.eye(at(x, y)))){ const why = r || 'turned'; P.why = why; P.refused[why] = (P.refused[why] || 0) + 1; return null; }      /* (G.eye: the rooms seen into, where a plain back never faces the eye, 437) */
    const E = entry(id) || {k: 'sprite'}, [w, h] = o.foot || footOf(id, v), cells = [];
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) cells.push(at(xx, yy));
    let item;
    if (E.k === 'model' || E.k === 'building' || E.k === 'set'){
      item = {type: id, v, x, y, w, h}; const walk = o.walk || blockOf(id) === 'walk';
      for (const i of cells){ if (G.used) G.used[i] = 1; if (!walk && G.block && !o.noBlock) G.block[i] = 1; }
      if (isLow(id) && G.view !== 'city') item.low = true;
      if (o.in) item.in = o.in; if (o.birds) item.birds = o.birds; if (o.cond) item.cond = o.cond;
      if (G.objs) G.objs.push(item);
    } else if (E.k === 'decal' || E.k === 'ground'){
      item = o.dv == null ? {c: x, r: y, type: id} : {c: x, r: y, type: id, v: o.dv}; if (G.decals) G.decals.push(item);
      P.ledger.push({id, x, y, v, w: 1, h: 1, k: 'decal'}); return item;
    } else {
      const i = cells[0]; item = {type: id, x: (o.fx != null ? o.fx : x + .5), y: (o.fy != null ? o.fy : y + .5)};
      const solid = o.solid != null ? !!o.solid : blockOf(id) === 'solid';
      if (solid){ item.solid = true; if (G.block && !o.noBlock) G.block[i] = 1; }
      const L = o.light !== undefined ? o.light : lightOf(id); if (L != null && L !== false) item.light = L;
      if (o.extra) Object.assign(item, o.extra);
      if (face != null){ item.face = face; if (flip) item.flip = true; }
      if (G.used && !o.noUse) G.used[i] = 1; if (o.cond) item.cond = o.cond;
      if (G.props) G.props.push(item);
    }
    if (item.light) P.lights.push([x + .5, y + .5]);
    if (!o.noUse) owns(x, y, w, h, id, E.k === 'model' ? frontOf(id, v) : face);
    if (P.breach){ P.breaches.push({id, x, y, w, h, why: P.breach}); P.breach = null; }
    const q = {id, x, y, v, w, h, k: E.k, why: o.why || null, item}; if (P.ctx) q.ctx = P.ctx;
    if (mode != null && E0 && E0.front != null){ q.want = want; q.front = E0.k === 'model' ? frontOf(id, v) : face; q.mode = mode; }
    P.ledger.push(q);
    return item; };
  /* (place3) a layout drawn up by hand (the hall's rooms, sim/hallgrid.js) moves a piece the atlas's rules refuse to the
     nearest cell within G.relocate that takes it, rather than leave it out: the room keeps its furniture (what blocks a
     raid's way stays as much as it was), only where it stands follows the rules. P.moved lists each move */
  P.put = (id, x, y, v, o) => { const got = put0(id, x, y, v, o); if (got || !G.relocate || !RULE_WHY.has(P.why) || (o && o.moved)) return got;
    const why = P.why, R0 = G.relocate | 0;
    for (let rr = 1; rr <= R0; rr++){ const ring = []; for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === rr) ring.push([dx, dy]);
      ring.sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || a[1] - b[1] || a[0] - b[0]);
      for (const [dx, dy] of ring){ const o2 = Object.assign({}, o, {moved: true}); if (o && o.fx != null) o2.fx = o.fx + dx; if (o && o.fy != null) o2.fy = o.fy + dy;
        const g2 = put0(id, x + dx, y + dy, v, o2); if (g2){ const m = {id, from: [x, y], to: [x + dx, y + dy], why, view: G.view}; P.moved.push(m); if (MOVED.on) MOVED.list.push(m); return g2; } } }
    if (MOVED.on) MOVED.list.push({id, from: [x, y], to: null, why, view: G.view}); P.why = why; return null; };
  /* (place4) G.preferClean, a soft layout (towns: view/citymap.js): a piece whose spot breaks its atlas rule takes the
     nearest spot within two cells that meets it, and stays where it was asked only where none does, so nothing is
     dropped and nothing moves far. The trial puts leave the placer's refusal counts as they were */
  { const put1 = P.put; P.put = (id, x, y, v, o) => { const pc = G.preferClean, ok = (xx, yy) => pc === true || (typeof pc === 'function' && pc(at(xx, yy)));      // (a function: only cells it allows, e.g. a town's open sky, never a house's crowded rooms)
      if (!pc || !G.ruleSoft || P.strict || !RH || (o && o.moved)) return put1(id, x, y, v, o);
      const keep = Object.assign({}, P.refused); let got = null; P.strict = true;
      /* two tries: first a spot that meets every rule; then (G.hardOnly) one that at least keeps a seat's front, a doorway
         and a room whole, the atlas's own wall, clearance and distance rules let go: a woodpile no wall will take is
         never left before a bench */
      const near = (fine, tag) => { let g = put0(id, x, y, v, o); if (g) return g; const why = P.why; if (!RULE_WHY.has(why) || !fine(x, y, why)) return null;
        for (let rr = 1; rr <= 2; rr++){ const ring = []; for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === rr) ring.push([dx, dy]);
          ring.sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || a[1] - b[1] || a[0] - b[0]);
          for (const [dx, dy] of ring){ if (!fine(x + dx, y + dy, why)) continue; const o2 = Object.assign({}, o, {moved: true}); if (o && o.fx != null) o2.fx = o.fx + dx; if (o && o.fy != null) o2.fy = o.fy + dy;
            g = put0(id, x + dx, y + dy, v, o2); if (g){ const m = {id, from: [x, y], to: [x + dx, y + dy], why: tag, view: G.view}; P.moved.push(m); if (MOVED.on) MOVED.list.push(m); return g; } } }
        return null; };
      try { got = near((xx, yy, why) => ok(xx, yy) || why === 'seat', 'clean');      // (indoors only to clear a seat's front: a candle or a keg stepped aside, never a bed or a hearth moved)
        if (!got){ G.hardOnly = true; try { got = near((xx, yy, why) => ok(xx, yy) && ok(x, y), 'kept clear'); } finally { G.hardOnly = false; } } }
      finally { P.strict = false; for (const k in P.refused) if (!(k in keep)) delete P.refused[k]; Object.assign(P.refused, keep); }
      return got || put1(id, x, y, v, o); }; }
  /* take a placed thing back out (a check after placing failed) */
  /* (place5) the atlas rule a piece would break at (x, y), or null: asked before a choice (a scene's undergrowth), nothing
     placed or counted */
  P.ruleWhy = (id, x, y, v, o) => { if (!RH) return null; const [w, h] = (o && o.foot) || footOf(id, v | 0); return ruleBreak(G, RH, id, x, y, w, h, v | 0, o && o.faceDir); };
  P.undo = item => { const k = P.ledger.findIndex(q => q.item === item); if (k < 0) return; const q = P.ledger[k]; P.ledger.splice(k, 1);
    const list = q.k === 'model' || q.k === 'building' || q.k === 'set' ? G.objs : G.props, j = list ? list.lastIndexOf(item) : -1; if (j >= 0) list.splice(j, 1); owns(q.x, q.y, q.w, q.h, null);
    for (let yy = q.y; yy < q.y + q.h; yy++) for (let xx = q.x; xx < q.x + q.w; xx++){ const i = at(xx, yy); if (G.used) G.used[i] = 0; if (G.block) G.block[i] = 0; }
    if (item.light){ const li = P.lights.findIndex(([lx, ly]) => lx === q.x + .5 && ly === q.y + .5); if (li >= 0) P.lights.splice(li, 1); } };
  /* take something out that stood before this routine ran (round 8: a neighbour's yard thing beside a new hall), with a
     reason the rules know; the policing reads P.cleared */
  P.cleared = [];
  P.clear = (item, why) => { if (!REASONS[why]) throw new Error(`placer: no reason "${why}" in the rules`);
    const isObj = G.objs && G.objs.includes(item), list = isObj ? G.objs : G.props, j = list ? list.indexOf(item) : -1; if (j < 0) return false; list.splice(j, 1);
    const x = isObj ? item.x : Math.floor(item.x), y = isObj ? item.y : Math.floor(item.y), w = isObj ? item.w || 1 : 1, h = isObj ? item.h || 1 : 1;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0) continue; if (G.used) G.used[i] = 0; if (G.block) G.block[i] = 0; }
    owns(x, y, w, h, null); const k = P.ledger.findIndex(q => q.item === item); if (k >= 0) P.ledger.splice(k, 1);
    if (item.light){ const li = P.lights.findIndex(([lx, ly]) => lx === x + .5 && ly === y + .5); if (li >= 0) P.lights.splice(li, 1); }
    P.cleared.push({id: item.type, x, y, w, h, why}); return true; };
  /* the first cell within R of (x, y), nearest first, that takes id: for things that must stand by somewhere (a brazier
     at a gate, a notice board on the green) but not on what is already there */
  P.near = (id, x, y, v, o, R) => { const got = P.put(id, x, y, v, o); if (got) return got;
    for (let rr = 1; rr <= (R || 2); rr++){ const ring = []; for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === rr) ring.push([dx, dy]);
      ring.sort((a, b) => Math.hypot(...a) - Math.hypot(...b) || a[1] - b[1] || a[0] - b[0]);
      for (const [dx, dy] of ring){ const q = P.put(id, x + dx, y + dy, v, o); if (q) return q; } }
    return null; };
  /* scatter over cells: pick(x, y) names what (or null), at density (a chance the caller's stream rolls) */
  P.scatter = (cells, pick, density, roll, o) => { let n = 0; for (const [x, y] of cells){ if (roll() >= density) continue; const t = pick(x, y); if (t && P.put(t[0], x, y, t[1] || 0, o)) n++; } return n; };
  /* along a line of cells, one every `gap` cells or more by distance (corners included), never closer to another of its
     kind than the catalogue's spacing: lamps and avenue trees */
  P.avenue = (cells, make, gap, o) => { let last = null, n = 0; for (const [x, y] of cells){ if (last && Math.hypot(x - last[0], y - last[1]) < gap) continue; const t = make(x, y); if (!t) continue; if (P.put(t[0], x, y, t[1] || 0, Object.assign({}, o, t[2]))){ last = [x, y]; n++; } } return n; };
  /* round a rectangle (a hedge, a low wall, a fence), gaps left open; variant by side */
  /* (iq-m5-336b, the user: "no single-cell piece copied along a row"): a fence or a low wall is laid as a run, each piece
     told its place in it (RUN_RING: a fence's posts where a carpenter sets them, every third cell, at each end and either
     side of a gap, its rails on through the cells between, each length its own wood and wear; a low wall's courses
     varied stone by stone), never the one cell stamped round */
  P.ring = (R, id, gaps, v0, o) => { const gap = (x, y) => gaps.some(([gx, gy]) => gx === x && gy === y), run = RUN_RING[id];
    const side = cells => { cells.forEach(([x, y, vert], i) => { if (gap(x, y)) return; const prev = i > 0 && !gap(cells[i - 1][0], cells[i - 1][1]), next = i < cells.length - 1 && !gap(cells[i + 1][0], cells[i + 1][1]);
      P.put(id, x, y, run ? run(x, y, vert, i, prev, next) : (vert ? 4 : 0) + (v0 || 0), o); }); };
    const top = [], bot = [], lf = [], rt = []; for (let x = R.x; x < R.x + R.w; x++){ top.push([x, R.y, false]); bot.push([x, R.y + R.h - 1, false]); }
    for (let y = R.y + 1; y < R.y + R.h - 1; y++){ lf.push([R.x, y, true]); rt.push([R.x + R.w - 1, y, true]); }
    side(top); side(bot); side(lf); side(rt); };
  /* a stand of one kind of tree about a centre: the trees want their crowns clear of each other */
  P.grove = (cx, cy, r, pick, roll, o) => { let n = 0; for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++){ if (Math.hypot(x - cx, y - cy) > r || roll() > .45) continue; const t = pick(x, y); if (t && P.put(t[0], x, y, t[1] || 0, Object.assign({space: 1.5}, o))) n++; } return n; };
  /* wall dressing along a back wall (slots: the wall cells in order, face 'L' or 'R'): torches spread out (one every five
     or so, at least four apart), other pieces with a gap either side and never the same piece twice running. rnd is the
     caller's stream; returns the pieces in slot order */
  P.wallDeco = (slots, face, weights, density, rnd) => {
    const n = slots.length; if (!n) return []; const torchW = (weights.find(([t]) => t === 'itorch') || [0, 0])[1], other = weights.filter(([t]) => t !== 'itorch');
    const taken = new Array(n).fill(null), sfx = face === 'L' ? '_l' : '_r';
    if (torchW && n >= 3){ const k = Math.max(1, Math.round(n / 5 * Math.min(1.4, density*3.2))), step = n / k;
      for (let i = 0; i < k; i++){ const at0 = Math.min(n - 1, Math.max(0, Math.round(step*(i + .5) + rnd.int(-1, 1))));
        if (taken.some((t, j) => t === 'itorch' && Math.abs(j - at0) < 4)) continue; taken[at0] = 'itorch'; } }
    if (other.length){ const want = Math.round(n*density*.6);
      for (const i of rnd.shuffle([...Array(n).keys()]).slice(0, Math.max(want*3, 0))){ if (taken.filter(t => t && t !== 'itorch').length >= want) break;
        if (taken[i] || (i > 0 && taken[i - 1]) || (i < n - 1 && taken[i + 1])) continue;
        let near = null; for (let j = i - 1; j >= 0; j--) if (taken[j]){ near = taken[j]; break; } let after = null; for (let j = i + 1; j < n; j++) if (taken[j]){ after = taken[j]; break; }
        const pool = other.filter(([t]) => t !== near && t !== after); if (!pool.length) continue; taken[i] = rnd.weighted(pool); } }
    const out = []; taken.forEach((t, i) => { if (!t) return; const d = {c: slots[i][0], r: slots[i][1], face, type: t === 'itorch' ? t : t + sfx}; out.push(d); if (G.deco) G.deco.push(d); P.ledger.push({id: t, x: d.c, y: d.r, v: 0, w: 1, h: 1, k: 'wall'}); });
    return out; };
  /* keep ground for something (a clearing, a set piece, a work site): only what is placed `into` it may stand there */
  P.reserve = (cells, tag) => { if (!G.res) G.res = new Uint8Array(G.W*G.H); const t = RES_TAGS[tag] || (RES_TAGS[tag] = Object.keys(RES_TAGS).length + 1); for (const [x, y] of cells){ const i = at(x, y); if (i >= 0) G.res[i] = t; } return t; };
  P.tagOf = tag => RES_TAGS[tag];
  /* record what a routine laid down by itself (a pattern the placer did not choose) so the checks see it too */
  P.note = (id, x, y, v, w, h, item) => P.ledger.push({id, x, y, v: v | 0, w: w || 1, h: h || 1, k: (entry(id) || {}).k || 'sprite', item});
  /* the longest piece that fits (U9 in R1; the user: "if it's a seat it should be a bench, not 2 single chairs; if a
     counter should be continuous it should be"): every straight line of two or more of the same one-cell seat, table,
     counter, desk or bookcase inside o.rect is taken up and laid again as long pieces of 4, 3 and 2 cells (a line of five
     as 3 and 2, never a lone cube left over); a seat's sitters keep their facing, a counter, desk or shelf turns its front
     to the open room. Chairs facing each other across a table stay chairs; stools, goods, beds and anvils stay apart */
  P.spanRuns = o => { o = o || {}; const R = o.rect || {x: 0, y: 0, w: G.W, h: G.H}, inR = (x, y) => x >= R.x && y >= R.y && x < R.x + R.w && y < R.y + R.h, cell = new Map();
    const mine = new Set(P.ledger.map(q => q.item)), loose = o.loose ? (G.props || []).filter(t => !mine.has(t) && !t.r3).map(t => ({id: t.type, x: Math.floor(t.x), y: Math.floor(t.y), v: 0, w: 1, h: 1, k: 'sprite', item: t, loose: true}))
      .concat((G.objs || []).filter(t => !mine.has(t) && (t.w || 1) === 1 && (t.h || 1) === 1).map(t => ({id: t.type, x: t.x, y: t.y, v: t.v | 0, w: 1, h: 1, k: 'model', item: t, loose: true}))) : [];      /* (o.loose: what another layout laid, such as the hall's own, sim/hallgrid.js: taken up in the drawing only) */
    // (12 Dec) only what still stands: a thing another engine took up without the placer (a work clearing its plot,
    // world/works.js) is not joined into a run (two stumps cleared for Cinderhold's smithy came back inside it as a log seat)
    const live = new Set((G.props || []).concat(G.objs || []));
    for (const q of P.ledger.concat(loose)){ const t = q.item; if (!t || t.nospan || !live.has(t) || q.w !== 1 || q.h !== 1 || !SPAN[q.id] || !inR(q.x, q.y)) continue;
      const f = q.k === 'model' ? frontOf(q.id, q.v) : t.face != null ? t.face : null; cell.set(q.x + ',' + q.y, {q, f}); }
    const depth = (x, y, d) => { let n = 0; for (let k = 1; k <= 4; k++){ const i = at(x + DIRS[d][0]*k, y + DIRS[d][1]*k); if (i < 0 || !open(i) || (G.block && G.block[i])) break; n++; } return n; };
    const gone = new Set(), laid = [];
    for (const [dx, dy] of [[1, 0], [0, 1]]) for (const [k, c] of cell){ if (gone.has(c.q)) continue; const [x, y] = k.split(',').map(Number), prev = cell.get((x - dx) + ',' + (y - dy));
      const same = e => e && !gone.has(e.q) && e.q.id === c.q.id && e.f === c.f && (!SEATED.has(c.q.id) || (c.f != null && (dx ? DIRS[c.f][0] === 0 : DIRS[c.f][1] === 0)));
      if (same(prev)) continue; const run = [c]; while (true){ const e = cell.get((x + dx*run.length) + ',' + (y + dy*run.length)); if (!same(e)) break; run.push(e); }
      if (run.length < 2 || !same(c)) continue;
      let at0 = 0, L = run.length; while (L > 0){ const n = L === 5 ? 3 : Math.min(4, L), seg = run.slice(at0, at0 + n), x0 = x + dx*at0, y0 = y + dy*at0;
        let d = c.f; if (!SEATED.has(c.q.id) && !SYMM.has(SPAN[c.q.id])){ const s1 = dx ? 0 : 1, a = seg.reduce((m, e) => m + depth(e.q.x, e.q.y, s1), 0), b = seg.reduce((m, e) => m + depth(e.q.x, e.q.y, s1 + 2), 0); d = a >= b ? s1 : s1 + 2;
          const T = o.toward, dot = T && SPAN[c.q.id] === 'countdesk' ? DIRS[s1][0]*(T[0] - x0 - dx*n/2) + DIRS[s1][1]*(T[1] - y0 - (1 - dx)*n/2) : 0; if (Math.abs(dot) > .5) d = dot < 0 ? s1 : s1 + 2; }      /* (o.toward: a desk sat at from the side away from the room's door, so its clerk faces the door, the user, 2 Dec) */
        const kind = typeof SPAN[c.q.id] === 'function' ? SPAN[c.q.id](o) : SPAN[c.q.id], id = LEN_ID(kind, n);
        let v = null; for (let r = 0; r < 4 && v == null; r++){ const vv = faced((LOOK[kind] || 0) | (SYMM.has(kind) ? 0 : (o.wood | 0) << 4), r), [w, h] = footOf(id, vv); if ((dx ? w : h) !== n) continue; if (d == null || SYMM.has(kind) || frontOf(id, vv) === d) v = vv; }
        if (v != null){ for (const e of seg) gone.add(e.q); laid.push({id, x: x0, y: y0, v, n, dx, inb: c.q.item.in, blk: !!G.block && seg.some(e => G.block[at(e.q.x, e.q.y)]), scen: seg.every(e => e.q.k !== 'model')}); }
        at0 += n; L -= n; } }
    if (!gone.size) return 0;
    for (const q of gone){ const list = q.k === 'model' ? G.objs : G.props, j = list ? list.indexOf(q.item) : -1; if (j >= 0) list.splice(j, 1); const i = at(q.x, q.y); if (G.block && !q.loose) G.block[i] = 0; }
    P.ledger = P.ledger.filter(q => !gone.has(q));
    for (const L of laid){ const [w, h] = footOf(L.id, L.v), item = {type: L.id, v: L.v, x: L.x, y: L.y, w, h}; if (L.inb) item.in = L.inb; const walk = !L.blk;      /* (it blocks only where the cubes it stands for did: a room's walks stay as they were) */
      for (let k = 0; k < L.n; k++){ const i = at(L.x + L.dx*k, L.y + (1 - L.dx)*k); if (G.used) G.used[i] = 1; if (!walk && G.block) G.block[i] = 1; }
      if (walk) item.walk = true; if (L.scen) item.scenery = true;      /* (laid from the scene's own sprites: scenery, as they were, never a camp's kit, view/campframe.js) */ if (G.objs) G.objs.push(item);      /* (low, as put marks it: a log or a bench never framed as standing kit) */ P.ledger.push({id: L.id, x: L.x, y: L.y, v: L.v, w, h, k: 'model', why: null, item}); }
    return gone.size; };
  return P;
}
/* (place2) the placer over a finished dungeon floor (sim/dungeon.js), for whatever is laid on it afterwards (the view's
   dressing, view/dundress.js; a bigger room's new pieces): its own copies of the cells taken (every prop and solid of the
   floor already there, and who stands on each), the atlas's rules of the zone on. take(id, x, y, v, foot, faceDir) asks the placer
   and, when it may stand, marks it taken and returns true; P.why says why not. Nothing of the floor itself changes */
export function floorPlacer(d, zone, view){
  const W = d.W, H = d.H, used = new Uint8Array(W*H), own = new Map();
  for (let i = 0; i < W*H; i++) if (d.block && d.block[i]) used[i] = 1;
  for (const p of d.props || []){ if (p.type === 'gone') continue; const i = Math.floor(p.y)*W + Math.floor(p.x); if (i < 0 || i >= W*H) continue; own.set(i, p.type); if (!p.noUse && !p.hidden) used[i] = 1; }
  const P = placer({W, H, tiles: d.tiles, used, own, view: view || 'floor', zone, roomOf: d.roomOf, roomBox: id => d.rooms.find(q => q.id === id)});
  P.refusedBy = {};
  P.take = (id, x, y, v, foot, faceDir) => { const why = P.fits(id, x, y, v, {foot, any: true, faceDir}); if (why){ P.why = why; P.refused[why] = (P.refused[why] || 0) + 1; const k = id + ' ' + why; P.refusedBy[k] = (P.refusedBy[k] || 0) + 1; return false; }
    for (let yy = y; yy < y + foot[1]; yy++) for (let xx = x; xx < x + foot[0]; xx++){ const i = yy*W + xx; used[i] = 1; own.set(i, id); }
    P.ledger.push({id, x, y, v: v | 0, w: foot[0], h: foot[1], k: 'view'}); return true; };
  return P; }

/* what each one-cell piece becomes in a line (U9 in R1): o.bar for an inn's or tavern's counter */
export const SPAN = {chair: 'backbench', settle: 'backbench', counter: o => o.bar ? 'barcounter' : 'shopcounter', f_bench: 'feastbench', f_table: 'feasttable', f_desk: 'countdesk',
  f_bookcase_l: 'bookcase', f_bookcase_r: 'bookcase', f_stump: 'logseat', f_log: 'logseat', stumpseat: 'logseat'};
const LOOK = {feasttable: 2};      /* (a table's bare scrubbed boards, not a feast laid, view/propart.js feastTable) */
const SEATED = new Set(['chair', 'settle']), SYMM = new Set(['feastbench', 'feasttable', 'logseat']);
const LEN_ID = (kind, n) => kind === 'logseat' && n === 2 ? 'logseat' : kind + n;
const RES_TAGS = {};

/* ------------------------------------------------------------------ the ledgers, for the checks (tools/police/world.mjs) */
/* the last few placers' ledgers by view, so the policing can read what a build laid down */
export const LEDGERS = {on: false, list: []};
/* (place3) every piece a hand-drawn layout's placer moved (or could not place) by the atlas's rules, for the checks and probes */
export const MOVED = {on: false, list: []};
export function keepLedger(view, key, P, G){ if (!LEDGERS.on) return; LEDGERS.list.push({view, key, ledger: P.ledger, refused: P.refused, breaches: P.breaches || [], G}); if (LEDGERS.list.length > 400) LEDGERS.list.shift(); }
