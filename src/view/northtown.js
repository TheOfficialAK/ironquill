/* The north's towns laid out their own way (M6.7, iq-m5-352, the coordinator's second pass: "each place furnished,
   dressed and laid out its own way: its square's centrepiece, stalls, ground, trees, props, frontages ... never a southern
   piece renamed"). view/citymap.js lays every place's streets and buildings; for a northern place it asks this table
   for what stands on them instead of the south's: the square's or the green's centrepiece and what is round it, its
   ground (packed earth, boards, flags), the stalls (hide awnings, sledges for carts), the street lamps (whale-oil lamps,
   fire baskets or none), seats (logs), the fields beyond (hay fences, turf stacks, none on the ice or the red grit),
   the country's growth, and each place's own things set about its streets, square, gates and shore (featureList).
   Everything through the World Builder's placer (src/world/place.js), so it keeps every rule of the south's.

   sq     the square's ground: 'earth' (packed, FK.sand), 'boards' (FK.plank), 'flags' (FK.flag), 'turf' (FK.grass)
   lane   the lanes' ground, the same words
   centre the square's (or green's) centrepiece [model, look]; ring what stands round it [model, look] four at most
   stall  the stalls' goods (hidestall looks: 0 furs, 1 fish, 2 amber, 3 star-glass); carts: the market's carts' model
   lamp   the street lamp's model, or null (a village keeps the dark); seat the seats round the centrepiece
   country the trees and growth (src/world/rules.js NATURE); bare: next to nothing grows; fields: 'hay', 'turf', none
   own    the place's own things: [model, how many, where (square, edge, gate, shore, lanes, yards), look] */
