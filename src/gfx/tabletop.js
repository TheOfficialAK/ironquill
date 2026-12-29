import { FIRS, FIR_W, firName, paintFir } from './firart.js';
import { LEAF_SHEET, cropped, leafName, paintLeaf } from './leafart.js';
/* Tables and desks at a person's belt (iq-m5-195, agreed 1 Nov): a table's or a desk's top stands .37 to .45 of a
   person (src/world/rules.js TABLE_TOP; a 25 px person: 9 to 11 px), never at the chest. The 3D tables are built so
   (view/propart.js longtable, clothtable); the atlas's table sprites are lowered here when the atlas loads, by taking
   rows out of their legs (the board, what lies on it and the feet kept as drawn, the legs shorter), so every view that
   draws them (towns, the Guild Quarter, dungeons) and every cache built from the atlas sees the lower table. No sim
   state reads it.
   The top is measured as the policing measures it (tools/police/tables191.mjs): from the front leg's foot (the
   lowest opaque row) up the leg to the board's underside (the first row where the run through the leg is wider than a
   leg), and a board of TABLE_BOARD px on that. */
export const TABLE_BOARD = 2;
/* how many rows each sprite's legs lose: the agreed band's middle (.40 of a person, 10 px) */
export const TABLE_LOWER = {f_table: 1, f_desk: 1, f_maptable: 2};

/* the top of a table sprite in px over its foot, from RGBA pixels (w x h, row-major): {foot, under, top} or null */
export function tableTop(px, w, h){
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y*w + x)*4 + 3] > 200;
  let foot = -1; for (let y = h - 1; y >= 0 && foot < 0; y--) for (let x = 0; x < w; x++) if (op(x, y)){ foot = y; break; }
  if (foot < 0) return null;
  const cols = []; for (let x = 0; x < w; x++) if (op(x, foot)) cols.push(x); const cx = cols[cols.length >> 1];
  let y = foot;
  for (;;){ if (!op(cx, y - 1)) break; let l = cx, r = cx; while (op(l - 1, y - 1)) l--; while (op(r + 1, y - 1)) r++; if (r - l + 1 > 5) break; y--; }
  const under = y - 1; return {foot, under, cx, leg: foot - under, top: foot - under + TABLE_BOARD};
}

/* the sprite's pixels with n rows taken out of its legs (from two rows under the board), the board moved down by n;
   returns a new array the same size, the freed rows at the top left clear */
export function lowerRows(px, w, h, n){
  const T = tableTop(px, w, h); if (!T || n <= 0 || T.leg - 2 < n + 1) return px;
  const out = new Uint8ClampedArray(px.length), cut0 = T.under + 2, cut1 = cut0 + n;      // rows [cut0, cut1) go
  for (let y = 0; y < h; y++){ let src;
    if (y >= cut1) src = y; else if (y - n >= 0) src = y - n; else continue;
    if (y < cut1 && src >= cut0) continue;
    out.set(px.subarray(src*w*4, (src + 1)*w*4), y*w*4); }
  return out;
}

/* the painted sheet (iq-m5-418): the lowered tables, and below them (c.spare) room for the looks of view/namelook.js, on a
   small canvas of its own, each named in META as page 2 (gfx/draw.js pageImg). The first page stays the image it was loaded
   as: a copy of it on a canvas held some 33 MB more, and a phone may drop what a canvas holds (view/heal.js), which an
   image is read again for. null when there is no canvas */
