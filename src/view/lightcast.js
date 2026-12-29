/* Light that behaves like light (iq-m5-016): every lamp, torch, brazier and the party's own light casts rays across
   the floor plan, and walls and tall pieces (pillars, statues) stop them. What a light can reach is a polygon on the
   floor; the wall faces its rays strike are lit too, so a corridor beyond a corner falls into shadow and a pillar
   throws a shadow behind it.
   Soft light (the user, 30 Oct: "soft instead of a set of rings of different brightness"): a flame is a small area,
   not a point, so each light is cast from several points spread over its flame (a Vogel disc), each lighting what
   it can see with an equal share, which gives real penumbrae: a shadow is dark close behind a pillar and greys out
   with distance. The pool falls off smoothly (inverse square with a soft knee, eased to nothing at its reach) through
   many gradient stops, never in bands. A light that stays put is baked once into a light sprite and blurred; a light
   that moves (the party's torch, a fireball, a staff while it casts) is cast every frame into a smaller light buffer,
   within a budget, and the buffer is scaled up smoothly. Things standing near a light throw short soft shadows away
   from it (shadowBlob). Cosmetic only. */

import { upCtx } from '../gfx/glbatch.js';
const RAYS = 120;
/* on: lights stopped by walls (off: plain round pools); soft: the soft light (off: the old banded pools, iq-m5-016).
   A debug switch: __iq.lightcast(on, soft) */
/* mild (iq-m5-424; the user, 23 Dec: "soft light doesnt need to be THAT detailed as i suspect it kills performance greatly. so
   just something mild will do. just for show"): every light one soft pool stamped once, no rays, no masks, nothing baked for a
   lamp; no shadow's edge can cut a person, so nobody is drawn again to be lit apart: one beside a lamp gets a faint even patch (evenOut below).
   Off, the light shaped by what stops it, as before 424 (__iq.lightcast) */
export const LIGHTCAST = {on: true, soft: true, mild: true};
/* cast from (lx, ly) in tile units out to R tiles; blocked(c, r) says whether a cell stops light. Returns the points
   where the rays stop, each marked when it stopped on a wall (so its face can be lit) */
export function castLight(blocked, lx, ly, R, rays){
  const N = rays || RAYS, pts = new Float32Array(N*3);      // (x, y, stopped on a wall) per ray, packed: six hundred kept shapes as lists of little lists held 7 MB of the heap (iq-m5-409 memory)
  { const P = globalThis.__IQ_LIGHT; if (P) P.rays = (P.rays || 0) + N; }      /* (tools: the rays cast, tools/calm287.cjs) */
  for (let i = 0; i < N; i++){
    const a = i / N * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a);
    let cx = Math.floor(lx), cy = Math.floor(ly), t = 0, wall = false;
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    const tdx = dx ? Math.abs(1 / dx) : Infinity, tdy = dy ? Math.abs(1 / dy) : Infinity;
    let tx = dx ? ((dx > 0 ? cx + 1 - lx : lx - cx) * tdx) : Infinity, ty = dy ? ((dy > 0 ? cy + 1 - ly : ly - cy) * tdy) : Infinity;
    for (let n = 0; n < 64; n++){
      if (tx < ty){ t = tx; tx += tdx; cx += sx; } else { t = ty; ty += tdy; cy += sy; }
      if (t >= R){ t = R; break; }
      if (blocked(cx, cy)){ wall = true; break; }
    }
    pts[i*3] = lx + dx*t; pts[i*3 + 1] = ly + dy*t; pts[i*3 + 2] = wall ? 1 : 0;
  }
  return pts;
}
const CACHE = new Map();
const remember = (key, v) => { if (CACHE.size > 600) CACHE.delete(CACHE.keys().next().value); CACHE.set(key, v); return v; };
/* the old soft version (LIGHTCAST.soft off): rays from the flame and from points a little to each side, cached for lights that do not move */
export function lightShape(blocked, lx, ly, R, key){
  if (key && CACHE.has(key)) return CACHE.get(key);
  const out = [[0, 0], [.18, .1], [-.14, .16]].map(([ox, oy]) => castLight(blocked, lx + ox, ly + oy, R));
  return key ? remember(key, out) : out;
}
/* n points spread evenly over a flame of radius rad (tiles): a Vogel disc, the same every time */
const DISC = new Map();
export function flamePoints(n, rad){
  const k = n + ':' + rad; let P = DISC.get(k); if (P) return P;
  P = []; for (let i = 0; i < n; i++){ const r = rad*Math.sqrt((i + .5)/n), a = i*2.399963; P.push([Math.cos(a)*r, Math.sin(a)*r]); }
  DISC.set(k, P); return P;
}
/* the soft version: rays cast from n points over the flame; points that fall inside a wall are left out (the flame
   sits just in front of it), so the shares still add up to the whole light */
