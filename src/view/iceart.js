// Ice on water, drawn (sim/ice.js): a stretch grows out from where the cold struck, in plates with frost feathered over
// them, pale at its broken rim; as it thaws the seams open, the plates part into floes and go. Painted once from its own
// seed, pixel by pixel, and again only as it grows or goes (a few steps each). View only, nothing in the save.
import { T } from '../sim/dungeon.js';
import { onIce, heldInIce, jag } from '../sim/ice.js';
import { shoreOf, sunk, collar } from './films.js';
export const ICEART = {grow: .55, melt: 3.4, steps: 7, plate: 1.05, edge: 5};
const h01 = (a, b = 0, c = 0) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 11, 668265263) ^ Math.imul(c + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const vn = (x, y, q) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, e = t => t*t*(3 - 2*t), a = h01(i, j, q), b = h01(i + 1, j, q), c = h01(i, j + 1, q), d = h01(i + 1, j + 1, q); return a + (b - a)*e(u) + (c - a)*e(v) + (a - b - c + d)*e(u)*e(v); };
/* deep to frosted, then the rim and the broken face under it */
const TONE = [[70, 112, 136], [132, 176, 196], [156, 196, 212], [182, 216, 228], [206, 232, 240], [238, 249, 252]], FACE = [40, 74, 98], HOLE = [9, 26, 38], ALPHA = [.84, .9, .92, .94, .95, .97];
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
    let t = 1 + (frost > .5 ? 1 : 0) + (frost > .74 ? 1 : 0); if (barb < .09 && frost > .62) t++; if (seam < .03) t = 0; else if (seam < .06) t = Math.max(t, 3); if (rim < .05) t = 5; else if (rim < .11) t = Math.max(t, 4); if (h01(u >> 1, v, q + 11) > .992) t = 5;
    const D = Math.hypot(X - S.x, Y - S.y)/far; F.when[k] = Math.min(1, D*.86 + .14*vn(X*4, Y*4, q + 13)); F.seam[k] = seam; F.tone[k] = Math.min(5, t) + 1; }
  return F; }
/* a hole broken in it: open water with a few floes left turning in it, and long cracks running out from its edge */
function breakAt(F, H){ const {w, h, ox, oy, tone, seam, rim} = F, n = h - ICEART.edge, R = H.r*2.6, c0 = Math.max(0, Math.floor((H.x - H.y - R)*16 - ox)), c1 = Math.min(w, Math.ceil((H.x - H.y + R)*16 - ox)), r0 = Math.max(0, Math.floor((H.x + H.y - R)*8 - oy)), r1 = Math.min(n, Math.ceil((H.x + H.y + R)*8 - oy)), rays = 6 + H.n % 3;
  for (let v = r0; v < r1; v++) for (let u = c0; u < c1; u++){ const k = v*w + u; if (!tone[k]) continue; const sx = u + ox + .5, sy = v + oy + .5, X = (sx/16 + sy/8)/2 - H.x, Y = (sy/8 - sx/16)/2 - H.y, D = Math.hypot(X, Y), an = Math.atan2(Y, X), edge = H.r*jag(H.n, an) + .16*(vn(X*5 + 9, Y*5 + 9, H.n) - .5);
    if (D < edge){ const Q = .5, gx = Math.floor((X + 20)/Q), gy = Math.floor((Y + 20)/Q), a = (gx + .3 + .4*h01(gx, gy, H.n))*Q - 20, b = (gy + .3 + .4*h01(gy, gx, H.n))*Q - 20, f = Math.max(Math.abs(X - a)*1.1 + Math.abs(Y - b)*.5, Math.abs(Y - b)); if (h01(gx, gy, H.n + 5) < .42 && f < .12 + .1*h01(gy, gx, 3)){ tone[k] = f > .15 ? 6 : 4; seam[k] = .4; rim[k] = .2; } else tone[k] = 9; continue; }
    if (D < edge + .1){ tone[k] = 6; continue; }
    const s = ((an/6.283 + 1)*rays + .35*Math.sin(D*4 + H.n) + .16*Math.sin(D*11)) % 1, wide = (.05 + .02*h01(H.n, Math.floor((an/6.283 + 1)*rays)))/Math.max(.5, D/H.r), far = H.r*(1.5 + h01(Math.floor((an/6.283 + 1)*rays + .35*Math.sin(D*4 + H.n)), H.n, 7)); if (D < far){ const q = Math.abs(s - .5); if (q < wide){ tone[k] = 1; seam[k] = Math.min(seam[k], .06); } else if (q < wide*1.9) tone[k] = 4; } } }
