/* The start page's D, the Realm Vista (iq-m5-088; the user, 3 Nov: B, C and D "fully up to A's standard"): the Company
   on the road by day, built in A's world (view/startdawn.js) under a higher morning sun:
     - far: a snowy range, its every slope lit by the sun as a surface (ridged rock, gullies in shade, snow where it is
       high and gentle), paled and blued by the distance, a band of haze at its feet;
     - middle: green hills as a heightfield drawn near to far, a walled hill town of solid stone buildings with slate
       roofs and towers (A's building), woods, the river coming down the valley;
     - near: the meadow and the road at the valley's floor, the river widening and mirroring the sky and its banks, a
       stone bridge, trees with their cast shadows (one shadow map from the sun for all of it), contact shadows;
     - live: the Company's coach in the guild's colours with its horses on the road, its shadow under it, wheels turning;
       clouds, birds, the river's glints, snow blown off the peaks.
   Five layers drifting apart for parallax. Built a step a frame and cached like A. View only. */
import { Buf, Mask, hex, mix, rc, SHADOW, paint, rimLight, haze, bayer, skyBands, hash, vnoise, fbm, stream, dot, box, softLight, Parts, cloudSprite, canvasOf } from './startkit.js';
import { setWorld, P, lit, lightAt, shadowMap, volumes, building, blend, bigTree, grove, SW, SH } from './startdawn.js';
import { clothRamp } from './bannerart.js';

