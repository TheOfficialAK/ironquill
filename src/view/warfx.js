/* The Ashfall War's field come alive (the user, 1 Dec: "smoke, ash, etc that makes the entire view feel and come alive ...
   watch for extra redraws that may cause FPS drops"), view only: it reads the field (sim/warfield.js) and the war, never
   writes them.
   - Still and baked once: craters where stones and fire landed, scorch, churned earth, spent arrows and bolts, dropped
     shields, helms, broken shafts and fallen banners, painted into the ground's own chunks the first time each is drawn
     (dressChunk); a chunk the ground painter lets go is dressed again when it comes back.
   - Standing, as 3D models with their shadows (view/propart.js): wrecked and burned wagons, what the fire left of a rider,
     the realm's camp of tents behind the lines (some burned), stores by the engines; Highmoor's own curtain wall in stone,
     whole from end to end but for its gate, the gate itself, and the town's houses behind it, some burning (view/buildart.js
     painted once each, one a frame).
   - Moving, from a handful of cached sprites, no canvas made a frame: smoke rising in columns from every fire and leaning
     with the wind, ash drifting down over the field, embers rising, flames, a heat shimmer and each fire's warm light; the
     counts by the battery saver (view/quality.js), fewer while it is on.
   - The war's own marks as it goes: scorch along his fire's line, torn earth where he lands, the ground a broken company
     left (a ring of marks, WFX.marks at most). */
import { art } from './propart.js';
import { makeSpec, painted, isPainted, shadeOf } from './buildart.js';
import { PLACES } from '../sim/world.js';
import { QUALITY } from './quality.js';
import { hashSeed } from '../sim/rng.js';
import { G as GK } from '../sim/warfield.js';

/* how each of the field's things is drawn (view/warview.js prop, wall; view/warart.js): a 3D model by name (its shadow cast
   by the ray-caster), 'wall' the war's own wall art with its cast shadow, 'engine' the war's engine art with its shadow,
   'sprite' a lit sprite with its cast shadow (gfx/depth.js); tools/police/warfx.mjs holds every kind to one */
export const FIELD_ART = {palisade: 'wall', wagon: 'wall', tower: 'tower', gatehouse: 'tower', brazier: 'firepit', tree: 'oak', stakes: 'chevaux', standard: 'bannerpole',
  trebuchet: 'engine', ballista: 'engine', ruin: 'sprite', stump: 'sprite', boulder: 'sprite', charred: 'sprite'};
export const WFX = {craters: 150, scorch: 260, churn: 170, arrows: 220, debris: 190, banners: 22, marks: [50, 100],
  smoke: [7, 10], cols: [6, 10], ash: [70, 110], embers: [5, 10], houseRows: 2};
const TW = 16, TH = 8, iso = (x, y) => [(x - y)*TW, (x + y)*TH];
const rr = (s, i, k = 0) => (hashSeed('wfx', s, i, k) % 10000)/10000;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/* ------------------------------------------------------------ the decals, pixel by pixel, each its own canvas, cached */
const DEC = new Map();
function pix(w, h, fn){ const c = mk(w, h), q = c.getContext('2d'), im = q.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const p = fn(x, y); if (!p) continue; const i = (y*w + x)*4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] == null ? 255 : p[3]; }
  q.putImageData(im, 0, 0); return c; }
/* smooth value noise on a coarse lattice (nz at its corners, eased between) */
const vnoise = (x, y, s) => { const x0 = Math.floor(x), y0 = Math.floor(y); let fx = x - x0, fy = y - y0; fx = fx*fx*(3 - 2*fx); fy = fy*fy*(3 - 2*fy);
  const a = nz(x0, y0, s), b = nz(x0 + 1, y0, s), c = nz(x0, y0 + 1, s), d = nz(x0 + 1, y0 + 1, s); return a + (b - a)*fx + (c - a)*fy + (a - b - c + d)*fx*fy; };
const nz = (x, y, s) => ((Math.imul(x + 31*s, 73856093) ^ Math.imul(y + 17*s, 19349663)) >>> 0) % 1000/1000;
/* a crater: its shape a height worked out over the ground (a bowl, a rim of thrown earth, no two edges alike) and lit from
   the upper left like everything on the field: the far wall catches the light, the near one lies in shade, the rim is lit
   on its outer left. Six earth tones with a dither between, so it reads as dug ground and never as rings (iq-m5-452) */
const EARTH = [[38, 30, 26], [58, 45, 35], [80, 62, 45], [104, 82, 58], [130, 105, 74], [158, 131, 94]];
function crater(v){ const R = 9 + v*2.6, W = Math.ceil(R*7.6), H = Math.ceil(R*3.8), cx = W/2, cy = H/2, wet = v === 2;
  const dist = (x, y) => { const dx = (x - cx)/(R*2), dy = (y - cy)/R, t = Math.atan2(dy, dx); return Math.hypot(dx, dy)*(1 + .13*Math.sin(t*2 + v*1.7) + .08*Math.sin(t*5 + v*3.1) + (vnoise(x*.09, y*.18, 9 + v) - .5)*.3); };
  const ease = f => f*f*(3 - 2*f), high = d => d < .22 ? -1 : d < .82 ? -1 + 1.4*ease((d - .22)/.6) : d < 1.3 ? .4*(1 - ease((d - .82)/.48)) : 0, at = (x, y) => high(dist(x, y))*R*.62 + (vnoise(x*.13, y*.26, 21 + v) - .5)*1.7;
  return pix(W, H, (x, y) => { const d = dist(x, y) + (vnoise(x*.4, y*.7, 41 + v) - .5)*.12, n = nz(x, y, v), dt = (((x & 1)*2 + (y & 1)*3) % 4)/4 - .375; if (d > 1.42) return d < 1.8 && n > .955 ? [...EARTH[n > .98 ? 4 : 2], 235] : null;
    if (d > 1 && n < (d - 1)*2.6) return null; if (wet && d < .4) return dist(x, y - 2) > .4 ? [118, 132, 138, 255] : vnoise(x*.3, y*.9, 5) > .66 ? [86, 102, 112, 255] : [50, 62, 72, 255];
    const lx = at(x + 1, y) - at(x - 1, y), ly = at(x, y + 1) - at(x, y - 1), l = 2.7 + lx*1.5 + ly*.62 - (d < .5 ? (.5 - d)*1.8 : 0) + dt*.9 + (n > .9 ? .7 : n < .08 ? -.7 : 0);
    return [...EARTH[Math.max(0, Math.min(5, Math.round(l)))], 255]; }); }