/* the picture at g (grown, 0 to 1) and m (thawed, 0 to 1) */
function paint(P, g, m){ const F = P.F, {w, h, when, seam, rim, tone} = F, n = h - ICEART.edge; if (!P.cv){ P.cv = document.createElement('canvas'); P.cv.width = w; P.cv.height = h; } const c = P.cv.getContext('2d'), I = c.createImageData(w, h), D = I.data, on = k => tone[k] && tone[k] < 9 && when[k] <= g && (!m || seam[k] > m*.5 && rim[k] > m*.55);
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++){ const k = v*w + u, o = k*4; if (v < n && on(k)){ let t = tone[k] - 1; if (m && t < 4 && (!on(k - 1) || v && !on(k - w))) t = 4; if (g < 1 && when[k] > g - .13) t = 5; const C = TONE[t]; D[o] = C[0]; D[o + 1] = C[1]; D[o + 2] = C[2]; D[o + 3] = Math.round(255*ALPHA[t]*(1 - m*.45)); continue; }
    // the thickness of it, seen under its near edge
    for (let e = 1; e <= ICEART.edge - (m ? 1 : 0); e++) if (v >= e && v - e < n && on(k - e*w)){ const a = e < 3 ? .95 : e < 5 ? .8 : .4, q = e === 1 ? 50 : e === 2 ? 24 : 0; D[o] = FACE[0] + q; D[o + 1] = FACE[1] + q*1.3; D[o + 2] = FACE[2] + q*1.4; D[o + 3] = Math.round(255*a*(1 - m*.5)); break; }
    if (v < n && tone[k] === 9 && !D[o + 3]){ D[o] = HOLE[0]; D[o + 1] = HOLE[1]; D[o + 2] = HOLE[2]; D[o + 3] = Math.round(215*(1 - m)); } }
  c.putImageData(I, 0, 0); }
/* every stretch in sight, on the water and under everyone; S0 a spot's place on the screen with no height */
export function drawIce(g, run, S0, W0, now){ const E = run.elm; if (!E || !E.sheets || !E.sheets.length){ if (PICS.size) PICS.clear(); return; }
  const live = new Set(E.sheets); for (const k of PICS.keys()) if (!live.has(k)) PICS.delete(k);
  for (const S of E.sheets){ if (!S.cells.size || E.iceD && E.iceD !== run.d) continue; let P = PICS.get(S); if (!P) PICS.set(S, P = {F: null, sig: ''}); if (!P.F) P.F = fields(S, run, W0); const hs = S.holes ? S.holes.length : 0; for (P.h = P.h || 0; P.h < hs; P.h++) breakAt(P.F, S.holes[P.h]);
    const n = ICEART.steps, gr = Math.min(1, Math.ceil((run.t - S.t0)/ICEART.grow*n)/n), ml = Math.max(0, Math.min(1, Math.floor((1 - (S.until - run.t)/ICEART.melt)*n)/n)), sig = gr + '|' + ml + '|' + hs; if (P.sig !== sig){ P.sig = sig; paint(P, gr, ml); }
    const [x, y] = S0(0, 0), up = W0 && W0.on ? W0.px(S.x, S.y) : 0; g.drawImage(P.cv, Math.round(x + P.F.ox), Math.round(y + P.F.oy - up)); } }

/* how high the ice carries somebody, eased as they step up on it or off */
const UP = new WeakMap();
export function iceUp(run, e, W0, x, y, now){ const E = run.elm; if (!E || !E.ice || !E.ice.size && !UP.has(e)) return 0; const to = W0 && W0.on && onIce(run, e) && !heldInIce(run, e) ? W0.px(x, y) : 0; let U = UP.get(e); if (!U){ if (!to) return 0; UP.set(e, U = {v: 0, t: now}); }
  const k = Math.min(1, Math.max(0, now - U.t)*7); U.t = now; U.v += (to - U.v)*k; if (Math.abs(to - U.v) < .4) U.v = to; if (!U.v && !to) UP.delete(e); return Math.round(U.v); }
/* splinters of it closed round the shins of one held fast */
export function drawHeld(g, e, x, y, t){ const a = Math.min(1, (e.iceT - t)*5); g.save(); g.globalAlpha = a; for (let i = 0; i < 11; i++){ const an = i/11*Math.PI*2 + h01(e.id, i)*.4, R = 5.5 + h01(i, e.id)*3.5, X = Math.round(x + Math.cos(an)*R), Y = Math.round(y + Math.sin(an)*R*.45), hi = 2 + Math.floor(h01(i, 3, e.id)*4*(Math.sin(an) > -.2 ? 1 : .6)); g.fillStyle = '#9cc8da'; g.fillRect(X, Y - hi, 2, hi + 1); g.fillStyle = '#eef9fc'; g.fillRect(X, Y - hi, 1, hi); } g.restore(); }

