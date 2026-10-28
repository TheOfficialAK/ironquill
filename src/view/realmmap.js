/* The realm map of Vellmarch: a painted pixel-art region, baked once from a seed, with the living layer drawn on top every
   frame: the hour's light, clouds and weather, smoke from Greywater's chimneys, birds, carts and pilgrims on the roads,
   other adventurers, and the guild's own party walking under its banner. Cosmetic only: it reads the guild, never
   changes it, and uses Math.random freely. */
import { squadAt } from '../sim/squads.js';
import { glow } from '../gfx/draw.js';
import { SITES, NODES, ROADS, MAP_W, MAP_H, TOWN, HALL, siteLevel, blocked, weatherAt, HOUR, DAY, along, roman } from '../sim/realm.js';
import { partyAt } from '../sim/trip.js';
import { rivalAt } from '../sim/rivals.js';
import { route, siteById } from '../sim/realm.js';
import { rng, hashSeed } from '../sim/rng.js';

/* ---------------------------------------------------------------- palette: 4-step ramps per material, dark to light */
const P = {
  grass: ['#3d5a2a', '#4f7232', '#64883c', '#7d9f4a'], field: ['#7a6a32', '#9a8640', '#b8a04e', '#cdb862'], field2: ['#4e6a2c', '#5f7f34', '#73933e', '#88a64c'],
  wood: ['#1f3a22', '#2b4b2a', '#3a6033', '#4f7a3c'], marsh: ['#34452f', '#43573a', '#566b44', '#6b7f52'], hills: ['#4a5634', '#5b673c', '#6f7a48', '#878e58'],
  ash: ['#3e3834', '#4f4842', '#655c53', '#7d7266'], peaks: ['#4a4652', '#5f5a68', '#7a7484', '#a09aa8'], snow: ['#c9cfe0', '#e2e6f0', '#f4f6fb'],
  water: ['#1d3550', '#27486a', '#33608a', '#5f8fb8'], road: ['#5a4228', '#7d5e3a', '#9b7b52', '#b8996c'], out: '#1a120c',
  roof: ['#5e2a22', '#82392b', '#a24c36'], roof2: ['#3d3a52', '#545070', '#6c6890'], wall: ['#8d8370', '#b8ad93', '#ded3b8'], stone: ['#4a4450', '#6a6474', '#8e889a', '#b0aabc']
};
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/* ---------------------------------------------------------------- noise */
function valueNoise(seed){
  const r = rng(seed), N = 256, perm = new Uint8Array(N*2), val = new Float32Array(N);
  for (let i = 0; i < N; i++){ perm[i] = i; val[i] = r(); }
  for (let i = N - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < N; i++) perm[N + i] = perm[i];
  const at = (x, y) => val[perm[(perm[x & 255] + y) & 255]];
  const sm = t => t*t*(3 - 2*t);
  const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a)*xf + (c - a)*yf + (a - b - c + d)*xf*yf; };
  return (x, y, oct) => { let s = 0, amp = 1, f = 1, tot = 0; for (let o = 0; o < (oct || 4); o++){ s += n2(x*f, y*f)*amp; tot += amp; amp *= .5; f *= 2; } return s / tot; };
}

/* ---------------------------------------------------------------- the river: from the Ashgate peaks down past Greywater */
export const RIVER = [[560, -10], [548, 80], [512, 150], [520, 240], [470, 300], [430, 380], [440, 450], [396, 520], [404, 600], [372, 680], [384, 760], [356, 830], [366, 900], [352, 960], [372, 1040], [356, 1130]];
/* the fen lake in the west */
const LAKES = [[120, 470, 46, 28], [84, 440, 26, 16], [150, 930, 22, 12]];

/* what kind of land lies at a map point */
function biomeAt(x, y, n){
  const w = n(x/90, y/90, 3), v = (y + (w - .5)*160);
  if (v < 250) return 'peaks';
  if (v < 330 && (x > 380 || w > .55)) return 'peaks';
  // the ash fields in the north east, the fen in the west, hills across the middle, woods, then farmland round town
  if (x + (w - .5)*120 > 360 && v > 330 && v < 600 && n(x/60 + 9, y/60, 2) > .42) return 'ash';
  if (x + (w - .5)*140 < 220 && v > 300 && v < 640) return 'marsh';
  if (v < 640) return 'hills';
  if (v < 800 && n(x/70 + 3, y/70, 3) > .44) return 'wood';
  if (v < 880 && n(x/50 + 5, y/50, 3) > .58) return 'wood';
  if (x < 190 && v > 860 && v < 960 && n(x/40, y/40 + 4, 2) > .5) return 'marsh';
  return 'farm';
}
function nearRiver(x, y){
  let best = 1e9;
  for (let i = 1; i < RIVER.length; i++){ const [x1, y1] = RIVER[i - 1], [x2, y2] = RIVER[i], dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy;
    const t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy) / l2)), px = x1 + t*dx, py = y1 + t*dy, d = Math.hypot(x - px, y - py); if (d < best) best = d; }
  return best;
}

