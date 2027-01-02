/* The Great Bridge's stone (the lake fortress, 470 on): each arch of it a solid of the props' ray-caster
   (view/propart.js), its own height and its own stones, painted once. A street over the water on ten arches,
   seventeen cells wide, rising gently to the middle; pointed piers stand in the water both ways and come up as bays in
   the parapet, where people stop and fish. u runs along it from the island's end, v across from its far side; z in
   pixels over the water. View only. */
import { box, cone, cyl, ell, rod, polyOf, paintModelSteps, PROP_K as K, RANGE_BUILD } from './propart.js';
import { hashSeed } from '../sim/rng.js';
import { picture } from '../gfx/picture.js';

export const BRIDGE = {L: 10, n: 10, W: 17, ends: 34, up: 24, mid: 5, wall: 10, rim: .42, street: [4.8, 12.4]};
export const LONG = BRIDGE.L*BRIDGE.n;
/* its two ends (470): at the island the lifting leaf over the last of the water, the great gate on a bastion that stands
   in the lake, a yard behind it and a ramp down; at the shore the lesser gate on the last pier's own footing and a long
   ramp down to the road. u from a to b the stone, the gate's front at `front`, its ramp from `foot` for `run` cells */
export const ENDS = {
  isle: {a: -27, b: -9, v0: -2.4, v1: 19.4, front: -9.6, deep: 4.4, tr: 3, tH: 142, off: 7.3, gw: 8.4, gH: 104, aw: 5.4, ah: 50, foot: -27, run: 13, k: 0},
  shore: {a: 99.6, b: 107, v0: -.4, v1: 17.4, front: 105.6, deep: 3.2, tr: 2.2, tH: 106, off: 6.1, gw: 8, gH: 88, aw: 5.4, ah: 42, foot: 107, run: 14, k: 1}};
export const LEAF = {a: -9, b: -.5, v0: 4, v1: 13.2};
const MIDV = 8.6, RAMPV = [3.1, 14.1];
/* the street's height over the water at u: level to the gates, a slow rise to the middle */
export const deckZ = u => u < ENDS.isle.foot ? Math.max(0, BRIDGE.ends*(1 - (ENDS.isle.foot - u)/ENDS.isle.run)) : u > ENDS.shore.foot ? Math.max(0, BRIDGE.ends*(1 - (u - ENDS.shore.foot)/ENDS.shore.run)) : BRIDGE.ends + BRIDGE.up*Math.sin(Math.PI*Math.max(0, Math.min(1, u/LONG)));

const hex = s => s.split(' ').map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const ASH = hex('#f0e6ce #dacdb0 #bfb090 #998b70 #6e634f'), RING = hex('#f8f0dc #e8dcc0 #cdbf9e #a4967a #766b56'), FLAG = hex('#ded6c4 #c6bca6 #aca28c #8a8170 #645d50'),
  COB = hex('#c2b8a8 #a89e90 #8c8378 #6e675f #514c47'), MOSS = hex('#a2b070 #82945a #667848 #4c5c38 #36432a'), WET = hex('#a69c86 #857c6a #686254 #4c4942 #343434'), SOFF = hex('#8c8272 #716859 #585146 #423d37 #2e2c2b');
const h2 = (a, b, c) => { let n = (a*374761393 + b*668265263 + (c | 0)*1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0)/4294967296; };
const nz = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f*f*(3 - 2*f), v = g*g*(3 - 2*g); return (h2(X, Y, s)*(1 - u) + h2(X + 1, Y, s)*u)*(1 - v) + (h2(X, Y + 1, s)*(1 - u) + h2(X + 1, Y + 1, s)*u)*v; };
const cl = (i, a = 0, b = 4) => i < a ? a : i > b ? b : i;

/* a wall's stones at (along, up) pixels: courses of uneven blocks, each its own tone; lo the lightest it may be */
function ashlar(a, z, sd, lo, ramp = ASH){ const c = Math.floor(z/5), w = 9 + Math.floor(h2(c, 7, sd)*5), o = h2(c, 3, sd)*w, k = Math.floor((a + o)/w), fx = (a + o) - k*w, fz = z - c*5, t = h2(k, c, sd);
  let i = lo + (t < .18 ? 1 : 0); if (fz < 1 || fx < 1) i++; else if (fz >= 4 && t > .55) i--;
  const m = nz(a/15, z/9, sd + 5); if (m > .74) i++;
  return [ramp, cl(i), m]; }

/* the street: flags for walking under the houses and by the parapet, cobbles worn pale by wheels between two kerbs, each
   stone its own; the parapets' shade on it is the caller's */
