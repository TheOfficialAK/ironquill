/* The new lands west and south of today's map (Dec 2026, his pick of 28 Dec: "all six, one by one"; the plan:
   world-growth/bigger-map/plan.md). Pure data and the gates, no view. This is the groundwork: the shape of the land, the
   order the six open in, the ways into them and how far each lies. A land not built yet (built: false) never opens and no
   journey is planned over it; each land's own build adds its places and turns it on (the White Downs: downs.js; the Grey Sound: sound.js; the Hundred Meres: meres.js).

   What the groundwork settles, once for all six:
   - A land opens by the guild's rank (landOpen), never by where the hall stands, so one open before the seat moves
     stays open after it, and a guild whose seat had moved already opens them just the same.
   - Every way in leaves from a town (Greywater, Reedmarsh, Hrimgard), never from the hall: the hall
     moves (sim/newseat.js), the towns don't. So hours, squads, couriers, camps and rivals read where the hall stands now,
     as they do for every older place (sim/company.js pathBetween).
   - The seat in the middle of the realm has its own way to them: a road down the west side from Hrimgard to the
     Meres, with a coach on it; the farther lands are ridden to from either seat (LAND_COACHES).
   - A journey between two older places never goes by any of it (sim/travel.js plan0, as the north's ways do), so no hour
     anybody knows changes, and an older dungeon is never reached from a new road that runs by it (roadBeside). */
import { rankIndex } from './ranks.js';
import { DOWNS_NODES, DOWNS_ROADS } from './downs.js';
import { SOUND_NODES, SOUND_ROADS } from './sound.js';
import { MERES_NODES, MERES_ROADS } from './meres.js';

/* the six, in the order they open. at, r: its heart and reach on the map, more than one where it is long; ground: what the
   view paints (view/newland.js); go: its going, the same scale as sim/travel.js GOING; look: its ways in, to the nearer of
   which the Steward takes the Company once, unasked, for a first look (sim/company.js landLook) */
export const LANDS = {
  downs: {name: 'The White Downs', rank: 'E', built: true, at: [[-640, 2880, 900]], go: 1},
  sound: {name: 'The Grey Sound', rank: 'D', built: true, at: [[820, 3780, 1050], [2550, 3560, 900]], go: 1.1},
  meres: {name: 'The Hundred Meres', rank: 'C', built: true, at: [[-780, 1640, 880]], go: 1.1, look: ['boomgate', 'haulover']},
  gorges: {name: 'The Red Gorges', rank: 'B', built: false, at: [[-2230, 2560, 1000]], go: 1.15},
  isles: {name: 'The Sunward Isles', rank: 'A', built: false, at: [[1880, 5180, 900]], go: 1.1},
  steps: {name: 'The Cloudsteps', rank: 'S', built: false, at: [[-1960, 780, 1050]], go: 1.35}
};
export const landOpen = (g, id) => { const L = LANDS[id]; return !!(L && L.built && g && g.realm && rankIndex(g.realm.rank || 'F') >= rankIndex(L.rank)); };
/* what is open now, for the caches that must be let go when a land opens (sim/travel.js planTrip, view/realmmap.js) */
export const landsKey = g => Object.keys(LANDS).filter(id => landOpen(g, id)).join(',');

/* the middle of all the land, old and new, by its area (measured on the painted map): the new seat stands by it (sim/newseat.js) */
export const MAP_LAND_MIDDLE = [848, 1358];
/* the map's bounds with the new land and its sea in (the older land is sim/world.js CONTINENT, unchanged) */
export const MAP_BOUNDS = {x0: -3260, x1: 4400, y0: -1750, y1: 5820};
/* west of x 0 or south of y 3400 nothing older stands: no place, road or dungeon (the plan's edge check holds it) */
export const isNewLand = (x, y) => x < 0 || y > 3400;

/* the shore, walked round from the south-east by the south, the west and the north's own west side; the view frays it by a
   noise (view/newland.js), so no stretch of it is ever drawn straight */
export const SHORE = [[3400, 3380], [3330, 3560], [3080, 3610], [2820, 3800], [2480, 3730], [2160, 3900], [1800, 3760], [1480, 3960], [1180, 4130], [960, 4060], [800, 3880], [660, 3830], [560, 4020], [260, 4210], [-120, 4090], [-420, 4190], [-820, 3930], [-1180, 3990], [-1520, 3780], [-1960, 3830], [-2380, 3560], [-2640, 3620], [-2960, 3180], [-2880, 2760], [-3120, 2380], [-2960, 1980], [-3090, 1560], [-2820, 1140], [-2960, 720], [-2700, 330], [-2260, 180], [-1940, -90], [-1480, 40], [-1120, -140], [-700, 60], [-420, -120], [-260, -420], [-330, -820], [-170, -1180], [-250, -1560], [-120, -1890], [420, -2040], [1180, -1960], [1900, -2060], [2700, -1950], [3300, -2030], [3880, -1750], [6000, -1750], [6000, 3380]];
/* the islands of the south sea: middle, half width, half height */
export const ISLES = [[1250, 4900, 330, 230], [1880, 5180, 420, 250], [2480, 4870, 230, 170], [1560, 5560, 260, 150], [2300, 5620, 190, 130], [760, 5250, 170, 120], [2900, 5330, 150, 110], [-1250, 4560, 120, 90]];

