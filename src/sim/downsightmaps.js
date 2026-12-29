/* The White Downs' eight roadside places, laid out (sim/sightmap.js hands its tools in and hands these out by name): open
   chalk country, each about its one thing. A place is a square of downland 58 cells a side with the thing in the middle,
   so no phone ever sees its edge; trod is the way in, worn to the chalk, always walkable. What moves there is the view's
   (view/downsightview.js); d.sight is never read by the sim. */
import { T } from './dungeon.js';
import { faced } from '../world/catalogue.js';

/* the way through the Mizmaze, by its angle and how far out: once round by the rim, back by the middle ring, in */
export const MAZE = [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => [1.35 - i*.72, .9]), ...[0, 1, 2, 3, 4, 5].map(i => [2.5 + i*.86, .56]), [.9, .28], [-.9, .26]];
/* the hands an open place is laid with, any land's (the Grey Sound's too, sim/soundsightmaps.js) */
export const openHands = ({ground, uv, SFK}) => {
  const W = 58, C = 29, L3 = (a, b, k) => a + (b - a)*k;
  /* a piece of open down: the hands of ground(), a trodden way (u, v points), a chalk cut, a pond, and the grass round them */
  function down(seed, id){ const G = ground(seed, id, W, W, T.FLOOR), {r, tiles, fk, sky, used, decals, at, keep} = G; fk.fill(SFK.grass); sky.fill(1); const ph = [0, 1, 2, 3].map(() => r.range(0, 6.3)), s = {};
    const spot = (k, u, v, R = 1) => { s[k] = uv(u, v); G.keepAt(s[k], R); return s[k]; };
    const each = f => { for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) f(at(x, y), (x + y + 1)/2, (x - y)/2, x, y); };
    /* a way along these points, w wide (cells), its edges wandering; kind the ground of it (null: only kept clear) */
    const trod = (pts, w = .9, kind = SFK.sand) => { const P = []; for (let i = 1; i < pts.length; i++){ const n = Math.ceil(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])*3); for (let k = 0; k < n; k++) P.push([L3(pts[i - 1][0], pts[i][0], k/n) + .16*Math.sin(P.length*.31 + ph[0]), L3(pts[i - 1][1], pts[i][1], k/n) + .22*Math.sin(P.length*.23 + ph[1])]); } P.push(pts[pts.length - 1]);
      for (const p of P) G.keepAt(uv(p[0], p[1]), 1); if (kind == null) return P; each((i, u, v) => { if (tiles[i] !== T.FLOOR) return; let m = 9; for (let k = 0; k < P.length; k += 2){ const q = Math.hypot(P[k][0] - u, P[k][1] - v)*1.41; if (q < m) m = q; } if (m < Math.max(.72, w + .2*Math.sin(u*1.7 + ph[2]) + .18*Math.sin(v*2.3 + u*.6 + ph[3]))) fk[i] = kind; }); return P; };
    /* ground cut away (f: true where the chalk stands), and a pond of water */
    const cut = f => each((i, u, v, x, y) => { const X = (x >> 1)*2 + 1, Y = (y >> 1)*2 + 1; if (f((X + Y)/2, (X - Y)/2, X, Y)){ tiles[i] = T.VOID; used[i] = 1; } });      // (two cells at least, never a saw's teeth)
    const pond = (u0, v0, a, b) => each((i, u, v) => { if (Math.hypot((u - u0)/a, (v - v0)/b) + .13*Math.sin(3*Math.atan2(u - u0, v - v0) + ph[1]) < 1){ tiles[i] = T.WATER; used[i] = 1; } else if (Math.hypot((u - u0)/(a + .8), (v - v0)/(b + .5)) < 1.05 && tiles[i] === T.FLOOR) fk[i] = SFK.sand; });
    const scatter = (types, n, u0, u1, v0, v1) => { for (let k = 0; k < n; k++) G.set(r.pick(types), r.range(u0, u1), r.range(v0, v1), r.int ? r.int(0, 3) : 0, {}, 6); };
    /* the grass itself, last: tufts, flowers, a flint turned up, thinner where people walk */
    const turf = (o = {}) => { for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR || used[i] || keep.has(i) || fk[i] !== SFK.grass) continue; const q = r(), k = o.k || 1; if (q < .05*k) G.PL.put(r.pick(o.of || ['f_tallgrass', 'f_tallgrass', 'f_fern', 'f_weeds2']), x, y, 0); else if (q < .056*k) G.PL.put('f_rocks', x, y, 0); } };
    const end = (o, k, sight) => { turf(o.turf); const q = Object.assign({}, o); delete q.turf;
      return G.done(Object.assign({spots: Object.assign({north: (s.end || s.start).slice(), south: s.start.slice(), set: s.mid.slice(), cover: []}, s, q.cover ? {cover: q.cover} : {}), region: 'downs', terrain: 'hills', rock: 'chalk', chalk: true, crossing: null, sight: Object.assign({k: 'downland', of: k, where: {terrain: 'hills'}, cam: uv(C - 1, 0)}, sight)}, q)); };
    return Object.assign(G, {s, spot, trod, cut, pond, scatter, each, end, ph}); }
  const at2 = q => q ? [q.x + q.w/2, q.y + q.h/2] : null;
  return {down, at2}; };

