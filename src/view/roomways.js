/* What a room's path looks like and what people do there (sim/roomways.js; 29 Dec): each path's own pieces, laid before the
   room's ordinary furniture so there is always room for them, and used by the people whose room it is. While the masons are
   at it their timber and trestles stand in the room. View only: a raid's ground (sim/hallgrid.js) never knows. */
import { WAY_ROOMS, WAYS, wayOf, wayPending } from '../sim/roomways.js';
import { hxDress } from './hallrooms.js';
import { faced } from '../world/catalogue.js';

/* [piece, 'wall' or 'free'], the first laid first; 'front': out on the open floor nearest the eye, no table before it */
export const WAY_PIECES = {
  yard: {a: [], b: []},      /* (the drill ground is laid by hand: layField) */
  forge: {a: [['hx_triphammer', 'free'], ['hx_swordrack', 'wall'], ['hx_swageblock', 'free'], ['hx_buffwheel', 'free']], b: [['hx_armourer', 'free'], ['hx_ringtable', 'free'], ['hx_mailstand', 'free'], ['hx_helmstakes', 'free']]},
  infirmary: {a: [['hx_surgerytable', 'free'], ['hx_splintrack', 'wall'], ['hx_medchest', 'wall']], b: [['hx_daybed', 'wall'], ['hx_sickchair', 'free'], ['hx_herbtable', 'wall'], ['hx_mortarstand', 'free']]},
  tavern: {a: [['hx_carvingtable', 'free'], ['hx_buffet', 'wall'], ['hx_wassailbowl', 'free']], b: [['hx_minstreldais', 'free', 0, 'front'], ['hx_harp', 'free', 0, 'front'], ['hx_skaldchair', 'free']]},
  archive: {a: [['hx_charttable', 'free'], ['hx_planchest', 'wall'], ['hx_astrolabe', 'free']], b: [['hx_beastskull', 'free'], ['hx_hideframe', 'wall'], ['hx_copydesk', 'free']]},
  chapel: {a: [['hx_candlehearse', 'free'], ['hx_fallenstones', 'free'], ['hx_votives', 'wall']], b: [['hx_prayerrail', 'free'], ['hx_font', 'free'], ['hx_reliquary', 'free']]}
};
/* what stands there too where the room has a wall left for it: a whole trade's work on show, seen from across the square */
const SHOW = {forge: {a: [['polerack', 'wall'], ['swordbarrel', 'free'], ['swordbarrel', 'free']], b: [['suitstand', 'wall'], ['suitstand', 'wall'], ['helmshelf', 'wall'], ['suitstand', 'wall']]}};
/* the cloth on the floor under a path's first piece, one colour a path, so a room reads from the usual view: [pattern, colours, w, h] */
const LINEN = {field: '#ddd8c8', border: '#6f8f96', line: '#b9b39c', fringe: '#efe9d8'};
const CLOTH = {infirmary: {a: ['lattice', LINEN, 4.4, 3.4], b: ['medallion', 'forest', 4.4, 3.4]}, tavern: {a: ['medallion', 'crimson', 5, 3.6], b: ['medallion', 'royal', 5, 4]}, archive: {a: ['medallion', 'royal', 5, 3.8], b: ['medallion', 'madder', 5, 3.8]}, chapel: {a: ['lattice', 'plum', 3.8, 3.4], b: ['lattice', 'forest', 3.8, 3]}};
/* laid once with the floor and never drawn again: on the room's own floor cells only, a rug's or a runner's old cells under it given up */
export function wayCloths(L, d, objs){ for (const [r, e] of Object.entries(L.ways || {})){ const C = e.k && CLOTH[r] && CLOTH[r][e.k], B = (L.bld || []).find(q => q.id === r && q.state === 'built'), o = C && B && objs.find(p => p.way && p.type === WAY_PIECES[r][e.k][0][0]); if (!o) continue;
    let best = null; const mx = o.x + (o.w || 1)/2, my = o.y + (o.h || 1)/2, floor = (x0, y0, w, h) => { for (let y = Math.floor(y0); y < y0 + h; y++) for (let x = Math.floor(x0); x < x0 + w; x++) if (x < B.ix || y < B.iy || x >= B.ix + B.iw || y >= B.iy + B.ih || d.tiles[y*d.W + x] !== 1) return false; return true; };
    for (const f of [1, .85, .7]) for (const [w, h] of [[C[2]*f, C[3]*f], [C[3]*f, C[2]*f]]){ for (const [dx, dy] of [[0, 0], [.6, 0], [-.6, 0], [0, .6], [0, -.6], [1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1], [.9, .9], [-.9, -.9], [.9, -.9], [-.9, .9]]) if (floor(mx - w/2 + dx, my - h/2 + dy, w, h)){ best = [mx - w/2 + dx, my - h/2 + dy, w, h]; break; } if (best) break; }
    if (!best) for (const s of [3, 2.4]) if (!best && floor(mx - s/2, my - s/2, s, s)) best = [mx - s/2, my - s/2, s, s]; if (!best) continue;
    const [x0, y0, w, h] = best, over = q => q.c + 1 > x0 && q.r + 1 > y0 && q.c < x0 + w && q.r < y0 + h; if (r !== 'chapel') d.decals = d.decals.filter(q => !(q.type === 'd_rug' && over(q)));
    (d.carpets || (d.carpets = [])).push({rects: [best], kind: 'rug', pal: C[1], pat: C[0], worn: .1, id: 5290 + WAY_ROOMS.indexOf(r)*2 + (e.k === 'b' ? 1 : 0), hall: r}); } }
