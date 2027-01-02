/* The chasms as real holes (iq-m5-059; the user, 31 Oct: "the depth pits look weird designed"). Drawn in the World
   Builder's language (.claude/skills/pixel-world-design): one light from the upper left, hue-shifted ramps, banded light,
   never pure black, depth from structure.
   A chasm (every cell of a sprawl's chasm, its bridge's cells included: the hole runs on under the bridge) is baked once
   per shape into a canvas by casting each pixel's line of sight down into the hole: an iso eye looking through a floor
   point (c, r) sees, d pixels below it, the point (c - d/16, r - d/16), so the ray walks back until it leaves the hole
   and meets the inner face of a far side (the two back walls; the near sides show only their lip). The faces are the
   floor's stone in courses for the first few feet (a built dungeon) over raw rock (caves, mines and dens are rock all the
   way, a mine shored with timbers), their courses lit on the face toward the light (the north face in half light, the
   west face in shade), darkening in bands with depth to a cool haze, never a hard black block. The lip is irregular
   (smooth noise and chipped notches, never ruler-straight), a worn edge catching the light at the back and the near lip's
   underside in shadow; cracks run out from it into the floor and loose stones lie at the rim; roots hang into dens and
   barrows, rime lies on the lip in frost, and a flooded dungeon's chasm holds dark water a way down.
   Each frame adds only what moves: motes drifting in the dark (behind the walls where a wall is nearer), drips running
   down the faces in wet weather, glints on the water; then the bridge over it (planks, rope, a log or a stone span) with
   its posts anchored on the lip, sagging deck and ropes, gaps you see the depths through and its shadow down the inner
   wall; a fallen bridge leaves its posts and ropes hanging into the dark. Reads the run, never changes it. */
const TW = 16, TH = 8;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RAMP = {
  dressed: ['#7c7784', '#64606f', '#4f4b5a', '#3b3846', '#2a2733'].map(hex),      // the dungeon's dressed stone in the hole's shade (darker than the floor above it, or it reads as a rise)
  lip: ['#aca6b4', '#8d8898'].map(hex),
  rock: ['#7a6c62', '#62564f', '#4c423f', '#383134', '#272226'].map(hex),        // raw rock, a warmer brown-grey
  wood: ['#9c6a40', '#7a5030', '#563620', '#3a2416'].map(hex),
  root: ['#6a4c34', '#4a3426', '#33241c'].map(hex)
};
const DEEP = hex('#08070d'), HAZE = hex('#1b1f2e'), RIME = hex('#dce6f2'), WATER = ['#2c4866', '#1d334c', '#142438', '#0d1828'].map(hex);
const FADE = [.8, .7, .6, .5, .41, .33, .26, .2, .15, .11, .08, .055, .035, .02, .01];      // light left, every 2 px of depth: banded, not a smooth gradient
const SHADOW = 'rgba(20,16,34,';
const ROCKY = {mine: 1, cave: 1, den: 1, dig: .5, gate: .5};
/* seeded smooth noise */
const hash = (a, b, s) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
function vnoise(x, y, s){ const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; }
const mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k];

/* the cells of a chasm (its band and its bridge, standing or fallen) */
const cellsOf = ch => ch.band.concat(ch.bridge);
const BAKES = new WeakMap();
/* the look by the site: built stone over rock, or rock; roots; a mine's shoring; weather in the dark */
export function pitLook(where, weather){ const k = where && where.kind, t = where && where.terrain, wx = weather && (weather.k === 'rain' ? 'drip' : weather.k === 'snow' ? 'frost' : weather.k);
  return {hot: !!where && where.set === 'works', rock: ROCKY[k] || 0, roots: k === 'den' || k === 'barrow' || k === 'cave' || t === 'wood' || t === 'fen', mine: k === 'mine', frost: wx === 'frost', flood: wx === 'flood', wet: wx === 'drip' || wx === 'flood', seed: 0}; }

