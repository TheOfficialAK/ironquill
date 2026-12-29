/* The dark of a vast hall (sim/vast.js; the user, 26 Dec: "think… the mines of moria type of vibe"). The party's light
   goes only so far: past it the hall is there and unseen. On a vast floor open ground nobody has lit yet is plain dark
   (view/rockart.js lays its rock only where there is rock), and the lit floor sinks into it over a few paces, so no edge
   of what has been seen is ever cut along the cells. View only. */
import { drawStairNight } from './vaststair.js';
import { gulfSeen } from './karngulf.js';
const TW = 16, TH = 8;
export const VDARK = {reach: 5.5, rgb: [7, 6, 10], far: .8};      // (over how many cells the lit floor sinks into the dark)
/* open ground of a vast floor the party has not lit */
export const openDark = (d, exp, i) => !exp[i] && d.tiles[i] !== 0;
const vn = (x, y) => { const h = (a, b) => { let k = Math.imul(a, 374761393) ^ Math.imul(b, 668265263); k = Math.imul(k ^ k >>> 13, 1274126177); return ((k ^ k >>> 16) >>> 0)/4294967296; }, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (h(i, j)*(1 - u) + h(i + 1, j)*u)*(1 - v) + (h(i, j + 1)*(1 - u) + h(i + 1, j + 1)*u)*v; };
const KEPT = new WeakMap();
/* how dark each lit cell lies, a texel a cell: made again only as more is lit */
export function darkMask(d, exp){
  let n = 0; for (let i = 0; i < exp.length; i++) n += exp[i] ? 1 : 0;
  let K = KEPT.get(d); if (K && K.n === n) return K.cv;
  const W = d.W, H = d.H, N = W*H, D = new Float32Array(N).fill(99); let any = false;
  for (let i = 0; i < N; i++) if (openDark(d, exp, i)){ D[i] = 0; any = true; }
  if (any) for (const s of [1, -1]) for (let q = 0; q < N; q++){ const i = s > 0 ? q : N - 1 - q, x = i % W, y = (i/W) | 0; let v = D[i]; if (!v) continue;
    const a = x - s >= 0 && x - s < W, b = y - s >= 0 && y - s < H; if (a) v = Math.min(v, D[i - s] + 1); if (b){ v = Math.min(v, D[i - s*W] + 1); if (a) v = Math.min(v, D[i - s*W - s] + 1.41); if (x + s >= 0 && x + s < W) v = Math.min(v, D[i - s*W + s] + 1.41); } D[i] = v; }
  // a wall stands up over the cells behind it on the screen, so those lie as dark as the wall in front of them: its far end sinks into the dark whole
  // where the lit part of a wall ends its stone runs on unseen, so it sinks away along its length too
  if (any){ const wall = i => !d.tiles[i], by = [1, -1, W, -W], edge = []; for (let i = W + 1; i < N - W - 1; i++) if (wall(i) && exp[i] && by.some(k => !exp[i + k] && wall(i + k) && [1, -1, W, -W, W + 1, W - 1, 1 - W, -W - 1].some(q => d.tiles[i + k + q]))) edge.push(i);
    for (let at = edge, v = .8; v < 5; v += 1.2){ const next = []; for (const i of at) if (D[i] > v){ D[i] = v; for (const k of by) if (i + k > W && i + k < N - W && wall(i + k) && exp[i + k]) next.push(i + k); } at = next; } }
  if (any){ const B = D.slice(); for (let i = 0; i < N; i++) if (!d.tiles[i] && exp[i]) for (let k = 1, j = i - W - 1; k < (d.vast && (d.vast.kind === 'row' || d.vast.galleries) ? 15 : 4) && j >= 0; k++, j -= W + 1) if (!d.tiles[j]) D[j] = Math.min(D[j], B[i]); }
  const px = K && K.px || new Uint8ClampedArray(N*4), cv = K && K.cv || document.createElement('canvas'); if (!K){ cv.width = W; cv.height = H; }
  for (let i = 0; i < N; i++){ const q = Math.max(0, Math.min(1, 1 - (D[i] - .5)/(VDARK.reach*(.75 + .5*vn(i % W/3.1, Math.floor(i/W)/3.1))))); px[i*4] = VDARK.rgb[0]; px[i*4 + 1] = VDARK.rgb[1]; px[i*4 + 2] = VDARK.rgb[2]; px[i*4 + 3] = any ? Math.round(255*q*q*(3 - 2*q)) : 0; }
  cv.getContext('2d').putImageData(new ImageData(px, W, H), 0, 0); KEPT.set(d, {n, cv, px, any}); return cv; }
