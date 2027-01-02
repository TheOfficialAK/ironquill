/* The long stair of a vast hall, drawn as the climb it is (sim/vast.js FLIGHT; view only). The sim's floor is flat, and
   the flight is laid on it as it is seen, so all this does is paint what stands there: every step its lit tread and the
   dark riser under it, the wall that steps up beside it on the far side, the kerb and the built stone of its near side
   going down into the dark. Each point of the picture is looked for along the eye's own line, so the steps, the wall and
   the side stand before one another as real ones would. Painted once a floor, a little a frame, and kept as one picture. */
import { FLIGHT, flightAt, alongFlight } from '../sim/vast.js';
const TW = 16, TH = 8, R = FLIGHT.rise, UP = FLIGHT.up, W = FLIGHT.w, DOWN = 96, PAD = 4;
export const VSTAIR = {budget: 5, side: '#07060a'};      // (ms a frame while it is being painted)
const TREAD = ['#c9c6cf', '#aeabb8', '#9794a5', '#807d92'], RISER = ['#55526a', '#474459', '#3a374a'], STONE = ['#8d8aa0', '#6f6c84', '#56536b', '#403d54', '#2d2a3e', '#1d1b2a', '#12101a'];
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], T = TREAD.map(rgb), RI = RISER.map(rgb), ST = STONE.map(rgb);
const h2 = (x, y, s) => { let k = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s, 1274126177); k = Math.imul(k ^ k >>> 13, 1274126177); return ((k ^ k >>> 16) >>> 0)/4294967296; };
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u*u*(3 - 2*u), b = v*v*(3 - 2*v); return (h2(i, j, s)*(1 - a) + h2(i + 1, j, s)*a)*(1 - b) + (h2(i, j + 1, s)*(1 - a) + h2(i + 1, j + 1, s)*a)*b; };
/* the true climb: t paces up its own length (steps of one pace, a landing of three after each flight but the last) */
const ONE = FLIGHT.steps + FLIGHT.land, LEN = ONE*2 + FLIGHT.steps;
const stepOf = t => { const f = Math.min(2, Math.floor(t/ONE)); return f*FLIGHT.steps + Math.min(FLIGHT.steps - 1, Math.floor(t - f*ONE)); };
const topOf = t => t < 0 ? 0 : t >= LEN ? UP : (stepOf(t) + 1)*R;
const L0 = -.4, L1 = W + .3, KERB = .55, WALL = .8;      // (the treads' edges, the near kerb's and the far wall's thickness)
/* what stands at t, l: how high, and what it is (0 a tread, 1 the kerb, 2 the far wall) */
const wallTop = t => topOf(Math.floor(t/2)*2 + 1) + 15, post = t => { const q = t - Math.round(t/ONE)*ONE; return Math.abs(q + 1.5) < .75; };
function high(t, l){ if (l < L0) return l < L0 - WALL ? -1e3 : wallTop(t) + (post(t) ? 9 : 0); if (l > L1) return l > L1 + KERB ? -1e3 : topOf(t) + 5 + (post(t) ? 8 : 0); return topOf(t); }
const what = l => l < L0 ? 2 : l > L1 ? 1 : 0;
const KEPT = new WeakMap();
export const stairOf = d => d.vast && d.vast.flight || null;
/* the picture's own frame: px, py from the flat floor's point at its foot (s 0, across 0) */
function begin(d, F){ const x0 = Math.floor(-(UP/16 + 3)*TW) - PAD, x1 = Math.ceil((FLIGHT.run + W + 3)*TW) + PAD, y0 = -Math.ceil((FLIGHT.run + UP/16 + 3)*TH) - 26, y1 = (W + 2)*TH + DOWN;
  const cv = document.createElement('canvas') /* (drawlint: made once a floor, in KEPT) */; cv.width = x1 - x0; cv.height = y1 - y0; return {cv, g: cv.getContext('2d'), x0: F.sw ? -x1 : x0, y0, w: x1 - x0, h: y1 - y0, col: 0, seed: (d.W*31 + d.H*17 + d.rooms.length) | 0}; }
