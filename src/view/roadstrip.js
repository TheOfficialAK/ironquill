/* The long road (28 Dec, the owner: "i want the game to feel ALIVE. instead of just the heroes marching place to place"):
   the country the Company walks through between two places, laid out as one long piece of road. Each stretch of SEC cells
   is a road scene's own country (sim/scene.js buildArea), seeded by the journey and how far along it lies, so the same
   stretch is always the same; the road's wander is carried on from one to the next (land.ph). Where something happens on
   the way that is not a fight, its own scene's country stands in its place, so what the Company meets is met on the road
   it is walking. View only, pure and seeded: nothing here is in the save and no die of the sim is drawn. */
import { buildArea } from '../sim/scene.js';
import { hashSeed, rng } from '../sim/rng.js';
import { STREAMS } from '../world/streams.js';
import { footOf, isTree, isBush } from '../world/catalogue.js';
import { fieldDressOf } from '../world/scenedress209.js';
import { REGIONS } from '../sim/world.js';
import { regionAt } from '../sim/changes.js';
import { WORDS, markNear } from '../sim/roadword.js';
import { gapBlock } from '../sim/narrows.js';
import { DAY, dayNo } from '../sim/realm.js';
import { SETS, changeOf, realmNow } from './roadchange.js';
import { wildDress, wildOn } from './wildscars.js';

/* cells a second of the realm's clock, on foot and by coach; the stretches laid at once; the cells a told scene walks */
export const ROADSTRIP = {sec: 46, n: 9, pace: {foot: 1, coach: 1.55}, span: 31, in: 7.5};
const SEC = ROADSTRIP.sec, H = 32, F = .21;
/* the pieces of road a journey can be walked on (the others are scenes of their own: a deck, a gallery, a field) */
const ON_ROAD = new Set(['road', 'woods', 'camp', 'shrine', 'barn', 'farm', 'fen', 'pass', 'ruin', 'crossroads', 'ford', 'battle', 'bridge', 'bridgemend', 'newbridge', 'ferry']);
/* what the plain stretches are, by the country's ground */
const LIE = {farm: ['road', 'farm', 'road', 'woods', 'road'], wood: ['woods', 'woods', 'road'], marsh: ['fen', 'road', 'fen'], hills: ['road', 'road', 'woods'], peaks: ['road'], ash: ['road']};
/* what stands by the way on a plain stretch, now and then */
const BY = {farm: ['ox_haybarn', 'ox_hayrick', 'ox_scarecrow', 'ox_cartshed', 'ox_wayshrine', 'ox_milestone', 'haystack', 'beehives', 'well', 'ox_haywain'], wood: ['ox_wayshrine', 'ox_milestone', 'waycross', 'well'], marsh: ['waycross', 'ox_milestone', 'depthpost'],
  hills: ['fx_waycairn', 'ox_wayshrine', 'ox_milestone', 'cairn'], peaks: ['fx_waycairn', 'ox_snowfence', 'cairn', 'lanternpost'], ash: ['fx_waycairn', 'cairn', 'ox_milestone']};
const groundOf = region => (REGIONS[region] || REGIONS.vellmarch).ground || 'farm';

