/* Rock that is rock (iq-m5-116; redrawn row 11 of the look over: strangers saw "stacked cut boxes, battlements"). A scene's
   cliffs, a gallery's face and a cave's hollow are one lie of land, not blocks: every wall cell carries its piece of a
   height worked out from its place in the world, so the crest wanders from cell to cell with no join, the face climbs in
   steps and ledges that come and go, and it runs down to nothing where the rock ends. Then it is seen along the eye's own
   line and lit from the upper left like every wall, each fractured plate a tone of its own, the cracks between them darker.
   By country: snow on all that faces up, caught on the ledges, drifted at the foot, icicles here and there (the
   Frostspine); basalt in columns with ash on the ledges (the Cinder Reach); moss on the tops and in the cracks (the woods
   and the fen); plain weathered rock; the dark rock of the deep (no sky). Painted once a cell into a kept canvas; view
   only. (x, y) is where world.js puts a wall sprite's anchor: the top vertex of the cell's block (the cell's diamond top,
   its height up). Under the open sky a mass stands two and three cells deep (massOf), its crest broken into peaks and gaps,
   and its foot runs out over the ground in drifts and fallen stones */
const RAMP = {
  plain: ['#aaa08f', '#8a8173', '#6b6359', '#4d4740', '#35312d'],
  snow:  ['#a6acb3', '#868b93', '#666a72', '#4a4d55', '#33353b'],
  ash:   ['#6c645e', '#544d49', '#3f3a38', '#2d2a29', '#1f1c1c'],
  moss:  ['#a29b88', '#837d6c', '#656053', '#48443b', '#322f29'],
  sea:   ['#8f9ea0', '#6d7d83', '#4f5e68', '#36434e', '#232c37'],      // (a sea cave's wet blue-grey, its foot weeded by the tide: view/sightview.js)
  deep:  ['#6f6359', '#554b44', '#3f3732', '#2c2622', '#1d1916'],
  barrow: ['#9c8c74', '#7d6e5a', '#605344', '#443a30', '#2f2821']};      // (a barrow's dry-stone and earth: turf on its top, iq-m5-116)
const SNOW = ['#f4f7fa', '#dfe6ee', '#bcc8d6'], MOSS = ['#87a050', '#66803a', '#48612a'], ASH = ['#8a8480', '#6e6966'];
const hh = (a, b, c) => { let h = (a*374761393 + b*668265263 + c*2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
const mix = (a, b, t) => a + (b - a)*t, sm = t => t*t*(3 - 2*t), cl = t => t < 0 ? 0 : t > 1 ? 1 : t;
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j); return mix(mix(hh(i, j, s), hh(i + 1, j, s), u), mix(hh(i, j + 1, s), hh(i + 1, j + 1, s), u), v); };
/* (the plates' scattered points, the same 64 by 64 over and over: read, never worked out again) */
const TABLES = new Map(), table = s => { let A = TABLES.get(s); if (!A){ A = new Float32Array(4096); for (let k = 0; k < 4096; k++) A[k] = hh(k & 63, k >> 6, s); TABLES.set(s, A); } return A; };
const CACHE = new Map(), KEEP = 900, ICE = ['#eaf6fd', '#b4d4ea'];
export const CLIFF_LOOKS = Object.keys(RAMP);
export const CLIFF_TOP = 12, CRAG = 26;      // the canvas reaches this far above the block's top for the crags (CRAG: a mass under the open sky)
const OUT = 1.1;      /* how far its fallen stones and its drifts lie out over the next cell */
const AROUND = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

/* the rock of cell (c, r): look, H its height (a full wall's, or the low stub along the explored edge), nb its eight
   neighbours' heights (AROUND: 0 floor, null rock nobody sees), open under the sky (the land behind falls away) */