/* laid over the lit floor: (ox, oy) is cell (0, 0)'s top corner on the screen */
/* how dark cell i lies, 0 to 1 */
export const darkAt = (d, i) => { const K = KEPT.get(d); return K && K.any ? K.px[i*4 + 3]/255 : 0; };
export function drawVastDark(g, d, exp, ox, oy){ if (!d.vast) return; const cv = darkMask(d, exp); if (!KEPT.get(d).any) return;
  g.save(); g.transform(TW, TH, -TW, TH, ox, oy); g.imageSmoothingEnabled = true; g.drawImage(cv, 0, 0); g.restore(); }
/* how far the place goes, told by its edges: the walls past the light and the lips of the gorge, a breath paler than the
   dark they stand in, in patches, as the eye picks them out once it is used to the dark. Little strips three cells long,
   each painted once: a wall going up from its foot, the gorge's inner face going down from its lip, and a near lip */
const STRIPS = {}, EDGE = 3;
function strip(kind, dir, len, soft){ const id = kind + dir + len + soft; if (STRIPS[id]) return STRIPS[id]; const up = kind === 'wall' ? 74 : 4, dn = kind === 'face' ? 92 : 4, w = len*TW, cv = document.createElement('canvas') /* (drawlint: made once a kind, in STRIPS) */; cv.width = w; cv.height = up + dn + len*TH + 1;
  const im = new ImageData(cv.width, cv.height), px = im.data; for (let x = 0; x < w; x++) for (let y = 0; y < cv.height; y++){ const t = dir > 0 ? x : w - x, v = y - up - t/2, q = (y*w + x)*4, n = vn(x/7 + (kind === 'wall' ? 9 : 0), y/5), row = Math.floor((v + 400)/9), joint = ((v + 400) % 9) < 1 || (x + (row & 1)*7) % 16 < 1; let a = 0;
    if (kind === 'wall' && v <= 0) a = Math.pow(1 + v/up, 1.4)*(.75 + .5*n)*(joint ? .45 : 1); else if (kind === 'face' && v >= 0) a = v < 2 ? 1.5 : Math.pow(Math.max(0, 1 - v/dn), 1.7)*(.6 + .7*n)*((x + row*5) % 23 < 1 ? .5 : 1); else if (kind === 'lip' && v >= -1 && v < 1.5) a = 1;
    if (soft & 1) a *= Math.min(1, t/w*(.7 + .6*n)); if (soft & 2) a *= Math.min(1, (1 - t/w)*(.7 + .6*n));      // (where a run of it ends it sinks away, never cut)
    px[q] = 74; px[q + 1] = 82; px[q + 2] = 122; px[q + 3] = Math.max(0, Math.min(255, a*120)); }
  cv.getContext('2d').putImageData(im, 0, 0); return STRIPS[id] = {cv, up, w}; }
const EDGES = new WeakMap();
function edgesOf(d){ let L = EDGES.get(d); if (L) return L; EDGES.set(d, L = []); const W = d.W, big = new Set([d.vast.hall, d.vast.from, d.vast.ahead]), own = i => d.chasm[i] ? -2 : big.has(d.roomOf[i]) ? d.roomOf[i] : null;
  const wallN = (i, k) => own(i) !== null && (d.chasm[i] ? !d.chasm[i + k] : !d.tiles[i + k] && !d.chasm[i + k]), lip = (i, k) => d.chasm[i] && !d.chasm[i + k];
  /* every straight run along one way, cut into strips of three cells or what is left; its ends go soft but where it meets the run round the corner */
  const run = (dir, test, kind, off, corner) => { const step = dir > 0 ? 1 : W, a1 = dir > 0 ? d.H : W, b1 = dir > 0 ? W : d.H; for (let a = 2; a < a1 - 2; a++) for (let b = 2; b < b1 - 2; b++){ const i0 = dir > 0 ? a*W + b : b*W + a; if (!test(i0)) continue; let n = 1; while (b + n < b1 - 2 && test(i0 + n*step) && own(i0 + n*step) === own(i0)) n++;
    for (let k = 0; k < n; k += EDGE){ const i = i0 + k*step, len = Math.min(EDGE, n - k), c = i % W, r = (i/W) | 0; L.push({kind: kind || (d.chasm[i] ? 'face' : 'wall'), dir, len, soft: (k || corner(i0, 0) ? 0 : 1) | (k + EDGE < n || corner(i0 + (n - 1)*step, 1) ? 0 : 2), c: c + off[0], r: r + off[1], room: own(i), i, a: .35 + .9*vn(c/6.3, r/6.3)}); }
    b += n; } };
  run(1, i => wallN(i, -W), '', [0, 0], (i, e) => !e && wallN(i, -1)); run(-1, i => wallN(i, -1), '', [0, 0], (i, e) => !e && wallN(i, -W));
  run(1, i => lip(i, W), 'lip', [0, 1], (i, e) => e ? lip(i, 1) : wallN(i, -1)); run(-1, i => lip(i, 1), 'lip', [1, 0], (i, e) => e ? lip(i, W) : wallN(i, -W));
  return L; }
