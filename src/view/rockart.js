/* The rock between the rooms (iq-m5-061; the user: the black between a dungeon's rooms to read as the solid rock the
   rooms are cut into, "if it makes it look better and realistic"). Drawn in the World Builder's language
   (.claude/skills/pixel-world-design): one light from the upper left, hue-shifted ramps of four tones in bands, never
   pure black, never brighter than the floors.
   The rock is the bedrock seen from above at the height of the walls' tops, so it meets their capstones: a texture baked
   once per look (by the site's kind and country: a crypt's or a tower's cool grey, a mine's brown-grey with ore, a cave's
   damp brown, a den's earth, a gate's dark basalt, a dig's sandy stone), periodic over 16 cells (512 x 256 px on
   screen) so it is laid as one pattern fill: facets in four bands, strata with a lit edge over the shadow they throw,
   cracks, loose scree with a lit top and a shaded foot. Over it a small mask, one texel a cell, smoothed: the rock is
   there only near what the party has seen (full within a cell and a half of it, fading out by about seven), with a
   slow unevenness so the repeat never shows, and a soft shadow round the walls of the rooms seen (darker where it meets
   them). It depends on the explored cells alone, so it shows nothing of a room not yet found: an unseen room lies
   under the same rock until it is explored. The dungeon's darkness and torchlight (view/lightcast.js) fall on it as on
   everything, so only rock by a lit wall catches any light. Reads the run, never changes it. */
