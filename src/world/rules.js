/* The World Builder engine's rules (iq-m5-034): the realism every view shares. Where things go and what they may not
   do: trees never on roads and with room for their crowns, wells and fountains in squares and greens, hitching rails
   by inns and stables, graves in churchyards, lights spaced and lit on a schedule, a raided town's stalls and roofs
   burned until rebuilt, one nature table by country for every view (each view picks its own renderer), the districts
   the world names given a place in the city. No DOM: the sim reads them too. */

/* ------------------------------------------------------------------ reasons: the only way past a check */
/* A thing that must stand where the placer would refuse it names one of these; each lifts only the checks it lists
   (ground, taken, kept, road, reserved), never the bounds. An unknown reason is an error (src/world/place.js). */
export const REASONS = {
  gate: {lifts: ['taken'], text: 'a gate is walked through: a lychgate stands over the churchyard path it opens on'},
  structure: {lifts: ['kept'], text: 'part of the building itself (the hall\'s pillars, the high seat, the gate\'s braziers, the vault level\'s fittings), laid before the ways through it are kept'},
  centrepiece: {lifts: ['kept'], text: 'the heart of a room (the key\'s pedestal, the vault\'s chest) stands in its middle, even when the room is so small that its middle is also the way in'},
  loose: {lifts: ['taken', 'kept'], text: 'a small loose thing (a cluster of candles on the floor) set between the cells, on whatever floor is there'},
  dressing: {lifts: [], text: 'a dungeon\'s dressing, placed by its own corner rule'},
  setpiece: {lifts: ['reserved'], text: 'the set piece the clearing was kept for'},
  works: {lifts: ['reserved'], text: 'a work site on the ground kept for it'}
};

/* ------------------------------------------------------------------ countries */
/* the kind of country a place or a piece of road lies in (the scenes' word for it): snow, ash, fen, hills, field, wood */
export function countryOf(region, terrain, map){
  const snowy = region === 'frostspine' || terrain === 'peaks', ashy = region === 'cinder' || terrain === 'ash', fen = region === 'gloamfen' || terrain === 'marsh' || map === 'fen' || terrain === 'stilt';
  return snowy ? 'snow' : ashy ? 'ash' : fen ? 'fen' : terrain === 'hills' ? 'hills' : region === 'heartland' ? 'field' : 'wood';
}

/* ------------------------------------------------------------------ one nature (phase 2) */
/* The trees and the undergrowth of each country, one table for every view: a road scene draws them as sprites, a town
   and the hall as 3D models, the realm map as its own painted trees. Each species has a renderer per view; each country
   lists its species for each setting: by the road (trees, under), in its forests and along its water (forest, wet:
   the realm map), and in its towns (wild ground, greens, gardens, yards, avenues: [species, variant], a few kinds per
   place so it reads as one place). The road scenes' lists are exactly what they always were, so their layouts replay. */
export const SPECIES = {
  oak: {sprite: 'f_oak', model: 'oak', realm: 'oak'}, tree: {sprite: 'f_tree', model: 'oak', realm: 'broad'}, tree2: {sprite: 'f_tree2', model: 'birch', realm: 'broad'},
  birch: {sprite: 'f_birch', model: 'birch', realm: 'birch'}, birch_snow: {sprite: 'f_birch_snow', model: 'birch', realm: 'birch'}, autumn: {sprite: 'f_autumn', model: 'autumntree', realm: 'broad'},
  autumn2: {sprite: 'f_autumn2', model: 'autumntree', realm: 'broad'}, poplar: {sprite: 'f_poplar', model: 'poplar', realm: 'poplar'}, pine: {sprite: 'f_pine', model: 'fir', realm: 'pine'},
  pine_snow: {sprite: 'f_pine_snow', model: 'fir', realm: 'pine'}, spruce: {sprite: 'f_spruce', model: 'fir', realm: 'pine'}, sapling: {sprite: 'f_sapling', model: 'birch', realm: 'broad'},
  willow: {sprite: 'f_willow', model: 'willow', realm: 'willow'}, alder: {sprite: 'f_tree2', model: 'birch', realm: 'alder'}, deadtree: {sprite: 'f_deadtree', model: null, realm: 'dead'},
  charred: {sprite: 'f_charred', model: null, realm: 'dead'}, blossom: {sprite: 'f_tree', model: 'blossomtree', realm: 'broad'}, fruit: {sprite: 'f_tree', model: 'fruittree', realm: 'broad'},
  yew: {sprite: 'f_pine', model: 'yew', realm: 'pine'}};
