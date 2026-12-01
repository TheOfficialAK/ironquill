/* The finale's modelled solids (R10, FN-U1): Ashgrave the Old Flame in three poses, his skull on its board, the Unending's
   spire and its roots, the Crypt of Ash's doors, the seal and the podiums, each ray-modelled from spheres, ellipsoids,
   boxes and cylinders and lit by its own sources with soft shadows and banded light (view/startray.js, as the start
   page's night hall is), so nothing reads as a flat sticker (the user's rule Unique and detailed, and the bosses above
   all). Each is a generator that yields a band of rows a step and returns a canvas with a clear background. */
import { Scene, render, camera, rimFrom, mat } from './startray.js';
import { fbm, hash } from './startkit.js';

/* a chain of spheres through points [x, y, z, r], one every `step` (organic limbs, necks, tails, horns, roots) */
function chain(S, pts, m, step = 1.6, o = {}){ for (let i = 0; i + 1 < pts.length; i++){ const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L/step));
  for (let k = 0; k < n; k++){ const t = k/n, r = a[3] + (b[3] - a[3])*t; S.ell(a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t, r, r, r, m, o); } }
  const z = pts[pts.length - 1]; S.ell(z[0], z[1], z[2], z[3], z[3], z[3], m, o); }
/* a membrane between points: flat discs over a triangle (a wing's skin between its fingers) */
function skin(S, A, B, C, m, d = 3.2){ const L = Math.max(Math.hypot(B[0] - A[0], B[2] - A[2]), Math.hypot(C[0] - A[0], C[2] - A[2])), n = Math.max(2, Math.ceil(L/d));
  for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++){ const u = i/n, v = j/n, w = 1 - u - v, p = [0, 1, 2].map(k => A[k]*w + B[k]*u + C[k]*v); S.ell(p[0], p[1], p[2], d*.75, 1.1, d*.75, m, {noShadow: true}); } }
const rot = (p, a, o) => { const x = p[0] - o[0], z = p[2] - o[2], c = Math.cos(a), s = Math.sin(a); return [o[0] + x*c - z*s, p[1], o[2] + x*s + z*c, p[3]]; };

/* Ashgrave: obsidian scales with ember light in the cracks of his belly, his horns old bone, the wings' skin dark red */
const SCALE = (p, n) => { const e = fbm(p[0]*.18, p[2]*.18 + p[1]*.1, 3, 3), sc = .8 + .3*Math.abs(Math.sin(p[0]*1.3 + p[2]*.9)*Math.sin(p[1]*1.1 + p[2]*1.2));
  if (n[2] < -.25 && e > .64) return {emit: [255, 150 + Math.round((e - .64)*600), 60]}; return {c: [92*sc, 58*sc, 72*sc], spec: .35, pow: 26}; };
