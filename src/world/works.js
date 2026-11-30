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
  chapterhouse: {name: 'A chapter house', use: 'chapterhouse', foot: [9, 8], where: 'street', site: 1},      // (like every building heroes use, it may take old houses' plots in the core: their households move to the grown quarter, src/world/grow.js)
  paving: {name: 'Paved streets', ground: 'cobble', where: 'lanes'},
  // the Treasury's town works (iq-m5-045, sim/works.js): the temple's new roof (scaffolding round the temple, then the
  // temple fresh for a while), a gatehouse (two towers either side of the road in at the gate), the cities' market and
  // craft halls (new buildings on a street front), and a burned town rebuilt (a wayside shrine with the Company's names
  // on its square once it is done)
  roof: {name: 'A new temple roof', svc: 'temple', foot: [1, 1], where: 'service', site: 1},
  gatehouse: {name: 'A gatehouse', piece: ['tower', 0], foot: [3, 3], where: 'gate', site: 1},
  markethall: {name: 'A market hall', label: 'The market hall', use: 'market', foot: [11, 8], where: 'street', site: 1},
  crafthall: {name: 'A craft hall', label: 'The craft hall', use: 'smithy', foot: [7, 6], where: 'street', site: 1},
  rebuild: {name: 'Rebuilding', piece: ['shrine', 0], foot: [1, 1], where: 'square', site: 1},
  /* the new districts (round 6; sim/districts.js): the buildings found only in a city's new district, raised with its
     market hall or craft hall (never funded on their own: view/citymap.js adds them after their hall, near it, each a
     plot on a street front). The ropewalk long and low down its street, the mead hall long, the rest a good town house's size */
  // (iq-m5-049b: yard, the cells at the plot's east end kept open beside the building for its own things, dressed by
  // view/citymap.js dressDistrict; open, no building at all: the ropewalk's bays stand on its plot)
  mcompanies: {name: 'The Merchant Companies\' Hall', label: 'The Merchant Companies\' Hall', use: 'mcompanies', foot: [10, 7], where: 'district', site: 1, district: true},
  glassworks: {name: 'The glassworks', label: 'The glassworks', use: 'glassworks', foot: [11, 7], yard: 4, where: 'district', site: 1, district: true},
  chandlery: {name: 'The ship chandler\'s', label: 'The ship chandler\'s', use: 'chandlery', foot: [11, 6], yard: 4, where: 'district', site: 1, district: true},
  ropewalk: {name: 'The ropewalk', label: 'The ropewalk', use: 'ropewalk', foot: [16, 4], open: true, where: 'district', site: 1, district: true},
  assayhouse: {name: 'The assay house', label: 'The assay house', use: 'assayhouse', foot: [9, 6], yard: 3, where: 'district', site: 1, district: true},
  bellfoundry: {name: 'The bellfoundry', label: 'The bellfoundry', use: 'bellfoundry', foot: [13, 7], yard: 5, where: 'district', site: 1, district: true},
  meadhall: {name: 'The mead hall', label: 'The mead hall', use: 'meadhall', foot: [14, 7], yard: 2, where: 'district', site: 1, district: true},
  tannery: {name: 'The tannery', label: 'The tannery', use: 'tannery', foot: [12, 6], yard: 4, where: 'district', site: 1, district: true},
  /* a town's prosperity (iq-m5-341, the user's T1A; sim/prosperity.js): never funded, read from the town's step. prosper
     stands for the step itself (no plot of its own: view/citymap.js grows a new quarter of homes and more stalls for it);
     each p_ a service the town lacked, opened at a step, a building heroes use on a street front like any other */
  prosper: {name: 'A town grown prosperous', where: 'none', virtual: true, grows: true},
  p_apothecary: {name: 'A new apothecary', label: 'The new apothecary', use: 'apothecary', foot: [6, 5], where: 'street', site: 1, prosper: true},
  p_smithy: {name: 'A new smithy', label: 'The new smithy', use: 'smithy', foot: [6, 5], where: 'street', site: 1, prosper: true},
  p_stables: {name: 'New stables', label: 'The new stables', use: 'stables', foot: [7, 5], where: 'street', site: 1, prosper: true},
  p_jeweller: {name: 'A jeweller\'s shop', label: 'The jeweller\'s', use: 'jeweller', foot: [5, 5], where: 'street', site: 1, prosper: true},
  p_library: {name: 'A reading room', label: 'The reading room', use: 'library', foot: [6, 6], where: 'street', site: 1, prosper: true},
  p_board: {name: 'A notice board', label: 'The notice board', use: 'board', foot: [3, 3], where: 'street', site: 1, prosper: true}};
/* the services a town's prosperity opens, in the order it opens them (each the first the town lacks: sim/prosperity.js) */
export const PROSPER_OPENS = ['apothecary', 'smithy', 'stables', 'jeweller', 'library', 'board'];