/* one column of it */
function column(K, F, X, out){ const sx = F.sw ? -1 : 1, px = (X + K.x0 + .5)*sx, s0 = K.seed;
  for (let Y = 0; Y < K.h; Y++){ const py = Y + K.y0 + .5, l0 = (px/TW + py/TH)/2, s = (px/TW - py/TH)/2, q = Y*4; out[q + 3] = 0; if (s < -8 || s > FLIGHT.run + 2 || l0 < -UP/16 - 2) continue;
    /* down the eye's line to the first thing it meets */
    let h = Math.min(UP + 26, (L1 + KERB - l0)*16), hit = null, before = false; if (h < -DOWN) continue;
    for (h = Math.min(h, flightAt(s).z + 34); h > -DOWN - 8; h -= 1){ const t = s - h/16, l = l0 + h/16; if (l > L1 + KERB) continue; if (t < 0) { before = true; continue; } if (t >= LEN || before && h < 0) break; const H = high(t, l); if (H < h) continue; hit = [t, l, h, H]; break; }
    if (!hit) continue; const [t, l, z, H] = hit, k = what(l), up = H - z; let c = null, a = 1;
    const bay = Math.floor(l*1.05 + stepOf(t)*.37), n = h2(bay, stepOf(t), s0);
    if (up < 1.3){      // its top, open to the light
      if (k === 0){ const f = t - Math.floor(t), flat = stepOf(t) !== stepOf(Math.max(0, t - 1)) || t < 1, hollow = Math.exp(-Math.pow((l - W/2 + (vn(t*.4, 3, s0) - .5)*3)/2.6, 2));
        const landing = t - Math.min(2, Math.floor(t/ONE))*ONE >= FLIGHT.steps; let m = landing ? 1 : f < .13 ? 0 : f > .8 ? 3 : f > .58 ? 2 : 1; if (landing && (Math.abs((l*.8) % 1) < .06 || f < .05)) m = 3; if (!landing && f >= .13 && Math.abs((l*1.05 + stepOf(t)*.37) % 1) < .05) m = Math.min(3, m + 1);
        const j = 1 + (n - .5)*.12 + (vn(t*1.7, l*1.7, s0 + 5) - .5)*.12 + (hollow > .5 && !landing && f < .6 ? .05 : 0); c = T[m].map(v => v*j); if (f < .13 && h2(Math.floor(l*7), stepOf(t), s0 + 9) > .93) c = T[2]; }
      else { const e = k === 1 ? (l - L1)/KERB : (l - L0 + WALL)/WALL; c = (e > .8 || e < .14 ? T[0] : T[1]).map(v => v*(.94 + .12*h2(Math.floor(t), k, s0))); if (Math.abs(t % 1) < .05) c = T[3]; } }
    else { const D = high(t - 1/16, l) < z, S = !D && high(t, l + 1/16) < z;      // the face to the foot of the stair, else the near side
      if (k === 0){ const e = up/R; c = (e < .3 ? RI[0] : e < .72 ? RI[1] : RI[2]).map(v => v*(1 + (n - .5)*.16)); if (Math.abs((l*1.05 + stepOf(t)*.37) % 1) < .05) c = RI[2]; }
      else if (D) c = (up < 3 ? ST[1] : ST[2]).map(v => v*(.95 + .1*n));
      else { const drop = topOf(t) + 5 - z, face = F.sw ? 1 : 2; if (k === 2){ const row = Math.floor(z/8), j = t*.62 + (row & 1)*.5, near = z - topOf(t); c = ST[Math.max(0, face - 1) + (near < 3 ? 2 : 0)].map(v => v*(.93 + .14*h2(Math.floor(j), row, s0 + 3))); if (((z % 8) + 8) % 8 < 1 || Math.abs(j % 1) < .04) c = ST[face + 1]; }
        else { const row = Math.floor(z/9), j = t*.55 + (row & 1)*.5, but = Math.abs(((t + 1.5) % (ONE/2) + ONE/2) % (ONE/2) - ONE/4) < .8, g = drop/(DOWN - 6) + (vn(t*.8, z/14, s0 + 7) - .5)*.18; if (g > 1) continue;
          let m = face + (but ? -1 : 0) + (drop < 2 ? -1 : 0) + Math.min(3, Math.floor(g*3.6)); m = Math.max(0, Math.min(6, m)); c = ST[m].map(v => v*(.92 + .16*h2(Math.floor(j), row, s0 + 4))); if (drop > 2 && (((z % 9) + 9) % 9 < 1 || Math.abs(j % 1) < .045)) c = ST[Math.min(6, m + 1)]; a = g < .45 ? 1 : 1 - Math.round((g - .45)/.55*6)/6; const o = Math.min(1, (t + (vn(z/9, 2, s0 + 11) - .6)*1.6)/3.2); if (o <= 0) continue; a *= Math.ceil(o*6)/6; } } }
    /* the wall's shade on the treads at its foot, and each landing's posts' */
    if (k === 0 && l < L0 + .9 && !F.sw) c = c.map(v => v*(l < L0 + .5 ? .62 : .8));
    out[q] = c[0]; out[q + 1] = c[1]; out[q + 2] = c[2]; out[q + 3] = Math.round(255*a); } }