const TW = 16, TH = 8, PER = 16, PX = 512, PY = 256, M = 9;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/* the rock's four tones by the site's kind (lightest first, hue-shifted: warmer lights, cooler darks), with an accent */
const RAMPS = {
  stone: {r: ['#3f3c48', '#33303b', '#29262f', '#201d25'], acc: null},                     // crypt, barrow, tower, abbey
  mine: {r: ['#443b37', '#37302d', '#2b2526', '#211c1f'], acc: ['#6a5432', .003]},         // brown-grey, a fleck of ore
  cave: {r: ['#463c35', '#382f2b', '#2c2524', '#211b1d'], acc: ['#4a5560', .003]},         // damp: a cold glint
  den: {r: ['#433a2f', '#362e27', '#2a2421', '#201b1b'], acc: ['#2e3a26', .006]},           // earth with roots and moss
  gate: {r: ['#373a44', '#2d2f39', '#24252e', '#1b1c24'], acc: null},                       // dark basalt
  dig: {r: ['#4a4336', '#3b352c', '#2e2924', '#22201d'], acc: null}                         // sandy stone
};
const KIND = {crypt: 'stone', barrow: 'stone', tower: 'stone', abbey: 'stone', mine: 'mine', cave: 'cave', den: 'den', gate: 'gate', dig: 'dig'};
const TINT = {marsh: [0, 4, 0], fen: [0, 4, 0], ash: [4, 0, -2], peaks: [-2, 0, 4]};      // a touch of the country: moss in the fens, warmth in the ash, cold in the peaks
/* periodic hashing and smooth noise (period PER cells, so the texture tiles) */
const hash = (a, b, s) => { a = ((a % PER) + PER) % PER; b = ((b % PER) + PER) % PER; let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
function vn(x, y, s, f){ x *= f; y *= f; const P = PER*f, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy);
  const H = (a, b) => { a = ((a % P) + P) % P; b = ((b % P) + P) % P; let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(s + f*7, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
  const a = H(xi, yi), b = H(xi + 1, yi), c = H(xi, yi + 1), d = H(xi + 1, yi + 1); return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; }

export const ROCK = {on: true, budget: 4, layer: true, margin: 128};      /* (layer, margin: the rock laid once into a layer a margin bigger than the screen, iq-m5-338c) */      // false brings back the plain dark between the rooms (tools: __iq.rock)
export function rockLook(where){ const k = KIND[where && where.kind] || 'stone', t = where && where.terrain; return {k, t: TINT[t] ? t : ''}; }
const PATS = new Map();
/* the texture for a look: PX x PY pixels; pixel (x, y) lies at top-plane cell (u, v) = ((x/16 + y/8)/2, (y/8 - x/16)/2) */
function* bakeRock(look){      // a generator: it yields every few rows, so the bake is spread over a few frames (drawRock)
  const R = RAMPS[look.k], tint = TINT[look.t] || [0, 0, 0], ramp = R.r.map(h => { const c = hex(h); return [c[0] + tint[0], c[1] + tint[1], c[2] + tint[2]]; }), acc = R.acc ? [hex(R.acc[0]), R.acc[1]] : null;
  const px = new Uint8ClampedArray(PX*PY*4), tone = new Int8Array(PX*PY);
  // the bedrock broken into plates (a cellular pattern on a 16 x 8 px lattice, squashed as the iso eye sees the ground,
  // wrapping at the texture's edge): each plate its own tone, lit along its edge toward the light, shaded along the far
  // edge, dark cracks between; a slow lumpiness over the whole
  const GX = 16, GY = 8, NX = PX/GX, NY = PY/GY, fpt = new Float32Array(NX*NY*2);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++){ fpt[(j*NX + i)*2] = (i + .15 + .7*hash(i, j, 41))*GX; fpt[(j*NX + i)*2 + 1] = (j + .15 + .7*hash(i, j, 42))*GY; }
  const LX = -.7071, LY = -.7071;
  for (let y = 0; y < PY; y++){ if (y % 8 === 0) yield; for (let x = 0; x < PX; x++){ const k = y*PX + x, ci = Math.floor(x/GX), cj = Math.floor(y/GY);
    let d1 = 1e9, d2 = 1e9, fx = 0, fy = 0, id = 0, id2 = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++){ const i = ci + di, j = cj + dj, ii = ((i % NX) + NX) % NX, jj = ((j % NY) + NY) % NY;
      const qx = fpt[(jj*NX + ii)*2] + (i - ii)*GX, qy = fpt[(jj*NX + ii)*2 + 1] + (j - jj)*GY, ddx = x + .5 - qx, ddy = (y + .5 - qy)*2, dd = Math.sqrt(ddx*ddx + ddy*ddy);
      if (dd < d1){ d2 = d1; id2 = id; d1 = dd; fx = ddx; fy = ddy; id = jj*NX + ii; } else if (dd < d2){ d2 = dd; id2 = jj*NX + ii; } }
    const u = (x/TW + y/TH)/2, v = (y/TH - x/TW)/2, lump = vn(u, v, 11, 1);
    const big = vn(u, v, 44, 2), grp = a => Math.floor(hash(a, 5, 45)*3 + big*2);      // plates fused into larger masses
    let i = 1 + (lump > .6 ? -1 : lump < .34 ? 1 : 0) + (hash(grp(id), 6, 46) < .25 ? 1 : 0);
    const e = d2 - d1, towards = (fx*LX + fy*LY)/(d1 || 1), split = grp(id) !== grp(id2) || hash(Math.min(id, id2), Math.max(id, id2), 47) < .3;      // a crack runs only between some plates
    if (split){ if (e < 1.1) i = 3; else if (e < 3) i += towards > .2 ? -1 : towards < -.2 ? 1 : 0; }
    tone[k] = Math.max(0, Math.min(3, i)); } }
  // scree: loose stones on the rock, lit on top, shaded at the foot, a cast pixel to the lower right
  for (let a = 0; a < PER*3; a++) for (let b = 0; b < PER*3; b++){ const h = hash(a, b, 21); if (h > .12) continue;
    const u = (a + hash(a, b, 22))/3, v = (b + hash(a, b, 23))/3, x = Math.round((u - v)*TW), y = Math.round((u + v)*TH), big = h < .06;
    const put = (dx, dy, t) => { const X = ((x + dx) % PX + PX) % PX, Y = ((y + dy) % PY + PY) % PY; tone[Y*PX + X] = t; };
    if (big){ put(0, -1, 0); put(1, -1, 1); put(-1, 0, 1); put(0, 0, 1); put(1, 0, 2); put(2, 0, 3); put(0, 1, 3); put(1, 1, 3); }
    else { put(0, 0, 0); put(1, 0, 2); put(1, 1, 3); } }
  for (let k = 0; k < PX*PY; k++){ let c = ramp[tone[k]]; const x = k % PX, y = (k/PX) | 0;
    if (acc && tone[k] < 2 && hash(x, y, 31) < acc[1]) c = acc[0];
    px[k*4] = c[0]; px[k*4 + 1] = c[1]; px[k*4 + 2] = c[2]; px[k*4 + 3] = 255; }
  yield; const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY; cv.getContext('2d').putImageData(new ImageData(px, PX, PY), 0, 0); return cv;
}
/* the mask: one texel a cell (a margin of M round the map), dark where the rock fades out or shades a wall's foot;
   remade only when the explored cells change */