export function lightShapes(blocked, lx, ly, R, n, rad, key, rays){
  if (key && CACHE.has(key)) return CACHE.get(key);
  const out = [];
  for (const [ox, oy] of flamePoints(n, rad)){ const x = lx + ox, y = ly + oy; if (blocked(Math.floor(x), Math.floor(y))) continue; out.push(castLight(blocked, x, y, R, rays)); }
  if (!out.length) out.push(castLight(blocked, lx, ly, R, rays));
  return key ? remember(key, out) : out;
}
/* fill the area a light reaches (on the floor, and up the wall faces its rays hit) into the current path of ctx L;
   S projects tile units to the screen, wallH is how tall a wall stands on screen */
let TP = new Float64Array(512);
export function tracePath(L, pts, S, wallH){
  L.beginPath();
  const n = pts.length/3 | 0; if (TP.length < n*2) TP = new Float64Array(n*4); const P = TP, W = i => pts[i*3 + 2];
  for (let i = 0; i < n; i++){ const q = S(pts[i*3], pts[i*3 + 1]); P[i*2] = q[0]; P[i*2 + 1] = q[1]; if (i) L.lineTo(q[0], q[1]); else L.moveTo(q[0], q[1]); }
  L.closePath();
  if (LIGHTCAST.soft){
    // the wall faces: each run of rays that stopped on a wall is one band, along the run and back down from wallH above it
    let i0 = 0; while (i0 < n && W(i0)) i0++; if (i0 === n){ i0 = 0; }
    for (let k = 0; k < n; k++){ const i = (i0 + k) % n; if (!W(i) || W((i - 1 + n) % n) && k) continue;
      let j = i, m = 0; while (m < n - 1 && W((j + 1) % n)){ j = (j + 1) % n; m++; } if (!m) continue;
      // (each stretch of the run that goes one way across the screen is a band of its own, turned the way the floor's outline
      // turns: a band turned the other way cancelled what it lay over, so where a pillar's or a corner's face stood before lit
      // floor a hard dark strip was cut along the wall and across the doorway, iq-m5-418)
      for (let t0 = 0; t0 < m;){ const X = t => P[((i + t) % n)*2], Y = t => P[((i + t) % n)*2 + 1], back = X(t0 + 1) < X(t0); let t1 = t0 + 1; while (t1 < m && X(t1 + 1) < X(t1) === back) t1++;
        const lo = back ? 0 : wallH, hi = wallH - lo; L.moveTo(X(t0), Y(t0) - lo); for (let t = t0 + 1; t <= t1; t++) L.lineTo(X(t), Y(t) - lo);
        for (let t = t1; t >= t0; t--) L.lineTo(X(t), Y(t) - hi); L.closePath(); t0 = t1; } }
    return; }
  for (let i = 0; i < n; i++){ const b = (i + 1) % n; if (!W(i) || !W(b)) continue;
    const ax = P[i*2], ay = P[i*2 + 1], bx = P[b*2], by = P[b*2 + 1]; L.moveTo(ax, ay); L.lineTo(bx, by); L.lineTo(bx, by - wallH); L.lineTo(ax, ay - wallH); L.closePath(); }
}

