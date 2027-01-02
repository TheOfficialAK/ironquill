/* Things in rooms as they are made in life (rows 13, 15, 16, 18, 20 and 22 of the look over: strangers saw crayon blocks, a
   black flag with a scribble, a black pole with teeth, a tiny dark hammer, a black box and a bicycle part). On the walls
   (roomWalls, painted face on and laid on the wall by src/view/walldeco.js): shelves of books, niches cut into the wall, a
   torch in its iron; on the floor (roomProps, models of src/view/propart.js): candle stands, stoves and spinning wheels.
   Which version stands where goes by the cell, so none in view is its neighbour's twin. View only. */

/* a wall torch, a wall's shelf of books and a niche by their cell: the piece (view/walldeco.js) and its version */
const WALLED = {itorch: 'wd_torch', ishelf_l: 'wd_books', ishelf_r: 'wd_books', niche_l: 'wd_niche', niche_r: 'wd_niche'};
/* home: where people live (a saint, a lamp, a jug, a candle, flowers); else the dead's own (skulls, urns, a worn saint) */
export function walledAs(dc, home){ if (dc._own !== undefined) return dc._own; const t = WALLED[dc.type]; if (!t) return dc._own = null; const q = dc.c + dc.r*3 + (dc.face === 'R' ? 4 : 0) + 64;
  return dc._own = {type: t, k: 'wd', face: dc.face, c: dc.c, r: dc.r, span: 1, v: t === 'wd_torch' ? q % 4 + (dc.face === 'R' ? 4 : 0) : t === 'wd_books' ? q % 8 : q % 6 + (home ? 0 : 6)}; }

/* ---- books: each its leather or cloth [lit edge, spine, far edge] */
const BOOK = {b: ['#a87850', '#82583a', '#553822'], o: ['#a4564c', '#7c3836', '#4e2226'], m: ['#8c9460', '#68703f', '#40462a'], k: ['#66728e', '#48526e', '#2c344c'], v: ['#efe3c0', '#d4c294', '#a08e66'], t: ['#cfa66e', '#a98050', '#74562e'], d: ['#70594a', '#544036', '#352822']};
/* a shelf, left to right: a letter and its width and height is a book standing (a capital: with a gilt band); / a book leaning;
   = a few lying flat; @ scrolls in a heap; j a jar; . a pixel of empty shelf */
const SHELVES = [['B26o15m27d26.../k6..', '@...T27b26V25K27', 'd37M26o26=......'], ['=......k27K26b25/o6..', 'm26B37v25d27b26.j...', 'O27t26..@....k26b25'], ['v26d27B26m15/b6...k27', 'K37o26o25=......', 'j...b27D26M27t25.o16'], ['@....b27O26t15d27.m25', '=......v26k27B36', 'm27d26k25/t6...O27b15'],
  ['d27B27k26k25..o26V15', 't37/m6...@....d25', '=......b26O27m26..'], ['j....o27b26K27/d6..', 'b27M26d37.=......', 'v26k27o25..B26t27m15'], ['M37k26/v6..=......', 'o27d26b27T25m27..k15', '@....B27b25..d37'], ['t26=......O27d26..', 'K27k26v15...j...b27', 'b37o26/k6...m27t15']];