function paving(u, v, sd){ const [s0, s1] = BRIDGE.street, X = u*16, Y = v*16;
  for (const s of [s0, s1]) if (Math.abs(v - s) < .17) return [RING, (Math.floor(X/13) !== Math.floor((X - 1)/13) ? 3 : v < s ? 1 : 2)];
  const worn = nz(u*.5, v*.9, sd + 9);
  if (v > s0 && v < s1){ const r = Math.floor(Y/5), o = (r & 1)*3.5 + h2(r, 1, 77)*2, k = Math.floor((X + o)/7), fx = (X + o) - k*7, fy = Y - r*5, t = h2(k, r, 78), rut = Math.min(Math.abs(v - s0 - 2.1), Math.abs(v - s1 + 2.1)); let i = 2 + (t < .22 ? 1 : t > .8 ? -1 : 0); if (fx < 1.1 || fy < 1.1) i = 3; if (rut < .3 && i > 1 && worn > .3) i--; if (worn > .78) i++; return [COB, cl(i)]; }
  const r = Math.floor(Y/12), w = 15 + Math.floor(h2(r, 2, 79)*8), o = h2(r, 4, 79)*w, k = Math.floor((X + o)/w), fx = (X + o) - k*w, fy = Y - r*12, t = h2(k, r, 80); let i = 1 + (t < .3 ? 1 : 0); if (fx < 1 || fy < 1) i = 3; else if (worn > .88) i++; return [FLAG, cl(i)]; }

/* a slab between two heights that follow the street: z = the street's + lo to + hi */
function along(u0, u1, v0, v1, lo, hi, m, o){ const a = deckZ(u0), b = deckZ(u1), A = (b - a)/((u1 - u0)*K), l = Math.hypot(A, 1), pl = (h, s) => [-A/l*s, 0, s/l, s*(a + h - A*u0*K)/l];
  return polyOf([[1, 0, 0, u1*K], [-1, 0, 0, -u0*K], [0, 1, 0, v1*K], [0, -1, 0, -v0*K], pl(hi, 1), pl(lo, -1)], [u0, v0, Math.min(a, b) + lo, u1, v1, Math.max(a, b) + hi], m, o); }

/* one arch of it, from the middle of pier k to the middle of the next: the model's own cells are u - k*L */
function bayModel(k){ const {L, W, wall, rim} = BRIDGE, u0 = k*L, u1 = u0 + L, um = u0 + L/2, sd = hashSeed('bay', k) % 9973, S = [], zc = deckZ(um), half = L/2 - .95, crown = Math.min(deckZ(u0), deckZ(u1), zc) - 9, sp = 3;
  // the wall and the arch through it, its stones laid by hand on the near face (its barrel within seen darker)
  const lvl = (u, r) => Math.hypot((u - um)/half, r/(crown - sp));
  const face = (px, py) => { const u = px/16 + W, z = (u + W)*8 - py, a = u*16, q = lvl(u, z - sp);
    if (q < 1 && z < crown){ const d = 1 - q, i = z > crown - 9 ? 3 : 2 + (d > .25 ? 1 : 0); return [SOFF[cl(i + ((Math.floor(py/5) + Math.floor(px/9)) % 7 === 0 ? 1 : 0))], 4]; }
    const top = deckZ(u); if (q < 1.19 && z > sp - 1){ const an = Math.atan2((z - sp)/(crown - sp), (u - um)/half), n = 17, f = (an/Math.PI*n) % 1, e = Math.min(f, 1 - f); return [RING[cl(e < .07 || q > 1.165 ? 3 : q < 1.03 ? 1 : 2 - (h2(Math.floor(an/Math.PI*n), 2, sd) > .6 ? 1 : 0))], 2]; }
    if (z > top - 5) return [RING[z > top - 2 ? 1 : z > top - 4 ? 2 : 3], 2];
    const [R, i, m] = ashlar(a, z, sd, 2); if (z < 4) return [WET[cl(i)], 3]; if (z < 10 + m*9 && m > .42) return [MOSS[cl(i)], 3];
    const drip = nz(a/3.2, 1, sd + 31); if (drip > .72 && z > top - 22) return [R[cl(i + 1)], 3]; return [R[i], i]; };
  const ramp = (px, py) => { let u = (px/16 + py/8)/2, v, z = zc; for (let j = 0; j < 4; j++){ const s = (py + z)/8; u = (s + px/16)/2; v = (s - px/16)/2; z = deckZ(u); } const [R, i] = paving(u, v, 41), d = v - rim; return [R[cl(i + (d < .55 ? 1 : 0))], i]; };
  S.push(along(u0, u1, 0, W, -100, -.02, 'stone', {noLine: true, tone: face, cut: [ell(um, W/2, sp, half, 90, crown - sp, 'stone')]}), along(u0, u1, 0, W, -2, 0, 'stone', {noLine: true, tone: ramp}));
  S[0].pl[5] = [0, 0, -1, 0]; S[0].bb[2] = 0;
  // the parapets, a lit coping on each, and the string course under the street
  const gap = j => (j === BRIDGE.mid ? 2.3 : 1.12) - .3, a0 = u0 + gap(k), a1 = u1 - gap(k + 1);
  for (const [a, b] of [[0, rim], [W - rim, W]]){ S.push(along(a0, a1, a, b, 0, wall - 2, 'stone'), along(a0, a1, a - .06, b + .06, wall - 2, wall, 'pale')); }
  return {w: L, h: W, solids: S, seed: sd, off: [u0, 0]}; }

