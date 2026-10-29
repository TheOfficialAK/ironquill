/* The World Builder engine's works (iq-m5-034, hooks for the Treasury, iq-m5-035): a new thing in a town is built,
   never conjured. A work is first a work site (its plot cleared and marked out, scaffolding, dressed stone and timber,
   a cart of stone, workers by day), then the finished piece in the same place. Where each work goes is worked out from
   the town's own layout, the place id and the works before it (in the order they were begun), so a town with the same
   works always looks the same, and a work keeps its place from the first stone to the last. No DOM: the sim may read
   the kinds and the records; the town's view builds them (view/citymap.js buildCity, through addWork).

   A work record (the Treasury keeps them: g.realm.works[place] = [{id, kind, start, done}]): id unique in the place,
   kind one of WORK_KINDS, start the hour it was begun, done the hour it was finished (null while building). */
import { entry } from './catalogue.js';

/* what can be built, what it becomes and where it wants to be: square (in the market square, clear of its middle),
   green (a village's green, else the square), street (a plot on a street front: a building), edge (by the town's edge or
   its gate), lanes (the side streets themselves) */
export const WORK_KINDS = {
  well: {name: 'A well', piece: ['well', 1], foot: [1, 1], where: 'green', site: 1},
  fountain: {name: 'A fountain', piece: ['fountain_small', 0], foot: [2, 2], where: 'square', site: 1},
  monument: {name: 'A statue', piece: ['monument', 0], foot: [2, 2], where: 'square', site: 1},
  watchtower: {name: 'A watchtower', piece: ['tower', 0], foot: [3, 3], where: 'edge', site: 1},
  chapel: {name: 'A chapel', label: 'The new chapel', use: 'shrine', foot: [6, 6], where: 'street', site: 1},
  chapterhouse: {name: 'A chapter house', use: 'chapterhouse', foot: [9, 8], where: 'street', site: 1},
  paving: {name: 'Paved streets', ground: 'cobble', where: 'lanes'}};

/* a place's works, as the views need them: the records in order of their beginning (then id), with their kind's facts */
export function worksOf(g, placeId){ const L = (g && g.realm && g.realm.works && g.realm.works[placeId]) || [];
  return L.filter(w => w && WORK_KINDS[w.kind]).slice().sort((a, b) => (a.start || 0) - (b.start || 0) || String(a.id).localeCompare(String(b.id))).map(w => ({id: String(w.id), kind: w.kind, start: w.start || 0, done: w.done != null && w.done !== false})); }
/* what a town's look depends on: the works and whether each is finished (a new one, or one finished, rebuilds it) */
export const worksKey = list => list.map(w => w.id + ':' + w.kind + (w.done ? '+' : '-')).join('|');
/* the Treasury's call: record a work begun in a place (it appears as a work site the next time the town is drawn) */
export function addWork(g, placeId, work){ if (!g || !g.realm || !WORK_KINDS[work.kind]) return null; const R = g.realm, W = R.works || (R.works = {}), L = W[placeId] || (W[placeId] = []);
  if (L.some(w => w.id === work.id)) return null; const w = {id: work.id || `${work.kind}${L.length + 1}`, kind: work.kind, start: work.start != null ? work.start : Math.floor((g.clock || 0)/75), done: null}; L.push(w); return w; }
/* and when it is finished */
export function finishWork(g, placeId, id){ const L = g && g.realm && g.realm.works && g.realm.works[placeId]; const w = L && L.find(q => q.id === id); if (w && w.done == null) w.done = Math.floor((g.clock || 0)/75); return w || null; }

const h01 = (...a) => { let h = 2166136261; for (const ch of a.join('|')){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0)/4294967296; };
/* things a work may clear from its plot (a yard's things, a tree, a hedge); never a building, a landmark or a wall */
const CLEARABLE = new Set(['nature', 'decor', 'street', 'home', 'wall', 'animal', 'furniture', 'light', 'vehicle']);
const clearable = t => { const e = entry(t); return !e || (CLEARABLE.has(e.g) && !e.solo && e.k !== 'building'); };

/* place one work on a town's layout. api (view/citymap.js): {P, W, H, at, tiles, sky, street, fk, used, block, props,
   objs, bld, market, gate, PL (the placer), building(x, y, w, h, svc, opts), furnish(b), FK, noWork (cells kept from works, or null)}. Returns {work, rect, site}
   (site: still being built, with where its workers stand), or null when the town has no room for it */
/* where each of a place's works goes, in order, every plot (and the ground round it the site takes) kept from the works
   after it: whether a work is still building or finished never moves the next one */
