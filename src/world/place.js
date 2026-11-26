/* The World Builder engine's placer (iq-m5-034): the one kernel every view builds through. A placer is made over a
   view's grid (a road scene, a dungeon floor, the hall, a town) and puts things on it by the catalogue
   (src/world/catalogue.js): it checks the footprint (turned with its variant), the ground, the cells already taken,
   the cells kept clear (doorways, walks, the road), reserved ground (a clearing, a set piece, a work site), spacing
   from others of its kind and from other lights, no repeat side by side, and any check the caller adds (a room that
   must stay walkable); and it says why when it refuses. Nothing skips the checks: a thing that must stand where
   others may not names a reason from the rules (src/world/rules.js REASONS), which lifts only the checks it names.
   It takes no random numbers of its own: the caller's stream (sim layouts) or a hash (views) chooses, so a layout
   replays exactly. Every placement goes in a ledger the policing reads (tools/police/world.mjs). No DOM. */
import { entry, blockOf, footOf, lightOf, isLow, DIRS, faced, lookOf, rotOf, rotsToward, mirrorOf, frontOf } from './catalogue.js';
import { REASONS } from './rules.js';
/* a ring's pieces by their place in the run (P.ring, iq-m5-336b): 'fence' a look of its own (view/propart.js fence, from 128:
   bit 2 along y, 3 a post at its start, 4 a post at its end, 5-6 the rails' wood and wear); 'wall_lo' an unbroken low wall's
   course (0 to 7) turning with the stone, never the same twice running, its turn by side */
const rh = (x, y, k) => { let h = Math.imul(x + 41, 374761393) ^ Math.imul(y + 23, 668265263) ^ Math.imul(k + 5, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
export const RUN_RING = {
  fence: (x, y, vert, i, prev, next) => 128 | (vert ? 4 : 0) | (!prev || i % 3 === 0 ? 8 : 0) | (!next ? 16 : 0) | ((rh(x, y, 1) % 4) << 5),
  wall_lo: (x, y, vert, i) => 4096 | (vert ? 1 << 10 : 0) | ((i*3 + rh(x, y, 2) % 2) % 8)};


const FLOOR = 1;
/* G: {W, H, tiles, used, block, props, objs, decals, deco, keep, road, res, open(i), soil(i), view}; soil(i): the ground grows
   things (a town's planks do not: iq-m5-086);
   used/block/keep/road/res are per-cell arrays (keep may be a Set of cell indices); open(i) says the ground takes a
   thing (default: a floor cell) */
export function placer(G){
  const at = (x, y) => x < 0 || y < 0 || x >= G.W || y >= G.H ? -1 : y*G.W + x;      // (read from G each time: a town's grid may grow, src/world/grow.js)
  const kept = i => G.keep ? (G.keep.has ? G.keep.has(i) : !!G.keep[i]) : false;
  const open = G.open || (i => G.tiles[i] === FLOOR);
  const P = {G, at, why: null, ledger: [], refused: {}, lights: []};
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
  P.put = (id, x, y, v, o) => {
    o = o || {}; v = v | 0; const E0 = entry(id), mode = o.face !== undefined ? o.face : E0 && E0.front != null && E0.facing !== 'free' ? E0.facing : null;
    let want = null, face = null, flip = null;
    if (mode != null && E0 && E0.front != null){ const [w0, h0] = footOf(id, v); want = P.aim(mode, x, y, w0, h0);
      if (want && Math.hypot(want[0], want[1]) > 1e-6){
        if (E0.k === 'model'){ const base = rotOf(id, v), sq = !E0.foot || E0.foot[0] === E0.foot[1], rots = o.face !== undefined || sq ? [base, base + 1 & 3, base + 2 & 3, base + 3 & 3] : [base, base + 2 & 3];
          const order = rotsToward(id, lookOf(v), want[0], want[1], rots), look = lookOf(v); let first = null;
          for (const rt of order){ const vv = faced(look, rt), why = P.fits(id, x, y, vv, o); if (!why){ v = vv; first = null; break; } if (!first) first = why; }
          if (first){ P.why = first; P.refused[first] = (P.refused[first] || 0) + 1; return null; } }
        else { const f0 = E0.front, cand = E0.mirror ? [f0, mirrorOf(f0)] : [0, 1, 2, 3]; let bs = -1e9;
          for (const d of cand){ const s = DIRS[d][0]*want[0] + DIRS[d][1]*want[1]; if (s > bs + 1e-9){ bs = s; face = d; } } if (E0.mirror) flip = face !== f0; } } }
    const r = P.fits(id, x, y, v, o);
    if (r){ P.why = r; P.refused[r] = (P.refused[r] || 0) + 1; return null; }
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
    const q = {id, x, y, v, w, h, k: E.k, why: o.why || null, item}; if (P.ctx) q.ctx = P.ctx;
    if (mode != null && E0 && E0.front != null){ q.want = want; q.front = E0.k === 'model' ? frontOf(id, v) : face; q.mode = mode; }
    P.ledger.push(q);
    return item; };
  /* take a placed thing back out (a check after placing failed) */
  P.undo = item => { const k = P.ledger.findIndex(q => q.item === item); if (k < 0) return; const q = P.ledger[k]; P.ledger.splice(k, 1);
    const list = q.k === 'model' || q.k === 'building' || q.k === 'set' ? G.objs : G.props, j = list ? list.lastIndexOf(item) : -1; if (j >= 0) list.splice(j, 1);
    for (let yy = q.y; yy < q.y + q.h; yy++) for (let xx = q.x; xx < q.x + q.w; xx++){ const i = at(xx, yy); if (G.used) G.used[i] = 0; if (G.block) G.block[i] = 0; }
    if (item.light){ const li = P.lights.findIndex(([lx, ly]) => lx === q.x + .5 && ly === q.y + .5); if (li >= 0) P.lights.splice(li, 1); } };
  /* take something out that stood before this routine ran (round 8: a neighbour's yard thing beside a new hall), with a
     reason the rules know; the policing reads P.cleared */
  P.cleared = [];
  P.clear = (item, why) => { if (!REASONS[why]) throw new Error(`placer: no reason "${why}" in the rules`);
    const isObj = G.objs && G.objs.includes(item), list = isObj ? G.objs : G.props, j = list ? list.indexOf(item) : -1; if (j < 0) return false; list.splice(j, 1);
    const x = isObj ? item.x : Math.floor(item.x), y = isObj ? item.y : Math.floor(item.y), w = isObj ? item.w || 1 : 1, h = isObj ? item.h || 1 : 1;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const i = at(xx, yy); if (i < 0) continue; if (G.used) G.used[i] = 0; if (G.block) G.block[i] = 0; }
    const k = P.ledger.findIndex(q => q.item === item); if (k >= 0) P.ledger.splice(k, 1);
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
  return P;
}
const RES_TAGS = {};

/* ------------------------------------------------------------------ the ledgers, for the checks (tools/police/world.mjs) */
/* the last few placers' ledgers by view, so the policing can read what a build laid down */
export const LEDGERS = {on: false, list: []};
export function keepLedger(view, key, P, G){ if (!LEDGERS.on) return; LEDGERS.list.push({view, key, ledger: P.ledger, refused: P.refused, G}); if (LEDGERS.list.length > 400) LEDGERS.list.shift(); }