const WING = (p) => { const v = .85 + .15*Math.sin(p[0]*.5 + p[2]*.3); return {c: [150*v, 54*v, 58*v], spec: .05, pow: 8}; };
const HORN = mat.plain([226, 208, 176], {spec: .3, pow: 20}), CLAW = mat.plain([40, 30, 36], {spec: .5, pow: 30}), EYE = mat.glow([255, 230, 120]);
export function* ashgrave(pose){
  const S = new Scene(), down = pose === 'down', a = pose === 'rear' ? .32 : pose === 'fall' ? -.62 : 0, O = [0, 0, 28, 0], T = p => rot(p, a, O);
  const spine = down ? [[-72, 4, 6, 2], [-46, 2, 10, 5], [-20, 0, 14, 10], [-6, 0, 16, 14], [10, 0, 16, 15], [24, 0, 16, 12], [34, 0, 12, 8], [44, -2, 8, 7], [52, -4, 6, 6]]
    : [[-72, 4, 10, 2], [-46, 2, 18, 5], [-20, 0, 26, 10], [-6, 0, 28, 14], [10, 0, 30, 15], [22, 0, 36, 12], [28, 0, 46, 8], [34, 0, 56, 7], [40, 0, 63, 6], [46, 0, 66, 6]];
  chain(S, spine.map(T), SCALE, 2.2);
  const hd = T(spine[spine.length - 1]), fwd = down ? [1, 0, -.1] : pose === 'fall' ? [.7, 0, -.7] : [1, 0, 0];
  S.ell(hd[0] + fwd[0]*4, hd[1], hd[2] + 1, 9, 6, 6, SCALE); S.ell(hd[0] + fwd[0]*11, hd[1], hd[2] + fwd[2]*8 - 1, 6.5, 4.5, 3.8, SCALE); S.ell(hd[0] + fwd[0]*9, hd[1], hd[2] + fwd[2]*6 - 5, 6, 4, 2.4, SCALE);
  if (!down) { S.ell(hd[0] + 5, hd[1] - 5.2, hd[2] + 2.5, 1.6, 1, 1.4, EYE); }
  for (const sy of [-4, 4]){ const h0 = [hd[0] - 2, hd[1] + sy, hd[2] + 5, 2.2]; chain(S, [h0, [h0[0] - 8, h0[1] + sy*.4, h0[2] + 6, 1.6], [h0[0] - 16, h0[1] + sy*.6, h0[2] + 7, 1.1], [h0[0] - 22, h0[1] + sy*.7, h0[2] + 4, .7]].map(q => down ? q : rot(q, 0, O)), HORN, 1.1); }
  for (let i = 2; i < spine.length - 2; i++){ const q = T(spine[i]); S.ell(q[0], q[1], q[2] + q[3]*.92, 1.3, 1.3, 2.4, HORN); }      // the ridge of spines down his back
  const legs = down ? [[[16, -10, 12, 5], [26, -14, 6, 4], [34, -16, 2, 3]], [[-8, -12, 12, 6], [-20, -16, 4, 4], [-30, -14, 2, 3]], [[16, 10, 14, 5], [20, 14, 6, 4]], [[-8, 12, 14, 6], [-14, 14, 5, 4]]]
    : pose === 'fall' ? [[[16, -9, 26, 5], [28, -12, 20, 4], [34, -12, 10, 3]], [[-8, -11, 22, 7], [-2, -14, 8, 4], [6, -14, 2, 3]], [[16, 9, 26, 5], [26, 12, 30, 4]], [[-8, 11, 22, 7], [-16, 14, 14, 4]]]
    : [[[16, -9, 28, 5], [24, -10, 16, 4], [30, -10, 8, 3]], [[-8, -11, 24, 7], [-14, -12, 12, 5], [-8, -12, 1, 4]], [[16, 9, 28, 5], [22, 10, 18, 4]], [[-8, 11, 24, 7], [-14, 12, 12, 5], [-8, 12, 1, 4]]];
  for (const L of legs){ chain(S, L.map(T), SCALE, 1.8); const f = T(L[L.length - 1]); for (const dy of [-1.5, 0, 1.5]) S.ell(f[0] + 3, f[1] + dy, f[2] - 1, 1.8, .7, .7, CLAW); }
  // the wings: a shoulder, an elbow, four fingers and the skin between them; the far wing first (behind), the near one after
  const W = down ? {near: [[-4, -30, 6], [-30, -50, 4], [-46, -40, 3], [-50, -26, 3], [-36, -16, 4]], far: [[-6, 24, 40], [-24, 30, 64], [-38, 28, 56], [-42, 24, 40], [-30, 18, 30]]}
    : pose === 'fall' ? {near: [[-14, -24, 60], [-50, -30, 82], [-60, -26, 66], [-58, -20, 48], [-40, -14, 38]], far: [[-12, 24, 60], [-46, 30, 86], [-58, 26, 72], [-56, 20, 54], [-38, 14, 42]]}
    : {near: [[-4, -24, 72], [-30, -30, 100], [-46, -26, 84], [-50, -20, 62], [-34, -14, 44]], far: [[-2, 24, 74], [-24, 30, 104], [-40, 26, 90], [-46, 22, 70], [-32, 16, 50]]};
  for (const side of ['far', 'near']){ const sy = side === 'near' ? -10 : 10, sh = T([10, sy, down ? 20 : 44, 4]), P = W[side].map(q => T([q[0], q[1], q[2], 1.4])), el = P[0];
    chain(S, [sh, el], SCALE, 1.6); for (let i = 1; i < P.length; i++){ chain(S, [[el[0], el[1], el[2], 1.6], [P[i][0], P[i][1], P[i][2], .8]], CLAW, 1.4); if (i > 1) skin(S, el, P[i - 1], P[i], WING); }
    skin(S, sh, el, P[P.length - 1], WING); }
  S.light(-90, -140, 150, [255, 176, 118], 300, {shadow: false}); S.light(70, 160, 40, [255, 112, 44], 240, {shadow: false}); S.light(10, -40, -10, [255, 120, 50], 40, {shadow: false});
  const W0 = 150, H0 = 122, cam = camera(78, down ? 98 : 112, .95), r = yield* render(S, cam, W0, H0, {amb: [46, 26, 40], bands: 9});
  return r.B.canvas(); }

