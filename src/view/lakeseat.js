/* The Great Bridge over the mere, lived in (the lake fortress, 470 on): a street of shops over the water, its stalls,
   the people of its day, boats going under its arches. View only: nothing in the sim knows of it, nothing is kept.
   The water is the ground's own plane; the bridge stands up out of it (view/lakeart.js), so whoever and whatever is on
   it is drawn deckZ above the cell it stands on (heave, view/world.js), and the boats pass under. */
import { T } from '../sim/dungeon.js';
import { findPath, WALK } from '../sim/path.js';
import { BRIDGE, LONG, deckZ, lakeArt, BRIDGE_PARTS, bayMirror, HOUSES, HOUSE_V, CHAPEL, lakeWarm, pierFoot, foamAt, ENDS, LEAF, GATEWORK, towerTip } from './lakeart.js';
import { art } from './propart.js';
import { boatNow, boatSteps, boatReady, wayOf, LOOK_N, BOATS, beamAt } from './boats.js';
import { rigDraw } from './rig.js';
import { crowdStep } from './crowd.js';
import { idleLife } from './chatter.js';
import { turnTo } from './steady.js';
import { cloth, guildFlag } from './bannerart.js';
import { guildCols, heraldryOf } from '../sim/heraldry.js';

const HANDS = ['tf_docker', 'tf_man_d', 'tf_man_a', 'tf_sailor', 'tf_man_c', 'tf_woman_a', 'tf_farmer'];
export const LAKESEAT = {W: 216, H: 90, X0: 54, Y0: 34, folk: 40, boats: 5, pace: 1.15};
const {X0, Y0} = LAKESEAT, V1 = BRIDGE.W, A = BRIDGE.L, S0 = BRIDGE.street[0], S1 = BRIDGE.street[1];
const h2 = (a, b, c) => { let n = (a*374761393 + b*668265263 + (c | 0)*1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0)/4294967296; };
const nz = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f*f*(3 - 2*f), v = g*g*(3 - 2*g); return (h2(X, Y, s)*(1 - u) + h2(X + 1, Y, s)*u)*(1 - v) + (h2(X, Y + 1, s)*(1 - u) + h2(X + 1, Y + 1, s)*u)*v; };
const pick = L => L[Math.floor(Math.random()*L.length)], span = (a, b) => a + Math.random()*(b - a);

const ROAD = ENDS.shore.foot + ENDS.shore.run, ISLE0 = -52, FAR0 = 158;      /* where the road takes over, and where people come from and go to, well off the picture */
/* the water, the island's foot at one end and the shore at the other, both wandering */
function laid(){ const {W, H} = LAKESEAT, n = W*H, d = {W, H, kind: 'scene', map: 'mere', mere: true, region: 'heartland', terrain: 'farm', coast: false, rock: 'plain', bg: '#16324a', under: false, lastFloor: false, tiles: new Uint8Array(n).fill(T.WATER), block: new Uint8Array(n), fk: new Uint8Array(n).fill(6), wk: new Uint8Array(n), sky: new Uint8Array(n).fill(1), road: new Uint8Array(n), decals: [], props: [], deco: [], traps: [], gates: [], objs: [], low: [], hide: null, rooms: [{id: 0, x: 0, y: 0, w: W, h: H, cx: W >> 1, cy: H >> 1}], roomOf: new Int16Array(n), start: [W/2, H/2], stairs: null, exit: -1, spots: {}, line: null, ford: [], stream: null, olights: []};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const u = x + .5 - X0, v = y + .5 - Y0, i = y*W + x, w = (nz(x*.16, y*.16, 5) - .5)*9 + (nz(x*.5, y*.5, 6) - .5)*3, c = (v - 8)/30, near = Math.min(1, Math.abs(v - 8.5)/14), IS = -29.5 - 7*c*c + 4*Math.sin(v*.16)*near, SH = 109 + (6*Math.sin(v*.11 + 1) + 4*Math.sin(v*.23 + 4))*near, isle = u + w*near < IS, shore = u + w*near > SH; if (!isle && !shore) continue; d.tiles[i] = T.FLOOR; d.fk[i] = 4;
    /* the lane up the island from the foot of the ramp; a strip of shingle where the grass meets the lake */
    const wet = isle ? IS - u - w*near : u + w*near - SH; if (isle && u < ENDS.isle.foot - ENDS.isle.run + 1 && Math.abs(v - 8.6 - Math.sin(u*.3)*.8) < 3.4) d.fk[i] = 3; else if (shore && Math.hypot((u - ROAD)*.8, v - 8.6) < 5.2 + w*.5) d.fk[i] = 3; else if (wet < 1.1 + nz(x*.4, y*.4, 9)*1.8) d.fk[i] = 5; }
  for (let y = Y0 + 4; y < Y0 + 13; y++) for (let x = X0 + ROAD - 1; x < W; x++) d.road[y*W + x] = 1;
  d.line = {y0: Y0 + 8.6, amp: 1, f: .12, ph: 0, hw: 2.2, cross: null, flat: {x: X0 + ROAD, r: 9}, x0: X0 + ROAD + 3.4};
  /* the yard where the road comes to the bridge, trodden bare by everyone who ever waited there: wheel tracks turning in and out of it, and a path down to the boats */
  const wk = (...L) => L.forEach(([a, b, c, e, hw]) => d.walks.push([X0 + a, Y0 + b, X0 + c, Y0 + e, hw])); d.walks = [];
  wk([125, 15.2, 134, 16.6, 2.5], [127, 17.5, 136, 19, 1.7], [134, 15, 141, 12.8, 1.5], [124.5, 17, 119, 23, .55], [119, 23, 115.6, 30, .5], [136, 19.6, 143, 27, .5], [143, 27, 146, 36, .45], [126, 2.6, 137, 2.2, 1.5], [137, 2.2, 143, 4.6, .9]);
  for (const o of [0, 1.15]) wk([144 + o, 13, 139 + o, 17.4, .15], [139 + o, 17.4, 134 + o, 20.6, .14], [134 + o, 20.6, 131 + o, 25.5, .13], [131 + o, 25.5, 131.5 + o, 33, .12], [131.5 + o, 33, 135 + o, 44, .11]);
  return d; }

