/* The country goes on past a scene's edge (iq-m5-116; the audit: "black voids at scene map edges"). A road scene, the
   Long Hunt's valley or the tiltyard is a piece of the world cut out to be played on; past its edge the view went to a
   flat dark. Now the ground runs on a ring of cells round it in the scene's own country (grass, snow, ash, fen, or the
   city's paving round the tiltyard), its tones from smooth noise in world space like the painted ground, and woods stand
   on it (the scene's own kinds of tree, as the month has them), thinning nowhere near the play. Baked once per scene; view
   only (nothing here is walked on or blocks a thing). Underground (the deep seam's gallery) it is the dark rock of the deep. */
import { SEASON, seasonTree } from '../world/rules.js';
import { fieldDressOf } from '../world/scenedress209.js';      /* (twice the art, 15 Dec: the margin's trees keep clear of the fields' new pieces) */
const M0 = 16, TW = 16, TH = 8, CACHE = new WeakMap();
const hh = (a, b, c) => { let h = (a*374761393 + b*668265263 + (c | 0)*2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0)/4294967296; };
const vn = (x, y, s, sd) => { const X = Math.floor(x/s), Y = Math.floor(y/s), fx = x/s - X, fy = y/s - Y, u = fx*fx*(3 - 2*fx), v = fy*fy*(3 - 2*fy), a = hh(X, Y, sd), b = hh(X + 1, Y, sd), c = hh(X, Y + 1, sd), d = hh(X + 1, Y + 1, sd); return a + (b - a)*u + (c - a)*v + (a - b - c + d)*u*v; };
/* the country's ground tones (lightest first) and its woods */
const COUNTRY = {
  grass: {tones: [[98, 128, 58], [80, 112, 48], [64, 94, 40], [52, 78, 34]], trees: ['f_oak', 'f_tree', 'f_tree2', 'f_birch', 'f_oak', 'f_pine'], under: ['f_bush', 'f_bracken'], dens: .32},
  snow:  {tones: [[236, 241, 246], [220, 228, 236], [200, 210, 222], [178, 190, 204]], trees: ['f_spruce', 'f_pine', 'f_spruce'], under: ['f_rock_snow'], dens: .22},
  ash:   {tones: [[170, 146, 106], [158, 134, 96], [146, 122, 88], [132, 110, 80]],      /* (the Reach's scenes stand on dry grit, view/ground.js: the margin its tones, VS1 2 Dec; they had been the soot of its towns) */ trees: ['f_charred', 'f_deadtree'], under: ['f_rocks'], dens: .12},
  fen:   {tones: [[86, 108, 64], [70, 92, 54], [58, 78, 48], [46, 64, 42]], trees: ['f_willow', 'f_birch', 'f_deadtree'], under: ['f_reeds', 'f_reeds', 'f_bush'], dens: .2},
  deep:  {tones: [[52, 45, 40], [43, 37, 33], [35, 30, 27], [27, 23, 21]], trees: [], under: [], dens: 0},      // (the rock of the deep round a gallery, never page black: iq-m5-122)
  paving: {tones: [[132, 124, 116], [118, 110, 104], [104, 97, 92], [88, 82, 78]], trees: [], under: [], dens: 0},
  sea: {tones: [[38, 82, 112], [34, 76, 106], [31, 70, 101], [28, 64, 96]], trees: [], under: [], dens: 0}};      // (open sea round Gull Rock, iq-m5-189; the quay runs on into Saltmere: d.marginLand)
