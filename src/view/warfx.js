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
export const WFX = {craters: 150, scorch: 260, churn: 170, arrows: 220, debris: 190, banners: 22, marks: 140,
  smoke: [9, 15], cols: [10, 18], ash: [70, 150], embers: [5, 10], houseRows: 2};
const TW = 16, TH = 8, iso = (x, y) => [(x - y)*TW, (x + y)*TH];
const rr = (s, i, k = 0) => (hashSeed('wfx', s, i, k) % 10000)/10000;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/* ------------------------------------------------------------ the decals, pixel by pixel, each its own canvas, cached */
const DEC = new Map();
function pix(w, h, fn){ const c = mk(w, h), q = c.getContext('2d'), im = q.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const p = fn(x, y); if (!p) continue; const i = (y*w + x)*4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] == null ? 255 : p[3]; }
  q.putImageData(im, 0, 0); return c; }
const nz = (x, y, s) => ((Math.imul(x + 31*s, 73856093) ^ Math.imul(y + 17*s, 19349663)) >>> 0) % 1000/1000;
/* a crater (iso ellipse): the bowl dark, its far wall lit, its near wall in shade, a raised rim of thrown earth lit on its
   upper left, clods and stones flung round it */
function crater(v){ const R = 9 + v*4, W = R*4 + 8, H = R*2 + 6, cx = W/2, cy = H/2;
  return pix(W, H, (x, y) => { const dx = (x - cx)/(R*2), dy = (y - cy)/R, d = Math.hypot(dx, dy), n = nz(x, y, v);
    if (d < .78){ const wall = dy < 0 ? .9 + (-dy)*.35 : .78 - dy*.45, k = Math.max(.42, wall*(.9 + n*.2)); return d < .3 ? [58*k + 8, 48*k + 6, 36*k + 4, 255] : [92*k, 72*k, 50*k, 255]; }
    if (d < 1.02){ const lit = dx < 0 && dy < .2 ? 1.25 : dy > .3 ? .72 : 1, k = lit*(.8 + n*.35); return [112*k, 92*k, 66*k, 255]; }
    if (d < 1.5 && n > .86 - (1.5 - d)*.3) return n > .97 ? [136, 128, 118, 255] : [84, 66, 46, 230];
    return null; }); }
/* scorch: burned earth char-black at its heart, browning and breaking up at its edge, a grey of ash in flecks */
function scorch(v){ const R = 8 + v*5, W = R*4 + 4, H = R*2 + 4, cx = W/2, cy = H/2;
  return pix(W, H, (x, y) => { const dx = (x - cx)/(R*2), dy = (y - cy)/R, n = nz(x, y, 40 + v), d = Math.hypot(dx, dy) + (n - .5)*.35;
    if (d > 1) return null; if (n > .96 && d < .6) return [150, 146, 140, 210];
    const a = d < .6 ? 215 : Math.round(215*(1 - (d - .6)/.4));
    return d < .45 ? [40 + n*6, 33 + n*5, 28 + n*4, a] : [70 + n*8, 52 + n*6, 34 + n*4, a]; }); }
/* churned earth: ruts and hoof-torn mud along a line, wet in its hollows */
function churn(v){ const W = 44 + v*10, H = 16;
  return pix(W, H, (x, y) => { const t = x/W, mid = H/2 + Math.sin(t*6 + v)*2, d = Math.abs(y - mid), n = nz(x, y, 70 + v);
    if (d > 6 - Math.abs(t - .5)*6) return null; if (n < .25) return null;
    const rut = (d > 1.5 && d < 3) ? .7 : 1; return n > .9 ? [70, 76, 82, 210] : [92*rut, 72*rut, 50*rut, 220]; }); }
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
const MAKERS = {crater, scorch, churn, arrows, debris, banner};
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
  for (const L of F.lines.slice(0, 2)){ const E = L.posts[4]; place(4, rr(s, E.x, 33) < .5 ? 'barrelstack' : 'cratestack', i => [E.x - 8 + rr(s, i, E.x + 34)*16, E.y + 2 + rr(s, i, E.x + 35)*4]); }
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
/* a ground chunk dressed with its decals, once (the chunk canvas is the ground painter's own; a fresh one is dressed again) */
const DRESSED = new WeakSet();
export function dressChunk(F, C, c0, r0, u0, v0, CH){
  if (DRESSED.has(C) || !C.getContext) return C; DRESSED.add(C); const D = dressing(F), q = C.getContext('2d'), a = c0/CH, b = r0/CH;
  for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) for (const d of D.by.get(i + ',' + j) || []){
    const img = decal(d.k, d.v), [u, v] = iso(d.x, d.y), px = Math.round(u - u0 - img.width/2), py = Math.round(v - v0 - img.height/2);
    if (px > C.width || py > C.height || px + img.width < 0 || py + img.height < 0) continue; q.drawImage(img, px, py); }
  return C; }