/* what grows by the lake: copses, each about a middle of its own with its own sort of tree and a skirt of fern and bramble,
   open grass between them. [u, v, how far it reaches, how many, its trees] */
const COPSES = [[117, 41, 7, 9, 'fir'], [126, 31, 4.5, 6, 'birch'], [143, 42, 7.5, 9, 'mixed'], [151, 25, 5.5, 7, 'fir'], [122, 53, 6, 8, 'mixed'], [134, 56, 6, 7, 'fir'], [152, 52, 6, 7, 'birch'], [122, -14, 6, 9, 'fir'], [134, -18, 6.5, 9, 'mixed'], [147, -12, 7, 10, 'fir'], [143, -28, 6, 8, 'fir'], [126, -28, 5, 7, 'birch'], [155, -2, 4.5, 6, 'mixed'], [158, -24, 5, 7, 'fir'],
  [-42, -14, 6, 9, 'fir'], [-48, 26, 6, 9, 'mixed'], [-39, 38, 5, 6, 'birch'], [-47, -28, 5, 7, 'mixed'], [-50, 46, 5, 7, 'fir']];
const SORTS = {fir: ['fir', 'fir', 'fir', 'fir', 'larch', 'birch'], birch: ['birch', 'birch', 'birch', 'oak', 'fir'], mixed: ['oak', 'oak', 'birch', 'fir', 'oak']}, SKIRT = ['fx_fernbank', 'fx_bramblebank', 'fx_bramble', 'fx_hazelcopse', 'fx_fernbank', 'fx_blackthorn'];
/* rock comes up in two places and lies about them, big by small; the rest stands by itself where a hand or the water left it: [kind, look, u, v] */
const LONE = [['fx_outcrop', 1, 121.5, 35.5], ['fx_flatrock', 0, 120.4, 37.6], ['fx_rockpile', 2, 123.9, 37.4], ['fx_boulderfield', 2, 138.6, 32.4], ['fx_flatrock', 2, 141.9, 33.8], ['fx_erratic', 1, 155, 34], ['fx_outcrop', 2, 117, -7.5], ['fx_rockpile', 1, 119.6, -5.6], ['fx_boulderfield', 1, 139, -7.6], ['fx_outcrop', 3, -40, 24], ['fx_rockpile', 0, -38, 21.6], ['fx_erratic', 0, -44, -5],
  ['fx_fallenbirch', 1, 129.5, 36.4], ['fx_mossylog', 1, 146.5, 47], ['fx_gorse', 1, 136.5, 26.6], ['fx_gorse', 2, 139.4, 27.8], ['fx_gorse', 0, 126.4, 24.4], ['fx_bramble', 2, 148.4, 19.6], ['fx_hazelcopse', 1, 147.4, 31.5]];
/* who waits to cross while the carts ahead are looked over: [u, v, facing, who] */
const WAIT = [[126.2, 13.2, -1, 'tf_farmer'], [128.3, 16.9, 1, 'tf_n_woman_a'], [129.4, 17.1, -1, 'tf_n_child_a'], [133.9, 17.3, -1, 'tf_merchant'], [136.9, 14.6, -1, 'tf_docker']];
const WILLOWS = [[114.6, 23.6], [118.6, -3.4], [117.4, 46.4], [-36.4, 27.6]];

