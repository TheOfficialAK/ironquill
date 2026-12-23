/* The start page's backdrop in a town by night (iq-m5-423; the user, 23 Dec: "yes, draw the town. the heroes should not
   look pasted", then "id figure it would be a bit more 3d though, everything face on looks odd too"): the Company, seen
   from behind, come into a town's square after dark, the whole of it seen from a little above and turned to a corner, as
   the game's own places are. An inn at the left with its lattice windows lit and a mug on its sign, houses climbing the
   hill from terrace to terrace, steps between them to the clock tower, the town wall, the far range and a thin moon; a
   market stall, a roofed well; wet cobbles growing towards us. Everything built is a solid (view/startsolid.js): two
   sides showing, one lamplit and one to the moon, roofs that throw their shade on the walls under them. One light for the
   stones and the Company too (LT, view/startback.js lamp), so their shade falls to the right and the wet square holds a
   little of them. Live: the lanterns, the windows, chimney smoke, stars, the lamps' shine on the wet stones, the Company
   breathing with their feet planted; nothing solid moves. Built a step at a time and cached. View only. */
import { Buf, Mask, hex, mix, hash, fbm, bayer, dot, box, lightAt, stepOf, rampFor, pick, clamp, DARK, stars, SW, SH } from './startbits.js';
import { Cam, Solids, snap } from './startsolid.js';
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
/* ---- where things stand: a camera 5.6 m up, the horizon at row 122; a corner is placed by the pixel its foot stands on */
const CAM = new Cam({f: 260, cx: 72, hy: 122, h: 5.6}), BACK = 175;      // BACK: the square's far edge
const at = (x, y, up = 0, yaw = 40) => Object.assign(CAM.frame(CAM.ground(x, y, up), yaw), {yaw, up});
const INN = at(19, 212), IN = {w: 3.25, d: 4.6, h1: 2.5, h: 4.75, ri: 2.5, jut: .3};
const TOWER = at(93, 146, 1.6, 24);
const WELL = CAM.ground(124, 207);
const STEP = at(76, 184, 0, 8);
const TERR = at(97, 184);
const lampAt = p => { const q = CAM.at(p); return {p, x: Math.round(q[0]), y: Math.round(q[1])}; };
/* the lanterns: two by the inn's door, one on the terrace by the steps */
const LAMPS = [INN(.42, -.32, 1.95), INN(2.55, -.32, 1.95), TERR(-.25, .55, 1.75)].map(lampAt);
const MOON = [119, 77];
/* on the stones and the Company: the same lamps, laid flat (view/startpix.js lightAt) */
const LT = [{x: LAMPS[0].x, y: 206, r: 18, k: .6, sq: .5}, {x: LAMPS[1].x + 4, y: 206, r: 36, k: .5, sq: .5}, {x: LAMPS[2].x - 2, y: 183, r: 16, k: .65, sq: .6}, {x: 118, y: 40, r: 210, k: .3, cold: true}];
/* on what is built: the lamps where they hang, the inn's windows, the moon from the right and a little before us */
const LIGHT = {sky: .15, moon: {k: .27, d: (v => v.map(q => q/Math.hypot(...v)))([.8, .62, -.28])}, lamps: [...LAMPS.slice(0, 2).map(l => ({p: l.p, r: 3.2, k: .85, wrap: .7})), ...LAMPS.slice(2).map(l => ({p: l.p, r: 2.6, k: .95, wrap: .6})), {p: INN(1.6, -3, 2.6), r: 6.5, k: .34, wrap: .5}]};
const light = (x, y) => snap(lightAt(LT, x, y, 1));
const tone = (R, x, y, d = 0, g = 1.1) => { const [w, c] = light(x, y); return pick(rampFor(R, w, c, x, y), clamp(stepOf((w + c)*g) + d, 0, 6)); };
/* ---- what the faces are made of */
const bond = (h, w) => (u, v) => { const r = Math.floor(v/h + 50); return r*256 + Math.floor((u + (r % 2)*w*.5 + hash(r, 3, 77)*w*.4)/w + 60); };
const plaster = (d = 0) => ({R: PLAS, block: (u, v) => Math.floor(v/.85 + 20)*64 + Math.floor(u/.8 + 20), d, wear: .15});
const stone = (h, w, d = 0) => ({R: ROCK, block: bond(h, w), d, seam: h > .5 ? [1, 0, 1] : [2, -1]});
const slate = (h, w, d = 0) => ({R: ROOF, block: bond(h, w), d, seam: [1, 0, h > .4 ? 0 : 1], g: 1.45, wear: .3, even: true});
const board = (w, d = 0) => ({R: OAK, block: u => Math.floor(u/w + 40), d, seam: [1, 0]});
const oak = (d = 0) => ({R: OAK, d, wear: 0}), rock = (d = 0) => ({R: ROCK, d, wear: 0}), tile = (d = 0) => ({R: ROOF, d, wear: 0, g: 1.45}), iron = {emit: () => '#1a1626'};
const norm = F => { if (F.N) return F.N;  const c = Math.cos(F.yaw*Math.PI/180), s = Math.sin(F.yaw*Math.PI/180); return {a: [s, 0, -c], b: [-c, 0, -s]}; };      // a wall along a looks front and right, one along b front and left
/* a lit window on a wall: amber panes brighter at the top, a lattice when it is big enough to read, its frame */
function win(S, W, u, v, w, h, n, o = {}){ const e = .02, q = [W(u, v, e), W(u + w, v, e), W(u + w, v + h, e), W(u, v + h, e)];
  S.face(q, {win: true, block: (a, b) => clamp(Math.floor(b/h*32), 0, 31), emit: (k, x, y) => o.off ? '#23274e' : o.lattice && ((x + y) % 5 === 0 || (x - y + 200) % 5 === 0) ? '#b8642e' : k > 19 ? AMB[0] : k > 8 ? AMB[1] : AMB[2]}, {bias: .01});
  for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) S.line(q[i], q[j], oak(j === 1 ? -1 : 1), {n, bias: .02}); }