/* bake a chasm: returns {cv, x0, y0, zb, kind, W, H} where (x0, y0) is the canvas's top left in iso pixels from cell (0, 0) */
const MELTED = (c, r, s) => { const n = Math.abs(vnoise(c*1.3 + r*.5, r*1.3, s + 21) - .5)*2 + (vnoise(c*5, r*5, s + 22) - .5)*.3; return n < .13 ? [255, 236, 150] : n < .3 ? [255, 158, 50] : n < .46 ? [214, 78, 28] : vnoise(c*3.1, r*3.1, s + 23) > .55 ? [104, 36, 24] : [70, 26, 24]; };      // slag far down: a dark skin, cracked, and what shines through it
function bake(d, ch, look){
  const W = d.W, cells = cellsOf(ch), set = new Set(cells);
  const hole = (c, r) => c >= 0 && r >= 0 && c < W && r < d.H && set.has(r*W + c);
  let cmin = 1e9, cmax = -1, rmin = 1e9, rmax = -1; for (const i of cells){ const c = i % W, r = (i/W) | 0; cmin = Math.min(cmin, c); cmax = Math.max(cmax, c); rmin = Math.min(rmin, r); rmax = Math.max(rmax, r); }
  const seed = (cells[0]*31 + cells.length*7 + (d.W*13)) | 0;
  const PAD = 10, x0 = (cmin - rmax - 1)*TW - PAD, x1 = (cmax + 1 - rmin)*TW + PAD, y0 = (cmin + rmin)*TH - PAD, y1 = (cmax + rmax + 2)*TH + PAD + 4;
  const w = x1 - x0, h = y1 - y0;
  /* how far inside the hole a floor point lies, against an irregular lip: smooth noise and a chipped stone here and there */
  const jit = (c, r) => .04 + .16*vnoise(c*2.2, r*2.2, seed) + .13*hash(Math.floor(c*3.4), Math.floor(r*3.4), seed + 2) + (vnoise(c*9 + 9, r*9, seed + 1) > .64 ? .2 : 0);      // a slow wander, edge stones set back unevenly, chipped notches
  const GW = cmax - cmin + 3, GH = rmax - rmin + 3, grid = new Uint8Array(GW*GH);      // the hole as a small grid with a ring of floor round it
  for (const i of cells) grid[((i/W | 0) - rmin + 1)*GW + (i % W) - cmin + 1] = 1;
  const hg = (c, r) => { c -= cmin - 1; r -= rmin - 1; return c >= 0 && r >= 0 && c < GW && r < GH && grid[r*GW + c] === 1; };
  let EF = 0;      // the side the last edge() found nearest: 1 west, 2 north, 3 east, 4 south
  const edge = (c, r) => { const ci = Math.floor(c), ri = Math.floor(r); if (!hg(ci, ri)) return -1; const fx = c - ci, fy = r - ri; let m = 9, f = 0;
    if (fx < m && !hg(ci - 1, ri)){ m = fx; f = 1; } if (fy < m && !hg(ci, ri - 1)){ m = fy; f = 2; }
    if (1 - fx < m && !hg(ci + 1, ri)){ m = 1 - fx; f = 3; } if (1 - fy < m && !hg(ci, ri + 1)){ m = 1 - fy; f = 4; }
    if (m > .45){ let q;
      if (fx < m && fy < m && !hg(ci - 1, ri - 1) && (q = Math.hypot(fx, fy)) < m){ m = q; f = fx < fy ? 1 : 2; }
      if (1 - fx < m && fy < m && !hg(ci + 1, ri - 1) && (q = Math.hypot(1 - fx, fy)) < m){ m = q; f = 2; }
      if (fx < m && 1 - fy < m && !hg(ci - 1, ri + 1) && (q = Math.hypot(fx, 1 - fy)) < m){ m = q; f = 1; }
      if (1 - fx < m && 1 - fy < m && !hg(ci + 1, ri + 1) && (q = Math.hypot(1 - fx, 1 - fy)) < m){ m = q; f = 3; } }
    else { let q;      // the corners only matter where they come nearer than a side
      if (!hg(ci - 1, ri - 1) && (q = Math.hypot(fx, fy)) < m){ m = q; f = fx < fy ? 1 : 2; }
      if (!hg(ci + 1, ri - 1) && (q = Math.hypot(1 - fx, fy)) < m){ m = q; f = 2; }
      if (!hg(ci - 1, ri + 1) && (q = Math.hypot(fx, 1 - fy)) < m){ m = q; f = 1; }
      if (!hg(ci + 1, ri + 1) && (q = Math.hypot(1 - fx, 1 - fy)) < m){ m = q; f = 3; } }
    EF = f; return m; };
  const inside = (c, r) => { const m = edge(c, r); return m > .44 || (m > 0 && m > jit(c, r)); };      // (jit never passes .43)
  const px = new Uint8ClampedArray(w*h*4), zb = new Float32Array(w*h).fill(-1), kind = new Uint8Array(w*h);      // kind: 0 floor, 1 a face, 2 the dark (or water)
  const RW = look.rock >= 1 ? 0 : look.rock ? 7 : 13;      // how deep the built courses go before the rock (px)
  const zW = look.flood ? 21 : 1e9, STEP0 = 1/14, STEP = 1/224, TMAX = 2.4;      // past 38 px down nothing is left of the light
  function put(k, col, a){ px[k*4] = col[0]; px[k*4 + 1] = col[1]; px[k*4 + 2] = col[2]; px[k*4 + 3] = a == null ? 255 : a; }
  const floorPt = (X, Y) => [(X/TW + Y/TH)/2, (Y/TH - X/TW)/2];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
    const X = x + x0 + .5, Y = y + y0 + .5, [c, r] = floorPt(X, Y); if (!inside(c, r)) continue; const k = y*w + x;
    let t = STEP0, face = 0; for (; t < TMAX; t += STEP0){ if (!inside(c - t, r - t) || 16*t >= zW) break; }      // a coarse walk down the line of sight, then halved to the pixel
    if (t < TMAX && 16*t < zW){ let lo = t - STEP0, hi = t; for (let q = 0; q < 4; q++){ const mid = (lo + hi)/2; if (inside(c - mid, r - mid)) lo = mid; else hi = mid; } t = hi; }
    const z = 16*t;
    if (z >= zW){ zb[k] = zW; kind[k] = 2;      // the water far down: dark, a little ripple in it
      const n = vnoise(c*5, r*9, seed + 5); put(k, WATER[n > .66 ? 1 : n > .3 ? 2 : 3]); continue; }
    if (t >= TMAX){ zb[k] = 99; kind[k] = 2; put(k, look.hot ? MELTED(c, r, seed) : mix(DEEP, HAZE, .3)); continue; }
    edge(c - t + STEP, r - t + STEP); face = EF; const west = face === 1 || face === 3;      // which back wall the eye meets
    const s = (west ? r - t : c - t)*TW, R0 = z < RW ? RAMP.dressed : RAMP.rock;
    let i = west ? 2 : 1, col;
    if (look.mine && z >= 1.2 && z < 5){ col = RAMP.wood[Math.min(3, (z < 2.2 ? 1 : z < 4 ? 2 : 3) + (west ? 1 : 0))]; if (((s % 13) + 13) % 13 < 1) col = RAMP.wood[3]; }      // a mine's timber header along the lip, its joints
    else if (z < RW){ const course = Math.floor(z/4), off = course % 2 ? 4.5 : 0, bl = Math.floor((s + off)/9), bz = z - course*4, bs = ((s + off) % 9 + 9) % 9;
      if (bz < 1 || bs < 1) i += 2; else { if (bz < 2 && !west) i -= 1; if (hash(bl, course, seed) < .3) i += 1; }
      col = R0[Math.max(0, Math.min(4, i))]; }
    else { const n = vnoise(s/7, z/2.4, seed + 3), n2 = vnoise(s/3, z/1.2, seed + 4); i += n > .62 ? -1 : n < .3 ? 1 : 0; if (n2 > .8) i += 2; else if (n2 < .12) i -= 1;      // facets and cracks
      const L = z + 4*vnoise(s/11, 2, seed + 7), bz = L - Math.floor(L/6)*6; if (bz < 1) i -= 1; else if (bz < 2) i += 1;      // ledges: a lit edge over the shadow it throws
      col = R0[Math.max(0, Math.min(4, i))]; }
    if (z < 1.2){ col = [22, 18, 28]; if (look.frost && hash(Math.floor(s), 1, seed) < .35) col = mix(RIME, col, .6); }      // the crevice under the lip's edge (the edge's own light is on the floor above it)
    else if (look.frost && z < 4 && hash(Math.floor(s), Math.floor(z), seed) < .2) col = mix(col, RIME, .4);
    if (look.roots){ const seg = Math.floor(s/8), rx = seg*8 + 2 + hash(seg, 3, seed)*4, len = 6 + hash(seg, 4, seed)*16, wig = Math.sin(z*.45 + seg)*1.1;
      if (hash(seg, 5, seed) < .4 && z < len && Math.abs(s - rx - wig) < .75) col = RAMP.root[s < rx + wig ? 0 : z > len - 3 ? 2 : 1]; }
    if (look.wet && z > 2 && Math.abs(((s*1.7) % 23) - 11) < .5 && hash(Math.floor(s/23), 7, seed) < .5) col = mix(col, [150, 170, 196], .35);      // a wet streak down the face
    const f = FADE[Math.min(FADE.length - 1, Math.floor(z/2))]; let o = mix(DEEP, col, f);
    if (look.hot && z > 5) o = mix(o, z > 20 ? [255, 168, 70] : [214, 84, 34], Math.min(.85, (z - 5)/24)*(.5 + .5*vnoise(c*2.4, r*2.4 + z/9, seed + 6)));      // (over the works: what runs at the bottom lights its walls from under)
    else if (z > 10) o = mix(o, HAZE, Math.min(.5, (z - 10)/30)*(.55 + .45*vnoise(c*3, r*3 + z/12, seed + 6)));      // a cool haze deep down
    if (look.flood && z > zW - 1.2) o = mix(o, hex('#5a7c9e'), .45);      // the waterline
    zb[k] = z; kind[k] = 1; put(k, o); }
  // the lips: the worn edge at the back (floor just above a wall), the near lip's shadowed underside (the hole just above floor)
  const isH = (x, y) => x >= 0 && y >= 0 && x < w && y < h && kind[y*w + x] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const k = y*w + x;
    if (kind[k]){ if (!isH(x, y + 1)) put(k, [14, 11, 19]); else if (!isH(x, y + 2)) put(k, mix([14, 11, 19], [px[k*4], px[k*4 + 1], px[k*4 + 2]], .45)); continue; }
    if (isH(x, y + 1) && kind[(y + 1)*w + x] === 1){ const hh = hash(Math.floor((x + x0)/5), 9, seed); put(k, look.frost && hh < .6 ? RIME : RAMP.lip[hh < .55 ? 0 : 1], hh < .15 ? 50 : 120); }
    else if (isH(x - 1, y) || isH(x + 1, y)) put(k, RAMP.lip[1], 70); }
  // the floor round the rim: cracks running out from the lip, loose stones and grit
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const toPx = (c, r) => [Math.round((c - r)*TW - x0), Math.round((c + r)*TH - y0)];
  const dot = (c, r, col, a) => { const [x, y] = toPx(c, r); if (x < 0 || y < 0 || x >= w || y >= h || kind[y*w + x]) return; put(y*w + x, col, a); };
  let n = 0;
  for (const i of cells){ const c = i % W, r = (i/W) | 0;
    for (const [dc, dr] of [[-1, 0], [0, -1], [1, 0], [0, 1]]){ if (hole(c + dc, r + dr)) continue; n++;
      const along = (u, v) => dc ? [c + (dc > 0 ? 1 : 0) + dc*v, r + u] : [c + u, r + (dr > 0 ? 1 : 0) + dr*v];      // u along the edge, v out across the floor
      if (hash(n, 11, seed) < .55){ let u = .15 + .7*hash(n, 12, seed), v = 0; const len = .18 + .3*hash(n, 13, seed);      // a crack: a dark line with a lit lip beside it
        for (; v < len; v += .025){ u += (vnoise(v*9, n, seed + 8) - .5)*.06; const [a, b] = along(u, v + .02); dot(a, b, [38, 34, 44], 200); const [a2, b2] = along(u + .03, v + .02); dot(a2, b2, RAMP.lip[0], 70); } }
      for (let q = 0; q < 3; q++){ if (hash(n, 20 + q, seed) > .6) continue; const [a, b] = along(.1 + .8*hash(n, 30 + q, seed), .06 + .22*hash(n, 40 + q, seed)), big = hash(n, 50 + q, seed) < .35, R5 = look.rock >= 1 ? RAMP.rock : [RAMP.lip[0], RAMP.lip[1], RAMP.dressed[0], RAMP.dressed[2]];
        const [x, y] = toPx(a, b); if (x < 2 || y < 2 || x >= w - 3 || y >= h - 3) continue;
        const pebble = big ? [[0, 0, 1], [1, 0, 0], [-1, 1, 2], [0, 1, 2], [1, 1, 2], [2, 1, 3]] : [[0, 0, 1], [1, 0, 2]];      // lit top, shaded foot
        if (pebble.some(([dx, dy]) => kind[(y + dy)*w + x + dx])) continue;
        for (const [dx, dy, ti] of pebble) put((y + dy)*w + x + dx, R5[ti]); const sh = (y + (big ? 2 : 1))*w + x + 1; if (!kind[sh]) put(sh, [20, 16, 34], 110); } } }
  cv.getContext('2d').putImageData(new ImageData(px, w, h), 0, 0);
  // the hole's own outline (its cells' diamonds) for clipping what hangs in it
  return {cv, x0, y0, w, h, zb, kind, seed, inside, hole};
}