/* ---------------------------------------------------------------- small hand-drawn sprites, drawn straight onto the map */
function px(g, x, y, c){ g.fillStyle = c; g.fillRect(x, y, 1, 1); }
function rect(g, x, y, w, h, c){ g.fillStyle = c; g.fillRect(x, y, w, h); }
/* a broadleaf tree: outline, three tones lit from the top left, a trunk */
function tree(g, x, y, ramp, s){
  const r = s || 3, o = P.out;
  rect(g, x - 1, y + r - 1, 2, 3, '#3a2616'); px(g, x - 1, y + r + 1, o);
  for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++){ const d = Math.hypot(i, j*1.05);
    if (d <= r + .5) px(g, x + i, y + j, d < r - .2 && i + j < -r*.6 ? ramp[3] : i + j > r*.5 ? ramp[0] : i + j < -r*.1 ? ramp[2] : ramp[1]);
    else if (d <= r + 1.3) px(g, x + i, y + j, o); }
}
/* a pine: stacked tiers */
function pine(g, x, y, ramp, h){
  h = h || 7; rect(g, x, y + 1, 1, 2, '#3a2616');
  for (let k = 0; k < h; k++){ const w = Math.floor(k*.55) + 1; for (let i = -w; i <= w; i++) px(g, x + i, y - h + k + 1, i === -w || i === w ? P.out : i < 0 && k % 3 !== 2 ? ramp[2] : i > w/2 ? ramp[0] : ramp[1]); }
  px(g, x, y - h, P.out);
}
function deadTree(g, x, y){ const c = '#2a2420'; rect(g, x, y - 6, 1, 7, c); px(g, x - 1, y - 4, c); px(g, x - 2, y - 5, c); px(g, x + 1, y - 3, c); px(g, x + 2, y - 4, c); px(g, x + 1, y - 6, c); }
/* a hill: a mound, lit on the left */
function hill(g, x, y, w, h, ramp){
  for (let j = 0; j < h; j++){ const half = Math.round(w/2*Math.sqrt(1 - Math.pow((h - j)/h, 2))); for (let i = -half; i <= half; i++){
    const edge = i === -half || i === half || j === 0; px(g, x + i, y - h + j, edge ? P.out : i < -half*.25 && j < h*.75 ? ramp[3] : i > half*.4 ? ramp[0] : ramp[1 + (j < h*.5 ? 1 : 0)]); } }
  for (let i = -Math.round(w/2); i <= Math.round(w/2); i++) px(g, x + i, y, P.out);
}
/* a mountain: a ragged peak with a lit face, a dark face and snow on the tall ones */
function mountain(g, x, y, w, h, snow, r){
  for (let j = 0; j <= h; j++){ const half = Math.round(w/2 * j/h); for (let i = -half; i <= half; i++){
    const edge = i === -half || i === half, top = h - j, lit = i < 0, rough = r() < .1;
    let c = lit ? (rough ? P.peaks[2] : P.peaks[3]) : (rough ? P.peaks[0] : P.peaks[1]);
    if (snow && j < h*.32 - (i % 3 === 0 ? 1 : 0)) c = lit ? P.snow[2] : P.snow[0];
    if (i === 0 && j > 2) c = lit ? P.peaks[2] : P.peaks[1];
    px(g, x + i, y - h + j, edge ? P.out : c); } }
}
function reeds(g, x, y){ for (let k = 0; k < 3; k++){ const c = k === 1 ? '#8a9a52' : '#5f6e3a'; rect(g, x + k*2, y - 3 - (k % 2), 1, 3 + (k % 2), c); } }
/* a little house: wall, roof, door, a window that lights at night */
function house(g, x, y, roof, w){
  w = w || 7; const o = P.out;
  rect(g, x - 1, y - 6, w + 2, 7, o); rect(g, x, y - 5, w, 5, P.wall[1]); rect(g, x, y - 5, w, 1, P.wall[2]); rect(g, x + 2, y - 3, 2, 3, '#4a2e1a');
  // the roof: widest at the eaves, narrowing to the ridge, outlined
  for (let k = 0; k < 4; k++){ rect(g, x - 2 + k, y - 7 - k, w + 4 - k*2, 1, o); rect(g, x - 1 + k, y - 7 - k, w + 2 - k*2, 1, roof[k < 2 ? 1 : 2]); }
  rect(g, x + 2, y - 11, Math.max(1, w - 4), 1, o);
  rect(g, x - 2, y - 6, w + 4, 1, roof[0]);
}

