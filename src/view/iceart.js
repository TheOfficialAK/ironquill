// Ice on water, drawn (sim/ice.js): a stretch grows out from where the cold struck, in plates with frost feathered over
// them, pale at its broken rim; as it thaws the seams open, the plates part into floes and go. Painted once from its own
// seed, pixel by pixel, and again only as it grows or goes (a few steps each). View only, nothing in the save.
import { T } from '../sim/dungeon.js';
import { onIce, heldInIce } from '../sim/ice.js';
import { shoreOf } from './films.js';
export const ICEART = {grow: .55, melt: 3.4, steps: 7, plate: 1.05, edge: 3};
const h01 = (a, b = 0, c = 0) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 11, 668265263) ^ Math.imul(c + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const vn = (x, y, q) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, e = t => t*t*(3 - 2*t), a = h01(i, j, q), b = h01(i + 1, j, q), c = h01(i, j + 1, q), d = h01(i + 1, j + 1, q); return a + (b - a)*e(u) + (c - a)*e(v) + (a - b - c + d)*e(u)*e(v); };
/* deep to frosted, then the rim and the broken face under it */
const TONE = [[62, 104, 126], [92, 138, 160], [128, 174, 194], [168, 208, 222], [206, 232, 240], [238, 249, 252]], FACE = [44, 78, 98], ALPHA = [.62, .7, .78, .86, .92, .96];
const PICS = new Map();

/* what each pixel of a stretch is: when it freezes, how near a seam, how near its rim, its tone (0: none of it) */
function fields(S, run, W0){
  const d = run.d, W = d.W, line = S.x1 != null, L = line ? Math.hypot(S.x1 - S.x, S.y1 - S.y) || 1 : 0, ux = line ? (S.x1 - S.x)/L : 0, uy = line ? (S.y1 - S.y)/L : 0, R = S.r + .3, far = line ? L + R : R, q = S.id*131 + (Math.floor(S.x*7) ^ Math.floor(S.y*13));
  const xs = line ? [S.x, S.x1] : [S.x], ys = line ? [S.y, S.y1] : [S.y], c0 = Math.min(...xs.map((x, i) => x - ys[i])) - R*1.5, c1 = Math.max(...xs.map((x, i) => x - ys[i])) + R*1.5, r0 = Math.min(...xs.map((x, i) => x + ys[i])) - R*1.5, r1 = Math.max(...xs.map((x, i) => x + ys[i])) + R*1.5;
  const ox = Math.floor(c0*16), oy = Math.floor(r0*8), w = Math.ceil((c1 - c0)*16), h = Math.ceil((r1 - r0)*8), N = w*h, F = {ox, oy, w, h: h + ICEART.edge, when: new Float32Array(N).fill(9), seam: new Float32Array(N), rim: new Float32Array(N), tone: new Uint8Array(N)}, wet = W0 && W0.on ? shoreOf(W0) : null, in0 = new Uint8Array(N);
  // where it lies: out from the cold as far as it went, crookedly, wherever there is water (1), up against the walls (2)
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++){ const sx = u + ox + .5, sy = v + oy + .5, X = (sx/16 + sy/8)/2, Y = (sy/8 - sx/16)/2, t = d.tiles[Math.floor(Y)*W + Math.floor(X)]; if (t === undefined || X < 0 || X >= W) continue; const water = t === T.WATER; if (!water && (t === T.WALL || t === T.VOID)){ in0[v*w + u] = 2; continue; } if (!water && !(wet && wet(X, Y))) continue;
    const al = line ? Math.max(0, Math.min(L, (X - S.x)*ux + (Y - S.y)*uy)) : 0, D = Math.hypot(X - S.x - ux*al, Y - S.y - uy*al), an = Math.atan2(Y - S.y - uy*al, X - S.x - ux*al), tongue = .55*vn(Math.cos(an)*1.6 + 5, Math.sin(an)*1.6 + al*.8, q) + .3*vn(X*2.6, Y*2.6, q + 1) + .12*vn(X*7, Y*7, q + 2); if (D < R + .25 - tongue*Math.min(1, R*.55)) in0[v*w + u] = 1; }
  const E = F.rim; for (let k = 0; k < N; k++) E[k] = in0[k] === 1 ? 30 : in0[k] === 2 ? 30 : 0; const lo = (k, j, c) => { if (E[j] + c < E[k]) E[k] = E[j] + c; };
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++){ const k = v*w + u; if (u) lo(k, k - 1, 1); if (v) lo(k, k - w, 2); } for (let v = h - 1; v >= 0; v--) for (let u = w - 1; u >= 0; u--){ const k = v*w + u; if (u < w - 1) lo(k, k + 1, 1); if (v < h - 1) lo(k, k + w, 2); }
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++){ const k = v*w + u; if (in0[k] !== 1) continue; const sx = u + ox + .5, sy = v + oy + .5, X = (sx/16 + sy/8)/2, Y = (sy/8 - sx/16)/2, rim = E[k] /= 24;
    // its plates: the nearest of the points thrown about it, and how near the next
    let d1 = 9, d2 = 9, id = 0, px = 0, py = 0; const gx = Math.floor(X/ICEART.plate), gy = Math.floor(Y/ICEART.plate); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++){ const a = (gx + i + h01(gx + i, gy + j, q))*ICEART.plate, b = (gy + j + h01(gy + j, gx + i, q + 3))*ICEART.plate, D = Math.hypot(X - a, Y - b); if (D < d1){ d2 = d1; d1 = D; id = h01(gx + i, gy + j, q + 5); px = a; py = b; } else if (D < d2) d2 = D; }
    const seam = d2 - d1 + (vn(X*9, Y*9, q + 7) - .5)*.09, an = id*6.28, al = (X - px)*Math.cos(an) + (Y - py)*Math.sin(an), ac = -(X - px)*Math.sin(an) + (Y - py)*Math.cos(an);
    // frost feathered along each plate: a spine and barbs off it, thinning out over the clear ice
    const barb = Math.abs(((ac*7 + Math.abs(al)*4.5 + id*3) % 1 + 1) % 1 - .5), frost = vn(X*1.3 + 9, Y*1.3, q + 9)*.75 + id*.35;
    let t = 1 + (frost > .5 ? 1 : 0) + (frost > .74 ? 1 : 0); if (barb < .11 && frost > .42) t++; if (Math.abs(ac) < .03 && frost > .35) t++; if (seam < .035) t = 0; else if (seam < .075) t = Math.max(t, 4); if (rim < .05) t = 5; else if (rim < .13) t = Math.max(t, 3); if (h01(u >> 1, v, q + 11) > .992) t = 5;
    const D = Math.hypot(X - S.x, Y - S.y)/far; F.when[k] = Math.min(1, D*.86 + .14*vn(X*4, Y*4, q + 13)); F.seam[k] = seam; F.tone[k] = Math.min(5, t) + 1; }
  return F; }
