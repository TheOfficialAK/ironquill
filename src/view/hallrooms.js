/* The Guild Quarter's rooms furnished (iq-m5-073; the user, 2 Nov: "ensure all the rooms have nicely drawn and detailed
   inner furniture and assets on the walls and floor, for rooms i feel only the front wall should be lowered, and the
   back 2 walls be opaque ... so we can have nice wall decorations"). The hall view's own dressing (view/hallmap.js
   dress calls these after the sim's furniture, sim/hallgrid.js furnish, is laid): each room's furniture by its use and
   tier, through the World Builder's placer (src/world/place.js: never on a doorway or a kept walk, never where something
   stands or someone works, turned to its wall or its table, and the dress's own check that the way through stays open);
   rugs, rushes and straw on the floor; and the wall pieces (view/walldeco.js) hung on its two back walls, which stand
   (view/hallmap.js d.back). Tall things keep to the back walls, low things to the front, so the room reads across; a
   third to a half of the floor is furnished (tools/police/hallrooms.mjs measures it). Cosmetic only: nothing here
   reaches the sim (a raid is fought on the sim's own grid, sim/hallgrid.js). No random numbers: a room is furnished the
   same way every time. */

/* the wall pieces two cells long (view/walldeco.js pieceSpan says the same; the policing holds them together) */
import { wantsWall } from '../world/placerules.js';      // the atlas's wall pieces (place3)
import { faced, DIRS, modelOf, lookOf, rotOf, frontOf, CATALOGUE } from '../world/catalogue.js';
import { MODELS } from './propart.js';
import { pieceKey, stripKey, segN, segRects } from './steady.js';
import { USES, useSpots } from '../world/uses.js';      // (twice the art: a new piece nobody can reach to use taken out again)      // a great hearth turned to its wall (the user, 28 Nov)
import { FAMILY } from '../sim/alastair.js';      // Jovane's raised chair kept for her (iq-m5-336m)
export const SPAN = {wd_tapestry: 2, wd_rack: 2, wd_xbows: 2, wd_map: 2, wd_honours: 2, wd_plans: 2, wd_arras: 3, wd_carveddoor: 2, wd_asclikeness: 2,
  wd_hearth: 2, wd_armsrack: 2, wd_casks: 2, wd_herbrack: 2, wd_pells: 2, wd_waterbutt: 2, wd_chronicles: 2, wd_scholardesk: 2, wd_bellows: 2, wd_finetools: 2, wd_oilbench: 2, wd_saints: 2, wd_realmchart: 2, wd_irondoor: 2};      // (each room's own finishing touches, the owner 12 Dec)
/* what hangs on each building's back walls, by room: L the north wall's inside, R the west wall's; gap the cells left
   between pieces (the wall's dressing never twice running, src/world/place.js). itorch: a wall torch (it gives light),
   wd_*: a hand-drawn piece with its look [type, v]. From tier: [type, v, tier] */
export const HANG = {
  // (the great hall's tier is its condition, 1 patched up to 5 proud: a bare hall gets its finery as it is mended)
  great:     {L: [['wd_banner', 0, 2], ['itorch'], ['wd_honours', 0, 0, 'fame'], ['wd_tapestry', 0, 3], ['itorch'], ['wd_window', 0], ['wd_arms', 0, 2], ['itorch'], ['wd_banner', 1, 2], ['wd_tapestry', 1, 4], ['itorch'], ['wd_window', 0], ['wd_board', 0], ['wd_beam', 0, 5], ['wd_banner', 2, 5]],
              R: [['wd_gallery', 2, 3], ['wd_window', 0], ['wd_taken', 0, 1, 'taken0'], ['itorch'], ['wd_portrait', 0, 3], ['wd_taken', 0, 1, 'taken1'], ['wd_banner', 0, 2], ['itorch'], ['wd_taken', 0, 1, 'taken2'], ['wd_portrait', 5, 4], ['wd_window', 0], ['wd_taken', 0, 1, 'taken3'], ['wd_ascbanner', 0, 1, 'ascb0'], ['wd_ascbanner', 1, 1, 'ascb1'], ['wd_pegs', 1]]},      // (wd_taken: banners taken in raids, iq-m5-276)
  barracks:  {L: [['wd_pegs', 0], ['itorch'], ['wd_shield', 0], ['wd_board', 0]], R: [['wd_rack', 0], ['itorch'], ['wd_pegs', 1], ['wd_window', 0], ['wd_shield', 0]]},
  tavern:    {L: [['wd_shelf', 2], ['itorch'], ['wd_herbs', 1], ['wd_window', 0], ['wd_board', 0], ['itorch'], ['wd_shelf', 3]], R: [['wd_shelf', 0], ['itorch'], ['wd_portrait', 2], ['wd_window', 0]]},
  infirmary: {L: [['wd_herbs', 0], ['wd_shelf', 0], ['itorch'], ['wd_window', 0], ['wd_herbs', 2], ['wd_sconce', 0]], R: [['wd_shelf', 0], ['wd_herbs', 1], ['itorch'], ['wd_window', 0]]},
  forge:     {L: [['wd_tools', 0], ['itorch'], ['wd_rack', 0, 2], ['wd_window', 0], ['wd_tools', 1]], R: [['wd_tools', 0], ['itorch'], ['wd_window', 0]]},
  armoury:   {L: [['wd_rack', 0], ['wd_shield', 0], ['itorch'], ['wd_armour', 0, 2], ['wd_arms', 0]], R: [['wd_arms', 0], ['wd_rack', 1, 2], ['itorch'], ['wd_armour', 1], ['wd_banner', 0, 3]]},
  vault:     {L: [['wd_shield', 0], ['itorch'], ['wd_board', 0]], R: [['itorch'], ['wd_arms', 0]]},
  archive:   {L: [['wd_window', 0], ['wd_shelf', 1], ['itorch'], ['wd_map', 0, 2], ['wd_portrait', 1]], R: [['wd_shelf', 1], ['itorch'], ['wd_portrait', 6], ['wd_window', 0]]},
  chapel:    {L: [['wd_window', 4], ['wd_sconce', 0], ['wd_banner', 1], ['wd_sconce', 0], ['wd_window', 4]], R: [['wd_window', 4], ['wd_sconce', 0], ['wd_tapestry', 2, 2], ['wd_sconce', 0]]},
  trophy:    {fixed: [['L', -1], ['R', -1]]},      // (iq-m5-335l: its back walls hung with trophies, a torch in each far corner only)
  // the Garrison Ward (iq-m5-218, G4): the mess hall's shelves and the guild's banner, each lodging's pegs, racks and a window
  mess:         {L: [['wd_shelf', 2], ['itorch'], ['wd_banner', 0, 0], ['wd_window', 0], ['itorch'], ['wd_herbs', 1]], R: [['itorch'], ['wd_shelf', 0], ['wd_window', 0]]},
  bunkhouse:    {L: [['wd_pegs', 0], ['itorch'], ['wd_window', 0], ['wd_pegs', 1], ['itorch'], ['wd_shield', 0]], R: [['wd_pegs', 1], ['itorch'], ['wd_window', 0]]},
  captains:     {L: [['wd_map', 0], ['itorch'], ['wd_shield', 0], ['wd_window', 0], ['itorch'], ['wd_banner', 0, 0], ['wd_pegs', 0]], R: [['itorch'], ['wd_board', 0]]},
  longbarracks: {L: [['wd_rack', 0], ['itorch'], ['wd_window', 0], ['wd_pegs', 1]], R: [['wd_pegs', 0], ['itorch'], ['wd_window', 0], ['wd_shield', 0], ['itorch'], ['wd_rack', 1], ['wd_window', 0], ['wd_pegs', 1]]},
  keep:         {L: [['wd_arms', 0], ['itorch'], ['wd_banner', 0, 0], ['wd_window', 0]], R: [['wd_rack', 0], ['itorch'], ['wd_shield', 0], ['wd_window', 0]]},
  dormer:       {L: [['wd_pegs', 0], ['itorch'], ['wd_window', 0], ['wd_shelf', 2], ['itorch'], ['wd_pegs', 1]], R: [['wd_window', 0], ['itorch'], ['wd_shield', 0]]},      // (12 Dec: the Dormer House's cloaks on pegs, a shelf and its lights)
  maproom:   {L: [['wd_map', 1], ['itorch']], R: [['wd_window', 0], ['wd_portrait', 3]]},
  lodge:     {L: [['wd_pegs', 2], ['itorch'], ['wd_shelf', 2], ['wd_herbs', 0]], R: [['wd_shelf', 3], ['itorch']]},
  guest:     {L: [['wd_window', 0], ['itorch'], ['wd_portrait', 7]], R: [['wd_pegs', 1], ['itorch']]},
  counting: {L: [['wd_tally', 0], ['itorch'], ['wd_map', 0], ['wd_window', 0]], R: [['itorch'], ['wd_portrait', 0]]},      // (RAID-HALL: the tally boards and the realm's map over the shelves)
  staffhouse: {L: [['wd_pegs', 2], ['itorch'], ['wd_shelf', 1], ['itorch'], ['wd_pegs', 0], ['wd_window', 0]], R: [['itorch'], ['wd_herbs', 0]]},      // (iq-m5-349: the staff's cloaks on pegs, their shelf and lights)
  gatelodge: {L: [['wd_board', 0], ['itorch'], ['wd_xbows', 1], ['wd_rack', 1], ['itorch'], ['wd_shield', 0]], R: [['wd_pegs', 0], ['itorch'], ['wd_arms', 0]]},      // (12 Dec: the watch's roster over the off-watch's corner, then the armaments wall over the racks: crossbows, a rack of blades, a shield)
  stables:   {L: [['wd_pegs', 1], ['itorch'], ['wd_tools', 0], ['wd_window', 0]], R: [['itorch'], ['wd_pegs', 2]]},
  library:   {L: [['wd_window', 0], ['itorch']], R: [['wd_shelf', 1], ['wd_portrait', 4], ['itorch']]},
  observatory: {L: [['wd_map', 2]], R: [['wd_window', 0], ['itorch']]},
  heroes:    {L: [['wd_arms', 0], ['wd_banner', 0], ['itorch'], ['wd_portrait', 8, 0, 'face0'], ['wd_honours', 0, 0, 'fame'], ['wd_portrait', 9, 0, 'face1'], ['wd_banner', 1]], R: [['wd_asclikeness', 0, 0, 'ascx0'], ['wd_portrait', 9, 0, 'face2'], ['itorch'], ['wd_asclikeness', 1, 0, 'ascx1'], ['wd_portrait', 10, 0, 'face3']]},
  menagerie: {L: [['wd_tools', 0], ['itorch'], ['wd_pegs', 1]], R: [['itorch'], ['wd_herbs', 1]]},
  bathhouse: {L: [['wd_shelf', 3], ['itorch'], ['wd_window', 0], ['wd_pegs', 2]], R: [['wd_herbs', 0], ['itorch']]},
  // the rooms' wings (iq-m5-336a, iq-m5-336b): each its own back walls hung by its use
  tavern_store:     {L: [['itorch'], ['wd_shelf', 2]], R: [['wd_pegs', 1], ['itorch']]},
  tavern_stable:    {L: [['wd_pegs', 2]], R: [['itorch'], ['wd_tools', 0]]},
  great_aislew:     {L: [['itorch']], R: [['wd_banner', 1], ['itorch'], ['wd_window', 0], ['wd_banner', 2], ['itorch']]},
  great_aislee:     {L: [['itorch']], R: [['wd_window', 0], ['itorch'], ['wd_banner', 0]]},
  barracks_wash:    {L: [['wd_pegs', 2], ['itorch'], ['wd_shelf', 3]], R: [['itorch'], ['wd_pegs', 0]]},
  infirmary_ward:   {L: [['wd_herbs', 2], ['itorch'], ['wd_sconce', 0]], R: [['wd_window', 0], ['itorch'], ['wd_shelf', 0], ['wd_herbs', 1]]},
  infirmary_bath:   {L: [['wd_shelf', 3], ['itorch']], R: [['wd_herbs', 0]]},
  forge_coal:       {L: [['wd_tools', 1], ['itorch']], R: [['itorch']]},
  forge_foundry:    {L: [['wd_tools', 0], ['itorch'], ['wd_tools', 1]], R: [['itorch']]},
  armoury_store:    {L: [['wd_rack', 1], ['itorch']], R: [['wd_shield', 0], ['itorch']]},
  trophy_beasts:    {L: [['itorch'], ['wd_banner', 1], ['itorch']], R: [['wd_window', 4], ['itorch'], ['wd_window', 4]]},
  archive_muniment: {L: [['itorch']], R: [['wd_shelf', 1], ['itorch'], ['wd_map', 0], ['wd_shelf', 1]]},
  vault_guard:      {L: [['wd_shield', 0], ['itorch'], ['wd_board', 0], ['wd_pegs', 0]], R: [['itorch']]},
  yard_shed:        {L: [['wd_rack', 0], ['itorch']], R: [['wd_pegs', 1], ['itorch']]},
  quarters:  {L: [['wd_window', 0], ['wd_portrait', 2], ['itorch'], ['wd_arms', 0], ['wd_shelf', 1], ['wd_banner', 0]], R: [['itorch'], ['wd_window', 0], ['wd_laurels', 0]], gap: 1}};      // the Master Emeritus's house (iq-m5-321)