/* a point a share f along a path's points */
export function pathAt(p, f){ let L = 0; const D = []; for (let i = 1; i < p.length; i++) D.push(L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const w = Math.max(0, Math.min(1, f))*L; let i = 0; while (i < D.length - 1 && D[i] < w) i++; const a = p[i], b = p[i + 1] || a, l0 = i ? D[i - 1] : 0, k = D[i] > l0 ? (w - l0)/(D[i] - l0) : 0; return [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k]; }

/* The stretch of the journey T the Company is on: a leg it walks or rides, from one halt to the next. {key, t0, t1: its
   seconds of travel, mode, ev: what happens on it, in order, each {e, m: seconds of travel into the journey, n: its stretch}},
   or null (a boat, a camp, no journey) */
export function legOf(T, moved){ const span = T.end - T.start; let halts = 0; for (const e of T.events || []) if (e.halt) halts += e.halt; const M = Math.max(1, span - halts);
  const legs = T.legs && T.legs.length ? T.legs : [{t0: 0, t1: 1, l0: 0, l1: 1, mode: 'foot'}], f = moved/M; let i = legs.findIndex(L => f <= L.t1); if (i < 0) i = legs.length - 1; const L = legs[i]; if (L.mode !== 'foot' && L.mode !== 'coach') return null;
  let a = i, b = i; while (a > 0 && legs[a - 1].mode === L.mode) a--; while (b < legs.length - 1 && legs[b + 1].mode === L.mode) b++;
  const t0 = legs[a].t0*M, t1 = legs[b].t1*M, v = ROADSTRIP.pace[L.mode], ev = []; let h = 0, last = -1;
  for (const e of (T.events || []).slice().sort((p, q) => p.at - q.at)){ const m = e.at*span - h; h += e.halt || 0; if (!e.scene || m < t0 || m > t1 || e.scene.fought && !WORDS[e.id] || e.scene.o.afloat || !ON_ROAD.has(e.scene.o.map)) continue;
    const n = Math.max(last + 1, Math.round(((m - t0)*v - ROADSTRIP.in)/SEC)); last = n; ev.push({e, m, n}); }
  return {key: [T.start | 0, Math.round(M), a, (T.path && T.path.length) || 0].join(':'), t0, t1, M, mode: L.mode, v, legs: legs.slice(a, b + 1), ev}; }
/* how far along the leg (in cells) the Company is after so many seconds of travel: a scene's stretch reached as it begins,
   and walked through while it plays */
export function cellAt(G, moved, met){ let x0 = 0, m0 = G.t0; for (const q of G.ev){ const X = q.n*SEC + ROADSTRIP.in; if (moved < q.m || moved === q.m && !(met && met.has(q.e))) return x0 + (X - x0)*Math.max(0, moved - m0)/Math.max(1, q.m - m0);
    x0 = X + ROADSTRIP.span; m0 = q.m; } return x0 + Math.max(0, moved - m0)*G.v; }
/* the seconds of travel at a cell: the way back of cellAt, for what country lies there */
function movedAt(G, X){ let x0 = 0, m0 = G.t0; for (const q of G.ev){ const x1 = q.n*SEC + ROADSTRIP.in; if (X < x1) return m0 + (X - x0)/Math.max(1, x1 - x0)*(q.m - m0); if (X < x1 + ROADSTRIP.span) return q.m; x0 = x1 + ROADSTRIP.span; m0 = q.m; } return m0 + (X - x0)/G.v; }

/* where the middle of stretch n lies on the map */
function ptOf(T, G, n){ const f = Math.max(0, Math.min(1, movedAt(G, (n + .5)*SEC)/G.M)); let l = f; for (const L of G.legs) if (f <= L.t1){ l = L.l0 + (L.l1 - L.l0)*(L.t1 > L.t0 ? Math.max(0, f - L.t0)/(L.t1 - L.t0) : 1); break; }
  const p = T.path || []; return p.length > 1 ? pathAt(T.phase === 'back' && !T.path ? p.slice().reverse() : p, l) : null; }
/* what is true of the country and of the road on stretch n (view/roadchange.js), read once a journey */
const NOW = new WeakMap(); export const nowOf = (g, T) => { let N = NOW.get(T); if (!N) NOW.set(T, N = Object.assign(realmNow(g, Math.floor(T.start/DAY) + 1), {at: new Map()})); return N; };
function changed(g, T, G, n, pt, region, seed){ const N = nowOf(g, T), k = G.key + ':' + n; let C = N.at.get(k); if (C) return C; const near = p => { const d = pt ? Math.hypot(p[0] - pt[0], p[1] - pt[1]) : Infinity; for (const i of [n - 1, n + 1]){ const q = ptOf(T, G, i); if (q && !G.ev.some(e => e.n === i)){ const z = Math.hypot(p[0] - q[0], p[1] - q[1]); if (z < d || z === d && i < n) return null; } } return d; };
  C = changeOf(N, {pt, region, seed}, n, near); if (C.map && G.ev.some(q => STREAMS[q.e.scene.o.map])) C.map = null; N.at.set(k, C); return C; }
/* what lies on stretch n of a leg */
export function stretchOf(g, T, G, n){ const E = G.ev.find(q => q.n === n); if (E){ const o = E.e.scene.o; return {n, map: o.map, seed: o.areaSeed != null ? o.areaSeed >>> 0 : o.seed >>> 0, land: Object.assign({}, o.land), e: E.e, region: (o.land && o.land.region) || null}; }
  const pt = ptOf(T, G, n), region = pt ? regionAt(pt[0], pt[1]) : 'vellmarch', ground = groundOf(region), seed = hashSeed('longroad', g.realm.seed, T.start | 0, n), L = LIE[ground] || LIE.farm;
  const mark = pt ? markOf(g, T, G, n, pt) : null, C = changed(g, T, G, n, pt, region, seed), going = C.going; if (mark && mark.gap) return {n, map: 'road', seed: mark.s, land: {terrain: mark.on, region, gap: mark.gap}, region, pt, mark, going};      // (the very place it was: the same narrow ground)
  return {n, map: !mark && C.map || L[seed % L.length], seed, land: {terrain: ground === 'wood' ? 'forest' : ground, region}, region, pt, mark, going, change: mark ? null : C.set}; }
/* two countries whose ground is the same underfoot can lie on one piece of road */
const look = S => { const r = S.region, t = S.land.terrain; return r === 'frostspine' || t === 'peaks' ? 'snow' : r === 'cinder' || t === 'ash' ? 'ash' : r === 'gloamfen' || t === 'marsh' ? 'fen' : 'green'; };

const isPt = a => Array.isArray(a) && a.length === 2 && typeof a[0] === 'number' && typeof a[1] === 'number';
/* everything in v moved dx cells along */
export function along(v, dx){ if (isPt(v)) return [v[0] + dx, v[1]]; if (Array.isArray(v)) return v.map(q => along(q, dx)); if (v && typeof v === 'object'){ const o = {}; for (const k of Object.keys(v)) o[k] = k === 'x' ? v[k] + dx : along(v[k], dx); return o; } return v; }

/* The road from stretch n0 on, laid as one map. {d, n0, n, secs}: d a scene's map (sim/scene.js) that long */
export function layRoad(g, T, G, n0){ const secs = []; let river = null, lk = null;
  for (let n = n0; n < n0 + ROADSTRIP.n; n++){ const S = stretchOf(g, T, G, n), k = look(S); if (lk && k !== lk && !S.e) break; if (STREAMS[S.map]){ if (river) break; river = S.map; } lk = lk || k; secs.push(S); }
  const K = secs.length, W = K*SEC, N = W*H, ph0 = (hashSeed('longroad', g.realm.seed, T.start | 0) % 600)/100, ph = n => ph0 + F*SEC*n;
  const d = {W, H, tiles: new Uint8Array(N), block: new Uint8Array(N), fk: new Uint8Array(N), wk: new Uint8Array(N), sky: new Uint8Array(N).fill(1), road: new Uint8Array(N), roomOf: new Int16Array(N), decals: [], props: [], objs: [], deco: [], traps: [], gates: [], olights: [], hide: null, lastFloor: false,
    kind: 'scene', map: 'road', under: false, stairs: null, exit: -1, ford: [], stream: null, vobjs: [], dress: []}; let snow = null;
  secs.forEach((S, i) => { const A = buildArea(S.seed, S.map, Object.assign({}, S.land, {ph: ph(S.n)})), dx = i*SEC;
    if (S.map === 'pass') openEnds(A);
    if (!i){ Object.assign(d, {region: A.region, terrain: A.terrain, coast: A.coast, rock: A.rock, bg: A.bg, line: Object.assign({}, A.line, {flat: null, cross: null})}); }
    for (const k of ['tiles', 'block', 'fk', 'wk', 'road']) for (let y = 0; y < H; y++) d[k].set(A[k].subarray(y*SEC, (y + 1)*SEC), y*W + dx);
    if (S.e){ if (!A.gap) openView(A); const m = A.spots.mid; (d.glade = d.glade || []).push([m[0] + dx, m[1] - 1.5, 9]); }
    if (A.snow){ snow = snow || new Uint8Array(N); for (let y = 0; y < H; y++) snow.set(A.snow.subarray(y*SEC, (y + 1)*SEC), y*W + dx); }
    if (A.stream){ d.stream = Object.assign({}, A.stream, {x0: A.stream.x0 + dx}); d.line.flat = A.line.flat && {x: A.line.flat.x + dx, r: A.line.flat.r}; d.crossing = A.crossing; if (A.ferry) d.ferry = along(A.ferry, dx);
      if (A.bank){ d.bank = new Float32Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d.bank[y*W + x] = x < dx ? -99 : x >= dx + SEC ? 99 : A.bank[y*SEC + x - dx]; } }
    if (A.line && A.line.cross != null) d.line.cross = A.line.cross + dx;
    for (const c of A.ford || []) d.ford.push(Math.floor(c/SEC)*W + c % SEC + dx);
    for (const q of A.decals) d.decals.push(Object.assign({}, q, {c: q.c + dx}));
    if (S.mark) S.set = Object.assign({k: S.mark.k, id: 'rm' + S.mark.day, seed: hashSeed('mark', S.mark.x*10, S.mark.y*10)}, MARKS[S.mark.k]); else if (S.change) S.set = Object.assign({k: S.change, id: 'rc' + S.n, seed: hashSeed('change', S.seed), change: true}, SETS[S.change]);
    if (S.set) laid(A, S); if (!S.e && !S.seen && !S.mark) byTheWay(A, S);
    if (!S.e){ const w = (g.realm.wild || []).length && S.pt && wildOn(g, dayNo(g), S.pt, stretchOf(g, T, G, S.n - 1).pt, stretchOf(g, T, G, S.n + 1).pt); if (w) S.wild = wildHere(A, S, w); }      /* (trees a hard fight here broke: view/wildscars.js) */
    for (let y = 0; y < H; y++) d.block.set(A.block.subarray(y*SEC, (y + 1)*SEC), y*W + dx);      /* (the ground as it is once the stretch is laid: what was cleared is open, what was set down stands) */
    for (const q of A.props){ q.x += dx; d.props.push(q); }      /* (only now: what is laid by the road clears its own ground, and the broken trees are found, by where they stand on the stretch) */
    for (const q of fieldDressOf(A)) if (q.x >= 0 && q.x < SEC) d.dress.push(Object.assign({}, q, {x: q.x + dx}));
    for (const q of A.objs){ q.x += dx; d.objs.push(q); }
    for (const q of A.olights || []) d.olights.push(Object.assign({}, q, {x: q.x + dx}));
    S.x0 = dx; S.spots = along(A.spots, dx); S.gap = A.gap && along(A.gap, dx); });
  if (secs.some(S => S.going)) d.going = secs.map((S, i) => S.e ? (secs[i - 1] || secs[i + 1] || S).going || null : S.going);
  if (snow) d.snow = snow; d.low = d.objs.slice(); d.rooms = [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}]; d.spots = secs[0].spots; d.start = d.spots.start;
  return {d, n0, n: K, secs, W}; }
