/* The guild hall's grid, humble at first and grand in the end (M5). Two things set how it looks: the guild's rank sets
   its size, and its condition (how much of it the guild has restored, from every room tier built) sets its state, from
   the run-down ruin a new guild moves into (weathered walls, rubble, bedrolls round a campfire, an overgrown yard with
   chickens) to a proud hall: a great hall (a nave between pillared aisles, a dais with the
   guildmaster's seat, long feasting tables down a red runner), a transept with the archive, the chapel and the trophy
   hall above it, three rooms down each side, a courtyard with the training ground and a garden, and a gatehouse. The
   whole hall grows with the guild's rank (F to S): wider rooms, a longer nave, broader aisles, a bigger courtyard.
   The treasure room holds the stairs down to the vault level, a separate map below whose size and defences follow the
   treasure room's level: an approach with guard alcoves, spike traps, the iron door, a labyrinth and the deep vault.
   Pure and deterministic (no Math.random): raids run on it and replay exactly; the hall view draws it. */
import { T } from './dungeon.js';
import { ROOMS, maxTier } from './hall.js';
import { RANKS, rankIndex } from './realm.js';
import { placer, keepLedger } from '../world/place.js';

/* floor and wall looks (world.js): 0 crypt cobbles, 1 flagstones, 2 oak planks, 3 courtyard cobbles, 4 grass, 5 sand */
export const FK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};
const PLANKED = new Set(['barracks', 'tavern', 'infirmary', 'archive']);
/* what each rank adds to the hall: said in the feed when the guild ranks up */
export const HALL_GROWTH = ['', 'The hall is extended: wider rooms and a longer great hall.', 'Masons raise new courses: the rooms grow and the courtyard spreads.',
  'The aisles are widened into broad galleries, and the courtyard gains a garden.', 'A grander transept and a larger courtyard: the hall begins to look its rank.',
  'The great hall is lengthened again; the courtyard becomes a parade ground.', 'The hall of a rank S guild: the longest nave in Vellmarch and a courtyard fit for a king.'];

/* the hall's dimensions at a rank (0 = F ... 6 = S) */
export function hallDims(r){
  const RW = [6, 7, 7, 8, 9, 10, 11][r], RH = [5, 5, 6, 6, 7, 7, 8][r], GAL = [1, 2, 2, 3, 3, 3, 3][r], GW = 8 + 2*r, TT = 2 + (r >= 4 ? 1 : 0), CH = [7, 8, 9, 10, 11, 12, 14][r];
  const LX = 1, LAx = LX + RW + 1, NAVx = LAx + GAL + 1, RAx = NAVx + GW + 1, RX = RAx + GAL + 1, HW = RX + RW + 1;
  const TY = 1, TrY = TY + RH + 1, SY = TrY + TT + 1, HB = SY + 3*RH + 2, CY = HB + 1, GY = CY + CH, HH = GY + 5;
  return {r, RW, RH, GAL, GW, TT, CH, LX, LAx, NAVx, RAx, RX, HW, TY, TrY, SY, HB, CY, GY, HH};
}
const rankOf = g => Math.max(0, rankIndex(((g || {}).realm || {}).rank || (g && g.rank) || 'F'));
/* how far the hall has been restored: 0 (the ruin a new guild moves into) to 5 (proud). Every room tier built counts,
   and each rank counts for one (a step every four) */
export const CONDITION = ['A ruin', 'Patched up', 'Kept', 'Comfortable', 'Fine', 'Proud'];
export const CONDITION_HINT = ['Every room built restores the hall.', 'The worst of the rubble is cleared. Keep building.', 'Swept and lit, with tables in the great hall.',
  'Banners up and the high seat restored.', 'A fine hall: statues, flowers and lamps.', 'The pride of the guild.'];
export function hallCondition(g){ const R = (g && g.rooms) || {}; let t = 0; for (const v of Object.values(R)) t += v || 0; return Math.max(0, Math.min(5, Math.floor((t + rankOf(g)) / 4))); }
/* the guild's seat in four stages (the user's pick, 29 Oct: B, the Guild Quarter): 0 the old seat in ruins (the founders
   camp in the great hall's one standing corner), 1 the hall restored (ranks E to D), 2 the grounds (ranks C to B: a
   house for each room), 3 the seat of the guild (ranks A to S: the square, the orchard, the pond, the paddock, the
   range). The great hall's own state (hallCondition) holds a stage back until the hall is mended enough for it */
export const STAGES = ['The old seat in ruins', 'The hall restored', 'The grounds', 'The seat of the guild'];
export function hallStage(g){ const c = hallCondition(g), r = rankOf(g); if (c === 0) return 0;
  return Math.min(r <= 2 ? 1 : r <= 4 ? 2 : 3, 1 + Math.floor(c/2)); }