/* the wall pieces hung on a building's two back walls: the sim's old dressing on those walls (its torches and banners,
   sim/hallgrid.js) taken down first, so every piece is drawn one way. B: the building (L.bld), t its tier */
/* the Hall of Fame on the walls (iq-m5-191; sim/fame.js wallOf, set by view/hallmap.js before it dresses the hall): the
   honours board's rows, and the portrait looks of the heroes with honours for the hall of heroes wing. A 'fame' piece
   hangs only once there is an honour to show; a 'faceN' portrait shows the Nth such hero (else the wing's own look) */
let FAME = {rows: 0, faces: []};
export function setFameWall(W){ FAME = W || {rows: 0, faces: []}; }
let TAKEN_N = 0;
/* how many banners taken in raids hang in the great hall (iq-m5-276; view/walldeco.js setTaken holds their colours) */
export function setTakenWall(n){ TAKEN_N = Math.min(4, n | 0); }
/* Ascension's own (R9): how many Ascended heroes' banners (from VII) and likenesses (from X) hang; their looks in view/walldeco.js */
let ASC_B = 0, ASC_X = 0;
export function setAscHang(b, x){ ASC_B = Math.min(2, b | 0); ASC_X = Math.min(2, x | 0); }
const fameEntry = q => { if (q[3] === 'fame') return FAME.rows ? [q[0], FAME.rows, q[2]] : null;
  if (/^ascb\d$/.test(q[3] || '')){ const i = +q[3].slice(4); return i < ASC_B ? [q[0], i, q[2]] : null; }
  if (/^ascx\d$/.test(q[3] || '')){ const i = +q[3].slice(4); return i < ASC_X ? [q[0], ASC_B + i, q[2]] : null; }
  if (/^taken\d$/.test(q[3] || '')){ const i = +q[3].slice(5); return i < TAKEN_N ? [q[0], i, q[2]] : null; }
  if (/^face\d$/.test(q[3] || '')){ const f = FAME.faces[+q[3].slice(4)]; return [q[0], f != null ? f : q[1], q[2]]; } return q; };
const QUARTERS = new Set(['barracks', 'bunkhouse', 'dormer', 'longbarracks', 'keep', 'lodge', 'staffhouse']), TALL_AT_WALL = new Set(['f_bunk', 'locker', 'f_hearth', 'loftladder', 'loftdeck', 'loftbed']);      // (the lodge's loft against its back wall, iq-m5-336a)
/* a room's finishing touches past tier V (iq-m5-341, sim/livery.js finishesOf): {room: [wall piece]}, set by the hall's view */
let FINISHES = {};
export function setFinishes(map){ FINISHES = map || {}; }
export function hangWalls(d, B, t){
  /* (a building still being raised has nothing hung on its walls until it is finished, iq-m5-337c: at stage 3 and 4 its back
     walls stand at the usual zoom bare, with the scaffold and the materials; a new tier on a standing building is 'built' and
     keeps what it had) */
  if (!B || B.state !== 'built') return 0;
  const H = HANG[B.id]; if (!H || !d.back) return 0; const W = d.W, gap = H.gap || 1;
  const taken = new Set(), wall = (c, r) => c >= 0 && r >= 0 && c < W && r < d.H && d.back[r*W + c] && d.tiles[r*W + c] === 0 && !taken.has(c + ',' + r);
  const runs = {L: [], R: []}; for (let c = B.ix; c < B.ix + B.iw; c++) runs.L.push([c, B.y]); for (let r = B.iy; r < B.iy + B.ih; r++) runs.R.push([B.x, r]);
  /* (in a sleeping room nothing hung behind what stands tall against the wall, iq-m5-335p: a bunk's head, a locker, the
     hearth's breast, the ladder; the piece rose half hidden above the bunk and read as drawn through it) */
  const tall = new Set(); if (QUARTERS.has(B.id)) for (const p of (d.props || []).concat(d.objs || [])) if (TALL_AT_WALL.has(p.type)) tall.add(Math.floor(p.x) + ',' + Math.floor(p.y));
  const before = (face, c, r) => face === 'L' ? tall.has(c + ',' + (r + 1)) : tall.has((c + 1) + ',' + r);
  let n = 0;
  // the finishing touches first, each on the longer back wall's middle (else the other's), what is hung after keeping clear
  for (const type of FINISHES[B.id] || []){ const span = SPAN[type] || 1; let done = false;
    for (const face of runs.R.length >= runs.L.length ? ['R', 'L'] : ['L', 'R']){ const cells = runs[face], mid = Math.floor((cells.length - span)/2);
      for (let o = 0; o < cells.length && !done; o++){ const i = mid + (o % 2 ? -(o + 1) >> 1 : o >> 1); if (i < 1 || i + span > cells.length) continue; const seg = cells.slice(i, i + span);
        if (!seg.every(([c, r]) => wall(c, r) && !before(face, c, r))) continue; const [c, r] = seg[0];
        d.deco.push({c, r, face, type, k: 'wd', v: 0, span, hall: true, finish: true}); for (const [cc, rr] of seg) taken.add(cc + ',' + rr);
        for (const [cc, rr] of [cells[i - 1], cells[i + span]].filter(Boolean)) taken.add(cc + ',' + rr); n++; done = true; }
      if (done) break; } }
  if (H.fixed){ for (const [face, k] of H.fixed){ const cells = runs[face], q = cells[k < 0 ? cells.length + k : k]; if (q && wall(q[0], q[1])){ d.deco.push({c: q[0], r: q[1], face, type: 'itorch', hall: true}); n++; } } return n; }
  for (const face of ['L', 'R']){ const list = (H[face] || []).map(fameEntry).filter(q => q && (q[2] || 0) <= t), cells = runs[face]; if (!list.length) continue;
    let i = face === 'L' ? 1 : 0, k = 0, last = null, tries = 0;
    while (i < cells.length && tries++ < 64){ let q = list[k % list.length]; if (q[0] === last && list.length > 1){ k++; q = list[k % list.length]; }
      const span = SPAN[q[0]] || 1, ok = cells.slice(i, i + span).length === span && cells.slice(i, i + span).every(([c, r]) => wall(c, r) && !before(face, c, r));
      if (!ok){ i++; continue; }
      const [c, r] = cells[i]; d.deco.push(q[0] === 'itorch' ? {c, r, face, type: 'itorch', hall: true} : {c, r, face, type: q[0], k: 'wd', v: q[1] || 0, span, hall: true});
      last = q[0]; k++; n++; i += span + gap + ((c*7 + r*3) % 5 === 0 ? 1 : 0); } }      // (a cell more now and then: a hand's rhythm, not a ruler's)
  return n; }