/* where somebody is met, no tree stands between them and the eye: those whose crown would lie over the ground they stand on
   are left out of that stretch, and the bushes in their midst (what grows low stays, and the wood behind them) */
function openView(A){ const [mx, my] = A.spots.mid; A.props = A.props.filter(p => { const tree = isTree(p.type); if (!tree && !isBush(p.type)) return true; const x = p.x - mx, y = p.y - my; for (let hx = -6; hx <= 6; hx++) for (let hy = -7; hy <= 6; hy++){ const s = x + y - hx - hy; if (s > -.6 && s < (tree ? 6 : 1.8) && Math.abs(x - y - hx + hy) < (tree ? 2.6 : 1.4)){ A.block[Math.floor(p.y)*A.W + Math.floor(p.x)] = 0; return false; } } return true; }); }
/* the rock of a pass falls away towards either end of its stretch, never cut off straight */
function openEnds(A){ const W = A.W; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (A.tiles[i] === 1) continue; const e = Math.min(x, W - 1 - x); if (e > 12) continue; let r = 99; for (let yy = 0; yy < H; yy++) if (A.road[yy*W + x]) r = Math.min(r, Math.abs(yy - y));
  if (r < 3 + (12 - e)*1.5 + (hashSeed('open', x >> 1, y >> 1) % 5)){ A.tiles[i] = 1; A.block[i] = 0; } } }
