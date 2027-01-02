/* A town's boats (29 Dec, the user: "relook into how vessels behave"): those lying at its quays and jetties, and those
   coming and going. View only: nothing in the sim knows of them, nothing is kept, and they move only while the town is
   looked at. The hulls and their pictures are view/boats.js; this file says where a boat lies and how she is handled.

     moored   alongside a built edge (a pier, a quay, a stilt street), made fast fore and aft by lines that hang and
              tighten, oars and sail stowed, riding a little by her size and the weather; a few lie to an anchor in open
              water, all with their heads to the same wind
     in, out  a course worked out for the hull itself (courseSteps: a search over places and headings by arcs she can
              turn, ahead or astern), so she always points where she goes, never crosses a deck, the land or another
              boat's berth, and backs off a pier as boats do. Sail up at sea, down before the piers; then the oars
     by       one that only passes, out beyond the piers, under sail

   Somebody always steers and nobody's boat goes by itself: her crew are the town's own walkers while she is under way.
   Two boats are never on courses that come near each other at the same time (clash): the second waits. */
import { BOATS, WAYS, LOOK_N, beamAt, boatSteps, boatReady, boatNow, wayOf } from './boats.js';
import { waterEdges } from './ground.js';
import { stillWater } from './waterlap.js';
import { mixAt } from './wxmix.js';
import { hashSeed } from '../sim/rng.js';
import { findPath, WALK } from '../sim/path.js';
import { tideOf } from '../sim/soundsigs.js';
import { T } from '../sim/dungeon.js';

export const FLEET = {on: true, out: 20, gap: .13, clear: .09, turn: 16, ahead: 3.5, ms: 2, day: [5.2, 20.5], wait: [9, 26], stay: [35, 70], sail: 1.45, sweep: .72, astern: .34, acc: .16, dec: .12, pad: 38, tries: 7000};
/* what a place's water is worked by: how many of each lie there, and how many are under way at once */
const SETS = {port: [{coaster: 2, lugger: 6, coble: 6, row: 6}, 5], cove: [{coble: 3, lugger: 1, row: 3}, 1], fen: [{punt: 7}, 2], river: [{row: 3}, 1], mere: [{churchboat: 1, reedpunt: 2, postpunt: 1, row: 3, punt: 2}, 3], meres: [{churchboat: 3, reedpunt: 5, postpunt: 1, row: 9, punt: 6}, 6]};
const TAU = Math.PI*2, turnBy = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const rnd = (a, b) => a + Math.random()*(b - a), smooth = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3 - 2*t);
const HANDS = ['tf_docker', 'tf_man_d', 'tf_man_a', 'tf_docker', 'tf_man_c', 'tf_woman_a', 'tf_farmer'];

/* the water a hull may lie in: every cell of the map and `pad` more past its edge (where the edge is water it goes on) */
export class Sea {
  constructor(L){ const d = L.d, W = this.W = d.W, H = this.H = d.H, P = this.P = FLEET.pad, B = this.B = new Uint8Array((W + 2*P)*(H + 2*P)); this.w = W + 2*P; this.h = H + 2*P;
    const M = new Uint8Array(W*H); for (let i = 0; i < W*H; i++) M[i] = d.tiles[i] === T.WATER && !(d.bridge && d.bridge[i]) ? 0 : 1;
    for (const o of (L.objs || []).concat(L.r3 || [])) for (let y = Math.max(0, Math.floor(o.y)); y < Math.min(H, o.y + (o.h || 1)); y++) for (let x = Math.max(0, Math.floor(o.x)); x < Math.min(W, o.x + (o.w || 1)); x++) M[y*W + x] = 1;
    for (const p of d.props || []) if (p.x >= 0 && p.y >= 0 && p.x < W && p.y < H) M[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
    const side = this.side = [0, 0, 0, 0]; for (let y = 0; y < H; y++){ side[0] += !M[y*W]; side[2] += !M[y*W + W - 1]; } for (let x = 0; x < W; x++){ side[1] += !M[x]; side[3] += !M[(H - 1)*W + x]; }
    this.open = [side[0]/H > .4, side[1]/W > .4, side[2]/H > .4, side[3]/W > .4];      // (open sea on that side: it goes on a long way)
    const lim = this.lim = k => this.open[k] ? FLEET.out + 13 : 4;
    for (let y = -P; y < H + P; y++) for (let x = -P; x < W + P; x++){ const cx = Math.max(0, Math.min(W - 1, x)), cy = Math.max(0, Math.min(H - 1, y)); B[(y + P)*this.w + x + P] = M[cy*W + cx] || x < -lim(0) || y < -lim(1) || x >= W + lim(2) || y >= H + lim(3) ? 1 : 0; }
    this.hulls = []; }
  /* is a round of r about (x, y) all clear water, out of every berth's hull but `own`? */
  round(x, y, r, own){ const P = this.P, w = this.w; for (let cy = Math.floor(y - r); cy <= Math.floor(y + r); cy++) for (let cx = Math.floor(x - r); cx <= Math.floor(x + r); cx++){
      if (cx < -P || cy < -P || cx >= this.W + P || cy >= this.H + P) return false; if (!this.B[(cy + P)*w + cx + P]) continue; const dx = Math.max(cx - x, 0, x - cx - 1), dy = Math.max(cy - y, 0, y - cy - 1); if (dx*dx + dy*dy < r*r) return false; }
    for (const h of this.hulls){ if (h.of === own) continue; const a = Math.abs(h.x - x), b = Math.abs(h.y - y); if (a > 1 + h.r + r || b > 1 + h.r + r) continue; if (Math.hypot(h.x - x, h.y - y) < h.r + r) return false; }
    return true; }
  /* would a hull of this kind lie clear here, by m? */
  fits(kind, x, y, th, m, own){ const c = Math.cos(th), s = Math.sin(th); for (const [u, r] of ribs(kind)) if (!this.round(x + u*c, y + u*s, r + m, own)) return false; return true; }
  take(kind, x, y, th, of){ const c = Math.cos(th), s = Math.sin(th); for (const [u, r] of ribs(kind)) this.hulls.push({x: x + u*c, y: y + u*s, r, of}); }
}
/* a hull as rounds along her length: [how far from her middle, half her beam there] */
const RIBS = {}; export const ribs = kind => { if (RIBS[kind]) return RIBS[kind]; const Q = BOATS[kind], n = Math.ceil(Q.L/(Q.b*.9)), R = []; for (let i = 0; i <= n; i++){ const u = (i/n - .5)*(Q.L - .3), r = Math.max(.12, beamAt(kind, u)); R.push([u, r]); } return RIBS[kind] = R; };

/* how far each cell is from open water by the way a hull this wide could go: what draws the search below out to sea */
function drift(sea, kind){ const key = '_d' + kind; if (sea[key]) return sea[key]; const {w, h, P, W, H, B} = sea, r = Math.ceil(BOATS[kind].b), D = new Float32Array(w*h).fill(1e9), Q = [];
  const ok = i => { const x = i % w, y = (i/w) | 0; if (B[i]) return false; for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]){ const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < w && Y < h && B[Y*w + X]) return false; } return true; }, tight = new Uint8Array(w*h);
  for (let i = 0; i < w*h; i++) tight[i] = B[i] ? 2 : ok(i) ? 0 : 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!B[y*w + x] && gone(sea, x - P + .5, y - P + .5, 0)){ D[y*w + x] = 0; Q.push(y*w + x); }
  for (let k = 0; k < Q.length; k++){ const i = Q[k], x = i % w, y = (i/w) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const X = x + a, Y = y + b, j = Y*w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || tight[j] === 2) continue; const v = D[i] + (tight[j] ? 2.2 : 1); if (v < D[j] - .01){ D[j] = v; Q.push(j); } } }
  return sea[key] = D; }
