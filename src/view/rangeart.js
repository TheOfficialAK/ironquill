// R10b, buildings redesigned (signed off 1 Dec, docs/designs/buildings-redesign.html: "as recommended"): a town building's
// outside as ranges and bays on its own footprint, each with its own storeys and steep roof, built of the props' solids and
// painted by their ray-caster (view/propart.js paintModel, through view/buildart.js paintRanged), so where roofs meet they
// meet as solids do: valleys, no holes. The design's mockups (tools/designs/bldmock.mjs reads this file) are these models.
// x, y in cells from the footprint's north-west corner (the front, side A, to +y; side B to +x: the two faces the camera
// sees), z in pixels (a storey SZ). Everything stays inside the footprint; doors where the sim has them (X.doors).
import { homeForm, homeModels } from './homeart.js';      // world growth 4: homes by country and by means
export const COUNTRIES = {
  heart: {name: 'the Heartland', wall: 'plaster', frame: 'oak', base: 'stone', roof: 'tile', trim: 'trimstone', chim: 'brick', sign: 'cred', snow: false, jetty: true},
  coast: {name: 'the Coast', wall: 'lime', frame: 'dark', base: 'pale', roof: 'slate', trim: 'pale', chim: 'pale', sign: 'cblue', snow: false, jetty: false},
  north: {name: 'the North', gend: 'logs', wall: 'logs', frame: 'dark', base: 'rstone2', roof: 'shingle', trim: 'rstone3', chim: 'rstone2', sign: 'crimson', snow: true, jetty: false, logs: true, dragon: true},
  fen: {name: 'the Fens', wall: 'plaster', frame: 'wood', base: 'stone', roof: 'thatch', trim: 'stone', chim: 'brick', sign: 'cgreen', snow: false, jetty: false},
  quarter: {name: 'the Guild Quarter', wall: 'quarterstone', frame: 'dark', base: 'quarterstone', roof: 'darktile', trim: 'pale', chim: 'quarterstone', sign: 'crimson', snow: false, jetty: false, secMax: 3},
  cinder: {name: 'the Cinder Reach', wall: 'cinderstone', frame: 'dark', base: 'cinderstone', roof: 'cindertile', trim: 'basalt', chim: 'cinderstone', sign: 'cred', snow: false, jetty: false, shutters: 'iron', smoke: 1, grime: 1.9}};
