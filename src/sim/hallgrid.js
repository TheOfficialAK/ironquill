/* The guild hall's grid: the Guild Quarter (iq-m5-036; the user's pick, 29 Oct: layout B in grey stone and slate). The
   old seat of the guild is all there from the first day: the low wall round the estate, its lanes and greens, and the
   foundation of every building, overgrown and roofless, with the founders camped in the great hall's one standing
   corner. Each room is raised on its own old foundation whenever the gold allows (nothing is locked by rank), and the
   great hall is mended as the rooms go up (its condition, from every room tier built and the rank). Rank clears and
   restores the wider grounds: the lanes, the square, the orchard, the archery range, the pond, the stables and the
   paddock, the guest house, the towers at the gate. The treasure house holds the stairs down to the vault level, a
   separate map below whose size and defences follow the treasure room's level: an approach with guard alcoves, spike
   traps, the iron door, a labyrinth and the deep vault.
   Pure and deterministic (no Math.random): raids run on it and replay exactly; the hall view draws it. */
import { seatCountry, seatMirror, seatSite } from './newseat.js';      // Moving the Seat
import { COUNTRY } from './rivalhall.js';      // a country's stone for the new seat (Moving the Seat)
import { T } from './dungeon.js';
import { ROOMS, maxTier, BEDS, guildBeds, tierOpen } from './hall.js';
import { RANKS, rankIndex } from './realm.js';
import { placer, keepLedger } from '../world/place.js';
import { faced, footOf, lookOf, rotOf } from '../world/catalogue.js';
import { wingState } from './wings.js';
import { familyHome, houseSite, QUARTERS, EM_GARDEN, EM_GATE, PATH as EM_PATH } from './alastair.js';      // the Master Emeritus's house (iq-m5-321)
import { memorialState } from './monuments.js';
import { staffSite, STAFF_HOUSE } from './staffhouse.js';      // the staff house (iq-m5-349)
import { SX, SY, runX, runY, moveRect, movePt, stretchLane, SPREAD_W, SPREAD_H, HALL_TALL } from './quarterspread.js';      // the Quarter spread out (iq-m5-348)

/* floor and wall looks (world.js): 0 crypt cobbles, 1 flagstones, 2 oak planks, 3 courtyard cobbles, 4 grass, 5 sand */
export const FK = {stone: 0, flag: 1, plank: 2, cobble: 3, grass: 4, sand: 5};
const PLANKED = new Set(['barracks', 'tavern', 'infirmary', 'archive', 'staffhouse']);
/* what each rank restores of the old estate: said in the feed when the guild ranks up */
export const HALL_GROWTH = ['', 'The lanes of the old estate are cleared and the gaps in the wall are patched.',
  'The square before the great hall is paved, and the gate lodge is raised for the wardens.',
  'The grounds are restored: the lanes cobbled, the orchard pruned and the archery range laid out.',
  'The pond is dug out again, and the stables and the paddock are raised.',
  'A fountain plays in the square, and the guest house opens its doors.',
  'The seat of a rank S guild: towers at the gate and banners on every roof.'];
import { rankOf, hallCondition, STAGES, hallStage } from './hallstage.js';      // (in a small module the start page can read before the game has loaded, iq-m5-088)
export { hallCondition, STAGES, hallStage };
/* the founders' memorial's plot on the square's east side (Treasury II, F2): read by view/hallmap.js to dress it while the
   masons work (iq-m5-198); the same cells buildHall puts it on */
/* the one transform (mx) for a mirrored Quarter (Moving the Seat: the new seat laid out the other way about, sim/newseat.js
   SEAT_SITES[].mirror): the readers that keep the plan's own places as constants (the guards' rounds, the memorial's
   masons, the lights, the estate, the family's door) pass theirs through it. r: a rect, [x, y, w, h] or {x, y, w, h};
   p: a point [x, y]. Identity when the Quarter is not mirrored */
/* the mirror's axis: the Quarter's wall ring's own middle, so what stands inside the wall stays inside it */
const SEAT_M = () => WALL_RING.x*2 + WALL_RING.w;
const ID = {on: false, r: q => q, p: q => q, x: x => x};
export function qmx(d){ if (!d || !d.mirror) return ID; const M = SEAT_M();
  return {on: true, x: x => x < M ? M - x : x, p: ([x, y]) => [x < M ? M - x : x, y],
    r: q => Array.isArray(q) ? (q[0] < M ? [M - q[0] - (q[2] || 1), q[1], q[2], q[3]] : q) : (q.x < M ? Object.assign({}, q, {x: M - q.x - (q.w || 1)}) : q)}; }
export const memorialPlot = () => ({x: SQUARE.x + SQUARE.w - 2, y: SQUARE.y + 6, w: 2, h: 3});
/* the Unending's marks on the Quarter (R10 U8): the Roots' well-head on the square's west side once the guild has reached floor
   10 of the Roots, the great hall's spire a step for each of the Spire's titles (view/hallmap.js, view/buildart.js) */
const towerFloor = (g, way) => ((((g && g.realm && g.realm.unending) || {}).records || {})[way] || {}).you;
export const rootsMark = g => { const r = towerFloor(g, 'roots'); return r && r.floor >= 10 ? 1 : 0; };
export const spireMark = g => { const r = towerFloor(g, 'spire'); return r ? [10, 25, 50, 75, 100].filter(k => r.floor >= k).length : 0; };
/* the great hall's seats kept ahead of the roster (iq-m5-348): every bed in the guild a tenth over and the staff who eat
   there, at about per seats a table laid (its benches either side, the long boards bridging the rows between) */
export const HALL_SEATS = {spare: 1.1, staff: 8, per: 5};
/* the great hearth's nook (414; the user, 20 Dec: "Keep pillars there", "the hearth should get a larger space without
   pillars blocking its seats"; what cannot be seen does not exist): the arcade's pillars beside the hearth on the west
   wall are never raised, from back cells before its chimney breast (the cell above the hearth to the one below) to front
   after it, so the drawn hall (view/hallrooms.js SIGHT_BAY) and the raids' ground are the same. on off: as 412.
   Off since 414's pace run (the user, 21 Dec: "the pace gets faster and faster each build, stop it"): an open fight
   ground there took seed 6100 to rank C on day 402 against the stored 480, past the guard; off, the raids' ground keeps
   413's cells, and the drawn hall puts a fireside piece on each of them (view/hallrooms.js HX_HEARTH: the settles' ends,
   the wing chairs and the candle tree stand on the old pillars' cells), so what blocks a raider is seen */
export const HEARTH_NOOK = {on: false, back: 2, front: 4};
const inNook = (y, hy) => HEARTH_NOOK.on && y >= hy - 1 - HEARTH_NOOK.back && y < hy + 2 + HEARTH_NOOK.front;
export const hallSeats = g => Math.ceil(guildBeds(g)*HALL_SEATS.spare) + HALL_SEATS.staff;
/* how far the great hall has been mended: 0 (the ruin a new guild moves into) to 5 (proud). Every room tier built counts,
   and each rank counts for one (a step every four) */
export const CONDITION = ['A ruin', 'Patched up', 'Kept', 'Comfortable', 'Fine', 'Proud'];
export const CONDITION_HINT = ['The founders camp in the great hall\'s one standing corner. Every room raised on its old foundation helps mend it.', 'Roofed again, but bare. Keep building.',
  'Swept and lit, with tables down the hall.', 'Banners up and the high seat restored.', 'A fine hall: statues, flowers and lamps.', 'The pride of the guild.'];

/* ---------------- the plan of the old estate: the same from the first day. Footprints include the walls; door: the
   side the door is on (S, E or W), two cells wide at the middle of that side (the great hall's four) */
/* the estate sits in a margin of meadow (OX, OY) so the grounds never end at the edge of the view */
/* the lanes twice as wide (iq-m5-053, the user's point 12: "double all the walking paths"): the old plan's coordinates
   are kept, and the ground opened up where each lane runs, two cells more across each lane and one more for the path
   before the great hall (MX, MY: where an old column or row now stands). A building or a green keeps its size and moves
   with its corner; a lane and the wall round the estate stretch with the ground they cross */
/* the armoury (iq-m5-073) stands on its own old foundation beside the forge, to the east: the estate's east side reaches
   seven cells further for it (the wall moved out with the ground east of column 62), so it has a cell's way past the
   forge and another to the wall */
/* (iq-m5-336a, the user's Q2 A of 25 Nov: "the Quarter's plots widened once so every tier V fits": six cells more inside
   the west wall, three more either side of the great hall, three inside the north, two between the tavern and the lodge (and before the great hall's door), two
   between the south range and the lane, four more east of the infirmary and the armoury, so each building grows tier by
   tier on ground of its own (ROOM_GROW); the lanes moved with them. Nothing is stored per cell, so old saves keep every
   room and tier) */
const MX = x => x + (x >= 2 ? 6 : 0) + (x >= 20 ? 2 : 0) + (x >= 21 ? 2 : 0) + (x >= 43 ? 2 : 0) + (x >= 46 ? 2 : 0) + (x >= 62 ? 11 : 0), MY = y => y + (y >= 2 ? 3 : 0) + (y >= 14 ? 2 : 0) + (y >= 26 ? 2 : 0) + (y >= 33 ? 1 : 0) + (y >= 43 ? 2 : 0) + (y >= 46 ? 2 : 0);
/* (iq-m5-218, the guild growth's G4: the ground reaches further east and south for the Garrison Ward, laid out beyond the
   paddock to the south-east, outside the old wall, with a wall and a gate of its own, in a margin of meadow: QW 87 to 109, QH 91 to 120) */
export const OX = 6, OY = 6, QW = MX(64) + 2*OX + 44 + SPREAD_W, QH = MY(68) + OY + 12 + 34 + SPREAD_H;      // (iq-m5-334g: five more each way for the Garrison Ward grown east and south, its meadow round it; iq-m5-336j: seventeen more east, the wall carried east and the meadow kept beyond it)
const o = q => Object.assign(q, {x: MX(q.x) + OX, y: MY(q.y) + OY});
const oS = ([x, y, w, h]) => [MX(x) + OX, MY(y) + OY, MX(x + w) - MX(x), MY(y + h) - MY(y)];      // stretched with the ground it crosses
export const PLAN = {
  trophy:    o({x: 3,  y: 3,  w: 15, h: 9,  door: 'S', svc: 'g_trophy'}),
  archive:   o({x: 22, y: 4,  w: 14, h: 8,  door: 'S', svc: 'g_archive'}),
  chapel:    o({x: 47, y: 2,  w: 12, h: 10, door: 'S', svc: 'g_chapel'}),
  tavern:    o({x: 3,  y: 15, w: 15, h: 10, door: 'E', svc: 'g_tavern'}),
  great:     o({x: 21, y: 15, w: 22, h: 17, door: 'S', svc: 'g_great'}),
  maproom:   o({x: 47, y: 14, w: 7,  h: 7,  door: 'S', svc: 'g_maproom'}),
  infirmary: o({x: 47, y: 23, w: 14, h: 10, door: 'W', svc: 'g_infirmary'}),
  vault:     o({x: 20, y: 33, w: 8,  h: 9,  door: 'E', svc: 'g_vault'}),
  barracks:  {x: 79, y: 64, w: 8, h: 9, door: 'W', svc: 'g_barracks'},     // (iq-m5-334g: moved from beside the square, where it could never grow, to its own plot east of the paddock, growing south tier by tier: growFoot; its tier I foot here)
  forge:     o({x: 47, y: 35, w: 12, h: 8,  door: 'W', svc: 'g_forge'}),
  armoury:   o({x: 60, y: 35, w: 8,  h: 8,  door: 'S', svc: 'g_armoury'})      // beside the forge (iq-m5-073), its door onto the lane
};
/* (iq-m5-348, sim/quarterspread.js: every final cell carried to the spread plan; the great hall half as big again each
   way, stretched over the columns let in either side of its door and risen into the rows let in below the north lane) */
for (const [id, q] of Object.entries(PLAN)){ if (id !== 'great'){ moveRect(q); continue; } const [x, w] = runX(q.x, q.w); Object.assign(q, {x, w, y: SY(q.y) - HALL_TALL, h: q.h + HALL_TALL}); }
/* the estate's other buildings, raised as rank restores the grounds (rank: the rank index that raises it). The household
   lodge (the household signed off, round 4, 30 Oct; sim/household.js) is raised on its old foundation once the hall is
   restored (stage: the seat's stage that raises it); its bunks grow with the seat */
export const GROUNDS_B = {
  lodge:     {x: 107, y: 46, w: 12, h: 10, door: 'E', svc: 'g_lodge', name: 'Household lodge', rank: 99, stage: 1},      // (iq-m5-336a, the user: "can we expand the space they have more living space below? they are people too": its own plot where it grows with the seat; iq-m5-336j, the user: "why is the building outside the grounds now? weird right": inside the wall, in the east grounds the wall was carried out to take in, its door onto the east lane; final cells, lodgeFoot)
  guest:     o({x: 12, y: 36, w: 6,  h: 7, door: 'E', svc: 'g_guest', name: 'Guest house', rank: 5}),
  gatelodge: o({x: 19, y: 57, w: 12, h: 6, door: 'E', svc: 'g_gatelodge', name: 'Gate lodge', rank: 2}),      // (12 Dec: room for its armaments wall and the off-watch's corner by the fire)
  stables:   o({x: 47, y: 46, w: 10, h: 6, door: 'S', svc: 'g_stables', name: 'Stables', rank: 4})
};
Object.values(GROUNDS_B).forEach(moveRect);
/* (11 Dec, the user: "the orientation of the household for Alastair and family is kinda obstructed. it should have a clear
   pathway and have nice flower beds and tree lines. like a proper estate within the compound. you can shift buildings around
   to make it happen"): the household lodge moved off the ground before the Master Emeritus's house to the open north-east
   corner inside the wall (final cells), its east wall and door still on the east lane (carried north to meet it), so the
   house looks south down an avenue of its own to the south lane (ESTATE_FRONT) */
Object.assign(GROUNDS_B.lodge, {x: 124, y: 8});
/* the Treasury's new wings (Treasury II, H1, iq-m5-046; sim/wings.js): new buildings on ground the old estate never
   built on, each two cells or more clear of every other building, lane and ground: the library beside the archive and
   the observatory's tower east of the map room inside the wall; the bathhouse, the hall of heroes and the menagerie in the
   east grounds the wall was carried out to take in (iq-m5-336j; they stood in the meadow outside it, either side of the
   road out of the gate), round a little court south of the lane, the heroes' and the menagerie's doors facing across it.
   Open ground until the guild pays for one. Final cells for those three */
export const WINGS_B = {
  library:     o({x: 39, y: 3,  w: 6,  h: 8, door: 'S', svc: 'g_library', name: 'Library'}),
  observatory: o({x: 56, y: 14, w: 5,  h: 6, door: 'W', svc: 'g_observatory', name: 'Observatory'}),
  bathhouse:   {x: 99,  y: 74, w: 8,  h: 6, door: 'E', svc: 'g_bathhouse', name: 'Bathhouse'},
  heroes:      {x: 95,  y: 65, w: 10, h: 7, door: 'E', svc: 'g_heroes', name: 'Hall of heroes'},
  menagerie:   {x: 110, y: 65, w: 10, h: 7, door: 'W', svc: 'g_menagerie', name: 'Menagerie'}};
Object.values(WINGS_B).forEach(moveRect);
/* the Garrison Ward (iq-m5-218, G4; the design: "The World Builder decides the layout. The old wall stays where it is and
   the new Garrison Ward is laid out beyond the paddock to the south-east, the wall carried round it with a gate of its
   own"): laid out at rank D (WARD_RANK), when the Bunkhouse opens. Its own low wall and its gate to the west, onto a lane
   from the road out of the estate's gate; the mess hall and the muster field (where squads form up and set out) with a
   well and a drill ground; the four lodgings on their plots, each raised for gold as rank opens it (sim/hall.js
   LODGINGS): the Bunkhouse and the Keep by the gate's lane, Captains' Row facing the muster field, the Long Barracks down
   the ward's east side. Final cells, not the old plan's (it never had this ground) */
export const WARD_RANK = 2;
export const WARD = {x: 72, y: 87, w: 45, h: 38}, WARD_GATE = {y: 99, h: 4};      // (iq-m5-336a: the whole ward ten east and seven south with the widened plots)      // (iq-m5-334g: carried east and south for the lodgings' plots to grow on)
export const WARD_B = {
  mess:         {x: 73, y: 88, w: 11, h: 7,  door: 'S', svc: 'g_mess', name: 'Mess hall'},
  /* (the lodgings' plots, iq-m5-334g: each grows on its plot tier by tier, growFoot and QPLOTS; these the largest) */
  captains:     {x: 85, y: 88, w: 28, h: 9,  door: 'S', svc: 'g_captains'},
  bunkhouse:    {x: 83, y: 110, w: 21, h: 8, door: 'W', svc: 'g_bunkhouse'},
  longbarracks: {x: 107, y: 98, w: 8, h: 27,  door: 'W', svc: 'g_longbarracks'},
  keep:         {x: 72, y: 106, w: 8, h: 19,  door: 'E', svc: 'g_keep'}};
export const MUSTER = {x: 82, y: 98, w: 16, h: 9}, DRILL = {x: 73, y: 95, w: 8, h: 3};
[WARD, MUSTER, DRILL, ...Object.values(WARD_B)].forEach(moveRect); WARD_GATE.y = SY(WARD_GATE.y);
export const wardOn = g => rankOf(g) >= WARD_RANK || ['bunkhouse', 'captains', 'longbarracks', 'keep'].some(id => ((g && g.rooms) || {})[id] > 0);
/* the open ground: lanes (kept clear), the square, the training field, the range, the orchard, the kitchen garden, the
   pond and the paddock */
/* (iq-m5-336j: the east grounds the wall was carried out to take in have their own lanes in final cells, after the old
   six: the north and south lanes carried on east where the old east wall stood, and a lane down the east side joining
   them, the household lodge's door and the Master Emeritus's garden gate on it) */
export const EAST_LANES = [[93, 21, 31, 4], [120, 25, 4, 35], [93, 60, 31, 4]].map(stretchLane);
/* (11 Dec, the estate: the north lane's east run a row narrower and the east lane carried up to the north wall, so the
   household lodge in the north-east corner keeps its door on the east lane) */
EAST_LANES[0][1] += 1; EAST_LANES[0][3] -= 1; { const E = EAST_LANES[1], y1 = E[1] + E[3]; E[1] = 8; E[3] = y1 - 8; }      /* (8: the first row inside the wall, WALL_RING.y + 1) */
/* the Master Emeritus's estate front (11 Dec, the user: "a clear pathway ... nice flower beds and tree lines. like a proper
   estate within the compound"), final cells: the gate in the garden's south wall before the house's door (as wide as the
   flagged path from it), the walk on from the path to that gate, the avenue on from the gate straight down to the south lane
   (a bed and a poplar either side of it), and the lawn either side of the avenue as far as the garden's walls run */
export const ESTATE_FRONT = (() => { const Gd = EM_GARDEN, P = EM_PATH[0], gy1 = Gd.y + Gd.h - 1, lane = EAST_LANES[2], ax = P[0] - 1, aw = P[2] + 2;
  return {gate: {x: P[0], y: gy1, w: P[2]}, walk: {x: P[0], y: P[1] + P[3], w: P[2], h: gy1 - (P[1] + P[3])}, avenue: {x: ax, y: gy1 + 1, w: aw, h: lane[1] - gy1 - 1},
    lawns: [{x: Gd.x, y: gy1 + 1, w: ax - 2 - Gd.x, h: lane[1] - gy1 - 1}, {x: ax + aw + 2, y: gy1 + 1, w: Gd.x + Gd.w - (ax + aw + 2), h: lane[1] - gy1 - 1}]}; })();
export const LANES = [[3, 12, 59, 2], [18, 12, 2, 34], [44, 12, 2, 34], [3, 44, 59, 2], [30, 44, 4, 0], [20, 32, 24, 1]].map(oS).map(q => q[3] ? stretchLane(q) : [runX(q[0], q[2])[0], SY(q[1]), runX(q[0], q[2])[1], QH - SY(q[1])]).concat(EAST_LANES);
const PATH_Y = runY(OY + MY(32), 1)[0];      /* (the path before the great hall's door, cobbled with the road from rank D) */      // (the road out of the gate runs to the foot of the view)
const SQUARE = o({x: 28, y: 33, w: 8, h: 11}), YARD = o({x: 3, y: 47, w: 13, h: 14}), RANGE = o({x: 17, y: 47, w: 11, h: 10}),
  ORCHARD = o({x: 35, y: 47, w: 10, h: 7}), GARDEN = o({x: 35, y: 55, w: 10, h: 7}), POND = o({x: 4, y: 37, w: 7, h: 6}), PADDOCK = o({x: 47, y: 53, w: 10, h: 9});
[SQUARE, YARD, RANGE, ORCHARD, GARDEN, POND, PADDOCK].forEach(moveRect);
/* the low wall round the estate (iq-m5-336j; the user, 26 Nov, of the household lodge out in the meadow: "why is the
   building outside the grounds now? weird right"): the old wall's line (oS([1, 1, 62, 63]), x 7 to 93) carried east to
   x 124 to take in the ground every guild building needs, the gate and the south wall where they were, so the road in
   and a raid's way to the hall are as before. The Garrison Ward keeps its own wall south-east of it. Final cells: every
   guild building, wing and the Master Emeritus's house at every stage stands inside it (tools/police/inside336j.mjs) */
