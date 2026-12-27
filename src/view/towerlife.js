/* The Unending's floors feel their height (448, view only): the round hall's far wall gives way here and there onto what
   lies outside it (view/towerring.js cuts the gaps), the realm far below by the hour for the Spire, the deep dark with its
   own lights for the Roots; other guilds' pennants hang where their best climb truly passed, and what they left lies where
   it ended; birds on a sill that fly as someone nears, bats and glow-worms below. Every place comes from the floor itself,
   nothing is kept and the sim never hears of any of it. The land never moves: only cloud, water and what is alive does. */
import { ringOf, faceAt } from './towerring.js';
import { flagAt } from './bannerart.js';
import { heraldryOf, guildCols } from '../sim/heraldry.js';

export const TOWERLIFE = {W: 224, H: 72, cloudW: 256, drift: 2.2, near: 4.6, back: 22, pennants: 3, bats: 2, worms: 9};
const hash = (a, b, c) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h = Math.imul(h ^ (h >>> 16), 668265263); return ((h ^ (h >>> 15)) >>> 0)/4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = u*u*(3 - 2*u), q = v*v*(3 - 2*v); return (hash(i, j, s)*(1 - p) + hash(i + 1, j, s)*p)*(1 - q) + (hash(i, j + 1, s)*(1 - p) + hash(i + 1, j + 1, s)*p)*q; };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v)*t), rgb = c => `rgb(${c.map(v => Math.round(v)).join(',')})`;

/* a guild's arms: ours as designed, a rival's its charge on its own colours */
const armsOfGuild = (g, key) => { if (key === 'you') return {design: heraldryOf(g), cols: guildCols(g)}; const q = (((g.realm || {}).rivals || {}).list || []).find(z => String(z.id) === String(key)); return q && q.banner ? {design: {div: 'plain', em: q.banner.charge || 'none'}, cols: q.banner.cols} : null; };

/* what this floor's view is told of the realm once a frame (main.js): the hour, and which guilds have climbed past it */
const TOLD = new WeakMap();
export function towerSight(run, g, hour){ const w = run && run.where; if (!w || !w.band || !run.d || !w.n) return null; const T = TOLD.get(run.d); if (T){ T.hour = hour; return T; }
  const R = ((g.realm || {}).unending || {}).records || {}, rec = R[w.way] || {}, been = [];
  for (const [key, r] of Object.entries(rec)) if (r && r.floor >= w.n){ const A = armsOfGuild(g, key); if (A) been.push({key, floor: r.floor, A}); }
  been.sort((a, b) => a.floor - b.floor || (a.key < b.key ? -1 : 1));
  const N = {hour, been: been.slice(0, TOWERLIFE.pennants), left: been.some(q => q.key !== 'you' && q.floor === w.n)}; TOLD.set(run.d, N); return N; }
/* a rival's best climb ended on this very floor: what they left is laid by the wall (view/dundress.js towerPieces) */
export const leftOn = d => !!(TOLD.get(d) || {}).left;

