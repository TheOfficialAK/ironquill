/* The yard's things as they are built in life (rows 2, 3, 4, 6, 7, 9 and 10 of the look over: strangers saw an onion, a
   spider, a drum, clubs, golden sacks, a xylophone and a blank slab): haystacks, a pot hung over its fire, church candles
   burnt to stubs, signposts, beehives, weapon racks and privies. The look a placer gives keeps its meaning (a signpost's
   arms, a rack's arms, a privy's timber); which of its versions stands on a cell is src/world/catalogue.js ownLooks.
   tips: the live points on a small piece (view/world.js drawTips): a candle's wick, a cook fire's flames, steam, bees.
   View only. */
export function yardProps(MODELS, MAT, P){ const {polyOf, box, cyl, cone, rod, ell, sph, obox, pent, gable, prismN, R5, hh, K} = P, NL = {noLine: true}, LT = {noLine: true, noShadow: true};
  Object.assign(MAT, {
    mhay: {r: R5('#f2de94', '#dabd68', '#ba9744', '#8e6f30', '#5c4722'), tex: 'strand'}, mstraw: {r: R5('#ecd28e', '#d4b46a', '#b6944e', '#8e7038', '#5a4624'), tex: 'coil'},
    cloom: {r: R5('#cfc4ac', '#b5a88e', '#978a72', '#756a56', '#4e463a'), tex: 'coil'}, bgrey: {r: R5('#bdb4a6', '#a29888', '#857b6c', '#665e52', '#443e36'), tex: 'boards'}, bpale: {r: R5('#f0e4c6', '#d8c8a2', '#b8a47e', '#8a7858', '#54483a')}, bshingle: {r: R5('#a89a88', '#8f8170', '#75695a', '#5a5046', '#3c3530'), tex: 'shake'}, bwood: {r: R5('#b98e60', '#9c7448', '#7d5a36', '#5e4226', '#3c2816'), tex: 'boards'},
    wax: {r: R5('#f4e6c4', '#e2cc9c', '#c6a874', '#9c7c50', '#6e5434')}, copper: {r: R5('#f0ac7c', '#d08054', '#a65c38', '#784026', '#4c2818')}, stew: {r: R5('#e8a860', '#cc8440', '#a8642c', '#80481e', '#542e14')}, pottage: {r: R5('#c4c478', '#a4a458', '#828242', '#606030', '#3e3e20')}});
  const norm = (n, p) => { const l = Math.hypot(...n), m = n.map(v => v/l); return [m[0], m[1], m[2], m[0]*p[0] + m[1]*p[1] + m[2]*p[2]]; };
  /* a flat board standing on edge: its outline (points along it and up, in px, turning one way round) set off from (x, y, z) at angle a, t thick, off px out from the middle */
  const board = (x, y, z, a, pts, t, off, m, o) => { const c = Math.cos(a), s = Math.sin(a), at = (u, h, w) => [x*K + c*u - s*w, y*K + s*u + c*w, z + h], pl = [], bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], du = q[0] - p[0], dh = q[1] - p[1]; pl.push(norm([c*dh, s*dh, -du], at(p[0], p[1], 0))); for (const w of [off - t/2, off + t/2]) at(p[0], p[1], w).forEach((v, k) => { const e = k < 2 ? v/K : v; bb[k] = Math.min(bb[k], e); bb[k + 3] = Math.max(bb[k + 3], e); }); });
    pl.push(norm([-s, c, 0], at(0, 0, off + t/2)), norm([s, -c, 0], at(0, 0, off - t/2))); return polyOf(pl, bb, m, o); };
  /* a thing of boxes gone out of true: leant along x by f and y by e, px a px of height */
  const lean = (S, f, e) => S.map(q => { const t = Object.assign({}, q), g = v => v/K; t.pl = q.pl.map(([a, b, c, d]) => [a, b, c - f*a - e*b, d]); const z0 = q.bb[2], z1 = q.bb[5];
    t.bb = [q.bb[0] + Math.min(g(f*z0), g(f*z1)), q.bb[1] + Math.min(g(e*z0), g(e*z1)), z0, q.bb[3] + Math.max(g(f*z0), g(f*z1)), q.bb[4] + Math.max(g(e*z0), g(e*z1)), z1]; return t; });
  /* grass and stones about a foot; a ring of stones */
  const tuft = (s, x, y, h, m = 'grass') => { for (const d of [-1, 0, 1]) s.push(rod([x + d*.02, y - d*.02, 0], [x + d*.07, y - d*.05, h - Math.abs(d)], .45, m, LT)); };
  const fork = (s, a, b, m = 'oak') => { s.push(rod(a, b, .6, m)); const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0]*K, d[1]*K, d[2]), u = [d[0]/l, d[1]/l, d[2]/l]; for (const k of [-1, 0, 1]) s.push(rod([b[0] + k*.05, b[1] - k*.05, b[2]], [b[0] + k*.07 + u[0]*5, b[1] - k*.07 + u[1]*5, b[2] + u[2]*5], .4, 'steel', NL)); };

  MODELS.haystack = (v) => { const k = v % 6, h = (a, b) => hh(a, b, 900 + k), s = [];
    /* the loose hay about its foot, and wisps sticking out all over it */
    const spill = (r) => { for (let i = 0; i < 7; i++){ const a = i*.9 + h(i, 1)*.7, q = r + h(i, 2)*.07; s.push(ell(.5 + Math.cos(a)*q, .5 + Math.sin(a)*q, 0, .13 + h(i, 3)*.05, .13, .7 + h(i, 4)*.9, 'mhay', LT)); } };
    /* forkfuls thrown up in rounds, each lying over the one below: [how far out, height] */
    const mats = (L, dx = 0, dy = 0) => L.forEach(([r, z], j) => { const n = Math.max(4, Math.round(r*17)); for (let i = 0; i < n; i++){ const a = (i + h(i, j + 20)*.7)/n*6.283 + j, w = .1 + h(i, j + 30)*.05; s.push(ell(.5 + dx + Math.cos(a)*r, .5 + dy + Math.sin(a)*r, z + (h(i, j + 40) - .5)*2.4, w, w, 2 + h(i, j + 50)*1.3, 'mhay', NL)); } });
    const wisps = (L, n) => { for (let i = 0; i < n; i++){ const a = i*2.4 + h(i, 5), [r, z] = L[i % L.length], x = .5 + Math.cos(a)*r, y = .5 + Math.sin(a)*r; s.push(rod([x, y, z], [x + Math.cos(a)*.13, y + Math.sin(a)*.13, z - 1 - h(i, 6)*3.5], .45, 'mhay', LT)); } };
    /* the heap laid up in forkfuls: [radius at its foot, radius at its top, foot, top, how far out of true] */
    const heap = L => { for (const [r0, r1, z0, z1, dx = 0, dy = 0] of L) s.push(cone(.5 + dx, .5 + dy, r0, r1, z0, z1, 'mhay')); };
    if (k === 0 || k === 5){ const T = k ? 23 : 25;      /* built round its pole, the hay combed down so the rain runs off, a fork left in it */
      heap(k ? [[.38, .46, 0, 6], [.47, .44, 6, 10.5, .01], [.45, .35, 10.5, 15.5, -.01], [.37, .21, 15.5, 19.5, .02], [.22, .06, 19.5, 22, .03]] : [[.36, .44, 0, 6], [.46, .43, 6, 11, -.01], [.44, .34, 11, 16.5, .01], [.35, .2, 16.5, 21], [.21, .06, 21, 24, -.01]]);
      s.push(rod([.5, .5, T - 4], [k ? .56 : .48, .49, T + 5], .8, 'oak')); wisps([[.45, 8], [.43, 12], [.34, 16], [.41, 5]], 22); mats([[.38, 6], [.36, 11.5], [.26, 16.5]]); spill(.36);
      if (!k) fork(s, [.97, .72, 0], [.78, .6, 19]); else for (const [a, b] of [[.7, 2.6], [2.2, 4]]) s.push(rod([.5 + Math.cos(a)*.5, .5 + Math.sin(a)*.5, 0], [.5 + Math.cos(a)*.16, .5 + Math.sin(a)*.18, 20], .7, 'bark')); }      /* (poles leant on it against the wind) */
    else if (k === 1){      /* half used: a slice cut down its near side with the hay knife, what was cut lying before it */
      heap([[.4, .46, 0, 7], [.47, .44, 7, 12.5], [.45, .3, 12.5, 19], [.31, .07, 19, 24.6]]); s.forEach(q => q.cut = [box(-.2, .6, 6, .66, 1.3, 40, 'mhay'), box(-.2, .74, 1.4, .8, 1.3, 40, 'mhay')]);
      wisps([[.45, 9], [.4, 14]], 8); spill(.4); s.push(ell(.3, .9, 0, .2, .13, 2.4, 'mhay', NL)); fork(s, [.1, .86, 0], [.2, .7, 14]); }
    else if (k === 2){      /* roped down under stones, low and broad and slumped to one side */
      heap([[.42, .47, 0, 7, .01], [.47, .44, 7, 11.5, .02], [.44, .3, 11.5, 18, .04, .02], [.31, .08, 18, 24.5, .07, .03]]);
      for (const a of [.3, 1.87, 3.44, 5.01]){ const p = (r, z, d) => [.5 + d + Math.cos(a)*r, .5 + d*.5 + Math.sin(a)*r, z]; s.push(rod(p(.05, 25, .07), p(.32, 18.4, .04), .5, 'rope', LT), rod(p(.32, 18.4, .04), p(.47, 11, .02), .5, 'rope', LT), rod(p(.47, 11, .02), p(.49, 5, .01), .4, 'rope', LT), ell(...p(.5, 4, 0), .06, .06, 2, 'rstone')); }
      wisps([[.47, 8], [.42, 13]], 14); mats([[.4, 7.5], [.34, 13]]); spill(.42); }
    else if (k === 3){      /* a cock and the small one raked up beside it */
      heap([[.3, .36, 0, 6, -.13, -.1], [.37, .34, 6, 10.5, -.13, -.1], [.35, .25, 10.5, 17.6, -.12, -.1], [.26, .05, 17.6, 24.6, -.11, -.1], [.2, .23, 0, 3.4, .29, .25], [.23, .17, 3.4, 7, .29, .25], [.18, .04, 7, 11, .3, .25]]); wisps([[.4, 5], [.34, 9]], 6); mats([[.3, 6], [.27, 11.5]], -.12, -.1); mats([[.16, 4]], .29, .25); spill(.38); fork(s, [.95, .5, 0], [.74, .34, 16]); }
    else {      /* hay hung to dry on a rack of three poles: open beneath, the poles crossed above it */
      for (const a of [.9, 3, 5.1]) s.push(rod([.5 + Math.cos(a)*.42, .5 + Math.sin(a)*.42, 0], [.5 - Math.cos(a)*.07, .5 - Math.sin(a)*.07, 28], .85, 'bark'));
      s.push(cyl(.5, .5, .24, 0, 5, 'soot', LT)); heap([[.44, .4, 5, 9, .01], [.46, .4, 8, 13], [.42, .3, 12, 17.5], [.32, .1, 16.5, 23]]); wisps([[.42, 7], [.42, 8], [.4, 6]], 24); mats([[.36, 9], [.32, 13.5]]); s.push(ell(.3, .9, 0, .14, .1, 2, 'mhay', NL)); }
    return {w: 1, h: 1, solids: s}; };

  MODELS.cookpot = (v) => { const k = v % 4, h = (a, b) => hh(a, b, 940 + k), s = [], c = .5, body = k === 2 ? 'copper' : 'iron', food = ['stew', 'pottage', 'water', 'stew'][k], zp = 5;
    /* the hearth: a ring of field stones round ash and embers, billets laid in from its edge */
    s.push(cyl(c, c, .33, 0, .7, 'ash', LT)); for (let i = 0; i < 9; i++){ const a = i*.698 + h(i, 1)*.25; s.push(ell(c + Math.cos(a)*.36, c + Math.sin(a)*.36, .6, .075 + h(i, 2)*.02, .07, 1.7 + h(i, 3)*.8, i % 3 ? 'rstone' : 'stone')); }
    for (const [a, l] of [[.55, .44], [2.5, .4], [1.55, .36]]) s.push(rod([c + Math.cos(a)*l, c + Math.sin(a)*l, 1.6], [c + Math.cos(a)*.04, c + Math.sin(a)*.04, 2.2], .9, 'char', NL)); s.push(ell(c, c, 1.2, .15, .15, 1.4, 'ember', LT));
    /* what it hangs from: three irons, two forked sticks and a bar, three lashed poles, a crook of iron driven in by the fire */
    let top = 15; const feet = k === 1 ? [] : [[.1, .84], [.86, .08], [.12, .12]];
    if (k === 1){ for (const [x, y] of [[.06, .94], [.94, .06]]) s.push(rod([x, y, 0], [x, y, 12.8], .75, 'bark'), rod([x, y, 12.4], [x + (x - c)*.12, y + (y - c)*.12, 15.4], .5, 'bark', NL)); s.push(rod([.01, .99, 14.2], [.99, .01, 14.6], .65, 'oak')); top = 14.4; }
    else if (k === 3){ s.push(rod([.12, .12, 0], [.16, .16, 13.4], .8, 'iron'), rod([.16, .16, 13.4], [.3, .3, 15.4], .7, 'iron'), rod([.3, .3, 15.4], [.5, .5, 14.6], .7, 'iron'), rod([.15, .15, 6], [.36, .36, 14.6], .5, 'iron', NL)); top = 14.6; }
    else { for (const [x, y] of feet) s.push(rod([x, y, 0], [c + (c - x)*.07, c + (c - y)*.07, 15.6], k ? .75 : .55, k ? 'bark' : 'iron', k ? null : NL)); if (k) s.push(rod([.46, .46, 14], [.54, .54, 14.6], 1.1, 'rope', NL)); }
    /* the pot: a round belly narrowing to a neck, a turned-out rim, the food in it, its bail up to the hook */
    const cut = {cut: [cyl(c, c, .185, zp + 4, zp + 12, body)]};
    s.push(rod([c, c, top], [c, c, zp + 8], .4, 'iron', NL), ell(c, c, zp + 2, .245, .245, 3.6, body, cut), cone(c, c, .215, .235, zp + 3.8, zp + 5.3, body, cut), cyl(c, c, .19, zp + 3, zp + 4.4, food, LT));
    for (const d of [-1, 1]) s.push(rod([c + d*.165, c - d*.165, zp + 5], [c + d*.09, c - d*.09, zp + 7.6], .4, 'iron', NL), rod([c + d*.09, c - d*.09, zp + 7.6], [c, c, zp + 8.4], .4, 'iron', NL));
    if (food === 'stew') s.push(sph(c + .05, c + .03, zp + 4.5, .8, 'pumpkin', LT), sph(c - .07, c + .06, zp + 4.5, .7, 'cabbage', LT)); if (k !== 2) s.push(rod([c + .1, c - .04, zp + 4], [c + .27, c - .2, zp + 9.4], .5, 'wood', NL));      /* (a spoon stood in it) */
    if (k === 0 || k === 3) for (const [i, y] of [[0, .9], [1, .98]]) s.push(rod([.62 + i*.04, y, 1.1], [.98, y - .3 + i*.02, 1.1 + i], 1, 'bark'));
    return {w: 1, h: 1, solids: s, tips: [[c + .06, c + .1, 3, 'fire'], [c - .02, c - .02, zp + 6, 'steam']]}; };

  /* church candles: stubs of every height on something made to hold them, their wax run down over its edge */
  MODELS.stubcandles = (v) => { const k = v % 6, h = (a, b) => hh(a, b, 960 + k), s = [], tips = []; let n = 0;
    const stub = (x, y, z, l, r = .05) => { const i = n++, q = r*K; s.push(cone(x, y, r*1.35, r, z, z + Math.min(1.6, l*.4), 'wax', NL), cyl(x, y, r, z, z + l, 'wax', NL)); if (h(i, 1) < .8) s.push(rod([x + r*.8, y + r*.8, z + l - .6], [x + r*.95, y + r*.95, z + l*(.2 + h(i, 2)*.4)], q*.45, 'wax', LT)); s.push(rod([x, y, z + l], [x, y, z + l + 1], .4, 'soot', LT)); return [x, y, z + l + 1, 'wick']; };
    const lit = (...a) => tips.push(stub(...a)), run = (x, y, z, l) => s.push(rod([x, y, z + .3], [x, y, z - l], .65, 'wax', LT));
    if (k === 0){      /* an iron rack of two steps with a tray of sand below */
      for (const [x, y] of [[.12, .3], [.88, .3], [.12, .74], [.88, .74]]) s.push(rod([x, y, 0], [x, y, y < .5 ? 10 : 6], .6, 'iron')); s.push(box(.06, .2, 9.4, .94, .42, 10.4, 'iron'), box(.06, .62, 5.6, .94, .86, 6.6, 'iron'), rod([.12, .52, 2], [.88, .52, 2], .5, 'iron', NL), rod([.12, .3, 9.4], [.12, .74, 5.6], .5, 'iron', NL), rod([.88, .3, 9.4], [.88, .74, 5.6], .5, 'iron', NL));
      [[.17, 5.4], [.4, 3.4], [.62, 6], [.83, 4.2]].forEach(([x, l]) => lit(x, .31, 10.4, l)); lit(.2, .74, 6.6, 3); stub(.42, .74, 6.6, 1.8); lit(.62, .74, 6.6, 4); stub(.82, .74, 6.6, 2.4); run(.3, .87, 6, 2); run(.62, .87, 6, 3); run(.95, .74, 6, 2); }
    else if (k === 1){      /* a low dressed stone, wax over its lip */
      s.push(box(.1, .1, 0, .9, .9, 1.8, 'stone'), box(.18, .18, 1.8, .82, .82, 7, 'stone'), box(.12, .12, 7, .88, .88, 9, 'pale')); s.push(ell(.5, .52, 9, .3, .27, .8, 'wax', LT));
      lit(.42, .36, 9, 7.2, .06); lit(.64, .4, 9, 4.6, .06); lit(.32, .6, 9, 3, .055); lit(.56, .66, 9, 5.4, .055); stub(.74, .68, 9, 1.8, .06); run(.36, .89, 8.6, 5); run(.44, .89, 8.6, 2.6); run(.7, .89, 8.6, 4); run(.89, .6, 8.6, 4.4); run(.89, .38, 8.6, 2.4); }
    else if (k === 2){      /* a pricket stand: three feet, a stem, a wide pan of spikes */
      for (const a of [.8, 2.9, 5]) s.push(rod([.5 + Math.cos(a)*.27, .5 + Math.sin(a)*.27, 0], [.5, .5, 3.4], .8, 'iron')); s.push(rod([.5, .5, 2], [.5, .5, 9], .9, 'iron'), sph(.5, .5, 5.6, 1.6, 'iron'), cone(.5, .5, .12, .36, 8.2, 9.6, 'iron'), cyl(.5, .5, .38, 9.6, 10.6, 'iron'));
      lit(.5, .5, 10.6, 6, .06); [[.2, 4.4], [1.5, 3], [2.8, 5], [4.1, 2.6], [5.3, 4]].forEach(([a, l], i) => (i === 3 ? stub : lit)(.5 + Math.cos(a)*.26, .5 + Math.sin(a)*.26, 10.6, l)); run(.74, .8, 10, 3); run(.86, .62, 10, 2); }
    else if (k === 3){      /* an old bench end of oak, a dish on it, wax on the boards and on the floor */
      for (const [x, y] of [[.16, .24], [.84, .24], [.16, .78], [.84, .78]]) s.push(rod([x, y, 0], [x + (.5 - x)*.12, y, 7], .8, 'oak')); s.push(box(.06, .16, 7, .94, .86, 8.4, 'wood'), cyl(.62, .5, .2, 8.4, 9.2, 'copper'));
      lit(.62, .46, 9.2, 6.4, .07); lit(.74, .58, 9.2, 3, .05); lit(.26, .36, 8.4, 5, .06); lit(.32, .64, 8.4, 2.6, .055); stub(.16, .56, 8.4, 1.6, .055); s.push(ell(.27, .5, 8.4, .17, .22, .6, 'wax', LT), ell(.36, .98, 0, .12, .08, .7, 'wax', LT)); run(.28, .87, 8, 5); run(.36, .87, 8, 3); }
    else if (k === 4){      /* two steps cut in one stone, candles left on both */
      s.push(box(.08, .1, 0, .92, .9, 5, 'stone'), box(.08, .1, 5, .92, .5, 10, 'stone')); lit(.24, .3, 10, 5.4, .06); lit(.46, .34, 10, 3, .055); lit(.7, .28, 10, 6.6, .06); lit(.3, .7, 5, 4, .06); stub(.52, .72, 5, 1.8, .06); lit(.74, .7, 5, 5.4, .06);
      s.push(ell(.52, .7, 5, .34, .13, .6, 'wax', LT)); run(.26, .51, 9.6, 3); run(.62, .51, 9.6, 4); run(.34, .91, 4.6, 3); run(.68, .91, 4.6, 4); run(.93, .7, 4.6, 3); run(.93, .28, 9.6, 5); }
    else {      /* a wheel of iron on a post, its candles round the rim */
      s.push(prismN(.5, .5, .3, 0, 1.6, 'oak', 8), box(.45, .45, 1.6, .55, .55, 11, 'oak')); for (let i = 0; i < 8; i++){ const a = i*Math.PI/4 + .3, b = a + Math.PI/4, p = q => [.5 + Math.cos(q)*.36, .5 + Math.sin(q)*.36, 10]; s.push(rod(p(a), p(b), .8, 'iron', NL)); if (i % 2 === 0) s.push(rod([.5, .5, 10], p(a), .5, 'iron', NL)); }
      [[.3, 4.2], [1.4, 5.6], [2.4, 3.2], [3.5, 5], [4.5, 3.8], [5.5, 6]].forEach(([a, l], i) => (i === 2 ? stub : lit)(.5 + Math.cos(a)*.36, .5 + Math.sin(a)*.36, 10.6, l, .055)); s.push(ell(.62, .78, 0, .12, .09, .7, 'wax', LT)); }
    return {w: 1, h: 1, solids: s, tips}; };

  /* a signpost where roads meet: its boards point two (0, 2) or three ways (1); each a plank cut to a point, letters cut in it */
  MODELS.signpost = (v0) => { const v = v0 % 12, paved = v0 >= 12, w = v % 3, k = (v/3 | 0) % 4, h = (a, b) => hh(a, b, 980 + v), s = [], c = .5, dx = [.05, -.045, .02, -.02][k], dy = [-.03, .03, .05, 0][k], H = 39, at = z => [c + dx*z/H, c + dy*z/H], bm = ['bwood', 'bpale', 'scrub', 'bpale'][k];
    s.push(rod([c, c, -1], [...at(H), H], k === 2 ? 1.5 : 1.35, k === 1 ? 'bark' : 'oak')); const [tx, ty] = at(H);
    if (k === 0) s.push(gable(tx - .13, ty - .13, tx + .13, ty + .13, H - .4, H + 3.4, 'x', 'oak')); else if (k === 3) s.push(sph(tx, ty, H + 1, 2, 'oak')); else s.push(cone(tx, ty, .085, .01, H - .6, H + 2.6, k === 1 ? 'bark' : 'oak'));
    for (let i = 0; i < 6; i++){ const a = i*1.05 + h(i, 1)*.5, r = .12 + h(i, 2)*.05; s.push(ell(c + Math.cos(a)*r, c + Math.sin(a)*r, .4, .07 + h(i, 3)*.03, .065, 1.6 + h(i, 4)*1.6, i % 2 ? 'rstone' : 'stone')); } if (!paved){ tuft(s, .3, .68, 5); tuft(s, .74, .62, 4); if (k & 1) tuft(s, .62, .3, 5); }
    const arms = [[[-.55, 34], [2.5, 27.5]], [[-1.15, 35], [2.75, 29.5], [.1, 24]], [[-.15, 34], [3.35, 28]]][w];
    arms.forEach(([a, z], i) => { const L = 14.5 + h(i, 5)*2.5, b = 2.5, tilt = (h(i, 6) - .5)*.16 + (k === 3 && i === 1 ? -.2 : 0), up = u => u*tilt, [x, y] = at(z), P = [[-3.2, -b], [L - 3.4, -b], [L, 0], [L - 3.4, b], [-3.2, b]].map(([u, q]) => [u, q + up(u)]);
      const side = Math.cos(a) - Math.sin(a) > 0 ? 1 : -1, off = side*1.7;      /* (nailed to the near side of the post) */
      const M = i % 2 && k !== 1 ? 'bpale' : bm; s.push(board(x, y, z, a, P, 1.1, off, M)); const ink = (u0, u1, q) => s.push(board(x, y, z, a, [[u0, q - .5 + up(u0)], [u1, q - .5 + up(u1)], [u1, q + .5 + up(u1)], [u0, q + .5 + up(u0)]], 1.5, off + side*.02, M === 'bpale' ? 'bgrey' : 'soot', LT));
      let u = 2.4; while (u < L - 5){ const l = 1.6 + h(i*7 + Math.round(u), 7)*2.4; ink(u, Math.min(L - 4.4, u + l), .2); u += l + 1.3; } for (const q of [1.2, -1.2]) s.push(sph(x - Math.sin(a)*off/K, y + Math.cos(a)*off/K, z + q, 1.05, 'iron', LT)); });
    return {w: 1, h: 1, solids: s}; };

  /* a weapon rack: swords hung by their guards (0), spears (1), a sword, an axe and a spear (2), a sword, a shield and a spear (3) */
  MODELS.weaponrack = (v) => { const j = v % 4, k = (v >> 2) % 4, h = (a, b) => hh(a, b, 1000 + v), s = [], fr = ['oak', 'bark', 'wood', 'oak'][k], R = 15;
    for (const x of [.05, .95]) s.push(box(x - .045, .22, 0, x + .045, .78, 1.8, fr), box(x - .035, .42, 1.8, x + .035, .5, R + 2, fr), rod([x, .72, 1.6], [x, .48, 7], .6, fr, NL)); s.push(box(0, .42, R - 1.4, 1, .5, R + .4, fr), box(.05, .5, 1.6, .95, .74, 2.6, fr));
    const peg = x => { for (const d of [-.05, .05]) s.push(rod([x + d, .48, R - .4], [x + d, .62, R], .4, fr, LT)); };
    const sword = (x, i) => { const l = [11, 12.4, 10, 11.6][(i + k) % 4], w = (i + k) % 3 === 1 ? .068 : .054, g = ['leather', 'red', 'black', 'blue'][(i*3 + k) % 4], gd = (i + k) % 2 ? 'iron' : 'brass', y = .57, a = 0, z = R + .4 + [0, 1.4, .7][i % 3], q = w*K; peg(x);
      s.push(board(x, y, z, a, [[0, -l - 1.6], [q, -l + 1.4], [q, 0], [-q, 0], [-q, -l + 1.4]], 1, 0, 'steel', {noLine: true, noSelf: true}), board(x, y, z, a, [[.1, -l + 1], [.55, -l + 1], [.55, -.4], [.1, -.4]], 1.3, 0, 'iron', LT), box(x - .115, y - .035, z, x + .115, y + .035, z + 1.4, gd, NL), rod([x, y, z + 1.4], [x, y, z + 5.2], .75, g, NL), sph(x, y, z + 6, 1.25, gd)); };
    const spear = (x, i) => { const T = 25.6 + ((i*2 + k) % 3)*1.4, t = (h(i, 2) - .5)*.08; peg(x); s.push(rod([x, .64, 2.4], [x + t, .55, T], .75, i + k & 1 ? 'wood' : 'scrub', NL), rod([x + t, .55, T - 1.6], [x + t, .55, T + .8], 1.05, k === 1 ? 'red' : 'iron', NL), board(x + t, .55, T + .6, 0, (i + k) % 3 === 2 ? [[-.9, 0], [.9, 0], [1.2, 2.2], [0, 7.4], [-1.2, 2.2]] : [[-.7, 0], [.7, 0], [2.1, 2.6], [0, 7.8], [-2.1, 2.6]], 1.1, 0, 'steel', {noLine: true, noSelf: true})); };
    const axe = (x, i) => { const T = 23.5 + (k & 1); peg(x); s.push(rod([x, .64, 2.4], [x, .56, T + 1.6], .85, 'wood', NL)); const sd = i ? -1 : 1, B = [[0, T - 2], [3, T - 5.2], [4.8, T - 5.6], [5.6, T - 1.8], [4.8, T + 1.6], [3, T + 1], [0, T]].map(([u, z]) => [u*sd, z]); s.push(board(x, .56, 0, 0, sd > 0 ? B : B.reverse(), 1.1, 0, 'steel', {noSelf: true})); if (k > 1) s.push(board(x, .56, 0, 0, sd > 0 ? [[-2.6, T - 1.6], [0, T - 2.2], [0, T], [-2.6, T - .6]] : [[0, T - 2.2], [2.6, T - 1.6], [2.6, T - .6], [0, T]], 1, 0, 'iron')); };
    const shield = x => { const m = ['red', 'blue', 'green', 'ochre'][k], z = 9.4; s.push(rod([x, .62, z], [x, .67, z], 6.6, 'iron'), rod([x, .67, z], [x, .69, z], 5.5, m, NL)); if (k & 1) s.push(box(x - .28, .69, z - .9, x + .28, .7, z + .9, 'cream', LT)); else s.push(box(x - .045, .69, z - 5.3, x + .045, .7, z + 5.3, 'cream', LT)); s.push(ell(x, .7, z, .1, .06, 2, 'steel', NL)); };
    if (j === 0){ sword(.25, 0); sword(.75, 1); }
    else if (j === 1){ for (const [i, x] of (k === 3 ? [.22, .76] : [.2, .5, .8]).entries()) spear(x, i); }
    else if (j === 2){ if (k & 1){ spear(.2, 0); axe(.46, 0); sword(.82, 1); } else { sword(.2, 0); axe(.46, 0); spear(.84, 1); } }
    else { sword(.17, 0); shield(.55); spear(.9, 0); }
    return {w: 1, h: 1, solids: s}; };

  /* straw skeps on their stand: rope on rope of straw wound up to a crown, a door at the foot with its sill */
  MODELS.beehives = (v) => { const k = v % 4, s = [], tips = [], leg = (x, y, z) => s.push(rod([x, y, 0], [x, y, z], 1, 'oak'));
    const skep = (x, y, z, r, H, m) => { const n = Math.round(H/2); for (let i = 0; i < n; i++) s.push(cyl(x, y, r*[1, 1.02, .93, .74, .45][Math.round(i*4/(n - 1))], z + i*2, z + i*2 + 2, m)); s.push(ell(x, y, z + n*2, r*.3, r*.3, 1.2, m, NL));
      const d = r*.72; s.push(ell(x + d, y + d, z + .8, .07, .07, 2.2, 'soot', LT), obox([x + d + .05, y + d + .05, z + .1], [.707, -.707, 0], [.707, .707, 0], [0, 0, 1], 2, 1.4, .4, 'wood', LT)); tips.push([x + d + .06, y + d + .06, z + 4, 'bees']); };
    const bench = (z, m) => { s.push(obox([.5, .5, z + .7], [.92, -.39, 0], [.39, .92, 0], [0, 0, 1], 9.6, 4.6, .7, m)); for (const [a, b] of [[-.42, -.1], [-.35, .2], [.36, -.2], [.42, .08]]) leg(.5 + a*.92 + b*.39, .5 - a*.39 + b*.92, z); };
    if (k === 1 || k === 3){      /* one big hive and one lower, each on a stool of its own */
      const A = [.24, .5], B = [.78, .52]; for (const [[x, y], z] of [[A, 4.6], [B, 2.6]]){ for (const [a, b] of [[-.16, .16], [.16, .16], [.16, -.16]]) leg(x + a, y + b, z); s.push(cyl(x, y, .25, z, z + 1.2, k === 3 ? 'grey' : 'wood')); }
      skep(...A, 5.8, .21, 8, k === 3 ? 'cloom' : 'mstraw'); skep(...B, 3.8, .2, 8, 'mstraw'); if (k === 1) s.push(cone(...A, .24, .03, 10.6, 15, 'mhay', NL), rod([...A, 13.6], [...A, 15.9], .6, 'rope', NL)); else s.push(cyl(...A, .15, 13.8, 15.2, 'stone')); }      /* (a hackle of straw over one against the rain, a flat stone holding the other down) */
    else { const z = k ? 3.4 : 5; bench(z, k ? 'grey' : 'wood'); skep(.23, .6, z + 1.4, .225, 8, 'mstraw'); skep(.76, .4, z + 1.4, .215, k ? 10 : 8, k ? 'cloom' : 'mstraw');
      if (k) s.push(cone(.23, .6, .24, .03, z + 6, z + 10.8, 'mhay', NL)); }
    tuft(s, .2, .8, 4); tuft(s, .86, .68, 3); return {w: 1, h: 1, solids: s, tips}; };

  /* a privy: a hut of upright boards a man can just turn round in, a moon or a heart cut in the door, a lean roof, a worn step */
  MODELS.privy = (v) => { const m = v % 2 ? 'bwood' : 'bgrey', k = (v >> 1) % 4, s = [], x0 = .2, x1 = .82, y0 = .2, y1 = .8, H = 32, d0 = .3, d1 = .7, D = 28;
    const f = [.035, -.03, .015, -.045][k], e = [.01, -.02, -.02, .015][k], hut = [], dm = v % 2 ? 'bgrey' : 'bwood';
    hut.push(box(x0, y0, 1, x1, y1, H, m), box(d0 - .05, y1, 1.6, d1 + .05, y1 + .03, D + 1.6, 'oak'), box(d0, y1 + .02, 2, d1, y1 + .05, D, dm));
    for (const [x, y] of [[x0, y1], [x1, y1], [x1, y0]]) hut.push(box(x - .04, y - .04, 0, x + .04, y + .04, H, 'oak'));      /* its corner posts */
    for (const z of [6, 20]) hut.push(box(d0 + .02, y1 + .05, z, d1 - .02, y1 + .065, z + 1.6, v % 2 ? 'grey' : 'wood', NL)); hut.push(box(d1 - .09, y1 + .05, 13, d1 - .02, y1 + .08, 14.4, 'iron', LT));      /* its two ledges, its latch */
    /* what is cut in the door, cell by cell */
    const G = {moon: ['.XXX', 'XXX.', 'XX..', 'XXX.', '.XXX'], heart: ['XX.XX', 'XXXXX', '.XXX.', '..X..'], diamond: ['..X..', '.XXX.', 'XXXXX', '.XXX.', '..X..']}[['moon', 'heart', 'diamond', 'moon'][k]], gx = (d0 + d1)/2 - G[0].length/32;
    G.forEach((r, j) => [...r].forEach((q, i) => { if (q === 'X') hut.push(box(gx + i/16, y1 + .05, D - 2.4 - j, gx + (i + 1)/16, y1 + .056, D - 1.4 - j, 'soot', LT)); }));
    hut.push(box(x1, .3, 9, x1 + .025, .7, 10.4, 'oak', LT));      /* a batten nailed on */
    /* its roof: a lean of shingles, of boards, shingles gone to moss, or a little thatched gable */
    if (k === 3) hut.push(gable(x0 - .1, y0 - .1, x1 + .1, y1 + .12, H - .6, H + 9, 'y', 'mstraw')); else { hut.push(pent(x0 - .07, y0 - .07, x1 + .07, y1 + .12, H + 7.4, H - .4, 'y', ['bshingle', m === 'bgrey' ? 'bwood' : 'bgrey', 'bshingle'][k], k === 2 ? {dots: ['moss', .3]} : null)); hut.push(box(x0, y0, H, x1, y0 + .1, H + 5, m)); if (k === 1) for (const x of [.3, .7]) hut.push(box(x - .05, .4, H + 3, x + .05, .5, H + 6, 'rstone')); }
    s.push(...lean(hut, f, e)); s.push(box(d0 - .02, y1 + .08, 0, d1 + .04, y1 + .2, 1.8, k & 1 ? 'grey' : 'rstone'));
    for (const [x, y] of [[x0, y1], [x1, y1], [x1, y0]]) s.push(ell(x, y, .2, .09, .08, 2, 'rstone')); tuft(s, .14, .9, 5); tuft(s, .92, .72, 6); tuft(s, .95, .3, 4); return {w: 1, h: 1, solids: s, dims: {door: D}}; };
  return {board, lean, tuft}; }