/* a pier, near side or far: its foot of rough stone in the water, the pointed cutwater with its sloping cap, and above it
   the bay in the parapet where people stand */
function pierModel(k, near){ const {L, W, wall, mid} = BRIDGE, u = k*L, sd = hashSeed('pier', k, near) % 9973, S = [], z = deckZ(u), big = k === mid, w = big ? 2.3 : 1.12, r = big ? 2 : 1, tip = big ? 4.2 : 2.7, Y = d => near ? W + d : -d, s = near ? 1 : -1;
  const point = (hw, d0, d1, d2, z0, z1, m, o) => { const l = Math.hypot(hw, d2 - d1), nx = (d2 - d1)/l, ny = hw/l; return polyOf([[1, 0, 0, (u + hw)*K], [-1, 0, 0, (hw - u)*K], [0, -s, 0, -s*Y(d0)*K], [nx, ny*s, 0, (nx*u + ny*s*Y(d2))*K], [-nx, ny*s, 0, (-nx*u + ny*s*Y(d2))*K], [0, 0, 1, z1], [0, 0, -1, -z0]], [u - hw, Math.min(Y(d0), Y(d2)), z0, u + hw, Math.max(Y(d0), Y(d2)), z1], m, o); };
  S.push(point(w + .34, -.6, tip - 1.1, tip + .5, 0, 3.4, 'rubble'), point(w, -.3, r + .2, tip, 3, 17, 'stone'));
  const cap = point(w + .1, -.3, r + .2, tip + .12, 16, 34, 'stone'), sl = 17/((tip - r + .3)*K), cn = Math.hypot(sl, 1); cap.pl.push([0, s*sl/cn, 1/cn, (s*sl*Y(tip + .12)*K + 17.5)/cn]); 
  /* its slope laid in slabs, course over course; the faces under it as the pier's own */
  const vt = tip + .12, B = sl*K, hw = w + .1; cap.tone = (px, py) => { const A0 = 17.5 + B*vt, v = near ? ((py + A0 + B*W)/8 - px/16)/(2 + B/8) - W : ((py + A0)/8 - px/16)/(B/8 - 2), U = px/16 + (near ? W + v : -v) - u, room = v < r + .2 ? hw : hw*(vt - v)/(vt - r - .2);
    if (Math.abs(U) <= room + .05 && v < vt && v > -.4){ const q = Math.floor(v/.5), e = v/.5 - q, j = ((U + (q & 1)*.45 + h2(q, 3, sd)*.3)/.9 + 40) % 1, t = h2(q, Math.floor((U + (q & 1)*.45 + h2(q, 3, sd)*.3)/.9 + 40), sd); return e > .84 || j < .07 ? [ASH[3], 3] : [ASH[cl(t > .8 ? 2 : t < .12 ? 0 : 1)], 1]; }
    const [R, i] = ashlar(px, 400 - py, sd, 2); return [R[cl(i + 1)], i]; }; S.push(cap);
  S.push(point(w - .1, -.3, r*.45, r + .1, 17, z - 5, 'stone'), point(w + .08, -.3, r*.5, r + .34, z - 5, z - 1.5, 'pale'));
  const inn = [point(w - .32, -2, r*.42, r - .1, z - .5, z + 40, 'stone')]; S.push(point(w + .02, -.42, r*.5, r + .24, z - 1.5, z + wall - 2, 'stone', {cut: inn}), point(w + .08, -.46, r*.5, r + .32, z + wall - 2, z + wall, 'pale', {cut: inn}));
  S.push(point(w - .3, -.5, r*.42, r - .1, z - 1, z + .2, 'pale'));
  return {w: 2*w, h: tip, solids: S, seed: sd}; }

/* an end's stone: a block standing in the water on a foot of rough stone, paved on top, a parapet round it that stops for
   the gate, the leaf and the ramp; the gate towers' round feet go down into the lake with it */
