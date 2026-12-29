/* What goes by while the Company is on the water (view/deckwalk.js; view only): a river's two banks with their trees, reeds,
   farms and rocks, the odd skerry out at sea, and what floats, all slipping astern as the boat makes way. The land is one
   long strip laid ahead for the crossing and painted by the ground's own painter (view/ground.js), a piece at a time before
   it comes into view; its water fades out a few steps from the bank, so the vessel's own water shows, and nothing of it is
   ever near the hull. Nothing here is read by what happens on board. */
import { T } from '../sim/dungeon.js';
import { rng, hashSeed } from '../sim/rng.js';
import { REGIONS } from '../sim/world.js';
import { sceneFlora, SEASON } from '../world/rules.js';
import { footOf, as3d } from '../world/catalogue.js';
import { art, artReady, artSteps } from './propart.js';
import { fieldPool, lowPiece, shorePiece } from '../world/scenedress209.js';
import { groundChunk, releaseGround } from './ground.js';

export const SHORE = {len: 960, h: 48, ch: 12, pace: {river: .95, sea: 1.25}, near: [6.5, 11.5], budget: 3, ahead: 60, fade: [1.3, 3.4], drift: 26};
const COUNTRY = {farm: 'field', wood: 'wood', marsh: 'fen', hills: 'hills', peaks: 'snow', ash: 'ash'};
/* what else stands on a bank, now and then */
const STANDS = {field: ['ox_haybarn', 'ox_hayrick', 'ox_cartshed', 'haystack', 'beehives', 'well', 'ox_scarecrow'], wood: ['ox_wayshrine', 'well', 'waycross'], fen: ['depthpost', 'waycross'], hills: ['cairn', 'fx_waycairn', 'ox_wayshrine'], snow: ['cairn', 'lanternpost'], ash: ['cairn', 'fx_waycairn']};
const wave = (x, s) => Math.sin(x*.043 + s)*.5 + Math.sin(x*.117 + s*2.3)*.3 + Math.sin(x*.31 + s*4.1)*.2;