function farEdges(g, d, exp, seen, at, W, H){ const pit = seen.has(d.vast.ahead) || seen.has(d.vast.hall); g.save(); g.globalCompositeOperation = 'lighter';
  for (const e of edgesOf(d)){ if (d.vast.kind === 'row' && e.kind === 'wall' && e.room !== -2 || exp[e.i] || (e.room === -2 ? !pit : !seen.has(e.room))) continue; const s = strip(e.kind, e.dir, e.len, e.soft), [x, y] = at(e.c, e.r), X = e.dir > 0 ? x : x - s.w; if (X > W || X + s.w < 0 || y - s.up > H || y + s.cv.height < 0) continue; g.globalAlpha = Math.min(1, e.a)*VDARK.far; g.drawImage(s.cv, Math.round(X), Math.round(y) - s.up); }
  g.restore(); }
/* the setts under a lamp nobody has come to yet: only their lit tops, thinning out into the dark (four of them, painted once) */
const SETTS = [];
function setts(n){ if (SETTS[n]) return SETTS[n]; const w = 252, h = 126, cv = document.createElement('canvas') /* (drawlint: made four times at most, in SETTS) */; cv.width = w; cv.height = h; const im = new ImageData(w, h), px = im.data, rnd = (a, b) => { const q = Math.sin(a*127.1 + b*311.7 + n*74.7)*43758.5453; return q - Math.floor(q); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const X = x - w/2, Y = (y - h/2)*2, D = Math.hypot(X, Y)/122; if (D > 1) continue; const u = (X + Y)/19, v = (Y - X)/16, cu = Math.floor(u), cv0 = Math.floor(v); let d1 = 9, d2 = 9, id = 0;      // (each stone the ground nearest its own middle, a dark joint where two are as near)
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++){ const p = cu + a, q = cv0 + b, e = Math.hypot(p + .2 + .6*rnd(p, q) - u, q + .2 + .6*rnd(q + 40, p) - v); if (e < d1){ d2 = d1; d1 = e; id = rnd(p + 9, q); } else if (e < d2) d2 = e; }
      const k = Math.pow(1 - D, 2.1)*(d2 - d1 < .12 ? .12 : .55 + .45*id)*(1 + (vn(x/9 + n*5, y/5) - .5)*.5), i = (y*w + x)*4; px[i] = 186; px[i + 1] = 146; px[i + 2] = 116; px[i + 3] = Math.max(0, Math.min(255, k*170)); }
  cv.getContext('2d').putImageData(im, 0, 0); return SETTS[n] = cv; }
/* the hall's far fires (its braziers nobody has come to yet) seen through the dark as points of light, each with a faint
   pool on the floor and the columns by it touched down one side: the only sign of how far the hall goes. Shown once the
   party has set foot in that room */