/* a length of ditch along the works: its floor dark and wet, the far side cut earth in the light, spoil on the near lip;
   the ends run out raggedly, and each length laps the next */
function ditch(v){ const n = 5, W = n*16 + 34, H = n*8 + 26;
  return pix(W, H, (x, y) => { const u = (x - 17)/(n*16), cy = 13 + u*n*8, w = 6.4 + vnoise(x*.11, v*7, 31)*3.4, e = (y - cy + (vnoise(x*.3, y*.4, 33 + v) - .5)*2.6)/w, q = nz(x, y, 51 + v), end = Math.min(u + .16, 1.16 - u)*9; if (end < q*.9 + vnoise(x*.4, y*.4, 3 + v)*.7) return null;
    if (e < -1.25 || e > 1.6) return null; if (e < -1) return q < .5 ? null : [...EARTH[3], 255]; if (e < -.45) return [...EARTH[q > .8 ? 5 : e < -.75 ? 4 : 3], 255]; if (e < -.15) return [...EARTH[2], 255];
    if (e < .5) return vnoise(x*.16, y*.5, 60 + v) > .6 ? (e > .3 ? [74, 86, 92, 255] : [46, 52, 58, 255]) : [...EARTH[q > .85 ? 1 : 0], 255]; if (e < .85) return [...EARTH[1], 255];
    return e < 1.2 ? [...EARTH[q > .7 ? 5 : 4], 255] : q > (e - 1.1)*2 ? [...EARTH[3], 235] : null; }); }
/* scorch: burned earth char-black at its heart, browning and breaking up at its edge, a grey of ash in flecks */
function scorch(v){ const R = 8 + v*5, W = R*4 + 4, H = R*2 + 4, cx = W/2, cy = H/2;
  return pix(W, H, (x, y) => { const dx = (x - cx)/(R*2), dy = (y - cy)/R, n = nz(x, y, 40 + v), d = Math.hypot(dx, dy) + (n - .5)*.35;
    if (d > 1) return null; if (n > .96 && d < .6) return [150, 146, 140, 210];
    const a = d < .6 ? 215 : Math.round(215*(1 - (d - .6)/.4));
    return d < .45 ? [40 + n*6, 33 + n*5, 28 + n*4, a] : [70 + n*8, 52 + n*6, 34 + n*4, a]; }); }
/* churned earth: ruts and hoof-torn mud along a line, wet in its hollows */
function churn(v){ const n = 4 + v % 3, W = n*16 + 24, H = n*8 + 20, side = v % 2;      /* (a cart's two ruts along the ground's own lines, printed over by feet, running out at both ends) */
  return pix(W, H, (X, y) => { const x = side ? W - 1 - X : X, u = (x - 12)/(n*16), e = y - 10 - u*n*8 + (vnoise(x*.12, v*5, 71) - .5)*5, q = nz(x, y, 70 + v), end = Math.min(u + .12, 1.12 - u)*4; if (end < q) return null;
    const rut = Math.min(Math.abs(e + 3.4), Math.abs(e - 3.4)); if (rut < 1) return vnoise(x*.2, y*.5, 74 + v) > .62 ? [66, 74, 80, 220] : [56, 44, 34, 225]; if (rut < 2 && e > 0 === e > 3.4) return q > .6 ? [118, 95, 66, 190] : null;
    return Math.abs(e) < 7 && q > .66 + Math.abs(e)*.04 ? [84, 66, 46, 190] : null; }); }
/* spent arrows and bolts stuck in the earth: shafts at their angles, pale fletching, a short shadow each */
function arrows(v){ const W = 30, H = 22, n = 3 + v % 4, c = mk(W, H), q = c.getContext('2d');
  for (let i = 0; i < n; i++){ const x = 4 + nz(i, v, 3)*22, y = 10 + nz(v, i, 5)*10, lean = (nz(i, i, v) - .5)*5, len = 6 + nz(i, v, 9)*3, bolt = v % 5 === 0;
    q.fillStyle = 'rgba(20,16,24,.35)'; q.fillRect(Math.round(x + 1), Math.round(y), 4, 1);
    for (let k = 0; k < len; k++){ q.fillStyle = k < 2 ? (bolt ? '#4a4038' : '#d8d0b8') : bolt ? '#3a2c1c' : '#6a5030'; q.fillRect(Math.round(x + lean*k/len), Math.round(y - len + k), 1, 1); }
    q.fillStyle = bolt ? '#8a7a68' : '#e8e0cc'; q.fillRect(Math.round(x - 1 + lean*0), Math.round(y - len), 1, 1); }
  return c; }
/* what fell from the hands: a round shield face down or up (its boss, its rim), a helm, a snapped spear, planks */
function debris(v){ const k = v % 5, c = mk(24, 14), q = c.getContext('2d'), P = (x, y, col) => { q.fillStyle = col; q.fillRect(x, y, 1, 1); };
  q.fillStyle = 'rgba(20,16,24,.3)'; q.fillRect(5, 9, 14, 3);
  if (k === 0 || k === 1){ const face = k ? ['#6a2a1c', '#8a3a24'] : ['#3a4a6a', '#4e6290']; for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++){ const d = Math.hypot((x - 7.5)/8, (y - 3.5)/4); if (d > 1) continue; P(4 + x, 2 + y, d > .82 ? '#8a7a5a' : d < .22 ? '#c8c0a8' : x + y < 9 ? face[1] : face[0]); } }
  else if (k === 2){ for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++){ const d = Math.hypot((x - 4)/4.5, (y - 3)/3); if (d < 1) P(8 + x, 3 + y, x + y < 6 ? '#b8bcc4' : d > .8 ? '#4a4e58' : '#7c808c'); } P(10, 6, '#20202a'); P(13, 6, '#20202a'); }
  else if (k === 3){ for (let x = 0; x < 18; x++){ P(3 + x, 8 - (x >> 2), x < 9 ? '#6a5030' : '#5a4228'); } for (let x = 0; x < 3; x++) P(20 + x, 3 - x, '#b8bcc4'); P(11, 6, '#c8b89a'); P(12, 5, '#c8b89a'); }
  else { for (let p = 0; p < 3; p++) for (let x = 0; x < 12; x++) P(4 + x + p*2, 4 + p*3 + (x >> 3), x === 0 || x === 11 ? '#3a2c1c' : p === 1 ? '#7a5a38' : '#8a6a44'); }
  return c; }