/* a house at a corner F: w along a, d along b, walls h high, the ridge along a or b, its gable on the other side */
function house(S, F, o){ const N = norm(F), {w, d, h, ri, ov = .22} = o, alongA = o.ridge !== 'b', G = alongA ? (r, s, y) => F(r, s, y) : (r, s, y) => F(s, r, y), R = alongA ? w : d, D = alongA ? d : w, sl = ri/(D/2), y0 = h - ov*sl, top = h + ri;
  const wall = o.wall || plaster(), nE = alongA ? N.a : N.b, nG = alongA ? N.b : N.a, st = o.slate || slate(.42, .55), t = o.t || oak(1), b = o.b0 || 0;
  S.face([G(0, 0, b), G(R, 0, b), G(R, 0, h), G(0, 0, h)], wall, {n: nE, cast: true}); S.face([G(0, 0, b), G(0, D, b), G(0, D, h), G(0, D/2, top), G(0, 0, h)], wall, {n: nG, cast: true});
  if (o.base){ S.face([G(0, 0, b), G(R, 0, b), G(R, 0, o.base), G(0, 0, o.base)], o.stone, {n: nE, bias: .002}); S.face([G(0, 0, b), G(0, D, b), G(0, D, o.base), G(0, 0, o.base)], o.stone, {n: nG, bias: .002}); }
  S.face([G(-ov, -ov, y0), G(R + ov, -ov, y0), G(R + ov, D/2, top), G(-ov, D/2, top)], st, {cast: true}); S.face([G(-ov, D + ov, y0), G(R + ov, D + ov, y0), G(R + ov, D/2, top), G(-ov, D/2, top)], st, {cast: true, hidden: true});
  // the frame: corner posts, plates and sill, a king post; the boards of the gable's edge, the eaves, the ridge
  const L = (p, q, n, m = t, wd = 1) => S.line(p, q, m, {n, w: wd}), u0 = o.base || b;
  if (!o.plain){ for (const [p, n] of [[(y) => G(0, 0, y), nE], [y => G(R, 0, y), nE], [y => G(0, D, y), nG]]) L(p(u0), p(h), n); L(G(0, 0, h), G(0, D, h), nG); L(G(0, D/2, h), G(0, D/2, top - .45), nG); if (o.mid) { L(G(0, 0, o.mid), G(R, 0, o.mid), nE); L(G(0, 0, o.mid), G(0, D, o.mid), nG); } }
  L(G(-ov, -ov, y0), G(-ov, D/2, top), nG, tile(1), o.fat || 1); L(G(-ov, D + ov, y0), G(-ov, D/2, top), nG, tile(2), o.fat || 1);
  L(G(-ov, -ov, y0), G(R + ov, -ov, y0), nE, tile(3)); L(G(-ov, D/2, top), G(R + ov, D/2, top), [0, 1, 0], tile(-1)); L(G(R + ov, -ov, y0), G(R + ov, D/2, top), [0, 1, 0], tile(-1));
  for (const [f, ...q] of o.win || []) win(S, f === 'a' ? (u, v, e) => F(u, -e, v) : (u, v, e) => F(-e, u, v), ...q.slice(0, 4), f === 'a' ? N.a : N.b, q[4]);
  if (o.ch){ const [a, bb, y1, y2, cw = .5] = o.ch; block(S, (p, q, y) => F(a + p, bb + q, y), cw, cw, y1, y2, stone(.3, .5), F); } }
/* a plain block: two sides and a top */
function block(S, F, w, d, y0, y1, m, Y = F, top = m, o = {}){ const N = norm(Y); S.face([F(0, 0, y0), F(w, 0, y0), F(w, 0, y1), F(0, 0, y1)], m, {n: N.a, cast: !o.noCast}); S.face([F(0, 0, y0), F(0, d, y0), F(0, d, y1), F(0, 0, y1)], m, {n: N.b, cast: !o.noCast}); S.face([F(0, 0, y1), F(w, 0, y1), F(w, d, y1), F(0, d, y1)], top, {n: [0, 1, 0]}); }
/* a round thing of staves or stones: rings [radius, height] from the foot up, each side a flat of its own */
function drum(S, c, rings, sides, m, o = {}){ const P = (k, r, y) => { const a = (k + (o.turn || 0))/sides*Math.PI*2; return [c[0] + Math.cos(a)*r, c[1] + y, c[2] + Math.sin(a)*r]; };
  for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < sides; k++){ const [r0, y0] = rings[i], [r1, y1] = rings[i + 1], a = (k + .5 + (o.turn || 0))/sides*Math.PI*2; if (Math.sin(a) > .35) continue; S.face([P(k, r0, y0), P(k + 1, r0, y0), P(k + 1, r1, y1), P(k, r1, y1)], typeof m === 'function' ? m(i, k) : m, {n: [Math.cos(a), 0, Math.sin(a)], cast: true}); }
  const [r, y] = rings[rings.length - 1], disc = (rr, yy) => Array.from({length: sides}, (_, k) => P(k, rr, yy)); S.face(disc(r, y), o.top || m, {n: [0, 1, 0]}); if (o.hole) S.face(disc(o.hole, y), {emit: (k, x, yy) => o.dark || '#14121f'}, {n: [0, 1, 0], bias: .002}); }