const MASKS = new WeakMap();
function maskFor(d, exp){
  let n = 0; for (let i = 0; i < exp.length; i++) n += exp[i] ? 1 : 0;
  let m = MASKS.get(d); if (m && m.n === n) return m.cv;
  const t0 = performance.now();
  const W = d.W, H = d.H, MW = W + 2*M, MH = H + 2*M, N = MW*MH, dist = new Float32Array(N).fill(99), wall = new Uint8Array(N);
  const fl = i => { const t = d.tiles[i]; return t !== 0; };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++){ const i = r*W + c; if (!exp[i]) continue; dist[(r + M)*MW + c + M] = 0;
    if (!fl(i)) continue; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++){ const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= W || rr >= H) continue; const j = rr*W + cc; if (!fl(j) && !(d.chasm && d.chasm[j])) wall[(rr + M)*MW + cc + M] = 1; } }
  for (let p = 0; p < 2; p++){
    for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++){ const i = y*MW + x; let v = dist[i]; v = Math.min(v, dist[i - 1] + 1, dist[i - MW] + 1, dist[i - MW - 1] + 1.41, dist[i - MW + 1] + 1.41); dist[i] = v; }
    for (let y = MH - 2; y > 0; y--) for (let x = MW - 2; x > 0; x--){ const i = y*MW + x; let v = dist[i]; v = Math.min(v, dist[i + 1] + 1, dist[i + MW] + 1, dist[i + MW + 1] + 1.41, dist[i + MW - 1] + 1.41); dist[i] = v; } }
  const sd = (d.W*31 + d.H*17) | 0, slowA = m && m.slow || Float32Array.from({length: N}, (_, i) => .82 + .18*vn((i % MW)/4, Math.floor(i/MW)/4, sd & 1023, 1)), px = m && m.px || new Uint8ClampedArray(N*4);      // a slow unevenness over the rock (once a floor)
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++){ const i = y*MW + x, dd = dist[i];
    let a = dd <= 1.5 ? 1 : Math.max(0, 1 - (dd - 1.5)/(d.vast ? 2.2 : 5.5)); a = a*a*(3 - 2*a);
    const slow = slowA[i];
    let near = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const j = i + dy*MW + dx; if (j >= 0 && j < N && wall[j]) near = Math.max(near, dx || dy ? .5 : 1); }
    const c0 = x - M, r0 = y - M, black = d.vast && c0 >= 0 && r0 >= 0 && c0 < W && r0 < H && !exp[r0*W + c0] && fl(r0*W + c0);      // (a vast hall's floor not lit yet is dark, never rock: view/vastdark.js)
    const lit = black ? 0 : a*slow*(1 - .42*near);      // a soft shadow where the rock meets the walls
    px[i*4] = 7; px[i*4 + 1] = 6; px[i*4 + 2] = 10; px[i*4 + 3] = Math.round(255*(1 - lit)); }
  let cv = m && m.cv; if (!cv || cv.width !== MW || cv.height !== MH){ cv = document.createElement('canvas'); cv.width = MW; cv.height = MH; }
  cv.getContext('2d').putImageData(new ImageData(px, MW, MH), 0, 0); MASKS.set(d, {n, cv, slow: slowA, px}); const T = globalThis.__IQ_ROCK; if (T){ T.masks = (T.masks || 0) + 1; T.maskMs = (T.maskMs || 0) + performance.now() - t0; } return cv;
}
/* the rock under everything in a dungeon view: (ox, oy) is where cell (0, 0)'s top corner falls on screen at floor
   height, lift the walls' height (their tops are the rock's surface) */