/* his skull on the trophy wall's board: bone, the sockets still faintly burning, his horns, the board of oak, the wall */
export function* skullModel(){ return yield* tableau(S => { const K = 1.35, Z = 52, Y = 2, P = (x, y, z) => [x*K, Y + y*K, Z + z*K];
  const BONE = (p) => { const k = .86 + .14*fbm(p[0]*.25, p[2]*.25, 2, 2); return {c: [236*k, 220*k, 188*k], spec: .22, pow: 18}; };
  const sh = S.box(-36*K, 36*K, 30, 38, Z, Z + 96*K, mat.planks([140, 96, 60], {w: 5})); sh.clip = (x, y, z) => z > Z + 36*K || Math.abs(x) < 36*K*(z - Z)/(30*K);
  for (const s2 of [-1, 1]) S.box(s2*36*K - 2, s2*36*K + 2, 28, 30, Z + 30*K, Z + 96*K, mat.metal([200, 160, 80], {spec: .6}));
  const sock = [P(-9, -16, 54), P(9, -16, 54)], c0 = P(0, 0, 54), cran = S.ell(c0[0], c0[1], c0[2], 22*K, 16*K, 18*K, BONE);
  cran.clip = (x, y, z) => !sock.some(q => Math.hypot(x - q[0], (y - q[1])*.8, z - q[2]) < 6.2*K) && !(Math.abs(x) < 3*K && Math.abs(z - (Z + 44*K)) < 4*K && y < Y - 8*K);
  S.ell(c0[0], c0[1] + 4*K, c0[2], 18*K, 12*K, 14*K, mat.plain([40, 24, 26]));
  for (const q of sock) S.ell(q[0], q[1] + 7*K, q[2], 3*K, 3*K, 3*K, mat.glow([255, 140, 50]));
  const j = P(0, -8, 34); S.ell(j[0], j[1], j[2], 15*K, 12*K, 6*K, BONE); for (let x = -10; x <= 10; x += 4){ const q = P(x, -16, 38); S.box(q[0] - 1.8, q[0] + 1.8, q[1] - 3, q[1] + 3, q[2] - 3, q[2] + 4, mat.plain([246, 236, 214], {spec: .3})); }
  for (const s2 of [-1, 1]) chain(S, [[s2*16, -2, 66, 5], [s2*28, 0, 74, 4], [s2*38, 4, 88, 3], [s2*40, 8, 102, 1.6], [s2*36, 10, 110, .8]].map(([x, y, z, r]) => [...P(x, y, z), r*K]), BONE, 1.6);
  S.light(-70, -40, 210, [255, 168, 96], 110); S.light(70, -40, 210, [255, 168, 96], 110); S.light(0, -100, 240, [170, 160, 210], 220, {shadow: false}); }, {amb: [34, 28, 40]}); }
/* the three houses' standards in a great hall, each on its pole */
export function* hallModel(){ return yield* tableau(S => { for (const x of [-46, 0, 46]){ S.cyl(x, -10, 1.6, 0, 200, OAK); S.ell(x, -10, 202, 3, 3, 3, GILT); S.cyl(x, -10, 7, 0, 6, mat.stone([150, 140, 156])); }
  for (const x of [-80, 80]) S.cyl(x, 20, 9, 0, 250, mat.stone([140, 130, 150], {ch: 6, len: 6}));
  S.light(0, -120, 260, [255, 214, 160], 300); S.light(-60, 10, 140, [255, 170, 100], 90); }, {floor: mat.stone([130, 120, 136], {ch: 12, len: 16})}); }