export function planWorks(api, works){ const taken = new Set(), out = [];
  for (const w of works){ const R = placeWork(api, w, {plan: true, taken}); if (!R) continue; out.push({work: w, rect: R});
    for (let y = R.y - 1; y <= R.y + R.h; y++) for (let x = R.x - 1; x <= R.x + R.w; x++) taken.add(api.at(x, y)); }
  return out; }
export function placeWork(api, w, o){
  const K = WORK_KINDS[w.kind], {W, H, at, tiles, sky, street} = api; if (!K) return null;
  if (K.ground){ const cells = []; for (let i = 0; i < W*H; i++) if (street[i] === 1 && tiles[i] === 1) cells.push(i);
    if (w.done) for (const i of cells) api.fk[i] = api.FK.cobble;
    else for (let k = 0; k < Math.min(6, cells.length); k++){ const i = cells[Math.floor(h01('pave', api.P.id, w.id, k)*cells.length)], x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ if (api.PL.put('stonepile', x + dx, y + dy, k)) break; } }
    const c0 = cells.length ? cells[Math.floor(h01('pave', api.P.id, w.id)*cells.length)] : -1;
    return {work: w, rect: c0 >= 0 ? {x: c0 % W - 2, y: ((c0 / W) | 0) - 2, w: 5, h: 5} : null, site: !w.done}; }
  const [fw, fh] = K.foot, m = K.use ? 0 : 1, mx = fw + 2*m, my = fh + 2*m;
  // the plot: every cell open ground out of doors, off the streets (a building's front touches one), no building on it
  const inBld = new Uint8Array(W*H); for (const b of api.bld.filter(q => !q.open)) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = at(x, y); if (i >= 0) inBld[i] = 1; }
  if (o && o.rect && !K.ground) return applyWork(api, w, K, o.rect, null);
  const keepOut = new Set(o && o.taken ? o.taken : []); for (const o of api.objs) if (!clearable(o.type)) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) keepOut.add(at(x, y));
  for (const p of api.props) if (!clearable(p.type)) keepOut.add(at(Math.floor(p.x), Math.floor(p.y)));
  const sq = api.market || {x: W/2 - 4, y: H/2 - 4, w: 8, h: 8}, SQ = [sq.x + sq.w/2, sq.y + sq.h/2];
  const okCell = (x, y, inSquare) => { const i = at(x, y); if (i < 0 || tiles[i] !== 1 || !sky[i] || inBld[i] || keepOut.has(i) || api.noWork && api.noWork[i]) return false; if (inSquare) return true; return !street[i]; };
  const bAt = (x, y) => { const i = at(x, y); return i >= 0 && x >= 0 && x < W && inBld[i]; }, gapAt = (x, y) => { const i = at(x, y); return i >= 0 && x >= 0 && x < W && tiles[i] === 1 && !inBld[i]; };
  const slot = (x, y, w, h) => { for (let k = 0; k < w; k++) if (gapAt(x + k, y - 1) && bAt(x + k, y - 2) || gapAt(x + k, y + h) && bAt(x + k, y + h + 1)) return true;
    for (let k = 0; k < h; k++) if (gapAt(x - 1, y + k) && bAt(x - 2, y + k) || gapAt(x + w, y + k) && bAt(x + w + 1, y + k)) return true; return false; };
  let best = null;
  // a square's work in a place with no square (or no room left in it) stands on open ground near the town's heart
  for (const pass of K.where === 'square' || K.where === 'green' ? [1, 0] : [0]){ if (best) break;
  for (let y = 1; y + my < H - 1; y++) for (let x = 1; x + mx < W - 1; x++){
    const inSq = pass === 1; if (inSq && !(api.market && x >= sq.x + 1 && y >= sq.y + 1 && x + mx <= sq.x + sq.w - 1 && y + my <= sq.y + sq.h - 1)) continue;
    let ok = true; for (let yy = y; yy < y + my && ok; yy++) for (let xx = x; xx < x + mx && ok; xx++) if (!okCell(xx, yy, inSq)) ok = false; if (!ok) continue;
    if (K.use && slot(x, y, mx, my)) continue;      // (a new building shares a wall or stands two cells clear: never a one-cell slot)
    const cx = x + mx/2, cy = y + my/2, dSq = Math.hypot(cx - SQ[0], cy - SQ[1]);
    if (inSq && dSq < 2.5) continue;      // the middle of the square is its centrepiece's
    let front = 0; if (K.where === 'street') for (let k = 0; k < fw; k++){ if (street[at(x + k, y + fh)] >= 1) front++; if (street[at(x + k, y - 1)] >= 1) front++; }
    if (K.where === 'street' && front < Math.min(3, fw)) continue;
    const sc = K.where === 'edge' ? -Math.hypot(cx - api.gate[0], cy - api.gate[1]) : -dSq*(K.where === 'street' ? .5 : 1) + front;
    const s = sc + h01('work', api.P.id, w.id, x, y)*3; if (!best || s > best.s) best = {x: x + m, y: y + m, s}; } }
  if (!best) return null;
  const R = {x: best.x, y: best.y, w: fw, h: fh}; if (o && o.plan) return R;
  return applyWork(api, w, K, R, keepOut); }
