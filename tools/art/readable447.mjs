/* The flat props that couldn't be told apart at a phone's size, redrawn as solids by the game's own painter
   (src/view/propart.js), each in its old window and on its old anchor (447, 27 Dec, the user: "Do the pass too").
   Prints {name: [[x, y, r, g, b], ...]}; tools/art/readable447.py lays them on the atlas. */
globalThis.document = globalThis.document || {createElement: () => ({getContext: () => null})};
const P = await import('../../src/view/propart.js'), {META} = await import('../../src/gfx/atlas-meta.js'); const {box, cyl, cone, ell, rod, sph, polyOf} = P, K = 19.6;
const NL = {noLine: true}, NN = {noLine: true, noShadow: true};
/* a block of masonry: centre, half sizes in tiles (x, y) and pixels (z), turned about the upright, then tipped along its length */
const block = (cx, cy, cz, a, b, c, yaw, tip, m) => { const cs = Math.cos(yaw), sn = Math.sin(yaw), ct = Math.cos(tip), st = Math.sin(tip), U = [cs*ct, sn*ct, st], V = [-sn, cs, 0], W = [-cs*st, -sn*st, ct], C = [cx*K, cy*K, cz], pl = [], H = [a*K, b*K, c];
  [U, V, W].forEach((n, i) => { const d = n[0]*C[0] + n[1]*C[1] + n[2]*C[2]; pl.push([...n, d + H[i]], [-n[0], -n[1], -n[2], -d + H[i]]); });
  const e = [0, 1, 2].map(k => Math.abs(U[k])*H[0] + Math.abs(V[k])*H[1] + Math.abs(W[k])*H[2]); return polyOf(pl, [cx - e[0]/K, cy - e[1]/K, cz - e[2], cx + e[0]/K, cy + e[1]/K, cz + e[2]], m); };
const barrel = (x, y, r, h) => [cone(x, y, r*.88, r, 0, h/2, 'wood'), cone(x, y, r, r*.88, h/2, h, 'wood'), ...[.16, .76].map(f => cyl(x, y, r*1.03, h*f, h*f + 1.5, 'iron', NL)), cyl(x, y, r*.88, h, h + .5, 'oak', NL), cyl(x, y, r*.72, h + .5, h + .7, 'scrub', NL)];
const plinth = [box(.14, .14, 0, .58, .58, 1.6, 'stone'), box(.19, .19, 1.6, .53, .53, 6.6, 'stone'), box(.14, .14, 6.6, .58, .58, 8, 'pale'), box(.18, .18, 8, .54, .54, 9.4, 'red')];
const dead = looted => [ell(.56, .5, 0, .6, .32, .9, 'slate', NN), sph(-.02, .44, 2.6, 3, 'cream'), sph(.02, .53, 2.6, .8, 'soot', NN), sph(.07, .46, 2.6, .8, 'soot', NN), rod([.18, .48, 1.4], [.62, .5, 1.4], .9, 'cream', NL),
  ...[.26, .36, .46].map(x => rod([x, .3, 1.2], [x, .68, 1.2], .9, 'cream', NL)), rod([.24, .32, 1], [.42, .08, 1], .9, 'cream', NL), rod([.24, .66, 1], [.44, .92, 1], .9, 'cream', NL), rod([.62, .5, 1.2], [.98, .36, 1], 1, 'cream', NL), rod([.62, .5, 1.2], [.94, .66, 1], 1, 'cream', NL), sph(.62, .5, 1.6, 1.6, 'cream', NL),
  ...(looted ? [box(.86, .0, 0, 1.08, .22, 4.6, 'leather', {cut: [box(.89, .03, 1.4, 1.05, .19, 9, 'soot')]}), box(1.02, .22, 0, 1.08, .34, .8, 'leather'), ell(1.0, .34, .6, .08, .06, .8, 'cream', NN)] : [box(.84, -.02, 0, 1.08, .22, 6, 'leather'), box(.88, .21, 1, 1.04, .24, 3.6, 'wood', NL), rod([.84, .1, 7], [1.08, .1, 7], 1.7, 'red')])];
const DRAW = {
  /* a corner of a fallen wall still standing in its courses, its blocks tumbled in front */
  f_rubble: [ell(.52, .54, 0, .6, .54, .7, 'earth', NN), box(.02, .1, 0, .4, .32, 5, 'stone'), box(.42, .1, 0, .82, .32, 5, 'pale'), box(.1, .1, 5.4, .5, .32, 10, 'pale'), box(.02, .34, 0, .24, .74, 5, 'pale'), box(.02, .34, 5.4, .24, .56, 9.6, 'stone'),
    block(.66, .62, 2.6, .19, .13, 2.6, .5, 0, 'pale'), block(.98, .4, 2.2, .13, .11, 2.2, -.4, .3, 'stone'), block(.42, .94, 2, .14, .11, 2, -.3, -.3, 'stone'), block(.86, .84, 1.3, .08, .07, 1.3, .4, 0, 'pale')],
  f_barrels: [...barrel(.14, .5, .27, 15), ...barrel(.62, .1, .27, 15), ...barrel(.62, .66, .27, 15)],
  f_towels: [box(.12, .16, 0, .88, .84, 1.4, 'oak'), ...[.14, .82].map(x => box(x, .18, 1.4, x + .04, .82, 7, 'oak')), box(.1, .14, 7, .9, .86, 8.6, 'wood'),
    ...[[.3, 12.4], [.72, 12.4], [.51, 19]].flatMap(([x, z]) => [rod([x, .2, z], [x, .8, z], 3.9, 'cream'), rod([x, .5, z], [x, .62, z], 4.05, 'cblue', NL), rod([x, .8, z], [x, .82, z], 1.5, 'cblue', NL)])],
  f_dead: dead(false), f_dead_looted: dead(true),
  pedestal: plinth,
  pedestal_e: plinth,
  f_lectern: [box(.2, .2, 0, .8, .8, 1.6, 'oak'), box(.42, .4, 1.6, .58, .6, 15, 'oak'), block(.5, .5, 17, .3, .36, .9, 0, -.42, 'wood'), block(.47, .5, 18.6, .22, .3, .8, 0, -.42, 'cream'), block(.47, .5, 19.4, .2, .015, .3, 0, -.42, 'leather')],
};
const only = process.argv[2] ? process.argv[2].split(',') : Object.keys(DRAW), out = {};
for (const n of only){ const g = P.modelPix({w: 1, h: 1, solids: DRAW[n], noShadow: true}); let r; while (!(r = g.next()).done); const A = r.value, [, , w, h, ax, ay] = META[n], px = [];
  for (let y = 0; y < A.ch; y++) for (let x = 0; x < A.cw; x++){ const c = A.out[y*A.cw + x]; if (!c) continue; const X = x + A.ox + ax, Y = y + A.oy - 8 + ay; if (X < 0 || Y < 0 || X >= w || Y >= h){ console.error(n, 'past its window', X, Y, w, h); continue; } px.push([X, Y, c & 255, (c >> 8) & 255, (c >> 16) & 255]); }
  /* the key floats over its cushion, bow, shaft and teeth, one pixel to a letter */
  if (n === 'pedestal') ['.oo........', 'o..o.......', 'o..yyyyyyyy', '.oo...o.o.o', '......o...o'].forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') px.push([x + 3, y, ...(c === 'y' ? [255, 226, 122] : [242, 190, 62])]); }));
  out[n] = px; }
process.stdout.write(JSON.stringify(out));
