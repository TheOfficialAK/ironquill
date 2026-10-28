/* Cities, towns and villages as places you walk into (iq-m5-017). Each is laid out from its place in sim/world.js:
   streets and squares, terraced houses round back yards, a building for every service sized by what it is for (each a
   cutaway interior with its own furniture), walls and gates for the great places, water where there is water (the
   river at Greywater, Saltmere's harbour, Reedmarsh's fen), the country outside. Highmoor is walled with a castle and
   an arena; Saltmere has quays, piers and ships; Cinderhold sits under a cliff of mine heads and forges; Hrimgard is a
   snowbound hold with longhouses; Reedmarsh stands on boardwalks over the water; villages are a green and a few homes.
   The people are the place's own (population in sim/life.js) going about their day: to work at their trade, home at
   night, the taverns full in the evening, everyone indoors in a downpour. The Company walks to whatever it is doing
   (lifeNow). Cosmetic only: reads the guild, never changes it; the layout is seeded by the place so it never changes.
   Interface (main.js): new CityMap(placeId); .place; sync(g, away); tick(g, dt); view(g); pan(sx, sy); cam; L. */
import { T } from '../sim/dungeon.js';
import { findPath } from '../sim/path.js';
import { rng, hashSeed } from '../sim/rng.js';
import { injured } from '../sim/hall.js';
import { DAY, weatherAt } from '../sim/realm.js';
import { gathering, HOUSES } from '../sim/houses.js';
import { PLACES, SERVICES, placeById } from '../sim/world.js';
import { population, lifeNow } from '../sim/life.js';
import { makeSpec, painted, isPainted } from './buildart.js';

const FK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};
const SIZE = {capital: 120, port: 100, mining: 100, hold: 80, stilt: 80, town: 70, village: 36, camp: 40, fair: 40};
/* how big each service's building is: 'block' takes a whole block, 'plot' a plot on a street, 'open' is laid out in the
   open (a square, the quay, the arena), 'keep' is the castle */
const NEED = {inn: 'block', tavern: 'plot', market: 'open', smithy: 'plot', temple: 'block', arms: 'block', arena: 'open', library: 'block', manor: 'block', guild: 'block',
  stables: 'plot', docks: 'open', mine: 'open', apothecary: 'plot', jeweller: 'plot', board: 'open', bathhouse: 'block', stage: 'open', poorhouse: 'block', barracks: 'block',
  castle: 'keep', fishmarket: 'open', forge: 'block', longhouse: 'block', shrine: 'plot', tradepost: 'plot'};
/* how many of each a city has: the capital has more than one of the busy kinds */
const MANY = {capital: {tavern: 3, smithy: 2, guild: 4, inn: 2, manor: 3, shrine: 1}, port: {tavern: 3, guild: 2, inn: 2}, mining: {tavern: 2, smithy: 2, guild: 2}, hold: {}, stilt: {tavern: 2}, town: {}, village: {}, camp: {}, fair: {}};
const INN_NAMES = ['The Gilded Stag', 'The Saltwind', 'The Ember and Anvil', 'The Frost Hearth', 'The Reed Lantern', 'The Kingsroad Arms', 'The Sleeping Ox', 'The Grey Heron', 'The Crown and Candle', 'The Drowned Bell', 'The Iron Kettle', 'The Gull\'s Rest'];
const TAV_NAMES = ['The Thirsty Pike', 'The Black Hound', 'The Rusty Nail', 'The Laughing Cat', 'The Cracked Tankard', 'The Slaked Ember', 'The Merry Widow', 'The Mudlark'];
const TEMPLE_NAMES = {capital: 'The Cathedral of Dawn', port: 'The Sea Chapel', mining: 'The Forge Temple', hold: 'The Hall of the Cold Saints', stilt: 'The Drowned Chapel', town: 'Temple', village: 'Shrine', camp: 'Field shrine', fair: 'Field shrine'};
/* a camp's and a fair's tents and grounds */
const CAMP_NAMES = {inn: 'Mess tent', tavern: 'Ale tent', barracks: 'Barracks tent', arms: 'Armoury tent', smithy: 'Farrier\'s tent', shrine: 'Field shrine', temple: 'Field shrine', tradepost: 'Trading post',
  market: 'Market', stage: 'The stage', arena: 'The ring', board: 'Notice board', stables: 'Horse lines', apothecary: 'Herb tent'};
/* Greywater's buildings keep the tag ids its shop sheets open by */
const GREYWATER_IDS = {tavern: 'tavern', market: 'merchant', temple: 'temple', stables: 'stables', board: 'board'};
const GREYWATER_NAMES = {tavern: 'The Drowned Lantern', merchant: 'Merchant', temple: 'Temple', stables: 'Stables', board: 'Guild board', inn: 'The Grey Heron'};