export function cliffArt(look, c, r, H, nb, open){
  const key = look + ':' + c + ':' + r + ':' + H + ':' + nb.join() + (open ? 'o' : ''); let cv = CACHE.get(key); if (cv) return cv;
  cv = typeof document !== 'undefined' ? document.createElement('canvas') : null; if (!cv) return null;
  const R = RAMP[look] || RAMP.plain, tall = H > 20, foot = tall && open && look !== 'sea', T = foot ? CRAG : CLIFF_TOP, W = 32, N = 24, M = foot ? Math.round(N*(1 + OUT)) : N, Ch = T + 16 + H + 2 + (foot ? Math.ceil(OUT*8) : 0), sky = look === 'snow' || look === 'moss' || look === 'barrow' || look === 'ash'; cv.width = W; cv.height = Ch;
  // the lie of it: how far in from each lower neighbour, climbed in two or three steps with ledges between
  /* the low edge, its back to the eye: bedrock broken into blocks, each its own height and tilt, clefts between, standing
     high here and nearly gone there; it ends in a broken face a little way in from the cell, never along it */
  const blocks = (x, y) => { const A = table(61), B = table(62), C = table(63), u = x*2.1 + y*.5, v = y*2.1 - x*.5, I = Math.floor(u), J = Math.floor(v); let a = 9, b = 9, n = 0, ox = 0, oy = 0; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++){ const m = (j & 63) << 6 | i & 63, dx = i + A[m] - u, dy = j + B[m] - v, d = dx*dx + dy*dy; if (d < a){ b = a; a = d; n = m; ox = dx; oy = dy; } else if (d < b) b = d; }
    const lie = Math.max(open ? .3 : 0, sm(cl((vn(x*.7, y*.7, 64) - .18)/.5))), e = Math.sqrt(b) - Math.sqrt(a); return 2 + lie*(4 + 8.5*C[n]) + (ox*(A[n] - .5) + oy*(B[n] - .5))*5 - (e < .1 ? 2.2*(1 - e*10) : 0); };
  /* what has come down at the foot: snow or earth banked up in tongues, stones of every size lying in it, thick here and
     none there, so the rock never ends along a cell (d: how far out from the face) */
  const apron = (x, y, d) => { const far = .3 + 1.05*sm(cl((vn(x*.75, y*.75, 71) - .25)/.5)), k = 1 - d/Math.max(.05, far); if (k <= 0) return 0; const A = table(72), B = table(73), C = table(74); let z = (look === 'snow' ? 7 : 4)*k*k*(.45 + .9*vn(x*2.7, y*2.7, 75)) - .6;
    for (const [f, hi, s] of [[2.3, 11, 0], [5.1, 5, 900]]){ const u = x*f, v = y*f, I = Math.floor(u), J = Math.floor(v); for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++){ const m = (((j & 63) << 6 | i & 63) + s) & 4095; if (C[m] > .12 + .36*k) continue; const dx = u - i - A[m], dy = v - j - B[m], q = Math.abs(dx*.9 + dy*.4) + Math.abs(dy*.9 - dx*.5), r = .3 + C[m]*.5; if (q < r) z = Math.max(z, hi*(.5 + A[m]*.6)*Math.min(1, (1 - q/r)*2.1 + (dx - dy)*.3)); } }
    return z; };
  const Z = new Float32Array((M + 1)*(M + 1)), zAt = (u, v) => { const x = c + u, y = r + v, lump = vn(x*3.1, y*3.1, 7), crag = vn(x*5, y*5, 9), top = foot ? H*(.38 + .74*vn(x*.42, y*.42, 3) + .22*Math.abs(2*vn(x*.9 + y*.3, y*.9, 23) - 1) + .24*lump) + (crag - .5)*4 : tall ? H*(.7 + .42*vn(x*.8, y*.8, 3) + .24*lump) + (crag - .5)*3 : blocks(x, y); let z = top;
    if (u > 1 || v > 1){ if (u > 1 && nb[4] || v > 1 && nb[6] || u > 1 && v > 1 && nb[7]) return 0; let d = Math.hypot(Math.max(0, u - 1), Math.max(0, v - 1)); if (nb[2]) d = Math.min(d, Math.hypot(Math.max(0, 1 - u), v)); if (nb[6]) d = Math.min(d, Math.max(0, 1 - v)); if (nb[4]) d = Math.min(d, Math.max(0, 1 - u)); return Math.max(0, apron(x, y, d)); }
    for (let k = 0; k < 8; k++){ const h0 = nb[k]; if (h0 === H) continue; const [a, b] = AROUND[k], back = h0 === null; if (back && !open) continue;
      const du = a < 0 ? u : a > 0 ? 1 - u : 0, dv = b < 0 ? v : b > 0 ? 1 - v : 0, d0 = Math.hypot(du, dv), d = Math.max(0, d0 - .17*vn(x*2.3, y*2.3, 19)*(h0 ? 0 : 1)) + (crag - .5)*.14*Math.min(1, d0*6);
      if (back && tall && a <= 0 && b <= 0){ z = Math.min(z, top*Math.sqrt(cl(d/(.3 + .25*vn(x*1.7, y*1.7, 5))))); continue; }
      if (h0 > H) continue;
      if (!tall){ z = Math.min(z, back ? top*sm(cl((d0 - .05 - (open ? .6 : .28)*vn(x*2.1, y*2.1, 19))/.1)) : top*cl((d0 - (open ? .42*sm(vn(x*1.2, y*1.2, 17)) : .16*vn(x*1.9, y*1.9, 17)))/.24)); continue; }      /* (broken off short behind, snow and earth banked up against it on the field's side) */
      const w = .5 + .3*vn(x*1.3, y*1.3, 11), e1 = .3 + .25*vn(x*1.1, y*1.1, 13), t = cl(d/w), L = vn(x*1.9, y*1.9, 15);      /* (w: how far back the crest stands; e1: how high the first ledge; L: no ledge here, or a broad one) */
      const f = t < .16 ? e1*t/.16 : t < .16 + L*.3 ? e1 + .05*(t - .16) : Math.min(1, e1 + (1 - e1)*((t - .16 - L*.3)/Math.max(.14, .5 - L*.3)));
      z = Math.min(z, h0 + (top - h0)*f); }
    return Math.max(0, z, foot && z < 14 ? apron(x, y, 0) : 0); };
  let hi = 0; for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) hi = Math.max(hi, Z[j*(M + 1) + i] = zAt(i/N, j/N));
  const zg = (i, j) => Z[(j < 0 ? 0 : j > M ? M : j)*(M + 1) + (i < 0 ? 0 : i > M ? M : i)];
  // the plates: points a cell of (w, h) px on the face, the nearest gives its tone, the second nearest how near its edge is
  const plate = (u, k, w, h, sd, sx = 1, sy = 1) => { const A = table(sd), B = table(sd + 1), C = table(sd + 2), I = Math.floor(u/w), J = Math.floor(k/h); let a = 1e9, b = 1e9, t = 0; for (let j = J - 1; j <= J + 1; j++) for (let i = I - 1; i <= I + 1; i++){ const n = (j & 63) << 6 | i & 63, dx = (i + A[n])*w - u, dy = (j + B[n])*h - k, d = dx*dx*sx + dy*dy*sy; if (d < a){ b = a; a = d; t = C[n]; } else if (d < b) b = d; } return [Math.sqrt(b) - Math.sqrt(a), t]; };
  const col = look === 'ash';      /* (basalt breaks in columns) */
  const thin = tall || !open ? .7 : 1.3;      /* (thinner than this it is the ground) */
  const g = cv.getContext('2d'), img = g.createImageData(W, Ch), px = img.data, kind = new Uint8Array(W*Ch), sil = new Uint8Array(W);      /* (kind: 1 rock, 2 what lies on it; sil: the column's top stands against what is behind) */
  const set = (x, y, hex) => { const o = (y*W + x)*4, n = parseInt(hex.slice(1), 16); px[o] = n >> 16; px[o + 1] = (n >> 8) & 255; px[o + 2] = n & 255; px[o + 3] = 255; };
  for (let X = 0; X < W; X++){ const q = (X - 15.5)/16, aq = Math.abs(q), wx = (c - r)*16 + X; let first = true;
    for (let y = 0; y < Ch; y++){ const sy = y + .5 - T; let hit = -1, z = 0;
      for (let s = Math.min(foot ? 2 + OUT - aq : 2 - aq, (hi - H + sy)/8); s >= aq; s -= 1/16){ z = s*8 + H - sy; if (z < thin) break; if (z <= zg(Math.round((s + q)/2*N), Math.round((s - q)/2*N))){ hit = s; break; } }
      if (hit < 0) continue;
      const i = Math.round((hit + q)/2*N), j = Math.round((hit - q)/2*N);
      if (first){ first = false; const b = nb[q < 0 ? 3 : 1]; sil[X] = hit > aq + .09 || b === 0 || b === null || b < H ? 1 : 0; }
      const gx = (zg(i + 2, j) - zg(i - 2, j))/(4/N*19.6), gy = (zg(i, j + 2) - zg(i, j - 2))/(4/N*19.6), l = Math.hypot(gx, gy, 1), nx = -gx/l, ny = -gy/l, nz = 1/l;
      const u = wx + (nx > ny ? 400 : 0), k = nz > .75 ? y*1.6 + (c + r)*13 : z + 200, [edge, t] = col ? plate(u, k, 5, 30, 21, 1, .07) : plate(u + k*.35, k - u*.25, 8, 11, 21), [deep] = plate(u - k*.2, k, 21, 27, 31), F = .7 + .3*ny + .1*nx + .32*nz; let li = F > 1.02 ? 0 : F > .92 ? 1 : F > .78 ? 2 : F > .62 ? 3 : 4; if (nz < .75) li = Math.max(1, li);
      li = Math.min(4, Math.max(0, li + (t < .3 ? -1 : t > .74 ? 1 : 0) + (z < 4 && !sky ? 1 : 0))); let col1 = R[li], on = 1;
      if (deep < .8) col1 = R[Math.min(4, li + 2)]; else if (edge < .9 && (col || t > .5)) col1 = R[Math.min(4, li + 1)];      // a cleft; a plate's broken edge
      const wob = vn(wx*.13, z*.2, 41);
      if (look === 'snow'){ if (tall ? foot && (z < 12 || i > N || j > N) ? nz > .74 + .14*wob : nz > .5 + .16*wob || !foot && z < 20*(vn(wx*.06, 3, 43) - .38) : nz > .6 + .22*wob){ col1 = SNOW[F > .99 ? 0 : F > .86 ? 1 : 2]; on = 2; } }
      else if (look === 'ash'){ if (nz > .8 && t > .35){ col1 = ASH[F > .97 ? 0 : 1]; on = 2; } }
      else if (look === 'moss' || look === 'barrow'){ if (nz > .62 + .2*wob || (edge < 1.4 && t < .4 && z > 3)){ col1 = MOSS[nz < .6 ? 2 : F > .99 ? 0 : 1]; on = 2; } }
      else if (look === 'plain' && open && nz > .86 && t > .45){ col1 = MOSS[F > .99 ? 1 : 2]; on = 2; }
      else if (look === 'sea' && z < 15 + 3*Math.sin(wx*.4)){ const w = hh(wx >> 1, y >> 1, 45); if (w < .3) col1 = MOSS[z < 7 ? 2 : ny > nx ? 1 : 2]; else if (z < 8) col1 = R[Math.min(4, li + 1)]; }
      set(X, y, col1); kind[y*W + X] = on; } }
  // snow lying thick along the crest, hanging over in tongues
  if (look === 'snow' && tall) for (let X = 0; X < W; X++){ if (!sil[X]) continue; const wx = (c - r)*16 + X, n = 1 + Math.floor(vn(wx*.11, 5, 47)*7 + hh(wx >> 1, 6, 47)*1.5); for (let y = 0; y < Ch; y++) if (kind[y*W + X]){ for (let k = 0; k < n && y + k < Ch; k++) if (kind[(y + k)*W + X] === 1){ set(X, y + k, SNOW[k < 2 ? 0 : k < n - 1 ? 1 : 2]); kind[(y + k)*W + X] = 2; } break; } }
  // icicles under a snowy lip, here and there
  if (look === 'snow' && tall) for (let X = 0; X < W; X++){ const wx = (c - r)*16 + X; if (vn(wx*.11, r + c, 51) < .55 || hh(wx, 1, 52) > .5) continue; for (let y = 1; y < Ch - 14; y++) if (kind[y*W + X] === 1 && kind[(y - 1)*W + X] === 2){ const n = 2 + Math.floor(hh(wx, 2, 53)*5); for (let k = 0; k < n && kind[(y + k)*W + X] === 1; k++) set(X, y + k, ICE[k > n - 2 ? 1 : 0]); break; } }
  // the outline where the rock stands against what is behind it, coloured: the darkest rock, the snow's blue-grey
  const line = []; for (let y = 0; y < Ch; y++) for (let X = 0; X < W; X++){ if (kind[y*W + X]) continue; const d = y + 1 < Ch && sil[X] ? kind[(y + 1)*W + X] : 0, a = X > 0 && sil[X - 1] ? kind[y*W + X - 1] : 0, b = X + 1 < W && sil[X + 1] ? kind[y*W + X + 1] : 0, k = d || a || b; if (k) line.push([X, y, k === 2 && look === 'snow' ? '#93a3b8' : R[4]]); }
  for (const [X, y, col] of line) set(X, y, col);
  g.putImageData(img, 0, 0); if (CACHE.size >= KEEP) CACHE.delete(CACHE.keys().next().value); CACHE.set(key, cv); return cv;
}
/* draw the rock of cell (c, r) with its block's top vertex at (x, y) (as spr(g, 'iw_n', x, y) puts a wall sprite); hAt(c, r): a cell's height (0 floor, null nobody sees it) */
export function drawCliff(g, look, c, r, x, y, H, hAt, open){ const T = open && H > 20 && look !== 'sea' ? CRAG : CLIFF_TOP; const a = cliffArt(look, c, r, H, AROUND.map(([dx, dy]) => hAt(c + dx, r + dy)), open); if (a) g.drawImage(a, Math.round(x - 16), Math.round(y - T)); }
/* the rock behind a face under the open sky, a cell or two further back than the face itself: 1 where it stands tall, 2 low, worked out
   once for a map (d.tiles, FLOOR its floor), never where there is ground close behind for it to hide */
const MASS = new WeakMap();
export function massOf(d, FLOOR){ let m = MASS.get(d); if (m) return m; m = new Uint8Array(d.W*d.H); MASS.set(d, m); const fl = (c, r) => c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === FLOOR;
  for (let r = 0; r < d.H; r++) for (let c = 0; c < d.W; c++){ if (fl(c, r)) continue; let front = 9, back = 9; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (fl(c + a, r + b)){ const q = Math.max(Math.abs(a), Math.abs(b)); if (a >= 0 && b >= 0) front = Math.min(front, q); else back = Math.min(back, q); }
    if (back <= 1 + Math.round(.1 + 2.3*vn(c*.31, r*.31, 83)) && front > 2) m[r*d.W + c] = 2;      /* (the back of a mass seen from behind: low broken rock, wider here and narrower there) */
    if (front <= 1 + Math.round(.5 + 2.6*vn(c*.33, r*.33, 81)) && back > 2) m[r*d.W + c] = 1; } return m; }
