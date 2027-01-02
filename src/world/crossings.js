/* Where the realm map's roads and streets cross water (iq-m5-067b, the user's 1 Nov: "check the realm world map and ensure
   all assets are placed correctly like bridges should join across visually properly"). The World Builder lays every
   crossing here once, from the roads' own lines (sim/roadline.js), the places' streets and the rivers and lakes as the map
   paints them, so the map draws it and the policing checks it from the same numbers (tools/police/realm67b.mjs):
     - a bridge spans bank to bank along the road's own way over the water: each end an abutment BANK map pixels onto dry
       ground, on the road's line, so the road runs straight onto the deck at both ends; piers stand in the stream where
       the span is long; stone for the main roads (the coach lines), a great or river town's streets and the hard country
       (the Frostspine, the Cinder Reach, the hills and peaks), timber on the byways of the farmland and the fen; a
       town's main bridge over more than CROSS.stoneOver of water is stone whatever the town (iq-m5-067i: Reedmarsh's);
     - at a river town or a landing whose waypoint lies in the stream (roadline.js wetNodes) one bridge spans the river on
       the waypoint, from bridgehead to bridgehead, and every road there leaves from it;
     - where the water is broad (REALM_SCALE.ferryAt) out in the country a ferry takes the road across on its rope between
       two slipways, one on each bank;
     - where a road runs over a lake's shallows (the drowned abbey's) a timber causeway on trestles carries it.
   Entries: {id, k: 'bridge' | 'ferry' | 'causeway', mat: 'stone' | 'timber', a: [x, y], b: [x, y], x, y (the middle),
   ux, uy (a to b, unit), len, w (the water's half width), wet: [t0, t1] (where along the deck the water is), piers: [t],
   by: 'road' | 'street' | 'node', road (the stretch or the place), water: 'river' | 'lake'}. Pure geometry from the
   world's fixed tables: no random streams, the same on every machine; nothing in the simulation reads it. */
import { NODES, MAP_ROADS as ROADS } from '../sim/realm.js';      // (the lanes too, iq-m5-067i)
import { RIVERS, LAKES, COAST, PLACES, REGIONS, COACH_LINES, regionsAt, cityWay } from '../sim/world.js';
import { realmRivers, coastLine, riverHalf, riverHalfAt, REALM_SCALE, townOnMap, TOWN_R } from './rules.js';
import { TOWNS } from './towns.js';
import { LAND_ROADS } from '../sim/newlands.js';
import { roadLine, roadOut, wetNodes, wetCrosses, BANK, groundAt, riverCrossings } from '../sim/roadline.js';

export const CROSS = {bank: BANK, pierEvery: 9, pierFrom: 13, deck: REALM_SCALE.bridge.deck, lakeIn: 1.2, stoneOver: 18, stoneEvery: 7};      // (a broad stone span stands on more piers, so its arches read: iq-m5-067i)
const coastAt = coastLine(COAST);
let RS = null;
/* the rivers as the map paints them, as segments [x1, y1, x2, y2, half width, name] */
export const riverSegs = () => RS || (RS = realmRivers(RIVERS, coastAt, 3400).flatMap(rv => rv.pts.slice(0, -1).map((p, i) => [p[0], p[1], rv.pts[i + 1][0], rv.pts[i + 1][1], riverHalfAt(rv, i), rv.name])));
export const segDist = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };
/* how far a point is inside the water: > 0 in a river (its depth past the bank) or a lake, with what it is */
export function waterAt(x, y){
  let best = null;
  for (const [x1, y1, x2, y2, w, name] of riverSegs()){ if (x < Math.min(x1, x2) - w - 3 || x > Math.max(x1, x2) + w + 3 || y < Math.min(y1, y2) - w - 3 || y > Math.max(y1, y2) + w + 3) continue;
    const d = segDist(x, y, x1, y1, x2, y2); if (d < w + 1.6 && (!best || w + 1.6 - d > best.in)) best = {in: w + 1.6 - d, k: 'river', w, name}; }      // (the bank, 1.6 wide, is the river's own)
  for (const [lx, ly, a, b] of LAKES){ const e = Math.hypot((x - lx)/a, (y - ly)/b); if (e < CROSS.lakeIn && (!best || best.k !== 'river')) best = {in: CROSS.lakeIn - e, k: 'lake', w: Math.min(a, b), name: 'lake'}; }
  return best;
}
/* a place's streets on the map, as view/realmmap.js layoutPlaces lays them: out from the square along every road that
   leaves it, the main street of a river town down to its bridge, rings and spokes in the great places.
   {cx, cy, R, MET, onMap, dirs, sw, paveK, streets: [{seg: [x1, y1, x2, y2, half width], big, main}]} */