/* ------------------------------------------------------------------ the layout */
export function buildCity(placeId){
  const P = placeById(placeId) || placeById('town'), kind = P.kind, N = SIZE[kind] || 60, W = N, H = N, r = rng(hashSeed('city', P.id));
  const tiles = new Uint8Array(W*H), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H).fill(1), sky = new Uint8Array(W*H), block = new Uint8Array(W*H), used = new Uint8Array(W*H);
  const props = [], deco = [], decals = [], rooms = {}, bld = [], doorOut = [], horses = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x, inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const open = (x, y, f, isSky) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.FLOOR; fk[i] = f; sky[i] = isSky ? 1 : 0; };
  const water = (x, y) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.WATER; sky[i] = 1; };
  const wall = (x, y, k) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.VOID; sky[i] = 0; if (k != null) wk[i] = k; };
  const SOFT = new Set(['f_stool', 'f_gold', 'f_urn', 'f_rubble', 'f_flowers', 'f_weeds', 'f_weeds2', 'f_bedroll', 'f_bucket', 'f_spa_candles', 'f_spa_bucket', 'f_reeds']);
  const LIGHT = {f_candelabra: 'candle', f_lamp: 'lamp', f_hearth: 'hearth', f_stove: 'hearth', brazier: 1, campfire: 1};
  const put = (type, x, y, o) => { const i = at(x, y); if (i < 0) return null; if (o !== 'force' && (used[i] || tiles[i] !== T.FLOOR)) return null;
    const p = {type, x: x + .5, y: y + .5}; if (!SOFT.has(type)) { p.solid = true; block[i] = 1; } if (LIGHT[type]) p.light = LIGHT[type]; used[i] = 1; props.push(p); return p; };
  const putOn = (type, x, y) => { const i = at(x, y); if (i < 0) return null; const p = {type, x: x + .5, y: y + .5}; props.push(p); return p; };      // on water: a boat, a ship
  const decal = (type, x, y) => decals.push({c: x, r: y, type});
  // the ground by kind and, for villages, camps and fairs, by region: snow in the Frostspine, ash in the Cinder Reach, fen in the Gloamfen
  const camp = kind === 'camp' || kind === 'fair', loose = camp || kind === 'village', region = P.region || 'vellmarch';
  const snowy = kind === 'hold' || loose && region === 'frostspine', ashy = kind === 'mining' || loose && region === 'cinder', fen = kind === 'stilt' || loose && region === 'gloamfen';
  const ground = snowy || ashy ? FK.sand : FK.grass;

  // the country all round: grass (snowfields in the north, ash in the Reach), open to the sky
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) open(x, y, ground, true);
  const walled = kind === 'capital' || kind === 'port' || kind === 'mining' || kind === 'hold';
  const m = kind === 'village' ? 4 : kind === 'town' || camp ? 3 : 6, x0 = m + (walled ? 2 : 0), y0 = m + (walled ? 2 : 0);
  let x1 = W - m - (walled ? 2 : 0), y1 = H - m - (walled ? 2 : 0);
  const cliff = kind === 'mining' ? 12 : 0, street = new Uint8Array(W*H), plazas = [];
  let market = null, midX = Math.floor(W/2) - 1;
  const fill = (b, f, isSky) => { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) open(x, y, f, isSky); };
  const NAMES = {inn: r.shuffle(INN_NAMES.slice()), tavern: r.shuffle(TAV_NAMES.slice())}, count = {};
  const nameFor = s => { const n = (count[s] = (count[s] || 0) + 1); if (P.id === 'town'){ const id = GREYWATER_IDS[s] || s; return {id: n > 1 ? id + '-' + n : id, name: GREYWATER_NAMES[id] || (s === 'market' ? 'Market' : SERVICES[s])}; }
    const id = n > 1 ? `${s}-${n}` : s; let name = SERVICES[s] || (s === 'tradepost' ? 'Trading post' : s);
    if (camp && CAMP_NAMES[s]) return {id, name: CAMP_NAMES[s]};
    if (s === 'inn' || s === 'tavern') name = NAMES[s][(n - 1) % NAMES[s].length]; if (s === 'temple') name = TEMPLE_NAMES[kind] || name;
    if (s === 'guild') name = ['The Lantern Guild', 'The Sable Lantern', 'The Ninefold', 'The Crimson Wolves', 'The Gilded Hand'][(n - 1 + P.id.length) % 5] + '\'s hall';
    if (s === 'manor') name = `${['Ashcombe', 'Valcourt', 'Thorne', 'Merrow', 'Halden'][(n - 1 + P.id.length) % 5]} House`;
    if (s === 'castle') name = kind === 'hold' ? 'The Keep' : 'The Castle'; return {id, name}; };
  /* a building on rect (x, y, w, h): walls round it, floor inside, doors to the street on the sides that face one */
  const building = (bx, by, w, h, svc, opts) => {
    opts = opts || {}; if (w < 4 || h < 4) return null;
    const wkind = opts.wk != null ? opts.wk : svc === 'home' && opts.poor ? 2 : kind === 'village' || kind === 'hold' ? 2 : 1;
    const floor = opts.floor != null ? opts.floor : camp ? (snowy || ashy ? FK.sand : FK.grass) : {inn: FK.plank, tavern: FK.plank, home: FK.plank, smithy: FK.sand, forge: FK.sand, stables: FK.sand, mine: FK.sand, arms: FK.sand, longhouse: FK.plank, poorhouse: FK.plank, tradepost: FK.plank}[svc] ?? FK.flag;
    for (let y = by; y < by + h; y++) for (let x = bx; x < bx + w; x++){ const edge = x === bx || y === by || x === bx + w - 1 || y === by + h - 1;
      if (edge) wall(x, y, wkind); else { open(x, y, floor, false); used[at(x, y)] = 0; block[at(x, y)] = 0; } }
    // doors: on each side that meets a street or a square (one for a home, two for a big hall), never at a corner
    const sides = [], want = opts.doors || (svc === 'home' ? 1 : 2);
    const cand = [[bx + Math.floor(w/2), by, 0, -1], [bx + Math.floor(w/2), by + h - 1, 0, 1], [bx, by + Math.floor(h/2), -1, 0], [bx + w - 1, by + Math.floor(h/2), 1, 0]];
    for (const [dx0, dy0, sx, sy] of cand){ const ox = dx0 + sx, oy = dy0 + sy, i = at(ox, oy); if (i >= 0 && tiles[i] === T.FLOOR && sky[i]) sides.push([dx0, dy0, sx, sy, street[i] || opts.anySide ? 0 : 1]); }
    r.shuffle(sides); sides.sort((a, b) => a[4] - b[4]);           // a door onto a street first; onto a yard only when nothing else will do
    const doors = sides.filter(q => q[4] === sides[0][4]).slice(0, Math.max(1, want));
    if (!doors.length) return null;
    for (const [dx0, dy0, sx, sy] of doors){ open(dx0, dy0, floor, false); used[at(dx0 + sx, dy0 + sy)] = 1; doorOut.push(at(dx0 + sx, dy0 + sy)); if (w >= 8 && sx === 0 && !camp) open(dx0 + 1, dy0, floor, false); if (h >= 8 && sy === 0 && !camp) open(dx0, dy0 + 1, floor, false);
      used[at(dx0 - sx, dy0 - sy)] = 1; }        // the cell inside the door stays clear
    const b = {svc, x: bx, y: by, w, h, ix: bx + 1, iy: by + 1, iw: w - 2, ih: h - 2, doors: doors.map(q => q.slice(0, 4)), poor: !!opts.poor};
    if (svc !== 'home'){ const nm = nameFor(svc); b.id = nm.id; b.name = nm.name; rooms[b.id] = {id: b.id, name: b.name, x: bx, y: by, w, h, service: svc}; }
    bld.push(b); return b;
  };

  if (camp) campLayout();
  else {

  // water: the harbour east of Saltmere, the river Grey along Greywater's south, the fen under Reedmarsh
  const shore = kind === 'port' ? W - 22 : W;
  if (kind === 'port'){ for (let y = 0; y < H; y++) for (let x = shore; x < W; x++) water(x, y); x1 = shore - 2; }
  if (kind === 'town'){ for (let y = H - 9; y < H - 3; y++) for (let x = 0; x < W; x++) water(x, y + (x % 17 < 3 ? 0 : 0)); y1 = H - 11; }
  if (kind === 'stilt'){ for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) water(x, y); }
  // a cliff over Cinderhold: the mountain the mines go into
  if (cliff){ for (let y = 0; y < cliff; y++) for (let x = 0; x < W; x++) { wall(x, y, 0); } }
  const cy0 = Math.max(y0, cliff + 6);

  // ---------------- streets: avenues and lanes; a ring road inside the walls
  const lane = kind === 'village' ? FK.sand : kind === 'stilt' ? FK.plank : FK.cobble;
  const xs = [], ys = [];
  if (kind !== 'village'){
    const gap = kind === 'capital' ? [13, 18] : kind === 'town' ? [12, 16] : [12, 17];
    for (let x = x0; x < x1 - 6; x += r.int(gap[0], gap[1])) xs.push(x); xs.push(x1 - 3);
    for (let y = cy0; y < y1 - 6; y += r.int(gap[0], gap[1])) ys.push(y); ys.push(y1 - 3);
  } else { xs.push(Math.floor(W/2) - 1); ys.push(Math.floor(H/2) - 1); }
  const sw = (i, n) => i === 0 || i === n - 1 || i === Math.floor(n/2) ? 3 : 2;       // the ring and the middle are avenues
  xs.forEach((x, i) => { const w = sw(i, xs.length); for (let y = (kind === 'village' ? y0 : cy0); y < (kind === 'village' ? y1 : y1); y++) for (let k = 0; k < w; k++){ open(x + k, y, lane, true); street[at(x + k, y)] = 1; } });
  ys.forEach((y, i) => { const w = sw(i, ys.length); for (let x = x0; x < x1; x++) for (let k = 0; k < w; k++){ open(x, y + k, lane, true); street[at(x, y + k)] = 1; } });
  const xe = xs.map((x, i) => x + sw(i, xs.length)), ye = ys.map((y, i) => y + sw(i, ys.length));

  // ---------------- walls and gates for the great places; the road out
  midX = xs[Math.floor(xs.length/2)]; const midY = ys[Math.floor(ys.length/2)];
  if (walled){
    const wx0 = x0 - 2, wy0 = (cliff ? cliff : y0 - 2), wx1 = x1 + 1, wy1 = y1 + 1;
    for (let x = wx0; x <= wx1; x++) for (const y of [wy0, wy0 + 1, wy1 - 1, wy1]) if (!cliff || y > cliff + 1) wall(x, y, kind === 'hold' ? 2 : 1);
    for (let y = wy0; y <= wy1; y++) for (const x of [wx0, wx0 + 1, wx1 - 1, wx1]) if (kind !== 'port' || x < wx1 - 1) wall(x, y, kind === 'hold' ? 2 : 1);
    // gates where the middle avenues meet the walls, with braziers and the city's flags
    const gates = [[midX, wy1 - 1, 0, 1], [wx0, midY, -1, 0], [wx1 - 1, midY, 1, 0]];
    if (!cliff) gates.push([midX, wy0, 0, -1]);
    for (const [gx, gy, dx, dy] of gates){ if (kind === 'port' && dx === 1) continue;
      for (let k = 0; k < 3; k++) for (let t = 0; t < 2; t++) open(gx + (dy ? k : t), gy + (dx ? k : t), FK.cobble, true);
      const ox = dy ? gx - 1 : gx + (dx > 0 ? 2 : -1), oy = dx ? gy - 1 : gy + (dy > 0 ? 2 : -1);
      put('brazier', dy ? gx - 1 : ox, dy ? oy : gy - 1, 'force'); put('brazier', dy ? gx + 3 : ox, dy ? oy : gy + 3, 'force');
      put('f_cityflag', dy ? gx - 2 : ox, dy ? oy : gy - 2, 'force'); }
  }
  // the road from the south gate out across the country
  for (let y = y1; y < H; y++) for (let k = 0; k < 3; k++){ const i = at(midX + k, y); if (i >= 0 && tiles[i] === T.FLOOR) fk[i] = kind === 'village' ? FK.sand : FK.cobble; }
  if (kind === 'town') for (let y = H - 10; y < H - 2; y++) for (let k = -1; k < 4; k++) open(midX + k, y, FK.plank, true);          // the bridge over the Grey
  if (kind === 'stilt'){ for (let y = 0; y < H; y++) for (let k = 0; k < 2; k++){ const i = at(midX + k, y); if (tiles[i] === T.WATER) open(midX + k, y, FK.plank, true); } }

  // ---------------- blocks between the streets
  const blocks = [];
  if (kind !== 'village'){
    const bx = [x0, ...xe], ex = [...xs, x1], by = [cy0, ...ye], ey = [...ys, y1];
    for (let i = 0; i < bx.length; i++) for (let j = 0; j < by.length; j++){ const X = bx[i], Y = by[j], w = ex[i] - X, h = ey[j] - Y; if (w >= 3 && h >= 3) blocks.push({x: X, y: Y, w, h, cx: X + w/2, cy: Y + h/2}); }
  } else {
    // a village: four blocks round the crossroads, cottages facing the lanes, fields beyond
    const c = Math.floor(W/2);
    blocks.push({x: x0 + 1, y: y0 + 1, w: c - 2 - x0, h: c - 2 - y0}, {x: c + 2, y: y0 + 1, w: x1 - c - 3, h: c - 2 - y0}, {x: x0 + 1, y: c + 2, w: c - 2 - x0, h: y1 - c - 3}, {x: c + 2, y: c + 2, w: x1 - c - 3, h: y1 - c - 3});
    for (const b of blocks){ b.cx = b.x + b.w/2; b.cy = b.y + b.h/2; }
  }
  const centre = [W/2, (cy0 + y1)/2], dist = b => Math.hypot(b.cx - centre[0], b.cy - centre[1]);
  if (kind === 'stilt') for (const b of blocks) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) water(x, y);      // the fen, until something is built on it

  // ---------------- the open places: the market square, the castle, the arena, the quay, the mine heads
  const taken = new Set(), services = [], add = (svc, n) => { for (let k = 0; k < n; k++) services.push(svc); };
  for (const s of P.services) add(s, (MANY[kind] || {})[s] || 1);
  const pickBlock = (score) => { let best = null; for (const b of blocks){ if (taken.has(b)) continue; const s = score(b); if (s != null && (!best || s > best.s)) best = {b, s}; } if (best) taken.add(best.b); return best && best.b; };
  market = kind === 'village' ? null : pickBlock(b => b.w >= 6 && b.h >= 6 ? -dist(b) + Math.min(b.w, b.h) : null);
  if (market){ fill(market, kind === 'stilt' ? FK.plank : FK.flag, true); plazas.push(market); market.square = true; for (let y = market.y; y < market.y + market.h; y++) for (let x = market.x; x < market.x + market.w; x++) street[at(x, y)] = 2; }
  let keep = null;
  if (P.services.includes('castle')){ keep = pickBlock(b => b.w >= 9 && b.h >= 8 ? -b.cy*2 - Math.abs(b.cx - W/2) + b.w*b.h/10 : null); }
  let arena = null;
  if (P.services.includes('arena')) arena = pickBlock(b => b.w >= 10 && b.h >= 9 ? b.w*b.h - dist(b) : null);
  let stage = null;
  if (P.services.includes('stage')) stage = pickBlock(b => b.w >= 6 && b.h >= 6 && b.w*b.h < 200 ? -Math.abs(dist(b) - 20) : null);
  const minesB = [];
  if (cliff) for (let k = 0; k < 2; k++){ const b = pickBlock(b => b.y <= cliff + 14 && b.w >= 6 ? -Math.abs(b.cx - W*(.3 + .4*k)) : null); if (b) minesB.push(b); }

  // ---------------- buildings
  // the castle or keep: a great hall in its own block, a courtyard round it
  if (keep){ fill(keep, FK.flag, true); building(keep.x + 1, keep.y + 1, keep.w - 2, keep.h - 2, 'castle', {wk: 0, doors: 2, anySide: true}); }
  if (arena){ // the arena: a sand floor inside a low ring wall with gaps, open to the sky, benches round
    fill(arena, FK.sand, true); const A = arena;
    for (let x = A.x + 1; x < A.x + A.w - 1; x++) for (const y of [A.y + 1, A.y + A.h - 2]) if (Math.abs(x - (A.x + A.w/2)) > 1) wall(x, y, 1);
    for (let y = A.y + 1; y < A.y + A.h - 1; y++) for (const x of [A.x + 1, A.x + A.w - 2]) if (Math.abs(y - (A.y + A.h/2)) > 1) wall(x, y, 1);
    const nm = nameFor('arena'); A.id = nm.id; A.name = nm.name; rooms[A.id] = {id: A.id, name: A.name, x: A.x, y: A.y, w: A.w, h: A.h, service: 'arena'};
    bld.push({svc: 'arena', id: A.id, name: A.name, x: A.x, y: A.y, w: A.w, h: A.h, ix: A.x + 2, iy: A.y + 2, iw: A.w - 4, ih: A.h - 4, open: true});
    for (let x = A.x + 3; x < A.x + A.w - 3; x += 2){ put('f_bench', x, A.y, 'force'); put('f_bench', x, A.y + A.h - 1, 'force'); }
    put('f_standard', A.x + 2, A.y + 2); put('f_standard', A.x + A.w - 3, A.y + A.h - 3); put('f_rack', A.x + 2, A.y + A.h - 3); put('f_dummy', A.x + A.w - 3, A.y + 2); }
  if (stage){ fill(stage, FK.flag, true); const S0 = stage, sx = S0.x + Math.floor(S0.w/2) - 2, sy = S0.y + 1;
    for (let y = sy; y < sy + 3; y++) for (let x = sx; x < sx + 5; x++) open(x, y, FK.plank, true);
    put('f_standard', sx, sy); put('f_standard', sx + 4, sy); for (let y = sy + 4; y < S0.y + S0.h - 1; y += 2) for (let x = S0.x + 1; x < S0.x + S0.w - 1; x += 2) put('f_bench', x, y);
    const nm = nameFor('stage'); rooms[nm.id] = {id: nm.id, name: nm.name, x: S0.x, y: S0.y, w: S0.w, h: S0.h, service: 'stage'}; bld.push({svc: 'stage', id: nm.id, name: nm.name, x: S0.x, y: S0.y, w: S0.w, h: S0.h, ix: S0.x, iy: S0.y, iw: S0.w, ih: S0.h, open: true}); }
  for (const b of minesB){ fill(b, FK.sand, true); const nm = nameFor('mine'); rooms[nm.id] = {id: nm.id, name: nm.name, x: b.x, y: b.y, w: b.w, h: b.h, service: 'mine'};
    bld.push({svc: 'mine', id: nm.id, name: nm.name, x: b.x, y: b.y, w: b.w, h: b.h, ix: b.x, iy: b.y, iw: b.w, ih: b.h, open: true});
    for (let x = b.x + 2; x < b.x + b.w - 2; x += 6) put('f_minehead', x, b.y, 'force');
    for (let k = 0; k < 4; k++){ put('f_orecart', b.x + 1 + r.int(0, b.w - 3), b.y + 2 + r.int(0, Math.max(0, b.h - 4))); put(r.pick(['f_rubble', 'f_woodpile', 'icrate', 'f_barrels']), b.x + r.int(0, b.w - 1), b.y + r.int(1, b.h - 1)); }
    put('brazier', b.x + 1, b.y + b.h - 1); put('brazier', b.x + b.w - 2, b.y + b.h - 1); }

  // Greywater keeps a merchant's shop on its square (its shop sheet opens from it); elsewhere the market is the square
  if (market && P.id === 'town'){ building(market.x, market.y, 7, 6, 'market', {doors: 1}); }
  // the rest of the services, biggest first, then homes along every street
  const left = services.filter(s => NEED[s] !== 'open' && NEED[s] !== 'keep' && s !== 'market');
  const bigs = left.filter(s => NEED[s] === 'block'), plots = left.filter(s => NEED[s] === 'plot');
  for (const s of bigs){ const b = pickBlock(b => b.w >= 6 && b.h >= 6 && b.w <= 16 && b.h <= 16 ? -Math.abs(b.w*b.h - (s === 'temple' || s === 'inn' || s === 'longhouse' ? 140 : 90)) - dist(b)*.3 : null)
    || pickBlock(b => b.w >= 5 && b.h >= 5 ? -b.w*b.h : null); if (!b) { plots.push(s); continue; }
    // a big building in its block, a yard or garden round it if there is room
    const pad = b.w >= 12 && b.h >= 10 && (s === 'manor' || s === 'temple') ? 1 : 0, gw = Math.min(b.w - pad*2, 16), gh = Math.min(b.h - pad*2, 14);
    if (pad) fill(b, FK.grass, true);
    const gx = b.x + pad + Math.floor((b.w - pad*2 - gw)/2), gy = b.y + pad + Math.floor((b.h - pad*2 - gh)/2);
    const B = building(gx, gy, gw, s === 'longhouse' ? Math.min(gh, 7) : gh, s, {doors: 2, anySide: !!pad || s === 'longhouse'});
    if (!B) continue;
    if (s === 'longhouse' && gh > 8) fill({x: b.x, y: gy + 8, w: b.w, h: b.y + b.h - gy - 8}, ground, true);
    if (pad) for (let k = 0; k < 4; k++){ const tx = b.x + r.int(0, b.w - 1), ty = b.y + r.int(0, b.h - 1); if (tx < gx - 0 || tx >= gx + gw || ty < gy || ty >= gy + gh) put(kind === 'hold' ? 'f_pine_snow' : r.pick(['f_tree', 'f_tree2', 'f_planter', 'f_flowers']), tx, ty); }
  }
  // perimeter plots round every block left: houses and shops facing the streets, a yard in the middle
  const plotQ = plots.slice();
  for (const b of blocks){ if (taken.has(b)) continue; taken.add(b);
    if (kind === 'stilt'){ // on the fen: a few houses on their own platforms, joined to the boardwalk
      for (let k = 0; k < 3; k++){ const w = r.int(5, 8), h = r.int(5, 7); if (w > b.w || h > b.h) continue; const X = b.x + r.int(0, b.w - w), Y = b.y + r.int(0, b.h - h);
        let clear = true; for (let y = Y - 1; y <= Y + h && clear; y++) for (let x = X - 1; x <= X + w && clear; x++) if (inB(x, y) && tiles[at(x, y)] !== T.WATER) clear = false;
        if (!clear) continue;
        for (let y = Y - 1; y <= Y + h; y++) for (let x = X - 1; x <= X + w; x++) open(x, y, FK.plank, true);                  // the platform
        const ys0 = Y + Math.floor(h/2); for (let x = b.x; x < X - 1; x++) for (let t = 0; t < 2; t++){ const i = at(x, ys0 + t); if (tiles[i] === T.WATER) open(x, ys0 + t, FK.plank, true); }   // a walk to it
        building(X, Y, w, h, plotQ.length ? plotQ.shift() : 'home', {doors: 1}); }
      for (let k = 0; k < 6; k++){ const x = b.x + r.int(0, b.w - 1), y = b.y + r.int(0, b.h - 1); if (tiles[at(x, y)] === T.WATER) props.push({type: k % 3 ? 'f_reeds' : 'f_boat', x: x + .5, y: y + .5}); }
      continue; }
    const d = Math.max(4, Math.min(7, Math.floor(Math.min(b.w, b.h)/2)));
    if (b.w < 8 || b.h < 8){ // a small block: one building, or a little green
      if (plotQ.length && b.w >= 4 && b.h >= 4) building(b.x, b.y, b.w, b.h, plotQ.shift());
      else if (b.w >= 4 && b.h >= 4 && r() < .7) building(b.x, b.y, b.w, b.h, 'home', {poor: r() < .3});
      else { fill(b, FK.grass, true); put(kind === 'hold' ? 'f_pine_snow' : r.pick(['f_tree', 'f_well', 'f_tree2']), Math.floor(b.cx), Math.floor(b.cy)); }
      continue; }
    const poorQ = kind === 'capital' && b.cy > H*.66 && b.cx < W*.4;            // the poor quarter, down by the south-west wall
    const row = (X, Y, len, depth, horiz, gap) => { let p = 0;
      while (p < len){ let w = r.int(5, 9); if (len - p - w < 5) w = len - p;
        if (gap != null && p <= gap + 1 && p + w > gap){ w = gap - p; if (w < 4){ p = gap + 2; gap = null; continue; } }      // stop short of the alley to the yard
        if (w < 4) break;
        const rx = horiz ? X + p : X, ry = horiz ? Y : Y + p, rw = horiz ? w : depth, rh = horiz ? depth : w;
        if (r() < .08 && w <= 6) { fill({x: rx, y: ry, w: rw, h: rh}, FK.grass, true); put(r.pick(['f_washline', 'f_tree2', 'f_well', 'f_woodpile']), rx + Math.floor(rw/2), ry + Math.floor(rh/2)); }
        else { const svc = plotQ.length && w >= 5 ? plotQ.shift() : 'home'; building(rx, ry, rw, rh, svc, {poor: poorQ && svc === 'home'}); }
        p += w - 1; if (gap != null && p >= gap - 1 && p <= gap + 1){ p = gap + 2; gap = null; } } };
    const yardW = b.w - 2*d, alley = yardW >= 2 && b.h - 2*d >= 1 ? d + Math.floor(yardW/2) - 1 : null;
    row(b.x, b.y, b.w, d, true, alley); row(b.x, b.y + b.h - d, b.w, d, true);
    if (b.h - 2*d + 2 >= 5){ row(b.x, b.y + d - 1, b.h - 2*d + 2, d, false); row(b.x + b.w - d, b.y + d - 1, b.h - 2*d + 2, d, false); }
    // the back yard: grass, a well, a washing line, a tree; an alley to it from the street
    const yx = b.x + d, yy = b.y + d, yw = b.w - 2*d, yh = b.h - 2*d;
    if (yw >= 1 && yh >= 1){ fill({x: yx, y: yy, w: yw, h: yh}, FK.grass, true);
      if (alley != null) for (let y = b.y; y < yy; y++) for (const ax of [b.x + alley, b.x + alley + 1]){ const i = at(ax, y); if (tiles[i] === T.FLOOR && sky[i]) fk[i] = FK.sand; }
      if (yw >= 2 && yh >= 2) put(r.pick(['f_washline', 'f_well', 'f_tree', 'f_woodpile', 'f_hay']), yx + r.int(0, yw - 1), yy + r.int(0, yh - 1));
      if (yw >= 3 && yh >= 3) put(r.pick(['f_tree2', 'f_flowers', 'f_bucket', 'a_chicken']), yx + r.int(0, yw - 1), yy + r.int(0, yh - 1)); }
  }
  // whatever services are left (no block was free) go on the market square's edge
  for (const s of plotQ) if (market && market.w >= 10){ const w = 6, h = 5, X = market.x + market.w - w, Y = market.y; if (building(X, Y, w, h, s)) { market.w -= w; } }

  // ---------------- the market square: stalls in rows with aisles, a fountain or a well, the guild board, lamps
  for (const q of plazas){ const cxm = Math.floor(q.x + q.w/2), cym = Math.floor(q.y + q.h/2);
    put(kind === 'capital' || kind === 'town' || kind === 'port' ? 'f_fountain' : 'f_well', cxm, cym);
    if (P.services.includes('board')){ const bd = put('f_lectern', cxm - 2, cym + 1); const nm = nameFor('board'); rooms[nm.id] = {id: nm.id, name: nm.name, x: cxm - 2, y: cym + 1, w: 1, h: 1, service: 'board'}; bld.push({svc: 'board', id: nm.id, name: nm.name, x: cxm - 3, y: cym, w: 3, h: 3, ix: cxm - 3, iy: cym, iw: 3, ih: 3, open: true}); }
    if (P.id !== 'town'){ const nm = nameFor('market'); rooms[nm.id] = {id: nm.id, name: `${P.name} market`, x: q.x, y: q.y, w: q.w, h: q.h, service: 'market'};
      bld.push({svc: 'market', id: nm.id, name: rooms[nm.id].name, x: q.x, y: q.y, w: q.w, h: q.h, ix: q.x, iy: q.y, iw: q.w, ih: q.h, open: true}); }
    const stalls = ['f_stall_r', 'f_stall_g', 'f_stall_b', 'f_stall_y']; let k = 0;
    for (let y = q.y + 1; y < q.y + q.h - 1; y += 3) for (let x = q.x + 1; x < q.x + q.w - 1; x += 3){ if (Math.abs(x - cxm) < 3 && Math.abs(y - cym) < 3 || !sky[at(x, y)]) continue; if (r() < .7) put(stalls[(k++ + (x*7 + y)) % 4], x, y); else if (r() < .5) put(r.pick(['f_cart', 'f_barrels', 'icrate', 'f_sacks', 'f_kegs']), x, y); }
    for (const [lx, ly] of [[q.x, q.y], [q.x + q.w - 1, q.y], [q.x, q.y + q.h - 1], [q.x + q.w - 1, q.y + q.h - 1]]) if (sky[at(lx, ly)]) put('f_lamp', lx, ly); }

  // ---------------- the quay, the piers, boats and a ship at Saltmere; boats on the Grey; fishing at Reedmarsh
  if (kind === 'port'){ for (let y = cy0 - 2; y < y1 + 2; y++) for (let x = shore - 3; x < shore; x++) open(x, y, FK.plank, true);
    const nm = nameFor('docks'); rooms[nm.id] = {id: nm.id, name: 'The quays', x: shore - 3, y: cy0, w: 3, h: y1 - cy0, service: 'docks'}; bld.push({svc: 'docks', id: nm.id, name: 'The quays', x: shore - 3, y: cy0, w: 3, h: y1 - cy0, ix: shore - 3, iy: cy0, iw: 3, ih: y1 - cy0, open: true});
    let longest = null;
    for (let y = cy0 + 3; y < y1 - 2; y += r.int(7, 11)){ const len = r.int(6, 12); for (let x = shore; x < shore + len; x++) for (let t = 0; t < 2; t++) open(x, y + t, FK.plank, true);
      put('f_bollard', shore + len - 1, y); if (!longest || len > longest.len) longest = {y, len};
      for (let k = 0; k < 2; k++){ const bx = shore + r.int(1, len - 1), byy = y + (k ? 3 : -2); if (inB(bx, byy) && tiles[at(bx, byy)] === T.WATER) putOn('f_boat', bx, byy); } }
    if (longest) putOn('f_ship', shore + longest.len + 3, longest.y + 1);
    for (let y = cy0; y < y1; y += 2) if (r() < .5) put(r.pick(['icrate', 'f_barrels', 'f_sacks', 'f_kegs', 'f_bollard']), shore - 1 - r.int(0, 2), y);
    if (P.services.includes('fishmarket')){ const fy = Math.floor((cy0 + y1)/2); for (let k = 0; k < 4; k++) put('f_stall_b', shore - 2, fy + k*2, 'force');
      const nm2 = nameFor('fishmarket'); rooms[nm2.id] = {id: nm2.id, name: 'Fish market', x: shore - 3, y: fy, w: 3, h: 8, service: 'fishmarket'}; bld.push({svc: 'fishmarket', id: nm2.id, name: 'Fish market', x: shore - 3, y: fy, w: 3, h: 8, ix: shore - 3, iy: fy, iw: 3, ih: 8, open: true}); } }
  if (kind === 'town'){ for (let k = 0; k < 4; k++){ const x = r.int(2, W - 3), y = H - 8 + r.int(0, 3); if (Math.abs(x - midX) > 4 && tiles[at(x, y)] === T.WATER) putOn('f_boat', x, y); }
    for (let x = 0; x < W; x += 3) if (tiles[at(x, H - 10)] === T.FLOOR && r() < .4) put(r.pick(['f_reeds', 'f_weeds', 'f_bollard']), x, H - 10); }
  if (kind === 'stilt' && P.services.includes('docks')){ const nm = nameFor('docks'); rooms[nm.id] = {id: nm.id, name: 'The landing', x: midX - 3, y: H - 8, w: 8, h: 4, service: 'docks'};
    for (let y = H - 8; y < H - 4; y++) for (let x = midX - 3; x < midX + 5; x++) open(x, y, FK.plank, true); bld.push({svc: 'docks', id: nm.id, name: 'The landing', x: midX - 3, y: H - 8, w: 8, h: 4, ix: midX - 3, iy: H - 8, iw: 8, ih: 4, open: true});
    for (let k = 0; k < 3; k++) putOn('f_boat', midX - 5 + k*5, H - 3); }

  // a village: the notice board and a well at the crossroads; a cove with a jetty where they fish
  if (kind === 'village'){ const c = Math.floor(W/2);
    if (P.services.includes('board')){ put('f_lectern', c - 3, c - 3, 'force'); const nm = nameFor('board'); rooms[nm.id] = {id: nm.id, name: 'Notice board', x: c - 3, y: c - 3, w: 1, h: 1, service: 'board'}; bld.push({svc: 'board', id: nm.id, name: 'Notice board', x: c - 4, y: c - 4, w: 3, h: 3, ix: c - 4, iy: c - 4, iw: 3, ih: 3, open: true}); }
    put('f_well', c + 3, c + 3, 'force');
    if (P.services.includes('docks')){ for (let y = 0; y < H; y++) for (let x = W - 6; x < W; x++) water(x, y + 0);
      for (let x = W - 6; x < W - 1; x++) for (let t = 0; t < 2; t++) open(x, c + t, FK.plank, true); putOn('f_boat', W - 3, c - 2); putOn('f_boat', W - 4, c + 3);
      const nm = nameFor('docks'); rooms[nm.id] = {id: nm.id, name: 'The jetty', x: W - 6, y: c, w: 5, h: 2, service: 'docks'}; bld.push({svc: 'docks', id: nm.id, name: 'The jetty', x: W - 6, y: c, w: 5, h: 2, ix: W - 6, iy: c, iw: 5, ih: 2, open: true});
      if (P.services.includes('fishmarket')){ put('f_stall_b', W - 8, c - 1, 'force'); put('f_stall_b', W - 8, c + 2, 'force'); const nm2 = nameFor('fishmarket'); rooms[nm2.id] = {id: nm2.id, name: 'Fish stalls', x: W - 8, y: c - 1, w: 1, h: 4, service: 'fishmarket'}; bld.push({svc: 'fishmarket', id: nm2.id, name: 'Fish stalls', x: W - 9, y: c - 1, w: 2, h: 4, ix: W - 9, iy: c - 1, iw: 2, ih: 4, open: true}); } } }
  if (kind === 'stilt' && P.services.includes('fishmarket') && market){ const nm = nameFor('fishmarket'); rooms[nm.id] = {id: nm.id, name: 'Fish stalls', x: market.x, y: market.y + market.h - 2, w: market.w, h: 2, service: 'fishmarket'};
    bld.push({svc: 'fishmarket', id: nm.id, name: 'Fish stalls', x: market.x, y: market.y + market.h - 2, w: market.w, h: 2, ix: market.x, iy: market.y + market.h - 2, iw: market.w, ih: 2, open: true});
    for (let x = market.x + 1; x < market.x + market.w - 1; x += 3) put('f_stall_b', x, market.y + market.h - 1); }
  }
  // ---------------- furnish every building for what it is
  for (const b of bld) if (!b.open) furnish(b, r, put, deco, decals, kind, at, used, tiles, props);

  // ---------------- street dressing: lamps along the avenues, trees and benches, carts and barrels by the shops
  if (!camp) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (!street[i] || tiles[i] !== T.FLOOR || used[i]) continue;
    const nextWall = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const j = at(x + dx, y + dy); return j >= 0 && tiles[j] === T.VOID; });
    if (!nextWall) continue;
    const h0 = hashSeed(P.id, x, y) % 100;
    if (h0 < 3 && kind !== 'stilt') put('f_lamp', x, y);
    else if (h0 < 8) put(r.pick(['f_barrels', 'icrate', 'f_sacks', 'f_bench', 'f_planter', 'f_cart']), x, y);
    else if (h0 < 9) put(snowy ? 'f_woodpile' : 'f_sign', x, y); }
  // the country: trees, fields of hay, fences, flowers (pines and drifts in the north, ash and slag in the Reach, reeds and pools on the fen)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = at(x, y); if (tiles[i] !== T.FLOOR || !sky[i] || street[i] || used[i]) continue;
    const inside = camp ? x >= 2 && x < W - 2 && y >= 2 && y < H - 2 : x >= x0 - 2 && x <= x1 + 1 && y >= (cliff || y0 - 2) && y <= y1 + 1, h0 = hashSeed('c', P.id, x, y) % 1000;
    if (!inside){ if (fk[i] === FK.cobble || fk[i] === FK.sand && !snowy && !ashy) continue;
      if (fen && h0 < 30 && kind !== 'stilt'){ water(x, y); continue; }
      if (h0 < 45) put(snowy ? (h0 < 30 ? 'f_pine_snow' : 'f_pine') : ashy ? (h0 < 25 ? 'f_rubble' : 'f_stump') : fen ? r.pick(['f_reeds', 'f_tree2', 'f_reeds']) : r.pick(['f_tree', 'f_tree2', 'f_tree']), x, y);
      else if (h0 < 60 && !snowy && !ashy) put(r.pick(fen ? ['f_reeds', 'f_weeds', 'f_stump'] : ['f_hay', 'f_flowers', 'f_weeds', 'f_fence_u', 'f_fence_v', 'f_stump']), x, y);
      else if (h0 < 64 && kind === 'village') put(r.pick(['a_hen', 'a_chicken']), x, y); }
    else if (camp && h0 < 14) put(snowy ? 'f_pine_snow' : ashy ? r.pick(['f_rubble', 'f_stump']) : fen ? 'f_reeds' : r.pick(['f_tree2', 'f_hay', 'f_weeds', 'f_stump']), x, y);
    if (snowy){ if (!street[i]) decal(h0 % 5 ? 'd_snow0' : 'd_snow1', x, y); else if (h0 < 450) decal('d_snow2', x, y); }      // snow lies over everything open; the streets are trodden half clear
    else if (ashy && h0 < 220) decal(h0 < 120 ? 'd_ash' : 'd_dirt', x, y);
    else if (fen && h0 < 90) decal(r.pick(['d_mud', 'd_mud', 'd_weeds']), x, y);
    else if ((kind === 'village' || fk[i] === FK.grass) && h0 < 40) decal(r.pick(['d_leaves', 'd_weeds', 'd_mud']), x, y);
    else if (fk[i] === FK.cobble && h0 < 25) decal(r.pick(['d_straw', 'd_crack', 'd_mud', 'd_stain']), x, y); }
  if (camp) for (let i = 0; i < W*H; i++) if (street[i] === 1 && tiles[i] === T.FLOOR && hashSeed('t', P.id, i) % 100 < 22) decal(snowy ? 'd_snow2' : 'd_mud', i % W, (i / W) | 0);      // the tracks, trodden to mud

  // every building can be reached: one that cannot gets a door onto ground people can reach
  for (const p of props) if (p.solid){ const i = at(Math.floor(p.x), Math.floor(p.y)); if (i >= 0 && tiles[i] === T.FLOOR) block[i] = 1; }
  const pass = i => tiles[i] === T.FLOOR && !block[i];
  const reach = () => { const R = new Uint8Array(W*H), st0 = at(Math.floor(L0[0]), Math.floor(L0[1])), q = [];
    let s0 = pass(st0) ? st0 : -1; if (s0 < 0) for (let i = 0; i < W*H && s0 < 0; i++) if (street[i] && pass(i)) s0 = i;
    if (s0 < 0) return R; R[s0] = 1; q.push(s0);
    while (q.length){ const i = q.pop(), x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && !R[j] && pass(j)){ R[j] = 1; q.push(j); } } }
    return R; };
  const L0 = market ? [market.x + market.w/2, market.y + market.h/2] : [W/2, H/2];
  for (let tries = 0; tries < 3; tries++){ const R = reach(); let fixed = 0;
    for (const b of bld){ if (b.open) continue; let ok = false; for (let y = b.iy; y < b.iy + b.ih && !ok; y++) for (let x = b.ix; x < b.ix + b.iw && !ok; x++) if (R[at(x, y)]) ok = true;
      if (ok) continue;
      for (let k = 0; k < 2*(b.w + b.h) && !ok; k++){ const side = k % 4, t = 1 + Math.floor(k/4); const [x, y, ox, oy] = side === 0 ? [b.x + t, b.y + b.h - 1, 0, 1] : side === 1 ? [b.x + b.w - 1, b.y + t, 1, 0] : side === 2 ? [b.x + t, b.y, 0, -1] : [b.x, b.y + t, -1, 0];
        if (t >= (side % 2 ? b.h : b.w) - 1) continue; const o = at(x + ox, y + oy), inn = at(x - ox, y - oy);
        if (o >= 0 && R[o] && inn >= 0 && tiles[inn] === T.FLOOR){ tiles[at(x, y)] = T.FLOOR; fk[at(x, y)] = fk[inn]; block[at(x, y)] = 0; block[inn] = 0; b.doors.push([x, y, ox, oy]); ok = true; fixed++;
          for (let i = props.length - 1; i >= 0; i--) if (at(Math.floor(props[i].x), Math.floor(props[i].y)) === inn) props.splice(i, 1); } } }      // nothing stands inside a door
    if (!fixed) break; }
  // still shut in (trees grown round its door): clear the country round its doors
  { const R = reach(), WILD = /^(f_tree|f_tree2|f_pine|f_pine_snow|f_rubble|f_stump|f_hay|f_fence_u|f_fence_v|f_reeds|f_weeds|f_flowers)$/; let cut = false;
    for (const b of bld){ if (b.open || b.cells && false) continue; let ok = false; for (let y = b.iy; y < b.iy + b.ih && !ok; y++) for (let x = b.ix; x < b.ix + b.iw && !ok; x++) if (R[at(x, y)]) ok = true; if (ok) continue;
      for (let i = props.length - 1; i >= 0; i--){ const q = props[i]; if (!WILD.test(q.type)) continue; if (q.x > b.x - 4 && q.x < b.x + b.w + 4 && q.y > b.y - 4 && q.y < b.y + b.h + 4){ const j = at(Math.floor(q.x), Math.floor(q.y)); block[j] = 0; props.splice(i, 1); cut = true; } } }
    if (cut) for (const q of props) if (q.solid){ const j = at(Math.floor(q.x), Math.floor(q.y)); if (j >= 0 && tiles[j] === T.FLOOR) block[j] = 1; } }
  props.forEach((p, i) => p.id = i);
  for (const p of props){ if (p.solid){ const i = at(Math.floor(p.x), Math.floor(p.y)); if (i >= 0 && tiles[i] === T.FLOOR) block[i] = 1; } if (p.type === 'f_lamp') p.street = true; }
  const d = {W, H, tiles, block, props, deco, decals, sky, fk, wk, traps: [], gates: [], rooms: Object.values(rooms), lastFloor: false};
  // where people stand: the floor cells of each building, the streets, the squares; how each closed building looks
  for (const b of bld){ b.cells = []; for (let y = b.iy; y < b.iy + b.ih; y++) for (let x = b.ix; x < b.ix + b.iw; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR && !block[i]) b.cells.push([x + .5, y + .5]); }
    if (!b.open){ b.spec = makeSpec(b, P); b.key = P.id + ':' + b.x + ',' + b.y; b.out = (b.doors || []).map(([x, y, sx, sy]) => [x + sx + .5, y + sy + .5]).filter(([x, y]) => { const i = at(Math.floor(x), Math.floor(y)); return i >= 0 && tiles[i] === T.FLOOR && !block[i]; }); } }
  const streets = []; for (let i = 0; i < W*H; i++) if (street[i] && tiles[i] === T.FLOOR && !block[i]) streets.push([i % W + .5, Math.floor(i / W) + .5]);
  const gate = camp ? [midX + 1.5, H - 2.5] : [midX + 1.5, Math.min(H - 2, y1 + 2) + .5];
  return {d, rooms, bld, streets, gate, square: market ? [market.x + market.w/2, market.y + market.h/2] : [W/2, H/2], explored: new Uint8Array(W*H), visible: new Uint8Array(W*H).fill(1), place: P,
    kind, market, horses, lamps: props.filter(p => p.street), snowy, fen};

  /* a camp (a caravan's or an army's) or a travelling fair: tents round a clearing where two tracks cross, the open
     grounds (a stage and a ring at a fair, the horse lines at a camp), fires, wagons and banners */
  function campLayout(){
    const c = Math.floor(W/2); midX = c - 1;
    for (let y = 1; y < H - 1; y++) for (let k = 0; k < 3; k++){ open(c - 1 + k, y, FK.sand, true); street[at(c - 1 + k, y)] = 1; }
    for (let x = 1; x < W - 1; x++) for (let k = 0; k < 3; k++){ open(x, c - 1 + k, FK.sand, true); street[at(x, c - 1 + k)] = 1; }
    const fair = kind === 'fair', cl = fair ? 5 : 3; market = {x: c - cl - 1, y: c - cl - 1, w: cl*2 + 3, h: cl*2 + 3};
    fill(market, FK.sand, true); for (let y = market.y; y < market.y + market.h; y++) for (let x = market.x; x < market.x + market.w; x++) street[at(x, y)] = 2;
    // how far each cell is from a track (tents want to face one)
    const dist = new Int16Array(W*H).fill(999), q = []; for (let i = 0; i < W*H; i++) if (street[i]){ dist[i] = 0; q.push(i); }
    for (let k = 0; k < q.length; k++){ const i = q[k], x = i % W, y = (i / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const j = at(x + dx, y + dy); if (j >= 0 && dist[j] > dist[i] + 1){ dist[j] = dist[i] + 1; q.push(j); } } }
    const taken = new Uint8Array(W*H);
    const free = (x, y, w, h) => { if (x < 2 || y < 2 || x + w > W - 2 || y + h > H - 2) return false; for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++){ const i = at(xx, yy); if (i < 0 || taken[i] || street[i] && (yy >= y && yy < y + h && xx >= x && xx < x + w)) return false; } return true; };
    const claim = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) taken[at(xx, yy)] = 1; };
    const spot = (w, h, near) => { let best = null; for (let t = 0; t < 140; t++){ const x = r.int(2, W - 2 - w), y = r.int(2, H - 2 - h); if (!free(x, y, w, h)) continue;
        let dm = 999; for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) dm = Math.min(dm, dist[at(xx, yy)]);
        const sc = (dm <= 1 ? 0 : dm) + (near ? Math.hypot(x + w/2 - c, y + h/2 - c)*.15 : r()*2); if (!best || sc < best.sc) best = {x, y, sc}; }
      if (best) claim(best.x, best.y, w, h); return best; };
    const svcs = P.services || [], openRoom = (svc, x, y, w, h, name) => { const nm = nameFor(svc); rooms[nm.id] = {id: nm.id, name: name || nm.name, x, y, w, h, service: svc}; bld.push({svc, id: nm.id, name: name || nm.name, x, y, w, h, ix: x, iy: y, iw: w, ih: h, open: true}); };
    claim(market.x, market.y, market.w, market.h);
    // the open grounds first
    if (svcs.includes('stage')){ const g0 = spot(8, 7, true); if (g0){ const S0 = {x: g0.x, y: g0.y, w: 8, h: 7}; fill(S0, FK.flag, true);
      for (let y = S0.y; y < S0.y + 3; y++) for (let x = S0.x + 1; x < S0.x + 7; x++) open(x, y, FK.plank, true);
      put('f_standard', S0.x + 1, S0.y); put('f_standard', S0.x + 6, S0.y); for (let y = S0.y + 4; y < S0.y + 7; y += 2) for (let x = S0.x; x < S0.x + 8; x += 2) put('f_bench', x, y); openRoom('stage', S0.x, S0.y, 8, 7); } }
    if (svcs.includes('arena')){ const g0 = spot(9, 9, false); if (g0){ const A = {x: g0.x, y: g0.y, w: 9, h: 9}; fill(A, FK.sand, true);
      for (let x = A.x; x < A.x + 9; x++){ put('f_fence_u', x, A.y); if (Math.abs(x - A.x - 4) > 1) put('f_fence_u', x, A.y + 8); }
      for (let y = A.y + 1; y < A.y + 8; y++){ put('f_fence_v', A.x, y); put('f_fence_v', A.x + 8, y); }
      put('f_standard', A.x + 1, A.y + 1); put('f_standard', A.x + 7, A.y + 1); put('f_dummy', A.x + 4, A.y + 3); openRoom('arena', A.x, A.y, 9, 9); } }
    if (!fair){ const g0 = spot(9, 4, false); if (g0){ for (let x = g0.x; x < g0.x + 9; x++) put('f_fence_u', x, g0.y);
      for (let k = 0; k < 4; k++) horses.push([g0.x + 1 + k*2 + .5, g0.y + 1.6]); put('f_hay', g0.x, g0.y + 2); put('f_bucket', g0.x + 8, g0.y + 2);
      if (svcs.includes('stables')) openRoom('stables', g0.x, g0.y, 9, 4); } }
    // the market: stalls round the clearing; the notice board on its edge
    const cx = c, cy = c; let k = 0;
    for (let y = market.y; y < market.y + market.h; y += 3) for (let x = market.x; x < market.x + market.w; x += 3){ if (Math.abs(x - cx) < 2 && Math.abs(y - cy) < 2) continue;
      if (street[at(x, y)] !== 2 || (x >= c - 1 && x <= c + 1) || (y >= c - 1 && y <= c + 1)) continue;
      if (fair || svcs.includes('market') || svcs.includes('tradepost')) put(r() < .75 ? ['f_stall_r', 'f_stall_g', 'f_stall_b', 'f_stall_y'][(k++ + x) % 4] : r.pick(['icrate', 'f_barrels', 'f_sacks', 'f_cart']), x, y); }
    put(fair ? 'f_cityflag' : 'campfire', cx, cy, 'force');
    if (svcs.includes('market') || fair) openRoom('market', market.x, market.y, market.w, market.h, fair ? `${P.name} fairground` : 'Market');
    if (svcs.includes('board')){ put('f_lectern', market.x, market.y + market.h - 1, 'force'); openRoom('board', market.x - 1, market.y + market.h - 2, 3, 3); rooms.board.x = market.x; rooms.board.y = market.y + market.h - 1; rooms.board.w = 1; rooms.board.h = 1; }
    // the tents: the services' big ones nearest the clearing, then the sleeping tents
    const big = svcs.filter(sv => !['market', 'stage', 'arena', 'board', 'stables', 'docks', 'fishmarket'].includes(sv));
    for (const sv of big){ const w = r.int(6, 8), h = r.int(5, 6), g0 = spot(w, h, true); if (!g0) continue; const B = building(g0.x, g0.y, w, h, sv, {doors: 1, anySide: true});
      if (B && (sv === 'inn' || sv === 'tavern')){ const o = B.doors[0]; put('f_cookfire', o[0] + o[2]*2 + (o[3] ? 2 : 0), o[1] + o[3]*2 + (o[2] ? 2 : 0)); }
      if (B){ const o = B.doors[0]; put('f_standard', o[0] + o[2] + (o[3] ? 1 : 0), o[1] + o[3] + (o[2] ? 1 : 0)); } }
    const nT = Math.max(6, Math.min(16, Math.round((P.pop || 24)/3)));
    for (let t = 0; t < nT; t++){ const w = r.int(4, 5), h = r.int(4, 5), g0 = spot(w, h, false); if (!g0) continue; building(g0.x, g0.y, w, h, 'home', {doors: 1, anySide: true}); }
    // fires between the tents, wagons on the edge, goods by the trading post, drill at a war camp
    for (let t = 0, n = 0; t < 200 && n < (fair ? 4 : 7); t++){ const x = r.int(3, W - 4), y = r.int(3, H - 4), i = at(x, y); if (taken[i] || street[i] || dist[i] > 3) continue; if (put('campfire', x, y)){ n++; taken[i] = 1; for (const [dx, dy] of [[1, 0], [0, 1]]) put(r.pick(['f_bench', 'f_woodpile', 'f_stool', 'f_bedroll']), x + dx*2, y + dy*2); } }
    for (let t = 0, n = 0; t < 200 && n < (fair ? 3 : 6); t++){ const x = r.int(2, W - 3), y = r.int(2, H - 3), i = at(x, y); if (taken[i] || street[i] || dist[i] < 2 || dist[i] > 5) continue; if (put(r() < .75 ? 'f_wagon' : 'f_cart', x, y)){ n++; taken[i] = 1; } }
    for (let t = 0, n = 0; t < 200 && n < 10; t++){ const x = r.int(market.x - 3, market.x + market.w + 2), y = r.int(market.y - 3, market.y + market.h + 2), i = at(x, y); if (i < 0 || taken[i] || street[i]) continue; if (put(r.pick(['icrate', 'f_barrels', 'f_sacks', 'f_kegs']), x, y)) n++; }
    if (svcs.includes('barracks')){ const g0 = spot(7, 5, false); if (g0){ for (let x = g0.x; x < g0.x + 7; x += 2){ put('f_dummy', x, g0.y + 1); put('f_rack', x, g0.y + 4); } put('f_butt', g0.x + 6, g0.y + 2); } }
    for (const x of [c - 3, c + 3]) put('f_cityflag', x, H - 3, 'force');
  }
}