const C = (m, v) => [m, v | 0];
export const NORTH_TOWN = {
  // the High Fells: fell-stone and turf, the steaming pools, horns, eagles, rope bridges
  kettlewick: {sq: 'flags', lane: 'earth', centre: C('hotspring'), ring: [C('logseat'), C('logseat', 1), C('oillamp'), C('stavecross')], stall: 0, carts: 'sledge', lamp: 'oillamp', seat: 'logseat', country: 'alpine', fields: 'hay',
    own: [['spapool', 2, 'square'], ['hotspring', 2, 'edge'], ['turfstack', 4, 'yards'], ['woodstack', 3, 'yards'], ['hornstand', 1, 'gate'], ['cairn', 3, 'edge'], ['hesje', 3, 'edge'], ['sledge', 2, 'lanes']]},
  hornhaugh: {sq: 'turf', lane: 'earth', centre: C('hornstand'), ring: [C('cairn'), C('logseat')], lamp: null, seat: 'logseat', country: 'alpine', fields: 'hay',
    own: [['hornstand', 2, 'edge'], ['cairn', 3, 'edge'], ['turfstack', 3, 'yards'], ['hesje', 2, 'edge'], ['woodstack', 2, 'yards']]},
  eyrecombe: {sq: 'turf', lane: 'earth', centre: C('eagleperch'), ring: [C('eagleperch', 1), C('logseat'), C('cairn')], lamp: null, seat: 'logseat', country: 'alpine', fields: 'hay',
    own: [['eagleperch', 3, 'edge'], ['hiderack', 1, 'yards'], ['cairn', 2, 'edge'], ['hesje', 2, 'edge'], ['turfstack', 2, 'yards']]},
  slatebridge: {sq: 'flags', lane: 'earth', centre: C('runestone'), ring: [C('logseat'), C('oillamp')], stall: 0, carts: 'sledge', lamp: 'oillamp', seat: 'logseat', country: 'alpine', fields: 'hay',
    own: [['ropecoil', 3, 'lanes'], ['woodstack', 3, 'yards'], ['cairn', 3, 'edge'], ['hesje', 2, 'edge'], ['turfstack', 2, 'yards'], ['sledge', 1, 'lanes']]},
  bellherm: {sq: 'flags', lane: 'flags', centre: C('bellframe'), ring: [C('stavecross'), C('logseat')], lamp: 'oillamp', seat: 'logseat', country: 'alpine', fields: 'none',
    own: [['cairn', 4, 'edge'], ['beehives', 1, 'yards'], ['woodstack', 2, 'yards'], ['grave', 4, 'yards']]},
  kingsneck: {sq: 'earth', lane: 'earth', centre: C('firebasket'), ring: [C('noticeboard'), C('logseat'), C('sledge')], lamp: 'firebasket', seat: 'logseat', country: 'glacier', bare: true, fields: 'none',
    own: [['snowwall', 4, 'edge'], ['woodstack', 3, 'yards'], ['cairn', 4, 'edge'], ['sledge', 2, 'gate']]},
  // the Rimefields: felt and sledge-houses, the herders' tents, the frozen mere, the trappers' furs
  hearthwain: {sq: 'earth', lane: 'earth', centre: C('longfire'), ring: [C('lavvu'), C('lavvu', 1), C('logseat'), C('furbale')], stall: 0, carts: 'sledge', lamp: 'firebasket', seat: 'logseat', country: 'glacier', bare: true, fields: 'none',
    own: [['lavvu', 6, 'edge'], ['sledge', 5, 'lanes'], ['furbale', 4, 'yards'], ['hiderack', 3, 'yards'], ['hiderack', 3, 'lanes'], ['snowwall', 3, 'edge'], ['longfire', 1, 'edge'], ['firepit', 4, 'lanes'], ['woodstack', 3, 'lanes'], ['reindeer', 6, 'edge'], ['reindeer', 3, 'lanes']]},      /* (cooking fires and drying racks between the tents) */
  merefrost: {sq: 'earth', lane: 'earth', centre: C('icecarve'), ring: [C('icecarve', 1), C('icecarve', 2), C('firebasket'), C('logseat')], stall: 0, lamp: 'firebasket', seat: 'logseat', country: 'glacier', bare: true, fields: 'none',
    own: [['icehole', 3, 'shore'], ['icecarve', 2, 'edge'], ['snowwall', 3, 'edge'], ['sledge', 2, 'lanes'], ['woodstack', 2, 'yards']]},
  wolfskin: {sq: 'earth', lane: 'earth', centre: C('furbale'), ring: [C('hiderack'), C('furbale', 1), C('sledge')], stall: 0, lamp: 'firebasket', seat: 'logseat', country: 'glacier', bare: true, fields: 'none',
    own: [['hiderack', 4, 'yards'], ['furbale', 4, 'lanes'], ['sledge', 3, 'gate'], ['reindeer', 3, 'edge'], ['gamepole', 2, 'yards'], ['kennel', 2, 'yards'], ['snowwall', 2, 'edge']]},
  lightswatch: {sq: 'earth', lane: 'earth', centre: C('longfire'), ring: [C('logseat'), C('logseat', 1), C('cairn')], lamp: null, seat: 'logseat', country: 'glacier', bare: true, fields: 'none',
    own: [['cairn', 4, 'edge'], ['snowwall', 2, 'edge'], ['sledge', 1, 'gate']]},
  // the Deepweald: the amber port, the raft town, the honey hunters, the stockade on the Blight's edge, the canopy, the lodge
  ambermouth: {sq: 'boards', lane: 'earth', centre: C('mootpole'), ring: [C('oillamp'), C('logseat'), C('logseat', 1)], stall: 2, carts: 'sledge', lamp: 'oillamp', seat: 'logseat', country: 'weald', fields: 'none',
    own: [['logpile', 5, 'shore'], ['logpile', 3, 'edge'], ['upboat', 3, 'shore'], ['netrack', 3, 'shore'], ['baskets', 3, 'lanes'], ['woodstack', 3, 'yards']]},
  driftholm: {sq: 'boards', lane: 'boards', centre: C('longfire'), ring: [C('logseat'), C('oillamp')], stall: 2, carts: 'sledge', lamp: 'oillamp', seat: 'logseat', country: 'weald', fields: 'none',
    own: [['logpile', 6, 'edge'], ['ropecoil', 3, 'lanes'], ['upboat', 2, 'shore'], ['woodstack', 2, 'yards']]},
  honeyhallow: {sq: 'turf', lane: 'earth', centre: C('loghive', 1), ring: [C('loghive'), C('loghive', 1), C('logseat')], lamp: null, seat: 'logseat', country: 'weald', fields: 'none',
    own: [['loghive', 6, 'edge'], ['beehives', 2, 'yards'], ['woodstack', 2, 'yards'], ['ropecoil', 2, 'yards']]},
  greyhedge: {sq: 'earth', lane: 'earth', centre: C('firebasket'), ring: [C('weaponrack'), C('logseat'), C('firebasket')], stall: 0, lamp: 'firebasket', seat: 'logseat', country: 'weald', fields: 'none',
    own: [['woodstack', 5, 'edge'], ['logpile', 3, 'edge'], ['spearrack', 2, 'gate'], ['firebasket', 3, 'edge']]},
  leafhame: {sq: 'turf', lane: 'earth', centre: C('lanternpost'), ring: [C('lanternpost', 1), C('logseat')], lamp: 'lanternpost', seat: 'logseat', country: 'weald', fields: 'none',
    own: [['lanternpost', 3, 'lanes'], ['loghive', 2, 'edge'], ['woodstack', 2, 'yards']]},
  woodwards: {sq: 'earth', lane: 'earth', centre: C('longfire'), ring: [C('logseat'), C('logseat', 1), C('logpile')], lamp: 'oillamp', seat: 'logseat', country: 'weald', fields: 'none',
    own: [['logpile', 4, 'edge'], ['woodstack', 4, 'yards'], ['sawhorse', 2, 'yards']]},
  // the Shatter: the boomtown on the red grit, the glass-blowers, the star-readers, the miners' graves
  starfall: {sq: 'earth', lane: 'earth', centre: C('starstone'), ring: [C('claimstake'), C('claimstake', 1), C('firebasket'), C('sluicebox')], stall: 3, carts: 'orecart', lamp: 'firebasket', seat: 'logseat', country: 'shatter', bare: true, fields: 'none',
    own: [['claimstake', 6, 'edge'], ['sluicebox', 3, 'edge'], ['starshard', 6, 'edge'], ['cratestack', 3, 'lanes'], ['tent', 4, 'edge'], ['firebasket', 2, 'gate']]},
  glassmere: {sq: 'earth', lane: 'earth', centre: C('glassoven'), ring: [C('starshard'), C('starshard', 1), C('logseat')], stall: 3, lamp: null, seat: 'logseat', country: 'shatter', bare: true, fields: 'none',
    own: [['starshard', 6, 'shore'], ['glassoven', 1, 'yards'], ['woodstack', 2, 'yards']]},
  starwatch: {sq: 'flags', lane: 'earth', centre: C('armillary'), ring: [C('runestone', 2), C('logseat')], lamp: 'oillamp', seat: 'logseat', country: 'shatter', bare: true, fields: 'none',
    own: [['starshard', 4, 'edge'], ['claimstake', 2, 'edge'], ['cairn', 2, 'edge']]},
  mattock: {sq: 'earth', lane: 'earth', centre: C('runestone', 2), ring: [C('runestone', 3), C('logseat'), C('lanternpost')], lamp: null, seat: 'logseat', country: 'shatter', bare: true, fields: 'none',
    own: [['grave', 6, 'edge'], ['runestone', 2, 'edge'], ['starshard', 3, 'edge']]},
  // the Hoarfast: the hold's great fire, rune stones, the dog sleds
  frostwold: {sq: 'earth', lane: 'earth', centre: C('longfire'), ring: [C('firebasket'), C('runestone'), C('firebasket'), C('logseat')], stall: 0, carts: 'sledge', lamp: 'firebasket', seat: 'logseat', country: 'tundra', bare: true, fields: 'none',
    own: [['runestone', 3, 'gate'], ['sledge', 4, 'lanes'], ['kennel', 4, 'yards'], ['woodstack', 4, 'yards'], ['hiderack', 3, 'yards'], ['snowwall', 4, 'edge'], ['furbale', 2, 'lanes']]},
  steinholt: {sq: 'earth', lane: 'earth', centre: C('runestone', 1), ring: [C('runestone'), C('runestone', 1), C('logseat')], lamp: null, seat: 'logseat', country: 'tundra', bare: true, fields: 'none',
    own: [['runestone', 5, 'edge'], ['snowwall', 2, 'edge'], ['woodstack', 2, 'yards']]},
  houndsgarth: {sq: 'earth', lane: 'earth', centre: C('sledge', 1), ring: [C('kennel'), C('kennel'), C('sledge'), C('logseat')], stall: 0, lamp: 'firebasket', seat: 'logseat', country: 'tundra', bare: true, fields: 'none',
    own: [['kennel', 6, 'yards'], ['sledge', 5, 'lanes'], ['furbale', 2, 'lanes'], ['snowwall', 3, 'edge']]},
  // the Skerry Coast: the whaling port, the island on the ice road, the truce stone
  whalesend: {sq: 'boards', lane: 'earth', centre: C('whalearch', 1), ring: [C('stavecross'), C('oillamp'), C('bonebench'), C('bonebench', 1)], stall: 1, carts: 'sledge', lamp: 'oillamp', seat: 'bonebench', country: 'coast', fields: 'hay', swap: {fence: 'bonefence', paling: 'bonefence'},
    own: [['whaleribs', 2, 'shore'], ['tryworks', 2, 'shore'], ['flensedeck', 1, 'shore'], ['fishrack', 6, 'edge'], ['fishrack', 4, 'lanes'], ['bonefence', 8, 'yards'], ['bonebench', 3, 'lanes'], ['barrelstack', 3, 'shore'], ['boatshed', 2, 'shore'], ['upboat', 4, 'shore'], ['netrack', 3, 'shore'], ['whalearch', 1, 'gate'], ['creels', 4, 'lanes'], ['hesje', 2, 'edge']]},
  skerryholm: {sq: 'turf', lane: 'earth', centre: C('runestone'), ring: [C('icepole'), C('logseat')], lamp: null, seat: 'logseat', country: 'coast', fields: 'hay',
    own: [['icepole', 6, 'shore'], ['boatshed', 1, 'shore'], ['upboat', 3, 'shore'], ['fishrack', 3, 'edge'], ['creels', 2, 'lanes']]},
  selsound: {sq: 'turf', lane: 'earth', centre: C('runestone', 3), ring: [C('logseat'), C('fishrack')], stall: 1, lamp: null, seat: 'logseat', country: 'coast', fields: 'hay',
    own: [['fishrack', 4, 'edge'], ['boatshed', 1, 'shore'], ['upboat', 3, 'shore'], ['netrack', 2, 'shore'], ['creels', 3, 'lanes']]}};
