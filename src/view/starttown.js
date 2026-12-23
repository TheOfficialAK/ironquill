/* The start page's backdrop in a town by night (iq-m5-423; the user, 23 Dec: "yes, draw the town. the heroes should not
   look pasted"): the Company, seen from behind, come into a town's square after dark. An inn at the left with its lattice
   windows lit, a mug on its sign and a lantern either side of the arched door; houses climbing the hill between terrace
   walls to the town wall, the clock tower over them, the far range and a thin moon; two market stalls shut for the night,
   steps up the hill, a roofed well at the right; wet cobbles growing towards us. One light for everything, the Company
   too: the inn's lanterns warm from the left, the moon cool from the upper right (LT, read by the walls, the stones and
   view/startback.js lamp), so their shade falls to the right over the stones and the wet square holds a little of them.
   Live: the lanterns, a window or two, chimney smoke, stars, the lamps' shine on the wet stones, the Company breathing
   with their feet planted; nothing solid moves. Built a step at a time and cached. View only. */
import { Buf, Mask, hex, mix, hash, fbm, bayer, dot, box, lightAt, stepOf, rampFor, pick, clamp, DARK, masonry, courses, stars, SW, SH } from './startbits.js';
import { heroBack } from './startback.js';
export const TOWN_LAYERS = ['base'];
/* ---- the materials: a warm, a middle and a cold ramp each, lightest first */
const PLAS = {warm: ['#f0cc98', '#cc9c76', '#a07462', '#785654', '#56404c', '#3c2f42', '#262032'], mid: ['#c8b0a8', '#a08a90', '#7c6a7c', '#5c5068', '#443c56', '#302c46', '#201e34'], cold: ['#a4acd8', '#8288ba', '#666a9c', '#4e5082', '#3c3d69', '#2c2d52', '#1e1e3c']};
const OAK = {warm: ['#c08450', '#925e40', '#6c4538', '#4e3330', '#38262c', '#281d26', '#1a151e'], mid: ['#7a5c58', '#5c454a', '#443440', '#332836', '#271f2e', '#1d1828', '#151220'], cold: ['#6c6a98', '#54527e', '#403e66', '#312f52', '#262442', '#1d1b34', '#161428']};
const ROOF = {warm: ['#b8a8b8', '#8e86a4', '#6c6a90', '#52547c', '#3d4066', '#2c2f50', '#1e203a'], mid: ['#94a4dc', '#7080be', '#54649e', '#414f82', '#313c68', '#242c50', '#191e3a'], cold: ['#9cb0ea', '#7488c8', '#5668a4', '#425286', '#323e6a', '#252d52', '#1a1f3c']};
const ROCK = {warm: ['#ecc694', '#be9274', '#93705f', '#6e5554', '#50404a', '#382e3e', '#241e2e'], mid: ['#a8a0b4', '#847c98', '#665f7e', '#4d4866', '#3a3650', '#2a283e', '#1c1b2e'], cold: ['#98a4d4', '#767fb2', '#5a6192', '#454a76', '#34385e', '#262947', '#1a1c34']};
const COBB = {warm: ['#dca67c', '#b48068', '#90665c', '#705056', '#543e4e', '#3c2f44', '#261f34'], mid: ['#a898b4', '#82759c', '#645a84', '#4b456c', '#383456', '#292643', '#1c1a32'], cold: ['#8c98d4', '#6a74b2', '#505890', '#3d4272', '#2e315a', '#222445', '#181932']};
const LEAF = {warm: ['#d8c86c', '#a8a050', '#7c7e42', '#585f3a', '#3e4634', '#2a3230', '#1c2228'], mid: ['#7c9c7c', '#5e7e68', '#466256', '#344c48', '#26383c', '#1c2a32', '#141e28'], cold: ['#6a90a0', '#4e7086', '#3a566c', '#2c4256', '#203246', '#182638', '#111a2a']};
const AMB = ['#fff0b4', '#ffd070', '#f6a644', '#c8702e', '#7a4028'], IRONC = '#1a1626';
/* ---- where things stand */
const BACK = 175;                                                  // the square's far edge
const INN = {x1: 47, base: 203, jet: 163, eave: 134, ridge: 100, door: 26};
const LAMPS = [[12, 178, 203], [41, 178, 203], [72, 160, 176], [108, 163, 178]];      // the inn's two, the steps', the terrace's: x, y, and the ground under each
const CLOCK = {x: 101, y: 114, r: 5.6};
const MOON = [119, 77];
/* the one light: lanterns and the inn's windows warm, the moon and the sky cool */
const LT = [{x: 12, y: 180, r: 15, k: .95}, {x: 41, y: 180, r: 18, k: 1.05}, {x: 30, y: 150, r: 14, k: .3}, {x: 62, y: 208, r: 36, k: .38, sq: .5}, {x: 72, y: 162, r: 13, k: .85}, {x: 108, y: 165, r: 13, k: .85}, {x: 118, y: 40, r: 210, k: .3, cold: true}];
/* a block's ramp is warm, middling or cold, never a chequer of two: its share kept off rampFor's blends */
const snap = ([w, c]) => { const s = w + c || 1e-6, sh = c/s, k = sh > .6 && sh <= .64 ? .59 : sh >= .3 && sh < .34 ? .35 : sh; return [s*(1 - k), s*k]; };
const light = (x, y) => snap(lightAt(LT, x, y, 1));
const tone = (R, x, y, d = 0, g = 1.1) => { const [w, c] = light(x, y); return pick(rampFor(R, w, c, x, y), clamp(stepOf((w + c)*g) + d, 0, 6)); };
/* flat facets: a region cut by idOf into pieces, each one colour by the light at its middle */
function facets(B, M, idOf, R, d = 0, g = 1.1){ const F = new Map(); M.each((x, y) => { const k = idOf(x, y); let f = F.get(k); if (!f) F.set(k, f = {x: 0, y: 0, n: 0}); f.x += x; f.y += y; f.n++; });
  M.each((x, y) => { const f = F.get(idOf(x, y)); if (!f.c){ const [w, c] = light(f.x/f.n, f.y/f.n); f.w = w; f.k = c; f.c = clamp(stepOf((w + c)*g) + d, 0, 6); } B.set(x, y, pick(rampFor(R, f.w, f.k, x, y), clamp(f.c + (hash(x, y, 3) < .05 ? 1 : 0), 0, 6))); }); }