/* furniture by what a building is for: placed against the walls first, then in rows, keeping a way from the door */
function furnish(b, r, put, deco, decals, kind, at, used, tiles, props){
  const {ix, iy, iw, ih, svc} = b, X1 = ix + iw - 1, Y1 = iy + ih - 1, cx = ix + Math.floor(iw/2), cy = iy + Math.floor(ih/2);
  const back = (type, n) => { for (let k = 0; k < (n || 1); k++){ const x = ix + r.int(0, iw - 1); if (put(type, x, iy)) return true; } return false; };
  const any = (type, n) => { let ok = 0; for (let t = 0; t < (n || 1)*6 && ok < (n || 1); t++) if (put(type, ix + r.int(0, iw - 1), iy + r.int(0, ih - 1))) ok++; return ok; };
  const corners = [[ix, iy], [X1, iy], [ix, Y1], [X1, Y1]];
  const wallDeco = (types) => { let last = null;           // along the back walls: spaced, never the same piece twice running
    for (let x = ix; x <= X1; x += r.int(3, 4)){ const t = r.pick(types.filter(q => q !== last)); if (!t) continue; last = t; deco.push({c: x, r: iy - 1, face: 'L', type: t === 'itorch' ? t : t + '_l'}); }
    for (let y = iy + 1; y <= Y1; y += r.int(3, 4)){ const t = r.pick(types.filter(q => q !== last)); if (!t) continue; last = t; deco.push({c: ix - 1, r: y, face: 'R', type: t === 'itorch' ? t : t + '_r'}); } };
  const rows = (type, gapX, gapY, from) => { for (let y = iy + (from || 1); y < Y1; y += gapY) for (let x = ix + 1; x < X1; x += gapX) put(type, x, y); };
  switch (svc){
    case 'home': {
      const rich = !b.poor && iw*ih >= 20;
      put(b.poor ? 'f_bedroll' : r.pick(['f_bunk', 'f_cot']), ...r.pick(corners));
      if (iw >= 3 && ih >= 3){ put('f_table', cx, cy); put('f_stool', cx - 1, cy); if (r() < .6) put('f_stool', cx + 1, cy); }
      if (iw >= 4 && back(r.pick(['f_stove', 'f_hearth'])) && r() < .7){ const q = props[props.length - 1]; if (q && (q.type === 'f_stove' || q.type === 'f_hearth')) delete q.light; }      // a fire lit in about one home in three
      any(r.pick(['f_barrels', 'f_sacks', 'icrate', 'f_woodpile', 'f_bucket', 'ichest']), rich ? 2 : 1);
      if (rich){ any(r.pick(['f_planter', 'f_bookcase_l', 'f_candelabra']), 1); decals.push({c: cx, r: cy, type: 'd_rug'}); }
      if (b.poor) for (let k = 0; k < 2; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: r.pick(['d_straw', 'd_stain', 'd_mud'])});
      wallDeco(b.poor ? ['web', 'niche'] : ['ishelf', 'iherbs', 'niche']); break; }
    case 'inn': case 'tavern': case 'longhouse': {
      back(svc === 'longhouse' ? 'f_hearth' : 'f_hearth'); back('f_kegs'); put('f_barrels', X1, iy); put('f_candelabra', ix, iy);
      if (svc === 'longhouse') for (let x = ix + 2; x < X1 - 1; x += 4) put('f_hearth', x, cy);
      rows('f_table', 3, 3, 2); for (let y = iy + 2; y < Y1; y += 3) for (let x = ix + 1; x < X1; x += 3){ put('f_stool', x - 1, y); put('f_stool', x + 1, y); put('f_bench', x, y + 1); }
      if (svc === 'inn') for (const [x, y] of corners.slice(2)) put('f_bunk', x, y);
      wallDeco(['itorch', 'ibanner', 'ishelf']); decals.push({c: cx, r: cy, type: 'd_straw'}); break; }
    case 'smithy': case 'forge': {
      put('iforge', ix, iy) || back('iforge'); put('ianvil', cx, cy); if (svc === 'forge'){ put('iforge', X1, iy); put('ianvil', cx + 2, cy); put('brazier', ix, Y1); }
      put('f_rack', X1, Y1) || any('f_rack'); any('f_barrels'); any('f_woodpile'); put('brazier', X1, iy + 1);
      for (let k = 0; k < 3; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_ash'});
      wallDeco(['iswords', 'itorch', 'ishelf']); break; }
    case 'temple': case 'shrine': {
      put('f_altar', cx, iy) || back('f_altar'); put('f_candelabra', cx - 2, iy); put('f_candelabra', cx + 2, iy);
      if (svc === 'temple'){ for (let y = iy + 3; y < Y1; y += 2) for (const x of [cx - 3, cx - 2, cx + 2, cx + 3]) put('f_bench', x, y); put('statue', ix, Y1); put('statue', X1, Y1);
        for (let y = iy + 1; y <= Y1; y++) decals.push({c: cx, r: y, type: 'd_runner'}); }
      else put('f_fern', X1, Y1);
      wallDeco(['icross', 'ibanner', 'itapestry']); break; }
    case 'arms': case 'barracks': {
      if (svc === 'arms'){ rows('f_dummy', 3, 3, 2); put('f_butt', X1, cy); put('f_rack', ix, Y1); }
      else { for (let x = ix; x <= X1; x += 2) put('f_bunk', x, iy); put('f_table', cx, cy + 1); put('f_stool', cx - 1, cy + 1); put('f_rack', X1, Y1); }
      any('istand'); wallDeco(['iswords', 'ibanner', 'itorch']); break; }
    case 'library': {
      for (let x = ix; x <= X1; x += 2) put('f_bookcase_l', x, iy); rows('f_desk', 3, 3, 2); put('f_lectern', X1, Y1); put('f_globe', ix, Y1); put('f_candelabra', cx, Y1);
      wallDeco(['ishelf', 'itapestry']); break; }
    case 'manor': case 'castle': {
      put(svc === 'castle' ? 'f_throne' : 'f_hearth', cx, iy); put('f_standard', cx - 2, iy); put('f_standard', cx + 2, iy);
      for (let y = iy + 3; y < Y1 - 1; y += 2) { put('f_table', cx - 1, y); put('f_table', cx + 1, y); put('f_bench', cx - 2, y); put('f_bench', cx + 2, y); }
      for (const [x, y] of corners) put(svc === 'castle' ? 'statue' : 'f_planter', x, y);
      if (svc === 'castle') for (let y = iy + 2; y < Y1; y += 3){ put('ipillar', ix + 1, y); put('ipillar', X1 - 1, y); }
      put('f_candelabra', ix, cy); put('f_candelabra', X1, cy);
      for (let y = iy + 1; y <= Y1; y++) decals.push({c: cx, r: y, type: 'd_runner'});
      wallDeco(['itapestry', 'ibanner', 'itorch']); break; }
    case 'guild': {
      put('f_maptable', cx, cy); put('f_standard', cx - 2, iy); put('f_standard', cx + 2, iy); put('ichest', X1, iy); put('f_table', ix + 1, Y1 - 1); put('f_stool', ix + 2, Y1 - 1); any('f_rack');
      wallDeco(['ibanner', 'iswords', 'itorch']); break; }
    case 'stables': {
      for (let x = ix; x <= X1; x += 2) put('f_fence_v', x, iy + 1); any('f_hay', 2); any('f_bucket'); any('f_sacks'); put('f_cart', X1, Y1);
      for (let k = 0; k < 4; k++) decals.push({c: ix + r.int(0, iw - 1), r: iy + r.int(0, ih - 1), type: 'd_straw'});
      wallDeco(['itorch', 'iherbs']); break; }
    case 'apothecary': case 'jeweller': {
      if (svc === 'apothecary'){ back('f_apothecary'); put('f_desk', cx, cy); any('f_planter'); put('f_candelabra', X1, Y1); wallDeco(['iherbs', 'ishelf']); }
      else { put('f_desk', cx, cy); put('istand', ix, iy); put('ichest', X1, iy); put('f_gold', X1, Y1); put('f_candelabra', ix, Y1); wallDeco(['ishelf', 'itapestry']); }
      break; }
    case 'bathhouse': {
      back('f_stove'); rows('f_tub', 3, 3, 2); put('f_sauna_bench', ix, Y1); put('f_massage', X1, Y1); put('f_towels', X1, iy); put('f_fern', ix, iy);
      for (let y = iy; y <= Y1; y++) for (let x = ix; x <= X1; x++) if ((x + y) % 2 === 0) decals.push({c: x, r: y, type: 'd_spatile'});
      break; }
    case 'tradepost': {       // a trading post: a long counter, crates and bales from far away, rugs and odd wares on show
      for (let x = ix + 1; x < X1; x++) put('f_desk', x, iy + 1); put('f_gold', X1, iy); put('ichest', ix, iy);
      for (let y = iy + 3; y < Y1; y += 2) for (let x = ix; x <= X1; x += 2) put(r.pick(['icrate', 'f_sacks', 'f_barrels', 'f_kegs', 'istand', 'f_globe', 'f_planter']), x, y);
      decals.push({c: cx, r: cy + 1, type: 'd_rug'}); put('f_candelabra', X1, Y1);
      wallDeco(['ishelf', 'itapestry', 'ibanner']); break; }
    case 'poorhouse': {
      for (let y = iy; y <= Y1; y += 2) for (let x = ix; x <= X1; x += 2) if (!(x === cx && y === cy)) put(r() < .6 ? 'f_bedroll' : 'f_cot', x, y); back('f_stove'); any('f_bucket');
      wallDeco(['niche', 'web']); break; }
    default: { any('f_table'); any('f_barrels'); wallDeco(['itorch']); }
  }
}

