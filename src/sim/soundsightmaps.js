/* The Grey Sound's twelve roadside places, laid out (sim/sightmap.js hands its tools in and hands these out by name): flats,
   banks, a pier, a boat market on black water, a cliff road, a cave of salt. Laid with the hands of the White Downs' places
   (openHands), each about its one thing, each with ways in and out of its own (w west, e east, n far, s near). What moves
   there is the view's (view/soundsightview.js); d.sight is never read by the sim. */
import { T } from './dungeon.js';
import { faced, footOf } from '../world/catalogue.js';
import { openHands } from './downsightmaps.js';

/* the hands a place by the water is laid with, any land's (the Hundred Meres' too, sim/meressightmaps.js) */
export const wetHands = tools => { const {uv, SFK} = tools, {down, at2} = openHands(tools);
  /* the flats and the shore: ground(f) lays each cell by its u, v: 'w' water, 's' sand, 'p' planks, 'x' none; else grass */
  const lay = (seed, id) => { const D = down(seed, id), {fk, tiles, used, ph} = D, KIND = {s: SFK.sand, p: SFK.plank, t: SFK.stone, c: SFK.cobble};
    const ground = f => D.each((i, u, v, x, y) => { const k = f(u, v, x, y); if (k === 'w'){ tiles[i] = T.WATER; used[i] = 0; } else if (k === 'x'){ tiles[i] = T.VOID; used[i] = 1; } else if (KIND[k] != null) fk[i] = KIND[k]; });
    const wob = (q, a = .8, j = 0) => a*Math.sin(q*.7 + ph[j]) + a*.45*Math.sin(q*1.9 + ph[j + 1]);
    const wet = (t, u, v, f = 0, o = {}) => { const [x, y] = uv(u, v); return D.PL.put(t, Math.round(x), Math.round(y), f, Object.assign({water: true}, o)); };
    /* what the tide leaves, on the sand and the turf: its own litter in place of thorn and gorse */
    const wrack = (n, types = ['fx_driftwood', 'fx_kelpheap', 'f_rocks', 'px_shellbank']) => scatter(types, n, 12, 47, -7, 7);
    /* a piece as near as it will go, none of it on a spot or a trodden way */
    const set = (type, u, v, f, o, R = 40) => { const [w, h] = footOf(type, f || 0), [cx, cy] = uv(u, v); for (let k = 0; k < R; k++){ const a = k*2.4, m = Math.sqrt(k)*.8, x = Math.round(cx - w/2 + Math.cos(a)*m), y = Math.round(cy - h/2 + Math.sin(a)*m); let ok = true; for (let j = 0; j < w*h && ok; j++) ok = D.clear(D.at(x + j % w, y + Math.floor(j/w))); const q = ok && D.PL.put(type, x, y, f || 0, o); if (q) return q; } return null; };
    const scatter = (types, n, u0, u1, v0, v1) => { for (let k = 0; k < n; k++) set(D.r.pick(types), D.r.range(u0, u1), D.r.range(v0, v1), D.r.int(0, 3), {}, 6); };
    return Object.assign(D, {ground, wob, wet, set, scatter, wrack}); };
  const wayIn = (D, S) => { for (const [k, u, v] of S) D.spot(k, u, v); };
  const shore = (D, o, id, sight) => { if (o.cover){ const q = o.cover.filter(p => { const i = D.at(Math.floor(p[0]), Math.floor(p[1])); return D.tiles[i] === T.FLOOR && !D.block[i]; }); o.cover = q.length ? q : [D.s.mid.slice()]; } return D.end(Object.assign({region: 'sound', chalk: false, rock: 'plain', terrain: 'coast', coast: true, turf: {k: .6}}, o), id, Object.assign({k: 'estuary', of: id}, sight)); };
  /* what is built over the water keeps its own edge, never a bank of earth (view/ground.js, as in a port) */
  /* boards stand on piles, the water running on under them (view/overwater.js): every plank of these maps is laid over water;
     they lie across the way they carry, and their legs shorten where the way comes down on a shore */
  const decked = f => (...a) => { const d = f(...a), W = d.W; if (!d.fk || !d.fk.includes(SFK.plank)) return d; d.waterside = {}; const on = (x, y) => x >= 0 && y >= 0 && x < W && d.fk[Math.floor(y)*W + Math.floor(x)] === SFK.plank && d.tiles[Math.floor(y)*W + Math.floor(x)] === T.FLOOR, tiles = Uint8Array.from(d.tiles), along = new Uint8Array(tiles.length), land = [];
    for (let i = 0; i < tiles.length; i++){ const x = i % W, y = i/W | 0; if (on(x, y)){ tiles[i] = T.WATER; let a = 1, b = 1; for (let k = 1; on(x + k, y); k++) a++; for (let k = 1; on(x - k, y); k++) a++; for (let k = 1; on(x, y + k); k++) b++; for (let k = 1; on(x, y - k); k++) b++; along[i] = a > b ? 1 : 0; } else if (d.tiles[i] === T.FLOOR && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) land.push([x + .5, y + .5]); }
    d.over = {tiles, kind: 'boards', at: on, dir: (x, y) => along[Math.floor(y)*W + Math.floor(x)], bank: (x, y) => Math.min(9, ...land.map(l => Math.hypot(x - l[0], y - l[1])))/2.6 - .2}; return d; };
  return {down, at2, lay, wayIn, shore, decked}; };

