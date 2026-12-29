/* Rock that is rock (iq-m5-116; the audit, 3 Nov: the Long Hunt's valley "walled in dressed stone", the deep seam's gallery
   "in brick"). A scene's cliffs and a gallery's rock face are drawn as natural rock, not courses of masonry: each cell a
   crag of fractured plates (a Voronoi field in the face's own plane, the cracks between the plates a step darker, each
   plate a tone of its own), its top ragged and higher or lower than its neighbours', lit from the upper left like every
   wall (the south-west face lit, the south-east face in shade, the top brightest), with a coloured outline. Its look by
   the country: grey rock under snow lying on the tops and caught on the ledges (the Frostspine), basalt in columns with
   ash in the joints (the Cinder Reach), moss on the tops and in the cracks (the woods and the fen), plain weathered rock,
   and the dark rough rock of the deep (no sky). Painted once per look, variant and height into a cached canvas; view only.
   (x, y) is where world.js puts a wall sprite's anchor: the top vertex of the cell's block (the cell's diamond top, WALL up) */
const RAMP = {
  plain: ['#aaa08f', '#8a8173', '#6b6359', '#4d4740', '#35312d'],
  snow:  ['#a6acb3', '#868b93', '#666a72', '#4a4d55', '#33353b'],
  ash:   ['#6c645e', '#544d49', '#3f3a38', '#2d2a29', '#1f1c1c'],
  moss:  ['#a29b88', '#837d6c', '#656053', '#48443b', '#322f29'],
  sea:   ['#8f9ea0', '#6d7d83', '#4f5e68', '#36434e', '#232c37'],      // (a sea cave's wet blue-grey, its foot weeded by the tide: view/sightview.js)
  chalk: ['#f7f4e8', '#e2dccb', '#c2bba9', '#9a9488', '#6d6963'],      // (the White Downs' cuts: turf on the lip, flint in its beds)
  deep:  ['#6f6359', '#554b44', '#3f3732', '#2c2622', '#1d1916'],
  barrow: ['#9c8c74', '#7d6e5a', '#605344', '#443a30', '#2f2821']};      // (a barrow's dry-stone and earth: turf on its top, iq-m5-116)