const PS = new Map();
export function placeStreets(pl){
  let o = PS.get(pl.id); if (o) return o;
  const node = NODES[pl.node], MET = TOWNS[pl.id] && TOWNS[pl.id].size ? TOWNS[pl.id] : null, R = MET && REALM_SCALE.city[pl.kind] || TOWN_R[pl.kind] || 40;
  const onMap = townOnMap(pl, TOWNS[pl.id], node), [cx, cy] = onMap || node;
  const ns = []; for (const rd of pl.land ? LAND_ROADS.map(q => q[0]) : ROADS){ const i = rd.indexOf(pl.node); if (i < 0) continue; if (i > 0) ns.push(roadOut(pl.node, rd[i - 1], 46)); if (i < rd.length - 1) ns.push(roadOut(pl.node, rd[i + 1], 46)); }
  const dirs = ns.map(([nx, ny]) => { const L = Math.hypot(nx - cx, ny - cy) || 1; return [(nx - cx)/L, (ny - cy)/L]; });
  const sw = pl.kind === 'village' ? 2.5 : 3.5, paveK = pl.kind === 'stilt' ? 'boards' : pl.kind === 'village' ? 'road' : 'cobble', streets = [];
  for (const [dx, dy] of dirs) streets.push({seg: [cx, cy, cx + dx*R*.95, cy + dy*R*.95, sw], big: !!MET || !!onMap});
  // the main street down to the bridge at the place's map point: to the bridgehead on the square's bank (the bridge
  // itself is laid with the crossings), and on from the far bridgehead a little way
  if (onMap){ const W = wetNodes().get(pl.node);
    if (W && W.heads[1] && W.heads[-1]){ const near = [1, -1].map(sg => W.heads[sg]).sort((p, q) => Math.hypot(p[0] - cx, p[1] - cy) - Math.hypot(q[0] - cx, q[1] - cy)), [h0, h1] = near, L = Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) || 1;
      streets.push({seg: [cx, cy, h0[0], h0[1], sw], big: true, main: true}, {seg: [h1[0], h1[1], h1[0] + (h1[0] - h0[0])/L*10, h1[1] + (h1[1] - h0[1])/L*10, sw], big: true, main: true}); }
    else streets.push({seg: [cx, cy, node[0] + (node[0] - cx)*.3, node[1] + (node[1] - cy)*.3, sw], big: true, main: true}); }
  // a street keeps to dry ground at its ends: one that starts in the river (a great city laid about its river) starts on
  // the bank, one that ends in it stops at the bank; across the water it goes over a bridge (mapCrossings)
  if (pl.kind !== 'stilt') for (const st of streets){ const [x1, y1, x2, y2] = st.seg, L = Math.hypot(x2 - x1, y2 - y1) || 1, P = f => [x1 + (x2 - x1)*f, y1 + (y2 - y1)*f], wet = f => { const q = waterAt(...P(f)); return q && q.k === 'river'; };
    let a = 0, b = 1; while (a < 1 && wet(a)) a += .5/L; while (b > a && wet(b)) b -= .5/L;
    if (cy < 0) for (let f = a; f < b; f += .5/L) if (wet(f)){ b = Math.max(a, f - .5/L); break; }      /* (a northern place's street stops at its river's bank: the road's own bridge or the riverboats take the way over, M6.7) */
    if (a > 0 || b < 1){ const A = P(Math.min(1, a + .5/L)), B = P(Math.max(0, b - .5/L)); st.seg = [r1(A[0]), r1(A[1]), r1(B[0]), r1(B[1]), st.seg[4]]; if (b - a < 4/L) st.gone = true; } }
  for (let i = streets.length - 1; i >= 0; i--) if (streets[i].gone) streets.splice(i, 1);
  if (R >= 80){ const n = 10; for (let i = 0; i < n; i++){ const a1 = i/n*Math.PI*2, a2 = (i + 1)/n*Math.PI*2, rr = R*.55; streets.push({seg: [cx + Math.cos(a1)*rr, cy + Math.sin(a1)*rr, cx + Math.cos(a2)*rr, cy + Math.sin(a2)*rr, sw - .5], big: !!MET, ring: true}); }
    for (let i = 0; i < 6; i++){ const a = (i + .5)/6*Math.PI*2; streets.push({seg: [cx + Math.cos(a)*R*.2, cy + Math.sin(a)*R*.2, cx + Math.cos(a)*R*.85, cy + Math.sin(a)*R*.85, sw - 1], big: !!MET, ring: true}); } }
  if (cy < 0 && pl.kind !== 'stilt') for (const st of streets){ if (!st.ring) continue; const [x1, y1, x2, y2] = st.seg, L = Math.hypot(x2 - x1, y2 - y1) || 1, P = f => [x1 + (x2 - x1)*f, y1 + (y2 - y1)*f], wet = f => { const q = waterAt(...P(f)); return q && q.k === 'river'; };      /* (a northern town's ring streets stop at its river's bank too, iq-m5-352) */
    let a = 0, b = 1; while (a < 1 && wet(a)) a += .5/L; for (let f = a; f < b; f += .5/L) if (wet(f)){ b = Math.max(a, f - .5/L); break; }
    if (a > 0 || b < 1){ const A = P(Math.min(1, a)), B = P(Math.max(0, b)); st.seg = [r1(A[0]), r1(A[1]), r1(B[0]), r1(B[1]), st.seg[4]]; if (b - a < 4/L) st.gone = true; } }
  for (let i = streets.length - 1; i >= 0; i--) if (streets[i].gone) streets.splice(i, 1);
  o = {cx, cy, R, MET, onMap, dirs, sw, paveK, streets}; PS.set(pl.id, o); return o;
}
/* the material a road's bridge is built of: stone on the main roads and in hard country, timber on the byways */
const COACH = new Set(COACH_LINES.flatMap(l => l.slice(0, -1).map((a, i) => [a, l[i + 1]].sort().join('|'))));
const regionOf = (x, y) => { let best = 'heartland', bd = Infinity; for (const [k, R] of regionsAt(x, y)){ const d = Math.hypot(x - R.at[0], y - R.at[1])/R.reach; if (d < bd){ bd = d; best = k; } } return best; };
export function bridgeMat(x, y, o = {}){
  if (o.street) return o.stilt ? 'timber' : o.big ? 'stone' : 'timber';
  if (o.coach) return 'stone'; const reg = regionOf(x, y), gr = groundAt(x, y);
  if (reg === 'gloamfen') return 'timber';
  if (reg === 'fells' || reg === 'hoarfast' || reg === 'skerry') return 'rope';      /* (the high north's gorges are crossed by rope bridges, M6.7, iq-m5-352: realmart.js span draws them sagging between their posts) */
  return reg === 'frostspine' || reg === 'cinder' || gr === 'peaks' || gr === 'hills' || gr === 'ash' ? 'stone' : 'timber';
}
/* the runs of a line that lie over water, as distances along it: [{s0, s1, water, w}] */
function wetRuns(pts, step = .5){
  const out = []; let cur = null, s = 0;
  for (let i = 0; i + 1 < pts.length; i++){ const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(L/step));
    for (let k = i ? 1 : 0; k <= n; k++){ const f = k/n, x = x1 + (x2 - x1)*f, y = y1 + (y2 - y1)*f, q = waterAt(x, y), at = s + L*f;
      if (q){ if (!cur) cur = {s0: at, s1: at, water: q.k, w: q.w, name: q.name, deep: q.in}; else { cur.s1 = at; cur.w = Math.max(cur.w, q.w); cur.deep = Math.max(cur.deep, q.in); if (q.k === 'river') cur.water = 'river'; } }
      else if (cur){ out.push(cur); cur = null; } }
    s += L; }
  if (cur) out.push(cur);
  return out;
}
const pointAt = (pts, s) => { let acc = 0; for (let i = 0; i + 1 < pts.length; i++){ const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (acc + L >= s || i === pts.length - 2){ const f = L ? Math.max(0, Math.min(1, (s - acc)/L)) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0])*f, pts[i][1] + (pts[i + 1][1] - pts[i][1])*f]; } acc += L; } return pts[0].slice(); };
const subLine = (pts, s0, s1) => { const out = [pointAt(pts, Math.max(0, s0))]; let acc = 0; for (let i = 0; i + 1 < pts.length; i++){ acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); if (acc > s0 && acc < s1) out.push(pts[i + 1].slice()); } out.push(pointAt(pts, s1)); return out; };
const lenOf = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };
const r1 = v => Math.round(v*10)/10;
/* one crossing from a to b: its way, length, the stretch over water and its piers */
function span(a, b, k, mat, extra){
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0])/len, uy = (b[1] - a[1])/len;
  let t0 = null, t1 = null; for (let t = 0; t <= len; t += .25){ if (waterAt(a[0] + ux*t, a[1] + uy*t)){ if (t0 == null) t0 = t; t1 = t; } }
  if (t0 == null){ t0 = len/2; t1 = len/2; }
  const wetL = t1 - t0, piers = [], every = mat === 'stone' && wetL > CROSS.stoneOver ? CROSS.stoneEvery : CROSS.pierEvery; if (k !== 'causeway' && wetL > CROSS.pierFrom){ const n = Math.max(1, Math.round(wetL/every) - 1); for (let i = 1; i <= n; i++) piers.push(r1(t0 + wetL*i/(n + 1))); }
  return Object.assign({k, mat, a: a.map(r1), b: b.map(r1), x: r1((a[0] + b[0])/2), y: r1((a[1] + b[1])/2), ux: Math.round(ux*1000)/1000, uy: Math.round(uy*1000)/1000, len: r1(len), wet: [r1(t0), r1(t1)], piers}, extra);
}
/* the deck as a segment, and whether a point lies on it (within half its width, between its ends) */
export const onDeck = (c, x, y, pad = 0) => { const dx = x - c.a[0], dy = y - c.a[1], t = dx*c.ux + dy*c.uy, s = -dx*c.uy + dy*c.ux; return t >= -pad && t <= c.len + pad && Math.abs(s) <= CROSS.deck/2 + pad ? t : null; };
let CX = null;
/* every crossing on the map (lasting places only: a camp or a fair's own track keeps off the water) */
export function mapCrossings(){
  if (CX) return CX; const out = [], faults = [], covered = (x, y, m = 2) => out.some(c => onDeck(c, x, y, m) != null);
  const put = c => { c.id = c.k[0] + out.length; out.push(c); };
  // the wet waypoints first: one bridge (or ferry) on each that roads leave to both banks
  for (const W of wetNodes().values()){ const h1 = W.heads[1], h0 = W.heads[-1]; if (!h1 || !h0) continue;
    const roads = ROADS.filter(rd => rd.includes(W.id)), pl = W.place && PLACES.find(p => p.id === W.place);
    if (!wetCrosses(W.id)) continue;      // (every road keeps to one bank: no crossing here; the landing's jetty serves)
    const broad = W.w >= REALM_SCALE.ferryAt && !pl, coach = roads.some(rd => rd.some((id, i) => i + 1 < rd.length && COACH.has([id, rd[i + 1]].sort().join('|')) && (id === W.id || rd[i + 1] === W.id)));
    const mat = pl ? bridgeMat(W.x, W.y, {street: true, big: pl.kind !== 'village' && pl.kind !== 'stilt', stilt: pl.kind === 'stilt'}) : bridgeMat(W.x, W.y, {coach});
    const ex = {by: 'node', road: W.id, w: r1(W.w), water: 'river', place: W.place || null};
    let c = span(h0, h1, broad ? 'ferry' : 'bridge', mat, ex);
    // a town's main bridge over a broad river is stone on piers, even in a stilt town whose own boardwalks are timber
    // (iq-m5-067i, the user's round 13: Reedmarsh's, 21 across the Sallow, was timber on trestles)
    if (pl && c.k === 'bridge' && c.mat === 'timber' && c.wet[1] - c.wet[0] > CROSS.stoneOver) c = span(h0, h1, 'bridge', 'stone', ex);
    put(c); }
  // the roads, each stretch along its own line
  const seen = new Set();
  for (const rd of ROADS) for (let i = 0; i + 1 < rd.length; i++){ const a = rd[i], b = rd[i + 1], key = [a, b].sort().join('|'); if (seen.has(key)) continue; seen.add(key);
    const pts = roadLine(a, b), L = lenOf(pts);
    for (const run of wetRuns(pts)){ const sm = (run.s0 + run.s1)/2, [mx, my] = pointAt(pts, sm); if (covered(mx, my)) continue;
      // a true crossing goes over to the other bank (or out into a lake to what stands in it); a road that only runs into
      // the water's edge and out on the same side is a fault of its line, not a place for a bridge
      if (run.water === 'river' ? !riverCrossings(subLine(pts, run.s0 - 4, run.s1 + 4)).length : run.deep < .2 && run.s0 > .5 && run.s1 < L - .5){ faults.push({road: key, x: r1(mx), y: r1(my), water: run.water, len: r1(run.s1 - run.s0)}); continue; }
      const A = pointAt(pts, Math.max(0, run.s0 - CROSS.bank)), B = pointAt(pts, Math.min(L, run.s1 + CROSS.bank));
      const broad = run.water === 'river' && run.w >= REALM_SCALE.ferryAt;
      put(span(A, B, run.water === 'lake' ? 'causeway' : broad ? 'ferry' : 'bridge', run.water === 'lake' ? 'timber' : bridgeMat(mx, my, {coach: COACH.has(key)}), {by: 'road', road: key, w: r1(run.w), water: run.water})); } }
  // the places' streets
  for (const pl of PLACES){ if (pl.dyn || !NODES[pl.node]) continue; const P = placeStreets(pl);
    for (const st of P.streets){ const [x1, y1, x2, y2] = st.seg, pts = [[x1, y1], [x2, y2]], L = Math.hypot(x2 - x1, y2 - y1);
      for (const run of wetRuns(pts)){ if (run.water !== 'river') continue; const [mx, my] = pointAt(pts, (run.s0 + run.s1)/2); if (covered(mx, my, 12)) continue;      // (a bridge just beside it serves the street: never two side by side)
        if (run.s0 < .6 || run.s1 > L - .6) continue;      // (a street that only dips its end in the water stops at the bank)
        put(span(pointAt(pts, Math.max(0, run.s0 - CROSS.bank)), pointAt(pts, Math.min(L, run.s1 + CROSS.bank)), 'bridge', bridgeMat(mx, my, {street: true, big: st.big, stilt: pl.kind === 'stilt'}), {by: 'street', road: pl.id, w: r1(run.w), water: 'river', place: pl.id})); } } }
  out.faults = faults; return (CX = out);
}
/* a new land's bridges (Dec 2026): its rivers wind by the realm's own seed, so they are worked out by the map as the land
   opens: every stretch of a road (a line of points) that lies over one of the river's pieces [x1, y1, x2, y2, half width],
   bank to bank */