/* a place's works, as the views need them: the records in order of their beginning (then id), with their kind's facts */
export function worksOf(g, placeId){ const L = (g && g.realm && g.realm.works && g.realm.works[placeId]) || [], H = Math.floor(((g && g.clock) || 0)/75);
  // (a work paid for by a letter of credit begins when the letter arrives: nothing is seen before, sim/works.js)
  const out = L.filter(w => w && WORK_KINDS[w.kind] && !(w.begin != null && w.begin > H)).slice().sort((a, b) => (a.start || 0) - (b.start || 0) || String(a.id).localeCompare(String(b.id))).map(w => ({id: String(w.id), kind: w.kind, start: w.start || 0, done: w.done != null && w.done !== false, at: w.done != null && w.done !== false ? w.done : null, ...(w.stage > 1 || w.raise ? {stage: w.stage || 1, raise: w.raise || 0} : {})}));
  // the town's prosperity (iq-m5-341, sim/prosperity.js g.life.places[id].pros): its step, and the services it opened, after
  // the works themselves so a work keeps its plot whatever the step
  const pr = g && g.life && g.life.places && g.life.places[placeId] && g.life.places[placeId].pros, st = pr ? pr.step | 0 : 0;
  if (st > 0) out.push({id: 'pros' + st, kind: 'prosper', start: 1e9, done: true, at: 0, step: st});
  // (a shop once opened stays, the step slipped or not: the user, 29 Nov)
  if (pr) (pr.svcs || []).forEach((s, k) => { if (WORK_KINDS['p_' + s]) out.push({id: 'pr_' + s, kind: 'p_' + s, start: 1e9 + 1 + k, done: true, at: 0}); });
  return out; }