/* a fallen banner: its pole down in the mud, the cloth crumpled and torn beside it, the realm's blue or a house's colour */
function banner(v){ const cols = [['#2c4a8a', '#3a5aa0'], ['#2a6e3a', '#348048'], ['#5a2a7a', '#6a3a8a'], ['#b8902c', '#d0a840']][v % 4], c = mk(30, 16), q = c.getContext('2d');
  q.fillStyle = 'rgba(20,16,24,.3)'; q.fillRect(3, 11, 24, 3); q.fillStyle = '#3a2c1c'; for (let x = 0; x < 26; x++) q.fillRect(2 + x, 11 - (x >> 3), 1, 1);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++){ if ((x + y*3 + v) % 13 === 0 || (x > 8 && y > 4)) continue; q.fillStyle = (x + (y >> 1)) % 4 < 2 ? cols[1] : cols[0]; q.fillRect(15 + x - (y >> 1), 3 + y, 1, 1); }
  q.fillStyle = '#d8b048'; q.fillRect(17, 5, 3, 1); return c; }
/* the fallen, lying still (kept quiet: no blood, the realm's dead under their cloaks): the Cult's in its dark red and black
   hoods, the realm's in blue with steel caps, or a body covered with a grey or blue cloak, boots showing; each along the
   ground's diagonal, its shadow under it */
function body(v){ const k = v % 6, c = mk(26, 14), q = c.getContext('2d'), P = (x, y, col) => { q.fillStyle = col; q.fillRect(x, y, 1, 1); }, dir = v & 8 ? -1 : 1, X = x => dir > 0 ? x : 25 - x;
  const cloak = k < 2 ? ['#5a1c1c', '#742626'] : k < 4 ? ['#2c4a8a', '#3a5aa0'] : k === 4 ? ['#5c5a56', '#74716b'] : ['#2a3a62', '#384c7a'], head = k < 2 ? '#1a1416' : k < 4 ? '#9a9ea8' : null;
  q.fillStyle = 'rgba(20,16,24,.32)'; for (let i = 0; i < 18; i++) q.fillRect(X(4 + i), 9 - (i >> 2) + 1, 1, 3);
  for (let i = 0; i < 18; i++) for (let j = 0; j < 4; j++){ const y = 8 - (i >> 2) + j - 1, lit = j === 0; if (i > 12 && j > 2) continue; P(X(4 + i), y, i < 5 ? (k >= 4 ? cloak[lit ? 1 : 0] : '#3a3028') : cloak[lit ? 1 : 0]); }
  if (k >= 4){ P(X(3), 9, '#2a2018'); P(X(3), 10, '#2a2018'); P(X(4), 10, '#3a2c20'); }
  else { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) P(X(21 + i), 3 + j, head); P(X(22), 4, k < 2 ? '#2a1e20' : '#c8ccd4'); if (k >= 2) P(X(23), 5, '#c09070'); for (let i = 0; i < 7; i++) P(X(12 + i), 10 - (i >> 2), '#6a5030'); P(X(19), 8, '#b8bcc4'); }
  return c; }
/* a dead horse by the wagons: on its side, legs out stiff, the saddle and the mane, a shadow under it */
function horse(v){ const c = mk(38, 18), q = c.getContext('2d'), coat = [['#6a4628', '#86603a'], ['#3a2c22', '#54402e'], ['#8a8278', '#a49c90']][v % 3];
  q.fillStyle = 'rgba(20,16,24,.32)'; q.beginPath(); q.ellipse(19, 12, 15, 4, 0, 0, 6.3); q.fill();
  for (let y = 0; y < 8; y++) for (let x = 0; x < 22; x++){ const d = Math.hypot((x - 11)/11, (y - 4)/4); if (d > 1) continue; q.fillStyle = y < 3 ? coat[1] : coat[0]; q.fillRect(6 + x, 3 + y, 1, 1); }
  q.fillStyle = coat[0]; q.fillRect(27, 5, 4, 3); q.fillRect(30, 6, 5, 3); q.fillStyle = '#1e1814'; q.fillRect(27, 3, 5, 1); q.fillRect(34, 7, 1, 1);
  q.fillStyle = coat[0]; for (const [x, l] of [[9, 6], [12, 5], [20, 6], [24, 5]]) q.fillRect(x, 11, 1, l);
  q.fillStyle = '#2a1e16'; for (const x of [9, 12, 20, 24]) q.fillRect(x, 10 + 6, 1, 1);
  q.fillStyle = '#5a2a18'; q.fillRect(14, 3, 6, 2); q.fillStyle = '#c8a050'; q.fillRect(16, 5, 1, 2); return c; }
/* a broken engine: its beams down and splintered, a wheel off, the rope slack, a stone it never threw */
function engine(v){ const c = mk(46, 24), q = c.getContext('2d'), P = (x, y, col) => { q.fillStyle = col; q.fillRect(x, y, 1, 1); };
  q.fillStyle = 'rgba(20,16,24,.3)'; q.fillRect(4, 15, 38, 5);
  for (let b = 0; b < 3; b++) for (let i = 0; i < 30; i++){ const x = 6 + i + b*2, y = 16 - b*4 - Math.round(i*(b === 1 ? .35 : .2)); P(x, y, '#9a7448'); P(x, y + 1, '#6e5230'); P(x, y + 2, '#4a3620'); if (v % 2 && i > 26) P(x, y - 1, '#c8a878'); }
  for (let a = 0; a < 20; a++){ const t = a/20*6.28, x = 33 + Math.round(Math.cos(t)*5), y = 9 + Math.round(Math.sin(t)*3); P(x, y, '#5a4228'); }
  for (let a = 0; a < 4; a++){ const t = a*.785; P(33 + Math.round(Math.cos(t)*3), 9 + Math.round(Math.sin(t)*2), '#6e5230'); P(33 - Math.round(Math.cos(t)*3), 9 - Math.round(Math.sin(t)*2), '#6e5230'); }
  for (let i = 0; i < 9; i++) P(14 + i, 6 + (i >> 1), '#b8a478'); q.fillStyle = '#8a847c'; q.fillRect(10, 18, 4, 3); q.fillStyle = '#a8a298'; q.fillRect(10, 18, 3, 1); return c; }
const MAKERS = {ditch, crater, scorch, churn, arrows, debris, banner, body, horse, engine};
export function decal(k, v){ const key = k + v; let c = DEC.get(key); if (!c){ c = MAKERS[k](v); DEC.set(key, c); } return c; }

