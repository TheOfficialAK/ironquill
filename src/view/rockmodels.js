/* Field rocks (row 1 of the look over: strangers saw a cannonball): a stone broken, not turned: flat faces meeting at edges,
   beds and ledges, a split or a crack, sunk in the ground with its crumbs and grass about it. Fourteen shapes (ROCKS.big
   boulders, then ROCKS.low loose stones), each in the stone of its country (ROCKS.stone), picked by src/world/catalogue.js
   stoneLook: the variant is shape + 16*stone. Looks only: what blocks is the sprite's cell, as it was. Also the snow's
   drifts, long and blown to a tail. View only. */
export const ROCKS = {big: 8, low: 6, stone: {grey: 0, buff: 1, moss: 2, snow: 3, ash: 4}};
export function rockProps(MODELS, MAT, {polyOf, ell, rod, R5, hh, K}){ const NL = {noLine: true}, LT = {noLine: true, noShadow: true};
  Object.assign(MAT, {
    fsgrey: {r: R5('#b9b6ac', '#98958d', '#77756f', '#57565a', '#37373f'), tex: 'rough'}, fsbuff: {r: R5('#d2c4a4', '#b3a384', '#8f8067', '#6a5e4e', '#443c38'), tex: 'rough'}, fsmoss: {r: R5('#a8a894', '#868776', '#68695c', '#4c4e46', '#31342f'), tex: 'rough'},
    fsmossy: {r: R5('#8a9c52', '#6e8442', '#556a34', '#40522a', '#2e3c20'), tex: 'leaf'}, fscold: {r: R5('#a6acb4', '#858b95', '#666b77', '#4a4e5b', '#2f323e'), tex: 'rough'}, fsash: {r: R5('#7c7470', '#625b59', '#4b4546', '#373237', '#232026'), tex: 'rough'}, fscap: {r: R5('#f2f6fa', '#dbe5ef', '#bccbdc', '#9cafc4', '#7c8fa8')}, fsdust: {r: R5('#9c948c', '#857d77', '#6c6561', '#534d4c', '#3a3536')}});
  const ST = [{m: 'fsgrey', foot: 'grass', soil: 'earth'}, {m: 'fsbuff', foot: 'grass', soil: 'earth'}, {m: 'fsmoss', cap: ['fsmossy', .5, .8], foot: 'grass', soil: 'fsmossy'}, {m: 'fscold', cap: ['fscap', .7, .86], soil: 'snow'}, {m: 'fsash', cap: ['fsdust', .7, .7], soil: 'ash'}];
  /* a broken stone about (x, y): flat faces cut round a flattened egg (rx, ry cells, h px over the ground), its top tipped t
     toward angle a, the whole leaning by lean [x, y] px a px of height; n faces about its sides; sink: how deep it sits */
  const stone = (x, y, z, rx, ry, h, o) => { const {m, n = 6, t = .15, a = 1, q, cap, sink = .35, dots, lean} = o, R = [rx*K, ry*K, h/(1 + sink)*(1 + .12)], C = [x*K, y*K, z + h*sink/(1 + sink) - (sink > .3 ? 1 : 0)], pl = [];
    const face = (nx, ny, nz, k) => { const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; pl.push([nx, ny, nz, nx*C[0] + ny*C[1] + nz*C[2] + Math.hypot(nx*R[0], ny*R[1], nz*R[2])*k]); };
    for (let i = 0; i < n; i++){ const b = (i + hh(i, 1, q)*.7)/n*6.283; face(Math.cos(b), Math.sin(b), -.05 + hh(i, 2, q)*.42, .78 + hh(i, 3, q)*.2); }
    for (let i = 0; i < 4; i++){ const b = (i + hh(i, 4, q)*.8)/4*6.283 + .5; face(Math.cos(b), Math.sin(b), .8 + hh(i, 5, q)*.9, .74 + hh(i, 6, q)*.2); }
    face(Math.cos(a)*t, Math.sin(a)*t, 1, .8 + hh(9, 7, q)*.1); pl.push([0, 0, -1, 0]);
    const P = lean ? pl.map(([a, b, c, d]) => [a, b, c - lean[0]*a - lean[1]*b, d]) : pl, L = lean ? [lean[0]*h/K, lean[1]*h/K] : [0, 0];
    return polyOf(P, [x - rx*1.5 + Math.min(0, L[0]), y - ry*1.5 + Math.min(0, L[1]), 0, x + rx*1.5 + Math.max(0, L[0]), y + ry*1.5 + Math.max(0, L[1]), C[2] + R[2]*1.2], m, {cap, dots}); };
  const SHAPES = [
    /* an erratic half sunk, a ledge broken along its front */
    (s, M, S) => { s.push(stone(.48, .46, 0, .46, .38, 14, {...M, q: 11, t: .3, a: 3.6}), stone(.62, .7, 0, .25, .2, 6, {...M, q: 12, t: .2, a: 1})); },
    /* a block split through by frost, its halves fallen apart */
    (s, M, S) => { s.push(stone(.34, .56, 0, .25, .34, 15, {...M, q: 21, n: 5, t: .35, a: 2.6}), stone(.72, .44, 0, .24, .33, 11.5, {...M, q: 22, n: 5, t: .4, a: 5.7}), stone(.55, .86, 0, .1, .08, 3, {...M, q: 23})); },
    /* a low slab, its beds stepping back one over another */
    (s, M, S) => { s.push(stone(.5, .5, 0, .5, .4, 4.6, {...M, q: 31, n: 7, t: .05, a: 0}), stone(.43, .44, 3, .38, .3, 5, {...M, q: 32, n: 6, t: .1, a: 3}), stone(.36, .42, 6.6, .22, .2, 3.6, {...M, q: 33, n: 5, t: .15, a: 3})); },
    /* a shard of rock leaning out of the ground */
    (s, M, S) => { s.push(stone(.52, .54, 0, .34, .17, 18, {...M, q: 48, n: 6, t: 1.3, a: .5, lean: [-.22, .16]}), stone(.62, .34, 0, .2, .14, 9, {...M, q: 47, n: 5, t: .8, a: 5.6, lean: [-.2, .1]}), stone(.34, .68, 0, .2, .14, 5, {...M, q: 42, n: 5, t: .3, a: .8}), stone(.8, .74, 0, .1, .09, 3, {...M, q: 43, n: 4})); },
    /* two together, a great one and its small */
    (s, M, S) => { s.push(stone(.38, .42, 0, .31, .3, 13, {...M, q: 56, n: 5, t: .45, a: 2.2, lean: [.12, -.1]}), stone(.76, .7, 0, .19, .18, 7.4, {...M, q: 52, n: 5, t: .3, a: 1}), stone(.4, .84, 0, .09, .08, 2.8, {...M, q: 53})); },
    /* a low hump the ground is taking back */
    (s, M, S) => { const C = M.cap || (S.foot && ['fsmossy', .55, .75]); s.push(stone(.5, .48, 0, .48, .42, 9.5, {...M, q: 61, n: 7, t: .2, a: 2.4, cap: C}), stone(.3, .7, 0, .22, .18, 4.6, {...M, q: 62, cap: C})); },
    /* a squared block, grey and gold with lichen, one corner gone */
    (s, M, S) => { s.push(stone(.5, .5, 0, .38, .36, 12.5, {...M, q: 73, n: 5, t: .12, a: 5.2, dots: S.foot ? ['lichen', .1] : undefined}), stone(.78, .76, 0, .13, .11, 4.4, {...M, q: 72})); },
    /* three tumbled against each other */
    (s, M, S) => { s.push(stone(.34, .34, 0, .28, .27, 11, {...M, q: 81, n: 5, t: .35, a: 3}), stone(.7, .48, 0, .25, .24, 8.6, {...M, q: 82, n: 6, t: .3, a: 6}), stone(.42, .74, 0, .24, .18, 5.6, {...M, q: 83, n: 5, t: .2, a: 1.6})); }];
  const LOOSE = [[[.34, .42, .2, 6], [.68, .6, .17, 4.6], [.5, .82, .09, 2.6], [.8, .3, .08, 2.4]], [[.5, .46, .28, 4.8], [.8, .7, .11, 3.2], [.2, .72, .1, 2.8]], [[.28, .6, .17, 5.4], [.54, .36, .15, 4], [.76, .64, .13, 3.6], [.5, .8, .08, 2.2]],
    [[.62, .4, .21, 6.6], [.34, .68, .16, 3.6], [.24, .3, .08, 2.4], [.8, .76, .08, 2.6]], [[.3, .32, .13, 3.4], [.52, .56, .2, 5], [.78, .44, .12, 3], [.3, .78, .1, 2.6], [.7, .84, .07, 2]], [[.44, .5, .3, 3.6], [.5, .44, .18, 6], [.82, .68, .1, 2.8], [.18, .78, .08, 2.4]]];
  /* fallen masonry (14, 15): squared blocks broken and tumbled in a heap, the small stuff run out about its foot */
  const heap = (s, M, k) => { const r = (a, b) => hh(a, b, 900 + k); [[.34, .36, 0], [.66, .32, 0], [.3, .68, 0], [.68, .68, 0], [.5, .5, 3.6], [.42, .62, 3], [.6, .42, 6]].forEach(([x, y, z], i) => { if (k === 15 && i === 6) return; const q = .15 + r(i, 1)*.07; s.push(stone(x + (r(i, 2) - .5)*.12, y + (r(i, 3) - .5)*.12, z, q*1.15, q*.9, 4 + r(i, 4)*1.8, {...M, q: 300 + k*9 + i, n: 4, t: .1 + r(i, 5)*.3, a: r(i, 6)*6.28, sink: .25})); });
    for (let i = 0; i < 6; i++){ const a = i*1.05 + r(i, 7), q = .4 + r(i, 8)*.1; s.push(stone(.5 + Math.cos(a)*q, .5 + Math.sin(a)*q, 0, .06 + r(i, 9)*.03, .055, 2 + r(i, 10), {m: M.m, q: 340 + i, n: 4, sink: .4})); } };
  const tuft = (s, x, y, h, m) => { for (const d of [-1, 0, 1]) s.push(rod([x + d*.02, y - d*.02, 0], [x + d*.08, y - d*.06, h - Math.abs(d)], .45, m, LT)); };
  MODELS.fieldrock = v => { const k = v & 15, S = ST[(v >> 4) % ST.length], M = {m: S.m, cap: S.cap}, s = [], r = (a, b) => hh(a, b, 700 + k);
    if (k < 8) SHAPES[k](s, M, S); else if (k > 13) heap(s, M, k); else LOOSE[(k - 8) % 6].forEach(([x, y, q, h], i) => s.push(stone(x, y, 0, q, q*(.75 + r(i, 1)*.3), h, {...M, q: 100 + k*7 + i, n: 5 + (i & 1), t: .15 + r(i, 2)*.3, a: r(i, 3)*6.28, sink: .5})));
    /* its foot: the soil or the snow banked against it, a few crumbs, grass where grass grows */
    const big = k < 8 ? 1 : .8, sn = S.soil === 'snow'; for (let i = 0; i < (sn ? 3 : 5); i++){ const a = .2 + i*(sn ? 1.1 : .62) + r(i, 11)*.5, q = (.32 + r(i, 12)*.1)*big; s.push(ell(.5 + Math.cos(a)*q, .5 + Math.sin(a)*q, 0, .15 + r(i, 13)*.07 + sn*.1, .09 + r(i, 14)*.05 + sn*.1, sn ? 1.5 + r(i, 15)*1.3 : .6 + r(i, 15)*.5, S.soil, LT)); }
    for (let i = 0; i < 3; i++){ const a = -.3 + i*1.1 + r(i, 21), q = .42*big; s.push(stone(.5 + Math.cos(a)*q, .5 + Math.sin(a)*q, 0, .05 + r(i, 22)*.03, .05, 1.6 + r(i, 23), {m: S.m, q: 200 + i, n: 4, sink: .5})); }
    if (S.foot) for (let i = 0; i < (k < 8 ? 5 : 3); i++){ const a = i*1.35 + r(i, 31), q = .4*big + r(i, 32)*.06; tuft(s, .5 + Math.cos(a)*q, .5 + Math.sin(a)*q, 2.6 + r(i, 33)*2.4, S.foot); }
    return {w: 1, h: 1, solids: s}; };
  /* a drift (1x1): snow blown into a long low ridge, never a ball */
  Object.assign(MAT, {fsdrift: {r: R5('#ffffff', '#f6f9fc', '#eaf0f6', '#d8e2ec', '#c4d1e0')}});
  MODELS.drift = v => { const k = v & 3, h = (a, b) => hh(a, b, 50 + k), s = [], n = 9, bend = .16 + h(0, 1)*.16, turn = k & 1 ? -1 : 1;
    /* one long ridge lying with the wind (along y, as the ground's own crests run), full in its middle, its tail thinning out */
    for (let i = 0; i < n; i++){ const t = i/(n - 1), m = Math.sin(Math.PI*Math.pow(t, .7)); s.push(ell(.5 + Math.sin(t*2.6 + k*1.7)*bend*.5*turn + (h(i, 2) - .5)*.04, -.15 + t*1.3, 0, .05 + m*(.15 + k*.02), .17, .5 + m*(2.5 + k*.35) + h(i, 4)*.3, 'fsdrift', {noLine: true, noShadow: m < .7})); }
    return {w: 1, h: 1, solids: s}; };
  /* wind crust (1x1): the snow carved into low broken ridges along the wind */
  MODELS.windcrust = v => { const s = []; for (let i = 0; i < 6; i++){ const h = b => hh(i, b, 60 + (v & 7)); s.push(ell(.08 + i*.17, .2 + h(1)*.6, 0, .035 + h(3)*.03, .16 + h(2)*.26, .7 + h(4)*.8, 'fsdrift', LT)); } return {w: 1, h: 1, solids: s}; };
}