export function countryOf(d){ if (d.under) return 'deep'; if (d.sea) return 'sea'; if (d.map === 'lists' || d.map === 'oval') return 'paving'; if (d.rock === 'snow') return 'snow'; if (d.rock === 'ash') return 'ash'; if (d.region === 'gloamfen' || d.map === 'fen') return 'fen'; return 'grass'; }
/* the margin of scene d: {cv, ox, oy} (the canvas, and where the map's cell (0, 0) top vertex lies in it) and its trees */
export function marginOf(d){
  if (d.kind !== 'scene' || typeof document === 'undefined') return null; let E = CACHE.get(d); if (E) return E;
  const M = d.sea ? 26 : M0;      // (the open sea runs on further: the view pans wide over the crossing, iq-m5-189)
  const K = COUNTRY[countryOf(d)], W = d.W, H = d.H, ox = (H + 2*M)*TW, oy = 2*M*TH, cw = (W + H + 4*M)*TW, ch = (W + H + 4*M)*TH;
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d'), img = g.createImageData(cw, ch), px = img.data, sd = (d.W*31 + d.H*7 + (d.map || '').length) | 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++){
    // the cell under this pixel (iso inverse); inside the map the scene's own ground is drawn, so leave it clear
    const u = (x - ox)/TW, v = (y - oy)/TH, c = (u + v)/2, r = (v - u)/2;
    if (c < -M || r < -M || c >= W + M || r >= H + M) continue; if (c >= -.02 && r >= -.02 && c < W + .02 && r < H + .02) continue;
    const LK = d.marginLand && d.marginLand.some(([c0, r0, c1, r1]) => c >= c0 && c < c1 && r >= r0 && r < r1) ? COUNTRY.paving : K;
    const n = vn(c*4, r*4, 3, sd)*.6 + vn(c*4, r*4, 11, sd + 1)*.4 + (hh(x, y, sd) - .5)*.08, t = LK.tones[Math.max(0, Math.min(3, Math.floor(n*4.2 - .3)))], o = (y*cw + x)*4;
    px[o] = t[0]; px[o + 1] = t[1]; px[o + 2] = t[2]; px[o + 3] = 255; }
  g.putImageData(img, 0, 0);
  const work = (d.vobjs || []).filter(o => o.margin).concat(fieldDressOf(d)), byWork = (c, r) => work.some(o => c > o.x - 1.6 && c < o.x + o.w + 1.6 && r > o.y - 1.6 && r < o.y + o.h + 1.6);      // (the fen's and the Reach's working country out here, iq-m5-209: the woods keep clear of it)
  const trees = []; if (K.dens) for (let r = -M; r < H + M; r++) for (let c = -M; c < W + M; c++){ if (c >= 0 && r >= 0 && c < W && r < H) continue; if (work.length && byWork(c, r)) continue; if (d.marginLand && d.marginLand.some(([c0, r0, c1, r1]) => c >= c0 && c < c1 && r >= r0 && r < r1)) continue;      /* (no wood on a town's paving: the city past the forward camp's wall, iq-m5-323) */
    const away = Math.max(-c, -r, c - W + 1, r - H + 1), q = hh(c, r, sd + 5); if (q < K.dens*(away < 2 ? .5 : 1)) trees.push({c: c + .3 + hh(c, r, sd + 6)*.4, r: r + .3 + hh(c, r, sd + 7)*.4, sp: K.trees[Math.floor(hh(c, r, sd + 8)*K.trees.length)], h: hh(c, r, sd + 9)});
    else if (q < K.dens + .06 && K.under.length) trees.push({c: c + .5, r: r + .5, sp: K.under[Math.floor(hh(c, r, sd + 10)*K.under.length)], h: 1}); }
  E = {cv, ox, oy, trees}; CACHE.set(d, E); return E;
}
/* a margin tree's sprite as the month has it */
export const marginSprite = q => SEASON.month != null && /^f_(oak|tree|tree2|birch)$/.test(q.sp) ? seasonTree(q.sp, SEASON.month, q.h) : q.sp;
/* The Guild Quarter's country (the user, 2 Dec: panning to its edge "ends in a hard diagonal line into pure black void"):
   past the estate's meadow the land runs on as countryside to every edge of the screen at every zoom: a ground of the
   heartland's grass laid as a texture fixed to the world (so it pans with it, never swimming), field strips and darker
   hedge lines in it, woods and hedgerow trees on a ring of cells round the grounds, thinning towards the meadow, and the
   road out of the gate running on into the distance; under the vault level the dark rock of the deep. View only. */
