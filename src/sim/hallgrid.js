/* The guild hall's grid: the same top-down tiles as the dungeons, with the rooms the guild has built furnished by tier and
   rubble where nothing stands yet. Pure and deterministic (no Math.random), so a raid on the hall can run on it and replay
   exactly; the hall view draws it and walks the heroes about on it. */
import { T } from './dungeon.js';
import { ROOMS, maxTier } from './hall.js';

/* slots on a 3 x 5 grid of 6 x 5 rooms; the great hall takes the middle of the two centre rows, the Map Room sits below it
   and the gate court at the bottom */
export const RW = 6, RH = 5, COLS = [1, 9, 17], ROWS = [1, 8, 15, 22, 29], W = 24, H = 35;
export const SLOT = {archive: [0, 0], chapel: [1, 0], trophy: [2, 0], barracks: [0, 1], forge: [2, 1], infirmary: [0, 2], yard: [2, 2], tavern: [0, 3], maproom: [1, 3], vault: [2, 3], gate: [1, 4]};

/* furniture per room: [type, dx, dy, tier it appears at]. Row 2 and columns 2-3 stay clear: they are the doorways and aisles */
const FURNISH = {
  barracks: [['f_bunk', 0, 0, 1], ['f_bunk', 5, 0, 1], ['f_stool', 1, 1, 1], ['f_bunk', 0, 4, 2], ['f_bunk', 5, 4, 2], ['f_bunk', 1, 4, 3], ['f_bunk', 4, 4, 3], ['f_sacks', 4, 0, 3]],
  tavern: [['f_table', 1, 1, 1], ['f_stool', 0, 1, 1], ['f_barrels', 5, 0, 1], ['f_table', 4, 4, 2], ['f_stool', 5, 4, 2], ['f_sacks', 0, 4, 2], ['brazier', 5, 3, 3], ['f_barrels', 4, 0, 3], ['f_stool', 1, 3, 3]],
  infirmary: [['f_bunk', 0, 0, 1], ['f_bunk', 0, 4, 1], ['f_candelabra', 5, 0, 1], ['f_bunk', 5, 4, 2], ['f_urn', 4, 0, 2], ['f_bunk', 1, 0, 3], ['f_candelabra', 4, 4, 3]],
  yard: [['f_rack', 0, 0, 1], ['istand', 5, 0, 1], ['istand', 0, 4, 2], ['f_rack', 5, 4, 2], ['istand', 4, 4, 3], ['brazier', 1, 0, 3]],
  archive: [['f_bookcase_l', 0, 0, 1], ['f_bookcase_l', 1, 0, 1], ['f_desk', 4, 3, 1], ['f_bookcase_l', 4, 0, 2], ['f_bookcase_l', 5, 0, 2], ['f_lectern', 1, 4, 2], ['f_candelabra', 5, 4, 3], ['f_bookcase_r', 0, 3, 3]],
  forge: [['ianvil', 1, 1, 1], ['brazier', 0, 0, 1], ['icrate', 5, 0, 1], ['f_barrels', 5, 4, 2], ['ianvil', 4, 1, 2], ['icrate', 0, 4, 3], ['f_rack', 1, 4, 3]],
  chapel: [['f_altar', 2, 0, 1], ['f_candelabra', 0, 0, 1], ['f_stool', 1, 3, 1], ['f_stool', 4, 3, 1], ['f_candelabra', 5, 0, 2], ['f_stool', 1, 4, 2], ['f_stool', 4, 4, 2], ['f_urn', 0, 4, 3], ['f_urn', 5, 4, 3]],
  vault: [['f_gold', 4, 0, 1], ['icrate', 5, 0, 1], ['icrate', 0, 0, 2], ['f_gold', 5, 4, 2], ['f_gold', 1, 0, 3], ['statue', 0, 4, 3], ['icrate', 4, 4, 3],
    ['ipillar', 2, 0, 4], ['ipillar', 2, 4, 4], ['ipillar', 3, 1, 4], ['ipillar', 3, 3, 4], ['f_gold', 3, 2, 5], ['brazier', 5, 2, 5]],
  trophy: [['f_skulls', 0, 0, 1], ['statue', 5, 0, 1], ['f_skulls', 5, 4, 2], ['f_candelabra', 0, 4, 2], ['statue', 0, 3, 3], ['brazier', 4, 4, 3]],
  maproom: [['f_desk', 0, 0, 1], ['f_lectern', 5, 0, 1], ['f_candelabra', 0, 4, 1], ['f_bookcase_l', 1, 0, 2], ['f_bookcase_l', 4, 0, 2], ['f_desk', 5, 4, 2], ['statue', 0, 3, 3], ['f_candelabra', 4, 4, 3]]
};
/* dressing on the back walls once a room stands: [type, along, tier] (along: cells on the top wall, then the left) */
const WALLS = {
  barracks: [['itorch', 'top', 2, 1], ['ibanner', 'left', 1, 2]], tavern: [['itorch', 'top', 1, 1], ['itorch', 'left', 3, 2], ['ibanner', 'top', 4, 3]],
  infirmary: [['itorch', 'top', 2, 1], ['niche', 'left', 1, 2]], yard: [['iswords', 'top', 1, 1], ['iswords', 'top', 4, 2], ['itorch', 'left', 3, 1]],
  archive: [['itorch', 'top', 3, 1], ['niche', 'left', 1, 2]], forge: [['itorch', 'top', 2, 1], ['chains', 'left', 3, 2]],
  chapel: [['ibanner', 'top', 1, 1], ['ibanner', 'top', 4, 2], ['itorch', 'left', 3, 1]], vault: [['chains', 'top', 2, 1], ['itorch', 'left', 1, 1], ['chains', 'top', 4, 4], ['chains', 'left', 3, 5]],
  trophy: [['ibanner', 'top', 1, 1], ['iswords', 'top', 3, 1], ['ibanner', 'top', 4, 2], ['itorch', 'left', 3, 1]],
  maproom: [['ibanner', 'top', 1, 1], ['itorch', 'top', 4, 1], ['ibanner', 'top', 5, 3]]
};