/* the strip for a crossing: a map of its own, the vessel's middle on its middle row */
export function layShore(seed, region, sea){ const W = SHORE.len, H = SHORE.h, N = W*H, mid = H/2, r = rng(hashSeed('shore', seed)), s = r()*60, where = COUNTRY[(REGIONS[region] || REGIONS.vellmarch).ground || 'farm'] || 'field';
  const d = {W, H, tiles: new Uint8Array(N).fill(T.WATER), block: new Uint8Array(N), fk: new Uint8Array(N).fill(sea ? 5 : 4), wk: new Uint8Array(N), sky: new Uint8Array(N).fill(1), road: new Uint8Array(N), decals: [], props: [], objs: [], deco: [], traps: [], gates: [], olights: [], vobjs: [], dress: [], ford: [], stream: null, line: null, hide: null, lastFloor: false,
    kind: 'scene', map: sea ? 'skerries' : 'riverside', under: false, region, rock: 'plain', stairs: null, exit: -1, roomOf: new Int16Array(N), rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W/2, cy: H/2}]};
  if (sea) for (let x = 30; x < W - 12; x += 38 + Math.floor(r()*50)){ const side = r() < .55 ? -1 : 1, cy = mid + side*(10 + r()*6), a = 1.6 + r()*2.6, b = 1.2 + r()*1.8, q = r()*9;      // (a skerry, never where a hull would touch it)
    for (let y = Math.floor(cy - 5); y <= cy + 5; y++) for (let u = Math.floor(x - 7); u <= x + 7; u++) if (y > 0 && y < H && ((u + .5 - x)/a)**2 + ((y + .5 - cy)/b)**2 + wave(u*7 + y*5, q)*.5 < 1) d.tiles[y*W + u] = T.FLOOR; }
  else for (let x = 0; x < W; x++){ const [a, b] = SHORE.near, up = mid - a - (b - a)*(.5 + .5*wave(x, s)), dn = mid + a + 1 + (b - a)*(.5 + .5*wave(x, s + 17)); for (let y = 0; y < H; y++) if (y < up || y > dn) d.tiles[y*W + x] = T.FLOOR; }
  if (where === 'snow') d.snow = new Uint8Array(N).fill(1);
  const land = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.tiles[y*W + x] === T.FLOOR, wet = (x, y, n) => { for (let v = -n; v <= n; v++) for (let u = -n; u <= n; u++) if (x + u >= 0 && y + v >= 0 && x + u < W && y + v < H && d.tiles[(y + v)*W + x + u] === T.WATER) return true; return false; }, used = new Uint8Array(N);
  const F = sceneFlora(where), TR = F.trees, UN = F.under, pick = L => { let z = r()*L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((z -= q[1]) <= 0) return q[0]; return L[0][0]; };
  const put = (type, x, y, w = 1, h = 1) => { for (let v = y - 1; v <= y + h; v++) for (let u = x - 1; u <= x + w; u++){ const i = v*W + u; if (!land(u, v) || used[i]) return false; } for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) used[v*W + u] = 1; d.objs.push({type, x, y, w, h, v: Math.floor(r()*4)}); return true; };
  const small = (type, x, y) => { const i = y*W + x; if (!land(x, y) || used[i]) return; used[i] = 1; d.props.push({type, x: x + .3 + r()*.4, y: y + .3 + r()*.4, v: Math.floor(r()*256)}); };
  const WILD = fieldPool(where === 'field' && r() < .5 ? 'wood' : where, {coast: sea, hot: region === 'cinder', wet: false});
  if (sea){ const L = WILD.filter(shorePiece); for (let n = 0; n < 900 && L.length; n++){ const t = L[Math.floor(r()*L.length)], [w, h] = footOf(t, 0); put(t, Math.floor(r()*W), Math.floor(r()*H), w, h); } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (land(x, y) && r() < .3) small(r() < .6 ? 'f_rocks' : 'boulder', x, y); }
  else { for (let x = 24; x < W - 20; x += 26 + Math.floor(r()*46)){ const type = STANDS[where][Math.floor(r()*STANDS[where].length)], [w, h] = footOf(type, 0); for (let k = 0; k < 12; k++){ const y = r() < .6 ? Math.floor(mid - 9 - r()*10) : Math.floor(mid + 9 + r()*10); if (!wet(x, y, 1) && !wet(x + w, y + h, 1) && put(type, x, y, w, h)) break; } }
    for (let n = 0; n < W*1.8; n++){ const x = Math.floor(r()*W), y = Math.floor(r()*H), near = y > mid, L = near ? WILD.filter(lowPiece) : WILD; if (!L.length) break; const t = L[Math.floor(r()*L.length)], [w, h] = footOf(t, 0); if (!wet(x, y, 1)) put(t, x, y, w, h); }
    for (let n = 0; n < W*2.4; n++){ const x = Math.floor(r()*W), y = Math.floor(r()*H); if (!land(x, y) || wave(x*.9 + y*3, s + 5) < -.15 && r() < .8) continue; const by = wet(x, y, 1); if (by){ if (r() < .8) small('f_reeds', x, y); } else if (r() < .55 && y < mid) small(pick(TR), x, y); else small(pick(UN), x, y); } }      // (tall trees on the far bank only: on the near one they would stand before the boat)
  return d; }