/* each room's furniture: [type, x, y, v, o, tier] in its own inner cells (a negative x or y counts from the far side);
   o.face: a point in the room's cells to turn to (a chair to its table, a settle to the hearth). Tall things against the
   two back walls (y 0, x 0), low ones towards the front */
const at = (b, x, y) => [b.x + (x < 0 ? b.w + x : x), b.y + (y < 0 ? b.h + y : y)];
export const FURNISH = {
  /* (iq-m5-348: the hall half as big again each way; its east side read from its east wall, x < 0, the hearth half way down) */
  great: [['dresser', 2, 0, 0], ['barrelstack', -3, 0, 1], ['crate', -2, 0, 0], ['settle', 2, 12, 0, {face: [0, 12]}], ['chair', 1, 11, 0, {face: [0, 12]}], ['chair', 1, 13, 1, {face: [0, 12]}],
    ['chair', -2, 11, 0, {face: [-1, 12]}], ['chair', -2, 13, 1, {face: [-1, 12]}], ['settle', -3, 12, 1, {face: [-1, 12]}], ['f_candelabra', 2, 2, 0], ['f_candelabra', -3, 2, 0], ['armourstand', 0, 2, 0, null, 2],
    ['weaponrack', -1, 2, 2, null, 2], ['gearchest', 0, -1, 0], ['crate', 1, -1, 1], ['gearchest', -1, -1, 1], ['f_bench', 2, 6, 0], ['f_bench', 2, 17, 0], ['f_bench', -3, 6, 0], ['f_bench', -3, 17, 0],
    ['pot', 0, 8, 0, null, 3], ['pot', -1, 16, 1, null, 3]],
  tavern: [['counter', 8, 0, 0], ['counter', 9, 0, 1], ['counter', 10, 0, 0], ['barrelstack', 11, 0, 2], ['dresser', 6, 0, 1], ['f_kegs', 12, 0, 0], ['settle', 1, 3, 0, {face: [0, 4]}], ['settle', 1, 5, 1, {face: [0, 4]}],
    ['f_table', 8, 4, 0], ['chair', 7, 4, 0, {face: [8, 4]}], ['chair', 9, 4, 1, {face: [8, 4]}], ['chair', 8, 5, 0, {face: [8, 4]}], ['longtable', 3, 6, 1], ['cookpot', 1, 6, 0], ['crate', 12, 6, 0], ['f_stool', 10, 2, 0], ['f_kegs', 13, 2, 1, null, 4], ['longtable', 3, 3, 0, null, 4], ['barrelstack', 0, 0, 1, null, 5], ['f_lamp', 12, 6, 0, null, 5]],
  infirmary: [['washstand', 11, 3, 0], ['f_desk', 9, 3, 0], ['chair', 9, 4, 0, {face: [9, 3]}], ['chair', 6, 2, 1, {face: [6, 0]}], ['chair', 6, 5, 0, {face: [6, 7]}], ['gearchest', 11, 5, 0], ['f_fern', 11, 1, 0, null, 4], ['f_fern', 8, 5, 1, null, 4], ['f_screen', 5, 3, 0, null, 5], ['f_candelabra', 10, 1, 0, null, 5]],
  forge: [['quench', 3, 1, 0], ['quench', 3, 4, 1, null, 2], ['weaponrack', 6, 0, 0], ['armourstand', 7, 0, 1, null, 2], ['sacks', 7, 5, 0], ['barrelstack', 8, 5, 1], ['gearchest', 0, 5, 1],
    ['f_table', 6, 3, 0], ['f_stool', 6, 4, 0], ['crate', 5, 5, 1], ['woodstack', 0, 0, 0, null, 2], ['anvil', 4, 0, 1, null, 4], ['quench', 5, 1, 1, null, 4], ['grindstone', 8, 2, 0, null, 5], ['weaponrack', 8, 0, 1, null, 5]],
  armoury: [['weaponrack', 2, 0, 0], ['weaponrack', 4, 0, 1, null, 2], ['armourstand', 0, 1, 0], ['armourstand', 0, 3, 1, null, 2], ['armourstand', 3, 0, 2, null, 3], ['shieldrack', 5, 1, 0], ['gearchest', 5, 3, 0],
    ['gearchest', 1, 5, 1, null, 2], ['f_table', 2, 2, 0], ['f_stool', 3, 2, 0], ['grindstone', 5, 5, 0, null, 3], ['shieldrack', 0, 5, 1, null, 3], ['armourstand', 1, 0, 1, null, 4], ['weaponrack', 3, 5, 0, null, 4], ['armourstand', 4, 3, 2, null, 5], ['armourstand', 1, 3, 1, null, 5]],
  vault: [['gearchest', 0, 1, 0], ['gearchest', 0, 5, 1], ['strongbox', 1, 6, 0], ['strongbox', 2, 0, 0], ['f_desk', 2, 3, 0], ['chair', 2, 4, 0, {face: [2, 3]}], ['crate', 5, 5, 0], ['f_candelabra', 1, 3, 0], ['strongbox', 4, -1, 1, null, 2], ['gearchest', -1, -2, 0, null, 3], ['crate', 1, -3, 1, null, 3], ['f_candelabra', 3, -2, 1, null, 3], ['sacks', 5, 4, 0, null, 3], ['crate', 1, 1, 1, null, 3], ['strongbox', 0, 6, 1, null, 3], ['gearchest', 5, 7, 0, null, 3], ['crate', 0, 7, 0, null, 3]],      /* (RAID-HALL: the annex behind the great hall filled to its tier) */      // (iq-m5-336b: the deeper strongroom's chests and its second light)
  vault_guard: [['f_stool', 1, 1, 0], ['crate', 2, 4, 0]],      // (RAID-HALL: the guardroom on the annex's east side, a stool at its table and a crate)
  archive: [['chair', 2, 3, 0, {face: [1, 3]}], ['chair', 9, 5, 0, {face: [10, 5]}], ['f_table', 7, 2, 0], ['f_table', 8, 2, 0], ['chair', 7, 3, 0, {face: [7, 2]}], ['chair', 8, 3, 1, {face: [8, 2]}],
    ['f_globe', 9, 1, 0, null, 2], ['f_bookcase_r', 0, 1, 0, null, 2], ['f_candles', 4, 4, 0], ['f_lectern', 4, 1, 0, null, 4], ['f_lectern', 6, 1, 1, null, 4], ['f_maptable', 5, 4, 0, null, 5], ['f_candelabra', 10, 0, 0, null, 5],
    ['f_table', 2, -3, 1, null, 3], ['f_table', 3, -3, 0, null, 3], ['chair', 2, -2, 0, {face: [2, -3]}, 3], ['chair', 4, -3, 1, {face: [3, -3]}, 3], ['f_desk', 8, -3, 0, null, 3], ['chair', 8, -2, 1, {face: [8, -3]}, 3], ['crate', -1, -2, 0, null, 3], ['f_candles', 6, -3, 0, null, 4], ['f_bookcase_r', 0, -4, 1, null, 4]],      // (iq-m5-336b: from tier III its reading tables and a clerk's desk before the free-standing cases, a crate of new books by the door)
  chapel: [['f_lectern', 2, 1, 0], ['candles', 8, 1, 0], ['f_urn', 0, 3, 0], ['f_urn', 9, 3, 1], ['candles', 2, 0, 1, null, 4], ['f_urn', 5, 2, 0, null, 4], ['f_candelabra', 0, -3, 0, null, 2], ['f_candelabra', 9, -3, 1, null, 2], ['washstand', 9, -2, 0, null, 3], ['f_bench', 0, -2, 0, null, 3], ['f_urn', 4, -1, 1, null, 3], ['f_fern', 1, 2, 0, null, 3]],      // (iq-m5-336b: its pews the sim's, two blocks either side of the aisle)
  trophy: [['f_candelabra', 3, 0, 0], ['f_candelabra', 9, 0, 1], ['f_candelabra', 4, -1, 0], ['f_candelabra', 7, -1, 1], ['f_bench', 1, -3, 0], ['f_bench', 11, -3, 1], ['armourstand', -1, 2, 0], ['shieldrack', -1, 4, 0], ['armourstand', -1, 6, 1, null, 2], ['shieldrack', -1, 0, 1, null, 2], ['f_urn', 1, -1, 0, null, 2],
    ['weaponrack', -1, 1, 0], ['armourstand', -1, 3, 1], ['weaponrack', -1, 5, 1], ['f_urn', 0, 2, 0], ['f_skulls', 0, 4, 0], ['f_urn', 0, 6, 1], ['f_bench', -4, -3, 0],
    ['shieldrack', -1, 7, 0, null, 2], ['weaponrack', -1, 8, 0, null, 2], ['f_skulls', 0, 8, 1, null, 2], ['f_urn', 0, -3, 0, null, 2], ['f_bench', 4, -3, 1, null, 2], ['f_candelabra', -3, -1, 0, null, 2]],      // (iq-m5-336b, composed: candles flanking the grand piece and the way in, benches to sit and look, arms on stands down the east side; its middle for the cases and stands either side of the aisle, its back walls for the trophies)
  trophy_beasts: [['f_urn', -1, 1, 0], ['f_skulls', -1, 3, 0], ['f_candelabra', -1, 6, 1], ['f_skulls', -1, 8, 1], ['f_urn', -1, -1, 1], ['f_skulls', 0, 2, 1], ['f_urn', 0, 8, 0], ['f_candelabra', 0, -1, 0]],      // (11 Dec: the beast wing's sides dressed, its middle kept for the great beasts and the way through from the hall)
  maproom: [['chair', 3, 2, 0, {face: [2, 2]}], ['candles', 3, 4, 0], ['f_globe', -2, 1, 0, null, 2], ['chair', -2, 3, 1, {face: [-2, 1]}, 2], ['f_candelabra', -1, 0, 0, null, 2], ['crate', -1, -2, 1, null, 3]],      // (iq-m5-336b: the chart room to the east, its globe and a chair at it)
  /* (the Barracks and the lodgings: soldiers' quarters laid with their bunks, a footlocker at each one's foot, and Captains' Row a room
     each, sim/hallgrid.js layQuarters and layCaptains, iq-m5-334g: nothing more in their sleeping rooms) */
  lodge: [['cookpot', 0, 8, 0], ['woodstack', 0, 6, 0], ['pot', 4, 9, 1], ['f_fern', -2, 4, 0], ['crate', 3, -1, 0], ['sacks', 4, -1, 1], ['pot', -3, -1, 0]],      /* (iq-m5-336a: its living room and its loft laid by sim/hallgrid.js layLoft; the stools and the ladder to nothing gone) */
  guest: [['dresser', 3, 2, 1], ['washstand', 3, 4, 0]],      /* (its chairs the new living ones, sim/hallgrid.js, iq-m5-336a) */
  gatelodge: [['weaponrack', 0, 0, 0], ['gearchest', 0, 2, 0], ['f_candelabra', 3, 2, 0]],
  stables: [['trough', 5, 2, 0], ['sacks', 0, 3, 0], ['f_rack', 7, 2, 0], ['f_bucket', 0, 1, 0]],
  library: [['chair', 2, 2, 0, {face: [1, 2]}], ['f_globe', 3, 4, 0]],
  observatory: [['chair', 0, 1, 0, {face: [1, 1]}]],
  heroes: [['f_bench', 3, 4, 0], ['f_candelabra', 0, 2, 0]],
  menagerie: [['sacks', 0, 4, 0], ['haystack', 0, 2, 0], ['trough', 3, 4, 0], ['woodstack', 0, 1, 1]],
  bathhouse: [['f_bench', 2, 2, 0], ['washstand', 5, 2, 0]],
  // the Master Emeritus's house (iq-m5-321): the wardrobe, Truehold's stand and his armour on its stand (gilt), the writing
  // desk by the window, Jovane's corner with her toy chest and rocking horse beside her bed; the door's way kept clear.
  // Since iq-m5-336m (the user, 26 Nov: "chairs look wrong, and there should be a nice sofa facing the fireplace and a grand
  // round dining table"): the hearth corner, a velvet sofa turned to the fire across its rug, a tea table before it and a
  // candlestick table at its end, a wing chair either side of the hearth turned to it; the grand round table in the
  // room's east half on its own rug, its carved chairs round it each turned to its middle, Jovane's raised chair kept at
  // it beside her mother's (own: hers alone)
  quarters: [['wardrobe', 3, 0, 1], ['swordstand', 4, 0, 0], ['armourstand', 9, 0, 2], ['f_desk', 11, 0, 0], ['chair', 11, 1, 0, {face: [11, 0]}], ['f_candelabra', 12, 0, 0],
    ['toychest', 7, 0, 0], ['rockinghorse', 8, 2, 0],
    ['sofa', 3, 5, 0, {face: [0, 5]}], ['teatable', 2, 6, 0], ['teatable', 3, 7, 1], ['hearthchair', 1, 4, 2, {face: [0, 6]}], ['hearthchair', 1, 8, 2, {face: [0, 6]}],
    ['famtable', 8, 4, 0], ...[[8, 3], [9, 3], [7, 4], [7, 5], [10, 4], [10, 5], [8, 6]].map(([x, y]) => ['famchair', x, y, (x + y) & 1, {face: [8.5, 4.5]}]), ['highchair', 9, 6, 0, {face: [8.5, 4.5], own: FAMILY.jovane.id}],
    ['dresser', 12, 4, 0], ['washstand', 12, 2, 0], ['pot', 12, 8, 0], ['f_fern', 0, 9, 0], ['f_candelabra', 0, 4, 0], ['f_candles', 10, 0, 0], ['f_urn', 12, 6, 0]]};