/* the Cult broken: its sigil set in a ruined shrine's floor, its ember ring dying, dawn coming through the broken roof */
export function* sigilModel(){ return yield* tableau(S => {
  S.cyl(0, -40, 40, 0, 2, (p) => { const r = Math.hypot(p[0], p[1] + 40), an = Math.atan2(p[1] + 40, p[0]); if (r > 30 && r < 34) return {emit: [210, 90, 50]}; if (r < 16 && Math.abs(p[0]) < 10 - (p[1] + 40 + 16)*.3 && Math.sin(an*3) > -.3) return {emit: [180, 70, 40]}; return {c: [70, 62, 72], spec: .1}; });
  for (const [x, y, h] of [[-60, 0, 170], [56, 4, 110], [-30, 22, 60]]) S.cyl(x, y, 8, 0, h, mat.stone([120, 110, 124], {ch: 6, len: 6}));
  S.light(30, -60, 260, [255, 214, 160], 300); }, {wall: mat.rock([90, 80, 96], {s: 7}), floor: mat.stone([100, 92, 104], {ch: 10, len: 14}), amb: [44, 34, 48]}); }
/* the Unending's spire: pale stone tiers on a stair core, open galleries ringed in gold, lancet windows, a gilt crown and
   the star in it; tall and thin, rendered to rise behind the Ashgate */
export function* spireModel(zs = .62){
  const S = new Scene(), PALE = (p, n) => { const tier = Math.floor(p[2]/26), an = Math.atan2(n[1], n[0]), win = Math.abs(n[2]) < .5 && (p[2] - tier*26) > 8 && (p[2] - tier*26) < 20 && Math.abs(Math.sin(an*4)) > .92;
    if (win) return {c: [60, 56, 90], spec: .1}; const k = .9 + .1*hash(Math.floor(p[2]/3), Math.floor(an*6), 3); return {c: [238*k, 228*k, 210*k], spec: .12, pow: 14}; };
  const GOLD = mat.metal([232, 184, 80], {spec: .8, pow: 30});
  for (let t = 0; t < 9; t++){ const r = 17 - t*1.4, z = t*26; S.cyl(0, 0, r, z, z + 24, PALE); S.cyl(0, 0, r + 2.4, z + 24, z + 26, GOLD); if (t % 2 === 0) for (let k = 0; k < 6; k++){ const an = k/6*Math.PI*2; S.cyl(Math.cos(an)*(r + 1.4), Math.sin(an)*(r + 1.4), 1, z, z + 24, PALE); } }
  for (let k = 0; k < 7; k++){ const an = k/7*Math.PI*2; chain(S, [[Math.cos(an)*4, Math.sin(an)*4, 234, 1.6], [Math.cos(an)*6, Math.sin(an)*6, 250, 1.2], [Math.cos(an)*2, Math.sin(an)*2, 262, .7]], GOLD, 1.2); }
  S.ell(0, 0, 268, 4, 4, 4, mat.glow([255, 250, 220]));
  S.light(-120, -160, 300, [255, 226, 180], 500, {shadow: false}); S.light(80, 60, 120, [180, 150, 220], 240, {shadow: false});
  const H0 = Math.ceil(280*zs) + 6, W0 = Math.ceil(52*zs) + 4, cam = camera(Math.round(W0/2), H0 - 3, zs), r = yield* render(S, cam, W0, H0, {amb: [70, 60, 90], bands: 10}); return r.B.canvas(); }
/* the roots: grey-violet root as thick as towers going down into the Hollow, veins of its violet light along them */
export function* rootsModel(){
  const S = new Scene(), ROOT = (p, n) => { const v = fbm(p[0]*.2, p[2]*.08, 6, 3); if (v > .67) return {emit: [190, 120, 255]}; const k = .8 + .2*v; return {c: [120*k, 104*k, 140*k], spec: .1}; };
  for (let i = 0; i < 7; i++){ const pts = []; let x = (i - 3)*6, y = (i % 2 ? 6 : -6), z = 0, r = 7 - Math.abs(i - 3)*.8;
    for (let k = 0; k < 22; k++){ pts.push([x, y, z, Math.max(1, r)]); x += (hash(i, k, 2) - .5)*10 + (i - 3)*1.6; y += (hash(i, k, 5) - .5)*4; z -= 10; r -= .26; } chain(S, pts, ROOT, 2.4); }
  S.light(0, -80, 40, [200, 160, 255], 200, {shadow: false}); S.light(0, -40, -200, [160, 90, 230], 160, {shadow: false});
  const cam = camera(72, 6, .82), r = yield* render(S, cam, 144, 220, {amb: [40, 26, 60], bands: 9}); return r.B.canvas(); }

