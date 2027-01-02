/* Twice the art: the dun zone's new 3D pieces (their data in src/world/more/dun.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut.
   Every piece here stands against a dungeon room's back wall (view/dundress.js lays them, the wall at y = 0, the room
   at +y), one cell deep, one to four cells along the wall: what has fallen, what grew, what was built and left.
   Heights in px: a hero 25 px = 175 cm, so 1 px = 7 cm. */
export function dunModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, obox, R5, hh, K} = P;
  Object.assign(MAT, {
    dx_bone: {r: R5('#f6eed8', '#e4d8b8', '#c8b894', '#a08e6e', '#70624a'), tex: 'rough'}, dx_wax: {r: R5('#fffaf0', '#f6ecd0', '#e4d4ae', '#c4b08a', '#948260')},
    dx_web: {r: R5('#ffffff', '#f0f2f6', '#dadee6', '#b8bec8', '#8e94a2')}, dx_blood: {r: R5('#c25050', '#a23838', '#822828', '#5e1a1a', '#3c1010')},
    dx_crys: {r: R5('#eefaff', '#b4e8ff', '#78ccf4', '#4c9cd4', '#2e66a4')}, dx_crysv: {r: R5('#f6e8ff', '#dab8fa', '#b088e2', '#8060bc', '#523a8c')},
    dx_cglow: {r: R5('#ffffff', '#e6f8ff', '#b8eaff', '#88d4f8', '#5cb4e8'), glow: 1}, dx_vglow: {r: R5('#ffffff', '#f4e6ff', '#dcc0ff', '#bc98f4', '#9870d8'), glow: 1},
    dx_capred: {r: R5('#f8a890', '#e27860', '#be5240', '#8e382e', '#5e221c')}, dx_cappurp: {r: R5('#dcb6f2', '#b48edb', '#8e68bc', '#684a94', '#442e68')},
    dx_stem: {r: R5('#fbf2e0', '#ecdec2', '#d4c2a0', '#ac9a7a', '#7c6c54')}, dx_glowcap: {r: R5('#eafff4', '#b8ffdc', '#78f0bc', '#46c894', '#22906c'), glow: 1},
    dx_muck: {r: R5('#8e8c5e', '#726f48', '#585636', '#404028', '#2a2c1a'), tex: 'soil'}, dx_pool: {r: R5('#a4d0c0', '#72aca0', '#4e8a84', '#386a66', '#244a48'), tex: 'water'},
    dx_ice: {r: R5('#fafeff', '#def4fc', '#b8def4', '#8abce0', '#5e90c0')}, dx_void: {r: R5('#2c2832', '#201c26', '#17131c', '#0f0b13', '#08060a')},
    dx_rag: {r: R5('#cabb98', '#ae9c7a', '#8e7c5e', '#6e5e46', '#4c4030'), tex: 'weave'}, dx_slime: {r: R5('#c8e890', '#a2cc6a', '#7eaa4c', '#5c8436', '#3c5c24')},
    dx_amber: {r: R5('#fff0b0', '#f8c860', '#e09a30', '#b06c1c', '#704010'), glow: 1}});
  const UNDER = box(-4, -4, -120, 9, 9, 0, 'stone');      // what lies under the floor, cut from a heap's dome
  const r = (sd, k, i) => hh(sd | 0, k, i);
  const dome = (cx, cy, rx, ry, h, m, o) => ell(cx, cy, 0, rx, ry, h, m, Object.assign({cut: [UNDER]}, o || {}));
  // a block turned by yaw (round z) and tipped by tilt (round its own long axis): rubble, a fallen drum, a slab
  const blk = (x, y, z, sx, sy, sz, yaw, tilt, m, o) => { const ca = Math.cos(yaw), sa = Math.sin(yaw), cb = Math.cos(tilt), sb = Math.sin(tilt);
    return obox([x, y, z], [ca, sa, 0], [-sa*cb, ca*cb, sb], [sa*sb, -ca*sb, cb], sx*K/2, sy*K/2, sz/2, m, o); };
  // a ragged heap over [x0, x1] x [y0, y1], highest at (hx, hy): domes of earth or grit, then blocks and stones tumbled on it
  const heap = (s, sd, x0, x1, y0, y1, H, hx, hy, base, mats, nb) => {
    const W = x1 - x0, D = y1 - y0;
    for (let k = 0; k < 7; k++){ const u = r(sd, k, 1), v = r(sd, k, 2), cx = x0 + W*(.12 + .76*u), cy = y0 + D*(.15 + .7*v), d = Math.hypot((cx - hx)/W, (cy - hy)/D), h = H*Math.max(.25, 1 - d*1.3)*(.7 + .3*r(sd, k, 3));
      const rx = Math.min(cx - x0, x1 - cx, W*.34) + .02, ry = Math.min(cy - y0, y1 - cy, D*.4) + .02; s.push(dome(cx, cy, rx, ry, h, base, {noLine: k > 2})); }
    for (let k = 0; k < (nb == null ? 10 : nb); k++){ const u = r(sd, k, 4), v = r(sd, k, 5), cx = x0 + W*(.1 + .8*u), cy = y0 + D*(.12 + .76*v), d = Math.hypot((cx - hx)/W, (cy - hy)/D), z = H*Math.max(0, .85 - d*1.4)*(.5 + .5*r(sd, k, 6)), sz = .08 + .14*r(sd, k, 7);
      s.push(blk(cx, cy, z + sz*6, sz*1.4, sz, sz*16, r(sd, k, 8)*3, (r(sd, k, 9) - .5)*1.2, mats[k % mats.length])); } };
  // stones scattered at a heap's skirt, so no edge is a line
  const scatter = (s, sd, x0, x1, y0, y1, n, mats, sz) => { for (let k = 0; k < n; k++){ const x = x0 + (x1 - x0)*r(sd, k, 21), y = y0 + (y1 - y0)*r(sd, k, 22), z = (sz || 1)*(.6 + r(sd, k, 23)*.8);
    if (k % 3) s.push(sph(x, y, z*.6, z, mats[k % mats.length], {noLine: true})); else s.push(blk(x, y, z*.8, z*.07, z*.06, z*1.6, r(sd, k, 24)*3, r(sd, k, 25) - .5, mats[k % mats.length], {noLine: true})); } };
  const skull = (s, x, y, z, k, m) => { k = k || 1; m = m || 'dx_bone'; s.push(sph(x, y, z, 1.7*k, m), box(x - .05*k, y + .03*k, z - 1.9*k, x + .05*k, y + .08*k, z - .9*k, m, {noLine: true}), sph(x - .035*k, y + .07*k, z + .2*k, .45*k, 'dx_void', {noLine: true}), sph(x + .035*k, y + .07*k, z + .2*k, .45*k, 'dx_void', {noLine: true})); };
  const bone = (s, p, q, rr) => { rr = rr || .55; s.push(rod(p, q, rr, 'dx_bone', {noLine: true}), sph(...p, rr*1.6, 'dx_bone', {noLine: true}), sph(...q, rr*1.6, 'dx_bone', {noLine: true})); };
  const bones = (s, sd, x0, x1, y0, y1, n, z0) => { for (let k = 0; k < n; k++){ const x = x0 + (x1 - x0)*r(sd, k, 31), y = y0 + (y1 - y0)*r(sd, k, 32), a = r(sd, k, 33)*6.3, L = .1 + r(sd, k, 34)*.12, z = (z0 || 0) + .8 + r(sd, k, 35)*1.2;
    bone(s, [x - Math.cos(a)*L/2, y - Math.sin(a)*L/2, z], [x + Math.cos(a)*L/2, y + Math.sin(a)*L/2, z + (r(sd, k, 36) - .5)*1.5]); } };
  const candle = (s, x, y, z, h) => { h = h || 2.4; s.push(cyl(x, y, .035, z, z + h, 'dx_wax', {noLine: true}), ell(x, y, z + h + 1, .025, .025, 1.1, 'fire', {noShadow: true, noLine: true})); };
  const icicle = (s, x, y, zt, L, rr, m) => s.push(cone(x, y, .004, rr, zt - L, zt, m || 'dx_ice', {noLine: rr < .05}));
  const spike = (s, x, y, z0, L, rr, m) => s.push(cone(x, y, rr, .004, z0, z0 + L, m || 'dx_ice', {noLine: rr < .05}));
  const chain = (s, p, q, n, m) => { for (let k = 0; k <= n; k++){ const t = k/n, sag = Math.sin(t*Math.PI)*(q[3] || 0); s.push(sph(p[0] + (q[0] - p[0])*t, p[1] + (q[1] - p[1])*t, p[2] + (q[2] - p[2])*t - sag, .75, m || 'iron', {noLine: true})); } };
  const flame = (s, x, y, z, rx, h) => s.push(ell(x, y, z + h*.5, rx, rx*.9, h*.6, 'fire', {noShadow: true, noLine: true}), ell(x, y, z + h*.95, rx*.45, rx*.4, h*.35, 'ember', {noShadow: true, noLine: true}));
  // a rock face's ragged outcrop against the wall: lumps stacked, each its own
  const crag = (s, sd, x0, x1, H, m, m2) => { const n = Math.max(3, Math.round((x1 - x0)*4));
    for (let k = 0; k < n; k++){ const cx = x0 + (x1 - x0)*(k + .5)/n + (r(sd, k, 41) - .5)*.08, h = H*(.55 + .45*r(sd, k, 42)), rx = (x1 - x0)/n*.8 + .04;
      s.push(ell(cx, .14 + r(sd, k, 43)*.08, h*.5, rx, .14 + r(sd, k, 44)*.06, h*.55, k % 2 ? m : (m2 || m), {cut: [UNDER]}));
      s.push(sph(cx + (r(sd, k, 45) - .5)*.1, .2 + r(sd, k, 46)*.1, h*(.85 + r(sd, k, 47)*.15), 2 + r(sd, k, 48)*2, m2 || m, {noLine: true})); } };
  // a rock lip out from the wall at height z: lumps of rock at their own heights and depths, snow lumped on some, never one bar
  const lip = (s, sd, x0, x1, z, m, m2, snow) => { const n = Math.max(4, Math.round((x1 - x0)*5));
    for (let k = 0; k < n; k++){ const cx = x0 + (x1 - x0)*(k + .5)/n + (r(sd, k, 61) - .5)*.07, dz = (r(sd, k, 62) - .5)*2.4, rx = (x1 - x0)/n*.75 + .05;
      s.push(ell(cx, .12 + r(sd, k, 63)*.06, z + dz, rx, .12 + r(sd, k, 64)*.07, 1.6 + r(sd, k, 65)*1.6, k % 2 ? m : (m2 || m), {noLine: k % 3 === 2}));
      if (snow && r(sd, k, 66) < .75) s.push(ell(cx + (r(sd, k, 67) - .5)*.08, .12 + r(sd, k, 68)*.05, z + dz + 1.6 + r(sd, k, 69)*.8, rx*(.5 + r(sd, k, 70)*.4), .08 + r(sd, k, 71)*.05, .8 + r(sd, k, 72)*1, 'snow', {noLine: true})); } };
  const M = MODELS;

  /* ---------------------------------------------------------------- the fallen: ruins, rubble, wrecked works */
  // a collapsed ceiling's rubble fanned from the wall (2x1): a broken vault rib and dressed blocks on a ragged cone of grit
  M.dx_rubblefan = (v) => { const s = [], m = ['rstone', 'rstone2', 'stone', 'rstone3'][v & 3];
    heap(s, 11 + v, 0, 2, 0, 1, 14, 1, .15, 'mortar', [m, 'rstone2', m, 'dark'], 12);
    s.push(rod([.3, .12, 17], [1.5, .55, 3], 2.6, m), rod([1.5, .55, 3], [1.75, .8, 1.2], 2.2, m));      // the vault rib, broken in two where it struck
    scatter(s, 17 + v, .05, 1.95, .55, .97, 12, [m, 'mortar', 'dark']);
    return {w: 2, h: 1, solids: s}; };
  // a greater fall (3x1): a slab of the ceiling come down whole and tipped against the wall, its rubble round it
  M.dx_rubblefan3 = (v) => { const s = [], m = ['rstone', 'stone', 'dark', 'rbasalt'][v & 3];
    heap(s, 23 + v, 0, 3, 0, 1, 12, 1.4, .2, 'mortar', [m, 'rstone2', 'dark'], 16);
    s.push(blk(1.5, .3, 13, 1.5, .22, 26, .02, -.5, m), blk(.55, .45, 4, .5, .35, 6, .4, .3, m), blk(2.45, .5, 3, .45, .4, 5, -.3, -.2, 'rstone2'));      // the slab tipped up, two pieces broken from it
    scatter(s, 29 + v, .05, 2.95, .6, .97, 16, [m, 'mortar', 'rstone2']);
    return {w: 3, h: 1, solids: s}; };
  // a heap of fallen stone (1x1), ragged to its crown
  M.dx_rubbleheap = (v) => { const s = [], m = ['rstone', 'dark', 'rbasalt', 'spoil'][v & 3]; heap(s, 31 + v, 0, 1, 0, 1, 9, .45, .35, 'mortar', [m, 'rstone2'], 8); scatter(s, 37 + v, .05, .95, .6, .95, 6, [m, 'mortar']); return {w: 1, h: 1, solids: s}; };
  // broken stairs (2x1): a flight climbing the wall that ends in air, its last treads fallen in a heap
  M.dx_brokenstair = (v, sd) => { const s = [], m = v & 1 ? 'dark' : 'rstone';
    for (let k = 0; k < 6; k++){ const x = .1 + k*.22, z = 4 + k*4.2, ragged = k >= 4;
      s.push(box(x, .04, 0, x + .24 + (ragged ? -.05 : 0), .5 - (ragged ? .12*r(43, k, 1) : 0), z - (ragged ? 1.5*r(43, k, 2) : 0), k % 2 ? m : 'rstone2')); }
    s.push(box(.06, .0, 0, 1.42, .06, 27, m, {noLine: true}));      // the stair's wall string
    s.push(blk(1.48, .2, 24, .14, .3, 5, .3, .4, m), blk(1.4, .38, 21, .1, .2, 4, -.2, .6, 'rstone2'));      // a broken tread hanging
    heap(s, 43 + v, 1.2, 1.98, .15, .98, 7, 1.6, .55, 'mortar', [m, 'rstone2'], 7);
    return {w: 2, h: 1, solids: s}; };
  // a fallen colossus's head (2x1), lying on its cheek: brow, nose and lips, a crown's spikes, moss in the creases
  M.dx_colossushead = (v) => { const s = [], m = ['lime', 'rstone', 'dark', 'marble'][v & 3];
    s.push(ell(1.05, .5, 9, .72, .42, 11, m, {cut: [UNDER]}));      // the head on its side
    s.push(ell(1.15, .86, 12, .16, .12, 4, m), ell(1.45, .84, 7, .16, .12, 2.2, m), ell(.85, .82, 15, .14, .14, 2.6, m));      // nose, lips, the brow's ridge
    s.push(sph(.92, .88, 13.4, 1.2, 'dx_void', {noLine: true}), sph(.92, .86, 5.6, 1.1, 'dx_void', {noLine: true}));      // its empty eyes, one over the other as it lies
    s.push(ell(.88, .85, 9.6, .07, .12, 4.4, m), ell(1.32, .88, 10.4, .05, .08, 2.6, 'dx_void', {noLine: true}), ell(1.05, .5, 19.4, .26, .16, 1.8, m));      // the nose's ridge, the mouth's line, the ear up top
    for (let k = 0; k < 5; k++) s.push(blk(1.72 + r(43 + v, k, 1)*.12, .3 + k*.1, 4 + r(43 + v, k, 2)*8, .14, .12, 4 + r(43 + v, k, 3)*5, r(43 + v, k, 4)*3, .3, k % 2 ? m : 'mortar', {noLine: true}));      // the neck, snapped ragged
    for (let k = 0; k < 5; k++){ const a = -.9 + k*.45; s.push(rod([.42, .5 + Math.sin(a)*.3, 8 + k*2.2], [.1, .5 + Math.sin(a)*.36, 8 + k*2.6], 1.8, m), cone(.1, .5 + Math.sin(a)*.36, .06, .01, 6 + k*2.6, 10 + k*2.6, m)); }      // the crown's spikes, pointing along the floor
    s.push(dome(1.6, .3, .24, .16, 4, 'moss', {noLine: true}), dome(.65, .8, .2, .12, 3, 'moss', {noLine: true}));
    scatter(s, 47 + v, .05, 1.95, .05, .95, 8, [m, 'mortar']);
    return {w: 2, h: 1, solids: s}; };
  // a colossus's stone hand (1x1), broken at the wrist, fingers curled up from the floor
  M.dx_colossushand = (v) => { const s = [], m = ['lime', 'rstone', 'dark', 'marble'][v & 3];
    s.push(ell(.45, .5, 5, .3, .26, 6, m, {cut: [UNDER]}), cyl(.2, .4, .17, 0, 7, m));      // the palm and the broken wrist
    s.push(box(.1, .3, 6.6, .3, .5, 7.3, 'mortar', {noLine: true}));
    for (let k = 0; k < 4; k++){ const y = .32 + k*.1; s.push(rod([.66, y, 6], [.8, y + .02, 12 - k], 2.1, m), rod([.8, y + .02, 12 - k], [.7, y + .04, 15 - k*1.5], 1.9, m)); }
    s.push(rod([.5, .78, 4], [.66, .9, 9], 2.2, m));      // the thumb
    scatter(s, 53 + v, .05, .95, .65, .95, 4, [m, 'mortar']);
    return {w: 1, h: 1, solids: s}; };
  // a ruined arch (3x1): one jamb standing to its springing, the other broken off ragged, its voussoirs fallen at its foot
  M.dx_ruinarch = (v) => { const s = [], m = ['rstone', 'dark', 'marble', 'rbasalt'][v & 3], m2 = v & 2 ? 'stone' : 'rstone2';
    s.push(box(.08, .1, 0, .62, .7, 2, m2), box(.14, .16, 2, .56, .64, 30, m));      // the whole jamb
    for (let k = 0; k < 4; k++){ const a = Math.PI - k*.26, x = 1.5 + Math.cos(a)*1.1, z = 30 + Math.sin(a)*14;
      s.push(blk(x, .4, z, .28, .44, 4.4, 0, 0, k % 2 ? m : m2)); }      // the arch's ring, as far as it holds
    s.push(box(2.38, .1, 0, 2.92, .7, 2, m2), box(2.44, .16, 2, 2.86, .64, 11, m), box(2.44, .16, 11, 2.66, .64, 14.5, m), box(2.66, .16, 11, 2.86, .5, 12.6, m));      // the broken jamb, ragged at its top
    for (let k = 0; k < 4; k++) s.push(blk(1.0 + k*.36 + r(59, k, 3)*.1, .5 + r(59, k, 4)*.3, 2.2, .26, .4, 4.4, r(59, k, 5)*2, r(59, k, 6) - .5, k % 2 ? m : m2));      // voussoirs where they fell
    scatter(s, 59 + v, .7, 2.3, .2, .95, 10, ['mortar', m2]);
    return {w: 3, h: 1, solids: s}; };
  // a fallen piece of an arch (1x1): three voussoirs still mortared, on their side
  M.dx_arcfrag = (v) => { const s = [], m = ['rstone', 'dark', 'marble', 'rbasalt'][v & 3];
    for (let k = 0; k < 3; k++){ const a = .4 + k*.42; s.push(blk(.4 + Math.cos(a)*.3, .4 + Math.sin(a)*.2, 3 + k*.6, .24, .36, 5, a + 1.57, .15, k % 2 ? m : 'rstone2')); }
    scatter(s, 61 + v, .05, .95, .55, .95, 5, ['mortar', m]);
    return {w: 1, h: 1, solids: s}; };
  // a collapsed bridge's span (3x1): the stone abutment against the wall, its deck snapped and hanging down over the chasm's
  // ragged lip, the far end gone into the dark
  M.dx_bridgespan = (v) => { const s = [], m = v & 1 ? 'dark' : 'rstone';
    s.push(ell(2.1, .55, 0, .85, .36, 1.2, 'dx_void', {noLine: true, noShadow: true}));      // the chasm's mouth
    for (let k = 0; k < 9; k++){ const x = 1.2 + k*.2, a = r(61, k, 1); s.push(sph(x, .1 + a*.08, 1.2 + a*2, 2 + a*2, 'rbasalt', {noLine: true}), sph(x + .08, .97 - a*.06, 1, 1.6 + a*1.4, 'rbasalt', {noLine: true})); }      // the lip, ragged round the drop
    s.push(sph(2.95, .5, 1.4, 2.6, 'rbasalt', {noLine: true}), sph(2.9, .3, 1.2, 2, 'rbasalt', {noLine: true}));
    s.push(box(.06, .1, 0, .9, .9, 8, m), box(.06, .14, 8, .9, .86, 9.6, 'rstone2'));      // the abutment
    s.push(blk(1.25, .5, 8.4, .74, .72, 2.4, 0, 0, m), blk(1.82, .5, 4.4, .5, .66, 2.2, .06, .55, m));      // the deck, snapped and tipped down
    for (const y of [.12, .88]) s.push(rod([.12, y, 9.6], [1.55, y, 9.6], .7, 'oak'), rod([1.55, y, 9.6], [2.0, y + (y < .5 ? .08 : -.06), 2.6], .6, 'oak'));      // the rail, its far half hanging
    for (const x of [.2, .8, 1.4]) for (const y of [.12, .88]) s.push(rod([x, y, 9.6], [x, y, 13], .7, 'oak'));
    for (const y of [.12, .88]) s.push(rod([.2, y, 13], [1.4, y, 13], .6, 'oak'));
    return {w: 3, h: 1, solids: s}; };
  // a toppled statue (2x1): a robed figure on its back, its plinth snapped at the ankles, the head rolled away
  M.dx_toppledstatue = (v) => { const s = [], m = ['lime', 'marble', 'rstone', 'dark'][v & 3];
    s.push(box(.06, .16, 0, .5, .84, 5, 'rstone2'), box(.12, .26, 5, .44, .74, 7.4, m), box(.12, .26, 7.4, .3, .5, 8.2, m));      // the plinth and the feet left on it
    s.push(ell(1.05, .5, 3.4, .5, .3, 3.4, m, {cut: [UNDER]}), ell(.68, .5, 2.4, .16, .24, 2.6, m));      // the robed body on its back, the hem
    s.push(rod([1.2, .3, 5.4], [1.38, .5, 6.2], 1.6, m), rod([1.2, .7, 5.4], [1.38, .5, 6.2], 1.6, m));      // the arms folded
    s.push(sph(1.8, .72, 2.8, 2.8, m), dome(1.6, .5, .1, .12, 3.4, 'mortar', {noLine: true}));      // the head, rolled off
    scatter(s, 67 + v, .5, 1.95, .1, .95, 7, [m, 'mortar']);
    return {w: 2, h: 1, solids: s}; };
  // a statue broken at the knees (1x1), the legs on their plinth, the rest in pieces round it
  M.dx_statuestump = (v) => { const s = [], m = ['lime', 'marble', 'rstone', 'dark'][v & 3];
    s.push(box(.18, .18, 0, .82, .82, 3, 'rstone2'), box(.24, .24, 3, .76, .76, 6.2, m));
    s.push(cyl(.4, .5, .09, 6.2, 12.6, m), cyl(.6, .52, .09, 6.2, 11.4, m), box(.32, .4, 11.4, .5, .62, 13.4, m), box(.5, .42, 11.4, .66, .6, 12.4, m));      // the legs and the robe's hem, broken ragged
    s.push(ell(.2, .88, 1.6, .14, .1, 1.8, m), sph(.84, .8, 1.6, 1.8, m)); scatter(s, 71 + v, .05, .95, .84, .98, 4, [m, 'mortar']);
    return {w: 1, h: 1, solids: s}; };
  // a dried fountain (2x1): a half-round basin against the wall, cracked and dry, a lion mask's spout over it, dead leaves
  M.dx_driedfountain = (v) => { const s = [], m = ['marble', 'rstone', 'lime', 'dark'][v & 3];
    s.push(box(.2, .02, 0, 1.8, .2, 24, m), box(.14, .0, 24, 1.86, .24, 26, m), gable(.14, .0, 1.86, .24, 26, 29, 'x', m));      // the back panel and its pediment
    s.push(ell(1, .26, 15, .2, .08, 3.2, m), sph(1, .34, 14, 1.2, 'dx_void', {noLine: true}));      // the mask and its dry mouth
    s.push(cone(1, .2, .76, .76, 0, 7, m, {cut: [cone(1, .2, .64, .64, 1.6, 9, m), box(-1, -1, -9, 4, .2, 20, m)]}));      // the half-round basin
    s.push(dome(1, .45, .58, .3, 1.6, 'mortar', {noLine: true}), box(1.34, .62, 0, 1.4, .98, 7.2, 'dx_void', {noLine: true, noShadow: true}));      // the dry silt; a crack through the rim
    s.push(blk(1.62, .76, 1.2, .16, .12, 2.2, .8, .4, m)); scatter(s, 79 + v, .5, 1.5, .4, .7, 8, ['autumn', 'char', 'mortar'], .7);
    return {w: 2, h: 1, solids: s}; };
  // a broken column (1x1): the shaft snapped ragged, a drum fallen beside it
  M.dx_brokencolumn = (v) => { const s = [], m = ['marble', 'rstone', 'lime', 'dark'][v & 3];
    s.push(box(.22, .14, 0, .78, .7, 2.4, m), cyl(.5, .42, .2, 2.4, 18, m), cone(.42, .38, .12, .02, 18, 21, m), cone(.6, .46, .1, .02, 17, 19.4, m));      // the base, the shaft, its jagged break
    s.push(blk(.5, .84, 2.6, .38, .26, 5.2, .1, 1.57, m)); scatter(s, 83 + v, .05, .95, .7, .98, 4, [m, 'mortar']);
    return {w: 1, h: 1, solids: s}; };
  // a colonnade's stubs (3x1): three columns at three heights, their drums fallen between
  M.dx_vastcolumn = (v) => { const m = ['rstone', 'rstone2', 'lime', 'marble'][v & 3], s = [box(.06, .06, 0, 2.94, 2.94, 4, 'rstone2'), box(.26, .26, 4, 2.74, 2.74, 8, m), cyl(1.5, 1.5, 1.2, 8, 12, m)];
    for (let k = 0; k < 12; k++){ const z = 12 + k*12; s.push(cyl(1.5, 1.5, 1.06 - k*.012, z, z + 11.2, m), cyl(1.5, 1.5, 1.0, z + 11.2, z + 12, 'dark')); }      // the drums, a dark joint between
    for (let k = 0; k < 10; k++){ const a = k*Math.PI/5 + .3; s.push(rod([1.5 + Math.cos(a)*1.04, 1.5 + Math.sin(a)*1.04, 13], [1.5 + Math.cos(a)*1.02, 1.5 + Math.sin(a)*1.02, 154], .07, m, {noShadow: true})); }      // the ribs up the shaft
    for (let k = 0; k < 4; k++) s.push(blk(.3 + r(97, k, 1)*2.3, 2.78 + r(97, k, 2)*.1, 4.5, .3, .22, 3 + k, r(97, k, 3)*.7, 1.57, m));      // what has fallen from it lies on its step
    return {w: 3, h: 3, solids: s, lost: [58, 138]}; };
  M.dx_columnrow = (v) => { const s = [], m = ['marble', 'rstone', 'lime', 'dark'][v & 3], hs = [26, 9, 17];
    for (let k = 0; k < 3; k++){ const x = .5 + k, h = hs[(k + v) % 3]; s.push(box(x - .3, .16, 0, x + .3, .72, 2.4, 'rstone2'), cyl(x, .44, .19, 2.4, h, m), cone(x - .06, .42, .1, .02, h, h + 2.6, m));
      if (h > 24) s.push(box(x - .26, .2, h, x + .26, .68, h + 2.4, m)); }      // the tallest keeps its capital
    for (let k = 0; k < 3; k++) s.push(blk(.95 + k*.5 + r(89, k, 1)*.2, .8, 2.5, .36, .26, 5, r(89, k, 2)*.6, 1.57, m));
    scatter(s, 89 + v, .05, 2.95, .72, .98, 9, ['mortar', m]);
    return {w: 3, h: 1, solids: s}; };
  // siege debris (2x1): a mantlet of planks smashed, its wheel off, a ram's head and the stones that broke it
  M.dx_siegedebris = (v) => { const s = [];
    s.push(blk(.7, .3, 8, 1.1, .1, 16, .1, -.35, 'oak'), blk(.4, .5, 3, .5, .1, 6, -.4, -1.1, 'wood'));      // the mantlet, leaning and broken
    for (let k = 0; k < 4; k++) s.push(rod([.25 + k*.3, .22, 1], [.3 + k*.3, .4, 14 - k*2], .7, 'wood', {noLine: true}));
    s.push(cyl(1.55, .4, .28, 0, 1.6, 'oak'), cyl(1.55, .4, .08, 1.6, 2.2, 'iron'));      // a fallen wheel
    s.push(rod([1.1, .8, 2.4], [1.85, .72, 2.6], 2.4, 'oak'), sph(1.86, .72, 2.6, 2.8, 'iron'));      // the ram's beam and its iron head
    for (let k = 0; k < 4; k++) s.push(sph(.3 + k*.42, .86, 2.4, 2.2 + r(97, k, 1), 'rstone'));
    return {w: 2, h: 1, solids: s}; };
  // a heap of siege stones (1x1), roughly rounded
  M.dx_siegestones = () => { const s = []; const ps = [[.3, .4, 2.8], [.66, .36, 3], [.48, .66, 2.8], [.5, .45, 7.2], [.8, .72, 2.2], [.2, .78, 2]];
    ps.forEach(([x, y, z], k) => s.push(ell(x, y, z, .17 + r(99, k, 1)*.03, .15, 3 + r(99, k, 2), k % 2 ? 'rstone' : 'rstone2'))); return {w: 1, h: 1, solids: s}; };
  // a broken ballista (2x1): its stock on the trestle, one bow arm snapped and fallen, its windlass and a bolt in the slide
  M.dx_ballista = () => { const s = [];
    s.push(box(.2, .3, 0, .5, .7, 6, 'oak'), box(1.5, .35, 0, 1.7, .65, 6, 'oak'), box(.2, .3, 6, 1.9, .7, 7.4, 'oak'), box(.25, .44, 7.4, 1.85, .56, 7.9, 'wood'));      // the trestles and the stock
    s.push(rod([1.6, .5, 8], [1.75, .06, 12], 1.4, 'oak'), rod([1.6, .5, 8], [1.3, .9, 3], 1.2, 'oak'), rod([1.3, .9, 3], [1.1, .96, .8], 1.1, 'oak'));      // the bow arms, one fallen
    s.push(rod([.3, .3, 9], [.3, .7, 9], 1.4, 'iron'), rod([.5, .5, 8.2], [1.8, .5, 8.2], .6, 'wood'));
    s.push(rod([1.75, .06, 12], [1.25, .5, 8.4], .3, 'rope', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a broken barricade (2x1): planks, stakes and a tipped table thrown up against the wall, half torn down
  M.dx_barricade = () => { const s = [];
    s.push(blk(.6, .26, 5.2, .9, .08, 10, .05, .3, 'wood'), blk(.6, .45, 1.2, .9, .4, .5, .05, 0, 'wood'));      // a tipped table
    for (let k = 0; k < 5; k++){ const x = .15 + k*.4; s.push(rod([x, .7, 0], [x + .08, .4, 10 + r(101, k, 1)*5], 1, k % 2 ? 'oak' : 'wood')); }      // stakes leaning out
    for (let k = 0; k < 3; k++) s.push(blk(1.2 + k*.2, .6 + k*.08, 1 + k*.8, .6, .1, .7, .3 + k*.5, .2, 'wood', {noLine: true}));
    s.push(box(1.5, .2, 0, 1.9, .55, 4, 'oak'), cyl(1.4, .8, .14, 0, 3.6, 'oak'));      // a crate and a cask
    return {w: 2, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the mines: rigs, rails, chutes, shafts */
  // a windlass over a shaft (2x1): the timbered collar round the hole, two posts, a drum and its crank, a bucket hanging
  M.dx_windlass = () => { const s = [];
    s.push(box(.3, .15, 0, 1.7, .9, 1.6, 'pittimber'), box(.45, .28, 1.4, 1.55, .78, 1.7, 'dx_void', {noLine: true, noShadow: true}));      // the collar, the dark below
    for (const x of [.36, 1.64]) s.push(box(x - .07, .46, 0, x + .07, .6, 16, 'pittimber'));
    s.push(rod([.36, .53, 14], [1.64, .53, 14], 2.2, 'oak'), rod([.6, .53, 14], [1.4, .53, 14], 3.4, 'rope'));      // the axle and the rope wound on its drum
    s.push(rod([1.72, .53, 14], [1.82, .53, 14], .7, 'iron'), rod([1.82, .53, 14], [1.82, .7, 10.5], .7, 'iron'), rod([1.82, .7, 10.5], [1.82, .82, 10.5], .9, 'wood'));      // the crank
    s.push(rod([1, .53, 11], [1, .53, 6], .4, 'rope', {noLine: true}), cone(1, .53, .1, .13, 2.6, 6, 'oak'), box(.88, .52, 6, 1.12, .54, 6.6, 'iron', {noLine: true}));      // the bucket hanging
    return {w: 2, h: 1, solids: s}; };
  // a cart on a short rail (3x1): two rails on sleepers to a buffer stop, the cart heaped with ore, a spare wheel
  M.dx_railcart = (v) => { const s = [], ore = ['spoil', 'slagrust', 'rbasalt', 'gold'][v & 3];
    for (let k = 0; k < 6; k++) s.push(box(.12 + k*.5, .2, 0, .32 + k*.5, .8, .7, 'pittimber', {noLine: true}));
    for (const y of [.33, .67]) s.push(box(.05, y - .03, .7, 2.95, y + .03, 1.4, 'iron'));
    s.push(box(2.75, .22, 0, 2.95, .78, 4.6, 'pittimber'), box(2.7, .26, 3, 2.78, .74, 4, 'iron'));      // the buffer stop
    s.push(box(.9, .22, 3, 1.9, .78, 9, 'oak'), box(.92, .24, 8.4, 1.88, .76, 9.2, 'iron', {noLine: true}));      // the cart's body and its rim
    for (const x of [1.1, 1.7]) for (const y of [.24, .76]) s.push(rod([x, y, 2.6], [x, y + (y < .5 ? -.04 : .04), 2.6], 2.2, 'iron'));
    for (let k = 0; k < 7; k++) s.push(sph(1.0 + r(103, k, 1)*.8, .3 + r(103, k, 2)*.4, 9.4 + r(103, k, 3)*2, 1.6 + r(103, k, 4), ore));
    s.push(cyl(.4, .82, .15, 0, .8, 'iron'));
    return {w: 3, h: 1, solids: s}; };
  // an ore chute (2x1): a timber trough slanting down the wall from a hopper into a bin, ore heaped at its foot
  M.dx_orechute = (v) => { const s = [], ore = ['spoil', 'slagrust', 'rbasalt', 'flint'][v & 3], U = [.81, 0, -.59], W = [.59, 0, .81];
    s.push(box(.1, .04, 22, .7, .5, 28, 'pittimber'), box(.16, .1, 27, .64, .44, 28.2, 'dx_void', {noLine: true}));      // the hopper high on the wall
    for (const x of [.15, .65]) s.push(box(x - .05, .3, 0, x + .05, .4, 22, 'pittimber'));
    s.push(obox([.98, .3, 15], U, [0, 1, 0], W, 11, 3, .7, 'pittimber'), obox([.98, .17, 16.4], U, [0, 1, 0], W, 11, .5, 2, 'pittimber'), obox([.98, .43, 16.4], U, [0, 1, 0], W, 11, .5, 2, 'pittimber'));      // the chute slanting down
    s.push(box(1.35, .1, 0, 1.95, .9, 6, 'oak'), box(1.4, .15, 5, 1.9, .85, 6.2, 'dx_void', {noLine: true}));      // the bin
    for (let k = 0; k < 6; k++) s.push(sph(1.45 + r(107, k, 1)*.4, .2 + r(107, k, 2)*.6, 6.4 + r(107, k, 3)*1.6, 1.4 + r(107, k, 4), ore, {noLine: true}));
    scatter(s, 109 + v, 1.0, 1.95, .9, .99, 6, [ore], .8);
    for (const x of [1.08, 1.32]) s.push(box(x - .04, .26, 0, x + .04, .34, 11.4 - (x - 1)*16, 'pittimber', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a timbered shaft (2x1): a square shaft framed in pit timber going down, a ladder's head, a lamp hung on the headframe
  M.dx_timbershaft = () => { const s = [];
    s.push(box(.25, .1, 0, 1.75, .95, 1.8, 'pittimber'), box(.42, .25, 1.6, 1.58, .8, 1.9, 'dx_void', {noLine: true, noShadow: true}));
    for (const [x, y] of [[.3, .15], [1.7, .15], [.3, .9], [1.7, .9]]) s.push(box(x - .06, y - .05, 0, x + .06, y + .05, 20, 'pittimber'));
    s.push(box(.24, .1, 20, 1.76, .2, 22, 'pittimber'), box(.24, .85, 20, 1.76, .95, 22, 'pittimber'), box(.24, .1, 20, .36, .95, 22, 'pittimber'), box(1.64, .1, 20, 1.76, .95, 22, 'pittimber'));
    for (const x of [.9, 1.2]) s.push(rod([x, .4, 1.6], [x, .3, 8], .7, 'wood'));
    for (let k = 0; k < 2; k++) s.push(rod([.9, .37 - k*.03, 3 + k*3], [1.2, .37 - k*.03, 3 + k*3], .5, 'wood', {noLine: true}));      // the ladder's head
    s.push(rod([1.5, .88, 20], [1.5, .88, 17], .3, 'iron', {noLine: true}), box(1.44, .82, 14, 1.56, .94, 17, 'iron'), ell(1.5, .88, 15.5, .04, .04, 1.2, 'fire', {noShadow: true, noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a miners' tool rack (1x1): picks and a shovel on pegs against a board, a bucket of wedges
  M.dx_toolrack = () => { const s = [];
    s.push(box(.1, .04, 0, .9, .14, 22, 'pittimber'), box(.05, .04, 21, .95, .18, 23, 'pittimber'));
    for (let k = 0; k < 3; k++){ const x = .24 + k*.26; s.push(rod([x, .2, 3], [x, .2, 18], .8, 'wood'), rod([x - .12, .22, 18], [x + .12, .22, 17], 1, 'iron')); }
    s.push(cone(.8, .62, .14, .16, 0, 4, 'oak'), box(.7, .55, 3, .9, .7, 5, 'iron', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // a pit lamp (1x1): a lantern on a pit prop's bracket, lit (a light)
  M.dx_pitlamp = () => { const s = [];
    s.push(box(.42, .14, 0, .6, .32, 24, 'pittimber'), box(.38, .1, 0, .64, .36, 2, 'rstone', {noLine: true}), rod([.5, .32, 20], [.5, .56, 20], .6, 'iron'));
    s.push(box(.42, .48, 13.6, .58, .64, 18, 'iron'), box(.44, .5, 14, .56, .62, 17.6, 'fire', {noShadow: true, noLine: true}), cone(.5, .56, .1, .02, 18, 20, 'iron'), rod([.5, .56, 20], [.5, .56, 20], .4, 'iron'));
    return {w: 1, h: 1, solids: s}; };
  // powder kegs (1x1), three on a pallet, one on top, a coil of fuse
  M.dx_powderkegs = () => { const s = [box(.1, .15, 0, .9, .85, .8, 'pittimber')];
    for (const [x, y] of [[.32, .35], [.68, .35], [.5, .66]]) s.push(cyl(x, y, .17, .8, 6.8, 'oak'), cyl(x, y, .175, 2, 2.6, 'iron', {noLine: true}), cyl(x, y, .175, 5.2, 5.8, 'iron', {noLine: true}));
    s.push(cyl(.5, .45, .16, 6.8, 12.4, 'oak'), cyl(.5, .45, .165, 9.2, 9.8, 'iron', {noLine: true}));
    for (let k = 0; k < 8; k++){ const a = k*.8; s.push(sph(.8 + Math.cos(a)*.07, .88 + Math.sin(a)*.05, 1, .6, 'rope', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; };
  // a kibble (1x1): the iron-bound ore bucket off its rope, half full
  M.dx_kibble = () => { const s = [cone(.5, .5, .28, .33, 0, 8, 'oak'), cyl(.5, .5, .335, 1, 1.8, 'iron', {noLine: true}), cyl(.5, .5, .335, 6, 6.8, 'iron', {noLine: true})];
    s.push(rod([.18, .5, 7.5], [.5, .5, 13], .5, 'iron'), rod([.82, .5, 7.5], [.5, .5, 13], .5, 'iron'));
    for (let k = 0; k < 5; k++) s.push(sph(.38 + r(111, k, 1)*.24, .38 + r(111, k, 2)*.24, 7.4, 1.5, k % 2 ? 'spoil' : 'rbasalt', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // a spoil heap (2x1): waste rock tipped against the wall, ragged, a shovel stuck in it
  M.dx_spoilheap = (v) => { const s = [], m = ['spoil', 'rbasalt', 'slag', 'earth'][v & 3];
    heap(s, 101 + v, 0, 2, 0, 1, 12, .8, .2, m, [m, 'rbasalt', 'flint'], 12); scatter(s, 103 + v, .05, 1.95, .6, .98, 12, [m, 'rbasalt']);
    s.push(rod([1.4, .5, 4], [1.55, .6, 15], .7, 'wood'), box(1.32, .44, 1, 1.46, .56, 5, 'iron'));
    return {w: 2, h: 1, solids: s}; };
  // a washing sluice (3x1): a long trough on trestles, riffles across it, a tub at its foot, grit spilled
  M.dx_sluicebox = (v) => { const s = [], U = [.995, 0, -.1], W = [.1, 0, .995];
    for (const x of [.3, 1.5, 2.7]) s.push(rod([x, .3, 0], [x, .5, 9 - x*1.3], 1, 'pittimber'), rod([x, .7, 0], [x, .5, 9 - x*1.3], 1, 'pittimber'));
    s.push(obox([1.5, .5, 7.2], U, [0, 1, 0], W, 28, 6, .6, 'wood'), obox([1.5, .35, 8.4], U, [0, 1, 0], W, 28, .6, 2.2, 'wood'), obox([1.5, .65, 8.4], U, [0, 1, 0], W, 28, .6, 2.2, 'wood'));
    s.push(obox([1.5, .5, 8], U, [0, 1, 0], W, 27, 5.4, .2, 'dx_pool', {noLine: true}));
    for (let k = 0; k < 6; k++){ const x = .3 + k*.42; s.push(box(x, .38, 7.6 - x*.95, x + .04, .62, 8.6 - x*.95, 'wood', {noLine: true})); }
    s.push(cyl(2.82, .82, .14, 0, 3.6, 'oak')); scatter(s, 107 + v, .05, 2.6, .8, .98, 10, ['spoil', 'flint']);
    return {w: 3, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the flooded: pools, drains, wrecks in the wet */
  // a flooded pool with steps (2x1): a ragged-rimmed sink of dark water, worn steps going down into it from the wall
  M.dx_floodpool = (v) => { const s = [], m = v & 1 ? 'dark' : 'rstone';
    s.push(ell(1.1, .54, .2, .78, .36, .4, v & 2 ? 'dx_pool' : 'dwater', {noLine: true, noShadow: true}));      // the water
    for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2, x = 1.1 + Math.cos(a)*.82, y = .54 + Math.sin(a)*.4; if (y < .08 || y > .98 || x < .05 || x > 1.95) continue; s.push(sph(x, y, .6, 1.4 + r(113, k, 1)*1.4, k % 3 ? m : 'moss', {noLine: true})); }      // the rim, ragged
    for (let k = 0; k < 3; k++) s.push(box(.08 + k*.03, .04 + k*.12, 0, .58 - k*.04, .18 + k*.12, 3.6 - k*1.2, k % 2 ? m : 'rstone2'));      // the steps down
    return {w: 2, h: 1, solids: s}; };
  // a greater flooded sink (3x1): a broken floor sagged into water, slabs tilted in it, steps from the wall, slime
  M.dx_floodpool3 = (v) => { const s = [], m = v & 1 ? 'dark' : 'rstone';
    s.push(ell(1.6, .54, .2, 1.3, .38, .4, 'dwater', {noLine: true, noShadow: true}));
    for (let k = 0; k < 4; k++) s.push(blk(.9 + k*.45, .45 + r(117, k, 1)*.2, 1, .36, .28, 1.4, r(117, k, 2)*.6, .35 - k*.2, k % 2 ? m : 'rstone2'));      // floor slabs sunk aslant
    for (let k = 0; k < 18; k++){ const a = k/18*Math.PI*2, x = 1.6 + Math.cos(a)*1.34, y = .54 + Math.sin(a)*.42; if (y < .08 || y > .98 || x < .05 || x > 2.95) continue; s.push(sph(x, y, .6, 1.2 + r(117, k, 3)*1.6, k % 4 ? m : 'moss', {noLine: true})); }
    for (let k = 0; k < 3; k++) s.push(box(.08, .04 + k*.12, 0, .5 - k*.04, .18 + k*.12, 3.4 - k*1.2, m));
    for (let k = 0; k < 6; k++) s.push(rod([2.5 + r(117, k, 4)*.3, .14 + r(117, k, 5)*.12, 0], [2.52 + r(117, k, 4)*.3, .16 + r(117, k, 5)*.12, 4 + r(117, k, 6)*4], .5, 'dx_slime', {noLine: true}));
    return {w: 3, h: 1, solids: s}; };
  // a drain's mouth (1x1): a grated arch low in the wall, slime running from it to a puddle
  M.dx_drainmouth = () => { const s = [];
    s.push(box(.12, .0, 0, .88, .2, 13, 'rstone'), box(.24, .16, 1, .76, .22, 9, 'dx_void', {noLine: true}));
    for (let k = 0; k < 5; k++) s.push(box(.27 + k*.11, .2, 1, .31 + k*.11, .24, 9, 'iron', {noLine: true}));
    s.push(box(.2, .18, 9, .8, .26, 10.4, 'iron'), ell(.5, .6, .2, .32, .3, .3, 'dx_slime', {noLine: true, noShadow: true}), ell(.5, .7, .3, .2, .18, .3, 'dwater', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; };
  // a burst culvert pipe (2x1): a great clay pipe broken open, its pieces lying, muck spilled out
  M.dx_burstpipe = (v) => { const s = [];
    s.push(cyl(.3, .4, .26, 0, 22, 'clay', {cut: [cyl(.3, .4, .19, 18, 30, 'clay')]}), cyl(.3, .4, .29, 20, 22.4, 'clay', {cut: [cyl(.3, .4, .19, 18, 30, 'clay')]}));      // the upright riser, open at its top
    s.push(rod([.62, .5, 5], [1.15, .5, 5], 5.2, 'clay'), rod([1.3, .55, 4.4], [1.8, .62, 4.4], 4.8, 'clay', {cut: [rod([1.2, .55, 6.5], [1.9, .62, 6.5], 3.4, 'clay')]}));
    s.push(dome(1.25, .82, .36, .14, 2, 'dx_muck', {noLine: true}), ell(1.55, .88, .2, .3, .09, .3, 'dx_slime', {noLine: true}));
    scatter(s, 121 + v, .6, 1.9, .12, .3, 5, ['clay', 'dx_muck'], .8);
    return {w: 2, h: 1, solids: s}; };
  // a rats' nest (1x1): rags, straw and gnawed bones heaped in a corner
  M.dx_ratnest = (v) => { const s = []; heap(s, 123 + v, .05, .95, .05, .9, 6, .4, .3, 'dx_rag', ['straw', 'dx_rag'], 4); bones(s, 125 + v, .1, .9, .5, .95, 5, 2); return {w: 1, h: 1, solids: s}; };
  // a sunken boat (2x1): a rowboat swamped in muck to its thwarts, an oar beside it
  M.dx_sunkboat = () => { const s = [];
    s.push(dome(1, .5, .9, .36, 6, 'oak', {cut: [UNDER, ell(1, .5, 6, .8, .29, 5, 'oak')]}), dome(1, .5, .8, .3, 3.6, 'dx_muck', {noLine: true}));
    for (const x of [.6, 1.1, 1.5]) s.push(box(x, .24, 3.2, x + .1, .76, 4, 'wood', {noLine: true}));
    s.push(rod([.3, .92, .6], [1.6, .96, 2.4], .7, 'wood'), box(1.5, .9, 1.8, 1.8, .99, 2.6, 'wood', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a stepped weir (2x1): water spilling over three worn steps from a slot in the wall, into a ragged pool
  M.dx_weirsteps = () => { const s = [];
    s.push(box(.3, .0, 0, 1.7, .14, 16, 'rstone'), box(.7, .12, 11, 1.3, .16, 13, 'dx_void', {noLine: true}));
    for (let k = 0; k < 3; k++) s.push(box(.4, .14 + k*.18, 0, 1.6, .32 + k*.18, 10 - k*3.4, 'rstone2'), box(.7, .14 + k*.18, 10 - k*3.4, 1.3, .32 + k*.18, 10.4 - k*3.4, 'water', {noLine: true}));
    s.push(box(.72, .14, 10.4, 1.28, .16, 12, 'water', {noLine: true}), ell(1, .84, .2, .7, .14, .3, 'water', {noLine: true, noShadow: true}));
    for (let k = 0; k < 9; k++) s.push(sph(.25 + k*.19, .94, .6, 1 + r(127, k, 1)*1.2, k % 3 ? 'rstone' : 'moss', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // eel traps (1x1): wicker traps by a stake, dripping
  M.dx_eeltraps = () => { const s = [rod([.3, .3, 0], [.34, .3, 14], .7, 'wood')];
    s.push(rod([.5, .55, 1.6], [.88, .7, 1.6], 3, 'osier'), rod([.18, .7, 1.6], [.5, .9, 1.6], 2.6, 'osier'));
    s.push(rod([.34, .3, 13], [.46, .4, 7], .3, 'rope', {noLine: true}), cone(.48, .42, .07, .1, 2.6, 7, 'osier'));
    return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the frozen: falls, curtains, spikes, the caught */
  // a frozen waterfall (2x1): ice poured down the wall from a rock lip, bulging, its foot a ragged apron of ice
  M.dx_frozenfall = (v) => { const s = [];
    crag(s, 131 + v, 0, 2, 7, 'rbasalt', 'dark');
    lip(s, 131 + v, .1, 1.9, 29.5, 'rbasalt', 'dark', true);      // the lip, lumped, snow on it
    for (let k = 0; k < 7; k++){ const x = .3 + k*.23 + (r(131, k, 1) - .5)*.06, w = .08 + r(131, k, 2)*.07, top = 29 - r(131, k, 4)*3, bot = r(131, k, 10) < .35 ? 4 + r(131, k, 11)*6 : 0;      // the poured columns, each its own length
      s.push(ell(x, .18 + r(131, k, 3)*.08, (top + bot)/2, w, .1, (top - bot)/2, k % 2 ? 'dx_ice' : 'ice'));
      if (r(131, k, 12) < .6) s.push(ell(x + (r(131, k, 13) - .5)*.06, .24 + r(131, k, 14)*.06, 6 + r(131, k, 15)*16, w*1.3, .1, 2 + r(131, k, 16)*3, 'dx_ice', {noLine: true})); }      // (bulges where it froze thick)
    for (let k = 0; k < 6; k++) icicle(s, .4 + k*.24, .22 + r(131, k, 5)*.06, 28, 4 + r(131, k, 6)*5, .05);
    for (let k = 0; k < 7; k++) s.push(dome(.2 + k*.27, .4 + r(131, k, 7)*.25, .14 + r(131, k, 8)*.06, .14, 2 + r(131, k, 9)*3, k % 2 ? 'ice' : 'dx_ice'));      // the apron, lumped
    return {w: 2, h: 1, solids: s}; };
  // a greater frozen fall (3x1): falls joined, a dark of ice behind the middle one, spikes at their foot
  M.dx_frozenfall3 = (v) => { const s = [];
    crag(s, 137 + v, 0, 3, 10, 'rbasalt', 'dark');
    lip(s, 137 + v, .05, 2.95, 35.5, 'rbasalt', 'dark', true);
    for (let k = 0; k < 11; k++){ const x = .25 + k*.25 + (r(137, k, 1) - .5)*.08, w = .08 + r(137, k, 2)*.07, top = 35 - r(137, k, 4)*4, bot = k === 5 ? 16 : r(137, k, 10) < .3 ? 5 + r(137, k, 11)*8 : 0;
      s.push(ell(x, .18 + r(137, k, 3)*.08, (top + bot)/2, w, .1, (top - bot)/2, k % 2 ? 'dx_ice' : 'ice'));
      if (r(137, k, 12) < .55) s.push(ell(x + (r(137, k, 13) - .5)*.06, .24 + r(137, k, 14)*.06, 6 + r(137, k, 15)*20, w*1.3, .1, 2 + r(137, k, 16)*3, 'dx_ice', {noLine: true})); }
    s.push(ell(1.5, .32, 3, .26, .04, 5, 'dx_void', {noLine: true, noShadow: true}));
    for (let k = 0; k < 9; k++) icicle(s, .3 + k*.3, .24, 34, 5 + r(137, k, 5)*6, .055);
    for (let k = 0; k < 7; k++) spike(s, .2 + k*.4 + r(137, k, 6)*.1, .55 + r(137, k, 7)*.35, 0, 3 + r(137, k, 8)*5, .06 + r(137, k, 9)*.03);
    for (let k = 0; k < 8; k++) s.push(dome(.15 + k*.37, .45 + r(137, k, 10)*.3, .14, .14, 1.6 + r(137, k, 11)*2.6, k % 2 ? 'ice' : 'snow'));
    return {w: 3, h: 1, solids: s}; };
  // an icicle curtain (2x1): a rock shelf out from the wall, a fringe of icicles down to a man's chest, broken ones below
  M.dx_iciclecurtain = (v) => { const s = [];
    crag(s, 141 + v, 0, 2, 5, 'rbasalt');
    for (let k = 0; k < 7; k++) s.push(ell(.15 + k*.28 + (r(141, k, 10) - .5)*.08, .22 + r(141, k, 11)*.1, 21.5 + (r(141, k, 12) - .5)*2.4, .2 + r(141, k, 13)*.08, .2 + r(141, k, 1)*.08, 1.8 + r(141, k, 14)*1.6, k % 2 ? 'rbasalt' : 'dark'));      // the shelf, lumped
    for (let k = 0; k < 8; k++){ const t = 12 + r(141, k, 15)*10; s.push(ell(.15 + k*.24, .07, t/2, .14 + r(141, k, 16)*.04, .07, t/2, k % 2 ? 'rbasalt' : 'dark', {noLine: true, cut: [UNDER]})); }      // the rock under it, uneven
    for (let k = 0; k < 6; k++) s.push(ell(.2 + k*.32 + (r(141, k, 17) - .5)*.08, .24, 23.6 + r(141, k, 18)*1.4, .12 + r(141, k, 19)*.1, .16, .9 + r(141, k, 9), 'snow', {noLine: true}));
    for (let k = 0; k < 16; k++) icicle(s, .1 + k*.12 + (r(141, k, 2) - .5)*.04, .36 + r(141, k, 3)*.14, 21, 3 + r(141, k, 4)*9, .025 + r(141, k, 5)*.03);
    for (let k = 0; k < 5; k++) s.push(blk(.2 + r(141, k, 6)*1.6, .82 + r(141, k, 7)*.12, .5, .05, .2, 1, r(141, k, 8)*3, 1.4, 'dx_ice', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // ice spikes (1x1) driven up through the floor, ragged
  M.dx_icespikes = () => { const s = [dome(.5, .5, .38, .34, 1.4, 'snow')]; for (let k = 0; k < 6; k++) spike(s, .25 + r(143, k, 1)*.5, .25 + r(143, k, 2)*.5, 0, 6 + r(143, k, 3)*12, .07 + r(143, k, 4)*.05, k % 2 ? 'ice' : 'dx_ice'); return {w: 1, h: 1, solids: s}; };
  // the frozen dead (1x1): an adventurer caught in a block of ice, a hand out of it
  M.dx_frozendead = (v) => { const s = [];
    s.push(box(.36, .4, 0, .54, .6, 15, ['red', 'blue', 'green', 'russet'][v & 3]), sph(.45, .5, 18, 2.4, 'skin'), rod([.48, .5, 14], [.66, .5, 20], 1.1, 'skin'));      // the one inside, arm raised
    s.push(blk(.5, .5, 8.5, .56, .5, 17, .35, .1, 'ice', {noLine: true}), blk(.32, .6, 5, .44, .4, 10, -.5, -.18, 'dx_ice', {noLine: true}), blk(.66, .38, 12, .34, .32, 15, .9, .16, 'ice', {noLine: true}), blk(.4, .36, 17, .28, .26, 6, 1.4, -.25, 'dx_ice', {noLine: true}), dome(.5, .5, .46, .42, 3, 'snow'));      // the ice, three slabs fused askew, never one clean block
    for (let k = 0; k < 4; k++) spike(s, .2 + r(149 + v, k, 1)*.6, .25 + r(149 + v, k, 2)*.5, 1, 3 + r(149 + v, k, 3)*4, .05);
    s.push(sph(.7, .5, 21.8, 1.2, 'skin'));
    return {w: 1, h: 1, solids: s}; };
  // an ice mound (2x1): drifted snow over ice, ragged, a sledge runner sticking out
  M.dx_icemound = () => { const s = [];
    for (let k = 0; k < 8; k++){ const x = .2 + k*.22 + (r(147, k, 1) - .5)*.1, y = .3 + r(147, k, 2)*.4; s.push(dome(x, y, .18 + r(147, k, 3)*.08, .2 + r(147, k, 4)*.06, 3 + r(147, k, 5)*7*(1 - Math.abs(x - .9)), k % 3 ? 'snow' : 'ice')); }
    for (let k = 0; k < 4; k++) spike(s, .3 + k*.4, .25 + r(147, k, 6)*.3, 2, 4 + r(147, k, 7)*4, .07, 'dx_ice');
    s.push(rod([1.5, .7, 1], [1.85, .85, 4], .7, 'wood'));
    return {w: 2, h: 1, solids: s}; };
  // a rime pillar (1x1): a stalagmite of ice and rock to the head, frost feathers on it
  M.dx_rimepillar = () => { const s = [cone(.5, .45, .3, .14, 0, 14, 'rbasalt'), cone(.48, .44, .16, .02, 14, 30, 'dx_ice'), dome(.5, .5, .42, .38, 2.2, 'snow')];
    for (let k = 0; k < 6; k++){ const a = k*1.05; s.push(cone(.5 + Math.cos(a)*.2, .45 + Math.sin(a)*.18, .04, .01, 6 + k*3, 10 + k*3, 'ice', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- what grew: roots, fungus, crystal, moss */
  // root-choked wall (2x1): great roots out of the wall, knotting down and splaying over the floor, earth fallen with them
  const roots = (s, sd, W, H) => { const n = Math.round(W*3.5);
    for (let i = 0; i < n; i++){ const x = .12 + (W - .24)*(i + r(sd, i, 1)*.6)/n; let p = [x, .04, H - r(sd, i, 2)*H*.35];
      for (let k = 1; k <= 5; k++){ const q = [Math.min(W - .04, Math.max(.04, x + Math.sin(k*1.3 + i)*.12)), .04 + k*.17, Math.max(.6, p[2] - (H/5)*(.8 + r(sd, i*7 + k, 3)*.4))]; s.push(rod(p, q, Math.max(1, 3.6 - k*.5 - (i % 3)*.4), k % 2 ? 'bark' : 'char')); p = q; } }
    for (let i = 0; i < n; i++) s.push(rod([.1 + (W - .2)*r(sd, i, 4), .02, H*.9], [.1 + (W - .2)*r(sd, i, 5), .1, H*.3], 1, 'gnarl', {noLine: true})); };
  M.dx_rootwall = (v) => { const s = []; roots(s, 151 + v, 2, 30);
    for (let k = 0; k < 6; k++) s.push(dome(.2 + k*.32, .25 + r(151, k, 6)*.5, .16, .14, 1.4 + r(151, k, 7)*2, k % 2 ? 'earth' : 'moss', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a greater root mass (3x1): roots that have broken the wall open, stones pushed out among them
  M.dx_rootwall3 = (v) => { const s = []; roots(s, 157 + v, 3, 36);
    for (let k = 0; k < 5; k++) s.push(blk(.3 + k*.6, .2 + r(157, k, 8)*.3, 4 + r(157, k, 9)*12, .3, .2, 4, r(157, k, 10) - .5, r(157, k, 11) - .5, 'rstone'));
    heap(s, 161 + v, .1, 2.9, .3, .98, 3, 1.5, .5, 'earth', ['rstone2', 'earth'], 6);
    return {w: 3, h: 1, solids: s}; };
  // hanging roots (1x1): roots through a crack overhead, dangling to the floor, a pool of earth beneath
  M.dx_hangroots = () => { const s = [box(.2, .0, 30, .8, .14, 34, 'earth', {noLine: true})];
    for (let k = 0; k < 7; k++){ const x = .22 + k*.09, z = 2 + r(163, k, 1)*14; s.push(rod([x, .08, 32], [x + (r(163, k, 2) - .5)*.2, .3 + r(163, k, 3)*.3, z], .7 + r(163, k, 4)*.6, k % 2 ? 'bark' : 'gnarl', {noLine: true})); }
    s.push(dome(.5, .5, .34, .3, 1.6, 'earth', {noLine: true})); return {w: 1, h: 1, solids: s}; };
  // giant fungus (2x1): a cluster of great toadstools, caps overlapping, gills under them, little ones at their feet
  const shroom = (s, x, y, h, cr, cap, k) => { s.push(cone(x, y, cr*.28, cr*.2, 0, h, 'dx_stem'), ell(x, y, h, cr, cr*.9, Math.max(2, cr*14), cap, {cut: [box(x - cr*1.2, y - cr*1.2, h - 40, x + cr*1.2, y + cr*1.2, h - .2, cap)]}), ell(x, y, h - .1, cr*.9, cr*.8, .8, 'dx_stem', {noLine: true}));
    for (let j = 0; j < 3; j++) s.push(sph(x + Math.cos(j*2.1 + k)*cr*.45, y + Math.sin(j*2.1 + k)*cr*.4, h + cr*9, .7, 'cream', {noLine: true})); };
  M.dx_fungus = (v) => { const s = [], cap = ['dx_capred', 'dx_cappurp', 'ochre', 'dx_capred'][v & 3];
    shroom(s, .55, .45, 26, .4, cap, 1); shroom(s, 1.25, .4, 18, .32, cap, 2); shroom(s, 1.72, .62, 9, .22, cap, 3); shroom(s, .2, .8, 6, .15, cap, 4);
    for (let k = 0; k < 6; k++){ const x = .3 + k*.27, y = .86 + r(165, k, 1)*.08; s.push(cyl(x, y, .02, 0, 1.6, 'dx_stem', {noLine: true}), ell(x, y, 1.8, .05, .05, .8, cap, {noLine: true})); }
    s.push(dome(1, .5, .9, .42, 1, 'earth', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a giant toadstool (1x1)
  M.dx_greatcap = (v) => { const s = [], cap = ['dx_capred', 'dx_cappurp', 'ochre', 'dx_capred'][v & 3]; shroom(s, .5, .45, 20, .38, cap, 5); shroom(s, .2, .84, 5, .13, cap, 6); s.push(dome(.5, .5, .4, .4, .8, 'earth', {noLine: true})); return {w: 1, h: 1, solids: s}; };
  // bracket fungus on a rotten stump (1x1), shelf over shelf
  M.dx_bracketstump = () => { const s = [cone(.5, .45, .3, .26, 0, 12, 'char'), cyl(.5, .45, .26, 12, 12.6, 'bark', {noLine: true})];
    for (let k = 0; k < 6; k++){ const a = .4 + k*.9, z = 2 + k*1.7; s.push(ell(.5 + Math.cos(a)*.3, .45 + Math.sin(a)*.27, z, .14, .12, 1, k % 2 ? 'ochre' : 'dx_stem')); }
    for (let k = 0; k < 4; k++) s.push(rod([.5, .45, 1], [.5 + Math.cos(k*1.6)*.44, .45 + Math.sin(k*1.6)*.42, .4], 1.4, 'char'));
    return {w: 1, h: 1, solids: s}; };
  // glowcaps (1x1): pale mushrooms lit from within on a mossy hump
  M.dx_glowcaps = () => { const s = [dome(.5, .5, .4, .36, 2, 'moss', {noLine: true})];
    for (let k = 0; k < 9; k++){ const x = .2 + r(167, k, 1)*.6, y = .2 + r(167, k, 2)*.6, h = 1.6 + r(167, k, 3)*4, z = Math.max(0, 1.6*(1 - Math.hypot(x - .5, y - .5)*2)); s.push(cyl(x, y, .02, z, z + h, 'dx_stem', {noLine: true}), ell(x, y, z + h, .06 + r(167, k, 4)*.04, .06, 1.1, 'dx_glowcap', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; };
  // a moss stone (1x1): a fallen block grown over, ferns at its foot
  M.dx_mossstone = () => { const s = [blk(.5, .45, 3.6, .6, .5, 7.2, .3, .1, 'rstone'), blk(.5, .45, 7.4, .5, .4, 1.4, .3, .1, 'moss', {noLine: true}), dome(.25, .82, .14, .12, 2, 'moss', {noLine: true})];
    for (let k = 0; k < 5; k++) s.push(rod([.8, .82, 0], [.8 + Math.cos(k*1.2)*.14, .82 + Math.sin(k*1.2)*.1, 4], .7, 'leaf', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // a crystal cluster (2x1): great hexagonal crystals out of a rock mass, glowing at their hearts
  const crystal = (s, x, y, z, L, rr, lean, yaw, m) => { const ux = Math.sin(lean)*Math.cos(yaw), uy = Math.sin(lean)*Math.sin(yaw)*.5, uz = Math.cos(lean), q = [x + ux*L/K, y + uy*L/K, z + uz*L];
    s.push(rod([x, y, z], q, rr, m), cone(q[0], q[1], rr/K*.95, .002, q[2], q[2] + rr*2, m)); };
  M.dx_crystals = (v) => { const s = [], m = v & 1 ? 'dx_crysv' : 'dx_crys', g = v & 1 ? 'dx_vglow' : 'dx_cglow';
    crag(s, 171 + v, .05, 1.95, 6, 'rbasalt', 'dark');
    const C = [[.5, .3, 24, 3.4, .25, 2.4], [.75, .35, 17, 2.6, .5, .8], [1.2, .3, 28, 3.8, .1, 1.2], [1.55, .4, 15, 2.4, .6, .3], [.3, .5, 10, 2, .7, 2.6], [1.0, .6, 9, 1.8, .9, 1.4], [1.75, .65, 8, 1.6, .7, .2]];
    C.forEach(([x, y, L, rr, lean, yaw], k) => crystal(s, x, y, 2, L, rr, lean, yaw, k % 3 === 2 ? g : m));
    for (let k = 0; k < 5; k++) crystal(s, .3 + k*.35, .85, 0, 3 + r(171, k, 1)*3, 1, .8, 1.57 + (r(171, k, 2) - .5), m);
    return {w: 2, h: 1, solids: s}; };
  // a crystal (1x1): one great shard and its brood from a cracked stone
  M.dx_crystal1 = (v) => { const s = [], m = v & 1 ? 'dx_crysv' : 'dx_crys'; s.push(dome(.5, .5, .36, .32, 3, 'rbasalt'));
    crystal(s, .5, .45, 1, 22, 3.6, .15, 1, m); crystal(s, .35, .55, 1, 10, 2, .6, 2.6, v & 1 ? 'dx_vglow' : 'dx_cglow'); crystal(s, .68, .6, 1, 8, 1.8, .7, .4, m); return {w: 1, h: 1, solids: s}; };
  // a split geode (1x1): a boulder cracked open, its hollow lined with crystal
  M.dx_geode = (v) => { const s = [], m = v & 1 ? 'dx_crysv' : 'dx_crys';
    s.push(dome(.42, .5, .34, .34, 10, 'rbasalt', {cut: [UNDER, box(.42, -1, -1, 2, 2, 30, 'stone')]}), ell(.42, .5, 0, .26, .26, 8, m, {cut: [UNDER, box(-1, -1, -1, .43, 2, 30, 'stone')]}));
    s.push(dome(.78, .55, .18, .26, 6, 'rbasalt'));
    for (let k = 0; k < 6; k++) crystal(s, .44, .34 + k*.06, 2 + k, 1.8, .7, 1.4, 0, v & 1 ? 'dx_vglow' : 'dx_cglow');
    return {w: 1, h: 1, solids: s}; };
  // a crystal vein along the wall (3x1): the rock opened in a long seam, crystals out of it at every angle
  M.dx_crystalvein = (v) => { const s = [], m = v & 1 ? 'dx_crysv' : 'dx_crys'; crag(s, 177 + v, 0, 3, 14, 'rbasalt', 'dark');
    for (let k = 0; k < 12; k++){ const x = .15 + k*.23, z = 4 + Math.sin(k*.9)*3 + r(177, k, 1)*5; crystal(s, x, .3, z, 6 + r(177, k, 2)*10, 1.4 + r(177, k, 3)*1.4, .5 + r(177, k, 4)*.6, 1.57 + (r(177, k, 5) - .5)*2, k % 4 === 1 ? (v & 1 ? 'dx_vglow' : 'dx_cglow') : m); }
    scatter(s, 181 + v, .05, 2.95, .6, .98, 10, [m, 'rbasalt'], .8);
    return {w: 3, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the dead: ossuaries, tombs, a throne of bones */
  // ossuary niches: a wall of arched niches, a skull in each, long bones stacked along its foot
  const niches = (s, W, rows, m) => {
    s.push(box(.04, .0, 0, W - .04, .3, 2, m), box(.04, .0, 2, W - .04, .14, 4 + rows*8, m), box(.04, .0, 4 + rows*8, W - .04, .3, 6 + rows*8, m));
    for (let row = 0; row < rows; row++) for (let k = 0; k < W*3; k++){ const x = .2 + k*.32, z = 4 + row*8; if (x > W - .15) continue;
      s.push(box(x - .12, .1, z, x + .12, .16, z + 6, 'dx_void', {noLine: true}), box(x - .15, .14, z - .6, x + .15, .3, z, m, {noLine: true}));
      skull(s, x, .2, z + 1.8, .9); }
    for (let k = 0; k < Math.round(W*9); k++){ const y = .38 + (k % 3)*.05, z = .6 + Math.floor(k/(W*3))*1.1, x = .12 + (k*.37) % (W - .4); bone(s, [x, y, z], [x + .25, y + .02, z], .5); } };
  M.dx_ossuary = (v) => { const s = []; niches(s, 2, 3, ['rstone', 'dark', 'lime', 'rbasalt'][v & 3]); return {w: 2, h: 1, solids: s}; };
  M.dx_ossuary3 = (v) => { const s = []; niches(s, 3, 4, ['rstone', 'dark', 'lime', 'rbasalt'][v & 3]); s.push(box(1.3, .0, 38, 1.7, .3, 41, 'dx_bone')); skull(s, 1.5, .24, 43, 1.4); return {w: 3, h: 1, solids: s}; };
  // a throne of bones (2x1): a seat of skulls and thighbones on a dais, a fan of ribs behind, horns at its crown
  M.dx_bonethrone = (v) => { const s = [];
    s.push(box(.2, .1, 0, 1.8, .95, 3, 'rbasalt'), box(.5, .15, 3, 1.5, .8, 8, 'dx_bone'));      // the dais and the seat's block
    for (let k = 0; k < 4; k++) skull(s, .62 + k*.25, .82, 5.6, 1.1);      // skulls along the seat's front
    for (let k = 0; k < 9; k++){ const a = Math.PI*(.1 + k*.1); bone(s, [1 + Math.cos(a)*.15, .2, 8], [1 + Math.cos(a)*.75, .14, 8 + Math.sin(a)*24], .9); }      // the fan of ribs
    s.push(box(.6, .14, 8, 1.4, .3, 22, 'dx_bone'));
    for (const x of [.5, 1.5]){ s.push(box(x - .08, .2, 8, x + .08, .8, 12, 'dx_bone')); skull(s, x, .7, 13.6, 1.2); }      // the arms, a skull on each
    s.push(rod([.7, .2, 28], [.4, .15, 34], 1.6, 'dx_bone'), rod([1.3, .2, 28], [1.6, .15, 34], 1.6, 'dx_bone')); skull(s, 1, .24, 27, 1.8);
    bones(s, 191 + v, .2, 1.8, .88, .98, 6, 0);
    return {w: 2, h: 1, solids: s}; };
  // upright sarcophagi (3x1): three anthropoid coffins stood against the wall, their painted faces, one lid fallen open
  M.dx_uprightsarc = (v) => { const s = [], m = ['rstone', 'dark', 'marble', 'gold'][v & 3];
    for (let k = 0; k < 3; k++){ const x = .5 + k, open = k === (v % 3);
      s.push(box(x - .3, .05, 0, x + .3, .4, 24, m), ell(x, .22, 26, .26, .17, 5, m));
      if (open){ s.push(box(x - .22, .3, 2, x + .22, .42, 23, 'dx_void', {noLine: true}), blk(x + .1, .76, 1.2, .6, .2, 2.4, .3, 0, m)); skull(s, x, .34, 21, 1); }
      else s.push(ell(x, .42, 22, .14, .05, 3, 'gold'), box(x - .2, .38, 6, x + .2, .42, 14, k % 2 ? 'navy' : 'crimson', {noLine: true}), sph(x - .05, .44, 22.6, .5, 'dx_void', {noLine: true}), sph(x + .05, .44, 22.6, .5, 'dx_void', {noLine: true})); }
    return {w: 3, h: 1, solids: s}; };
  // burial niches (2x1): loculi in two tiers, shrouded dead in them, one fallen out
  M.dx_loculi = (v) => { const s = [], m = ['rstone', 'dark', 'lime', 'rbasalt'][v & 3];
    s.push(box(.04, .0, 0, 1.96, .4, 26, m));
    for (let t = 0; t < 2; t++) for (let k = 0; k < 2; k++){ const x0 = .14 + k*.92, z = 3 + t*11; s.push(box(x0, .3, z, x0 + .8, .42, z + 7, 'dx_void', {noLine: true}));
      if (!(t === 1 && k === v % 2)) s.push(ell(x0 + .4, .36, z + 1.8, .34, .06, 1.8, 'dx_rag', {noLine: true})); }
    s.push(ell(1.2, .72, 1.4, .4, .12, 1.4, 'dx_rag')); skull(s, .74, .74, 1.6, .8);
    return {w: 2, h: 1, solids: s}; };
  // a heap of skulls (1x1)
  M.dx_skullheap = (v) => { const s = [dome(.5, .5, .38, .34, 3, 'dx_bone', {noLine: true})];
    [[.3, .4, 2.4], [.55, .35, 2.6], [.75, .5, 2.2], [.4, .65, 2.2], [.62, .7, 2.2], [.45, .45, 5.6], [.65, .5, 5.2], [.55, .5, 8.6]].forEach(([x, y, z]) => skull(s, x, y, z, 1));
    bones(s, 201 + v, .1, .9, .1, .9, 4, 1); return {w: 1, h: 1, solids: s}; };
  // a dead-cart (1x1): a handcart of the shrouded and their bones
  M.dx_deadcart = () => { const s = [box(.12, .2, 4, .88, .8, 5, 'wood'), box(.12, .2, 5, .16, .8, 9, 'wood'), box(.84, .2, 5, .88, .8, 9, 'wood'), box(.12, .2, 5, .88, .24, 9, 'wood')];
    s.push(cyl(.5, .82, .24, 0, 1, 'oak'), rod([.12, .5, 4.6], [.02, .5, .4], 1, 'wood'), box(.3, .3, 0, .36, .7, 4, 'wood'), box(.64, .3, 0, .7, .7, 4, 'wood'));
    s.push(ell(.5, .5, 7, .32, .24, 3, 'dx_rag')); skull(s, .3, .4, 9.4, .9); bone(s, [.42, .62, 9.6], [.72, .5, 10]);
    return {w: 1, h: 1, solids: s}; };
  // a tomb slab leant against the wall (1x1), its carving worn, broken across
  M.dx_tombslab = (v) => { const s = [], m = ['rstone', 'dark', 'lime', 'marble'][v & 3];
    s.push(blk(.5, .2, 9, .7, .14, 18, 0, -.25, m), blk(.5, .5, 1.2, .5, .5, 2.4, .3, 0, m));
    s.push(blk(.28, .78, 1, .2, .2, 2, .9, .4, m)); return {w: 1, h: 1, solids: s}; };
  // grave candles (1x1): a skull on a heap of melted wax, candles round it, lit (a light)
  M.dx_gravecandles = () => { const s = [dome(.5, .5, .32, .28, 3, 'dx_wax')]; skull(s, .5, .5, 4.6, 1.1);
    for (let k = 0; k < 7; k++){ const a = k*.9, rr = .18 + (k % 2)*.1; candle(s, .5 + Math.cos(a)*rr, .5 + Math.sin(a)*rr*.9, 1.4, 2 + (k*1.7) % 5); }
    return {w: 1, h: 1, solids: s}; };
  // a charnel heap (2x1): bones and skulls tipped against the wall, a shovel in it
  M.dx_charnel = (v) => { const s = []; heap(s, 207 + v, .05, 1.95, .05, .95, 9, .9, .25, 'dx_bone', ['dx_bone'], 2);
    bones(s, 209 + v, .1, 1.9, .1, .95, 18, 1); for (let k = 0; k < 6; k++) skull(s, .3 + k*.27, .3 + r(209, k, 1)*.5, 3 + r(209, k, 2)*4, 1);
    s.push(rod([1.7, .6, 2], [1.8, .7, 14], .7, 'wood'), box(1.65, .55, 0, 1.8, .66, 4, 'iron'));
    return {w: 2, h: 1, solids: s}; };
  // a row of sarcophagi (4x1): two chest tombs end to end, carved, a candle stand between them (a light)
  M.dx_sarcrow = (v) => { const s = [], m = ['rstone', 'dark', 'marble', 'lime'][v & 3];
    for (const x0 of [.08, 2.22]){ s.push(box(x0, .18, 0, x0 + 1.7, .86, 1.4, 'rstone2'), box(x0 + .05, .22, 1.4, x0 + 1.65, .82, 8.6, m), box(x0, .16, 8.6, x0 + 1.7, .88, 10, m), gable(x0 + .02, .2, x0 + 1.68, .84, 10, 11.6, 'x', m));
      for (let k = 0; k < 4; k++) s.push(box(x0 + .2 + k*.38, .82, 2.4, x0 + .38 + k*.38, .84, 7.4, 'dark', {noLine: true})); }
    s.push(box(1.88, .4, 0, 2.12, .64, 1, 'iron'), cyl(2, .52, .03, 1, 14, 'iron'), cyl(2, .52, .12, 14, 14.6, 'iron')); candle(s, 1.94, .52, 14.6, 2.4); candle(s, 2.06, .5, 14.6, 1.6);
    return {w: 4, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- worship and its darker kin */
  // a ritual arc (3x1): standing stones in a half ring against the wall, chalk rings on the floor, candles between (a light)
  M.dx_ritualarc = (v) => { const s = [], m = v & 1 ? 'basalt' : 'rstone';
    s.push(ell(1.5, .3, .1, 1.3, .6, .2, 'cream', {noLine: true, noShadow: true, cut: [ell(1.5, .3, .1, 1.18, .52, 2, 'cream'), box(-1, -1, -1, 4, .02, 2, 'cream')]}), ell(1.5, .3, .15, .7, .32, .2, v & 2 ? 'dx_blood' : 'cream', {noLine: true, noShadow: true, cut: [ell(1.5, .3, .1, .62, .27, 2, 'cream'), box(-1, -1, -1, 4, .02, 2, 'cream')]}));
    for (let k = 0; k < 5; k++){ const a = Math.PI*(k/4), x = 1.5 + Math.cos(a)*1.24, y = .12 + Math.sin(a)*.56, h = 10 + (k % 2 ? 4 : 8) + r(211, k, 1)*3;
      s.push(box(x - .1, y - .07, 0, x + .1, y + .07, h, m), cone(x, y, .1, .03, h, h + 2, m)); }
    for (let k = 0; k < 4; k++){ const a = Math.PI*((k + .5)/4); candle(s, 1.5 + Math.cos(a)*1.0, .12 + Math.sin(a)*.46, 0, 2 + k % 2); }
    s.push(box(1.3, .02, 0, 1.7, .22, 6, m), box(1.36, .2, 6, 1.64, .24, 6.2, 'dx_blood', {noLine: true}));      // the stone they bled upon
    return {w: 3, h: 1, solids: s}; };
  // a ritual stone (1x1): a carved menhir, its sigils cut deep, blood run down it, a bowl at its foot
  M.dx_ritualstone = (v) => { const s = [], m = v & 1 ? 'basalt' : 'rstone'; s.push(blk(.5, .4, 11, .4, .3, 22, 0, .06, m), cone(.5, .4, .14, .02, 22, 26, m));
    for (let k = 0; k < 3; k++) s.push(box(.42, .54, 7 + k*5, .58, .57, 9 + k*5, 'dx_void', {noLine: true}));
    s.push(box(.46, .55, 2, .5, .58, 14, 'dx_blood', {noLine: true}), cone(.5, .78, .14, .16, 0, 2, 'dark'), ell(.5, .78, 2, .1, .1, .2, 'dx_blood', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // a sacrificial slab (2x1): a long black stone, its blood channel, chains at either end, a bowl beneath
  M.dx_sacrifice = (v) => { const s = [], m = v & 1 ? 'basalt' : 'dark';
    s.push(box(.2, .22, 0, 1.8, .78, 2, 'rstone2'), box(.3, .28, 2, 1.7, .72, 9, m), box(.18, .18, 9, 1.82, .82, 10.6, m), box(.3, .48, 10.6, 1.7, .52, 10.8, 'dx_blood', {noLine: true}));
    for (const x of [.3, 1.7]) chain(s, [x, .3, 10.8], [x, .7, 10.8, 1.5], 5);
    s.push(cone(1, .9, .08, .1, 0, 2, 'iron'), ell(1, .9, 2, .07, .07, .2, 'dx_blood', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a horned idol (1x1): a squat god of dark stone on a block, horns, a gaping mouth, offerings of bone
  M.dx_idol = (v) => { const s = [], m = ['basalt', 'dark', 'bronze', 'rbasalt'][v & 3];
    s.push(box(.2, .2, 0, .8, .8, 5, 'rstone2'), ell(.5, .5, 11, .26, .22, 7, m), sph(.5, .5, 20, 4.2, m), sph(.5, .64, 19, 1.6, 'dx_void', {noLine: true}));
    s.push(rod([.36, .5, 22], [.2, .5, 27], 1.4, 'dx_bone'), rod([.64, .5, 22], [.8, .5, 27], 1.4, 'dx_bone'), rod([.2, .5, 27], [.24, .5, 30], 1, 'dx_bone'), rod([.8, .5, 27], [.76, .5, 30], 1, 'dx_bone'));
    skull(s, .3, .88, 1.4, .7); bones(s, 217 + v, .5, .9, .86, .98, 3, 0);
    return {w: 1, h: 1, solids: s}; };
  // a standing brazier (1x1): an iron bowl on three legs, burning (a light)
  M.dx_brazier = () => { const s = [];
    for (let k = 0; k < 3; k++){ const a = k*2.1 + .3; s.push(rod([.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.26, 0], [.5 + Math.cos(a)*.14, .5 + Math.sin(a)*.12, 12], 1, 'iron')); }
    s.push(cone(.5, .5, .2, .3, 12, 15, 'iron'), cyl(.5, .5, .25, 14.4, 15.2, 'ember', {noLine: true, noShadow: true})); flame(s, .5, .5, 15, .16, 7);
    return {w: 1, h: 1, solids: s}; };
  // a fire bowl (1x1): a broad stone bowl low on the floor, its coals glowing (a light)
  M.dx_firebowl = (v) => { const s = [cone(.5, .5, .24, .4, 0, 5, v & 1 ? 'basalt' : 'rstone'), cyl(.5, .5, .34, 4.6, 5.2, 'ember', {noLine: true, noShadow: true})];
    for (let k = 0; k < 4; k++) s.push(rod([.5 + Math.cos(k*1.6)*.24, .5 + Math.sin(k*1.6)*.2, 5.4], [.5 - Math.cos(k*1.6)*.1, .5 - Math.sin(k*1.6)*.1, 6.6], .8, 'char', {noLine: true}));
    flame(s, .5, .5, 5, .2, 6); return {w: 1, h: 1, solids: s}; };
  // a torch on its iron stand (1x1), burning (a light)
  M.dx_torchstand = () => { const s = [cyl(.5, .5, .14, 0, .8, 'iron'), cyl(.5, .5, .03, .8, 18, 'iron'), cone(.5, .5, .04, .08, 18, 21, 'iron'), cyl(.5, .5, .05, 20, 23, 'char')]; flame(s, .5, .5, 23, .07, 5); return {w: 1, h: 1, solids: s}; };
  // a candle tree (1x1): an iron tree of a dozen candles, wax run down it to a heap (a light)
  M.dx_candletree = () => { const s = [dome(.5, .5, .24, .22, 2, 'dx_wax'), cyl(.5, .5, .03, 0, 16, 'iron')];
    for (let t = 0; t < 3; t++) for (let k = 0; k < 4; k++){ const a = k*1.57 + t*.6, rr = .3 - t*.08, z = 8 + t*4; s.push(rod([.5, .5, z - 1.4], [.5 + Math.cos(a)*rr, .5 + Math.sin(a)*rr*.9, z], .45, 'iron', {noLine: true})); candle(s, .5 + Math.cos(a)*rr, .5 + Math.sin(a)*rr*.9, z, 1.6); }
    candle(s, .5, .5, 16, 2); return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the cruel: cages, chains, the rack */
  const cageAt = (s, x, y, z, h, rr) => { for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2; s.push(rod([x + Math.cos(a)*rr, y + Math.sin(a)*rr*.9, z], [x + Math.cos(a)*rr, y + Math.sin(a)*rr*.9, z + h], .4, 'iron', {noLine: true})); }
    s.push(cyl(x, y, rr, z - .4, z + .2, 'iron'), cone(x, y, rr, .02, z + h, z + h + 3, 'iron')); };
  // a gibbet (1x1): an iron cage hung from a post's arm, bones in it
  M.dx_gibbet = () => { const s = [box(.12, .12, 0, .3, .3, 34, 'oak'), box(.06, .06, 0, .36, .36, 2, 'rstone'), rod([.21, .21, 33], [.72, .5, 33], 1.4, 'oak'), rod([.21, .21, 26], [.5, .36, 32], 1, 'oak')];
    s.push(rod([.66, .5, 33], [.66, .5, 29], .4, 'iron', {noLine: true})); cageAt(s, .66, .52, 14, 12, .2); skull(s, .66, .52, 15.6, .9); bone(s, [.6, .48, 14.6], [.72, .58, 15.2]);
    return {w: 1, h: 1, solids: s}; };
  // two cages (2x1): man-high cages of bars on the floor, straw in them, a bowl
  M.dx_cagerow = () => { const s = [];
    for (const x0 of [.06, 1.06]){ s.push(box(x0, .1, 0, x0 + .88, .9, 1.2, 'iron'), box(x0, .1, 22, x0 + .88, .9, 23.4, 'iron'));
      for (let k = 0; k < 7; k++){ const x = x0 + .04 + k*.133; s.push(box(x - .015, .86, 1.2, x + .015, .9, 22, 'iron', {noLine: true}), box(x - .015, .1, 1.2, x + .015, .14, 22, 'iron', {noLine: true})); }
      for (const y of [.36, .62]) s.push(box(x0, y - .015, 1.2, x0 + .04, y + .015, 22, 'iron', {noLine: true}), box(x0 + .84, y - .015, 1.2, x0 + .88, y + .015, 22, 'iron', {noLine: true}));
      s.push(dome(x0 + .44, .5, .3, .3, 1.8, 'straw', {noLine: true})); }
    skull(s, .4, .4, 2.6, .8); s.push(cone(1.3, .4, .08, .1, 1.2, 2.2, 'wood'));
    return {w: 2, h: 1, solids: s}; };
  // wall chains (1x1): two manacles on chains from rings in the wall (look 1: a skeleton slumped in them)
  M.dx_wallchains = (v) => { const s = [];
    for (let k = 0; k < 6; k++){ const x0 = .14 + (k % 2)*.36 + (r(311, k, 1) - .5)*.06, z0 = Math.floor(k/2)*8 + (r(311, k, 2) - .5)*1.4; s.push(box(x0, 0, Math.max(0, z0), x0 + .34 + r(311, k, 3)*.04, .05 + r(311, k, 4)*.03, z0 + 7.6, k % 3 ? 'dark' : 'rbasalt', {noLine: true})); }      // the wall's dressed stones it hangs from, each its own
    for (const x of [.28, .72]){ s.push(cyl(x, .1, .06, 20.4, 22, 'iron'), cyl(x, .12, .07, 21, 21.6, 'iron', {cut: [cyl(x, .12, .04, 20, 23, 'iron')]})); chain(s, [x, .12, 21], [x + (x < .5 ? .08 : -.08), .22, 13, 1], 7); s.push(cyl(x + (x < .5 ? .08 : -.08), .24, .08, 11.6, 13.6, 'iron', {cut: [cyl(x + (x < .5 ? .08 : -.08), .24, .05, 11, 14, 'iron')]})); }      // rings, chains and the open manacles
    if (v & 1){ skull(s, .5, .3, 12, 1.1); s.push(box(.42, .14, 3, .58, .3, 10, 'dx_rag'), rod([.36, .22, 13], [.44, .26, 10], .6, 'dx_bone'), rod([.64, .22, 13], [.56, .26, 10], .6, 'dx_bone')); bone(s, [.4, .5, 1], [.48, .8, 1]); bone(s, [.6, .5, 1], [.62, .82, 1.4]); }
    return {w: 1, h: 1, solids: s}; };
  // a row of shackles (2x1): a beam on the wall with chains and collars, a bench under it
  M.dx_shackles = () => { const s = [box(.04, .02, 20, 1.96, .12, 22.4, 'oak'), box(.1, .3, 4, 1.9, .7, 5, 'oak')];
    for (const x of [.2, 1.8]) s.push(box(x - .06, .34, 0, x + .06, .66, 4, 'oak', {noLine: true}));
    for (let k = 0; k < 4; k++){ const x = .3 + k*.47; chain(s, [x, .12, 21], [x, .26, 10, 1], 6); s.push(cyl(x, .28, .07, 8.6, 10, 'iron', {cut: [cyl(x, .28, .04, 8, 11, 'iron')]})); }
    return {w: 2, h: 1, solids: s}; };
  // a torture rack (2x1): a long frame with rollers at its ends, their spoked windlasses, ropes, the board between
  M.dx_rack = () => { const s = [];
    for (const x of [.15, 1.85]) for (const y of [.25, .75]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, 8, 'oak'));
    s.push(box(.1, .2, 6, 1.9, .3, 7.4, 'oak'), box(.1, .7, 6, 1.9, .8, 7.4, 'oak'), box(.3, .3, 6.4, 1.7, .7, 7, 'wood'));
    for (const x of [.15, 1.85]){ s.push(rod([x, .2, 8.6], [x, .8, 8.6], 1.8, 'oak')); for (let k = 0; k < 4; k++){ const a = k*1.57 + .4; s.push(rod([x, .86, 8.6], [x, .86, 8.6 + Math.sin(a)*4], .6, 'wood', {noLine: true}), rod([x, .86, 8.6], [x + Math.cos(a)*.16, .86, 8.6], .6, 'wood', {noLine: true})); } }
    for (const y of [.42, .58]) s.push(rod([.15, y, 8.6], [.6, y, 7.4], .4, 'rope', {noLine: true}), rod([1.85, y, 8.6], [1.4, y, 7.4], .4, 'rope', {noLine: true}));
    s.push(cyl(.6, .5, .05, 7, 7.8, 'iron'), cyl(1.4, .5, .05, 7, 7.8, 'iron'), box(.9, .46, 7, 1.1, .54, 7.2, 'dx_blood', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // the pillory (1x1): a board on its post, holes for head and hands
  M.dx_pillory = () => { const s = [box(.44, .4, 0, .56, .52, 16, 'oak'), box(.36, .32, 0, .64, .6, 1, 'oak'), box(.14, .42, 14, .86, .52, 19, 'wood')];
    for (const [x, rr] of [[.26, .05], [.5, .08], [.74, .05]]) s.push(cyl(x, .47, rr, 15.4, 17.8, 'dx_void', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // an iron maiden (1x1): a figure-shaped iron case against the wall, its door ajar on spikes
  M.dx_ironmaiden = () => { const s = [box(.2, .04, 0, .8, .4, 22, 'iron'), ell(.5, .22, 24, .26, .18, 4, 'iron'), box(.38, .36, 18, .62, .42, 22, 'rust', {noLine: true}), sph(.44, .42, 20, .5, 'dx_void', {noLine: true}), sph(.56, .42, 20, .5, 'dx_void', {noLine: true})];
    s.push(obox([.84, .58, 11], [.6, .8, 0], [-.8, .6, 0], [0, 0, 1], 6, .8, 11, 'iron'));
    for (let k = 0; k < 6; k++) s.push(rod([.8, .56 + (k % 2)*.06, 4 + k*3], [.72, .62 + (k % 2)*.06, 4 + k*3], .5, 'steel', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the forgotten: shelves, webs, rot */
  const webShelf = (s, sd, W) => {
    for (let k = 0; k <= W; k++) s.push(box(Math.max(.04, k - .04), .04, 0, Math.min(W - .04, k + .04), .46, 30, 'oak'));
    for (let t = 0; t < 4; t++){ const z = 2 + t*7; s.push(box(.06, .04, z, W - .06, .46, z + .8, 'oak'));
      for (let k = 0; k < W*5; k++){ const x = .14 + k*.19, w = r(sd, t*20 + k, 1); if (w < .22 || x > W - .1) continue;
        if (w < .55) s.push(cyl(x, .26, .06 + r(sd, t*20 + k, 2)*.03, z + .8, z + 3 + r(sd, t*20 + k, 3)*3, ['clay', 'dx_wax', 'lampglass', 'leather'][k % 4], {noLine: true}));
        else if (w < .8) s.push(box(x - .05, .12, z + .8, x + .03, .4, z + 5 + r(sd, t*20 + k, 4)*1, ['russet', 'navy', 'olive', 'leather'][k % 4], {noLine: true}));
        else s.push(box(x - .08, .14, z + .8, x + .08, .38, z + 3.2, 'wood', {noLine: true})); } }
    for (let k = 0; k < W*2; k++){ const x = .3 + k*.48; s.push(rod([x - .25, .44, 29.6], [x + .2, .46, 22], .25, 'dx_web', {noLine: true, noShadow: true}), rod([x + .25, .44, 29.6], [x - .1, .47, 24], .25, 'dx_web', {noLine: true, noShadow: true}), rod([x - .3, .46, 26], [x + .3, .46, 26.4], .2, 'dx_web', {noLine: true, noShadow: true})); }
    s.push(ell(W - .2, .4, 27, .16, .06, 2.4, 'dx_web', {noLine: true, noShadow: true})); };
  // a cobwebbed shelf (2x1): tall shelves of jars, books and boxes, webs from post to post
  M.dx_webshelf = (v) => { const s = []; webShelf(s, 221 + v, 2); scatter(s, 223 + v, .1, 1.9, .6, .95, 4, ['clay', 'dx_web'], .7); return {w: 2, h: 1, solids: s}; };
  // a cobwebbed shelf (1x1)
  M.dx_webshelf1 = (v) => { const s = []; webShelf(s, 227 + v, 1); return {w: 1, h: 1, solids: s}; };
  // a scroll rack (1x1): pigeonholes of rotted scrolls, one unrolled on the floor
  M.dx_scrollrack = () => { const s = [box(.08, .04, 0, .92, .4, 26, 'oak')];
    for (let t = 0; t < 5; t++) for (let k = 0; k < 4; k++){ const x = .17 + k*.22, z = 2 + t*4.8; s.push(box(x - .08, .36, z, x + .08, .42, z + 4, 'dx_void', {noLine: true})); if (r(229, t*5 + k, 1) < .7) s.push(cyl(x - .03, .43, .03, z + .5, z + 1.2, 'cream', {noLine: true}), cyl(x + .03, .44, .03, z + .5, z + 1.2, 'cream', {noLine: true})); }
    s.push(rod([.3, .8, .4], [.7, .85, .4], .7, 'cream', {noLine: true}), box(.32, .55, 0, .68, .8, .2, 'cream', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // a great web (1x1): a corner web from a broken chair to the wall, wrapped things hanging in it
  M.dx_greatweb = () => { const s = [blk(.6, .6, 3, .4, .4, .7, .3, .5, 'wood'), rod([.4, .4, 0], [.42, .44, 6], .8, 'wood'), rod([.8, .7, 0], [.78, .7, 2.6], .8, 'wood')];
    for (let k = 0; k < 7; k++){ const a = k*.24; s.push(rod([.05, .05, 28 - k*2], [.55 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 4 + k*2], .25, 'dx_web', {noLine: true, noShadow: true})); }
    for (let k = 0; k < 5; k++) s.push(rod([.2 + k*.1, .1 + k*.08, 22 - k*3], [.5 + k*.06, .6, 6 + k*2], .2, 'dx_web', {noLine: true, noShadow: true}));
    s.push(ell(.3, .25, 16, .06, .06, 3, 'dx_web'), ell(.45, .4, 11, .05, .05, 2.4, 'dx_web'));
    return {w: 1, h: 1, solids: s}; };
  // rotten crates (2x1): a stack fallen in, staves split, a sack gone to dust
  M.dx_rotcrates = () => { const s = [];
    s.push(box(.1, .15, 0, .6, .65, 5, 'wood'), blk(.55, .45, 7, .5, .5, 4.4, .4, .3, 'wood'), box(1.2, .2, 0, 1.75, .75, 4.4, 'wood'), blk(1.45, .48, 6.6, .44, .4, 3.4, -.3, -.5, 'grey'));
    for (let k = 0; k < 5; k++) s.push(blk(.7 + r(231, k, 1)*.6, .74 + r(231, k, 2)*.2, .4, .36, .05, .5, r(231, k, 3)*3, 0, 'wood', {noLine: true}));
    s.push(dome(.9, .78, .26, .16, 1.6, 'burlap', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // spider's eggs (1x1): sacs of silk in a clump against the wall, one burst
  M.dx_spidereggs = () => { const s = []; for (let k = 0; k < 7; k++) s.push(ell(.25 + r(233, k, 1)*.5, .2 + r(233, k, 2)*.4, 3 + r(233, k, 3)*8, .12, .1, 3, 'dx_web'));
    s.push(rod([.1, .05, 20], [.4, .3, 10], .2, 'dx_web', {noLine: true, noShadow: true}), rod([.9, .05, 22], [.6, .3, 9], .2, 'dx_web', {noLine: true, noShadow: true}), ell(.6, .72, 1.6, .12, .1, 1.6, 'dx_slime', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the lairs: nests, ribs, the gnawed */
  // a lair's nest of bones: a ring of bones, hide and straw, a hollow in its middle, skulls at its rim
  const boneNest = (s, sd, W) => { const cx = W/2;
    for (let k = 0; k < W*12; k++){ const a = k/(W*12)*Math.PI*2, x = cx + Math.cos(a)*W*.4, y = .5 + Math.sin(a)*.34; bone(s, [x - Math.sin(a)*.1, y + Math.cos(a)*.06, 1.4 + (k % 3)*1.1], [x + Math.sin(a)*.1, y - Math.cos(a)*.06, 1.8 + (k % 2)*1.1], .7); }
    s.push(dome(cx, .5, W*.44, .4, 2.6, 'straw', {noLine: true}), dome(cx, .5, W*.3, .26, 1.4, 'mane', {noLine: true}));
    for (let k = 0; k < W*2; k++) skull(s, .3 + k*(W - .6)/(W*2 - 1), k % 2 ? .8 : .18, 4.4, 1.1);
    bones(s, sd, .1, W - .1, .1, .95, W*5, 0); };
  M.dx_bonenest = (v) => { const s = []; boneNest(s, 237 + v, 2); return {w: 2, h: 1, solids: s}; };
  M.dx_bonenest3 = (v) => { const s = []; boneNest(s, 239 + v, 3); s.push(ell(1.5, .5, 4, .2, .16, 3.4, 'cream'), ell(1.3, .56, 3.6, .17, .14, 3, 'cream'), ell(1.66, .58, 3.4, .16, .13, 2.8, 'cream')); return {w: 3, h: 1, solids: s}; };
  // a beast's ribs (2x1): a great ribcage on its side against the wall, the spine along the floor, a horned skull
  M.dx_greatribs = () => { const s = [];
    for (let k = 0; k < 13; k++) s.push(sph(.15 + k*.12, .22, 1.6, 1.8, 'dx_bone', {noLine: true}));
    for (let k = 0; k < 7; k++){ const x = .3 + k*.18, h = 20 - Math.abs(k - 3)*2.5; s.push(rod([x, .22, 1.6], [x + .05, .3, h*.7], 1.3, 'dx_bone'), rod([x + .05, .3, h*.7], [x + .1, .66, h], 1.1, 'dx_bone'), rod([x + .1, .66, h], [x + .12, .88, h*.5], .9, 'dx_bone')); }
    s.push(ell(1.74, .6, 4, .2, .26, 4, 'dx_bone'), rod([1.74, .5, 7], [1.9, .2, 14], 1.4, 'dx_bone'), rod([1.74, .7, 7], [1.92, .9, 13], 1.4, 'dx_bone'), sph(1.8, .74, 5, .8, 'dx_void', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a beast's skull (1x1): long-jawed, horned, half sunk in the earth
  M.dx_beastskull = () => { const s = [dome(.5, .5, .42, .34, 1.2, 'earth', {noLine: true}), ell(.4, .45, 4, .24, .22, 5, 'dx_bone'), ell(.7, .55, 2.6, .2, .12, 2.6, 'dx_bone'), sph(.42, .62, 5, 1.1, 'dx_void', {noLine: true})];
    for (let k = 0; k < 4; k++) s.push(cone(.6 + k*.07, .64, .02, .004, .4, 2, 'cream', {noLine: true}));
    s.push(rod([.3, .3, 7], [.12, .2, 12], 1.6, 'dx_bone'), rod([.12, .2, 12], [.16, .1, 15], 1, 'dx_bone'));
    return {w: 1, h: 1, solids: s}; };
  // a gnawed carcass (1x1): a haunch stripped to the bone on its hide
  M.dx_carcass = (v) => { const s = [ell(.5, .55, 1, .36, .3, 1.2, v & 1 ? 'mane' : 'leather', {noLine: true, cut: [UNDER]}), ell(.45, .5, 3, .22, .14, 2.6, 'crimson')];
    bone(s, [.3, .45, 3.4], [.78, .6, 4.4], .9); bone(s, [.55, .3, 2], [.8, .2, 2.4], .7); s.push(ell(.6, .72, .4, .14, .1, .4, 'dx_blood', {noLine: true, noShadow: true}));
    return {w: 1, h: 1, solids: s}; };
  // a clawed rock (1x1): a boulder scored deep by claws, its grit beneath
  M.dx_clawrock = (v) => { const s = [dome(.5, .45, .4, .36, 13, 'rbasalt'), dome(.75, .72, .18, .16, 4, 'rbasalt')];
    for (let k = 0; k < 4; k++) s.push(blk(.36 + k*.08, .76 - k*.02, 8, .03, .04, 7, 0, .5, 'dx_void', {noLine: true, noShadow: true}));
    scatter(s, 241 + v, .1, .9, .82, .98, 5, ['rbasalt'], .7); return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the caves' own stone */
  const spire = (s, x, y, h, rr, m) => { s.push(cone(x, y, rr, rr*.18, 0, h, m), cone(x, y, rr*.18, .005, h, h + 2.5, m), ell(x, y, 0, rr*1.15, rr, h*.2, m, {noLine: true, cut: [UNDER]})); };
  // a stalagmite cluster (2x1): spires of dripstone at many heights, joined at their roots
  M.dx_stalagmites = (v) => { const s = [], m = v & 1 ? 'rstone' : 'lime';
    crag(s, 251 + v, 0, 2, 8, 'rbasalt', m);
    [[.3, .4, 24, .2], [.6, .35, 30, .24], [.95, .55, 14, .17], [1.3, .4, 22, .2], [1.65, .5, 12, .15], [.45, .75, 8, .12], [1.15, .82, 6, .1], [1.8, .8, 5, .09]].forEach(([x, y, h, rr], k) => spire(s, x + (r(251, k, 1) - .5)*.06, y, h*(.85 + r(251, k, 2)*.3), rr, k % 3 ? m : 'rstone2'));
    return {w: 2, h: 1, solids: s}; };
  // a flowstone curtain (2x1): stone poured down the wall in folds, its foot a rimstone pool
  M.dx_flowstone = (v) => { const s = [], m = v & 1 ? 'lime' : 'ochre';
    for (let k = 0; k < 9; k++){ const x = .15 + k*.21, h = 20 + Math.sin(k*1.1)*8 + r(253, k, 1)*6; s.push(ell(x, .1, h/2, .13, .12, h/2 + 2, k % 2 ? m : 'lime', {cut: [UNDER]})); icicle(s, x, .2, h*.5, 3 + r(253, k, 2)*4, .05, m); }
    s.push(ell(1, .62, .3, .7, .24, .5, 'dx_pool', {noLine: true, noShadow: true}));
    for (let k = 0; k < 10; k++){ const a = Math.PI*(k/9), x = 1 + Math.cos(a)*.76, y = .58 + Math.sin(a)*.32; s.push(sph(x, y, .8, 1.3 + r(253, k, 3), 'lime', {noLine: true})); }
    return {w: 2, h: 1, solids: s}; };
  // fallen boulders (2x1): great stones come down from the roof, one split, grit round them
  M.dx_boulders = (v) => { const s = [], m = ['rbasalt', 'rstone', 'spoil', 'searock'][v & 3];
    s.push(dome(.5, .45, .42, .4, 15, m), dome(1.3, .4, .4, .34, 11, m, {cut: [UNDER, box(1.28, -1, -1, 1.33, 2, 40, m)]}), dome(1.75, .72, .2, .2, 6, m), dome(.95, .8, .18, .16, 4, m));
    scatter(s, 261 + v, .05, 1.95, .72, .98, 12, [m, 'mortar'], .9); return {w: 2, h: 1, solids: s}; };
  // a cave column (1x1): stalactite and stalagmite met in one, waisted, ragged
  M.dx_cavecolumn = (v) => { const s = [], m = v & 1 ? 'rstone' : 'lime'; s.push(cone(.5, .5, .34, .1, 0, 18, m), cone(.5, .5, .1, .3, 18, 36, m), dome(.5, .5, .44, .4, 3, m));
    for (let k = 0; k < 4; k++){ const a = k*1.6; s.push(ell(.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.16, 8 + k*5, .1, .09, 5, k % 2 ? m : 'rstone2', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; };
  // a rock shelf (3x1): an outcrop of the cave's own rock along the wall, ledges at knee and chest, loose stones on them
  M.dx_rockshelf = (v) => { const s = [], m = ['rbasalt', 'rstone', 'searock', 'spoil'][v & 3]; crag(s, 271 + v, 0, 3, 22, m, 'dark');
    for (let k = 0; k < 6; k++) s.push(ell(.25 + k*.5, .36, 6 + (k % 2)*10, .26, .22, 2.4, m));
    scatter(s, 277 + v, .05, 2.95, .55, .98, 12, [m], .8); return {w: 3, h: 1, solids: s}; };
  // a drip pool (1x1): a stalagmite stub in a rimmed puddle
  M.dx_drippool = () => { const s = [ell(.5, .55, .2, .36, .32, .3, 'dx_pool', {noLine: true, noShadow: true})];
    for (let k = 0; k < 9; k++){ const a = k*.7; s.push(sph(.5 + Math.cos(a)*.36, .55 + Math.sin(a)*.32, .6, 1 + r(281, k, 1)*.6, 'lime', {noLine: true})); }
    spire(s, .35, .3, 8, .12, 'lime'); return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the forges and the deep smiths' leavings */
  // a crucible on its stand (1x1), the metal in it still glowing
  M.dx_crucible = () => { const s = [box(.2, .2, 0, .8, .8, 4, 'rstone'), cone(.5, .5, .2, .28, 4, 10, 'clay'), cyl(.5, .5, .24, 9.4, 10, 'ember', {noLine: true, noShadow: true}), rod([.24, .5, 9], [.06, .5, 12], .7, 'iron')];
    return {w: 1, h: 1, solids: s}; };
  // a slag heap (2x1): glassy clinker tipped out in ragged lumps, a few still glowing, a rake
  M.dx_slagheap = (v) => { const s = []; heap(s, 283 + v, 0, 2, 0, 1, 9, .9, .3, 'slag', ['slag', 'slagrust', 'rbasalt'], 14);
    for (let k = 0; k < 3; k++) s.push(sph(.5 + k*.5, .6 + r(283, k, 1)*.2, 2 + r(283, k, 2)*2, 1, 'ember', {noLine: true}));
    s.push(rod([1.6, .5, 1], [1.88, .9, 12], .6, 'wood'), box(1.48, .36, 0, 1.74, .5, 1.4, 'iron'));
    return {w: 2, h: 1, solids: s}; };
  // a forge's bellows (1x1): great leather bellows on a frame, their pole up to a rocker
  M.dx_bellows = () => { const s = [box(.12, .2, 0, .88, .8, 4, 'oak'), ell(.5, .5, 7, .32, .26, 3, 'leather'), box(.16, .26, 9, .84, .74, 10, 'oak'), cone(.9, .5, .06, .02, 6, 7, 'iron')];
    s.push(box(.46, .1, 0, .54, .18, 24, 'oak'), rod([.5, .14, 24], [.5, .7, 22], .9, 'oak'), rod([.5, .7, 22], [.5, .6, 10], .4, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // ingot moulds (2x1): a long stone casting bed, its moulds, ingots cooling in some, a ladle
  M.dx_ingotmoulds = () => { const s = [box(.1, .2, 0, 1.9, .8, 5, 'rstone'), box(.12, .22, 5, 1.88, .78, 5.6, 'dark', {noLine: true})];
    for (let k = 0; k < 6; k++){ const x = .25 + k*.27; s.push(box(x - .1, .36, 5, x + .1, .64, 5.7, 'dx_void', {noLine: true})); if (k % 3 !== 2) s.push(box(x - .08, .38, 5.2, x + .08, .62, 6.4, k % 2 ? 'gold' : 'ember')); }
    s.push(rod([1.6, .9, 1], [1.9, .95, 1.2], .7, 'iron'), cone(1.5, .88, .08, .1, .2, 1.6, 'iron'));
    return {w: 2, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- the north's own */
  // a rune cairn (1x1): stones piled to the waist, a rune slab set on top
  M.dx_runecairn = (v) => { const s = []; heap(s, 291 + v, .1, .9, .1, .9, 9, .5, .5, 'rstone2', ['rstone', 'searock'], 8);
    s.push(blk(.5, .45, 15, .3, .1, 14, 0, 0, 'searock'), box(.44, .5, 11, .56, .51, 19, 'blue', {noLine: true}), ell(.5, .5, 8.6, .2, .14, 1.4, 'snow', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // a whale's skull (2x1): the great bowed jaws and the braincase on the shingle, weed on it
  M.dx_whaleskull = (v) => { const s = [dome(.5, .45, .42, .38, 11, 'dx_bone'), sph(.6, .78, 6, 1.4, 'dx_void', {noLine: true})];
    s.push(rod([.8, .3, 4], [1.5, .25, 2.6], 3.4, 'dx_bone'), rod([1.5, .25, 2.6], [1.9, .3, 1.6], 2.8, 'dx_bone'), rod([.8, .72, 4], [1.5, .78, 2.6], 3.2, 'dx_bone'), rod([1.5, .78, 2.6], [1.88, .72, 1.6], 2.6, 'dx_bone'));
    s.push(dome(.3, .3, .18, .14, 9, 'dx_slime', {noLine: true})); scatter(s, 297 + v, .05, 1.95, .1, .98, 10, ['searock', 'flint'], .7);
    return {w: 2, h: 1, solids: s}; };
  // a fallen star's crater edge (2x1): a rock ring thrown up ragged, black glass in it, a shard still glowing
  M.dx_starcrater = (v) => { const s = [];
    for (let k = 0; k < 14; k++){ const a = Math.PI*(k/13), x = 1 + Math.cos(a)*.84, y = .12 + Math.sin(a)*.7; s.push(blk(x, y, 2 + r(299, k, 1)*3, .14 + r(299, k, 2)*.08, .1, 4 + r(299, k, 3)*6, a, .5, k % 2 ? 'rbasalt' : 'slag')); }
    s.push(ell(1, .2, .1, .6, .36, .2, 'dx_void', {noLine: true, noShadow: true}));
    crystal(s, .9, .3, 0, 12, 2.6, .4, .6, 'dx_vglow'); crystal(s, 1.2, .35, 0, 7, 2, .7, 2.2, 'slag'); crystal(s, .7, .45, 0, 5, 1.6, .8, 2.9, 'slag');
    return {w: 2, h: 1, solids: s}; };
  // an amber root (1x1): a root knot gone hard with sap, amber beads lit within
  M.dx_amberroot = () => { const s = [];
    for (let i = 0; i < 3; i++){ let p = [.25 + i*.25, .05, 26 - i*4]; for (let k = 1; k <= 4; k++){ const q = [.25 + i*.25 + Math.sin(k + i)*.12, .05 + k*.18, Math.max(.6, 26 - i*4 - k*6.5)]; s.push(rod(p, q, 3 - k*.5, k % 2 ? 'gnarl' : 'bark')); p = q; } }
    s.push(ell(.5, .3, 14, .12, .08, 3.4, 'dx_amber'), sph(.3, .5, 6, 1.6, 'dx_amber'), dome(.5, .6, .36, .3, 1.4, 'earth', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  // an ice throne (2x1): a seat hewn from blue ice on steps of it, spikes at its back, rime on its arms
  M.dx_icethrone = () => { const s = [box(.3, .12, 0, 1.7, .88, 1.6, 'dx_ice'), box(.5, .15, 2, 1.5, .8, 8, 'ice'), box(.6, .1, 8, 1.4, .3, 24, 'ice')];
    for (let k = 0; k < 9; k++) s.push(dome(.22 + k*.195 + (r(303, k, 1) - .5)*.06, .3 + r(303, k, 2)*.55, .14 + r(303, k, 3)*.07, .16 + r(303, k, 4)*.08, 1.6 + r(303, k, 5)*1.8, k % 3 ? 'dx_ice' : 'snow'));      // the steps' foot, lumped ragged where the ice grew out
    for (let k = 0; k < 5; k++) s.push(ell(.55 + k*.22 + (r(303, k, 6) - .5)*.05, .8 + r(303, k, 7)*.04, 2 + r(303, k, 8)*4, .1 + r(303, k, 9)*.05, .05, 1.5 + r(303, k, 10)*2.5, 'dx_ice', {noLine: true}));      // (and down the upper step's lip)
    for (const x of [.55, 1.45]) s.push(box(x - .1, .2, 8, x + .1, .78, 12, 'dx_ice'), ell(x, .5, 12, .1, .3, 1.2, 'snow', {noLine: true}));
    for (let k = 0; k < 7; k++) spike(s, .6 + k*.13, .2, 22, 4 + (3 - Math.abs(k - 3))*3 + r(301, k, 1)*2, .07, 'dx_ice');
    for (let k = 0; k < 6; k++) s.push(dome(.25 + k*.3, .92, .1, .05, 1 + r(301, k, 2)*2, 'snow', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // a shield wall (3x1): round shields on posts along the wall, painted, spears between
  M.dx_shieldwall = (v) => { const s = [], P = ['red', 'navy', 'ochre', 'green', 'cream'];
    for (let k = 0; k < 5; k++){ const x = .3 + k*.6, c = P[(k + v) % 5]; s.push(box(x - .04, .08, 0, x + .04, .16, 18, 'oak'));
      s.push(obox([x, .22, 12], [1, 0, 0], [0, .2, .98], [0, -.98, .2], 5, 5, .5, c), sph(x, .25, 12, 1.1, 'iron'));
      if (k % 2) s.push(rod([x + .3, .12, 0], [x + .32, .2, 28], .5, 'wood'), cone(x + .32, .2, .04, .005, 28, 31, 'iron')); }
    return {w: 3, h: 1, solids: s}; };
  // a net drape (2x1): fishing nets hung on pegs in the wall to dry, floats, a broken creel below
  M.dx_netdrape = () => { const s = [];
    for (const x of [.2, 1, 1.8]) s.push(rod([x, .02, 24], [x, .16, 24], .8, 'wood'));
    for (let k = 0; k < 14; k++){ const x = .2 + k*.12; s.push(rod([x, .14, 24 - Math.abs(Math.sin(k/13*Math.PI*2))*3], [x + .02, .2, 4], .3, 'rope', {noLine: true, noShadow: true})); }
    for (let t = 0; t < 5; t++) s.push(rod([.2, .16, 20 - t*4], [1.8, .18, 20 - t*4 - Math.sin(t)*1.5], .3, 'rope', {noLine: true, noShadow: true}));
    for (let k = 0; k < 5; k++) s.push(sph(.3 + k*.36, .22, 20, .9, k % 2 ? 'cream' : 'red', {noLine: true}));
    s.push(cone(1.4, .7, .2, .16, 0, 4, 'osier'), dome(.6, .7, .3, .2, 1.6, 'rope', {noLine: true}));
    return {w: 2, h: 1, solids: s}; };
  // frozen crates (1x1): stores left in the ice-city, rimed over, an icicle fringe at their lids
  M.dx_frozencrates = () => { const s = [box(.1, .2, 0, .62, .72, 6, 'grey'), box(.5, .3, 0, .9, .8, 4.4, 'grey'), box(.18, .26, 6, .56, .66, 10, 'grey')];
    s.push(ell(.37, .46, 10, .21, .22, 1.4, 'snow', {noLine: true}), ell(.72, .58, 4.4, .2, .24, 1, 'snow', {noLine: true}), ell(.36, .46, 6, .28, .28, .8, 'snow', {noLine: true}));
    for (let k = 0; k < 5; k++) icicle(s, .14 + k*.1, .74, 6, 1.4 + r(303, k, 1)*1.6, .02);
    return {w: 1, h: 1, solids: s}; };
  // an eyrie's leavings (1x1): sticks, feathers and a lamb's bones on a ledge stone
  M.dx_eyriebones = (v) => { const s = [dome(.5, .5, .4, .36, 4, 'rstone')]; for (let k = 0; k < 9; k++){ const a = k*.7; s.push(rod([.5 + Math.cos(a)*.34, .5 + Math.sin(a)*.3, 3], [.5 - Math.cos(a)*.2, .5 - Math.sin(a)*.2, 4.4], .8, 'bark', {noLine: true})); }
    bones(s, 305 + v, .25, .75, .25, .75, 5, 3); for (let k = 0; k < 4; k++) s.push(ell(.3 + k*.14, .7, 5, .08, .02, .4, k % 2 ? 'cream' : 'grey', {noLine: true}));
    return {w: 1, h: 1, solids: s}; };
  /* what a fight broke (sim/scars.js, view/roomscars.js). The holders' manner of mending, by who lives there: 0 stones laid
     up and bones, 1 props lashed with cord, 2 a nest or a web, 3 iron bands, 4 growth, 5 silt and weed, 6 slag run into the
     break, 7 one great boulder wedged in, 8 mud daubed on, 9 ice */
  const SM = [['stone', 'dark', 'rstone2'], ['marble', 'pale', 'rstone'], ['bluetile', 'slag', 'ice'], ['pittimber', 'pittimber', 'oak'], ['bark', 'gnarl', 'bark']];
  const wood5 = m => m === 'pittimber' || m === 'bark';
  const jag = (s, sd, z, R, m, n) => { for (let k = 0; k < n; k++){ const a = k*6.28/n + r(sd, k, 41), q = R*(.35 + .5*r(sd, k, 42)), h = 1 + 4*r(sd, k, 43); s.push(cone(.5 + Math.cos(a)*q, .5 + Math.sin(a)*q, wood5(m) ? .06 : .15, .03, z - 1, z + h, m, {noLine: k % 2 > 0})); } };      // the break: spikes of it at every height, never a flat cut
  const mendUp = (s, sd, mn, z) => {      // from the stump's top (z) to where the column's head was
    if (mn === 0){ let h = z; for (let k = 0; h < 46; k++){ const t = 5 + r(sd, k, 51)*2.5; s.push(blk(.5 + (r(sd, k, 52) - .5)*.07, .5 + (r(sd, k, 53) - .5)*.07, h + t/2, .46 - r(sd, k, 54)*.08, .42, t, r(sd, k, 55)*1.6, 0, ['rstone', 'stone', 'rstone2', 'dark'][k & 3])); h += t; } bones(s, sd, .1, .9, .74, .95, 4); skull(s, .5, .84, 3); }
    else if (mn === 1){ for (const [x, y] of [[.3, .34], [.7, .34], [.32, .7], [.7, .68]]) s.push(rod([x + (x - .5)*.5, y + (y - .5)*.5, 0], [x, y, 51], 1.7, 'oak')); s.push(box(.2, .22, 50, .82, .8, 54, 'oak')); for (const h of [z - 6, z + 4, 40]) for (let k = 0; k < 2; k++) s.push(cyl(.5, .5, .3 - (h > 30 ? .03 : 0), h + k*1.6, h + k*1.6 + 1.1, 'rope', {noLine: true})); s.push(rod([.74, .74, z + 4], [.8, .82, z - 6], .6, 'rope', {noLine: true})); }
    else if (mn === 2){ for (let k = 0; k < 13; k++){ const a = k*1.7; s.push(rod([.5 + Math.cos(a)*.36, .5 + Math.sin(a)*.32, 2 + k % 4*3], [.5 + Math.cos(a + 1.3)*.36, .5 + Math.sin(a + 1.3)*.32, 5 + k % 5*3], .8, k % 3 ? 'bark' : 'straw', {noLine: k % 2 > 0})); } for (let k = 0; k < 7; k++){ const a = k*.9; s.push(rod([.5 + Math.cos(a)*.14, .5 + Math.sin(a)*.14, z + 3], [.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.28, 53.5 - k % 3*4], .35, 'dx_web', {noLine: true, noShadow: true})); } s.push(ell(.5, .5, z + 2, .2, .2, 4, 'dx_web', {noLine: true})); }
    else if (mn === 3){ s.push(cyl(.5, .5, .2, z - 2, 50, 'rstone')); for (const h of [z - 5, z + 5, 44]) s.push(cyl(.5, .5, .255, h, h + 2.6, 'iron')); for (let k = 0; k < 6; k++){ const a = k*1.05 + .3; s.push(rod([.5 + Math.cos(a)*.25, .5 + Math.sin(a)*.25, z - 5], [.5 + Math.cos(a)*.25, .5 + Math.sin(a)*.25, 46], .7, 'iron', {noLine: true})); } s.push(box(.24, .24, 50, .76, .76, 54, 'iron')); }
    else if (mn === 4){ for (let k = 0; k < 7; k++){ const a = k*.9, b = a + 1.4; s.push(rod([.5 + Math.cos(a)*.34, .5 + Math.sin(a)*.34, 0], [.5 + Math.cos(b)*.2, .5 + Math.sin(b)*.2, z + 4], 1.6, 'bark'), rod([.5 + Math.cos(b)*.2, .5 + Math.sin(b)*.2, z + 4], [.5 + Math.cos(b + 1.6)*.12, .5 + Math.sin(b + 1.6)*.12, 52.8], 1.3, 'bark')); } for (let k = 0; k < 10; k++) s.push(ell(.5 + Math.cos(k*2.3)*.24, .5 + Math.sin(k*2.3)*.24, 6 + k*4.4, .09, .08, 1.8, k % 3 ? 'leaf' : 'dx_cappurp', {noLine: true})); }
    else if (mn === 5){ s.push(dome(.5, .52, .46, .42, z*.75, 'dx_muck'), dome(.44, .5, .3, .28, z + 5, 'dx_muck')); for (let k = 0; k < 8; k++){ const a = k*.8; s.push(rod([.5 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, z + 3 - k % 3*3], [.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.36, 1], .7, 'dx_slime', {noLine: k % 2 > 0})); } }
    else if (mn === 6){ s.push(cyl(.52, .49, .2, z - 1, 30, 'rbasalt'), cyl(.48, .52, .22, 30, 51, 'rbasalt')); for (let k = 0; k < 6; k++){ const a = k*1.05; s.push(rod([.5 + Math.cos(a)*.23, .5 + Math.sin(a)*.23, z - 6 + k % 3*3], [.5 + Math.cos(a + .6)*.22, .5 + Math.sin(a + .6)*.22, z + 12 + k % 2*10], .7, 'ember', {noLine: true, noShadow: true})); } }
    else if (mn === 7){ s.push(ell(.5, .5, z + 13, .36, .33, 15, 'rstone', {dots: ['rstone2', .15]}), ell(.44, .52, 44, .26, .25, 9, 'rstone2')); for (let k = 0; k < 4; k++) s.push(blk(.3 + k*.14, .74, z + 1, .12, .1, 3, k, .4, 'rstone2')); }
    else if (mn === 8){ s.push(cone(.5, .5, .36, .24, 0, z + 6, 'earth'), cone(.5, .5, .25, .3, z + 6, 53, 'earth')); for (let k = 0; k < 9; k++) s.push(ell(.5 + Math.cos(k*2.1)*.24, .5 + Math.sin(k*2.1)*.24, 6 + k*5, .08, .08, 2.4, k % 2 ? 'spoil' : 'earth', {noLine: true})); }
    else { s.push(cone(.5, .5, .34, .2, 0, z + 8, 'dx_ice'), cone(.5, .5, .2, .3, z + 8, 54, 'dx_ice')); for (let k = 0; k < 6; k++) s.push(cone(.5 + Math.cos(k*1.05)*.3, .5 + Math.sin(k*1.05)*.28, .07, .01, 0, 9 + k % 3*5, 'dx_ice', {noLine: true})); } };
  M.dx_stump = (v) => { const q = (v | 0) % 60, m = SM[q % 5], st = Math.floor(q/5), wood = q % 5 > 2, z = wood ? 17 : 14, sd = 401 + q % 5*7 + st, s = [];
    if (q % 5 === 4) s.push(cone(.5, .5, .46, .28, 0, z, m[0])); else s.push(box(.18, .18, 0, .82, .82, 4.6, m[1]), cyl(.5, .5, wood ? .14 : .24, 4, z, m[0]));
    jag(s, sd, z, wood ? .15 : .24, m[0], 7);
    const drum = (x, y, z0, a, L, R) => { const X = Math.cos(a)*L/2, Y = Math.sin(a)*L/2; s.push(rod([x - X, y - Y, z0], [x + X, y + Y, z0], R, m[0])); if (!wood) for (let k = 1, n = Math.max(2, Math.round(L/.24)); k < n; k++){ const t = k/n*2 - 1, e = .018/L*2; s.push(rod([x + X*(t - e), y + Y*(t - e), z0], [x + X*(t + e), y + Y*(t + e), z0], R + .3, m[2], {noLine: true})); } };      // a piece of the shaft lying along a, its courses' joints round it
    if (st === 0){ if (wood){ drum(.62, .9, 4, .35, .95, 3.4); drum(.86, .5, 3.4, 1.7, .7, 3); } else { drum(.54, .95, 5.6, .3, .92, 5.6); drum(.95, .46, 5.5, 1.9, .5, 5.5); s.push(blk(.76, .76, 15, .34, .3, 7.5, .6, .5, m[0]), blk(.13, .8, 3.4, .24, .26, 6, -.7, .9, m[2])); } scatter(s, sd, -.02, 1.02, .5, 1.02, 12, [m[0], m[2], 'mortar'], 1.7); }      // the shaft as it came to rest: a length of it across the foot, a drum on its side, one tipped on the heap
    else if (st === 1){ if (wood){ drum(.5, .84, 3.4, 0, .9, 3.2); drum(.5, .74, 9, 0, .8, 3); } else { drum(.5, .84, 6, 0, .82, 5.8); drum(.86, .4, 5.8, 1.57, .6, 5.6); s.push(blk(.72, .72, 14, .32, .28, 6, .3, .1, m[2])); } scatter(s, sd, .08, .92, .76, .98, 5, [m[0], m[2]], 1.2); }      // rolled up against it, out of the way
    else { mendUp(s, sd, st - 2, z); if (![1, 2, 3, 5].includes(st - 2) && !wood) s.push(box(.2, .2, 50.2, .8, .8, 54, m[1])); }      // (its own head still up there)
    return {w: 1, h: 1, solids: s}; };
  /* furniture broken in a fight: 0, 1 a table split across, its legs in the air; 2, 3 a tall shelf down on its face, its books out over the floor; 4, 5 iron bent flat */
  M.dx_smashed = (v) => { const q = (v | 0) % 6, f = q >> 1, sd = 541 + q, a0 = q & 1 ? -.45 : .3, s = [];
    if (f === 0){ s.push(blk(.34, .44, 5, .5, .42, 2, a0, .55, 'oak'), blk(.72, .6, 3, .36, .4, 2, a0 + .5, -.4, 'oak'), blk(.3, .5, 6, .62, .5, 2, a0, .3, 'wood'), rod([.62, .5, 3], [.66, .44, 9.9], 1.3, 'wood'), rod([.84, .68, 3], [.92, .66, 9.2], 1.3, 'wood'), rod([.62, .86, 1.3], [.96, .74, 1.3], 1.2, 'wood'), rod([.1, .8, 1.2], [.36, .92, 1.2], 1.1, 'wood')); scatter(s, sd, .04, .96, .1, .98, 7, ['wood', 'oak'], 1.5); }
    else if (f === 1){ s.push(blk(.44, .4, 5, .82, .1, 7, a0*.5, .2, 'oak'), blk(.42, .72, 3.4, .84, .1, 6, a0*.5, -.2, 'oak')); for (const t of [.12, .4, .74]) s.push(blk(t, .56, 4.6, .07, .36, 6, a0*.5, .1, 'wood')); const B = ['red', 'green', 'blue', 'leather', 'cream']; for (let i = 0; i < 9; i++) s.push(blk(.08 + r(i, sd)*.84, .12 + r(i, sd + 3)*.84, 1.2 + (i % 3 === 0 ? 7 : 0), .15, .11, 2, r(i, sd + 5)*3, i % 3 === 0 ? .5 : 0, B[i % 5])); scatter(s, sd, .04, .96, .66, .98, 6, ['cream'], .7); }
    else { for (let i = 0; i < 6; i++) s.push(rod([.1 + i*.15, .14 + r(i, sd)*.12, 2 + r(i, sd + 1)*5], [.16 + i*.13, .84 - r(i, sd + 2)*.14, 1.4 + r(i, sd + 3)*8], .8, 'iron')); s.push(rod([.06, .22, 4], [.92, .16, 6], 1.1, 'iron'), rod([.08, .8, 3], [.94, .74, 9], 1.1, 'iron')); scatter(s, sd, .04, .96, .1, .96, 5, ['iron', 'rust'], 1.1); }
    return {w: 1, h: 1, solids: s}; };
  /* a column's shaft where it came down, cell by cell along x: q % 5 the stone, then 0 a length of it, 1 drums rolled askew, 2 its head */
  M.dx_drum = (v) => { const q = (v | 0) % 15, m = SM[q % 5], n = Math.floor(q/5), wood = q % 5 > 2, R0 = wood ? 3.4 : 5.4, sd = 461 + q, s = [];
    const drum = (x, y, z, a, L, tip = 0) => { const X = Math.cos(a)*L/2, Y = Math.sin(a)*L/2, P = t => [x + X*t, y + Y*t, z + tip*t]; s.push(rod(P(-1), P(1), R0, m[0])); if (!wood) for (const t of [-.97, L > .5 ? -.02 : null, .97]) if (t != null) s.push(rod(P(t - .035/L), P(t + .035/L), R0 + .35, m[2], {noLine: true})); };
    if (n === 0){ drum(.46, .5, R0, .05, .86); s.push(blk(.86, .74, 2.2, .2, .18, 4.4, .5, .5, m[0])); }
    else if (n === 1){ drum(.24, .46, R0, -.22, .4); drum(.72, .58, R0, .5, .38, wood ? 0 : .2); s.push(blk(.5, .84, 1.8, .22, .16, 3.6, -.5, .6, m[2])); }
    else { drum(.2, .52, R0, .12, .32); if (wood) jag(s, sd, R0, .1, m[0], 5); else s.push(blk(.56, .5, 5, .2, .58, 9.6, .16, .1, m[0]), blk(.72, .52, 5.3, .1, .68, 10.4, .16, .1, m[1]), blk(.92, .8, 1.8, .18, .16, 3.4, .8, .3, m[0])); }
    scatter(s, sd, 0, 1, .04, .98, 9, [m[0], m[2], 'mortar'], 1.4); return {w: 1, h: 1, solids: s}; };
  M.dx_shore = (v) => { const q = (v | 0) % 60, m = SM[q % 5][0], st = Math.floor(q/5), sd = 431 + q, s = [];
    if (st === 0){ heap(s, sd, .02, .98, 0, .7, 12, .5, .06, 'mortar', [m, 'rstone2', m], 11); s.push(blk(.3, .78, 3, .34, .24, 6, .5, .3, m), blk(.74, .6, 9, .3, .24, 5.6, -.4, .5, 'rstone2')); scatter(s, sd, .02, .98, .55, .99, 11, [m, 'mortar', 'rstone2'], 1.6); if (q % 5 === 1) s.push(rod([.5, .97, 1.6], [.96, .82, 2.2], .8, 'oak'), ell(.99, .81, 2.6, .07, .06, 2, 'dark'), ell(.99, .81, 3.4, .04, .035, 1, 'ember', {noLine: true, noShadow: true})); return {w: 1, h: 1, solids: s}; }
    heap(s, sd, .06, .94, 0, .4, st === 1 ? 9 : 5, .5, .06, 'mortar', [m, 'rstone2'], st === 1 ? 9 : 5); if (st === 1) return {w: 1, h: 1, solids: s};
    const mn = st - 2;
    if (mn === 1 || mn === 3 || mn === 6 || mn === 8){ const w = mn === 3 ? 'iron' : mn === 6 ? 'rbasalt' : 'oak', t = mn === 3 ? 1.1 : 1.8; s.push(box(.18, 0, 22, .84, .08, 27, w)); for (const x of [.28, .74]) s.push(rod([x, .1, 26], [x + (x - .5)*.3, .46, 0], t, w), rod([x, .05, 40], [x, .05, 2], t*.8, w)); if (mn !== 3) for (const x of [.28, .74]) for (let k = 0; k < 2; k++) s.push(ell(x, .1, 23 + k*2, .07, .06, .8, 'rope', {noLine: true})); if (mn === 8) for (let k = 0; k < 6; k++) s.push(ell(.2 + k*.12, .05, 8 + k % 3*9, .12, .05, 4, 'earth', {noLine: true})); }
    else if (mn === 2) for (let k = 0; k < 11; k++) s.push(rod([.04 + k*.09, .03, 40 - k % 4*6], [.94 - k*.08, .2, 3 + k % 3*2], .4, k % 3 ? 'dx_web' : 'bark', {noLine: true, noShadow: true}));
    else if (mn === 4) for (let k = 0; k < 7; k++){ const x = .08 + k*.14; s.push(rod([x, .22, 0], [x + .1*Math.sin(k*2), .04, 16 + k % 3*8], 1.2, 'bark'), rod([x + .1*Math.sin(k*2), .04, 16 + k % 3*8], [x - .1, .02, 32 + k % 4*5], .8, 'bark', {noLine: true}), ell(x, .06, 14 + k % 4*7, .09, .05, 2, 'leaf', {noLine: true})); }
    else if (mn === 5) for (let k = 0; k < 7; k++) s.push(ell(.1 + k*.13, .06, 3 + k % 3*6, .13, .08, 5, k % 3 ? 'dx_muck' : 'dx_slime', {noLine: k % 2 > 0}));
    else if (mn === 7) s.push(ell(.5, .16, 11, .36, .2, 12, 'rstone', {dots: ['rstone2', .15]}), ell(.22, .22, 4, .16, .15, 5, 'rstone2'));
    else if (mn === 9) for (let k = 0; k < 8; k++) s.push(cone(.1 + k*.115, .1 + .06*(k % 2), .1, .015, 0, 16 + r(sd, k, 61)*18, 'dx_ice', {noLine: k % 2 > 0}));
    else { let k = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j >> 1); i++) s.push(blk(.18 + i*.2 + (j % 2)*.08 + r(sd, k, 62)*.03, .12, 3 + j*5.4, .19, .2, 5.2, r(sd, k, 63)*.2 - .1, 0, ['rstone', 'stone', 'rstone2'][k++ % 3])); skull(s, .5, .3, 24, .9); }
    return {w: 1, h: 1, solids: s}; };
  return true;
}