/* ---------------------------------------------------------------- the painted map */
export function paintRealm(seed){
  const c = document.createElement('canvas'); c.width = MAP_W; c.height = MAP_H;
  const g = c.getContext('2d'), n = valueNoise(seed), n2 = valueNoise(seed + 77), r = rng(seed + 5);
  const img = g.createImageData(MAP_W, MAP_H), D = img.data, bio = new Array(MAP_W*MAP_H);
  // ground: each biome's ramp, picked in clumps by noise so the texture reads as grass tufts and stone, never as dither
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++){
    const b = biomeAt(x, y, n); bio[y*MAP_W + x] = b;
    const t = n2(x/7, y/7, 2)*.7 + n2(x/26, y/26, 2)*.3;
    let ramp = P[b === 'farm' ? 'grass' : b], k = t < .36 ? 0 : t < .5 ? 1 : t < .66 ? 2 : 3;
    if (b === 'farm' || b === 'wood') k = Math.min(3, Math.max(0, k)); if (b === 'wood') k = Math.min(2, k);
    let col = hex(ramp[k]);
    const rv = nearRiver(x, y);
    if (rv < 4.2){ col = hex(rv < 1.4 ? P.water[2] : rv < 3 ? P.water[1] : P.water[0]); if (rv > 3.4) col = hex('#2a2418'); bio[y*MAP_W + x] = 'water'; }
    else if (rv < 6 && b !== 'peaks') col = hex(b === 'ash' ? P.ash[2] : P.grass[3]);
    for (const [lx, ly, rx, ry] of LAKES){ const e = Math.hypot((x - lx)/rx, (y - ly)/ry) + (n2(x/9, y/9, 2) - .5)*.35;
      if (e < 1){ col = hex(e < .55 ? P.water[1] : e < .9 ? P.water[0] : '#2a2418'); bio[y*MAP_W + x] = 'water'; } }
    const i = (y*MAP_W + x)*4; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const B = (x, y) => bio[Math.max(0, Math.min(MAP_H - 1, y|0))*MAP_W + Math.max(0, Math.min(MAP_W - 1, x|0))];
  // farmland: a patchwork of fields with furrows and hedgerows around the town
  for (let k = 0; k < 70; k++){ const fx = 160 + r()*360, fy = 860 + r()*250, fw = 16 + r()*26 | 0, fh = 10 + r()*18 | 0;
    if (Math.hypot(fx - TOWN.x, fy - TOWN.y) < 34 || Math.hypot(fx - HALL.x, fy - HALL.y) < 22) continue;
    let ok = true; for (let j = 0; j <= fh && ok; j += 3) for (let i = 0; i <= fw; i += 3) if (B(fx + i, fy + j) !== 'farm' || nearRiver(fx + i, fy + j) < 8) { ok = false; break; } if (!ok) continue;
    const ramp = r() < .55 ? P.field : P.field2, horiz = r() < .5;
    for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) px(g, fx + i, fy + j, ((horiz ? j : i) % 3 === 0) ? ramp[1] : ((horiz ? j : i) % 3 === 1 ? ramp[2] : ramp[2 + ((i*7 + j*3) % 5 === 0 ? 1 : 0)]));
    for (let i = -1; i <= fw; i++){ px(g, fx + i, fy - 1, '#33502a'); px(g, fx + i, fy + fh, '#2a4422'); } for (let j = 0; j < fh; j++){ px(g, fx - 1, fy + j, '#33502a'); px(g, fx + fw, fy + j, '#2a4422'); } }
  // roads: dirt tracks with a darker edge, laid before the scenery so trees and hills never sit on them
  const roadPts = [];
  for (const road of ROADS) for (let i = 0; i + 1 < road.length; i++){ const [x1, y1] = NODES[road[i]], [x2, y2] = NODES[road[i + 1]], L = Math.hypot(x2 - x1, y2 - y1);
    for (let s = 0; s <= L; s += .5){ const t = s / L, wob = Math.sin(t*Math.PI)*Math.sin(s*.06 + i)*5, nx = -(y2 - y1)/L, ny = (x2 - x1)/L;
      roadPts.push([x1 + (x2 - x1)*t + nx*wob, y1 + (y2 - y1)*t + ny*wob]); } }
  for (const [x, y] of roadPts) rect(g, Math.round(x) - 2, Math.round(y) - 1, 4, 3, P.road[0]);
  for (const [x, y] of roadPts) rect(g, Math.round(x) - 1, Math.round(y) - 1, 3, 2, P.road[2]);
  for (const [x, y] of roadPts) if (r() < .05) px(g, Math.round(x), Math.round(y), P.road[3]);
  const onRoad = (x, y, m) => roadPts.some(([a, b]) => Math.abs(a - x) < m && Math.abs(b - y) < m);
  // bridges where the roads cross the river
  for (const [x, y] of roadPts) if (nearRiver(x, y) < 1){ const X = Math.round(x), Y = Math.round(y); rect(g, X - 3, Y - 2, 7, 5, P.out); rect(g, X - 2, Y - 1, 5, 3, '#8a6a42'); rect(g, X - 2, Y - 1, 5, 1, '#b08a5a'); }
  // scenery, back to front so nearer things overlap farther ones
  const items = [];
  for (let k = 0; k < 5200; k++){ const x = r()*MAP_W, y = r()*MAP_H, b = B(x, y);
    if (b === 'water' || nearRiver(x, y) < 7 || onRoad(x, y, 6)) continue;
    if (Math.hypot(x - TOWN.x, y - TOWN.y) < 40 || Math.hypot(x - HALL.x, y - HALL.y) < 22) continue;
    if (SITES.some(s => Math.hypot(s.x - x, s.y - y) < 16)) continue;
    const dens = {wood: .9, farm: .045, marsh: .12, hills: .2, ash: .08, peaks: .5}[b]; if (r() > dens) continue;
    items.push({x: Math.round(x), y: Math.round(y), b, v: r()}); }
  items.sort((a, b) => a.y - b.y);
  for (const it of items){ const {x, y, b, v} = it;
    if (b === 'wood' || b === 'farm') tree(g, x, y, v < .3 ? P.grass : P.wood, v < .5 ? 3 : 4);
    else if (b === 'marsh'){ if (v < .5) reeds(g, x, y); else tree(g, x, y, P.marsh, 3); }
    else if (b === 'hills'){ if (v < .25) hill(g, x, y, 14 + (v*40 | 0), 6 + (v*16 | 0), P.hills); else if (v < .6) pine(g, x, y, P.wood, 6 + (v*4 | 0)); }
    else if (b === 'ash'){ if (v < .5) deadTree(g, x, y); else if (v < .7) hill(g, x, y, 12, 5, P.ash); }
    else if (b === 'peaks'){ if (v < .55) mountain(g, x, y, 22 + (v*30 | 0), 14 + (v*26 | 0), y < 260, r); else pine(g, x, y, P.wood, 5); } }
  // Greywater: houses round a square, a church, the bridge
  const T0 = TOWN, hr = rng(seed + 11), homes = [];
  for (let k = 0; k < 26; k++){ const a = hr()*Math.PI*2, d = 10 + hr()*22, x = Math.round(T0.x + Math.cos(a)*d*1.2), y = Math.round(T0.y + Math.sin(a)*d*.8);
    if (nearRiver(x, y) < 6 || homes.some(h => Math.abs(h[0] - x) < 9 && Math.abs(h[1] - y) < 7)) continue; homes.push([x, y]); }
  homes.sort((a, b) => a[1] - b[1]);
  rect(g, T0.x - 9, T0.y - 4, 18, 10, '#8f8676'); rect(g, T0.x - 8, T0.y - 3, 16, 8, '#a69c88');
  for (const [x, y] of homes) house(g, x - 3, y, hr() < .7 ? P.roof : P.roof2, hr() < .3 ? 9 : 7);
  // the church spire
  rect(g, T0.x + 14, T0.y - 22, 6, 20, P.out); rect(g, T0.x + 15, T0.y - 21, 4, 19, P.stone[2]); rect(g, T0.x + 15, T0.y - 21, 1, 19, P.stone[3]);
  for (let k = 0; k < 6; k++) rect(g, T0.x + 17 - Math.floor(k/2), T0.y - 28 + k, 1 + Math.floor(k/2)*2, 1, k === 0 ? P.out : P.roof2[1]);
  // Ironquill Hall: a small keep with towers, its gate facing the town road
  const H0 = HALL; rect(g, H0.x - 13, H0.y - 15, 26, 17, P.out); rect(g, H0.x - 12, H0.y - 14, 24, 15, P.stone[1]); rect(g, H0.x - 12, H0.y - 14, 24, 2, P.stone[3]);
  for (let i = -12; i < 12; i += 3) rect(g, H0.x + i, H0.y - 16, 2, 2, P.stone[2]);
  for (const tx of [-15, 11]){ rect(g, H0.x + tx - 1, H0.y - 22, 6, 24, P.out); rect(g, H0.x + tx, H0.y - 21, 4, 22, P.stone[2]); rect(g, H0.x + tx, H0.y - 21, 1, 22, P.stone[3]); for (let i = 0; i < 4; i += 2) rect(g, H0.x + tx + i, H0.y - 23, 1, 1, P.stone[2]); }
  rect(g, H0.x - 3, H0.y - 7, 6, 8, P.out); rect(g, H0.x - 2, H0.y - 6, 4, 7, '#2a1a10');
  return c;
}