/* the chasm, drawn flat on the floor: S(c, r) gives a cell's top corner on screen */
export function drawChasm(g, d, ch, S, now, look){
  let m = BAKES.get(d); if (!m){ m = new Map(); BAKES.set(d, m); }
  const key = cellsOf(ch).join(',') + (look.rock + '' + look.roots + look.mine + look.frost + look.flood + look.wet);
  let B = m.get(ch); if (!B || B.key !== key){ const t0 = performance.now(); B = bake(d, ch, look); B.key = key; m.set(ch, B); const P = globalThis.__IQ_PIT; if (P){ P.n++; P.ms += performance.now() - t0; P.px += B.w*B.h; } }      /* tools: the bakes' time (set globalThis.__IQ_PIT = {n: 0, ms: 0, px: 0}) */
  const [ox, oy] = S(0, 0), X = Math.round(ox + B.x0), Y = Math.round(oy + B.y0);
  g.drawImage(B.cv, X, Y);
  // motes adrift in the dark: seen only where no face stands nearer than they are
  const cells = cellsOf(ch), N = Math.min(8, 2 + (cells.length >> 1));
  for (let k = 0; k < N; k++){ const per = 7 + hash(k, 1, B.seed)*5, ph = ((now/per + hash(k, 2, B.seed)) % 1), cell = cells[Math.floor(hash(k, 3, B.seed)*cells.length)], c = cell % d.W + hash(k, 4, B.seed), r = ((cell/d.W) | 0) + hash(k, 5, B.seed);
    const z = 30 - ph*22 + Math.sin(now*.7 + k)*1.5, sx = (c - r)*TW - B.x0 + Math.sin(now*.4 + k*2)*2, sy = (c + r)*TH - B.y0 + z, xi = Math.round(sx), yi = Math.round(sy);
    if (xi < 0 || yi < 0 || xi >= B.w || yi >= B.h) continue; const pz = B.zb[yi*B.w + xi]; if (B.kind[yi*B.w + xi] === 0 || pz < z) continue;
    const a = Math.sin(ph*Math.PI)*.45; g.fillStyle = `rgba(178,192,224,${a.toFixed(2)})`; g.fillRect(X + xi, Y + yi, 1, 1); }
  // drips running down the back faces, and their glint on the water, in wet weather
  if (look.wet) for (let k = 0; k < 4; k++){ const per = 2.2 + hash(k, 6, B.seed)*1.6, ph = (now/per + hash(k, 7, B.seed)) % 1, cell = cells[Math.floor(hash(k, 8, B.seed)*cells.length)], c = cell % d.W + hash(k, 9, B.seed)*.8 + .1, r = (cell/d.W) | 0;
    if (B.hole(c | 0, r - 1)) continue; const z = ph*ph*26, xi = Math.round((c - r)*TW - B.x0), yi = Math.round((c + r)*TH - B.y0 + z);
    if (xi < 0 || yi < 0 || xi >= B.w || yi >= B.h || !B.kind[yi*B.w + xi]) continue; g.fillStyle = `rgba(190,214,240,${(.7*(1 - ph)).toFixed(2)})`; g.fillRect(X + xi, Y + yi, 1, 2); }
  if (look.flood) for (let k = 0; k < 3; k++){ const ph = (now*.3 + k*.37) % 1, cell = cells[Math.floor(hash(k, 10, B.seed)*cells.length)], c = cell % d.W + .5, r = ((cell/d.W) | 0) + .5;
    const xi = Math.round((c - r)*TW - B.x0 + (ph - .5)*6), yi = Math.round((c + r)*TH - B.y0 + 21); if (xi < 0 || yi < 0 || xi >= B.w || yi >= B.h || B.kind[yi*B.w + xi] !== 2) continue;
    g.fillStyle = `rgba(160,196,230,${(.5*Math.sin(ph*Math.PI)).toFixed(2)})`; g.fillRect(X + xi - 1, Y + yi, 3, 1); }
}

