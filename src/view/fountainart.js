/* Fountains (look over, batch 3: strangers saw "a white bar over a blue drum"). The stone: bowls on turned stems, each an
   open dish with its lobed underside showing, water lying only inside the rim. The water: thrown up in a plume that
   breaks at its head and falls back in curling threads; over a bowl's rim in strands that gather, thin and break into
   drops before they land; out of a mask's mouth in an arc; a ring of little jets leaping about a figure's feet. Where it
   lands it whitens, and rings run out from it. Each fall is painted once as twelve frames side by side and drawn as one
   picture a frame (fewer calls than the single dots it replaces). In the frost (the piece's own snow, md.snowcap) nothing
   runs: the basins are ice and the falls hang as icicles. View only.

   A jet: [x, y, z, kind, r, o] in the model's cells and px. kind 0 a plume (o.h its height, o.r where it lands, in cells,
   o.f how far under the nozzle), 1 the fall over a rim of radius r (o.f px down, o.m the widest its rings may run), 2 a
   spout towards angle r (o.f px down, o.r cells out), 3 a ring of jets from radius r (o.h, o.r, o.f, o.n how many). */
import { pixPicture } from '../gfx/picture.js';
const TAU = Math.PI*2, N = 12, FPS = 11, CACHE = new Map();
const hh = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul((c | 0) + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const DEF = [{h: 9, r: .3, f: 5}, {f: 14, m: 9}, {f: 11, r: .4}, {h: 6, r: .5, f: 8, n: 8}];
/* the water's tones, thickest and best lit first: [r, g, b, alpha] */
const W = [[250, 254, 255, 240], [216, 236, 240, 215], [170, 204, 212, 170], [122, 162, 176, 120]];
const EX = 22.63, EY = 11.31;      /* (a circle of one cell on the screen: its half width and half height) */

/* one fall's twelve frames: {cv, w, h, ox, oy} */
function bake(kind, r, o){ const key = kind + ':' + (kind === 2 ? r.toFixed(2) : r) + ':' + [o.h, o.r, o.f, o.m, o.n].join(); let P = CACHE.get(key); if (P) return P;
  const reach = kind === 0 ? o.r + .15 : kind === 1 ? Math.min(o.m, r + .55) : kind === 2 ? o.r + .55 : Math.max(r, o.r) + .2, up = (kind === 0 || kind === 3 ? Math.ceil(o.h) + 5 : 4) + Math.ceil(kind === 1 || kind === 3 ? r*EY : 0), dn = Math.ceil(o.f + reach*EY) + 4;
  const ox = Math.ceil(reach*EX) + 3, w = ox*2 + 1, h = up + dn + 1, px = new Uint32Array(w*N*h);
  const put = (f, x, y, k) => { x = Math.round(x) + ox; y = Math.round(y) + up; if (k > 3 || x < 0 || y < 0 || x >= w || y >= h) return; const c = W[Math.max(0, k | 0)], i = y*w*N + f*w + x; if ((px[i] >>> 24) < c[3]) px[i] = (c[3] << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; };
  /* water running along a path P(s) (s 0 to 1): whole where it leaves, pulled into lengths, then drops; sd its own run */
  const run = (f, P, L, sd, thick, hold) => { const t = f/N, n = Math.ceil(L*1.5); for (let i = 0; i <= n; i++){ const s = i/n, a = s*(1.6 + hh(sd, 1, 3)) - t*(1 + (hh(sd, 2, 3) < .35 ? 1 : 0)) + hh(sd, 3, 3) + 4, q = a - Math.floor(a), gap = Math.max(0, s - hold)*1.05; if (q < gap) continue;      /* (the gaps open as it falls) */
      const [x, y] = P(s), lit = q > .82 ? 0 : q > .45 ? 1 : 2; put(f, x, y, s > .9 ? Math.min(1, lit) : lit); if (thick > s*1.6 + .1) put(f, x + 1, y, lit + 1); } };
  /* where it lands, at radius q round (cx, cy): white water, and rings running out to m */
  const ring = (f, cx, cy, q, k, a0, n, sd) => { const m = Math.ceil(q*EX*3.2) + 8; for (let i = 0; i < m; i++){ const a = i/m*TAU; if (Math.sin(a) < a0) continue; if (hh(Math.floor(i/(n || 3)), Math.floor(f/3), sd) > .5 - k*.06) continue; put(f, cx + Math.cos(a)*q*EX, cy + Math.sin(a)*q*EY, k); } };
  for (let f = 0; f < N; f++){ const t = f/N;
    if (kind === 1){ const n = Math.max(7, Math.round(r*24)), land = Math.min(o.m, r + .09);
      for (const d of [0, .5]){ const u = (t + d) % 1, q = land + u*.42; if (q < o.m) ring(f, 0, o.f, q, u < .5 ? 2 : 3, -.25, 4, 7 + d*10); } ring(f, 0, o.f, land, 1, -.2, 2, 5);
      for (let i = 0; i < n; i++){ const a = (i + hh(i, 1, 9)*.9)/n*TAU, sn = Math.sin(a), cs = Math.cos(a); if (sn < -.22) continue; const k = hh(i, 2, 9); if (k < .16) continue;      /* (here and there the rim stays dry) */
        run(f, s => [cs*(r + .02 + s*.07)*EX, sn*(r + .02 + s*.07)*EY + 1 + (o.f - 1)*s*(.35 + .65*s)], o.f, i*7 + 1, k > .66 ? 1.1 : k > .4 ? .5 : 0, k > .5 ? .5 : .25);
        if (hh(i, f >> 1, 11) < .45){ put(f, cs*land*EX + (hh(i, f, 12) < .5 ? -1 : 1), sn*land*EY + o.f - 1 - (hh(i, f, 13) < .3 ? 1 : 0), 1); } } }
    else if (kind === 0 || kind === 3){ const arcs = kind === 0 ? 13 : o.n, pulse = Math.sin(t*TAU)*.5;
      const arc = (i, back) => { const a = (i + (kind ? .5 : hh(i, 1, 21)*.7))/arcs*TAU; if (Math.sin(a) < 0 !== back) return; const cs = Math.cos(a), sn = Math.sin(a), v = kind ? 1 : .72 + hh(i, 2, 21)*.34, H = o.h*(kind ? 1 : .62 + hh(i, 3, 21)*.3) + pulse, q0 = kind ? r : 0, q1 = kind ? o.r : o.r*v;
        /* up H and down to f under the nozzle: the height at s of a thrown drop */
        const A = H + o.f, top = Math.sqrt(H)/(Math.sqrt(H) + Math.sqrt(A)); run(f, s => { const u = (s - top)/(s < top ? top : 1 - top), z = s < top ? H*(1 - u*u) : H - A*u*u, q = q0 + (q1 - q0)*s; return [cs*q*EX, sn*q*EY - z]; }, H*2 + o.f, i*5 + 40, kind ? .5 : 0, kind ? .55 : .3);
        if (hh(i, f >> 1, 31) < .5) put(f, cs*q1*EX, sn*q1*EY + o.f - (hh(i, f, 32) < .35 ? 1 : 0), 1); };
      for (let i = 0; i < arcs; i++) arc(i, true);
      if (!kind){ for (let z = 0; z <= o.h*.86 + pulse; z++){ const s = z/o.h, b = ((z*.19 - t*2) % 1 + 1) % 1; put(f, 0, -z, b > .5 || s < .3 ? 0 : 1); if (s < .5) put(f, -1, -z, 2); if (s < .72) put(f, 1, -z, b > .7 ? 1 : 2); } for (let i = 0; i < 7; i++) put(f, (hh(i, f >> 1, 41) - .5)*6, -o.h*.84 - hh(i, f, 42)*4, i & 1 ? 1 : 0); }      /* (the column, and its broken head) */
      for (let i = 0; i < arcs; i++) arc(i, false); }
    else { const dx = Math.cos(r), dy = Math.sin(r), sx = (dx - dy)*16*o.r, sy = (dx + dy)*8*o.r;
      for (const d of [0, .5]){ const u = (t + d) % 1; ring(f, sx, sy + o.f, .1 + u*.38, u < .4 ? 1 : u < .7 ? 2 : 3, -2, 3, 17 + d*10); }
      for (let k = 0; k < 3; k++) run(f, s => [sx*s + (k - 1)*.6, sy*s - 2*Math.sin(s*2.2) + o.f*s*s], o.f + 4, k*3 + 2, k === 1 ? 1.8 : .4, k === 1 ? .75 : .35);
      for (let i = 0; i < 6; i++) put(f, sx + (hh(i, f >> 1, 51) - .5)*6, sy + o.f - hh(i, f, 52)*3, i & 1); } }
  P = {cv: pixPicture(px, w*N, h), w, h, ox, oy: up}; CACHE.set(key, P); return P; }

/* draw jet j of a painting whose model stands at ph, at (x, y); dx the picture's half width, for its depth */
export const jetHalf = j => { const o = Object.assign({}, DEF[j[2]], j[4]); return bake(j[2], j[3], o).ox; };
export function drawJet(g, x, y, j, now, ph){ const P = bake(j[2], j[3], Object.assign({}, DEF[j[2]], j[4])), f = Math.floor(now*FPS + ph*3.7 + j[3]*5) % N; g.drawImage(P.cv, (f < 0 ? f + N : f)*P.w, 0, P.w, P.h, Math.round(x) - P.ox, Math.round(y) - P.oy, P.w, P.h); }

export function fountainProps(MODELS, MAT, {box, cyl, cone, ell, sph, rod, prismN, figure, R5}){ const WA = {noShadow: true, noLine: true}, NL = {noLine: true};
  Object.assign(MAT, {basin: {r: MAT.basin.r, tex: 'pool'}, bronzedark: {r: R5('#7fae94', '#5c8a72', '#426a57', '#2f4e41', '#1e352c')}, bronzed: {r: R5('#c9b27e', '#8fae8c', '#5f8f7c', '#44695f', '#2b463f'), tex: 'rough'}, fice: {r: R5('#f6fcff', '#d6ecf6', '#aed3e8', '#82b2d0', '#5b8bb0'), tex: 'pool'}, fsheet: {r: R5('#e2eef4', '#c2d8e4', '#a3c1d3', '#83a5bb', '#5f8098'), tex: 'pool'}});
  /* an open dish: its stem's collar, the underside swelling out in lobes, a rolled lip, the water lying inside it */
  const dish = (s, c, r, z, d, m, lobes) => { const zb = z - d; s.push(cone(c, c, r*.24, r*.62, zb, zb + d*.34, m), cone(c, c, r*.6, r*.97, zb + d*.3, z - 1.2, m), cyl(c, c, r, z - 1.6, z, m, {cut: [cyl(c, c, r*.89, z - 1, z + 20, m)]}), cyl(c, c, r*.9, z - 1.5, z - .7, 'basin', WA));
    for (let i = 0; i < lobes; i++){ const a = (i + .5)/lobes*TAU; s.push(ell(c + Math.cos(a)*r*.62, c + Math.sin(a)*r*.62, zb + d*.42, r*.2, r*.2, d*.24, m, NL)); } };
  /* a turned stem from z0 to z1: foot, swelling, neck */
  const stem = (s, c, r, z0, z1, m) => { const h = z1 - z0; s.push(cyl(c, c, r*1.3, z0, z0 + 1.6, m), cone(c, c, r*.8, r*1.15, z0 + 1.6, z0 + h*.36, m, NL), cone(c, c, r*1.15, r*.6, z0 + h*.36, z0 + h*.7, m, NL), cyl(c, c, r*.6, z0 + h*.7, z1, m), cyl(c, c, r*.95, z0 + h*.66, z0 + h*.66 + 1.5, m)); };
  /* a lion's mask with a pipe in its mouth, looking out along a */
  const mask = (s, c, q, a, z) => { const x = d => c + Math.cos(a)*d, y = d => c + Math.sin(a)*d; s.push(ell(x(q), y(q), z, .15, .15, 3.4, 'bronzed'), ell(x(q + .1), y(q + .1), z - .8, .08, .08, 2, 'bronzed', NL), rod([x(q + .1), y(q + .1), z - 1.2], [x(q + .2), y(q + .2), z - 1.4], .8, 'bronze', NL)); };
  /* the founder king over the capital's water, a head over life: cast whole in weathered bronze (white marble read as a man lost in the crowd), a broad darker cloak blown to one side, his sword
     held up hilt high and gilt, a round shield at his other side, a gilt crown: broad enough to tell from across the square */
  const king = (s, c, z) => { const B = 'bronze', G = 'gold', F = (x, y, h) => [c + (x + y)*.0313, c + (y - x)*.0313, z + h];      /* (x across the screen, y towards the eye) */
    for (const d of [-1, 1]) s.push(rod(F(d*2.1, d*.9, 1), F(d*1.5, 0, 12), 2, B)); s.push(cone(c, c, .2, .15, z + 9, z + 16, B), ell(c, c, z + 20.5, .19, .15, 6, B), ell(...F(0, 1.2, 15.6).slice(0, 2), z + 15.6, .15, .13, .9, G, NL));
    for (const [x, h, r] of [[-1.5, 22, 3], [-2.6, 17, 3.3], [-3.9, 12, 3.3], [-5.2, 7.4, 2.9], [-6.2, 3.6, 2.1]]) s.push(ell(...F(x, -3, h).slice(0, 2), z + h, .12, .12, r + .9, 'bronzedark', x < -2 ? NL : null));
    s.push(ell(c, c, z + 25.4, .21, .17, 2, B), sph(...F(0, .4, 30.6), 3.1, B), cyl(...F(0, .4, 0).slice(0, 2), .13, z + 32, z + 33.6, G)); for (let i = 0; i < 6; i++){ const a = i/6*TAU; s.push(cone(...F(Math.cos(a)*3, .4 + Math.sin(a)*3, 0).slice(0, 2), .03, .004, z + 33.4, z + 36, G, NL)); }
    s.push(rod(F(3.6, .6, 25), F(7, 1.4, 28.6), 1.5, B), rod(F(7, 1.4, 28.6), F(7.6, 1.6, 34), 1.35, B, NL), rod(F(5.3, 1.6, 35.6), F(9.9, 1.6, 34.8), .8, G), rod(F(7.7, 1.6, 34), F(8.9, 1.6, 50), 1.05, 'bronzed'));
    s.push(rod(F(-3.6, .8, 25), F(-4.6, 3, 19), 1.5, B), rod(F(-4.2, 3.4, 16.6), F(-4.5, 5, 16.6), 5, 'bronzedark'), rod(F(-4.5, 4.9, 16.6), F(-4.6, 5.6, 16.6), 3.9, B, NL), rod(F(-4.6, 5.4, 16.6), F(-4.7, 6.3, 16.6), 1.3, G, NL)); };
  const four = [0, 1, 2, 3].map(k => k*Math.PI/2 + Math.PI/4);
  // the grand fountain of a capital's square (6x6): a wide octagonal basin on a step, a raised inner basin with four lions'
  // masks, a pedestal and three dishes well over a man's height, a bronze figure among leaping jets (v even) or a gilt
  // pine cone throwing a plume (v odd)
  MODELS.fountain_grand = v => { const s = [], c = 3, m = 'pale';
    s.push(prismN(c, c, 2.98, 0, 2.4, 'stone'), prismN(c, c, 2.84, 2.4, 12, m, 8, {cut: [prismN(c, c, 2.56, 6, 40, m)]}), prismN(c, c, 2.9, 11, 13.4, 'stone', 8, {cut: [prismN(c, c, 2.5, 6, 40, m)]}), prismN(c, c, 2.58, 2.4, 9.6, 'basin', 8, WA));
    s.push(prismN(c, c, 1.62, 2.4, 17, m, 8, {cut: [prismN(c, c, 1.4, 11, 40, m)]}), prismN(c, c, 1.68, 16, 18.4, 'stone', 8, {cut: [prismN(c, c, 1.36, 11, 40, m)]}), prismN(c, c, 1.42, 2.4, 15.6, 'basin', 8, WA));
    s.push(prismN(c, c, .44, 15, 22, 'stone'), prismN(c, c, .52, 21, 23, m)); stem(s, c, .26, 23, 38, m); dish(s, c, 1.06, 44, 8, m, 12); stem(s, c, .17, 43, 53, m); dish(s, c, .64, 59, 7, m, 10);
    const jets = [[c, c, 59, 1, .64, {f: 16, m: .92}], [c, c, 44, 1, 1.06, {f: 28.4, m: 1.34}]];
    if (v % 2 === 0){ s.push(cyl(c, c, .24, 58, 63, 'stone')); king(s, c, 63); jets.unshift([c, c, 60, 3, .3, {h: 7, r: .52, f: 1.5, n: 8}]); } else { stem(s, c, .1, 58, 64, m); s.push(ell(c, c, 68, .16, .16, 5, 'gold'), cone(c, c, .09, .02, 71, 75, 'gold')); jets.unshift([c, c, 75, 0, 0, {h: 12, r: .44, f: 16}]); }
    for (const a of four){ mask(s, c, 1.56, a, 14.4); jets.push([c + Math.cos(a)*1.78, c + Math.sin(a)*1.78, 13, 2, a, {f: 3.6, r: .24}]); }
    return {w: 6, h: 6, solids: s, jets}; };
  // a port's fountain (5x5): a round basin with a moulded rim, a pedestal with its masks, two dishes, a stone pine cone
  // and the plume over it
  MODELS.fountain = v => { const s = [], c = 2.5, m = v % 2 ? 'stone' : 'pale';
    s.push(cyl(c, c, 2.44, 0, 2.4, 'stone'), cyl(c, c, 2.3, 2.4, 11, m, {cut: [cyl(c, c, 2.04, 6, 30, m)]}), cyl(c, c, 2.38, 10, 12.4, 'stone', {cut: [cyl(c, c, 2.02, 6, 30, m)]}), cyl(c, c, 2.06, 2.4, 8.6, 'basin', WA));
    s.push(prismN(c, c, .46, 2.4, 17, 'stone'), prismN(c, c, .54, 16, 18, m)); stem(s, c, .24, 18, 33, m); dish(s, c, .96, 39, 7.5, m, 12); stem(s, c, .14, 38, 46, m); dish(s, c, .5, 51, 6, m, 9); s.push(ell(c, c, 53.5, .11, .11, 4, m), cone(c, c, .06, .02, 56, 58.5, m, NL));
    const jets = [[c, c, 58, 0, 0, {h: 13, r: .4, f: 7.5}], [c, c, 51, 1, .5, {f: 13, m: .82}], [c, c, 39, 1, .96, {f: 30.4, m: 1.6}]];
    for (const a of four){ mask(s, c, .42, a, 13); jets.push([c + Math.cos(a)*.66, c + Math.sin(a)*.66, 11.6, 2, a, {f: 3, r: .2}]); }
    return {w: 5, h: 5, solids: s, jets}; };
  // a garden's or a village's (2x2): a low round basin, a short baluster and its little plume
  MODELS.fountain_small = () => { const s = [], c = 1; s.push(cyl(c, c, .95, 0, 7, 'stone', {cut: [cyl(c, c, .78, 4, 20, 'stone')]}), cyl(c, c, .8, 0, 5.6, 'basin', WA)); stem(s, c, .15, 4, 15, 'pale'); dish(s, c, .34, 18.5, 5, 'pale', 8);
    return {w: 2, h: 2, solids: s, jets: [[c, c, 18, 0, 0, {h: 9, r: .24, f: .5}], [c, c, 18.5, 1, .34, {f: 12.9, m: .74}]]}; };
}
/* a fountain in the frost: its water ice, each fall hung where it froze. Snow lies on it as on everything (md.snowcap) */
export function freeze(md, {cone, ell, K}){ const I = {noShadow: true, noSnow: true}; md.solids = md.solids.map(s => s.m === 'basin' ? Object.assign({}, s, {m: 'fsheet', noSnow: true, dots: ['snow', .16]}) : s);
  const hang = (x, y, z, L, r) => md.solids.push(cone(x, y, .008, r, z - L, z, 'fice', I));
  md.jets.forEach(([x, y, z, k, r, o0], q) => { const o = Object.assign({}, DEF[k], o0), h = (i, b) => hh(i, b, q*17 + 3);
    if (k === 1){ const n = Math.round(r*17) + 6; for (let i = 0; i < n; i++){ const a = (i + h(i, 1)*.8)/n*TAU, L = o.f*(h(i, 2) < .2 ? .98 : .16 + h(i, 3)*.55), w = .035 + L/K*.045; hang(x + Math.cos(a)*r*.97, y + Math.sin(a)*r*.97, z - .6, L, w); if (L > o.f*.9) md.solids.push(ell(x + Math.cos(a)*r*.98, y + Math.sin(a)*r*.98, z - o.f, w*1.7, w*1.7, 2.6, 'fice', I)); } }
    else if (k === 2){ const cs = Math.cos(r), sn = Math.sin(r); for (let i = 0; i < 4; i++) hang(x - cs*.04 + sn*(i - 1.5)*.05, y - sn*.04 - cs*(i - 1.5)*.05, z + 1, o.f*(.5 + h(i, 4)*.5) + 1, .05); }
    else if (k === 0){ for (let i = 0; i < 5; i++){ const a = i*1.26, d = i ? .05 : 0; md.solids.push(ell(x + Math.cos(a)*d, y + Math.sin(a)*d, z + (i ? -1.5 - i : .5), .06, .06, 2.4, 'fice', I)); } } });
  md.jets = []; return md; }
