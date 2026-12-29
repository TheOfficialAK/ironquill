/* The Guild Quarter's two eating rooms laid out as what they are (437; the user, 26 Dec: "a mess hall should look like
   one", "taverns or bars should have the types of furniture it should have"), from the one list of what belongs in each
   (src/world/eatrooms.js): the tavern a bar with its back bar and stools, round tables, a row of booths and an inglenook
   by the fire, the Quarter's kitchen along its back wall; the mess hall a kitchen at one end behind a serving counter, one
   long scrubbed board with a bench down both sides, and from its second tier boards out of doors by its door for dry days.
   Only this view's furniture: the sim's own boards and benches in the two rooms are taken up in the view's copy of the
   map (reason 'eatroom'), its plots, walls, doors, hearths and the raid's ground untouched. ctx {PL, put, held, objs, reach} */
import { EAT_ROOMS, WOOD_OF, woodLook, backBar, smallTable, booth } from '../world/eatrooms.js';
import { faced, blankBack } from '../world/catalogue.js';
const WOOD = WOOD_OF.oak, TAKE = /^(trestleboard|trestlebench|dresser|armchair|longtable|counter|settle|hisettle|f_table|f_bench|f_stool|chair|f_kegs|f_barrels|f_sacks|f_candelabra|barrelstack|pot)$/;
export const EATHALL = {on: true};
export function eatRooms(L, ctx){ L.messYard = null; if (!EATHALL.on) return; const R = L.rooms || {}, b = id => { const B = (L.bld || []).find(q => q.id === id && q.state === 'built'); return B ? {x: B.ix, y: B.iy, w: B.iw, h: B.ih, t: Math.max(1, B.tier || 1), doors: B.doors || []} : null; };
  // a high settle the sim's own rooms stand with its plain back to the eye made a backless fireside bench (the lodge's, the gate lodge's)
  for (const o of ctx.objs) if (o.type === 'hisettle' && blankBack('hisettle', o.v)) o.type = 'hx_hearthbench';
  const T = b('tavern'), M = b('mess'); if (T){ takeUp(L, T, ctx); layTavern(L, T, ctx); }
  if (M && M.w >= 9 && M.h >= 5){ takeUp(L, M, ctx); layMess(L, M, ctx); } }
function takeUp(L, b, {PL, held, objs, reach}){ const d = L.d, W = d.W, inB = (x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
  for (const p of d.props.filter(p => inB(Math.floor(p.x), Math.floor(p.y)) && TAKE.test(p.type))) if (PL.clear(p, 'eatroom')) held.delete(Math.floor(p.y)*W + Math.floor(p.x));
  for (const o of objs.filter(o => inB(o.x, o.y) && TAKE.test(o.type))) if (PL.clear(o, 'eatroom')) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++) held.delete(y*W + x);
  reach(); }
const layer = (b, put) => (id, x, y, v, o) => { const f = o && o.face; return put(id, b.x + x, b.y + y, v || 0, f == null ? null : {face: Array.isArray(f) ? [b.x + f[0], b.y + f[1]] : f}); };
function layTavern(L, b, {put, way}){ const K = EAT_ROOMS.tavern, at = layer(b, put), big = b.h >= 10, hy = big ? 5 : 4, X1 = b.w - 1;
  // the bar at the east end by the doors: the back bar on the wall, the keeper's walk, the counter, the stools drawn up
  for (const [id, dx] of backBar(5, false)) at(id, 8 + dx, 0, id.startsWith('f_') ? 0 : faced(woodLook(WOOD, dx & 3), 0), id.startsWith('f_') ? null : {face: 0});
  at('barcounter4', 8, 2, 0, {face: 0}); for (let x = big ? X1 : X1 - 2; x >= 8; x -= K.stools) at('bx_barstool', x, 3, woodLook(WOOD, 0));
  L.tavBar = [8, 9, 10, 11].filter(x => !L.d.block[(b.y + 1)*L.d.W + b.x + x]).map(x => ({at: [b.x + x + .5, b.y + 1.5], face: {x: b.x + x + .5, y: b.y + 2.5}}));
  // the Quarter's kitchen along the back wall: the range, the oven, the sink, a table to work at where the room allows
  at('hx_range', 1, 0, 0, {face: 0}); at('hx_bakeoven', 4, 0, 0, {face: 0}); at('hx_sink', 6, 0, 0, {face: 0}); if (big){ at('hx_kitchentable', 3, 2, 0, {face: 2}); at(['hx_hamrack', 'hx_choppingblock', 'hx_kneadtrough', 'hx_churn', 'hx_spit'][b.t % 5], 6, 2, 0, {face: 2}); } at('cookpot', 0, hy + 1, 0);
  // the inglenook: a high settle on the far side of the fire, a backless bench on the near one
  at('hx_inglesettle', 1, hy - 2, 0, {face: 0}); at('hx_hearthbench', 1, hy + 2, 0, {face: 2});
  if (way) way('tavern');      /* (the common room's path, before its tables: view/roomways.js) */
  // booths down the front, each a settle with its board and a bench across; round tables on the floor between
  const by = b.h - 2, k0 = b.x*7 + b.y; for (let k = 0; k < (b.t >= 2 ? 3 : 2); k++) booth(at, 4 + k*3, by, WOOD, k0 + k);
  const seats = [[-1, 0], [1, 0], [0, 1], [0, -1]], chair = k => ((k*7 + k0*3) % 10) < K.chairs*10;
  (big ? [[5, 5], [8, 5]] : [[5, 3]]).forEach(([x, y], k) => smallTable(at, x, y, woodLook(WOOD, K.tops[(k + k0) % K.tops.length]), k ? seats : seats.slice(0, 3), j => chair(j + k*3)));
  if (b.t >= 4) at('hx_meatsafe', 0, b.h - 1, 0, {face: 1}); at('f_kegs', X1, b.h - 1, 0); if (b.t >= 5) at('f_lamp', X1, b.h - 3, 0); }
