/* Depth for the pixel art (iq-m5-014, the user's pick: look C). Every sprite keeps its pixels and palette; light comes
   from the upper left and is baked once per sprite (and per mirror, so the light stays on the left), cached:
   - figures, monsters and props: a 1-pixel highlight just inside their upper-left edge, a shade just inside their
     lower-right edge (the dark outline itself is kept), and figures a little darker in their lower third;
   - figures and tall props cast a short dithered shadow to the lower right on the ground;
   - walls darken towards their foot in bands; stone floor tiles get a faint bevel;
   - weapons are left as drawn (no extra dark edge); a legendary or ancestral one glows in its own colour instead
     (`weaponGlow`). Cosmetic only. */
import { META, atlas, pageImg } from './draw.js';
import { PixelLru } from './lru.js';
import { SHADE, sunPx, blurA, shadeCanvas, DEPTH_KINDS, depthKind } from './shade.js';

export const DEPTH = {on: true, left: Infinity, skipped: false};      // left: behind a city's arrival cover, the milliseconds of lighting sprites left this frame (the rest drawn plain, skipped set; main.js)
const { WEAPON, FIGURE, CASTS, PROP, WALL, STONE } = DEPTH_KINDS;      // (the classes live in src/gfx/shade.js, pure, so the policing reads the same rule: tools/police/flat216.mjs)

/* a sprite's own pixels, read from its cell of the atlas page when its lit copy is made (iq-m5-407, the long watch's
   memory: each whole page kept as an ImageData held some 60 MB of the heap at its peak); indexed from the cell's corner */
let CELL_CV = null;
function pixels(m){ const im = pageImg(m), [sx, sy, w, h] = m; if (!CELL_CV) CELL_CV = document.createElement('canvas');      // (one small canvas kept, a cell's size)
  if (CELL_CV.width < w) CELL_CV.width = w; if (CELL_CV.height < h) CELL_CV.height = h; const q = CELL_CV.getContext('2d', {willReadFrequently: true});
  q.imageSmoothingEnabled = false; q.clearRect(0, 0, w, h); q.drawImage(im, sx, sy, w, h, 0, 0, w, h); return q.getImageData(0, 0, w, h); }
const kind = depthKind;
/* the lit copies, kept within a pixel budget (about 2.5 million pixels, 10 MB; iq-m5-034), the least recently drawn
   lit again when it is wanted again */
const CACHE = new PixelLru('lit sprites', 2.5e6, o => o ? o.c.width*o.c.height + (o.sh ? o.sh.width*o.sh.height : 0) : 1);
/* the lit copy of sprite n (mirrored when flip), with its cast shadow; null when n is drawn as it is */
export function lit(n, flip){
  const key = flip ? n + '|f' : n; if (CACHE.has(key)) return CACHE.get(key);
  if (DEPTH.left <= 0){ DEPTH.skipped = true; return null; }
  const k = kind(n), m = META[n], t0 = DEPTH.left !== Infinity ? performance.now() : 0; let out = null;
  if (k && m && pageImg(m).complete && pageImg(m).width){ try { out = build(n, m, flip, k); } catch (e) { out = null; } }
  if (t0) DEPTH.left -= performance.now() - t0;
  CACHE.set(key, out); return out;
}
/* only the shadow a sprite throws, for a figure whose art is drawn as it is (458: the townsfolk, the household and the
   great forms stood on the bare ground, their names on none of the lists above) */
export function castOf(n, flip){
  const key = n + (flip ? '|cf' : '|c'); if (CACHE.has(key)) return CACHE.get(key);
  if (DEPTH.left <= 0){ DEPTH.skipped = true; return null; }
  const m = META[n]; if (!m || !pageImg(m).complete || !pageImg(m).width) return null;
  const t0 = DEPTH.left !== Infinity ? performance.now() : 0; let o = null; try { o = build(n, m, flip, 'cast'); } catch (e) { o = null; }
  if (t0) DEPTH.left -= performance.now() - t0;
  CACHE.set(key, o); return o; }