const PAT = new Map();
function patternOf(g, deep){ const k = deep ? 'deep' : 'grass'; let P = PAT.get(k); if (P) return P; if (typeof document === 'undefined') return null;
  const S0 = 256, cv = document.createElement('canvas'); cv.width = S0; cv.height = S0/2; const q = cv.getContext('2d'), im = q.createImageData(S0, S0/2), px = im.data, T = deep ? COUNTRY.deep.tones : COUNTRY.grass.tones;
  const per = (x, y, s, sd) => vn(((x % S0) + S0) % S0, ((y % (S0/2)) + S0/2) % (S0/2), s, sd);      /* (noise that wraps at the tile's edges) */
  for (let y = 0; y < S0/2; y++) for (let x = 0; x < S0; x++){ const u = x/TW + y/TH, v = y/TH - x/TW;      // in cells along the two iso axes
    let n = per(x, y, 32, 3)*.55 + per(x, y, 8, 4)*.3 + (hh(x, y, 5) - .5)*.1;
    if (!deep){ const field = Math.floor(u/6) + 3*Math.floor(v/5), band = hh(field, 0, 9); if (band < .35) n += (Math.floor(u*2) % 2 ? .12 : -.02);      // a field's strips, ploughed or in crop
      if (Math.abs(((u % 6) + 6) % 6) < .35 || Math.abs(((v % 5) + 5) % 5) < .3) n -= .32; }      // the hedge lines between them, darker
    const t = T[Math.max(0, Math.min(3, Math.floor(n*4.2 - .3)))], o = (y*S0 + x)*4; px[o] = t[0]; px[o + 1] = t[1]; px[o + 2] = t[2]; px[o + 3] = 255; }
  q.putImageData(im, 0, 0); P = g.createPattern(cv, 'repeat'); P.cv = document.createElement('canvas'); P.cv.width = P.cv.height = 512; const b = P.cv.getContext('2d'); for (let y = 0; y < 512; y += S0/2) for (let x = 0; x < 512; x += S0) b.drawImage(cv, x, y); PAT.set(k, P); return P; }
/* fill the screen with the country (ox, oy: where the map's cell (0, 0) lies on the screen) */
export function countryFill(g, deep, ox, oy, W, H){ const P = patternOf(g, deep); if (!P) return false;
  if (g.__gpu && P.cv){ const x0 = Math.round(ox) % 256 - 256, y0 = Math.round(oy) % 128 - 128; for (let y = y0; y < H; y += 512) for (let x = x0; x < W; x += 512) if (x > -512 && y > -512) g.drawImage(P.cv, x, y); return true; }      // (422: the chip has no patterns: the fill went by the scratch canvas, the whole screen copied up every frame; the same tile laid as a few pictures)
  g.save(); g.translate(Math.round(ox) % 256, Math.round(oy) % 128); g.fillStyle = P; g.fillRect(-256, -128, W + 512, H + 256); g.restore(); return true; }
/* the woods and hedgerow trees round the grounds and the road out of the gate (d: the Quarter's layout) */
const EST = new WeakMap();
export function estateMargin(d){ let E = EST.get(d); if (E) return E; const M = 30, zx = d.raid && d.raid.zoneX != null ? d.raid.zoneX : d.W, H = d.H, sd = (d.W*17 + H) | 0, K = COUNTRY.grass, trees = [], road = [];
  const [ex, ey] = (d.raid && d.raid.entry) || [Math.floor(zx/2), H - 1];
  for (let r = ey; r < H + M; r++) for (let dx = -1; dx <= 1; dx++) road.push([ex + dx + Math.round(Math.sin(r*.09)*1.5*(r > H ? 1 : 0)), r]);      // the road out, wandering a little once past the meadow
  const onRoad = new Set(road.map(([c, r]) => c + ',' + r));
  for (let r = -M; r < H + M; r++) for (let c = -M; c < zx + M; c++){ if (c >= 0 && r >= 0 && c < zx && r < H) continue; if (c >= zx - 2 && r >= 0 && r < H) continue; if (onRoad.has(c + ',' + r) || onRoad.has((c - 1) + ',' + r) || onRoad.has((c + 1) + ',' + r)) continue;
    const away = Math.max(-c, -r, c - zx + 1, r - H + 1), hedge = (((c + 600) % 6) === 0) || (((r + 600) % 5) === 0), q = hh(c, r, sd + 5), dens = Math.min(.34, .06 + away*.02) + (hedge ? .18 : 0);
    if (q < dens) trees.push({c: c + .3 + hh(c, r, sd + 6)*.4, r: r + .3 + hh(c, r, sd + 7)*.4, sp: hedge && q > dens - .18 ? 'f_bush' : K.trees[Math.floor(hh(c, r, sd + 8)*K.trees.length)], h: hh(c, r, sd + 9)}); }
  E = {trees, road}; EST.set(d, E); return E; }