const endOf = k => k ? ENDS.shore : ENDS.isle;
const pave = (u0, u1, v0, v1) => along(u0, u1, v0, v1, -2, 0, 'stone', {noLine: true, tone: (px, py) => { let u = 0, v, z = BRIDGE.ends; for (let j = 0; j < 9; j++){ const q = (py + z)/8; u = (q + px/16)/2; v = (q - px/16)/2; z = deckZ(u); } const [R, i] = paving(u, v, 41), d = Math.min(v - v0, v1 - v); return [R[cl(i + (d < .9 ? 1 : 0))], i]; }});
const towerAt = e => [[e.front - e.tr + .5, MIDV - e.off], [e.front - e.tr + .5, MIDV + e.off]];
function endModel(k){ const e = endOf(k), Z = BRIDGE.ends, {wall, rim} = BRIDGE, S = [];
  S.push(box(e.a, e.v0, 0, e.b, e.v1, Z - 2, 'stone'), box(e.a - .1, e.v0 - .1, 0, e.b + .28, e.v1 + .28, 4, 'rubble'), box(e.a, e.v0, Z - 6, e.b + .1, e.v1 + .1, Z - 3, 'pale'));
  for (const [x, y] of towerAt(e)) S.push(cone(x, y, e.tr + .5, e.tr + .12, 0, 12, 'rubble'), cyl(x, y, e.tr + .1, 0, Z, 'stone'));
  S.push(pave(e.a, e.b, e.v0, e.v1));
  const P = (x0, y0, x1, y1) => S.push(box(x0, y0, Z, x1, y1, Z + wall - 2, 'stone'), box(x0 - .06, y0 - .06, Z + wall - 2, x1 + .06, y1 + .06, Z + wall, 'pale')), t = towerAt(e)[0][0] - e.tr;
  for (const y of [e.v0, e.v1 - rim]) P(e.a, y, t + .3, y + rim);
  P(e.a, e.v0, e.a + rim, RAMPV[0]); P(e.a, RAMPV[1], e.a + rim, e.v1);
  return {w: e.b - e.a, h: e.v1 - e.v0, solids: S, seed: 71 + k, off: [e.a, e.v0]}; }
function rampModel(k){ const e = endOf(k), [u0, u1] = k ? [e.foot, e.foot + e.run] : [e.foot - e.run, e.foot], [v0, v1] = RAMPV, {wall, rim} = BRIDGE, S = [along(u0, u1, v0, v1, -90, -2, 'stone'), pave(u0, u1, v0, v1)]; S[0].pl[5] = [0, 0, -1, 0]; S[0].bb[2] = 0;
  for (const y of [v0, v1 - rim]) S.push(along(u0, u1, y, y + rim, 0, wall - 2, 'stone'), along(u0, u1, y - .06, y + rim + .06, wall - 2, wall, 'pale'));
  const f = k ? u1 : u0; for (const y of [v0 + .2, v1 - .2]) S.push(box(f - .5, y - .5, 0, f + .5, y + .5, 15, 'stone'), box(f - .6, y - .6, 15, f + .6, y + .6, 18, 'pale'), ell(f, y, 20.5, .3, .3, 4, 'pale'));
  return {w: u1 - u0, h: v1 - v0, solids: S, seed: 81 + k, off: [u0, v0]}; }
/* the lifting leaf: oak planks on great beams, iron straps, its chains up to the gate */
function leafModel(){ const {a, b, v0, v1} = LEAF, Z = BRIDGE.ends, S = [], N = {noShadow: true}; for (let y = v0 + .5; y < v1; y += 1.35) S.push(box(a, y, Z - 9, b, y + .4, Z - 3, 'oak')); for (let x = a; x < b - .1; x += .5) S.push(box(x, v0, Z - 3, x + .47, v1, Z, h2(Math.round(x*2), 3, 5) < .3 ? 'oak' : 'wood')); for (const x of [a + 1.2, a + 4.2, b - 1]) S.push(box(x, v0, Z, x + .16, v1, Z + .7, 'iron', N)); for (const y of [v0, v1 - .22]) S.push(box(a, y, Z, b, y + .22, Z + 2.4, 'oak'));
  return {w: b - a, h: v1 - v0, solids: S, seed: 91, off: [a, v0]}; }