const books = (P, R, v) => { const W = R.oak, D = '#2a1c18', p = P.p; P.r(1, 5, 14, 29, D, W[4]); for (let x = 1; x < 15; x++) for (const y of [6, 15, 24]) p(x, y, '#1e1416', W[4]);
  P.r(0, 5, 1, 29, W[1], W[4]); P.r(15, 5, 1, 29, W[3], W[4]); P.r(0, 3, 16, 1, W[0], W[4]); P.r(0, 4, 16, 1, W[2], W[4]); p(0, 3, W[1], W[4]);
  SHELVES[v & 7].forEach((L, j) => { const f = 14 + j*9; let x = 1;      /* (f: the board they stand on) */
    P.r(1, f, 14, 1, W[0], W[4]); P.r(1, f + 1, 14, 1, W[3], W[4]); p(4 + j*3, f, W[1], W[4]);
    for (let i = 0; i < L.length && x < 15;){ const c = L[i], s = BOOK[c.toLowerCase()];
      if (s){ const w = +L[i + 1], h = +L[i + 2], n = (i + j + v) % 3; i += 3; for (let u = 0; u < w && x + u < 15; u++) for (let y = 0; y < h; y++) p(x + u, f - 1 - y, s[w === 1 ? 1 : u === 0 ? 0 : u === w - 1 ? 2 : 1], W[4]); if (x + w - 1 < 15){ if (c < 'a') for (let u = 0; u < w; u++) p(x + u, f - h + 1, u ? R.gold[2] : R.gold[1]); else if (n === 1) p(x, f - h + 1, s[2]), p(x + w - 1, f - h + 1, s[2]); } x += w; }
      else if (c === '/'){ const q = BOOK[L[i + 1]], h = +L[i + 2]; i += 3; for (let y = 0; y < h; y++){ const X = x + Math.round((h - 1 - y)*.5); if (X < 14){ p(X, f - 1 - y, q[0], W[4]); p(X + 1, f - 1 - y, q[1], W[4]); } } x++; }
      else if (c === '='){ i++; [['o', 5, 0], ['v', 6, 0], ['m', 4, 1]].slice(0, 2 + (v + j) % 2).forEach(([k, w, d], n) => { const q = BOOK[['o', 'd', 'k', 't'][(v + n) % 4] === k ? 'b' : n === 1 ? 'kmot'[(v + j) % 4] : k]; for (let u = 0; u < w; u++) if (x + d + u < 15){ p(x + d + u, f - 2 - n*2, u === w - 1 ? '#efe3c0' : q[0], W[4]); p(x + d + u, f - 1 - n*2, u === w - 1 ? '#b8a67e' : q[1 + (u === 0 ? 1 : 0)], W[4]); } }); }
      else if (c === '@'){ i++; for (const [a, y] of [[0, 0], [2, 0], [1, 2]]) if (x + a + 1 < 15){ p(x + a, f - 2 - y, '#f4e8c6', W[4]); p(x + a + 1, f - 2 - y, '#d4c090', W[4]); p(x + a, f - 1 - y, '#c4ae7c', W[4]); p(x + a + 1, f - 1 - y, '#6a5234', W[4]); } }
      else if (c === 'j'){ i++; const q = v & 1 ? R.blue : R.clay; P.r(x, f - 4, 4, 4, q[1], q[3]); P.r(x, f - 4, 1, 4, q[0], q[3]); P.r(x + 3, f - 4, 1, 4, q[2], q[3]); P.r(x + 1, f - 5, 2, 1, q[2], q[3]); P.r(x + 1, f - 6, 2, 1, R.cream[1], q[3]); }
      else { i++; x++; } } });
  for (const x of [2, 12]){ P.r(x, 34, 2, 1, W[1], W[4]); p(x, 35, W[2], W[4]); } P.outline(); };

/* ---- niches: a round-headed hollow two hands deep: the left cheek in shade, the right one and the sill in the light */
const SAINT = ['..GggG..', '.GghhgG.', '.ghsshg.', '.Ghsshg.', '..hssG..', '..CccD..', '.CcccdD.', '.CcssdD.', '.CcssdD.', '.CccddD.', '..CcdD..', '..CcdD..', '..CcdD..', '.Cccddd.', '.pppqqq.'],
  LAMP = ['....gG..', '...gGGk.', 'K.gGGGkk', 'GggGGGk.k', '.gGGGGkk', '..GGGkk.', '...Gk...', '..gGGk..'],
  JUG = ['..abb...', '..bcc...', '..abdd..', '..ab..d.', '.aabc.d.', '.awbbcd.', '.abwbcd.', '.aabbc..', '..abcc..', '..bccc..'],
  CANDLE = ['...K....', '..wwv...', '..wwv...', '..wwv...', '..wwvv..', '..wwvv..', '.wwwv...', '.wwwv...', 'gGwwvGkk', '.gGGGk.k', '..GGkkk.'],
  STUB = ['...K....', '..wwv...', '..wwv...', '.wwwv...', '.wwwvv..', 'wwwwvvv.'],
  POSY = ['..r...y.', '.rRr.yy.', '..rl.ly.', '.y.llr..', 'yyyllrRr', '.ylllr..', '..lll...', '..abb...', '.aabbc..', '.aabbc..', '.aabbc..', '.aabbc..', '..abc...'],
  SKULL = ['..aabb..', '.aaabbc.', '.aaabbb.', '.akkbkk.', '.akkbkk.', '.aabkbc.', '..abbc..', '..akbk..', '.abbbcc.'],
  URN = ['...ab...', '..abbc..', '...bc...', '..aabc..', 'aaabbccc', 'a.ddee.c', '.aabbcc.', '.aabbcc.', '.aabbcc.', '..abbc..', '...bc...', '..abcc..'];
const NICHES = [[SAINT, {C: '#8ab0e0', c: '#5a80c0', d: '#40609c', D: '#2e4674'}], [LAMP, {}, [5, 19, 2.5]], [JUG, {a: '#e6eef4', b: '#b4c8dc', c: '#7890b0', d: '#8ca4c0', w: '#3e62a0'}], [CANDLE, {}, [8, 15, 2.5]], [POSY, {a: '#e0a070', b: '#b8704a', c: '#84482e'}], [SAINT, {C: '#d87868', c: '#a84440', d: '#843032', D: '#5a2026'}],
  [SKULL, {}], [URN, {a: '#b8b0a4', b: '#8e867c', c: '#645e5a', d: '#565050', e: '#3e383a'}], [SAINT, {C: '#e0dacc', c: '#bab4a8', d: '#928c82', D: '#6a645e', s: '#d8d2c4', h: '#a09a8e', g: '#8a847a', G: '#767068', p: '#a8a296', q: '#7a746c'}], [SKULL, {a: '#d6ccb0', b: '#b0a486', c: '#7e745c'}], [STUB, {}], [URN, {a: '#d09468', b: '#a06a46', c: '#70462e', d: '#5a3626', e: '#40261c'}]];