/* ------------------------------------------------------------------ the people */
const LOOK = {guard: ['tf_guard', 'tf_guard_b'], priest: ['tf_priest', 'tf_nun'], smith: ['tf_smith'], forgemaster: ['tf_smith'], miner: ['tf_miner'], docker: ['tf_docker', 'tf_sailor'],
  fishwife: ['tf_fishwife'], noble: ['tf_noble_m', 'tf_noble_f'], steward: ['tf_noble_m'], trader: ['tf_merchant', 'tf_woman_b'], jeweller: ['tf_merchant'], crier: ['tf_merchant'],
  'guild clerk': ['tf_merchant', 'tf_scholar'], scholar: ['tf_scholar'], almoner: ['tf_nun'], player: ['tf_bard'], skald: ['tf_bard'], child: ['tf_child_a', 'tf_child_b'],
  beggar: ['tf_beggar'], farmer: ['tf_farmer'], hermit: ['tf_elder'], innkeeper: ['tf_man_c', 'tf_wench'], barkeep: ['tf_wench', 'tf_man_a'], 'bath keeper': ['tf_wench'],
  'arms master': ['tf_guard'], 'pit fighter': ['tf_man_d'], ostler: ['tf_man_b'], apothecary: ['tf_woman_d', 'tf_elder'], washer: ['tf_woman_c', 'tf_woman_a'], porter: ['tf_man_d', 'tf_docker'], carter: ['tf_man_a', 'tf_man_b']};
