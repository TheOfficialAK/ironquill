/* The quay's and the market's loads and gear as they are in life (strangers saw a brown and white mush, giant mugs, a twig,
   a loaf and a stone block): fish baskets of split withies with the catch laid all one way, the crane's load slung from its
   hook, bales, a cargo net, an anchor stood on its stock with its chain, crab pots, nets and their corks, a bell buoy, a
   market's standard measures and a chandler's dipping frame. What a placer means by a look is kept (creels: how many by
   v % 3; the crane's load by v % 3); the other versions are by the cell (src/world/catalogue.js OWN). View only. */
export function quayProps(MODELS, MAT, P){ const {box, cyl, cone, rod, ell, sph, obox, prismN, R5, hh, K, sackAt, crateAt, cask, stand, coil, bale, fill} = P, NL = {noLine: true}, LT = {noLine: true, noShadow: true}, R2 = Math.SQRT1_2, TAU = Math.PI*2;
  Object.assign(MAT, {
    qwith: {r: R5('#e3bd80', '#c89c5e', '#a67a42', '#78542a', '#4c3216'), tex: 'withy'}, qwith2: {r: R5('#c6a67c', '#a88860', '#866a48', '#604932', '#3c2c1e'), tex: 'withy'}, qrim: {r: R5('#f0d298', '#dcb87a', '#be985a', '#947040', '#5c4222')},
    qsilv: {r: R5('#eef4f4', '#ccd8de', '#a2b4c0', '#788c9a', '#4e6070')}, qback: {r: R5('#62808f', '#4a6676', '#38505f', '#293c49', '#1a2830')}, qin: {r: R5('#4e3822', '#40301e', '#332416', '#281b10', '#1c120a')},
    qwet: {r: R5('#c2ccc8', '#a2b0ae', '#829290', '#627270', '#424e4e'), tex: 'drape'}, qcord: {r: R5('#efe0b8', '#dcc896', '#c0a874', '#9a8454', '#62522f')},
    qtar: {r: R5('#75573a', '#5e452d', '#4a3623', '#38281a', '#261b11')}, qcord2: {r: R5('#dc9c74', '#c07c56', '#9c5e40', '#74442e', '#4a2a1c')}, qheap: {r: R5('#a4845a', '#8c6e48', '#705638', '#553f29', '#38291a')}, qheap2: {r: R5('#7c4c38', '#683e2e', '#523024', '#3c231b', '#281712')},
    qiron: {r: R5('#9a9ea6', '#767a84', '#565a64', '#3c4049', '#272a31')}, qrust: {r: R5('#b88a6c', '#946650', '#704a3a', '#50342a', '#33211c')}, qcork: {r: R5('#f0b070', '#dc8e4c', '#b86c34', '#8a4c22', '#563014')},
    qcrab: {r: R5('#f49468', '#dc6a42', '#b84a2c', '#8a321e', '#561e14')}, qgrain: {r: R5('#f8e09a', '#e6c470', '#cca24e', '#a27c38', '#6c5022'), tex: 'rough'}, qbrass: {r: R5('#fbe7a0', '#e8c668', '#c49a40', '#946e2a', '#5c421a')}, qwax: {r: R5('#fffdf4', '#f8f2e0', '#e6dabe', '#c2b290', '#8e8062')}});
  const UNDER = {cut: [box(-2, -2, -99, 4, 4, 0, 'qin')]};      /* (half an egg: nothing below the ground) */
  const at = (x, y, a, s) => [x + Math.cos(a)*s/K, y + Math.sin(a)*s/K], ring = (s, p, n, r, m, o) => { for (let i = 0; i < n; i++) s.push(rod(p(i/n), p((i + 1)/n), r, m, o)); };
  const S0 = -Math.PI/4;      /* (along the screen, left to right) */

  /* a fish on its side: a deep silver body, a dark back and head, a forked tail; nose at (x, y), lying towards a */
  const fishAt = (s, x, y, z, a, L, k = 1) => { const f = (t, w = 0, up = 0) => [...at(...at(x, y, a, t*L), a - Math.PI/2, w), z + up]; s.push(rod(f(.14), f(.58), 1.5*k, 'qsilv', LT), rod(f(.58), f(.8), .8*k, 'qsilv', LT), rod(f(.02), f(.14), .95*k, 'qback', LT), rod(f(.14, 1.1*k, .9*k), f(.66, .8*k, .6*k), .6*k, 'qback', LT), rod(f(.82), f(1.04, 1.5*k, .6), .55, 'qback', LT), rod(f(.82), f(1.04, -1.5*k, -.4), .55, 'qback', LT)); };      /* (a silver side under a dark back, a dark head, a forked tail) */
  /* a quay basket: split withies woven round stout stakes, a rolled rim, two ears to lift it by. what: fish, cloth, or empty */
  const quayBasket = (s, x, y, z, r, h, o = {}) => { const m = o.dark ? 'qwith2' : 'qwith', T = z + h, hole = {cut: [cyl(x, y, r*.84, T - 3, T + 40, 'qin')]}; s.push(cone(x, y, r*.8, r, z, T, m, hole), cyl(x, y, r*1.06, T - .9, T + .5, 'qrim', Object.assign({}, NL, {cut: [cyl(x, y, r*.84, z, T + 40, 'qin')]})), cyl(x, y, r*.85, z + .4, z + 1.4, 'qrim', LT));
    const ea = o.ears == null ? S0 : o.ears; for (const d of [0, Math.PI]) ring(s, t => { const w = (t - .5)*.9, [ex, ey] = at(x, y, ea + d + w, r*K*(1.04 + Math.sin(t*Math.PI)*.16)); return [ex, ey, T - .4 + Math.sin(t*Math.PI)*2.6]; }, 4, .55, 'qrim', LT);
    if (o.what === 'fish' || o.rope){ s.push(cyl(x, y, r*.86, T - 1.6, T - .8, 'qin', LT)); const a = o.a == null ? S0 : o.a, n = 3; for (let i = 0; i < n; i++){ const w = (i/(n - 1) - .5)*r*K*1.5, [cx, cy] = at(x, y, a + Math.PI/2, w), L = r*K*2.1; fishAt(s, ...at(cx, cy, a, L*(i*.16 - .68)), T + .5 + (i === 1 ? .8 : 0), a, L, r > .25 ? 1.1 : .95); } }
    if (o.rope) for (const q of [Math.PI/4 - .5, Math.PI/4 + .5]) ring(s, t => { const u = (t - .5)*2, c = Math.max(-1, Math.min(1, u*1.25)); const [ex, ey] = at(x, y, q, c*r*K*1.1); return [ex, ey, Math.abs(u) > .8 ? z + 1 + (1 - Math.abs(u))*5*(h - 1) : T + 2.9 - c*c*2.2]; }, 10, .5, 'qcord', LT);
    if (o.what === 'cloth'){ s.push(ell(x, y, T - .2, r*.98, r*.98, 2.8, 'qwet', NL)); for (const [q, l] of [[.1, 4.6], [.75, 3], [1.35, 5.2], [-.7, 2.4]]){ const A = at(x, y, q, r*K*.9), B = at(x, y, q + .06, r*K*1.1); s.push(rod([...A, T + .6], [...B, T - l], 1.5, 'qwet', NL)); } } };
  const empties = (s, x, y, r, n, o = {}) => { for (let i = 0; i < n; i++) quayBasket(s, x + (i & 1)*.02, y - (i & 1)*.015, i*2.5, r, 6, Object.assign({dark: (i + (o.d || 0)) & 1}, o)); };
  MODELS.creels = v => { const k = v % 3, q = (v/3 | 0) % 3, s = [], F = 'fish';
    if (k === 0){ if (q === 0){ quayBasket(s, .34, .36, 0, .29, 7, {what: F}); quayBasket(s, .72, .76, 0, .22, 5.6, {what: 'cloth', dark: 1}); }
      else if (q === 1){ empties(s, .3, .3, .24, 3); quayBasket(s, .68, .68, 0, .29, 7, {what: F, rope: 1, dark: 1}); }
      else { quayBasket(s, .3, .62, 0, .27, 6.6, {what: 'cloth'}); quayBasket(s, .76, .3, 0, .24, 6, {what: F, dark: 1}); coil(s, .76, .78, 0, .15, 2); } }
    else if (k === 1){ if (q === 0){ empties(s, .28, .26, .22, 3, {d: 1}); quayBasket(s, .74, .34, 0, .24, 6, {what: 'cloth', dark: 1}); quayBasket(s, .4, .76, 0, .27, 6.4, {what: F}); }
      else if (q === 1){ quayBasket(s, .27, .3, 0, .24, 6.4, {what: F, dark: 1}); quayBasket(s, .74, .26, 0, .22, 6, {what: F}); quayBasket(s, .6, .76, 0, .24, 6, {what: F, rope: 1}); }
      else { empties(s, .74, .26, .22, 2); quayBasket(s, .28, .34, 0, .26, 6.6, {what: F, rope: 1}); quayBasket(s, .7, .74, 0, .25, 6, {what: F, dark: 1}); } }
    else { if (q === 0){ quayBasket(s, .26, .28, 0, .24, 6.4, {what: F}); quayBasket(s, .72, .26, 0, .22, 6, {what: F, dark: 1}); quayBasket(s, .47, .3, 6.8, .21, 5.2, {what: 'cloth', dark: 1}); quayBasket(s, .56, .78, 0, .21, 5.2, {what: F}); }
      else if (q === 1){ empties(s, .26, .28, .23, 3); empties(s, .74, .24, .21, 2, {d: 1}); quayBasket(s, .58, .74, 0, .28, 6.8, {what: F}); }
      else { quayBasket(s, .27, .27, 0, .24, 6.4, {what: F, dark: 1}); quayBasket(s, .74, .3, 0, .23, 6, {what: 'cloth'}); quayBasket(s, .3, .76, 0, .21, 5.4, {what: F, rope: 1}); quayBasket(s, .76, .78, 0, .2, 5, {what: F, dark: 1}); } }
    return {w: 1, h: 1, solids: s}; };

  /* a rope net over a load: two families of cords winding up an egg of a shape from z0, drawn to its crown */
  const netOver = (s, x, y, z0, rx, ry, rz, n, o = {}) => { const t0 = o.t0 == null ? 0 : o.t0, t1 = o.t1 || .94, N = 4, p = (a, t) => { const c = Math.sqrt(Math.max(0, 1 - t*t)); return [x + Math.cos(a)*rx*c, y + Math.sin(a)*ry*c, Math.max(.4, z0 + rz*t)]; };
    for (let i = 0; i < n; i++) for (const d of [-1, 1]) ring(s, t => p(i/n*TAU + d*t*(o.w || 1.15), t0 + (t1 - t0)*t), N, .5, o.m || 'qcord', LT); };
  const hook = (s, x, y, z, top) => { s.push(rod([x, y, z + 3.4], [x, y, top], .45, 'rope', NL), cyl(x, y, .07, z + 2, z + 4, 'qiron', NL)); ring(s, t => { const a = -.3 + t*4.4; return [x + Math.sin(a)*1.5/K*R2, y - Math.sin(a)*1.5/K*R2, z + .6 + Math.cos(a)*1.5]; }, 5, .5, 'qiron', LT); };
  /* what the crane has on its hook at (x, y): sacks in a net, a cask in a rope sling, a crate corded four ways */
  const slung = (s, x, y, top, k) => { if (k === 0){ const z = 28; for (const [dx, dy, dz, m, L] of [[-.14, 0, 1.2, 'gsack', 'y'], [.16, 0, 1.2, 'glinen', 'y'], [0, .03, 7.4, 'glinen', 'x']]) sackAt(s, x + dx, y + dy, z + dz, .185, {m, lie: L, a: dx}); netOver(s, x, y, z + 7.4, .42, .42, 9, 5, {t0: -.8, t1: .75, w: .63, m: 'qtar'}); ring(s, t => [...at(x, y, t*TAU, 5.6), z + 14], 9, .6, 'qtar', LT); for (let i = 0; i < 4; i++){ const a = i/4*TAU + .3; s.push(rod([...at(x, y, a, 5.4), z + 14], [x, y, z + 23], .5, 'qtar', LT)); } hook(s, x, y, z + 23, top); }
    else if (k === 1){ const z = 33, d = [R2, -R2, 0], L = 17; cask(s, [...at(x, y, S0, -L/2), z], d, 5.6, L, 'goak', {bung: 1}); for (const t of [-.28, .28]){ const [cx, cy] = at(x, y, S0, t*L); ring(s, u => { const a = u*TAU; return [...at(cx, cy, Math.PI/4, Math.cos(a)*6), z + Math.sin(a)*6]; }, 8, .65, 'qcord', LT); s.push(rod([...at(cx, cy, Math.PI/4, 2.4), z + 5.6], [x, y, z + 15], .55, 'qcord', LT), rod([...at(cx, cy, Math.PI/4, -2.4), z + 5.6], [x, y, z + 15], .55, 'qcord', LT)); } hook(s, x, y, z + 15, top); }
    else { const z = 29, h = 12; crateAt(s, x, y, z, .1, .36, .33, h, {br: 1, mark: 3}); for (const t of [-.2, .2]) s.push(box(x + t - .03, y - .37, z - .7, x + t + .03, y + .375, z + h + .9, 'qcord', LT)); for (const [dx, dy] of [[-.2, -.36], [.2, -.36], [-.2, .37], [.2, .37]]) s.push(rod([x + dx, y + dy, z + h + .5], [x, y, z + h + 11], .55, 'qcord', LT)); hook(s, x, y, z + h + 11, top); } };
  const crane0 = MODELS.crane; MODELS.crane = (v, ...a) => { const M = crane0(v, ...a); slung(M.solids, 3.2, 1, 73, v % 3); return M; };

  /* merchants' bales: cloth-wrapped, corded, some opened on the bolts inside; 0 a wall of them, 1 a pile under a cover thrown back */
  const bolts = (s, x, y, z, n, M) => { for (let i = 0; i < n; i++){ const c = M[i % M.length], X = x + i*.13; s.push(rod([X, y - .18, z + 1.8], [X, y + .2, z + 1.8], 1.7, c), rod([X, y + .2, z + 1.8], [X, y + .215, z + 1.8], .7, 'cream', LT)); } };
  MODELS.tradebales = (v, sd) => { const s = [], q = v % 3, C = [['crimson', 'teal', 'saffron'], ['navy', 'saffron', 'green'], ['teal', 'cream', 'crimson']][q], W = [['glinen', 'gsack', 'gbrown'], ['gsack', 'glinen', 'gsack'], ['gbrown', 'gsack', 'glinen']][q]; for (const y of [.12, .78]) s.push(box(.04, y, 0, 1.96, y + .1, 1.4, 'gfr3'));
    if (q === 0){ bale(s, .36, .46, 1.4, 0, .31, .36, 9, W[0]); bale(s, 1, .46, 1.4, 0, .29, .36, 9, W[1]); bale(s, 1.62, .46, 1.4, 0, .3, .36, 9, W[2]); bale(s, .66, .42, 10.4, .05, .31, .33, 8.4, W[1]); bolts(s, 1.22, .42, 10.4, 4, C); }
    else if (q === 1){ bale(s, .36, .46, 1.4, 0, .31, .36, 9, W[0]); bale(s, 1, .46, 1.4, 0, .29, .36, 9, W[1]); bale(s, .68, .44, 10.4, -.06, .33, .32, 8.4, W[2]); crateAt(s, 1.6, .46, 1.4, 0, .31, .34, 10, {open: 'straw'}); bolts(s, 1.44, .44, 10.4, 3, C); }
    else { bale(s, 1.62, .46, 1.4, 0, .31, .36, 9, W[0]); bale(s, 1, .46, 1.4, 0, .28, .36, 9, W[1]); bale(s, 1.34, .44, 10.4, .05, .33, .33, 8.4, W[2]); stand(s, .36, .4, 1.4, .25, 14, 'goak', {bung: 1}); bolts(s, .2, .84, 0, 3, C); }
    return {w: 2, h: 1, solids: s}; };

  /* a cargo net made up on the quay: sacks, a cask and a crate in it, its four corners drawn up to the iron ring */
  MODELS.tx_cargonet = v => { const s = [], q = v % 2; if (q) for (const [x, y, z, L, m] of [[.44, .5, 0, 'y', 'gsack'], [.82, .5, 0, 'y', 'glinen'], [1.2, .5, 0, 'y', 'gsack'], [1.56, .5, 0, 'y', 'glinen'], [.72, .48, 6.8, 'x', 'glinen'], [1.26, .48, 6.8, 'x', 'gsack']]) sackAt(s, x, y, z, .2, {lie: L, m});
    else { crateAt(s, .6, .48, 0, .06, .27, .29, 11, {w: 0, br: 1}); cask(s, [1.02, .2, 4.9], [0, 1, 0], 4.7, 12, 'gred', {bung: 1}); sackAt(s, 1.45, .48, 0, .21, {lie: 'y', m: 'glinen'}); sackAt(s, 1.32, .48, 7, .19, {lie: 'x', m: 'gsack', a: .2}); }
    netOver(s, 1, .5, 0, .96, .5, 17.5, 8, {t0: 0, t1: .9, w: .8, m: 'qtar'}); ring(s, t => [1 + Math.cos(t*TAU)*.97, .5 + Math.sin(t*TAU)*.49, .6], 18, .6, 'qtar', LT);
    ring(s, t => [...at(1, .5, S0, Math.cos(t*TAU)*2), 18.6 + Math.sin(t*TAU)*2], 8, .6, 'qiron', LT); for (const [x, y] of [[.1, .86], [1.88, .84]]) s.push(rod([x, y, .5], [x + .1, y + .1, .5], .6, 'qtar', LT)); return {w: 2, h: 1, solids: s}; };

  /* a chain: links by turns flat and on edge along the points given */
  const chain = (s, pts, m = 'qiron') => { let d = 0; for (let i = 1; i < pts.length; i++){ const A = pts[i - 1], B = pts[i], L = Math.hypot((B[0] - A[0])*K, (B[1] - A[1])*K, B[2] - A[2]), n = Math.max(1, Math.round(L/2.3)); for (let j = 0; j < n; j++){ const p = t => A.map((c, e) => c + (B[e] - c)*t); s.push(rod(p((j + .1)/n), p((j + .9)/n), d++ & 1 ? .6 : 1.15, d & 1 ? m : 'qrust', NL)); } } };
  /* an anchor stood against its heaped chain: ring, timber stock, shank, two curved arms with spade flukes, one dug in */
  MODELS.tx_anchorchain = v => { const s = [], q = v % 2, lean = .5, cx = .78, P2 = (u, w) => [cx + u/K, .78 - Math.sin(lean)*w/K, .9 + Math.cos(lean)*w];
    s.push(rod(P2(0, 1), P2(0, 19.5), 1.35, 'qiron'), rod(P2(-6, 16), P2(6, 16), 1.7, 'goakx'), rod(P2(-3.2, 16), P2(-2.2, 16), 1.95, 'qiron', LT), rod(P2(2.2, 16), P2(3.2, 16), 1.95, 'qiron', LT));
    ring(s, t => { const a = t*TAU; return P2(Math.cos(a)*2.1, 21.4 + Math.sin(a)*2.1); }, 8, .65, 'qiron', LT);
    for (const d of [-1, 1]){ let L = P2(0, 1); for (let i = 1; i <= 4; i++){ const a = i*.33, N = P2(d*Math.sin(a)*9.6, 1 + (1 - Math.cos(a))*9.6); s.push(rod(L, N, 1.4 - i*.08, 'qiron', i > 1 ? NL : null)); L = N; } const [x, y, z] = P2(d*8.4, 7.2); s.push(obox([x, y, z], [Math.cos(.55), 0, d*Math.sin(.55)], [0, 1, 0], [-d*Math.sin(.55), 0, Math.cos(.55)], 1.9, .7, 2.5, 'qiron'), cone(...P2(d*9.9, 9.2).slice(0, 2), .07, 0, P2(0, 9)[2], P2(0, 13)[2], 'qiron', NL)); }
    const X = 1.5, Y = .48; for (let j = 0; j < 3; j++){ const r = .34 - j*.09, pts = []; for (let i = 0; i <= 12; i++){ const a = i/12*TAU + j; pts.push([X + Math.cos(a)*r, Y + Math.sin(a)*r*.85, 1 + j*1.7]); } chain(s, pts); } s.push(ell(X, Y, 0, .3, .26, 3.6, 'qrust', Object.assign({}, NL, UNDER)));
    chain(s, [P2(1.4, 20.4), [1.12, .5, 8], [1.24, .5, 4.6], [1.4, .56, 5]]); if (q){ chain(s, [[1.2, .8, .9], [.95, .94, .9], [.6, .97, .9]]); } else s.push(box(.3, .28, 0, .62, .5, 3, 'goak')); return {w: 2, h: 1, solids: s}; };

  /* crab pots: withy domes ribbed from a broad foot to the funnel in the crown, tarred rope round them, one with its catch */
  const crabpot = (s, x, y, z, r, h, o = {}) => { const m = o.dark ? 'qwith2' : 'qwith'; const H = [[0, 1], [.35, 1.02], [.62, .88], [.82, .62], [.93, .42]]; for (let i = 1; i < H.length; i++) s.push(cone(x, y, r*H[i - 1][1], r*H[i][1], z + h*H[i - 1][0], z + h*H[i][0], 'qin', NL));
    for (let i = 0; i < 12; i++){ const a = i/12*TAU; for (let j = 1; j < H.length; j++) s.push(rod([...at(x, y, a, r*K*H[j - 1][1]), z + h*H[j - 1][0]], [...at(x, y, a, r*K*H[j][1]), z + h*H[j][0]], .5, o.dark ? 'gwick2' : 'qrim', LT)); } for (const [t, k] of [[.02, 1.02], [.34, 1.05], [.63, .91]]) s.push(cyl(x, y, r*k, z + h*t, z + h*t + 1, m, t ? LT : NL));
    s.push(cyl(x, y, r*.5, z + h*.9, z + h*1.08, 'qrim', Object.assign({}, NL, {cut: [cyl(x, y, r*.3, z + h*.8, z + 60, 'qin')]})), cyl(x, y, r*.31, z + h*.85, z + h*.93, 'qin', LT)); };
  const crab = (s, x, y, z) => { s.push(ell(x, y, z + 1.2, .13, .12, 1.3, 'qcrab')); for (const d of [-1, 1]){ for (const [f, l] of [[-.35, 3.4], [0, 3.7], [.35, 3.3]]){ const a = S0 + (d < 0 ? Math.PI : 0) + f*d; s.push(rod([...at(x, y, a, 2), z + 1.2], [...at(x, y, a, l + .6), z + .2], .36, 'qcrab', LT)); } const A = at(x, y, Math.PI/4 - d*.95, 3.1); s.push(rod([...at(x, y, Math.PI/4 - d*.8, 2), z + 1.2], [...A, z + 1.1], .5, 'qcrab', LT), sph(...A, z + 1.3, .95, 'qcrab', NL), sph(...at(x, y, Math.PI/4 - d*.25, 2.3), z + 1.9, .35, 'qin', LT)); } };
  MODELS.tx_crabpots = v => { const s = [], q = v % 3, fl = (x, y, m) => s.push(cone(x, y, .05, .11, 0, 1.6, m), cone(x, y, .11, .03, 1.6, 4, m, NL), cyl(x, y, .112, 1.2, 2, 'cream', LT));
    if (q === 0){ crabpot(s, .3, .32, 0, .27, 9.4); crabpot(s, .74, .3, 0, .23, 8, {dark: 1}); crab(s, .66, .74, 0); coil(s, .2, .8, 0, .14, 2); fl(.92, .6, 'red'); }
    else if (q === 1){ crabpot(s, .28, .3, 0, .25, 9, {dark: 1}); crabpot(s, .74, .68, 0, .25, 8.8); crab(s, .28, .78, 0); fl(.74, .2, 'saffron'); fl(.9, .3, 'red'); }
    else { crabpot(s, .5, .3, 0, .28, 9.8); crabpot(s, .24, .74, 0, .22, 7.6, {dark: 1}); crab(s, .72, .76, 0); coil(s, .88, .44, 0, .12, 2); } return {w: 1, h: 1, solids: s}; };

  /* a heap of net flaked down, its mesh showing, the headrope's corks strung along its folds and the skirt trailing off it */
  MODELS.tx_netheap = (v, sd) => { const s = [], q = v % 3, m = q === 1 ? 'qcord2' : 'qcord', F = [[[.36, .34, .24, .22, 6.4], [.58, .42, .2, .19, 4.6], [.3, .56, .15, .15, 2.6]], [[.6, .34, .25, .2, 6.2], [.38, .44, .19, .19, 4.6], [.66, .56, .15, .14, 2.4]], [[.48, .34, .28, .2, 6.6], [.3, .52, .15, .16, 3.4], [.7, .5, .15, .16, 3.2]]][q];
    for (const [x, y, rx, ry, z] of F) s.push(ell(x, y, -.6, rx*.8, ry*.8, z + .6, q === 1 ? 'qheap2' : 'qheap', UNDER));
    const Z = (x, y) => Math.max(.4, ...F.map(([a, b, rx, ry, z]) => { const d = 1 - ((x - a)/rx/.84)**2 - ((y - b)/ry/.84)**2; return d > 0 ? z*Math.sqrt(d) + .2 : 0; })), edge = (x, y) => { const a = Math.atan2(y - .5, x - .5); return Math.hypot(x - .5, y - .5) < .5 + .06*Math.sin(a*3 + q*2 + 1) + .04*Math.sin(a*7 + q); };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 20; j++) for (const d of [0, 1]){ const a = .05 + i*.225, b = .01 + j*.049, A = d ? [a, b] : [b, a], B = d ? [a, b + .049] : [b + .049, a]; if (edge(...A) && edge(...B)) s.push(rod([...A, Z(...A)], [...B, Z(...B)], .62, m, LT)); }      /* (the mesh itself, over the heap and out over the ground) */
    const n = 26, P0 = t => { const a = .2 + q*.5 + t*3.3, r = .47 + .06*Math.sin(a*3 + q*2 + 1), x = .5 + Math.cos(a)*r, y = .5 + Math.sin(a)*r; return [x, y, Z(x, y) + .3]; }; ring(s, P0, n, .55, 'qcord', LT); for (let i = 0; i < 7; i++){ const [x, y, z] = P0((i + .5)/7); s.push(ell(x, y, z + .6, .07, .06, 1.3, 'qcork', NL)); } return {w: 1, h: 1, solids: s}; };

  /* a bell buoy hauled out to be painted: a fat float on chocks, its broad band and the weed at its waterline, a cage of four
     legs with the brass bell hung in it, a mark on top */
  MODELS.tx_bellbuoy = (v, sd) => { const s = [], c = .5, q = v % 3, m = ['red', 'green', 'blue'][q]; for (const y of [.2, .7]) s.push(box(.08, y, 0, .92, y + .1, 2.2, 'goak'));
    s.push(cone(c, c, .2, .43, 1.4, 4.6, m), cyl(c, c, .43, 4.6, 9.6, m, NL), cyl(c, c, .437, 5.8, 8.2, 'qwax', LT), cone(c, c, .43, .36, 9.6, 10.6, m, NL)); for (let k = 0; k < 9; k++){ const a = k/9*TAU + hh(sd, k, 1), [x, y] = at(c, c, a, 7.4); s.push(rod([x, y, 4.4], [x - Math.cos(a)*.05, y - Math.sin(a)*.05, 2 + hh(sd, k, 2)*1.4], .5, k % 3 ? 'tx_weed' : 'qwax', LT)); }
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2; s.push(rod([...at(c, c, a, 7), 10.4], [...at(c, c, a, 3), 23.4], .55, 'qiron', NL)); } ring(s, t => [...at(c, c, t*TAU, 4.6), 16.4], 10, .32, 'qiron', LT); s.push(cyl(c, c, .15, 23, 24, 'qiron', NL));
    s.push(cyl(c, c, .125, 13.4, 14.4, 'qbrass', NL), cone(c, c, .11, .085, 14.4, 18, 'qbrass', NL), ell(c, c, 18, .085, .085, 1.8, 'qbrass', NL), sph(c, c, 13, .8, 'qin', LT), rod([c, c, 19.6], [c, c, 23], .35, 'qiron', LT));
    if (q === 1) s.push(cone(c, c, .13, .01, 24, 27.2, 'green')); else s.push(sph(c, c, 25.6, 1.7, q ? 'qwax' : 'red')); chain(s, [[.82, .8, 1], [.96, .9, .8], [.7, .98, .8]]); return {w: 1, h: 1, solids: s}; };

  /* the market's standard measures: a stone table with three brass-lined bowls let into it, great to small, grain struck level
     in one and heaped in another, a spout under each, the strike and a scoop laid by, the iron yard along its edge */
  MODELS.tx_measures = () => { const s = [], B = [[.27, .5, .2], [.62, .48, .135], [.86, .52, .085]], top = 11.6; for (const x of [.08, .74]) s.push(box(x, .22, 0, x + .18, .78, 8, 'stone')); s.push(box(.12, .3, 0, .88, .36, 8, 'stone'));
    s.push(box(-.02, .12, 8, 1.02, .88, top, 'pale', {cut: B.map(([x, y, r]) => cyl(x, y, r, 8.6, 30, 'qin'))})); for (const [x, y, r] of B) s.push(cyl(x, y, r + .035, top, top + .7, 'qbrass', Object.assign({}, NL, {cut: [cyl(x, y, r, 0, 40, 'qin')]})));
    s.push(cyl(.27, .5, .2, 8.6, top - 1.2, 'qgrain', LT), ell(.24, .48, top - 1.4, .12, .12, 2, 'qgrain', LT), cyl(.62, .48, .135, 8.6, 9.2, 'qin', LT), cyl(.86, .52, .085, 8.6, 9.2, 'qin', LT)); for (const [x] of B) s.push(rod([x, .88, 9], [x, .95, 7.8], .7, 'qbrass', NL));
    s.push(rod([.02, .9, 10.6], [.98, .9, 10.6], .45, 'qiron', LT)); for (let i = 0; i < 4; i++) s.push(box(.02 + i*.32, .9, 10, .04 + i*.32, .93, 11.4, 'qiron', LT)); s.push(rod([.46, .78, top + .6], [.96, .74, top + .6], .55, 'gfr', NL));
    return {w: 1, h: 1, solids: s}; };

  /* a chandler's dipping frame: a long rail of white dips hung by their wicks to set, the tallow kettle on its fire before it
     with a stick of them going in, and the made candles boxed */
  MODELS.tx_candledip = () => { const s = [], dip = (x, y, z, l, r) => s.push(rod([x, y, z], [x, y, z - 2.4], .3, 'rope', LT), cone(x, y, r, r*.55, z - 2.4 - l, z - 2.4, 'qwax', NL)); for (const x of [.08, 1.9]){ s.push(box(x - .045, .16, 0, x + .045, .25, 23.6, 'oak'), box(x - .06, .02, 0, x + .06, .46, 1.4, 'oak')); }
    s.push(rod([.04, .2, 23], [1.94, .2, 23], .85, 'oak'), rod([.08, .2, 9], [1.9, .2, 9], .55, 'oak', NL)); for (let i = 0; i < 11; i++) dip(.2 + i*.158, .24, 22.8, 9.4 + (i % 3)*.5, .05);
    for (const a of [.5, 2.6, 4.7]) s.push(rod([...at(.58, .66, a, 4.6), 0], [...at(.58, .66, a, 4), 4.6], .6, 'qiron', NL)); s.push(ell(.58, .66, .4, .17, .15, 1, 'ember', LT), sph(.58, .66, 1.8, 1.5, 'fire', {glow: true, noLine: true, noShadow: true}), ell(.58, .66, 6.6, .26, .26, 4, 'qiron', {cut: [cyl(.58, .66, .225, 7.6, 30, 'qiron')]}), cyl(.58, .66, .28, 7.4, 8.4, 'qiron', Object.assign({}, NL, {cut: [cyl(.58, .66, .22, 0, 30, 'qiron')]})), cyl(.58, .66, .225, 7, 7.7, 'qwax', LT));
    s.push(rod([.4, .7, 15], [.84, .62, 15], .5, 'gfr', NL)); for (let i = 0; i < 3; i++) dip(.48 + i*.11, .686 - i*.02, 15, 5.6, .045);
    crateAt(s, 1.46, .7, 0, 0, .28, .2, 5, {open: 'straw'}); for (let i = 0; i < 5; i++) s.push(rod([1.26 + i*.1, .56, 5.4 + (i & 1)*.5], [1.26 + i*.1, .86, 5.4 + (i & 1)*.5], 1, 'qwax', NL)); return {w: 2, h: 1, solids: s}; }; }