/* a clump of leaves at a depth: small lobes, lit on top, behind whatever stands nearer */
function bush(S, B, p, rx, ry, seed, d = 0){ const [x, y] = CAM.at(p); for (let yy = Math.floor(y - ry); yy <= y + ry; yy++) for (let xx = Math.floor(x - rx); xx <= x + rx; xx++){ const u = (xx + .5 - x)/rx, v = (yy + .5 - y)/ry, n = (fbm(xx*.45, yy*.45, seed, 2) - .5)*.9; if (u*u + v*v > 1 + n) continue;
    const l = -v*.8 + (fbm(xx*.5, yy*.5, seed + 3, 2) - .5)*1.6, [w, c] = S.lit(p, [.2, .5, -.8]); S.put(B, xx, yy, p[2] - .3, pick(rampFor(LEAF, w, c, xx, yy), clamp(stepOf((w + c)*1.1) + d + (l > .35 ? 0 : l > -.2 ? 1 : 2), 0, 6))); } }
/* ---- the cobbles: rounded stones in rows that grow towards us */
const ROWS = (() => { const L = []; let y = BACK; while (y < SH){ const h = Math.max(2, Math.round((y - 122)*.056)); L.push({y, h}); y += h; } return L; })();
const STONES = ROWS.map((R, ri) => { const L = []; let x = -Math.floor(hash(ri, 1, 81)*R.h*2) - 2; while (x < SW + 4){ const w = Math.max(3, Math.round(R.h*((R.h < 5 ? .95 : 1.35) + hash(ri, x + 40, 82)) + 1)); L.push({x, w, y: R.y, h: R.h, v: hash(ri, x + 40, 83)}); x += w; } return L; });
/* the wet stones' shine under a lamp: short dashes down the rows below it, fewer and fainter further off */
const SHINE = LAMPS.map(l => [l.x, CAM.at([l.p[0], 0, l.p[2]])[1]]).concat([[34, 206]]).flatMap(([lx, gy], k) => ROWS.filter(R => R.y > gy + 1 && R.y < gy + (k < 2 ? 40 : k === 3 ? 40 : 26)).map((R, i) => { const f = 1 - (R.y - gy)/(k < 2 ? 48 : 42), v = hash(i, k, 87); return v < .3 ? null : {x: Math.round(lx + (hash(i, k, 88) - .5)*(3 + i*.7)), y: R.y + (R.h > 3 ? 1 : 0), w: 2 + Math.round(hash(i, k, 89)*(1 + R.h*.7)), a: f*(.45 + .5*v), k}; }).filter(Boolean));