/* the floor's own: rugs before the hearths and down the reading room, rushes and straw where people sleep and eat, ash
   round the forge; [decal, x, y, w, h] in the room's cells, each cell its own decal (laid under what stands there) */
export const FLOOR = {
  great: [['d_straw', 2, 19, 2, 1], ['d_straw', -4, 19, 2, 1]],      /* (its runners, its hearths' rugs and the high table's carpet: view/feasthall.js, iq-m5-320) */
  tavern: [['d_rug', 1, 3, 2, 2], ['d_straw', 4, 2, 3, 1], ['d_straw', 9, 6, 2, 1]],
  forge: [['d_ash', 4, 2, 2, 2], ['d_ash', 8, 1, 1, 3]], armoury: [['d_rug', 2, 3, 2, 2], ['d_straw', 4, 4, 1, 1]], archive: [['d_rug', 6, 3, 3, 2], ['d_papers', 3, 2, 1, 1]],
  chapel: [['d_runner', 4, 1, 2, 6]], maproom: [['d_papers', 3, 3, 1, 1]], vault: [['d_coins', 3, 5, 1, 1]], lodge: [['d_rug', 1, 3, 2, 1]], guest: [['d_rug', 1, 2, 2, 2]],
  stables: [['d_straw', 1, 2, 4, 2]], library: [['d_rug', 1, 3, 3, 2]], heroes: [['d_rug', 2, 2, 4, 1]],
};
/* rooms whose carpets are laid as whole woven pieces (view/carpet.js, iq-m5-320), not cell by cell: [x, y, w, h, pattern] in
   the room's cells (fractional), under what stands on them. The Master Emeritus's house (iq-m5-321; the user, 18 Nov: "a
   proper rectangular rug ... laid neatly"): a great rug in the middle of the room before the bed, and one under their
   round table, apart, each with its border and fringe */
export const RUGS = {lodge: [[1.1, 5.7, 3.1, 3.4, 'lattice']], quarters: [[2.5, 1.2, 4.0, 2.6, 'medallion'], [.8, 4.3, 3.1, 4.4, 'medallion', 'crimson'], [6.5, 2.6, 5, 5, 'lattice']]};
export function layRugs(L, d){ let n = 0;
  for (const B of L.bld || []){ if (B.state !== 'built' || !RUGS[B.id]) continue; const b = {x: B.ix, y: B.iy, w: B.iw, h: B.ih};
    RUGS[B.id].forEach(([x, y, w, h, pat, pal], k) => { (d.carpets || (d.carpets = [])).push({rects: [[b.x + x, b.y + y, w, h]], kind: 'rug', pal: pal || ROOM_PAL[B.id] || 'royal', pat, worn: 0, id: 3210 + k, hall: B.id}); n++; }); }
  return n; }
/* each room's carpets in its own colours (iq-m5-320, view/carpet.js CARPET_PALS): woven pieces painted into the floor */
export const ROOM_PAL = {lodge: 'ochre', quarters: 'royal', barracks: 'madder', tavern: 'ochre', armoury: 'forest', archive: 'royal', chapel: 'crimson', guest: 'plum', staffhouse: 'ochre', library: 'royal', heroes: 'crimson'};

/* furnish every raised room. api: put(type, x, y, v, o) (the dress's own, with its checks), decals (the floor's list), L
   the hall's layout. Returns how many things it placed */
export function furnishRooms(L, put, decals, taken, PL){
  let n = 0;
  for (const B of L.bld || []){ if (B.state !== 'built') continue; const b = {x: B.ix, y: B.iy, w: B.iw, h: B.ih}, t = Math.max(1, B.tier || 1);
    const HG = B.id === 'great' && L.hearthGone;      // the east hearth taken out: the seats round it not set either (wallHearths)
    const GH = B.id === 'great' ? grandHearth(L, B, put, PL) : null; if (GH) n += GH.n;      // the grand hearth and its inglenook in place of the little hearth and its settle (the user, 15 Dec)
    for (const [type, x, y, v, o, tier] of FURNISH[B.id] || []){ if ((tier || 0) > t) continue;
      if (HG && o && o.face && (o.face[0] < 0 ? b.w + o.face[0] : o.face[0]) === HG[0] && (o.face[1] < 0 ? b.h + o.face[1] : o.face[1]) === HG[1]) continue;
      if (GH && o && o.face && (o.face[0] < 0 ? b.w + o.face[0] : o.face[0]) === GH.at[0] && (o.face[1] < 0 ? b.h + o.face[1] : o.face[1]) === GH.at[1]) continue;
      const [X, Y] = at(b, x, y);
      if (X < b.x || Y < b.y || X >= b.x + b.w || Y >= b.y + b.h) continue;
      const oo = o && o.face ? {face: at(b, o.face[0], o.face[1]).map(q => q + .5)} : o || null, P = put(type, X, Y, v, oo); if (P){ n++; if (o && o.own) P.own = o.own; } }      /* (a seat kept for its own: Jovane's raised chair, iq-m5-336m) */
    for (const [type, x, y, w, h] of FLOOR[B.id] || []) for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++){ const [X, Y] = at(b, x + xx, y + yy);
      if (X < b.x || Y < b.y || X >= b.x + b.w || Y >= b.y + b.h || (taken && taken(X, Y))) continue; decals.push(ROOM_PAL[B.id] && /^d_ru/.test(type) ? {c: X, r: Y, type, pal: ROOM_PAL[B.id]} : {c: X, r: Y, type}); } }
  return n; }