/* ---- outside: one panorama a way and look, painted again only as dawn and dusk go by, a half hour at a time; each opening shows its own part of it */
const SKY = [[0, [14, 18, 42], [38, 46, 84]], [4.5, [20, 26, 56], [62, 62, 100]], [6, [84, 104, 158], [244, 178, 138]], [8, [96, 148, 206], [206, 224, 232]], [16.5, [92, 144, 204], [214, 226, 226]], [18.8, [78, 74, 138], [246, 154, 98]], [20.5, [24, 28, 64], [84, 66, 108]], [24, [14, 18, 42], [38, 46, 84]]];
const skyAtH = h => { let i = 0; while (i < SKY.length - 2 && h >= SKY[i + 1][0]) i++; const [a, b] = [SKY[i], SKY[i + 1]], t = Math.max(0, Math.min(1, (h - a[0])/(b[0] - a[0]))); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; };
export const dayK = h => Math.max(0, Math.min(1, (h - 5)/2.5))*Math.max(0, Math.min(1, (20.3 - h)/2.5));
/* the Roots' dark by band: [above, below, its light, how it shows: points of light, a burning river, or water with that light on it] */
const DEEP = {underash: [[34, 24, 24], [16, 11, 14], [255, 128, 52], 'fire'], roothalls: [[34, 32, 32], [13, 13, 17], [170, 220, 140], 'worms'], undercroft: [[24, 36, 36], [9, 16, 20], [120, 210, 190], 'pool'],
  orchards: [[40, 37, 40], [15, 14, 20], [214, 226, 200], 'worms'], lightless: [[18, 18, 26], [6, 6, 11], [120, 200, 230], 'worms'], lungs: [[42, 26, 36], [17, 10, 18], [230, 140, 170], 'pool'], veins: [[50, 24, 20], [20, 9, 12], [255, 120, 40], 'fire'],
  mirror: [[28, 25, 48], [10, 9, 22], [186, 168, 250], 'pool'], cistern: [[24, 34, 54], [9, 13, 26], [150, 200, 250], 'pool'], heart: [[38, 25, 54], [15, 9, 25], [226, 124, 244], 'worms']};