export function* buildTown(info){
  const B = new Buf(SW, SH), S = new Solids(CAM, SW, SH, LIGHT);
  // the sky, its stars, long thin clouds, a thin moon with its dark side just seen
  { const C = ['#0b0920', '#0e0c28', '#131134', '#191742', '#201e50', '#29285e', '#33326c'], E = [22, 46, 68, 88, 106, 122]; for (let y = 0; y < 150; y++) for (let x = 0; x < SW; x++){ const yy = y + (fbm(x*.04, y*.05, 40, 2) - .5)*14; let i = 0; while (i < E.length && yy > E[i] + (bayer(x, y) - .5)*3) i++; B.set(x, y, hex(C[i])); } } stars(B, 112, 64, 31);
  for (const [cx, cy, w, s] of [[20, 74, 34, 1], [120, 92, 30, 2], [66, 90, 22, 3], [30, 104, 20, 4]]) for (let x = -w; x <= w; x++){ const q = 1 - (x/w)**2, yy = cy + Math.round(Math.sin(x*.12 + s)*1.4 - x*.05), t = Math.round(q*2.4 + fbm(x*.16, s, 41, 2)*2.4 - 1.5); for (let k = 0; k < t; k++) B.tint(cx + x, yy + k, k ? [62, 52, 116] : [84, 70, 140], .55); }
  { const [mx, my] = MOON, r = 6.5; for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++){ const d = Math.hypot(x + .5, y + .5), e = Math.hypot(x + 3.6, y + 2.2);
      if (d < r) B.set(mx + x, my + y, e < r - .4 ? [38, 38, 84] : d > r - 1 ? [206, 212, 240] : [250, 246, 226]); else if (d < r + 8){ if (d > r + 5 && bayer(mx + x, my + y) > .5) continue; B.add(mx + x, my + y, [110, 120, 190], d < r + 3 ? .26 : .13); } } }
  yield;
  // the far range in two planes, the moon on its right-hand faces
  for (const [seed, base, amp, a, b, PK] of [[1, 141, 1.6, [84, 86, 150], [56, 56, 116], [[14, 22], [52, 27], [84, 17], [132, 24]]], [2, 146, 1, [48, 56, 104], [36, 40, 84], [[34, 13], [70, 17], [118, 14], [146, 18]]]]){
    const top = x => base - Math.max(...PK.map(([px, h]) => h*amp - Math.abs(x - px)*(.62 + .25*hash(px, 1, seed)))) - (fbm(x*.25, seed, 43, 2) - .5)*3;
    for (let x = 0; x < SW; x++){ const t = Math.round(top(x)), lit = top(x + 1.5) > top(x - 1.5); for (let y = t; y < 150; y++){ let c = lit ? a : b; if (y - t < 3 + 2*fbm(x*.4, y*.3, 44, 2) && seed === 1 && t < 126) c = lit ? [150, 156, 214] : [92, 94, 158]; B.set(x, y, mix(c, [52, 50, 104], clamp((y - 128)/20, 0, .7))); } } }
  yield;
  // the hill behind the houses: dark gardens
  for (let x = 0; x < SW; x++) for (let y = 146 + Math.round(4*fbm(x*.08, 1, 45, 2)); y < BACK + 1; y++) B.set(x, y, pick(LEAF.cold, 4 + (fbm(x*.3, y*.3, 46, 2) > .55 ? 0 : 1)));
  // the cobbled square
  for (let y = BACK; y < SH; y++) for (let x = 0; x < SW; x++) B.set(x, y, tone(COBB, x, y, y < 186 ? 1 : y < 204 ? 2 : 3, .9));
  for (const R of STONES) for (const T of R){ const h = T.h - (T.h > 4 ? 1 : 0) - (T.h > 2 ? 1 : 0), w = T.w - 1, y0 = T.y + (T.h > 4 && T.v > .5 ? 1 : 0), cx = T.x + w/2, cy = T.y + T.h/2, [lw, lc] = light(cx, cy), far = clamp((T.y - 226)/80, 0, 1), i0 = clamp(stepOf((lw + lc)*1.05*(1 - far*.4)) + (T.v < .2 ? 1 : T.v > .84 && T.h > 3 ? -1 : 0) + (T.h < 5 ? 1 : 0), 0, 5), q = lc/(lw + lc) + (hash(T.x, T.y, 86) - .5)*.22, ramp = q > .62 ? COBB.cold : q < .36 ? COBB.warm : COBB.mid;
    for (let v = 0; v <= h - (T.h > 2 ? 0 : 1); v++) for (let u = 0; u < w; u++){ const e = Math.min(u, w - 1 - u), f = Math.min(v, h - v); if (h > 2 && e + f < (h > 5 ? 2 : 1)) continue;
      B.set(T.x + u, y0 + v, pick(ramp, clamp(i0 + (h > 2 && (v === h || e + f < (h > 5 ? 3 : 1)) ? 1 : v === 0 ? -1 : 0), 0, 6))); } }
  yield;
  // the town wall along the hill's top with a tower on it, and the clock tower before it
  { const F = at(50, 133, 3.2, 4), m = stone(.75, 1.4, 1); S.face([F(-12, 0, -4), F(30, 0, -4), F(30, 0, 2.2), F(-12, 0, 2.2)], m, {n: norm(F).a}); for (let k = -7; k < 20; k++) S.face([F(k*1.5, 0, 2.1), F(k*1.5 + .8, 0, 2.1), F(k*1.5 + .8, 0, 2.8), F(k*1.5, 0, 2.8)], m, {n: norm(F).a});
    const c = F(5, .4, 0); drum(S, c, [[1.5, -4], [1.5, 3.9]], 12, stone(.7, .8, 0), {}); for (let k = 0; k < 12; k += 2) { const a = k/12*Math.PI*2; block(S, (p, q, y) => [c[0] + Math.cos(a)*1.3 + p - .25, c[1] + y, c[2] + Math.sin(a)*1.3 + q], .55, .4, 3.8, 4.6, stone(1, 1, 0), F); } }
  { const T = TOWER, w = 2.7, N = norm(T), H1 = 8.6, H2 = 9.2, m = stone(.8, 1.35, 0), P = (a, b, y) => T(a, b, y);
    block(S, T, w, w, -3, H1, m); block(S, (a, b, y) => T(a - .18, b - .18, y), w + .36, w + .36, H1 - .1, H2, rock(-1), T); block(S, (a, b, y) => T(a - .1, b - .1, y), w + .2, w + .2, 4.9, 5.15, rock(-1), T);
    const tip = T(w/2, w/2, H2 + 3.7), e = .05; for (const [p, q, n] of [[T(-e, -e, H2), T(w + e, -e, H2), N.a], [T(-e, w + e, H2), T(-e, -e, H2), N.b]]) S.face([p, q, tip], slate(.6, .8), {n: [n[0]*.95, .3, n[2]*.95]}); S.line(T(-e, -e, H2), tip, tile(-1), {n: N.a});
    for (const [a, b] of [[0, 0], [w, 0], [0, w]]){ block(S, (p, q, y) => T(a + p - .25, b + q - .25, y), .5, .5, H1, H2 + .7, rock(0), T); const c = T(a, b, H2 + 2), v = .3; for (const [p, q, n] of [[T(a - v, b - v, H2 + .7), T(a + v, b - v, H2 + .7), N.a], [T(a - v, b + v, H2 + .7), T(a - v, b - v, H2 + .7), N.b]]) S.face([p, q, c], tile(0), {n}); }
    // the clock on the side that looks down the square, narrow lancets under it on both
    const cl = (u, v, e) => T(u, -e, v), r = 1.02, cy = 7.05, ring = (rr, e) => Array.from({length: 20}, (_, k) => cl(w/2 + Math.cos(k/10*Math.PI)*rr, cy + Math.sin(k/10*Math.PI)*rr, e));
    S.face(ring(r + .16, .03), {emit: () => '#3a2a34'}, {n: N.a}); S.face(ring(r, .06), {emit: (k, x, y) => AMB[1], win: true}, {n: N.a});
    S.line(cl(w/2, cy, .1), cl(w/2, cy + r*.72, .1), {emit: () => '#4a2820'}, {}); S.line(cl(w/2, cy, .1), cl(w/2 - r*.5, cy + r*.2, .1), {emit: () => '#4a2820'}, {});
    for (const u of [.55, 1.55]) S.face([cl(u, 2.6, .03), cl(u + .55, 2.6, .03), cl(u + .55, 4.3, .03), cl(u, 4.3, .03)], {win: true, block: (a, b) => b > .8 ? 1 : 0, emit: k => k ? AMB[1] : AMB[2]}, {n: N.a}); S.face([T(-.03, 1, 2.6), T(-.03, 1.7, 2.6), T(-.03, 1.7, 4.3), T(-.03, 1, 4.3)], {emit: () => AMB[3]}, {n: N.b}); }
  yield;
  // the houses up the hill, back to front, each on its own terrace
  house(S, at(68, 157, 1.9), {w: 2.6, d: 3, h: 2.1, ri: 1.7, b0: -2, ridge: 'b', win: [['a', .9, .7, .75, .8]], ch: [1.9, 1.6, 2.6, 4.4, .5]});
  house(S, at(126, 156, 2.2), {w: 3.4, d: 3.2, h: 2.2, ri: 1.9, b0: -2, ridge: 'a', win: [['b', 1.2, .8, .8, .8], ['a', 1.2, .8, .7, .8]], ch: [2.2, 1.6, 2.6, 4.6, .55]});
  house(S, at(107, 169, 1.2), {w: 2.8, d: 2.5, h: 2.1, ri: 1.7, b0: -1, ridge: 'b', win: [['a', .45, .75, .7, .85], ['a', 1.6, .75, .7, .85], ['b', .9, .75, .7, .85]], ch: [2.1, 1.4, 2.3, 4.4, .5]});
  yield;
  house(S, at(129, 184, .4), {w: 3, d: 2.7, h: 2.7, ri: 2, b0: -.5, ridge: 'a', mid: 1.5, base: 1.1, stone: stone(.36, .6), win: [['b', .45, 1.6, .7, .85], ['b', 1.5, 1.6, .7, .85], ['b', 1, 3, .65, .7], ['a', .6, 1.6, .7, .85], ['a', 1.8, 1.6, .7, .85]]});
  // the terrace the middle house stands on, its coping; the steps up beside it, a low wall on their other side
  { const T = TERR, m = stone(.4, .7), F = STEP; block(S, T, 5, 5, 0, 1.05, m, T, {R: LEAF, d: 1, block: (u, v) => Math.floor(u*2)*64 + Math.floor(v*2)}); block(S, (a, b, y) => T(a - .08, b - .08, y), 5.1, 5.1, 1.05, 1.22, rock(-1), T);
    for (let k = 0; k < 12; k++) block(S, (a, b, y) => F(a, b + k*.36, y), 1.9, 6 - k*.36, k*.18, (k + 1)*.18, rock(1), F, rock(-1), {noCast: true});
    block(S, (a, b, y) => F(a - .5, b, y), .45, 4.6, 0, 1.2, stone(.36, .6), F); }
  yield;
  // a market stall: a counter, four posts, a striped awning sloping to the front
  { const F = at(106, 192, 0, 36), N = norm(F); stall(S, Object.assign((a, b, y) => F(b, a, y), {N: {a: N.b, b: N.a}}), 1.9, 1.2, 1); }
  yield;
  // the well: a kerb of dressed stone, two posts, the windlass and its bucket, a slate roof over them
  { const F = CAM.frame(WELL, 28); F.yaw = 28; drum(S, WELL, [[.9, 0], [.86, .75]], 14, {R: ROCK, block: bond(.26, .4), seam: [2, -1], g: 1.3}, {top: rock(-1), hole: .66, turn: .3});
    for (const a of [-.78, .66]) block(S, (p, q, y) => F(a + p, q - .07, y), .13, .14, .6, 2.15, oak(0), F);
    S.line(F(-.7, -.02, 1.6), F(.7, -.02, 1.6), oak(-1), {w: 1, n: norm(F).a}); block(S, (p, q, y) => F(p - .3, q - .12, y), .6, .24, 1.5, 1.72, {emit: (k, x) => x % 2 ? '#a88858' : '#6c5444'}, F);
    S.line(F(.05, -.1, 1.5), F(.05, -.1, 1.1), {emit: () => '#8a7050'}, {}); drum(S, F(.05, -.1, .82), [[.15, 0], [.19, .3]], 8, oak(0), {hole: .1});
    const R = (a, b, y) => F(a - 1.05, b - .8, y); house(S, Object.assign(R, {yaw: 28}), {w: 2.1, d: 1.6, h: 2.1, ri: .75, ov: .12, b0: 2.08, plain: true, wall: oak(1), slate: slate(.24, .32), ridge: 'a'}); }
  yield;
  inn(S);
  yield;
  yield* S.render(B);
  // hand-laid: ivy and bushes between the solids, the sign's mug, the lanterns' cases
  for (const [p, rx, ry, s, d] of [...Array.from({length: 18}, (_, k) => { const y = .2 + k*.24; return [INN(-IN.jut - .05, .95 + 1.1*(hash(k, 3, 56) - .5) + k*.02, y), 3.4 + 2.4*hash(k, 1, 56), 3 + 2*hash(k, 2, 56), 57 + k, 1 + (k % 3 === 0 ? 1 : 0)]; }), [TERR(.3, .1, 1.3), 5, 2.6, 51, 0], [TERR(2.2, 0, 1.3), 5, 2.4, 52, 0], [TERR(2.6, -.1, .2), 5, 3, 54, 0], [at(129, 184)(-.1, 1, .2), 4, 2.6, 55, 0]]) bush(S, B, p, rx, ry, s, d);
  { const q = INN(IN.w + IN.jut + .02, -IN.jut - .2, IN.h1 + .98), [sx, sy] = CAM.at(q).map(Math.round); for (let y = 0; y < 13; y++) for (let x = 0; x < 11; x++){ const cut = y > 9 ? y - 9 : 0; if (x < cut || x > 10 - cut) continue; const e = x === cut || x === 10 - cut || y === 0 || y === 12; S.put(B, sx + x, sy + y + (x > 5 ? 1 : 0), q[2] - 1.2, hex(e ? (x < 5 ? '#7a5640' : '#c08850') : '#2c1c26')); }
    ['.###..', '#####.', '####.#', '####.#', '#####.', '####..'].forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') S.put(B, sx + 3 + x, sy + 4 + y, q[2] - 1.2, hex(y === 0 ? '#fff4d0' : y === 1 ? '#ffe08a' : x === 1 ? '#ffd070' : x > 3 ? '#c88a3c' : '#e8a848')); })); }
  for (const {p, x, y} of LAMPS){ const put = (a, b, c) => S.put(B, x + a, y + b, p[2] - .4, hex(c)); put(0, -4, '#1a1626'); for (let k = -1; k <= 1; k++) put(k, -3, '#1a1626'); for (let k = -2; k <= 2; k++) put(k, -2, '#2c2636'); for (let j = -1; j < 4; j++){ put(-2, j, '#1a1626'); put(2, j, '#1a1626'); for (let k = -1; k <= 1; k++) put(k, j, j < 1 ? AMB[0] : j < 3 ? AMB[1] : AMB[2]); } for (let k = -1; k <= 1; k++) put(k, 4, '#1a1626'); }
  // the shade on the stones: what stands in the square, against the inn's lanterns
  { const lp = INN(2.9, -.9, 2.6); for (let y = BACK; y < 240; y++) for (let x = 0; x < SW; x++){ if (S.F[y*SW + x] >= 0) continue; const p = CAM.ground(x + .5, y + .5), d = lp.map((q, i) => q - p[i]), L = Math.hypot(...d); if (S.blocked(p, d.map(q => q/L), L)) B.tint(x, y, DARK, .38);
      let k = 0; for (const [dx, dy] of [[0, -1], [0, -2], [1, -1], [-1, -1], [1, 0], [-1, 0]]) if (S.F[(y + dy)*SW + x + dx] >= 0) k++; if (k) B.tint(x, y, DARK, Math.min(.5, .14*k)); } }
  yield;
  for (const s of SHINE) for (let x = 0; x < s.w; x++) if (S.F[s.y*SW + s.x - (s.w >> 1) + x] < 0) B.tint(s.x - (s.w >> 1) + x, s.y, s.a > .5 ? [255, 206, 120] : [240, 160, 84], s.a*.8);
  // the soft band behind the tagline
  for (let y = 56; y < 70; y++){ const a = .25*Math.sin((y - 56)/14*Math.PI); for (let x = 0; x < SW; x++) B.tint(x, y, [6, 6, 16], a); }
  // the lit panes, a column at a time, for their glow (live)
  const wins = []; S.faces.forEach((f, k) => { if (!f.m.win) return; const cols = []; for (let x = 0; x < SW; x++){ let a = -1, b = -1; for (let y = 90; y < 190; y++) if (S.F[y*SW + x] === k){ if (a < 0) a = y; b = y; } if (a >= 0) cols.push([x, a, b - a + 1]); } if (cols.length) wins.push(cols); });
  return townFrom(info, {base: B.canvas()}, {wins});
}
function stall(S, F, w, d, c){ const N = norm(F), cloth = c ? {warm: ['#e8b49c', '#c87c70', '#a0525c', '#743c50', '#522c42', '#3a2034', '#281828'], mid: ['#b88c9c', '#905c74', '#6e425e', '#50304a', '#3a243a', '#2a1a2c', '#1c1220'], cold: ['#a890c0', '#7c6098', '#5a4478', '#42325c', '#302446', '#221a34', '#161226']} : {warm: ['#dcc0a8', '#b09088', '#84687c', '#604c64', '#46384e', '#30283c', '#201c2c'], mid: ['#a8a0bc', '#807898', '#605878', '#48425e', '#343048', '#242234', '#181824'], cold: ['#98a0d0', '#7078a8', '#525a88', '#3c4268', '#2c304e', '#20223a', '#161828']};
  for (const [a, b] of [[0, 0], [w, 0], [0, d], [w, d]]) block(S, (p, q, y) => F(a + p - .05, b + q - .05, y), .1, .1, 0, b ? 2 : 1.6, oak(0), F);
  block(S, (p, q, y) => F(p + .1, q + .1, y), w - .2, d*.55, 0, .8, board(.28, -1), F, oak(-2)); block(S, (p, q, y) => F(p + .25, q + .15, y), .45, .35, .8, 1.05, oak(-1), F);
  const o = .22, A = (u, v, y) => F(u*(w + 2*o) - o, v*(d + 2*o) - o, y), m = {R: cloth, block: u => Math.floor(u/.34), g: 1.3, wear: 0, d: 0, seam: [0, 0]}, stripes = e => ({...m, d: e});
  for (let k = 0, n = Math.round((w + 2*o)/.34); k < n; k++){ const u0 = k/n, u1 = (k + 1)/n; S.face([A(u0, 0, 1.6), A(u1, 0, 1.6), A(u1, 1, 2.2), A(u0, 1, 2.2)], stripes(k % 2 ? 1 : -1), {cast: true}); S.face([A(u0, 0, 1.36), A(u1, 0, 1.36), A(u1, 0, 1.6), A(u0, 0, 1.6)], stripes(k % 2 ? 2 : 0), {n: N.a}); }
  S.face([A(0, 0, 1.36), A(0, 0, 1.6), A(0, 1, 2.2), A(0, 1, 1.96)], stripes(1), {n: N.b}); S.line(A(0, 1, 2.2), A(1, 1, 2.2), {R: ROOF, d: 0, wear: 0}, {n: [0, 1, 0]}); }