const P = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return Mask.win(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)).poly(pts); };
const line = (x0, y0, x1, y1, fn) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) fn(Math.round(x0 + (x1 - x0)*k/n), Math.round(y0 + (y1 - y0)*k/n), k); };
/* slates over a slope: courses of tiles, the lit ridge along its top */
function slates(B, M, h, w, ox, oy, d, seed){ const c = courses(h, w, ox, oy, seed); masonry(B, M.ox, M.oy, M.ox + M.w, M.oy + M.h, (x, y) => M.at(x, y), c, (x, y) => { const [W, C] = light(x, y); return snap([W*.4, C*(1 - d*.28)]); }, ROOF, {gain: 1.25, wear: .3}); }
/* a lit window: a dark frame, amber panes brighter at the top, a lattice when it is big enough to read */
function win(B, x, y, w, h, o = {}){ for (let yy = -1; yy <= h; yy++) for (let xx = -1; xx <= w; xx++){ const edge = xx < 0 || yy < 0 || xx === w || yy === h;
    if (edge){ B.set(x + xx, y + yy, tone(OAK, x + xx, y + yy, 1)); continue; }
    if (o.off){ B.set(x + xx, y + yy, hex(yy === 0 ? '#3a4478' : '#20244a')); continue; }
    const lat = o.lattice && ((xx + yy) % 6 === 3 || ((xx - yy) % 6 + 6) % 6 === 4), mul = o.mul && xx === (w >> 1);
    B.set(x + xx, y + yy, hex(mul ? '#6a3a2a' : lat ? '#b8642e' : yy < h*.4 ? AMB[0] : yy < h*.75 ? AMB[1] : AMB[2])); } }
/* a gabled house: its front to us, one slope of its roof and its side wall running back to the side s */
function house(B, o){ const {x0, x1, base, eave, peak, s, dep} = o, xm = (x0 + x1)/2, ex = s > 0 ? x1 + 1.5 : x0 - 1.5, wx = s > 0 ? x1 : x0;
  facets(B, P([[wx, eave], [wx + s*dep, eave], [wx + s*dep, base - 1], [wx, base]]), () => 0, PLAS, s > 0 ? 1 : 2);
  if (o.sw) for (const [a, b, c, d] of o.sw) win(B, a, b, c, d);
  const SL = P([[xm, peak - 1], [xm + s*dep, peak - 1], [ex + s*dep, eave + 2], [ex, eave + 2]]); slates(B, SL, 3, 4, 0, peak, s > 0 ? 0 : 1, o.seed);
  if (o.ch){ const [cx, cy, cw, chh] = o.ch; for (let y = cy; y < cy + chh; y++) for (let x = cx; x < cx + cw; x++) B.set(x, y, tone(ROCK, x, y, x === cx + cw - 1 ? 0 : y === cy ? 0 : 2)); }
  for (let k = 0; k <= dep; k++) B.tint(Math.round(xm + s*k), peak - 1, [168, 186, 240], .55);
  const front = P([[x0, base], [x0, eave], [xm, peak], [x1, eave], [x1, base]]), h = base - eave;
  facets(B, front, (x, y) => (y < eave ? 0 : 1) + ':' + Math.floor((x - x0)/((x1 - x0)/2)), PLAS, 0);
  // the frame: posts, the beam at the eaves, a king post and braces
  const oak = (x, y) => { if (front.at(x, y)) B.set(x, y, tone(OAK, x, y, 1)); };
  for (let y = eave; y < base; y++){ oak(x0, y); oak(x1 - 1, y); } for (let x = x0; x < x1; x++){ oak(x, eave); if (h > 12) oak(x, base - 1); }
  if (o.king) for (let y = Math.ceil(peak); y < eave; y++) oak(Math.floor(xm), y);
  if (o.brace){ line(x0 + 1, base - 2, x0 + 4, eave + 1, oak); line(x1 - 2, base - 2, x1 - 5, eave + 1, oak); }
  // the verge boards, the moon on the side that faces it
  line(xm - .5, peak - 1, x0 - 2, eave + 1, (x, y) => { B.set(x, y, pick(ROOF.cold, 3)); B.set(x, y + 1, pick(ROOF.cold, 6)); });
  line(xm - .5, peak - 1, x1 + 1, eave + 1, (x, y) => { B.set(x, y, pick(ROOF.cold, 1)); B.set(x, y + 1, pick(ROOF.cold, 5)); });
  for (const [a, b, c, d, off] of o.win || []) win(B, a, b, c, d, {off, mul: c > 4}); }
/* a clump of leaves: small lobes, lit on top */
function bush(B, x, y, rx, ry, seed, d = 0){ for (let yy = Math.floor(y - ry); yy <= y + ry; yy++) for (let xx = Math.floor(x - rx); xx <= x + rx; xx++){ const u = (xx + .5 - x)/rx, v = (yy + .5 - y)/ry, n = (fbm(xx*.45, yy*.45, seed, 2) - .5)*.9; if (u*u + v*v > 1 + n) continue;
    const l = -v*.8 + (fbm(xx*.5, yy*.5, seed + 3, 2) - .5)*1.6; B.set(xx, yy, tone(LEAF, xx, yy, d + (l > .35 ? 0 : l > -.2 ? 1 : 2))); } }
