// R10b, buildings redesigned (a design for the user's sign-off, nothing built): mockups of medieval outsides on the props'
// ray-caster (src/view/propart.js), loaded only by tools/bldmock.cjs into a page. Every mockup is laid on the real
// building's own footprint (w by d cells), broken into ranges of their own heights and roofs, never one box under one
// roof. Each kind has two options; each country its own palette. x, y in cells (the front to +y, the right side to +x:
// the two faces the camera sees), z in pixels (a storey about 28).
export const COUNTRIES = {
  heart: {name: 'the Heartland', wall: 'plaster', frame: 'oak', base: 'stone', roof: 'tile', trim: 'trimstone', chim: 'brick', sign: 'cred', snow: false, jetty: true},
  coast: {name: 'the Coast', wall: 'lime', frame: 'dark', base: 'pale', roof: 'slate', trim: 'pale', chim: 'pale', sign: 'cblue', snow: false, jetty: false},
  north: {name: 'the North', wall: 'wood', frame: 'dark', base: 'rstone2', roof: 'bark', trim: 'rstone3', chim: 'rstone2', sign: 'crimson', snow: true, jetty: true},
  fen: {name: 'the Fens', wall: 'plaster', frame: 'wood', base: 'stone', roof: 'thatch', trim: 'stone', chim: 'brick', sign: 'cgreen', snow: false, jetty: false}};