const FOLK = ['tf_n_man_a', 'tf_n_man_c', 'tf_n_woman_a', 'tf_n_woman_c', 'tf_n_child_a', 'tf_n_elder', 'tf_farmer', 'tf_merchant', 'tf_noble_f', 'tf_noble_m', 'tf_docker', 'tf_sailor', 'tf_nun', 'tf_woman_a', 'tf_man_c', 'tf_child_a', 'tf_wench', 'tf_scholar', 'tf_n_woman_d', 'tf_man_a'];
export class LakeSeat {
  constructor(hr){ const d = this.d = laid(), n = d.W*d.H; this.id = 'lakeseat'; this.explored = new Uint8Array(n).fill(1); this.visible = new Uint8Array(n).fill(1); this.walkers = new Map(); this.bubbles = []; this.cam = [X0 + 26, Y0 - 1];
    /* who walks here goes by a grid of their own: the deck is floor to them and water to the painter */
    const g = this.g = {W: d.W, H: d.H, tiles: new Uint8Array(n), block: new Uint8Array(n), fk: new Uint8Array(n).fill(3)};
    const way = (u0, u1, v0, v1) => { for (let y = Y0 + v0; y < Y0 + v1; y++) for (let x = X0 + u0; x < X0 + u1; x++) g.tiles[y*d.W + x] = T.FLOOR; };
    way(0, 100, 1, V1 - 1); way(-10, 0, 5, 13); way(-26, -9, -1, 18); way(99, 107, 2, 16); way(-41, -26, 4, 13); way(ISLE0, -40, 6, 12); way(106, ROAD + 1, 4, 13); way(ROAD, FAR0 + 3, 6, 11);
    const B = this.buildings = [], put = (x, y, w, h, P, o) => { B.push({x, y, B: P, a: 1, birds: 0, heave: Math.round(deckZ(x + w/2 - X0)) - 1, ...o}); for (let j = Math.floor(y + .2); j < y + h - .2; j++) for (let i = Math.floor(x + .2); i < x + w - .2; i++) if (i >= 0 && j >= 0) g.block[j*d.W + i] = 1; };
    for (const [id, u, v] of GATEWORK){ const t = id.split(':')[0], P = lakeArt(id); if (t === 'chain'){ B.push({x: X0 + u, y: Y0 + v, B: P, a: 1, birds: 0, heave: BRIDGE.ends, type: t, whole: true, nofade: true, dk: v > 9 ? .4 : -.4}); continue; }
      put(X0 + u, Y0 + v, P.w, t === 'gate' ? 0 : P.h, P, {type: t, heave: BRIDGE.ends, nofade: true, ...(t === 'gate' ? {whole: true, dk: .5} : t === 'jamb' ? {whole: true, dk: -3.6} : {})}); }
    for (const e of [ENDS.isle, ENDS.shore]){ const w = (e.gw - e.aw)/2; for (let x = Math.floor(e.front - e.deep); x < e.front; x++) for (let y = 0; y < V1; y++) if (y + .5 < 8.6 - e.aw/2 + .1 || y + .5 > 8.6 + e.aw/2 - .1) g.block[(Y0 + y)*d.W + X0 + x] = 1; }
    HOUSES.forEach((q, k) => put(X0 + q.u, Y0 + HOUSE_V, q.w, 5, lakeArt('house:' + k), {type: 'house'})); put(X0 + CHAPEL.u, Y0 + CHAPEL.v, CHAPEL.w, CHAPEL.d, lakeArt('chapel:0'), {type: 'chapel'});
    this.stalls = []; this.lamps = []; const ST = ['stall', 'trestle', 'tradebooth', 'stall', 'stall'], BY = ['cratestack', 'barrelstack', 'baskets', 'crate'], prop = (t, v, u, V, lk) => { const P = art(t, v, null, lk); put(X0 + u, Y0 + V, P.w || 1, P.h || 1, P, {type: t, v}); };
    let q = 0; for (let u = 4; u < LONG - 7; u += 3.4 + h2(q, 3, 9)*1.5, q++){ if (Math.abs(((u + 1 + A/2) % A) - A/2) < 1.9) continue; const t = ST[q % 5], v = 2*((q*3 + 1) % 10) + 20*((q*3) % 10) + 10; prop(t, v, u, V1 - 3.3); this.stalls.push([X0 + u + 1, Y0 + V1 - 3.3]); if (h2(q, 8, 2) < .6) prop(BY[q % 4], q % 3, u + 2.2, V1 - 2); }
    for (let k = 0; k <= BRIDGE.n; k++){ const u = Math.min(LONG - 2, Math.max(1.2, k*A + 1.3)); prop('lamppost', 0, u, V1 - 1.6, 'unlit'); this.lamps.push(B[B.length - 1]); d.olights.push({type: 'lamp', x: X0 + u + .5, y: Y0 + V1 - 1.1, light: 'lamp', z: 37 + Math.round(deckZ(u))}); if (k % 2) prop('bannerpole', k % 4, k*A - .6, 4.3); }
    for (const k of [1, 2, 3, 6, 7, 8]) B.push({x: X0 + k*A + 1.7, y: Y0 + HOUSE_V + 5, B: lakeArt('bunt:' + k), a: 1, birds: 0, heave: Math.round(deckZ(k*A + 1.7)), type: 'bunting'});
    /* the open places either side of the chapel: seats turned to the far water, tubs of flowers, a lamp */
    for (const u of [42.3, 56.6]) prop('bench', 0, u, 1.9); for (const [u, v] of [[40.9, 0], [45, 2], [55.2, 2], [59.4, 1]]) prop('planter', v, u, 1.7);
    for (const u of [40, 60.4]){ prop('lamppost', 0, u, 3.9, 'unlit'); this.lamps.push(B[B.length - 1]); d.olights.push({type: 'lamp', x: X0 + u + .5, y: Y0 + 4.4, light: 'lamp', z: 37 + Math.round(deckZ(u))}); }
    for (const [u, v] of [[14, 2], [33, 6], [67, 10], [84, 2]]) prop('cartgo', v, u, 8.2);
    /* the yard behind the great gate, and the lamps and braziers of both ends */
    for (const [t, v, u, V] of [['weaponrack', 0, -22.5, -1.4], ['weaponrack', 1, -20.6, -1.4], ['cratestack', 1, -25.4, -1.2], ['barrelstack', 0, -18.4, -1.3], ['well', 0, -21.4, 15.4], ['bench', 0, -19.6, 17], ['baskets', 1, -25.4, 17], ['barrelstack', 1, -16.8, 17.2]]) prop(t, v, u, V);
    for (const [u, v] of [[-25.6, 2.6], [-25.6, 13.4]]){ prop('gatebrazier', 0, u, v); d.olights.push({type: 'brazier', x: X0 + u + .5, y: Y0 + v + .5, light: 'fire', z: 15 + BRIDGE.ends}); }
    for (const [u, v] of [[ROAD + .6, 1.7], [ROAD + .6, 14.6], [134, 3.2], [146, 13.4], [ENDS.isle.foot - ENDS.isle.run - 1.6, 1.8], [ENDS.isle.foot - ENDS.isle.run - 1.6, 14.6]]){ prop('lamppost', 0, u, v, 'unlit'); this.lamps.push(B[B.length - 1]); this.land = (this.land || 0) + 1; d.olights.push({type: 'lamp', x: X0 + u + .5, y: Y0 + v + .5, light: 'lamp', z: 37}); }
    /* by the road: a trader's two houses, a hitching rail and trough, what a carter leaves standing; willows and reeds along the water */
    put(X0 + 125, Y0 - 2.2, HOUSES[2].w, 5, lakeArt('house:2'), {type: 'house'}); put(X0 + 138.5, Y0 - 1.6, HOUSES[3].w, 5, lakeArt('house:3'), {type: 'house'});
    for (const [t, v, u, V] of [['signpost', 0, 125.4, 3], ['milestone', 1, 125.2, 14], ['hitchrail', 0, 127.4, 14.8], ['trough', 0, 130, 15], ['cartgo', 6, 132.6, 15.2], ['haystack', 1, 138, 17.5], ['cartgo', 2, 133.5, 1], ['cratestack', 2, 136.6, .2], ['barrelstack', 1, 124, 1.2], ['woodstack', 0, 146.5, 1.4], ['bench', 0, 135.6, 2.6]]) prop(t, v, u, V);
    const dry = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return x > 1 && y > 1 && x < d.W - 1 && y < d.H - 1 && d.tiles[i] === T.FLOOR && !d.road[i] && d.fk[i] >= 4 && !(x - X0 < ROAD + 4 && x - X0 > -32 && y - Y0 > -1.5 && y - Y0 < V1 + 1.5); };
    const wild = (t, v, x, y, gap = .6) => { const P = art(t, v); for (let j = Math.floor(y); j < y + (P.h || 1); j++) for (let i = Math.floor(x); i < x + (P.w || 1); i++){ if (i < 1 || j < 1 || i >= d.W - 1 || j >= d.H - 1) return false; } if (B.some(b => x < b.x + (b.B.w || 1) + gap && x + (P.w || 1) > b.x - gap && y < b.y + (b.B.h || 1) + gap && y + (P.h || 1) > b.y - gap)) return false; if (gap > 0 && d.walks.some(([a, b, c, e, hw]) => { const X = x + (P.w || 1)/2, Y = y + (P.h || 1)/2, q = Math.max(0, Math.min(1, ((X - a)*(c - a) + (Y - b)*(e - b))/((c - a)**2 + (e - b)**2))); return Math.hypot(X - a - (c - a)*q, Y - b - (e - b)*q) < hw + .7; })) return false; B.push({x, y, B: P, a: 1, birds: 0, type: t, whole: (P.w || 1) + (P.h || 1) <= 3}); return true; };
    /* the yard: who waits to cross waits by the trough, and a boat or two lies drawn up at the end of the path */
    for (const [t, v, u, V] of [['fx_noost', 1, 113.6, 30.4], ['fx_creels', 1, 117.2, 30.6], ['fx_driftwood', 1, 112.4, 35.6], ['fx_driftwood', 2, 113.4, -9.6]].concat(LONE)) wild(t, v, X0 + u, Y0 + V);
    WILLOWS.forEach(([u, v], k) => wild('willow', k, X0 + u, Y0 + v));
    COPSES.forEach(([u, v, R, n, sort], k) => { const L = SORTS[sort]; for (let i = 0, got = 0; i < n*4 && got < n; i++){ const a = h2(i, k, 71)*6.283, m = R*Math.pow(h2(i, k, 72), .7), x = X0 + u + Math.cos(a)*m, y = Y0 + v + Math.sin(a)*m*.9, t = L[Math.floor(h2(i, k, 73)*L.length)]; if (!dry(x, y)) continue;
        if (wild(t, t === 'fir' ? 2*Math.floor(h2(i, k, 74)*7) : t === 'birch' ? i & 1 : Math.floor(h2(i, k, 74)*7), x, y, .1)) got++; }
      for (let i = 0; i < n; i++){ const a = h2(i, k, 81)*6.283, m = R*(.55 + h2(i, k, 82)*.75), x = X0 + u + Math.cos(a)*m, y = Y0 + v + Math.sin(a)*m; if (dry(x, y)) wild(SKIRT[Math.floor(h2(i, k, 83)*SKIRT.length)], Math.floor(h2(i, k, 84)*4), x, y, .1); } });
    /* the grass itself: long tufts and a stray bush, thick in some places and bare in others */
    for (let y = 2; y < d.H - 3; y += 2) for (let x = 2; x < d.W - 3; x += 2){ const k = nz(x*.07, y*.07, 21); if (!dry(x, y) || h2(x, y, 91) > (k - .44)*.9) continue; wild(h2(x, y, 92) < .85 ? 'reeds' : 'fx_bramble', h2(x, y, 92) < .85 ? 8 + Math.floor(h2(x, y, 93)*4) : Math.floor(h2(x, y, 93)*4), x + h2(x, y, 94)*1.6, y + h2(x, y, 95)*1.6, .2); }
    /* reeds in beds where the water lies still, thick in the middle and straggling out at the ends; none by the bridge nor where the boats come in */
    for (let y = 2; y < d.H - 3; y++) for (let x = 2; x < d.W - 3; x++){ const u = x - X0, v = y - Y0; if (d.tiles[y*d.W + x] !== T.WATER || v > -5 && v < 21.5 && u > -46 && u < 126 || v > 25 && v < 34 && u > 90) continue;
      const bed = nz(x*.11, y*.11, 12)*.8 + nz(x*.37, y*.37, 13)*.2; if (bed < .5 || !dry(x + 1, y) && !dry(x - 1, y) && !dry(x, y + 1) && !dry(x, y - 1) && !(bed > .6 && (dry(x + 2, y) || dry(x - 2, y) || dry(x, y + 2) || dry(x, y - 2)))) continue;
      if (h2(x, y, 41) < (bed - .46)*5) wild('reeds', Math.floor(h2(x, y, 42)*8) & 7, x + h2(x, y, 50)*.9, y + h2(x, y, 60)*.9, -.6); }
    this.boats = []; for (let i = 0; i < LAKESEAT.boats; i++) this.boats.push(this.boat(i, true));
    [[-8.3, 4.7], [-8.3, 12.5], [106.6, 4.6], [106.6, 12.6]].forEach(([u, v], i) => { const w = this.mk(300 + i); Object.assign(w, {job: 'guard', still: true, layers: [i & 1 ? 'tf_guard_b' : 'tf_guard'], x: X0 + u, y: Y0 + v, px: X0 + u, py: Y0 + v, facing: i < 2 ? 1 : 1, guard: true}); });
    WAIT.forEach(([u, v, f, l], i) => { const w = this.mk(400 + i); Object.assign(w, {job: 'wait', still: true, layers: [l], x: X0 + u, y: Y0 + v, px: X0 + u, py: Y0 + v, facing: f}); });
    for (let i = 0; i < LAKESEAT.folk - WAIT.length - 4; i++) this.mk(i); for (let i = 0; i < 60; i++) this.crowd(hr); for (const w of [...this.walkers.values()]) if (w.off) this.walkers.delete(w.id); }
  mk(i){ const id = 'ls_' + i, nf = 4, ns = nf + this.stalls.length, job = i < nf ? 'fish' : i < ns ? 'sell' : 'walk', k = [1, 3, 6, 8][i], w = {id, name: '', job, cls: 'knight', gear: {}, layers: [job === 'fish' ? pick(['tf_n_fisher', 'tf_sailor', 'tf_docker']) : job === 'sell' ? pick(['tf_merchant', 'tf_wench', 'tf_woman_a', 'tf_n_man_c', 'tf_farmer']) : FOLK[i % FOLK.length]], x: 0, y: 0, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: Math.random()*6, npc: true, extra: true, own: Math.random()};
    if (job === 'fish'){ w.x = X0 + k*A + (k ? .2 : 1.2); w.y = Y0 + V1 + (k ? .3 : -1.4); w.anim.work = 'fish'; w.still = true; w.facing = -1; }
    else if (job === 'sell'){ const s = this.stalls[i - nf]; if (!s){ w.job = 'walk'; } else { w.x = s[0]; w.y = s[1] + 2; w.stall = s; w.facing = 1; } }
    if (w.job === 'walk'){ const p = this.spot(); w.x = p[0]; w.y = p[1]; }
    w.px = w.x; w.py = w.y; this.walkers.set(id, w); return w; }
  /* fewer as the evening goes on, a handful by night: they walk off at either end, and come on there again by day */
  crowd(hr){ const k = hr >= 7 && hr < 19 ? 1 : hr >= 19 && hr < 22 ? .65 : hr >= 5 && hr < 7 ? .4 : .16, want = Math.round(LAKESEAT.folk*k) - 4 /* (the watch) */, L = [...this.walkers.values()].filter(w => !w.off && !w.guard), shut = hr >= 20 || hr < 7;
    for (const w of L) if (w.stall && shut){ w.stall = null; w.job = 'walk'; this.away(w); } else if ((w.job === 'fish' || w.job === 'wait') && (hr >= 20.5 || hr < 5)){ w.still = false; if (w.job === 'fish') w.y -= 1.6; w.job = 'walk'; this.away(w); }
    const end = Math.random() < .5 ? ISLE0 + 1 : FAR0;
    if (L.length > want){ const w = L.find(w => w.job === 'walk' && !w.off); if (w) this.away(w); }
    else if (L.length < want){ const w = this.mk((this.n = (this.n || 99) + 1), true), s = !shut && this.stalls.find(s => !L.some(o => o.stall === s)), e = end; w.x = w.px = X0 + e; w.y = w.py = Y0 + span(7, 10); w.wait = 0; if (s){ w.job = 'sell'; w.to = s; } } }
  /* the lamps burn from dusk to first light */
  dusk(hr){ const on = hr >= 17.5 || hr < 6.5; if (on === this._on) return; this._on = on; const P = art('lamppost', 0, null, on ? null : 'unlit'); for (const b of this.lamps) b.B = P; for (const q of this.d.olights) q.off = !on; }
  away(w){ w.off = true; w.anim.work = null; const p = [X0 + (w.x - X0 < LONG/2 ? ISLE0 + 1 : FAR0), Y0 + span(7, 10)]; w.task = {at: p, face: p, act: null, wait: [0, 0]}; w.wait = 0; const P = findPath(this.g, w.x, w.y, ...p, WALK); w.path = P && P.length ? P.map(q => q.slice()) : null; w.wait = 0; }
  free(x, y){ const g = this.g, X = Math.floor(x), Y = Math.floor(y), i = Y*g.W + X; return X > 0 && Y > 0 && X < g.W && Y < g.H && g.tiles[i] === T.FLOOR && !g.block[i]; }
  spot(u0){ for (let k = 0; k < 30; k++){ const u = u0 == null ? span(-36, 148) : Math.max(-36, Math.min(148, u0 + span(-16, 16))), p = [X0 + u, Y0 + span(S0 + .8, S1 + .6)]; if (this.free(p[0], p[1])) return p; } return [X0 + 50, Y0 + 9]; }
  /* what each does next: to a stall, to the parapet to look at the water, a word with somebody, or along the street */
  next(w){ const r = Math.random(); w.anim.work = null; w.task = null;
    if (r < .55){ const s = pick(this.stalls), p = [s[0] + span(-.7, .7), s[1] - .8]; if (this.free(p[0], p[1])) w.task = {at: p, face: [s[0], s[1] + 1], act: pick(['look', 'rummage', 'talk', 'point']), wait: [7, 18]}; }
    else if (r < .64){ const far = Math.random() < .35, k = pick([2, 4, 7, 9]), p = far ? [X0 + (Math.random() < .5 ? span(39, 45) : span(54, 60.5)), Y0 + 1.1] : [X0 + k*A - 1, Y0 + V1 - 1.6]; if (this.free(p[0], p[1])) w.task = {at: p, face: [p[0], p[1] + (far ? -4 : 4)], act: 'leanon', wait: [14, 34]}; }
    else if (r < .78){ const o = [...this.walkers.values()].find(q => q !== w && q.job === 'walk' && !q.path && Math.hypot(q.x - w.x, q.y - w.y) < 12 && !q.mate); if (o){ const p = [o.x + (w.x < o.x ? -.9 : .9), o.y]; if (this.free(p[0], p[1])){ w.task = {at: p, face: [o.x, o.y], act: 'talk', wait: [10, 22], with: o}; o.wait = Math.max(o.wait, 12); } } }
    if (!w.task){ const p = this.spot(w.x - X0); w.task = {at: p, face: [p[0] + span(-1, 1), p[1] + span(-1, 1)], act: null, wait: [.5, 5]}; }
    const P = findPath(this.g, w.x, w.y, ...w.task.at, WALK); w.path = P && P.length ? P.map(q => q.slice()) : null; if (!w.path) w.wait = 2; }
  boat(i, first){ const k = pick([1, 2, 3, 4, 5, 6, 7, 8]), dir = Math.random() < .5 ? 1 : -1; return {u: (k + .5)*A, v: first ? span(-12, 38) : dir > 0 ? -26 : 50, dir, sp: span(.5, .75), kind: pick(['row', 'punt', 'row', 'reedpunt']), look: Math.floor(Math.random()*LOOK_N), ph: Math.random()*6, i}; }
  tick(g, dt, hr){ this.G = g; if ((this._c = (this._c || 0) - dt) <= 0){ this._c = .8; this.crowd(hr); this.dusk(hr); } for (const w of this.walkers.values()){ w.px = w.x; w.py = w.y; if (w.job === 'wait' && w.still && (w.wait -= dt) <= 0){ w.wait = span(7, 20); w.anim.work = Math.random() < .5 ? null : pick(['look', 'talk', 'point', 'wave']); } if (w.still) continue;
      if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, m = Math.hypot(dx, dy), sp = LAKESEAT.pace*(.85 + w.own*.3)*dt; if (m <= sp){ w.x = tx; w.y = ty; w.path.shift(); if (!w.path.length){ const t = w.task; w.path = null; w.wait = span(...t.wait); w.anim.work = t.act; const ex = t.face[0] - w.x, ey = t.face[1] - w.y; w.facing = ex - ey >= 0 ? 1 : -1; if (t.with) t.with.facing = -w.facing; } } else { w.x += dx/m*sp; w.y += dy/m*sp; } turnTo(w, dx, dy); w.anim.walk += dt; continue; }
      if ((w.wait -= dt) <= 0){ if (w.off){ this.walkers.delete(w.id); continue; } if (w.to){ const s = w.to; w.to = null; w.stall = s; w.task = {at: [s[0], s[1] + 2], face: [s[0], s[1] - 2], act: 'sort', wait: [4, 9]}; const P = findPath(this.g, w.x, w.y, ...w.task.at, WALK); w.path = P && P.length ? P.map(q => q.slice()) : null; } else if (w.stall){ w.anim.work = pick(['sort', 'wave', 'look', 'serve', 'wipe']); w.wait = span(6, 16); } else this.next(w); } }
    crowdStep(this.g, [...this.walkers.values()].filter(w => !w.still && !w.stall), dt, this._crowd || (this._crowd = {})); idleLife(this, dt, this.walkers.values(), false, w => !w.path && !w.anim.work);
    for (const w of this.walkers.values()) w.heave = Math.round(deckZ(w.x - X0));
    for (let i = 0; i < this.boats.length; i++){ const b = this.boats[i]; b.v += b.dir*b.sp*dt; if (b.v < -28 || b.v > 52) this.boats[i] = this.boat(i); }
    this.boil(2); }
  /* the boats' pictures, a little of one a frame */
  boil(ms){ const t = performance.now(); while (performance.now() - t < ms){ if (!this._g){ const b = this.boats.find(b => !boatReady(b.kind, b.look, 0, this.way(b))); if (!b) return; this._g = boatSteps(b.kind, b.look, 0, this.way(b)); } if (this._g.next().done) this._g = null; } }
  /* her people: one steers and one rows, or one at the pole of a punt; the oars go as view/fleet.js has them */
  crew(g, b, X, Y, now){ const Q = BOATS[b.kind], D = b.dir, P = (u, v, z) => [X - (u*D + v*D)*16, Y + (u*D - v*D)*8 - z], ln = (a, c, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); };
    b.men = b.men || Q.crew.map((c, i) => ({id: 'lb_' + b.i + b.ph + i, layers: [HANDS[(b.look + i*2 + b.i) % HANDS.length]], anim: {walk: 0, atk: 0, hit: 0, work: c[3] === 'row' ? 'row' : c[3] === 'pole' ? 'crank' : 'sit'}, alive: true}));
    const cyc = (now/1000 + b.ph)*Math.PI*.9, sw = Math.sin(cyc)*.5, up = Math.max(0, -Math.cos(cyc))*4, oar = v => { const bv = beamAt(b.kind, 0); ln(P(-sw*.4, v*bv*.35, Q.T + 6), P(0, v*bv, Q.T + .5), '#b08a54', 1); ln(P(0, v*bv, Q.T + .5), P(sw*1.1, v*(bv + 1.15), up), '#b08a54', 1); ln(P(sw*1.1, v*(bv + 1.15), up), P(sw*1.35, v*(bv + 1.45), up*1.15), '#d0ae74', 2); };
    if (!Q.flat) oar(D > 0 ? 1 : -1);
    Q.crew.map((c, i) => [c, b.men[i], P(c[0], c[1], c[2])]).sort((p, q) => p[2][1] - q[2][1]).forEach(([c, m, [x, y]]) => rigDraw(g, m, m.layers, Math.round(x), Math.round(y), (c[3] === 'row' ? D : -D) > 0 ? 1 : -1, 1, now/1000, {moving: false, work: m.anim.work}));
    if (Q.flat) ln(P(-1.25, 0, 27), P(-2 - sw*.6, 0, 0), '#8a6a40', 1); else oar(D > 0 ? -1 : 1); }
  way(b){ return wayOf(b.dir > 0 ? Math.PI/2 : -Math.PI/2); }
  /* under everyone: the light on the water, the shade under the arches, the boats, then the stone, far side to near; a
     boat coming out on the near side is laid again over the stone, as much of her as is out */
  ground(g, now, H){ const {S} = H, s = now/1000, [ox, oy] = S(0, 0), at = (x, y) => [ox + (x - y)*16, oy + (x + y)*8], w = g.canvas.width, h = g.canvas.height;
    for (let k = 0; k < 420; k++){ const x = h2(k, 1, 7)*LAKESEAT.W, y = h2(k, 2, 7)*LAKESEAT.H, [X, Y] = at(x, y); if (X < -12 || Y < -4 || X > w || Y > h) continue; const a = Math.sin(s*(.5 + h2(k, 3, 7)*.6) + k*2.4); if (a < .1) continue; if (this.d.tiles[Math.floor(y)*this.d.W + Math.floor(x)] !== T.WATER) continue; g.globalAlpha = a*.5; g.fillStyle = h2(k, 4, 7) < .25 ? '#d8eef0' : '#8fc4cc'; g.fillRect(Math.round(X + Math.sin(s*.4 + k)*3), Math.round(Y), 3 + Math.floor(h2(k, 5, 7)*6*a), 1); } g.globalAlpha = 1;
    const shade = (v0, v1, a, u0 = 0, u1 = LONG, t0 = v1, t1 = v1) => { const P = [at(X0 + u0, Y0 + v0), at(X0 + u1, Y0 + v0), at(X0 + u1, Y0 + t1), at(X0 + u0, Y0 + t0)]; g.fillStyle = `rgba(8,20,38,${a})`; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }; shade(-1, V1, .5); shade(V1, V1 + 2.2, .22); for (const e of [ENDS.isle, ENDS.shore]) shade(e.v1, e.v1 + 2.6, .24, e.a + 1, e.b + 1.2); shade(LEAF.v0, LEAF.v1 + 1.5, .5, LEAF.a, .5); shade(14, 16.4, .22, ENDS.shore.foot, ROAD, 16.4, 14.2); shade(14, 16.4, .22, ENDS.isle.foot - ENDS.isle.run, ENDS.isle.foot, 14.2, 16.4);
    for (let k = 0; k < BRIDGE.n; k++){ const M = bayMirror(k), [bx, by] = at(X0, Y0), X = Math.round(bx + M.ox), Y = Math.round(by + M.oy); if (X > w || Y > h || X + M.cv.width < 0 || Y + M.cv.height < 0) continue; for (let j = 0; j < M.cv.height; j += 5){ if (Y + j > h || Y + j < -5) continue; const n = Math.min(5, M.cv.height - j); g.drawImage(M.cv, 0, j, M.cv.width, n, X + Math.round(Math.sin(s*1.3 + (Y + j - oy)*.37)*1.4), Y + j, M.cv.width, n); } }
    const feet = f => { for (let k = -1; k <= BRIDGE.n + 1; k++){ const e = k < 0 ? 'end:0' : k > BRIDGE.n ? 'end:1' : k, F = pierFoot(e), [bx, by] = at(X0 + (e === k ? k*A : 0), Y0), X = Math.round(bx + F.dx), Y = Math.round(by + F.dy), c = F.mirror; if (X > w || Y > h || X + c.width < 0 || Y + c.height < 0) continue; f(F, X, Y, k); } };
    feet((F, X, Y) => { const c = F.mirror; for (let j = 0; j < c.height; j += 5){ if (Y + j > h || Y + j < -5) continue; const n = Math.min(5, c.height - j); g.drawImage(c, 0, j, c.width, n, X + Math.round(Math.sin(s*1.3 + (Y + j - oy)*.37)*1.4), Y + j, c.width, n); } g.drawImage(F.deep, X, Y); });
    const boat = b => { const P = boatNow(b.kind, b.look, 0, this.way(b)); if (!P) return; const [X, Y] = at(X0 + b.u, Y0 + b.v), bob = Math.round(Math.sin(s*1.1 + b.ph)*.8), m = (P.w || 0)/2, n = (P.h || 0)/2, [qx, qy] = [X - (m - n)*16, Y - (m + n)*8]; if (P.sh) g.drawImage(P.sh.cv, Math.round(qx + P.sh.ox), Math.round(qy + P.sh.oy)); g.drawImage(P.cv, Math.round(qx + P.ox), Math.round(qy + P.oy) + bob); this.crew(g, b, X, Y + bob, now); };
    for (const b of this.boats) if (b.v < V1 + 3) boat(b);
    const [bx, by] = at(X0, Y0); for (const id of BRIDGE_PARTS){ const P = lakeArt(id), X = Math.round(bx + P.ox), Y = Math.round(by + P.oy); if (X > w || Y > h || X + P.cv.width < 0 || Y + P.cv.height < 0) continue; g.drawImage(P.cv, X, Y); if (id.startsWith('end')) feet((F, X, Y, k) => (id === 'end:0' ? k < 0 : k > BRIDGE.n) && g.drawImage(foamAt(F, s, k + 1), X, Y)); }      // (each end's own foam under the leaf and the ramp, never over them)
    feet((F, X, Y, k) => k >= 0 && k <= BRIDGE.n && g.drawImage(foamAt(F, s, k + 1), X, Y));
    for (const b of this.boats) if (b.v > V1 - 3){ if (b.v >= V1 + 3){ boat(b); continue; } const X = at(X0 + b.u, Y0 + V1)[0]; g.save(); g.beginPath(); g.rect(X - 200, 0, 200, h); g.clip(); boat(b); g.restore(); } }
  /* by night the lamps lie broken on the water under the bridge, the shop windows fainter between them, and each boat's
     own lantern; laid after the dark */
  glints(g, S, now, W, H){ const s = now/1000, [ox, oy] = S(0, 0), at = (x, y) => [ox + (x - y)*16, oy + (x + y)*8];
    const streak = (X, Y0, n, a, k) => { if (X < -16 || X > W + 16 || Y0 > H || Y0 + n < 0) return; for (let j = 0; j < n; j += 3){ const t = j/n, b = h2(k, j, 5), m = Math.sin(t*Math.PI)**.7*(.45 + b*.55)*(.8 + .2*Math.sin(s*2.2 + j*.8 + k)); if (b < .2) continue; const w = Math.round(3 + 7*Math.sin(t*Math.PI) + b*4), y = Math.round(Y0 + j), x = Math.round(X - w/2 + Math.sin(s*1.3 + j*.45 + k)*1.8 + (b - .5)*4); if (this.boats.some(q => { const [bx, by] = at(X0 + q.u, Y0 + q.v); return Math.abs(bx - x) < 46 && Math.abs(by - y) < 30; })) continue; g.globalAlpha = a*m; g.fillStyle = '#ff9226'; g.fillRect(x, y, w, 1); if (b > .5){ g.fillStyle = '#ffc060'; g.fillRect(x + 1 + (w >> 2), y, Math.max(1, w >> 1), 1); } } };
    this.cloths(g, S, now); if (!this._on) return; g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k <= BRIDGE.n; k++){ const u = this.lamps[k].x + .5, v = Y0 + V1 - 1.1, [X] = at(u, v), base = at(u - v + Y0 + V1, Y0 + V1)[1]; streak(X, base + 22, 96, .85, k); }
    HOUSES.forEach((q, k) => { for (const f of [.28, .72]){ const [X] = at(X0 + q.u + q.w*f, Y0 + HOUSE_V + 5), u = X0 + q.u + q.w*f - HOUSE_V - 5 + V1; if (u > X0 + LONG) continue; streak(X, at(u, Y0 + V1)[1] + 58, 54, .34, 40 + k*2 + (f > .5)); } });
    for (const b of this.boats){ const D = b.dir, [X, Y] = at(X0 + b.u + 0, Y0 + b.v + D*1.3); if (b.v < V1 + 1 && b.v > -14) continue; g.globalAlpha = .9; g.fillStyle = '#ffdc90'; g.fillRect(Math.round(X) - 1, Math.round(Y) - 13, 2, 3); g.globalAlpha = .22; g.fillStyle = '#ffb454'; for (const [r, y] of [[4, 3], [7, 2], [9, 1]]) g.fillRect(Math.round(X) - r, Math.round(Y) - 12 - y, r*2, y*2 + 1); for (let j = 0; j < 20; j += 3){ g.globalAlpha = .4*(1 - j/20); g.fillRect(Math.round(X - 3 + Math.sin(s*1.7 + j)*1.6), Math.round(Y) + 8 + j, 6, 1); } }
    g.restore(); }
  /* the guild's flags on the towers and its arms over each gate, in its own design and colours, dimmer after dark */
  cloths(g, S, now){ const G = this.G; if (!G) return; const s = now/1000, [ox, oy] = S(0, 0), at = (x, y) => [ox + (x - y)*16, oy + (x + y)*8], W = g.canvas.width, H = g.canvas.height; const dim = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16)*(this._on ? .42 : 1)).toString(16).padStart(2, '0')).join(''), cols = guildCols(G).slice(0, 2).map(dim);
    for (const [id, u, v] of GATEWORK){ const t = id.split(':'), k = +t[1], e = k ? ENDS.shore : ENDS.isle;
      if (t[0] === 'tower'){ const r = e.tr + .45, [X, Y] = at(X0 + u + r, Y0 + v + r), y = Math.round(Y - BRIDGE.ends - towerTip(k)); if (X > -40 && X < W + 40 && y > -30 && y < H + 20) guildFlag(g, G, Math.round(X) + 1, y, cols, k ? 17 : 21, k ? 11 : 13, Math.floor(s*3.2 + v)); }
      else if (t[0] === 'gate'){ const cv = cloth(heraldryOf(G), cols, 27, e.gH - e.ah - 27, 'flag'), [X, Y] = at(X0 + e.front + .1, Y0 + 8.6), y = Y - BRIDGE.ends - (e.gH - 10); if (X < -40 || X > W + 40) continue; for (let i = 0; i < cv.width; i++) g.drawImage(cv, i, 0, 1, cv.height, Math.round(X - cv.width/2) + i, Math.round(y - (i - cv.width/2)/2), 1, cv.height); } }
  }
  view(){ return {d: this.d, explored: this.explored, visible: this.visible, heroes: [...this.walkers.values()], foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, gateOpen: true, home: true, cam: this.cam, tags: [], buildings: this.buildings, overlay: this._o || (this._o = (g, S, now, W, H) => this.glints(g, S, now, W, H)), stageGround: [this._f || (this._f = (g, now, H) => this.ground(g, now, H))]}; }
  pan(sx, sy){ const c = this.cam, a = sx/16, b = sy/8; c[0] = Math.max(X0 - 18, Math.min(X0 + 128, c[0] - (a + b)/2)); c[1] = Math.max(Y0 - 4, Math.min(Y0 + V1 + 12, c[1] - (b - a)/2)); } }
export { lakeWarm };