export function drawFarFires(g, d, exp, ox, oy, now, W, H, far){ if (!d.vast) return; darkMask(d, exp); const K = KEPT.get(d);
  gulfSeen(d, K.n); if (K.firesAt !== K.n){ K.firesAt = K.n; const seen = new Set(); for (let i = 0; i < exp.length; i++) if (exp[i]){ if (d.roomOf[i] >= 0) seen.add(d.roomOf[i]); else if (d.tread[i]) seen.add(d.vast.hall).add(d.vast.from), K.stair = true; if (d.bridge[i] || d.chasm[i]) seen.add(d.vast.hall).add(d.vast.ahead); }
    K.seen = seen;
    K.fires = d.props.filter(p => (p.type === 'f_brazier_stone' || p.big === 'kx_lamp') && !d.tread[(p.y | 0)*d.W + (p.x | 0)] && !exp[(p.y | 0)*d.W + (p.x | 0)] && seen.has(d.roomOf[(p.y | 0)*d.W + (p.x | 0)])).map(p => ({c: p.x, r: p.y, lamp: p.big === 'kx_lamp', near: d.vast.cols.filter(q => Math.hypot(q[0] + 1.5 - p.x, q[1] + 1.5 - p.y) < 9).map(q => [q[0] + 1.5, q[1] + 1.5])})); }
  const at = (c, r) => [ox + (c - r)*TW, oy + (c + r)*TH];
  if (!d.vast.galleries) farEdges(g, d, exp, K.seen, at, W, H); if (K.seen.has(d.vast.from) || K.stair) drawStairNight(g, d, exp, K.n, at, now);
  if (far) far(g, d, exp, K.seen, at, darkAt, now, W, H);
  g.save(); for (const f of K.fires){ const [x, y] = at(f.c, f.r); if (x < -160 || y < -140 || x > W + 160 || y > H + 90) continue;
    const fl = .82 + .18*Math.sin(now*7.3 + f.c*2.1)*Math.sin(now*4.1 + f.r);
    g.globalCompositeOperation = 'lighter';
    g.save(); g.translate(x, y); g.scale(1, .5); let gr = g.createRadialGradient(0, 0, 0, 0, 0, 74); gr.addColorStop(0, `rgba(150,84,34,${.26*fl})`); gr.addColorStop(.4, `rgba(96,52,26,${.12*fl})`); gr.addColorStop(1, 'rgba(60,30,18,0)'); g.fillStyle = gr; g.fillRect(-74, -74, 148, 148); g.restore(); if (f.lamp){ const S = setts(Math.round(f.c*7 + f.r*13) & 3); g.globalAlpha = .8 + .2*fl; g.drawImage(S, Math.round(x) - S.width/2, Math.round(y) - S.height/2); g.globalAlpha = 1; }
    for (const [c, r] of f.near){ const [cx, cy] = at(c, r), side = x < cx ? -1 : 1, k = 1 - Math.hypot(c - f.c, r - f.r)/9; gr = g.createLinearGradient(0, cy - 74, 0, cy); gr.addColorStop(0, 'rgba(110,64,34,0)'); gr.addColorStop(.78, `rgba(120,70,36,${.3*k*fl})`); gr.addColorStop(1, 'rgba(90,50,30,0)'); g.fillStyle = gr; g.fillRect(Math.round(cx + side*9 - 4), Math.round(cy - 74), 8, 74); g.fillRect(Math.round(cx + side*12 - 1), Math.round(cy - 74), 2, 74); }
    if (f.lamp){ const X = Math.round(x), Y = Math.round(y) - 24; gr = g.createRadialGradient(X, Y, 0, X, Y, 20); gr.addColorStop(0, `rgba(255,196,110,${.42*fl})`); gr.addColorStop(1, 'rgba(120,70,30,0)'); g.fillStyle = gr; g.fillRect(X - 20, Y - 20, 40, 40); g.globalCompositeOperation = 'source-over'; const h = 4 + Math.round(fl*4); for (const [w, q, col] of [[9, .8, '#c8481c'], [6, 1.2, '#f08a30'], [3, 1.7, '#ffd890']]){ g.fillStyle = col; g.fillRect(X - (w >> 1), Y - Math.round(h*q), w, Math.round(h*q)); } g.fillStyle = '#1c1a24'; g.fillRect(X - 5, Y, 11, 2); g.fillRect(X - 4, Y + 2, 9, 3); for (let k = 0; k < 18; k++){ g.fillRect(X - 3 - (k >> 2), Y + 5 + k, 1, 1); g.fillRect(X + 3 + (k >> 2), Y + 5 + k, 1, 1); } g.fillRect(X, Y + 5, 1, 21); continue; }      // (a fire basket on its legs)
    g.globalCompositeOperation = 'source-over';
    const h = 5 + Math.round(fl*3), X = Math.round(x), Y = Math.round(y) - 13; for (const [w, q, col] of [[2, 1.5, '#a8481e'], [6, .8, '#a8481e'], [4, .9, '#e07a2c'], [2, .7, '#ffd98a']]) g.fillStyle = col, g.fillRect(X - w/2, Y - Math.round(h*q), w, Math.round(h*q)); g.fillStyle = '#2b2430'; g.fillRect(X - 4, Y, 8, 3); }
  g.restore(); }