function chainModel(){ const L = LEAF.b - LEAF.a - .8, S = [], n = 26, N = {noLine: true, noShadow: true, noSelf: true}; for (let j = 0; j < n; j++){ const a = j/n, z = 52*(1 - a) + 1 - Math.sin(a*Math.PI)*5; S.push(box(a*L, .02, z - 1.6, a*L + (j & 1 ? .16 : .26), .08, z + 1.2, 'iron', N)); } return {w: L, h: .1, solids: S, seed: 92}; }
/* a round tower of the gate: a battered foot, slits, a walk on corbels round its head, a blue roof and its pole */
function towerModel(k){ const e = endOf(k), r = e.tr, H = e.tH, c = r + .45, m = 'hallstone', S = [cone(c, c, r + .22, r, 0, 13, m), cyl(c, c, r, 0, H, m), cyl(c, c, r + .07, H*.42, H*.42 + 2.6, 'pale'), cone(c, c, r, r + .3, H - 17, H - 11, m), cyl(c, c, r + .3, H - 11, H - 1, m), cyl(c, c, r + .36, H - 1, H + 1, 'pale')], N = {noLine: true, noShadow: true};
  for (let i = 0; i < r*9; i++){ const a = (i + .5)/(r*9)*Math.PI*2; S.push(box(c + Math.cos(a)*(r + .12) - .12, c + Math.sin(a)*(r + .12) - .12, H - 20, c + Math.cos(a)*(r + .12) + .12, c + Math.sin(a)*(r + .12) + .12, H - 13, 'pale')); }
  for (let z = 24, q = 0; z < H - 26; z += 25, q++) for (const a of [.18, .5, .82]){ const A = (a + (q & 1 ? .11 : 0))*Math.PI/2, X = c + Math.cos(A)*r, Y = c + Math.sin(A)*r; S.push(box(X - .15, Y - .15, z - 1.5, X + .15, Y + .15, z + 11, 'pale', N), box(X - .07, Y - .07, z, X + .19, Y + .19, z + 9.5, 'lampglass', {noLine: true, glass: true})); }
  for (const a of [.1, .34, .66, .9]){ const A = a*Math.PI/2, X = c + Math.cos(A)*(r + .3), Y = c + Math.sin(A)*(r + .3); S.push(box(X - .1, Y - .1, H - 8, X + .1, Y + .1, H - 3, 'dark', N)); }
  const R = r + .62, z1 = H + R*31; S.push(cone(c, c, R, .02, H, z1, 'bluetile', {roof: {cone: [c, c, R], z0: H, z1, mat: 'bluetile'}}), rod([c, c, z1 - 2], [c, c, z1 + 24], .6, 'iron', {noLine: true}), ell(c, c, z1 + 25, .09, .09, 1.6, 'gold', {noLine: true}));
  return {w: 2*c, h: 2*c, solids: S, seed: 95 + k, tip: z1 + 23}; }
export const towerTip = k => { const r = endOf(k).tr; return endOf(k).tH + (r + .62)*31 + 23; };
/* the gate between them in two pieces, so whoever goes through is in front of its far side and behind its near one: 'jamb'
   the far side, 'gate' the near one with the arch, the room over it, its arms and the portcullis drawn up */
function jambs(e, y0, y1){ const z = e.ah*.5; return [box(0, y0, 0, e.deep, y1, z, 'hallstone'), box(-.05, y0 - .02, z - 3, e.deep + .12, y1 + .02, z, 'pale'), box(-.04, y0 - .02, 0, e.deep + .1, y1 + .02, 5, 'pale')]; }
const jambModel = k => { const e = endOf(k), w = (e.gw - e.aw)/2; return {w: e.deep, h: w, solids: jambs(e, 0, w), seed: 97 + k}; };
function gateModel(k){ const e = endOf(k), {deep: D, gw: W, aw, ah, gH: H} = e, j = (W - aw)/2, c = W/2, sp = ah*.5, m = 'hallstone', N = {noLine: true, noShadow: true}, arch = (g, x0 = -9) => [ell(x0, c, sp, 90, aw/2 + g, ah - sp + g*K*.9, m)], S = jambs(e, W - j, W);
  S.push(box(0, 0, sp, D, W, H, m, {cut: arch(0)}));
  for (let i = 0; i < 17; i++){ const a = (i + .5)/17*Math.PI, y = c + Math.cos(a)*(aw/2 + .24), z = sp + Math.sin(a)*(ah - sp + 4.5), q = i === 8; S.push(box(D, y - .2, z - (q ? 5 : 3.4), D + (q ? .2 : .1), y + .2, z + (q ? 7 : 3.6), q ? 'pale' : i & 1 ? 'pale' : 'stone', {noShadow: true})); }
  S.push(box(-.05, -.05, ah + 15, D + .1, W + .05, ah + 17.5, 'pale'), box(-.1, -.1, H - 3, D + .16, W + .1, H, 'pale'));
  for (let y = .15; y < W - .2; y += .62) S.push(box(D, y, H - 8, D + .2, y + .26, H - 3, 'pale', N));
  for (let i = 1; i < 7; i++){ const y = j + aw*i/7; S.push(box(D - .5, y - .05, ah - 17 - (i & 1)*2, D - .42, y + .05, ah, 'iron', N)); } S.push(box(D - .5, j, ah - 11, D - .42, W - j, ah - 9.6, 'iron', N));
  S.push(box(D, c - 1.05, ah + 15, D + .07, c + 1.05, H - 9, 'pale', N)); for (const y of [c - 2.35, c + 2]) S.push(box(D, y - .06, H*.5 + ah*.5 - 5, D + .05, y + .41, H*.5 + ah*.5 + 8, 'pale', N), box(D + .01, y, H*.5 + ah*.5 - 4, D + .08, y + .35, H*.5 + ah*.5 + 6.6, 'lampglass', {noLine: true, glass: true}));
  if (k){ const z1 = H + 42, n = (a, b, q) => { const l = Math.hypot(a, b, q); return [a/l, b/l, q/l]; }, x0 = -.3, x1 = D + .36, y0 = -.3, y1 = W + .3, hx = (x1 - x0)/2*K, A = n(z1 - H, 0, hx); S.push(polyOf([[0, 0, -1, -H], [A[0], 0, A[2], A[0]*x1*K + A[2]*H], [-A[0], 0, A[2], -A[0]*x0*K + A[2]*H], [0, 1, 0, y1*K], [0, -1, 0, -y0*K]], [x0, y0, H, x1, y1, z1], 'bluetile', {roof: {ax: 'y', a: D/2, hw: (x1 - x0)/2, z0: H, z1, mat: 'bluetile'}})); }
  else for (const [x0, x1] of [[-.1, .2], [D - .14, D + .16]]) for (let y = -.1; y < W - .2; y += .78) S.push(box(x0, y, H, x1, y + .46, H + 8, m), box(x0 - .04, y - .03, H + 8, x1 + .04, y + .49, H + 9.4, 'pale', N));
  return {w: D, h: W, solids: S, seed: 99 + k}; }