/* what came of something that happened here before (sim/roadword.js: how the Company settled it, by his word or the
   Steward's): what stands there now, and who is about by day, [role, work, look] */
export const MARKS = {
  eggs: {objs: ['ox_tollbooth', 'barrow'], who: [['farmer', 'sort']]},      // the toll booth, with a farmer selling from it
  toll: {objs: ['ox_tollbooth', 'tollchain', 'stonepile'], who: [['guard', 'leanon'], ['guard', 'look']]},      // the chain up again, and a wall begun
  broken: {objs: ['fx_wreckcart', 'stonepile', 'plankpile'], who: []},
  home: {objs: ['ox_shepherdhut', 'tx_vegbeds', 'washline'], who: [['washer', 'wash'], ['porter', 'chop']]},      // the family has a roof
  cold: {objs: ['leanto', 'cx_firecircle'], who: []},
  mend: {objs: ['stonepile', 'barrow', 'leanto'], who: [['porter', 'mend'], ['porter', 'grind']]},      // the three of them mend the road
  packs: {objs: ['cx_firecircle', 'cx_sackheap'], who: []},
  cart: {objs: ['cartgo', 'ox_hayrick'], who: [['farmer', 'wave']]},      // the carter, by his own field
  planks: {objs: ['plankpile', 'handcart'], who: [['farmer', 'mend']]},      // he has laid planks over the worst of it
  flags: {objs: ['cx_rivalbanner', 'cx_rivalbanner'], who: []},
  fire: {objs: ['cx_rivaltent', 'cx_firecircle'], who: []},
  ashes: {objs: ['cx_firecircle', 'logseat'], who: []}};
