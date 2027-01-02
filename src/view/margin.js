/* The country goes on past a scene's edge (iq-m5-116; the audit: "black voids at scene map edges"). A road scene, a hunt or
   the tiltyard is a piece of the world cut out to be played on. Its ground runs on past the cut by the map's own painter
   (view/ground.js outTile: a second, coarser painter here had shown every map's edge as a straight line); this file keeps
   the plain tone that stands in till that is painted, and the woods out there (the scene's own kinds of tree, as the
   month has them), off the roads and streams that run on, thinning out raggedly far from the play. View only (nothing here
   is walked on or blocks a thing). Underground (the deep seam's gallery) it is the dark rock of the deep. */
import { outTone, wayBy, shoreOut } from './ground.js';
import { SEASON, seasonTree } from '../world/rules.js';
import { fieldDressOf } from '../world/scenedress209.js';      /* (twice the art, 15 Dec: the margin's trees keep clear of the fields' new pieces) */
const M0 = 34, CACHE = new WeakMap();
const hh = (a, b, c) => { let h = (a*374761393 + b*668265263 + (c | 0)*2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
const vn = (x, y, s, sd) => { const X = Math.floor(x/s), Y = Math.floor(y/s), fx = x/s - X, fy = y/s - Y, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy), a = hh(X, Y, sd), b = hh(X + 1, Y, sd), c = hh(X, Y + 1, sd), d = hh(X + 1, Y + 1, sd); return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; };
/* the country's woods (and the deep's ground tones, lightest first) */
const COUNTRY = {
  grass: {trees: ['f_oak', 'f_tree', 'f_tree2', 'f_birch', 'f_oak', 'f_pine'], under: ['f_bush', 'f_bracken'], dens: .32},
  snow:  {trees: ['f_spruce', 'f_pine', 'f_spruce'], under: ['f_rock_snow'], dens: .22},
  ash:   {trees: ['f_charred', 'f_deadtree'], under: ['f_rocks'], dens: .12},
  fen:   {trees: ['f_willow', 'f_birch', 'f_deadtree'], under: ['f_reeds', 'f_reeds', 'f_bush'], dens: .2},
  deep:  {tones: [[52, 45, 40], [43, 37, 33], [35, 30, 27], [27, 23, 21]], trees: [], under: [], dens: 0},      // (the rock of the deep round a gallery, never page black: iq-m5-122)
  mere:  {trees: ['f_pine', 'f_pine', 'f_spruce', 'f_birch'], under: ['f_bracken', 'f_tallgrass'], dens: .3},      // (the Hundred Meres: pine and birch)
  paving: {trees: [], under: [], dens: 0},
  sea: {trees: [], under: [], dens: 0}};      // (open sea round Gull Rock, iq-m5-189; the quay runs on into Saltmere: d.marginLand)
export function countryOf(d){ if (d.under) return 'deep'; if (d.sea) return 'sea'; if (d.map === 'lists' || d.map === 'oval') return 'paving'; if (d.rock === 'snow') return 'snow'; if (d.rock === 'ash') return 'ash'; if (d.region === 'gloamfen' || d.map === 'fen') return 'fen'; if (d.region === 'meres') return 'mere'; return 'grass'; }
/* the woods thin out from half way, never at a line: 1 near the edge, 0 at M cells or a few before it */
const thin = (c, r, away, M, sd) => Math.max(0, Math.min(1, (M - away - vn(c, r, 7, sd + 21)*10)/(M*.6)));
/* the margin of scene d: {cv} (a swatch of the country's plain tone, laid over the whole screen under the ground) and its trees */
export function marginOf(d){
  if (d.kind !== 'scene' || typeof document === 'undefined') return null; let E = CACHE.get(d); const tone = outTone(d);
  if (E){ if (E.tone !== tone) swatch(E, tone); return E; }
  const M = M0, K = COUNTRY[d.sight && (d.sight.black || d.sight.sea) ? 'sea' : countryOf(d)], W = d.W, H = d.H, sd = (d.W*31 + d.H*7 + (d.map || '').length) | 0;
  const work = (d.vobjs || []).filter(o => o.margin).concat(fieldDressOf(d)), byWork = (c, r) => work.some(o => c > o.x - 1.6 && c < o.x + o.w + 1.6 && r > o.y - 1.6 && r < o.y + o.h + 1.6);      // (the fen's and the Reach's working country out here, iq-m5-209: the woods keep clear of it)
  const trees = []; if (K.dens) for (let r = -M; r < H + M; r++) for (let c = -M; c < W + M; c++){ if (c >= 0 && r >= 0 && c < W && r < H) continue; if (work.length && byWork(c, r)) continue; if (shoreOut(d, c, r) >= 0) continue; if (d.marginLand && d.marginLand.some(([c0, r0, c1, r1]) => c >= c0 && c < c1 && r >= r0 && r < r1)) continue;      /* (no wood on a town's paving: the city past the forward camp's wall, iq-m5-323) */ if (wayBy(d, c + .5, r + .5)) continue;
    const away = Math.max(-c, -r, c - W + 1, r - H + 1), q = hh(c, r, sd + 5), k = thin(c, r, away, M, sd); if (q < K.dens*k*(away < 2 ? .5 : 1)) trees.push({c: c + .3 + hh(c, r, sd + 6)*.4, r: r + .3 + hh(c, r, sd + 7)*.4, sp: K.trees[Math.floor(hh(c, r, sd + 8)*K.trees.length)], h: hh(c, r, sd + 9)});
    else if (q < (K.dens + .06)*k && K.under.length) trees.push({c: c + .5, r: r + .5, sp: K.under[Math.floor(hh(c, r, sd + 10)*K.under.length)], h: 1}); }
  E = {cv: document.createElement('canvas'), trees}; swatch(E, tone); CACHE.set(d, E); return E;
}
function swatch(E, tone){ E.tone = tone; E.cv.width = E.cv.height = 4; const g = E.cv.getContext('2d'); g.fillStyle = tone; g.fillRect(0, 0, 4, 4); }
/* past a town's edge (427): its country's woods in groves with open land between, clear of the streets, the rivers and the
   shore that run on */
const TOWN_WOODS = {field: 'grass', wood: 'grass', weald: 'grass', alpine: 'high', snow: 'snow', glacier: 'snow', coast: 'high', tundra: 'bare', shatter: 'ash', ash: 'ash', fen: 'fen', mere: 'mere'};
Object.assign(COUNTRY, {high: {trees: ['f_pine', 'f_spruce', 'f_birch'], under: ['f_rocks', 'f_bracken'], dens: .16}, bare: {trees: [], under: ['f_rock_snow'], dens: 0}});
const TOWNS = new WeakMap();
export function townMargin(d){ let E = TOWNS.get(d); if (E) return E; const M = M0, W = d.W, H = d.H, sd = (W*13 + H*5) | 0, K = COUNTRY[TOWN_WOODS[d.outland.country] || 'grass'], trees = [], k0 = K.dens/.32;
  for (let r = -M; r < H + M; r++) for (let c = -M; c < W + M; c++){ if (c >= 0 && r >= 0 && c < W && r < H) continue;
    const away = Math.max(-c, -r, c - W + 1, r - H + 1), q = hh(c, r, sd + 5); if (q > .36) continue; const t = thin(c, r, away, M, sd), dens = (Math.min(.16, .03 + away*.012) + (vn(c, r, 6, sd + 4) > .56 ? .18 : 0))*t*k0, low = dens + .035*t;
    if (q >= low || wayBy(d, c + .5, r + .5)) continue;
    const L = q < dens ? K.trees : K.under; if (L.length) trees.push({c: c + .3 + hh(c, r, sd + 6)*.4, r: r + .3 + hh(c, r, sd + 7)*.4, sp: L[Math.floor(hh(c, r, sd + 8)*L.length)], h: hh(c, r, sd + 9)}); }
  E = {trees}; TOWNS.set(d, E); return E; }
/* does the screen (W x H, the map's cell (0, 0) at (ox, oy)) show anything past the map's edge, or a tree out there? */
export const pastEdge = (d, ox, oy, W, H) => { const l = -ox/16, t = -oy/8, r = (W - ox)/16, b = (H - oy)/8; return l + t < 0 || t - r < 0 || (r + b)/2 > d.W - 6 || (b - l)/2 > d.H - 6; };
/* a margin tree's sprite as the month has it */
export const marginSprite = q => SEASON.month != null && /^f_(oak|tree|tree2|birch)$/.test(q.sp) ? seasonTree(q.sp, SEASON.month, q.h) : q.sp;
/* under a guild's vault level the dark rock of the deep, to every edge of the screen: a texture fixed to the world (so it
   pans with it, never swimming) */
let PAT = null;
function deepPattern(g){ if (PAT) return PAT; if (typeof document === 'undefined') return null;
  const S0 = 256, cv = document.createElement('canvas'); cv.width = S0; cv.height = S0/2; const q = cv.getContext('2d'), im = q.createImageData(S0, S0/2), px = im.data, T = COUNTRY.deep.tones;
  const per = (x, y, s, sd) => vn(((x % S0) + S0) % S0, ((y % (S0/2)) + S0/2) % (S0/2), s, sd);      /* (noise that wraps at the tile's edges) */
  for (let y = 0; y < S0/2; y++) for (let x = 0; x < S0; x++){ const n = per(x, y, 32, 3)*.55 + per(x, y, 8, 4)*.3 + (hh(x, y, 5) - .5)*.1, t = T[Math.max(0, Math.min(3, Math.floor(n*4.2 - .3)))], o = (y*S0 + x)*4; px[o] = t[0]; px[o + 1] = t[1]; px[o + 2] = t[2]; px[o + 3] = 255; }
  q.putImageData(im, 0, 0); PAT = g.createPattern(cv, 'repeat'); PAT.cv = document.createElement('canvas'); PAT.cv.width = PAT.cv.height = 512; const b = PAT.cv.getContext('2d'); for (let y = 0; y < 512; y += S0/2) for (let x = 0; x < 512; x += S0) b.drawImage(cv, x, y); return PAT; }
/* fill the screen with it (ox, oy: where the map's cell (0, 0) lies on the screen) */
export function deepFill(g, ox, oy, W, H){ const P = deepPattern(g); if (!P) return false;
  if (g.__gpu && P.cv){ const x0 = Math.round(ox) % 256 - 256, y0 = Math.round(oy) % 128 - 128; for (let y = y0; y < H; y += 512) for (let x = x0; x < W; x += 512) if (x > -512 && y > -512) g.drawImage(P.cv, x, y); return true; }      // (422: the chip has no patterns: the fill went by the scratch canvas, the whole screen copied up every frame; the same tile laid as a few pictures)
  g.save(); g.translate(Math.round(ox) % 256, Math.round(oy) % 128); g.fillStyle = P; g.fillRect(-256, -128, W + 512, H + 256); g.restore(); return true; }
/* the woods round the grounds, off the road out of the gate (d: the Quarter's or another guild's layout) */
const EST = new WeakMap();
export function estateMargin(d){ let E = EST.get(d); if (E) return E; const M = 48, zx = d.raid && d.raid.zoneX != null ? d.raid.zoneX : d.W, H = d.H, sd = (d.W*17 + H) | 0, K = COUNTRY.grass, trees = [];
  for (let r = -M; r < H + M; r++) for (let c = -M; c < zx + M; c++){ if (c >= 0 && r >= 0 && c < zx && r < H) continue; if (c >= zx - 2 && r >= 0 && r < H) continue; if (wayBy(d, c + .5, r + .5)) continue;
    const away = Math.max(-c, -r, c - zx + 1, r - H + 1), grove = vn(c, r, 6, sd + 4), q = hh(c, r, sd + 5), dens = (Math.min(.3, .06 + away*.02) + (grove > .6 ? .16 : 0))*thin(c, r, away, M, sd);      // (in groves, open meadow between)
    if (q < dens) trees.push({c: c + .3 + hh(c, r, sd + 6)*.4, r: r + .3 + hh(c, r, sd + 7)*.4, sp: q > dens*.82 ? 'f_bush' : K.trees[Math.floor(hh(c, r, sd + 8)*K.trees.length)], h: hh(c, r, sd + 9)}); }
  E = {trees}; EST.set(d, E); return E; }