export const TRADE = {on: true};      // each trade its own model (iq-m5-403, M.shop's TR); off: the shared shop model, as before
export const KINDS = ['house', 'inn', 'shop', 'temple', 'guildhall', 'greathall'];
export const SZ = 28;      // a storey
export function rangeModels(P){ const {box, cyl, cone, rod, polyOf, ell, obox, K, hexMat} = P; const sph = (x, y, z, r, m, o) => ell(x, y, z, r/K, r/K, r, m, o); let X = {doors: [], chim: [], soot: [], framed: []};
  const flipXY = q => { const b = q.bb; q.bb = [b[1], b[0], b[2], b[4], b[3], b[5]];      /* (a solid mirrored across the diagonal x = y: its side street made its front) */
    if (q.k === 'poly') q.pl = q.pl.map(p => [p[1], p[0], p[2], p[3]]); else if (q.k === 'cone'){ const t = q.cx; q.cx = q.cy; q.cy = t; }
    else if (q.k === 'ell'){ q.c = [q.c[1], q.c[0], q.c[2]]; q.r = [q.r[1], q.r[0], q.r[2]]; } else if (q.k === 'rod'){ q.p = [q.p[1], q.p[0], q.p[2]]; q.a = [q.a[1], q.a[0], q.a[2]]; }
    if (q.roof){ const R = q.roof; q.roof = Object.assign({}, R, R.cone ? {cone: [R.cone[1], R.cone[0], R.cone[2]]} : R.pyr ? {pyr: [R.pyr[1], R.pyr[0], R.pyr[2]]} : {ax: R.ax === 'x' ? 'y' : 'x'}); }      /* (its roof's courses turned with it) */
    return q; };
  const n3 = v => { const l = Math.hypot(...v); return v.map(a => a/l); };
  /* a gabled roof's solid (ridge along ax); o.h0, o.h1 a half-hip at the low or high end: the fraction of the rise its
     hipped face takes (the verge cut back over the top of the gable). Marked roof: the course painting reads it */
  /* a square spire on its tower: a low skirt kicking out over the walls, the tall slope above it, a roll down each corner
     and a vane (the slopes were one flat tone, with no slates at all) */
  const pyr = (x, y, r, r1, z0, z1, m) => { const za = z0 + (z1 - z0)*r/(r - r1); return polyOf([[0, 0, -1, -z0], [0, 0, 1, z1]].concat([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const q = n3([a*(za - z0), b*(za - z0), r*K]); return [q[0], q[1], q[2], q[0]*x*K + q[1]*y*K + q[2]*za]; })), [x - r, y - r, z0, x + r, y + r, z1], m, {roof: {pyr: [x, y, r], z0, z1: za, mat: m}}); };
  const spire4 = (x, y, r, z0, z1, C) => { const r1 = r*.72, zs = z0 + r*K*.3, cap = C.roof === 'shingle' ? 'newwood' : CAP[C.roof] || 'grey', s = [pyr(x, y, r, r1, z0, zs, C.roof), pyr(x, y, r1, .04, zs - .5, z1, C.roof)];
    for (const [a, b] of [[1, 1], [-1, 1], [1, -1]]) s.push(rod([x + a*r, y + b*r, z0 + .5], [x + a*r1, y + b*r1, zs], 1, cap, NL), rod([x + a*r1, y + b*r1, zs], [x + a*.04, y + b*.04, z1], .9, cap, NL));
    s.push(rod([x, y, z1 - 2], [x, y, z1 + 12], .7, 'iron', NL), sph(x, y, z1 + 3, 2, 'gold', NL), rod([x - .3, y + .3, z1 + 9], [x + .3, y - .3, z1 + 9], .6, 'iron', NL)); return s; };
  const gable = (x0, y0, x1, y1, z0, z1, ax, m, o = {}) => { const pl = [[0, 0, -1, -z0]], rs = z1 - z0;
    if (ax === 'x'){ const ym = (y0 + y1)/2*K, hw = (y1 - y0)/2*K, a = n3([0, rs, hw]), b = n3([0, -rs, hw]); pl.push([1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [a[0], a[1], a[2], a[1]*ym + a[2]*z1], [b[0], b[1], b[2], b[1]*ym + b[2]*z1]); }
    else { const xm = (x0 + x1)/2*K, hw = (x1 - x0)/2*K, a = n3([rs, 0, hw]), b = n3([-rs, 0, hw]); pl.push([0, 1, 0, y1*K], [0, -1, 0, -y0*K], [a[0], a[1], a[2], a[0]*xm + a[2]*z1], [b[0], b[1], b[2], b[0]*xm + b[2]*z1]); }
    const hwC = (ax === 'x' ? y1 - y0 : x1 - x0)/2, sl = rs/(hwC*K);      /* (the roof's slope: z pixels over metric run) */
    for (const [f, end] of [[o.h0, 0], [o.h1, 1]]){ if (!f) continue; const zc = z1 - rs*f, run = (z1 - zc)/sl, e = end ? (ax === 'x' ? x1 : y1)*K : (ax === 'x' ? x0 : y0)*K, sg = end ? 1 : -1;
      const nn = n3(ax === 'x' ? [sg*(z1 - zc), 0, run] : [0, sg*(z1 - zc), run]); pl.push([nn[0], nn[1], nn[2], (ax === 'x' ? nn[0]*e : nn[1]*e) + nn[2]*zc]); }
    return polyOf(pl, [x0, y0, z0, x1, y1, z1], m, o.wall ? null : {roof: {ax, a: ax === 'x' ? (y0 + y1)/2 : (x0 + x1)/2, hw: hwC, z0, z1, mat: m}}); };
  /* a lean-to: high along its inner side (toward -dir), low on the outer (+x side when dir 'x', +y when 'y') */
  const pent = (x0, y0, x1, y1, zHi, zLo, dir, m) => { const pl = [[0, 0, -1, -(zLo - 3)], [1, 0, 0, x1*K], [-1, 0, 0, -x0*K], [0, 1, 0, y1*K], [0, -1, 0, -y0*K]];
    if (dir === 'y'){ const n = n3([0, zHi - zLo, (y1 - y0)*K]); pl.push([n[0], n[1], n[2], n[1]*y0*K + n[2]*zHi]); } else { const n = n3([zHi - zLo, 0, (x1 - x0)*K]); pl.push([n[0], n[1], n[2], n[0]*x0*K + n[2]*zHi]); }
    return polyOf(pl, [x0, y0, zLo - 3, x1, y1, zHi], m, {roof: Object.assign({z0: zLo, z1: zHi, mat: m, endm: X.endm || null}, dir === 'y' ? {ax: 'x', a: y0, hw: y1 - y0} : {ax: 'y', a: x0, hw: x1 - x0})}); };      /* (its courses painted as a roof's, from its high side down) */
  const pitch = (span, C) => Math.round(span*K*(C && /thatch$/.test(C.roof) ? 1.35 : 1.2));      // steep: about 50 degrees (thatch 53), low enough not to hide the street at zoom 1
  const hh = (a, b) => { let h = Math.imul(a + 7, 2654435761) ^ Math.imul(b + 3, 40503); h ^= h >>> 15; return ((h >>> 0) % 1000)/1000; };
  const nearDoor = (side, a0, a1) => X.doors.some(d => d.side === side && d.at > a0 - .45 && d.at < a1 + .45);      /* (a window never over a door) */
  /* a house's own window habits, by its country, its means and its seed: how it is glazed (small leaded quarrels, a wooden
     cross with a few panes, the soot town's iron bars, a poor house's oiled linen or bare bars), its frames, its shutters */
  const SHUT = {heart: ['cgreen', 'oak', 'cred', 'wood', 'cblue'], coast: ['cblue', 'cgreen', 'cblue', 'cred'], north: ['oak', 'wood', 'cred'], fen: ['wood', 'cgreen', 'oak']};
  const habits = C => { if (X.wh) return X.wh; const r = k => hh(X.sd % 9973 + k*131, k*17 + 3), L = X.land, poor = X.means < 0, home = !X.svc || X.svc === 'home', P = SHUT[L] || SHUT.heart;
    const k = L === 'cinder' ? (poor ? 'bars' : 'iron') : poor ? (r(1) < .5 ? 'linen' : 'bars') : X.means > 0 || !home ? (r(2) < .7 ? 'lead' : 'cross') : r(3) < (L === 'north' || L === 'fen' ? .3 : .08) ? 'linen' : r(4) < .55 ? 'cross' : 'lead';
    const f = L === 'cinder' ? 'trimstone' : poor ? (L === 'north' ? 'newwood' : 'oak') : X.means > 0 ? 'pale' : L === 'north' ? 'newwood' : L === 'coast' ? (r(5) < .5 ? 'cblue' : 'pale') : r(5) < .3 ? C.trim : 'oak';
    return (X.wh = {k, f, sh: poor ? (r(6) < .5 ? 'wood' : 'grey') : P[Math.floor(r(7)*P.length)], has: r(8) < (poor ? .75 : L === 'north' ? .6 : home ? .55 : .35)}); };
  /* one window in face side's wall (its plane p) from a0 to a1 along it, z0 to z1 up: set back in its frame, its panes, a
     leaf standing open, a shutter back, drawn, ajar or hanging by one hinge, a curtain, a pot on the sill, each window its
     own by its place (painted by view/propart.js winPix). The opening, what lights at night, is a0 to a1, z0 to z1 as it
     was. The Guild Quarter's stay plain panes */
  const light = (s, side, a0, a1, p, z0, z1, C, o = {}) => { const A = side === 'A', [q0, q1] = o.q || [-.01, .02], B = (u0, u1, g0, g1, c0, c1, m, e) => A ? box(u0, p + g0, c0, u1, p + g1, c1, m, e) : box(p + g0, u0, c0, p + g1, u1, c1, m, e);
    if (X.land === 'quarter'){ s.push(B(a0, a1, q0, q1, z0, z1, o.lit ? 'lampglass' : 'glass', {noLine: true, glass: true})); return; }
    const W = habits(C), id = Math.round(a0*37 + z0*5 + p*11) + (A ? 0 : 733), r = k => hh(id + k*61, X.sd % 9973 + k*7), framed = X.framed.some(q => q.side === side && Math.abs(q.p - p) < .1 && z0 > q.z0 - 2 && z0 < q.z1), h = z1 - z0, w = a1 - a0;
    const sh = C.shutters || W.has && W.sh, out = sh && !framed && !o.bare, v = r(1), glazed = W.k !== 'linen' && W.k !== 'bars', e = {noLine: true};
    /* a window close by on the same wall: no leaves between the two, they stand as one of two lights */
    const by = X.lits.find(q => q.side === side && Math.abs(q.p - p) < .1 && Math.abs(q.z0 - z0) < 6 && Math.max(q.a0, a0) - Math.min(q.a1, a1) < .4), near = by ? (by.a0 < a0 ? 0 : 1) : -1, me = {side, p, z0, a0, a1, sh: []}; X.lits.push(me); if (by && by.sh[1 - near]) by.sh[1 - near].gone = true;
    /* what it is doing: 1 or 2 a shutter drawn over one half, 3 over the lower half, 4 a leaf open, 5 a curtain, 0 shut */
    const st = sh && v < (glazed ? .16 : .34) ? 1 + Math.floor(r(2)*2) : sh && v < (glazed ? .24 : .5) ? 3 : glazed && !o.bare && W.k !== 'iron' && v > .84 ? 4 : v > .66 && glazed ? 5 : 0, k1 = framed ? .05 : q1;
    s.push(B(a0 - .065, a1 + .065, q0, k1, z0, z1 + 1, 'glass', {noLine: true, glass: true, win: {k: W.k, st, s: id*7 + X.sd % 997, f: W.f, sh: sh || 'wood', g: 1, a: W.k === 'lead' && X.means > 0 ? 1 : 0}}));
    if (st === 4) s.push(B(a0 - .03, a0 - .005, k1, k1 + .2 + r(3)*.06, z0, z1, 'glass', {noLine: true, win: {k: 'leaf', s: id, f: W.f}}));
    if (out){ const L = {noLine: true, win: {k: 'board'}}, sw = Math.min(.15, w*.55), t = .045, dir = (c, sn) => A ? [c, sn, 0] : [sn, c, 0], at = (u, q) => A ? [u, p + q] : [p + q, u], g = r(4);
      for (const e1 of [0, 1]){ if (st === (e1 ? 1 : 2) || e1 === near) continue;      /* (the leaf drawn over the window is not on the wall too) */
        const hinge = e1 ? a1 + .05 : a0 - .05, sg = e1 ? 1 : -1, bad = g < .1 && (r(5) < .5) === !!e1, ajar = !bad && g > .72 && (r(6) < .6) === !!e1;
        if (g > .1 && g < .16 && (r(5) < .5) === !!e1) continue;      /* (one lost altogether) */
        if (bad){ const c = Math.cos(.2), n = Math.sin(.2)*sg, [x, y] = at(hinge + sg*sw/2, t); s.push(obox([x, y, z0 + h/2 - 2], A ? [c, 0, -n] : [0, c, -n], A ? [0, 1, 0] : [1, 0, 0], A ? [n, 0, c] : [0, n, c], sw*K/2, .02*K, h/2, sh, L)); }      /* (hanging by its lower hinge) */
        else if (ajar){ const c = .5, n = .866, [x, y] = at(hinge + sg*c*sw/2, .02 + n*sw/2); s.push(obox([x, y, z0 + h/2], dir(sg*c, n), dir(-n*sg, c), [0, 0, 1], sw*K/2, .012*K, h/2, sh, L)); }
        else s.push(e1 ? B(hinge, hinge + sw, 0, t, z0, z1, sh, L) : B(hinge - sw, hinge, 0, t, z0, z1, sh, L)); me.sh[e1] = s[s.length - 1]; } }
    if (o.pots && r(9) < .17 && X.means >= 0 && !X.cold && st !== 3 && st !== 4){ const m = (a0 + a1)/2, el = (u, q, z, a, b, c, mt, e2) => A ? ell(u, p + q, z, a, b, c, mt, e2) : ell(p + q, u, z, b, a, c, mt, e2), fl = ['apple', 'flowers', 'blossom', 'saffron'][Math.floor(r(10)*4)];
      if (r(11) < .5) s.push(B(a0 - .04, a1 + .04, .05, .15, z0 - 2.5, z0 + .6, 'wood', e), el(m - .07, .1, z0 + 1.6, .1, .06, 1.7, 'leaf', {noLine: true, dots: [fl, .4]}), el(m + .08, .1, z0 + 1.4, .09, .06, 1.9, 'leaf', {noLine: true, dots: [fl, .3]}));
      else { const u = r(12) < .5 ? a0 + .06 : a1 - .06; s.push(B(u - .05, u + .05, .01, .08, z0, z0 + 2, 'clay', e), el(u, .06, z0 + 3.2, .07, .05, 1.8, 'leaf', {noLine: true, dots: [fl, .3]})); } } };
  /* windows on the seen faces of a block, each with a sill and a lintel; the panes light at night (glass) */
  const windows = (s, x0, y0, x1, y1, z, C, o = {}) => { const h = o.h || 9, st = o.step || .9, low = z < 20, q = {lit: o.lit, pots: true};
    if (!o.noFront) for (let x = x0 + .4; x < x1 - .35; x += st){ if (low && nearDoor('A', x, x + .26)) continue; light(s, 'A', x, x + .26, y1, z, z + h, C, q); s.push(box(x - .04, y1, z - 1, x + .3, y1 + .07, z, C.trim)); if (low) s.push(box(x - .04, y1, z + h, x + .3, y1 + .06, z + h + 1.3, C.trim)); }      /* (a lintel over the ground floor's; above, the frame's rail is the lintel) */
    if (!o.noSide) for (let y = y0 + .4; y < y1 - .35; y += st){ if (low && nearDoor('B', y, y + .26)) continue; light(s, 'B', y, y + .26, x1, z, z + h, C, q); s.push(box(x1, y - .04, z - 1, x1 + .07, y + .3, z, C.trim)); } };
  /* a timber frame on the seen faces: posts, rails, a brace at each corner */
  const frame = (s, x0, y0, x1, y1, z0, z1, C) => { X.framed.push({side: 'A', p: y1, z0, z1}, {side: 'B', p: x1, z0, z1}); const t = .05, nx = Math.max(2, Math.round((x1 - x0)/.75)), ny = Math.max(2, Math.round((y1 - y0)/.75)), bw = X.land === 'quarter' ? .55 : .3;      /* (a brace never across a window) */
    for (let i = 0; i <= nx; i++){ const x = x0 + (x1 - x0)*i/nx; s.push(box(x - t, y1, z0, x + t, y1 + .04, z1, C.frame)); }
    for (let i = 0; i <= ny; i++){ const y = y0 + (y1 - y0)*i/ny; s.push(box(x1, y - t, z0, x1 + .04, y + t, z1, C.frame)); }
    for (const z of [z0, (z0 + z1)/2, z1 - 1.5]) s.push(box(x0, y1, z, x1, y1 + .045, z + 1.5, C.frame), box(x1, y0, z, x1 + .045, y1, z + 1.5, C.frame));
    s.push(rod([x0 + .06, y1 + .03, z0 + 1], [x0 + bw, y1 + .03, (z0 + z1)/2], .7, C.frame), rod([x1 - .06, y1 + .03, z0 + 1], [x1 - bw, y1 + .03, (z0 + z1)/2], .7, C.frame)); };
  const chimney = (s, x, y, z0, z1, C) => { z1 += Math.round(hh(Math.round(x*13), Math.round(y*7))*10) + 4; s.push(box(x, y, z0, x + .38, y + .38, z1, C.chim), box(x - .05, y - .05, z1, x + .43, y + .43, z1 + 2.5, C.trim), cyl(x + .12, y + .19, .07, z1 + 2.5, z1 + 7, 'tile'), cyl(x + .27, y + .19, .07, z1 + 2.5, z1 + 6, 'tile')); X.chim.push([x + .19, y + .19, z1 + 7, C.smoke || 0]); X.soot.push([x + .19, y + .19, C.grime || .9]); };      /* (stone stacks of their own heights, capped, two pots) */
  const dormer = (s, x, y, z, C) => { s.push(box(x, y - .6, z - 6, x + .46, y + .36, z + 10, C.wall)); light(s, 'A', x + .1, x + .36, y + .36, z + 2, z + 8, C, {q: [-.01, .01], bare: true}); roofOn(s, x - .06, y - .6, x + .52, y + .42, z + 10, z + 19, 'y', C, {noEnd: true}); };      /* (lit cheeks either side, its own little gabled roof and ridge) */
  const sign = (s, x, y, z, C) => s.push(rod([x, y, z], [x, y + .55, z], .8, 'iron'), box(x - .025, y + .24, z - 10, x + .025, y + .54, z - 1, C.sign), box(x - .035, y + .22, z - 10.5, x + .035, y + .56, z - 9.5, C.frame));
  /* the sim's doors (side A the front, B the east end), each under its lintel; w, h its size */
  const doors = (s, C, w, d, dw = .45, h = 22) => { for (const q of X.doors){ const a = q.at - dw/2;
    if (q.side === 'A') s.push(box(a, d - .02, 0, a + dw, d + .03, h, 'dark', {noLine: true}), box(a - .06, d, h, a + dw + .06, d + .07, h + 2.4, C.trim));
    else s.push(box(w - .02, a, 0, w + .03, a + dw, h, 'dark', {noLine: true}), box(w, a - .06, h, w + .07, a + dw + .06, h + 2.4, C.trim)); } };
  /* a paved yard dressed by its trade (the main session, 1 Dec: never an empty slab): barrels, crates, a water butt, a bench,
     pots of plants; an apothecary's or herbalist's drying racks of herbs, a market's or trader's handcart; seeded by the building */
  const yardKit = (s, x0, y0, x1, y1) => { const herb = /apothecary|herbhouse/.test(X.svc || ''), cart = /market|tradepost|store|chandlery|inn|tavern/.test(X.svc || ''), r = k => hh(X.v*7 + k, k*13 + 5);
    const at = (fx, fy) => [x0 + .35 + (x1 - x0 - .7)*fx, y0 + .35 + (y1 - y0 - .7)*fy];
    { const [x, y] = at(.05 + r(1)*.15, .1); s.push(cyl(x, y, .2, 1, 13, 'oak'), cyl(x, y, .21, 4, 5, 'iron', NL), cyl(x, y, .21, 10, 11, 'iron', NL), cyl(x + .42, y + .05, .18, 1, 11, 'oak'), cyl(x + .42, y + .05, .19, 7, 8, 'iron', NL)); }      /* (barrels, hooped) */
    { const [x, y] = at(.9, .15 + r(2)*.2); s.push(cyl(x, y, .26, 1, 17, 'oak'), cyl(x, y, .27, 13, 14, 'iron', NL), cyl(x, y, .22, 16, 17, 'water', NL)); }      /* (the water butt under the eaves) */
    { const [x, y] = at(.3 + r(3)*.3, .85); s.push(box(x, y - .3, 1, x + .5, y + .2, 10, 'wood'), box(x + .1, y - .15, 10, x + .45, y + .2, 16, 'oak')); }      /* (crates stacked) */
    { const [x, y] = at(.65, .9); s.push(box(x, y - .12, 1, x + .9, y + .12, 7, 'oak'), box(x + .05, y - .1, 1, x + .12, y + .1, 7, 'wood', NL), box(x + .78, y - .1, 1, x + .85, y + .1, 7, 'wood', NL)); }      /* (a bench along the wall) */
    for (let k = 0; k < 3; k++){ const [x, y] = at(.15 + k*.12, .45 + r(4 + k)*.2); s.push(cyl(x, y, .09, 1, 5, 'clay'), ell(x, y, 7, .12, .12, 3, k % 2 ? 'leaf' : 'hedge', NL)); }      /* (pots of plants) */
    if (herb){ const [x, y] = at(.55, .35); s.push(box(x, y, 1, x + .05, y + .05, 20, 'wood', NL), box(x + .9, y, 1, x + .95, y + .05, 20, 'wood', NL)); for (const z of [12, 18]){ s.push(rod([x, y + .02, z], [x + .95, y + .02, z], .6, 'wood', NL)); for (let u = .1; u < .9; u += .16) s.push(box(x + u, y - .02, z - 5, x + u + .07, y + .07, z - .5, (u*10 | 0) % 2 ? 'leaf' : 'straw', NL)); } }      /* (herbs hung to dry on racks) */
    if (cart){ const [x, y] = at(.5, .55); s.push(box(x, y - .25, 6, x + .9, y + .25, 10, 'wood'), box(x, y - .25, 10, x + .9, y - .2, 13, 'wood', NL), box(x, y + .2, 10, x + .9, y + .25, 13, 'wood', NL), rod([x + .9, y - .2, 8], [x + 1.4, y - .2, 3], .6, 'oak', NL), rod([x + .9, y + .2, 8], [x + 1.4, y + .2, 3], .6, 'oak', NL), rod([x + .3, y - .3, 6], [x + .3, y - .26, 6], 5, 'oak'), rod([x + .3, y + .26, 6], [x + .3, y + .3, 6], 5, 'oak')); } };      /* (a handcart, its shafts down) */
  const frontAt = (w, def) => { const q = X.doors.find(d => d.side === 'A'); return q ? q.at : def; };
  /* a spire or turret's cone in the roof's own courses (roofPix's cone), its foot's lead flashing, a lit cap and a finial at the tip */
  const steeple = (x, y, r, z0, z1, m) => [cone(x, y, r, .02, z0, z1, m, {roof: {cone: [x, y, r], z0, z1, mat: m}}), cyl(x, y, r + .02, z0, z0 + 1.2, 'grey', NL), cone(x, y, Math.max(.06, r*.16), .02, z1 - (z1 - z0)*.12, z1 + 1, CAP[m] || 'grey', NL), box(x - .02, y - .02, z1, x + .02, y + .02, z1 + 5, 'iron', NL)];
  const tower = (s, x, y, r, z1, zr, C, spire = true) => { s.push(cyl(x, y, r, 0, z1, C.base), cyl(x, y, r + .05, z1 - 2.5, z1, C.trim)); if (spire){ s.push(...steeple(x, y, r + .12, z1, zr, C.roof)); if (C.snow) s.push(cone(x, y, r*.55, .02, zr - (zr - z1)*.42, zr + 1, 'snow')); }
    else for (let a = 0; a < 8; a++) s.push(box(x + Math.cos(a*.785)*r*.85 - .08, y + Math.sin(a*.785)*r*.85 - .08, z1, x + Math.cos(a*.785)*r*.85 + .08, y + Math.sin(a*.785)*r*.85 + .08, z1 + 6, C.base)); };
  const arcade = (s, x0, x1, y1, h, C) => { for (let x = x0 + .3; x < x1 - .25; x += .8){ s.push(box(x, y1 - .02, 0, x + .48, y1 + .02, h - 5, 'dark', {noLine: true}), cyl(x + .24, y1 - .02, .23, h - 8, h - 4, 'dark', {noLine: true})); } for (let x = x0; x <= x1 + 1e-6; x += .8) s.push(box(x - .07, y1, 0, x + .07, y1 + .08, h, C.trim)); };
  /* a range: a block of n storeys, a stone ground floor, timber or stone above (jettied where the country builds so),
     windows, a steep roof along ax; returns the roof's ridge height */
  /* a roof made right (the user, 1 Dec: "less like a freaking warehouse"): the roof (its courses painted by the props'
     painter, view/propart.js roofPix), its end in the walls' stuff under the verge, a lit ridge cap sagging a pixel or two,
     the hip lines capped where it is half-hipped, carved bargeboards and a finial on the gable seen, a thatch's thick eave
     and ridge roll, snow on the ridge in the north */
  const CAP = {cindertile: 'basalt', turf: 'turf', tile: 'tanbark', browntile: 'tile', slate: 'grey', bluetile: 'grey', darktile: 'grey', thatch: 'thatch', sootthatch: 'sootthatch', shingle: 'newwood'}, NL = {noLine: true};      /* (a ridge cap lit, a shade lighter than its roof, never outlined dark) */
  const roofOn = (s, x0, y0, x1, y1, z0, z1, ax, C, o = {}) => { const h = {h0: o.h0, h1: o.h1}, th = /thatch$/.test(C.roof), cap = C.snow && /turf|thatch/.test(C.roof) ? 'newwood' : CAP[C.roof] || 'grey', X1 = ax === 'x' ? x1 : y1, X0 = ax === 'x' ? x0 : y0, a = ax === 'x' ? (y0 + y1)/2 : (x0 + x1)/2, hw = (ax === 'x' ? y1 - y0 : x1 - x0)/2;
    const P = (u, v, z) => ax === 'x' ? [u, v, z] : [v, u, z], rs = z1 - z0, sl = rs/(hw*K), run = f => rs*f/sl/K;
    s.push(gable(x0, y0, x1, y1, z0, z1, ax, C.roof, h));
    if (!o.noEnd){ const pr = .025, ins = .12, [ax0, ay0, ax1, ay1] = ax === 'x' ? [x0 - pr, y0 + ins, x1 + pr, y1 - ins] : [x0 + ins, y0 - pr, x1 - ins, y1 + pr]; s.push(gable(ax0, ay0, ax1, ay1, z0, z1 - 3, ax, C.gend || C.wall, {wall: true, h0: o.h0 && o.h0 + .06, h1: o.h1 && o.h1 + .06})); }      /* (a hair proud of the roof's end along the ridge, in from its eaves: the gable seen is wall, never roof) */
    const r0 = X0 + (o.h0 ? run(o.h0) : 0), r1 = X1 - (o.h1 ? run(o.h1) : 0), mid = (r0 + r1)/2, sag = (r1 - r0) > 2.5 ? 1.4 : .6, rr = th ? 2.4 : 1.3;
    s.push(rod(P(r0, a, z1 + .4), P(mid, a, z1 + .4 - sag), rr, cap, NL), rod(P(mid, a, z1 + .4 - sag), P(r1, a, z1 + .4), rr, cap, NL));      /* (the ridge cap, settled a little in its middle) */
    for (const [f, e, rE] of [[o.h0, X0, r0], [o.h1, X1, r1]]) if (f){ const zc = z1 - rs*f, w = hw*f; s.push(rod(P(rE, a, z1 + .3), P(e, a - w, zc + .3), rr*.8, cap, NL), rod(P(rE, a, z1 + .3), P(e, a + w, zc + .3), rr*.8, cap, NL)); }
    if (th) for (const v of [a - hw, a + hw]) s.push(rod(P(X0, v, z0 + 1.2), P(X1, v, z0 + 1.2), 1.8, C.roof));      /* (thatch's thick rounded eaves) */
    if (!o.h1 && !th && C.frame){ const ee = X1 + .03, zt = z1 - .5;      /* carved bargeboards and a finial on the gable seen (the east or the front) */
      s.push(rod(P(ee, a - hw, z0 + .5), P(ee, a, zt), .9, C.frame, NL), rod(P(ee, a, zt), P(ee, a + hw, z0 + .5), .9, C.frame, NL));
      if (hw > .7){ light(s, ax === 'x' ? 'B' : 'A', a - .14, a + .14, ee, z0 + rs*.28, z0 + rs*.28 + 9, C, {q: [-.02, .01], bare: hw < 1}); }      /* (a little window lights the loft in the gable) */
      const [fx, fy] = ax === 'x' ? [ee, a] : [a, ee];
      if (C.dragon){ const lw = Math.min(.5, hw*.5), lz = zt + 9;      /* (the north's crossed bargeboards run on past the apex into carved dragon heads, snouts out) */
        for (const sg of [-1, 1]){ const hd = P(ee, a + sg*(lw + .06), lz + 2), [rx, ry] = ax === 'x' ? [.05, .16] : [.16, .05];      /* (a carved head: the neck, the head's swell, its blunt snout out: no thin crest, which read as a crow's claw) */
          s.push(rod(P(ee, a, zt), P(ee, a + sg*lw, lz), 1.3, 'oak', NL), ell(...hd, rx, ry, 3.2, 'oak', NL), rod(hd, P(ee, a + sg*(lw + .26), lz + .5), 1.5, 'oak', NL)); } }
      else s.push(box(fx - .04, fy - .04, zt - 7, fx + .04, fy + .04, zt + 2, C.frame), box(fx - .07, fy - .07, zt - 8, fx + .07, fy + .07, zt - 6, C.frame)); }      /* (a short finial and the pendant under the apex) */
    if (C.snow) s.push(rod(P(r0, a, z1 + 1.4), P(r1, a, z1 + 1.4), rr + 1.2, 'snow')); };
  const range = (s, x0, y0, x1, y1, n, ax, C, o = {}) => { const across = ax === 'x' ? y1 - y0 : x1 - x0;
    if (across > 4 && !o.one){ const k = Math.ceil(across/3.5), st = across/k; let r;      /* (never one great roof: a deep range is several, side by side, each its own ridge and the valleys between) */
      for (let i = 0; i < k; i++){ const a = (ax === 'x' ? y0 : x0) + i*st, b = a + st, front = ax === 'x' ? i === k - 1 : i === 0, ni = front || n < 2 ? n : n - (hh(i, Math.round(across*7 + x0*3 + y0)) < .5 ? 1 : 0), q = ax === 'x' ? range(s, x0, a, x1, b, ni, ax, C, Object.assign({}, o, {one: true})) : range(s, a, y0, b, y1, ni, ax, C, Object.assign({}, o, {one: true}));      /* (the ranges behind the front one lower, now and then) */ if (ax === 'x' ? i === k - 1 : !r) r = q; }
      return r; }
    const along = ax === 'x' ? x1 - x0 : y1 - y0;
    if (along > 6.5 && !o.seg){ const k = Math.min(C.secMax || 99, Math.ceil(along/4)), st = along/k, h0 = hh(Math.round(x0*5 + y0*9) + X.v*17, k); let r;      /* (a long range in sections, each its own ridge height: never one ruler-straight roof down a street) */
      for (let i = 0; i < k; i++){ const a = (ax === 'x' ? x0 : y0) + i*st, pf = [1, .86, 1.12][(i + Math.floor(h0*3)) % 3], q = ax === 'x' ? range(s, a, y0, a + st, y1, n, ax, C, Object.assign({}, o, {seg: true, pf})) : range(s, x0, a, x1, a + st, n, ax, C, Object.assign({}, o, {seg: true, pf})); if (!r || ax === 'y') r = ax === 'y' ? q : r || q; }
      return r; }
    if (o.street == null) o = Object.assign({}, o, {street: Math.abs(y1 - X.d) < .3});
    const zg = SZ, top = n*SZ, out = C.jetty && n > 1 && !o.flat ? .16 : 0;
    s.push(box(x0, y0, 0, x1, y1, C.logs ? 7 : zg, C.base)); if (C.logs) s.push(box(x0, y0, 7, x1, y1, zg, C.wall)); if (!o.noWin) windows(s, x0, y0, x1, y1, 9, C, {lit: o.lit, noFront: o.arch});
    if (C.logs) for (let z = 7.5; z < n*SZ - 1; z += 4.5) for (const [cx, cy] of [[x0, y1], [x1, y1], [x1, y0]]){ const ex = (z/4.5 | 0) % 2 ? .16 : .1; s.push(box(cx - .06 - (cx === x0 ? ex : 0), cy - .06, z, cx + .06 + (cx === x1 ? ex : 0), cy + .06 + (cy === y1 ? ex : 0), z + 3.6, C.wall, NL)); }      /* (on a stone footing, the log ends crossing at each corner, notched one on another) */
    if (n > 1){ s.push(box(x0, y0, zg, x1 + out, y1 + out, top, C.wall)); if (C.frame && C.wall !== C.base && !C.logs) frame(s, x0, y0, x1 + out, y1 + out, zg, top, C);
      if (out) for (let x = x0 + .12; x < x1; x += .32) s.push(box(x, y1, zg - 2.5, x + .09, y1 + out, zg, C.frame));
      for (let k = 1; k < n; k++) windows(s, x0, y0, x1 + out, y1 + out, k*SZ + 8, C, {lit: o.lit, step: .75}); }
    const span = ax === 'x' ? (y1 - y0 + out)/2 : (x1 - x0 + out)/2, R = top + Math.round(pitch(span, C)*(o.pf || [1, .9, 1.08][X.v % 3])), ex = ax === 'x' ? 0 : .1, ey = ax === 'x' ? .1 : 0, hs = hh(Math.round(x0*7 + y0*13) + X.v*31, n*3 + (ax === 'x' ? 1 : 0));      /* (by the building's own seed too: neighbours never share a roofline) */
    roofOn(s, x0 - ex, y0 - ey, x1 + out + ex, y1 + out + ey, top, R, ax, C, {h1: o.h1 ?? (hs < .3 ? .42 : 0), h0: o.h0 ?? (hs > .78 ? .42 : 0)});      /* (a half-hip now and then at either end) */
    if (o.street && ax === 'x' && n >= 2 && x1 - x0 >= 2.4 && !o.arch){ const k = Math.max(1, Math.floor((x1 - x0)/3.2));      /* to the street: a cross gable or dormers, each its own little roof */
      for (let i = 0; i < k; i++){ const cx = x0 + (x1 - x0)*(i + .5)/k;
        if (o.cross || !o.dorm && hh(Math.round(cx*11), n) < .5){ const cw = .85, cy0 = y1 - 1.5, ct = top + pitch(cw, C)*.5; s.push(box(cx - cw, cy0, zg, cx + cw, y1 + out, top, C.wall)); if (C.frame && C.wall !== C.base) frame(s, cx - cw, cy0, cx + cw, y1 + out, zg, top, C);
          light(s, 'A', cx - .18, cx + .18, y1 + out, top + 3, top + 14, C); roofOn(s, cx - cw - .1, cy0, cx + cw + .1, y1 + out + .1, top, top + pitch(cw + .1, C), 'y', C); }
        else dormer(s, cx - .23, y1 - .55, top + 4, C); } }
    return {R, top, out}; };
  /* bays along the street: the frontage split into houses of their own widths, storeys and gables to the street */
  const bays = (s, x0, x1, y0, y1, C, o) => { let x = x0, i = 0; const W = [2.6, 2.1, 3, 2.3, 2.8];
    while (x < x1 - .5){ let w = W[(i + (o.seed || 0)) % W.length]; if (x1 - x < w + 1.4) w = x1 - x; const n = (o.min || 2) + Math.floor(hh(i, o.seed || 0)*((o.max || 3) - (o.min || 2) + 1)); const r = range(s, x, y0, x + w, y1, n, 'y', C, {lit: o.lit});
      if (i % 2 === 0) chimney(s, x + .3, y0 + .4, r.top - 4, r.R - 6, C); x += w; i++; } };
  const M = {};
  // a town house: A bays of their own heights with gables to the street; B one range along the street, a cross gable and dormers
  M.house = (C, o, w, d, v, st) => { const s = [];
    if (o === 'A') bays(s, 0, w, 0, d, C, {min: Math.max(1, st), max: Math.max(1, st), seed: v});      /* (the old house's storeys: its extra height from the roof alone, never a bigger mass, the main session 1 Dec) */
    else if (w < 4 || d < 3){ const r = range(s, 0, 0, w, d, st, Math.abs(w - d) < 1.2 ? (v % 2 ? 'x' : 'y') : w >= d ? 'x' : 'y', C);      /* (a square cot's ridge either way, by its own seed) */ chimney(s, .3, .3, r.top - 4, r.R + 2, C); }
    else { const n = Math.max(1, st), r = range(s, 0, 0, w, d, n, 'x', C), vk = (Math.imul(v + 1, 2654435761) >>> 0) % 6, cg = Math.min(3, w*(.5 - (vk % 3)*.1)), cx = (frontAt(w, 0) > w/2) !== !!(v % 2) ? .2 : w - cg - .2;      /* (its cross gable either end, of its own width and reach, by its seed: no two neighbours alike) */ range(s, cx, d*(vk < 3 ? .4 : .6), cx + cg, d, n, 'y', C);
      if (n >= 2) for (let x = cx < 1 ? cg + .7 : .5; x < (cx < 1 ? w - .6 : cx - .6); x += 1.3) dormer(s, x, d - .45, r.top + 6, C); chimney(s, cx < 1 ? w - .7 : .4, .4, r.top - 4, r.R + 6, C); }
    doors(s, C, w, d); return s; };
  // an inn: A a coaching inn round a yard, the front range over a carriage arch, wings and a galleried back; B a street of gabled bays with the long hall behind and a stair tower
  M.inn = (C, o, w, d, v, st) => { const s = [], fd = Math.min(4, d*.3), hi = Math.max(1, st), lo = Math.max(1, st - 1);      /* (its old storeys: the ranges add form, never height, the main session 1 Dec) */
    if (o === 'A'){ const b = range(s, 0, 0, w, Math.min(4, d*.28), hi, 'x', C, {lit: true}); range(s, 0, 0, 3.4, d, lo, 'y', C, {lit: true}); range(s, w - 3.4, 0, w, d, lo, 'y', C, {lit: true}); s.push(box(3.4, Math.min(4, d*.28), 0, w - 3.4, d - fd, 1, 'stone', {noShadow: true, noLine: true})); yardKit(s, 3.4, Math.min(4, d*.28), w - 3.4, d - fd);      /* (the yard paved: never a room's floor showing out of doors) */
      const f = range(s, 3.4, d - fd, w - 3.4, d, hi, 'x', C, {lit: true, arch: true}), ax = Math.max(3.6, Math.min(w - 5.4, frontAt(w, w/2) - .9)); s.push(box(ax, d - .02, 0, ax + 1.8, d + .03, 30, 'dark', {noLine: true}), box(ax - .12, d, 30, ax + 1.92, d + .1, 34, C.trim));
      arcade(s, 3.6, ax - .2, d, SZ, C); arcade(s, ax + 2, w - 3.6, d, SZ, C); for (let x = 3.8; x < w - 3.8; x += 2.4) dormer(s, x, d - .5, f.top + 6, C); sign(s, ax - .3, d + .2, 52, C); chimney(s, 1.4, 1.2, b.top, b.R + 8, C); chimney(s, w - 1.8, 1.2, b.top, b.R + 8, C);
      X.doors = X.doors.filter(q => q.side !== 'A'); }
    else { const tw = w >= 7 ? 2.4 : 0; range(s, 0, 0, w, d - fd, lo, 'x', C, {lit: true}); bays(s, 0, w - tw, d - fd, d, C, {min: hi, max: hi, seed: 2, lit: true}); if (tw) tower(s, w - 1.2, d - 1.2, 1.1, 118, 168, C); sign(s, Math.min(w - tw - .4, frontAt(w, 1) + .8), d + .2, 54, C); }
    doors(s, C, w, d, .5); return s; };
  // a shop: A a stone arcade on the street (the goods in its arches), a jettied storey over it and a bay window, the house behind; B a gable to the street with its shutters let down as a counter and a hanging sign, a yard wall
  M.shop = (C, o, w, d, v, st) => { if (TR[X.svc] && TRADE.on) return TR[X.svc](C, o, w, d, v, st); const s = [], fd = Math.min(4, d*.45), hi = Math.max(1, st), lo = Math.max(1, st - 1);
    if (o === 'A'){ range(s, 0, 0, w, d - fd, hi, 'x', C); range(s, 0, d - fd, w, d, lo, 'x', C, {arch: true}); arcade(s, 0, w, d, SZ, C); for (let x = .45; x < w - .4; x += .8) s.push(box(x, d - .06, 4, x + .36, d + .16, 9, C.sign));
      const bx = w*.5 - .5; s.push(box(bx, d + .16, SZ + 6, bx + 1, d + .55, SZ + 22, C.wall), box(bx + .06, d + .54, SZ + 8, bx + .94, d + .56, SZ + 20, 'lampglass', {noLine: true, glass: true}), gable(bx - .05, d + .1, bx + 1.05, d + .6, SZ + 22, SZ + 30, 'y', C.roof)); }
    else { const left = frontAt(w, w) > w/2, gw = Math.min(w*.62, 4.2), g0 = left ? 0 : w - gw; range(s, g0, 0, g0 + gw, d, hi, 'y', C); const r0 = left ? gw : 0, r1 = left ? w : w - gw;
      if (r1 - r0 > .8){ const ox = left ? r1 - .2 : r0; yardKit(s, r0 + .1, d - fd + .1, r1 - .1, d - .45); s.push(box(r0, d - fd, 0, r1, d - .1, 1, 'stone', {noShadow: true, noLine: true}), box(r0, d - .3, 0, r1, d - .1, 14, C.base), box(ox, d - fd, 0, ox + .2, d - .1, 14, C.base)); range(s, r0, 0, r1, d - fd, lo, 'x', C); }      /* (the yard paved) */      /* (the yard's low wall along the street and its end, the yard open behind it) */
      s.push(box(g0 + .3, d, 6, g0 + gw - .3, d + .5, 9, C.frame), box(g0 + .3, d - .01, 9, g0 + gw - .3, d + .02, 22, 'dark', {noLine: true}), box(g0 + .3, d, 22, g0 + gw - .3, d + .3, 25, C.frame)); for (let x = g0 + .45; x < g0 + gw - .4; x += .4) s.push(box(x, d + .06, 9, x + .22, d + .4, 12, C.sign)); sign(s, left ? g0 + gw - .15 : g0 + .15, d + .1, 50, C); }
    doors(s, C, w, d); return s; };
  /* each trade its own house (iq-m5-403; the user, 12 Dec: "for stores they should have each their own unique look instead
     of reusing generic assets across the towns various buildings"): the shops were all one model (an arcade in a city, a
     gable and its counter elsewhere), told apart only by the sign. Now each trade is built round what it does, its own
     massing and its own front: the apothecary a tall gable with a bow window of coloured bottles and a walled physic garden,
     the baker a brick oven dome and its loaves on the let-down shutter, the trader a warehouse of gables with a hoist and
     its loft doors, the tailor a jettied front of wide windows under a striped awning with its dress forms, the jeweller a
     dressed-stone house with gilt and barred arched windows, the weaponsmith racks of spears under a pentice, the armourer
     a stone front with armour on its stands, the chandler rope and lanterns. Seeded by the building, so two of one trade
     still differ (which side the gable stands, how deep the garden, the awning's colours) */
  const AWN = [['crimson', 'ccream'], ['navy', 'ccream'], ['olive', 'saffron'], ['teal', 'ccream'], ['cpurple', 'saffron'], ['russet', 'cochre']];
  const BOTTLE = ['green', 'red', 'blue', 'saffron', 'teal', 'cpurple'];
  const freeA = (a0, a1) => !nearDoor('A', a0, a1);
  const sack = (s, x, y, z = 0) => s.push(ell(x, y, z + 3.4, .17, .15, 3.6, 'sackcloth', NL), box(x - .05, y - .05, z + 6.5, x + .05, y + .05, z + 8, 'rope', NL));
  const barrel = (s, x, y, m = 'oak') => s.push(cyl(x, y, .2, 0, 12, m), cyl(x, y, .21, 3, 4, 'iron', NL), cyl(x, y, .21, 9, 10, 'iron', NL));
  const crate = (s, x, y, z = 0, k = .42) => s.push(box(x, y, z, x + k, y + k, z + k*15, 'wood'), box(x + .04, y + k - .01, z + 1, x + k - .04, y + k + .01, z + k*15 - 1, 'oak', NL));
  const TR = {};
  /* the apothecary: a tall gable to the street over its bow window (bottles of every colour on its shelves, herbs drying
     under the pentice), the house behind, and a physic garden walled from the street in neat beds */
  TR.apothecary = (C, o, w, d, v, st) => { const s = [], hi = Math.max(2, st), gw = Math.min(4, Math.max(2.6, w*.46)), gd = Math.min(d - 1.2, Math.max(3.2, d*.6)), fa = frontAt(w, w*.3), left = fa < w/2, g0 = left ? 0 : w - gw, g1 = g0 + gw;
    range(s, 0, 0, w, d - gd, Math.max(1, hi - 1), 'x', C); range(s, g0, d - gd, g1, d, hi, 'y', C, {arch: true});
    if (!X.back){ const bx0 = g0 + .3, bx1 = g1 - .3, bxa = freeA(bx0, bx0 + 1.6) ? bx0 : bx1 - 1.6, bxb = bxa + 1.6;      // (the bow window beside its door; none on a back wall)
    s.push(box(bxa, d, 3, bxb, d + .34, 20, C.wall), box(bxa + .08, d + .33, 6, bxb - .08, d + .35, 18, 'glass', {noLine: true, glass: true}), box(bxa - .04, d, 20, bxb + .04, d + .4, 21.5, C.trim));
    for (const [z, k0] of [[6.5, 0], [12, 2]]){ s.push(box(bxa + .1, d + .3, z - .6, bxb - .1, d + .37, z, 'oak', NL)); for (let i = 0; i < 6; i++){ const x = bxa + .22 + i*.24; s.push(cyl(x, d + .335, .05, z, z + 3.2 + (i % 3), BOTTLE[(i + k0 + v) % BOTTLE.length], {noLine: true, glass: true})); } }
    s.push(pent(bxa - .1, d, bxb + .1, d + .62, 27, 22.5, 'y', C.roof));
    for (let x = bxa; x < bxb; x += .2) s.push(box(x, d + .48, 18.5 - ((x*7 | 0) % 2)*1.5, x + .07, d + .55, 22, ((x*10) | 0) % 3 ? 'leaf' : 'straw', NL));      /* (herbs hung to dry) */
    sign(s, left ? g1 - .2 : g0 + .2, d + .05, 52, C); s.push(cyl(left ? g1 - .2 : g0 + .2, d + .45, .13, 33, 37, 'bronze'), rod([left ? g1 - .2 : g0 + .2, d + .45, 35], [left ? g1 - .1 : g0 + .3, d + .45, 41], .7, 'wood', NL)); }      /* (a mortar and pestle hung under the sign) */
    const r0 = left ? g1 : 0, r1 = left ? w : g0; if (r1 - r0 > 1.2){ const y0 = d - gd + .2;      /* the physic garden */
      s.push(box(r0, y0, 0, r1, d - .05, .8, 'earth', {noShadow: true, noLine: true})); const gate = left ? r0 + .2 : r1 - .9;
      for (const [a0, a1] of [[r0, gate], [gate + .7, r1]]) if (a1 - a0 > .1) s.push(box(a0, d - .25, 0, a1, d - .05, 9, C.base), box(a0 - .02, d - .27, 9, a1 + .02, d - .03, 10.5, C.trim));
      s.push(box(left ? r1 - .2 : r0, y0, 0, left ? r1 : r0 + .2, d - .05, 9, C.base));
      let k = 0; for (let y = y0 + .45; y < d - .55; y += .7, k++){ s.push(box(r0 + .25, y - .2, .8, r1 - .25, y + .2, 2, 'earth', NL)); for (let x = r0 + .45; x < r1 - .35; x += .34) s.push(ell(x, y, 4, .13, .13, 2.6 + ((x*13 + k) | 0) % 2, ['leaf', 'hedge', 'blossom', 'leaf', 'flowers'][(k + v) % 5], NL)); }
      s.push(box(r0 + (r1 - r0)/2 - .05, d - gd + .5, 0, r0 + (r1 - r0)/2 + .05, d - gd + .6, 16, 'wood', NL), rod([r0 + .3, d - gd + .55, 15], [r1 - .3, d - gd + .55, 15], .5, 'wood', NL)); }      /* (a drying line across the garden's back) */
    chimney(s, left ? w - .8 : .4, .4, SZ, SZ*hi, C); doors(s, C, w, d); return s; };
  TR.herbhouse = (C, o, w, d, v, st) => { const s = TR.apothecary(C, o, w, d, v, st), x0 = frontAt(w, w*.3) < w/2 ? Math.min(w - 2.2, Math.max(2.8, w*.46)) + .3 : .3;      /* (the herbalist's: a glass lean-to over the garden's back bed) */
    s.push(box(x0, d - 1.6, 0, x0 + 1.9, d - 1.0, 14, 'glass', {glass: true}), box(x0 - .03, d - 1.63, 14, x0 + 1.93, d - .97, 15, 'wood', NL)); return s; };
  /* the bakery: its house along the street, the let-down shutter heaped with loaves, a brick oven dome built out at its
     end with its own short stack and a glow in its mouth, sacks of flour at the door, a woodpile for the oven */
  TR.bakery = (C, o, w, d, v, st) => { const s = [], hi = Math.max(1, st), ow = Math.min(2.2, w*.25), fd = Math.min(4, d*.55), rx = w - ow;
    range(s, 0, d - fd, rx, d, hi, 'x', C, {arch: true}); range(s, 0, 0, Math.min(rx, w*.55), d - fd, Math.max(1, hi - 1), 'y', C);
    const ox = rx + ow/2, oy = d - 1.15; s.push(box(rx, d - 2.3, 0, w, d, 1, 'stone', {noShadow: true, noLine: true}), box(rx + .1, oy - .85, 0, w - .1, oy + .85, 6, 'brick'), ell(ox, oy, 12, ow/2 - .1, .82, 9, 'brick'), ell(ox, oy, 12, ow/2 - .18, .74, 7.5, 'clay', NL));
    s.push(box(ox - .3, oy + .7, 6, ox + .3, oy + .86, 12, 'brick'), box(ox - .2, oy + .85, 6.5, ox + .2, oy + .88, 11, 'ember', {noLine: true, noShadow: true, glass: true}));      /* (the oven's mouth, glowing) */
    chimney(s, ox - .19, oy - .6, 12, 30, C); X.furnAt = [ox, oy + .9, 8];
    for (let y = Math.max(.3, d - 4.2), j = 0; y < d - 2.5; y += .2, j++) for (let k = 0; k < 4 - (j % 2); k++) s.push(rod([rx + .35 + k*.05, y, 2.4 + k*2.6], [w - .35 - (j % 3)*.08, y, 2.4 + k*2.6], 2.4, (j + k) % 3 ? 'wood' : 'oak', NL));      /* (the oven's wood, stacked by the oven, not a deck of it) */
    if (!X.back) for (let x = .35; x < rx - .9; x += 1.5){ if (!freeA(x, x + 1.2)) continue; s.push(box(x, d, 7, x + 1.2, d + .42, 8.5, C.frame), box(x + .02, d - .01, 9, x + 1.18, d + .02, 21, 'dark', {noLine: true}));
      for (let i = 0; i < 4; i++) s.push(ell(x + .2 + i*.27, d + .2, 9.6, .12, .1, 1.6, 'bread', NL)); s.push(ell(x + .6, d + .3, 10.4, .1, .08, 1.3, 'bread', NL)); }
    if (!X.back){ const fa = frontAt(w, rx/2); for (const dx of [-.75, .7]) sack(s, Math.max(.2, Math.min(rx - .2, fa + dx)), d + .2); }
    doors(s, C, w, d); return s; };
  /* the trader's warehouse: its gables to the street, loft doors up each one under a hoist beam with a bale on its rope,
     the ground left open as a yard along the street for crates, barrels, sacks and a handcart */
  TR.tradepost = (C, o, w, d, v, st) => { const s = [], hi = Math.max(2, st), yd = Math.min(1.4, d*.18), D = d - yd;
    range(s, 0, 0, w, D, hi, 'y', C, {noWin: false}); s.push(box(0, D, 0, w, d, 1, 'stone', {noShadow: true, noLine: true}));
    const k = Math.ceil(w/3.5), gwid = w/k; for (let i = 0; i < k; i++){ const cx = gwid*(i + .5); if (i === (v % k) || k === 1){
        for (let f = 1; f < hi; f++) s.push(box(cx - .3, D - .01, f*SZ + 2, cx + .3, D + .03, f*SZ + 20, 'dark', {noLine: true}), box(cx - .34, D, f*SZ + 1, cx + .34, D + .09, f*SZ + 2, C.trim));
        const zb = hi*SZ + 10; s.push(rod([cx, D - .2, zb], [cx, D + .8, zb], 1.2, 'oak'), rod([cx, D + .72, zb], [cx, D + .72, zb - 18], .4, 'rope', NL), box(cx - .2, D + .52, zb - 26, cx + .2, D + .92, zb - 18, 'wood'), rod([cx - .2, D + .72, zb - 24], [cx + .2, D + .72, zb - 24], .5, 'rope', NL)); } }      /* (a hoist and its bale) */
    let x = .3; const pal = ['c', 'b', 's', 'c', 'b', 's', 's', 'c'];
    for (let i = 0; x < w - .5; i++, x += .62){ if (!freeA(x - .2, x + .7)){ x += .3; continue; } const t = pal[(i + v) % pal.length];
      if (t === 'c'){ crate(s, x, D + .25); if ((i + v) % 3 === 0) crate(s, x + .05, D + .3, 6.3, .34); } else if (t === 'b') barrel(s, x + .2, D + .55, i % 2 ? 'oak' : 'black'); else sack(s, x + .2, D + .6); }
    doors(s, C, w, D, .9, 26); return s; };
  TR.store = TR.tradepost;      // (the market is the square's own hall, kept as it was)
  /* the tailor: a jettied front of wide windows under a striped awning, a dress form either side of the door, bolts of cloth
     on a slanted table */
  TR.tailor = (C, o, w, d, v, st) => { const s = [], hi = Math.max(2, st), A = AWN[v % AWN.length];
    range(s, 0, 0, w, d, hi, 'x', C, {arch: !X.back});
    if (X.back){ for (let x = .3, i = 0; x < w - .4; x += .42, i++) s.push(box(x, d + .3, 8 - (i % 3), x + .32, d + .33, 15, ['crimson', 'navy', 'saffron', 'teal', 'cpurple', 'olive', 'ccream'][(i + v) % 7], NL));      /* (a back wall: the dyed lengths hung out to dry on a line, not a shop front) */
      s.push(rod([.15, d + .31, 15.5], [w - .15, d + .31, 15.5], .4, 'rope', NL), rod([.15, d + .31, .6], [.15, d + .31, 16], .6, 'wood', NL), rod([w - .15, d + .31, .6], [w - .15, d + .31, 16], .6, 'wood', NL)); doors(s, C, w, d); return s; }
    for (let x = .3; x < w - 1; x += 1.25){ if (!freeA(x, x + 1)) continue; s.push(box(x, d - .01, 4, x + 1, d + .02, 21, 'glass', {noLine: true, glass: true}), box(x - .04, d, 3, x + 1.04, d + .1, 4, C.trim));
      for (let m = 0; m < 3; m++) s.push(box(x + .12 + m*.3, d + .02, 5 + m, x + .32 + m*.3, d + .05, 16 - m, ['crimson', 'navy', 'saffron', 'teal', 'cpurple', 'olive'][(m + v + (x | 0)) % 6], NL)); }      /* (cloth hung in the window) */
    for (let x = 0, i = 0; x < w - .05; x += .34, i++){ const m = A[i % 2], x1 = Math.min(w, x + .34);      /* (the striped awning, sloping out) */
      s.push(box(x, d + .02, 23.5, x1, d + .25, 25, m, NL), box(x, d + .25, 22, x1, d + .5, 23.5, m, NL), box(x, d + .5, 20.5, x1, d + .72, 22, m, NL), box(x, d + .68, 17.5 + (i % 2), x1, d + .74, 20.5, m, NL)); }
    const fa = frontAt(w, w/2); for (const dx of [-.55, .55]){ const fx = Math.max(.3, Math.min(w - .3, fa + dx)), col = A[0];      /* (dress forms) */
      s.push(rod([fx, d + .3, .6], [fx, d + .3, 6], .6, 'wood', NL), cone(fx, d + .3, .19, .1, 5, 13, col), cone(fx, d + .3, .1, .14, 13, 17, col), sph(fx, d + .3, 19, 1.6, 'cream', NL)); }
    { const tx = fa < w/2 ? Math.min(w - 1.6, fa + 1.1) : Math.max(.2, fa - 2.4); if (freeA(tx, tx + 1.3)){ s.push(box(tx, d + .12, 0, tx + .08, d + .2, 7, 'wood', NL), box(tx + 1.22, d + .12, 0, tx + 1.3, d + .2, 7, 'wood', NL), box(tx, d + .1, 7, tx + 1.3, d + .55, 8, 'oak'));
      for (let i = 0; i < 6; i++) s.push(rod([tx + .12 + i*.2, d + .15, 9], [tx + .12 + i*.2, d + .5, 9], 2.2, ['crimson', 'navy', 'saffron', 'ccream', 'teal', 'olive', 'cpurple'][(i + v) % 7], NL)); } }      /* (bolts of cloth on the table) */
    sign(s, fa < w/2 ? Math.min(w - .2, fa + .7) : Math.max(.2, fa - .7), d + .2, 50, C); doors(s, C, w, d); return s; };
  /* the jeweller: dressed stone, never timber; arched display windows framed in gilt behind iron bars, a gilt band over
     the ground floor, an oriel above the door, stone steps up to it */
  TR.jeweller = (C, o, w, d, v, st) => { const s = [], hi = Math.max(2, st), St = Object.assign({}, C, {wall: C.base === 'stone' ? 'pale' : C.base, frame: null}), fa = frontAt(w, w/2);
    range(s, 0, 0, w, d, hi, 'x', St, {arch: !X.back}); if (X.back){ chimney(s, w - .7, .3, SZ, SZ*hi, St); doors(s, St, w, d); return s; }      /* (its back: plain dressed stone) */
    for (let x = .35; x < w - .8; x += 1.05){ if (!freeA(x, x + .7)) continue; s.push(box(x, d - .01, 5, x + .7, d + .02, 17, 'glass', {noLine: true, glass: true}), cyl(x + .35, d - .01, .35, 15, 21, 'glass', {noLine: true, glass: true}), box(x - .07, d, 4, x + .77, d + .1, 5, 'gold'), box(x - .07, d, 5, x, d + .08, 19, 'gold', NL), box(x + .7, d, 5, x + .77, d + .08, 19, 'gold', NL));
      for (let b = x + .12; b < x + .68; b += .14) s.push(box(b, d + .07, 5, b + .03, d + .1, 19, 'iron', NL));
      for (let i = 0; i < 3; i++) s.push(sph(x + .18 + i*.17, d + .04, 7.5, .9, ['gold', 'glint', 'bronze'][(i + v) % 3], NL)); }
    s.push(box(0, d, SZ - 4, w, d + .12, SZ - 2.2, 'gold', NL), box(-.02, d, SZ - 2.2, w + .02, d + .16, SZ, St.trim));
    s.push(box(fa - .45, d + .1, SZ + 6, fa + .45, d + .55, SZ + 22, St.wall), box(fa - .35, d + .54, SZ + 9, fa + .35, d + .56, SZ + 20, 'lampglass', {noLine: true, glass: true}), box(fa - .5, d + .08, SZ + 22, fa + .5, d + .6, SZ + 24, 'gold', NL), box(fa - .5, d + .08, SZ + 3, fa + .5, d + .6, SZ + 6, St.trim));      /* (the oriel) */
    for (let k = 0; k < 2; k++) s.push(box(fa - .45 - k*.08, d + .05 + (1 - k)*.2, 0, fa + .45 + k*.08, d + .25 + (1 - k)*.2, 1.5 + (1 - k)*1.5, 'stone'));      /* (the steps) */
    chimney(s, w - .7, .3, SZ, SZ*hi, St); doors(s, St, w, d); return s; };
  /* the weaponsmith (arms): a pentice along the street over racks of spears and pikes, shields hung under the eaves, a
     straw butt with its target for trying a bow */
  TR.arms = (C, o, w, d, v, st) => { const s = [], hi = Math.max(1, st), pd = .7, D = d - pd;
    range(s, 0, 0, w, D, hi, 'x', C); s.push(box(0, D, 0, w, d, 1, 'stone', {noShadow: true, noLine: true}), pent(-.05, D, w + .05, d + .05, 30, 21, 'y', C.roof));
    for (let x = .2; x <= w - .1; x += 2) s.push(box(Math.min(x, w - .12), d - .08, 0, Math.min(x, w - .12) + .1, d + .02, 21, C.frame));
    let i = 0; for (let x = .35; x < w - .5; x += 1.6, i++){ if (!freeA(x - .1, x + 1.1)) continue;
      if (i % 2 === 0){ s.push(box(x, D + .1, 2, x + 1, D + .18, 3, 'oak', NL), box(x, D + .1, 14, x + 1, D + .18, 15, 'oak', NL)); for (let u = x + .1; u < x + 1; u += .16) s.push(rod([u, D + .15, 1], [u, D + .2, 27], .45, 'wood', NL), cone(u, D + .2, .045, .005, 27, 31, 'iron', NL)); }      /* (a rack of spears) */
      else { s.push(box(x, D + .1, 2, x + 1, D + .18, 3, 'oak', NL)); for (let u = x + .15; u < x + 1; u += .25) s.push(rod([u, D + .15, 2], [u + .02, D + .2, 18], .5, 'iron', NL), box(u - .08, D + .14, 15.5, u + .1, D + .2, 16.5, 'bronze', NL)); } }      /* (swords stood hilt up) */
    for (let x = .45, k = 0; x < w - .3; x += .7, k++) s.push(box(x - .2, D + .01, 18, x + .2, D + .06, 25, ['crimson', 'navy', 'saffron', 'teal'][(k + v) % 4], NL), sph(x, D + .07, 21.5, 1, 'iron', NL));      /* (shields under the eaves) */
    doors(s, C, w, D); return s; };
  /* the armourer: a stone front, harness on its stands either side of the door, an iron-bound door, a sooted stack */
  TR.armoury = (C, o, w, d, v, st) => { const s = [], hi = Math.max(2, st), St = Object.assign({}, C, {wall: C.base, frame: null}), fa = frontAt(w, w/2);
    range(s, 0, 0, w, d - .5, hi, 'x', St); s.push(box(0, d - .5, 0, w, d, 1, 'stone', {noShadow: true, noLine: true}));
    if (!X.back) for (const dx of [-.85, .85]){ const fx = Math.max(.3, Math.min(w - .3, fa + dx)), y = d - .2;      /* (a suit of harness on its stand) */
      s.push(box(fx - .12, y - .12, 0, fx + .12, y + .12, 1.2, 'oak', NL), rod([fx, y, 1], [fx, y, 20], .6, 'oak', NL), cone(fx - .07, y, .06, .05, 2, 9, 'steel', NL), cone(fx + .07, y, .06, .05, 2, 9, 'steel', NL), cone(fx, y, .15, .2, 9, 17, 'steel'), ell(fx - .2, y, 16, .09, .09, 1.6, 'steel', NL), ell(fx + .2, y, 16, .09, .09, 1.6, 'steel', NL), sph(fx, y, 19.5, 2.2, 'steel'), box(fx - .07, y + .14, 19, fx + .07, y + .17, 19.8, 'dark', NL)); }
    for (let x = .5, k = 0; x < w - .3; x += .9, k++) s.push(box(x - .22, d - .5, SZ + 3, x + .22, d - .45, SZ + 11, k % 2 ? 'steel' : ['crimson', 'navy'][v % 2], NL), sph(x, d - .44, SZ + 7, 1.1, 'iron', NL));
    for (const q of X.doors) if (q.side === 'A') for (const z of [5, 12, 19]) s.push(box(q.at - .26, d - .52, z, q.at + .26, d - .47, z + 1.2, 'iron', NL));
    chimney(s, .4, .3, SZ, SZ*hi + 4, St); X.soot.push([.6, .5]); doors(s, St, w, d - .5); return s; };
  /* the chandler: coils of rope, lanterns hung along the front, a tar barrel or two */
  TR.chandlery = (C, o, w, d, v, st) => { const s = [], hi = Math.max(1, st); range(s, 0, 0, w, d - .6, hi, 'x', C); s.push(box(0, d - .6, 0, w, d, 1, 'stone', {noShadow: true, noLine: true}), pent(-.05, d - .6, w + .05, d + .05, 28, 21, 'y', C.roof));
    for (let x = .4, i = 0; x < w - .3; x += .55, i++){ if (!freeA(x - .2, x + .3)) continue; if (i % 3 === 0) barrel(s, x, d - .25, 'black'); else for (let k = 0; k < 3; k++) s.push(cyl(x, d - .3, .2 - k*.02, k*2.2, k*2.2 + 2, 'rope', NL));
      s.push(rod([x, d - .1, 21], [x, d - .1, 18], .3, 'iron', NL), box(x - .07, d - .17, 13.5, x + .07, d - .03, 18, 'lampglass', {noLine: true, glass: true}), box(x - .09, d - .19, 18, x + .09, d - .01, 19, 'iron', NL)); }
    doors(s, C, w, d - .6); return s; };
  // a temple: a nave down its length with lower aisles, buttresses and tall windows; A a tower with a spire at its front; B a round apse to the street and a squat crossing tower
  M.temple = (C, o, w, d) => { const s = [], ax = w > d ? 'x' : 'y', L = ax === 'x' ? w : d, S = ax === 'x' ? d : w;      /* (the nave down the footprint's longer way) */
    const at = (u0, v0, u1, v1) => ax === 'y' ? [v0, u0, v1, u1] : [u0, v0, u1, v1], bx = (u0, v0, z0, u1, v1, z1, m, q) => { const [x0, y0, x1, y1] = at(u0, v0, u1, v1); return box(x0, y0, z0, x1, y1, z1, m, q); };
    const nw = Math.min(5.4, S*.48), al = Math.min(2.2, (S - nw)/2), nv = (S - nw)/2, top = 70, ne = o === 'A' ? L : L - nw/2, R = top + pitch(nw/2, C);
    { const [x0, y0, x1, y1] = at(0, nv, ne, nv + nw); s.push(box(x0, y0, 0, x1, y1, top, C.base)); roofOn(s, x0 - .08, y0 - .08, x1 + .08, y1 + .08, top, R, ax, Object.assign({}, C, {gend: C.base, frame: null})); }
    { const [fx, fy] = at(ne*.55, nv + nw/2), RR = top + pitch(nw/2, C); s.push(box(fx - .3, fy - .3, RR - 14, fx + .3, fy + .3, RR + 8, C.base), ...steeple(fx, fy, .42, RR + 8, RR + 34, C.roof)); }      /* (a slender fleche over the nave's middle, its ridge never one unbroken line) */
    for (const [v0, v1, out] of [[nv - al, nv, false], [nv + nw, nv + nw + al, true]]){ const [x0, y0, x1, y1] = at(0, v0, ne, v1); s.push(box(x0, y0, 0, x1, y1, 40, C.base)); if (!out){ roofOn(s, x0, y0, x1, y1, 38, 50, ax, Object.assign({}, C, {gend: C.base, dragon: false})); continue; }
      s.push(pent(x0, y0, x1, y1, 52, 38, ax === 'x' ? 'y' : 'x', C.roof)); }      /* (each aisle's end in wall: it was the roof's own stuff, as if it had been sawn off) */
    for (const [v0, v1] of [[0, nv - al], [nv + nw + al, S]]) if (v1 - v0 > .6){ const [x0, y0, x1, y1] = at(0, v0, ne, v1); range(s, x0, y0, x1, y1, 1, ax, C); }      /* (a wide footprint's chapels and vestry either side, low) */
    for (let u = .8; u < ne - .5; u += 1.6){ const v = nv + nw + al; s.push(bx(u, v, 0, u + .26, v + .3, 34, C.base)); const [gx0, gy0, gx1, gy1] = at(u + .5, nv + nw - .01, u + .8, nv + nw + .02); s.push(box(gx0, gy0, 46, gx1, gy1, 66, 'lampglass', {noLine: true, glass: true})); }
    if (o === 'A'){ const tc = nv + nw/2, tw = Math.min(1.3, nw/2), [x0, y0, x1, y1] = at(L - 2*tw, tc - tw, L, tc + tw), cx = (x0 + x1)/2, cy = (y0 + y1)/2; s.push(box(x0, y0, 0, x1, y1, 130, C.base));
      for (const z of [84, 108]) s.push(ax === 'y' ? box(cx - .3, y1 - .02, z, cx + .3, y1 + .02, z + 16, 'dark', {noLine: true}) : box(x1 - .02, cy - .3, z, x1 + .02, cy + .3, z + 16, 'dark', {noLine: true}));
      s.push(...spire4(cx, cy, tw + .3, 128, 220, C)); }
    else { const [cx, cy] = ax === 'y' ? [nv + nw/2, ne] : [ne, nv + nw/2]; s.push(bx(ne, 0, 0, L, S, 1, 'stone', {noShadow: true, noLine: true}));      /* (the plot either side of the round end paved, as a shop's yard is: it lay bare and dark) */
      s.push(cyl(cx, cy, nw/2 - .02, 0, 62, C.base), ...steeple(cx, cy, nw/2 + .1, 62, 92, C.roof)); const [tx, ty] = ax === 'y' ? [nv + nw/2, ne*.4 + 1.4] : [ne*.4 + 1.4, nv + nw/2]; s.push(box(tx - 1.4, ty - 1.4, top - 4, tx + 1.4, ty + 1.4, top + 34, C.base)); tower(s, tx, ty, .01, top + 34, top + 34, C, false); }
    { const ch = S - (nv + nw + al) > .6, v = ch ? S : nv + nw + al, zt = ch ? 22 : 32, cols = ['cblue', 'cred', 'gold'];      /* (on the outermost wall: the chapels' when they stand in front of the aisle) */      /* (stained glass: tall lancets between the buttresses, each in leaded colours, its pointed head) */
      for (let u = .8; u < ne - .9; u += 1.6){ const a = u + .55, [x0, y0, x1, y1] = at(a, v - .02, a + .42, v + .03); s.push(box(x0, y0, 6, x1, y1, zt, 'dark', NL));
        for (let k = 0; k < 3; k++){ const [p0, q0, p1, q1] = at(a + .04 + k*.12, v + .02, a + .14 + k*.12, v + .035); s.push(box(p0, q0, 8, p1, q1, zt - 3, cols[(k + Math.round(u)) % 3], {noLine: true, glass: true})); } }
      const [ex, ey] = ax === 'y' ? [nv + nw/2, ne] : [ne, nv + nw/2], EW = nw*.36;
      { const fb = (a0, a1, z0, z1, m, q) => ax === 'y' ? box(ex + a0, ey - .02, z0, ex + a1, ey + .03, z1, m, q) : box(ex - .02, ey + a0, z0, ex + .03, ey + a1, z1, m, q);      /* (the great window in its end: three tall leaded lights under one dressed head) */
        s.push(fb(-EW/2 - .08, EW/2 + .08, 41, 74, C.trim)); for (let k = 0; k < 3; k++){ const a = -EW/2 + k*EW/3; s.push(fb(a + .03, a + EW/3 - .03, 44, 68 + (k === 1 ? 3 : 0), 'dark', NL), fb(a + .06, a + EW/3 - .06, 46, 66 + (k === 1 ? 3 : 0), cols[k], {noLine: true, glass: true})); } } }
    doors(s, C, w, d, .8, 30);
    for (const q of X.doors){ const a = q.at, ry = 7.8, r = (p, e) => q.side === 'A' ? [a, d + e, p] : [w + e, a, p]; s.push(rod(r(30, .02), r(30, .1), ry + 2, C.trim), rod(r(30, .03), r(30, .11), ry, 'dark', NL)); }      /* (the door's round head in its voussoirs) */
    return s; };
  // a guildhall: A the great hall raised on an open arcade (the market under it), a clock gable to the street; B a stone hall with a stepped gable to the street and a corner turret
  M.guildhall = (C, o, w, d) => { const s = [];
    if (o === 'A'){ const fd = Math.min(4, d*.45), f = range(s, 0, d - fd, w, d, 2, 'x', C, {arch: true}); arcade(s, 0, w, d, SZ, C); if (d - fd > 1) range(s, 0, 0, w, d - fd, 3, 'x', C);      /* (the hall over its open arcade on the street, the house behind) */
      const cg = Math.min(2.6, w*.3), cx = w/2 - cg/2, c = range(s, cx, Math.max(0, d - fd - 1.2), cx + cg, d, 3, 'y', C); s.push(cyl(cx + cg/2, d + .02, .34, 2*SZ + 6, 2*SZ + 16, 'cream'), cyl(cx + cg/2, d + .03, .06, 2*SZ + 10, 2*SZ + 12, 'iron'));      /* (the clock gable to the street) */
      chimney(s, .6, .5, f.top, f.R + 10, C); chimney(s, w - 1, .5, f.top, f.R + 10, C); }
    else { const k = Math.ceil(w/5), sw = w/k;      /* (a row of stepped gables to the street, each hall its own roof, never one great one) */
      for (let i = 0; i < k; i++){ const x0 = i*sw, x1 = x0 + sw, last = i === k - 1, R = 84 + pitch(sw/2); s.push(box(x0, 0, 0, x1, d, 84, C.base)); windows(s, x0, 0, x1, d, 12, C, {h: 16, noSide: !last}); windows(s, x0, 0, x1, d, 50, C, {h: 18, noSide: !last}); roofOn(s, x0 - .04, -.04, x1 + .04, d + .04, 84, R, 'y', Object.assign({}, C, {gend: C.base, frame: null}));
        for (let q = 0; q < 6; q++) s.push(box(x0 + q*sw/12 - .04, d - .06, 84 + q*(R - 84)/6, x1 - q*sw/12 + .04, d + .12, 84 + (q + .7)*(R - 84)/6, C.base)); }
      tower(s, w - .7, d - .7, .7, 110, 160, C); }
    doors(s, C, w, d, .8, 32); return s; };
  // the Guild Quarter's great hall (the design's own mockups; the court waits on the hall's rooms, part 2)
  /* the north's longhouse: one low hall down its length on a stone footing, its ridges side by side, a porch to the street */
  M.longhouse = (C, o, w, d) => { const s = [], ax = w >= d ? 'x' : 'y'; range(s, 0, 0, w, d, 1, ax, C, {lit: true}); const fa = frontAt(w, w/2); s.push(box(fa - .6, d - .1, 0, fa + .6, d + .6, 22, C.wall)); roofOn(s, fa - .7, d - .1, fa + .7, d + .7, 22, 22 + pitch(.7, C), 'y', C); chimney(s, w*.3, d*.4, SZ - 4, SZ + pitch(d/4, C), C); doors(s, C, w, d); return s; };
  M.greathall = (C, o, w, d) => { const s = [], hd = Math.min(7, d*.45), top = 84, R = top + pitch(hd/2), ww = Math.min(4, w*.22);
    s.push(box(0, 0, 0, w, hd, top, C.base)); roofOn(s, -.1, -.1, w + .1, hd + .1, top, R, 'x', Object.assign({}, C, {gend: C.base, frame: null}));
    for (let x = ww + .6; x < w - ww - .4; x += 1.6){ s.push(box(x, hd, 0, x + .3, hd + .5, 64, C.base)); s.push(box(x + .6, hd - .01, 20, x + 1.05, hd + .02, 72, 'lampglass', {noLine: true, glass: true})); }
    const lx = w/2 - .5; s.push(box(lx, hd/2 - .5, R - 12, lx + 1, hd/2 + .5, R + 12, C.wall), gable(lx - .1, hd/2 - .6, lx + 1.1, hd/2 + .6, R + 12, R + 26, 'x', C.roof));
    range(s, 0, hd, ww, d, 2, 'y', C, {lit: true}); range(s, w - ww, hd, w, d, 3, 'y', C, {lit: true}); chimney(s, w - ww + .5, hd + 1, 60, 110, C);
    if (o === 'A'){ s.push(box(ww, d - .4, 0, w - ww, d, 24, C.base)); for (let x = ww; x < w - ww; x += .42) s.push(box(x, d - .4, 24, x + .26, d, 30, C.base));
      const gx = w/2 - 1.6; s.push(box(gx, d - 1.6, 0, gx + 3.2, d + .4, 130, C.base)); for (let x = gx; x < gx + 3.2; x += .42) s.push(box(x, d + .32, 130, x + .26, d + .46, 140, C.base)); s.push(box(gx + .9, d + .38, 0, gx + 2.3, d + .42, 46, 'dark', {noLine: true})); windows(s, gx, d - 1.6, gx + 3.2, d + .4, 70, C, {h: 12, step: 1.2}); }
    else { const px = w/2 - 1.6; s.push(box(px, hd, 0, px + 3.2, hd + 2.4, 70, C.base), gable(px - .1, hd, px + 3.3, hd + 2.5, 70, 70 + pitch(1.65), 'y', C.roof)); tower(s, ww + .2, hd + .3, 1, 124, 190, C); tower(s, w - ww - .2, hd + .3, 1, 124, 190, C);
      for (let x = ww + .8; x < w - ww - .8; x += 2.2) if (Math.abs(x + .6 - w/2) > 2.4) s.push(cyl(x + .6, d - 1.2, .7, 0, 8, 'turf')); }
    return s; };
  /* the roof forms on their own (the sample sheet's strip, tools/roofsheet.cjs): hipped, half-hipped, cross-gabled, a
     jettied gable to the street, dormers, a catslide over an outshot, a broken ridgeline with its stacks */
  M.form = (C, o, w, d) => { const s = [];
    if (o === 'hip') range(s, 0, 0, w, d, 2, 'x', C, {h0: 1, h1: 1, street: false});
    else if (o === 'halfhip') range(s, 0, 0, w, d, 2, 'x', C, {h0: .42, h1: .42, street: false});
    else if (o === 'cross') range(s, 0, 0, w, d, 2, 'x', C, {h0: 0, h1: 0, cross: true});
    else if (o === 'dormers') range(s, 0, 0, w, d, 2, 'x', C, {h0: 0, h1: 0, dorm: true});
    else if (o === 'jetty') range(s, 0, 0, w, d, 3, 'y', Object.assign({}, C, {jetty: true}), {h0: 0, h1: 0});
    else if (o === 'catslide'){ const mw = w*.62, r = range(s, 0, 0, mw, d, 2, 'y', C, {h0: 0, h1: 0}), sl = (r.R - r.top)/(mw/2*K), drop = sl*(w - mw)*K, zl = r.top - drop;      /* (its roof run on down over a low outshot at the side, the same slope) */
      s.push(box(mw, .3, 0, w, d - .3, zl, C.base)); windows(s, mw, .3, w, d - .3, Math.max(4, zl - 14), C, {h: 7, step: 1.1}); s.push(pent(mw, .2, w + .1, d - .2, r.top, zl, 'x', C.roof)); }
    else { let x = 0; [3, 2.6, 3.4].forEach((sw, i) => { const r = range(s, x, 0, x + sw, d, 2 + (i === 1 ? 1 : 0), 'x', C, {seg: true, pf: [1, .9, 1.1][i], h0: 0, h1: 0, street: false}); chimney(s, x + sw - .5, d/2 - .2, r.top, r.R + 2, C); x += sw; }); }      /* (broken: each house its own ridge, a stack at each party wall) */
    doors(s, C, w, d); return s; };
  // a fen home: each its own ridge height and turn and an eyebrow over the door; B with its timber frame, a porch and a lean-to
  M.fenhome = (C, o, w, d, v) => { const s = [], h = 22 + (v % 3)*5, ax = v % 2 ? 'x' : 'y', ww = w - .3 - (v % 2)*.4, dd = d - .3;
    s.push(box(0, 0, 0, ww, dd, h, C.wall)); if (o === 'B') frame(s, 0, 0, ww, dd, 0, h, C); windows(s, 0, 0, ww, dd, 8, C, {h: 7, step: 1.2});
    const R = h + pitch((ax === 'x' ? dd : ww)/2 + .2) + (v % 2)*6; s.push(gable(-.2, -.2, ww + .2, dd + .2, h - 5, R, ax, C.roof)); const fa = frontAt(w, .7); s.push(gable(fa - .5, dd - .2, fa + .5, dd + .3, h - 2, h + 7, 'y', C.roof));
    if (o === 'B' && w - ww > .2){ s.push(box(ww, .4, 0, w, dd - .4, 16, C.frame), pent(ww, .3, w, dd - .3, 20, 13, 'x', C.roof)); } chimney(s, ax === 'x' ? ww - .7 : .4, .3, h, R - 5, C);
    doors(s, C, ww, dd, .4, 18); return s; };
  { const HM = homeModels({box, cyl, cone, rod, ell, K, SZ, NL, hh, X: () => X, range, roofOn, gable, pent, pitch, windows, light, frame, chimney, doors, tower, frontAt}); M.home = (C, o, w, d, v, st) => HM[o](C, w, d, v, st); }      /* (each home's own form, view/homeart.js) */
  /* the Guild Quarter (R10b, the main session, 1 Dec: "the Quarter's buildings too, through the same composer"), view only:
     the great hall as ranges (an aisled hall, its nave's ridge broken by louvres, a clerestory of tall traceried lights,
     buttresses, the porch its own range with a cross gable, lodging ranges either side, two towers by the porch rising
     tier by tier), and every other building by its kind; X.tier its tier */
  const QMAT = {g_tavern: {roof: 'tile'}, g_stables: {roof: 'shingle'}, g_menagerie: {roof: 'shingle'}, g_chapel: {roof: 'slate', base: 'hallstone', wall: 'hallstone'}, g_staffhouse: {wall: 'whitewash'}, g_guest: {wall: 'whitewash'}, g_lodge: {wall: 'whitewash'}};      /* (the grey stone family, not one tone: warm tile, timber shingles, lead-grey slate, limewash) */
  const louvre = (s, x, y, R, C) => s.push(box(x - .6, y - .6, R - 12, x + .6, y + .6, R + 12, 'oak'), box(x - .61, y + .58, R, x + .61, y + .61, R + 9, 'dark', NL), box(x + .58, y - .61, R, x + .61, y + .61, R + 9, 'dark', NL), gable(x - .78, y - .78, x + .78, y + .78, R + 12, R + 24, 'x', C.roof));      /* (a timber louvre on the ridge, its slatted sides dark) */
  const banner = (s, x, y, z) => { const L = X.livery && hexMat ? X.livery.map(hexMat) : ['crimson', 'gold']; s.push(rod([x, y, z], [x, y, z + 26], .6, 'iron', NL), box(x + .02, y - .02, z + 12, x + .55, y + .02, z + 25, L[0], NL), box(x + .02, y - .025, z + 17, x + .55, y + .025, z + 19, L[1] || L[0], NL)); };      /* (a pennant in the guild's own livery, its band in the second colour, sim/livery.js guildCols) */
  const sqTower = (s, x, y, r, z1, C, t, grand) => { s.push(box(x - r, y - r, 0, x + r, y + r, z1, C.base), box(x - r - .05, y - r - .05, z1 - 3, x + r + .05, y + r + .05, z1, C.trim));
    if (grand){ s.push(box(x - .35, y + r - .01, z1 - 22, x + .35, y + r + .03, z1 - 8, 'pale', NL), box(x - .04, y + r + .02, z1 - 17, x + .04, y + r + .04, z1 - 12, 'dark', NL), box(x + r - .01, y - .35, z1 - 22, x + r + .03, y + .35, z1 - 8, 'pale', NL));      /* (the clock's faces) */
      s.push(...steeple(x, y, r*1.25, z1, z1 + 150, 'verdigris'), rod([x, y, z1 + 150], [x, y, z1 + 164], .6, 'iron', NL), box(x - .02, y, z1 + 158, x + .35, y + .02, z1 + 161, 'iron', NL)); return; }      /* (the Quarter's landmark: a tall copper-green spire, its vane) */
    for (let z = 22; z < z1 - 10; z += 26) s.push(box(x - .1, y + r - .01, z, x + .1, y + r + .02, z + 10, 'glass', {noLine: true, glass: true}), box(x + r - .01, y - .1, z, x + r + .02, y + .1, z + 10, 'glass', {noLine: true, glass: true}));
    if (t >= 4) s.push(...steeple(x, y, r*1.2, z1, z1 + (t >= 5 ? 70 : 44), C.roof));
    else for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [1, 0]]) s.push(box(x + a*r*.8 - .14, y + b*r*.8 - .14, z1, x + a*r*.8 + .14, y + b*r*.8 + .14, z1 + 6, C.base)); };      /* (crenels at II and III, a spire from IV) */
  M.qhall = (C0, o, w, d, v, st) => { const C = Object.assign({}, C0, {base: 'hallstone', wall: 'hallstone'}), s = [], t = X.tier || 1, ww = Math.min(6, w*.2), pd = Math.min(3.4, d*.16), fa = frontAt(w, w/2), hx0 = ww, hx1 = w - ww, hy1 = d - pd;
    range(s, 0, 0, ww, d, t >= 3 ? 2 : 1, 'y', C0); range(s, w - ww, 0, w, d, t >= 4 ? 2 : 1, 'y', C0);      /* (the lodging ranges either side, lower, each its own ridges) */
    s.push(box(hx0, hy1, 0, hx1, d, 1, 'pale', {noShadow: true, noLine: true}));      /* (the paved strip before the hall, either side of its porch: never a room's floor out of doors) */
    const nw = Math.min(6, hy1*.32), ny0 = hy1/2 - nw/2 - .6, ny1 = ny0 + nw, top = 84 + t*10, ah = top - 36, nm = (ny0 + ny1)/2, RN = top + pitch(nw/2, C);
    s.push(box(hx0, ny0, 0, hx1, ny1, top, C.base), box(hx0, 0, 0, hx1, ny0, ah, C.base), box(hx0, ny1, 0, hx1, hy1, ah, C.base));      /* (the nave and its two aisles) */
    roofOn(s, hx0 - .1, ny0 - .1, hx1 + .1, ny1 + .1, top, RN, 'x', Object.assign({}, C, {frame: null}), {h0: 0, h1: 0});
    { const k = Math.ceil((ny0 + .1)/4.5); for (let i = 0; i < k; i++){ const a0 = -.1 + (ny0 + .1)*i/k, a1 = -.1 + (ny0 + .1)*(i + 1)/k; s.push(gable(hx0, a0, hx1, a1, ah - 2, ah + pitch((a1 - a0)/2, C), 'x', C.roof)); } }      /* (the north aisle under ridges of its own, never one great roof) */
    s.push(pent(hx0, ny1, hx1, hy1 + .1, top - 6, ah - 2, 'y', C.roof));
    for (let x = hx0 + 3; x < hx1 - 2; x += 7) louvre(s, x, nm, RN, Object.assign({}, C, {roof: 'verdigris'}));      /* (copper caps, gone green, on the ridge's louvres) */
    if (t >= 3) for (const x of [hx0 + .4, hx1 - .4]) banner(s, x, ny1 + .1, top);      /* (the ridge broken by its louvres) */
    for (let x = hx0 + .7; x < hx1 - .5; x += 1.5){ s.push(box(x, ny1 - .01, ah + 3, x + .5, ny1 + .02, top - 5, 'lampglass', {noLine: true, glass: true}), box(x + .22, ny1, ah + 3, x + .28, ny1 + .03, top - 5, 'dark', NL), box(x - .05, ny1, top - 6, x + .55, ny1 + .06, top - 4, C.trim));      /* (tall traceried lights down the clerestory) */
      s.push(box(x + .75, hy1, 0, x + 1.05, hy1 + .45, ah - 8, C.base), box(x + .75, hy1, ah - 8, x + 1.05, hy1 + .25, ah, C.base)); }      /* (the aisle's buttresses, stepped) */
    windows(s, hx0, ny1, hx1, hy1, 12, C, {noSide: true, h: 12, step: 1.5});
    const pn = t >= 3 ? 2 : 1, pw = 2.4; range(s, fa - pw, hy1 - .6, fa + pw, d, pn, 'y', C, {arch: true});      /* (the porch its own range, its gable to the square) */
    if (t >= 2 && w >= 16){ const tz = top + [0, 0, 8, 26, 40, 56][Math.min(5, t)]; sqTower(s, fa - pw - 1.2, hy1 - .4, 1.05, tz, C, t); sqTower(s, fa + pw + 1.2, hy1 - .4, 1.25, tz + (t >= 4 ? 14 : 4), C, t, t >= 5); if (t >= 3) banner(s, fa - pw - 1.2, hy1 - .4, tz + (t >= 4 ? 44 : 6)); }
    chimney(s, 1.2, d*.3, SZ, SZ + pitch(ww/2, C) + 6, C); chimney(s, w - ww + 1.2, d*.6, SZ, SZ + pitch(ww/2, C) + 6, C);
    doors(s, C, w, d, .9, 30); return s; };
  M.quarter = (C0, o, w, d, v, st) => { const C = Object.assign({}, C0, !X.own && QMAT[X.svc] || {}),      /* (another country's hall keeps its own walls and roofs, X.own) */ s = [], t = X.tier || 1, n = Math.max(1, st), ax = w >= d ? 'x' : 'y', L = Math.max(w, d);
    if (o === 'row' && ax === 'x') bays(s, 0, w, 0, d, C, {min: n, max: n, seed: v});      /* (Captains' Row: a row of narrow gabled houses) */
    else if (o === 'bays'){ const r = range(s, 0, 0, w, d, n, ax, C); for (let k = 1; k < Math.min(4, L/4); k++) chimney(s, ax === 'x' ? k*w/Math.min(4, Math.ceil(L/4)) : .4, ax === 'x' ? .4 : k*d/Math.min(4, Math.ceil(L/4)), r.top - 4, r.R + 4, C); }      /* (a range in two or three steps, its stacks) */
    else if (o === 'forge'){ const fd = Math.min(3, d*.4), r = range(s, 0, 0, w, d - fd, n, 'x', C); for (let x = .2; x <= w - .1; x += Math.max(1.2, (w - .4)/Math.round(w/1.6))) s.push(box(x - .1, d - .3, 0, x + .1, d - .1, 24, 'oak'));
      X.fy = d - fd; s.push(pent(0, d - fd - .05, w, d, r.top - 6, 22, 'y', C.roof));      /* (its furnace mouth in the back wall of the open bays, X.fy) */ const sx = w*.7; s.push(box(sx, .4, 0, sx + .8, 1.2, r.R + 30, C.chim), box(sx - .06, .34, r.R + 30, sx + .86, 1.26, r.R + 33, C.trim)); X.chim.push([sx + .4, .8, r.R + 33, 1]); X.soot.push([sx + .4, .8, 1.6]); }      /* (its open bays under a lean-to, the great stack) */
    else if (o === 'tavern') range(s, 0, 0, w, d, Math.max(2, n), ax, Object.assign({}, C, {jetty: true, wall: 'plaster', frame: 'dark'}), {lit: true});      /* (jettied, timbered over its stone) */
    else if (o === 'tower'){ if (X.land !== 'quarter'){ const sb = (COUNTRIES[X.land] || COUNTRIES.heart).base; Object.assign(C, {wall: sb, base: sb, gend: sb, logs: false, dragon: false}); }      /* (a castle or manor in its country's dressed stone, never its logs or plaster) */
      const r = range(s, 0, 0, w, d, n, ax, C); sqTower(s, w - 1.15, d - 1.15, 1.05, r.top + 22 + t*6, C, t + 1); if (X.svc === 'castle') sqTower(s, .1, .1, 1.05, r.top + 34, C, t + 1); }      /* (a castle its keep at the back corner too) */      /* (its tower at the front corner) */
    else if (o === 'gallery'){ const r = range(s, 0, 0, w, d, 1, ax, C, {one: Math.min(w, d) <= 6, noWin: true}); for (let k = 1; k < L/4; k++) louvre(s, ax === 'x' ? k*4 : w/2, ax === 'x' ? d/2 : k*4, r.R, C); windows(s, 0, 0, w, d, 10, C, {h: 14, step: 1.3}); }      /* (a long gallery, high windows, its louvres) */
    else if (o === 'hall'){ const r = range(s, 0, 0, w, d, n, ax, C); for (let k = 1; k < L/5; k++) louvre(s, ax === 'x' ? k*5 : w/2, ax === 'x' ? d/2 : k*5, r.R, C); }      /* (a hall with a louvre) */
    else if (o === 'stable'){ const sd = Math.min(2, d*.35), r = range(s, 0, 0, w, d - sd, 1, 'x', C); s.push(pent(0, d - sd - .05, w, d, r.top - 4, 16, 'y', C.roof)); for (let x = .3; x < w; x += 1.1) s.push(box(x, d - .25, 0, x + .12, d - .1, 16, 'oak'), box(x + .2, d - sd + .1, 0, x + .9, d - sd + .14, 10, 'oak', NL)); }      /* (a range with its stalls open under a lean-to) */
    else { const r = range(s, 0, 0, w, d, n, ax, C); if (w >= 4 && d >= 3){ const cg = Math.min(2.2, w*.35), cx = frontAt(w, w/2) > w/2 ? .3 : w - cg - .3; range(s, cx, d*.45, cx + cg, d, n, 'y', C); } chimney(s, .4, .4, r.top - 4, r.R + 4, C); }
    doors(s, C, w, d); return s; };
  /* the solids of a kind, a country and an option on a footprint w by d: x {doors [{side, at}], v (its own variety), st (storeys), roof (a material)} */
  return (kind, land, o, w, d, x = {}) => { X = {doors: x.doors || [], chim: [], soot: [], d, land, own: !!(x.wall || x.roof), svc: x.svc, v: x.v || 0, sd: x.sd ?? (x.v || 0)*131, means: x.means || 0, cold: !!x.winter, framed: [], lits: [], wh: null, tier: x.tier || 1, livery: x.livery || null}; const C = Object.assign({}, COUNTRIES[land] || COUNTRIES.heart);
    for (const k of ['wall', 'base', 'roof']) if (x[k]) C[k] = x[k];
    if (land === 'north' && (x.v || 0) % 3 === 0) C.roof = 'turf';
    if (land === 'cinder'){ for (const k of ['wall', 'base']) if (C[k] === 'basalt' || C[k] === 'stone') C[k] = 'cinderstone'; if (C.roof !== 'thatch') C.roof = 'cindertile'; }      /* (the soot town: its own blackened stone and near-black slate, whatever the plan's stone)*/      /* (a third of the north's roofs turf over birch bark) */
    if ('winter' in x) C.snow = !!x.winter; if (x.winter && x.winter.q >= 2 && C.roof === 'turf') C.roof = 'shingle';      /* (deep under snow no green shows at a turf roof's edges) */      /* (snow on the ridges by the month, view/buildart.js winterOf; deep winter lies on every slope, md.snowcap) */      /* (the place's own walls and roofs: Saltmere's whitewash under blue and red, never one country's grey) */
    /* a trade's front faces its own street (iq-m5-403; the user, 12 Dec: "realistic asset models that don't just rely on
       single cell designs or single facing direction"): a shop whose door opens on its side street (B, +x) is built with
       that side as its front and turned onto it, so its counter, awning and sign face the street it trades on, never its
       blank end. A trade whose doors face away (onto a street behind) shows its back yard, X.back */
    X.endm = C.base;      /* (a lean-to's end is wall up to its slope, propart.js paint) */
    const tp = kind === 'shop' && TRADE.on && !!TR[x.svc] && !X.doors.some(q => q.side === 'A') && X.doors.some(q => q.side === 'B');
    X.back = kind === 'shop' && !X.doors.length;
    if (tp){ X.doors = X.doors.map(q => Object.assign({}, q, {side: q.side === 'B' ? 'A' : 'B'})); X.d = w; }
    const solids = tp ? M[kind](C, o, d, w, x.v || 0, x.st || 2).map(flipXY) : M[kind](C, o, w, d, x.v || 0, x.st || 2); if (land !== 'quarter') for (let i = solids.length - 1; i >= 0; i--) if (solids[i].gone) solids.splice(i, 1);
    if (tp){ X.doors = x.doors || []; X.d = d; for (const q of [...X.chim, ...X.soot]){ const t = q[0]; q[0] = q[1]; q[1] = t; } if (X.furnAt) X.furnAt = [X.furnAt[1], X.furnAt[0], X.furnAt[2]]; }
    if (x.retier){ const zt = Math.min(Math.max(...solids.map(q => q.bb[5])) - 10, SZ*Math.max(1, x.st || 2) + 16);      /* (a new tier going on a standing building: scaffolding up its front, poles, ledgers and boards, iq-m5-198's stages) */
      for (let px = .3; px < w; px += 1.3) solids.push(rod([px, d + .12, 0], [px, d + .12, zt], .7, 'oak', NL));
      for (let z = 14; z < zt; z += 16) solids.push(rod([.2, d + .12, z], [w - .2, d + .12, z], .6, 'oak', NL), box(.2, d + .02, z, w - .2, d + .2, z + 1.2, 'wood', NL)); }
    const furn = X.furnAt ? [X.furnAt] : [];      /* (a hot trade's furnace mouth in its wall, x.furn {side, at}: a sooted brick arch round the glow, its point for the view's flicker) */
    if (x.furn){ const fr = X.fy && x.furn.side === 'A', side = fr ? 'B' : x.furn.side, at = fr ? X.fy/2 : x.furn.at, A = side === 'A', fy = d,      /* (a forge's front is its open bays under the lean-to: the mouth goes in its end wall) */ fb = (a0, a1, z0, z1, m, o, t = .09) => A ? box(a0, fy - .02, z0, a1, fy + t, z1, m, o) : box(w - .02, a0, z0, w + t, a1, z1, m, o);
      solids.push(fb(at - .62, at + .62, 0, 19, 'brick'), fb(at - .42, at + .42, 0, 14, 'ember', {noLine: true, noShadow: true, glass: true}, .13), fb(at - .7, at + .7, 19, 21, 'iron', NL)); furn.push(A ? [at, fy + .14, 7] : [w + .14, at, 7]); }
    if (land !== 'quarter') for (const q of solids) if (q.glass && !q.win && (q.m === 'glass' || q.m === 'lampglass') && q.bb[5] - q.bb[2] > 5){ const W = habits(C); q.win = {k: W.k === 'iron' ? 'iron' : 'lead', st: 0, s: Math.round(q.bb[0]*37 + q.bb[1]*91 + q.bb[2]*5) + X.sd % 997, f: W.f, g: 0}; }      /* (the shop fronts, oriels, turret and hall lights: leaded too, never a flat sheet; a chandler's lanterns stay lanterns) */
    for (const q of solids){ const b = q.bb; if (Math.min(b[3] - b[0], b[4] - b[1]) < .2 || b[5] - b[2] < 3) q.noShadow = true; }      /* (panes, sills, posts and rails cast no sun shadow worth the test: the walls and roofs do) */
    return {w, h: d, solids, furn, chim: X.chim, soot: X.soot, noShadow: true, front: true, snowcap: !!(x.winter && x.winter.q >= 2)}; }; }      /* (its ground shadow is the building's own, view/buildart.js shadeOf) */
