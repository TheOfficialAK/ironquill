/* Twice the art: the tower zone's new 3D pieces (their data in src/world/more/tower.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut.
   The Unending's twenty bands, three more pieces each (15 Dec, the user: "dungeons (all types even undending) ... not
   just single cell designs"): every band's own things, a third and more of them two cells long against the round hall's
   wall (the placer, view/dundress.js towerPieces, lays a piece one or two cells along its wall). Heights in px: a hero
   is 25 px (175 cm), so 1 px is 7 cm; a cell is K (19.6) px across. */
export function towerModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, obox, R5, hh, K} = P;
  Object.assign(MAT, {
    ux_obsid: {r: R5('#8a80a8', '#565070', '#36324a', '#221f30', '#120f1c')},      // the Lightless Deep's black glass
    ux_flesh: {r: R5('#f6c8c4', '#e4a2a2', '#c47c84', '#985860', '#683840')},      // the Lungs' wet pink
    ux_vessel: {r: R5('#e47a80', '#c4505c', '#9a3042', '#6c1e2e', '#42101c')},     // the Heart's great vessels
    ux_verd: {r: R5('#8cbca4', '#6a9c86', '#4e7e6a', '#385e50', '#243e36')},       // the Cistern's old copper pipes
    ux_sun: {r: R5('#fffdf0', '#fff2b8', '#fadc7a', '#e6b850', '#b88a30'), glow: 1},  // the Sunward Court's mirror faces
    ux_ore: {r: R5('#fff6c8', '#ffd476', '#f4a442', '#c47222', '#844210'), glow: 1}}); // the Furnace Veins' glowing ore
  const O = {noLine: true}, ON = {noLine: true, noShadow: true};
  const UG = m => box(-9, -9, -99, 9, 9, 0, m), G = (m, o) => Object.assign({cut: [UG(m)]}, o || {});      // a lump's part under the floor cut away, so it sits on it
  const n3 = v => { const l = Math.hypot(...v) || 1; return v.map(a => a/l); }, X3 = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
  /* a slab or shard standing from its foot (x, y, z0), leaning by (ax, ay) cells per px of height, h px long, hu x hv px across */
  const lean = (x, y, z0, ax, ay, h, hu, hv, m, o) => { const w = n3([ax*K, ay*K, 1]), u0 = Math.abs(w[2]) > .9999 ? [1, 0, 0] : n3(X3([0, 0, 1], w)), v = X3(w, u0);
    return obox([x + w[0]*h/2/K, y + w[1]*h/2/K, z0 + w[2]*h/2], u0, v, w, hu, hv, h/2, m, o); };
  /* a beam lying along (ax, ay) with its middle at (x, y, z), len px long, rising tz px over its length */
  const lay = (x, y, z, ax, ay, len, hu, hw, tz, m, o) => { const u = n3([ax*K, ay*K, 0]), uu = n3([u[0], u[1], tz/len]), v0 = n3(X3([0, 0, 1], uu)), w = X3(uu, v0);
    return obox([x, y, z], uu, v0, w, len/2, hu, hw, m, o); };
  /* a ragged heap: n lumps about (cx, cy), never one smooth dome; its own seed so each heap differs */
  const heap = (s, sd, cx, cy, rx, ry, h, m, n, o) => { s.push(ell(cx, cy, h*.2, rx*.75, ry*.75, h*.75, m, G(m, o)));
    for (let i = 0; i < n; i++){ const a = hh(sd, i, 1)*6.283, r = .3 + hh(sd, i, 2)*.55, q = .3 + hh(sd, i, 3)*.35;
      s.push(ell(cx + Math.cos(a)*rx*r, cy + Math.sin(a)*ry*r, h*(.1 + hh(sd, i, 4)*.3), rx*q, ry*q, h*(.35 + hh(sd, i, 5)*.45), m, G(m, o))); } };
  /* a broken top: teeth of uneven heights on a shaft of radius r ending at z (a snapped column, a broken pier) */
  const jag = (s, sd, cx, cy, r, z, m) => { for (let k = 0; k < 6; k++){ const a = k*1.047 + hh(sd, k, 7)*.6, t = 1.5 + hh(sd, k, 8)*6;
    s.push(lean(cx + Math.cos(a)*r*.5, cy + Math.sin(a)*r*.5, z - 1, Math.cos(a)*.006, Math.sin(a)*.006, t, r*K*.45, r*K*.32, m)); } };
  /* loose chips and stones at the foot of a thing, each tipped its own way */
  const chips = (s, sd, pts, m, r) => pts.forEach(([x, y], k) => s.push(lean(x, y, 0, (hh(sd, k, 9) - .5)*.04, (hh(sd, k, 10) - .5)*.04, (r || 2) + hh(sd, k, 11)*2, (r || 2)*.9, (r || 2)*.7, m)));
  /* a bell: its lip, waist and crown, a gold band, the clapper's ball under it */
  const bell = (s, x, y, z, r, m) => { s.push(cone(x, y, r, r*.62, z, z + r*K*.9, m), cone(x, y, r*1.12, r, z - 1.6, z, m), ell(x, y, z + r*K*.9, r*.62, r*.62, r*K*.2, m), cyl(x, y, r*1.05, z + 1, z + 1.9, 'gold', O), sph(x, y, z - .5, r*K*.16, 'iron')); };
  const M = (id, f) => { MODELS[id] = f; };

  /* ---------------------------------------------------------------- the Spire */
  // the Oathstair: a broken flight of oath stairs (the oaths cut in their risers still glowing), a tattered oath banner, a cracked ash urn
  M('ux_oathsteps', (v, sd) => { const s = [];
    for (let k = 0; k < 5; k++){ const yk = .96 - k*.17, top = 4 + k*4, xr = k >= 2 ? 1.92 - (k - 1)*.3 - hh(sd, k, 1)*.12 : 1.92;
      s.push(box(.1, .06, 0, xr, yk, top, 'basalt'), box(.24, yk - .004, top - 2.8, xr - .2, yk + .012, top - 1.8, 'ember', ON));
      if (k >= 2) s.push(lean(xr - .04, yk - .1, top - 2, .02, 0, 2.5 + hh(sd, k, 2)*2, 3, 2.2, 'basalt'), lean(xr - .02, yk - .04, top - 2.5, .03, .01, 2 + hh(sd, k, 3)*2, 2, 2, 'rbasalt')); }
    s.push(box(.02, .06, 0, .22, .3, 26, 'basalt')); jag(s, sd, .12, .18, .12, 26, 'basalt');      // the newel post, snapped
    chips(s, sd, [[1.5, .86], [1.7, .7], [1.82, .9], [1.35, .66], [1.62, .5]], 'rbasalt', 2.4);
    heap(s, sd + 3, 1.68, .3, .22, .18, 4, 'ash', 4, O); s.push(sph(1.6, .34, 3.4, 1, 'ember', ON));
    return {w: 2, h: 1, solids: s}; });
  M('ux_oathbanner', (v, sd) => { const s = [cone(.5, .45, .24, .16, 0, 5, 'basalt'), cyl(.5, .45, .035, 5, 62, 'iron'), sph(.5, .45, 63.5, 1.6, 'iron'), rod([.18, .45, 58], [.82, .45, 58], .6, 'iron')];
    for (let i = 0; i < 7; i++){ const x0 = .2 + i*.086, len = 22 + hh(sd, i, 1)*12; s.push(box(x0, .43, 58 - len, x0 + .088, .47, 58, i % 3 === 1 ? 'red' : 'cred'));
      s.push(lean(x0 + .044, .45, 58 - len - 2.4, (hh(sd, i, 2) - .5)*.02, 0, 2.6, .9, .4, 'cred')); }      // its hem torn ragged, strip by strip
    s.push(box(.4, .425, 44, .6, .435, 52, 'ember', ON), box(.46, .424, 41, .54, .436, 44, 'ember', ON));      // the oath-flame sewn on it
    heap(s, sd + 1, .5, .55, .28, .2, 2.4, 'ash', 4, O);
    return {w: 1, h: 1, solids: s}; });
  M('ux_ashurn', (v, sd) => { const s = [cone(.42, .38, .16, .24, 0, 5, 'basalt'), ell(.42, .38, 13, .27, .27, 9, 'basalt', {cut: [lean(.62, .5, 4, .01, .02, 16, 2.2, 6, 'basalt')]}), cone(.42, .38, .18, .14, 20, 24, 'basalt'), cone(.42, .38, .14, .2, 24, 27, 'basalt', {cut: [cyl(.42, .38, .12, 25, 30, 'basalt')]}),
      cyl(.42, .38, .12, 25.5, 26, 'ash', O)];
    heap(s, sd, .64, .7, .34, .26, 5, 'ash', 8, O); chips(s, sd, [[.78, .44], [.82, .62], [.56, .86]], 'basalt', 1.8);
    for (const [x, y, z] of [[.6, .66, 3], [.74, .8, 2.4], [.66, .56, 2]]) s.push(sph(x, y, z, .9, 'ember', ON));
    return {w: 1, h: 1, solids: s}; });

  // the Belfries: a frame of three bells (a carillon), a bell's headstock wheel in its stand, a rack of clappers
  M('ux_bellframe', (v, sd) => { const s = [box(.04, .25, 0, 1.96, .75, 2.5, 'stone')];
    for (const x of [.14, 1.86]) s.push(box(x - .08, .4, 2.5, x + .08, .6, 52, 'oak'), rod([x, .5, 14], [x + (x < 1 ? .36 : -.36), .5, 2.5], 1.4, 'oak'), rod([x, .3, 2.5], [x, .5, 12], 1.1, 'oak'), rod([x, .7, 2.5], [x, .5, 12], 1.1, 'oak'));
    s.push(box(.02, .36, 52, 1.98, .64, 57, 'oak'), box(.02, .36, 44, 1.98, .44, 46.5, 'oak'));
    for (const [x, r, z] of [[.5, .2, 30], [1.02, .26, 24], [1.52, .18, 33]]){ const zt = z + r*K*1.1; s.push(rod([x, .5, 52], [x, .5, zt], .6, 'iron'), box(x - .1, .42, zt - 1, x + .1, .58, zt + 1.6, 'oak')); bell(s, x, .5, z, r, 'brass'); s.push(rod([x, .5, z], [x + .06, .58, 3], .4, 'rope', O)); }
    return {w: 2, h: 1, solids: s}; });
  M('ux_bellwheel', (v, sd) => { const s = [box(.08, .3, 0, .92, .7, 3, 'stone')];
    for (const x of [.16, .84]) s.push(rod([x, .32, 3], [x, .5, 30], 1.1, 'oak'), rod([x, .68, 3], [x, .5, 30], 1.1, 'oak'));
    const W = .44, WZ = W*K;      // the wheel round, as wide as it is tall
    s.push(rod([.12, .5, 30], [.88, .5, 30], 1.2, 'iron'), ell(.5, .5, 30, W, .07, WZ, 'oak', {cut: [ell(.5, .5, 30, W - .07, .3, WZ - 1.4, 'oak')]}), ell(.5, .5, 30, W + .015, .035, WZ + .3, 'rope', {noLine: true, cut: [ell(.5, .5, 30, W - .01, .3, WZ - .2, 'rope')]}));
    for (let k = 0; k < 6; k++){ const a = k/6*6.283; s.push(rod([.5, .5, 30], [.5 + Math.cos(a)*(W - .05), .5, 30 + Math.sin(a)*(WZ - 1)], .9, 'oak')); }
    s.push(cyl(.5, .5, .1, 26, 34, 'oak'), rod([.86, .54, 22], [.9, .8, 1], .5, 'rope', O), ell(.88, .82, 1, .1, .1, 1.2, 'rope', {cut: [ell(.88, .82, 1, .05, .05, 2, 'rope')]}));
    return {w: 1, h: 1, solids: s}; });
  M('ux_clapperrack', (v, sd) => { const s = [];
    for (const x of [.12, .88]) s.push(box(x - .05, .4, 0, x + .05, .58, 40, 'oak'), box(x - .1, .3, 0, x + .1, .68, 2, 'oak'));
    s.push(box(.06, .4, 40, .94, .58, 43, 'oak'));
    for (const [x, L, r] of [[.27, 18, 2.6], [.5, 24, 3.2], [.73, 14, 2.2]]) s.push(rod([x, .49, 40], [x, .49, 40 - L], .7, 'iron'), sph(x, .49, 40 - L - r*.6, r, 'iron'), cyl(x, .49, .05, 38, 40, 'iron'));
    s.push(ell(.5, .82, 1.4, .3, .14, 1.6, 'rope', {cut: [ell(.5, .82, 1.4, .16, .07, 3, 'rope')]}), ell(.52, .8, 3, .24, .11, 1.3, 'rope', {cut: [ell(.52, .8, 3, .13, .06, 3, 'rope')]}));
    return {w: 1, h: 1, solids: s}; });

  // the Hanging Gardens: a long overgrown pergola, a broken column swallowed by vines, a mossed fountain basin
  M('ux_overtrellis', (v, sd) => { const s = [];
    for (const x of [.1, 1, 1.9]) for (const y of [.16, .84]) s.push(box(x - .05, y - .05, 0, x + .05, y + .05, 40, 'wood'));
    for (const y of [.16, .84]) s.push(box(.02, y - .05, 40, 1.98, y + .05, 43, 'wood'));
    for (let k = 0; k < 8; k++){ const x = .14 + k*.245; if (k === 5) s.push(rod([x, .12, 43], [x + .12, .7, 26], .8, 'wood')); else s.push(box(x - .03, .08, 43, x + .03, .92, 45, 'wood')); }      // one slat broken, hung down
    for (let i = 0; i < 16; i++){ const x = .1 + hh(sd, i, 1)*1.8, y = .1 + hh(sd, i, 2)*.8; const r = 3 + hh(sd, i, 4)*2.6; s.push(ell(x, y, 44 + hh(sd, i, 3)*3, r/K*1.3, r/K*1.15, r*1.05, i % 3 ? 'leaf' : 'hedge', O)); if (i % 3 === 0) s.push(ell(x, y + .1, 40, r/K*.8, r/K*.6, r*.9, 'hedge', O)); }      // the canopy, in rounded clumps sagging over the eaves, never one slab
    for (const [x, y] of [[.1, .16], [1, .84], [1.9, .16], [1.9, .84]]) for (let k = 0; k < 4; k++) s.push(sph(x + (hh(sd, k, 5) - .5)*.1, y + .03, 6 + k*9 + hh(sd, k, 6)*4, 2.2, 'leaf', O));      // climbing the posts
    for (let i = 0; i < 7; i++){ const x = .2 + i*.26, L = 8 + hh(sd, i, 7)*14; s.push(rod([x, .86, 44], [x + .02, .9, 44 - L], .45, 'leaf', O), sph(x + .02, .9, 44 - L, 1.3, 'leaf', O)); }      // trailing tendrils
    for (const [x, z] of [[.4, 48], [1.3, 47], [1.7, 30], [.12, 20]]) s.push(sph(x, .88, z, 1.2, 'flowers', O));
    heap(s, sd, 1.45, .5, .2, .16, 3, 'leaf', 4, O);
    return {w: 2, h: 1, solids: s}; });
  M('ux_vinecolumn', (v, sd) => { const s = [box(.18, .18, 0, .82, .82, 4, 'stone'), cyl(.5, .5, .24, 4, 6, 'stone'), cyl(.5, .5, .2, 6, 34, 'stone')]; jag(s, sd, .5, .5, .2, 34, 'stone');
    for (let k = 0; k < 14; k++){ const a = k*.9, z = 3 + k*2.5; s.push(sph(.5 + Math.cos(a)*.21, .5 + Math.sin(a)*.21, z, 2 + hh(sd, k, 1)*1.2, k % 3 ? 'leaf' : 'hedge', O)); }
    for (const [x, y, z] of [[.3, .7, 14], [.72, .62, 26], [.66, .3, 9]]) s.push(sph(x, y, z, 1.1, 'flowers', O));
    s.push(lay(.76, .8, 2.4, .8, -.3, 9, 3.6, 2.4, 0, 'stone')); chips(s, sd, [[.16, .86], [.88, .44]], 'stone', 1.8);
    heap(s, sd + 2, .26, .82, .18, .14, 4, 'leaf', 3, O);
    return {w: 1, h: 1, solids: s}; });
  M('ux_mossfount', (v, sd) => { const s = [box(.1, .06, 0, .9, .3, 30, 'stone'), box(.06, .04, 30, .94, .34, 33, 'stone'), ell(.5, .3, 22, .14, .04, 4, 'stone'), rod([.5, .32, 21], [.5, .46, 19], .8, 'stone'),
      cone(.5, .58, .36, .4, 0, 9, 'stone', {cut: [cyl(.5, .58, .3, 5, 14, 'stone')]}), cyl(.5, .58, .3, 5, 7.5, 'water', ON), rod([.5, .48, 18.5], [.5, .55, 7.5], .5, 'water', ON)];
    for (let k = 0; k < 10; k++){ const a = k*.63 + hh(sd, k, 1)*.4; s.push(sph(.5 + Math.cos(a)*.38, .58 + Math.sin(a)*.34, 8 + hh(sd, k, 2)*1.5, 1.6 + hh(sd, k, 3), 'moss', O)); }
    for (let k = 0; k < 6; k++) s.push(sph(.14 + k*.14, .31, 6 + hh(sd, k, 4)*20, 2, 'moss', O));
    for (const x of [.1, .9]) s.push(cone(x, .86, .02, .12, 0, 10, 'grass', O));
    return {w: 1, h: 1, solids: s}; });

  // the Glass Cloisters: a cloister arcade of two arches, a gilded reliquary, a prie-dieu
  M('ux_arcade', (v, sd) => { const s = [box(0, .3, 0, 2, .7, 2, 'pale')];
    for (const x of [.14, 1, 1.86]) s.push(box(x - .12, .38, 2, x + .12, .62, 4, 'pale'), cyl(x, .5, .08, 4, 30, 'marble'), box(x - .12, .38, 30, x + .12, .62, 33, 'pale'));
    for (const x0 of [.14, 1]) for (let k = 0; k < 10; k++){ const a0 = k/10*Math.PI, a1 = (k + 1)/10*Math.PI, c = x0 + .43, r = .43;
      s.push(rod([c - Math.cos(a0)*r, .5, 33 + Math.sin(a0)*13], [c - Math.cos(a1)*r, .5, 33 + Math.sin(a1)*13], 1.8, 'pale')); }
    s.push(box(0, .4, 46, 2, .6, 50, 'pale'), box(-.0, .38, 50, 2, .62, 52, 'pale'));
    for (const x of [.57, 1.43]) s.push(box(x - .06, .4, 34, x + .06, .6, 46, 'pale'), cyl(x, .61, .05, 38, 44, 'cblue', ON));      // a roundel of blue glass in each spandrel
    return {w: 2, h: 1, solids: s}; });
  M('ux_reliquary', (v, sd) => { const s = [box(.2, .2, 0, .8, .8, 3, 'pale'), box(.26, .26, 3, .74, .74, 22, 'pale'), box(.2, .2, 22, .8, .8, 24, 'pale'),
      box(.28, .34, 24, .72, .66, 32, 'gold'), gable(.26, .32, .74, .68, 32, 38, 'x', 'gold'), box(.34, .655, 25, .66, .67, 31, 'lampglass', ON),
      ...[.36, .5, .64].map(x => sph(x, .67, 33.5, .9, 'cred', O)), sph(.5, .5, 39.5, 1.3, 'gold'), box(.495, .48, 40, .505, .52, 44, 'gold'), box(.47, .48, 42, .53, .52, 42.6, 'gold')];
    return {w: 1, h: 1, solids: s}; });
  M('ux_prie', (v, sd) => { const s = [box(.15, .55, 0, .85, .9, 2.4, 'oak'), box(.18, .58, 2.4, .82, .86, 3.6, 'crimson', O), box(.2, .18, 0, .3, .3, 16, 'oak'), box(.7, .18, 0, .8, .3, 16, 'oak'), box(.2, .18, 6, .8, .3, 8, 'oak'),
      obox([.5, .32, 17], [1, 0, 0], [0, .87, .5], [0, -.5, .87], 6.6, 3, .6, 'oak'), obox([.5, .33, 17.7], [1, 0, 0], [0, .87, .5], [0, -.5, .87], 5, 2.2, .3, 'cream'), rod([.5, .3, 17.6], [.5, .44, 12], .2, 'cred', O),
      cyl(.78, .24, .04, 16, 17, 'gold'), cyl(.78, .24, .025, 17, 20, 'cream'), cone(.78, .24, .02, 0, 20, 22, 'fire', ON)];
    return {w: 1, h: 1, solids: s}; });

  // the Stormcrown: a storm-struck lightning rod toppled, a bank of storm jars, a twisted weathervane
  M('ux_struckrod', (v, sd) => { const s = [ell(1, .55, 0, .9, .4, .5, 'char', ON), box(.06, .2, 0, .5, .7, 6, 'stone'), box(.12, .26, 6, .44, .64, 9, 'stone')]; jag(s, sd, .28, .45, .14, 9, 'stone');
    s.push(cyl(.28, .45, .07, 9, 13, 'bronze')); jag(s, sd + 1, .28, .45, .07, 13, 'char');
    s.push(rod([.44, .48, 4], [1.9, .62, 2.4], 1.6, 'bronze'), rod([1.3, .56, 3.4], [1.92, .7, 2.6], .9, 'char', O), cone(1.95, .63, .06, 0, 2, 3.2, 'bronze'));      // the mast lying where it fell, split and blackened at its tip
    for (const [x, a] of [[.8, 1], [1.2, -1], [1.55, 1]]) s.push(rod([x, .5, 3.2], [x + .1, .5 + a*.2, 5], .6, 'bronze'));
    chips(s, sd, [[.6, .2], [.62, .84], [.08, .86], [.5, .9]], 'stone', 2);
    for (const [x, y, z] of [[1.9, .62, 6], [1.82, .7, 9], [1.96, .58, 11]]) s.push(sph(x, y, z, .7, 'lampglass', ON));
    return {w: 2, h: 1, solids: s}; });
  M('ux_jarbank', (v, sd) => { const s = [box(.04, .2, 0, 1.96, .8, 2, 'oak'), box(.04, .2, 10, 1.96, .8, 12, 'oak')];
    for (const x of [.08, 1, 1.92]) for (const y of [.24, .76]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 12, 'oak'));
    for (let k = 0; k < 6; k++){ const x = .22 + k*.31; s.push(cyl(x, .5, .12, 12, 22, 'lampglass'), cyl(x, .5, .1, 12.4, 18, 'brass', O), cyl(x, .5, .125, 22, 23, 'oak'), rod([x, .5, 23], [x, .5, 28], .4, 'brass'), sph(x, .5, 28.6, 1, 'brass')); }
    for (let k = 0; k < 5; k++){ const x = .22 + k*.31; s.push(rod([x, .5, 28], [x + .31, .5, 28], .25, 'brass', O)); }
    s.push(...Array.from({length: 6}, (_, k) => ell(1.8, .5, 3 + k*1.2, .1, .1, .55, 'bronze', {cut: [cyl(1.8, .5, .06, 0, 20, 'bronze')]})), cyl(1.8, .5, .05, 2, 10, 'iron'));
    return {w: 2, h: 1, solids: s}; });
  M('ux_stormvane', (v, sd) => { const s = [box(.2, .2, 0, .8, .8, 8, 'stone')]; jag(s, sd, .5, .5, .26, 8, 'stone');
    s.push(rod([.5, .5, 8], [.52, .5, 30], .9, 'iron'), rod([.52, .5, 30], [.6, .52, 52], .9, 'iron'), rod([.38, .52, 44], [.82, .52, 44], .5, 'iron'), rod([.6, .32, 44], [.6, .72, 44], .5, 'iron'),
      ...[[.36, .52], [.84, .52], [.6, .3], [.6, .74]].map(([x, y]) => sph(x, y, 44, .9, 'gold')),
      obox([.64, .52, 52], [1, 0, 0], [0, 1, 0], [0, 0, 1], 7, .4, 2.4, 'iron'), obox([.52, .52, 52], [.7, 0, .7], [0, 1, 0], [-.7, 0, .7], 2.6, .5, 2.6, 'iron'), cone(.79, .52, .06, 0, 50.5, 53.5, 'iron'),
      rod([.5, .5, 14], [.4, .5, 22], .5, 'char', O), sph(.6, .52, 55, .8, 'lampglass', ON));
    chips(s, sd, [[.12, .86], [.86, .2], [.9, .86]], 'stone', 1.8);
    return {w: 1, h: 1, solids: s}; });

  // the Frozen Heights: a long drift of snow with ice blocks in it, a banner frozen stiff, a cairn of ice
  M('ux_icedrift', (v, sd) => { const s = [];
    for (let i = 0; i < 9; i++){ const x = .15 + i*.21 + (hh(sd, i, 1) - .5)*.1, y = .4 + hh(sd, i, 2)*.25, r = .18 + hh(sd, i, 3)*.12, h = 4 + hh(sd, i, 4)*7*(1 - Math.abs(i - 3.5)/6); s.push(ell(x, y, 0, r*1.3, r, h, 'snow', G('snow', O)), ell(x + .06, y - .04, h*.55, r*.5, r*.4, h*.5, 'snow', O)); }      // (lumps on the floor, ragged along their tops)
    for (const [x, y, ax, h] of [[.5, .5, .2, 12], [.7, .44, -.25, 9], [1.4, .52, .1, 10], [1.18, .6, -.15, 7]]) s.push(lean(x, y, 0, ax*.04, .01, h, 3.2, 2.4, 'ice'));
    for (let k = 0; k < 5; k++) s.push(cone(.3 + k*.34, .66, .05, 0, 0, 3 + hh(sd, k, 5)*4, 'ice', O));
    return {w: 2, h: 1, solids: s}; });
  M('ux_rimebanner', (v, sd) => { const s = [box(.3, .3, 0, .7, .7, 4, 'stone'), cyl(.5, .45, .035, 4, 62, 'iron'), cone(.5, .45, .05, 0, 62, 66, 'iron'), rod([.18, .45, 58], [.82, .45, 58], .6, 'iron'), box(.16, .4, 58, .84, .5, 59.6, 'snow', O)];
    for (let i = 0; i < 6; i++){ const x0 = .22 + i*.1, len = 24 + hh(sd, i, 1)*6; s.push(box(x0, .43, 58 - len, x0 + .1, .47, 58, i % 2 ? 'navy' : 'blue'), cone(x0 + .05, .45, .035, 0, 58 - len, 58 - len - 3 - hh(sd, i, 2)*4, 'ice', O)); }
    s.push(box(.38, .425, 42, .62, .435, 50, 'snow', ON), box(.2, .43, 52, .8, .47, 53, 'ice', O));
    heap(s, sd, .5, .62, .3, .2, 3, 'snow', 4, O);
    return {w: 1, h: 1, solids: s}; });
  M('ux_icecairn', (v, sd) => { const s = [];
    heap(s, sd, .5, .5, .4, .36, 4, 'snow', 5, O);
    const B = [[.34, .4, 0, 6], [.64, .42, 0, 6], [.48, .66, 0, 5.4], [.46, .44, 9, 5.2], [.6, .56, 8, 4.6], [.52, .5, 16, 4.4], [.5, .48, 23, 3.4]];
    B.forEach(([x, y, z, r], k) => s.push(lean(x, y, z, (hh(sd, k, 1) - .5)*.03, (hh(sd, k, 2) - .5)*.03, r*1.7, r, r*.8, 'ice')));
    s.push(rod([.5, .48, 29], [.5, .48, 34], .5, 'iron'), cone(.5, .48, .03, 0, 34, 36.5, 'ice', O), ell(.5, .5, 30, .12, .1, 1.4, 'snow', O));
    return {w: 1, h: 1, solids: s}; });

  // the Orrery: a great ring fallen from it and broken, a planet globe in its cradle, a stack of gears
  M('ux_fallenring', (v, sd) => { const s = [], pt = (a, R) => [1 + Math.cos(a)*R*.88, .5 - Math.sin(a)*R*.4, 3 + (1 + Math.sin(a))*R*9];
    for (const [R, a0, a1, m] of [[1, .35, 6.0, 'brass'], [.7, -.6, 4.2, 'gold']]) for (let k = 0; k < 22; k++){ const t0 = a0 + (a1 - a0)*k/22, t1 = a0 + (a1 - a0)*(k + 1)/22; s.push(rod(pt(t0, R), pt(t1, R), R > .9 ? 1.6 : 1.1, m)); }
    for (let k = 0; k < 14; k++){ const p = pt(.5 + k*.4, 1); s.push(sph(p[0], p[1], p[2], 1.2, 'brass')); }      // its teeth, a gear's ring
    s.push(rod(pt(.35, 1), [1.86, .44, 0], 1.2, 'brass'), rod(pt(6.0, 1), [1.9, .6, 0], 1.2, 'brass'));      // the broken ends down to the floor
    s.push(rod([1, .5, 4], [1, .5, 18], 1, 'brass'), sph(1, .5, 4, 2.2, 'gold'), lean(1, .5, 17, .02, 0, 3, .8, .8, 'brass'));      // its spindle, snapped
    s.push(sph(1.62, .82, 4.6, 4.6, 'cblue'), ell(1.62, .82, 4.6, .25, .25, 1, 'saffron', O), sph(.3, .84, 2.6, 2.6, 'cred'), rod([.3, .84, 2.6], [.5, .7, 1], .4, 'brass'));
    return {w: 2, h: 1, solids: s}; });
  M('ux_planetglobe', (v, sd) => { const s = [];
    for (let k = 0; k < 3; k++){ const a = k*2.094 + .3; s.push(rod([.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, 0], [.5, .5, 12], 1, 'brass'), sph(.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, .8, 1.2, 'brass')); }
    s.push(cyl(.5, .5, .06, 12, 18, 'brass'), ell(.5, .5, 30, .44, .05, 12.5, 'brass', {cut: [ell(.5, .5, 30, .38, .2, 11, 'brass')]}), ell(.5, .5, 30, .46, .46, 1, 'gold', {cut: [ell(.5, .5, 30, .4, .4, 3, 'gold')]}),
      sph(.5, .5, 30, 7.6, 'cblue'), ell(.44, .5, 33, .18, .2, 3.4, 'cgreen', O), ell(.6, .48, 26, .14, .16, 3, 'ochre', O), cyl(.5, .5, .015, 17, 43, 'brass'), sph(.5, .5, 43.5, 1, 'gold'));
    return {w: 1, h: 1, solids: s}; });
  M('ux_gearstack', (v, sd) => { const s = [], gear = (x, y, z, r, m) => { s.push(cyl(x, y, r, z, z + 2, m, {cut: [cyl(x, y, r*.35, z - 1, z + 3, m)]})); const n = Math.round(r*28);
      for (let k = 0; k < n; k++){ const a = k/n*6.283; s.push(box(x + Math.cos(a)*r - .03, y + Math.sin(a)*r - .03, z, x + Math.cos(a)*r + .03, y + Math.sin(a)*r + .03, z + 2, m, O)); } };
    gear(.48, .5, 0, .4, 'brass'); gear(.52, .46, 2.2, .3, 'bronze'); gear(.46, .52, 4.4, .22, 'brass'); gear(.54, .5, 6.6, .14, 'gold');
    s.push(cyl(.5, .5, .04, 0, 14, 'iron'), rod([.5, .5, 13], [.76, .5, 13], .6, 'iron'), rod([.76, .5, 13], [.76, .5, 17], .7, 'oak'), sph(.86, .84, 1.2, 1.4, 'brass'));
    return {w: 1, h: 1, solids: s}; });

  // the Shattered Sky: stones broken loose floating over the floor, a snapped pillar and its drum, a drifting rock with its roots
  const floatRock = (s, sd, x, y, z, r, top) => { for (let k = 0; k < 5; k++){ const a = hh(sd, k, 1)*6.283, q = .2 + hh(sd, k, 2)*.45;
      s.push(lean(x + Math.cos(a)*r*q*.5, y + Math.sin(a)*r*q*.5, z - r*K*(.3 + hh(sd, k, 3)*.3), (hh(sd, k, 4) - .5)*.06, (hh(sd, k, 5) - .5)*.06, r*K*(.8 + hh(sd, k, 6)*.5), r*K*(.42 + hh(sd, k, 7)*.2), r*K*(.36 + hh(sd, k, 8)*.2), k % 2 ? 'stone' : 'rstone3')); }
    for (let k = 0; k < 4; k++){ const a = k*1.57 + hh(sd, k, 9); s.push(cone(x + Math.cos(a)*r*.3, y + Math.sin(a)*r*.3, r*.4, 0, z - r*K*.2, z - r*K*(.8 + hh(sd, k, 10)*.5), 'stone')); }      // its torn underside
    if (top) s.push(ell(x, y, z + r*K*.62, r*.6, r*.55, 1.6, 'grass', O), sph(x - r*.2, y, z + r*K*.7, r*K*.18, 'leaf', O));
    s.push(rod([x + r*.2, y, z - r*K*.4], [x + r*.26, y + .04, z - r*K*.4 - 6], .35, 'bark', O)); };
  M('ux_floatstones', (v, sd) => { const s = [];
    floatRock(s, sd, .44, .5, 28, .4, true); floatRock(s, sd + 7, 1.22, .46, 20, .32, false); floatRock(s, sd + 13, 1.7, .56, 36, .26, true); floatRock(s, sd + 19, .88, .72, 10, .14, false);
    for (const [x, y, r] of [[.44, .5, .32], [1.22, .46, .26], [1.7, .56, .2]]) s.push(ell(x, y, 0, r, r*.8, .3, 'black', ON));
    chips(s, sd, [[.3, .86], [1.86, .86]], 'rstone3', 2);
    for (let k = 0; k < 4; k++) s.push(ell(1.2 + k*.03, .44, 31 + k*2.2, k % 2 ? .02 : .045, k % 2 ? .045 : .02, 1.4, 'iron', {cut: [ell(1.2 + k*.03, .44, 31 + k*2.2, k % 2 ? .01 : .028, k % 2 ? .028 : .01, .9, 'iron')]}));      // a chain's last links, snapped
    return {w: 2, h: 1, solids: s}; });
  M('ux_brokenpillar', (v, sd) => { const s = [box(.14, .1, 0, .7, .66, 4, 'stone'), cyl(.42, .38, .2, 4, 6, 'stone'), cyl(.42, .38, .17, 6, 28, 'stone')]; jag(s, sd, .42, .38, .17, 28, 'stone');
    for (let k = 0; k < 6; k++) s.push(box(.42 + Math.cos(k*1.047)*.17 - .012, .38 + Math.sin(k*1.047)*.17 - .012, 6, .42 + Math.cos(k*1.047)*.17 + .012, .38 + Math.sin(k*1.047)*.17 + .012, 26, 'rstone3', O));      // its fluting
    s.push(rod([.5, .84, 3.4], [.96, .7, 3.4], 3.4, 'stone'), lean(.97, .69, 1, .02, 0, 4.4, 2, 2.6, 'rstone3'), lean(.5, .86, 1, -.02, 0, 4, 2.2, 2.4, 'rstone3'));      // its drum, fallen and chipped
    chips(s, sd, [[.8, .3], [.86, .46], [.16, .84], [.3, .9]], 'stone', 1.8);
    return {w: 1, h: 1, solids: s}; });
  M('ux_driftrock', (v, sd) => { const s = []; floatRock(s, sd, .5, .5, 24, .44, true);
    s.push(rod([.6, .44, 31], [.64, .44, 42], .7, 'bark'), rod([.64, .44, 39], [.76, .4, 44], .4, 'bark'), rod([.63, .44, 37], [.5, .5, 43], .4, 'bark'));      // a dead tree on it
    for (let k = 0; k < 4; k++){ const x = .3 + k*.14; s.push(rod([x, .5, 18], [x + .03, .55, 8 + hh(sd, k, 1)*5], .35, 'bark', O)); }
    s.push(ell(.5, .5, 0, .34, .28, .3, 'black', ON), ...[[.2, .8], [.82, .2]].map(([x, y]) => sph(x, y, 1.4, 1.8, 'rstone3')));
    return {w: 1, h: 1, solids: s}; });

  // the Sunward Court: a great sun mirror on its yoke, a sundial, a tall gilded fire bowl
  M('ux_sunmirror', (v, sd) => { const s = [box(.1, .2, 0, 1.9, .8, 4, 'marble'), box(.2, .26, 4, 1.8, .74, 6, 'marble')];
    for (const x of [.3, 1.7]) s.push(box(x - .07, .42, 6, x + .07, .58, 38, 'gold'), sph(x, .5, 39.5, 2, 'gold'));
    s.push(rod([.3, .5, 26], [.44, .5, 26], 1, 'gold'), rod([1.56, .5, 26], [1.7, .5, 26], 1, 'gold'), ell(1, .5, 26, .56, .07, .56*K, 'gold'), ell(1, .55, 26, .5, .03, .5*K, 'ux_sun', ON));
    for (let k = 0; k < 12; k++){ const a = k/12*6.283; s.push(rod([1 + Math.cos(a)*.56, .5, 26 + Math.sin(a)*.56*K], [1 + Math.cos(a)*.7, .5, 26 + Math.sin(a)*.7*K], .9, 'gold')); }
    return {w: 2, h: 1, solids: s}; });
  M('ux_sundial', (v, sd) => { const s = [box(.2, .2, 0, .8, .8, 3, 'marble'), cone(.5, .5, .2, .14, 3, 16, 'marble'), cyl(.5, .5, .36, 16, 18, 'marble'), cyl(.5, .5, .32, 18, 18.6, 'gold', O),
      obox([.5, .5, 22], [0, 1, 0], [1, 0, 0], [0, 0, 1], 5, .3, 3.4, 'gold', {cut: [obox([.5, .62, 26], [0, .55, -.83], [1, 0, 0], [0, .83, .55], 10, 2, 4, 'gold')]})];
    for (let k = 0; k < 12; k++){ const a = k/12*6.283; s.push(box(.5 + Math.cos(a)*.27 - .012, .5 + Math.sin(a)*.27 - .012, 18.5, .5 + Math.cos(a)*.27 + .012, .5 + Math.sin(a)*.27 + .012, 19, 'saffron', O)); }
    return {w: 1, h: 1, solids: s}; });
  M('ux_sunbrazier', (v, sd) => { const s = [box(.24, .24, 0, .76, .76, 3, 'marble')];
    for (let k = 0; k < 3; k++){ const a = k*2.094 + .5; s.push(rod([.5 + Math.cos(a)*.24, .5 + Math.sin(a)*.24, 3], [.5 + Math.cos(a)*.12, .5 + Math.sin(a)*.12, 32], .9, 'gold'), sph(.5 + Math.cos(a)*.17, .5 + Math.sin(a)*.17, 18, 1.2, 'gold')); }
    s.push(cone(.5, .5, .14, .36, 30, 36, 'gold', {cut: [cone(.5, .5, .1, .32, 32, 38, 'gold')]}), ell(.5, .5, 34.4, .3, .3, 1.6, 'ember', ON));
    for (const [x, y, h] of [[.5, .5, 9], [.4, .44, 6], [.6, .56, 7], [.44, .6, 5]]) s.push(cone(x, y, .08, 0, 34, 34 + h, 'fire', ON));
    for (let k = 0; k < 8; k++){ const a = k/8*6.283; s.push(cone(.5 + Math.cos(a)*.36, .5 + Math.sin(a)*.36, .03, 0, 36, 39, 'gold', O)); }
    return {w: 1, h: 1, solids: s}; });

  // the Crown: the throne's steps (its dais, the throne gone), the regalia in a glass case, the royal banner
  M('ux_thronesteps', (v, sd) => { const s = [];
    for (let k = 0; k < 3; k++){ const y1 = .98 - k*.28; s.push(box(.04 + k*.08, .04, 0, 1.96 - k*.08, y1, 3 + k*3, 'marble'), box(.04 + k*.08, y1 - .02, 2 + k*3, 1.96 - k*.08, y1 + .004, 3 + k*3, 'gold', O)); }
    for (let k = 0; k < 3; k++){ const y1 = .98 - k*.28; s.push(box(.7, y1 - .28 + (k ? 0 : .02), 3 + k*3, 1.3, y1 + .01, 3.4 + k*3, 'cpurple', O), box(.7, y1, k ? 3*k : 0, 1.3, y1 + .012, 3.4 + k*3, 'cpurple', O)); }      // the runner up its middle
    for (const x of [.1, 1.9]) s.push(cyl(x, .88, .05, 3, 14, 'gold'), sph(x, .88, 15, 1.6, 'gold'), cone(x, .88, .03, 0, 16, 18.5, 'gold'));
    return {w: 2, h: 1, solids: s}; });
  M('ux_crowncase', (v, sd) => { const s = [box(.16, .16, 0, .84, .84, 4, 'marble'), box(.24, .24, 4, .76, .76, 20, 'marble'), box(.18, .18, 20, .82, .82, 22, 'marble'), box(.22, .22, 22, .78, .78, 23, 'gold'),
      ell(.5, .5, 24.5, .2, .2, 1.8, 'crimson'), cyl(.5, .5, .13, 25.5, 28.5, 'gold', {cut: [cyl(.5, .5, .1, 25, 30, 'gold')]}), ...Array.from({length: 5}, (_, k) => { const a = k/5*6.283; return cone(.5 + Math.cos(a)*.11, .5 + Math.sin(a)*.11, .03, 0, 28.5, 31, 'gold'); }),
      sph(.5, .37, 27, .8, 'cred', O), rod([.32, .62, 24.6], [.42, .68, 25], .5, 'gold'), sph(.3, .6, 25, 1.2, 'gold'),
      ...[[.22, .22], [.78, .22], [.22, .78], [.78, .78]].map(([x, y]) => cyl(x, y, .025, 23, 38, 'gold')), cone(.5, .5, .4, .06, 38, 44, 'crimson'), cyl(.5, .5, .4, 37.4, 38.4, 'gold', O), sph(.5, .5, 45, 1.3, 'gold')];      // under a crimson canopy on gold posts, open to be seen
    return {w: 1, h: 1, solids: s}; });
  M('ux_crownbanner', (v, sd) => { const s = [box(.3, .3, 0, .7, .7, 4, 'marble'), cyl(.5, .45, .04, 4, 66, 'gold'), rod([.18, .45, 60], [.82, .45, 60], .7, 'gold'), ...[.18, .82].map(x => sph(x, .45, 60, 1.2, 'gold')),
      cyl(.5, .45, .08, 66, 68.4, 'gold', {cut: [cyl(.5, .45, .06, 66, 70, 'gold')]}), ...Array.from({length: 4}, (_, k) => cone(.5 + Math.cos(k*1.571)*.07, .45 + Math.sin(k*1.571)*.07, .025, 0, 68.4, 71, 'gold')),
      box(.21, .43, 26, .79, .47, 60, 'cpurple'), obox([.5, .45, 24], [.707, 0, .707], [0, 1, 0], [-.707, 0, .707], 5.6, .4, 5.6, 'cpurple', {cut: [box(-1, -1, 26, 2, 2, 99, 'cpurple')]}), box(.21, .425, 26, .79, .432, 27.2, 'gold', O),
      box(.4, .424, 44, .6, .432, 50, 'gold', ON), ...[.43, .5, .57].map(x => cone(x, .428, .02, 0, 50, 53, 'gold', ON))];
    return {w: 1, h: 1, solids: s}; });

  /* ---------------------------------------------------------------- the Roots */
  // the Under-Ash: a heap of burnt beams fallen from the roof, a drift of ash with a shield in it, a blackened rack of forge tools
  M('ux_burntbeams', (v, sd) => { const s = []; heap(s, sd, 1, .5, .8, .38, 4, 'ash', 8, O);
    for (const [x, y, ax, ay, len, z, tz] of [[.9, .5, 1, .15, 26, 4, 5], [1.1, .42, 1, -.4, 22, 7, -3], [1.0, .6, .8, .5, 18, 9.5, 6], [.6, .5, .3, 1, 12, 3.5, 2]]){
      s.push(lay(x, y, z, ax, ay, len, 2.6, 2.4, tz, 'char')); const L = len/2/K/Math.hypot(ax, ay)*.96, ex = x + ax*L, ey = y + ay*L;
      s.push(sph(ex, ey, z + tz*.5, 2, 'ember', ON), lean(ex, ey, z + tz*.5 - 1, ax*.03, ay*.03, 3, 1.4, 1.2, 'char')); }      // their ends burnt ragged, still glowing
    for (const [x, y] of [[.5, .4], [1.4, .62], [1.7, .4], [.3, .7]]) s.push(sph(x, y, 2.6, 1.1, 'ember', ON));
    return {w: 2, h: 1, solids: s}; });
  M('ux_ashdrift', (v, sd) => { const s = []; heap(s, sd, .5, .5, .5, .46, 10, 'ash', 10, O);
    s.push(obox([.4, .44, 8], [.9, .2, .38], [-.2, .98, 0], [-.37, -.08, .92], 5.2, 6, .7, 'iron'), sph(.38, .42, 9.7, 1.4, 'char'), rod([.66, .6, 6], [.78, .66, 14], .8, 'char'), rod([.74, .6, 11], [.84, .7, 10], .6, 'iron'));
    for (const [x, y, z] of [[.26, .62, 3], [.6, .3, 4], [.7, .74, 2.4]]) s.push(sph(x, y, z, .8, 'ember', ON));
    return {w: 1, h: 1, solids: s}; });
  M('ux_toolrack', (v, sd) => { const s = [];
    for (const x of [.14, .86]) s.push(box(x - .05, .14, 0, x + .05, .26, 36, 'char'), rod([x, .2, 10], [x, .02, 0], .8, 'char'), rod([x, .2, 10], [x, .4, 0], .8, 'char'));      // two posts on splayed feet
    s.push(box(.06, .14, 33, .94, .26, 37, 'char'));      // one stout rail, its pegs below: a rack, never a frame
    for (const [x, L, k] of [[.24, 14, 0], [.4, 19, 1], [.56, 11, 2], [.72, 17, 1], [.84, 9, 0]]){ s.push(box(x - .02, .26, 31, x + .02, .34, 33, 'oak', O), rod([x, .32, 31], [x, .32, 31 - L], .7, 'iron'));
      if (k === 1) s.push(rod([x, .32, 31 - L*.45], [x + .07, .32, 31 - L], .7, 'iron'), rod([x, .32, 31 - L*.45], [x - .07, .32, 31 - L - 1], .7, 'iron'));      // tongs, their jaws open
      else s.push(box(x - .09, .28, 31 - L - 3, x + .09, .38, 31 - L + 1, 'iron')); }      // hammers, heads down
    s.push(rod([.2, .5, 1], [.6, .7, 1.4], .6, 'iron'), box(.56, .64, 0, .7, .78, 3, 'iron'));
    heap(s, sd, .5, .6, .4, .3, 1.6, 'ash', 4, O);
    return {w: 1, h: 1, solids: s}; });

  // the Root Halls: a great snarl of roots across the floor, a stone gripped by roots, a cocoon hung from a root
  M('ux_rootsnarl', (v, sd) => { const s = [];
    for (let k = 0; k < 7; k++){ const x0 = .05 + hh(sd, k, 1)*.7, x1 = 1.25 + hh(sd, k, 2)*.7, y0 = k % 2 ? .08 + hh(sd, k, 3)*.3 : .62 + hh(sd, k, 3)*.3, y1 = k % 2 ? .62 + hh(sd, k, 4)*.3 : .08 + hh(sd, k, 4)*.3, zm = 3 + hh(sd, k, 5)*8, xm = (x0 + x1)/2 + (hh(sd, k, 6) - .5)*.7, ym = (y0 + y1)/2;
      const r = .9 + hh(sd, k, 7)*1.1, z2 = zm + 4; s.push(rod([x0, y0, -1], [xm - .2, ym, z2], r, k % 3 ? 'bark' : 'gnarl'), rod([xm - .2, ym, z2], [xm + .2, ym, z2 + 1], r*.9, k % 3 ? 'bark' : 'gnarl'), rod([xm + .2, ym, z2 + 1], [x1, y1, -1], r*.8, k % 3 ? 'bark' : 'gnarl')); }      // each root an arch, out of the floor and back in, light under it
    for (const [x, y, z, r] of [[.8, .5, 13, 2.4], [1.25, .46, 15, 2.8]]) s.push(ell(x, y, z, r/K*1.1, r/K, r, 'gnarl'));      // the knots where they cross
    heap(s, sd + 3, .3, .5, .28, .3, 1.6, 'earth', 3, O); heap(s, sd + 5, 1.7, .5, .26, .3, 1.4, 'earth', 3, O);
    for (const [x, y, z] of [[.4, .3, 4], [1.6, .7, 3]]) s.push(sph(x, y, z, 1.4, 'moss', O));
    return {w: 2, h: 1, solids: s}; });
  M('ux_rootcage', (v, sd) => { const s = [lean(.5, .5, 0, .01, -.01, 18, 6, 5, 'stone'), lean(.52, .52, 16, -.02, .01, 4, 4, 3.2, 'stone'), lean(.6, .46, 15, .03, 0, 3, 2, 2, 'rstone3')];
    for (let k = 0; k < 6; k++){ const a = k*1.047 + hh(sd, k, 1)*.4; s.push(rod([.5 + Math.cos(a)*.46, .5 + Math.sin(a)*.46, 0], [.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.26, 10], 1.6, 'bark'), rod([.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.26, 10], [.5 + Math.cos(a + 1.4)*.2, .5 + Math.sin(a + 1.4)*.2, 22 + hh(sd, k, 2)*6], 1.1, 'bark')); }
    s.push(rod([.5, .5, 26], [.5, .5, 40], 1.2, 'gnarl'), rod([.5, .5, 36], [.3, .4, 44], .8, 'gnarl'));
    heap(s, sd, .5, .5, .44, .4, 2, 'earth', 5, O);
    return {w: 1, h: 1, solids: s}; });
  M('ux_cocoon', (v, sd) => { const s = [cone(.2, .3, .16, .08, 0, 10, 'bark'), rod([.2, .3, 8], [.24, .34, 40], 2, 'bark'), rod([.24, .34, 40], [.6, .5, 46], 1.6, 'bark'), rod([.6, .5, 46], [.74, .56, 42], 1.1, 'bark'),
      rod([.2, .3, 4], [.02, .5, 0], 1, 'bark'), rod([.2, .3, 4], [.4, .1, 0], 1, 'bark'), rod([.66, .52, 44], [.66, .52, 34], .4, 'cream', O),
      ell(.66, .52, 26, .14, .13, 9, 'pale'), ell(.66, .52, 27, .145, .135, 1, 'cream', O), ell(.66, .52, 21, .14, .13, .8, 'cream', O), ell(.68, .46, 28, .05, .02, 2, 'marble', O)];
    for (const [a, b] of [[[.66, .52, 34], [.24, .34, 30]], [[.66, .52, 30], [.9, .9, 0]], [[.6, .5, 46], [.9, .2, 30]]]) s.push(rod(a, b, .25, 'cream', O));
    heap(s, sd, .6, .7, .26, .2, 1.4, 'earth', 3, O);
    return {w: 1, h: 1, solids: s}; });

  // the Drowned Undercroft: two vaulting stubs with their ribs broken off and one lying in the water, a pier's ribs, a reedy pool
  const pier = (s, sd, x, y, z1, ribs) => { s.push(box(x - .17, y - .17, 0, x + .17, y + .17, 3, 'stone'), cyl(x, y, .12, 3, z1, 'stone'), box(x - .16, y - .16, z1, x + .16, y + .16, z1 + 3, 'stone'),
      ...[0, 1, 2].map(k => cyl(x, y, .125, 3 + k*1.6, 4 + k*1.6, 'moss', O)));
    ribs.forEach(([ax, ay], j) => { let p = [x + ax*.1, y + ay*.1, z1 + 2]; const n = 2 + Math.floor(hh(sd, j, 1)*2);
      for (let k = 0; k < n; k++){ const q = [p[0] + ax*(.1 + k*.04), p[1] + ay*(.1 + k*.04), p[2] + 4 - k*1.6]; s.push(rod(p, q, 1.7, 'stone')); p = q; }      // springing out and over, as a vault's rib does
      s.push(lean(p[0], p[1], p[2] - 1.5, ax*.02, ay*.02, 2.4, 1.6, 1.4, 'rstone3')); }); };      // each rib snapped off where it broke, ragged
  M('ux_vaultstub', (v, sd) => { const s = [ell(1, .55, 0, .55, .3, .5, 'dwater', ON)];
    pier(s, sd, .22, .45, 26, [[1, 0], [.7, .7], [0, 1]]); pier(s, sd + 5, 1.78, .45, 22, [[-1, 0], [-.7, .7]]);
    s.push(lay(1, .58, 2, 1, .25, 16, 1.8, 1.8, 3, 'stone'), lay(1.06, .5, 1.6, .5, -1, 8, 2, 1.6, 0, 'rstone3'));
    chips(s, sd, [[.6, .82], [1.4, .2], [1.5, .86]], 'rstone3', 1.6);
    return {w: 2, h: 1, solids: s}; });
  M('ux_ribpier', (v, sd) => { const s = []; pier(s, sd, .5, .5, 30, [[1, 0], [-1, 0], [0, 1], [.7, .7]]); chips(s, sd, [[.18, .82], [.84, .22]], 'rstone3', 1.6); s.push(ell(.5, .8, 0, .3, .14, .4, 'dwater', ON)); return {w: 1, h: 1, solids: s}; });
  M('ux_reedpool', (v, sd) => { const s = [ell(.5, .52, 0, .42, .36, .6, 'dwater', ON)];
    for (let k = 0; k < 11; k++){ const a = k*.57 + hh(sd, k, 1)*.3, r = .4 + hh(sd, k, 2)*.06; s.push(lean(.5 + Math.cos(a)*r, .52 + Math.sin(a)*r*.86, 0, 0, 0, 1.4 + hh(sd, k, 3)*2, 2 + hh(sd, k, 4)*1.4, 1.6, k % 3 ? 'stone' : 'moss')); }
    for (let k = 0; k < 9; k++){ const x = .26 + hh(sd, k, 5)*.24, y = .24 + hh(sd, k, 6)*.3; s.push(rod([x, y, 0], [x + (hh(sd, k, 7) - .5)*.1, y, 12 + hh(sd, k, 8)*10], .4, k % 3 ? 'grass' : 'willow', O)); }
    s.push(rod([.68, .46, 0], [.72, .44, 16], 1.3, 'oak'), lean(.72, .44, 15.5, .02, 0, 2.4, 1.3, 1.1, 'oak'), rod([.69, .46, 6], [.82, .7, 0], .4, 'rope', O));
    return {w: 1, h: 1, solids: s}; });

  // the Bone Orchards: pale fruit trees in a long tub, one tree in its tub, the pickers' ladder and basket
  const fruitTree = (s, sd, x, y, z0, h) => { s.push(rod([x, y, z0], [x + .03, y, z0 + h*.35], 1.8, 'pale'));      // a short pale trunk, its limbs gnarled out wide, a broad low crown
    for (let k = 0; k < 4; k++){ const a = k*1.57 + hh(sd, k, 9)*.8, m = [x + Math.cos(a)*.14, y + Math.sin(a)*.1, z0 + h*.5], e = [x + Math.cos(a)*.3, y + Math.sin(a)*.2, z0 + h*.66]; s.push(rod([x + .03, y, z0 + h*.33], m, 1.1, 'pale'), rod(m, e, .8, 'pale')); }
    for (let k = 0; k < 11; k++){ const a = k*.57 + hh(sd, k, 1), r = .08 + hh(sd, k, 2)*.24; s.push(ell(x + Math.cos(a)*r, y + Math.sin(a)*r*.7, z0 + h*(.68 + hh(sd, k, 3)*.22), .2, .17, 3 + hh(sd, k, 4)*1.4, k % 3 ? 'oakleaf' : 'autumn', O)); }
    for (let k = 0; k < 8; k++){ const a = k*.8 + hh(sd, k, 5), r = .18 + hh(sd, k, 6)*.12; s.push(sph(x + Math.cos(a)*r, y + Math.sin(a)*r*.7 + .04, z0 + h*(.6 + hh(sd, k, 7)*.12), 1.2, 'apple')); } };
  M('ux_tubtrees', (v, sd) => { const s = [box(.06, .2, 0, 1.94, .8, 10, 'oak', {cut: [box(.12, .26, 8, 1.88, .74, 14, 'oak')]}), box(.12, .26, 7, 1.88, .74, 8.6, 'earth', O), ...[2, 7.5].map(z => box(.05, .19, z, 1.95, .81, z + 1, 'iron', O)), ...[.06, 1.94].map(x => box(x - .04, .18, 0, x + .04, .82, 11, 'oak'))];
    fruitTree(s, sd, .5, .5, 8, 42); fruitTree(s, sd + 9, 1.5, .5, 8, 46);
    for (const [x, y] of [[.3, .9], [1.1, .92], [1.74, .88]]) s.push(sph(x, y, 1, 1, 'apple'));
    return {w: 2, h: 1, solids: s}; });
  M('ux_tubtree', (v, sd) => { const s = [cone(.5, .5, .3, .36, 0, 9, 'oak', {cut: [cyl(.5, .5, .3, 7, 14, 'oak')]}), cyl(.5, .5, .3, 6, 7.6, 'earth', O), ...[2, 6.5].map(z => cyl(.5, .5, .31 + z*.007, z, z + .9, 'iron', O))];
    fruitTree(s, sd, .5, .5, 7, 40); s.push(sph(.22, .84, 1, 1, 'apple'), sph(.82, .76, 1, 1, 'apple'));
    return {w: 1, h: 1, solids: s}; });
  M('ux_ladderpick', (v, sd) => { const s = [];
    for (const x of [.08, .56]) s.push(rod([x, .76, 0], [.32, .36, 40], 1.2, 'wood'));
    s.push(rod([.32, .08, 0], [.32, .36, 40], 1.2, 'wood'));
    for (let k = 1; k < 8; k++){ const t = k/8.5; s.push(rod([.08 + .24*t, .76 - .4*t, 40*t], [.56 - .24*t, .76 - .4*t, 40*t], .7, 'wood')); }
    s.push(cone(.74, .7, .18, .24, 0, 11, 'osier', {cut: [cyl(.74, .7, .21, 3, 14, 'osier')]}), rod([.52, .7, 11], [.96, .7, 11], .7, 'osier', O));
    for (const [x, y] of [[.68, .66], [.8, .74], [.74, .68], [.82, .64], [.7, .76]]) s.push(sph(x, y, 10.5, 1.5, 'apple'));
    s.push(sph(.9, .88, 1, 1, 'apple'));
    return {w: 1, h: 1, solids: s}; });

  // the Lightless Deep: an outcrop of black glass, a heap of its shards and a broken pick, a cart off its rails
  const blackShard = (s, sd, k, x, y, h, w, m) => s.push(lean(x, y, 0, (hh(sd, k, 1) - .5)*.035, (hh(sd, k, 2) - .5)*.035, h, w, w*.6, m || 'ux_obsid'), cone(x + (hh(sd, k, 3) - .5)*.04, y, w/K*.6, 0, h*.86, h*1.04, m || 'ux_obsid', O));
  M('ux_blackglass', (v, sd) => { const s = []; heap(s, sd, 1, .55, .8, .36, 4, 'rbasalt', 7);
    [[.3, .5, 14, 3], [.55, .4, 26, 4], [.72, .6, 18, 3], [.95, .45, 34, 4.4], [1.16, .58, 22, 3.4], [1.36, .4, 28, 3.6], [1.56, .62, 12, 2.6], [1.74, .46, 18, 3]].forEach(([x, y, h, w], k) => blackShard(s, sd, k, x, y, h, w));
    for (const [x, y, z] of [[.95, .55, 22], [.55, .48, 14], [1.36, .48, 18]]) s.push(box(x - .02, y, z, x + .02, y + .006, z + 6, 'pviolet', ON));      // a glint along a face
    chips(s, sd, [[.2, .86], [.6, .88], [1.5, .86], [1.86, .2]], 'ux_obsid', 1.6);
    return {w: 2, h: 1, solids: s}; });
  M('ux_shardpile', (v, sd) => { const s = []; heap(s, sd, .5, .5, .42, .38, 4, 'rbasalt', 6);
    [[.4, .44, 16, 3.4], [.6, .52, 11, 3], [.48, .66, 8, 2.6], [.68, .32, 7, 2.2], [.28, .66, 6, 2]].forEach(([x, y, h, w], k) => blackShard(s, sd, k, x, y, h, w));
    s.push(rod([.22, .8, 1], [.6, .9, 4], .7, 'pittimber'), obox([.2, .8, 1.2], [0, 1, 0], [1, 0, 0], [0, 0, 1], 4, .6, .8, 'iron'), sph(.3, .5, 3.4, .7, 'pviolet', ON));
    return {w: 1, h: 1, solids: s}; });
  M('ux_derailcart', (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++) s.push(lay(.18 + k*.33, .5, .5, .05, 1, 14, 1.8, .6, 0, 'pittimber'));
    s.push(box(.02, .28, 1, 1.1, .32, 2, 'iron'), box(.02, .68, 1, 1.98, .72, 2, 'iron'), rod([1.1, .3, 1.5], [1.6, .2, 7], .5, 'iron'), rod([1.6, .2, 7], [1.9, .18, 6], .5, 'iron'));      // a rail torn up and bent
    s.push(box(1.0, .2, 0, 1.7, .62, 12, 'pittimber', {cut: [box(1.05, .27, 1, 1.65, .7, 11, 'pittimber')]}), ...[1.0, 1.7].map(x => box(x - .02, .19, 0, x + .02, .63, 12.4, 'iron', O)),      // the cart on its side, its mouth to the front
      ...[[1.1, .3], [1.6, .3]].map(([x, y]) => rod([x, y + .02, 3], [x, y - .06, 3], 3, 'iron')), rod([.72, .88, 2.6], [.72, .94, 2.6], 2.6, 'iron'));      // the cart on its side, a wheel off
    heap(s, sd, 1.34, .74, .34, .2, 4, 'slag', 7); for (const [x, y] of [[.9, .84], [1.7, .9], [.6, .76]]) s.push(sph(x, y, 1.4, 1.8, 'basalt'));
    return {w: 2, h: 1, solids: s}; });

  // the Lungs: a great breathing bellows, a ribbed windpipe rising and bending into the wall, a cluster of air sacs
  M('ux_bellows', (v, sd) => { const s = [box(.04, .2, 0, 1.96, .8, 3, 'stone')];
    s.push(obox([1, .5, 6], [1, 0, 0], [0, 1, 0], [0, 0, 1], 15, 5.4, 1.4, 'oak'), obox([1, .5, 22], [.996, 0, .09], [0, 1, 0], [-.09, 0, .996], 15, 5.4, 1.4, 'oak'));
    for (let k = 0; k < 6; k++){ const z = 8 + k*2.4, t = Math.sin((k + .5)/6*Math.PI); s.push(ell(1 - .05*k, .5, z, .72 + t*.14, .3 + t*.08, 1.6, k % 2 ? 'ux_flesh' : 'leather')); }      // its pleats, skin and hide
    s.push(cone(.22, .5, .1, .04, 8, 12, 'iron'), rod([.26, .5, 10], [.05, .5, 4], 1.6, 'iron'), ell(.05, .5, 1, .1, .14, 1.4, 'soot', ON));      // its nozzle down into a vent
    s.push(box(1.8, .44, 3, 1.88, .56, 34, 'oak'), rod([1.84, .5, 33], [1.2, .5, 26], 1, 'oak'), rod([1.2, .5, 26], [1.2, .5, 23], .5, 'iron'), rod([1.84, .5, 33], [1.98, .5, 37], 1, 'oak'));
    for (const [x, z] of [[.6, 14], [1.4, 12]]) s.push(rod([x, .82, z], [x + .05, .9, 0], .5, 'ux_vessel', O));
    return {w: 2, h: 1, solids: s}; });
  M('ux_windpipe', (v, sd) => { const s = [ell(.5, .62, 0, .3, .26, 1.4, 'ux_flesh', O)]; let p = null;
    for (let k = 0; k <= 16; k++){ const t = k/16, a = t*Math.PI*.6, q = [.5, .62 - Math.sin(a)*.5, 2 + t*44];
      s.push(ell(q[0], q[1], q[2], .19, .17, 1.2, k % 2 ? 'pale' : 'ux_flesh')); if (p) s.push(rod(p, q, 3.2, 'ux_flesh', O)); p = q; }
    s.push(rod([.4, .6, 2], [.12, .9, 0], 1.2, 'ux_vessel'), rod([.62, .62, 3], [.9, .8, 0], 1, 'ux_vessel'));
    return {w: 1, h: 1, solids: s}; });
  M('ux_alveoli', (v, sd) => { const s = [ell(.5, .5, 0, .42, .38, 1.4, 'ux_flesh', O)];
    for (let k = 0; k < 9; k++){ const a = k*.7 + hh(sd, k, 1), r = k ? .12 + hh(sd, k, 2)*.22 : 0, z = 6 + hh(sd, k, 3)*12, rr = 3 + hh(sd, k, 4)*2.4, x = .5 + Math.cos(a)*r, y = .5 + Math.sin(a)*r*.9;
      s.push(rod([.5, .5, 0], [x, y, z], .7, 'ux_vessel', O), sph(x, y, z + rr*.7, rr, k % 3 ? 'ux_flesh' : 'red'), ell(x - .03, y - .03, z + rr*1.2, rr/K*.3, rr/K*.2, rr*.2, 'marble', ON)); }
    return {w: 1, h: 1, solids: s}; });

  // the Furnace Veins: a rock shot with glowing ore, a crucible tipped and its slag, a stack of ingots
  M('ux_orevein', (v, sd) => { const s = [];
    for (let k = 0; k < 7; k++){ const x = .25 + k*.25 + (hh(sd, k, 1) - .5)*.12, y = .35 + hh(sd, k, 2)*.3, h = 12 + hh(sd, k, 3)*16*(1 - Math.abs(k - 3)/5); s.push(lean(x, y, 0, (hh(sd, k, 4) - .5)*.03, (hh(sd, k, 5) - .5)*.02, h, 5 + hh(sd, k, 6)*2, 4.4, k % 2 ? 'rbasalt' : 'basalt')); }
    heap(s, sd, 1, .62, .9, .3, 5, 'rbasalt', 6);
    for (let k = 0; k < 7; k++){ const x0 = .14 + k*.26, z0 = 2 + hh(sd, k, 7)*5, z1 = z0 + 6 + hh(sd, k, 8)*8; s.push(rod([x0, .93, z0], [x0 + .16, .93, z1], .9, 'ux_ore', ON), rod([x0 + .16, .93, z1], [x0 + .3, .93, z1 - 4], .7, 'ux_ore', ON)); }      // the veins along its face
    for (const [x, y, z] of [[.6, .5, 22], [1.3, .55, 20], [1, .45, 26], [.3, .6, 14], [1.7, .5, 15]]) s.push(lean(x, y, z - 3, .01, .02, 5, 1.2, 1, 'ux_ore', ON));      // glowing crystals broken through its top
    return {w: 2, h: 1, solids: s}; });
  M('ux_slagpour', (v, sd) => { const s = [box(.1, .2, 0, .24, .34, 22, 'iron'), box(.1, .66, 0, .24, .8, 22, 'iron'), rod([.17, .27, 20], [.17, .73, 20], .8, 'iron'),
      obox([.3, .5, 18], [.8, 0, -.6], [0, 1, 0], [.6, 0, .8], 5, 5, 5, 'basalt', {cut: [obox([.34, .5, 20], [.8, 0, -.6], [0, 1, 0], [.6, 0, .8], 3.8, 3.8, 5, 'basalt')]}), rod([.42, .5, 16], [.56, .54, 3], 1.6, 'ux_ore', ON)];
    heap(s, sd, .66, .58, .3, .26, 2.6, 'slag', 6); s.push(ell(.6, .56, 1, .2, .16, 1.2, 'ux_ore', ON));
    for (const [x, y] of [[.82, .4], [.86, .78], [.5, .86]]) s.push(sph(x, y, 1, 1.4, 'slag'));
    return {w: 1, h: 1, solids: s}; });
  M('ux_ingotstack', (v, sd) => { const s = [box(.1, .14, 0, .9, .86, 2, 'pittimber')];
    for (let l = 0; l < 4; l++) for (let k = 0; k < 3; k++){ const c = .25 + k*.25, z = 2 + l*2.6, m = l === 3 ? 'gold' : l === 2 ? 'bronze' : 'iron';
      s.push(l % 2 ? box(c - .08, .2, z, c + .08, .8, z + 2.4, m) : box(.2, c - .08, z, .8, c + .08, z + 2.4, m)); }
    s.push(box(.3, .3, 12.4, .5, .4, 14.4, 'gold'));
    return {w: 1, h: 1, solids: s}; });

  // the Mirror Dark: two tall mirror frames (one cracked, one empty), a frame fallen from its broken stand, a pool of black glass
  const frame = (s, x, y, h, m, glass) => { s.push(box(x - .3, y - .08, 0, x + .3, y + .08, 3, m), box(x - .28, y - .05, 3, x - .22, y + .05, h, m), box(x + .22, y - .05, 3, x + .28, y + .05, h, m), box(x - .3, y - .06, h, x + .3, y + .06, h + 3, m), cone(x, y, .18, .02, h + 3, h + 9, m, {cut: [box(-9, -9, -1, 9, y - .06, 99, m), box(-9, y + .06, -1, 9, 9, 99, m)]}), sph(x, y + .07, h + 1.4, 1.2, 'pviolet'));
    if (glass) s.push(box(x - .22, y - .015, 3, x + .22, y + .015, h, glass, O)); };
  M('ux_mirrorframes', (v, sd) => { const s = []; frame(s, .5, .5, 52, 'black', 'navy'); frame(s, 1.48, .44, 46, 'black', null);
    for (const [a, b] of [[[.42, .53, 20], [.58, .53, 44]], [[.5, .53, 32], [.34, .53, 40]], [[.5, .53, 32], [.64, .53, 26]], [[.46, .53, 26], [.6, .53, 12]]]) s.push(rod(a, b, .2, 'lampglass', ON));      // the crack across its glass
    [[1.3, .72, 8, 2], [1.5, .66, 12, 2.4], [1.68, .78, 6, 1.6], [1.4, .86, 4, 1.4]].forEach(([x, y, h, w], k) => s.push(lean(x, y, 0, (hh(sd, k, 1) - .5)*.05, (hh(sd, k, 2) - .5)*.03, h, w, .4, 'navy')));      // the empty one's glass, in shards at its foot
    return {w: 2, h: 1, solids: s}; });
  M('ux_fallenframe', (v, sd) => { const s = [rod([.2, .2, 0], [.36, .36, 30], .8, 'black'), rod([.56, .2, 0], [.4, .36, 30], .8, 'black'), rod([.38, .7, 0], [.38, .55, 12], .8, 'black'), rod([.38, .5, 18], [.38, .4, 26], .8, 'black'),
      obox([.48, .52, 14], [1, 0, 0], [0, .94, .34], [0, -.34, .94], 7, 1.2, 14, 'black', {cut: [obox([.48, .52, 14], [1, 0, 0], [0, .94, .34], [0, -.34, .94], 5, 2, 11.4, 'black')]}), sph(.48, .62, 28, 1.2, 'pviolet')];
    [[.4, .78, 7, 2], [.6, .74, 10, 2.2], [.74, .86, 5, 1.6], [.24, .86, 4, 1.4], [.84, .6, 3, 1.2]].forEach(([x, y, h, w], k) => s.push(lean(x, y, 0, (hh(sd, k, 1) - .5)*.06, (hh(sd, k, 2) - .5)*.04, h, w, .4, k % 2 ? 'ux_obsid' : 'navy')));
    return {w: 1, h: 1, solids: s}; });
  M('ux_mirrorpool', (v, sd) => { const s = [ell(.5, .5, 0, .38, .34, .9, 'ux_obsid', ON), ell(.42, .44, .6, .12, .05, .4, 'pviolet', ON), ell(.6, .58, .6, .06, .03, .3, 'lampglass', ON)];
    for (let k = 0; k < 12; k++){ const a = k*.524 + hh(sd, k, 1)*.25, r = .4 + hh(sd, k, 2)*.06; s.push(lean(.5 + Math.cos(a)*r, .5 + Math.sin(a)*r*.9, 0, 0, 0, 2 + hh(sd, k, 3)*3.4, 2.2 + hh(sd, k, 4)*1.4, 1.8, k % 4 ? 'black' : 'ux_obsid')); }
    s.push(lean(.16, .18, 0, .01, .01, 10, 2, 1.2, 'ux_obsid'), cone(.17, .19, .06, 0, 9, 12, 'ux_obsid', O));
    return {w: 1, h: 1, solids: s}; });

  // the Moon Cistern: steps down into its water, a run of old copper pipes with a valve, a great water jar
  M('ux_cisternsteps', (v, sd) => { const s = [];
    for (let k = 0; k < 4; k++) s.push(box(.2, .04, 0, 1.8, .5 - k*.12, 2.4 + k*2.6, 'stone'));
    s.push(box(.2, .5, 0, 1.8, .98, .9, 'dwater', ON), box(.18, .5, 0, .22, .98, 3, 'stone'), box(1.78, .5, 0, 1.82, .98, 3, 'stone'));
    for (const x of [.1, 1.9]){ s.push(box(x - .08, .04, 0, x + .08, .9, 4, 'stone'));
      for (let k = 0; k < 3; k++){ const y = .2 + k*.3, h = k === 2 && x > 1 ? 6 + hh(sd, k, 1)*3 : 13; s.push(cyl(x, y, .045, 4, 4 + h, 'stone')); if (h < 13) s.push(lean(x, y, 3 + h, .02, 0, 2.4, 1, 1, 'rstone3')); }
      if (x < 1) s.push(box(x - .07, .12, 17, x + .07, .84, 19, 'stone')); }      // the balustrade, its far rail fallen
    s.push(lay(1.9, .9, 1.2, .3, 1, 8, 1.2, 1.1, 0, 'stone'));
    for (let k = 0; k < 4; k++) s.push(box(.2, .5 - k*.12 - .012, k*2.6, 1.8, .5 - k*.12 + .002, k*2.6 + 1.4, 'moss', O));      // the waterlines in moss
    return {w: 2, h: 1, solids: s}; });
  M('ux_pipes', (v, sd) => { const s = [];
    for (const x of [.3, 1.0, 1.7]) s.push(box(x - .12, .2, 0, x + .12, .8, 4, 'stone'));
    s.push(rod([0, .36, 7], [2, .36, 7], 3.2, 'ux_verd'), rod([0, .66, 6], [1.4, .66, 6], 2.4, 'ux_verd'), rod([1.4, .66, 6], [1.4, .66, 24], 2.4, 'ux_verd'), rod([1.4, .66, 24], [1.4, .2, 24], 2.4, 'ux_verd'),
      ...[.6, 1.4].map(x => cyl(x, .36, .2, 5.4, 8.6, 'bronze', {cut: [cyl(x, .36, .14, 0, 20, 'bronze')]})), sph(1.4, .66, 24, 3, 'bronze'));
    s.push(cyl(.6, .36, .04, 10, 14, 'iron'), ell(.6, .36, 15, .22, .22, .8, 'iron', {cut: [ell(.6, .36, 15, .16, .16, 2, 'iron')]}), rod([.39, .36, 15], [.81, .36, 15], .4, 'iron'), rod([.6, .15, 15], [.6, .57, 15], .4, 'iron'));      // its valve wheel
    s.push(rod([1.1, .4, 5], [1.1, .44, 1], .4, 'water', ON), ell(1.1, .5, 0, .24, .16, .5, 'dwater', ON), ell(1.6, .38, 3, .08, .08, 1.4, 'moss', O));
    return {w: 2, h: 1, solids: s}; });
  M('ux_waterjar', (v, sd) => { const s = [cyl(.5, .5, .3, 0, 3, 'stone', {cut: [cyl(.5, .5, .22, -1, 4, 'stone')]}), cone(.5, .5, .1, .3, 1, 12, 'clay'), ell(.5, .5, 18, .34, .34, 10, 'clay'), cone(.5, .5, .2, .14, 26, 30, 'clay'), cone(.5, .5, .14, .2, 30, 33, 'clay', {cut: [cyl(.5, .5, .12, 31, 35, 'clay')]}),
      cyl(.5, .5, .12, 31.5, 32, 'dwater', ON), cyl(.5, .5, .345, 19, 20.4, 'stone', O), ell(.5, .84, 22, .08, .02, 3.4, 'marble', O), ell(.54, .84, 22.6, .06, .02, 2.8, 'clay', O),
      rod([.62, .52, 33], [.86, .7, 6], .5, 'oak'), ell(.86, .7, 4.8, .06, .06, 1.6, 'oak'), ell(.5, .86, 0, .3, .12, .4, 'dwater', ON)];      // (the moon on its front)
    return {w: 1, h: 1, solids: s}; });

  // the Heart of the Hollow: great vessels rising from the floor and arching, a stone with its pulse in it, a dark clot
  const vessel = (s, pts, r, m) => { for (let k = 0; k + 1 < pts.length; k++) s.push(rod(pts[k], pts[k + 1], r, m), sph(...pts[k + 1], r*1.05, m)); };
  M('ux_vessels', (v, sd) => { const s = [ell(1, .5, 0, .9, .4, 1.4, 'ux_flesh', O)];
    const arc = (x0, x1, y, hgt) => Array.from({length: 9}, (_, k) => { const t = k/8; return [x0 + (x1 - x0)*t, y + Math.sin(t*Math.PI)*.08, Math.sin(t*Math.PI)*hgt]; });
    vessel(s, arc(.15, 1.6, .4, 40), 3.4, 'ux_vessel'); vessel(s, arc(.5, 1.9, .62, 28), 2.6, 'red');
    for (const [a, b] of [[[.6, .44, 31], [.4, .2, 44]], [[1.2, .46, 32], [1.4, .24, 46]], [[1.0, .66, 26], [.9, .9, 34]]]) vessel(s, [a, [(a[0] + b[0])/2, (a[1] + b[1])/2, (a[2] + b[2])/2 + 2], b], 1.2, 'ux_vessel');
    for (let k = 0; k < 6; k++){ const t = k/5; s.push(rod([.25 + t*1.3, .36, 4 + Math.sin(t*Math.PI)*34], [.3 + t*1.3, .34, 6 + Math.sin(t*Math.PI)*34], .5, 'rootglow', ON)); }
    for (const [x, z] of [[.7, 35], [1.3, 33]]) s.push(ell(x, .4, z, .14, .12, 4.4, 'ux_vessel'));      // its swellings, where the beat pushes
    return {w: 2, h: 1, solids: s}; });
  M('ux_pulsestone', (v, sd) => { const s = [lean(.5, .5, 0, .01, -.005, 40, 6.4, 5, 'stone'), lean(.52, .5, 38, -.02, 0, 5, 4.6, 3.6, 'stone'), lean(.44, .52, 37, .02, .01, 4, 2.4, 2.2, 'rstone3')];
    for (const [x, z, r] of [[.5, 24, 3.6], [.42, 12, 2.4], [.58, 32, 2]]) s.push(ell(x, .74, z, r/K*1.1, r/K*.6, r, 'ux_vessel'));
    for (let k = 0; k < 5; k++){ const z0 = 4 + k*7; s.push(rod([.32 + (k % 2)*.3, .75, z0], [.44 + (k % 2)*.1, .76, z0 + 6], .5, 'rootglow', ON)); }
    heap(s, sd, .5, .5, .42, .38, 2, 'earth', 4, O); s.push(rod([.4, .7, 2], [.1, .9, 0], 1, 'ux_vessel'), rod([.62, .7, 2], [.9, .86, 0], .9, 'ux_vessel'));
    return {w: 1, h: 1, solids: s}; });
  M('ux_clot', (v, sd) => { const s = []; heap(s, sd, .5, .5, .42, .38, 12, 'tr_ruby', 7); heap(s, sd + 4, .48, .46, .3, .26, 14, 'soot', 4);
    for (let k = 0; k < 4; k++){ const a = k*1.57 + hh(sd, k, 1); s.push(rod([.5 + Math.cos(a)*.28, .5 + Math.sin(a)*.26, 6], [.5 + Math.cos(a)*.5, .5 + Math.sin(a)*.48, 0], 1.4, 'ux_vessel')); }
    for (const [x, y, z] of [[.4, .6, 13], [.62, .4, 11]]) s.push(sph(x, y, z, 1, 'rootglow', ON));
    return {w: 1, h: 1, solids: s}; });
}