export function landBridges(ways, segs, mat = 'stone'){ const out = [];
  for (const [road, pts] of ways){ const L = lenOf(pts), wet = s => { const [x, y] = pointAt(pts, s); return segs.some(q => segDist(x, y, q[0], q[1], q[2], q[3]) < q[4] + 1.6); };
    for (let s = 0, a = null; s <= L + 1; s += 1){ const w = s <= L && wet(s); if (w && a == null) a = s; if (w || a == null) continue;
      const A = pointAt(pts, Math.max(0, a - 1 - CROSS.bank)), B = pointAt(pts, Math.min(L, s + CROSS.bank)), c = span(A, B, 'bridge', mat, {by: 'road', road, w: r1((s - a)/2), water: 'river', id: 'l' + road + out.length});
      c.wet = [CROSS.bank, r1(c.len - CROSS.bank)]; const wl = c.wet[1] - c.wet[0]; if (wl > CROSS.pierFrom){ const n = Math.max(1, Math.round(wl/CROSS.pierEvery) - 1); for (let i = 1; i <= n; i++) c.piers.push(r1(c.wet[0] + wl*i/(n + 1))); }
      if (!out.some(o => Math.hypot(o.x - c.x, o.y - c.y) < 14)) out.push(c); a = null; } }
  return out; }