/* the picture at g (grown, 0 to 1) and m (thawed, 0 to 1) */
function paint(P, g, m){ const F = P.F, {w, h, when, seam, rim, tone} = F, n = h - ICEART.edge; if (!P.cv){ P.cv = document.createElement('canvas'); P.cv.width = w; P.cv.height = h; } const c = P.cv.getContext('2d'), I = c.createImageData(w, h), D = I.data, on = k => tone[k] && when[k] <= g && (!m || seam[k] > m*.5 && rim[k] > m*.55);
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++){ const k = v*w + u, o = k*4; if (v < n && on(k)){ let t = tone[k] - 1; if (m && t < 5 && (!on(k - 1) || !on(k + 1) || v && !on(k - w))) t = 4; if (g < 1 && when[k] > g - .13) t = 5; const C = TONE[t]; D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = Math.round(255*ALPHA[t]*(1 - m*.45)); continue; }
    // the thickness of it, seen under its near edge
    for (let e = 1; e <= ICEART.edge - (m ? 1 : 0); e++) if (v >= e && v - e < n && on(k - e*w)){ const a = e === 1 ? .85 : e === 2 ? .7 : .35, q = e === 1 ? 26 : 0; D[o] = FACE[0] + q; D[o + 1] = FACE[1] + q*1.3; D[o + 2] = FACE[2] + q*1.4; D[o + 3] = Math.round(255*a*(1 - m*.5)); break; } }
  c.putImageData(I, 0, 0); }
/* every stretch in sight, on the water and under everyone; S0 a spot's place on the screen with no height */
export function drawIce(g, run, S0, W0, now){ const E = run.elm; if (!E || !E.sheets || !E.sheets.length){ if (PICS.size) PICS.clear(); return; }
  const live = new Set(E.sheets); for (const k of PICS.keys()) if (!live.has(k)) PICS.delete(k);
  for (const S of E.sheets){ if (!S.cells.size || E.iceD && E.iceD !== run.d) continue; let P = PICS.get(S); if (!P) PICS.set(S, P = {F: null, sig: ''}); if (!P.F) P.F = fields(S, run, W0);
    const n = ICEART.steps, gr = Math.min(1, Math.ceil((run.t - S.t0)/ICEART.grow*n)/n), ml = Math.max(0, Math.min(1, Math.floor((1 - (S.until - run.t)/ICEART.melt)*n)/n)), sig = gr + '|' + ml; if (P.sig !== sig){ P.sig = sig; paint(P, gr, ml); }
    const [x, y] = S0(0, 0), up = W0 && W0.on ? W0.px(S.x, S.y) : 0; g.drawImage(P.cv, Math.round(x + P.F.ox), Math.round(y + P.F.oy - up)); } }

/* how high the ice carries somebody, eased as they step up on it or off */
const UP = new WeakMap();
export function iceUp(run, e, W0, x, y, now){ const E = run.elm; if (!E || !E.ice || !E.ice.size && !UP.has(e)) return 0; const to = W0 && W0.on && onIce(run, e) && !heldInIce(run, e) ? W0.px(x, y) : 0; let U = UP.get(e); if (!U){ if (!to) return 0; UP.set(e, U = {v: 0, t: now}); }
  const k = Math.min(1, Math.max(0, now - U.t)*7); U.t = now; U.v += (to - U.v)*k; if (Math.abs(to - U.v) < .4) U.v = to; if (!U.v && !to) UP.delete(e); return Math.round(U.v); }
/* splinters of it closed round the shins of one held fast */
export function drawHeld(g, e, x, y, t){ const a = Math.min(1, (e.iceT - t)*5); g.save(); g.globalAlpha = a; for (let i = 0; i < 11; i++){ const an = i/11*Math.PI*2 + h01(e.id, i)*.4, R = 5.5 + h01(i, e.id)*3.5, X = Math.round(x + Math.cos(an)*R), Y = Math.round(y + Math.sin(an)*R*.45), hi = 2 + Math.floor(h01(i, 3, e.id)*4*(Math.sin(an) > -.2 ? 1 : .6)); g.fillStyle = '#9cc8da'; g.fillRect(X, Y - hi, 2, hi + 1); g.fillStyle = '#eef9fc'; g.fillRect(X, Y - hi, 1, hi); } g.restore(); }