export const WALL_RING = (([x, y, w, h]) => ({x, y, w, h}))(stretchLane((([x, y, w, h]) => [x, y, 124 - x + 1, h])(oS([1, 1, 62, 63])))), GATE = {x: SX(MX(30) + OX), w: 4};
GROUNDS_B.gatelodge.x = GATE.x - 4 - GROUNDS_B.gatelodge.w;      /* the guard lodge close beside the gate, west of its tower (iq-m5-370, the user: "the gate lodge is poor") */
/* smooth value noise over the cells (0 to 1), seeded by k: drifts and patches, not cell by cell */
const smoothN = (x, y, sc, k) => { const X = Math.floor(x/sc), Y = Math.floor(y/sc), fx = x/sc - X, fy = y/sc - Y, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy), a = hsh(X, Y, k + 40), b = hsh(X + 1, Y, k + 40), c = hsh(X, Y + 1, k + 40), d = hsh(X + 1, Y + 1, k + 40); return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; };
const hsh = (x, y, k) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263) ^ Math.imul((k | 0) + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/* the inside of a footprint, and its door cells (the wall cells opened) with the way out */
function inner(f){ return {x: f.x + 1, y: f.y + 1, w: f.w - 2, h: f.h - 2, door: f.door}; }
function doorCells(f, wide){ const b = inner(f);
  if (f.door === 'N'){ const dx = b.x + Math.floor(b.w/2) - 1; return [[dx, f.y, 0, -1], [dx + 1, f.y, 0, -1]]; }      /* (iq-m5-387: a north door, the Wash-house's onto the drill yard) */
  if (f.door === 'S'){ const dx = b.x + Math.floor(b.w/2) - (wide ? 2 : 1), n = wide ? 4 : 2; return Array.from({length: n}, (_, k) => [dx + k, b.y + b.h, 0, 1]); }
  const dy = b.y + Math.floor(b.h/2) - 1; return [[f.door === 'E' ? b.x + b.w : b.x - 1, dy, f.door === 'E' ? 1 : -1, 0], [f.door === 'E' ? b.x + b.w : b.x - 1, dy + 1, f.door === 'E' ? 1 : -1, 0]]; }

/* another guild's plan (iq-m5-276, sim/rivalhall.js): each room on the plot its look gives it (the footprint and door of
   that plot, the room's own name and art) */
function planOf(look){ if (!look || !look.perm) return PLAN; const out = {};
  for (const [id, f] of Object.entries(PLAN)){ const to = look.perm[id] && PLAN[look.perm[id]] ? PLAN[look.perm[id]] : f; out[id] = Object.assign({}, to, {svc: f.svc}); }
  return out; }
const LANE_FK = {cobble: FK.cobble, sand: FK.sand, plank: FK.plank, flag: FK.flag, stone: FK.stone};
/* the layout for the guild as it stands. opts.raid: the raid's version (the vault level's iron door is shut); opts.look:
   another guild's hall, built in its own way (iq-m5-276, sim/rivalhall.js hallLook) */
/* the ways joined (iq-m5-349, buildHall): each door of a guild building inside the wall (the Garrison Ward keeps its own
   ways) and the square's way through to the gate paved on to the nearest lane cell by the shortest walk over open ground,
   four ways, round what stands and never through a building; the path in the kind of the lane it meets and kept clear.
   Read back by the policing (tools/police/left349.mjs ways): JOIN.on, JOIN.reach (cells a door looks for a lane) */
export const JOIN = {on: true, reach: 60};
export const laneMask = (W, H) => { const m = new Uint8Array(W*H); for (const [x0, y0, w, h] of LANES) for (let y = Math.max(0, y0); y < Math.min(H, y0 + h); y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + w); x++) m[y*W + x] = 1;
  for (let y = SQUARE.y; y < SQUARE.y + SQUARE.h; y++) for (let x = SQUARE.x; x < SQUARE.x + SQUARE.w; x++) m[y*W + x] = 2; return m; };
export const squareOf = () => ({x: SQUARE.x, y: SQUARE.y, w: SQUARE.w, h: SQUARE.h, gx: GATE.x, gw: GATE.w});
/* the doors that want a way to a lane: [outside x, outside y, building] */
export function doorsToJoin(bld){ const ward = new Set(Object.keys(WARD_B)), out = [];
  for (const B of bld || []){ if (ward.has(B.id) || B.annexOf || !(B.state === 'built' || B.state === 'raising')) continue;      /* (a room's wing opens on its room's own ground) */ if (B.x > WALL_RING.x + WALL_RING.w || B.y > WALL_RING.y + WALL_RING.h) continue;
    for (const [x, y, sx, sy] of B.doors || []){ if (!sx && !sy) continue; out.push([x + sx, y + sy, B, sx, sy]); } }
  return out; }
function joinWays(o){ const {W, H, tiles, fk, block, USED, K, bld, laneKind} = o, N = W*H, lane = laneMask(W, H), inB = new Uint8Array(N);
  for (const B of bld) for (let y = B.y; y < B.y + B.h; y++) for (let x = B.x; x < B.x + B.w; x++) if (x >= 0 && y >= 0 && x < W && y < H) inB[y*W + x] = 1;
  const open = i => tiles[i] === T.FLOOR && !inB[i] && !block[i] && !USED[i];
  const pave = (sx, sy, notSquare, dx0, dy0) => { const s = sy*W + sx; if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
    const hit = i => lane[i] === 1 || (lane[i] === 2 && !notSquare); if (hit(s)) return;
    // straight out of the doorway first (so a way keeps the doorway's width), where nothing stands in it
    if (dx0 || dy0){ const run = [s]; let x = sx, y = sy, ok = false;
      for (let n = 0; n < JOIN.reach; n++){ x += dx0; y += dy0; if (x < 0 || y < 0 || x >= W || y >= H) break; const j = y*W + x; if (hit(j) && tiles[j] === T.FLOOR){ ok = true; const kind = fk[j] === FK.grass ? laneKind : fk[j]; for (const i of run){ fk[i] = kind; lane[i] = 1; K(i % W, (i/W) | 0); } break; } if (!open(j)) break; run.push(j); }
      if (ok) return; }
    const prev = new Int32Array(N).fill(-2), q = [s]; prev[s] = -1; let end = -1;
    for (let h0 = 0, d = 0; h0 < q.length && end < 0; h0++){ const i = q[h0]; if (q.length > JOIN.reach*JOIN.reach*4) break; const x = i % W, y = (i/W) | 0;
      for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]){ const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y*W + X; if (prev[j] !== -2) continue;
        if (hit(j) && tiles[j] === T.FLOOR){ prev[j] = i; end = j; break; } if (!open(j)) continue; prev[j] = i; q.push(j); } void d; }
    if (end < 0) return; const kind = fk[end] === FK.grass ? laneKind : fk[end];
    for (let i = prev[end]; i >= 0; i = prev[i]){ fk[i] = kind; lane[i] = 1; K(i % W, (i/W) | 0); } };
  for (const [x, y, , dx, dy] of doorsToJoin(bld)) pave(x, y, false, dx, dy);
  // the square's way through to the gate: from its foot and its head over the gate's width, on to the lanes beyond
  for (let x = GATE.x; x < GATE.x + GATE.w; x++){ pave(x, SQUARE.y + SQUARE.h, true, 0, 1); pave(x, SQUARE.y - 1, true, 0, -1); } }
