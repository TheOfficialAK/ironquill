/* The realm map's lakes, painted with the ground (realmmap.js World.bakeSteps), once a chunk and nothing a frame.
   Seen as the map is, from the south and above, with the light from the upper left:
   - the far bank stands up out of the water, a low cut face of its country's earth, and its dark reflection hangs broken
     under it; below that the sky lies on the water in short flat glints; towards the near side one looks down into it;
   - the bed shows through the shallows and sinks away by uneven steps, never one round patch in the middle;
   - the near bank is a lip of turf the water goes under; here and there either side opens into a beach of its country's
     own: sand in the lowlands, mud in the fen, shingle in the hills and the north;
   - frozen, the wind has swept the snow off in lanes: black ice between drifts, healed cracks, a shelf of snow at the rim.
   dressLakes lays what stands in it: reed beds, lily pads, stones, a fallen trunk, in the shallows and by clumps.
   Cosmetic only, by position alone. */
import { rnd } from './realmart.js';
import { glint } from './realmice.js';
import { PixelLru } from '../gfx/lru.js';

const H6 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k], ramp = L => L.map(H6);
/* by country: the water from the shallows' edge to the deep, the bed seen through them, the beach dry to wet, the cut bank
   from its lit lip down, the far bank's reflection, the sky's glint and its fainter one */
const C = (water, bed, beach, bank, refl, sky) => ({water: ramp(water), bed: ramp(bed), beach: ramp(beach), bank: ramp(bank), refl: ramp(refl), sky: ramp(sky)});
const LAND = {
  low: C(['#6f9a92', '#4b8290', '#376c8a', '#2d5b7c', '#254c6c', '#1f405e'], ['#a39a6c', '#7f8a66'], ['#d2bd8a', '#bda572', '#94804f'], ['#8d7448', '#5e4629', '#3a2a1a'], ['#223e44', '#2a4c58'], ['#a9cbdd', '#6d9dbd']),
  fen: C(['#67785a', '#4c6c62', '#3d6068', '#335562', '#2b4a58', '#243f4d'], ['#6e6844', '#565c3e'], ['#7a6a48', '#66563a', '#483c28'], ['#5e5434', '#423824', '#2a2418'], ['#22362c', '#2a4440'], ['#9ab8bc', '#64878e']),
  hill: C(['#7fa6a6', '#5590a0', '#3f7894', '#336484', '#2a5272', '#234562'], ['#8d958c', '#6f7f7c'], ['#b4b0a8', '#928f8c', '#69686c'], ['#8a8274', '#5c564e', '#3a3632'], ['#26404c', '#305260'], ['#bcd6e4', '#78a4c0'])};
const ICE = ramp(['#7ba6c6', '#9cc1da', '#bcd8e9', '#d7e6f1', '#eef4fa', '#ffffff']), HEAL = H6('#eaf5fc'), SPLIT = H6('#6a97ba');
const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0)/4294967296; };

/* K: the chunk's lakes, its bilinear noise grid, the two noises, the screen's corner, the ground and region and, where snow
   may lie this month, whether it does */