const SNOWED = ['f_log', 'f_stump'];
export const LOOK_ROWS = 914;      // (400 rows of it the trees')
export function paintedSheet(img, META){
  if (typeof document === 'undefined') return null;
  try { const c = document.createElement('canvas'); c.width = 1024; c.height = LOOK_ROWS; c.spare = 0; const q = c.getContext('2d', {willReadFrequently: false}); let x = 0;      /* (drawlint: once, as the atlas loads) */
    for (const [n, k] of Object.entries(TABLE_LOWER)){ const m = META[n]; if (!m || m[6]) continue; const [sx, sy, w, h] = m; q.drawImage(img, sx, sy, w, h, x, 0, w, h);
      const D = q.getImageData(x, 0, w, h), L = lowerRows(D.data, w, h, k); if (L !== D.data){ D.data.set(L); q.putImageData(D, x, 0); }
      META[n] = [x, 0, w, h, m[4], m[5], 2]; x += w + 1; c.spare = Math.max(c.spare, h + 1); }
    for (const k of ['sring', 'bring']){ const m = META[k + '_epi']; if (m && !m[6]){ const [sx, sy, w, h] = m; q.drawImage(img, sx, sy, w, h, x, 0, w, h); const D = q.getImageData(x, 0, w, h), d = D.data, R = [[82, 28, 52], [168, 58, 94], [240, 112, 143], [255, 214, 222]];      /* an exalted piece's rings, small and large: the epic ones in rose (453) */
      for (let i = 0; i < d.length; i += 4) if (d[i + 3]){ const l = (d[i]*.3 + d[i + 1]*.59 + d[i + 2]*.11)/255, C = R[Math.min(3, Math.floor(l*4.6))]; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; }
      q.putImageData(D, x, 0); META[k + '_exa'] = [x, 0, w, h, m[4], m[5], 2]; x += w + 1; c.spare = Math.max(c.spare, h + 1); } }
    /* a fallen log and a stump with the snow lying along their tops, ragged, and a little at the foot (view/treesway.js) */
    for (const n of SNOWED){ const m = META[n]; if (!m || m[6]) continue; const [sx, sy, w, h] = m; q.drawImage(img, sx, sy, w, h, x, 0, w, h); const D = q.getImageData(x, 0, w, h), d = D.data, W = [[246, 250, 253], [221, 232, 242], [188, 205, 224]];
      for (let i = 0; i < w; i++){ let t = 0, b = h - 1; while (t < h && d[(t*w + i)*4 + 3] < 200) t++; if (t === h) continue; while (d[(b*w + i)*4 + 3] < 200) b--;
        const r = (i*7 + (i >> 1)*5) % 6, deep = Math.min(3 + (r > 1) + (r > 3), (b - t) >> 1), lay = (y, C) => { const o = (y*w + i)*4; d[o] = C[0]; d[o + 1] = C[1]; d[o + 2] = C[2]; };
        for (let k = 0; k <= deep; k++) lay(t + k, W[k === 0 ? 1 : k < deep - 1 ? 0 : k < deep ? 1 : 2]); if (r % 2) lay(b, W[1]); if (r === 3) lay(b - 1, W[2]); }
      q.putImageData(D, x, 0); META[n + '_sn'] = [x, 0, w, h, m[4], m[5], 2]; x += w + 1; c.spare = Math.max(c.spare, h + 1); }
    /* the firs, spruces and pines (gfx/firart.js), bare and under snow */
    for (let s = 0, x = 0, y = c.spare; s < 2; s++) for (let k = 0; k < FIRS.length; k++, x += FIR_W + 1){ const F = paintFir(k, !!s), P = cropped(F.px, F.w, F.h, F.ax, F.ay), D = q.createImageData(P.w, P.h); D.data.set(P.px); q.putImageData(D, x, y); META[firName(k, !!s)] = [x, y, P.w, P.h, P.ax, P.ay, 2]; c.spare = Math.max(c.spare, y + P.h + 1); }
    /* and every other tree (gfx/leafart.js), row under row */
    { let x = 0, y = c.spare; for (const [n, kind, looks, s] of LEAF_SHEET) for (let k = 0; k < looks; k++){ const P = paintLeaf(kind, k, !!s); if (x + P.w > c.width){ x = 0; y = c.spare; } const D = q.createImageData(P.w, P.h); D.data.set(P.px); q.putImageData(D, x, y); META[leafName(n, k, !!s)] = [x, y, P.w, P.h, P.ax, P.ay, 2]; x += P.w + 1; c.spare = Math.max(c.spare, y + P.h + 1); } }
    c.complete = true;      /* (read as a loaded page by all that light or read a sprite: gfx/depth.js, view/gearart.js) */
    return c; } catch (e){ return null; }
}
