/* The country goes on past a scene's edge (iq-m5-116; the audit: "black voids at scene map edges"). A road scene, the
   Long Hunt's valley or the tiltyard is a piece of the world cut out to be played on; past its edge the view went to a
   flat dark. Now the ground runs on a ring of cells round it in the scene's own country (grass, snow, ash, fen, or the
   city's paving round the tiltyard), its tones from smooth noise in world space like the painted ground, and woods stand
   on it (the scene's own kinds of tree, as the month has them), thinning nowhere near the play. Baked once per scene; view
   only (nothing here is walked on or blocks a thing). Underground (the deep seam's gallery) it is the dark rock of the deep. */
import { SEASON, seasonTree } from '../world/rules.js';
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
export function countryOf(d){ if (d.under) return 'deep'; if (d.sea) return 'sea'; if (d.map === 'lists') return 'paving'; if (d.rock === 'snow') return 'snow'; if (d.rock === 'ash') return 'ash'; if (d.region === 'gloamfen' || d.map === 'fen') return 'fen'; return 'grass'; }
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
  const work = (d.vobjs || []).filter(o => o.margin), byWork = (c, r) => work.some(o => c > o.x - 1.6 && c < o.x + o.w + 1.6 && r > o.y - 1.6 && r < o.y + o.h + 1.6);      // (the fen's and the Reach's working country out here, iq-m5-209: the woods keep clear of it)
  const trees = []; if (K.dens) for (let r = -M; r < H + M; r++) for (let c = -M; c < W + M; c++){ if (c >= 0 && r >= 0 && c < W && r < H) continue; if (work.length && byWork(c, r)) continue; if (d.marginLand && d.marginLand.some(([c0, r0, c1, r1]) => c >= c0 && c < c1 && r >= r0 && r < r1)) continue;      /* (no wood on a town's paving: the city past the forward camp's wall, iq-m5-323) */
    const away = Math.max(-c, -r, c - W + 1, r - H + 1), q = hh(c, r, sd + 5); if (q < K.dens*(away < 2 ? .5 : 1)) trees.push({c: c + .3 + hh(c, r, sd + 6)*.4, r: r + .3 + hh(c, r, sd + 7)*.4, sp: K.trees[Math.floor(hh(c, r, sd + 8)*K.trees.length)], h: hh(c, r, sd + 9)});
    else if (q < K.dens + .06 && K.under.length) trees.push({c: c + .5, r: r + .5, sp: K.under[Math.floor(hh(c, r, sd + 10)*K.under.length)], h: 1}); }
  E = {cv, ox, oy, trees}; CACHE.set(d, E); return E;
}
/* a margin tree's sprite as the month has it */
export const marginSprite = q => SEASON.month != null && /^f_(oak|tree|tree2|birch)$/.test(q.sp) ? seasonTree(q.sp, SEASON.month, q.h) : q.sp;
