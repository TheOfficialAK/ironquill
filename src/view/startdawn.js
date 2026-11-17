/* The start page's scene A, Dawn over the Quarter (iq-m5-088; the user, 3 Nov: "A + Guild Shield ... for A please add
   more depth into the art, it looks sticker pasted right now"). Not cut-outs on a backdrop but one small lit world:
     - the land is a heightfield (the rise the Guild Quarter stands on, the slope down to the river, the fields, the hills
       behind) drawn column by column near to far, each sample lit by its slope against the one low sun;
     - the Guild Quarter is built of solids (walls in coursed stone, gable roofs in slate, the tower, the low wall and its
       gate, chimneys), each face lit by its plane (the sun-side gable warm and bright, the fronts in cool shade, the
       roofs between), its foot darker, windows set back in their reveals, as the save's hall stage has it
       (sim/hallstage.js: the old seat in ruins with the founders' camp in its standing corner, the hall restored, the
       grounds, the seat of the guild);
     - shadows are cast for real: every solid and tree is laid into a shadow map seen from the sun, so the long dawn
       shadows fall across the courtyard, down the slope and onto the walls beside, soft at their edges; a contact
       shadow darkens every foot;
     - aerial perspective: five layers (sky; far ridges; the hills and their woods; the rise, the Quarter and the river;
       the near fields and the framing trees), each further one paler and bluer into the morning air, with a band of
       haze between them; nothing solid ever moves (the user, 3 Nov: "why does the ground shift"), only the clouds,
       mist, smoke, the water's shimmer, birds, flags and fire;
     - nothing is outlined against the sky: edges facing the sun catch its rim light instead; the river below mirrors
       what stands above it, rippling; windows and the gate lanterns throw soft pools of light.
   The guild's own banner (design and colours, view/bannerart.js toneAt, sim/heraldry.js) flies from the tower or the
   hall, or from the founders' pole while the hall is a ruin. View only: nothing here touches the simulation. */
import { Buf, Mask, hex, mix, rc, R, SHADOW, paint, rimLight, haze, bayer, skyBands, hash, vnoise, fbm, stream, dot, box, softLight, flame, Parts, cloudSprite, mistStrip, canvasOf } from './startkit.js';
import { toneAt, clothRamp } from './bannerart.js';
import { halo } from './startpix.js';

export const SW = 144, SH = 320;
/* the world a scene is built in (A's dawn; D's day on the road sets its own, view/startroad.js): the origin on the canvas
   and the scale, the sun's direction and colours, the sky's colour in the shade, the air's colours, the sky's share */
let OX = 70, OY = 192, ZS = 1.35;                           // the world's origin (the gate, on the ground) on the canvas, and its scale
export const P = (x, y, z) => [OX + ZS*(x - .42*y), OY - ZS*(z + .5*y)];      // oblique: depth recedes up and to the left, so the sun-side gables show
const unit = v => { const n = Math.hypot(...v); return v.map(q => q/n); };
let LS = unit([-.8, .15, .55]);                            // towards the low sun, left of the scene and a little beyond it (the long shadows come towards us)
let SUN = [255, 196, 140], SKYC = [104, 92, 156], AIR = [236, 178, 150], AIR_FAR = [212, 160, 170], AMB = .26;
export const DAWN_WORLD = {OX: 70, OY: 192, ZS: 1.35, LS: [-.8, .15, .55], SUN: [255, 196, 140], SKYC: [104, 92, 156], AIR: [236, 178, 150], AIR_FAR: [212, 160, 170], AMB: .26};
/* D, the Company on the road (iq-m5-103; the user, 3 Nov: "it looks kinda plain"): the same estate by day, a higher sun from the left */
export const DAY_WORLD = {OX: 70, OY: 192, ZS: 1.35, LS: [-.62, .26, .74], SUN: [255, 242, 216], SKYC: [104, 128, 186], AIR: [200, 216, 236], AIR_FAR: [180, 200, 230], AMB: .34, day: true};
let DAY = false;
export function setWorld(W){ ({OX, OY, ZS} = W); LS = unit(W.LS); ({SUN, SKYC, AIR, AIR_FAR, AMB} = W); DAY = !!W.day; }
export const world = () => ({OX, OY, ZS, LS, SUN, SKYC, AIR, AIR_FAR, AMB, day: DAY});
const lam = n => Math.max(0, n[0]*LS[0] + n[1]*LS[1] + n[2]*LS[2]);

/* ---- the land: height at a world point. A plateau for the Quarter, the slope to the river, fields beyond, hills behind */
const RIVER = x => -40 + 3*Math.sin(x*.045 + .6) + 2*Math.sin(x*.11);
const WATER = -21, RW = x => 8.5 + 1.5*Math.sin(x*.03 + 1);      // the river's half width (world units, which the camera halves)
function land(x, y){
  const inX = Math.max(0, -62 - x, x - 78), back = y - 90;      /* (iq-m5-315: the rise wider and deeper for the grown estate) */ let z;
  if (y >= -5) z = -inX*.32 + (back > 0 ? back*.07 + 7*fbm(x*.02, y*.02, 7, 2)*Math.min(1, back/30) : 0);      // the plateau, the hills rising behind
  else { const ry = RIVER(x), t = Math.max(0, Math.min(1, (-5 - y)/(-5 - ry - RW(x)))), s = t*t*(3 - 2*t);      // the slope down to the water
    z = s*(WATER + 1.5) - inX*.32*(1 - s);
    if (y < ry - RW(x) - 1) z = WATER + 1.2 + Math.min(7, (ry - RW(x) - 1 - y)*.07) + 3*fbm(x*.03, y*.03, 9, 2); }      // the fields beyond, rising gently towards us
  return z + 1.2*(vnoise(x*.09, y*.09, 3) - .5);
}
/* the road from the gate, down the slope, over the bridge and away towards the viewer */
const ROAD = [[0, -1], [-2, -10], [-9, -22], [-16, -33], [-19, -40], [-22, -50], [-34, -75], [-50, -110], [-58, -150], [-66, -200]];
function roadX(y){ for (let i = 0; i + 1 < ROAD.length; i++){ const [ax, ay] = ROAD[i], [bx, by] = ROAD[i + 1]; if (y <= ay && y >= by) return ax + (bx - ax)*(y - ay)/(by - ay); } return y > 0 ? 0 : -999; }
function roadDist(x, y){ let best = 1e9; for (let i = 0; i + 1 < ROAD.length; i++){ const [ax, ay] = ROAD[i], [bx, by] = ROAD[i + 1], dx = bx - ax, dy = by - ay, L = dx*dx + dy*dy;
  let t = ((x - ax)*dx + (y - ay)*dy)/L; t = Math.max(0, Math.min(1, t)); best = Math.min(best, Math.hypot(ax + t*dx - x, ay + t*dy - y)); } return best; }

/* ---- the Quarter as solids, by the hall's stage (iq-m5-315; the user, 17 Nov: "looks like a hut on a hill for each of its
   phases"). Not the save's own rooms but the guild's seat as it stands at its stage, an estate of many buildings on its rise:
     0 the old seat in ruins: a big broken estate (the roofless great hall with its one standing corner and the founders'
       fire, the shells of the barracks, forge, archive, stables, chapel and the gate's lodge, the tower a stump, the low
       wall with its gaps, all overgrown);
     1 the hall restored: the great hall whole and grand (its long slate roof, tall arched windows between buttresses, the
       porch, three chimneys), the barracks mended, the rest still in ruins;
     2 the grounds: the Quarter of several buildings on its lanes and the square (the forge smoking, the barracks, the
       archive, the stables), the tower crowned, the orchard, the training field and its pells, the well;
     3 the seat of the guild: a small guild town (houses, the chapel, the gatehouse and corner towers, the tower's spire
       and banners, the wall whole, the fountain on the square, every window lit).
   Units: an art pixel at the front of the scene over ZS. The estate's walls run x -56 to 70, y 0 (the front, the gate at
   x 0) to 82; its left side runs out of the frame, as a big place should */