export const downsMaps = tools => { const {uv, SFK} = tools, {down, at2} = openHands(tools), L3 = (a, b, k) => a + (b - a)*k;

  /* the thorn, on the bare top, with the old chalk cut curving round behind it and the way down into it */
  const pennythorn = seed => { const D = down(seed, 'pennythorn'), {set, spot, ph} = D;
    D.cut((u, v) => u < 19.6 + .055*v*v*(v > 0 ? 1 : .55) + .7*Math.sin(v*1.1 + ph[0]));
    spot('start', 41, 1.4); spot('end', 42, .8); spot('mid', 32, 1.2, 2); spot('tree', 29.6, -.6); spot('ring', 34.4, -3); spot('denmouth', 23.2, 2.4, 1); spot('flock', 26.4, 4.6, 1); D.trod([[56.4, .5], [47, 3], [41, 1.4], [35, 2], [32, 1.2]]); D.trod([[32, 1.2], [29, 3.2], [25.4, 3.4], [23.2, 2.4]], .5);
    const tree = set('px_pennythorn', 27.4, -1.9, 0); set('px_foundhole', 20.9, 2.1, 0, {}, 24); set('fx_stile', 38.6, -4.4, faced(0, 0)); set('px_dewpond', 36.4, 4.6, 0); set('px_chalkheap', 23.4, -3.6, faced(0, 0)); set('px_flintstack', 22.6, 5, faced(0, 0)); D.scatter(['fx_thorn', 'fx_gorse', 'f_bush', 'fx_molehills'], 9, 22, 46, -6.4, 6.4);
    return D.end({cover: [uv(23.6, 1.6), uv(24.2, 3.6), uv(24.4, .6)]}, 'pennythorn', {tree: at2(tree), jack: true, sheep: 9, fold: uv(26.4, 4.6), pen: uv(36.6, 3.2)}); };

  /* the great fish: a quarry's face right across, and she lies along the foot of it */
  const longfish = seed => { const D = down(seed, 'longfish'), {set, spot, ph} = D;
    D.cut((u, v, x, y) => y < 20.5 + Math.round(.9*Math.sin(x*.34 + ph[0])));
    spot('start', 41, -1.5); spot('end', 42, -.9); spot('mid', 31.4, 0, 2); spot('ribs', 28.4, 1.4, 1); spot('head', 33.6, 4.6, 1); spot('tail', 26.4, -2.4, 1); spot('works', 34.6, -4, 1); D.trod([[56.4, .5], [47, -3], [41, -1.5], [36, -.6], [31.4, 0]], 1.2); D.trod([[26, -2.6], [28.4, 1.2], [33.6, 4.8]], .8); D.trod([[31.4, 0], [34.6, -4]], .7);
    const fish = D.PL.put('px_longfish', 25, 21, 0) || set('px_longfish', 26.5, 2.4, 0, {}, 30); set('ox_quarrycrane', 33, -5.6, faced(0, 0)); set('px_chalkheap', 36.8, -5, faced(0, 0)); set('px_flintstack', 36.2, -2.8, faced(1, 0)); set('px_flintstack', 38, 3.4, faced(0, 0)); set('ox_stoneblocks', 37.6, 4.8, faced(0, 0)); set('handcart', 35.6, -2.2, faced(1, 0)); set('cx_haulsort', 38.6, -4.4, faced(0, 0)); D.scatter(['px_chalkheap', 'f_rocks', 'fx_gorse', 'fx_molehills'], 8, 33, 47, -6, 6);
    return D.end({cover: [uv(28.4, 2.6), uv(27.6, .8), uv(30, 3.4)]}, 'longfish', {fish: at2(fish), cam: uv(28.4, 2.2)}); };

  /* the hut on wheels: the ruts of where it stood before, lambs in hurdles, a pond below */
  const rollinghut = seed => { const D = down(seed, 'rollinghut'), {set, spot} = D;
    D.pond(36.4, -4.6, 2.5, 1.9); spot('start', 41, 2.6); spot('end', 42, 3.2); spot('mid', 31.6, .8, 2); spot('door', 28.8, 2.6, 1); spot('pond', 34.2, -2.2, 1); spot('hole', 27, -3.4, 1); spot('fold', 32.6, 4.8, 1); D.trod([[56.4, .5], [47, 4], [41, 2.6], [36, 2.4], [31.6, .8]]);
    // the ruts, two and two, off over the hill to the field before this one
    for (const q of [-.35, .35]) D.trod([[29.6, -1.4 + q], [31.6, -3.4 + q], [35, -7 + q]], .28);
    const hut = set('px_rollhut', 27.4, .2, 0); set('px_lambfold', 33.4, 6, 0); set('ox_hurdles', 30.4, 5.8, faced(0, 0)); set('f_hay', 35.4, 5.4); set('cx_firecircle', 31.2, 3.4, 0); set('px_foundhole', 25, -4, 0, {}, 24); D.scatter(['fx_gorse', 'f_bush', 'fx_molehills', 'fx_thorn'], 9, 15, 46, -6.4, 6.4);
    return D.end({cover: [uv(27.6, -2.4), uv(26.4, -2.2), uv(28.6, -4.4)]}, 'rollinghut', {hut: hut && [hut.x, hut.y], from: uv(35.6, -5.2), pond: uv(36.4, -4.6), dogs: 2, sheep: 7, fold: uv(22, 3.4), pen: uv(23, 3)}); };

  /* the boat on the hill: a garden round it, washing out, and the edge of the land with the sea below */
  const hillboat = seed => { const D = down(seed, 'hillboat'), {set, spot, ph, each, tiles, fk, used} = D;
    each((i, u, v) => { const e = 40.4 + .9*Math.sin(v*.7 + ph[0]) + .4*Math.sin(v*1.9 + ph[1]) - Math.max(0, -v - 1)*.5; if (u > e + 2.4){ tiles[i] = T.WATER; used[i] = 1; } else if (u > e) fk[i] = SFK.sand; });
    spot('start', 33.4, 5.6); spot('end', 32.8, 6.2); spot('mid', 31.6, .8, 2); spot('door', 30, .2, 1); spot('shore', 39, -1.6, 2); spot('fire', 33.6, -3.8, 1); spot('garden', 27.4, 4.6, 1); D.trod([[30.4, 9.5], [33.4, 5.6], [33, 3], [31.6, .8]]); D.trod([[31.6, .8], [35, -.6], [39, -1.6]], .7);
    const boat = set('px_hillboat', 25.8, -.6, 0); set('washline', 28.6, 4.6, 0); set('ox_kitchenplot', 24.4, 5, faced(0, 0)); set('ox_beanrows', 22, 4.4, faced(0, 0)); set('tx_netheap', 34.4, 2.6, faced(0, 0)); set('ox_tarpot', 32.8, -5.2, faced(0, 0)); set('fx_creels', 37.4, 2.4, faced(0, 0)); set('skiff', 40.2, 1.8, faced(1, 0)); set('fx_driftwood', 40.4, -4.4, faced(0, 0)); set('fx_kelpheap', 41, -.6); set('rainbarrel', 29.8, -4.6, 0); D.scatter(['fx_gorse', 'f_bush', 'fx_tussocks'], 7, 14, 35, -6.4, 6.4);
    return D.end({coast: true, terrain: 'coast', turf: {k: .8}}, 'hillboat', {boat: at2(boat), line: uv(28.6, 4.6), gulls: 5, shore: uv(40, -1.6), kids: 2, cam: uv(30, 0)}); };

  /* the Mizmaze: nine rings of turf and one way in, on the flat of the hill, beeches to one side. The middle is reached in
     file by spots set round the rings (m1 to m9) */
  const mizmaze = seed => { const D = down(seed, 'mizmaze'), {set, spot, keep, at} = D, MC = [27.5, 0], R = 6.2;
    D.each((i, u, v) => { if (Math.hypot(u - MC[0], (v - MC[1])*1.0) < R/1.41 + 1.4) keep.add(i); }); const ring = (a, k) => [MC[0] + Math.sin(a)*R*k/1.41, MC[1] + Math.cos(a)*R*k/1.41];
    spot('start', 40, 1); spot('end', 41, .6); spot('gate', 33.4, .3, 1); spot('mid', 34.4, 2.4, 1); spot('heart', MC[0], MC[1], 1); MAZE.forEach(([a, k], j) => { const q = ring(a, k); spot('m' + (j + 1), q[0], q[1], 0); }); spot('side', 30, 5.4, 1);
    D.trod([[56.4, .5], [47, 2.4], [40, 1], [35, .3], [32.4, .1]], .8); set('oak', 20.4, -4.6, 0); set('oak', 22.6, -6.2, 1); set('birch', 19.6, 1.8, 0); set('px_scourtools', 34.6, -4.4, faced(0, 0)); set('px_chalktubs', 33.2, -5.6, faced(0, 0)); set('stonebench', 33.4, 5.2, faced(0, 0)); set('fx_milestone', 36.4, -1.4, faced(0, 0)); D.scatter(['f_bush', 'fx_molehills', 'fx_thorn', 'fx_gorse'], 8, 14, 47, -7, 7);
    return D.end({turf: {k: .8}}, 'mizmaze', {maze: uv(MC[0], MC[1]), R, cam: uv(28.6, 0)}); };

  /* Kite Down: the windiest hill there is, and nothing on it but the people holding the strings */
  const kitedown = seed => { const D = down(seed, 'kitedown'), {set, spot} = D;
    spot('start', 41, -1); spot('end', 42, -1.6); spot('mid', 32.4, .4, 2); spot('rack', 30.4, 3.8, 1); spot('great', 33.8, -3, 1); spot('f1', 27, -2.4, 1); spot('f2', 25.4, 1.6, 1); spot('f3', 28.4, 4.8, 1); spot('hole', 23.4, -3.4, 1); D.trod([[56.4, .5], [47, -3], [41, -1], [36, .4], [32.4, .4]]); D.trod([[32.4, .4], [28, -.6], [24, -2.4]], .5);
    set('px_kiterack', 29.2, 5, 0); const great = set('px_greatkite', 31.6, -4.6, 0); set('px_foundhole', 21.6, -4.2, 0, {}, 24); set('cx_firecircle', 35, 3.6, 0); set('handcart', 36, 5, faced(0, 0)); set('fx_waycairn', 21, 1.6); D.scatter(['f_bush', 'fx_gorse', 'fx_molehills', 'fx_thorn'], 10, 14, 46, -6.6, 6.6);
    return D.end({turf: {k: 1.3}}, 'kitedown', {great: great && [great.x, great.y], lift: uv(33.2, -2.6), rackAt: uv(29.2, 5), cam: uv(27, .4)}); };

  /* the Empty Cage: where two white roads cross under the hill, a post, a milestone and a thorn hedge */
  const emptycage = seed => { const D = down(seed, 'emptycage'), {set, spot} = D;
    spot('start', 41, 3.6); spot('end', 42, 4.2); spot('mid', 31.4, 1.6, 2); spot('post', 29.4, -.4, 1); spot('verge', 32.4, -4, 1); D.trod([[49, 6.6], [41, 3.6], [34, 1.6], [28, .8], [20, -.6], [11, -4.6]], 1.35); D.trod([[16, 8.6], [23, 4.6], [28.6, 1.2], [33, -3], [41, -8.6]], 1.25);
    const cage = set('px_emptycage', 28.2, -2.2, 0); set('signpost', 31.8, 4.6, 0); set('fx_milestone', 34, -.8, faced(0, 0)); set('fx_wreckcart', 36.8, -4.2, faced(0, 0)); set('fx_blackthorn', 24.4, -4, 0); set('fx_blackthorn', 22.6, -5.4, 0); set('fx_bramblebank', 25, 5.6, faced(0, 0)); set('fx_stile', 21.6, 4.8, faced(0, 0)); D.scatter(['fx_thorn', 'f_bush', 'fx_gorse', 'fx_molehills', 'f_deadbush'], 11, 14, 47, -6.6, 6.6);
    return D.end({}, 'emptycage', {cage: cage && [cage.x, cage.y], crow: true}); };

  /* the Singing Wall: what is left of the sisters' garden, and the one wall of it the bees kept */
  const singingwall = seed => { const D = down(seed, 'singingwall'), {set, spot, PL} = D;
    spot('start', 41, 1.6); spot('end', 42, 1); spot('mid', 32.6, .4, 2); spot('bees', 28.6, .8, 1); spot('quiet', 31.6, 4.6, 1); spot('pear', 34.4, -4, 1); D.trod([[56.4, .5], [47, 3], [41, 1.6], [36, .8], [32.6, .4], [29, .9]]); D.trod([[26, -3.6], [28.8, .8], [31.6, 4.6]], .7);
    const wall = PL.put('px_beewall', 24, 22, 0) || set('px_beewall', 26.4, 1, 0, {}, 30); set('px_foundhole', 30.8, 6.2, 0, {}, 24); set('fx_ruinarch', 37.6, -3.4, faced(0, 0)); const pear = set('fruittree', 32.8, -5.4, 0); set('fruittree', 38.4, 4.8, 0); set('ox_herbspiral', 35, 4.8, 0); set('ox_tumbled', 24.4, -5, faced(0, 0)); set('ox_tumbled', 38.8, 6, faced(1, 0)); set('stonebench', 34.8, 2.8, faced(0, 0)); set('ox_nettlebed', 22.6, 2.8, 0); set('fx_holywell', 36.6, -1.8, faced(0, 0)); D.scatter(['f_bush_flower', 'f_bush', 'fx_bramble'], 12, 20, 45, -6.4, 6.4);
    return D.end({turf: {k: 1.7, of: ['f_tallgrass', 'f_weeds2', 'f_fern', 'f_bush_flower']}}, 'singingwall', {wall: wall && [wall.x, wall.y], pear: at2(pear)}); };

  return {st_pennythorn: pennythorn, st_longfish: longfish, st_rollinghut: rollinghut, st_hillboat: hillboat, st_mizmaze: mizmaze, st_kitedown: kitedown, st_emptycage: emptycage, st_singingwall: singingwall}; };