/* ------------------------------------------------------------ the standing pieces (3D, with their shadows) */
export function drawModel(g, m, v, cond, x, y, sx, sy, z){
  const B = art(m, v || 0, cond || null, null); if (!B || !B.cv) return false;
  const fx = x - Math.floor(x), fy = y - Math.floor(y), cx = sx - (fx - fy)*TW*z, cy = sy - (fx + fy)*TH*z;
  if (B.sh) g.drawImage(B.sh.cv, cx + B.sh.ox*z, cy + B.sh.oy*z, B.sh.cv.width*z, B.sh.cv.height*z);
  g.drawImage(B.cv, cx + B.ox*z, cy + B.oy*z, B.cv.width*z, B.cv.height*z); return true; }
/* a house of Highmoor's, painted the first time it is near (one a frame at most), drawn whole */
let paintedThisFrame = 0;
export function newFrame(){ paintedThisFrame = 0; }
export function drawHouse(g, H, sx, sy, z){      /* (sx, sy: the house's corner cell on screen, as the towns place one) */
  if (!isPainted(H.key) && paintedThisFrame++) return;
  if (!H.spec){ H.spec = makeSpec(H.b, H.P); if (H.burn) H.spec = Object.assign({}, H.spec, {cond: 'burned'}); }
  const B = painted(H.key, H.spec); if (!B || !B.cv) return; const SB = shadeOf(B);
  if (SB){ g.save(); g.globalAlpha = .8; g.imageSmoothingEnabled = true; g.drawImage(SB.cv, sx + SB.ox*z, sy + SB.oy*z, SB.cv.width*SB.k*z, SB.cv.height*SB.k*z); g.restore(); }
  g.drawImage(B.cv, sx + B.ox*z, sy + B.oy*z, B.cv.width*z, B.cv.height*z); }

/* ------------------------------------------------------------ what moves: cached sprites, counts by the battery saver */
const SPR = {};
function puff(n){ return SPR['p' + n] || (SPR['p' + n] = pix(40, 32, (x, y) => { const dx = (x - 20)/19, dy = (y - 16)/15, d = Math.hypot(dx, dy) + (nz(x, y, 200 + n) - .5)*.3; if (d > 1) return null;
  const lit = dx + dy < -.3 ? 1.2 : dx + dy > .5 ? .74 : 1, k = 128*lit; return [k + 4, k, k - 4, Math.round(235*Math.min(1, 1.6*(1 - d*d)))]; })); }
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
  for (const [f, x, y] of on){ const k = (f.r || 1)*(f.house ? 3.2 : 2)*z*(.9 + .1*Math.sin(now*9 + f.x)); g.globalAlpha = f.low ? .3 : .5; g.drawImage(GL, x - 32*k, y - 16*k - f.z*z*.5, 64*k, 32*k); }
  g.restore();
  // the flames, the shimmer over them, the embers
  for (const [f, x, y] of on){ const big = (f.r || 1) > 1.1, ph = Math.floor(now*10 + f.x*3) % 4, img = flame(ph, big), sc = z*(f.low ? .7 : 1)*(f.house ? 1.5 : 1);
    const fy = y - f.z*z; if (!f.low || ph % 2) g.drawImage(img, x - img.width*sc/2, fy - img.height*sc, img.width*sc, img.height*sc);
    if (big){ const img2 = flame((ph + 2) % 4, false); g.drawImage(img2, x - 9*z, fy - img2.height*z*.9, img2.width*z, img2.height*z*.9); }
    g.fillStyle = 'rgba(255,220,180,.05)'; for (let k = 0; k < 3; k++){ const hy = fy - (24 + k*9)*z, wob = Math.sin(now*7 + k*2 + f.x)*2*z; g.fillRect(x - 10*z + wob, hy, 20*z, 3*z); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < nE; i++){ const p = (now*.45 + i/nE + f.x*.13) % 1, ex = x + Math.sin(i*7.3 + now*2)*8*z + wind*p*30*z, ey = fy - p*90*z; g.fillStyle = `rgba(255,${150 + (i*37) % 90},60,${(1 - p)*.9})`; g.fillRect(Math.round(ex), Math.round(ey), p < .5 ? 2 : 1, 1); }
    g.restore(); }
  // the smoke: each column a few puffs rising, swelling, leaning down the wind, fading
  for (const [f, x, y] of on){ const H = (f.house ? 260 : f.low ? 110 : 170)*z, n = f.low ? Math.ceil(nP*.6) : nP, dark = f.house ? .9 : 1;
    for (let i = 0; i < n; i++){ const p = (now*(f.house ? .05 : .07) + i/n + f.x*.071) % 1, img = puff((i + Math.floor(f.x)) % 3), sc = z*(.45 + p*(f.house ? 2.4 : 1.6)), px = x + wind*p*p*H*.7 + Math.sin(now*.6 + i + f.x)*4*z, py = y - f.z*z - 10*z - p*H;
      g.globalAlpha = Math.min(1, p*5)*Math.pow(1 - p, .7)*.85*dark; g.drawImage(img, px - img.width*sc/2, py - img.height*sc/2, img.width*sc, img.height*sc); } }
  g.globalAlpha = 1;
  // ash drifting down over the field, anchored to the world (a pan never slides it), its count by the saver
  { const n = WFX.ash[full ? 1 : 0], [ox, oy] = S(0, 0);
    for (let i = 0; i < n; i++){ const h1 = (i*2654435761) >>> 0, fall = (now*(9 + (h1 % 7)) + (h1 % 997)) % 512, sway = Math.sin(now*.8 + i)*6;
      const x = ((((h1 >>> 10) % 512) + ox + sway + wind*fall*.3) % 512 + 512) % 512, y = ((fall + oy) % 512 + 512) % 512; g.fillStyle = ASHC[i % 3];
      for (let tx = x; tx < wv; tx += 512) for (let ty = y; ty < wh; ty += 512) g.fillRect(Math.round(tx), Math.round(ty), i % 5 === 0 ? 2 : 1, 1); } }
}
/* the smoke over the day: the light a little browner and dimmer where the fires burn (a single fill) */
export function smokeSky(g, wv, wh){ g.fillStyle = 'rgba(58,44,38,.10)'; g.fillRect(0, 0, wv, wh); }