/* what a town's look depends on: the works and whether each is finished (a new one, or one finished, rebuilds it) */
export const worksKey = list => list.map(w => w.id + ':' + w.kind + (w.done ? '+' : '-') + (w.stage ? 's' + w.stage + 'r' + (w.raise || 0) : '')).join('|');      /* (a chapter house's stage and its raising, CQ5) */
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
  // the gate's plot is kept for a gatehouse whether or not one is ever built, so no other work stands in its way and
  // nothing moves when one is begun (the Treasury's town works, sim/works.js)
  const G0 = placeWork(api, {id: '_gate', kind: 'gatehouse'}, {plan: true, taken: new Set()}), gate = new Set();
  if (G0) for (let y = G0.y - 1; y <= G0.y + G0.h; y++) for (let x = G0.x - 1; x <= G0.x + G0.w; x++) gate.add(api.at(x, y));
  for (const w of works){ const hall = w.near ? out.find(q => q.work.id === w.near) : null;      // (a district's building wants its hall near: round 6)
    if (w.near && !hall) continue;
    const R = placeWork(api, w, {plan: true, taken: WORK_KINDS[w.kind].where === 'gate' ? taken : new Set([...taken, ...gate]), near: hall ? [hall.rect.x + hall.rect.w/2, hall.rect.y + hall.rect.h/2] : null}); if (!R) continue; out.push({work: w, rect: R});
    for (let y = R.y - 2; y <= R.y + R.h + 1; y++) for (let x = R.x - 2; x <= R.x + R.w + 1; x++) taken.add(api.at(x, y)); }      // two cells clear round each: never a one-cell slot between two new buildings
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
  if (o && o.rect && !K.ground) return K.where === 'gate' || K.where === 'service' ? applySpecial(api, w, K, o.rect) : applyWork(api, w, K, o.rect, null);
  const keepOut = new Set(o && o.taken ? o.taken : []); for (const o of api.objs) if (!clearable(o.type)) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) keepOut.add(at(x, y));
  for (const p of api.props) if (!clearable(p.type)) keepOut.add(at(Math.floor(p.x), Math.floor(p.y)));
  // (round 6: nothing is built over the lists, the arena's sand or the public gardens)
  for (const b of api.bld) if (b.open && /^(tiltyard|arena|gardens)$/.test(b.svc)) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) keepOut.add(at(x, y));
  // the Treasury's works on a building the town has (the temple's roof) and at its gate (a gatehouse's two towers)
  if (K.where === 'service'){ const b = api.bld.find(q => q.svc === K.svc && !q.open); if (!b) return null; const R = {x: b.x, y: b.y, w: b.w, h: b.h}; return o && o.plan ? R : applySpecial(api, w, K, R); }
  if (K.where === 'gate'){ const R = gatePlot(api, keepOut, inBld); if (!R) return null; return o && o.plan ? R : applySpecial(api, w, K, R); }
  const sq = api.market || {x: W/2 - 4, y: H/2 - 4, w: 8, h: 8}, SQ = o && o.near ? o.near : [sq.x + sq.w/2, sq.y + sq.h/2], street_ = K.where === 'street' || K.where === 'district';
  // a building heroes use (a district's, a chapter house, a market or craft hall, a chapel) may stand where old houses
  // stood: the town sells the guild their plots (razeHomes) and the households are rehoused in the grown quarter
  // (src/world/grow.js, 30 Oct, the user: what heroes use stays by the heart of the place, the homes move out)
  const homeAt = K.use ? new Uint8Array(W*H) : null; if (homeAt) for (const b of api.bld) if (b.svc === 'home' && !b.open) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = at(x, y); if (i >= 0) homeAt[i] = 1; }
  const okCell = (x, y, inSquare) => { const i = at(x, y); if (i < 0 || keepOut.has(i) || api.noWork && api.noWork[i]) return false; if (homeAt && homeAt[i]) return true; if ((tiles[i] !== 1 && !(api.deck && tiles[i] === 2)) || !sky[i] || inBld[i]) return false; if (inSquare) return true; return !street[i]; };      // (a town on stilts builds over the open water on a new deck, api.deck: iq-m5-143)
  const anyBld = new Uint8Array(W*H); for (const b of api.bld) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = at(x, y); if (i >= 0) anyBld[i] = 1; }      // (an open shrine counts too: a chapel may rise on it)
  const openG = new Uint8Array(W*H); for (const b of api.bld) if (b.open && b.svc !== 'shrine') for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = at(x, y); if (i >= 0) openG[i] = 1; }      // (open ground, a churchyard's edge: a one-cell strip of it is still a slot)
  const bAt = (x, y) => { const i = at(x, y); return i >= 0 && x >= 0 && x < W && (inBld[i] || anyBld[i]); }, gapAt = (x, y) => { const i = at(x, y); return i >= 0 && x >= 0 && x < W && tiles[i] === 1 && !inBld[i] && !(anyBld[i] && !openG[i]); };
  const slot = (x, y, w, h) => { for (let k = 0; k < w; k++) if (gapAt(x + k, y - 1) && bAt(x + k, y - 2) || gapAt(x + k, y + h) && bAt(x + k, y + h + 1)) return true;
    for (let k = 0; k < h; k++) if (gapAt(x - 1, y + k) && bAt(x - 2, y + k) || gapAt(x + w, y + k) && bAt(x + w + 1, y + k)) return true; return false; };
  let best = null;
  /* the place's core (src/world/grow.js coreOf): a building heroes use stands within it, near a square, inside the old
     town; only when the core has no plot at all (free or bought) does it go further out (o.outskirts, the grown quarter) */
  const core = K.use && api.core && !(o && o.outskirts) ? api.core : null;
  const inCore = (cx, cy) => !core || cx >= core.box[0] && cy >= core.box[1] && cx <= core.box[2] && cy <= core.box[3] && core.sq.some(([qx, qy]) => Math.hypot(cx - qx, cy - qy) <= core.R);
  // a square's work in a place with no square (or no room left in it) stands on open ground near the town's heart
  for (const pass of K.where === 'square' || K.where === 'green' ? [1, 0] : [0]){ if (best) break;
  for (let y = 1; y + my < H - 1; y++) for (let x = 1; x + mx < W - 1; x++){
    const inSq = pass === 1; if (inSq && !(api.market && x >= sq.x + 1 && y >= sq.y + 1 && x + mx <= sq.x + sq.w - 1 && y + my <= sq.y + sq.h - 1)) continue;
    if (core && !inCore(x + mx/2, y + my/2)) continue;
    if (o && o.within && (x < o.within[0] || y < o.within[1] || x + mx > o.within[2] || y + my > o.within[3])) continue;      // (the lot a grown quarter kept for it)
    let ok = true, homes = 0; for (let yy = y; yy < y + my && ok; yy++) for (let xx = x; xx < x + mx && ok; xx++){ if (!okCell(xx, yy, inSq)) ok = false; else if (homeAt && homeAt[at(xx, yy)]) homes++; } if (!ok) continue;
    if (K.use && slot(x, y, mx, my)) continue;      // (a new building shares a wall or stands two cells clear: never a one-cell slot)
    const cx = x + mx/2, cy = y + my/2, dSq = Math.hypot(cx - SQ[0], cy - SQ[1]);
    if (inSq && dSq < 2.5) continue;      // the middle of the square is its centrepiece's
    let front = 0; if (street_) for (let k = 0; k < fw; k++){ if (street[at(x + k, y + fh)] >= 1) front++; if (street[at(x + k, y - 1)] >= 1) front++; }
    if (street_ && front < Math.min(3, fw)) continue;
    const sc = K.where === 'edge' ? -Math.hypot(cx - api.gate[0], cy - api.gate[1]) : -dSq*(K.where === 'street' ? .5 : K.where === 'district' ? 1.5 : 1) + front;
    // a free plot first; only when the core has none, old houses' plots, as few as will do (each household rehoused)
    const s = sc + h01('work', api.P.id, w.id, x, y)*3 - (homes ? 1000 + homes*.5 : 0); if (!best || s > best.s) best = {x: x + m, y: y + m, s}; } }
  if (!best) return null;
  const R = {x: best.x, y: best.y, w: fw, h: fh}; if (o && o.plan) return R;
  return applyWork(api, w, K, R, keepOut); }