/* ------------------------------------------------------------ the field's dressing, laid once from its seed */
const DRESS = new WeakMap();
export function dressing(F){
  let D = DRESS.get(F); if (D) return D;
  const W = F.W, at = (x, y) => (y|0)*W + (x|0), s = F.seed, lineY = (L, x) => F.lines[L].y(Math.max(0, Math.min(W - 1, Math.round(x))));
  const open = (x, y) => x > 1 && y > 1 && x < W - 2 && y < F.wall - 4 && ![GK.water, GK.rock, GK.wall].includes(F.g[at(x, y)]);
  const nearWorks = (x, y, m) => Math.abs(y - lineY(0, x)) < m || Math.abs(y - lineY(1, x)) < m;
  const decals = [], wrecks = [], fires = [];
  const pick = (n, k, vs, where) => { for (let i = 0, got = 0; i < n*4 && got < n; i++){ const p = where(i); if (!p || !open(p[0], p[1])) continue; decals.push({k, v: Math.floor(rr(s, i, k.length*97)*vs), x: p[0], y: p[1]}); got++; } };
  // craters where stones fell: thickest along the outer and middle lines' fronts, thinning out to the north
  pick(WFX.craters, 'crater', 4, i => { const x = 3 + rr(s, i, 1)*(W - 6), L = rr(s, i, 2) < .55 ? 0 : 1; return [x, lineY(L, x) - 3 - Math.pow(rr(s, i, 3), 1.8)*34]; });
  // scorch: round the burnt village's ash and over the whole north, where the host's fire passed
  pick(WFX.scorch, 'scorch', 4, i => { const x = 3 + rr(s, i, 4)*(W - 6); return [x, 4 + Math.pow(rr(s, i, 5), 1.3)*(lineY(1, x) + 6)]; });
  for (let i = 0, n = 0; i < F.g.length && n < 120; i += 37) if (F.g[i] === GK.ash && rr(s, i, 6) < .5){ decals.push({k: 'scorch', v: 1 + (i % 3), x: i % W, y: Math.floor(i/W)}); n++; }
  // churned earth before the works and along the ways in, where the companies wheeled and the host came on
  pick(WFX.churn, 'churn', 4, i => { const x = 3 + rr(s, i, 7)*(W - 6), L = rr(s, i, 8) < .6 ? 0 : 1; return [x, lineY(L, x) - 2 - rr(s, i, 9)*12]; });
  for (const w of F.ways || []) for (let k = 0; k < 14; k++){ const t = rr(s, k, w.x), j = Math.min(w.pts.length - 2, Math.floor(t*(w.pts.length - 1))), f = t*(w.pts.length - 1) - j, A = w.pts[j], B = w.pts[j + 1];
    const x = A[0] + (B[0] - A[0])*f + (rr(s, k, w.x + 1) - .5)*4, y = A[1] + (B[1] - A[1])*f; if (open(x, y)) decals.push({k: 'churn', v: k % 4, x, y}); }
  // spent arrows, bolts and what fell from the hands, close by the works on both sides
  pick(WFX.arrows, 'arrows', 8, i => { const x = 3 + rr(s, i, 10)*(W - 6), L = rr(s, i, 11) < .6 ? 0 : 1; return [x, lineY(L, x) + (rr(s, i, 12) - .6)*16]; });
  pick(WFX.debris, 'debris', 10, i => { const x = 3 + rr(s, i, 13)*(W - 6), L = rr(s, i, 14) < .55 ? 0 : 1; return [x, lineY(L, x) + (rr(s, i, 15) - .55)*14]; });
  pick(WFX.banners, 'banner', 4, i => { const x = 3 + rr(s, i, 16)*(W - 6), L = rr(s, i, 17) < .5 ? 0 : 1; return [x, lineY(L, x) - 3 - rr(s, i, 18)*10]; });
  // the fallen: the Cult's thick at the palisade's foot and along the ways in, the realm's between the lines and covered
  pick(120, 'body', 2, i => { const x = 3 + rr(s, i, 60)*(W - 6); return [x, lineY(0, x) - 2 - Math.pow(rr(s, i, 61), 2)*16]; });
  for (let i = 0; i < 40; i++){ const d = decals[decals.length - 1 - i]; if (d && d.k === 'body') d.v = (rr(s, i, 62) < .5 ? 0 : 1) | (rr(s, i, 63) < .5 ? 8 : 0); }
  for (let i = 0, n = 0; i < 300 && n < 50; i++){ const x = 3 + rr(s, i, 64)*(W - 6), y = lineY(0, x) + 3 + rr(s, i, 65)*(lineY(1, x) - lineY(0, x)); if (!open(x, y)) continue; decals.push({k: 'body', v: (2 + Math.floor(rr(s, i, 66)*4)) | (rr(s, i, 67) < .5 ? 8 : 0), x, y}); n++; }
  for (const d of decals) if (d.k === 'body' && d.y < lineY(0, d.x)) d.v = (d.v & 8) | (rr(s, Math.round(d.x*7), Math.round(d.y)) < .5 ? 0 : 1);
  // the palisade's foot: churned, arrows thick in it, scorch where the fire caught it
  for (let x = 3; x < W - 3; x += 2.5){ const y = lineY(0, x) - 2.2; if (!open(x, y)) continue; if (rr(s, x*3, 67) < .3) decals.push({k: 'churn', v: Math.floor(x) % 4, x, y}); if (rr(s, x*3, 68) < .45) decals.push({k: 'arrows', v: Math.floor(x*7) % 8, x: x + 1, y: y - .6}); if (rr(s, x*3, 69) < .2) decals.push({k: 'scorch', v: 1, x, y: y + .4}); }
  // the ditch before the palisade, dug and not only a strip of bare earth
  // and a second one farther out where the foe forms up, in lengths between the ways, plain to see over the palisade's points
  for (const [L, off] of [[0, 8.5], [1, 6.5]]) for (let x = 6; x < W - 8; x += 3.6){ const y = lineY(L, x) - off - Math.sin(x*.07 + L)*1.2; if ([0, 2, 4, 6].every(k => open(x - 1 + k, y) && !F.keep[at(x - 1 + k, y)] && !F.keep[at(x - 1 + k, y + 1)]) && vnoise(x*.09, L*9, 88) > .3) decals.unshift({k: 'ditch', v: Math.floor(x*3) % 4, x: x + 1, y}); }
  for (let x = 4; x < W - 5; x += 3.6){ const y = lineY(0, x) - 2.3; if (F.g[at(x, lineY(0, x) - 3)] === GK.ditch && F.g[at(x, lineY(0, x) - 2)] === GK.ditch) decals.unshift({k: 'ditch', v: Math.floor(x*3) % 4, x, y}); }
  // broken engines by the engines' posts
  for (const L of F.lines.slice(0, 2)){ const E = L.posts[4]; for (let k = 0; k < 2; k++){ const x = E.x + (k ? 10 : -14) + rr(s, k, E.x)*3, y = E.y - 2 + rr(s, k, E.y)*3; if (open(x, y)) decals.push({k: 'engine', v: k, x, y}); } }
  // standing wrecks: each its own place, a body's room round it, clear of the works, the ways in and each other
  const taken = (x, y, r) => wrecks.some(o => Math.abs(o.x - x) < r && Math.abs(o.y - y) < r);
  const stand = (x, y) => open(x, y) && open(x + 1.5, y + 1) && !F.keep[at(x, y)] && !F.keep[at(x + 1, y)] && !nearWorks(x, y, 4) && !taken(x, y, 3);
  const place = (n, m, where, o = {}) => { for (let i = 0, got = 0; i < n*6 && got < n; i++){ const p = where(i); if (!p || !stand(p[0], p[1])) continue;
      const w = {x: Math.floor(p[0]) + .5, y: Math.floor(p[1]) + .5, m, v: Math.floor(rr(s, i, m.length*13)*(o.vs || 4)), cond: o.cond ? o.cond(i) : null}; wrecks.push(w);
      if (w.cond === 'burned' && rr(s, i, 77) < (o.fire || 0)) fires.push({x: w.x + .6, y: w.y + .3, z: 6, r: .8 + rr(s, i, 78)*.5}); got++; } };
  place(18, 'wagon', i => { const x = 4 + rr(s, i, 20)*(W - 8); return [x, lineY(0, x) + 6 + rr(s, i, 21)*(lineY(1, x) - lineY(0, x) - 10)]; }, {vs: 8, cond: i => rr(s, i, 22) < .75 ? 'burned' : null, fire: .5});
  place(9, 'charbones', i => { const x = 4 + rr(s, i, 23)*(W - 8); return [x, lineY(0, x) - 6 - rr(s, i, 24)*16]; });
  place(7, 'gatewreck', i => { const x = 4 + rr(s, i, 25)*(W - 8); return [x, lineY(0, x) - 5 - rr(s, i, 26)*8]; }, {cond: () => 'burned'});
  place(16, 'tent', i => { const x = 4 + rr(s, i, 27)*(W - 8); return [x, lineY(1, x) + 7 + rr(s, i, 28)*(F.wall - lineY(1, x) - 16)]; }, {cond: i => rr(s, i, 29) < .3 ? 'burned' : null, fire: .7});
  place(5, 'bigtent', i => { const x = 10 + rr(s, i, 30)*(W - 20); return [x, lineY(1, x) + 12 + rr(s, i, 31)*(F.wall - lineY(1, x) - 22)]; }, {cond: i => rr(s, i, 32) < .25 ? 'burned' : null, fire: 1});
  // the farms that stood here: runs of drystone wall with stretches knocked down, dead and burnt trees, and
  // rows of stakes set out before both lines (iq-m5-452); clear of the ways, the posts and everything that is walked
  for (let i = 0, got = 0; i < 90 && got < 15; i++){ const x = 8 + rr(s, i, 110)*(W - 24), L = rr(s, i, 111) < .7 ? 0 : 1, y = lineY(L, x) + (L ? 12 : i % 3 ? 9 : -14) + rr(s, i, 112)*16, down = rr(s, i, 113) < .5, n = 5 + Math.floor(rr(s, i, 114)*7); let k = 0; for (let j = 0; j < n; j++){ const X = Math.floor(down ? x : x + j) + .5, Y = Math.floor(down ? y + j : y) + .5; if (rr(s, i*31 + j, 115) < .2 || !stand(X, Y) && !(k && open(X, Y) && !nearWorks(X, Y, 4))) continue; if (F.keep[at(X, Y)]) continue; wrecks.push({x: X, y: Y, m: 'drystone', v: (j % 4) + (down ? 4 : 0), cond: null}); k++; } if (k > 2) got++; }
  for (let i = 0, got = 0; i < 260 && got < 46; i++){ const x = 4 + rr(s, i, 119)*(W - 8), y = rr(s, i, 120) < .55 ? lineY(0, x) - 5 - rr(s, i, 121)*26 : lineY(0, x) + 6 + rr(s, i, 121)*(lineY(1, x) - lineY(0, x) - 12); if (!stand(x, y)) continue; wrecks.push({x, y, m: null, sp: ['f_deadtree', 'f_charred', 'f_deadbush', 'f_deadtree'][Math.floor(rr(s, i, 122)*4)], v: i % 2, cond: null}); got++; }
  for (const L of [0, 1]) for (let i = 0; i < 26; i++){ const x = 5 + (i + rr(s, i, 123 + L)*.6)*(W - 10)/26, y = lineY(L, x) - (L ? 3.4 : 5.2) - rr(s, i, 125 + L)*1.2; if (!open(x, y) || F.keep[at(x, y)] || taken(x, y, 1.6)) continue; wrecks.push({x: Math.floor(x) + .5, y: Math.floor(y) + .5, m: 'chevaux', v: i % 2, cond: null}); }
  for (const L of F.lines.slice(0, 2)){ const E = L.posts[4]; place(4, rr(s, E.x, 33) < .5 ? 'barrelstack' : 'cratestack', i => [E.x - 8 + rr(s, i, E.x + 34)*16, E.y + 2 + rr(s, i, E.x + 35)*4]); }
  for (const w of wrecks) if (w.m === 'wagon' && rr(s, w.x*5, 70) < .45 && open(w.x + 2.4, w.y + .8)) decals.push({k: 'horse', v: Math.floor(w.x) % 3, x: w.x + 2.4, y: w.y + .8});
  // smoke without flame: a third of the craters still smoking
  for (const d of decals) if (d.k === 'crater' && rr(s, Math.round(d.x*11), Math.round(d.y)) < .3) fires.push({x: d.x, y: d.y, z: 0, r: .7, smoke: 1});
  // the burnt village's houses still smouldering
  for (const p of F.props) if (p.k === 'ruin' && rr(s, p.x*7 + p.y, 36) < .6) fires.push({x: p.x, y: p.y, z: 4, r: .6, low: 1});
  // Highmoor beyond its wall: two rows of the town's houses, a third of them burning (the host's fire over the wall)
  const P = PLACES.find(p => p.id === 'highmoor') || {id: 'highmoor', kind: 'capital', region: 'heartland'}, houses = [];
  for (let row = 0; row < WFX.houseRows; row++) for (let x = 3 + row*4; x < W - 8; x += 9){ if (Math.abs(x + 2.5 - F.gateX) < 7) continue;
    const b = {svc: 'home', x, y: F.wall + 6 + row*7, w: 5 + (rr(s, x, 40 + row) < .4 ? 1 : 0), h: 4}, burn = rr(s, x, 41 + row) < .33;
    houses.push({b, P, burn, key: 'war:' + F.seed + ':' + x + ',' + b.y + (burn ? ':b' : '')}); if (burn) fires.push({x: x + b.w/2, y: b.y + 2, z: 44, r: 1.6, house: 1}); }
  // the wall's own sections: stone along the last line from edge to edge, the gate in its place
  const towers = F.props.filter(p => (p.k === 'tower' || p.k === 'gatehouse') && p.y > F.wall).map(p => p.x - .5), wall = []; for (let x = 0; x < W; x++) if (Math.abs(x - F.gateX) > 1 && !towers.some(t => Math.abs(x - t) < 1.5)) wall.push({x: x + .5, y: F.wall + 1.5, v: (x % 3) === 1 ? 2 : 0});
  const winds = rr(s, 1, 99) < .5 ? -1 : 1;
  // decals by chunk (24 cells), to dress each ground chunk with only its own
  const by = new Map(); for (const d of decals){ const k = Math.floor(d.x/24) + ',' + Math.floor(d.y/24); let a = by.get(k); if (!a) by.set(k, a = []); a.push(d); }
  D = {decals, by, wrecks, fires, houses, wall, gate: {x: F.gateX - .5, y: F.wall + 1.5}, wind: winds}; DRESS.set(F, D); return D;
}
/* the ground worn by the battle, cell by cell (read by the ground painter, view/ground.js battleWorn, so it is painted with
   the ground and costs nothing a frame): wear, the grass trampled to straw then mud, broadest before the outer line where
   the host comes on and along the ways in, the middle line's front, the camp's paths behind; green only at the far north
   and the flanks' edges. burn, ash and char: the burnt village, round every fire, his breath's swathes across the field
   and where fire caught the palisade's foot */
