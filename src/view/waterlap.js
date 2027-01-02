/* The water lapping at a town's built edges, and the boats' lines (iq-m5-195, the lushness pass: depth at every water's
   edge, agreed 2 Nov). The faces of quays, wharves, walls and stilts are baked with the ground (view/ground.js townFace,
   with a pale line where the water meets them); here only what moves is drawn, on the ground under everyone, each frame:
   short pale laps running along the foot of each face and along each edge turned away from the eye, breathing in and out
   a pixel, each edge cell its own phase; and each boat's mooring line from its bow to the post, ring or cleat it is made
   fast to (view/citymap.js moorBoat, moorTo: d.waterside.moor), sagging towards the water, with its faint shadow on it.
   Only the edges on screen are drawn, a few rectangles each. Cosmetic only: reads the map, never changes it.
   Off with LAP.on = false.
   iq-m5-209 (the user's answer (8) of 11 Nov: "water laps gently at soft banks, and moored boats bob, in towns and on the
   realm map"): the lap along every soft bank too (earth, grass, reeds, shingle, sand: view/ground.js bankLine, the
   waterline as the ground draws it), in towns and road scenes (sceneLap): short pale runs that come and go along the
   shore, a wave's length at a time, reaching a pixel up the bank at their height; and the boats moored afloat riding a
   pixel up and down, each at its own pace (boatBob, read by view/world.js for the towns' boats, citymap.js floating), their
   lines' boat ends with them. Whole pixels from world positions and the view clock (the sim never read), so a pan or a
   zoom moves it with the ground and nothing pops; with the system's reduce motion it stands still (a lap, no bob).
   Off with LAP.bank (the soft banks) and LAP.bob = 0 (the boats still). */
import { waterEdges, bankLine } from './ground.js';
import { pastEdge } from './margin.js';
import { keyedPath, pathKey, pathBox } from './stillframe.js';      // the foam's paths told apart by what they hold (iq-m5-405)

export const LAP = {on: true, speed: .22, per: 2, alpha: .55, breathe: .9,
  bank: true, bankA: .85, bankSpeed: .95, bankK: .55, bob: .9, bobSpeed: 1.25};
/* the system's reduce motion: the water stands still (read once; a tool may set LAP.still) */
let RM = null;
export const stillWater = () => { if (LAP.still != null) return !!LAP.still; if (RM == null){ try { RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e){ RM = false; } } return RM; };
/* how far a boat afloat rides up (-1) or down (+1) at the view clock now: a pixel, smooth, its own pace and phase from
   where it lies (its object's cell), never the sim's */
export function boatBob(o, now){ if (!LAP.bob || stillWater()) return 0; const k = hsh(o.x + .37, o.y + .71);
  return Math.round(Math.sin(now*LAP.bobSpeed*(.8 + .4*k) + k*6.283)*LAP.bob); }
/* the boats of a town's map lying wholly afloat (a rowing boat or a punt), once per map */
const FLOATS = new WeakMap(), AFLOAT = /^(skiff|punt|smack|oreboat|px_reedpunt|px_marketboat|px_lightship)$/;
export function floating(d){ let F = FLOATS.get(d); if (F) return F; F = new Set(); FLOATS.set(d, F); if (!d || !d.tiles) return F; const W = d.W;
  for (const o of d.objs || []){ if (!AFLOAT.test(o.type) || o.in) continue; let all = true; for (let y = o.y; y < o.y + (o.h || 1) && all; y++) for (let x = o.x; x < o.x + (o.w || 1); x++) if (d.tiles[y*W + x] !== 2){ all = false; break; }
    if (all) F.add(o); }
  return F; }
/* the boat a mooring line's end lies on (its cell inside the boat's footprint), for the line to follow its bob */
const LINE_BOAT = new WeakMap();
function lineBoats(d){ let M = LINE_BOAT.get(d); if (M) return M; M = []; LINE_BOAT.set(d, M); const F = [...floating(d)];
  for (const [, B] of (d.waterside && d.waterside.moor) || []){ const x = Math.floor(B[0]), y = Math.floor(B[1]); M.push(F.find(o => x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)) || null); }
  return M; }