const SNOW = ['#f4f7fa', '#dfe6ee', '#bcc8d6'], MOSS = ['#87a050', '#66803a', '#48612a'], ASH = ['#8a8480', '#6e6966'], FLINT = ['#7d7f88', '#4c4e5a'];
const hh = (a, b, c) => { let h = (a*374761393 + b*668265263 + c*2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
const CACHE = new Map();
export const CLIFF_LOOKS = Object.keys(RAMP);
const edgeOf = look => look === 'sea' ? 5 : 0;
const TURFY = look => look === 'moss' || look === 'barrow', DOWN = ['#86b04c', '#6a9a3e', '#548236', '#3f662c'];
export const CLIFF_TOP = 10;      // the canvas reaches this far above the block's top for the crags

/* one crag: look, v (variant), tall (a full wall, else the low stub along the explored edge), WALL (the wall's height) */
export function cliffArt(look, v, tall, WALL){
  const key = look + ':' + v + ':' + (tall ? 1 : 0) + ':' + WALL; let c = CACHE.get(key); if (c) return c;
  const R = RAMP[look] || RAMP.plain, Hh = tall ? WALL : 8, T = CLIFF_TOP, E = edgeOf(look), W = 32, H = T + 16 + Hh + 2, CW = W + 2*E;
  c = typeof document !== 'undefined' ? document.createElement('canvas') : null; if (!c) return null; c.width = CW; c.height = H;
  const g = c.getContext('2d'), img = g.createImageData(CW, H), px = img.data, sd = (look.length*97 + v*131 + (tall ? 7 : 0)) | 0;
  // the crag's top: each column lifted by a slow wave and a jag (tall walls rise unevenly; a low stub only a little)
  const lift = []; for (let x = 0; x < W; x++){ const w = Math.sin(x*.31 + v*1.7) + .6*Math.sin(x*.77 + v*2.9 + 1) + (hh(x >> 2, v, sd) - .5)*.9;
    lift[x] = look === 'chalk' ? Math.round(2 + .7*Math.sin((x < 16 ? x : 31 - x)*.4) + (hh(x >> 1, v, sd) < .3 ? 1 : 0)) : tall ? Math.max(0, Math.min(T, Math.round(4 + w*2.6))) : Math.max(0, Math.round(1 + w*.8)); }
  // the plates: points scattered on each face (face-local u, depth k), nearest and second nearest give the cracks
  const pts = []; for (let i = 0; i < 26; i++) pts.push([hh(i, v, sd + 1)*34 - 1, hh(i, v, sd + 2)*(Hh + 26) - 14, hh(i, v, sd + 3)]);
  const plate = (u, k) => { let a = 1e9, b = 1e9, id = 0; for (let i = 0; i < pts.length; i++){ const dx = (pts[i][0] - u)*(look === 'ash' ? 2.4 : 1), dy = (pts[i][1] - k)*(look === 'ash' ? .45 : .9), d = dx*dx + dy*dy; if (d < a){ b = a; a = d; id = i; } else if (d < b) b = d; }
    return {id, edge: Math.sqrt(b) - Math.sqrt(a), t: pts[id][2]}; };
  const set = (x, y, hex, a = 255) => { x += E; if (x < 0 || y < 0 || x >= CW || y >= H) return; const o = (y*CW + x)*4, n = parseInt(hex.slice(1), 16); px[o] = n >> 16; px[o + 1] = (n >> 8) & 255; px[o + 2] = n & 255; px[o + 3] = a; };
  const solid = new Uint8Array(CW*H), at = (x, y) => x >= -E && y >= 0 && x < W + E && y < H && solid[y*CW + x + E];
  for (let xx = -E; xx < W + E; xx++){
    const x = Math.max(0, Math.min(W - 1, xx)), past = xx < 0 ? -xx : xx >= W ? xx - W + 1 : 0;      // (past the cell's own side: a sea cave's rock bulges there row by row, so no crag ends in a straight cut)
    const L = lift[x], left = x < 16, eTop = T + (left ? 8 + x/2 : 16 - (x - 16)/2), dTop = T + 8 - (8 - Math.abs(x - 15.5)/2);      // the face's top edge; the diamond's far edge
    const top0 = Math.round(dTop - L), face0 = Math.round(eTop - L), foot = Math.round(eTop + Hh);
    for (let y = top0; y <= foot && y < H; y++){ if (y < 0 || (past && past > 2.4 + 1.7*Math.sin(y*.37 + v*1.3 + (left ? 0 : 2)) + (hh(y >> 1, v, sd + (left ? 4 : 5)) - .5)*2.6)) continue; solid[y*CW + xx + E] = 1;
      let col;
      if (y < face0){ // the top: brightest, in plates seen from above
        const P = plate(x*.9, (y - top0)*1.8 - 6), i = P.edge < .9 ? 2 : P.t < .35 ? 0 : 1; col = R[i];
        if (look === 'chalk') col = DOWN[hh(x, y, sd) < .16 ? 0 : hh(x >> 1, y >> 1, sd + 6) < .3 ? 2 : 1];
        else if (look === 'snow') col = P.edge < .6 && hh(x, y, sd) < .3 ? SNOW[2] : (y - top0) < 1 ? SNOW[0] : SNOW[P.t < .5 ? 0 : 1];
        else if (TURFY(look) && (P.t + hh(x >> 1, y >> 1, sd)*.3) > .55) col = MOSS[P.edge < .9 ? 2 : P.t > .8 ? 0 : 1];
        else if (look === 'ash' && P.t > .62) col = ASH[P.edge < .9 ? 1 : 0];
      } else { // a face: the south-west face lit, the south-east in shade; the plates a tone each, their cracks darker
        const k = y - face0, u = left ? xx : 31 - xx + 40, P = plate(u*.55 + (left ? 0 : 17), k), base = left ? 1 : 2, shade = Math.min(4, base + (P.t < .3 ? -1 : P.t > .78 ? 1 : 0) + (k > Hh - 4 ? 1 : 0));
        col = R[Math.max(0, shade)];
        if (P.edge < 1.05) col = R[Math.min(4, shade + 1 + (P.edge < .5 ? 1 : 0))];                       // a crack between plates
        else if (P.edge < 1.7 && left && hh(x, P.id, sd) < .5) col = R[Math.max(0, shade - 1)];          // the lit lip above a crack
        if (look === 'snow' && (k < 2 + (hh(x, 1, sd) < .4 ? 1 : 0) || (P.edge < 1.6 && P.edge > 1.05 && hh(P.id, x >> 2, sd) < .35 && k < Hh - 6))) col = left ? SNOW[1] : SNOW[2];      // snow on the lip and caught on the ledges
        if (TURFY(look) && P.edge < 1.4 && hh(P.id, 3, sd) < .45 && k > 3) col = MOSS[left ? 1 : 2];
        if (TURFY(look) && k < 2 && hh(x >> 1, 5, sd) < .55) col = MOSS[left ? 0 : 1];
        if (look === 'ash' && P.edge < .7) col = R[4];
        if (look === 'chalk'){ // cut chalk: broad blocks, fluted by the rain, flint lying along it in level beds, turf hanging over the lip and scree at its foot
          const w = left ? xx : 31 - xx, bk = Math.floor(k/13), jt = (w*7 + 3) % 16 === (bk*5) % 16, f = Math.sin(w*.785 + bk*2.1)*.5 + Math.sin(k*.483 + bk)*.35 + (hh(w >> 1, k >> 2, sd) - .5)*.9; let t = (left ? .55 : 1.75) + f*.62 + (k > Hh - 9 ? .5 : 0);
          if ((k + 5) % 13 === 0 && hh(w >> 1, bk, sd + 2) < .8) t += .9; if (jt && k % 13 > 2) t += .7; col = R[Math.max(0, Math.min(3, Math.round(t)))];
          if (k > 6 && (k + (hh(w >> 1, bk, sd + 3) < .4 ? 1 : 0)) % 13 < 2 && hh(w >> 1, bk, sd + 4) < .5) col = (k % 13) < 1 ? FLINT[0] : FLINT[1];
          const hang = 2 + Math.floor(3.4*hh(w >> 1, v, sd + 8)); if (k < hang) col = DOWN[left ? (k ? 1 : 0) : (k ? 3 : 2)]; else if (k === hang) col = R[left ? 2 : 3];
          if (k > Hh - 6 && hh(w >> 1, k >> 1, sd + 9) < .3 + (k - Hh + 6)*.09) col = R[left ? 0 : 1]; }
        if (look === 'sea' && k > Hh - 15 + 3*Math.sin(x*.4 + v)){ const w = hh(x >> 1, k >> 1, sd); if (w < .3) col = MOSS[k > Hh - 7 ? 2 : left ? 1 : 2]; else if (k > Hh - 8) col = R[Math.min(4, shade + 1)]; }
        if (k >= Hh - 1) col = R[look === 'chalk' ? 3 : 4]; }
      set(xx, y, col); } }
  // the outline, coloured: the darkest rock (the snow's own blue-grey where it lies at the edge)
  const out = []; for (let y = 0; y < H; y++) for (let x = -E; x < W + E; x++){ if (at(x, y)) continue; const n = at;
    if ((n(x + 1, y) || n(x - 1, y) || n(x, y + 1) || n(x, y - 1)) && (look !== 'chalk' || y > T + 20 + Hh/2)) out.push([x, y, n(x, y + 1) && look === 'snow' ? SNOW[2] : R[4]]); }
  for (const [x, y, col] of out) if (y < H - 1 || x > 0) set(x, y, col, n2a(col));
  g.putImageData(img, 0, 0); CACHE.set(key, c); return c;
  function n2a(){ return 255; }
}
/* draw one crag with its block's top vertex at (x, y) (as spr(g, 'iw_n', x, y) puts a wall sprite) */
export function drawCliff(g, look, v, x, y, tall, WALL){ const c = cliffArt(look, v & 7, tall, WALL); if (c) g.drawImage(c, Math.round(x - 16 - edgeOf(look)), Math.round(y - CLIFF_TOP)); }