const spOf = (list, k) => list.map(([s, w]) => [SPECIES[s] ? SPECIES[s][k] : s, w]);
const TOWN = {wild: [['oak', 0], ['oak', 1], ['birch', 0], ['poplar', 0], ['oak', 0]], green: [['oak', 0], ['oak', 1], ['birch', 1], ['blossom', 0]], garden: [['blossom', 0], ['blossom', 1], ['autumn', 1], ['oak', 1], ['poplar', 1]],
  yard: [['birch', 0], ['blossom', 0], ['poplar', 0]]};
export const NATURE = {
  snow: {trees: [['pine_snow', 4], ['birch_snow', 2], ['spruce', 1], ['pine', 1]], under: [['f_rock_snow', 3], ['f_rocks', 1], ['f_log', 1], ['f_deadbush', 1]],
    forest: [['pine', 5], ['birch', 2]], open: ['pine_snow', 'pine'],
    town: {wild: [['pine', 1], ['pine', 3], ['birch', 0], ['pine', 1]], green: [['pine', 1], ['birch', 0]], garden: [['pine', 3], ['birch', 0]], yard: [['pine', 1], ['birch', 0]], avenue: [['pine', 3]]}},
  ash: {trees: [['charred', 4], ['deadtree', 3]], under: [['f_deadbush', 3], ['f_rocks', 2], ['f_rubble', 1], ['boulder', 1]],
    forest: [['pine', 5], ['deadtree', 1]], open: ['charred', 'deadtree'],
    town: {wild: [['autumn', 1], ['pine', 0], ['autumn', 2]], green: [['autumn', 1], ['pine', 0]], garden: [['autumn', 2], ['poplar', 1]], yard: [['autumn', 1]], avenue: [['poplar', 1]]}},
  fen: {trees: [['willow', 4], ['deadtree', 2], ['birch', 1], ['tree2', 1]], under: [['f_reeds', 3], ['f_tallgrass', 2], ['f_shrooms', 1], ['f_rock_moss', 1], ['f_log', 1]],
    forest: [['willow', 4], ['alder', 3], ['birch', 1], ['deadtree', 1]], open: ['tree2', 'willow'],
    town: {wild: [['willow', 0], ['birch', 0], ['birch', 1], ['willow', 1]], green: [['willow', 1], ['birch', 1]], garden: [['willow', 0], ['blossom', 1]], yard: [['birch', 0], ['birch', 1]], avenue: [['birch', 0]]}},
  hills: {trees: [['spruce', 2], ['pine', 2], ['birch', 2], ['oak', 1], ['tree2', 1], ['sapling', 1]], under: [['f_rocks', 2], ['f_rock_moss', 2], ['f_bracken', 2], ['f_bush', 1], ['f_tallgrass', 1], ['boulder', 1]],
    forest: [['oak', 4], ['tree', 3], ['birch', 1.5], ['pine', 1]], open: ['tree2', 'tree'], town: Object.assign({avenue: [['birch', 0]]}, TOWN)},
  field: {trees: [['poplar', 3], ['oak', 2], ['tree', 1], ['autumn', 1], ['autumn2', 1], ['sapling', 1]], under: [['f_tallgrass', 3], ['f_bush_flower', 2], ['f_bush', 1], ['f_weeds2', 1], ['f_rocks', 1]],
    forest: [['oak', 4], ['tree', 3], ['birch', 1.5], ['pine', 1]], open: ['tree2', 'tree'], town: Object.assign({avenue: [['poplar', 0]]}, TOWN)},
  wood: {trees: [['oak', 3], ['tree', 2], ['tree2', 2], ['birch', 2], ['autumn', 1], ['autumn2', 1], ['poplar', 1], ['pine', 1], ['spruce', 1], ['sapling', 1]],
    under: [['f_bracken', 3], ['f_bush', 3], ['f_bush_berry', 1], ['f_bush_flower', 1], ['f_tallgrass', 1], ['f_rock_moss', 2], ['f_log', 1], ['f_shrooms', 1], ['f_stump', 1], ['f_weeds2', 1]],
    forest: [['oak', 3], ['tree', 3], ['birch', 1.5], ['pine', 1]], open: ['tree2', 'tree'], town: Object.assign({avenue: [['birch', 0]]}, TOWN)}};
/* the trees along water, any country but the frozen and the burnt (the realm map) */
export const WET = [['willow', 4], ['alder', 2], ['birch', 1]];
/* the region's country, for the realm map's woods (the Vellmarch is wooded, the heartland open farmland) */
export const REGION_COUNTRY = {vellmarch: 'wood', heartland: 'field', gloamfen: 'fen', frostspine: 'snow', cinder: 'ash'};
/* a road scene's trees and undergrowth (sprites) */
export const sceneFlora = c => ({trees: spOf(NATURE[c].trees, 'sprite'), under: NATURE[c].under.slice()});
/* a town's trees by where they stand ([model, variant]); its sprite trees where a 3D one will not fit; its undergrowth */
export function townFlora(c){ const N = NATURE[c], out = {}; for (const [k, L] of Object.entries(N.town)) out[k] = L.map(([s, v]) => [SPECIES[s].model, v]);
  out.sprites = N.open.map(s => SPECIES[s].sprite); out.under = N.under.filter(([id]) => id !== 'f_rubble' && id !== 'boulder'); return out; }