/* the path's name, under the room's on its plate */
export const wayPlate = (L, id) => { const e = (L.ways || {})[id]; return e && e.k && WAYS[id] ? WAYS[id][e.k].name.toUpperCase() : null; };
/* ordinary pieces that give up their place to a path's, so many of each: a cot or two of the infirmary's back wall, the forge's crates and the other trade's racks */
const GIVE = {forge: {a: {armourstand: 1, icrate: 1, crate: 1, sacks: 1}, b: {weaponrack: 1, f_rack: 1, icrate: 1, crate: 1, sacks: 1}}, infirmary: {a: {cot: 3, f_cot: 3}, b: {cot: 4, f_cot: 4}}};
const FIELD = {a: ['px_ringrope', 'hx_quintain', 'hx_pellrow', 'hx_liftstones'], b: ['target', 'hx_arrowbins', 'hx_bowrack', 'hx_fletchtable']};
/* the roped ring: four sides waist high round a square of open sand, a gap in the east side to step in by; [along x, along y, turned] from the ring's corner */
const RING = [[0, 0, 0], [1, 5, 0], [4, 0, 1], [0, 1, 1]], RING_AT = [2, 1], FIGHT = [[2.1, 3.4], [2.9, 2.6]];
const WORKS = [['timberstack', 'free'], ['sawhorse', 'free']];

/* the path each room works by, and where the masons are: the hall is dressed again when it changes */
export const waysNow = g => Object.fromEntries(WAY_ROOMS.map(r => [r, {k: wayOf(g, r), busy: !!wayPending(g, r)}]).filter(([, e]) => e.k || e.busy));
/* what the other path's room would hold, and what this one's already does: the ordinary dressing leaves both alone */
export const wayLeft = (L, id) => { const e = (L.ways || {})[id], P = WAY_PIECES[id]; return e && e.k && P ? new Set(P.a.concat(P.b).map(q => q[0])) : null; };
export const wayTypes = (L, id) => { const e = (L.ways || {})[id]; return e && e.k ? id === 'yard' ? FIELD[e.k] : WAY_PIECES[id][e.k].map(q => q[0]) : null; };

/* every room but the yard, before its ordinary furniture; each piece marked its path's (o.way), so none is taken up for room */
export function layWays(L, put, {PL, objs, unput, held, reach}, only){ if (!L.ways) return; const list = {}, own = (...a) => { const o = put(...a); if (o) o.way = true; return o; };
  for (const [r, e] of Object.entries(L.ways)) if (r !== 'yard' && (only ? r === only : r !== 'tavern')) list[r] = (e.k ? WAY_PIECES[r][e.k].concat((SHOW[r] || {})[e.k] || []) : []).concat(e.busy ? WORKS : []);
  for (const r in list){ const G = GIVE[r] && GIVE[r][L.ways[r].k], B = (L.bld || []).find(q => q.id === r && q.state === 'built'); if (!G || !B) continue; const left = Object.assign({}, G), W = L.d.W;
    for (const p of L.d.props.concat(objs)){ const x = Math.floor(p.x), y = Math.floor(p.y); if (!(left[p.type] > 0) || x < B.ix || y < B.iy || x >= B.ix + B.iw || y >= B.iy + (/cot/.test(p.type) ? 1 : B.ih) || !PL.clear(p, 'eatroom')) continue;
      left[p.type]--; for (let yy = y; yy < y + (p.h || 1); yy++) for (let xx = x; xx < x + (p.w || 1); xx++) held.delete(yy*W + xx); } reach(); }
  if (Object.keys(list).length) hxDress(L, own, PL, objs, unput, 0, list); reach(); }