const WORN = new WeakMap();
export function wornOf(F){
  let R = WORN.get(F); if (R) return R; const {W, H} = F, N = W*H, wear = new Float32Array(N), burn = new Float32Array(N), s = F.seed, D = dressing(F);
  const Y0 = x => F.lines[0].y(x), Y1 = x => F.lines[1].y(x), edge = x => Math.min(1, Math.min(x, W - 1 - x)/14);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const a = Y0(x), b = Y1(x), t0 = a - y, t1 = b - y; let w = 0;
    if (y < F.wall){ if (t0 > -4 && t0 < 26) w = Math.max(w, t0 < 0 ? .75 : .95*(1 - t0/26));
      if (t0 < -4 && t1 > -4) w = Math.max(w, .52);
      if (t1 > -4 && t1 < 16) w = Math.max(w, t1 < 0 ? .6 : .85*(1 - t1/16));
      if (t1 < -4) w = Math.max(w, .5*(1 - (y - b)/(F.wall - b)) + .08);
      if (t0 >= 26) w = Math.max(w, .4*(1 - (t0 - 26)/34)); }
    wear[y*W + x] = w*(.35 + .65*edge(x)); }
  const brush = (A, cx, cy, r, v) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++){ if (x < 0 || y < 0 || x >= W || y >= H) continue; const d = Math.hypot(x - cx, y - cy)/r; if (d < 1){ const i = y*W + x; A[i] = Math.max(A[i], v*(1 - d*d)); } } };
  for (const w of F.ways || []) for (let j = 0; j + 1 < w.pts.length; j++){ const [ax, ay] = w.pts[j], [bx, by] = w.pts[j + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let k = 0; k <= n; k++) brush(wear, ax + (bx - ax)*k/n, ay + (by - ay)*k/n, 7, .95); }
  for (let i = 0; i < N; i++) if (F.g[i] === GK.ash) brush(burn, i % W, Math.floor(i/W), 2.5, 1);
  for (const f of D.fires) if (f.y < F.wall) brush(burn, f.x, f.y, f.low ? 3 : 4, .9);
  for (let k = 0; k < 9; k++){ let x = 10 + rr(s, k, 500)*(W - 20), y = 6 + rr(s, k, 501)*(Y1(Math.round(x)) - 10); const a = rr(s, k, 502)*6.28, L = 18 + rr(s, k, 503)*22;
    for (let t = 0; t < L; t++){ brush(burn, x, y, 2.2 + Math.sin(t*.4)*.6, .95); x += Math.cos(a)*.9; y += Math.sin(a)*.5; } }
  for (let x = 3; x < W - 3; x += 1) if (rr(s, x, 504) < .3) brush(burn, x, Y0(x) - 1.5, 2.2, .8);
  for (let i = 0; i < N; i++){ const x = i % W, y = (i/W) | 0, n = (vnoise(x/7, y/7, 900) + vnoise(x/2.5, y/2.5, 901)*.6 + nz(x, y, 902)*.25)/1.85 - .5;      /* (the ground's broad noise, laid once per cell) */
    if (F.g[i] === GK.water || F.g[i] === GK.ford){ wear[i] = burn[i] = 0; continue; } wear[i] = Math.max(0, wear[i] + n*.55); burn[i] = Math.max(0, burn[i] + n*.5*(burn[i] > .05)); }
  R = {wear, burn}; WORN.set(F, R); return R; }