/* which model a town building takes, by its kind and its place's country (the design's recommended options): a home in a
   row of a town or city bays to the street (A), alone one range and a cross gable (B), in the fens its own fen home (B);
   an inn round a yard where it has room (A), else and a tavern bays and a stair tower (B); a shop in a city an arcade (A),
   elsewhere a gable and its counter (B); a temple its spire (A), a shrine its apse (B); a guildhall on its arcade (A), a
   lawhouse or militia hall stepped and turreted (B). Null: the old painting (burned and ruined buildings, poor huts, a
   great city's landmarks, the north's own styles, camps and fairs, the Guild Quarter) */
const LAND = {village: 'heart', town: 'heart', capital: 'heart', port: 'coast', stilt: 'fen', hold: 'north', mining: 'cinder', fells: 'north', wealdedge: 'heart'};      /* (the north's log halls, M6.7, and the Cinder Reach's sooted stone and furnaces, iq-m5-085, keep their own) */
const WALL = {plaster: 'plaster', whitewash: 'whitewash', wattle: 'plaster', stone: 'stone', darkstone: 'basalt', logs: 'logs', planks: 'wood', brick: 'brick'};
const ROOF = {tile: 'tile', tilebrown: 'browntile', slate: 'slate', darkslate: 'darktile', blue: 'bluetile', thatch: 'thatch'};
/* the materials of a building's own spec (src/world/rules.js PLACE_STYLE) in the props' names */
export const rangeMats = sp => ({wall: WALL[sp.wall], base: WALL[sp.base], roof: ROOF[sp.roofMat]});
const SHOP = new Set(['apothecary', 'jeweller', 'tailor', 'market', 'tradepost', 'arms', 'armoury', 'bakery', 'store', 'chandlery', 'herbhouse']);
/* a Guild Quarter building's model by its use (R10b): null keeps the old painting */
const QKIND = {g_great: ['qhall'], g_barracks: ['quarter', 'bays'], g_bunkhouse: ['quarter', 'bays'], g_dormer: ['quarter', 'bays'], g_longbarracks: ['quarter', 'bays'], g_staffhouse: ['quarter', 'bays'], g_keep: ['quarter', 'tower'], g_guest: ['quarter', 'bays'], g_lodge: ['quarter', 'bays'],
  g_captains: ['quarter', 'row'], g_mess: ['quarter', 'hall'], g_chapel: ['quarter', 'hall'], g_infirmary: ['quarter', 'hall'], g_bathhouse: ['quarter', 'hall'], g_forge: ['quarter', 'forge'], g_armoury: ['quarter', 'forge'], g_tavern: ['quarter', 'tavern'],
  g_archive: ['quarter', 'tower'], g_maproom: ['quarter', 'tower'], g_library: ['quarter', 'tower'], g_observatory: ['quarter', 'tower'], g_counting: ['quarter', 'house'], g_trophy: ['quarter', 'gallery'], g_heroes: ['quarter', 'gallery'],
  g_stables: ['quarter', 'stable'], g_menagerie: ['quarter', 'stable'], g_vault: ['quarter', 'house'], g_mess2: null};