/* the drill ground's: the ring's posts, quintain and pells on the west half, or more butts and the fletcher's things on the east */
export function layField(L, put, X0, Y0, X1, Y1, yt){ const e = (L.ways || {}).yard; if (!e) return; const own = (t, x, y, f, v) => { const o = put(t, x, y, v || 0, f == null ? null : {face: f, why: 'drillground'}); if (o) o.way = true; return o; };
  const scan = (t, cells, f, v) => cells.some(([x, y]) => own(t, x, y, f, v)), box = (xa, xb, ya, yb) => { const c = []; for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) c.push([x, y]); return c; };
  if (e.k === 'a'){ const rx = X0 + RING_AT[0], ry = Y0 + RING_AT[1]; for (const [dx, dy, f] of RING) { const o = put('px_ringrope', rx + dx, ry + dy, faced(0, f), {why: 'drillground'}); if (o) o.way = true; } L.ring = FIGHT.map(([x, y]) => [rx + x, ry + y]);
    scan('hx_liftstones', box(rx + 6, X1 - 2, ry + 1, ry + 3), 0); scan('hx_quintain', box(rx + 6, X1 - 2, ry + 4, ry + 5), 0); scan('hx_pellrow', box(rx, X1 - 4, ry + 7, Y1 - 2), 0, 1); }
  if (e.k === 'b'){ for (let k = 0, y = Y0 + 1; k < 3 && y < Y1 - 1; y++) if (own('target', X1 - 1, y, 3)) k++;
    scan('hx_fletchtable', box(X0 + 1, X0 + 3, Y0 + 3, Y0 + 8), 0); scan('hx_arrowbins', box(X0 + 1, X0 + 4, Y0 + 1, Y0 + 7), 0); scan('hx_bowrack', box(X0 + 1, X0 + 5, Y0 + 1, Y0 + 7), 0); }
  if (e.busy) for (const [t] of WORKS) scan(t, box(X0 + 2, X1 - 2, Y0 + 1, Y1 - 2), 0); }
/* how many straw dummies and butts the drill ground keeps on a path: the one it is for keeps its own */
export const fieldKeep = (L, nd, nb) => { const k = ((L.ways || {}).yard || {}).k; return k === 'a' ? [0, 1] : k === 'b' ? [1, nb] : [nd, nb]; };

/* what somebody at one of them is doing, as their card says it */
const DOING = {hx_quintain: 'At the quintain: strike the shield, duck the sandbag.', hx_pellrow: 'Hacking at the pells with a blunt sword.', hx_liftstones: 'Lifting the stones, the least first.',
  hx_arrowbins: 'Sorting arrows by length at the bins.', hx_bowrack: 'Choosing a bow from the rack.', hx_fletchtable: 'Fletching arrows at the table by the butts.',
  hx_triphammer: 'Working a bar under the trip hammer.', hx_swordrack: 'Looking over the finished blades.', hx_buffwheel: 'Polishing a blade at the wheel.', hx_ringtable: 'Riveting rings into a shirt of mail.', hx_mailstand: 'Fitting a mail shirt on its stand.', hx_armourer: 'Dressing plate at the armourer\'s bench.',
  hx_surgerytable: 'At the surgeon\'s table.', hx_splintrack: 'Fetching a splint for the hurt.', hx_medchest: 'Going through the surgeon\'s chest.', hx_herbtable: 'Tying herbs at the table.', hx_mortarstand: 'Pounding simples in the great mortar.',
  hx_carvingtable: 'Carving the joint for the table.', hx_buffet: 'Filling a plate from the buffet.', hx_wassailbowl: 'Dipping a cup in the wassail bowl.', hx_minstreldais: 'Playing on the minstrels\' stage.', hx_harp: 'Playing the harp by the stage.',
  hx_charttable: 'Bent over the charts, a road traced with a finger.', hx_planchest: 'Going through the drawers of plans.', hx_astrolabe: 'Taking a reading from the astrolabe.', hx_beastskull: 'Looking over the great skull.', hx_hideframe: 'Studying the hide on its frame.', hx_copydesk: 'Copying out a page on beasts.',
  hx_candlehearse: 'Lighting a candle for the fallen.', hx_fallenstones: 'Reading the names of the fallen.', hx_votives: 'Setting a light among the votives.', hx_prayerrail: 'Kneeling at the rail in quiet prayer.', hx_font: 'At the font, a hand in the water.', hx_reliquary: 'A quiet while before the reliquary.'};