/* ---- the cobbles: rounded stones in rows that grow towards us */
const ROWS = (() => { const L = []; let y = BACK; while (y < SH){ const h = Math.max(2, Math.round((y - 122)*.056)); L.push({y, h}); y += h; } return L; })();
const STONES = ROWS.map((R, ri) => { const L = []; let x = -Math.floor(hash(ri, 1, 81)*R.h*2) - 2; while (x < SW + 4){ const w = Math.max(3, Math.round(R.h*((R.h < 5 ? .95 : 1.35) + hash(ri, x + 40, 82)) + 1)); L.push({x, w, y: R.y, h: R.h, v: hash(ri, x + 40, 83)}); x += w; } return L; });
/* the wet stones' shine under a lamp: short dashes down the rows below it, fewer and fainter further off */
const SHINE = LAMPS.concat([[27, 150, 206]]).flatMap(([lx, , gy], k) => ROWS.filter(R => R.y > gy + 1 && R.y < gy + (k < 2 ? 46 : k === 4 ? 40 : 26)).map((R, i) => { const f = 1 - (R.y - gy)/(k < 2 ? 48 : 42), v = hash(i, k, 87); return v < .3 ? null : {x: Math.round(lx + (hash(i, k, 88) - .5)*(3 + i*.7)), y: R.y + (R.h > 3 ? 1 : 0), w: 2 + Math.round(hash(i, k, 89)*(1 + R.h*.7)), a: f*(.45 + .5*v), k}; }).filter(Boolean));