/* where each room stands: left column, right column, and the three across the top */
function roomBoxes(D){
  const {RW, RH, LX, RX, TY, SY, NAVx, GW, GAL} = D, total = 3*RH;
  // each side's length is shared out by what the rooms are for: a long barracks and tavern, a snug infirmary; a big
  // treasure room, a small map room. Narrower rooms keep their doorway wall on the aisle.
  const column = (shares, x0, widths, door) => { const h = shares.map(f => Math.max(4, Math.round(f*RH))); h[1] += total - h.reduce((a, b) => a + b, 0);
    let y = SY; return h.map((hh, k) => { const w = widths[k], b = {x: door === 'E' ? x0 + RW - w : x0, y, w, h: hh, door}; y += hh + 1; return b; }); };
  const [barracks, infirmary, tavern] = column([1, .88, 1.12], LX, [RW, RW, RW], 'E');
  const [forge, maproom, vault] = column([1, .8, 1.2], RX, [RW, RW - 1, RW], 'W');
  const top = (x, w, h) => ({x, y: TY + RH - h, w, h, door: 'S'}), cw = Math.min(GW + 2*GAL, RW + 4);
  return {barracks, infirmary, tavern, forge, maproom, vault,
    archive: top(LX + 1, RW - 1, Math.max(4, RH - 1)), chapel: {x: NAVx + Math.floor((GW - cw)/2), y: TY, w: cw, h: RH, door: 'S'}, trophy: top(RX, RW, RH)};
}