export const EST = {x0: -56, x1: 70, y0: 0, y1: 82};
function quarterOf(stage){
  const S = [], ruinOf = (lo, hi, seed, more) => Object.assign({lo, hi, seed}, more || {});
  // a building: whole from stage `at`, before that a roofless shell of the height ruin gives (its windows dark holes)
  const bld = (o, at, ruin) => { const b = Object.assign({}, o);
    if (stage < at){ b.roof = null; b.chims = null; b.ruin = ruin; b.lit = false; b.forge = false; b.ivy = 0; b.backWin = b.win; } else { b.lit = true; b.ruin = null; }
    S.push(b); return b; };
  const arch = (us, v, w, h) => us.map(u => [u, v, w, h, 'arch']), rect = (us, v, w, h) => us.map(u => [u, v, w, h, 'rect']);
  // the great hall, facing the gate across the square
  bld({id: 'hall', x0: -14, x1: 30, y0: 46, y1: 64, h: 22, roof: {rise: 15}, chims: [{u: 3, w: 3, h: 6}, {u: 21, w: 3, h: 5}, {u: 39, w: 3, h: 6}],
    win: arch([2, 8, 14, 28, 34, 40], 6, 3, 11).concat(rect([3, 9, 15, 29, 35, 41], 19, 1, 1.5)), door: [19, 0, 6, 12], gableWin: true, ivy: stage >= 2 ? 9 : 0}, 1, ruinOf(.2, .5, 11, {corner: 'left-back'}));
  if (stage === 0) S.push({id: 'camp', camp: true, x: -9, y: 60});
  if (stage >= 1){ S.push({id: 'porch', x0: 3, x1: 13, y0: 42.5, y1: 46, h: 10, roof: {rise: 4}, door: [3, 0, 4, 8], lit: true});
    for (const u of [7, 13, 26.5, 33, 39]) S.push({id: 'butt', x0: -14 + u - .6, x1: -14 + u + .6, y0: 44.4, y1: 46, h: 15, low: true}); }
  // the tower at the hall's east end: a broken stump, then mended, crowned once the grounds are restored, a spire at the seat
  S.push({id: 'tower', x0: 31, x1: 42, y0: 50, y1: 61, h: [16, 24, 40, 46][stage], crown: stage >= 2, spire: stage >= 3, spireH: 16, ruin: stage <= 1 ? ruinOf(.7, 1, 23) : null,
    win: stage >= 2 ? [[4, 34, 2, 4, 'slit'], [4, 24, 2, 4, 'slit'], [4, 14, 2, 4, 'slit']] : [[4, 8, 2, 4, 'slit']], sideWin: stage >= 2 ? [[4, 30, 2, 4, 'slit'], [4, 18, 2, 4, 'slit']] : [], lit: stage >= 2});
  // the barracks front left, the gate's lodge by the lane, the forge front right, the archive, the stables, a house by the square, the chapel behind
  bld({id: 'west', x0: -46, x1: -20, y0: 10, y1: 22, h: 12, roof: {rise: 9}, chims: [{u: 4, w: 3, h: 5}, {u: 20, w: 3, h: 5}], win: rect([3, 7, 15, 19, 23], 4, 2, 4), door: [11, 0, 3, 7]}, 1, ruinOf(.12, .42, 31));
  bld({id: 'lodge', x0: -16, x1: -5, y0: 6, y1: 15, h: 9, roof: {rise: 7}, chims: [{u: 2, w: 2, h: 4}], win: rect([1.5, 8], 3, 2, 3), door: [5, 0, 2, 6]}, 3, ruinOf(.08, .3, 71));
  bld({id: 'east', x0: 34, x1: 50, y0: 8, y1: 20, h: 10, roof: {rise: 8}, chims: [{u: 12, w: 3, h: 7, smoke: true}], win: rect([2, 12], 3, 2, 3), door: [6, 0, 4, 7], forge: true}, 2, ruinOf(.1, .35, 41));
  bld({id: 'archive', x0: -36, x1: -18, y0: 32, y1: 44, h: 13, roof: {rise: 9}, chims: [{u: 14, w: 2, h: 4}], win: arch([3, 11, 14], 5, 2, 4), door: [7, 0, 3, 7], ivy: 7}, 2, ruinOf(.1, .3, 53, {corner: 'left-back'}));
  bld({id: 'stables', x0: 44, x1: 66, y0: 28, y1: 40, h: 9, roof: {rise: 8}, win: rect([18.5], 5, 2, 2), doors: [[2, 0, 4, 6], [8, 0, 4, 6], [14, 0, 4, 6]], stable: true}, 2, ruinOf(.1, .3, 57));
  bld({id: 'house', x0: 28, x1: 40, y0: 27, y1: 36, h: 10, roof: {rise: 7}, chims: [{u: 9, w: 2, h: 4}], win: rect([2, 8], 4, 2, 3), door: [5, 0, 2, 6]}, 3, ruinOf(.06, .25, 73));
  bld({id: 'chapel', x0: 46, x1: 62, y0: 62, y1: 74, h: 13, roof: {rise: 10}, win: arch([3, 8, 12], 4, 2, 6), door: [6, 0, 3, 8], gableWin: true}, 3, ruinOf(.1, .34, 61, {corner: 'left-back'}));
  // the low wall round the estate in short runs (so near and far order right), gaps while it lies in ruins; the gate's piers, then its gatehouse and corner towers
  const wh = stage === 0 ? 3 : stage >= 3 ? 5 : 4, gaps = stage === 0 ? [[-40, -31], [22, 30], [44, 50], [18, 27], [52, 60], [-20, -12]] : [];
  const runs = (a, b, gp) => { const out = []; let s = a; for (const [g0, g1] of gp.filter(q => q[1] > a && q[0] < b).sort((p, q) => p[0] - q[0])){ if (g0 > s) out.push([s, g0]); s = Math.max(s, g1); } if (s < b) out.push([s, b]);
    return out.flatMap(([p, q]) => { const r = []; for (let t = p; t < q; t += 12) r.push([t, Math.min(q, t + 12)]); return r; }); };
  const wr = (k, seed) => stage === 0 ? ruinOf(.45, 1, seed + k) : null, fg = gaps.slice(0, 3), sg = gaps.slice(3);
  const gw = stage >= 3 ? 15 : 6, cx = stage >= 3 ? 66 : EST.x1;
  for (const [a, b] of runs(EST.x0, -gw, fg)) S.push({id: 'wallF', x0: a, x1: b, y0: 0, y1: 2, h: wh, low: true, ruin: wr(a*3, 7)});
  for (const [a, b] of runs(gw, cx, fg)) S.push({id: 'wallF', x0: a, x1: b, y0: 0, y1: 2, h: wh, low: true, ruin: wr(a*3, 9)});
  for (const [a, b] of runs(stage >= 3 ? 6 : 2, stage >= 3 ? 78 : EST.y1, sg)) S.push({id: 'wallE', x0: EST.x1 - 2, x1: EST.x1, y0: a, y1: b, h: wh, low: true, ruin: wr(a*5, 67)});
  for (const [a, b] of runs(2, EST.y1, [])) S.push({id: 'wallW', x0: EST.x0, x1: EST.x0 + 2, y0: a, y1: b, h: wh, low: true, ruin: wr(a*5, 61)});
  for (const [a, b] of runs(EST.x0, stage >= 3 ? 66 : EST.x1, stage === 0 ? [[-8, 2], [30, 38]] : [])) S.push({id: 'wallB', x0: a, x1: b, y0: EST.y1 - 2, y1: EST.y1, h: wh, low: true, ruin: wr(a*3, 83)});
  if (stage >= 3){ const sl = [[3, 10, 2, 4, 'slit']];
    S.push({id: 'gateW', x0: -15, x1: -7, y0: -2, y1: 6, h: 19, crown: true, win: sl, lit: true}); S.push({id: 'gateE', x0: 7, x1: 15, y0: -2, y1: 6, h: 19, crown: true, win: sl, lit: true});
    S.push({id: 'gate', x0: -7, x1: 7, y0: -1, y1: 5, h: 13, crown: true, gateway: true, door: [3, 0, 8, 9], win: [[6, 10, 2, 2, 'slit']], lit: true});
    S.push({id: 'cornerF', x0: 64, x1: 72, y0: -2, y1: 6, h: 15, crown: true, win: sl, lit: true}); S.push({id: 'cornerB', x0: 64, x1: 72, y0: 76, y1: 84, h: 15, crown: true, win: sl, lit: true}); }
  else { S.push({id: 'pierW', x0: -8, x1: -5, y0: -1, y1: 2, h: stage === 0 ? 5 : 7, low: true, cap: stage > 0}); S.push({id: 'pierE', x0: 5, x1: 8, y0: -1, y1: 2, h: stage === 0 ? 4 : 7, low: true, cap: stage > 0}); }
  // the square's well, then its fountain; the training field's pells and butts
  if (stage === 2) S.push({id: 'well', x0: 6, x1: 9, y0: 34, y1: 37, h: 2.5, low: true});
  if (stage >= 3){ S.push({id: 'basin', x0: 3, x1: 11, y0: 32, y1: 40, h: 1.6, low: true}); S.push({id: 'jet', x0: 6.4, x1: 7.6, y0: 35.4, y1: 36.6, h: 6, low: true}); }
  if (stage >= 2){ for (const x of [12, 16, 20, 24]) S.push({id: 'pell', x0: x, x1: x + .8, y0: 8, y1: 8.8, h: 3.5, low: true}); S.push({id: 'butts', x0: 13, x1: 25, y0: 14, y1: 15, h: 3, low: true}); }
  // the old stone bridge where the road crosses the river (two arches, parapets)
  { const ry = RIVER(-20), w = RW(-20); S.push({id: 'bridge', bridge: true, x0: -24, x1: -16, y0: ry - w - 2, y1: ry + w + 2, z0: WATER - 1, h: 4.5}); }
  // trees: down the slope and round the walls; old ones in the grounds; wild ones in the ruins; the orchard's rows once the grounds are restored
  const T = [[-50, -28, 4.5], [-34, -22, 3], [34, -28, 3.8], [62, -24, 4.5], [-66, -12, 5], [82, -6, 5], [14, -18, 2.6], [78, 30, 5], [80, 62, 5.5], [-30, 92, 6], [40, 94, 5]];
  if (stage === 0) T.push([-26, 26, 3.4], [18, 38, 3], [56, 50, 4], [-4, 74, 3.5], [40, 14, 2.8]);
  else T.push([-28, 27, 3.2], [-6, 76, 4]);
  if (stage >= 2) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) T.push([49 + i*4.6 - j*1.4, 45 + j*5.2, 2.4, 'orch']);
  for (const [x, y, r, k] of T) S.push({id: 'tree', tree: true, x, y, r, k});
  return S;
}
/* the boxes and roofs of a solid, for the shadow map (x0, x1, y0, y1, z0, z1, roof rise) */
export function volumes(S){ const V = [];
  for (const b of S){ if (b.camp) continue; if (b.tree){ V.push({ell: true, x: b.x, y: b.y, z: b.r*1.7, r: b.r*1.15, rz: b.r}); V.push({x0: b.x - .6, x1: b.x + .6, y0: b.y - .6, y1: b.y + .6, z0: 0, z1: b.r*1.3}); continue; }
    const top = b.ruin ? b.h*(b.ruin.lo + b.ruin.hi)/2 : b.h; V.push({x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, z0: 0, z1: top});
    if (b.roof) V.push({x0: b.x0 - 1, x1: b.x1 + 1, y0: b.y0 - 1, y1: b.y1 + 1, z0: b.h, z1: b.h + b.roof.rise, rise: b.roof.rise, ym: (b.y0 + b.y1)/2, hd: (b.y1 - b.y0)/2 + 1});
    if (b.spire) V.push({x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, z0: b.h, z1: b.h + (b.spireH || 14), spire: true}); }
  return V; }
/* ---- the shadow map: everything seen from the sun, its nearest depth to the sun per cell */
export function shadowMap(V){
  const up = [0, 0, 1], e1 = norm(cross(LS, up)), e2 = cross(e1, LS), C = 1, M = new Map();
  const put = (x, y, z) => { const a = Math.round((x*e1[0] + y*e1[1] + z*e1[2])/C), b = Math.round((x*e2[0] + y*e2[1] + z*e2[2])/C), d = x*LS[0] + y*LS[1] + z*LS[2], k = a*4096 + b; const o = M.get(k); if (o === undefined || d > o) M.set(k, d); };
  for (const v of V){
    if (v.ell){ for (let x = v.x - v.r; x <= v.x + v.r; x += .5) for (let y = v.y - v.r; y <= v.y + v.r; y += .5) for (let z = v.z - v.rz; z <= v.z + v.rz; z += .5){ const q = ((x - v.x)/v.r)**2 + ((y - v.y)/v.r)**2 + ((z - v.z)/v.rz)**2; if (q <= 1) put(x, y, z); } continue; }
    for (let x = v.x0; x <= v.x1; x += .5) for (let y = v.y0; y <= v.y1; y += .5){ let zt = v.z1;
      if (v.rise) zt = v.z0 + v.rise*Math.max(0, 1 - Math.abs(y - v.ym)/v.hd);
      if (v.spire){ const cx = (v.x0 + v.x1)/2, cy = (v.y0 + v.y1)/2, hw = (v.x1 - v.x0)/2; zt = v.z0 + (v.z1 - v.z0)*Math.max(0, 1 - Math.max(Math.abs(x - cx), Math.abs(y - cy))/hw); }
      const edge = x - v.x0 < .5 || v.x1 - x < .5 || y - v.y0 < .5 || v.y1 - y < .5;      /* (iq-m5-315: inside a solid only its top: the nearest point to the sun on any ray is on its skin) */
      for (let z = edge ? v.z0 : Math.max(v.z0, zt - 1); z <= zt; z += .5) put(x, y, z); } }
  // how much of a point is in shadow (0 to 1), softened by looking at the cells around it
  return (x, y, z) => { const a = (x*e1[0] + y*e1[1] + z*e1[2])/C, b = (x*e2[0] + y*e2[1] + z*e2[2])/C, d = x*LS[0] + y*LS[1] + z*LS[2]; let s = 0, n = 0;
    for (const [da, db, w] of [[0, 0, 2], [-1, 0, 1], [1, 0, 1], [0, -1, 1], [0, 1, 1]]){ const o = M.get(Math.round(a + da)*4096 + Math.round(b + db)); n += w; if (o !== undefined && o > d + 1.1) s += w; }
    return s/n; }; }
const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const norm = v => { const n = Math.hypot(...v); return v.map(q => q/n); };