export function lakePainter(K){
  const {n, n2, minIX, minIY} = K, nA = K.grid((x, y) => n(x/21 + 5, y/21 + 77, 2)), nB = K.grid((x, y) => n2(x/15 + 43, y/15 + 9, 2)), nS = K.grid((x, y) => n((x - y)/46 + 3, (x + y)/15 + 31, 2)), nI = K.grid((x, y) => n((x + y*.35)/30 + 2, (y - x*.35)/8 + 17, 2)), nC = K.grid((x, y) => n(x/27 + 90, y/27 + 4, 2));
  const land = new Map(), landOf = L => { let q = land.get(L); if (!q){ const reg = K.regionAt(L[0], L[1]), k = K.kindAt(L[0] + L[2]*1.2, L[1]); q = reg === 'gloamfen' || (reg === 'vellmarch' && L[0] < 440 && L[1] < 2700) || k === 'marsh' ? LAND.fen : reg === 'heartland' || reg === 'vellmarch' ? LAND.low : LAND.hill; land.set(L, q); } return q; };
  // how far in from the waterline a point lies, in map pixels (under 0 on the shore), and which way the shore is: 1 the near side, -1 the far
  let din = 0, side = 0; const where = (x, y, le, L) => { const dx = x - L[0], dy = y - L[1], rx = L[2], ry = L[3], nx = dx/(rx*rx), ny = dy/(ry*ry), nl = Math.hypot(nx, ny) || 1e-6; din = (.88 - le)*Math.hypot(dx/rx, dy/ry)/nl; side = (nx + ny)/(nl*1.4142); };
  const beachAt = (x, y) => nB(x, y) + Math.abs(side) * -.06 > .5;
  return {
    water(x, y, px, py, le, L, t){ where(x, y, le, L); const Q = landOf(L), beach = beachAt(x, y), a = minIX + px, far = side < -.2, j = (t - .5)*2.2;
      if (din < 0){ const out = -din;      // the shore
        if (beach){ const w = (nB(x, y) - .46)*34; if (out + j > w) return null; if (K.snowAt && out > 1.6 && K.snowAt(x, y)) return null; const h = hash(a, minIY + py); return out < 1.1 ? Q.beach[2] : h < .05 ? Q.bank[1] : h > .97 ? Q.sky[0] : out < 2.6 + j || t < .42 ? Q.beach[1] : Q.beach[0]; }
        if (far){ const hgt = 2.2 + nA(x, y)*3; if (out > hgt) return null; return out > hgt - 1.2 ? Q.bank[0] : out < 1.1 ? Q.bank[2] : t < .5 ? Q.bank[1] : mix(Q.bank[1], Q.bank[0], .35); }      // (the far bank's cut face, its lip lit)
        return out < 1 ? (side > .3 ? Q.bank[1] : Q.bank[2]) : null; }      // (the near bank: turf to the water's edge)
      const up = far ? din/-side/1.4142 : 99, rl = beach ? 1.5 : 3 + n2(a/5 + 7, L[0], 2)*9, row = hash(a >> 2, minIY + py);      // (how far below the far bank, down the screen, and how far its reflection reaches)
      if (up < rl && (up < rl*.55 || row < .55)) return Q.refl[up < rl*.5 ? 0 : 1];
      const d = din*(beach ? .62 : 1.35) + (nA(x, y) - .5)*13*Math.min(1, din/5) + j, sk = nS(x, y) + (far ? .1 : side > .2 ? -.07 : 0) - (up < rl ? .2 : 0);
      if (din > 1.6 && sk > .5 && glint(a, minIY + py, Math.min(.3, (sk - .5)*2.2))) return sk > .64 ? Q.sky[0] : mix(Q.sky[1], Q.water[2], sk > .57 ? 0 : .4);
      if (d < 1.4) return side > .3 && !beach ? Q.water[2] : mix(Q.water[0], Q.bed[0], .45);
      if (d < 4.2){ const h = hash(a >> 1, minIY + py); return h < .05 ? Q.bed[1] : h > .95 ? mix(Q.water[0], Q.bed[0], .6) : mix(Q.water[0], Q.bed[1], .2); }      // (the bed's stones and weed through a foot of water)
      if (d < 7.5) return hash(a >> 1, minIY + py) < .05 ? Q.water[0] : Q.water[1];
      return Q.water[d < 12 ? 2 : d < 17.5 ? 3 : d < 24 ? 4 : 5]; },
    ice(x, y, px, py, le, L, t){ where(x, y, le, L); const j = (t - .5)*1.6;
      if (din < -2.5 + nA(x, y)*3) return null; if (din < .8) return side < -.1 ? ICE[2] : ICE[5];      // (the rim: the far bank's blue shade, the near one's white shelf)
      if (din < 2.2 + j) return side < -.1 ? ICE[1] : ICE[3];
      const s = nI(x, y) + (.5 - Math.min(1, din/14))*.16 + j*.012, c = Math.abs(nC(x, y) - .5), c2 = Math.abs(nA(x, y) - .47);
      if (s > .565) return s > .6 ? ICE[4] : ICE[3];      // snow lying in drifts along the wind
      if (c < .011 || c2 < .007) return s < .47 ? HEAL : SPLIT;      // cracks: healed white in the clear ice, open blue in the snowy
      return s < .4 ? ICE[0] : s < .485 ? ICE[1] : ICE[2]; },
    where(x, y, le, L){ where(x, y, le, L); return {din, side, beach: beachAt(x, y), bed: nA(x, y), fen: landOf(L) === LAND.fen, hill: landOf(L) === LAND.hill}; } }; }