/* ------------------------------------------------------------------ the falloff
   How bright a light is at a fraction t of its reach: inverse square with a soft knee (no blinding hot spot at the
   flame), eased to exactly nothing at the reach so a pool has no edge. */
const KNEE = 1.6, GAIN = 1.25;
export const falloff = t => { if (t >= 1) return 0; if (t <= 0) return 1; const u = 1 - t*t; return Math.min(1, GAIN*u*u/(1 + KNEE*t*t)); };
/* a person beside a lamp in the mild light (iq-m5-424): even a soft pool fades over a body's height there, so one faint soft
   patch of the light at their middle is laid over them in the light itself, the stronger the more it fades on them (EVEN: from
   where to where, and how strong at most), none where it hardly does. Four small stamps each, nobody drawn again
   (view/unitlight.js does that for the detailed light). laid: the frame's lamps as laid [x, y, r, c, a]; amb the ambient
   [r, g, b]; b their box on the screen; k the light buffer's scale. Returns how strong the patch was */
export const EVEN = {from: .1, to: .3, most: .7, pad: 13, px: 48};
const RGBC = new Map(), rgbOf = c => { let v = RGBC.get(c); if (!v){ v = (String(c).match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); if (RGBC.size > 200) RGBC.clear(); RGBC.set(c, v); } return v; };
export function bodyLight(laid, amb, b, sky = false){ const w = b[2] - b[0], h = b[3] - b[1], cx = b[0] + w/2, my = b[1] + h*.55, P = [cx, b[3] - h*.04, cx, b[1] + h*.12, cx, my, b[0] + w*.2, my, b[2] - w*.2, my], V = [0, 1, 2, 3, 4].map(() => [amb[0], amb[1], amb[2]]); let any = false;
  for (const [x, y, r, c, a] of laid){ if (!(r > 0) || x + r < b[0] || x - r > b[2] || y + r*.62 < b[1] || y - r*.62 > b[3]) continue; any = true; const C = rgbOf(c), q = Math.min(1, a);
    for (let i = 0; i < 5; i++){ const f = q*falloff(Math.hypot(P[i*2] - x, (P[i*2 + 1] - y)/.62)/r); for (let j = 0; j < 3; j++) V[i][j] += C[j]*f*(sky ? Math.max(0, 255 - V[i][j])/255 : 1); } }
  if (!any) return null; for (const v of V) for (let i = 0; i < 3; i++) v[i] = Math.min(255, v[i]);
  const S = V.map(v => (v[0] + v[1] + v[2])/3).sort((p, q) => p - q); return {fade: (S[4] - S[0])/Math.max(5, S[2]), rgb: [0, 1, 2].map(i => V.reduce((s, v) => s + v[i], 0)/5)}; }
const PATCH = [null, null, null, null], PRGB = [[0, 0, 0], [255, 0, 0], [0, 255, 0], [0, 0, 255]];
/* one stamp: whole over the body, eased to nothing past it, its corners round */
export const patchAt = (u, v) => { const d = Math.cbrt(Math.abs(u)**3 + Math.abs(v)**3), t = Math.max(0, Math.min(1, (d - .5)/.5)); return 1 - t*t*(3 - 2*t); };
function patchOf(i){ if (PATCH[i]) return PATCH[i]; const n = EVEN.px, cv = PATCH[i] || (PATCH[i] = document.createElement('canvas')); cv.width = cv.height = n; const g = cv.getContext('2d'), D = g.createImageData(n, n), [r, q, b] = PRGB[i];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const o = (y*n + x)*4; D.data[o] = r; D.data[o + 1] = q; D.data[o + 2] = b; D.data[o + 3] = Math.round(255*patchAt((x + .5)/n*2 - 1, (y + .5)/n*2 - 1)); }
  g.putImageData(D, 0, 0); return cv; }
