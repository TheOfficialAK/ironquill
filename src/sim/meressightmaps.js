/* The Hundred Meres' twelve roadside places, laid out (sim/sightmap.js hands its tools in and hands these out by name):
   a tower in a mere, a boat on a hill, a burning mound, a jam of logs, an otter pool, two cliffs that answer, gardens
   that float, a wood of names, a street of nests, a bath house, an orchard under water, a chapel come to by oar. Laid
   with the hands of the Grey Sound's places (wetHands), each about its one thing, each with ways in and out of its own
   (w west, e east, n far, s near). What moves there is the view's (view/meressightview.js); d.sight is never read by the
   sim. */
import { T } from './dungeon.js';
import { faced } from '../world/catalogue.js';
import { wetHands } from './soundsightmaps.js';

const LITTER = ['fx_driftwood', 'f_rocks', 'fx_fallenpine', 'f_fern'], PINES = ['px_merepine', 'px_merepine', 'px_merepine', 'px_merepine', 'fx_snagstump', 'fx_stumpfield', 'f_fern', 'f_bracken'];

export const meresMaps = tools => { const {uv, SFK} = tools, {at2, lay: lay0, wayIn, shore, decked} = wetHands(tools), F0 = faced(0, 0), F1 = faced(0, 1);
  /* a way that comes to the edge of a place goes on out of sight, winding, and never stops dead in the grass */
  const lay = (seed, id) => { const D = lay0(seed, id), trod = D.trod, on = ([u, v]) => { const f = Math.abs(v) >= 8.6 ? [u + 3*Math.sign(31 - u), v + 13*Math.sign(v)] : u >= 41 ? [u + 17, v + (v > 0 ? -3 : 3)] : u <= 19 ? [u - 15, v + (v > 0 ? 3 : -3)] : null; return f ? [f] : []; };
    D.trod = (pts, w, kind) => trod([...on(pts[0]), ...pts, ...on(pts[pts.length - 1])], w, kind); return D; };
  const mere = (D, o, id, sight) => shore(D, Object.assign({region: 'meres', terrain: 'forest', coast: false}, o), id, Object.assign({k: 'mere'}, sight));
  /* pines round the edge of a place, thick at the back of it, never on a way or over a spot */
  const wood = (D, n, u0 = 14, u1 = 24, v0 = -8, v1 = 8) => D.scatter(PINES, n, u0, u1, v0, v1);
  /* a boat's crossing from the shore at the west to the landing at the east (sim/run.js ferryBeat), as at any ferry */
  const cross = (D, x0, x1, yc, o = {}) => { for (const X of [x0, x1]) for (let y = yc - 1; y <= yc; y++) for (let x = X; x < X + 2; x++){ const i = D.at(x, y); D.tiles[i] = T.FLOOR; D.fk[i] = SFK.sand; }
    D.PL.put('landing', x0, yc - 1, faced(0, 0), {road: true, why: 'crossing'}); D.PL.put('landing', x1, yc - 1, faced(1, 2), {road: true, why: 'crossing'}); for (const X of [x0, x1]) for (let y = yc - 1; y <= yc; y++) for (let x = X; x < X + 2; x++) D.block[D.at(x, y)] = 0;
    const L = o.len || 3, a = [x0 + 2 + L/2 - .05, yc], b = [x1 - L/2 + .05, yc], put = (k, x, y, R = 1) => { D.s[k] = [x, y]; D.keepAt(D.s[k], R); };
    put('set', x0 + 1.1, yc); put('land', x1 + 1.2, yc); D.s.boat = a.slice(); D.s.quay = [x0 + 1.1, yc];
    return {ferry: Object.assign({a, b, len: L, beam: 1.5, posts: [[x0 + .3, yc - .9], [x1 + 1.7, yc - .9]], rope: 26}, o), crossing: 'ferry'}; };
  const xy = (D, k, x, y, R = 1) => { D.s[k] = [x, y]; D.keepAt(D.s[k], R); };

  /* the tower standing out of the mere, and the ridge of its nave just breaking the water like the back of a fish */
  const halfchurch = seed => { const D = lay(seed, 'halfchurch'), {set, wob, wet} = D, yc = 29;
    D.ground((u, v, x, y) => x < 19 + wob(y*.5, .9) ? null : x >= 32 && x < 43 && y >= 27 && y < 31 - (x < 34 ? 1 : 0) || x >= 38 && x < 43 && y >= 25 && y < 32 || x >= 34 && x < 37 && y === 26 || x === 35 && y === 31 || x === 43 && y > 26 && y < 30 || x > 39 && x < 42 && y === 32 ? 't' : 'w');
    const F = cross(D, 18, 32, yc); xy(D, 'start', 11, 30); xy(D, 'mid', 36.5, 29, 1); xy(D, 'sill', 38.6, 30.4, 0); xy(D, 'window', 38.6, 28.6, 0); xy(D, 'ridge', 35, 28.4, 0); xy(D, 'hut', 14.6, 27.4); xy(D, 'edge', 42.2, 31, 0); wayIn(D, []); D.s.shorew = [9, 32]; D.s.shoren = [13, 22];
    const tower = D.PL.put('px_halfchurch', 39, 25, 0); D.PL.put('px_merecottage', 11, 23, F0); D.PL.put('washline', 9, 27, 0); D.PL.put('skiff', 20, 33, F1, {water: true}); wet('px_mooring', 29, -7, 0); D.PL.put('px_chimneyout', 30, 36, 0, {water: true}); D.PL.put('px_drownroof', 26, 36, faced(1, 0), {water: true}); D.PL.put('px_chimneyout', 27, 21, 1, {water: true}); D.PL.put('px_chimneyout', 45, 22, 0, {water: true}); for (const [x, y, f] of [[23, 40, faced(2, 1)], [31, 41, faced(3, 1)], [38, 40, faced(4, 2)], [29, 17, faced(5, 1)], [36, 18, faced(2, 0)], [47, 29, faced(1, 3)], [44, 41, faced(5, 0)]]) D.PL.put('px_drownroof', x, y, f, {water: true}); D.PL.put('px_chimneyout', 27, 39, 1, {water: true}); D.PL.put('px_chimneyout', 33, 45, 0, {water: true}); D.PL.put('skiff', 34, 36, F0, {water: true}); for (let k = 0; k < 9; k++) D.PL.put(D.r.pick(PINES), D.r.int(2, 9), D.r.int(12, 48), 0); for (const [x, y] of [[21, 25], [22, 37], [20, 40], [35, 32], [39, 33], [43, 32], [32, 30], [44, 24], [36, 25]]) D.PL.put('px_reedbed', x, y, x & 3, {water: true}); for (const [t, x, y] of [['tx_rubble', 41, 31], ['ox_rubble', 34, 26], ['fallenstone', 35, 31], ['tx_rubble', 38, 31]]) D.PL.put(t, x, y, x & 1);
    return mere(D, Object.assign({cover: [[41.4, 31], [40.4, 31.4], [42.4, 30.4]], turf: {k: 1.2}}, F), 'halfchurch', {tower: at2(tower), cock: tower && [tower.x + 2.5, tower.y + 2.5], pigeons: 7, lilies: 22, cam: [33, 28]}); };

  /* the old hauling way straight up the hill, a boat stopped in the middle of it, and forty years of garden round her */
  const highboat = seed => { const D = lay(seed, 'highboat'), {set, spot} = D;
    const boat = set('px_highboat', 28.6, -.2, F0, {}, 30);      /* (first, for the way runs up to her at both ends) */
    spot('start', 42, 2.4); wayIn(D, [['up', 18.6, -.6], ['east', 31.6, 8.8]]); spot('mid', 33.4, 2.6, 2); spot('gate', 31.4, 3.6, 1); spot('bow', 28, 3.2, 1); spot('stern', 34.4, -.4, 1); spot('rope', 22, -.4, 1); spot('beans', 31, -4.4, 1); spot('porch', 29.4, 3.4, 1);
    D.trod([[15, -.2], [19.4, -.3], [23.6, .2]], 1); D.trod([[36.6, 1.4], [41, -.1], [47, -.2]], 1); D.trod([[23.4, .4], [25.4, 3], [29.4, 3.6]], .55); /* (the old way stops at her keel at both ends, forty years of grass under her, and a foot path goes round) */ D.trod([[37, 2], [33.4, 2.6], [31.4, 3.6], [29.4, 3.4]], .7); D.trod([[31.6, 9.4], [32.4, 6], [33.4, 2.6]], .6);
    set('px_boatgate', 32.4, 4.8, F0); set('ox_beanrows', 29.4, -5.6, F0); set('ox_kitchenplot', 26.6, 5, F0); set('ox_beanrows', 25.6, -4.6, F1); set('coop', 34.4, 6, F0); set('washline', 27.4, 6.8, 0); set('rainbarrel', 25.2, 3.2, 0); set('px_haulsheave', 19.8, -2.2, 0); set('px_uphatch', 20.2, 1.8, 0, {}, 20); set('stonebench', 35.2, 4.6, F0); wood(D, 11, 14, 22, -8, 8); wood(D, 6, 36, 47, -8, -3); wood(D, 5, 40, 47, 6, 9);
    return mere(D, {cover: [uv(20.8, .6), uv(21.6, 1.4), uv(20, -.6)], turf: {k: 1.6}}, 'highboat', {boat: boat && [boat.x, boat.y, boat.w, boat.h], hens: 5, cat: uv(30.6, 5.4), way: [uv(16, -.2), uv(44, -.2)], cam: uv(29.4, .8)}); };

  /* the mound, black and smoking, in a clearing it has made for itself, and the trodden ring that goes round and round it */
  const tarmound = seed => { const D = lay(seed, 'tarmound'), {set, spot, ph} = D;
    D.ground((u, v) => Math.hypot(u - 28.6, (v + .2)) < 6.4 + .3*Math.sin(5*Math.atan2(v, u - 28.6) + ph[0]) ? 's' : null);
    spot('start', 42, -2.4); wayIn(D, [['west', 28, -9.2], ['east', 26.4, 9]]); spot('mid', 33.6, .2, 1); spot('n', 23.8, .4, 1); spot('w', 28.8, -4.6, 1); spot('e', 28.4, 4.6, 1); spot('fire', 36, 4, 1); spot('mouth', 34.2, -2.8, 1); spot('sit', 37.2, 2.2, 1);
    D.trod([[33.6, .2], [32.4, -3.4], [28.8, -4.8], [24.8, -3.4], [23.8, .4], [25, 3.6], [28.4, 4.8], [32.2, 3.4], [33.6, .2]], .8, null); D.trod([[42, -2.4], [37, -1], [33.6, .2]], .7); D.trod([[28, -9.2], [28.8, -4.6]], .6);
    const mound = set('px_tarmound', 28.6, -.1, 0, {}, 30); set('f_kegs', 36.4, -4.4, 0); set('f_barrels', 37.8, -3.2, 1); set('px_tartrough', 34.8, -4.6, F0, {}, 20); set('woodstack', 22, 5.8, F0); set('woodstack', 20.8, -4.6, F1); set('cx_firecircle', 36.4, 5.6, 0); set('ox_shepherdhut', 38.6, 7, F0); set('px_uphatch', 21.6, 2.8, 0, {}, 20); wood(D, 16, 13, 21, -8, 8); wood(D, 7, 36, 47, -8, -5); wood(D, 5, 40, 48, 4, 8);
    return mere(D, {cover: [uv(22.6, 2.4), uv(23, 3.4), uv(22, 1.6)], turf: {k: 1.5}}, 'tarmound', {mound: mound && [mound.x + mound.w/2, mound.y + mound.h/2], night: true, owls: 2, cam: uv(29.6, 0)}); };

  /* the river with an elbow in it, packed from bank to bank with logs; the one way across is over the top of them */
  const crooknarrows = seed => { const D = lay(seed, 'crooknarrows'), {set, spot, wob} = D, mid = v => 29 + 2.2*Math.sin(v*.34 + .3) + (v > 2 ? (v - 2)*.5 : 0), jam = (u, v) => Math.abs(v - .2 + .4*Math.sin(u*1.3)) < 3.4;
    const logs = []; D.ground((u, v, x, y) => { const q = Math.abs(u - mid(v)); if (q > 4.2 + .4*wob(v)) return q < 5 ? 's' : null; if (jam(u, v)){ logs.push([x, y]); return 'c'; } return 'w'; });
    spot('start', 42.6, .6); wayIn(D, [['far', 19.4, -.8], ['west', 36.4, -8.2]]); spot('mid', 35.4, .6, 2); spot('onlogs', 31, .4, 1); spot('key', 28.6, 1.6, 1); spot('dog', 28.4, -1.4, 1); spot('bank2', 22.4, .2, 1); spot('up', 34.4, -5.4, 1); spot('down', 35.6, 5.4, 1); D.trod([[42.6, .6], [38, .8], [35.4, .6]], .8); D.trod([[35.4, .6], [31, .4], [28.6, 1], [25, .2], [22.4, .2], [19, -.8]], .8, null); D.trod([[28.6, 1], [28.4, -1.4]], .6, null);
    for (const [u, v, f] of [[32, 2.9, F0], [30.2, 3.6, F1], [26.6, 3, F0], [32.4, -2.6, F1], [30, -3.3, F0], [26.2, -2.6, F1]]) set('px_logheap', u, v, f, {}, 16); set('px_logpile', 37.4, 4.4, F0); set('px_logpile', 38.4, -5, F1); set('fx_stumpfield', 37.2, -2.8); set('px_uphatch', 36.6, 6.8, 0, {}, 16); set('fx_boulders', 34.6, 6.6, F0); wood(D, 13, 12, 21, -8, 8); wood(D, 6, 39, 48, -8, -3); wood(D, 6, 39, 48, 3, 8);
    return mere(D, {cover: [uv(28, 2.4), uv(27.2, 1.8), uv(29.2, 2.4)], turf: {k: 1.4}}, 'crooknarrows', {logs, key: uv(28.6, 2.2), flow: 1, cam: uv(30, .4)}); };

  /* the pool under the trees: a landing with nets on it, two huts, and the better one is not for people */
  const ottermen = seed => { const D = lay(seed, 'ottermen'), {set, spot, wob, wet} = D;
    D.ground((u, v, x, y) => { const p = Math.hypot((u - 25)/6.8, (v + .4)/6.6) + .05*Math.sin(3*Math.atan2(v, u - 25) + D.ph[0]); if (x >= 25 && y >= 25 && y <= 26 && p < 1.06) return 'p'; if (p > 1) return p < 1.12 ? 's' : null; return x >= 25 && x <= 30 && y >= 25 && y <= 26 || x >= 25 && x <= 26 && y >= 23 && y <= 26 ? 'p' : 'w'; });
    spot('start', 42, -1.6); wayIn(D, [['west', 33, -8.8], ['east', 33.6, 8.6]]); spot('mid', 33.8, .8, 2); xy(D, 'stage', 29.5, 26.1, 0); xy(D, 'end', 25.9, 24, 0); xy(D, 'plank', 27.4, 26, 0); spot('nets', 33.4, -4, 1); spot('hut', 36, 3.6, 1); spot('edge', 32.4, 3.4, 1); D.trod([[42, -1.6], [37, 0], [33.8, .8], [31.6, 1.8], [29.4, 1.9]], .8); D.trod([[33.8, .8], [33.4, -4], [33, -8.8]], .6);
    const hut = set('px_merecottage', 37.8, 5.8, F0), den = set('px_otterlodge', 31.8, 5.4, F0); set('px_netframe', 35, -5, F0); set('px_netframe', 32, -6.2, F1); set('fx_creels', 36.4, -2.8, F0); set('fx_dryrack', 39, .8, F0); wet('px_reedpunt', 24.4, -4.6, F0); wet('px_drownroof', 21.6, 2, F0); for (const [u, v] of [[19.6, -3], [20.4, 4], [24.6, 5.4]]) wet('px_reedbed', u, v, 0); wood(D, 11, 12, 18, -8, 8); wood(D, 7, 39, 48, -8, -3);
    return mere(D, {cover: [uv(31.8, -1.6), uv(31.6, -2.6), uv(32.4, -.6)], turf: {k: 1.6}}, 'ottermen', {otters: 6, flue: uv(23, 2.2), pool: uv(25, -.4), den: at2(den), hut: at2(hut), lilies: 9, cam: uv(29.4, 0)}); };

  /* two heads of rock with a deep narrow mere between; to get from one to the other you go all the way back round */
  const shoutrock = seed => { const D = lay(seed, 'shoutrock'), {set, spot, wob, wet} = D;
    D.ground((u, v) => { const gap = (36.6 - u)*.24 + 1.2 + .3*wob(u, .8); return Math.hypot((u - 23.4)/1.7, v/2.5) < 1 + .16*Math.sin(3*Math.atan2(v, u - 23.4) + 1) ? 'x' : u < 36.4 && Math.abs(v) < gap ? 'w' : u < 20.4 + wob(v, .9) ? 'x' : u < 22 && Math.abs(v) < gap + 1.4 ? 'x' : null; });
    spot('start', 45, 0); wayIn(D, [['west', 34, -9], ['east', 34, 9]]); spot('mid', 39, 0, 2); spot('left', 28.6, -5.2, 1); spot('right', 28.6, 5.2, 1); spot('shingle', 37.8, 1.6, 1); spot('crack', 24.4, 5.8, 1); spot('horn', 27.2, -5.8, 1); D.trod([[45, 0], [39, 0], [35.4, -3], [31.4, -4.6], [28.6, -5.2]], .7); D.trod([[39, 0], [35.4, 3], [31.4, 4.6], [28.6, 5.2], [24.4, 5.8]], .7); D.trod([[34, -9], [34.6, -5], [35.4, -3]], .6, null); D.trod([[34, 9], [34.6, 5], [35.4, 3]], .6, null);
    const hl = set('px_ferryhorn', 27, -4, 0, {}, 16), hr = set('px_ferryhorn', 27, 4, 1, {}, 16); set('px_merecottage', 31.4, -8, F0); set('px_merecottage', 31.4, 8, F1); wet('px_mereferry', 29.4, 0, F0); set('fx_boulders', 24.8, -6.6, F0); set('fx_boulders', 25.8, 7.6, F1); set('px_uphatch', 23.4, 7, 0, {}, 16); set('fx_waycairn', 41, -2.4); wood(D, 10, 36, 48, -8, -4); wood(D, 10, 36, 48, 4, 8);
    return mere(D, {terrain: 'hills', cover: [uv(23.8, 6), uv(24.6, 6.6), uv(23.8, 5.2)], turf: {k: 1.3}}, 'shoutrock', {left: hl && at2(hl), right: hr && at2(hr), crows: 5, cam: uv(30.6, 0)}); };

  /* rafts of weed and mud as long as a street, staked, planted to the edge, with planks from one to the next */
  const floatgardens = seed => { const D = lay(seed, 'floatgardens'), {set, wob, r} = D, beds = [[17, 21, 14], [17, 27, 14], [17, 33, 14], [17, 39, 11]], inBed = (x, y) => beds.findIndex(([a, b, n]) => x >= a && x < a + n && y >= b && y < b + 3);
    D.ground((u, v, x, y) => { if (x > 36 + wob(y*.5, .9)) return null; const b = inBed(x, y); if (b >= 0 && b < 3) return 's'; if (x >= 31 && x <= 32 && y >= 21 && y <= 37) return 'p'; if (y >= 31 && y <= 32 && x >= 33 && x <= 38) return 'p'; return 'w'; });
    xy(D, 'start', 48, 32); xy(D, 'mid', 34, 32, 0); xy(D, 'cross', 32, 29, 0); xy(D, 'bed1', 29, 22.5, 0); xy(D, 'bed2', 28, 28.5, 0); xy(D, 'bed3', 28, 34.5, 0); xy(D, 'tip2', 19, 28.5, 0); xy(D, 'tip3', 19, 34.5, 0); xy(D, 'row2', 23, 28.5, 0); xy(D, 'row3', 23, 34.5, 0); xy(D, 'shoren', 44, 20); xy(D, 'shores', 45, 44); xy(D, 'yard', 40, 31.5, 1);
    D.PL.put('px_gardenshed', 17, 39, F0, {water: true});      /* (the last bed is no ground of ours: it floats, and may be elsewhere) */
    for (const [a, b, n] of beds){ for (let x = a; x < a + n; x += 2){ if (r() < .8) D.PL.put(r.pick(['px_meremarrow', 'px_meremarrow', 'ox_beanrows']), x, b, r.int(0, 3), b === 39 ? {water: true} : {}); } for (let x = a + 1; x < a + n - 1; x += 2) if (![19, 23, 28, 29].includes(x) && r() < .82) D.PL.put('px_bedgreens', x, b + 2, r.int(0, 2), b === 39 ? {water: true} : {}); for (const x of [a + 2, a + 9]) if (x < a + n) D.PL.put('px_gardenpole', x, b + 3, r.int(0, 3), {water: true}); for (let k = 0; k < 1; k++){ const X = r.int(a, a + n - 1); D.PL.put('px_gardenpole', X, b - 1, k, {water: true}); } }
    const crow = D.PL.put('ox_scarecrow', 26, 41, 0, {water: true}); D.PL.put('skiff', 34, 26, F1, {water: true}); D.PL.put('px_reedpunt', 33, 36, F1, {water: true}); D.PL.put('px_reedpunt', 26, 25, F0, {water: true}); D.PL.put('px_reedpunt', 22, 37, F0, {water: true}); D.PL.put('px_merecottage', 42, 25, F0); D.PL.put('ox_beanrows', 41, 36, F0); D.PL.put('f_kegs', 40, 29, 0); D.PL.put('handcart', 39, 34, F0); for (let k = 0; k < 14; k++) D.PL.put(r.pick(PINES), r.int(46, 56), r.int(8, 52), 0);
    return mere(D, {terrain: 'marsh', cover: [[20.5, 28.4], [21.5, 29.2], [19.5, 29.4]], turf: {k: .8}}, 'floatgardens', {beds: beds.map(([a, b, n]) => [a, b, n]), adrift: 3, crow: crow && [crow.x, crow.y], lilies: 10, ducks: 5, cam: [28.6, 30.6]}); };

  /* the road through the wood where each tree was somebody: old ones leaning, new ones pale where the bark was cut */
  const namepines = seed => { const D = lay(seed, 'namepines'), {set, spot} = D;
    spot('start', 43, 3); wayIn(D, [['far', 17.4, -4.4], ['west', 34, -8.8]]); spot('mid', 31.6, .6, 2); spot('fresh', 27, -2.4, 1); spot('row', 29.4, 3.6, 1); spot('row2', 33.4, -3.2, 1); spot('tree', 27.4, 4.6, 1); spot('path', 22.4, -5.4, 1); spot('road2', 37.4, 2.4, 1); D.trod([[47, 4], [43, 3], [37.4, 2.4], [31.6, .6], [26.6, -.4], [21.6, -3], [16, -4.6]], .9); D.trod([[34, -9], [33.4, -3.2], [31.6, .6]], .6, null);
    const pines = []; for (const [u, v, k] of [[25.4, -4, 0], [27.6, -5, 1], [29.6, -4.6, 2], [31.4, -5.4, 0], [35.4, -5, 1], [25.6, 2.2, 2], [27.2, 6, 0], [29.8, 5.6, 1], [32.6, 5, 2], [35.2, 5.6, 0], [23.4, .8, 1], [22.6, 4, 2], [38.6, 5.4, 1], [38.8, -2, 0], [36.2, -1.2, 2]]){ const q = set('px_namepine', u, v, k, {}, 14); if (q) pines.push([q.x + q.w/2, q.y + q.h/2]); }
    set('stonebench', 30.8, 2.8, F0); set('px_uphatch', 21, -6.4, 0, {}, 16); wood(D, 18, 12, 21, -8, 8); wood(D, 8, 39, 48, -8, -2); wood(D, 5, 40, 48, 6, 8);
    return mere(D, {cover: [uv(23.6, -4.4), uv(24.2, -5.4), uv(22.6, -4.4)], turf: {k: 2, of: ['f_fern', 'f_fern', 'f_tallgrass']}}, 'namepines', {pines, fresh: uv(26, -3.4), beams: 5, cam: uv(30, .2)}); };

  /* a street of dead pines out in the shallows with a nest on every one, and a spit of shingle to look at them from */
  const ospreyposts = seed => { const D = lay(seed, 'ospreyposts'), {set, spot, wob, wet} = D;
    D.ground((u, v) => { const e = 33 + wob(v, .9), spit = u > 25 && Math.abs(v - .4 + .7*Math.sin(u*.6)) < .5 + (u - 25)*.26 + wob(u*1.7, .35); return u > e + 1.2 ? null : u > e || spit ? 's' : 'w'; });
    spot('start', 44, -3); wayIn(D, [['west', 36, -8.8], ['east', 36.4, 8.6]]); spot('mid', 34.6, .6, 2); spot('spit', 28.6, .2, 1); spot('foot', 26.2, .8, 0); spot('hide', 37, -4.6, 1); spot('reeds', 34.8, 5.6, 1); D.trod([[44, -3], [39, -1], [34.6, .6], [28.6, .2]], .7, null); D.trod([[36.4, 9], [34.8, 5.6], [34.6, .6]], .6, null);
    const posts = []; for (const [u, v, k] of [[23.8, 1.4, 0], [25.6, -4.4, 1], [21.4, -3.2, 2], [27.6, 5.2, 0], [22.4, 6, 1], [18.6, 1.4, 2], [29.6, -5.4, 0]]){ const q = wet('px_ospreypost', u, v, k); if (q) posts.push([q.x + q.w/2, q.y + q.h/2]); }
    set('px_birdhide', 38, -5.8, F0); const pipe = wet('px_airpipe', 31.6, 6.6, F0) || set('px_airpipe', 34, 7, F0); for (const [u, v] of [[31.4, -3.6], [31.2, 4.4], [30.4, 7.4], [27, -7]]) wet('px_reedbed', u, v, 0); D.scatter(LITTER, 9, 33, 38, -8, 8); wood(D, 14, 39, 48, -8, 8);
    return mere(D, {cover: [uv(33.8, 6), uv(34.2, 6.8), uv(33.6, 5.2)], turf: {k: 1.8}}, 'ospreyposts', {posts, pipe: pipe && at2(pipe), nest: posts[0], birds: 3, cam: uv(28.4, .4)}); };

  /* a black log hut with smoke coming out at the door, a plank, and a cold mere at the end of the plank */
  const smokebath = seed => { const D = lay(seed, 'smokebath'), {set, spot, wob, wet} = D;
    D.ground((u, v, x, y) => { const e = 26.4 + wob(v, .9); if (y >= 28 && y <= 29 && x >= 17 && x <= 29) return u > e + .4 ? 's' : 'p'; return u < e ? 'w' : u < e + 1.1 ? 's' : null; });
    spot('start', 43, 2); wayIn(D, [['west', 34, -8.8], ['east', 32, 8.8]]); spot('mid', 34.4, 3, 2); spot('door', 31.6, .8, 1); spot('bench', 35.4, -2.2, 1); xy(D, 'plank', 24.6, 29, 0); xy(D, 'jump', 18.2, 29, 0); spot('cool', 29.4, 3.6, 1); spot('back', 32.4, -6, 1); D.trod([[43, 2], [38, 3], [34.4, 3], [31.6, .8], [29.4, .4]], .8); D.trod([[34, -8.8], [35.4, -2.2], [34.4, 3]], .6, null);
    const hut = set('px_smokebath', 31, -2.4, F0, {}, 30); set('woodstack', 28.2, -6.2, F0); set('stonebench', 36.6, -.8, F0); set('px_birchheap', 34.4, 5.6, 0); set('rainbarrel', 32.8, 3.4, 0); set('washline', 37.4, 5.8, 0); set('px_uphatch', 31.2, -7.6, 0, {}, 16); wet('skiff', 24, 3.4, F1); for (const [u, v] of [[20.6, -2], [22, 5.6], [25, 6.8]]) wet('px_reedbed', u, v, 0); wood(D, 12, 38, 48, -8, -1); wood(D, 6, 40, 48, 4, 8);
    return mere(D, {cover: [uv(31.4, -6.6), uv(32.4, -7.4), uv(30.6, -6.2)], turf: {k: 1.5}}, 'smokebath', {hut: hut && [hut.x, hut.y, hut.w, hut.h], jump: [16.4, 29], lilies: 6, loons: 2, cam: uv(29.6, .2)}); };

  /* apple trees up to their necks in green water, planks to the nearest, and stone steps going down by the ninth */
  const drownorchard = seed => { const D = lay(seed, 'drownorchard'), {set, wob, wet} = D;
    D.ground((u, v, x, y) => { if (x > 38 + wob(y*.5, .8)) return x < 39.4 + wob(y*.5, .8) ? 's' : null; if (y >= 29 && y <= 30 && x >= 23) return 'p'; if (x >= 27 && x <= 28 && y >= 30 && y <= 36 || x >= 26 && x <= 27 && y >= 23 && y <= 29) return 'p'; if (x >= 21 && x <= 24 && y >= 28 && y <= 31) return 't'; return 'w'; });
    xy(D, 'start', 49, 30); xy(D, 'mid', 35, 30, 0); xy(D, 'cross', 28, 30, 0); xy(D, 'north', 27, 24.4, 0); xy(D, 'south', 28, 35.4, 0); xy(D, 'steps', 24, 30, 0); xy(D, 'edge', 24.4, 28.6, 0); xy(D, 'press', 42, 27, 1); xy(D, 'shoren', 46, 18); xy(D, 'shores', 46, 42);
    const trees = []; for (const [x, y, k] of [[30, 25, 0], [33, 23, 1], [30, 21, 2], [24, 24, 0], [21, 22, 1], [31, 33, 2], [34, 35, 0], [30, 37, 1], [24, 34, 2], [20, 35, 0], [17, 26, 1], [17, 31, 2], [24, 39, 1], [35, 39, 2], [36, 19, 0]]){ const q = D.PL.put('px_drownapple', x, y, k, {water: true}); if (q) trees.push([q.x + q.w/2, q.y + q.h/2]); }
    D.PL.put('px_orchardsteps', 21, 28, 0); D.PL.put('skiff', 30, 31, F0, {water: true}); D.PL.put('skiff', 23, 26, F1, {water: true}); D.PL.put('px_applenet', 33, 31, F0, {water: true}); D.PL.put('px_merecottage', 43, 22, F0); D.PL.put('ox_applecrates', 41, 25, F0); D.PL.put('f_kegs', 43, 28, 0); D.PL.put('handcart', 41, 32, F0); for (let k = 0; k < 11; k++) D.PL.put(D.r.pick(PINES), D.r.int(48, 56), D.r.int(8, 50), 0);
    return mere(D, {cover: [[23.6, 28.6], [23.6, 31.2], [22.8, 31.4]], turf: {k: 1.4}}, 'drownorchard', {trees, apples: 26, steps: [22, 29], cam: [29.4, 29.4]}); };

  /* the chapel on its green point, its landing longer than itself, and the boats drawn up in rows like pews */
  const rowchapel = seed => { const D = lay(seed, 'rowchapel'), {set, wob} = D, yc = 31;
    D.ground((u, v, x, y) => x < 13 + wob(y*.5, .8) ? null : x > 33 + wob(y*.5, 1) - (y < 30 ? (30 - y)*.22 : 0) || y < 13 + wob(x*.5, .8) && x > 26 ? (x < 34.4 + wob(y*.5, 1) - (y < 30 ? (30 - y)*.22 : 0) ? 's' : null) : 'w');
    const F = cross(D, 12, 32, yc, {len: 6, boat: 'px_churchboat', sail: true}); xy(D, 'start', 6, 31); xy(D, 'mid', 38, 31, 1); xy(D, 'door', 42, 28, 1); xy(D, 'yard', 39.6, 34.4, 1); xy(D, 'boats', 36, 25, 1); xy(D, 'graves', 45, 35, 1); xy(D, 'roadn', 44, 14); xy(D, 'east', 54, 31); xy(D, 'strand', 35, 28.4, 0);
    const kirk = D.PL.put('px_rowchapel', 41, 21, F0); for (const [x, y, k] of [[25, 24, faced(1, 0)], [17, 19, faced(2, 1)], [24, 12, faced(4, 0)]]) D.PL.put('px_churchboat', x, y, k, {water: true}); D.PL.put('px_oarrack', 37, 22, F1); D.PL.put('px_oarrack', 39, 37, F0); for (const y of [36, 39]) for (let x = 42; x < 49; x++) if (x*y % 47) D.PL.put('px_oargrave', x, y, x*3 + y & 3); /* (two benches of them, side by side as they rowed) */ D.PL.put('fx_highcross', 51, 33, 0); D.PL.put('stonebench', 38, 28, F1); D.PL.put('px_merecottage', 4, 24, F0); for (let k = 0; k < 12; k++) D.PL.put(D.r.pick(PINES), D.r.int(48, 56), D.r.int(6, 50), 0); for (let k = 0; k < 7; k++) D.PL.put(D.r.pick(PINES), D.r.int(1, 9), D.r.int(12, 48), 0);
    return mere(D, Object.assign({cover: [[34.6, 27], [34.8, 28.4], [35.2, 25.6]], turf: {k: 1.6}}, F), 'rowchapel', {kirk: kirk && [kirk.x, kirk.y, kirk.w, kirk.h], sixth: [29.5, 29], swans: 3, lilies: 6, cam: [38, 28.4]}); };

  const over = {ottermen, floatgardens, smokebath, drownorchard}, dry = {halfchurch, highboat, tarmound, crooknarrows, shoutrock, namepines, ospreyposts, rowchapel};
  return Object.fromEntries([...Object.entries(dry), ...Object.entries(over).map(([k, f]) => [k, decked(f)])].map(([k, f]) => ['st_' + k, f])); };