const NC = {s: '#f0c8a0', h: '#6a4a30', K: '#2a2024', p: '#b0a698', q: '#867c74', g: '#f6d87a', G: '#d0a040', k: '#8a6426', a: '#f6d87a', w: '#fff6dc', v: '#d8c498', r: '#e07a78', R: '#f4c05a', y: '#f2d878', l: '#6e9a50'};
const SK = {a: '#f0e8d0', b: '#d0c4a4', c: '#9a8e72', k: '#2c2220'};
const niche = (P, R, v) => { const S = ['#dcd4c6', '#b8aea0', '#908679', '#5c524c'], p = P.p, [pic, pal] = NICHES[v % 12], C = {...NC, ...(pic === SKULL ? SK : {}), ...pal}, cy = 14.5;
  const inside = (x, y, g) => y < 27 && Math.abs(x + .5 - 8) < 5 + g && (y >= cy || Math.hypot(x + .5 - 8, y + .5 - cy) < 5.3 + g);
  for (let y = 5; y < 28; y++) for (let x = 0; x < 16; x++){
    if (inside(x, y, 0)){ const L = !inside(x - 1, y, 0) || !inside(x - 2, y, 0), top = !inside(x, y - 1, 0) || !inside(x, y - 2, 0), Rr = !inside(x + 1, y, 0);
      p(x, y, y >= 25 ? (x < 5 ? '#6e635a' : '#a89c8c') : top && !(x > 9 && !L) ? '#1e191c' : L ? '#241e20' : Rr ? '#9a8e80' : x < 7 && y < 24 ? '#3a3230' : '#4c423d', S[3]); }
    else if (inside(x, y, 1.9)){ const a = y < cy ? Math.atan2(y + .5 - cy, x + .5 - 8) : (y + (x < 8 ? 1 : 3))/4.5, k = Math.floor(y < cy ? a*3.2 : a), j = (y < cy ? a*3.2 : a) - k < .2; p(x, y, j ? S[2] : (k + v) % 3 === 0 ? S[0] : S[1], S[3]); } }
  P.r(1, 27, 14, 1, S[0], S[3]); P.r(1, 28, 14, 1, S[2], S[3]); p(3 + v % 9, 27, S[1]);
  const h = pic.length; pic.forEach((row, j) => [...row].forEach((c, i) => { if (C[c]) p(4 + i, 26 - h + j, C[c]); })); for (let x = 5; x < 12; x++) if (pic[h - 1][x - 4] !== '.') p(x + 1, 26, '#5a5048');
  P.outline(); };

/* ---- a wall torch: its head bound in pitched rag (or an iron basket), held off the wall by an iron strap and hoop, the
   stones above it black with its smoke. The flame's foot stays where view/world.js torchCup has it: 6 across, 16 down (a
   left wall), two higher on a right one */
const torch = (P, R, v) => { const k = v & 3, y0 = v & 4 ? 14 : 16, I = R.iron, W = k === 2 ? R.dark : R.oak, p = P.p;
  const st = y0 + 10 + (k & 1); P.r(2, st, 10, 2, I[2], I[4]); P.r(2, st, 10, 1, I[1], I[4]); p(2, st, I[0]); p(11, st + 1, I[3]); p(3, st + 1, I[4]); p(10, st + 1, I[4]);      /* the strap spiked to the wall */
  for (let y = y0 + 5; y < y0 + 17; y++){ p(5, y, W[0], W[3]); p(6, y, W[1], W[3]); p(7, y, W[2], W[3]); } p(5, y0 + 17, W[1], W[3]); p(6, y0 + 17, W[2], W[3]);
  for (const y of [st - 1, st + 2]){ P.r(4, y, 5, 1, I[1], I[4]); p(4, y, I[0]); p(8, y, I[3]); }      /* its two hoops */
  if (k === 1 || k === 3){ for (let y = y0 + 1; y < y0 + 6; y++) for (let x = 3; x < 10; x++) p(x, y, '#2a2024', I[4]); P.r(2, y0, 9, 1, I[0], I[4]); P.r(3, y0 + 5, 7, 1, I[2], I[4]); for (const x of [3, 6, 9]) for (let y = y0 + 1; y < y0 + 5; y++) p(x, y, x === 9 ? I[3] : I[1], I[4]); for (const x of [4, 5, 7, 8]) p(x, y0 + 1, '#e8742a'), p(x, y0 + 2, '#a8401e'); P.r(4, y0 + 6, 5, 1, I[3], I[4]); }
  else { for (let y = y0; y < y0 + 6; y++) for (let x = 3; x < 10; x++){ if ((y === y0 + 5 || y === y0) && (x === 3 || x === 9)) continue; const b = (x + (y - y0)*2 + k) % 5; p(x, y, y === y0 ? '#e8742a' : b === 0 ? '#3a2a24' : x < 5 ? '#9a7450' : x < 8 ? '#765438' : '#523826', '#2a1c18'); } p(5, y0 + 1, '#c8501e'); p(7, y0 + 1, '#a8401e'); P.r(4, y0 + 6, 5, 1, R.cream[3], R.leather[3]); p(9, y0 + 7, R.cream[3]); }
  P.outline(); };