export function evenOut(L, k, laid, amb, b, sky = false){ const q = bodyLight(laid, amb, b, sky); if (!q || q.fade <= EVEN.from) return 0; const t = Math.min(1, (q.fade - EVEN.from)/(EVEN.to - EVEN.from)), m = EVEN.most*t*t*(3 - 2*t); if (m < .02) return 0;
  const x = (b[0] - EVEN.pad)*k, y = (b[1] - EVEN.pad)*k, w = (b[2] - b[0] + EVEN.pad*2)*k, h = (b[3] - b[1] + EVEN.pad*2)*k;
  if (L.covered) L.covered(true);      /* (425: the light covers the whole of its picture, so the four stamps go to the chip in one list) */
  L.globalCompositeOperation = 'source-over'; L.globalAlpha = m; L.drawImage(patchOf(0), x, y, w, h);
  L.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++){ L.globalAlpha = m*q.rgb[i]/255; L.drawImage(patchOf(i + 1), x, y, w, h); } if (L.covered) L.covered(false); return m; }
const STOPS = 24, STOP_T = Array.from({length: STOPS + 1}, (_, i) => Math.pow(i/STOPS, 1.25)), STOP_F = STOP_T.map(falloff);
/* a pool of light at (x, y) on the screen, reach r, colour c ('r,g,b'), strength a, squashed to the floor's slope;
   drawn into ctx L (which should be in 'lighter'). poolExact lays the gradient itself (for what is baked once); softPool
   stamps the same pool painted once per colour, scaled smoothly (far cheaper every frame) */
export function poolExact(L, x, y, r, c, a){
  if (r <= 0 || a <= 0) return;
  const gr = L.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= STOPS; i++) gr.addColorStop(STOP_T[i], `rgba(${c},${Math.min(1, a*STOP_F[i]).toFixed(4)})`);
  L.fillStyle = gr; L.save(); L.translate(x, y); L.scale(1, .62); L.translate(-x, -y); L.fillRect(x - r, y - r, r*2, r*2); L.restore();
}
const POOL = new Map(), PW = 192, PH = Math.round(PW*.62);
function poolOf(c){ let cv = POOL.get(c); if (cv) return cv; cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  poolExact(cv.getContext('2d'), PW/2, PH/2, PW/2, c, 1); if (POOL.size > 48) POOL.delete(POOL.keys().next().value); POOL.set(c, cv); return cv; }
export function softPool(L, x, y, r, c, a){
  if (r <= 0 || a <= 0) return; const ga = L.globalAlpha; L.globalAlpha = ga*Math.min(1, a); L.drawImage(poolOf(c), x - r, y - r*.62, r*2, r*1.24); L.globalAlpha = ga;
}
/* a light shaped by what stops it, drawn into ctx L (in 'lighter'; for baking): each of the flame's points lights what
   it sees with an equal share, and a little light bounces everywhere in reach (so nothing is cut hard). The shares are
   laid as flat fills into a mask, the pool's gradient is laid once through it, and the mask is stamped */
let MK = null;
const scratch = (w, h) => { if (!MK) upCtx(MK = document.createElement('canvas')); if (MK.width < w || MK.height < h){ MK.width = Math.max(MK.width, w); MK.height = Math.max(MK.height, h); } return MK; };
/* the moving light's working space kept on the chip with GPU drawing (a layer of the light's own chip), so a moving light
   is no longer copied up from a 2D canvas each frame (iq-m5-410+) */
let MG = null;
const onChip = (L, w, h) => { if (!MG || MG.chip !== L.chip){ MG = L.layer(Math.max(w, 64), Math.max(h, 64)); }
  if (MG.width < w || MG.height < h){ MG.width = Math.max(MG.width, w); MG.height = Math.max(MG.height, h); } return MG; };