/* where each stands: [id, u, v] */
export const GATEWORK = [0, 1].flatMap(k => { const e = endOf(k), T = towerAt(e), r = e.tr + .45, g = MIDV - e.gw/2; return [['tower:' + k, T[0][0] - r, T[0][1] - r], ['tower:' + k, T[1][0] - r, T[1][1] - r], ['jamb:' + k, e.front - e.deep, g], ['gate:' + k, e.front - e.deep, g]]; }).concat([['chain:0', LEAF.a + .3, LEAF.v0 - .3], ['chain:0', LEAF.a + .3, LEAF.v1 + .1]]);

/* the pictures, each painted once: bay:k, near:k, far:k. Their place is the bridge's own corner (u 0, v 0) */
/* the houses on its far side, roof to roof, each its own trade, walls and roof, their doors on the street; a tavern now
   and then, and the bridge's own chapel on the broad pier in the middle */
const TRADE = ['arms', 'jeweller', 'tailor', 'inn', 'chandlery', 'bakery', 'store', 'inn', 'herbhouse', 'apothecary', 'tradepost', 'inn'], WALLS = ['plaster', 'plaster', 'brick', 'whitewash', 'plaster', 'hallstone'], ROOFS = ['tile', 'bluetile', 'slate', 'tile', 'shingle', 'tile', 'slate'];
/* in rows of three, a gap between the rows, and the middle of the bridge left open either side of its chapel, where the far
   parapet and the water beyond show; the parapet runs into the back corner of each row */
export const HOUSES = (() => { const L = []; for (const [u0, W] of [[3.2, [5, 5, 5]], [21.7, [6, 5, 5]], [61.7, [5, 6, 5]], [81.7, [4, 5, 4]]]){ let u = u0; for (const w of W){ L.push({u, w, inn: L.length % 4 === 3}); u += w + .12; } } return L; })();
export const HOUSE_V = .1;
function houseModel(k){ const {w, inn} = HOUSES[k], st = 2 + (k % 3 === 1 ? 1 : 0), doors = [{side: 'A', at: w/2}]; return inn ? RANGE_BUILD('quarter', 'quarter', 'tavern', w, 5, {tier: 3, st, v: k, wall: 'plaster', roof: ROOFS[k % 7], doors}) : RANGE_BUILD('shop', k % 2 ? 'coast' : 'heart', 'A', w, 5, {svc: TRADE[k], v: k, st, wall: WALLS[k % 6], roof: ROOFS[k % 7], doors}); }
export const CHAPEL = {u: BRIDGE.mid*BRIDGE.L - 2.5, v: -3.8, w: 5, d: 7};
/* little flags on a line from a house's eave to the lamp across the street */
const buntModel = k => { const S = [], C = ['red', 'gold', 'blue', 'cream', 'green'], N = {noLine: true, noShadow: true, noSelf: true}, M = 11.5, n = 15, zj = a => 66 - 28*a - Math.sin(a*Math.PI)*13, yj = a => .05 + a*M; for (let j = 0; j < n; j++){ const a = (j + .5)/n, c = C[(j + k) % 5]; S.push(box(.1, yj(a) - .25, zj(a) - 4, .14, yj(a) + .25, zj(a), c, N), box(.1, yj(a) - .12, zj(a) - 7, .14, yj(a) + .12, zj(a) - 4, c, N)); } for (let j = 0; j < 24; j++) S.push(rod([.12, yj(j/24), zj(j/24)], [.12, yj((j + 1)/24), zj((j + 1)/24)], .62, 'cream', N)); S.push(box(.02, 0, 63, .22, .2, 69, 'dark', N)); return {w: .3, h: 12, solids: S, seed: k}; };
const KEPT = new Map(), DOING = new Map();
const modelFor = id => { const [q, n] = id.split(':'), k = +n; const X = {end: endModel, ramp: rampModel, leaf: leafModel, chain: chainModel, tower: towerModel, jamb: jambModel, gate: gateModel}[q]; if (X) return X(k); return q === 'bay' ? bayModel(k) : q === 'house' ? houseModel(k) : q === 'bunt' ? buntModel(k) : q === 'chapel' ? RANGE_BUILD('temple', 'coast', 'A', 5, 7, {wall: 'whitewash', base: 'hallstone', roof: 'bluetile', v: 2, doors: [{side: 'A', at: 2.5}]}) : pierModel(k, q === 'near'); };
export const lakeModel = modelFor;
/* (which strips hold lit glass, as view/buildart.js marks its own, so the panes are warm by night) */
function kept(id, A){ if (id.startsWith('near:') || id.startsWith('end:')) footed(id, A);  const gc = new Set((A.glass || []).map(i => Math.floor((i % A.cw)/16))); for (const st of A.strips) st.g = gc.has(st.x/16); KEPT.set(id, A); return A; }
export function lakeArt(id){ let A = KEPT.get(id); if (A) return A; const g = DOING.get(id) || paintModelSteps(modelFor(id)); let r; while (!(r = g.next()).done); DOING.delete(id); return kept(id, r.value); }
export const BRIDGE_PARTS = (() => { const L = ['ramp:0', 'end:0', 'leaf:0']; for (let k = 0; k <= BRIDGE.n; k++) L.push('far:' + k); for (let k = 0; k < BRIDGE.n; k++) L.push('bay:' + k); for (let k = 0; k <= BRIDGE.n; k++) L.push('near:' + k); L.push('end:1', 'ramp:1'); return L; })();
const ALL = BRIDGE_PARTS.concat(HOUSES.map((h, k) => 'house:' + k), ['chapel:0'], [1, 2, 3, 6, 7, 8].map(k => 'bunt:' + k), ['tower:0', 'tower:1', 'jamb:0', 'jamb:1', 'gate:0', 'gate:1', 'chain:0']);
/* a few ms of the painting at a time (behind the scene's cover); true once all is done */
export function lakeWarm(ms){ const t = performance.now(); for (const id of ALL){ if (KEPT.has(id)) continue; let g = DOING.get(id); if (!g) DOING.set(id, g = paintModelSteps(modelFor(id))); for (;;){ const r = g.next(); if (r.done){ kept(id, r.value); DOING.delete(id); break; } if (performance.now() - t > ms) return false; } } return true; }
/* the near wall seen again in the water under it: each column of the bay turned over at the line where it meets the
   water, colder and fading with depth; drawn in strips that sway (view/lakeseat.js) */