/* ---- the marks' tableaux as lit rooms: a back wall of coursed stone, a floor, the thing itself, real sources ----
   wall/floor: materials; build(S) adds the solids and lights; 144 x 320, the floor meeting the wall a quarter up from the foot */
const ROOM_CAM = camera(72, 262, 1);
function* tableau(build, o = {}){ const S = new Scene();
  S.box(-90, 90, 40, 46, -4, 260, o.wall || mat.stone([150, 140, 156], {ch: 6, len: 11}), {noShadow: true});
  S.box(-90, 90, -140, 40, -6, 0, o.floor || mat.planks([150, 110, 74], {w: 6}), {noShadow: true});
  build(S); const r = yield* render(S, ROOM_CAM, 144, 320, {amb: o.amb || [40, 32, 44], bands: 10}); return r.B.canvas(); }
const PARCH = mat.cloth([236, 222, 188]), OAK = mat.planks([150, 100, 60], {w: 4}), GILT = mat.metal([226, 180, 80], {spec: .7, pow: 26}), IRON = mat.metal([110, 112, 128], {spec: .5});
const BRONZE = (p, n) => { const stud = Math.abs(n[1]) > .5 && (Math.round(p[0]) % 6 === 0) && (Math.round(p[2]) % 10 === 0); const k = .85 + .15*fbm(p[0]*.2, p[2]*.2, 4, 2); return stud ? {c: [250, 220, 150], spec: .9, pow: 40} : {c: [176*k, 120*k, 64*k], spec: .55, pow: 24}; };
/* rank S: the charter on its desk, the wax under the seal-matrix, a candle */
export function* sealModel(){ return yield* tableau(S => {
  S.box(-70, 70, -60, 20, 0, 70, OAK); S.box(-34, 34, -48, 8, 70, 72, PARCH);
  for (let z = 0; z < 6; z++) S.box(-26, 26, -44 + z*8, -43 + z*8, 72, 72.3, mat.plain([120, 96, 70]));
  S.cyl(0, -36, 13, 72, 75, (p) => { const S5 = ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], gx = Math.floor((p[0] + 6)/2.4), gy = Math.floor((-36 - p[1] + 8)/2.3); const on = p[2] > 74.6 && gx >= 0 && gx < 5 && gy >= 0 && gy < 7 && S5[gy][gx] === '1'; return on ? {c: [250, 214, 110], spec: .8, pow: 30} : {c: [170, 36, 46], spec: .45, pow: 26}; });
  S.box(-6, 6, -64, -30, 66, 70, mat.cloth([30, 42, 90]));
  S.cyl(52, 4, 3, 70, 100, mat.plain([244, 236, 214], {spec: .2})); S.ell(52, 4, 104, 1.6, 1.6, 3, mat.glow([255, 230, 150]));
  S.light(52, 4, 108, [255, 196, 120], 80); S.light(-80, -120, 200, [150, 150, 200], 200, {shadow: false}); }, {amb: [34, 26, 34]}); }
export function* stampModel(){ const S = new Scene(); S.cyl(0, 0, 11, 0, 14, GILT); S.cyl(0, 0, 6, 14, 30, OAK); S.ell(0, 0, 33, 7, 7, 5, OAK);
  S.light(-60, -60, 80, [255, 220, 170], 140, {shadow: false}); S.light(40, 40, 30, [140, 120, 180], 100, {shadow: false}); const r = yield* render(S, camera(16, 44, 1), 32, 48, {amb: [50, 40, 50]}); return r.B.canvas(); }