/* build a work on its plot: the site while building, the finished piece after */
/* the old houses on a district building's plot taken down (round 6): walls, floor and furniture gone, the ground open */
function razeHomes(api, R){ const {at} = api;
  // the houses standing on the plot, and any left a one-cell slot from the new building's wall (a house beside it shares
  // its wall or stands two cells clear, as the placer's slot rule has it); a house merely next door stays
  const gx = b => Math.max(b.x - (R.x + R.w), R.x - (b.x + b.w)), gy = b => Math.max(b.y - (R.y + R.h), R.y - (b.y + b.h));
  const gone = [];
  const hit = b => b.svc === 'home' && !b.open && (gx(b) < 0 && gy(b) < 0 || gx(b) === 1 && gy(b) < 0 || gy(b) === 1 && gx(b) < 0);
  for (let k = api.bld.length - 1; k >= 0; k--){ const b = api.bld[k]; if (!hit(b)) continue; api.bld.splice(k, 1); gone.push(b); if (api.razed) api.razed.push({x: b.x, y: b.y, w: b.w, h: b.h, poor: !!b.poor, rich: !!b.rich, quarter: b.quarter || null});
    for (let kk = api.props.length - 1; kk >= 0; kk--){ const p = api.props[kk], px = Math.floor(p.x), py = Math.floor(p.y); if (px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h) api.props.splice(kk, 1); }
    for (let kk = api.objs.length - 1; kk >= 0; kk--){ const o = api.objs[kk]; if (o.in === b || (o.x >= b.x && o.x < b.x + b.w && o.y >= b.y && o.y < b.y + b.h)) api.objs.splice(kk, 1); }
    for (const L of [api.decals, api.deco || []]) for (let kk = L.length - 1; kk >= 0; kk--){ const d = L[kk]; if (d.c >= b.x && d.c < b.x + b.w && d.r >= b.y && d.r < b.y + b.h) L.splice(kk, 1); }      // (its floor's marks and the things hung on its walls)
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const i = at(x, y); if (i < 0) continue; api.tiles[i] = 1; api.sky[i] = 1; api.fk[i] = api.ground; api.used[i] = 0; api.block[i] = 0; } } 
  // and what stood in their yards (sheds, privies, fences, washing lines, hives, a woodstack): the families took it with
  // them to the grown quarter, so nothing of a gone house is left standing beside the new building
  for (const b of gone){ const x0 = b.x - 3, y0 = b.y - 3, x1 = b.x + b.w + 3, y1 = b.y + b.h + 3;
    for (let kk = api.objs.length - 1; kk >= 0; kk--){ const o = api.objs[kk]; if (!YARD.has(o.type) || o.in || o.x < x0 || o.y < y0 || o.x + o.w > x1 || o.y + o.h > y1) continue;
      if (api.bld.some(q => o.x < q.x + q.w && q.x < o.x + o.w && o.y < q.y + q.h && q.y < o.y + o.h)) continue;      // (a churchyard's fence, another house's own)
      api.objs.splice(kk, 1); for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ const j = at(x, y); if (j >= 0){ api.used[j] = 0; api.block[j] = 0; } } } }
  // (round 8) and the rest of each gone house's own yard, however deep it ran: nothing of theirs is left behind
  if (api.yards && api.PL && api.PL.clear) for (const Y of api.yards){ if (!gone.includes(Y.b)) continue; const inY = (x, y) => x >= Y.x && x < Y.x + Y.w && y >= Y.y && y < Y.y + Y.h;
    for (const o of api.objs.slice()) if (!o.in && YARD_OBJ.has(o.type) && inY(o.x, o.y)) api.PL.clear(o, 'yardback');
    for (const p of api.props.slice()) if (YARD_PROP.has(p.type) && inY(Math.floor(p.x), Math.floor(p.y))) api.PL.clear(p, 'yardback'); } }
const YARD = new Set(['shed', 'privy', 'fence', 'paling', 'kennel', 'washline', 'woodstack', 'coop', 'beehives', 'rainbarrel', 'barrelstack', 'handcart', 'firewood']);
/* a neighbour's back yard (round 8, the user's sign-off r8_yard: "A neighbour's back yard moved back from a new hall"):
   what a household keeps in its yard, as models (YARD_OBJ) and as sprites (YARD_PROP); FENCES are not moved, they go */
export const YARD_OBJ = new Set([...YARD, 'hedge', 'wall_lo', 'fruittree', 'haystack', 'barrow', 'planter', 'grindstone', 'cratestack', 'cargo', 'anvil', 'hotspring']);
export const YARD_PROP = new Set(['f_washline', 'f_woodpile', 'f_bucket', 'f_flowers', 'f_barrels', 'f_sacks', 'f_kegs', 'icrate', 'f_rubble']);
const FENCES = new Set(['fence', 'paling', 'hedge', 'wall_lo']);
/* the things of households' yards within a cell of R's walls (against them, or one cell off): out of doors, off the streets, in no building, inside
   a yard (L.yards: each with its house, b) or, failing that, with a house within three cells. gone: its house was
   taken down for the new building (the family took it with them). L: {objs, props, bld, street, W, yards} */