const MIRROR = new Map();
/* where a pier goes down into the lake: its lowest courses dark with wet, a pale tide line over them and weed along the
   edge; under the surface its stones a little way down, then its own reflection; and the foam that works at its foot,
   eight pictures of it, the lee's ripples trailing off down the current. Every pier but the broad middle one shares them */
const FOOT = new Map(), FOAM = 8;
/* a painting's pixels, read through one scratch canvas: a finished painting is a picture with no context of its own (gfx/picture.js) */
let SCR = null; const scratch = (w, h) => { if (!SCR){ const c = document.createElement('canvas'); SCR = {c, q: c.getContext('2d', {willReadFrequently: true})}; } SCR.c.width = w; SCR.c.height = h; return SCR.q; };      // (drawlint: made once and kept)
const pixels = cv => { const q = scratch(cv.width, cv.height); q.drawImage(cv, 0, 0); return q.getImageData(0, 0, cv.width, cv.height); };
function footed(id, A){ const k = id[0] === 'e' ? 20 + +id.slice(4) : +id.slice(5), w = A.cv.width, h = A.cv.height, im = pixels(A.cv), q = im.data, low = new Int16Array(w).fill(-1), sd = 900 + k*17;
  for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (q[(y*w + x)*4 + 3] > 200){ low[x] = y; break; }
  const mix = (o, c, a) => { for (let i = 0; i < 3; i++) q[o + i] = q[o + i]*(1 - a) + c[i]*a; };
  for (let x = 0; x < w; x++){ if (low[x] < 0) continue; const t = 7 + nz(x/7, k, sd)*7, g = 2 + nz(x/3.5, 9, sd + 1)*6; for (let j = 0; j < t + 2; j++){ const o = ((low[x] - j)*w + x)*4; if (low[x] - j < 0 || q[o + 3] < 200) break; if (j >= t) mix(o, [214, 206, 180], .4); else { mix(o, [38, 52, 50], .62 - .2*j/t); if (j < g && h2(x, j >> 1, sd) > .25) mix(o, h2(x >> 1, j, sd + 2) > .6 ? [96, 122, 62] : [50, 74, 44], .7); } } }
  const mx = low.indexOf(Math.max(...low)); for (const d of [-1, 1]) for (let x = mx, on = true; x >= 0 && x < w; x += d){ if (on && x !== mx && (low[x] < 0 || Math.abs(low[x] - low[x - d]) > 3)) on = false; if (!on) low[x] = -1; }
  A.cv = picture(im); A.low = low; A.src = im; }