const STAFF = {forge: ['smith', 'apprentice', 'qm', 'heroSmith'], infirmary: ['healer', 'nurse', 'aide'], tavern: ['cook', 'butler'], archive: ['scribe', 'clerk'], chapel: ['priest']};
/* somebody at a room's own pieces (the job useJob gives, hallmap.js), or a listener by whoever is playing on the stage */
export function wayJob(M, w, room, key){ const e = (M.L.ways || {})[room], T = wayTypes(M.L, room); if (!T || !e.k || !M.L.rooms[room] || !(M.L.rooms[room].tier > 0)) return null;
  if (room === 'tavern' && e.k === 'b'){ const on = [...M.walkers.values()].find(o => o !== w && !o.path && o.job && o.job.act === 'use' && /^hx_(minstreldais|harp)$/.test((o.job.spot || {}).type)); if (on && Math.random() < .6){ const at = listenAt(M, on, w); if (at) return {spot: {at, face: {x: on.x, y: on.y}}, act: 'stand', pose: Math.random() < .4 ? 'cheer' : 'look', dur: 10 + Math.random()*10, words: 'Listening to the music by the stage.'}; } }
  for (const k of key ? [key] : ['hero']){ const uj = M.useJob(w, k, [room], T); if (uj) return Object.assign(uj, {words: DOING[uj.spot.type] || null}); } return null; }
export const wayStaff = (M, w, room) => { for (const k of STAFF[room] || []){ const uj = wayJob(M, w, room, k); if (uj) return uj; } return null; };
export const wayDoing = type => DOING[type] || null;
/* two to a bout in the ring: the first warms up facing the empty side, the next to train steps in against them */
export function ringJob(M, w){ const R = M.L.ring; if (!R || ((M.L.ways || {}).yard || {}).k !== 'a') return null; const at = i => [...M.walkers.values()].find(o => o !== w && o.job && o.job.ring === i), A = at(0), B = at(1); if (A && B) return null;
  const i = A ? 1 : 0, o = A || B, J = {spot: {at: R[i].slice(), face: {x: R[1 - i][0], y: R[1 - i][1]}}, act: 'spar', ring: i, dur: 18, words: o ? 'Sparring in the ring.' : 'Warming up in the ring, waiting for somebody to step in.'};
  if (o){ J.mate = o; o.job.mate = w; o.job.dur = (o.t || 0) + J.dur + 6; o.job.words = J.words; } return J; }
/* a hero with time of their own: one of the rooms with a path that is theirs to enjoy */
export const wayRest = (M, w) => { const R = ['tavern', 'archive', 'chapel'].filter(r => wayTypes(M.L, r)); return R.length ? wayJob(M, w, R[Math.floor(Math.random()*R.length)]) : null; };
function listenAt(M, on, w){ const d = M.L.d, B = M.L.rooms.tavern, busy = new Set([...M.walkers.values()].filter(o => o !== w && o.job && o.job.spot && o.job.spot.at).map(o => o.job.spot.at.map(Math.floor).join())), C = [];
  for (let y = Math.floor(on.y) - 3; y <= on.y + 3; y++) for (let x = Math.floor(on.x) - 3; x <= on.x + 3; x++){ const q = Math.hypot(x + .5 - on.x, y + .5 - on.y); if (q < 1.8 || q > 3.4 || x < B.x || y < B.y || x >= B.x + B.w || y >= B.y + B.h || d.tiles[y*d.W + x] !== 1 || d.block[y*d.W + x] || busy.has(x + ',' + y)) continue; C.push([x + .5, y + .5]); }
  return C.length ? C[Math.floor(Math.random()*C.length)] : null; }