/* ---------------------------------------------------------------- what stands in the water */
const CACHE = new PixelLru('lake dressing', 1.2e5, s => s && s.c ? s.c.width*s.c.height : 1);
const piece = (key, w, h, ax, ay, draw) => CACHE.take(key, () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw((x, y, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), 1, 1); }, g); return {c, ax, ay, w, h}; });
const REED = {green: ['#34462a', '#4e6830', '#70893e', '#98a954'], straw: ['#54462e', '#7e6a44', '#a28a5a', '#c2ab7a']};
/* a clump of a reed bed: stems of their own height and lean out of a dark foot, a leaf bent over here and there, the brown
   clubs of reedmace in some; its own short reflection under it */
export function reedClump(v, straw){ return piece(`reed${v}|${straw ? 1 : 0}`, 18, 17, 9, 13, (p, g) => { const r = rnd(v*97 + 5), P = REED[straw ? 'straw' : 'green'], nS = 8 + v % 4*2, wide = 4 + (v % 3)*1.6, mace = v % 2 === 0;
  for (let k = 0; k < nS; k++){ const x = 9 + (r() + r() - 1)*wide*1.7, y = 12 + (r() - .5)*2.4, h = (5 + r()*6)*(1 - Math.abs(x - 9)/18), ln = (r() - .42)*.3, tone = 1 + Math.floor(r()*3);
    p(x, y + 1, 'rgba(20,34,34,.6)'); if (r() < .6) p(x, y + 2, 'rgba(20,34,34,.35)');
    for (let i = 0; i < h; i++) p(x + ln*i, y - i, P[i < 2 ? 0 : i > h - 2 ? Math.min(3, tone + 1) : tone]);
    if (mace && r() < .4){ p(x + ln*h, y - h, '#4a2c18'); p(x + ln*h, y - h + 1, '#6a4224'); } else if (r() < .3) p(x + ln*h + (ln < 0 ? -1 : 1), y - h + 1, P[2]); } }); }
/* a raft of lily pads: flat, notched, a few turned up red at the edge, a flower or two in its months */
export function lilies(v, bloom){ return piece(`lily${v}|${bloom ? 1 : 0}`, 22, 10, 11, 5, p => { const r = rnd(v*71 + 9), G = ['#2c4a2a', '#44682e', '#628a3c', '#86a850'];
  for (let k = 0; k < 6 + v % 4; k++){ const a = r()*6.3, d = Math.sqrt(r()), x = 11 + Math.cos(a)*d*8, y = 5 + Math.sin(a)*d*3, w = r() < .6 ? 3 : 2, tone = r() < .55 ? 2 : 1, nt = Math.floor(r()*w);
    for (let i = 0; i < w; i++) p(x + i, y + 1, G[0]); for (let i = 0; i < w; i++) if (i !== nt || w < 3) p(x + i, y, G[tone + (i === 0 ? 1 : 0)]); if (w === 3) p(x + 1, y - 1, G[tone]);
    if (bloom && k < 1 + v % 3){ p(x + 1, y - 1, v & 1 ? '#f4d8e0' : '#ffffff'); p(x + 2, y - 1, v & 1 ? '#e0a0b8' : '#e8eee0'); p(x + 1, y - 2, '#fffbe8'); } } }); }