function build(n, m, flip, k){
  const [sx, sy, w, h, ax0, ay] = m, A = pixels(m), ax = flip ? w - 1 - ax0 : ax0;
  const px = new Uint8ClampedArray(w*h*4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const si = (y*A.width + (flip ? w - 1 - x : x))*4, di = (y*w + x)*4; for (let c = 0; c < 4; c++) px[di + c] = A.data[si + c]; }
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y*w + x)*4 + 3] > 40;
  const lum = (x, y) => { const i = (y*w + x)*4; return .3*px[i] + .59*px[i + 1] + .11*px[i + 2]; };
  const dark = (x, y) => lum(x, y) < 42;                           // the outline: kept as it is
  const out = new Uint8ClampedArray(px), tint = (x, y, f) => { const i = (y*w + x)*4; for (let c = 0; c < 3; c++){ const v = out[i + c]; out[i + c] = f > 0 ? v + (255 - v)*f : v*(1 + f); } };
  if ((k === 'fig' || k === 'prop') && !/^f_(fir|lf_)/.test(n)){      // (the firs' light is painted, needle by needle: an edge laid over it was a pale rim, gfx/firart.js)
    const hi = k === 'fig' ? .26 : .2, lo = k === 'fig' ? -.26 : -.22, done = new Set();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ if (!op(x, y)) continue;
      // the first coloured pixel in from an upper or left edge catches the light; in from a lower or right edge, the shade
      if (!op(x, y - 1) || !op(x - 1, y)){ let tx = x, ty = y; if (dark(x, y)){ if (!op(x, y - 1)) ty++; else tx++; } if (op(tx, ty) && !dark(tx, ty) && !done.has(tx + ',' + ty)){ tint(tx, ty, hi); done.add(tx + ',' + ty); } }
      if (!op(x, y + 1) || !op(x + 1, y)){ let tx = x, ty = y; if (dark(x, y)){ if (!op(x, y + 1)) ty--; else tx--; } if (op(tx, ty) && !dark(tx, ty) && !done.has(tx + ',' + ty)){ tint(tx, ty, lo); done.add(tx + ',' + ty); } } }
    if (k === 'fig' && h >= 26) for (let y = Math.floor(h*.64); y < h; y++) for (let x = 0; x < w; x++) if (op(x, y) && !dark(x, y) && !done.has(x + ',' + y)) tint(x, y, -.1);
  }
  if (k === 'wall') for (let y = 0; y < h; y++){ const f = y / h; const b = f < .5 ? 0 : f < .68 ? -.07 : f < .84 ? -.14 : -.22; if (b) for (let x = 0; x < w; x++) if (op(x, y)) tint(x, y, b); }
  if (k === 'stone') for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ if (!op(x, y)) continue; if (!op(x, y - 1) || !op(x - 1, y - 1)) tint(x, y, .1); else if (!op(x, y + 1) || !op(x + 1, y + 1)) tint(x, y, -.12); }
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(out, w, h), 0, 0);
  // the cast shadow: the silhouette laid on the ground to the lower right, soft, and (props) a contact shadow where it
  // stands (src/gfx/shade.js; depth everywhere, 30 Oct)
  let sh = null;
  const casts = k === 'cast' || CASTS.test(n);
  if (SHADE.on && (casts && h >= 14 || k === 'prop' && h >= 6)){ const P = 3, [kx, ky] = sunPx(1), sw = w + Math.ceil(h*kx) + 2*P + 2, shH = ay + Math.ceil(ay*ky) + 2*P + 3, N = sw*shH;
    const sun = new Float32Array(N), ao = new Float32Array(N);
    if (casts && h >= 14) for (let y = 0; y <= Math.min(ay, h - 1); y++) for (let x = 0; x < w; x++){ if (!op(x, y)) continue; const hg = ay - y, X = Math.round(x + hg*kx) + P, Y = ay - 1 + Math.round(hg*ky) + P;
      if (X >= 0 && Y >= 0 && X < sw && Y < shH) sun[Y*sw + X] = 1; }
    if (k === 'prop'){ let x0 = 1e9, x1 = -1; for (let y = Math.max(0, ay - 3); y <= Math.min(h - 1, ay); y++) for (let x = 0; x < w; x++) if (op(x, y)){ if (x < x0) x0 = x; if (x > x1) x1 = x; }
      if (x1 >= 0){ const rx = (x1 - x0 + 1)/2 + 1.5, ry = Math.max(1.6, rx*.42), cx = (x0 + x1 + 1)/2 + P + .8, cy = ay + P - .2;
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++){ if (x < 0 || y < 0 || x >= sw || y >= shH) continue; const dx = (x + .5 - cx)/rx, dy = (y + .5 - cy)/ry, d = dx*dx + dy*dy; if (d < 1) ao[y*sw + x] = Math.max(ao[y*sw + x], 1 - d*.7); } } }
    blurA(sun, sw, shH, 1, 2); blurA(ao, sw, shH, 1, 2);
    sh = shadeCanvas(sun, ao, sw, shH, k === 'prop' ? .47 : .42, .55);
    return {c: k === 'cast' ? {width: 1, height: 1} : c, sh, sp: P, ax, ay}; }
  if (casts && h >= 14){ const sw = w + Math.ceil(h*.5) + 2, shH = ay + Math.ceil(h*.24) + 3, s = document.createElement('canvas'); s.width = sw; s.height = shH;
    const q = s.getContext('2d'), mark = new Set(); q.fillStyle = 'rgba(8,6,14,.42)';
    for (let y = 0; y <= Math.min(ay, h - 1); y++) for (let x = 0; x < w; x++){ if (!op(x, y)) continue; const hg = ay - y, X = Math.round(x + hg*.48) + 1, Y = ay - 1 + Math.round(hg*.22);
      if (((X + Y) & 1) || X >= sw || Y >= shH || mark.has(X*1000 + Y)) continue; mark.add(X*1000 + Y); q.fillRect(X, Y, 1, 1); }
    sh = s; }
  return {c, sh, sp: 0, ax, ay};
}
/* a legendary or ancestral weapon glows along its outline in its rarity's colour, gently pulsing */
const RGL = {leg: '243,154,72', anc: '255,207,90', exa: '240,112,143', epi: '208,138,240', set: '79,208,176'};      /* set: a set piece's sea-green (sim/setdata.js SET_COL, iq-m5-353) */
const GLOW = new PixelLru('weapon glow', 4e5, o => o ? o.width*o.height : 1);
export function weaponGlow(g, n, x, y, flip, s, rar, now){
  const rgb = RGL[rar]; if (!rgb) return; const m = META[n]; if (!m) return; const key = n + (flip ? '|f|' : '|') + rar;
  let o = GLOW.get(key);
  if (o === undefined){ o = null; try { const [sx, sy, w, h] = m, A = pixels(m), c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; const q = c.getContext('2d'); q.fillStyle = `rgb(${rgb})`;
    const op = (x2, y2) => x2 >= 0 && y2 >= 0 && x2 < w && y2 < h && A.data[(y2*A.width + (flip ? w - 1 - x2 : x2))*4 + 3] > 40;
    for (let y2 = -1; y2 <= h; y2++) for (let x2 = -1; x2 <= w; x2++) if (!op(x2, y2) && (op(x2 - 1, y2) || op(x2 + 1, y2) || op(x2, y2 - 1) || op(x2, y2 + 1))) q.fillRect(x2 + 1, y2 + 1, 1, 1);
    o = c; } catch (e) { o = null; } GLOW.set(key, o); }
  if (!o) return; const [, , w, , ax0, ay] = m, ax = flip ? w - 1 - ax0 : ax0; s = s || 1;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (rar === 'epi' ? .35 : rar === 'set' || rar === 'exa' ? .45 : .55) + .25*Math.sin(now*3.2);
  g.drawImage(o, Math.round(x - ax*s) - s, Math.round(y - ay*s) - s, o.width*s, o.height*s); g.restore();
}