/* a ground chunk dressed with its decals, once (the chunk canvas is the ground painter's own; a fresh one is dressed again) */
const DRESSED = new WeakSet();
export function dressChunk(F, C, c0, r0, u0, v0, CH){
  if (DRESSED.has(C) || !C.getContext || dressedThisFrame++) return C; DRESSED.add(C); const T0 = performance.now(), D = dressing(F), q = C.getContext('2d'), a = c0/CH, b = r0/CH;
  for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) for (const d of D.by.get(i + ',' + j) || []){
    const img = decal(d.k, d.v), [u, v] = iso(d.x, d.y), px = Math.round(u - u0 - img.width/2), py = Math.round(v - v0 - img.height/2);
    if (px > C.width || py > C.height || px + img.width < 0 || py + img.height < 0) continue; q.drawImage(img, px, py); }
  const P = globalThis.__IQ_WFX || (globalThis.__IQ_WFX = {dress: 0, n: 0, max: 0}), dt = performance.now() - T0; P.dress += dt; P.n++; P.max = Math.max(P.max, dt); return C; }

/* ------------------------------------------------------------ the standing pieces (3D, with their shadows) */
export function drawModel(g, m, v, cond, x, y, sx, sy, z){
  const B = art(m, v || 0, cond || null, null); if (!B || !B.cv) return false;
  const fx = x - Math.floor(x), fy = y - Math.floor(y), cx = sx - (fx - fy)*TW*z, cy = sy - (fx + fy)*TH*z;
  if (B.sh) g.drawImage(B.sh.cv, cx + B.sh.ox*z, cy + B.sh.oy*z, B.sh.cv.width*z, B.sh.cv.height*z);
  g.drawImage(B.cv, cx + B.ox*z, cy + B.oy*z, B.cv.width*z, B.cv.height*z); return true; }