/* stones standing out of the shallows: three or four of their own size, wet and dark at the waterline, a pale ring of water */
export function shoreStones(v, warm){ return piece(`stone${v}|${warm ? 1 : 0}`, 20, 13, 10, 9, p => { const r = rnd(v*53 + 21), P = warm ? ['#3c3832', '#5e584e', '#827a6c', '#a69c8a'] : ['#36363e', '#56565f', '#7a7a84', '#a2a4ac'], n = 2 + v % 3;
  const S = []; for (let k = 0; k < n; k++) S.push([4 + r()*11, 4 + r()*5, k ? 1.3 + r()*1.6 : 2.4 + r()*1.5]); S.sort((a, b) => a[1] - b[1]);
  for (const [cx, cy, R] of S){ const sk = (r() - .5)*.8; for (let x = -R - 1; x <= R + 1; x++) p(cx + x, cy + 1, 'rgba(196,220,230,.55)');
    for (let y = -R*1.05; y <= 0; y++) for (let x = -R; x <= R; x++){ const u = (x + y*sk*.4)/R, q = y/(R*1.05); if (Math.abs(u)**2.6 + Math.abs(q)**2.2*(u < 0 ? 1 : .82) > 1.05) continue; const l = -u*.7 - q*1.1 + (r() - .5)*.35; p(cx + x, cy + y, P[y > -1 ? 0 : l > 1 ? 3 : l > .35 ? 2 : 1]); } } }); }
/* a tree the bank let go: its root plate up on the shore, its trunk down into the water, broken limbs, its dark reflection */
export function fallenTrunk(v){ return piece(`trunk${v}`, 40, 24, v & 1 ? 32 : 8, 13, p => { const r = rnd(v*37 + 13), m = v & 1 ? -1 : 1, x0 = v & 1 ? 32 : 8, B = ['#2c2018', '#4a382a', '#6c5640', '#927a5c'], L = 22 + v*1.5, dip = .2 + (v >> 1)*.12;
  for (let i = -1; i < L; i++){ const x = x0 + m*i, y = 11 + i*dip + Math.sin(i*.4 + v)*.6, w = i > L - 6 ? 1 : i > L*.55 ? 2 : 3; p(x, y + w, i > 6 ? 'rgba(18,30,34,.6)' : B[0]); if (i > 6) p(x, y + w + 1, 'rgba(18,30,34,.35)'); for (let k = 0; k < w; k++) p(x, y + k, k === 0 ? (r() < .75 ? B[3] : B[2]) : k === w - 1 ? B[1] : B[2]); }
  for (let k = 0; k < 9; k++){ const a = -2.6 + k*.62 + r()*.3, l = 2 + r()*3; for (let i = 1; i < l; i++) p(x0 - m*1.5 + Math.cos(a)*i*.8, 12 + Math.sin(a)*i, B[i > 2 ? 1 : 0]); }      // the roots torn up
  for (const [t, h, s] of [[.42, 6, 1], [.62, 8, .4], [.78, 4, 1.2]]){ const bx = x0 + m*L*t, by = 11 + L*t*dip, hh = h*(.8 + r()*.4); for (let i = 0; i < hh; i++){ p(bx + m*i*s*.6, by - i, i > hh - 2 ? B[3] : B[1]); if (i === 3) { p(bx + m*(i*s*.6 - 1), by - i - 1, B[2]); p(bx + m*(i*s*.6 - 2), by - i - 2, B[2]); } } } }); }

/* round each lake's rim: reed beds in stretches, thick at the shore and straggling out, lily rafts off them in the quiet
   water, stones where the shore is beach, one trunk a lake; each at home in the chunk it stands in */
/* the same water for what joins the lakes, so they read as one: a fen pool's (d how far past its shore in the pool's own
   noise, far whether its far bank stands just above) and a river's (f 0 midstream to 1 at the bank, nz a slow noise) */
