/* Twice the art: the townb zone's new 3D pieces (their data in src/world/more/townb.js): the towns' outskirts and edges,
   the working country round the walls (mills, kilns, the quarry, the farms and the orchards), the waterfront outside the
   walls, the gate approaches and the roads in, the graveyard, the fair's ground, the old ruins. Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut: a ruin's top, a quarry's face, a spoil heap, a drystone
   fold are staggered blocks and overlapping stones (rag, heap). Heights in px: a hero 25 px = 175 cm, so 1 px = 7 cm. */
export function townbModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, wedge, gore, R5, hh, K} = P;
  Object.assign(MAT, {
    ox_lime: {r: R5('#fbfaf4', '#eeebe0', '#d8d2c2', '#b4ac98', '#867e6c'), tex: 'rough'},            // burnt lime, white and crumbling
    ox_cut: {r: R5('#f4ecd8', '#e4d8bc', '#ccbe9e', '#a89a7a', '#7c7058'), tex: 'block'},             // fresh-cut limestone, the quarry's blocks
    ox_face: {r: R5('#e0d6be', '#c8bc9e', '#aa9e80', '#877c62', '#5e5644'), tex: 'rough'},           // the quarry's weathered face
    ox_hazel: {r: R5('#b8945e', '#9a7848', '#7c5e36', '#5e4628', '#3e2e1a'), tex: 'bands'},          // woven hazel hurdles
    ox_greenbrick: {r: R5('#e6b08a', '#d0946e', '#b47a56', '#8e5c40', '#5e3c2a'), tex: 'brick'},     // unfired bricks drying
    ox_pig: {r: R5('#f8d0c4', '#eab0a2', '#d08e80', '#a86a60', '#764a44')},
    ox_wool: {r: R5('#f6f2e8', '#e4dccc', '#cac0aa', '#a49a84', '#786e5c'), tex: 'rough'},
    ox_tar: {r: R5('#5c5048', '#463c36', '#342c28', '#241e1c', '#161212'), tex: 'grain'},
    ox_pomace: {r: R5('#e8b870', '#cc9650', '#a8763a', '#82582a', '#5a3c1c'), tex: 'rough'},
    ox_hide: {r: R5('#e8cfa4', '#d0b280', '#b09060', '#8a6c44', '#5e482c'), tex: 'rough'},
    ox_tanliquor: {r: R5('#8a6a44', '#6c5034', '#523a26', '#3a281a', '#241810')},
    ox_ivy: {r: R5('#7aa856', '#5c8c40', '#467030', '#325424', '#203816'), tex: 'leaf'},
    ox_reed: {r: R5('#e8d49a', '#d0b878', '#b49a5c', '#907844', '#66542e'), tex: 'straw'},
    ox_ore: {r: R5('#b8806a', '#9a6250', '#7a4a3c', '#5a342c', '#3a201c'), tex: 'rough'},
    ox_ice: {r: R5('#f8feff', '#dcf2fc', '#b4dcf2', '#88bce0', '#5a90bc')},
    ox_paint: {r: R5('#f0c060', '#d89c3c', '#b47c2a', '#8a5c1e', '#5e3e14')}});
  const ST = ['rstone', 'rstone2', 'rstone3'];
  // a ragged run of dry stone from (x0, y0) to (x1, y1), z0 to about z1: blocks staggered along its length, each its own
  // stone, the top uneven, a coping stone left here and there and a few fallen at its foot (never one clean block)
  const rag = (s, x0, y0, x1, y1, z0, z1, sd, m, lo) => { const ax = x1 - x0 >= y1 - y0, L = ax ? x1 - x0 : y1 - y0, n = Math.max(2, Math.round(L/.2)), lo0 = lo == null ? .55 : lo;
    for (let i = 0; i < n; i++){ const a = L*i/n, b = Math.min(L, L*(i + 1)/n + .015), t = z0 + (z1 - z0)*(lo0 + (1 - lo0)*hh(sd, i, 7)), j = (hh(sd, i, 9) - .5)*.05, mm = m || ST[(sd + i) % 3];
      const r = ax ? [x0 + a, y0 + j, x0 + b, y1 + j] : [x0 + j, y0 + a, x1 + j, y0 + b];
      s.push(box(r[0], r[1], z0, r[2], r[3], t, mm));
      if (hh(sd, i, 11) < .45){ const c = ax ? [r[0] + .02, r[1] - .015, r[2] - .03, r[3] + .015] : [r[0] - .015, r[1] + .02, r[2] + .015, r[3] - .03]; s.push(box(c[0], c[1], t, c[2], c[3], t + 1.2 + 2*hh(sd, i, 12), ST[(sd + i + 1) % 3])); } }
    for (let k = 0; k < Math.round(L*2); k++){ const u = hh(sd, k, 13), w = hh(sd, k, 14) < .5 ? -1 : 1, px = ax ? x0 + L*u : (x0 + x1)/2 + w*Math.max(0, (x1 - x0)/2 - .05), py = ax ? (y0 + y1)/2 + w*Math.max(0, (y1 - y0)/2 - .05) : y0 + L*u;
      s.push(ell(Math.min(x1 - .02, Math.max(x0 + .02, px)), Math.min(y1 - .02, Math.max(y0 + .02, py)), 1, .07 + .04*hh(sd, k, 15), .06 + .03*hh(sd, k, 16), 1.8, ST[k % 3])); }
    return s; };
  // a ragged heap: overlapping lumps round (cx, cy), radii rx, ry (tiles), height h (px), sunk to the ground
  const heap = (s, cx, cy, rx, ry, h, m, sd, n) => { n = n || 7; const flat = [box(cx - 3, cy - 3, -60, cx + 3, cy + 3, 0, m)];
    s.push(ell(cx, cy, 0, rx*.8, ry*.8, h*.85, m, {cut: flat}));
    for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2 + hh(sd, k, 3), r = .35 + .45*hh(sd, k, 4), ex = cx + Math.cos(a)*rx*r, ey = cy + Math.sin(a)*ry*r;
      s.push(ell(ex, ey, 0, rx*(.3 + .2*hh(sd, k, 5)), ry*(.3 + .2*hh(sd, k, 6)), h*(.35 + .45*(1 - r)), m, {cut: flat})); }
    return s; };
  const stook = (s, x, y, m) => { s.push(cone(x, y, .13, .03, 0, 9, m || 'hay'), cyl(x, y, .07, 5, 6.4, 'straw', {noLine: true}), cone(x, y, .05, .015, 9, 12, m || 'hay', {noLine: true})); return s; };
  const sheep = (s, x, y, a, dark) => { const ca = Math.cos(a), sa = Math.sin(a);
    for (const [u, w] of [[.08, .05], [.08, -.05], [-.08, .05], [-.08, -.05]]) s.push(rod([x + ca*u - sa*w, y + sa*u + ca*w, 0], [x + ca*u - sa*w, y + sa*u + ca*w, 4], .5, 'soot', {noLine: true}));
    s.push(ell(x, y, 6, .1 + Math.abs(ca)*.08, .1 + Math.abs(sa)*.08, 3.4, 'ox_wool'), sph(x + ca*.17, y + sa*.17, 7.6, 1.6, dark ? 'soot' : 'black')); return s; };
  const pig = (s, x, y, a) => { const ca = Math.cos(a), sa = Math.sin(a);
    s.push(ell(x, y, 3.6, .1 + Math.abs(ca)*.08, .1 + Math.abs(sa)*.08, 2.8, 'ox_pig'), sph(x + ca*.17, y + sa*.17, 3.8, 1.9, 'ox_pig'), cyl(x + ca*.24, y + sa*.24, .03, 3, 4.4, 'ox_pig', {noLine: true}));
    for (const [u, w] of [[.08, .05], [.08, -.05], [-.08, .05], [-.08, -.05]]) s.push(cyl(x + ca*u - sa*w, y + sa*u + ca*w, .02, 0, 1.6, 'ox_pig', {noLine: true})); return s; };
  const hurdle = (s, x0, y0, x1, y1, h) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L/.12));
    for (let i = 0; i <= n; i++){ const t = i/n; s.push(rod([x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, 0], [x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, h + (i % 2)], .5, 'ox_hazel', {noLine: true})); }
    s.push(obox([(x0 + x1)/2, (y0 + y1)/2, h*.55], [(x1 - x0)/L, (y1 - y0)/L, 0], [-(y1 - y0)/L, (x1 - x0)/L, 0], [0, 0, 1], L*K/2, .7, h*.38, 'ox_hazel')); return s; };
  // a wheel in the y-z plane at x (a mill's, a treadwheel's): its two rims and spokes, paddles if asked
  const wheelYZ = (s, x, yc, zc, R, m, spokes, paddles, w) => { const n = 16, hw = w || .08;
    for (let k = 0; k < n; k++){ const a0 = k/n*Math.PI*2, a1 = (k + 1)/n*Math.PI*2;
      for (const dx of [-hw, hw]) s.push(rod([x + dx, yc + Math.cos(a0)*R/K, zc + Math.sin(a0)*R], [x + dx, yc + Math.cos(a1)*R/K, zc + Math.sin(a1)*R], 1, m));
      if (paddles) s.push(obox([x, yc + Math.cos(a0)*(R - 2)/K, zc + Math.sin(a0)*(R - 2)], [1, 0, 0], [0, Math.cos(a0), Math.sin(a0)], [0, -Math.sin(a0), Math.cos(a0)], (hw + .02)*K, 2.4, .5, m)); }
    for (let k = 0; k < (spokes || 6); k++){ const a = k/(spokes || 6)*Math.PI; s.push(rod([x, yc + Math.cos(a)*R/K, zc + Math.sin(a)*R], [x, yc - Math.cos(a)*R/K, zc - Math.sin(a)*R], .8, m)); }
    s.push(rod([x - hw - .08, yc, zc], [x + hw + .08, yc, zc], 1.8, 'iron')); return s; };
  // a striped tent wall and roof round (cx, cy), radius r, the stripes alternating two cloths
  const stripes = (s, cx, cy, r, zw, zr, cl, n) => { n = n || 12; for (let i = 0; i < n; i++){ const a0 = i/n*Math.PI*2, a1 = (i + 1)/n*Math.PI*2; s.push(wedge(cx, cy, r, a0, a1, 0, zw, cl[i % 2]), gore(cx, cy, r + .06, a0, a1, zw - 1.5, zr, cl[(i + 1) % 2])); } return s; };
  const CLOTH = [['red', 'cream'], ['blue', 'saffron'], ['green', 'cream'], ['crimson', 'ochre']];
  Object.assign(MODELS, {
    /* ------------------------------------------------------------------ the mills and the water */
    // a watermill: the millhouse (stone below, weatherboard above, a tiled roof), its overshot wheel at its +x end fed by
    // the race on its trestle from behind, the tail water running out under the wheel in its stone bed
    ox_watermill: (v) => { const s = [];
      s.push(box(.05, .15, 0, 1.85, 1.85, 16, v & 1 ? 'rstone' : 'stone'), box(.05, .15, 16, 1.85, 1.85, 30, 'grey'), gable(.0, .08, 1.9, 1.92, 30, 46, 'x', v & 2 ? 'slate' : 'tile'));
      s.push(box(.7, 1.84, 0, 1.15, 1.9, 13, 'oak'), box(.25, 1.85, 18, .55, 1.9, 25, 'soot', {noLine: true}), box(1.3, 1.85, 18, 1.6, 1.9, 25, 'soot', {noLine: true}));      // the door, two windows
      s.push(box(.3, .3, 40, .6, .6, 52, 'brick'));      // the stove's chimney
      s.push(box(1.9, 0, 0, 2.98, 2, 1, 'rstone2'), box(1.97, 0, .5, 2.9, 2, 1.6, 'water', {noLine: true}));      // the tail race in its stone bed
      wheelYZ(s, 2.42, 1, 16, 15, 'wood', 6, true, .16);
      s.push(box(2.2, .0, 30, 2.66, .55, 33, 'wood'), box(2.25, .0, 31.5, 2.61, .52, 32.6, 'water', {noLine: true}), rod([2.25, .1, 0], [2.25, .1, 30], 1.1, 'wood'), rod([2.62, .1, 0], [2.62, .1, 30], 1.1, 'wood'));      // the race on its trestle, spilling on the wheel's top
      s.push(box(2.32, .5, 24, 2.54, .58, 31, 'water', {noLine: true, noShadow: true}));
      return {w: 3, h: 2, solids: s, chim: [[.45, .45, 52, 1]]}; },
    // a mill race: a timber launder on trestles carrying the water, a sluice board at its head raised on its rack
    ox_millrace: (v) => { const s = [];
      for (const x of [.25, 1.5, 2.75]){ s.push(rod([x - .18, .5, 0], [x, .5, 14], 1, 'wood'), rod([x + .18, .5, 0], [x, .5, 14], 1, 'wood'), box(x - .22, .3, 13, x + .22, .7, 14.5, 'oak')); }
      s.push(box(0, .32, 14.5, 3, .68, 20, 'wood'), box(.02, .37, 16, 2.98, .63, 19.2, 'water', {noLine: true}));
      s.push(box(.06, .26, 14.5, .14, .74, 27, 'oak'), box(.36, .26, 14.5, .44, .74, 27, 'oak'), box(.14, .33, 19, .36, .67, 24 + (v & 1)*2, 'pittimber'), rod([.1, .3, 27], [.4, .3, 27], .9, 'iron'), box(.2, .38, 24, .3, .62, 27, 'iron'));
      if (v & 2) s.push(cyl(2.7, .5, .12, 0, 5, 'wood'), cyl(2.7, .5, .13, 2, 3, 'iron', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
    // spare millstones: two leant together, one lying flat, a dressing pick on it
    ox_millstones: (v) => { const s = [], m = v & 1 ? 'dark' : 'stone';
      s.push(cyl(.5, .5, .38, 0, 2.6, m, {cut: [cyl(.5, .5, .07, -1, 4, m)]}));
      s.push(rod([.36, .42, 7.4], [.36, .56, 7.4], 7.4, m), rod([.62, .5, 6.2], [.66, .64, 6.2], 6.2, m));      // two stood on edge against each other
      s.push(rod([.4, .7, 3], [.72, .66, 3], .5, 'wood'), box(.7, .62, 2.6, .78, .72, 3.6, 'iron'));
      return {w: 1, h: 1, solids: s}; },
    // a sluice: rough stone cheeks either side of the cut, a timber gate between them raised by a windlass across the top
    ox_sluice: (v) => { const s = [];
      rag(s, .0, .0, .55, 1, 0, 14, 21 + v, null, .85); rag(s, 1.45, .0, 2, 1, 0, 14, 23 + v, null, .85);
      s.push(box(.55, 0, 0, 1.45, 1, 1.6, 'water', {noLine: true}));
      s.push(box(.58, .4, 0, 1.42, .55, 10 + (v & 1)*3, 'pittimber'), box(.5, .38, 0, .6, .57, 22, 'oak'), box(1.4, .38, 0, 1.5, .57, 22, 'oak'));
      s.push(rod([.4, .47, 20], [1.6, .47, 20], 1.4, 'wood'), rod([1.6, .47, 20], [1.72, .47, 16], .6, 'iron'), rod([1, .47, 20], [1, .47, 13], .4, 'rope', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },

    /* ------------------------------------------------------------------ kilns, the quarry, the woodyards */
    // a lime kiln: a squat rubble-stone tower, battered, its draw arch to the front glowing, burnt lime heaped before it and
    // a barrow, its top ragged where the charge is loaded
    ox_limekiln: (v) => { const s = [];
      s.push(box(.1, .1, 0, 1.9, 1.7, 10, 'rstone'), box(.2, .18, 10, 1.8, 1.62, 20, 'rstone2'), box(.3, .25, 20, 1.7, 1.55, 26, 'rstone3'));
      rag(s, .3, .25, 1.7, .42, 26, 31, 31 + v, 'rstone'); rag(s, .3, 1.38, 1.7, 1.55, 26, 31, 37 + v, 'rstone2');
      s.push(ell(1, .9, 26, .55, .45, 2.4, 'ember', {noLine: true}));
      s.push(box(.72, 1.68, 0, 1.28, 1.74, 9, 'soot', {noLine: true}), box(.82, 1.7, 0, 1.18, 1.76, 4, 'ember', {noLine: true}));
      heap(s, .45, 1.84, .3, .12, 4, 'ox_lime', 3 + v, 4); s.push(box(1.45, 1.75, 0, 1.85, 1.98, 3, 'wood'), rod([1.5, 1.85, 3], [1.3, 1.9, 6], .5, 'wood'));
      return {w: 2, h: 2, solids: s, chim: [[1, .9, 30, 2]]}; },
    // a charcoal stack being built: billets stood on end round a central flue in a cone, half sheeted in turf, a ladder up
    ox_charstack: (v) => { const s = [];
      s.push(cone(1, 1, .88, .22, 0, 16, 'logs'));
      for (let k = 0; k < 7; k++){ const a0 = (k/7 + (v & 3)*.1)*Math.PI*2, a1 = a0 + Math.PI*2/7*.92; if (k % 3 === 2) continue; s.push(gore(1, 1, .91, a0, a1, 0, 17, k % 2 ? 'turf' : 'earth')); }
      s.push(cyl(1, 1, .12, 15, 19, 'char'), rod([1.85, 1.7, 0], [1.2, 1.15, 17], .8, 'wood'), rod([1.95, 1.55, 0], [1.3, 1.02, 17], .8, 'wood'));
      for (let k = 0; k < 5; k++) s.push(rod([1.88 - k*.13, 1.66 - k*.11, k*3.4 + 1], [1.98 - k*.13, 1.52 - k*.11, k*3.4 + 1], .5, 'wood', {noLine: true}));
      for (let k = 0; k < 5; k++) s.push(rod([.12 + k*.07, 1.75, 1 + (k % 2)*1.6], [.6 + k*.07, 1.9, 1 + (k % 2)*1.6], 1.4, 'logs'));
      return {w: 2, h: 2, solids: s, chim: [[1, 1, 19, 1]]}; },
    // a brick clamp-kiln: a block of brick with its fire holes along the front glowing, the top sealed in clay, a stack of
    // fired bricks and the fuel beside it
    ox_brickkiln: (v) => { const s = [];
      s.push(box(.1, .15, 0, 1.9, 1.6, 20, 'brick'), box(.16, .2, 20, 1.84, 1.55, 23, 'clay'));
      for (let k = 0; k < 4; k++){ const x = .3 + k*.42; s.push(box(x, 1.58, 0, x + .2, 1.64, 5, 'soot', {noLine: true}), box(x + .03, 1.6, .5, x + .17, 1.66, 3.5, 'ember', {noLine: true})); }
      s.push(box(1.4, 1.7, 0, 1.92, 1.95, 7, 'brick'), box(1.45, 1.74, 7, 1.88, 1.92, 9, 'brick'));
      for (let k = 0; k < 4; k++) s.push(rod([.1 + k*.1, 1.72, .8 + (k % 2)*1.5], [.7 + k*.08, 1.92, .8 + (k % 2)*1.5], 1.3, 'logs'));
      return {w: 2, h: 2, solids: s, chim: [[.6, .8, 23, 1], [1.4, .9, 23, 1]]}; },
    // a brick hack: green bricks set out in open courses to dry under a straw-thatched cover on low posts
    ox_brickhack: (v) => { const s = [];
      for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) for (let z = 0; z < 3; z++){ const x = .12 + c*.29 + (z % 2)*.04, y = .2 + r*.4; s.push(box(x, y, z*2.2, x + .22, y + .2, z*2.2 + 2, 'ox_greenbrick', {noLine: z < 2})); }
      for (const x of [.06, 1.94]) for (const y of [.12, .88]) s.push(cyl(x, y, .04, 0, 9, 'wood'));
      s.push(gable(0, .02, 2, .98, 8.4, 12.4, 'x', 'thatch'));
      return {w: 2, h: 1, solids: s}; },
    // a potter's kiln: a brick bottle with its stoke hole glowing, a few pots cooling on a board
    ox_potkiln: (v) => { const s = [];
      s.push(cone(.48, .45, .4, .3, 0, 18, 'brick'), cone(.48, .45, .3, .12, 18, 28, 'brick'), cyl(.48, .45, .14, 28, 30, 'soot'));
      s.push(box(.38, .82, 0, .58, .87, 5, 'soot', {noLine: true}), box(.41, .84, .5, .55, .89, 3.5, 'ember', {noLine: true}));
      s.push(box(.66, .74, 0, .98, .98, 2, 'wood')); for (const [x, y] of [[.73, .8], [.9, .82], [.8, .92]]) s.push(cone(x, y, .05, .035, 2, 5.4, 'clay'));
      return {w: 1, h: 1, solids: s, chim: [[.48, .45, 30, 1]]}; },
    // a quarry's face: a cliff of bedded stone cut back in steps, its top and its sides ragged, turf over its lip, a block
    // half cut out with wedges in its line, the spoil and the chips at its foot
    ox_quarryface: (v) => { const s = [];
      for (let i = 0; i < 8; i++){ const x0 = i*.375, x1 = Math.min(3, x0 + .4), t = 26 + 10*hh(v, i, 1), d = .55 + .25*hh(v, i, 2);
        s.push(box(x0, 0, 0, x1, d, t, i % 2 ? 'ox_face' : 'rstone2'), box(x0 + .03, 0, t, x1 - .04, d - .1 - .15*hh(v, i, 3), t + 2 + 3*hh(v, i, 4), 'ox_face'));
        if (hh(v, i, 5) < .6) s.push(box(x0 + .02, d - .02, 0, x1 - .02, d + .25, 8 + 6*hh(v, i, 6), 'ox_cut')); }
      for (let i = 0; i < 6; i++) s.push(ell(.25 + i*.5, .26, 36 + 3*hh(v, i, 10), .24, .2, 2.6, 'turf', {noLine: true}));      // turf and roots over the lip
      s.push(box(1.1, .82, 0, 1.75, 1.2, 9, 'ox_cut')); for (const x of [1.2, 1.38, 1.56]) s.push(box(x, 1.12, 7, x + .06, 1.22, 9.6, 'iron'));
      heap(s, 2.4, 1.4, .5, .4, 6, 'spoil', 7 + v, 8); heap(s, .45, 1.5, .35, .3, 4, 'ox_face', 11 + v, 5);
      return {w: 3, h: 2, solids: s}; },
    // a treadwheel crane: the great wheel in its frame (a man walks it), the jib raked up over the front, its fall carrying
    // a block in a lewis
    ox_quarrycrane: (v) => { const s = [];
      s.push(box(.2, .2, 0, 1.6, .5, 3, 'oak'), box(.2, 1.4, 0, 1.6, 1.7, 3, 'oak'));
      for (const y of [.35, 1.55]) s.push(rod([.4, y, 3], [.9, y, 34], 1.3, 'oak'), rod([1.4, y, 3], [.9, y, 34], 1.3, 'oak'));
      wheelYZ(s, .9, .95, 18, 14, 'wood', 8, false, .22);
      for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2; s.push(rod([.7, .95 + Math.cos(a)*14/K, 18 + Math.sin(a)*14], [1.1, .95 + Math.cos(a)*14/K, 18 + Math.sin(a)*14], .7, 'wood', {noLine: true})); }
      s.push(rod([.9, .3, 34], [.9, 1.9, 54], 1.6, 'oak'), rod([.9, .95, 18], [.9, 1.9, 54], .5, 'rope', {noLine: true}), rod([.9, 1.88, 53], [.9, 1.8, 13 + (v & 1)*4], .5, 'rope', {noLine: true}));
      s.push(box(.65, 1.6, 3 + (v & 1)*4, 1.15, 1.96, 11 + (v & 1)*4, 'ox_cut'), box(.86, 1.74, 11 + (v & 1)*4, .94, 1.82, 13 + (v & 1)*4, 'iron'));
      return {w: 2, h: 2, solids: s}; },
    // dressed blocks stacked in the yard, chocked on timbers, one with a mason's mark
    ox_stoneblocks: (v) => { const s = [];
      for (const y of [.15, .85]) s.push(box(.05, y - .05, 0, 1.95, y + .05, 1.4, 'wood'));
      s.push(box(.1, .1, 1.4, .95, .9, 7.4, 'ox_cut'), box(1.02, .12, 1.4, 1.9, .88, 7, 'ox_cut'), box(.3, .2, 7.4, 1.3, .85, 12.6 + (v & 1)*1.4, 'ox_cut'));
      s.push(box(.6, .85, 9, .8, .86, 11, 'soot', {noLine: true}), box(1.5, .2, 7, 1.85, .5, 9, 'ox_cut'));
      return {w: 2, h: 1, solids: s}; },
    // quarry spoil: broken stone heaped, ragged, a few chips run out from it
    ox_rubble: (v) => { const s = []; heap(s, .5, .5, .46, .44, 11 + (v & 1)*2, v & 2 ? 'ox_face' : 'spoil', 5 + v, 11); heap(s, .35, .6, .2, .2, 6, 'rstone2', 9 + v, 4);
      for (let k = 0; k < 5; k++) s.push(ell(.1 + .8*hh(v, k, 1), .1 + .8*hh(v, k, 2), .6, .05, .04, 1.2, 'ox_cut', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a mason's banker: a stout bench of stone and timber, a block on it being dressed, the mallet and the chisels, a canvas
    // shade on poles over it
    ox_banker: (v) => { const s = [];
      s.push(box(.15, .3, 0, .45, .7, 9, 'stone'), box(1.55, .3, 0, 1.85, .7, 9, 'stone'), box(.1, .25, 9, 1.9, .75, 11, 'oak'));
      s.push(box(.6, .35, 11, 1.25, .68, 16.4, 'ox_cut'), box(.62, .37, 16.4, 1.0, .66, 17.4, 'ox_cut'), cyl(1.5, .5, .09, 11, 13.4, 'wood'), rod([1.5, .5, 12], [1.7, .62, 12.3], .5, 'wood'), rod([1.3, .42, 11.3], [1.45, .38, 11.3], .3, 'iron'));
      for (const [x, y] of [[.05, .05], [1.95, .05], [.05, .95], [1.95, .95]]) s.push(cyl(x, y, .03, 0, y < .5 ? 30 : 26, 'wood'));
      s.push(pent(0, 0, 2, 1, 30, 26, 'y', 'canvas'));
      heap(s, 1.0, .88, .3, .06, 1.6, 'ox_cut', 5 + v, 4);
      return {w: 2, h: 1, solids: s}; },
    // a saw pit: a log on its trestles over the pit, the long saw standing in its cut, the sawdust heaped round
    ox_sawpit: (v) => { const s = [];
      s.push(box(.3, .25, 0, 2.7, .75, .3, 'soot', {noLine: true}));
      for (const x of [.25, 2.75]) s.push(box(x - .08, .15, 0, x + .08, .85, 1.2, 'oak'));
      for (const x of [.6, 2.4]) s.push(rod([x, .2, 0], [x, .5, 9], 1, 'wood'), rod([x, .8, 0], [x, .5, 9], 1, 'wood'));
      s.push(rod([.2, .5, 12], [2.8, .5, 12], 3.4, 'logs'), rod([1.7, .5, 12], [2.8, .5, 12], 3.5, 'newwood', {noLine: true}));
      s.push(box(1.66, .47, 2, 1.7, .53, 28, 'steel'), box(1.6, .42, 26, 1.76, .58, 28, 'wood'), box(1.6, .42, 2, 1.76, .58, 3.4, 'wood'));
      heap(s, 1.5, .55, .5, .3, 1.4, 'newwood', 3 + v, 5);
      return {w: 3, h: 1, solids: s}; },
    // felled logs stacked in a pyramid and chocked, their sawn ends pale
    ox_logstack: (v) => { const s = [], r = 3.3;
      for (const [z, ys] of [[r, [.2, .5, .8]], [r*2.7, [.35, .65]], [r*4.3, [.5]]]) for (const y of ys){ const a = .06 + .08*hh(v, y*10, z), b = 1.94 - .08*hh(v, y*10, z + 1); s.push(rod([a, y, z], [b, y, z], r, 'logs'), rod([b - .01, y, z], [b, y, z], r - .4, 'newwood', {noLine: true})); }
      for (const x of [.04, 1.96]) s.push(box(x - .03, .05, 0, x + .03, .95, 3, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    // the tan pits: four vats sunk in the ground, wood-rimmed, brown with liquor, hides over a beam beside them, a hook pole
    ox_tanpits: (v) => { const s = [];
      for (const [x, y] of [[.5, .5], [1.5, .5], [.5, 1.5], [1.5, 1.5]]){ s.push(box(x - .4, y - .38, 0, x + .4, y + .38, 1.6, 'wood', {cut: [box(x - .34, y - .32, .8, x + .34, y + .32, 4, 'wood')]}), box(x - .34, y - .32, 0, x + .34, y + .32, .9, 'ox_tanliquor', {noLine: true})); }
      s.push(rod([.08, 1.02, 0], [.08, 1.02, 18], 1, 'wood'), rod([1.92, 1.02, 0], [1.92, 1.02, 18], 1, 'wood'), rod([.05, 1.02, 18], [1.95, 1.02, 18], 1.1, 'oak'));
      for (const x of [.4, 1.0, 1.55]) s.push(obox([x, 1.02, 13], [1, 0, 0], [0, 0, 1], [0, 1, 0], .22*K, 5, .6, 'ox_hide'));
      s.push(rod([.3, .1, 0], [1.6, 1.9, 20], .5, 'wood'), box(1.55, 1.85, 19, 1.65, 1.95, 21, 'iron'));
      return {w: 2, h: 2, solids: s}; },
    // a rope walk: the spinner's wheel on its stand at its head, stakes down its length with the yarns run out over their pegs
    ox_ropeground: (v) => { const s = [];
      s.push(box(.08, .3, 0, .4, .7, 10, 'oak')); wheelYZ(s, .25, .5, 15, 8, 'wood', 4, false, .04);
      s.push(rod([.4, .5, 15], [.55, .5, 15], .6, 'iron'));
      for (const x of [1.2, 2.1, 3.0, 3.85]){ s.push(cyl(x, .5, .05, 0, 18, 'wood'), box(x - .03, .3, 16, x + .03, .7, 17.4, 'wood')); for (const y of [.36, .5, .64]) s.push(cyl(x, y, .02, 17.4, 19, 'wood', {noLine: true})); }
      for (const y of [.36, .5, .64]) s.push(rod([.55, .5, 15], [3.85, y, 17.8], .4, 'rope', {noLine: true}));
      s.push(box(3.7, .12, 0, 3.98, .3, 6, 'wood'), cyl(3.82, .8, .14, 0, 4, 'rope'));
      return {w: 4, h: 1, solids: s}; },
    // a rope-maker's wheel on its three-legged stand, hooks round its whirl, a coil and a hank beside
    ox_ropejack: (v) => { const s = [];
      s.push(rod([.3, .3, 0], [.5, .5, 16], 1, 'oak'), rod([.7, .3, 0], [.5, .5, 16], 1, 'oak'), rod([.5, .8, 0], [.5, .5, 16], 1, 'oak'));
      wheelYZ(s, .5, .5, 16, 8, 'wood', 4, false, .04); s.push(rod([.62, .3, 23], [.62, .7, 23], .6, 'iron'));
      s.push(cyl(.2, .82, .15, 0, 3.5, 'rope', {cut: [cyl(.2, .82, .06, -1, 5, 'rope')]}), cyl(.82, .8, .12, 0, 2.5, 'rope'));
      return {w: 1, h: 1, solids: s}; },
    // a drying rack: two A-frames and their poles, and by look cloth on the line (0), hides (1), split fish (2), herb sheaves (3)
    ox_dryrack: (v) => { const s = [], k = v & 3;
      for (const x of [.1, 1.9]) s.push(rod([x, .15, 0], [x, .5, 23], 1, 'wood'), rod([x, .85, 0], [x, .5, 23], 1, 'wood'));
      s.push(rod([.05, .5, 22], [1.95, .5, 22], 1, 'wood'), rod([.1, .3, 13], [1.9, .3, 13], .7, 'wood'));
      for (let i = 0; i < 4; i++){ const x = .35 + i*.43;
        if (k === 0) s.push(obox([x, .5, 16], [1, 0, 0], [0, 0, 1], [0, 1, 0], .19*K, 6, .4, ['cream', 'blue', 'red', 'canvas'][(i + v) % 4]));
        else if (k === 1) s.push(obox([x, .5, 15], [1, 0, 0], [0, 0, 1], [0, 1, 0], .2*K, 7, .6, 'ox_hide'));
        else if (k === 2) for (const dx of [-.07, .07]) s.push(obox([x + dx, .5, 17], [1, 0, 0], [0, 0, 1], [0, 1, 0], .05*K, 4.6, .6, 'fish'));
        else s.push(cone(x, .5, .02, .09, 13, 21, 'green', {noLine: true}), cyl(x, .5, .02, 21, 22, 'straw', {noLine: true})); }
      return {w: 2, h: 1, solids: s}; },
    // a tenter frame: the woven cloth stretched on its hooks between two rails to dry square, the colour by look
    ox_tenter: (v) => { const s = [], c = ['blue', 'red', 'cream', 'green', 'ochre', 'purple'][v % 6];
      for (let i = 0; i < 6; i++){ const x = .1 + i*.56; s.push(cyl(x, .5, .04, 0, 16, 'wood')); }
      s.push(rod([.05, .5, 15], [2.95, .5, 15], .8, 'oak'), rod([.05, .5, 5], [2.95, .5, 5], .8, 'oak'));
      s.push(box(.12, .48, 5.6, 2.88, .52, 14.4, c));
      return {w: 3, h: 1, solids: s}; },
  });
  Object.assign(MODELS, {
    /* ------------------------------------------------------------------ the farms and the orchards */
    // a hay barn: six posts carrying a tiled roof open on every side, the hay built up under it to the eaves, a ladder
    ox_haybarn: (v) => { const s = [];
      for (const x of [.1, 1.5, 2.9]) for (const y of [.1, 1.9]) s.push(cyl(x, y, .07, 0, 32, 'oak'), box(x - .1, y - .1, 0, x + .1, y + .1, 1.6, 'stone'));
      for (const y of [.1, 1.9]) s.push(box(0, y - .06, 30, 3, y + .06, 33, 'oak'));
      s.push(gable(0, 0, 3, 2, 32, 44, 'x', v & 1 ? 'slate' : 'tile'));
      s.push(box(.2, .2, 0, 2.8, 1.8, 22, 'hay'), box(.3, .3, 22, 2.7, 1.7, 29, 'hay'), ell(1.5, 1, 29, 1.15, .65, 2.6, 'hay', {noLine: true}));
      s.push(rod([2.7, 1.98, 0], [2.6, 1.82, 27], .6, 'wood'), rod([2.9, 1.98, 0], [2.8, 1.82, 27], .6, 'wood'));
      for (let k = 0; k < 6; k++) s.push(rod([2.7 - k*.017, 1.97 - k*.027, 3 + k*4.4], [2.9 - k*.017, 1.97 - k*.027, 3 + k*4.4], .4, 'wood', {noLine: true}));
      heap(s, .6, 1.92, .35, .06, 2, 'hay', 3 + v, 4);
      return {w: 3, h: 2, solids: s}; },
    // a threshing floor: a round of flags, sheaves stood round its edge, the grain threshed out on it, two flails leant
    // on a sheaf and a winnowing basket
    ox_threshfloor: (v) => { const s = [];
      s.push(prismN(1.5, 1.5, 1.38, 0, 1.2, 'stone', 12), prismN(1.5, 1.5, 1.2, 1.2, 1.4, 'pale', 12, {noLine: true}));
      for (let k = 0; k < 9; k++){ const a = k/9*Math.PI*2 + .3; if (k === 2 || k === 6) continue; stook(s, 1.5 + Math.cos(a)*1.2, 1.5 + Math.sin(a)*1.2); }
      heap(s, 1.4, 1.5, .4, .32, 3, 'straw', 5 + v, 5); s.push(ell(1.85, 1.95, 1.4, .26, .18, 1.6, 'hay'));
      for (const [x, y] of [[2.5, 1.0], [2.62, 1.12]]) s.push(rod([x, y, 1.4], [x - .12, y - .22, 18], .6, 'wood'), rod([x - .12, y - .22, 18], [x - .06, y - .28, 11], .8, 'oak'));
      s.push(cone(.9, 2.2, .2, .26, 1.4, 4, 'osier'));
      return {w: 3, h: 3, solids: s}; },
    // stooks: three of the sheaves stood together in the stubble to dry
    ox_stooks: (v) => { const s = [], m = v & 1 ? 'straw' : 'hay'; for (const [x, y] of [[.3, .35], [.7, .4], [.5, .75]]) stook(s, x + (hh(v, x*10, 1) - .5)*.08, y, m); return {w: 1, h: 1, solids: s}; },
    // a row of stooks along the field's edge
    ox_stookrow: (v) => { const s = [], m = v & 1 ? 'straw' : 'hay'; for (let i = 0; i < 5; i++) stook(s, .2 + i*.4, .5 + (hh(v, i, 2) - .5)*.25, m); return {w: 2, h: 1, solids: s}; },
    // a haycock built round its pole, the pole's end standing out of the top, a pitchfork left in it
    ox_haycock: (v) => { const s = [];
      s.push(ell(.5, .5, 0, .42, .4, 18, 'hay', {cut: [box(-1, -1, -30, 2, 2, 0, 'hay')]}), cone(.5, .5, .2, .06, 15, 20, 'hay', {noLine: true}), cyl(.5, .5, .035, 0, 25, 'wood'));
      if (v & 1) s.push(rod([.85, .9, 0], [.66, .72, 20], .5, 'wood'), box(.64, .7, 19, .68, .74, 22, 'iron'));
      return {w: 1, h: 1, solids: s}; },
    // a rick: the hay built square on a stone and timber base and thatched along its ridge, roped down, a ladder against it
    ox_hayrick: (v) => { const s = [];
      for (const x of [.25, 1, 1.75]) for (const y of [.25, 1, 1.75]) s.push(cyl(x, y, .08, 0, 3, 'stone'), cyl(x, y, .17, 3, 4, 'stone'));
      s.push(box(.12, .12, 4, 1.88, 1.88, 5.4, 'oak'), box(.15, .15, 5.4, 1.85, 1.85, 24, 'hay'), box(.1, .1, 22, 1.9, 1.9, 25, 'hay'));
      s.push(gable(.05, .05, 1.95, 1.95, 25, 37, 'x', 'thatch'));
      for (const x of [.5, 1, 1.5]) s.push(rod([x, .06, 26], [x, .06, 8], .4, 'rope', {noLine: true}), box(x - .05, .02, 6, x + .05, .08, 8, 'stone'));
      s.push(rod([1.5, 1.98, 0], [1.4, 1.9, 24], .6, 'wood'), rod([1.7, 1.98, 0], [1.6, 1.9, 24], .6, 'wood'));
      for (let k = 0; k < 5; k++) s.push(rod([1.49 - k*.02, 1.97 - k*.016, 3 + k*4.5], [1.69 - k*.02, 1.97 - k*.016, 3 + k*4.5], .4, 'wood', {noLine: true}));
      return {w: 2, h: 2, solids: s}; },
    // a granary on staddle stones (the rats kept out), weatherboarded, tiled, its steps lifted away from the door
    ox_granary: (v) => { const s = [];
      for (const x of [.25, 1, 1.75]) for (const y of [.25, 1, 1.75]) s.push(cone(x, y, .1, .07, 0, 6, 'stone'), cyl(x, y, .18, 6, 7.4, 'stone'));
      s.push(box(.12, .12, 7.4, 1.88, 1.88, 9, 'oak'), box(.15, .15, 9, 1.85, 1.85, 27, v & 1 ? 'grey' : 'wood'));
      s.push(gable(.02, .02, 1.98, 1.98, 27, 42, 'x', 'tile'), box(.8, 1.84, 10, 1.2, 1.9, 22, 'oak'));
      for (let k = 0; k < 3; k++) s.push(box(.7, 1.9, k*2.6, 1.3, 1.98, k*2.6 + .9, 'wood'));
      return {w: 2, h: 2, solids: s}; },
    // spare staddle stones: their mushroom caps lying, one stood up
    ox_staddles: (v) => { const s = [];
      s.push(cone(.3, .3, .1, .07, 0, 5, 'stone'), cyl(.3, .3, .17, 5, 6.6, 'stone'));
      s.push(rod([.55, .45, 1.8], [.85, .5, 1.6], 1.8, 'stone'), cyl(.5, .78, .17, 0, 1.6, 'stone'), cyl(.8, .78, .15, 0, 1.4, 'stone'));
      return {w: 1, h: 1, solids: s}; },
    // a pig sty: a stone hut with a lean-to roof at the back, its yard walled in rough stone before it, a trough, the pigs
    ox_pigsty: (v) => { const s = [];
      s.push(box(.1, .05, 0, 1.9, .85, 14, 'rstone'), pent(0, 0, 2, .95, 20, 14, 'y', v & 1 ? 'slate' : 'tile'), box(.85, .84, 0, 1.15, .88, 9, 'soot', {noLine: true}));
      rag(s, .05, 1.82, 1.95, 1.96, 0, 9, 41 + v); rag(s, .04, .9, .16, 1.82, 0, 9, 43 + v); rag(s, 1.84, .9, 1.96, 1.82, 0, 9, 47 + v);
      s.push(box(.3, 1.5, 0, .9, 1.7, 3, 'stone', {cut: [box(.36, 1.55, 1.5, .84, 1.65, 4, 'stone')]}), box(.36, 1.55, 1, .84, 1.65, 1.8, 'ox_tanliquor', {noLine: true}));
      pig(s, 1.2, 1.3, .6 + v); if (v & 2) pig(s, .55, 1.2, 2.6);
      return {w: 2, h: 2, solids: s}; },
    // the swill: a tub of it, two pails and a scoop
    ox_swilltub: (v) => { const s = [];
      s.push(cyl(.4, .4, .26, 0, 7, 'wood', {cut: [cyl(.4, .4, .21, 5, 9, 'wood')]}), cyl(.4, .4, .22, 0, 5.4, 'ox_tanliquor', {noLine: true}), cyl(.4, .4, .265, 2, 3, 'iron', {noLine: true}), cyl(.4, .4, .265, 5, 5.8, 'iron', {noLine: true}));
      for (const [x, y] of [[.78, .7], [.4, .82]]) s.push(cone(x, y, .1, .12, 0, 4.4, 'wood'), rod([x - .1, y, 4.4], [x + .1, y, 4.4], .3, 'iron', {noLine: true}));
      s.push(rod([.4, .4, 5], [.72, .3, 8], .5, 'wood'));
      return {w: 1, h: 1, solids: s}; },
    // a sheepfold: a ring of dry stone, ragged along its top, its gap closed by a hurdle, the flock inside
    ox_sheepfold: (v) => { const s = [];
      rag(s, .02, .04, 2.98, .22, 0, 15, 51 + v); rag(s, .04, .22, .22, 2.78, 0, 15, 53 + v); rag(s, 2.78, .22, 2.96, 2.78, 0, 15, 57 + v);
      rag(s, .04, 2.78, 1.2, 2.96, 0, 15, 59 + v); rag(s, 1.85, 2.78, 2.96, 2.96, 0, 15, 61 + v);
      hurdle(s, 1.22, 2.88, 1.83, 2.88, 12);
      for (let k = 0; k < 4 + (v & 1); k++) sheep(s, .6 + 1.8*hh(v, k, 1), .6 + 1.7*hh(v, k, 2), k*1.3 + v, k === 2);
      return {w: 3, h: 3, solids: s}; },
    // hurdles stacked against a stake, ready to pen the flock
    ox_hurdles: (v) => { const s = []; s.push(cyl(.5, .2, .04, 0, 15, 'wood'));
      for (let k = 0; k < 4; k++){ const y = .28 + k*.1; s.push(obox([.5, y, 6.6], [1, 0, 0], [0, .96, .28], [0, -.28, .96], .42*K, .5, 6.4, 'ox_hazel')); }
      return {w: 1, h: 1, solids: s}; },
    // a pen of hurdles lashed at the corners, a ewe or two in it
    ox_hurdlepen: (v) => { const s = [];
      hurdle(s, .1, .1, 1.9, .1, 12); hurdle(s, .1, .1, .1, 1.9, 12); hurdle(s, 1.9, .1, 1.9, 1.9, 12); hurdle(s, .1, 1.9, 1.2, 1.9, 12);
      if (!(v & 1)) hurdle(s, 1.3, 1.9, 1.9, 1.9, 12);
      for (let k = 0; k < 2 + (v & 2 ? 1 : 0); k++) sheep(s, .55 + .9*hh(v, k, 3), .55 + .9*hh(v, k, 4), k*2 + v, false);
      return {w: 2, h: 2, solids: s}; },
    // a bee garden: a wall of rubble stone with its boles, a skep in each, and a bench of skeps before it
    ox_beegarden: (v) => { const s = [];
      rag(s, .0, .02, 2, .32, 0, 22, 71 + v, null, .85);
      for (const x of [.4, 1.0, 1.6]){ s.push(box(x - .17, .3, 8, x + .17, .35, 15, 'soot', {noLine: true}), cone(x, .32, .11, .03, 8, 14, 'straw')); }
      s.push(box(.2, .55, 4, 1.8, .8, 5, 'wood'), box(.3, .6, 0, .4, .75, 4, 'stone'), box(1.6, .6, 0, 1.7, .75, 4, 'stone'));
      for (const x of [.55, 1.0, 1.45]) s.push(cone(x, .68, .13, .04, 5, 12, 'straw'), cyl(x, .68, .135, 7, 7.6, 'osier', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // skeps on a stand under a little thatched hood
    ox_skeps: (v) => { const s = [];
      for (const x of [.15, .85]) s.push(cyl(x, .55, .04, 0, 17, 'wood'));
      s.push(box(.1, .35, 6, .9, .75, 7, 'wood'), gable(.02, .25, .98, .85, 15, 19, 'x', 'thatch'));
      for (const x of [.32, .68]) s.push(cone(x, .55, .14, .04, 7, 14, 'straw'), cyl(x, .55, .145, 9, 9.6, 'osier', {noLine: true}), box(x - .03, .68, 7, x + .03, .7, 8, 'soot', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a cart shed: back wall, end walls, a post, a lean-to roof, a farm cart in under it with its shafts run out
    ox_cartshed: (v) => { const s = [];
      s.push(box(0, 0, 0, 2, .12, 24, v & 1 ? 'rstone' : 'wood'), box(0, 0, 0, .1, 1, 22, 'wood'), box(1.9, 0, 0, 2, 1, 22, 'wood'));
      s.push(cyl(1, .92, .05, 0, 22, 'oak'), pent(0, 0, 2, 1, 30, 22, 'y', v & 2 ? 'thatch' : 'tile'));
      s.push(box(.35, .18, 6, 1.65, .7, 7.4, 'wood'), box(.35, .18, 7.4, .4, .7, 11, 'wood'), box(1.6, .18, 7.4, 1.65, .7, 11, 'wood'), box(.35, .18, 7.4, 1.65, .23, 11, 'wood'));
      for (const x of [.28, 1.72]) s.push(rod([x, .44, 5.8], [x + .001, .44, 5.8], .1, 'wood', {noLine: true}), rod([x - .02, .44, 5.8], [x + .02, .44, 5.8], 5.8, 'wood', {cut: [rod([x - .1, .44, 5.8], [x + .1, .44, 5.8], 4.6, 'wood')]}), rod([x - .03, .44, 5.8], [x + .03, .44, 5.8], 1.2, 'iron'));
      s.push(rod([.7, .7, 7], [.7, .96, 2], .8, 'wood'), rod([1.3, .7, 7], [1.3, .96, 2], .8, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    // a plough left at the headland: its beam and wheel, the share and the mouldboard, the stilts to the back
    ox_plough: (v) => { const s = [];
      s.push(rod([.3, .5, 6], [1.4, .5, 9], 1.4, 'oak'), rod([.26, .5, 4.4], [.34, .5, 4.4], 4.4, 'wood', {cut: [rod([.2, .5, 4.4], [.4, .5, 4.4], 3.2, 'wood')]}), rod([.22, .5, 4.4], [.38, .5, 4.4], .8, 'iron'));
      s.push(rod([1.1, .5, 8.5], [1.2, .5, 1], 1.2, 'oak'), obox([1.25, .44, 2.2], [.9, 0, -.4], [0, .7, .7], [.4, -.7, .6], .3*K, 1.4, .5, 'iron'));
      s.push(rod([1.2, .45, 2], [1.9, .3, 12], .8, 'oak'), rod([1.2, .55, 2], [1.9, .7, 12], .8, 'oak'), rod([1.82, .32, 10.8], [1.82, .68, 10.8], .5, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    // a harrow leant up against a boulder, its tines out
    ox_harrow: (v) => { const s = [];
      s.push(ell(.5, .22, 0, .32, .16, 7, 'rstone', {cut: [box(-1, -1, -10, 2, 2, 0, 'stone')]}));
      for (let k = 0; k < 4; k++){ const t = k/3, y = .62 - t*.28, z = 1.5 + t*11; s.push(obox([.5, y, z], [1, 0, 0], [0, .5, .87], [0, -.87, .5], .4*K, .5, .6, 'oak')); }
      for (const x of [.15, .5, .85]) s.push(rod([x, .66, 0], [x, .32, 13], .9, 'oak'));
      for (let k = 0; k < 4; k++) for (const x of [.15, .5, .85]){ const t = k/3; s.push(rod([x, .62 - t*.28 + .02, 1.5 + t*11], [x, .62 - t*.28 + .12, 1.5 + t*11 + .4], .4, 'iron', {noLine: true})); }
      return {w: 1, h: 1, solids: s}; },
    // a scarecrow: a pole and a crosspiece, an old coat on them, a sack head, a hat
    ox_scarecrow: (v) => { const s = [], coat = ['russet', 'navy', 'olive', 'cpurple'][v & 3];
      s.push(cyl(.5, .5, .03, 0, 28, 'wood'), rod([.2, .5, 21], [.8, .5, 21], .8, 'wood'));
      s.push(cone(.5, .5, .16, .12, 10, 22, coat), rod([.22, .5, 21], [.38, .5, 21], 2, coat), rod([.62, .5, 21], [.78, .5, 21], 2, coat), cone(.2, .5, .02, .05, 18, 21, 'straw', {noLine: true}), cone(.8, .5, .02, .05, 18, 21, 'straw', {noLine: true}));
      s.push(sph(.5, .5, 24.6, 2.4, 'sackcloth'), cyl(.5, .5, .17, 26.4, 27, 'leather'), cone(.5, .5, .1, .07, 27, 30, 'leather'));
      return {w: 1, h: 1, solids: s}; },
    // a midden: the muck heaped ragged, straw on it, a fork stuck in its top
    ox_midden: (v) => { const s = []; heap(s, .5, .5, .44, .4, 9, 'earth', 9 + v, 8); heap(s, .45, .45, .2, .2, 3, 'straw', 13 + v, 3);
      s.push(rod([.5, .45, 6], [.62, .35, 17], .5, 'wood'), box(.47, .44, 3, .53, .48, 7, 'iron'));
      return {w: 1, h: 1, solids: s}; },
    // a cider press: the great frame and its screw over the bed, the cheese of pomace built in straw, the juice running to
    // a tub, the apples heaped in a basket, a cask on its side
    ox_ciderpress: (v) => { const s = [];
      s.push(box(.2, .2, 0, 1.4, .8, 6, 'oak'), box(.22, .22, 6, 1.38, .78, 7, 'wood', {cut: [box(.3, .3, 6.6, 1.3, .7, 9, 'wood')]}));
      for (const x of [.25, 1.35]) s.push(box(x - .08, .4, 0, x + .08, .6, 30, 'oak'));
      s.push(box(.12, .36, 26, 1.48, .64, 30, 'oak'), cyl(.8, .5, .08, 18, 30, 'wood'), rod([.55, .5, 20], [1.05, .5, 20], .8, 'oak'), box(.45, .3, 16, 1.15, .7, 18, 'oak'));
      for (let k = 0; k < 4; k++) s.push(box(.42 - k*.01, .3, 7 + k*2.2, 1.18 + k*.01, .7, 8.6 + k*2.2, k % 2 ? 'straw' : 'ox_pomace'));
      s.push(box(.75, .78, 4, .85, .9, 5, 'wood'), cyl(.8, .9, .13, 0, 3.6, 'wood', {cut: [cyl(.8, .9, .1, 2.6, 5, 'wood')]}), cyl(.8, .9, .1, 0, 3, 'bread', {noLine: true}));
      s.push(cone(1.7, .4, .22, .26, 0, 5, 'osier', {cut: [cone(1.7, .4, .18, .22, 2, 7, 'osier')]})); for (let k = 0; k < 5; k++) s.push(sph(1.62 + (k % 3)*.08, .34 + Math.floor(k/3)*.1, 4.6, 1.3, k % 2 ? 'apple' : 'green'));
      s.push(rod([1.55, .8, 3], [1.95, .8, 3], 3, 'wood'), rod([1.6, .8, 3], [1.64, .8, 3], 3.1, 'iron', {noLine: true}), rod([1.86, .8, 3], [1.9, .8, 3], 3.1, 'iron', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // crates of apples stacked, a full basket beside them
    ox_applecrates: (v) => { const s = [], a = v & 1 ? 'green' : 'apple';
      for (const [x, y, z] of [[.1, .1, 0], [.5, .1, 0], [.3, .45, 0], [.15, .12, 4.4]]){ if (z && (v & 2)) continue; s.push(box(x, y, z, x + .38, y + .32, z + 4.2, 'wood', {cut: [box(x + .04, y + .04, z + 2.4, x + .34, y + .28, z + 6, 'wood')]}));
        for (let k = 0; k < 4; k++) s.push(sph(x + .1 + (k % 2)*.17, y + .1 + Math.floor(k/2)*.12, z + 3.2, 1.3, k === 3 ? 'red' : a, {noLine: true})); }
      s.push(cone(.78, .78, .14, .18, 0, 4, 'osier'), ell(.78, .78, 4, .15, .15, 1.6, a));
      return {w: 1, h: 1, solids: s}; },
    // an orchard ladder: the tall tapering three-legged kind, a picking basket hung on it
    ox_ladder: (v) => { const s = [];
      s.push(rod([.2, .3, 0], [.48, .45, 30], .8, 'wood'), rod([.62, .3, 0], [.52, .45, 30], .8, 'wood'), rod([.5, .9, 0], [.5, .5, 29], .8, 'wood'));
      for (let k = 0; k < 7; k++){ const t = (k + 1)/8, z = t*30; s.push(rod([.2 + .28*t, .3 + .15*t, z], [.62 - .1*t, .3 + .15*t, z], .4, 'wood', {noLine: true})); }
      s.push(cone(.5, .75, .1, .13, 8, 12, 'osier'), ell(.5, .75, 12, .11, .11, 1.2, v & 1 ? 'green' : 'apple'));
      return {w: 1, h: 1, solids: s}; },
    // espaliers: fruit trees trained flat along wires between posts, fruit on them by look
    ox_espalier: (v) => { const s = [];
      for (const x of [.08, 1.5, 2.92]) s.push(cyl(x, .5, .04, 0, 22, 'wood'));
      for (const z of [8, 14, 20]) s.push(rod([.08, .5, z], [2.92, .5, z], .2, 'iron', {noLine: true}));
      for (const x of [.75, 2.25]){ s.push(cyl(x, .5, .05, 0, 21, 'gnarl'));
        for (const z of [8, 14, 20]){ s.push(rod([x, .5, z], [x - .6, .5, z + .8], 1, 'gnarl'), rod([x, .5, z], [x + .6, .5, z + .8], 1, 'gnarl'));
          for (let k = 0; k < 4; k++) s.push(ell(x - .55 + k*.37, .5, z + 1.2, .14, .08, 2, 'leaf', {noLine: true}));
          if (v & 1) s.push(sph(x - .3, .56, z - .4, 1, 'apple', {noLine: true}), sph(x + .35, .56, z - .4, 1, 'apple', {noLine: true})); } }
      return {w: 3, h: 1, solids: s}; },
    // bean rows: poles tied in tents, the vines climbing them, a cut row of earth along their feet
    ox_beanrows: (v) => { const s = [];
      s.push(box(.05, .2, 0, 1.95, .8, .8, 'earth', {noLine: true}));
      for (let i = 0; i < 4; i++){ const x = .25 + i*.5; for (const y of [.28, .72]) s.push(rod([x, y, 0], [x, .5, 22], .5, 'wood'));
        s.push(cone(x, .5, .17, .03, 1, 20, v & 1 ? 'green' : 'leaf', {noLine: true})); if (v & 2) for (const z of [8, 13]) s.push(sph(x + .1, .62, z, .9, 'red', {noLine: true})); }
      return {w: 2, h: 1, solids: s}; },
    // a kitchen plot: beds edged in boards, cabbages and leeks, a water butt and a fork
    ox_kitchenplot: (v) => { const s = [];
      for (const [y0, y1] of [[.1, .9], [1.1, 1.9]]) s.push(box(.1, y0, 0, 1.6, y1, 1.6, 'wood', {cut: [box(.15, y0 + .05, 1, 1.55, y1 - .05, 3, 'wood')]}), box(.15, y0 + .05, 0, 1.55, y1 - .05, 1.2, 'earth', {noLine: true}));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++){ const x = .3 + c*.28, y = .3 + r*.22; s.push(sph(x, y, 2.4, 1.8, 'cabbage')); }
      for (let c = 0; c < 6; c++) s.push(cone(.3 + c*.24, 1.5, .03, .06, 1.2, 6, 'green', {noLine: true}), cone(.3 + c*.24, 1.3, .03, .06, 1.2, 5, 'leaf', {noLine: true}));
      s.push(cyl(1.8, .4, .16, 0, 12, 'wood'), cyl(1.8, .4, .165, 3, 4, 'iron', {noLine: true}), cyl(1.8, .4, .165, 9, 10, 'iron', {noLine: true}));
      s.push(rod([1.8, 1.6, 0], [1.85, 1.5, 15], .5, 'wood'), box(1.77, 1.56, 0, 1.83, 1.64, 4, 'iron'));
      return {w: 2, h: 2, solids: s}; },
    // a shadoof: the well's stone ring, a post with a long sweep pivoting on it, a stone on its short end, the bucket hung
    // over the water from its long end
    ox_shadoof: (v) => { const s = [];
      s.push(cyl(1.5, .5, .32, 0, 7, 'rstone', {cut: [cyl(1.5, .5, .24, 2, 9, 'stone')]}), cyl(1.5, .5, .24, 0, 2, 'dwater', {noLine: true}));
      s.push(cyl(.45, .5, .07, 0, 26, 'oak'), rod([.1, .5, 18], [1.5, .5, 36], 1.1, 'wood'), rod([.45, .4, 26], [.45, .6, 26], .5, 'iron'));
      s.push(ell(.13, .5, 16, .12, .12, 3.6, 'stone'), rod([1.5, .5, 36], [1.5, .5, 14], .3, 'rope', {noLine: true}), cone(1.5, .5, .08, .1, 10, 14, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    // a woodshed: a lean-to of boards, its bay stacked with split logs, the chopping block, an axe in it, kindling
    ox_woodshed: (v) => { const s = [];
      s.push(box(0, 0, 0, 2, .1, 20, 'wood'), box(0, 0, 0, .08, .7, 20, 'wood'), box(1.92, 0, 0, 2, .7, 20, 'wood'), pent(0, 0, 2, .78, 26, 19, 'y', v & 1 ? 'thatch' : 'shingle'));
      for (let z = 0; z < 5; z++) for (let k = 0; k < 7; k++) s.push(rod([.15 + k*.25, .12, 2 + z*3.2], [.15 + k*.25, .62, 2 + z*3.2], 1.6, 'logs', {noLine: z < 4}));
      s.push(cyl(1.5, .86, .12, 0, 6, 'logs'), rod([1.5, .86, 6], [1.6, .95, 11], .5, 'wood'), box(1.42, .82, 5, 1.52, .9, 7, 'iron'));
      for (let k = 0; k < 4; k++) s.push(rod([.3 + k*.08, .8, .6], [.5 + k*.08, .96, .6], .5, 'wood', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // a cord of split wood between two stakes
    ox_cordwood: (v) => { const s = []; for (const x of [.08, .92]) s.push(cyl(x, .5, .035, 0, 13, 'wood'));
      for (let z = 0; z < 4; z++) for (let k = 0; k < 3; k++) s.push(rod([.12, .25 + k*.25, 1.6 + z*3.1], [.88, .25 + k*.25, 1.6 + z*3.1], 1.5, 'logs', {noLine: z < 3}));
      return {w: 1, h: 1, solids: s}; },
  });
  Object.assign(MODELS, {
    /* ------------------------------------------------------------------ the roads in: the gibbet, the toll, the wayside */
    // a gibbet at the crossroads: a tall post on a stone step, its arm braced, an iron cage hung from its chain (empty or not)
    ox_gibbet: (v) => { const s = [];
      s.push(box(.25, .25, 0, .75, .75, 2, 'rstone'), box(.3, .3, 2, .7, .7, 3.4, 'rstone2'), box(.44, .44, 3.4, .56, .56, 50, 'char'));
      s.push(rod([.5, .5, 48], [.5, .95, 48], 1.2, 'char'), rod([.5, .5, 40], [.5, .78, 48], .9, 'char'), rod([.5, .92, 48], [.5, .92, 40], .3, 'iron', {noLine: true}));
      for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; s.push(rod([.5 + Math.cos(a)*.08, .92 + Math.sin(a)*.05, 26], [.5 + Math.cos(a)*.08, .92 + Math.sin(a)*.05, 40], .35, 'iron', {noLine: true})); }
      s.push(cyl(.5, .92, .09, 39.4, 40.4, 'iron'), cyl(.5, .92, .09, 26, 27, 'iron'), cone(.5, .92, .09, .02, 40.4, 42, 'iron'));
      if (v & 1) s.push(ell(.5, .92, 32, .05, .04, 5, 'bone', {noLine: true}), sph(.5, .92, 38, 1.4, 'bone', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a toll booth at the gate's approach: a little octagonal stone house with a lead-capped roof and a window to the road,
    // its pole barrier across beside it on a post, the counterweight on the short end
    ox_tollbooth: (v) => { const s = [];
      s.push(prismN(.5, .5, .44, 0, 24, v & 1 ? 'stone' : 'plaster', 8), cone(.5, .5, .5, .05, 24, 34, v & 2 ? 'slate' : 'tile'), cyl(.5, .5, .06, 34, 37, 'iron'));
      s.push(box(.32, .9, 0, .62, .96, 17, 'oak'), box(.82, .3, 12, .97, .62, 18, 'soot', {noLine: true}), box(.8, .28, 11, .98, .64, 12, 'stone'));
      s.push(box(1.12, .4, 0, 1.28, .6, 14, 'oak'), rod([1.0, .5, 14], [1.96, .5, 14], 1.1, 'cream'), rod([1.0, .5, 14], [1.96, .5, 14], 1.15, 'red', {cut: [box(1.15, 0, 0, 1.35, 1, 40, 'red'), box(1.5, 0, 0, 1.7, 1, 40, 'red'), box(1.85, 0, 0, 2.1, 1, 40, 'red')]}));
      s.push(box(1.88, .4, 0, 1.98, .6, 11, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    // a wayside shrine on its post under a little shingled roof, a carved saint in it, a candle and a posy on the ledge
    ox_wayshrine: (v) => { const s = [];
      s.push(box(.35, .35, 0, .65, .65, 2, 'rstone'), box(.44, .44, 2, .56, .56, 14, 'oak'), box(.3, .3, 14, .7, .7, 23, v & 1 ? 'oak' : 'stone', {cut: [box(.34, .5, 15.5, .66, .8, 22, 'oak')]}));
      s.push(gable(.24, .24, .76, .76, 23, 28, 'x', 'shingle'), cone(.5, .48, .06, .04, 15.5, 20, 'pale'), sph(.5, .48, 21, 1, 'pale'));
      s.push(cyl(.4, .62, .02, 15.5, 17, 'cream', {noLine: true}), sph(.4, .62, 17.6, .5, 'fire', {noLine: true, noShadow: true}), sph(.6, .62, 16, 1, 'flowers', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a mounting block by the inn's road: three stone steps up to a horse's back, worn hollow in the middle
    ox_mountblock: (v) => { const s = [];
      s.push(box(.18, .2, 0, .82, .8, 2.4, 'stone'), box(.18, .2, 2.4, .82, .58, 4.8, 'stone'), box(.18, .2, 4.8, .82, .38, 7.2, v & 1 ? 'rstone' : 'stone'));
      s.push(ell(.5, .3, 7.2, .14, .06, .5, 'mortar', {noLine: true}), ell(.88, .7, 0, .06, .1, 1.6, 'turf', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a wagon wrecked in the ditch by the road: tipped on its side, a wheel off and lying, sacks and a cask spilt
    ox_wagonwreck: (v) => { const s = [];
      s.push(obox([.95, .45, 7], [1, 0, 0], [0, .5, .87], [0, -.87, .5], .75*K, .32*K, 1, 'wood'), obox([.95, .2, 10], [1, 0, 0], [0, .5, .87], [0, -.87, .5], .75*K, .03*K, 6, 'wood'), obox([.95, .72, 4], [1, 0, 0], [0, .5, .87], [0, -.87, .5], .75*K, .03*K, 5, 'wood'));
      s.push(rod([.42, .55, 12], [.42, .72, 13.4], 5.6, 'wood', {cut: [rod([.3, .55, 12], [.55, .72, 13.4], 4.4, 'wood')]}), rod([.4, .55, 12], [.45, .72, 13.4], 1.2, 'iron'));
      s.push(cyl(1.6, .75, .29, 0, 1, 'wood', {cut: [cyl(1.6, .75, .22, -1, 3, 'wood')]}), cyl(1.6, .75, .06, 0, 1.4, 'iron'));
      for (const [x, y] of [[.3, .85], [.55, .9]]) s.push(ell(x, y, 2, .13, .09, 2.4, 'burlap'));
      s.push(rod([1.2, .86, 2.4], [1.42, .92, 2.4], 2.4, 'wood'), ell(1.0, .9, 0, .2, .06, .5, 'bread', {noLine: true}));
      heap(s, 1.7, .2, .25, .16, 3, 'turf', 5 + v, 4);
      return {w: 2, h: 1, solids: s}; },
    // the stocks on the green by the gate: the hinged boards between two posts, a bench behind for the offender
    ox_stocks: (v) => { const s = [];
      for (const x of [.15, 1.85]) s.push(box(x - .06, .4, 0, x + .06, .52, 14, 'oak'));
      s.push(box(.1, .42, 4, 1.9, .5, 7, 'oak'), box(.1, .42, 7.2, 1.9, .5, 10, 'oak'));
      for (const x of [.6, 1.4]) s.push(cyl(x, .46, .05, 6.4, 7.8, 'soot', {noLine: true}));
      s.push(box(.3, .02, 4, 1.7, .26, 5, 'wood'), box(.35, .06, 0, .45, .22, 4, 'wood'), box(1.55, .06, 0, 1.65, .22, 4, 'wood'));
      s.push(box(.08, .44, 10, .22, .48, 12, 'iron'));
      return {w: 2, h: 1, solids: s}; },
    // the gate watch's fire basket on its iron pole, a log seat beside it
    ox_gatebrazier: (v) => { const s = [];
      s.push(cyl(.5, .45, .03, 0, 16, 'iron'), cone(.5, .45, .06, .17, 16, 21, 'iron', {cut: [cone(.5, .45, .04, .14, 17.5, 23, 'iron')]}), ell(.5, .45, 19.6, .13, .13, 2.2, 'ember', {noLine: true}));
      for (let k = 0; k < 3; k++){ const a = k/3*Math.PI*2; s.push(rod([.5, .45, 4], [.5 + Math.cos(a)*.2, .45 + Math.sin(a)*.16, 0], .5, 'iron', {noLine: true})); }
      s.push(rod([.12, .85, 2], [.78, .9, 2], 2, 'logs'));
      return {w: 1, h: 1, solids: s}; },

    /* ------------------------------------------------------------------ the graveyard */
    // a lychgate: two pairs of oak posts on a stone sill, a steep tiled roof over, the coffin bench of stone inside
    ox_lychgate: (v) => { const s = [];
      s.push(box(0, .1, 0, 2, .9, 1, 'rstone'));
      for (const x of [.1, 1.9]) for (const y of [.2, .8]) s.push(box(x - .06, y - .06, 1, x + .06, y + .06, 24, 'oak'));
      for (const y of [.2, .8]) s.push(box(0, y - .07, 22, 2, y + .07, 25, 'oak'));
      s.push(rod([.1, .2, 18], [.4, .2, 23], .8, 'oak'), rod([1.9, .2, 18], [1.6, .2, 23], .8, 'oak'), rod([.1, .8, 18], [.4, .8, 23], .8, 'oak'), rod([1.9, .8, 18], [1.6, .8, 23], .8, 'oak'));
      s.push(gable(-.04, 0, 2.04, 1, 24, 40, 'x', v & 1 ? 'slate' : 'tile'), box(.95, .46, 38, 1.05, .54, 43, 'oak'), box(.88, .46, 40.5, 1.12, .54, 41.5, 'oak'));
      s.push(box(.45, .3, 1, 1.55, .7, 6, 'stone'));
      return {w: 2, h: 1, solids: s}; },
    // a chest tomb: a carved stone chest on its plinth, a lid with a moulded edge, lichen and moss along it, a slab cracked
    ox_tombchest: (v) => { const s = [], m = v & 1 ? 'pale' : 'stone';
      s.push(box(.1, .15, 0, 1.9, .85, 1.4, 'rstone'), box(.2, .22, 1.4, 1.8, .78, 7.6, m), box(.12, .16, 7.6, 1.88, .84, 9.2, m));
      for (const x of [.5, 1, 1.5]) s.push(box(x - .12, .77, 2.6, x + .12, .8, 6.4, 'rstone2'));
      s.push(ell(.5, .5, 9.2, .3, .22, 1, 'moss', {noLine: true}), ell(1.7, .25, 3, .1, .06, 4, 'moss', {noLine: true}));
      if (v & 2) s.push(box(1.1, .16, 8.6, 1.14, .84, 9.4, 'soot', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // headstones leaning every way, lichened, the grass grown up round them
    ox_headstones: (v) => { const s = [];
      for (let k = 0; k < 3; k++){ const x = .22 + k*.28, y = .3 + (k % 2)*.35, a = (hh(v, k, 1) - .5)*.5, b = (hh(v, k, 2) - .5)*.3, ht = 6 + 3*hh(v, k, 3);
        s.push(obox([x, y, ht/2], [Math.cos(b), 0, Math.sin(b)*.3], [0, Math.cos(a), Math.sin(a)], [-Math.sin(b)*.3, -Math.sin(a), 1], .12*K, .04*K, ht/2, k % 2 ? 'rstone2' : 'pale'));
        s.push(ell(x, y + .05, 0, .14, .07, 1.4, 'turf', {noLine: true})); }
      return {w: 1, h: 1, solids: s}; },
    // a wheel cross on its stepped base, weathered, its carving softened
    ox_gravecross: (v) => { const s = [], m = v & 1 ? 'rstone2' : 'stone';
      s.push(box(.25, .3, 0, .75, .7, 2, 'rstone'), box(.34, .38, 2, .66, .62, 3.6, m), box(.45, .45, 3.6, .55, .55, 21, m), box(.32, .45, 15, .68, .55, 17.4, m));
      s.push(rod([.5, .5, 16.2], [.5, .5, 16.2], .1, m), rod([.5, .48, 16.2], [.5, .52, 16.2], 4, m, {cut: [rod([.5, .4, 16.2], [.5, .6, 16.2], 3, m)]}), ell(.4, .36, 2, .1, .05, 1, 'moss', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a little mausoleum: a stone house of the dead with a pediment over its iron door, steps up, an urn on each corner
    ox_mausoleum: (v) => { const s = [], m = v & 1 ? 'pale' : 'stone';
      s.push(box(.05, .05, 0, 1.95, 1.95, 2, 'rstone'), box(.15, .15, 2, 1.85, 1.6, 26, m), box(.1, .1, 26, 1.9, 1.65, 28, m));
      s.push(gable(.08, .1, 1.92, 1.7, 28, 37, 'y', 'slate'));
      for (const x of [.3, 1.7]) s.push(cyl(x, 1.72, .1, 2, 26, 'pale'));
      s.push(box(.75, 1.58, 2, 1.25, 1.64, 18, 'iron'), box(.7, 1.56, 18, 1.3, 1.66, 20, m), box(.4, 1.6, 0, 1.6, 1.95, 1, m), box(.5, 1.6, 1, 1.5, 1.8, 2, m));
      for (const [x, y] of [[.2, .2], [1.8, .2]]) s.push(cone(x, y, .05, .09, 28, 31, 'pale'), sph(x, y, 32, 1.2, 'pale'));
      s.push(ell(1.6, .4, 26, .2, .14, 2, 'ox_ivy', {noLine: true}), box(1.83, .3, 6, 1.87, .9, 24, 'ox_ivy', {noLine: true}));
      return {w: 2, h: 2, solids: s}; },
    // a new grave being dug: the hole, its spoil heaped beside it, the spade stuck in, planks across for the bearers
    ox_opengrave: (v) => { const s = [];
      s.push(box(.3, .3, 0, 1.5, .7, .3, 'soot', {noLine: true}), box(.25, .25, 0, 1.55, .32, .6, 'earth', {noLine: true}), box(.25, .68, 0, 1.55, .75, .6, 'earth', {noLine: true}));
      heap(s, 1.0, .88, .55, .1, 5, 'earth', 3 + v, 6);
      for (const x of [.6, 1.2]) s.push(box(x - .08, .2, .6, x + .08, .8, 1.2, 'wood'));
      s.push(rod([1.75, .5, 2], [1.8, .52, 18], .6, 'wood'), box(1.7, .46, 0, 1.8, .56, 4, 'iron'));
      return {w: 2, h: 1, solids: s}; },

    /* ------------------------------------------------------------------ the fair's ground */
    // a fair tent: a ridge tent of striped canvas on its poles, the front flaps looped back, its pennant on top
    ox_fairtent: (v) => { const s = [], [a, b] = CLOTH[v & 3];
      for (let i = 0; i < 6; i++){ const x0 = .1 + i*.3; s.push(gable(x0, .15, x0 + .3, 1.85, 18, 32, 'x', i % 2 ? a : b)); }
      s.push(box(.12, .17, 0, 1.88, .22, 18, a), box(.12, 1.78, 0, .7, 1.83, 18, b), box(1.3, 1.78, 0, 1.88, 1.83, 18, b), box(.12, .17, 0, .17, 1.83, 18, a), box(1.83, .17, 0, 1.88, 1.83, 18, a));
      s.push(box(.7, 1.6, 0, 1.3, 1.8, .4, 'soot', {noLine: true}));
      for (const x of [.1, 1.9]) s.push(cyl(x, 1, .03, 30, 40, 'wood')); s.push(obox([.18, 1, 37.5], [1, 0, 0], [0, 0, 1], [0, 1, 0], 2.4, 2, .3, a));
      for (const x of [.12, 1.88]) for (const y of [.05, 1.95]) s.push(rod([x, y, 0], [x, y < 1 ? .17 : 1.83, 17], .3, 'rope', {noLine: true}));
      return {w: 2, h: 2, solids: s}; },
    // a great pavilion: round-ended, striped, three poles with their flags, the scalloped valance round the eaves
    ox_pavilion: (v) => { const s = [], cl = CLOTH[v & 3];
      stripes(s, .95, 1, .9, 22, 38, cl, 12); stripes(s, 2.05, 1, .9, 22, 38, cl, 12);
      s.push(box(.95, .12, 0, 2.05, 1.88, 22, cl[0]), gable(.95, .1, 2.05, 1.9, 21, 38, 'x', cl[1]));
      for (let i = 0; i < 10; i++) s.push(cone(.3 + i*.27, 1.9, .07, .01, 18.5, 21, cl[i % 2], {noLine: true}));
      s.push(box(1.25, 1.86, 0, 1.75, 1.92, 16, 'soot', {noLine: true}));
      for (const x of [.95, 1.5, 2.05]){ s.push(cyl(x, 1, .03, 36, 48, 'gold')); s.push(obox([x + .1, 1, 45.5], [1, 0, 0], [0, 0, 1], [0, 1, 0], 2.4, 2.2, .3, cl[0])); }
      return {w: 3, h: 2, solids: s}; },
    // a puppet booth: a tall striped box, the playboard's opening near its top with its little curtain, two puppets up
    ox_puppetbooth: (v) => { const s = [], [a, b] = CLOTH[v & 3];
      for (let i = 0; i < 4; i++){ const x0 = .15 + i*.175; s.push(box(x0, .3, 0, x0 + .175, .78, 22, i % 2 ? a : b)); }
      s.push(box(.15, .3, 22, .85, .78, 28, 'oak', {cut: [box(.22, .6, 23, .78, .9, 27, 'oak')]}), box(.12, .28, 28, .88, .8, 30, a), box(.1, .26, 30, .9, .82, 31, 'gold'));
      s.push(box(.22, .62, 23, .3, .74, 27, 'crimson'), box(.7, .62, 23, .78, .74, 27, 'crimson'), gable(.12, .28, .88, .8, 31, 35, 'x', b));
      s.push(sph(.42, .7, 25, 1.4, 'skin'), cone(.42, .7, .06, .02, 26.4, 28.4, 'red', {noLine: true}), sph(.6, .7, 25.2, 1.4, 'skin'), cyl(.6, .7, .07, 26.2, 27, 'blue', {noLine: true}));
      s.push(box(.2, .8, 6, .8, .82, 14, 'cream'));
      return {w: 1, h: 1, solids: s}; },
    // a maypole: the tall pole with its garland crown, the ribbons running down to their pegs round its foot
    ox_maypole: (v) => { const s = [], C = ['red', 'blue', 'saffron', 'green', 'cream', 'crimson'];
      s.push(cyl(.5, .5, .06, 0, 62, 'pale'), cyl(.5, .5, .1, 0, 1.4, 'earth'), cyl(.5, .5, .14, 54, 56, 'leaf'), cone(.5, .5, .04, 0, 62, 65, 'gold'));
      for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2 + v*.2; s.push(rod([.5 + Math.cos(a)*.1, .5 + Math.sin(a)*.1, 55], [.5 + Math.cos(a)*.42, .5 + Math.sin(a)*.42, 1.2], .35, C[k % 6], {noLine: true}), cyl(.5 + Math.cos(a)*.42, .5 + Math.sin(a)*.42, .02, 0, 1.6, 'wood', {noLine: true})); }
      for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; s.push(sph(.5 + Math.cos(a)*.13, .5 + Math.sin(a)*.13, 55, .9, k % 2 ? 'flowers' : 'blossom', {noLine: true})); }
      return {w: 1, h: 1, solids: s}; },
    // a roundabout pushed by hand: its centre post and striped canopy, the painted horses on their spokes, a ring of boards
    ox_roundabout: (v) => { const s = [], cl = CLOTH[v & 3];
      s.push(prismN(1, 1, .95, 0, 2, 'wood', 12), cyl(1, 1, .07, 2, 30, 'gold'));
      for (let i = 0; i < 12; i++){ const a0 = i/12*Math.PI*2, a1 = (i + 1)/12*Math.PI*2; s.push(gore(1, 1, .92, a0, a1, 27, 36, cl[i % 2])); }
      for (let i = 0; i < 12; i++) s.push(cone(1 + Math.cos(i/12*Math.PI*2)*.86, 1 + Math.sin(i/12*Math.PI*2)*.86, .06, .01, 24, 27, cl[(i + 1) % 2], {noLine: true}));
      for (let k = 0; k < 4; k++){ const a = k/4*Math.PI*2 + .4, x = 1 + Math.cos(a)*.65, y = 1 + Math.sin(a)*.65, ca = -Math.sin(a), sa = Math.cos(a);
        s.push(cyl(x, y, .02, 2, 27, 'gold', {noLine: true}), ell(x, y, 9, .06 + Math.abs(ca)*.12, .06 + Math.abs(sa)*.12, 2.4, ['cream', 'bay', 'dapple', 'chestnut'][k]), sph(x + ca*.17, y + sa*.17, 12, 1.6, ['cream', 'bay', 'dapple', 'chestnut'][k]));
        for (const t of [-.08, .08]) s.push(rod([x + ca*t, y + sa*t, 7], [x + ca*t*1.6, y + sa*t*1.6, 3], .4, 'wood', {noLine: true})); }
      return {w: 2, h: 2, solids: s}; },
    // the lists' barrier: a long timber tilt with its painted posts and finials, a cloth hung along its length
    ox_lists: (v) => { const s = [], [a, b] = CLOTH[v & 3];
      for (let i = 0; i < 5; i++){ const x = .08 + i*.96; s.push(box(x - .05, .42, 0, x + .05, .58, 20, i % 2 ? a : b), sph(x, .5, 21.4, 1.4, 'gold')); }
      s.push(box(0, .44, 17, 4, .56, 19, 'oak'), box(0, .46, 9, 4, .54, 11, 'oak'));
      for (let i = 0; i < 8; i++){ const x0 = .1 + i*.48; s.push(box(x0, .43, 8, x0 + .46, .45, 17, i % 2 ? a : b)); }
      return {w: 4, h: 1, solids: s}; },
    // a quintain: a post with its swivelling arm, the shield on one end and the sandbag on the other
    ox_quintain: (v) => { const s = [];
      s.push(box(.3, .3, 0, .7, .7, 1.4, 'wood'), cyl(.5, .5, .06, 1.4, 24, 'oak'), cyl(.5, .5, .08, 24, 26, 'iron'), rod([.08, .5, 25], [.92, .5, 25], 1, 'oak'));
      s.push(obox([.12, .54, 20], [1, 0, 0], [0, 0, 1], [0, 1, 0], .12*K, 5, .6, v & 1 ? 'red' : 'blue'), cone(.12, .56, .02, .0, 20, 20.6, 'gold', {noLine: true}), rod([.88, .5, 25], [.88, .5, 20], .3, 'rope', {noLine: true}), ell(.88, .5, 17.6, .1, .1, 3, 'burlap'));
      return {w: 1, h: 1, solids: s}; },
    // archery butts: two turf mounds, each with its painted target, an arrow or two stuck in, the marker's flag
    ox_butts: (v) => { const s = [];
      for (const x of [.5, 1.5]){ s.push(box(x - .42, .1, 0, x + .42, .55, 14, 'turf'), box(x - .38, .14, 14, x + .38, .5, 16, 'turf'));
        s.push(rod([x, .56, 8], [x, .62, 8], 4.6, 'cream'), rod([x, .58, 8], [x, .63, 8], 3.2, 'red'), rod([x, .6, 8], [x, .64, 8], 1.6, 'gold'));
        for (let k = 0; k < 2; k++) s.push(rod([x - .1 + k*.15, .62, 7 + k*2], [x - .12 + k*.15, .8, 7.6 + k*2], .3, 'wood', {noLine: true})); }
      s.push(cyl(1.95, .3, .02, 0, 22, 'wood'), obox([1.88, .3, 19.6], [1, 0, 0], [0, 0, 1], [0, 1, 0], 1.6, 2.2, .3, 'saffron'));
      return {w: 2, h: 1, solids: s}; },
    // a skittle alley: the board with its raised edges, nine pins set in their diamond at the far end, the balls by it
    ox_skittles: (v) => { const s = [];
      s.push(box(.05, .25, 0, 1.95, .75, .8, 'wood'), box(.05, .22, 0, 1.95, .27, 1.8, 'oak'), box(.05, .73, 0, 1.95, .78, 1.8, 'oak'));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++){ const x = 1.45 + r*.13 + c*.0, y = .38 + c*.12 + (r % 2)*.0; if (v & 1 && r === 0 && c === 1) continue; s.push(cone(x, y, .03, .02, .8, 3.6, 'pale'), sph(x, y, 4, .8, 'pale')); }
      for (const [x, y] of [[.3, .5], [.18, .88], [.36, .9]]) s.push(sph(x, y, y > .8 ? 1.2 : 2, 1.2, 'oak'));
      return {w: 2, h: 1, solids: s}; },
    // the ale booth: a counter of planks on casks under a striped awning, a barrel tapped on a stand, tankards out
    ox_alebooth: (v) => { const s = [], [a, b] = CLOTH[v & 3];
      for (const x of [.1, 1.9]) for (const y of [.1, .9]) s.push(cyl(x, y, .04, 0, y < .5 ? 30 : 26, 'wood'));
      for (let i = 0; i < 6; i++){ const x0 = i/3; s.push(pent(x0, 0, x0 + 1/3, 1, 31, 26, 'y', i % 2 ? a : b)); }
      for (const x of [.4, 1.6]) s.push(cyl(x, .72, .17, 0, 9, 'wood'), cyl(x, .72, .175, 2, 3, 'iron', {noLine: true}), cyl(x, .72, .175, 6, 7, 'iron', {noLine: true}));
      s.push(box(.15, .6, 9, 1.85, .88, 10.4, 'oak'));
      for (const x of [.7, 1.0, 1.25]) s.push(cyl(x, .75, .05, 10.4, 12.6, x === 1 ? 'iron' : 'wood'));
      s.push(box(.2, .15, 0, .7, .45, 7, 'wood'), rod([.3, .3, 10], [.9, .3, 10], 3, 'wood'), box(.84, .28, 8, .88, .32, 10, 'iron'));
      return {w: 2, h: 1, solids: s}; },
    // bunting: two tall poles, the line of little flags strung between them in a sag
    ox_bunting: (v) => { const s = [], C = ['red', 'blue', 'saffron', 'green', 'cream'];
      for (const x of [.08, 2.92]) s.push(cyl(x, .5, .04, 0, 34, 'wood'), sph(x, .5, 34.6, 1, 'gold'));
      for (let i = 0; i < 14; i++){ const t0 = i/14, t1 = (i + 1)/14, z0 = 32 - Math.sin(t0*Math.PI)*8, z1 = 32 - Math.sin(t1*Math.PI)*8, x0 = .08 + t0*2.84, x1 = .08 + t1*2.84;
        s.push(rod([x0, .5, z0], [x1, .5, z1], .2, 'rope', {noLine: true}));
        if (i % 1 === 0) s.push(cone((x0 + x1)/2, .5, .07, .0, (z0 + z1)/2 - 3, (z0 + z1)/2, C[(i + v) % 5], {noLine: true})); }
      return {w: 3, h: 1, solids: s}; },
    // the players' stage: boards on trestles, a painted backcloth on its frame, a step at the side
    ox_stageboards: (v) => { const s = [], [a] = CLOTH[v & 3];
      for (const x of [.25, 1, 1.75]) for (const y of [.3, 1.6]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, 8, 'wood'));
      s.push(box(.05, .1, 8, 1.95, 1.9, 9.6, 'oak'), box(.05, 1.88, 0, 1.95, 1.92, 8, a));
      for (const x of [.1, 1.9]) s.push(box(x - .04, .12, 9.6, x + .04, .2, 34, 'wood'));
      s.push(box(.1, .13, 33, 1.9, .2, 34.4, 'wood'), box(.14, .15, 12, 1.86, .18, 33, v & 2 ? 'teal' : 'navy'), ell(1, .14, 22, .5, .01, 6, 'leaf', {noLine: true}), ell(.6, .14, 26, .3, .01, 3, 'cream', {noLine: true}));
      s.push(box(1.95, .9, 0, 2, 1.3, 1, 'wood'));
      return {w: 2, h: 2, solids: s}; },
  });
  Object.assign(MODELS, {
    /* ------------------------------------------------------------------ the waterfront outside the walls */
    // a ferry's landing on the bank: a plank stage on its piles stepping down to the water at the front, the bell post to
    // call the ferryman, the guide rope's post with its rope run out over the water
    ox_ferrystage: (v) => { const s = [];
      for (const x of [.2, 1.8]) for (const y of [.2, 1.1, 1.85]) s.push(cyl(x, y, .07, 0, 5, 'ox_tar'));
      s.push(box(.1, .1, 3.4, 1.9, 1.95, 4.6, 'wood')); for (let i = 0; i < 9; i++) s.push(box(.1, .1 + i*.205, 4.6, 1.9, .1 + i*.205 + .015, 4.7, 'oak', {noLine: true}));
      s.push(box(.3, 0, 0, 1.7, .12, 3.4, 'rstone'));
      s.push(cyl(.25, .3, .05, 4.6, 30, 'oak'), rod([.25, .3, 28], [.55, .3, 28], .8, 'oak'), cone(.5, .3, .05, .08, 22.5, 26.4, 'bronze'), rod([.5, .3, 22.5], [.5, .3, 18], .2, 'rope', {noLine: true}));
      s.push(cyl(1.75, 1.85, .08, 4.6, 16, 'oak'), cyl(1.75, 1.85, .09, 13, 14.4, 'rope', {noLine: true}), rod([1.75, 1.85, 13.6], [1.75, 1.99, 10], .6, 'rope', {noLine: true}));
      s.push(cyl(1.5, .45, .12, 4.6, 7.4, 'rope', {cut: [cyl(1.5, .45, .05, 4, 9, 'rope')]}));
      return {w: 2, h: 2, solids: s}; },
    // a boatyard slip: the ways of greased timbers running down to the front, a hull on its stocks half planked, its ribs
    // standing above the strakes, the shores propping it, a staging plank along its side
    ox_boatslip: (v) => { const s = [];
      for (const y of [.55, 1.45]) s.push(box(.0, y - .06, 0, 4, y + .06, 1.2, 'ox_tar'));
      for (let i = 0; i < 8; i++) s.push(box(.1 + i*.5, .4, 1.2, .22 + i*.5, 1.6, 2.4, 'oak'));
      s.push(rod([.25, 1, 4], [3.75, 1, 4], 1.4, 'oak'), rod([3.7, 1, 4], [3.92, 1, 16], 1.2, 'oak'), rod([.3, 1, 4], [.2, 1, 13], 1.2, 'oak'));      // keel, stem, sternpost
      const half = v & 1 ? .55 : .8;
      for (let i = 0; i < 9; i++){ const x = .5 + i*.36, wd = .5*Math.sin(Math.PI*(.12 + .76*i/8));
        for (const sd of [-1, 1]) s.push(rod([x, 1, 4], [x, 1 + sd*wd, 8], .9, 'oak'), rod([x, 1 + sd*wd, 8], [x, 1 + sd*(wd + .05), 15], .9, 'oak'));
        if (i/8 < half) for (const sd of [-1, 1]) s.push(obox([x, 1 + sd*(wd*.75 + .02), 8], [1, 0, 0], [0, 0, 1], [0, sd, 0], .2*K, 4.6, .6, 'newwood', {noLine: true})); }
      for (const x of [1, 2, 3]) for (const sd of [-1, 1]) s.push(rod([x, 1 + sd*.9, 0], [x, 1 + sd*.55, 9], .7, 'wood'));
      for (const x of [.6, 3.4]) s.push(box(x - .05, 1.85, 0, x + .05, 1.95, 10, 'wood')); s.push(box(.5, 1.82, 10, 3.5, 1.96, 11, 'wood'));
      heap(s, 3.6, .2, .3, .14, 1.6, 'newwood', 5 + v, 4);
      return {w: 4, h: 2, solids: s}; },
    // a rowing boat drawn up and turned over on two trestles for its tarring
    ox_upboat: (v) => { const s = [];
      for (const x of [.5, 1.5]) s.push(rod([x, .25, 0], [x, .5, 7], .8, 'wood'), rod([x, .75, 0], [x, .5, 7], .8, 'wood'), box(x - .05, .25, 6, x + .05, .75, 7, 'wood'));
      s.push(ell(1, .5, 7, .95, .34, 5.4, v & 1 ? 'ox_tar' : 'tanbark', {cut: [box(-1, -1, -20, 3, 3, 7, 'wood')]}), rod([.06, .5, 7.4], [1.94, .5, 7.4], .8, 'oak'));
      for (let k = 0; k < 4; k++) s.push(ell(1, .5, 7 + k*1.3, .95 - k*.05, .34 - k*.06, .3, 'ox_tar', {noLine: true, noShadow: true}));
      return {w: 2, h: 1, solids: s}; },
    // the tar boiler: an iron pot on its brick hearth, the fire under it, the ladle and a brush laid across
    ox_tarpot: (v) => { const s = [];
      s.push(box(.18, .2, 0, .82, .8, 5, 'brick', {cut: [box(.38, .7, .2, .62, .9, 3.6, 'brick')]}), box(.4, .62, .2, .6, .78, 2.6, 'ember', {noLine: true}));
      s.push(cyl(.5, .48, .27, 5, 10, 'iron', {cut: [cyl(.5, .48, .22, 8.6, 12, 'iron')]}), cyl(.5, .48, .22, 5, 9, 'ox_tar', {noLine: true}));
      s.push(rod([.4, .48, 9], [.1, .2, 12], .5, 'wood'), box(.75, .2, 5, .95, .3, 6, 'wood'));
      return {w: 1, h: 1, solids: s, chim: [[.5, .48, 10, 1]]}; },
    // a rack of oars and boathooks stood on end against a rail, a coil of rope hung on its post
    ox_oarstand: (v) => { const s = [];
      for (const x of [.1, .9]) s.push(cyl(x, .3, .04, 0, 22, 'wood')); s.push(rod([.1, .3, 20], [.9, .3, 20], .8, 'wood'), box(.08, .2, 0, .92, .45, 1, 'wood'));
      for (let i = 0; i < 5; i++){ const x = .2 + i*.15; s.push(rod([x, .32, 1], [x + .02, .24, 30], .5, i === 2 ? 'iron' : 'grey', {noLine: true}));
        if (i !== 2) s.push(obox([x + .01, .34, 5], [0, 0, 1], [1, 0, 0], [0, 1, 0], 4.6, .05*K, .3, 'grey')); }
      s.push(cyl(.9, .38, .1, 12, 16, 'rope', {cut: [cyl(.9, .38, .04, 10, 18, 'rope')]}));
      return {w: 1, h: 1, solids: s}; },
    // the washing stones at the river's edge: flat slabs, a basket of linen, a tub, the beetle to beat the wash with
    ox_washstones: (v) => { const s = [];
      for (const [x, y, r] of [[.35, .65, .3], [.95, .7, .28], [1.55, .6, .32]]) s.push(ell(x, y, 0, r, r*.7, 2.6, 'rstone', {cut: [box(-1, -1, -10, 3, 3, 0, 'stone'), box(-1, -1, 2, 3, 3, 10, 'stone')]}));
      s.push(cone(.4, .2, .18, .22, 0, 5, 'osier'), ell(.4, .2, 5, .19, .19, 2, 'cream'), cyl(1.4, .22, .2, 0, 4.6, 'wood', {cut: [cyl(1.4, .22, .16, 2, 6, 'wood')]}), cyl(1.4, .22, .16, 0, 3.8, 'water', {noLine: true}));
      s.push(rod([.9, .5, 2.8], [1.2, .62, 3.2], .8, 'wood'), box(.75, .44, 2.4, .92, .56, 3.4, 'wood'), obox([1.6, .62, 2.7], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .15*K, .3, v & 1 ? 'blue' : 'cream'));
      return {w: 2, h: 1, solids: s}; },
    // a capstan on the shore for hauling boats up, its bars in their holes, the hawser wound on it
    ox_capstan: (v) => { const s = [];
      s.push(box(.2, .2, 0, .8, .8, 1.4, 'oak'), cone(.5, .5, .2, .14, 1.4, 8, 'oak'), cyl(.5, .5, .18, 8, 9.6, 'oak'));
      for (let k = 0; k < 4; k++){ const a = k/4*Math.PI + v*.3; s.push(rod([.5 - Math.cos(a)*.48, .5 - Math.sin(a)*.48, 8.8], [.5 + Math.cos(a)*.48, .5 + Math.sin(a)*.48, 8.8], .6, 'wood')); }
      s.push(cyl(.5, .5, .17, 3, 6, 'rope', {noLine: true}), rod([.5, .67, 4], [.5, .98, 1], .7, 'rope', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },

    /* ------------------------------------------------------------------ old ruins out in the fields */
    // a run of ruined wall: rubble core and faced stone, broken down to a ragged top, a window's jamb left, ivy over it
    ox_ruinwall: (v) => { const s = [];
      rag(s, .02, .3, 2.98, .7, 0, 28, 81 + v, null, .25); rag(s, .3, .32, 1.2, .68, 14, 34, 83 + v, null, .5);
      s.push(box(1.7, .34, 10, 1.78, .66, 24, 'pale'), box(2.1, .34, 10, 2.18, .66, 22, 'pale'));
      s.push(ell(.7, .72, 16, .35, .06, 9, 'ox_ivy', {noLine: true}), ell(2.6, .27, 8, .25, .05, 7, 'ox_ivy', {noLine: true}));
      heap(s, 2.4, .86, .3, .12, 3, 'rstone2', 3 + v, 4); heap(s, .3, .14, .25, .1, 2.4, 'rstone3', 7 + v, 3);
      return {w: 3, h: 1, solids: s}; },
    // a ruined corner: two walls meeting, one standing higher with an empty window, the rest fallen to its footings
    ox_ruincorner: (v) => { const s = [];
      rag(s, .05, .05, 1.95, .4, 0, 40, 91 + v, null, .2); rag(s, .05, .4, .4, 1.95, 0, 24, 93 + v, null, .15);
      s.push(box(.8, .04, 20, 1.2, .42, 30, 'soot', {noLine: true, noShadow: true}), box(.76, .03, 30, 1.24, .43, 32, 'pale'));
      heap(s, 1.3, 1.1, .5, .5, 5, 'rstone', 5 + v, 8); s.push(ell(1.6, .45, 0, .3, .06, 12, 'ox_ivy', {noLine: true, cut: [box(-1, -1, -60, 4, 4, 0, 'ox_ivy')]}));      // (ivy climbing from the ground, never hanging below it)
      return {w: 2, h: 2, solids: s}; },
    // a broken arch: its two piers and a springing of voussoirs from one, the other side fallen, the stones lying below
    ox_ruinarch: (v) => { const s = [];
      rag(s, .05, .3, .5, .7, 0, 30, 101 + v, null, .85); rag(s, 1.5, .3, 1.95, .7, 0, 22, 103 + v, null, .7);
      for (let k = 0; k < 5; k++){ const a0 = Math.PI - k*Math.PI/9, a1 = a0 - Math.PI/9, c = 1, R = .62, z0 = 28;
        s.push(obox([c + Math.cos((a0 + a1)/2)*R, .5, z0 + Math.sin((a0 + a1)/2)*R*K*.75], [Math.sin((a0 + a1)/2), 0, -Math.cos((a0 + a1)/2)*.0 + 0], [0, 1, 0], [Math.cos((a0 + a1)/2), 0, Math.sin((a0 + a1)/2)], .11*K, .2*K, 3, ST[k % 3])); }
      for (const [x, y] of [[1.1, .2], [1.3, .85], [.85, .82]]) s.push(obox([x, y, 1.6], [.8, .6, 0], [-.6, .8, 0], [0, 0, 1], .1*K, .16*K, 1.6, ST[Math.round(x*7) % 3]));
      return {w: 2, h: 1, solids: s}; },
    // a tower's stump: a round of ragged masonry, broken off unevenly, an arrow slit, the stair's turn showing inside
    ox_ruintower: (v) => { const s = [], n = 14;
      for (let i = 0; i < n; i++){ const a0 = i/n*Math.PI*2, a1 = (i + 1)/n*Math.PI*2, t = 22 + 26*hh(v, i, 1)*(i > 3 && i < 9 ? 1 : .55);
        s.push(wedge(1, 1, .95, a0, a1, 0, t, ST[i % 3], {cut: [cyl(1, 1, .7, -1, 60, 'stone')]})); if (hh(v, i, 2) < .5) s.push(wedge(1, 1, .9, a0 + .05, a1 - .05, t, t + 2.4, ST[(i + 1) % 3], {cut: [cyl(1, 1, .74, -1, 60, 'stone')]})); }
      s.push(box(.96, 1.9, 14, 1.04, 1.96, 22, 'soot', {noLine: true, noShadow: true}));
      s.push(cyl(1, 1, .7, 0, 2, 'rstone'), box(.5, .6, 2, .9, 1, 8, 'rstone2'), box(.4, 1, 8, .8, 1.3, 14, 'rstone2'));
      heap(s, 1.7, 1.75, .25, .2, 3, 'rstone', 9 + v, 4); s.push(ell(.4, 1.6, 0, .2, .3, 26, 'ox_ivy', {noLine: true, cut: [box(-1, -1, -60, 4, 4, 0, 'ox_ivy')]}));
      return {w: 2, h: 2, solids: s}; },
    // tumbled stones: a few dressed blocks fallen in the grass, half sunk, mossed
    ox_tumbled: (v) => { const s = [];
      for (let k = 0; k < 4; k++){ const x = .22 + .56*hh(v, k, 1), y = .22 + .56*hh(v, k, 2), a = hh(v, k, 3)*3, tl = (hh(v, k, 4) - .5)*.4;
        s.push(obox([x, y, 2], [Math.cos(a), Math.sin(a), tl], [-Math.sin(a), Math.cos(a), 0], [-tl*Math.cos(a), -tl*Math.sin(a), 1], .14*K, .1*K, 2.6, ST[k % 3], {cut: [box(-1, -1, -10, 2, 2, 0, 'stone')]})); }
      s.push(ell(.5, .5, 0, .3, .25, 1, 'moss', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },

    /* ------------------------------------------------------------------ each country's own */
    // the fen: reeds cut and bundled, stood up in a stook to dry for thatch
    ox_reedstooks: (v) => { const s = [];
      for (const [x, y] of [[.3, .35], [.7, .4], [.5, .72]]){ s.push(cone(x, y, .12, .03, 0, 17 + 2*hh(v, x*10, 1), 'ox_reed'), cyl(x, y, .06, 8, 9, 'osier', {noLine: true})); }
      return {w: 1, h: 1, solids: s}; },
    // a duck decoy's pipe: hoops of withy over a curving ditch, netted over, a screen of reeds at its mouth
    ox_decoypipe: (v) => { const s = [];
      s.push(box(.0, .35, 0, 3, .65, .6, 'water', {noLine: true}));
      for (let i = 0; i < 7; i++){ const x = .25 + i*.42, R = 14 - i*1.5;
        for (let k = 0; k < 6; k++){ const a0 = k/6*Math.PI, a1 = (k + 1)/6*Math.PI; s.push(rod([x, .5 + Math.cos(a0)*R/K*.6, Math.sin(a0)*R], [x, .5 + Math.cos(a1)*R/K*.6, Math.sin(a1)*R], .5, 'osier', {noLine: true})); } }
      for (let i = 0; i < 6; i++){ const x = .25 + i*.42, R = 13 - i*1.5; s.push(rod([x, .5, R], [x + .42, .5, R - 1.5], .3, 'rope', {noLine: true})); }
      for (let k = 0; k < 4; k++) s.push(box(.05 + k*.09, .05, 0, .12 + k*.09, .3, 13, 'ox_reed'));
      return {w: 3, h: 1, solids: s}; },
    // bundles of osiers stood in a butt of water to keep them green for the basket-maker
    ox_withybundles: (v) => { const s = [];
      s.push(cyl(.4, .45, .26, 0, 7, 'wood', {cut: [cyl(.4, .45, .21, 5, 9, 'wood')]}), cyl(.4, .45, .21, 0, 6, 'water', {noLine: true}));
      for (const [x, y] of [[.32, .38], [.48, .5], [.36, .56]]) s.push(cone(x, y, .07, .1, 2, 16, 'osier'), cyl(x, y, .08, 8, 9, 'rope', {noLine: true}));
      s.push(rod([.7, .2, 0], [.8, .9, 0], 1.2, 'osier'), rod([.75, .2, 1.4], [.86, .88, 1.4], 1.2, 'osier'));
      return {w: 1, h: 1, solids: s}; },
    // the Reach: a bloomery: a clay shaft furnace with its tuyere and bellows, a heap of charcoal and ore, the bloom on its stone
    ox_bloomery: (v) => { const s = [];
      s.push(cone(.5, .5, .38, .22, 0, 24, 'clay'), cyl(.5, .5, .14, 22, 25, 'soot'), box(.42, .86, 0, .58, .9, 5, 'ember', {noLine: true}));
      s.push(rod([.1, .5, 4], [.3, .5, 4], 1.2, 'clay'), ell(.12, .3, 4, .1, .16, 2.6, 'leather'), ell(.12, .7, 4, .1, .16, 2.6, 'leather'));
      heap(s, 1.4, .3, .35, .22, 4, 'char', 3 + v, 5); heap(s, 1.5, .75, .3, .2, 3, 'ox_ore', 7 + v, 4);
      s.push(box(.95, .65, 0, 1.2, .9, 4, 'basalt'), ell(1.07, .77, 4.6, .07, .07, 1.6, 'ember'));
      return {w: 2, h: 1, solids: s, chim: [[.5, .5, 25, 1]]}; },
    // a stamp mill: a frame of heavy timber, three iron-shod stamps lifted by the cams on a shaft turned by a small wheel
    ox_stampmill: (v) => { const s = [];
      s.push(box(.1, .3, 0, 1.5, .7, 3, 'pittimber'));
      for (const x of [.15, 1.45]) s.push(box(x - .06, .35, 3, x + .06, .65, 34, 'pittimber'));
      for (const z of [16, 32]) s.push(box(.1, .4, z, 1.5, .6, z + 2, 'pittimber'));
      for (const x of [.5, .8, 1.1]){ const up = ((x*10) | 0) % 3; s.push(box(x - .07, .43, 4 + up*1.4, x + .07, .57, 30 + up*1.4, 'pittimber'), box(x - .08, .42, 3 + up*1.4, x + .08, .58, 6 + up*1.4, 'iron')); }
      s.push(rod([.1, .3, 22], [1.9, .3, 22], 1.4, 'oak'));
      s.push(rod([1.75, .1, 22], [1.75, .5, 22], 9, 'wood', {cut: [rod([1.6, .1, 22], [1.9, .5, 22], 7.4, 'wood')]}), rod([1.75, .3, 13], [1.75, .3, 31], .8, 'wood'), rod([1.75, .3, 22], [1.75, .3, 22], .1, 'wood'));
      heap(s, .8, .86, .45, .1, 2.4, 'ox_ore', 3 + v, 5);
      return {w: 2, h: 1, solids: s}; },
    // ore broken and sorted into a timber bin, a pick and a shovel leant on it
    ox_orebin: (v) => { const s = [];
      s.push(box(.12, .15, 0, .88, .85, 7, 'pittimber', {cut: [box(.18, .21, 2, .82, .79, 9, 'wood')]}), box(.18, .21, 0, .82, .79, 5, 'ox_ore'));
      heap(s, .5, .5, .3, .28, 3, 'ox_ore', 5 + v, 5); s.push(rod([.9, .3, 0], [.86, .4, 13], .5, 'wood'), box(.82, .34, 12, .95, .4, 13.4, 'iron'));
      return {w: 1, h: 1, solids: s}; },
    // the snow country: an ice house: a turfed dome over its pit, the door in its stone front, ice blocks waiting outside
    ox_icehouse: (v) => { const s = [];
      s.push(ell(1, .9, 0, .9, .82, 22, 'turf', {cut: [box(-1, -1, -40, 3, 3, 0, 'turf')]}), ell(1, .9, 16, .55, .5, 6, 'snow', {noLine: true, cut: [box(-1, -1, -40, 3, 3, 16, 'snow')]}));
      s.push(box(.6, 1.45, 0, 1.4, 1.78, 15, 'rstone'), box(.82, 1.76, 0, 1.18, 1.8, 11, 'oak'), box(.55, 1.42, 15, 1.45, 1.8, 17, 'rstone2'));
      for (const [x, z] of [[.3, 0], [.5, 0], [.4, 3.6]]) s.push(box(x - .1, 1.75, z, x + .1, 1.95, z + 3.6, 'ox_ice'));
      return {w: 2, h: 2, solids: s}; },
    // ice blocks cut from the mere, stacked in straw for the ice house, the saw and the tongs on top
    ox_iceblocks: (v) => { const s = [];
      s.push(box(.05, .1, 0, 1.95, .9, 1, 'straw'));
      for (let r = 0; r < 3; r++) for (let z = 0; z < (r === 1 ? 3 : 2); z++){ const x = .12 + r*.6; s.push(box(x, .2, 1 + z*4, x + .52, .8, 1 + z*4 + 3.8, 'ox_ice')); }
      s.push(rod([.2, .5, 9.6], [.9, .55, 9.6], .3, 'steel'), ell(1.6, .5, 9, .2, .2, .8, 'straw', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // the hills: a sheep dip: a stone trough sunk in the ground with its ramp out, a hurdle to drive them in, the crook
    ox_sheepdip: (v) => { const s = [];
      s.push(box(.1, .2, 0, 1.6, .8, 4, 'rstone', {cut: [box(.2, .3, .8, 1.5, .7, 6, 'stone')]}), box(.2, .3, 0, 1.5, .7, 2.6, 'dwater', {noLine: true}));
      s.push(obox([1.78, .5, 1.6], [.9, 0, .45], [0, 1, 0], [-.45, 0, .9], .22*K, .28*K, .6, 'rstone2'));
      hurdle(s, .1, .9, 1.6, .9, 12); sheep(s, 1.82, .3, 2.8, false);
      s.push(rod([.05, .1, 0], [.1, .12, 26], .5, 'wood'), rod([.1, .12, 26], [.18, .12, 27], .5, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    // a shepherd's hut on its iron wheels: a curved roof of tin, a stove pipe, steps to its door
    ox_shepherdhut: (v) => { const s = [];
      for (const x of [.4, 1.6]) for (const y of [.18, .82]) s.push(rod([x - .02, y, 4.6], [x + .02, y, 4.6], 4.6, 'iron', {cut: [rod([x - .1, y, 4.6], [x + .1, y, 4.6], 3.4, 'iron')]}), rod([x - .03, y, 4.6], [x + .03, y, 4.6], 1, 'iron'));
      s.push(box(.15, .2, 6, 1.85, .8, 8, 'oak'), box(.2, .22, 8, 1.8, .78, 24, v & 1 ? 'green' : 'wood'));
      s.push(ell(1, .5, 24, .86, .34, 7, v & 1 ? 'iron' : 'slate', {cut: [box(-1, -1, 0, 3, 3, 24, 'iron')]}), cyl(1.5, .4, .04, 26, 34, 'soot'));
      s.push(box(.3, .77, 8, .6, .8, 21, 'oak'), box(1.1, .77, 14, 1.4, .8, 19, 'soot', {noLine: true}));
      for (let k = 0; k < 3; k++) s.push(box(.28, .8 + k*0, k*2.6, .62, .98 - k*.06, k*2.6 + 1, 'wood'));
      return {w: 2, h: 1, solids: s, chim: [[1.5, .4, 34, 1]]}; },
    // the woods: a bodger's pole lathe under the trees: the bench and its poppets, the springy pole bent over it, the treadle
    ox_polelathe: (v) => { const s = [];
      for (const x of [.15, 1.4]) for (const y of [.35, .65]) s.push(cyl(x, y, .04, 0, 12, 'bark'));
      s.push(box(.1, .3, 12, 1.5, .7, 13.4, 'oak'), box(.55, .4, 13.4, .65, .6, 18, 'oak'), box(1.05, .4, 13.4, 1.15, .6, 18, 'oak'), rod([.65, .5, 16.5], [1.05, .5, 16.5], 1.4, 'newwood'));
      s.push(rod([1.9, .5, 0], [1.6, .5, 26], 1.2, 'bark'), rod([1.6, .5, 26], [.5, .5, 31], .8, 'wood'), rod([.85, .5, 30], [.85, .5, 16.5], .2, 'rope', {noLine: true}), rod([.85, .5, 16.5], [.85, .8, 2], .2, 'rope', {noLine: true}), box(.55, .72, 0, 1.25, .9, 1.2, 'wood'));
      heap(s, .9, .25, .4, .12, 1, 'newwood', 3 + v, 4); for (let k = 0; k < 3; k++) s.push(rod([1.6 + k*.1, .85, .6], [1.6 + k*.1, .98, .6], .6, 'newwood', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // oak bark peeled for the tanners, stacked in its curls to dry
    ox_barkstack: (v) => { const s = [];
      for (let z = 0; z < 4; z++) for (let k = 0; k < 3; k++) s.push(rod([.12, .25 + k*.25, 1.6 + z*2.6], [.88, .25 + k*.25, 1.6 + z*2.6], 1.5, 'bark', {cut: [rod([.1, .25 + k*.25, 2.4 + z*2.6], [.9, .25 + k*.25, 2.4 + z*2.6], 1.2, 'bark')]}));
      for (const x of [.06, .94]) s.push(cyl(x, .5, .03, 0, 12, 'wood'));
      return {w: 1, h: 1, solids: s}; },
    // a dovecote: a round tower of rubble stone, a string course, the nest holes in rows, its conical tiled roof and the lantern the birds fly in by
    ox_dovecote: (v) => { const s = [], m = ST[v % 3];
      s.push(cyl(.5, .5, .4, 0, 28, m), cyl(.5, .5, .43, 0, 3, ST[(v + 1) % 3]), cyl(.5, .5, .43, 17, 18.4, 'stone'));
      for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++){ const a = (k + r*.5)/5*Math.PI + Math.PI*.1, x = .5 + Math.cos(a)*.4, y = .5 + Math.sin(a)*.4; s.push(box(x - .03, y - .03, 21 + r*3.4, x + .03, y + .03, 22.8 + r*3.4, 'soot', {noLine: true})); }
      s.push(box(.44, .86, 0, .56, .92, 9, 'oak'), cone(.5, .5, .5, .06, 28, 40, v & 1 ? 'slate' : 'tile'));
      for (const [dx, dy] of [[-.06, -.06], [.06, -.06], [-.06, .06], [.06, .06]]) s.push(rod([.5 + dx, .5 + dy, 39], [.5 + dx, .5 + dy, 43], .4, 'oak', {noLine: true}));
      s.push(cone(.5, .5, .1, .01, 43, 46, v & 1 ? 'slate' : 'tile'));
      for (let k = 0; k < 3; k++) s.push(sph(.3 + k*.2, .88 + .04*(k & 1), .6, 1, 'pale', {noLine: true}));      // (pigeons pecking at its foot)
      return {w: 1, h: 1, solids: s}; },
    // a hay wain: a farm cart heaped with hay, its shafts down on the ground, a pitchfork stuck in the load
    ox_haywain: (v) => { const s = [];
      wheelYZ(s, .1, .55, 6, 6, 'wood', 6, false, .03); wheelYZ(s, .9, .55, 6, 6, 'wood', 6, false, .03); wheelYZ(s, .1, 1.5, 5, 5, 'wood', 6, false, .03); wheelYZ(s, .9, 1.5, 5, 5, 'wood', 6, false, .03);
      s.push(box(.16, .25, 6, .84, 1.8, 7.4, 'wood'), box(.16, .25, 7.4, .2, 1.8, 11, 'wood'), box(.8, .25, 7.4, .84, 1.8, 11, 'wood'));
      for (const x of [.3, .7]) s.push(rod([x, 1.8, 6.6], [x, 1.98, .8], .7, 'oak'));
      s.push(ell(.5, 1, 11, .44, .72, 7, v & 1 ? 'straw' : 'hay'), ell(.48, .8, 15, .3, .4, 4, 'hay', {noLine: true}), ell(.55, 1.25, 14, .32, .42, 4, 'hay', {noLine: true}));
      s.push(rod([.6, 1.1, 14], [.72, 1.2, 26], .35, 'newwood', {noLine: true}));
      return {w: 1, h: 2, solids: s}; },
    // a milestone by the road in: a squat stone, its top rounded, the miles to the town cut on its face
    ox_milestone: (v) => { const s = [], m = ST[v % 3];
      s.push(box(.36, .42, 0, .64, .58, 6, m), ell(.5, .5, 6, .14, .08, 2, m), box(.42, .575, 2.4, .58, .59, 4.4, 'soot', {noLine: true}), ell(.5, .5, 0, .2, .12, .8, 'ox_ivy', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
  });
  // more below
}