/* the great hall's heart (the user, 15 Dec: "the hearth (fireplace) in the big hall is TINY and with a lame couch? should
   be grand and have people actually use it and hang around"): the sim's one-cell hearth on the hall's side wall drawn as
   the grand hearth, three cells along the wall (its prop kept, so the hall's warm spots and the raid's grid are the same),
   and round it an inglenook: a high settle either side turned to the fire, a wing chair at each settle's wall end, a
   bearskin on the floor between, the log basket and the fire irons by the jambs. [type, x out from the wall, y from the
   hearth's cell, the point it faces (the same way)]; mirrored on the east wall. HX_HEARTH_ON: the knob (false: the old
   hearth and its settle back). The settle on the eye's side of the fire (+y, nearer the screen) is low-backed (412: the
   high settle's back, turned to the eye, hid the fire's mouth behind it, tools/police/sight412.mjs; 413: a settle with a
   slatted back to match the far one in place of the plain fire bench, view/more/hall.js) */
export const HX_HEARTH_ON = true;
/* a real fireside (414; the user, 21 Dec, of 413's hall on his iPhone: "the seats are so close to the hearth, can you
   imagine what a real fire place with nice seats around look like? that are spaced out neatly so it looks inviting, not
   cramped like coffin style"): a clear stone apron before the fire (x 1), the bearskin beyond it, and the seats set back
   in a ring facing the fire with floor between them: a settle either side three cells off the hearth's middle, a wing
   chair either side of the rug's far edge, a low side table at each settle's open end with a candle and a book, a way in
   between every seat. The nook's pillars are not drawn (SIGHT_BAY), so nothing stands before them; the raids' ground
   keeps those cells (sim/hallgrid.js HEARTH_NOOK off, for the pace), so a piece stands on each: the settles' outer ends
   (x 3, y -3 and 3), the wing chairs (x 3, y -1 and 1) and a candle tree (x 3, y 5). 413's ring: HX_HEARTH_413 */
export const HX_HEARTH = [['hx_bearrug', 1, -1, null], ['hx_inglesettle', 2, -3, [2.5, 0]], ['hx_firesettle', 2, 3, [2.5, 0]],
  ['hx_greatchair', 3, -1, [.5, -.5]], ['hx_greatchair', 3, 1, [.5, .5]], ['teatable', 4, -3, null, 1], ['teatable', 4, 3, null, 1],
  ['hx_candletree', 3, 5, null], ['hx_logbasket', 0, -2, null], ['hx_fireirons', 0, 2, null]];
export const HX_HEARTH_413 = [['hx_bearrug', 1, -1, null], ['hx_inglesettle', 1, -2, [1.5, 0]], ['hx_firesettle', 1, 2, [1.5, 0]],
  ['hx_greatchair', 0, -2, [.5, 0]], ['hx_greatchair', 0, 2, [.5, 0]], ['hx_logbasket', 0, -3, null], ['hx_fireirons', 0, 3, null], ['hx_hearthstool', 2, 1, [0, 0]]];
/* the fireside's floor kept to itself: x 0 to FIRESIDE.out from the wall, FIRESIDE.half either side of the hearth's cell
   (no extra piece laid in it, hxDress) */
export const FIRESIDE = {out: 6, half: 4};
const FOOTW = {hx_bearrug: 2, hx_inglesettle: 2, hx_firesettle: 2};
function grandHearth(L, B, put, PL){ const d = L.d, W = d.W; if (!HX_HEARTH_ON || !d) return null;
  const p = d.props.find(q => q.type === 'f_hearth' && !q.r3 && !q.off && (Math.floor(q.x) === B.ix || Math.floor(q.x) === B.ix + B.iw - 1) && Math.floor(q.y) > B.iy + 3 && Math.floor(q.y) < B.iy + B.ih - 4); if (!p) return null;
  const hx = Math.floor(p.x), hy = Math.floor(p.y), east = hx !== B.ix, sx = east ? -1 : 1, i = hy*W + hx, blk = d.block[i];
  d.block[i] = 0; const U = PL && PL.G.used, ub = U ? U[i] : 0; if (U) U[i] = 0; const o = put('grandhearth', hx, hy - 1, 0, {face: [hx + .5 + sx*3, hy + .5], why: 'composed'}); if (!o){ d.block[i] = blk; if (U) U[i] = ub; return null; }
  p.r3 = true; p.light = null; p.type = 'gone'; p.off = true; let n = 1;      // (the sim's sprite hearth stood in for by the grand one, as wallHearths does the east one)
  for (const q of d.props) if (q.bay){ q.type = 'gone'; const j = Math.floor(q.y)*W + Math.floor(q.x); if (U && !d.block[j]) U[j] = 0; }      // (the pillars the view took out of the nook, sightBay: gone from the drawn hall, their cells free for the fireside's pieces, which stand on them)
  L.fireside = {x0: east ? hx - FIRESIDE.out : hx, x1: east ? hx : hx + FIRESIDE.out, y0: hy - FIRESIDE.half, y1: hy + FIRESIDE.half};
  for (const [type, x, y, f, v] of HX_HEARTH){ const w = FOOTW[type] || 1, X = east ? hx - x - (w - 1) : hx + x, Y = hy + y;
    if (type === 'hx_bearrug' && U) for (let yy = Y; yy < Y + 2; yy++) for (let xx = X; xx < X + 2; xx++) if (!d.block[yy*W + xx]) U[yy*W + xx] = 0;      // (laid on the hearth's own floor, where its warmers stand: it is walked on)
    const face = f ? [hx + .5 + sx*f[0], hy + .5 + f[1]] : null; if (put(type, X, Y, v | 0, face ? {face, why: 'composed'} : {why: 'composed'})) n++; }
  return {n, at: [hx - B.ix, hy - B.iy]}; }

/* twice the art in the Quarter (the user, 15 Dec: at least double the pieces, many over more than one cell): each raised
   room takes a few of its own new pieces (src/world/more/hall.js), drawn from HX_EXTRA by a seed of the room's place, so a
   room looks the same on every visit: [id, 'wall' (backed onto the room's north or west wall, turned into the room) or
   'free' (out on its floor), the room's tier it waits for]. Through the dress's own put (its reach check: no way, door or
   room is ever closed), never where a doorway's step is, after everything the rooms were already given. HX_DENSITY: the
   knob, how many a room takes (by its id, else per), 0 for none */