/* light at a point: the sky's share and the sun's by the plane, less what is shadowed. 0 (deep shade) to 1 */
export function lightAt(n, sh){ return AMB + (1 - AMB)*lam(n)*(1 - sh); }
/* a colour from a ramp by light, warm in the sun and cool in the shade (hue-shifted, never black) */
export function lit(ramp, l, nudge = 0){
  let i = l > .78 ? 0 : l > .56 ? 1 : l > .36 ? 2 : l > .24 ? 3 : 4; i = Math.max(0, Math.min(R[ramp].length - 1, i + nudge));
  const c = rc(ramp, i), q = v => Math.round(v/.06)*.06;      // (the sun's warmth and the sky's cool in steps, iq-m5-123)
  return l > .5 ? mix(c, SUN, q((l - .5)*.34)) : mix(c, SKYC, q((.5 - l)*.36)); }

/* ---- a face of a solid: origin O, along U for ul, up V for vl; shade(u, v, world) -> colour | null ---- */
export function face(B, ID, id, O, U, V, ul, vl, shade){
  const p0 = P(...O), pu = P(O[0] + U[0], O[1] + U[1], O[2] + U[2]), pv = P(O[0] + V[0], O[1] + V[1], O[2] + V[2]);
  const ax = pu[0] - p0[0], ay = pu[1] - p0[1], bx = pv[0] - p0[0], by = pv[1] - p0[1], det = ax*by - ay*bx; if (Math.abs(det) < 1e-6) return;
  const cs = [[0, 0], [ul, 0], [ul, vl], [0, vl]].map(([u, v]) => [p0[0] + ax*u + bx*v, p0[1] + ay*u + by*v]);
  const X0 = Math.max(0, Math.floor(Math.min(...cs.map(c => c[0])))), X1 = Math.min(B.w - 1, Math.ceil(Math.max(...cs.map(c => c[0])))), Y0 = Math.max(0, Math.floor(Math.min(...cs.map(c => c[1])))), Y1 = Math.min(B.h - 1, Math.ceil(Math.max(...cs.map(c => c[1]))));
  for (let sy = Y0; sy <= Y1; sy++) for (let sx = X0; sx <= X1; sx++){ const dx = sx + .5 - p0[0], dy = sy + .5 - p0[1], u = (dx*by - dy*bx)/det, v = (ax*dy - ay*dx)/det; if (u < 0 || v < 0 || u >= ul || v >= vl) continue;
    const w = [O[0] + U[0]*u + V[0]*v, O[1] + U[1]*u + V[1]*v, O[2] + U[2]*u + V[2]*v], c = shade(u, v, w); if (!c) continue; B.set(sx, sy, c); if (ID) ID[sy*B.w + sx] = id; } }
/* coursed stone: courses 3 high, stones 3 to 7 long, each its own tone by a step at most; the foot darker */
export function stone(u, v, l, seed, o = {}){
  const course = Math.floor(v/3), off = hash(course, seed, 5)*6, len = 3 + Math.floor(hash(course, seed, 6)*3), su = u + off, sid = Math.floor(su/len);
  let nudge = 0; if ((v % 3) > 2.2 || (su % len) < .9) nudge = 1; else { const hh = hash(sid, course, seed); if (hh < .16) nudge = -1; else if (hh > .86) nudge = 1; }
  if (o.q && (u < 1.6 || u > o.q - 1.6)) nudge = (course % 2 ? 0 : -1) + ((v % 3) > 2.2 ? 1 : 0);      /* quoins: the corners' long and short stones, paler (iq-m5-315) */
  if (v < 1.6) nudge += 1; if (o.worn && fbm(u*.3, v*.3, seed, 2) < .38) nudge += 1;
  let c = lit('stone', l, nudge); if (o.moss && v < 4 + 3*vnoise(u*.3, seed, 2)) c = mix(c, [96, 120, 72], .3);
  if (o.ivy && v < o.ivy*(.4 + .8*vnoise(u*.18, seed, 9)) && fbm(u*.35, v*.3, seed + 8, 2) > .44) c = lit('leaf', l, fbm(u*.9, v*.9, seed + 4, 2) > .55 ? 0 : 1);      /* ivy up the old walls */
  return c; }
/* slate in rows from the eave up: each row a step, each slate its own; moss along the eave on old roofs */
export function slate(u, v, vl, l, seed, o = {}){
  const row = Math.floor(v/2), su = u + (row % 2)*1.5, sid = Math.floor(su/3); let nudge = 0;
  if (v % 2 < .9) nudge = 1; else { const hh = hash(sid, row, seed + 3); if (hh < .12) nudge = -1; else if (hh > .9) nudge = 1; }
  if (v > vl - 1.1) nudge = -1;      // the ridge's capping catches the light
  let c = lit('slate', l, nudge); if (o.moss && v < 3 + 2*vnoise(u*.4, seed, 4)) c = mix(c, [110, 128, 80], .28); return c; }

/* a building: walls (whole or broken), windows set back, the door, the gable roof in slate, a chimney */
export function building(B, ID, b, SH, k){
  const {x0, x1, y0, y1, h} = b, wx = x1 - x0, dy = y1 - y0, seed = k*7 + 3;
  /* a ruin's broken top: by course, ragged stone by stone, with breaches down to the footings here and there (iq-m5-315) */
  const top = b.ruin ? (u, len, s) => { const q = b.ruin.lo + (b.ruin.hi - b.ruin.lo)*fbm(u*.16 + s, s*.7, b.ruin.seed + s, 2)*1.25, br = !b.low && hash(Math.floor(u/5), s, b.ruin.seed + 2) < .2 ? .25 : 1;
    return Math.max(1, Math.round(h*q*br/3)*3 + (hash(Math.floor(u/2), s, b.ruin.seed) < .35 ? -1 - Math.floor(hash(Math.floor(u/2), s, 7)*2) : 0)); } : null;
  // a ruin's standing corner (the hall's back left, where the founders camp) rises to the eaves
  const cornerTop = (u, len, s, base) => b.ruin && b.ruin.corner && s !== 1 ? Math.max(base, Math.round(h*(1 - Math.min(1, Math.max(0, u - 6)/6)))) : base;      // s: 0 the west wall from the back, 3 the back wall from the west, 1 the front
  const openAt = (list, u, v) => list && list.find(([wu, wv, ww, wh, kind]) => u >= wu && u < wu + ww && v >= wv && v < wv + wh + (kind === 'arch' ? .9 : 0) && !(kind === 'arch' && v >= wv + wh - .1 && Math.abs(u - wu - ww/2) > ww/2 - .6));
  const windowCol = (w, u, v, l) => { const [wu, wv, ww, wh, kind] = w, iu = u - wu, iv = v - wv;
    if (iu < 1) return mix(lit('stone', l*.5, 2), SKYC, .2);      // the reveal: the jamb's shadow on the sill side
    if (DAY && b.lit){ if (iv > wh - 1.2 && iu < 2) return mix(hex('#c8daf0'), SKYC, .2); const m = kind !== 'slit' && (Math.abs(iu - ww/2) < .55 || Math.abs(iv - wh*.55) < .5); return hex(m ? '#4a4048' : iv > wh*.55 ? '#5a6a8a' : '#3a4462'); }      // by day: glass catching the sky, the leading dark
    if (b.lit && !(k % 3 === 2 && wu > 8)){ const m = kind !== 'slit' && (Math.abs(iu - ww/2) < .55 || Math.abs(iv - wh*.55) < .5); return hex(m ? '#3a2a30' : iv > wh*.6 ? '#ffd27a' : '#f4a04a'); }
    return iv > wh - 1.5 ? hex('#4a4466') : hex('#262236'); };
  // the inside of a roofless hall first: the back wall's inner face and the east wall's, lit through the open roof
  if (b.ruin && !b.low){      /* (iq-m5-315: every ruined shell, not only the hall's) */
    face(B, ID, k, [x0, y1, 0], [1, 0, 0], [0, 0, 1], wx, h, (u, v, w) => { const t = cornerTop(u, wx, 3, top(u, wx, 3) + (b.ruin.corner ? 3 : 1)); if (v > t) return null; const l = Math.max(.34, lightAt([0, -1, 0], SH(...w)));
      if (v > t - 1) return lit('stone', lightAt([0, 0, 1], SH(...w)), -1); if (openAt(b.backWin, u, v)) return null;      /* an empty window: the land behind through it */ return stone(u, v, l, seed + 1, {worn: true, moss: true}); });
    face(B, ID, k, [x1, y0, 0], [0, 1, 0], [0, 0, 1], dy, h, (u, v, w) => { const t = top(u, dy, 4) + 1; if (v > t) return null; if (v > t - 1) return lit('stone', lightAt([0, 0, 1], SH(...w)), -1); return stone(u, v, Math.max(.3, lightAt([-1, 0, 0], SH(...w))), seed + 2, {worn: true, moss: true}); });
    // fallen stone on the floor inside and along the walls' feet
    const rr = stream(b.ruin.seed*7 + 3), n = Math.round(wx*dy/14);
    for (let i = 0; i < n; i++){ const ex = rr() < .5, rx = ex ? x0 + 1 + rr()*(wx - 2) : x0 + 1 + rr()*2.5, ry = ex ? y1 - 1 - rr()*3 : y0 + 1 + rr()*(dy - 2), [sx, sy] = P(rx, ry, 0), r = .6 + rr()*1.1;
      const l = lightAt([-.4, -.3, .85], SH(rx, ry, .5)), M = Mask.win(sx - r - 1, sy - r - 1, sx + r + 1, sy + 1).ell(sx, sy - r*.4, r + .3, r*.7); paint(B, M, (xx, yy, d, e) => lit('stone', e > 0 ? Math.min(1, l + .25) : xx < sx ? l : l*.7, 1)); }
    if (b.inside) b.inside(B); }
  // the west face (towards the sun) and the front
  face(B, ID, k, [x0, y1, 0], [0, -1, 0], [0, 0, 1], dy, h, (u, v, w) => {
    if (b.ruin){ const t = cornerTop(u, dy, 0, top(u, dy, 1)); if (v > t) return null; if (v > t - 1) return lit('stone', lightAt([0, 0, 1], SH(...w)), -1); }
    const sw = openAt(b.sideWin, dy - u, v); const l = lightAt([-1, 0, 0], SH(...w)); if (sw) return b.ruin && !b.crown && b.id !== 'tower' ? null : windowCol(sw, dy - u, v, l);
    return stone(u, v, l, seed, {worn: !!b.ruin || !b.lit, moss: !b.lit, q: b.low ? 0 : dy, ivy: b.ivy}); });
  // the gable end above the west wall
  if (b.roof) face(B, ID, k, [x0, y1, h], [0, -1, 0], [0, 0, 1], dy, b.roof.rise, (u, v, w) => { const t = b.roof.rise*(1 - Math.abs(u - dy/2)/(dy/2)); if (v > t + .2) return null;
    const gw = b.gableWin && Math.hypot(u - dy/2, v - b.roof.rise*.38) < 1.4; if (gw) return hex(b.lit && !DAY ? '#ffd27a' : '#2a2638');
    return stone(u, v + h, lightAt([-1, 0, 0], SH(...w)), seed); });
  face(B, ID, k, [x0, y0, 0], [1, 0, 0], [0, 0, 1], wx, h, (u, v, w) => {
    let t = h; if (b.ruin){ t = cornerTop(u, wx, 1, top(u, wx, 2)); if (v > t) return null; }
    const l = lightAt([0, -1, 0], SH(...w));
    if (b.ruin && v > t - 1) return lit('stone', lightAt([0, 0, 1], SH(...w)), -1);      // the broken top of the wall, its thickness catching the light
    for (const [du, dv, dw, dh] of b.doors || (b.door ? [b.door] : [])){ if (u >= du && u < du + dw && v < dh - (Math.abs(u - du - dw/2) > dw/2 - 1 ? 1 : 0)){ if (b.ruin) return hex('#2a2234');
      if (b.gateway) return v < 1.2 ? lit('dirt', l*.6, 2) : hex(v > dh - 3 ? '#1e1a2c' : '#2a2436');      /* the gate's passage, dark under its arch */
      if (b.forge) return hex(v < 3 ? '#ffb03a' : v < 5 ? '#c8602e' : '#4a2a24');
      const iu = u - du; if (b.stable && v > dh*.5 && v < dh*.5 + .8) return lit('wood', l, 3);      /* a stable door's upper leaf */
      return lit('wood', l, iu < 1 || iu > dw - 1 ? 2 : (Math.floor(iu) % 2) + 1); } }
    const wn = openAt(b.win, u, v); if (wn) return b.ruin && b.id !== 'tower' ? null : windowCol(wn, u, v, l);
    // a sill under each window catches the light; a lintel's shadow over it
    if (b.win) for (const [wu, wv, ww, wh2] of b.win){ if (u >= wu - .3 && u < wu + ww + .3 && v >= wv - 1 && v < wv) return lit('stone', Math.min(1, l + .25), -1); }
    return stone(u, v, l, seed, {worn: !!b.ruin || !b.lit, moss: !b.lit, q: b.low ? 0 : wx, ivy: b.ivy}); });
  // the tower's crown: merlons along its top, their gaps open to the sky
  if (b.crown){ for (let u = 0; u < wx; u += 3){ face(B, ID, k, [x0 + u, y0, h], [1, 0, 0], [0, 0, 1], Math.min(1.6, wx - u), 2.5, (uu, v, w) => stone(uu, v, lightAt([0, -1, 0], SH(...w)), seed)); }
    for (let u = 0; u < dy; u += 3) face(B, ID, k, [x0, y1 - u, h], [0, -1, 0], [0, 0, 1], Math.min(1.6, dy - u), 2.5, (uu, v, w) => stone(uu, v, lightAt([-1, 0, 0], SH(...w)), seed));
    if (!b.spire) face(B, ID, k, [x0, y0, h], [1, 0, 0], [0, 1, 0], wx, dy, (u, v, w) => lit('stone', lightAt([0, 0, 1], SH(w[0], w[1], w[2] + .5)), 1)); }
  // a low wall's coping, a pier's cap
  if (b.low && !b.ruin) face(B, ID, k, [x0, y0, h], [1, 0, 0], [0, 1, 0], wx, dy, (u, v, w) => lit('stone', lightAt([0, 0, 1], SH(w[0], w[1], w[2] + .5)), -1));
  // the spire: four faces to a point, the west and south ones seen
  if (b.spire){ const Hs = b.spireH || 14, A = [(x0 + x1)/2, (y0 + y1)/2, h + Hs];
    for (const [O, U, len, n] of [[[x0, y1, h], [0, -1, 0], dy, norm([-Hs, 0, dy/2])], [[x0, y0, h], [1, 0, 0], wx, norm([0, -Hs, wx/2])]]){
      const Vv = [(A[0] - O[0] - U[0]*len/2)/Hs, (A[1] - O[1] - U[1]*len/2)/Hs, 1];
      face(B, ID, k, O, U, Vv, len, Hs, (u, v, w) => { if (Math.abs(u - len/2) > (len/2)*(1 - v/Hs) + .2) return null; return slate(u, v, Hs, lightAt(n, SH(...w)), seed + 9); }); }
    b.spireTop = P(...A); }
  // the roof: a steep gable in slate, its ridge along the building; the front pitch is what the eye sees
  if (b.roof){ const r = b.roof.rise, o = 1, hd = dy/2 + o, len = Math.hypot(hd, r), n = norm([0, -r, hd]);
    face(B, ID, k, [x0 - o, y0 - o, h - .4], [1, 0, 0], [0, hd/len, r/len], wx + 2*o, len, (u, v, w) => slate(u, v, len, lightAt(n, SH(w[0], w[1], w[2] + .4)), seed, {moss: !b.lit}));
    // the verge: the roof's west edge in the sun
    face(B, ID, k, [x0 - o, y0 - o, h - .4], [0, hd/len, r/len], [0, 0, -1], len, 1, (u, v, w) => lit('slate', lightAt([-1, 0, 0], 0), -1)); }
  b.smokes = [];
  for (const ch of b.chims || (b.chim ? [b.chim] : [])){ const cu = x0 + ch.u, cw = ch.w, yc = (y0 + y1)/2 - 1, rz = b.roof ? h + b.roof.rise*(1 - 1/((y1 - y0)/2 + 1)) : h, zt = rz + ch.h;
    face(B, ID, k, [cu, yc + 2, 0], [0, -1, 0], [0, 0, 1], 2, zt, (u, v, w) => v < rz + u*.5 ? null : stone(u, v, lightAt([-1, 0, 0], SH(...w)), seed + 5));
    face(B, ID, k, [cu, yc, 0], [1, 0, 0], [0, 0, 1], cw, zt, (u, v, w) => v < rz ? null : stone(u, v, lightAt([0, -1, 0], SH(...w)), seed + 5));
    face(B, ID, k, [cu - .3, yc - .3, zt], [1, 0, 0], [0, 1, 0], cw + .6, 2.6, (u, v, w) => lit('stone', lightAt([0, 0, 1], 0), u < .8 ? -1 : 0));      /* its cap */
    b.smokes.push({at: P(cu + cw/2, yc + 1, zt + .5), k: ch.smoke ? 1.6 : 1}); }
}