/* the lap along the soft banks: pts from view/ground.js bankLine; drawn in a few alpha steps, a handful of fills a frame */
const BINS = 6, BUCK = Array.from({length: BINS}, () => []), BANK_FOAM = 'rgba(222,238,240,';
export function lapAt(p, now){ const x = p[0], y = p[1]; return .5 + .5*Math.sin(now*LAP.bankSpeed + x*1.7 + y*1.1 + 2.4*Math.sin(x*.37 + y*.23)); }
function drawBanks(g, now, S, P, X0, X1, Y0, Y1){
  const t = stillWater() ? 0 : now, k0 = LAP.bankK; for (const b of BUCK) b.length = 0;
  for (const p of P){ const [sx, sy] = S(p[0], p[1]); if (sx < X0 || sx > X1 || sy < Y0 || sy > Y1) continue;
    const w = lapAt(p, t); if (w <= k0) continue; const q = (w - k0)/(1 - k0), bin = Math.min(BINS - 1, Math.floor(q*BINS));
    let x = Math.round(sx), y = Math.round(sy); if (q > .8){ const [ux, uy] = S(p[0] + p[2]*.07, p[1] + p[3]*.07); x += Math.round(ux - sx); y += Math.round(uy - sy); }      // at its height the lap reaches a pixel up the bank
    BUCK[bin].push(x - 1, y, p[5] > .62 ? 3 : 2); }
  for (let b = 0; b < BINS; b++){ const L = BUCK[b]; if (!L.length) continue; g.fillStyle = BANK_FOAM + (LAP.bankA*(b + 1)/BINS).toFixed(3) + ')'; g.beginPath();
    for (let i = 0; i < L.length; i += 3) g.rect(L[i], L[i + 1], L[i + 2], 1); g.fill(); } }
/* the lap along a road scene's soft banks (its pools and its river): the scene's ground layer, or null with none */
const SCENE_LAP = new WeakMap();
export function sceneLap(d){ if (!d || !LAP.bank) return null; if (SCENE_LAP.has(d)) return SCENE_LAP.get(d);
  let has = false; for (let i = 0; i < d.W*d.H && !has; i++) if (d.tiles[i] === 2) has = true;
  const fn = has || d.stream ? (g, now, H) => { if (!LAP.on || !LAP.bank) return; const P = bankLine(d); if (!P.length) return; const m = g.getTransform(), sx = m.a || 1, sy = m.d || 1;
    drawBanks(g, now, H.S, P, -m.e/sx - 8, (g.canvas.width - m.e)/sx + 8, -m.f/sy - 8, (g.canvas.height - m.f)/sy + 8); } : null;
  SCENE_LAP.set(d, fn); return fn; }
/* a scene's ground layers with its lap (main.js sceneFrame) */
export function withSceneLap(d, G){ const f = sceneLap(d); return !f ? G || null : G && G.length ? G.concat([f]) : [f]; }
const FOAM = 'rgba(214,234,240,', ROPE = '#4c3a26', ROPE_LIT = '#a8885a', SHADOW = 'rgba(20,16,34,';
const frac = x => x - Math.floor(x), hsh = (a, b) => frac(Math.sin(a*127.1 + b*311.7)*43758.5453);