export function* buildTown(info){
  const B = new Buf(SW, SH);
  // the sky, its stars, long thin clouds, a thin moon with its dark side just seen
  { const C = ['#0b0920', '#0e0c28', '#131134', '#191742', '#201e50', '#29285e', '#33326c'], E = [22, 46, 68, 88, 106, 122]; for (let y = 0; y < 150; y++) for (let x = 0; x < SW; x++){ const yy = y + (fbm(x*.04, y*.05, 40, 2) - .5)*14; let i = 0; while (i < E.length && yy > E[i] + (bayer(x, y) - .5)*3) i++; B.set(x, y, hex(C[i])); } } stars(B, 112, 64, 31);
  for (const [cx, cy, w, s] of [[20, 74, 34, 1], [120, 92, 30, 2], [66, 90, 22, 3], [30, 104, 20, 4]]) for (let x = -w; x <= w; x++){ const q = 1 - (x/w)**2, yy = cy + Math.round(Math.sin(x*.12 + s)*1.4 - x*.05), t = Math.round(q*2.4 + fbm(x*.16, s, 41, 2)*2.4 - 1.5); for (let k = 0; k < t; k++) B.tint(cx + x, yy + k, k ? [62, 52, 116] : [84, 70, 140], .55); }
  { const [mx, my] = MOON, r = 6.5; for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++){ const d = Math.hypot(x + .5, y + .5), e = Math.hypot(x + 3.6, y + 2.2);
      if (d < r) B.set(mx + x, my + y, e < r - .4 ? [38, 38, 84] : d > r - 1 ? [206, 212, 240] : [250, 246, 226]); else if (d < r + 8){ if (d > r + 5 && bayer(mx + x, my + y) > .5) continue; B.add(mx + x, my + y, [110, 120, 190], d < r + 3 ? .26 : .13); } } }
  yield;
  // the far range in two planes, the moon on its right-hand faces
  for (const [seed, base, amp, a, b, PK] of [[1, 143, 1, [84, 86, 150], [56, 56, 116], [[14, 22], [52, 27], [84, 17], [132, 24]]], [2, 146, 1, [48, 56, 104], [36, 40, 84], [[34, 13], [70, 17], [118, 14], [146, 18]]]]){
    const top = x => base - Math.max(...PK.map(([px, h]) => h*amp - Math.abs(x - px)*(.62 + .25*hash(px, 1, seed)))) - (fbm(x*.25, seed, 43, 2) - .5)*3;
    for (let x = 0; x < SW; x++){ const t = Math.round(top(x)), lit = top(x + 1.5) > top(x - 1.5); for (let y = t; y < 150; y++){ let c = lit ? a : b; if (y - t < 3 + 2*fbm(x*.4, y*.3, 44, 2) && seed === 1 && t < 126) c = lit ? [150, 156, 214] : [92, 94, 158]; B.set(x, y, mix(c, [52, 50, 104], clamp((y - 128)/20, 0, .7))); } } }
  yield;
  // the town wall along the hill's top, a round tower on it
  const inWall = (x, y) => y >= 143 + ((x % 6) < 3 ? 0 : 2) + (x < 60 ? 1 : 0) && y < 160, inTw = (x, y) => Math.abs(x + .5 - 69) < 5 && y >= 134 + ((x % 4) < 2 ? 0 : 2) && y < 160;
  masonry(B, 40, 132, SW, 160, inWall, courses(3, 6, 0, 143, 6), (x, y) => { const [w, c] = light(x, y); return snap([w*.3, c*.8]); }, ROCK, {gain: 1});
  masonry(B, 60, 132, 80, 160, inTw, courses(3, 5, 0, 134, 7), (x, y) => { const [w, c] = light(x, y); return snap([w*.3, c*(1 + (x - 69)*.1)]); }, ROCK, {gain: 1.05});
  for (let y = 134; y < 150; y++) B.tint(73, y, [140, 154, 214], .4); B.set(69, 140, hex(AMB[2])); B.set(69, 141, hex(AMB[3]));
  yield;
  // the clock tower: a square shaft, corner spirelets, a tall slate spire, the lit clock, a belfry's lancets
  { const {x: cx, y: cy, r} = CLOCK, hw = 8;
    masonry(B, cx - hw, 104, cx + hw, 166, (x, y) => x >= cx - hw && x < cx + hw && y >= 104, courses(3, 5, 0, 104, 8), (x, y) => { const [w, c] = light(x, y); return snap([w*.35, c*(x > cx + 3 ? 1.25 : .85)]); }, ROCK, {gain: 1.15});
    for (const sx of [cx - hw, cx + hw - 1]) for (let y = 97; y < 106; y++){ const w = y < 100 ? 0 : 1; for (let x = sx - w; x <= sx + w; x++) B.set(x, y, pick(ROOF.cold, x >= sx ? 2 : 4)); }
    for (let y = 84; y < 104; y++){ const w = (y - 83)*.31; for (let x = Math.floor(cx - w); x < cx + w; x++) B.set(x, y, pick(ROOF.cold, (x >= cx + w - 1.2 ? 1 : x >= cx ? 3 : 5) + (y % 3 === 0 ? 1 : 0))); }
    for (let x = cx - hw - 1; x <= cx + hw; x++){ B.set(x, 104, pick(ROCK.cold, 1)); B.set(x, 105, pick(ROCK.cold, 5)); B.set(x, 123, pick(ROCK.cold, 2)); B.set(x, 124, pick(ROCK.cold, 5)); }
    B.set(cx - 1, 82, hex('#c8a45c')); B.set(cx - 1, 83, hex('#e8c87a'));
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++){ const d = Math.hypot(x + .5 - cx, y + .5 - cy); if (d > r + .9) continue; B.set(x, y, hex(d > r ? '#3a2a34' : d > r - 1.1 ? AMB[2] : AMB[1])); }
    for (let k = 0; k < 4; k++) B.set(cx - .5 + Math.round(Math.cos(k*Math.PI/2)*(r - 1.4)), cy - .5 + Math.round(Math.sin(k*Math.PI/2)*(r - 1.4)), hex('#8a4a2c'));
    line(cx - 1, cy - 1, cx - 1, cy - 4, (x, y) => B.set(x, y, hex('#4a2820'))); line(cx - 1, cy - 1, cx - 3, cy - 2, (x, y) => B.set(x, y, hex('#4a2820')));
    for (const lx of [cx - 4, cx + 2]) for (let y = 128; y < 136; y++) for (let x = lx; x < lx + 2; x++) B.set(x, y, hex(y < 131 ? AMB[1] : AMB[2])); }
  yield;
  // the hill between the houses: dark gardens and walls
  for (let x = 40; x < SW; x++) for (let y = 152 + Math.round(3*fbm(x*.1, 1, 45, 2)); y < BACK + 1; y++) B.set(x, y, tone(LEAF, x, y, 3 + (fbm(x*.3, y*.3, 46, 2) > .55 ? 0 : 1)));
  // the back row
  house(B, {x0: 56, x1: 72, base: 172, eave: 154, peak: 142, s: -1, dep: 9, seed: 11, win: [[64, 158, 4, 5]], king: true, ch: [54, 138, 3, 6]});
  house(B, {x0: 110, x1: 122, base: 160, eave: 150, peak: 142, s: 1, dep: 20, seed: 12, win: [[114, 152, 3, 4]], king: true});
  yield;
  // the middle row, larger and nearer
  house(B, {x0: 79, x1: 97, base: 171, eave: 156, peak: 144, s: 1, dep: 12, seed: 13, win: [[82, 159, 4, 5], [90, 159, 4, 5]], king: true, ch: [101, 141, 3, 7]});
  yield;
  house(B, {x0: 119, x1: 143, base: 180, eave: 152, peak: 135, s: -1, dep: 7, seed: 15, win: [[124, 156, 5, 6], [133, 156, 5, 6], [129, 144, 4, 5]], brace: true});
  // the terrace wall under the houses, broken by the steps; ivy over it
  const inTer = (x, y) => (x >= 79 && x < 122 && y >= 168 + (x > 100 ? 0 : 1) && y < 180) || (x >= 60 && x < 68 && y >= 170 && y < 178);
  masonry(B, 58, 166, 124, 180, inTer, courses(3, 6, 0, 168, 9), light, ROCK, {gain: 1.15});
  for (let x = 79; x < 122; x++) B.set(x, 167 + (x > 100 ? 0 : 1), tone(ROCK, x, 167, -1));
  for (let k = 0; k < 6; k++){ const y = 177 - k*2, x0 = 68 + k*.5, x1 = 79 - k*.4; for (let x = Math.round(x0); x < x1; x++){ B.set(x, y, tone(ROCK, x, y, 2)); B.set(x, y - 1, tone(ROCK, x, y - 1, 0)); } }
  bush(B, 84, 168, 5, 3, 51, 0); bush(B, 98, 169, 4, 2.6, 52, 0); bush(B, 63, 170, 4, 2.6, 53, 1);
  yield;
  // the cobbled square
  for (let y = BACK; y < SH; y++) for (let x = 0; x < SW; x++) B.set(x, y, tone(COBB, x, y, y < 186 ? 1 : y < 204 ? 2 : 3, .9));
  for (const R of STONES) for (const S of R){ const h = S.h - (S.h > 4 ? 1 : 0) - (S.h > 2 ? 1 : 0), w = S.w - 1, y0 = S.y + (S.h > 4 && S.v > .5 ? 1 : 0), cx = S.x + w/2, cy = S.y + S.h/2, [lw, lc] = light(cx, cy), far = clamp((S.y - 226)/80, 0, 1), i0 = clamp(stepOf((lw + lc)*1.05*(1 - far*.4)) + (S.v < .2 ? 1 : S.v > .84 && S.h > 3 ? -1 : 0) + (S.h < 5 ? 1 : 0), 0, 5), q = lc/(lw + lc) + (hash(S.x, S.y, 86) - .5)*.22, ramp = q > .62 ? COBB.cold : q < .36 ? COBB.warm : COBB.mid;
    for (let v = 0; v <= h - (S.h > 2 ? 0 : 1); v++) for (let u = 0; u < w; u++){ const e = Math.min(u, w - 1 - u), f = Math.min(v, h - v); if (h > 2 && e + f < (h > 5 ? 2 : 1)) continue;
      B.set(S.x + u, y0 + v, pick(ramp, clamp(i0 + (h > 2 && (v === h || e + f < (h > 5 ? 3 : 1)) ? 1 : v === 0 ? -1 : 0), 0, 6))); } }
  for (let x = 40; x < SW; x++) for (let k = 0; k < 3; k++) B.tint(x, BACK + k, DARK, .35 - k*.1);
  yield;
  // two stalls shut for the night, their cloths striped
  for (const [x0, w, a, b, base] of [[86, 19, ['#d8a08c', '#8c5868'], ['#8a4452', '#4c2a48'], 183], [51, 14, ['#c8a890', '#7c6478'], ['#6c5a80', '#3c3458'], 185]]){
    const top = base - 17; for (const px of [x0 + 1, x0 + w - 2]) for (let y = top + 3; y < base; y++) B.set(px, y, tone(OAK, px, y, 0));
    for (let y = base - 7; y < base; y++) for (let x = x0 + 2; x < x0 + w - 2; x++) B.set(x, y, tone(OAK, x, y, y === base - 7 ? -1 : (x - x0) % 5 === 0 || y === base - 1 ? 3 : 1));
    for (let y = top + 5; y < base - 7; y++) for (let x = x0 + 2; x < x0 + w - 2; x++) B.set(x, y, tone(OAK, x, y, 4));
    for (let y = top; y < top + 6; y++) for (let x = x0 - (y - top > 2 ? 1 : 0); x < x0 + w + (y - top > 2 ? 1 : 0); x++){ const st = Math.floor((x - x0 + 60)/3) % 2; if (y === top + 5 && ((x - x0 + 60) % 3) === 1) continue; const [lw, lc] = light(x, y), wm = lw > lc*.8, q = y - top < 2 ? 0 : 1; let c = hex((st ? b : a)[wm ? 0 : 1]); if (q) c = mix(c, DARK, .3); if (y === top) c = mix(c, [190, 200, 240], .25); B.set(x, y, c); }
    for (let k = 0; k < 3; k++) for (let x = x0 - 1; x < x0 + w + 3; x++) B.tint(x, base + k, DARK, .45 - k*.14); }
  yield;
  // the near house at the right, cut by the frame

  bush(B, 113, 182, 5, 3.4, 54, 0); bush(B, 139, 184, 7, 4, 55, 0);
  yield;
  // the well: a round kerb of dressed stone, two posts, a little slate roof, the windlass and its bucket
  { const wx = 124, wy = 201, rx = 12, ry = 4, h = 10;
    for (let y = wy - 1; y < wy + 16; y++) for (let x = wx - 18; x < wx + 24; x++) if (((x - wx - 4)/18)**2 + ((y - wy - 8)/5)**2 < 1) B.tint(x, y, DARK, .42);
    const kerb = (x, y) => { const u = (x + .5 - wx)/rx; if (Math.abs(u) >= 1) return false; const e = Math.sqrt(1 - u*u)*ry; return y >= wy && y < wy + h + e - 1; };
    masonry(B, wx - rx, wy - 4, wx + rx, wy + h + ry, kerb, (x, y) => { const u = (x + .5 - wx)/rx, e = Math.sqrt(Math.max(0, 1 - u*u))*ry, r = Math.floor((y - e - wy + 8)/4); return r + ':' + Math.floor((Math.asin(clamp(u, -1, 1))/Math.PI + .5)*7 + (r % 2)*.5); }, (x, y) => { const [w, c] = light(x, y), u = (x - wx)/rx; return snap([w*(1.1 - u*.8) + .05, c*(1 + u*.35)]); }, ROCK, {gain: 1.35});
    for (let y = wy - ry; y <= wy + ry; y++) for (let x = wx - rx; x < wx + rx; x++){ const u = (x + .5 - wx)/rx, v = (y + .5 - wy)/ry, d = u*u + v*v; if (d >= 1) continue; B.set(x, y, d > .56 ? tone(ROCK, x, y, v < 0 ? 0 : -1, 1.3) : hex(v < 0 ? '#12101e' : '#1c1a30')); }
    for (const px of [wx - 10, wx + 8]) for (let y = 176; y < wy + 1; y++){ B.set(px, y, tone(OAK, px, y, -1)); B.set(px + 1, y, tone(OAK, px, y, 2)); }
    for (let x = wx - 8; x < wx + 8; x++){ B.set(x, 182, tone(OAK, x, 182, 0)); B.set(x, 183, tone(OAK, x, 183, 2)); } for (let x = wx - 4; x < wx + 4; x++) for (let y = 181; y < 185; y++) B.set(x, y, hex(x % 2 ? '#a88858' : '#6c5444'));
    for (let y = 185; y < 190; y++) B.set(wx, y, hex('#8a7050')); for (let y = 190; y < 196; y++) for (let x = wx - 3; x < wx + 3; x++) B.set(x, y, y === 192 ? hex('#5a5a74') : tone(OAK, x, y, x < wx ? -1 : 1));
    const RF = P([[wx - 11, 166], [wx + 11, 166], [wx + 15, 178], [wx - 15, 178]]); slates(B, RF, 4, 5, 0, 166, 0, 16); for (let x = wx - 11; x < wx + 11; x++) B.set(x, 166, pick(ROOF.cold, 0)); for (let x = wx - 15; x < wx + 15; x++) B.set(x, 178, pick(ROOF.cold, 6)); }
  yield;
  // the inn. Its side, running back; the ground floor in dressed stone; the upper floor on its bressumer, timbered
  const I = INN;
  facets(B, P([[I.x1 + 3, I.eave], [I.x1 + 9, I.eave + 3], [I.x1 + 9, I.jet - 1], [I.x1 + 3, I.jet + 2]]), () => 0, PLAS, 2); facets(B, P([[I.x1, I.jet], [I.x1 + 6, I.jet], [I.x1 + 6, I.base - 7], [I.x1, I.base]]), (x, y) => Math.floor(y/5), ROCK, 2);
  masonry(B, 0, I.jet, I.x1, I.base, (x, y) => x < I.x1 && y >= I.jet, courses(5, 9, 0, I.jet, 10), light, ROCK, {gain: 1.05});
  facets(B, P([[0, I.eave], [I.x1 + 3, I.eave], [I.x1 + 3, I.jet], [0, I.jet]]), (x, y) => Math.floor(x/9) + ':' + (y < 154 ? 0 : 1), PLAS, 0);
  const oak = (x, y, d = 1) => B.set(x, y, tone(OAK, x, y, d));
  for (let x = 0; x < I.x1 + 3; x++){ oak(x, I.eave + 1, 2); oak(x, I.eave + 2, 1); oak(x, 154, 0); oak(x, 155, 2); for (let y = I.jet - 3; y < I.jet + 1; y++) oak(x, y, y === I.jet - 3 ? -1 : y === I.jet ? 3 : 1); }
  for (const px of [0, 9, 42, I.x1 + 1]) for (let y = I.eave + 1; y < I.jet - 3; y++){ oak(px, y, 0); oak(px + 1, y, 2); }
  for (const bx of [3, 45]) line(bx, 153, bx + 3, I.eave + 4, (x, y) => oak(x, y, 1));
  for (const bx of [15, 24, 33]) line(bx, 159, bx + 5, 156, (x, y) => oak(x, y, 1));
  for (const wx of [12, 22, 32]) win(B, wx, 139, 8, 13, {lattice: true});
  for (const bx of [3, 17, 34, 46]) for (let k = 0; k < 5; k++) for (let x = bx; x < bx + 2 + (k < 2 ? 1 : 0); x++) oak(x, I.jet + 1 + k, k < 1 ? 0 : 2);      // the brackets under the jetty
  for (let x = 0; x < I.x1; x++) for (let k = 0; k < 3; k++) B.tint(x, I.jet + 1 + k, DARK, .4 - k*.1);
  yield;
  // the great slate roof, its cross gable and window, the chimney
  for (let y = 88; y < 108; y++) for (let x = 7; x < 14; x++) B.set(x, y, tone(ROCK, x, y, y < 90 ? -1 : x > 11 ? 0 : (y % 4 === 0 || (x + (Math.floor(y/4) % 2)*3) % 5 === 0) ? 2 : 1));
  slates(B, P([[0, I.ridge], [I.x1 - 5, I.ridge], [I.x1 + 6, I.eave + 1], [0, I.eave + 1]]), 4, 6, 0, I.ridge, 0, 17);
  for (let x = 0; x < I.x1 - 4; x++){ const y = I.ridge + Math.round((fbm(x*.12, 1, 47, 2) - .5)*2.4), cap = x % 5 === 4; B.set(x, y - 1, pick(ROOF.cold, cap ? 2 : 0)); B.set(x, y, pick(ROOF.cold, cap ? 4 : 2)); if (y < I.ridge) B.set(x, y + 1, pick(ROOF.cold, 4)); }
  line(I.x1 - 5, I.ridge, I.x1 + 6, I.eave + 1, (x, y) => { B.set(x, y, pick(ROOF.cold, 0)); B.set(x - 1, y, pick(ROOF.cold, 2)); });
  for (let x = 0; x < I.x1 + 7; x++){ B.set(x, I.eave + 1, pick(ROOF.cold, 5)); B.tint(x, I.eave + 2, DARK, .5); B.tint(x, I.eave + 3, DARK, .3); }
  { const gx = I.door, x0 = gx - 12, x1 = gx + 12, pk = 107, ev = 128, G = P([[x0, ev], [gx, pk], [x1, ev], [x1, I.eave + 1], [x0, I.eave + 1]]);
    facets(B, G, x => x < gx ? 0 : 1, PLAS, 0); G.each((x, y) => { if (x === x0 || x === x1 - 1 || y === ev + 4) oak(x, y, 1); }); for (let y = pk; y < 116; y++) oak(gx - 1, y, 1);
    line(gx - 7, ev + 3, gx - 9, 121, (x, y) => oak(x, y, 1)); line(gx + 6, ev + 3, gx + 8, 121, (x, y) => oak(x, y, 1)); win(B, gx - 4, 118, 8, 9, {lattice: true});
    line(gx - 1, pk - 2, x0 - 3, ev + 2, (x, y) => { B.set(x, y - 1, pick(ROOF.cold, 2)); B.set(x, y, pick(ROOF.cold, 4)); B.set(x, y + 1, pick(ROOF.cold, 6)); }); line(gx, pk - 2, x1 + 2, ev + 2, (x, y) => { B.set(x, y - 1, pick(ROOF.cold, 0)); B.set(x, y, pick(ROOF.cold, 3)); B.set(x, y + 1, pick(ROOF.cold, 6)); }); }
  yield;
  // the arched door in its ring of voussoirs, a step before it
  { const cx = I.door, ay = 180, R0 = 8, inD = (x, y, r) => { const dx = Math.abs(x + .5 - cx); return dx < r && y < I.base && (y >= ay || Math.hypot(dx, y + .5 - ay) < r); };
    for (let y = ay - R0 - 4; y < I.base; y++) for (let x = cx - R0 - 4; x < cx + R0 + 4; x++){ if (!inD(x, y, R0 + 3)) continue;
      if (!inD(x, y, R0)){ const a = y < ay ? Math.floor((Math.atan2(y + .5 - ay, x + .5 - cx) + Math.PI)/Math.PI*7) : 20 + Math.floor((y - ay)/5), joint = y < ay ? Math.abs(((Math.atan2(y + .5 - ay, x + .5 - cx) + Math.PI)/Math.PI*7) % 1) < .16 : (y - ay) % 5 === 4; B.set(x, y, tone(ROCK, x, y, joint ? 2 : (hash(a, 1, 61) < .4 ? 0 : -1), 1.15)); continue; }
      const edge = !inD(x - 1, y, R0) || !inD(x, y - 1, R0), pl = (x - cx + 20) % 4 === 0, band = y === 184 || y === 197; B.set(x, y, band ? hex(x % 4 === 1 ? '#8a8494' : '#3a3646') : tone(OAK, x, y, edge ? 4 : pl ? 3 : 1)); }
    for (const [hx, hy] of [[4, 190], [3, 191], [5, 191], [4, 192]]) B.set(cx + hx, hy, hex('#f0c070'));
    for (let y = I.base - 1; y < I.base + 2; y++) for (let x = cx - 13; x < cx + 13; x++) B.set(x, y, tone(ROCK, x, y, y === I.base - 1 ? -1 : y === I.base ? 1 : 3)); }
  for (let x = 0; x < I.x1 + 1; x++) if (Math.abs(x - I.door) > 13) for (let k = 0; k < 3; k++) B.tint(x, I.base + k, DARK, .5 - k*.14);
  // ivy up the inn's left corner; barrels
  for (const [x, y, rx, ry, s] of [[3, 142, 5, 6, 56], [2, 156, 4, 7, 57], [4, 170, 4, 6, 58], [6, 134, 6, 3, 59], [2, 184, 3, 7, 60]]) bush(B, x, y, rx, ry, s, 0);
  for (const [bx, by, w, h] of [[7, 208, 10, 13], [51, 201, 8, 11]]){ for (let x = bx - w/2 - 1; x < bx + w/2 + 6; x++) for (let k = -1; k < 2; k++) B.tint(x, by + k, DARK, .4);
    for (let y = by - h; y < by; y++){ const v = (y - by + h/2)/(h/2), hw = w/2 - (Math.abs(v) > .7 ? 1 : 0); for (let x = Math.ceil(bx - hw); x < bx + hw; x++){ const u = (x + .5 - bx)/hw, hoop = y === by - h + 3 || y === by - 4; B.set(x, y, hoop ? hex(u > .4 ? '#7a7690' : '#3c384c') : y === by - h ? tone(OAK, x, y, -2) : tone(OAK, x, y, (bx > 40 ? -u : u) > .3 ? 0 : Math.abs(u) > .75 ? 3 : (x - bx) % 3 === 0 ? 2 : 1)); } } }
  yield;
  // the sign on its iron arm: a shield board with a gilt mug
  { const sx = 52, sy = 153; for (let x = I.x1 + 3; x < sx + 11; x++) B.set(x, sy - 5, hex(IRONC)); line(I.x1 + 3, sy, I.x1 + 8, sy - 4, (x, y) => B.set(x, y, hex(IRONC))); for (const cx of [sx + 1, sx + 8]) for (let y = sy - 4; y < sy; y++) B.set(cx, y, hex('#3a3448'));
    for (let y = 0; y < 13; y++) for (let x = 0; x < 10; x++){ const cut = y > 9 ? y - 9 : 0; if (x < cut || x > 9 - cut) continue; const e = x === cut || x === 9 - cut || y === 0 || y === 12; B.set(sx + x, sy + y, hex(e ? (x < 5 ? '#c08850' : '#7a5640') : '#2c1c26')); }
    ['.###..', '#####.', '####.#', '####.#', '#####.', '####..'].forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') B.set(sx + 2 + x, sy + 3 + y, hex(y === 0 ? '#fff4d0' : y === 1 ? '#ffe08a' : x === 1 ? '#ffd070' : x > 3 ? '#c88a3c' : '#e8a848')); })); }
  // the lanterns' iron: the bracket and the case (their light is live)
  for (const [lx, ly] of LAMPS){ B.set(lx, ly - 4, hex(IRONC)); for (let x = -1; x <= 1; x++) B.set(lx + x, ly - 3, hex(IRONC)); for (let x = -2; x <= 2; x++) B.set(lx + x, ly - 2, hex('#2c2636')); for (let y = -1; y < 4; y++){ B.set(lx - 2, ly + y, hex(IRONC)); B.set(lx + 2, ly + y, hex(IRONC)); for (let x = -1; x <= 1; x++) B.set(lx + x, ly + y, hex(y < 1 ? AMB[0] : y < 3 ? AMB[1] : AMB[2])); } for (let x = -1; x <= 1; x++) B.set(lx + x, ly + 4, hex(IRONC)); }
  yield;
  // the lamps' shine on the wet stones, at rest (it glimmers live)
  for (const s of SHINE) for (let x = 0; x < s.w; x++) B.tint(s.x - (s.w >> 1) + x, s.y, s.a > .5 ? [255, 206, 120] : [240, 160, 84], s.a*.8);
  // the soft band behind the tagline
  for (let y = 56; y < 70; y++){ const a = .25*Math.sin((y - 56)/14*Math.PI); for (let x = 0; x < SW; x++) B.tint(x, y, [6, 6, 16], a); }
  return townFrom(info, {base: B.canvas()}, {});
}
/* the Company's places in the square, by how many they are: a loose group, never a rank */
const SPOT = {1: [[76, 215]], 2: [[67, 214], [85, 216]], 3: [[61, 216], [77, 213], [93, 216]], 4: [[58, 215], [72, 212], [87, 216], [101, 213]]};
/* one hero's shade on the stones: long and low, away from the inn's lanterns, thinning as it goes */
const SHADE = {w: 34, h: 14};
function shade(){ const B = new Buf(SHADE.w, SHADE.h), M = new Mask(SHADE.w, SHADE.h); M.poly([[1, 1], [10, 1], [25, 7], [22, 10], [6, 4]]); M.ell(25, 9.5, 4, 2.4); M.ell(5.5, 2, 5.5, 2);
  M.each((x, y) => B.set(x, y, DARK, x < 12 ? .66 : x < 21 ? .54 : .36)); return B.canvas(); }