/* the bridge: its sun-side face with two arches over the water, the deck in road earth, a parapet each side */
function bridgeOf(B, ID, b, SH, k){
  const {x0, x1, y0, y1, z0, h} = b, len = y1 - y0, wx = x1 - x0, mid = len/2;
  const arch = (u, v) => { for (const c of [mid*.5, mid*1.5]){ const r = len*.2; if (Math.hypot(u - c, Math.max(0, v - 1.2)*1.4) < r && v < 3.2) return true; } return false; };
  face(B, ID, k, [x0, y1, z0], [0, -1, 0], [0, 0, 1], len, h, (u, v, w) => arch(u, v) ? hex('#2a2440') : stone(u, v, lightAt([-1, 0, 0], SH(...w)), 91));
  face(B, ID, k, [x0, y0, z0], [1, 0, 0], [0, 0, 1], wx, h, (u, v, w) => stone(u, v, lightAt([0, -1, 0], SH(...w)), 92));
  face(B, ID, k, [x0 + .8, y0, z0 + h - 1], [1, 0, 0], [0, 1, 0], wx - 1.6, len, (u, v, w) => lit('dirt', lightAt([0, 0, 1], SH(w[0], w[1], w[2] + .4)), Math.abs(u - (wx - 1.6)/2) < 1 ? -1 : 0));
  for (const px of [x0, x1 - .8]) face(B, ID, k, [px, y1, z0 + h - 1], [0, -1, 0], [0, 0, 1], len, 1.4, (u, v, w) => lit('stone', lightAt([-1, 0, 0], SH(...w)), v > 1 ? -1 : 0));
}
/* the dawn sky: banded from the night still overhead to gold at the hills, the sun low on the left behind the far ridge */
function sky(B){
  { const K = ['#12122e', '#1a1a3c', '#26224a', '#3a2a58', '#5c3462', '#8a4466', '#b85c66', '#dc8064', '#f0a46c', '#f8c888', '#fadaa0'], C = [];      // the stops eased in between, so the dither steps stay small
    for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < 3; j++){ const c = mix(hex(K[i]), hex(K[i + 1]), j/3); C.push('#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')); } C.push(K[K.length - 1]); skyBands(B, 0, 128, C); }
  const r = stream(2); for (let i = 0; i < 46; i++){ const x = r()*SW, y = r()*58; B.set(x, y, hex('#e6eef8'), .15 + r()*.55*(1 - y/58)); }
  // the sun's light in the air: a wide soft glow, then the disc (emissive: added after the bands)
  const sx = 24, sy = 84; for (let y = 40; y < 136; y++) for (let x = 0; x < SW; x++){ const d = Math.hypot((x - sx)/1.6, y - sy); const v = Math.max(0, 1 - d/64); if (v > 0){ const q = Math.floor(v*v*10 + bayer(x, y))/10; B.add(x, y, [90, 60, 30], q); } }
  for (let y = sy - 9; y <= sy + 9; y++) for (let x = sx - 9; x <= sx + 9; x++){ const d = Math.hypot(x + .5 - sx, y + .5 - sy); if (d < 7.6) B.set(x, y, hex(d > 6.4 ? '#fff0c4' : '#fffbe8')); }
}
/* the day's sky (D): deep blue overhead to pale at the hills, the sun high on the left in its glow */
function daySky(B){
  { const K = ['#1c2c60', '#26407c', '#33548e', '#46689e', '#5e80b2', '#7a98c2', '#98b0d0', '#b8c8da', '#d2dce2'], C = [];
    for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < 3; j++){ const c = mix(hex(K[i]), hex(K[i + 1]), j/3); C.push('#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')); } C.push(K[K.length - 1]); skyBands(B, 0, 124, C); }
  const sx = 20, sy = 30; for (let y = 0; y < 110; y++) for (let x = 0; x < SW; x++){ const d = Math.hypot((x - sx)/1.3, y - sy), v = Math.max(0, 1 - d/58); if (v > 0) B.add(x, y, [60, 56, 40], Math.floor(v*v*10 + bayer(x, y))/10); }
  for (let y = sy - 8; y <= sy + 8; y++) for (let x = sx - 8; x <= sx + 8; x++){ const d = Math.hypot(x + .5 - sx, y + .5 - sy); if (d < 5.8) B.set(x, y, hex(d > 4.8 ? '#fff4d4' : '#fffdf2')); } }
/* a snowy range by day (D), as a pixel artist draws one: each peak two faces, the one towards the sun lit and the far one
   in shade, spurs and gullies running down from the crest in stripes of light and shade, snow from the crest down along
   the ridges with a ragged line, rock below in warm greys, everything paled into the air by its distance */
const MROCK = ['#c2b6aa', '#9e928c', '#7a727a', '#5c5a6c', '#44465c'];
function range(B, peaks, base, snowF, air, seed){
  for (let x = 0; x < SW; x++){
    let top = 1e9, k = 0; peaks.forEach(([px, py, sl], i) => { const t = py + Math.abs(x - px)*sl*(1 + .3*(fbm(x*.06, i, seed, 2) - .5)) + 2.4*(vnoise(x*.32, i, seed + 1) - .5); if (t < top){ top = t; k = i; } });
    top = Math.round(top); const [px, py] = peaks[k], side = x < px ? -1 : 1, H = base - py;
    for (let y = Math.max(0, top); y < base + 24; y++){
      const rel = y - py, a = (x - px)/Math.max(3, rel), u = a*1.5 + 1.1*fbm(x*.045, y*.035, seed + 2 + k, 3) + k*.37, f = u - Math.floor(u);
      let l = side < 0 ? (f < .13 ? .5 : f < .2 ? .64 : .84) : (f < .16 ? .66 : f < .22 ? .52 : .4);      // the sunward face lit, cut by gullies; the far face in shade, its spurs catching the light
      if (rel > 2 && Math.abs(x - px) < 1.2) l = side < 0 ? .7 : .48;
      if (y === top && side < 0) l = 1;
      const snowy = rel < H*snowF + 7*(fbm(x*.13, 3, seed + 4, 2) - .5) + 6*Math.sin(Math.PI*f)*(side < 0 ? 1 : .6);
      let c = snowy ? rc('snow', l > .9 ? 0 : l > .7 ? 1 : l > .5 ? 2 : l > .3 ? 3 : 4) : hex(MROCK[l > .9 ? 0 : l > .7 ? 1 : l > .5 ? 2 : l > .3 ? 3 : 4]);
      if (!snowy && hash(x, y, seed) < .06) c = mix(c, [60, 70, 60], .25);      // the odd scrub on the rock
      c = mix(c, AIR_FAR, air + Math.max(0, rel/H)*.18); B.set(x, y, c); } } }