export const HX_DENSITY = {per: 3, great: 10, staffhouse: 4, lodge: 8, trophy: 6, archive: 6, tavern: 7, captains: 4, chapel: 4, infirmary: 5, bathhouse: 3, maproom: 3, quarters: 0, vault: 0, trophy_beasts: 0};
export const HX_EXTRA = {
  great: [['hx_sandtable', 'free', 2], ['hx_armswall', 'wall'], ['hx_longdresser', 'wall'], ['hx_guildshrine', 'wall', 2], ['hx_gallery', 'wall', 3], ['hx_harnesspair', 'wall', 2], ['hx_buffet', 'wall'], ['hx_candletree', 'free'], ['hx_plinth', 'free', 3], ['hx_standard', 'free'], ['hx_candletree', 'free'], ['hx_harp', 'free', 4], ['hx_rolllectern', 'free'], ['hx_maptable', 'free', 3], ['hx_ewerstand', 'free'], ['hx_wassailbowl', 'free', 2], ['hx_speresscreen', 'wall', 2], ['hx_carvingtable', 'free'], ['hx_hallorgan', 'wall', 3], ['hx_minstreldais', 'free', 3]],
  tavern: [['hx_range', 'wall'], ['hx_bakeoven', 'wall'], ['hx_sink', 'wall'], ['hx_kitchentable', 'free'], ['hx_potrack', 'wall'], ['hx_spit', 'free', 2], ['hx_choppingblock', 'free'], ['hx_flourbin', 'wall'], ['hx_hamrack', 'free', 2], ['hx_cheesepress', 'wall', 3],
    ['hx_barcounter', 'free'], ['hx_gametable', 'free'], ['hx_alecask', 'wall'], ['hx_winerack', 'wall'], ['hx_caskrack', 'wall', 2], ['hx_hearthbench', 'free'], ['hx_brewcopper', 'wall', 2], ['hx_kneadtrough', 'free'], ['hx_meatsafe', 'wall'], ['hx_churn', 'free'], ['hx_boothsettle', 'free', 2]],      // (the tavern the Quarter's kitchen too)
  tavern_store: [['hx_caskrack', 'wall'], ['hx_winerack', 'wall'], ['hx_alecask', 'wall'], ['hx_trestlestack', 'wall'], ['hx_cheeserack', 'wall'], ['hx_applerack', 'wall'], ['hx_meatsafe', 'wall']],
  mess: [['hx_staffboard', 'free'], ['hx_longdresser', 'wall'], ['hx_buffet', 'wall'], ['hx_alecask', 'wall'], ['hx_flourbin', 'wall'], ['hx_sink', 'wall'], ['hx_messboard', 'free'], ['hx_hatchcounter', 'wall'], ['hx_messbell', 'free'], ['hx_soupkettle', 'free']],
  staffhouse: [['hx_washcopper', 'wall'], ['hx_mangle', 'free'], ['hx_dryinghorse', 'free'], ['hx_washtubs', 'wall'], ['hx_pressingtable', 'free'], ['hx_linenpress', 'wall'], ['hx_bootrack', 'wall'], ['hx_sewingtable', 'free'], ['hx_ironingstove', 'wall'], ['hx_trucklebed', 'wall'], ['hx_laundrybaskets', 'free'], ['hx_cobblershorse', 'free']],      // (the staff's laundry; their kitchen is the tavern's)
  archive: [['hx_librarybay', 'wall'], ['hx_readingdesk', 'free'], ['hx_scrollrack', 'wall'], ['hx_bookcart', 'free'], ['hx_rolllectern', 'free'], ['hx_charttable', 'free'], ['hx_orrery', 'free'], ['hx_telescope', 'free'], ['hx_chaineddesk', 'free', 2], ['hx_copydesk', 'free'], ['hx_bookpress', 'free'], ['hx_archivestacks', 'free', 2], ['hx_readingcarrel', 'wall']],
  archive_muniment: [['hx_scrollrack', 'wall'], ['hx_planchest', 'wall'], ['hx_deedchest', 'wall']],
  library: [['hx_librarybay', 'wall'], ['hx_scrollrack', 'wall'], ['hx_bookcart', 'free'], ['hx_archivestacks', 'free'], ['hx_readingcarrel', 'wall'], ['hx_chaineddesk', 'free'], ['hx_copydesk', 'free']],
  maproom: [['hx_planchest', 'wall'], ['hx_orrery', 'free'], ['hx_astrolabe', 'free'], ['hx_telescope', 'free'], ['hx_muralquadrant', 'wall']],      /* (15 Dec: its war table fills the floor, so pieces that fit its walls and corners; the sand table to the great hall) */
  observatory: [['hx_orrery', 'free'], ['hx_telescope', 'free'], ['hx_astrolabe', 'free'], ['hx_muralquadrant', 'wall']],
  forge: [['hx_armourer', 'free'], ['hx_toolwall', 'wall'], ['hx_swageblock', 'free'], ['hx_triphammer', 'free', 2], ['hx_buffwheel', 'free'], ['hx_helmstakes', 'free'], ['hx_ringtable', 'free']],
  armoury: [['hx_swordrack', 'wall'], ['hx_mailstand', 'free'], ['hx_arrowbins', 'wall'], ['hx_bowrack', 'wall'], ['hx_bardinghorse', 'free', 2], ['hx_fletchtable', 'free'], ['hx_ballista', 'free', 3], ['hx_ringtable', 'free']],
  counting: [['hx_countingtable', 'free'], ['hx_coffers', 'wall'], ['hx_threelockchest', 'wall'], ['hx_bulliontruck', 'free'], ['hx_platecupboard', 'wall'], ['hx_coinpress', 'free'], ['hx_guardsettle', 'wall']],
  trophy: [['hx_beastskull', 'free'], ['hx_trophycase', 'free'], ['hx_hornstand', 'free'], ['hx_plinth', 'free'], ['hx_harnesspair', 'wall'], ['hx_armswall', 'wall'], ['hx_swordrack', 'wall'], ['hx_standard', 'free'], ['hx_wyrmbones', 'free', 2], ['hx_rearingbear', 'free'], ['hx_tuskarch', 'free'], ['hx_hideframe', 'wall']],
  chapel: [['hx_votives', 'wall'], ['hx_prayerrail', 'free'], ['hx_font', 'free'], ['hx_reliquary', 'free'], ['hx_sedilia', 'wall', 2], ['hx_candlehearse', 'free'], ['hx_fallenstones', 'free']],
  infirmary: [['hx_herbtable', 'wall'], ['hx_still', 'free'], ['hx_medchest', 'wall'], ['hx_bathtub', 'free'], ['hx_towelrail', 'wall'], ['hx_surgerytable', 'free'], ['hx_mortarstand', 'free'], ['hx_splintrack', 'wall'], ['hx_sickchair', 'free']],
  infirmary_bath: [['hx_bathbench', 'wall'], ['hx_towelrail', 'wall']],
  barracks_wash: [['hx_washtubs', 'wall'], ['hx_bathbench', 'wall'], ['hx_towelrail', 'wall'], ['hx_scourbarrel', 'free']],
  infirmary_ward: [['hx_medchest', 'wall'], ['hx_washbasin', 'wall'], ['hx_curtainbed', 'wall'], ['hx_sickchair', 'free'], ['hx_splintrack', 'wall']],
  bathhouse: [['hx_bathtub', 'free'], ['hx_bathstove', 'wall'], ['hx_towelrail', 'wall'], ['hx_bathbench', 'wall'], ['hx_plungepool', 'free'], ['hx_hipbath', 'free']],
  lodge: [['hx_hearthbench', 'free'], ['hx_firescreen', 'free'], ['hx_trunks', 'wall'], ['hx_bootrack', 'wall'], ['hx_drawers', 'wall'], ['hx_gametable', 'free'], ['hx_staffboard', 'free'], ['hx_range', 'wall'], ['hx_spit', 'free'], ['hx_potrack', 'wall'], ['hx_flourbin', 'wall'], ['hx_barcounter', 'free'], ['hx_mangle', 'free'], ['hx_cheesepress', 'wall'], ['hx_trucklebed', 'wall'], ['hx_churn', 'free'], ['hx_kneadtrough', 'free'], ['hx_laundrybaskets', 'free']],
  guest: [['hx_washbasin', 'wall'], ['hx_trunks', 'wall'], ['hx_bureau', 'wall'], ['hx_hipbath', 'free'], ['hx_cloakstand', 'free'], ['hx_daybed', 'wall']],
  barracks: [['hx_bootrack', 'wall'], ['hx_trunks', 'wall'], ['hx_washbasin', 'wall'], ['hx_bathbench', 'free'], ['hx_dicebarrel', 'free'], ['hx_kitrack', 'wall'], ['hx_scourbarrel', 'free'], ['hx_strawticks', 'wall'], ['hx_dutydesk', 'wall']],
  bunkhouse: [['hx_bootrack', 'wall'], ['hx_trunks', 'wall'], ['hx_drawers', 'wall'], ['hx_kitrack', 'wall'], ['hx_dicebarrel', 'free']],
  longbarracks: [['hx_bootrack', 'wall'], ['hx_washbasin', 'wall'], ['hx_trunks', 'wall'], ['hx_kitrack', 'wall'], ['hx_strawticks', 'wall'], ['hx_dutydesk', 'wall']],
  dormer: [['hx_trunks', 'wall'], ['hx_drawers', 'wall'], ['hx_washbasin', 'wall'], ['hx_linenpress', 'wall'], ['hx_hipbath', 'free'], ['hx_shavingstand', 'wall']],
  keep: [['hx_bureau', 'wall'], ['hx_drawers', 'wall'], ['hx_bootrack', 'wall'], ['hx_councilround', 'free'], ['hx_daybed', 'wall'], ['hx_easel', 'free'], ['hx_campaignchest', 'wall']],
  captains: [['hx_bureau', 'wall'], ['hx_drawers', 'wall'], ['hx_trunks', 'wall'], ['hx_washbasin', 'wall'], ['hx_campaignbed', 'wall'], ['hx_campaignchest', 'wall'], ['hx_shavingstand', 'wall'], ['hx_cloakstand', 'free']],
  gatelodge: [['hx_bootrack', 'wall'], ['hx_hearthstool', 'free'], ['hx_gatewinch', 'wall'], ['hx_porterschair', 'free'], ['hx_lanternshelf', 'wall']],
  stables: [['hx_saddlerack', 'wall'], ['hx_tackchest', 'wall'], ['hx_hayrack', 'wall'], ['hx_cornbin', 'wall'], ['hx_shoeingstocks', 'free']],
  menagerie: [['hx_tackchest', 'wall'], ['hx_birdcage', 'free'], ['hx_beastpen', 'free'], ['hx_hawkperch', 'free']],
  heroes: [['hx_questboard', 'wall'], ['hx_plinth', 'free'], ['hx_greatchair', 'free'], ['hx_heroarmour', 'free'], ['hx_skaldchair', 'free'], ['hx_bannerrack', 'wall'], ['hx_fallenstones', 'free']],
  yard_shed: [['hx_choppingblock', 'free']]};