/* the height of a deck at a point (map pixels; 0 off every deck): a unit crossing walks on it, rising over the abutments */
export const DECK_Z = {stone: 4, timber: 3, causeway: 2};
export function deckZ(list, x, y){
  for (const c of list){ if (c.k === 'ferry' && !c.over) continue; if (Math.abs(x - c.x) > c.len/2 + 4 || Math.abs(y - c.y) > c.len/2 + 4) continue; const t = onDeck(c, x, y, .5); if (t == null) continue;
    const Z = c.k === 'causeway' ? DECK_Z.causeway : DECK_Z[c.over ? 'stone' : c.mat], e = Math.min(t, c.len - t); return Z*Math.max(0, Math.min(1, e/CROSS.bank)); }
  return 0;
}
/* where a dungeon's picture stands on the map (iq-m5-067b): its map point, eased away from the river and the bridges
   (the gate by the Grey's upper bridge stood on it) until its footprint (by its size, as view/realmart.js siteSprite draws it) keeps off the
   water and its bank; the drowned abbey alone stands in its pool, as its tale has it. The site's own point (the
   simulation's) never moves; only the picture, its label and its tap target do */
export const SITE_FOOT = [13, 16, 19], DROWNED = new Set(['quietbells']);
const SPOTS = new Map();
export const siteFoot = s => SITE_FOOT[(s.grade || 1) <= 2 ? 0 : s.grade <= 5 ? 1 : 2];
export function siteSpot(s){
  const k = s.id + '|' + s.x + '|' + s.y; let o = SPOTS.get(k); if (o) return o;
  const r = siteFoot(s), wet = (x, y) => { let m = 0; for (let a = 0; a < 16; a++){ const px = x + Math.cos(a/16*Math.PI*2)*r, py = y + Math.sin(a/16*Math.PI*2)*r, q = waterAt(px, py); if (q && (q.k === 'river' || !DROWNED.has(s.id))) m = Math.max(m, q.in); } const q0 = waterAt(x, y); if (q0 && (q0.k === 'river' || !DROWNED.has(s.id))) m = Math.max(m, q0.in + r);
    for (const c of mapCrossings()){ const d = segDist(x, y, c.a[0], c.a[1], c.b[0], c.b[1]); if (d < r + 5) m = Math.max(m, r + 5 - d);      // (nor on a bridge,
      for (const p of [c.a, c.b, [c.x, c.y]]){ const sx = (x - y) - (p[0] - p[1]), sy = (x + y)/2 - (p[0] + p[1])/2; if (sy > 0 && sy < r*3.2 && Math.abs(sx) < r*1.5) m = Math.max(m, (r*1.5 - Math.abs(sx))*.5); } }      // nor so close in front of one that it hides it)
    return m; };
  let x = s.x, y = s.y;
  if (!cityWay(s.id)) for (let k = 0; k < 3; k++) for (const pl of PLACES){ if (pl.dyn || !NODES[pl.node]) continue;      /* never drawn inside a town (iq-m5-356; a city's own way in excepted) */
    const MET = TOWNS[pl.id] && TOWNS[pl.id].size, c = placeStreets(pl), R = (MET && REALM_SCALE.city[pl.kind] || TOWN_R[pl.kind] || 40)*(MET && TOWNS[pl.id].suburbs ? 1.22 : 1.05) + r + 6, dx = x - c.cx, dy = y - c.cy, d = Math.hypot(dx, dy);
    if (d < R){ const a = d > .5 ? Math.atan2(dy, dx) : 1; x = c.cx + Math.cos(a)*R; y = c.cy + Math.sin(a)*R; } }
  for (let it = 0; it < 90 && wet(x, y) > 0; it++){ let best = null; for (let a = 0; a < 16; a++){ const nx2 = x + Math.cos(a/16*Math.PI*2), ny2 = y + Math.sin(a/16*Math.PI*2), w = wet(nx2, ny2); if (!best || w < best[2]) best = [nx2, ny2, w]; } x = best[0]; y = best[1]; }
  o = [Math.round(x*10)/10, Math.round(y*10)/10]; SPOTS.set(k, o); return o;
}
/* the landings and the riverboats' runs (moved here from view/realmmap.js, iq-m5-067b, so the policing measures what the
   map draws): a jetty on the bank nearest each landing waypoint, run out square into the stream from the bank (it once
   snapped to the map's four directions, so on a slanting river its foot stood in the water), never across it, slid along
   the bank clear of any bridge there (a river town's main bridge is on its map point); a rowing boat alongside. Each
   riverboat run goes from landing to landing along the river's own line. {landings: [{id, x, y, ux, uy, len, w, river}],
   boatPaths: [{pts, w, from, to}]} */