export const soundMaps = tools => { const {uv, SFK} = tools, {at2, lay, wayIn, shore, decked} = wetHands(tools), F0 = faced(0, 0), F1 = faced(0, 1);

  /* the bell, tilted in its frame on the wet sand, the sea a little way behind it and pools left all round */
  const drownedbell = seed => { const D = lay(seed, 'drownedbell'), {set, spot, wob} = D;
    D.ground((u, v) => u < 19.5 + wob(v) ? 'w' : 's'); D.pond(23.6, 5.2, 1.7, 1.1); D.pond(35.6, -5.4, 2.2, 1.2); D.pond(37, 4.4, 1.5, .9);
    spot('start', 42, 1); wayIn(D, [['west', 31, -8.4], ['east', 30, 8.2]]); spot('mid', 32, .4, 2); spot('rim', 29.6, 2.2, 1); spot('back', 24.4, .8, 1); spot('bed', 34, 4.8, 1); spot('rope', 30.6, -3, 1); spot('names', 27.6, 3.4, 1); D.trod([[31, -9], [31, -4], [32, .4], [30, 8.4]], .8, null); D.trod([[24.4, 1], [27, 3.4], [32, 1]], .6, null);
    const bell = set('px_drownedbell', 26.4, -.4, 0); set('px_cocklesledge', 35.4, 6.2, F0); set('px_cocklepot', 33.2, 6.4, 0); set('px_brob', 36.6, -2.4, 0); set('px_brob', 40, -.8, 0); set('px_guidelamp', 28.4, 6.4, 0); set('px_tidepile', 22.4, -4.6, 0); set('px_tidepile', 21.6, 3, 1); set('fx_wreckribs', 22, -6.4, F0); D.wrack(11);
    return shore(D, {cover: [uv(25, 2.4), uv(24.2, -2), uv(28, -3)]}, 'drownedbell', {bell: at2(bell), pools: [uv(23.6, 5.2), uv(35.6, -5.4), uv(37, 4.4)], waders: 6, gulls: 4, cam: uv(29.4, .4)}); };

  /* the long bank with the sea both sides of it; the dunes on this side to come over on your stomach */
  const singingbank = seed => { const D = lay(seed, 'singingbank'), {set, spot, wob} = D;
    D.ground((u, v) => { const n = 20.6 + wob(v, .7), a = 25.4 + wob(v, .6, 1), b = 30.4 + wob(v, .5, 2); return u < n - 1.6 ? 'w' : u < a + 1.8 ? 's' : u < b && Math.abs(v + 1.4 + .3*Math.sin(u)) > 1.3 ? 'w' : u < 35.4 + wob(v, .9) ? 's' : null; });
    spot('start', 43, -1.4); wayIn(D, [['dune', 38.4, -2.6], ['dune2', 38, 3.8]]); spot('mid', 35, -.2, 2); spot('neck', 30, -1.4, 1); spot('hole', 34.4, -5, 1); spot('heads', 25, -4.8, 1); spot('tails', 25, 3.6, 1); spot('desk', 34.6, 2.4, 1); D.trod([[43, -1.4], [38.4, -2.6], [35, -.6], [30, -1.4], [25.8, -1.4]], .7, SFK.sand); D.trod([[26, -4.8], [25.6, 3.6]], .7, null);
    for (const [u, v, q] of [[23, -6.2, 0], [22.8, -2.6, 1], [23.2, .6, 0], [22.8, 5.6, 1]]) set('px_seals', u, v, q); set('px_foundhole', 36, -6.4, 0, {}, 24); set('px_dunefence', 37.4, .6, F0); set('px_dunefence', 40.4, 5, F1); set('fx_driftwood', 33.4, 5.6, F0); set('px_shellbank', 32.4, -3.6, 0); D.scatter(['fx_tussocks', 'fx_tussocks', 'fx_marram', 'f_rocks'].filter(k => k !== 'fx_marram'), 14, 37, 48, -7, 7);
    return shore(D, {cover: [uv(35.4, -4.4), uv(34.2, -4), uv(36, -4.8)], turf: {k: 2.2, of: ['f_tallgrass', 'f_tallgrass']}}, 'singingbank', {seals: [uv(24, -6.6), uv(24.6, -.4), uv(23.8, 2.6), uv(23.4, 6.6), uv(26, 6)], mother: uv(34, -6), gulls: 5, waders: 3, cam: uv(29.6, -.4)}); };

  /* the cliff road under the arch: it comes round the head, goes through, and goes on; the land stops on the far side */
  const jawbonegate = seed => { const D = lay(seed, 'jawbonegate'), {set, spot, wob} = D;
    D.ground((u, v) => { const e = 19.4 + wob(v, .9) - (v > 3 ? (v - 3)*.5 : 0); return u < e - 3.4 ? 'w' : u < e ? 'x' : null; });
    spot('start', 44, 6.4); wayIn(D, [['east', 26.8, 8.6], ['west', 32.8, -9]]); spot('mid', 31, 3, 2); spot('past', 28.8, -3.6, 1); spot('edge', 24.6, -1.6, 1); spot('edge2', 23.6, 3.4, 1); spot('foot', 32.4, .8, 1); spot('rail', 34.4, 2.8, 1); D.trod([[26, 10], [27.6, 6], [30.6, 3], [29.8, 0], [28.8, -3.6], [32, -7.6], [34, -10]], 1.1, SFK.sand); D.trod([[44, 6.4], [37, 5], [31, 3]], .6); D.trod([[24.6, -1.6], [23.6, 3.4], [27, 5.6]], .5);
    const jaw = D.PL.put('px_jawarch', 28, 29, F0) || set('px_jawarch', 28.6, 0, F0); if (jaw){ for (const k of [1, 2]) D.block[D.at(jaw.x + k, jaw.y)] = 0; D.s.under = [jaw.x + 2, jaw.y + .5]; } else D.s.under = D.s.mid.slice(); set('fx_whalebones', 36.6, -4.6, F0); set('fx_waycairn', 36, 6); set('signpost', 34, 5.2); set('fx_tumbledcairn', 22.4, -5.6, F0); set('stonebench', 33, -3.2, F0); D.scatter(['fx_gorse', 'fx_tussocks', 'f_rocks', 'fx_heather', 'f_bush'], 14, 21, 47, -7, 7);
    return shore(D, {cover: [uv(23, -3.6), uv(22.6, 1.4), uv(23.4, 5.2)], turf: {k: 1.4}}, 'jawbonegate', {jaw: jaw && [jaw.x + jaw.w/2, jaw.y + jaw.h/2], rail: uv(32.4, -.8), gulls: 8, buttons: true, cam: uv(28.6, .4)}); };

  /* the pier out to the lightship, water all round, and the chain going down over her bow */
  const oldconstant = seed => { const D = lay(seed, 'oldconstant'), {set, spot, wob, wet} = D;
    D.ground((u, v, x, y) => { if (u > 42.6 + wob(v, .8)) return u < 45 ? 's' : null; if (x >= 33 && x <= 35 && y >= 22) return 'p'; if (y >= 22 && y <= 25 && x >= 24 && x <= 35) return 'p'; if (y >= 31 && y <= 33 && x >= 28 && x <= 35) return 'p'; return 'w'; });
    const sp = (k, x, y, R = 0) => { D.s[k] = [x, y]; D.keepAt(D.s[k], R); };
    sp('start', 34, 53); sp('pier', 34, 46); sp('mid', 34, 32); sp('gang', 30, 24); sp('bow', 25, 24); sp('lamp', 28, 23); sp('store', 30, 32); sp('rail', 34, 27); sp('end', 34, 23);
    const ship = D.PL.put('px_lightship', 25, 18, F0, {water: true}); for (const [x, y] of [[32, 27], [36, 30], [32, 37], [36, 41], [32, 47], [23, 26], [29, 26]]) D.PL.put('px_tidepile', x, y, (x + y) % 4, {water: true}); D.PL.put('px_hawsercoil', 28, 31, 0); D.PL.put('fx_creels', 32, 33, F0); D.PL.put('barrels', 31, 31, 0); D.PL.put('skiff', 37, 33, F1, {water: true}); D.PL.put('px_reedpunt', 20, 30, F0, {water: true}); D.wrack(6);
    return shore(D, {cover: [[34, 31]], turf: {k: 1}}, 'oldconstant', {ship: ship && [ship.x, ship.y], bow: [25, 21], down: [21, 22], lamp: [29, 20], gulls: 5, cam: [30.5, 26]}); };

  /* the chapel on its legs, the sands wet and wide on every side, and the marked way going off to the land */
  const stwades = seed => { const D = lay(seed, 'stwades'), {set, spot, wob} = D;
    D.ground((u, v) => u < 14.5 + wob(v) || u > 47 + wob(v, .9, 2) ? 'w' : 's'); D.pond(24, 6, 2, 1.2); D.pond(38, -5.8, 1.8, 1); D.pond(20.6, -5, 1.6, 1);
    spot('start', 41, 4.4); wayIn(D, [['west', 27.4, -8.6], ['shore', 40.6, 5.6], ['steps', 32.2, .6]]); spot('mid', 33.6, 1.4, 2); spot('under', 32, -2.6, 1); spot('crab', 24, 3.2, 2); spot('half', 34.6, 3.6, 1); spot('bell', 31.4, 3.4, 1); D.trod([[33.6, 1.4], [37, 3.4], [40.6, 5.6], [44, 9]], .8, null); D.trod([[24, 3.2], [30, 3.6], [34.6, 3.6]], .8, null); D.trod([[27.4, -8.6], [31, -5], [33.6, 1.4]], .7, null);
    const kirk = set('px_stiltchapel', 27, -.4, F0); for (const [u, v] of [[36.4, 4.8], [38.6, 6.4], [35, 1.8], [40, 3]]) set('px_brob', u, v, 0); set('px_guidelamp', 34, 4.8, 0); set('px_tidepile', 22, -2.4, 2); set('fx_wreckribs', 19, 4.4, F1); D.wrack(9);
    return shore(D, {cover: [uv(29.8, -4.4), uv(27.4, -4), uv(31, -4.8)]}, 'stwades', {kirk: kirk && [kirk.x + kirk.w, kirk.y + kirk.h/2], pools: [uv(24, 6), uv(38, -5.8), uv(20.6, -5)], waders: 5, gulls: 4, tide: true, cam: uv(29.6, .4)}); };

  /* four thousand geese on a mile of turf: the fold at one side, the reeds and a mere at the other, the hole by the alders */
  const greylag = seed => { const D = lay(seed, 'greylag'), {set, spot, wob} = D;
    D.ground((u, v) => u < 16.8 + wob(v, 1.1) ? 'w' : u < 18 + wob(v, 1.1) ? 's' : null); D.pond(37.6, 5.6, 2, 1.1);
    spot('start', 43, 2); wayIn(D, [['bank', 24, -8.6], ['near', 42, -3], ['far', 21.4, -2]]); spot('mid', 31, 0, 2); spot('post', 27, -3.4, 1); spot('post2', 27.4, 3.2, 1); spot('hole', 23.6, 1.8, 1); for (const [k, u, v] of [['l1', 24, -5], ['l2', 24.4, -1.4], ['l3', 24, 2.2], ['m1', 30, -4.6], ['m2', 30.4, -1.2], ['m3', 30, 2.4], ['f1', 35.6, -2.4], ['f2', 36, 0], ['f3', 35.4, 2]]) spot(k, u, v, 0); spot('fold', 38.4, -1, 1);
    set('px_foundhole', 21.6, 1.4, 0, {}, 24); set('ox_hurdlepen', 40.4, -3.6, F0); set('ox_hurdles', 40.2, .8, F0); set('ox_hurdles', 38.6, -5.2, F1); set('ox_shepherdhut', 34.6, -6, F0); set('fx_aldercarr', 19.6, 4.6, 0); set('fx_pollard', 20.6, -5.8, 0); set('fx_stile', 40.8, 4.4, F0); for (const [u, v, q] of [[28.4, 6.2, 0], [33, 4.6, 1], [25.6, -6.4, 0]]) set('px_geese', u, v, q); D.scatter(['fx_tussocks', 'fx_molehills', 'f_bush', 'px_reedspire'], 9, 18, 47, -7, 7);
    return shore(D, {terrain: 'marsh', coast: false, cover: [uv(23, 2.8), uv(23.4, .6), uv(24.6, 2)], turf: {k: .35}}, 'greylag', {flock: uv(26, .4), fold: uv(38.6, -2.6), geese: 26, heron: uv(17.6, -3.6), cam: uv(29.4, 0)}); };

  /* eight faces in a row along the top of the beach, looking out; the breaker's yard behind them */
  const woodencompany = seed => { const D = lay(seed, 'woodencompany'), {set, spot, wob} = D, FIG = [-5.4, -3.8, -2.2, -.6, 1, 2.6, 4.2, 5.8];
    D.ground((u, v) => { const e = 37.4 + wob(v, .9); return u > e + 2 ? 'w' : u > e - 4.6 ? 's' : null; });
    spot('start', 33, 8.6); wayIn(D, [['beach', 35, 8.4], ['yard', 20.6, -7.6], ['west', 34, -8.6]]); spot('mid', 31.8, .4, 2); spot('ninth', 31.2, 6.6, 1); spot('behind', 24.4, 1.6, 1); spot('behind2', 23.6, 3.8, 1); spot('bench', 33.4, -3.6, 1); FIG.forEach((v, j) => spot('p' + (j + 1), 30.2, v, 0)); D.trod([[35, 9], [33.6, 5], [31.8, .4], [33.4, -4], [34, -9]], .9, null); D.trod([[20.6, -7.6], [22.6, -2], [24.4, 1.6], [26.6, 7.6], [31.2, 7.4]], .6, SFK.sand);
    const figs = FIG.map((v, j) => { const q = D.PL.put('px_figurehead', ...uv(28.4, v).map(Math.round), j); return q && [q.x + .5, q.y + .5]; }).filter(Boolean); set('px_foundhole', 22, 5.4, 0, {}, 24); set('fx_wreckribs', 20.4, .6, F0); set('px_hawsercoil', 25.4, -4.6, 0); set('ox_tarpot', 25, -6.4, F0); set('ox_upboat', 21, 3.4, F1); set('stonebench', 34.6, -4.8, F0); set('fx_anchor', 35.4, 3.8, F0); D.wrack(8);
    return shore(D, {cover: [uv(24, 2.8), uv(23, 1.2), uv(25.4, 3)], turf: {k: 1.2}}, 'woodencompany', {figs, tenth: uv(28.4, 7.4), gulls: 6, sea: uv(39.4, 0), cam: uv(29.4, .8)}); };

  /* the beacon on the head: a path up either side of the hill, and the sea all round below */
  const coldmeg = seed => { const D = lay(seed, 'coldmeg'), {set, spot, wob} = D;
    D.ground((u, v) => { const e = 18.6 + wob(v, .8), g = Math.abs(v) - 7.6 - wob(u, .4, 2) + (u > 36 ? (u - 36)*.6 : 0); return u < e - 3 || (g > .9 && u < 38) ? 'w' : u < e || (g > 0 && u < 38) ? 'x' : null; });
    spot('start', 45, 0); wayIn(D, [['west', 39.6, -5.2], ['east', 39.6, 5.2]]); spot('mid', 30.6, .4, 2); spot('head', 28.4, 3.2, 1); spot('ladder', 22.4, -2.4, 1); spot('fire2', 23, 3.8, 1); spot('pile', 38.6, 2.4, 1); spot('s1', 36.4, 2.6, 0); spot('s2', 34.2, 2, 0); spot('s3', 32.2, 1.6, 0); D.trod([[45, 0], [39.6, -5.2], [34, -4], [30.6, .4]], .7); D.trod([[45, 0], [39.6, 5.2], [35, 3], [30.6, .4]], .7); D.trod([[30.6, .4], [26, 3], [22.4, -2.4]], .5);
    const meg = set('px_seabeacon', 27, -.4, 0); set('ox_stoneblocks', 39.2, 4, F0); set('fx_tumbledcairn', 34, -5.6, F0); set('handcart', 40.4, .8, F0); set('cx_firecircle', 24.4, 5.2, 0); set('stonebench', 31.4, -3.6, F0); set('px_foundhole', 20.8, -3.6, 0, {}, 20); D.scatter(['fx_heather', 'fx_gorse', 'f_rocks', 'fx_tussocks', 'fx_boulders'], 12, 20, 46, -6, 6);
    return shore(D, {cover: [uv(23.6, -1.4), uv(22, -4), uv(24, -3)], turf: {k: 1.4}}, 'coldmeg', {meg: at2(meg), other: uv(24.4, 5.2), ship: uv(14.6, -1), gulls: 7, cam: uv(28.8, .2)}); };

  /* two rivers' mouths and one bank between: the channel goes right across, and the wave comes up it */
  const meetingwaters = seed => { const D = lay(seed, 'meetingwaters'), {set, spot, wob} = D, mid = v => 26.4 + .55*Math.sin(v*.5 + D.ph[2]);
    D.ground((u, v) => { const m = mid(v); return Math.abs(u - m) < 2.5 + .25*Math.sin(v*1.7 + D.ph[3]) && Math.abs(v - 3.6) > .8 ? 'w' : Math.abs(u - m) < 3.9 ? 's' : null; });
    spot('start', 42, -4); wayIn(D, [['west', 32.4, -8.8], ['far', 17.6, 2.4], ['bank', 41, 3]]); spot('mid', 32.6, 0, 2); spot('weir', 27, 3.6, 0); spot('north', 21, -1.4, 1); spot('south', 31, -2.4, 1); spot('washout', 31.6, 5.4, 1); spot('bench', 33.4, -5, 1); D.trod([[42, -4], [37, -2], [32.6, 0], [31, 2.6], [27, 3.6], [21.6, 3.4], [17.6, 2.4]], .8); D.trod([[21, -1.4], [21.6, 3.4]], .5); D.trod([[32, -9], [32.6, 0], [31.6, 5.4]], .7);
    // the way over: a bank of earth on the old culvert's back
    D.each((i, u, v) => { if (Math.abs(v - 3.6) <= .8 && Math.abs(u - mid(v)) < 3.4) D.fk[i] = SFK.sand; });
    for (const v of [-6, -3.6, -1.2, 1.6]) set('stonebench', 34.8, v, F0); set('fx_whaleback', 33.4, 7, F0); set('fx_willowfall', 19.4, -5, F0); set('fx_pollard', 18, 5.6, 0); set('fx_pollard', 38, 5.4, 1); set('px_tidepile', 30.2, 1.6, 1); D.scatter(['px_reedspire', 'fx_tussocks', 'f_bush', 'fx_driftwood', 'f_rocks'], 12, 13, 46, -7, 7);
    return shore(D, {terrain: 'marsh', coast: false, cover: [uv(31.4, 6.4), uv(30.4, 5), uv(32.8, 6.4)], turf: {k: 1.2}}, 'meetingwaters', {chan: [-7, 7].map(v => uv(mid(v), v)), midU: mid(0), ph: D.ph[2], bench: uv(34, 0), heron: uv(21.4, -4.6), cam: uv(28.6, 0)}); };

  /* the market at the mooring: planks from boat to boat over black water, a walk down the middle and one across */
  const nightboats = seed => { const D = lay(seed, 'nightboats'), {spot} = D, HI = [[24, 33, 42, 35], [32, 18, 35, 44], [20, 23, 34, 25]], on = (x, y) => HI.some(([a, b, c, d]) => x >= a && x < c && y >= b && y < d) || x + y > 86 || x + y < 26;
    D.ground((u, v, x, y) => on(x, y) ? (x + y > 86 || x + y < 26 ? null : 'p') : 'w'); const sp = (k, x, y) => { D.s[k] = [x, y]; D.keepAt(D.s[k], 0); };
    D.each((i, u, v, x, y) => { if (x >= 33 && x <= 34 && y >= 44 && x + y <= 86) { D.tiles[i] = T.FLOOR; D.used[i] = 0; D.fk[i] = SFK.plank; } if (y >= 33 && y <= 34 && x >= 42 && x + y <= 87) { D.tiles[i] = T.FLOOR; D.used[i] = 0; D.fk[i] = SFK.plank; } });
    sp('start', 33, 52); sp('bank', 50, 34); sp('mid', 33, 34); sp('south', 33, 42); sp('end', 21, 24); sp('gap', 28, 24); sp('stall', 27, 34); sp('soup', 37, 34); sp('ribbons', 33, 28); sp('north', 33, 19); sp('cust1', 25, 33); sp('cust2', 30, 34); sp('birth', 40, 33);
    const boats = []; for (const [t, x, y, v] of [['px_marketboat', 26, 31, 0], ['px_marketboat', 36, 31, 1], ['px_marketboat', 26, 35, 2], ['px_marketboat', 36, 35, 3], ['px_marketboat', 24, 21, 4], ['px_marketboat', 30, 37, 1], ['px_marketboat', 30, 26, 2], ['px_marketboat', 35, 22, 3], ['px_marketboat', 35, 38, 0]]){ const q = D.PL.put(t, x, y, v, {water: true}); if (q) boats.push([q.x, q.y, q.w, q.h]); }
    const dark = D.PL.put('px_reedpunt', 17, 25, F0, {water: true}); for (const [x, y] of [[31, 31], [35, 32], [31, 36], [29, 25], [35, 26], [42, 32], [31, 43]]) D.PL.put('px_tidepile', x, y, (x*3 + y) % 4, {water: true}); D.scatter(['px_reedspire', 'fx_tussocks', 'f_bush'], 10, 43, 50, -7, 7);
    return shore(D, {terrain: 'marsh', coast: false, turf: {k: 1.6}, cover: [[20, 24], [22, 23], [23, 24]]}, 'nightboats', {boats, dark: dark && [dark.x, dark.y, dark.w, dark.h], lamps: true, bell: [40, 32], cam: [30.5, 30.5]}); };

  /* forty rows of shags on the shore rocks, all facing the one way, and the hulk they look at */
  const congregation = seed => { const D = lay(seed, 'congregation'), {set, spot, wob} = D;
    D.ground((u, v) => { const e = 20.6 + wob(v, .9); return u < e ? 'w' : u < 33 + wob(v, .8, 1) ? 's' : null; });
    spot('start', 44, -1); wayIn(D, [['west', 33, -8.6], ['top', 42, 3.6], ['cell', 36.6, -4.6]]); spot('mid', 34.2, .4, 2); spot('pew', 34, 3.6, 1); spot('pew2', 33.6, -2.8, 1); spot('aisle', 28, 5.4, 1); spot('hulk', 23.4, 5.4, 1); spot('easel', 35.6, 5.2, 1); D.trod([[44, -1], [38, .6], [34.2, .4], [31, 4.4], [28, 5.4], [23.4, 5.4]], .7, null); D.trod([[33, -9], [36.6, -4.6], [34.2, .4]], .6);
    const rows = []; for (let k = 0; k < 11; k++){ const u = 23.4 + (k % 4)*2.1 + (k > 7 ? .6 : 0), v = -6.2 + Math.floor(k/4)*3.4 + (k % 2)*1.2; const q = set('px_shagpiles', u, v, k % 2); if (q) rows.push([q.x + .5, q.y + .5]); } set('fx_wreckbow', 20.4, 6.6, F1); set('fx_wreckribs', 21, 3, F0); set('ox_shepherdhut', 38.6, -6, F0); set('stonebench', 35.4, -1.6, F0); set('fx_highcross', 37.6, 2.6, 0); D.wrack(8, ['fx_driftwood', 'f_rocks', 'fx_boulders', 'fx_kelpheap']);
    return shore(D, {cover: [uv(23, 4.4), uv(24.4, 6), uv(22.6, 6)], turf: {k: 1.2}}, 'congregation', {rows, hulk: uv(21, 6), birds: 30, easel: uv(35, 6), cam: uv(29.2, 0)}); };

  /* the court cut in the rock salt: a round hall under the hill, the judge at the top of it and his jury down either side */
  const saltcourt = seed => { const D = lay(seed, 'saltcourt'), {set, spot, ph} = D, cu = 28.4;
    D.ground((u, v) => { const a = Math.atan2((u - cu)/1, v), R = Math.hypot((u - cu)/11.2, v/7.6) + .045*Math.sin(3*a + ph[0]) + .03*Math.sin(7*a + ph[1]); return R > 1 && !(u > cu && Math.abs(v - 1.2) < 1.3 && u < 50) && !(Math.abs(v + 5.4) < .9 && u < 24 && u > 14) ? 'x' : 't'; });
    spot('start', 44, 1.2); wayIn(D, [['door', 41.4, 1.2]]); spot('mid', 32.6, .4, 2); spot('dock', 28.6, .4, 0); spot('bar', 27, 1.8, 0); spot('jl', 27.4, -4, 1); spot('jr', 28, 4.2, 1); spot('gal', 36, -2.6, 1); spot('gal2', 36, 3.6, 1); spot('behind', 21, -4, 1); D.trod([[44, 1.2], [36, 1], [32.6, .4]], .8, null);
    const J = [[24.2, -5.2, 3], [26, -5.4, 4], [27.8, -5.6, 6], [29.6, -5.4, 5], [31.2, -5.2, 3], [24.4, 5.2, 4], [26.2, 5.5, 3], [28, 5.6, 5], [29.8, 5.5, 6], [31.4, 5.2, 4]], fig = []; for (const [u, v, l] of J){ const q = D.PL.put('px_saltfigure', ...uv(u, v).map(Math.round), l); if (q) fig.push([q.x, q.y]); }
    const judge = D.PL.put('px_saltfigure', ...uv(21, .2).map(Math.round), 0), clerk = D.PL.put('px_saltfigure', ...uv(23.4, 1.6).map(Math.round), 1); D.PL.put('px_saltfigure', ...uv(24.2, -1.6).map(Math.round), 2); set('px_foundhole', 18.8, -4.8, 0, {}, 20); set('px_saltpillar', 21.6, 4, 0); set('px_saltpillar', 34.6, -5.2, 1); set('px_saltpillar', 35, 5.6, 2); set('px_saltpillar', 38.6, -1.6, 0);
    return shore(D, {coast: false, terrain: 'cave', under: true, bg: null, fk: null, wk: null, sky: null, cover: [uv(21.6, -4.8), uv(20.4, -3.4), uv(23, -4.4)], turf: {k: 0}}, 'saltcourt', {where: {set: 'saltern', kind: 'mine', terrain: 'hills'}, jury: fig, judge: at2(judge), clerk: at2(clerk), candles: [uv(22.4, -2), uv(22.4, 2.6), uv(30.6, -6), uv(31, 6.2), uv(37, 0)], cam: uv(28.4, .2)}); };

  return Object.fromEntries(Object.entries({drownedbell, singingbank, jawbonegate, oldconstant, stwades, greylag, woodencompany, coldmeg, meetingwaters, nightboats, congregation, saltcourt}).map(([k, f]) => ['st_' + k, decked(f)])); };