export function softShaped(L, shapes, Sx, wallH, x, y, r, c, a, bounce){
  const b = bounce == null ? .1 : bounce, x0 = x - r, y0 = y - r*.62;
  if (shapes.length){
    const bw = Math.ceil(r*2) + 2, bh = Math.ceil(r*1.24) + 2, M = scratch(bw, bh), m = M.getContext('2d');
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, bw, bh);
    m.setTransform(1, 0, 0, 1, -x0, -y0); m.globalCompositeOperation = 'lighter'; m.fillStyle = `rgba(255,255,255,${(1/shapes.length).toFixed(4)})`;
    for (const pts of shapes){ tracePath(m, pts, Sx, wallH); m.fill(); }
    m.globalCompositeOperation = 'source-in'; poolExact(m, x, y, r, c, a*(1 - b)); m.globalCompositeOperation = 'source-over'; m.setTransform(1, 0, 0, 1, 0, 0);
    L.drawImage(M, 0, 0, bw, bh, x0, y0, bw, bh); }
  if (b > 0) poolExact(L, x, y, r*.75, c, a*b);
}
/* a light that moves (the party's torch, a fireball, a staff while it casts): what its flame's points see is laid once
   into a coverage mask in the light's own space (so the camera moving changes nothing), kept while the light stands on
   the same spot (key), and each frame the pool, breathing with the flame, is laid through it. Sl maps tile units to
   the light's own space (its pool's centre at 0, 0); rBase its reach before the breath */
const COV = new Map(), SPARE = [];
export function movingLight(L, shapes, key, Sl, wallH, x, y, r, rBase, c, a, bounce){
  const b = bounce == null ? .1 : bounce, R = rBase*1.2, s = Math.min(1, 110/rBase);
  let cov = COV.get(key);
  if (cov){ COV.delete(key); COV.set(key, cov); }
  else { const w = Math.ceil(R*2*s) + 2, h = Math.ceil(R*1.24*s) + 2, W = Math.ceil(w/16)*16, H = Math.ceil(h/16)*16;
    let sp = SPARE.findIndex(q => q.width === W && q.height === H); if (sp < 0) sp = SPARE.findIndex(q => q.width >= W && q.height >= H && q.width*q.height <= 2*W*H);      /* (a mask let go is used again, not made anew each step the light takes, iq-m5-287; at sizes rounded up, so a light whose reach breathes or changes finds one: iq-m5-404, a fight's torches and spells made some fifty masks a second) */
    /* (none of the right size: the largest spare is resized rather than a new canvas made, so a night raid's many moving
       lights of mixed reach keep turning over the same few masks, iq-m5-407) */
    if (sp < 0 && SPARE.length){ let bi = 0; for (let i = 1; i < SPARE.length; i++) if (SPARE[i].width*SPARE[i].height > SPARE[bi].width*SPARE[bi].height) bi = i; sp = -2 - bi; }
    const cv = sp >= 0 ? SPARE.splice(sp, 1)[0] : sp <= -2 ? SPARE.splice(-2 - sp, 1)[0] : document.createElement('canvas');
    if (sp < 0){ cv.width = W; cv.height = H; } const m = cv.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, cv.width, cv.height);
    m.setTransform(s, 0, 0, s, R*s + 1, R*.62*s + 1); m.globalCompositeOperation = 'lighter'; m.fillStyle = `rgba(255,255,255,${(1/shapes.length).toFixed(4)})`;
    for (const pts of shapes){ tracePath(m, pts, Sl, wallH); m.fill(); }
    cov = {cv, w, h, s, R}; if (COV.size > 24){ const k0 = COV.keys().next().value, old = COV.get(k0); COV.delete(k0); if (old && SPARE.length < 24) SPARE.push(old.cv); } COV.set(key, cov); }
  const k = r/rBase, ox = cov.R*cov.s + 1, oy = cov.R*.62*cov.s + 1, gpu = L.__gpu && typeof L.layer === 'function';
  const M = gpu ? onChip(L, cov.w, cov.h) : scratch(cov.w, cov.h), m = M.getContext('2d'); m.setTransform(1, 0, 0, 1, 0, 0);
  if (gpu){ m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, cov.w, cov.h); softPool(m, ox, oy, r*cov.s, c, a*(1 - b));
    m.globalCompositeOperation = 'destination-in'; m.drawImage(cov.cv, 0, 0, cov.w, cov.h, 0, 0, cov.w, cov.h); }      // (the same pool through the same coverage, in the other order: nothing copied up)
  else { m.globalCompositeOperation = 'copy'; m.drawImage(cov.cv, 0, 0, cov.w, cov.h, 0, 0, cov.w, cov.h);
    m.globalCompositeOperation = 'source-in'; softPool(m, ox, oy, r*cov.s, c, a*(1 - b)); }
  m.globalCompositeOperation = 'source-over';
  L.drawImage(M, 0, 0, cov.w, cov.h, x - ox/cov.s, y - oy/cov.s, cov.w/cov.s, cov.h/cov.s);
  if (b > 0) softPool(L, x, y, r*.75, c, a*b); return k;
}
/* blur a light sprite's alpha (a box blur run twice each way, near enough a gaussian) and give every pixel the light's
   colour, so the edges of its shadows and of the wall faces it lights are soft */
