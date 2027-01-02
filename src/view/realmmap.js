/* The realm map (iq-m5-017): the continent as a living tile world in the same top-down 3/4 isometric camera and pixel
   style as the hall, the towns and the dungeons. A map point (x, y) in map pixels (the sim's units) shows at
   (x - y, (x + y)/2) on the world canvas. The land is painted pixel by pixel in chunks the first time they come into
   view (fields with furrows and hedgerows, woods, fen pools, ash, rock and snow, rivers with banks, the coast and its
   surf, rutted roads and cobbled streets), then its scenery (single trees, mountains, reeds, rocks, vents, hedges,
   haystacks) and its places (walled Highmoor with its keep and arena, Saltmere's docks and ships, Cinderhold's mine
   heads, Hrimgard's longhouses, Reedmarsh on its stilts, villages, Greywater) are stood on it, back to front.
   Every frame adds the living layer: the sites and the hall, the light of the hour, clouds and their shadows, rain,
   smoke, turning windmills, bobbing ships, carts, pilgrims and patrols, other guilds' parties, the guild's squads and
   the Company under its banner. Cosmetic only: it reads the guild, never changes it, and uses Math.random freely. */
import { RED, redAt } from '../sim/redrift.js';      // the Red Rifts found (sim/redrift.js)
import { SEAT_SITES, SEAT, oldSeatPt } from '../sim/newseat.js';      // Moving the Seat
import { drawMiraTiny } from './mira.js';      // Wren's hawk over the Company (1 Dec)
import { spireMark } from '../sim/hallgrid.js';      // the hall's spire on its icon (R10 U8)
import { ashOnMap } from '../sim/ashcult.js';      /* the Cult's web (iq-m5-346) */
import { wholeSetOf } from './setfx.js';
import { SETS as SET_TABLE } from '../sim/setdata.js';
/* a hero in a whole set carries its colour on the map (iq-m5-305) */
const setCloak = h => { const id = wholeSetOf(h); return id ? {cloak: SET_TABLE[id].col} : null; };
import { epicPt } from '../sim/epic.js';
import { DEFAULT_NAME } from '../sim/guildname.js';      // the guild's default name (iq-m5-067e: Godhand)
import { isTank } from '../sim/classes.js';
import { arcMarks, ARCS } from '../sim/arcs.js';
import { pursuedBanner } from '../sim/questlog.js'; import { marksSoon } from './nextstop.js';      // the quest marks by kind and the pursued road (iq-m5-111)
import { pathBetween, legHours, placePt, nextStop, stewardPreview, upAgain } from '../sim/company.js';
import { squadAt } from '../sim/squads.js';
import { reversePath } from '../sim/travel.js';
import { glow } from '../gfx/draw.js';
import { text as ftext, textWidth } from '../gfx/font.js';
import { SITES, NODES, MAP_ROADS, MAP_H, TOWN, HALL, siteLevel, blocked, weatherAt, HOUR, DAY, along, route, siteById, rankIndex } from '../sim/realm.js';
import { partyAt, grandOf } from '../sim/trip.js';
import { homeHands, partyOf, rivalAt, tripsOf } from '../sim/rivals.js';
import { rng } from '../sim/rng.js';
import { LAKES, REGIONS, COAST, PLACES, VELLMARCH_AT, placeById, RIVERS as WORLD_RIVERS, SEA_LANES, COACH_LINES, regionsAt, NORTH_EDGE, KARROW, TRAILS, NORTH_MARKS, larkspireReached, karrowWalked, LARKSPIRE, WALK_PX, TRAVEL, NORTH_PLACES, LAND_PLACES, ICE_ROADS, WORLD_NODES } from '../sim/world.js';
import { roadLine } from '../sim/roadline.js';
import { HOUSES } from '../sim/houses.js';
import { realmWoods, styleOf, REALM_ROOF, REALM_WALL, REALM_SCALE, REALM_SEASON, nightK, duskK, winShare, riverHalf, riverHalfAt, coastLine, realmRivers, oldTownAt, townOnMap, TOWN_R } from '../world/rules.js';
import { snowBase } from './snowlie.js';      // the snow lying by month and country, the same the towns' scenes lay (iq-m5-352)
import { seasonAt, today } from '../sim/calendar.js';      // the map by the calendar's month (iq-m5-087)
import { asMix, mistAt, flashAt, drawFlash } from './wxmix.js';      // the sky as it is seen, eased (iq-m5-094)
import { TOWNS } from '../world/towns.js';
import { worksOf, worksKey } from '../world/works.js';
import { grownOf, quarterOnMap } from '../world/grow.js';
import { hallStage } from '../sim/hallgrid.js';
import { theCamp } from '../sim/camps.js';
import { couriersOut, courierAt } from '../sim/couriers.js';
import { errandsOut, errandAt, ROLES as HROLES } from '../sim/household.js';
import { roadSegs, routeLine, lineAt, laidOnRoad } from '../sim/roadline.js';
import { fileOf } from './companyfile.js';      // the Company's file on the road, shared with its card (iq-m5-333)
import { mapCrossings, mapLandings, landBridges, deckZ, placeStreets, siteSpot, roadNear, waterAt } from '../world/crossings.js';      // where the roads and streets cross water: bridges, ferries, causeways (iq-m5-067b)
import { SITE_SET, SETTINGS } from '../sim/settings.js';      // the newer dungeons' pictures by their setting (iq-m5-067)      // the roads' own lines (iq-m5-067)
import { routeNodes } from '../sim/realm.js';
import { carriersOf, carrierF } from '../sim/rivalcamps.js';      // the other guilds' carriers (14 Dec)
import { raidersAt, raidersAll } from '../sim/vault.js';      // the raiders on their road to the hall (iq-m5-197)
import { drawWarOnMap } from './warmap.js';
import { drawBeastsOnMap, shyOf, drawHorde, drawStir, hordePath, roadPath, bandF } from './beastmap.js';
import { hordeOf } from '../sim/monraid.js';
import { drawTowerOnMap, TOWER_SPOT } from './towermap.js';      // the Unending at the Ashgate (R10)      // the great beasts on the map (iq-m5-277)
import { roadWorks } from '../sim/roads.js';      // the Treasury's roads, estates, ventures and livery (Treasury II)
import { venturesOut, ventureAt } from '../sim/ventures.js';
import { qdMarks, qdWalkers } from '../sim/questdungeons.js';
import { mapKitOf as kitOf } from './travelkit.js';      // packs and bedrolls on the Company's walkers (iq-m5-209)
import { rejoinPt, rejoinCamped } from '../sim/rejoin.js';
import { loanAt } from '../sim/loans.js';
import { ridesOf, rideAt, rideMarks } from './rides.js';      // rides seen (15 Dec)
import { drawRides } from './rideart.js';      // a hero lent to another guild, on the map (iq-m5-144)
import { ferryName } from '../sim/roadcross.js';      // the ferry's name, as its road scene has it (iq-m5-216)
import { guildCols, decorOn, heraldryOf, heraldryKey } from '../sim/livery.js';
import { flagAt } from './bannerart.js';      // the guild's banner, its design in its livery's colours (iq-m5-066e)
/* a flag of the guild's on the map: its cloth W by H with its top left at (x, y), outline round it */
const gflag = (c, g, x, y, W, H, wv = 0) => flagAt(c, x - 1, y - 1, heraldryOf(g), A.GUILD, W, H, wv);
const REALM_WOODS = realmWoods();
import * as A from './realmart.js';
import { MASS, massSteps, drawWind } from './realm/mass.js';      // the woods' canopies and the ranges as whole masses, the wind over the crowns (15 Dec)
import { sightAsk, sightPath } from '../sim/sightasks.js';
import { SIGHTS, sightPos, sightNow, sightThere } from '../sim/sights.js';      // sights by the roads (iq-m5-309)
import { dress209, hedgeOdds } from './realmdress209.js';      // the fen's and the Cinder Reach's working country, the Heartland's hedges lighter (iq-m5-209)
import { RLAP, drawRealmLap, drawLandingBoats } from './realmlap.js';
import { drawWake, drawCrew, paceK, legPace, isDown, WAKE_K } from './wakeart.js';      // boats as fast as they go (iq-m5-335g)      // the water lapping at the banks, the moored boats bobbing (iq-m5-209)
import { STEP_C } from './rigdata.js';
import * as NA from './northart.js';
import { NEW_KINDS, NEW_AMP, COVER, newShape, newGround, cloudCol, bankAt, newScenery, landRivers } from './newland.js';      // the wider map's new land (28 Dec)
import { downSightLive } from './downsightart.js';
import { soundSightLive } from './soundart.js';
import { meresSightLive } from './meresart.js';
import { LANDS, landOpen, landsKey, LAND_ROADS, MAP_BOUNDS } from '../sim/newlands.js';
import { scourOf } from '../sim/downsigs.js';      // the white figure over Dewpond
import { lightHour } from '../sim/northways.js';
import { blightK } from '../sim/northplaces.js';      // daylight by latitude (M6.7): the map's light by where it looks      // the north's own art (M6.7, iq-m5-352)      // feet that never slide on the map too (iq-m5-154)
import { ledBy } from '../sim/muster.js';

const P = {
  grass: ['#3d5a2a', '#4f7232', '#64883c', '#7d9f4a'], wood: ['#22381e', '#2c4626', '#365430', '#42623a'], hills: ['#4f5a32', '#61703c', '#768448', '#8c9656'],
  marsh: ['#34452f', '#43573a', '#566b44', '#6b7f52'], ash: ['#36302c', '#48413b', '#5c544c', '#726960'], rock: ['#4a4652', '#5f5a68', '#7a7484', '#948e9e'],
  snow: ['#bcc6d8', '#d4dbea', '#e8edf6', '#f6f8fc'], sand: ['#a89466', '#c0aa7c', '#d4c092', '#e4d4aa'],
  sea: ['#14304c', '#1a3c5e', '#214a72', '#2a5a86', '#3a6e9a'], river: ['#1d3a58', '#27506e', '#336486', '#5f8fb8'], pool: ['#2a4650', '#33545e', '#3f6470', '#6a92a0'],
  road: ['#4a3624', '#6a4e32', '#86683f', '#a08254'], cobble: ['#4e4a52', '#66606a', '#7e7884', '#9a94a0'], plaza: ['#46424c', '#6e6458', '#a8987a', '#bcac8c', '#cebf9f', '#8a8478'], boards: ['#4a3220', '#6a4a2c', '#8a6238'],
  wheat: ['#867234', '#9c8840', '#b49e50', '#c6b064'], crop: ['#3e5a24', '#4e7030', '#61863a', '#76a046'], plough: ['#4a3420', '#5e442a', '#725434', '#86663e'],
  hedge: ['#1e3418', '#2a4620', '#36582a'], bank: '#3e3020', out: '#1a120c',
  // the seasons (iq-m5-087, src/world/rules.js REALM_SEASON): the grass month by month, and the fields' stages
  g_early: ['#3e5428', '#506a30', '#66823a', '#7e9848'], g_spring: ['#3a5e28', '#4e7e32', '#68a03e', '#86bc50'], g_summer: ['#3d5a2a', '#4f7232', '#64883c', '#7d9f4a'],
  g_late: ['#4a5a2a', '#5e7232', '#76883c', '#909c4c'], g_autumn: ['#4a5028', '#5e6430', '#76783a', '#8c8a48'], g_winter: ['#4a5446', '#5c6656', '#727a68', '#8a9280'],
  young: ['#557a2c', '#6a9436', '#82ac40', '#98c04e'], ripening: ['#76782e', '#8c8e3a', '#a4a246', '#b8b456'], stubble: ['#8e7e52', '#a49464', '#b8a874', '#c8b884'],
  // the Cinder Reach's ground: sooty basalt grit and pale ash, not a grey wash (as Cinderhold's own streets, iq-m5-085)
  cinder: ['#2a2624', '#3a3430', '#4e4640', '#655c54'], ashfall: ['#7a726a', '#8e867c'],
  fog: '#c4ccd8',
  // the north (M6.7, iq-m5-352): the Shatter's red grit and its glassed ground; the Hoarfast's tundra heath
  glass: ['#3a2224', '#4e2c2c', '#663a34', '#7e4a3e'], glassy: ['#2a2230', '#3c3244', '#54485e', '#7c6e8a'], tundra: ['#4a4a34', '#5c5a3c', '#706e48', '#868256']
};
/* the land's colour by the season (multiplied in with the relief: the woods' floor, the hills and the fen take the
   season's cast as the grass does) */
const TINT = {early: [1.02, 1, .92], spring: [.97, 1.07, .9], summer: [1, 1, 1], late: [1.05, 1.01, .9], autumn: [1.1, .98, .84], winter: [.93, .96, 1.05]};
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RGB = {}; for (const [k, v] of Object.entries(P)) if (Array.isArray(v)) RGB[k] = v.map(hex);
const IX = (x, y) => x - y, IY = (x, y) => (x + y)/2;
/* a map point a few screen pixels off another (the screen's x and y back into the map's): the Company's camp beside a
   dungeon and its banner by the way in while it is inside (iq-m5-136) */
const offPt = ([x, y], dx, dy) => [x + dy + dx/2, y + dy - dx/2], CO_CAMP = [-14, 8], CO_INSIDE = [16, 10];
/* a sprite's cast shadow: its own silhouette laid on the ground away from a light at the upper left (each pixel moved
   right and down by how high it stands above the sprite's foot), drawn soft and dark; cached per sprite */
const SHADOWS = new WeakMap();
const castOn = (c, sp, x, y) => { const sh = shadowOf(sp); if (!sh) return; c.globalAlpha = sh.a; c.drawImage(sh.c, Math.round(x - sp.ax + sh.dx), Math.round(y - sp.ay + sh.dy)); c.globalAlpha = 1; };
export function shadowOf(s){
  if (!s || !s.c) return null; let o = SHADOWS.get(s); if (o) return o;
  const w = s.c.width, h = s.c.height, ay = s.ay, k = 1, q = .4;
  if (h < 5) { SHADOWS.set(s, o = null); return o; }
  const X = (x, y) => x + k*(ay - y), Y = (x, y) => ay + q*(ay - y), xs = [X(0, 0), X(w, 0), X(0, h), X(w, h)], ys = [Y(0, 0), Y(0, h)];
  const minX = Math.floor(Math.min(...xs)) - 1, maxX = Math.ceil(Math.max(...xs)) + 1, minY = Math.floor(Math.min(...ys)) - 1, maxY = Math.ceil(Math.max(...ys)) + 2;
  const c = document.createElement('canvas'); c.width = Math.max(1, maxX - minX); c.height = Math.max(1, maxY - minY); const g = c.getContext('2d');
  g.setTransform(1, 0, -k, -q, k*ay - minX, ay + q*ay - minY); g.drawImage(s.c, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#081008'; g.fillRect(0, 0, c.width, c.height);
  // a darker patch where it meets the ground
  g.globalCompositeOperation = 'source-over'; const bw = Math.max(3, Math.round(w*.42)); g.fillStyle = 'rgba(8,16,8,.6)'; if (!s.run){ g.beginPath(); g.ellipse(s.ax - minX + 1, ay - minY, bw, Math.max(1.5, bw*.32), 0, 0, Math.PI*2); g.fill(); }      // (a field bound's run: its foot's shade lies in its own cast shadow, not a patch a piece)
  o = {c, dx: minX, dy: minY, a: h > 40 ? .38 : .46}; SHADOWS.set(s, o); return o;
}
/* a sprite lit from the upper left: a soft light over the side facing it and shade on the far side, so a tree or a roof
   reads as round and solid rather than a cut-out; cached per sprite */
const LIT = new WeakMap();
export function litOf(s){
  if (!s || !s.c) return s; let o = LIT.get(s); if (o) return o; const w = s.c.width, h = s.c.height; if (w < 4 || h < 4){ LIT.set(s, s); return s; }
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(s.c, 0, 0);
  g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,248,220,.22)'); gr.addColorStop(.45, 'rgba(255,248,220,0)'); gr.addColorStop(.6, 'rgba(10,16,24,0)'); gr.addColorStop(1, 'rgba(10,16,24,.32)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); o = Object.assign({}, s, {c}); LIT.set(s, o); return o;
}
const hsh = (a, b, c) => { let h = (a | 0)*374761393 + (b | 0)*668265263 + (c | 0)*2147483647; h = (h ^ (h >>> 13))*1274126177; h = h ^ (h >>> 16); return (h >>> 0) / 4294967296; };

/* ---------------------------------------------------------------- noise */
function valueNoise(seed){
  const r = rng(seed), N = 256, perm = new Uint8Array(N*2), val = new Float32Array(N);
  for (let i = 0; i < N; i++){ perm[i] = i; val[i] = r(); }
  for (let i = N - 1; i > 0; i--){ const j = Math.floor(r()*(i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < N; i++) perm[N + i] = perm[i];
  const at = (x, y) => val[perm[(perm[x & 255] + y) & 255]];
  const sm = t => t*t*(3 - 2*t);
  const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a)*xf + (c - a)*yf + (a - b - c + d)*xf*yf; };
  return (x, y, oct) => { let s = 0, amp = 1, f = 1, tot = 0; for (let o = 0; o < (oct || 4); o++){ s += n2(x*f, y*f)*amp; tot += amp; amp *= .5; f *= 2; } return s / tot; };
}

/* ---------------------------------------------------------------- the land: rivers, lakes, the coast, the ground */
const [VX, VY] = VELLMARCH_AT;
const vm = pts => pts.map(([x, y]) => [x + VX, y + VY]);
/* the Grey rises in the Frostspine, runs past Hrimgard, down through Vellmarch past Greywater to the south sea; the
   Highwater runs from the Cinder Reach past Highmoor to the sea at Saltmere; the Gloam drains the Heartland lake south
   through the fen past Reedmarsh */
const coastAt = coastLine(COAST);
/* the rivers from the world (source to mouth), widening as they go (their widths are the realism engine's, src/world/rules.js
   REALM_SCALE, 30 Oct: broad enough for the boats on them); one that ends short of the sea runs on into it */
const RIVERS = realmRivers(WORLD_RIVERS, coastAt, MAP_H);
/* how far a river's bank wanders in and out of its line, in map pixels (the user's rule, 11 Dec: no environmental asset
   is ever straight cut); the course itself bends between its waypoints (src/world/rules.js meanderCourse) */
export const RIVER_BANK = {wobble: 1.8};
/* the mere's islands, in the map's own pixels from its middle (x, y, half-width, half-height, rocks, trees), lying as in the lake's plan */
export const MERE_ISLES = [[0, -8, 27, 12, 2, 5], [-43, -11, 13, 5.5, 0, 4], [43, -10, 13, 6, 1, 3], [-32, 13, 13, 5.5, 1, 2], [33, 11, 12, 6, 0, 4], [-3, 27, 16, 6, 1, 3], [22, -30, 7, 3, 0, 2], [-66, 4, 4, 2, 1, 0], [63, 9, 3.5, 2, 1, 0]];
/* the mere's shore as the lake's plan has it: how far it reaches each way round (degrees on the map, 0 the right hand, 90 towards
   you), a part of the lake's own half-width; bays and points, the long reedy arm the Grey leaves by at 147 */
const MERE_RIM = [[0, 1.02], [14, 1.1], [26, .95], [37, .74], [48, .78], [61, .8], [73, .9], [86, .84], [97, .82], [108, .92], [119, 1.05], [131, .84], [139, .98], [147, 1.18], [156, .98], [165, .84], [174, 1.02], [182, 1.1], [193, .98], [205, .8], [218, .78], [232, .98], [246, 1.08], [258, .96], [268, .8], [279, .84], [292, 1.06], [304, 1.02], [315, .8], [326, .76], [340, .96], [360, 1.02]];
export function mereRim(dx, dy){ const a = (Math.atan2(dx + dy, dx - dy)*180/Math.PI + 360) % 360; let i = 1; while (MERE_RIM[i][0] < a) i++; const [a0, r0] = MERE_RIM[i - 1], [a1, r1] = MERE_RIM[i], t = (a - a0)/(a1 - a0), k = t*t*(3 - 2*t); return r0 + (r1 - r0)*k; }
/* how reedy its shore is there: the still arm by the outlet, and a little in the bays */
const mereReeds = (dx, dy) => { const a = (Math.atan2(dx + dy, dx - dy)*180/Math.PI + 360) % 360; return Math.max(0, 1 - Math.abs(a - 147)/20, .55 - Math.abs(a - 40)/26, .5 - Math.abs(a - 208)/24); };
/* a point pushed out to sea, for ships whose lane runs inland of the coast drawn here */
const seaward = (x, y) => [Math.max(x, coastAt(y) + 60), y];
const riverW = (rv, i) => riverHalfAt(rv, i);

/* the ground kind at a map point, from the regions (each reaches out from its centre), with Vellmarch keeping its own
   layout (peaks to the north, ash fields, the western fen, hills, woods, farmland) */
function vellBiome(x, y, n){
  const w = n(x/90, y/90, 3), v = (y + (w - .5)*160);
  if (v < 250) return 'peaks';
  if (v < 330 && (x > 380 || w > .55)) return 'peaks';
  if (x + (w - .5)*120 > 360 && v > 330 && v < 600 && n(x/60 + 9, y/60, 2) > .42) return 'ash';
  if (x + (w - .5)*140 < 220 && v > 300 && v < 640) return 'marsh';
  if (v < 640) return 'hills';
  if (v < 800 && n(x/70 + 3, y/70, 3) > .44) return 'wood';
  if (v < 880 && n(x/50 + 5, y/50, 3) > .58) return 'wood';
  if (x < 190 && v > 860 && v < 960 && n(x/40, y/40 + 4, 2) > .5) return 'marsh';
  return 'farm';
}
const RG = Object.entries(REGIONS);
/* the Blight's reach (M6.7, iq-m5-352): Greyhedge's firebreak pushes it back, left alone it creeps on (sim/northplaces.js blightK) */
const BLIGHT = {k: 1};
/* how high the High Fells stand at a map point (iq-m5-187), 0 to about 1.3: rising to the region's heart and to Whitecrown */
function northElev(n, x, y){ const F = REGIONS.fells, [wx, wy] = NORTH_MARKS.whitecrown;
  return 1 - Math.hypot(x - F.at[0], y - F.at[1])/F.reach + (n(x/110 + 61, y/110 + 13, 3) - .5)*.55 + Math.max(0, 1 - Math.hypot(x - wx, y - wy)/280)*.6 - Math.max(0, (y + 60)/400); }
function makeBiome(n, NL){
  return (x, y) => {
    const nk = NL.kind(x, y); if (nk) return nk;      // the new land and its sea (view/newland.js)
    const cx = coastAt(y) + (n(y/70, 3.3, 3) - .5)*90; if (x > cx && !(x < cx + 60 && roadNear(x, y, 7))){
      // the Skerry Coast's islands (M6.7): skerries off the fjords, Skerryholm's on its own
      if (y < -1080 && x < cx + 320 && (n(x/34 + 51, y/34 + 17, 3) > .74 || Math.hypot(x - 4330, y + 1520) < 40)) return Math.hypot(x - 4330, y + 1520) < 40 || n(x/20 + 8, y/20, 2) > .55 ? 'hills' : 'sand';
      return 'sea'; }      // (the painted coast gives way to a road along the shore, iq-m5-067b: it ran the Gullhaven road into the sea)
    if (x > cx - 14 - n(y/30, 9, 2)*10) return 'sand';
    // the northern band (iq-m5-187): its own regions north of a ragged edge (the older lands south of it read only their
    // own five, as before)
    const [bx0, by0, loose] = NL.warp(x, y), ye = by0 - (n(x/90 + 7, 2.2, 2) - .5)*90 - 10;      /* (the point its country is judged by, pushed about so no border runs straight: view/newland.js) */
    let best = null, bs = -9; for (const [id, R] of regionsAt(bx0, ye)){ const s = 1 - Math.hypot(bx0 - R.at[0], by0 - R.at[1])/(R.reach*1.25) + (n(x/240 + id.length, y/240, 3) - .5)*.5; if (s > bs){ bs = s; best = id; } }
    const w = n(x/130 + 11, y/130, 3), w2 = n(x/80 + 21, y/80 + 7, 3);
    if (ye < NORTH_EDGE){
      // the Deepweald: the old forest massed over the north-east, glades here and there, the grey Ashblight eating in
      // from the Cinder Reach's side
      if (best === 'deepweald'){ const [bx, by] = NORTH_MARKS.ashblight; if (Math.hypot(x - bx, (y - by)*1.3) < 260*BLIGHT.k*(.55 + n(x/70 + 3, y/70 + 9, 2)*.8)) return 'ash'; return w > .7 ? 'hills' : 'wood'; }
      // the Rimefields: the snow plateau
      if (best === 'rimefields') return 'rime';
      // the north's new countries (M6.7, iq-m5-352): the Shatter's glassed plain (its plates and craters stand on it), the
      // Hoarfast's tundra under the ice sheet's front (rock standing out of it here and there), the Skerry Coast's fjords
      // cut in from the sea between pine and rock
      if (best === 'shatter') return 'glass';
      if (best === 'hoarfast'){ const iceY = -1600 + (n(x/120 + 5, 7.7, 2) - .5)*130; if (y*.3 + by0*.7 < iceY) return 'rime'; return n(x/90 + 33, y/90 + 8, 3) > .78 ? 'peaks' : 'tundra'; }
      if (best === 'skerry'){ const inl = cx - x; if (inl < 560 && Math.abs(n(x/170 + 91, y/42 + 2, 3) - .5) < .05*(1 - inl/560) + .004) return 'sea'; return w2 > .56 ? 'pines' : w > .74 ? 'peaks' : 'hills'; }
      // the High Fells: rock and snow where it is highest (Whitecrown over all), larch and dwarf pine on the flanks,
      // alpine meadow and scree between
      const e = northElev(n, x, y); return e > .6 ? 'peaks' : e > .36 && w2 > .48 ? 'pines' : 'hills'; }
    // Vellmarch keeps its own layout inside its bounds; round its edges the land turns to the Heartland's
    const lx = bx0 - VX, ly = by0 - VY, edge = (n(x/50 + 4, y/50, 2) - .5)*(60 + 170*loose);
    if (lx > -20 + edge && lx < 660 + edge && ly > -40 + edge && ly < 1140) return ly < 0 ? 'peaks' : vellBiome(Math.max(0, Math.min(640, lx)), ly, n);
    if (best === 'vellmarch') best = 'heartland';
    // the Frostspine: high peaks in its heart, pine forest and rocky moor on its flanks
    if (best === 'frostspine') return bs > .45 + (w - .5)*.3 ? 'peaks' : w2 > .5 ? 'pines' : 'hills';
    // the Cinder Reach: ash and cinder where it is barest, scrubby hills between
    if (best === 'cinder') return bs > .3 + (w2 - .5)*.4 ? 'ash' : w > .55 ? 'pines' : 'hills';
    // the Gloamfen: open fen, reed beds and black pools, with willow carrs here and there
    if (best === 'gloamfen') return w2 > .72 ? 'wood' : 'marsh';
    // the Heartland: wheatland, copses, downs
    return w > .63 ? 'wood' : w2 > .68 ? 'hills' : 'farm';
  };
}

/* ---------------------------------------------------------------- the places, laid out once */
const STYLE = {
  vellmarch: {wall: 'timber', roofs: ['red', 'brown', 'straw', 'slate']}, heartland: {wall: 'white', roofs: ['red', 'red', 'brown', 'slate']},
  gloamfen: {wall: 'wood', roofs: ['straw', 'green', 'straw']}, cinder: {wall: 'dark', roofs: ['dark', 'slate', 'dark']}, frostspine: {wall: 'stone', roofs: ['turf', 'turf', 'slate']},
  downs: {wall: 'flint', roofs: ['straw', 'brown', 'straw']}, sound: {wall: 'wood', roofs: ['dark', 'straw', 'brown']}, meres: {wall: 'oxblood', roofs: ['turf', 'shingle', 'turf']}
};
/* a town's houses rise to the realism engine's heights (30 Oct: a person on the map stands lower than any house's ridge) */
const HW = REALM_SCALE.house.wall, HR = REALM_SCALE.house.roof, HCITY = REALM_SCALE.house.city;
const SIZE = TOWN_R;      // (src/world/rules.js: the policing measures the towns on the map by the same)
/* a great city (view/citymap.js METRO, src/world/towns.js size): drawn bigger on the map, as it is bigger to walk into */
const BIGR = REALM_SCALE.city;
const segDist = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };
const RD = REALM_SCALE.road.half;      // a road's half width (the realism engine's, 30 Oct: a cart and a coach fit it)
function layoutPlaces(seed, biome, keep = [], snowAt = null){
  const out = {structs: [], pave: [], zones: [], windows: [], smoke: [], mills: [], ships: [], hits: [], lights: [], glows: [], watch: []};
  const add = (x, y, s, depth) => out.structs.push({x, y, s, d: depth == null ? x + y : depth});
  for (const pl of PLACES){ if (pl.dyn) continue;      // camps, fairs and new villages come and go: drawn live (RealmMap.draw)
    const node = NODES[pl.node], r = rng(seed + pl.id.length*977 + node[0]), MET = TOWNS[pl.id] && TOWNS[pl.id].size ? TOWNS[pl.id] : null, R = MET && BIGR[pl.kind] || SIZE[pl.kind] || 40, reg = STYLE[pl.region] || STYLE.heartland;
    // a town with a river through it is laid on its river as the town has it (round 6): its main bridge where the place's
    // map point is, so Greywater stands on the north bank of the Grey and Cinderhold's square west of the young Sallow
    const PSt = placeStreets(pl), onMap = PSt.onMap, cx = PSt.cx, cy = PSt.cy, edgeRiver = !!(onMap && TOWNS[pl.id].riverEdge);      // (its streets as src/world/crossings.js lays them, so their bridges are where the streets are)
    // the town in brief (src/world/towns.js, from the town's own layout): its buildings, landmarks, roofs and walls,
    // so the map shows the town you walk into (iq-m5-034)
    const TS = TOWNS[pl.id] || null, PS = styleOf(pl), wallOf = PS.timber && PS.wall === 'plaster' ? 'timber' : REALM_WALL[PS.wall] || reg.wall;
    const roofBag = TS ? Object.entries(TS.roofs).flatMap(([m, n]) => Array(Math.max(1, Math.round(n/Math.max(1, TS.buildings)*12))).fill(REALM_ROOF[m] || 'red')) : null;
    const style = roofBag && roofBag.length ? {wall: wallOf, roofs: roofBag} : pl.kind === 'port' ? {wall: 'white', roofs: ['blue', 'slate', 'red']} : pl.kind === 'mining' ? STYLE.cinder : pl.kind === 'hold' ? STYLE.frostspine : pl.kind === 'stilt' ? STYLE.gloamfen : pl.kind === 'village' && pl.region !== 'frostspine' ? {wall: reg.wall, roofs: ['straw', 'straw', reg.roofs[0]]} : reg;
    const has = k => TS ? !!TS[k] : null, snow = snowAt ? 0 : pl.region === 'frostspine', foot = [], streets = [];      // (snow: each roof's own from snowAt, by the month: building below)
    out.zones.push({x: cx, y: cy, r: R*(MET && MET.suburbs ? 1.22 : 1.05), place: pl.id});
    const free = (x, y, w, d, gap) => { for (const f of foot) if (x < f[0] + f[2] + gap && f[0] < x + w + gap && y < f[1] + f[3] + gap && f[1] < y + d + gap) return false;
      for (const [kx, ky, kr] of keep) if (Math.hypot(x + w/2 - kx, y + d/2 - ky) < kr + Math.max(w, d)*.6) return false;
      for (const [qx, qy] of [[x, y], [x + w, y], [x, y + d], [x + w, y + d]]) if (biome(qx, qy) === 'water' && pl.kind !== 'stilt') return false;
      for (const [x1, y1, x2, y2, sw] of streets) if (segDist(x + w/2, y + d/2, x1, y1, x2, y2) < sw + Math.max(w, d)*.5 + 1) return false;
      const b = biome(x + w/2, y + d/2); if (b === 'sea' || (pl.kind !== 'stilt' && (b === 'water'))) return false;
      if (edgeRiver && across(x + w/2, y + d/2)) return false;      // (nothing of the town across its river: it stands on one bank)
      return true; };
    const across = (x, y) => { for (const rv of RIVERS) for (let i = 0; i + 1 < rv.pts.length; i++){ const [a, b] = rv.pts[i], [c, e] = rv.pts[i + 1], den = (x - cx)*(e - b) - (y - cy)*(c - a); if (!den) continue;
        const t = ((a - cx)*(e - b) - (b - cy)*(c - a))/den, u = ((a - cx)*(y - cy) - (b - cy)*(x - cx))/den; if (t > 0 && t < 1 && u >= 0 && u <= 1) return true; } return false; };
    /* each house its own (iq-m5-087, the realism audit: "identical houses; Highmoor reads as a village"): from a hash of
       its plot (so no town's layout moves) a roof weathered or bleached, walls a shade warmer or cooler, now and then a
       hipped roof or a lean-to, a stilt house's own height of stilts and a porch; the great cities' hearts a storey
       taller (REALM_SCALE.house.city), with their two rows of windows. kind: the window's lights at night (0 a home,
       1 an inn or tavern, 2 a great house or a temple) */
    const busy = MET && (pl.kind === 'capital' || pl.kind === 'port');
    const building = (x, y, w, d, hw, rh, st, v, wk = 0) => { if (pl.north && !st.stilts){ hw = Math.max(2, Math.round(hw*.55)); rh = Math.round(rh*1.45); st = Object.assign({}, st, {chimney: false}); }      /* (the north's own forms on the map, iq-m5-352: low longhouses under long roofs, a smoke hole for a chimney) */
      const q = k => hsh(Math.round(x*3), Math.round(y*3), k + pl.id.length*31), big = !st.stilts && busy && Math.hypot(x + w/2 - cx, y + d/2 - cy) < R*(pl.kind === 'capital' ? .62 : .5);
      const thatch = st.roof === 'straw', st2 = Object.assign({tone: Math.floor(q(1)*(thatch ? 5 : 3)), wt: q(2) < .45 ? 0 : 1 + Math.floor(q(3)*2), hip: w >= d && q(4) < (busy || st.stilts ? .35 : .16), lean: !st.stilts && w < 14 && q(5) < .2 ? 3 + Math.floor(q(6)*2) : 0}, st, st.stilts ? {stilts: 3 + Math.floor(q(7)*4), porch: q(8) < .5} : {});
      if (snowAt) st2.snow = snowAt(x + w/2, y + d/2);
      const s = A.house(w, d, big ? hw + HCITY : hw, rh, st2, v); foot.push([x, y, w, d]); add(x, y, s, x + w + y + d);
      const ix = IX(x, y), iy = IY(x, y); for (const [wx, wy] of s.win) out.windows.push([ix + wx - s.ax, iy + wy - s.ay, wk, q(9)]); if (s.smoke) out.smoke.push([ix + s.smoke[0] - s.ax, iy + s.smoke[1] - s.ay, pl.kind === 'mining' || pl.region === 'cinder' ? 1 : 0]); return s; };
    const rs = () => ({wall: style.wall, roof: style.roofs[Math.floor(r()*style.roofs.length)], timber: style.wall === 'timber' && r() < .6, chimney: r() < (pl.kind === 'mining' ? .8 : .4), snow, stilts: pl.kind === 'stilt' ? 4 : 0});
    // streets: out from the centre along every road that leaves the place, a ring in the larger places, a square in the middle
    const dirs = PSt.dirs, sw = PSt.sw, paveK = PSt.paveK;
    // out from the square along every road, the main street down to the river town's bridge, rings and spokes in the great places
    for (const st of PSt.streets){ const s = st.seg.slice(); streets.push(s); out.pave.push({k: paveK, seg: s, big: st.big}); }
    const sq = pl.kind === 'capital' ? 22 : pl.kind === 'village' ? 8 : 15; out.pave.push({k: pl.kind === 'stilt' ? 'boards' : pl.kind === 'village' ? 'green' : 'cobble', circ: [cx, cy, sq]}); foot.push([cx - sq, cy - sq, sq*2, sq*2]);
    if (pl.kind === 'stilt') out.pave.unshift({k: 'pool', circ: [cx + 6, cy + 6, R*.8]});
    // landmarks, turned about the centre until they stand clear of the river and of each other
    const dry = (x, y, w, d) => { for (let qx = x; qx <= x + w; qx += w/3) for (let qy = y; qy <= y + d; qy += d/3) if (biome(qx, qy) === 'water') return false;
      for (const f of foot) if (x < f[0] + f[2] && f[0] < x + w && y < f[1] + f[3] && f[1] < y + d) return false; return true; };
    const spot = (x, y, w, d) => { const ox = x + w/2 - cx, oy = y + d/2 - cy; for (let k = 0; k < 12; k++){ const a = k*Math.PI/6*(k % 2 ? 1 : -1)*Math.ceil(k/2)/k || 0, ca = Math.cos(a), sa = Math.sin(a), nx = cx + ox*ca - oy*sa - w/2, ny = cy + ox*sa + oy*ca - d/2; if (dry(nx, ny, w, d)) return [nx, ny]; } return [x, y]; };
    /* the bank the old town stands on: a great city with a river through it (src/world/towns.js river, riverSide) keeps its
       old town and market on the same bank on the map as in the city you walk into (oldTownAt, src/world/rules.js) */
    const oldC = MET && MET.river ? oldTownAt(cx, cy, R, pl.kind === 'capital' ? R*.34 + 4 : sq*1.1 + 2, sq*1.1, MET.riverSide,
      RIVERS.flatMap(rv => rv.pts.slice(0, -1).map((p, i) => [p[0], p[1], rv.pts[i + 1][0], rv.pts[i + 1][1], riverW(rv, i)])), (x, y) => { const b = biome(x, y); return b === 'water' || b === 'sea'; }) : null;      // the round market, and in Highmoor the ring of its wall about it
    out.oldTown = out.oldTown || {}; if (oldC) out.oldTown[pl.id] = oldC.slice();
    let made = 0;
    if (pl.kind === 'capital' && MET) capitalPlan();
    else if (pl.kind === 'capital'){
      if (has('castle') !== false){ const [kx, ky] = spot(cx - R*.42 - 10, cy - R*.42 - 10, 44, 44).map(v => v + 10), kp = A.keep(26, 40, 'stone', 3); foot.push([kx - 10, ky - 10, 44, 44]); add(kx, ky, kp, kx + ky + 52); }
      if (has('temple') !== false){ const ch = A.church(5, 'stone'), [chx, chy] = spot(cx + R*.2, cy - R*.45, 24, 14); foot.push([chx, chy, 24, 14]); add(chx, chy, ch, chx + chy + 30); }
      if (has('arena') !== false){ const ar = A.arena(30), [arx, ary] = spot(cx + R*.38, cy + R*.12, 60, 60); foot.push([arx, ary, 60, 60]); add(arx + 30, ary + 30, ar, arx + ary + 60); }
      for (let k = 0; k < (TS ? TS.manors + 1 : 4); k++){ const mx = cx - R*.62 + k*14, my = cy - R*.05 - k*8; if (free(mx, my, 16, 12, 3)){ building(mx, my, 16, 12, 10, 7, {wall: 'stone', roof: 'slate', chimney: true}, k + 40, 2); made++; } }
    }
    /* a great city's quarter at a map point (view/citymap.js METRO quarters), for its houses' look: the capital's
       merchants (east) tall under slate and tile, its poor quarter (south-west) low under straw; the port's merchants'
       hill (north-west) tall under slate; the mining town's miners' rows (north) low */
    function quarter(hx, hy){ if (!MET) return null; const a = Math.atan2(hy - cy, hx - cx), d = Math.hypot(hx - cx, hy - cy)/R;
      if (pl.kind === 'capital'){ if (Math.abs(a) < .7 && d > .38) return {hw: HW[1], st: {roof: r() < .5 ? 'slate' : 'red', timber: true}}; if (a > 1.7 && a < 2.9 && d > .38) return {hw: HW[0], st: {roof: 'straw', timber: false, chimney: false}}; }
      if (pl.kind === 'port' && a < -1.7 && a > -3) return {hw: HW[1], st: {roof: 'slate'}};
      if (pl.kind === 'mining' && a < -.6 && a > -2.5 && d > .3) return {hw: HW[0], st: {chimney: true}};
      return null; }
    /* Highmoor in little (view/citymap.js METRO): the old town's wall round the market with its gate towers, the palace
       in its walled bailey to the north with its square before the gate, the cathedral and its square to the west, the
       noble houses north-east, the arena and the park with its lake to the south */
    function capitalPlan(){
      // (the ring stands round the round market, which keeps to dry ground: found as the market finds it below)
      const pr = sq*1.1, dryC = (x, y) => { for (let k = 0; k <= 12; k++){ const a = k/12*Math.PI*2, rr = k === 12 ? 0 : pr + 2; const b = biome(x + Math.cos(a)*rr, y + Math.sin(a)*rr); if (b === 'water' || b === 'sea') return false; } return true; };
      let oc = oldC || [cx, cy]; if (!oldC) for (let k = 0; k < 64; k++){ const a = k*2.39996, rr = k ? 4 + Math.sqrt(k)*4.5 : 0, x = cx + Math.cos(a)*rr, y = cy + Math.sin(a)*rr; if (dryC(x, y)){ oc = [x, y]; break; } }
      const ir = R*.34, n = 10, vs = []; for (let i = 0; i < n; i++){ const a = (i + .5)/n*Math.PI*2; vs.push([oc[0] + Math.cos(a)*ir, oc[1] + Math.sin(a)*ir]); }
      for (let i = 0; i < n; i++){ const [x1, y1] = vs[i], [x2, y2] = vs[(i + 1) % n], gate = dirs.some(([dx, dy]) => { const c2 = cx + dx*R*1.1, d2 = cy + dy*R*1.1, den = (c2 - cx)*(y2 - y1) - (d2 - cy)*(x2 - x1); if (!den) return false;
          const t = ((x1 - cx)*(y2 - y1) - (y1 - cy)*(x2 - x1))/den, u = ((x1 - cx)*(d2 - cy) - (y1 - cy)*(c2 - cx))/den; return t >= 0 && t <= 1 && u >= -.05 && u <= 1.05; });      // a main street passes through it: its gate
        streets.push([x1, y1, x2, y2, 2.5]);
        if (!gate) add(x1, y1, A.wallRun(x2 - x1, y2 - y1, 8, 'stone'), Math.max(x1 + y1, x2 + y2) - 2);
        else { const f = .36, ax = x1 + (x2 - x1)*f, ay = y1 + (y2 - y1)*f, bx = x1 + (x2 - x1)*(1 - f), by = y1 + (y2 - y1)*(1 - f);
          add(x1, y1, A.wallRun(ax - x1, ay - y1, 8, 'stone'), Math.max(x1 + y1, ax + ay) - 2); add(bx, by, A.wallRun(x2 - bx, y2 - by, 8, 'stone'), Math.max(bx + by, x2 + y2) - 2);
          for (const [tx, ty] of [[ax, ay], [bx, by]]) add(tx - 3, ty - 3, A.tower(6, 16, 'stone', i), tx + ty + 6); }
        add(x1 - 3, y1 - 3, A.tower(6, 13, 'stone', i + 3), x1 + y1 + 6); }
      // the palace in its bailey
      if (has('castle') !== false){ const [px, py] = spot(cx - 16, cy - R*.72 - 11, 34, 24), pc = [px + 13, py + 8], rr = 27; foot.push([pc[0] - rr, pc[1] - rr, rr*2, rr*2]); out.pave.push({k: 'green', circ: [pc[0], pc[1], rr]});
        const L0 = Math.hypot(cx - pc[0], cy - pc[1]) || 1, gx = pc[0] + (cx - pc[0])/L0*rr, gy = pc[1] + (cy - pc[1])/L0*rr;
        for (let i = 0; i < 8; i++){ const a1 = i/8*Math.PI*2, a2 = (i + 1)/8*Math.PI*2, x1 = pc[0] + Math.cos(a1)*rr, y1 = pc[1] + Math.sin(a1)*rr, x2 = pc[0] + Math.cos(a2)*rr, y2 = pc[1] + Math.sin(a2)*rr;
          if (segDist(gx, gy, x1, y1, x2, y2) < 6){ for (const [tx, ty] of [[x1, y1], [x2, y2]]) add(tx - 3, ty - 3, A.tower(6, 18, 'stone', i + 9), tx + ty + 6); continue; }
          add(x1, y1, A.wallRun(x2 - x1, y2 - y1, 7, 'stone'), Math.max(x1 + y1, x2 + y2) - 2); }
        add(px, py, A.palace(3), px + py + 48); const sx2 = gx + (cx - pc[0])/L0*13, sy2 = gy + (cy - pc[1])/L0*13; out.pave.push({k: 'cobble', circ: [sx2, sy2, 12]}); foot.push([sx2 - 12, sy2 - 12, 24, 24]); }
      // the cathedral and its square
      if (has('temple') !== false){ const [chx, chy] = spot(cx - R*.56 - 14, cy - R*.2 - 8, 46, 24); foot.push([chx - 9, chy - 5, 46, 24]); add(chx, chy, A.cathedral(5), chx + chy + 50);
        out.pave.push({k: 'cobble', circ: [chx + 12, chy + 26, 11]}); foot.push([chx + 1, chy + 15, 22, 22]); }
      if (has('arena') !== false){ const ar = A.arena(30), [arx, ary] = spot(cx + R*.42, cy + R*.3, 60, 60); foot.push([arx, ary, 60, 60]); add(arx + 30, ary + 30, ar, arx + ary + 60); }
      // the park and its lake, trees round it
      if (MET.lake){ const [lx, ly] = spot(cx - 32 + R*.06, cy + R*.56 - 25, 64, 50), pc = [lx + 32, ly + 25]; foot.push([lx, ly, 64, 50]); out.pave.push({k: 'green', circ: [pc[0], pc[1], 27]}, {k: 'pool', circ: [pc[0], pc[1], 12]});
        for (let k = 0; k < 14; k++){ const a = (k + .3)/14*Math.PI*2, d = 18 + (k % 3)*3, tx = pc[0] + Math.cos(a)*d, ty = pc[1] + Math.sin(a)*d; add(tx, ty, k % 3 === 0 ? A.willow(1, k) : A.tree(k % 2, k % 4 === 1 ? 5 : 0, k + 40), tx + ty); } }
      for (let k = 0; k < (TS.manors || 0) + 1; k++){ const mx = cx + R*.32 + (k % 3)*20, my = cy - R*.62 + Math.floor(k/3)*18 + (k % 3)*4; if (free(mx, my, 16, 12, 3)){ building(mx, my, 16, 12, 10, 7, {wall: 'stone', roof: 'slate', chimney: true}, k + 40, 2); made++; } } }
    /* the north's places in their own forms (M6.7, iq-m5-352, the coordinator: "the places on the map in their own northern
       forms (longhouses, turf, palisades), not southern house clusters"): a palisade of stakes round the holds, the
       stockade and the boomtown, gaps where the ways go out; herders' tents round Hearthwain and the trappers' post; each
       place's mark by its square (whale jawbones, the star-stone, the steaming pools, a rune stone, glass ovens' smoke) */
    if (pl.north) northMarks();
    function northMarks(){ const ps = pl.style || '', v0 = pl.id.length*13;
      if (/^(stockade|whalebone|boom|trapper|stave|amber|fellstown)$/.test(ps) || pl.kind === 'hold' || pl.kind === 'port'){ const rr = R*1.02, n = Math.round(rr*2*Math.PI/4.2);
        for (let i = 0; i < n; i++){ const a = i/n*Math.PI*2, x = cx + Math.cos(a)*rr, y = cy + Math.sin(a)*rr*.92;
          if (streets.some(([x1, y1, x2, y2, sw]) => segDist(x, y, x1, y1, x2, y2) < sw + 3)) continue; add(x, y, NA.stake(i + v0, ps === 'boom'), x + y); } }
      if (pl.moving || ps === 'trapper'){ for (let k = 0; k < (pl.moving ? 9 : 4); k++){ const a = k*2.4 + .6, d = R*(.55 + (k % 3)*.16), x = cx + Math.cos(a)*d, y = cy + Math.sin(a)*d*.9; if (free(x - 3, y - 3, 6, 6, 1)){ foot.push([x - 3, y - 3, 6, 6]); add(x, y, NA.lavvu(k + v0), x + y); } } }
      const MARK = {whalesend: 'whalebones', frostwold: 'longfire', kettlewick: 'pools', starfall: 'starstone', steinholt: 'runestone', glassmere: 'glassoven', mattock: 'runestone', houndsgarth: 'sleds', ambermouth: 'logs', driftholm: 'logs', merefrost: 'icecarve'};
      const mk = MARK[pl.id]; if (mk){ const x = cx + sq*.2, y = cy - sq*.15; add(x, y, NA.placeMark(mk, v0), x + y + 2); } }
    if (pl.kind === 'hold' && has('castle') !== false){ const kp = A.keep(20, 32, 'stone', 7), [hx, hy] = spot(cx - R*.3 - 8, cy - R*.3 - 8, 36, 36); foot.push([hx, hy, 36, 36]); add(hx + 8, hy + 8, kp, hx + hy + 16 + 40); }
    if (pl.kind === 'mining'){ if (has('castle') !== false){ const kp = A.keep(16, 26, 'dark', 9), [mkx, mky] = spot(cx - R*.35 - 8, cy - R*.35 - 8, 30, 30); foot.push([mkx, mky, 30, 30]); add(mkx + 8, mky + 8, kp, mkx + mky + 16 + 32); }
      if (has('mine') !== false) for (let k = 0; k < (MET ? 5 : 4); k++){ const a = (MET ? -1.4 : -1.2) + k*.55, mx = cx + Math.cos(a)*R*1.15, my = cy + Math.sin(a)*R*1.15; add(mx, my, A.headframe(k)); out.zones.push({x: mx, y: my, r: 14}); add(mx + 16, my + 10, A.slag(k)); out.smoke.push([IX(mx + 16, my + 10), IY(mx + 16, my + 10) - 8, 1]); out.glows.push([IX(mx, my), IY(mx, my) - 2, 9, '255,150,70', 1]); } }
    if ((pl.kind === 'town' || pl.kind === 'stilt' || pl.kind === 'port') && has('temple') !== false){ const chx = cx + sq + 6, chy = cy - sq - 18; if (free(chx, chy, 20, 12, 2)){ foot.push([chx, chy, 20, 12]); add(chx, chy, A.church(pl.id.length, pl.kind === 'port' ? 'white' : 'stone'), chx + chy + 32); } }
    if (pl.kind === 'port' && has('docks') !== false){ // docks: piers out into the sea, ships alongside, a lighthouse on the point
      /* (iq-m5-067b) each pier starts on the beach as the map paints it (the coast's own ragged line, not its mean) and runs
         out into the sea on its posts; its ship lies alongside in deep enough water, clear of the beach and the houses */
      const shoreAt = y => { for (let x = coastAt(y) - 140; x < coastAt(y) + 140; x += 1) if (biome(x, y) === 'sea') return x; return coastAt(y); };
      const pier = (py, len, kind, v, ph) => { const sx = shoreAt(py) - 4; add(sx, py, A.jetty(len, 1, 0), sx + py + len); foot.push([sx - 2, py - 4, len + 2, 8]);
        if (kind){ const L2 = REALM_SCALE[kind].len/2, B2 = REALM_SCALE[kind].beam/2, x = Math.max(sx + 6 + L2, sx + len*.7); out.ships.push({x, y: py + 3 + B2 + 3, s: A.vessel(kind, v, 8), ph}); } };
      const shore = coastAt(cy) + 8; for (let k = 0; k < 4; k++) pier(cy - 40 + k*26, 40, k % 2 === 0 ? 'carrack' : 'cog', k, k*1.7);      // moored along the pier, at the realism engine's size
      if (MET && MET.lighthouse){ // a great port (METRO): its mole out to the lighthouse, more piers, the shipyard at the north end, a row of warehouses
        const ly = cy + 78, s0 = shoreAt(ly + 2) - 4, lx = s0 + 26, lh = A.lighthouse(), mole = A.span(30, 1, 0, 'causeway', 'stone', [4, 30], []);
        add(s0, ly + 2, mole, s0 + ly + 30); add(lx, ly, lh, lx + ly + 10); out.lights.push([IX(lx, ly) + lh.lamp[0], IY(lx, ly) + lh.lamp[1]]);
        for (let k = 0; k < 2; k++) pier(cy + 64 - k*130, 36, 'cog', k + 4, k*2.3);
        if (MET.shipyard){ const yx = coastAt(cy - 92) - 26, yy = cy - 96; add(yx, yy, A.shipyard(pl.id.length), yx + yy + 20); foot.push([yx, yy, 28, 10]); }
        for (let k = 0; k < 8; k++){ const wx0 = shore - 74 - (k % 2)*26, wy0 = cy - 70 + Math.floor(k/2)*28; if (free(wx0, wy0, 22, 10, 2)) building(wx0, wy0, 22, 10, 9, 6, {wall: 'wood', roof: 'slate'}, k + 70); } }
      else { const ly = cy + 70, lx = shoreAt(ly) - 6; add(lx, ly, A.tower(7, 34, 'white', 2), lx + ly + 10); out.lights.push([IX(lx, ly) + 3, IY(lx, ly) - 34]);      // (the light on the beach's very edge)
      for (let k = 0; k < 4; k++){ const wx0 = shore - 70, wy0 = cy - 50 + k*24; if (free(wx0, wy0, 22, 10, 2)) building(wx0, wy0, 22, 10, 9, 6, {wall: 'wood', roof: 'slate'}, k + 70); } } }
    // a great mining town (METRO): its foundries smoking under the mine heads, the mining guilds' hall, its terraces
    if (pl.kind === 'mining' && MET){
      /* (iq-m5-145) the foundries stand where the town has room for them: the three spots under the mine heads first, then
         round the town from the north (the craft and miners' side) out from its heart, so their stacks smoke over the
         town on the map as the proposal of iq-m5-085 had it (the first spots alone were never free: no smoke rose) */
      const fspots = []; for (let k = 0; k < 3; k++) fspots.push(spot(cx - 40 + k*30, cy - R*.55 + (k % 2)*12, 18, 12));
      for (const d of [.42, .58, .72, .3]) for (let k = 0; k < 16; k++){ const a = -Math.PI/2 + (k % 2 ? 1 : -1)*Math.ceil(k/2)*Math.PI/8; fspots.push([cx + Math.cos(a)*R*d - 9, cy + Math.sin(a)*R*d - 6]); }
      let nf = 0; for (const [fx, fy] of fspots){ if (nf >= 3) break; if (!free(fx, fy, 18, 12, 2) || !dry(fx, fy, 18, 12)) continue; const f = A.foundry(nf + pl.id.length); foot.push([fx, fy, 18, 12]); add(fx, fy, f, fx + fy + 28); nf++;
        for (const [sx2, sy2] of f.smokes) out.smoke.push([IX(fx, fy) + sx2, IY(fx, fy) + sy2, 2]); out.glows.push([IX(fx + 9, fy + 12), IY(fx + 9, fy + 12) - 3, 16, '255,110,40', 0]); }
      { const [gx, gy] = spot(cx + sq + 8, cy - 8, 18, 14); if (free(gx, gy, 18, 14, 2)){ foot.push([gx, gy, 18, 14]); add(gx, gy, A.guildhall(pl.id.length), gx + gy + 26); } }
      for (const t of [-.36, -.06]){ const ty = cy + R*t; for (let x = cx - R*.82, k = 0; x < cx + R*.82; x += 18, k++){ if (k % 3 === 2 || Math.abs(x + 9 - cx) < 8) continue; streets.push([x, ty, x + 16, ty, 2.5]); add(x, ty, A.wallRun(16, 0, 5, 'dark'), x + ty + 14); } } }
    if (pl.kind === 'village' || pl.kind === 'town' || has('windmill')){ // a mill on the edge (where the town has one), and an inn by the green
      const near = RIVERS.some(rv => rv.pts.some(([x, y]) => Math.hypot(x - cx, y - cy) < R*1.3)), wantMill = TS ? TS.windmill : !near;
      for (let t = 0; t < 8 && wantMill; t++){ const a = r()*Math.PI*2, mx = cx + Math.cos(a)*R*.9, my = cy + Math.sin(a)*R*.9;
        if (free(mx, my, 6, 6, 3)){ foot.push([mx, my, 6, 6]); const m = A.windmill(pl.id.length); add(mx, my, m, mx + my + 12); out.mills.push({x: IX(mx, my) + 3, y: IY(mx, my) - 16 - 3, ph: r()*6}); break; } }
      const ix0 = cx - sq - 18, iy0 = cy + 2; if ((pl.kind === 'village' || pl.kind === 'town') && has('inn') !== false && free(ix0, iy0, 15, 10, 2)){ building(ix0, iy0, 15, 10, 9, 6, {wall: style.wall, roof: 'brown', chimney: true, timber: true, snow}, 99, 1); made++; } }
    // a round market (view/citymap.js ROUND, src/world/towns.js round): the plaza in little near the town's heart, on dry
    // ground (clear of the river through Highmoor): flags in rings with its kerb, the fountain in the middle, the stalls
    // in a ring round it, each turned in
    if (TS && TS.round){ const pr = sq*1.1, dryC = (x, y) => { for (let k = 0; k <= 12; k++){ const a = k/12*Math.PI*2, rr = k === 12 ? 0 : pr + 2; const b = biome(x + Math.cos(a)*rr, y + Math.sin(a)*rr); if (b === 'water' || b === 'sea') return false; } return true; };
      let at = oldC; for (let k = 0; k < 64 && !at; k++){ const a = k*2.39996, rr = k ? 4 + Math.sqrt(k)*4.5 : 0, x = cx + Math.cos(a)*rr, y = cy + Math.sin(a)*rr; if (dryC(x, y)) at = [x, y]; }
      if (at){ const [px, py] = at; out.pave.push({k: 'plaza', circ: [px, py, pr]}); foot.push([px - pr, py - pr, pr*2, pr*2]);
        const ce = TS.centre || 'fountain'; out.structs.push({x: px + 2, y: py + 2, s: /fountain/.test(ce) ? A.fountain(ce === 'fountain_grand') : A.marketCross(), d: px + py + 4});
        const n = Math.max(4, Math.round(pr/4)); for (let k = 0; k < n; k++){ const a = (k + .5)/n*Math.PI*2, sx = px + Math.cos(a)*pr*.7, sy = py + Math.sin(a)*pr*.7; out.structs.push({x: sx, y: sy, s: A.stall(k), d: sx + sy}); }
        for (let k = 0; k < n; k++){ const a = k/n*Math.PI*2, lx = px + Math.cos(a)*pr*.94, ly = py + Math.sin(a)*pr*.94; out.windows.push([IX(lx, ly), IY(lx, ly) - 4, 3, .5]); } } }      // its lamps round the rim, lit at night like the windows
    // the square's centrepiece, as the town has it: a well, a fountain, a market cross
    else { const ce = TS ? TS.centre : pl.kind === 'village' || pl.kind === 'town' ? 'well' : null; if (ce && biome(cx + 2, cy + 2) !== 'water') out.structs.push({x: cx + 2, y: cy + 2, s: ce === 'well' ? A.well() : /fountain/.test(ce) ? A.fountain(ce === 'fountain_grand') : A.marketCross(), d: cx + cy + 4}); }
    // stalls in the square of the bigger places
    const nSt = TS && TS.round ? 0 : TS ? Math.min(8, Math.round(TS.stalls/3)) : R >= 58 ? (pl.kind === 'capital' ? 8 : 4) : 0;
    for (let k = 0; k < nSt; k++){ const a = k/nSt*Math.PI*2 + .3, sx = cx + Math.cos(a)*sq*.6, sy = cy + Math.sin(a)*sq*.6; if (biome(sx, sy) !== 'water' && biome(sx + 6, sy + 4) !== 'water') out.structs.push({x: sx, y: sy, s: A.stall(k), d: sx + sy}); }
    // houses: frontage along every street, then infill; bigger places are denser
    const want = TS ? TS.buildings : {capital: 230, port: 150, mining: 120, hold: 60, stilt: 60, town: 60, village: 14}[pl.kind] || 10;      // as many buildings as the town has
    for (const [x1, y1, x2, y2] of streets){ const L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1)/L, ny = (x2 - x1)/L;
      for (let t = sq + 4; t < L - 4 && made < want; t += 11 + r()*4) for (const side of [-1, 1]){ const w = 8 + Math.floor(r()*6), d = 7 + Math.floor(r()*5), off = sw + 2 + Math.max(w, d)*.55;
        const hx = x1 + (x2 - x1)*t/L + nx*side*off - w/2, hy = y1 + (y2 - y1)*t/L + ny*side*off - d/2; if (Math.hypot(hx - cx, hy - cy) > R) continue;
        if (free(hx, hy, w, d, 1.5)){ const q = quarter(hx, hy); building(hx, hy, w, d, q ? q.hw : HW[0] + Math.floor(r()*3), HR[0] + Math.floor(r()*3), q ? Object.assign(rs(), q.st) : rs(), made++); } } }
    for (let k = 0; k < want*6 && made < want; k++){ const a = r()*Math.PI*2, d0 = R*Math.sqrt(r())*.92, w = 8 + Math.floor(r()*7), d = 7 + Math.floor(r()*6), hx = cx + Math.cos(a)*d0 - w/2, hy = cy + Math.sin(a)*d0 - d/2;
      if (free(hx, hy, w, d, pl.kind === 'village' ? 4 : 1.5)){ const q = quarter(hx, hy); building(hx, hy, w, d, q ? q.hw : HW[0] + Math.floor(r()*3), HR[0] + Math.floor(r()*3), q ? Object.assign(rs(), q.st) : rs(), made++); } }
    // walls with towers round the capital and the hold; the mining town walls only its uphill side
    const wallR = has('walls') === false || pl.north ? 0 :      /* (a northern place has its palisade instead, northMarks, iq-m5-352) */ pl.kind === 'capital' ? R*1.0 : pl.kind === 'hold' ? R*.95 : pl.kind === 'mining' ? R*.98 : pl.kind === 'port' && has('walls') ? R*.98 : 0;
    /* a stretch of the town wall on dry ground only (iq-m5-067b: Saltmere's ring ran out across the harbour): split where
       it meets the sea or a river, a tower where each dry piece ends at the water */
    const wetPt = (x, y) => { const b = biome(x, y); return b === 'sea' || b === 'water'; };
    function wallDry(x1, y1, x2, y2, st, v){ const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.ceil(L)); let s0 = null;
      const piece = (a, b) => { if (b - a < 3) return; const ax = x1 + (x2 - x1)*a/L, ay = y1 + (y2 - y1)*a/L, bx = x1 + (x2 - x1)*b/L, by = y1 + (y2 - y1)*b/L; add(ax, ay, A.wallRun(bx - ax, by - ay, 9, st), Math.max(ax + ay, bx + by) - 2);
        for (const [e, tx, ty] of [[a, ax, ay], [b, bx, by]]) if (e > .5 && e < L - .5) add(tx - 3, ty - 3, A.tower(6, 14, st, v + 7), tx + ty + 6); };      // (a tower where the wall stops at the water)
      for (let k = 0; k <= n; k++){ const d = L*k/n, wet = wetPt(x1 + (x2 - x1)*k/n, y1 + (y2 - y1)*k/n); if (!wet && s0 == null) s0 = d; if ((wet || k === n) && s0 != null){ piece(s0, wet ? Math.max(s0, d - 2) : d); s0 = null; } } }
    if (wallR){ const n = pl.kind === 'capital' ? 14 : 9, vs = []; for (let i = 0; i < n; i++){ const a = i/n*Math.PI*2; vs.push([cx + Math.cos(a)*wallR, cy + Math.sin(a)*wallR*.95]); }
      for (let i = 0; i < n; i++){ const [x1, y1] = vs[i], [x2, y2] = vs[(i + 1) % n]; if (pl.kind === 'mining' && (y1 > cy + 10 || y2 > cy + 10)) continue;
        const L = Math.hypot(x2 - x1, y2 - y1), mid = [(x1 + x2)/2, (y1 + y2)/2], gate = dirs.some(([dx, dy]) => segDist(cx + dx*wallR, cy + dy*wallR*.95, x1, y1, x2, y2) < 6);
        const ws = pl.kind === 'mining' ? 'dark' : 'stone';
        if (!gate){ wallDry(x1, y1, x2, y2, ws, i); }
        else { // a gap for the road, flanked by gate towers
          const f = .42, ax = x1 + (x2 - x1)*f, ay = y1 + (y2 - y1)*f, bx = x1 + (x2 - x1)*(1 - f), by = y1 + (y2 - y1)*(1 - f);
          wallDry(x1, y1, ax, ay, 'stone', i); wallDry(bx, by, x2, y2, 'stone', i);
          for (const [tx, ty] of [[ax, ay], [bx, by]]) if (!wetPt(tx, ty)){ const big = MET && pl.kind === 'capital', s0 = big ? 10 : 8, h0 = big ? 26 : 20; add(tx - s0/2, ty - s0/2, A.tower(s0, h0, 'stone', 4), tx + ty + s0);
            out.watch.push([IX(tx, ty), IY(tx, ty) - h0 - 3]); } }      // the watch's fire on the gate towers' tops at night (iq-m5-087)
        if (!wetPt(x1, y1)) add(x1 - 4, y1 - 4, A.tower(8, 16, ws, i), x1 + y1 + 8); } }
    // a great city's suburbs out along its roads beyond the gates, and the capital's barbicans before its gatehouses
    if (MET && MET.suburbs) for (const [dx, dy] of dirs){ const nx = -dy, ny = dx;
      if (MET.gatehouses) for (const sd of [-1, 1]){ const tx = cx + dx*R*1.08 + nx*sd*9, ty = cy + dy*R*1.08*.95 + ny*sd*9; add(tx - 4, ty - 4, A.tower(8, 18, 'stone', 6), tx + ty + 8); out.watch.push([IX(tx, ty), IY(tx, ty) - 21]); }
      for (let t = R*1.12; t < R*1.2; t += 13) for (const sd of [-1, 1]){ const w = 8 + Math.floor(r()*3), d = 7 + Math.floor(r()*2), hx = cx + dx*t + nx*sd*(sw + 6) - w/2, hy = cy + dy*t + ny*sd*(sw + 6) - d/2;
        if (free(hx, hy, w, d, 2)) building(hx, hy, w, d, HW[0], HR[0] + Math.floor(r()*2), {wall: style.wall, roof: r() < .5 ? 'straw' : 'red', timber: true, chimney: r() < .4, snow}, made++); } }
    out.hits.push({id: pl.id, x: cx, y: cy, R, name: pl.name, kind: pl.kind}); out.made = out.made || {}; out.made[pl.id] = made;
  }
  // the guild's seat: kept live (it grows with the guild, iq-m5-036); keep the scenery off its grounds, which sit a little
  // west of the hall's map point (A.SEAT_SHIFT on screen is map (-6, 4))
  out.zones.push({x: HALL.x - 6, y: HALL.y + 4, r: 36});
  // nothing of a town stands on a bridge's deck or its abutments (iq-m5-067b: a stall stood on Cinderhold's bridge)
  { const X = mapCrossings(); out.structs = out.structs.filter(q => !X.some(c => { const d = segDist(q.x, q.y, c.a[0], c.a[1], c.b[0], c.b[1]); return d < 6 || (d < 12 && q.s && q.s.c && q.s.c.height > 14 && q.x + q.y > Math.min(c.a[0] + c.a[1], c.b[0] + c.b[1])); })); }      // (nor anything tall just in front of it)
  out.structs.sort((a, b) => a.d - b.d);
  return out;
}

/* ---------------------------------------------------------------- the world, built once per seed */
const CH = 192, PADX = 56, PADT = 104, PADB = 14;
const CHUNK_KEEP = 60, CHUNK_SPARE = 12;
/* the chunks painted ahead of a pan: only within ring screen pixels of the view (iq-m5-340) */
export const PREFETCH = {ring: 160};
/* the chunks in view laid once into two layers (RealmMap.chunkLayer, iq-m5-340): on, and the margin each way in screen pixels */
export const CHUNK_LAYER = {on: true, margin: 128};
/* (412, the user 19 Dec: the map and the hall "draw quite slow but once loaded it's smooth", and the game "occasionally crashes
   and reloads"): on: with GPU drawing each chunk, once painted, is copied to the graphics chip as two layers and its two
   canvases let go, so a chunk is held once (about 0.9 MB) and not twice; the two layers of the view (chunkLayer) kept on the
   chip too. Classic keeps its canvases as before. soft: while a chunk in view is still to paint, a soft wash of its own ground
   under it (its kinds sampled on a grid of nine, each a soft round blot) in place of the map's flat green with the painted
   chunks' stepped edges against it (the user's rule: no straight-cut edges in the country) */
export const CHUNK_GPU = {on: true, soft: true, lean: 8000, move: 48};      // (lean: after the chip's ceiling let chunks go, this many ms with none baked ahead of a pan, 412; move: and none, while the map is looked at, until it has been moved this far)
/* the ms a frame bakes chunks in view (RealmMap.draw): warm, all in view painted (a chunk ahead of a pan); first, a few in view
   still to paint; cold, more than many still to paint (a view opened cold or zoomed right out: the map is the wash then) */
export const CHUNK_BUDGET = {warm: 10, first: 16, cold: 24, many: 8};
/* a chunk's two canvases copied to the chip as layers and let go (CHUNK_GPU; out: the GPU context drawn on) */
function toChip(c, out){ if (!c || c.chip === out.chip) return c; for (const k of ['g', 's']){ const C = c[k]; if (!C || C.__glLayer) continue; c[k] = out.keepOnChip(C); C.width = 0; C.height = 0; } c.chip = out.chip; return c; }
/* the soft wash under a chunk still to paint (CHUNK_GPU.soft): a blot of each ground's colour, made once a colour and kept */
const BLOT = new Map(), BLOT_W = 112, BLOT_H = 56;
function blotOf(rgb){ const k = rgb.join(','); let b = BLOT.get(k); if (b) return b;
  b = document.createElement('canvas'); b.width = BLOT_W*2; b.height = BLOT_H*2; const q = b.getContext('2d');      /* (drawlint: kept, one a colour, BLOT) */
  q.setTransform(1, 0, 0, .5, 0, 0); const G = q.createRadialGradient(BLOT_W, BLOT_H*2, 0, BLOT_W, BLOT_H*2, BLOT_W), c = `${rgb[0]},${rgb[1]},${rgb[2]}`;
  G.addColorStop(0, `rgba(${c},1)`); G.addColorStop(.5, `rgba(${c},.95)`); G.addColorStop(.8, `rgba(${c},.45)`); G.addColorStop(1, `rgba(${c},0)`); q.fillStyle = G; q.fillRect(0, 0, BLOT_W*2, BLOT_H*4);
  if (BLOT.size > 48) BLOT.delete(BLOT.keys().next().value); BLOT.set(k, b); return b; }
/* a ground kind's middle tone for the wash (the season's grass for farmland; snow where the month's snow lies) */
const WASH = {sea: 'sea', sand: 'sand', wood: 'wood', hills: 'hills', marsh: 'marsh', ash: 'cinder', peaks: 'rock', pines: 'wood', rime: 'snow', glass: 'glass', tundra: 'tundra'}, WASH2 = {chalk: [150, 172, 96], red: [186, 104, 66], steps: [150, 146, 112], jungle: [52, 104, 56], cloud: [222, 227, 236]};
function washOf(Wd, x, y){ const k = Wd.kindAt(x, y); if (k !== 'sea' && k !== 'cloud' && Wd.snowCover && Wd.snowCover(x, y)) return RGB.snow[1];
  if (WASH2[k]) return WASH2[k]; const pal = k === 'farm' ? RGB['g_' + ((Wd.SN && Wd.SN.grass) || 'summer')] || RGB.grass : RGB[WASH[k]] || RGB.grass; return pal[Math.min(pal.length - 1, 1)]; }
/* the wash under each chunk in view still to paint: nine blots on a grid over its square, overlapping its neighbours (which are
   laid over it once painted), so the land shows its own colours with soft edges while it fills in */
function softWash(c, Wd, vis, got, ox, oy){ const M = Wd.wash || (Wd.wash = new Map());      /* (each chunk's nine blots worked out once a month, kept) */
  for (let n = 0; n < vis.length; n++){ if (got[n]) continue; const [i, j] = vis[n], k = i + ',' + j + '@' + Wd.month; let L = M.get(k);
    if (!L){ L = []; for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++){ const x = (i + (a + .5)/3)*CH, y = (j + (b + .5)/3)*CH; L.push([Math.round(IX(x, y) - BLOT_W), Math.round(IY(x, y) - BLOT_H), blotOf(washOf(Wd, x, y))]); }
      if (M.size > 400) M.delete(M.keys().next().value); M.set(k, L); }
    for (const [x, y, B] of L) c.drawImage(B, x - ox, y - oy); } }
const freeChunk = c => { if (c && c.chip) for (const k of ['g', 's']){ const L = c[k]; if (L && L.__glLayer){ L.width = 0; L.height = 0; } } };
/* the road ahead's dots (iq-m5-293): the Company's in its gold, a followed squad's in pale blue; a resting Company's next
   stop worked out again every this many clock seconds */
const ROUTE = {co: 'rgba(242,197,94,.95)', sq: 'rgba(150,200,255,.95)', every: 300};
/* the rest of a path from the share f of its length: where on it now, then every point after */
function wayAhead(p, f){ if (!p || p.length < 2) return null; const here = along(p, f), L = pathLenOf(p)*Math.max(0, Math.min(1, f)); let acc = 0, i = 1;
  for (; i < p.length; i++){ const sg = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + sg >= L) break; acc += sg; }
  return [[here[0], here[1]], ...p.slice(i)]; }
/* where a cart, a boat or a ship is on its way: sim/realm.js along to the last figure, the way's lengths added up once (28 Dec:
   every cart's whole road was measured twice over, twice a frame, a fourteenth of a dragged map's work; and every
   party's, once for each who walks in it). A way changed is a new list everywhere, never the old one rewritten */
const WAYS = new WeakMap();
export function onWay(p, f){ let A = WAYS.get(p); if (!A || A.length !== p.length){ A = new Float64Array(p.length); for (let i = 1; i < p.length; i++) A[i] = A[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); WAYS.set(p, A); }
  const n = p.length - 1, L = A[n]*Math.max(0, Math.min(1, f)); let a = 1, b = n; while (a < b){ const m = (a + b) >> 1; if (A[m] >= L) b = m; else a = m + 1; }
  if (n < 1 || A[a] < L) return [p[n][0], p[n][1], 0, 0]; const u = p[a - 1], v = p[a], s = Math.hypot(v[0] - u[0], v[1] - u[1]), k = s ? (L - A[a - 1])/s : 0; return [u[0] + (v[0] - u[0])*k, u[1] + (v[1] - u[1])*k, v[0] - u[0], v[1] - u[1]]; }
const pathLenOf = p => { let a = 0; for (let i = 1; i < p.length; i++) a += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return a; };      /* chunks kept painted: at least this many, and never fewer than those in view and a margin */
/* the lushness pass's odds (iq-m5-195): a windmill in a chunk, a ruin in a 96-pixel cell, an upland block walled, a
   field bound's gateway, a gap in a run, a farm's well, a herd or a hare or a heron in a 48-pixel cell; on: false leaves
   the open country as it was before (for before and after shots and timings) */
/* the fields' plan bent off the ruled grid (World.fieldWarp): a broad swing of a in map pixels over s1, a smaller one of b
   over s2 */
export const FIELD_WARP = {on: true, a: 22, s1: 170, b: 7, s2: 52};
/* (place7) the rise's eight looks round, and how much further than its own room standing stones keep from a road, a trail or a place */
const RISE_DIRS = Array.from({length: 8}, (_, a) => [Math.cos(a*Math.PI/4)*24, Math.sin(a*Math.PI/4)*24]), RING_OFF = 8;
export const LUSH_TUNE = {on: true, mill: .3, ruin: .22, upland: .5, gate: .65, gap: .07, well: .6, game: .14};
export class World {
  constructor(seed, month){
    this.seed = seed; this.n = valueNoise(seed); this.n2 = valueNoise(seed + 77); const n = this.n, n2 = this.n2, NL = this.NL = newShape(n), base = makeBiome(n, NL);
    const lakeAt = (x, y) => { for (const [lx, ly, rx, ry, mere] of LAKES){ if (Math.abs(x - lx) > rx*1.25 || Math.abs(y - ly) > ry*1.25) continue; const e = Math.hypot((x - lx)/rx, (y - ly)/ry)/(mere ? mereRim(x - lx, y - ly) : 1) + (mere ? (n2(x/16, y/16, 2) - .5)*.1 + (n2(x/6, y/6, 2) - .5)*.05 : (n2(x/9, y/9, 2) - .5)*.35); if (e < 1) return e; } return 9; };
    this.lakeAt = lakeAt;
    // the ground kind, cached on a 4-pixel grid over the whole map as it is asked for (a chunk asks for its own cells)
    this.bcache = new Map();
    const KINDS = ['sea', 'sand', 'farm', 'wood', 'hills', 'marsh', 'ash', 'peaks', 'pines', 'rime', 'glass', 'tundra', ...NEW_KINDS], KI = Object.fromEntries(KINDS.map((k, i) => [k, i]));
    this.KINDS = KINDS;
    this.biome = (x, y) => base(x, y);
    // the region a point belongs to, reckoned as makeBiome does (for the scenery: which trees grow where)
    this.regionAt = (x, y) => { if (NL.past(x, y) > 0 && NL.kind(x, y)) return NL.region(x, y); const [bx, by, loose] = NL.warp(x, y), lx = bx - VX, ly = by - VY, edge = (n(x/50 + 4, y/50, 2) - .5)*(60 + 170*loose); if (lx > -20 + edge && lx < 660 + edge && ly > -40 + edge && ly < 1140) return 'vellmarch';
      let best = 'heartland', bs = -9; for (const [id, R] of regionsAt(bx, by)){ const s = 1 - Math.hypot(bx - R.at[0], by - R.at[1])/(R.reach*1.25) + (n(x/240 + id.length, y/240, 3) - .5)*.5; if (s > bs){ bs = s; best = id; } } return best === 'vellmarch' ? 'heartland' : best; };
    this.northElev = (x, y) => northElev(n, x, y);
    // sites keep their own ground round them, so a marsh crypt sits in a fen and a peak gate in the mountains
    const T2B = {farm: 'farm', wood: 'wood', marsh: 'marsh', hills: 'hills', ash: 'ash', peaks: 'peaks'};
    const DRY = {vellmarch: 'farm', heartland: 'farm', gloamfen: 'farm', cinder: 'ash', frostspine: 'hills', fells: 'hills', rimefields: 'rime', deepweald: 'wood', shatter: 'glass', hoarfast: 'tundra', skerry: 'hills', downs: 'farm', sound: 'farm', meres: 'wood'};
    /* (the art pass of 11 Dec: the site's own ground was a hard disc 46 across, a snow disc lying on ash): it now reaches out
       an uneven way, 30 to 56, feathered over its last eight by a fine noise so it frays into the country round it, and never
       lies on the north's own grounds (ash, rime, the glass, the tundra), which no fen or farm could hold */
    const SITE_R = {r: 46, wob: .32, fray: 8};
    this.siteGround = (x, y) => { for (const s of this.nearSites || SITES){ if (s.gone) continue; const dx = x - s.x, dy = y - s.y, d2 = dx*dx + dy*dy; if (d2 > 3136) continue;
        const e = SITE_R.r*(1 + (n2(x/23 + s.x*.01, y/23, 3) - .5)*2*SITE_R.wob), d = Math.sqrt(d2); if (d > e) continue;
        if (d > e - SITE_R.fray && n(x/3.1, y/3.1, 2) < (d - e + SITE_R.fray)/SITE_R.fray) continue; return T2B[s.terrain]; }
      for (const p of PLACES) if (p.dyn && Number.isFinite(p.x) && (x - p.x)**2 + (y - p.y)**2 < 1600) return DRY[p.region] || 'farm';      // camps, fairs and new villages stand on dry ground
      return null; };
    const NORTHG = new Set(['ash', 'rime', 'glass', 'tundra']);
    this.kindAt = (x, y) => { const sg = this.siteGround(x, y); if (sg){ const b = base(x, y); if (b !== 'sea' && (!NORTHG.has(b) || sg === b)) return sg; } if (NL.cover(x, y) > COVER.solid) return 'cloud'; return base(x, y); };      /* (cloud over a country not open yet) */
    // segments to measure against: roads, rivers, and the places' streets and squares
    this.roads = roadSegs().map(q => q.slice());      // each road along its own line over the land (sim/roadline.js, iq-m5-067)
    // the trails (iq-m5-187): footpaths along the roads' own kind of line, drawn thinner; Karrowdeep's two gates
    this.trails = []; for (const T of TRAILS) for (let i = 0; i + 1 < T.ways.length; i++){ const p = roadLine(T.ways[i], T.ways[i + 1]); for (let j = 0; j + 1 < p.length; j++) this.trails.push(Object.assign([p[j][0], p[j][1], p[j + 1][0], p[j + 1][1]], T.sled ? {sled: 1} : {})); }
    /* the ice road over the sound (M6.7, iq-m5-352): its line marked by spruce poles over the ice, drawn in winter */
    this.iceRoads = []; for (const I of ICE_ROADS) for (let i = 0; i + 1 < I.ways.length; i++){ const a = WORLD_NODES[I.ways[i]], b = WORLD_NODES[I.ways[i + 1]]; if (a && b) this.iceRoads.push([a[0], a[1], b[0], b[1]]); }
    this.gates = [KARROW.west, KARROW.east];
    this.rivers = []; for (const rv of RIVERS) for (let i = 0; i + 1 < rv.pts.length; i++){ const [x1, y1] = rv.pts[i], [x2, y2] = rv.pts[i + 1]; this.rivers.push([x1, y1, x2, y2, riverW(rv, i)]); }
    for (const rv of RIVERS){ let [x, y] = rv.pts[rv.pts.length - 1]; if (y < MAP_H - 4) continue; const w = riverW(rv, rv.pts.length - 1);      /* (a river that leaves the map at its foot runs on past it, 447) */
      for (let k = 1; k <= 60; k++){ const X = x + 8 + Math.sin(k*.42)*9, Y = y + 14; if (base(X, Y) === 'sea') break; this.rivers.push([x, y, X, Y, w]); x = X; y = Y; } }
    this.landRivers = landRivers(n, (x, y) => base(x, y) === 'sea'); this.rivers.push(...this.landRivers);
    /* the river's pieces by 64-pixel cell (the course bends, so it is drawn with many short pieces: a point tries only those
       near it) */
    const RB = 64, rbk = new Map(); for (const q of this.rivers){ const pad = q[4] + 40, i0 = Math.floor((Math.min(q[0], q[2]) - pad)/RB), i1 = Math.floor((Math.max(q[0], q[2]) + pad)/RB), j0 = Math.floor((Math.min(q[1], q[3]) - pad)/RB), j1 = Math.floor((Math.max(q[1], q[3]) + pad)/RB);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const k = (j + 64)*4096 + i + 64; let L = rbk.get(k); if (!L) rbk.set(k, L = []); L.push(q); } }
    const NO_SEGS = [], riversNear = (x, y) => rbk.get((Math.floor(y/RB) + 64)*4096 + Math.floor(x/RB) + 64) || NO_SEGS;
    const onRiver = (x, y, m) => { if (m > 36) return this.rivers.some(([x1, y1, x2, y2, w]) => segDist(x, y, x1, y1, x2, y2) < w + m); for (const [x1, y1, x2, y2, w] of riversNear(x, y)){ if (x < Math.min(x1, x2) - w - m || x > Math.max(x1, x2) + w + m || y < Math.min(y1, y2) - w - m || y > Math.max(y1, y2) + w + m) continue; if (segDist(x, y, x1, y1, x2, y2) < w + m) return true; } return false; };
    this.onRiver = onRiver;
    this.crossings = mapCrossings();      // (src/world/crossings.js: laid before the landings, which keep clear of the bridges)
    // the landings and the riverboats' runs (src/world/crossings.js mapLandings): a jetty run square out from the bank
    // nearest each landing waypoint, clear of the bridges; the boats ply between them along the river's own line
    { const LD = mapLandings(); this.landings = LD.landings; this.boatPaths = LD.boatPaths; }
    const keep = this.landings.map(L => [L.x + L.ux*L.len/2, L.y + L.uy*L.len/2, L.len/2 + 5]);
    /* the places' roofs take the month's snow (iq-m5-145): laid out with the month the map opens in, and again when a new
       month changes where snow lies on them (setSeason); the layout itself never moves */
    this.month = month == null ? -1 : month; this.SN = REALM_SEASON[this.month < 0 ? 0 : this.month];
    this.placeBiome = (x, y) => lakeAt(x, y) < 1 || onRiver(x, y, 3) ? 'water' : base(x, y); this.placeKeep = keep;
    this.places = layoutPlaces(seed, this.placeBiome, keep, (x, y) => this.roofSnow(x, y)); this.placesSnow = this.snowKey();
    // where roads and streets cross water (src/world/crossings.js, iq-m5-067b): bridges bank to bank along the road's own
    // way, causeways over a lake's shallows, and out on the broad lower water a ferry between two slipways
    this.bridges = this.crossings.filter(q => q.k !== 'ferry'); this.ferries = this.crossings.filter(q => q.k === 'ferry');
    for (const fe of this.ferries) fe.ph = fe.ph != null ? fe.ph : (fe.x*7 + fe.y) % 6;
    this.roads0 = this.roads; this.crossings0 = this.crossings; this.bridges0 = this.bridges;
    // the hedged fields of the farmland
    this.FS = 40; this.fwn = valueNoise(seed + 313);
    this.chunks = new Map(); this.order = []; this.vents = []; this.ventSeen = new Set(); this.seasonPainted = this.month;
    this.tex = new Float32Array(64*64); const tn = valueNoise(seed + 5); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) this.tex[y*64 + x] = tn(x/6, y/6, 2)*.7 + tn(x/16, y/16, 2)*.3;
  }
  /* the new lands open now (Dec 2026, sim/newlands.js): the cloud lifts, and their roads, with a bridge wherever one meets a
     river, are drawn with the rest; true when anything changed */
  openLands(ids){ if (!this.NL.setOpen(ids)) return false; const ways = [], seen = new Set();
    for (const [w, L] of LAND_ROADS) if (L.every(id => ids.includes(id))) for (let i = 0; i + 1 < w.length; i++){ const k = w[i] + '|' + w[i + 1]; if (!seen.has(k)){ seen.add(k); ways.push([k, roadLine(w[i], w[i + 1])]); } }
    this.roads = this.roads0.concat(ways.flatMap(([, p]) => p.slice(0, -1).map((q, j) => [q[0], q[1], p[j + 1][0], p[j + 1][1]])));
    const B = landBridges(ways, this.landRivers); this.crossings = this.crossings0.concat(B); this.bridges = this.bridges0.concat(B); this.letGoAll(); return true; }
  /* how much of the white figure over Dewpond is clean (0 to 6, sim/downsigs.js): the ground painted again when more of it is */
  setScour(n){ if ((this.scour | 0) === n) return; this.scour = n; if (this.NL.open && this.NL.open.has('downs')) this.letGoAll(); }
  /* the fog's lie at a map point (iq-m5-087): ch 0 a foggy day's banks, 1 a still morning's mist along the water; a
     density from 0 to 1 on a grid of 8 map pixels (bilinear between), its tiles of 8 by 8 cells worked out as they are
     first asked for; -1 when its tile is not ready and may not be made now */
  fogAt(x, y, ch, may, now){ const gx = x/8, gy = y/8, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, a = this.fogCell(ix, iy, ch, may, now); if (a < 0) return -1;
    const b = this.fogCell(ix + 1, iy, ch, may, now), c = this.fogCell(ix, iy + 1, ch, may, now), d = this.fogCell(ix + 1, iy + 1, ch, may, now); if (b < 0 || c < 0 || d < 0) return a;
    return (a*(1 - fx) + b*fx)*(1 - fy) + (c*(1 - fx) + d*fx)*fy; }
  fogCell(i, j, ch, may, now){ const T = 8, ti = Math.floor(i/T), tj = Math.floor(j/T), key = (ti + 256)*4096 + tj + 256; let tile = this.fogLast && this.fogLast.key === key ? this.fogLast.tile : null;
    if (!tile){ const M = this.fogT || (this.fogT = new Map()); tile = M.get(key); if (!tile){ if (!may) return -1; tile = this.fogTile(ti, tj); tile.born = now == null ? -1e9 : now; M.set(key, tile); if (M.size > 1200) M.delete(M.keys().next().value); } this.fogLast = {key, tile}; }
    const v = tile[ch][(j - tj*T)*T + (i - ti*T)]/255, age = now == null ? 1e9 : now - tile.born; if (age < 600){ this.fogFading = true; return v*Math.max(0, age)/600; } return v; }      // (a tile just worked out fades in over 0.6 s, iq-m5-094)
  fogTile(ti, tj){ const T = 8, A0 = new Uint8Array(T*T), B0 = new Uint8Array(T*T), HIGH = {sea: .1, sand: .1, marsh: 0, farm: .2, wood: .3, hills: .6, pines: .7, ash: .55, peaks: 1, rime: .8, glass: .5, tundra: .45, chalk: .4, red: .7, steps: .9, jungle: .3, cloud: 1};
    const x0 = ti*T*8, y0 = tj*T*8, segs = this.rivers.filter(([x1, y1, x2, y2, w]) => Math.max(x1, x2) + w + 30 > x0 && Math.min(x1, x2) - w - 30 < x0 + 64 && Math.max(y1, y2) + w + 30 > y0 && Math.min(y1, y2) - w - 30 < y0 + 64);
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++){ const x = x0 + i*8, y = y0 + j*8, k = this.biome(x, y), le = this.lakeAt(x, y);
      let wet = k === 'marsh' ? .85 : k === 'sea' ? .5 : k === 'sand' ? .45 : 0; if (le < 1.7) wet = Math.max(wet, le < 1 ? 1 : 1 - (le - 1)/.7);
      for (const [x1, y1, x2, y2, w] of segs){ const dd = segDist(x, y, x1, y1, x2, y2) - w; if (dd < 28) wet = Math.max(wet, 1 - Math.max(0, dd)/28); }
      const high = HIGH[k] != null ? HIGH[k] : .3, nz = this.n(x/90 + 17, y/90 + 5, 2), cl = v => Math.round(Math.max(0, Math.min(1, v))*255);
      const nz2 = this.n2(x/40 + 3, y/40 + 11, 2); A0[j*T + i] = cl(.12 + wet*.72 - high*.75 + (nz - .5)*1.1 + (nz2 - .5)*.6); B0[j*T + i] = cl(wet*1.05 - high*.5 - .15 + (nz - .5)*.5); }      // (the banks with clear lanes between them, not a white wash)
    return [A0, B0]; }
  /* whether snow lies at a map point this month (iq-m5-087; as the ground is painted): the peaks above their snow line,
     the Frostspine's hills above its own, the lowland in the depth of winter, never the Cinder Reach's warm ground */
  snowCover(x, y){ const SN = this.SN, k = this.biome(x, y); if (k === 'sea' || k === 'cloud' || k === 'ash' || k === 'sand' || k === 'red' || k === 'jungle') return false; if (k === 'steps' || k === 'chalk') return !!SN.lowSnow;
    if (y < NORTH_EDGE){ if (k === 'rime') return true; if (k === 'glass') return !!SN.lowSnow && this.n(x/60 + 3, y/60, 3) > .62; const rg = this.regionAt(x, y); if (rg === 'deepweald') return !!SN.lowSnow;
      if (rg === 'hoarfast') return SN.grass === 'winter' || SN.grass === 'early' || SN.grass === 'autumn' || this.n(x/60 + 3, y/60, 3) > .7 - (y + 1250)/-900; if (rg === 'skerry') return !!SN.lowSnow || SN.grass === 'winter' || (k === 'peaks' && this.n(x/60 + 3, y/60, 3) > .4); return this.n(x/60 + 3, y/60, 3)*.5 + this.northElev(x, y) > (k === 'peaks' ? .85 : 1.05) - SN.snow*1.6 - (SN.grass === 'winter' ? .45 : 0); }
    if (k === 'peaks') return this.n(x/60 + 3, y/60, 3) + (1700 - y)/1800 > .82 - SN.snow; const rg = this.regionAt(x, y); if (rg === 'cinder') return false;
    if (rg === 'frostspine') return y < 1640 + (SN.snowY || 0); return !!SN.lowSnow && y < 2300; }
  /* the month the map is drawn in (iq-m5-087): a new month repaints the land in its season */
  setSeason(g){ const m = seasonAt(today(g)).month; if (m === this.month) return; const had = this.seasonPainted >= 0 || this.month >= 0; this.month = m; this.seasonPainted = m; this.SN = REALM_SEASON[m]; if (had) this.letGoAll();
    if (this.snowKey() !== this.placesSnow){ this.places = layoutPlaces(this.seed, this.placeBiome, this.placeKeep, (x, y) => this.roofSnow(x, y)); this.placesSnow = this.snowKey(); } }
  /* (iq-m5-145) how much snow lies on a roof at a map point this month: 0 none, 1 a line along the ridge, 2 snow on the
     upper roof, 3 the roof under snow; where snow lies on the ground (snowCover), deeper the further inside the snow line
     and in the depth of winter; never on the Cinder Reach's warm roofs. snowKey: what the places' roofs depend on */
  roofSnow(x, y){ const SN = this.SN; if (!this.snowCover(x, y)){ const b = SN.lowSnow ? snowBase(this.month, this.regionAt(x, y)) : 0; return b >= .55 ? 3 : b > 0 ? 2 : 0; }      /* (where the town's own scene has snow lying by its country, view/snowlie.js, its roofs on the map have it too, iq-m5-352) */ const rg = this.regionAt(x, y); if (rg === 'cinder') return 0; if (y < NORTH_EDGE) return SN.grass === 'winter' ? 3 : 2;
    const deep = rg === 'frostspine' ? 1640 + (SN.snowY || 0) - y : 2300 - y, winter = SN.grass === 'winter';
    return winter && deep > 140 ? 3 : winter || deep > 260 ? 2 : 1; }
  snowKey(){ const SN = this.SN || {}; return `${SN.snowY || 0}|${SN.lowSnow || 0}|${SN.grass === 'winter' ? 1 : 0}|${SN.snow || 0}`; }
  /* where a map point lies on the fields' plan (the user's rule, 11 Dec: no environmental asset is ever straight cut): the
     plan is a grid of blocks, warped by two slow noises so every hedge and wall runs a gentle curve of its own and no
     two fields are the same size; FIELD_WARP.on false lays the old ruled grid. One reused pair, no garbage */
  fieldWarp(x, y){ const o = this._fw || (this._fw = [0, 0]); if (!FIELD_WARP.on){ o[0] = x; o[1] = y; return o; }
    // (worked out on an 8-pixel lattice in tiles of 8 by 8 cells as they are first asked for, and read between: the warp
    // bends far slower than 8 pixels, so the bake pays a lookup a pixel, not four noises)
    const gx = x/8, gy = y/8, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy, tx = ix >> 3, ty = iy >> 3, key = ty*8192 + tx, T = this.fwt || (this.fwt = new Map());
    let tl = T.get(key); if (!tl){ tl = new Float32Array(162); const m = this.fwn, A = FIELD_WARP.a, B = FIELD_WARP.b, S1 = FIELD_WARP.s1, S2 = FIELD_WARP.s2;
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++){ const px = (tx*8 + i)*8, py = (ty*8 + j)*8, k = (j*9 + i)*2;
        tl[k] = (m(px/S1, py/S1, 1) - .5)*A + (m(px/S2 + 17, py/S2 + 5, 1) - .5)*B; tl[k + 1] = (m(px/S1 + 31, py/S1 + 9, 1) - .5)*A + (m(px/S2 + 3, py/S2 + 41, 1) - .5)*B; }
      T.set(key, tl); }
    const i0 = ix - tx*8, j0 = iy - ty*8, k00 = (j0*9 + i0)*2, k10 = k00 + 2, k01 = k00 + 18, k11 = k00 + 20;
    o[0] = x + (tl[k00]*(1 - fx) + tl[k10]*fx)*(1 - fy) + (tl[k01]*(1 - fx) + tl[k11]*fx)*fy;
    o[1] = y + (tl[k00 + 1]*(1 - fx) + tl[k10 + 1]*fx)*(1 - fy) + (tl[k01 + 1]*(1 - fx) + tl[k11 + 1]*fx)*fy; return o; }
  /* the inverse, near enough for a bound's piece: the plan point back on the map (the warp bends slowly, two steps of
     fixed point land within a fraction of a pixel) */
  fieldUnwarp(px, py){ let x = px, y = py; for (let k = 0; k < 3; k++){ const w = this.fieldWarp(x, y); x += px - w[0]; y += py - w[1]; } return [x, y]; }
  /* the field a farmland point lies in: its kind and how its furrows run, or null for open pasture */
  field(x, y){
    // a block of land between hedges, split into one to three strips of its own crop, each strip with its furrows (one reused record, no garbage)
    const [wx, wy] = this.fieldWarp(x, y), F = this.FS, i = Math.floor(wx/F), j = Math.floor(wy/F), u0 = wx - i*F, v0 = wy - j*F, dir = hsh(j, i, 3) < .5, n = 1 + Math.floor(hsh(i, j, 8)*3);
    const along = dir ? v0 : u0, strip = Math.min(n - 1, Math.floor(along/(F/n))), h = hsh(i*3 + strip, j, this.seed);
    const f = this._f || (this._f = {}), local = along - strip*F/n;
    f.k = h < .4 ? null : h < .58 ? 'wheat' : h < .74 ? 'crop' : h < .86 ? 'plough' : 'meadow'; f.dir = dir; f.u = dir ? u0 : local; f.v = dir ? local : v0; f.i = i; f.j = j; f.hedge = hsh(i, j, 41) < (LUSH_TUNE.on ? hedgeOdds(this, i, j) : .7); f.strip = strip;
    return f; }
  /* paint and dress one chunk: a ground canvas and a scenery canvas (bakeSteps the same a slice at a time: its ground a
     band of rows, its pieces placed, its pieces painted, iq-m5-406: the map's first paint spread over frames) */
  bake(ci, cj){ const g = this.bakeSteps(ci, cj); let r; while (!(r = g.next()).done); return r.value; }
  *bakeSteps(ci, cj){
    const X0 = ci*CH, Y0 = cj*CH, minIX = X0 - (Y0 + CH), minIY = (X0 + Y0)/2, W = CH*2, H = CH, n = this.n, n2 = this.n2, TB = globalThis.__IQ_RB, tb0 = TB ? performance.now() : 0;
    const gc = document.createElement('canvas'); gc.width = W; gc.height = H; const gg = gc.getContext('2d'), im = gg.createImageData(W, H), D = im.data;
    // the ground kinds on a 4 px grid (with a margin), looked up with a little jitter so borders are ragged, not blocky
    const G = 4, GN = CH/G + 3, kinds = new Uint8Array(GN*GN), KI = Object.fromEntries(this.KINDS.map((k, i) => [k, i]));
    this.nearSites = SITES.filter(q => q.x > X0 - 60 && q.x < X0 + CH + 60 && q.y > Y0 - 60 && q.y < Y0 + CH + 60);
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) kinds[j*GN + i] = KI[this.kindAt(X0 + (i - 1)*G, Y0 + (j - 1)*G)];
    this.nearSites = null;
    const kAt = (x, y) => { const i = Math.max(0, Math.min(GN - 1, Math.round((x - X0)/G) + 1)), j = Math.max(0, Math.min(GN - 1, Math.round((y - Y0)/G) + 1)); return this.KINDS[kinds[j*GN + i]]; };
    // where sea and land meet within three cells (the surf and the wet strand look only there, so open sea and inland
    // ground pay nothing for them)
    const SEA = KI.sea, shoreG = new Uint8Array(GN*GN); if (SEA != null && kinds.includes(SEA)) for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++){ let s = 0, l = 0;
      for (let b = Math.max(0, j - 3); b <= Math.min(GN - 1, j + 3) && !(s && l); b++) for (let a = Math.max(0, i - 3); a <= Math.min(GN - 1, i + 3); a++){ if (kinds[b*GN + a] === SEA) s = 1; else l = 1; }
      shoreG[j*GN + i] = s && l ? 1 : 0; }
    const landAt = (x, y, d) => kAt(x - d, y) !== 'sea' || kAt(x + d, y) !== 'sea' || kAt(x, y - d) !== 'sea' || kAt(x, y + d) !== 'sea';
    const seaAt = (x, y, d) => kAt(x - d, y) === 'sea' || kAt(x + d, y) === 'sea' || kAt(x, y - d) === 'sea' || kAt(x, y + d) === 'sea';
    const shoreAt = (x, y) => shoreG[Math.max(0, Math.min(GN - 1, Math.round((y - Y0)/G) + 1))*GN + Math.max(0, Math.min(GN - 1, Math.round((x - X0)/G) + 1))] === 1;
    const near = (list, pad) => list.filter(s => Math.max(s[0], s[2]) > X0 - pad && Math.min(s[0], s[2]) < X0 + CH + pad && Math.max(s[1], s[3]) > Y0 - pad && Math.min(s[1], s[3]) < Y0 + CH + pad);
    const roads = near(this.roads, 8), rivers = near(this.rivers, 12), PL = this.places;
    const pave = PL.pave.filter(p => p.seg ? Math.max(p.seg[0], p.seg[2]) > X0 - 10 && Math.min(p.seg[0], p.seg[2]) < X0 + CH + 10 && Math.max(p.seg[1], p.seg[3]) > Y0 - 10 && Math.min(p.seg[1], p.seg[3]) < Y0 + CH + 10 : p.circ[0] + p.circ[2] > X0 && p.circ[0] - p.circ[2] < X0 + CH && p.circ[1] + p.circ[2] > Y0 && p.circ[1] - p.circ[2] < Y0 + CH);
    const zones = PL.zones.filter(z => z.x + z.r > X0 && z.x - z.r < X0 + CH && z.y + z.r > Y0 && z.y - z.r < Y0 + CH);
    /* the sea's colour at a pixel: its depth bands wander (no ruled line between them), and along wherever the land
       really is a broken band of foam, its width rolling, with lighter shallows behind it (the art pass of 11 Dec: "a
       wet shore and a foam line"); a function of its own so the engine compiles it, painted once with the chunk */
    /* the art pass of 11 Dec, painted once with the chunk and nothing a frame: the ground damp a few pixels back from
       every river and lake, the width rolling; the verges of every road trodden ragged into the grass, so a road never
       meets the grass on a ruled line; the ground round a village's edge worn by feet and carts. A function of its own
       so the engine compiles it, and only asked where a river, lake, road or village is near */
    let wornRoad = false;
    const wear = (col, x, y, px, py, kind, rd, rw, od) => {
      let damp = 0; if (WATER_EDGE){ if (rd < rw + 5.8){ const dw = 1.5 + n(x/9 + 3, y/9 + 17, 2)*2.6; if (rd < rw + 1.6 + dw) damp = 1 - (rd - rw - 1.6)/dw; }
        else if (lakeE < 1.13){ const lw = .05 + n(x/9, y/9 + 5, 2)*.07; if (lakeE < 1 + lw) damp = 1 - (lakeE - 1)/lw; } }
      if (od < RD + 3.2){ const vw = .8 + n(x/7 + 13, y/7, 2)*2.4, e = (od - RD)/vw; if (e < 1 && hsh(px, py, 27) > e*1.15){ col = e < .45 ? RGB.road[0] : mixC(col, RGB.road[1], .5); wornRoad = true; } }
      else if (kind === 'farm' || kind === 'hills' || kind === 'wood') for (const z of townZ){ const dx = x - z.x, dy = y - z.y; if (Math.abs(dx) > z.r*1.02 || Math.abs(dy) > z.r*1.02) continue; const dz = Math.hypot(dx, dy)/z.r;
        if (dz > .7 && dz < 1.02){ if (n2(x/6 + z.x, y/6, 2) > .58 + (dz - .7)*.9) col = mixC(col, RGB.road[2], .55); break; } }
      if (damp > 0 && hsh(px, py, 29) < .35 + damp*.65) col = mixC(col, BANKD, .16 + damp*.22);
      return col; };
    // the strand: wet sand darker by the real waterline, the band's width rolling (11 Dec)
    const strand = (x, y, jx, jy, px, py, k3) => { if (!shoreAt(x, y)) return RGB.sand[k3]; const ww = 3 + n(x/13 + 5, y/13 + 9, 2)*4;
      return seaAt(jx, jy, ww) ? RGB.sand[Math.max(0, k3 - 2)] : seaAt(jx, jy, ww + 3) && hsh(px, py, 23) < .6 ? RGB.sand[Math.max(0, k3 - 1)] : RGB.sand[k3]; };
    const seaCol = (x, y, jx, jy, px, py, t) => { const d0 = seaDp(x, y), depth = d0 + (seaN(x, y) - .5)*(18 + d0*.12);
      if (shoreAt(x, y)){ const fw = 1.6 + seaF(x, y)*2.6; if (landAt(jx, jy, fw)) return hsh(px, py, 9) < .78 ? FOAM : SHALLOW; if (landAt(jx, jy, fw + 3.5)) return hsh(px, py, 19) < .12 ? FOAM : SHALLOW; }
      return depth < 6 && hsh(px, py, 9) < .5 ? FOAM : t > .7 && depth > 20 ? RGB.sea[Math.min(4, (depth < 60 ? 3 : 1) + 1)] : RGB.sea[depth < 20 ? 4 : depth < 60 ? 3 : depth < 140 ? 2 : depth < 300 ? 1 : 0]; };
    const mixC = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k], tex = this.tex, put = (i, c) => { D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = 255; };
    // the noisy features sampled on a 3-pixel grid for the chunk (only those its ground needs), looked up per pixel
    const has = k => { for (let q = 0; q < kinds.length; q++) if (this.KINDS[kinds[q]] === k) return true; return false; };
    const NG = 3, NN = Math.ceil(CH/NG) + 2, grid = fn => { const a = new Float32Array(NN*NN); for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) a[j*NN + i] = fn(X0 + i*NG, Y0 + j*NG); return (x, y) => a[Math.min(NN - 1, Math.max(0, Math.round((y - Y0)/NG)))*NN + Math.min(NN - 1, Math.max(0, Math.round((x - X0)/NG)))]; };
    /* the same, read between its points (the art pass of 11 Dec: a marsh pool's shore stepped in threes, cut to the grid);
       for the shapes the eye follows, at a few more sums a pixel when a chunk is painted, nothing a frame */
    // a smooth field sampled every S px and read back bilinearly: for slow noise that a 3 px grid would over-sample
    const coarse = (fn, S) => { const M = Math.ceil(CH/S) + 2, a = new Float32Array(M*M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) a[j*M + i] = fn(X0 + i*S, Y0 + j*S);
      return (x, y) => { const u = Math.min(M - 1.001, Math.max(0, (x - X0)/S)), v = Math.min(M - 1.001, Math.max(0, (y - Y0)/S)), i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j*M + i;
        return (a[k]*(1 - fu) + a[k + 1]*fu)*(1 - fv) + (a[k + M]*(1 - fu) + a[k + M + 1]*fu)*fv; }; };
    const gridL = fn => { const a = new Float32Array(NN*NN); for (let j = 0; j < NN; j++) for (let i = 0; i < NN; i++) a[j*NN + i] = fn(X0 + i*NG, Y0 + j*NG);
      return (x, y) => { const u = Math.min(NN - 1.001, Math.max(0, (x - X0)/NG)), v = Math.min(NN - 1.001, Math.max(0, (y - Y0)/NG)), i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j*NN + i;
        return (a[k]*(1 - fu) + a[k + 1]*fu)*(1 - fv) + (a[k + NN]*(1 - fu) + a[k + NN + 1]*fu)*fv; }; };
    const seaDp = has('sea') ? coarse((x, y) => { if (this.NL.past(x, y) > 0) return this.NL.seaD(x, y); const d = x - coastAt(y); return d < 20 ? d : d + (this.NL.warp(x, y)[0] - x)*.6*Math.min(1, (d - 20)/120); }, 16) : null;      /* (how deep: from the older coast, its bands wandering as they go out, or from the new shore) */
    const seaN = has('sea') ? coarse((x, y) => n(x/38 + 9, y/38 + 2, 3), 12) : null, seaF = shoreG.includes(1) ? coarse((x, y) => n(x/11 + 21, y/11, 2), 4) : null, poolN = has('marsh') ? gridL((x, y) => n2(x/22, y/22, 2)) : null, crackN = has('ash') ? grid((x, y) => n(x/30, y/30, 2)) : null, scrubN = has('ash') ? grid((x, y) => n2(x/40 + 5, y/40, 2)) : null;
    // the season (iq-m5-087): the grass, the fields' stage, snow lying by month; the region on an 8-pixel grid, so the
    // Frostspine's hills take its snowfields and the Cinder Reach's warm ground none
    const SN = this.SN, GR = RGB['g_' + SN.grass] || RGB.grass, TI = TINT[SN.grass] || TINT.summer, RGI = ['vellmarch', 'heartland', 'gloamfen', 'cinder', 'frostspine', 'fells', 'rimefields', 'deepweald', 'shatter', 'hoarfast', 'skerry', 'downs'], RN = CH/8 + 3, regs = new Uint8Array(RN*RN);
    const FR = REGIONS.frostspine, needReg = !!SN.lowSnow || Y0 < NORTH_EDGE + 60 || Math.hypot(X0 + CH/2 - FR.at[0], Y0 + CH/2 - FR.at[1]) < FR.reach*1.6;      // (the regions are only asked for where snow may lie)
    let frostHere = false; if (needReg) for (let j = 0; j < RN; j++) for (let i = 0; i < RN; i++){ const k = RGI.indexOf(this.regionAt(X0 + (i - 1)*8, Y0 + (j - 1)*8)); regs[j*RN + i] = k; if (k === 4) frostHere = true; }
    const rAt = (x, y) => regs[Math.max(0, Math.min(RN - 1, Math.round((y - Y0)/8) + 1))*RN + Math.max(0, Math.min(RN - 1, Math.round((x - X0)/8) + 1))];
    const fLine = 1700 + (SN.snowY || 0), lowSnow = SN.lowSnow || 0, snowLand = frostHere || lowSnow > 0;
    const north = Y0 < NORTH_EDGE + 60, elevN = north ? grid((x, y) => this.northElev(x, y)) : null, trailsHere = near(this.trails, 6);      // (the band, iq-m5-187)
    const snowN = has('peaks') || snowLand || north ? grid((x, y) => n(x/60 + 3, y/60, 3)*.75 + n2(x/14 + 9, y/14, 2)*.25) : null;
    const FLOWER = [[240, 224, 112], [232, 106, 138], [250, 248, 240], [160, 128, 224], [244, 200, 80]];
    const fieldCol = (st, s, k3, x, y) => st === 'gold' ? RGB.wheat[s < 1 ? 1 : s < 2 ? 2 : (k3 > 2 ? 3 : 2)] : st === 'crop' || st === 'green' ? RGB.crop[s < 1 ? 0 : s < 2 ? 2 : 1] : st === 'young' ? RGB.young[s < 1 ? 0 : s < 2 ? 2 : 1]
      : st === 'ripening' ? RGB.ripening[s < 1 ? 0 : s < 2 ? 2 : (k3 > 2 ? 3 : 1)] : st === 'stubble' ? RGB.stubble[s < 1 ? 0 : k3 > 1 ? 2 : 1] : st === 'shoots' ? (s < 1 ? RGB.young[1] : RGB.plough[s < 2 ? 2 : 1])
      : st === 'snow' ? (s < 1 && hsh(Math.floor(x), Math.floor(y), 33) < .45 ? RGB.plough[2] : RGB.snow[k3 > 1 ? 2 : 1]) : RGB.plough[s < 1 ? 0 : s < 2 ? 2 : 1];
    // relief: each ground has its own roll (farmland gentle, hills and peaks steep), blurred across borders, shaded by a
    // light from the upper left of the screen so slopes facing it brighten and the far sides darken (28 Oct: not flat)
    const AMP = {sea: 0, sand: .15, marsh: .1, farm: .35, wood: .5, hills: 1.1, pines: 1.3, ash: .8, peaks: 1.8, rime: .35, glass: .9, tundra: .3, ...NEW_AMP}, ampG = new Float32Array(GN*GN);
    for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++){ let a = 0, c0 = 0; for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++){ const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GN || jj >= GN) continue; a += AMP[this.KINDS[kinds[jj*GN + ii]]] || 0; c0++; } ampG[j*GN + i] = a/c0; }
    const ampAt = (x, y) => ampG[Math.max(0, Math.min(GN - 1, Math.round((y - Y0)/G) + 1))*GN + Math.max(0, Math.min(GN - 1, Math.round((x - X0)/G) + 1))];
    const hG = grid((x, y) => { const a = ampAt(x, y); return a*(n(x/70 + 11, y/70, 3) + .25*n2(x/24, y/24 + 7, 2)); });
    /* (place7, the atlas: standing stones "on a visible rise", a windmill "on exposed high ground") how far a spot stands above
       the ground about it, 24 map pixels round: above 0 a rise */
    const riseAt = (x, y) => { let m = 0; for (let a = 0; a < 8; a++) m += hG(x + RISE_DIRS[a][0], y + RISE_DIRS[a][1]); return hG(x, y) - m/8; };
    const shadeAt = (x, y) => { const hx = hG(x + 3, y) - hG(x - 3, y), hy = hG(x, y + 3) - hG(x, y - 3); return Math.max(-.35, Math.min(.35, -(hx*-1.5 + hy*.5)*.9)); };
    const lakes = LAKES.filter(([lx, ly, rx, ry]) => lx + rx*1.3 > X0 && lx - rx*1.3 < X0 + CH && ly + ry*1.3 > Y0 && ly - ry*1.3 < Y0 + CH), lakeN = lakes.length ? grid((x, y) => n2(x/9, y/9, 2)) : null;
    let lakeL = null, lakeE = 9; const lakeHere = (x, y) => { lakeE = 9; for (const L of lakes){ const [lx, ly, rx, ry] = L; if (Math.abs(x - lx) > rx*1.25 || Math.abs(y - ly) > ry*1.25) continue; const e = Math.hypot((x - lx)/rx, (y - ly)/ry)/(L[4] ? mereRim(x - lx, y - ly) : 1) + (L[4] ? (n2(x/16, y/16, 2) - .5)*.1 + (n2(x/6, y/6, 2) - .5)*.05 : (lakeN(x, y) - .5)*.35); if (e < 1){ lakeL = L; return e; } if (e < lakeE) lakeE = e; } return 9; };
    // segments with their reach boxes, so a pixel far from one skips it at once
    const box = (x1, y1, x2, y2, m) => [Math.min(x1, x2) - m, Math.min(y1, y2) - m, Math.max(x1, x2) + m, Math.max(y1, y2) + m];
    const rv2 = rivers.map(([x1, y1, x2, y2, w]) => [x1, y1, x2, y2, w, box(x1, y1, x2, y2, w + 5)]), rd2 = roads.map(([x1, y1, x2, y2]) => [x1, y1, x2, y2, box(x1, y1, x2, y2, 5)]);
    const pv3 = pave.map(p => p.seg ? Object.assign({b: box(p.seg[0], p.seg[1], p.seg[2], p.seg[3], p.seg[4] + 1)}, p) : Object.assign({b: [p.circ[0] - p.circ[2], p.circ[1] - p.circ[2], p.circ[0] + p.circ[2], p.circ[1] + p.circ[2]]}, p));
    // the streets and squares by 8-pixel cell, so a pixel tries only those that reach it (a great city has hundreds)
    const PB = 8, PBN = CH/PB + 1, pbk = new Array(PBN*PBN); pv3.forEach(p => { const b = p.b, i0 = Math.max(0, Math.floor((b[0] - X0)/PB)), i1 = Math.min(PBN - 1, Math.floor((b[2] - X0)/PB)), j0 = Math.max(0, Math.floor((b[1] - Y0)/PB)), j1 = Math.min(PBN - 1, Math.floor((b[3] - Y0)/PB));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const k = j*PBN + i; (pbk[k] || (pbk[k] = [])).push(p); } });
    /* (412: the rivers and roads by the same 8-pixel cell, each in its own order, so a pixel near one measures only those whose
       box reaches it, not every one near the chunk; the same pixels, the zoomed-out map's 66 chunks filled sooner) */
    const segCells = L => { const out = new Array(PBN*PBN); for (const q of L){ const b = q[q.length - 1], i0 = Math.max(0, Math.floor((b[0] - X0)/PB)), i1 = Math.min(PBN - 1, Math.floor((b[2] - X0)/PB)), j0 = Math.max(0, Math.floor((b[1] - Y0)/PB)), j1 = Math.min(PBN - 1, Math.floor((b[3] - Y0)/PB));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const k = j*PBN + i; (out[k] || (out[k] = [])).push(q); } } return out; };
    const rvk = segCells(rv2), rdk = segCells(rd2);
    const BANK = hex(P.bank), FOAM = [200, 216, 230], SHALLOW = [112, 168, 184], townZ = zones.filter(z => z.place);
    /* the water's edges at the map's scale (iq-m5-195, as view/ground.js cuts a scene's banks): the light comes from the
       screen's left (map -x, a little +y: the relief's own, shadeAt), so a bank on the water's lit side stands between the
       light and the water and lays a band of shadow on it, and a bank across the water turns its cut face to the light: a
       lit lip of bare earth; a dark wet line along every waterline. edgeF is the outward normal against the light */
    const LMX = -.95, LMY = .32, LIP = [118, 96, 62], BANKD = [40, 30, 20], WETL = RGB.river[0], WATER_EDGE = LUSH_TUNE.on, BEACH = [[138, 118, 82], [168, 146, 102], [186, 166, 122]], ROCKS = [[86, 82, 80], [116, 112, 108], [144, 140, 132]], SHOAL = [[84, 134, 148], [66, 116, 138]], DEEPW = mixC(RGB.river[0], RGB.river[1], .5);
    // the nearest road and river on a 6-pixel grid: a pixel well clear of both skips the exact measure
    const DG = 6, DN = Math.ceil(CH/DG) + 2, dgrid = (segs, wOf) => { const g = new Float32Array(DN*DN).fill(99); if (!segs.length) return g;
      for (let j = 0; j < DN; j++) for (let i = 0; i < DN; i++){ const x = X0 + i*DG, y = Y0 + j*DG; let m = 99; for (const q of segs){ const d = segDist(x, y, q[0], q[1], q[2], q[3]) - wOf(q); if (d < m) m = d; } g[j*DN + i] = m; } return g; };
    const roadG = dgrid(roads, () => 0), riverG = dgrid(rivers, q => q[4]), dAt = (g, x, y) => g[Math.min(DN - 1, Math.round((y - Y0)/DG))*DN + Math.min(DN - 1, Math.round((x - X0)/DG))];
    yield;      // (412: the grids above a step of their own; the user's iPhone 19 Dec, 92 to 109 ms frames on the map while it filled)
    for (let py = 0; py < H; py++){ if (py && (py & 3) === 0) yield;      // (a slice of rows a step, bakeSteps; 412: 4 rows, not 32: a slice of 32 took up to 68 ms in Node, more on a phone)
      // the pixels of this row that lie inside the chunk's square
      const b = minIY + py + .5, aLo = Math.max(2*(X0 - b), 2*(b - Y0 - CH)), aHi = Math.min(2*(X0 + CH - b), 2*(b - Y0));
      const pxLo = Math.max(0, Math.ceil(aLo - minIX - .5)), pxHi = Math.min(W - 1, Math.floor(aHi - minIX - .5));
      for (let px = pxLo; px <= pxHi; px++){
      const a = minIX + px + .5, x = a/2 + b, y = b - a/2; if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
      const i4 = (py*W + px)*4, t = tex[((py + ci*7) & 63)*64 + ((px + cj*13) & 63)], k3 = t < .38 ? 0 : t < .5 ? 1 : t < .63 ? 2 : 3;
      const jx = x + (tex[((py*3 + 17) & 63)*64 + ((px*5 + 3) & 63)] - .5)*4, jy = y + (tex[((px*3 + 29) & 63)*64 + ((py*7 + 11) & 63)] - .5)*4; let kind = kAt(jx, jy);
      // the sea, its depth and its surf
      if (kind === 'sea'){ put(i4, seaCol(x, y, jx, jy, px, py, t)); continue; }
      // lakes and fen pools
      lakeE = 9; if (lakes.length){ const le = lakeHere(x, y); if (le < 1 && lakeL[4]){      /* the mere: grass, a narrow beach or rocks at its rim, paling over its shallows */
          let din = (.88 - le)*lakeL[2]; { const qx = IX(x - lakeL[0], y - lakeL[1]), qy = IY(x - lakeL[0], y - lakeL[1]), wb = (n2(x/8 + 90, y/8, 2) - .5)*.7; for (const [ix, iy, rx, ry] of MERE_ISLES){ const hx = (qx - ix)/rx, hy = (qy - iy)/ry; if (hx*hx + hy*hy < 9) din = Math.min(din, (Math.hypot(hx, hy) + wb - .95)*Math.min(rx, ry*2)*.75); } }      // (its islands are land again)
          const up = IY(x - lakeL[0], y - lakeL[1]) < -14 && le > .7 ? Math.min(.34, (-14 - IY(x - lakeL[0], y - lakeL[1]))*.02) : 0, rd = le > .55 ? mereReeds(x - lakeL[0], y - lakeL[1]) : 0, q = n2(x/24 + 7, y/24 + 3, 2) + up - rd*.3, b = Math.max(0, (q - .32)*11 + (n2(x/5, y/5, 2) - .5)*3);
          if (din < 0){ if (-din < .7 && b < 1){ put(i4, mixC(BANKD, GR[1], .35)); continue; } if (-din < b){ const h = hsh(px, py, 43), K = q > .6 ? ROCKS : BEACH; put(i4, K[h < .2 ? 0 : h < .75 ? 1 : 2]); continue; } lakeE = 1 + (-din - b)/lakeL[2]; }
          else { const w = n2(x/13 + 50, y/13, 2)*9 - 4.5, e = din + w*Math.min(1, din/5); if (rd > 0 && din < 1 + rd*13*n2(x/6 + 30, y/6, 2)){ const h = hsh(px >> 1, py >> 2, 47); if (h < .62){ put(i4, h < .2 ? [58, 78, 42] : h < .44 ? [92, 112, 54] : [134, 138, 72]); continue; } } put(i4, din < 1 ? WETL : e < 4 ? SHOAL[0] : e < 8 ? SHOAL[1] : e < 15 ? RGB.river[2] : e < 26 ? RGB.river[1] : t > .7 ? RGB.river[1] : DEEPW); continue; } }
        else if (le < 1){ if (y < NORTH_EDGE && (lakeL[1] < -1100 || (lakeL[0] === 690 && lakeL[1] === -830) || SN.grass === 'winter')){ put(i4, le > .9 ? RGB.snow[1] : hsh(px, py, 41) < .05 ? [150, 186, 214] : le < .6 ? [182, 210, 230] : [200, 222, 238]); continue; }      // (the Rimefields' mere frozen over, iq-m5-187; the Hoarfast's lake too, and every northern lake in winter: M6.7)
          if (!WATER_EDGE){ put(i4, le > .88 ? BANK : RGB.river[le < .5 ? 1 : 2]); continue; }
          const [lx, ly, rx, ry] = lakeL, nx = (x - lx)/(rx*rx), ny = (y - ly)/(ry*ry), nl = Math.hypot(nx, ny) || 1, f = (nx*LMX + ny*LMY)/nl;
          const din = (.88 - le)*Math.min(rx, ry);      // (how far inside the waterline, in map pixels: the wet line and the bank's shadow keep their width on a lake of any size)
          put(i4, le > .88 ? (f < -.15 ? LIP : f > .25 ? BANKD : BANK) : din < 1.1 || (f > .2 && din < 3.2*f) ? WETL : RGB.river[le < .5 ? 1 : 2]); continue; } }
      if (kind === 'marsh'){ const pv2 = poolN(x, y) + (t - .5)*.012; if (pv2 > .548){ put(i4, pv2 < .558 ? RGB.marsh[3] : pv2 < .572 ? BANK : pv2 < .585 ? RGB.marsh[3] : RGB.pool[t > .78 ? 3 : t < .4 ? 0 : pv2 > .64 ? 1 : 2]); continue; } }      // (a mud margin before the bank; the shore read between the grid's points and frayed by the ground's own grain, 11 Dec)
      // rivers with banks
      const sk = Math.min(PBN - 1, Math.floor((y - Y0)/PB))*PBN + Math.min(PBN - 1, Math.floor((x - X0)/PB)); let rd = 99, rw = 0, rs = null; if (dAt(riverG, x, y) < 9 && rvk[sk]) for (const q of rvk[sk]){ const [x1, y1, x2, y2, w, bb] = q; if (x < bb[0] || x > bb[2] || y < bb[1] || y > bb[3]) continue; const dd = segDist(x, y, x1, y1, x2, y2); if (dd - w < rd - rw){ rd = dd; rw = w; rs = q; } }
      if (rs) rw += (n2(x/6 + 41, y/6 + 3, 2) - .5)*RIVER_BANK.wobble;      // (the bank frays in and out a pixel or so: never a ruled line along the water, 12 Dec)
      if (rd < rw + 1.6 && WATER_EDGE && rd > rw - 2.6 && rs){ // the river's edges: which side of the stream this is, against the light
        const [x1, y1, x2, y2] = rs, dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, tt = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)), nx = x - x1 - dx*tt, ny = y - y1 - dy*tt, f = (nx*LMX + ny*LMY)/(Math.hypot(nx, ny) || 1);
        if (rd >= rw){ put(i4, f < -.15 ? LIP : f > .25 ? BANKD : BANK); continue; }
        if (rd > rw - .9 || f > .2){ put(i4, WETL); continue; } }
      if (rd < rw){ put(i4, RGB.river[rd < rw*.45 ? (t > .72 ? 3 : 1) : 2]); continue; }
      if (rd < rw + 1.6){ put(i4, BANK); continue; }
      // the places: paved streets and squares, boardwalks, the stilt town's water
      let pv = null, pq = null; const pcell = pbk[sk]; if (pcell) for (const p of pcell){ const bb = p.b; if (x < bb[0] || x > bb[2] || y < bb[1] || y > bb[3]) continue; if (p.seg){ const [x1, y1, x2, y2, w] = p.seg; if (segDist(x, y, x1, y1, x2, y2) < w) pv = p.k; } else { const [qx, qy, qr] = p.circ; if (Math.hypot(x - qx, y - qy) < qr){ pv = pv && p.k === 'pool' ? pv : p.k; if (p.k === 'plaza') pq = p; } } }
      if (pv === 'plaza' && pq){ // a round market's flags in rings round its middle, a dark kerb at the rim, a band of setts
        const [qx, qy, qr] = pq.circ, d0 = Math.hypot(x - qx, y - qy), u = (qr - 1.4 - d0)/2.2, rg = Math.floor(u), fu = u - rg, n = Math.max(6, Math.round(Math.max(1, d0)*Math.PI*2/3.2)), ga = (Math.atan2(y - qy, x - qx)/(Math.PI*2) + .5)*n + rg*.5, id = Math.floor(ga), fa = ga - id;
        put(i4, u < 0 ? RGB.plaza[hsh(Math.floor(x), Math.floor(y), 6) < .3 ? 0 : 5] : fu < .16 || fa < .1 ? RGB.plaza[1] : rg % 4 === 2 ? RGB.plaza[5] : RGB.plaza[2 + Math.floor(hsh(id % n, rg, 7)*3)]); continue; }
      if (pv === 'pool'){ put(i4, RGB.pool[t > .8 ? 3 : t < .5 ? 1 : 2]); continue; }
      if (pv === 'cobble'){ const s = ((Math.floor(x/2.5) + Math.floor(y/2.5)*3) % 4); put(i4, RGB.cobble[hsh(Math.floor(x/2.5), Math.floor(y/2.5), 4) < .15 ? 0 : s < 2 ? 2 : s === 2 ? 1 : 3]); continue; }
      if (pv === 'boards'){ put(i4, RGB.boards[(Math.floor(x/2) + Math.floor(y/2)) % 2 ? 1 : 2]); continue; }
      if (pv === 'road'){ put(i4, RGB.road[k3 > 1 ? 2 : 1]); continue; }
      if (pv === 'green'){ put(i4, GR[3 - (k3 > 2 ? 1 : 0)]); continue; }
      // roads: a packed track with two ruts and a worn edge; cobbled near a place
      let od = 99; if (dAt(roadG, x, y) < 9 && rdk[sk]) for (const [x1, y1, x2, y2, bb] of rdk[sk]){ if (x < bb[0] || x > bb[2] || y < bb[1] || y > bb[3]) continue; const dd = segDist(x, y, x1, y1, x2, y2); if (dd < od) od = dd; }
      if (od < RD){ let inTown = false; for (const z of townZ) if (Math.hypot(x - z.x, y - z.y) < z.r*.7) inTown = true;
        if (inTown){ put(i4, RGB.cobble[((Math.floor(x/2.5) + Math.floor(y/2.5)) % 3 + 3) % 3 + 1]); continue; }      /* (kept positive north of the band's edge, where y is negative: M6.7) */
        put(i4, RGB.road[od > RD - .6 ? 0 : (od > 1 && od < 1.7) ? 1 : k3 > 2 ? 3 : 2]); continue; }
      // the trails (iq-m5-187): a footpath worn a pixel or two wide, no ruts; trodden snow where snow lies
      if (trailsHere.length){ let tdm = 99; for (const [x1, y1, x2, y2] of trailsHere){ if (x < Math.min(x1, x2) - 2 || x > Math.max(x1, x2) + 2 || y < Math.min(y1, y2) - 2 || y > Math.max(y1, y2) + 2) continue; const dd = segDist(x, y, x1, y1, x2, y2); if (dd < tdm) tdm = dd; }
        if (tdm < 1.05){ put(i4, kind === 'rime' || (kind === 'peaks' && y < NORTH_EDGE) ? [176, 184, 198] : tdm < .5 && k3 > 1 ? RGB.road[3] : RGB.road[2]); continue; }
        if (tdm < 2.4 && tdm > 1.6 && trailsHere.some(t => t.sled && segDist(x, y, t[0], t[1], t[2], t[3]) < 2.5)){ put(i4, kind === 'rime' || kind === 'tundra' ? [150, 164, 186] : RGB.road[3]); continue; } }      /* (a sled way's runner tracks either side of the path, iq-m5-352) */
      // the ground itself
      let col, tint = false, snowy = false;
      if (kind === 'farm'){ const f = this.field(x, y); let inTown = false; if (f.k && townZ.length) for (const z of townZ) if ((x - z.x)**2 + (y - z.y)**2 < z.r*z.r*.8){ inTown = true; break; }      // (no ploughland inside a town: its open ground is greens and yards)
        if (f.k && od > 4 && !inTown){ const u = f.u, v = f.v, edge = u < 2.2 || v < 2.2;
          if (edge && (f.hedge || (f.dir ? v : u) < 2.2)){ col = f.hedge ? RGB.hedge[(hsh(Math.floor(x), Math.floor(y), 5) * 3) | 0] : GR[0]; tint = true; }
          else if (f.k === 'meadow'){ col = SN.flowers && hsh(Math.floor(x*2), Math.floor(y*2), 31) < .035*SN.flowers ? FLOWER[Math.floor(hsh(Math.floor(x), Math.floor(y), 32)*5)] : GR[k3 > 1 ? 3 : 2]; tint = true; }
          else { const s = (f.dir ? u : v) % 3, st = f.k === 'wheat' ? SN.field[0] : f.k === 'plough' ? SN.field[1] : SN.leaf === 'bare' ? SN.field[1] : 'crop'; col = fieldCol(st, s, k3, x, y); snowy = st === 'snow'; } }
        else { col = GR[k3]; tint = true; } }
      else if (kind === 'wood'){ col = RGB.wood[Math.min(3, k3)]; tint = true; }
      else if (kind === 'hills'){ col = RGB.hills[k3]; tint = true; }
      else if (kind === 'pines'){ col = RGB.hills[Math.max(0, k3 - 1)]; tint = true; }
      else if (kind === 'marsh'){ col = RGB.marsh[k3]; tint = true; }
      else if (kind === 'rime'){ col = RGB.snow[k3 > 2 ? 3 : k3 > 0 ? 2 : 1]; snowy = true; if (hsh(px, py, 43) < .05) col = [214, 226, 240]; }      // the Rimefields' snow, wind-scoured
      else if (kind === 'glass'){ // the Shatter (M6.7): red grit, fused glassy pans where the fall ran molten, cracks and a glint
        const fz = n2(x/26 + 40, y/26 + 4, 2), cr = Math.abs(n(x/34 + 6, y/34 + 2, 2) - .5) < .01, hs = hsh(px, py, 61);
        col = cr ? RGB.glass[0] : fz > .74 ? (hs < .02 ? [200, 226, 238] : RGB.glassy[fz > .8 ? (k3 > 1 ? 1 : 0) : 2]) : fz > .71 ? RGB.glass[0] : RGB.glass[k3]; if (!cr && fz <= .71 && hs < .025) col = [150, 96, 70]; }
      else if (kind === 'tundra'){ // the Hoarfast (M6.7): heath and moss, pale lichen, tussocks dark, pools of meltwater in summer
        const hs = hsh(px, py, 71), pool = n2(x/18 + 70, y/18, 2); col = pool > .78 && SN.grass !== 'winter' ? RGB.pool[k3 > 1 ? 2 : 1] : hs < .06 ? [176, 172, 128] : hs < .1 ? RGB.tundra[0] : RGB.tundra[k3]; tint = true; }
      else if (kind === 'cloud') continue;      // (laid after, over everything it covers)
      else if (kind === 'chalk' || kind === 'red' || kind === 'steps' || kind === 'jungle'){ col = newGround(kind, n, x, y, px, py, k3, hsh, this.scour); tint = kind === 'jungle' || (kind === 'chalk' && col[2] < 130); }
      else if (kind === 'sand') col = strand(x, y, jx, jy, px, py, k3);      // the strand the tide wets darker, a band of rolling width (11 Dec)
      else if (kind === 'ash'){ // sooty basalt grit, pale ash blown in drifts, the cracks' embers; dry scrub between
        const cr = Math.abs(crackN(x, y) - .5) < .012, scrub = scrubN(x, y) > .62, hs = hsh(px, py, 17);
        col = cr ? (hsh(px, py, 7) < .08 ? [220, 90, 40] : [24, 20, 19]) : scrub ? RGB.hills[Math.max(0, k3 - 1)] : hs < .05 ? RGB.ashfall[hs < .02 ? 1 : 0] : RGB.cinder[k3]; }
      else { // peaks: rock, with snow where it is high and cold (lower in winter, higher in summer)
        snowy = y < NORTH_EDGE ? snowN(x, y)*.5 + elevN(x, y) > 1.02 - SN.snow*1.6 : snowN(x, y) + (1700 - y)/1800 > .82 - SN.snow; col = snowy ? RGB.snow[k3] : RGB.rock[k3]; }      // (the High Fells: a snow line by height and month, iq-m5-187)
      if (rd < rw + (Math.abs(x - 740) < 190 && Math.abs(y - 1480) < 190 ? 1.4 + n2(x/6, y/6 + 9, 2)*3.4 - (kind === 'farm' ? 0 : 1.2) : 4) && kind !== 'peaks' && kind !== 'ash' && kind !== 'glass' && kind !== 'red'){ col = GR[3]; tint = true; }      // lush along the water
      if (!snowy && kind !== 'sand' && (rd < rw + 5.8 || lakeE < 1.13 || od < RD + 3.2 || townZ.length)){ wornRoad = false; col = wear(col, x, y, px, py, kind, rd, rw, od); if (wornRoad) tint = false; }
      // snow lying on the land: the Frostspine's snowfields above its snow line, the lowland's in the depth of winter
      if (tint && north && y < NORTH_EDGE){ const rg = rAt(x, y), sv = snowN(x, y); if (rg >= 9 ? this.snowCover(x, y) && sv > .12 : rg === 7 ? lowSnow && sv > 1 - lowSnow*.9 : sv*.5 + elevN(x, y) > 1.05 - SN.snow*1.6 - (SN.grass === 'winter' ? .45 : 0)){ col = RGB.snow[k3 > 2 ? 3 : k3 > 0 ? 2 : 1]; snowy = true; tint = false; } }
      else if (tint && snowLand){ const rg = rAt(x, y); if (rg !== 3){ const sv = snowN(x, y); if (rg === 4 ? sv + (fLine - y)/1800 > .74 : lowSnow && sv + (2400 - y)/5000 > 1 - lowSnow*.75){ col = RGB.snow[k3 > 2 ? 3 : k3 > 0 ? 2 : 1]; snowy = true; tint = false; } } }
      { const f = 1 + shadeAt(x, y); if (snowy && f < .97){ D[i4] = col[0]*f*.9; D[i4 + 1] = col[1]*f*.95; D[i4 + 2] = Math.min(255, col[2]*f*1.04); }      // snow in shade goes blue
        else if (tint){ D[i4] = Math.min(255, col[0]*f*TI[0]); D[i4 + 1] = Math.min(255, col[1]*f*TI[1]); D[i4 + 2] = Math.min(255, col[2]*f*TI[2]); }
        else { D[i4] = Math.min(255, col[0]*f); D[i4 + 1] = Math.min(255, col[1]*f); D[i4 + 2] = Math.min(255, col[2]*f); } D[i4 + 3] = 255; }
      }
    }
    /* the cloud over a country not open yet, laid over all it covers, thinning raggedly at its edge (view/newland.js) */
    let covAt = null; { const NL = this.NL; if (X0 < 260 || Y0 + CH > 3370){ const f = coarse((x, y) => NL.cover(x, y), 8); let any = false; for (let j = 0; j <= CH && !any; j += 8) for (let i = 0; i <= CH; i += 8) if (f(X0 + i, Y0 + j) > 0){ any = true; break; } if (any) covAt = f; } }
    if (covAt){ yield; const hAt = gridL((x, y) => bankAt(n, x, y)); yield;
      for (let py = 0; py < H; py++){ if (py && (py & 15) === 0) yield; const b = minIY + py + .5; for (let px = 0; px < W; px++){ const a = minIX + px + .5, x = a/2 + b, y = b - a/2; if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
        const c = covAt(x, y); if (c <= .04) continue; const k = Math.max(0, Math.min(1, (c + (hsh(px, py, 97) - .5)*.1 - .06)/(COVER.solid - .1))), i4 = (py*W + px)*4, q = cloudCol(hAt, x, y); D[i4] += (q[0] - D[i4])*k; D[i4 + 1] += (q[1] - D[i4 + 1])*k; D[i4 + 2] += (q[2] - D[i4 + 2])*k; D[i4 + 3] = 255; } } }
    gg.putImageData(im, 0, 0); const tb1 = TB ? performance.now() : 0; yield;
    // the scenery: one item at most in each 7-pixel cell, by the ground, kept off water, roads, places and sites
    const sc = document.createElement('canvas'); sc.width = W + PADX*2; sc.height = H + PADT + PADB; const sg = sc.getContext('2d'), items = [];
    const xing = this.crossings.filter(q => q.x > X0 - 40 && q.x < X0 + CH + 40 && q.y > Y0 - 40 && q.y < Y0 + CH + 40);
    const ox = minIX - PADX, oy = minIY - PADT; let massCover = null; const place = (x, y, s, d) => { if (massCover && massCover(x, y)) return; items.push({x, y, s, d: d == null ? x + y : d}); };      /* (nothing single stands where a wood's canopy or a range stands as one mass: view/realm/mass.js) */
    const blockedAt = (x, y, m) => { for (const z of zones) if (Math.hypot(x - z.x, y - z.y) < z.r + m) return true; for (const s of SITES) if (!s.gone && Math.hypot(x - s.x, y - s.y) < 26 + m) return true; for (const p of PLACES) if (p.dyn && Number.isFinite(p.x) && Math.hypot(x - p.x, y - p.y) < 34 + m) return true;
      for (const [x1, y1, x2, y2] of roads) if (segDist(x, y, x1, y1, x2, y2) < 5 + m) return true; for (const [x1, y1, x2, y2] of trailsHere) if (segDist(x, y, x1, y1, x2, y2) < 3 + m) return true;
      for (const [gx, gy] of this.gates) if (Math.hypot(x - gx, y - gy) < 22 + m) return true; if (Math.hypot(x - NORTH_MARKS.whitecrown[0], y - NORTH_MARKS.whitecrown[1]) < 34 + m) return true; for (const SG of SIGHTS) if (Math.hypot(x - SG.x, y - SG.y) < 24 + m) return true; for (const [x1, y1, x2, y2, w] of rivers) if (segDist(x, y, x1, y1, x2, y2) < w + 4 + m) return true;
      for (const q of xing){ if (segDist(x, y, q.a[0], q.a[1], q.b[0], q.b[1]) < 12 + m) return true;
        for (let f = 0; f <= 1; f += .25){ const px = q.a[0] + (q.b[0] - q.a[0])*f, py = q.a[1] + (q.b[1] - q.a[1])*f, sx = (x - y) - (px - py), sy = (x + y)/2 - (px + py)/2; if (sy > -2 && sy < 22 && Math.abs(sx) < 10) return true; } }      // (nothing grows on a bridge's abutments, leans over its deck or stands in front of it, hiding it)
      return this.lakeAt(x, y) < 1.15; };
    const Gc = 7, regionAt = this.regionAt;
    // which trees grow where (28 Oct, "more variety including tree types"). Woods grow in groves: the land is split into
    // irregular patches (a warped grid of seeded centres), each of one kind of tree and one age, and where two groves
    // meet their trees mix. The kinds follow the region and the ground: oak, beech and birch with stands of pine in the
    // lowland woods, willow carrs and alder in the fen and along the water, spruce and frosted birch in the Frostspine,
    // pines thinning to dead and charred trees into the Cinder Reach; autumn colour in a few lowland woods. A wood's
    // margin is younger and thinner (saplings, bracken, flowering shrubs); poplars line some roads near villages.
    const GV = 46, grove = (x, y) => { const wx = x + (n2(x/34 + 50, y/34, 2) - .5)*30, wy = y + (n2(x/34, y/34 + 50, 2) - .5)*30, gi = Math.floor(wx/GV), gj = Math.floor(wy/GV);
      let d1 = 1e9, d2 = 1e9, k1 = 0, k2 = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++){ const a = gi + di, b = gj + dj, cx = (a + hsh(a, b, 61))*GV, cy = (b + hsh(b, a, 62))*GV, d = (wx - cx)**2 + (wy - cy)**2;
        if (d < d1){ d2 = d1; k2 = k1; d1 = d; k1 = a*7919 + b; } else if (d < d2){ d2 = d; k2 = a*7919 + b; } }
      return Math.sqrt(d2) - Math.sqrt(d1) < 8 && hsh(Math.floor(x), Math.floor(y), 63) < .45 ? k2 : k1; };
    const pick = (list, u) => { let t = 0; for (const e of list) t += e[1]; u *= t; for (const e of list){ u -= e[1]; if (u < 0) return e[0]; } return list[0][0]; };
    /* the woods' leaves by the calendar's month (iq-m5-087, the realism audit: "autumn trees in Thawmoot"): the first
       leaves an olive haze in Thawmoot, spring's fresh green, summer's deep green, in autumn a share of the woods turned
       gold and red (those that turn first by a slow noise, more as the season goes), half bare in Hearthfall, bare twigs
       in winter; autumn's colours never out of autumn (the dead and burnt trees are their own) */
    const LEAF = SN.leaf, autumnal = LEAF === 'turn' || LEAF === 'autumn' || LEAF === 'fall', month = this.month;
    const leafPal = (x, y, h, reg, green) => {
      if (autumnal) return n(x/260 + 70, y/260 + 70, 2) + (SN.turn || 0)*.45 > .7 || h < (SN.turn || 0)*.3 ? (h < .3 ? 3 : h < .5 ? 6 : h < .74 ? 7 : green) : green;
      if (LEAF === 'fresh') return green === 1 || (green === 0 && h < .55) ? 11 : green;
      if (LEAF === 'bud') return green <= 1 ? (h < .5 ? 14 : 11) : green;
      return green; };
    const snowyAt = (reg, y) => reg === 'deepweald' ? !!SN.lowSnow : reg === 'rimefields' || reg === 'hoarfast' ? true : reg === 'skerry' ? SN.grass === 'winter' || !!SN.lowSnow : reg === 'fells' ? SN.grass === 'winter' || SN.grass === 'early' || y < -760 : reg === 'frostspine' ? y < 1700 + (SN.snowY || 0) : reg !== 'cinder' && (SN.lowSnow ? y < 2500 : y < 1100 + (SN.snowY || 0)*.5);
    const bareAt = (x, y) => LEAF === 'bare' || (LEAF === 'fall' && n(x/200 + 40, y/200, 2) > .5), twig = (reg, y) => snowyAt(reg, y) ? 2 : 4;
    // blossom (spring): blackthorn's white in Thawmoot, then wild cherry and pear, then apple's pink and the hawthorn
    const bloomPal = (x, y) => SN.bloom && hsh(Math.floor(x), Math.floor(y), 71) < SN.bloom*.45 ? (hsh(Math.floor(y), Math.floor(x), 72) < (LEAF === 'bud' ? .95 : .55) ? 12 : 13) : -1;
    const brk = autumnal || LEAF === 'bare' ? 10 : LEAF === 'bud' ? 2 : 0, bushPal = LEAF === 'bare' ? 4 : 1;      // bracken russet only in autumn and winter
    const shrubAt = (h3, v, hills) => { const b = month === 0 || month === 1 || month === 2 ? (hills && month === 1 ? 2 : 0) : month === 3 ? (h3 < .5 ? 1 : 4) : month === 4 ? (hills ? 3 : 4) : month === 5 && hills ? 3 : -1;
      return b >= 0 && h3 > .55 ? A.shrub(b, v) : A.bush(bushPal, v); };      // (one bush in three or so in flower: a hedge in bloom, not a field of it)
    // each tree's own shade of its green (the art pass of 11 Dec): a slow patch noise picks darker stands and lighter
    // ones, a hash mixes a few odd ones in; three tones per sprite, drawn once each
    const toneAt = (x, y) => { if (x == null) return 0; const u = n(x/90 + 31, y/90 + 57, 2) + (hsh(Math.floor(x), Math.floor(y), 81) - .5)*.5; return u < .38 ? -1 : u > .66 ? 1 : 0; };
    const TREE = {
      oak: (sz, v, x, y, h, reg) => bareAt(x, y) ? A.bare(sz, v, twig(reg, y)) : A.oak(sz, leafPal(x, y, h, reg, v & 1), v, toneAt(x, y)),
      broad: (sz, v, x, y, h, reg) => bareAt(x, y) ? A.bare(sz, v + 3, twig(reg, y)) : A.tree(sz, leafPal(x, y, h, reg, h < .6 ? 1 : 0), v, toneAt(x, y)),
      birch: (sz, v, x, y, h, reg) => bareAt(x, y) && reg !== 'frostspine' ? A.bare(Math.min(1, sz), v + 5, twig(reg, y)) : A.birch(sz, reg === 'frostspine' && snowyAt(reg, y) ? 9 : autumnal && leafPal(x, y, h, reg, 5) !== 5 ? 7 : LEAF === 'bud' ? 14 : 5, v),
      pine: (sz, v, x, y, h, reg) => A.pine(sz, h < .4 ? 0 : 1, v, snowyAt(reg, y), toneAt(x, y)),
      willow: (sz, v, x, y) => x != null && bareAt(x, y) ? A.bare(Math.min(1, sz), v + 7, 4) : A.willow(sz, v),
      alder: (sz, v, x, y) => x != null && bareAt(x, y) ? A.bare(sz, v + 9, 4) : A.tree(sz, 4, v),
      dead: (sz, v, x, y, h, reg) => A.bare(sz, v, reg === 'gloamfen' ? 3 : reg === 'frostspine' ? 2 : 0),
      poplar: (sz, v, x, y, h, reg) => bareAt(x, y) ? A.bare(sz, v + 11, twig(reg, y)) : A.poplar(sz, autumnal && leafPal(x, y, h, reg, 0) !== 0 ? 7 : LEAF === 'fresh' ? 11 : LEAF === 'bud' ? 14 : 0, v),
      blossom: (sz, v, x, y) => A.tree(sz, bloomPal(x, y) < 0 ? 12 : bloomPal(x, y), v),
      // the Deepweald's giants (iq-m5-187): the oldest crowns, always full grown, evergreen-dark through the year
      giant: (sz, v, x, y, h, reg) => A.oak(2, LEAF === 'bare' && h < .3 ? 4 : v & 1, v)
    };
    const WOODS = REALM_WOODS, WET = REALM_WOODS.wet;      // the one nature table (src/world/rules.js), as the map paints it
    const groveTree = (x, y, h, h3, v, reg, list, edge) => { const key = grove(x, y), age = hsh(key, 65, 6);
      const sp = hsh(Math.floor(x), Math.floor(y), 66) > .92 ? pick(list, hsh(Math.floor(y), Math.floor(x), 67)) : pick(list, hsh(key, 64, 5));      // the odd stranger in a grove
      let sz = age < .22 ? (h3 < .6 ? 0 : 1) : age > .7 ? (h3 < .3 ? 1 : 2) : (h3 < .25 ? 0 : h3 < .7 ? 1 : 2); if (edge) sz = Math.min(sz, 1);
      return {sp, s: TREE[sp](sz, v, x, y, h, reg)}; };
    const wetRivers = near(this.rivers, 24), wetLakes = LAKES.filter(([lx, ly, rx, ry]) => lx + rx*1.6 > X0 && lx - rx*1.6 < X0 + CH && ly + ry*1.6 > Y0 && ly - ry*1.6 < Y0 + CH);
    const wetAt = (x, y) => { for (const [lx, ly, rx, ry] of wetLakes) if (Math.hypot((x - lx)/rx, (y - ly)/ry) < 1.45) return true; for (const [x1, y1, x2, y2, w] of wetRivers) if (segDist(x, y, x1, y1, x2, y2) < w + 13) return true; return false; };
    const nearK = (x, y, d, k) => kAt(x + d, y) === k || kAt(x - d, y) === k || kAt(x, y + d) === k || kAt(x, y - d) === k;
    const farmsteads = PL.hits.filter(q => q.kind === 'village' && Math.abs(q.x - X0 - CH/2) < CH/2 + q.R + 40 && Math.abs(q.y - Y0 - CH/2) < CH/2 + q.R + 40);
    // poplar avenues along some roads on the way into villages and towns, and here and there in open country: one side
    // or both, by the stretch of road
    /* the standing country painted as whole masses (view/realm/mass.js; the user, 15 Dec: "less like a bunch of stickers
       stuck on a wall ... a static 3D layers bunch of trees depending if there's a path through it or not"): a wood's thick
       one canopy, a range one ridged mass, opened wherever a way, a place or a site keeps its room; reckoned over wide
       margins so a crown or a ridge on the chunk's border is the same from both sides */
    let MC = null;
    if (MASS.on){ const P2 = 80, wide = list => list.filter(q => Math.max(q[0], q[2]) > X0 - P2 && Math.min(q[0], q[2]) < X0 + CH + P2 && Math.max(q[1], q[3]) > Y0 - P2 && Math.min(q[1], q[3]) < Y0 + CH + P2), inB = (x, y, r) => x + r > X0 - P2 && x - r < X0 + CH + P2 && y + r > Y0 - P2 && y - r < Y0 + CH + P2;
      const disc = [], seg = [];
      for (const z of PL.zones) if (inB(z.x, z.y, z.r)) disc.push([z.x, z.y, z.r]); for (const q of SITES) if (!q.gone && inB(q.x, q.y, 26)) disc.push([q.x, q.y, 26]); for (const q of PLACES) if (q.dyn && Number.isFinite(q.x) && inB(q.x, q.y, 34)) disc.push([q.x, q.y, 34]);
      for (const [gx, gy] of this.gates) if (inB(gx, gy, 22)) disc.push([gx, gy, 22]); disc.push([NORTH_MARKS.whitecrown[0], NORTH_MARKS.whitecrown[1], 34]); for (const SG of SIGHTS) if (inB(SG.x, SG.y, 24)) disc.push([SG.x, SG.y, 24]);
      for (const [x1, y1, x2, y2] of wide(this.roads)) seg.push([x1, y1, x2, y2, 5]); for (const [x1, y1, x2, y2] of wide(this.trails || [])) seg.push([x1, y1, x2, y2, 3]); for (const [x1, y1, x2, y2, w] of wide(this.rivers)) seg.push([x1, y1, x2, y2, w + 4]);
      for (const q of this.crossings) if (inB(q.x, q.y, 60)) seg.push([q.a[0], q.a[1], q.b[0], q.b[1], 12]);
      const front = PL.zones.filter(z => z.place && inB(z.x, z.y, z.r + 90)).map(z => ({x: z.x, y: z.y, y0: -10, y1: z.r + 90, xr: z.r + 80}));
      const NS = SITES.filter(q => q.x > X0 - 120 && q.x < X0 + CH + 120 && q.y > Y0 - 120 && q.y < Y0 + CH + 120), kindNear = (x, y) => { const k = this.nearSites; this.nearSites = NS; try { return this.kindAt(x, y); } finally { this.nearSites = k; } };
      MC = yield* massSteps({X0, Y0, CH, ox, oy, W: sc.width, H: sc.height, kindAt: kindNear, regionAt, n, n2, dens: (x, y) => n2(x/36 + 13, y/36 + 7, 2), obst: {disc, seg}, lakeAt: (x, y) => this.lakeAt(x, y), front,
        leaf: (x, y, h, reg) => bareAt(x, y) ? -1 : leafPal(x, y, h, reg, h < .6 ? 1 : 0), tone: toneAt, snowy: snowyAt, snowAt: (x, y) => this.snowCover(x, y), winter: SN.grass === 'winter',
        cinderAsh: (x, y) => regionAt(x, y) === 'cinder' && [[18, 0], [-18, 0], [0, 18], [0, -18]].some(([a, b]) => kindNear(x + a, y + b) === 'ash')});      /* (a step of the bake each, spread over frames) */
      if (MC) massCover = MC.cover; }
    const avenue = [];
    for (const [x1, y1, x2, y2] of roads){ const L = Math.hypot(x2 - x1, y2 - y1); if (L < 30) continue; const ux = (x2 - x1)/L, uy = (y2 - y1)/L, hs = hsh(Math.round(x1 + x2), Math.round(y1 + y2), 69);
      if (hs > .55) continue; const sides = hs < .2 ? [-1, 1] : hs < .38 ? [-1] : [1];
      for (let t = 12; t < L - 12; t += 12) for (const sd of sides){ const x = x1 + ux*t - uy*sd*8, y = y1 + uy*t + ux*sd*8; if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
        if (!PL.hits.some(q => Math.hypot(x - q.x, y - q.y) < q.R + 80) && n(x/150 + 90, y/150 + 40, 2) < .7) continue;
        const hp = hsh(Math.round(x), Math.round(y), 68); if (hp < .14 || kAt(x, y) !== 'farm' || blockedAt(x, y, 0)) continue;      // a gap here and there
        avenue.push([x, y]); place(x, y, TREE.poplar(hp < .6 ? 1 : 2, Math.floor(t) % 6, x, y, hp, regionAt(x, y))); } }
    /* where things grow thick and where thin (iq-m5-087, the realism audit: "uniform scatter: boulder polka dots, even
       stumps, lollipop rows"): a slow density field lays the woods in stands with clearings between, the hedgerow trees
       in runs and the field trees in copses, the reeds in beds round the pools, the dead trees of the ash in groves;
       rock comes up in outcrops (crags) where a rock field runs high, never a boulder in every cell; farmsteads stand out
       in the fields by the lanes */
    const dens = (x, y) => n2(x/36 + 13, y/36 + 7, 2), copse = (x, y) => n(x/80 + 41, y/80 + 17, 2);
    const lush = [], game = [], mills = [], LS = LUSH_TUNE;      // (the lushness pass's things and their room, iq-m5-195)
    // the room they keep, on an 8-pixel grid (each entry filed under every cell its circle touches): lushK.push(x, y, r) and lushK.hit(x, y)
    const lushK = {G: new Map(), push([x, y, r]){ for (let j = Math.floor((y - r)/8); j <= Math.floor((y + r)/8); j++) for (let i = Math.floor((x - r)/8); i <= Math.floor((x + r)/8); i++){ const k = (i + 512)*65536 + j + 512, L = this.G.get(k); if (L) L.push(x, y, r); else this.G.set(k, [x, y, r]); } },
      hit(x, y){ const L = this.G.get((Math.floor(x/8) + 512)*65536 + Math.floor(y/8) + 512); if (L) for (let q = 0; q < L.length; q += 3) if ((x - L[q])**2 + (y - L[q + 1])**2 < L[q + 2]*L[q + 2]) return true; return false; }};
    const crags = [], steads = [], GO = 22, LOOK = {peaks: 'frost', hills: 'grey', pines: 'grey', ash: 'basalt', sand: 'sand', farm: 'moss', wood: 'moss'}, THR = {peaks: .64, hills: .63, pines: .66, ash: .62, sand: .66, farm: .72, wood: .69};
    yield;      // (a step of the bake, bakeSteps: placing the scenery spread over frames too)
    for (let j = Math.floor(Y0/GO); j < (Y0 + CH)/GO; j++) for (let i = Math.floor(X0/GO); i < (X0 + CH)/GO; i++){
      const x = i*GO + hsh(i, j, 81)*GO, y = j*GO + hsh(j, i, 82)*GO; if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
      const kind = kAt(x, y), thr = THR[kind]; if (thr == null) continue; const rk = n(x/70 + 51, y/70 + 3, 3) + (hsh(i, j, 83) - .5)*.12; if (rk < thr || blockedAt(x, y, 4)) continue;
      const reg = regionAt(x, y), look = (kind === 'hills' || kind === 'pines') && reg === 'frostspine' && snowyAt(reg, y) ? 'frost' : (kind === 'hills' || kind === 'pines') && reg === 'cinder' ? 'basalt' : kind === 'farm' && !wetAt(x, y) ? 'grey' : LOOK[kind];
      const sz = rk > thr + .12 ? 2 : rk > thr + .05 ? 1 : 0, v = Math.floor(hsh(i, j, 84)*9);
      place(x, y, A.crag(sz, v, look)); crags.push([x, y, 6 + sz*4]);
      for (let k = 0; k < sz; k++){ const a = hsh(i*5 + k, j, 85)*Math.PI*2, d = 8 + sz*4 + hsh(j, i*5 + k, 86)*6, sx = x + Math.cos(a)*d, sy = y + Math.sin(a)*d*.8;      // its lesser stones about it
        if (kAt(sx, sy) === kind && !blockedAt(sx, sy, 0)){ place(sx, sy, k ? A.rock(0, v + k, look === 'frost') : A.crag(0, v + k + 3, look)); crags.push([sx, sy, 5]); } } }
    const onCrag = (x, y) => { for (const [cx, cy, r] of crags) if ((x - cx)**2 + (y - cy)**2 < r*r) return true; for (const [sx, sy] of steads) if (Math.abs(x - sx) < 18 && Math.abs(y - sy) < 18) return true;
      for (const pts of tracks) for (let k = 0; k < pts.length; k += 2) if (Math.abs(x - pts[k][0]) < 3 && Math.abs(y - pts[k][1]) < 3) return true;
      for (const [yx, yy] of yardsK) if (Math.abs(x - yx) < 9 && Math.abs(y - yy) < 8) return true;
      return lushK.hit(x, y); };      // (nor in its yard)      // (nothing grows on a farm's track, iq-m5-145)
    // farmsteads out in the fields, near a lane, never on one
    const wins = [], smokes = [], GF = 58, tracks = [], beasts = [], yardsK = [];
    yield;      // (a step of the bake, bakeSteps: placing the scenery spread over frames too)
    for (let j = Math.floor(Y0/GF); j < (Y0 + CH)/GF; j++) for (let i = Math.floor(X0/GF); i < (X0 + CH)/GF; i++){
      const x = i*GF + 10 + hsh(i, j, 91)*(GF - 20), y = j*GF + 10 + hsh(j, i, 92)*(GF - 20); if (x < X0 + 4 || x >= X0 + CH - 4 || y < Y0 + 4 || y >= Y0 + CH - 4 || hsh(i, j, 93) > .42) continue;
      if (kAt(x, y) !== 'farm' || kAt(x - 14, y - 10) !== 'farm' || kAt(x + 10, y + 8) !== 'farm' || blockedAt(x, y, 9) || onCrag(x, y) || wetAt(x, y)) continue;
      let rdm = 99; for (const [x1, y1, x2, y2] of roads){ const dd = segDist(x, y, x1, y1, x2, y2); if (dd < rdm) rdm = dd; } if (rdm > 44) continue;
      const reg = regionAt(x, y), sp = A.farmstead(Math.floor(hsh(i, j, 94)*40), reg, this.roofSnow(x, y), !!SN.rick && hsh(j, i, 95) < SN.rick);
      place(x, y, sp); steads.push([x, y]); for (const [wx, wy] of sp.win) wins.push([IX(x, y) + wx, IY(x, y) + wy, hsh(wx + i, wy + j, 96)]); if (sp.smoke) smokes.push([IX(x, y) + sp.smoke[0], IY(x, y) + sp.smoke[1]]);
      /* (iq-m5-145, iq-m5-087's proposal) its yard before the house: a track worn to the door from the nearest road (in this
         chunk: its ground is painted here; a road beyond it leaves a short track to the yard's gate), and its beasts, out
         in it by day (drawn live: RealmMap.draw), by the country: cattle and hens in the farmland, sheep in the hills and
         the fen. A farm on the Frostspine's snow keeps its beasts in */
      const fl = sp.flip, door = fl ? [x + 3, y + 9] : [x - 11, y + 7], yard = fl ? [x + 9, y + 19] : [x - 4, y + 16]; yardsK.push(yard);
      let best = null, bd = 1e9; for (const [x1, y1, x2, y2] of roads){ const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, tt = Math.max(0, Math.min(1, ((door[0] - x1)*dx + (door[1] - y1)*dy)/l2)), px = x1 + dx*tt, py = y1 + dy*tt, dd = Math.hypot(px - door[0], py - door[1]);
        if (px < X0 + 2 || px > X0 + CH - 2 || py < Y0 + 2 || py > Y0 + CH - 2) continue; if (dd < bd){ bd = dd; best = [px, py]; } }
      const end = best && bd < 60 ? best : [door[0] + (yard[0] - door[0])*2.2, door[1] + (yard[1] - door[1])*2.2], mid = [(door[0] + end[0])/2 + (hsh(i, j, 97) - .5)*8, (door[1] + end[1])/2 + (hsh(j, i, 98) - .5)*8];
      const pts = []; for (let k = 0; k <= 1.0001; k += 1/Math.max(4, Math.hypot(end[0] - door[0], end[1] - door[1])*1.5)){ const u = 1 - k; pts.push([u*u*door[0] + 2*u*k*mid[0] + k*k*end[0], u*u*door[1] + 2*u*k*mid[1] + k*k*end[1]]); }
      tracks.push(pts);
      if (LS.on && hsh(i, j, 104) < LS.well) for (const wl of fl ? [[x + 15, y + 12], [x + 2, y + 22]] : [[x + 4, y + 21], [x - 13, y + 12]]){      // the farm's well beside its yard, off its track (iq-m5-195)
        if (!blockedAt(wl[0], wl[1], 1) && !pts.some(([px2, py2]) => Math.abs(px2 - wl[0]) < 3 && Math.abs(py2 - wl[1]) < 3)){ place(wl[0], wl[1], A.well()); lushK.push([wl[0], wl[1], 4]); lush.push(['well', wl[0], wl[1], 3]); break; } }
      const snowIn = this.roofSnow(x, y) >= 2, reg2 = regionAt(x, y), sheepy = reg2 === 'frostspine' || reg2 === 'gloamfen' || kAt(x, y) === 'hills';
      if (!snowIn){ const n = 2 + Math.floor(hsh(i, j, 99)*3); for (let k = 0; k < n; k++){ const kind = k === n - 1 && !sheepy ? 'hen' : sheepy ? 'sheep' : 'cow';
        beasts.push([yard[0] + (hsh(i + k, j, 100) - .5)*9, yard[1] + (hsh(j, i + k, 101) - .5)*5, kind, Math.floor(hsh(k, i + j, 102)*9), hsh(i, j + k, 103)*6]); } } }
    // the farm tracks worn into the ground: packed earth with a grassy crown, under everything that stands
    yield;      // (a step of the bake, bakeSteps: placing the scenery spread over frames too)
    for (const pts of tracks){ for (let k = 0; k < pts.length; k++){ const [tx, ty] = pts[k]; if (tx < X0 || tx >= X0 + CH || ty < Y0 || ty >= Y0 + CH) continue; const sx = Math.round(IX(tx, ty) - minIX), sy = Math.round(IY(tx, ty) - minIY);
      gg.fillStyle = P.road[k % 5 === 2 ? 3 : 2]; gg.fillRect(sx, sy, 1, 1); gg.fillStyle = P.road[1]; gg.fillRect(sx + 1, sy, 1, 1); if (k % 4 === 1){ gg.fillStyle = P.road[2]; gg.fillRect(sx - 1, sy, 1, 1); } } }
    /* the open country filled (iq-m5-195, the lushness pass the user agreed on 27 Oct): a windmill out on a rise near the
       farms, ruins in the open land (a broken tower, a roofless chapel, a ring of standing stones, a tumbled wall, a cairn
       on the tops), the fields' bounds standing up out of the ground where the ground paints them (hedgerows in the
       lowland, drystone walls in the uplands, the north and the Cinder Reach, wattle hurdles in the fen) and the uplands'
       walled pastures, and the wild things (deer by the woods and on the hills, hares in the fields, herons by the water).
       All seeded by position, laid before the trees so the trees keep their room (lushK), never on a road, the water, a
       place, a site, a crossing or a farm's track and yard; view only (the sim never reads the map) */
    yield;      // (a step of the bake, bakeSteps: placing the scenery spread over frames too)
    if (LS.on){
      const nearStead = (x, y, r) => steads.some(([sx, sy]) => Math.hypot(x - sx, y - sy) < r) || farmsteads.some(q => Math.hypot(x - q.x, y - q.y) < q.R + r);
      const clear = (x, y, r) => !blockedAt(x, y, r) && !onCrag(x, y) && !onCrag(x + r*.7, y) && !onCrag(x - r*.7, y) && !onCrag(x, y + r*.7) && !onCrag(x, y - r*.7);
      const keep = (k, x, y, r) => { lushK.push([x, y, r]); lush.push([k, x, y, r]); };
      // a windmill on the highest of a few spots near the farms (one in a chunk at most)
      if (hsh(ci, cj, 151) < LS.mill){ let best = null, bh = -1e9;
        for (let k = 0; k < 16; k++){ const x = X0 + 20 + hsh(ci*16 + k, cj, 152)*(CH - 40), y = Y0 + 20 + hsh(cj, ci*16 + k, 153)*(CH - 40);
          if (kAt(x, y) !== 'farm' || kAt(x + 7, y + 7) !== 'farm' || kAt(x - 7, y - 7) !== 'farm' || wetAt(x, y) || !clear(x, y, 9) || !(nearStead(x, y, 170) || this.field(x + 20, y).k || this.field(x - 20, y).k)) continue;
          const hz = riseAt(x, y); if (hz > 0 && hz > bh){ bh = hz; best = [x, y]; } }      // (place7: on a rise, never in a hollow: the atlas's windmill on exposed high ground)
        if (best){ const [x, y] = best, reg = regionAt(x, y), look = reg === 'gloamfen' ? 'tar' : reg === 'frostspine' || reg === 'cinder' ? 'stone' : 'white', sp = A.towerMill(ci*31 + cj, look, this.roofSnow(x, y));
          place(x, y, sp); keep('mill', x, y, 8); mills.push({x: IX(x, y) + sp.hub[0], y: IY(x, y) + sp.hub[1], ph: hsh(ci, cj, 154)*6}); } }
      // ruins in the open country, now and then, by the ground and the country
      const GRU = 96;
      for (let j = Math.floor(Y0/GRU); j < (Y0 + CH)/GRU; j++) for (let i = Math.floor(X0/GRU); i < (X0 + CH)/GRU; i++){
        if (hsh(i, j, 161) > LS.ruin) continue; const x = i*GRU + 14 + hsh(i, j, 162)*(GRU - 28), y = j*GRU + 14 + hsh(j, i, 163)*(GRU - 28); if (x < X0 + 4 || x >= X0 + CH - 4 || y < Y0 + 4 || y >= Y0 + CH - 4) continue;
        const kind = kAt(x, y), reg = regionAt(x, y), u = hsh(j, i, 164), pool = kind === 'marsh' && n2(x/22, y/22, 2) > .45;
        const opts = kind === 'peaks' ? ['cairn', 'cairn', 'ring'] : kind === 'hills' ? (reg === 'cinder' ? ['tower', 'wall'] : ['cairn', 'ring', 'tower', 'wall']) : kind === 'farm' ? (this.field(x, y).k ? null : ['chapel', 'tower', 'wall', 'ring'])
          : kind === 'marsh' ? (pool ? null : ['chapel', 'wall']) : kind === 'wood' ? (dens(x, y) < .34 ? ['chapel', 'ring', 'tower'] : null) : kind === 'ash' ? ['tower', 'wall'] : null;
        if (!opts) continue; let rk = opts[Math.floor(u*opts.length)]; if (rk === 'ring' && (riseAt(x, y) <= 0 || blockedAt(x, y, 9 + RING_OFF))) rk = kind === 'peaks' ? 'cairn' : kind === 'farm' || kind === 'wood' ? 'chapel' : 'tower';      // (place7, the atlas: standing stones on a visible rise, well away from busy ways; elsewhere the ruin it would be)
        const R = {chapel: 11, ring: 9, tower: 6, wall: 8, cairn: 5}[rk];
        if (kAt(x + R, y) !== kind || kAt(x - R, y) !== kind || kAt(x, y + R) !== kind || kAt(x, y - R) !== kind || wetAt(x, y) || !clear(x, y, R) || nearStead(x, y, 26)) continue;
        const pk = reg === 'cinder' || kind === 'ash' ? 'dark' : kind === 'marsh' || reg === 'gloamfen' ? 'moss' : snowyAt(reg, y) || kind === 'peaks' ? 'frost' : 'stone';
        place(x, y, A.ruin(rk, Math.floor(hsh(i, j, 165)*5), pk)); keep('ruin:' + rk, x, y, R); }
      // the fields' bounds: each field block's west and north edge, and its strips' edges, stood up where the ground
      // paints a hedge; in the uplands, walled pastures on the field grid. A gateway in most runs, a gap here and there
      const F = this.FS, BL = 8, bloom = (SN.bloom || 0) >= .7 && LEAF === 'fresh';
      // snow on a bound only where the ground under it is painted under snow (the same test as the ground's)
      const groundSnow = (x, y) => { if (!snowLand) return false; const rg = regionAt(x, y); if (rg === 'cinder') return false; const sv = n(x/60 + 3, y/60, 3)*.75 + n2(x/14 + 9, y/14, 2)*.25;
        return rg === 'frostspine' ? sv + (fLine - y)/1800 > .74 : !!lowSnow && sv + (2400 - y)/5000 > 1 - lowSnow*.75; };
      const FM = FIELD_WARP.on ? Math.ceil((FIELD_WARP.a + FIELD_WARP.b)/2/F) + 1 : 0;      // (the plan's blocks whose bounds may bend into this chunk)
      for (let j = Math.floor(Y0/F) - FM; j < (Y0 + CH)/F + FM; j++) for (let i = Math.floor(X0/F) - FM; i < (X0 + CH)/F + FM; i++){
        const dir = hsh(j, i, 3) < .5, ns = 1 + Math.floor(hsh(i, j, 8)*3), lines = [[1, i*F + 1.1, j*F, 'w'], [0, j*F + 1.1, i*F, 'n']];      // (as field() splits a block)
        for (let st = 1; st < ns; st++) lines.push(dir ? [0, j*F + st*F/ns + 1.1, i*F, 's'] : [1, i*F + st*F/ns + 1.1, j*F, 's']);
        for (const [axis, fix, from, side] of lines){ const [mx, my] = this.fieldUnwarp(axis ? fix : from + F/2, axis ? from + F/2 : fix); const k0 = kAt(mx, my);
          const upland = k0 === 'hills' && side !== 's' && hsh(i*2 + axis, j, 141) < LS.upland; if (k0 !== 'farm' && !upland) continue;
          const reg = regionAt(mx, my);
          const kind = upland || reg === 'frostspine' || reg === 'cinder' || nearK(mx, my, 22, 'hills') ? 'wall' : reg === 'gloamfen' || nearK(mx, my, 16, 'marsh') ? 'wattle' : 'hedge';
          const look = reg === 'cinder' ? 'dark' : reg === 'gloamfen' ? 'moss' : 'grey', np = Math.round(F/BL), gate = Math.floor(hsh(i*3 + axis, j + (side === 's' ? 7 : 0), 145)*np), hasGate = hsh(j, i*3 + axis, 146) < LS.gate;
          for (let q = 0; q < np; q++){ if (q === gate && hasGate) continue; const c0 = from + (q + .5)*BL, [x, y] = this.fieldUnwarp(axis ? fix : c0, axis ? c0 : fix); if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
            const hq = hsh(Math.round(x*3), Math.round(y*3), 147); if (kind === 'hedge' && hq < LS.gap) continue;      // (a hedge thins here and there; a wall and a hurdle run on to their gate)
            const e1 = axis ? [x, y - BL/2 + .5] : [x - BL/2 + .5, y], e2 = axis ? [x, y + BL/2 - .5] : [x + BL/2 - .5, y];
            let ok = !blockedAt(x, y, BL/2 + 1); if (ok) for (const [px2, py2] of [[x, y], e1, e2]){ const kk = kAt(px2, py2); if (upland ? kk !== 'hills' : kk !== 'farm'){ ok = false; break; } if (!upland){ const f = this.field(px2, py2); if (!f.hedge || (kind === 'hedge' && !f.k)){ ok = false; break; } } if (onCrag(px2, py2)){ ok = false; break; } }      // (blocked once for the whole piece: its ends lie within BL/2 of its middle)
            if (!ok) continue;
            const snow = groundSnow(x, y), sp = A.bound(kind, axis, Math.floor(hq*97), {len: BL, leaf: LEAF, snow, bloom: kind === 'hedge' && bloom, look: snow && look === 'grey' ? 'frost' : look, tumbled: kind === 'wall' && hq > .93});
            place(x, y, sp, x + y + (axis ? 0 : .01)); lush.push([kind, x, y, BL/2]);
            if (kind !== 'hedge') for (let e = -1; e <= 1; e++) lushK.push([x + (axis ? 0 : e*3), y + (axis ? e*3 : 0), 2.5]); } } }      // (no tree grows out of a wall or a hurdle; a hedge keeps its hedgerow trees)
      // the wild things, few and gentle: a small herd of deer by the woods' edge or out on the hills, a hare in the
      // fields, a heron at the edge of the fen's pools and by the rivers; kept with room round them so no tree stands
      // before them; out by day only (RealmMap.draw)
      const GW = 48;
      for (let j = Math.floor(Y0/GW); j < (Y0 + CH)/GW; j++) for (let i = Math.floor(X0/GW); i < (X0 + CH)/GW; i++){
        if (hsh(i, j, 171) > LS.game*(kAt(i*GW + GW/2, j*GW + GW/2) === 'marsh' ? 2.5 : 1)) continue; let x = i*GW + 8 + hsh(i, j, 172)*(GW - 16), y = j*GW + 8 + hsh(j, i, 173)*(GW - 16); if (x < X0 + 4 || x >= X0 + CH - 4 || y < Y0 + 4 || y >= Y0 + CH - 4) continue;
        if (kAt(x, y) === 'marsh') for (let k = 0; k < 8; k++){ const pv0 = n2(x/22, y/22, 2); if (pv0 > .5 && pv0 < .555) break; x = i*GW + 8 + hsh(i*8 + k, j, 180)*(GW - 16); y = j*GW + 8 + hsh(j, i*8 + k, 181)*(GW - 16); }      // (a heron at a pool's edge, if the cell has one)
        const kind = kAt(x, y), reg = regionAt(x, y), pv = kind === 'marsh' ? n2(x/22, y/22, 2) : 0;
        const who = kind === 'marsh' ? (pv > .5 && pv < .555 ? 'heron' : null) : kind === 'hills' && reg !== 'cinder' ? 'deer' : kind === 'farm' ? (wetAt(x, y) ? 'heron' : !this.field(x, y).k && nearK(x, y, 16, 'wood') ? 'deer' : 'hare') : null;
        if (!who) continue; const n = who === 'deer' ? 2 + Math.floor(hsh(i, j, 174)*3) : who === 'hare' && hsh(j, i, 175) < .3 ? 2 : 1;
        for (let k = 0; k < n; k++){ const ax = x + (k ? (hsh(i + k, j, 176) - .5)*12 : 0), ay = y + (k ? (hsh(j, i + k, 177) - .5)*8 : 0);
          if (kAt(ax, ay) !== kind || !clear(ax, ay, 2)) continue;
          const v = who === 'hare' ? (reg === 'frostspine' && SN.grass === 'winter' ? 1 : 0) : Math.floor(hsh(i + k, j + k, 178)*9);
          game.push([ax, ay, who, v, hsh(k, i + j, 179)*6]); keep('game:' + who, ax, ay, 7); } }
      // the fen's peat grounds, eel traps and withy fences; the Cinder Reach's old workings (iq-m5-209, view/realmdress209.js)
      dress209({X0, Y0, CH, gg, minIX, minIY, kAt, regionAt, n2, field: (x, y) => this.field(x, y), blockedAt, clear, keep, place, lushK, lush, LEAF, nearStead, wetAt});
    }
    yield; let stepN = 0;      // (a step of the bake, bakeSteps: placing the scenery spread over frames too)
    for (let j = Math.floor(Y0/Gc); j < (Y0 + CH)/Gc; j++) for (let i = Math.floor(X0/Gc); i < (X0 + CH)/Gc; i++){ if ((++stepN & 63) === 0) yield;      // (every 64 cells a step)
      const h = hsh(i, j, this.seed), x = i*Gc + hsh(i, j, 11)*Gc, y = j*Gc + hsh(j, i, 12)*Gc; if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
      const kind = kAt(x, y), v = Math.floor(hsh(i, j, 13)*6);
      if (kind === 'sea') continue;
      if (kind === 'sand'){ if (h < .22 && kAt(x + 7, y) !== 'sea' && n2(x/18 + 3, y/18, 2) > .48 && !blockedAt(x, y, 0) && !onCrag(x, y)) place(x, y, A.marram(v + (i & 7))); continue; }      // marram on the dunes, back from the strand
      if (kind === 'marsh'){ const pv = n2(x/22, y/22, 2); if (pv > .56){ if (pv < .61 && h < .6) place(x, y, A.reeds(v)); continue; } }      // reeds standing in the shallows round each pool
      if (kind === 'cloud'){ newScenery({kind, x, y, h, v, place, cov: covAt ? covAt(x, y) : 1}); continue; }
      if (blockedAt(x, y, 0) || onCrag(x, y)) continue;
      if (avenue.length && avenue.some(([qx, qy]) => Math.abs(qx - x) < 5 && Math.abs(qy - y) < 5)) continue;
      const h3 = hsh(j, i, 15), reg = regionAt(x, y), d = dens(x, y);
      if (newScenery({kind, x, y, h, h3, v, d, reg, place, n, A, NA, TREE, copse, shrubAt, flowers: SN.flowers})) continue;      // the new land's own (view/newland.js)
      if (kind === 'wood'){ const edge = kAt(x + 12, y) !== 'wood' || kAt(x - 12, y) !== 'wood' || kAt(x, y + 12) !== 'wood' || kAt(x, y - 12) !== 'wood', list = reg !== 'frostspine' && wetAt(x, y) ? WET : WOODS[reg] || WOODS.heartland;
        if (!edge){ if (d < (reg === 'deepweald' ? .26 : .34)){ // a clearing: open grass, a few young trees coming up, flowers in their season
            if (h < .05 && SN.flowers) place(x, y, A.flowers(v)); else if (h < .1) place(x, y, h3 < .5 ? A.bracken(brk, v) : shrubAt(h3, v, false)); else if (h < .13) place(x, y, A.sapling(LEAF === 'bare' ? -1 : 11, v)); }
          else { const p = reg === 'deepweald' ? (d < .45 ? .62 : .95) : d < .45 ? .38 : .84; if (h < p){      /* (the Deepweald's canopy massed, iq-m5-187) */ const t = groveTree(x, y, h, h3, v, reg, list, false); place(x, y, d > .6 && h3 > .6 && t.sp !== 'pine' ? TREE[t.sp](2, v, x, y, h, reg) : t.s); }      // the oldest trees in the thick of the stand
            else if (h < p + .06) place(x, y, h3 < .5 ? A.bracken(reg === 'gloamfen' ? 4 : brk, v) : A.bush(bushPal, v)); else if (h < p + .075) place(x, y, A.mossyRock(0, v)); } }
        else if (h < (d < .4 ? .2 : .44)) place(x, y, groveTree(x, y, h, h3, v, reg, list, true).s);
        else if (h < .56){ const sp = groveTree(x, y, h, h3, v, reg, list, true).sp; place(x, y, A.sapling(sp === 'pine' ? -1 : sp === 'birch' ? 5 : sp === 'willow' ? 8 : sp === 'alder' ? 4 : LEAF === 'bare' ? -1 : leafPal(x, y, h3, reg, 0), v)); }
        else if (h < .64) place(x, y, h3 < .5 ? A.bracken(brk, v) : A.bush(bushPal, v));
        else if (h < .68) place(x, y, shrubAt(h3, v, false)); }
      else if (kind === 'farm'){ const f = this.field(x, y);
        if (f.k){ // the hedges' trees in runs along them, not one at every corner; hedge shrubs in flower in their month
          if ((f.u < 3 || f.v < 3) && f.hedge){ const run = copse(x, y);
            if (h < (run > .58 ? .17 : .022)){ const bp = bloomPal(x, y); place(x, y, bp > 0 ? TREE.blossom(h3 < .3 ? 0 : 1, v, x, y) : TREE[h3 < .5 ? 'oak' : h3 < .78 ? 'broad' : h3 < .9 ? 'poplar' : 'birch'](h3 < .15 ? 2 : h3 < .6 ? 1 : 0, v, x, y, h, reg)); }
            else if (h < (LS.on ? .07 : .32)) place(x, y, h < .1 ? shrubAt(h3, v, false) : A.bush(h < .2 ? 0 : bushPal, v)); }
          else if (f.k === 'wheat' && SN.rick && (SN.field[0] === 'stubble' || SN.field[0] === 'gold') && h > 1 - .02*SN.rick) place(x, y, A.haystack(v));
          else if (h < .08 && wetAt(x, y)) place(x, y, TREE.willow(h < .03 ? 2 : 1, v, x, y)); }
        else { const wet = wetAt(x, y), stead = farmsteads.some(q => { const dd = Math.hypot(x - q.x, y - q.y); return dd > q.R*1.05 + 2 && dd < q.R*1.05 + 18; }), c = copse(x, y);
          if (wet && h < .14) place(x, y, TREE.willow(h < .04 ? 2 : h < .09 ? 1 : 0, v, x, y));      // willows along the banks
          else if (c > .64 && h < .42){ const bp = bloomPal(x, y); place(x, y, bp > 0 && h3 < .35 ? TREE.blossom(1, v, x, y) : TREE[h3 < .5 ? 'oak' : h3 < .8 ? 'broad' : 'birch'](h < .14 ? 2 : h < .3 ? 1 : 0, v, x, y, h, reg)); }      // a copse in the pasture
          else if (h < .012) place(x, y, TREE[h3 < .6 ? 'oak' : 'broad'](2, v, x, y, h, reg));      // the odd great tree standing alone
          else if (stead && h < .066) place(x, y, TREE.poplar(h < .058 ? 1 : 2, v, x, y, h3, reg));      // poplars round the farmsteads
          else if (c > .55 && h < .5) place(x, y, h3 < .4 ? shrubAt(h3, v, false) : A.bush(bushPal, v));
          else if (SN.flowers && h < .03 + .06*SN.flowers && copse(x + 300, y) > .5) place(x, y, A.flowers(v)); } }
      else if (kind === 'hills'){
        if (reg === 'fells'){ const sn = this.snowCover(x, y);      // the High Fells' meadows: larch in stands, flowers in summer, juniper and scree between (iq-m5-187)
          if (d > .62 ? h < .34 : h < .015) place(x, y, A.pine(h < .14 ? 1 : 0, 0, v, sn)); else if (!sn && SN.flowers && h < .05 + .04*SN.flowers) place(x, y, A.flowers(v)); else if (!sn && h < .12 && d < .45) place(x, y, A.bush(bushPal, v)); }
        else if (reg === 'deepweald'){ if (h < .1) place(x, y, groveTree(x, y, h, h3, v, reg, WOODS.deepweald, true).s); else if (SN.flowers && h < .16) place(x, y, A.flowers(v)); else if (h < .24) place(x, y, A.bracken(brk, v)); }      // a glade in the old forest
        else if (reg === 'frostspine' || reg === 'skerry' || reg === 'hoarfast'){ const sn = reg === 'frostspine' ? snowyAt(reg, y) : this.snowCover(x, y); if (d > .56 ? h < .5 : h < .03) place(x, y, A.pine(d > .66 && h < .25 ? 2 : h < .2 ? 1 : 0, h3 < .5 ? 0 : 1, v, sn));      // spruce in stands on the flanks
          else if (d > .5 && h < .58) place(x, y, A.birch(h < .54 ? 1 : 0, sn ? 9 : LEAF === 'bud' ? 14 : 5, v)); else if (!sn && h < .62 && d < .4) place(x, y, h3 < .5 ? A.bracken(brk, v) : shrubAt(h3, v, true)); }
        else if (reg === 'cinder'){ const burnt = nearK(x, y, 16, 'ash');
          if (d > .58 && h < .32) place(x, y, burnt ? A.bare(h < .12 ? 1 : 0, v, h3 < .6 ? 1 : 0) : A.pine(h < .15 ? 1 : 0, 1, v, false));      // dead and dying pine in stands
          else if (burnt && d > .62 && h < .38) place(x, y, A.stump(v, true)); else if (h < .02) place(x, y, A.bare(0, v, 0)); else if (d < .4 && h < .1) place(x, y, h3 < .3 ? A.bracken(brk, v) : A.bush(2, v)); }
        else { if (d > .6 ? h < .42 : h < .015){ const sp = h3 < .35 ? 'pine' : h3 < .65 ? 'birch' : 'oak'; place(x, y, sp === 'pine' ? A.pine(h < .2 ? 1 : 0, 0, v, snowyAt(reg, y)) : TREE[sp](h < .2 ? 1 : 0, v, x, y, h3, reg)); }
          else if (copse(x, y) > .56 && h < .3) place(x, y, shrubAt(h3, v, true)); else if (d < .42 && h < .12) place(x, y, A.bracken(brk, v));
          else if (h < .14 && n(x/50, y/50) > .58) place(x, y, A.hill(v, 2), x + y - 6); } }
      else if (kind === 'pines'){
        if (reg === 'cinder'){ // the pinewoods of the Cinder Reach give way to dead and charred trees towards the ash
          if (nearK(x, y, 18, 'ash')){ if (d > .5 && h < .42) place(x, y, A.bare(h3 < .3 ? 0 : 1, v, h3 < .55 ? 1 : 0)); else if (d > .62 && h < .5) place(x, y, A.stump(v, true)); else if (h < .12) place(x, y, A.pine(0, 1, v, false)); }
          else { if (d > .36 ? h < .62 : h < .12) place(x, y, A.pine(d > .6 && h < .3 ? 2 : h < .26 ? 1 : 0, h < .15 ? 0 : 1, v, false)); else if (h < .68) place(x, y, A.bare(h3 < .5 ? 1 : 2, v, 0)); } }
        else { const sn = snowyAt(reg, y); if (d > .34 ? h < .66 : h < .1) place(x, y, groveTree(x, y, h, h3, v, reg, WOODS.frostspine, d < .44).s); else if (d < .34 && h < .14) place(x, y, A.sapling(-1, v)); else if (!sn && h < .7) place(x, y, A.bracken(brk, v)); } }
      else if (kind === 'marsh'){ const pv = n2(x/22, y/22, 2), c = copse(x, y);
        if (pv > .47 ? h < .6 : d > .62 && h < .45) place(x, y, A.reeds(v));      // reed beds about the pools and in the wettest hollows
        else if (c > .6 && h < .4) place(x, y, h3 < .6 ? TREE.willow(h < .2 ? 1 : 0, v, x, y) : TREE.alder(h < .2 ? 1 : 0, v, x, y));      // a willow carr
        else if (h < .015) place(x, y, h3 < .5 ? A.bare(h3 < .25 ? 0 : 1, v, 3) : A.deadTree(v)); else if (h < .05) place(x, y, h3 < .3 ? A.bracken(4, v) : A.bush(4, v)); }
      else if (kind === 'ash'){ const edge = nearK(x, y, 14, 'pines') || nearK(x, y, 14, 'hills'), fis = Math.abs(n(x/30, y/30, 2) - .5);
        if (d > .62 && h < .3) place(x, y, h3 < .45 ? A.deadTree(v) : A.bare(h3 < .75 ? 0 : 1, v, 1));      // a grove of dead and burnt trees
        else if (fis < .025 && h < .16 && y >= NORTH_EDGE){ place(x, y, A.vent(v)); const vk = (Math.round(x) + 4096)*16384 + Math.round(y) + 4096; if (!this.ventSeen.has(vk)){ this.ventSeen.add(vk); this.vents.push([IX(x, y), IY(x, y) - 9]); } }      // the vents along the fissures
        else if (edge && d > .5 && h < .2) place(x, y, h3 < .45 ? A.bare(h3 < .2 ? 1 : 0, v, h3 < .3 ? 1 : 0) : A.stump(v, true));      // the burnt edge of the woods
        else if (h < .1 && n2(x/40 + 5, y/40, 2) > .62) place(x, y, A.bush(2, v)); }
      else if (kind === 'peaks'){ if (y > 1700 && d > .55 && h < .3) place(x, y, A.pine(1, 1, v, true)); }
      else if (kind === 'rime'){ if (reg === 'hoarfast'){ const nz = n(x/130 + 21, y/130 + 7, 3), pr = Math.abs(n(x/60 + 3, y/60 + 17, 2) - .5); if (nz > .7 && h < .05) place(x, y, NA.nunatak(v), x + y + 4); else if (pr < .018 && h < .3) place(x, y, NA.pressure(v)); else if (h < .006) place(x, y, A.rock(0, v, true)); } else if (d > .7 && h < .2) place(x, y, A.pine(0, 1, v, true)); else if (h < .012) place(x, y, A.rock(0, v, true)); }      // the Rimefields: a rimed pine wood here and there, a rock out of the snow; the ice sheet bare
      else if (kind === 'glass'){ // the Shatter (M6.7): plates in ridges, star-glass in clusters, craters here and there
        /* (the second pass, iq-m5-352): formations in clusters, each of several kinds and sizes: mesas of the red rock in
           strata where the ground is highest, upthrust plates along their ridges, craters with star-glass breaking up round
           their lips and now and then a great spire, scree fans, hardy rust-brush in the low ground */
        const ridge = n(x/80 + 15, y/80 + 41, 3), mz = n(x/150 + 5, y/150 + 9, 3), cz = n(x/55 + 2, y/55 + 33, 2), lowz = n2(x/40 + 8, y/40 + 51, 2);
        if (mz > .52 && h < (mz > .6 ? .12 : .07)) place(x, y, NA.mesa(v, mz > .74 && h < .04 ? 2 : h3 < .5 ? 1 : 0), x + y + 6);
        else if (ridge > .6 && h < .1 + (ridge - .6)*1.4) place(x, y, NA.plates(v, ridge > .72 && h < .07 ? 2 : h < .1 ? 1 : 0));
        else if (cz > .72){ if (h < .022) place(x, y, NA.crater(v, cz > .78 ? 2 : 1), x + y - 14); else if (h < .05) place(x, y, h3 < .12 ? NA.spire(v) : NA.shard(v)); else if (h < .08) place(x, y, NA.scree(v), x + y - 8); }
        else if (h < .003) place(x, y, NA.spire(v));
        else if (lowz > .5 && h < .1) place(x, y, NA.scrub(v));
        else if (h < .02) place(x, y, h3 < .35 ? NA.shard(v) : NA.scree(v), x + y - 8); }
      else if (kind === 'tundra'){ const sn = this.snowCover(x, y);      // the Hoarfast (M6.7): tussocks and heath, boulders the ice left, a cairn on the ways
        if (h < .22 && d > .4) place(x, y, NA.tussock(v, sn)); else if (h < .012) place(x, y, A.crag(h3 < .5 ? 0 : 1, v, 'frost')); else if (h < .016 && SN.grass !== 'winter') place(x, y, A.bush(4, v)); }      // the Rimefields: a rimed pine wood here and there, a rock out of the snow
    }
    // mountains, on a coarser grid, biggest where the ground is highest
    const Gm = 38;
    yield;      // (a step of the bake, bakeSteps: placing the scenery spread over frames too)
    if (!(MASS.on && MASS.peaks)) for (let j = Math.floor(Y0/Gm); j < (Y0 + CH)/Gm; j++) for (let i = Math.floor(X0/Gm); i < (X0 + CH)/Gm; i++){      /* (the ranges painted as one mass when MASS.peaks: view/realm/mass.js) */
      const x = i*Gm + hsh(i, j, 21)*Gm*.8, y = j*Gm + hsh(j, i, 22)*Gm*.8; if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
      if (kAt(x, y) !== 'peaks' || blockedAt(x, y, 6)) continue;
      if (zones.some(z => z.place && y > z.y - 10 && y - z.y < z.r + 90 && Math.abs(x - z.x) < z.r + 80)) continue; const ridge = n(x/170 + 30, y/170, 3); if (ridge < .5 || hsh(i, j, 24) < .3) continue;      // the mountains stand in ranges along ridges, with high moor between      // (never a mountain in front of a place, hiding its houses: iq-m5-189, Morrandt under the peaks)
      const e = n(x/120, y/120, 3) + (1800 - y)/4000 + (ridge - .5), sz = e > .7 ? 2 : e > .52 ? 1 : 0;
      place(x, y, A.mountain(sz, Math.floor(hsh(i, j, 23)*5), sz === 2 || y < 1500 ? .38 : sz === 1 ? .22 : 1)); }
    // the north's dressing (M6.7, iq-m5-352): the ice sheet's front, floes on the northern sea in winter and spring, seals
    // on the skerries, summer shielings on the Fells' meadows, Steinholt's field of stones, cairns with ribbons on the ways
    yield;      // (a step of the bake, bakeSteps: placing the scenery spread over frames too)
    if (Y0 < NORTH_EDGE){ const GN2 = 18, summer = SN.grass === 'summer' || SN.grass === 'late' || SN.grass === 'spring';
      for (let j = Math.floor(Y0/GN2); j < (Y0 + CH)/GN2; j++) for (let i = Math.floor(X0/GN2); i < (X0 + CH)/GN2; i++){
        const x = i*GN2 + hsh(i, j, 201)*GN2*.8, y = j*GN2 + hsh(j, i, 202)*GN2*.8, hh = hsh(i, j, 203); if (x < X0 || x >= X0 + CH || y < Y0 || y >= Y0 + CH) continue;
        const k = kAt(x, y), rg = regionAt(x, y);
        if (k === 'rime' && rg === 'hoarfast' && kAt(x, y + 14) === 'tundra' && hh < .55 && !blockedAt(x, y, 4)) place(x, y, NA.icecliff(i*7 + j), x + y + 4);
        else if (k === 'sea' && y < -700 && (SN.grass === 'winter' || SN.grass === 'early') && hh < .09) place(x, y, NA.floe(i*13 + j), x + y - 30);
        else if (k === 'sand' && y < -1000 && hh < .1 && kAt(x + 8, y) === 'sea') place(x, y, NA.seal(i + j*3));
        else if (k === 'sea' && rg === 'skerry' && hh < .08 && (kAt(x - 22, y) !== 'sea' || kAt(x, y - 22) !== 'sea' || kAt(x + 22, y) !== 'sea')) place(x, y, NA.seastack(i*11 + j), x + y + 6);
        else if (k === 'hills' && rg === 'fells' && summer && hh < .014 && !blockedAt(x, y, 8)) place(x, y, NA.shieling(i*3 + j, false));
        else if (rg === 'hoarfast' && k === 'tundra' && Math.hypot(x - 900, y + 1500) < 120 && Math.hypot(x - 900, y + 1500) > 40 && hh < .3 && !blockedAt(x, y, 2)) place(x, y, NA.runestone(i*5 + j)); }
      if (SN.grass === 'winter') for (const [x1, y1, x2, y2] of this.iceRoads){ const L = Math.hypot(x2 - x1, y2 - y1); for (let t = 6; t < L - 6; t += 11){ const x = x1 + (x2 - x1)*t/L, y = y1 + (y2 - y1)*t/L; if (x >= X0 && x < X0 + CH && y >= Y0 && y < Y0 + CH) place(x + 3, y, NA.icepost(Math.round(t))); } }      /* (the ice road's spruce poles over the frozen sound, iq-m5-352) */
      for (const [x1, y1, x2, y2] of trailsHere){ const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) continue; for (let t = 0; t < L; t += 9){ const x = x1 + (x2 - x1)*t/L, y = y1 + (y2 - y1)*t/L, qx = Math.round(x/70), qy = Math.round(y/70); if (Math.abs(x - qx*70) > 4.6 || hsh(qx, qy, 205) > .5) continue;
        const ox2 = x + (y2 - y1)/L*6, oy2 = y - (x2 - x1)/L*6; if (ox2 < X0 || ox2 >= X0 + CH || oy2 < Y0 || oy2 >= Y0 + CH) continue; const kk = kAt(ox2, oy2); if (kk === 'sea' || kk === 'wood' || kk === 'pines') continue; place(ox2, oy2, NA.cairn(qx*31 + qy)); } } }
    // the new country's marks (iq-m5-187): Whitecrown over the High Fells, the greatest mountain on the map (two ranges'
    // peaks stood together); Karrowdeep's gates cut into the mountainside
    { const [wx, wy] = NORTH_MARKS.whitecrown; if (wx >= X0 && wx < X0 + CH && wy >= Y0 && wy < Y0 + CH){ place(wx + 14, wy - 10, A.mountain(2, 2, .2)); place(wx - 16, wy - 6, A.mountain(2, 4, .2)); place(wx, wy, A.mountain(2, 1, .12)); } }
    for (const [gx, gy] of this.gates) if (gx >= X0 && gx < X0 + CH && gy >= Y0 && gy < Y0 + CH) place(gx, gy, A.siteSprite('gate', false, 3, {grade: 6, terrain: 'peaks'}));
    // the places' buildings and the bridges anchored in this chunk
    for (const s of PL.structs) if (s.x >= X0 && s.x < X0 + CH && s.y >= Y0 && s.y < Y0 + CH) items.push(s);
    for (const b of this.bridges) if (b.x >= X0 && b.x < X0 + CH && b.y >= Y0 && b.y < Y0 + CH) items.push({x: b.a[0], y: b.a[1], s: A.span(b.len, b.ux, b.uy, b.k, b.mat, b.wet, b.piers), d: b.x + b.y - 2, noShadow: 'own'});      // (in the chunk of its middle, drawn from its first end: its shadow is in the sprite)
    for (const f of this.ferries) if (f.x >= X0 && f.x < X0 + CH && f.y >= Y0 && f.y < Y0 + CH) for (const [e, sg] of [[f.a, 1], [f.b, -1]]) items.push({x: e[0], y: e[1], s: A.slipway(f.ux*sg, f.uy*sg), d: e[0] + e[1], noShadow: 'own'});      // a ferry's slipway on each bank
    for (const L of this.landings) if (L.x >= X0 && L.x < X0 + CH && L.y >= Y0 && L.y < Y0 + CH){ items.push({x: L.x, y: L.y, s: A.jetty(L.len, L.ux, L.uy), d: L.x + L.y + (L.ux + L.uy)*L.len/2, noShadow: 'own'});
      if (!RLAP.on){ const bt = Math.max(4.6, L.len*.6), bx = L.x + L.ux*bt - L.uy*5, by = L.y + L.uy*bt + L.ux*5; /* the rowing boat alongside, afloat (police: rowInRiver) */ items.push({x: bx, y: by, s: A.vessel('rowboat', L.len, A.headOf(L.ux, L.uy)), d: bx + by, noShadow: 'own'}); } }      // (iq-m5-209: else drawn live, bobbing: view/realmlap.js)
    if (MC) for (const b of MC.bands) items.push({x: 0, y: 0, s: {c: b.c, sx: b.sx, sy: b.sy, w: b.w, h: b.h, ax: -(ox + b.x), ay: -(oy + b.y)}, d: b.d, noShadow: 'own', mass: b});      /* (the masses' depth bands sort with the pieces; each a box on its chunk's one sheet, 412) */
    items.sort((p, q) => p.d - q.d); const tb2 = TB ? performance.now() : 0; yield;
    // every tree, rock, house and mountain casts a shadow on the ground, down and to the right, before anything stands on it
    if (MC && MC.shadow) sg.drawImage(MC.shadow.c, MC.shadow.x, MC.shadow.y);      // the masses' one soft shadow
    for (const it of items){ if (it.noShadow) continue; const s = it.s, sh = shadowOf(s); if (!sh) continue; sg.globalAlpha = sh.a; sg.drawImage(sh.c, Math.round(IX(it.x, it.y) - ox - s.ax + sh.dx), Math.round(IY(it.x, it.y) - oy - s.ay + sh.dy)); }
    yield;      // (the shadows and the pieces painted in two steps)
    sg.globalAlpha = 1;
    // (a field bound's run is lit as it is built: litOf's gradient would band it piece by piece, iq-m5-195)
    for (const it of items){ const s = it.noShadow || it.s.run ? it.s : litOf(it.s), X = Math.round(IX(it.x, it.y) - ox - s.ax), Y = Math.round(IY(it.x, it.y) - oy - s.ay); if (s.sx != null) sg.drawImage(s.c, s.sx, s.sy, s.w, s.h, X, Y, s.w, s.h); else sg.drawImage(s.c, X, Y); }      // (a mass's band: its box on the sheet, 412)
    // the tall things (trees, rocks, houses, mountains) kept so a unit walking behind one is hidden by it (occlude)
    const tall = items.filter(it => !it.noShadow && it.s && it.s.c && it.s.c.height >= 12).map(it => ({ix: IX(it.x, it.y), iy: IY(it.x, it.y), s: litOf(it.s)}));
    if (MC) for (const b of MC.bands) if (b.h >= 6) tall.push({ix: ox + b.x, iy: b.front/2, s: {c: b.c, sx: b.sx, sy: b.sy, w: b.w, h: b.h, ax: 0, ay: b.front/2 - (oy + b.y)}});      // (a traveller behind a wood or a range is hidden by it)
    if (TB){ const tb3 = performance.now(); TB.ground = (TB.ground || 0) + tb1 - tb0; TB.place = (TB.place || 0) + tb2 - tb1; TB.paint = (TB.paint || 0) + tb3 - tb2; TB.n = (TB.n || 0) + 1; if (MC){ TB.mass = (TB.mass || 0) + MC.ms; TB.bands = (TB.bands || 0) + MC.bands.length; } TB.items = (TB.items || 0) + items.length; }
    const probe = globalThis.__IQ_LUSHPROBE ? {items: items.filter(it => !it.mass).map(it => [it.x, it.y]).concat(MC ? MC.probe : []), depth: items.filter(it => !it.mass).map(it => [it.noShadow || 0, it.s && it.s.c ? it.s.c.height : 0, !!(it.s && it.s.run), it.s && it.s.own || null]), steads: steads.length, kAt, field: (x, y) => !!this.field(x, y).k, roads, rivers, hG, wetAt, stead: steads.map(q => q.slice()), tracks} : null;      // (the policing's eyes: tools/police/lush191realm.mjs)
    return {g: gc, s: sc, gx: minIX, gy: minIY, sx: ox, sy: oy, tall, wins, smokes, beasts, X0, Y0, lush, game, mills, probe, mass: MC ? {sheen: MC.sheen, bands: MC.bands.length, crowns: MC.crowns, ms: MC.ms} : null};
  }
  /* a chunk let go, and all of them (412): one kept on the graphics chip gives its two layers back to the chip at once
     (nothing else lets go of a layer: dropped from the map alone they stayed on the chip for the session) */
  letGo(k){ const c = this.chunks.get(k); if (!c) return false; this.chunks.delete(k); freeChunk(c); return true; }
  letGoAll(){ for (const c of this.chunks.values()) freeChunk(c); this.chunks.clear(); this.order = []; this.job = null; }
  /* the oldest chunks let go past the cap, never one in view (iq-m5-292: zoomed right out a phone's screen holds about 73
     chunks, more than the old fixed 60, so each new bake threw away one still on screen and the land showed bare squares
     for ever); the cap is the view's own count and a margin when that is more */
  evict(){
    const view = this.inView || new Set(), keep = this.keep, cap = Math.max(CHUNK_KEEP, view.size + CHUNK_SPARE);      /* (keep: the chunks near the view a bake ahead of a pan never lets go, iq-m5-340) */
    for (let n = this.order.length; this.order.length > cap && n > 0; n--){ const old = this.order.shift(); if (view.has(old) || (keep && keep.has(old))) this.order.push(old); else this.letGo(old); }
  }
  /* a frame's baking of the chunks in view still to paint (RealmMap.draw; vis, the chunks in view; cam, the camera; warm, all
     painted last frame). (412, the user 19 Dec: "draw quite slow"): begun nearest the camera first, so the middle of the screen
     fills before its edges and corners; laid back to front all the same. The frame's budget CHUNK_BUDGET: 16 ms the first
     paint, a slice of a chunk at a time (iq-m5-406: 40 and whole chunks were a stall of seconds on a phone); 412, a view still
     mostly to paint (opened cold, or zoomed right out: 66 chunks) the cold budget: since a slice became 4 rows, a frame no longer
     ran a whole slice past its budget, and such a view took a quarter more frames to fill than in 411 (tools/realmholes292.cjs,
     and in Node tools/police/realmholes292.mjs fills); a frame there is still far under 411's 92 to 109 ms. Returns when it began */
  bakeView(vis, cam, warm){
    const ci = cam[0]/CH, cj = cam[1]/CH, d = ([i, j]) => (i + .5 - ci)**2 + (j + .5 - cj)**2, todo = vis.filter(([i, j]) => !this.chunks.has(i + ',' + j)).sort((p, q) => d(p) - d(q));
    const t0 = performance.now(), budget = warm ? CHUNK_BUDGET.warm : todo.length > CHUNK_BUDGET.many ? CHUNK_BUDGET.cold : CHUNK_BUDGET.first;
    for (const [i, j] of todo) this.chunk(i, j, t0 + budget);      // (a chunk under way carried on next frame, chunk)
    return t0; }
  /* mayBake: true paints it now; a time (performance.now) paints it a slice at a time until then, carried on next call
     (one chunk under way at a time); false none */
  chunk(ci, cj, mayBake){
    const k = ci + ',' + cj; let c = this.chunks.get(k);
    if (!c && typeof mayBake === 'number'){ let J = this.job; if (J && J.k !== k && this.inView && !this.inView.has(J.k)){ this.job = J = null; }      /* (one gone out of view let go) */
      if (J && J.k !== k && performance.now() >= mayBake) return null;
      if (performance.now() < mayBake){ if (!J || J.k !== k){ if (J) return null; this.job = {k, g: this.bakeSteps(ci, cj)}; }
        const G = this.job; for (;;){ const r = G.g.next(); if (r.done){ this.job = null; c = r.value; this.chunks.set(k, c); this.order.push(k); this.evict(); break; } if (performance.now() >= mayBake) break; } } }
    else if (!c && mayBake){ if (this.job && this.job.k === k) this.job = null; c = this.bake(ci, cj); this.chunks.set(k, c); this.order.push(k); this.evict(); }
    else if (c){ const i = this.order.indexOf(k); if (i >= 0 && i < this.order.length - 20){ this.order.splice(i, 1); this.order.push(k); } }
    return c || null;
  }
}

/* ---------------------------------------------------------------- the sites, drawn live so they can change */
const KIND = {farm: 'barrow', wood: 'barrow', marsh: 'crypt', hills: 'tower', ash: 'crypt', peaks: 'gate'};
/* the room a dungeon's picture has (the user, 2 Dec: entrances never so huge they overlap): no wider than its nearest
   neighbour leaves it on the screen (another site, the Unending's picture, a town's edge), measured the way the pictures
   stand (a gap across counts whole, a gap up and down six tenths again: some pictures stand as tall as they are wide); worked out once a set of sites */
const CAPS = {n: -1, m: new Map()};
/* what marks a dungeon beyond the ordinary on the map, the picture itself kept at the one size (the user, 2 Dec: "other
   dungeons also if they are special beyond the normal"): a grand one braziers burning either side of its mouth; a mythic
   one a crown of light over it and an eerie glow at its foot; an item set's dungeon a sea-green gem over it; one cleared
   under Heat a flame by its Heat's steps; an under-vault a dark ring going down; a quest's sealed part a broken red seal.
   (Already told apart by the map: a Hollow Rift, the short-lived lairs, ruins and caves by their own pictures; quests
   and the story by their pennants; new tenants' violet stir and a grown-back dungeon's red glow; a cleared one's flag.) */
const SET_SITES = new Set(Object.values(SET_TABLE).map(q => q.quest));
const STORY_SITES = new Set([].concat(...Object.values(ARCS).filter(A => A.kind === 'main').map(A => (A.steps || []).filter(q => q.site).map(q => q.site))));      /* the main story's dungeons: a small gold star */
function siteMarks(c, g, s, sp, x, y, t, dark){ const R = g.realm || {}, top = y - sp.ay + (sp.top != null ? sp.top : 4), hw = Math.round((sp.box ? sp.box[2] : sp.w)*.4), fl = k => Math.sin(t*11 + k*2.3 + s.x) + Math.sin(t*6.7 + k);
  const fire = (fx, fy, k) => { const f = fl(k); c.fillStyle = '#2a2026'; c.fillRect(fx - 1, fy - 3, 3, 3); c.fillRect(fx, fy, 1, 2); c.fillStyle = f > .3 ? '#ffe08a' : '#ffb040'; c.fillRect(fx, fy - 5, 1, 2); c.fillStyle = '#ff7a2a'; c.fillRect(fx - 1 + (f > 0 ? 1 : 0), fy - 4, 1, 1); glow(c, fx, fy - 4, 6, '255,150,60', dark ? .45 : .18); };
  { const n = grandOf(s); for (let k = 0; k < n; k++){ fire(x - hw - k*4, y - 1 + k*3, 1 + k); fire(x + hw + k*4, y - 1 + k*3, 3 + k); } }      /* a pair of fires at a large one's mouth, two pairs at a grand one's; its name stands in a quiet frame too (447) */
  if ((s.grade || 0) >= 9){ glow(c, x, y - 2, 14, '170,110,255', .22 + .08*Math.sin(t*1.7)); const a = .6 + .4*Math.sin(t*2.2);
    for (let k = -2; k <= 2; k++){ c.fillStyle = `rgba(255,240,${190 + k*8},${a.toFixed(2)})`; c.fillRect(x + k*3, top - 4 - (2 - Math.abs(k)), 1, k % 2 ? 1 : 2); } glow(c, x, top - 5, 8, '255,230,170', .2*a); }
  if (SET_SITES.has(s.id)){ const gx = x - hw + 2, gy = top - 2; c.fillStyle = '#1e5a4a'; c.fillRect(gx - 1, gy, 3, 1); c.fillRect(gx, gy - 1, 1, 3); c.fillStyle = '#7ee8c8'; c.fillRect(gx, gy, 1, 1); if (Math.sin(t*3 + s.x) > .8){ c.fillStyle = '#e8fff8'; c.fillRect(gx - 1, gy - 1, 1, 1); } }
  if (STORY_SITES.has(s.id)){ const sx = x - hw + 2, sy = top - 6; c.fillStyle = '#5a3c0e'; c.fillRect(sx - 2, sy, 5, 1); c.fillRect(sx, sy - 2, 1, 5); c.fillStyle = '#ffd36a'; c.fillRect(sx - 1, sy, 3, 1); c.fillRect(sx, sy - 1, 1, 3); }
  const heat = ((R.heat && R.heat.sites) || {})[s.id] || 0;
  if (heat){ const hx = x + hw - 2, hy = top - 1; for (let k = 0; k < Math.min(5, heat); k++){ const f = fl(k + 7); c.fillStyle = k % 2 ? '#ff6a2a' : '#ffb040'; c.fillRect(hx + k - 2, hy - 1 - (f > 0 ? 1 : 0), 1, 2); } c.fillStyle = '#c8401a'; c.fillRect(hx - 2, hy + 1, Math.min(5, heat), 1); }
  const RR = redAt(g, s); if (RR){ const p = .5 + .5*Math.sin(t*2.1 + s.x), k = Math.max(0, Math.min(1, (RR.k - 1.5)/.5));      /* a Red Rift the Company has found (sim/redrift.js): shown red from then on, while its tries last */
    glow(c, x, y - 3, 16 + 4*p, '255,30,20', .28 + .14*p + .08*k); c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [lw, col] of [[2.2, `rgba(150,8,6,${.6 + .2*p})`], [1, `rgba(255,90,50,${.7 + .3*p})`]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath();      // a crooked crack of red light across its mouth, never straight
      c.moveTo(x - hw*.7, y - 1); c.lineTo(x - hw*.35, y - 3); c.lineTo(x - hw*.1, y); c.lineTo(x + hw*.2, y - 4); c.lineTo(x + hw*.45, y - 1); c.lineTo(x + hw*.7, y - 2.5); c.stroke(); }
    c.restore(); for (let e = 0; e < 4; e++){ const life = 1.8 + e*.5, u = ((t + e*.9 + s.x*.01) % life)/life; c.fillStyle = `rgba(255,${120 + 80*(1 - u)},70,${((1 - u)*.85).toFixed(2)})`; c.fillRect(x - hw*.5 + e*hw*.33 + Math.sin(t*1.5 + e)*1.5, y - 3 - u*14, 1, 1); }      // embers lifting from it (drawlint: four sparks, at the one Red Rift standing, each its own shade as it cools)
    const left = RED.tries - RR.runs; for (let q = 0; q < RED.tries; q++){ c.fillStyle = q < left ? (q === 0 ? '#ff5a3a' : '#c8281e') : '#3a1414'; c.fillRect(x - RED.tries*2 + q*4 + 1, top - 9, 2, 2); } }      // its tries left
  if (s.deep){ c.save(); c.strokeStyle = 'rgba(70,50,110,.8)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y + 1, hw*.7, 2.5, 0, 0, Math.PI*2); c.stroke(); c.strokeStyle = 'rgba(150,120,220,.6)'; c.beginPath(); c.ellipse(x, y + 1, hw*.45, 1.5, 0, 0, Math.PI*2); c.stroke(); c.restore(); }
  if (((R.qd && R.qd.list) || []).some(q => q.site === s.id && q.sealed && q.state === 'open')){ const bx = x + hw - 3, by = y - 6; c.fillStyle = '#8a1a1e'; c.fillRect(bx - 2, by - 1, 5, 3); c.fillRect(bx - 1, by - 2, 3, 5); c.fillStyle = '#d84a3a'; c.fillRect(bx - 1, by - 1, 2, 1); c.fillStyle = '#2a0a0c'; c.fillRect(bx, by - 2, 1, 2); c.fillRect(bx + 1, by, 1, 2); } }
export function siteCap(s){ const n = SITES.length; if (CAPS.n !== n){ CAPS.n = n; CAPS.m.clear(); }
  let c = CAPS.m.get(s.id); if (c != null) return c; const [x, y] = siteSpot(s), tall = q => /^(canopy|gate|icecity)$/.test(siteKind(q)) ? .95 : 1.25, vk = tall(s), sep = (a, b, k) => Math.max(Math.abs(IX(a, b) - IX(x, y)), (k || vk)*Math.abs(IY(a, b) - IY(x, y)));      
  c = 1e9; for (const q of SITES) if (q !== s && !q.gone && Number.isFinite(q.x)){ const [qx, qy] = siteSpot(q); c = Math.min(c, sep(qx, qy, Math.min(vk, tall(q)))); }
  c = Math.min(c, sep(...TOWER_SPOT)); for (const pl of PLACES){ const nd = NODES[pl.node]; if (nd) c = Math.min(c, sep(nd[0], nd[1]) - (TOWN_R[pl.kind] || 40)*1.4); }
  c = Math.max(24, Math.floor(c*.95)); CAPS.m.set(s.id, c); return c; }
export const siteKind = s => s.dyn === 'cell' && s.cell ? s.cell.art : s.dyn === 'hold' ? 'ashhold' : SITE_SET[s.id] && !SITE_SET[s.id].look ? SITE_SET[s.id].art || SITE_SET[s.id].kind || SETTINGS[SITE_SET[s.id].set].kind : s.dyn === 'rift' ? 'rift' : s.dyn === 'lair' ? 'den' : s.dyn === 'ruin' ? 'dig' : s.dyn === 'cave' ? 'cave' : s.dyn === 'crypt' ? (s.look || 'crypt') : s.id === 'palewatch' || s.id === 'barrowdown' ? (s.id === 'barrowdown' ? 'barrow' : 'tower') : s.id === 'quietbells' || s.id === 'sunless' || s.id === 'mirefane' ? 'abbey' : s.id === 'emberdeep' || s.id === 'hollowmere' ? 'mine' : KIND[s.terrain];
/* ---------------------------------------------------------------- the people on the map
   Everyone on the roads is a small baked sprite from realmart.js (by look, pose, facing and walk frame), stood on a soft
   shadow, walking in file along the way they go: side on when the road runs across the screen (mirrored for the left),
   from the front or the back when it runs up or down it. At night the leader of a file carries a lantern or a torch
   whose light is added after the dark falls; in rain those with bare heads put their hoods up. */
const faceOf = (dx, dy) => { const sx = dx - dy, sy = (dx + dy)/2; return Math.abs(sy) > Math.abs(sx)*1.2 ? (sy > 0 ? 'f' : 'b') : 'r'; };
const strHash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h*31 + s.charCodeAt(i)) >>> 0; return h; };
/* a hero's look: the class, the colours they wear (the guild's or a rival's), a variant from the name */
const heroLook = (cls, name, cols) => `${cls}|${cols ? cols[0] : A.GUILD[0]}|${cols ? cols[1] : A.GUILD[1]}|${strHash(name || cls) % 6}`;
let TRACK = null;      // while the moving things are drawn: where each stands on screen, for occlude()
/* a colt's coat (sim/pastimes.js COATS) as the map's horse palette */
const COLT_COAT = [4, 0, 2, 1];
/* (sw: the soft shadow under it, its width; every piece the living layer draws stands on one but a fire and what bakes its
   own, iq-m5-216: tools/police/flat216.mjs reads each call) */
function putSprite(c, sp, x, y, fl, sw){ const s = fl ? A.flip(sp) : sp; if (sw){ const sh = A.shadow(sw); c.drawImage(sh.c, x - sh.ax, y - sh.ay); } c.drawImage(s.c, x - s.ax, y - s.ay); if (TRACK) TRACK.push({x: x - s.ax, y: y - s.ay, w: s.c.width, h: s.c.height, fy: y}); return s; }
/* the trees, rocks, houses and mountains that stand in front of a moving thing and overlap it are drawn again over it,
   so a party walking into a wood goes in among the trees, not over them; anything standing nearer still keeps its place */
/* a group on the roads, tappable for a card with who they are (the user's point 11, iq-m5-054): in front of the places,
   about the size of the group */
function unitHit(M, x, y, unit){ M.hits.unshift({id: 'unit:' + unit.k, x: x - 12, y: y - 26, w: 24, h: 30, unit}); }
/* every figure in a group's file a tap of its own (iq-m5-333, the user: tap any figure for their name): the group's card
   opened with that one named first; the wagon's riders under the wagon */
function figHits(M, out, unit){ if (!out) return; for (const o of out){ const nm = o.it.name ? [o.it.name] : o.it.names || []; if (!nm.length) continue;
  M.hits.unshift({id: 'unit:' + unit.k, x: Math.round(o.x - 6), y: Math.round(o.y - 18), w: 12, h: 20, unit: Object.assign({}, unit, {who: nm[0], all: nm.length > 1 ? nm : null})}); } }
function occlude(c, chunks, ox, oy, units, skip){
  if (!units.length) return; const over = [];
  const inSkip = it => skip && skip.some(([x0, y0, x1, y1]) => { const wx = it.iy + it.ix/2, wy = it.iy - it.ix/2; return wx > x0 && wx < x1 && wy > y0 && wy < y1; });      /* (a tree standing where the forward camp is pitched is under it, never drawn over its people: iq-m5-323) */
  const hit = (u, x, y, w, h) => !(u.x + u.w <= x || u.x >= x + w || u.y + u.h <= y || u.y >= y + h);
  for (const ch of chunks){ if (!ch || !ch.tall) continue;
    for (const it of ch.tall){ const fy = it.iy - oy, x = Math.round(it.ix - ox - it.s.ax), y = Math.round(fy - it.s.ay), w = it.s.w ?? it.s.c.width, h = it.s.h ?? it.s.c.height;      // (a mass's band: its box on its sheet, 412)
      if (units.some(u => fy > u.fy && hit(u, x, y, w, h)) && !inSkip(it)) over.push({it, x, y, w, h, fy}); } }
  over.sort((a, b) => a.fy - b.fy);
  for (const o of over){ const front = units.filter(u => u.fy >= o.fy && hit(u, o.x, o.y, o.w, o.h));
    const S = o.it.s, lay = () => S.sx != null ? c.drawImage(S.c, S.sx, S.sy, o.w, o.h, o.x, o.y, o.w, o.h) : c.drawImage(S.c, o.x, o.y);
    if (front.length){ c.save(); c.beginPath(); c.rect(o.x, o.y, o.w, o.h); for (const u of front) c.rect(u.x, u.y, u.w, u.h); c.clip('evenodd'); lay(); c.restore(); }
    else lay(); }
}
/* feet that never slide on the realm map (iq-m5-154, the user, 7 Nov: "they look almost like rollerblading"): a walker's,
   a rider's or a mule's four steps go by the ground it covers on the map, not by the clock (they were seven frames a
   second whatever their pace: a traveller on foot covers under two map pixels a second, so their feet ran on the
   spot). Each figure's own odometer in map pixels, kept by a key of its own (the camera's offset taken out, so a pan
   never walks anyone); C: the map pixels of one cycle of four frames (two steps): a person's feet sit four pixels
   apart, a horse's or a mule's hooves two (view/rigdata.js STEP_C) */
const ODO = new Map(), CAMO = [0, 0]; let odoSweep = 0;
const hk = k => { let h = 7; for (const ch of String(k)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return h; };
export function stepFr(key, x, y, t, C){
  const X = x + CAMO[0], Y = y + CAMO[1]; let o = ODO.get(key);
  if (!o || Math.hypot(X - o.x, Y - o.y) > 30){ o = {x: X, y: Y, d: hk(key) % C}; ODO.set(key, o); }
  o.d += Math.hypot(X - o.x, Y - o.y); o.x = X; o.y = Y; o.t = t;
  return Math.floor(o.d/C*4) & 3;
}
function odoCam(ox, oy, t){ CAMO[0] = ox; CAMO[1] = oy; if (t - odoSweep > 5){ odoSweep = t; for (const [k, o] of ODO) if (t - o.t > 5) ODO.delete(k); } }
/* one person at screen (x, y), heading map way (dx, dy); still: standing; lamps: where lights are carried, for the night */
function putPerson(c, look, x, y, dx, dy, t, ph, opt, lamps, still){
  const face = opt && opt.side ? 'r' : faceOf(dx, dy), fl = face === 'r' && dx - dy < 0, fr = still ? 0 : stepFr('p' + look + '|' + ph, x, y, t, STEP_C.p);
  const sp = A.person(look, still ? 'stand' : 'walk', face, fr, opt); putSprite(c, sp, x, y, fl, 6);
  const hold = opt && opt.hold; if (lamps && (hold === 'lantern' || hold === 'torch')){ const hx = fl ? x + sp.ax - sp.hand[0] - 1 : x + sp.hand[0] - sp.ax + 1; lamps.push([hx, y + sp.hand[1] - sp.ay + (hold === 'torch' ? -4 : 2), hold === 'torch' ? 1 : 0]); }
}
/* a file of people and beasts along a path: the leader at f, each next one gap map pixels behind (sgn -1 when they walk
   the path backwards). items: {k: 'p', look, opt} a person, {k: 'm', v} a pack mule, {k: 'h', v, look} a rider, {k: 'cart',
   look} a handcart with a wounded hero in it, pulled by the person before it */
/* the guild's own coach in the colour nearest its livery (realmart.js coach's three bodies: crimson, blue, green) */
const liveryCoach = hex => { const v = parseInt(String(hex || '#1e2a5a').slice(1), 16), r = v >> 16 & 255, gg = v >> 8 & 255, b = v & 255; return r > gg && r > b ? 0 : gg > b && gg > r ? 2 : 1; };
function drawFile(c, S, pts, f, L, items, t, ph, lamps, gap, sgn = 1){
  // gap is in screen pixels: a file walking up or down the screen spaces out a little more in map terms
  const [, , ux0, uy0] = onWay(pts, Math.max(0, Math.min(1, f))), ul = Math.hypot(ux0, uy0) || 1, ux = ux0/ul, uy = uy0/ul, k = Math.hypot(ux - uy, (ux + uy)/2) || 1, mg = gap/k;
  const out = []; let back = 0;
  for (let i = 0; i < items.length; i++){ const it = items[i];
    if (it.beside != null){ /* walking beside the wagon (iq-m5-333): level with it, a little ahead or behind, either side */ }
    else if (i) back += it.k === 'm' || it.k === 'h' ? mg*1.7 : it.k === 'cart' ? mg*1.3 : it.k === 'wagon' || (items[i - 1] && items[i - 1].k === 'wagon') ? mg*2.4 : mg;
    // people walk loosely, a little to either side of the one in front; beasts and carts keep to the middle of the way
    const bk = it.beside != null ? back + (it.beside >> 1)*mg*.9 - mg*.3 : back, [wx, wy, dx0, dy0] = onWay(pts, Math.max(0, Math.min(1, f - sgn*bk/Math.max(1, L)))), lat = it.beside != null ? (it.beside & 1 ? 4.2 : -4.2) : it.k === 'p' && i ? (i & 1 ? 1.8 : -1.4) : 0, [x, y] = S(wx - uy*lat, wy + ux*lat);
    out.push({it, i, x, y, dx: dx0*sgn, dy: dy0*sgn, sy: y});
    // a handcart turns its handles towards whoever pulls it
    if (it.k === 'cart' && out.length > 1){ const pu = out[out.length - 2]; out[out.length - 1].flc = pu.x < x || (pu.x === x && pu.dx - pu.dy < 0); } }
  out.sort((a, b) => a.sy - b.sy);
  for (const o of out){ const it = o.it, fl = o.dx - o.dy < 0, fr = it.k === 'p' ? 0 : stepFr('f' + it.k + ph + '|' + o.i, o.x, o.y, t, STEP_C[it.k] || 4);
    if (it.k === 'p') putPerson(c, it.look, o.x, o.y, o.dx, o.dy, t, ph + o.i*1.3, it.opt, lamps);
    else if (it.k === 'm') putSprite(c, A.mule(it.v, fr), o.x, o.y, fl, 9);
    else if (it.k === 'h') putSprite(c, A.horse(it.v, fr, it.look, null, it.flag), o.x, o.y, fl, 11);
    else if (it.k === 'cart') putSprite(c, A.handcart(it.look, fr), o.x, o.y, o.flc, 10);
    else if (it.k === 'wagon'){ const sp = A.wagon(it.v || 0, A.wagonDir(o.dx, o.dy), stepFr('fw' + ph + '|' + o.i, o.x, o.y, t, STEP_C.wagon), !!lamps); putSprite(c, A.shadow(20), o.x, o.y + 2, false, 0); c.drawImage(sp.c, o.x - sp.ax, o.y - sp.ay); } }      /* the guild's wagon in the Company's file (iq-m5-324a) */
  return out;
}
/* a group halted for the night by the road (the user, 31 Oct: everyone travelling camps by the road at night, as the
   Company does; sim/travel.js withNights): a small fire just off the way, the group sat round it, one standing watch */
/* sleep: the dead of night (iq-m5-144, the user's point 10): all but the one on watch lie asleep in their bedrolls round
   the banked fire (A.sleeping), a lone traveller too, with no watch kept */
function roadCamp(c, S, wx, wy, dx, dy, looks, t, ph, lamps, beasts, sleep){
  const L = Math.hypot(dx, dy) || 1, [x, y] = S(wx - dy/L*5, wy + dx/L*5), list = [];
  list.push({y, d: () => { putSprite(c, A.campfire(Math.floor(t*9 + ph*3) % 3), x, y, false, 0); glow(c, x, y - 3, sleep ? 7 : 10, '255,170,80', sleep ? .25 : .35); }}); if (lamps) lamps.push([x, y - 3, 1]);
  const seats = [[-6, 0, false], [6, -1, true], [-3, -4, false], [4, -4, true], [-1, 4, false], [7, 3, true]];
  if (sleep){ const beds = [[-12, 1], [3, 2], [-11, -5], [4, -5], [-5, 6], [-4, -8]], watch = looks.length > 1 ? 0 : -1;
    looks.slice(0, 6).forEach((lk, i) => { if (i === watch){ list.push({y: y + 3, d: () => putSprite(c, A.person(lk, 'sit', 'r', 0), x + 9, y + 3, false, 6)}); return; }      // the watch, sat up by the fire
      const [bx, by] = beds[i % beds.length]; list.push({y: y + by, d: () => putSprite(c, A.sleeping(lk, Math.floor(ph*3) + i), x + bx + 8, y + by, false, 12)}); });
    for (let i = 0; i < (beasts || 0); i++) list.push({y: y - 6 + i*3, d: () => putSprite(c, A.mule(Math.floor(ph*7) + i, 0), x - 12 - i*6, y - 6 + i*3, false, 9)});
    list.sort((a, b) => a.y - b.y); for (const it of list) it.d(); return; }
  looks.slice(0, 6).forEach((lk, i) => { if (i === 0 && looks.length > 2){ list.push({y: y + 3, d: () => putPerson(c, lk, x + 10, y + 3, 1, 1, t, ph, null, null, true)}); return; }
    const [sx, sy, fl] = seats[i % seats.length]; list.push({y: y + sy, d: () => putSprite(c, A.person(lk, 'sit', 'r', 0), x + sx, y + sy, fl, 6)}); });
  for (let i = 0; i < (beasts || 0); i++) list.push({y: y - 6 + i*3, d: () => putSprite(c, A.mule(Math.floor(ph*7) + i, 0), x - 12 - i*6, y - 6 + i*3, false, 9)});      // the mules hobbled by the fire
  list.sort((a, b) => a.y - b.y); for (const it of list) it.d();
}
function regionLabel(name){ const w = textWidth(name) + 4, c = document.createElement('canvas'); c.width = w; c.height = 11; const g = c.getContext('2d'); ftext(g, name, 2, 2, '#f4ecd8', 'left', 'rgba(20,14,8,.9)'); return c; }

/* the chunks whose canvases reach within r screen pixels of a view at (ox, oy) of vw x vh, in the order the view walks
   them (iq-m5-340: the chunks baked ahead of a pan and the two layers read the same cells) */
/* the land goes on past the map's edges (447: round the hall it was cut off in a straight dark line): the ground there is
   the same painter's, so a view wants the cells it shows, on the map or past it */
export function chunksAround(ox, oy, vw, vh, r){
  const cs = [[ox - r, oy - r], [ox + vw + r, oy - r], [ox - r, oy + vh + r + PADT], [ox + vw + r, oy + vh + r + PADT]].map(([a, b]) => [a/2 + b, b - a/2]), xs = cs.map(q => q[0]), ys = cs.map(q => q[1]);
  const i0 = Math.floor(Math.min(...xs)/CH) - 1, i1 = Math.floor(Math.max(...xs)/CH) + 1, j0 = Math.floor(Math.min(...ys)/CH) - 1, j1 = Math.floor(Math.max(...ys)/CH) + 1;
  const out = []; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const gx = i*CH - j*CH - CH - ox, gy = (i*CH + j*CH)/2 - oy; if (gx + CH*2 + PADX < -r || gx - PADX > vw + r || gy + CH + PADB < -r || gy - PADT > vh + r) continue; out.push([i, j]); }
  return out; }
/* ---------------------------------------------------------------- the live map */
export class RealmMap {
  constructor(){ this.zoom = 1; this.cv = document.createElement('canvas'); this.world = null; this.seed = null; this.cam = null; this.clouds = []; this.carts = []; this.boats = []; this.sail = []; this.smoke = []; this.birds = []; this.rain = []; this.t = 0; this.labels = []; this.hits = []; this.dust = []; this.bubble = null; this.flash = 0; this.rl = {}; this.flocks = []; this.lamps = []; }
  ensure(g){ const s = g.realm.seed | 0; if (this.seed !== s || !this.world){ this.seed = s; if (this.world) this.world.letGoAll(); this.world = new World(s, seasonAt(today(g)).month); this.dynFix = null; } this.world.setSeason(g); }
  /* the Treasury's works out in the realm (Treasury II, iq-m5-046; cosmetic, read from the guild):
     - the roads (sim/roads.js): a paved stretch drawn as dressed stone between kerbs over the old road; a stone bridge
       where the guild bridged the river (the ferry there stops); a waystation inn by the road with its lantern and the
       guild's pennant; road works still under way: stone, a cart and two builders at the stretch's middle;
     - the estates (sim/estates.js): by their place on dry ground off the road, under the guild's pennant: farmland's
       stacks, a vineyard's rows, a mine's headframe and slag, a lumber camp's stumps and a woodshed;
     - the trade ventures (sim/ventures.js): the guild's wagon on the road or its cog at sea, labelled. */
  treasuryLayer(c, g, S, vw, vh, t, lit, lamps, night, Wd){
    const off = (x, y, m) => x < -m || x > vw + m || y < -m || y > vh + m, pole = (x, y, h) => { c.fillStyle = P.out; c.fillRect(x, y - h, 1, h); gflag(c, g, x + 1, y - h, 5, 4); };
    this.bridged = [];
    // the guild's finished bridges stand on the map's own crossings (src/world/crossings.js): the nearest on the river there
    const WK = roadWorks(g), crossOf = w => { const X = Wd.crossings.filter(q => q.water === 'river').map(q => [q, Math.hypot(q.x - w.s.river.x, q.y - w.s.river.y)]).sort((p, q2) => p[1] - q2[1])[0]; return X && X[1] < 40 ? X[0] : null; };
    for (const q of Wd.crossings) q.over = false; for (const w of WK) if (w.k === 'bridge' && w.done && w.s.river){ const cr = crossOf(w); if (cr) cr.over = true; }
    for (const w of WK){ const a = NODES[w.s.a], b = NODES[w.s.b]; if (!a || !b) continue; const [ax, ay] = S(a[0], a[1]), [bx, by] = S(b[0], b[1]);
      if (off(Math.min(ax, bx), Math.min(ay, by), 80 + Math.abs(bx - ax)) && off(Math.max(ax, bx), Math.max(ay, by), 80 + Math.abs(bx - ax))) continue;
      // (the stretch along its own line, sim/roadline.js: its middle and its way there)
      const line = routeLine([w.s.a, w.s.b]), [mx, my, tdx, tdy] = lineAt(line, .5), L = Math.hypot(tdx, tdy) || 1, nx = -tdy/L, ny = tdx/L;
      if (w.k === 'pave' && w.done){ let i = 0; for (let j = 1; j < line.length; j++){ const [p0x, p0y] = S(line[j - 1][0], line[j - 1][1]), [p1x, p1y] = S(line[j][0], line[j][1]), n = Math.max(1, Math.ceil(Math.hypot(p1x - p0x, p1y - p0y)));
          for (let k = 0; k < n; k++, i++){ if (i < 2 || (j === line.length - 1 && k > n - 3)) continue; const x = Math.round(p0x + (p1x - p0x)*k/n), y = Math.round(p0y + (p1y - p0y)*k/n); if (off(x, y, 4)) continue;
            c.fillStyle = '#6e665a'; c.fillRect(x - 2, y - 1, 5, 3); c.fillStyle = (i & 1) ? '#b8ae98' : '#a8a08c'; c.fillRect(x - 1, y - 1, 3, 2); } } }
      if (w.k === 'bridge' && w.done && w.s.river){ // the guild's stone bridge on the map's own crossing there (src/world/crossings.js): bank to bank along the road, the ferry stopped, units on its deck
        const cr = crossOf(w); this.bridged.push([w.s.river.x, w.s.river.y]); if (cr){ const [x, y] = S(cr.a[0], cr.a[1]); if (!off(x, y, 60)){ const sp = A.span(cr.len, cr.ux, cr.uy, 'bridge', 'stone', cr.wet, cr.piers); c.drawImage(sp.c, x - sp.ax, y - sp.ay); } } }
      if (w.k === 'inn' && w.done){ const [x, y] = S(mx + nx*14, my + ny*14); if (off(x, y, 40)) continue; const sp = A.house(10, 8, HW[0], HR[0] + 1, {wall: 'timber', roof: 'brown', chimney: true}, 77);
        castOn(c, sp, x, y); c.drawImage(litOf(sp).c, x - sp.ax, y - sp.ay); pole(x + 9, y + 2, 14); if (!w.shut){ c.fillStyle = '#ffd36a'; c.fillRect(x - 7, y - 6, 2, 2); glow(c, x - 6, y - 5, 7, '255,200,110', lit ? .5 : .15); if (lit) lamps.push([x - 6, y - 5, 0]); } }
      if (w.building){ const [x, y] = S(mx + nx*6, my + ny*6); if (off(x, y, 30)) continue; putSprite(c, A.wagon(3, A.wagonDir(tdx, tdy), 0, false), x + 6, y, false, 18);
        c.fillStyle = '#8a8478'; c.fillRect(x - 6, y - 2, 4, 3); c.fillStyle = '#a8a294'; c.fillRect(x - 5, y - 3, 3, 1);
        putPerson(c, 'drover|||1', x - 2, y + 3, 1, 0, t, 1, null, null, true); putPerson(c, 'carter|||2', x - 9, y + 1, -1, 0, t, 2, null, null, true); } }
    // the guild's estates by their places
    const E = ((g.realm.tre || {}).estates) || {}, fix = this.estFix || (this.estFix = new Map());
    for (const [pl, e] of Object.entries(E)){ const Pp = placeById(pl); if (!Pp) continue; let at = fix.get(pl);
      if (!at){ const c0 = Pp.x != null ? [Pp.x, Pp.y] : NODES[Pp.node] || NODES.town; let best = null;
        for (let k = 0; k < 16 && !best; k++){ const a = ((pl.length*37 + k*61) % 360)*Math.PI/180, r = 70 + (k % 3)*14, x = c0[0] + Math.cos(a)*r, y = c0[1] + Math.sin(a)*r;
          if (Wd.kindAt(x, y) === 'sea' || Wd.kindAt(x, y) === 'cloud' || Wd.lakeAt(x, y) < 1.1 || Wd.onRiver(x, y, 6)) continue; if (Wd.roads.some(([x1, y1, x2, y2]) => segDist(x, y, x1, y1, x2, y2) < 10)) continue; best = [x, y]; }
        at = best || [c0[0] + 60, c0[1] + 30]; fix.set(pl, at); }
      const [x, y] = S(at[0], at[1]); if (off(x, y, 50)) continue; const v = pl.length*7;
      if (e.kind === 'farm'){ for (const [dx, dy] of [[-12, 2], [-4, 6], [4, 3]]) putSprite(c, A.haystack(v + dx), x + dx, y + dy, false, 8); const sp = A.house(9, 8, HW[0], HR[0] + 1, {wall: 'timber', roof: 'straw', chimney: true}, v); castOn(c, sp, x + 12, y - 2); c.drawImage(litOf(sp).c, x + 12 - sp.ax, y - 2 - sp.ay); }
      else if (e.kind === 'vineyard'){ for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++){ c.fillStyle = (r + k) & 1 ? '#3e6a2a' : '#4e7e32'; c.fillRect(x - 16 + k*4 + r*2, y - 4 + r*3, 3, 2); c.fillStyle = '#5a3a4a'; c.fillRect(x - 15 + k*4 + r*2, y - 3 + r*3, 1, 1); }
        const sp = A.house(8, 7, HW[0], HR[0], {wall: 'stone', roof: 'red', chimney: true}, v); castOn(c, sp, x + 14, y - 4); c.drawImage(litOf(sp).c, x + 14 - sp.ax, y - 4 - sp.ay); }
      else if (e.kind === 'mine'){ putSprite(c, A.headframe(v), x, y, false, 12); putSprite(c, A.slag(v), x - 14, y + 4, false, 16); }
      else { for (const [dx, dy] of [[-12, 4], [-6, 8], [-14, 9]]) putSprite(c, A.stump(v + dx, false), x + dx, y + dy, false, 6); const sp = A.house(8, 6, HW[0], HR[0], {wall: 'wood', roof: 'brown', chimney: false}, v); castOn(c, sp, x + 8, y - 2); c.drawImage(litOf(sp).c, x + 8 - sp.ax, y - 2 - sp.ay); }
      pole(x + 2, y - 2, 16); }
    // the guild's ventures on the move
    for (const vt of venturesOut(g)){ const at = ventureAt(g, vt); if (!at) continue; const [x, y] = S(at.mode === 'ship' ? seaward(at.x, at.y)[0] : at.x, at.mode === 'ship' ? seaward(at.x, at.y)[1] : at.y); if (off(x, y, 40)) continue;
      if (at.mode === 'ship' || at.mode === 'boat'){ const vk = at.mode === 'ship' ? 'cog' : 'riverboat', [wx0, wy0] = at.mode === 'ship' ? seaward(at.x, at.y) : [at.x, at.y], kk = at.mode === 'ship' ? WAKE_K.ship : WAKE_K.down, sp = A.vessel(vk, 4, A.headOf(at.dx, at.dy)), bob = Math.round(Math.sin(t*1.6)); drawWake(c, S, wx0, wy0, at.dx, at.dy, vk, kk, t, 4); c.drawImage(sp.c, x - sp.ax, y - sp.ay + bob); drawCrew(c, S, wx0, wy0, at.dx, at.dy, vk, kk, t, 4, vk === 'riverboat' ? 'sweep' : null, bob); }
      else if (at.mode === 'camp'){ putSprite(c, A.wagon(4, 0, 0, lit), x, y, false, 18); }
      else { const sp = A.wagon(4, A.wagonDir(at.dx, at.dy), stepFr('v' + vt.id, x, y, t, STEP_C.wagon), lit); putSprite(c, A.shadow(20), x, y + 2, false, 0); c.drawImage(sp.c, x - sp.ax, y - sp.ay); if (lit) lamps.push([x + sp.lamp[0], y + sp.lamp[1], 0]); }
      this.labels.push({unit: true, own: true, x, y: y - 22, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · VENTURE`, col: A.GUILD[1]}); }
  }
  /* the quarters the towns grew (src/world/grow.js): a town that rehoused its households for what the guild built in
     its heart has a new quarter at an edge, drawn here from the summary its built layout left (the same quarterOnMap
     the policing checks): its street out from the town and its houses either side, in the place's own walls and roofs */
  grownLayer(c, g, S, vw, vh, lit){ const cache = this.grownQ || (this.grownQ = new Map());
    for (const pl of PLACES){ if (pl.dyn) continue; const W0 = worksOf(g, pl.id); if (!W0.length) continue; const key = worksKey(W0), G = grownOf(pl.id, key); if (!G || !G.q || !G.side) continue;
      let Q = cache.get(pl.id); if (!Q || Q.key !== key){ Q = {key, q: quarterOnMap(pl, G)}; cache.set(pl.id, Q); } const q = Q.q; if (!q) continue;
      const [sx, sy] = S(q.x, q.y); if (sx < -q.r*2 - 60 || sx > vw + q.r*2 + 60 || sy < -q.r*2 - 60 || sy > vh + q.r*2 + 60) continue;
      const [ax, ay] = S(q.street[0], q.street[1]), [bx, by] = S(q.street[2], q.street[3]), n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
      for (let i = 0; i <= n; i++){ const x = Math.round(ax + (bx - ax)*i/n), y = Math.round(ay + (by - ay)*i/n); c.fillStyle = '#6e665a'; c.fillRect(x - 2, y - 1, 5, 3); c.fillStyle = (i & 1) ? '#a8a08c' : '#9a927e'; c.fillRect(x - 1, y - 1, 3, 2); }
      const st = STYLE[pl.region] || STYLE.heartland, hs = q.houses.map(([x, y, w, d], i) => ({i, x, y, w, d, s: S(x, y)})).sort((a2, b2) => a2.s[1] - b2.s[1]);
      for (const h of hs){ const sp = A.house(h.w, h.d, HW[0], HR[0], {wall: st.wall, roof: st.roofs[(h.i + pl.id.length) % st.roofs.length], chimney: h.i % 3 === 0, snow: this.world ? this.world.roofSnow(h.x, h.y) : pl.region === 'frostspine'}, 300 + h.i);
        castOn(c, sp, h.s[0], h.s[1]); c.drawImage(litOf(sp).c, h.s[0] - sp.ax, h.s[1] - sp.ay); if (lit && h.i % 2 === 0){ c.fillStyle = '#ffd36a'; c.fillRect(h.s[0] - 2, h.s[1] - 5, 1, 1); } } } }
  /* banked fog (iq-m5-087, the realism audit: "fog invisible on the realm map"): fog lies thickest where the ground is
     low and wet (the fen, the rivers, the lakes, the strand) and thins up the hills, the peaks standing clear of it; on a
     foggy day it fills the low country in banks that roll slowly with the wind, and on still spring and autumn mornings
     (above all in Mistmoon, "river fogs at dawn") a mist lies along the water until it burns off by mid-morning. The
     density is the World's (a grid of 8 map pixels, worked out as it is first seen); each frame it is laid at a third of
     the screen's size and drawn soft over the land, under the travellers, so the Company is never lost in it */
  fogAmount(g, hour, W){ const M = this.sky || asMix(W), fog = M.fog || 0, mist = mistAt(g, g.clock || 0, null);      // (iq-m5-094: by the eased sky, so a foggy day's banks gather and lift over the change of day, never at once)
    if (fog > .02 && fog >= mist) return {amt: fog, mist: false}; return mist > .02 ? {amt: mist, mist: true} : null; }
  /* the fog laid at a fifth of the screen's size (iq-m5-094, "no flickering ... like what happened with the fog"): its
     samples sit on a grid fixed to the land (every fifth pixel of the map's screen plane), so panning never slides a
     sample across the ground (it had been fixed to the screen, so the banks boiled as the view moved); the banks roll
     as one with the wind, laid afresh when the grid or the amount moves on or every half second and slid smoothly by
     fractions of a pixel between; the texture inside them read smoothly (it was read by whole cells, stepping); a part
     of the map whose fog is not worked out yet fades in as it is (it was left clear, then popped in), and the fog just
     beyond the view is worked out ahead of a pan */
  fogLayer(c, ox, oy, vw, vh, t, F){
    const Wd = this.world, q = vw > 400 ? 8 : 5, fw = Math.ceil(vw/q) + 3, fh = Math.ceil(vh/q) + 3; let fc = this.fogC;      // (zoomed right out, a coarser grid: the banks are broad)
    if (!fc || fc.width !== fw || fc.height !== fh){ fc = this.fogC = document.createElement('canvas'); fc.width = fw; fc.height = fh; this.fogI = fc.getContext('2d').createImageData(fw, fh); this.fogKey = null; }
    const gx0 = Math.floor(ox/q) - 1, gy0 = Math.floor(oy/q) - 1, drift = t*1.6, key = gx0 + ',' + gy0 + ',' + F.mist + ',' + F.amt.toFixed(3), now = performance.now();
    if (this.fogKey !== key || !this.fogDone || t - this.fogT0 > .5 || t < this.fogT0){ this.fogKey = key; this.fogDone = true; this.fogT0 = t; this.fogD0 = drift;
      const im = this.fogI, D = im.data, tex = Wd.tex, col = hex(P.fog), ch = F.mist ? 1 : 0, t0 = now; let may = true; this.fogFading = false;
      const texAt = (u, v) => { const iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv, at = (x, y) => tex[(y & 63)*64 + (x & 63)];
        return (at(iu, iv)*(1 - fu) + at(iu + 1, iv)*fu)*(1 - fv) + (at(iu, iv + 1)*(1 - fu) + at(iu + 1, iv + 1)*fu)*fv; };
      for (let qy = 0; qy < fh; qy++) for (let qx = 0; qx < fw; qx++){ const a = (gx0 + qx)*q, b = (gy0 + qy)*q, x = a/2 + b - drift, y = b - a/2, i = (qy*fw + qx)*4;
        if (qx === 0) may = performance.now() - t0 < 8;
        const d = Wd.fogAt(x, y, ch, may, now); if (d < 0){ D[i + 3] = 0; this.fogDone = false; continue; }
        const w = texAt(x/9, y/9), v = Math.max(0, Math.min(1, d*(.72 + w*.56)*F.amt));
        D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = v < .06 ? Math.round(v/.06*v*255) : Math.round(Math.min(.86, v)*255); }      // (the thinnest fog fades out rather than being cut off)
      fc.getContext('2d').putImageData(im, 0, 0); if (this.fogFading) this.fogDone = false;
      // the fog just beyond the view worked out ahead, a little each frame
      if (performance.now() - t0 < 6){ const ch2 = F.mist ? 1 : 0, m = 90, t1 = performance.now();
        for (let k = 0; k < 24 && performance.now() - t1 < 2; k++){ const a = ox - m + Math.random()*(vw + 2*m), b = oy - m + Math.random()*(vh + 2*m); Wd.fogAt(a/2 + b - drift, b - a/2, ch2, true, now); } } }
    const dd = drift - this.fogD0;      // (the map's x moves by the drift: on the screen that is (dd, dd/2))
    c.save(); c.imageSmoothingEnabled = true; c.drawImage(fc, gx0*q - ox + dd, gy0*q - oy + dd/2, fw*q, fh*q); c.restore(); }
  /* a drag on screen moves the camera across the map: screen (a, b) is map (a/2 + b, b - a/2) */
  pan(dx, dy){ if (!this.cam) return; const z = this.zoom || 1; this.cam[0] -= (dx/2 + dy)/z; this.cam[1] -= (dy - dx/2)/z; this.clamp(); this.follow = false; this.glide = null; }      // (a drag lets go of a glide to the Company, iq-m5-084)
  /* where the Company is on the road now, in map pixels, as draw() puts it (null when it is not travelling): FIND THE
     COMPANY glides there (main.js onCompanyMap, iq-m5-084, iq-m5-172) */
  /* the Company on the road as drawn (iq-m5-323): a road to or from the forward camp ends at the camp where it is drawn,
     outside the walls (campSpot), not at the sim's own point a little inside the town; the sim's path is never changed */
  paView(g){ const pa = partyAt(g); if (!pa) return null; const C = theCamp(g); if (!C || !this.world) return pa;
    const p = pa.p, same = q => q && Math.hypot(q[0] - C.pt[0], q[1] - C.pt[1]) < 1.5, cs = this.campSpot(C); if (!same(p[0]) && !same(p[p.length - 1])) return pa;
    const q = p.map(z => z.slice()); if (same(q[0])) q[0] = cs.slice(); if (same(q[q.length - 1])) q[q.length - 1] = cs.slice(); return Object.assign({}, pa, {p: q}); }
  partyPt(g){ const pa = this.paView(g); if (!pa) return null; let [x, y] = along(pa.back ? pa.p.slice().reverse() : pa.p, pa.f); if (pa.mode === 'ship') [x, y] = seaward(x, y); return sightPos(g, [x, y]) || [x, y]; }      // (at a sight on the way, iq-m5-309)
  /* where the Company is drawn now, in map pixels, wherever it is (iq-m5-136, the user's point 22: FIND THE COMPANY went to
     the middle of a dungeon where another guild's party was arriving, the Company being inside and not drawn): on the road
     as partyPt; camped by a dungeon or at the forward camp, round its fire (campScene's spot); inside a dungeon, at its
     banner by the way in (drawn below); in a town, at its tag; home, the hall */
  companyPt(g){ const p = this.partyPt(g); if (p) return p; const T = g.realm && g.realm.trip; if (!T) return placePt('hall');
    if (T.phase === 'epic'){ const ep = epicPt(g); if (ep) return ep; }      // on an epic journey (iq-m5-187)
    if (T.phase === 'delve' && T.door) return offPt(placePt(T.door), ...CO_INSIDE);      // gone down by a city's own way (SF1)
    const s = T.phase === 'delve' ? siteById(T.site) : T.phase === 'home' && T.place && T.place !== 'hall' && !placeById(T.place) ? siteById(T.place) : null;
    if (s) return offPt([s.x, s.y], ...(T.phase === 'delve' ? CO_INSIDE : CO_CAMP));
    const C = theCamp(g); if (C && T.phase === 'home' && T.place === C.id) return this.campSpot(C);      /* (where it is drawn, outside the walls: iq-m5-323) */
    return placePt(T.phase === 'home' ? (T.place || 'hall') : T.site || T.dest || 'hall'); }
  /* where the forward camp is drawn (iq-m5-323, the user: "it should stand OUTSIDE the city walls, beside the city (on open
     ground close to a gate and the road in, never inside the walls or on the river)"): out along the road that leaves the
     place towards the sim's camp point (towards the hall), past its walls and suburbs, a little to one side of that road,
     on a plot of dry ground clear of water, roads and every place's ground; the first that fits, the same every time.
     The sim's point (C.pt) never moves: this is the drawing's alone */
  campSpot(C, k0){ const Wd = this.world, key = k0 || C.place; this._cs = this._cs || new Map(); if (this._cs.has(key)) return this._cs.get(key);
    const pl = placeById(C.place), H = Wd && Wd.places && Wd.places.hits.find(h => h.id === C.place); if (!pl || !H) return C.pt;
    const ps = placeStreets(pl), cx = H.x, cy = H.y, to = [C.pt[0] - cx, C.pt[1] - cy], tl = Math.hypot(...to) || 1, big = TOWNS[pl.id] && TOWNS[pl.id].suburbs;
    const dirs = (ps.dirs.length ? ps.dirs : [[to[0]/tl, to[1]/tl]]).slice().sort((p, q) => (q[0]*to[0] + q[1]*to[1]) - (p[0]*to[0] + p[1]*to[1]));
    const zones = (Wd.places.zones || []), roads = Wd.roads || [];
    let open = true;      /* (first the open country, fields and grass, close by the walls; then anything dry but the woods, a little further) */
    const okAt = (x, y) => { const k = Wd.kindAt(x, y); if (k === 'sea' || k === 'cloud' || k === 'wood' || k === 'pines') return false; return (!open || k === 'farm' || k === 'hills' || k === 'sand' || k === 'ash' || k === 'rime' || k === 'glass' || k === 'tundra') &&  Wd.lakeAt(x, y) > 1.15 && !Wd.onRiver(x, y, 4) && !roads.some(([x1, y1, x2, y2]) => segDist(x, y, x1, y1, x2, y2) < 4) && !zones.some(z => Math.hypot(x - z.x, y - z.y) < z.r + 2); };
    const plot = (x, y) => { for (let i = -1; i <= 1; i += .5) for (let j = -1; j <= 1; j += .5) if (!okAt(x + i*19, y + j*15)) return false; return true; };
    let best = null;
    for (const pass of [true, false]){ open = pass; if (best) break;
    for (const [dx, dy] of dirs){ const nx = -dy, ny = dx;
      for (let t = H.R*(big ? 1.25 : 1.08) + 16; t < H.R*(big ? 1.25 : 1.08) + (open ? 50 : 110) && !best; t += 6) for (const sd of [26, -26, 34, -34, 44, -44]){ const x = cx + dx*t + nx*sd, y = cy + dy*t + ny*sd; if (plot(x, y)){ best = [Math.round(x), Math.round(y)]; break; } }
      if (best) break; } }
    const out = best || C.pt; this._cs.set(key, out); return out; }
  setZoom(z){ this.zoom = Math.max(1, Math.min(2, z)); this.clamp(); }
  clamp(){ if (!this.cam) return; this.cam[0] = Math.max(MAP_BOUNDS.x0 + 80, Math.min(MAP_BOUNDS.x1 - 80, this.cam[0])); this.cam[1] = Math.max(MAP_BOUNDS.y0 + 80, Math.min(MAP_BOUNDS.y1 - 60, this.cam[1])); }
  focus(x, y){ this.cam = [x, y]; this.clamp(); }
  /* the cosmetic traffic on the roads, clouds, smoke and birds */
  tick(g, dt, hour){
    this.t += dt; const night = hour < 5 || hour >= 21;
    // the traffic: coaches on the coach lines; carts, mule trains, merchants, pilgrims, patrols and riders on the roads; when
    // the Ashen Cult is strong enough to raid the roads, bands of its zealots walk them too (never the lane to Barefold's leavers)
    if (this.carts.length < (night ? 6 : 26) && Math.random() < dt*(this.t < 2 ? 12 : 1.6)){ const coach = Math.random() < .2, cult = (((g.realm.cult && g.realm.cult.threat) || 0) >= 40) && Math.random() < .16;
      const road = coach ? COACH_LINES[Math.floor(Math.random()*COACH_LINES.length)] : MAP_ROADS[Math.floor(Math.random()*MAP_ROADS.length)], pts = routeLine(road), r = Math.random(), ri = n => Math.floor(Math.random()*n);
      const kind = coach ? 'coach' : cult && !road.includes('v_barefold') ? 'cult' : r < .26 ? 'cart' : r < .38 ? 'mules' : r < .5 ? 'merchant' : r < .66 ? 'pilgrims' : r < .82 ? 'patrol' : r < .9 ? 'rider' : 'drover';
      const n = kind === 'pilgrims' ? 2 + ri(3) : kind === 'patrol' ? 3 + ri(2) : kind === 'cult' ? 4 + ri(3) : kind === 'mules' ? 2 + ri(2) : kind === 'merchant' ? 1 + ri(2) : 1, L = plen(pts);
      const SP = {coach: TRAVEL.coach.speed, cart: .9, mules: 1, rider: 2.5, cult: 1, drover: .8};      /* (iq-m5-335e, the user: "the other coaches blast by while we crawl ... or make them equally slow": every traveller on the roads at the pace the Company would go, in map pixels a game hour, WALK_PX on foot; they ran eight to eleven times faster) */
      this.carts.push({pts: Math.random() < .5 ? pts : pts.slice().reverse(), f: this.t < 2 || night ? Math.random()*.9 : 0, sp: WALK_PX*(SP[kind] || 1)/Math.max(60, L), L, kind, n, v: ri(12), ph: Math.random()*4, col: [['#7a1e1a', '#e8b04a'], ['#2a4a6a', '#e8e0d0'], ['#3a5a2a', '#e8d070'], ['#5a3a1a', '#f0c890']][ri(4)]}); }
    // in a downpour or a storm the roads all but stop: carts pull over, pilgrims shelter under the trees; in rain they slow
    const W0 = weatherAt(g), pace = W0.shelter ? .3 : W0.k === 'rain' ? .8 : 1;
    // by night the roads' travellers camp by the way, like the Company (only the road patrols and the Cult's bands walk on)
    const dark = hour < 6 || hour >= 21;
    const gck = g.clock || 0, gh = this._ck == null ? 0 : Math.max(0, Math.min(2, (gck - this._ck)/HOUR)); this._ck = gck;      /* game hours since the last tick: the roads' travellers move with the game's own clock, standing still when it is paused (iq-m5-335e) */
    for (const c of this.carts){ c.camp = dark && c.kind !== 'patrol' && c.kind !== 'cult'; if (c.camp) continue; const df = c.sp*gh*(c.kind === 'coach' ? Math.max(.6, pace) : pace); c.f += df; c.odo = (c.odo || 0) + df*c.L; } this.carts = this.carts.filter(c => c.f < 1);      // odo: how far it has come (its stride and its wheels turn by it)
    // riverboats between the landings (quicker downstream), resting a while at each; ships along the sea lanes; both ride out a storm at anchor
    const Wd = this.world;
    if (Wd && Wd.boatPaths.length && this.boats.length < (night ? 4 : 12) && Math.random() < dt*(this.boats.length < 6 ? 3 : .5)){ const bp = Wd.boatPaths[Math.floor(Math.random()*Wd.boatPaths.length)], down = Math.random() < .5, L = Math.max(60, plen(bp.pts));
      this.boats.push({pts: down ? bp.pts : bp.pts.slice().reverse(), f: this.t < 3 ? Math.random()*.8 : 0, sp: WALK_PX*(down ? TRAVEL.boat.speed : TRAVEL.boat.up)/L, side: (down ? 1 : -1)*bp.w*.35, v: Math.floor(Math.random()*6), wait: .5 + Math.random(), down}); }
    for (const b of this.boats){ if (b.wait > 0){ b.wait -= dt; continue; } b.f += b.sp*gh*(W0.shelter ? .15 : 1); } this.boats = this.boats.filter(b => b.f < 1);
    if (this.sail.length < SEA_LANES.length*2 && Math.random() < dt){ const ln = SEA_LANES[this.sail.length % SEA_LANES.length], fw = Math.random() < .5;
      const named = ((g.realm && g.realm.ships) || []).find(s => !this.sail.some(q => q.name === s.ship));      // a ship the guild named at Saltmere's launch day sails the lanes for good (sim/pastimes.js)
      this.sail.push({pts: fw ? ln.pts : ln.pts.slice().reverse(), f: this.t < 3 ? Math.random() : 0, sp: WALK_PX*TRAVEL.ship.speed/Math.max(60, plen(ln.pts)), v: Math.floor(Math.random()*6), big: named ? false : Math.random() < .5, name: named ? named.ship : null}); }
    for (const sh of this.sail) sh.f += sh.sp*gh*(W0.shelter ? .2 : 1); this.sail = this.sail.filter(sh => sh.f < 1);
    // clouds drift east with the wind, near the camera; more of them in bad weather (iq-m5-094: by the eased sky, so a
    // change of weather turns the sky over gradually: a cloud of the wrong kind thins away and one of the new kind thickens
    // in, never popping in or out of view; the old count changed and the old clouds lingered all day)
    const W = W0, M = this.sky || asMix(W0), want = Math.round(3 + 13*M.cloud*(1 - .6*(M.fog || 0))), ck = M.storm > .5 ? 'storm' : M.rain > .15 ? 'rain' : 'clear', cam = this.cam || [HALL.x, HALL.y];
    const live = this.clouds.filter(c => !c.out); if (live.length < want && Math.random() < dt*.6) { const c = nextCloud(this.clouds, cam, ck); if (c) this.clouds.push(Object.assign(c, {kind: ck, f: 0})); }
    if (live.length > want + 1) live[0].out = true; for (const c of this.clouds) if (c.kind !== ck && c.kind) c.out = true;
    for (const c of this.clouds){ c.x += dt*(2 + 8*(M.wind || 0)); c.f = Math.max(0, Math.min(1, (c.f == null ? 1 : c.f) + dt*(c.out ? -1/6 : 1/5))); }
    this.clouds = this.clouds.filter(c => Math.hypot(c.x - cam[0], c.y - cam[1]) < 1600 && !(c.out && c.f <= 0));
    // chimney smoke from the places in view, and from the ash vents' places
    const pl = this.world && this.world.places;
    // (iq-m5-087: the Cinder Reach's coal smoke darker and heavier than a hearth's, a foundry's thick and black, climbing
    // high and leaning with the wind; the farmsteads' chimneys out in the fields smoke too)
    if (pl && this.viewBox){ const [a0, b0, a1, b1] = this.viewBox; for (const s of pl.smoke.concat(this.extraSmoke || [])) if (s[0] > a0 && s[0] < a1 && s[1] > b0 - 30 && s[1] < b1 && Math.random() < dt*(s[2] === 2 ? 3.4 : s[2] ? 1.3 : .9)) this.smoke.push({x: s[0], y: s[1], t: 0, life: s[2] === 2 ? 7 + Math.random()*3 : s[2] ? 4.5 + Math.random()*2 : 3 + Math.random()*2, k: s[2] || 0}); }
    if (this.world && this.viewBox){ const [a0, b0, a1, b1] = this.viewBox; for (const s of this.world.vents) if (s[0] > a0 && s[0] < a1 && s[1] > b0 && s[1] < b1 && Math.random() < dt*.7) this.smoke.push({x: s[0], y: s[1], t: 0, life: 2.5 + Math.random()*2, ash: true}); }
    if (this.hallAt && this.viewBox){ const [a0, b0, a1, b1] = this.viewBox, H = this.hallAt; if (H.x > a0 - 60 && H.x < a1 + 60 && H.y > b0 - 60 && H.y < b1 + 60) for (const [sx, sy] of H.sp.smoke) if (Math.random() < dt*.9) this.smoke.push({x: H.x + sx, y: H.y + sy, t: 0, life: 3 + Math.random()*2}); }
    for (const s of this.smoke){ s.t += dt; s.y -= dt*(s.k === 2 ? 6.5 : 5); s.x += dt*(s.k ? 3 + s.t*.9 : 3); } this.smoke = this.smoke.filter(s => s.t < s.life); if (this.smoke.length > 400){ let over = this.smoke.length - 400; this.smoke = this.smoke.filter(s => !(over > 0 && s.k !== 2 && over--)); if (this.smoke.length > 400) this.smoke.splice(0, this.smoke.length - 400); }      // (over the cap the chimneys' oldest go first, never a foundry's tall plume, iq-m5-145)
    if (!night && this.birds.length < 3 && Math.random() < dt*.08) this.birds.push({x: cam[0] - 400, y: cam[1] - 200 + Math.random()*400, vx: 14 + Math.random()*8, n: 3 + Math.floor(Math.random()*4), ph: Math.random()*6});
    for (const b of this.birds) b.x += b.vx*dt; this.birds = this.birds.filter(b => b.x < cam[0] + 600);
    /* (iq-m5-087, the realism audit: "snow while it rains") what falls is what the ground under it takes: rain on the
       green land, sleet where it falls over snow, snow itself over snow in winter (by the screen's column, from the map
       point under its middle) */
    // (iq-m5-094) each drop falls onto a point of the land, so the rain stays put as the map is panned (it moved with the
    // screen), drifting with the wind its streak leans by; as many as the eased rain asks for a screen's worth of land
    { const vw0 = this.vw || 400, vh0 = this.vh || 900, o = this.vo || [0, 0], cols = this.precipCols(vw0), P = M.rain || 0, want = Math.min(2400, Math.round(vw0*vh0/110*P)), R = this.rain;
      const fresh = d => { const ax = o[0] - 20 + Math.random()*(vw0 + 40), ay = o[1] - 10 + Math.random()*(vh0 + 60), pk = cols[Math.max(0, Math.min(cols.length - 1, Math.floor((ax - o[0])/40)))], fl = pk === 2 || (pk === 1 && Math.random() < .5);
        return Object.assign(d || {}, {ax, ay, h: 20 + Math.random()*150, flake: fl, ph: Math.random()*6.3, v: fl ? 30 + Math.random()*20 : pk === 1 ? 120 + Math.random()*30 : 170 + 70*P + Math.random()*40, vx: fl ? 6 + 14*(M.wind || 0) : 10 + 40*(M.wind || 0), len: pk === 1 ? 2 : 2 + Math.round(3*P)}); };
      while (R.length < want) R.push(fresh(null));
      for (let i = R.length - 1; i >= 0; i--){ const d = R[i]; d.h -= d.v*dt; if (d.h <= 0){ if (R.length > want) R.splice(i, 1); else fresh(d); } }
      if (R.length > want + 600) R.length = want + 600; }
    for (const d of this.dust) d.t += dt; this.dust = this.dust.filter(d => d.t < .9);
    // shepherds and their flocks out on the pasture by day, near the camera, out of sight when they come and go
    if (Wd && this.viewBox){ const day = hour >= 6 && hour < 19, inView = (x, y) => { const a = IX(x, y), b = IY(x, y), [a0, b0, a1, b1] = this.viewBox; return a > a0 - 30 && a < a1 + 30 && b > b0 - 30 && b < b1 + 30; };
      if (day && this.flocks.length < 3 && Math.random() < dt*(this.t < 2 ? 30 : .5)){ const x = cam[0] + (Math.random() - .5)*520, y = cam[1] + (Math.random() - .5)*520;
        const kd = Wd.kindAt(x, y); let ok = (kd === 'farm' || kd === 'chalk') && (this.t < 2 || !inView(x, y)) && !Wd.onRiver(x, y, 10) && Wd.lakeAt(x, y) > 1.3; if (ok && kd === 'farm'){ const f = Wd.field(x, y); ok = !f.k || f.k === 'meadow'; }
        if (ok) for (const z of Wd.places.zones) if (Math.hypot(x - z.x, y - z.y) < z.r + 16){ ok = false; break; }
        if (ok) for (const [x1, y1, x2, y2] of Wd.roads) if (segDist(x, y, x1, y1, x2, y2) < 12){ ok = false; break; }
        if (ok){ const n = 5 + Math.floor(Math.random()*5); this.flocks.push({x, y, v: Math.floor(Math.random()*6), a: Math.random()*6, sheep: Array.from({length: n}, (_, i) => ({ox: (Math.random() - .5)*22, oy: (Math.random() - .5)*16, vx: 0, vy: 0, mv: 0, ph: Math.random()*6, v: i + Math.floor(Math.random()*9)}))}); } }
      for (const F of this.flocks){ F.x += dt*.4; F.a += dt*.9;
        for (const q of F.sheep){ if (q.mv > 0){ q.mv -= dt; q.ox += q.vx*dt; q.oy += q.vy*dt; } else if (Math.random() < dt*.12){ q.mv = .8 + Math.random()*1.6; const a = Math.random()*Math.PI*2; q.vx = Math.cos(a)*3 - q.ox*.08; q.vy = Math.sin(a)*2 - q.oy*.08; } } }
      this.flocks = this.flocks.filter(F => Math.hypot(F.x - cam[0], F.y - cam[1]) < 700 && (day || inView(F.x, F.y))); }
  }
  /* what falls in each 40-pixel column of the screen (iq-m5-087): 0 rain, 1 sleet, 2 snow, by the ground under it */
  /* the chunks in view as two layers (iq-m5-340, the user: the map lighter on the phone, as the dungeons were): the
     ground (over the map's own green) and the standing things, each laid once into a canvas CHUNK_LAYER.margin pixels
     bigger than the view each way and copied each frame in place of a copy of every chunk's two canvases (about twenty
     chunks overlapping, so each screen pixel painted several times over). Laid again only when the view's size changes,
     the camera passes the margin, or a chunk in view is not the one laid (baked again for a season, a place come or gone,
     Larkspire reached); never while a chunk in or near the view is still to bake (the old way stands then). The offsets
     are whole pixels and the layers the same drawing moved by whole pixels, so the picture is the one the chunks give */
  chunkLayer(Wd, vis, ox, oy, vw, vh, chip){
    if (!CHUNK_LAYER.on || typeof document === 'undefined') return null; const m = CHUNK_LAYER.margin, L = this.layer || (this.layer = {g: null, s: null, refs: null, ox: 0, oy: 0, vw: 0, vh: 0, m});
    /* (412: chip, the GPU context whose chip holds the chunks: the two layers kept there too, never a canvas and its copy on the
       chip; one of the other kind, or of a chip since lost, let go and laid again) */
    for (const k of ['g', 's']){ const C = L[k]; if (C && (C.__glLayer ? !chip || C.chip !== chip.chip : !!chip)){ C.width = 0; C.height = 0; L[k] = null; L.refs = null; } }
    let ok = L.refs && L.vw === vw && L.vh === vh && L.m === m && Math.abs(ox - L.ox) <= m && Math.abs(oy - L.oy) <= m;
    if (ok) for (const [i, j] of vis){ const k = i + ',' + j; if (!L.refs.has(k) || L.refs.get(k) !== Wd.chunks.get(k)){ ok = false; break; } }
    if (ok) return L;
    if (this.layerSize !== vw + 'x' + vh){ this.layerSize = vw + 'x' + vh; return null; }      /* (a size held two frames first: a pinch changes it every frame) */
    const X0 = ox - m, Y0 = oy - m, W = vw + 2*m, H = vh + 2*m, lay = [];
    for (const [i, j] of chunksAround(ox, oy, vw, vh, m)){ const ch = Wd.chunks.get(i + ',' + j); if (!ch) return null; if (chip) toChip(ch, chip); lay.push([i + j, ch, i + ',' + j]); }
    lay.sort((p, q) => p[0] - q[0]);      /* (back to front as the view's own list: the same order, a stable sort over the same loop) */
    for (const k of ['g', 's']){ if (!L[k]) L[k] = chip ? chip.layer() : document.createElement('canvas'); if (L[k].width !== W || L[k].height !== H){ L[k].width = W; L[k].height = H; } }
    const gg = L.g.getContext('2d'), sg = L.s.getContext('2d'); for (const q of [gg, sg]){ q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.imageSmoothingEnabled = false; }
    gg.fillStyle = '#3d5a2a'; gg.fillRect(0, 0, W, H); sg.clearRect(0, 0, W, H);
    for (const [, ch] of lay) gg.drawImage(ch.g, ch.gx - X0, ch.gy - Y0);
    for (const [, ch] of lay) sg.drawImage(ch.s, ch.sx - X0, ch.sy - Y0);
    L.refs = new Map(lay.map(q => [q[2], q[1]])); Object.assign(L, {ox, oy, vw, vh, m}); const T = globalThis.__IQ_RLAY; if (T) T.lay = (T.lay || 0) + 1; return L; }
  /* the graphics chip's ceiling (gfx/glbatch.js onGpuPressure, 412; the user's iPhone 19 Dec: 256 MB on the chip on this map,
     263 MB entering Highmoor with the map's chunks still held there): the chunks kept on the chip let go, the least lately
     used first, until need MB are freed; never one in view while the map is shown (shown), and for a while after, no chunk
     baked ahead of a pan (CHUNK_GPU.lean ms), so what was let go is not baked again at once; and none until the map is moved
     (CHUNK_GPU.move, 28 Dec: a map only looked at, on a full chip, baked one ahead and let it go again every eight seconds
     for ever: a third of a second's painting each time, and heat). Not shown: the two layers of
     the view too. Classic keeps its canvases (the ceiling is the chip's). Returns the MB let go */
  gpuPress(need, why, shown){ const Wd = this.world; if (!Wd) return 0; let px = 0;
    if (!shown) px += this.trimLayer();
    const view = shown && Wd.inView || new Set();
    for (const k of Wd.order.slice()){ if (px*4/1048576 >= need) break; const c = Wd.chunks.get(k); if (!c || !c.chip || view.has(k)) continue;
      for (const q of ['g', 's']){ const L = c[q]; if (L && L.__glLayer) px += L.width*L.height; } Wd.letGo(k); }
    Wd.order = Wd.order.filter(k => Wd.chunks.has(k)); if (Wd.job && !Wd.chunks.has(Wd.job.k) && !view.has(Wd.job.k)) Wd.job = null; Wd.leanAt = performance.now(); Wd.leanCam = shown && this.cam ? this.cam.slice() : null;
    return px*4/1048576; }
  /* has the map been moved since the ceiling let its chunks go (CHUNK_GPU.move) */
  movedOn(Wd){ const L = Wd.leanCam; if (L && Math.hypot(this.cam[0] - L[0], this.cam[1] - L[1]) >= CHUNK_GPU.move) Wd.leanCam = null; return !Wd.leanCam; }
  /* let the layers go (the memory trim, view/memtrim.js) */
  trimLayer(){ const L = this.layer; if (!L) return 0; let px = 0; for (const k of ['g', 's']) if (L[k]){ px += L[k].width*L[k].height; L[k].width = 0; L[k].height = 0; L[k] = null; } L.refs = null; return px; }
  /* the map's own picture (the screen's size at the map's zoom) let go while another scene is shown (view/memtrim.js onRest, 419) */
  restPic(){ if (performance.now() - (this.drawnAt || 0) < 3000) return 0; let px = this.trimLayer(); for (const c of new Set([this.cvGL, this.cv2, this.cv])) if (c && c.width){ px += c.width*c.height; c.width = 0; c.height = 0; } return px; }
  precipCols(vw0){ const n = Math.ceil(vw0/40), Wd = this.world, o = this.vo; if (!Wd || !o) return new Array(n).fill(0);
    if (this.pcols && this.pcols.at === o[0] + ',' + o[1] + ',' + Wd.month && this.pcols.v.length === n) return this.pcols.v;
    const v = []; for (let i = 0; i < n; i++){ const a = o[0] + i*40 + 20, b = o[1] + (this.vh || 800)*.55, cov = Wd.snowCover(a/2 + b, b - a/2); v.push(cov ? (Wd.SN.grass === 'winter' ? 2 : 1) : 0); }
    this.pcols = {at: o[0] + ',' + o[1] + ',' + Wd.month, v}; return v; }
  /* draw the map into the world canvas; labels and tap targets are in world pixels */
  draw(out, g, VW, VH, now){ this.drawnAt = performance.now();
    const z = this.zoom || 1, vw = Math.ceil(VW / z), vh = Math.ceil(VH / z);
    /* GPU mode (WebGL stage 3): the map is drawn into a picture kept on the graphics chip, so its drawing calls are the chip's, not
       the processor's, and the finished map is no longer sent to the chip each frame; Classic keeps its own canvas */
    { const gpu = !!(out && out.__gpu); if (gpu ? !(this.cvGL && this.cvGL.chip === out.chip) : false) this.cvGL = out.layer(); this.cv = gpu ? this.cvGL : (this.cv2 || (this.cv2 = this.cv && !this.cv.__glLayer ? this.cv : document.createElement('canvas'))); }      /* (drawlint: one kept picture) */
    if (this.cv.width !== vw || this.cv.height !== vh){ this.cv.width = vw; this.cv.height = vh; }
    const c = this.cv.getContext('2d'); c.imageSmoothingEnabled = false;
    this.ensure(g); this.vw = vw; this.vh = vh; const Wd = this.world;
    /* the chunks kept on the chip (CHUNK_GPU, 412): onChip, the GPU context they are drawn with now, null in Classic. Chunks held
       by a chip no longer drawn on (Classic after the chip's context was lost) are let go and painted again */
    const onChip = out && out.__gpu && CHUNK_GPU.on && typeof out.keepOnChip === 'function' ? out : null;
    if (this.chipOf && this.chipOf !== (onChip && onChip.chip)){ for (const [k, ch] of [...Wd.chunks]) if (ch.chip && (!onChip || ch.chip !== onChip.chip)) Wd.letGo(k); Wd.order = Wd.order.filter(k => Wd.chunks.has(k)); Wd.job = null; }
    this.chipOf = onChip && onChip.chip;
    { const gc = guildCols(g); A.GUILD[0] = gc[0]; A.GUILD[1] = gc[1]; }      // the guild's colours, as its livery has them (sim/livery.js; cosmetic)
    const pa = this.paView(g); let party = null;
    if (pa){ let [x, y, dx, dy] = along(pa.back ? pa.p.slice().reverse() : pa.p, pa.f); if (pa.mode === 'ship') [x, y] = seaward(x, y); { const sq = sightPos(g, [x, y]); if (sq){ dx = sq[0] - x; dy = sq[1] - y; [x, y] = sq; } } party = {x, y, dx, dy, mode: sightNow(g) ? 'foot' : pa.mode || 'foot'}; }      // (stopped at a sight on the way: walked out to it and back, on foot, sim/sights.js)
    if (!this.cam){ const T = g.realm.trip, s = T && T.site && SITES.find(q => q.id === T.site), P0 = T && T.place && placeById(T.place);
      this.cam = party ? [party.x, party.y] : s ? [s.x, s.y] : P0 ? NODES[P0.node].slice() : [HALL.x + 30, HALL.y - 60]; this.follow = !!party; }
    if (party && this.follow){ const o = this.off || 0; this.cam[0] += (party.x + o - this.cam[0])*.05; this.cam[1] += (party.y + o - this.cam[1])*.05; }
    this.clamp();
    const cIX = IX(this.cam[0], this.cam[1]), cIY = IY(this.cam[0], this.cam[1]), ox = Math.round(cIX - vw/2), oy = Math.round(cIY - vh/2);
    odoCam(ox, oy, now); const XS = Wd.crossings, S = (x, y) => [Math.round(IX(x, y) - ox), Math.round(IY(x, y) - oy - deckZ(XS, x, y))]; this.lastS = S;      /* (kept for the finale's beats laid over the map, view/finale.js) */      // (on a bridge's deck a traveller walks on it, src/world/crossings.js deckZ)
    this.viewBox = [ox - 20, oy - 20, ox + vw + 20, oy + vh + 40]; this.vo = [ox, oy];
    c.fillStyle = '#3d5a2a'; c.fillRect(0, 0, vw, vh);
    // the chunks in view, back to front; at most a few new ones are painted each frame (the rest the next frames)
    const vis = chunksAround(ox, oy, vw, vh, 0);
    vis.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    Wd.inView = new Set(vis.map(([i, j]) => i + ',' + j));
    const t0 = Wd.bakeView(vis, this.cam, this.warm), got = [];
    for (const [i, j] of vis) got.push(Wd.chunk(i, j, false));
    if (onChip) for (const ch of got) if (ch) toChip(ch, onChip);
    this.warm = got.every(Boolean);
    const LY = this.warm ? this.chunkLayer(Wd, vis, ox, oy, vw, vh, onChip) : null;      /* the chunks laid once into two layers a margin bigger than the view (iq-m5-340) */
    if (LY) c.drawImage(LY.g, ox - LY.ox + LY.m, oy - LY.oy + LY.m, vw, vh, 0, 0, vw, vh);
    else { if (CHUNK_GPU.soft && !this.warm) softWash(c, Wd, vis, got, ox, oy); for (const ch of got) if (ch) c.drawImage(ch.g, ch.gx - ox, ch.gy - oy); }
    // when all in view is ready, paint one chunk just beyond the view every few frames, so a pan finds it waiting
    /* (iq-m5-340, the user: the realm map redrawing its assets every few seconds while looked at or scrolled): only a chunk
       within PREFETCH.ring screen pixels of the view, and room made for it only by letting go one farther off; before,
       every cell of the view's bounding box in chunk space was wanted (an iso view's box holds more cells than the cap),
       so each bake let go an earlier one beyond the view and the map baked a chunk every few frames for ever, still or
       panning (25 bakes in 6 s standing still, 110 in 18 s panning to and fro over 39 chunks). What is in view is baked
       as before, so the picture is the same */
    if (this.warm && performance.now() - t0 < 4 && performance.now() - (Wd.leanAt ?? -1e9) > CHUNK_GPU.lean && this.movedOn(Wd) && ((this.pf = (this.pf || 0) + 1) % 4 === 0 || Wd.job)){      /* (a chunk ahead baked a slice a frame too, iq-m5-406: whole, it was a frame of 300-700 ms on a slow phone) */ const ci = this.cam[0]/CH, cj = this.cam[1]/CH, near = new Set(); let best = null, bd = 1e9;
      for (const [i, j] of chunksAround(ox, oy, vw, vh, PREFETCH.ring)){ const k = i + ',' + j; near.add(k); if (Wd.chunks.has(k)) continue;
        const d = (i + .5 - ci)**2 + (j + .5 - cj)**2; if (d < bd){ bd = d; best = [i, j]; } }
      const cap = Math.max(CHUNK_KEEP, vis.length + CHUNK_SPARE), room = Wd.chunks.size < cap || [...Wd.chunks.keys()].some(k => !near.has(k));
      if (best && room && near.size < cap){ Wd.keep = near; try { const nb = Wd.chunk(best[0], best[1], t0 + 8); if (nb && onChip) toChip(nb, onChip); } finally { Wd.keep = null; } } }
    drawRealmLap(c, Wd, got, ox, oy, vw, vh, z, now, CH); drawLandingBoats(c, Wd, ox, oy, vw, vh, now, false);      // the water lapping at the banks, the landings' boats behind their jetties (iq-m5-209)
    if (LY) c.drawImage(LY.s, ox - LY.ox + LY.m, oy - LY.oy + LY.m, vw, vh, 0, 0, vw, vh);
    else for (const ch of got) if (ch) c.drawImage(ch.s, ch.sx - ox, ch.sy - oy);
    drawLandingBoats(c, Wd, ox, oy, vw, vh, now, true);
    this.extraSmoke = []; for (const ch of got) if (ch && ch.smokes) for (const q of ch.smokes) this.extraSmoke.push(q);      // the farmsteads' chimneys (iq-m5-087)
    { const bk = blightK(g); if (bk !== BLIGHT.k && this.world){ BLIGHT.k = bk; this.world.bcache && this.world.bcache.clear(); this.world.letGoAll(); } }
    /* a new land opened: its cloud lifts and its ground is painted (sim/newlands.js) */
    if (this.landsK !== landsKey(g) || this.landsW !== this.world){ this.landsK = landsKey(g); this.landsW = this.world; if (this.world) this.world.openLands(Object.keys(LANDS).filter(id => landOpen(g, id))); }
    if (this.world) this.world.setScour(scourOf(g).stage);
    const t = now, hour = lightHour(((g.clock || 0) % DAY) / HOUR, this.cam ? this.cam[1] : 0, seasonAt(Math.floor((g.clock || 0)/DAY) + 1).month), night = hour < 5 || hour >= 21, dusk = (hour >= 18 && hour < 21) || (hour >= 5 && hour < 7);
    { const wk = (1 - nightK(hour))*(1 - .5*duskK(hour)); if (MASS.wind && wk > .02) for (const ch of got) if (ch && ch.mass && ch.mass.sheen.length) drawWind(c, ch.mass.sheen, ch.sx - ox, ch.sy - oy, vw, vh, t, wk); }      // the wind over the woods' crowns (view/realm/mass.js: a few soft bands of light, a fillRect a crossed run)
    // water glints on the rivers and the sea near the coast, sails turning, ships riding the swell
    for (let i = 0; i < 40; i++){ const rv = RIVERS[i % RIVERS.length], k = (i*.618 + t*.02) % 1, seg = Math.floor(k*(rv.pts.length - 1)), f = (k*(rv.pts.length - 1)) % 1, [x1, y1] = rv.pts[seg], [x2, y2] = rv.pts[seg + 1];
      const [sx, sy] = S(x1 + (x2 - x1)*f, y1 + (y2 - y1)*f); if (sx < 0 || sx > vw || sy < 0 || sy > vh) continue; if (Math.sin(t*3 + i) > .3){ c.fillStyle = '#9cc4e4'; c.fillRect(sx - 1, sy, 2, 1); } }
    for (let i = 0; i < 60; i++){ const yy = this.cam[1] - 400 + ((i*97) % 800), xx = coastAt(yy) + 6 + (i*37 % 120); const [sx, sy] = S(xx, yy); if (sx < 0 || sx > vw || sy < 0 || sy > vh) continue; if (Math.sin(t*2 + i*1.3) > .6){ c.fillStyle = '#7aa6cc'; c.fillRect(sx, sy, 2, 1); } }
    const allMills = Wd.places.mills.slice(); for (const ch of got) if (ch && ch.mills) allMills.push(...ch.mills);      // (the country's own mills on their rises too, iq-m5-195)
    for (const m of allMills){ const sx = m.x - ox, sy = m.y - oy; if (sx < -20 || sx > vw + 20 || sy < -20 || sy > vh + 20) continue; const a = t*1.2 + m.ph;
      const M = millSails(a); c.drawImage(M, Math.round(sx) - 12, Math.round(sy) - 12); }
    for (const sh of Wd.places.ships){ const [sx, sy] = S(sh.x, sh.y); if (sx < -40 || sx > vw + 40 || sy < -40 || sy > vh + 20) continue; const bob = Math.round(Math.sin(t*1.6 + sh.ph)); c.drawImage(sh.s.c, sx - sh.s.ax, sy - sh.s.ay + bob); }
    // the sites: the structure, then a marker of its state; uncharted ones lie under cloud
    this.labels = []; this.hits = [];
    const R = g.realm, T = R.trip;
    // what came and went since the chunks were painted: repaint the ground round each new or vanished place
    { const v = (R.dyn && R.dyn.v) || 0; if (Wd.dynV !== v){ const spots = [...PLACES.filter(p => p.dyn), ...SITES.filter(q => q.dyn)].filter(q => Number.isFinite(q.x)).map(q => [q.x, q.y]).concat(Wd.dynSpots || []);
        for (const [qx, qy] of spots) for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++){ const k = Math.floor((qx + di*50)/CH) + ',' + Math.floor((qy + dj*50)/CH); if (Wd.letGo(k)) Wd.order = Wd.order.filter(z => z !== k); if (Wd.job && Wd.job.k === k) Wd.job = null; }
        Wd.dynSpots = spots.slice(0, 40); Wd.dynV = v; } }
    for (const a of ashOnMap(g)){ const [ax, ay] = S(a.x, a.y), [bx] = S(a.x + a.r, a.y), rr = Math.max(8, Math.abs(bx - ax)); if (ax < -rr || ax > vw + rr || ay < -rr || ay > vh + rr) continue;      /* the ash round a Cult cell (sim/ashcult.js, iq-m5-346): a grey that spreads as it grows, flecked with cinders */
      const gr = c.createRadialGradient(ax, ay, rr*.15, ax, ay, rr); gr.addColorStop(0, 'rgba(70,64,60,.55)'); gr.addColorStop(.6, 'rgba(96,90,84,.32)'); gr.addColorStop(1, 'rgba(110,104,98,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(ax, ay, rr, rr*.62, 0, 0, Math.PI*2); c.fill();
      for (let k = 0; k < 18; k++){ const an = strHash(a.id + k) % 628/100, d = (strHash(k + a.id) % 100)/100*rr*.8; c.fillStyle = k % 5 === 0 ? 'rgba(200,90,40,.55)' : 'rgba(46,42,40,.5)'; c.fillRect(Math.round(ax + Math.cos(an)*d), Math.round(ay + Math.sin(an)*d*.62), 1, 1); } }
    const QP = {}, siteLamps = [];      // where the quest marks go (sim/arcs.js); the sites' torches, for the night
    for (const s of SITES){ if (s.gone) continue; const st = R.sites[s.id], [x, y] = S(...siteSpot(s)); if (x < -70 || x > vw + 70 || y < -50 || y > vh + 100) continue;
      if (!st){ if (!this.fog) this.fog = makeFog(); const dx = Math.sin(t*.13 + x*.01)*3, dy = Math.sin(t*.09 + y*.013)*1.5; c.save(); c.imageSmoothingEnabled = true; const h = strHash(s.id), kx = .92 + h % 7*.045, ky = .92 + (h >> 4) % 5*.05, sx = (h >> 8) % 21 - 10; c.drawImage(this.fog, x - 84*kx + dx, y - 16 - 46*ky + dy, 168*kx, 92*ky); c.globalAlpha = .55; c.drawImage(this.fog, x - 70 + sx - dx*1.5, y - 52, 140, 74); c.restore(); continue; }      // (two layers drifting apart a little, iq-m5-145; each place's bank its own size and lean, so several near the hall never look stamped)
      // the site as a small scene of its own (30 Oct): its kind, its grade's dread, calm once cleared (and not grown back),
      // dim while only rumoured; its pieces cast their own shadows, so only the soft light is added here
      const sp = A.siteSprite(siteKind(s), st.state === 'rumour', strHash(s.id) % 7, {grade: s.dyn === 'cell' && s.cell ? [1, 1, 3, 6][s.cell.size] || 1 : s.grade, cleared: !!st.clears && !st.grown && !st.fill, terrain: s.terrain, cap: siteCap(s)}); c.drawImage(litOf(sp).c, x - sp.ax, y - sp.ay);
      if (st.state !== 'rumour') siteMarks(c, g, s, sp, x, y, t, night || dusk);      // a special dungeon told by its mark, never by its size (the user, 2 Dec)
      if (st.state === 'rumour'){ if (!this.fog) this.fog = makeFog(); const dx = Math.sin(t*.13 + x*.01)*2; c.save(); c.imageSmoothingEnabled = true; c.globalAlpha = .7; c.drawImage(this.fog, x - 44 + dx, y - 34, 88, 46); c.restore(); }      // (iq-m5-145: a rumoured site seen through a veil of the map's own fog, as the haze over the uncharted)
      // its torches and braziers flicker, a tower's glow and a dread place's red light breathe
      for (const [lx, ly, r, rgb, k] of sp.lights){ const X = x + lx, Y = y + ly, f = Math.sin(t*13 + lx*3 + s.x) + Math.sin(t*7.3 + ly);
        if (k === 'torch'){ c.fillStyle = f > .4 ? '#ffe08a' : '#ffb040'; c.fillRect(X, Y - 2, 1, 2); c.fillStyle = f > -.6 ? '#ff7a2a' : '#c8501a'; c.fillRect(X, Y, 1, 1); if (f > 1) c.fillRect(X + (f > 1.5 ? 1 : -1), Y - 1, 1, 1);
          glow(c, X, Y - 1, r, rgb, (night || dusk ? .5 : .2) + f*.03); if (night || dusk) siteLamps.push([X, Y - 1, 0]); }
        else glow(c, X, Y, r, rgb, (night ? .42 : .26) + .1*Math.sin(t*2 + lx)); }
      const why = blocked(g, s), here = T && T.site === s.id && T.phase !== 'home', fx = x + sp.flag[0], fy = y + sp.flag[1];
      if (st.state === 'charted' && st.clears){ c.fillStyle = P.out; c.fillRect(fx, fy - 14, 1, 14); gflag(c, g, fx + 1, fy - 14, 6, 4, Math.sin(t*4 + s.x) > 0 ? 1 : 0); }
      const mid = y + sp.box[1] + Math.round(sp.box[3]*.6);
      if (st.grown && Math.sin(t*3) > -.2) glow(c, x, mid, 24, '230,70,50', .25 + .1*Math.sin(t*3));
      else if (((g.realm.raids || {}).mon || {}).stir && g.realm.raids.mon.stir.site === s.id){ glow(c, x, mid, 26, '255,90,50', .26 + .12*Math.sin(t*2.4)); drawStir(c, x, mid + 6, s, t, hordeOf(g, s).more); }      /* its monsters gathering at the mouth (sim/monraid.js) */
      else if (st.fill && st.fill.k === 'new' && st.fill.told) glow(c, x, mid, 20, '190,130,255', .18 + .08*Math.sin(t*2));      // new tenants hold it (sim/refill.js, iq-m5-188): it stirs in their colour
      if (here && T.phase === 'delve') glow(c, x, mid, 28, '255,200,90', .35 + .15*Math.sin(t*5));
      this.labels.push({x, y: y + sp.label, text: st.state === 'rumour' ? 'Rumoured site' : s.name, big: st.state === 'rumour' ? 0 : grandOf(s), grade: s.grade, lv: siteLevel(g, s), why, rumour: st.state === 'rumour', here, deathmark: s.grade >= 3, grown: st.grown});
      const bw = Math.max(36, sp.box[2]), bh = Math.max(40, sp.box[3]); this.hits.push({id: s.id, x: x + sp.box[0] + Math.round((sp.box[2] - bw)/2), y: y + sp.box[1] + sp.box[3] - bh + 8, w: bw, h: bh});
      QP[s.id] = [x, y + sp.top - 2]; }
    // the sights by the roads (iq-m5-309, sim/sights.js): each its own small scene (view/realmart.js sightSprite), its name on
    // a flat plate as a place's, tapped for its card (view/groupsheet.js 'sight')
    for (const SG of SIGHTS){ if (!sightThere(g, SG)) continue; const [x, y] = S(SG.x, SG.y); if (x < -60 || x > vw + 60 || y < -50 || y > vh + 80) continue;
      const sp = A.sightSprite(SG.kind, strHash(SG.id) % 7); c.drawImage(litOf(sp).c, x - sp.ax, y - sp.ay); downSightLive(c, SG.kind, x, y, t, night); soundSightLive(c, SG.kind, x, y, t, night); meresSightLive(c, SG.kind, x, y, t, night);
      for (const [lx, ly, r, rgb] of sp.lights || []) glow(c, x + lx, y + ly, r, rgb, night || dusk ? .4 : .12);
      if (sightAsk(g, SG)) QP['sight:' + SG.id] = [x, y + sp.box[1] - 2];      // somebody asks for the guild here: its mark over it (sim/sightasks.js)
      this.labels.push({x, y: y + sp.label, text: SG.name, town: true, sight: true});
      const bw = Math.max(34, sp.box[2]), bh = Math.max(30, sp.box[3]); this.hits.push({id: 'unit:sight:' + SG.id, unit: {k: 'sight', id: SG.id}, x: x + sp.box[0] + Math.round((sp.box[2] - bw)/2), y: y + sp.box[1] + sp.box[3] - bh + 8, w: bw, h: bh}); }
    // the new country, live (iq-m5-187): Larkspire's lanterns among the trees (all that shows of it until it is reached,
    // then its lights over the town), and once Karrowdeep has been walked, a dashed line under the mountains between its gates
    { const reached = larkspireReached(g), nk = [...NORTH_PLACES, ...LAND_PLACES].filter(p => PLACES.includes(p)).map(p => p.id + '@' + p.node).join(','); if (reached !== !!Wd.lark || nk !== (Wd.northK || '')){ Wd.northK = nk;      /* (the north's places from rank C and its moving towns at their grounds, M6.7) */ Wd.lark = reached; Wd.places = layoutPlaces(Wd.seed, Wd.placeBiome, Wd.placeKeep, (x, y) => Wd.roofSnow(x, y)); Wd.letGoAll(); }
      const ln = LARKSPIRE && NODES[LARKSPIRE.node]; if (ln){ const [lx, ly] = S(ln[0], ln[1]); if (lx > -80 && lx < vw + 80 && ly > -80 && ly < vh + 60){ const dark = night ? 1 : dusk ? .7 : .25;
        for (let k = 0; k < 22; k++){ const a = k*2.39996, r = 6 + (k*37 % 30), X = lx + Math.round(Math.cos(a)*r*1.6), Y = ly + Math.round(Math.sin(a)*r*.8) - 8 - (k % 4)*5, tw = Math.sin(t*1.7 + k*1.3);
          if (tw < -.7 && !night) continue; const col = ['255,214,120', '255,150,190', '120,230,210'][k % 3]; glow(c, X, Y, 4, col, (.12 + .2*dark)*(1 + tw*.25)); if (dark > .5 && k % 2 === 0) siteLamps.push([X, Y, 0]); c.fillStyle = ['#ffe6a0', '#ffc0da', '#b0f4e4'][k % 3]; if (dark > .3 || k % 3 === 0) c.fillRect(X, Y, 1, 1); } } } }
    if (karrowWalked(g)){ const [ax, ay] = S(...KARROW.west), [bx, by] = S(...KARROW.east); c.save(); c.setLineDash([3, 3]); c.lineDashOffset = -t*2; c.strokeStyle = 'rgba(20,14,10,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(ax, ay + 1); c.lineTo(bx, by + 1); c.stroke(); c.strokeStyle = 'rgba(232,200,120,.85)'; c.lineWidth = 1; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.restore(); }
    // the summit cairn with the guild's banner (iq-m5-219: The Bell on Whitecrown done): flat stones stacked, lit from the
    // upper left on the one stone ramp, a contact shadow, a pole and the guild's own flag flapping in the wind
    { const CN = (((g.realm || {}).epics || {}).cairns) || {}; for (const id of Object.keys(CN)){ const M = NORTH_MARKS[id]; if (!M) continue; const [x, y] = S(M[0], M[1]); if (x < -20 || x > vw + 20 || y < -30 || y > vh + 20) continue;
      c.fillStyle = 'rgba(20,16,34,.35)'; c.fillRect(x - 4, y + 1, 9, 2);
      for (const [dx, dy, w, top, mid, dk] of [[-3, -2, 7, '#c8c4bc', '#94908c', '#5e5a62'], [-2, -4, 5, '#d4d0c6', '#a09c96', '#66626a'], [-1, -6, 3, '#dcd8ce', '#aaa69e', '#6e6a72']]){ c.fillStyle = dk; c.fillRect(x + dx, y + dy, w, 2); c.fillStyle = mid; c.fillRect(x + dx, y + dy, w - 1, 1); c.fillStyle = top; c.fillRect(x + dx, y + dy, Math.max(1, w - 3), 1); }
      c.fillStyle = '#4a3a2a'; c.fillRect(x, y - 15, 1, 9); gflag(c, g, x + 1, y - 15, 6, 4, Math.floor(t*6) % 3); } }
    // Steinholt's stones (R9, Ascension A4): each Ascended hero's own quest cut on a runestone in a row by the village:
    // a tall slab lit on its left face, shaded on its right, a contact shadow, the cut runes picked out in gold
    { const ST = (g.realm || {}).stones || [], N0 = NODES.v_steinholt; if (ST.length && N0) ST.forEach((s0, i) => { const [x, y] = S(N0.x + 14 + (i % 6)*5 - (i >> 1)%2, N0.y + 10 + Math.floor(i/6)*6); if (x < -20 || x > vw + 20 || y < -30 || y > vh + 20) return;
      c.fillStyle = 'rgba(20,16,34,.35)'; c.fillRect(x - 2, y + 1, 6, 2); c.fillStyle = '#5e5a62'; c.fillRect(x - 1, y - 8, 4, 9); c.fillStyle = '#9a968e'; c.fillRect(x - 1, y - 8, 2, 9); c.fillStyle = '#c8c4bc'; c.fillRect(x - 1, y - 8, 1, 8); c.fillRect(x, y - 9, 2, 1);
      c.fillStyle = '#e2b84a'; for (let k = 0; k < 3; k++) c.fillRect(x + (k % 2), y - 6 + k*2, 1, 1); }); }
    // the guild's seat (iq-m5-036): the old seat in ruins, the hall restored, the grounds, the seat of the guild (hallStage),
    // its banners flying from the hall restored on
    { const [x, y] = S(750, 1490), ks = A.wildIsles(MERE_ISLES, Wd.roofSnow(750, 1490) ? 1 : 0); c.drawImage(litOf(ks).c, x - ks.ax, y - ks.ay); }      // the mere's islands, wild until the masons come
    { const [x, y] = S(HALL.x, HALL.y), ri = Math.max(0, rankIndex(R.rank || 'F')), kp = A.hallSeat(hallStage(g), ri, Math.floor(t*9) % 3, spireMark(g)); c.drawImage(litOf(kp).c, x - kp.ax, y - kp.ay);
      for (const [fx, fy, big] of kp.flags){ const X = x + fx, Y = y + fy, L = big ? 11 : 7, fw = big ? 6 : 4, fh = big ? 4 : 3, wv = Math.floor(t*3 + fx) & 1;
        c.fillStyle = P.out; c.fillRect(X, Y - L, 1, L); c.fillStyle = '#e8c860'; c.fillRect(X, Y - L - 1, 1, 1);
        gflag(c, g, X + 1, Y - L + 1, fw, fh, wv); }
      this.hallAt = {x: IX(HALL.x, HALL.y), y: IY(HALL.x, HALL.y), sp: kp};
      this.labels.push({x: x + kp.label[0], y: y + kp.label[1], text: `${(g.name || DEFAULT_NAME).toUpperCase()} HALL`, town: true}); this.hits.push({id: 'hall', x: x + kp.box[0], y: y + kp.box[1], w: kp.box[2], h: kp.box[3]}); }
    // Moving the Seat (sim/newseat.js): the new seat rising at its site by the masons' work, and once moved the old Quarter
    // at its old place as the guild's chapter house
    { const SM = R.seat, site = SM && SM.site && SEAT_SITES[SM.site];
      if (site && SM.done == null){ const k = Math.min(1, (SM.work || 0)/SEAT.days), [x, y] = S(site.pt[0], site.pt[1]), kp = A.seatRising(k, site.stone);
        castOn(c, kp, x, y); c.drawImage(litOf(kp).c, x - kp.ax, y - kp.ay); this.labels.push({x: x + kp.label[0], y: y + kp.label[1], text: `THE NEW SEAT (${Math.round(k*100)}%)`, town: true}); }
      if (site && SM.done != null){ const [ox, oy] = oldSeatPt(), [x, y] = S(ox, oy), kp = A.hallSeat(hallStage(g), Math.max(0, rankIndex(R.rank || 'F')), Math.floor(t*9) % 3);
        castOn(c, kp, x, y); c.drawImage(litOf(kp).c, x - kp.ax, y - kp.ay); this.labels.push({x: x + kp.label[0], y: y + kp.label[1], text: 'THE OLD SEAT · CHAPTER HOUSE', town: true}); A.chapterPennant(c, x + 26, y + 6, guildCols(g), t); } }
    // camps, fairs and new villages: drawn live, since they come and go
    for (const pl of PLACES){ if (!pl.dyn || !Number.isFinite(pl.x) || !Number.isFinite(pl.y)) continue; const [x, y] = S(pl.x, pl.y); if (x < -60 || x > vw + 60 || y < -60 || y > vh + 40) continue; const v = pl.id.length + Math.round(pl.x);
      // each piece on dry ground and off the road (iq-m5-034): a house, a tent or a stall that would stand in the water or on
      // the road is moved to the nearest dry ground beside it, worked out once for the place
      const fixes = this.dynFix || (this.dynFix = new Map()); let fx = fixes.get(pl.id); if (!fx){ fx = {taken: [], at: new Map()}; fixes.set(pl.id, fx); }
      const dry = (mx, my) => { const k = Wd.kindAt(mx, my); if (k === 'sea' || k === 'cloud' || Wd.lakeAt(mx, my) < 1.05 || Wd.onRiver(mx, my, 2)) return false; for (const [x1, y1, x2, y2] of Wd.roads){ if (mx < Math.min(x1, x2) - 8 || mx > Math.max(x1, x2) + 8 || my < Math.min(y1, y2) - 8 || my > Math.max(y1, y2) + 8) continue; if (segDist(mx, my, x1, y1, x2, y2) < 5) return false; } return true; };
      const spotFor = (dx, dy) => { const key = dx + ',' + dy; if (fx.at.has(key)) return fx.at.get(key); let best = [dx, dy];
        for (let rr = 0; rr <= 18; rr += 3){ let hit = null; for (let a = 0; a < 8 && !hit; a++){ const ex = dx + Math.round(Math.cos(a*Math.PI/4)*rr), ey = dy + Math.round(Math.sin(a*Math.PI/4)*rr*.5), mx = pl.x + ey + ex/2, my = pl.y + ey - ex/2;
            if (dry(mx, my) && !fx.taken.some(([tx, ty]) => Math.abs(tx - ex) < 7 && Math.abs(ty - ey) < 4)) hit = [ex, ey]; if (rr === 0) break; } if (hit){ best = hit; break; } }
        fx.taken.push(best); fx.at.set(key, best); return best; };
      const put = (sp, dx0, dy0) => { const [dx, dy] = spotFor(dx0, dy0); castOn(c, sp, x + dx, y + dy); c.drawImage(litOf(sp).c, x + dx - sp.ax, y + dy - sp.ay); };
      if (pl.kind === 'village'){ const hs = [[-14, -6], [6, -10], [-4, 4], [14, 2], [-18, 8]]; for (const [dx, dy] of hs) put(A.house(9, 8, HW[0], HR[0] + 1, {wall: pl.region === 'cinder' ? 'dark' : pl.region === 'gloamfen' ? 'wood' : 'timber', roof: ['straw', 'brown', 'red'][(v + dx) & 1 ? 0 : 1], chimney: true, snow: Wd.roofSnow(pl.x + dx, pl.y + dy)}, v + dx), dx, dy); put(A.well(), 2, 10); }
      else if (pl.kind === 'fair'){ for (let k = 0; k < 5; k++){ const a = k/5*Math.PI*2; put(A.stall(v + k), Math.round(Math.cos(a)*16), Math.round(Math.sin(a)*8)); }
        for (const [dx, dy] of [[-22, -6], [22, -4]]){ put(A.tent(v + dx), dx, dy); c.fillStyle = P.out; c.fillRect(x + dx, y + dy - 18, 1, 9); c.fillStyle = Math.sin(this.t*5 + dx) > 0 ? '#e8b04a' : '#c03a2a'; c.fillRect(x + dx + 1, y + dy - 18, 4, 2); } }
      else { const ring = [[-12, -6], [10, -8], [14, 6], [-10, 8], [0, -12]]; ring.forEach(([dx, dy], k) => put(A.tent(v + k), dx, dy));
        if (pl.dyn === 'caravan'){ put(A.coach(v % 3, 0, false, 1), -2, 2); }
        else if (pl.house && HOUSES[pl.house]){ const [c1, c2] = HOUSES[pl.house].cols; c.fillStyle = P.out; c.fillRect(x, y - 24, 1, 20); c.fillStyle = c1; c.fillRect(x + 1, y - 24, 7, 5); c.fillStyle = c2; c.fillRect(x + 3, y - 23, 3, 2); }
        const fx = x + 2, fy = y + 2; c.fillStyle = Math.sin(this.t*12 + v) > 0 ? '#ffb040' : '#ff7a2a'; c.fillRect(fx - 1, fy - 2, 3, 2); glow(c, fx, fy - 2, 10, '255,170,80', night ? .5 : .25); }
      if (pl.guild){ if ((pl.stage || 0) >= 2){ for (const [dx, dy] of [[-24, 2], [22, 10]]) put(A.house(9, 8, HW[0], HR[0] + 1, {wall: 'timber', roof: 'brown', chimney: true}, v + dx*3), dx, dy); put(A.church(v, 'stone'), 4, -16); }      // the guild's own village (Treasury II, sim/villages.js): grown, and under the guild's banner
        c.fillStyle = P.out; c.fillRect(x - 2, y - 30, 1, 22); gflag(c, g, x - 1, y - 30, 7, 5); }
      this.labels.push({x, y: y + 16, text: pl.name.toUpperCase(), town: true}); this.hits.push({id: pl.id, x: x - 28, y: y - 26, w: 56, h: 40});
      if (T && T.phase === 'home' && T.place === pl.id) this.labels.push({unit: true, own: true, x, y: y - 32, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · THE COMPANY`, col: A.GUILD[1]}); }      // a group's tag, not a place's plate (31 Oct)
    // the forward camp (sim/camps.js): its tents, the guild's banner and the fire outside its city's gate; the Company
    // round the fire when it rests there
    // (iq-m5-323, the user, 18 Nov: "a proper, nicer guild camp ... outside the city walls, beside the city") drawn as the
    // guild's camp (view/realmart.js guildCamp: the pavilion in the livery, the tents, the fence, the horse line, the forge)
    // where campSpot puts it: on open dry ground just outside the place's walls, beside the road in towards the hall. The
    // sim's own point (C.pt, src/sim/company.js campPt) is kept as it was, so no road's hours change: only the drawing moved
    const campLamps = [];      /* (the camp's fire and lanterns, into the night's lamps below) */
    { const C = theCamp(g); if (C){ const cp = this.campSpot(C), [x, y] = S(cp[0], cp[1]); if (!(x < -70 || x > vw + 70 || y < -70 || y > vh + 70)){
      const home = T && T.phase === 'home' && T.place === C.id, gc = A.guildCamp(guildCols(g), !!Wd.roofSnow(cp[0], cp[1])), fr = Math.floor(t*9) % 3;
      c.drawImage(gc.c, x - gc.ax, y - gc.ay); this._campPlot = [cp[0] - 23, cp[1] - 17, cp[0] + 23, cp[1] + 17]; this._campTrack = {x: x - gc.ax, y: y - gc.ay, w: gc.c.width, h: gc.c.height, fy: y + gc.c.height - gc.ay - 4};      /* (what stands in front of it drawn over it again: occlude) */
      const [fx, fy] = [x + gc.fire[0], y + gc.fire[1]]; putSprite(c, A.campfire(fr), fx, fy + 1, false, 0); glow(c, fx, fy - 2, 11, '255,170,80', night ? .5 : .22); campLamps.push([fx, fy - 2, 2]);
      { const [gx, gy] = [x + gc.forge[0], y + gc.forge[1]]; c.fillStyle = Math.sin(t*7) > 0 ? '#ff8a3a' : '#e05a22'; c.fillRect(gx - 1, gy - 1, 3, 1); glow(c, gx, gy - 1, 7, '255,140,60', night ? .45 : .18); }
      for (const [dx, dy] of gc.flags){ c.fillStyle = P.out; c.fillRect(x + dx, y + dy - 15, 1, 15); c.fillStyle = '#e8c860'; c.fillRect(x + dx, y + dy - 16, 1, 1); gflag(c, g, x + dx + 1, y + dy - 14, 6, 5, Math.floor(t*3 + dx) & 1); }
      { const [px0, py0] = [x + gc.pennant[0], y + gc.pennant[1]], wv = Math.floor(t*4) & 1; c.fillStyle = guildCols(g)[0]; c.fillRect(px0 + 1, py0, 4 - wv, 1); c.fillRect(px0 + 1, py0 + 1, 3, 1); c.fillStyle = guildCols(g)[1]; c.fillRect(px0 + 1, py0 + 1, 1, 1); }
      if (night) for (const [dx, dy] of gc.lamps){ c.fillStyle = '#ffd77a'; c.fillRect(x + dx, y + dy, 1, 1); glow(c, x + dx, y + dy, 6, '255,200,110', .5); campLamps.push([x + dx, y + dy, 1]); }
      if (!home) this.labels.push({x, y: y + 20, text: 'FORWARD CAMP', town: true});      // (resting there: the Company's tag over it, campScene below)
      this.hits.push({id: C.id, x: x - 32, y: y - 30, w: 64, h: 50}); } } }
    // the other guilds' forward camps (sim/rivalcamps.js, 14 Dec): their pavilion and tents in their own colours, outside the
    // place on the side away from the guild's own camp (one drawn a place; the first guild to have set up there)
    { const seen = new Set(); for (const q of (R.rivals ? R.rivals.list : []).filter(z => z.alive && z.camp).sort((a, b) => (a.camp.at - b.camp.at) || (a.id - b.id))){ const K = q.camp;
        if (seen.has(K.place)) continue; seen.add(K.place); const H = Wd.places && Wd.places.hits.find(h => h.id === K.place), pp = placePt(K.place); if (!H || !pp) continue;
        const cp = this.campSpot({place: K.place, pt: [2*H.x - pp[0], 2*H.y - pp[1]]}, 'rival:' + K.place), [x, y] = S(cp[0], cp[1]); if (x < -70 || x > vw + 70 || y < -70 || y > vh + 70) continue;
        const cols = q.banner.cols, gc = A.guildCamp(cols, !!Wd.roofSnow(cp[0], cp[1])); c.drawImage(gc.c, x - gc.ax, y - gc.ay);
        const [fx, fy] = [x + gc.fire[0], y + gc.fire[1]]; putSprite(c, A.campfire(Math.floor(t*9 + q.id) % 3), fx, fy + 1, false, 0); glow(c, fx, fy - 2, 10, '255,170,80', night ? .45 : .18); campLamps.push([fx, fy - 2, 2]);
        if (night){ const lp = new Path2D(); for (const [dx, dy] of gc.lamps){ lp.rect(x + dx, y + dy, 1, 1); campLamps.push([x + dx, y + dy, 1]); } c.fillStyle = '#ffd77a'; c.fill(lp); }      /* (the lamps in one path, filled once: drawlint) */
        this.labels.push({unit: true, x, y: y + 20, text: `${q.name.toUpperCase()} · CAMP`, col: cols[0]}); unitHit(this, x, y, {k: 'rival', id: q.id}); } }
    // the places: names, tap targets, the Company's banner when it is staying there
    for (const h of Wd.places.hits){ const [x, y] = S(h.x, h.y); if (x < -h.R*2 || x > vw + h.R*2 || y < -h.R || y > vh + h.R) continue; const ry = Math.round(h.R*.55);
      this.labels.push({x, y: y + ry, text: h.name.toUpperCase(), town: true}); this.hits.push({id: h.id, x: x - h.R*.9, y: y - h.R*.6, w: h.R*1.8, h: h.R*1.15}); QP[h.id] = [x, y - Math.round(h.R*.6) - 6];
      if (T && T.phase === 'home' && T.place === h.id){ c.fillStyle = P.out; c.fillRect(x, y - 30, 1, 22); gflag(c, g, x + 1, y - 30, 8, 6);
        this.labels.push({unit: true, own: true, x, y: y - 32, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · THE COMPANY`, col: A.GUILD[1]}); } }      // one tag for the Company, styled as a group's (the user, 31 Oct)
    TRACK = []; if (this._campTrack){ TRACK.push(this._campTrack); this._campTrack = null; }
    // the shepherds' flocks on the pasture, then the traffic on the roads
    const sleepy = hour >= 22 || hour < 5;      // the dead of night: those camped by the road asleep in their bedrolls, one on watch (iq-m5-144)
    const lit = night || dusk, W1 = this.sky || asMix(weatherAt(g)), rainy = (W1.rain || 0) > .2, lamps = this.lamps; lamps.length = 0; lamps.push(...siteLamps); if (lit) lamps.push(...campLamps);      // (hoods up once the rain has set in, iq-m5-094)
    this.grownLayer(c, g, S, vw, vh, lit);      // the quarters places grew for the guild's works (src/world/grow.js)
    this.treasuryLayer(c, g, S, vw, vh, t, lit, lamps, night, Wd);      // the Treasury's works out in the realm (Treasury II): roads, bridges, waystations, estates, ventures
    // the farmsteads' beasts in their yards (iq-m5-145, iq-m5-087's proposal): grazing, now and then looking up, shifting a
    // step this way or that, each on its own phase; brought in for the night
    if (!night) for (const ch of got){ if (!ch || !ch.beasts) continue; for (const [bx, by, kind, v, ph] of ch.beasts){ const wob = Math.sin(t*.13 + ph)*1.5, [x, y] = S(bx + wob, by); if (x < -12 || x > vw + 12 || y < -12 || y > vh + 12) continue;
      const fr = Math.sin(t*.5 + ph*2) > .35 ? 0 : 1, fl = Math.cos(t*.13 + ph) < 0;
      const sp0 = kind === 'cow' ? A.cow(v, fr) : kind === 'hen' ? A.hen(v, Math.sin(t*2.6 + ph*3) > .2 ? 1 : 0) : A.sheep(v, fr), sp = fl ? A.flip(sp0) : sp0, X = Math.round(x), Y = Math.round(y);
      if (kind !== 'hen'){ const sh = A.shadow(kind === 'cow' ? 4 : 3); c.drawImage(sh.c, X - sh.ax, Y - sh.ay); } c.drawImage(sp.c, X - sp.ax, Y - sp.ay); } }      // (not among the travellers the trees are drawn again over: the yard is kept clear of trees)
    // the wild things (iq-m5-195): deer grazing and looking up, a hare sat up or crouched in its form, a heron standing
    // or hunched to the water; each on its own phase, never walking (so nothing slides), turned now and then; by day only
    if (!night) for (const ch of got){ if (!ch || !ch.game) continue; for (const [bx, by, kind, v, ph] of ch.game){ const [x, y] = S(bx, by); if (x < -12 || x > vw + 12 || y < -14 || y > vh + 12 || shyOf(bx, by)) continue;
      const fl = Math.sin(t*.05 + ph*3) < 0, fr = kind === 'deer' ? (Math.sin(t*.4 + ph*2) > .2 ? 0 : 1) : kind === 'hare' ? (Math.sin(t*.25 + ph*5) > .5 ? 1 : 0) : (Math.sin(t*.3 + ph) > .4 ? 1 : 0);
      const sp0 = kind === 'deer' ? A.deer(v, fr) : kind === 'hare' ? A.hare(v, fr) : A.heron(fr), sp = fl ? A.flip(sp0) : sp0, X = Math.round(x), Y = Math.round(y);
      if (kind !== 'hare'){ const sh = A.shadow(kind === 'deer' ? 4 : 2); c.drawImage(sh.c, X - sh.ax, Y - sh.ay); } c.drawImage(sp.c, X - sp.ax, Y - sp.ay); } }
    for (const F of this.flocks){ const [fx, fy] = S(F.x, F.y); if (fx < -40 || fx > vw + 40 || fy < -30 || fy > vh + 30) continue; const list = [];
      for (const q of F.sheep){ const [x, y] = S(F.x + q.ox, F.y + q.oy); list.push({y, d: () => putSprite(c, A.sheep(q.v, q.mv > 0 ? 2 + (Math.floor(t*8 + q.ph) & 1) : Math.sin(t*.6 + q.ph) > .2 ? 1 : 0), x, y, q.vx - q.vy < 0, 7)}); }
      { const [x, y] = S(F.x - 16, F.y + 10); list.push({y, d: () => putPerson(c, `shepherd|||${F.v}`, x, y, 1, 0, t, 0, {rain: rainy}, null, true)}); }
      { const ra = 20, [x, y] = S(F.x + Math.cos(F.a)*ra, F.y + Math.sin(F.a)*ra*.8); list.push({y, d: () => putSprite(c, A.dog(Math.floor(t*10) & 1), x, y, -Math.sin(F.a) - Math.cos(F.a)*.8 < 0, 6)}); }
      list.sort((p, q) => p.y - q.y); for (const it of list) it.d(); }
    // the realism engine's crowd budget: only so many travellers on screen at once (about four groups by day and two by
    // night for a phone's view, more when zoomed out), the same ones kept from frame to frame, so the roads look used,
    // not busy as a fair (the user, 28 Oct)
    const area = Math.max(1, Math.min(3, (vw*vh)/(400*560))), crowd = Math.round((lit ? 2 : 4)*area), onScreen = this.carts.filter(cv => { const [wx, wy] = onWay(cv.pts, cv.f), [x, y] = S(wx, wy); return !(x < -40 || x > vw + 40 || y < -30 || y > vh + 30); });
    // the guild's couriers, the recruits walking to the hall and the camp's messenger are travellers too: they come out of
    // the same budget (iq-m5-035), at least one shown when any is on screen
    // and the household's helpers on their errands (sim/household.js): every errand a journey on the roads
    const ours = [...couriersOut(g).map(q => ({q, at: courierAt(g, q)})), ...errandsOut(g).map(e => ({q: e, hh: true, at: errandAt(g, e)}))].filter(o => o.at && !o.at.town).map(o => Object.assign(o, {s: S(o.at.x, o.at.y)})).filter(o => !(o.s[0] < -40 || o.s[0] > vw + 40 || o.s[1] < -30 || o.s[1] > vh + 30)).slice(0, Math.max(1, crowd - 1));
    const shown = new Set(onScreen.sort((a, b) => a.ph - b.ph).slice(0, Math.max(0, crowd - ours.length)));
    const HLOOK = {porter: 'carter', cook: 'drover', clerk: 'merchant', gardener: 'drover', aide: 'pilgrim', apprentice: 'carter', novice: 'pilgrim', groom: 'drover', courier: 'carter', chapter: 'merchant'};
    for (const o of ours){ const [x, y] = o.s, fl = IX(o.at.dx, o.at.dy) < 0, fr = stepFr('c' + (o.hh ? 'h' : '') + o.q.id, x, y, t, STEP_C.h), walk = o.q.kind === 'walk';
      if (o.at.mode === 'camp'){ const e = o.q, p = walk && (e.recruits || [])[0], lk = o.hh ? `${HLOOK[e.role] || 'drover'}|||${e.id % 6}` : p ? heroLook(p.cls, p.name) : `carter|||${e.id % 6}`;      // camped by the road for the night
        roadCamp(c, S, o.at.x, o.at.y, o.at.dx || 1, o.at.dy || 0, [lk], t, e.id, lit ? lamps : null, 0, sleepy);
        this.labels.push({unit: true, own: true, x, y: y - 22, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · ${o.hh ? (HROLES[e.role] ? HROLES[e.role].one.toUpperCase() : 'HELPER') : e.kind === 'walk' ? 'RECRUIT' : e.kind === 'messenger' || e.kind === 'supply' ? 'CARRIER' : e.kind === 'carrier' ? 'CARRIER' : e.kind === 'teacher' ? 'TRAINER' : 'COURIER'}`, col: A.GUILD[1]}); continue; }
      if (o.hh){ const e = o.q, still = o.at.mode === 'camp';
        if (e.role === 'scout') putSprite(c, A.horse(e.id, still ? 0 : fr, `scout|${A.GUILD[0]}|${A.GUILD[1]}|${e.id % 6}`), x, y, fl, 11);
        else putPerson(c, `${HLOOK[e.role] || 'drover'}|||${e.id % 6}`, x, y, o.at.dx, o.at.dy, t, e.id, rainy ? {rain: true} : lit ? {hold: 'lantern'} : null, lit ? lamps : null, still);
        this.labels.push({unit: true, own: true, x, y: y - 22, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · ${HROLES[e.role] ? HROLES[e.role].one.toUpperCase() : 'HELPER'}`, col: A.GUILD[1]}); unitHit(this, x, y, {k: 'errand', id: e.id}); continue; }
      if (walk){ const p = (o.q.recruits || [])[0]; putPerson(c, heroLook(p ? p.cls : 'knight', p ? p.name : 'recruit'), x, y, o.at.dx, o.at.dy, t, o.q.id, rainy ? {rain: true} : null, null, o.at.mode === 'camp'); }
      else putSprite(c, A.horse(o.q.id, o.at.mode === 'camp' ? 0 : fr, `scout|${A.GUILD[0]}|${A.GUILD[1]}|${o.q.id % 6}`), x, y, fl, 11);
      this.labels.push({unit: true, own: true, x, y: y - 22, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · ${o.q.kind === 'walk' ? 'RECRUIT' : o.q.kind === 'messenger' || o.q.kind === 'supply' ? 'CARRIER' : o.q.kind === 'carrier' ? 'CARRIER' : o.q.kind === 'teacher' ? 'TRAINER' : 'COURIER'}`, col: A.GUILD[1]}); unitHit(this, x, y, {k: 'courier', id: o.q.id}); }
    // whoever the Company brought out of a quest dungeon (or an escort going home), on the roads home (sim/questdungeons.js)
    for (const w of qdWalkers(g)){ if (!w.back || !w.back.pts || w.back.pts.length < 2) continue; const at = courierAt(g, w); if (!at || at.town) continue; const [x, y] = S(at.x, at.y); if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue;
      const lk = `${/priest|nun|scholar|elder/.test(w.look) ? 'pilgrim' : /miner|smith/.test(w.look) ? 'carter' : 'drover'}|||${w.id % 6}`;
      if (at.mode === 'camp') roadCamp(c, S, at.x, at.y, at.dx || 1, at.dy || 0, [lk], t, w.id, lit ? lamps : null, 0, sleepy);
      else putPerson(c, lk, x, y, at.dx, at.dy, t, w.id, rainy ? {rain: true} : lit ? {hold: 'lantern'} : null, lit ? lamps : null, false);
      this.labels.push({unit: true, x, y: y - 22, text: `${w.name.toUpperCase()} · GOING HOME`, col: '#e8dcc0'}); }
    // a hero on a journey of their own (sim/rejoin.js): to the healers, to meet the Company (a newcomer after a swap,
    // iq-m5-093), or home to the hall (the one who left it); drawn walking the road with their name, never hidden
    for (const q of (g.realm && g.realm.rejoin) || []){ if ((q.phase !== 'road' && q.phase !== 'healers') || q.withCo || !q.path || q.path.length < 2) continue; const h = g.heroes[q.name]; if (!h) continue;
      const a = rejoinPt(g, q), b = rejoinPt(Object.assign(Object.create(g), {clock: (g.clock || 0) + 300}), q), [x, y] = S(a[0], a[1]); if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue;
      if (rejoinCamped(g, q)) roadCamp(c, S, a[0], a[1], 1, 0, [heroLook(h.cls, q.name)], t, q.name.length*7, lit ? lamps : null, 0, sleepy);      // halted for the night by the road, like everyone travelling (iq-m5-093)
      else putPerson(c, heroLook(h.cls, q.name), x, y, b[0] - a[0] || 1, b[1] - a[1], t, q.name.length*7, Object.assign({kit: kitOf(h.cls)}, rainy ? {rain: true} : lit ? {hold: 'lantern'} : null), lit ? lamps : null, false);      // (their pack and bedroll on the road, iq-m5-209)
      this.labels.push({unit: true, own: true, x, y: y - 22, text: `${q.name.toUpperCase()} · ${q.phase === 'healers' ? 'TO THE HEALERS' : q.home || q.to === 'hall' ? 'GOING HOME' : q.learn ? 'OFF TO LEARN' : 'TO THE COMPANY'}`, col: A.GUILD[1]}); }
    // a hero lent to another guild (sim/loans.js, iq-m5-144): walking there or home by the road (camped by it at night),
    // or at the dungeon's mouth beside the other guild's banner while they work; a tap gives their card (and WATCH)
    // (15 Dec, the owner: "what cannot be seen... doesnt exist") a party sent out on the guild's social work rides as one
    // file with its standard, and allies ride in to the hall or the hunt (view/rides.js, view/rideart.js); the lent hero's
    // own drawing below only for one aboard a coach or a boat
    const rideDone = drawRides(this, c, S, g, t, ridesOf(g), {vw, vh, lit, rainy, sleepy, lamps, rideAt, stepFr, STEP_C, putSprite, putPerson, roadCamp, unitHit, heroLook, flag: decorOn(g, 'standard') ? [A.GUILD[0], A.GUILD[1], 's', heraldryKey(g)] : [A.GUILD[0], A.GUILD[1], '', heraldryKey(g)], marks: (n, P) => rideMarks(g, P, n)});
    for (const q of (g.realm && g.realm.loans) || []){ const h = g.heroes[q.name]; if (!h || rideDone.has(q.id)) continue; const A0 = loanAt(g, q); if (!A0.pt) continue;
      let a = A0.pt; if (A0.mode === 'site') a = [a[0] + 9, a[1] + 6];
      const [x, y] = S(a[0], a[1]); if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue; const lk = heroLook(h.cls, q.name);
      if (A0.mode === 'camp') roadCamp(c, S, a[0], a[1], 1, 0, [lk], t, q.id*5.3, lit ? lamps : null, 0, sleepy);
      else if (A0.mode === 'site'){ c.fillStyle = P.out; c.fillRect(x + 7, y - 17, 1, 17); const wv = Math.floor(t*3 + q.id) & 1; c.fillStyle = q.col || '#a33'; c.fillRect(x + 8, y - 16 + wv, 5, 4); c.fillStyle = 'rgba(20,16,34,.5)'; c.fillRect(x + 8, y - 12 + wv, 5, 1);      // the other guild's pennant
        putPerson(c, lk, x, y, 1, 0, t, q.id*3, null, lit ? lamps : null, true); }
      else { const b = loanAt(Object.assign(Object.create(g), {clock: (g.clock || 0) + 300}), q).pt || a; putPerson(c, lk, x, y, b[0] - a[0] || 1, b[1] - a[1], t, q.id*3, rainy ? {rain: true} : lit ? {hold: 'lantern'} : null, lit ? lamps : null, false); }
      unitHit(this, x, y, {k: 'loan', id: q.id});
      this.labels.push({unit: true, own: true, x, y: y - 22, text: `${q.name.toUpperCase()} · ${q.phase === 'job' || q.phase === 'wait' ? 'WITH ' + String(q.guild).toUpperCase() : q.phase === 'out' ? (q.kind === 'finder' ? 'ON A RUN' : 'LENT OUT') : q.kind === 'finder' && q.comp ? 'TO THE COMPANY' : 'GOING HOME'}`, col: A.GUILD[1]}); }      // (a finder run, iq-m5-211: waiting at the mouth is drawn as at work, and one of the Company goes back to it)
    for (const cv of this.carts){ if (!shown.has(cv)) continue; const [wx, wy, dx, dy] = onWay(cv.pts, cv.f), [x, y] = S(wx, wy); if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue; const fl = dx - dy < 0, fr = cv.camp ? 0 : stepFr('t' + cv.ph, x, y, t, STEP_C.h), k = cv.kind, v = cv.v;
      unitHit(this, x, y, {k: 'travellers', kind: k, n: cv.n || 1, to: cv.pts[cv.pts.length - 1], from: cv.pts[0]});      // tap them for who they are (the user's point 11)
      if (cv.camp && k !== 'coach' && k !== 'cart'){ const lk = k === 'merchant' ? 'merchant' : k === 'pilgrims' ? 'pilgrim' : k === 'rider' ? 'scout' : 'drover', n = k === 'mules' || k === 'drover' || k === 'rider' ? 1 : cv.n;
        roadCamp(c, S, wx, wy, dx, dy, Array.from({length: n}, (_, i) => `${lk}|||${(v + i) % 6}`), t, cv.ph, lit ? lamps : null, k === 'mules' ? Math.min(2, cv.n) : k === 'drover' ? 1 : 0, sleepy); continue; }
      // a coach or a wagon on the road (the user's point 17): its wheels on the ground with its shadow under it (baked into
      // its sprite), its team's stride and its wheels turning by the ground it covers (still while it stands for the night),
      // its body riding its springs, and turned to the road's way only when the road has really turned
      const gait = Math.floor((cv.odo || 0)/2.4 + cv.ph) & 3, wd = cv.dir = turnTo(cv.dir, dx, dy);
      if (k === 'coach'){ const sp = A.coach(v % 6, gait, false, wd); putSprite(c, sp, x, y, false, 0); if (lit) lamps.push([x + sp.lamp[0], y + sp.lamp[1], 0]); continue; }
      if (k === 'cart'){ const sp = A.wagon(v % 6, wd, gait, lit); c.drawImage(sp.c, x - sp.ax, y - sp.ay); TRACK.push({x: x - sp.ax, y: y - sp.ay, w: sp.c.width, h: sp.c.height, fy: y}); if (lit) lamps.push([x + sp.lamp[0], y + sp.lamp[1], 0]); continue; }
      if (k === 'rider'){ putSprite(c, A.horse(v, fr, `scout|${cv.col[0]}|${cv.col[1]}|${v}`), x, y, fl, 11); continue; }
      const items = [], hood = rainy ? {rain: true} : null;
      if (k === 'mules'){ items.push({k: 'p', look: `drover|||${v % 6}`, opt: lit ? {hold: 'lantern', rain: rainy} : hood}); for (let i = 0; i < cv.n; i++) items.push({k: 'm', v: v + i}); }
      else if (k === 'drover'){ items.push({k: 'p', look: `drover|||${v % 6}`, opt: lit ? {hold: 'lantern', rain: rainy} : hood}); items.push({k: 'm', v}); }
      else if (k === 'merchant'){ for (let i = 0; i < cv.n; i++) items.push({k: 'p', look: `merchant|||${(v + i) % 8}`, opt: !i && lit ? {hold: 'lantern', rain: rainy} : hood}); if (v % 2) items.push({k: 'm', v}); }
      else if (k === 'pilgrims'){ for (let i = 0; i < cv.n; i++) items.push({k: 'p', look: `pilgrim|||${(v + i) % 8}`, opt: !i && lit ? {hold: 'lantern'} : null}); }
      else if (k === 'patrol'){ for (let i = 0; i < cv.n; i++) items.push({k: 'p', look: `spear|||${(v + i) % 6}`, opt: !i ? {flag: ['#8a2a24', '#e0c070']} : i === 1 && lit ? {hold: 'torch'} : null}); }
      else if (k === 'cult'){ for (let i = 0; i < cv.n; i++) items.push({k: 'p', look: `cultist|||${(v + i) % 6}`, opt: !i ? {flag: ['#3a0e0e', '#ff7a3a']} : (i % 2 || lit) ? {hold: 'torch'} : null}); }
      drawFile(c, S, cv.pts, cv.f, cv.L, items, t, cv.ph, lit ? lamps : null, 7); }
    // riverboats and their wakes, the ferries on their ropes, ships under sail along the coast
    const shelterNow = !!weatherAt(g).shelter;      /* (riding out a storm: barely under way, as the boats' own clocks have it) */
    for (const b of this.boats){ const [wx, wy, ddx, ddy] = onWay(b.pts, b.f), L = Math.hypot(ddx, ddy) || 1, px2 = wx - ddy/L*b.side, py2 = wy + ddx/L*b.side, [x, y] = S(px2, py2); if (x < -20 || x > vw + 20 || y < -30 || y > vh + 10) continue;
      const up = b.down === false, k = b.wait > 0 ? 0 : (shelterNow ? .15 : 1)*(up ? WAKE_K.up : WAKE_K.down), sp = A.vessel('riverboat', b.v, A.headOf(ddx, ddy), up && k > 0), bob = Math.round(Math.sin(t*2 + b.v)*.6);      // (as fast as it goes: the wake and the crew by its own speed, view/wakeart.js, iq-m5-335g)
      drawWake(c, S, px2, py2, ddx, ddy, 'riverboat', k, t, b.v);
      c.drawImage(sp.c, x - sp.ax, y - sp.ay + bob); drawCrew(c, S, px2, py2, ddx, ddy, 'riverboat', k, t, b.v, k > 0 ? (up ? 'pole' : 'sweep') : null, bob); }
    for (const fe of this.world.ferries){ if (fe.over) continue;      // (the guild's stone bridge carries the road here now, sim/roads.js)
      // its rope from a post at the head of each slipway, the raft hauled to and fro along it between the slipways' feet
      const [ax0, ay0] = S(fe.a[0] + fe.ux*1.5, fe.a[1] + fe.uy*1.5), [bx0, by0] = S(fe.b[0] - fe.ux*1.5, fe.b[1] - fe.uy*1.5); if (Math.max(ax0, bx0) < -20 || Math.min(ax0, bx0) > vw + 20 || Math.max(ay0, by0) < -20 || Math.min(ay0, by0) > vh + 20) continue;
      c.fillStyle = '#4a3a2a'; const n = Math.max(1, Math.round(Math.hypot(bx0 - ax0, by0 - ay0))); for (let i = 0; i <= n; i += 2) c.fillRect(Math.round(ax0 + (bx0 - ax0)*i/n), Math.round(ay0 + (by0 - ay0)*i/n) - 4, 1, 1);
      c.fillStyle = P.out; c.fillRect(ax0, ay0 - 6, 2, 7); c.fillRect(bx0, by0 - 6, 2, 7); c.fillStyle = '#7a5a3a'; c.fillRect(ax0, ay0 - 6, 1, 6); c.fillRect(bx0, by0 - 6, 1, 6);
      const q = (Math.sin(t*.25 + fe.ph) + 1)/2, lo = fe.wet[0] + 2.5, hi = fe.wet[1] - 2.5, tt = lo + (hi - lo)*(.08 + q*.84), rf = A.vessel('raft', 1, A.headOf(fe.ux, fe.uy)), [rx, ry] = S(fe.a[0] + fe.ux*tt, fe.a[1] + fe.uy*tt); c.drawImage(rf.c, rx - rf.ax, ry - rf.ay);
      putSprite(c, A.person('ferry', 'stand', 'r', 0), rx + 1, ry - 1, fe.ux - fe.uy < 0, 6);
      // (iq-m5-216) as the road scene has it (sim/roadcross.js): his pole down into the water, his hut on the first bank by
      // the slipway's head, back from the water beside the road, and a bell on its post at each slipway; tapped,
      // the ferry's card with its name
      { const pp = Math.sin(t*1.1 + fe.ph)*.5 + .5, [wx0, wy0] = S(fe.a[0] + fe.ux*(tt - 1.6 - pp*1.2), fe.a[1] + fe.uy*(tt - 1.6 - pp*1.2)); c.fillStyle = '#6c4c2c'; const n2 = Math.max(1, Math.round(Math.hypot(wx0 - (rx + 1), wy0 + 1 - (ry - 9)))); for (let i = 0; i <= n2; i++) c.fillRect(Math.round(rx + 1 + (wx0 - rx - 1)*i/n2), Math.round(ry - 9 + (wy0 + 1 - ry + 9)*i/n2), 1, 1); }
      { const nx = -fe.uy, ny = fe.ux;
        if (!fe._side){ const ok = sg => [[4, 7], [6, 8], [3, 9]].some(([b, o]) => !waterAt(fe.a[0] - fe.ux*b + nx*o*sg, fe.a[1] - fe.uy*b + ny*o*sg)); fe._side = nx + ny < 0 ? (ok(1) ? 1 : -1) : (ok(-1) ? -1 : 1); }      // (on dry ground, whichever side of the road has it)
        const sd = fe._side, hx = fe.a[0] - fe.ux*4 + nx*7*sd, hy = fe.a[1] - fe.uy*4 + ny*7*sd, [x, y] = S(hx, hy);
        if (!fe._hut) fe._hut = A.house(5, 4, 6, 4, {wall: 'timber', roof: 'brown', chimney: true}, 31); const sp = fe._hut; castOn(c, sp, x, y); c.drawImage(litOf(sp).c, x - sp.ax, y - sp.ay);
        for (const [e, sg] of [[fe.a, 1], [fe.b, -1]]){ const [bx, by] = S(e[0] - fe.ux*sg*1.2 + nx*3.2*sd, e[1] - fe.uy*sg*1.2 + ny*3.2*sd); c.fillStyle = P.out; c.fillRect(bx - 1, by - 6, 3, 1); c.fillRect(bx - 1, by - 5, 1, 5); c.fillRect(bx + 1, by - 5, 1, 5); c.fillStyle = '#d8a83a'; c.fillRect(bx, by - 5, 1, 2); c.fillStyle = '#7a5a3a'; c.fillRect(bx - 1, by - 7, 3, 1); } }
      { const N = ferryName(fe); unitHit(this, rx, ry, {k: 'ferry', name: N.name, river: N.river}); } }
    for (const sh of this.sail){ const [lx, ly, ddx, ddy] = onWay(sh.pts, sh.f), [wx, wy] = seaward(lx, ly), [x, y] = S(wx, wy); if (x < -40 || x > vw + 40 || y < -50 || y > vh + 10) continue;
      if (Wd.kindAt(wx, wy) !== 'sea' && !Wd.onRiver(wx, wy, 2)) continue;      // a lane's stretch over land (until the lanes keep to the water) shows no ship
      const kd = sh.big ? 'carrack' : 'cog', ks = shelterNow ? WAKE_K.ship*.2 : WAKE_K.ship, sp = A.vessel(kd, sh.v, A.headOf(ddx, ddy)), bob = Math.round(Math.sin(t*1.4 + sh.v)); drawWake(c, S, wx, wy, ddx, ddy, kd, ks, t, sh.v); c.drawImage(sp.c, x - sp.ax, y - sp.ay + bob); drawCrew(c, S, wx, wy, ddx, ddy, kd, ks, t, sh.v, null, bob);
      if (sh.name){ this.labels.push({unit: true, x, y: y - sp.ay - 6, text: sh.name.toUpperCase(), col: '#e8e2f2'}); unitHit(this, x, y, {k: 'ship', name: sh.name, big: !!sh.big}); } }
    // the other guilds' parties, on their way to a site or home again, under their own banners
    this._rivShown = 0;
    // the great beasts (iq-m5-277, the addition 28; view/beastmap.js): the beast, its shadow and trail, the farms it burned,
    // the roads it shuts and the travellers fleeing it; tapped for its card
    drawTowerOnMap(c, S, g, t, vw, vh, {label: (x, y, text) => this.labels.push({unit: true, x, y, text, col: '#e8d8ff'})});
    drawBeastsOnMap(this, c, S, g, t, vw, vh, {hit: (x, y, u) => unitHit(this, x, y, u), walker: (look, x, y, fl, fr) => putSprite(c, A.person(look, 'walk', 'r', fr), x, y, fl, 6), label: (x, y, text) => this.labels.push({unit: true, x, y, text, col: '#ff9a8a'}),
      camp: (wx, wy, dx, dy, id) => roadCamp(c, S, wx, wy, dx, dy, ['ranger|||' + id % 6, 'spear|||' + (id + 1) % 6, 'ranger|||' + (id + 3) % 6], t, id*2.7, lit ? lamps : null, 0, false)});      // the hunters' watch-fire by its shut road (iq-m5-450)
    // the Ashfall War, before and after (iq-m5-450; view/warmap.js): the host's tents outside Highmoor, its companies on the roads, the dragon passing over
    drawWarOnMap(c, S, g, t, vw, vh, {hit: (x, y, u) => unitHit(this, x, y, u), label: (x, y, text) => this.labels.push({unit: true, x, y, text, col: '#e8b04a'}), lamp: (x, y) => { if (lit) lamps.push([x, y, 1]); }, tent: (x, y, v) => { const sp = A.tent(v); c.drawImage(sp.c, x - sp.ax, y - sp.ay); },
      file: (path, f, b) => { const k = b.cols || ['#8a8a94', '#d8d0c0'], lk = {knights: ['knight', 'knight', 'paladin'], bowmen: ['ranger'], guild: ['knight', 'ranger', 'mage', 'cleric']}[b.kind] || ['spear', 'drover', 'spear']; drawFile(c, S, path, f, plen(path), Array.from({length: Math.min(5, b.n)}, (_, i) => ({k: 'p', look: heroLook(lk[i % lk.length], b.name + i, k), opt: !i ? {flag: k} : null})), t, b.id.length*1.9, lit ? lamps : null, 7); }});
    // raiders on the road to the hall (iq-m5-197, the user's point 7): from their guild's home, under its banner, camped by
    // the road at night; tapped for a card (view/groupsheet.js 'raiders'). Counted in the crowd budget of rival parties
    { const RP = R.raids && R.raids.plan, ra = RP && RP.mon && !RP.beast && raidersAt(g); if (ra && RP.road && ra.phase !== 'gate'){ const path = hordePath(RP);      /* a horde out of a dungeon (sim/monraid.js) */
        const [wx, wy] = onWay(path, ra.f), [x, y] = S(wx, wy); if (x >= -60 && x <= vw + 60 && y >= -40 && y <= vh + 40){ drawHorde(c, S, k => onWay(path, k), ra.f, plen(path), RP, t, ra.mode === 'camp'); this.labels.push({unit: true, x, y: y - 34, text: RP.name.toUpperCase(), col: '#ff9a8a'}); unitHit(this, x, y, {k: 'raiders'}); } } }
    { const RP = R.raids && R.raids.plan, ra = RP && !RP.cult && !RP.mon && raidersAt(g), q = ra && ra.phase !== 'gate' && (R.rivals ? R.rivals.list : []).find(z => z.id === RP.by);
      if (q && RP.road){ const path = roadPath(RP.road), bf = bandF(RP.road, ra), camp = ra.mode === 'camp' || ra.phase === 'home';      /* (mustering outside their home until they set out) */
        const [wx, wy] = onWay(path, bf), [x, y] = S(wx, wy);
        if (x >= -40 && x <= vw + 40 && y >= -30 && y <= vh + 30){ this._rivShown++;
          const cols = q.banner.cols, hs = homeHands(q, g.clock || 0).slice().sort((a, b) => b.lv - a.lv).slice(0, Math.max(3, Math.min(6, q.heroes.length))).sort((a, b) => (isTank(b.cls) ? 1 : 0) - (isTank(a.cls) ? 1 : 0));
          this.labels.push({unit: true, x, y: y - 22, text: `${q.name.toUpperCase()} · RAIDERS`, col: cols[0]}); unitHit(this, x, y, {k: 'raiders'});
          if (camp){ const [, , cdx, cdy] = onWay(path, bf); roadCamp(c, S, wx, wy, cdx, cdy, hs.map(h => heroLook(h.cls, h.name, cols)), t, q.id*1.9, lit ? lamps : null, 0, sleepy); }
          else drawFile(c, S, path, bf, plen(path), hs.map((h, i) => ({k: 'p', look: heroLook(h.cls, h.name, cols), opt: !i ? {flag: cols} : i === 1 && lit ? {hold: 'torch'} : null})), t, q.id*1.9, lit ? lamps : null, 7); } } }
    // a joint raid's other warbands (iq-m5-337a, the user's P4): each on its own road from its own home, under its own banner,
    // counted in the same crowd budget (two rival parties on screen at most)
    for (const J of raidersAll(g).slice(1)){ const ra = J.at, q = ra && ra.phase !== 'gate' && (R.rivals ? R.rivals.list : []).find(z => z.id === J.id); if (!q || !J.road || (this._rivShown || 0) >= 2) continue;
      const path = roadPath(J.road), bf = bandF(J.road, ra), camp = ra.mode === 'camp' || ra.phase === 'home';
      const [wx, wy] = onWay(path, bf), [x, y] = S(wx, wy); if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue; this._rivShown = (this._rivShown || 0) + 1;
      const cols = q.banner.cols, hs = homeHands(q, g.clock || 0).slice().sort((a, b) => b.lv - a.lv).slice(0, Math.max(3, Math.min(5, q.heroes.length))).sort((a, b) => (isTank(b.cls) ? 1 : 0) - (isTank(a.cls) ? 1 : 0));
      this.labels.push({unit: true, x, y: y - 22, text: `${q.name.toUpperCase()} · RAIDERS`, col: cols[0]}); unitHit(this, x, y, {k: 'raiders'});
      if (camp){ const [, , cdx, cdy] = onWay(path, bf); roadCamp(c, S, wx, wy, cdx, cdy, hs.map(h => heroLook(h.cls, h.name, cols)), t, q.id*1.9, lit ? lamps : null, 0, sleepy); }
      else drawFile(c, S, path, bf, plen(path), hs.map((h, i) => ({k: 'p', look: heroLook(h.cls, h.name, cols), opt: !i ? {flag: cols} : null})), t, q.id*1.9, lit ? lamps : null, 7); }
    let laid = 0;      /* (their roads worked out a few a frame, not all on the first) */
    rivals: for (const first of [true, false]) for (const q of (R.rivals ? R.rivals.list : [])) for (const T of (first ? [q.trip] : q.out || [])){ if ((this._rivShown || 0) >= 2) break rivals; if (!q.alive || !T) continue; const at = rivalAt(g, q, T); if (!at || at.phase === 'in') continue;
      const s = siteById(T.site); if (!s) continue; let path = T._path;
      if (!path){ if (++laid > 3) continue; const T0 = T, a = T0.from || q.home, b = T0.rc != null ? a : T0.to || q.home; path = routeLine(routeNodes(a, s.node)).concat([[s.x, s.y]]); const pb = b === a ? path.slice().reverse() : [[s.x, s.y]].concat(routeLine(routeNodes(s.node, b)));      /* (out from their forward camp or home, back to the camp or home: sim/rivalcamps.js) */
        Object.defineProperty(T, '_path', {value: path, writable: true, enumerable: false, configurable: true}); Object.defineProperty(T, '_pathB', {value: pb, writable: true, enumerable: false, configurable: true}); }
      const rp = at.phase === 'back' ? T.rc != null ? path.slice().reverse() : T._pathB || path.slice().reverse() : path, [wx, wy] = along(rp, at.f), [x, y] = S(wx, wy); if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue;
      if ((this._rivShown = (this._rivShown || 0) + 1) > 2) break rivals;      // the crowd budget: two rival parties on screen at most
      this.labels.push({unit: true, x, y: y - 22, text: q.name.toUpperCase(), col: q.banner.cols[0]}); unitHit(this, x, y, {k: 'rival', id: q.id});
      // three to six of its heroes in file in the guild's colours, the first of its knights carrying its banner
      const cols = q.banner.cols, hs = partyOf(q, T).slice(0, 6).sort((a, b) => (isTank(b.cls) ? 1 : 0) - (isTank(a.cls) ? 1 : 0));
      if (at.mode === 'camp'){ const [, , cdx, cdy] = onWay(rp, at.f); roadCamp(c, S, wx, wy, cdx, cdy, hs.map(h => heroLook(h.cls, h.name, cols)), t, q.id*1.7, lit ? lamps : null, 0, sleepy); continue; }      // camped by the road for the night
      figHits(this, drawFile(c, S, rp, at.f, plen(rp), hs.map((h, i) => ({k: 'p', name: h.name, look: heroLook(h.cls, h.name, cols), opt: !i ? {flag: cols} : i === 1 && lit ? {hold: 'torch'} : null})), t, q.id*1.7, lit ? lamps : null, 7), {k: 'rival', id: q.id}); }
    // the other guilds' carriers, out to their forward camps with stores and home with their winnings (sim/rivalcamps.js),
    // in the same budget as their parties
    for (const cv of carriersOf(g)){ if ((this._rivShown || 0) >= 2) break; const q = (R.rivals ? R.rivals.list : []).find(z => z.id === cv.q); if (!q || !q.alive) continue;
      let path = cv._p; if (!path){ path = routeLine(routeNodes(cv.from, cv.to)); Object.defineProperty(cv, '_p', {value: path, writable: true, enumerable: false, configurable: true}); }
      if (!path || path.length < 2) continue; const f = carrierF(g, cv), [wx, wy, ddx, ddy] = along(path, f), [x, y] = S(wx, wy); if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue;
      this._rivShown = (this._rivShown || 0) + 1; const cols = q.banner.cols, fr = stepFr('rc' + q.id + ':' + cv.start, x, y, t, STEP_C.h);
      putSprite(c, A.horse(q.id*7 + (cv.start | 0) % 5, fr, `scout|${cols[0]}|${cols[1]}|${q.id % 6}`), x, y, IX(ddx || 0, ddy || 0) < 0, 11);
      this.labels.push({unit: true, x, y: y - 22, text: `${q.name.toUpperCase()} · CARRIER`, col: cols[0]}); unitHit(this, x, y, {k: 'rival', id: q.id}); }
    // the guild's squads, under their own pennants, on the road to their contracts or home again
    for (const q of (g.squads && g.squads.list) || []){ const at = squadAt(g, q); if (!at || at.phase === 'delve' || !q.trip.path) continue;
      const p = q.trip.path, pb = q.trip.pathB || p.slice().reverse(), [wx, wy, ddx0] = q.trip.recalled ? along(p, (at.f0 || 0)*(1 - at.f)) : along(at.back ? pb : p, at.f), ddx = q.trip.recalled ? -ddx0 : ddx0, [x, y] = S(wx, wy);      // (a quest's road home starts where its work ended, iq-m5-071)
      if (x < -40 || x > vw + 40 || y < -30 || y > vh + 30) continue;
      this.labels.push({unit: true, own: true, sq: q.id, x, y: y - 22, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · ${String(q.name).toUpperCase()}`, sub: ledBy(g, q), col: q.cols[0], cap: !!(globalThis.__IQ_CAPTAINS && globalThis.__IQ_CAPTAINS.has(q.leader))}); unitHit(this, x, y, {k: 'squad', id: q.id});      /* (cap: a captain leads it, its tag's pennant mark: iq-m5-324a) */
      // its heroes in file under the guild's pennant in the squad's colours (walking the path backwards when called home)
      const mem = (q.trip.party || q.members).filter(n => g.heroes[n]).slice(0, 4).sort((a, b) => (isTank(g.heroes[b].cls) ? 1 : 0) - (isTank(g.heroes[a].cls) ? 1 : 0));
      const sp2 = q.trip.recalled ? p : at.back ? pb : p, sf = q.trip.recalled ? (at.f0 || 0)*(1 - at.f) : at.f;
      if (at.mode === 'camp'){ const [, , cdx, cdy] = onWay(sp2, sf); roadCamp(c, S, wx, wy, cdx, cdy, mem.map(n => heroLook(g.heroes[n].cls, n)), t, q.id*2.3, lit ? lamps : null, 0, sleepy); continue; }      // camped by the road for the night
      figHits(this, drawFile(c, S, sp2, sf, plen(sp2), mem.map((n, i) => ({k: 'p', name: n, look: heroLook(g.heroes[n].cls, n), opt: !i ? {flag: [q.cols[0], q.cols[1], 'p', heraldryKey(g), A.GUILD[0], A.GUILD[1]]} : i === 1 && lit ? {hold: 'lantern'} : null})), t, q.id*2.3, lit ? lamps : null, 7, q.trip.recalled ? -1 : 1), {k: 'squad', id: q.id}); void ddx; }
    // raid scouts: two riders in the raiders' colours watching the hall from the rise before a raid; before the Cult's
    // assault, its zealots on the ridge above the hall with their torches
    { const plan = R.raids && R.raids.plan; if (plan && !plan.mon && (g.clock || 0) < plan.at){
      { const [hx, hy] = S(HALL.x - 34, plan.cult ? HALL.y - 60 : HALL.y + 40); unitHit(this, hx, hy, {k: 'raiders'}); }      // the scouts or the Cult's zealots tapped: the raiders' card (iq-m5-197)
      if (plan.cult){ for (let i = 0; i < 5; i++){ const [x, y] = S(HALL.x - 34 + i*7, HALL.y - 62 + (i % 2)*4); if (x < -20 || x > vw + 20 || y < -30 || y > vh + 20) continue; putPerson(c, `cultist|||${i}`, x, y, 1, 1, t, i, {hold: i % 2 ? 'torch' : i === 2 ? null : 'torch'}, lit ? lamps : null, true); } }
      else for (let i = 0; i < 2; i++){ const a = t*.06 + i*.5, wx = HALL.x - 34 + Math.cos(a)*14, wy = HALL.y + 40 + Math.sin(a)*8, [x, y] = S(wx, wy); if (x < -20 || x > vw + 20 || y < -30 || y > vh + 20) continue;
        putSprite(c, A.horse(i + 1, stepFr('rs' + i, x, y, t, STEP_C.h), `scout|${plan.cols[0]}|${plan.cols[1]}|${i}`), x, y, -Math.sin(a) - Math.cos(a)*.5 < 0, 11); } } }
    // the Company at rest by a site: two tents (one in the guild's blue), the banner planted, a fire with a pot on the
    // stones, the fighters sitting round it (the knight standing watch by the banner) and the wounded lying by the warmth
    const campScene = (x0, y0, x, y, tag = true, fc = null) => {      // (tag: false when the Company's tag is put on by the road party below, so it is never named twice; fc: the forward camp's own fire, its tents and standard already drawn, iq-m5-323)
      const fx = fc ? fc[0] : x + 10, fy = fc ? fc[1] : y + 5, list = [], up = upAgain(g), fighters = (T.party || []).concat(up).filter(n => g.heroes[n]).sort((a, b) => (isTank(g.heroes[b].cls) ? 1 : 0) - (isTank(g.heroes[a].cls) ? 1 : 0)), hurt = (T.carry || []).filter(n => g.heroes[n] && !up.includes(n));
      if (!fc) list.push({y: y - 6, d: () => putSprite(c, A.camptent(0, A.GUILD), x - 10, y - 6, false, 18)}, {y: y - 12, d: () => putSprite(c, A.camptent(1), x + 14, y - 12, false, 18)});
      if (!fc) list.push({y: y - 1, d: () => { c.fillStyle = P.out; c.fillRect(x + 1, y - 19, 1, 19); c.fillStyle = '#e8c860'; c.fillRect(x + 1, y - 20, 1, 1); const wv = Math.floor(t*3) & 1;
        gflag(c, g, x + 2, y - 18, 6, 5, wv); }});
      if (!fc) list.push({y: fy, d: () => { putSprite(c, A.campfire(Math.floor(t*9) % 3), fx, fy, false, 0); if (Math.sin(t*5) > .5){ c.fillStyle = '#ffb040'; c.fillRect(fx + Math.round(Math.sin(t*2)*2), fy - 9 - Math.round((t*6) % 5), 1, 1); } }});
      // a colt tethered by the fire for the night (r7_colt): standing, its head down now and then, a line to a stake
      fighters.filter(n => g.heroes[n].colt).slice(0, 2).forEach((n, i) => { const cl = g.heroes[n].colt, hx = fx + 17 + i*8, hy = fy - 4 - i*5;
        list.push({y: hy, d: () => { c.fillStyle = '#6a4a2a'; c.fillRect(hx + 9, hy - 6, 1, 6); c.fillStyle = 'rgba(70,46,26,.85)'; for (let k = 0; k <= 4; k++) c.fillRect(hx + 4 + k, hy - 9 + Math.round(k*.6), 1, 1);
          putSprite(c, A.horse(COLT_COAT[cl.coat] || 0, Math.sin(t*.7 + i) > .6 ? 1 : 0, null), hx, hy, false, 11); }}); });
      const seats = [[-7, 0, false], [7, -1, true], [-4, -5, false], [5, -5, true], [-2, 5, false], [9, 3, true]];      // (six round the fire for a Company of six)
      fighters.slice(0, 6).forEach((n, i) => { const h = g.heroes[n], lk = heroLook(h.cls, n); if (i === 0 && fighters.length > 1){ list.push({y: y + 2, d: () => putPerson(c, lk, x + 4, y + 2, 1, 1, t, 0, null, null, true)}); return; }
        const [dx, dy, fl] = seats[i % seats.length];
        if (sleepy && fc) return;      /* (at the forward camp they sleep under its canvas, iq-m5-323) */
        if (sleepy){ const [bx, by] = [[-13, 1], [4, 2], [-12, -5], [5, -6], [-5, 7], [-4, -9]][i % 6]; list.push({y: fy + by, d: () => putSprite(c, A.sleeping(lk, i + n.length), fx + bx + 8, fy + by, false, 12)}); return; }      // asleep in their bedrolls, the watch up (iq-m5-144)
        list.push({y: fy + dy, d: () => putSprite(c, A.person(lk, 'sit', 'r', 0), fx + dx, fy + dy, fl, 6)}); });
      hurt.slice(0, 2).forEach((n, i) => { const lk = heroLook(g.heroes[n].cls, n); list.push({y: fy + 8 + i, d: () => putSprite(c, A.lying(lk), fx + (i ? -10 : 3), fy + 8 + i, !!i, 12)}); });
      list.sort((p, q) => p.y - q.y); for (const it of list) it.d();
      if (!fc){ glow(c, fx, fy - 3, 12, '255,170,80', night ? .5 : .25); if (lit) lamps.push([fx, fy - 3, 2]); }
      if (tag) this.labels.push({unit: true, own: true, x: x + 4, y: y - 22, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · THE COMPANY`, col: A.GUILD[1]}); };
    if (T && T.phase === 'home' && T.place && T.place !== 'hall' && !placeById(T.place)){ const s = siteById(T.place); if (s){ const [x0, y0] = S(s.x, s.y); campScene(x0, y0, x0 - 18, y0 + 14); unitHit(this, x0 - 18, y0 + 14, {k: 'company', mode: 'camp'}); } }      // (a tap watches the camp: view/campwatch.js)
    { const C = theCamp(g); if (C && T && T.phase === 'home' && T.place === C.id){ const cp = this.campSpot(C), [x0, y0] = S(cp[0], cp[1]), gc = A.guildCamp(guildCols(g), !!Wd.roofSnow(cp[0], cp[1])); campScene(x0, y0, x0, y0, true, [x0 + gc.fire[0], y0 + gc.fire[1]]); } }      // resting at the forward camp: round its own fire (iq-m5-323)
    // the Company inside a dungeon (iq-m5-136): its banner planted by the way in, its tag over it, so the map shows where
    // the Company is and FIND THE COMPANY lands on it (never on another guild's party arriving at the same dungeon)
    if (T && T.phase === 'delve' && T.site){ const s = siteById(T.site); if (s){ const d0 = T.door ? placePt(T.door) : [s.x, s.y], [x0, y0] = S(d0[0], d0[1]), x = x0 + CO_INSIDE[0], y = y0 + CO_INSIDE[1];      // (by a city's own way: its banner in the city, SF1)
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 2, y, 6, 2); c.fillStyle = P.out; c.fillRect(x, y - 22, 1, 22); c.fillStyle = '#e8c860'; c.fillRect(x, y - 23, 1, 1); gflag(c, g, x + 1, y - 21, 7, 5, Math.floor(t*3) & 1);
      this.labels.push({unit: true, own: true, x, y: y - 26, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · THE COMPANY, INSIDE`, col: A.GUILD[1]}); unitHit(this, x, y, {k: 'company', mode: 'delve'}); } }
    // the Company on the road: on foot in file behind the knight with the banner, a wounded member in a handcart, dust at
    // their heels; or riding a coach, riverboat or ship
    this.partyWorld = party ? [party.x, party.y] : null;
    if (party){ const [x, y] = S(party.x, party.y), sdx = IX(party.dx, party.dy), fl = sdx < 0, ul = Math.hypot(party.dx, party.dy) || 1; unitHit(this, x, y, {k: 'company', mode: party.mode});
      glow(c, x, y - 4, 16, '255,210,120', .25);
      const dusty = () => { if (Math.random() < .3) this.dust.push({x: party.x - party.dx/ul*6, y: party.y - party.dy/ul*6, t: 0});
        for (const d of this.dust){ const [dx2, dy2] = S(d.x, d.y); c.globalAlpha = .5*(1 - d.t/.9); c.fillStyle = '#b8a07a'; c.fillRect(dx2, dy2 - Math.round(d.t*3), 2, 1); } c.globalAlpha = 1; };
      if (party.mode === 'camp'){ campScene(x + 18, y - 14, x, y, false); this.partyPos = [x, y]; }      // halted for the night by the road (sim/travel.js withNights)
      else if (party.mode !== 'foot' || ((g.realm && g.realm.stable) || 0) >= 3){ // riding: the coach, riverboat or ship they took passage on, with the guild's banner flown from it; on a stretch they walk, the guild's own coach once it has one (iq-m5-324a)
        const pm = this.pOdo || (this.pOdo = {x: party.x, y: party.y, d: 0, dir: null}); pm.d += Math.min(20, Math.hypot(party.x - pm.x, party.y - pm.y)); pm.x = party.x; pm.y = party.y; pm.dir = turnTo(pm.dir, party.dx, party.dy);      // its stride by the ground it covers
        const own = party.mode === 'foot', wet = party.mode === 'boat' || party.mode === 'ship', vk = party.mode === 'ship' ? 'carrack' : 'riverboat';
        // afloat, it reads as fast as it truly goes (iq-m5-335g): its own leg's speed, strong downstream, slight upstream
        const pace = wet ? legPace(g.realm.trip, g.clock || 0, plen(pa.p)) : 0, pk = paceK(pace), upB = wet && vk === 'riverboat' && pace > 0 && !isDown(pace);
        const sp = party.mode === 'coach' || own ? A.coach(own ? liveryCoach(A.GUILD[0]) : 0, Math.floor(pm.d/2.4) & 3, true, pm.dir) : A.vessel(vk, 1, A.headOf(party.dx, party.dy), upB), bob = wet ? Math.round(Math.sin(t*1.8)) : 0;      // (a coach's body rides its springs in its sprite; its wheels stay on the road)
        if (wet) drawWake(c, S, party.x, party.y, party.dx, party.dy, vk, pk, t, 1); else dusty();
        c.drawImage(sp.c, x - sp.ax, y - sp.ay + bob); if (wet) drawCrew(c, S, party.x, party.y, party.dx, party.dy, vk, pk, t, 1, vk === 'riverboat' && pk > 0 ? (upB ? 'pole' : 'sweep') : null, bob); this.coPace = wet ? {pace, k: pk, up: upB} : null; TRACK.push({x: x - sp.ax, y: y - sp.ay + bob, w: sp.c.width, h: sp.c.height, fy: y});
        // the guild's banner: from the stern of a boat, from the roof of a coach
        const [bfx, bfy] = sp.stern ? [x + sp.stern[0], y + sp.stern[1] - sp.deck - 1 + bob] : [x + sp.lamp[0], y + sp.lamp[1] - 2 + bob], top = bfy, bx = bfx;
        c.fillStyle = P.out; c.fillRect(bx, top - 9, 1, 10); gflag(c, g, bx + 1, top - 9, 6, 5);
        if (lit && !wet) lamps.push([x + sp.lamp[0], y + sp.lamp[1], 0]);
        this.partyPos = [x, y]; }
      else { dusty();
        const pth = pa.back ? pa.p.slice().reverse() : pa.p, FL = fileOf(g), fighters = FL.fighters, hurt = FL.bed;      /* (one reading of the file, shared with the card: view/companyfile.js, iq-m5-333) */
        const items = fighters.map((n, i) => ({k: 'p', name: n, look: heroLook(g.heroes[n].cls, n), opt: Object.assign({kit: kitOf(g.heroes[n].cls)}, setCloak(g.heroes[n]), !i ? {flag: decorOn(g, 'standard') ? [A.GUILD[0], A.GUILD[1], 's', heraldryKey(g)] : [A.GUILD[0], A.GUILD[1], '', heraldryKey(g)]} : i === 1 && lit ? {hold: 'lantern'} : null)}));      // (each with a pack and bedroll on the road, view/travelkit.js, iq-m5-209)      // (the Company's own standard, sim/livery.js)
        // a colt gentled at Thornby (sim/pastimes.js h.colt) is ridden by its hero (round 7, r7_colt: "Draw the hero riding
        // it on the map"): the rider in the saddle in their own look, the standard in hand if they lead; it keeps its
        // place in the file, so it trots in step with the Company at the Company's pace
        for (let i = 0; i < items.length; i++){ const cl = g.heroes[fighters[i]] && g.heroes[fighters[i]].colt; if (cl) items[i] = {k: 'h', name: fighters[i], v: COLT_COAT[cl.coat] || 0, look: items[i].look, flag: items[i].opt && items[i].opt.flag ? [items[i].opt.flag[0], items[i].opt.flag[1], '', items[i].opt.flag[3]] : null}; }
        const tier = (g.realm && g.realm.stable) || 0;      // the guild's own mount (sim/town.js STABLE; sim/travel.js reads it on the stretches walked), seen (iq-m5-324a)
        if (tier === 2){ const lead = items.slice(0, 1), rest = items.slice(3).map((q, j) => q.k === 'p' ? Object.assign({}, q, {beside: j, opt: Object.assign({}, q.opt, {kit: null})}) : Object.assign({}, q, {beside: j}));      /* (the rest walk beside it, iq-m5-333) */      /* the wagon: two on its bench (its carter's seat), the packs and the wounded in its bed, the others walking alongside, light */
          items.length = 0; items.push(...lead.map(q => q.k === 'p' ? Object.assign({}, q, {opt: Object.assign({}, q.opt, {kit: null})}) : q), {k: 'wagon', v: 0, names: items.slice(1, 3).map(q => q.name).concat(hurt)}, ...rest); }
        else { if (tier === 1 && items.length){ for (const q of items) if (q.k === 'p' && q.opt) q.opt = Object.assign({}, q.opt, {kit: null}); items.splice(1, 0, {k: 'm', v: 1}); }      /* the mule string: the packs on the mule led by the one in front, the rest walking light */
          if (hurt.length && items.length) items.push({k: 'cart', name: hurt[0], look: heroLook(g.heroes[hurt[0]].cls, hurt[0])}); else for (const n of hurt) items.push({k: 'p', name: n, look: heroLook(g.heroes[n].cls, n), opt: {kit: tier ? null : kitOf(g.heroes[n].cls)}}); }
        figHits(this, drawFile(c, S, pth, pa.f, plen(pth), items, t, 0, lit ? lamps : null, 8), {k: 'company', mode: party.mode});      /* (each figure tapped: who it is, iq-m5-333) */
        this.partyPos = [x, y]; } } else this.partyPos = null;
    if (this.partyPos && ((g.company && g.company.members) || []).includes('Wren') && !((g.heroes.Wren || {}).injuredUntil > (g.clock || 0))) drawMiraTiny(c, this.partyPos[0], this.partyPos[1], t);      // Mira circling over the Company (the founders' moments, view/mira.js)
    // cloud shadows on the ground
    occlude(c, got, ox, oy, TRACK, this._campPlot ? [this._campPlot] : null); TRACK = null; this._campPlot = null;
    // the fog banks over the low wet ground, or the morning's mist along the water (iq-m5-087), laid over everything that
    // stands on the land (iq-m5-145, the user: "the trees clip above the fog"): it was laid under the travellers, and the
    // trees, rocks and houses drawn again in front of them (occlude) and the travellers themselves stood out of it uncut;
    // now the fog veils the ground, the scenery, the sites, the travellers and what hides them alike, by its thickness
    // where each stands on the screen. The quest marks, the labels and the Company's tag stay over it
    { const F = this.fogAmount(g, hour, weatherAt(g)); if (F) this.fogLayer(c, ox, oy, vw, vh, t, F); }
    // quest marks by kind (iq-m5-111, the quest rework; sim/questlog.js questMarks): a gold diamond for the story, a silver
    // one for a tale, a gold ! for a town quest in hand (at the town or dungeon it sends the Company to), a pale dashed ?
    // for one offered in a known town; the pursued one larger with a ring, and its road drawn from the Company with the
    // hours. A tap opens the quest's card
    // (iq-m5-293, the user, 15 Nov: "there should always be a dotted line to where the company, or if following a squad, is
    // going") the road still ahead drawn as marching dots: the Company's from where it is to where it is bound (resting, to
    // its next stop: the one you picked, else the Steward's), a followed squad's to its dungeon or home
    // (iq-m5-323, the user, 18 Nov: two dotted lines to the same place) the Company's way ahead kept as this.coWay {pts, to,
    // hrs}: where it is bound and the hours left, so the pursued quest's road below is drawn only when it goes elsewhere
    this.coWay = null;
    try { const ways = [];
      const pa = this.paView(g), T = g.realm.trip;
      if (pa){ const p = pa.back ? pa.p.slice().reverse() : pa.p, w = {pts: wayAhead(p, pa.f), col: ROUTE.co}; ways.push(w);
        this.coWay = {pts: w.pts, to: T.phase === 'back' ? (T.place || 'hall') : T.kind === 'move' ? T.dest : T.site || 'hall', hrs: Math.max(0, ((T.end || 0) - (g.clock || 0))/HOUR)}; }
      else if (T && T.phase !== 'delve'){ const from = T.phase === 'home' ? (T.place || 'hall') : T.kind === 'move' ? T.dest : T.site || 'hall';
        const key = from + '>' + ((nextStop(g) || {}).place || '') + '>' + ((nextStop(g) || {}).sight || '') + '>' + Math.floor((g.clock || 0)/ROUTE.every);
        if (this._rtKey !== key){ this._rtKey = key; let to = (nextStop(g) || {}).place, by = (nextStop(g) || {}).sight; if (!to){ try { const sp = stewardPreview(g); to = sp && !sp.stay ? sp.place : null; by = sp && sp.sight; } catch (e) { to = null; } }
          this._rtTo = to; this._rtPts = to && to !== from ? (() => { try { return by ? sightPath(g, from, by, to) : pathBetween(from, to, g); } catch (e) { return null; } })() : null;
          { const C0 = theCamp(g); if (this._rtPts && this._rtPts.length && C0 && from === C0.id && this.world){ const p0 = this._rtPts; this._rtPts = Object.assign(p0.map(z => z.slice()), {hours: p0.hours, legs: p0.legs, fare: p0.fare}); this._rtPts[0] = this.campSpot(C0).slice(); } }
          { const R0 = this._rtPts; this._rtLay = R0 && R0.length > 1 ? laidOnRoad(R0.line && R0.line.length > 1 ? (() => { const L1 = R0.line.map(z => z.slice()); L1[0] = R0[0].slice(); L1[L1.length - 1] = R0[R0.length - 1].slice(); return Object.assign(L1, {hours: R0.hours, legs: R0.legs, fare: R0.fare}); })() : R0) : null; } }      /* (from the forward camp where it is drawn, iq-m5-323; laid on its road with no loops, iq-m5-333: sim/roadline.js laidOnRoad) */
        if (this._rtPts && this._rtPts.length > 1){ ways.push({pts: this._rtLay || this._rtPts, col: ROUTE.co}); if (this._rtHrs == null || this._rtHk !== key){ this._rtHk = key; this._rtHrs = (() => { try { return legHours(g, this._rtPts); } catch (e) { return 0; } })(); } this.coWay = {pts: this._rtLay || this._rtPts, to: this._rtTo, hrs: this._rtHrs}; } }
      if (this.followSq){ const q = ((g.squads || {}).list || []).find(z => z.id === this.followSq), A = q && squadAt(g, q);
        if (A && A.phase !== 'delve'){ const Tq = q.trip;
          if (Tq.recalled) ways.push({pts: wayAhead(reversePath(Tq.path), 1 - (A.f0 || 0)*(1 - A.f)), col: ROUTE.sq});      /* called home: back the way it came (squadPt's own reckoning) */
          else ways.push({pts: wayAhead(A.back ? (Tq.pathB || reversePath(Tq.path)) : Tq.path, Math.max(0, Math.min(1, A.f))), col: ROUTE.sq}); } }
      for (const w of ways){ if (!w.pts || w.pts.length < 2) continue; c.save(); c.setLineDash([2, 4]); c.lineDashOffset = -Math.floor(t*6) % 6; c.lineCap = 'round';
        const trace = () => { c.beginPath(); w.pts.forEach(([x0, y0], i) => { const [X, Y] = S(x0, y0); if (i) c.lineTo(X, Y - 3); else c.moveTo(X, Y - 3); }); c.stroke(); };
        c.strokeStyle = 'rgba(20,14,10,.55)'; c.lineWidth = 3; trace(); c.strokeStyle = w.col; c.lineWidth = 1.5; trace(); c.restore();
        const E = w.pts[w.pts.length - 1], [X, Y] = S(E[0], E[1]); c.fillStyle = 'rgba(20,14,10,.6)'; c.beginPath(); c.arc(X, Y - 3, 3.5, 0, 7); c.fill(); c.fillStyle = w.col; c.beginPath(); c.arc(X, Y - 3, 2.2, 0, 7); c.fill(); } } catch (e) { /* the road ahead is only a drawing: never let it stop the map */ }
    { let QM = []; try { QM = marksSoon(g); } catch (e) { QM = []; }
      const PB = QM.find(q => q.pursued) ? pursuedBanner(g) : null;
      // (iq-m5-323) one line to one place: when the pursued quest is where the Company is bound, only the Company's own line
      // is drawn (above) and the hours go at its end; when the quest goes on somewhere else its road is drawn from where the
      // Company is now: the way still ahead, then on from there to the quest
      if (PB && PB.to){ const CW = this.coWay, pl = id => typeof id === 'string' && id.startsWith('camp:') ? id.slice(5) : id, same = CW && pl(CW.to) === pl(PB.to), here = !CW && pl(PB.from) === pl(PB.to);      /* (the forward camp outside a place is that place, for the line's sake) */
        let pts = null, hrs = 0;
        if (same){ pts = CW.pts; hrs = CW.hrs; }
        else if (!here){ const on0 = pathBetween(PB.from, PB.to, g) || [], on = on0.length > 1 ? laidOnRoad(on0.line && on0.line.length > 1 ? Object.assign(on0.line.slice(), {hours: on0.hours}) : on0) : on0;      /* (laid on its road, iq-m5-333) */
          pts = CW && CW.pts && CW.pts.length ? CW.pts.concat(on.slice(1)) : on; hrs = (CW ? CW.hrs : 0) + legHours(g, on);
          if (pts.length > 1){ c.save(); c.strokeStyle = 'rgba(242,197,94,.85)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.lineDashOffset = -Math.floor(t*8) % 8; c.beginPath();
            pts.forEach(([x0, y0], i) => { const [X, Y] = S(x0, y0); if (i) c.lineTo(X, Y - 4); else c.moveTo(X, Y - 4); }); c.stroke(); c.restore(); } }
        const L0 = pts && pts[pts.length - 1]; if (L0){ const [X, Y] = S(L0[0], L0[1]); this.labels.push({x: X, y: Y + 14, text: `${Math.max(1, Math.round(hrs))} H`, hours: true}); } }
      for (const q of QM){ const p = QP[q.id]; if (!p) continue; const bob = Math.round(Math.sin(t*3 + p[0]*.1)*2), X = Math.round(p[0]) + 8, Y = Math.round(p[1]) + bob, big = q.pursued;
        const col = q.mark === 'story' ? ['#e8b04a', '#5a3a10', '255,210,90'] : q.mark === 'tale' ? ['#d8d0c0', '#2a2840', '210,220,255'] : q.mark === 'town' ? ['#f2c55e', '#4a3a12', '255,214,120'] : ['#9a94b0', '#2c2839', '200,200,230'];
        glow(c, X, Y - 4, big ? 16 : 12, col[2], big ? .6 : .4);
        if (big){ const k2 = (t % 1.2)/1.2; c.strokeStyle = `rgba(242,197,94,${(1 - k2).toFixed(2)})`; c.lineWidth = 1; c.beginPath(); c.ellipse(X, Y - 4, 8 + k2*10, (8 + k2*10)*.6, 0, 0, 7); c.stroke(); }
        if (q.mark === 'story' || q.mark === 'tale'){ const r = big ? 6 : 5; c.fillStyle = P.out; c.beginPath(); c.moveTo(X, Y - 5 - r - 1); c.lineTo(X + r + 1, Y - 5); c.lineTo(X, Y - 5 + r + 1); c.lineTo(X - r - 1, Y - 5); c.fill();
          c.fillStyle = col[0]; c.beginPath(); c.moveTo(X, Y - 5 - r); c.lineTo(X + r, Y - 5); c.lineTo(X, Y - 5 + r); c.lineTo(X - r, Y - 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(X - 1, Y - 5 - r + 2, 2, 2); }
        else { c.fillStyle = P.out; c.fillRect(X - 4, Y - 11, 9, 12); c.fillStyle = q.mark === 'offered' ? '#1c1924' : col[0]; c.fillRect(X - 3, Y - 10, 7, 10);
          if (q.mark === 'offered'){ c.fillStyle = col[0]; for (let i = 0; i < 7; i += 2){ c.fillRect(X - 3 + i, Y - 10, 1, 1); c.fillRect(X - 3 + i, Y - 1, 1, 1); } for (let i = 0; i < 10; i += 2){ c.fillRect(X - 3, Y - 10 + i, 1, 1); c.fillRect(X + 3, Y - 10 + i, 1, 1); }
            c.fillRect(X - 1, Y - 8, 3, 1); c.fillRect(X + 1, Y - 7, 1, 2); c.fillRect(X, Y - 5, 1, 1); c.fillRect(X, Y - 3, 1, 1); }
          else { c.fillStyle = col[1]; c.fillRect(X, Y - 8, 1, 4); c.fillRect(X, Y - 3, 1, 1); } }
        this.hits.unshift({id: 'qk:' + q.key, mark: q.mark, x: X - 9, y: Y - 15, w: 18, h: 19}); } }
    { const SK = this.sky || asMix(weatherAt(g)), sunK = (1 - nightK(hour))*(1 - .5*duskK(hour))*(1 - .7*(SK.fog || 0));      // (no sun, no cloud shadows: none at night, faint at dusk and in fog, iq-m5-094)
      if (sunK > .02) for (const cl of this.clouds){ const [x, y] = S(cl.x, cl.y); if (x < -200 || x > vw + 200 || y < -200 || y > vh + 200) continue; c.globalAlpha = .16*sunK*(cl.f == null ? 1 : cl.f); c.drawImage(cl.shadow, x - cl.w/2 + 16, y - cl.h/2 + 22); c.globalAlpha = 1; } }
    // birds, smoke
    for (const b of this.birds) for (let i = 0; i < b.n; i++){ const [x, y] = S(b.x - i*5, b.y + (i % 2)*4 + i*2), w = Math.sin(t*10 + b.ph + i) > 0; c.fillStyle = '#1a1420'; c.fillRect(x - 2, y - (w ? 1 : 0) - 40, 2, 1); c.fillRect(x + 1, y - (w ? 1 : 0) - 40, 2, 1); c.fillRect(x, y - 40, 1, 1); }
    for (const s of this.smoke){ const x = Math.round(s.x - ox), y = Math.round(s.y - oy); if (x < -10 || x > vw + 10 || y < -10 || y > vh + 10) continue; const f = s.t/s.life;
      if (s.k === 2){ // a foundry's smoke (iq-m5-145: it rose, but grey on the grey town it never read): thick black puffs
        // swelling as they climb and lean, their tops catching the light, thinning to a dun haze far up
        const r = 1.6 + s.t*.55, R2 = Math.round(r), a = f < .3 ? .9 : f < .65 ? .75 : .5*(1 - f)/.35;
        c.globalAlpha = Math.max(0, a); c.fillStyle = f < .3 ? '#141012' : f < .65 ? '#2a2426' : '#4e4646';
        for (let dy = -R2; dy <= R2; dy++){ const hw = Math.round(Math.sqrt(Math.max(0, r*r - dy*dy))); c.fillRect(x - hw, y + dy, hw*2 + 1, 1); }
        c.fillStyle = f < .3 ? '#3a3234' : '#5e5656'; c.globalAlpha = Math.max(0, a*.8); c.fillRect(x - Math.round(r*.6), y - R2, Math.max(1, Math.round(r*.9)), 1);      // its top lit
        continue; }
      if (s.k){ const zz = (s.k === 2 ? 2 : 1) + Math.floor(s.t*(s.k === 2 ? .7 : .5)); c.globalAlpha = Math.max(0, (s.k === 2 ? .7 : .55)*(1 - f)); c.fillStyle = f < .25 ? (s.k === 2 ? '#241e1c' : '#3a3330') : f < .6 ? '#4e4642' : '#6e6660';
        c.fillRect(x - (zz >> 1), y - (zz >> 1), zz, zz); if (zz > 2){ c.fillRect(x - (zz >> 1) + 1, y - (zz >> 1) - 1, zz - 2, 1); } continue; }
      c.globalAlpha = Math.max(0, .5*(1 - f)); c.fillStyle = s.ash ? '#6e6660' : '#c8c2c8'; const zz = 1 + Math.floor(s.t*.8); c.fillRect(x, y, zz, zz); } c.globalAlpha = 1;
    /* the hour (iq-m5-087, the realism audit: "night too bright and every window lit"): the light eases down from 18:00
       and back up from 4:30, night a deep blue-black, dusk and dawn warm. The windows thin out as the night goes on (most
       lit at supper, a quarter by 23:00, a few late ones after midnight, the early risers before dawn); the inns and
       taverns stay lit till late, the great houses and temples a while longer than the homes, the street lamps all
       night; the watch's fires on the gate towers and the forges' glow in the mining towns burn through it */
    const NK = nightK(hour), DK = duskK(hour);
    if (NK > 0 || DK > 0){ c.save(); c.globalCompositeOperation = 'multiply';
      if (DK > 0){ c.globalAlpha = DK*.3; c.fillStyle = 'rgb(236,150,104)'; c.fillRect(0, 0, vw, vh); }
      if (NK > 0){ c.globalAlpha = NK*.8; c.fillStyle = 'rgb(30,38,86)'; c.fillRect(0, 0, vw, vh); }
      c.restore(); }
    if (NK > .12){ const share = winShare(hour), gl = Math.min(1, NK*1.2);
      const lightWin = (x, y, kind, hq) => { const want = kind === 3 ? 1 : kind === 1 ? (hour >= 1.5 && hour < 5 ? .25 : .95) : kind === 2 ? Math.min(1, share*1.7) : share; if (hq >= want) return;
        c.fillStyle = kind === 3 ? '#ffe6a0' : hq < want*.5 ? '#ffd36a' : '#f0b850'; c.fillRect(x, y, 2, 2); if (kind === 1 || kind === 3 || hq < want*.3) glow(c, x + 1, y + 1, kind === 1 ? 7 : 5, '255,190,90', .32*gl); };
      for (const q of Wd.places.windows){ const x = q[0] - ox, y = q[1] - oy; if (x < 0 || x > vw || y < 0 || y > vh) continue; lightWin(x, y, q[2] || 0, q[3] != null ? q[3] : hsh(Math.floor(q[0]), Math.floor(q[1]), 7)); }
      for (const ch of got) if (ch && ch.wins) for (const [wx, wy, hq] of ch.wins){ const x = wx - ox, y = wy - oy; if (x < 0 || x > vw || y < 0 || y > vh) continue; lightWin(x, y, 0, hq); }      // the farmsteads out in the fields
      for (const [lx, ly] of Wd.places.lights) glow(c, lx - ox, ly - oy, 20, '255,230,160', .6*gl);
      if (this.hallAt){ const [hx, hy] = S(HALL.x, HALL.y), sp = this.hallAt.sp;      // the founders' fire, or the hall's door and windows
        for (const [lx, ly, r] of sp.lights) glow(c, hx + lx, hy + ly, r, '255,170,80', .5*gl);
        sp.win.forEach(([wx, wy], k) => lightWin(hx + wx, hy + wy, k % 4 === 0 ? 1 : 0, ((k*7 + 3) % 10)/10)); }
      if (party) glow(c, this.partyPos[0], this.partyPos[1] - 6, 14, '255,170,80', .45); }
    if (NK > .3) for (const [wx, wy] of Wd.places.watch){ const x = wx - ox, y = wy - oy; if (x < -10 || x > vw + 10 || y < -10 || y > vh + 10) continue; const f = Math.sin(t*11 + wx) + Math.sin(t*6.3 + wy);
      c.fillStyle = f > .3 ? '#ffe08a' : '#ffb040'; c.fillRect(x, y - 1, 2, 2); c.fillStyle = '#ff7a2a'; c.fillRect(x, y + 1, 2, 1); if (f > 1.2) c.fillRect(x + (f > 1.6 ? 1 : 0), y - 2, 1, 1);
      glow(c, x + 1, y, 12, '255,160,70', (.42 + f*.04)*NK); lamps.push([x + 1, y, 1]); }
    for (const [gx, gy, r, rgb, k] of Wd.places.glows){ const x = gx - ox, y = gy - oy; if (x < -30 || x > vw + 30 || y < -30 || y > vh + 30) continue;      // the furnaces' mouths, faint by day
      glow(c, x, y, r, rgb, (NK*.55 + DK*.2 + .1)*(1 + .12*Math.sin(t*3.1 + gx) + .06*Math.sin(t*9 + gy))); if (NK > .3 && !k) lamps.push([x, y, 2]); }
    // the lanterns and torches carried on the roads, and the camp fire, shine through the dark
    if (lit && lamps.length){ c.save(); c.globalCompositeOperation = 'lighter'; for (const [lx, ly, kind] of lamps){ const gs = A.glowSprite(kind === 2 ? 16 : kind ? 9 : 7, kind ? '255,150,60' : '255,200,110'); c.globalAlpha = night ? (kind ? .55 : .5) : .25; c.drawImage(gs.c, Math.round(lx - gs.ax), Math.round(ly - gs.ay)); } c.restore(); }
    /* the regions' names over the land, kept clear of the names of the places, sites and parties drawn over the map (the
       user, 30 Oct: "HIGHMOOR EARTLAND"): each tried where it belongs, then a little above or below, aside, or left out */
    { const uk = (this.uiK || 1)*z, taken = [];      // (uk: map pixels to the screen's, where the names are written)
      for (const l of this.labels){ if (l.bubble) continue; const tw = (Math.max(textWidth(l.text), l.unit || l.town ? 0 : textWidth('VIII · 100')) + 8)/uk;
        taken.push(l.unit ? [l.x - tw/2, l.y - 15/uk, tw, 13/uk] : [l.x - tw/2, l.y, tw, (l.town ? 10 : 21)/uk]); }
      for (const q of this.keepOut || []) taken.push([q.x/uk, q.y/uk, q.w/uk, q.h/uk]);      // (the HUD's cards over the map, in its pixels)
      // the towns and the sites themselves, not only their names (iq-m5-087, the realism audit: "region labels over towns"):
      // a town's whole spread on the screen (its ring of radius R is 2.8R across and 1.4R deep, its roofs rising over it)
      for (const h of this.hits) if (!h.unit || h.id === 'unit:war') taken.push([h.x, h.y, h.w, h.h]);
      for (const h of Wd.places.hits){ const [x, y] = S(h.x, h.y); taken.push([x - h.R*1.35, y - h.R*.72 - 24, h.R*2.7, h.R*1.44 + 24]); }
      const clash = (bx, by, bw, bh) => taken.some(([qx, qy, qw, qh]) => bx < qx + qw + 3 && qx < bx + bw + 3 && by < qy + qh + 3 && qy < by + bh + 3);
      this.regionText = [];      // (where each region's name was written, in the screen's pixels: the HUD hands them to the UI audit)
      for (const [id, Rg] of Object.entries(REGIONS)){ if (Rg.land && !landOpen(g, Rg.land)) continue; const [x, y] = S(Rg.at[0], Rg.at[1]); if (x < -120 || x > vw + 120 || y < -40 || y > vh + 40) continue; const lc = this.rl[id] || (this.rl[id] = regionLabel(Rg.name.toUpperCase()));
        const w2 = lc.width*2, h2 = lc.height*2; let at = null;
        for (const [dx, dy] of [[0, 0], [0, -16], [0, 16], [0, -32], [0, 32], [-48, 0], [48, 0], [-48, -24], [48, 24], [0, -48], [0, 48], [-90, 0], [90, 0], [0, -72], [0, 72], [-90, -48], [90, 48], [-90, 48], [90, -48], [0, -100], [0, 100]]){ const bx = Math.round(x - lc.width + dx), by = Math.round(y - lc.height + dy); if ((dx || dy) && (bx < 2 || bx + w2 > vw - 2 || by < 2 || by + h2 > vh - 2)) continue; if (!clash(bx + 2, by + 2, w2 - 4, h2 - 2)){ at = [bx, by]; break; } }      // (moved aside only to where it is seen whole)
        if (!at) continue; taken.push([at[0], at[1], w2, h2]);
        c.globalAlpha = .75; c.drawImage(lc, at[0], at[1], w2, h2); c.globalAlpha = 1;
        if (at[0] + w2 > 0 && at[0] < vw && at[1] + h2 > 0 && at[1] < vh) this.regionText.push({str: Rg.name.toUpperCase(), x: Math.round((at[0] + 4)*uk), y: Math.round((at[1] + 4)*uk), w: Math.round((w2 - 8)*uk), h: Math.round(14*uk), c: Math.round(VW*(this.uiK || 1)), region: true}); } }
    // clouds over everything (on whole pixels: a cloud drifting by fractions shimmered, the user's point 26), each
    // thickening in and thinning away (iq-m5-094); by night and at dusk they take the same grade as the land under them
    // (they were drawn after it, so they shone white over a dark map)
    const NKc = nightK(hour), DKc = duskK(hour), SK = this.sky || asMix(weatherAt(g));
    // the northern lights (M6.7, iq-m5-352): on clear nights from Hearthfall to Seedtide, when the map looks over the north,
    // curtains of green, teal and rose rippling slowly across the sky above the land, under the clouds
    { const mo = seasonAt(Math.floor((g.clock || 0)/DAY) + 1).month, cy = this.cam ? this.cam[1] : 0, lk = NKc*Math.max(0, Math.min(1, (-cy - 350)/500))*Math.max(0, 1 - (SK.cloud || 0)*1.4);
      if (lk > .05 && (mo >= 8 || mo <= 1)){ const COLS = [[96, 232, 160], [80, 210, 210], [214, 120, 196]], sc = Math.max(1, Math.round(vh/440));
        for (let k = 0; k < 3; k++){ const [r0, g0, b0] = COLS[k], base = vh*(.1 + k*.07), amp = 18 + k*6, ph = t*.12*(1 + k*.3) + k*2.1;
          for (let x = 0; x < vw; x += 2*sc){ const w = Math.sin(x/(110 + k*30) + ph) + .5*Math.sin(x/47 - ph*1.7), yy = Math.round(base + w*amp), hh = Math.round((40 + 30*Math.sin(x/70 + ph*.8 + k))*sc), pulse = .55 + .45*Math.sin(x/160 - ph*2.3);
            if (hh <= 2) continue; c.globalAlpha = lk*.21*pulse; c.fillStyle = `rgb(${r0},${g0},${b0})`; c.fillRect(x, yy, 2*sc, hh);
            c.globalAlpha = lk*.36*pulse; c.fillRect(x, yy + hh - 3*sc, 2*sc, 3*sc); } }
        c.globalAlpha = 1; } }
    for (const cl of this.clouds){ const [x, y] = S(cl.x, cl.y); if (x < -200 || x > vw + 200 || y < -200 || y > vh + 200) continue; const X = Math.round(x - cl.w/2), Y = Math.round(y - cl.h/2 - cl.up), f = cl.f == null ? 1 : cl.f; if (f <= 0) continue;
      c.globalAlpha = cl.a*f; c.drawImage(cl.img, X, Y);
      if (NKc > .01 || DKc > .01){ const sil = cl.sil || (cl.sil = silhouette(cl.img)); if (DKc > .01){ c.globalAlpha = cl.a*f*DKc*.3; c.drawImage(sil.dusk, X, Y); } if (NKc > .01){ c.globalAlpha = cl.a*f*NKc*.8; c.drawImage(sil.night, X, Y); } }
      c.globalAlpha = 1; }
    // the spot the map has just glided to: two gold rings opening on it, gone in a moment and a half (the user, 24 Dec)
    if (this.spot){ const a = (performance.now() - this.spot.t0)/1000, q = this.spot.to || this.companyPt(g); if (a > 1.5 || !q) this.spot = null; else { const [x, y] = S(q[0], q[1]); c.save();
      for (const d of [0, .35]){ const u = (a - d)/1.1; if (u <= 0 || u >= 1) continue; const r = 12 + 30*(1 - (1 - u)*(1 - u)), al = Math.min(1, (1 - u)*1.6); for (const [w, m] of [[4, .28], [1.5, 1]]){ c.strokeStyle = `rgba(255,216,120,${(al*m).toFixed(3)})`; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, r, r*.55, 0, 0, Math.PI*2); c.stroke(); } } c.restore(); } }
    // the weather over everything, eased (iq-m5-094: a fog's veil, a storm's dark and a downpour's grey came on at once)
    if (SK.fog > .01){ c.fillStyle = `rgba(190,196,210,${(.1*SK.fog).toFixed(3)})`; c.fillRect(0, 0, vw, vh); }      // (the banks themselves lie over the low ground: fogLayer)
    const dk = .36*(SK.storm || 0) + .16*Math.max(0, Math.min(1, ((SK.rain || 0) - .7)/.3))*(1 - (SK.storm || 0)); if (dk > .004){ c.fillStyle = `rgba(20,24,40,${dk.toFixed(3)})`; c.fillRect(0, 0, vw, vh); }
    // what falls, lit by the hour (a streak by day, barely seen at night), each drop over its own point of the land and
    // leaning with the wind: its tail higher and back up-wind
    if (this.rain.length){ const lk = 1 - .45*NKc, ra = ((.42 + .2*(SK.rain || 0))*lk).toFixed(3);
      // (iq-m5-405: the drops and flakes as one path each and filled once, as view/weather.js: a pixel a call was some
      //  2,500 calls a frame on the realm map in the rain)
      const RP = typeof Path2D !== 'undefined' ? new Path2D() : null, FP = RP ? new Path2D() : null;
      c.fillStyle = `rgba(170,190,230,${ra})`; for (const d of this.rain){ if (d.flake) continue; const sl = d.vx/d.v, x = d.ax - ox - d.h*sl, y = d.ay - oy - d.h; if (x < -6 || x > vw + 6 || y < -8 || y > vh) continue; for (let j = 0; j < d.len; j++){ if (RP) RP.rect(Math.round(x - j*sl), Math.round(y - j), 1, 1); else c.fillRect(Math.round(x - j*sl), Math.round(y - j), 1, 1); } } if (RP) c.fill(RP);
      c.fillStyle = `rgba(236,242,250,${(.85*(1 - .55*NKc)).toFixed(3)})`; for (const d of this.rain){ if (!d.flake) continue; const x = d.ax - ox - d.h*d.vx/d.v + Math.sin(t*2 + d.ph)*2, y = d.ay - oy - d.h; if (x < -4 || x > vw + 4 || y < -4 || y > vh) continue; if (FP) FP.rect(Math.round(x), Math.round(y), 1, 1); else c.fillRect(Math.round(x), Math.round(y), 1, 1); } if (FP) c.fill(FP); }
    // lightning: a soft flash from above at the storm's own moments (view/wxmix.js; one setting for its strength)
    drawFlash(c, vw, vh, flashAt(t, SK.storm || 0)*(1 - .35*NKc));      // (softer still at night, over a dark map)
    // the party's road event, as a bubble over it
    if (party && this.partyPos) this.labels.push({unit: true, own: true, x: this.partyPos[0], y: this.partyPos[1] - 24, text: `${(g.name || DEFAULT_NAME).toUpperCase()} · THE COMPANY`, col: A.GUILD[1]});
    const ev = T && T.lastEvent; if (party && ev && (g.clock || 0) - ev.at < HOUR*1.2) this.labels.push({x: this.partyPos[0], y: this.partyPos[1] - 22, text: ev.text, bubble: true});
    out.imageSmoothingEnabled = false; out.drawImage(this.cv, 0, 0, vw*z, vh*z);
    for (const l of this.labels){ l.x *= z; l.y *= z; } for (const h of this.hits){ h.x *= z; h.y *= z; h.w *= z; h.h *= z; }
  }
}
/* a cloud's shape in the night's grade and the dusk's, to lay over it as the land is graded under it (iq-m5-094) */
function silhouette(img){ const mk = col => { const k = document.createElement('canvas'); k.width = img.width; k.height = img.height; const q = k.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, k.width, k.height); return k; };
  return {night: mk('rgb(30,38,86)'), dusk: mk('rgb(236,150,104)')}; }
/* the edge of the known world: a band of grey cloud, dark above and breaking up below */
/* the haze over a place nobody has charted (iq-m5-145; iq-m5-087's proposal: "the rumoured sites' grey cloud redrawn in the
   new fog's way"): no longer a grey speckled blob, but a bank of the map's own fog (P.fog), soft as the banks are,
   worked out on a coarse grid and laid smooth, thickest at its heart where it hides what is there, its top catching the
   light and its underside in a cool shade, thinning out to nothing at its rim; drawn drifting a little (RealmMap.draw) */
/* how thick it is e of the way from its heart to its rim (v its unevenness, 0 to 1): nothing at all past the rim. Past it
   both parts fell below nought and made a haze again between them, so the corners of its box showed as pale squares */
export const hazeAt = (e, v) => e >= 1 ? 0 : Math.max(0, Math.min(.84, ((1 - e)*2.1 + (v - .5)*1.3)*Math.min(1, (1 - e)*2.4)));
function makeFog(){
  const w = 40, h = 22, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), n = valueNoise(991), im = g.createImageData(w, h), D = im.data;
  const F = hex(P.fog), TOP = [232, 236, 244], LOW = [150, 158, 178];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const ex = (x + .5 - w/2)/(w/2), ey = (y + .5 - h/2)/(h/2), e = Math.hypot(ex, ey), v = n(x/4.5, y/3.5, 3)*.65 + n((x + 40)/10, y/7, 2)*.35, a = hazeAt(e, v); const i = (y*w + x)*4; if (a <= .02) continue;      // (nothing at its rim, so no edge of the box shows)
    const up = Math.max(0, -ey)*.7*(v > .5 ? 1 : .6), dn = Math.max(0, ey)*.55, col = F.map((q, k) => Math.round(q + (TOP[k] - q)*up + (LOW[k] - q)*dn));
    D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = Math.round((a < .25 ? a*a/.25 : a)*255); }
  g.putImageData(im, 0, 0); return c;
}
/* a vehicle's way on the map (the user's point 17): one of the four it is drawn in, kept until the road has clearly
   turned (a road winding about the diagonal no longer flips it back and forth) */
const turnTo = (cur, dx, dy) => { const ax = Math.abs(dx), ay = Math.abs(dy), want = A.wagonDir(dx, dy); if (cur == null || cur === want) return want;
  const curX = cur === 0 || cur === 2, sameAxis = curX === (want === 0 || want === 2); if (sameAxis) return want;
  return (curX ? ay > ax*1.35 : ax > ay*1.35) ? want : curX ? (dx >= 0 ? 0 : 2) : (dy >= 0 ? 1 : 3); };
const plen = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/* a cloud, drawn the way pixel artists draw them (the user's reference, 28 Oct): compact, never a long sausage, about
   twice as wide as tall. One big dome sits off-centre, smaller puffs step down on either side, and a low tapering wisp
   trails off one end; the base is flat. Crisp edges and few tones: a white body, a pale shade band along the base, and
   thin curl lines where one puff sits in front of another. Rain clouds are the same shapes in light grey, storm clouds
   in dark grey, each with rain hanging beneath in soft shafts */
/* a windmill's four sails and hub (iq-m5-407: drawn pixel by pixel, 37 fills a mill a frame, a few hundred on the map pulled
   back): kept as pictures, 32 steps a quarter turn (the four sails look the same a quarter turn on), laid in one call */
const MILLS = [];
function millSails(a){ const Q = Math.PI/2, k = ((Math.round(a/Q*32) % 32) + 32) % 32; let cv = MILLS[k]; if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = 24; const c = cv.getContext('2d'), a0 = k/32*Q;      /* (drawlint: kept in MILLS, made once a step) */
  for (let i = 0; i < 4; i++){ const ang = a0 + i*Q; c.fillStyle = '#e8dcc0'; for (let s = 2; s < 10; s++) c.fillRect(Math.round(12 + Math.cos(ang)*s), Math.round(12 + Math.sin(ang)*s*.9), 1, 1); c.fillStyle = '#5a3a22'; c.fillRect(Math.round(12 + Math.cos(ang)*10), Math.round(12 + Math.sin(ang)*9), 1, 1); }
  c.fillStyle = '#3a2416'; c.fillRect(11, 11, 2, 2); return MILLS[k] = cv; }
/* the clouds' forms (the user, 24 Dec, of a storm's clouds all cut from one dome: "the clouds wont actually repet like this
   right"). Each its own width [least, most] in a storm, height over width, weight in a storm, in rain and in fair weather,
   how high it rides (up, map pixels) and how it rains (0 none to 1) */
export const CLOUDS = {
  heap:   {w: [66, 106], h: [.42, .54], n: [2, 3, 3], up: [52, 66], rain: [.4, 1]},
  bank:   {w: [120, 164], h: [.2, .28], n: [3, 3, 2], up: [44, 54], rain: [.5, .9]},
  twin:   {w: [92, 134], h: [.36, .46], n: [3, 2, 2], up: [52, 64], rain: [.4, 1]},
  range:  {w: [108, 144], h: [.31, .39], n: [2, 2, 2], up: [54, 68], rain: [.3, .8]},
  tower:  {w: [64, 86], h: [.72, .92], n: [2, 1, 1], up: [62, 78], rain: [.7, 1]},
  castle: {w: [112, 146], h: [.42, .52], n: [1, 1, 0], up: [62, 78], rain: [.8, 1]},
  scraps: {w: [70, 112], h: [.27, .35], n: [3, 3, 4], up: [40, 48], rain: [0, .15]}};
/* one form's puffs [x, y, radius, carries a curl line], back to front, resting on the base; and its pieces [x0, x1, lift] */
function cloudPuffs(form, w, ch, base){ const R = Math.random, P = [], D = R() < .5 ? 1 : -1, X = u => w*(.5 + D*(u - .5)), rest = (u, r, curl, lift = 0) => P.push([X(u), base - lift - r*(.62 + R()*.14), r, curl || 0]);
  let pieces = null;
  /* a head: a round top at u, its shoulders stepping down either side */
  const head = (u, r, l, rr) => { P.push([X(u), base - Math.max(r*.8, ch - r - 2)*(.94 + R()*.06), r, 0]); if (ch > r*2.1) P.push([X(u + (R() - .5)*.06), base - ch*.42, r*1.08, 0]);
    for (const [d, n] of [[-1, l], [1, rr]]){ let q = r, v = u; for (let i = 0; i < n; i++){ const q2 = q*(.6 + R()*.2); v += d*(q*.55 + q2*.45)/w; q = q2; rest(v, q, i === 0 ? 1 : 0); } } };
  if (form === 'heap'){ head(.4 + R()*.12, Math.min(ch*.56, w*.26), 2, 3); rest(.35 + R()*.3, ch*(.24 + R()*.08), 1); }
  else if (form === 'bank'){ const n = 8 + (R()*3 | 0); for (let i = 0; i < n; i++){ const u = .07 + .86*(i + (R() - .5)*.5)/(n - 1), r = ch*(.3 + R()*.3)*(.62 + .38*Math.sin(Math.PI*Math.max(.05, Math.min(.95, u)))); rest(u, r, R() < .3 ? 1 : 0); } for (let i = 0; i < 3; i++) rest(.2 + i*.27 + R()*.1, ch*(.24 + R()*.1), 1); }
  else if (form === 'twin'){ const r = Math.min(ch*.52, w*.21), H = ch; head(.27 + R()*.05, r, 2, 1); ch = H*(.66 + R()*.14); head(.68 + R()*.06, r*(.74 + R()*.1), 1, 2); rest(.48 + R()*.05, H*.3, 1); }
  else if (form === 'range'){ const H = ch, a = [.6 + R()*.15, 1, .7 + R()*.18]; if (R() < .5) a.push(a.shift()); a.forEach((q, i) => { ch = H*q; head(.2 + i*.3 + (R() - .5)*.06, Math.min(ch*.48, w*.14), i ? 0 : 2, i === 2 ? 2 : 0); }); for (let i = 0; i < 7; i++) rest(.14 + i*.12 + (R() - .5)*.05, H*(.2 + R()*.12), i % 3 === 1 ? 1 : 0); }
  /* a pile: rows of puffs narrowing as they climb, leaning a little downwind; the castle's rises off centre out of a long low bank */
  else if (form === 'tower' || form === 'castle'){ const c = form === 'castle', ww = c ? w*(.5 + R()*.08) : w, m = c ? .36 + R()*.08 : .48, lean = (R()*.16 - .04)*ww/w, r0 = ww*(c ? .2 : .23), r1 = r0*(c ? .74 : .82), H = ch - r1*1.05 - 2 - r0*.7, rows = Math.max(3, Math.ceil(H/(r0*.72)) + 1), bulge = R()*6;
    for (let i = rows - 1; i >= 0; i--){ const t = i/(rows - 1), r = r0 + (r1 - r0)*t, half = Math.max(r*.35, (.5 - (c ? .3 : .24)*t + .05*Math.sin(i*2.1 + bulge))*ww - r), n = half > r*1.15 ? 3 : 2; for (let q = 0; q < n; q++){ const at = q/(n - 1)*2 - 1, drop = i === rows - 1 && (q > 0) === (bulge > 3) ? r*.5 : 0; P.push([X(m + lean*t + at*half*(.8 + R()*.35)/w), base - r0*.7 - t*H + drop + (R() - .5)*r*.3, r*(.86 + R()*.26), i < rows - 1 && R() < .4 ? 1 : 0]); } }
    if (!c) rest(m, r0*.9);
    if (c){ const n = 7; for (let i = 0; i < n; i++){ const u = .07 + .86*(i + (R() - .5)*.5)/(n - 1); rest(u, ch*(.2 + R()*.12)*(.62 + .38*Math.sin(Math.PI*u)), R() < .3 ? 1 : 0); } } }
  /* scraps: two to four torn wisps, one the largest, at their own heights */
  else { pieces = []; const n = 2 + (R()*(w > 74 ? 2.4 : 1.6) | 0), big = R()*n | 0, gap = .05 + R()*.05, sh = Array.from({length: n}, (_, i) => i === big ? 1.5 + R()*.6 : .55 + R()*.5), sum = sh.reduce((a, b) => a + b, 0), all = .97 - gap*(n - 1); let u = .015;
    for (let i = 0; i < n; i++){ const du = all*sh[i]/sum, lift = Math.round(R()*ch*.5), k = 4 + (i === big ? 2 : 0), top = Math.min((ch - lift)*.5, du*w*.2); for (let q = 0; q < k; q++){ const t = q/(k - 1), v = u + du*(.12 + .76*t); rest(v, Math.max(3, top*(.5 + .5*Math.sin(Math.PI*(.12 + .76*t)))*(.8 + R()*.35)), q === 2 ? 1 : 0, lift); } pieces.push([X(u), X(u + du)].sort((a, b) => a - b).concat(lift)); u += du + gap; } }
  for (const q of P){ if (q[0] < q[2] + 1) q[0] = Math.min(w/2, q[2] + 1 + R()*w*.05); else if (q[0] > w - 2 - q[2]) q[0] = Math.max(w/2, w - 2 - q[2] - R()*w*.05); }      /* (drawn in from the picture's edge unevenly: no upright side) */
  for (const q of P) q[2] = Math.max(2, Math.min(q[2], q[0] - 1, w - 2 - q[0], q[1] - 1));
  if (!pieces){ const L = P.filter(q => q[1] + q[2] >= base - 1); pieces = [[Math.max(0, Math.min(...L.map(q => q[0] - q[2]))), Math.min(w, Math.max(...L.map(q => q[0] + q[2]))), 0]]; }
  return [P, pieces]; }
/* a cloud's form by its weight in this weather, never one that a cloud near by already has; null when each is near */
export function cloudForm(k, not = []){ const i = k === 'storm' ? 0 : k === 'rain' ? 1 : 2, A = Object.keys(CLOUDS).filter(f => CLOUDS[f].n[i] && !not.includes(f)); let q = Math.random()*A.reduce((a, f) => a + CLOUDS[f].n[i], 0); return A.find(f => (q -= CLOUDS[f].n[i]) < 0) || A[0] || null; }
/* where a cloud's body stands on the screen (map pixels), and whether three stand in a line: down, across or along either
   slant of the map, within SKY.line of straight, near enough to be seen together */
export const SKY = {line: 36, span: [640, 900], tries: 40, twin: [230, 230], screen: [300, 620]};
export const cloudAt = c => [IX(c.x, c.y), IY(c.x, c.y) - c.mid];
const ACROSS = [p => p[0], p => p[1], p => (p[0]*.5 + p[1])*.894, p => (p[1] - p[0]*.5)*.894], room3 = (a, b, i, d) => Math.max(a[i], b[i]) - Math.min(a[i], b[i]) < d;
export function inLine(p, L, tol = SKY.line){ for (let i = 0; i < L.length; i++){ const a = L[i]; if (!room3(p, a, 0, SKY.span[0]) || !room3(p, a, 1, SKY.span[1])) continue; for (const f of ACROSS){ const u = f(p), v = f(a); if (Math.abs(u - v) >= tol) continue;
      for (let j = i + 1; j < L.length; j++){ const b = L[j], w = f(b); if (Math.max(u, v, w) - Math.min(u, v, w) < tol && room3(p, b, 0, SKY.span[0]) && room3(p, b, 1, SKY.span[1]) && room3(a, b, 0, SKY.span[0]) && room3(a, b, 1, SKY.span[1])) return true; } } } return false; }
/* the next cloud of the sky, its place chosen by where the others stand (those still fading too): never the third in a line,
   of a form not on the same phone's screen while there is one to spare, and never near one of its own, else as clear of the rest as it can be. Some grow onto a cloud already there, so a few
   drift as one great bank, more of them in a storm. They all go at the wind's one pace, so what was well spaced stays so
   however long they drift. Null when no place will do: another is tried a moment later */
let GANG = 0;
export function nextCloud(clouds, cam, k){ const R = Math.random, at = clouds.map(cloudAt), near = (p, d) => clouds.filter((c, i) => Math.abs(at[i][0] - p[0]) < d[0] && Math.abs(at[i][1] - p[1]) < d[1]).map(c => c.form);
  const host = R() < (k === 'storm' ? .45 : k === 'rain' ? .3 : .15) ? clouds.filter(c => !c.out && c.form !== 'scraps' && clouds.filter(o => o.gang === c.gang).length < 4) : [], c0 = host[R()*host.length | 0], h0 = c0 && cloudAt(c0); let best = null, bs = -1e9;
  for (let i = 0; i < SKY.tries; i++){ const x = cam[0] - 700 + R()*900, y = cam[1] - 500 + R()*1000, d = c0 && i < SKY.tries/2 ? (R() < .5 ? -1 : 1)*(c0.w*.38 + 26 + R()*26) : 0, p = d ? [h0[0] + d, h0[1] + (R() < .5 ? -1 : 1)*(12 + R()*24)] : [IX(x, y), IY(x, y) - 60]; if (inLine(p, at)) continue; if (d){ best = p; bs = 0; break; }
    let q = 0; for (const a of at) q -= Math.max(0, 1 - Math.hypot(a[0] - p[0], (a[1] - p[1])*1.2)/260); if (q > bs){ bs = q; best = p; if (!q) break; } }
  const form = best && (cloudForm(k, near(best, SKY.screen)) || cloudForm(k, near(best, SKY.twin))); if (!form) return null; const c = makeCloud(0, 0, k, form), o = cloudAt(c), X = best[0] - o[0], Y = best[1] - o[1], e = IX(1, 0), g = IY(1, 0); c.x = (X/e + Y/g)/2; c.y = (Y/g - X/e)/2; if (c0 && bs === 0 && Math.abs(best[0] - h0[0]) < c0.w*.38 + 53 && Math.abs(best[1] - h0[1]) < 37) c.gang = c0.gang; return c; }
export function makeCloud(x, y, k, form = cloudForm(k)){
  const storm = k === 'storm', wet = k === 'rain' || storm, R = Math.random, K = CLOUDS[form], pick = ([a, b]) => a + R()*(b - a);
  const w = Math.round(pick(K.w)*(storm ? 1 : wet ? .82 : .66)), ch = Math.max(9, Math.round(w*pick(K.h))), pour = wet ? pick(K.rain) : 0;
  const shaft = pour > .05 ? Math.round((storm ? 26 : 18)*(.45 + .55*pour)) : 0, base = ch - 2, [P, pieces] = cloudPuffs(form, w, ch, base);
  // the underside: no straight cut (the user, 24 Dec: "there should never be any environmental asset that is straight cut").
  // Soft bellies of their own widths hang under the puffs, deep under a storm, a pixel or two under a fair cloud, and the
  // ends lift; low[px] is the last row of each column
  const body = Math.min(ch, w*.42), sag = Math.max(form === 'scraps' ? 2 : 3, Math.round(body*(form === 'scraps' ? .12 : storm ? .26 : wet ? .19 : .08))), low = new Int16Array(w).fill(base), bot = new Int16Array(w).fill(base), pc = new Int8Array(w).fill(-1), L = [], h = ch + sag + shaft;
  for (let q = w*(.02 + R()*.06); q < w; ){ const lw = Math.min(w*(.13 + R()*.17), 34); L.push([q + lw/2, lw*.62, .35 + R()*.65]); q += lw*(.72 + R()*.2); }
  pieces.forEach(([x0, x1, lift], n) => { for (let px = Math.max(0, Math.floor(x0)); px < Math.min(w, x1); px++){ const e = Math.max(0, Math.min(1, Math.min(px + .5 - x0, x1 - px - .5)/((x1 - x0)*.26))), rise = (1 - e)*(1 - e); let b = 0; for (const [cx, r, k2] of L){ const d = (px + .5 - cx)/r; if (d > -1 && d < 1) b = Math.max(b, Math.sqrt(1 - d*d)*k2); }
    pc[px] = n; bot[px] = base - lift; low[px] = Math.round(base - lift + sag*(b*(.35 + .65*e) - .25) - body*.18*rise + Math.sin(px*.5 + w)*.55 + Math.sin(px*.19 + w*2)*.9); } });
  const img = document.createElement('canvas'), sh = document.createElement('canvas'); img.width = sh.width = w; img.height = sh.height = h;
  const g = img.getContext('2d'), s = sh.getContext('2d'), gi = g.createImageData(w, h), si = s.createImageData(w, h), gd = gi.data, sd = si.data;
  // (each pixel goes straight into the picture's own data and the picture is laid once, not one fill a pixel: a storm's
  // clouds come and go every few seconds and each cost thousands of draws; iq-m5-407, the realm map on a phone in a storm)
  const hexRGB = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)], put = (d, px, py, c, a = 255) => { const o = (py*w + px)*4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = a; };
  const BLACK = [0, 0, 0], C0 = storm ? {body: '#8a8ca2', band: '#6e7088', line: '#5a5c74', rain: '#5e6078'} : wet ? {body: '#d4d8e2', band: '#b6bccb', line: '#9ea5b8', rain: '#98a0b4'} : {body: '#ffffff', band: '#e4ebf2', line: '#c9d6e2', rain: null}, C = {}; const tone = (R() - (storm ? .5 : wet ? .6 : .85))*(storm ? 26 : wet ? 20 : 16); for (const q in C0) if (C0[q]) C[q] = hexRGB(C0[q]).map(v => Math.max(0, Math.min(255, Math.round(v + tone))));      /* (each its own grey) */
  const inside = (px, py, upto) => { for (let i = 0; i < upto; i++){ const [cx, cy, r] = P[i]; if ((px - cx)**2 + (py - cy)**2 < r*r) return true; } return false; };
  const foot = new Int16Array(w).fill(-1), F0 = pieces.map(() => w), F1 = pieces.map(() => 0), scal = new Float32Array(w); for (let px = 0; px < w; px++){ for (let py = base; py >= 0; py--) if (inside(px + .5, py + .5, P.length)){ foot[px] = py; break; } const n = pc[px]; if (n >= 0 && foot[px] >= bot[px]){ F0[n] = Math.min(F0[n], px); F1[n] = px; }
    /* the shade's upper edge is scalloped: it rises under each puff of the base row and dips between them */
    for (const q of P) if (q[1] + q[2]*.5 > bot[px] - 2){ const dx = (px + .5 - q[0])/q[2]; if (dx > -1 && dx < 1) scal[px] = Math.max(scal[px], Math.sqrt(1 - dx*dx)); } }
  const sc0 = scal.slice(); for (let px = 0; px < w; px++){ let a = 0, n = 0; for (let q = Math.max(0, px - 4); q <= Math.min(w - 1, px + 4); q++){ a += sc0[q]; n++; } scal[px] = a/n; }
  for (let py = 0; py <= base + sag; py++) for (let px = 0; px < w; px++){ const lo = low[px]; if (py > lo) continue; const n = pc[px], qy = n >= 0 && px >= F0[n] && px <= F1[n] && foot[px] >= bot[px] - body*.24 ? Math.min(py, foot[px]) : py;      /* (a belly belongs to the puff above it, and no notch is left between two puffs) */
    let top = -1; for (let i = P.length - 1; i >= 0; i--){ const [cx, cy, r] = P[i]; if ((px + .5 - cx)**2 + (qy + .5 - cy)**2 < r*r){ top = i; break; } }
    if (top < 0) continue;
    const [cx, cy, r] = P[top], d = Math.hypot(px + .5 - cx, qy + .5 - cy), shy = Math.hypot(px + .5 - cx, qy + .5 - cy + r*.42);      /* (the shade under a puff a crescent, never a chord) */
    // a curl line: a short arc on the upper left of a puff that sits in front of another one (only a few puffs carry one)
    const ang = Math.atan2(py + .5 - cy, px + .5 - cx), curl = P[top][3] && d > r - 1.1 && ang > -2.5 && ang < -1.1 && inside(px, py - 1, top);
    // the shade underneath follows each puff's own curve (its lower part), with a checkered step where it meets the body,
    // and only the last row or two along the flat base is solid shade: soft, never a straight cut
    const top2 = lo - 1 - Math.round(scal[px]*Math.max(2, body*.2)), shade = py > top2 || (py === top2 && ((px + py) & 1)) || shy > r*1.12 || (shy > r*1.04 && ((px + py) & 1)), left2 = lo - py, belly = wet && lo > bot[px] + sag*.3 && (left2 < 2 || (left2 < 4 && ((px + py) & 1)));      /* (the hanging bellies darkest at their foot) */
    const a = left2 === 0 ? 120 : left2 === 1 && wet ? 200 : 255;      /* (the last row or two thin into the air) */
    put(gd, px, py, curl || belly ? C.line : shade ? C.band : C.body, a); put(sd, px, py, BLACK, a); }
  /* a crumb torn off by the ragged foot is taken out: only whole pieces of cloud hang in the sky */
  { const seen = new Uint8Array(w*h), least = form === 'scraps' ? 40 : w*ch*.08, Q = []; for (let i = 0; i < w*h; i++) if (gd[i*4 + 3] && !seen[i]){ Q.length = 0; Q.push(i); seen[i] = 1; for (let q = 0; q < Q.length; q++){ const j = Q[q], X = j % w; for (const m of [X ? j - 1 : -1, X < w - 1 ? j + 1 : -1, j - w, j + w]) if (m >= 0 && m < w*h && !seen[m] && gd[m*4 + 3]){ seen[m] = 1; Q.push(m); } } if (Q.length < least) for (const j of Q) gd[j*4 + 3] = sd[j*4 + 3] = 0; } }
  // rain hanging beneath in soft grey shafts, thinning towards the ground
  if (shaft){ const thick = .45 + .75*pour, lean = R()*6, Bm = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    for (let px = 4; px < w - 4; px++){ if (foot[px] < bot[px] - 2) continue; const band = Math.sin(px*.23 + w) + Math.sin(px*.07 + 1.3); if (band < (storm ? .5 - 1.3*pour : .7 - .8*pour)) continue;
      for (let py = low[px] + 1; py < low[px] + shaft; py++){ const f = (py - low[px])/shaft, th = Bm[py & 3][px & 3]/16; if (th < (1 - f)*(storm ? .55 : .4)*thick && (px + py*2) % 3 === 0) put(gd, Math.max(0, px - Math.round(f*lean)), py, C.rain); } } }
  g.putImageData(gi, 0, 0); s.putImageData(si, 0, 0);
  const up = Math.round(pick(K.up)); return {x, y, w, h, form, gang: ++GANG, up, mid: up + Math.round((h - Math.max(...low))/2), img, shadow: sh, a: storm ? .95 : wet ? .92 : .9};
}