/* where things are in a raid: the way in at the foot of the gate court, the treasure room's iron door (the corridor cell
   just outside it) and the spike traps in its approach */
export const RAID = {entry: [COLS[1] + 2, H - 1], door: [COLS[2] - 1, ROWS[3] + 2], traps: [[COLS[2] - 2, ROWS[3] + 2], [COLS[1] + RW - 1, ROWS[3] + 2]]};
/* the layout for the guild as it stands; rebuilt only when a room or the project changes. A raid's layout (opts.raid) also
   has the treasure room's iron door and, from the Vault level, the spike traps in its approach. */
export function buildHall(g, opts){
  const tiles = new Uint8Array(W*H), rooms = {}, props = [], deco = [], decals = [], lit = new Uint8Array(W*H);
  const open = (x, y, light) => { tiles[y*W + x] = T.FLOOR; if (light) lit[y*W + x] = 1; };
  const rect = (x0, y0, w, h, light) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) open(x, y, light); };
  const place = (type, x, y, extra) => { const solid = !['f_stool', 'f_gold', 'f_urn'].includes(type); props.push(Object.assign({type, x: x + .5, y: y + .5}, solid ? {solid: true} : {}, type === 'f_candelabra' ? {light: 'candle'} : type === 'brazier' ? {light: 1} : {}, extra || {})); };
  // the great hall and the gate court are always there
  const gx = COLS[1], gy = ROWS[1], gh = ROWS[2] + RH - gy;
  rect(gx, gy, RW, gh, true); rooms.great = {id: 'great', name: 'Great hall', x: gx, y: gy, w: RW, h: gh, tier: 1};
  rect(COLS[1], ROWS[4], RW, RH, true); rooms.gate = {id: 'gate', name: 'Gate', x: COLS[1], y: ROWS[4], w: RW, h: RH, tier: 1};
  for (let y = ROWS[4] + RH; y < H; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  for (const [t, dx, dy] of [['f_table', 1, 3], ['f_table', 4, 3], ['f_table', 1, 8], ['f_table', 4, 8], ['f_stool', 0, 3], ['f_stool', 5, 3], ['f_stool', 0, 8], ['f_stool', 5, 8], ['brazier', 0, 0], ['brazier', 5, 0], ['ipillar', 0, 5], ['ipillar', 5, 5], ['ipillar', 0, 6], ['ipillar', 5, 6]]) place(t, gx + dx, gy + dy);
  decals.push({c: gx + 2, r: gy + 5, type: 'd_rug'}, {c: gx + 3, r: gy + 6, type: 'd_rug'});
  for (const [dx, t] of [[0, 'itorch'], [1, 'ibanner_l'], [4, 'ibanner_l'], [5, 'itorch']]) deco.push({c: gx + dx, r: gy - 1, face: 'L', type: t});
  place('statue', COLS[1], ROWS[4] + 4); place('statue', COLS[1] + 5, ROWS[4] + 4); deco.push({c: COLS[1] - 1, r: ROWS[4] + 1, face: 'R', type: 'itorch'});
  // the nine rooms
  for (const [id, [cx, cy]] of Object.entries(SLOT)){ if (id === 'gate') continue;
    const x0 = COLS[cx], y0 = ROWS[cy], tier = (g.rooms || {})[id] || 0, busy = g.project && g.project.room === id;
    rect(x0, y0, RW, RH, tier > 0);
    rooms[id] = {id, name: ROOMS[id].name, x: x0, y: y0, w: RW, h: RH, tier, busy, max: maxTier(id)};
    if (tier > 0) for (const [t, dx, dy, need] of FURNISH[id]) if (tier >= need) place(t, x0 + dx, y0 + dy);
    if (tier > 0) for (const [t, side, k, need] of WALLS[id]) if (tier >= need) deco.push(side === 'top' ? {c: x0 + k, r: y0 - 1, face: 'L', type: t === 'itorch' ? t : t + '_l'} : {c: x0 - 1, r: y0 + k, face: 'R', type: t === 'itorch' ? t : t + '_r'});
    if (!tier){ for (const [dx, dy] of [[0, 0], [5, 1], [1, 4], [4, 3]]) place('f_rubble', x0 + dx, y0 + dy); deco.push({c: x0 + 1, r: y0 - 1, face: 'L', type: 'web_l'});
      for (const [dx, dy] of [[2, 1], [3, 3], [1, 2]]) decals.push({c: x0 + dx, r: y0 + dy, type: 'd_crack'}); }
    if (busy){ place('icrate', x0 + 3, y0); place('f_sacks', x0 + 2, y0 + 4); for (let x = x0; x < x0 + RW; x++) for (let y = y0; y < y0 + RH; y++) lit[y*W + x] = 1; }
  }
  // corridors: every side room to its neighbour in the middle column, top and bottom of the spine, archive to the chapel
  const hcor = (xa, xb, y, light) => { for (let x = xa; x <= xb; x++) open(x, y, light); };
  for (let cy = 0; cy < 4; cy++){ const y = ROWS[cy] + 2; hcor(COLS[0] + RW, COLS[1] - 1, y, true); hcor(COLS[1] + RW, COLS[2] - 1, y, true); }
  for (let y = ROWS[0] + RH; y < ROWS[1]; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  for (let y = ROWS[2] + RH; y < ROWS[3]; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  for (let y = ROWS[3] + RH; y < ROWS[4]; y++){ open(COLS[1] + 2, y, true); open(COLS[1] + 3, y, true); }
  const block = new Uint8Array(W*H);
  for (const p of props) if (p.solid) block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
  props.forEach((p, i) => p.id = i);
  const explored = new Uint8Array(W*H).fill(1), list = Object.values(rooms), roomOf = new Int16Array(W*H).fill(-1);
  list.forEach((r, i) => { r.idx = i; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) roomOf[y*W + x] = i; });
  const traps = [], gates = [], vt = (g.rooms || {}).vault || 0;
  if (opts && opts.raid){
    if (vt >= 1){ const [x, y] = RAID.door; tiles[y*W + x] = T.GATE; gates.push([x, y]); }
    if (vt >= 2) for (const [x, y] of RAID.traps) traps.push({x: x + .5, y: y + .5, seen: true, sprung: 0});
  }
  return {d: {W, H, tiles, block, props, deco, decals, traps, gates, rooms: list, roomOf, lastFloor: false}, rooms, explored, visible: lit};
}