export function pierFoot(k){ const end = k === 'end:0' || k === 'end:1', key = end ? k : k === BRIDGE.mid ? 'm' : 'p'; let F = FOOT.get(key); if (F) return F; const A = lakeArt(end ? k : 'near:' + k), {low, src} = A, w = A.cv.width, D = 62, px = 46, top = Math.min(...low.filter(y => y >= 0)), W = w + px*2, H = Math.max(...low) - top + D, mk = f => { const im = scratch(W, H).createImageData(W, H); f((x, y, r, gg, b, a) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y*W + x)*4; if (im.data[o + 3] > a) return; im.data[o] = r; im.data[o + 1] = gg; im.data[o + 2] = b; im.data[o + 3] = a; }); return picture(im); };
  const mirror = mk(put => { for (let x = 0; x < w; x++) if (low[x] >= 0) for (let j = 1; j < D; j++){ const o = ((low[x] - j)*w + x)*4; if (low[x] - j < 0 || src.data[o + 3] < 200) continue; put(x + px, low[x] - top + j, src.data[o]*.66, src.data[o + 1]*.8, Math.min(255, src.data[o + 2]*.95 + 26), 205*(1 - j/D)**1.05); } });
  const deep = mk(put => { for (let x = -5; x < w + 5; x++){ const e = Math.max(0, Math.min(w - 1, x)); let y0 = low[e]; if (y0 < 0) continue; y0 -= Math.abs(x - e); for (let j = 1; j < 15; j++){ const X = x + Math.round(j*.4), r = Math.floor(j/5), c = Math.floor((X + r*4)/8), t = h2(c, r, 61), fx = (X + r*4) - c*8, fy = j - r*5; if (t < r*.27 || fx < 1 || fy < 1) continue; const l = (t > .6 ? 1.15 : .95) - (fy > 3 ? .18 : 0); put(x + px, y0 - top + j, 92*l, 120*l, 116*l, 190*(1 - j/16)); } } });
  const foam = []; for (let f = 0; f < FOAM; f++) foam.push(mk(put => { const a = f/FOAM*Math.PI*2; for (let x = 0; x < w; x++){ if (low[x] < 0) continue; const y = low[x] - top, n = Math.sin(x*.31 + a) + Math.sin(x*.13 - a + 1.7) + (h2(x >> 1, 5, 3) - .5)*1.5; if (n > -.5) put(x + px, y + 1, 222, 240, 240, 215); if (n > .5) put(x + px, y + 2, 200, 226, 230, 150);
      for (const [d, s] of [[5, 0], [10, 2.3], [16, 4.1]]){ const g = f/FOAM*5, m = Math.sin(x*.17 + s*2 + a) + Math.sin(x*.07 + s); if (m > .75) put(x + px - Math.round((d + g)*.5), y + Math.round(d + g), 158, 204, 212, 120*(1 - (d + g)/24)); } }
      { const X = low.findIndex(y => y >= 0); for (let j = 0; j < 40; j++) if (Math.sin(j*.5 - a) > .2) put(px + X - j, low[X] - top + 2 + (j >> 1), 176, 216, 222, 130*(1 - j/40)); } }));
  F = {mirror, deep, foam, dx: A.ox - px - (end ? 0 : k*BRIDGE.L*16), dy: A.oy + top - (end ? 0 : k*BRIDGE.L*8)}; FOOT.set(key, F); return F; }
export const foamAt = (F, s, k) => F.foam[Math.floor(s*5 + k*3) % FOAM];
export function bayMirror(k){ let M = MIRROR.get(k); if (M) return M; const P = lakeArt('bay:' + k), {L, W} = BRIDGE, x0 = (k*L - W)*16, w = L*16, D = 74, y0 = (k*L + W)*8, h = D + L*8, sg = pixels(P.cv), im = scratch(w, h).createImageData(w, h);
  for (let i = 0; i < w; i++){ const wl = Math.round((x0 + i)/2 + W*16); for (let j = 1; j < D; j++){ const sx = x0 + i - Math.round(P.ox), sy = wl - j - Math.round(P.oy); if (sx < 0 || sy < 0 || sx >= sg.width || sy >= sg.height) continue; const a = (sy*sg.width + sx)*4; if (sg.data[a + 3] < 200) continue; const b = ((wl - y0 + j)*w + i)*4; im.data[b] = sg.data[a]*.55; im.data[b + 1] = sg.data[a + 1]*.72; im.data[b + 2] = Math.min(255, sg.data[a + 2]*.9 + 20); im.data[b + 3] = 150*Math.max(0, 1 - j/D)**1.2; } }
  MIRROR.set(k, M = {cv: picture(im), ox: x0, oy: y0}); return M; }
export function lakeTrim(){ MIRROR.clear(); FOOT.clear(); KEPT.clear(); DOING.clear(); }