/* the layout for the guild as it stands. opts.raid: the raid's version (the vault level's iron door is shut) */
export function buildHall(g, opts){
  const r = rankOf(g), D = hallDims(r), vt = ((g && g.rooms) || {}).vault || 0, UX = D.HW + 10, UY = 2;
  const U = vaultDims(vt), W = UX + U.W + 2, H = Math.max(D.HH, UY + U.H + 2);
  const tiles = new Uint8Array(W*H), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H), lit = new Uint8Array(W*H), block = new Uint8Array(W*H);
  const rooms = {}, props = [], deco = [], decals = [], R = (g && g.rooms) || {};
  const open = (x, y, kind, light) => { if (x < 0 || y < 0 || x >= W || y >= H) return; tiles[y*W + x] = T.FLOOR; fk[y*W + x] = kind; if (light) lit[y*W + x] = 1; };
  const rect = (x0, y0, w, h, kind, light) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) open(x, y, kind, light); };
  // everything stands through the World Builder engine's placer (src/world/place.js) by its catalogue: what blocks, what
  // gives light. The hall's own fixtures (pillars, the high seat, the gate's braziers, the vault level's fittings) are
  // part of the building and stand where they stand; its furniture keeps clear of the ways in (keep)
  const keep = new Set(), K = (x, y) => keep.add(y*W + x);
  const PL = placer({W, H, tiles, used: new Uint8Array(W*H), keep, props, deco, decals, view: 'hall'});
  const place = (type, x, y, extra) => PL.put(type, x, y, 0, {why: 'structure', extra});
  const put = (type, x, y, extra) => PL.put(type, x, y, 0, {extra});
  // ---------------- the great hall: nave, aisles and the transept, all one open space
  const inX = D.LAx, inW = D.RX - 1 - D.LAx, inY = D.TrY, inH = D.HB - D.TrY;
  rect(inX, inY, inW, inH, FK.flag, true); rect(D.LX, D.TrY, D.HW - 2, D.TT, FK.flag, true);          // the transept runs the full width
  const box = roomBoxes(D);
  // the way in to every room stays clear: the cells in front of each doorway
  for (const b of Object.values(box)){ const dy = b.y + Math.floor(b.h/2) - 1, dx = b.x + Math.floor(b.w/2) - 1;
    if (b.door === 'E') for (const yy of [dy, dy + 1]){ K(b.x + b.w + 1, yy); K(b.x + b.w + 2, yy); }
    if (b.door === 'W') for (const yy of [dy, dy + 1]){ K(b.x - 2, yy); K(b.x - 3, yy); }
    if (b.door === 'S') for (const xx of [dx, dx + 1]){ K(xx, b.y + b.h + 1); K(xx, b.y + b.h + 2); } }
  rooms.great = {id: 'great', name: 'Great hall', x: D.NAVx, y: D.SY, w: D.GW, h: D.HB - D.SY, tier: 1};
  rooms.transept = {id: 'transept', x: D.LX, y: D.TrY, w: D.HW - 2, h: D.TT, tier: 1};
  rooms.aisleL = {id: 'aisleL', x: D.LAx, y: D.SY, w: D.GAL, h: D.HB - D.SY, tier: 1}; rooms.aisleR = {id: 'aisleR', x: D.RAx, y: D.SY, w: D.GAL, h: D.HB - D.SY, tier: 1};
  const c = hallCondition(g), mid = D.NAVx + Math.floor(D.GW/2) - 1;
  // pillars between the nave and the aisles, every other cell (in a ruin, every other one has fallen)
  for (let y = D.SY + 1, k = 0; y < D.HB - 1; y += 2, k++) for (const x of [D.LAx + D.GAL, D.RAx - 1]) place(c === 0 && (k + (x > mid ? 1 : 0)) % 2 ? 'f_rubble' : 'ipillar', x, y);
  for (let y = D.SY; y < D.HB; y++){ if (c >= 2) decals.push({c: mid, r: y, type: 'd_runner'}, {c: mid + 1, r: y, type: 'd_runner'}); K(mid, y); K(mid + 1, y); }
  // the head of the hall: nothing in a ruin, a plain table once patched up, the high seat with standards when restored
  if (c >= 3) place('f_throne', mid, D.SY); else if (c >= 1) place('f_table', mid, D.SY);
  if (c >= 3){ put('f_standard', mid - 2, D.SY); put('f_standard', mid + 3, D.SY); }
  if (c >= 2){ put('brazier', mid - 1, D.SY); put('brazier', mid + 2, D.SY); }
  // the tables: a broken one and bedrolls round a campfire in a ruin, a row more with each step of restoration
  const rows = []; for (let y = D.SY + 3; y < D.HB - 3; y += 3) rows.push(y);
  const nrows = c === 0 ? 0 : c === 1 ? 1 : c === 2 ? Math.ceil(rows.length/2) : rows.length;
  rows.slice(0, nrows).forEach(y => { for (const x of [mid - 3, mid + 4]){ put('f_table', x, y); put('f_table', x, y + 1); put('f_bench', x - 1, y); put('f_bench', x - 1, y + 1); put('f_bench', x + 1, y); put('f_bench', x + 1, y + 1); }
    if (D.GW >= 16 && c >= 4) for (const x of [mid - 6, mid + 7]){ put('f_table', x, y); put('f_bench', x + (x < mid ? -1 : 1), y); } });
  const hy = D.SY + Math.floor((D.HB - D.SY)/2);
  if (c <= 1){ place('campfire', mid - 3, hy, {light: 1}); for (const [dx, dy] of [[-2, -1], [-4, 1], [-2, 2]]) put('f_bedroll', mid - 3 + dx, hy + dy); put('f_woodpile', mid - 5, hy - 2); put('f_bucket', mid - 1, hy + 2); }
  if (c === 0){ put('f_brokentable', mid + 4, D.SY + 4); put('f_crate_broken', mid + 3, hy + 3);
    for (const [fx, fy] of [[.2, .15], [.85, .3], [.7, .7], [.15, .85], [.5, .55]]) put('f_rubble', D.NAVx + Math.floor(D.GW*fx), D.SY + Math.floor((D.HB - D.SY)*fy)); }
  if (c === 1) put('f_crate_broken', mid + 4, D.HB - 4);
  // decay underfoot, less with every step of restoration
  for (let k = 0; k < (5 - c)*5; k++){ const x = D.LAx + ((k*7 + 3) % (D.RX - 1 - D.LAx)), y = D.TrY + ((k*5 + 1) % (D.HB - D.TrY)); decals.push({c: x, r: y, type: ['d_crack', 'd_moss', 'd_weeds', 'd_rubble', 'd_straw'][k % 5]}); }
  // hearths in the aisles once the hall is patched up, statues and planters as it is restored and grows
  if (D.GAL >= 2){ if (c >= 1) for (const dy of [0, 1, -1, 2, -2]) if (put('f_hearth', D.LAx, hy + dy)) break;
    if (c >= 2) for (const dy of [0, 1, -1, 2, -2]) if (put('f_hearth', D.RAx + D.GAL - 1, hy + dy)) break; }
  if (c >= 3 && r >= 1) for (const y of [D.SY + 2, D.HB - 3]){ put('statue', D.LAx, y); put('statue', D.RAx + D.GAL - 1, y); }
  if (c >= 4 && D.GAL >= 2) for (const y of [D.SY + 5, D.HB - 6]){ put('f_planter', D.LAx, y); put('f_planter', D.RAx + D.GAL - 1, y); }
  // the transept: standards at each end when restored; on the walls, cobwebs in a ruin, torches, banners and tapestries later
  if (c >= 3){ put('f_standard', D.LX, D.TrY); put('f_standard', D.LX + D.HW - 3, D.TrY); }
  if (c >= 2) put('f_kegs', D.LX + 1, D.TrY + D.TT - 1);
  for (let x = D.LX + 2, k = 0; x < D.HW - 3; x += 3, k++) deco.push({c: x, r: D.TrY - 1, face: 'L', type: c === 0 ? (k % 2 ? 'web_l' : 'itorch') : c === 1 ? (k % 3 ? 'itorch' : 'web_l') : k % 2 ? (c >= 3 ? 'itapestry_l' : 'ibanner_l') : 'itorch'});
  for (let y = D.SY + 1, k = 0; y < D.HB - 1; y += 3, k++) deco.push({c: D.LAx - 1, r: y, face: 'R', type: c === 0 ? (k % 2 ? 'web_r' : 'itorch') : k % 2 ? 'itorch' : c >= 3 ? 'itapestry_r' : 'ibanner_r'});
  // the hall's great doors to the courtyard
  for (let x = mid - 1; x <= mid + 2; x++){ open(x, D.HB, FK.flag, true); K(x, D.HB - 1); }
  // ---------------- the rooms
  for (const [id, b] of Object.entries(box)){
    const tier = R[id] || 0, busy = !!(g && g.project && g.project.room === id), kind = PLANKED.has(id) ? FK.plank : FK.flag;
    rect(b.x, b.y, b.w, b.h, kind, tier > 0 || busy);
    rooms[id] = {id, name: ROOMS[id].name, x: b.x, y: b.y, w: b.w, h: b.h, tier, busy, max: maxTier(id)};
    // the doorway, two cells wide, and the cells inside it kept clear
    const dy = b.y + Math.floor(b.h/2) - 1, dx = b.x + Math.floor(b.w/2) - 1;
    if (b.door === 'E') for (const y of [dy, dy + 1]){ open(b.x + b.w, y, kind, true); K(b.x + b.w - 1, y); K(b.x + b.w - 2, y); }
    if (b.door === 'W') for (const y of [dy, dy + 1]){ open(b.x - 1, y, kind, true); K(b.x, y); K(b.x + 1, y); }
    if (b.door === 'S') for (const x of [dx, dx + 1]){ open(x, b.y + b.h, kind, true); K(x, b.y + b.h - 1); K(x, b.y + b.h - 2); }
    rooms[id].door = b.door;
    // the treasure room's stairs down to the vault level, kept clear before anything is put in the room
    if (id === 'vault'){ const su = [b.x + b.w - 2, b.y + 1]; tiles[su[1]*W + su[0]] = T.STAIRS; K(su[0], su[1]); K(su[0] - 1, su[1]); K(su[0], su[1] + 1); }
    if (tier > 0) furnish(id, b, tier, put, deco, decals, K);
    else { for (const [fx, fy] of [[.15, .2], [.8, .3], [.3, .8], [.7, .75]]) put('f_rubble', b.x + Math.floor(b.w*fx), b.y + Math.floor(b.h*fy));
      deco.push({c: b.x + 1, r: b.y - 1, face: 'L', type: 'web_l'}); for (const [fx, fy] of [[.4, .3], [.6, .6], [.25, .5]]) decals.push({c: b.x + Math.floor(b.w*fx), r: b.y + Math.floor(b.h*fy), type: 'd_crack'}); }
    if (busy){ put('f_scaffold', b.x + 1, b.y); put('f_woodpile', b.x + b.w - 2, b.y + b.h - 1); put('f_bucket', b.x + 1, b.y + b.h - 1); put('icrate', b.x + b.w - 1, b.y); }
  }
  // the treasure room's stairs down to the vault level
  const vb = box.vault, stairsUp = [vb.x + vb.w - 2, vb.y + 1];
  // ---------------- the courtyard: the training ground on the left, the garden on the right, a path up the middle. In a
  // ruin it is overgrown, the path a dirt track, a broken cart in the weeds and chickens about; it is tidied, cobbled,
  // planted and lit as the hall is restored
  const cx0 = D.LX, cw = D.HW - 2, cy0 = D.CY, ch = D.CH, yard = R.yard || 0, path = c >= 2 ? FK.cobble : FK.sand;
  rect(cx0, cy0, cw, ch, FK.grass, true);
  for (let y = cy0; y < cy0 + ch; y++) for (let x = mid - 1; x <= mid + 2; x++){ fk[y*W + x] = c >= 2 || (x === mid || x === mid + 1) ? path : FK.grass; K(x, y); }
  if (c >= 2) for (let x = cx0; x < cx0 + cw; x++){ fk[cy0*W + x] = FK.cobble; K(x, cy0); }                 // a cobbled walk along the hall's front
  else for (let x = cx0; x < cx0 + cw; x++) K(x, cy0);
  rooms.court = {id: 'court', x: cx0, y: cy0, w: cw, h: ch, tier: 1};
  const ringX = cx0 + 1, ringW = mid - 2 - ringX, ringY = cy0 + 2, ringH = ch - 3;
  rooms.yard = {id: 'yard', name: ROOMS.yard.name, x: ringX, y: ringY, w: ringW, h: ringH, tier: yard, max: maxTier('yard'), busy: !!(g && g.project && g.project.room === 'yard')};
  if (yard > 0){
    for (let y = ringY; y < ringY + ringH; y++) for (let x = ringX; x < ringX + ringW; x++) fk[y*W + x] = FK.sand;
    // the dummies down the near side, the archery butts at the far end, racks and hay round the edge
    const nd = [0, 2, 4, 6][yard];
    for (let k = 0; k < nd; k++) put('f_dummy', ringX + 1 + (k % 3)*2, ringY + 1 + Math.floor(k / 3)*Math.max(2, Math.min(3, ringH - 2)));
    const nb = [0, 1, 2, 3][yard]; for (let k = 0; k < nb; k++) put('f_butt', ringX + ringW - 1, ringY + Math.min(ringH - 1, k*2));
    put('f_rack', ringX, ringY + ringH - 1); put('f_hay', ringX + ringW - 1, ringY + ringH - 1); if (yard >= 2) put('istand', ringX + 2, ringY + ringH - 1);
    if (yard >= 3){ put('f_rack', ringX + 4, ringY + ringH - 1); put('brazier', ringX, ringY); decals.push({c: ringX + Math.floor(ringW/2), r: ringY + Math.floor(ringH/2), type: 'd_circle'}); }
    if (c <= 2) for (let x = ringX; x < ringX + ringW; x += 2) put('f_fence_u', x, ringY - 1);              // a rough rail fence round the ring
  } else { for (const [fx, fy] of [[.2, .3], [.6, .6], [.4, .8]]) put('f_rubble', ringX + Math.floor(ringW*fx), ringY + Math.floor(ringH*fy)); put('f_hay', ringX + 1, ringY + ringH - 1); }
  const gx0 = mid + 3, gw = cx0 + cw - gx0, gmid = gx0 + Math.floor(gw/2), gcy = cy0 + Math.floor(ch/2);
  rooms.garden = {id: 'garden', x: gx0, y: cy0 + 1, w: gw, h: ch - 1, tier: 1};
  put('f_tree', gx0 + gw - 2, cy0 + 2); put('f_tree2', gx0 + 1, cy0 + ch - 2);
  if (c <= 1){ put('f_cart', gmid, gcy); put('f_stump', gx0 + 1, cy0 + 2); put('f_woodpile', gx0 + gw - 2, cy0 + ch - 2);
    for (let k = 0; k < 7 - 2*c; k++) put(k % 2 ? 'f_weeds' : 'f_weeds2', cx0 + ((k*5 + 2) % cw), cy0 + 1 + ((k*3) % (ch - 1))); }
  else {
    if (r >= 2 && c >= 3) put('f_fountain', gmid, gcy); else put('f_planter', gmid, gcy);
    if (r >= 1) put('f_well', gx0 + gw - 2, cy0 + ch - 2); else put('f_woodpile', gx0 + gw - 2, cy0 + ch - 2);
    if (c >= 3){ put('f_tree', gx0 + 1, cy0 + 2); put('f_bench', gmid - 2, gcy); put('f_bench', gmid + 2, gcy); put('f_flowers', gmid, gcy - 2); put('f_flowers', gmid, gcy + 2); }
    if (c >= 4) for (let x = gx0 + 2; x < gx0 + gw - 2; x += 3) put(x % 2 ? 'f_flowers' : 'f_planter', x, cy0 + 1);
    if (r >= 5 && c >= 4){ put('f_tree2', gmid, cy0 + ch - 2); put('statue', gmid - 2, cy0 + 2); put('statue', gmid + 2, cy0 + 2); }
  }
  if (c >= 3) for (let y = cy0 + 2; y < cy0 + ch - 1; y += 4){ put('f_lamp', mid - 2, y, {light: 'lamp'}); put('f_lamp', mid + 3, y, {light: 'lamp'}); }
  // ---------------- the gatehouse and the road out: broken in a ruin, braziers once patched up, statues when restored
  for (let y = D.GY; y < D.HH; y++) for (let x = mid - 1; x <= mid + 2; x++){ open(x, y, c >= 2 ? FK.cobble : FK.sand, true); K(x, y); }
  if (c === 0){ place('f_rubble', mid - 2, D.GY - 1); place('f_fence_v', mid + 3, D.GY - 1); }
  if (c >= 1){ place('brazier', mid - 3, D.GY - 1); place('brazier', mid + 4, D.GY - 1); }
  if (c >= 2){ place('statue', mid - 2, D.GY - 1); place('statue', mid + 3, D.GY - 1); }
  if (r >= 4 && c >= 3){ place('f_standard', mid - 4, D.GY - 1); place('f_standard', mid + 5, D.GY - 1); }
  rooms.gate = {id: 'gate', name: 'Gate', x: mid - 1, y: D.GY, w: 4, h: D.HH - D.GY, tier: 1};
  // ---------------- the vault level below, reached by the treasure room's stairs
  const V = carveVault(vt, UX, UY, open, rect, place, decals, deco, tiles, W);
  for (const [k, v] of Object.entries(V.rooms)) rooms[k] = v;
  // walls: everything in the hall's half is dressed stone; the vault level keeps the crypt's rough walls
  for (let y = 0; y < H; y++) for (let x = 0; x < UX - 4; x++) wk[y*W + x] = c <= 1 ? 2 : 1;          // weathered and mossy until patched up
  for (const p of props) if (p.solid) block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
  props.forEach((p, i) => p.id = i);
  const list = Object.values(rooms), roomOf = new Int16Array(W*H).fill(-1);
  list.forEach((rm, i) => { rm.idx = i; for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (x >= 0 && y >= 0 && x < W && y < H && roomOf[y*W + x] < 0) roomOf[y*W + x] = i; });
  const traps = [], gates = [];
  if (opts && opts.raid){
    if (V.door){ const [x, y] = V.door; tiles[y*W + x] = T.GATE; gates.push([x, y]); }
    for (const [x, y] of V.traps) traps.push({x: x + .5, y: y + .5, seen: true, sprung: 0});
  }
  const raid = {entry: [mid, D.HH - 1], stairsUp, landing: V.landing, door: V.door, traps: V.traps, loot: V.loot, collapse: V.collapse, posts: V.posts, maze: V.maze, zoneX: UX - 4,
    hallDoor: [mid + .5, D.HB + .5], vaultRoom: box.vault};
  const hd = {W, H, tiles, block, props, deco, decals, traps, gates, rooms: list, roomOf, fk, wk, lastFloor: false, raid};
  keepLedger('hall', `${r}/${c}/${vt}${opts && opts.raid ? '/raid' : ''}`, PL, hd);
  return {d: hd, rooms, explored: new Uint8Array(W*H).fill(1), visible: lit, rank: r, cond: c, dims: D, zoneX: UX - 4,
    keep};      // the cells kept clear (doorways, the walks): the hall view dresses round them (view/hallmap.js)
}