const VIEWS = new Map();
export function outside(way, band, n, hour){ const step = way === 'roots' || hour >= 8 && hour < 16.5 ? 0 : hour >= 20.5 || hour < 4.5 ? 1 : Math.floor(hour*2), high = way === 'roots' ? 0 : Math.min(4, Math.floor((n - 1)/20)), key = way + (way === 'roots' ? band : high); let V = VIEWS.get(key); if (V && V.step === step) return V.cv;
  const W = TOWERLIFE.W, H = TOWERLIFE.H; if (!V){ if (VIEWS.size > 3) VIEWS.delete(VIEWS.keys().next().value); const cv = document.createElement('canvas'); cv.width = W; cv.height = H; V = {cv}; VIEWS.set(key, V); }
  V.step = step; const g = V.cv.getContext('2d'), im = g.createImageData(W, H), D = im.data, put = (x, y, c) => { const i = (y*W + x)*4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
  if (way === 'roots') deepView(put, W, H, DEEP[band] || DEEP.roothalls, band.length*7 + band.charCodeAt(0)); else skyView(put, W, H, hour, high); g.putImageData(im, 0, 0); V.cv.step = step; return V.cv; }
/* the realm from the Spire: a sky in quiet steps, far ranges, the land small below them in fields, woods and a river, all
   going to haze; the higher the floor the lower the land lies and the more of it is under cloud */
function skyView(put, W, H, hour, high){ const [top, low] = skyAtH(hour), day = dayK(hour), hz = Math.round(24 - high*2), night = [16, 20, 40], haze = mix(low, [214, 222, 230], .3*day);
  const lit = c => mix(mix(c, night, .8*(1 - day)), haze, .16), green = [lit([104, 136, 74]), lit([134, 154, 84]), lit([170, 162, 96]), lit([72, 106, 64])], river = mix(low, [150, 186, 214], .5*day);
  const ridge = (x, s, a, f) => a*(noise(x/f, 3, s)*.7 + noise(x/(f*.3), 5, s)*.3);
  for (let x = 0; x < W; x++){ const r1 = Math.round(hz - ridge(x, 11, 11, 30)), r2 = Math.round(hz + 3 - ridge(x, 23, 8, 17));
    for (let y = 0; y < H; y++){ let c;
      if (y < r1){ const t = Math.floor((y + noise(x/40, y/9, 7)*3)/hz*6)/6; c = mix(top, low, Math.max(0, Math.min(1, t))); if (day < .35 && y < hz - 4 && hash(x, y, 31) < .012*(1 - day*3)) c = [226, 230, 244]; }
      else if (y < r2) c = mix(lit([96, 108, 138]), haze, .5 - .25*Math.min(1, (y - r1)/6) + (noise(x/4, y/3, 13) > .55 ? .1 : 0));
      else { const v = (y - r2)/(H - r2), z = 3 + v*15, u = (x - W/2)/z + 40, w = 30/(v + .12); if (y - r2 < 3 && hash(x, y, 3) < .5) c = mix(lit([72, 96, 82]), haze, .4);
        else { const f = noise(Math.floor(u*1.3 + w*.2), Math.floor(w*.9), 41), wood = noise(u*1.1, w*.6, 43); c = green[wood > .62 ? 3 : Math.min(2, Math.floor(f*3))]; if (wood > .62 && hash(x, y, 47) < .3) c = c.map(q => q*.86);
          const rv = W*.5 + Math.sin(v*5 + 1)*(8 + 60*v) - 30*v; if (Math.abs(x - rv) < .6 + v*2.4) c = river; else if (day < .3 && hash(Math.floor(u*2), Math.floor(w*2), 53) < .02) c = [250, 206, 120];
          c = mix(c, haze, Math.max(.04, .62 - v*1.1 + high*.05)); }
        if (high){ const k = noise(x/(9 + 14*v), y/(3 + 4*v), 61)*.7 + noise(x/5, y/2.4, 67)*.3 + high*.1 - .2*v; if (k > .62) c = mix(lit([236, 238, 244]), haze, k > .74 ? .1 : .4); } }
      put(x, y, c); } } }
/* the dark outside the Roots: a great hollow in the rock, its far side in broken shelves, and the band's own light in it */
function deepView(put, W, H, [a, b, l, how], s){ const G = new Float32Array(W*H), spot = (px, py, r, k) => { for (let y = Math.max(0, Math.floor(py - r)); y < Math.min(H, py + r); y++) for (let x = Math.max(0, Math.floor(px - r)); x < Math.min(W, px + r); x++){ const q = 1 - Math.hypot(x - px, (y - py)*1.6)/r; if (q > 0) G[y*W + x] = Math.max(G[y*W + x], k*Math.ceil(q*4)/4); } };
  const river = x => H*.72 + 5*noise(x/22, 1, s + 3) - 2.5;
  if (how === 'fire') for (let x = 0; x < W; x += 6) spot(x, river(x), 22, .42); else for (let i = 0; i < 16; i++) spot(hash(i, 1, s)*W, H*(.2 + .6*hash(i, 2, s)), 5 + 7*hash(i, 3, s), .3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const shelf = noise(x/26, y/9, s) + .45*noise(x/9, y/4, s + 1), t = Math.min(1, y/H*1.15), up = noise(x/26, (y - 2)/9, s) + .45*noise(x/9, (y - 2)/4, s + 1);
    let c = mix(a, b, Math.floor(t*5)/5); if (shelf > .78) c = c.map(v => v*(shelf > .95 ? 1.5 : 1.25)); if (shelf > .78 && up <= .78) c = c.map(v => v*1.35 + 4); c = mix(c.map(v => v*1.5 + 4), l, G[y*W + x]*.6);
    const rv = river(x); if (how === 'fire' && Math.abs(y - rv) < 1.6 + noise(x/7, 2, s)*1.6) c = Math.abs(y - rv) < 1 ? mix(l, [255, 236, 160], .5) : l; if (how === 'pool' && y > H*.7){ c = mix(c, l, .1); if (noise(x/9, y*1.2, s + 9) > .7) c = mix(c, l, .3); } put(x, y, c); }
  if (how !== 'fire') for (let i = 0; i < 26; i++) put(Math.floor(hash(i, 5, s)*W), Math.floor(H*(.12 + .7*hash(i, 6, s))), mix(l, [255, 255, 255], .25)); }

/* cloud going by outside, a strip that comes round again without a seam */
let CLOUD = null;
function clouds(){ if (CLOUD) return CLOUD; const W = TOWERLIFE.cloudW, H = TOWERLIFE.H, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H);      /* (drawlint: made once and kept in CLOUD) */
  const T = (x, y) => { const t = x/W, f = q => noise(q/26, y/7, 71)*.65 + noise(q/9, y/3.2, 73)*.35; return f(x)*(1 - t) + f(x - W)*t; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const band = Math.exp(-Math.pow((y - 26)/13, 2)), v = T(x, y)*band; if (v < .5) continue; const i = (y*W + x)*4, up = T(x, y - 3)*Math.exp(-Math.pow((y - 29)/13, 2)); D3(im.data, i, up < .5 ? 255 : v > .62 ? 238 : 222, v < .54 ? 90 : v < .6 ? 150 : 205); }
  g.putImageData(im, 0, 0); return CLOUD = cv; }