/* a far ridge in the morning air: its crest lit towards the sun, everything else close to the sky behind it */
function ridge(B, base, amp, sc, seed, col, litc, air, a){
  for (let x = 0; x < SW; x++){ const top = Math.round(base - amp*fbm(x*sc, seed, 4) + 3*Math.sin(x*.03 + seed));
    for (let y = top; y < SH; y++){ let c = hex(col); const n = fbm(x*.08, y*.12, seed + 5, 2);
      if (y - top < 2 + (x < 60 ? 2 : 0)) c = mix(hex(litc), c, Math.min(1, x/150 + (y - top)*.25));      // the crest in the sun
      else if (n > .6) c = mix(c, hex(litc), .12); else if (n < .35) c = mix(c, SKYC, .14);      // folds and gullies, faint
      B.set(x, y, mix(c, air, a)); } } }

/* ---- the scene ---- */
/* built a step at a time (the start page runs a few milliseconds of it a frame, so the screen never stalls) */
export function* buildDawn(info, W = DAWN_WORLD){      // (D builds the same estate by day: view/startroad.js)
  setWorld(W);
  const stage = Math.max(0, Math.min(3, info.stage | 0)), design = info.design || {div: 'plain', em: 'quill'}, cols = info.cols || ['#1e2a5a', '#e8b04a'];
  const S = quarterOf(stage), V = volumes(S), SHM = shadowMap(V); yield;
  // terrain shadows too: the land's own relief (cheap: only the sun's slope, the solids are in the map)
  const SHt = (x, y, z) => SHM(x, y, z);
  const L = {};
  // 0 the sky
  { const B = new Buf(SW, SH); if (DAY) daySky(B); else sky(B); L.sky = B.canvas(); } yield;
  // 1 the far ridges, deep in the air
  { const B = new Buf(SW, SH);
    if (DAY){ range(B, [[12, 54, .78], [58, 44, .7], [104, 56, .82], [140, 48, .72]], 100, .42, .42, 3); range(B, [[-14, 74, .62], [34, 70, .58], [84, 76, .66], [130, 69, .6]], 106, .2, .24, 7); }
    else { ridge(B, 96, 20, .03, 4, '#7a5a84', '#e8a090', AIR_FAR, .42); ridge(B, 104, 13, .055, 9, '#5e4a74', '#d89088', AIR_FAR, .3); }
    // a band of haze over their feet
    for (let y = 92; y < 122; y++){ const a = Math.sin(Math.PI*(y - 92)/30)*.5; for (let x = 0; x < SW; x++) if (a*(.8 + .4*vnoise(x*.05, y*.2, 6)) > bayer(x, y)*.6) B.set(x, y, AIR, .28*a + .1); }
    L.far = B.canvas(); } yield;
  // 2..4 the land in three depths, each drawn whole down to the layer in front 
  const water = [];      // the river's pixels, for the reflection
  const terrain = (y0, y1, st) => { const B = new Buf(SW, SH), yb = new Float32Array(SW).fill(SH);
    for (let sx = 0; sx < SW; sx++){
      for (let y = y0; y <= y1; y += st){
        const x = (sx + .5 - OX)/ZS + .42*y; let z = land(x, y); const ry = RIVER(x), wet = Math.abs(y - ry) < RW(x) && z < WATER + 2.5;
        if (wet) z = WATER;
        const sy = OY - ZS*(z + .5*y); if (sy >= yb[sx]) continue; const top = Math.max(0, Math.floor(sy)), bot = Math.min(SH, Math.ceil(yb[sx])); yb[sx] = sy; if (top >= bot) continue;
        let c;
        if (wet){ c = DAY ? [96, 124, 166] : [70, 60, 96]; const bank = Math.round(OY - ZS*(WATER + .5*(ry + RW(x)))) - 1; for (let py = top; py < bot; py++) water.push([sx, py, bank]); }
        else { // the slope's normal from the field just beyond it; the sun's shadow only where something stands to cast it
          const e = .7, zx = land(x + e, y) - z, zy = land(x, y + e) - z, n = norm([-zx/e, -zy/e, 1]);
          const sh = x > -70 && x < 120 && y > -40 && y < 98 ? SHt(x, y, z + .3) : 0, rd = Math.abs(x - roadX(y)) < 6 ? roadDist(x, y) : 99;
          c = groundCol(x, y, z, n, sh, rd, stage, sx, top); }
        // aerial perspective: the further, the more of the morning air
        // (iq-m5-123: in steps of the air, not a smooth gradient, with an ordered dither only at each step's edge: pixel art, not a render)
        const far = Math.max(0, Math.min(1, (y + 40)/210)), fa = (far*far*(DAY ? .44 : .62) + .03)*6, fb = Math.floor(fa), ff = fa - fb, airC = y > 96 ? AIR_FAR : AIR;
        const cA = mix(c, airC, fb/6), cB = mix(c, airC, (fb + 1)/6);
        for (let py = top; py < bot; py++) B.set(sx, py, ff > .72 && bayer(sx, py) < (ff - .72)/.28 ? cB : cA); } }
    return B; };
  const hills = terrain(86, 136, 1); yield; const main = terrain(-74, 92, .5); yield; const near = terrain(-230, -60, .75); yield;
  // the slope below the wall: an old hedgerow along the contour, bushes, the odd stone (each with its shadow)
  { const hs = stream(91), hB = new Buf(SW, SH);
    for (let x = -100; x < 110; x += .6){ if (Math.abs(x + 4) < 7) continue; const y = -14 + 3*Math.sin(x*.06) + 2*fbm(x*.05, 3, 8, 2), z = land(x, y), [sx, sy] = P(x, y, z); if (fbm(x*.08, 1, 33, 2) < .38) continue;
      main.set(sx + 1, sy + 1, SHADOW, .3); hB.set(sx, sy, rc('leaf', 3)); hB.set(sx, sy - 1, rc('leaf', hash(x*5 | 0, 1, 2) < .5 ? 2 : 3)); if (hash(x*5 | 0, 2, 2) < .4) hB.set(sx, sy - 2, rc('leaf', 2)); }
    for (let i = 0; i < 26; i++){ const x = -90 + hs()*190, y = -6 - hs()*26, z = land(x, y); if (roadDist(x, y) < 4) continue; const [sx, sy] = P(x, y, z), r = 1 + hs()*1.4, rock = hs() < .25;
      for (let dx = -r; dx <= r + 1.5; dx += .5) main.set(sx + dx + 1, sy + .5, SHADOW, .22);
      const M = Mask.win(sx - r - 2, sy - r*1.6, sx + r + 2, sy + 1).ell(sx, sy - r*.6, r + .4, r*.8); paint(hB, M, (xx, yy, d, e) => rock ? rc('stone', e > 0 ? 1 : xx < sx ? 2 : 3) : rc('leaf', e > 0 ? 1 : xx < sx ? 2 : 3)); }
    rimLight(hB, DAY ? [255, 244, 216] : [255, 210, 150], .3, -1, 0); blend(main, hB); } yield;
  // the woods on the hills and along the river, hazed by their distance
  const woods = stream(71), wB = new Buf(SW, SH), wl = [];
  for (let i = 0; i < 90; i++){ const x = -110 + woods()*260, y = 96 + woods()*36, r = 1.8 + woods()*2.2, pn = woods() < .4; if (fbm(x*.03, y*.03, 21, 2) < .42) continue; wl.push([x, y, r, pn, i]); }
  wl.sort((p, q) => q[1] - p[1]); for (const [x, y, r, pn, i] of wl){ const [sx, sy] = P(x, y, land(x, y)); if (sx > -6 && sx < SW + 6) grove(wB, sx, sy, r, pn, i); }
  for (let y = 0; y < SH; y++){ const far = Math.max(0, Math.min(1, (OY - 34 - y)/50)); for (let x = 0; x < SW; x++) wB.tint(x, y, AIR_FAR, .14 + far*.4); }
  blend(hills, wB);
  // the hills' haze band, low over the woods
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++){ const hy = P(0, 92, 0)[1] - y; if (hy < -2 || hy > 22) continue; const a = Math.sin(Math.PI*(hy + 2)/24)*(.75 + .5*vnoise(x*.06, y*.2, 9)); if (a*.5 > bayer(x, y)*.5) hills.set(x, y, AIR, Math.min(.5, a*.36)); }
  yield;
  // the Quarter: far to near, each solid a face at a time
  const ID = new Int16Array(SW*SH).fill(-1), order = S.map((b, k) => ({b, k, d: b.tree ? b.y : b.camp ? b.y : (b.y0 + b.y1)/2 - (b.low ? .5 : 0)})).sort((p, q) => q.d - p.d || (p.b.x0 ?? p.b.x) - (q.b.x0 ?? q.b.x));
  const Q = new Buf(SW, SH);
  // contact shadows first, on the ground under every foot (the plateau is flat: a band along each base)
  for (const {b} of order){ if (b.tree || b.camp) continue; for (let x = b.x0 - .5; x <= b.x1 + 1.5; x += .5) for (const dd of [.5, 1.2]){ const [sx, sy] = P(x, b.y0 - dd, 0); main.set(sx, sy, SHADOW, dd < 1 ? .26 : .1); }
    for (let y = b.y0; y <= b.y1; y += .5) for (const dd of [.5, 1.3]){ const [sx, sy] = P(b.x0 - dd, y, 0); main.set(sx, sy, SHADOW, dd < 1 ? .2 : .08); } }
  const smoke = [], flags = [], lamps = [], fires = [];
  let built = 0;
  for (const {b, k} of order){
    if (++built % 6 === 0) yield;      /* (iq-m5-315: the grown estate built a few solids a step, so no frame stalls) */
    if (b.tree){ const z = land(b.x, b.y), [sx, sy] = P(b.x, b.y, z); for (let dx = -b.r*.7; dx <= b.r*.9; dx += .5) for (const dd of [0, 1]) main.set(sx + dx, sy + dd, SHADOW, dd ? .1 : .25); if (b.k === 'orch') smallTree(Q, sx, sy, b.r, false, k, true); else bigTree(Q, sx, sy, b.r, k); continue; }
    if (b.camp) continue;
    if (b.id === 'hall' && stage === 0){ const C = S.find(q => q.camp), [sx, sy] = P(C.x, C.y, 0);      // the founders' camp in the standing corner, drawn inside the walls
      b.inside = Bq => { const tent = new Mask(SW, SH).poly([[sx + 2, sy], [sx + 6, sy - 5], [sx + 10, sy]]); paint(Bq, tent, (x, y, d, e) => rc('linen', e > 0 ? 1 : x < sx + 6 ? 2 : 3)); for (let x = sx - 2; x < sx + 2; x++) Bq.set(x, sy, rc('wood', 3)); };
      fires.push([sx, sy]); smoke.push({at: [sx, sy - 2], k: 1.4}); flags.push({x: sx - 3, y: sy - 17, w: 7, h: 5, pole: 16}); }
    if (b.bridge){ bridgeOf(Q, ID, b, SHM, k); continue; }
    building(Q, ID, b, SHM, k);
    for (const s of b.smokes || []) smoke.push(s);
    if (b.lit && b.win && !DAY && !b.crown) for (const [wu, wv, ww, wh] of b.win) if (wh > 2) lamps.push(P(b.x0 + wu + ww/2, b.y0 - 2, 0));
    if (b.forge) fires.push(P(b.x0 + b.door[0] + 2, b.y0 - .5, 1));
    if (b.id === 'tower' && b.crown) flags.push({x: P(b.x0 + 5, b.y0 + 5, b.h + (b.spire ? 14 : 2))[0], y: P(b.x0 + 5, b.y0 + 5, b.h + (b.spire ? 14 : 2))[1] - 16, w: 15, h: 10, pole: 16, big: true});
    if (b.id === 'hall' && b.roof && stage !== 2){ const [fx, fy] = P(b.x0 - 1, (b.y0 + b.y1)/2, b.h + b.roof.rise); flags.push({x: fx, y: fy - 12, w: 11, h: 8, pole: 12}); }
    if (stage >= 3 && b.roof && (b.id === 'chapel' || b.id === 'west')){ const [fx, fy] = P(b.x0, (b.y0 + b.y1)/2, b.h + b.roof.rise); flags.push({x: fx, y: fy - 7, w: 5, h: 4, pole: 7}); }
    if (stage >= 3 && (b.id === 'gateW' || b.id === 'gateE' || b.id === 'cornerF' || b.id === 'cornerB')){ const [fx, fy] = P(b.x0 + 4, b.y0 + 4, b.h + 2); flags.push({x: fx, y: fy - 8, w: 6, h: 4, pole: 8}); }
  }
  if (stage >= 1 && !DAY) lamps.push(P(-6, -1.5, 6), P(6, -1.5, 6));
  // the sun's rim on every edge that faces it, and a second, fainter pixel on the bigger shapes: no outlines on the sky
  yield; rimLight(Q, DAY ? [255, 246, 222] : [255, 214, 160], DAY ? .3 : .38, -1, 0, .1); rimLight(Q, DAY ? [255, 248, 230] : [255, 226, 180], .22, 0, -1);
  // seams: where a nearer solid stands in front of another, the far one darkens a pixel beside it (one-sided)
  const rank = new Int16Array(S.length); order.forEach((o, i) => { rank[o.k] = i; });
  for (let y = 1; y < SH - 1; y++) for (let x = 1; x < SW - 1; x++){ const i = y*SW + x, a = ID[i]; if (a < 0) continue; const r = ID[i + 1]; if (r >= 0 && r !== a && rank[r] < rank[a]) Q.tint(x + 1, y, SHADOW, .35); }
  haze(Q, AIR, .07);
  // the main layer: the rise, then the Quarter on it
  blend(main, Q);
  L.hills = hills.canvas(); L.main = main.canvas();
  // the near fields' framing trees: big, dark against the light, crisp (no haze), at the edges of the frame
  const nT = new Buf(SW, SH); for (const [px, y, r] of [[18, -120, 11], [6, -96, 9], [132, -118, 12], [128, -92, 8], [140, -160, 13], [2, -150, 12]].sort((p, q) => q[1] - p[1])){      // placed by where they stand on the screen: the frame's edges
    const x = (px - OX)/ZS + .42*y, z = land(x, y), [sx, sy] = P(x, y, z); if (DAY) for (let dx = -r*.6; dx <= r*1.4; dx += .5) for (const dd of [0, 1]) near.set(sx + dx, sy + dd, SHADOW, dd ? .1 : .25); bigTree(nT, sx, sy, r, px + y, !DAY); }
  blend(near, nT); L.near = near.canvas();
  // the reflection's source: everything above the river, flattened once
  return fromParts(info, L, {water, flags, smoke, lamps, fires, day: DAY, coach: DAY ? coachPath() : null});
}
export const DAWN_LAYERS = ['sky', 'far', 'hills', 'main', 'near'];
/* ---- D's coach (iq-m5-103): the Company's coach coming out of the gate and down the road over the bridge, as small
   solids in the scene's own camera and sun, its shadow on the road. The road's points and the camera are kept as plain
   numbers (the start page caches them), so it is drawn the same whichever scene was built last */