/* the ways in: waypoints of their own (x_), last in the road graph's nodes (sim/world.js) */
export const LAND_NODES = {
  x_gate: [252, 2898], x_downs: [-520, 2860], x_downs2: [-1010, 3250],
  x_ford: [660, 3450], x_port: [600, 3780], x_salt: [1500, 3690], x_ne: [2380, 3560],
  x_mere2: [-1010, 1900], x_mere: [-560, 1480], x_west: [290, 1210], x_west2: [-120, 1330], x_haul: [-300, 1400],
  x_red: [-2050, 2480], x_red2: [-2560, 2900],
  x_isle: [1330, 4940], x_isle2: [1960, 5230],
  x_step: [-1880, 900], x_step2: [-2330, 480],
  ...DOWNS_NODES, ...SOUND_NODES, ...MERES_NODES
};
/* [the waypoints, every land that must be open to walk it; a road from one land to the next is a row of its own, its first two thirds
   the first land's ground and the rest the second's (view/newland.js holds)] */
export const LAND_ROADS = [
  [['town', 'x_gate', 'x_downs', 'x_downs2'], ['downs']],
  [['town', 'x_ford', 'x_port', 'x_salt'], ['sound']], [['c_reedmarsh', 'x_ne', 'x_salt'], ['sound']],
  [['x_downs', 'x_mere2'], ['downs', 'meres']], [['x_mere2', 'x_mere'], ['meres']], [['c_hrimgard', 'x_west', 'x_west2', 'x_haul', 'x_mere'], ['meres']],
  [['x_downs2', 'x_red', 'x_red2'], ['downs', 'gorges']],
  [['x_isle', 'x_isle2'], ['isles']],
  [['x_mere2', 'x_step', 'x_step2'], ['meres', 'steps']], [['x_red', 'x_step'], ['gorges', 'steps']],
  ...DOWNS_ROADS.map(w => [w, ['downs']]), ...SOUND_ROADS.map(w => [w, ['sound']]), ...MERES_ROADS.map(w => [w, ['meres']])
];
/* the ship from the Sound's port out to the Isles */
export const LAND_LANES = [{name: 'the island boats', ports: ['x_port', 'x_isle'], lands: ['sound', 'isles'], pts: [[600, 3780], [690, 3930], [740, 4190], [900, 4470], [1080, 4640], [1240, 4720], [1330, 4940]]}];
/* the coaches, a line laid as the farther lands open: the far ones are a day or two on foot from any seat with only their
   own country to see on the way, so they are ridden to, as Highmoor is. None to the Downs or the Sound: those are walked,
   and a quicker way to them at ranks E and D would quicken the climb */
export const LAND_COACHES = [
  [['x_downs', 'x_mere2', 'x_mere'], ['downs', 'meres']], [['c_hrimgard', 'x_west', 'x_west2', 'x_haul', 'x_mere'], ['meres']],
  [['town', 'x_gate', 'x_downs', 'x_downs2', 'x_red'], ['downs', 'gorges']], [['x_mere2', 'x_step'], ['meres', 'steps']]
];

const EDGE = new Map(), key = (a, b) => a < b ? a + '|' + b : b + '|' + a;
for (const [w, lands] of [...LAND_ROADS, ...LAND_LANES.map(L => [L.ports, L.lands])]) for (let i = 0; i + 1 < w.length; i++) EDGE.set(key(w[i], w[i + 1]), lands);
for (const [w, lands] of LAND_COACHES) for (let i = 0; i + 1 < w.length; i++){ const k = key(w[i], w[i + 1]) + '|c'; if (!EDGE.has(k)) EDGE.set(k, lands); }
export const newEdge = (a, b) => a == null || b == null ? null : EDGE.get(key(a, b)) || null;
export const isNewNode = n => !!n && Object.prototype.hasOwnProperty.call(LAND_NODES, n);
/* whether a new way may be taken today: every land it touches open */
export const newWalk = (g, a, b, mode) => { const L = mode === 'coach' ? EDGE.get(key(a, b) + '|c') : newEdge(a, b); return !L || L.every(id => landOpen(g, id)); };
/* a new road's going: the slowest of the lands it runs through */
export const newGoing = lands => Math.max(...lands.map(id => LANDS[id].go));