export function drawRock(g, d, exp, look, ox, oy, lift){
  const key = look.k + look.t; let P = PATS.get(key);
  if (!P){ P = {gen: bakeRock(look), cv: null}; PATS.set(key, P); }
  if (!P.cv){ const t0 = performance.now(), end = t0 + ROCK.budget; let r; do r = P.gen.next(); while (!r.done && performance.now() < end);      // a few milliseconds a frame till it is done
    const T = globalThis.__IQ_ROCK; if (T){ T.ms += performance.now() - t0; if (r.done) T.bakes++; } if (!r.done) return; P.cv = r.value; P.gen = null; }
  const mask = maskFor(d, exp), x0 = ox, y0 = oy - lift;
  if (!P.pat || P.g !== g){ P.pat = g.createPattern(P.cv, 'repeat'); P.g = g; }
  // clipped to the map and its margin as a parallelogram on screen
  const cx = (i, j) => [x0 + ((i - M) - (j - M))*TW, y0 + ((i - M) + (j - M))*TH], Wm = mask.width, Hm = mask.height;
  const a = cx(0, 0), b = cx(Wm, 0), c = cx(Wm, Hm), e = cx(0, Hm);
  g.save(); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.lineTo(e[0], e[1]); g.closePath(); g.clip();
  P.pat.setTransform(new DOMMatrix([1, 0, 0, 1, Math.round(x0), Math.round(y0)]));
  const fx0 = Math.max(0, e[0]), fy0 = Math.max(0, a[1]), fx1 = Math.min(g.canvas.width, b[0]), fy1 = Math.min(g.canvas.height, c[1]); if (fx1 <= fx0 || fy1 <= fy0){ g.restore(); return; }
  g.fillStyle = P.pat; g.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
  // the mask over it: each texel a cell, smoothed
  g.setTransform(g.getTransform().multiply(new DOMMatrix([TW, TH, -TW, TH, a[0], a[1]])));
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(mask, 0, 0); g.imageSmoothingEnabled = sm;
  g.restore();
}
/* the rock as one layer (iq-m5-338c, the user: the phone hot and the frames dipping in dungeons): the dark ground, the rock's
   pattern and its mask laid once into a canvas ROCK.margin pixels bigger than the screen each way, then copied onto the
   screen each frame at whole pixels, one copy in place of a fill, a pattern fill and a smoothed mask over the screen. Laid
   again only when the explored cells change, the look or the screen's size changes, or the camera has gone past the
   margin. The camera's offsets are whole pixels and the layer is the same drawing moved by whole pixels, so the picture is
   the one drawRock gives. Until the rock's pattern is baked the old way stands (the ground filled, drawRock baking) */