const POOL = ramp(['#5a6a54', '#456360', '#37565c', '#2e4c56']), RIVER = ramp(['#4a8098', '#336486', '#2a5776', '#234b69']);
export function poolCol(d, far, nz, a, b, t){ if (far) return LAND.fen.refl[t < .5 ? 0 : 1]; if (d > .02 && nz > .5 && glint(a, b, Math.min(.18, (nz - .5)*1.5))) return LAND.fen.sky[1]; const q = d + (t - .5)*.05; return POOL[q < .014 ? 0 : q < .05 ? 1 : q < .11 ? 2 : 3]; }
export function riverCol(f, nz, a, b, t){ if (f < .8 && nz > .53 && glint(a, b, Math.min(.2, (nz - .53)*1.8))) return LAND.low.sky[1]; const q = f + (nz - .5)*.55 + (t - .5)*.3; return RIVER[q > .8 ? 0 : q > .5 ? 1 : q > .22 ? 2 : 3]; }
export function dressLakes(D){
  const inC = (x, y) => x >= D.X0 && x < D.X0 + D.CH && y >= D.Y0 && y < D.Y0 + D.CH, warm = D.month >= 2 && D.month <= 8, bloom = D.month >= 3 && D.month <= 6, straw = D.month >= 7 || D.month <= 1;
  for (const L of D.lakes){ if (D.frozen(L)) continue; const [lx, ly, rx, ry] = L, seed = lx*7 + ly*13 | 0, per = Math.PI*(rx + ry), N = Math.round(per/3.2), big = Math.min(1, per/180);
    const at = (a, d) => { const ux = Math.cos(a), uy = Math.sin(a), k = .88 - d/(1/Math.hypot(ux/rx, uy/ry)); const q = k/Math.hypot(ux/rx, uy/ry); return [lx + ux*q, ly + uy*q]; };
    const put = (x, y, s, d) => { if (inC(x, y) && !D.blocked(x, y)) D.add(x, y, s, d); };
    for (let i = 0; i < N; i++){ const a = i/N*Math.PI*2, bed = Math.sin(a*2 + seed) + Math.sin(a*5 + seed*.7)*.7 + Math.sin(a*11 + seed*1.3)*.35, h = hash(i, seed), h2 = hash(seed, i), [qx, qy] = at(a, 2); if (qx < D.X0 - 20 || qx > D.X0 + D.CH + 20 || qy < D.Y0 - 20 || qy > D.Y0 + D.CH + 20) continue;
      const e = D.lakeAt(qx, qy), w = D.painter.where(qx, qy, Math.min(e, 1), L), fen = w.fen, th = fen ? .1 : w.hill ? 9 : .5;
      if (bed > th && !(w.beach && !fen)){ const rows = bed > th + .7 ? 3 : 2; for (let k = 0; k < rows; k++){ if (hash(i*3 + k, seed + 5) < .22 + k*.16) continue; const [x, y] = at(a + (h - .5)*.05, -1 + k*3.4 + h2*2.4); put(x, y, reedClump((i*5 + k*3) % 12, straw)); } }
      else if ((w.beach || w.hill) && h < (w.hill ? .2 : .14)){ const [x, y] = at(a, h2*4.5); put(x, y, shoreStones((i*3) % 9, !w.hill)); }
      if (warm && !w.hill && bed > th - .35 && bed < th + .9 && h2 < .34){ const [x, y] = at(a, 9 + h*7*big); if (D.lakeAt(x, y) < .8) put(x, y, lilies(i % 8, bloom), x + y - 30); } }
    if (D.painter.where(lx + rx*.5, ly, .5, L).hill) continue;      // (no trees about a tarn)
    for (let k = 0, got = 0; k < 14 && !got; k++){ const a = hash(seed, k + 40)*6.283, sx = Math.cos(a) - Math.sin(a), [x, y] = at(a, -2.5), w = D.painter.where(x, y, 1, L); if (Math.abs(sx) < .5 || w.side > .5 || D.blocked(x, y)) continue; got = 1; if (inC(x, y)) D.add(x, y, fallenTrunk((k & 1)*2 + (sx > 0 ? 1 : 0)), x + y + 12); } } }