/* the stretch that lies nearest to where it was */
function markOf(g, T, G, n, pt){ if (!(g.realm.roadmarks || []).length) return null; const m = markNear(g, pt); if (!m || !MARKS[m.k]) return null; const d = Math.hypot(m.x - pt[0], m.y - pt[1]);
  for (const k of [n - 1, n + 1]){ const p = ptOf(T, G, k); if (p && !G.ev.some(q => q.n === k)){ const z = Math.hypot(m.x - p[0], m.y - p[1]); if (z < d || z === d && k < n) return null; } } return m; }
/* the pieces of a set, side by side on the far side of the road, on ground cleared for them */
function laid(A, S){ const M = S.set, W = A.W, r = rng(M.seed), P = M.objs.filter(t => !A.gap || t !== 'tollchain').map(q => { const [t, own] = q.split('#'), z = Math.floor(r()*256), v = own ? +own : z; return {t, v, f: footOf(t, v)}; }), need = P.reduce((a, q) => a + q.f[0] + 1, 0), deep = Math.max(...P.map(q => q.f[1]));
  if (A.gap){ for (const o of gapBlock(A.gap)){ if (o.type === 'tollchain') o.v |= 1; else if (o.h < 2 && M.k !== 'toll') continue; o.view = undefined; A.objs.push(o); } }      // (nobody bars it now: the chain hangs down, or the bar is swung aside)
  for (let k = 0; k < 60; k++){ const x = A.gap && k < 24 ? Math.max(2, A.gap.x - 1 - need - k) : 8 + Math.floor(r()*Math.max(1, W - 16 - need)); let y0 = 99; for (let xx = x; xx < x + need; xx++) for (let y = 0; y < H; y++) if (A.road[y*W + xx]){ y0 = Math.min(y0, y); break; } if (y0 > 90 || y0 - 3 - deep < 1) continue;
    const yb = y0 - 3 - (k > 29 && !A.gap ? 1 + k % 5 : 0); if (yb - deep < 1) continue; let ok = true; for (let yy = yb - deep; ok && yy <= yb; yy++) for (let xx = x - 1; ok && xx <= x + need; xx++) if (A.tiles[yy*W + xx] !== 1 || A.road[yy*W + xx]) ok = false;
    if (!ok || A.objs.some(o => o.x < x + need && x < o.x + (o.w || 1) + 1 && o.y < yb + 2 && yb - deep < o.y + (o.h || 1) + 1)) continue;
    A.props = A.props.filter(p => { const tree = isTree(p.type), a = tree ? 2.5 : .5; if (p.x < x - a || p.x > x + need + a || p.y < yb - deep - a || p.y > yb + (tree ? 7 : 2)) return true; A.block[Math.floor(p.y)*W + Math.floor(p.x)] = 0; return false; });
    if (A.block.subarray((yb + 1)*W + x, (yb + 1)*W + x + need).some(v => v)) continue;      // (room to work at it)
    let cx = x; for (const q of P){ const [w, h] = q.f, y = yb - h + 1 - (r() < .4 && h < deep ? 1 : 0); for (let yy = y; yy < y + h; yy++) for (let xx = cx; xx < cx + w; xx++) A.block[yy*W + xx] = 1; A.objs.push({type: q.t, x: cx, y, w, h, v: q.v, front: 's', guild: q.t === 'bannerpole'}); cx += w + 1; }
    S.seen = {x: x + need/2, y: yb + 1.2, w: need}; return; } }