/* a house of Highmoor's, painted the first time it is near (one a frame at most), drawn whole */
let paintedThisFrame = 0, dressedThisFrame = 0;
export function newFrame(){ paintedThisFrame = 0; dressedThisFrame = 0; }      /* (a house painted and a chunk dressed a frame at most: no frame stalls on the field's first sight) */
export function drawHouse(g, H, sx, sy, z){      /* (sx, sy: the house's corner cell on screen, as the towns place one) */
  if (!isPainted(H.key) && paintedThisFrame++) return;
  if (!H.spec){ H.spec = makeSpec(H.b, H.P); if (H.burn) H.spec = Object.assign({}, H.spec, {cond: 'burned'}); }
  const B = painted(H.key, H.spec); if (!B || !B.cv) return; const SB = shadeOf(B);
  if (SB){ g.save(); g.globalAlpha = .8; g.imageSmoothingEnabled = true; g.drawImage(SB.cv, sx + SB.ox*z, sy + SB.oy*z, SB.cv.width*SB.k*z, SB.cv.height*SB.k*z); g.restore(); }
  g.drawImage(B.cv, sx + B.ox*z, sy + B.oy*z, B.cv.width*z, B.cv.height*z); }

/* ------------------------------------------------------------ what moves: cached sprites, counts by the battery saver */
const SPR = {};
function puff(n){ return SPR['p' + n] || (SPR['p' + n] = pix(40, 32, (x, y) => { const dx = (x - 20)/19, dy = (y - 16)/15, d = Math.hypot(dx, dy) + (nz(x, y, 200 + n) - .5)*.3; if (d > 1) return null;
  const lit = dx + dy < -.3 ? 1.2 : dx + dy > .5 ? .74 : 1, k = 84*lit; return [k + 10, k + 2, k - 6, Math.round(235*Math.min(1, 1.6*(1 - d*d)))]; })); }
function flame(f, big){ const k = 'f' + f + (big ? 'b' : ''); if (SPR[k]) return SPR[k]; const W = big ? 14 : 8, H = big ? 22 : 12;
  return SPR[k] = pix(W, H, (x, y) => { const t = y/H, half = (W/2)*(.25 + .75*Math.sin(t*Math.PI*.95)) + (nz(x, y + f*7, 300) - .5)*1.6, d = Math.abs(x + .5 - W/2)/Math.max(.5, half);
    if (d > 1 || (t < .2 && nz(x, f, 301) < .5)) return null; const hot = (1 - d)*.6 + t*.5; return hot > .8 ? [255, 236, 170, 255] : hot > .55 ? [255, 176, 60, 255] : hot > .35 ? [232, 104, 30, 240] : [160, 52, 24, 200]; }); }
function glowSpr(){ return SPR.glow || (SPR.glow = (() => { const c = mk(64, 32), q = c.getContext('2d'), G = q.createRadialGradient(32, 32, 0, 32, 32, 32); G.addColorStop(0, 'rgba(255,150,60,.55)'); G.addColorStop(1, 'rgba(255,120,40,0)'); q.setTransform(1, 0, 0, .5, 0, 0); q.fillStyle = G; q.fillRect(0, 0, 64, 64); return c; })()); }
const ASHC = ['rgba(196,190,182,.75)', 'rgba(120,114,108,.7)', 'rgba(230,226,220,.6)'];
/* the fires burning, their smoke rising and leaning, embers, the shimmer, their light; ash falling over all */
export function drawFieldFx(g, F, S, z, now, wv, wh, marks, burn){
  const D = dressing(F), full = !QUALITY.saver, nP = WFX.smoke[full ? 1 : 0], maxCols = WFX.cols[full ? 1 : 0], nE = WFX.embers[full ? 1 : 0], wind = D.wind;
  const on = []; for (const L of [burn || [], marks ? marks.fires : [], D.fires]) for (const f of L){ const [x, y] = S(f.x, f.y); if (x < -200 || x > wv + 200 || y < -40 || y > wh + 260) continue; if (on.length < maxCols) on.push([f, x, y]); }
  // the light first, under the smoke
  const GL = glowSpr(); g.save(); g.globalCompositeOperation = 'lighter';
  for (const [f, x, y] of on){ if (f.smoke) continue; const k = (f.r || 1)*(f.house ? 2.2 : 1.4)*z*(.9 + .1*Math.sin(now*9 + f.x)); g.globalAlpha = f.low ? .3 : .5; g.drawImage(GL, x - 32*k, y - 16*k - f.z*z*.5, 64*k, 32*k); }
  g.restore();
  // the flames, the shimmer over them, the embers
  for (const [f, x, y] of on){ if (f.smoke) continue; const big = (f.r || 1) > 1.1, ph = Math.floor(now*10 + f.x*3) % 4, img = flame(ph, big), sc = z*(f.low ? .7 : 1)*(f.house ? 1.5 : 1);
    const fy = y - f.z*z; if (!f.low || ph % 2) g.drawImage(img, x - img.width*sc/2, fy - img.height*sc, img.width*sc, img.height*sc);
    if (big){ const img2 = flame((ph + 2) % 4, false); g.drawImage(img2, x - 9*z, fy - img2.height*z*.9, img2.width*z, img2.height*z*.9); }
    g.fillStyle = 'rgba(255,220,180,.05)'; for (let k = 0; k < 3; k++){ const hy = fy - (24 + k*9)*z, wob = Math.sin(now*7 + k*2 + f.x)*2*z; g.fillRect(x - 10*z + wob, hy, 20*z, 3*z); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < nE; i++){ const p = (now*.45 + i/nE + f.x*.13) % 1, ex = x + Math.sin(i*7.3 + now*2)*8*z + wind*p*30*z, ey = fy - p*90*z; g.fillStyle = `rgba(255,${150 + (i*37) % 90},60,${(1 - p)*.9})`; g.fillRect(Math.round(ex), Math.round(ey), p < .5 ? 2 : 1, 1); }
    g.restore(); }
  // the smoke: each column a few puffs rising, swelling, leaning down the wind, fading
  for (const [f, x, y] of on){ const H = (f.house ? 280 : f.smoke ? 120 : f.low ? 130 : 190)*z, n = f.smoke || f.low ? Math.ceil(nP*.6) : nP, dark = f.smoke ? .6 : 1;
    for (let i = 0; i < n; i++){ const p = (now*(f.house ? .05 : .07) + i/n + f.x*.071) % 1, img = puff((i + Math.floor(f.x)) % 3), sc = z*(.45 + p*(f.house ? 2 : 1.3)), px = x + wind*p*p*H*.7 + Math.sin(now*.6 + i + f.x)*4*z, py = y - f.z*z - 10*z - p*H;
      g.globalAlpha = Math.min(1, p*5)*Math.pow(1 - p, .6)*dark; g.drawImage(img, px - img.width*sc/2, py - img.height*sc/2, img.width*sc, img.height*sc); } }
  g.globalAlpha = 1;
  // ash drifting down over the field, anchored to the world (a pan never slides it), its count by the saver
  { const n = WFX.ash[full ? 1 : 0], [ox, oy] = S(0, 0);
    for (let i = 0; i < n; i++){ const h1 = (i*2654435761) >>> 0, fall = (now*(9 + (h1 % 7)) + (h1 % 997)) % 512, sway = Math.sin(now*.8 + i)*6;
      const x = ((((h1 >>> 10) % 512) + ox + sway + wind*fall*.3) % 512 + 512) % 512, y = ((fall + oy) % 512 + 512) % 512; g.fillStyle = ASHC[i % 3];
      for (let tx = x; tx < wv; tx += 512) for (let ty = y; ty < wh; ty += 512) g.fillRect(Math.round(tx), Math.round(ty), i % 5 === 0 ? 2 : 1, 1); } }
}
/* the smoke over the day: the light browner and dimmer, the top of the screen hazed with drifting smoke, and the sky over
   Highmoor orange from the town burning (each a cached gradient stretched once a frame) */