/* ---------------------------------------------------------------- site entrances, drawn live so they can change */
const KIND = {farm: 'barrow', wood: 'barrow', marsh: 'crypt', hills: 'tower', ash: 'crypt', peaks: 'gate'};
function siteArt(g, s, x, y, state, t){
  const k = s.id === 'palewatch' ? 'tower' : s.id === 'quietbells' || s.id === 'sunless' ? 'abbey' : KIND[s.terrain], o = P.out, dim = state === 'rumour';
  const st = dim ? ['#3a3644', '#4a4656', '#5a5668', '#6a6678'] : P.stone;
  if (k === 'barrow'){ hill(g, x, y + 2, 26, 11, dim ? P.marsh : P.grass); rect(g, x - 3, y - 5, 6, 7, o); rect(g, x - 2, y - 4, 4, 6, '#140c08'); rect(g, x - 4, y - 6, 8, 1, st[2]); rect(g, x - 4, y - 5, 1, 7, st[1]); rect(g, x + 3, y - 5, 1, 7, st[1]); }
  else if (k === 'tower'){ rect(g, x - 5, y - 22, 10, 24, o); rect(g, x - 4, y - 21, 8, 22, st[1]); rect(g, x - 4, y - 21, 3, 22, st[2]); for (let i = -5; i < 5; i += 3) rect(g, x + i, y - 24, 2, 2, st[2]); rect(g, x - 1, y - 5, 3, 6, '#140c08'); rect(g, x, y - 15, 1, 2, '#ffd36a'); }
  else if (k === 'abbey'){ rect(g, x - 11, y - 12, 22, 14, o); rect(g, x - 10, y - 11, 20, 12, st[1]); rect(g, x - 10, y - 11, 20, 2, st[3]); rect(g, x - 3, y - 20, 6, 9, o); rect(g, x - 2, y - 19, 4, 8, st[2]); rect(g, x - 2, y - 5, 4, 6, '#140c08'); for (const i of [-8, 5]) rect(g, x + i, y - 8, 2, 3, '#140c08'); }
  else if (k === 'gate'){ mountainSite(g, x, y, st); }
  else { rect(g, x - 8, y - 10, 16, 12, o); rect(g, x - 7, y - 9, 14, 10, st[1]); rect(g, x - 7, y - 9, 14, 1, st[3]); for (let i = -8; i <= 6; i += 2) px(g, x + i, y - 11, o);
    rect(g, x - 9, y - 12, 18, 2, st[2]); rect(g, x - 2, y - 6, 4, 7, '#140c08'); rect(g, x - 6, y - 7, 1, 6, st[3]); rect(g, x + 5, y - 7, 1, 6, st[0]); }
}
function mountainSite(g, x, y, st){ for (let j = 0; j < 18; j++){ const half = Math.round(13*j/18); for (let i = -half; i <= half; i++) px(g, x + i, y - 18 + j, i === -half || i === half ? P.out : i < 0 ? st[2] : st[1]); }
  rect(g, x - 4, y - 8, 8, 9, P.out); rect(g, x - 3, y - 7, 6, 8, '#100808'); rect(g, x - 5, y - 9, 10, 1, st[3]); }