const D3 = (D, i, v, a) => { D[i] = v; D[i + 1] = v; D[i + 2] = Math.min(255, v + 6); D[i + 3] = a; };

/* ---- what is drawn behind and on the far wall: [{key, f, box}] for the world's depth order (view/world.js) */
const SILLS = new WeakMap();
/* the piece of the view behind one gap, cut along the foot of the wall so none of it lies over the hall's floor */
function behind(K, O, V, sx, sy){ if (O.from === V && O.step === V.step) return O.cut; const [bx, by, bw, bh] = O.box, cv = O.cut || document.createElement('canvas'); cv.width = bw; cv.height = bh; const g = cv.getContext('2d'); O.high = bh;      /* (drawlint: painted once a gap and kept on it) */
  g.drawImage(V, sx, sy, bw, bh, 0, 0, bw, bh); for (let k = -80; k <= 80; k++){ const [x, y] = faceAt(K, O.th + O.half*k/40, 0), X = Math.floor(x - bx), Y = Math.round(y - by); if (X < -2 || X > bw || Y >= bh) continue; g.clearRect(X, Math.max(0, Y), 2, bh); O.high = Math.min(O.high, Math.max(1, Y)); }
  O.from = V; O.step = V.step; return O.cut = cv; }
export function towerWall(g, run, K, now, hx, hy, exp){ const out = [], d = run.d, w = run.where, T = TOLD.get(d) || {hour: 12, been: []}, roots = w.way === 'roots';
  const seen = th => exp[Math.floor(K.cy + Math.sin(th)*(K.R - .5))*d.W + Math.floor(K.cx + Math.cos(th)*(K.R - .5))];
  for (const O of K.holes || []){ if (!O.box || !seen(O.th)) continue; const [bx, by, bw, bh] = O.box, x = hx + bx, y = hy + by; if (x > g.canvas.width || y > g.canvas.height || x + bw < 0 || y + bh < 0) continue;
    const V = outside(roots ? 'roots' : 'spire', w.crest || w.band, w.n, T.hour), sx = Math.max(0, Math.min(V.width - bw, Math.round(V.width/2 + O.at*64 - bw/2))), sy = Math.max(0, Math.min(V.height - bh, O.sy));
    const cut = behind(K, O, V, sx, sy); out.push({key: O.key, f: () => { g.drawImage(cut, x, y); if (roots) return; const C = clouds(), o = Math.floor(now*TOWERLIFE.drift + O.at*90 + w.n*37) % C.width, u = ((o + sx) % C.width + C.width) % C.width, a = g.globalAlpha, w1 = Math.min(bw, C.width - u); g.globalAlpha = a*(.3 + .55*dayK(T.hour));
      g.drawImage(C, u, sy, w1, O.high, x, y, w1, O.high); if (w1 < bw) g.drawImage(C, 0, sy, bw - w1, O.high, x + w1, y, bw - w1, O.high); g.globalAlpha = a; }});
    if (!roots) out.push({key: O.front, f: () => birds(g, run, O, now, hx, hy, dayK(T.hour))}); }
  T.been.forEach((B, i) => { const th = (K.hang || [])[i]; if (th == null || !seen(th)) return; const [px, py] = faceAt(K, th, 47), key = K.cx + K.cy + (Math.cos(th) + Math.sin(th))*K.Ri + .8;
    out.push({key, f: () => { const x = Math.round(hx + px) - 5, y = Math.round(hy + py); g.fillStyle = '#2a2024'; g.fillRect(x - 1, y - 1, 13, 1); g.fillRect(x + 5, y - 3, 1, 2); flagAt(g, x, y, B.A.design, B.A.cols, 9, 15, 0, 'hang'); }}); });
  return out; }