/* a great hall's bridge (d.vast): a long way of flags on arches, its piers going down until the dark has them; the near
   side's arches and piers are seen, each step lower a step darker */
function greatSpan(poly, line, at, A0, A1, mL, mR, seed){
  const ST = ['#a7a6b6', '#83829a', '#66657e', '#4a4962', '#333249', '#222135', '#151524'], L = A1 - A0, N = Math.max(2, Math.round(L/6)), pw = .62;
  for (let k = 0; k <= N; k++){ const a = A0 + L*k/N; if (k === 0 || k === N) continue;      // the piers, broader at the head, in five steps down
    for (let j = 5; j >= 0; j--){ const w = pw*(1.12 - .05*j), z0 = 12 + j*17, z1 = z0 + 18; poly([at(a - w, mR, z0), at(a + w, mR, z0), at(a + w, mR, z1), at(a - w, mR, z1)], ST[Math.min(6, 2 + (j > 0 ? j : 0))] + (j > 3 ? (j > 4 ? '66' : 'b0') : ''));
      poly([at(a + w, mR, z0), at(a + w, mR - .7, z0), at(a + w, mR - .7, z1), at(a + w, mR, z1)], ST[Math.min(6, 4 + j)] + (j > 3 ? '66' : '')); if (j < 4) line([at(a - w, mR, z0 + 9), at(a + w, mR, z0 + 9)], ST[Math.min(6, 4 + j)], 1); } }
  for (let k = 0; k < N; k++){ const a0 = A0 + L*k/N, s = L/N, low = [], face = [at(a0, mR, 0), at(a0 + s, mR, 0)];      // an arch from pier to pier: its face, its ring of stones, the dark under it
    for (let j = 12; j >= 0; j--){ const t = j/12; low.push(at(a0 + s*t, mR, 11 + 20*Math.pow(Math.abs(2*t - 1), 2.4))); }
    poly(face.concat(low), ST[2]); line(low, ST[4], 2); line(low.map(([x, y]) => [x, y - 3]), ST[1], 1);
    for (let j = 1; j < 12; j++){ const p = low[12 - j]; if (hash(j, k, seed) < .8) line([p, [p[0], p[1] - 4]], ST[4], 1); }
    line([at(a0, mR, 6), at(a0 + s, mR, 6)], ST[3], 1); }
  const nA = Math.round(L/1.5), nM = 3; poly([at(A0 - .1, mL, 0), at(A1 + .1, mL, 0), at(A1 + .1, mR, 0), at(A0 - .1, mR, 0)], ST[2]);      // the way: big worn flags, no two of one tone, a chip gone here and there
  for (let m = 0; m < nM; m++) for (let k = -1; k < nA; k++){ const w = (mR - mL)/nM, st = L/nA, o = m % 2 ? st/2 : 0, a = Math.max(A0 - .1, A0 + k*st + o), b = Math.min(A1 + .1, A0 + (k + 1)*st + o); if (b - a < .1) continue;
    const h = hash(k, m, seed), y0 = mL + m*w, g = .04; poly([at(a + g, y0 + g, 0), at(b - g, y0 + g, 0), at(b - g, y0 + w - g, 0), at(a + g, y0 + w - g, 0)], ST[h < .3 ? 0 : h < .75 ? 1 : 2]); line([at(a + g, y0 + g, 0), at(b - g, y0 + g, 0)], ST[0], 1);
    if (h > .8) line([at(a + .3, y0 + g, 0), at(a + .5, y0 + w*.5, 0), at(a + .42, y0 + w - g, 0)], ST[4], 1); }
  for (const m of [mL, mR]) for (let k = 0; k < nA; k++){ if (hash(k, m === mL ? 5 : 6, seed) < .16) continue; const st = L/nA, a = A0 + k*st + .06, b = A0 + (k + 1)*st - .06;      // the kerb, block by block, some long fallen
    poly([at(a, m, 0), at(b, m, 0), at(b, m, -4), at(a, m, -4)], ST[m === mL ? 2 : 1]); poly([at(a, m, -4), at(b, m, -4), at(b, m - .16, -4), at(a, m - .16, -4)], ST[0]); }
}
/* the bridge over a chasm. part 'far': the shadow, the deck and the far rail (on the floor, under everyone); part 'near':
   the near posts and rail (in the depth order, before whoever stands beyond it). variant: planks | rope | log | stone;
   unsafe: some planks gone (the puzzle not yet crossed); fallen: only the posts and what hangs from them */