/* the realm map's woods by region and the trees along its water */
export function realmWoods(){ const out = {}; for (const [reg, c] of Object.entries(REGION_COUNTRY)) out[reg] = spOf(NATURE[c].forest, 'realm'); out.wet = spOf(WET, 'realm'); return out; }
/* a place's country: by its kind, else its region */
export const placeCountry = P => P.kind === 'hold' ? 'snow' : P.kind === 'mining' ? 'ash' : P.kind === 'stilt' ? 'fen' : REGION_COUNTRY[P.region] || 'wood';

/* ------------------------------------------------------------------ condition (phase 2) */
/* What state a building or a stall is in: new (just built), worn (the usual), ruined (fallen in) or burned (fire). A
   town the Ashen Cult raided burns about its square: most of its stalls and carts, and the roofs nearest the square, by
   a hash of the place and the building so the same ones burn every time you look; they stay burned while the town is
   scorched (sim/changes.js marks the raid; the Treasury's rebuilding puts it right: repairPlace, phase 4). */
export const CONDITIONS = ['new', 'worn', 'ruined', 'burned'];
const h01 = (...a) => { let h = 2166136261; for (const ch of a.join('|')){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0)/4294967296; };
/* does a building (or a stall) at (x, y, w, h) burn when its place is scorched? Nearer the square, more likely */
export function scorchedAt(placeId, x, y, w, h, square, reach){
  const d = Math.hypot(x + w/2 - square[0], y + h/2 - square[1]); if (d > reach) return false;
  return h01('burn', placeId, x, y) < .9 - .6*d/reach; }

/* ------------------------------------------------------------------ the look of a place (phase 3) */
/* each kind of place's walls and roofs (the buildings in view/buildart.js), and the same on the realm map, so the
   town you walk into is the town you saw on the map */
export const PLACE_STYLE = {
  town: {wall: 'plaster', base: 'stone', timber: true, roofs: ['tilebrown', 'tilebrown', 'tile', 'thatch'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'wattle', roof: 'thatch'}},
  capital: {wall: 'plaster', base: 'stone', timber: true, roofs: ['tile', 'slate', 'tile', 'tilebrown'], imp: {wall: 'stone', roof: 'slate'}, poor: {wall: 'wattle', roof: 'thatch'}, tall: 1},
  port: {wall: 'whitewash', base: 'whitewash', roofs: ['blue', 'blue', 'tile', 'blue'], imp: {wall: 'whitewash', roof: 'blue'}, poor: {wall: 'whitewash', roof: 'tilebrown'}},
  mining: {wall: 'darkstone', base: 'darkstone', roofs: ['darkslate', 'darkslate', 'slate'], imp: {wall: 'darkstone', roof: 'darkslate'}, poor: {wall: 'planks', roof: 'darkslate'}, soot: true},
  hold: {wall: 'logs', base: 'stone', roofs: ['snow'], imp: {wall: 'logs', roof: 'snow'}, poor: {wall: 'logs', roof: 'snow'}, steep: 1.25},
  stilt: {wall: 'planks', base: 'planks', roofs: ['thatch'], imp: {wall: 'planks', roof: 'thatch'}, poor: {wall: 'planks', roof: 'thatch'}},
  village: {wall: 'wattle', base: 'stone', timber: true, roofs: ['thatch', 'thatch', 'tilebrown'], imp: {wall: 'stone', roof: 'thatch'}, poor: {wall: 'wattle', roof: 'thatch'}},
  camp: {tent: true}, fair: {tent: true, stripes: true},
  // the guild's own estate, the Guild Quarter (iq-m5-036): grey dressed stone and slate, no timber framing
  guild: {wall: 'greystone', base: 'greystone', roofs: ['guildslate'], imp: {wall: 'greystone', roof: 'guildslate'}, poor: {wall: 'greystone', roof: 'guildslate'}}};
/* a place's style: its kind, but villages, camps and fairs take after their region (snow and logs in the Frostspine,
   dark stone in the Cinder Reach, planks and thatch on the fen) */
export function styleOf(P){
  const S = PLACE_STYLE, k = P.kind; if (k === 'camp' || k === 'fair') return S[k];
  if (k === 'village' || !S[k]) return P.region === 'frostspine' ? S.hold : P.region === 'cinder' ? S.mining : P.region === 'gloamfen' ? S.stilt : S.village;
  return S[k]; }