/* the flight's picture, painted a few columns a frame till it is whole */
export function stairPicture(d, whole){ const F = stairOf(d); if (!F) return null; let K = KEPT.get(d); if (!K) KEPT.set(d, K = begin(d, F));
  if (K.col < K.w){ const t0 = performance.now(), im = new ImageData(1, K.h); while (K.col < K.w && (whole || performance.now() - t0 < VSTAIR.budget)){ column(K, F, K.col, im.data); K.g.putImageData(im, K.col, 0); K.col++; } }
  return K; }
/* its foot's flat corner on the screen */
const foot = (F, S) => F.sw ? S(F.base, F.edge) : S(F.edge, F.base);
export function drawStair(g, d, S, near){ const F = stairOf(d); if (!F) return; const K = stairPicture(d); if (!K || !near) return; const [x, y] = foot(F, S); g.drawImage(K.cv, Math.round(x) + K.x0, Math.round(y) + K.y0); }
/* how far above the flat floor someone on the flight stands (they step up a little before each riser, so no foot is ever in one) */
export function stairLift(d, x, y){ const F = stairOf(d); if (!F || !d.tread || !(d.tread[Math.floor(y)*d.W + Math.floor(x)] || d.tread[Math.floor(y + (F.sw ? 0 : -.5))*d.W + Math.floor(x + (F.sw ? -.5 : 0))])) return 0; const [s] = alongFlight(F, x, y), f = flightAt(s);
  if (f.riser >= 0) return f.top - f.z; const n = flightAt(s + .4); if (n.top <= f.top) return 0; let a = 0, b = .4; for (let i = 0; i < 6; i++){ const m = (a + b)/2; if (flightAt(s + m).top > f.top) b = m; else a = m; } const u = 1 - b/.4; return (n.top - f.top)*u*u*(3 - 2*u); }
/* the flight past the party's light: its own picture a breath paler than the dark, and every lamp on it that nobody has come
   to yet burning far up or down it with the steps by it lit. Made again only as a lamp is reached; one picture a frame */
const NIGHT = new WeakMap();
export function drawStairNight(g, d, exp, n, at, now){ const F = stairOf(d), K = F && stairPicture(d); if (!K || K.col < K.w) return; let N = NIGHT.get(d);
  const [x, y] = foot(F, at), X = Math.round(x) + K.x0, Y = Math.round(y) + K.y0; if (!N) NIGHT.set(d, N = {n: -1, key: '', cv: null, on: [], lamps: d.props.filter(p => p.type === 'f_brazier_stone' && d.tread[(p.y | 0)*d.W + (p.x | 0)])});
  if (N.n !== n){ N.n = n; N.on = N.lamps.filter(p => !exp[(p.y | 0)*d.W + (p.x | 0)]); const key = N.on.map(p => p.x).join(); if (!N.cv || key !== N.key){ N.key = key; const cv = N.cv || (N.cv = document.createElement('canvas')), q = cv.getContext('2d'); cv.width = K.w; cv.height = K.h;
    q.fillStyle = '#1b1d2a'; q.fillRect(0, 0, K.w, K.h); for (const p of N.on){ const [lx, ly] = at(p.x, p.y), gr = q.createRadialGradient(0, 0, 4, 0, 0, 118); gr.addColorStop(0, 'rgba(255,170,92,.62)'); gr.addColorStop(.35, 'rgba(214,122,62,.34)'); gr.addColorStop(1, 'rgba(120,66,40,0)'); q.save(); q.translate(lx - X, ly - Y); q.scale(1, .6); q.fillStyle = gr; q.fillRect(-118, -118, 236, 236); q.restore(); }
    q.globalCompositeOperation = 'multiply'; q.drawImage(K.cv, 0, 0); q.globalCompositeOperation = 'destination-in'; q.drawImage(K.cv, 0, 0); q.globalCompositeOperation = 'source-over'; } }
  g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(N.cv, X, Y); g.globalCompositeOperation = 'source-over';
  for (const p of N.on){ const [lx, ly] = at(p.x, p.y), fl = .82 + .18*Math.sin(now*7.3 + p.x*2.1)*Math.sin(now*4.1 + p.y), h = 5 + Math.round(fl*3), a = Math.round(lx), b = Math.round(ly) - 13; for (const [w, k, col] of [[2, 1.5, '#a8481e'], [6, .8, '#a8481e'], [4, .9, '#e07a2c'], [2, .7, '#ffd98a']]) g.fillStyle = col, g.fillRect(a - w/2, b - Math.round(h*k), w, Math.round(h*k)); g.fillStyle = '#2b2430'; g.fillRect(a - 4, b, 8, 3); }
  g.restore(); }