/* the atlas's placement rules on the hall's own furniture (place3, 21 Dec; the user: "All items"): off only to compare */
export const HALL_RULES = {on: true};
export function buildHall(g, opts){
  if (!(opts && opts.look) && !(opts && opts.country) && seatCountry(g)) opts = Object.assign({}, opts, {country: seatCountry(g), site: (seatSite(g) || {}).id || (g.realm.seat || {}).site, mirror: seatMirror(g)});      // the moved seat, for every build of it: the view, the raids, the checks (sim/newseat.js)
  const LK = (opts && opts.look) || null, PLN = planOf(LK), CT = !LK && opts && opts.country ? COUNTRY[opts.country] : null;      /* CT: the new seat's country (sim/newseat.js, Moving the Seat): its lanes, square and wall in its own stone, the rest the guild's own */
  const R = (g && g.rooms) || {}, r = rankOf(g), c = hallCondition(g), vt = R.vault || 0, UX = QW + 10, UY = 2;
  const U = vaultDims(vt), W = UX + U.W + 2, H = Math.max(QH, UY + U.H + 2);
  const tiles = new Uint8Array(W*H), fk = new Uint8Array(W*H), wk = new Uint8Array(W*H), lit = new Uint8Array(W*H), block = new Uint8Array(W*H);
  const rooms = {}, props = [], deco = [], decals = [], objs = [], bld = [];
  const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : y*W + x;
  const open = (x, y, kind, light) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.FLOOR; fk[i] = kind; if (light !== false) lit[i] = 1; };
  const rect = (x0, y0, w, h, kind, light) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) open(x, y, kind, light); };
  /* (417, the user's rule "no environmental asset straight cut", his 21 Dec raid photos: the ward's muster field, drill
     ground and a lodging's marked-out plot read as bare rectangles) an earthen patch's rim worn into the grass round it:
     some rim cells grassed over, some grass just outside trodden bare */
  const rough = (x0, y0, w, h, k) => { for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++){ const out = x < x0 || y < y0 || x >= x0 + w || y >= y0 + h, rim = !out && (x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1), i = at(x, y); if (i < 0 || (!out && !rim)) continue;
      const q = hsh(x, y, k); if (rim && fk[i] === FK.sand && q < .4){ const ox = x === x0 ? x - 1 : x === x0 + w - 1 ? x + 1 : x, oy = y === y0 ? y - 1 : y === y0 + h - 1 ? y + 1 : y, a1 = at(ox, y), a2 = at(x, oy); if ((a1 < 0 || fk[a1] === FK.grass) && (a2 < 0 || fk[a2] === FK.grass)) fk[i] = FK.grass; }      /* (never where a lane or path comes in) */ else if (out && fk[i] === FK.grass && tiles[i] === T.FLOOR && q < .22) fk[i] = FK.sand; } };
  const wallAt = (x, y, kind) => { const i = at(x, y); if (i < 0) return; tiles[i] = T.VOID; wk[i] = kind; };
  // everything stands through the World Builder engine's placer (src/world/place.js) by its catalogue: what blocks, what
  // gives light. The fixtures of a building (pillars, the high seat, the gate's braziers) are part of it and stand where
  // they stand; furniture keeps clear of the ways in and the lanes (keep)
  const keep = new Set(), K = (x, y) => { const i = at(x, y); if (i >= 0) keep.add(i); };
  /* (place3) the room each cell is in, as the rooms are laid (the buildings before the open ground, as roomOf is filled at
     the end), for the atlas's rules: a piece never cuts its room in two, nor stands on its doorway */
  let RA = null, RAn = -1; const roomAt = i => { const n = Object.keys(rooms).length; if (n !== RAn){ RAn = n; RA = new Array(W*H).fill(null);
      const list = Object.entries(rooms).sort(([, a], [, b]) => ((a.grounds || ['court', 'yard', 'garden', 'gate'].includes(a.id)) ? 1 : 0) - ((b.grounds || ['court', 'yard', 'garden', 'gate'].includes(b.id)) ? 1 : 0));
      for (const [k, rm] of list) for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (x >= 0 && y >= 0 && x < W && y < H && RA[y*W + x] == null) RA[y*W + x] = k; }
    return RA[i]; };
  const USED = new Uint8Array(W*H), PL = placer({W, H, tiles, used: USED, block, keep, props, deco, decals, objs, view: 'hall', zone: HALL_RULES.on ? 'town' : null, roomAt, roomBox: k => rooms[k], ruleSoft: true});      // (soft: the hall's own rooms are laid by hand, to the user's word room by room; their breaches are fixed in the layout itself, never moved here, place3)
  const place = (type, x, y, extra) => PL.put(type, x, y, 0, {why: 'structure', extra});
  const put = (type, x, y, extra) => PL.put(type, x, y, 0, extra && extra.aim != null ? {face: extra.aim} : {extra});      /* (aim: the way it faces, where the wall nearest it is no guide, 424) */
  const putV = (type, x, y, v, o) => PL.put(type, x, y, v, o);
  const PQ = (type, x, y, o) => PL.put(type, x, y, (o && o.v) || 0, o || {}), freeQ = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && !keep.has(i) && !USED[i] && !block[i]; };      // (soldiers' quarters, iq-m5-334g)
  // the low walls' looks (cosmetic, the polish sweep, 30 Oct; view/propart.js lowWall): a broken wall's height at each
  // end comes from the cell boundary it shares with the next (two courses or three), so a run rises and falls as one
  // wall; a dip in the middle of some. The estate's wall is patched at rank E (some lengths mended, some still broken)
  // and mended from rank D. (A wall along y is the model turned a quarter: its start is the cell's far end.)
  const endHi = (x, y, vert) => hsh(x, y, vert ? 18 : 17) < .5;
  const lowV = (x, y, vert, broken) => faced(broken ? 8 + (endHi(x, vert ? y + 1 : y, vert) ? 1 : 0) + (endHi(vert ? x : x + 1, y, vert) ? 2 : 0) + (hsh(x, y, 15) < .3 ? 4 : 0)
    : ((vert ? y : x) + (vert ? 0 : 2)) % 4, vert ? 1 : 0);      /* (an unbroken wall's courses turn with the stone along it, never one piece copied on: iq-m5-336b) */
  // ---------------- the ground: meadow round the estate, grass inside, the lanes, the square
  rect(0, 0, QW, QH, FK.grass);
  const laneKind = LK ? LANE_FK[LK.lane] ?? FK.sand : CT && r >= 1 ? LANE_FK[CT.lane] ?? FK.sand : r >= 3 ? FK.cobble : FK.sand;
  for (const [x0, y0, w, h] of LANES) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++){
    // an overgrown estate: the old tracks show only in worn strips until the lanes are cleared (rank E)
    const worn = r >= 1 || smoothN(x, y, 2.2, 5) > .3 || x0 === GATE.x;      /* (in drifts of turf, not stripes: iq-m5-116) */ fk[at(x, y)] = worn ? (LK ? laneKind : x0 === GATE.x || y0 === PATH_Y ? (r >= 2 ? FK.cobble : FK.sand) : laneKind) : FK.grass; K(x, y); }
  for (let y = SQUARE.y; y < SQUARE.y + SQUARE.h; y++) for (let x = SQUARE.x; x < SQUARE.x + SQUARE.w; x++){ fk[at(x, y)] = LK ? LANE_FK[LK.square] ?? FK.flag : CT && r >= 1 ? LANE_FK[CT.square] ?? FK.flag : r >= 2 ? FK.flag : r >= 1 ? FK.sand : (smoothN(x, y, 2.4, 1) < .5 ? FK.sand : FK.grass); }
  // the way across the square is kept clear, round its centrepiece (a well from rank E, a fountain from rank A, drawn in
  // 3D on its real footprint so people walk round it)
  const CP = r >= 5 ? {id: 'fountain', x: SQUARE.x + 1, y: SQUARE.y + 5, w: 5, h: 5} : r >= 1 ? {id: 'well', x: GATE.x + 1, y: SQUARE.y + Math.floor(SQUARE.h/2), w: 1, h: 1} : null;
  const inCP = (x, y) => CP && x >= CP.x && x < CP.x + CP.w && y >= CP.y && y < CP.y + CP.h;
  for (let y = SQUARE.y; y < SQUARE.y + SQUARE.h; y++) for (let x = GATE.x; x < GATE.x + GATE.w; x++) if (!inCP(x, y)) K(x, y);
  // ---------------- the buildings: raised, being raised, or an old foundation
  const raise = (id, f, state, name, tier) => {
    const b = inner(f), wide = id === 'great', dc = f.door ? doorCells(f, wide) : [];      // (a wing joined to its room through their shared wall has no door of its own, iq-m5-336a)
    const B = {id, svc: f.svc, x: f.x, y: f.y, w: f.w, h: f.h, ix: b.x, iy: b.y, iw: b.w, ih: b.h, state, tier: tier || 0, doors: dc.map(q => q.slice()), name};
    bld.push(B);
    const floor = PLANKED.has(id) ? FK.plank : id === 'forge' || id === 'gatelodge' || id === 'stables' ? FK.sand : FK.flag;
    if (state === 'ruin'){
      // the foundation: low broken walls round the old floor, the way in where the door was, weeds and fallen stone inside
      rect(f.x, f.y, f.w, f.h, FK.grass);
      // the old floor shows in drifts where the turf has not taken it, more of it towards the middle (iq-m5-116; the audit:
      // "the ruin's checkerboard overgrowth": one cell paved, the next grass, was a board, not a ruin)
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++){ const mx = Math.abs((x + .5 - b.x)/b.w - .5)*2, my = Math.abs((y + .5 - b.y)/b.h - .5)*2;
        if (smoothN(x, y, 2.6, 3) + .32*(1 - Math.max(mx, my)) > .62) fk[at(x, y)] = floor === FK.plank ? FK.sand : floor; }
      const isDoor = (x, y) => dc.some(([dx, dy]) => dx === x && dy === y);
      for (let x = f.x; x < f.x + f.w; x++) for (const y of [f.y, f.y + f.h - 1]) if (!isDoor(x, y) && hsh(x, y, 4) < .7) putV('wall_lo', x, y, lowV(x, y, false, true), {why: 'structure'});
      for (let y = f.y + 1; y < f.y + f.h - 1; y++) for (const x of [f.x, f.x + f.w - 1]) if (!isDoor(x, y) && hsh(x, y, 4) < .7) putV('wall_lo', x, y, lowV(x, y, true, true), {why: 'structure'});
      for (const [fx, fy] of [[.2, .3], [.7, .7]]) put('f_rubble', b.x + Math.floor(b.w*fx), b.y + Math.floor(b.h*fy));
      for (const [fx, fy] of [[.4, .3], [.6, .6], [.25, .55], [.75, .2]]) decals.push({c: b.x + Math.floor(b.w*fx), r: b.y + Math.floor(b.h*fy), type: hsh(fx*10, fy*10, 5) < .5 ? 'd_crack' : 'd_moss'});
      for (const [x, y, sx, sy] of dc) K(x + sx, y + sy);
      return B; }
    // walls round it, the floor inside, the door open; the cells inside and outside the door kept clear
    for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++){ const edge = x === f.x || y === f.y || x === f.x + f.w - 1 || y === f.y + f.h - 1;
      if (edge) wallAt(x, y, id === 'great' && c <= 1 ? 2 : 1); else open(x, y, state === 'raising' ? FK.sand : floor); }
    for (const [x, y, sx, sy] of dc){ open(x, y, floor); K(x - sx, y - sy); K(x - 2*sx, y - 2*sy); K(x + sx, y + sy); K(x + 2*sx, y + 2*sy); }
    if (state === 'raising'){ put('f_scaffold', b.x + 1, b.y); put('f_woodpile', b.x + b.w - 2, b.y + b.h - 1); put('f_bucket', b.x + 1, b.y + b.h - 1); put('icrate', b.x + b.w - 1, b.y); put('f_rubble', b.x + Math.floor(b.w/2), b.y + 1); }
    return B; };
  /* what a room's tiers add outside it (iq-m5-336a, ROOM_GROW): its wings raised (in scaffolding while the tier they come
     with is being built) and joined to it through their shared wall, its yards fenced and dressed, its porch, steps and
     signs; its second door. Laid before its own furniture, so its doorways through the wall are kept clear */
  const growAdds = (...q) => growAddsF(...q);
  const annexes = [];
  function growAddsF(id, t, next, floor, B0, f0){ const G0 = ROOM_GROW[id]; if (!G0) return;
    if (G0.door2 && t >= G0.door2.t){ const s2 = G0.door2.side, bb = inner(f0); if (s2 === 'N'){ const dx = bb.x + Math.floor(bb.w/2) - 1; for (let k = 0; k < 2; k++){ const x = dx + k; open(x, f0.y, floor); B0.doors.push([x, f0.y, 0, -1]); K(x, f0.y - 1); K(x, f0.y - 2); K(x, f0.y + 1); K(x, f0.y + 2); } } }
    for (const a of G0.adds || []){ const up = a.t <= t, coming = !up && next === a.t; if (!up && !(coming && a.k === 'wing')) continue;
      if (a.k === 'wing'){ const fw = {x: a.x, y: a.y, w: a.w, h: a.h, door: a.door || null, svc: a.svc}, st = up ? 'built' : 'raising', BW = raise(a.id, fw, st, a.name, 1), bw = inner(fw);
        BW.annexOf = id; rooms[a.id] = {id: a.id, name: a.name, x: bw.x, y: bw.y, w: bw.w, h: bw.h, tier: 1, state: st, grounds: true, annex: id, door: a.door || null, foot: {x: a.x, y: a.y, w: a.w, h: a.h}}; BW.room = rooms[a.id];
        if (st === 'built') for (const [jx, jy] of a.join || []){ open(jx, jy, floor); K(jx, jy); for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const i = at(jx + ox, jy + oy); if (i >= 0 && tiles[i] === T.FLOOR) K(jx + ox, jy + oy); } BW.doors.push([jx, jy, 0, 0]); }
        if (st === 'built') for (const [px, py] of a.path || []){ open(px, py, FK.sand); K(px, py); }      /* (iq-m5-387: its doorway paved through to the yard's gate) */
        if (st === 'built') annexes.push([a, bw]); }
      else if (a.k === 'yard'){ for (let y = a.y; y < a.y + a.h; y++) for (let x = a.x; x < a.x + a.w; x++){ const i = at(x, y); if (i >= 0 && tiles[i] === T.FLOOR) fk[i] = a.fk === 'grass' ? FK.grass : a.fk === 'flag' ? FK.flag : a.fk === 'cobble' ? FK.cobble : FK.sand; }
        if (a.rows) for (let y = a.y + 1; y < a.y + a.h - 1; y += 2) for (let x = a.x + 1; x < a.x + a.w - 1; x++){ const i = at(x, y); if (i >= 0) fk[i] = FK.grass; }      // (an herb garden's beds between its sand walks)
        for (const [gx, gy] of a.gate || []) K(gx, gy);
        if (a.fence !== false) PL.ring({x: a.x, y: a.y, w: a.w, h: a.h}, a.fence || 'fence', a.gate || []);
        rooms[a.id] = {id: a.id, name: a.name, x: a.x + 1, y: a.y + 1, w: a.w - 2, h: a.h - 2, tier: 1, state: 'built', grounds: true, annex: id, yard: true};
        for (const [type, x, y, v] of a.dress || []) putV(type, x, y, v || 0, {}); }
      else if (a.k === 'prop') putV(a.type, a.x, a.y, a.v || 0, {why: 'structure'});
      else if (a.k === 'row') for (let k = 0; k < a.n; k++) putV(a.type, a.x + k*(a.dx || 0), a.y + k*(a.dy || 0), a.run ? faced((k === a.n - 1 ? 2 : 0) | ((a.run[k % a.run.length] & 3) << 2), 0) : a.v || 0, {why: 'structure'}); } }      /* (a.run: a row laid as one run, each piece told its place and what stands in it, iq-m5-336a) */
  // the rooms, each on its foundation (the great hall last: its ruin is its own)
  for (const [id, f0] of Object.entries(PLN)){
    if (id === 'great') continue;
    const f = f0 === PLAN.barracks ? Object.assign({svc: f0.svc}, growFoot('barracks', R[id] || 0)) : (!LK && growOf(id, R[id] || 0)) || f0;      // (the Barracks grows on its plot, iq-m5-334g; every room on its own, iq-m5-336a)
    const tier = R[id] || 0, busy = !!(g && g.project && g.project.room === id), state = tier > 0 ? 'built' : busy ? 'raising' : 'ruin';
    const B = raise(id, f, state, ROOMS[id].name, tier), b = inner(f);
    if (!LK && tier > 0){ const fl = PLANKED.has(id) ? FK.plank : id === 'forge' ? FK.sand : FK.flag; growAdds(id, tier, busy ? (g.project.tier || tier + 1) : 0, fl, B, f); }      // what each tier adds outside: a wing, a yard, a porch (iq-m5-336a)
    if (f0 === PLAN.barracks && !LK){ const dy = f.y + Math.floor(f.h/2) - 1; for (let y = f.y - 1; y <= dy + 1; y++){ fk[at(f.x - 1, y)] = r >= 3 ? FK.cobble : FK.sand; K(f.x - 1, y); } }      // (its path from the lane to its door, iq-m5-334g)
    rooms[id] = {id, name: ROOMS[id].name, x: b.x, y: b.y, w: b.w, h: b.h, tier, busy, max: maxTier(id), door: f.door, state, foot: {x: f.x, y: f.y, w: f.w, h: f.h}};
    // the treasure house's stairs down to the vault level (the old cellar steps, there even in the ruin), kept clear
    if (id === 'vault'){ const su = [b.x + b.w - 2, b.y + 1]; tiles[at(su[0], su[1])] = T.STAIRS; K(su[0], su[1]); K(su[0] - 1, su[1]); K(su[0], su[1] + 1); }
    if (tier > 0){ const qq = furnish(id, b, tier, LK ? lookPut(LK, id, b, put) : put, deco, decals, K, {P: PQ, free: freeQ}); if (qq && rooms[id]) rooms[id].quarters = qq; if (LK && id !== 'barracks') lookExtra(LK, id, b, put); if (busy){ put('f_scaffold', b.x + 1, b.y); put('f_bucket', b.x + 1, b.y + b.h - 1); } }
    B.room = rooms[id];
  }
  // ---------------- the trophy hall's gate (11 Dec, the user: "the trophy hall is also a place to defend no? it should have a
  // proper gate door and heavily armed guards"): its door iron-bound (view/buildart.js g_trophy), a brazier either side of it on
  // the lane, the guild's standards beyond them from tier II; the two door guards' cells beside the doorway kept clear
  // (view/hallmap.js trophyPost, s_tguard)
  { const TB = !LK && bld.find(B => B.id === 'trophy'), D = TB && TB.state === 'built' ? (TB.doors || []).filter(q => q[3] === 1) : [];
    if (D.length){ const x0 = Math.min(...D.map(q => q[0])), x1 = Math.max(...D.map(q => q[0])), y = D[0][1] + 1;
      K(x0 - 1, y); K(x1 + 1, y); place('brazier', x0 - 3, y); place('brazier', x1 + 3, y);
      if ((R.trophy || 0) >= 2){ place('f_standard', x0 - 5, y); place('f_standard', x1 + 5, y); } } }
  // ---------------- the great hall: nave and aisles between two rows of pillars, the dais across its head
  { const f = PLN.great, b = inner(f), LAx = b.x, GAL = 3, NAVx = LAx + GAL + 1, GW = b.w - 2*GAL - 2, RAx = NAVx + GW + 1, TrY = b.y, SY = b.y + 2, HB = b.y + b.h;
    const mid = NAVx + Math.floor(GW/2) - 1, hy = SY + Math.floor((HB - SY)/2);
    rooms.great = {id: 'great', name: 'Great hall', x: b.x, y: b.y, w: b.w, h: b.h, tier: 1, state: c === 0 ? 'ruin' : 'built', foot: {x: f.x, y: f.y, w: f.w, h: f.h}};
    if (c === 0){
      // the one standing corner: the north and west walls at the far corner still stand to the eaves; the rest is fallen
      // to a course or two, with gaps where the stones were carried off
      rect(f.x, f.y, f.w, f.h, FK.flag);
      for (let x = f.x; x < f.x + 10; x++) wallAt(x, f.y, 2);
      for (let y = f.y; y < f.y + 8; y++) wallAt(f.x, y, 2);
      const dc = doorCells(f, true), isDoor = (x, y) => dc.some(([dx, dy]) => dx === x && dy === y);
      const vdoor = TREASURE_BEHIND.on ? doorCells(PLN.vault).map(q => q[0]) : [];      /* (the gap where the treasure room's door comes through, RAID-HALL) */
      for (let x = f.x + 10; x < f.x + f.w; x++) if (hsh(x, f.y, 6) < .7 && !vdoor.includes(x)) putV('wall_lo', x, f.y, lowV(x, f.y, false, true), {why: 'structure'});
      for (let x = f.x; x < f.x + f.w; x++) if (!isDoor(x, f.y + f.h - 1) && hsh(x, f.y + f.h - 1, 6) < .6) putV('wall_lo', x, f.y + f.h - 1, lowV(x, f.y + f.h - 1, false, true), {why: 'structure'});
      for (let y = f.y + 8; y < f.y + f.h - 1; y++) if (hsh(f.x, y, 6) < .7) putV('wall_lo', f.x, y, lowV(f.x, y, true, true), {why: 'structure'});
      for (let y = f.y + 1; y < f.y + f.h - 1; y++) if (hsh(f.x + f.w - 1, y, 6) < .65) putV('wall_lo', f.x + f.w - 1, y, lowV(f.x + f.w - 1, y, true, true), {why: 'structure'});
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (smoothN(x, y, 2.4, 7) < .35) fk[at(x, y)] = FK.grass;
      for (const [x, y, sx, sy] of dc){ K(x + sx, y + sy); }
      // the founders' camp in the corner: a fire, bedrolls round it, firewood and a bucket
      place('campfire', b.x + 3, b.y + 3, {light: 1});
      for (const [dx, dy] of [[1, 1], [5, 2], [1, 5], [4, 5]]) put('f_bedroll', b.x + dx, b.y + dy);
      put('f_woodpile', b.x, b.y); put('f_bucket', b.x + 6, b.y + 4); put('f_brokentable', mid + 4, SY + 5); put('f_crate_broken', mid + 3, hy + 3);
      // the pillars: every other one fallen
      for (let y = SY + 1, k = 0; y < HB - 1; y += 2, k++) for (const x of [LAx + GAL, RAx - 1]) place(k % 2 ? 'f_rubble' : 'ipillar', x, y);
      for (const [fx, fy] of [[.85, .3], [.7, .7], [.15, .85]]) put('f_rubble', b.x + Math.floor(b.w*fx), b.y + Math.floor(b.h*fy));
      for (let k = 0; k < 24; k++){ const x = b.x + ((k*7 + 3) % b.w), y = b.y + ((k*5 + 1) % b.h); decals.push({c: x, r: y, type: ['d_crack', 'd_moss', 'd_weeds', 'd_rubble'][k % 4]}); }
      bld.push({id: 'great', svc: f.svc, x: f.x, y: f.y, w: f.w, h: f.h, state: 'ruin', tier: 0, doors: [], name: 'Great hall', room: rooms.great});
    } else {
      const B = raise('great', f, 'built', 'Great hall', c); B.room = rooms.great; if (c <= 2) B.cond = 'worn';
      if (!LK) growAddsF('great', c, 0, FK.flag, B, f);      // its steps, and its aisles at V (iq-m5-336a)
      for (let y = SY + 1; y < HB - 1; y += 2) for (const x of [LAx + GAL, RAx - 1]) if (!(x === LAx + GAL && inNook(y, hy))) place(LK && LK.sq ? 'carvedpost' : 'ipillar', x, y);      /* (none in the hearth's nook, 414) */      /* (a hold's carved timber posts, never a southern stone pillar, R8) */
      const HL = LK && LK.hall;      /* (each country's own great hall: its floor, its runner or none, rushes, a hearth line; R8, the main session's note of 1 Dec) */
      if (HL && LANE_FK[HL.floor] != null) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) fk[at(x, y)] = LANE_FK[HL.floor];
      for (let y = SY; y < HB; y++){ if (c >= 2 && LK && (LK.sq || HL && HL.straw)){ if ((y - SY) % 2 === 0) decals.push({c: mid + ((y >> 1) & 1), r: y, type: 'd_straw'}); }      /* (a hold's spine strewn with rushes, never a southern runner, R8) */
        else if (c >= 2 && !(LK && (LK.tables === 'trade' || HL && !HL.rug))) decals.push({c: mid, r: y, type: 'd_runner'}, {c: mid + 1, r: y, type: 'd_runner'}); K(mid, y); K(mid + 1, y); }
      if (LK){ const hd0 = LK.head, at0 = hd0 === 'longhearth' ? [mid - 1, TrY + 2] : hd0 === 'gloryseat' ? [mid, TrY] : [mid, TrY + 1]; if (!PL.put(hd0, at0[0], at0[1], 0, {why: 'structure'})) place('f_table', mid, TrY + 1); }      // the head of their hall by what they value (iq-m5-276)
      else if (c >= 3) place('f_throne', mid, TrY + 1); else place('f_table', mid, TrY + 1);
      if (c >= 3){ put('f_standard', mid - 2, TrY); put('f_standard', mid + 3, TrY); }
      if (c >= 2){ put('brazier', mid - 1, TrY); put('brazier', mid + 2, TrY); }
      /* the tables (iq-m5-348; the user, 29 Nov: "the main hall gets full too quickly"): rows of two-cell tables with a bench
         down either side, every third row from below the high table to two rows short of the door, the cross aisle between
         the hearths left open; the columns either side of the nave's runner, then a second pair beside them; as many as
         the guild's beds want, so its seats keep ahead of the roster as it grows (HALL_SEATS), the whole hall at the top */
      const rows = []; for (let y = SY + (LK ? 2 : 4); y <= HB - 4; y += 3) rows.push(y);      /* (ours: a clear walk of two rows below the high table and the family's side table before the first long table; the user, 29 Nov) */
      const cols = [[mid - 3, mid + 4], [mid - 7, mid + 8]].filter(([a, b2]) => a - 1 >= NAVx && b2 + 1 <= NAVx + GW - 1), blocks = [];
      for (const pr of cols) for (const y of rows) for (const x of pr) blocks.push([x, y]);
      const nb = LK ? rows.length*2 :      /* (a rival's hall seats its whole hall from condition II, never a bare floor, R8) */ Math.min(blocks.length, c === 1 ? 4 : Infinity, 2*Math.ceil(hallSeats(g)/(2*HALL_SEATS.per)));
      if (LK && LK.tables !== 'rows') hallTables(LK.tables, mid, SY, HB, put);      // their own way of sitting at table (iq-m5-276)
      if (LK && (LK.sq || LK.hall && LK.hall.hearth)) for (let y = SY + 4; y < HB - 3; y += 5) PL.put('firepit', mid, y, 0, {why: 'structure', light: 1});      /* (a hearth line of fire pits down a hold's spine, R8) */
      if (LK && LK.tables === 'trade'){      /* (a busy merchants' trading floor, R8 (the user, 1 Dec: "abysmal and empty"): the ledgers, coin boxes and lamps by the counting table at the head, a row of scale stations with sacks waiting, the nave filled with stacks of bales, crates and barrels in blocks with aisles between and the middle way clear, shelves of samples down one gallery and barrels down the other, the loading floor by the door with its cart, the ore and the star-glass) */
        put('tallyboard', mid - 5, TrY + 1) || put('f_desk', mid - 2, TrY + 1); put('tallyboard', mid + 3, TrY + 1) || put('f_desk', mid + 3, TrY + 1);      /* (whole pieces, never a pile of one-cell crates: the user, 1 Dec) */
        put('weighbeam', mid - 7, SY + 3); put('weighbeam', mid + 5, SY + 3);
        const LOT = ['balelot', 'cratepallet', 'balelot', 'orebin'];
        for (let y = SY + 6, j = 0; y <= HB - 6; y += 3, j++) for (const [x0, x1] of [[NAVx, mid - 3], [mid + 3, NAVx + GW - 1]]) for (let x = x0, k = 0; x + 1 <= x1; x += 3, k++){
          const t = LOT[(j + k + (x > mid ? 2 : 0)) % LOT.length]; if (!put(t, x, y)) put('tradebales', x, y); }
        for (let y = SY + 2; y < HB - 2; y += 2){ put('goodsshelf', LAx, y); put('barrelstack', RAx + GAL - 1, y); }
        put('orebin', mid - 6, HB - 3); put('starshard', mid - 3, HB - 3); put('f_cart', mid + 4, HB - 3); put('cratepallet', mid + 6, HB - 4); }
      else if (LK && LK.extra && LK.extra.great){ const at = [[mid - 2, TrY], [mid + 3, TrY], [mid - 3, TrY + 1], [mid + 4, TrY + 1], [LAx + 1, SY + 1], [RAx + GAL - 2, SY + 1], [LAx + 1, HB - 3], [RAx + GAL - 2, HB - 3]];      /* (its ways' and its country's own pieces about the head of the hall, R8: lookExtra never reached the great hall) */
        LK.extra.great.forEach((type, i) => { for (let k = 0; k < at.length; k++){ const [x, y] = at[(i + k) % at.length]; if (put(type, x, y)) { at.splice((i + k) % at.length, 1); break; } } }); }
      else blocks.slice(0, nb).forEach(([x, y]) => { put('f_table', x, y); put('f_table', x, y + 1); put('f_bench', x - 1, y); put('f_bench', x - 1, y + 1); put('f_bench', x + 1, y); put('f_bench', x + 1, y + 1); });
      if (c === 1){ place('campfire', b.x + 3, b.y + 3, {light: 1}); put('f_woodpile', b.x, b.y); put('f_crate_broken', mid + 4, HB - 3); }
      put('f_hearth', LAx, hy); if (c >= 2) put('f_hearth', RAx + GAL - 1, hy);
      if (c >= 3) for (const y of [SY + 2, HB - 3]){ const st = LK && LK.sq ? 'figurepost' : 'statue'; put(st, LAx, y); put(st, RAx + GAL - 1, y); }
      if (c >= 4) for (const y of [SY + 5, HB - 6]){ put('f_planter', LAx, y); put('f_planter', RAx + GAL - 1, y); }
      if (c >= 3){ put('f_standard', b.x, TrY); put('f_standard', b.x + b.w - 1, TrY); }
      if (c >= 2) put('f_kegs', b.x + 1, TrY + 1);
      for (let k = 0; k < (5 - c)*4; k++){ const x = b.x + ((k*7 + 3) % b.w), y = b.y + ((k*5 + 1) % b.h); decals.push({c: x, r: y, type: ['d_crack', 'd_moss', 'd_straw'][k % 3]}); }
      for (let x = b.x + 1, k = 0; x < b.x + b.w - 1; x += 3, k++) deco.push({c: x, r: f.y, face: 'L', type: c === 1 ? (k % 3 ? 'itorch' : 'web_l') : k % 2 ? (c >= 3 ? 'itapestry_l' : 'ibanner_l') : 'itorch'});
      for (let y = b.y + 1, k = 0; y < b.y + b.h - 1; y += 3, k++) deco.push({c: f.x, r: y, face: 'R', type: k % 2 ? 'itorch' : c >= 3 ? 'itapestry_r' : 'ibanner_r'});
    } }
  // RAID-HALL: the treasure room's door opened again through the great hall's back wall (raised after it), the way kept clear either side
  if (TREASURE_BEHIND.on){ const VB = bld.find(B => B.id === 'vault'), GB = bld.find(B => B.id === 'great');
    if (VB && GB && GB.state !== 'ruin' && VB.state !== 'ruin') for (const [x, y] of VB.doors){ open(x, y, FK.flag); open(x, y + 1, FK.flag); K(x, y); K(x, y - 1); K(x, y + 1); K(x, y + 2); GB.doors.push([x, y + 1, 0, -1]); } }
  // the wings' own furniture, laid once their rooms' are (iq-m5-336a)
  for (const [a, bw] of annexes) furnishAnnex(a, bw, put, putV, deco, decals);
  // ---------------- the estate's other buildings, raised with rank (the household lodge with the hall's restoration)
  const stage = hallStage(g);
  const famOn = !LK && familyHome(g);      // the Master Emeritus and his family at home (iq-m5-321, sim/alastair.js)
  for (const [id, f0] of Object.entries(GROUNDS_B)){
    const f = id === 'lodge' && !LK ? lodgeFoot(stage) : f0;      // (the lodge grows with the seat, its loft big enough for everyone who sleeps there, iq-m5-336a)
    const up = f.stage ? stage >= f.stage : r >= f.rank, B = raise(id, f, up ? 'built' : 'ruin', f.name, up ? (f.stage ? stage : 1) : 0), b = inner(f);
    rooms[id] = {id, name: f.name, x: b.x, y: b.y, w: b.w, h: b.h, tier: up ? 1 : 0, state: up ? 'built' : 'ruin', grounds: true, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms[id];
    if (!up) continue;
    if (id === 'gatelodge'){      /* (12 Dec, the user: "the gate lodge to be redesigned to have an armaments wall for realism and then a small proper sitting area for guards that are not on shift but resting"): along the back wall by the door the watch's arms, a shield rack, the halberds, swords and spears racked, a harness on its stand, the whetstone and its water butt; across the room at the west end the off-watch's corner, the fire with a wing chair and a bench to it, a table for dice with its stools and a settle. No beds: the guards sleep in the barracks (iq-m5-370) */
      const X = b.x, Y = b.y, E = b.x + b.w - 1, S = b.y + b.h - 1;
      putV('shieldrack', E, Y, 0, {}); putV('polerack', E - 1, Y, 0, {}); putV('weaponrack', E - 2, Y, 0, {}); putV('weaponrack', E - 3, Y, 1, {}); putV('armourstand', E - 4, Y, 0, {});
      put('grindstone', E - 1, S); put('f_barrels', E, S); putV('gearchest', E - 3, S, 2, {});
      put('f_hearth', X, Y, {light: 'hearth'}); putV('firebench', X + 1, Y, faced(1, 1), {}); putV('hearthchair', X, Y + 1, faced(0, 0), {});
      put('f_table', X + 3, Y + 2); put('f_stool', X + 2, Y + 2); put('f_stool', X + 4, Y + 2); putV('armchair', X + 2, S, faced(0, 0), {}); putV('hisettle', X, S, faced(0, 0), {}); }
    if (id === 'stables'){ for (let x = b.x; x < b.x + b.w; x += 2) put('f_hay', x, b.y); put('f_bucket', b.x + b.w - 1, b.y + b.h - 1); deco.push({c: b.x + 2, r: f.y, face: 'L', type: 'itorch'}); }
    if (id === 'lodge'){
      // the household's lodge (iq-m5-336a; the user, 26 Nov: "there are beds in the living area", "can we expand the space they
      // have more living space below? they are people too"): a home a little roomier with each stage of the seat, on its own
      // plot in the meadow; the sleeping loft along the back on its posts with a pallet for every helper the lodge houses and
      // two spare (LODGE_BEDS), their chests and crocks under it; below, a lived-in common room (the hearth with its settle,
      // wing chair and bench, a rug, the table and its benches, the dresser, a wash corner, a corner of their own with the
      // spinning wheel, a mending basket and their shelf), at the seat of the guild a kitchen behind a partition. The staff
      // of the Quarter sleep in their own rooms over their work (view/hallmap.js sleepJob)
      const st0 = Math.min(3, stage), hhN = (((g.realm || {}).household || {}).list || []).length;
      rooms[id].loft = layLoft(b, Math.min(LODGE_BEDS[st0], LODGE_SEEN) + (st0 >= 2 ? 0 : 2), {put, putV, K, side: 'N', keepEast: 2, rows: LODGE_ROWS[st0], doorRows: (B.doors || []).map(q => q[1])});
      const ly = b.y + rooms[id].loft.h, X1 = b.x + b.w - 1, Y1 = b.y + b.h - 1, big = st0 >= 3, CX = big ? b.x + 13 : X1;      // (CX: the common room's east edge)
      for (let x = b.x + 2; x < b.x + b.w - 1; x++) K(x, ly); K(b.x + 1, ly + 1); K(b.x + 2, ly + 1); K(b.x + 1, ly + 2);      // (the walk under the loft's edge and the ladder's foot)
      const rug = (x0, y0, w0, h0) => { for (let y = y0; y < y0 + h0; y++) for (let x = x0; x < x0 + w0; x++) decals.push({c: x, r: y, type: 'd_rug'}); };
      // the hearth: the wing chair and the bench turned to it, a rug before it
      put('f_hearth', b.x, ly + 3, {light: 'hearth'}); putV('hearthchair', b.x + 1, ly + 4, faced(1, 1), {}); putV('firebench', b.x + 2, ly + 2, faced(0, 1), {}); if (big) putV('hisettle', b.x + 3, ly + 3, faced(2, 1), {});
      rug(b.x + 1, ly + 2, 1, 3);
      // the table and its benches, the chair at its head
      { const tx = b.x + (big ? 6 : 5), ty = big ? ly + 6 : ly + 2, n = big ? 2 : 1;      /* (the small lodge's table a row nearer the loft: the walk along the front kept open to the corners, iq-m5-336b) */ for (let k = 0; k < n; k++){ putV('trestleboard', tx + 2*k, ty, faced(k + 2, 0), {}); putV('trestlebench', tx + 2*k, ty - 1, faced(1, 2), {}); putV('trestlebench', tx + 2*k, ty + 1, faced(0, 0), {}); }
        putV('armchair', tx + 2*n, ty, faced(1, 1), {}); if (big) putV('armchair', tx - 1, ty, faced(2, 3), {}); }
      // the dresser, the wash corner, their own corner
      putV('dresser', b.x, Y1 - (big ? 3 : 0), faced(0, 3), {}); putV('washstand', b.x + 1, Y1, faced(0, 0), {}); put('f_bucket', b.x + 2, Y1);      /* (the wash corner against the dresser: no cell shut in between them, iq-m5-336b) */
      { const ox = big ? CX - 3 : b.x + 7, oy = big ? ly + 1 : Y1 - 1; putV('spinwheel', ox, oy, 0, {}); putV('baskets', ox + 1, oy + 1, 0, {}); putV('dresser', big ? CX : X1, oy, faced(0, 1), {}); putV('gearchest', ox + 2, big ? oy + 2 : Y1, faced(0, 0), {}); rug(ox, oy, 2, 2); }
      put('f_barrels', big ? b.x + 4 : b.x + 5, Y1);
      if (big){ putV('loom', b.x + 7, ly + 2, faced(0, 0), {}); putV('armchair', b.x + 9, ly + 3, faced(3, 1), {}); putV('baskets', b.x + 9, ly + 4, 1, {});      /* (place3: the baskets beside the chair, not before its face) */ rug(b.x + 6, ly + 5, 6, 3); }      // (a loom and its chair by the window, the long rug under the table)
      if (big){
        // the second fireside by the partition: a settle and two chairs round a rug, the brazier's warmth between them;
        // the household's chests along the front wall, a mending basket and a footstool by them (no great bare floor)
        putV('hisettle', CX - 1, ly + 8, faced(3, 2), {}); putV('armchair', CX - 3, ly + 7, faced(1, 1), {}); putV('hearthchair', CX, ly + 9, faced(0, 1), {});      /* (across the brazier from the settle, never shutting the front corner in, iq-m5-336b) */ rug(CX - 2, ly + 7, 2, 3);
        put('f_brazier_stone', CX - 2, ly + 8, {light: 'hearth'}); putV('baskets', CX, ly + 7, 2, {});
        for (const x of [b.x + 6, b.x + 8]) putV('gearchest', x, Y1, faced(0, 0), {}); put('f_stool', b.x + 7, Y1);
        put('f_table', CX - 2, ly + 4); putV('chair', CX - 1, ly + 4, faced(2, 1), {}); putV('chair', CX - 2, ly + 3, faced(0, 2), {}); putV('pot', CX, ly + 3, 2, {});      /* (place3: the chair turned to its table; it faced the baskets behind it) */ rug(CX - 3, ly + 3, 3, 3);      // (a small table for cards and mending by the partition)
        putV('washline', CX + 3, Y1 - 2, 0, {}); }      // (the household's washing hung by the kitchen's warmth)
      if (big){
        // the kitchen behind a partition with a doorway: its range on the east wall, the pot, the bread table, kegs, a stool
        // and its own table, sacks and the woodstack (the lodge's back door opens into it)
        for (let y = ly + 1; y <= Y1; y++) if (y !== ly + 5 && y !== ly + 6) wallAt(CX + 1, y, 1);
        K(CX, ly + 5); K(CX, ly + 6); K(CX + 2, ly + 5); K(CX + 2, ly + 6);
        put('f_hearth', X1, ly + 8, {light: 'hearth'}); putV('cookpot', X1 - 1, ly + 8, 0, {}); putV('breadtable', CX + 2, Y1, faced(0, 0), {}); put('f_kegs', X1, Y1); putV('woodstack', X1, ly + 6, faced(0, 1), {});
        put('f_table', CX + 4, ly + 4); put('f_stool', CX + 3, ly + 4); put('f_stool', CX + 5, ly + 4); putV('herbtable', CX + 2, ly + 1, faced(0, 0), {}); put('f_sacks', CX + 4, Y1); }
      void hhN; }
    if (id === 'guest'){ put('f_bunk', b.x, b.y); put('f_bunk', b.x + 2, b.y); put('f_table', b.x + 1, b.y + b.h - 2); putV('armchair', b.x + 2, b.y + b.h - 2, faced(2, 1), {}); putV('hearthchair', b.x, b.y + b.h - 1, faced(3, 2), {});      /* (a guest's armchair at the table and a wing chair, iq-m5-336a) */ deco.push({c: b.x + 1, r: f.y, face: 'L', type: 'itorch'}); }
  }
  // ---------------- the Treasury's new wings (sim/wings.js): open meadow until paid for, scaffolding while raised
  // ---------------- the Garrison Ward (iq-m5-218, G4): its wall and gate, the lane in, the mess, the muster field, the
  // drill ground and the well, and the four lodgings on their plots (bare levelled ground marked out until raised)
  if (wardOn(g) && !LK){      /* (another guild's hall has no Garrison Ward of ours, iq-m5-276) */
    const wx0 = WARD.x - 1, wy0 = WARD.y - 1, wx1 = WARD.x + WARD.w, wy1 = WARD.y + WARD.h, gate = y => y >= WARD_GATE.y && y < WARD_GATE.y + WARD_GATE.h;
    rect(WARD.x, WARD.y, WARD.w, WARD.h, FK.grass);
    // the lane from the road out of the estate's gate east to the ward's gate, and on through it to the muster field
    for (let y = WARD_GATE.y; y < WARD_GATE.y + WARD_GATE.h; y++){ for (let x = GATE.x + GATE.w; x < MUSTER.x; x++){ fk[at(x, y)] = r >= 3 ? FK.cobble : FK.sand; K(x, y); } }
    for (let y = MUSTER.y; y < MUSTER.y + MUSTER.h; y++) for (let x = MUSTER.x; x < MUSTER.x + MUSTER.w; x++) fk[at(x, y)] = FK.sand;
    for (let y = DRILL.y; y < DRILL.y + DRILL.h; y++) for (let x = DRILL.x; x < DRILL.x + DRILL.w; x++) fk[at(x, y)] = FK.sand;
    rough(MUSTER.x, MUSTER.y, MUSTER.w, MUSTER.h, 71); rough(DRILL.x, DRILL.y, DRILL.w, DRILL.h, 72);
    // the ward's low wall, whole (new work), posts every eight; the gate's two braziers and the guild's standards
    // the ward's gate (iq-m5-377, the user: "enemies could just rush in"): a tower either side of the lane, the main gate's own
    // pieces turned to face the lane, the wall stopping at them; its two guards keep it day and night (view/hallmap.js s_wguard)
    const twr = y => (y >= WARD_GATE.y - 3 && y < WARD_GATE.y) || (y >= WARD_GATE.y + WARD_GATE.h && y < WARD_GATE.y + WARD_GATE.h + 3);
    putV('tower', wx0 - 2, WARD_GATE.y - 3, 2, {why: 'structure'}); putV('tower', wx0 - 2, WARD_GATE.y + WARD_GATE.h, 2, {why: 'structure'});
    for (let x = wx0; x <= wx1; x++) for (const y of [wy0, wy1]) putV((x - wx0) % 8 === 0 ? 'wall_post' : 'wall_lo', x, y, (x - wx0) % 8 === 0 ? 0 : lowV(x, y, false, false), {why: 'structure'});
    for (let y = wy0 + 1; y < wy1; y++){ putV((y - wy0) % 8 === 0 ? 'wall_post' : 'wall_lo', wx1, y, (y - wy0) % 8 === 0 ? 4 : lowV(wx1, y, true, false), {why: 'structure'}); if (!gate(y) && !twr(y)) putV('wall_lo', wx0, y, lowV(wx0, y, true, false), {why: 'structure'}); }
    place('brazier', wx0 + 1, WARD_GATE.y - 1); place('brazier', wx0 + 1, WARD_GATE.y + WARD_GATE.h);
    if (r >= 3){ place('f_standard', wx0 - 3, WARD_GATE.y - 1); place('f_standard', wx0 - 3, WARD_GATE.y + WARD_GATE.h); }
    rooms.ward = {id: 'ward', name: 'Garrison Ward', x: WARD.x, y: WARD.y, w: WARD.w, h: WARD.h, tier: 1, grounds: true};
    rooms.muster = {id: 'muster', name: 'Muster field', x: MUSTER.x, y: MUSTER.y, w: MUSTER.w, h: MUSTER.h, tier: 1, grounds: true};
    put('f_standard', MUSTER.x + Math.floor(MUSTER.w/2), MUSTER.y);      // the muster post: the guild's standard squads form up by
    put('f_well', MUSTER.x - 1, MUSTER.y + MUSTER.h + 1); put('f_bucket', MUSTER.x, MUSTER.y + MUSTER.h + 1);
    for (const [id, f0] of Object.entries(WARD_B)){
      const lod = id !== 'mess', f = lod ? Object.assign({svc: f0.svc}, growFoot(id, R[id] || 0)) : f0, t = lod ? (R[id] || 0) : 1 + ['bunkhouse', 'captains', 'longbarracks', 'keep'].filter(q => (R[q] || 0) > 0).length, busy = lod && !!(g && g.project && g.project.room === id), name = lod ? ROOMS[id].name : f.name, b = inner(f);
      const state = t > 0 ? 'built' : busy ? 'raising' : 'plot', max = lod ? maxTier(id) : 1;
      if (state === 'plot'){
        // a plot laid out: levelled earth, the footings marked by a stake at each corner (the lodging not raised yet)
        rect(f.x, f.y, f.w, f.h, FK.sand); rough(f.x, f.y, f.w, f.h, 73); for (const [x, y] of [[f.x, f.y], [f.x + f.w - 1, f.y], [f.x, f.y + f.h - 1], [f.x + f.w - 1, f.y + f.h - 1]]) put('setline', x, y);
        rooms[id] = {id, name, x: b.x, y: b.y, w: b.w, h: b.h, tier: 0, max, state: 'plot', grounds: true, ward: true, foot: {x: f.x, y: f.y, w: f.w, h: f.h}};
        bld.push({id, svc: f.svc, x: f.x, y: f.y, w: f.w, h: f.h, ix: b.x, iy: b.y, iw: b.w, ih: b.h, state: 'plot', tier: 0, doors: [], name, room: rooms[id]}); continue; }
      const B = raise(id, f, state, name, t);
      rooms[id] = {id, name, x: b.x, y: b.y, w: b.w, h: b.h, tier: t, busy, max, door: f.door, state, ward: true, lodging: lod, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms[id];
      if (state === 'built') rooms[id].quarters = furnishWard(id, b, t, PQ, deco, lod ? BEDS_OF(id, t) : 0, freeQ, (x, y) => wallAt(x, y, 1), decals) || null; }
    // the muster field's lamps and the drill ground's dummies once every doorway is kept (never in a doorway's way)
    for (const [x, y] of [[MUSTER.x, MUSTER.y], [MUSTER.x + MUSTER.w - 1, MUSTER.y], [MUSTER.x, MUSTER.y + MUSTER.h - 1], [MUSTER.x + MUSTER.w - 1, MUSTER.y + MUSTER.h - 1]]) if (!keep.has(at(x, y))) put('f_lamp', x, y, {light: 'lamp'});      // (never in a doorway's way)
    for (let k = 0; k < 3; k++){ const x = DRILL.x + 2*k; if (!keep.has(at(x, DRILL.y + 1))) PL.put('f_dummy', x, DRILL.y + 1, 0, {why: 'drillground'}); } put('f_rack', DRILL.x + DRILL.w - 1, DRILL.y);
  }
  // ---------------- the Dormer House (12 Dec, DORMER): its plot marked out once rank D opens it, then raised tier by tier
  // for gold and furnished as the ward's lodgings are (two rows of bunks, layQuarters); its door's way to the lane is
  // joined with the others' (joinWays). The plot's ground trodden ragged at its edge, never cut straight (the player's rule)
  if (!LK){ const id = 'dormer', t = R[id] || 0, busy = !!(g && g.project && g.project.room === id);
    if (t > 0 || busy || tierOpen(g, id, 1)){ const f = Object.assign({svc: 'g_dormer'}, growFoot(id, t)), b = inner(f), name = ROOMS[id].name, max = maxTier(id), state = t > 0 ? 'built' : busy ? 'raising' : 'plot';
      if (state === 'plot'){
        // levelled earth, its edge in drifts into the grass round it; a stake at each corner of the footings
        for (let y = f.y - 1; y <= f.y + f.h; y++) for (let x = f.x - 1; x <= f.x + f.w; x++){ const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || keep.has(i) || fk[i] !== FK.grass) continue;
          const rim = x < f.x || y < f.y || x >= f.x + f.w || y >= f.y + f.h, edge = x === f.x || y === f.y || x === f.x + f.w - 1 || y === f.y + f.h - 1, n = smoothN(x, y, 1.7, 23);
          if (rim ? n > .68 : !edge || n > .3) fk[i] = FK.sand; }
        for (const [x, y] of [[f.x, f.y], [f.x + f.w - 1, f.y], [f.x, f.y + f.h - 1], [f.x + f.w - 1, f.y + f.h - 1]]) put('setline', x, y);
        rooms[id] = {id, name, x: b.x, y: b.y, w: b.w, h: b.h, tier: 0, max, state: 'plot', grounds: true, foot: {x: f.x, y: f.y, w: f.w, h: f.h}};
        bld.push({id, svc: f.svc, x: f.x, y: f.y, w: f.w, h: f.h, ix: b.x, iy: b.y, iw: b.w, ih: b.h, state: 'plot', tier: 0, doors: [], name, room: rooms[id]}); }
      else { const B = raise(id, f, state, name, t);
        rooms[id] = {id, name, x: b.x, y: b.y, w: b.w, h: b.h, tier: t, busy, max, door: f.door, state, lodging: true, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms[id];
        if (state === 'built') rooms[id].quarters = furnishWard(id, b, t, PQ, deco, BEDS_OF(id, t), freeQ, (x, y) => wallAt(x, y, 1), decals) || null; } } }
  for (const [id, f] of Object.entries(WINGS_B)){
    const st = wingState(g, id); if (!st) continue;
    const B = raise(id, f, st, f.name, 1), b = inner(f);
    rooms[id] = {id, name: f.name, x: b.x, y: b.y, w: b.w, h: b.h, tier: st === 'built' ? 1 : 0, state: st, grounds: true, wing: true, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms[id];
    if (st === 'built') furnishWing(id, b, put, deco); }
  // ---------------- the Master Emeritus's house (iq-m5-321, sim/alastair.js): raised when the family comes home (the great
  // hall restored); since iq-m5-336j inside the wall (the user: the house "should be inside the grounds too"), in the east
  // grounds in a walled garden of its own (EM_GARDEN), its gate onto the east lane (EM_GATE), a flagged path from the gate to
  // the house's door to the south (PATH), the sergeant at the door (DOOR_POST). The king-sized four-poster in two halves
  // against its west wall, Jovane's bed along the north, a hearth; the rest of its furniture is the view's (view/hallrooms.js
  // FURNISH quarters). Only the family and their man go in (view/hallmap.js)
  if (famOn){ const f = QUARTERS, B = raise('quarters', f, 'built', f.name, 1), b = inner(f), Gd = EM_GARDEN, gx1 = Gd.x + Gd.w - 1, gy1 = Gd.y + Gd.h - 1;
    rooms.quarters = {id: 'quarters', name: f.name, x: b.x, y: b.y, w: b.w, h: b.h, tier: 1, state: 'built', grounds: true, private: true, door: f.door, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms.quarters;
    rooms.emgarden = {id: 'emgarden', name: 'The Master Emeritus\'s garden', x: Gd.x + 1, y: Gd.y + 1, w: Gd.w - 2, h: Gd.h - 2, tier: 1, state: 'built', grounds: true};
    put('f_bunk', b.x, b.y + 1, {m3: 'kingbed', m3v: 0, m3dir: [1, 0]}); put('f_bunk', b.x, b.y + 2, {m3: 'kingbed', m3v: 1, m3dir: [1, 0]}); put('f_cot', b.x + 5, b.y, {m3: 'childbed', m3v: 0});
    put('f_hearth', b.x, b.y + 6, {light: 'hearth'}); deco.push({c: b.x + 3, r: f.y, face: 'L', type: 'itorch'}, {c: f.x, r: b.y + 4, face: 'R', type: 'itorch'});
    // the garden's own low wall, whole and new (posts at its corners and either side of its gate), the gate onto the lane
    const SG = ESTATE_FRONT.gate, gate = (x, y) => x === EM_GATE.x && y >= EM_GATE.y && y < EM_GATE.y + EM_GATE.h || y === SG.y && x >= SG.x && x < SG.x + SG.w, post = (x, y) => (x === Gd.x || x === gx1) && (y === Gd.y || y === gy1) || x === EM_GATE.x && (y === EM_GATE.y - 1 || y === EM_GATE.y + EM_GATE.h) || y === SG.y && (x === SG.x - 1 || x === SG.x + SG.w);      /* (the front gate in the south wall, 11 Dec, the estate) */
    for (let x = Gd.x; x <= gx1; x++) for (const y of [Gd.y, gy1]) if (!gate(x, y)) putV(post(x, y) ? 'wall_post' : 'wall_lo', x, y, post(x, y) ? 0 : lowV(x, y, false, false), {why: 'structure'});
    for (let y = Gd.y + 1; y < gy1; y++) for (const x of [Gd.x, gx1]) if (!gate(x, y)) putV(post(x, y) ? 'wall_post' : 'wall_lo', x, y, post(x, y) ? 4 : lowV(x, y, true, false), {why: 'structure'});
    for (const [x0, y0, w, h] of EM_PATH) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++){ fk[at(x, y)] = FK.flag; K(x, y); }
    for (let y = EM_GATE.y; y < EM_GATE.y + EM_GATE.h; y++){ fk[at(EM_GATE.x, y)] = FK.flag; K(EM_GATE.x, y); K(EM_GATE.x - 1, y); K(EM_GATE.x + 1, y); }
    // the garden: fruit and blossom trees in its corners, beds of flowers along the path and before the house, a bench under
    // a tree, a clipped yew or two; the lamps at the gate and by the door
    put('f_lamp', EM_GATE.x - 1, EM_GATE.y - 1, {light: 'lamp'}); put('f_lamp', b.x + Math.floor(b.w/2) + 2, f.y + f.h, {light: 'lamp'});
    for (const [type, x, y, v] of [['fruittree', Gd.x + 2, Gd.y + 2, 0], ['blossomtree', gx1 - 2, Gd.y + 2, 0], ['fruittree', Gd.x + 2, gy1 - 3, 1], ['blossomtree', gx1 - 3, gy1 - 1, 1],
      ['topiary', f.x - 2, f.y + 3, 0], ['topiary', f.x + f.w + 1, f.y + 3, 0], ['f_bench', gx1 - 4, Gd.y + 3, 0],
      ['flowerbed', b.x + 1, f.y + f.h + 1, 0], ['flowerbed', b.x + 2, f.y + f.h + 1, 1], ['flowerbed', b.x + b.w - 2, f.y + f.h, 2], ['flowerbed', b.x + b.w - 1, f.y + f.h, 3],
      ['flowerbed', EM_GATE.x - 4, EM_GATE.y + EM_GATE.h, 0], ['flowerbed', EM_GATE.x - 6, EM_GATE.y + EM_GATE.h, 2], ['flowerbed', EM_GATE.x - 4, EM_GATE.y - 1, 1]]) putV(type, x, y, v, {}); }
  else if (!LK){ const HS = houseSite(g);      /* the house before the family is home (iq-m5-336j, sim/alastair.js houseSite): its plot marked out, then raised by the masons */
    if (HS){ const f = QUARTERS, b = inner(f), name = 'Plot for the Master Emeritus\'s house';
      if (HS.state === 'plot'){
        // the footings' line trodden to earth round the plot, a string line pegged at each corner, footing stones along the
        // front, a stack of dressed stone and the small board saying whom it is for, by the lane
        for (let x = f.x; x < f.x + f.w; x++) for (const y of [f.y, f.y + f.h - 1]) fk[at(x, y)] = FK.sand; for (let y = f.y; y < f.y + f.h; y++) for (const x of [f.x, f.x + f.w - 1]) fk[at(x, y)] = FK.sand;
        for (const [x, y] of [[f.x, f.y], [f.x + f.w - 1, f.y], [f.x, f.y + f.h - 1], [f.x + f.w - 1, f.y + f.h - 1]]) put('setline', x, y);
        for (const x of [f.x + 2, f.x + 5, f.x + 9]) put('f_rubble', x, f.y + f.h - 1); put('blockpile', b.x + 2, b.y + 2); put('blockpile', b.x + 3, b.y + 2); put('stonepile', b.x + b.w - 3, b.y + b.h - 3);
        putV('noticeboard', EM_GATE.x - 1, EM_GATE.y + EM_GATE.h + 1, 1, {why: 'structure'});
        rooms.quarters = {id: 'quarters', name, x: b.x, y: b.y, w: b.w, h: b.h, tier: 0, state: 'plot', grounds: true, foot: {x: f.x, y: f.y, w: f.w, h: f.h}};
        bld.push({id: 'quarters', svc: f.svc, x: f.x, y: f.y, w: f.w, h: f.h, ix: b.x, iy: b.y, iw: b.w, ih: b.h, state: 'plot', tier: 0, doors: [], name, room: rooms.quarters}); }
      else { const B = raise('quarters', f, 'raising', name, 0);      /* (by the building stages: view/buildsite.js sitesOf, the masons at it) */
        rooms.quarters = {id: 'quarters', name, x: b.x, y: b.y, w: b.w, h: b.h, tier: 0, state: 'raising', grounds: true, door: f.door, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms.quarters;
        putV('noticeboard', EM_GATE.x - 1, EM_GATE.y + EM_GATE.h + 1, 1, {why: 'structure'}); } } }
  // ---------------- the Master Emeritus's estate front (11 Dec, the user: the house "kinda obstructed. it should have a clear
  // pathway and have nice flower beds and tree lines. like a proper estate within the compound"): from the day its plot is
  // marked out, a flagged way from the house's door through the garden's south gate and down an avenue to the south lane,
  // beds of flowers and clipped yews along it, a tree either side every other cell, poplar and yew by turns, lamps at the gate and at the lane; a
  // lawn either side with blossom trees, a bed of flowers, a bench, and a border along the garden wall's foot. The flags
  // are laid again after the ways are joined (their paving is the lane's kind)
  const ESTATE_FLAG = [];
  if (!LK && (famOn || houseSite(g))){ const EF = ESTATE_FRONT, A = EF.avenue, flag = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++){ const i = at(x, y); if (i < 0) continue; fk[i] = FK.flag; K(x, y); ESTATE_FLAG.push(i); } };
    flag(...EM_PATH[0]); flag(EF.walk.x, EF.walk.y, EF.walk.w, EF.walk.h); flag(EF.gate.x, EF.gate.y, EF.gate.w, 1); flag(A.x, A.y, A.w, A.h);
    const bx0 = A.x - 1, bx1 = A.x + A.w, tx0 = A.x - 2, tx1 = A.x + A.w + 1, yEnd = A.y + A.h - 1;
    for (const x of [bx0, bx1]){ put('f_lamp', x, A.y, {light: 'lamp'}); put('f_lamp', x, yEnd, {light: 'lamp'});
      for (let y = A.y + 1; y < yEnd; y++) (y - A.y) % 4 === 3 ? putV('topiary', x, y, 0, {}) : putV('flowerbed', x, y, (x + y) % 4, {}); }
    for (const x of [tx0, tx1]) for (let y = A.y + 1; y <= yEnd; y += 2) putV((y - A.y) % 4 === 1 ? 'poplar' : 'yew', x, y, 0, {});      /* (poplars and yews by turns: no long row of one piece, iq-m5-336b) */
    for (const Lw of EF.lawns){ const x0 = Lw.x + 1, x1 = Lw.x + Lw.w - 2, cx = Lw.x + Math.floor(Lw.w/2) - 1, cy = Lw.y + Math.floor(Lw.h/2) - 1;
      for (let x = Lw.x + 1; x < Lw.x + Lw.w - 1; x++) putV('flowerbed', x, Lw.y, (x*3) % 4, {});      /* (the border along the garden wall's foot) */
      for (const [x, y] of [[x0, Lw.y + 3], [x1, Lw.y + 3], [x0, Lw.y + Lw.h - 3], [x1, Lw.y + Lw.h - 3]]) putV('blossomtree', x, y, (x + y) & 1, {});
      for (let y = cy; y < cy + 2; y++) for (let x = cx; x < cx + (Lw.w >= 9 ? 3 : 2); x++) putV('flowerbed', x, y, (x + 2*y) % 4, {});
      putV('f_bench', cx, cy + 3, 0, {}); } }
  // ---------------- the staff house (iq-m5-349, sim/staffhouse.js): where the Quarter's staff sleep, in the east grounds
  // between the north lane and the Master Emeritus's garden wall, its door east onto the east lane. Its plot marked out
  // before rank E, raised by the masons through rank E (view/buildsite.js), whole from rank D. Inside, one long room: the
  // common end by the west wall's hearth (a wing chair and the fireside bench on a rug, the trestle board and its bench,
  // the dresser), the beds down the east end head to the north and south walls, a chest between each bed and the next, the
  // aisle between them kept clear from the hearth to the door; a wardrobe and the wash stand by the door
  if (!LK){ const SS = staffSite(g), f = STAFF_HOUSE, b = inner(f), name = SS && SS.state !== 'built' ? 'Plot for the staff house' : f.name;
    if (SS && SS.state === 'plot'){
      for (let x = f.x; x < f.x + f.w; x++) for (const y of [f.y, f.y + f.h - 1]) fk[at(x, y)] = FK.sand; for (let y = f.y; y < f.y + f.h; y++) for (const x of [f.x, f.x + f.w - 1]) fk[at(x, y)] = FK.sand;
      for (const [x, y] of [[f.x, f.y], [f.x + f.w - 1, f.y], [f.x, f.y + f.h - 1], [f.x + f.w - 1, f.y + f.h - 1]]) put('setline', x, y);
      put('blockpile', b.x + 3, b.y + 1); put('timberstack', b.x + 6, b.y + 2); put('stonepile', b.x + b.w - 4, b.y + b.h - 2);
      rooms.staffhouse = {id: 'staffhouse', name, x: b.x, y: b.y, w: b.w, h: b.h, tier: 0, state: 'plot', grounds: true, foot: {x: f.x, y: f.y, w: f.w, h: f.h}};
      bld.push({id: 'staffhouse', svc: f.svc, x: f.x, y: f.y, w: f.w, h: f.h, ix: b.x, iy: b.y, iw: b.w, ih: b.h, state: 'plot', tier: 0, doors: [], name, room: rooms.staffhouse}); }
    else if (SS){ const st = SS.state === 'built' ? 'built' : 'raising', B = raise('staffhouse', f, st, name, st === 'built' ? 1 : 0);
      rooms.staffhouse = {id: 'staffhouse', name, x: b.x, y: b.y, w: b.w, h: b.h, tier: st === 'built' ? 1 : 0, state: st, grounds: true, door: f.door, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms.staffhouse;
      if (st === 'built'){ const X1 = b.x + b.w - 1, Y1 = b.y + b.h - 1, mid = b.y + Math.floor(b.h/2), D0 = b.x + 7;
        for (let x = b.x + 1; x < X1; x++) K(x, mid);      // (the aisle from the hearth's side to the door)
        put('f_hearth', b.x, mid, {light: 'hearth'}); putV('hearthchair', b.x + 2, mid + 1, faced(1, 1), {}); putV('firebench', b.x + 2, mid - 2, faced(0, 1), {}) || putV('firebench', b.x + 1, mid - 2, faced(0, 0), {});      /* (a pace off the west wall, so the corners by the hearth stay open to walk to: iq-m5-342) */
        for (let y = mid - 1; y <= mid + 1; y++) for (let x = b.x + 1; x <= b.x + 2; x++) decals.push({c: x, r: y, type: 'd_rug', pal: 'ochre'});
        putV('trestleboard', b.x + 4, mid - 1, faced(2, 0), {}); putV('trestlebench', b.x + 4, mid - 2, faced(1, 2), {}); putV('armchair', b.x + 6, mid - 1, faced(1, 1), {});
        putV('dresser', b.x, Y1, faced(0, 3), {}); putV('baskets', b.x + 3, Y1, 0, {}); put('f_barrels', b.x + 5, Y1);
        for (let x = D0, k = 0; x <= X1 - 2; x += 2, k++){ put('f_bunk', x, b.y, {m3dir: [0, 1]}); put('f_bunk', x, Y1, {m3dir: [0, -1]});
          if (x + 1 <= X1 - 2){ putV('gearchest', x + 1, b.y, faced(k % 4, 2), {}); putV('gearchest', x + 1, Y1, faced((k + 2) % 4, 0), {}); } }
        putV('wardrobe', X1, b.y, faced(0, 1), {}); putV('washstand', X1, Y1, faced(0, 1), {}); put('f_candelabra', D0 - 1, b.y);
        put('f_lamp', f.x + f.w, f.y + 1, {light: 'lamp'});
        void deco; } } }      // (its wall pieces hung by view/hallrooms.js HANG)
  // ---------------- the Counting House (RAID-HALL): the Steward's office on the old treasure house's plot, its door east
  // onto the lane. Inside: wall-high ledger shelves with their rolling ladder down the north wall, pigeonholes of letters,
  // more shelves down the west wall; the Steward's carved desk in the middle with his chair behind it, the clerks' two
  // desks before the window, the strongbox in the corner; the aisle from the door to the desk's front kept clear
  if (!LK && TREASURE_BEHIND.on){ const f = COUNTING, b = inner(f), B = raise('counting', f, 'built', f.name, 1);
    rooms.counting = {id: 'counting', name: f.name, x: b.x, y: b.y, w: b.w, h: b.h, tier: 1, state: 'built', grounds: true, door: f.door, foot: {x: f.x, y: f.y, w: f.w, h: f.h}}; B.room = rooms.counting;
    const X = b.x, Y = b.y, X1 = b.x + b.w - 1, Y1 = b.y + b.h - 1;
    for (let x = X + 2; x <= X1; x++) K(x, Y + 4); for (let x = X + 4; x <= X1; x++){ K(x, Y + 2); K(x, Y + 3); }
    putV('ledgershelf', X, Y, 0, {}); putV('ledgershelf', X + 2, Y, 1, {}); putV('pigeonholes', X + 4, Y, 0, {}); put('f_candelabra', X + 5, Y);
    putV('pigeonholes', X, Y + 2, faced(1, 1), {}); putV('ledgershelf', X, Y + 5, faced(0, 1), {}) || putV('pigeonholes', X, Y + 5, faced(0, 1), {});
    putV('stewarddesk', X + 2, Y + 3, 0, {}); putV('armchair', X + 2, Y + 2, faced(0, 2), {}) || putV('chair', X + 2, Y + 2, faced(0, 2), {});
    put('f_desk', X + 3, Y1 - 1); put('f_stool', X + 3, Y1); put('f_desk', X + 4, Y1 - 1); put('f_stool', X + 4, Y1); putV('ichest', X1, Y1, 0, {});
    for (let y = Y + 2; y <= Y + 4; y++) for (let x = X + 1; x <= X + 4; x++) decals.push({c: x, r: y, type: 'd_rug', pal: 'royal'});
    for (const [x, y, sx] of B.doors) if (y === B.doors[0][1]) put('f_lamp', x + sx, y - 1, {light: 'lamp'}); }
  // ---------------- the ways joined (iq-m5-349; the user, of the spread Quarter at night: "the pathways should join all the
  // way"): once the lanes are cleared (rank E), every door of a guild building inside the wall and the square's way through
  // to the gate are paved on to the nearest lane, the shortest walk over open ground round what stands, in the kind of the
  // lane they join, as wide as the doorway; the cells kept clear like the lanes', so nothing of the grounds is set on them.
  // Only floor kinds change: the walls, the floor plan and what blocks are as they were. JOIN.on false: the old grounds
  if (JOIN.on && !LK && r >= 1) joinWays({W, H, tiles, fk, block, USED, keep, K, at, bld, laneKind});
  for (const i of ESTATE_FLAG) fk[i] = FK.flag;      /* (the estate's avenue flagged, never the lane's cobbles, 11 Dec) */
  // ---------------- the open ground
  // the square: rubble and a dry well in the ruin, a well once the lanes are cleared, a fountain at rank A
  rooms.court = {id: 'court', name: 'The square', x: SQUARE.x, y: SQUARE.y, w: SQUARE.w, h: SQUARE.h, tier: 1};
  const sqx = SQUARE.x + 1, sqy = SQUARE.y + Math.floor(SQUARE.h/2) - 1;
  const SQN = LK && LK.sq;      /* (a northern hold's square: a fire pit ringed by its victory stones, never a southern fountain, lamps or statues, R8) */
  if (SQN && CP){ const cx = CP.x + Math.floor(CP.w/2), cy = CP.y + Math.floor(CP.h/2); putV(SQN, cx, cy, 0, {why: 'structure', light: 1});
    for (const [dx, dy] of [[-2, -1], [0, -2], [2, -1], [2, 1], [0, 2], [-2, 1]]) put('stele', cx + dx, cy + dy); }
  else if (CP) putV(CP.id, CP.x, CP.y, 0, {why: 'structure'}); else { put('f_rubble', sqx, sqy); put('f_rubble', sqx + 5, sqy + 3); }
  if (r >= 2 && !SQN){ put('statue', SQUARE.x, SQUARE.y + 1); put('statue', SQUARE.x + SQUARE.w - 1, SQUARE.y + 1); }
  // the founders' memorial (Treasury II, F2; sim/monuments.js): the Company in stone on the square's east side, clear of
  // the way through and of the centrepiece; a plot in scaffolding while the masons work
  { const ms = memorialState(g), {x: mx, y: my} = memorialPlot();
    if (ms === 'built') putV('monument', mx, my, 0, {why: 'structure', cond: 'new'});
    else if (ms === 'raising'){ put('f_scaffold', mx, my); put('f_scaffold', mx + 1, my + 1); put('f_rubble', mx, my + 2); } }
  if (rootsMark(g)) PL.near('rootwell', SQUARE.x, SQUARE.y + 1, 0, {why: 'structure'}, 4);      /* (the square's north-west corner, clear of the fountain and the memorial) */      /* (the Roots' well-head, R10 U8) */
  if (c >= 3) for (const [x, y] of [[SQUARE.x, SQUARE.y + SQUARE.h - 2], [SQUARE.x + SQUARE.w - 1, SQUARE.y + SQUARE.h - 2]]) put(SQN ? 'firebasket' : 'f_lamp', x, y, {light: SQN ? 1 : 'lamp'});
  // the training field (the yard room): an overgrown paddock in the ruin; sand, dummies, butts and racks as it is built
  const yard = R.yard || 0, ringX = YARD.x + 1, ringY = YARD.y + 1, ringW = YARD.w - 2, ringH = YARD.h - 2;
  rooms.yard = {id: 'yard', name: ROOMS.yard.name, x: ringX, y: ringY, w: ringW, h: ringH, tier: yard, max: maxTier('yard'), busy: !!(g && g.project && g.project.room === 'yard')};
  if (yard > 0){
    for (let y = ringY; y < ringY + ringH; y++) for (let x = ringX; x < ringX + ringW; x++) fk[at(x, y)] = FK.sand;
    /* (iq-m5-358, the user: the yard "a mess") laid inside its fence (the ring's edge cells left for it, view/hallmap.js):
       the butts down the east side with the shooting line before them, the dummies in one row along the south */
    const nd = [0, 2, 3, 4, 5, 6][yard], nb = [0, 1, 2, 3, 4, 5][yard];      /* (iq-m5-359: past four, a second row behind) */
    for (let k = 0; k < nd; k++) PL.put('f_dummy', ringX + 2 + (k % 4)*2, ringY + ringH - 4 - (k >> 2)*2, 0, {why: 'drillground'});
    for (let k = 0; k < nb; k++){ const b = put('f_butt', ringX + ringW - 2, ringY + 2 + k*2); if (b) b.face = 3; }      /* (each board's face to the west, to the shooting line where its archers stand: the user, 12 Dec, "the archer boards are facing wrongly") */
  } else { for (const [fx, fy] of [[.2, .3], [.6, .6], [.4, .8]]) put('f_rubble', ringX + Math.floor(ringW*fx), ringY + Math.floor(ringH*fy)); put('f_hay', ringX + 1, ringY + ringH - 1); }
  if (rooms.yard.busy){ put('f_woodpile', ringX + ringW - 3, ringY + ringH - 2); put('f_bucket', ringX + 1, ringY + ringH - 2); }
  // what the yard's tiers add beside its field (iq-m5-336b, ROOM_GROW.yard): the kit shed, the sparring ring, the racks
  if (!LK && (yard > 0 || rooms.yard.busy)){ const a0 = annexes.length; growAddsF('yard', yard, rooms.yard.busy ? (g.project.tier || yard + 1) : 0, FK.sand, {doors: []}, null); for (const [a, bw] of annexes.slice(a0)) furnishAnnex(a, bw, put, putV, deco, decals); }
  // the archery range (rank C): sand lanes with butts at the far end; archers stand back from them
  rooms.range = {id: 'range', name: 'Archery range', x: RANGE.x, y: RANGE.y, w: RANGE.w, h: RANGE.h, tier: r >= 3 ? 1 : 0, grounds: true};
  if (r >= 3 && (!LK || LK.ways === 'raider' || LK.ways === 'glory')){ for (let y = RANGE.y; y < RANGE.y + RANGE.h; y++){ const lane = (y - RANGE.y) % 2 === 1, x1 = RANGE.x + Math.floor(hsh(RANGE.x, y, 61)*3); for (let x = RANGE.x; x < RANGE.x + RANGE.w; x++) fk[at(x, y)] = lane && x >= x1 ? FK.sand : FK.grass; }      /* (417, the user 21 Dec photo: the range read as a striped patch cut square; now a worn track to each butt down its own lane, starting raggedly in the grass) */
    for (let y = RANGE.y + 1; y < RANGE.y + RANGE.h; y += 2) { const b = put('f_butt', RANGE.x + RANGE.w - 1, y); if (b) b.face = 3; } }      /* (faced down the range to its archers, 12 Dec) */
  // the orchard (rank C) and the kitchen garden (the gardener's, from the start): the hall view grows their trees and beds
  rooms.orchard = {id: 'orchard', name: 'Orchard', x: ORCHARD.x, y: ORCHARD.y, w: ORCHARD.w, h: ORCHARD.h, tier: r >= 3 ? 1 : 0, grounds: true};
  rooms.garden = {id: 'garden', name: 'Kitchen garden', x: GARDEN.x, y: GARDEN.y, w: GARDEN.w, h: GARDEN.h, tier: 1};
  if (LK){ /* (their garden is theirs: sim/rivalhall.js, lookGrounds) */ } else if (c <= 1){ put('f_cart', GARDEN.x + 4, GARDEN.y + 3); put('f_stump', GARDEN.x + 1, GARDEN.y + 1); put('f_woodpile', GARDEN.x + GARDEN.w - 2, GARDEN.y + GARDEN.h - 2); }
  else { for (let y = GARDEN.y + 1; y < GARDEN.y + GARDEN.h - 1; y += 2) for (let x = GARDEN.x + 1; x < GARDEN.x + GARDEN.w - 1; x++) fk[at(x, y)] = FK.sand;
    put('f_well', GARDEN.x + GARDEN.w - 1, GARDEN.y); if (c >= 3) put('f_bench', GARDEN.x, GARDEN.y); }
  // the pond (dug out again at rank B; a reedy hollow before)
  rooms.pond = {id: 'pond', name: 'Pond', x: POND.x, y: POND.y, w: POND.w, h: POND.h, tier: r >= 4 ? 1 : 0, grounds: true};
  if (r >= 4 && !LK){ for (let y = POND.y + 1; y < POND.y + POND.h - 1; y++) for (let x = POND.x + 1; x < POND.x + POND.w - 1; x++) if (!((x === POND.x + 1 || x === POND.x + POND.w - 2) && (y === POND.y + 1 || y === POND.y + POND.h - 2))) tiles[at(x, y)] = T.WATER; }
  else for (let y = POND.y + 1; y < POND.y + POND.h - 1; y++) for (let x = POND.x + 1; x < POND.x + POND.w - 1; x++) fk[at(x, y)] = smoothN(x, y, 2, 9) < .6 ? FK.sand : FK.grass;
  // the paddock (rank B): a rail fence round it, a gate on the lane
  rooms.paddock = {id: 'paddock', name: 'Paddock', x: PADDOCK.x, y: PADDOCK.y, w: PADDOCK.w, h: PADDOCK.h, tier: r >= 4 ? 1 : 0, grounds: true};
  if (r >= 4 && !LK) PL.ring(PADDOCK, 'fence', [[PADDOCK.x, PADDOCK.y + 3], [PADDOCK.x, PADDOCK.y + 4]]);
  // the gate: a gap in the wall and the road out; braziers and banners as the guild grows, towers at rank S
  const gy = WALL_RING.y + WALL_RING.h - 1;
  rooms.gate = {id: 'gate', name: 'Gate', x: GATE.x, y: gy - 1, w: GATE.w, h: 4, tier: 1};
  if (r === 0){ place('f_rubble', GATE.x - 1, gy - 1); place('f_fence_v', GATE.x + GATE.w, gy - 1); }
  // the walls, gatehouse and towers the Treasury's war chest raised (iq-m5-276, R1, sim/warchest.js): tier 1 the wall raised
  // whole to a man's height, tier 2 towers either side of the gate and at the corners, tier 3 pits and caltrops in the gate's
  // approach (the raid's traps)
  const fortT = Math.min(3, (((g && g.realm && g.realm.war) || {}).fort) || 0), own = !LK && !CT;
  // the gate and the wall in stone with the guild's rank (12 Dec, the user: "it should upgrade progressive more to a proper
  // stone gate and walls first as the guild ranks up (next is C) and beyond"): up to D the low wall and its gap; at C the
  // wall raised in stone and a stone gate with oak leaves; at B its towers either side and a walk on the arch; at A a
  // portcullis and the corner towers; at S the gatehouse. stage 0 to 4 (rooms.gate.stage; the gate drawn by the view,
  // view/estategate.js); the war chest's walls (fort) raise it as before
  const gst = own ? Math.max([0, 0, 0, 1, 2, 3, 4][r], fortT >= 2 ? 2 : fortT) : 0, towers = (own ? r >= 4 : r >= 6) || fortT >= 2;
  rooms.gate.stage = gst;
  if (towers){ putV('tower', GATE.x - 3, gy - 2, 1, {why: 'structure'}); putV('tower', GATE.x + GATE.w, gy - 2, 1, {why: 'structure'}); }
  // a corner tower stands inside its corner; where a lane runs up into that corner (the east lane to the north wall, kept for
  // the household lodge's door) it is set out across the corner instead, so the lane keeps its way (12 Dec)
  const onKeep = (x0, y0) => { for (let y = y0; y < y0 + 3; y++) for (let x = x0; x < x0 + 3; x++) if (keep.has(at(x, y))) return true; return false; };
  if (fortT >= 2 || (own && r >= 5)) for (const [tx, ty, ux, uy] of [[WALL_RING.x, WALL_RING.y, WALL_RING.x - 2, WALL_RING.y - 2], [WALL_RING.x + WALL_RING.w - 3, WALL_RING.y, WALL_RING.x + WALL_RING.w - 1, WALL_RING.y - 2], [WALL_RING.x, gy - 2, WALL_RING.x - 2, gy], [WALL_RING.x + WALL_RING.w - 3, gy - 2, WALL_RING.x + WALL_RING.w - 1, gy]]){
    const out = onKeep(tx, ty) && !onKeep(ux, uy); putV('tower', out ? ux : tx, out ? uy : ty, 1, {why: 'structure'}); }
  const gb = towers ? gy - 3 : gy - 1;          // braziers and standards inside the gate (before the towers at rank S)
  if (r >= 1){ place('brazier', GATE.x - 1, gb); place('brazier', GATE.x + GATE.w, gb); }
  if (r >= 4 && c >= 3){ place('f_standard', GATE.x - 2, gb); place('f_standard', GATE.x + GATE.w + 1, gb); }
  // lamps along the avenue once the hall is cared for
  if (c >= 3) for (let y = SY(OY + MY(46)); y < gy - 2; y += 5){ { const NL = LK && /^(hoarfast|shatter)$/.test(LK.country); put(NL ? 'firebasket' : 'f_lamp', GATE.x - 1, y, {light: NL ? 1 : 'lamp'}); put(NL ? 'firebasket' : 'f_lamp', GATE.x + GATE.w, y, {light: NL ? 1 : 'lamp'}); } }
  // ---------------- the low wall round the estate: broken in the ruin, patched at rank E, whole from rank D, posts at C
  const broken = fortT || gst ? 0 : [.42, .2, 0][Math.min(2, r)], gateCell = (x, y) => y === gy && x >= GATE.x && x < GATE.x + GATE.w;
  const wallSeg = (x, y, v) => { if (gateCell(x, y)) return; if (towers && y === gy && (x >= GATE.x - 3 && x < GATE.x + GATE.w + 3)) return;
    if (fortT || gst >= 1){ putV('wall_hi', x, y, faced(((v === 4 ? y - WALL_RING.y : x - WALL_RING.x) & 3) | (hsh(x, y, 15) < .35 ? 4 : 0), v === 4 ? 1 : 0), {why: 'structure'}); return; }      // (the wall raised, iq-m5-276; 12 Dec: laid as a run, a buttressed pier every fourth cell and the crenels between told their place, iq-m5-336b)
    if (LK || CT){ putV(LK ? LK.fence : CT.fences[0], x, y, faced(Math.floor(hsh(x, y, 15)*4), v === 4 ? 1 : 0), {why: 'structure'}); return; }      // another guild's wall, of its country (iq-m5-276); the new seat's of its own (Moving the Seat)
    if (hsh(x, y, 11) < broken){ if (hsh(x, y, 12) < .2) put('f_rubble', x, y); return; } const post = r >= 3 && (x - WALL_RING.x) % 8 === 0 && (y === WALL_RING.y || y === gy);
    putV(post ? 'wall_post' : 'wall_lo', x, y, post ? v : lowV(x, y, v === 4, r === 0 || r === 1 && hsh(x, y, 16) < .45), {why: 'structure'}); };
  for (let x = WALL_RING.x; x < WALL_RING.x + WALL_RING.w; x++){ wallSeg(x, WALL_RING.y, 0); wallSeg(x, gy, 0); }
  for (let y = WALL_RING.y + 1; y < gy; y++){ wallSeg(WALL_RING.x, y, 4); wallSeg(WALL_RING.x + WALL_RING.w - 1, y, 4); }
  // ---------------- an estate going back to the wild: fallen stones, moss and weeds about the grounds, less with each rank
  const outdoors = (x, y) => { const i = at(x, y); if (i < 0 || tiles[i] !== T.FLOOR || keep.has(i)) return false; for (const B of bld) if (x >= B.x && x < B.x + B.w && y >= B.y && y < B.y + B.h) return false; return true; };
  for (let k = 0, n = [10, 5, 0, 0, 0, 0, 0][r]; k < n; k++){ const x = 2 + Math.floor(hsh(k, 1, 13)*(QW - 4)), y = 2 + Math.floor(hsh(k, 2, 13)*(QH - 8)); if (outdoors(x, y)) put('f_rubble', x, y); }
  for (let k = 0, n = (6 - r)*14; k < n; k++){ const x = 2 + Math.floor(hsh(k, 3, 13)*(QW - 4)), y = 2 + Math.floor(hsh(k, 4, 13)*(QH - 8)); if (outdoors(x, y)) decals.push({c: x, r: y, type: ['d_moss', 'd_weeds', 'd_rubble', 'd_crack'][k % 4]}); }
  // the treasure house's stairs down to the vault level
  const vb = rooms.vault, stairsUp = [vb.x + vb.w - 2, vb.y + 1];
  // ---------------- the vault level below, reached by the treasure house's stairs
  const V = carveVault(vt, UX, UY, open, rect, place, decals, deco, tiles, W);
  for (const [k, v] of Object.entries(V.rooms)) rooms[k] = v;
  for (let y = 0; y < H; y++) for (let x = QW; x < UX - 4; x++){ const i = at(x, y); if (tiles[i] === T.FLOOR) continue; }
  for (const p of props) if (p.solid) block[Math.floor(p.y)*W + Math.floor(p.x)] = 1;
  props.forEach((p, i) => p.id = i);
  // the room each cell is in: the buildings first, then the open ground
  const list = Object.values(rooms).sort((a, b) => (a.grounds || ['court', 'yard', 'garden', 'gate'].includes(a.id) ? 1 : 0) - (b.grounds || ['court', 'yard', 'garden', 'gate'].includes(b.id) ? 1 : 0)), roomOf = new Int16Array(W*H).fill(-1);
  list.forEach((rm, i) => { rm.idx = i; for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (x >= 0 && y >= 0 && x < W && y < H && roomOf[y*W + x] < 0) roomOf[y*W + x] = i; });
  const traps = [], gates = [];
  if (opts && opts.raid){
    if (V.door){ const [x, y] = V.door; tiles[y*W + x] = T.GATE; gates.push([x, y]); }
    for (const [x, y] of V.traps) traps.push({x: x + .5, y: y + .5, seen: true, sprung: 0});
    if (fortT >= 3) for (let k = 0; k < 4; k++){ const tx = GATE.x + (k % GATE.w), ty = gy + 2 + 2*Math.floor(k/2); if (ty < H) traps.push({x: tx + .5, y: ty + .5, seen: true, sprung: 0}); }      // pits and caltrops in the gate's approach (iq-m5-276)
  }
  if (fortT >= 3) for (let k = 0; k < 4; k++){ const tx = GATE.x + (k % GATE.w), ty = gy + 2 + 2*Math.floor(k/2); if (ty < H) decals.push({c: tx, r: ty, type: 'd_crack'}); }      // the pits seen (iq-m5-276)
  // the raiders come up the road from out of sight
  const raid = {entry: [GATE.x + 1, gy + 8], stairsUp, landing: V.landing, door: V.door, traps: V.traps, loot: V.loot, collapse: V.collapse, posts: V.posts, maze: V.maze, zoneX: UX - 4,
    hallDoor: [PLAN.great.x + Math.floor(PLAN.great.w/2) + .5, PLAN.great.y + PLAN.great.h + .5], vaultRoom: vb,
    gate: {x: GATE.x, w: GATE.w, y: gy}};      /* (the Quarter's gate in the low wall: where a scouted raid is met, sim/run.js turnOut, 14 Nov) */
  if (LK) lookGrounds(LK, {put, putV, PL, keep, at, tiles, fk, W, H, rooms, YARD, RANGE, ORCHARD, GARDEN, POND, PADDOCK, SQUARE, WALL_RING, hsh, r});      // another guild's grounds by its ways and its country (iq-m5-276)
  if (CT && opts.site) seatGrounds(opts.site, {put, at, tiles, fk, keep, W, H, WALL_RING, hsh});      // the new seat's own ground outside its wall (Moving the Seat)
  if (!LK && opts && opts.mirror){ mirrorEstate({W, H, M: SEAT_M(), tiles, block, fk, wk, lit, props, objs, deco, decals, rooms, bld, traps, raid, keep});      // the new seat laid out the other way about (Moving the Seat)
    roomOf.fill(-1); list.forEach((rm, i) => { for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (x >= 0 && y >= 0 && x < W && y < H && roomOf[y*W + x] < 0) roomOf[y*W + x] = i; }); }
  if (LK && LK.mirror){ mirrorEstate({W, H, M: QW, tiles, block, fk, wk, lit, props, objs, deco, decals, rooms, bld, traps, raid, keep});      // the compound laid out the other way about (BC7, iq-m5-306)
    roomOf.fill(-1); list.forEach((rm, i) => { for (let y = rm.y; y < rm.y + rm.h; y++) for (let x = rm.x; x < rm.x + rm.w; x++) if (x >= 0 && y >= 0 && x < W && y < H && roomOf[y*W + x] < 0) roomOf[y*W + x] = i; }); }
  const hd = {W, H, tiles, block, props, deco, decals, objs, traps, gates, rooms: list, roomOf, fk, wk, lastFloor: false, raid, mirror: !LK && !!(opts && opts.mirror), estate: true};      /* (estate: the view draws its country round it, view/margin.js) */
  if (LK){ hd.look = LK; hd.bld = bld.map(B => ({id: B.id, svc: B.svc, doors: B.doors, x: B.x, y: B.y, w: B.w, h: B.h, ix: B.ix, iy: B.iy, iw: B.iw, ih: B.ih, state: B.state, tier: B.tier})); }      // (for the view: its stone, its ground, its walls hung, view/rivalhall.js)
  keepLedger('hall', `${r}/${c}/${vt}${opts && opts.raid ? '/raid' : ''}`, PL, hd);
  return {d: hd, rooms, explored: new Uint8Array(W*H).fill(1), visible: lit, rank: r, cond: c, stage: hallStage(g), zoneX: UX - 4, bld,
    keep};      // the cells kept clear (doorways, the lanes): the hall view dresses round them (view/hallmap.js)
}
/* ---------------- soldiers' quarters (iq-m5-334g; the user, 24 Nov: "the barracks design is crazy, not realistic": beds
   at odd angles, a bed in the middle of the room, a table and rug in the sleeping room; two-tier bunk beds wanted; and
   then, "is it normal to have bunks literally side by side. i thought we were increase the land space of each of the
   respective rooms as the tier increase"): the Barracks and the lodgings laid out as real barrack rooms. Two rows of
   two-tier bunks (view/propart.js bunkbed, a footlocker at each one's foot), head to the long walls and square to them,
   never two side by side: a tall locker (view/propart.js locker) in the cell between each bunk and the next, so a row
   reads bunk, locker, bunk, locker; an aisle two abreast down the middle kept clear from end to end; the hearth (a cell
   clear beside it), the weapon rack and the wash stand against the walls at the rows' ends; no table, rug or bench in a
   sleeping room (the mess hall feeds them). Each bunk is two beds (sim/hall.js BEDS: the sim's numbers unchanged), an
   odd count one plain bed. The building grows on its own plot tier by tier (growFoot): longer as each tier's beds want
   it, then wider; a floor above, up a ladder, only once the plot is used up. Pure: the same room and beds give the same
   layout, read back by the policing (tools/police/barracks334g.mjs) */
const BEDS_OF = (id, t) => (BEDS[id] || [])[Math.min(t, (BEDS[id] || [0]).length - 1)] || 0;
export const BARRACK_FIX = ['f_hearth', 'weaponrack', 'washstand', 'loftladder', 'locker'];
/* the rows of a room: beds along x (rows on the west and east walls) when the room is narrow enough east to west for an
   aisle between two beds' lengths, else along y (rows on the north and south walls). Each row's slots run along the long
   axis; a slot is the head cell against its wall and the foot cell next to it (m3dir the way from head to foot) */
export function quarterRows(b){
  const {x, y, w, h} = b, X = x + w - 1, Y = y + h - 1, alongX = w - 4 >= 1 && (h >= w || h - 4 < 1);
  const rows = alongX ? [{wall: 'W', dir: [1, 0], slots: Array.from({length: h}, (_, k) => [x, y + k])}, {wall: 'E', dir: [-1, 0], slots: Array.from({length: h}, (_, k) => [X, y + k])}]
    : [{wall: 'N', dir: [0, 1], slots: Array.from({length: w}, (_, k) => [x + k, y])}, {wall: 'S', dir: [0, -1], slots: Array.from({length: w}, (_, k) => [x + k, Y])}];
  const aisle = alongX ? {x: x + 2, y, w: w - 4, h} : {x, y: y + 2, w, h: h - 4};
  return {alongX, rows, aisle}; }
/* lay a room's beds (two a bunk; an odd one a plain bed) and its fixtures; free(x, y): a cell the placer may take; put
   null: a dry run (how many bunks the room would hold). Returns what was laid */
export function layQuarters(b, beds, put, free){ const dry = !put, n = Math.ceil(beds/2), single = beds % 2; put = put || (() => true);
  const {rows, aisle, alongX} = quarterRows(b), cells2 = (s, d) => [[s[0], s[1]], [s[0] + d[0], s[1] + d[1]]];
  const ok = (s, d) => cells2(s, d).every(([cx, cy]) => free(cx, cy));
  // each row's slots in order from the back end, a door's landing breaking it into runs
  const runs = rows.map(r => { const out = [[]]; for (const s of r.slots){ if (ok(s, r.dir)) out[out.length - 1].push(s); else if (out[out.length - 1].length) out.push([]); } return out.filter(q => q.length); });
  const out = {bunks: [], fixtures: [], lockers: [], aisle, alongX, rows: rows.length};
  const face = (ri, s) => [s[0] + .5 + rows[ri].dir[0]*2, s[1] + .5 + rows[ri].dir[1]*2];
  const fix = (ri, end, type, clear) => { const R0 = runs[ri]; if (!R0.length) return; const run = end ? R0[R0.length - 1] : R0[0]; if (!run.length) return; const s = end ? run.pop() : run.shift();
    if (clear && run.length) end ? run.pop() : run.shift();      /* (a cell clear beside the hearth: no bed against the fire) */
    if (put(type, s[0], s[1], {face: face(ri, s)})) out.fixtures.push({type, x: s[0], y: s[1]}); };
  // a run holds a bunk every other slot (bunk, locker, bunk ...): the bunks' places, the back end first
  const places = () => runs.map(R0 => R0.flatMap(run => run.filter((_, i) => i % 2 === 0)));
  fix(0, false, 'f_hearth', true); fix(1, false, 'weaponrack', false);
  // the front end of the first row: the wash stand, or the ladder to the floor above when the rows cannot take every bunk
  { const R0 = runs[0], run = R0.length ? R0[R0.length - 1] : null, s = run && run.length ? run.pop() : null;
    if (s){ const P0 = places(), type = P0[0].length + P0[1].length < n ? 'loftladder' : 'washstand'; if (put(type, s[0], s[1], {face: face(0, s)})) out.fixtures.push({type, x: s[0], y: s[1]}); } }
  const P = places(), cap = P[0].length + P[1].length; if (dry) return {cap};
  // the bunks shared between the rows by what each holds, each row's taken from its back end
  const want = Math.min(n, cap), share = [Math.round(want*P[0].length/Math.max(1, cap))]; share.push(want - share[0]);
  for (let ri = 0; ri < 2; ri++) while (share[ri] > P[ri].length){ share[ri]--; share[1 - ri]++; }
  rows.forEach((r, ri) => { for (const s of P[ri].slice(0, share[ri])){ const one = single && !out.bunks.length;
    if (put('f_bunk', s[0], s[1], {extra: one ? {m3dir: r.dir.slice()} : {m3: 'bunkbed', m3dir: r.dir.slice()}})) out.bunks.push({x: s[0], y: s[1], dir: r.dir.slice(), beds: one ? 1 : 2}); } });
  // a locker in the cell after each bunk in its run (the gap that keeps the bunks apart)
  runs.forEach((R0, ri) => { for (const run of R0) run.forEach((s, i) => { if (i % 2 || !out.bunks.some(q => q.x === s[0] && q.y === s[1])) return; const nx = run[i + 1]; if (!nx) return;
    if (put('locker', nx[0], nx[1], {face: face(ri, nx), v: (out.lockers.length*3 + ri + (nx[0] + nx[1]) % 2) % 6})) out.lockers.push({x: nx[0], y: nx[1]}); }); });      /* (each its own: the wood and what its owner leaves on top, iq-m5-336b) */
  out.drawn = out.bunks.reduce((a, q) => a + q.beds, 0); out.loft = out.drawn < beds; out.above = Math.max(0, beds - out.drawn);
  return out; }
/* the raised floor (iq-m5-336a; reusable: the household lodge's sleeping loft, the trophy hall's gallery to come): a loft
   along a room's back wall (side 'N': the north wall, its boards two cells deep, a bed's length) on posts, the rail along
   its front edge, its beds on its boards head to the wall (sim prop f_bunk m3 'loftbed', drawn by view/propart.js loftbed
   at LOFT_Z with its sleeper on it), its cells without a bed boarded (loftdeck, the storage under it by its look), and the
   ladder up to its front edge from the floor (deckladder, one cell out from the loft, its foot kept clear). b: the room's
   inner cells; n: the beds wanted; o.put, o.putV, o.K the placer's; o.keepEast: cells left clear at its east end (a door's
   way); o.ladder: the ladder's column (else the second from the west). Returns {x, y, w, h: the loft's cells, z, beds:
   [{x, y}], ladder: {x, y}, foot: [x, y], top: [x, y], drawn, above} (above: the beds wanted past what it holds) */
export const LOFT = {deep: 2};
/* the household lodge by the seat's stage (iq-m5-336a): its own ground grown so its loft holds a pallet for every helper
   the lodge has beds for and every member of the staff who sleeps there (sim/household.js HOUSE_TUNE.beds, view/hallmap.js
   sleepJob): its east wall and door on the east lane, growing west and south with each stage (iq-m5-336j: inside the wall) */
const LODGE_FEET = [null, {x: 124, y: 8, w: 12, h: 10}, {x: 122, y: 8, w: 14, h: 12}, {x: 112, y: 8, w: 24, h: 14}];      // (final cells; 11 Dec, the estate: in the north-east corner inside the wall, its east wall and door on the east lane, growing west and south)      // (iq-m5-336j: inside the wall, its east wall and door kept on the east lane, growing west and south)
export const LODGE_ROWS = [1, 1, 2, 1];
/* the household's beds by the seat's stage (sim/household.js HOUSE_TUNE.beds, held equal by tools/police/quarter336a.mjs): the loft holds
   these and two spare, never a hall of empty pallets */
export const LODGE_BEDS = [0, 6, 18, 40];
/* how many of the household are about the Quarter at once (view/hallmap.js HH_SEEN: the rest out on its errands, at the
   chapter houses or away), and so asleep in the lodge on a night: the loft's pallets for them and two spare */
export const LODGE_SEEN = 16;
export const lodgeFoot = stage => Object.assign({}, GROUNDS_B.lodge, LODGE_FEET[Math.max(1, Math.min(3, stage | 0))]);
export function layLoft(b, n, o){ const rows = Math.max(1, o.rows || 1), D = LOFT.deep*rows, w = b.w - (o.keepEast || 0), lx = o.ladder != null ? o.ladder : b.x + 1, out = {x: b.x, y: b.y, w, h: D, rows, beds: [], decks: [], ladder: null, drawn: 0};
  // laid as one piece of joinery (the user, 26 Nov: no single cell copied along): every cell told its place in the run (view/
  // propart.js loftRun): a post every third cell and at the ends, the rail plain with balusters by the ladder and a gap where it
  // lands; the beds in twos and threes with a chest, a basket under the pegs or a curtain between the groups while the
  // cells allow, each bed its own cover, make and things by it
  const hs = (x, y, k) => ((x*73856093) ^ (y*19349663) ^ (k*83492791)) >>> 0, GROUPS = [2, 2, 3, 2, 2], ITEMS = [3, 1, 2, 3, 1, 2];
  let need = n, g = 0, gi = 0, si = 0;      // (iq-m5-403, the user: the loft's bed rows looked crowded: groups of two where the cells allow, a deck cell between)
  const cellsLeft = []; for (let k = 0; k < rows; k++){ const y = b.y + LOFT.deep*k; cellsLeft.push(o.doorRows && !o.doorRows.some(r => r >= y && r < y + LOFT.deep) ? b.w : w); }
  let left = cellsLeft.reduce((a, c) => a + c, 0) - 1;      // (the ladder's cell never holds a bed)
  for (let k = 0; k < rows; k++){ const y = b.y + LOFT.deep*k, inner = k < rows - 1, wk = cellsLeft[k], x1 = b.x + wk - 1;
    for (let x = b.x; x <= x1; x++){ const i = x - b.x, front = !inner, ladder = x === lx && front;
      const post = i % 3 === 0 || x === x1, rail = inner ? 3 : ladder ? 2 : o.gallery || Math.abs(x - lx) === 1 ? 1 : 0, kit = o.gallery ? 6 : hs(x, y, 1) % 7;      /* (a gallery, iq-m5-336b: balusters all along, nothing stored under it) */
      const run = (x & 1) | ((kit < 4 || kit === 6 ? kit : 7) << 1) | (inner ? 16 : 0) | (post ? 32 : 0) | (rail << 6);
      if (!ladder) left--;
      const sep = g >= GROUPS[gi % GROUPS.length] && need > 0 && left >= need;      // (room to spare: a gap between two groups)
      if (!ladder && !sep && need > 0){ const h = hs(x, y, 2), nb = out.beds.length, look = (kit < 3 ? kit : 3) | (inner ? 4 : 0) | (post ? 8 : 0) | (rail << 4) | ((h & 3) << 6) | ([1, 3, 0, 2, 3, 1, 2, 0][(nb + (y & 3)) % 8] << 8);
        if (o.put('f_bunk', x, y, {m3: 'loftbed', m3dir: [0, 1], m3v: look})){ out.beds.push({x, y}); need--; g++; continue; } }      /* (head to the wall, iq-m5-336b) */
      if (sep){ g = 0; gi++; }
      const it = sep ? ITEMS[si++ % ITEMS.length] : 0;
      if (o.putV('loftdeck', x, y, faced(run | (it << 8), 3), {why: 'structure'})) out.decks.push({x, y}); } }
  const y = b.y;
  if (o.putV('deckladder', lx, y + D, 0, {why: 'structure'})){ out.ladder = {x: lx, y: y + D}; out.foot = [lx + .5, y + D + 1.2]; out.top = [lx + .5, y + D - .5]; o.K(lx, y + D + 1); }
  out.drawn = out.beds.length; out.above = Math.max(0, n - out.drawn); return out; }
/* the plots the Barracks and the lodgings grow on (the largest each may take: never overlapping another building, a lane,
   a door's way or each other; tools/police/barracks334g.mjs), the tier I foot at the plot's corner and the way it grows:
   'y' longer to the south, 'x' longer to the east. Captains' Row its own steps (CAPTAIN_FEET) */
export const QPLOTS = {
  barracks:     {x: 79, y: 64, w: 8, h: 17, door: 'W', grow: 'y', min: 8},
  bunkhouse:    {x: 83, y: 110, w: 21, h: 8, door: 'W', grow: 'x', min: 9},
  longbarracks: {x: 107, y: 98, w: 8, h: 27, door: 'W', grow: 'y', min: 9},
  keep:         {x: 72, y: 106, w: 8, h: 19, door: 'E', grow: 'y', min: 9},
  captains:     {x: 85, y: 88, w: 28, h: 9, door: 'S'}};
Object.values(QPLOTS).forEach(moveRect);
/* the Dormer House (12 Dec; the player: "i meant reach to get MORE beds easier"): inside the estate's wall on the open
   west lawn between the tavern's yard and the pond, its door to the east onto the west lane, its range growing west from
   the lane tier by tier (anchor 'E': the plot's far end the foot's corner); final cells. Clear of the tavern stable's
   apron above it and the pond below, its back to the west wall (tools/police/barracks334g.mjs, inside336j.mjs). The east
   grounds by the Barracks are the Treasury's wings' (WINGS_B), the Ward's every cell its own lodgings' plots */
QPLOTS.dormer = {x: 8, y: 51, w: 22, h: 8, door: 'E', grow: 'x', min: 9, anchor: 'E'};
export const DORMER = QPLOTS.dormer;
/* ---------------- every building grows tier by tier (iq-m5-336a; the user's Q1 A of 25 Nov: "each tier adds something seen
   from outside: a bigger footprint, a storey, a wing, a yard or a porch, never only a new colour"; Q2 A: the plots widened
   once so every tier V fits, MX and MY above). Final cells. feet: the room's own footprint from a tier (else its PLAN foot);
   door2: a second door from a tier; adds: from tier t, each one of
     wing  a small building of its own joined to the room (join: the cells of their shared wall opened between them) or
           with a door of its own (door), raised in scaffolding while the tier it comes with is built (view/buildsite.js)
     yard  ground of its own fenced round (gate: the gaps), its floor (fk) and its dressing [type, x, y, v]
     prop  one thing outside (a porch's steps, a sign on a post, a crane), row: a run of them
   The storeys and roofs that come with each tier are the view's (view/buildart.js UP, src/world/masses.js). Held by
   tools/police/quarter336a.mjs: never over a lane, another building, a plot or the wall at any tier */
export const ROOM_GROW = {
  // the tavern room: II a lean-to for barrels, III a storey with rooms (and a longer taproom), IV a yard with benches, V a
  // sign on its post and a stable for guests
  tavern: {feet: {3: {x: 15, y: 26, w: 15, h: 12}}, adds: [
    {t: 2, id: 'tavern_store', k: 'wing', x: 11, y: 30, w: 5, h: 6, svc: 'g_store', name: 'Barrel store', join: [[15, 33], [15, 34]]},
    {t: 4, id: 'tavern_yard', k: 'yard', x: 8, y: 25, w: 7, h: 5, name: 'Tavern yard', gate: [[14, 26], [14, 27]], fk: 'sand',
      dress: [['trestleboard', 10, 26, 0], ['trestlebench', 10, 27, 0], ['firebench', 10, 28, 0], ['f_kegs', 9, 26, 0], ['trestleboard', 12, 28, 2]]},
    {t: 5, id: 'tavern_stable', k: 'wing', x: 8, y: 30, w: 4, h: 8, svc: 'g_gueststable', name: 'Guests\' stable', door: 'S'},
    {t: 5, k: 'prop', type: 'signpost', x: 15, y: 25}]},
  // the great hall by its condition: II its steps before the great door (the porch over it the view's mass), III its
  // clerestory, IV its tower with the banner (masses), V its side aisles either side of the nave and the gatehouse to the square
  great: {adds: [
    {t: 2, k: 'prop', type: 'hallsteps', x: 46, y: 43},
    {t: 5, id: 'great_aislew', k: 'wing', x: 34, y: 27, w: 4, h: 15, svc: 'g_aisle', name: 'West aisle', join: [[37, 32], [37, 33], [37, 37], [37, 38]]},
    {t: 5, id: 'great_aislee', k: 'wing', x: 58, y: 27, w: 4, h: 15, svc: 'g_aisle', mirror: true, name: 'East aisle', join: [[58, 32], [58, 33], [58, 37], [58, 38]]}]},
  // the Barracks (its range longer by its beds, growFoot): II a door at each end, III an upper storey, IV a drill yard with
  // kit racks, V the wash-house range
  barracks: {door2: {t: 2, side: 'N'}, adds: [
    {t: 4, id: 'barracks_drill', k: 'yard', x: 88, y: 64, w: 5, h: 9, name: 'Drill yard', gate: [[89, 64], [90, 64]], fk: 'sand',
      dress: [['f_dummy', 89, 66, 0], ['f_dummy', 91, 68, 0], ['weaponrack', 89, 71, 0], ['polerack', 91, 71, 1], ['armourstand', 91, 65, 1]]},
    {t: 5, id: 'barracks_wash', k: 'wing', x: 88, y: 74, w: 6, h: 6, svc: 'g_washhouse', name: 'Wash-house', door: 'E', path: [[94, 64], [94, 65], [94, 66], [94, 67], [94, 68], [94, 69], [94, 70], [94, 71], [94, 72], [94, 73], [94, 74], [94, 75], [94, 76], [94, 77]]}]},      /* (iq-m5-388: its door straight onto a sand walk run down from the lane past the drill yard) */
  // the infirmary: II a herb garden, III a ward wing, IV the cloister walk between them, V a bath house joined to the ward
  infirmary: {adds: [
    {t: 2, id: 'infirmary_herbs', k: 'yard', x: 82, y: 25, w: 10, h: 8, name: 'Herb garden', gate: [[82, 31], [83, 32]], fk: 'sand', rows: true,
      dress: [['herbtable', 90, 26, 0], ['f_bench', 86, 26, 0], ['f_well', 90, 30, 0]]},
    {t: 3, id: 'infirmary_ward', k: 'wing', x: 80, y: 34, w: 8, h: 10, svc: 'g_ward', name: 'Ward wing', join: [[80, 41], [80, 42]]},
    {t: 4, k: 'row', type: 'cloisterbay', x: 81, y: 33, n: 7, dx: 1, run: [0, 1, 0, 3, 2, 1, 0]},
    {t: 5, id: 'infirmary_bath', k: 'wing', x: 82, y: 43, w: 6, h: 5, svc: 'g_bathwing', name: 'Bath house', join: [[84, 43], [85, 43]]}]},
  // the forge: II a second hearth outside, III a covered work yard, IV a charcoal store (and its bigger chimney, the view's),
  // V a foundry wing with a crane
  forge: {adds: [
    {t: 2, k: 'prop', type: 'fieldforge', x: 69, y: 47},
    {t: 3, id: 'forge_yard', k: 'yard', x: 67, y: 44, w: 12, h: 5, name: 'Work yard', gate: [[67, 45], [67, 46]], fk: 'sand', fence: false,
      dress: [['workshelter', 72, 44, 0], ['quench', 71, 47, 1], ['woodstack', 77, 47, 0], ['toolrack', 68, 44, 0]]},
    {t: 4, id: 'forge_coal', k: 'wing', x: 72, y: 56, w: 7, h: 4, svc: 'g_coalstore', name: 'Charcoal store', join: [[75, 56], [76, 56]]},
    {t: 5, id: 'forge_foundry', k: 'wing', x: 67, y: 56, w: 6, h: 4, svc: 'g_foundry', name: 'Foundry', join: [[69, 56], [70, 56]]},
    {t: 5, k: 'prop', type: 'crane', x: 76, y: 45}]},
  // the armoury: II racks under an awning by its door, III a stone storey (the view's), IV a barred store, V a gallery of arms
  // over the door (the view's)
  armoury: {adds: [
    {t: 2, k: 'prop', type: 'armsawning', x: 80, y: 58}, {t: 2, k: 'prop', type: 'armsawning', x: 86, y: 58, v: 1},
    {t: 4, id: 'armoury_store', k: 'wing', x: 87, y: 50, w: 6, h: 6, svc: 'g_armstore', name: 'Barred store', join: [[87, 52], [87, 53]]}]},
  /* (iq-m5-336b, part 2: the rooms not reworked in part 1, each on its widened plot) */
  // the trophy hall: II deeper to the north, III the beast hall joined to its west wall for the largest heads, IV the
  // gallery along its far wall (inside, layLoft) under a raised roof, V its lantern and banner (the view's)
  // (11 Dec, the user: "it should be pretty bigger than it is now actually"): wider from tier I, at tier II deep to the
  // Quarter's north wall and east to the lane between it and the archive's muniment room (about half as big again), the beast
  // hall as deep from tier III; the floor holds more cases and stands for it (view/trophyplace.js MIDDLE)
  trophy: {feet: {1: {x: 15, y: 11, w: 17, h: 10}, 2: {x: 15, y: 8, w: 19, h: 13}}, adds: [
    {t: 3, id: 'trophy_beasts', k: 'wing', x: 8, y: 8, w: 8, h: 13, svc: 'g_beasthall', name: 'Beast hall', join: [[15, 14], [15, 15]]}]},
  // the archive: II a muniment room joined to its west wall for the charters and deeds, III deeper to the north, IV a
  // scriptorium's tall lights and V a lantern over the map table (the view's)
  archive: {feet: {3: {x: 38, y: 10, w: 14, h: 11}}, adds: [
    {t: 2, id: 'archive_muniment', k: 'wing', x: 33, y: 13, w: 6, h: 8, svc: 'g_muniment', name: 'Muniment room', join: [[38, 16], [38, 17]]}]},
  // the chapel: II a longer nave to the north, III its churchyard walled to the east, IV a bell tower and V
  // the rose window (the view's)
  chapel: {feet: {2: {x: 67, y: 9, w: 12, h: 12}}, adds: [
    {t: 3, id: 'chapel_garth', k: 'yard', x: 79, y: 9, w: 11, h: 12, name: 'Churchyard', gate: [[81, 20], [82, 20]], fk: 'grass', fence: 'wall_lo',
      dress: [['grave', 81, 11, 0], ['grave', 83, 11, 2], ['grave', 86, 12, 4], ['grave', 81, 14, 1], ['grave', 84, 15, 3], ['grave', 87, 15, 5], ['grave', 82, 17, 2], ['f_urn', 88, 10, 0], ['f_bench', 86, 18, 0]]}]},
  // the treasure room: II a deeper strongroom, III a guardroom joined to its south wall, IV and V barred and banded (the view's)
  vault: {feet: {2: {x: 34, y: 47, w: 8, h: 10}}, adds: [
    {t: 3, id: 'vault_guard', k: 'wing', x: 34, y: 56, w: 8, h: 4, svc: 'g_guardroom', name: 'Guardroom', join: [[37, 56], [38, 56]]}]},
  // the Map Room: II a flag mast by its door, III a surveyor's cairn, its benchmark, IV the War Room (the view's)
  maproom: {adds: [
    {t: 2, k: 'prop', type: 'bannerpole', x: 66, y: 29, v: 2},
    {t: 3, k: 'prop', type: 'cairn', x: 66, y: 27, v: 1}]},
  // the training yard (its ring the field, buildHall): II a kit shed by its west side, III a roped sparring ring, IV a rack of
  // polearms, V the guild's standard over it all
  yard: {adds: [
    {t: 2, id: 'yard_shed', k: 'wing', x: 8, y: 65, w: 6, h: 5, svc: 'g_yardshed', name: 'Kit shed', door: 'E'},
    {t: 3, k: 'prop', type: 'armourstand', x: 9, y: 72, v: 1},
    {t: 4, k: 'prop', type: 'polerack', x: 10, y: 70, v: 1},
    {t: 5, k: 'prop', type: 'bannerpole', x: 13, y: 70, v: 1}]}};
/* (iq-m5-348) every final cell of the growth carried to the spread plan: a wing's or a yard's corner moved, its doorways,
   gates and dressing with it; the great hall's aisles stretched with it, their doorways a third of the way down and up */
for (const [id, G0] of Object.entries(ROOM_GROW)){ for (const f of Object.values(G0.feet || {})) moveRect(f);
  for (const a of G0.adds || []){
    if (id === 'great' && a.k === 'wing'){ a.x = SX(a.x); a.y = SY(a.y) - HALL_TALL; a.h += HALL_TALL; const jx = SX(a.join[0][0]), y1 = a.y + a.h - 1;
      a.join = [[jx, a.y + 5], [jx, a.y + 6], [jx, y1 - 5], [jx, y1 - 4]]; continue; }
    moveRect(a); for (const q of a.join || []) movePt(q); for (const q of a.gate || []) movePt(q); for (const q of a.path || []) movePt(q);
    for (const q of a.dress || []){ q[1] = SX(q[1]); q[2] = SY(q[2]); } } }
/* RAID-HALL (1 Dec, the user: "can we shift the treasure room just behind the great hall, so there's a reason to traverse
   and enjoy the drawn hall design"): the treasure room an annex against the great hall's back wall, east of the high seat,
   its one door through that wall, so every raid comes in at the great hall's doors and through the hall; its tier II
   deeper to the north, its tier III guardroom joined to its east side. Every guild's hall alike (the treasure room is in
   no rival's shuffled plots); nothing is stored per cell, so old saves keep every tier and piece */
export const TREASURE_BEHIND = {on: true};
/* the Counting House (RAID-HALL, the user's choice of 1 Dec): the Steward's office and the ledger's own house on the old
   treasure house's plot, standing from the start; ours alone (a rival's hall has none) */
export const COUNTING = Object.assign({}, PLAN.vault, {door: 'E', svc: 'g_counting', name: 'The Counting House'});
if (TREASURE_BEHIND.on){ const G = PLAN.great, w = 8, x = G.x + Math.floor(G.w/2) + 3;
  Object.assign(PLAN.vault, {x, y: G.y - 9, w, h: 9, door: 'S'});      /* (against the great hall's back wall, a wall each, the door through both) */
  ROOM_GROW.vault.feet = {2: {x, y: G.y - 11, w, h: 11}};
  ROOM_GROW.vault.adds = [{t: 3, id: 'vault_guard', k: 'wing', x: x + w - 1, y: G.y - 8, w: 5, h: 7, svc: 'g_guardroom', name: 'Guardroom', join: [[x + w - 1, G.y - 5], [x + w - 1, G.y - 4]]}];
  /* the north lane bends round the annex, north of it (it ran straight across the plot behind the great hall) */
  { const k = LANES.findIndex(([lx, ly, lw, lh]) => lw > 40 && ly < G.y && ly + lh >= G.y - 2 && lx < x && lx + lw > x + w + 5);
    if (k >= 0){ const [lx, ly, lw, lh] = LANES[k], a0 = x - 5, a1 = x + w + 4, ty = G.y - 17, end = lx + lw;
      LANES.splice(k, 1, [lx, ly, a0 + 5 - lx, lh], [a0, ty, 5, ly + lh - ty], [a0, ty, a1 + 5 - a0, 5], [a1, ty, 5, ly + lh - ty], [a1, ly, end - a1, lh]);
      Object.assign(WINGS_B.library, {x: a1 + 5, y: ty, w: 5, h: 8}); } } }      /* (the library wing beside the bend, off its new line) */
/* a room's own footprint at tier t (null: its PLAN foot) */
export function growOf(id, t){ const G0 = ROOM_GROW[id]; if (!G0 || !G0.feet || !PLAN[id]) return null; let f = null;
  for (const k of Object.keys(G0.feet).map(Number).sort((a, b) => a - b)) if (t >= k) f = G0.feet[k];
  return f ? Object.assign({}, PLAN[id], f) : null; }
/* everything a room stands on at tier t, its own footprint and what its tiers have added (tools/police/quarter336a.mjs) */
export function grownAt(id, t){ const P = id === 'barracks' ? Object.assign({}, PLAN.barracks, growFoot('barracks', t)) : growOf(id, t) || PLAN[id], out = [{k: 'foot', id, x: P.x, y: P.y, w: P.w, h: P.h}];
  for (const a of (ROOM_GROW[id] || {}).adds || []) if (a.t <= t){ const fp = a.k === 'prop' ? footOf(a.type, a.v || 0) : a.k === 'row' ? [a.dx ? a.n : 1, a.dy ? a.n : 1] : [a.w, a.h];
    out.push({k: a.k, id: a.id || a.type, x: a.x, y: a.y, w: fp[0], h: fp[1], join: a.join || null}); }
  return out; }
/* a wing's own furniture by its use (iq-m5-336a), [type, x, y, v] in its inner cells */
const ANNEX_FURN = {
  g_store: [['f_barrels', 0, 0], ['barrelstack', 0, 2, 1], ['f_kegs', 2, 0], ['sacks', 2, 3]],
  g_gueststable: [['f_hay', 0, 0], ['trough', 0, 2, 0], ['f_bucket', 1, 4], ['f_rack', 1, 0]],
  g_aisle: [['pew', 0, 1, 7168], ['pew', 0, 4, 7168], ['candles', 1, 7, 0], ['pew', 0, 9, 7168], ['f_urn', 1, 12, 0]],      /* (place3: the pews along the outer wall, facing the nave, never across the aisle: a pew across the 2-wide aisle cut it in two; the east aisle mirrored) */
  g_washhouse: [['washstand', 0, 3, 0], ['washstand', 2, 3, 0], ['f_tub', 0, 0], ['f_bucket', 2, 0], ['f_towels', 1, 0]],      /* (iq-m5-388: its door east onto the walk, kept clear; the stands on the far walls facing in) */
  g_ward: [['f_cot', 0, 0], ['f_cot', 0, 3], ['f_cot', 0, 6], ['f_cot', 4, 0], ['f_cot', 4, 3], ['f_screen', 3, 6], ['f_basin', 5, 7], ['f_bandages', 2, 7]],
  g_bathwing: [['spapool', 1, 0, 0], ['f_sauna_bench', 0, 2], ['f_towels', 3, 2]],
  g_coalstore: [['sacks', 0, 0, 0], ['sacks', 1, 1, 1], ['woodstack', 3, 0, 0], ['sacks', 4, 1, 0]],
  g_foundry: [['iforge', 0, 0], ['ianvil', 2, 1], ['quench', 3, 0, 0], ['icrate', 3, 1]],
  g_armstore: [['ichest', 0, 0], ['gearchest', 2, 0, 1], ['weaponrack', 3, 0, 0], ['ichest', 0, 3], ['shieldrack', 3, 3, 0]],
  // (iq-m5-336b) the beast hall: its floor left to the great heads on the walls and a plinth or two; the muniment room's
  // chests of charters; the treasure house's guardroom; the training yard's kit shed
  g_beasthall: [['f_candelabra', 0, 0], ['plinth', 1, 3, 1], ['plinth', 4, 3, 0], ['statue', 5, 4], ['f_bench', 2, 5, 0], ['f_bench', 3, 5, 1], ['f_skulls', 0, 6], ['f_urn', 5, 6], ['f_candelabra', 5, 0]],
  g_muniment: [['ichest', 0, 0], ['f_candelabra', 1, 0], ['f_bookcase_l', 2, 0], ['f_bookcase_r', 3, 0], ['f_desk', 1, 2], ['gearchest', 0, 4, 1]],
  g_guardroom: [['weaponrack', 0, 0, 1], ['f_table', 2, 1], ['f_stool', 3, 1], ['f_bench', 4, 0, 0], ['f_bucket', 5, 1]],
  g_yardshed: [['weaponrack', 0, 0, 2], ['polerack', 2, 0, 0], ['f_hay', 3, 2], ['gearchest', 0, 2, 0]]};
function furnishAnnex(a, b, put, putV, deco, decals){ for (const [type, x, y, v0] of ANNEX_FURN[a.svc] || []){ const v = v0 != null && a.mirror ? faced(lookOf(v0), (rotOf(type, v0) + 2) & 3) : v0, X = a.mirror ? b.x + b.w - x - (v != null ? footOf(type, v)[0] : 1) : b.x + x, Y = b.y + y; if (X >= b.x + b.w || Y >= b.y + b.h) continue; if (v != null) putV(type, X, Y, v, {}); else put(type, X, Y); }
  deco.push({c: b.x + Math.min(1, b.w - 1), r: b.y - 1, face: 'L', type: 'itorch'});
  if (a.svc === 'g_coalstore' || a.svc === 'g_foundry') for (let k = 0; k < Math.min(3, b.w); k++) decals.push({c: b.x + k, r: b.y + b.h - 1, type: 'd_ash'}); }
const CAPTAIN_FEET = [[20, 6], [20, 6], [20, 9], [28, 9]];      // (tier I a row of rooms; II a second row behind a passage; III longer)
/* the room's doorway cells kept clear inside it (as raise keeps them) */
function doorKeep(f){ const b = inner(f), s = new Set(); for (const [x, y, sx, sy] of doorCells(f, false)){ s.add((x - sx) + ',' + (y - sy)); s.add((x - 2*sx) + ',' + (y - 2*sy)); } return {b, s}; }
const footMemo = new Map();
/* the foot a lodging stands on at tier t: the plot's corner, as long (then as wide) as its beds want with proper spacing */
export function growFoot(id, t){ const P = QPLOTS[id]; if (!P) return null; t = Math.max(1, t | 0); const k = id + ':' + t; if (footMemo.has(k)) return footMemo.get(k);
  let f;
  if (id === 'captains'){ const [w, h] = CAPTAIN_FEET[Math.min(t, 3)]; f = {x: P.x, y: P.y, w, h, door: P.door}; }
  else { const prev = t > 1 ? growFoot(id, t - 1) : null, beds = BEDS_OF(id, t), along = P.grow === 'y' ? 'h' : 'w', max = P[along];
    let len = Math.max(P.min, prev ? prev[along] : 0);
    for (; len < max; len++){ const f0 = {x: P.x, y: P.y, w: along === 'w' ? len : P.w, h: along === 'h' ? len : P.h, door: P.door}, {b, s} = doorKeep(f0);
      if (layQuarters(b, beds, null, (x, y) => x >= b.x && y >= b.y && x < b.x + b.w && y < b.y + b.h && !s.has(x + ',' + y)).cap >= Math.ceil(beds/2)) break; }
    f = {x: P.x, y: P.y, w: along === 'w' ? len : P.w, h: along === 'h' ? len : P.h, door: P.door};
    if (P.anchor === 'E') f.x = P.x + P.w - f.w; else if (P.anchor === 'S') f.y = P.y + P.h - f.h; }      /* (a plot grown from its far end: the Dormer House from its lane, 12 Dec) */
  footMemo.set(k, f); return f; }
/* Captains' Row (iq-m5-334g, the user: "finer, a room each"): a room for each captain behind a partition wall, off a
   passage from the door: a proper bed along its back wall with a chest at its foot, a desk and chair, a wardrobe, a rug
   and a lamp. Tier I a row of rooms along the back wall; II a second row behind the passage; III the terrace longer. The
   stair hall by the door runs back from it; a ladder there to a floor above only past what the plot takes */
export const CAPTAIN_ROOM = 3;
export function layCaptains(b, beds, put, wall, decals){
  const {x, y, w, h} = b, Y = y + h - 1, door = x + Math.floor(w/2) - 1, out = {rooms: [], stair: null, walls: []}, two = h >= 7;
  const bands = two ? [{y0: y, back: y, dir: 1}, {y0: Y - 2, back: Y, dir: -1}] : [{y0: y, back: y, dir: 1}];
  const passageY = two ? y + 3 : Y;
  const left = [], right = []; for (let k = door - 2; k - CAPTAIN_ROOM + 1 >= x; k -= CAPTAIN_ROOM + 1) left.push(k - CAPTAIN_ROOM + 1);
  for (let k = door + 3; k + CAPTAIN_ROOM - 1 <= x + w - 1; k += CAPTAIN_ROOM + 1) right.push(k);
  const wallCol = (c, y0, y1) => { for (let yy = y0; yy <= y1; yy++){ wall(c, yy); out.walls.push([c, yy]); } };
  for (const B of bands){ const y0 = B.y0, y1 = B.y0 + 2;
    // the stair hall's sides run the band's depth (in the second row, from the door up to the passage)
    wallCol(door - 1, y0, y1); wallCol(door + 2, y0, y1);
    for (const x0 of left) if (x0 - 1 >= x) wallCol(x0 - 1, y0, y1); for (const x0 of right) if (x0 + CAPTAIN_ROOM <= x + w - 1) wallCol(x0 + CAPTAIN_ROOM, y0, y1); }
  const rooms = []; for (const B of bands) for (const r of [...left.map(x0 => ({x0, flip: false})), ...right.map(x0 => ({x0, flip: true}))]) rooms.push(Object.assign({B}, r));
  rooms.sort((a, c) => (a.B.dir - c.B.dir)*-100 + Math.abs(a.x0 - door) - Math.abs(c.x0 - door));
  const here = Math.min(rooms.length, beds), lx = (r, k) => r.flip ? r.x0 + CAPTAIN_ROOM - 1 - k : r.x0 + k;
  rooms.slice(0, here).forEach(r => { const B = r.B, ry = k => B.back + B.dir*k, mid = [r.x0 + CAPTAIN_ROOM/2, ry(1) + .5];
    put('f_bunk', lx(r, 0), ry(0), {extra: {m3dir: [r.flip ? -1 : 1, 0]}}); put('gearchest', lx(r, 2), ry(0), {face: mid});
    put('f_desk', lx(r, 0), ry(1)); put('wardrobe', lx(r, 2), ry(1), {face: mid});
    put('chair', lx(r, 0), ry(2), {face: [lx(r, 0) + .5, ry(1) + .5]}); put('f_candelabra', lx(r, 2), ry(2)); decals.push({c: lx(r, 1), r: ry(1), type: 'd_rug', pal: 'royal'});      /* (the way in from the passage kept open to the bed's side: the policing's reach) */
    out.rooms.push({x: r.x0, y: Math.min(B.y0, B.y0 + 2), w: CAPTAIN_ROOM, h: 3, flip: r.flip, back: B.back}); });
  if (beds > here){ if (put('loftladder', door, y, {face: [door + .5, passageY + .5]})) out.stair = {x: door, y}; }
  out.drawn = here; out.above = Math.max(0, beds - here); out.passage = {x, y: passageY, w, h: 1};
  return out; }
/* ---------------- the ward's buildings furnished: the mess hall's long tables and hearth; each lodging's bunks in two
   rows (layQuarters); Captains' Row a room each (layCaptains) */
function furnishWard(id, b, t, P, deco, beds, free, wall, decals){
  const {x, y, w, h} = b, X = x + w - 1, cy = y + Math.floor(h/2);
  /* the mess hall grows with the ward it feeds (iq-m5-336b; its tier: one, and one more for each lodging raised): I a board
     with its benches by the hearth and the cook's pot, II a second board, III the cask rack and a dresser, IV a lamp by the
     casks, V a chair by the fire; the strip along its back wall kept walked, never shut in behind the boards */
  if (id === 'mess'){ const put = (type, x, y) => P(type, x, y);  put('f_hearth', x, cy); put('cookpot', x, cy + 1);
    for (const [k, tx] of [[1, x + 3], [2, x + 6]]){ if (k > t) break; if (P('trestleboard', tx, y + 1, {v: faced(k - 1, 1)})){ P('trestlebench', tx - 1, y + 1, {v: faced(k - 1, 3)}); P('trestlebench', tx + 1, y + 1, {v: faced(k, 1)}); continue; } put('f_table', tx, y + 1); put('f_table', tx, y + 2); put('f_bench', tx - 1, y + 1); put('f_bench', tx + 1, y + 1); }
    put('f_barrels', X, y); if (t >= 3){ put('f_kegs', X, y + 2); P('dresser', X, y + 1, {v: faced(1, 2)}); } if (t >= 4) put('f_candelabra', X, y + h - 1); if (t >= 5) P('armchair', x + 2, y + h - 1, {face: [x + .5, cy + .5]}); return; }      // (its wall pieces: view/hallrooms.js HANG)
  if (id === 'captains') return layCaptains(b, beds, P, wall, decals);
  return layQuarters(b, beds, P, free);
}      // (their wall pieces: view/hallrooms.js HANG)
/* ---------------- a new wing's furniture (Treasury II, H1): along its back and side walls, the doorway kept clear */
function furnishWing(id, b, put, deco){
  const {x, y, w, h} = b, X = x + w - 1, Y = y + h - 1, top = (type, k) => deco.push({c: x + k, r: y - 1, face: 'L', type});
  if (id === 'library'){ for (let k = 0; k < w; k += 2) put(k % 4 ? 'f_bookcase_r' : 'f_bookcase_l', x + k, y); put('f_desk', x + 1, y + 2); put('f_lectern', X - 1, y + 2); put('f_candelabra', x, Y - 1); put('f_desk', x + 1, Y - 2); top('itorch', 1); }
  else if (id === 'observatory'){ put('f_globe', x + 1, y + 1); put('f_maptable', X - 1, y); put('f_desk', X, Y); put('f_candelabra', x, Y); top('itorch', 1); }
  else if (id === 'heroes'){ put('statue', x + 1, Y); put('statue', x + 5, Y); put('f_standard', x, Y);      // the statues along the front, so the portraits and the honours board on the back walls are seen (the user, 11 Nov)
    put('pedestal', x + 2, y + 2); put('pedestal', x + 5, y + 2); put('f_candelabra', X - 1, Y); top('itapestry_l', 1); top('itorch', 4); }
  else if (id === 'menagerie'){ for (let k = 1; k < w; k += 3) put('f_cage', x + k, y); put('f_hay', X, Y); put('f_bucket', X - 1, Y); put('f_hay', X, y + 2); top('itorch', 2); }
  else if (id === 'bathhouse'){ put('f_stove', x, y, {light: 'hearth'}); put('f_sauna_bench', x + 1, y); put('f_tub', x + 3, y); put('f_tub', x + 5, y); put('f_towels', x, Y); put('f_spa_bucket', x + 1, Y); top('itorch', 3); }
}
/* ---------------- the furniture of each room, laid out to its size and tier; the doorway and the way in stay clear */
/* ---------------- another guild's hall (iq-m5-276, sim/rivalhall.js): its rooms laid out the other way about, what
   each keeps more of by the guild's ways, its tables, its yards */
function lookPut(LK, id, b, put){
  if (!LK.flip || !LK.flip[id] || b.door !== 'S') return put;      // (a room with its door to the south turns about its middle; one with a side door keeps its way)
  return (type, x, y, extra) => { const [w] = footOf(type, 0); return put(type, b.x + b.x + b.w - x - w, y, extra); }; }
function lookExtra(LK, id, b, put){ const E = (LK.extra || {})[id]; if (!E) return;
  const spots = [[b.x + b.w - 2, b.y + b.h - 2], [b.x + 1, b.y + b.h - 2], [b.x + Math.floor(b.w/2), b.y + b.h - 2], [b.x + b.w - 2, b.y + 1]];
  E.forEach((type, i) => { for (let k = 0; k < spots.length; k++){ const [x, y] = spots[(i + k + (LK.seed % 4)) % spots.length]; if (put(type, x, y)) break; } }); }
function hallTables(kind, mid, SY, HB, put){
  if (kind === 'long'){ for (const x of [mid - 3, mid + 4]) for (let y = SY + 3; y < HB - 2; y++){ put('f_table', x, y); put('f_bench', x - 1, y); put('f_bench', x + 1, y); } return; }
  if (kind === 'horseshoe'){ for (const x of [mid - 3, mid + 4]) for (let y = SY + 2; y < HB - 3; y++){ put('f_table', x, y); put('f_bench', x + (x < mid ? -1 : 1), y); put('f_bench', x + (x < mid ? 1 : -1), y); } return; }      /* (its two long arms closed at the head by the high table, never a cross row of one-cell tables, R8) */
  if (kind === 'round') for (let y = SY + 3; y < HB - 4; y += 4) for (const x of [mid - 4, mid + 4]){ if (!put('roundboard', x, y)) continue; put('f_stool', x - 1, y); put('f_stool', x + 2, y + 1); put('f_stool', x, y + 2); put('f_stool', x + 1, y - 1); } }      /* (whole round boards, two cells across, never one-cell tables, R8) */
/* another guild's compound laid out the other way about (BC7, iq-m5-306; the user, 17 Nov: "the building positions
   should vary so layout is not predictable"): every cell, piece and building of the estate (x under M) mirrored east for
   west, so its hall, rooms, wings, yards, ward and gate stand on the other hand; each building keeps its own inside (its
   door on the other side, its pieces turned to face the same things), the vault level below is not touched. Cosmetic to
   the look's seed, the same every time for the same guild; the raid is fought on it as built */
const FLIP_ROT = [0, 3, 2, 1], FACED = 4096;      /* (world/catalogue.js faced: a look with its turn in bits 10 and 11) */
function mirrorEstate(o){ const {W, M} = o, mx = x => M - 1 - x;
  for (const A of [o.tiles, o.block, o.fk, o.wk, o.lit]) for (let y = 0; y < o.H; y++){ const r0 = y*W; for (let x = 0; x < M/2; x++){ const a = r0 + x, b = r0 + M - 1 - x, v = A[a]; A[a] = A[b]; A[b] = v; } }
  const kept = [...o.keep]; o.keep.clear(); for (const i of kept){ const x = i % W, y = (i / W) | 0; o.keep.add(x < M ? y*W + mx(x) : i); }
  const rot = v => (v & FACED) ? (v & ~(3 << 10)) | (FLIP_ROT[(v >> 10) & 3] << 10) : v;
  for (const q of o.objs) if (q.x < M){ q.x = M - q.x - (q.w || 1); if (q.v != null) q.v = rot(q.v); }
  for (const p of o.props) if (p.x < M){ p.x = M - p.x; if (p.face === 1 || p.face === 3){ p.face = FLIP_ROT[p.face]; if (p.type !== 'f_screen') p.flip = !p.flip; } }      /* (a screen is alike on both sides: its row runs the same way mirrored, 424) */
  for (const q of o.decals) if (q.c < M) q.c = mx(q.c);
  const flipD = d => d === 'E' ? 'W' : d === 'W' ? 'E' : d;
  for (const rm of Object.values(o.rooms)) if (rm.x < M){ rm.x = M - rm.x - rm.w; rm.door = flipD(rm.door); if (rm.foot) rm.foot = Object.assign({}, rm.foot, {x: M - rm.foot.x - rm.foot.w}); }
  for (const B of o.bld) if (B.x < M){ B.x = M - B.x - B.w; B.ix = M - B.ix - B.iw; B.doors = (B.doors || []).map(([x, y, sx, sy]) => [mx(x), y, -sx, sy]); }
  // the walls' pieces: a north wall's stay on it; a west wall's go to the building's new west wall (the view hangs its own)
  for (const q of o.deco) if (q.c < M){ q.c = mx(q.c); if (q.face === 'R'){ const B = o.bld.find(b => q.c >= b.x && q.c < b.x + b.w && q.r >= b.y && q.r < b.y + b.h); if (B) q.c = B.x; } }
  for (const q of o.traps) if (q.x < M) q.x = M - q.x;
  const R = o.raid, pt = P => P && P[0] < M ? [M - P[0], P[1]] : P, cell = P => P && P[0] < M ? [mx(P[0]), P[1]] : P;
  R.entry = cell(R.entry); R.stairsUp = cell(R.stairsUp); R.hallDoor = pt(R.hallDoor); if (R.gate && R.gate.x < M) R.gate = Object.assign({}, R.gate, {x: M - R.gate.x - R.gate.w}); }
/* the new seat's own ground round its wall (sim/newseat.js, Moving the Seat): the Slowwater running past its west and north
   sides with reeds on the bank; a rock shelf of the Kingsneck's foothills with boulders and fell trees; the Weald's clearing
   edge, old trees close round the wall; the middle of the realm's meadow, loose stones off the mountains and copses. Only outside the wall ring, never on a kept cell */
function seatGrounds(site, o){ const {put, at, tiles, fk, keep, W, H, WALL_RING, hsh} = o, out = (x, y) => x < WALL_RING.x - 1 || y < WALL_RING.y - 1;
  const free = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && !keep.has(i); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!out(x, y) || !free(x, y)) continue; const i = at(x, y), edge = Math.min(x, y), h = hsh(x, y, 41);
    if (site === 'slowwater'){ if (edge <= 2 + (hsh(x >> 2, y >> 2, 42) < .5 ? 1 : 0)){ tiles[i] = T.WATER; continue; } fk[i] = FK.sand; if (h < .3) put('reeds', x, y); }
    else if (site === 'centre'){ const f = hsh(x >> 3, y >> 3, 43); if (edge <= 3 && h < .12) put(h < .05 ? 'boulder' : 'f_rocks', x, y); else if (h > (f > .7 ? .8 : .95)) put(['oak', 'birch', 'larch'][Math.floor(h*50) % 3], x, y); }
    else if (site === 'kingsneck'){ fk[i] = edge <= 3 ? FK.stone : h < .5 ? FK.stone : FK.grass; if (edge <= 2 && h < .45) put(h < .2 ? 'boulder' : 'f_rocks', x, y); else if (h > .82) put(h > .92 ? 'krummholz' : 'larch', x, y); }
    else if (site === 'weald'){ if (h < .42) put(['oak', 'birch', 'fir', 'oak'][Math.floor(h*10) % 4], x, y); } } }