export function neighbourYard(L, R){ const out = [], W = L.W, homes = L.bld.filter(b => b.svc === 'home' && !b.open), standing = new Set(L.bld);
  const near = (x, y, w, h) => x + w > R.x - 2 && x < R.x + R.w + 2 && y + h > R.y - 2 && y < R.y + R.h + 2 && !(x + w > R.x && x < R.x + R.w && y + h > R.y && y < R.y + R.h);
  const gap = (b, x, y) => Math.max(b.x - x, x - (b.x + b.w - 1), b.y - y, y - (b.y + b.h - 1), 0);
  const ownerOf = (x, y) => { for (const e of [0, 1]) for (const Y of L.yards || []) if (x >= Y.x - e && x < Y.x + Y.w + e && y >= Y.y - e && y < Y.y + Y.h + e && Y.b && Y.b.svc === 'home') return {b: Y.b, Y, gone: !standing.has(Y.b)};      // (in it, else spilling a cell over its edge: a shed's second cell)
    let best = null, bd = 4; for (const b of homes){ const d = gap(b, x, y); if (d < bd){ bd = d; best = b; } } return best ? {b: best, Y: null, gone: false} : null; };
  const inBld = (x, y) => L.bld.some(b => !b.open && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  for (const o of L.objs){ if (o.in || !YARD_OBJ.has(o.type) || !near(o.x, o.y, o.w || 1, o.h || 1) || L.street[o.y*W + o.x] || inBld(o.x, o.y)) continue; const q = ownerOf(o.x, o.y); if (q) out.push(Object.assign({item: o, obj: true}, q)); }
  for (const p of L.props){ const x = Math.floor(p.x), y = Math.floor(p.y); if (!YARD_PROP.has(p.type) || !near(x, y, 1, 1) || L.street[y*W + x] || inBld(x, y)) continue; const q = ownerOf(x, y); if (q) out.push(Object.assign({item: p, obj: false}, q)); }
  return out; }
/* move a neighbour's yard back from a new building heroes use (R): each thing against its wall goes to the far side of
   its own yard (two clear cells or more from the wall; else by its house), through the placer, as far from the new
   building as it can; a fence, a thing of a household that moved out, or one with no room left is cleared (reason
   'yardback'). Returns {moved, cleared} */
function tidyNeighbours(api, R){ const PL = api.PL, list = neighbourYard({objs: api.objs, props: api.props, bld: api.bld, street: api.street, W: api.W, yards: api.yards}, R); let moved = 0, cleared = 0;
  const far = (x, y, w, h) => Math.max(R.x - (x + w), x - (R.x + R.w), R.y - (y + h), y - (R.y + R.h)) + 1;      // cells between it and the wall, plus one
  for (const {item, obj, b, Y, gone} of list){ const type = item.type, v = item.v || 0, w = obj ? item.w || 1 : 1, h = obj ? item.h || 1 : 1;
    PL.clear(item, 'yardback');
    if (FENCES.has(type) || gone){ cleared++; continue; }
    const A = Y ? {x0: Y.x, y0: Y.y, x1: Y.x + Y.w - w, y1: Y.y + Y.h - h} : {x0: b.x - 3, y0: b.y - 3, x1: b.x + b.w + 2, y1: b.y + b.h + 2};
    const cand = []; for (let y = A.y0; y <= A.y1; y++) for (let x = A.x0; x <= A.x1; x++){ const i = api.at(x, y); if (i < 0 || api.street[i] || far(x, y, w, h) < 3) continue;
      if (api.bld.some(q => !q.open && x + w > q.x && x < q.x + q.w && y + h > q.y && y < q.y + q.h)) continue;
      if (api.bld.some(q => !q.open && q.svc !== 'home' && x + w > q.x - 2 && x < q.x + q.w + 2 && y + h > q.y - 2 && y < q.y + q.h + 2)) continue;      // (nor against another building heroes use: moved off one wall onto the next, iq-m5-115)
      cand.push([x, y, far(x, y, w, h)*2 - Math.max(b.x - x, x - (b.x + b.w - 1), b.y - y, y - (b.y + b.h - 1), 0) + h01('yb', api.P.id, x, y)*.5]); }
    cand.sort((p, q) => q[2] - p[2]);
    let ok = false; for (const [x, y] of cand){ if (PL.put(type, x, y, v, obj ? {} : undefined)){ ok = true; break; } }
    if (ok) moved++; else cleared++; }
  return {moved, cleared}; }
function applyWork(api, w, K, R, keepOut){ const {at, tiles} = api, m = K.use ? 0 : 1; if (api.deck) api.deck(R, m);      // (a building on a deck of its own size, never a one-cell slot of boards beside it; a work out of doors with room round it for its builders)
  if (K.use) razeHomes(api, R);
  if (!keepOut){ keepOut = new Set(); for (const o of api.objs) if (!clearable(o.type)) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) keepOut.add(at(x, y)); for (const p of api.props) if (!clearable(p.type)) keepOut.add(at(Math.floor(p.x), Math.floor(p.y))); }
  // clear the plot of what stood there (a yard's things, a hedge, a tree)
  const inR = (x, y) => x >= R.x - m && x < R.x + R.w + m && y >= R.y - m && y < R.y + R.h + m;
  for (let k = api.props.length - 1; k >= 0; k--){ const p = api.props[k]; if (inR(Math.floor(p.x), Math.floor(p.y))){ const i = at(Math.floor(p.x), Math.floor(p.y)); api.used[i] = 0; api.block[i] = 0; api.props.splice(k, 1); } }
  for (let k = api.objs.length - 1; k >= 0; k--){ const o = api.objs[k]; if (o.x + o.w > R.x - m && o.x < R.x + R.w + m && o.y + o.h > R.y - m && o.y < R.y + R.h + m){ for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); api.used[i] = 0; api.block[i] = 0; } api.objs.splice(k, 1); } }
  for (let y = R.y - m; y < R.y + R.h + m; y++) for (let x = R.x - m; x < R.x + R.w + m; x++){ const i = at(x, y); if (i >= 0 && !keepOut.has(i)) api.used[i] = 0; }
  // the neighbours' yards beside it moved back (round 8): nothing of a household against the new building's wall
  const tidy = K.use && api.PL && api.PL.clear ? tidyNeighbours(api, R) : null;
  const res = applyWork2(api, w, K, R); if (res && tidy) res.tidy = tidy; return res; }
