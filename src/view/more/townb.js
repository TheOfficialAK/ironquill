/* Twice the art: the townb zone's new 3D pieces (their data in src/world/more/townb.js): the towns' outskirts and edges,
   the working country round the walls (mills, kilns, the quarry, the farms and the orchards), the waterfront outside the
   walls, the gate approaches and the roads in, the graveyard, the fair's ground, the old ruins. Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut: a ruin's top, a quarry's face, a spoil heap, a drystone
   fold are staggered blocks and overlapping stones (rag, heap). Heights in px: a hero 25 px = 175 cm, so 1 px = 7 cm. */
export function townbModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, wedge, gore, R5, hh, K} = P, E = P.easeNext || (() => ({}));      // (each beast at its ease, view/propart.js easeNext)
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
  // a sheep at its ease: its head down to the grass (k), turned (look), a fore hoof lifted (stamp), a hind one rested (cock)
  const sheep = (s, x, y, a, dark) => { const ca = Math.cos(a), sa = Math.sin(a), p = E(), k = p.k || 0, lk = (p.look || 0)*.05;
    for (const [u, w] of [[.08, .05], [.08, -.05], [-.08, .05], [-.08, -.05]]){ const up = p.stamp && u > 0 && w > 0 ? 1.4 : p.cock && u < 0 && w > 0 ? .8 : 0; s.push(rod([x + ca*u - sa*w, y + sa*u + ca*w, up], [x + ca*u - sa*w, y + sa*u + ca*w, 4], .5, 'soot', {noLine: true})); }
    s.push(ell(x, y, 6 + (p.ear ? .2 : 0), .1 + Math.abs(ca)*.08, .1 + Math.abs(sa)*.08, 3.4, 'ox_wool'), sph(x + ca*(.17 + .03*k) - sa*lk, y + sa*(.17 + .03*k) + ca*lk, 7.6 - 4*k, 1.6, dark ? 'soot' : 'black')); return s; };
  // a pig at its ease: rooting, its snout to the mud (k), or looking about (look), its tail flicked (tail)
  const pig = (s, x, y, a) => { const ca = Math.cos(a), sa = Math.sin(a), p = E(), k = p.k || 0, lk = (p.look || 0)*.05, hx = x + ca*(.17 + .02*k) - sa*lk, hy = y + sa*(.17 + .02*k) + ca*lk;
    s.push(ell(x, y, 3.6, .1 + Math.abs(ca)*.08, .1 + Math.abs(sa)*.08, 2.8, 'ox_pig'), sph(hx, hy, 3.8 - 1.4*k, 1.9, 'ox_pig'), cyl(hx + ca*.07, hy + sa*.07, .03, 3 - 1.4*k, 4.4 - 1.4*k, 'ox_pig', {noLine: true}));
    s.push(rod([x - ca*.17, y - sa*.17, 4.4], [x - ca*.2 - sa*.04*(p.tail || 0), y - sa*.2 + ca*.04*(p.tail || 0), 5.2], .25, 'ox_pig', {noLine: true}));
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
      for (let k = 0; k < 3; k++){ const p = E(); s.push(sph(.3 + k*.2 + .05*(p.look || p.tail || 0), .88 + .04*(k & 1) + .03*(p.stamp ? 1 : 0), .6 - (p.k ? .3 : 0), 1, 'pale', {noLine: true})); }      // (pigeons pecking at its foot, each hopping and pecking on its own)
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
  /* ================================================================ the second wave (twice the art, round three): more of the
     working country round the walls: mills and lifts, kilns, the wash places, the waystations, the gardens, the farms'
     beasts and their yards, the fields' edges, and the countries' own (the fen, the snow, the Cinder Reach, the shore).
     Natural and worn things ragged as above: staggered stones, overlapping lumps, never one clean block */
  Object.assign(MAT, {
    ox_hop: {r: R5('#e4f4b0', '#c4e08a', '#9cc068', '#74984a', '#4e6c30'), tex: 'leaf'}, ox_vine: {r: R5('#b0d47a', '#8cb85a', '#6a9842', '#4c7430', '#30501e'), tex: 'leaf'},
    ox_grape: {r: R5('#b48ad8', '#8c62b8', '#6a4294', '#4a2c6c', '#2e1a46')}, ox_flax: {r: R5('#f0dca0', '#dcc07c', '#c0a060', '#9a7e46', '#6c5630'), tex: 'straw'},
    ox_cob: {r: R5('#e8cca0', '#d4b484', '#b8966a', '#94764e', '#6a5236'), tex: 'rough'}, ox_sulphur: {r: R5('#fffbb0', '#f6e86a', '#dcc63c', '#b09a26', '#766614'), tex: 'rough'},
    ox_weed: {r: R5('#9c9a5a', '#7a7a3e', '#5c5c2c', '#42421e', '#2a2a12'), tex: 'leaf'}, ox_cow: {r: R5('#f4ecdc', '#e0d4bc', '#c4b498', '#9c8c72', '#6c604c')},
    ox_cowred: {r: R5('#d89a6a', '#bc7a4c', '#9a5c36', '#764226', '#4e2a18')}, ox_nettle: {r: R5('#9cc070', '#7aa452', '#5c863c', '#42662a', '#2a461a'), tex: 'leaf'},
    ox_rhubarb: {r: R5('#ffb0b8', '#f08490', '#d0586a', '#a03c4c', '#6c2432')}, ox_mud: {r: R5('#9e8462', '#80684a', '#644e36', '#4a3826', '#30241a'), tex: 'soil'}, ox_pool: {r: R5('#9aa8a6', '#748482', '#5a6a68', '#46524e', '#343c38'), tex: 'water'}});
  // a horse at its ease (as view/propart.js horse): grazing (k), a look about (look), a swish of the tail (tail), a fore
  // hoof lifted to stamp (stamp), a hind hoof rested on its toe (cock), its ears back (ear); the feet that bear it never move
  const horse = (s, x, y, a, m, sz) => { sz = sz || 1; const ca = Math.cos(a), sa = Math.sin(a), L = .26*sz, Wd = .07*sz, hz = 11*sz, p = E(), k = p.k || 0, lk = (p.look || 0)*.07*sz, tl = (p.tail || 0)*.08*sz;
    for (const [u, w] of [[.75, .6], [.75, -.6], [-.75, .6], [-.75, -.6]]){ const up = p.stamp && u > 0 && w > 0 ? 2.6*sz : p.cock && u < 0 && w > 0 ? 1.4*sz : 0, fw = p.stamp && u > 0 && w > 0 ? .03*sz : 0;
      s.push(rod([x + ca*L*u - sa*Wd*w, y + sa*L*u + ca*Wd*w, up], [x + ca*(L*u - fw) - sa*Wd*w, y + sa*(L*u - fw) + ca*Wd*w, hz], .7*sz, m, {noLine: true})); }
    s.push(ell(x, y, hz + 3*sz, Wd + Math.abs(ca)*L, Wd + Math.abs(sa)*L, 3.6*sz, m));
    const nx = x + ca*L*.95, ny = y + sa*L*.95, tx = nx + ca*(.12 + .04*k)*sz - sa*lk*.5, ty = ny + sa*(.12 + .04*k)*sz + ca*lk*.5, tz = hz + (10 - 6*k)*sz, ex = nx + ca*(.26 + .06*k)*sz - sa*lk, ey = ny + sa*(.26 + .06*k)*sz + ca*lk, ez = hz + 7*sz - (hz + 5*sz)*k;
    s.push(rod([nx, ny, hz + 4*sz], [tx, ty, tz], 1.8*sz, m), rod([tx, ty, tz], [ex, ey, ez], 1.3*sz, m));
    s.push(rod([nx - ca*.02, ny - sa*.02, hz + 5*sz], [tx - ca*.02*sz, ty - sa*.02*sz, tz + (p.ear ? .4 : 1)*sz], .7*sz, 'soot', {noLine: true}), rod([x - ca*L, y - sa*L, hz + 4*sz], [x - ca*L*1.2 - sa*tl, y - sa*L*1.2 + ca*tl, hz - 3*sz + Math.abs(tl)*12], .8*sz, 'soot', {noLine: true}));
    return s; };
  // a cow: deeper body, short legs, horns; dairy colours by look
  const cow = (s, x, y, a, m, sz, horns) => { sz = sz || 1; const ca = Math.cos(a), sa = Math.sin(a), L = .25*sz, Wd = .09*sz, hz = 7*sz;
    for (const [u, w] of [[.7, .6], [.7, -.6], [-.7, .6], [-.7, -.6]]) s.push(rod([x + ca*L*u - sa*Wd*w, y + sa*L*u + ca*Wd*w, 0], [x + ca*L*u - sa*Wd*w, y + sa*L*u + ca*Wd*w, hz], .8*sz, m, {noLine: true}));
    s.push(ell(x, y, hz + 3.6*sz, Wd + Math.abs(ca)*L, Wd + Math.abs(sa)*L, 4.2*sz, m), ell(x + ca*L*.3, y + sa*L*.3, hz + 5*sz, Wd*.8 + Math.abs(ca)*L*.4, Wd*.8 + Math.abs(sa)*L*.4, 2.6*sz, 'pale', {noLine: true}));
    const p = E(), k = p.k || 0, lk = (p.look || 0)*.06*sz, tl = (p.tail || 0)*.07*sz, dz = -(hz + 1*sz)*.8*k;      // (at its ease: grazing, a look about, a swish of the tail)
    const hx = x + ca*L*(1.15 + .25*k) - sa*lk, hy = y + sa*L*(1.15 + .25*k) + ca*lk; s.push(ell(hx, hy, hz + 4.4*sz + dz, .07*sz + Math.abs(ca)*.06*sz, .07*sz + Math.abs(sa)*.06*sz, 2.4*sz, m), sph(hx + ca*.08*sz, hy + sa*.08*sz, hz + 3.4*sz + dz, 1.3*sz, 'ox_pig', {noLine: true}));
    if (k) s.push(rod([x + ca*L*.9, y + sa*L*.9, hz + 5*sz], [hx, hy, hz + 5*sz + dz], 1.6*sz, m));      // (the neck, stretched down to the grass)
    if (horns) s.push(rod([hx - sa*.09*sz, hy + ca*.09*sz, hz + 7*sz + dz], [hx + sa*.09*sz, hy - ca*.09*sz, hz + 7*sz + dz], .5*sz, 'pale', {noLine: true}));
    s.push(rod([x - ca*L, y - sa*L, hz + 5*sz], [x - ca*L*1.15 - sa*tl, y - sa*L*1.15 + ca*tl, hz - 1*sz + Math.abs(tl)*10], .4*sz, m, {noLine: true})); return s; };
  const lumpRing = (s, cx, cy, rx, ry, n, h, m, sd, k0) => { for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2 + hh(sd, k0 + k, 1)*.4, f = .9 + .2*hh(sd, k0 + k, 2); s.push(ell(cx + Math.cos(a)*rx*f, cy + Math.sin(a)*ry*f, 0, .08 + .06*hh(sd, k0 + k, 3), .07 + .05*hh(sd, k0 + k, 4), h*(.5 + .7*hh(sd, k0 + k, 5)), Array.isArray(m) ? m[k % m.length] : m, {noLine: k % 2 > 0})); } return s; };
  if (P.easeLive){ for (const id of ['ox_pigsty', 'ox_sheepfold', 'ox_hurdlepen', 'ox_sheepdip', 'ox_horsegin', 'ox_relayrail', 'ox_rabbitwarren', 'ox_milkingyard', 'ox_bullpen', 'ox_fodderrack', 'ox_shearingboard', 'ox_goosegreen', 'ox_doglines', 'ox_poultryark']) P.easeLive(id);
    for (const id of ['ox_dovecote', 'ox_cowbyre']) P.easeLive(id, true); }      // (the beasts in these at their ease, view/world.js easeOf; a big building's few poses)
  Object.assign(MODELS, {
    /* ------------------------------------------------------------------ mills and lifts */
    // a horse gin: a pony walking its ring at the end of the sweep, the great crown wheel on its post, the drive shaft run
    // low across the ground to the barn's wall, the ring trodden to bare earth ragged at its edges
    ox_horsegin: (v, sd) => { const s = [], c = 1.5;
      for (let k = 0; k < 22; k++){ const a = k/22*Math.PI*2, r = 1.12 + .1*hh(sd, k, 1); s.push(ell(c + Math.cos(a)*r, c + Math.sin(a)*r, 0, .22, .2, .4 + .3*hh(sd, k, 2), k % 3 ? 'ox_mud' : 'earth', {noLine: true, noShadow: true})); }
      s.push(cyl(c, c, .12, 0, 22, 'oak'), cyl(c, c, .16, 0, 2, 'rstone'), cyl(c, c, .42, 18, 19.6, 'wood'), cone(c, c, .14, .02, 22, 25, 'shingle'));
      for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2; s.push(box(c + Math.cos(a)*.38 - .03, c + Math.sin(a)*.38 - .03, 19.6, c + Math.cos(a)*.38 + .03, c + Math.sin(a)*.38 + .03, 20.8, 'oak', {noLine: true})); }
      s.push(rod([c, c, 16], [2.75, c, 12], 1.1, 'oak'), rod([c, c, 2.4], [c, .02, 2.4], 1, 'oak'), box(c - .08, .02, 0, c + .08, .2, 3.6, 'rstone'));
      horse(s, 2.75, c + .1, -Math.PI/2, v & 1 ? 'bay' : 'chestnut', .9); s.push(rod([2.75, c, 12], [2.75, c - .1, 11], .4, 'leather', {noLine: true}));
      return {w: 3, h: 3, solids: s}; },
    // a noria: a tall wheel of timber turned by the stream, clay pots lashed round its rim lifting the water into a launder at
    // its top, the stream in its ragged bed below
    ox_waterlift: (v, sd) => { const s = [];
      s.push(box(.1, .6, 0, 1.9, 1.4, 1, 'water', {noLine: true, noShadow: true})); lumpRing(s, 1, 1, .95, .5, 16, 2.4, ['rstone', 'rstone2', 'turf'], sd, 0);
      wheelYZ(s, 1, 1, 16, 15, 'wood', 8, false, .1);
      for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2, y = 1 + Math.cos(a)*15/K, z = 16 + Math.sin(a)*15; s.push(cyl(1.14, y, .05, z - 1.4, z + 1.4, 'clay', {noLine: true})); }
      for (const x of [.62, 1.38]) s.push(rod([x, .45, 0], [x, 1, 17], 1, 'oak'), rod([x, 1.55, 0], [x, 1, 17], 1, 'oak'));
      s.push(box(1.18, .3, 27, 1.9, .5, 29, 'wood'), box(1.2, .32, 28, 1.88, .48, 28.8, 'water', {noLine: true}), rod([1.85, .4, 0], [1.85, .4, 27], .8, 'wood'));
      return {w: 2, h: 2, solids: s}; },
    /* ------------------------------------------------------------------ kilns */
    // a corn-drying kiln: a round bowl of rough stone open at its top, the grain spread on a cloth over the bars, the stone
    // flue run out to the stoke hole glowing at its end
    ox_dryingkiln: (v, sd) => { const s = []; for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2, x = .55 + Math.cos(a)*.38, y = .5 + Math.sin(a)*.36; s.push(box(x - .1, y - .1, 0, x + .1, y + .1, 9 + 3*hh(sd, k, 1), ST[k % 3])); }
      s.push(cyl(.55, .5, .32, 7, 8, 'wood', {noLine: true}), ell(.55, .5, 8, .28, .26, 1.6, 'ox_flax', {noLine: true}));
      rag(s, .9, .35, 1.75, .65, 0, 5, 41 + v, null, .8); s.push(box(1.62, .4, 0, 1.78, .6, 3.6, 'soot', {noLine: true}), sph(1.72, .5, 1.6, 1, 'fire', {glow: true, noLine: true, noShadow: true}));
      s.push(rod([1.82, .85, 0], [1.9, .9, 4], 1.6, 'bark', {noLine: true}), rod([1.8, .1, 0], [1.95, .2, 2], 1.4, 'bark', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // a tar kiln: a mound of turf over the stacked pine, its spout running tar into a barrel, more barrels and a stack of
    // billets beside, the turf ragged where it meets the ground
    ox_tarkiln: (v, sd) => { const s = []; heap(s, 1, .95, .8, .76, 14, 'turf', 61 + v, 9); s.push(cone(1, .95, .4, .1, 10, 19, 'turf'), cyl(1, .95, .08, 18, 19.6, 'char', {noLine: true}));
      s.push(rod([1, 1.6, 3], [1, 1.86, 2], .7, 'iron'), box(.98, 1.82, 0, 1.02, 1.86, 2, 'ox_tar', {noLine: true}), cyl(1, 1.86, .12, 0, 1.4, 'ox_tar', {noLine: true}));
      for (const [x, y] of [[1.55, 1.8], [1.75, 1.6]]) s.push(cyl(x, y, .13, 0, 7, 'oak'), cyl(x, y, .135, 1.2, 1.8, 'iron', {noLine: true}), cyl(x, y, .12, 6.6, 7, 'ox_tar', {noLine: true}));
      for (let z = 0; z < 3; z++) for (let k = 0; k < 3 - z; k++) s.push(rod([.05, .15 + k*.16 + z*.08, 1.6 + z*2.8], [.55, .15 + k*.16 + z*.08, 1.6 + z*2.8], 1.5, 'bark'));
      return {w: 2, h: 2, solids: s, chim: [[1, .95, 20, 1]]}; },
    // a potash works: barrels of wood ash set on a rack over a trough to leach, the lye boiled down in an iron pot over a
    // fire, the spent ash heaped ragged
    ox_potashpit: (v, sd) => { const s = []; s.push(box(.1, .2, 6, .95, .8, 7, 'wood')); for (const [x, y] of [[.1, .2], [.95, .2], [.1, .8], [.95, .8]]) s.push(box(x - .03, y - .03, 0, x + .03, y + .03, 7, 'wood'));
      for (const x of [.3, .75]) s.push(cyl(x, .5, .16, 7, 15, 'oak'), cyl(x, .5, .17, 8, 8.6, 'iron', {noLine: true}), cyl(x, .5, .15, 14.6, 15, 'ash', {noLine: true}));
      s.push(box(.12, .35, 0, .92, .65, 2.4, 'wood', {cut: [box(.16, .4, 1, .88, .6, 4, 'wood')]}), box(.16, .4, 0, .88, .6, 1.8, 'ox_tanliquor', {noLine: true}));
      for (const a of [0, 2.1, 4.2]) s.push(rod([1.35 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, 0], [1.35, .5, 13], .4, 'wood', {noLine: true}));
      s.push(cyl(1.35, .5, .13, 4, 8, 'iron'), cyl(1.35, .5, .11, 7.6, 8, 'ox_tanliquor', {noLine: true}), rod([1.35, .5, 13], [1.35, .5, 8], .2, 'iron', {noLine: true}), cone(1.35, .5, .12, .02, 0, 3, 'fire', {glow: true, noLine: true, noShadow: true}));
      heap(s, 1.75, .5, .2, .38, 5, 'ash', 71 + v, 5);
      return {w: 2, h: 1, solids: s}; },
    // a charcoal burner's hut: a cone of poles laid over with turf, ragged where it meets the ground, its door hung with
    // sacking; a sack of charcoal and the long rake by it
    ox_charhut: (v, sd) => { const s = [], c = 1; s.push(cone(c, c, .72, .04, 0, 30, 'turf'), cone(c, c, .05, .02, 30, 34, 'wood'));
      for (let k = 0; k < 5; k++){ const a = k/5*Math.PI*2 + .3; s.push(rod([c + Math.cos(a)*.6, c + Math.sin(a)*.6, 6], [c + Math.cos(a)*.08, c + Math.sin(a)*.08, 33], .5, 'wood', {noLine: true})); }
      lumpRing(s, c, c, .72, .72, 14, 3.4, ['turf', 'grass'], sd, 0);
      s.push(box(c - .16, 1.6, 0, c + .16, 1.7, 13, 'burlap'), box(c - .2, 1.62, 13, c + .2, 1.72, 14.4, 'wood'));
      s.push(ell(1.75, 1.6, 3, .12, .1, 3.6, 'sackcloth'), sph(1.75, 1.6, 7, .8, 'char', {noLine: true}), rod([.2, 1.9, 0], [.35, 1.2, 22], .4, 'wood'), rod([.26, 1.93, .4], [.12, 1.86, .4], 1, 'iron', {noLine: true}));
      return {w: 2, h: 2, solids: s}; },
    // an oast: a round brick kiln with its tall cone roof and white cowl, its stowage barn of weatherboard alongside, the
    // stoke hole glowing at the kiln's foot
    ox_oasthouse: (v) => { const s = [], kx = .62, ky = .62;
      s.push(cyl(kx, ky, .52, 0, 26, 'brick'), cyl(kx, ky, .55, 26, 27.4, 'brick'), cone(kx, ky, .55, .1, 27.4, 56, v & 1 ? 'browntile' : 'tile'));
      s.push(box(kx - .1, ky - .1, 55, kx + .1, ky + .12, 63, 'pale'), gable(kx - .12, ky - .12, kx + .12, ky + .14, 62, 66, 'x', 'pale'), obox([kx, ky + .2, 62], [0, 1, 0], [0, 0, 1], [1, 0, 0], .1*K, 2, .2, 'pale', {noLine: true}));
      s.push(box(kx - .12, ky + .5, 0, kx + .12, ky + .54, 4, 'soot', {noLine: true}), sph(kx, ky + .52, 1.6, 1, 'fire', {glow: true, noLine: true, noShadow: true}));
      s.push(box(.55, 1.05, 0, 1.95, 1.95, 22, 'wood'), gable(.5, 1.0, 2.0, 2.0, 22, 33, 'x', v & 1 ? 'browntile' : 'tile'), box(1.1, 1.945, 0, 1.4, 1.955, 14, 'oak'), box(1.5, 1.945, 15, 1.75, 1.955, 19, 'soot', {noLine: true}));
      for (let k = 0; k < 6; k++) s.push(box(.54, 1.04, 2 + k*3.4, 1.96, 1.96, 2.3 + k*3.4, 'oak', {noLine: true}));
      return {w: 2, h: 2, solids: s, chim: [[kx, ky + .2, 63, 1]]}; },
    // a clay pit: a hole dug in the field, its rim of thrown-up earth ragged, the wet clay and a puddle at its bottom, a plank
    // down into it, a barrow of clay and a spade
    ox_claypit: (v, sd) => { const s = [], c = 1; s.push(ell(c, c, 0, .62, .55, .6, 'ox_mud', {noLine: true, noShadow: true}), ell(c - .1, c + .05, .2, .3, .22, .5, 'dwater', {noLine: true, noShadow: true}), ell(c + .25, c - .15, .3, .2, .16, .8, 'clay', {noLine: true}));
      lumpRing(s, c, c, .7, .64, 18, 4, ['earth', 'clay', 'ox_mud', 'turf'], sd, 0);
      s.push(obox([c + .45, c + .4, 2], [.7, .7, 0], [-.7, .7, 0], [0, 0, 1], .4*K, .07*K, .4, 'wood'));
      s.push(box(1.5, 1.6, 3, 1.9, 1.85, 4, 'wood'), box(1.5, 1.6, 4, 1.9, 1.63, 6.4, 'wood'), box(1.5, 1.82, 4, 1.9, 1.85, 6.4, 'wood'), ell(1.7, 1.72, 6, .17, .1, 2, 'clay', {noLine: true}));
      wheelYZ(s, 1.42, 1.72, 3, 3, 'iron', 4, false, .03); s.push(rod([.25, 1.7, 0], [.3, 1.62, 12], .35, 'wood'), obox([.25, 1.72, 1.4], [1, 0, 0], [0, 0, 1], [0, 1, 0], .06*K, 1.6, .3, 'iron'));
      return {w: 2, h: 2, solids: s}; },
    /* ------------------------------------------------------------------ the wash places */
    // a lavoir: a long stone basin fed by a spout, a pent roof of tiles over it on posts, the kneeling boards sloped at its
    // edge, wet washing on the coping, a paddle and a basket
    ox_lavoir: (v, sd) => { const s = []; s.push(box(.25, .5, 0, 2.75, 1.4, 4, 'stone', {cut: [box(.35, .6, 1, 2.65, 1.3, 8, 'stone')]}), box(.35, .6, 0, 2.65, 1.3, 3.2, 'water', {noLine: true, noShadow: true}));
      for (const x of [.12, 1.5, 2.88]) s.push(box(x - .05, .15, 0, x + .05, .25, 28, 'oak'), box(x - .05, 1.65, 0, x + .05, 1.75, 20, 'oak')); s.push(pent(.0, .1, 3, 1.82, 30, 20, 'y', v & 1 ? 'slate' : 'tile'));
      for (let k = 0; k < 4; k++) s.push(obox([.55 + k*.62, 1.55, 3], [1, 0, 0], [0, .6, .8], [0, -.8, .6], .24*K, 2.8, .35, 'wood'));
      s.push(box(.08, .85, 0, .25, 1.05, 10, 'stone'), rod([.2, .95, 8], [.36, .95, 7.6], .5, 'bronze'), box(.34, .93, 4, .38, .97, 7.6, 'water', {noLine: true, noShadow: true}));
      for (let k = 0; k < 5; k++) s.push(ell(.6 + k*.45, 1.36, 4.4, .1, .06, .9, k % 2 ? 'cream' : 'blue', {noLine: true}));
      s.push(cone(2.85, 1.85, .1, .13, 0, 4, 'osier'), ell(2.85, 1.85, 4, .11, .11, 1.3, 'cream', {noLine: true}), obox([1.6, 1.38, 5], [1, 0, 0], [0, 0, 1], [0, 1, 0], .2*K, 1.2, .3, 'wood'));
      return {w: 3, h: 2, solids: s}; },
    // a battling stone at the water's edge: a broad flat stone, wet linen on it and the wooden beetle that beats it, a basket,
    // the bank trodden ragged round it
    ox_beetlestone: (v, sd) => { const s = []; lumpRing(s, .5, .5, .38, .34, 9, 1.4, ['ox_mud', 'turf', 'rstone2'], sd, 0);
      s.push(ell(.5, .5, 0, .32, .24, 4, ST[v % 3]), box(.32, .38, 3.6, .66, .6, 4.4, 'cream', {noLine: true}), rod([.62, .7, 4.4], [.82, .82, 4.6], .5, 'oak', {noLine: true}), obox([.56, .66, 4.4], [.8, .6, 0], [-.6, .8, 0], [0, 0, 1], .1*K, .05*K, .7, 'oak'));
      s.push(cone(.2, .82, .08, .1, 0, 3.4, 'osier'), ell(.2, .82, 3.4, .09, .09, 1, 'blue', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a horse pond: a cobbled ramp leading down into still water, the bank of stones and mud ragged round it, a post with an
    // iron ring and a bucket
    ox_horsewash: (v, sd) => { const s = [], c = 1; s.push(ell(c, .8, 0, .78, .62, .7, 'dwater', {noLine: true, noShadow: true}), ell(c, .78, .2, .58, .44, .6, 'water', {noLine: true, noShadow: true}));
      lumpRing(s, c, .8, .82, .66, 20, 2.4, ['rstone', 'ox_mud', 'turf', 'rstone2'], sd, 0);
      for (let k = 0; k < 6; k++) s.push(box(.7, 1.3 + k*.11, 0, 1.3, 1.41 + k*.11, .6 + k*.25, k % 2 ? 'rstone' : 'stone', {noLine: k > 0}));
      s.push(box(1.62, 1.55, 0, 1.72, 1.65, 11, 'oak'), cyl(1.6, 1.6, .04, 8, 8.6, 'iron', {cut: [cyl(1.6, 1.6, .025, 7, 10, 'iron')]}), cyl(1.82, 1.82, .09, 0, 4, 'oak'));
      return {w: 2, h: 2, solids: s}; },
    // a holy well: a little gabled stone house over the spring, steps down to the water, a cross on its gable, cups on a chain;
    // the thorn tree beside it tied with rags
    ox_holywell: (v, sd) => { const s = []; s.push(box(.2, .3, 0, 1.1, 1.3, 2, 'stone'), box(.3, .3, 2, .4, 1.1, 16, ST[v % 3]), box(.9, .3, 2, 1.0, 1.1, 16, ST[(v + 1) % 3]), box(.3, .3, 2, 1.0, .4, 16, ST[v % 3]));
      s.push(gable(.24, .24, 1.06, 1.2, 16, 25, 'y', v & 1 ? 'slate' : 'stone'), box(.63, 1.18, 23, .67, 1.22, 29, 'stone'), box(.58, 1.18, 26, .72, 1.22, 27.4, 'stone'));
      s.push(box(.4, .4, 0, .9, 1.0, 1.2, 'dwater', {noLine: true, noShadow: true}), box(.45, 1.1, 0, .85, 1.3, 1.2, 'stone'), rod([.88, .9, 10], [.9, .9, 7], .2, 'iron', {noLine: true}), cyl(.9, .9, .03, 6, 7, 'tx_copper' in MAT ? 'tx_copper' : 'bronze', {noLine: true}));
      s.push(rod([1.55, .7, 0], [1.6, .6, 18], 1.2, 'bark'), rod([1.6, .6, 14], [1.35, .5, 24], .8, 'bark'), rod([1.6, .6, 16], [1.85, .7, 26], .8, 'bark'));
      for (let k = 0; k < 6; k++) s.push(ell(1.6 + (hh(sd, k, 1) - .5)*.5, .6 + (hh(sd, k, 2) - .5)*.4, 22 + 6*hh(sd, k, 3), .16, .14, 3, 'hedge', {noLine: k > 0}));
      const RC = ['red', 'blue', 'cream', 'green', 'ochre']; for (let k = 0; k < 8; k++){ const x = 1.38 + .45*hh(sd, k, 4), y = .45 + .35*hh(sd, k, 5), z = 17 + 6*hh(sd, k, 6); s.push(box(x - .015, y - .01, z - 3, x + .015, y + .01, z, RC[k % 5], {noLine: true})); }
      return {w: 2, h: 2, solids: s}; },
    // flax retting: a pond with ragged earth banks, bundles of flax sunk under it weighed down with stones, more stood on the
    // bank to dry
    ox_flaxretting: (v, sd) => { const s = [], c = 1; s.push(ell(c, .85, 0, .72, .55, .7, 'ox_tanliquor', {noLine: true, noShadow: true}));
      lumpRing(s, c, .85, .78, .6, 18, 2.6, ['earth', 'turf', 'ox_mud'], sd, 0);
      for (let k = 0; k < 4; k++){ const x = .55 + k*.3; s.push(rod([x, .6, .7], [x, 1.1, .7], 1.3, 'ox_flax', {noLine: true}), ell(x, .8 + (k % 2)*.12, 1.6, .07, .06, 1.2, ST[k % 3])); }
      for (let k = 0; k < 4; k++){ const x = .3 + k*.42, y = 1.72; s.push(cone(x, y, .09, .02, 0, 11, 'ox_flax'), cyl(x, y, .05, 6, 7, 'rope', {noLine: true})); }
      return {w: 2, h: 2, solids: s}; },
    // a withy soaking trough: a long timber trough of water with bundles of willow rods soaking in it, a basket half made on its
    // board, a bundle leant on the end
    ox_withysoak: (v, sd) => { const s = []; s.push(box(.1, .3, 0, 1.5, .7, 5, 'oak', {cut: [box(.16, .36, 1, 1.44, .64, 7, 'oak')]}), box(.16, .36, 0, 1.44, .64, 4.2, 'water', {noLine: true, noShadow: true}));
      for (let k = 0; k < 5; k++) s.push(rod([.05, .4 + k*.05, 4.4 + (k % 2)*.6], [1.55, .42 + k*.05, 4 + (k % 2)*.4], .55, 'osier', {noLine: k > 0}));
      s.push(box(1.6, .3, 0, 1.95, .7, 4, 'wood'), cone(1.78, .5, .08, .14, 4, 9, 'osier', {cut: [cone(1.78, .5, .06, .12, 5, 10, 'osier')]}));
      for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2; s.push(rod([1.78 + Math.cos(a)*.13, .5 + Math.sin(a)*.13, 9], [1.78 + Math.cos(a)*.16, .5 + Math.sin(a)*.16, 14], .2, 'osier', {noLine: true})); }
      for (let k = 0; k < 6; k++) s.push(rod([.06 + k*.025, .85, 0], [.12 + k*.02, .9, 15], .4, 'osier', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    /* ------------------------------------------------------------------ the waystations and the roads */
    // a drovers' shelter: three walls of rough stone, open to the road, their ends worn ragged, a slate pent roof, a hearth
    // glowing at the back, fodder and a trough outside
    ox_drovershelter: (v, sd) => { const s = []; rag(s, .1, .1, 1.9, .3, 0, 22, 81 + v, null, .92); rag(s, .1, .3, .3, 1.5, 0, 20, 83 + v, null, .75); rag(s, 1.7, .3, 1.9, 1.5, 0, 20, 85 + v, null, .75);
      s.push(pent(.02, .02, 1.98, 1.55, 26, 19, 'y', v & 1 ? 'slate' : 'turf'));
      s.push(box(.75, .3, 0, 1.25, .55, 3, 'rstone'), ell(1, .45, 3, .16, .08, 1, 'ember', {noLine: true, noShadow: true}), sph(1, .45, 4.2, 1, 'fire', {glow: true, noLine: true, noShadow: true}));
      s.push(ell(.5, .7, 2, .16, .14, 2.4, 'hay', {noLine: true}), box(1.3, 1.65, 0, 1.9, 1.9, 4, 'stone', {cut: [box(1.36, 1.7, 1, 1.84, 1.85, 6, 'stone')]}), box(1.36, 1.7, 0, 1.84, 1.85, 3.4, 'water', {noLine: true, noShadow: true}));
      s.push(rod([1.55, .32, 15], [1.55, .38, 13], .2, 'iron', {noLine: true}), cyl(1.55, .4, .04, 10.4, 13, 'lampglass', {glow: true}));
      return {w: 2, h: 2, solids: s}; },
    // a post house's relay rail: a hitching rail on three posts, two fresh horses tied at it, a saddle over the rail and a
    // trough at its end
    ox_relayrail: (v) => { const s = []; for (const x of [.12, 1.5, 2.6]) s.push(box(x - .04, .08, 0, x + .04, .16, 14, 'oak')); s.push(rod([.08, .12, 13], [2.64, .12, 13], .6, 'oak'));
      horse(s, .75, .55, Math.PI/2*3 + Math.PI, v & 1 ? 'bay' : 'chestnut', .9); horse(s, 2.05, .55, Math.PI/2*3 + Math.PI, v & 2 ? 'dapple' : 'black', .9);
      s.push(rod([.75, .3, 19], [.75, .12, 13], .2, 'leather', {noLine: true}), rod([2.05, .3, 19], [2.05, .12, 13], .2, 'leather', {noLine: true}));
      s.push(ell(1.3, .12, 13.6, .12, .08, 2, 'leather'), box(2.75, .2, 0, 2.95, .9, 5, 'wood', {cut: [box(2.79, .25, 1, 2.91, .85, 7, 'wood')]}), box(2.79, .25, 0, 2.91, .85, 4, 'water', {noLine: true, noShadow: true}));
      return {w: 3, h: 1, solids: s}; },
    // a pedlar's bivouac: a lean-to of poles and a tarred sheet, a handcart with its pack roped on, a fire ring of stones with
    // the kettle on its tripod
    ox_pedlarcamp: (v, sd) => { const s = []; s.push(rod([.15, .2, 0], [.15, .2, 16], .6, 'wood'), rod([1.0, .2, 0], [1.0, .2, 16], .6, 'wood'), rod([.1, .2, 16], [1.05, .2, 16], .5, 'wood'), pent(.1, .15, 1.05, 1.1, 16.6, 1, 'y', 'tarcloth'));
      s.push(ell(.55, .55, 1, .26, .2, 1.6, 'sackcloth', {noLine: true}));
      wheelYZ(s, 1.28, .45, 4, 4, 'wood', 6, false, .04); wheelYZ(s, 1.82, .45, 4, 4, 'wood', 6, false, .04); s.push(box(1.3, .2, 4, 1.8, .7, 5, 'wood'), box(1.32, .22, 5, 1.78, .66, 11, 'canvas'), rod([1.3, .4, 10], [1.8, .4, 10], .3, 'rope', {noLine: true}), rod([1.55, .7, 4.6], [1.55, 1.0, 0], .5, 'wood'));
      lumpRing(s, 1.05, 1.45, .26, .24, 9, 2.2, ['rstone', 'rstone2', 'rstone3'], sd, 0);
      s.push(ell(1.05, 1.45, .4, .16, .14, .8, 'ember', {noLine: true, noShadow: true}), cone(1.05, 1.45, .1, .01, .8, 5, 'fire', {glow: true, noLine: true, noShadow: true}));
      for (const a of [0, 2.1, 4.2]) s.push(rod([1.05 + Math.cos(a)*.24, 1.45 + Math.sin(a)*.24, 0], [1.05, 1.45, 13], .35, 'wood', {noLine: true}));
      s.push(rod([1.05, 1.45, 13], [1.05, 1.45, 9.4], .15, 'iron', {noLine: true}), cyl(1.05, 1.45, .08, 6.4, 9.4, 'soot'));
      return {w: 2, h: 2, solids: s}; },
    // a beacon on the hill: a ragged platform of piled stone, four tall timber legs braced together, the iron fire basket on
    // the top stacked with tar barrels and faggots ready to light, a ladder up one leg
    ox_beacon: (v, sd) => { const s = [], c = 1; for (let k = 0; k < 16; k++){ const a = k/16*Math.PI*2, r = .72 + .1*hh(sd, k, 1); s.push(box(c + Math.cos(a)*r - .14, c + Math.sin(a)*r - .14, 0, c + Math.cos(a)*r + .14, c + Math.sin(a)*r + .14, 3 + 2.4*hh(sd, k, 2), ST[k % 3])); }
      s.push(cyl(c, c, .66, 0, 3.6, 'turf', {noLine: true}));
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.push(rod([c + dx*.5, c + dy*.5, 3.6], [c + dx*.14, c + dy*.14, 40], 1, 'oak'));
      s.push(rod([c - .4, c - .4, 14], [c + .4, c - .4, 14], .5, 'oak', {noLine: true}), rod([c - .4, c + .4, 14], [c + .4, c + .4, 14], .5, 'oak', {noLine: true}), rod([c - .26, c - .26, 28], [c + .26, c + .26, 28], .5, 'oak', {noLine: true}));
      s.push(cone(c, c, .14, .26, 40, 47, 'iron', {cut: [cone(c, c, .11, .23, 41, 49, 'iron')]}), cyl(c, c, .2, 41, 46, 'ox_tar'), cyl(c, c, .21, 43, 43.6, 'iron', {noLine: true}));
      for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; s.push(rod([c + Math.cos(a)*.16, c + Math.sin(a)*.16, 45], [c + Math.cos(a)*.28, c + Math.sin(a)*.28, 50], .5, 'bark', {noLine: true})); }
      for (let k = 0; k < 10; k++) s.push(rod([c + .5 - k*.036, c + .55, 3.6 + k*3.6], [c + .62 - k*.036, c + .55, 3.6 + k*3.6], .3, 'wood', {noLine: true}));
      heap(s, 1.7, .3, .22, .2, 4, 'bark', 91 + v, 5);
      return {w: 2, h: 2, solids: s}; },
    /* ------------------------------------------------------------------ the fields' edges */
    // a field gate: two rough stone gateposts, a five-barred gate hung between them with its brace, stones tumbled at their feet
    ox_fieldgate: (v, sd) => { const s = []; for (const x of [.14, 1.86]) s.push(box(x - .1, .38, 0, x + .1, .62, 16, ST[(v + (x > 1 ? 1 : 0)) % 3]), ell(x, .5, 16, .1, .12, 1.4, ST[(v + 2) % 3]));
      s.push(box(.27, .47, 0, .33, .53, 15, 'oak'), box(1.67, .47, 0, 1.73, .53, 14, 'oak'));
      for (let k = 0; k < 5; k++) s.push(box(.3, .48, 2.4 + k*2.6, 1.7, .52, 3.4 + k*2.6, 'newwood'));
      s.push(rod([.32, .5, 3], [1.68, .5, 13], .45, 'newwood'), rod([.3, .5, 9], [.24, .5, 9], .3, 'iron', {noLine: true}), rod([.3, .5, 4], [.24, .5, 4], .3, 'iron', {noLine: true}));
      lumpRing(s, .14, .5, .2, .2, 4, 1.6, ST, sd, 0); lumpRing(s, 1.86, .5, .2, .2, 4, 1.6, ST, sd, 10);
      return {w: 2, h: 1, solids: s}; },
    // a hedge being laid: the stems cut half through and bent over along the line, stakes driven between, hazel binders
    // twisted along the top, fresh shoots at the stubs, the brash heaped ragged beside
    ox_laidhedge: (v, sd) => { const s = []; for (let k = 0; k < 14; k++){ const x = .1 + k*.2; s.push(rod([x, .45, .6], [x + .5, .5, 9 + 2*hh(sd, k, 1)], .8, 'bark', {noLine: k % 2 > 0}), ell(x + .35, .48 + (hh(sd, k, 2) - .5)*.12, 7 + 3*hh(sd, k, 3), .14, .1, 2.6, 'hedge', {noLine: true})); }
      for (let k = 0; k < 8; k++) s.push(rod([.2 + k*.36, .5, 0], [.2 + k*.36, .5, 13], .5, 'wood', {noLine: true}));
      for (let k = 0; k < 12; k++){ const x = .15 + k*.24; s.push(rod([x, .46, 12.6], [x + .24, .54, 12.6 + (k % 2 ? -.6 : .6)], .35, 'osier', {noLine: true})); }
      for (let k = 0; k < 6; k++) s.push(ell(.3 + .45*k + .1*hh(sd, k, 4), .85, 0, .16, .1, 2 + 2*hh(sd, k, 5), k % 2 ? 'hedge' : 'bark', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
    // a plank bridge over a field ditch: two planks and a hand rail across the ditch, its banks ragged turf and mud, water in
    // its bottom
    ox_ditchbridge: (v, sd) => { const s = []; s.push(box(.7, 0, 0, 1.3, 1, .5, 'dwater', {noLine: true, noShadow: true}));
      for (const x of [.65, 1.35]){ for (let k = 0; k < 6; k++) s.push(ell(x + (x < 1 ? -.06 : .06)*hh(sd, k, 1), .08 + k*.17, .3, .1, .1, 1.2 + 1.2*hh(sd, k + (x > 1 ? 9 : 0), 2), k % 2 ? 'turf' : 'ox_mud', {noLine: true})); }
      s.push(box(.3, .36, 2, 1.7, .48, 3, 'wood'), box(.3, .5, 2, 1.7, .62, 3, 'wood'));
      for (const x of [.4, 1.6]) s.push(box(x - .03, .3, 0, x + .03, .36, 10, 'wood')); s.push(rod([.36, .33, 9.6], [1.64, .33, 9.6], .4, 'wood'));
      return {w: 2, h: 1, solids: s}; },
    // nettles and docks in a field's corner: clumps of narrow nettle spires, broad dock leaves and a few dock stems gone to seed
    ox_nettlebed: (v, sd) => { const s = []; for (let k = 0; k < 12; k++){ const x = .15 + .7*hh(sd, k, 1), y = .15 + .7*hh(sd, k, 2); s.push(cone(x, y, .07, .01, 0, 5 + 4*hh(sd, k, 3), 'ox_nettle', {noLine: k > 0})); }
      for (let k = 0; k < 4; k++){ const x = .2 + .6*hh(sd, k, 4), y = .2 + .6*hh(sd, k, 5); s.push(ell(x, y, 1, .14, .08, 1.2, 'leaf', {noLine: true}), rod([x, y, 1], [x + .02, y, 9 + 2*hh(sd, k, 6)], .3, 'russet', {noLine: true})); }
      return {w: 1, h: 1, solids: s}; },
    // a hazel coppice: three old stools cut low, a forest of straight poles grown up from each, leaves at their tops; cut poles
    // bundled and leant on a tripod, a billhook in a stump
    ox_coppice: (v, sd) => { const s = []; for (const [cx, cy, j] of [[.5, .5, 0], [1.4, .6, 1], [.9, 1.4, 2]]){ s.push(ell(cx, cy, 0, .2, .18, 2.4, 'bark'));
        for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + j, r = .1, tx = cx + Math.cos(a)*(r + .1*hh(sd, j*9 + k, 1)), ty = cy + Math.sin(a)*(r + .1*hh(sd, j*9 + k, 2)); s.push(rod([cx + Math.cos(a)*r, cy + Math.sin(a)*r, 1.6], [tx, ty, 22 + 8*hh(sd, j*9 + k, 3)], .4, 'bark', {noLine: true})); }
        for (let k = 0; k < 4; k++) s.push(ell(cx + (hh(sd, j*9 + k, 4) - .5)*.4, cy + (hh(sd, j*9 + k, 5) - .5)*.4, 24 + 6*hh(sd, j*9 + k, 6), .16, .14, 3.4, 'hedge', {noLine: k > 0})); }
      for (let k = 0; k < 8; k++) s.push(rod([1.55 + k*.03, 1.3 + (k % 2)*.06, 0], [1.72, 1.5, 18], .4, 'wood', {noLine: true}));
      s.push(cyl(1.75, 1.8, .1, 0, 3, 'bark'), rod([1.75, 1.8, 3], [1.82, 1.76, 6], .3, 'oak', {noLine: true}));
      return {w: 2, h: 2, solids: s}; },
    // molehills in the grass: ragged heaps of fresh earth thrown up across the field's edge, a molecatcher's trap stick
    ox_molehills: (v, sd) => { const s = []; for (let k = 0; k < 6; k++){ const x = .15 + 1.7*hh(sd, k, 1), y = .15 + .7*hh(sd, k, 2); s.push(ell(x, y, 0, .1, .09, 1.6 + 1.4*hh(sd, k, 3), 'earth', {noLine: true}));
        for (let j = 0; j < 3; j++) s.push(ell(x + (hh(sd, k*5 + j, 4) - .5)*.14, y + (hh(sd, k*5 + j, 5) - .5)*.12, 0, .05, .04, .8 + hh(sd, k*5 + j, 6), 'ox_mud', {noLine: true})); }
      s.push(rod([1.2, .5, 0], [1.22, .52, 6], .25, 'wood', {noLine: true}), rod([1.22, .52, 6], [1.4, .5, 4], .15, 'osier', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // a warren: a long low pillow mound of turf thrown up for the rabbits, burrows in its sides, sand scraped out at their
    // mouths, rabbits sat up on it
    ox_rabbitwarren: (v, sd) => { const s = []; s.push(ell(1.5, 1, 0, 1.3, .62, 7, 'turf', {cut: [box(-1, -1, -40, 4, 3, 0, 'turf')]}));
      for (let k = 0; k < 8; k++) s.push(ell(.3 + .34*k, .45 + (k % 2)*1.1, 0, .16, .12, 1.6 + 1.6*hh(sd, k, 1), 'turf', {noLine: true}));
      for (let k = 0; k < 6; k++){ const x = .5 + .4*k, y = k % 2 ? 1.52 : .48; s.push(ell(x, y, 2.4, .06, .04, 1.4, 'soot', {noLine: true}), ell(x, y + (k % 2 ? .12 : -.12), 0, .1, .08, .7, 'tx_sand' in MAT ? 'tx_sand' : 'earth', {noLine: true})); }
      for (const [x0, y, z] of [[1.1, .9, 6.6], [2.0, 1.1, 6], [.6, 1.5, 0]]){ const p = E(), x = x0 + .05*(p.tail || 0), k = p.k || 0, up = p.ear ? 1 : 0;      // (each rabbit nibbling, sitting up, hopping a step on its own)
        s.push(ell(x, y, z + 1.6 + up*.6, .05, .04, 1.6 + up*.6, 'chestnut', {noLine: true}), sph(x + .02*(p.look || 0), y + .03 + .02*k, z + 3.6 - 1.4*k + up*1.2, .8, 'chestnut', {noLine: true}), rod([x - .01, y + .03, z + 4 - 1.4*k + up*1.2], [x - .02 - (p.look ? .02 : 0), y + .04, z + 5.6 - 1.4*k + up*1.2], .2, 'chestnut', {noLine: true})); }
      return {w: 3, h: 2, solids: s}; },
    // a field's resting place at harvest: a stump with bread and cheese on a cloth, the stone jar, two scythes stood by and a
    // straw hat on the stump
    ox_reapersrest: (v, sd) => { const s = []; s.push(cyl(.4, .45, .14, 0, 5, 'bark'), cyl(.4, .45, .13, 5, 5.3, 'newwood', {noLine: true}), box(.24, .62, 0, .68, .9, .4, 'cream', {noLine: true}));
      s.push(ell(.36, .74, .4, .08, .05, 1, 'bread', {noLine: true}), box(.5, .7, .4, .6, .8, 1.4, 'tx_cheese' in MAT ? 'tx_cheese' : 'cream', {noLine: true}), cyl(.7, .4, .06, 0, 3.6, 'clay'), cyl(.7, .4, .03, 3.6, 4.4, 'clay', {noLine: true}));
      s.push(cyl(.4, .45, .12, 5.3, 5.6, 'straw'), cyl(.4, .45, .06, 5.6, 7, 'straw', {noLine: true}));
      for (const [x, y] of [[.82, .2], [.9, .32]]) s.push(rod([x, y, 0], [x - .04, y + .02, 24], .4, 'wood'), rod([x - .04, y + .02, 16], [x + .04, y + .02, 16], .25, 'wood', {noLine: true}), obox([x - .02, y + .2, 23], [0, .96, -.28], [1, 0, 0], [0, .28, .96], .2*K, .04*K, .2, 'steel', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // a cob wall: a stone plinth, the earth wall above it weathered uneven, a thatched coping,
    // moss in its cracks
    ox_cobwall: (v, sd) => { const s = []; rag(s, .05, .3, 2.95, .7, 0, 4, 101 + v, null, .9);
      s.push(box(.1, .34, 4, 2.9, .66, 15, 'ox_cob'));
      for (let k = 0; k < 9; k++) s.push(ell(.25 + k*.32, k % 2 ? .34 : .66, 6 + 6*hh(sd, k, 1), .14, .04, 1.6 + 1.4*hh(sd, k, 2), k % 3 ? 'ox_cob' : 'moss', {noLine: true}));
      s.push(gable(.02, .24, 2.98, .76, 15, 20, 'x', 'thatch'));
      for (let k = 0; k < 14; k++) s.push(box(.02 + k*.21, .22, 13.6 + hh(sd, k, 3)*.8, .24 + k*.21, .24, 15.6, 'thatch', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
    /* ------------------------------------------------------------------ the farms' beasts and their yards */
    // a cattle byre: an open-fronted shed, its back wall of rubble stone, timber posts at its front, a pent roof, the manger
    // along the back and two cows at it, straw on the floor
    ox_cowbyre: (v, sd) => { const s = []; rag(s, .05, .05, 2.95, .25, 0, 22, 111 + v, null, .95); for (const x of [.1, 1.5, 2.9]) s.push(box(x - .05, 1.75, 0, x + .05, 1.85, 18, 'oak'));
      rag(s, .05, .25, .2, 1.8, 0, 19, 113 + v, null, .9); rag(s, 2.8, .25, 2.95, 1.8, 0, 19, 115 + v, null, .9);
      s.push(pent(-.04, .0, 3.04, 1.95, 25, 18, 'y', v & 1 ? 'thatch' : 'tile'), box(.25, .25, 0, 2.75, .5, 7, 'wood', {cut: [box(.3, .28, 4, 2.7, .47, 9, 'wood')]}), ell(1.5, .38, 6, 1.1, .08, 1.4, 'hay', {noLine: true}));
      for (let k = 0; k < 6; k++) s.push(ell(.4 + k*.45, 1.2 + (k % 2)*.3, 0, .25, .2, .6, 'straw', {noLine: true}));
      cow(s, .9, 1.05, -Math.PI/2, v & 2 ? 'ox_cowred' : 'ox_cow', 1, true); cow(s, 2.1, 1.1, -Math.PI/2, v & 2 ? 'ox_cow' : 'black', 1, true);
      return {w: 3, h: 2, solids: s}; },
    // milking in the yard: a cow tied to a post, the three-legged milking seat and the pail under her, churns on their stand,
    // the yoke for carrying the pails
    ox_milkingyard: (v, sd) => { const s = []; s.push(box(.08, .4, 0, .16, .48, 12, 'oak'), rod([.16, .44, 10], [.3, .5, 14], .2, 'rope', {noLine: true}));
      cow(s, .75, .5, Math.PI, v & 1 ? 'ox_cowred' : 'ox_cow', .95, true);
      s.push(cyl(.8, .86, .07, 3.2, 3.8, 'oak'), rod([.76, .84, 0], [.78, .85, 3.2], .3, 'oak', {noLine: true}), rod([.84, .84, 0], [.82, .85, 3.2], .3, 'oak', {noLine: true}), rod([.8, .9, 0], [.8, .88, 3.2], .3, 'oak', {noLine: true}));
      s.push(cyl(.8, .66, .07, 0, 3.6, 'oak'), cyl(.8, .66, .06, 3.2, 3.5, 'pale', {noLine: true}));
      s.push(box(1.4, .2, 3, 1.95, .8, 4, 'wood')); for (const [x, y] of [[1.42, .22], [1.93, .22], [1.42, .78], [1.93, .78]]) s.push(box(x - .02, y - .02, 0, x + .02, y + .02, 3, 'wood', {noLine: true}));
      for (const [x, y] of [[1.55, .35], [1.8, .35], [1.67, .65]]) s.push(cyl(x, y, .1, 4, 10, 'steel'), cyl(x, y, .06, 10, 11.4, 'steel'), cyl(x, y, .07, 11.4, 12.2, 'steel', {noLine: true}));
      s.push(obox([1.7, .9, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1], .26*K, .03*K, .5, 'oak'));
      return {w: 2, h: 1, solids: s}; },
    // a bull pen: stout posts and three heavy rails, a gate of the same, the bull inside with the ring in his nose, a trough
    ox_bullpen: (v, sd) => { const s = [], P2 = [[.1, .1], [1, .1], [1.9, .1], [1.9, 1], [1.9, 1.9], [1, 1.9], [.1, 1.9], [.1, 1]];
      for (const [x, y] of P2) s.push(box(x - .05, y - .05, 0, x + .05, y + .05, 15, 'oak'));
      for (let k = 0; k < 8; k++){ const [x0, y0] = P2[k], [x1, y1] = P2[(k + 1) % 8]; for (const z of [4, 8.6, 13]) s.push(rod([x0, y0, z], [x1, y1, z], .9, k === 4 ? 'newwood' : 'oak')); }
      for (let k = 0; k < 10; k++) s.push(ell(.3 + .14*k, .4 + 1.2*hh(sd, k, 1), 0, .14, .1, .4, 'ox_mud', {noLine: true, noShadow: true}));
      cow(s, 1.0, 1.05, .3, v & 1 ? 'black' : 'ox_cowred', 1.15, true); s.push(cyl(1.32, 1.15, .03, 9, 9.6, 'brass', {noLine: true}));
      s.push(box(.25, 1.55, 0, .85, 1.78, 4, 'wood', {cut: [box(.3, 1.6, 1, .8, 1.73, 6, 'wood')]}), box(.3, 1.6, 0, .8, 1.73, 3.4, 'water', {noLine: true, noShadow: true}));
      return {w: 2, h: 2, solids: s}; },
    // a hen ark: an A-shaped coop on skids, one half boarded with its pop hole, the other slatted for the run, carrying
    // handles at its ends, hens pecking round it
    ox_poultryark: (v, sd) => { const s = []; s.push(rod([.1, .25, .6], [1.9, .25, .6], .8, 'wood'), rod([.1, .75, .6], [1.9, .75, .6], .8, 'wood'));
      s.push(gable(.15, .2, .95, .8, 1, 13, 'x', v & 1 ? 'shingle' : 'newwood'), box(.5, .79, 1.2, .64, .8, 4, 'soot', {noLine: true}));
      for (let k = 0; k < 8; k++){ const x = 1.0 + k*.11; s.push(rod([x, .22, 1], [x, .5, 13], .3, 'wood', {noLine: true}), rod([x, .78, 1], [x, .5, 13], .3, 'wood', {noLine: true})); }
      s.push(rod([.95, .5, 13], [1.85, .5, 13], .5, 'wood'), rod([1.85, .22, 1], [1.85, .5, 13], .5, 'wood'), rod([1.85, .78, 1], [1.85, .5, 13], .5, 'wood'));
      for (const x of [.05, 1.95]) s.push(rod([x, .3, 6], [x, .7, 6], .4, 'wood', {noLine: true}));
      for (const [x0, y, m] of [[1.3, .5, 'pale'], [1.6, .45, 'chestnut'], [.4, .92, 'chestnut']]){ const p = E(), x = x0 + .04*(p.look || 0), k = p.k || 0;      // (each hen pecking and scratching on her own)
        s.push(ell(x, y, 2.4, .07, .05, 1.8, m, {noLine: true}), sph(x + .07 + .02*k, y, 3.8 - 1.6*k, .8, m, {noLine: true}), rod([x - .02, y, 2.2], [x - .02, y, p.stamp ? .6 : 0], .15, 'ochre', {noLine: true})); }
      return {w: 2, h: 1, solids: s}; },
    // a field hay rack: a V of slatted sides on four legs filled with hay heaped ragged over its top, a trough under it and a
    // ewe pulling at it
    ox_fodderrack: (v, sd) => { const s = []; for (const x of [.15, 1.85]) s.push(rod([x, .2, 0], [x, .5, 4], .6, 'wood'), rod([x, .8, 0], [x, .5, 4], .6, 'wood'), rod([x, .5, 4], [x, .2, 13], .6, 'wood'), rod([x, .5, 4], [x, .8, 13], .6, 'wood'));
      for (let k = 0; k < 11; k++){ const x = .2 + k*.16; s.push(rod([x, .5, 4], [x, .22, 13], .3, 'wood', {noLine: true}), rod([x, .5, 4], [x, .78, 13], .3, 'wood', {noLine: true})); }
      s.push(rod([.12, .22, 13], [1.88, .22, 13], .5, 'wood'), rod([.12, .78, 13], [1.88, .78, 13], .5, 'wood'));
      for (let k = 0; k < 7; k++) s.push(ell(.3 + k*.23, .5 + (hh(sd, k, 1) - .5)*.1, 11, .16, .2, 3 + 2*hh(sd, k, 2), v & 1 ? 'straw' : 'hay', {noLine: k > 0}));
      s.push(box(.4, .38, 0, 1.6, .62, 2.2, 'wood', {cut: [box(.44, .42, 1, 1.56, .58, 4, 'wood')]}));
      sheep(s, 1.0, .95, -Math.PI/2, false);
      return {w: 2, h: 1, solids: s}; },
    // shearing: a floor of boards under the shade, a ewe held for the shears, fleeces rolled and tied, the wool sack hung open
    // on its frame for the fleeces, a hurdle pen with two more waiting
    ox_shearingboard: (v, sd) => { const s = []; s.push(box(.1, .1, 0, 1.2, 1.2, 1, 'newwood')); sheep(s, .6, .65, .4, false);
      for (let k = 0; k < 3; k++) s.push(ell(.3 + k*.25, .25, 2.2, .1, .08, 1.4, 'ox_wool', {noLine: true}));
      s.push(rod([.25, .95, 1], [.4, .95, 1.2], .2, 'steel', {noLine: true}));
      for (const [x, y] of [[1.4, .15], [1.9, .15], [1.65, .6]]) s.push(rod([x, y, 0], [1.65, .3, 26], .6, 'wood'));
      s.push(cyl(1.65, .3, .16, 6, 22, 'burlap'), cyl(1.65, .3, .18, 21.4, 22.4, 'rope', {noLine: true}), ell(1.65, .3, 22, .14, .14, 1.6, 'ox_wool', {noLine: true}));
      hurdle(s, 1.25, 1.1, 1.95, 1.1, 9); hurdle(s, 1.25, 1.9, 1.95, 1.9, 9); hurdle(s, 1.95, 1.1, 1.95, 1.9, 9);
      sheep(s, 1.5, 1.45, 0, false); sheep(s, 1.62, 1.7, 3, true);
      return {w: 2, h: 2, solids: s}; },
    // weighing the wool: a tripod of poles with a steelyard hung from it, a wool sack on its hook, the weight on the beam,
    // two more sacks sat by
    ox_woolweigh: (v) => { const s = []; for (const a of [0, 2.1, 4.2]) s.push(rod([.5 + Math.cos(a)*.42, .5 + Math.sin(a)*.42, 0], [.5, .5, 32], .6, 'wood'));
      s.push(rod([.5, .5, 32], [.5, .5, 28], .25, 'iron'), rod([.38, .5, 28], [.72, .5, 28.6], .5, 'iron'), sph(.68, .5, 26.4, 1, 'iron', {noLine: true}), rod([.42, .5, 28], [.42, .5, 25], .2, 'iron', {noLine: true}));
      s.push(cyl(.42, .5, .14, 12, 25, 'burlap'), cyl(.42, .5, .15, 24, 25, 'rope', {noLine: true}));
      s.push(ell(.2, .82, 3.6, .12, .12, 3.6, 'burlap'), ell(.8, .82, 3.2, .12, .11, 3.2, 'sackcloth'));
      return {w: 1, h: 1, solids: s}; },
    /* ------------------------------------------------------------------ the gardens */
    // a herb spiral: a spiral of dry stone rising to its middle, each turn planted with its herbs, a little pool at its foot
    ox_herbspiral: (v, sd) => { const s = [], c = 1; for (let k = 0; k < 30; k++){ const t = k/30, a = t*Math.PI*3.6, r = .78 - .6*t, x = c + Math.cos(a)*r, y = c + Math.sin(a)*r*.95, z = 1.4 + 11*t*(.9 + .2*hh(sd, k, 1));
        s.push(box(x - .08, y - .08, 0, x + .08, y + .08, z, ST[k % 3])); if (k % 2) s.push(ell(x - Math.cos(a)*.1, y - Math.sin(a)*.1, z, .1, .09, 1.4 + hh(sd, k, 2), k % 6 === 1 ? 'flowers' : k % 3 ? 'leaf' : 'ox_nettle', {noLine: true})); }
      s.push(ell(c, c, 12, .12, .12, 2, 'leaf', {noLine: true}), ell(1.62, 1.62, 0, .22, .18, .5, 'water', {noLine: true, noShadow: true})); lumpRing(s, 1.62, 1.62, .24, .2, 7, 1.2, ST, sd, 40);
      return {w: 2, h: 2, solids: s}; },
    // a fruit cage: a frame of posts with netting over the top and round the sides, currant and gooseberry bushes in it hung
    // with fruit, a door at its front
    ox_fruitcage: (v, sd) => { const s = []; for (const [x, y] of [[.1, .1], [1, .1], [1.9, .1], [.1, 1.9], [1, 1.9], [1.9, 1.9], [.1, 1], [1.9, 1]]) s.push(box(x - .03, y - .03, 0, x + .03, y + .03, 24, 'wood'));
      for (let k = 0; k <= 8; k++){ const t = .1 + k*.225; s.push(rod([t, .1, 24], [t, 1.9, 24], .12, 'rope', {noLine: true}), rod([.1, t, 24], [1.9, t, 24], .12, 'rope', {noLine: true}));
        for (const y of [.1, 1.9]) s.push(rod([t, y, 0], [t, y, 24], .1, 'rope', {noLine: true})); for (const x of [.1, 1.9]) s.push(rod([x, t, 0], [x, t, 24], .1, 'rope', {noLine: true})); }
      for (let k = 0; k < 4; k++) s.push(rod([.1, .1 + k*.6, 24], [1.9, .1 + k*.6, 24], .3, 'wood', {noLine: true}));
      for (const [x, y, m] of [[.5, .5, 'red'], [1.4, .5, 'crimson'], [.5, 1.4, 'black'], [1.4, 1.4, 'green']]){ s.push(ell(x, y, 5, .28, .26, 6, 'hedge'));
        for (let k = 0; k < 6; k++) s.push(sph(x + (hh(sd, k, 1) - .5)*.4, y + (hh(sd, k, 2) - .5)*.4, 4 + 5*hh(sd, k, 3), .5, m, {noLine: true})); }
      s.push(box(.75, 1.88, 0, 1.25, 1.92, 18, 'wood', {cut: [box(.8, 1.8, 2, 1.2, 2, 16, 'wood')]}));
      return {w: 2, h: 2, solids: s}; },
    // rhubarb under forcing jars: tall clay jars with their lids over the crowns, one lifted off to show the pink stalks, big
    // leaves of the rest, straw muck heaped ragged round them
    ox_rhubarbforcers: (v, sd) => { const s = []; for (let k = 0; k < 7; k++) s.push(ell(.15 + k*.28, .5 + (hh(sd, k, 1) - .5)*.3, 0, .2, .16, 1.2 + hh(sd, k, 2), k % 2 ? 'straw' : 'ox_mud', {noLine: true}));
      for (const x of [.35, .95]) s.push(cyl(x, .5, .14, 0, 9, 'clay'), cyl(x, .5, .12, 9, 10, 'clay'), cyl(x, .5, .1, 10, 10.8, 'clay'), sph(x, .5, 11.4, .7, 'clay', {noLine: true}));
      s.push(cyl(1.62, .72, .1, 0, 1.2, 'clay'), sph(1.62, .72, 1.6, .6, 'clay', {noLine: true}));
      for (let k = 0; k < 5; k++){ const a = k/5*Math.PI*2; s.push(rod([1.45, .45, 0], [1.45 + Math.cos(a)*.1, .45 + Math.sin(a)*.1, 8], .5, 'ox_rhubarb', {noLine: true})); }
      for (let k = 0; k < 4; k++){ const a = k/4*Math.PI*2 + .4; s.push(ell(1.45 + Math.cos(a)*.18, .45 + Math.sin(a)*.18, 8.4, .2, .16, 1.6, 'leaf', {noLine: true})); }
      return {w: 2, h: 1, solids: s}; },
    // compost bays: three bays of slatted boards, each heaped ragged with its year's muck (fresh green, brown, black), a fork
    // stuck in, a barrow by
    ox_compostbays: (v, sd) => { const s = [], M = ['hay', 'earth', 'ox_mud'];
      for (const x of [.08, 1.0, 1.92, 2.84]) s.push(box(x - .03, .1, 0, x + .03, .9, 10, 'wood'));
      for (let z = 0; z < 4; z++) s.push(box(.08, .1, z*2.6, 2.84, .16, z*2.6 + 2, 'wood', {noLine: true}));
      for (let k = 0; k < 3; k++) heap(s, .55 + k*.92, .5, .4, .32, 9 - k*1.5, M[k], 121 + v + k, 6);
      s.push(rod([1.5, .6, 4], [1.58, .7, 18], .3, 'wood', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
    // a bee bole wall: a stone garden wall with its row of niches, a straw skep in each on its slab, its top ragged where the
    // coping stones are gone
    ox_beebolewall: (v, sd) => { const s = []; s.push(box(.05, .2, 0, 2.95, .62, 6, ST[v % 3]));
      for (let k = 0; k < 5; k++){ const x = .05 + k*.6; s.push(box(x, .2, 6, x + .16, .62, 14, ST[(v + k) % 3]), box(x + .16, .45, 6, x + .6, .62, 14, ST[(v + k + 1) % 3]), box(x + .14, .18, 6, x + .62, .32, 6.6, 'stone'));
        if (k < 4 || x + .45 < 2.95){ const bx = x + .38; s.push(cone(bx, .34, .16, .03, 6.6, 12.6, 'straw'), cyl(bx, .34, .14, 8.4, 9, 'rope', {noLine: true}), box(bx - .03, .19, 6.6, bx + .03, .2, 7.6, 'soot', {noLine: true})); } }
      s.push(box(2.9, .2, 6, 2.95, .62, 14, ST[v % 3]));
      rag(s, .05, .2, 2.95, .62, 14, 20, 131 + v, null, .45);
      return {w: 3, h: 1, solids: s}; },
    // a pumpkin patch at the field's edge: the vines sprawled in ragged mats of leaf, pumpkins of every size among them, a
    // basket of the picked
    ox_pumpkinpatch: (v, sd) => { const s = []; for (let k = 0; k < 14; k++) s.push(ell(.2 + 1.6*hh(sd, k, 1), .2 + 1.6*hh(sd, k, 2), 0, .2 + .1*hh(sd, k, 3), .16 + .08*hh(sd, k, 4), 1.6 + 1.2*hh(sd, k, 5), 'leaf', {noLine: k > 0}));
      for (let k = 0; k < 9; k++){ const r = .9 + 1.6*hh(sd, k, 6); s.push(ell(.25 + 1.5*hh(sd, k, 7), .25 + 1.5*hh(sd, k, 8), r*.8, r/K*1.15, r/K*1.1, r*.8, k % 4 ? 'pumpkin' : 'ochre')); }
      s.push(cone(1.8, 1.8, .12, .15, 0, 4, 'osier'), sph(1.78, 1.8, 4.6, 1.2, 'pumpkin', {noLine: true}));
      return {w: 2, h: 2, solids: s}; },
    // hop pickers' bins: cloth troughs slung on crossed poles, heaped with green hops, cut bines laid across them, the bushel
    // basket for measuring
    ox_hopbins: (v, sd) => { const s = []; for (const x of [.15, .95, 1.05, 1.85]) s.push(rod([x, .25, 0], [x, .75, 9], .5, 'wood'), rod([x, .75, 0], [x, .25, 9], .5, 'wood'));
      for (const [x0, x1] of [[.12, .98], [1.02, 1.88]]){ s.push(rod([x0, .3, 8], [x1, .3, 8], .4, 'wood'), rod([x0, .7, 8], [x1, .7, 8], .4, 'wood'), obox([(x0 + x1)/2, .5, 6], [1, 0, 0], [0, 1, 0], [0, 0, 1], (x1 - x0)/2*K, .2*K, 2, 'canvas'));
        for (let k = 0; k < 5; k++) s.push(ell(x0 + .12 + k*.16, .5, 8.4, .1, .14, 1.8, 'ox_hop', {noLine: true})); }
      for (let k = 0; k < 3; k++) s.push(rod([.2 + k*.5, .2, 10], [.9 + k*.5, .8, 10.4], .4, 'ox_vine', {noLine: true}));
      s.push(cone(1.6, .9, .09, .11, 0, 4, 'osier'), ell(1.6, .9, 4, .1, .1, 1.2, 'ox_hop', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // a hop garden: rows of tall poles leant together in pairs, the bines climbed to their tops and hung with pale hops
    ox_hopgarden: (v, sd) => { const s = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++){ const x = .5 + k*1.0, y = .35 + r*.65, tz = 40 + 4*hh(sd, r*3 + k, 1);
        for (const d of [-.15, .15]){ s.push(rod([x + d, y, 0], [x, y, tz], .5, 'wood', {noLine: true}));
          for (let j = 0; j < 5; j++){ const t = (j + .5)/5; s.push(ell(x + d*(1 - t), y, tz*t, .07, .07, 3.2, j % 2 ? 'ox_vine' : 'ox_hop', {noLine: true})); } }
        s.push(ell(x, y, tz - 1, .16, .12, 3, 'ox_vine', {noLine: true})); s.push(ell(x, y, 0, .2, .12, .7, 'earth', {noLine: true, noShadow: true})); }
      return {w: 3, h: 2, solids: s}; },
    // vine rows: gnarled vines trained along wires between stakes, leafy, hung with dark grapes, a basket of the picked at a
    // row's end
    ox_vineyardrows: (v, sd) => { const s = []; for (let r = 0; r < 3; r++){ const y = .35 + r*.65;
        for (const x of [.1, 1.5, 2.9]) s.push(box(x - .025, y - .025, 0, x + .025, y + .025, 14, 'wood'));
        for (const z of [7, 12]) s.push(rod([.1, y, z], [2.9, y, z], .12, 'iron', {noLine: true}));
        for (let k = 0; k < 6; k++){ const x = .3 + k*.45; s.push(rod([x, y, 0], [x + .05*(hh(sd, r*9 + k, 1) - .5), y, 7], .7, 'bark'), rod([x, y, 7], [x + .2, y, 7.6], .5, 'bark', {noLine: true}), rod([x, y, 7], [x - .2, y, 7.4], .5, 'bark', {noLine: true}));
          s.push(ell(x, y, 10, .24, .1, 3.4, 'ox_vine', {noLine: true})); for (let j = 0; j < 2; j++) s.push(ell(x - .1 + j*.2, y + .06, 7, .03, .03, 1.6, 'ox_grape', {noLine: true})); } }
      s.push(cone(2.85, 1.85, .1, .13, 0, 4, 'osier'), ell(2.85, 1.85, 4.2, .11, .11, 1.4, 'ox_grape', {noLine: true}));
      return {w: 3, h: 2, solids: s}; },
    // a treading vat: a broad shallow tub of staves full of grapes to be trodden, its spout running into a tub below, baskets
    // of grapes and the step up to it
    ox_treadingvat: (v, sd) => { const s = []; s.push(cyl(.7, .5, .45, 0, 9, 'oak', {cut: [cyl(.7, .5, .4, 2, 14, 'oak')]}), cyl(.7, .5, .4, 0, 7.6, 'ox_grape', {noLine: true}));
      for (const z of [1.4, 7.4]) s.push(cyl(.7, .5, .46, z, z + .6, 'iron', {noLine: true}));
      for (let k = 0; k < 8; k++) s.push(sph(.5 + .4*hh(sd, k, 1), .3 + .4*hh(sd, k, 2), 8, .9, 'ox_grape', {noLine: true}));
      s.push(rod([1.12, .5, 2], [1.3, .5, 1.6], .7, 'oak'), cyl(1.36, .5, .12, 0, 3, 'oak'), cyl(1.36, .5, .1, 2.6, 3, 'tx_liquor' in MAT ? 'tx_liquor' : 'dwater', {noLine: true}));
      s.push(box(.3, .92, 0, .7, 1.0, 4, 'wood'));
      for (const x of [1.6, 1.84]) s.push(cone(x, .78, .08, .1, 0, 4, 'osier'), ell(x, .78, 4, .09, .09, 1.2, 'ox_grape', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    /* ------------------------------------------------------------------ the countries' own: the cold, the Reach, the shore */
    // a snow fence: a slatted fence leaning a little off the wind, the drift piled ragged against its windward side, some
    // slats near buried
    ox_snowfence: (v, sd) => { const s = []; for (let k = 0; k < 22; k++){ const x = .08 + k*.13; s.push(box(x, .48, 0, x + .05, .52, 11 + 1.6*hh(sd, k, 1), 'wood', {noLine: k > 0})); }
      for (const z of [3, 9]) s.push(rod([.05, .53, z], [2.95, .53, z], .4, 'wood'));
      for (const x of [.1, 1.5, 2.9]) s.push(rod([x, .55, 0], [x, .52, 14], .6, 'wood'));
      for (let k = 0; k < 10; k++) s.push(ell(.15 + k*.3, .35 - .05*hh(sd, k, 2), 0, .22, .22 + .08*hh(sd, k, 3), 4 + 6*hh(sd, k, 4), 'snow', {noLine: k > 0}));
      for (let k = 0; k < 5; k++) s.push(ell(.3 + k*.6, .7, 0, .16, .12, 1.4 + 1.4*hh(sd, k, 5), 'snow', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
    // a sled dogs' picket line: a rope run between stakes, little boarded kennels along it, the dogs at their places, curled
    // or stood, the snow trodden ragged round them
    ox_doglines: (v, sd) => { const s = []; s.push(rod([.08, .35, 1], [2.92, .35, 1], .3, 'rope', {noLine: true})); for (const x of [.08, 1.5, 2.92]) s.push(cyl(x, .35, .03, 0, 4, 'wood'));
      for (let k = 0; k < 3; k++){ const x = .4 + k*.95; s.push(box(x - .16, .55, 0, x + .16, .9, 5, 'newwood', {cut: [box(x - .07, .85, 0, x + .07, 1, 3.4, 'newwood')]}), gable(x - .2, .52, x + .2, .93, 5, 8, 'x', 'wood'), ell(x, .73, 8, .15, .18, 1.2, 'snow', {noLine: true})); }
      const DG = ['pale', 'soot', 'chestnut', 'grey']; for (let k = 0; k < 5; k++){ const x = .25 + k*.6, y = .3, m = DG[(k + v) % 4], p = E(), lk = (p.look || 0)*.04, tl = (p.tail || 0)*.05;      // (each dog at its ease: a look about, a wag, its head down on its paws)
        if (k % 2){ s.push(ell(x, y, 1.6 + (p.ear ? .2 : 0), .1, .08, 1.6, m)); s.push(sph(x + .08, y + .03 + lk, 2.6 + (p.look ? .8 : 0), .9, m, {noLine: true}), rod([x - .09, y, 1.6], [x - .13, y + .03 + tl, 1.2], .3, m, {noLine: true})); }
        else { for (const dx of [-.06, .06]) for (const dy of [-.03, .03]) s.push(rod([x + dx, y + dy, p.stamp && dx > 0 && dy > 0 ? 1 : 0], [x + dx, y + dy, 3], .3, m, {noLine: true}));
          s.push(ell(x, y, 3.8, .1, .05, 1.4, m), sph(x + .12, y + lk, 5.4 - 1.6*(p.k || 0), .9, m, {noLine: true}), rod([x - .1, y, 4], [x - .14, y + tl, 6], .3, m, {noLine: true}), rod([x + .12, y + lk, 6.2 - 1.6*(p.k || 0)], [x + .12 - (p.ear ? .03 : 0), y + lk, 7.2 - 1.6*(p.k || 0) - (p.ear ? .4 : 0)], .2, m, {noLine: true})); } }
      for (let k = 0; k < 9; k++) s.push(ell(.15 + k*.33, .1 + .8*hh(sd, k, 1), 0, .14, .1, .6 + .8*hh(sd, k, 2), 'snow', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
    // the Cinder Reach: a field wall of lava stones: round porous stones piled two and three high, never a straight top, a
    // gap where some have rolled out
    ox_lavastonewall: (v, sd) => { const s = []; for (let r = 0; r < 3; r++){ const n = 11 - r*2; for (let k = 0; k < n; k++){ const x = .15 + (k + r*.5)*.26 + .04*(hh(sd, r*20 + k, 1) - .5); if (r === 2 && hh(sd, k, 9) < .3) continue; if (x > 2.85) continue;
          const rr = .13 + .04*hh(sd, r*20 + k, 2); s.push(ell(x, .5 + .06*(hh(sd, r*20 + k, 3) - .5), 2.6 + r*4.6, rr, rr*.9, 2.8 + .8*hh(sd, r*20 + k, 4), k % 2 ? 'basalt' : 'rbasalt')); } }
      for (let k = 0; k < 3; k++) s.push(ell(1.2 + k*.3, .85, 1.6, .12, .1, 1.8, 'rbasalt', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
    // the Cinder Reach: an earth oven: a pit in a ragged ring of hot black stones, the embers glowing in it, a bundle wrapped in
    // leaves set to bake, the earth to cover it heaped by, tongs
    ox_earthoven: (v, sd) => { const s = []; s.push(ell(.5, .5, 0, .26, .22, .6, 'ember', {noLine: true, noShadow: true}), sph(.48, .52, .8, .8, 'fire', {glow: true, noLine: true, noShadow: true}));
      lumpRing(s, .5, .5, .3, .27, 11, 2.2, ['basalt', 'rbasalt', 'slag'], sd, 0);
      heap(s, .82, .82, .14, .12, 3, 'ash', 141 + v, 4); s.push(ell(.52, .46, 1.6, .1, .07, 1.2, 'leaf', {noLine: true}), rod([.15, .85, .4], [.4, .7, .6], .25, 'iron', {noLine: true}));
      return {w: 1, h: 1, solids: s}; },
    // the Cinder Reach: a sulphur vent: a ragged crust of yellow round a fuming crack, baskets of the scraped sulphur, the long
    // scraper and a stone windbreak
    ox_sulphurpit: (v, sd) => { const s = []; for (let k = 0; k < 12; k++){ const x = .25 + .9*hh(sd, k, 1), y = .2 + .6*hh(sd, k, 2); s.push(ell(x, y, 0, .1 + .06*hh(sd, k, 3), .08 + .05*hh(sd, k, 4), 1 + 1.8*hh(sd, k, 5), k % 3 ? 'ox_sulphur' : 'rbasalt', {noLine: k > 0})); }
      s.push(ell(.7, .5, 0, .14, .05, .6, 'soot', {noLine: true, noShadow: true}), ell(.7, .5, 1, .08, .04, .8, 'ox_sulphur', {glow: true, noLine: true, noShadow: true}));
      rag(s, 1.4, .1, 1.95, .3, 0, 8, 151 + v, ['basalt', 'rbasalt'][v % 2], .7);
      for (const x of [1.5, 1.75]) s.push(cone(x, .7, .09, .11, 0, 4, 'osier'), ell(x, .7, 4, .1, .1, 1.2, 'ox_sulphur', {noLine: true}));
      s.push(rod([1.3, .9, 0], [.9, .6, 6], .3, 'wood', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // the shore: seaweed drying: weed draped over a low dyke of stones and over a frame of poles, a creel of more
    ox_seaweedrack: (v, sd) => { const s = []; rag(s, .05, .55, 1.95, .85, 0, 5, 161 + v, null, .6);
      for (let k = 0; k < 8; k++) s.push(ell(.15 + k*.24, .7 + (hh(sd, k, 1) - .5)*.1, 4.6, .14, .16, 1.4 + hh(sd, k, 2), 'ox_weed', {noLine: true}));
      for (const x of [.15, 1.85]) s.push(rod([x, .25, 0], [x, .25, 15], .5, 'wood')); s.push(rod([.1, .25, 14.6], [1.9, .25, 14.6], .5, 'wood'));
      for (let k = 0; k < 7; k++) s.push(box(.25 + k*.22, .23, 8 + 2*hh(sd, k, 3), .4 + k*.22, .27, 14.6, 'ox_weed', {noLine: true}));
      s.push(cone(1.0, .05 + .04, .06, .09, 0, 4.4, 'osier'), ell(1.0, .09, 4.4, .07, .06, 1, 'ox_weed', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // the shore: a kelp kiln: a long trench lined with stones, the kelp smouldering black in it with embers showing, the dried
    // weed heaped ragged by, the long iron rake
    ox_kelpkiln: (v, sd) => { const s = []; rag(s, .1, .25, 1.6, .38, 0, 4, 171 + v, null, .6); rag(s, .1, .62, 1.6, .75, 0, 4, 173 + v, null, .6);
      s.push(box(.12, .38, 0, 1.58, .62, 1.4, 'char', {noLine: true}));
      for (let k = 0; k < 7; k++) s.push(ell(.2 + k*.2, .5, 1.4, .09, .07, .8, k % 2 ? 'ember' : 'char', {noLine: true, noShadow: true}));
      heap(s, 1.8, .5, .14, .3, 5, 'ox_weed', 181 + v, 5);
      s.push(rod([.2, .9, 0], [1.3, .55, 3], .3, 'iron', {noLine: true}), rod([1.3, .48, 2.6], [1.3, .62, 2.6], .4, 'iron', {noLine: true}));
      return {w: 2, h: 1, solids: s, chim: [[.8, .5, 3, 1]]}; },
    /* ------------------------------------------------------------------ four more of the fields' edges and the yards */
    // a stone stile in a field wall: the wall's two ragged ends, three through-stones jutting out as steps on each side, a
    // worn path running up to it
    ox_stile: (v, sd) => { const s = []; rag(s, .02, .38, .82, .62, 0, 13, 191 + v, null, .8); rag(s, 1.18, .38, 1.98, .62, 0, 13, 193 + v, null, .8);
      s.push(box(.82, .4, 0, 1.18, .6, 3, ST[v % 3]));
      for (let k = 0; k < 3; k++){ const x = .86 + k*.1, z = 3 + k*3; s.push(box(x - .04, .22, z - 1.2, x + .06, .78, z, ST[(v + k) % 3]), box(x + .06, .3, 0, x + .1, .7, z - 1.2, ST[(v + k + 1) % 3], {noLine: true})); }
      s.push(box(.82, .36, 11, 1.18, .64, 12.4, ST[(v + 2) % 3]));
      for (let k = 0; k < 6; k++) s.push(ell(1 + (hh(sd, k, 1) - .5)*.2, k < 3 ? .1 + k*.06 : .74 + (k - 3)*.08, 0, .12, .06, .3, 'earth', {noLine: true, noShadow: true}));
      return {w: 2, h: 1, solids: s}; },
    // a goose green: a little boarded goose house with its sloped lid, a shallow pool sunk in the grass, ragged mud
    // round it, the geese about, one with its neck up
    ox_goosegreen: (v, sd) => { const s = []; s.push(box(.15, .2, 0, .75, .7, 7, 'newwood', {cut: [box(.38, .69, 0, .52, .75, 4, 'newwood')]}), pent(.1, .15, .8, .75, 10, 7, 'y', v & 1 ? 'shingle' : 'thatch'));
      for (let k = 0; k < 9; k++){ const a = k*.7 + hh(sd, k, 6), q = .2 + .26*hh(sd, k, 7); s.push(ell(1.35 + Math.cos(a)*q*1.1, 1.25 + Math.sin(a)*q*.8, 0, .16 + .12*hh(sd, k, 8), .1 + .1*hh(sd, k, 9), .3, k % 3 ? 'ox_mud' : 'earth', {noLine: true, noShadow: true})); }
      for (const [x, y, rx, ry] of [[1.27, 1.29, .22, .15], [1.47, 1.17, .17, .11], [1.38, 1.42, .1, .08]]) s.push(ell(x + (hh(sd, 1, x*9) - .5)*.08, y, .1, rx, ry, .35, 'ox_pool', {noLine: true, noShadow: true}));      // (a muddy pool the geese have trodden, not a blue pan)
      lumpRing(s, 1.35, 1.25, .5, .38, 9, 1.4, ['turf', 'grass', 'ox_mud'], sd, 0);
      for (const [x, y, a0, up0] of [[1.0, .55, .3, 1], [1.3, .7, 2.4, 0], [.6, 1.2, 1.2, 0], [1.75, .75, 3.4, 1], [.9, 1.55, 5, 0]]){ const p = E(), a = a0 + (p.look || 0)*.5, up = p.k ? 0 : p.ear || p.cock ? 1 : up0, ca = Math.cos(a), sa = Math.sin(a);      // (each goose at its ease: grazing, its head up, turned)
        s.push(rod([x, y, 0], [x, y, 2], .2, 'ochre', {noLine: true}), ell(x, y, 3.4, .08 + Math.abs(ca)*.04, .08 + Math.abs(sa)*.04, 1.8, 'pale'), ell(x - ca*.1, y - sa*.1, 3.6, .04, .04, 1.2, 'grey', {noLine: true}));
        const hx = x + ca*.16, hy = y + sa*.16; s.push(rod([x + ca*.08, y + sa*.08, 4], [hx, hy, up ? 9 : 5], .5, 'pale', {noLine: true}), sph(hx, hy, up ? 9.4 : 5.4, .8, 'pale', {noLine: true}), rod([hx, hy, up ? 9.2 : 5.2], [hx + ca*.06, hy + sa*.06, up ? 9 : 5], .3, 'pumpkin', {noLine: true})); }
      return {w: 2, h: 2, solids: s}; },
    // winnowing: the threshed grain heaped on a sheet, a woven fan stood on its edge, the chaff blown ragged downwind, a sieve
    // hung on a tripod of rakes, a sack filled
    ox_winnowing: (v, sd) => { const s = []; s.push(box(.1, .2, 0, 1.1, .8, .2, 'canvas', {noLine: true, noShadow: true}), ell(.55, .5, .2, .26, .2, 2.4, 'ox_flax', {noLine: true}));
      for (let k = 0; k < 9; k++) s.push(ell(1.2 + .7*hh(sd, k, 1), .2 + .6*hh(sd, k, 2), 0, .1 + .08*hh(sd, k, 3), .07 + .05*hh(sd, k, 4), .4 + .7*hh(sd, k, 5), 'hay', {noLine: true, noShadow: true}));
      s.push(obox([.35, .78, 4.6], [1, 0, 0], [0, 0, 1], [0, 1, 0], .2*K, 4.4, .3, 'osier'), rod([.35, .78, 9], [.35, .78, 10.6], .3, 'osier', {noLine: true}));
      for (const a of [0, 2.1, 4.2]) s.push(rod([1.45 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, 0], [1.45, .5, 17], .3, 'wood', {noLine: true}));
      s.push(rod([1.45, .5, 17], [1.45, .5, 13], .15, 'rope', {noLine: true}), cyl(1.45, .5, .14, 11.6, 13, 'osier', {cut: [cyl(1.45, .5, .12, 12.2, 14, 'osier')]}));
      s.push(ell(.95, .86, 3, .1, .09, 3, 'burlap'), cyl(.95, .86, .05, 5.6, 6.4, 'rope', {noLine: true}));
      return {w: 2, h: 1, solids: s}; },
    // a potato clamp: a long ridge of earth over straw over the stored crop, its sides lumpy and ragged, straw tufts poking out
    // as vents along the top, a spade stood in it and a basket of the opened end
    ox_potatoclamp: (v, sd) => { const s = []; for (let k = 0; k < 12; k++){ const x = .25 + k*.22; s.push(ell(x, .5 + (hh(sd, k, 1) - .5)*.06, 0, .2, .3 + .04*hh(sd, k, 2), 5.6 + 1.6*hh(sd, k, 3), k % 3 ? 'earth' : 'ox_mud', {noLine: k > 0})); }
      for (let k = 0; k < 4; k++) s.push(cone(.5 + k*.6, .5, .06, .02, 5, 9, 'straw', {noLine: true}));
      s.push(ell(2.7, .5, 1, .16, .2, 2.4, 'straw', {noLine: true}));
      for (let k = 0; k < 5; k++) s.push(sph(2.66 + (hh(sd, k, 4) - .5)*.2, .4 + .2*hh(sd, k, 5), 1.6, .7, 'tx_potato' in MAT ? 'tx_potato' : 'clay', {noLine: true}));
      s.push(rod([1.6, .72, 5], [1.62, .78, 17], .3, 'wood', {noLine: true}), cone(2.85, .88, .08, .1, 0, 3.6, 'osier'), ell(2.85, .88, 3.6, .09, .09, 1, 'clay', {noLine: true}));
      return {w: 3, h: 1, solids: s}; },
  });
  // more below
}