const COMMON = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_elder', 'tf_child_a', 'tf_child_b'];
const SAY = {
  guard: ['Move along.', 'Keep the peace, now.', 'Gate shuts at dusk.', 'No trouble here.'], priest: ['The Dawn keeps you.', 'Light a candle, friend.', 'Peace on your road.'],
  smith: ['Hot iron waits for no one.', 'Mind the sparks!', 'Good steel, this.'], trader: ['Fresh today!', 'Two for a copper!', 'Best prices in town!', 'Come and look!'],
  child: ['Catch me!', 'Are you real adventurers?', 'I want to be a knight!', 'Mum says no.'], beggar: ['Spare a coin?', 'Bless you, kind sir.', 'Cold night coming.'],
  noble: ['How quaint.', 'Mind the hem.', 'The ball is next week.'], docker: ['Heave!', 'Tide\'s turning.', 'Ship from the islands.'], miner: ['Deep seam today.', 'Mind the carts!', 'Dust in my lungs.'],
  fishwife: ['Fresh herring!', 'Eels, live eels!', 'Caught this morning!'], player: ['A song for a copper?', 'Have you heard the one about the knight?'],
  innkeeper: ['Rooms upstairs!', 'Hot stew, cold ale.'], barkeep: ['What\'ll it be?', 'Another round?'], farmer: ['Rain\'s good for the barley.', 'Market day!'],
  rain: ['Get under cover!', 'Soaked to the bone.', 'This won\'t let up.', 'Inside, quick!'], night: ['Lock your doors.', 'Who\'s there?', 'Late again.'],
  common: ['Morning!', 'Did you hear about the barrow?', 'Prices these days!', 'The guild\'s in town, I see.', 'Lovely weather.', 'My back!', 'Have you seen my cat?']};