/* the chapter house's stable yard (CQ5): a hitching rail, a trough and hay; a mounting block and a cart from stage II */
function chapterYard(api, Y, stage){ const P = api.PL, x0 = Y.x, y0 = Y.y, x1 = Y.x + Y.w - 1, y1 = Y.y + Y.h - 1;
  P.put('hitchrail', x0 + 1, y0 + 1, 1) || api.PL.put('f_fence_v', x0 + 1, y0 + 1, 0); P.put('trough', x1, y0 + 3, 1) || P.put('trough', x1, y1 - 2, 1) || P.put('trough', x0 + 1, y0 + 4, 0); P.put('f_hay', x1, y1 - 1, 0);
  if (stage >= 2){ P.put('haystack', x0, y1, 0); P.put('handcart', x1, y0 + 1, 1); } if (stage >= 3) P.put('lamppost', x0, y0, 0);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (((x*7 + y*3) % 5) === 0) api.decals.push({c: x, r: y, type: 'd_straw'}); }
function applyWork2(api, w, K, R){ const {at, tiles} = api;
  if (w.done){
    // a district building with its yard beside it, or open bays with no building (iq-m5-049b)
    if (K.open){ const b = api.openPlace ? api.openPlace(K.use, R, K.label) : null; return {work: w, rect: R, site: false, b, open: true}; }
    if (K.yard){ const Rb = {x: R.x, y: R.y, w: R.w - K.yard, h: R.h}, Y = {x: R.x + R.w - K.yard, y: R.y, w: K.yard, h: R.h};
      const b = api.building(Rb.x, Rb.y, Rb.w, Rb.h, K.use, {doors: 1, work: w.id, name: K.label}); if (b){ api.furnish(b); b.work = w.id; for (const [x, y, sx, sy] of b.doors || []) clearPlot(api, x + sx, y + sy, 1, 1, true); }
      return {work: w, rect: R, site: false, b, yard: Y}; }
    /* the guild's chapter house (CQ5): the house on the plot less its stable yard, by its stage (sim/chapter.js) */
    if (K.use === 'chapterhouse'){ const yw = R.w >= 9 ? 3 : 0, Rb = {x: R.x, y: R.y, w: R.w - yw, h: R.h}, Y = {x: R.x + R.w - yw, y: R.y, w: yw, h: R.h};
      const b = api.building(Rb.x, Rb.y, Rb.w, Rb.h, 'guild', {doors: 1, work: w.id, chapter: true, cstage: w.stage || 1, craise: w.raise || 0}); if (b){ api.furnish(b); b.work = w.id; for (const [x, y, sx, sy] of b.doors || []) clearPlot(api, x + sx, y + sy, 1, 1, true); }
      if (yw && api.PL) chapterYard(api, Y, w.stage || 1); return {work: w, rect: R, site: false, b, yard: yw ? Y : null}; }
    if (K.use){ const b = api.building(R.x, R.y, R.w, R.h, K.use, {doors: 1, work: w.id, name: K.label}); if (b){ api.furnish(b); b.work = w.id; for (const [x, y, sx, sy] of b.doors || []) clearPlot(api, x + sx, y + sy, 1, 1, true);
        if (!K.prosper && !K.district && K.use !== 'chapterhouse'){ b.greatWork = GREAT_WORKS.has(w.kind) ? w.kind : null; b.fit = api.fit || null; markWork(api, w, R, b); } }      // (the guild's own: its shape by country, a plaque, its banner, iq-m5-341)
      return {work: w, rect: R, site: false, b}; }      // (nothing the yard's things put down stands in its doorway)
    const sp = pieceOf(w.kind, api.fit), o = (sp && api.PL.put(sp[0], R.x, R.y, sp[1], {cond: 'new'})) || api.PL.put(K.piece[0], R.x, R.y, K.piece[1], {cond: 'new'}); if (o) markWork(api, w, R, null); return {work: w, rect: R, site: false, piece: o}; }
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

/* the gatehouse's plot: the main road in from the gate, a few cells inside, with room for a tower (3 x 3) a cell clear of
   the road on either side; the rect spans both towers and the road between ({x, y, w, h, a: [x, y], b: [x, y]}) */
function gatePlot(api, keepOut, inBld){
  const {W, H, at, tiles, sky, street} = api, gx = Math.floor(api.gate[0]), gy = Math.floor(api.gate[1]);
  const free = (x0, y0) => { for (let y = y0; y < y0 + 3; y++) for (let x = x0; x < x0 + 3; x++){ const i = at(x, y); if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1 || i < 0 || tiles[i] !== 1 || !sky[i] || inBld[i] || keepOut.has(i) || street[i] || api.noWork && api.noWork[i]) return false; } return true; };
  for (let y = gy - 1; y > gy - 16 && y > 2; y--){ const i0 = at(gx, y); if (i0 < 0 || !(street[i0] >= 1)) continue;
    let xa = gx, xb = gx; while (xa - 1 > 0 && street[at(xa - 1, y)] >= 1) xa--; while (xb + 1 < W - 1 && street[at(xb + 1, y)] >= 1) xb++;
    if (xb - xa > 7) continue;      // a square or a cross street here, not the road in
    for (const g of [1, 2]){ const a = [xa - g - 3, y - 1], b = [xb + g + 1, y - 1]; if (free(a[0], a[1]) && free(b[0], b[1])) return {x: a[0], y: a[1], w: b[0] + 3 - a[0], h: 3, a, b}; } }
  return null; }
