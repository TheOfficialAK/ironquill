/* The start page's pixel kit (iq-m5-088): low-resolution buffers and masks, named hue-shifted ramps, banded light, the
   cast and contact shadows, soft light pools, rim light, aerial haze, noise, flames, smoke, clouds and mist, and the
   title. Shared by view/startscenes.js and view/startpage.js; it imports nothing, so the start page can paint its first
   frame before the rest of the game has loaded (src/boot.js). Deterministic: every choice from a seeded hash or stream,
   except the live particles (cosmetic only, never the simulation). Built after the pixel-world-design rules: ramps
   lightest first, warm lights and cool darks, never black; one light; glow is not paint. */

export const hex = (() => { const H = {}; return h => H[h] || (H[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); })();
export const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
export const css = c => typeof c === 'string' ? c : `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
/* named ramps, lightest first (Ironquill's medieval ramps, plus the start page's own) */
export const R = {
  steel: ['#f2f5f9', '#c7d0dc', '#929daf', '#636d80', '#40485a'],
  iron: ['#b4b8c6', '#868a9a', '#626676', '#454a58', '#2a2c38'],
  gold: ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14'],
  red: ['#e8686a', '#c03a44', '#86202e', '#55121c'],
  linen: ['#ffffff', '#ece6d8', '#c8bea8', '#948a74', '#62584a'],
  stone: ['#d4cfcc', '#aeaab2', '#8a879a', '#68657c', '#484558'],
  slate: ['#9aa4b8', '#7c8699', '#646e84', '#4e566e', '#363c50'],
  wood: ['#c49a6a', '#a87e50', '#8a643c', '#6c4c2c', '#46301a'],
  leaf: ['#9cd070', '#74b04e', '#56903a', '#3e722c', '#284e1e'],
  pine: ['#5e8a64', '#46705a', '#34584a', '#24403a', '#162a28'],
  grass: ['#a8bc6a', '#84a052', '#64843e', '#4a6632', '#344a28'],
  rock: ['#6a6476', '#544e62', '#403a4e', '#2e2a3a', '#1e1a28'],
  snow: ['#ffffff', '#e6eef8', '#c4d2e6', '#9aaccc', '#7084a8'],
  rune: ['#e8fff8', '#9af2e0', '#4ad0c0', '#2a8c90', '#1a4a5a'],
  dirt: ['#d8b888', '#b8966a', '#967652', '#74583e', '#523e2e'],
};
export const rc = (name, i) => { const r = R[name]; return hex(r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]); };
export const SHADOW = [26, 18, 44];         // the one cool shadow colour, laid as alpha

/* a pixel buffer with alpha */
export class Buf {
  constructor(w, h){ this.w = w; this.h = h; this.d = new Uint8ClampedArray(w*h*4); }
  set(x, y, c, a){ x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y*this.w + x)*4, d = this.d;
    if (a === undefined || a >= 1){ d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; return; }
    if (a <= 0) return; const ia = d[i + 3]/255, oa = a + ia*(1 - a);
    d[i] = (c[0]*a + d[i]*ia*(1 - a))/oa; d[i + 1] = (c[1]*a + d[i + 1]*ia*(1 - a))/oa; d[i + 2] = (c[2]*a + d[i + 2]*ia*(1 - a))/oa; d[i + 3] = oa*255; }
  /* tint what is there towards c (keeps alpha) */
  tint(x, y, c, a){ x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h || a <= 0) return; const i = (y*this.w + x)*4, d = this.d; if (!d[i + 3]) return;
    d[i] += (c[0] - d[i])*a; d[i + 1] += (c[1] - d[i + 1])*a; d[i + 2] += (c[2] - d[i + 2])*a; }
  add(x, y, c, a){ x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y*this.w + x)*4, d = this.d; d[i] += c[0]*a; d[i + 1] += c[1]*a; d[i + 2] += c[2]*a; }
  get(x, y){ x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return [0, 0, 0, 0]; const i = (y*this.w + x)*4; return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
  alpha(x, y){ x |= 0; y |= 0; return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[(y*this.w + x)*4 + 3]; }
  canvas(c){ c = c || canvasOf(this.w, this.h); c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}
export function canvasOf(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
/* a bake: fn(B) paints a buffer, returned as a canvas */
export function layer(fn, w, h){ const B = new Buf(w, h); fn(B); return B.canvas(); }

/* a mask of pixels */
/* a mask of pixels; a windowed one (Mask.win) covers only a small box of the canvas but takes the canvas's coordinates */
export class Mask {
  constructor(w, h, ox = 0, oy = 0){ this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.m = new Uint8Array(w*h); }
  static win(x0, y0, x1, y1){ const ox = Math.floor(x0) - 1, oy = Math.floor(y0) - 1; return new Mask(Math.ceil(x1) - ox + 2, Math.ceil(y1) - oy + 2, ox, oy); }
  at(x, y){ x -= this.ox; y -= this.oy; return x >= 0 && y >= 0 && x < this.w && y < this.h && this.m[y*this.w + x] > 0; }
  on(x, y){ x = (x | 0) - this.ox; y = (y | 0) - this.oy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.m[y*this.w + x] = 1; }
  off(x, y){ x = (x | 0) - this.ox; y = (y | 0) - this.oy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.m[y*this.w + x] = 0; }
  each(fn){ for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.m[y*this.w + x]) fn(x + this.ox, y + this.oy); }
  poly(pts, v = 1){ forPoly(pts.map(p => [p[0] - this.ox, p[1] - this.oy]), this.w, this.h, (x, y) => { this.m[y*this.w + x] = v ? 1 : 0; }); return this; }
  ell(cx, cy, rx, ry, v = 1){ forEll(cx, cy, rx, ry, (x, y) => v ? this.on(x, y) : this.off(x, y)); return this; }
  rect(x0, y0, w, h, v = 1){ for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) v ? this.on(x, y) : this.off(x, y); return this; }
  seg(x0, y0, x1, y1, r, v = 1){ forSeg(x0, y0, x1, y1, r, (x, y) => v ? this.on(x, y) : this.off(x, y)); return this; }
  dist(edge = 0){ const {w, h, m} = this, D = new Float32Array(w*h), B = 1e4;
    for (let i = 0; i < w*h; i++) D[i] = m[i] ? B : 0;
    const g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? edge : D[y*w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const i = y*w + x; if (!D[i]) continue; D[i] = Math.min(D[i], g(x - 1, y) + 1, g(x, y - 1) + 1, g(x - 1, y - 1) + 1.414, g(x + 1, y - 1) + 1.414); }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--){ const i = y*w + x; if (!D[i]) continue; D[i] = Math.min(D[i], g(x + 1, y) + 1, g(x, y + 1) + 1, g(x + 1, y + 1) + 1.414, g(x - 1, y + 1) + 1.414); }
    return D; }
  near(){ const inv = new Mask(this.w, this.h); for (let i = 0; i < this.m.length; i++) inv.m[i] = this.m[i] ? 0 : 1; return inv.dist(1e4); }
  copy(){ const k = new Mask(this.w, this.h, this.ox, this.oy); k.m.set(this.m); return k; }
  minus(o){ for (let i = 0; i < this.m.length; i++) if (o.m[i]) this.m[i] = 0; return this; }
  union(o){ for (let i = 0; i < this.m.length; i++) if (o.m[i]) this.m[i] = 1; return this; }
}
export function forPoly(pts, W, H, fn){
  let y0 = 1e9, y1 = -1e9; for (const p of pts){ y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(H - 1, Math.ceil(y1));
  for (let y = y0; y <= y1; y++){ const yc = y + .5, xs = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++){ const a = pts[i], b = pts[j]; if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1])*(b[0] - a[0])/(b[1] - a[1])); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - .5)); x <= Math.min(W - 1, Math.floor(xs[k + 1] - .5)); x++) fn(x, y); }
}
export function forEll(cx, cy, rx, ry, fn){ for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++){
  const dx = (x + .5 - cx)/rx, dy = (y + .5 - cy)/ry; if (dx*dx + dy*dy <= 1) fn(x, y); } }
export function forSeg(x0, y0, x1, y1, r, fn){ const minx = Math.floor(Math.min(x0, x1) - r - 1), maxx = Math.ceil(Math.max(x0, x1) + r + 1),
  miny = Math.floor(Math.min(y0, y1) - r - 1), maxy = Math.ceil(Math.max(y0, y1) + r + 1), dx = x1 - x0, dy = y1 - y0, L = dx*dx + dy*dy || 1;
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++){ const px = x + .5, py = y + .5;
    let t = ((px - x0)*dx + (py - y0)*dy)/L; t = Math.max(0, Math.min(1, t)); const qx = x0 + t*dx - px, qy = y0 + t*dy - py;
    if (qx*qx + qy*qy <= r*r) fn(x, y, t); } }

/* paint a mask: shade(x, y, d, edge) -> colour (or [r, g, b, a]); edge 1 the lit rim (upper left), -1 the dark rim */
export function paint(B, M, shade){ const D = M.dist();
  M.each((x, y) => { const lit = !M.at(x - 1, y) || !M.at(x, y - 1), dk = !M.at(x + 1, y) || !M.at(x, y + 1);
    const c = shade(x, y, D[(y - M.oy)*M.w + (x - M.ox)], lit && !dk ? 1 : dk && !lit ? -1 : 0); if (c) B.set(x, y, c, c[3] === undefined ? 1 : c[3]); }); }
/* the coloured outline where a shape meets the ground or another shape (never against the sky: see rimLight) */
export function outline(B, M, deep, top){ const W = M.w, H = M.h, o = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (M.at(x, y)) continue; if (M.at(x + 1, y) || M.at(x - 1, y) || M.at(x, y + 1) || M.at(x, y - 1)) o.push([x, y, M.at(x, y + 1) ? 1 : 0]); }
  for (const [x, y, above] of o) B.set(x, y, above && top ? top : deep); return o; }
/* a shadow cast by a mask (dx, dy away from the light), laid as alpha over what is below */
export function castShadow(B, M, dx, dy, a){ for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.at(x - dx, y - dy) && !M.at(x, y)) B.set(x, y, SHADOW, a); }
/* a glow round a mask (emissive, added) */
export function glowAround(B, M, col, rad, a, bands = 3){ const N = M.near();
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++){ const d = N[y*M.w + x]; if (!d || d > rad) continue; const t = Math.ceil((1 - d/rad)*bands)/bands; B.add(x, y, col, a*t); } }
/* rim light: a pixel of the shape whose neighbour towards the light (dx, dy) is empty catches the low sun */
export function rimLight(B, col, a, dx = -1, dy = 0, a2 = 0){ const W = B.w, H = B.h, d = B.d, hit = [], hit2 = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (d[i + 3] < 200) continue;
    if (B.alpha(x + dx, y + dy) < 100) hit.push([x, y]); else if (a2 && B.alpha(x + 2*dx, y + 2*dy) < 100) hit2.push([x, y]); }
  for (const [x, y] of hit) B.tint(x, y, col, a); for (const [x, y] of hit2) B.tint(x, y, col, a2); }
/* aerial perspective: everything in a buffer drawn a share of the way into the air's colour */
export function haze(B, col, a){ const d = B.d; for (let i = 0; i < d.length; i += 4){ if (!d[i + 3]) continue; d[i] += (col[0] - d[i])*a; d[i + 1] += (col[1] - d[i + 1])*a; d[i + 2] += (col[2] - d[i + 2])*a; } }
/* a 4x4 ordered dither */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5)/16);
export const bayer = (x, y) => BAYER[(y & 3)*4 + (x & 3)];
/* a banded vertical gradient, dithered between the bands */
export function skyBands(B, y0, y1, cols, x0 = 0, x1 = B.w){ const n = cols.length - 1;
  for (let y = y0; y < y1; y++){ const t = (y - y0)/(y1 - y0)*n;
    for (let x = x0; x < x1; x++){ const k = Math.min(n - 1, Math.floor(t)); const f = t - k; B.set(x, y, hex(f > bayer(x, y) ? cols[k + 1] : cols[k])); } } }
/* the night sky every opening begins on (429, the user: "whichever you recommend that blends and suits best"): the same
   picture iOS shows while the app opens (icons/open-*.png, tools/openshots.mjs), w x h art pixels from the
   screen's own top: dark under the status bar, deepening indigo to the foot, a faint band of far stars, no land */
export function nightSky(w, h){ const B = new Buf(w, h), C = ['#07060a', '#0a0b1c', '#0e1230', '#141a42', '#1a2252', '#212a5e', '#283267'], n = C.length - 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    const band = Math.max(0, 1 - Math.abs(y - h*.62 + (x - w/2)*.75)/(h*.17)), milk = band*band*(.35 + fbm(x*.045, y*.045, 7, 3)*1.1);
    const t = Math.min(n - .01, Math.pow(y/h, .8)*n + milk*.9), i = Math.floor(t); B.set(x, y, hex(t - i > bayer(x, y) ? C[i + 1] : C[i]));
    const r = hash(x, y, 429), top = y > 34 ? 1 : 0; if (r < (.0016 + milk*.006)*top) B.set(x, y, hex(r < .0005 ? '#e6e2f4' : r < .0014 ? '#9a9cc8' : '#5f659c')); }
  return B.canvas(); }
/* hashing, value noise and fbm */
export function hash(x, y, s = 0){ let h = (x | 0)*374761393 + (y | 0)*668265263 + (s | 0)*1442695041; h = (h ^ (h >>> 13))*1274126177; h ^= h >>> 16; return (h >>> 0)/4294967296; }
export function vnoise(x, y, s = 0){ const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf*xf*(3 - 2*xf), v = yf*yf*(3 - 2*yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; }
export function fbm(x, y, s = 0, o = 4){ let v = 0, a = .5, f = 1; for (let i = 0; i < o; i++){ v += vnoise(x*f, y*f, s + i*17)*a; f *= 2; a *= .5; } return v/(1 - Math.pow(.5, o)); }
export function stream(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0)/4294967296; }; }

/* drawing on a 2D context, a pixel at a time (the live bits) */
export function dot(g, x, y, c, a){ if (a !== undefined) g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = css(c); g.fillRect(Math.round(x), Math.round(y), 1, 1); if (a !== undefined) g.globalAlpha = 1; }
export function box(g, x, y, w, h, c, a){ if (a !== undefined) g.globalAlpha = a; g.fillStyle = css(c); g.fillRect(Math.round(x), Math.round(y), w, h); if (a !== undefined) g.globalAlpha = 1; }
/* soft light: a smooth falloff (near inverse-square, no rings), dithered into the pixels, added. Baked once per size and
   colour into a small canvas and stamped with 'lighter' */
const SOFT = new Map();
export function softLight(g, x, y, r, rgb, a, squash = .8){
  if (a <= 0 || r <= 0) return; const R0 = Math.max(2, Math.round(r)), key = R0 + '|' + rgb + '|' + squash; let c = SOFT.get(key);
  if (!c){ const w = R0*2 + 1, h = Math.max(3, Math.round(R0*squash)*2 + 1), B = new Buf(w, h), col = rgb.split(',').map(Number);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++){ const dx = (xx - R0)/R0, dy = (yy - (h - 1)/2)/(R0*squash), d = Math.sqrt(dx*dx + dy*dy); if (d >= 1) continue;
      let v = (1 - d)*(1 - d)/(1 + 3*d*d); v = Math.floor(v*12 + bayer(xx, yy))/12; if (v > 0){ const i = (yy*w + xx)*4; B.d[i] = col[0]*v; B.d[i + 1] = col[1]*v; B.d[i + 2] = col[2]*v; B.d[i + 3] = 255; } }
    c = B.canvas(); if (SOFT.size > 80) SOFT.delete(SOFT.keys().next().value); SOFT.set(key, c); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(c, Math.round(x - (c.width - 1)/2), Math.round(y - (c.height - 1)/2)); g.restore(); }
/* a flame w x h with its base at (cx, by) */
export const FIRE = ['#fffbe0', '#ffe27a', '#ffb03a', '#f0702a', '#b83a22'];
export function flame(g, cx, by, w, h, t, seed, cols = FIRE, a = 1){
  const hw = w/2; g.globalAlpha = a;
  for (let x = Math.floor(cx - hw); x <= cx + hw; x++){ const u = (x + .5 - cx)/hw; if (Math.abs(u) > 1) continue;
    const ch = h*(1 - u*u)*(.55 + .45*vnoise(x*.7, t*7, seed)) + 1, sway = Math.sin(t*5 + x*.3 + seed)*.6;
    for (let y = 0; y < ch; y++){ const f = y/ch + Math.abs(u)*.35, i = f < .22 ? 0 : f < .45 ? 1 : f < .7 ? 2 : f < .9 ? 3 : 4; g.fillStyle = cols[Math.min(cols.length - 1, i)]; g.fillRect(Math.round(x + sway*f), Math.round(by - y), 1, 1); } }
  g.globalAlpha = 1; }
/* particles (cosmetic) */
export class Parts { constructor(max){ this.p = []; this.max = max; }
  spawn(o){ if (this.p.length < this.max) this.p.push(Object.assign({age: 0}, o)); }
  step(dt, fn){ for (const q of this.p){ q.age += dt; q.x += (q.vx || 0)*dt; q.y += (q.vy || 0)*dt; if (fn) fn(q, dt); } this.p = this.p.filter(q => q.age < q.life); } }
/* a compact cloud (the user's reference: flat base, soft scalloped underside); light(x, y, w, h) picks the band */
export function cloudSprite(w, h, seed, cols, light){
  return layer(B => { const r = stream(seed), M = new Mask(w, h), base = h - 3;
    for (let i = 0; i < 6; i++){ const cx = 4 + r()*(w - 8), rr = 3 + r()*(h*.5); M.ell(cx, base - rr*.55, rr*1.25, rr); }
    M.rect(3, base - 3, w - 6, 3); for (let x = 0; x < w; x++) for (let y = base; y < h; y++) M.off(x, y);
    for (let x = 2; x < w - 2; x += 5) M.ell(x + 2, base - .5, 2.4, 1.6);
    paint(B, M, (x, y, d) => { const l = light ? light(x, y, w, h, d) : -(x/w - .4)*.8 - (y/h - .3)*1.6; const n = (vnoise(x*.4, y*.4, seed) - .5)*.5, v = l + n;
      const i = v > .4 ? 0 : v > -.1 ? 1 : v > -.6 ? 2 : 3; return [...hex(cols[i]), d < 1.5 ? .75 : 1]; }); }, w, h); }
/* a strip of mist, tileable sideways */
export function mistStrip(w, h, seed, col, k = 1.9){ return layer(B => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
  const nx = x/w, a = vnoise(Math.cos(nx*6.283)*3 + 10, Math.sin(nx*6.283)*3 + y*.12, seed)*.7 + vnoise(x*.09, y*.2, seed + 3)*.3, edge = Math.sin(Math.PI*y/h);
  const v = Math.max(0, a - .42)*edge*k, q = Math.ceil(v*4)/4; if (q > 0 && q > bayer(x, y)*.25) B.set(x, y, hex(col), Math.min(.85, q)); } }, w, h); }

/* ---- the title: IRONQUILL in Jersey 10 at 34 px (the game's title face, iq-m5-088), kept as runs so it needs no font
   to draw; struck in metal by style with a lit top, a shaded foot, a deep edge and a glow ---- */
const TITLE_RUNS = '0+4 5+12 22+9 34+6 45+4 53+9 65+4 74+4 80+4 85+4 96+4|0+4 5+13 20+13 34+6 45+4 51+13 65+4 74+4 80+4 85+4 96+4|0+4 5+13 20+13 34+6 45+4 51+13 65+4 74+4 80+4 85+4 96+4|0+4 5+13 20+13 34+8 45+4 51+13 65+4 74+4 80+4 85+4 96+4|0+4 5+4 14+4 20+6 27+6 34+8 45+4 51+6 58+6 65+4 74+4 80+4 85+4 96+4|0+4 5+4 14+4 20+4 29+4 34+8 45+4 51+4 60+4 65+4 74+4 80+4 85+4 96+4|0+4 5+4 14+4 20+4 29+4 34+8 45+4 51+4 60+4 65+4 74+4 80+4 85+4 96+4|0+4 5+4 14+4 20+4 29+4 34+10 45+4 51+4 60+4 65+4 74+4 80+4 85+4 96+4|0+4 5+4 14+4 20+4 29+4 34+10 45+4 51+4 60+4 65+4 74+4 80+4 85+4 96+4|0+4 5+12 20+4 29+4 34+4 40+4 45+4 51+4 60+4 65+4 74+4 80+4 85+4 96+4|0+4 5+12 20+4 29+4 34+4 40+4 45+4 51+4 60+4 65+4 74+4 80+4 85+4 96+4|0+4 5+13 20+4 29+4 34+4 40+9 51+4 60+4 65+4 74+4 80+4 85+4 96+4|0+4 5+13 20+5 28+5 34+4 40+9 51+5 59+5 65+6 73+5 80+4 85+4 96+4|0+4 5+4 14+4 20+6 27+6 34+4 42+7 51+6 58+6 65+6 73+5 80+4 85+4 96+4|0+4 5+4 14+4 20+13 34+4 42+7 51+13 65+13 80+4 85+10 96+10|0+4 5+4 14+4 20+13 34+4 42+7 51+13 65+13 80+4 85+10 96+10|0+4 5+4 14+4 21+10 34+4 43+6 52+8 67+10 80+4 85+10 96+10|0+4 5+4 14+4 22+9 34+4 43+6 53+7 67+10 80+4 85+10 96+10|56+8|56+8|58+6|58+6';
export const TITLE = (() => { const rows = TITLE_RUNS.split('|'), P = 4, w = 106 + P*2, h = rows.length + P*2, M = new Mask(w, h);
  rows.forEach((r, y) => { for (const run of r.split(' ')){ if (!run) continue; const [s, n] = run.split('+').map(Number); for (let x = s; x < s + n; x++) M.on(x + P, y + P); } });
  const cols = new Array(w).fill(0); M.each(x => cols[x]++); const letters = []; let inL = false;
  for (let x = 0; x < w; x++){ if (cols[x] && !inL){ letters.push(x); inL = true; } else if (!cols[x]) inL = false; }
  return {mask: M, w, h, letters, near: M.near(), base: P + 18}; })();
export const TSTYLE = {
  forge: {ramp: ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14'], deep: '#2a1606', glow: [255, 150, 60], glowA: .5},
  fire: {ramp: ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14'], deep: '#1a0c08', glow: [255, 120, 40], glowA: .45},
  rune: {ramp: ['#e8fff8', '#b4f6e8', '#6ad8c8', '#3a9a9a', '#1e5a64'], deep: '#06161c', glow: [80, 230, 210], glowA: .55},
  steel: {ramp: ['#ffffff', '#dfe6f0', '#aab6c8', '#7a869c', '#4e586e'], deep: '#141a2a', glow: [170, 200, 255], glowA: .3}};
const HOT = ['#ffffff', '#fffbe0', '#ffe27a', '#ffb03a', '#f0702a'];
/* the title as a buffer at time t (forge: struck white-hot and cooling letter by letter; a shine crosses it) */
export function titleImage(t, style, flick = 1, still = false){
  const S = TSTYLE[style], M = TITLE.mask, W = TITLE.w, H = TITLE.h, B = new Buf(W, H + 2), N = TITLE.near;
  const sweep = still ? -99 : ((t*.22) % 1.6 - .3)*W*1.6, glowA = S.glowA*(style === 'rune' ? .6 + .4*Math.sin(t*2.1) : style === 'fire' ? flick : 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x;
    if (M.m[i]){ const v = (y - 4)/18; let k = v < .18 ? 0 : v < .45 ? 1 : v < .75 ? 2 : 3; if (y > TITLE.base) k = 3; if (!M.at(x, y - 1)) k = Math.max(0, k - 1); if (!M.at(x + 1, y) || !M.at(x, y + 1)) k = Math.min(4, k + 1);
      let c = hex(S.ramp[k]);
      if (style === 'forge' && !still){ let L = 0; for (const lx of TITLE.letters) if (x >= lx) L++; const heat = Math.max(0, Math.min(1, 1 - (t - .25 - L*.11)/1.6));
        if (heat > 0){ const hk = Math.min(4, Math.floor((1 - heat)*5)); c = mix(c, hex(HOT[Math.min(4, Math.max(0, hk + (k > 2 ? 1 : 0)))]), Math.min(1, heat*1.4)); } }
      const s = x - y*.6 - sweep; if (s > 0 && s < 3) c = mix(c, [255, 255, 255], .55);
      B.set(x, y, c); }
    else { const d = N[i]; if (d <= 1.01 && (M.at(x, y - 1) || M.at(x - 1, y) || M.at(x + 1, y) || M.at(x, y + 1) || M.at(x - 1, y - 1))) B.set(x, y, hex(S.deep));
      else if (M.at(x - 1, y - 2) || M.at(x, y - 2)) B.set(x, y, hex(S.deep), .8);
      else if (d < 5){ const q = Math.ceil((1 - d/5)*3)/3; B.set(x, y, S.glow, glowA*q*.75); } } }
  return B; }