/* the inn: a ground floor of dressed stone with an arched door, a timbered floor jutting over it on brackets, a slate
   roof with a gable of its own over the door */
function inn(S){ const F = Object.assign((a, b, y) => INN(a, b, y), {yaw: INN.yaw}), N = norm(F), {w, d, h1, h, ri, jut} = IN, J = Object.assign((a, b, y) => INN(a - jut, b - jut, y), {yaw: INN.yaw}), door = 1.48;
  // the stone floor and its door in a ring of voussoirs
  const m = stone(.34, .62, 1); S.face([F(0, 0, 0), F(w, 0, 0), F(w, 0, h1), F(0, 0, h1)], m, {n: N.a, cast: true}); S.face([F(0, 0, 0), F(0, d, 0), F(0, d, h1), F(0, 0, h1)], m, {n: N.b, cast: true});
  const arch = (r, y, e) => { const L = [F(door - r, -e, 0), F(door + r, -e, 0)]; for (let k = 0; k <= 10; k++) L.push(F(door + Math.cos(k/10*Math.PI)*r, -e, y + Math.sin(k/10*Math.PI)*r)); return L; };
  S.face(arch(.8, 1.35, .03), {R: ROCK, d: -1, wear: 0, even: true, seam: [1, 0, 0], block: (u, v) => { const x = u - .8, y = v - 1.35; return y > 0 ? 40 + Math.floor(Math.atan2(y, x)/Math.PI*8) : Math.floor(v/.36)*2 + (x > 0 ? 1 : 0); }}, {n: N.a});
  S.face(arch(.56, 1.35, .05), {R: OAK, d: 0, seam: [2, 0], wear: .1, block: u => Math.floor(u/.23)}, {n: N.a}); for (const y of [.42, 1.4]) S.line(F(door - .53, -.07, y), F(door + .53, -.07, y), {R: ROCK, d: 3, wear: 0}, {n: N.a});
  S.line(F(door + .32, -.08, .95), F(door + .32, -.08, .8), {emit: () => '#f0c070'}, {}); block(S, (a, b, y) => F(door - .85 + a, b - .45, y), 1.7, .5, 0, .14, rock(3), F, rock(1));
  // the timbered floor on its beam and brackets
  const W = w + jut*2, D = d + jut, sill = h1 + .1;
  house(S, J, {w: W, d: D, h, ri, b0: h1, ov: .32, ridge: 'a', slate: slate(.36, .5), fat: 2, plain: true, ch: [.5, D/2 - .1, h + ri - .6, h + ri + .95, .62]});
  for (const [u, v, n] of [[0, 1, N.a], [1, 0, N.b]]) for (const [y, wd, dd] of [[h1, 3, 0], [h1 + .72, 2, 1]]) S.line(J(0, 0, y), u ? J(0, D, y) : J(W, 0, y), oak(dd), {n, w: wd, bias: .014});
  for (const a of [0, .72, 3.12, W]) S.line(J(a, 0, sill), J(a, 0, h - .3), oak(0), {n: N.a, w: 2, bias: .014}); for (const b of [0, 1.5, 3, D]) S.line(J(0, b, sill), J(0, b, h - .3), oak(0), {n: N.b, w: 1, bias: .014}); for (const [a, b] of [[1.3, 1.65], [2.1, 2.45]]) S.line(J(a, 0, sill + .05), J(b, 0, h1 + .7), oak(1), {n: N.a});
  S.line(J(0, D/2, h), J(0, D/2, h + ri - .5), oak(1), {n: N.b}); S.line(J(0, D*.25, h), J(0, D*.25, h + ri*.5), oak(1), {n: N.b});
  for (const a of [.15, 1, 2.35, w - .1]) for (let k = 0; k < 4; k++) S.line(F(a, -jut + k*.07, h1 - k*.13), F(a + .16, -jut + k*.07, h1 - k*.13), oak(k ? 2 : 1), {n: N.a, bias: .02, w: 2});
  for (const a of [.86, 1.62, 2.38]) win(S, (u, v, e) => J(u, -e, v), a, h1 + .84, .7, 1.12, N.a, {lattice: true}); win(S, (u, v, e) => J(-e, u, v), .45, h1 + .84, .8, 1, N.b, {lattice: true});
  // the gable over the door: its front, one slope to us, its edges
  { const gc = 1.95, gw = .92, y0 = h + .2, pk = h + 1.75, sl = ri/(D/2), back = y => (y - h)/sl; S.face([J(gc - gw, -.06, h - .1), J(gc + gw, -.06, h - .1), J(gc + gw, -.06, y0), J(gc, -.06, pk), J(gc - gw, -.06, y0)], plaster(), {n: N.a, cast: true, bias: .004});
    const e = .2, ye = y0 - e*(pk - y0)/gw; for (const s of [-1, 1]) S.face([J(gc + s*(gw + e), -.3, ye), J(gc, -.3, pk), J(gc, back(pk) + .1, pk), J(gc + s*(gw + e), back(ye) + .1, ye)], slate(.36, .5, s < 0 ? 1 : 0), {cast: true, bias: .004});
    for (const s of [-1, 1]) S.line(J(gc + s*(gw + e), -.31, ye), J(gc, -.31, pk), tile(s < 0 ? 2 : -1), {n: N.a, w: 2, bias: .02}); S.line(J(gc, -.3, pk), J(gc, back(pk), pk), tile(-1), {n: [0, 1, 0], bias: .02});
    win(S, (u, v, e) => J(u, -.08 - e, v), gc - .36, h + .1, .72, .8, N.a, {lattice: true}); }
  // the sign on its iron arm at the inn's far corner, square to the wall
  { const G = (o, y) => J(W + .02, -o, y); S.line(G(0, h1 + .75), G(.95, h1 + .75), iron, {}); S.line(G(0, h1 + .4), G(.4, h1 + .75), iron, {}); }
  // two barrels at the corner
  for (const [a, b, r] of [[-.42, -.5, .36], [-.95, -.1, .34]]) drum(S, F(a, b, 0), [[r*.85, 0], [r, .22], [r*1.02, .5], [r, .74], [r*.85, .96]], 10, i => i === 1 || i === 3 ? {R: ROCK, d: 2, wear: 0} : {R: OAK, d: 0, block: u => Math.floor(u/.14), seam: [1, 0]}, {top: oak(-1), hole: 0}); }