export function quarterRange(sp){ const q = QKIND[sp.svc]; return q && Math.min(sp.w, sp.h) >= 3 ? {kind: q[0], o: q[1] || 'A', land: 'quarter', tier: sp.tier} : null; }
/* BLD-RE (2 Dec): every other building by its trade on the Quarter's generic forms in its own country's materials: the hot
   trades a forge's open bays and stack (its furnace mouth glowing, X.furn), the yards a stable's stalls, the halls a hall
   and louvre, the lodgings bays, the strongholds a tower; anything else a range and its cross gable */
const CIVIC = {forge: /^(smithy|forge|anvilhall|furnacehouse|bellfoundry|glassworks|cuttershall|shipwrights|fitter|pithead|bothy)$/, stable: /^(stables|coltbarn|droveyard|fold|cartyard|hedgeshed|reedstore|boathouse|smackhouse|weirs)$/,
  hall: /^(barn|churchhouse|taleroom|sagahouse|parlour|courthall|rollsroom|customhouse|fishhall|seathall|spa|bathhouse|meadhall|cordhouse|wisphouse|sluicehouse|library|bank|poorhouse|ragcourt|stiltloft)$/,
  bays: /^(barracks|lodge|passhouse|watchhut|bellhut|icehut|herbhouse)$/, tower: /^(castle|manor)$/};