/* clear a plot of what may be cleared (a yard's things, a hedge, a tree), keeping anything that may not */
function clearPlot(api, x0, y0, w, h, door){ const {at} = api;
  for (let k = api.props.length - 1; k >= 0; k--){ const p = api.props[k], px = Math.floor(p.x), py = Math.floor(p.y); if (px >= x0 && px < x0 + w && py >= y0 && py < y0 + h && (door || clearable(p.type))){ const i = at(px, py); api.used[i] = 0; api.block[i] = 0; api.props.splice(k, 1); } }
  for (let k = api.objs.length - 1; k >= 0; k--){ const o = api.objs[k]; if (o.x + o.w > x0 && o.x < x0 + w && o.y + o.h > y0 && o.y < y0 + h && clearable(o.type)){ for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++){ const i = at(x, y); api.used[i] = 0; api.block[i] = 0; } api.objs.splice(k, 1); } } }
/* where builders stand round a rect: open ground a cell out */
function ringSpots(api, R){ const {at, tiles} = api, out = []; for (let x = R.x - 1; x <= R.x + R.w; x++) for (const y of [R.y - 1, R.y + R.h]){ const i = at(x, y); if (i >= 0 && tiles[i] === 1 && !api.block[i]) out.push([x + .5, y + .5]); }
  for (let y = R.y; y < R.y + R.h; y++) for (const x of [R.x - 1, R.x + R.w]){ const i = at(x, y); if (i >= 0 && tiles[i] === 1 && !api.block[i]) out.push([x + .5, y + .5]); } return out; }
function applySpecial(api, w, K, R){
  if (K.where === 'service'){ const b = api.bld.find(q => q.svc === K.svc && !q.open && q.x === R.x && q.y === R.y) || api.bld.find(q => q.svc === K.svc && !q.open); if (!b) return null;
    if (w.done){ b.renewAt = w.at != null ? w.at : 0; markWork(api, w, R, b); return {work: w, rect: R, site: false, b}; }
    // the temple in scaffolding: a frame at each corner, stone and timber stacked by its walls, a cart of slates
    // (along the two faces seen from the street, the south and the east, every few cells, and at the corners)
    let sc = 0; const face = []; for (let k = 1; k < R.w - 1; k += 3) face.push([R.x + k, R.y + R.h]); for (let k = 1; k < R.h - 1; k += 3) face.push([R.x + R.w, R.y + k]);
    // (on the street too, where a temple usually stands, but never before a door)
    const doorOut = new Set((b.doors || []).flatMap(([x, y, sx, sy]) => [api.at(x + sx, y + sy), api.at(x + 2*sx, y + 2*sy), api.at(x + sx + sy, y + sy + sx), api.at(x + sx - sy, y + sy - sx)])), may = (x, y) => !doorOut.has(api.at(x, y));
    for (const [x, y] of face.concat([[R.x + R.w, R.y + R.h], [R.x - 1, R.y + R.h], [R.x + R.w, R.y - 1], [R.x - 1, R.y - 1]])){ if (sc >= 5) break; if (may(x, y) && api.PL.put('scaffold', x, y, sc, {road: true})) sc++; }
    const ring = ringSpots(api, R).filter(([x, y]) => may(Math.floor(x), Math.floor(y))); let n = 0; for (let k = 0; k < ring.length && n < 3; k++){ const [x, y] = ring[(k*5 + 2) % ring.length]; if (api.PL.put(n === 2 ? 'firewood' : 'stonepile', Math.floor(x), Math.floor(y), n, {road: true})) n++; }
    for (let k = 0; k < ring.length; k++){ const [x, y] = ring[(k*7 + 1) % ring.length]; if (api.PL.put('handcart', Math.floor(x), Math.floor(y), 0, {road: true})) break; }
    return {work: w, rect: R, site: true, spots: ringSpots(api, R), b}; }
  // the gatehouse: two towers either side of the road in
  const a = R.a || [R.x, R.y], b = R.b || [R.x + R.w - 3, R.y];
  for (const [x, y] of [a, b]) clearPlot(api, x, y, 3, 3);
  if (w.done){ const sp = pieceOf(w.kind, api.fit) || K.piece, put2 = (x, y) => api.PL.put(sp[0], x, y, sp[1], {cond: 'new'}) || api.PL.put(K.piece[0], x, y, K.piece[1], {cond: 'new'}), p1 = put2(a[0], a[1]), p2 = put2(b[0], b[1]);
    if (p1) markWork(api, w, {x: a[0], y: a[1], w: 3, h: 3}, null); if (p2 && GREAT_WORKS.has(w.kind)) bannerBy(api, {x: b[0], y: b[1], w: 3, h: 3}, w);
    return {work: w, rect: R, site: false, piece: p1 && p2 ? p1 : null}; }
  for (const [x, y] of [a, b]){ for (let yy = y; yy < y + 3; yy++) for (let xx = x; xx < x + 3; xx++){ const i = api.at(xx, yy); api.fk[i] = api.FK.sand; api.decals.push({c: xx, r: yy, type: 'd_dirt'}); }
    api.PL.put('scaffold', x, y, 0); api.PL.put('scaffold', x + 2, y + 2, 1); }
  let n = 0; for (const [x, y] of [[a[0] - 1, a[1] + 1], [b[0] + 3, b[1] + 1], [a[0] + 1, a[1] - 1], [b[0] + 1, b[1] - 1]]) if (n < 3 && api.PL.put(n === 2 ? 'firewood' : 'stonepile', x, y, n)) n++;
  const spots = ringSpots(api, {x: a[0], y: a[1], w: 3, h: 3}).concat(ringSpots(api, {x: b[0], y: b[1], w: 3, h: 3}));
  return {work: w, rect: R, site: true, spots}; }