let LD = null;
export function mapLandings(){
  if (LD) return LD; const landings = [], boatPaths = [], X = mapCrossings(), rivers = realmRivers(RIVERS, coastAt, 3400);
  for (const rv of rivers){ const marks = [], W = i => riverHalfAt(rv, i);
    for (const id of rv.landings || []){ const nd = NODES[id]; if (!nd) continue; let best = null;
      for (let i = 0; i + 1 < rv.pts.length; i++){ const [x1, y1] = rv.pts[i], [x2, y2] = rv.pts[i + 1], dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((nd[0] - x1)*dx + (nd[1] - y1)*dy)/l2)), px = x1 + dx*t, py = y1 + dy*t, d = Math.hypot(nd[0] - px, nd[1] - py);
        if (!best || d < best.d) best = {d, i, t, px, py, dx, dy, w: W(i)}; }
      if (!best) continue;
      const segL = Math.hypot(best.dx, best.dy) || 1, near = (x, y) => Math.min(99, ...X.map(c => segDist(x, y, c.a[0], c.a[1], c.b[0], c.b[1])));
      if (near(best.px, best.py) < best.w + 9){ // the nearest spot along its stretch of river (within 60) clear of every bridge, else the clearest
        let pick = null; for (let ds = 1; ds <= 60 && !(pick && pick.ok); ds++) for (const sg of [1, -1]){ const t = best.t + sg*ds/segL; if (t < 0 || t > 1) continue; const x = rv.pts[best.i][0] + best.dx*t, y = rv.pts[best.i][1] + best.dy*t, nr = near(x, y), ok = nr >= best.w + 9;
          if (ok && !(pick && pick.ok)) pick = {t, x, y, nr, ok}; else if (!pick || (!pick.ok && nr > pick.nr)) pick = {t, x, y, nr, ok}; }
        if (pick) Object.assign(best, {t: pick.t, px: pick.x, py: pick.y}); }
      marks.push({id, i: best.i, t: best.t, x: best.px, y: best.py});
      // the bank: the waypoint's side, or the left bank when it sits in the stream; the jetty runs square out from it
      let nx = -best.dy/segL, ny = best.dx/segL; if (best.d > 2 && (nd[0] - best.px)*nx + (nd[1] - best.py)*ny < 0){ nx = -nx; ny = -ny; }
      // (in the stream, with every road keeping to one bank: the jetty on that bank, where the road comes down to it;
      // iq-m5-067i: Sallowmouth's lane reaches the north bank, its jetty stood on the south)
      if (best.d <= 2 && !wetCrosses(id)){ const to = ROADS.flatMap(rd => { const i = rd.indexOf(id); return i < 0 ? [] : [rd[i - 1], rd[i + 1]].filter(Boolean); });
        if (to.length){ const q = roadOut(id, to[0], best.w + 4); if ((q[0] - best.px)*nx + (q[1] - best.py)*ny < 0){ nx = -nx; ny = -ny; } } }
      const ux = Math.round(-nx*100)/100, uy = Math.round(-ny*100)/100, len = Math.round(best.w*.7 + 4);
      landings.push({id, x: r1(best.px - ux*(best.w + 2)), y: r1(best.py - uy*(best.w + 2)), ux, uy, len, w: best.w, river: rv.name}); }
    marks.sort((a, b) => a.i + a.t - b.i - b.t);
    for (let k = 0; k + 1 < marks.length; k++){ const a = marks[k], b = marks[k + 1], pts = [[a.x, a.y]]; for (let i = a.i + 1; i <= b.i; i++) pts.push(rv.pts[i].slice()); pts.push([b.x, b.y]); boatPaths.push({pts, w: W(a.i), from: a.id, to: b.id}); } }
  return (LD = {landings, boatPaths});
}
/* is a point within r of a road's line (a grid of the roads' segments, 32 map pixels a cell)? The painted coast gives way
   to a road running along the shore (view/realmmap.js makeBiome), but not in a port's own harbour, where the roads end at
   the quays */