const HAZE = {};
function band(k, stops){ if (HAZE[k]) return HAZE[k]; const c = mk(1, 64), q = c.getContext('2d'), G = q.createLinearGradient(0, 0, 0, 64); for (const [t, col] of stops) G.addColorStop(t, col); q.fillStyle = G; q.fillRect(0, 0, 1, 64); return HAZE[k] = c; }
export function smokeSky(g, wv, wh, S, F, now){
  const top = band('top2', [[0, 'rgba(62,50,44,.42)'], [.4, 'rgba(66,54,46,.2)'], [.75, 'rgba(70,58,50,.07)'], [1, 'rgba(70,58,50,0)']]);      /* (fading to nothing: a band that stops at any strength leaves a straight edge) */
  g.drawImage(top, 0, 0, wv, wh*(.62 + Math.sin(now*.15)*.03));
  if (S && F){ const [, wy] = S(F.gateX, F.wall); if (wy > -wh*.2 && wy < wh*1.6){ const orange = band('town2', [[0, 'rgba(255,120,50,0)'], [.55, 'rgba(255,110,40,.14)'], [.82, 'rgba(255,96,30,.2)'], [1, 'rgba(255,96,30,0)']]), h = wh*.6;
    g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(orange, 0, wy - h, wv, h*1.25); g.restore(); } } }

/* ------------------------------------------------------------ the war's own marks, a ring of WFX.marks */
export function newMarks(){ return {list: [], i: 0, fires: [], seen: new Set(), t: 0, land: null}; }
const pushMark = (M, m) => { const cap = WFX.marks[QUALITY.saver ? 0 : 1]; if (M.list.length < cap) M.list.push(m); else { M.list[M.i % M.list.length] = m; M.i = (M.i + 1) % M.list.length; } };
export function noteMarks(M, W, now){
  const A = W.ash, breath = A.move === 'breath' || A.move === 'burn' || A.move === 'storm' || A.move === 'pillar';
  if (breath && now - M.t > .3){ M.t = now; const T = A.mind && A.mind.breath || A, j = (M.list.length*7919) % 100/100; pushMark(M, {k: 'scorch', v: 2 + (M.list.length % 2), x: T.x + (j - .5)*4, y: T.y + (((j*31) % 1) - .5)*3});
    if (M.fires.length < 6 && j < .2) M.fires.push({x: T.x, y: T.y, z: 2, r: .7, low: 1}); }
  if (A.state === 'land' && !(M.land && Math.hypot(M.land[0] - A.x, M.land[1] - A.y) < 6)){ M.land = [A.x, A.y]; pushMark(M, {k: 'crater', v: 3, x: A.x, y: A.y + 1}); pushMark(M, {k: 'scorch', v: 3, x: A.x - 2, y: A.y}); pushMark(M, {k: 'churn', v: 3, x: A.x + 2, y: A.y + 2}); }
  for (const L of [W.cos, W.host]) for (const C of L){ const gone = C.state === 'broken' || C.state === 'gone' || C.pool <= 0, key = (C.side ? 'h' : 'c') + C.id;
    if (!gone || M.seen.has(key) || C.x == null) continue; M.seen.add(key);
    for (let k = 0; k < 4; k++){ const a = (C.id*1.7 + k*1.9), r = 1 + k; pushMark(M, {k: k % 2 ? 'debris' : k ? 'arrows' : 'churn', v: (C.id + k) % 8, x: C.x + Math.cos(a)*r, y: C.y + Math.sin(a)*r*.6}); } }
}
export function drawMarks(g, M, S, z, wv, wh){
  for (const m of M.list){ const [x, y] = S(m.x, m.y); if (x < -80 || y < -40 || x > wv + 80 || y > wh + 40) continue; const img = decal(m.k, m.v); g.drawImage(img, x - img.width*z/2, y - img.height*z/2, img.width*z, img.height*z); } }