export function rangeOf(sp){ const land = LAND[sp.style], w = sp.w, d = sp.h, svc = sp.svc; if (!land || !svc || sp.grand || Math.min(w, d) < 3) return null;      /* (a building with no trade named keeps the old painting) */
  const row = /^(town|capital|port|mining)$/.test(sp.style), city = sp.style === 'capital' || sp.style === 'port', pick = (kind, o) => ({kind, o, land});
  if (svc === 'home'){ const f = homeForm(land, sp); if (f) return pick('home', f); }      /* (its country's and its means' own form, view/homeart.js) */
  if (svc === 'home') return land === 'fen' && Math.max(w, d) <= 6 ? pick('fenhome', 'B') : pick('house', row && w >= 4 && !sp.poor ? 'A' : 'B');      /* (a poor home alone, in its wattle and thatch, rangeMats) */
  if (land === 'fen' && Math.max(w, d) <= 7 && !CIVIC.forge.test(svc)) return pick('fenhome', 'A');      /* (the fens' small halls their own reed-thatched gable) */
  if (!sp.poor){
    if (svc === 'inn' || svc === 'tavern'){ if (w >= 4 && d >= 4) return pick('inn', svc === 'inn' && w >= 9 && d >= 8 ? 'A' : 'B'); }
    else if (SHOP.has(svc)) return pick('shop', city && d >= 4 ? 'A' : 'B');
    else if (svc === 'temple' || svc === 'shrine'){ if (w >= 4 && d >= 5) return pick('temple', svc === 'temple' ? 'A' : 'B'); }
    else if (svc === 'longhouse') return pick('longhouse', 'A');
    else if (svc === 'guild') return pick('guildhall', 'A'); else if (svc === 'lawhouse' || svc === 'militiahall') return pick('guildhall', 'B'); }
  for (const [o, re] of Object.entries(CIVIC)) if (re.test(svc)) return pick('quarter', o);
  return pick('quarter', 'A'); }