/* ------------------------------------------------------------ the war's own marks, a ring of WFX.marks */
export function newMarks(){ return {list: [], i: 0, fires: [], seen: new Set(), t: 0, land: null}; }
const pushMark = (M, m) => { if (M.list.length < WFX.marks) M.list.push(m); else { M.list[M.i] = m; M.i = (M.i + 1) % WFX.marks; } };
export function noteMarks(M, W, now){
  const A = W.ash, breath = A.move === 'breath' || A.move === 'burn' || A.move === 'storm' || A.move === 'pillar';
  if (breath && now - M.t > .3){ M.t = now; const T = A.mind && A.mind.breath || A, j = (M.list.length*7919) % 100/100; pushMark(M, {k: 'scorch', v: 2 + (M.list.length % 2), x: T.x + (j - .5)*4, y: T.y + (((j*31) % 1) - .5)*3});
    if (M.fires.length < 6 && j < .2) M.fires.push({x: T.x, y: T.y, z: 2, r: .7, low: 1}); }
  if (A.state === 'land' && !(M.land && Math.hypot(M.land[0] - A.x, M.land[1] - A.y) < 6)){ M.land = [A.x, A.y]; pushMark(M, {k: 'crater', v: 3, x: A.x, y: A.y + 1}); pushMark(M, {k: 'scorch', v: 3, x: A.x - 2, y: A.y}); pushMark(M, {k: 'churn', v: 3, x: A.x + 2, y: A.y + 2}); }
  for (const C of W.cos.concat(W.host)){ const gone = C.state === 'broken' || C.state === 'gone' || C.pool <= 0, key = (C.side ? 'h' : 'c') + C.id;
    if (!gone || M.seen.has(key) || C.x == null) continue; M.seen.add(key);
    for (let k = 0; k < 4; k++){ const a = (C.id*1.7 + k*1.9), r = 1 + k; pushMark(M, {k: k % 2 ? 'debris' : k ? 'arrows' : 'churn', v: (C.id + k) % 8, x: C.x + Math.cos(a)*r, y: C.y + Math.sin(a)*r*.6}); } }
}
export function drawMarks(g, M, S, z, wv, wh){
  for (const m of M.list){ const [x, y] = S(m.x, m.y); if (x < -80 || y < -40 || x > wv + 80 || y > wh + 40) continue; const img = decal(m.k, m.v); g.drawImage(img, x - img.width*z/2, y - img.height*z/2, img.width*z, img.height*z); } }