/* ---------------------------------------------------------------- the guild's own (iq-m5-341, the user's 2A of 28 Nov) */
/* a work the guild funds is built in the town's own style: its finished piece by the country (api.fit, src/world/identity.js
   fitKey; view/propart.js townwell, townfount, towntower, townstatue), a plaque beside it naming the guild, and on the
   great works the guild's banner on a pole (view/citymap.js draws it in the livery and arms, view/bannerart.js guildPole) */
export const FIT_I = {lowland: 0, port: 1, fen: 2, mine: 3, frost: 4, capital: 5, weald: 6};
const STYLED = {well: 'townwell', fountain: 'townfount', watchtower: 'towntower', gatehouse: 'towntower', monument: 'townstatue'};
export const GREAT_WORKS = new Set(['watchtower', 'gatehouse', 'markethall', 'crafthall', 'monument', 'chapel']);
export const pieceOf = (kind, fit) => { const t = STYLED[kind]; if (!t) return null; const i = FIT_I[fit] != null ? FIT_I[fit] : 0; return [t, kind === 'gatehouse' ? 8 + i : i]; };
/* the cells beside a work its plaque and banner may stand on: open ground a cell out, never before a door, nearest a street first */
function besideOf(api, R, b, plaza){ const out = (b && b.doors || []).flatMap(([x, y, sx, sy]) => [api.at(x + sx, y + sy), api.at(x + 2*sx, y + 2*sy)]), no = new Set(out);
  return ringSpots(api, R).map(([x, y]) => [Math.floor(x), Math.floor(y)]).filter(([x, y]) => !no.has(api.at(x, y)) && (plaza || !(api.street && api.street[api.at(x, y)] >= 2)))
    .sort((p, q) => streetNear(api, q) - streetNear(api, p) || p[1] - q[1] || p[0] - q[0]); }
const streetNear = (api, [x, y]) => { let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const i = api.at(x + dx, y + dy); if (i >= 0 && api.street && api.street[i]) n++; } return n; };
function markWork(api, w, R, b){ const K = WORK_KINDS[w.kind] || {}, plaza = K.where === 'square' || K.where === 'green', L = besideOf(api, R, b, plaza).concat(besideOf(api, {x: R.x - 1, y: R.y - 1, w: R.w + 2, h: R.h + 2}, b, plaza)), i = FIT_I[api.fit] != null ? FIT_I[api.fit] : 0;
  let placed = null; for (const o2 of [{face: 'lane'}, {face: 'lane', road: true}]){ for (const [x, y] of L){ placed = api.PL.put('worksplaque', x, y, i, o2); if (placed) break; } if (placed) break; }
  if (placed) placed.plaque = w.kind; else if (globalThis.__IQ_WORKS) (globalThis.__IQ_WORKS.miss || (globalThis.__IQ_WORKS.miss = [])).push({place: api.P.id, kind: w.kind, why: L.length ? L.slice(0, 6).map(([x, y]) => api.PL.fits('worksplaque', x, y, i, {})).join(',') : 'no cells'});
  if (GREAT_WORKS.has(w.kind)) bannerBy(api, R, w, b); }
function bannerBy(api, R, w, b){ for (const [x, y] of besideOf(api, R, b).reverse()){ const o = api.PL.put('bannerpole', x, y, 0); if (o){ o.guild = true; o.work = w.kind; return o; } } return null; }