export const KINDS = ['house', 'inn', 'shop', 'temple', 'guildhall', 'greathall'];
const SZ = 28;      // a storey
export function mockModels(MODELS, P){ const {box, cyl, cone, rod, polyOf, K} = P;
  const n3 = v => { const l = Math.hypot(...v); return v.map(a => a/l); };
  const gable = (x0, y0, x1, y1, z0, z1, ax, m) => { const pl = [[0, 0, -1, -z0]];
    if (ax === 'x'){ const ym = (y0 + y1)/2*K, hw = (y1 - y0)/2*K, rs = z1 - z0, a = n3([0, rs, hw]), b = n3([0, -rs, hw]); pl.push([1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [a[0], a[1], a[2], a[1]*ym + a[2]*z1], [b[0], b[1], b[2], b[1]*ym + b[2]*z1]); }
    else { const xm = (x0 + x1)/2*K, hw = (x1 - x0)/2*K, rs = z1 - z0, a = n3([rs, 0, hw]), b = n3([-rs, 0, hw]); pl.push([0, 1, 0, y1*K], [0, -1, 0, -y0*K], [a[0], a[1], a[2], a[0]*xm + a[2]*z1], [b[0], b[1], b[2], b[0]*xm + b[2]*z1]); }
    return polyOf(pl, [x0, y0, z0, x1, y1, z1], m); };
  /* a lean-to: high along its inner side (toward -dir), low on the outer (+x side when dir 'x', +y when 'y') */
  const pent = (x0, y0, x1, y1, zHi, zLo, dir, m) => { const pl = [[0, 0, -1, -(zLo - 3)], [1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K]];
    if (dir === 'y'){ const n = n3([0, zHi - zLo, (y1 - y0)*K]); pl.push([n[0], n[1], n[2], n[1]*y0*K + n[2]*zHi]); } else { const n = n3([zHi - zLo, 0, (x1 - x0)*K]); pl.push([n[0], n[1], n[2], n[0]*x0*K + n[2]*zHi]); }
    return polyOf(pl, [x0, y0, zLo - 3, x1, y1, zHi], m); };
  const pitch = span => Math.round(span*K*.8);      // steep: about 58 degrees
  const hh = (a, b) => { let h = Math.imul(a + 7, 2654435761) ^ Math.imul(b + 3, 40503); h ^= h >>> 15; return ((h >>> 0) % 1000)/1000; };
  /* windows on the seen faces of a block: leaded panes with a sill and a lintel */
  const windows = (s, x0, y0, x1, y1, z, C, o = {}) => { const h = o.h || 9, gl = o.lit ? 'lampglass' : 'dark', st = o.step || .9;
    if (!o.noFront) for (let x = x0 + .4; x < x1 - .35; x += st) s.push(box(x, y1 - .01, z, x + .26, y1 + .02, z + h, gl, {noLine: true}), box(x - .04, y1, z - 1, x + .3, y1 + .07, z, C.trim), box(x - .04, y1, z + h, x + .3, y1 + .06, z + h + 1.3, C.trim));
    if (!o.noSide) for (let y = y0 + .4; y < y1 - .35; y += st) s.push(box(x1 - .01, y, z, x1 + .02, y + .26, z + h, gl, {noLine: true}), box(x1, y - .04, z - 1, x1 + .07, y + .3, z, C.trim)); };
  /* a timber frame on the seen faces: posts, rails, a brace at each corner */
  const frame = (s, x0, y0, x1, y1, z0, z1, C) => { const t = .05, nx = Math.max(2, Math.round((x1 - x0)/.6)), ny = Math.max(2, Math.round((y1 - y0)/.6));
    for (let i = 0; i <= nx; i++){ const x = x0 + (x1 - x0)*i/nx; s.push(box(x - t, y1, z0, x + t, y1 + .04, z1, C.frame)); }
    for (let i = 0; i <= ny; i++){ const y = y0 + (y1 - y0)*i/ny; s.push(box(x1, y - t, z0, x1 + .04, y + t, z1, C.frame)); }
    for (const z of [z0, (z0 + z1)/2, z1 - 1.5]) s.push(box(x0, y1, z, x1, y1 + .045, z + 1.5, C.frame), box(x1, y0, z, x1 + .045, y1, z + 1.5, C.frame));
    s.push(rod([x0 + .06, y1 + .03, z0 + 1], [x0 + .55, y1 + .03, (z0 + z1)/2], .7, C.frame), rod([x1 - .06, y1 + .03, z0 + 1], [x1 - .55, y1 + .03, (z0 + z1)/2], .7, C.frame)); };
  const chimney = (s, x, y, z0, z1, C) => s.push(box(x, y, z0, x + .36, y + .36, z1, C.chim), box(x - .05, y - .05, z1, x + .41, y + .41, z1 + 2, C.trim), box(x + .1, y + .1, z1 + 2, x + .26, y + .26, z1 + 6, C.chim));
  const dormer = (s, x, y, z, C) => s.push(box(x, y, z, x + .46, y + .36, z + 10, C.wall), box(x + .1, y + .35, z + 2, x + .36, y + .37, z + 8, 'dark', {noLine: true}), gable(x - .06, y - .06, x + .52, y + .42, z + 10, z + 17, 'y', C.roof));
  const sign = (s, x, y, z, C) => s.push(rod([x, y, z], [x, y + .55, z], .8, 'iron'), box(x - .025, y + .24, z - 10, x + .025, y + .54, z - 1, C.sign), box(x - .035, y + .22, z - 10.5, x + .035, y + .56, z - 9.5, C.frame));
  const door = (s, x, y1, C, w = .45, h = 22) => s.push(box(x, y1 - .02, 0, x + w, y1 + .03, h, 'dark', {noLine: true}), box(x - .06, y1, h, x + w + .06, y1 + .07, h + 2.4, C.trim));
  const snowOn = (s, x0, y0, x1, y1, z0, z1, ax, C) => { if (C.snow) s.push(gable(x0, y0, x1, y1, z1 - (z1 - z0)*.35, z1 + 1.6, ax, 'snow')); };
  const tower = (s, x, y, r, z1, zr, C, spire = true) => { s.push(cyl(x, y, r, 0, z1, C.base), cyl(x, y, r + .05, z1 - 2.5, z1, C.trim)); if (spire){ s.push(cone(x, y, r + .12, .02, z1, zr, C.roof)); if (C.snow) s.push(cone(x, y, r*.55, .02, zr - (zr - z1)*.42, zr + 1, 'snow')); }
    else for (let a = 0; a < 8; a++) s.push(box(x + Math.cos(a*.785)*r*.85 - .08, y + Math.sin(a*.785)*r*.85 - .08, z1, x + Math.cos(a*.785)*r*.85 + .08, y + Math.sin(a*.785)*r*.85 + .08, z1 + 6, C.base)); };
  const arcade = (s, x0, x1, y1, h, C) => { for (let x = x0 + .3; x < x1 - .25; x += .8){ s.push(box(x, y1 - .02, 0, x + .48, y1 + .02, h - 5, 'dark', {noLine: true}), cyl(x + .24, y1 - .02, .23, h - 8, h - 4, 'dark', {noLine: true})); } for (let x = x0; x <= x1 + 1e-6; x += .8) s.push(box(x - .07, y1, 0, x + .07, y1 + .08, h, C.trim)); };
  /* a range: a block of n storeys on the footprint, a stone ground floor, timber or stone above (jettied where the country
     builds so), windows, a steep roof along ax; returns the roof's ridge height */
  const range = (s, x0, y0, x1, y1, n, ax, C, o = {}) => { const zg = SZ, top = n*SZ, out = C.jetty && n > 1 && !o.flat ? .16 : 0;
    s.push(box(x0, y0, 0, x1, y1, zg, C.base)); if (!o.noWin) windows(s, x0, y0, x1, y1, 9, C, {lit: o.lit, noFront: o.arch});
    if (n > 1){ s.push(box(x0, y0, zg, x1 + out, y1 + out, top, C.wall)); if (C.frame && C.wall !== C.base) frame(s, x0, y0, x1 + out, y1 + out, zg, top, C);
      if (out) for (let x = x0 + .12; x < x1; x += .32) s.push(box(x, y1, zg - 2.5, x + .09, y1 + out, zg, C.frame));
      for (let k = 1; k < n; k++) windows(s, x0, y0, x1 + out, y1 + out, k*SZ + 8, C, {lit: o.lit, step: .75}); }
    const span = ax === 'x' ? (y1 - y0 + out)/2 : (x1 - x0 + out)/2, R = top + pitch(span); s.push(gable(x0 - .1, y0 - .1, x1 + out + .1, y1 + out + .1, top, R, ax, C.roof)); snowOn(s, x0 - .1, y0 - .1, x1 + out + .1, y1 + out + .1, top, R, ax, C);
    return {R, top, out}; };
  /* bays along the street: the frontage split into houses of their own widths, storeys and gables to the street */
  const bays = (s, x0, x1, y0, y1, C, o) => { let x = x0, i = 0; const W = [2.6, 2.1, 3, 2.3, 2.8];
    while (x < x1 - .5){ let w = W[(i + (o.seed || 0)) % W.length]; if (x1 - x < w + 1.4) w = x1 - x; const n = (o.min || 2) + Math.floor(hh(i, o.seed || 0)*((o.max || 3) - (o.min || 2) + 1)); const r = range(s, x, y0, x + w, y1, n, 'y', C, {lit: o.lit});
      if (i % 2 === 0) chimney(s, x + .3, y0 + .4, r.top - 4, r.R - 6, C); x += w; i++; } };
  const M = {};
  // a town house: A bays of their own heights with gables to the street; B one range along the street, a cross gable and dormers
  M.house = (C, o, w, d) => { const s = [];
    if (o === 'A') bays(s, 0, w, 0, d, C, {min: 2, max: 3, seed: 1});
    else { const r = range(s, 0, 0, w, d, 2, 'x', C); door(s, .5, d, C); const cg = Math.min(2.4, w*.4), cx = w*.55; const q = range(s, cx, d*.45, cx + cg, d, 3, 'y', C); for (let x = .5; x < cx - .6; x += 1.3) dormer(s, x, d - .45, r.top + 6, C); chimney(s, w - .7, .4, r.top - 4, r.R + 6, C); }
    door(s, .4, d, C); return {w: Math.ceil(w + .5), h: Math.ceil(d + .5), solids: s}; };
  // an inn: A a coaching inn round a yard, the front range over a carriage arch, wings and a galleried back; B a street of gabled bays with the long hall behind and a stair tower
  M.inn = (C, o, w, d) => { const s = [], fd = Math.min(4, d*.3);
    if (o === 'A'){ const b = range(s, 0, 0, w, Math.min(4, d*.28), 3, 'x', C, {lit: true}); range(s, 0, 0, 3.4, d, 2, 'y', C, {lit: true}); range(s, w - 3.4, 0, w, d, 2, 'y', C, {lit: true});
      const f = range(s, 3.4, d - fd, w - 3.4, d, 3, 'x', C, {lit: true, arch: true}); const ax = w/2 - .9; s.push(box(ax, d - .02, 0, ax + 1.8, d + .03, 30, 'dark', {noLine: true}), box(ax - .12, d, 30, ax + 1.92, d + .1, 34, C.trim));
      arcade(s, 3.6, ax - .2, d, SZ, C); for (let x = 3.8; x < w - 3.8; x += 2.4) dormer(s, x, d - .5, f.top + 6, C); sign(s, ax - .3, d + .2, 52, C); chimney(s, 1.4, 1.2, b.top, b.R + 8, C); chimney(s, w - 1.8, 1.2, b.top, b.R + 8, C); }
    else { range(s, 0, 0, w, d - fd - .5, 2, 'x', C, {lit: true}); bays(s, 0, w - 2.4, d - fd, d, C, {min: 3, max: 4, seed: 2, lit: true}); tower(s, w - 1.2, d - fd + 1.2, 1.1, 118, 168, C); door(s, 1, d, C, .5); sign(s, 2.4, d + .2, 54, C); }
    return {w: Math.ceil(w + 1), h: Math.ceil(d + 1), solids: s}; };
  // a shop: A a stone arcade on the street (the goods in its arches), a jettied storey over it and a bay window, the house behind; B a gable to the street with its shutters let down as a counter and a hanging sign, a yard wall
  M.shop = (C, o, w, d) => { const s = [], fd = Math.min(4, d*.45);
    if (o === 'A'){ range(s, 0, 0, w, d - fd, 3, 'x', C); const f = range(s, 0, d - fd, w, d, 2, 'x', C, {arch: true}); arcade(s, 0, w, d, SZ, C); for (let x = .45; x < w - .4; x += .8) s.push(box(x, d - .06, 4, x + .36, d + .16, 9, C.sign));
      const bx = w*.5 - .5; s.push(box(bx, d + .16, SZ + 6, bx + 1, d + .55, SZ + 22, C.wall), box(bx + .06, d + .54, SZ + 8, bx + .94, d + .56, SZ + 20, 'lampglass', {noLine: true}), gable(bx - .05, d + .1, bx + 1.05, d + .6, SZ + 22, SZ + 30, 'y', C.roof)); }
    else { const gw = Math.min(w*.62, 4.2); range(s, 0, 0, gw, d, 3, 'y', C); s.push(box(gw, d - fd, 0, w, d - .1, 14, C.base)); range(s, gw, 0, w, d - fd, 2, 'x', C); s.push(box(.3, d, 6, gw - .3, d + .5, 9, C.frame), box(.3, d - .01, 9, gw - .3, d + .02, 22, 'dark', {noLine: true}), box(.3, d, 22, gw - .3, d + .3, 25, C.frame)); for (let x = .45; x < gw - .4; x += .4) s.push(box(x, d + .06, 9, x + .22, d + .4, 12, C.sign)); sign(s, gw - .15, d + .1, 50, C); }
    door(s, w - 1.2, d, C); return {w: Math.ceil(w + 1), h: Math.ceil(d + 1), solids: s}; };
  // a temple: a nave down its length with lower aisles, buttresses and tall windows; A a tower with a spire at its west front; B a round apse to the street and a squat crossing tower
  M.temple = (C, o, w, d) => { const s = [], nw = Math.min(5.4, w*.48), nx = (w - nw)/2, top = 70, R = top + pitch(nw/2);
    s.push(box(nx, 0, 0, nx + nw, d, top, C.base), gable(nx - .08, -.08, nx + nw + .08, d + .08, top, R, 'y', C.roof)); snowOn(s, nx - .08, -.08, nx + nw + .08, d + .08, top, R, 'y', C);
    for (const [a0, a1] of [[0, nx], [nx + nw, w]]){ s.push(box(a0, 0, 0, a1, d, 40, C.base), pent(a0, 0, a1, d, 52, 38, 'x', C.roof)); }
    for (let y = .8; y < d - .5; y += 1.6){ s.push(box(w, y, 0, w + .3, y + .26, 34, C.base), box(nx + nw - .01, y + .5, 46, nx + nw + .02, y + .8, 66, 'lampglass', {noLine: true}), box(w - .01, y + .5, 12, w + .02, y + .8, 32, 'lampglass', {noLine: true})); }
    if (o === 'A'){ const tx = nx + nw/2; s.push(box(tx - 1.3, d - .4, 0, tx + 1.3, d + 2.2, 130, C.base)); for (const z of [80, 106]) s.push(box(tx - .3, d + 2.18, z, tx + .3, d + 2.22, z + 16, 'dark', {noLine: true}));
      s.push(polyOf([[0, 0, -1, -130]].concat([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const c = [tx, d + .9], hw = 1.35*K, n = n3([a*70, b*70, hw]); return [n[0], n[1], n[2], n[0]*c[0]*K + n[1]*c[1]*K + n[2]*200]; })), [tx - 1.35, d - .45, 130, tx + 1.35, d + 2.25, 200], C.roof)); door(s, tx - .4, d + 2.2, C, .8, 34); }
    else { const ax = nx + nw/2; s.push(cyl(ax, d, nw/2, 0, 62, C.base), cone(ax, d, nw/2 + .12, .1, 62, 92, C.roof)); s.push(box(ax - 1.4, d*.4, top - 4, ax + 1.4, d*.4 + 2.8, top + 34, C.base)); tower(s, ax, d*.4 + 1.4, .01, top + 34, top + 34, C, false); door(s, w - .1, d*.6, C, .5, 30); }
    return {w: Math.ceil(w + 1), h: Math.ceil(d + 3), solids: s}; };
  // a guildhall: A the great hall raised on an open arcade (the market under it), a clock gable to the street; B a stone hall with a stepped gable to the street and a corner turret
  M.guildhall = (C, o, w, d) => { const s = [];
    if (o === 'A'){ for (let x = 0; x <= w + 1e-6; x += w/Math.round(w/1.6)) for (const y of [0, d]) s.push(box(x - .16, y - .16, 0, x + .16, y + .16, SZ, C.base)); s.push(box(0, 0, SZ, w, d, 76, C.wall)); if (C.frame && C.wall !== C.base) frame(s, 0, 0, w, d, SZ, 76, C);
      windows(s, 0, 0, w, d, SZ + 14, C, {h: 16, step: .8}); const R = 76 + pitch(d/2); s.push(gable(-.1, -.1, w + .1, d + .1, 76, R, 'x', C.roof)); snowOn(s, -.1, -.1, w + .1, d + .1, 76, R, 'x', C);
      const cx = w/2 - .7; s.push(box(cx, d - .4, 76, cx + 1.4, d + .1, 104, C.wall), gable(cx - .06, d - .46, cx + 1.46, d + .16, 104, 120, 'y', C.roof), cyl(cx + .7, d + .1, .34, 86, 96, 'cream')); for (let x = 1; x < w - 1; x += 2.6) chimney(s, x, .6, 70, R + 4, C); }
    else { s.push(box(0, 0, 0, w, d, 84, C.base)); windows(s, 0, 0, w, d, 12, C, {h: 16}); windows(s, 0, 0, w, d, 50, C, {h: 18}); const R = 84 + pitch(w/2); s.push(gable(-.04, -.04, w + .04, d + .04, 84, R, 'y', C.roof));
      for (let k = 0; k < 6; k++) s.push(box(k*w/12 - .04, d - .06, 84 + k*(R - 84)/6, w - k*w/12 + .04, d + .12, 84 + (k + .7)*(R - 84)/6, C.base)); snowOn(s, -.04, -.04, w + .04, d + .04, 84, R, 'y', C); tower(s, w + .1, d + .1, .7, 110, 160, C); door(s, w/2 - .4, d, C, .8, 32); }
    return {w: Math.ceil(w + 1), h: Math.ceil(d + 1), solids: s}; };
  // the Guild Quarter's great hall: a long buttressed hall with a lantern louvre; A a gatehouse tower at its end; B a porch range to the front and two flanking towers
  M.greathall = (C, o, w, d) => { const s = [], hd = Math.min(7, d*.45), top = 84, R = top + pitch(hd/2), ww = Math.min(4, w*.22);
    /* the hall itself across the back, buttressed with tall windows and a louvre; ranges of lodgings either side round a court */
    s.push(box(0, 0, 0, w, hd, top, C.base), gable(-.1, -.1, w + .1, hd + .1, top, R, 'x', C.roof)); snowOn(s, -.1, -.1, w + .1, hd + .1, top, R, 'x', C);
    for (let x = ww + .6; x < w - ww - .4; x += 1.6){ s.push(box(x, hd, 0, x + .3, hd + .5, 64, C.base)); s.push(box(x + .6, hd - .01, 20, x + 1.05, hd + .02, 72, 'lampglass', {noLine: true})); }
    const lx = w/2 - .5; s.push(box(lx, hd/2 - .5, R - 12, lx + 1, hd/2 + .5, R + 12, C.wall), gable(lx - .1, hd/2 - .6, lx + 1.1, hd/2 + .6, R + 12, R + 26, 'x', C.roof));
    range(s, 0, hd, ww, d, 2, 'y', C, {lit: true}); range(s, w - ww, hd, w, d, 3, 'y', C, {lit: true}); chimney(s, w - ww + .5, hd + 1, 60, 110, C);
    if (o === 'A'){ s.push(box(ww, d - .4, 0, w - ww, d, 24, C.base)); for (let x = ww; x < w - ww; x += .42) s.push(box(x, d - .4, 24, x + .26, d, 30, C.base));
      const gx = w/2 - 1.6; s.push(box(gx, d - 1.6, 0, gx + 3.2, d + .4, 130, C.base)); for (let x = gx; x < gx + 3.2; x += .42) s.push(box(x, d + .32, 130, x + .26, d + .46, 140, C.base)); s.push(box(gx + .9, d + .38, 0, gx + 2.3, d + .42, 46, 'dark', {noLine: true})); windows(s, gx, d - 1.6, gx + 3.2, d + .4, 70, C, {h: 12, step: 1.2}); }
    else { const px = w/2 - 1.6; s.push(box(px, hd, 0, px + 3.2, hd + 2.4, 70, C.base), gable(px - .1, hd, px + 3.3, hd + 2.5, 70, 70 + pitch(1.65), 'y', C.roof)); door(s, px + 1.1, hd + 2.4, C, 1, 42); tower(s, ww + .2, hd + .3, 1, 124, 190, C); tower(s, w - ww - .2, hd + .3, 1, 124, 190, C);
      for (let x = ww + .8; x < w - ww - .8; x += 2.2) if (Math.abs(x + .6 - w/2) > 2.4) s.push(cyl(x + .6, d - 1.2, .7, 0, 8, 'turf')); }
    return {w: Math.ceil(w + 1), h: Math.ceil(d + 2), solids: s}; };
  // Reedmarsh's home, 4 by 4: A each its own ridge height, turn and eyebrow over the door; B with its timber frame, a porch and a lean-to
  M.fenhome = (C, o, w, d, v) => { const s = [], h = 22 + (v % 3)*5, ax = v % 2 ? 'x' : 'y', ww = w - .3 - (v % 2)*.4, dd = d - .3;
    s.push(box(0, 0, 0, ww, dd, h, C.wall)); if (o === 'B') frame(s, 0, 0, ww, dd, 0, h, C); door(s, .4, dd, C, .4, 18); windows(s, 0, 0, ww, dd, 8, C, {h: 7, step: 1.2});
    const R = h + pitch((ax === 'x' ? dd : ww)/2 + .2) + (v % 2)*6; s.push(gable(-.2, -.2, ww + .2, dd + .2, h - 5, R, ax, C.roof)); s.push(gable(.2, dd - .2, 1.2, dd + .3, h - 2, h + 7, 'y', C.roof));
    if (o === 'B'){ s.push(box(ww, .4, 0, ww + .9, dd - .4, 16, C.frame), pent(ww, .3, ww + 1, dd - .3, 20, 13, 'x', C.roof)); } chimney(s, ax === 'x' ? ww - .7 : .4, .3, h, R - 5, C);
    return {w: Math.ceil(w + 1), h: Math.ceil(d + 1), solids: s}; };
  const reg = (id, f) => { if (!MODELS[id]) MODELS[id] = f; return id; };
  /* the model of a kind, country and option on a footprint (registered on first ask) */
  return (kind, land, o, w, d, v = 0) => reg(`mk_${kind}_${land}_${o}_${w}x${d}_${v}`, () => M[kind](COUNTRIES[land], o, w, d, v)); }