const soot = (c, v, h) => { const y0 = v & 4 ? 14 : 16; for (let y = 1; y < y0 + 3; y++){ const t = (y0 + 3 - y)/(y0 + 2), w = 2.2 + t*3.6, m = 6.5 + Math.sin(y*.7 + v)*.8*t; for (let x = 0; x < 16; x++){ const d = Math.abs(x + .5 - m)/w; if (d >= 1) continue; const a = (1 - d*d)*(.62 - t*.4) - (h(x, y, v) % 5)*.025; if (a > .03){ c.fillStyle = `rgba(22,16,18,${a.toFixed(2)})`; c.fillRect(x, y, 1, 1); } } } };      /* (drawlint: once a look, into the piece walldeco.js pieceArt keeps) */

export const roomWalls = (R, hsh) => ({
  wd_books: {span: 1, hang: [3, 36], draw: (P, v) => books(P, R, v)},
  wd_niche: {span: 1, hang: [7, 29], wash: 1, flame: v => NICHES[v % 12][2], draw: (P, v) => niche(P, R, v)},
  wd_torch: {span: 1, hang: [16, 34], under: (c, v) => soot(c, v, hsh), draw: (P, v) => torch(P, R, v)}});

/* ------------------------------------------------------------------ on the floor */
export function roomProps(MODELS, MAT, P){ const {box, cyl, cone, rod, ell, sph, obox, R5, hh, K} = P, NL = {noLine: true}, LT = {noLine: true, noShadow: true}, R2 = Math.SQRT1_2, TAU = Math.PI*2;
  Object.assign(MAT, {rbrass: {r: R5('#ffe9a0', '#e2b850', '#b98a34', '#86601f', '#553a14')}, riron: {r: R5('#a2a4ae', '#777a86', '#575a66', '#3c3e4a', '#262832')}, candle: {r: R5('#fffbee', '#f6ecd0', '#e2d0a6', '#bca474', '#8a7248')}, roak: {r: R5('#c2925e', '#a07446', '#7c5632', '#583a22', '#382414'), tex: 'grain'},
    rspoke: {r: R5('#e6bc80', '#cb9c60', '#a87a44', '#7e5a30', '#523820')}, rblack: {r: R5('#6e7078', '#52545e', '#3e4049', '#2c2d36', '#1b1c23')}, gltgreen: {r: R5('#a8d89a', '#6eae74', '#4c8a5c', '#356846', '#21442f'), tex: 'glaze'}, gltblue: {r: R5('#fbfbf4', '#dfe6ea', '#b8c6d4', '#7e96b4', '#4c6488'), tex: 'glaze'},
    gltbrown: {r: R5('#e8ae6c', '#c48348', '#9c6032', '#744424', '#482a18'), tex: 'glaze'}, limewash: {r: R5('#f8f0de', '#e8dcc2', '#cfbf9f', '#a89878', '#7c6e54')}, hotstone: {r: R5('#c0b6ae', '#9c928c', '#7a716e', '#5a5352', '#3c3738')}, fleece: {r: R5('#fffaf0', '#f2e8d4', '#dccdb0', '#b8a684', '#8a7a5c')}, fleeceg: {r: R5('#c8beb2', '#aca094', '#8c8078', '#6a605a', '#48403e')}, thread: {r: R5('#fffaf0', '#f8f0de', '#e8dcc0', '#cfc09c', '#a89a78')}});
  const S1 = d => [.5 + R2*d, .5 - R2*d];      /* (along the screen, left to right) */

  /* ---- candle stands, near a man's height: a wide foot, a stem with its knops, arms, a pan under every candle and wax run
     over it; 0 and 3 brass branches, 1 an iron stand with a hooped crown, 2 one great church candle, 4 turned oak, 5 a smith's
     twist of iron */
  MODELS.candlestand = (v) => { const k = v % 6, h = (a, b) => hh(a, b, 1210 + k), s = [], tips = [], c = .5, B = k === 1 || k === 5 ? 'riron' : 'rbrass'; let n = 0;
    const lit = (x, y, z, l, r = .05, out) => { const i = n++; s.push(cone(x, y, .035, r + .062, z - 1.6, z, B), cyl(x, y, r + .075, z, z + .8, B, NL), cyl(x, y, r, z + .8, z + l, 'candle', NL), rod([x, y, z + l], [x, y, z + l + .9], .35, 'soot', LT)); tips.push([x, y, z + l + 1, 'wick']);
      const a = h(i, 2)*1.2 + .2, q = [x + Math.cos(a)*r, y + Math.sin(a)*r]; s.push(rod([...q, z + l - .5], [...q, z + l*(.3 + h(i, 3)*.3)], .5, 'candle', LT)); if (out || i % 2 === 0) s.push(rod([x + Math.cos(a)*(r + .075), y + Math.sin(a)*(r + .075), z + .4], [x + Math.cos(a)*(r + .075), y + Math.sin(a)*(r + .075), z - 1.5 - h(i, 4)*2], .5, 'candle', LT)); };
    const foot = (r, m) => s.push(cyl(c, c, r, 0, 1, m), cone(c, c, r*.96, r*.42, 1, 2.6, m), cone(c, c, r*.42, .05, 2.6, 5, m, NL)), stem = (z0, z1, r, m) => s.push(rod([c, c, z0], [c, c, z1], r, m)), knop = (z, r, m, f = .8) => s.push(ell(c, c, z, r/K, r/K, r*f, m, NL));
    const arm = (d, za, zb, dip, m, r = .62) => { const p = t => { const [x, y] = S1(d*t); return [x, y, za - dip*Math.sin(Math.min(1, t*1.5)*Math.PI)*.9 + (zb - za)*t*t]; }; for (let i = 0; i < 5; i++) s.push(rod(p(i/5), p((i + 1)/5), r, m, NL)); return p(1); };
    const claws = (m, r) => { for (const a of [.35, 2.5, 4.5]) s.push(rod([c, c, 4.4], [c + Math.cos(a)*r*.6, c + Math.sin(a)*r*.6, 2.6], .95, m), rod([c + Math.cos(a)*r*.6, c + Math.sin(a)*r*.6, 2.6], [c + Math.cos(a)*r, c + Math.sin(a)*r, .5], .85, m), sph(c + Math.cos(a)*r, c + Math.sin(a)*r, .8, 1.1, m, NL)); };
    if (k === 0){ foot(.25, B); stem(4, 23, .8, B); knop(7, 1.8, B); knop(13.5, 1.5, B); knop(18, 2, B, .7); for (const d of [-.34, .34]){ const q = arm(d, 18, 22, 3, B); lit(...q, 5.4 + h(d > 0 ? 1 : 2, 7)*1.6, .048, d > 0); } lit(c, c, 23.6, 6.4, .05); }
    else if (k === 1){ claws(B, .3); stem(4, 21, .85, B); knop(5, 1.7, B); knop(14, 1.3, B, 1.3); const z = 21, r = .3; for (let i = 0; i < 10; i++){ const a = i/10*TAU, p = q => [c + Math.cos(q)*r, c + Math.sin(q)*r, z]; s.push(rod(p(a), p(a + TAU/10), .65, B, NL)); if (i % 5 === 1 || i % 5 === 3) s.push(rod([c, c, z - 4], p(a), .5, B, NL)); }
      [[.3, 5.4], [1.57, 3.6], [2.8, 6.2], [4, 4.4], [5.1, 5.8]].forEach(([a, l]) => lit(c + Math.cos(a)*r, c + Math.sin(a)*r, z + 1, l, .042)); }
    else if (k === 2){ foot(.29, B); stem(4, 15, 1.1, B); knop(6.4, 2.3, B); knop(11, 1.9, B, 1); s.push(cone(c, c, .06, .2, 13.5, 16, B), cyl(c, c, .22, 16, 16.9, B)); s.push(cyl(c, c, .098, 16.9, 29, 'candle'), cone(c, c, .15, .1, 16.9, 18.6, 'candle', NL), rod([c, c, 29], [c, c, 30], .4, 'soot', LT)); tips.push([c, c, 30.1, 'wick']);
      for (const [a, z0, z1] of [[.3, 28.6, 21], [1.25, 28.6, 24.5], [2.1, 28.4, 19.4]]) s.push(rod([c + Math.cos(a)*.1, c + Math.sin(a)*.1, z0], [c + Math.cos(a)*.105, c + Math.sin(a)*.105, z1], .6, 'candle', LT)); s.push(cyl(c, c, .102, 22.6, 23.4, 'red', LT), rod([c + .2, c + .1, 16.4], [c + .2, c + .1, 13.6], .6, 'candle', LT)); }
    else if (k === 3){ foot(.27, B); stem(4, 22, .85, B); knop(6.6, 2, B); knop(11, 1.3, B, 1.6); knop(16, 2, B, .7); for (const [d, z] of [[-.38, 19.6], [-.2, 22.4], [.2, 22.4], [.38, 19.6]]){ const q = arm(d, 15.6, z, Math.abs(d) > .3 ? 2.4 : 1, B, .55); lit(...q, 4.4 + h(d*10 | 0, 9)*1.4, .04, d === .38); } lit(c, c, 23.4, 5.8, .045); }
    else if (k === 4){ const m = 'roak'; for (const a of [.1, 1.67, 3.24, 4.81]) s.push(rod([c, c, 3.4], [c + Math.cos(a + .6)*.3, c + Math.sin(a + .6)*.3, .8], 1.1, m)); s.push(cone(c, c, .1, .06, 2, 6, m)); stem(5, 21, 1.15, m); knop(8, 2.2, m); knop(12.6, 1.8, m, .7); knop(16.4, 2.1, m, .9); s.push(cyl(c, c, .31, 20.6, 22, m), cyl(c, c, .28, 22, 22.2, 'candle', {...LT, cut: [box(0, 0, 21, .46, 1, 24, m)]}));
      const cand = (x, y, l, r) => { s.push(cone(x, y, r*1.5, r, 22, 23, 'candle', NL), cyl(x, y, r, 22, 22 + l, 'candle', NL), rod([x, y, 22 + l], [x, y, 23 + l], .35, 'soot', LT)); tips.push([x, y, 23 + l, 'wick']); }; const L = S1(-.19), Q = S1(.19); cand(L[0], L[1], 3.4, .055); cand(Q[0], Q[1], 5.6, .055); cand(.56, .58, 7.2, .06); for (const [a, l] of [[.5, 4], [1.2, 2.2], [1.9, 3.2]]) s.push(rod([c + Math.cos(a)*.315, c + Math.sin(a)*.315, 21.8], [c + Math.cos(a)*.315, c + Math.sin(a)*.315, 21.8 - l], .55, 'candle', LT)); }
    else { claws(B, .29); for (let z = 4; z < 22; z += 1.5){ const a = z*.75, q = (b, e) => [c + Math.cos(b)*.035, c + Math.sin(b)*.035, e]; s.push(rod(q(a, z), q(a + 1.1, z + 1.5), .6, B, NL), rod(q(a + Math.PI, z), q(a + 1.1 + Math.PI, z + 1.5), .6, B, NL)); } knop(5, 1.7, B); knop(21.6, 1.6, B); const q = arm(-.3, 15, 17, 2.4, B, .65), w = arm(.33, 19, 21.6, 2.4, B, .65); lit(...q, 5, .05, 1); lit(...w, 4.2, .05); lit(c, c, 23.6, 6, .05); }
    return {w: 1, h: 1, solids: s, tips}; };

  /* ---- stoves, their fronts to +y and their flues back into the wall: 0 and 1 tiled in two tiers (green or brown glaze; white
     and blue), 2 a round iron pot of a stove, 3 an iron plate stove on legs, 4 a whitewashed hearth oven with its mouth open,
     5 a brick stove heaped with hot stones for a bath */
  MODELS.roomstove = (v) => { const k = v % 6, s = [], tips = [], I = 'rblack', F = 'ember';
    const flue = (x, y, z0, z1, r, m) => { s.push(cyl(x, y, r, z0, z1, m), cyl(x, y, r + .02, z0, z0 + 1.1, m, NL), cyl(x, y, r + .018, z1 - 4, z1 - 3.1, m, NL), rod([x, y, z1 - .6], [x, .02, z1 - .6], r*K, m)); };
    const door = (x0, x1, z0, z1, y, arch) => { const c = (x0 + x1)/2; s.push(box(x0 - .05, y - .02, z0 - 1, x1 + .05, y + .035, z1 + 1, I), box(x0, y, z0, x1, y + .05, z1, 'riron', NL)); if (arch) s.push(ell(c, y + .01, z1 + .6, (x1 - x0)/2 + .04, .03, 2, I)); for (let i = 0; i < 3; i++) s.push(box(x0 + .05, y + .05, z0 + 1 + i*(z1 - z0 - 1)/3, x1 - .05, y + .056, z0 + 1.9 + i*(z1 - z0 - 1)/3, F, LT)); s.push(sph(x1 - .02, y + .07, (z0 + z1)/2, .7, 'rbrass', LT)); };
    const ash = (x, y) => { s.push(ell(x, y, 0, .16, .07, .7, 'ash', LT), sph(x + .05, y + .01, .6, .5, F, LT)); }, logs = (x, y) => { for (const [i, z] of [[0, .9], [1, .9], [.5, 2.6]]) s.push(rod([x + i*.11, y - .13, z], [x + i*.11, y + .13, z], .95, 'bark'), rod([x + i*.11, y + .13, z], [x + i*.11, y + .135, z], .7, 'newwood', LT)); };
    if (k < 2){ const g = k ? 'gltblue' : 'gltgreen', t = k ? 'limewash' : 'gltgreen'; for (const [x, y] of [[.14, .8], [.86, .8], [.86, .18]]) s.push(cone(x, y, .06, .08, 0, 2.4, I)); s.push(box(.06, .06, 2.2, .94, .9, 4, t), box(.1, .1, 4, .9, .86, 14, g), box(.05, .05, 14, .95, .91, 15.6, t), box(.2, .1, 15.6, .8, .7, 23.6, g), box(.15, .06, 23.6, .85, .75, 25, t), ell(.5, .4, 25, .2, .18, 2.2, t));
      door(.34, .66, 6, 11, .86, 1); flue(.5, .2, 24, 30, .09, I); ash(.5, .97); if (k) s.push(cone(.84, .84, .05, .07, 15.6, 18, 'blue'), cone(.84, .84, .07, .04, 18, 19, 'blue', NL)); }
    else if (k === 2){ for (const a of [.5, 2.2, 3.9, 5.4]) s.push(rod([.5 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, 4], [.5 + Math.cos(a)*.31, .5 + Math.sin(a)*.31, 0], 1, I)); s.push(cyl(.5, .5, .3, 3, 4.4, I), cone(.5, .5, .25, .37, 4.4, 9, I), cone(.5, .5, .37, .31, 9, 14, I, NL), cone(.5, .5, .31, .24, 14, 17, I, NL), cyl(.5, .5, .385, 8.6, 9.6, 'riron', NL), cyl(.5, .5, .33, 17, 18.2, 'riron'));
      s.push(box(.34, .8, 6.4, .66, .9, 11.6, 'riron'), box(.39, .9, 7.4, .61, .91, 8.2, F, LT), box(.39, .9, 9, .61, .91, 9.8, F, LT), sph(.64, .92, 10.8, .7, 'rbrass', LT)); flue(.5, .3, 18, 30, .085, I); s.push(ell(.66, .66, 20, .12, .12, 1.9, 'copper'), cyl(.66, .66, .05, 21.6, 22.3, 'copper', NL), rod([.76, .6, 20], [.86, .52, 21.6], .5, 'copper', NL), rod([.58, .72, 21.4], [.66, .66, 24], .35, I, LT), rod([.66, .66, 24], [.74, .6, 21.4], .35, I, LT)); ash(.5, .99); }
    else if (k === 3){ for (const x of [.14, .86]) for (const y of [.14, .8]) s.push(rod([x, y, 5], [x + (x - .5)*.1, y + (y > .5 ? .06 : -.04), 0], 1, I)); s.push(box(.08, .08, 4.6, .92, .84, 15, I), box(.04, .04, 15, .96, .89, 16.3, 'riron'), box(.04, .04, 4, .96, .89, 5.2, 'riron', NL)); for (const x of [.1, .5, .9]) s.push(box(x - .025, .84, 5, x + .025, .865, 15, 'riron', LT));
      door(.18, .42, 6.8, 12.6, .84); s.push(ell(.7, .85, 10, .1, .02, 2.2, 'riron', LT), rod([.7, .87, 7.4], [.7, .87, 13], .4, 'riron', LT)); for (const y of [.1, .46, .82]) s.push(box(.92, y, 5, .945, y + .045, 15, 'riron', LT)); flue(.28, .26, 16, 30, .085, I); s.push(cyl(.68, .5, .15, 16.3, 20.4, 'copper'), cyl(.68, .5, .16, 20.4, 21.2, 'copper', NL), sph(.68, .5, 21.8, .7, I, LT), rod([.53, .6, 19.6], [.53, .6, 18], .4, I, LT)); logs(.66, .98); }
    else if (k === 4){ const L = 'limewash', mouth = [cyl(.5, .5, .001, 0, .001, L), box(.26, .4, 4, .74, 1.2, 8.6, L), obox([.5, .9, 8.6], [1, 0, 0], [0, 1, 0], [0, 0, 1], .18*K, .5*K, 1.8, L)]; s.push(box(.04, .06, 0, .96, .92, 4, 'rstone'), box(.08, .08, 4, .92, .88, 15, L, {cut: mouth.slice(1)}), box(.03, .05, 14.4, .97, .93, 16, 'roak'), box(.24, .06, 16, .76, .56, 24, L), cone(.5, .28, .22, .1, 24, 27, L), box(.27, .42, 4, .73, .5, 9.6, 'soot', LT), ell(.5, .68, 4, .2, .14, 1.4, F, LT)); flue(.5, .2, 26, 31, .09, 'clay');
      for (const [x, z] of [[.24, 8.6], [.3, 10.4], [.42, 11.6], [.58, 11.6], [.7, 10.4], [.76, 8.6], [.24, 6.4], [.76, 6.4]]) s.push(box(x - .04, .88, z - .8, x + .04, .905, z + .9, 'brick', LT)); s.push(rod([.36, .74, 5], [.6, .8, 5.4], .9, 'bark', LT)); tips.push([.5, .8, 5, 'fire']); ash(.5, .98); s.push(cone(.82, .76, .06, .09, 16, 19, 'clay'), cone(.18, .74, .09, .09, 16, 17.6, 'bread', NL)); }
    else { s.push(box(.05, .06, 0, .95, .9, 12, 'brick'), box(.02, .03, 11.4, .98, .93, 13, 'hotstone')); door(.34, .66, 3.4, 8, .9); for (let i = 0; i < 15; i++){ const q = hh(i, 1, 1251), a = i*2.4, r = i < 9 ? .31 : i < 13 ? .17 : .04; s.push(ell(.5 + Math.cos(a)*r, .5 + Math.sin(a)*r*.86, i < 9 ? 14 : i < 13 ? 16 : 17.8, .1 + q*.03, .1, 1.9 + q*.5, 'hotstone')); } for (const [x, y, z] of [[.6, .72, 14.6], [.78, .52, 14.6], [.44, .66, 16.2]]) s.push(sph(x, y, z, .8, F, LT)); flue(.5, .16, 13, 30, .1, I); tips.push([.5, .5, 19, 'steam']); logs(.7, 1); }
    return {w: 1, h: 1, solids: s, tips}; };

  /* ---- a spinning wheel, side on to the eye: a sloping bench on three splayed legs, a wheel as high as the sitter's chest on
     its post, the band running to the flyer and its bobbin, a distaff dressed with wool, the treadle and its rod (v & 1: grey
     wool or pale; its wood and the ribbon by the rest, a basket of wool by 2 and 3) */
  MODELS.spinwheel = (v) => { const k = v % 4, W = ['roak', 'oak', 'bark', 'roak'][k], T = ['rspoke', 'rspoke', 'roak', 'rspoke'][k], wool = v & 1 ? 'fleeceg' : 'fleece', rib = ['red', 'blue', 'green', 'ochre'][k], s = [], d0 = .2, cz = 10.8, q = 7.4, r = .345;
    const p = (d, e, z) => [.5 + R2*(d + e), .5 + R2*(e - d), z], at = (a, m = 1, e = 0) => p(d0 + Math.cos(a)*r*m, e, cz + Math.sin(a)*q*m);
    for (const [a, b] of [[[-.42, .06, 6], [-.56, .2, 0]], [[-.38, -.1, 6], [-.44, -.26, 0]], [[.5, 0, 3.4], [.6, .04, 0]]]) s.push(rod(p(...a), p(...b), .8, W)); for (const e of [-.1, -.03, .04]) s.push(rod(p(-.5, e, 6.4), p(.56, e, 3.2), .8, W, NL));      /* (its bench) */
    s.push(rod(p(d0, .1, 4), p(d0, .1, cz + .6), .6, W)); for (let i = 0; i < 18; i++) s.push(rod(at(i*TAU/18), at((i + 1)*TAU/18), 1.25, T, NL)); for (let i = 0; i < 8; i++) s.push(rod(at(i*TAU/8 + .2, .1), at(i*TAU/8 + .2, .95), .32, T, LT)); s.push(sph(...p(d0, .08, cz), 1.25, W, NL));
    s.push(rod(at(1.75, 1.09, .02), p(-.44, .02, 13.2), .3, 'thread', LT), rod(at(4.25, 1.08, .02), p(-.44, .02, 11), .3, 'thread', LT));      /* (the driving band) */
    for (const e of [-.14, .14]) s.push(rod(p(-.44, e, 6), p(-.44, e, 13.6), .6, W)); s.push(rod(p(-.44, -.16, 12.2), p(-.44, .2, 12.2), .5, W, NL), rod(p(-.44, -.06, 12.2), p(-.44, .07, 12.2), 1.5, wool, NL));
    s.push(rod(p(-.36, -.16, 6), p(-.4, -.18, 19.6), .5, W), ell(...p(-.4, -.18, 16.6), .125, .125, 3.3, wool), cyl(...p(-.4, -.18, 0).slice(0, 2), .13, 15.2, 16.2, rib, LT), rod(p(-.42, -.1, 14.8), p(-.44, 0, 13), .28, 'thread', LT));
    s.push(rod(p(-.16, .2, .6), p(.24, .2, .9), .6, T, LT), rod(p(-.16, .15, .6), p(.24, .15, .9), .6, T, LT), rod(p(-.16, .1, .7), p(.24, .1, .9), .6, T, LT), rod(p(-.2, .24, .5), p(-.2, .02, .5), .6, W), rod(p(d0, .13, cz - 2.4), p(.12, .18, 1.4), .32, W, LT)); if (k > 1) s.push(cone(...p(-.12, .5, 0).slice(0, 2), .09, .13, 0, 2.6, 'gwick'), sph(...p(-.16, .48, 3.1), 1.3, wool, NL), sph(...p(-.06, .53, 3), 1.2, rib, NL));
    return {w: 1, h: 1, solids: s}; }; }