function lookGrounds(LK, o){
  const {put, putV, at, tiles, fk, keep, rooms, YARD, RANGE, ORCHARD, GARDEN, POND, PADDOCK, SQUARE, WALL_RING, hsh} = o;
  const free = (x, y) => { const i = at(x, y); return i >= 0 && tiles[i] === T.FLOOR && !keep.has(i); };
  const scatter = (R, list, step, salt) => { let k = 0; for (let y = R.y + 1; y < R.y + R.h - 1; y += step) for (let x = R.x + 1; x < R.x + R.w - 1; x += step){ if (hsh(x, y, salt) < .25 || !free(x, y)) continue; const t = list[(k++ + (LK.seed % list.length)) % list.length]; put(t, x, y); } };
  // the yard their ways keep: in one of the old grounds by their own hand (the orchard's, the garden's, the range's)
  const yards = [ORCHARD, GARDEN, RANGE, ORCHARD], Y0 = yards[LK.yardAt % yards.length];
  scatter(Y0, LK.yard, 3, 31);
  // their trees, of their country, in the other grounds, and a few in the meadow outside their wall
  const trees = (LK.trees || []).filter(t => t !== 'reeds');
  for (const R of [ORCHARD, GARDEN].filter(R => R !== Y0)) if (trees.length) scatter(R, trees, 3, 32);
  if ((LK.trees || []).includes('reeds')) for (let y = POND.y; y < POND.y + POND.h; y++) for (let x = POND.x; x < POND.x + POND.w; x++) if (hsh(x, y, 33) < .35 && free(x, y)) put('reeds', x, y);
  for (let k = 0; k < 48 && trees.length; k++){ const side = k % 4, x = side === 0 ? 2 + (k*7) % 4 : side === 1 ? WALL_RING.x + WALL_RING.w + 1 + (k % 3) : 2 + Math.floor(hsh(k, 1, 34)*(WALL_RING.x + WALL_RING.w)), y = side < 2 ? 3 + Math.floor(hsh(k, 2, 34)*(WALL_RING.y + WALL_RING.h - 6)) : 1 + (k % 3);
    if (free(x, y)) put(trees[k % trees.length], x, y); }
  // a pond of their own, or a pen for their horses (by their own hand)
  if (LK.pond) for (let y = POND.y + 1; y < POND.y + POND.h - 1; y++) for (let x = POND.x + 1; x < POND.x + POND.w - 1; x++){ const i = at(x, y); if (free(x, y) && !((x === POND.x + 1 || x === POND.x + POND.w - 2) && (y === POND.y + 1 || y === POND.y + POND.h - 2))) tiles[i] = T.WATER; }
  if (LK.pen) for (let y = PADDOCK.y; y < PADDOCK.y + PADDOCK.h; y++) for (let x = PADDOCK.x; x < PADDOCK.x + PADDOCK.w; x++){ const edge = x === PADDOCK.x || y === PADDOCK.y || x === PADDOCK.x + PADDOCK.w - 1 || y === PADDOCK.y + PADDOCK.h - 1;
    if (edge && !(x === PADDOCK.x && Math.abs(y - PADDOCK.y - 3.5) < 1) && free(x, y)) put('fence', x, y, faced(0, x === PADDOCK.x || x === PADDOCK.x + PADDOCK.w - 1 ? 1 : 0)); else if (!edge) fk[at(x, y)] = FK.sand; }
  // their wall towers where they raised them (BC7): one to four along the low wall, by their own hand, never in the gate
  for (const v of LK.towers || []){ const per = 2*(WALL_RING.w + WALL_RING.h), s = Math.floor(v*per), side = s < WALL_RING.w ? 0 : s < WALL_RING.w + WALL_RING.h ? 1 : s < 2*WALL_RING.w + WALL_RING.h ? 2 : 3;
    const tx = side === 0 ? WALL_RING.x + Math.min(s, WALL_RING.w - 3) : side === 2 ? WALL_RING.x + Math.min(s - WALL_RING.w - WALL_RING.h, WALL_RING.w - 3) : side === 1 ? WALL_RING.x + WALL_RING.w - 3 : WALL_RING.x;
    const ty = side === 0 ? WALL_RING.y : side === 2 ? WALL_RING.y + WALL_RING.h - 3 : WALL_RING.y + Math.min(Math.max(0, side === 1 ? s - WALL_RING.w : s - 2*WALL_RING.w - WALL_RING.h), WALL_RING.h - 3);
    if (side === 2 && Math.abs(tx - GATE.x) < GATE.w + 4) continue; putV(LK.country === 'hoarfast' ? 'holdtower' : 'tower', tx, ty, 1, {why: 'structure'}); }
  // the square's centrepiece by their ways, beside the way across
  put(LK.centre, SQUARE.x + 1, SQUARE.y + 2) || put(LK.centre, SQUARE.x + SQUARE.w - 2, SQUARE.y + 2);
  if (rooms.court) rooms.court.name = 'Their square';
}
function furnish(id, b, t, put, deco, decals, K, Q){
  const {x, y, w, h} = b, X = x + w - 1, Y = y + h - 1, cx = x + Math.floor(w/2), cy = y + Math.floor(h/2);
  const top = (type, k) => deco.push({c: x + k, r: y - 1, face: 'L', type: type === 'itorch' ? type : type + '_l'});
  const left = (type, k) => deco.push({c: x - 1, r: y + k, face: 'R', type: type === 'itorch' ? type : type + '_r'});
  const near = b.door === 'E' ? X : b.door === 'W' ? x : null;          // the wall with the door
  const back = b.door === 'E' ? x : b.door === 'W' ? X : x;           // a door to the south: the west wall
  if (id === 'barracks'){
    // soldiers' quarters (iq-m5-334g): two rows of two-tier bunks head to the long walls, the aisle clear, the hearth,
    // the rack and the wash stand against the walls (layQuarters); one bed a hero, two to a bunk (sim/hall.js BEDS)
    const out = layQuarters(b, BEDS_OF('barracks', t), Q.P, Q.free);
    // its common corner (iq-m5-336a): a wing chair in the cell kept clear beside the hearth, turned to the fire
    { const hf = out.fixtures.find(q => q.type === 'f_hearth'); if (hf){ const al = quarterRows(b).alongX, cx = hf.x + (al ? 0 : 1), cyy = hf.y + (al ? 1 : 0); if (Q.free(cx, cyy) && Q.P('hearthchair', cx, cyy, {v: faced(1, al ? 0 : 1)})) out.fixtures.push({type: 'hearthchair', x: cx, y: cyy}); } }
    top('itorch', 2); top('ibanner', Math.min(w - 2, 5)); left('ibanner', 1);
    return out;
  } else if (id === 'tavern'){
    put('f_hearth', back, cy); put('f_barrels', x, y); put('f_barrels', x + 1, y); if (t >= 2) put('f_barrels', x, Y);
    // (iq-m5-336a: trestle boards and their benches in place of the loose stools, more of them as the taproom grows)
    for (let k = 0; k < Math.min(t >= 3 ? 6 : 4, t + 1); k++){ const tx = x + 2 + (k % 2)*5, ty = y + 2 + Math.floor(k / 2)*3; if (ty + 1 >= Y) break; if (Q && Q.P){ Q.P('trestleboard', tx, ty, {v: faced(k & 2, 0)}); Q.P('trestlebench', tx, ty - 1, {v: faced(1, 2)}); Q.P('trestlebench', tx, ty + 1, {v: faced(0, 0)}); } else { put('f_table', tx, ty); put('f_stool', tx - 1, ty); put('f_stool', tx + 1, ty); } }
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
      for (let r = y; r <= Y; r++) if (r !== cy) put('f_screen', px, r, {aim: 1});      /* (one straight row between ward and spa, every panel facing the beds; each had turned to the wall nearest it, some across the row, 424) */
      put('f_stove', x, y, {light: 'hearth'}); put('f_sauna_bench', x + 1, y); put('f_massage', x, cy); put('f_tub', x, Y); put('f_towels', x + 1, Y);
      if (t >= 3){ put('f_fern', x, y + 1); put('f_spa_bucket', x + 1, y + 1); put('f_spa_candles', x + 1, Y - 1); if (cy + 1 < Y) put('f_fern', x, cy + 1); }
      for (let r = y; r <= Y; r++) for (const c of [x, x + 1]) decals.push({c, r, type: 'd_spatile'});
      decals.push({c: x + 1, r: cy, type: 'd_spawet'});
      left('iherbs', 1); if (h > 5) left('iherbs', h - 2); top('iherbs', 0);
    } else left('niche', 1);
    top('itorch', spa ? 3 : 2); if (x0 - x + 3 < w - 1) top('icross', x0 - x + 3);
  } else if (id === 'archive'){
    /* (iq-m5-336b) its back wall in bays of shelving, two cases a bay with a pier between (never a wall of one case copied);
       from tier III, deeper, a second range of cases standing free down the room with the reading tables before it */
    for (let k = 0; k < w; k++) if (k % 3 !== 2) put(k % 6 < 3 ? 'f_bookcase_l' : 'f_bookcase_r', x + k, y);
    put('f_desk', x + 1, cy); put('f_candelabra', x, Y); if (t >= 2){ put('f_lectern', X, cy); put('f_desk', X - 1, Y); } if (t >= 3){ put('f_bookcase_r', x, y + 2); put('f_candelabra', X, y + 2); }      // (iq-m5-073: off the bookcases' end, so the corner behind it is not shut in)
    if (t >= 3 && h >= 8) for (const k of [3, 4, 7, 8]) if (x + k < X - 1) put(k % 2 ? 'f_bookcase_l' : 'f_bookcase_r', x + k, y + 4);
    for (let k = 0; k < 3; k++) decals.push({c: x + 2 + k, r: cy, type: 'd_papers'}); left('niche', 2); top('itorch', 2);
  } else if (id === 'chapel'){
    /* (iq-m5-336b) the altar on its step at the east end of the nave (the north wall), candles either side, the founders'
       saints in the corners; the pews in two blocks either side of the aisle, a few to a block, longer by a pew each tier
       as the nave lengthens; the font by the door from tier II, the urns and the brazier with the tiers */
    put('f_altar', cx, y); put('f_candelabra', cx - 2, y); put('f_candelabra', cx + 2, y); put('statue', x, y); put('statue', X, y);
    const rows = []; for (let row = y + 3; row < Y - 1; row += 2) rows.push(row);
    rows.slice(0, Math.min(rows.length, 1 + t)).forEach((row, i) => { for (const px of [cx - 3, cx + 1]){ if (px <= x || px + 1 >= X) continue;
      if (Q && Q.P) Q.P('pew', px, row, {v: faced((i + (px > cx ? 1 : 0)) & 1, 0), face: [px + 1, y]}); else { put('f_bench', px, row); put('f_bench', px + 1, row); } } });
    decals.push({c: cx, r: y + 1, type: 'd_circle'}); if (t >= 2){ put('f_urn', x, Y); put('f_urn', X, Y); } if (t >= 3) put('brazier', cx, Y);
    top('ibanner', 1); top('ibanner', w - 2); top('itorch', Math.floor(w/2) - 2);
  } else if (id === 'trophy'){
    /* (iq-m5-336b, the user: "composed, decluttered"): the floor kept for the cases, stands and podiums down its middle; a
       pair of armour stands in its front corners; from tier IV the gallery along its far wall, a raised level on posts
       up a ladder at its west end (layLoft, as the lodge's loft, no beds), where the finer pieces stand on show */
    put('istand', x, Y); put('istand', X, Y);
    if (t >= 4 && Q && Q.P && h >= 7){ const G0 = layLoft({x, y, w, h}, 0, {put: (type, xx, yy, o) => Q.P(type, xx, yy, o), putV: (type, xx, yy, v, o) => Q.P(type, xx, yy, Object.assign({v}, o)), K, keepEast: 0, ladder: x, gallery: true}); return {gallery: G0}; }
    left('itorch', 2);
  } else if (id === 'forge'){
    put('iforge', back, y); put('ianvil', x + 2, y + 1); put('f_barrels', X, y); put('icrate', back, Y); if (t >= 2){ put('ianvil', x + 2, Y - 1); put('f_rack', x + 4, y); } if (t >= 3){ put('icrate', x + 4, Y); put('brazier', back, cy); }
    top('itorch', 2); left('chains', 2); for (let k = 0; k < 3; k++) decals.push({c: x + 1 + k, r: cy, type: 'd_ash'});
  } else if (id === 'armoury'){
    // (iq-m5-073) the guild's spare gear in order: a rack and a chest the sim knows (searched in a raid like the forge's);
    // the hall view stands the rest about its walls (view/hallrooms.js: weapon racks, armour stands, a shield rack)
    put('f_rack', x + 1, y); put('ichest', X, Y - 1); if (t >= 2) put('istand', X, y);
  } else if (id === 'maproom'){
    /* (iq-m5-336b) the chart table in the middle (the War Room's at tier IV), the lectern and the plan chests by the back
       wall, the chart room's cases to the east as it widens at tier II */
    if (t >= 4) put('wartable', cx - 1, cy - 1); else { put('f_desk', cx, cy); put('f_desk', cx - 1, cy); }      /* (tier IV the War Room: its table, iq-m5-276) */ put('f_lectern', back, y); put('f_candelabra', back, Y); if (t >= 2){ put('f_bookcase_l', x + 2, y); put('f_bookcase_r', x + 3, y); put('icrate', X, Y); } if (t >= 3) put('statue', X, y);
    for (let k = 0; k < 2; k++) decals.push({c: cx - 1 + k, r: cy + 1, type: 'd_papers'}); top('ibanner', 1); top('itorch', 4);
  } else if (id === 'vault'){
    /* (iq-m5-336b) the coffers along its back walls, the counting desk, the strongboxes; deeper from tier II, its gold in
       iron-bound chests rather than heaps, two statues of the guild's patrons from tier III */
    put('f_gold', x, y); put('icrate', x + 1, y); put('ichest', x, Y); if (t >= 2){ put('ichest', x + 2, Y); put('icrate', x, cy); } if (t >= 3){ put('statue', X - 2, y); put('statue', X, y + 2); } if (t >= 4) put('f_gold', x + 3, y); if (t >= 5) put('ichest', X, Y);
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