export function blurLight(cv, rad, rgb){
  const w = cv.width, h = cv.height; if (!w || !h) return;
  const q = cv.getContext('2d'), im = q.getImageData(0, 0, w, h), D = im.data, A = new Float32Array(w*h), B = new Float32Array(w*h);
  for (let i = 0; i < w*h; i++) A[i] = D[i*4 + 3];
  const pass = (src, dst, n, stride, lines, lstride) => { const k = 1/(2*rad + 1);
    for (let l = 0; l < lines; l++){ const o = l*lstride; let s = 0;
      for (let i = -rad; i <= rad; i++) s += src[o + Math.min(n - 1, Math.max(0, i))*stride];
      for (let i = 0; i < n; i++){ dst[o + i*stride] = s*k; s += src[o + Math.min(n - 1, i + rad + 1)*stride] - src[o + Math.max(0, i - rad)*stride]; } } };
  for (let p = 0; p < 2; p++){ pass(A, B, w, 1, h, w); pass(B, A, h, w, w, 1); }
  const [cr, cg, cb] = rgb.split(',').map(Number);
  for (let i = 0; i < w*h; i++){ D[i*4] = cr; D[i*4 + 1] = cg; D[i*4 + 2] = cb; D[i*4 + 3] = A[i]; }
  q.putImageData(im, 0, 0);
}

/* ------------------------------------------------------------------ shadows thrown by a light
   A soft dark blob, stretched along the floor away from the light; drawn on the ground before what stands there */
let BLOB = null;
function blob(){
  if (BLOB) return BLOB; const cv = document.createElement('canvas'); cv.width = 32; cv.height = 16; const q = cv.getContext('2d');
  const gr = q.createRadialGradient(16, 8, 0, 16, 8, 16); for (let i = 0; i <= 8; i++){ const t = i/8; gr.addColorStop(t, `rgba(8,6,12,${((1 - t*t)*(1 - t*t)).toFixed(3)})`); }
  q.fillStyle = gr; q.save(); q.scale(1, .5); q.fillRect(0, 0, 32, 32); q.restore(); return (BLOB = cv);
}
/* x, y: the feet on the screen; ux, uy: the way away from the light (screen, unit length); len, w: the shadow's length
   and width in screen pixels; a: how dark */
export function shadowBlob(g, x, y, ux, uy, len, w, a){
  if (a <= .01 || len <= 0) return;
  const B = blob(), ga = g.globalAlpha; g.save(); g.globalAlpha = ga*Math.min(1, a);
  g.translate(x + ux*len*.42, y + uy*len*.42); g.rotate(Math.atan2(uy, ux)); g.drawImage(B, -len*.62, -w/2, len*1.24, w); g.restore();
}
/* whether a light at (lx, ly) sees the floor at (x, y) (tile units): a walk along the line through the cells */
export function sees(blocked, lx, ly, x, y){
  const dx = x - lx, dy = y - ly, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))*2);
  for (let i = 1; i < n; i++){ const t = i/n; if (blocked(Math.floor(lx + dx*t), Math.floor(ly + dy*t))) return false; }
  return true;
}