/* ---------------------------------------------------------------- the live map */
export class RealmMap {
  constructor(){ this.zoom = 2; this.cv = document.createElement('canvas'); this.base = null; this.seed = null; this.cam = null; this.clouds = []; this.carts = []; this.smoke = []; this.birds = []; this.rain = []; this.t = 0; this.labels = []; this.hits = []; this.dust = []; this.bubble = null; this.flash = 0; }
  ensure(g){ const s = g.realm.seed | 0; if (this.seed !== s || !this.base){ this.seed = s; this.base = paintRealm(s); } }
  pan(dx, dy){ if (!this.cam) return; this.cam[0] -= dx/this.zoom; this.cam[1] -= dy/this.zoom; this.clamp(); this.follow = false; }
  setZoom(z){ this.zoom = Math.max(1, Math.min(2, z)); this.clamp(); }
  clamp(){ if (!this.vw) return; this.cam[0] = Math.max(this.vw/2, Math.min(MAP_W - this.vw/2, this.cam[0])); this.cam[1] = Math.max(this.vh/2 - 50, Math.min(MAP_H - this.vh/2 + 22, this.cam[1])); }
  focus(x, y){ this.cam = [x, y]; this.clamp(); }
  /* the cosmetic traffic on the roads */
  tick(g, dt, hour){
    this.t += dt; const night = hour < 5 || hour >= 21;
    // carts and pilgrims come and go along the roads (fewer at night)
    if (this.carts.length < (night ? 2 : 7) && Math.random() < dt*.5){ const road = ROADS[Math.floor(Math.random()*ROADS.length)], pts = road.map(k => NODES[k]);
      const kind = Math.random() < .45 ? 'cart' : Math.random() < .6 ? 'pilgrims' : 'patrol';
      this.carts.push({pts: Math.random() < .5 ? pts : pts.slice().reverse(), f: 0, sp: (kind === 'cart' ? 2.2 : 3)/Math.max(60, plen(pts)), kind, col: ['#a03a2a', '#3a6aa0', '#6a3a90', '#c08a2a'][Math.floor(Math.random()*4)]}); }
    // in a downpour or a storm the roads all but stop: carts pull over, pilgrims shelter under the trees; in rain they slow
    const W0 = weatherAt(g), pace = W0.shelter ? .3 : W0.k === 'rain' ? .8 : 1;
    for (const c of this.carts) c.f += c.sp*dt*6*pace; this.carts = this.carts.filter(c => c.f < 1);
    // clouds drift east with the wind; more of them in bad weather
    const W = weatherAt(g), want = W.k === 'clear' ? 3 : W.k === 'cloud' ? 9 : W.k === 'fog' ? 5 : 12;
    if (this.clouds.length < want && Math.random() < dt*.4) this.clouds.push(makeCloud(Math.random() < .5 && this.clouds.length < 2 ? Math.random()*MAP_W : -80, Math.random()*MAP_H, W.k));
    for (const c of this.clouds) c.x += dt*(W.k === 'storm' ? 9 : 4); this.clouds = this.clouds.filter(c => c.x < MAP_W + 80);
    // chimney smoke over Greywater, rising and fading
    if (Math.random() < dt*3) this.smoke.push({x: TOWN.x - 14 + Math.random()*28, y: TOWN.y - 8 - Math.random()*8, t: 0});
    for (const s of this.smoke){ s.t += dt; s.y -= dt*4; s.x += dt*2.5; } this.smoke = this.smoke.filter(s => s.t < 4);
    // birds over the woods by day
    if (!night && this.birds.length < 2 && Math.random() < dt*.05) this.birds.push({x: -10, y: 500 + Math.random()*400, vx: 12 + Math.random()*8, n: 3 + Math.floor(Math.random()*4), ph: Math.random()*6});
    for (const b of this.birds) b.x += b.vx*dt; this.birds = this.birds.filter(b => b.x < MAP_W + 20);
    // rain
    if (W.k === 'rain' || W.k === 'storm'){ const n = W.k === 'storm' ? 18 : [0, 4, 8, 16][W.sev || 2]; for (let k = 0; k < n; k++) this.rain.push({x: Math.random()*(this.vw || 400), y: -4, v: (W.shelter ? 220 : 160) + Math.random()*60, len: W.shelter ? 5 : W.sev === 1 ? 2 : 3}); }
    for (const d of this.rain) d.y += d.v*dt; this.rain = this.rain.filter(d => d.y < (this.vh || 900));
    if (W.k === 'storm' && Math.random() < dt*.08) this.flash = .25; this.flash = Math.max(0, this.flash - dt);
    for (const d of this.dust) d.t += dt; this.dust = this.dust.filter(d => d.t < .9);
  }
  /* draw the map into the world canvas; k converts world px to UI px for the labels */
  draw(out, g, VW, VH, now){
    const z = this.zoom, vw = Math.ceil(VW / z), vh = Math.ceil(VH / z);
    if (this.cv.width !== vw || this.cv.height !== vh){ this.cv.width = vw; this.cv.height = vh; }
    const c = this.cv.getContext('2d'); c.imageSmoothingEnabled = false;
    this.ensure(g); this.vw = vw; this.vh = vh;
    const pa = partyAt(g); let party = null;
    if (pa){ const [x, y, dx, dy] = along(pa.back ? pa.p.slice().reverse() : pa.p, pa.f); party = {x, y, dx, dy}; }
    if (!this.cam){ const T = g.realm.trip, s = T && T.site && SITES.find(q => q.id === T.site); this.cam = party ? [party.x, party.y] : s ? [(s.x + HALL.x)/2, (s.y + HALL.y)/2] : [HALL.x + 40, HALL.y - 160]; this.follow = !!party; }
    if (party && this.follow){ this.cam[0] += (party.x - this.cam[0])*.05; this.cam[1] += (party.y - this.cam[1])*.05; }
    this.clamp();
    const ox = Math.round(this.cam[0] - vw/2), oy = Math.round(this.cam[1] - vh/2), S = (x, y) => [Math.round(x - ox), Math.round(y - oy)];
    c.fillStyle = '#0c0a12'; c.fillRect(0, 0, vw, vh);
    c.drawImage(this.base, -ox, -oy);
    const t = now, hour = ((g.clock || 0) % DAY) / HOUR, night = hour < 5 || hour >= 21, dusk = (hour >= 18 && hour < 21) || (hour >= 5 && hour < 7);
    // the river glints
    for (let i = 0; i < 26; i++){ const k = (i*.618 + t*.03) % 1, seg = Math.floor(k*(RIVER.length - 1)), f = (k*(RIVER.length - 1)) % 1, [x1, y1] = RIVER[seg], [x2, y2] = RIVER[seg + 1];
      const [sx, sy] = S(x1 + (x2 - x1)*f, y1 + (y2 - y1)*f); if (Math.sin(t*3 + i) > .3){ c.fillStyle = '#9cc4e4'; c.fillRect(sx - 1, sy, 2, 1); } }
    // sites: the entrance, then a marker of its state
    this.labels = []; this.hits = [];
    const R = g.realm, T = R.trip;
    for (const s of SITES){ const st = R.sites[s.id]; if (!st) continue; const [x, y] = S(s.x, s.y); if (x < -40 || x > vw + 40 || y < -50 || y > vh + 30) continue;
      siteArt(c, s, x, y, st.state, t);
      const why = blocked(g, s), here = T && T.site === s.id && T.phase !== 'home';
      if (st.state === 'charted' && st.clears){ c.fillStyle = P.out; c.fillRect(x + 7, y - 20, 1, 14); c.fillStyle = '#1e2a5a'; c.fillRect(x + 8, y - 20, 6, 4); c.fillStyle = '#e8b04a'; c.fillRect(x + 8, y - 17, 6, 1); if (Math.sin(t*4 + s.x) > 0) c.fillRect(x + 13, y - 19, 1, 2); }
      if (st.grown && Math.sin(t*3) > -.2) glow(c, x, y - 6, 18, '230,70,50', .25 + .1*Math.sin(t*3));
      if (here && T.phase === 'delve') glow(c, x, y - 6, 22, '255,200,90', .35 + .15*Math.sin(t*5));
      this.labels.push({x, y: y + 4, text: st.state === 'rumour' ? 'Rumoured site' : s.name, grade: s.grade, lv: siteLevel(g, s), why, rumour: st.state === 'rumour', here, deathmark: s.grade >= 3, grown: st.grown});
      this.hits.push({id: s.id, x: x - 16, y: y - 24, w: 32, h: 34}); }
    // the town and the hall
    { const [x, y] = S(TOWN.x, TOWN.y); this.labels.push({x, y: y + 12, text: 'GREYWATER', town: true}); this.hits.push({id: 'town', x: x - 30, y: y - 26, w: 60, h: 40}); }
    { const [x, y] = S(HALL.x, HALL.y); this.labels.push({x, y: y + 6, text: `${(g.name || 'Ironquill').toUpperCase()} HALL`, town: true}); this.hits.push({id: 'hall', x: x - 20, y: y - 24, w: 40, h: 30});
      c.fillStyle = P.out; c.fillRect(x - 1, y - 32, 1, 12); c.fillStyle = '#1e2a5a'; c.fillRect(x, y - 32, 7, 5); c.fillStyle = '#e8b04a'; c.fillRect(x + 2, y - 31, 3, 3); }
    // carts, pilgrims, patrols and other parties on the roads
    for (const cv of this.carts){ const [wx, wy, dx] = along(cv.pts, cv.f), [x, y] = S(wx, wy); if (x < -10 || x > vw + 10 || y < -10 || y > vh + 10) continue; const fl = dx < 0;
      if (cv.kind === 'cart'){ c.fillStyle = P.out; c.fillRect(x - 4, y - 4, 9, 5); c.fillStyle = '#8a6a42'; c.fillRect(x - 3, y - 3, 5, 3); c.fillStyle = '#d8ccb0'; c.fillRect(x - 3, y - 5, 5, 2); c.fillStyle = '#6a4a2a'; c.fillRect(x + (fl ? -6 : 3), y - 3, 3, 2); c.fillStyle = P.out; c.fillRect(x - 2, y + 1, 1, 1); c.fillRect(x + 2, y + 1, 1, 1); }
      else { const n = cv.kind === 'pilgrims' ? 3 : cv.kind === 'patrol' ? 2 : 4; for (let i = 0; i < n; i++){ const bx = x + (fl ? i : -i)*3, bob = Math.sin(t*8 + i) > 0 ? 1 : 0; c.fillStyle = P.out; c.fillRect(bx - 1, y - 5 - bob, 3, 6); c.fillStyle = cv.kind === 'pilgrims' ? '#cfc4a8' : cv.kind === 'patrol' ? '#9aa0b0' : cv.col; c.fillRect(bx, y - 4 - bob, 1, 4); c.fillStyle = '#e8c8a0'; c.fillRect(bx, y - 5 - bob, 1, 1); } } }
    // the other guilds' parties, on their way to a site or home again, under their own banners
    for (const q of (R.rivals ? R.rivals.list : [])){ if (!q.alive || !q.trip) continue; const at = rivalAt(g, q); if (!at || at.phase === 'in') continue;
      const s = siteById(q.trip.site); let path = q._path && q._pk === q.trip.start ? q._path : null;
      if (!path){ path = route(q.home, s.node).concat([[s.x, s.y]]); Object.defineProperty(q, '_path', {value: path, writable: true, enumerable: false, configurable: true}); Object.defineProperty(q, '_pk', {value: q.trip.start, writable: true, enumerable: false, configurable: true}); }
      const [wx, wy, ddx] = along(at.phase === 'back' ? path.slice().reverse() : path, at.f), [x, y] = S(wx, wy); if (x < -12 || x > vw + 12 || y < -20 || y > vh + 10) continue;
      const fl = ddx < 0, [c1, c2] = q.banner.cols, n = Math.min(4, q.heroes.length);
      for (let i = 0; i < n; i++){ const bx = x + (fl ? i : -i)*4, bob = Math.sin(t*8 + i + q.id) > 0 ? 1 : 0;
        c.fillStyle = P.out; c.fillRect(bx - 1, y - 8 - bob, 4, 9); c.fillStyle = i ? '#8a8494' : c1; c.fillRect(bx, y - 6 - bob, 2, 4); c.fillStyle = '#e8c8a0'; c.fillRect(bx, y - 8 - bob, 2, 2); }
      c.fillStyle = P.out; c.fillRect(x + (fl ? -1 : 2), y - 16, 1, 10); c.fillStyle = c1; c.fillRect(x + (fl ? -5 : 3), y - 16, 4, 4); c.fillStyle = c2; c.fillRect(x + (fl ? -4 : 4), y - 15, 2, 1); }
    // the guild's squads, under their own pennants, on the road to their contracts or home again
    for (const q of (g.squads && g.squads.list) || []){ const at = squadAt(g, q); if (!at || at.phase === 'delve' || !q.trip.path) continue;
      const p = q.trip.path, [wx, wy, ddx0] = q.trip.recalled ? along(p, (at.f0 || 0)*(1 - at.f)) : along(at.back ? p.slice().reverse() : p, at.f), ddx = q.trip.recalled ? -ddx0 : ddx0, [x, y] = S(wx, wy);
      if (x < -12 || x > vw + 12 || y < -20 || y > vh + 10) continue;
      const fl = ddx < 0, [c1, c2] = q.cols, n = Math.min(4, (q.trip.party || q.members).length);
      for (let i = 0; i < n; i++){ const bx = x + (fl ? i : -i)*4, bob = Math.sin(t*8 + i + q.id*1.3) > 0 ? 1 : 0;
        c.fillStyle = P.out; c.fillRect(bx - 1, y - 8 - bob, 4, 9); c.fillStyle = i ? '#9a8a6a' : c1; c.fillRect(bx, y - 6 - bob, 2, 4); c.fillStyle = '#e8c8a0'; c.fillRect(bx, y - 8 - bob, 2, 2); }
      c.fillStyle = P.out; c.fillRect(x + (fl ? -1 : 2), y - 16, 1, 10); c.fillStyle = '#1e2a5a'; c.fillRect(x + (fl ? -5 : 3), y - 16, 4, 3); c.fillStyle = c1; c.fillRect(x + (fl ? -5 : 3), y - 13, 4, 2); c.fillStyle = c2; c.fillRect(x + (fl ? -4 : 4), y - 15, 2, 1); }
    // the Company at rest away from the hall: a camp by the site, its fire and its banner
    if (T && T.phase === 'home' && T.place && T.place !== 'hall' && T.place !== 'town'){ const s = siteById(T.place); if (s){ const [x0, y0] = S(s.x, s.y), x = x0 - 14, y = y0 + 12;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x - 7, y + 1, 22, 2);
      c.fillStyle = P.out; c.fillRect(x - 6, y - 7, 11, 8); c.fillStyle = '#c8b48a'; for (let i = 0; i < 5; i++) c.fillRect(x - 5 + i, y - 1 - i, 9 - 2*i, 1); c.fillStyle = '#5a4a34'; c.fillRect(x - 1, y - 3, 1, 3);
      const fx = x + 10, fy = y; c.fillStyle = '#4a3020'; c.fillRect(fx - 2, fy, 5, 1); c.fillStyle = Math.sin(t*12) > 0 ? '#ffb040' : '#ff7a2a'; c.fillRect(fx - 1, fy - 2, 3, 2); c.fillStyle = '#ffe08a'; c.fillRect(fx, fy - 3 - (Math.sin(t*9) > .3 ? 1 : 0), 1, 1);
      glow(c, fx, fy - 2, 10, '255,170,80', night ? .5 : .25);
      c.fillStyle = P.out; c.fillRect(x + 6, y - 16, 1, 16); c.fillStyle = '#1e2a5a'; c.fillRect(x + 7, y - 16, 6, 5); c.fillStyle = '#e8b04a'; c.fillRect(x + 8, y - 15, 4, 1); c.fillRect(x + 9, y - 13, 2, 1);
      ((T.party) || []).slice(0, 4).forEach((nm, i) => { const h = g.heroes[nm]; if (!h) return; const bx = fx - 6 + i*4 - (i > 1 ? 10 : 0), by = fy + (i > 1 ? 4 : -4), cols = {knight: '#d8d0e0', ranger: '#4f8a3a', mage: '#6a4ab0', cleric: '#e8d070'};
        c.fillStyle = P.out; c.fillRect(bx - 1, by - 6, 4, 7); c.fillStyle = cols[h.cls] || '#ccc'; c.fillRect(bx, by - 4, 2, 4); c.fillStyle = '#f0d0b0'; c.fillRect(bx, by - 6, 2, 2); });
      this.labels.push({x: x0 - 8, y: y + 18, text: 'THE COMPANY', town: true}); } }
    // the guild's party: four walkers in their colours, the knight carrying the banner, dust at their heels
    if (party){ const [x, y] = S(party.x, party.y), fl = party.dx < 0, cols = {knight: '#d8d0e0', ranger: '#4f8a3a', mage: '#6a4ab0', cleric: '#e8d070'};
      const names = (T && T.party) || []; glow(c, x, y - 4, 16, '255,210,120', .25);
      if (Math.random() < .3) this.dust.push({x: party.x - (fl ? -4 : 4), y: party.y, t: 0});
      for (const d of this.dust){ const [dx2, dy2] = S(d.x, d.y); c.globalAlpha = .5*(1 - d.t/.9); c.fillStyle = '#b8a07a'; c.fillRect(dx2, dy2 - Math.round(d.t*3), 2, 1); } c.globalAlpha = 1;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - (fl ? 1 : 14), y + 1, 17, 2);
      names.forEach((nm, i) => { const h = g.heroes[nm]; if (!h) return; const bx = x + (fl ? i : -i)*5, bob = Math.sin(t*9 + i*1.7) > 0 ? 1 : 0, step = Math.sin(t*9 + i*1.7) > 0;
        c.fillStyle = P.out; c.fillRect(bx - 1, y - 10 - bob, 5, 11); c.fillStyle = cols[h.cls] || '#ccc'; c.fillRect(bx, y - 7 - bob, 3, 5); c.fillStyle = '#f0d0b0'; c.fillRect(bx, y - 9 - bob, 3, 2);
        c.fillStyle = '#2a1e16'; c.fillRect(bx + (step ? 0 : 2), y - 2, 1, 2);
        if (i === 0){ c.fillStyle = P.out; c.fillRect(bx + (fl ? -1 : 3), y - 20 - bob, 1, 14); c.fillStyle = '#1e2a5a'; c.fillRect(bx + (fl ? -7 : 4), y - 20 - bob, 6, 5); c.fillStyle = '#e8b04a'; c.fillRect(bx + (fl ? -6 : 5), y - 19 - bob, 4, 1); c.fillRect(bx + (fl ? -5 : 6), y - 17 - bob, 2, 1); } });
      this.partyPos = [x, y]; } else this.partyPos = null;
    // cloud shadows on the ground, then the clouds
    for (const cl of this.clouds){ const [x, y] = S(cl.x, cl.y); c.globalAlpha = .16; c.drawImage(cl.shadow, x - cl.w/2 + 16, y - cl.h/2 + 22); c.globalAlpha = 1; }
    // birds
    for (const b of this.birds) for (let i = 0; i < b.n; i++){ const [x, y] = S(b.x - i*5, b.y + (i % 2)*4 + i*2), w = Math.sin(t*10 + b.ph + i) > 0; c.fillStyle = '#1a1420'; c.fillRect(x - 2, y - (w ? 1 : 0), 2, 1); c.fillRect(x + 1, y - (w ? 1 : 0), 2, 1); c.fillRect(x, y, 1, 1); }
    // chimney smoke
    for (const s of this.smoke){ const [x, y] = S(s.x, s.y); c.globalAlpha = Math.max(0, .45*(1 - s.t/4)); c.fillStyle = '#c8c2c8'; const z = 1 + Math.floor(s.t*.8); c.fillRect(x, y, z, z); } c.globalAlpha = 1;
    // the hour: night is dark and blue, dusk and dawn are warm; lit windows in town at night
    const dark = night ? .55 : dusk ? .22 : 0;
    if (dark){ c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = night ? `rgba(60,70,130,${1})` : 'rgba(230,150,110,1)'; c.globalAlpha = dark; c.fillRect(0, 0, vw, vh); c.restore(); }
    if (night || dusk){ const [x, y] = S(TOWN.x, TOWN.y); for (let i = 0; i < 9; i++){ const a = i*2.39, d = 8 + (i*7) % 22, wx = x + Math.round(Math.cos(a)*d*1.2), wy = y + Math.round(Math.sin(a)*d*.8) - 3; c.fillStyle = '#ffd36a'; c.fillRect(wx, wy, 1, 1); glow(c, wx, wy, 6, '255,190,90', night ? .45 : .2); }
      const [hx, hy] = S(HALL.x, HALL.y); glow(c, hx, hy - 6, 14, '255,170,80', night ? .4 : .2);
      if (party) glow(c, this.partyPos[0], this.partyPos[1] - 6, 14, '255,170,80', .45); }
    for (const cl of this.clouds){ const [x, y] = S(cl.x, cl.y); c.globalAlpha = cl.a; c.drawImage(cl.img, x - cl.w/2, y - cl.h/2); c.globalAlpha = 1; }
    // weather over everything
    const W = weatherAt(g);
    if (W.k === 'fog'){ c.fillStyle = 'rgba(190,196,210,.22)'; c.fillRect(0, 0, vw, vh); }
    if (W.k === 'storm'){ c.fillStyle = 'rgba(20,24,40,.25)'; c.fillRect(0, 0, vw, vh); }
    if (W.shelter){ c.fillStyle = 'rgba(20,26,44,.16)'; c.fillRect(0, 0, vw, vh); }
    if (this.rain.length){ c.fillStyle = W.shelter ? 'rgba(170,190,230,.62)' : 'rgba(170,190,230,.5)'; for (const d of this.rain){ const L = d.len || 3; for (let j = 0; j < L; j++) c.fillRect(Math.round(d.x - j*(W.shelter ? .4 : .15)), Math.round(d.y - j), 1, 1); } }
    if (this.flash > 0){ c.fillStyle = `rgba(230,235,255,${this.flash*1.6})`; c.fillRect(0, 0, vw, vh); }
    // the edge of what the guild knows: the far north lies under cloud until the Map Room charts it
    const known = Math.max(...SITES.filter(s => R.sites[s.id]).map(s => s.grade)), edgeY = (SITES.filter(s => s.grade === Math.min(8, known + 1)).reduce((a, s) => Math.max(a, s.y), 0) || 0) + 30;
    if (known < 8){ const [, ey] = S(0, edgeY); this.fogY = ey;
      if (ey > 0){ if (!this.fog) this.fog = makeFog(); const fh = this.fog.height;
        for (let fy = ey - fh; fy > -fh; fy -= fh - 40) for (let fx = -((ox*.6) % 160) - 160; fx < vw; fx += 160) c.drawImage(this.fog, Math.round(fx + Math.sin(t*.1 + fy)*6), Math.round(fy), 160, fh);
        c.fillStyle = 'rgba(16,14,24,.55)'; c.fillRect(0, 0, vw, Math.max(0, ey - fh + 30)); } }
    // labels for the UI layer: sites, town, the party's road event
    const ev = T && T.lastEvent; if (party && ev && (g.clock || 0) - ev.at < HOUR*1.2) this.labels.push({x: this.partyPos[0], y: this.partyPos[1] - 22, text: ev.text, bubble: true});
    // onto the world canvas at the zoom; labels and tap targets follow it
    out.imageSmoothingEnabled = false; out.drawImage(this.cv, 0, 0, vw*z, vh*z);
    for (const l of this.labels){ l.x *= z; l.y *= z; } for (const h of this.hits){ h.x *= z; h.y *= z; h.w *= z; h.h *= z; }
  }
}
/* the edge of the known world: a band of grey cloud, dark above and breaking up below */
function makeFog(){
  const w = 160, h = 90, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), n = valueNoise(991);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const v = n(x/18, y/14, 3)*.6 + n((x + 160)/40, y/30, 2)*.4, edge = y / h;
    const a = Math.max(0, Math.min(1, (1 - edge)*1.6 - .3 + (v - .5)*1.2)); if (a <= .05) continue;
    const tone = v > .58 ? '#5a5668' : v > .45 ? '#3e3a4c' : '#2a2636'; g.globalAlpha = a > .7 ? 1 : a > .4 ? .8 : .55; g.fillStyle = tone; g.fillRect(x, y, 1, 1); }
  return c;
}
const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/* a soft-edged pixel cloud: stacked circles, two tones, a separate dark copy for its shadow */
/* a cloud, drawn the way pixel artists draw them (the user's reference, 28 Oct): compact, never a long sausage, about
   twice as wide as tall. One big dome sits off-centre, smaller puffs step down on either side, and a low tapering wisp
   trails off one end; the base is flat. Crisp edges and few tones: a white body, a pale shade band along the base, and
   thin curl lines where one puff sits in front of another. Rain clouds are the same shapes in light grey, storm clouds
   in dark grey, each with rain hanging beneath in soft shafts */