const pick = a => a[Math.floor(Math.random()*a.length)];
/* the drawn window round the camera, in tile diagonals: a phone's screen at the widest zoom, with room for tall sprites */
const WU = 21, WV = 80;
const hsh = (...a) => hashSeed(...a);
/* the streets' extra life, by kind of place: a market crowd by day, cats, dogs and hens, porters and carts, lamplighters */
const LIFE = {capital: {crowd: 34, cats: 7, dogs: 5, hens: 0, porters: 8, carts: 4, lighters: 3}, port: {crowd: 24, cats: 7, dogs: 3, hens: 0, porters: 10, carts: 3, lighters: 2},
  mining: {crowd: 16, cats: 3, dogs: 4, hens: 2, porters: 6, carts: 4, lighters: 2}, hold: {crowd: 10, cats: 2, dogs: 5, hens: 3, porters: 3, carts: 1, lighters: 1},
  stilt: {crowd: 10, cats: 4, dogs: 1, hens: 3, porters: 3, carts: 0, lighters: 1}, town: {crowd: 14, cats: 4, dogs: 3, hens: 3, porters: 4, carts: 2, lighters: 1},
  village: {crowd: 4, cats: 2, dogs: 2, hens: 6, porters: 1, carts: 1, lighters: 0}, camp: {crowd: 6, cats: 0, dogs: 3, hens: 2, porters: 4, carts: 2, lighters: 0},
  fair: {crowd: 30, cats: 1, dogs: 3, hens: 0, porters: 3, carts: 2, lighters: 0}};