/* ---------------- the furniture of each room, laid out to its size and tier; the doorway and the way in stay clear */
function furnish(id, b, t, put, deco, decals, K){
  const {x, y, w, h} = b, X = x + w - 1, Y = y + h - 1, cx = x + Math.floor(w/2), cy = y + Math.floor(h/2);
  const top = (type, k) => deco.push({c: x + k, r: y - 1, face: 'L', type: type === 'itorch' ? type : type + '_l'});
  const left = (type, k) => deco.push({c: x - 1, r: y + k, face: 'R', type: type === 'itorch' ? type : type + '_r'});
  const near = b.door === 'E' ? X : b.door === 'W' ? x : null;          // the wall with the door
  const back = b.door === 'E' ? x : b.door === 'W' ? X : null;
  if (id === 'barracks'){
    for (let k = 0; k < w; k += 2) if (x + k !== near) put('f_bunk', x + k, y);
    if (t >= 2) for (let k = 0; k < w; k += 2) if (x + k !== near) put('f_bunk', x + k, Y);
    if (t >= 3){ put('icrate', back, cy - 1); put('icrate', back, cy + 1); put('f_stool', x + 2, cy); }
    put('f_stool', x + 1, y + 1); top('itorch', 2); top('ibanner', Math.min(w - 2, 5)); left('ibanner', 1);
  } else if (id === 'tavern'){
    put('f_hearth', back, cy); put('f_barrels', x, y); put('f_barrels', x + 1, y); if (t >= 2) put('f_barrels', x, Y);
    for (let k = 0; k < t + 1; k++){ const tx = x + 2 + (k % 2)*3, ty = y + 1 + Math.floor(k / 2)*2; put('f_table', tx, ty); put('f_stool', tx - 1, ty); put('f_stool', tx + 1, ty); }
    put('f_sacks', X, Y); top('itorch', 1); top('ibanner', 4); left('itorch', 3); for (let k = 0; k < 4; k++) decals.push({c: x + 2 + k, r: Y, type: 'd_straw'});
  } else if (id === 'infirmary'){
    // the ward: white-sheeted cots, the apothecary's shelf, a wash stand and bandages, a red cross on the wall. From tier 2,
    // behind a row of linen screens at the back, the spa: hot stones on an iron stove, a cedar bench, a massage table, a
    // tub and towels on tiled floor; ferns, a bucket and candles at tier 3
    const spa = t >= 2, px = x + 2, x0 = spa ? px + 1 : x;
    for (let k = x0; k < X; k += 2) put('f_cot', k, y);
    if (t >= 2) for (let k = x0; k < X; k += 2) put('f_cot', k, Y);
    put('f_apothecary', X, y); put('f_basin', X, Y); put('f_bandages', spa ? x0 : x0 + 1, spa ? cy + 1 : cy);
    if (!spa) put('f_candelabra', back, cy); else put('f_candelabra', x0, cy - 1);
    if (spa){
      for (let r = y; r <= Y; r++) if (r !== cy) put('f_screen', px, r);
      put('f_stove', x, y, {light: 'hearth'}); put('f_sauna_bench', x + 1, y); put('f_massage', x, cy); put('f_tub', x, Y); put('f_towels', x + 1, Y);
      if (t >= 3){ put('f_fern', x, y + 1); put('f_spa_bucket', x + 1, y + 1); put('f_spa_candles', x + 1, Y - 1); if (cy + 1 < Y) put('f_fern', x, cy + 1); }
      for (let r = y; r <= Y; r++) for (const c of [x, x + 1]) decals.push({c, r, type: 'd_spatile'});
      decals.push({c: x + 1, r: cy, type: 'd_spawet'});
      left('iherbs', 1); if (h > 5) left('iherbs', h - 2); top('iherbs', 0);
    } else left('niche', 1);
    top('itorch', spa ? 3 : 2); if (x0 - x + 3 < w - 1) top('icross', x0 - x + 3);
  } else if (id === 'archive'){
    for (let k = 0; k < w; k++) if (k % 3 !== 2) put('f_bookcase_l', x + k, y);
    put('f_desk', x + 1, cy); put('f_candelabra', x, Y); if (t >= 2){ put('f_lectern', X, cy); put('f_desk', X - 1, Y); } if (t >= 3){ put('f_bookcase_r', x, y + 2); put('f_candelabra', X, y + 1); }
    for (let k = 0; k < 3; k++) decals.push({c: x + 2 + k, r: cy, type: 'd_papers'}); left('niche', 2); top('itorch', 2);
  } else if (id === 'chapel'){
    put('f_altar', cx, y); put('f_candelabra', cx - 2, y); put('f_candelabra', cx + 2, y); put('statue', x, y); put('statue', X, y);
    for (let row = y + 2; row < Y - 1; row += 2) for (let k = 1; k < w - 1; k++) if (Math.abs(x + k - cx) > 1) put('f_bench', x + k, row);
    decals.push({c: cx, r: y + 1, type: 'd_circle'}); if (t >= 2){ put('f_urn', x, Y); put('f_urn', X, Y); } if (t >= 3) put('brazier', cx, Y);
    top('ibanner', 1); top('ibanner', w - 2); top('itorch', Math.floor(w/2) - 2);
  } else if (id === 'trophy'){
    put('f_skulls', x, y); put('statue', X, y); put('istand', x + 2, y); if (t >= 2){ put('f_skulls', X, Y); put('istand', x + 4, y); put('f_candelabra', x, Y); } if (t >= 3){ put('statue', x, cy); put('brazier', X, cy); }
    for (let k = 1; k < w - 1; k++) decals.push({c: x + k, r: cy, type: 'd_rug'}); top('ibanner', 1); top('iswords', 3); top('ibanner', Math.min(w - 2, 5)); left('itorch', 2);
  } else if (id === 'forge'){
    put('iforge', back, y); put('ianvil', x + 2, y + 1); put('f_barrels', X, y); put('icrate', back, Y); if (t >= 2){ put('ianvil', x + 2, Y - 1); put('f_rack', x + 4, y); } if (t >= 3){ put('icrate', x + 4, Y); put('brazier', back, cy); }
    top('itorch', 2); left('chains', 2); for (let k = 0; k < 3; k++) decals.push({c: x + 1 + k, r: cy, type: 'd_ash'});
  } else if (id === 'maproom'){
    put('f_desk', cx, cy); put('f_desk', cx - 1, cy); put('f_lectern', back, y); put('f_candelabra', back, Y); if (t >= 2){ put('f_bookcase_l', x + 2, y); put('f_bookcase_l', x + 3, y); } if (t >= 3) put('statue', X, y);
    for (let k = 0; k < 2; k++) decals.push({c: cx - 1 + k, r: cy + 1, type: 'd_papers'}); top('ibanner', 1); top('itorch', 4);
  } else if (id === 'vault'){
    put('f_gold', x, y); put('icrate', x + 1, y); put('ichest', x, Y); if (t >= 2){ put('f_gold', x + 2, Y); put('icrate', x, cy); } if (t >= 3){ put('statue', X - 2, y); put('statue', X, y + 2); } if (t >= 4) put('f_gold', x + 3, y); if (t >= 5) put('brazier', X, Y);
    top('chains', 2); left('itorch', 1); decals.push({c: X - 1, r: y + 2, type: 'd_coins'});
  }
}