function coachPath(){
  const o = P(0, 0, 0), ex = P(1, 0, 0), ey = P(0, 1, 0), ez = P(0, 0, 1), pts = [], ry = RIVER(-20), w = RW(-20);
  for (let y = -1.5; y >= -78; y -= .5){ const x = roadX(y), onBridge = x > -25 && x < -15 && y > ry - w - 2 && y < ry + w + 2; pts.push([x, y, onBridge ? WATER + 2.5 : land(x, y)]); }
  return {pts, cam: [o, [ex[0] - o[0], ex[1] - o[1]], [ey[0] - o[0], ey[1] - o[1]], [ez[0] - o[0], ez[1] - o[1]]], LS, AMB, SUN, SKYC}; }
export const COACH = {speed: 2.6, cycle: 34, fade: 1.6, size: 1.45};      // world units a second along the road; the loop's length in seconds (it goes out of sight behind the rise, then comes out of the gate again)
function drawCoach(g, C, pos, t, cols, alpha){
  const pts = C.pts, n = pts.length, step = .5, i0 = Math.min(n - 2, Math.floor(pos/step)), fr = pos/step - i0, at = k => pts[Math.max(0, Math.min(n - 1, k))];
  const p = [0, 1, 2].map(j => at(i0)[j] + (at(i0 + 1)[j] - at(i0)[j])*fr), a = at(i0 - 6), b = at(i0 + 6), fl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, f = [(b[0] - a[0])/fl, (b[1] - a[1])/fl], sd = [f[1], -f[0]];      // forward, and the side towards the viewer (west)
  const [o, ex, ey, ez] = C.cam, pr = (x, y, z) => [o[0] + ex[0]*x + ey[0]*y + ez[0]*z, o[1] + ex[1]*x + ey[1]*y + ez[1]*z];
  const r1 = [ex[0], ey[0], ez[0]], r2 = [ex[1], ey[1], ez[1]]; let V = [r1[1]*r2[2] - r1[2]*r2[1], r1[2]*r2[0] - r1[0]*r2[2], r1[0]*r2[1] - r1[1]*r2[0]]; if (V[2] < 0) V = V.map(q => -q);      // towards the viewer
  const L = C.LS, lightOf = nn => C.AMB + (1 - C.AMB)*Math.max(0, nn[0]*L[0] + nn[1]*L[1] + nn[2]*L[2]);
  const K = COACH.size, W = (fo, so, z) => [p[0] + (f[0]*fo + sd[0]*so)*K, p[1] + (f[1]*fo + sd[1]*so)*K, p[2] + z*K];      // a local point (forward, side, up) in the world
  g.globalAlpha = alpha;
  // a face: origin, along U (ul), along V (vl) in local units, shade(u, v, light) -> colour or null; pixels whose centres fall inside
  const quad = (O, U, Vv, ul, vl, nn, shade) => { if (nn[0]*V[0] + nn[1]*V[1] + nn[2]*V[2] <= 0) return;
    const w0 = W(...O), wu = W(O[0] + U[0], O[1] + U[1], O[2] + U[2]), wv = W(O[0] + Vv[0], O[1] + Vv[1], O[2] + Vv[2]), p0 = pr(...w0), pu = pr(...wu), pv = pr(...wv);
    const ax = pu[0] - p0[0], ay = pu[1] - p0[1], bx = pv[0] - p0[0], by = pv[1] - p0[1], det = ax*by - ay*bx; if (Math.abs(det) < 1e-6) return;
    const cs = [[0, 0], [ul, 0], [ul, vl], [0, vl]].map(([u, v]) => [p0[0] + ax*u + bx*v, p0[1] + ay*u + by*v]), l = lightOf(nn);
    for (let sy = Math.floor(Math.min(...cs.map(c => c[1]))); sy <= Math.ceil(Math.max(...cs.map(c => c[1]))); sy++) for (let sx = Math.floor(Math.min(...cs.map(c => c[0]))); sx <= Math.ceil(Math.max(...cs.map(c => c[0]))); sx++){
      const dx = sx + .5 - p0[0], dy = sy + .5 - p0[1], u = (dx*by - dy*bx)/det, v = (ax*dy - ay*dx)/det; if (u < 0 || v < 0 || u >= ul || v >= vl) continue;
      const c = shade(u, v, l); if (!c) continue; g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; g.fillRect(sx, sy, 1, 1); } };
  const nOf = (lf, ls, lz) => [f[0]*lf + sd[0]*ls, f[1]*lf + sd[1]*ls, lz];
  // a box from (f0, s0, z0) to (f1, s1, z1): its six faces, each drawn only if it faces the viewer
  const cuboid = (f0, f1, s0, s1, z0, z1, col) => {
    quad([f0, s0, z1], [1, 0, 0], [0, 1, 0], f1 - f0, s1 - s0, [0, 0, 1], (u, v, l) => col('top', u, v, l));
    quad([f0, s1, z0], [1, 0, 0], [0, 0, 1], f1 - f0, z1 - z0, nOf(0, 1, 0), (u, v, l) => col('side', u, v, l));
    quad([f0, s0, z0], [1, 0, 0], [0, 0, 1], f1 - f0, z1 - z0, nOf(0, -1, 0), (u, v, l) => col('side', u, v, l));
    quad([f1, s0, z0], [0, 1, 0], [0, 0, 1], s1 - s0, z1 - z0, nOf(1, 0, 0), (u, v, l) => col('front', u, v, l));
    quad([f0, s0, z0], [0, 1, 0], [0, 0, 1], s1 - s0, z1 - z0, nOf(-1, 0, 0), (u, v, l) => col('back', u, v, l)); };
  const tone = (ramp, l) => { const c = hex(ramp[l > .78 ? 0 : l > .45 ? 1 : 2]); return l > .5 ? mix(c, C.SUN, (l - .5)*.3) : mix(c, C.SKYC, (.5 - l)*.3); };
  const body = clothRamp(cols[0]), trim = clothRamp(cols[1]), HORSE = ['#b8865a', '#8a5a36', '#5a3820'], DARK = [52, 40, 32];
  // its shadow on the road: every box's corners laid along the sun to the ground
  const sh = (h) => [-L[0]/L[2]*h, -L[1]/L[2]*h];
  const shadowOf = (f0, f1, s0, s1, h) => { const P0 = []; for (const fo of [f0, f1]) for (const so of [s0, s1]) for (const z of [0, h]){ const w = W(fo, so, 0), d = sh(z*K); P0.push(pr(w[0] + d[0], w[1] + d[1], p[2])); }
    P0.sort((A, B) => A[0] - B[0] || A[1] - B[1]); const cr = (O, A, B) => (A[0] - O[0])*(B[1] - O[1]) - (A[1] - O[1])*(B[0] - O[0]), lo = [], hi = [];
    for (const q of P0){ while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of P0.slice().reverse()){ while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    const H = lo.slice(0, -1).concat(hi.slice(0, -1)); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of H){ x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    g.fillStyle = 'rgb(26,18,44)'; const a0 = g.globalAlpha; g.globalAlpha = a0*.32;
    for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++){ let inside = true; for (let k = 0; k < H.length; k++){ if (cr(H[k], H[(k + 1) % H.length], [x + .5, y + .5]) < 0){ inside = false; break; } } if (inside) g.fillRect(x, y, 1, 1); }
    g.globalAlpha = a0; };
  shadowOf(-4, 4, -2.2, 2.2, 7); shadowOf(5, 12.5, -1.8, 1.8, 5.5);
  // the wheels: a disc in the side's plane, its spokes turning with the ground covered
  const wheel = (fo, so, front) => { const r = 1.7, cz = 1.7, ang = pos/r;
    quad([fo - r, so, cz - r], [1, 0, 0], [0, 0, 1], 2*r, 2*r, nOf(0, so > 0 ? 1 : -1, 0), (u, v) => { const du = u - r, dv = v - r, d = Math.hypot(du, dv); if (d > r) return null;
      if (!front) return DARK; if (d > r - .55) return [92, 66, 44]; if (d < .5) return [150, 116, 70]; const an = Math.atan2(dv, du) - ang, sp = Math.abs(Math.sin(an*2)); return sp < .28 ? [120, 90, 58] : null; }); };
  const near = sd[0]*V[0] + sd[1]*V[1] > 0 ? 1 : -1;
  for (const fo of [-2.6, 2.6]) wheel(fo, -2.25*near, false);
  // the body: the guild's colours, a trim along its foot, a window and the door on the side, the roof and its luggage, lamps, the driver
  cuboid(-4, 4, -2.2, 2.2, 1.6, 7, (fc, u, v, l) => { if (fc === 'top') return tone(['#6a7084', '#4e5468', '#363a4c'], l);
    if (v < .7) return tone(trim, l); if (v > 4.9) return tone(trim, l*.9);
    if (fc === 'side' && v > 2.4 && v < 4.4 && ((u > 1.2 && u < 3.4) || (u > 4.6 && u < 6.8))) return v > 3.9 ? [216, 230, 244] : mix([110, 136, 172], C.SKYC, .2);
    if (fc === 'side' && Math.abs(u - 4) < .35) return tone(body, l*.7);
    if ((fc === 'front' || fc === 'back') && v > 2.6 && v < 4.4 && u > .9 && u < 3.5) return [96, 120, 156];
    return tone(body, l); });
  cuboid(-3, .6, -1.5, 1.5, 7, 8.2, (fc, u, v, l) => tone(['#c49a6a', '#8a643c', '#5a3e22'], l));
  cuboid(2.6, 3.8, -.7, .7, 7, 8.8, (fc, u, v, l) => tone(body, l*.8)); quad([2.6, -.5, 8.8], [1, 0, 0], [0, 1, 0], 1.2, 1, [0, 0, 1], () => [232, 196, 160]);      // the driver, cloaked, on the box
  for (const so of [-2.2, 2.2]){ const [lx, ly] = pr(...W(4.1, so, 6.4)); g.fillStyle = '#ffe28a'; g.fillRect(Math.round(lx), Math.round(ly), 1, 1); }
  for (const fo of [-2.6, 2.6]) wheel(fo, 2.25*near, true);
  // the horses ahead in their traces, legs going
  for (const so of [-1.35, 1.35]){ const ph = pos*2.3 + (so > 0 ? 1.6 : 0);
    for (const [lf, k] of [[5.6, 0], [10.4, 1]]){ const sw = Math.sin(ph + k*Math.PI)*.6; quad([lf + sw - .3, so*1.25, 0], [1, 0, 0], [0, 0, 1], .6, 3, nOf(0, so > 0 ? 1 : -1, 0), (u, v) => v < .6 ? [226, 214, 196] : [52, 34, 22]);
      quad([lf + sw - .3, so, 0], [0, 1, 0], [0, 0, 1], .5, 3, nOf(1, 0, 0), (u, v) => v < .6 ? [226, 214, 196] : [52, 34, 22]); }      // legs going, white socks
    cuboid(5, 11, so - .65, so + .65, 2.8, 5.4, (fc, u, v, l) => fc !== 'front' && Math.abs(u - 2.2) < .45 ? tone(['#e0b860', '#b08a3c', '#6e5424'], l) : tone(HORSE, l));      // its harness across the back
    cuboid(10.6, 12.6, so - .45, so + .45, 4.6, 6.8, (fc, u, v, l) => fc === 'front' && Math.abs(u - .45) < .25 && v > .5 ? [236, 226, 210] : tone(HORSE, l*.95));      // its head, a white blaze
    quad([11.2, so - .45, 6.8], [1, 0, 0], [0, 1, 0], 1.4, .9, [0, 0, 1], () => [52, 34, 22]); }      // its mane
  cuboid(4, 5.2, -1.9, 1.9, 2.6, 3.0, (fc, u, v, l) => tone(['#8a643c', '#6c4c2c', '#46301a'], l));      // the shafts' bar
  g.globalAlpha = 1; }