const LAYER = {cv: null, d: null, n: -1, key: '', ox: 0, oy: 0, W: 0, H: 0, lift: 0, bg: ''};
export function drawRockLayer(g, bg, d, exp, look, ox, oy, lift){
  const W = g.canvas.width, H = g.canvas.height, key = look.k + look.t, P = PATS.get(key), m = ROCK.margin;
  if (!ROCK.layer || !P || !P.cv || typeof document === 'undefined'){ g.fillStyle = bg; g.fillRect(0, 0, W, H); drawRock(g, d, exp, look, ox, oy, lift); return; }
  if (g.__gpu){ rockOnChip(g, bg, d, exp, P, ox, oy, lift); return; }
  maskFor(d, exp); const n = MASKS.get(d).n, L = LAYER;
  if (L.d !== d || L.n !== n || L.key !== key || L.W !== W || L.H !== H || L.lift !== lift || L.bg !== bg || Math.abs(ox - L.ox) > m || Math.abs(oy - L.oy) > m){
    const cw = W + 2*m, ch = H + 2*m; if (!L.cv) L.cv = document.createElement('canvas'); if (L.cv.width !== cw || L.cv.height !== ch){ L.cv.width = cw; L.cv.height = ch; }
    const q = L.cv.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.imageSmoothingEnabled = g.imageSmoothingEnabled;
    q.fillStyle = bg; q.fillRect(0, 0, cw, ch); drawRock(q, d, exp, look, ox + m, oy + m, lift);
    Object.assign(L, {d, n, key, ox, oy, W, H, lift, bg}); const T = globalThis.__IQ_ROCK; if (T) T.lay = (T.lay || 0) + 1; }
  g.drawImage(L.cv, L.ox + m - ox, L.oy + m - oy, W, H, 0, 0, W, H); }
/* the rock on the chip (GPU drawing): no layer copied up each frame. The pattern (512 by 256, sent to the chip once) is laid
   in whole tiles at the same whole-pixel anchor drawRock's pattern uses, the mask (one texel a cell, sent again only when the
   explored cells change) drawn smoothed over it, and the four corners of the box outside the map's parallelogram filled
   with the ground's colour, where drawRock clips. The same picture as the layer gives, each frame a few quads */
function rockOnChip(g, bg, d, exp, P, ox, oy, lift){
  const W = g.canvas.width, H = g.canvas.height, mask = maskFor(d, exp), x0 = ox, y0 = oy - lift, Wm = mask.width, Hm = mask.height;
  const cx = (i, j) => [x0 + ((i - M) - (j - M))*TW, y0 + ((i - M) + (j - M))*TH];
  const a = cx(0, 0), b = cx(Wm, 0), c = cx(Wm, Hm), e = cx(0, Hm);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const fx0 = Math.max(0, Math.floor(e[0])), fy0 = Math.max(0, Math.floor(a[1])), fx1 = Math.min(W, Math.ceil(b[0])), fy1 = Math.min(H, Math.ceil(c[1]));
  if (fx1 <= fx0 || fy1 <= fy0){ g.restore(); return; }
  const rx = Math.round(x0), ry = Math.round(y0), sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  for (let ty = ry + Math.floor((fy0 - ry)/PY)*PY; ty < fy1; ty += PY) for (let tx = rx + Math.floor((fx0 - rx)/PX)*PX; tx < fx1; tx += PX){
    const ix = Math.max(tx, fx0), iy = Math.max(ty, fy0), w = Math.min(tx + PX, fx1) - ix, h = Math.min(ty + PY, fy1) - iy;
    if (w > 0 && h > 0) g.drawImage(P.cv, ix - tx, iy - ty, w, h, ix, iy, w, h); }
  g.setTransform(TW, TH, -TW, TH, a[0], a[1]); g.imageSmoothingEnabled = true; g.drawImage(mask, 0, 0); g.imageSmoothingEnabled = sm;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = bg;
  for (const t of [[[e[0], a[1]], a, e], [a, [b[0], a[1]], b], [b, [b[0], c[1]], c], [c, [e[0], c[1]], e]]){
    g.beginPath(); g.moveTo(t[0][0], t[0][1]); g.lineTo(t[1][0], t[1][1]); g.lineTo(t[2][0], t[2][1]); g.closePath(); g.fill(); }
  g.restore(); }
/* let the layer go (the memory trim, view/memtrim.js) */
export function trimRockLayer(){ const px = LAYER.cv ? LAYER.cv.width*LAYER.cv.height : 0; if (LAYER.cv){ LAYER.cv.width = 0; LAYER.cv.height = 0; } LAYER.cv = null; LAYER.d = null; return px; }