/* ---------------- the vault level: its size and defences by the treasure room's level */
export function vaultDims(t){ const L = 8 + 2*t, cw = 7 + t, chh = 5 + t; return {W: 6 + L + 1 + 6 + (t >= 4 ? 13 : 0) + cw + 4, H: 7 + (t >= 4 ? 12 : 0) + chh + 8, L, cw, chh}; }
function carveVault(t, UX, UY, open, rect, place, decals, deco, tiles, W){
  const U = vaultDims(t), rooms = {}, traps = [], posts = [];
  // the landing at the foot of the stairs
  rect(UX, UY, 6, 6, FK.stone, true); rooms.landing = {id: 'landing', name: 'Vault stairs', x: UX, y: UY, w: 6, h: 6, tier: 1};
  const landing = [UX + 1, UY + 1]; tiles[landing[1]*W + landing[0]] = T.STAIRS;
  place('brazier', UX + 5, UY); place('f_barrels', UX, UY + 5); deco.push({c: UX + 3, r: UY - 1, face: 'L', type: 'itorch'});
  // the approach: a passage three wide with guard alcoves either side, and spike traps from the Vault level up
  const ax = UX + 6, ay = UY + 2;
  rect(ax, ay, U.L, 3, FK.stone, true); rooms.approach = {id: 'approach', name: 'Approach', x: ax, y: ay, w: U.L, h: 3, tier: 1};
  for (let k = 2; k < U.L - 1; k += 4){ open(ax + k, ay - 1, FK.stone, true); open(ax + k, ay + 3, FK.stone, true); posts.push([ax + k, ay - 1], [ax + k, ay + 3]); deco.push({c: ax + k, r: ay - 2, face: 'L', type: 'itorch'}); }
  if (t >= 2) traps.push([ax + Math.floor(U.L/2), ay + 1], [ax + U.L - 3, ay + 1], [ax + Math.floor(U.L/2) + 1, ay]);
  for (const [x, y] of traps) decals.push({c: x, r: y, type: 'd_crack'});
  // the approach's dressing: braziers at its mouth, crates and barrels against the walls, damp and moss underfoot
  place('brazier', ax, ay); place('brazier', ax, ay + 2); place('icrate', ax + U.L - 1, ay); place('f_barrels', ax + U.L - 1, ay + 2);
  for (let k = 1; k < U.L - 1; k += 3) decals.push({c: ax + k, r: ay + (k % 2 ? 0 : 2), type: k % 2 ? 'd_moss' : 'd_puddle'});
  decals.push({c: UX + 2, r: UY + 3, type: 'd_moss'}, {c: UX + 4, r: UY + 1, type: 'd_puddle'}); deco.push({c: UX - 1, r: UY + 3, face: 'R', type: 'chains_r'}, {c: UX - 1, r: UY + 1, face: 'R', type: 'itorch'});
  // the iron door at its end (Strongroom and up), then the antechamber
  let door = null, ex = ax + U.L;
  if (t >= 1){ door = [ex, ay + 1]; open(ex, ay + 1, FK.stone, true); ex++; }
  else open(ex, ay + 1, FK.stone, true), ex++;
  let chx, chy, collapse = null, maze = null;
  if (t === 0){ chx = ex; chy = UY; }
  else {
    rect(ex, UY + 1, 5, 5, FK.stone, true); rooms.ante = {id: 'ante', name: 'Antechamber', x: ex, y: UY + 1, w: 5, h: 5, tier: 1}; place('statue', ex + 4, UY + 1); place('statue', ex + 4, UY + 5);
    if (t >= 4){
      // the labyrinth: a short maze below the antechamber that splits the raiders up (carved the same way every time)
      const mx = ex - 3, my = UY + 7, M = t >= 5 ? 11 : 9; maze = {x: mx, y: my, w: M, h: M};
      open(ex + 2, UY + 6, FK.stone, true);
      const cells = []; for (let j = 0; j < M; j += 2) for (let i = 0; i < M; i += 2) cells.push([i, j]);
      let seed = 7 + t; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
      const seen = new Set(['0,0']), stack = [[0, 0]]; open(mx, my, FK.stone, true);
      while (stack.length){ const [i, j] = stack[stack.length - 1], nb = [[2, 0], [-2, 0], [0, 2], [0, -2]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < M && b < M && !seen.has(a + ',' + b));
        if (!nb.length){ stack.pop(); continue; } const [a, b] = nb[Math.floor(rnd()*nb.length)]; seen.add(a + ',' + b); open(mx + (i + a)/2, my + (j + b)/2, FK.stone, true); open(mx + a, my + b, FK.stone, true); stack.push([a, b]); }
      for (let i = 0; i < M; i++) if (tiles[my*W + mx + i]){ /* first open top cell joins the antechamber */ }
      for (let y = UY + 6; y < my; y++) open(ex + 2, y, FK.stone, true);
      for (let y = my; y <= my + 1; y++) open(ex + 2, y, FK.stone, true);
      if ((ex + 2 - mx) % 2) open(ex + 3, my, FK.stone, true), open(ex + 1, my, FK.stone, true);
      rooms.maze = {id: 'maze', name: 'Labyrinth', x: mx, y: my, w: M, h: M, tier: 1};
      const outX = mx + M - 1, outY = my + M - 1; open(outX + 1, outY, FK.stone, true);
      if (t >= 5){ for (let k = 2; k <= 5; k++) open(outX + k, outY, FK.stone, true); collapse = [outX + 3, outY]; chx = outX + 6; }
      else chx = outX + 2;
      chy = outY - Math.floor(U.chh/2);
    } else { open(ex + 5, UY + 3, FK.stone, true); chx = ex + 6; chy = UY + 3 - Math.floor(U.chh/2); }
  }
  // the treasure chamber (a store room before the treasure room is built)
  const cw = t ? U.cw : 6, chh = t ? U.chh : 5; chy = Math.max(UY, chy);
  rect(chx, chy, cw, chh, FK.stone, true);
  rooms.chamber = {id: 'chamber', name: t ? 'Treasure chamber' : 'Store room', x: chx, y: chy, w: cw, h: chh, tier: 1};
  if (t === 0){ for (let y = ay; y < ay + 3; y++) open(chx - 1, y, FK.stone, true); place('f_sacks', chx + cw - 1, chy); place('f_barrels', chx, chy); place('icrate', chx + cw - 1, chy + chh - 1); }
  else { for (let y = chy; y < chy + chh; y++) for (const xx of [chx - 1]) if (tiles[y*W + xx]) open(xx, y, FK.stone, true);
    place('f_gold', chx + 1, chy); place('f_gold', chx + cw - 2, chy + chh - 1); place('ichest', chx + cw - 1, chy); place('statue', chx, chy); place('statue', chx + cw - 1, chy + chh - 1);
    if (t >= 2){ place('f_gold', chx + cw - 1, chy + 2); place('ichest', chx, chy + chh - 1); } if (t >= 3){ place('brazier', chx + 2, chy); place('brazier', chx + cw - 3, chy); }
    for (let k = 0; k < 3; k++) decals.push({c: chx + 2 + k, r: chy + Math.floor(chh/2), type: 'd_coins'}); deco.push({c: chx + 1, r: chy - 1, face: 'L', type: 'chains_l'}, {c: chx + cw - 2, r: chy - 1, face: 'L', type: 'itorch'}); }
  const loot = [chx + Math.floor(cw/2) + .5, chy + Math.floor(chh/2) + .5];
  // make sure the chamber joins whatever leads to it (a one-cell link on its left edge, at the approach's or the maze's row)
  return {rooms, landing, door, traps, loot, collapse, posts, maze};
}