/* the scene from its baked layers and the places of its live bits (from a bake, or the start page's cache) */
export function makeDawn(info, cached){ if (cached) return fromParts(info, cached.L, cached.data); const G = buildDawn(info); let r; while (!(r = G.next()).done); return r.value; }
export function fromParts(info, L, data){
  const design = info.design || {div: 'plain', em: 'quill'}, cols = info.cols || ['#1e2a5a', '#e8b04a'], {water, flags, smoke, lamps, fires} = data;
  // the reflection's source: everything above the river, flattened once
  const flat = canvasOf(SW, SH), fg = flat.getContext('2d'); for (const k of ['sky', 'far', 'hills', 'main']) fg.drawImage(L[k], 0, 0);
  const src = fg.getImageData(0, 0, SW, SH).data;
  let wy0 = SH, wy1 = 0; for (const w of water){ wy0 = Math.min(wy0, w[1]); wy1 = Math.max(wy1, w[1] + 1); }
  const day = !!data.day, CC = day ? ['#ffffff', '#eef2f8', '#cfd8e6', '#a2b0c8'] : ['#fff0d8', '#f8c4a0', '#d08890', '#8a5c7c'], lt = day ? dayCloud : dawnCloud;
  const clouds = [{c: cloudSprite(40, 13, 5, CC, lt), x: 6, y: 36, v: .9}, {c: cloudSprite(30, 10, 8, CC, lt), x: 86, y: day ? 18 : 74, v: .6},
    {c: cloudSprite(46, 14, 13, CC, lt), x: 104, y: day ? 6 : 22, v: 1.1}, {c: cloudSprite(22, 8, 17, CC, lt), x: 44, y: day ? 66 : 80, v: .45}];
  const mist = mistStrip(260, 16, 41, day ? '#eef4fa' : '#f4d0c0', day ? 1.1 : 1.6), smokeP = new Parts(90);
  const WR = day ? [176, 202, 232] : [236, 168, 150];      // what the water gives back of the sky
  const ripple = water.length && wy1 > wy0 ? new ImageData(SW, wy1 - wy0) : null;
  return {
    id: day ? 'road' : 'dawn', title: 'forge', tag: day ? '#d8e2f0' : '#e8c8b8', band: [90, 214], parts: {L, data},
    layers: [{c: L.sky, live: 'sky'}, {c: L.far}, {c: L.hills}, {c: L.main, live: 'main'}, {c: L.near}],
    /* the live bits, drawn on the live canvas of their layer each frame */
    live(which, g, t, dt, still){
      if (which === 'sky'){
        for (const c of clouds){ const x = ((c.x + (still ? 0 : t*c.v)) % (SW + 60)) - 50; g.drawImage(c.c, Math.round(x), c.y); }
        if (!still){ const bt = (t % 16)/16; if (bt < .6) for (let k = 0; k < 5; k++){ const bx = -10 + bt*240 - k*5 - (k % 2)*2, by = 78 + Math.sin(bt*5 + k)*2 + Math.abs(k - 2)*2, wing = Math.sin(t*12 + k*1.3) > 0;
          dot(g, bx, by, '#3a2a40'); dot(g, bx - 1, by - (wing ? 1 : 0), '#3a2a40'); dot(g, bx + 1, by - (wing ? 1 : 0), '#3a2a40'); } }
        return; }
      // the river: what stands above it, mirrored about the far bank, darker and bluer, rippling
      if (ripple){ const d = ripple.data; d.fill(0);
        for (const [sx, sy, bank] of water){ const off = still ? 0 : Math.round(Math.sin(sy*1.7 + t*1.8 + sx*.05)*.9), my = bank - (sy - bank) - 1, mx = Math.max(0, Math.min(SW - 1, sx + off));
          if (my < 0) continue; const si = (my*SW + mx)*4, di = ((sy - wy0)*SW + sx)*4; let r = src[si], gg = src[si + 1], bb = src[si + 2];
          const band = (sy + (still ? 0 : Math.floor(t*2))) % 3 === 0 ? .86 : .94, f = .5 - Math.min(.25, (sy - bank)*.03);      // at a low angle the water gives back the dawn sky more than the bank
          r = (r*(1 - f) + WR[0]*f)*band*.86 + 6; gg = (gg*(1 - f) + WR[1]*f)*band*.84 + 8; bb = (bb*(1 - f) + WR[2]*f)*band*.9 + 22;
          if (sy === bank + 1) { r *= .7; gg *= .7; bb *= .75; }      // the bank's dark lip
          d[di] = r; d[di + 1] = gg; d[di + 2] = bb; d[di + 3] = 255; }
        g.putImageData(ripple, 0, wy0);
        for (let k = 0; k < 16; k++){ const w = water[Math.floor(hash(k, 1, 9)*water.length)]; if (!w) continue; const ph = Math.sin((still ? 1 : t)*3 + k*2.1); if (ph > .6){ dot(g, w[0], w[1], '#fff4d0', .8); if (ph > .88) dot(g, w[0] + 1, w[1], '#ffe8b0', .6); } } }
      // mist along the valley floor
      g.globalAlpha = day ? .35 : .5; const mx = (still ? 40 : t*1.6) % 260; g.drawImage(mist, -Math.round(mx), wy0 - 9); g.drawImage(mist, 260 - Math.round(mx), wy0 - 9); g.globalAlpha = 1;
      // D: the Company's coach out of the gate, down the road and over the bridge, behind the rise in front, then out again
      if (data.coach){ const C = data.coach, len = (C.pts.length - 1)*.5, tt = still ? 9 : t % COACH.cycle, pos = tt*COACH.speed;
        if (pos < len) drawCoach(g, C, pos, t, cols, Math.min(1, pos/(COACH.speed*COACH.fade))); }
      // light: windows, lanterns and fires make soft pools, the lanterns a warm flame
      for (const [x, y] of lamps) halo(g, x, y, 4, '255,170,90', .22);      // (a stepped halo, iq-m5-123)
      for (const [x, y] of fires){ halo(g, x, y - 1, 6, '255,140,60', .35 + (still ? 0 : .08*Math.sin(t*9 + x))); flame(g, x, y, 3, 4, still ? 2 : t, x | 0); }
      // smoke from the chimneys and the founders' fire, drifting east and lit on its sun side
      if (!still) for (const s of smoke) if (Math.random() < dt*3.5*s.k) smokeP.spawn({x: s.at[0] + .5, y: s.at[1], vx: .9 + Math.random()*.5, vy: -3 - Math.random(), life: 4 + Math.random()*2, r: .5});
      smokeP.step(still ? 0 : dt, q => { q.vx += dt*.55; q.r += dt*.5; });
      for (const q of smokeP.p){ const a = (1 - q.age/q.life)*.5, r = Math.round(q.r); g.globalAlpha = a; g.fillStyle = day ? '#9aa4b8' : '#8a7a9a'; g.fillRect(Math.round(q.x - r), Math.round(q.y - r), r*2 + 1, r*2 + 1); g.fillStyle = day ? '#f4f6fa' : '#f0c8b8'; g.fillRect(Math.round(q.x - r), Math.round(q.y - r), r + 1, r + 1); }
      g.globalAlpha = 1;
      // the guild's banners
      for (const f of flags) flag(g, f, design, cols, still ? 1.3 : t);
    }};
}
/* the dawn's clouds are lit from below and from the sun's side */
const dawnCloud = (x, y, w, h) => -(x/w - .3)*.7 + (y/h - .5)*1.3 - .2;
const dayCloud = (x, y, w, h) => -(x/w - .35)*.7 - (y/h - .35)*1.4;      // by day lit from above and the sun's side, grey only underneath
/* paint a buffer over another (alpha) */
export function blend(D, S){ const d = D.d, s = S.d; for (let i = 0; i < s.length; i += 4){ const a = s[i + 3]/255; if (!a) continue; if (a >= 1 || !d[i + 3]){ d[i] = s[i]; d[i + 1] = s[i + 1]; d[i + 2] = s[i + 2]; d[i + 3] = Math.max(d[i + 3], s[i + 3]); continue; }
  d[i] = d[i] + (s[i] - d[i])*a; d[i + 1] = d[i + 1] + (s[i + 1] - d[i + 1])*a; d[i + 2] = d[i + 2] + (s[i + 2] - d[i + 2])*a; } }