export const northTown = P => P && NORTH_TOWN[P.id] || null;
/* the ground by word (view/citymap.js FK) */
export const groundOf = (w, FK) => w === 'boards' ? FK.plank : w === 'flags' ? FK.flag : w === 'turf' ? FK.grass : FK.sand;
/* a place's own things laid out (called by view/citymap.js once its streets, buildings and square are dressed): each
   where it belongs: round the square, along the lanes, in the yards, by the gates, along the shore or the open water,
   out at the edge of the town. A is the town's own: {W, H, at, tiles, street, used, sky, ZN, T, near, market, gates,
   core: [x0, y0, x1, y1], hash}. Spots are chosen by a hash of the place and the cell, so the same place is laid out the
   same every time */
export function northOwn(NT, A){
  const out = []; if (!NT || !NT.own) return out;
  const {W, H, at, tiles, street, used, ZN, T, near, market, gates, core, hash} = A, [x0, y0, x1, y1] = core;
  const free = i => i >= 0 && tiles[i] === T.FLOOR && !used[i] && !street[i];
  const waterNear = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const j = at(x + dx, y + dy); if (j >= 0 && tiles[j] === T.WATER) return true; } return false; };
  const cand = {square: [], lanes: [], yards: [], gate: [], shore: [], edge: []};
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ const i = at(x, y); if (!free(i)) continue; const inCore = x >= x0 - 1 && x <= x1 && y >= y0 - 1 && y <= y1;
    if (market && x >= market.x - 3 && x < market.x + market.w + 3 && y >= market.y - 3 && y < market.y + market.h + 3) cand.square.push([x, y]);
    const byStreet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => street[at(x + dx, y + dy)] > 0);
    if (inCore && byStreet) cand.lanes.push([x, y]); else if (inCore && ZN[i] === 3) cand.yards.push([x, y]);
    if (gates.some(([gx, gy]) => Math.hypot(gx - x, gy - y) < 7)) cand.gate.push([x, y]);
    if (waterNear(x, y, 3)) cand.shore.push([x, y]);
    if (!inCore && ZN[i] === 9 && (x > x0 - 9 && x < x1 + 9 && y > y0 - 9 && y < y1 + 9)) cand.edge.push([x, y]); }
  if (!cand.yards.length) cand.yards = cand.lanes; if (!cand.shore.length) cand.shore = cand.edge;
  NT.own.forEach(([m, n, where, look], k) => { const L = cand[where] || cand.edge; if (!L.length) return; let got = 0;
    for (let t = 0; t < n*12 && got < n; t++){ const [x, y] = L[hash(m, k, t) % L.length]; const q = near(m, x, y, (look | 0) + (hash(m, x, y) % 2 && /sledge|upboat|fishrack|logpile|hesje|snowwall|whaleribs|flensedeck|longfire/.test(m) ? 4 : 0), 1); if (q){ got++; out.push(q); } } });
  return out; }