/* birds along a sill: they shift, peck and look about, and are off out of the gap as anyone comes near; back when all is quiet */
function birds(g, run, O, now, hx, hy, day){ let S = SILLS.get(O); if (!S) SILLS.set(O, S = {gone: -99, last: now}); const n = Math.floor(hash(O.seed, 1, 5)*4); if (!n || day < .15) return;
  const near = run.heroes.some(h => h.alive !== false && Math.hypot(h.x - O.fx, h.y - O.fy) < TOWERLIFE.near); if (near){ if (now - S.gone > 6) S.gone = now; else if (now - S.gone > 2) S.gone = now - 2.5; }
  const t = now - S.gone; if (t > 2.4 && t < TOWERLIFE.back) return;
  for (let i = 0; i < n; i++){ const p = (i + .5)/n - .5 + (hash(O.seed, i, 7) - .5)*.18, x0 = hx + O.sill[0] + p*O.sill[2]*.72, y0 = hy + O.sill[1] - 3 - Math.abs(p)*O.slope, c = hash(O.seed, i, 9), col = c < .5 ? ['#3a3844', '#5c5a68'] : ['#7c7468', '#b8b0a0'], q = now + i*3.7;
    if (t <= 2.4){ const k = Math.max(0, t - i*.12), up = k*k*14 + k*8, x = Math.round(x0 + (p < 0 ? -1 : 1)*k*16), y = Math.round(y0 - up); if (k > 1.5) continue; g.fillStyle = col[0]; const wg = Math.floor(now*14 + i) % 2; g.fillRect(x, y, 2, 1); g.fillRect(x - 2, y - (wg ? 2 : -1), 2, 1); g.fillRect(x + 2, y - (wg ? 2 : -1), 2, 1); continue; }
    const s = Math.floor(q/1.9), a = hash(s, i, O.seed), left = hash(Math.floor(q/4.3), i, 21) < .5, peck = a < .22 && q % .6 < .3, hop = a > .86 && q % 1.9 < .16, x = Math.round(x0), y = Math.round(y0) - (hop ? 1 : 0), f = left ? -1 : 1;
    g.fillStyle = col[0]; g.fillRect(x - 1, y - 1, 3, 2); g.fillRect(x - f*2, y - 1, 1, 1); g.fillStyle = col[1]; g.fillRect(x + f, y - (peck ? 0 : 2), 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillStyle = '#d8a050'; g.fillRect(x + f*2, y - (peck ? -1 : 2), 1, 1); } }

/* what the sim hung on the wall just there (a web, a torn banner) is gone with the stones */
const HUNG = new Set(['f_web', 'f_banner_torn', 'f_beam']);
export const offGap = (K, type, x, y) => HUNG.has(type) && ((K.holes || []).some(O => Math.hypot(O.fx - x, O.fy - y) < 3.2) || (K.hang || []).some(a => Math.hypot(K.cx + Math.cos(a)*(K.R - 1.3) - x, K.cy + Math.sin(a)*(K.R - 1.3) - y) < 1.8));

/* ---- the light that comes in, at the gap and on the floor before it: [x, y, colour, strength, height, reach] (view/world.js) */
export function towerLights(run){ const d = run.d, w = run.where; if (!w || !w.band || !d) return []; const K = ringOf(run, d); if (!K || !K.holes) return []; const T = TOLD.get(d) || {hour: 12}, roots = w.way === 'roots', out = [];
  for (const O of K.holes){ const c = roots ? (DEEP[w.crest || w.band] || DEEP.roothalls)[2] : mix(skyAtH(T.hour)[1], [255, 244, 220], .35*dayK(T.hour)); { const col = c.map(Math.round).join(','), k = dayK(T.hour); if (O.box) out.push([O.fx, O.fy, col, roots ? .5 : .45 + .5*k, 46, 62]); out.push([O.fx, O.fy, col, roots ? .26 : .2 + .4*k, 8, 104]); } } return out; }

/* ---- what lives in the air, drawn over the light: bats now and then and glow-worms on the wall below, motes in the day's light above */
export function towerAir(g, run, S, now, exp){ const d = run.d, w = run.where; if (!w || !w.band || !d) return 0; const K = ringOf(run, d); if (!K || !K.holes) return 0; const roots = w.way === 'roots', T = TOLD.get(d) || {hour: 12}; let n = 0; const [hx, hy] = S(K.cx, K.cy), A = TOWERLIFE;
  const dot = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); n++; };
  if (roots){ const l = (DEEP[w.crest || w.band] || DEEP.roothalls)[2];
    for (let i = 0; i < A.worms; i++){ const O = K.holes[i % Math.max(1, K.holes.length)]; if (!O) break; const th = O.th + (hash(w.n, i, 3) - .5)*.5; if (K.off(th) || K.holes.some(q => Math.abs(q.th - th) < q.half)) continue; if (!exp[Math.floor(K.cy + Math.sin(th)*(K.R - .5))*d.W + Math.floor(K.cx + Math.cos(th)*(K.R - .5))]) continue;
      const [x, y] = faceAt(K, th + Math.sin(now*.07 + i)*.006, 16 + 40*hash(w.n, i, 5)), a = .25 + .6*Math.max(0, Math.sin(now*(.5 + .4*hash(i, 1, 7)) + i*2.3)); dot(hx + x, hy + y, `rgba(${l},${a.toFixed(2)})`); }
    for (let i = 0; i < A.bats; i++){ const per = 23 + i*9, p = (now + i*11 + w.n*3) % per, k = p/5.5; if (k > 1) continue; const s = Math.floor((now + i*11 + w.n*3)/per), a = hash(s, i, 13)*6.283, b = a + 2.4 + hash(s, i, 17)*1.4, R = K.R*.8, ax = K.cx + Math.cos(a)*R, ay = K.cy + Math.sin(a)*R, bx = K.cx + Math.cos(b)*R, by = K.cy + Math.sin(b)*R, x1 = ax + (bx - ax)*k, y1 = ay + (by - ay)*k;
      const c = Math.floor(y1)*d.W + Math.floor(x1); if (!d.tiles[c] || !exp[c]) continue; const [x, y0] = S(x1, y1), y = y0 - 52 - 7*Math.sin(p*3.1 + i), f = Math.floor(now*13 + i) % 3, X = Math.round(x + 3*Math.sin(p*5)), Y = Math.round(y), fade = Math.min(1, k*8, (1 - k)*8); g.fillStyle = `rgba(20,14,24,${(.9*fade).toFixed(2)})`; g.fillRect(X, Y, 2, 2); g.fillRect(X - 3, Y - 1 + f, 3, 1); g.fillRect(X + 2, Y - 1 + f, 3, 1); n++; } }
  else { const day = dayK(T.hour); if (day > .1) for (const O of K.holes) for (let i = 0; i < 8; i++){ const k = (now*(.03 + .03*hash(i, O.seed, 1)) + hash(i, O.seed, 2)) % 1, x1 = O.fx + (K.cx - O.fx)*k*.32 + (hash(i, O.seed, 3) - .5)*1.6, y1 = O.fy + (K.cy - O.fy)*k*.32 + (hash(i, O.seed, 4) - .5)*1.6, c = Math.floor(y1)*d.W + Math.floor(x1); if (!d.tiles[c] || !exp[c]) continue;
      const [x, y] = S(x1, y1); dot(x + Math.sin(now*.6 + i)*2, y - 34*(1 - k) - 4, `rgba(255,244,214,${(.5*day*Math.sin(Math.PI*k)).toFixed(2)})`); } }
  return n; }