const ROAD_WORLD = {OX: 72, OY: 196, ZS: 1.1, LS: [-.62, .12, .78], SUN: [255, 244, 222], SKYC: [120, 140, 196], AIR: [200, 214, 234], AIR_FAR: [184, 202, 230], AMB: .34};
const LSN = (() => { const v = ROAD_WORLD.LS, n = Math.hypot(...v); return v.map(q => q/n); })();
const RIV = x => -24 + 6*Math.sin(x*.035 + 1) - x*.12, RW = 9, WAT = -14;
const ROADY = x => -46 + 6*Math.sin(x*.04) + 3*Math.sin(x*.09 + 1);
function land(x, y){
  const base = (y > 30 ? (y - 30)*.06 : 0) + 16*fbm(x*.022, y*.03, 31, 3) - 4;      // rolling hills, a rise every so often
  const ry = RIV(x), dr = Math.abs(y - ry), bank = Math.min(1, Math.max(0, (dr - RW)/14)), valley = WAT + 1.5 + bank*bank*(3 - 2*bank)*10;
  return Math.min(base + 8 + 6*fbm(x*.05, y*.05, 33, 2), valley + (y > ry ? (y - ry)*.09 : 0)) + 1.4*(vnoise(x*.1, y*.1, 34) - .5);
}
export function* buildRoad(info){
  setWorld(ROAD_WORLD);
  const cols = info.cols || ['#1e2a5a', '#e8b04a'], L = {};
  // the sky: deep overhead to pale at the hills, the sun high on the left in its glow
  { const B = new Buf(SW, SH), K = ['#1a2a5c', '#26407a', '#345690', '#4a6ea6', '#6688ba', '#86a4c8', '#a8bed4', '#c8d4dc', '#dcdcd4'], C = [];
    for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < 3; j++){ const c = mix(hex(K[i]), hex(K[i + 1]), j/3); C.push('#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')); } C.push(K[K.length - 1]);
    skyBands(B, 0, 140, C); for (let y = 140; y < SH; y++) for (let x = 0; x < SW; x++) B.set(x, y, hex(K[K.length - 1]));
    const sx = 26, sy = 58; for (let y = 0; y < 140; y++) for (let x = 0; x < SW; x++){ const d = Math.hypot(x - sx, y - sy), v = Math.max(0, 1 - d/56); if (v > 0) B.add(x, y, [70, 62, 40], Math.floor(v*v*10 + bayer(x, y))/10); }
    for (let y = sy - 7; y <= sy + 7; y++) for (let x = sx - 7; x <= sx + 7; x++){ const d = Math.hypot(x + .5 - sx, y + .5 - sy); if (d < 5.6) B.set(x, y, hex(d > 4.6 ? '#fff6d8' : '#fffdf2')); }
    L.sky = B.canvas(); } yield;
  // far: the snowy range as a lit surface
  { const B = new Buf(SW, SH), top = x => 96 - 34*Math.max(fbm(x*.022, 3, 41, 4), .5*fbm(x*.05, 5, 43, 3)) - 8*Math.sin(x*.05 + 1);
    const hgt = (x, d) => -d*.9 + 26*Math.abs(fbm(x*.045, d*.06, 44, 4) - .5) + 10*fbm(x*.1, d*.1, 45, 3);      // ridged rock, gullies between the spurs
    for (let x = 0; x < SW; x++){ const t = Math.round(top(x));
      for (let y = t; y < 150; y++){ const d = y - t, e = .7, h0 = hgt(x, d), hx = (hgt(x + e, d) - h0)/e, hd = (hgt(x, d + e) - h0)/e, n = [-hx*.55, .35 - hd*.4, 1], m = Math.hypot(...n);
        const nn = n.map(q => q/m), l = Math.max(0, nn[0]*LSN[0] + nn[1]*LSN[1] + nn[2]*LSN[2]), alt = 1 - d/60, snow = alt > .45 + .2*fbm(x*.08, d*.08, 46, 2) && nn[2] > .55;
        let c = snow ? rc('snow', l > .85 ? 0 : l > .65 ? 1 : l > .45 ? 2 : 3) : rc('rock', l > .8 ? 0 : l > .6 ? 1 : l > .4 ? 2 : 3);
        if (!snow && l > .7) c = mix(c, [210, 200, 180], .2);
        c = mix(c, ROAD_WORLD.AIR_FAR, .38 + Math.max(0, d - 30)/120); B.set(x, y, c); } }
    for (let y = 104; y < 150; y++){ const a = Math.sin(Math.PI*(y - 104)/46)*.5; for (let x = 0; x < SW; x++) if (a*(.8 + .4*vnoise(x*.05, y*.2, 47)) > bayer(x, y)*.6) B.set(x, y, ROAD_WORLD.AIR, .3*a + .12); }
    L.far = B.canvas(); } yield;
  // the town on its hill, the trees: solids for the shadow map
  const S = [], T = [];
  const tx = 30, ty = 70;      // the town's square on the hill
  for (const [dx, dy, w, d, h, r, tower] of [[-14, 6, 10, 8, 10, 7], [-2, 10, 12, 9, 12, 8], [12, 6, 9, 8, 9, 6], [-8, -4, 9, 7, 9, 6], [6, -6, 10, 7, 10, 7], [0, 22, 7, 7, 26, 0, true], [-20, 18, 6, 6, 18, 0, true], [18, 18, 6, 6, 16, 0, true]])
    S.push({id: 'town', x0: tx + dx, x1: tx + dx + w, y0: ty + dy, y1: ty + dy + d, h, roof: r ? {rise: r} : null, crown: !!tower, win: [[2, 3, 1.5, 3, 'rect'], [w - 4, 3, 1.5, 3, 'rect']], lit: false, z0: 0});
  S.push({id: 'wall', x0: tx - 26, x1: tx + 28, y0: ty - 12, y1: ty - 10, h: 5, low: true}); S.push({id: 'wallW', x0: tx - 26, x1: tx - 24, y0: ty - 10, y1: ty + 30, h: 5, low: true});
  const tr = stream(57); for (let i = 0; i < 26; i++){ const x = -60 + tr()*170, y = -110 + tr()*90; if (Math.abs(y - ROADY(x)) < 5 || Math.abs(y - RIV(x)) < RW + 3) continue; T.push({id: 'tree', tree: true, x, y, r: 3 + tr()*4}); }
  const zt = land(tx, ty);
  const V = volumes(S.map(b => b.tree ? b : Object.assign({}, b, {h: b.h}))).map(v => v.ell ? v : Object.assign({}, v, {z0: v.z0 + zt, z1: v.z1 + zt})).concat(volumes(T).map(v => v.ell ? Object.assign({}, v, {z: v.z + land(v.x, v.y)}) : Object.assign({}, v, {z0: v.z0 + land((v.x0 + v.x1)/2, (v.y0 + v.y1)/2), z1: v.z1 + land((v.x0 + v.x1)/2, (v.y0 + v.y1)/2)})));
  const SHM = shadowMap(V); yield;
  // the land in two depths, each whole down to the one in front
  const water = [];
  const terrain = (y0, y1, st) => { const B = new Buf(SW, SH), yb = new Float32Array(SW).fill(SH);
    for (let sx = 0; sx < SW; sx++){
      for (let y = y0; y <= y1; y += st){
        const x = (sx + .5 - 72)/1.1 + .42*y; let z = land(x, y); const ry = RIV(x), wet = Math.abs(y - ry) < RW && z < WAT + 3; if (wet) z = WAT;
        const sy = 196 - 1.1*(z + .5*y); if (sy >= yb[sx]) continue; const top = Math.max(0, Math.floor(sy)), bot = Math.min(SH, Math.ceil(yb[sx])); yb[sx] = sy; if (top >= bot) continue;
        let c;
        if (wet){ c = [120, 150, 190]; const bank = Math.round(196 - 1.1*(WAT + .5*(ry + RW))) - 1; for (let py = top; py < bot; py++) water.push([sx, py, bank]); }
        else { const e = .7, zx = land(x + e, y) - z, zy = land(x, y + e) - z, n = [-zx/e, -zy/e, 1], m = Math.hypot(...n), nn = n.map(q => q/m);
          const sh = SHM(x, y, z + .3), l = .26 + .74*Math.min(1, Math.max(0, nn[0]*LSN[0] + nn[1]*LSN[1] + nn[2]*LSN[2])**1.6*1.25)*(1 - sh);
          const rd = Math.abs(y - ROADY(x)); if (rd < 2.6 && y < 0) c = lit('dirt', l, rd < 1 ? -1 : 0);
          else { const g = fbm(x*.1, y*.1, 35, 3), fld = y > 0 && y < 60 && fbm(x*.02, y*.02, 36, 2) > .55; c = lit('grass', l, g > .64 ? -1 : g < .34 ? 1 : 0); if (fld) c = mix(c, [210, 190, 110], .3); } }
        const far = Math.max(0, Math.min(1, (y + 60)/170)); c = mix(c, ROAD_WORLD.AIR, far*far*.42 + .02);
        for (let py = top; py < bot; py++) B.set(sx, py, c); } }
    return B; };
  const mid = terrain(30, 106, .5); yield; const near = terrain(-240, 40, .5); yield;
  // the town and the woods on the middle layer, the near trees on the near one
  { const Q = new Buf(SW, SH), ID = new Int16Array(SW*SH).fill(-1), order = S.map((b, k) => ({b, k})).sort((p, q) => (q.b.y0 + q.b.y1) - (p.b.y0 + p.b.y1));
    const SHz = (x, y, z) => SHM(x, y, z);
    for (const {b} of order){ for (let x = b.x0 - .5; x <= b.x1 + 1.5; x += .5){ const [sx, sy] = P(x, b.y0 - .6, zt); mid.set(sx, sy, SHADOW, .25); } }
    for (const {b, k} of order){ const bb = Object.assign({}, b, {y0: b.y0, y1: b.y1}); const B2 = new Buf(SW, SH); building(B2, ID, bb, (x, y, z) => SHz(x, y, z + zt), k);
      // the buildings stand on the hill: lift them by its height
      const dy = Math.round(1.1*zt); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++){ const i = (y*SW + x)*4; if (!B2.d[i + 3]) continue; const yy = y - dy; if (yy < 0) continue; Q.set(x, yy, [B2.d[i], B2.d[i + 1], B2.d[i + 2]]); } }
    rimLight(Q, [255, 246, 220], .3, -1, 0); haze(Q, ROAD_WORLD.AIR, .28); blend(mid, Q);
    const wB = new Buf(SW, SH), ws = stream(61); for (let i = 0; i < 70; i++){ const x = -80 + ws()*200, y = 36 + ws()*70; if (Math.abs(x - tx) < 30 && Math.abs(y - ty) < 30) continue; const [sx, sy] = P(x, y, land(x, y)); grove(wB, sx, sy, 2 + ws()*2, ws() < .6, i); }
    haze(wB, ROAD_WORLD.AIR, .3); blend(mid, wB); }
  yield;
  { const nT = new Buf(SW, SH); for (const t of T.sort((a, b) => b.y - a.y)){ const z = land(t.x, t.y), [sx, sy] = P(t.x, t.y, z); for (let dx = -t.r*.6; dx <= t.r*.9; dx += .5) near.set(sx + dx, sy + .5, SHADOW, .25); bigTree(nT, sx, sy, t.r, Math.round(t.x*7 + t.y)); }
    // a stone bridge where the road crosses the river
    let bx = 0; for (let x = -100; x < 140; x += .5) if (Math.abs(ROADY(x) - RIV(x)) < 1){ bx = x; break; }
    const by = ROADY(bx); for (let x = bx - 5; x <= bx + 5; x += .5) for (let k = 0; k < 4; k++){ const [sx, sy] = P(x, by - 3, WAT + 3 - k*.6); nT.set(sx, sy, rc('stone', k === 0 ? 0 : 2)); }
    for (let x = bx - 5; x <= bx + 5; x += .5){ const [sx, sy] = P(x, by + 3, WAT + 3.6); nT.set(sx, sy, rc('stone', 1)); }
    blend(near, nT); }
  L.mid = mid.canvas(); L.near = near.canvas();
  // the road's points along the screen (for the coach) and the town's chimneys
  const road = []; for (let x = -120; x <= 160; x += 1){ const y = ROADY(x), z = land(x, y); road.push(P(x, y, z)); }
  return roadFrom(info, L, {water, road, smoke: [P(tx - 9, ty + 10, zt + 20), P(tx + 4, ty + 14, zt + 22)]});
}
export const ROAD_LAYERS = ['sky', 'far', 'mid', 'near'];
export function roadFrom(info, L, data){
  const cols = info.cols || ['#1e2a5a', '#e8b04a'], body = clothRamp(cols[0]), trim = clothRamp(cols[1]), {water, road} = data;
  const flat = canvasOf(SW, SH), fg = flat.getContext('2d'); for (const k of ['sky', 'far', 'mid', 'near']) fg.drawImage(L[k], 0, 0); const src = fg.getImageData(0, 0, SW, SH).data;
  let wy0 = SH, wy1 = 0; for (const w of water){ wy0 = Math.min(wy0, w[1]); wy1 = Math.max(wy1, w[1] + 1); } const ripple = water.length && wy1 > wy0 ? new ImageData(SW, wy1 - wy0) : null;
  const cc = ['#ffffff', '#eef2f8', '#cfd8e6', '#a6b4cc'], clouds = [{c: cloudSprite(44, 15, 3, cc), x: 10, y: 30, v: 1.2}, {c: cloudSprite(30, 11, 9, cc), x: 90, y: 76, v: .8}, {c: cloudSprite(50, 16, 15, cc), x: 150, y: 14, v: 1.6}];
  const drift = new Parts(60), smoke = new Parts(40);
  // the coach as a small solid: its body lit on the sun's side, the guild's colours, its roof and lamps; horses ahead
  const coach = (g, x, y, t) => { const leg = Math.floor(t*8) % 2;
    for (let k = 0; k < 4; k++) box(g, x - 2 + k, y + 1, 26 - k*2, 1, [26, 30, 40], .28 - k*.05);      // its shadow on the road
    for (const hx of [x + 14, x + 20]){ box(g, hx, y - 6, 5, 3, '#7a5638'); box(g, hx, y - 6, 5, 1, '#9a7450'); box(g, hx + 4, y - 8, 2, 3, '#6a4a30'); dot(g, hx + 5, y - 8, '#3a2a1e');
      dot(g, hx + (leg ? 0 : 1), y - 3, '#3a2a1e'); dot(g, hx + (leg ? 0 : 1), y - 2, '#3a2a1e'); dot(g, hx + (leg ? 4 : 3), y - 3, '#3a2a1e'); dot(g, hx + (leg ? 4 : 3), y - 2, '#3a2a1e'); }
    box(g, x + 12, y - 5, 3, 1, '#3a2a1e');
    box(g, x, y - 12, 13, 1, body[0]); box(g, x, y - 11, 13, 7, body[1]); box(g, x, y - 11, 2, 7, body[0]); box(g, x + 10, y - 11, 3, 7, body[2]); box(g, x, y - 5, 13, 1, trim[1]);
    box(g, x + 3, y - 10, 3, 3, '#a8c4e0'); box(g, x + 3, y - 10, 3, 1, '#e6f0f8'); box(g, x + 7, y - 10, 2, 3, '#7a94b0'); box(g, x + 1, y - 13, 11, 1, '#5a4030'); dot(g, x + 12, y - 9, '#ffe27a');
    for (const wx of [x + 2, x + 10]){ g.fillStyle = '#3a2a1e'; g.fillRect(wx - 1, y - 4, 3, 1); g.fillRect(wx - 1, y, 3, 1); g.fillRect(wx - 2, y - 3, 1, 3); g.fillRect(wx + 2, y - 3, 1, 3);
      const s = Math.floor(t*10) % 2; dot(g, wx, y - 2, '#c8a070'); dot(g, wx + (s ? 1 : -1), y - 2 + (s ? -1 : 1), '#8a6a4a'); } };
  return {id: 'road', title: 'steel', tag: '#d8e2f0', band: [96, 236], parts: {L, data},
    layers: [{c: L.sky, par: 0, live: 'sky'}, {c: L.far, par: .12, live: 'far'}, {c: L.mid, par: .35, live: 'mid'}, {c: L.near, par: .8, live: 'near'}],
    live(which, g, t, dt, still){
      if (which === 'sky'){ for (const c of clouds){ const x = ((c.x + (still ? 0 : t*c.v)) % (SW + 60)) - 50; g.drawImage(c.c, Math.round(x), c.y); }
        if (!still){ const bt = (t % 18)/18; if (bt < .7) for (let i = 0; i < 4; i++){ const bx = 140 - bt*190 - i*4, by = 100 + i%2*2 + Math.sin(bt*6 + i)*2, up = Math.sin(t*11 + i) > 0; dot(g, bx, by, '#2a3048'); dot(g, bx - 1, by - (up ? 1 : 0), '#2a3048'); dot(g, bx + 1, by - (up ? 1 : 0), '#2a3048'); } } return; }
      if (which === 'far'){ if (!still && Math.random() < dt*20) drift.spawn({x: Math.random()*SW, y: 50 + Math.random()*30, vx: 6 + Math.random()*6, vy: -1 + Math.random()*1.5, life: 1.5 + Math.random()*2});
        drift.step(still ? 0 : dt); for (const q of drift.p) dot(g, q.x, q.y, '#ffffff', (1 - q.age/q.life)*.5); return; }
      if (which === 'mid'){ if (!still) for (const [sx, sy] of data.smoke) if (Math.random() < dt*2) smoke.spawn({x: sx, y: sy, vx: 1.5, vy: -3, life: 3, r: .5});
        smoke.step(still ? 0 : dt, q => { q.r += dt*.4; }); for (const q of smoke.p){ g.globalAlpha = (1 - q.age/q.life)*.4; g.fillStyle = '#e6eef8'; g.fillRect(Math.round(q.x), Math.round(q.y), 1 + Math.round(q.r), 1 + Math.round(q.r)); } g.globalAlpha = 1; return; }
      if (ripple){ const d = ripple.data; d.fill(0);
        for (const [sx, sy, bank] of water){ const off = still ? 0 : Math.round(Math.sin(sy*1.6 + t*1.7 + sx*.05)*.9), my = bank - (sy - bank) - 1, mx = Math.max(0, Math.min(SW - 1, sx + off)); if (my < 0) continue;
          const si = (my*SW + mx)*4, di = ((sy - wy0)*SW + sx)*4, f = .45, band = (sy + (still ? 0 : Math.floor(t*2))) % 3 === 0 ? .88 : .95;
          d[di] = (src[si]*(1 - f) + 170*f)*band*.85; d[di + 1] = (src[si + 1]*(1 - f) + 196*f)*band*.88; d[di + 2] = (src[si + 2]*(1 - f) + 226*f)*band*.92; d[di + 3] = 255; }
        g.putImageData(ripple, 0, wy0);
        for (let k = 0; k < 14; k++){ const w = water[Math.floor(hash(k, 1, 9)*water.length)]; if (w && Math.sin((still ? 1 : t)*3 + k*2.1) > .6) dot(g, w[0], w[1], '#ffffff', .8); } }
      const i = Math.floor(((still ? 90 : t*6) % (road.length - 30))), [cx, cy] = road[i]; coach(g, Math.round(cx), Math.round(cy), still ? 0 : t);
    }};
}