const PORT_LOOKS = ['tf_porter', 'tf_man_d', 'tf_docker'];

/* buildings drawn closed (iq-m5-018); off shows every building cut away as before (a debug switch) */
export const CITY = {closed: true};
export class CityMap {
  constructor(placeId){
    this.place = placeId || 'town'; this.L = buildCity(this.place); this.P = this.L.place;
    this.walkers = new Map(); this.bubbles = []; this.cam = null; this.chat = 2; this.clock = 0; this.win = null; this.warm = false;
    const L = this.L, d = L.d, homes = L.bld.filter(b => b.svc === 'home'), bySvc = {};
    for (const b of L.bld) (bySvc[b.svc] = bySvc[b.svc] || []).push(b);
    this.bySvc = bySvc; this.homes = homes;
    // which closed building each cell belongs to (so people inside are hidden, and a hero inside opens it)
    this.closed = L.bld.filter(b => b.spec); this.owner = new Int16Array(d.W*d.H).fill(-1); d.hide = new Uint8Array(d.W*d.H);
    this.closed.forEach((b, i) => { b.openK = 0; b.hidden = false; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) this.owner[y*d.W + x] = i; });
    let pop = []; try { pop = population(this.place); } catch (e) { pop = []; }
    for (const p of pop){
      const h = hsh(p.id), work = p.work && bySvc[p.work] ? bySvc[p.work][h % bySvc[p.work].length] : null, home = homes.length ? homes[h % homes.length] : null;
      const looks = LOOK[p.role] || COMMON, look = looks[(h >>> 3) % looks.length];
      const [x, y] = this.near(work || home) || L.square;
      this.walkers.set(p.id, this.walker(p.id, p.name, [look], x, y, {person: p, role: p.role, work, home, cls: p.cls, wait: (h % 100)/20}));
    }
    // the extra life
    const E = LIFE[L.kind] || LIFE.town, R = (k) => (hsh(this.place, k) % 1000)/1000;
    const mk = L.market, mcells = []; if (mk) for (let y = mk.y; y < mk.y + mk.h; y++) for (let x = mk.x; x < mk.x + mk.w; x++){ const i = y*d.W + x; if (d.tiles[i] === T.FLOOR && !d.block[i]) mcells.push([x + .5, y + .5]); }
    this.mcells = mcells;
    for (let k = 0; k < (mcells.length ? E.crowd : 0); k++){ const [x, y] = mcells[Math.floor(R('c' + k)*mcells.length)]; this.walkers.set('cw' + k, this.walker('cw' + k, '', [COMMON[k % COMMON.length]], x, y, {crowd: true, role: k % 5 === 0 ? 'trader' : 'common', wait: R('w' + k)*6})); }
    const streets = L.streets, sAt = k => streets.length ? streets[Math.floor(R(k)*streets.length)] : L.square;
    const animal = (id, sprite, kind, speed, at) => { const [x, y] = at; const w = this.walker(id, '', [sprite], x, y, {animal: kind, speed, wait: R(id)*8}); w.small = kind !== 'horse'; this.walkers.set(id, w); };
    for (let k = 0; k < E.cats; k++) animal('cat' + k, 'a_cat', 'cat', 1.1, sAt('cat' + k));
    for (let k = 0; k < E.dogs; k++) animal('dog' + k, 'a_dog', 'dog', 1.8, sAt('dog' + k));
    for (let k = 0; k < E.hens; k++) animal('hen' + k, k % 2 ? 'a_hen' : 'a_chicken', 'hen', .55, sAt('hen' + Math.floor(k/3)));
    (L.horses || []).forEach((at, k) => animal('horse' + k, ['a_horse', 'a_horse_b', 'a_horse_c'][k % 3], 'horse', .4, at));
    if (bySvc.stables) for (let k = 0; k < Math.min(3, bySvc.stables.length*2); k++){ const at = this.near(bySvc.stables[k % bySvc.stables.length]); if (at) animal('shorse' + k, ['a_horse', 'a_horse_b', 'a_horse_c'][k % 3], 'horse', .4, at); }
    for (let k = 0; k < E.porters; k++){ const [x, y] = sAt('po' + k); this.walkers.set('po' + k, this.walker('po' + k, '', [PORT_LOOKS[k % 3]], x, y, {porter: true, role: 'porter', wait: R('pw' + k)*6})); }
    for (let k = 0; k < (L.kind === 'stilt' ? 0 : E.carts); k++){ const [x, y] = sAt('ca' + k); const w = this.walker('ca' + k, '', ['tf_cart'], x, y, {cart: true, speed: 1.05, wait: R('cw' + k)*10}); this.walkers.set('ca' + k, w); }
    this.lamps = L.lamps || [];
    for (let k = 0; k < (this.lamps.length ? E.lighters : 0); k++){ const [x, y] = sAt('ll' + k); this.walkers.set('ll' + k, this.walker('ll' + k, '', ['tf_lamplighter'], x, y, {lighter: k, role: 'common', wait: 2})); }
    this.goods = [...(bySvc.market || []), ...(bySvc.docks || []), ...(bySvc.tradepost || []), ...(bySvc.inn || []), ...(bySvc.tavern || []), ...(bySvc.smithy || []), ...(bySvc.fishmarket || []), ...(bySvc.mine || [])];
  }
  walker(id, name, layers, x, y, o){ return Object.assign({id, name, layers, cls: 'knight', gear: {}, x, y, px: x, py: y, alive: true, downed: false, hp: 1, maxHp: 1, facing: 1, anim: {walk: 0, work: null, atk: 0, hit: 0}, path: null, wait: 0, speed: 1.4}, o || {}); }
  /* a free spot in a building (or on a street when it has none) */
  near(b){ if (b && b.cells && b.cells.length) return b.cells[Math.floor(Math.random()*b.cells.length)].slice(); const S = this.L.streets; return S.length ? S[Math.floor(Math.random()*S.length)].slice() : null; }
  /* just outside a building's door (shopkeepers at their doorsteps, people in and out) */
  doorstep(b){ if (b && b.out && b.out.length){ const [x, y] = b.out[Math.floor(Math.random()*b.out.length)]; return [x + (Math.random() - .5)*.6, y + (Math.random() - .5)*.6]; } return this.near(b); }
  /* a street near (x, y): people's errands stay in their part of town */
  street(x, y, R){ const S = this.L.streets; if (!S.length) return null; R = R || 16; let best = null;
    for (let k = 0; k < 10; k++){ const s = S[Math.floor(Math.random()*S.length)]; if (Math.abs(s[0] - x) + Math.abs(s[1] - y) < R) return s.slice(); if (!best || Math.abs(s[0] - x) + Math.abs(s[1] - y) < Math.abs(best[0] - x) + Math.abs(best[1] - y)) best = s; }
    return best.slice(); }
  spot(room){ const b = this.bySvc[room] && this.bySvc[room][0]; return this.near(b) || this.L.square; }
  /* rival guild heroes in town: a few every day (the guests at a gathering, in Greywater) */
  visitors(g, E){
    const RV = g.realm && g.realm.rivals; if (!RV) return [];
    const day = Math.floor((g.clock || 0) / DAY), h = (a, b) => ((a * 2654435761 + b * 40503 + this.place.length*977) >>> 0) % 1000;
    const qs = E ? RV.list.filter(q => q.alive && E.guests.includes(q.id)) : RV.list.filter(q => q.alive && !q.trip && h(day, q.id) < (this.P.kind === 'capital' ? 260 : this.P.kind === 'village' ? 60 : 140)).slice(0, this.P.kind === 'capital' ? 6 : 3);
    const out = []; for (const q of qs) for (const hh of (q.heroes || []).slice(0, E ? 3 : 2)) if (hh.name) out.push({q, h: hh});
    return out.slice(0, E ? 14 : 8);
  }
  sync(g, away){
    const E = this.place === 'town' ? gathering(g) : null; this.event = E; this.g = g;
    const vis = this.visitors(g, E), want = new Set(vis.map(v => 'r_' + v.h.name));
    for (const {q, h} of vis) if (!this.walkers.has('r_' + h.name)){ const [x, y] = this.L.gate; this.walkers.set('r_' + h.name, this.walker('r_' + h.name, h.name, null, x, y, {rival: q.name, cls: h.cls, banner: q.banner.cols, wait: Math.random()*2})); delete this.walkers.get('r_' + h.name).layers; }
    for (const k of [...this.walkers.keys()]) if (k.startsWith('r_') && !want.has(k)) this.walkers.delete(k);
    // the guild's own: in Greywater, heroes resting at home; anywhere, the Company when it is staying here (its wounded too, resting)
    const T0 = g.realm && g.realm.trip, staying = T0 && T0.phase === 'home' && (T0.place || 'hall') === this.place;
    const here0 = staying ? new Set(T0.party || []) : new Set(), hurt0 = staying ? new Set(T0.carry || []) : new Set();
    const here = Object.entries(g.heroes || {}).filter(([n, h]) => here0.has(n) || hurt0.has(n) || (this.place === 'town' && !away.has(n) && !injured(g, h) && (E ? h.duty !== 'guard' : h.duty === 'rest' || h.duty === 'party')));
    for (const [n, h] of here) if (!this.walkers.has('h_' + n)){ const [x, y] = this.L.gate; const w = this.walker('h_' + n, n, null, x, y, {hero: true, cls: h.cls, gear: h.gear, wait: Math.random()*2}); delete w.layers; this.walkers.set('h_' + n, w); }
    for (const k of [...this.walkers.keys()]) if (k.startsWith('h_') && !here.some(([n]) => 'h_' + n === k)) this.walkers.delete(k);
    for (const [n, h] of here){ const w = this.walkers.get('h_' + n); if (w){ w.gear = h.gear; w.cls = h.cls; w.name = n; w.company = here0.has(n) || hurt0.has(n); w.nameTag = w.company; w.hurt = hurt0.has(n) || injured(g, h); } }
    let now = null; try { now = lifeNow(g); } catch (e) { now = null; }
    this.life = now && now.place === this.place ? now.acts || {} : null;
  }
  /* the window of the city near the camera: only there do people walk the streets cell by cell (elsewhere they are
     simply where they are going), and only there is anything drawn */
  inWin(x, y, pad){ const w = this.win; if (!w) return true; const u = x - y, v = x + y; return Math.abs(u - w.u) <= WU + (pad || 0) && Math.abs(v - w.v) <= WV + (pad || 0); }
  /* where a walker goes next, by the hour, the weather and who they are */
  goal(w, o){
    const {night, evening, dusk, shelter, taverns} = o, bs = this.bySvc, rnd = Math.random();
    if (w.hero){ const a = this.life && this.life[w.name]; const B = a && a.service && bs[a.service] ? bs[a.service][hsh(w.name, a.service) % bs[a.service].length] : null; w.say = a && a.say;
      if (w.hurt){ const rest = r0(bs.inn) || r0(bs.temple) || r0(bs.longhouse) || r0(taverns); return rest ? this.near(rest) : this.near(r0(bs.market)); }      // the wounded rest at the inn
      return B ? (rnd < .8 ? this.near(B) : this.doorstep(B)) : shelter ? this.near(taverns[0]) : this.near(rnd < .5 ? r0(bs.market) || r0(taverns) : null); }
    if (w.rival) return shelter || night ? this.near(r0(taverns)) : rnd < .4 ? this.near(r0(taverns)) : this.street(w.x, w.y, 30);
    if (w.animal){ if (w.animal === 'horse') return [w.x + (Math.random() - .5)*1.2, w.y + (Math.random() - .5)*.6];
      if (w.animal === 'hen') return this.street(w.x, w.y, 4) || [w.x, w.y];
      if (w.animal === 'dog' && rnd < .5){ const ppl = [...this.walkers.values()].filter(q => q.person && Math.abs(q.x - w.x) + Math.abs(q.y - w.y) < 10); const q = ppl.length && pick(ppl); if (q) return [q.x + .6, q.y + .4]; }
      return this.street(w.x, w.y, w.animal === 'cat' ? 7 : 12); }
    if (w.cart){ if (shelter || night) return this.L.gate.slice(); const B = r0(this.goods); return B ? this.doorstep(B) : this.street(w.x, w.y, 40); }
    if (w.porter){ if (shelter || night) return this.near(r0(taverns) || null); const B = r0(this.goods); return B ? this.doorstep(B) : this.street(w.x, w.y, 30); }
    if (w.crowd){ if (shelter || night || evening && rnd < .3) return null; return this.mcells.length ? pick(this.mcells).slice() : null; }
    if (w.lighter != null){ const lamp = this.nextLamp(w); if (lamp) return [lamp.x + .6, lamp.y + .6]; return night || shelter ? this.near(r0(taverns)) : this.street(w.x, w.y, 20); }
    const role = w.role;
    if (shelter) return this.near(w.work || w.home || r0(taverns));
    if (night) return role === 'guard' ? this.street(w.x, w.y, 30) : evening && rnd < .3 ? this.near(r0(taverns)) : this.near(w.home);
    if (evening) return rnd < .4 ? this.near(r0(taverns)) : rnd < .65 ? this.street(w.x, w.y, 14) : rnd < .8 && this.mcells.length ? pick(this.mcells).slice() : this.near(w.home);
    if (w.work && w.work.spec){ if (rnd < .4) return this.near(w.work); if (rnd < .7) return this.doorstep(w.work); }
    else if (w.work && rnd < .7) return this.near(w.work);
    return rnd < .45 && this.mcells.length ? pick(this.mcells).slice() : rnd < .6 && this.homes.length ? this.doorstep(r0(this.homes)) : this.street(w.x, w.y, 16);
  }
  /* the lamplighter's round: the nearest lamp not lit tonight */
  nextLamp(w){ if (!this.dusk) return null; let best = null, bd = 1e9; for (const p of this.lamps){ if (p.lit === this.day) continue; const dd = Math.abs(p.x - w.x) + Math.abs(p.y - w.y) + (p.claim && p.claim !== w.id ? 40 : 0); if (dd < bd){ bd = dd; best = p; } } if (best) best.claim = w.id; return best; }
  tick(g, dt){
    this.clock += dt; const hour = ((g.clock || 0) % DAY) / (DAY/24), night = hour < 6 || hour >= 21, evening = hour >= 18 && hour < 23, dusk = hour >= 17.5 && hour < 21;
    const wx = weatherAt(g), shelter = wx.shelter, wet = wx.k === 'rain' || wx.k === 'storm', pace = shelter ? .75 : wet ? 1.15 : 1;
    const taverns = [...(this.bySvc.tavern || []), ...(this.bySvc.inn || []), ...(this.bySvc.longhouse || [])];
    // the lamps: lit by the lamplighters at dusk (all of them by nine), out at dawn
    const day = Math.floor((g.clock || 0) / DAY) + (hour < 7 ? -1 : 0); this.day = day; this.dusk = dusk || (night && hour < 21.5);
    for (const p of this.lamps){ if (hour >= 21 || hour < 6.5) { if (p.lit !== day) p.lit = day; } p.off = !(p.lit === day && (hour >= 17.5 || hour < 6.5)); }
    const o = {night, evening, dusk, shelter, taverns};
    let paths = 0;
    for (const w of this.walkers.values()){ w.px = w.x; w.py = w.y;
      if (w.path && w.path.length){ const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, dist = Math.hypot(dx, dy), sp = (w.speed || 1.4)*pace*dt;
        if (dist <= sp){ w.x = tx; w.y = ty; w.path.shift(); } else { w.x += dx/dist*sp; w.y += dy/dist*sp; }
        w.facing = (dx - dy) >= 0 ? 1 : -1; w.anim.walk += dt; if (!w.path.length) this.arrive(w); continue; }
      if ((w.wait -= dt) > 0) continue;
      const tgt = this.goal(w, o); w.away = !tgt && w.crowd;
      if (!tgt){ w.wait = 4; continue; }
      // near the camera, walk the streets; far off, they are simply there by the time anyone looks
      if (paths < 7 && (this.inWin(w.x, w.y, 10) || this.inWin(tgt[0], tgt[1], 10)) && Math.abs(tgt[0] - w.x) + Math.abs(tgt[1] - w.y) > .8){ paths++; const p = findPath(this.L.d, w.x, w.y, tgt[0], tgt[1]); if (p) w.path = p; else { w.x = w.px = tgt[0]; w.y = w.py = tgt[1]; this.arrive(w); } }
      else if (w.animal === 'horse'){ w.x = w.px = tgt[0]; w.y = w.py = tgt[1]; }
      else { w.x = w.px = tgt[0]; w.y = w.py = tgt[1]; this.arrive(w); }
      w.wait = w.animal === 'cat' ? 6 + Math.random()*24 : w.animal === 'hen' ? 1 + Math.random()*3 : w.animal === 'horse' ? 8 + Math.random()*20 : w.lighter != null && this.dusk ? 1.2 : w.cart ? 4 + Math.random()*6 : w.crowd ? 2 + Math.random()*7
        : shelter ? 12 + Math.random()*10 : night ? 20 + Math.random()*20 : 5 + Math.random()*12; }
    for (const b of this.bubbles) b.t += dt; this.bubbles = this.bubbles.filter(b => b.t < 4.2);
    // a hero inside a shop, the inn or a hall, or walking right past it, opens it up to show the inside; homes stay shut
    const heroes = [...this.walkers.values()].filter(w => w.hero), d = this.L.d, near = new Set();
    for (const w of heroes){ const cx = Math.floor(w.x), cy = Math.floor(w.y); for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++){ if (x < 0 || y < 0 || x >= d.W || y >= d.H) continue; const i = this.owner[y*d.W + x]; if (i >= 0) near.add(i); } }
    this.closed.forEach((b, i) => { const want = b.svc !== 'home' && near.has(i) ? 1 : 0; b.openK += Math.max(-dt*2.2, Math.min(dt*2.2, want - b.openK)); });
    if ((this.chat -= dt) <= 0){ this.chat = 1.2 + Math.random()*2.4;
      const all = [...this.walkers.values()].filter(q => !q.animal && !q.cart && !q.away && !this.inside(q) && this.inWin(q.x, q.y, -6) && !this.bubbles.some(b => b.id === q.id));
      const w = all.length && pick(all);
      if (w){ const E = this.event; let text;
        if (w.hero && w.say && Math.random() < .7) text = w.say;
        else if (w.lighter != null && this.dusk) text = pick(['Lamps, lamps!', 'Light against the dark.', 'One more street.']);
        else { const lines = wet && Math.random() < .6 ? SAY.rain : E && E.kind && SAY[E.kind] ? SAY[E.kind] : night ? SAY.night : SAY[w.role] || SAY.common; text = pick(lines); }
        this.bubbles.push({id: w.id, text: String(text).replace('{h}', E && E.host ? HOUSES[E.host].name : this.P.name), t: 0}); } }
  }
  /* a lamplighter reaching a lamp lights it */
  arrive(w){ if (w.lighter == null || !this.dusk) return; for (const p of this.lamps) if (p.lit !== this.day && Math.abs(p.x - w.x) < 1.6 && Math.abs(p.y - w.y) < 1.6){ p.lit = this.day; p.claim = null; } }
  /* is w inside a building that is shut (and so not seen)? */
  inside(w){ const d = this.L.d, x = Math.floor(w.x), y = Math.floor(w.y); if (x < 0 || y < 0 || x >= d.W || y >= d.H) return false; const i = this.owner[y*d.W + x]; return i >= 0 && this.closed[i].hidden; }
  view(g){
    const L = this.L, d = L.d; if (!this.cam) this.cam = L.square.slice();
    // only the part of the city near the camera is drawn (and lit): a window, moved when the camera moves a cell
    const cu = Math.round(this.cam[0] - this.cam[1]), cv = Math.round(this.cam[0] + this.cam[1]);
    if (!this.win || this.win.u !== cu || this.win.v !== cv){ this.win = {u: cu, v: cv}; const E = L.explored; E.fill(0);
      for (let y = 0; y < d.H; y++) for (let x = 0; x < d.W; x++){ const u = x - y, v = x + y; if (Math.abs(u - cu) <= WU && Math.abs(v - cv) <= WV) E[y*d.W + x] = 1; } }
    // the buildings near the camera, painted (nearest first) within a few milliseconds a frame, all at once when the city opens
    const t0 = performance.now(), budget = this.warm ? 9 : 2500, near = [], ahead = [];
    for (const b of this.closed){ const x = b.x + b.w/2, y = b.y + b.h/2; if (this.inWin(x, y, 6)) near.push(b); else if (this.inWin(x, y, 22)) ahead.push(b); }
    const dc = b => Math.abs(b.x + b.w/2 - this.cam[0]) + Math.abs(b.y + b.h/2 - this.cam[1]); near.sort((a, b) => dc(a) - dc(b));
    const buildings = [];
    if (!CITY.closed) near.length = ahead.length = 0;
    for (const b of near){ if (!isPainted(b.key) && performance.now() - t0 > budget) continue;
      const B = painted(b.key, b.spec); b.painted = true; buildings.push({x: b.x, y: b.y, B, a: 1 - b.openK, birds: b.svc === 'home' || b.spec.kind === 'tent' ? (hsh(b.key) % 7 === 0 ? 2 : hsh(b.key) % 5 === 0 ? 1 : 0) : hsh(b.key) % 3 === 0 ? 2 : 0}); }
    if (this.warm) for (const b of ahead){ if (performance.now() - t0 > 4) break; if (!isPainted(b.key)) painted(b.key, b.spec); }
    this.warm = true;
    // a building shown shut hides its inside (its walls, furniture and lights are not drawn); it opens as it fades
    for (const b of this.closed){ const shut = !!b.painted && isPainted(b.key) && b.openK <= 0 && near.includes(b);
      if (shut !== b.hidden){ b.hidden = shut; for (let y = b.y; y < b.y + b.h; y++) d.hide.fill(shut ? 1 : 0, y*d.W + b.x, y*d.W + b.x + b.w); }
      if (!near.includes(b)) b.painted = false; }
    const heroes = []; for (const w of this.walkers.values()) if (!w.away && this.inWin(w.x, w.y) && !this.inside(w)) heroes.push(w);
    const tags = []; const placed = [];
    for (const rm of d.rooms){ const b = this.closed.find(q => q.id === rm.id), x = rm.x + rm.w/2, y = b ? rm.y + rm.h/2 : rm.y; if (!this.inWin(x, y, -4)) continue;
      const lift = b && b.painted ? Math.round(b.spec.hz*.9 + 14) : 0, sx = (x - y)*16, sy = (x + y)*8 - lift;
      if (placed.some(([px, py]) => Math.abs(px - sx) < 96 && Math.abs(py - sy) < 22)) continue;        // labels that would sit on each other: the first wins
      placed.push([sx, sy]); tags.push({id: rm.id, name: rm.name, tier: -1, x, y, lift, service: rm.service}); }
    return {d, explored: L.explored, visible: L.visible, heroes, foes: [], zones: [], shots: [], drops: [], busy: null, bubbles: this.bubbles, gateOpen: true, home: true, cam: this.cam, tags, town: true, place: this.place, buildings};
  }
  pan(sx, sy){ if (!this.cam) return; const dX = (sx/16 + sy/8)/2, dY = (sy/8 - sx/16)/2, d = this.L.d;
    this.cam[0] = Math.max(2, Math.min(d.W - 2, this.cam[0] - dX)); this.cam[1] = Math.max(2, Math.min(d.H - 2, this.cam[1] - dY)); }
}
const r0 = a => a && a.length ? a[Math.floor(Math.random()*a.length)] : null;