/* ---- broken through (sim/ice.js crack) ---- */
const FX = [];      // the chips and the splashes in the air
export function iceIngest(e){ if (e.type === 'crack') FX.push({k: 'chips', x: e.x, y: e.y, r: e.r, s: e.seed || 1, t: null, solid: e.solid}); else if (e.type === 'fallin' || e.type === 'climbout') FX.push({k: 'splash', x: e.x, y: e.y, s: e.id*7 + 3, t: null, big: e.type === 'fallin'}); else return e.type === 'thaw' || e.type === 'freeze'; if (FX.length > 24) FX.shift(); return true; }
/* the cracks a heavy blow leaves in ice that lies on solid ground */
export function drawCracks(g, run, S, now){ for (const q of FX) if (q.solid){ if (q.t == null) q.t = now; const a = Math.min(1, (14 - (now - q.t))/3); if (a <= 0) continue; const [x, y] = S(q.x, q.y); g.save(); g.globalAlpha = a;
    for (let i = 0; i < 9; i++){ let an = i/9*6.283 + h01(i, q.s)*.5, X = 0, Y = 0; const n = 5 + Math.floor(h01(q.s, i, 2)*7); for (let j = 0; j < n; j++){ an += (h01(i, j, q.s) - .5)*.9; for (let m = 0; m < 5; m++){ X += Math.cos(an)*q.r*.6; Y += Math.sin(an)*q.r*.3; g.fillStyle = '#43697f'; g.fillRect(Math.round(x + X), Math.round(y + Y), j < 2 ? 2 : 1, 1); g.fillStyle = '#e8f6fa'; g.fillRect(Math.round(x + X), Math.round(y + Y) + 1, 1, 1); } } } g.restore(); } }
/* over everybody near: what is thrown up */
/* a colour's chips at once: on the chip one after another (they go in one batch), else as one shape (as view/films.js dots) */
const SPRAY = {a: [], b: []};
function spray(g, R, col){ g.fillStyle = col; if (g.specks) for (let i = 0; i < R.length; i += 4) g.fillRect(R[i], R[i + 1], R[i + 2], R[i + 3]); else { g.beginPath(); for (let i = 0; i < R.length; i += 4) g.rect(R[i], R[i + 1], R[i + 2], R[i + 3]); g.fill(); } R.length = 0; }
export function addIceFx(add, S, now, g){ for (let i = FX.length - 1; i >= 0; i--){ const q = FX[i]; if (q.t == null) q.t = now; const a = now - q.t; if (a > (q.solid ? 14 : 1.1)) FX.splice(i, 1); }
  for (const q of FX){ const a = now - q.t; if (a > 1.1) continue; const [x, y] = S(q.x, q.y); add(q.x + q.y + .35, () => { const chips = q.k === 'chips', n = chips ? 26 : q.big ? 30 : 12; for (let i = 0; i < n; i++){ const life = .5 + h01(i, q.s)*.55, t = a/life; if (t >= 1) continue; const an = i*2.4 + q.s, R = (chips ? q.r*8 : 3) + (chips ? 16 : q.big ? 15 : 8)*h01(i, q.s, 2)*t, up = (chips ? 20 : q.big ? 34 : 15)*(.4 + .6*h01(q.s, i, 4))*4*t*(1 - t), X = Math.round(x + Math.cos(an)*R), Y = Math.round(y + Math.sin(an)*R*.5 - up), z = t < .55 ? 2 : 1; (i % 3 ? SPRAY.a : SPRAY.b).push(X, Y, z, chips ? 1 + (i % 2) : z); } spray(g, SPRAY.a, chips ? '#cfe8f0' : '#b8d4dc'); spray(g, SPRAY.b, chips ? '#f4fcfe' : '#eef8fa'); }); } }
/* somebody in the water under it: down to the waist at once, bobbing and thrashing, then up over the edge */
export const DIPART = {deep: 14, down: .16, bob: 1.6};
export function drawDip(g, run, e, x, y, su, h, now, light, fn){ const D = e.dip, a = run.t - D.t0, k = Math.max(0, Math.min(1, 1 - D.left/(D.dur*.55))), down = Math.min(1, a/DIPART.down)*(1 - k*k*(3 - 2*k)), dy = Math.max(0, DIPART.deep*Math.max(1, su*.9) - h)*down + Math.sin(now*7 + e.id)*DIPART.bob*down, ph = (e.id % 7);
  sunk(g, y - h, Math.round(Math.sin(now*5 + ph)*1.2*down), Math.round(dy), fn, .55, 0, now, 1); if (down > .2 || h > 1) collar(g, x, y - h, 7.5*su, now, ph, light, null, 1);
  if (down > .5) for (let i = 0; i < 10; i++){ const t = (now*1.9 + i/10) % 1, an = i*2.4 + ph, R = (5 + (i % 3)*3 + t*7)*su; g.fillStyle = i % 2 ? '#dcecf0' : '#f6fcfd'; g.fillRect(Math.round(x + Math.cos(an)*R), Math.round(y - h + Math.sin(an)*R*.45 - t*(1 - t)*22), t < .5 ? 2 : 1, 1); } }