export function makeCloud(x, y, k){
  const storm = k === 'storm', wet = k === 'rain' || storm, R = Math.random;
  const w = (storm ? 70 + R()*40 : wet ? 56 + R()*34 : 40 + R()*44) | 0, ch = Math.round(w*(.42 + R()*.12));
  const shaft = wet ? (storm ? 22 : 15) : 0, h = ch + shaft, base = ch - 2;
  const img = document.createElement('canvas'), sh = document.createElement('canvas'); img.width = sh.width = w; img.height = sh.height = h;
  const g = img.getContext('2d'), s = sh.getContext('2d');
  // the dome first (furthest back), then the side puffs stepping down, then the wisp and the front puffs low along the base
  const P = [], domeX = w*(.42 + R()*.16), domeR = Math.min(ch*(.52 + R()*.08), w*.27), left = R() < .5;
  P.push([domeX, base - domeR*.82, domeR, 0]);
  // side puffs step down, each overlapping the last by about half, all resting on the flat base
  for (const dir of [-1, 1]){ let cx = domeX, r = domeR;
    for (let i = 0; i < 3; i++){ let r2 = r*(.62 + R()*.12); const nx = cx + dir*(r*.55 + r2*.45); r2 = Math.min(r2, nx - 1, w - 2 - nx); if (r2 < 3) break; cx = nx; r = r2; P.push([cx, base - r*.7, r, i === 0 ? 1 : 0]); } }      // shrink to fit rather than stop, so the dome never stands alone
  // a low wisp trailing off one end, joined to the last puff on that side
  const end = P.filter(q => left ? q[0] < domeX : q[0] > domeX).sort((a, b) => left ? a[0] - b[0] : b[0] - a[0])[0] || P[0], tw = w*(.18 + R()*.1);
  for (let i = 0; i < 4; i++){ const t = (i + 1)/4, r = Math.max(3, end[2]*(.55 - t*.3)), x = end[0] + (left ? -1 : 1)*(end[2]*.5 + t*tw*.8); if (x - r < 1 || x + r > w - 2) break; P.push([x, base - r*.5, r, 0]); }
  // one or two puffs low in front, the ones that carry a curl line
  for (let i = 0; i < 1 + (w > 70 ? 1 : 0); i++){ const r = ch*(.24 + R()*.08); P.push([domeX + (R() - .5)*w*.35, base - r*.55, r, 1]); }
  for (const q of P) q[2] = Math.max(2, Math.min(q[2], q[0] - 1, w - 2 - q[0], q[1] - 1));
  const C = storm ? {body: '#8a8ca2', band: '#6e7088', line: '#5a5c74', rain: '#5e6078'} : wet ? {body: '#d4d8e2', band: '#b6bccb', line: '#9ea5b8', rain: '#98a0b4'} : {body: '#ffffff', band: '#e4ebf2', line: '#c9d6e2', rain: null};
  const inside = (px, py, upto) => { for (let i = 0; i < upto; i++){ const [cx, cy, r] = P[i]; if ((px - cx)**2 + (py - cy)**2 < r*r) return true; } return false; };
  for (let py = 0; py <= base; py++) for (let px = 0; px < w; px++){
    let top = -1; for (let i = P.length - 1; i >= 0; i--){ const [cx, cy, r] = P[i]; if ((px + .5 - cx)**2 + (py + .5 - cy)**2 < r*r){ top = i; break; } }
    if (top < 0) continue;
    const [cx, cy, r] = P[top], d = Math.hypot(px + .5 - cx, py + .5 - cy);
    // a curl line: a short arc on the upper left of a puff that sits in front of another one (only a few puffs carry one)
    const ang = Math.atan2(py + .5 - cy, px + .5 - cx), curl = P[top][3] && d > r - 1.1 && ang > -2.5 && ang < -1.1 && inside(px, py - 1, top);
    g.fillStyle = curl ? C.line : py >= base - Math.max(2, Math.round(ch*.16)) ? C.band : C.body; g.fillRect(px, py, 1, 1);
    s.fillStyle = '#000'; s.fillRect(px, py, 1, 1); }
  // rain hanging beneath in soft grey shafts, thinning towards the ground
  if (wet){ const Bm = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    for (let px = 4; px < w - 4; px++){ const band = Math.sin(px*.23 + w) + Math.sin(px*.07 + 1.3); if (band < (storm ? -.6 : .1)) continue;
      for (let py = base + 1; py < h; py++){ const f = (py - base)/shaft, th = Bm[py & 3][px & 3]/16; if (th < (1 - f)*(storm ? .55 : .4) && (px + py*2) % 3 === 0){ g.fillStyle = C.rain; g.fillRect(px - Math.round(f*3), py, 1, 1); } } } }
  return {x, y, w, h, img, shadow: sh, a: storm ? .95 : wet ? .92 : .9};
}