/* past the edge of what can be seen: `m` cells to spare for her length */
const gone = (sea, x, y, m) => { const any = sea.open.some(Boolean), o = k => sea.open[k] ? FLEET.out : any ? 99 : 1.5; return x < -o(0) - m + 1 || y < -o(1) - m + 1 || x > sea.W + o(2) + m - 1 || y > sea.H + o(3) + m - 1; };

/* a course for this hull between a berth and the open water, worked out from the berth a little at a time (a generator):
   arcs of a sixteenth of a turn or straight on, ahead or astern. `inb`: she is coming in, so the search runs backwards
   from the berth and is turned round at the end. Returns [{x, y, th, g (1 ahead, -1 astern), s}] or null */
export function* courseSteps(sea, kind, from, inb, own){
  const L = BOATS[kind].L, N = FLEET.turn, da = TAU/N, step = Math.max(1, L*.27), D = drift(sea, kind), {w, P} = sea, key = (x, y, a) => (Math.floor((y + P)*1.25)*Math.ceil(w*1.25) + Math.floor((x + P)*1.25))*N + a, est = (x, y) => D[Math.floor(y + P)*w + Math.floor(x + P)];
  const open = [], best = new Map(), good = inb ? -1 : 1;
  const push = n => { open.push(n); let i = open.length - 1; while (i){ const p = (i - 1) >> 1; if (open[p].f <= open[i].f) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const pop = () => { const t = open[0], l = open.pop(); if (open.length){ open[0] = l; let i = 0; for (;;){ let c = 2*i + 1; if (c >= open.length) break; if (c + 1 < open.length && open[c + 1].f < open[c].f) c++; if (open[i].f <= open[c].f) break; [open[i], open[c]] = [open[c], open[i]]; i = c; } } return t; };
let n = 0, end = null;
  /* (coming in she may lie either way round, whichever is the easier: both are tried) */
  for (const h0 of inb ? [N/2, 0] : [0]){ const a0 = (((Math.round(from.th/da) + h0) % N) + N) % N,   root = {x: from.x, y: from.y, a: a0, c: 0, f: est(from.x, from.y), g: 0, p: null, bow: 0}; push(root);
  /* off the wall as boats are got off one: one end kept in, the other pushed out (or, coming in, hauled in the last of it) */
  for (const e of [-1, 1]) for (const t of [1, -1]) for (let k = 1; k <= 3; k++){ const th0 = a0*da, th = th0 + t*k*da, h = L*.42*e, px = from.x + h*Math.cos(th0), py = from.y + h*Math.sin(th0), at = f => { const z = th0 + t*k*da*f; return [px - h*Math.cos(z), py - h*Math.sin(z), z]; }; let ok = true; for (let f = .25; f <= 1; f += .25) if (!sea.fits(kind, ...at(f), .02, own)) ok = false; if (!ok) break; const [x, y] = at(1), c = 1.5 + k*.6, a = ((a0 + t*k) % N + N) % N; push({x, y, a, c, f: c + est(x, y)*1.6, g: 0, p: root, bow: 0, warp: at}); } }
  while (open.length && n < FLEET.tries){ const q = pop(), k = key(q.x, q.y, q.a); if (best.has(k) && best.get(k) < q.c - 1e-6) continue; if (++n % 8 === 0) yield n;
    if (gone(sea, q.x, q.y, L/2) && q.g === good){ end = q; break; }
    for (const g of [1, -1]) for (const b of [0, 1, -1]){ const th = q.a*da, dth = b*da*g, len = b ? step : Math.min(1, step), mid = th + dth/2, x = q.x + g*len*Math.cos(mid), y = q.y + g*len*Math.sin(mid), a = ((q.a + b*g) % N + N) % N;
      const near = Math.hypot(x - from.x, y - from.y) < L, m = near ? .05 : FLEET.clear; if (!sea.fits(kind, x, y, a*da, m, own) || b && !sea.fits(kind, q.x + g*len*.5*Math.cos(th + dth*.25), q.y + g*len*.5*Math.sin(th + dth*.25), mid, m, own)) continue;
      const c = q.c + len*(g === good ? 1 : 3.4) + (q.g && g !== q.g ? 5 : 0) + (b ? .5 + (q.bow && b !== q.bow ? 1.2 : 0) : 0), kk = key(x, y, a); if (best.has(kk) && best.get(kk) <= c) continue; best.set(kk, c); push({x, y, a, c, f: c + est(x, y)*1.6, g, p: q, bow: b, len, dth}); } }
  if (!end) return null;
  const A = []; let q0 = end; for (; q0.p; q0 = q0.p) A.unshift(q0); let C = [{x: from.x, y: from.y, th: q0.a*da, g: good}], th = q0.a*da, x = from.x, y = from.y;
  for (const q of A){ if (q.warp){ for (let i = 1; i <= 8; i++){ const [X, Y, z] = q.warp(i/8); C.push({x: X, y: Y, th: z, g: 0}); } x = q.x; y = q.y; th = C[C.length - 1].th; continue; } const m = Math.max(2, Math.ceil(q.len/.25)), k = q.dth/m; for (let i = 0; i < m; i++){ const md = th + k/2; x += q.g*q.len/m*Math.cos(md); y += q.g*q.len/m*Math.sin(md); th += k; C.push({x, y, th, g: q.g}); } x = q.x; y = q.y; }
  C[0].g = C[1].g; if (inb){ C.reverse(); const G = C.map(p => -p.g || 0); C.forEach((p, i) => p.g = G[Math.max(0, i - 1)]); }
  return measured(C); }
const measured = C => { let s = 0; C.forEach((p, i) => { if (i) s += Math.hypot(p.x - C[i - 1].x, p.y - C[i - 1].y); p.s = s; }); return C; };
/* the point s along a course */
export function along(C, s, from = 0){ let i = Math.max(1, from); while (i > 1 && C[i - 1].s > s) i--; while (i < C.length - 1 && C[i].s < s) i++; const a = C[i - 1], b = C[i], t = b.s > a.s ? Math.max(0, Math.min(1, (s - a.s)/(b.s - a.s))) : 0; return {x: a.x + (b.x - a.x)*t, y: a.y + (b.y - a.y)*t, th: a.th + turnBy(a.th, b.th)*t, g: b.g, i}; }

export class Fleet {
  /* (`slow`: worked out a slice at a time while the town warms, view/citymap.js warmStep) */
  constructor(city, slow){ this.c = city; this.work = this.lay(city); if (!slow) for (const _ of this.work); }
  *lay(city){ const L = city.L, sea = this.sea = new Sea(L); this.boats = []; this.berths = []; this.plans = []; this.next = 4; this.ph = 0; this.jobs = []; this.n = 0;
    const id = city.place, seaside = sea.open.some(Boolean), fen = !!(L.d.waterside && L.d.waterside.stilt), [set, most] = SETS[(city.P || L.P || {}).region === 'meres' ? (L.d.W > 110 ? 'meres' : 'mere') : fen ? 'fen' : seaside ? (L.d.W > 150 ? 'port' : 'cove') : 'river']; this.most = most; this.sound = (city.P || L.P || {}).region === 'sound';
    for (const b of (city.bySvc || {}).shipyard || []) if (b.open) for (let k = -4; k < 9; k++) sea.hulls.push({x: b.x + b.w + k, y: b.y + b.h/2, r: 1.5, of: 'slip'});      // (nothing lies where a new hull comes down the ways)
    yield; yield* this.berth(set, id); this.anchor(id, L.d.W > 150 ? 4 : this.berths.length ? 1 : 3); this.lanes = seaside ? this.passing() : []; this.first = true; }
  /* where a boat may lie: along the straight built edges with water enough, the seaward ends of the piers first */
  *berth(set, id){ const mk = set.postpunt && this.c.L.market, sea = this.sea, runs = new Map(), D = {}; for (const [c, r, side, , kind] of waterEdges(this.c.L.d)){ const k = side + ':' + (side & 1 ? r : c); if (!runs.has(k)) runs.set(k, []); runs.get(k).push(side & 1 ? c : r); }
    const list = []; for (const [k, A] of runs){ const [side, at] = k.split(':').map(Number); A.sort((a, b) => a - b); let i = 0; while (i < A.length){ let j = i; while (j + 1 < A.length && A[j + 1] === A[j] + 1) j++; list.push({side, at, a: A[i], b: A[j] + 1}); i = j + 1; } }
    for (const kind of Object.keys(set)){ const Q = BOATS[kind], need = Q.L*.8, off = Q.b + FLEET.gap, C = []; D[kind] = drift(sea, kind); yield;
      for (const R of list){ if (R.b - R.a < need) continue; for (let p = R.a + need/2; p <= R.b - need/2 + .01; p += .5){ const y = R.side === 1 ? R.at + off : R.side === 3 ? R.at + 1 - off : p, x = R.side === 0 ? R.at + off : R.side === 2 ? R.at + 1 - off : p, th0 = R.side & 1 ? 0 : Math.PI/2; if (!sea.fits(kind, x, y, th0, .07)) continue;
          const d = D[kind][Math.floor(y + sea.P)*sea.w + Math.floor(x + sea.P)]; if (d < 1e8) C.push({x, y, th0, R, d, k: hashSeed('berth', id, kind, Math.round(x*2), Math.round(y*2)) % 1000/1000}); } }
      yield; if (mk) for (const q of C) q.d = Math.hypot(q.x - mk.x - mk.w/2, q.y - mk.y - mk.h/2)*1.6;      // (on the Meres the boats lie where the people are, not out at the edge)
      C.sort((a, b) => a.d*.35 + a.k*(kind === 'coaster' ? 4 : 14) - b.d*.35 - b.k*(kind === 'coaster' ? 4 : 14)); let n = 0;
      for (const q of C){ if (n >= set[kind]) break; if (!sea.fits(kind, q.x, q.y, q.th0, BOATS[kind].flat || kind === 'row' ? .3 : .55, null) && !sea.fits(kind, q.x, q.y, q.th0, .07)) continue; if (this.berths.some(b => Math.hypot(b.x - q.x, b.y - q.y) < (BOATS[b.kind].L + Q.L)/2 + .7 && !(Math.hypot(b.x - q.x, b.y - q.y) > (BOATS[b.kind].b + Q.b) + 1.6))) continue;
        const flip = hashSeed('bow', id, this.berths.length) & 1, b = {kind, x: q.x, y: q.y, th: q.th0 + (flip ? Math.PI : 0), R: q.R, i: this.berths.length, d: q.d}; sea.take(kind, b.x, b.y, b.th, b.i); this.berths.push(b); n++; } }
    /* about two in three of them taken */
    this.berths.forEach((b, i) => { if (hashSeed('in', id, i) % 100 < 66) this.boats.push(this.make(b.kind, {st: 'moored', b, x: b.x, y: b.y, th: b.th, look: hashSeed('look', id, i) % LOOK_N, t: rnd(6, 90)})); }); }
  make(kind, o){ return Object.assign({kind, id: this.n++, look: Math.floor(Math.random()*LOOK_N), v: 0, s: 0, i: 0, sail: 0, ph: Math.random()*6.28, stroke: 0}, o); }
  /* a few small ones lying to an anchor, all with their heads to the wind */
  anchor(id, n){ const sea = this.sea, d = this.c.L.d; for (let k = 0; k < 260 && n; k++){ const h = hashSeed('anch', id, k), x = (h % d.W) + .5, y = (Math.floor(h/1009) % d.H) + .5, kind = k % 3 ? 'row' : 'coble', r = BOATS[kind].L/2 + .7; if (!sea.round(x, y, r + .5)) continue; const at = drift(sea, kind)[Math.floor(y + sea.P)*sea.w + Math.floor(x + sea.P)]; if (at > 70 || at < (sea.open.some(Boolean) ? 21 : 6)) continue;
      const b = {kind, x, y, th: 0, i: this.berths.length, d: at}; sea.hulls.push({x, y, r, of: b.i}); this.berths.push(b); const q = this.make(kind, {st: 'anchor', b, x, y, th: Math.PI*1.1, look: h % LOOK_N, t: rnd(15, 70)}); this.crew(q); q.men.length = Math.min(1, q.men.length); this.boats.push(q); n--; } }
  /* the ways by, out beyond everything */
  passing(){ const {W, H, open} = this.sea, out = []; for (const k of [0, 1, 2, 3]){ if (!open[k]) continue; const len = k & 1 ? W : H; for (let o = -5; o < 15; o += 1.5){ const at = k === 0 ? -o : k === 1 ? -o : k === 2 ? W + o : H + o, C = []; let ok = true; for (let s = -FLEET.out; s <= len + FLEET.out && ok; s += .5){ const x = k & 1 ? s : at, y = k & 1 ? at : s, ex = k & 1 ? Math.max(-1, Math.min(W + 1, x)) : x, ey = k & 1 ? y : Math.max(-1, Math.min(H + 1, y)); if (!this.sea.round(ex, ey, 1.6)) ok = false; C.push({x, y, th: k & 1 ? 0 : Math.PI/2, g: 1}); } if (ok) out.push(measured(C)); } }
    return out; }
  /* do two courses, from where each boat is, ever come near each other? */
  clash(kind, C, s0 = 0){ for (const q of this.boats){ if (!q.C) continue; const r = BOATS[kind].L*.5 + BOATS[q.kind].L*.5 + .4; for (let i = q.i; i < q.C.length; i += 6) for (let j = 0; j < C.length; j += 6) if (C[j].s >= s0 && Math.abs(q.C[i].x - C[j].x) < r && Math.abs(q.C[i].y - C[j].y) < r) return true; } return false; }
  /* one more boat sets out, comes in or goes by, when there is a way clear for her */
  begin(){ if (this.boats.some(q => q.st === 'ev')) return false; const under = this.boats.filter(q => q.C).length; if (under >= this.most) return false; const r = Math.random();
    if (this.lanes.length && r < .3 && this.boats.filter(q => q.st === 'by').length < 2){ let C = this.lanes[Math.floor(Math.random()*this.lanes.length)]; if (Math.random() < .5) C = measured(C.slice().reverse().map(p => ({x: p.x, y: p.y, th: p.th + Math.PI, g: 1}))); const kind = ['coaster', 'lugger', 'coble'][Math.floor(Math.random()*3)]; if (this.clash(kind, C)) return false; const s = this.first ? C[C.length - 1].s*rnd(.3, .55) : 0; this.sailOut(this.make(kind, {st: 'by', C, s, sail: 1, v: FLEET.sail*.8})); return true; }
    const free = this.berths.filter(b => !b.bad && !this.boats.some(q => q.b === b)), lying = this.boats.filter(q => (q.st === 'moored' || q.st === 'anchor') && !q.b.bad && q.t <= 0), inb = free.length && (r < .68 || !lying.length), b = inb ? free[Math.floor(Math.random()*free.length)] : lying.length ? lying[Math.floor(Math.random()*lying.length)].b : null; if (!b) return false;
    this.job = {b, inb, gen: courseSteps(this.sea, b.kind, inb ? b : lying.find(q => q.b === b), inb, b.i)}; return true; }
  planned(C){ const {b, inb} = this.job; this.job = null; if (!C || C[C.length - 1].s < 6){ b.bad = (b.bad || 0) + 1; return; } if (this.clash(b.kind, C)){ this.next = 3; return; }
    if (inb){ if (this.boats.some(q => q.b === b)) return; const far = C[C.length - 1].s, s = this.first ? Math.max(0, far - rnd(12, 26)) : 0; this.sailOut(this.make(b.kind, {st: 'in', b, C, s, v: .7, sail: this.first ? null : 1})); }
    else { const q = this.boats.find(p => p.b === b && (p.st === 'moored' || p.st === 'anchor')); if (!q) return; if (Math.abs(turnBy(q.th, C[0].th)) > .5){ this.next = 1; return; } this.ashore(q, false); Object.assign(q, {st: 'off', C, s: 0, i: 0, v: 0, sail: 0, t: 7}); q.men = null; this.crew(q); } }
  sailOut(q){ const p = along(q.C, q.s); q.i = p.i; q.x = p.x; q.y = p.y; q.th = p.th; this.crew(q); if (q.sail == null) q.sail = this.wantSail(q); this.boats.push(q); }
  crew(q){ if (q.men) return; q.men = (BOATS[q.kind].crew || []).map((c, i) => Object.assign(this.c.walker('crew_' + q.id + '_' + i, '', [HANDS[(q.id*3 + i*2 + q.look) % HANDS.length]], q.x, q.y, {temp: 'boat', extra: true, person: true}), {wait: 1e9, at: c})); }
  /* a boat of a town event's own (view/townstage.js), drawn and crewed as the rest: the event says where she makes for (go).
     When it is over she goes back the way she came, and is let go once out of sight. null where there is no room for her */
  guest(A, kind, look, x, y, th, o){ if (!this.sea.fits(kind, x, y, th, .1) || this.boats.some(b => Math.hypot(b.x - x, b.y - y) < (BOATS[kind].L + BOATS[b.kind].L)/2)) return null; const c = Math.cos(th)*.5, s = Math.sin(th)*.5, q = this.make(kind, Object.assign({st: 'ev', ev: A, look, x, y, th, g: 1, s: .5, i: 1, home: [x, y], C: [{x: x - c, y: y - s, th, g: 1, s: 0}, {x, y, th, g: 1, s: .5}]}, o)); this.crew(q); this.boats.push(q); return q; }
  /* she brings her head round, gathers way and eases down before (x, y); returns how far is still to go */
  go(q, x, y, sp, dt){ const dx = x - q.x, dy = y - q.y, D = Math.hypot(dx, dy), off = D < .2 ? 0 : turnBy(q.th, Math.atan2(dy, dx)), slow = q.sail === 1 ? .32 : .7, big = 5/Math.max(3, BOATS[q.kind].L); q.th += Math.max(-slow*big*dt, Math.min(slow*big*dt, off));
    const v = D < .2 || this.held(q, [1, 2.2].map(a => ({x: q.x + Math.cos(q.th)*a, y: q.y + Math.sin(q.th)*a}))) ? 0 : Math.min(sp, Math.sqrt(.5*D) + .04)*Math.max(.05, Math.cos(off)); q.v += Math.max(-.6*dt, Math.min(.4*dt, v - q.v)); q.v = Math.max(0, q.v); q.x += Math.cos(q.th)*q.v*dt; q.y += Math.sin(q.th)*q.v*dt; q.stroke += q.sail === 1 || q.v < .05 ? 0 : dt*.62; this.hoist(q, q.want || 0, dt);
    const C = q.C, a = C[C.length - 2], z = C[C.length - 1]; z.x = q.x; z.y = q.y; z.th = q.th; q.s = z.s = a.s + Math.hypot(q.x - a.x, q.y - a.y); if (z.s - a.s > .25){ C.push(Object.assign({}, z)); if (C.length > 90) C.shift(); } q.i = C.length - 1; return D; }
  hoist(q, want, dt){ if ((want === 1) !== (q.sail === 1) && !q.haul) q.haul = 1.6; if (q.haul){ q.haul = Math.max(0, q.haul - dt); q.sail = q.haul ? 2 : want; } }
  /* somebody and something come ashore, or go aboard: on their own feet between the boat and a door of the town */
  ashore(q, land){ const c = this.c, b = q.b, R = b && b.R; if (!R) return; const d = c.L.d, at = [b.x, b.y]; at[R.side & 1 ? 1 : 0] = R.side === 0 ? R.at - .6 : R.side === 1 ? R.at - .6 : R.at + 1.6; const H = (c.homes || []).filter(h => h.out && h.out.length).sort((p, r) => Math.hypot(p.x - at[0], p.y - at[1]) - Math.hypot(r.x - at[0], r.y - at[1])).slice(0, 8); if (!H.length) return;
    for (let k = 0; k < (q.kind === 'row' || BOATS[q.kind].flat ? 1 : 2); k++){ const door = H[(q.id + k) % H.length].out[0], [a, z] = land ? [at, door] : [door, at], p = findPath(d, a[0], a[1], z[0], z[1], WALK); if (!p) return; const id = 'hand_' + q.id + '_' + k + (land ? 'l' : 'b'); const w = c.walker(id, '', [HANDS[(q.id + k + 2) % HANDS.length]], a[0], a[1], {temp: 'boat', extra: true, person: true}); w.cast = 'boat'; w.path = p; w.anim.work = k ? null : 'sack'; w.speed = 1.1 + k*.15; c.walkers.set(id, w); (this.hands || (this.hands = [])).push(w); } }
  wantSail(q){ if (!(BOATS[q.kind].masts)) return 0; if (q.st === 'by') return 1; if (q.st === 'ev') return q.want || 0; const end = q.C[q.C.length - 1].s; if (q.turnS == null){ q.turnS = 0; for (let i = 1; i < q.C.length; i++) if (q.C[i].g !== q.C[i - 1].g) q.turnS = q.st === 'in' ? Math.max(q.turnS, end - q.C[i].s) : q.C[i].s; } const D = q.st === 'in' ? end - q.s : q.s; return D > Math.max(8.5, q.turnS + 2.5) ? 1 : 0; }
  tick(g, dt, hour){ if (!FLEET.on || !(dt > 0)) return; dt = Math.min(dt, .25); this.ph += dt; if ((this._wx = (this._wx || 0) - dt) <= 0){ this._wx = 5; const m = mixAt(g, g.clock || 0); this.wind = m.wind || 0; this.rough = Math.max(m.storm || 0, (m.wind || 0) > .75 ? .6 : 0); const Td = this.sound && !this.lanes.length ? tideOf(g) : null, off = Td ? Math.abs(((hour - Td.low) % 12 + 18) % 12 - 6) : 9; this.low = off < 1.4;      // (a village's boats take the ground at low water)
      this.head = Math.PI*1.1 + Math.sin((g.clock || 0)/900)*.5; }
    if (this.hands && this.hands.length) this.hands = this.hands.filter(w => { if (w.path && w.path.length) return true; this.c.walkers.delete(w.id); return false; });
    const day = hour >= FLEET.day[0] && hour < FLEET.day[1] && !(this.rough > .5) && !this.low;
    if (this.job){ let r; const t0 = performance.now(); do r = this.job.gen.next(); while (!r.done && performance.now() - t0 < (this.first ? 4 : .8)); if (r.done) this.planned(r.value); }
    else if (day && (this.next -= dt) <= 0 || this.first && day){ const did = this.begin(); if (this.first && (this.tried = (this.tried || 0) + 1) > this.most*5) this.first = false; if (!this.first) this.next = did ? rnd(...FLEET.wait) : 4; }
    if (this.first && (!day || this.boats.filter(q => q.C).length >= this.most)) this.first = false;
    for (const q of this.boats){ if (q.st === 'ev'){ if (!Array.from(this.c.stage.acts.values()).includes(q.ev)){ q.want = q.back || 0; this.go(q, q.home[0], q.home[1], q.want ? FLEET.sail : FLEET.sweep, dt); if (!q.on) q.st = 'gone'; } continue; } if (q.st === 'moored'){ q.t -= dt; continue; } if (q.st === 'off'){ if ((q.t -= dt) <= 0) q.st = 'out'; continue; } if (q.st === 'tied'){ if ((q.t -= dt) <= 0){ q.st = 'moored'; q.men = null; q.t = rnd(...FLEET.stay); } continue; }
      if (q.st === 'anchor'){ q.t -= dt; if (this.job && this.job.b === q.b) continue; q.th += turnBy(q.th, this.head + Math.sin(this.ph*.09 + q.ph)*.16 + Math.sin(this.ph*.031 + q.ph*2)*.1)*Math.min(1, dt*.12); continue; }
      this.sails(q, dt); }
    this.boats = this.boats.filter(q => q.st !== 'gone'); }
  /* is one of the others in the way of where she would be a little on? Then she holds off: a boat on her own errand for a town event's, and they for her */
  held(q, at){ const now = p => Math.hypot(p.x - q.x, p.y - q.y); return this.boats.some(o => o !== q && o.C && (o.st === 'ev') !== (q.st === 'ev') && at.some(p => { const d = Math.hypot(o.x - p.x, o.y - p.y); return d < (BOATS[o.kind].L + BOATS[q.kind].L)/2 + .3 && d < now(o); })); }
  sails(q, dt){ const C = q.C, end = C[C.length - 1].s, g = C[Math.min(C.length - 1, q.i)].g; let stop = end; for (let i = q.i; i < C.length; i++) if (C[i].g !== g){ stop = C[i - 1].s; break; }
    const want = this.wantSail(q); this.hoist(q, want, dt);
    const last = stop === end && q.st !== 'in', top = q.st === 'by' || q.sail === 1 ? FLEET.sail*(q.kind === 'coaster' ? .85 : 1)*(.8 + .3*(this.wind || 0)) : !g ? .2 : g < 0 ? FLEET.astern : FLEET.sweep*(q.kind === 'coaster' ? .7 : 1);
    if (q.st !== 'off' && this.boats.some(o => o.st === 'ev') && this.held(q, [1, 2.2, 3.5].map(a => along(C, Math.min(end, q.s + a), q.i)))){ q.v = Math.max(0, q.v - .5*dt); q.s = Math.min(end, q.s + q.v*dt); const p = along(C, q.s, q.i); q.i = p.i; q.x = p.x; q.y = p.y; q.th = p.th; return; }
    const v = last ? top : Math.min(top, Math.sqrt(2*FLEET.dec*Math.max(0, stop - q.s)) + .03); q.v += Math.max(-FLEET.dec*2*dt, Math.min(FLEET.acc*dt, v - q.v)); if (!last) q.v = Math.min(q.v, v + .02); q.v = Math.max(.02, q.v);
    q.s = Math.min(end, q.s + q.v*dt); if (stop - q.s < .02 && stop < end){ if ((q.pause = (q.pause == null ? 1.1 : q.pause) - dt) > 0){ q.s = Math.min(q.s, stop); q.v = .02; return; } q.pause = null; q.s = stop + .03; q.v = .02; }      // a moment stopped before she goes the other way
    const p = along(C, q.s, q.i); q.i = p.i; q.x = p.x; q.y = p.y; q.th = p.th; q.g = p.g; q.stroke += dt*(q.sail === 1 ? 0 : g < 0 ? .5 : .62);
    if (q.s >= end - .01){ if (q.st === 'in'){ if (!q.b.R){ q.st = 'anchor'; q.t = rnd(...FLEET.stay); q.C = null; q.v = 0; q.sail = 0; q.turnS = null; q.men.length = 1; return; } q.st = 'tied'; q.t = rnd(8, 14); q.C = null; q.v = 0; q.sail = 0; q.turnS = null; this.ashore(q, true); } else q.st = 'gone'; } }
  /* how far she rides up now, at a place along her (-1 stern to 1 bow): by her size and the weather */
  ride(q, now, k){ if (stillWater() || this.low) return 0; const big = BOATS[q.kind].L, a = (big > 8 ? .7 : big > 6 ? .9 : 1.05)*(1 + (this.rough || 0)*1.5 + (this.wind || 0)*.4)*(q.st === 'moored' || q.st === 'tied' ? .7 : 1), w = big > 8 ? .8 : big > 6 ? 1 : 1.35; return Math.sin(now*w + q.ph)*a + k*Math.sin(now*w*.83 + q.ph*1.7)*a*.8; }
  /* what is wanted painted: what is on the screen now, then the headings coming up */
  warm(ms){ const t0 = performance.now(); while (performance.now() - t0 < ms){ if (!this._gen){ const w = this.wants.shift(); if (!w) return true; if (boatReady(...w)) continue; this._gen = boatSteps(...w); } if (this._gen.next().done) this._gen = null; } return false; }
  view(ground, stage, heroes, still){ const c = this.c; this.wants = (this.also || []).filter(w => !boatReady(...w)); const later = [];      // (also: a hull an event draws itself)
     for (const q of this.boats){ const L = BOATS[q.kind].L; q.on = c.inWinRect(q.x - L/2, q.y - L/2, L, L, 5); if (!q.on && !(q.C && c.inWinRect(q.x - L/2, q.y - L/2, L, L, 14))) continue; const way = wayOf(q.th);
      if (!boatReady(q.kind, q.look, q.sail, way)) this.wants.push([q.kind, q.look, q.sail, way]); if (q.C) for (let s = .5; s <= FLEET.ahead; s += .5){ const p = along(q.C, q.s + s, q.i), w = [q.kind, q.look, q.sail === 2 ? this.wantSail(q) : q.sail, wayOf(p.th)]; if (!boatReady(...w)) later.push(w); }
      if (q.C && BOATS[q.kind].masts && q.sail !== 2 && !boatReady(q.kind, q.look, 2, way) && this.wantSail(Object.assign({}, q, {s: q.s + 3})) !== q.sail) later.push([q.kind, q.look, 2, way], [q.kind, q.look, 1 - q.sail, way]); }
    this.wants.push(...later); this.warm(still ? 60 : FLEET.ms);
    for (const q of this.boats) if (q.on){ const A = boatNow(q.kind, q.look, q.sail, wayOf(q.th)); if (A) this.draw(q, A, ground, stage, heroes); } }
  draw(q, A, ground, stage, heroes){ const Q = BOATS[q.kind], c = Math.cos(q.th), s = Math.sin(q.th), sea = this.sea, me = this, moving = q.v > .05 && q.C, half = A.mid*16;
    const edge = (x, a, b) => Math.min(x - a, b - x), fade = q.C ? Math.max(0, Math.min(1, Math.min(edge(q.x, sea.open[0] ? -FLEET.out : 0, sea.W + (sea.open[2] ? FLEET.out : 0)), edge(q.y, sea.open[1] ? -FLEET.out : 0, sea.H + (sea.open[3] ? FLEET.out : 0)))/4)) : 1; if (!fade) return;
    ground.push((g, now, H) => { const [x, y] = H.S(q.x, q.y); g.globalAlpha = fade; if (A.sh) g.drawImage(A.sh.cv, Math.round(x + A.sh.ox), Math.round(y - half + A.sh.oy)); if (moving) me.wake(g, H, q, now, fade); g.globalAlpha = 1; });
    /* her picture laid in upright strips, each at the depth of her keel under it, so that whoever stands on the pier and
       whatever lies the other side of her come before or behind each part of her as they should */
    const cs = c - s, sn = c + s, headOn = Math.abs(cs) < .3, alone = !!q.C && !(q.b && Math.hypot(q.x - q.b.x, q.y - q.b.y) < Q.L*2.2), cw = A.cv.width, SW = alone || headOn ? cw : Math.max(8, Math.round(24*Math.abs(cs))), step = alone || headOn ? 0 : Math.abs(sn)*SW/32/Math.abs(cs), hl = Q.L/2, keel = px => { if (headOn) return 0; const t = Math.max(-hl, Math.min(hl, px/16/cs)); return sn*t; }, lo = Q.b*Math.abs(cs)*.7 + (headOn ? hl*Math.abs(sn) : 0) + .05 + step, hi = Q.b*Math.abs(cs)*.7 + .05 + step;
     for (let x0 = 0; x0 < cw; x0 += SW){ const w = Math.min(SW, cw - x0), m = A.ox + x0 + w/2, z = alone ? 0 : keel(m), k = Math.max(-1, Math.min(1, headOn || alone ? 0 : m/16/cs/hl)); const lay = (cv, dk) => stage.push({x: q.x, y: q.y, dk, draw: (g, sx, sy, now) => { if (fade < 1) g.globalAlpha = fade; g.drawImage(cv, x0, 0, w, cv.height, Math.round(sx) + A.ox + x0, Math.round(sy - half) + A.oy + Math.round(-me.ride(q, now, k)), w, cv.height); if (fade < 1) g.globalAlpha = 1; }}); const far = alone ? hl*Math.abs(sn) : 0; lay(A.cv, z - lo - far); if (A.near && q.men) lay(A.near, z + hi + (headOn ? hl*Math.abs(sn) : far)); }
    if (q.men) q.men.forEach((w, i) => { const [u, v, z, role] = w.at, x = q.x + u*c - v*s, y = q.y + u*s + v*c, n = x - q.x + y - q.y; w.px = w.x = x; w.py = w.y = y; w.lift = z; w.facing = cs >= 0 ? 1 : -1; if (role === 'steer' || role === 'row') w.facing = role === 'row' ? -w.facing : w.facing; w.path = null; w.away = fade < .6;
      w.dk = 0; const haul = q.haul || q.st === 'tied' || q.st === 'off';
      w.anim.work = q.st === 'anchor' ? 'sit' : role === 'row' ? (moving ? 'row' : 'sit') : role === 'steer' ? (Q.deck ? 'hold' : 'sit') : role === 'pole' ? (moving ? 'haul' : 'hold') : role === 'sit' ? (haul ? 'hoist' : q.sail !== 1 && moving ? 'row' : 'sit') : haul ? 'hoist' : role === 'look' ? 'look' : 'hold'; if (!w.away) heroes.push(w); });
    if (moving && q.sail !== 1 && q.g && !(q.b && q.b.R && Math.hypot(q.x - q.b.x, q.y - q.b.y) < 1.6)) this.oars(q, stage, lo, hi, c, s); if (q.st === 'moored' || q.st === 'tied' || q.st === 'anchor') this.lines(q, stage, c, s); }
  /* the oars out, or a deck boat's long sweeps; a punt's pole */
  oars(q, stage, lo, hi, c, s){ const Q = BOATS[q.kind], me = this, big = Q.deck ? 1.5 : 1, cyc = q.stroke*TAU*.68, sw = Math.sin(cyc)*.5, up = Math.max(0, -Math.cos(cyc))*4;
    if (Q.flat){ stage.push({x: q.x, y: q.y, dk: hi + .3, draw: (g, sx, sy) => { const u0 = -1.25, u1 = -2 - sw*.6, P = (u, z) => [sx + (u*c - u*s)*16, sy + (u*c + u*s)*8 - z], [ax, ay] = P(u0, 27), [bx, by] = P(u1, 0); line(g, ax, ay, bx, by, '#8a6a40', 1); }}); return; }
    for (const u of Q.banks || [Q.deck ? -Q.L*.12 : -.05*Q.L + .1]) for (const v of [-1, 1]){ const near = (v*(c - s)) > 0; const bv = beamAt(q.kind, u); stage.push({x: q.x, y: q.y, dk: near ? hi + .08 : -lo - .02, draw: (g, sx, sy, now) => { const P = (a, b, z) => [sx + ((a*c - b*s) - (a*s + b*c))*16, sy + ((a*c - b*s) + (a*s + b*c))*8 - z], r = me.ride(q, now, 0), i = P(u + .1 - sw*.4, v*bv*.35, Q.T + 6), k = P(u, v*bv, Q.T + .5 + r), o = P(u + sw*big*1.1, v*(bv + 1.15*big), up); line(g, ...i, ...k, '#b08a54', 1); line(g, ...k, ...o, '#b08a54', 1); const e = P(u + sw*big*1.35, v*(bv + 1.45*big), up*1.15); line(g, ...o, ...e, '#d0ae74', 2); if (up < .6){ g.fillStyle = 'rgba(224,240,244,.7)'; g.fillRect(Math.round(e[0]) - 2, Math.round(e[1]), 5, 1); } }}); } }
  /* made fast: a line from the bow and one from the stern to the edge she lies at, hanging and drawing tight; at anchor a
     line from her bow down into the water */
  lines(q, stage, c, s){ const Q = BOATS[q.kind], me = this, hl = Q.L/2, b = q.b; const say = (u, X, Y, z1, sag) => stage.push({x: q.x, y: q.y, dk: X - q.x + Y - q.y + .02, draw: (g, sx, sy, now) => { const P = (x, y, z) => [sx + ((x - q.x) - (y - q.y))*16, sy + ((x - q.x) + (y - q.y))*8 - z], r = me.ride(q, now, Math.sign(u)), a = P(q.x + u*c, q.y + u*s, Q.T + (u > 0 ? Q.bow : Q.stern)*.6 + r), z = P(X, Y, z1), hang = stillWater() ? sag : sag*(.65 + .5*Math.sin(now*.6 + q.ph + u)), n = Math.max(4, Math.ceil(Math.hypot(z[0] - a[0], z[1] - a[1])/1.5));
      for (let i = 0; i <= n; i++){ const t = i/n, x = Math.round(a[0] + (z[0] - a[0])*t), y = Math.round(a[1] + (z[1] - a[1])*t + Math.sin(t*Math.PI)*hang); g.fillStyle = i & 1 ? '#a8885a' : '#7c6240'; g.fillRect(x, y, 1, 1); } }});      /* (drawlint: a mooring line, a score of pixels, only for the few boats tied up on the screen) */
    if (q.st === 'anchor'){ say(hl*.94, q.x + c*(hl + 1.4), q.y + s*(hl + 1.4), 0, .5); return; } if (!b || !b.R) return; const R = b.R, D = R.side; for (const e of [1, -1]){ const u = e*hl*.86, ax = q.x + u*c, ay = q.y + u*s, along0 = (D & 1 ? ax : ay) + (D & 1 ? c : s)*e*.7, p = Math.max(R.a + .15, Math.min(R.b - .15, along0)), at = D === 0 || D === 1 ? R.at - .12 : R.at + 1.12; say(u, D & 1 ? p : at, D & 1 ? at : p, 1, 2.5); } }
  /* the water she moves: a wave folding back from the bow either side, and the smooth way she leaves astern, along the way she came */
  wake(g, H, q, now, fade){ const Q = BOATS[q.kind], k = Math.min(1, q.v/FLEET.sail), S = H.S, dir = q.g || 1, hl = Q.L/2; if (k < .1 || !q.g) return; const at = b => { const p = along(q.C, Math.max(0, q.s - b), q.i); return b > q.s ? null : p; }, fl = (a, b) => ((a*127.1 + b*311.7) % 17 + 17) % 17/17, len = Q.L*(.9 + 1.5*k), run = now*(1 + 2*k);
    const spot = (p, w, al, wd) => { const z = p.th, [x, y] = S(p.x - w*Math.sin(z), p.y + w*Math.cos(z)); g.globalAlpha = fade*al; g.fillRect(Math.round(x) - (wd >> 1), Math.round(y), wd, 1); };
    g.fillStyle = '#8fb9c4'; for (let b = hl*.8; b < hl + len; b += .2){ const p = at(b), u = (b - hl*.8)/(hl*.2 + len); if (!p) break; for (let m = -1; m <= 1; m++) spot(p, m*Q.b*.42*(1 + u*.5), (.16 + .3*k)*(1 - u), 7); }      // the smooth way she leaves
    g.fillStyle = '#e4f1f2'; for (const v of [-1, 1]) for (let b = -hl*.92*dir; b < hl*.4 + len; b += .16){ const u = (b + hl*.92)/(hl*1.4 + len), p = b < 0 ? {x: q.x - b*Math.cos(q.th)*dir, y: q.y - b*Math.sin(q.th)*dir, th: q.th} : at(b); if (!p) break; const c0 = Math.floor(b/.16 - run*2), w = Math.max(b < hl ? beamAt(q.kind, -b*dir) + .06 : 0, Q.b*.3 + (b + hl)*.26*(.5 + .5*k)); if (fl(c0, v) < .22 + u*.5) continue; spot(p, v*w, Math.min(1, .5 + .6*k)*(1 - u*u), u < .4 ? 4 : 3); if (u < .16) spot(p, v*(w + .1), .7*k, 2); }
    for (let i = 0; i < 9; i++){ const b = hl + ((run*.4 + i*.37) % 1)*len*.7, p = at(b); if (p) spot(p, (fl(i, 3) - .5)*Q.b*1.3, (.25 + .5*k)*(1 - (b - hl)/(len*.75)), 3); } g.globalAlpha = 1; }
}
/* (drawlint: an oar or a pole, a few pixels each) */
function line(g, x0, y0, x1, y1, col, w){ const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); g.fillStyle = col; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0)*i/n), Math.round(y0 + (y1 - y0)*i/n), w, w); }