const onRoad = A => { const ys = []; for (let x = 0; x < A.W; x++){ let a = -1, b = -1; for (let y = 0; y < H; y++) if (A.road[y*A.W + x]){ if (a < 0) a = y; b = y; } ys.push([a, b]); } return (x, y) => { const q = ys[Math.max(0, Math.min(A.W - 1, Math.floor(x)))]; return q[0] < 0 ? null : y < q[0] ? q[0] - y : y > q[1] ? y - q[1] : 0; }; };
function wildHere(A, S, w){ const taken = (x, y) => A.objs.some(o => x >= o.x && y >= o.y && x < o.x + (o.w || 1) && y < o.y + (o.h || 1)), R = wildDress(A.props.filter(p => p.x > 3 && p.x < A.W - 3), w, S.seed, onRoad(A), (x, y) => { const i = y*A.W + x; return x > 0 && y > 0 && x < A.W && y < H && A.tiles[i] === 1 && !A.road[i] && !taken(x, y) && !A.props.some(p => p.solid && !p.wild && Math.floor(p.x) === x && Math.floor(p.y) === y); }); A.objs.push(...R.out); const Q = A.props.filter(p => p.wild); return Object.assign(R, {age: w.age, burnt: w.burnt, down: w.down, x: Q.length ? Q.reduce((n, p) => n + p.x, 0)/Q.length : null}); }
/* something standing by the way on a plain stretch, on ground nothing else has */
function byTheWay(A, S){ const L = BY[groundOf(S.region)] || BY.farm, r = rng(hashSeed('bytheway', S.seed)); if (r() > .7) return; const type = L[Math.floor(r()*L.length)], v = Math.floor(r()*256), [w, h] = footOf(type, v), W = A.W;
  for (let k = 0; k < 24; k++){ const x = 6 + Math.floor(r()*(W - 12 - w)); let y0 = -1; for (let y = 0; y < H; y++) if (A.road[y*W + x]){ y0 = y; break; } if (y0 < 0) continue;
    const up = r() < .6, y = up ? y0 - 2 - h - Math.floor(r()*3) : y0 + 4 + Math.floor(r()*3); let ok = y > 0 && y + h < H; for (let yy = y - 1; ok && yy <= y + h; yy++) for (let xx = x - 1; ok && xx <= x + w; xx++){ const i = yy*W + xx; if (A.tiles[i] !== 1 || A.block[i] || A.road[i]) ok = false; }
    if (!ok || A.objs.some(o => o.x < x + w + 1 && x < o.x + (o.w || 1) + 1 && o.y < y + h + 1 && y < o.y + (o.h || 1) + 1)) continue;
    for (let i = A.props.length - 1; i >= 0; i--){ const p = A.props[i]; if (p.x >= x - .5 && p.x <= x + w + .5 && p.y >= y - .5 && p.y <= y + h + .5) A.props.splice(i, 1); }
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) A.block[yy*W + xx] = 1; A.objs.push({type, x, y, w, h, v}); return; } }
/* the piece of the road a scene is played on: the long road itself, with that stretch's own places to stand */
export function areaOf(R, S){ const a = Object.create(R.d); a.spots = S.spots; a.start = S.spots.start; a.map = S.map; a.x0 = S.x0; a.gap = S.gap && Object.assign({}, S.gap); a.props = []; a.vobjs = []; a._r3 = null; return a; }

export const ROAD_TIPS = {
  roadWord: {title: 'YOUR WORD ON THE ROAD', what: 'Something waits a little way ahead, and you may say what the Company does about it. What can be done goes by who is walking: somebody with the words for it, or the back for it.',
    forWhat: 'Settling it your way: whose regard you have after, how the heroes feel about it, and what stands by that road when they next pass. It never pays more than the Steward\'s own choice would have.', how: 'While you walk with the Company, tap a choice before they get there; tap the green button to take it back. Say nothing and the Steward decides, as he always has. A greyed choice says what is missing. Tap the question to fold it away.'},
  companyRoad: {title: 'ON THE ROAD WITH THEM', what: 'The Company between two places, walking or riding the road it is really on: the country, the season, the weather and the hour are those of the journey, and so are the people it passes. The road changes with them: work in the fields by the month, mud in the thaw, what the Cult and the war have done, and what the guild has paid for.',
    forWhat: 'Seeing the journey itself: how the heroes get on, who they meet, and what comes of it where it happens.', how: 'Tap COMPANY while the Company travels by road, or tap it on the realm map and choose WALK WITH THEM. It ends in their camp at nightfall and at the gate when they arrive. Somebody they met may cross their way again on a later journey, and be seen by name in the town they settle in. Drag to look about; BACK TO MAP leaves them to it. Watching never slows the journey or changes how it ends.'}};