/* the strip as it goes by */
export class Shore {
  constructor(seed, region, sea){ this.d = layShore(seed, region, sea); this.sea = sea; this.off = 0; this.v = 0; this.a = 0; this.ready = false; this.bits = new Map(); this.seed = hashSeed('adrift', seed);
    const {W, H, tiles} = this.d, D = this.dist = new Float32Array(W*H); for (let i = 0; i < D.length; i++) D[i] = tiles[i] === T.WATER ? 9 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = y*W + x; if (x) D[i] = Math.min(D[i], D[i - 1] + 1); if (y) D[i] = Math.min(D[i], D[i - W] + 1); if (x && y) D[i] = Math.min(D[i], D[i - W - 1] + 1.41); if (x < W - 1 && y) D[i] = Math.min(D[i], D[i - W + 1] + 1.41); }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--){ const i = y*W + x; if (x < W - 1) D[i] = Math.min(D[i], D[i + 1] + 1); if (y < H - 1) D[i] = Math.min(D[i], D[i + W] + 1); if (x < W - 1 && y < H - 1) D[i] = Math.min(D[i], D[i + W + 1] + 1.41); if (x && y < H - 1) D[i] = Math.min(D[i], D[i + W - 1] + 1.41); } }
  /* k: how much way she has on (1 under way, 0 hove to), taken up and lost slowly */
  tick(dt, k){ const want = SHORE.pace[this.sea ? 'sea' : 'river']*k; if (this.ready) this.a = Math.min(1, this.a + dt/1.2); this.v += (want - this.v)*Math.min(1, dt*.35); this.off = Math.min(this.d.W - 120, this.off + this.v*dt); }
  /* where the strip lies under the deck map whose vessel's middle row is cy: a strip cell x stands at x - dx, y - dy */
  at(cy){ return [this.off + 40, this.d.H/2 - cy]; }
  /* what stands on it near a deck cell x, where it is now (the shapes of view/world.js run.buildings); a piece is painted
     a little a frame while it is still off the screen */
  things(x, cy){ const d = this.d, [dx, dy] = this.at(cy), out = [], end = performance.now() + (this.ready ? SHORE.budget : SHORE.budget*4); if (!this.L){ this.L = d.objs.concat(as3d(d.props, () => true, true)).sort((a, b) => a.x - b.x); this.made = new Map(); }
    for (const o of this.L){ const X = o.x - dx; if (X < x - 34) { if (this.made.size) this.made.delete(o); continue; } if (X > x + 34) break; let b = this.made.get(o); if (!b || b.se !== SEASON.now){ if (!artReady(o.type, o.v, null, SEASON.now)){ if (performance.now() < end){ if (!this.job) this.job = artSteps(o.type, o.v, null, SEASON.now); while (performance.now() < end) if (this.job.next().done){ this.job = null; break; } } if (!artReady(o.type, o.v, null, SEASON.now)) continue; } b = {type: o.type, B: art(o.type, o.v, null, SEASON.now), a: 1, birds: 0, adrift: true, se: SEASON.now, in: this.ready ? 0 : 1}; this.made.set(o, b); } b.in = Math.min(1, b.in + .04); b.a = this.a*b.in; b.x = X; b.y = o.y - dy; if (this.a > .02) out.push(b); }
    return out; }
  /* one piece of it, painted and its open water faded away */
  piece(c0, r0, deadline){ const CH = SHORE.ch, k = c0 + ',' + r0, d = this.d; let b = this.bits.get(k); if (b) return b.cv ? b : null; let land = false; for (let y = r0; y < Math.min(d.H, r0 + CH) && !land; y++) for (let x = c0; x < Math.min(d.W, c0 + CH) && !land; x++) land = this.dist[y*d.W + x] < SHORE.fade[1];
    if (!land){ this.bits.set(k, {}); return null; } const u0 = (c0 - (r0 + CH - 1))*16 - 24, v0 = (c0 + r0)*8 - 48, w = (CH*2 - 2)*16 + 48, h = (CH*2 - 2)*8 + 88, src = groundChunk(d, c0, r0, CH, u0, v0, w, h, 1, deadline); if (!src || typeof document === 'undefined') return null;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', {willReadFrequently: true}); g.drawImage(src, 0, 0); const im = g.getImageData(0, 0, w, h), P = im.data, [a, z] = SHORE.fade;      /* (drawlint: made once a piece of bank, held in bits and let go when it is past) */
    const D = (x, y) => { x = Math.max(0, Math.min(d.W - 1.01, x - .5)); y = Math.max(0, Math.min(d.H - 1.01, y - .5)); const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, o = j*d.W + i, q = this.dist; return (q[o]*(1 - u) + q[o + 1]*u)*(1 - v) + (q[o + d.W]*(1 - u) + q[o + d.W + 1]*u)*v; };
    const SEEN = this.sea ? new Float32Array(w*h) : null, SURF = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const o = (y*w + x)*4 + 3; if (!P[o]) continue; const X = (x + u0)/16, Y = (y + v0)/8, m = D((X + Y)/2, (Y - X)/2); if (m > a) P[o] = m >= z ? 0 : Math.round(P[o]*(1 - (m - a)/(z - a))); if (this.sea && m > .55) SEEN[y*w + x] = m; }
    /* in the sea it stands in shallows, with a broken line of surf where the sand meets the water */
    if (this.sea){ const sand = i => P[i*4 + 3] > 200 && P[i*4] > P[i*4 + 2] + 12; for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++){ const i = y*w + x, m = SEEN[i], o = i*4; if (sand(i) || !P[o + 3]) continue; const n = Math.sin(x*.23 + y*.31) + Math.sin(x*.11 - y*.19 + 2), by = sand(i - 1) || sand(i + 1) || sand(i - w) || sand(i + w), two = n > .3 && (sand(i - 2) || sand(i + 2) || sand(i - w*2) || sand(i + w*2)); if (by && n > -1.2 || two || m && Math.abs(m - 1.3 - n*.16) < .035 && n > .5) SURF.push(o); else { const q = .5*Math.max(0, 1 - Math.max(0, (m || .55) - .55)/2.4); P[o] = P[o]*(1 - q) + 92*q; P[o + 1] = P[o + 1]*(1 - q) + 176*q; P[o + 2] = P[o + 2]*(1 - q) + 178*q; } } for (const o of SURF){ P[o] = 226; P[o + 1] = 240; P[o + 2] = 240; P[o + 3] = 235; } }
    g.putImageData(im, 0, 0); releaseGround(d, c0, r0); b = {cv, u0, v0}; this.bits.set(k, b); return b; }
  /* the land and what floats, on the water under the vessel (a run.stageGround) */
  ground(cy){ return (g, now, H) => { const [dx, dy] = this.at(cy), CH = SHORE.ch, d = this.d, end = performance.now() + (this.ready ? SHORE.budget : SHORE.budget*4), W = g.canvas.width, Hh = g.canvas.height, O = H.S(-dx, -dy), X0 = Math.round(O[0]), Y0 = Math.round(O[1]), w = (CH*2 - 2)*16 + 48, h = (CH*2 - 2)*8 + 88, todo = [], seen = new Set(); let missing = 0; g.globalAlpha = this.a;
      for (let r0 = 0; r0 < d.H; r0 += CH) for (let c0 = 0; c0 < d.W; c0 += CH){ const x = X0 + (c0 - (r0 + CH - 1))*16 - 24, y = Y0 + (c0 + r0)*8 - 48, m = SHORE.ahead; if (x > W + m*2 || x + w < -m || y > Hh + m*2 || y + h < -m) continue; seen.add(c0 + ',' + r0); const b = this.bits.get(c0 + ',' + r0); if (b){ if (b.cv && x < W && x + w > 0 && y < Hh && y + h > 0) g.drawImage(b.cv, x, y); } else { todo.push([c0, r0]); if (x < W && x + w > 0 && y < Hh && y + h > 0) missing++; } } g.globalAlpha = 1; if (!missing) this.ready = true;
      for (const [c0, r0] of todo){ if (performance.now() > end) break; this.piece(c0, r0, end); } for (const [k, b] of this.bits) if (b.cv && !seen.has(k)){ b.cv.width = b.cv.height = 0; this.bits.delete(k); }
      for (let k = 0; k < SHORE.drift; k++){ const q = hashSeed(this.seed, k), L = 44, u = ((q % 997)/997*L - this.off % L + L) % L, side = q >> 10 & 1 ? 1 : -1, v = side*(3.4 + (q >> 12) % 100/100*(this.sea ? 12 : 3.6)), [x, y] = H.S(cyx(u), cy + v), X = Math.round(x), Y = Math.round(y + Math.sin(now*1.3 + k)*.8), kind = (q >> 20) % 7, fade = Math.min(1, u/4, (L - u)/4);
        if (X < -20 || Y < -20 || X > W + 20 || Y > Hh + 20 || fade < .1) continue; g.globalAlpha = fade*.55; g.fillStyle = '#cfe4ea'; if (kind < 5){ g.fillRect(X, Y, 3 + kind, 1); g.fillRect(X + 2, Y + 1, 2 + kind, 1); } else if (this.sea){ g.fillRect(X, Y, 11, 1); g.fillRect(X + 3, Y + 1, 8, 1); g.fillRect(X + 6, Y - 1, 4, 1); } else { g.globalAlpha = fade; g.fillStyle = '#4a3826'; g.fillRect(X, Y, 10, 2); g.fillStyle = '#6d5538'; g.fillRect(X, Y - 1, 9, 1); g.fillStyle = 'rgba(207,228,234,.5)'; g.fillRect(X - 2, Y + 2, 13, 1); } }
      g.globalAlpha = 1; }; }
}
const cyx = u => 1 + u;