/* the Company's places in the square, by how many they are: a loose group, never a rank */
const SPOT = {1: [[76, 215]], 2: [[67, 214], [85, 216]], 3: [[63, 216], [79, 213], [95, 216]], 4: [[61, 215], [75, 212], [90, 216], [103, 213]]};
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
  const sm = CAM.at(INN(.5, IN.d/2 + .1, IN.h + IN.ri + 1)), wins = data.wins || [];
  return {id: 'town', title: 'forge', tag: '#b4c4ee', band: [84, 222], parts: {L, data}, layers: [{c: L.base, live: 'all'}],
    live(which, g, t, dt, still){
      for (let k = 0; k < 6; k++){ const x = Math.floor(hash(k, 1, 95)*100), y = 8 + Math.floor(hash(k, 2, 95)*76); dot(g, x, y, '#fffbe8', Math.max(0, Math.sin(t*1.6 + k*2.2))); }
      // the inn's chimney smoke, slow and thin
      for (let k = 0; k < 7; k++){ const q = (t*.055 + k/7) % 1, r = 1 + q*3.4, x = sm[0] + q*15 + Math.sin(t*.5 + k*1.7)*(1 + q*2), y = sm[1] - q*30; for (let yy = -Math.ceil(r); yy <= r; yy++){ const hw = Math.round(Math.sqrt(Math.max(0, r*r - yy*yy))); if (hw) box(g, x - hw, y + yy, hw*2, 1, yy < 0 ? '#8088b8' : '#5a5e92', .6*Math.sin(Math.min(1, q*5)*1.57)*(1 - q)); } }
      // the windows' glow: firelight inside, each room to its own time
      wins.forEach((cols, k) => { const f = .5 + .5*Math.sin(t*(.9 + k*.23) + k*1.9)*Math.sin(t*2.3 + k); for (const [x, y, h] of cols) box(g, x, y, 1, h, '#fff2c0', .05 + .13*f); });
      // the lamps' shine on the wet stones
      SHINE.forEach((s, k) => { const f = Math.sin(t*(1.7 + hash(k, 3, 90)) + k*2.4); if (f > .1) box(g, s.x - (s.w >> 1), s.y, s.w, 1, '#ffdc94', f*s.a*.6); });
      // the lanterns' flame and glow
      LAMPS.forEach(({x, y}, k) => { const f = .5 + .5*(Math.sin(t*7.3 + k*2.1)*.4 + Math.sin(t*12.7 + k)*.25); g.globalAlpha = .55 + .45*f; g.drawImage(gl[k < 2 ? 0 : 1], x - 13, y - 12); g.globalAlpha = 1; box(g, x - 1, y + (f > .55 ? 0 : 1), 3, 2, '#fffbe0', .5 + .5*f); });
      // the Company: their shade and their faint double in the wet, then each breathing with the feet planted
      for (const p of people){ g.drawImage(p.wet, p.x, p.foot + 1); g.drawImage(sh, p.x + 6, p.foot - 2); }
      for (const p of people){ const b = !still && Math.sin(t*1.1 + p.x) > .35 ? 1 : 0, cut = 23; g.drawImage(p.img, 0, cut, p.w, p.h - cut, p.x, p.y + cut, p.w, p.h - cut); g.drawImage(p.img, 0, 0, p.w, cut, p.x, p.y + b, p.w, cut); }
    }};
}