/* build a work on its plot: the site while building, the finished piece after */
function applyWork(api, w, K, R, keepOut){ const {at, tiles} = api, m = K.use ? 0 : 1;
  if (!keepOut){ keepOut = new Set(); for (const o of api.objs) if (!clearable(o.type)) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) keepOut.add(at(x, y)); for (const p of api.props) if (!clearable(p.type)) keepOut.add(at(Math.floor(p.x), Math.floor(p.y))); }
  // clear the plot of what stood there (a yard's things, a hedge, a tree)
  const inR = (x, y) => x >= R.x - m && x < R.x + R.w + m && y >= R.y - m && y < R.y + R.h + m;
  for (let k = api.props.length - 1; k >= 0; k--){ const p = api.props[k]; if (inR(Math.floor(p.x), Math.floor(p.y))){ const i = at(Math.floor(p.x), Math.floor(p.y)); api.used[i] = 0; api.block[i] = 0; api.props.splice(k, 1); } }
  for (let k = api.objs.length - 1; k >= 0; k--){ const o = api.objs[k]; if (o.x + o.w > R.x - m && o.x < R.x + R.w + m && o.y + o.h > R.y - m && o.y < R.y + R.h + m){ for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); api.used[i] = 0; api.block[i] = 0; } api.objs.splice(k, 1); } }
  for (let y = R.y - m; y < R.y + R.h + m; y++) for (let x = R.x - m; x < R.x + R.w + m; x++){ const i = at(x, y); if (i >= 0 && !keepOut.has(i)) api.used[i] = 0; }
  if (w.done){
    if (K.use){ const b = api.building(R.x, R.y, R.w, R.h, K.use === 'chapterhouse' ? 'guild' : K.use, {doors: 1, work: w.id, chapter: K.use === 'chapterhouse', name: K.label}); if (b){ api.furnish(b); b.work = w.id; } return {work: w, rect: R, site: false, b}; }
    const o = api.PL.put(K.piece[0], R.x, R.y, K.piece[1], {cond: 'new'}); return {work: w, rect: R, site: false, piece: o}; }
  // the site: the plot marked out (sand), scaffolding at its corners, dressed stone and timber, a cart of stone
  for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++){ const i = at(x, y); api.fk[i] = api.FK.sand; api.decals.push({c: x, r: y, type: 'd_dirt'}); }
  const corners = [[R.x, R.y], [R.x + R.w - 1, R.y], [R.x, R.y + R.h - 1], [R.x + R.w - 1, R.y + R.h - 1]];
  if (R.w >= 3) corners.forEach(([x, y], k) => api.PL.put('scaffold', x, y, k));
  const ring = []; for (let x = R.x - 1; x <= R.x + R.w; x++) ring.push([x, R.y - 1], [x, R.y + R.h]); for (let y = R.y; y < R.y + R.h; y++) ring.push([R.x - 1, y], [R.x + R.w, y]);
  let n = 0; for (let k = 0; k < ring.length && n < 3 + Math.floor(R.w/2); k++){ const [x, y] = ring[Math.floor(h01('stone', api.P.id, w.id, k)*ring.length)]; if (api.PL.put(n % 3 === 2 ? 'firewood' : 'stonepile', x, y, n)) n++; }
  for (let k = 0; k < ring.length; k++){ const [x, y] = ring[(k*7 + 3) % ring.length]; if (api.PL.put('handcart', x, y, 0)) break; }
  if (R.w < 3) api.PL.put('scaffold', R.x, R.y, 0);
  const spots = []; for (const [x, y] of ring){ const i = at(x, y); if (i >= 0 && tiles[i] === 1 && !api.block[i]) spots.push([x + .5, y + .5]); }
  return {work: w, rect: R, site: true, spots}; }