/* the realm map's names for the same walls and roofs (view/realmart.js PAL) */
export const REALM_ROOF = {tile: 'red', tilebrown: 'brown', thatch: 'straw', slate: 'slate', blue: 'blue', darkslate: 'dark', snow: 'turf', canvas: 'straw', guildslate: 'slate'};
export const REALM_WALL = {plaster: 'timber', whitewash: 'white', darkstone: 'dark', logs: 'wood', planks: 'wood', wattle: 'timber', stone: 'stone', canvas: 'white', greystone: 'stone'};

/* ------------------------------------------------------------------ a town in brief (phase 3) */
/* What a town's layout holds, for the realm map to draw the same place in little: how many buildings and homes, its
   landmarks (temple, castle, arena, gardens, docks and cranes, mines, a windmill, walls, the square's centrepiece,
   manors), and the roofs and walls its buildings have. Worked out from the town's own layout (view/citymap.js);
   src/world/towns.js keeps it for the places that never change (tools/townsummary.mjs), checked by the policing. */
export function layoutSummary(L){
  const closed = L.bld.filter(b => b.spec), has = s => L.bld.some(b => b.svc === s), n = t => L.objs.filter(o => o.type === t).length;
  const count = list => { const o = {}; for (const x of list) if (x) o[x] = (o[x] || 0) + 1; return o; };
  const q = L.market, mid = q ? [q.x + q.w/2, q.y + q.h/2] : L.square;
  const c0 = q ? L.objs.find(o => mid[0] >= o.x - 1 && mid[0] < o.x + o.w + 1 && mid[1] >= o.y - 1 && mid[1] < o.y + o.h + 1 && /fountain|cross|well/.test(o.type)) : null;
  return {buildings: closed.length, homes: closed.filter(b => b.svc === 'home').length, temple: has('temple') || has('shrine'), castle: has('castle'), arena: has('arena'), gardens: has('gardens'),
    docks: has('docks'), mine: has('mine'), inn: has('inn') || has('tavern'), market: has('market'), windmill: n('windmill') > 0, walls: !!L.walled, cranes: n('crane'), manors: L.bld.filter(b => b.svc === 'manor').length,
    stalls: n('stall'), centre: c0 ? c0.type : null, tents: closed.filter(b => b.spec.kind === 'tent').length,
    roofs: count(closed.map(b => b.spec.roofMat)), walling: count(closed.map(b => b.spec.wall))}; }

/* ------------------------------------------------------------------ condition repair (phase 4, for the Treasury's rebuilding) */
/* A place the Cult burned is scorched until it is rebuilt: scorch marks it (the Treasury's W2 calls it when a raid
   burns a place), repairPlace puts it right (when the town or the guild has rebuilt it). For a fortnight after, what
   burned stands new: fresh thatch and timber, clean walls (view/buildart.js 'new'). The view reads placeState. */
export const NEW_FOR = 14;      // days a rebuilt place looks new
const recOf = (g, placeId) => { const L = g.life || (g.life = {}), P = L.places || (L.places = {}); return P[placeId] || (P[placeId] = {}); };
export function scorch(g, placeId){ const rec = recOf(g, placeId); rec.scorched = true; rec.raidedAt = Math.floor((g.clock || 0)/75); return rec; }
export function repairPlace(g, placeId, by){ const rec = recOf(g, placeId); rec.scorched = false; rec.rebuilt = Math.floor((g.clock || 0)/75); if (by) rec.rebuiltBy = by; return rec; }
/* the state of a place for the views: scorched (a raid's fires not yet put right), renewed (rebuilt in the last fortnight) */
export function placeState(g, placeId, raidedNow){
  const rec = g && g.life && g.life.places ? g.life.places[placeId] : null, now = Math.floor(((g && g.clock) || 0)/75);
  const scorched = !!(rec && (raidedNow || rec.scorched) && !(rec.rebuilt && rec.rebuilt >= (rec.raidedAt || 0) && !raidedNow));
  // since: hours since the fire (the latest raid, sim/changes.js rec.raided is its hour + 24, or scorch's raidedAt), for the embers and smoke
  const at = rec ? Math.max(rec.raided != null ? rec.raided - 24 : -1e9, rec.raidedAt != null ? rec.raidedAt : -1e9) : -1e9;
  return {scorched, renewed: !!(rec && rec.rebuilt && now - rec.rebuilt < NEW_FOR*24), now, since: at > -1e9 ? Math.max(0, now - at) : null}; }

/* ------------------------------------------------------------------ seasons (phase 4, ready for M6) */
/* The season the world is drawn in: null draws it as it has always been (a green summer). M6's seasons set it; the 3D
   trees, hedges and flower beds (view/propart.js), the buildings' roofs (view/buildart.js) and the catalogue's season
   entries take their look from it. __iq.season(name) previews one. */
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const SEASON = {now: null};
export const seasonOf = () => SEASON.now;