function layMess(L, b, {PL, put, held}){ const at = layer(b, put), d = L.d;
  // the kitchen end: the flour, the fire and the pot (the sim's own), the washing-up; the cook's walk; the serving counter
  at('hx_flourbin', 0, 0, 0, {face: 1}); at('bx_washup', 0, 4, 0, {face: 1}); at('bx_servery', 2, 1, b.t >= 2 ? 1 : 0, {face: 1});
  // the long board down the middle of the hall, its benches either side stopping short of the door's way in; the store by the wall
  const n = b.w - 4; at('feasttable' + n, 4, 2, 2, {face: 0}); at('feastbench' + n, 4, 1, 0, {face: 0}); at('f_stool', 5, 3); at('feastbench' + (n - 2), 6, 3, 0, {face: 0});      /* (a stool, then the bench: its lengths fall in with the board's own, so neither is drawn over the other) */
  at('barrelstack', b.w - 1, 0, b.t % 3); if (b.t >= 3) at('f_kegs', b.w - 1, b.h - 1, 0);      /* (the corner by the door side: a second store on the wall shut two of the wall bench's seats in) */
  /* where people stand: along the counter for a bowl, behind it with the ladle, at the pot, the bin, the tub and the board's end */
  const S = (x, y, fx, fy, type) => ({at: [b.x + x + .5, b.y + y + .5], face: {x: b.x + fx + .5, y: b.y + fy + .5, type}, type});
  L.messLay = {lane: [3, 2, 1].map(y => S(3, y, 2, y, 'bx_servery')), serve: [1, 2, 3].map(y => S(1, y, 2, y, 'bx_servery')), pot: S(1, 3, 0, 3, 'cookpot'), flour: S(1, 0, 0, 0, 'hx_flourbin'), tub: S(1, 4, 0, 4, 'bx_washup'), wipe: S(3, 2, 4, 2, 'feasttable5'), pallet: [b.x + 3, b.y + .5]};
  // out of doors (tier 2 up): the bell that calls everyone, a board by the door for a dry day, end on to the hall so both its
  // benches have a clear way in, off Captains' Row at its widest; from tier 3 a second at the muster field's edge, off its middle,
  // the soup over its own fire beside it from tier 4. The ground under and round each is trodden earth, never lawn
  if (b.t < 2) return; const lawn = d.fk, X = b.x + 8, Yy = b.y + 7, lamp = d.props.find(p => p.type === 'f_lamp' && Math.floor(p.x) === X && Math.floor(p.y) === Yy + 2);
  if (lamp && PL.clear(lamp, 'eatroom')){ held.delete((Yy + 2)*d.W + X); [[-2, 4], [-1, 5], [1, 5], [3, 5]].some(([x, y]) => put('f_lamp', X + x, Yy + y, 0, {light: 'lamp'})); }      /* (the muster field's corner lamp stood back from the board's end, in front of nobody) */
  const trod = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (lawn[y*d.W + x] === 4) lawn[y*d.W + x] = 5; };
  const board = (x, y, up) => { const T = put('hx_messboard', x, y, faced(0, up ? 1 : 0), null); if (!T) return 0; for (const k of [-1, 1]) put('feastbench3', up ? x + k : x, up ? y : y + k, faced(0, up ? 1 : 0), null); trod(T.x - 2, T.y - 1 - !up, T.x + T.w + 1, T.y + T.h + !up); return 1; };
  put('hx_messbell', b.x + 7, b.y + 6, 0, {face: 0}); let n2 = board(X, Yy, true); if (b.t >= 3) n2 += board(b.x + 10, b.y + 15, false); if (b.t >= 4) put('hx_soupkettle', b.x + 14, b.y + 15, 0, {face: 0});
  if (n2) L.messYard = {x: b.x + 6, y: b.y + 6, w: 14, h: 14}; }
