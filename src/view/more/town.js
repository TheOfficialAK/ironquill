/* Twice the art: the town zone's new 3D pieces (their data in src/world/more/town.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut. Heights in px: a hero 25 px = 175 cm, so 1 px = 7 cm.
   Also here: townDress, the view-only placing of these pieces inside the towns (called by view/citymap.js, seeded by
   the place and the cell, never by the town's own random stream, so the rest of a town is laid out as before). */
export function townModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, wedge, R5, hh, K} = P;
  Object.assign(MAT, {
    tx_indigo: {r: R5('#8aa6e0', '#5a76c0', '#3c56a0', '#2a3c7a', '#1a2650'), tex: 'weave'}, tx_madder: {r: R5('#f0907a', '#d4604e', '#b0403a', '#86302c', '#5a1e1c'), tex: 'weave'},
    tx_weld: {r: R5('#fff0a0', '#f2d660', '#d8b43c', '#ac8a28', '#76601a'), tex: 'weave'}, tx_dyeblue: {r: R5('#6a84c8', '#4a64a8', '#344c88', '#243666', '#162244')},
    tx_dyered: {r: R5('#d86a5a', '#b84a40', '#94342e', '#6e2422', '#461616')}, tx_dyeyel: {r: R5('#f8de70', '#e0bc48', '#c09a30', '#967424', '#644c16')},
    tx_liquor: {r: R5('#a8865a', '#8a6a44', '#6c5034', '#523c26', '#34261a')}, tx_dove: {r: R5('#ffffff', '#eceef2', '#d0d4dc', '#a8aeba', '#787e8c')},
    tx_rose: {r: R5('#ffd0dc', '#f4a0b8', '#e06890', '#b44468', '#7c2a46'), tex: 'flowers'}, tx_vine: {r: R5('#a8d070', '#86b454', '#66963e', '#4a742e', '#30501e'), tex: 'leaf'},
    tx_tar: {r: R5('#5a5458', '#3e3a3e', '#2c282c', '#1e1a1e', '#100e10')}, tx_cheese: {r: R5('#fff2b8', '#f8dc80', '#e8be58', '#c4963c', '#8c6a26')},
    tx_rind: {r: R5('#f2c472', '#d8a450', '#b88238', '#8e6026', '#5e3e16')}, tx_copper: {r: R5('#f8c8a0', '#e09a6a', '#c07448', '#94542e', '#62341a')},
    tx_pepper: {r: R5('#f08a5a', '#d4623a', '#b04626', '#86321a', '#5a2010'), tex: 'soil'}, tx_saffron: {r: R5('#fff4a0', '#ffd860', '#f0b030', '#c48a20', '#8a5e14'), tex: 'soil'},
    tx_meat: {r: R5('#f4a8a0', '#de7a74', '#bc5650', '#8e3a38', '#5e2424')}, tx_fat: {r: R5('#fffaf0', '#f6ecd8', '#e6d4b8', '#c8b294', '#9a866a')},
    tx_bookred: {r: R5('#d87a6a', '#b4564a', '#8e3e36', '#682c28', '#441c1a')}, tx_ice: {r: R5('#ffffff', '#eaf6fc', '#c8e6f4', '#9ac8e2', '#6aa0c4')},
    tx_coke: {r: R5('#7c7680', '#5c5660', '#423e46', '#2e2b32', '#1c1a20'), tex: 'rough'}, tx_mud: {r: R5('#a08260', '#826648', '#664e36', '#4a3826', '#30241a'), tex: 'soil'},
    tx_pig: {r: R5('#ffd8d0', '#f4b8ac', '#e0988c', '#b8746a', '#844e48')}, tx_feath: {r: R5('#fff8ee', '#f0e4d0', '#dccab0', '#bca88a', '#8a7860')},
    tx_fur: {r: R5('#c8a880', '#a88862', '#886a48', '#664e34', '#42301e'), tex: 'rough'}, tx_whitefur: {r: R5('#ffffff', '#eef0f2', '#d6dce2', '#b2bac4', '#848c98'), tex: 'rough'},
    tx_snow: {r: R5('#ffffff', '#f2f6fa', '#dce6f0', '#bccada', '#8a9cb2'), tex: 'rough'}, tx_net: {r: R5('#c8b48a', '#a8946a', '#88764e', '#685838', '#463a24'), tex: 'weave'}});
  const MATS = ['red', 'blue', 'green', 'ochre', 'purple', 'teal', 'russet', 'navy'], cloth = (look, k) => MATS[(look + (k || 0)) % MATS.length];
  // the parts every trade's things are made of
  const posts = (s, pts, z0, z1, r, m) => { for (const [x, y] of pts) s.push(box(x - r, y - r, z0, x + r, y + r, z1, m || 'oak')); };
  const barrel = (s, x, y, z, r, h, m) => { s.push(cyl(x, y, r*.9, z, z + h, m || 'oak'), cyl(x, y, r, z + h*.3, z + h*.7, m || 'oak'), cyl(x, y, r*.96, z + h*.14, z + h*.2, 'iron', {noLine: true}), cyl(x, y, r*.96, z + h*.8, z + h*.86, 'iron', {noLine: true})); };
  const lying = (s, x0, x1, y, z, r, m) => { const R = r*K; s.push(rod([x0, y, z + R], [x1, y, z + R], R*.92, m || 'oak'), rod([x0 + (x1 - x0)*.3, y, z + R], [x0 + (x1 - x0)*.7, y, z + R], R, m || 'oak'), rod([x0 + (x1 - x0)*.12, y, z + R], [x0 + (x1 - x0)*.17, y, z + R], R*.96, 'iron', {noLine: true}), rod([x0 + (x1 - x0)*.83, y, z + R], [x0 + (x1 - x0)*.88, y, z + R], R*.96, 'iron', {noLine: true})); };
  const crate = (s, x0, y0, z0, x1, y1, z1, m) => { s.push(box(x0, y0, z0, x1, y1, z1, m || 'newwood'), box(x0 - .01, y0 - .01, z0 + (z1 - z0)*.45, x1 + .01, y1 + .01, z0 + (z1 - z0)*.55, 'wood', {noLine: true})); };
  const sack = (s, x, y, z, m, r) => { r = r || 1; s.push(ell(x, y, z + 3.2*r, .13*r, .11*r, 3.4*r, m || 'burlap'), sph(x, y, z + 6.8*r, .9*r, 'rope', {noLine: true})); };
  const trestle = (s, x0, y0, x1, y1, z, m) => { s.push(box(x0, y0, z - 1, x1, y1, z, m || 'newwood')); for (const x of [x0 + .12, x1 - .12]) s.push(rod([x, y0 + .06, 0], [x, (y0 + y1)/2, z - 1], .7, 'wood'), rod([x, y1 - .06, 0], [x, (y0 + y1)/2, z - 1], .7, 'wood')); };
  const stripes = (s, x0, x1, y0, y1, zHi, zLo, a, b, n) => { n = n || Math.max(2, Math.round((x1 - x0)*4)); for (let k = 0; k < n; k++) s.push(pent(x0 + (x1 - x0)*k/n, y0, x0 + (x1 - x0)*(k + 1)/n, y1, zHi, zLo, 'y', k % 2 ? b : a, {noLine: k > 0})); };
  const valance = (s, x0, x1, y, z, a, b) => { const n = Math.round((x1 - x0)*5); for (let k = 0; k < n; k++) s.push(box(x0 + (x1 - x0)*k/n, y - .02, z - 2.4, x0 + (x1 - x0)*(k + 1)/n - .01, y, z, k % 2 ? b : a, {noLine: true})); };
  const tree = (s, x, y, r, h, leaf) => { s.push(cone(x, y, .15, .08, 0, h*.55, 'bark'), rod([x, y, h*.4], [x - r*.4, y + .1, h*.62], 1.3, 'bark'), rod([x, y, h*.45], [x + r*.45, y - .1, h*.66], 1.2, 'bark'));
    for (let k = 0; k < 6; k++){ const a = k*1.047 + .3, d = k % 2 ? r*.55 : r*.35; s.push(ell(x + Math.cos(a)*d, y + Math.sin(a)*d, h*(.72 + .08*(k % 3)), r*.55, r*.5, h*.2, leaf || 'oakleaf')); } s.push(ell(x, y, h*.9, r*.5, r*.5, h*.16, leaf || 'oakleaf')); };
  const bench = (s, x0, x1, y0, y1, m) => { s.push(box(x0, y0, 6, x1, y1, 7.2, m || 'oak')); for (const x of [x0 + .08, x1 - .08]) s.push(box(x - .04, y0 + .04, 0, x + .04, y1 - .04, 6, m || 'oak')); };
  const fish = (s, x, y, z, a, m) => s.push(obox([x, y, z], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], 3.2, 1, .7, m || 'fish', {noLine: true}));
  const flowers = (s, x, y, z, r, m) => s.push(ell(x, y, z, r, r, r*K*.6, m || 'flowers', {noLine: true}));
  const wheel = (s, x, y, z, r, ax) => { const d = ax === 'x' ? [.04, 0] : [0, .04]; s.push(rod([x - d[0], y - d[1], z], [x + d[0], y + d[1], z], r, 'oak', {cut: [rod([x - d[0]*3, y - d[1]*3, z], [x + d[0]*3, y + d[1]*3, z], r - 1.3, 'oak')]}), rod([x - d[0]*1.5, y - d[1]*1.5, z], [x + d[0]*1.5, y + d[1]*1.5, z], 1.1, 'iron'));
    for (let k = 0; k < 3; k++){ const a = k*Math.PI/3, u = Math.cos(a)*(r - .6)/K, w = Math.sin(a)*(r - .6); s.push(ax === 'x' ? rod([x, y - u, z - w], [x, y + u, z + w], .35, 'oak', {noLine: true}) : rod([x - u, y, z - w], [x + u, y, z + w], .35, 'oak', {noLine: true})); } };
  // a heap of loose stuff that is never a cut block: several overlapping lumps, each its own size and lean
  const heap = (s, x0, y0, x1, y1, h, m, sd, n) => { n = n || 7; for (let k = 0; k < n; k++){ const fx = x0 + (x1 - x0)*(.18 + .64*hh(sd, k, 1)), fy = y0 + (y1 - y0)*(.2 + .6*hh(sd, k, 2)), rx = (x1 - x0)*(.2 + .14*hh(sd, k, 3)), ry = (y1 - y0)*(.22 + .14*hh(sd, k, 4)); s.push(ell(fx, fy, 0, rx, ry, h*(.55 + .45*hh(sd, k, 5)), m, {noLine: k > 0})); } };
  const add = (id, fn) => { MODELS[id] = fn; };

  /* ================================================================ the market: arcades, covered stalls, the trades' stalls */
  // a market arcade: three bays of round-headed stone arches on piers, a tiled roof over a trader's goods in each bay
  add('tx_arcade3', (look) => { const s = []; s.push(box(0, 0, 0, 3, 2, 1, 'stone'));
    for (const x of [.1, 1.05, 1.95, 2.9]) for (const y of [.15, 1.85]) s.push(box(x - .1, y - .1, 1, x + .1, y + .1, 30, 'pale'), box(x - .13, y - .13, 28, x + .13, y + .13, 31, 'stone'));
    for (let k = 0; k < 3; k++){ const x0 = [.2, 1.15, 2.05][k], x1 = [.95, 1.85, 2.8][k], c = cloth(look, k);
      for (const y of [.05, 1.95]) s.push(box(x0, y - .1, 31, x1, y + .1, 40, 'pale', {cut: [cyl((x0 + x1)/2, y, (x1 - x0)/2, 20, 34.5, 'pale')]}));
      s.push(box(x0 + .05, .5, 9, x1 - .05, 1.3, 10.4, 'oak')); posts(s, [[x0 + .1, .55], [x1 - .1, .55], [x0 + .1, 1.25], [x1 - .1, 1.25]], 1, 9, .03, 'oak');
      if (k === 0) for (let i = 0; i < 4; i++) sack(s, x0 + .15 + i*.17, .9, 10.4, i % 2 ? 'burlap' : 'sackcloth', .8);
      else if (k === 1){ crate(s, x0 + .1, .6, 10.4, x0 + .4, 1.0, 14); s.push(sph(x0 + .55, .9, 12, 2.2, 'apple'), sph(x0 + .72, .85, 12, 2.2, 'pumpkin'), sph(x0 + .62, 1.1, 12, 2, 'cabbage')); }
      else for (let i = 0; i < 3; i++) s.push(box(x0 + .1 + i*.22, .6, 10.4, x0 + .28 + i*.22, 1.2, 12 + i, cloth(look, k + i)));
      s.push(box(x0 + .02, 1.62, 26, x1 - .02, 1.75, 29, c, {noLine: true})); }
    s.push(box(-.05, -.05, 40, 3.05, 2.05, 42, 'stone'), gable(-.12, -.15, 3.12, 2.15, 42, 56, 'x', look % 2 ? 'slate' : 'tile'));
    return {w: 3, h: 2, solids: s, dims: {clear: 30}}; });
  // a timber market hall on posts: an open ground floor of oak posts and braces, the upper floor jettied out, plastered and
  // framed, a tiled roof; a weighing beam, sacks and casks under it
  add('tx_markethall', (look) => { const s = [], X = [.15, 1.4, 2.6, 3.85]; s.push(box(0, 0, 0, 4, 2, .8, 'stone'));
    for (const x of X) for (const y of [.15, 1.85]){ s.push(box(x - .09, y - .09, .8, x + .09, y + .09, 29, 'oak'), box(x - .14, y - .14, .8, x + .14, y + .14, 3.2, 'stone')); if (x < 3.8) s.push(rod([x + .05, y, 22], [x + .45, y, 29], .8, 'oak')); if (x > .2) s.push(rod([x - .05, y, 22], [x - .45, y, 29], .8, 'oak')); }
    s.push(box(-.1, -.1, 29, 4.1, 2.1, 31, 'oak'), box(-.2, -.2, 31, 4.2, 2.2, 49, 'plaster'));
    for (const x of [-.2, .8, 1.8, 2.2, 3.2, 4.2]) s.push(box(x - .05, -.21, 31, x + .05, 2.21, 49, 'oak', {noLine: true})); s.push(box(-.21, -.21, 39.5, 4.21, 2.21, 40.5, 'oak', {noLine: true}));
    for (const x of [.6, 1.6, 2.6, 3.4]) s.push(box(x - .17, 2.19, 37, x + .17, 2.22, 46, 'lampglass', {noLine: true}));
    s.push(gable(-.32, -.36, 4.32, 2.36, 49, 66, 'x', look % 2 ? 'slate' : 'tile'));
    s.push(box(1.95, .92, .8, 2.05, 1.08, 22, 'oak'), rod([1.3, 1, 21], [2.7, 1, 21], .8, 'oak'), rod([1.35, 1, 21], [1.35, 1, 14], .3, 'rope', {noLine: true}), cyl(1.35, 1, .18, 13, 14, 'bronze'), rod([2.65, 1, 21], [2.65, 1, 14], .3, 'rope', {noLine: true}), cyl(2.65, 1, .18, 13, 14, 'bronze'));
    for (let k = 0; k < 3; k++) sack(s, .5 + k*.25, .55, .8, 'burlap'); barrel(s, 3.3, .6, .8, .18, 9); barrel(s, 3.3, 1.2, .8, .18, 9); crate(s, .45, 1.2, .8, .9, 1.6, 6);
    return {w: 4, h: 2, solids: s, dims: {clear: 29}}; });
  // a covered stall: four poles, a pitched cloth roof in two colours, a counter of boards across the front, goods by look
  add('tx_coverstall', (look) => { const s = [], a = cloth(look), b = look % 3 ? 'canvas' : 'cream'; posts(s, [[.12, .12], [1.88, .12], [.12, 1.88], [1.88, 1.88]], 0, 28, .045, 'wood');
    for (let k = 0; k < 6; k++) s.push(gable(.02 + k*.327, -.02, .02 + (k + 1)*.327, 2.02, 27, 35, 'y', k % 2 ? b : a, {noLine: k > 0}));
    s.push(box(.1, 1.4, 9, 1.9, 1.85, 10.4, 'newwood'), box(.1, 1.8, 0, 1.9, 1.85, 9, 'wood'));
    const g = look % 4; for (let i = 0; i < 6; i++){ const x = .25 + i*.27;
      if (g === 0) s.push(sph(x, 1.6, 11.8, 2, i % 2 ? 'apple' : 'cabbage'), sph(x + .1, 1.55, 13.2, 1.6, 'apple'));
      else if (g === 1) s.push(cyl(x, 1.62, .1, 10.4, 13, i % 2 ? 'clay' : 'tx_copper'), cyl(x, 1.62, .05, 13, 15, i % 2 ? 'clay' : 'tx_copper'));
      else if (g === 2) s.push(box(x - .1, 1.48, 10.4, x + .1, 1.78, 11.6 + (i % 3), cloth(look, i)));
      else s.push(ell(x, 1.62, 11.6, .1, .1, 1.4, 'bread'), ell(x + .06, 1.52, 12.8, .08, .07, 1, 'bread')); }
    s.push(box(.3, .3, 0, 1.0, .9, 5, 'wood')); sack(s, 1.4, .6, 0); crate(s, 1.2, .2, 0, 1.7, .5, 4);
    return {w: 2, h: 2, solids: s, dims: {counter: 10.4, clear: 27}}; });
  // a fish market's slabs: two long marble slabs on stone piers under a striped awning, fish laid on ice, baskets, a pail
  add('tx_fishslabs', (look) => { const s = []; posts(s, [[.08, .12], [1.5, .12], [2.92, .12], [.08, 1.9], [1.5, 1.9], [2.92, 1.9]], 0, 26, .05, 'oak');
    stripes(s, -.05, 3.05, -.05, 2.05, 33, 25, 'canvas', look % 2 ? 'navy' : 'blue', 10); valance(s, -.05, 3.05, 2.05, 25, 'canvas', look % 2 ? 'navy' : 'blue');
    for (const y of [.5, 1.35]){ for (const x of [.5, 1.5, 2.5]) s.push(box(x - .1, y - .12, 0, x + .1, y + .12, 8, 'stone')); s.push(box(.2, y - .3, 8, 2.8, y + .3, 10, 'marble'), box(.25, y - .26, 10, 2.75, y + .26, 10.8, 'tx_ice', {noLine: true}));
      for (let i = 0; i < 9; i++) fish(s, .45 + i*.26, y + (i % 2 ? .1 : -.1), 11.3, .3 + (i % 3)*.4, i % 4 === 3 ? 'seal' : 'fish'); }
    for (const [x, y] of [[.2, 1.85], [2.75, 1.82]]) s.push(cyl(x, y, .14, 0, 5, 'willow'), ell(x, y, 5.2, .11, .11, 1.2, 'fish', {noLine: true}));
    s.push(cyl(1.5, 1.85, .1, 0, 4.5, 'wood', {cut: [cyl(1.5, 1.85, .08, 1, 9, 'wood')]}), cyl(1.5, 1.85, .08, 0, 3.6, 'water', {noShadow: true, noLine: true}));
    return {w: 3, h: 2, solids: s, dims: {counter: 10.8, clear: 25}}; });
  // the trades' own stalls (2x1, a counter across the front, +y): each its trade's goods and its own frame
  const stallFrame = (s, a, b, zc, kind) => { posts(s, [[.08, .1], [1.92, .1], [.08, .85], [1.92, .85]], 0, kind === 'low' ? 22 : 28, .04, 'wood');
    s.push(box(.06, .55, zc - 1.2, 1.94, .98, zc, 'newwood'), box(.06, .92, 0, 1.94, .98, zc - 1.2, 'wood'));
    if (kind === 'roof') s.push(gable(-.06, -.12, 2.06, 1.12, 27, 34, 'x', a));
    else if (kind !== 'none'){ const lo = kind === 'low'; stripes(s, -.04, 2.04, -.1, 1.12, lo ? 27 : 33, lo ? 21 : 26, a, b, 8); valance(s, -.04, 2.04, 1.12, lo ? 21 : 26, a, b); } };
  // the butcher's shambles: a hooked rail of joints, the chopping block, a red-and-white awning
  add('tx_meatstall', () => { const s = []; stallFrame(s, 'red', 'cream', 10.4); s.push(rod([.1, .5, 24], [1.9, .5, 24], .5, 'iron'));
    for (let i = 0; i < 5; i++){ const x = .3 + i*.35; s.push(rod([x, .5, 24], [x, .5, 21.5], .2, 'iron', {noLine: true}), ell(x, .5, 18, .07, .06, 3.5, i % 2 ? 'tx_meat' : 'tx_fat')); }
    s.push(cyl(.4, .75, .15, 10.4, 12.6, 'wood'), box(.8, .6, 10.4, 1.5, .9, 11.6, 'tx_meat'), box(1.6, .62, 10.4, 1.85, .88, 11.2, 'tx_fat'), rod([.4, .7, 13], [.55, .76, 13.3], .5, 'steel'), cyl(1.6, .3, .16, 0, 9, 'wood'));
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // the baker's: a little roof, racks of loaves stepped up behind the counter, a basket of rolls on it
  add('tx_breadstall', (look) => { const s = []; stallFrame(s, look % 2 ? 'tile' : 'thatch', null, 10.4, 'roof');
    for (let r = 0; r < 3; r++){ s.push(box(.15, .15 + r*.1, 12 + r*4, 1.85, .3 + r*.1, 12.8 + r*4, 'wood')); for (let i = 0; i < 6; i++) s.push(ell(.3 + i*.28, .22 + r*.1, 13.8 + r*4, .11, .06, 1.2, 'bread')); }
    posts(s, [[.15, .2], [1.85, .2]], 0, 24, .03, 'wood'); s.push(cyl(1.0, .76, .2, 10.4, 12.4, 'willow'), ell(.45, .75, 11.4, .14, .08, 1.1, 'bread'), ell(1.6, .74, 11.4, .14, .08, 1.1, 'bread'));
    for (let k = 0; k < 4; k++) s.push(sph(.92 + (k % 2)*.16, .7 + (k >> 1)*.12, 13, 1.7, 'bread'));
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // the potter's: stepped shelves of jugs and pots, big crocks on the ground in front
  add('tx_potstall', () => { const s = []; stallFrame(s, 'ochre', 'cream', 9, 'low');
    for (let r = 0; r < 3; r++){ s.push(box(.12, .1 + r*.15, 9 + r*3.2, 1.88, .28 + r*.15, 9.8 + r*3.2, 'wood')); for (let i = 0; i < 6; i++){ const x = .25 + i*.3, m = (i + r) % 3 ? 'clay' : 'browntile'; s.push(cyl(x, .19 + r*.15, .08, 9.8 + r*3.2, 11.6 + r*3.2, m), cone(x, .19 + r*.15, .08, .04, 11.6 + r*3.2, 12.6 + r*3.2, m)); } }
    s.push(ell(.5, .75, 10.2, .14, .14, 1.4, 'clay'), cyl(1.3, .75, .13, 9, 11.4, 'bluetile'));
    return {w: 2, h: 1, solids: s, dims: {counter: 9, clear: 21}}; });
  // the draper's: bolts of cloth on the counter, lengths hung over a rail behind, the awning in the draper's colours
  add('tx_clothstall', (look) => { const s = []; stallFrame(s, cloth(look), 'cream', 10.4); s.push(rod([.08, .25, 22], [1.92, .25, 22], .6, 'wood'));
    for (let i = 0; i < 5; i++){ const x = .25 + i*.37; s.push(box(x - .12, .2, 10, x + .12, .3, 22, cloth(look, i + 1), {noLine: true})); }
    for (let i = 0; i < 6; i++) s.push(rod([.2 + i*.28, .62, 11.4], [.2 + i*.28, .9, 11.4], 1.3, cloth(look, i + 3)));
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // the greengrocer's: tilted crates of produce stepped towards the buyer, a striped green awning
  add('tx_fruitstall', (look) => { const s = [], G = ['apple', 'cabbage', 'pumpkin', 'tx_weld', 'apple', 'cabbage']; stallFrame(s, 'green', 'cream', 8);
    for (let i = 0; i < 6; i++){ const x0 = .1 + (i % 3)*.6, y0 = i < 3 ? .2 : .55, z = i < 3 ? 12 : 8, m = G[(i + look) % G.length];
      s.push(obox([x0 + .27, y0 + .17, z + 1.5], [1, 0, 0], [0, .95, -.3], [0, .3, .95], .27*K, .17*K, 1.8, 'newwood'));
      for (let j = 0; j < 4; j++) s.push(sph(x0 + .12 + (j % 2)*.28, y0 + .1 + (j >> 1)*.12, z + 3.4 - (j >> 1)*.6, m === 'pumpkin' ? 2.4 : 1.9, m)); }
    return {w: 2, h: 1, solids: s, dims: {counter: 8, clear: 26}}; });
  // the spicer's: sacks rolled open to show their mounds (pepper, saffron, cumin), a brass scale hung over them
  add('tx_spicestall', (look) => { const s = [], M = ['tx_pepper', 'tx_saffron', 'cochre', 'tx_pepper', 'olive']; stallFrame(s, 'saffron', 'russet', 9);
    for (let i = 0; i < 5; i++){ const x = .25 + i*.37; s.push(cyl(x, .7, .15, 9, 11, 'burlap'), cyl(x, .7, .17, 10.4, 11.4, 'burlap', {cut: [cyl(x, .7, .14, 10, 12, 'burlap')]}), cone(x, .7, .14, .02, 11, 13, M[(i + look) % 5], {noLine: true})); }
    s.push(rod([1, .4, 24], [1, .4, 18], .3, 'brass'), rod([.75, .4, 18], [1.25, .4, 18], .5, 'brass'), cone(.75, .4, .02, .1, 14, 15, 'brass'), cone(1.25, .4, .02, .1, 14, 15, 'brass'), rod([.75, .4, 18], [.75, .4, 15], .15, 'brass', {noLine: true}), rod([1.25, .4, 18], [1.25, .4, 15], .15, 'brass', {noLine: true}));
    return {w: 2, h: 1, solids: s, dims: {counter: 9, clear: 26}}; });
  // the cheesemonger's: wheels stacked two and three high, one cut open on a board
  add('tx_cheesestall', () => { const s = []; stallFrame(s, 'olive', 'cream', 10.4);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i % 2); j++) s.push(cyl(.3 + i*.45, .35, .17, 10.4 + j*2.4, 12.6 + j*2.4, j % 2 ? 'tx_rind' : 'tx_cheese'));
    s.push(box(.7, .65, 10.4, 1.3, .92, 11, 'newwood'), wedge(1, .78, .2, 0, 2.6, 11, 13.2, 'tx_cheese'), wedge(1, .78, .2, 2.6, 5.2, 11, 13.2, 'tx_rind'), cyl(1.6, .75, .12, 10.4, 12, 'tx_rind'));
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // the flower seller's: buckets of flowers in tiers, a low striped awning
  add('tx_flowerstall', (look) => { const s = []; stallFrame(s, 'purple', 'cream', 7, 'low');
    for (let r = 0; r < 3; r++){ s.push(box(.12, .12 + r*.18, 0, 1.88, .3 + r*.18, 7 - r*2.2, 'wood')); for (let i = 0; i < 5; i++){ const x = .28 + i*.36, z = 7 - r*2.2; s.push(cyl(x, .21 + r*.18, .08, z, z + 3, 'iron')); flowers(s, x, .21 + r*.18, z + 4.6, .12, (i + r + look) % 3 === 0 ? 'tx_rose' : 'flowers'); } }
    return {w: 2, h: 1, solids: s, dims: {counter: 7, clear: 21}}; });
  // the poulterer's: wicker cages of hens stacked two high, eggs in a basket
  add('tx_cagestall', () => { const s = []; stallFrame(s, 'russet', 'cream', 7.5, 'low');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++){ const x = .3 + i*.46, z = 7.5 + j*5.4; s.push(box(x - .2, .25, z, x + .2, .75, z + 5, 'willow', {cut: [box(x - .17, .28, z + .6, x + .17, .78, z + 4.6, 'willow')]}), ell(x, .5, z + 2, .1, .08, 1.8, (i + j) % 3 ? 'tx_feath' : 'chestnut', {noLine: true}), sph(x + .08, .58, z + 3.6, 1, 'red', {noLine: true})); }
    s.push(cyl(1.75, .8, .12, 0, 3, 'willow')); for (let k = 0; k < 3; k++) s.push(ell(1.72 + k*.04, .78, 3.4, .04, .03, .8, 'cream', {noLine: true}));
    return {w: 2, h: 1, solids: s, dims: {counter: 7.5, clear: 21}}; });
  // the tinker's barrow: a long two-wheeled barrow hung with pots, pans and ladles on a frame of poles
  add('tx_tinkerstall', () => { const s = []; s.push(box(.2, .25, 7, 1.75, .75, 8.4, 'wood'), box(.2, .25, 8.4, 1.75, .3, 11, 'wood'), box(.2, .7, 8.4, 1.75, .75, 11, 'wood'));
    wheel(s, .6, .17, 4.6, 4.6, 'y'); wheel(s, .6, .83, 4.6, 4.6, 'y');
    s.push(rod([1.75, .3, 8], [1.98, .3, 5], .6, 'wood'), rod([1.75, .7, 8], [1.98, .7, 5], .6, 'wood'), rod([.2, .3, 7], [.15, .3, 0], .5, 'wood'), rod([.2, .7, 7], [.15, .7, 0], .5, 'wood'));
    posts(s, [[.3, .5], [1.6, .5]], 8.4, 26, .03, 'wood'); s.push(rod([.3, .5, 25], [1.6, .5, 25], .5, 'wood'));
    for (let i = 0; i < 5; i++){ const x = .45 + i*.27; s.push(rod([x, .5, 25], [x, .5, 22], .15, 'iron', {noLine: true}), i % 2 ? cyl(x, .5, .1, 17, 21, 'tx_copper') : ell(x, .5, 19.5, .11, .03, 2.8, 'iron')); }
    for (let i = 0; i < 4; i++) s.push(cyl(.45 + i*.32, .5, .12 - i*.015, 8.4, 10.6, i % 2 ? 'tx_copper' : 'iron'));
    return {w: 2, h: 1, solids: s, dims: {counter: 8.4}}; });
  // the cook's stall: a hearth under an iron pot of stew, a smoke hood and flue, bowls set out on the counter
  add('tx_cookstall', (look) => { const s = []; stallFrame(s, look % 2 ? 'slate' : 'tile', null, 10.4, 'roof');
    s.push(box(.7, .2, 0, 1.3, .5, 6, 'stone', {cut: [box(.78, .19, 1, 1.22, .3, 5, 'stone')]}), box(.8, .22, 1, 1.2, .36, 3, 'ember', {noLine: true}), cyl(1, .35, .22, 6, 10.5, 'iron'), cyl(1, .35, .19, 10, 10.6, 'tx_meat', {noLine: true}), rod([1, .35, 10.5], [1.18, .45, 15], .4, 'wood'));
    s.push(box(.55, .1, 18, 1.45, .55, 21, 'wood'), cyl(1, .3, .09, 21, 37, 'iron'));
    for (let i = 0; i < 4; i++) s.push(cyl(.3 + i*.45, .77, .07, 10.4, 11.4, 'clay', {cut: [cyl(.3 + i*.45, .77, .05, 11, 12, 'clay')]}));
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // the ale stall: casks on a cradle behind, a trestle counter of tankards, a hop garland over the front
  add('tx_alestall', () => { const s = []; stallFrame(s, 'tile', null, 10.4, 'roof'); s.push(box(.15, .12, 0, 1.85, .45, 5, 'oak'));
    lying(s, .2, .95, .3, 5, .2); lying(s, 1.05, 1.8, .3, 5, .2); s.push(rod([.95, .3, 8], [1.02, .4, 8], .3, 'brass'));
    for (let i = 0; i < 5; i++) s.push(cyl(.3 + i*.35, .75, .06, 10.4, 12.2, 'pale'), cyl(.3 + i*.35, .75, .055, 12.2, 12.6, 'cream', {noLine: true}));
    for (let i = 0; i < 8; i++) s.push(sph(.1 + i*.26, 1.06, 26 - (i % 2)*1.2, 1.4, 'tx_vine', {noLine: true}));
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // the bookseller's: open crates of books, a slanted board of chapbooks, a black and red awning
  add('tx_bookstall', (look) => { const s = []; stallFrame(s, 'black', 'tx_bookred', 10.4);
    s.push(obox([1.45, .76, 12.4], [1, 0, 0], [0, .9, -.43], [0, .43, .9], .4*K, .2*K, .6, 'oak'));
    for (let i = 0; i < 6; i++) s.push(obox([1.18 + (i % 3)*.27, .76 - (i < 3 ? .05 : -.05), 13.2 + (i < 3 ? 1.2 : -1)], [1, 0, 0], [0, .9, -.43], [0, .43, .9], 2.2, 1.6, .5, ['cream', 'tx_bookred', 'navy'][i % 3], {noLine: true}));
    for (const x of [.35, .85]){ s.push(box(x - .2, .6, 10.4, x + .2, .92, 12.6, 'newwood', {cut: [box(x - .17, .63, 11, x + .17, .89, 14, 'newwood')]})); for (let i = 0; i < 6; i++) s.push(box(x - .16 + i*.054, .64, 11, x - .12 + i*.054, .88, 12.8 + (i % 3)*.4, ['tx_bookred', 'green', 'navy', 'ochre', 'leather'][(i + look) % 5], {noLine: true})); }
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // the herb-wife's stall: bunches hung to dry from a frame of poles, jars and a mortar on the counter
  add('tx_herbstall', () => { const s = []; stallFrame(s, null, null, 10.4, 'none'); posts(s, [[.08, .5], [1.92, .5]], 0, 26, .03, 'wood');
    for (const z of [25, 20.5]){ s.push(rod([.08, .5, z], [1.92, .5, z], .4, 'wood')); for (let i = 0; i < 7; i++){ const x = .25 + i*.25; s.push(rod([x, .5, z], [x, .5, z - 1.2], .2, 'rope', {noLine: true}), cone(x, .5, .02, .07, z - 4, z - 1.2, (i + z) % 3 ? 'tx_vine' : 'olive')); } }
    for (let i = 0; i < 4; i++) s.push(cyl(.4 + i*.36, .74, .06, 10.4, 12.2, i % 2 ? 'lampglass' : 'clay'), cyl(.4 + i*.36, .74, .04, 12.2, 12.8, 'leather'));
    s.push(cyl(1.75, .75, .09, 10.4, 12, 'stone', {cut: [cyl(1.75, .75, .06, 11, 13, 'stone')]}), rod([1.75, .75, 11], [1.82, .8, 13.6], .5, 'stone'));
    return {w: 2, h: 1, solids: s, dims: {counter: 10.4, clear: 26}}; });
  // a northern furrier's (the cold countries): pelts hung from a log rail under a hide roof, a bear skin over the counter
  add('tx_furstall', (look) => { const s = []; stallFrame(s, 'leather', null, 9, 'roof'); s.push(rod([.1, .3, 23], [1.9, .3, 23], 1, 'bark'));
    for (let i = 0; i < 4; i++){ const x = .3 + i*.46, m = ['tx_fur', 'tx_whitefur', 'tx_fur', 'black'][(i + look) % 4]; s.push(box(x - .15, .27, 11, x + .15, .33, 22.5, m, {noLine: true}), ell(x, .3, 11, .1, .03, 1.5, m, {noLine: true})); }
    s.push(box(.1, .55, 9, 1.9, .98, 10.2, 'tx_fur', {noLine: true}), box(.05, .9, 4, .3, 1.0, 10, 'tx_fur', {noLine: true}), box(1.7, .9, 4, 1.95, 1.0, 10, 'tx_fur', {noLine: true}));
    return {w: 2, h: 1, solids: s, dims: {counter: 9, clear: 26}}; });
  // a salt-fish seller's (the coast): split fish hung on a line, salt barrels open, a tarred-canvas awning
  add('tx_saltstall', () => { const s = []; stallFrame(s, 'tarcloth', 'sail', 9); s.push(rod([.08, .4, 23], [1.92, .4, 23], .4, 'rope'));
    for (let i = 0; i < 6; i++) s.push(obox([.22 + i*.31, .4, 19.5], [1, 0, 0], [0, 1, 0], [0, 0, 1], 1.4, .3, 3.4, 'tx_fat', {noLine: true}));
    for (const x of [.4, 1.0, 1.6]){ barrel(s, x, .72, 0, .2, 9); s.push(cyl(x, .72, .17, 9, 9.6, 'pale', {noLine: true})); }
    return {w: 2, h: 1, solids: s, dims: {counter: 9, clear: 26}}; });

  /* ================================================================ the square: water, crosses, justice, music, statues */
  // a well-house: a little open stone house over the well, four piers, a slated or tiled roof, the winch and its bucket
  add('tx_wellhouse', (look) => { const s = [], c = 1; s.push(box(.05, .05, 0, 1.95, 1.95, 1.2, 'stone'), cyl(c, c, .5, 1.2, 9, 'stone', {cut: [cyl(c, c, .38, 3, 20, 'stone')]}), cyl(c, c, .4, 1, 4, 'dwater', {noShadow: true}));
    for (const [x, y] of [[.2, .2], [1.8, .2], [.2, 1.8], [1.8, 1.8]]) s.push(box(x - .14, y - .14, 1.2, x + .14, y + .14, 30, 'stone'));
    s.push(box(.02, .02, 30, 1.98, 1.98, 33, 'pale'), gable(-.12, -.12, 2.12, 2.12, 33, 46, look % 2 ? 'y' : 'x', look % 2 ? 'slate' : 'tile'));
    s.push(rod([.25, c, 22], [1.75, c, 22], 1.8, 'oak'), rod([1.75, c, 22], [1.75, c + .25, 18], .6, 'iron'), rod([c, c, 21], [c, c, 13], .35, 'rope', {noLine: true}), cyl(c, c, .12, 10, 13.5, 'oak'));
    return {w: 2, h: 2, solids: s, dims: {clear: 30}}; });
  // a town pump with its long trough: the pump's oak case at the head, the trough along the street, a step to stand on
  add('tx_pumptrough', (look) => { const s = []; s.push(box(.05, .2, 0, .5, .8, 31, 'oak'), gable(0, .15, .55, .85, 31, 35, 'y', 'wood'), rod([.27, .2, 27], [.27, -.05, 34], 1.1, 'iron'), sph(.27, -.06, 34.5, 1.4, 'iron'), rod([.5, .5, 22], [.72, .5, 18], 1.4, 'iron'));
    s.push(box(.55, .18, 0, 1.95, .82, 8, look % 2 ? 'stone' : 'rstone', {cut: [box(.65, .28, 2.5, 1.85, .72, 20, 'stone')]}), box(.65, .28, 0, 1.85, .72, 6.5, 'water', {noShadow: true, noLine: true}), box(.6, .82, 0, 1.9, .98, 2, 'stone'));
    return {w: 2, h: 1, solids: s}; });
  // a fountain with steps: three steps up all round to an octagonal basin, a pillar with a spout each way and a little
  // bowl on top, water falling
  add('tx_fountsteps', (look) => { const s = [], c = 1.5; s.push(prismN(c, c, 1.48, 0, 2, 'stone'), prismN(c, c, 1.3, 2, 4, 'stone'), prismN(c, c, 1.12, 4, 6, 'pale'), prismN(c, c, 1.0, 6, 12, 'pale', 8, {cut: [prismN(c, c, .86, 8, 20, 'pale')]}), prismN(c, c, .86, 6, 10.6, 'water', 8, {noShadow: true, noLine: true}));
    s.push(prismN(c, c, .22, 6, 26, 'pale'), cyl(c, c, .42, 24, 27, 'pale', {cut: [cyl(c, c, .34, 25.5, 30, 'pale')]}), cyl(c, c, .34, 24, 26.6, 'water', {noShadow: true, noLine: true}), cone(c, c, .1, .04, 27, 32, look % 2 ? 'bronze' : 'pale'));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2, x = c + Math.cos(a)*.24, y = c + Math.sin(a)*.24; s.push(sph(x, y, 18, 1.8, 'bronze'), rod([x, y, 17], [c + Math.cos(a)*.55, c + Math.sin(a)*.55, 11], .7, 'water', {noShadow: true, noLine: true})); }
    return {w: 3, h: 3, solids: s}; });
  // a market cross: three octagonal steps, a tall shaft from a carved socket, a lantern head and a cross
  add('tx_marketcross', (look) => { const s = [], c = 1; s.push(prismN(c, c, .98, 0, 2.2, 'stone', 8), prismN(c, c, .76, 2.2, 4.4, 'stone', 8), prismN(c, c, .54, 4.4, 6.6, 'stone', 8), box(.72, .72, 6.6, 1.28, 1.28, 11, 'pale'));
    s.push(prismN(c, c, .12, 11, 44, 'pale', 8), box(.84, .84, 44, 1.16, 1.16, 50, 'pale'), gable(.8, .8, 1.2, 1.2, 50, 53, 'x', 'pale'), box(c - .04, c - .04, 53, c + .04, c + .04, 60, 'pale'), box(c - .04, c - .15, 56, c + .04, c + .15, 58, 'pale'));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2; s.push(box(c + Math.cos(a)*.17 - .04, c + Math.sin(a)*.17 - .04, 45, c + Math.cos(a)*.17 + .04, c + Math.sin(a)*.17 + .04, 49, look % 2 ? 'gold' : 'stone', {noLine: true})); }
    return {w: 2, h: 2, solids: s}; });
  // a double pillory on a raised plank stage, a step up, its boards with three holes each
  add('tx_pillory2', () => { const s = []; s.push(box(.05, .1, 0, 1.95, .9, 5, 'oak'), box(.5, .9, 0, 1.5, 1.0, 2.4, 'oak'));
    for (const x of [.5, 1.5]){ s.push(box(x - .06, .44, 5, x + .06, .56, 33, 'oak'), box(x - .32, .45, 25, x + .32, .55, 29, 'oak'), box(x - .05, .43, 32, x + .05, .57, 35, 'oak')); for (const dx of [-.2, 0, .2]) s.push(cyl(x + dx, .56, .045, 26.2, 27.8, 'soot', {noLine: true})); }
    s.push(rod([.5, .5, 30], [1.5, .5, 30], .9, 'oak')); return {w: 2, h: 1, solids: s}; });
  // the stocks: a low bench and the leg boards, rotten cabbage thrown
  add('tx_stocks', () => { const s = []; s.push(box(.1, .2, 0, .9, .4, 6, 'oak'), box(.12, .6, 0, .18, .72, 11, 'oak'), box(.82, .6, 0, .88, .72, 11, 'oak'), box(.12, .62, 4, .88, .7, 10, 'oak'));
    for (const x of [.32, .68]) s.push(cyl(x, .72, .05, 6, 7.6, 'soot', {noLine: true})); s.push(sph(.5, .88, 1.4, 1.4, 'cabbage'), ell(.72, .9, 0, .08, .06, 1, 'tx_mud', {noLine: true}));
    return {w: 1, h: 1, solids: s}; });
  // a row of horse troughs: two long stone troughs end to end, iron hitching rings on posts behind
  add('tx_troughrow', (look) => { const s = []; for (const [x0, x1] of [[.05, 1.48], [1.52, 2.95]]) s.push(box(x0, .3, 0, x1, .85, 7.5, look % 2 ? 'rstone' : 'stone', {cut: [box(x0 + .1, .4, 2.5, x1 - .1, .75, 20, 'stone')]}), box(x0 + .1, .4, 0, x1 - .1, .75, 6, 'water', {noShadow: true, noLine: true}));
    for (const x of [.4, 1.5, 2.6]) s.push(box(x - .05, .08, 0, x + .05, .18, 14, 'oak'), cyl(x, .2, .07, 11, 12, 'iron', {cut: [cyl(x, .2, .05, 10, 13, 'iron')]}));
    return {w: 3, h: 1, solids: s}; });
  // a carter's wagon unloading: its tailboard down onto a plank, sacks and barrels coming off, a heap beside it
  add('tx_wagonunload', () => { const s = [];
    s.push(box(.2, .3, 9, 2.2, 1.5, 10.4, 'wood'), box(.2, .3, 10.4, 2.2, .38, 15, 'wood'), box(.2, 1.42, 10.4, 2.2, 1.5, 15, 'wood'), box(.2, .3, 10.4, .28, 1.5, 15, 'wood'));
    for (const x of [.6, 1.85]) for (const y of [.22, 1.58]) wheel(s, x, y, 5.4, 5.4, 'y');
    s.push(rod([.6, .2, 5.4], [.6, 1.6, 5.4], .7, 'iron'), rod([1.85, .2, 5.4], [1.85, 1.6, 5.4], .7, 'iron'), rod([.2, .9, 9], [0, .9, 3], .9, 'wood'));
    s.push(obox([2.5, .9, 5], [.86, 0, -.5], [0, 1, 0], [.5, 0, .86], .4*K, .5*K, .6, 'newwood'));
    for (let i = 0; i < 4; i++) sack(s, .5 + i*.32, .9, 10.4, i % 2 ? 'burlap' : 'sackcloth'); barrel(s, 1.75, .7, 10.4, .2, 8); barrel(s, 1.75, 1.1, 10.4, .2, 8);
    sack(s, 2.65, .3, 0); sack(s, 2.78, .55, 0, 'sackcloth'); sack(s, 2.7, .42, 5.5, 'burlap', .8); barrel(s, 2.65, 1.55, 0, .2, 8); crate(s, 2.4, 1.15, 0, 2.85, 1.42, 4);
    return {w: 3, h: 2, solids: s, dims: {bed: 10.4}}; });
  // a bandstand: an octagonal raised floor with steps, slim columns, a railing, a roof with a finial
  add('tx_bandstand', (look) => { const s = [], c = 1.5, R = 1.3, m = look % 2 ? 'iron' : 'green'; s.push(prismN(c, c, 1.46, 0, 6, 'stone'), prismN(c, c, 1.4, 6, 7, 'newwood'), box(1.1, 2.6, 0, 1.9, 3, 2.2, 'stone'), box(1.1, 2.45, 2.2, 1.9, 2.75, 4.2, 'stone'));
    for (let k = 0; k < 8; k++){ const a = (k + .5)/8*Math.PI*2, x = c + Math.cos(a)*R, y = c + Math.sin(a)*R, b = (k + 1.5)/8*Math.PI*2; s.push(cyl(x, y, .05, 7, 32, m)); if (k !== 1) s.push(rod([x, y, 12], [c + Math.cos(b)*R, c + Math.sin(b)*R, 12], .5, m)); }
    s.push(prismN(c, c, 1.42, 32, 34, 'cream'), cone(c, c, 1.6, .1, 34, 50, look % 2 ? 'slate' : 'verdigris'), cyl(c, c, .05, 50, 56, 'gold'), sph(c, c, 56, 1.4, 'gold'));
    for (let k = 0; k < 4; k++) s.push(box(.9 + (k % 2)*.9, 1.1 + (k >> 1)*.6, 7, 1.0 + (k % 2)*.9, 1.2 + (k >> 1)*.6, 13, 'iron', {noLine: true}));
    return {w: 3, h: 3, solids: s, dims: {clear: 25}}; });
  // a gallows-sign: an inn's sign hung from a gallows post, its painted board on a braced arm
  add('tx_gallowsign', (look) => { const s = []; s.push(box(.3, .3, 0, .7, .7, 3, 'stone'), box(.42, .42, 3, .58, .58, 44, 'oak'), box(.42, .42, 40, 1.0, .58, 43, 'oak'), rod([.5, .5, 30], [.95, .5, 41], .8, 'oak'));
    s.push(rod([.82, .5, 40], [.82, .5, 37], .2, 'iron'), box(.62, .47, 25, 1.0, .53, 37, 'oak'), box(.65, .53, 27, .97, .54, 35, ['red', 'navy', 'green', 'ochre'][look % 4], {noLine: true}), sph(.81, .545, 31, 1.6, 'gold', {noLine: true}));
    return {w: 1, h: 1, solids: s}; });
  // a statue group: a long plinth, a knight with a raised sword and a kneeling figure offering a wreath, bronze or stone
  add('tx_statuegroup', (look) => { const s = [], m = look % 2 ? 'bronze' : 'lime'; s.push(box(0, .1, 0, 2, 1.9, 3, 'stone'), box(.15, .25, 3, 1.85, 1.75, 6, 'stone'), box(.25, .4, 6, 1.75, 1.6, 18, 'pale'), box(.2, .35, 18, 1.8, 1.65, 20, 'stone'), box(.6, 1.6, 9, 1.4, 1.62, 14, 'bronze', {noLine: true}));
    s.push(rod([.7, 1.0, 20], [.68, 1.0, 29], 1.6, m), rod([.88, 1.0, 20], [.9, 1.0, 29], 1.6, m), ell(.79, 1.0, 33, .2, .14, 5.5, m), sph(.79, 1.02, 40.5, 2.2, m), cone(.79, 1.0, .22, .2, 27, 31, m));
    s.push(rod([.95, 1.0, 36], [1.05, .9, 43], 1, m), rod([1.05, .9, 43], [1.1, .8, 55], .5, m), rod([.6, 1.0, 36], [.55, 1.1, 30], 1, m), box(.45, 1.05, 24, .58, 1.3, 35, m));
    s.push(rod([1.35, .95, 20], [1.45, .8, 23], 1.5, m), rod([1.45, .8, 23], [1.5, 1.0, 20.5], 1.4, m), ell(1.38, 1.0, 27, .16, .12, 4.4, m), sph(1.32, 1.0, 32.5, 1.9, m), rod([1.3, 1.0, 29], [1.12, .95, 33], .9, m), cyl(1.08, .95, .11, 33, 34, 'tx_vine', {cut: [cyl(1.08, .95, .07, 32, 35, 'tx_vine')]}));
    return {w: 2, h: 2, solids: s}; });
  // a street shrine: a carved box-niche on a post, a saint's little figure, a candle and posies left in front
  add('tx_streetshrine', (look) => { const s = []; s.push(box(.35, .35, 0, .65, .65, 2, 'stone'), box(.43, .43, 2, .57, .57, 18, 'oak'), box(.28, .3, 18, .72, .72, 29, 'oak', {cut: [box(.32, .5, 19.5, .68, .8, 27.5, 'oak')]}), gable(.22, .25, .78, .78, 29, 33, 'x', look % 2 ? 'slate' : 'shingle'));
    s.push(cyl(.5, .48, .06, 19.5, 25, look % 2 ? 'navy' : 'cream'), sph(.5, .48, 26, 1, 'skin'), cyl(.62, .62, .025, 19.5, 21.5, 'cream', {noLine: true}), sph(.62, .62, 22.2, .5, 'fire', {noShadow: true, noLine: true}));
    flowers(s, .38, .62, 20, .06, 'tx_rose'); flowers(s, .4, .8, 1, .09); flowers(s, .62, .82, 1, .08, 'tx_rose'); return {w: 1, h: 1, solids: s}; });
  // a lantern shrine: a stone pillar, a little four-sided lantern house on top lit within, a cross over it
  add('tx_lanternshrine', (look) => { const s = []; s.push(box(.25, .25, 0, .75, .75, 3, 'stone'), box(.35, .35, 3, .65, .65, 24, look % 2 ? 'rstone' : 'stone'), box(.3, .3, 24, .7, .7, 26, 'stone'));
    for (const [x, y] of [[.33, .33], [.67, .33], [.33, .67], [.67, .67]]) s.push(box(x - .04, y - .04, 26, x + .04, y + .04, 33, 'stone')); s.push(box(.38, .38, 26, .62, .62, 33, 'fire', {noShadow: true, noLine: true}));
    s.push(cone(.5, .5, .32, .04, 33, 39, 'stone'), box(.47, .47, 39, .53, .53, 44, 'stone'), box(.47, .4, 41.5, .53, .6, 43, 'stone'));
    return {w: 1, h: 1, solids: s}; });
  // the crier's pillar: a round column pasted with bills and notices, a little conical cap
  add('tx_noticepillar', (look, sd) => { const s = []; s.push(cyl(.5, .5, .36, 0, 2, 'stone'), cyl(.5, .5, .3, 2, 30, look % 2 ? 'pale' : 'plaster'), cyl(.5, .5, .36, 30, 32, 'stone'), cone(.5, .5, .38, .05, 32, 40, look % 2 ? 'verdigris' : 'slate'), sph(.5, .5, 40.5, 1, 'iron'));
    for (let k = 0; k < 9; k++){ const a = hh(sd, k, 1)*Math.PI*2, z = 8 + hh(sd, k, 2)*18; s.push(obox([.5 + Math.cos(a)*.305, .5 + Math.sin(a)*.305, z], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], .15, 1.8, 2.8, ['cream', 'canvas', 'pale', 'tx_weld'][k % 4], {noLine: true})); }
    return {w: 1, h: 1, solids: s}; });
  // a mounting block: three stone steps up to a horse's back, worn hollow on the treads
  add('tx_mountblock', () => ({w: 1, h: 1, solids: [box(.15, .2, 0, .85, .85, 2.4, 'stone'), box(.15, .2, 2.4, .85, .62, 4.8, 'stone'), box(.15, .2, 4.8, .85, .4, 7.2, 'stone'), ell(.5, .7, 2.4, .18, .08, .4, 'dark', {noLine: true})]}));
  // the market bell: a bell in a timber frame under a little roof, its rope down to be rung at the opening of the market
  add('tx_marketbell', () => { const s = []; s.push(box(.2, .3, 0, .8, .7, 2, 'stone'), box(.25, .45, 2, .33, .55, 36, 'oak'), box(.67, .45, 2, .75, .55, 36, 'oak'), box(.2, .42, 34, .8, .58, 36.5, 'oak'), gable(.15, .32, .85, .68, 36.5, 41, 'x', 'wood'));
    s.push(rod([.5, .5, 34], [.5, .5, 32], .4, 'iron'), cone(.5, .5, .08, .17, 26, 32, 'bronze'), cyl(.5, .5, .17, 25.4, 26, 'bronze'), rod([.5, .52, 26], [.55, .6, 6], .25, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; });
  // the standard measures: a stone block with the town's bushel, peck and gallon cut into its top, an iron ell let into its face
  add('tx_measures', () => ({w: 1, h: 1, solids: [box(.1, .2, 0, .9, .8, 12, 'stone', {cut: [cyl(.3, .5, .14, 8, 14, 'stone'), cyl(.58, .45, .1, 9, 14, 'stone'), cyl(.78, .55, .06, 10, 14, 'stone')]}), box(.12, .79, 6, .88, .81, 7, 'iron', {noLine: true}), box(.1, .2, 12, .9, .26, 12.6, 'stone')]}));
  // a preaching cross: an open stone pulpit up a few steps, its six-sided parapet, a tall cross behind (by a temple)
  add('tx_preachcross', () => { const s = [], c = 1; s.push(prismN(c, c, .98, 0, 2.4, 'stone', 6), prismN(c, c, .84, 2.4, 9, 'stone', 6), prismN(c, c, .84, 9, 15, 'pale', 6, {cut: [prismN(c, c, .7, 11, 20, 'pale', 6)]}), box(.7, 1.6, 0, 1.3, 2, 3, 'stone'), box(.75, 1.5, 3, 1.25, 1.75, 6, 'stone'));
    s.push(box(c - .06, .25, 9, c + .06, .37, 44, 'pale'), box(c - .25, .25, 36, c + .25, .37, 38.5, 'pale'), obox([c, 1.1, 15.6], [1, 0, 0], [0, .9, .43], [0, -.43, .9], .3*K, .2*K, .5, 'oak'));
    return {w: 2, h: 2, solids: s}; });
  // a memorial obelisk on a stepped base, a bronze plaque on its face
  add('tx_obelisk', (look) => ({w: 1, h: 1, solids: [box(.08, .08, 0, .92, .92, 2.4, 'stone'), box(.18, .18, 2.4, .82, .82, 5, 'pale'), obox([.5, .5, 22], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .2*K, 17, look % 2 ? 'marble' : 'pale'), cone(.5, .5, .28, .02, 39, 45, look % 2 ? 'marble' : 'pale'), box(.4, .69, 8, .6, .71, 12, 'bronze', {noLine: true})]}));
  // a sundial on a turned pedestal, its bronze gnomon
  add('tx_sundial', () => ({w: 1, h: 1, solids: [prismN(.5, .5, .3, 0, 2, 'stone', 8), cyl(.5, .5, .1, 2, 11, 'pale'), cyl(.5, .5, .14, 8, 9, 'pale'), cyl(.5, .5, .25, 11, 12.4, 'pale'), cyl(.5, .5, .22, 12.4, 12.7, 'bronze', {noLine: true}), obox([.5, .5, 13.8], [0, 1, 0], [1, 0, 0], [0, 0, 1], 2.8, .2, 1.4, 'bronze')]}));
  // a bird bath: a shallow stone bowl on a pillar, a sparrow on the rim
  add('tx_birdbath', () => ({w: 1, h: 1, solids: [cyl(.5, .5, .2, 0, 1.4, 'stone'), cone(.5, .5, .1, .07, 1.4, 8, 'stone'), cone(.5, .5, .1, .3, 8, 10, 'stone', {cut: [cone(.5, .5, .02, .26, 9, 11, 'stone')]}), cyl(.5, .5, .24, 8.8, 9.4, 'water', {noShadow: true, noLine: true}), ell(.74, .55, 10.6, .05, .03, .9, 'chestnut', {noLine: true})]}));
  // a wall fountain: a lion's mask in a stone back-slab spouting into a half-round basin (stood against a wall, +y out)
  add('tx_wallfount', (look) => { const s = []; s.push(box(.1, .02, 0, .9, .22, 30, look % 2 ? 'rstone' : 'stone'), gable(.05, 0, .95, .26, 30, 34, 'x', 'stone'), box(.08, .2, 0, .92, .85, 8, 'stone', {cut: [box(.18, .25, 3, .82, .75, 20, 'stone')]}), box(.18, .25, 0, .82, .75, 6.6, 'water', {noShadow: true, noLine: true}));
    s.push(sph(.5, .24, 20, 2.6, 'bronze'), rod([.5, .3, 19], [.5, .45, 8], .5, 'water', {noShadow: true, noLine: true}));
    return {w: 1, h: 1, solids: s}; });

  /* ================================================================ greens, gardens, yards: arbours, tables, play */
  // a tree with a round bench about its trunk (2x2), eight seat boards on legs
  add('tx_treebench', (look) => { const s = [], c = 1; tree(s, c, c, .9, 62, look % 2 ? 'oakleaf' : 'birchleaf');
    s.push(prismN(c, c, .42, 6, 7.2, 'oak', 8, {cut: [prismN(c, c, .22, 0, 9, 'oak', 8)]})); for (let k = 0; k < 8; k++){ const a = (k + .5)/8*Math.PI*2; s.push(box(c + Math.cos(a)*.33 - .03, c + Math.sin(a)*.33 - .03, 0, c + Math.cos(a)*.33 + .03, c + Math.sin(a)*.33 + .03, 6, 'oak')); }
    return {w: 2, h: 2, solids: s, dims: {seat: 7.2}}; });
  // a vine pergola over a bench: four posts, beams and laths, the vine heavy over them
  add('tx_pergola', (look) => { const s = []; posts(s, [[.1, .15], [1.9, .15], [.1, .85], [1.9, .85]], 0, 28, .05, 'oak');
    for (const y of [.15, .85]) s.push(box(-.05, y - .04, 28, 2.05, y + .04, 30, 'oak')); for (let k = 0; k < 7; k++) s.push(box(.05 + k*.3, .0, 30, .1 + k*.3, 1.0, 31, 'oak', {noLine: true}));
    for (let k = 0; k < 9; k++) s.push(ell(.1 + k*.23, .3 + (k % 3)*.2, 31.5, .2, .22, 2.6, look % 2 || k % 3 ? 'tx_vine' : 'wblossom', {noLine: true})); for (const x of [.1, 1.9]) s.push(cone(x, .15, .1, .06, 4, 28, 'tx_vine', {noLine: true}));
    bench(s, .3, 1.7, .3, .55); s.push(box(.3, .25, 7.2, 1.7, .3, 13, 'oak'));
    return {w: 2, h: 1, solids: s, dims: {seat: 7.2}}; });
  // a garden arbour: an arched trellis of hoops, climbing roses, a little bench under it
  add('tx_arbour', () => { const s = []; for (let k = 0; k <= 8; k++){ const a = k/8*Math.PI, x = 1 - Math.cos(a)*.85, z = 18 + Math.sin(a)*14; s.push(rod([x, .15, k ? z : 0], [x, .85, k ? z : 0], .5, 'wood')); }
    for (const y of [.15, .85]) for (const x of [.15, 1.85]) s.push(box(x - .03, y - .03, 0, x + .03, y + .03, 18, 'wood'));
    for (let k = 0; k < 12; k++){ const a = (k + .5)/12*Math.PI, x = 1 - Math.cos(a)*.85; s.push(ell(x, .15 + (k % 2)*.7, 17 + Math.sin(a)*14, .12, .1, 2.4, k % 3 ? 'tx_vine' : 'tx_rose', {noLine: true})); }
    bench(s, .45, 1.55, .3, .55); s.push(box(.45, .25, 7.2, 1.55, .29, 12, 'wood'));
    return {w: 2, h: 1, solids: s, dims: {seat: 7.2}}; });
  // a round garden gazebo: six posts, a lattice dome grown over with leaves, a ring bench within
  add('tx_gazebo', (look) => { const s = [], c = 1; s.push(prismN(c, c, .96, 0, 1.4, 'stone', 6));
    for (let k = 0; k < 6; k++){ const a = (k + .5)/6*Math.PI*2; if (k !== 1) s.push(box(c + Math.cos(a)*.6 - .04, c + Math.sin(a)*.6 - .04, 6, c + Math.cos(a)*.6 + .04, c + Math.sin(a)*.6 + .04, 7.2, 'oak')); s.push(cyl(c + Math.cos(a)*.86, c + Math.sin(a)*.86, .05, 1.4, 30, 'wood')); }
    s.push(prismN(c, c, .7, 5.2, 6, 'oak', 6, {cut: [prismN(c, c, .5, 0, 10, 'oak', 6)]}), prismN(c, c, .94, 30, 31.5, 'wood', 6), cone(c, c, .96, .1, 31.5, 46, look % 2 ? 'tx_vine' : 'leafshingle'), sph(c, c, 47, 1.4, 'gold'));
    for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; s.push(ell(c + Math.cos(a)*.86, c + Math.sin(a)*.86, 14 + (k % 3)*4, .12, .12, 6, 'tx_vine', {noLine: true})); }
    return {w: 2, h: 2, solids: s, dims: {clear: 28, seat: 7.2}}; });
  // a beer garden: a broad tree, two trestle tables with their benches under it, tankards and a jug, a cask on a stand
  add('tx_beergarden', (look) => { const s = []; tree(s, 1.5, .55, 1.3, 70, look % 2 ? 'oakleaf' : 'birchleaf');
    for (const x0 of [.15, 1.6]){ s.push(box(x0, 1.3, 10, x0 + 1.25, 1.85, 11.2, 'newwood')); posts(s, [[x0 + .12, 1.4], [x0 + 1.13, 1.4], [x0 + .12, 1.75], [x0 + 1.13, 1.75]], 0, 10, .03, 'oak'); bench(s, x0, x0 + 1.25, 1.05, 1.22, 'oak'); bench(s, x0, x0 + 1.25, 1.92, 2.08, 'oak');
      for (let i = 0; i < 3; i++) s.push(cyl(x0 + .25 + i*.38, 1.55 + (i % 2)*.12, .05, 11.2, 13, 'pale')); s.push(cyl(x0 + .6, 1.6, .07, 11.2, 14, 'clay')); }
    s.push(box(2.55, 2.3, 0, 2.95, 2.9, 4, 'oak')); lying(s, 2.55, 2.95, 2.6, 4, .2); s.push(rod([2.95, 2.6, 7], [3.0, 2.62, 6.4], .4, 'brass'));
    return {w: 3, h: 3, solids: s}; });
  // an ale bench: a trestle table and its two benches, tankards and a candle in a jar
  add('tx_alebench', () => { const s = []; s.push(box(.15, .75, 10, 1.85, 1.25, 11.2, 'oak')); posts(s, [[.25, .85], [1.75, .85], [.25, 1.15], [1.75, 1.15]], 0, 10, .035, 'oak');
    bench(s, .15, 1.85, .4, .6); bench(s, .15, 1.85, 1.4, 1.6); for (let i = 0; i < 4; i++) s.push(cyl(.35 + i*.42, .88 + (i % 2)*.22, .05, 11.2, 13, 'pale')); s.push(cyl(1, 1, .05, 11.2, 13.4, 'lampglass'), sph(1, 1, 13.9, .5, 'fire', {noShadow: true, noLine: true}));
    return {w: 2, h: 2, solids: s, dims: {seat: 7.2}}; });
  // a skittle alley: a plank run between low kerbs, nine pins set at the far end, two cheeses (the throwing pieces)
  add('tx_skittles', () => { const s = []; s.push(box(.0, .25, 0, 3, .75, .8, 'newwood'), box(0, .18, 0, 3, .25, 2.4, 'oak'), box(0, .75, 0, 3, .82, 2.4, 'oak'), box(2.7, .18, 0, 3, .82, 6, 'oak'));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++){ const x = 2.25 + r*.13, y = .36 + c*.14; s.push(cyl(x, y, .03, .8, 4, 'pale'), sph(x, y, 4.6, .8, 'pale')); }
    s.push(cyl(.3, .5, .1, .8, 2, 'oak'), cyl(.55, .4, .1, 0, 1.2, 'oak')); return {w: 3, h: 1, solids: s}; });
  // a quoits pitch: two clay beds with an iron pin in each, the iron rings lying about
  add('tx_quoits', () => { const s = []; for (const x of [.4, 1.6]){ s.push(cyl(x, .5, .32, 0, .6, 'clay'), cyl(x, .5, .02, .6, 3, 'iron')); }
    for (const [x, y] of [[.5, .55], [1.45, .4], [1.7, .62], [.9, .6]]) s.push(cyl(x, y, .09, .4, 1, 'iron', {cut: [cyl(x, y, .065, 0, 2, 'iron')]}));
    return {w: 2, h: 1, solids: s}; });
  // a stone garden table with two stools
  add('tx_stonetable', () => ({w: 1, h: 1, solids: [cyl(.5, .5, .1, 0, 9.5, 'stone'), cyl(.5, .5, .32, 9.5, 11, 'pale'), cyl(.15, .5, .1, 0, 6.4, 'stone'), cyl(.85, .5, .1, 0, 6.4, 'stone')]}));
  // a square planter box with a clipped bay tree
  add('tx_planterbay', (look) => ({w: 1, h: 1, solids: [box(.25, .25, 0, .75, .75, 6, look % 2 ? 'oak' : 'stone'), box(.22, .22, 6, .78, .78, 7, look % 2 ? 'oak' : 'stone'), box(.28, .28, 6, .72, .72, 6.8, 'earth', {noLine: true}), cyl(.5, .5, .03, 6, 18, 'bark'), sph(.5, .5, 22, 4.6, 'yew')]}));
  // a dovecote tower: a round stone tower, rows of nesting holes and ledges, a conical roof with a glover (a little lantern), doves about
  add('tx_dovetower', (look) => { const s = [], c = 1; s.push(cyl(c, c, .78, 0, 4, 'stone'), cyl(c, c, .7, 4, 40, look % 2 ? 'plaster' : 'stone'), cyl(c, c, .76, 21, 22.4, 'pale'), cyl(c, c, .76, 34, 35.4, 'pale'));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++){ const a = k/10*Math.PI*2 + r*.3, z = 24 + r*3.4; s.push(box(c + Math.cos(a)*.69 - .03, c + Math.sin(a)*.69 - .03, z, c + Math.cos(a)*.69 + .03, c + Math.sin(a)*.69 + .03, z + 1.6, 'soot', {noLine: true})); }
    s.push(box(c - .15, c + .66, 0, c + .15, c + .72, 12, 'oak'), cone(c, c, .86, .2, 40, 54, look % 2 ? 'tile' : 'slate'), cyl(c, c, .16, 54, 58, 'oak'), cone(c, c, .22, .02, 58, 62, 'slate'));
    for (const [x, y, z] of [[.4, 1.6, 35.6], [1.5, 1.7, 22.6], [1.75, .9, 35.6], [.9, .3, 62]]) s.push(ell(x, y, z + .8, .05, .035, .9, 'tx_dove', {noLine: true}));
    return {w: 2, h: 2, solids: s}; });
  // a dovecote on a post: a little gabled house of nesting holes on a tall pole
  add('tx_dovepost', () => { const s = []; s.push(box(.42, .42, 0, .58, .58, 30, 'oak'), box(.2, .25, 30, .8, .75, 38, 'cream'), gable(.15, .2, .85, .8, 38, 43, 'x', 'tile'));
    for (const [x, z] of [[.33, 32], [.5, 34.5], [.67, 32]]) s.push(box(x - .05, .745, z, x + .05, .755, z + 1.6, 'soot', {noLine: true}), box(x - .07, .75, z - .4, x + .07, .82, z, 'wood', {noLine: true}));
    s.push(ell(.3, .8, 30.8, .05, .035, .9, 'tx_dove', {noLine: true}), ell(.6, .5, 43.6, .05, .035, .9, 'tx_dove', {noLine: true})); return {w: 1, h: 1, solids: s}; });
  // a laundry yard: two pairs of posts and two lines of washing (sheets, shirts), a tub and a basket of pegged things
  add('tx_laundry', (look, sd) => { const s = []; for (const x of [.1, 2.9]) s.push(box(x - .04, .45, 0, x + .04, .55, 25, 'wood'), box(x - .04, .2, 22, x + .04, .8, 23.2, 'wood'));
    for (const y of [.3, .7]){ s.push(rod([.1, y, 22.6], [2.9, y, 22], .2, 'rope', {noLine: true})); let x = .3; for (let k = 0; x < 2.6; k++){ const w = .25 + hh(sd, k + y*10, 1)*.3, d = 6 + hh(sd, k + y*10, 2)*7, m = ['canvas', 'cream', cloth(look, k), 'pale', 'tx_indigo'][(k + (y > .5 ? 2 : 0)) % 5]; s.push(box(x, y - .01, 22 - d, x + w, y + .01, 22.3, m, {noLine: true})); x += w + .08 + hh(sd, k, 3)*.1; } }
    s.push(cyl(.5, .85, .2, 0, 4, 'oak', {cut: [cyl(.5, .85, .17, 1, 8, 'oak')]}), cyl(.5, .85, .17, 0, 3, 'water', {noShadow: true, noLine: true}), ell(2.4, .88, 1.5, .2, .1, 2, 'willow'), ell(2.4, .88, 3, .15, .07, .8, 'cream', {noLine: true}));
    return {w: 3, h: 1, solids: s}; });
  // a wood shed: an open-fronted lean-to of boards on posts, logs stacked inside, a chopping block and an axe before it
  add('tx_woodshed', (look) => { const s = []; s.push(box(.05, .05, 0, 1.95, .12, 22, 'wood'), box(.05, .05, 0, .12, .9, 20, 'wood'), box(1.88, .05, 0, 1.95, .9, 20, 'wood'), pent(-.05, -.02, 2.05, 1.0, 24, 19, 'y', look % 2 ? 'slate' : 'shingle'));
    for (let r = 0; r < 5; r++) for (let k = 0; k < 8; k++) s.push(rod([.18 + k*.21 + (r % 2)*.1, .14, 1.5 + r*2.8], [.18 + k*.21 + (r % 2)*.1, .72, 1.5 + r*2.8], 1.35, k % 3 ? 'bark' : 'wood'));
    s.push(cyl(1.6, .93, .1, 0, 3.5, 'bark'), rod([1.55, .93, 3.5], [1.4, .98, 7], .3, 'wood'), box(1.36, .92, 6, 1.45, 1.0, 7.4, 'iron'));
    return {w: 2, h: 1, solids: s}; });
  // a hen house: a little gabled house on legs, a ramp down, a wattle run beside it with straw
  add('tx_henhouse', () => { const s = []; posts(s, [[.15, .2], [.85, .2], [.15, .8], [.85, .8]], 0, 6, .04, 'wood'); s.push(box(.1, .15, 6, .9, .85, 16, 'wood'), gable(.05, .1, .95, .9, 16, 22, 'x', 'thatch'), box(.4, .85, 7, .6, .87, 11, 'soot', {noLine: true}));
    s.push(obox([.5, 1.0, 3.5], [1, 0, 0], [0, .8, -.6], [0, .6, .8], .1*K, .2*K, .4, 'wood'));
    for (let k = 0; k <= 6; k++){ const x = 1.05 + k*.15; s.push(box(x - .015, .1, 0, x + .015, .14, 6, 'osier'), box(x - .015, .86, 0, x + .015, .9, 6, 'osier')); } s.push(box(1.03, .1, 3, 1.97, .14, 4.4, 'osier'), box(1.03, .86, 3, 1.97, .9, 4.4, 'osier'), box(1.93, .1, 0, 1.97, .9, 6, 'osier'));
    s.push(ell(1.5, .5, 0, .3, .25, .5, 'straw', {noLine: true}), ell(1.35, .45, 1.4, .07, .05, 1.3, 'tx_feath'), ell(1.65, .6, 1.4, .07, .05, 1.3, 'chestnut'));
    return {w: 2, h: 1, solids: s}; });
  // a pig sty: a low ragged dry-stone pen, a roofed sleeping corner, mud, a trough and the pig
  add('tx_pigsty', (look, sd) => { const s = []; for (let k = 0; k < 8; k++){ const x0 = k*.25, z = 6 - hh(sd, k, 1)*1.6; s.push(box(x0, .0, 0, x0 + .26, .18, z, k % 2 ? 'rstone' : 'rstone2'), box(x0, 1.82, 0, x0 + .26, 2, z - .5, k % 2 ? 'rstone2' : 'rstone')); }
    for (let k = 0; k < 7; k++){ const y0 = .18 + k*.235, z = 5.8 - hh(sd, k, 2)*1.6; s.push(box(0, y0, 0, .18, y0 + .24, z, 'rstone'), k === 3 ? null : box(1.82, y0, 0, 2, y0 + .24, z, 'rstone2')); }
    s.push(box(.18, .18, 0, .9, .9, 14, 'rstone'), pent(.1, .1, 1.0, 1.0, 18, 14, 'y', 'thatch'), ell(1.2, 1.2, 0, .5, .45, .4, 'tx_mud', {noLine: true}), box(1.3, .3, 0, 1.75, .5, 3, 'wood', {cut: [box(1.35, .34, 1, 1.7, .46, 5, 'wood')]}));
    s.push(ell(1.1, 1.35, 4.2, .26, .14, 3.6, 'tx_pig'), sph(1.38, 1.38, 4.6, 2.1, 'tx_pig'), ell(1.5, 1.4, 4.2, .05, .05, 1, 'tx_pig'));
    return {w: 2, h: 2, solids: s.filter(Boolean)}; });
  // a vegetable garden: raised beds edged with boards, cabbages and leeks in rows, a wigwam of bean poles, a watering can
  add('tx_vegbeds', () => { const s = []; for (const [x0, y0] of [[.1, .1], [1.05, .1], [.1, 1.05]]){ s.push(box(x0, y0, 0, x0 + .85, y0 + .85, 2.4, 'wood'), box(x0 + .05, y0 + .05, 0, x0 + .8, y0 + .8, 2.6, 'earth', {noLine: true}));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.push((i + j + x0*10) % 2 ? sph(x0 + .2 + i*.22, y0 + .2 + j*.22, 4, 2, 'cabbage') : cone(x0 + .2 + i*.22, y0 + .2 + j*.22, .04, .01, 2.6, 7, 'tx_vine', {noLine: true})); }
    for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; s.push(rod([1.5 + Math.cos(a)*.3, 1.5 + Math.sin(a)*.3, 0], [1.5, 1.5, 28], .4, 'wood'), cone(1.5 + Math.cos(a)*.22, 1.5 + Math.sin(a)*.22, .07, .02, 2, 20, 'tx_vine', {noLine: true})); }
    s.push(cyl(1.85, 1.1, .07, 0, 3.4, 'iron'), rod([1.85, 1.1, 2.4], [1.98, 1.2, 4.4], .4, 'iron'));
    return {w: 2, h: 2, solids: s}; });
  // herb beds: two wattle-edged beds of herbs, lavender and sage, a stone path between
  add('tx_herbbeds', () => { const s = []; for (const x0 of [.05, 1.1]){ s.push(box(x0, .1, 0, x0 + .85, .9, 2.6, 'osier'), box(x0 + .04, .14, 0, x0 + .81, .86, 2.8, 'earth', {noLine: true}));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.push(ell(x0 + .16 + i*.27, .26 + j*.25, 4.2, .1, .09, 2.2, (i + j) % 3 === 0 ? 'purple' : (i + j) % 3 === 1 ? 'olive' : 'tx_vine', {noLine: true})); }
    for (let k = 0; k < 3; k++) s.push(box(.92, .15 + k*.28, 0, 1.08, .35 + k*.28, .6, 'stone'));
    return {w: 2, h: 1, solids: s}; });
  // bee skeps on their bench: three straw skeps on a plank shelf under a little pent roof
  add('tx_beeskeps', () => { const s = []; posts(s, [[.1, .2], [1.9, .2], [.1, .8], [1.9, .8]], 0, 20, .04, 'oak'); s.push(box(.05, .15, 7, 1.95, .85, 8.2, 'oak'), pent(-.05, .05, 2.05, .95, 21, 18, 'y', 'thatch'));
    for (const x of [.4, 1, 1.6]){ for (let r = 0; r < 4; r++) s.push(cyl(x, .5, .26 - r*.05, 8.2 + r*2, 10.2 + r*2, 'straw')); s.push(sph(x, .5, 16.4, 1.4, 'straw'), box(x - .04, .74, 8.2, x + .04, .77, 9.2, 'soot', {noLine: true})); }
    return {w: 2, h: 1, solids: s}; });
  // a wash-house (a lavoir): a stone basin under a roof on posts, sloped washing stones at its edge, a tub and a beater
  add('tx_washhouse', (look) => { const s = []; s.push(box(.1, .25, 0, 1.9, 1.75, 6, 'stone', {cut: [box(.3, .45, 2, 1.7, 1.55, 20, 'stone')]}), box(.3, .45, 0, 1.7, 1.55, 4.6, 'water', {noShadow: true, noLine: true}));
    for (const y of [.45, 1.55]) s.push(obox([1, y + (y < 1 ? -.08 : .08), 6.2], [1, 0, 0], [0, .9, y < 1 ? .44 : -.44], [0, y < 1 ? -.44 : .44, .9], .7*K, .1*K, .6, 'pale'));
    posts(s, [[.08, .08], [1.92, .08], [.08, 1.92], [1.92, 1.92]], 0, 30, .07, 'oak'); s.push(gable(-.12, -.12, 2.12, 2.12, 30, 42, 'x', look % 2 ? 'tile' : 'slate'));
    s.push(cyl(.25, 1.95, .14, 0, 4.4, 'oak'), ell(.25, 1.95, 4.8, .1, .1, 1.2, 'canvas', {noLine: true}), rod([1.75, 1.85, 0], [1.85, 1.95, 9], .6, 'wood'));
    return {w: 2, h: 2, solids: s, dims: {clear: 30}}; });
  // a staddle granary: a little boarded bin up on mushroom stones (so no rat climbs in), its steps set apart
  add('tx_staddlebin', () => { const s = []; for (const [x, y] of [[.2, .2], [.8, .2], [.2, .8], [.8, .8]]) s.push(cone(x, y, .07, .05, 0, 6, 'stone'), cyl(x, y, .12, 6, 7.2, 'stone'));
    s.push(box(.1, .1, 7.2, .9, .9, 21, 'wood'), gable(.04, .04, .96, .96, 21, 28, 'x', 'thatch'), box(.45, .9, 9, .65, .92, 17, 'oak', {noLine: true})); return {w: 1, h: 1, solids: s}; });
  // a cart shed: an open-fronted shed of boards, a farm cart standing inside with its shafts up
  add('tx_cartshed', (look) => { const s = []; s.push(box(.05, .05, 0, 1.95, .14, 26, 'wood'), box(.05, .05, 0, .14, 1.9, 24, 'wood'), box(1.86, .05, 0, 1.95, 1.9, 24, 'wood'), posts(s, [[.1, 1.85], [1.9, 1.85]], 0, 24, .05), pent(-.06, -.04, 2.06, 2.04, 30, 23, 'y', look % 2 ? 'thatch' : 'shingle'));
    s.push(box(.4, .4, 8, 1.6, 1.4, 9.2, 'wood'), box(.4, .4, 9.2, 1.6, .46, 13, 'wood'), box(.4, 1.34, 9.2, 1.6, 1.4, 13, 'wood')); wheel(s, .32, .9, 6, 6, 'x'); wheel(s, 1.68, .9, 6, 6, 'x');
    s.push(rod([.7, 1.4, 9], [.7, 1.75, 20], .7, 'wood'), rod([1.3, 1.4, 9], [1.3, 1.75, 20], .7, 'wood'));
    return {w: 2, h: 2, solids: s.filter(q => q && q.bb)}; });
  // a cask rack: two tiers of barrels lying in a timber cradle, a funnel and a mallet on top
  add('tx_caskrack', () => { const s = []; for (const y of [.2, .8]) s.push(box(.05, y - .05, 0, 1.95, y + .05, 2, 'oak'), box(.05, y - .05, 8.6, 1.95, y + .05, 10, 'oak')); posts(s, [[.08, .2], [1.92, .2], [.08, .8], [1.92, .8]], 0, 16, .04, 'oak');
    for (const z of [2, 10]) for (const x of [.3, .8, 1.3, 1.7]) if (!(z === 10 && x === 1.7)) s.push(...(() => { const t = []; const R = .19; t.push(rod([x, .1, z + R*K], [x, .9, z + R*K], R*K*.92, 'oak'), rod([x, .35, z + R*K], [x, .65, z + R*K], R*K, 'oak'), rod([x, .2, z + R*K], [x, .24, z + R*K], R*K*.96, 'iron', {noLine: true}), rod([x, .76, z + R*K], [x, .8, z + R*K], R*K*.96, 'iron', {noLine: true})); return t; })());
    s.push(cone(1.7, .5, .02, .08, 18, 20, 'tx_copper')); return {w: 2, h: 1, solids: s}; });
  // fire buckets: a post with leather buckets hung on pegs, a long fire hook leant against it
  add('tx_firebuckets', () => { const s = []; s.push(box(.42, .3, 0, .58, .42, 32, 'oak'), box(.2, .4, 20, .8, .46, 23, 'oak')); for (const x of [.28, .5, .72]) s.push(cone(x, .55, .06, .08, 13, 19.5, 'leather'), rod([x, .5, 21], [x, .55, 19.5], .2, 'rope', {noLine: true}));
    s.push(rod([.15, .7, 0], [.38, .35, 34], .5, 'wood'), rod([.38, .35, 34], [.32, .3, 36.5], .4, 'iron'), box(.4, .42, 26, .6, .44, 30, 'red', {noLine: true})); return {w: 1, h: 1, solids: s}; });
  // a hitching post: a turned oak post with an iron ring, a pail of water beside it
  add('tx_hitchpost', () => ({w: 1, h: 1, solids: [box(.4, .4, 0, .6, .6, 14, 'oak'), sph(.5, .5, 15, 1.8, 'oak'), cyl(.5, .62, .07, 11, 12, 'iron', {cut: [cyl(.5, .62, .05, 10, 13, 'iron')]}), cone(.75, .72, .09, .11, 0, 4, 'oak'), cyl(.75, .72, .09, 3, 3.6, 'water', {noShadow: true, noLine: true})]}));
  // a water butt: a great cask stood on a brick stand, a brass tap, a dipper on its lid
  add('tx_waterbutt', () => { const s = []; s.push(box(.2, .2, 0, .8, .8, 4, 'brick')); barrel(s, .5, .5, 4, .3, 14); s.push(cyl(.5, .5, .28, 18, 18.8, 'wood'), rod([.5, .78, 6.5], [.5, .86, 6.5], .5, 'brass'), rod([.4, .5, 19.5], [.75, .55, 19], .4, 'wood'), cone(.5, .92, .07, .08, 0, 3, 'oak'));
    return {w: 1, h: 1, solids: s}; });
  // a sack truck: a two-wheeled porter's barrow tipped back, three sacks on it
  add('tx_sacktruck', () => { const s = []; wheel(s, .25, .55, 2.4, 2.4, 'x'); wheel(s, .75, .55, 2.4, 2.4, 'x'); s.push(rod([.32, .5, 1.5], [.32, .25, 20], .5, 'iron'), rod([.68, .5, 1.5], [.68, .25, 20], .5, 'iron'), box(.28, .5, 1, .72, .7, 1.6, 'iron'));
    sack(s, .5, .52, 1.6, 'burlap'); sack(s, .5, .44, 8.4, 'sackcloth'); sack(s, .5, .36, 15, 'burlap', .8); return {w: 1, h: 1, solids: s}; });
  // crates under a tarpaulin roped down, a corner turned back
  add('tx_tarpcrates', () => { const s = []; crate(s, .12, .15, 0, .58, .6, 8); crate(s, .52, .2, 0, .9, .85, 6); crate(s, .18, .55, 0, .5, .88, 5); crate(s, .2, .2, 8, .52, .55, 13);
    s.push(box(.1, .13, 13, .56, .62, 13.6, 'tarcloth'), box(.08, .11, 4, .6, .14, 13.6, 'tarcloth', {noLine: true}), box(.5, .18, 6, .92, .87, 6.6, 'tarcloth'), rod([.1, .38, 13.8], [.6, .38, 13.8], .3, 'rope', {noLine: true}), rod([.7, .18, 6.8], [.7, .88, 6.8], .3, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; });
  // bollards and chain: two cast-iron bollards with a chain swagged between them (a lane kept from carts)
  add('tx_bollards', () => { const s = []; for (const x of [.15, .85]) s.push(cyl(x, .5, .09, 0, 7, 'iron'), sph(x, .5, 7.6, 1.9, 'iron'), cyl(x, .5, .11, 0, 1, 'iron')); for (let k = 0; k < 7; k++){ const x = .2 + k*.1, z = 6 - Math.sin(k/6*Math.PI)*2.4; s.push(sph(x, .5, z, .45, 'iron', {noLine: true})); }
    return {w: 1, h: 1, solids: s}; });
  // a knife-grinder's barrow: a treadle wheel, the grindstone in a trough of water, a pole of knives
  add('tx_grinderbarrow', () => { const s = []; wheel(s, .2, .5, 4, 4, 'x'); s.push(box(.25, .3, 4, .85, .7, 5.5, 'wood'), box(.45, .38, 5.5, .75, .62, 8, 'wood', {cut: [box(.5, .42, 6.5, .7, .58, 10, 'wood')]}), rod([.6, .44, 10.5], [.6, .56, 10.5], 3.2, 'stone'), rod([.6, .4, 10.5], [.6, .62, 10.5], .5, 'iron'));
    s.push(rod([.85, .5, 5], [.98, .5, 0], .5, 'wood'), rod([.3, .35, 5.5], [.3, .35, 18], .4, 'wood'), ...[0, 1, 2].map(k => box(.28, .36, 13 + k*1.6, .4, .38, 13.6 + k*1.6, 'steel', {noLine: true})));
    return {w: 1, h: 1, solids: s}; });
  // a sandwich board: an A-frame chalked with the day's prices before a shop
  add('tx_aboard', (look) => ({w: 1, h: 1, solids: [obox([.5, .4, 7], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .28*K, .3, 7.4, 'oak'), obox([.5, .6, 7], [1, 0, 0], [0, .94, -.34], [0, .34, .94], .28*K, .3, 7.4, 'oak'), obox([.5, .63, 7.4], [1, 0, 0], [0, .94, -.34], [0, .34, .94], .22*K, .1, 5.6, look % 2 ? 'black' : 'soot', {noLine: true}), obox([.5, .64, 9], [1, 0, 0], [0, .94, -.34], [0, .34, .94], .14*K, .1, .4, 'cream', {noLine: true}), obox([.5, .655, 6.5], [1, 0, 0], [0, .94, -.34], [0, .34, .94], .1*K, .1, .4, 'cream', {noLine: true})]}));
  // a flower seller's handcart: a cart heaped with buckets of blooms, a little canopy on two hoops
  add('tx_flowercart', (look) => { const s = []; s.push(box(.2, .2, 6, 1.6, .8, 7.2, 'wood'), box(.2, .2, 7.2, 1.6, .26, 10, look % 2 ? 'green' : 'blue'), box(.2, .74, 7.2, 1.6, .8, 10, look % 2 ? 'green' : 'blue')); wheel(s, .9, .14, 5, 5, 'y'); wheel(s, .9, .86, 5, 5, 'y');
    s.push(rod([1.6, .3, 7], [1.95, .3, 9], .6, 'wood'), rod([1.6, .7, 7], [1.95, .7, 9], .6, 'wood'), rod([.25, .5, 6], [.2, .5, 0], .6, 'wood'));
    for (let i = 0; i < 6; i++){ const x = .4 + (i % 3)*.45, y = .38 + (i >> 1 & 1)*.24; s.push(cyl(x, y, .09, 7.2, 10.5, 'iron')); flowers(s, x, y, 12, .13, i % 2 ? 'tx_rose' : 'flowers'); }
    for (const x of [.3, 1.5]) s.push(rod([x, .2, 7], [x, .5, 22], .4, 'wood'), rod([x, .8, 7], [x, .5, 22], .4, 'wood')); s.push(gable(.2, .15, 1.6, .85, 19, 23, 'x', 'canvas'));
    return {w: 2, h: 1, solids: s}; });
  // a milk cart: a little dog-cart with three churns and a ladle hung on the tail
  add('tx_milkcart', () => { const s = []; s.push(box(.3, .22, 6, 1.5, .78, 7.2, 'wood'), box(.3, .22, 7.2, 1.5, .27, 9, 'wood'), box(.3, .73, 7.2, 1.5, .78, 9, 'wood')); wheel(s, .9, .15, 5, 5, 'y'); wheel(s, .9, .85, 5, 5, 'y');
    for (const x of [.5, .9, 1.3]) s.push(cone(x, .5, .14, .11, 7.2, 14, 'steel'), cyl(x, .5, .07, 14, 16, 'steel'), cyl(x, .5, .09, 16, 17, 'steel'));
    s.push(rod([1.5, .35, 7], [1.95, .35, 3], .6, 'wood'), rod([1.5, .65, 7], [1.95, .65, 3], .6, 'wood'), rod([.3, .5, 6], [.28, .5, 0], .6, 'wood'), rod([.3, .5, 9], [.24, .5, 4], .3, 'steel'));
    return {w: 2, h: 1, solids: s}; });

  return townModels2(MODELS, MAT, P, {posts, barrel, lying, crate, sack, trestle, bench, fish, flowers, wheel, heap, add, cloth, stripes, tree});
}

/* ================================================================ the working yards, the quays, and the countries' own */
function townModels2(MODELS, MAT, P, H){
  const {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, hh, K} = P;
  const {posts, barrel, lying, crate, sack, trestle, bench, fish, wheel, heap, add, cloth, stripes, tree} = H;
  // a dyer's vats: three round vats of indigo, madder and weld in a stone base, a pole over them with dyed cloth hanging to drip
  add('tx_dyevats', (look) => { const s = [], V = [[.5, .5, 'tx_dyeblue'], [1.45, .55, 'tx_dyered'], [.6, 1.45, 'tx_dyeyel']];
    s.push(box(.05, .05, 0, 1.95, 1.95, 1.2, 'stone'));
    for (const [x, y, m] of V) s.push(cyl(x, y, .36, 1.2, 10, 'oak', {cut: [cyl(x, y, .3, 3, 20, 'oak')]}), cyl(x, y, .3, 1.2, 8.6, m, {noShadow: true, noLine: true}), cyl(x, y, .37, 3.2, 3.8, 'iron', {noLine: true}), cyl(x, y, .37, 8, 8.6, 'iron', {noLine: true}));
    s.push(box(1.82, .1, 1.2, 1.9, .18, 26, 'wood'), box(1.82, 1.82, 1.2, 1.9, 1.9, 26, 'wood'), rod([1.86, .14, 25], [1.86, 1.86, 25], .6, 'wood'));
    for (const [y, m] of [[.45, 'tx_indigo'], [.85, 'tx_madder'], [1.25, 'tx_weld'], [1.6, cloth(look)]]) s.push(box(1.84, y - .15, 13 + (y*7 % 3), 1.88, y + .15, 25, m, {noLine: true}));
    s.push(rod([1.1, 1.3, 9], [1.35, 1.1, 18], .5, 'wood'));
    return {w: 2, h: 2, solids: s}; });
  // a tannery's pits: three pits sunk in the ground, their rims of trodden earth and broken stone (never a cut edge),
  // the liquor brown in them, a hide half out over one and a hooked pole across
  add('tx_tanpits', (look, sd) => { const s = [];
    for (let k = 0; k < 3; k++){ const x0 = .08 + k*.98, x1 = x0 + .84; for (let j = 0; j < 6; j++){ const a = j/6*Math.PI*2, cx = (x0 + x1)/2 + Math.cos(a)*.38, cy = .5 + Math.sin(a)*.36; s.push(ell(cx, cy, 0, .17 + hh(sd, k*6 + j, 1)*.08, .14 + hh(sd, k*6 + j, 2)*.06, 2 + hh(sd, k*6 + j, 3)*1.8, j % 2 ? 'tx_mud' : 'rstone', {noLine: j > 0})); }
      s.push(ell((x0 + x1)/2, .5, .3, .32, .3, .6, k === 1 ? 'tx_liquor' : 'tx_mud', {noShadow: true, noLine: true}), cyl((x0 + x1)/2, .5, .3, 0, .9, 'tx_liquor', {noShadow: true, noLine: true})); }
    s.push(obox([1.5, .42, 2.4], [1, 0, 0], [0, .8, .6], [0, -.6, .8], .35*K, .14*K, .4, 'leather'), obox([2.3, .7, 1.4], [.9, .4, 0], [-.4, .9, 0], [0, 0, 1], .3*K, .18*K, .4, 'leather'), rod([.2, .3, 2.6], [1.3, .8, 3.4], .5, 'wood'), rod([1.3, .8, 3.4], [1.36, .78, 1.6], .3, 'iron'));
    return {w: 3, h: 1, solids: s}; });
  // a cooper's yard: a stack of staves, a barrel raised in its truss hoop (open at the top, its staves splayed), a shaving
  // horse, finished barrels, the cresset to fire a cask
  add('tx_cooperyard', (look, sd) => { const s = [];
    for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*2; s.push(obox([.55 + Math.cos(a)*.24, .55 + Math.sin(a)*.24, 7], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [Math.cos(a)*.18, Math.sin(a)*.18, .98], .3, 1.6, 7, 'newwood')); }
    s.push(cyl(.55, .55, .31, 2, 3.2, 'iron', {cut: [cyl(.55, .55, .27, 0, 5, 'iron')]}), cyl(.55, .55, .28, 8.5, 9.5, 'iron', {cut: [cyl(.55, .55, .24, 8, 10, 'iron')]}));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) s.push(box(1.1 + k*.13, 1.2 + (r % 2)*.02, r*1.2, 1.2 + k*.13, 1.9, r*1.2 + 1.1, 'newwood', {noLine: k > 0}));
    s.push(box(.2, 1.3, 5, .9, 1.5, 6.4, 'oak'), rod([.3, 1.3, 0], [.3, 1.4, 5], .6, 'oak'), rod([.8, 1.3, 0], [.8, 1.4, 5], .6, 'oak'), rod([.25, 1.5, 0], [.25, 1.42, 5], .6, 'oak'), box(.55, 1.3, 6.4, .7, 1.5, 10, 'oak'));
    barrel(s, 1.5, .4, 0, .22, 10); barrel(s, 1.6, .85, 0, .2, 9.4, 'wood');
    s.push(cyl(1.15, .55, .09, 0, 7, 'iron'), cyl(1.15, .55, .16, 7, 9, 'iron', {cut: [cyl(1.15, .55, .13, 8, 11, 'iron')]}), cyl(1.15, .55, .13, 7.4, 8.4, 'ember', {noLine: true}));
    return {w: 2, h: 2, solids: s}; });
  // a house going up: a timber frame of posts, rails and rafters on a stone footing, scaffold poles lashed beside it, a
  // ladder, a hoist with its rope, a pile of fresh-sawn timber and a heap of stone, a bucket of pegs
  add('tx_houseframe', (look, sd) => { const s = [];
    s.push(box(.1, .1, 0, 2.2, 1.9, 2.4, 'stone'));
    for (const x of [.2, 1.15, 2.1]) for (const y of [.2, 1.8]) s.push(box(x - .06, y - .06, 2.4, x + .06, y + .06, 38, 'newwood'));
    for (const z of [2.4, 20, 37]) for (const y of [.2, 1.8]) s.push(box(.14, y - .05, z, 2.16, y + .05, z + 1.4, 'newwood'));
    for (const x of [.2, 2.1]) for (const z of [20, 37]) s.push(box(x - .05, .14, z, x + .05, 1.86, z + 1.4, 'newwood'));
    for (const x of [.2, .85, 1.5, 2.1]) s.push(rod([x, .2, 38.4], [x, 1, 54], .8, 'newwood'), rod([x, 1.8, 38.4], [x, 1, 54], .8, 'newwood')); s.push(rod([.2, 1, 54], [2.1, 1, 54], 1, 'newwood'));
    s.push(rod([.2, .2, 4], [1.15, .2, 19], .7, 'newwood'), rod([2.1, 1.8, 4], [1.15, 1.8, 19], .7, 'newwood'));
    for (const x of [.0, 1.0, 2.0]) s.push(cyl(x + .1, 2.0, .04, 0, 44, 'wood')); for (const z of [18, 34]) s.push(rod([0, 2.0, z], [2.3, 2.0, z], .6, 'wood'), box(.0, 1.88, z + .6, 2.3, 2.0, z + 1.2, 'wood'));
    s.push(rod([2.35, 1.95, 0], [2.3, 1.75, 36], .5, 'wood'), rod([2.6, 1.95, 0], [2.55, 1.75, 36], .5, 'wood')); for (let k = 0; k < 9; k++) s.push(rod([2.35 - k*.005, 1.95 - k*.022, 3 + k*3.8], [2.6 - k*.005, 1.95 - k*.022, 3 + k*3.8], .4, 'wood'));
    s.push(rod([1.15, 1.8, 38], [1.15, 2.3, 44], .7, 'wood'), rod([1.15, 2.3, 44], [1.15, 2.3, 10], .2, 'rope', {noLine: true}), box(1.05, 2.2, 6, 1.25, 2.4, 10, 'wood'));
    for (let k = 0; k < 6; k++) s.push(box(2.3, .2 + k*.12, (k % 3)*1.4, 2.95, .3 + k*.12, (k % 3)*1.4 + 1.4, 'newwood'));
    heap(s, 2.3, 1.0, 2.95, 1.6, 4, 'rstone', sd, 6); s.push(cone(2.6, 1.85, .1, .12, 0, 3, 'oak'));
    return {w: 3, h: 2, solids: s}; });
  // a saw pit: a long pit (its edges ragged earth and planks), a trunk over it on trestles, the two-man saw stood in the cut
  add('tx_sawpit', (look, sd) => { const s = []; for (let k = 0; k < 7; k++){ const x = .15 + k*.45; s.push(ell(x, .12, 0, .26, .12, 1.6 + hh(sd, k, 1)*1.4, 'tx_mud', {noLine: k > 0}), ell(x, .88, 0, .26, .12, 1.6 + hh(sd, k, 2)*1.4, 'tx_mud', {noLine: true})); }
    s.push(box(.3, .25, 0, 2.7, .75, .4, 'soot', {noShadow: true, noLine: true}), box(.3, .2, .4, 2.7, .3, 1.2, 'wood'), box(.3, .7, .4, 2.7, .8, 1.2, 'wood'));
    for (const x of [.4, 2.6]) s.push(box(x - .1, .2, 0, x + .1, .8, 6, 'oak')); s.push(rod([.1, .5, 9], [2.9, .5, 9], 3, 'bark'), cyl(.1, .5, .15, 0, 0, 'newwood') && rod([.08, .5, 9], [.1, .5, 9], 2.9, 'newwood'));
    s.push(box(1.6, .48, -1, 1.64, .52, 22, 'steel', {noLine: true}), box(1.5, .45, 21, 1.74, .55, 22, 'wood'), box(1.52, .45, -1, 1.72, .55, 0, 'wood'));
    return {w: 3, h: 1, solids: s}; });
  // a wheelwright's corner: two wheels leaning on a trestle, a hub and spokes on the bench, an axle across two horses
  add('tx_wheelwright', () => { const s = []; trestle(s, .1, .1, 1.9, .45, 9, 'oak');
    s.push(obox([.45, .62, 6.8], [1, 0, 0], [0, .26, .97], [0, -.97, .26], 6.6, 6.6, .7, 'oak', {cut: [obox([.45, .62, 6.8], [1, 0, 0], [0, .26, .97], [0, -.97, .26], 5.2, 5.2, 2, 'oak')]}), obox([1.1, .66, 6.8], [1, 0, 0], [0, .26, .97], [0, -.97, .26], 6.6, 6.6, .7, 'oak', {cut: [obox([1.1, .66, 6.8], [1, 0, 0], [0, .26, .97], [0, -.97, .26], 5.2, 5.2, 2, 'oak')]}));
    s.push(cyl(.6, .28, .08, 9, 11, 'oak')); for (let k = 0; k < 5; k++){ const a = k*1.26; s.push(rod([.6, .28, 10], [.6 + Math.cos(a)*.25, .28 + Math.sin(a)*.12, 10], .4, 'newwood')); }
    s.push(rod([1.3, .2, 9.4], [1.85, .35, 9.4], .9, 'oak'), box(1.4, .85, 0, 1.9, .95, 3, 'oak'), rod([1.35, .9, 3.4], [1.95, .9, 3.4], .8, 'iron'));
    return {w: 2, h: 1, solids: s}; });
  // a smokehouse (the coast's and the fen's): a little tarred-plank hut, a louvred smoke vent on its ridge, smoke-blackened eaves
  add('tx_smokehut', (look) => { const s = []; s.push(box(.1, .1, 0, 1.9, .9, 20, look % 2 ? 'tarwood' in MAT ? 'tarwood' : 'tx_tar' : 'wood'), gable(.02, .02, 1.98, .98, 20, 29, 'x', 'shingle'), box(.75, .35, 27, 1.25, .65, 32, 'wood'), gable(.7, .3, 1.3, .7, 32, 35, 'x', 'shingle'));
    for (let k = 0; k < 3; k++) s.push(box(.76, .34, 28 + k*1.3, 1.24, .35, 28.6 + k*1.3, 'soot', {noLine: true})); s.push(box(.3, .9, 0, .7, .92, 16, 'soot', {noLine: true}), box(1.2, .9, 2, 1.8, .92, 4, 'stone'));
    s.push(ell(1.0, .5, 38, .2, .2, 3, 'ash', {noShadow: true, noLine: true}), ell(1.15, .45, 43, .25, .22, 3.6, 'ash', {noShadow: true, noLine: true}));
    return {w: 2, h: 1, solids: s}; });

  /* ---------------- the quays inside the walls */
  // a capstan: a drum on a post with its bars stowed through the head, a pawl ring at its foot
  add('tx_capstan', () => { const s = []; s.push(cyl(.5, .5, .38, 0, 2, 'oak'), cone(.5, .5, .28, .22, 2, 11, 'oak'), cyl(.5, .5, .3, 11, 13.5, 'oak'), cyl(.5, .5, .4, .6, 1.4, 'iron', {noLine: true}));
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + .4; s.push(rod([.5 - Math.cos(a)*.5, .5 - Math.sin(a)*.5, 12.4], [.5 + Math.cos(a)*.5, .5 + Math.sin(a)*.5, 12.4], .6, 'wood')); }
    return {w: 1, h: 1, solids: s}; });
  // a rope bollard: an iron bollard on the quay's edge, a hawser in coils beside it and its turns round the bollard
  add('tx_ropebollard', () => { const s = []; s.push(cyl(.4, .4, .14, 0, 7, 'iron'), cyl(.4, .4, .2, 7, 8.4, 'iron'), cyl(.4, .4, .16, 3, 4, 'rope', {noLine: true}), cyl(.4, .4, .16, 4.4, 5.4, 'rope', {noLine: true}));
    for (let k = 0; k < 4; k++) s.push(cyl(.68, .68, .26 - k*.04, k*1.2, k*1.2 + 1.1, 'rope', {cut: [cyl(.68, .68, .12 - k*.02, 0, 8, 'rope')]})); s.push(rod([.4, .55, 3.5], [.55, .9, .5], .6, 'rope', {noLine: true}));
    return {w: 1, h: 1, solids: s}; });
  // a net heap: a fishing net in a loose heap, its cork floats and lead line showing, a basket on it
  add('tx_netheap', (look, sd) => { const s = []; heap(s, .08, .1, .92, .9, 5, 'tx_net', sd, 6); for (let k = 0; k < 8; k++){ const a = hh(sd, k, 7)*6.28; s.push(ell(.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.28, 2 + hh(sd, k, 8)*3.4, .04, .03, .8, 'ochre', {noLine: true})); }
    s.push(cyl(.7, .3, .12, 0, 4, 'willow'), rod([.1, .8, .3], [.3, .95, .3], .4, 'iron')); return {w: 1, h: 1, solids: s}; });
  // fish boxes: three shallow crates stacked crosswise, fish and ice in the top one
  add('tx_fishboxes', () => { const s = []; for (let k = 0; k < 3; k++){ const z = k*3; s.push(box(k % 2 ? .2 : .12, k % 2 ? .12 : .2, z, k % 2 ? .8 : .88, k % 2 ? .88 : .8, z + 2.8, 'newwood', {cut: [box(.22, .22, z + .8, .78, .78, z + 4, 'newwood')]})); }
    s.push(box(.22, .22, 6.8, .78, .78, 7.6, 'tx_ice', {noLine: true})); for (let i = 0; i < 4; i++) fish(s, .32 + i*.12, .5, 8.2, 1.4 + (i % 2)*.4);
    return {w: 1, h: 1, solids: s}; });
  // crab pots: slatted domed pots stacked, their buoys and a coil of line
  add('tx_crabpots', () => { const s = []; for (const [x, y, z] of [[.3, .3, 0], [.7, .35, 0], [.45, .7, 0], [.5, .45, 5]]){ s.push(box(x - .2, y - .16, z, x + .2, y + .16, z + .8, 'wood'), gable(x - .2, y - .16, x + .2, y + .16, z + .8, z + 5, 'x', 'tx_net')); for (const dx of [-.12, 0, .12]) s.push(rod([x + dx, y - .16, z + .8], [x + dx, y + .16, z + .8], .3, 'wood', {noLine: true})); }
    s.push(sph(.85, .8, 1.4, 1.4, 'red'), sph(.75, .88, 1.3, 1.3, 'saffron'), cyl(.15, .85, .1, 0, 1.4, 'rope'));
    return {w: 1, h: 1, solids: s}; });
  // a tar pot: an iron cauldron of tar on its fire of driftwood, a mop in it
  add('tx_tarpot', () => { const s = []; for (let k = 0; k < 3; k++){ const a = k*2.1; s.push(rod([.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 0], [.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, 6], .6, 'iron')); }
    s.push(ell(.5, .5, 0, .3, .28, 1.4, 'char'), ell(.5, .5, 1.6, .18, .16, 1.6, 'fire', {noShadow: true, noLine: true}), ell(.5, .5, 7, .26, .26, 4, 'iron', {cut: [cyl(.5, .5, .22, 8.6, 14, 'iron')]}), cyl(.5, .5, .22, 8, 8.6, 'tx_tar', {noLine: true}), rod([.5, .5, 8.6], [.62, .7, 20], .5, 'wood'));
    return {w: 1, h: 1, solids: s}; });
  // a treadwheel crane: the great wheel a man walks in, its axle on two A-frames, the jib out over the quay with its hook
  add('tx_treadcrane', () => { const s = [], cy = 1, z = 22; s.push(box(.1, .1, 0, 1.9, 1.9, 2, 'oak'));
    for (const x of [.25, 1.75]) s.push(rod([x, .2, 2], [x, cy, z + 2], 1.2, 'oak'), rod([x, 1.8, 2], [x, cy, z + 2], 1.2, 'oak'));
    for (const x of [.45, 1.55]) s.push(rod([x - .02, cy, z], [x + .02, cy, z], 19.5, 'wood', {cut: [rod([x - .1, cy, z], [x + .1, cy, z], 17.8, 'wood')]}));
    for (let k = 0; k < 12; k++){ const a = k/12*Math.PI*2; s.push(rod([.45, cy + Math.cos(a)*.93, z + Math.sin(a)*18.7], [1.55, cy + Math.cos(a)*.93, z + Math.sin(a)*18.7], .6, 'wood', {noLine: true})); }
    s.push(rod([.2, cy, z], [1.8, cy, z], 1.4, 'iron'), rod([1.0, cy, z + 2], [1.0, 2.0, 44], 1.4, 'oak'), rod([1.0, 1.2, 4], [1.0, 1.95, 40], 1, 'oak'), rod([1.0, 2.0, 44], [1.0, 2.0, 22], .25, 'rope', {noLine: true}), box(.96, 1.92, 18, 1.04, 2.0, 22, 'iron'));
    return {w: 2, h: 2, solids: s}; });
  // a cargo net: bales and boxes in a rope net gathered to a hook on a spreader, waiting to be lifted
  add('tx_cargonet', (look, sd) => { const s = []; for (let k = 0; k < 5; k++){ const x = .25 + (k % 3)*.6, y = .35 + (k >> 1 & 1)*.3; s.push(k % 2 ? box(x - .22, y - .2, k > 2 ? 6 : 0, x + .22, y + .2, (k > 2 ? 6 : 0) + 6, 'burlap') : box(x - .2, y - .2, k > 2 ? 6 : 0, x + .2, y + .2, (k > 2 ? 6 : 0) + 6, 'newwood')); }
    s.push(ell(1, .5, 3, .98, .48, 12, 'tx_net', {cut: [box(-1, -1, -20, 3, 3, 0, 'tx_net')], noShadow: true}), rod([.15, .5, 10], [1, .5, 18], .4, 'rope'), rod([1.85, .5, 10], [1, .5, 18], .4, 'rope'), rod([.6, .5, 18], [1.4, .5, 18], .8, 'oak'), cyl(1, .5, .04, 18, 21, 'iron'));
    return {w: 2, h: 1, solids: s}; });
  // a row of barrels on the quay, chocked with wedges, chalk tallies on their heads
  add('tx_quaybarrels', (look, sd) => { const s = []; for (let k = 0; k < 6; k++){ const x = .25 + k*.5; barrel(s, x, .5 + (k % 2)*.06, 0, .22, 10 + hh(sd, k, 1)*1.6, k % 3 ? 'oak' : 'wood'); s.push(cyl(x, .5 + (k % 2)*.06, .1, 11.8, 12, 'cream', {noLine: true})); }
    s.push(box(.0, .15, 0, 3, .22, 1.2, 'oak')); return {w: 3, h: 1, solids: s}; });
  // a spare anchor laid on the quay with its chain flaked out beside it
  add('tx_anchorchain', () => { const s = []; s.push(rod([.25, .5, 1.2], [1.4, .5, 1.2], 1.4, 'iron'), rod([.2, .25, 1.2], [.2, .75, 1.2], 1.1, 'iron'), rod([1.4, .5, 1.2], [1.6, .2, 1.4], 1.2, 'iron'), rod([1.4, .5, 1.2], [1.6, .8, 1.4], 1.2, 'iron'), cone(1.62, .17, .08, .02, .5, 2.6, 'iron'), cone(1.62, .83, .08, .02, .5, 2.6, 'iron'), rod([.5, .2, 1.4], [.5, .8, 1.4], 1.2, 'oak'));
    for (let k = 0; k < 14; k++){ const a = k/14*Math.PI*4, r = .22 - k*.008; s.push(cyl(1.0 + Math.cos(a)*r, .5 + Math.sin(a)*r*.6, .05, 0, .9 + (k > 7 ? .9 : 0), 'iron', {noLine: true})); } s.push(cyl(.15, .5, .07, .5, 2, 'iron', {cut: [cyl(.15, .5, .05, 0, 3, 'iron')]}));
    return {w: 2, h: 1, solids: s}; });
  // spare spars: a mast and two yards on trestles, a coil of rope and a pot of tar beside them
  add('tx_spars', () => { const s = []; for (const x of [.3, 1.5, 2.7]) s.push(box(x - .1, .2, 0, x + .1, .8, 5, 'oak'));
    s.push(rod([.0, .4, 6.4], [3.0, .4, 6.4], 1.4, 'newwood'), rod([.1, .65, 6.2], [2.8, .62, 6.2], 1.1, 'newwood'), rod([.3, .5, 8.4], [2.4, .55, 8.4], 1, 'wood'), cyl(2.75, .8, .13, 0, 1.6, 'rope', {cut: [cyl(2.75, .8, .05, 0, 3, 'rope')]}), cyl(.2, .85, .08, 0, 2.6, 'tx_tar'));
    return {w: 3, h: 1, solids: s}; });
  // the customs tally: a sloped desk under a canvas fly, a ledger open, a beam and scale for the bales
  add('tx_tallydesk', () => { const s = []; posts(s, [[.1, .15], [1.9, .15], [.1, .85], [1.9, .85]], 0, 26, .035, 'wood'); s.push(gable(-.05, .0, 2.05, 1.0, 25, 30, 'x', 'sail'));
    s.push(box(.2, .35, 0, .9, .75, 10, 'oak'), obox([.55, .55, 11], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .35*K, .2*K, .8, 'oak'), obox([.55, .55, 11.9], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .22*K, .14*K, .3, 'cream', {noLine: true}), cyl(1.0, .3, .06, 0, 7, 'wood'));
    s.push(box(1.45, .45, 0, 1.55, .55, 22, 'oak'), rod([1.15, .5, 21], [1.85, .5, 21], .6, 'iron'), rod([1.2, .5, 21], [1.2, .5, 8], .2, 'iron', {noLine: true}), cyl(1.2, .5, .14, 7, 8, 'iron'), cyl(1.8, .5, .12, 16, 19, 'iron'), box(1.25, .2, 0, 1.75, .45, 5, 'burlap'));
    return {w: 2, h: 1, solids: s}; });
  // a bait bench (the coast): a scrubbed plank bench, bait buckets, a gutting knife, gulls' leavings
  add('tx_baitboard', () => { const s = []; trestle(s, .1, .25, 1.9, .75, 10, 'grey'); s.push(box(.3, .3, 10, 1.1, .7, 10.5, 'tx_fat', {noLine: true}));
    for (let i = 0; i < 5; i++) fish(s, .4 + i*.14, .5, 11, 1.2 + i*.2); s.push(rod([1.3, .5, 10.4], [1.55, .55, 10.4], .4, 'steel'));
    for (const x of [.35, 1.6]) s.push(cone(x, .9, .12, .14, 0, 5, 'oak'), cyl(x, .9, .12, 4.5, 5, 'tx_meat', {noLine: true}));
    s.push(ell(1.7, .25, 11.2, .06, .04, 1.2, 'tx_dove', {noLine: true})); return {w: 2, h: 1, solids: s}; });

  /* ---------------- the countries' own: the cold north, the Cinder Reach, the fen, the Weald */
  // a winter well (the cold countries): a log-walled well with a lid of boards, a snow cap on it, the bucket frozen
  add('tx_icewell', (look, sd) => { const s = []; for (let r = 0; r < 4; r++) for (const [x0, y0, x1, y1] of [[.1, .12, .9, .22], [.1, .78, .9, .88], [.12, .1, .22, .9], [.78, .1, .88, .9]]) s.push(box(x0, y0, r*2.5 + (x1 - x0 > .5 ? 0 : 1.25), x1, y1, r*2.5 + 2.4 + (x1 - x0 > .5 ? 0 : 1.25), 'bark'));
    s.push(box(.08, .08, 11, .92, .92, 12.2, 'wood')); for (let k = 0; k < 5; k++) s.push(ell(.2 + k*.15, .3 + hh(sd, k, 1)*.4, 12.2, .14, .2, 1.2 + hh(sd, k, 2)*1.4, 'tx_snow', {noLine: k > 0}));
    s.push(box(.12, .45, 12, .2, .55, 24, 'bark'), box(.8, .45, 12, .88, .55, 24, 'bark'), rod([.12, .5, 23], [.88, .5, 23], 1.4, 'bark'), cone(.9, .75, .1, .12, 0, 4, 'oak'), cyl(.9, .75, .1, 3.6, 4, 'tx_ice', {noLine: true}));
    return {w: 1, h: 1, solids: s}; });
  // a sledge rack: two sledges stood on end against a rail, runners curled at the top, a coil of trace on a peg
  add('tx_sledgerack', () => { const s = []; posts(s, [[.1, .2], [1.9, .2]], 0, 22, .05, 'bark'); s.push(rod([.1, .2, 20], [1.9, .2, 20], .8, 'bark'));
    for (const x0 of [.25, 1.05]){ for (const dx of [.08, .62]) s.push(rod([x0 + dx, .7, 0], [x0 + dx, .3, 24], .6, 'oak'), sph(x0 + dx, .28, 25, 1, 'oak')); for (let k = 0; k < 5; k++) s.push(obox([x0 + .35, .65 - k*.09, 2.6 + k*4.6], [1, 0, 0], [0, .96, -.27], [0, .27, .96], .28*K, .3, 1.4, 'newwood')); }
    s.push(cyl(1.9, .32, .1, 12, 14, 'rope', {cut: [cyl(1.9, .32, .05, 0, 30, 'rope')]})); return {w: 2, h: 1, solids: s}; });
  // a warming fire (the cold countries' squares): a ring of stones about a log fire, a cauldron on a tripod, log seats round
  add('tx_warmfire', (look, sd) => { const s = [], c = 1; for (let k = 0; k < 10; k++){ const a = k/10*Math.PI*2; s.push(ell(c + Math.cos(a)*.42, c + Math.sin(a)*.42, 0, .1 + hh(sd, k, 1)*.04, .09, 2 + hh(sd, k, 2)*1.2, 'rstone', {noLine: k > 0})); }
    s.push(ell(c, c, 0, .32, .32, 1, 'char'), rod([c - .25, c - .1, 1.4], [c + .25, c + .1, 1.4], 1.4, 'bark'), rod([c - .15, c + .25, 1.4], [c + .15, c - .25, 1.4], 1.4, 'bark'), cone(c, c, .2, .02, 1, 9, 'fire', {noShadow: true, noLine: true}), cone(c + .1, c - .05, .1, .02, 1, 6.5, 'fire', {noShadow: true, noLine: true}));
    for (let k = 0; k < 3; k++){ const a = k*2.094 + .5; s.push(rod([c + Math.cos(a)*.38, c + Math.sin(a)*.38, 0], [c, c, 18], .5, 'iron')); } s.push(rod([c, c, 18], [c, c, 13], .2, 'iron'), ell(c, c, 11, .14, .14, 2.4, 'iron'));
    for (const [x, y, ax] of [[.18, 1, 'y'], [1.82, 1, 'y'], [1, 1.85, 'x']]) s.push(ax === 'y' ? rod([x, .55, 2], [x, 1.45, 2], 2, 'bark') : rod([.55, y, 2], [1.45, y, 2], 2, 'bark'));
    return {w: 2, h: 2, solids: s}; });
  // a ski rack: skis and poles stood in a forked rack, a pair of snowshoes hung on it
  add('tx_skirack', () => { const s = []; s.push(box(.1, .4, 0, .9, .6, 2, 'bark'), rod([.1, .45, 2], [.1, .45, 22], .8, 'bark'), rod([.9, .45, 2], [.9, .45, 22], .8, 'bark'), rod([.1, .45, 20], [.9, .45, 20], .7, 'bark'));
    for (let k = 0; k < 5; k++){ const x = .2 + k*.15; s.push(obox([x, .52, 13], [1, 0, 0], [0, .99, -.1], [0, .1, .99], .06*K, .2, 13, k % 2 ? 'oak' : 'newwood'), cone(x, .58, .02, .03, 26, 28, 'oak')); }
    for (const x of [.3, .6]) s.push(ell(x, .37, 12, .12, .02, 5, 'osier', {cut: [ell(x, .37, 12, .09, .1, 3.8, 'osier')]}));
    return {w: 1, h: 1, solids: s}; });
  // a snow heap shovelled off the square: a ragged heap of lumps and clods, two shovels stuck in it
  add('tx_snowheap', (look, sd) => { const s = []; heap(s, .05, .05, .95, .95, 10, 'tx_snow', sd, 8); s.push(rod([.6, .5, 6], [.7, .45, 20], .5, 'wood'), obox([.58, .5, 4.6], [1, 0, 0], [0, 1, 0], [0, 0, 1], 1.8, .3, 2.6, 'iron'), rod([.3, .6, 4], [.15, .75, 18], .5, 'wood'));
    return {w: 1, h: 1, solids: s}; });
  // a coke heap (the Cinder Reach): coke and clinker tipped in a ragged heap against a low board, a shovel and a barrow
  add('tx_cokeheap', (look, sd) => { const s = []; heap(s, .05, .1, 1.55, .95, 9, 'tx_coke', sd, 9); for (let k = 0; k < 5; k++) s.push(ell(.2 + hh(sd, k, 9)*1.2, .2 + hh(sd, k, 10)*.6, 1 + hh(sd, k, 11)*3, .07, .06, 1.2, 'slag' in MAT ? 'slag' : 'tx_coke', {noLine: true}));
    s.push(box(.0, .0, 0, 1.6, .08, 5, 'pittimber' in MAT ? 'pittimber' : 'wood'), rod([1.3, .6, 4], [1.6, .75, 15], .5, 'wood'), box(1.65, .25, 2, 1.98, .75, 5, 'iron'), cyl(1.7, .25, .1, 0, 2, 'iron'));
    return {w: 2, h: 1, solids: s}; });
  // a cistern (the Cinder Reach, where wells run foul): a round basalt cistern, iron lid half off, a hand pump and a pipe
  add('tx_cistern', () => { const s = [], c = 1; s.push(cyl(c, c, .9, 0, 9, 'basalt', {cut: [cyl(c, c, .75, 4, 20, 'basalt')]}), cyl(c, c, .75, 0, 7, 'dwater', {noShadow: true, noLine: true}), cyl(c, c, .92, 8, 9.4, 'iron', {noLine: true, cut: [cyl(c, c, .78, 4, 20, 'iron')]}));
    s.push(obox([c - .2, c - .2, 9.6], [.7, .7, 0], [-.7, .7, 0], [0, 0, 1], .5*K, .9*K, .4, 'iron'), box(1.7, 1.55, 0, 1.95, 1.8, 24, 'iron'), rod([1.82, 1.67, 22], [1.4, 1.5, 28], .6, 'iron'), rod([1.82, 1.67, 18], [1.82, 1.95, 15], .9, 'iron'), cone(1.82, 1.95, .1, .12, 0, 3, 'iron'));
    s.push(rod([.0, .3, 4], [.4, .6, 4], 1.4, 'iron')); return {w: 2, h: 2, solids: s}; });
  // an ash cart (the Cinder Reach): a tipping cart heaped with grey ash and clinker, a tarpaulin rolled at its head
  add('tx_ashcart', (look, sd) => { const s = []; s.push(box(.2, .2, 7, 1.55, .8, 8.2, 'pittimber' in MAT ? 'pittimber' : 'wood'), box(.2, .2, 8.2, 1.55, .26, 12, 'wood'), box(.2, .74, 8.2, 1.55, .8, 12, 'wood'), box(.2, .2, 8.2, .26, .8, 12, 'wood')); wheel(s, .85, .13, 6, 6, 'y'); wheel(s, .85, .87, 6, 6, 'y');
    for (let k = 0; k < 6; k++) s.push(ell(.4 + hh(sd, k, 1)*.95, .35 + hh(sd, k, 2)*.3, 11, .22, .18, 2 + hh(sd, k, 3)*1.6, k % 3 ? 'ash' : 'tx_coke', {noLine: k > 0}));
    s.push(rod([1.55, .3, 8], [1.95, .3, 5], .7, 'wood'), rod([1.55, .7, 8], [1.95, .7, 5], .7, 'wood'), rod([1.5, .25, 12.5], [1.5, .75, 12.5], 1.2, 'tarcloth')); return {w: 2, h: 1, solids: s}; });
  // a slag bench (the Cinder Reach): a basalt slab laid over two lumps of glassy slag, sooted from years of sitting
  add('tx_slagbench', (look, sd) => { const s = []; for (const x of [.3, 1.7]) s.push(ell(x, .5, 2.4, .2 + hh(sd, x*10, 1)*.04, .22, 3.6, 'slag' in MAT ? 'slag' : 'tx_coke'), ell(x + .05, .45, 4.2, .14, .16, 2.2, 'slagrust' in MAT ? 'slagrust' : 'rust'));
    s.push(obox([1, .5, 6.4], [1, 0, .02], [0, 1, 0], [-.02, 0, 1], .95*K, .3*K, .9, 'basalt')); return {w: 2, h: 1, solids: s, dims: {seat: 7}}; });
  // an eel-smoking rack (the fen): eels hung on rods over a smouldering peat trench, a wattle screen against the wind
  add('tx_eelsmoke', (look, sd) => { const s = []; for (let k = 0; k < 6; k++) s.push(ell(.3 + k*.28, .5, 0, .2, .16, 1.2 + hh(sd, k, 1)*.8, 'peat' in MAT ? 'peat' : 'tx_mud', {noLine: k > 0})); s.push(box(.25, .42, .5, 1.75, .58, 1.2, 'ember', {noLine: true}));
    posts(s, [[.15, .5], [1.85, .5]], 0, 20, .04, 'wood'); for (const z of [19, 15]){ s.push(rod([.15, .5, z], [1.85, .5, z], .5, 'wood')); for (let i = 0; i < 8; i++) s.push(rod([.3 + i*.2, .5, z], [.32 + i*.2, .52, z - 4.6], .5, 'tx_tar', {noLine: true})); }
    for (let k = 0; k <= 8; k++) s.push(box(.1 + k*.22, .06, 0, .13 + k*.22, .1, 16, 'osier')); for (const z of [4, 9, 14]) s.push(box(.08, .07, z, 1.92, .1, z + 1.6, 'osier'));
    s.push(ell(1, .5, 24, .22, .2, 2.8, 'ash', {noShadow: true, noLine: true})); return {w: 2, h: 1, solids: s}; });
  // a duck house (the fen): a little thatched house on legs over the mud, a plank ramp
  add('tx_duckhouse', () => { const s = []; posts(s, [[.25, .3], [.75, .3], [.25, .7], [.75, .7]], 0, 6, .03, 'wood'); s.push(box(.2, .25, 6, .8, .75, 12, 'osier'), gable(.15, .2, .85, .8, 12, 17, 'x', 'thatch'), box(.42, .74, 6.5, .58, .76, 10, 'soot', {noLine: true}));
    s.push(obox([.5, .88, 3], [1, 0, 0], [0, .8, -.6], [0, .6, .8], .08*K, .16*K, .3, 'wood'), ell(.5, .5, 0, .45, .4, .3, 'tx_mud', {noShadow: true, noLine: true}), ell(.82, .92, 1.6, .08, .05, 1.4, 'tx_dove'), sph(.88, .94, 3, .9, 'green'));
    return {w: 1, h: 1, solids: s}; });
  // a moss shrine (the Weald): an old stone with a niche, moss over its shoulders, antlers set on it and a ring of mushrooms
  add('tx_mossshrine', (look, sd) => { const s = []; s.push(box(.2, .3, 0, .8, .7, 2, 'rstone'), obox([.5, .5, 12], [1, 0, .05], [0, 1, 0], [-.05, 0, 1], .26*K, .17*K, 10, 'rstone2', {cut: [box(.38, .55, 10, .62, .8, 17, 'rstone2')]}), ell(.45, .5, 21.5, .26, .19, 2.6, 'moss', {noLine: true}), ell(.7, .45, 14, .08, .17, 4, 'moss', {noLine: true}));
    s.push(rod([.5, .5, 23], [.25, .45, 30], .5, 'bone' in MAT ? 'bone' : 'cream'), rod([.5, .5, 23], [.75, .55, 30], .5, 'bone' in MAT ? 'bone' : 'cream'), rod([.36, .47, 27], [.3, .6, 29], .3, 'bone' in MAT ? 'bone' : 'cream'), rod([.64, .53, 27], [.7, .4, 29], .3, 'bone' in MAT ? 'bone' : 'cream'));
    for (let k = 0; k < 6; k++){ const a = k/6*Math.PI*2; s.push(cyl(.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, .025, 0, 1.2, 'cream', {noLine: true}), ell(.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, 1.4, .05, .05, .6, k % 2 ? 'red' : 'ochre', {noLine: true})); }
    s.push(sph(.5, .62, 12, .6, 'fire', {noShadow: true, noLine: true})); return {w: 1, h: 1, solids: s}; });
  /* ================================================================ round two (15 Dec): more for the towns */
  // the common bake oven: a domed brick oven on a stone plinth, its mouth glowing, a lean-to over the baker's peel and a stack of faggots
  add('tx_bakeoven', (look, sd) => { const s = []; s.push(box(.1, .2, 0, 1.9, 1.85, 6, 'stone'), ell(1, 1.1, 6, .78, .7, 14, 'brick', {cut: [box(.7, .25, 6, 1.3, .6, 14, 'brick')]}), box(.62, .3, 6, 1.38, .5, 13, 'brick'), box(.74, .28, 7, 1.26, .34, 11.5, 'ember', {noLine: true}));
    s.push(cyl(1.55, 1.55, .12, 16, 26, 'brick'), ell(1.55, 1.55, 29, .1, .1, 3, 'ash', {noShadow: true, noLine: true}));
    for (let k = 0; k < 4; k++) s.push(rod([.15 + hh(sd, k, 1)*.08, .2 + k*.12, 1 + (k % 2)*1.6], [.15 + hh(sd, k, 2)*.08, .2 + k*.12, 1 + (k % 2)*1.6].map((v, i) => i === 0 ? v + .02 : v), 1, 'bark'));
    for (let k = 0; k < 5; k++) s.push(rod([.02, .1 + k*.08, 1.2 + (k % 2)*1.5], [.02, .1 + k*.08, 1.2 + (k % 2)*1.5].map((v, i) => i === 1 ? v + .01 : v), .9, 'bark', {noLine: k > 0}));
    s.push(rod([1.75, .3, 0], [1.6, .45, 20], .5, 'wood'), box(1.55, .38, 19, 1.75, .52, 20, 'wood'));
    return {w: 2, h: 2, solids: s}; });
  // a cider mill: a round stone trough, the runner stone on its axle, the sweep for the horse, a cask and a heap of apples
  add('tx_cidermill', (look, sd) => { const s = [], c = 1.1; s.push(cyl(c, c, .9, 0, 5, 'stone', {cut: [cyl(c, c, .7, 3, 8, 'stone')]}), cyl(c, c, .7, 0, 3.4, 'tx_liquor', {noLine: true}), cyl(c, c, .22, 3, 6, 'stone'));
    s.push(rod([c, c, 6], [c, c, 18], 1.1, 'oak'), rod([c - .55, c - .15, 9.5], [c + .4, c + .1, 9.5], 4.5, 'granite'), rod([c, c, 16], [c + 1.0, c - .3, 12], .9, 'oak'));
    barrel(s, 2.55, .5, 0, .2, 9); for (let k = 0; k < 6; k++) s.push(sph(2.3 + hh(sd, k, 1)*.45, 1.3 + hh(sd, k, 2)*.4, 1 + (k % 3)*1.2, 1.6, k % 2 ? 'apple' : 'pumpkin', {noLine: true}));
    return {w: 3, h: 2, solids: s}; });
  // a wine press: a great oak beam press on two uprights over a square trough, its screw and bar, a vat for the must
  add('tx_winepress', (look, sd) => { const s = []; s.push(box(.2, .2, 0, 1.3, .8, 5, 'oak', {cut: [box(.3, .3, 2, 1.2, .7, 6, 'oak')]}), box(.3, .3, 2, 1.2, .7, 3.4, 'tx_madder', {noLine: true}), box(.45, .35, 3.4, 1.05, .65, 6, 'wood'));
    for (const x of [.25, 1.25]) s.push(box(x - .06, .4, 0, x + .06, .6, 24, 'oak')); s.push(box(.1, .4, 22, 1.4, .6, 25, 'oak'), cyl(.75, .5, .06, 6, 22, 'iron'), rod([.45, .5, 20], [1.05, .5, 20], .6, 'wood'));
    barrel(s, 1.65, .5, 0, .24, 8); s.push(cyl(1.65, .5, .21, 7.6, 8, 'tx_madder', {noLine: true}));
    return {w: 2, h: 1, solids: s}; });
  // a maypole: a tall striped pole on a stone ring, a garland crown at the top, ribbons down to pegs round it
  add('tx_maypole', (look) => { const s = [], c = 1; s.push(cyl(c, c, .3, 0, 1.2, 'stone'), cyl(c, c, .06, 1.2, 62, 'cream'));
    for (let k = 0; k < 8; k++) s.push(cyl(c, c, .065, 4 + k*7, 6.5 + k*7, k % 2 ? 'red' : 'blue', {noLine: true}));
    s.push(cyl(c, c, .26, 56, 58, 'leaf', {cut: [cyl(c, c, .18, 54, 60, 'leaf')]}), sph(c, c, 63, 1.4, 'gold'));
    for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*2, x = c + Math.cos(a)*.9, y = c + Math.sin(a)*.9; s.push(rod([c + Math.cos(a)*.2, c + Math.sin(a)*.2, 56], [x, y, 1], .25, cloth(look, k), {noLine: true}), cyl(x, y, .03, 0, 2, 'wood', {noLine: true})); }
    return {w: 2, h: 2, solids: s}; });
  // archery butts: two turf butts on a bank, painted targets pinned on, arrows in them, a rack of bows at the end
  add('tx_butts', (look, sd) => { const s = []; for (const x of [.5, 2.0]){ for (let k = 0; k < 4; k++) s.push(ell(x + (k - 1.5)*.14, .5, 2 + k%2, .22, .3, 9 + hh(sd, x*10, k)*2, k % 2 ? 'turf' : 'earth', {noLine: k > 0}));
      s.push(rod([x, .82, 7], [x, .86, 7], 3.6, 'cream'), rod([x, .86, 7], [x, .87, 7], 2.4, 'red', {noLine: true}), rod([x, .87, 7], [x, .88, 7], 1.1, 'gold', {noLine: true})); }
    // (the target faces +y: an obox stood upright)
    for (let k = 0; k < 3; k++) s.push(rod([.45 + k*.08, .82, 7 + k], [.45 + k*.08, 1.0, 7 + k], .25, 'wood', {noLine: true}));
    s.push(box(2.6, .4, 0, 2.95, .6, 12, 'oak'), rod([2.65, .45, 12], [2.65, .45, 3], .5, 'wood'), rod([2.8, .45, 12], [2.8, .45, 3], .5, 'wood'), rod([2.9, .45, 12], [2.9, .45, 3], .5, 'wood'));
    return {w: 3, h: 1, solids: s}; });
  // a sheep pen of wattle hurdles, a few sheep inside, a hay rack on the hurdle
  add('tx_sheeppen', (look, sd) => { const s = []; const hurdle = (x0, y0, x1, y1) => { s.push(box(Math.min(x0, x1) - .03, Math.min(y0, y1) - .03, 0, Math.max(x0, x1) + .03, Math.max(y0, y1) + .03, 9, 'osier' in MAT ? 'osier' : 'wood')); };
    hurdle(.1, .1, 1.9, .1); hurdle(.1, 1.9, 1.3, 1.9); hurdle(.1, .1, .1, 1.9); hurdle(1.9, .1, 1.9, 1.9);
    for (const [x, y] of [[.1, .1], [1.9, .1], [.1, 1.9], [1.9, 1.9], [1, .1], [.1, 1], [1.9, 1]]) s.push(cyl(x, y, .04, 0, 11, 'wood'));
    for (let k = 0; k < 4; k++){ const x = .5 + hh(sd, k, 1)*1, y = .5 + hh(sd, k, 2)*1, a = hh(sd, k, 3) > .5; s.push(ell(x, y, 5, a ? .22 : .14, a ? .14 : .22, 3, 'fleece'), sph(x + (a ? .22 : 0), y + (a ? 0 : .22), 6.5, 1.4, k % 3 ? 'black' : 'skin'));
      for (const [dx, dy] of [[-.1, -.06], [.1, -.06], [-.1, .06], [.1, .06]]) s.push(cyl(x + dx, y + dy, .025, 0, 3, 'black', {noLine: true})); }
    s.push(box(1.35, 1.82, 6, 1.85, 1.98, 12, 'wood'), ell(1.6, 1.9, 12, .22, .08, 2, 'hay', {noLine: true}));
    return {w: 2, h: 2, solids: s}; });
  // a well sweep (a shadoof): a forked post, the long pole on its pivot with a stone weight at the short end, the bucket on its rope over a little well
  add('tx_shadoof', () => { const s = []; s.push(cyl(1.55, .5, .3, 0, 4, 'stone', {cut: [cyl(1.55, .5, .22, 1, 6, 'stone')]}), cyl(1.55, .5, .22, 0, 1.6, 'dwater', {noLine: true, noShadow: true}));
    s.push(rod([.6, .5, 0], [.6, .5, 18], 1.2, 'bark'), rod([.6, .45, 18], [.6, .4, 21], .6, 'bark'), rod([.6, .55, 18], [.6, .6, 21], .6, 'bark'));
    s.push(rod([.05, .5, 9], [1.6, .5, 27], .7, 'wood'), ell(.08, .5, 8.5, .13, .13, 2.2, 'stone'), rod([1.55, .5, 26], [1.55, .5, 9], .15, 'rope', {noLine: true}), cyl(1.55, .5, .09, 6, 9, 'oak'));
    return {w: 2, h: 1, solids: s}; });
  // a puppet booth: a tall striped booth, the little stage window with its curtains and two puppets, a bench for the children before it
  add('tx_puppetbooth', (look) => { const s = []; const a = cloth(look), b = 'cream';
    s.push(box(.2, .2, 0, .8, .65, 24, a, {cut: [box(.3, .5, 15, .7, .7, 22, a)]}), box(.3, .5, 15, .7, .58, 15.6, 'oak'), box(.21, .6, 0, .79, .66, 14, b, {noLine: true}));
    for (let k = 0; k < 3; k++) s.push(box(.24 + k*.2, .64, 1, .3 + k*.2, .67, 13, a, {noLine: true}));
    s.push(box(.28, .6, 15, .32, .68, 22, 'red', {noLine: true}), box(.68, .6, 15, .72, .68, 22, 'red', {noLine: true}), gable(.15, .15, .85, .7, 24, 29, 'x', a));
    s.push(sph(.42, .55, 17.5, 1.1, 'skin'), ell(.42, .55, 16.2, .05, .04, 1.1, 'red', {noLine: true}), sph(.58, .55, 17.5, 1.1, 'skin'), ell(.58, .55, 16.2, .05, .04, 1.1, 'blue', {noLine: true}));
    return {w: 1, h: 1, solids: s}; });
  // a swing tree: a broad old tree, a rope swing from its lower bough, the grass worn bare under it
  add('tx_swingtree', (look, sd) => { const s = [], c = 1; tree(s, c - .2, c - .2, 1.0, 66, look % 2 ? 'oakleaf' : 'birchleaf');
    s.push(rod([c - .2, c - .2, 26], [c + .7, c + .3, 30], 1.6, 'bark'), rod([c + .45, c + .1, 29], [c + .45, c + .1, 6], .15, 'rope', {noLine: true}), rod([c + .62, c + .25, 29.5], [c + .62, c + .25, 6], .15, 'rope', {noLine: true}));
    s.push(obox([c + .53, c + .17, 5.6], [.7, .5, 0], [-.5, .7, 0], [0, 0, 1], .3*K, .1*K, .4, 'oak'), ell(c + .5, c + .2, 0, .4, .3, .3, 'earth', {noLine: true, noShadow: true}));
    return {w: 2, h: 2, solids: s}; });
  // a chestnut seller's brazier: an iron drum of coals on legs, a pan of chestnuts on it, paper cones in a basket
  add('tx_chestnuts', () => { const s = []; for (const [x, y] of [[.32, .32], [.68, .32], [.5, .68]]) s.push(rod([x, y, 0], [.5 + (x - .5)*.5, .5 + (y - .5)*.5, 8], .5, 'iron'));
    s.push(cyl(.5, .5, .22, 8, 12, 'iron', {cut: [cyl(.5, .5, .18, 10, 14, 'iron')]}), cyl(.5, .5, .18, 10, 11, 'ember', {noLine: true}), cyl(.5, .5, .25, 12.4, 13, 'iron'), ell(.5, .5, 13.3, .18, .18, .6, 'chestnut', {noLine: true}));
    s.push(cyl(.8, .82, .1, 0, 3, 'willow'), ...[0, 1, 2].map(k => cone(.76 + k*.04, .8, .02, .035, 3, 5, 'cream', {noLine: true})));
    return {w: 1, h: 1, solids: s}; });
  // a lantern string: three posts with a line of lanterns swagged between them over a lane's edge (lit at dusk)
  add('tx_lanternline', (look) => { const s = []; for (const x of [.1, 1.5, 2.9]) s.push(cyl(x, .5, .05, 0, 28, 'wood'), sph(x, .5, 28.5, .9, 'iron'));
    for (let k = 0; k < 2; k++){ const x0 = .1 + k*1.4, n = 4; for (let j = 0; j < n; j++){ const t0 = j/n, t1 = (j + 1)/n, z0 = 27 - Math.sin(t0*Math.PI)*5, z1 = 27 - Math.sin(t1*Math.PI)*5; s.push(rod([x0 + t0*1.4, .5, z0], [x0 + t1*1.4, .5, z1], .15, 'rope', {noLine: true})); }
      for (let j = 1; j < 4; j++){ const t = j/4, x = x0 + t*1.4, z = 27 - Math.sin(t*Math.PI)*5; s.push(rod([x, .5, z], [x, .5, z - 2], .1, 'iron', {noLine: true}), ell(x, .5, z - 3.4, .07, .07, 1.5, (look + j) % 3 ? 'glassamber' : 'glassrose', {glow: true, noLine: true})); } }
    return {w: 3, h: 1, solids: s}; });
  // a watch box: a little sentry house of boards with a pent roof, a halberd leant by it, a lantern on a hook
  add('tx_watchbox', () => { const s = []; s.push(box(.2, .2, 0, .8, .8, 22, 'newwood', {cut: [box(.28, .7, 2, .72, .9, 18, 'newwood')]}), box(.28, .28, 0, .72, .72, 1, 'wood'), pent(.12, .12, .88, .88, 26, 22, 'y', 'shingle'));
    s.push(rod([.9, .78, 0], [.95, .85, 28], .45, 'wood'), obox([.95, .85, 26], [0, 0, 1], [1, 0, 0], [0, 1, 0], 3, .1*K, .1, 'iron'), rod([.2, .82, 18], [.12, .9, 18], .3, 'iron', {noLine: true}), cyl(.12, .9, .05, 14, 17, 'lampglass', {glow: true}));
    return {w: 1, h: 1, solids: s}; });
  // a cherry tree in blossom on the green, petals fallen in a ragged ring under it
  add('tx_cherrytree', (look, sd) => { const s = [], c = 1; tree(s, c, c, .85, 52, 'blossom');
    for (let k = 0; k < 7; k++){ const a = k/7*Math.PI*2 + hh(sd, k, 1), d = .45 + hh(sd, k, 2)*.35; s.push(ell(c + Math.cos(a)*d, c + Math.sin(a)*d, 0, .12 + hh(sd, k, 3)*.1, .1,   .25, 'blossom', {noLine: true, noShadow: true})); }
    return {w: 2, h: 2, solids: s}; });
  // a heap of rubble where an old house came down: broken wall stubs, ragged lumps of stone and a charred beam (never a cut edge)
  add('tx_rubble', (look, sd) => { const s = []; heap(s, .1, .1, 1.9, 1.9, 7, 'stone', sd, 9);
    s.push(box(.12, .15, 0, .38, 1.1 + hh(sd, 1, 1)*.4, 9 + hh(sd, 2, 2)*5, 'stone'), box(.12, .15, 9, .38, .5 + hh(sd, 3, 3)*.3, 14 + hh(sd, 4, 4)*4, 'stone'), box(.38, .12, 0, 1.0 + hh(sd, 5, 5)*.3, .36, 7 + hh(sd, 6, 6)*4, 'stone'));
    s.push(rod([.5, 1.6, 1], [1.7, .9, 4], 1.6, 'char'), ...[0, 1, 2, 3].map(k => ell(.7 + k*.3, 1.3 - k*.15, 1, .1, .08, 1.4 + hh(sd, k, 7), 'brick', {noLine: true})));
    return {w: 2, h: 2, solids: s}; });
  // the cobbler's stall: boots and shoes on a stepped rack, lasts on the counter, a hide hung up, a little leather awning
  add('tx_cobblerstall', (look) => { const s = []; posts(s, [[.1, .15], [1.9, .15], [.1, .85], [1.9, .85]], 0, 24, .04, 'oak'); s.push(pent(-.05, 0, 2.05, 1.0, 28, 22, 'y', 'leather'));
    s.push(box(.1, .65, 0, 1.9, .95, 10, 'oak')); for (let k = 0; k < 3; k++) s.push(box(.2, .2 + k*.12, 0, 1.8, .3 + k*.12, 5 + k*4, 'wood'));
    for (let i = 0; i < 6; i++) for (let k = 0; k < 2; k++) s.push(ell(.35 + i*.26, .25 + k*.12, 5.8 + k*4, .07, .04, 1.2, (i + look) % 2 ? 'leather' : 'black', {noLine: true}));
    for (let i = 0; i < 4; i++) s.push(ell(.4 + i*.36, .8, 11, .1, .05, 1, 'oak', {noLine: true})); s.push(box(1.7, .12, 10, 1.85, .16, 21, 'tanbark' in MAT ? 'tanbark' : 'leather', {noLine: true}));
    return {w: 2, h: 1, solids: s}; });
  // the chandler's stall: candles hung by their wicks in bunches from a pole, tallow cakes and a tub on the counter, a striped awning
  add('tx_candlestall', (look) => { const s = []; posts(s, [[.1, .15], [1.9, .15], [.1, .85], [1.9, .85]], 0, 24, .04, 'oak'); stripes(s, -.05, 2.05, 0, 1.0, 28, 22, cloth(look, 3), 'cream');
    s.push(box(.1, .65, 0, 1.9, .95, 10, 'oak'), rod([.15, .3, 20], [1.85, .3, 20], .5, 'wood'));
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) s.push(cyl(.3 + i*.35 + j*.04, .3 + (j % 2)*.04, .022, 11, 19.5, 'cream', {noLine: true}));
    s.push(box(.3, .72, 10, .9, .9, 11.6, 'tx_fat'), cyl(1.4, .8, .14, 10, 13, 'oak'), cyl(1.4, .8, .12, 12.4, 12.8, 'tx_fat', {noLine: true}));
    return {w: 2, h: 1, solids: s}; });

  return true;
}

/* ================================================================ the placing: townDress (view only) */
/* How many of the new pieces a town takes, the knob for the later density step (the user wants busier places after
   WebGL): SWAP is the share of the old pieces of each kind a new one stands in for (the frame cost unchanged; swapMax the most in one town), ADD the
   most set pieces added to each kind of ground (the square, the greens, the yards, the quays, the shops' doors) */
export const TOWN_MORE = {swap: .3, swapMax: 18, add: {square: 3, green: 3, yard: 5, quay: 3, door: 4}};
// a new piece may stand in for an old one of the same footprint where it stands (its front kept), by the town's country
const SWAPS = {
  stall: ['tx_meatstall', 'tx_breadstall', 'tx_potstall', 'tx_clothstall', 'tx_fruitstall', 'tx_spicestall', 'tx_cheesestall', 'tx_flowerstall', 'tx_cagestall', 'tx_tinkerstall', 'tx_cookstall', 'tx_alestall', 'tx_bookstall', 'tx_herbstall', 'tx_furstall', 'tx_saltstall', 'tx_cobblerstall', 'tx_candlestall'],
  booth: ['tx_meatstall', 'tx_breadstall', 'tx_potstall', 'tx_clothstall', 'tx_fruitstall', 'tx_spicestall', 'tx_cheesestall', 'tx_furstall', 'tx_saltstall', 'tx_cobblerstall', 'tx_candlestall'],
  marketcart: ['tx_flowercart', 'tx_milkcart', 'tx_tinkerstall', 'tx_ashcart'],
  pump: ['tx_icewell'], shrine: ['tx_streetshrine', 'tx_lanternshrine', 'tx_mossshrine'], noticeboard: ['tx_noticepillar'], pillory: ['tx_stocks'], trough: ['tx_pumptrough'],
  rainbarrel: ['tx_waterbutt', 'tx_firebuckets'], planter: ['tx_planterbay', 'tx_sundial', 'tx_birdbath'],
  cratestack: ['tx_tarpcrates', 'tx_sacktruck'], barrelstack: ['tx_tarpcrates', 'tx_sacktruck'], handcart: ['tx_sacktruck', 'tx_grinderbarrow'],
  cargo: ['tx_fishboxes', 'tx_netheap', 'tx_capstan', 'tx_crabpots', 'tx_tarpot', 'tx_ropebollard'],
  stonebench: ['tx_slagbench'], woodstack: ['tx_skirack', 'tx_snowheap'], firewood: ['tx_snowheap', 'tx_skirack'],
  shed: ['tx_woodshed', 'tx_henhouse', 'tx_beeskeps', 'tx_herbbeds', 'tx_caskrack', 'tx_smokehut', 'tx_eelsmoke', 'tx_wheelwright']};
// set pieces added on open ground, by where: [id, weight]; a piece with biomes goes only to its countries
const ADDS = {
  square: [['tx_arcade3', 3], ['tx_markethall', 2], ['tx_coverstall', 4], ['tx_wellhouse', 2], ['tx_fountsteps', 2], ['tx_marketcross', 3], ['tx_pillory2', 1], ['tx_troughrow', 2], ['tx_wagonunload', 3], ['tx_bandstand', 1], ['tx_statuegroup', 2], ['tx_obelisk', 1], ['tx_marketbell', 1], ['tx_measures', 1], ['tx_warmfire', 3], ['tx_tallydesk', 1], ['tx_cistern', 2], ['tx_maypole', 1], ['tx_puppetbooth', 2], ['tx_chestnuts', 2], ['tx_watchbox', 1]],
  green: [['tx_treebench', 3], ['tx_pergola', 2], ['tx_arbour', 2], ['tx_gazebo', 1], ['tx_beergarden', 2], ['tx_alebench', 2], ['tx_skittles', 2], ['tx_quoits', 1], ['tx_dovetower', 2], ['tx_washhouse', 1], ['tx_houseframe', 2], ['tx_bandstand', 1], ['tx_sundial', 1], ['tx_birdbath', 1], ['tx_stonetable', 1], ['tx_preachcross', 1], ['tx_warmfire', 2], ['tx_snowheap', 1], ['tx_mossshrine', 1], ['tx_maypole', 2], ['tx_butts', 1], ['tx_swingtree', 2], ['tx_cherrytree', 2], ['tx_puppetbooth', 1], ['tx_lanternline', 1], ['tx_rubble', 1]],
  yard: [['tx_laundry', 3], ['tx_woodshed', 3], ['tx_henhouse', 3], ['tx_pigsty', 2], ['tx_vegbeds', 3], ['tx_herbbeds', 2], ['tx_beeskeps', 2], ['tx_dovepost', 1], ['tx_staddlebin', 1], ['tx_cartshed', 1], ['tx_caskrack', 1], ['tx_stonetable', 1], ['tx_duckhouse', 1], ['tx_sledgerack', 2], ['tx_skirack', 1], ['tx_eelsmoke', 1], ['tx_sheeppen', 2], ['tx_bakeoven', 1], ['tx_shadoof', 1], ['tx_winepress', 1]],
  craft: [['tx_dyevats', 3], ['tx_tanpits', 2], ['tx_cooperyard', 3], ['tx_sawpit', 2], ['tx_wheelwright', 2], ['tx_houseframe', 2], ['tx_caskrack', 2], ['tx_cartshed', 1], ['tx_cokeheap', 3], ['tx_ashcart', 2], ['tx_bakeoven', 1], ['tx_cidermill', 1], ['tx_winepress', 1], ['tx_rubble', 1]],
  quay: [['tx_fishslabs', 3], ['tx_treadcrane', 2], ['tx_cargonet', 3], ['tx_quaybarrels', 3], ['tx_anchorchain', 2], ['tx_spars', 2], ['tx_tallydesk', 2], ['tx_baitboard', 2], ['tx_smokehut', 1], ['tx_capstan', 2], ['tx_netheap', 2], ['tx_tarpot', 1], ['tx_saltstall', 1]],
  door: {inn: ['tx_gallowsign', 'tx_mountblock', 'tx_hitchpost', 'tx_alebench'], tavern: ['tx_gallowsign', 'tx_alebench', 'tx_aboard'], stables: ['tx_mountblock', 'tx_hitchpost', 'tx_troughrow'], smithy: ['tx_grinderbarrow', 'tx_wheelwright'],
    bakery: ['tx_aboard', 'tx_sacktruck', 'tx_bakeoven'], tradepost: ['tx_tarpcrates', 'tx_sacktruck', 'tx_wagonunload'], temple: ['tx_lanternshrine', 'tx_preachcross'], shrine: ['tx_streetshrine', 'tx_mossshrine'], apothecary: ['tx_herbbeds', 'tx_aboard'],
    tailor: ['tx_aboard', 'tx_dyevats'], library: ['tx_aboard'], guild: ['tx_noticepillar', 'tx_obelisk', 'tx_watchbox'], bathhouse: ['tx_waterbutt'], spa: ['tx_waterbutt'], fishhall: ['tx_fishboxes', 'tx_baitboard'], jeweller: ['tx_planterbay'], bank: ['tx_planterbay', 'tx_bollards']}};

/* A: what the town's layout gives (view/citymap.js): {P, kind, country, PL (the placer), objs, W, H, at, tiles, used, street,
   ZN, fk, sky, bld, yards, market, doorOut, hash, entry, footOf, faced, rotOf, frontOf, FLOOR, WATER}. Returns how many it
   placed and swapped. Every choice is a hash of the place and the cell, so a town is the same each time it is built */
export function townDress(A){
  const {P, kind, country, PL, objs, W, H, at, tiles, used, street, ZN, bld, yards, market, hash, entry, footOf, faced, rotOf, frontOf, FLOOR, WATER} = A;
  const C = TOWN_MORE, cold = /^(snow|glacier|tundra|alpine)$/.test(country), seen = new Set(), door = new Set(A.doorOut || []), out = {swap: 0, add: 0};
  const fitsLand = id => { const e = entry(id); if (!e) return false; const b = e.biomes; if (!b) return !A.north; return b.includes(country) || (cold && b.includes('snow')); };      // (a northern place takes only the north's own)
  const pick = (L, h) => { const ok = L.filter(q => fitsLand(Array.isArray(q) ? q[0] : q)); if (!ok.length) return null; let t = 0; for (const q of ok) t += Array.isArray(q) ? q[1] : 1; let u = (h % 10007)/10007*t; for (const q of ok){ u -= Array.isArray(q) ? q[1] : 1; if (u < 0) return Array.isArray(q) ? q[0] : q; } const q = ok[0]; return Array.isArray(q) ? q[0] : q; };
  // 1. the swaps: an old piece's place taken by a new one of the same footprint, faced the same way
  const order = objs.filter(o => SWAPS[o.type] && !o.in).map(o => [hash('txo', P.id, o.x, o.y), o]).sort((a, b) => a[0] - b[0]).map(q => q[1]);      // (in a hashed order, so the swaps spread over the town)
  for (const o of order){ if (out.swap >= C.swapMax) break; const L = SWAPS[o.type]; if (!L || (o.type === 'cargo' && !A.docks) || o.in || hash('txs', P.id, o.x, o.y) % 1000 >= C.swap*1000) continue;
    const to = pick(L, hash('txw', P.id, o.x, o.y)); if (!to) continue; const r0 = rotOf(o.type, o.v), f0 = frontOf(o.type, o.v), e = entry(to);
    const fr = e && e.front != null ? (typeof e.front === 'function' ? e.front(0) : e.front) : 0, rot = f0 == null ? r0 : (f0 - fr + 4) & 3;
    let v = null; for (const rt of [rot, (rot + 2) & 3, (rot + 1) & 3, (rot + 3) & 3]){ const vv = faced(hash('txl', P.id, o.x, o.y) % 4, rt), [w, h] = footOf(to, vv); if (w === o.w && h === o.h){ v = vv; break; } }
    if (v == null) continue; const q = PL.ledger.find(z => z.item === o); o.type = to; o.v = v; if (q){ q.id = to; q.v = v; } seen.add(to); out.swap++; }
  // 2. the additions: a set piece on open ground with a clear cell all round it (never splitting a square, a green or a
  // yard, never at a door, never on the water), each kind of ground taking at most C.add of them
  const clear = (x, y, w, h, o) => { o = o || {}; for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++){ const i = at(xx, yy); if (i < 0) return false; const inside = xx >= x && xx < x + w && yy >= y && yy < y + h;
      if (door.has(i)) return false; if (inside){ if (tiles[i] !== FLOOR || used[i] || (!o.street && street[i]) || (o.zn != null && ZN[i] !== o.zn)) return false; }
      else if (!o.tight && (tiles[i] !== FLOOR || used[i])) return false; else if (o.tight && tiles[i] === WATER) return false; } return true; };
  // the way a piece at (x, y) over w x h should face (0 +y, 1 +x, 2 -y, 3 -x): to the square's middle, or to the nearest street
  const want = (x, y, w, h, f) => { if (f === 'centre' && market){ const dx = market.x + market.w/2 - x - w/2, dy = market.y + market.h/2 - y - h/2; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 0 : 2); }
    if (f !== 'lane') return null; for (let r = 1; r <= 3; r++) for (const [d, xs, ys] of [[0, [x, x + w - 1], [y + h - 1 + r]], [1, [x + w - 1 + r], [y, y + h - 1]], [2, [x, x + w - 1], [y - r]], [3, [x - r], [y, y + h - 1]]]){
      for (let yy = ys[0]; yy <= ys[ys.length - 1]; yy++) for (let xx = xs[0]; xx <= xs[xs.length - 1]; xx++){ const i = at(xx, yy); if (i >= 0 && street[i] && tiles[i] === FLOOR) return d; } } return null; };
  // a piece put down on its own turn, or the turn that faces it the way its place wants, its footprint and a clear cell all round checked first
  const place = (id, x, y, rot, o) => { o = o || {}; const lk = hash('txa', P.id, x, y) % 4, rots = [rot, (rot + 1) & 3, (rot + 2) & 3, (rot + 3) & 3];
    let best = null; for (const rt of rots){ const v = faced(lk, rt), [w, h] = footOf(id, v); if (!clear(x, y, w, h, o)) continue; const d = o.face ? want(x, y, w, h, o.face) : null;
      if (d == null || frontOf(id, v) === d){ best = v; break; } if (best == null) best = v; }
    if (best == null) return null; const q = PL.put(id, x, y, best); if (q){ seen.add(id); out.add++; } return q; };
  const tryIn = (R, list, n, tag, o) => { let k = 0; for (let t = 0; t < 40 && k < n; t++){ const id = pick(list, hash('txp', P.id, tag, t)); if (!id) return k; const rot = hash('txr', P.id, tag, t) & 3;
      const x = R.x + hash('txx', P.id, tag, t) % Math.max(1, R.w), y = R.y + hash('txy', P.id, tag, t) % Math.max(1, R.h); if (place(id, x, y, rot, o)) k++; } return k; };
  // the square: in its open middle ring, faced to its centre (not a round market's: its ring and the streets' ways in are kept clear)
  if (market && kind !== 'camp' && kind !== 'fair' && !bld.some(b => b.svc === 'market' && b.round)) tryIn({x: market.x + 2, y: market.y + 2, w: market.w - 4, h: market.h - 4}, ADDS.square, C.add.square, 'sq', {street: true, face: 'centre'});
  // the greens and the other open ground inside (ZN 3 that is not a yard)
  const yardCell = new Set(); for (const Y of yards) for (let y = Y.y; y < Y.y + Y.h; y++) for (let x = Y.x; x < Y.x + Y.w; x++) yardCell.add(at(x, y));
  { let k = 0; for (let t = 0; t < 400 && k < C.add.green; t++){ const x = hash('tgx', P.id, t) % W, y = hash('tgy', P.id, t) % H, i = at(x, y); if (i < 0 || ZN[i] !== 3 || yardCell.has(i)) continue;
      const id = pick(ADDS.green, hash('tgp', P.id, t)); if (id && place(id, x, y, hash('tgr', P.id, t) & 3, {zn: 3})) k++; } }
  // the yards: a household's, a craftsman's (by its zone), each yard at most one new piece, inside its fence
  { let k = 0; const order = yards.map((Y, j) => [hash('tyo', P.id, Y.x, Y.y), j]).sort((a, b) => a[0] - b[0]);
    for (const [, j] of order){ if (k >= C.add.yard) break; const Y = yards[j], craft = Y.zone === 'craft' || (Y.B && /^(smithy|forge|tailor|tradepost|store)$/.test(Y.B.svc || '')) || kind === 'mining';
      const list = craft ? ADDS.craft : ADDS.yard; for (let t = 0; t < 6; t++){ const id = pick(list, hash('typ', P.id, Y.x, Y.y, t)); if (!id) break; const rot = hash('tyr', P.id, Y.x, t) & 3, [w, h] = footOf(id, faced(0, rot));
        if (w > Y.w || h > Y.h) continue; const x = Y.x + hash('tyx', P.id, Y.y, t) % (Y.w - w + 1), y = Y.y + hash('tyy', P.id, Y.x, t) % (Y.h - h + 1);
        let inYard = true; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (!yardCell.has(at(xx, yy))) inYard = false; if (!inYard) continue;
        if (place(id, x, y, rot, {tight: true, zn: 3})){ k++; break; } } } }
  // the quays: open paving or planks by the water, faced to it
  if (A.docks){ let k = 0; for (let t = 0; t < 300 && k < C.add.quay; t++){ const x = hash('tqx', P.id, t) % W, y = hash('tqy', P.id, t) % H, i = at(x, y); if (i < 0 || tiles[i] !== FLOOR || !A.nearWater(x, y, 3)) continue;
      const id = pick(ADDS.quay, hash('tqp', P.id, t)); if (id && place(id, x, y, hash('tqr', P.id, t) & 3, {street: true, face: 'lane'})) k++; } }
  // by the shops' doors: what each trade leaves out, a cell or two along the frontage, faced to the street
  { let k = 0; for (const b of bld){ if (k >= C.add.door) break; if (b.open || !b.doors || !b.doors.length) continue; const L = ADDS.door[b.svc]; if (!L || hash('tdd', P.id, b.x, b.y) % 3) continue;
      const [dx0, dy0, sx, sy] = b.doors[0], ox = dx0 + sx, oy = dy0 + sy, lx = sy ? 1 : 0, ly = sx ? 1 : 0, id = pick(L, hash('tdp', P.id, b.x, b.y)); if (!id) continue;
      for (const s of [3, -3, 4, -4]){ const x = ox + lx*s, y = oy + ly*s; if (place(id, x, y, hash('tdr', b.x, b.y) & 3, {street: true, face: 'lane', tight: true})){ k++; break; } } } }
  out.kinds = seen.size; return out; }
