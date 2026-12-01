/* The metric of GROUND-NOSQ (tools/groundsq.cjs, tools/police/groundsq.mjs): over a painted piece of iso ground (RGBA,
   its top-left at screen u0, v0; a cell (c, r)'s top corner at ((c - r)*16, (c + r)*8)), the mean colour jump between
   neighbouring pixels that cross a cell's edge against those that do not. About 1 for ground painted from world
   position; well over it for ground laid cell by cell. ok(c, r): the cells that count (open floor) */
export function cellEdgeRatio(px, w, h, u0, v0, ok = () => true){
  const cell = (x, y) => { const sx = x + u0 + .5, sy = y + v0 + .5, a = sx/16, b = sy/8; return [Math.floor((a + b)/2), Math.floor((b - a)/2)]; };
  let cs = 0, cn = 0, is = 0, inn = 0;
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++){ const i = (y*w + x)*4; if (px[i + 3] < 250) continue; const [c, r] = cell(x, y); if (!ok(c, r)) continue;
    for (const [dx, dy] of [[1, 0], [0, 1]]){ const j = ((y + dy)*w + x + dx)*4; if (px[j + 3] < 250) continue; const [c2, r2] = cell(x + dx, y + dy); if (!ok(c2, r2)) continue;
      const dd = Math.abs(px[i] - px[j]) + Math.abs(px[i + 1] - px[j + 1]) + Math.abs(px[i + 2] - px[j + 2]);
      if (c2 !== c || r2 !== r){ cs += dd; cn++; } else { is += dd; inn++; } } }
  return {ratio: cn && inn ? Math.round(((cs/cn) + 2)/((is/inn) + 2)*100)/100 : 0, n: cn + inn};
}
/* a cell-checker ground, the canary's: each cell its own flat tone */
export function checker(w, h, u0, v0){ const px = new Uint8ClampedArray(w*h*4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const sx = x + u0 + .5, sy = y + v0 + .5, a = sx/16, b = sy/8, c = Math.floor((a + b)/2), r = Math.floor((b - a)/2), t = ((c*7 + r*13) % 5)*12 + 150, i = (y*w + x)*4;
    px[i] = t; px[i + 1] = t + 4; px[i + 2] = t + 8; px[i + 3] = 255; }
  return px; }