export function drawBridgeSpan(g, d, ch, S, part, variant, unsafe, fallen, now){
  const W = d.W, cs = ch.bridge.map(i => i % W), rs = ch.bridge.map(i => (i/W) | 0), c0 = Math.min(...cs), c1 = Math.max(...cs) + 1, r0 = Math.min(...rs), r1 = Math.max(...rs) + 1;
  const alongC = ch.across, A0 = alongC ? c0 : r0, A1 = alongC ? c1 : r1, M0 = alongC ? r0 : c0, M1 = alongC ? r1 : c1;
  const stone = variant === 'stone', log = variant === 'log', rope = variant === 'rope', sagK = stone ? 0 : log ? 1 : rope ? 4.5 : 3;
  const mL = M0 + (log ? .55 : .28), mR = M1 - (log ? .55 : .28);
  const at = (a, m, z) => { const [x, y] = alongC ? S(a, m) : S(m, a); return [x, y + (z || 0)]; };
  const sag = t => sagK*Math.sin(Math.PI*Math.max(0, Math.min(1, t)));
  const seed = ch.bridge[0] | 0, line = (pts, col, wdt) => { g.strokeStyle = col; g.lineWidth = wdt || 1; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(Math.round(x) + .5, Math.round(y) + .5) : g.moveTo(Math.round(x) + .5, Math.round(y) + .5)); g.stroke(); };
  const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(Math.round(x), Math.round(y)) : g.moveTo(Math.round(x), Math.round(y))); g.closePath(); g.fill(); };
  const clipHole = () => { g.save(); g.beginPath(); for (const i of cellsOf(ch)){ const [x, y] = S(i % W, (i/W) | 0); g.moveTo(x, y); g.lineTo(x + TW, y + TH); g.lineTo(x, y + 2*TH); g.lineTo(x - TW, y + TH); g.closePath(); } g.clip(); };
  const WD = ['#a87448', '#8a5a34', '#664024', '#462a18'], WO = '#2c1a12', ROPE = ['#d0b88e', '#a88c64', '#6e5a40'], ST = ['#a9a2b6', '#7f788e', '#59526c', '#3a344c'];
  const posts = side => { const m = side ? mR + .06 : mL - .06, out = []; for (const a of [A0 - .16, A1 + .16]) out.push(at(a, m, 0)); return out; };
  const PH = rope ? 13 : 11;
  const post = ([x, y]) => { x = Math.round(x); y = Math.round(y); g.fillStyle = SHADOW + '.4)'; g.beginPath(); g.ellipse(x + 1, y + 1, 3, 1.5, 0, 0, 7); g.fill();
    g.fillStyle = WO; g.fillRect(x - 2, y - PH - 1, 4, PH + 1); g.fillStyle = WD[1]; g.fillRect(x - 1, y - PH, 1, PH); g.fillStyle = WD[2]; g.fillRect(x, y - PH, 1, PH); g.fillStyle = WD[0]; g.fillRect(x - 1, y - PH, 2, 1);
    if (rope){ g.fillStyle = ROPE[1]; g.fillRect(x - 2, y - PH + 3, 4, 1); g.fillRect(x - 2, y - 4, 4, 1); } };
  const rail = (side, hang) => { const m = side ? mR + .06 : mL - .06, pts = [];
    for (let k = 0; k <= 16; k++){ const t = k/16, a = A0 - .16 + (A1 - A0 + .32)*t; pts.push(at(a, m, -PH + 2 + sag(t)*1.25 + (hang ? 0 : 0))); }
    if (rope){ line(pts, ROPE[2], 1); line(pts.map(([x, y]) => [x, y - 1]), ROPE[0], 1);
      for (let k = 2; k < 16; k += 2){ const t = k/16, a = A0 + (A1 - A0)*t, [x1, y1] = at(a, m, -PH + 2 + sag(t)*1.25), [x2, y2] = at(a, side ? mR : mL, sag(t)); line([[x1, y1], [x2, y2]], ROPE[2], 1); } }
    else { line(pts, WO, 2); line(pts.map(([x, y]) => [x, y - 1]), WD[0], 1); } };
  if (fallen){      // the bridge gone: its posts still on the lip, ropes and a few planks hanging down the inner wall
    if (stone || log) return;
    if (part === 'near'){ for (const p of posts(1)) post(p); return; }
    for (const p of posts(0)) post(p);
    clipHole(); for (const [a, side] of [[A0, 0], [A0, 1], [A1, 0], [A1, 1]]){ const m = side ? mR : mL, sw = Math.sin(now*.9 + a + m)*1.2, dir = a === A0 ? 1 : -1, [x, y] = at(a + dir*.04, m, 0);
      line([[x, y], [x + sw*.5, y + 12], [x + sw, y + 26]], ROPE[2], 1);
      for (let k = 0; k < 3; k++){ if (hash(k, a + side, seed) < .3) continue; const yy = y + 6 + k*7, xx = x + sw*(.3 + k*.3); poly([[xx - 1, yy], [xx + (side ? -7 : 7), yy + (side ? -2 : 2)], [xx + (side ? -7 : 7), yy + (side ? 0 : 4)], [xx - 1, yy + 2]], WD[2 + (k % 2)]); } }
    g.restore(); return; }
  if (part === 'near'){ if (!stone && !log){ for (const p of posts(1)) post(p); rail(1); } return; }
  // its shadow cast down the inner wall and into the dark, along the light (down and to the lower right)
  clipHole(); for (const [dz, a] of [[12, .26], [17, .18], [23, .1]]){ const q = []; for (let k = 0; k <= 8; k++){ const t = k/8; q.push(at(A0 + (A1 - A0)*t + .25, mL + .2, sag(t) + dz)); }
    for (let k = 8; k >= 0; k--){ const t = k/8; q.push(at(A0 + (A1 - A0)*t + .25, mR + .2, sag(t) + dz)); } poly(q, SHADOW + a + ')'); } g.restore();
  if (d.vast){ greatSpan(poly, line, at, A0, A1, M0 + .1, M1 - .1, seed); return; }
  if (stone){      // a thin stone span: its slab, the thickness of its near face, a crack or two; kerbs along its sides
    const top = [at(A0 - .1, mL, 0), at(A1 + .1, mL, 0), at(A1 + .1, mR, 0), at(A0 - .1, mR, 0)], face = [at(A0, mR, 0), at(A1, mR, 0), at(A1, mR, 5), at((A0 + A1)/2, mR, 7), at(A0, mR, 5)];
    poly(face, ST[2]); poly(top, ST[1]); for (let k = 1; k < 6; k++){ const a = A0 + (A1 - A0)*k/6; line([at(a, mL, 0), at(a, mR, 0)], ST[2], 1); }
    line([at(A0 - .1, mL, -1), at(A1 + .1, mL, -1)], ST[0], 1); line([at(A0 + (A1 - A0)*.45, mL + .2, 0), at(A0 + (A1 - A0)*.52, mL + .6, 0), at(A0 + (A1 - A0)*.48, mR - .1, 0)], ST[3], 1);
    for (const m of [mL, mR]){ const k = [at(A0 - .1, m, 0), at(A1 + .1, m, 0), at(A1 + .1, m, -3), at(A0 - .1, m, -3)]; poly(k, m === mL ? ST[1] : ST[2]); line([at(A0 - .1, m, -3), at(A1 + .1, m, -3)], ST[0], 1); }
    return; }
  // the stringers under the deck (seen through the gaps), the sills where it rests on the lip
  if (!log) for (const m of [mL + .08, mR - .08]){ const q = []; for (let k = 0; k <= 12; k++){ const t = k/12; q.push(at(A0 - .1 + (A1 - A0 + .2)*t, m, sag(t) + 2)); } line(q, rope ? ROPE[2] : WD[3], rope ? 1 : 2); }
  for (const a of [A0 - .12, A1 + .12]) if (!log){ poly([at(a - .07, mL - .1, 0), at(a + .07, mL - .1, 0), at(a + .07, mR + .1, 0), at(a - .07, mR + .1, 0)], WD[3]); line([at(a - .07, mL - .1, -1), at(a - .07, mR + .1, -1)], WD[1], 1); }
  if (log){      // a fallen trunk: bark in the shade below, lit along the top, moss, a broken branch stub
    for (const [m0, k] of [[mL + .1, 0]]){ const q = (dz, m) => { const out = []; for (let j = 0; j <= 10; j++){ const t = j/10; out.push(at(A0 - .3 + (A1 - A0 + .6)*t, m, sag(t) + dz)); } return out; };
      line(q(0, m0 + .1), '#2c2016', 7); line(q(-1, m0 + .1), '#4e3a28', 5); line(q(-2, m0), '#6a5038', 3); line(q(-3, m0 - .05), '#8a6c4c', 1);
      for (let j = 1; j < 9; j++){ if (hash(j, 3, seed) < .5) continue; const t = j/10, [x, y] = at(A0 - .3 + (A1 - A0 + .6)*t, m0, sag(t) - 3); g.fillStyle = hash(j, 4, seed) < .5 ? '#5e7a3c' : '#4f6a34'; g.fillRect(Math.round(x), Math.round(y), 2, 1); } void k; }
    return; }
  // the planks across, each with its edge and thickness; gaps between, some gone where the bridge is unsafe
  const NP = 12;
  for (let k = 0; k < NP; k++){ const h0 = hash(k, 1, seed); if ((unsafe && h0 < .28) || (!unsafe && h0 < .05)) continue;
    const ta = k/NP + .012, tb = (k + 1)/NP - .022, a0 = A0 + (A1 - A0)*ta, a1 = A0 + (A1 - A0)*tb, z = sag((ta + tb)/2) + (hash(k, 2, seed) - .5)*.8, l = mL - .06*hash(k, 3, seed), r = mR + .06*hash(k, 4, seed);
    const skew = unsafe && hash(k, 5, seed) < .2 ? 1.5 : 0;
    poly([at(a0, l, z + 2), at(a1, l, z + 2), at(a1, r, z + 2 + skew), at(a0, r, z + 2 + skew)], WO);
    poly([at(a0, l, z), at(a1, l, z), at(a1, r, z + skew), at(a0, r, z + skew)], WD[hash(k, 6, seed) < .5 ? 1 : 2]);
    line([at(a0, l, z), at(a0, r, z + skew)], WD[0], 1);
    if (rope) for (const m of [l + .05, r - .05]){ const [x, y] = at((a0 + a1)/2, m, z - .5); g.fillStyle = ROPE[1]; g.fillRect(Math.round(x), Math.round(y), 1, 1); } }
  for (const p of posts(0)) post(p); rail(0);
}