/* the Crypt of Ash: an arch of ash-black stone round a doorway that glows the Hollow's violet; the doors drawn apart */
export function* cryptModel(){ return yield* tableau(S => {
  const a = S.box(-56, 56, 30, 40, 0, 200, mat.stone([86, 74, 88], {ch: 8, len: 12})); a.clip = (x, y, z) => !(Math.abs(x) < 30 && (z < 140 || Math.hypot(x, z - 140) < 30));
  S.box(-36, 36, 44, 46, 0, 200, mat.glow([150, 90, 220]), {noShadow: true});
  for (let k = 0; k < 4; k++) S.box(-50 - k*6, 50 + k*6, -10 - k*12, 30 - k*12, 0, 8 - k*2, mat.stone([110, 100, 114], {ch: 2.5, len: 9}));
  for (const s of [-1, 1]){ S.cyl(s*62, 26, 6, 0, 190, mat.stone([96, 86, 100], {ch: 6, len: 6})); S.box(s*62 - 8, s*62 + 8, 18, 34, 190, 198, mat.stone([110, 100, 114])); }
  S.light(0, 30, 120, [170, 110, 255], 140); S.light(-70, -60, 140, [255, 160, 100], 90); }, {wall: mat.rock([70, 62, 76], {s: 3}), floor: mat.stone([90, 82, 96], {ch: 8, len: 12}), amb: [30, 22, 38]}); }
export function* doorLeafModel(side){ const S = new Scene(), L = S.box(0, 30, 0, 4, 0, 170, BRONZE); L.clip = (x, y, z) => z < 140 || Math.hypot(side ? x : 30 - x, z - 140) < 30;
  for (let z = 20; z < 170; z += 36) S.box(0, 30, -1, 0, z, z + 3, IRON); S.ell(side ? 4 : 26, -2, 80, 3, 2, 3, IRON);
  S.light(-60, -80, 160, [255, 170, 110], 200, {shadow: false}); S.light(15, 40, 100, [160, 100, 240], 120, {shadow: false}); const r = yield* render(S, camera(4, 176, 1), 36, 180, {amb: [40, 30, 44], bands: 9}); return r.B.canvas(); }
/* first among the guilds: the rankings board in its carved oak frame, five plaques, the top one gilt */
export function* boardModel(){ return yield* tableau(S => {
  S.box(-50, 50, 34, 40, 20, 220, OAK); S.box(-56, 56, 30, 40, 214, 230, GILT); S.box(-44, 44, 33, 34, 26, 210, mat.plain([96, 64, 40]));
  for (let i = 0; i < 5; i++){ const z = 180 - i*36; S.box(-40, 40, 30, 33, z, z + 28, i === 0 ? GILT : mat.plain([206, 196, 174], {spec: .2})); }
  S.light(-60, -80, 260, [255, 210, 150], 260); S.light(60, -40, 120, [150, 140, 190], 160, {shadow: false}); }, {amb: [36, 30, 40]}); }
/* the Bestiary open on its lectern */
export function* bookModel(){ return yield* tableau(S => {
  S.box(-14, 14, -24, -8, 0, 96, OAK); S.box(-30, 30, -36, -4, 96, 102, OAK);
  S.box(-54, -2, -38, -4, 102, 106, PARCH); S.box(2, 54, -38, -4, 102, 106, PARCH); S.box(-3, 3, -38, -4, 101, 104, mat.cloth([110, 40, 40]));
  S.light(-50, -90, 180, [255, 210, 150], 220); S.light(70, 0, 140, [140, 130, 180], 160, {shadow: false}); }); }
/* six relics on their podiums */
export function* podiumModel(){ return yield* tableau(S => { for (let i = 0; i < 6; i++){ const x = -62 + i*25, y = -30 + Math.abs(i - 2.5)*8; S.cyl(x, y, 8, 0, 46, mat.stone([170, 164, 176], {ch: 4, len: 6})); S.cyl(x, y, 10, 46, 50, GILT); }
  S.light(0, -100, 200, [180, 170, 220], 260, {shadow: false}); }, {wall: mat.stone([120, 112, 132], {ch: 6, len: 11}), floor: mat.stone([130, 122, 140], {ch: 10, len: 14}), amb: [30, 26, 40]}); }
/* every tale told: the realm's map on its table */
export function* mapModel(){ return yield* tableau(S => { S.box(-66, 66, -70, 20, 0, 74, OAK);
  S.box(-58, 58, -64, 14, 74, 76, (p) => { const n = fbm(p[0]*.04, p[1]*.04, 5, 4); return n > .62 ? {c: [150, 140, 120]} : n > .5 ? {c: [130, 160, 100]} : n > .44 ? {c: [210, 200, 160]} : {c: [100, 140, 190]}; });
  S.light(-60, -90, 200, [255, 210, 150], 240); S.light(70, 0, 160, [150, 140, 190], 160, {shadow: false}); }); }