/* the ground's colour: grass by its slope against the sun, the road, the fields beyond the river, the lanes */
function groundCol(x, y, z, n, sh, rd, stage, sx, sy){
  const l = AMB + (1 - AMB)*Math.min(1, lam(n)*1.25)*(1 - sh);
  // the road: packed earth with a lighter crown and ruts
  const rw = 1.3 + Math.max(0, -y)*.012;
  if (rd < rw){ const crown = rd < rw*.4; return lit('dirt', l, crown ? -1 : (Math.floor(y*1.5) % 3 === 0 ? 1 : 0)); }
  // inside the wall: lanes from the gate to the hall and round, a cobbled square once the grounds are restored
  if (y > 1 && y < EST.y1 - 2 && x > EST.x0 + 2 && x < EST.x1 - 2){      /* (iq-m5-315) the gate lane to the hall, the cross lane, the square, the training field */
    const lane = Math.abs(x) < 2.6 && y < 44 || (y > 22 && y < 26.5 && x > -48 && x < 66) || (x > 40 && x < 43.5 && y > 20 && y < 64) || (x > -26 && x < -22.5 && y > 22 && y < 46),
      sq = x > -10 && x < 26 && y > 26 && y < 44, field = x > 8 && x < 28 && y > 3 && y < 17;
    if (stage >= 2 && field) return mix(lit('dirt', l, Math.floor(x*1.3 + y*.4) % 4 === 0 ? 0 : -1), [226, 206, 160], .2);
    if ((lane || (sq && stage >= 2)) && stage >= 1) return stage >= 2 ? lit('stone', l*.92, ((Math.floor(x/2) + Math.floor(y/1.5)) % 2) ? 1 : 0) : lit('dirt', l, 1);
    if (stage === 0 && (fbm(x*.2, y*.2, 12, 2) > .58 || (lane && fbm(x*.4, y*.4, 3, 2) > .45))) return lit('dirt', l*.95, 1); }
  // beyond the river: fields in strips, with hedges along their edges
  if (y < RIVER(x) - RW(x) - 3 || (DAY && y > 96)){ const fx = x*.8 + y*.35, fy = y*.9 - x*.25, cell = Math.floor(fx/26) + Math.floor(fy/18)*7, kind = hash(cell, 3, 77);
    const ex = ((fx % 26) + 26) % 26, ey = ((fy % 18) + 18) % 18; if (ex < 1.2 || ey < 1.1) return mix(lit('leaf', l*.8, 2), [40, 50, 40], .2);
    if (kind < .35){ const stripe = Math.floor((fx + fy*.4)/1.6) % 2; return mix(lit('dirt', l, stripe && hash(Math.floor(fx), Math.floor(fy), 4) < .6 ? 0 : 1), lit('grass', l, 1), .25); }
    if (kind < .62){ const stripe = Math.floor((fx*.3 + fy)/1.5) % 3 === 0; return mix(lit('grass', l, stripe ? 1 : 0), [214, 190, 110], .3); } }
  const g = fbm(x*.11, y*.11, 5, 3); let nudge = g > .64 ? -1 : g < .34 ? 1 : 0; if (hash(Math.floor(x*2), Math.floor(y*2), 8) < .05) nudge += 1;
  let c = lit('grass', l, nudge); if (stage === 0 && y > 1 && y < EST.y1 && x > EST.x0 && x < EST.x1 && fbm(x*.15, y*.15, 14, 2) > .5) c = mix(c, [150, 130, 90], .25);      // the old estate overgrown
  return c; }
/* a tree as the World Builder grows them: a tapering trunk, boughs, clumps round a core, lit from the sun's side */
export function bigTree(B, x, by, r, seed, dark){
  const T = Mask.win(x - r*1.2, by - r*1.6, x + r*1.2, by + 1); T.seg(x, by, x - .3, by - r*1.1, Math.max(.6, r*.11)); T.seg(x - .3, by - r*.8, x - r*.45, by - r*1.35, Math.max(.4, r*.07)); T.seg(x - .2, by - r*.9, x + r*.5, by - r*1.4, Math.max(.4, r*.07));
  paint(B, T, (xx) => rc('wood', xx < x ? 2 : 4));
  const cy = by - r*(r < 5 ? 1.3 : 1.65), C = Mask.win(x - r*2, cy - r*1.6, x + r*2, cy + r*1.4), rs = stream(seed*13 + 5);
  C.ell(x, cy, r, r*.82); for (let i = 0; i < 7; i++){ const a = rs()*6.28, d = r*(.45 + rs()*.4); C.ell(x + Math.cos(a)*d, cy + Math.sin(a)*d*.75, r*(.38 + rs()*.2), r*(.32 + rs()*.18)); }
  for (let i = 0; i < 4; i++) C.ell(x + (rs() - .5)*r*1.4, cy + r*.5 + rs()*r*.2, r*.3, r*.22, 0);      // light through the crown's foot
  paint(B, C, (xx, yy, d, e) => { const l = -(xx - x)/r*.75 - (yy - cy)/r*.55 + (fbm(xx*.45, yy*.45, seed, 2) - .5)*1.1; let i = l > .65 ? 0 : l > .1 ? 1 : l > -.45 ? 2 : 3; if (dark) i = Math.min(4, i + 1); if (e > 0 && !dark) i = Math.max(0, i - 1);
    return dark ? mix(rc('leaf', i), [40, 30, 60], .35) : DAY ? mix(rc('leaf', i), SUN, .06) : mix(rc('leaf', i), [210, 140, 110], .18); });
  if (dark) rimLight(B, [255, 190, 130], .5, -1, 0); }
/* distant woods: a grove of crowns or a stand of firs, no trunks showing (at this distance a trunk is a lollipop's stick) */
export function grove(B, x, by, r, pine, seed){
  const rs = stream(seed*31 + 7), n = 2 + Math.floor(rs()*4), pts = []; for (let i = 0; i < n; i++) pts.push([x + (rs() - .5)*r*3, by + (rs() - .5)*r*.9, r*(.7 + rs()*.5)]); pts.sort((p, q) => p[1] - q[1]);
  for (const [px, py, rr] of pts){ if (pine){ const M = Mask.win(px - rr, py - rr*2.5, px + rr, py + 1); M.poly([[px, py - rr*2.4], [px + rr*.8, py], [px - rr*.8, py]]); paint(B, M, (xx, yy, d, e) => rc('pine', e > 0 ? 1 : xx < px ? 2 : 3)); continue; }
    const C = Mask.win(px - rr - 1, py - rr*1.5, px + rr + 1, py + 1).ell(px, py - rr*.6, rr, rr*.75); paint(B, C, (xx, yy, d, e) => { const l = -(xx - px)/rr*.8 - (yy - py + rr*.6)/rr*.6 + (vnoise(xx*.8, yy*.8, seed) - .5)*.8; return rc('leaf', l > .45 ? 1 : l > -.2 ? 2 : 3); }); } }
export function smallTree(B, x, by, r, pine, seed, orchard){
  if (pine){ const M = Mask.win(x - r*1.5, by - r*3.4, x + r*1.5, by + 1); for (let k = 0; k < 3; k++){ const top = by - r*3.2 + k*r*.8, w = r*(.7 + k*.33); M.poly([[x, top], [x + w, top + r*1.2], [x - w, top + r*1.2]]); } M.rect(x - .5, by - r*.6, 1, r*.6);
    paint(B, M, (xx, yy, d, e) => rc('pine', e > 0 ? 0 : xx < x ? 1 : 3)); return; }
  B.set(x, by, rc('wood', 3)); B.set(x, by - 1, rc('wood', 3)); const C = Mask.win(x - r - 1, by - 2*r - 2, x + r + 1, by).ell(x, by - r - 1, r, r*.85);
  paint(B, C, (xx, yy, d, e) => { const l = -(xx - x)/r*.8 - (yy - (by - r - 1))/r*.5 + (vnoise(xx*.7, yy*.7, seed) - .5); let i = l > .5 ? 0 : l > -.1 ? 1 : l > -.6 ? 2 : 3; if (orchard && hash(xx, yy, seed) < .12) return hex(hash(xx, yy, 2) < .5 ? '#f4e0e8' : '#e8b8c8'); return rc('leaf', i); });
  if (orchard) rimLight(B, [255, 200, 150], .45, -1, 0); }
/* a banner on its pole in the guild's colours and design, its fly stirring; lit where the cloth turns to the sun */
export function flag(g, f, design, cols, t){
  const px = Math.round(f.x), py = Math.round(f.y); box(g, px, py - 1, 1, f.pole + 1, rc('wood', 2)); dot(g, px, py - 2, rc('gold', 0));
  const ramps = cols.map(clothRamp), W = f.w, H = f.h;
  for (let i = 0; i < W; i++){ const ph = i*.55 - t*(f.big ? 4.5 : 6), amp = (f.big ? 1.3 : .8)*Math.min(1, i/3), off = Math.round(Math.sin(ph)*amp + i/W*.8), sl = Math.cos(ph);
    for (let j = 0; j < H; j++){ const tone = toneAt(design, i, j, W, H); let k = sl > .35 ? 0 : sl < -.35 ? 2 : 1; if (j === H - 1) k = 2; if (i === 0) k = 0;
      let c = hex(ramps[tone][k]); if (j === 0) c = mix(c, [255, 220, 170], .3);
      g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; g.fillRect(px + 1 + i, py + j + off, 1, 1); } } }