let RG = null;
const PORTS = () => PLACES.filter(p => !p.dyn && p.kind === 'port' && NODES[p.node]).map(p => NODES[p.node]).concat(Object.entries(NODES).filter(([id]) => /^p_/.test(id)).map(([, n]) => n));
export function roadNear(x, y, r){
  if (!RG){ RG = {cells: new Map(), ports: PORTS()}; const C = 32;
    for (const rd of ROADS) for (let i = 0; i + 1 < rd.length; i++){ const p = roadLine(rd[i], rd[i + 1]); for (let j = 0; j + 1 < p.length; j++){ const s = [p[j][0], p[j][1], p[j + 1][0], p[j + 1][1]];
      for (let cx = Math.floor((Math.min(s[0], s[2]) - 10)/C); cx <= Math.floor((Math.max(s[0], s[2]) + 10)/C); cx++) for (let cy = Math.floor((Math.min(s[1], s[3]) - 10)/C); cy <= Math.floor((Math.max(s[1], s[3]) + 10)/C); cy++){ const k = cx*4096 + cy; let a = RG.cells.get(k); if (!a) RG.cells.set(k, a = []); a.push(s); } } } }
  if (RG.ports.some(([px, py]) => Math.hypot(x - px, y - py) < 60)) return false;
  const a = RG.cells.get(Math.floor(x/32)*4096 + Math.floor(y/32)); if (!a) return false;
  for (const s of a) if (segDist(x, y, s[0], s[1], s[2], s[3]) < r) return true; return false;
}