const entryFoot = id => { const e = CATALOGUE[id]; return e && e.foot ? e.foot[0]*e.foot[1] : 1; };
const hxh = (x, y, k) => { let h = Math.imul(x + 41, 374761393) ^ Math.imul(y + 13, 668265263) ^ Math.imul((k | 0) + 3, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const frontFree = (d, o) => { const W = d.W, [dx, dy] = DIRS[(o.v >> 10) & 3], cells = [];
  if (dx) for (let y = o.y; y < o.y + o.h; y++) cells.push([dx > 0 ? o.x + o.w : o.x - 1, y]); else for (let x = o.x; x < o.x + o.w; x++) cells.push([x, dy > 0 ? o.y + o.h : o.y - 1]);
  return cells.some(([x, y]) => x >= 0 && y >= 0 && x < W && y < d.H && d.tiles[y*W + x] === 1 && !d.block[y*W + x]); };
export function hxDress(L, put, PL, objs, unput, salt){ salt = salt | 0;      /* (salt: the realm's seed, so each guild's hall shows its own mix of the new pieces, never the same subset in every save; one hall the same on every visit) */
  let n = 0; const d = L.d, W = d.W, propAt = new Set();
  for (const p of d.props) if (p.type !== 'gone'){ const px = Math.floor(p.x), py = Math.floor(p.y), r = p.m3 || (CATALOGUE[p.type] && CATALOGUE[p.type].in3d) ? 1 : 0; for (let y = py - r; y <= py + r; y++) for (let x = px - r; x <= px + r; x++) propAt.add(y*W + x); }      // (a sprite made a 3D bed after, its length kept free too)      // (never over a sprite piece: a brazier, a pell, a lamp)
  for (const o of objs || []) if (/^loft/.test(o.type)) for (let y = o.y - 2; y <= o.y + o.h + 1; y++) for (let x = o.x - 2; x <= o.x + o.w + 1; x++) propAt.add(y*W + x);      // (the lodge's loft and its beds, laid after, kept their room)
  const onProp = o => { for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) if (propAt.has(y*W + x)) return true; return false; };
  for (const B of L.bld || []){ const list = HX_EXTRA[B.id]; if (B.state !== 'built' || !list) continue; const want = HX_DENSITY[B.id] != null ? HX_DENSITY[B.id] : HX_DENSITY.per; if (!want) continue;
    const t = Math.max(1, B.tier || 1), x0 = B.ix, y0 = B.iy, w = B.iw, h = B.ih, cx = x0 + w/2, cy = y0 + h/2;
    const nearDoor = (x, y) => (B.doors || []).some(q => Math.abs(q[0] - x) + Math.abs(q[1] - y) < 3);
    const order = list.filter(q => (q[2] || 0) <= t).map((q, k) => [hxh(B.x + salt, B.y ^ (salt >>> 7), k), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let got = 0;
    for (const [id, where0] of order){ if (got >= want) break; const cells = [], where = where0 === 'free' && wantsWall(id, 'town') ? 'wall' : where0;      // (place3: a piece the atlas sets against a wall is offered the wall)
      const m = w < 8 || h < 6 ? 1 : 2, floor = []; for (let y = y0 + m; y < y0 + h - m; y++) for (let x = x0 + m; x < x0 + w - m; x++) if (B.id !== 'great' || ((x - x0 <= 6 || x - x0 >= w - 7) && y - y0 !== 12)) floor.push([x, y]);      // (the great hall's floor its side aisles: the feast's tables and the cross walk kept)
      if (where === 'wall'){ for (let x = x0; x < x0 + w; x++) cells.push([x, y0]); for (let y = y0 + 1; y < y0 + h - 1; y++) cells.push([x0, y]); } else { cells.push(...floor); if (m === 1 && /^hx_/.test(id) && (entryFoot(id) || 1) === 1) for (let y = y0 + 1; y < y0 + h - 1; y++) cells.push([x0 + w - 1, y]); }      /* (a small room's one-cell pieces may also stand along its far side wall, its floor so often filled by its own table) */
      if (!cells.length) continue; const k0 = Math.floor(hxh(B.x + id.length, B.y, got)*cells.length);
      const FS = B.id === 'great' && L.fireside, inFS = (x, y) => FS && x >= FS.x0 && x <= FS.x1 && y >= FS.y0 && y <= FS.y1;      // (the fireside's floor its own, 414)
      for (let k = 0; k < cells.length; k++){ const [x, y] = cells[(k0 + k) % cells.length]; if (nearDoor(x, y) || inFS(x, y)) continue;
        const side = y === y0 ? 0 : 1, o = put(id, x, y, 0, {face: where === 'wall' ? side : [cx, cy]}); if (!o) continue;      /* (a wall piece turned straight out from its own wall and never end on to it, not to the room's middle: near a corner that stood a tool bench, a range or a sink with its back to the eye; the user, 24 Dec, of the forge) */
        if (PL && ((where === 'wall' && (frontOf(id, o.v) ?? side) !== side) || !frontFree(L.d, o) || onProp(o))){ (unput || PL.undo)(o); continue; }      // (and its cells let go, so a bed laid after may run there)      // (its working face kept clear: somebody can stand to it)
        got++; n++; break; } } }      /* (a piece with no room where it belongs is left out, never forced) */
  return n; }

/* once the whole Quarter is laid: a new piece someone works at that was closed in on every side by what came after is
   taken up again (the grand hearth and its seats never), so no piece stands that nobody can use */
export function hxPrune(L, objs, PL, also){ const d = L.d, W = d.W; let n = 0; if (!PL) return n;
  const free = (x, y) => x >= 0 && y >= 0 && x < W && y < d.H && d.tiles[y*W + x] === 1 && !d.block[y*W + x];
  for (const o of objs.slice()) if (/^hx_/.test(o.type) && USES[o.type] && !useSpots(o, free, true).length){ PL.undo(o); n++; }
  n += hxDepth(objs, PL, also);      /* (also: the 3D pieces laid outside objs, the feast's chairs among them, compared against, never taken up) */
  n += hxReach(L, objs, PL);
  n += hxCrowd(L, objs, PL, also);
  return n; }
/* a room still walkable: no more than about half its floor taken (tools/police/hallrooms.mjs wants a half at most), the new
   pieces taken up again, the largest first, till it is (iq-m5-410: the doubled art filled a lodge or the Counting House past it) */
function hxCrowd(L, objs, PL, also){ const d = L.d, W = d.W; let n = 0;
  for (const B of L.bld || []){ if (B.state !== 'built') continue;
    const inB = (x, y) => x >= B.ix && x < B.ix + B.iw && y >= B.iy && y < B.iy + B.ih;
    for (let pass = 0; pass < 20; pass++){ const raised = new Set(), any = new Set();
      for (const p of d.props){ const x = Math.floor(p.x), y = Math.floor(p.y); if (inB(x, y)) any.add(y*W + x); if (p.type === 'loftdeck' || p.m3 === 'loftbed') for (const dy of [0, 1]) raised.add((y + dy)*W + x); }
      for (const o of objs.concat((also || []).filter(o => !objs.includes(o)))) for (let y = o.y; y < o.y + (o.h || 1); y++) for (let x = o.x; x < o.x + (o.w || 1); x++){ if (!inB(x, y)) continue; any.add(y*W + x); if (o.type === 'loftdeck' || o.type === 'loftbed') raised.add(y*W + x); }
      let tot = 0, full = 0; for (let y = B.iy; y < B.iy + B.ih; y++) for (let x = B.ix; x < B.ix + B.iw; x++){ const i = y*W + x; if (raised.has(i)) continue; tot++; if (any.has(i)) full++; }
      if (!tot || full/tot <= .52) break;
      const mine = objs.filter(o => /^hx_/.test(o.type) && inB(o.x, o.y)).sort((a, b) => (b.w || 1)*(b.h || 1) - (a.w || 1)*(a.h || 1));
      if (!mine.length) break; PL.undo(mine[0]); if (objs.includes(mine[0])) break; n++; } }
  return n; }
/* every open cell of a room reached from its door (tools/police/hallrooms.mjs): a new piece that walls a cell off, alone or
   with what came after, is taken up again, nearest the cut-off cells first (iq-m5-410: the doubled art left a cell or
   four of the early Quarter's rooms shut in) */
function hxReach(L, objs, PL){ const d = L.d, W = d.W; let n = 0;
  for (const B of L.bld || []){ if (B.state !== 'built') continue; const dr = (B.doors || [])[0]; if (!dr) continue;
    const inB = i => { const x = i % W, y = (i / W) | 0; return x >= B.ix && x < B.ix + B.iw && y >= B.iy && y < B.iy + B.ih; }, isDoor = i => (B.doors || []).some(([x, y]) => y*W + x === i);
    const open = i => (d.tiles[i] === 1 || d.tiles[i] === 3) && !d.block[i];
    for (let pass = 0; pass < 12; pass++){ const start = dr[1]*W + dr[0], seen = new Set([start]), q = [start];
      while (q.length){ const i = q.pop(); for (const j of [i + 1, i - 1, i + W, i - W]){ if (seen.has(j) || !(inB(j) || isDoor(j)) || !open(j)) continue; seen.add(j); q.push(j); } }
      const cut = []; for (let y = B.iy; y < B.iy + B.ih; y++) for (let x = B.ix; x < B.ix + B.iw; x++){ const i = y*W + x; if (open(i) && !seen.has(i)) cut.push([x, y]); }
      if (!cut.length) break;
      const dist = o => Math.min(...cut.map(([x, y]) => Math.max(0, o.x - x, x - (o.x + (o.w || 1) - 1)) + Math.max(0, o.y - y, y - (o.y + (o.h || 1) - 1))));
      const mine = objs.filter(o => /^hx_/.test(o.type) && o.x < B.ix + B.iw && o.x + (o.w || 1) > B.ix && o.y < B.iy + B.ih && o.y + (o.h || 1) > B.iy).sort((a, b) => dist(a) - dist(b));
      if (!mine.length || dist(mine[0]) > 2) break;
      PL.undo(mine[0]); if (objs.includes(mine[0])) break; n++; } }
  return n; }
/* a new piece that would be drawn out of its true order against a neighbour (a long piece's strips against a chair set
   tight before it, tools/police/depth341.mjs) is taken up again: the old piece keeps its place */
const HXD = new Map();
function hxDims(o){ const type = modelOf(o.type), k = type + ':' + (o.v | 0); let D = HXD.get(k); if (D !== undefined) return D; const mk = MODELS[type]; D = null;
  if (mk){ const md = mk(lookOf(o.v | 0), 1, '', 0); let hz = 0; for (const s of md.solids || []) hz = Math.max(hz, s.bb ? s.bb[5] : 0); const t = (rotOf(type, o.v | 0) & 1) === 1; D = {w: t ? md.h : md.w, h: t ? md.w : md.h, hz}; }
  HXD.set(k, D); return D; }
function hxPiece(o){ const D = hxDims(o); if (!D) return null; const {w, h, hz} = D, c0 = Math.round(o.x - o.y), keys = new Map(), sn = segN(modelOf(o.type), w, h);
  if (sn) for (const [dx, dy, sw, sh] of segRects(w, h, sn)){ const x = o.x + dx, y = o.y + dy; for (let k = -sh; k <= sw - 1; k++) keys.set(Math.round(x - y) + k, pieceKey(x, y, sw, sh, o.dk)); }      /* (a feast board in two-cell sections: each column at the nearest section's depth, 412) */
  else
  for (let k = -h; k <= w - 1; k++) keys.set(c0 + k, w + h <= 3 ? pieceKey(o.x, o.y, w, h, o.dk) : o.x + o.y + stripKey(w, h, k) - .01 + (o.dk || 0));
  return {o, x: o.x, y: o.y, w, h, keys, y0: (o.x + o.y)*8 - hz, y1: (o.x + w + o.y + h)*8}; }
function hxWrong(a, b){ if (a.y1 <= b.y0 || b.y1 <= a.y0) return false; const E = 1e-6, aB = a.x + a.w <= b.x + E || a.y + a.h <= b.y + E, bB = b.x + b.w <= a.x + E || b.y + b.h <= a.y + E;
  if (aB === bB) return false; const [far, near] = aB ? [a, b] : [b, a]; for (const [c, kf] of far.keys){ const kn = near.keys.get(c); if (kn != null && kf >= kn) return true; } return false; }
function hxDepth(objs, PL, also){ let n = 0; const P = objs.concat((also || []).filter(o => !objs.includes(o))).map(hxPiece).filter(Boolean);
  for (const a of P.filter(q => /^hx_/.test(q.o.type) && q.o.type !== 'hx_bearrug')){ if (P.some(b => b !== a && !b.gone && hxWrong(a, b))){ a.gone = true; PL.undo(a.o); n++; } }
  return n; }

/* the Garrison Ward's lodgings lived in from outside (iq-m5-336b, the lodgings' extras): by each one's tier what its
   soldiers leave about its walls on the ward's ground: I a settle by its door, II a woodstack for its hearth against a side
   wall and a trough, III a washing line and a grindstone for their blades; each placed by the World Builder's placer on
   the first free cell along the building's outside (never a doorway's way, a lane or the muster field), each lodging's
   own pieces turned its own way */
export const LODGING_EXTRAS = {1: [['settle', 0]], 2: [['woodstack', 1], ['trough', 0]], 3: [['washline', 1], ['grindstone', 0]]};
export function lodgingExtras(L, put){ let n = 0;
  for (const B of L.bld || []){ if (B.state !== 'built' || !['bunkhouse', 'dormer', 'captains', 'longbarracks', 'keep'].includes(B.id)) continue; const t = Math.min(3, B.tier || 1);
    const [dx0, dy0, sx, sy] = (B.doors || [])[0] || [B.x, B.y + B.h, 0, 1], ring = [];
    for (let x = B.x - 1; x <= B.x + B.w; x++) ring.push([x, B.y - 1], [x, B.y + B.h]); for (let y = B.y; y < B.y + B.h; y++) ring.push([B.x - 1, y], [B.x + B.w, y]);
    ring.sort((a, b) => Math.hypot(a[0] - dx0 - sx, a[1] - dy0 - sy) - Math.hypot(b[0] - dx0 - sx, b[1] - dy0 - sy) || a[1] - b[1] || a[0] - b[0]);
    const k0 = (B.x*7 + B.y*3) % 5;
    for (let tt = 1; tt <= t; tt++) for (const [type, v] of LODGING_EXTRAS[tt]){ const start = tt === 1 ? 2 : 6 + k0 + tt*3;
      for (let i = 0; i < ring.length; i++){ const [x, y] = ring[(start + i) % ring.length]; if (Math.abs(x - dx0) + Math.abs(y - dy0) < 2) continue; if (put(type, x, y, (v + B.x) % 2)){ n++; break; } } } }
  return n; }
/* the great hall grand inside by its condition (BC4, iq-m5-308; the buildings design, the great hall's inside): III its
   arcade's columns in 3D (clustered piers where the sim's pillars stand, so the raid's grid is the same) and a
   minstrels' gallery on its west wall; IV chandeliers hung over the walk on their chains, the carved great hearth, the
   capitals gilt; V the painted beams and a banner of every rank the guild has won (HANG). Returns the 3D things to draw
   (each standing on the sim's own sprite, which is then drawn as the model) */
export function greatHall(L, PL, c, rank){ const G = L.rooms && L.rooms.great, d = L.d, out = []; if (!G || G.state !== 'built' || c < 3) return out;
  const inG = (x, y) => x >= G.x && x < G.x + G.w && y >= G.y && y < G.y + G.h;
  for (const p of d.props){ const x = Math.floor(p.x), y = Math.floor(p.y); if (!inG(x, y) || p.r3) continue;
    if (p.type === 'ipillar'){ p.r3 = true; out.push({type: 'hallcolumn', v: (c >= 4 ? 1 : 0) | (((y >> 1) & 1) << 1), x, y, w: 1, h: 1, from: p}); }      /* (clustered and drum piers in turn, iq-m5-336b) */
    else if (p.type === 'f_hearth' && c >= 4){ p.r3 = true; out.push({type: 'greathearth', v: faced(0, x === G.x ? 1 : x === G.x + G.w - 1 ? 3 : 0), x, y, w: 1, h: 1, from: p}); } }      /* (its back to the wall it stands on, the fire turned into the hall, the user, 28 Nov) */
  if (c >= 4 && PL){ const xs = []; for (let x = G.x; x < G.x + G.w; x++) if (L.keep && L.keep.has((G.y + 4)*d.W + x)) xs.push(x); const mx = xs.length ? xs[0] : G.x + Math.floor(G.w/2) - 1;
    const n = c >= 5 ? 3 : 2, step = Math.floor((G.h - 4)/(n + 1)); for (let k = 1; k <= n; k++){ const o = PL.put('chandelier', mx, G.y + 2 + k*step, 0, {why: 'hung'}); if (o) o.hung = true; } }
  void rank; return out; }
/* the great hall keeps one hearth (the user, 28 Nov: the fireplace looked misplaced; "one hearth"): the sim lays a second on
   the east wall, which the Quarter's cut-away view lowers, so it stood alone in the room like a kiosk with its back to the
   eye. In the view's own copy of the grid it is taken out, its fire with it, and the seats laid round it are not set
   (furnishRooms); the west hearth, on a wall that stands, keeps its settle, chairs and rug. The sim's grid, the raids'
   ground, is untouched */
/* the arcade opened before the hearth (412; the user, 19 Dec, on his iPhone: "the pillars block the hearth"): the great hall's
   pillars stand two cells apart down either aisle, three cells in from the west wall the hearth is built against, so from
   the eye one of them stood square in front of the fire (and its neighbours either side of it nibbled at its ends). In
   the view's own copy of the grid, a pillar that stands in front of a focal piece (the hearth, the high seat) with its
   middle within half a cell of the piece's middle across the screen, and reaching up over its foot, is taken out: the
   arcade opens into a wide bay before the fire, the pillars either side of it framing it. The sim's grid, the raids'
   ground, keeps its pillars (as wallHearths keeps the sim's second hearth). tools/police/sight412.mjs holds every hall
   to it, the hearth and the high seat each seen whole at the default view */
/* the hearth's nook (414; the user, 20 Dec: "the hearth should get a larger space without pillars blocking its seats", and
   "keep pillars there" of the arcade): a hearth on a side wall gets the arcade opened beside it, every pillar of the
   aisle in front of it from SIGHT_BAY.nook cells before its chimney breast to as many after taken out of the view's
   grid (nook before it, front after it, the eye's side: the pillar that stood before the fire bench too), so its settle,
   chairs and bench sit in an open bay off the nave; the arcade runs on either side of the bay.
   The sim's grid, the raids' ground, keeps its pillars, as with the bay before the fire. nook 0: as 412 */
export const SIGHT_BAY = {on: true, half: 16, pillarH: 66, focalH: 60, nook: 2, front: 4, gal: 4};
export function sightBay(L){ const G = L.rooms && L.rooms.great, d = L.d, W = d.W, out = []; if (!SIGHT_BAY.on || !G || G.state !== 'built') return out;
  const inG = (x, y) => x >= G.x && x < G.x + G.w && y >= G.y && y < G.y + G.h;
  const focal = d.props.filter(p => !p.r3 && !p.off && /^(f_hearth|f_throne)$/.test(p.type) && inG(Math.floor(p.x), Math.floor(p.y))).map(p => { const x = Math.floor(p.x), y = Math.floor(p.y), side = x === G.x || x === G.x + G.w - 1;
    return side ? {x, y: y - 1, w: 1, h: 3, side: x === G.x ? 1 : -1, hearth: p.type === 'f_hearth'} : {x, y, w: 1, h: 1}; });      /* (a hearth on a side wall is its chimney breast's three cells, as the great hearth that stands on it, hxDress) */
  for (const p of d.props){ if (p.r3 || p.off || !/^(ipillar|carvedpost)$/.test(p.type)) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (!inG(x, y)) continue;
    for (const f of focal){ const ahead = (f.x + f.w <= x || f.y + f.h <= y) && !(x + 1 <= f.x || y + 1 <= f.y), across = Math.abs((x - y)*16 - (f.x + f.w/2 - f.y - f.h/2)*16) < SIGHT_BAY.half;
      const over = (x + y + 1)*8 - SIGHT_BAY.pillarH < (f.x + f.w + f.y + f.h)*8 && (x + y + 2)*8 > (f.x + f.y)*8 - SIGHT_BAY.focalH;
      const nook = f.hearth && SIGHT_BAY.nook > 0 && (x - f.x)*f.side >= 1 && (x - f.x)*f.side <= SIGHT_BAY.gal && y >= f.y - SIGHT_BAY.nook && y < f.y + f.h + SIGHT_BAY.front;      /* (the hearth's nook, 414) */
      if (ahead && across && over || nook){ p.r3 = true; p.off = true; p.bay = true; d.block[y*W + x] = 0; out.push([x, y]); break; } } }
  return out; }
export function wallHearths(L){ const G = L.rooms && L.rooms.great, d = L.d, W = d.W; if (!G || G.state !== 'built') return;
  const east = d.props.find(p => p.type === 'f_hearth' && !p.r3 && Math.floor(p.x) === G.x + G.w - 1 && Math.floor(p.y) > G.y && Math.floor(p.y) < G.y + G.h); if (!east) return;
  const ex = Math.floor(east.x), ey = Math.floor(east.y); d.block[ey*W + ex] = 0; east.type = 'gone'; east.r3 = true; east.light = null; east.off = true;
  L.hearthGone = [ex - G.x, ey - G.y]; }