/* the ground layer's function for a town's map d (null when it has no water) */
export function lapLayer(d){
  if (!d || !d.waterside) return null;
  return (g, now, H) => {
    if (!LAP.on) return; const S = H.S, E = waterEdges(d), m = g.getTransform(), sx = m.a || 1, sy = m.d || 1;
    const X0 = -m.e/sx - 40, X1 = (g.canvas.width - m.e)/sx + 40, Y0 = -m.f/sy - 40, Y1 = (g.canvas.height - m.f)/sy + 40;
    if (LAP.bank){ const P = bankLine(d); drawBanks(g, now, S, P, X0 + 32, X1 - 32, Y0 + 32, Y1 - 32); if (P.past.length && pastEdge(d, m.e/sx, m.f/sy, g.canvas.width/sx, g.canvas.height/sy)) drawBanks(g, now, S, P.past, X0 + 32, X1 - 32, Y0 + 32, Y1 - 32); }      // (iq-m5-209) the soft banks, and on past the town's edge when it is in sight (427)
    if (stillWater()) now = 0;
    // (iq-m5-405: the foam's dashes gathered by their strength into a path each and filled once: two calls a dash was some
    //  1,700 calls a frame along Reedmarsh's waterside)
    const FP = typeof Path2D !== 'undefined' ? new Map() : null, fp = a => { let p = FP.get(a); if (!p) FP.set(a, p = keyedPath()); return p; };      // (kept by what they hold, view/stillframe.js)
    for (const [c, r, side, h, kind] of E){
      const [x0, y0] = S(c, r); if (x0 < X0 - 32 || x0 > X1 + 32 || y0 < Y0 - 24 || y0 > Y1) continue;
      const k0 = hsh(c, r + side*7), pt = side === 0 ? t => S(c, r + t) : side === 1 ? t => S(c + t, r) : side === 2 ? t => S(c + 1, r + t) : t => S(c + t, r + 1);
      const breathe = Math.sin(now*1.7 + k0*6.3)*LAP.breathe, dy = h + (side < 2 ? 1 : 0) + Math.max(0, breathe);
      for (let j = 0; j < LAP.per; j++){ const t = frac(now*LAP.speed*(kind === 1 ? 1.2 : 1) + j/LAP.per + k0), a = LAP.alpha*Math.sin(Math.PI*t)*(side < 2 ? 1 : .7);
        if (a < .06) continue; const [x, y] = pt(t), X = Math.round(x), Y = Math.round(y + dy);
        if (FP){ const p = fp(a.toFixed(2)), o = side === 0 || side === 2 ? -3 : 2; p.rect(X - 1, Y, 3, 1); p.rect(X + o, Y + 1, 2, 1); pathKey(p, X, Y, o); pathBox(p, X - 3, Y, X + 4, Y + 2); continue; }
        g.fillStyle = FOAM + a.toFixed(2) + ')'; g.fillRect(X - 1, Y, 3, 1); if (side === 0 || side === 2) g.fillRect(X - 3, Y + 1, 2, 1); else g.fillRect(X + 2, Y + 1, 2, 1); } }
    if (FP) for (const [a, p] of FP){ g.fillStyle = FOAM + a + ')'; g.fill(p); }
    // the mooring lines: from the bow down towards the water and up to what holds it, and their shadow on the water
    const M = d.waterside.moor || [], MB = lineBoats(d);
    for (let mi = 0; mi < M.length; mi++){ const [A, B] = M[mi]; const [ax, ay] = S(A[0], A[1]); if (ax < X0 || ax > X1 || ay < Y0 || ay > Y1) continue;
      const bb = MB[mi] ? boatBob(MB[mi], now) : 0;      // (the boat's end rides with the boat, iq-m5-209)
      const [bx, by0] = S(B[0], B[1]), by = by0 + bb, pa = [ax, ay - A[2]], pb = [bx, by - B[2]], wm = S((A[0] + B[0])/2, (A[1] + B[1])/2), sag = Math.min(wm[1] - 1, Math.max(pa[1], pb[1]) + 3 + Math.hypot(bx - ax, by - ay)*.08);
      g.strokeStyle = SHADOW + '.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax + 2, ay + 1); g.lineTo(wm[0] + 2, wm[1] + 1); g.lineTo(bx + 2, by0 + 1); g.stroke();
      const cx = (pa[0] + pb[0])/2, cy = 2*sag - (pa[1] + pb[1])/2;
      g.strokeStyle = ROPE; g.lineWidth = 1.2; g.beginPath(); g.moveTo(pa[0], pa[1]); g.quadraticCurveTo(cx, cy, pb[0], pb[1]); g.stroke();
      g.strokeStyle = ROPE_LIT; g.lineWidth = .5; g.beginPath(); g.moveTo(pa[0], pa[1] - .5); g.quadraticCurveTo(cx, cy - .5, pb[0], pb[1] - .5); g.stroke();
      if (A[2] < 4){ g.fillStyle = '#2e2a2c'; g.fillRect(Math.round(pa[0]) - 1, Math.round(pa[1]) - 1, 3, 2); g.fillStyle = '#6e6a6a'; g.fillRect(Math.round(pa[0]) - 1, Math.round(pa[1]) - 1, 2, 1); } } };      // a cleat on a deck's or a quay's edge
}
