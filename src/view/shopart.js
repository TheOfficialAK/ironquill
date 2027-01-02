/* Shop pieces and a town's curios as they are built in life (rows 28 and 29 of the look over: strangers saw a safe, a
   stool, a traffic cone, gold nuggets, something worse than peat, a Paris poster pillar and a top hat): strongboxes, show
   cases, harness on its stand, a tailor's forms, fish creels, peat stacks, notice posts, puppet booths, snowmen, the quay's
   bollards, and the watch's water cart against fire. The look a placer gives keeps its meaning (a harness's metal, a form's
   colour, how many creels, iron or stone); which version stands on a cell is src/world/catalogue.js ownLooks. View only. */
export function shopProps(MODELS, MAT, P){ const {polyOf, box, cyl, cone, rod, ell, sph, obox, pent, gable, prismN, R5, hh, K, scaleZ} = P, NL = {noLine: true}, LT = {noLine: true, noShadow: true};
  Object.assign(MAT, {speat: {r: R5('#a87c56', '#86603f', '#68482e', '#4a301f', '#2c1b12')}, speat2: {r: R5('#c49c72', '#a07a54', '#7c5a3c', '#5a3f2a', '#362317')}, creel: {r: R5('#dcb478', '#bb8f56', '#96703e', '#6e502b', '#45311a'), tex: 'weave'}, creel2: {r: R5('#b9a684', '#978463', '#746448', '#544832', '#352d20'), tex: 'weave'},
    parch: {r: R5('#fff6da', '#f2e2b6', '#dcc690', '#b49c68', '#7e6a42')}, seal: {r: R5('#f07058', '#cc3a30', '#a02824', '#741a1a', '#4a1012')}, sred: {r: R5('#e07058', '#c04a3a', '#983430', '#6e2426', '#46161a'), tex: 'boards'}});
  const one = s => ({w: 1, h: 1, solids: s}), F = (x, y, z, u, v, t, m, o) => obox([x, y, z], [1, 0, 0], [0, 0, 1], [0, 1, 0], u, v, t, m, o || NL), G = (x, y, z, u, v, t, m, o) => obox([x, y, z], [0, 1, 0], [0, 0, 1], [1, 0, 0], u, v, t, m, o || NL);      /* (a thin plate on a front, +y; on a side, +x) */
  const grassy = (s, x, y, h) => { for (const d of [-1, 0, 1]) s.push(rod([x + d*.02, y - d*.02, 0], [x + d*.07, y - d*.05, h - Math.abs(d)], .45, 'grass', LT)); };

  /* a strongbox: thick boards bound both ways in iron straps, studs at the crossings, a great lock plate with its hasp, ring
     handles, lifted off the damp on two sledge feet; 0 oak, 1 all plates of iron, 2 oak with its lid up on the coin, 3 painted,
     a money bag and a ledger on it */
  MODELS.strongbox = (v) => { const k = v % 4, s = [], W = k === 1 ? 'iron' : k === 3 ? 'sred' : 'wood', x0 = .15, x1 = .85, y0 = .27, y1 = .73, H = 7.6, band = k === 1 ? 'black' : 'iron';
    for (const x of [.24, .76]) s.push(box(x - .05, y0 - .03, 0, x + .05, y1 + .05, 1.4, 'oak'));
    s.push(box(x0, y0, 1.4, x1, y1, H, W, k === 2 ? {cut: [box(x0 + .06, y0 + .06, 4, x1 - .06, y1 - .06, 20, 'oak')]} : null));
    const X = [.24, .5, .76]; for (const x of X){ if (k === 2 && x === .5) continue; s.push(F(x, y1 + .01, 4.5, .95, 3.2, .35, band)); for (const z of [2.6, 6.4]) s.push(sph(x, y1 + .03, z, .55, 'steel', LT)); }
    for (const z of [2.1, 6.9]) s.push(F(.5, y1 + .008, z, (x1 - x0)*K/2, .5, .25, band), G(x1 + .008, .5, z, (y1 - y0)*K/2, .5, .25, band)); s.push(G(x1 + .01, .5, 4.5, .9, 3.2, .35, band));
    s.push(rod([x1 + .045, .42, 4.4], [x1 + .045, .58, 4.4], .6, 'steel', NL), F(.5, y1 + .03, 4.9, 2.1, 2.1, .5, 'steel'), F(.5, y1 + .055, 4.6, .5, 1.1, .3, 'soot', LT));
    if (k === 2){ s.push(ell(.5, .5, 5.4, .25, .15, 2, 'hoardgold', NL)); const a = 1.2, c = Math.cos(a), q = Math.sin(a), D = (y1 - y0)*K/2; s.push(obox([.5, y0 - .01, H + D*.94], [1, 0, 0], [0, -.26, .966], [0, .966, .26], (x1 - x0)*K/2 + .4, D*.62, 1, W)); for (const x of X) s.push(obox([x, y0 + .05, H + D*.9], [1, 0, 0], [0, -.26, .966], [0, .966, .26], .95, D*.6, .4, band, NL)); }
    else { s.push(box(x0 - .02, y0 - .02, H, x1 + .02, y1 + .03, H + 2.6, W), box(x0 + .03, y0 + .06, H + 2.6, x1 - .03, y1 - .06, H + 3.5, W, NL)); for (const x of X) s.push(box(x - .05, y0 - .03, H + .3, x + .05, y1 + .045, H + 3.1, band, NL), box(x - .05, y0 + .04, H + 3, x + .05, y1 - .04, H + 3.9, band, NL)); s.push(F(.5, y1 + .065, H - .4, .8, 1.7, .4, 'steel')); }
    if (k === 3) s.push(ell(.3, .46, H + 5, .08, .08, 1.9, 'burlap'), sph(.3, .46, H + 7.1, .7, 'rope', NL), box(.56, .38, H + 3.8, .76, .6, H + 4.9, 'leather'));
    return one(k > 1 ? scaleZ(s, .88) : s); };

  /* a show case: a joined table, its top a shallow tray under glass held in slim brass bars, velvet in it and small fine
     things laid out in rows; the middle left clear for the pick of the shop (view/citymap.js shows) */
  MODELS.showcase = (v) => { const k = v % 4, s = [], vel = ['red', 'blue', 'green', 'purple'][k], T = 11.4, x0 = .1, x1 = .9, y0 = .17, y1 = .83;
    for (const x of [.16, .84]) for (const y of [.23, .77]) s.push(box(x - .035, y - .035, 0, x + .035, y + .035, T - 2, 'oak'), sph(x, y, 4, 1.15, 'oak', NL));
    s.push(box(.14, .2, 2, .86, .24, 3, 'oak', NL), box(.14, .76, 2, .86, .8, 3, 'oak', NL), box(x0, y0, T - 2.4, x1, y1, T, 'wood'), box(x0 + .05, y0 + .05, T, x1 - .05, y1 - .05, T + .7, vel, NL), F(.5, y1 + .01, T - 1.2, 1.2, .5, .3, 'brass'));
    const z = T + .7, Z = 18.6; for (const x of [x0 + .025, x1 - .025]) for (const y of [y0 + .025, y1 - .025]) s.push(rod([x, y, T], [x, y, Z], .5, 'brass', LT));
    for (const y of [y0 + .025, y1 - .025]) s.push(rod([x0, y, Z], [x1, y, Z], .55, 'brass', LT)); for (const x of [x0 + .025, x1 - .025]) s.push(rod([x, y0, Z], [x, y1, Z], .55, 'brass', LT));
    for (const [a, b] of [[.3, .42], [.36, .5]]) s.push(rod([a, y1 - .02, T + 2], [b, y1 - .02, Z - 1.4], .3, 'ice', LT));      /* (a glint across the pane) */
    const ring = (x, y, j) => s.push(cyl(x, y, .05, z, z + 1, 'gold', {noLine: true, cut: [cyl(x, y, .022, z, z + 9, 'gold')]}), sph(x, y + .05, z + 1.1, .6, j, LT)), dagger = (x, y) => s.push(rod([x, y, z + .5], [x + .26, y - .04, z + .5], .65, 'steel', NL), rod([x, y - .06, z + .6], [x, y + .06, z + .6], .5, 'gold', LT), rod([x - .09, y + .015, z + .6], [x, y, z + .6], .75, 'leather', LT)), cup = (x, y, m) => s.push(cyl(x, y, .05, z, z + .6, m, NL), cyl(x, y, .016, z + .6, z + 2.4, m, LT), cone(x, y, .03, .065, z + 2.4, z + 5, m, NL)), box2 = (x, y, m) => s.push(box(x - .07, y - .05, z, x + .07, y + .05, z + 2.2, m), box(x - .02, y + .05, z + .7, x + .02, y + .06, z + 1.7, 'gold', LT));
    if (k === 0){ cup(.24, .34, 'gold'); cup(.76, .32, 'steel'); dagger(.28, .7); ring(.72, .68, 'green'); ring(.2, .56, 'blue'); }
    else if (k === 1){ dagger(.2, .36); dagger(.56, .34); ring(.24, .68, 'red'); ring(.4, .72, 'green'); ring(.58, .72, 'purple'); ring(.76, .68, 'blue'); }
    else if (k === 2){ box2(.26, .34, 'leather'); box2(.74, .34, 'bone' in MAT ? 'bone' : 'cream'); cup(.24, .68, 'copper'); dagger(.5, .72); }
    else { cup(.3, .34, 'brass'); for (let i = 0; i < 7; i++){ const a = i*.52; s.push(sph(.72 + Math.cos(a)*.09, .36 + Math.sin(a)*.12, z + .6, .65, 'cream', LT)); } ring(.26, .7, 'red'); box2(.72, .7, 'navy'); }
    return one(s); };

  /* a full harness on its cross-tree: broad pauldrons, a waisted breastplate over mail, a tabard in its colour, the arms hung a
     little out, legs apart, a helm with a black eye slit, its sword before it or a poleaxe stood in its hand; metal by v & 3, the
     tabard by v >> 2 (as before) */
  const TAB = ['red', 'blue', 'green', 'ochre', 'purple', 'cream'];
  MODELS.suitstand = (v) => { const k = v & 3, m = ['steel', 'iron', 'steel', 'brass'][k], trim = ['gold', 'steel', 'gold', 'copper'][k], t = TAB[(v >> 2) % TAB.length], s = [box(.18, .34, 0, .82, .72, 1.5, 'oak')];
    for (const d of [-1, 1]){ const x = .5 + d*.115; s.push(ell(x, .58, 2.3, .06, .12, 1.3, m), cone(x, .52, .05, .068, 2, 7.6, m), sph(x, .55, 8.3, 1.45, trim, NL), cone(x, .52, .066, .08, 8.8, 14, m)); }
    s.push(cone(.5, .5, .225, .165, 12.4, 17, 'iron'), F(.5, .7, 12.6, 2.6, 4.6, .3, t, {}), F(.5, .715, 12.6, .45, 4.2, .3, trim, LT), ell(.5, .5, 20, .185, .15, 4.6, m), ell(.5, .55, 21, .15, .14, 2.8, m, NL), cyl(.5, .5, .172, 16.4, 17.6, 'leather', NL), sph(.5, .67, 17, .8, 'gold', LT));
    for (const d of [-1, 1]){ const x = .5 + d*.26; s.push(ell(x, .5, 23, .105, .12, 2.5, m), rod([x, .52, 21.6], [x + d*.05, .54, 17.4], 1.35, m), sph(x + d*.05, .54, 17, 1.35, trim, NL), rod([x + d*.05, .55, 16.6], [x + d*.02, .62, 13.4], 1.2, m), sph(x + d*.02, .63, 12.6, 1.4, 'leather')); }
    s.push(cyl(.5, .5, .09, 24, 25.6, m)); const slit = () => s.push(F(.5, .645, 29, 2, .5, .5, 'black', LT));
    if (k === 0){ s.push(cyl(.5, .5, .125, 25.4, 29.6, m), ell(.5, .5, 29.6, .125, .125, 2.4, m)); slit(); s.push(F(.5, .64, 27.2, .4, 1.4, .5, trim, LT)); for (let i = 0; i < 4; i++) s.push(ell(.5, .5 - i*.06, 33 - i*1.3, .035, .07, 1.5, t === 'red' ? 'cream' : 'red', NL)); }
    else if (k === 1){ s.push(cyl(.5, .5, .135, 25, 31.6, m)); slit(); s.push(F(.5, .645, 28, .45, 2.4, .4, trim, LT)); for (const x of [.46, .54]) s.push(sph(x, .635, 26.6, .35, 'black', LT)); }
    else if (k === 2){ s.push(cyl(.5, .5, .12, 25.2, 28, m), cone(.5, .5, .125, .03, 28, 33.4, m), cone(.5, .6, .09, .02, 25.4, 29, m, NL)); slit(); s.push(cyl(.5, .5, .13, 29.6, 30.4, trim, NL)); }
    else { s.push(cyl(.5, .5, .1, 25.2, 28.6, 'iron'), cyl(.5, .5, .2, 28.6, 29.5, m), ell(.5, .5, 29.4, .12, .12, 3.4, m), F(.5, .61, 27.4, 1.5, .5, .4, 'black', LT)); }
    if (k & 1) s.push(rod([.2, .72, 1.4], [.2, .7, 32], .6, 'oak', NL), cone(.2, .7, .03, .01, 32, 34, 'steel', NL), F(.27, .7, 28.6, 1.5, 2.2, .4, 'steel'), rod([.2, .7, 28.6], [.12, .7, 28.2], .6, 'steel', NL)); else s.push(rod([.3, .72, 1.4], [.3, .68, 11.6], .6, m, NL), rod([.22, .69, 11.8], [.38, .69, 11.8], .6, 'gold', LT), rod([.3, .68, 12], [.3, .67, 15], .6, 'leather', LT), sph(.3, .67, 15.4, .8, 'gold', LT));
    return one(scaleZ(s, .88)); };

  /* a tailor's form: a stuffed linen body on a turned post and three feet, wearing what is being made; colour by v % 5, by v/5
     a gown pinned half way down its skirt, a short coat with one sleeve on, a cloak with its fur collar */
  MODELS.dressform = (v) => { const c = ['red', 'blue', 'purple', 'green', 'ochre'][v % 5], f = (v/5 | 0) % 3, s = [], L = 'cream';
    for (const a of [.5, 2.6, 4.7]) s.push(rod([.5, .5, 2.6], [.5 + Math.cos(a)*.24, .5 + Math.sin(a)*.24, .5], .7, 'oak')); s.push(cyl(.5, .5, .035, 1, 13, 'oak'), sph(.5, .5, 7.4, 1.1, 'oak', NL));
    if (f === 0){ s.push(cone(.5, .5, .3, .13, 3, 14.6, c)); for (let i = 0; i < 7; i++){ const a = -.5 + i*.45; s.push(rod([.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 3.4], [.5 + Math.cos(a)*.15, .5 + Math.sin(a)*.15, 13], .55, c, LT)); } s.push(cyl(.5, .5, .305, 3, 4.1, L, NL), cone(.5, .5, .115, .15, 14.6, 17.6, c), ell(.5, .5, 18.6, .165, .125, 3.4, c, NL), cyl(.5, .5, .125, 14, 15.2, 'gold', NL), F(.5, .635, 17.6, .9, 2.4, .5, L, LT)); for (const z of [16.2, 17.6, 19]) s.push(F(.5, .65, z, .9, .25, .5, 'soot', LT)); }
    else if (f === 1){ s.push(cone(.5, .5, .2, .14, 9, 14.4, c), cone(.5, .5, .14, .165, 14.4, 18, c), ell(.5, .5, 18.8, .175, .13, 3.2, c, NL), cyl(.5, .5, .15, 13.8, 15, 'leather', NL), sph(.5, .65, 14.4, .6, 'gold', LT)); for (const z of [11, 12.6, 16.6, 18.2, 19.8]) s.push(sph(.5, z < 14 ? .69 : .655, z, .45, 'gold', LT)); s.push(cyl(.5, .5, .205, 9, 9.9, L, NL), rod([.33, .5, 19.6], [.24, .55, 11.6], 1.7, c), cyl(.24, .55, .09, 11, 12, L, NL)); }
    else { s.push(ell(.5, .5, 17, .16, .12, 4.6, L), cone(.5, .47, .31, .19, 2.4, 20, c, {cut: [box(.38, .6, 0, .62, 1.2, 18.6, L)]}), cyl(.5, .5, .2, 18.6, 21.4, 'tx_whitefur'), cyl(.5, .48, .315, 2.4, 3.6, 'tx_whitefur', {noLine: true, cut: [box(.38, .6, 0, .62, 1.2, 18.6, L)]}), sph(.5, .71, 19.4, .9, 'gold', LT)); }
    s.push(ell(.5, .5, 21.2, .11, .09, 1.5, L), cyl(.5, .5, .055, 21.6, 24, L), cyl(.5, .5, .065, 24, 24.8, 'oak', NL)); if (f) s.push(rod([.4, .6, 21.6], [.42, .68, 13], .45, 'parch', LT));      /* (the neck, its wooden cap; the tape hung round it) */
    return one(s); };

  /* fish creels: bellied baskets of split willow, narrower at the neck, a rope to sling them by, the catch silver in the mouth;
     two, three or four by v % 3, one of them on its side with fish slid out, a float or a coil by them (v/3) */
  MODELS.creels = (v) => { const n = 2 + (v % 3), q = (v/3 | 0) % 3, s = [], m = i => (i + q) & 1 ? 'creel2' : 'creel', silver = (x, y, z, a, d = 0) => { const c = Math.cos(a), w = Math.sin(a), l = .1; s.push(rod([x - c*l, y - w*l, z], [x + c*l*.6, y + w*l*.6, z + d], .95, 'fish', NL), rod([x + c*l*.6, y + w*l*.6, z + d], [x + c*l*1.5, y + w*l*1.5, z + d + .9], .5, 'fish', LT), sph(x - c*l*1.15, y - w*l*1.15, z + .3, .32, 'black', LT)); };
    const pot = (x, y, z, r, i) => { const h = 6.4; s.push(cone(x, y, r*.78, r, z, z + 3, m(i)), cone(x, y, r, r*.72, z + 3, z + h, m(i), {cut: [cyl(x, y, r*.6, z + h - 1.2, z + 40, 'soot')]}), cyl(x, y, r*.8, z + h - .6, z + h + .5, 'rope', {noLine: true, cut: [cyl(x, y, r*.58, z, z + 40, 'soot')]}), cyl(x, y, r*1.03, z + 2.6, z + 3.4, 'leather', LT));
      for (let j = 0; j < 3; j++) silver(x + (j - 1)*r*.34, y + (j & 1 ? .03 : -.02), z + h + .2, 1.1 + j*.5 + i, 1.4 - j*.5); };
    pot(.28, .34, 0, .2, 0); pot(.72, .32, 0, .19, 1); if (n > 3) pot(.5, .33, 6.6, .18, 2);
    if (n > 2){ const a = [[.34, .76], [.66, .78]][q & 1], d = q & 1 ? -1 : 1; s.push(rod([a[0] - d*.14, a[1], 3], [a[0] + d*.06, a[1], 3], 3.3, m(3)), rod([a[0] + d*.06, a[1], 3], [a[0] + d*.13, a[1], 3], 2.7, 'rope'), rod([a[0] + d*.13, a[1], 3], [a[0] + d*.145, a[1], 3], 1.9, 'soot', LT)); silver(a[0] + d*.25, a[1] + .04, 1, .4); silver(a[0] + d*.3, a[1] - .09, 1, -.5); }
    if (q === 1) s.push(sph(.86, .62, 1.8, 1.8, 'red'), rod([.86, .62, 3], [.84, .5, 4.2], .4, 'rope', LT)); else if (q === 2) for (let i = 0; i < 2; i++) s.push(cyl(.16, .7, .13 - i*.01, i*1.3, i*1.3 + 1.3, 'rope', {cut: [cyl(.16, .7, .07, .3, 9, 'soot')]}));
    return one(s); };

  /* peat: turves the shape of bricks, laid sloping like books on a shelf, row over row the other way, the stack drawn in to its
     top and capped with sods; 0 a long stack, 1 a round one, 2 half carried off with a creel being filled, 3 stood up in
     little wigwams to dry with a narrow stack behind */
  MODELS.peatstack = (v, sd) => { const k = v % 4, s = [], tr = (x, y, z, a, tilt, l, i) => { const c = Math.cos(a), q = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt); s.push(obox([x, y, z], [c*ct, q*ct, st], [-q, c, 0], [-c*st, -q*st, ct], l, 1.6, 1.15, hh(i, k, 51) < .45 ? 'speat2' : 'speat')); };
    const wall = (x0, x1, H) => { for (let r = 0; r < H; r++){ if (r < 4) s.push(box(x0 + .03 + r*.03, .24 + r*.02, r*3, x1 - .03 - r*.03, .795 - r*.035, r*3 + 2.5, 'black', NL)); const z = .8 + r*3, e = r*.03, n = Math.max(2, Math.round((x1 - x0 - e*2)/.2)); for (const y of r > 3 ? [.5] : [.36 + r*.02, .68 - r*.035]) for (let i = 0; i < n; i++) tr(x0 + e + (i + .5)*(x1 - x0 - e*2)/n + (hh(i, r, 52) - .5)*.02, y + (hh(i, r, 53) - .5)*.03, z + .6, Math.PI/2 + (hh(i, r, 54) - .5)*.2, 0, 2.9, i*7 + r); } };
    if (k === 0){ wall(.06, .94, 5); for (const [x, a] of [[.22, .1], [.42, -.1], [.62, .1], [.8, -.05]]) s.push(obox([x, .5, 15.6], [1, 0, a], [0, 1, 0], [-a, 0, 1], 2.2, 3.1, .8, 'turf', NL)); }
    else if (k === 1){ s.push(cone(.5, .5, .43, .15, 0, 17, 'black', NL)); for (let r = 0; r < 6; r++){ const R = .37 - r*.045 - (r === 5 ? .04 : 0), n = Math.round(R*6.28/.22); for (let i = 0; i < n; i++){ const a = (i + (r & 1)*.5)/n*6.283; tr(.5 + Math.cos(a)*R, .5 + Math.sin(a)*R, 1.3 + r*2.9, a, .1, 2.2, i*5 + r); } } s.push(ell(.5, .5, 17.4, .18, .18, 2.2, 'turf'), sph(.6, .56, 18.6, 1.1, 'rstone2', NL)); }
    else if (k === 2){ wall(.05, .55, 5); wall(.55, .82, 2); for (const x of [.16, .36]) s.push(obox([x, .5, 15.6], [1, 0, .08], [0, 1, 0], [-.08, 0, 1], 2.2, 3.1, .8, 'turf', NL)); s.push(cone(.74, .8, .11, .15, 0, 6, 'creel', {cut: [cyl(.74, .8, .125, 5, 30, 'soot')]})); tr(.72, .8, 6.2, 1, .5, 1.8, 2); tr(.78, .78, 6.6, 2.2, .3, 1.8, 3); }
    else { wall(.3, .74, 5); s.push(obox([.52, .5, 15.6], [1, 0, .06], [0, 1, 0], [-.06, 0, 1], 3.6, 3.1, .8, 'turf', NL)); for (const [x, y] of [[.2, .84], [.5, .9], [.8, .82]]) for (let i = 0; i < 4; i++){ const a = i*1.57 + x*3; tr(x + Math.cos(a)*.07, y + Math.sin(a)*.05, 2.5, a, 1.95, 2.5, i + (x*9 | 0)); } }
    for (let i = 0; i < 3; i++) if (k < 3) tr(.16 + hh(i, 1, 55 + k)*.66, .88 + hh(i, 2, 55 + k)*.07, 1, hh(i, 3, 55 + k)*3, 0, 2.2, i + 20); grassy(s, .06, .8, 3); grassy(s, .93, .72, 2.6);
    return one(s); };

  /* where a town reads its news: 0 an oak board under a little shingled gable on a stone step, 1 the town cross with writs
     hung about its shaft, 2 a post as thick as a mast, bills nailed over bills and the crier's bell, 3 a four-sided board.
     The sheets are parchment, each its own size and lean, ruled in brown ink, a red seal at the foot of the crown's */
  MODELS.tx_noticepillar = (v) => { const k = v % 4, s = [], R = (i, n) => hh(i, n, 60 + k);
    const sheet = (face, c, off, z, w, h, i) => { const a = (R(i, 1) - .5)*.22, ca = Math.cos(a), sa = Math.sin(a), p = (du, dz, o) => face ? [off + o, c + (du*ca - dz*sa)/K, z + du*sa + dz*ca] : [c + (du*ca - dz*sa)/K, off + o, z + du*sa + dz*ca], U = face ? [0, ca, sa] : [ca, 0, sa], V = face ? [0, -sa, ca] : [-sa, 0, ca], W = face ? [1, 0, 0] : [0, 1, 0];
      s.push(obox(p(0, 0, 0), U, V, W, w, h, .3, 'parch', {})); for (let j = 0; j < (h > 2.9 ? 2 : 1); j++) s.push(obox(p(j ? -w*.15 : 0, h - 1.5 - j*2.3, .02), U, V, W, w*(j ? .45 : .6), .28, .3, 'bgrey', LT)); if (R(i, 2) < .55) s.push(obox(p(w*.4, -h - .2, .03), U, V, W, .75, .85, .4, 'seal', LT)); };
    const step = (r, z, m = 'rstone2') => s.push(prismN(.5, .5, r, z, z + 2.4, m, 8));
    if (k === 0 || k === 3){ step(.46, 0); const Y = k ? .3 : .44, E = k ? .7 : .56, x0 = .16, x1 = .84; for (const x of [x0 + .03, x1 - .03]) s.push(box(x - .045, .455, 2, x + .045, .545, 37, 'oak'));
      s.push(box(x0, Y, 12, x1, E, 31, 'wood'), box(x0 - .03, Y - .03, 10.6, x1 + .03, E + .03, 12.2, 'oak'), box(x0 - .03, Y - .03, 31, x1 + .03, E + .03, 32.4, 'oak'), gable(x0 - .12, Y - .16, x1 + .12, E + .16, 32.4, 41, 'x', k ? 'slate' : 'bshingle'), rod([x0 - .12, .5, 41], [x1 + .12, .5, 41], .9, 'oak'));
      for (const [c, z, w, h] of [[.32, 25, 2.5, 3.8], [.65, 25.8, 2.7, 3], [.36, 16.6, 2.9, 2.6], [.68, 17.4, 2.2, 3.4]]) sheet(0, c, E + .015, z, w, h, c*50 | 0);
      if (k) for (const [c, z, w, h] of [[.5, 25.4, 2.5, 3.6], [.48, 17, 2.1, 2.6]]) sheet(1, c, x1 + .015, z, w, h, c*70 | 0); else s.push(rod([x1 + .03, .5, 30], [x1 + .14, .5, 30], .5, 'iron', NL), rod([x1 + .14, .5, 30], [x1 + .14, .5, 26.6], .3, 'iron', LT), box(x1 + .1, .46, 23.4, x1 + .18, .54, 26.6, 'lampglass')); }
    else if (k === 1){ step(.48, 0); step(.36, 2.4); step(.25, 4.8); s.push(prismN(.5, .5, .14, 7.2, 10, 'lime', 8), prismN(.5, .5, .085, 10, 34, 'lime', 8), prismN(.5, .5, .14, 32, 34.4, 'lime', 8), box(.44, .44, 34, .56, .56, 43.4, 'lime'), box(.27, .44, 36.6, .73, .56, 39.4, 'lime'));
      s.push(box(.3, .42, 15, .7, .6, 29, 'wood'), rod([.3, .61, 15], [.3, .61, 29], .5, 'oak', NL), rod([.7, .61, 15], [.7, .61, 29], .5, 'oak', NL)); for (const [c, z, w, h] of [[.5, 25, 2.6, 2.9], [.5, 18.4, 2.1, 2.6]]) sheet(0, c, .615, z, w, h, c*50 | 0);  }
    else { s.push(ell(.5, .5, 0, .36, .34, 2, 'earth', NL)); for (let i = 0; i < 5; i++) s.push(sph(.5 + Math.cos(i*1.3)*.27, .5 + Math.sin(i*1.3)*.25, .8, 2 + R(i, 4), 'rstone2')); s.push(cyl(.5, .5, .15, 0, 34, 'oak'), cyl(.5, .5, .165, 9, 10.2, 'iron', NL), cyl(.5, .5, .165, 31, 32.2, 'iron', NL), cone(.5, .5, .24, .02, 34, 40, 'lead' in MAT ? 'lead' : 'slate'));
      for (const [c, z, w, h] of [[.48, 26.4, 2.2, 3.2], [.54, 16.8, 2.4, 3]]) sheet(0, c, .655, z, w, h, c*60 | 0); for (const [c, z] of [[.52, 21.4]]) sheet(1, c, .655, z, 1.8, 2.8, c*80 | 0);
      s.push(rod([.4, .5, 32], [.12, .5, 33], .8, 'iron'), rod([.14, .5, 33], [.14, .5, 30.6], .35, 'rope', LT), cone(.14, .5, .085, .045, 26.8, 30.6, 'bronze'), sph(.14, .5, 26.6, .6, 'iron', LT)); }
    grassy(s, .1, .84, 2.6); grassy(s, .9, .8, 2.2); return one(s); };

  /* a puppet booth: striped cloth laced over poles, a wide stage open near its top, dark behind, curtains looped back, the play
     going on: a king and a dragon, a knight and a wolf, a lady and a devil; a pennon at its peak */
  const booth = (a, b, H, k) => { const s = [], x0 = .14, x1 = .86, y0 = .26, y1 = .74, S0 = H*.5, S1 = H*.84, n = 6, w = (x1 - x0)/n;
    for (let i = 0; i < n; i++) s.push(box(x0 + w*i, y0, 0, x0 + w*(i + 1), y1, H, i % 2 ? b : a, {noLine: i > 0, cut: [box(x0 + .07, y1 - .24, S0, x1 - .07, y1 + .2, S1, 'soot')]})); for (let i = 1; i < 4; i += 2) s.push(box(x1 - .01, y0 + .12*i, .6, x1 + .008, y0 + .12*(i + 1), H - .4, b, LT));
    s.push(box(x0 + .07, y1 - .26, S0 - .2, x1 - .07, y1 - .22, S1, 'black', NL), box(x0 + .02, y1 - .03, S0 - 1.6, x1 - .02, y1 + .1, S0, 'oak'));
    for (const d of [-1, 1]){ const X = d < 0 ? x0 + .1 : x1 - .1; s.push(rod([X, y1 + .01, S1], [X - d*.02, y1 + .01, S0 + 3.4], 1.3, 'crimson', NL), rod([X - d*.02, y1 + .01, S0 + 3.4], [X + d*.015, y1 + .01, S0], .9, 'crimson', LT), sph(X - d*.01, y1 + .03, S0 + 3.4, .7, 'gold', LT)); }
    for (let i = 0; i < n; i++) s.push(ell(x0 + w*(i + .5), y1 + .02, S1 + .8, w*.5, .03, 2.2, i % 2 ? a : 'gold', NL)); for (let i = 0; i < n; i++) s.push(pent(x0 - .03 + (w + .01)*i, y0 - .04, x0 - .03 + (w + .01)*(i + 1), y1 + .1, H + 3.4, H + .6, 'y', i % 2 ? b : a, NL)); s.push(box(x0 - .03, y1 + .06, H - 1.4, x1 + .03, y1 + .1, H + .8, b));
    const y = y1 + .02, z = S0, doll = (x, body, hat) => { s.push(cone(x, y, .085, .05, z - .4, z + 3.4, body, NL), sph(x, y + .02, z + 5, 1.7, 'skin', {noShadow: true}), rod([x - .1, y + .03, z + 2.4], [x + .1, y + .03, z + 2.8], .55, body, LT)); for (const e of [-.022, .03]) s.push(sph(x + e, y + .105, z + 5.2, .32, 'black', LT)); if (hat === 'crown') s.push(cyl(x, y, .075, z + 6.2, z + 7.6, 'gold', NL)); else if (hat === 'helm') s.push(ell(x, y - .01, z + 6, .085, .09, 1.5, 'steel', NL)); else s.push(cone(x, y, .07, .01, z + 6, z + 9.4, hat, NL)); };
    if (k === 0) doll(.36, 'purple', 'crown'); else if (k === 1) doll(.36, 'blue', 'helm'); else doll(.36, 'teal', 'cream');
    if (k === 2){ doll(.64, 'red', 'black'); } else { const m = k ? 'dark' : 'green', x = .64; s.push(rod([x + .06, y, z - .4], [x + .04, y, z + 4.4], 1.4, m, NL), rod([x + .07, y + .02, z + 5.4], [x - .08, y + .04, z + 5], 1.35, m, {noShadow: true}), rod([x + .02, y + .05, z + 3.6], [x - .08, y + .06, z + 3], .7, 'red', LT), sph(x + .03, y + .08, z + 6.2, .55, 'gold', LT)); for (const e of [0, 1]) s.push(rod([x + .07 + e*.03, y, z + 6], [x + .1 + e*.03, y, z + 8], .5, k ? m : 'gold', LT)); }
    s.push(rod([.5, .4, H + 2], [.5, .4, H + 8.4], .45, 'oak', NL), obox([.5 + 2.2/K, .4, H + 7], [1, 0, 0], [0, 0, 1], [0, 1, 0], 2.2, 1.2, .25, b === 'cream' ? 'gold' : b, NL)); return one(s); };
  const PAIR = [['red', 'cream'], ['blue', 'ochre'], ['green', 'cream'], ['purple', 'ochre'], ['navy', 'cream'], ['crimson', 'saffron']];
  MODELS.tx_puppetbooth = (v) => booth(...PAIR[v % 6], 22.4, v % 3); MODELS.ox_puppetbooth = (v) => booth(...PAIR[v % 4], 28, (v + 1) % 3);

  /* a snowman as children build one: three balls rolled none too round, grass and a stone or two picked up on the way, coal
     eyes and a crooked mouth, sticks for arms; by version a wool cap, a straw hat, a hood and scarf, an old pot helm with a
     broom for a spear, a crown of holly, and one the sun has been at */
  MODELS.tx_snowman = (v, sd) => { const k = v % 6, s = [], R = n => hh(k, n, 71), old = k === 5, H = old ? .86 : 1, lx = (R(1) - .5)*.05, z1 = 12.4*H, z2 = 18.8*H, col = ['red', 'green', 'blue', 'ochre', 'purple', 'russet'][k];
    for (let i = 0; i < 7; i++){ const a = i*.9 + R(2)*3, q = .33 + hh(i, k, 72)*.08; s.push(ell(.5 + Math.cos(a)*q, .5 + Math.sin(a)*q, 0, .13, .11, 1 + hh(i, k, 73)*1.4, 'snow', NL)); }
    s.push(ell(.5, .5, 4.8, .33, .3, 5.6*H, 'snow'), ell(.58, .58, 3.4, .28, .27, 4, 'snow', NL), ell(.5 + lx, .5, z1, .235, .22, 4.2, 'snow'), ell(.46 + lx, .54, z1 + .4, .2, .2, 3.4, 'snow', NL), ell(.5 + lx*2, .5, z2, .165, .165, 3.2, 'snow'));
    const X = .5 + lx*2, f = (dx, z, r, m) => s.push(sph(X + dx, .5 + Math.sqrt(Math.max(.002, .165*.165 - dx*dx)), z, r, m, LT)); f(-.06, z2 + 1, .6, 'black'); f(.065, z2 + 1.1, .6, 'black'); for (const [d, z] of [[-.07, -1.1], [-.025, -1.7], [.03, -1.6], [.075, -.9]]) f(d, z2 + z, .38, 'black');
    s.push(cone(X, .66, .035, .03, z2 - .5, z2 + .4, 'pumpkin', LT), rod([X, .64, z2], [X + .05, .84, z2 - .9*(old ? 2 : 1)], .6, 'pumpkin', NL)); for (const z of [z1 - 1.6, z1 + .6, z1 + 2.5]) s.push(sph(.5 + lx, .705, z, .55, 'black', LT));
    for (const d of [-1, 1]){ const a = [.5 + lx + d*.2, .5, z1 + 1], b = [.5 + d*.47, .5 + (R(3) - .5)*.1, z1 + (old && d > 0 ? -5 : 4 + d)]; s.push(rod(a, b, .5, 'bark', NL)); for (const q of [-1, 1]) s.push(rod([b[0] - d*.07, b[1], b[2] - .5], [b[0] + d*.02, b[1] + q*.05, b[2] + 1.6 + q*.5], .38, 'bark', LT)); }
    if (k !== 4) s.push(cyl(.5 + lx*1.6, .5, .165, z1 + 3, z1 + 4.6, col, NL), obox([.58 + lx, .68, z1 + .8], [1, 0, .1], [-.1, .1, 1], [0, 1, 0], 1, 2.6, .4, col, NL));
    const T = z2 + 2; if (k === 0) s.push(cone(X, .5, .17, .08, T, T + 4, 'green'), rod([X, .5, T + 3.6], [X + .16, .56, T + 3], 1.3, 'green', NL), cyl(X, .5, .185, T - .6, T + 1, 'ochre', NL)); else if (k === 1 || old) s.push(cyl(X, .5, .27, T, T + .9, 'straw'), cone(X, .5, .15, .1, T + .9, T + 4, 'straw'), cyl(X, .5, .15, T + .9, T + 2, col, NL)); else if (k === 2) s.push(ell(X, .46, T - .6, .185, .17, 3.4, 'blue', {cut: [box(X - .11, .56, 0, X + .11, 1.2, T + 1, 'blue')]}), rod([X, .4, T + 2], [X + .2, .34, T - 2.4], 1, 'blue'));
    else if (k === 3) s.push(ell(X, .5, T, .16, .16, 3.6, 'iron', {cut: [box(0, 0, 0, 1, 1, T - .3, 'iron')]}), cyl(X, .5, .2, T - .4, T + .5, 'iron'), rod([.95, .52, 0], [.95, .5, 21], .6, 'oak'), cone(.95, .5, .05, .09, 19, 24.5, 'straw')); else for (let i = 0; i < 9; i++){ const a = i*.7; s.push(ell(X + Math.cos(a)*.14, .5 + Math.sin(a)*.14, T + .2, .05, .05, 1.1, 'yew', NL)); if (i % 2) s.push(sph(X + Math.cos(a)*.17, .5 + Math.sin(a)*.17, T + .8, .6, 'red', LT)); }
    grassy(s, .14, .8, 2); return one(scaleZ(s, old ? 1.18 : k === 4 ? 1.14 : k === 2 ? 1.08 : 1.04)); };

  /* a quay's bollard, knee high: even looks iron, a waisted post under a broad worn cap, odd ones a stone stump grooved by
     ropes; the mooring rope turned on it three times, its tail led off over the edge or coiled down at its foot (v >> 1) */
  MODELS.bollard = (v) => { const q = (v >> 1) % 3, s = [], st = v & 1, T = st ? 9.6 : 9; s.push(st ? prismN(.5, .5, .24, 0, 1.3, 'rstone2', 8) : cyl(.5, .5, .22, 0, 1.2, 'iron'));
    if (st) s.push(cone(.5, .5, .185, .15, 1.2, 6.8, 'stone'), ell(.5, .5, 7, .185, .18, 2.7, 'stone', NL)); else s.push(cone(.5, .5, .15, .12, 1.2, 6.4, 'iron'), cyl(.5, .5, .2, 6.2, 7.6, 'iron'), ell(.5, .5, 7.6, .2, .2, 1.7, 'iron', NL));
    for (let i = 0; i < 3; i++) s.push(cyl(.5 + (i & 1)*.014, .5, .185, 2 + i*1.35, 3.25 + i*1.35, i & 1 ? 'gcord' : 'rope', NL));
    if (q === 0) s.push(rod([.4, .65, 2.4], [.34, .74, .6], .7, 'rope', NL), rod([.34, .74, .5], [.2, .78, .5], .7, 'rope', NL), rod([.2, .78, .5], [.14, .9, .5], .7, 'rope', LT), rod([.14, .9, .5], [0, .97, .5], .7, 'rope', LT)); else if (q === 1){ s.push(rod([.64, .62, 2.6], [.76, .74, .8], .7, 'rope', NL)); for (let i = 0; i < 2; i++) s.push(cyl(.78, .78, .17 - i*.02, i*1.2, i*1.2 + 1.2, i ? 'gcord' : 'rope', {cut: [cyl(.78, .78, .09, .3, 9, 'soot')]})); } else s.push(rod([.66, .6, 2.6], [.74, .66, .6], .7, 'rope', NL), rod([.74, .66, .5], [.8, .8, .5], .7, 'rope', NL), rod([.8, .8, .5], [.66, .88, .5], .7, 'rope', LT), rod([.66, .88, .5], [.8, .96, .5], .7, 'rope', LT));
    return one(s); };

  /* the watch's water cart against fire: a great cask lying on a red-painted two-wheeled bed, leather buckets hung along it,
     the long hooks to pull down burning thatch and a ladder tied over it, its shafts down for a man or a pony */
  MODELS.tx_fireengine = () => { const s = [], zc = 15.5, y = .5;
    for (const w of [.1, .9]){ s.push(rod([1, w - .035, 6.4], [1, w + .035, 6.4], 6.4, 'oak', {cut: [rod([1, w - .2, 6.4], [1, w + .2, 6.4], 5, 'oak')]}), rod([1, w - .06, 6.4], [1, w + .06, 6.4], 1.5, 'iron')); for (let k = 0; k < 4; k++){ const a = k*Math.PI/4, u = Math.cos(a)*5.4/K, h = Math.sin(a)*5.4; s.push(rod([1 - u, w, 6.4 - h], [1 + u, w, 6.4 + h], .5, 'wood', NL)); } }
    s.push(rod([1, .1, 6.4], [1, .9, 6.4], .9, 'oak'), box(.36, .2, 7.4, 1.66, .8, 9.2, 'sred')); for (const x of [.5, 1.52]) s.push(box(x - .05, .2, 9.2, x + .05, .8, 11.6, 'sred'));
    for (const [a, b, r, m] of [[.42, .6, 6, 'gtarx'], [.6, 1.42, 6.7, 'gtarx'], [1.42, 1.6, 6, 'gtarx'], [.46, .52, 6.3, 'ghoop'], [.7, .77, 7, 'ghoop'], [1.25, 1.32, 7, 'ghoop'], [1.5, 1.56, 6.3, 'ghoop']]) s.push(rod([a, y, zc], [b, y, zc], r, m, m === 'ghoop' ? NL : null));
    s.push(rod([1.6, y, zc], [1.615, y, zc], 5, 'goakx', LT), rod([1.6, .5, 11.4], [1.7, .5, 11.2], .7, 'brass', NL), cyl(.95, .5, .09, zc + 6, zc + 8, 'oak'));
    for (const x of [.46, .68, 1.3, 1.52]) s.push(cone(x, .93, .06, .085, 7.4, 12, 'leather', {cut: [cyl(x, .93, .07, 11.2, 20, 'soot')]}), cyl(x, .93, .088, 11.2, 12, 'brass', {noLine: true, cut: [cyl(x, .93, .07, 9, 20, 'soot')]}), rod([x, .9, 12], [x, .8, 14.6], .4, 'rope', LT));
    for (const w of [.3, .46]) s.push(rod([.24, w, 23], [1.82, w, 23.6], .6, 'newwood')); for (let i = 0; i < 7; i++) s.push(rod([.36 + i*.22, .3, 23.1 + i*.07], [.36 + i*.22, .46, 23.1 + i*.07], .45, 'newwood', NL));
    s.push(rod([.14, .66, 22], [1.86, .66, 22.8], .55, 'wood', NL), rod([1.86, .66, 22.8], [1.96, .66, 24], .6, 'iron', NL), rod([1.9, .66, 23], [1.94, .66, 20.4], .6, 'iron', NL)); for (const x of [.56, 1.44]) s.push(box(x - .025, .2, 21, x + .025, .76, 22.8, 'rope', LT));
    for (const w of [.24, .76]) s.push(rod([.4, w, 8.4], [.02, w, 1], .8, 'sred')); s.push(rod([.05, .2, 1.6], [.05, .8, 1.6], .7, 'sred', NL)); return {w: 2, h: 1, solids: scaleZ(s, 1.06)}; };
}