/* a lantern's glow in three clean rings, no chequer on the pale stone */
function glow(r){ const B = new Buf(27, 27); for (let y = 0; y < 27; y++) for (let x = 0; x < 27; x++){ const q = Math.hypot(x - 13, y - 13)/r; if (q < 1) B.set(x, y, [255, 168, 84], q < .42 ? .3 : q < .72 ? .17 : .08); } return B.canvas(); }
/* a hero upside down in the wet stones: broken by the joints, fading out below the feet */
function mirror(p){ const n = 15, B = new Buf(p.w, n), d = p.img.getContext('2d').getImageData(0, 0, p.w, p.h).data;
  for (let y = 0; y < n; y++){ if ((y + p.foot) % 5 === 1) continue; const sy = p.h - 1 - Math.round(y*1.3); for (let x = 0; x < p.w; x++){ const i = (sy*p.w + x)*4; if (d[i + 3] > 128) B.set(x, y, [d[i], d[i + 1], d[i + 2]], .42*(1 - y/n)); } } return B.canvas(); }
export function townFrom(info, L, data){
  const C = (info.company || []).slice(0, 4), sh = shade(), gl = [glow(13), glow(9)], people = C.map((m, i) => { const [x, y] = SPOT[C.length][i], h = heroBack(m, {lx: -1, lamp: 1.1 - (x - 50)/140}), p = {img: h.img, w: h.w, h: h.h, x: x - 11, y: y - h.foot, foot: y}; p.wet = mirror(p); return p; }).sort((a, b) => a.foot - b.foot);
  const sm = data.chimney = [11, 86], wins = [[12, 139, 8, 13], [22, 139, 8, 13], [32, 139, 8, 13], [22, 118, 8, 9], [82, 159, 4, 5], [124, 156, 5, 6], [68, 153, 3, 4]];
  return {id: 'town', title: 'forge', tag: '#b4c4ee', band: [84, 222], parts: {L, data}, layers: [{c: L.base, live: 'all'}],
    live(which, g, t, dt, still){
      for (let k = 0; k < 6; k++){ const x = Math.floor(hash(k, 1, 95)*100), y = 8 + Math.floor(hash(k, 2, 95)*76); dot(g, x, y, '#fffbe8', Math.max(0, Math.sin(t*1.6 + k*2.2))); }
      // the inn's chimney smoke, slow and thin
      for (let k = 0; k < 7; k++){ const q = (t*.055 + k/7) % 1, r = 1 + q*3.4, x = sm[0] + q*15 + Math.sin(t*.5 + k*1.7)*(1 + q*2), y = sm[1] - q*30; for (let yy = -Math.ceil(r); yy <= r; yy++){ const hw = Math.round(Math.sqrt(Math.max(0, r*r - yy*yy))); if (hw) box(g, x - hw, y + yy, hw*2, 1, yy < 0 ? '#8088b8' : '#5a5e92', .6*Math.sin(Math.min(1, q*5)*1.57)*(1 - q)); } }
      // the windows' glow: firelight inside, each room to its own time
      wins.forEach(([x, y, w, h], k) => { const f = .5 + .5*Math.sin(t*(.9 + k*.23) + k*1.9)*Math.sin(t*2.3 + k); box(g, x, y, w, h, '#fff2c0', .05 + .13*f); });
      // the lamps' shine on the wet stones
      SHINE.forEach((s, k) => { const f = Math.sin(t*(1.7 + hash(k, 3, 90)) + k*2.4); if (f > .1) box(g, s.x - (s.w >> 1), s.y, s.w, 1, '#ffdc94', f*s.a*.6); });
      // the lanterns' flame and glow
      LAMPS.forEach(([x, y], k) => { const f = .5 + .5*(Math.sin(t*7.3 + k*2.1)*.4 + Math.sin(t*12.7 + k)*.25); g.globalAlpha = .55 + .45*f; g.drawImage(gl[k < 2 ? 0 : 1], x - 13, y - 12); g.globalAlpha = 1; box(g, x - 1, y + (f > .55 ? 0 : 1), 3, 2, '#fffbe0', .5 + .5*f); });
      // the Company: their shade and their faint double in the wet, then each breathing with the feet planted
      for (const p of people){ g.drawImage(p.wet, p.x, p.foot + 1); g.drawImage(sh, p.x + 6, p.foot - 2); }
      for (const p of people){ const b = !still && Math.sin(t*1.1 + p.x) > .35 ? 1 : 0, cut = 23; g.drawImage(p.img, 0, cut, p.w, p.h - cut, p.x, p.y + cut, p.w, p.h - cut); g.drawImage(p.img, 0, 0, p.w, cut, p.x, p.y + b, p.w, cut); }
    }};
}
