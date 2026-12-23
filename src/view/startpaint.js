/* The owner's painted start pages (23 Dec) as the start page's scenes: his own pictures snapped to the scene's 144 x 320
   pixels (tools/art/startpaint.py, assets/start/<id>.png: sky | land | the great beast), with what lives in them drawn
   over: the fires, torches and lanterns, the stars, clouds, mist and water, the banners in the guild's own cloth, and the
   Company, each hero posed for the scene (view/startfig.js), lit by its lights and casting their shade on its ground.
   Nothing solid moves. Each scene is a row of PAINT: sky (what moves behind the land), live (over the land, before or
   behind the Company), men (where each stands by how many they are) and lit (the light where one stands). View only. */
import { SW, hash, dot, box, flame, bayer, K } from './startbits.js';
import { figure, FW, FH, FX, FY } from './startfig.js';
import { cloth, flagAt } from './bannerart.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };      /* (drawlint: cloths, glows and shades made once a scene and kept; a walker draws on its own again) */
const S = Math.sin, fl = (t, k) => .5 + .5*(S(t*7.3 + k*2.1)*.45 + S(t*12.7 + k*1.3)*.3 + S(t*3.1 + k)*.25);
/* ---- small living things */
const spark = (g, x, y, h, t, n, seed, col = ['#ffe08a', '#ff9a3c', '#c84a24']) => { for (let k = 0; k < n; k++){ const q = (t*(.32 + .2*hash(k, 1, seed)) + hash(k, 2, seed)) % 1; dot(g, Math.round(x + (hash(k, 3, seed) - .5)*8 + S(t*1.7 + k*2)*(1 + q*3)), Math.round(y - q*h), col[q < .35 ? 0 : q < .7 ? 1 : 2], 1 - q*q); } };
const smoke = (g, x, y, t, a = .3, col = ['#7c7494', '#5a5474'], h = 34, w = 10) => { for (let k = 0; k < 7; k++){ const q = (t*.05 + k/7) % 1, r = 1 + q*3.6, X = x + q*w + S(t*.5 + k*1.7)*(1 + q*2), Y = y - q*h; for (let yy = -Math.ceil(r); yy <= r; yy++){ const hw = Math.round(Math.sqrt(Math.max(0, r*r - yy*yy))); if (hw) box(g, Math.round(X) - hw, Math.round(Y) + yy, hw*2, 1, yy < 0 ? col[0] : col[1], a*S(Math.min(1, q*5)*1.57)*(1 - q)); } } };
const twinkle = (g, n, y1, seed, t, x1 = SW) => { for (let k = 0; k < n; k++){ const x = Math.floor(hash(k, 1, seed)*x1), y = Math.floor(hash(k, 2, seed)**1.3*y1), b = hash(k, 3, seed); dot(g, x, y, b > .85 ? '#fff6dc' : b > .5 ? '#c4ccf4' : '#8c94d0', (b > .5 ? .55 : .35) + .35*S(t*(.8 + b*1.6) + k*2.3)); if (b > .95) for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) dot(g, x + a, y + c, '#aab4f0', .3 + .25*S(t*1.3 + k)); } };
/* a bank of mist: soft rows of pixels that thicken and thin, drifting */
const mist = (g, x0, x1, y, h, t, col, a, seed) => { for (let r = 0; r < h; r++){ const f = S((r + .5)/h*Math.PI); for (let x = x0; x < x1; x += 2){ const v = K.vnoise((x + t*(1.6 + r*.12))*.045, r*.3 + seed, seed); if (v > .42) box(g, x, y + r, 2, 1, col, a*f*Math.min(1, (v - .42)*4)); } } };
const bird = (g, x, y, t, k, col) => { const f = Math.floor(t*4 + k*1.7) % 4; if (f < 2){ dot(g, x - 2, y - 1 + f, col, 1); dot(g, x + 2, y - 1 + f, col, 1); } else { dot(g, x - 2, y + 1, col, 1); dot(g, x + 2, y + 1, col, 1); } dot(g, x - 1, y, col, 1); dot(g, x + 1, y, col, 1); dot(g, x, y, col, 1); };
const birds = (g, t, n, y, seed, col) => { for (let k = 0; k < n; k++){ const p = (t*(3.2 + k*.3) + hash(k, 1, seed)*190) % 190 - 20; bird(g, Math.round(p), Math.round(y + k*4 + S(t*.6 + k*2)*3), t, k, col); } };
/* the guild's own cloth, hanging, the light over it (l) and the air in it: each row swings a little more than the one above */
const clothOf = (info, w, h, l) => { const c = cloth(info.design || {div: 'plain', em: 'quill'}, info.cols || ['#1e2a5a', '#e8b04a'], w, h, 'hang'), g = c.getContext('2d'), o = cv(c.width, c.height), q = o.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = l; q.fillRect(0, 0, o.width, o.height); return o; };
const hang = (g, c, x, y, t, k, a = 1.2) => { for (let r = 0; r < c.height; r++) g.drawImage(c, 0, r, c.width, 1, x + Math.round(S(t*1.15 + k - r*.16)*a*r/c.height), y + r, c.width, 1); };
/* a raiders' or a town's flag at a pole's top: torn, streaming */
const streamer = (g, x, y, w, h, t, k, cols, dir = 1) => { for (let i = 0; i < w; i++){ const d = Math.round(S(t*3.4 + k - i*.55)*Math.min(1.6, i*.22)), hh = Math.max(1, Math.round(h*(1 - i/w*.35)) - (i > w - 4 ? Math.floor(hash(i, k, 5)*3) : 0)); box(g, x + i*dir, y + d + Math.round(i*.12), 1, hh, cols[S(t*3.4 + k - i*.55 + 1) > .25 ? 0 : 1], 1); box(g, x + i*dir, y + d + hh - 1 + Math.round(i*.12), 1, 1, cols[2], 1); } };
/* a light's soft pool: warm, thinning outwards in fine dithered steps, kept once a size and colour */
const GLOW = new Map();
const halo = (g, x, y, r, rgb, a) => { r = Math.round(r); const key = r + rgb; let c = GLOW.get(key); if (!c){ c = cv(r*2 + 1, r*2 + 1); const q = c.getContext('2d'), im = q.createImageData(c.width, c.height), C = rgb.split(',').map(Number);
    for (let Y = 0; Y <= r*2; Y++) for (let X = 0; X <= r*2; X++){ const d = Math.hypot(X - r, Y - r)/r; if (d >= 1) continue; const v = Math.floor((1 - d)**1.7*12 + bayer(X, Y))/12, i = (Y*c.width + X)*4; im.data[i] = C[0]; im.data[i + 1] = C[1]; im.data[i + 2] = C[2]; im.data[i + 3] = 255*Math.min(1, v); } q.putImageData(im, 0, 0); GLOW.set(key, c); }
  g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(c, Math.round(x) - r, Math.round(y) - r); g.globalAlpha = 1; };
/* a fire: its glow on the ground and about it, its tongues, its sparks */
const fire = (g, x, y, w, h, t, k, r, a = .3) => { const f = fl(t, k); halo(g, x, y - h*.3, r, '255,150,60', a*(.75 + .35*f)); flame(g, x, y, w, h, t, k); };
/* ---- the light on the Company */
const DAY = {T: [[1.04, 1, .92], [.86, .83, .82], [.6, .6, .72], [.36, .38, .54]], edge: [255, 246, 214], ek: .38, far: [92, 104, 140], fk: .2};
const FIRE = {T: [[1.16, .96, .74], [.96, .74, .6], [.62, .48, .56], [.32, .26, .42]], edge: [255, 190, 104], ek: .55, far: [104, 100, 186], fk: .42};
/* a light from a fire at (fx, fy) on someone at (x, y): warmer near, turned towards it */
const by = (fx, fy, L = FIRE, up = .35, near = 60) => p => { const d = Math.hypot(fx - p.x, (fy - p.y)*1.6), k = Math.max(.62, Math.min(1.08, 1.16 - d/near*.42)); return Object.assign({}, L, {dir: [fx - p.x, up*30, (fy - p.y)*.5 + 14], sd: [fx - p.x, up*30, (fy - p.y)*1.4], T: L.T.map((c, i) => i < 2 ? c.map(v => v*k) : c)}); };
const NIGHT_FIRE = {T: [[1.08, .88, .74], [.86, .68, .66], [.52, .44, .64], [.28, .24, .46]], edge: [255, 190, 118], ek: .5, far: [138, 140, 226], fk: .45};
const DOOR = {T: [[1.1, .92, .74], [.86, .72, .62], [.5, .48, .54], [.32, .33, .42]], edge: [255, 176, 92], ek: .55, far: [70, 168, 164], fk: .45};
const SIEGE = {T: [[1.12, .88, .72], [.86, .66, .62], [.5, .42, .6], [.34, .28, .5]], edge: [255, 150, 86], ek: .6, far: [120, 140, 226], fk: .45};
const MOON = {T: [[1, 1.04, 1.24], [.76, .79, 1.06], [.5, .52, .82], [.28, .29, .54]], edge: [206, 220, 255], ek: .62, dir: [18, 30, -12]};
const DUSK = {T: [[1.1, .82, .7], [.84, .64, .64], [.54, .42, .56], [.28, .22, .38]], edge: [255, 128, 88], ek: .6, far: [130, 90, 150], fk: .4};
const sunFrom = (dx, up, dz, L) => () => Object.assign({dir: [dx, up, dz]}, L);
/* the runes on the arch, each its own pixels, read off the picture, waking one after another */
const RUNES = [[33, 131, 39, 143], [35, 97, 46, 107], [49, 82, 61, 94], [70, 66, 85, 89], [93, 83, 106, 95], [108, 97, 119, 107], [115, 132, 122, 144]];
const runesOf = c => { const d = c.getContext('2d').getImageData(0, 0, SW, 160).data; return RUNES.map(([x0, y0, x1, y1]) => { const o = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++){ const i = (y*SW + x)*4; if (d[i + 1] > 140 && d[i + 2] > 120 && d[i] < 130) o.push([x, y]); } return o; }); };
/* lit windows and lamps in a town, their own pixels read off the picture */
const lampsOf = c => { const d = c.getContext('2d').getImageData(0, 0, SW, 130).data, o = []; for (let y = 104; y < 128; y++) for (let x = 80; x < SW; x++){ const i = (y*SW + x)*4; if (d[i + 3] && d[i] > 170 && d[i] > d[i + 2] + 60) o.push([x, y]); } return o; };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v)*k);
/* the raiders under the wall: a few figures drawn once and shared, each at his own beat; torches in some hands */
const FOE = [['berserker', [150, 44, 48], 'strike'], ['rogue', [96, 44, 66], 'torch'], ['knight', [112, 60, 74], 'strike'], ['rogue', [118, 40, 52], 'climb'], ['berserker', [104, 52, 60], 'torch']], BAND = [[10, 178, 1, 24], [20, 175, 0, 10], [31, 179, 2, 14], [42, 176, 4, 8], [53, 178, 0, 14], [78, 173, 2, 10], [87, 171, 0, 2], [97, 173, 0, -10], [107, 175, 1, -12], [118, 171, 2, -10], [138, 170, 4, -20]], LADDER = [[66, 174, 47, 126], [133, 167, 116, 126]];
const raiders = () => FOE.map(([cls, kit, pose], i) => Array.from({length: 6}, (_, k) => figure({cls, name: ['Hroth', 'Skarn', 'Varg', 'Dreng', 'Ulf'][i], kit}, {pose, yaw: pose === 'climb' ? -10 : i % 2 ? 12 : -8, q: k/6, sc: .7, lit: Object.assign({dir: [i % 2 ? 6 : -6, 14, 8]}, SIEGE)})));
const drawRaiders = (g, F, t) => { const at = (i, k, x, y, rate) => g.drawImage(F[i][Math.floor((t*rate + k*.29)*6) % 6], Math.round(x) - FX, Math.round(y) - FY);
  LADDER.forEach(([x0, y0, x1, y1], n) => { for (let k = 0; k < 2; k++){ const q = (t*.035 + k*.5 + n*.23) % 1; if (q < .86) at(3, k + n, x0 + (x1 - x0)*q + 3, y0 + (y1 - y0)*q + 3, .7); } });
  BAND.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y, i], k) => { box(g, x - 5, y, 11, 1, '#0e0a1e', .4); box(g, x - 4, y + 1, 9, 1, '#0e0a1e', .25); at(i, k, x, y, i === 1 || i === 4 ? .4 : .75); if (i === 1 || i === 4) fire(g, x - 4, y - 14, 4, 7, t, k + 20, 11, .3); }); };
/* where a hero stands: [x, y (feet), yaw, pose, how fast its beat goes, where the head turns, scale] by how many they are */
const PAINT = {
  camp: {tag: '#d8c4ea', lit: by(24, 158), shade: [.42, .5],
    men: {1: [[59, 164, -135, 'drink', .1, 30]], 2: [[59, 164, -135, 'drink', .1, 30], [96, 194, 130, 'guard', .09]], 3: [[56, 163, -130, 'warm', .15, 25], [72, 166, -140, 'drink', .1, 40], [100, 196, 125, 'guard', .09]], 4: [[100, 196, 125, 'guard', .09], [72, 166, -140, 'drink', .1, 40], [42, 187, -22, 'ground', .12], [56, 163, -130, 'warm', .15, 25]]},
    sky(g, t, info){ twinkle(g, 46, 60, 61, t); if (info.tower) tower(g, 96, 78, 30, 1); },
    back(g, t){ box(g, 124, 66, 1, 1, '#ffd884', .6 + .4*fl(t*.3, 4)); box(g, 117, 74, 1, 2, '#ffd884', .6 + .4*fl(t*.25, 7)); for (let k = 0; k < 7; k++){ const f = S(t*(.9 + k*.13) + k*2.2); if (f > .2) box(g, 58 + Math.floor(hash(k, 1, 3)*36), 93 + k, 3 + (k % 3)*2, 1, '#8c84d8', f*.5); }
      mist(g, 34, 144, 97, 12, t, '#6a62b4', .16, 3);
      halo(g, 24, 170, 52, '255,140,50', .1 + .07*fl(t, 1)); fire(g, 23, 163, 15, 15, t, 1, 26, .3); box(g, 18, 141, 11, 1, '#ffb45a', .2 + .3*fl(t, 2)); smoke(g, 25, 136, t, .2); spark(g, 23, 146, 46, t, 9, 21); }},
  /* the night watch on the walls: one by the brazier, one leaning out over the valley, one on guard, one further along */
  watch: {tag: '#b8b4ec', lit: by(37, 148, NIGHT_FIRE, .3, 70), shade: [.42, .5],
    men: {1: [[66, 192, -62, 'lean', .08]], 2: [[66, 192, -62, 'lean', .08], [96, 208, -120, 'guard', .09, 20]], 3: [[72, 182, -58, 'lean', .08, 0, .94], [99, 206, 150, 'guard', .09, -20], [59, 210, -74, 'warmup', .12]], 4: [[70, 184, -58, 'lean', .08, 0, .95], [100, 208, 150, 'guard', .09, -20], [59, 211, -74, 'warmup', .12], [88, 164, -40, 'stand', .1, -20, .78]]},
    make: info => ({c: clothOf(info, 9, 46, 'rgba(34,20,74,.38)')}),
    sky(g, t, info){ twinkle(g, 52, 88, 67, t); if (info.tower) tower(g, 60, 108, 26, 1); mist(g, 0, 90, 90, 7, t*.8, '#5a50b0', .22, 11); },
    back(g, t, info, own){ mist(g, 0, 62, 128, 10, t, '#5a68c0', .15, 5); for (let k = 0; k < 6; k++){ const f = S(t*(1 + k*.17) + k*2.1); if (f > .1) box(g, 16 + Math.floor(hash(k, 1, 7)*12), 132 + k, 2 + (k % 3), 1, '#f4ecff', f*.55); }
      for (const [x, y, w, h, k] of [[92, 109, 1, 5, 1], [102, 108, 3, 5, 2], [112, 129, 1, 5, 3], [116, 134, 2, 11, 4]]) box(g, x, y, w, h, '#ffd07c', .1 + .35*fl(t*.35, k));
      hang(g, own.c, 125, 129, t, 1); fire(g, 37, 156, 15, 19, t, 3, 34, .3); spark(g, 37, 142, 44, t, 9, 22); }},
  /* the dungeon door: the leader a step ahead, the rest spread behind, arms drawn */
  lair: {tag: '#a8dcd4', lit: p => by(p.x < 72 ? 28 : 126, 154, DOOR, .35, 74)(p), shade: [.4, .5],
    men: {1: [[74, 196, 4, 'ready', .16]], 2: [[82, 191, 6, 'ready', .16], [54, 203, 18, 'ready', .13]], 3: [[76, 188, 2, 'ready', .16], [46, 202, 22, 'ready', .13], [104, 203, -20, 'ready', .14]], 4: [[78, 187, 2, 'ready', .16], [50, 197, 20, 'ready', .13], [108, 199, -20, 'ready', .14], [80, 211, 8, 'brace', .12]]},
    make: (info, L) => runesOf(L.land),
    back(g, t, info, own){ own.forEach((px, k) => { const a = Math.max(0, S(t*.7 - k*.75)); for (const [x, y] of px) dot(g, x, y, '#b8fff0', .15 + .75*a*a); });
      for (const [x, y, k, w] of LAIR_EYES){ const q = (t*.11 + k*.37) % 1, op = q < .72 ? Math.min(1, q*9, (.72 - q)*9) : 0, bl = (t + k*1.3) % 4.2 < .16 ? 0 : 1; if (op*bl <= 0) continue;
        halo(g, x + w + .5, y + .5, w + 3, '40,150,140', op*.22);
        for (const [s, d] of [[0, 0], [w*2 - 1, 1]]){ box(g, x + s + d, y, w - 1, 1, '#38b8a8', op*.85); box(g, x + s + 1 - d, y + 1, w - 1, 1, '#9cfff0', op); } }
      mist(g, 52, 106, 164, 14, t, '#4cc0b4', .2, 9); for (const [x, k] of [[28, 1], [126, 5]]){ fire(g, x, 160, 16, 18, t, k, 34, .3); spark(g, x, 146, 40, t, 7, 30 + k); } }},
  /* the open road by day: the Company walking away up it to the town, at a walking pace (own.walk) */
  road: {tag: '#fff2c8', walk: [[70, 236], [70, 210], [72, 196], [74, 184], [74, 175], [82, 167], [87, 161], [85, 155], [80, 150], [82, 145], [90, 141], [101, 137], [105, 133], [100, 129], [92, 125], [93, 121], [104, 118], [108, 114]], lit: sunFrom(-24, 34, 12, DAY), shade: [.36, .38], men: {},
    sky(g, t, info){ if (info.tower) tower(g, 47, 104, 30, 0); for (const [x, y, w, k] of [[20, 70, 16, 1], [96, 64, 22, 2]]){ const X = (x + t*.7*k + 40) % 210 - 40; for (let r = 0; r < 4; r++) box(g, Math.round(X + r*2.5), y - r, Math.max(2, Math.round(w - r*6)), 1, r > 1 ? '#fff6e2' : '#d4dcf4', .85); } birds(g, t, 3, 74, 41, '#2c4470'); },
    back(g, t){ for (let k = 0; k < 16; k++){ const y = 151 + Math.floor(hash(k, 2, 8)*18), x = Math.floor(hash(k, 1, 8)*(y < 158 ? 12 : 30)) + (y < 158 ? 28 : 3), q = (t*.6 + hash(k, 3, 8)) % 1; if (y < 157 || x > 11 && x < 28 || y > 160) box(g, Math.round(x - q*3), y, 2 + (k % 3), 1, k % 3 ? '#a8dcf8' : '#f4fcff', S(q*Math.PI)*.75); }
      streamer(g, 122, 88, 7, 3, t, 1, ['#f0a040', '#c87830', '#a05a28']); for (let k = 0; k < 2; k++){ const q = (t*.07 + k*.5) % 1; dot(g, Math.round(34 + q*46 + S(t*1.4 + k*3)*4), Math.round(96 + q*110), k ? '#a8c838' : '#d8d84a', q < .9 ? 1 : 0); } }},
  /* the same road by night: the moon on the Company's right shoulder, the fence's lantern warm on whoever is passing it */
  waynight: {tag: '#c4ccf8', far: 125, walk: [[72, 240], [73, 214], [74, 200], [71, 190], [77, 182], [84, 176], [87, 170], [83, 164], [80, 159], [86, 155], [95, 151], [103, 147], [105, 143], [98, 139], [93, 135], [98, 131], [107, 127]],
    lit: p => { const d = Math.hypot(42 - p.x, (196 - p.y)*1.5), w = Math.max(0, 1 - d/62); return Object.assign({}, MOON, {far: mix([116, 120, 196], [255, 168, 88], Math.min(1, w*2)), fk: .3 + .5*w, T: MOON.T.map((c, i) => mix(c, FIRE.T[i], w*.45))}); }, shade: [.42, .46], men: {},
    make: (info, L) => ({win: lampsOf(L.land)}),
    sky(g, t, info){ twinkle(g, 58, 88, 102, t); if (info.tower) tower(g, 58, 112, 30, 1); },
    back(g, t, info, own){ mist(g, 14, 72, 126, 14, t, '#8c9cf0', .2, 17); mist(g, 30, 84, 118, 9, t*.8, '#7c88e0', .14, 19);
      for (const [x, y] of own.win) box(g, x, y, 1, 1, '#fff0b0', .5*fl(t*.35, x + (y >> 2)));  halo(g, 107, 122, 9, '255,190,90', .12 + .12*fl(t*.5, 3));
      for (let k = 0; k < 18; k++){ const x = 20 + k % 9*2, q = (t*.9 + hash(k, 1, 12)) % 1; box(g, x, 167 + Math.floor(q*9), 1, 2, k % 3 ? '#8cbcfc' : '#e4f0ff', S(q*Math.PI)*.55); }
      for (let k = 0; k < 14; k++){ const y = 173 + Math.floor(hash(k, 2, 14)*7), x = 2 + Math.floor(hash(k, 1, 14)*32), q = (t*.5 + hash(k, 3, 14)) % 1; box(g, Math.round(x - q*3), y, 2 + (k % 3), 1, k % 3 ? '#8cb8fc' : '#eef6ff', S(q*Math.PI)*.7); }
      streamer(g, 122, 95, 7, 3, t, 1, ['#d03c48', '#9c2a3c', '#741e34']);
      const f = fl(t, 5); halo(g, 42, 193, 19, '255,170,70', .1 + .16*f); halo(g, 52, 206, 24, '255,160,80', .04 + .08*f); box(g, 41, 191, 2, 4, '#fff2b8', .3 + .6*f); for (let k = 0; k < 3; k++){ const a = t*(.7 + k*.2) + k*2.1; dot(g, Math.round(42 + Math.cos(a)*(5 + k)), Math.round(191 + S(a*1.3)*4), '#ffe8b0', .5 + .4*S(t*9 + k)); } }},
  /* an assault on the hall: the raiders at the wall and on the ladders, the Company come to meet them */
  siege: {tag: '#ffc8a4', lit: by(76, 166, SIEGE, .3, 90), shade: [.3, .5],
    men: {1: [[72, 202, 2, 'ready', .2]], 2: [[56, 200, 12, 'ready', .2], [90, 205, -8, 'ready', .17]], 3: [[72, 197, 2, 'ready', .2], [42, 206, 16, 'ready', .17], [104, 206, -16, 'brace', .18]], 4: [[62, 197, 6, 'ready', .2], [92, 199, -8, 'ready', .17], [36, 207, 18, 'brace', .18], [116, 208, -18, 'ready', .19]]},
    make: info => ({c: clothOf(info, 5, 12, 'rgba(24,16,66,.3)'), foe: raiders()}),
    sky(g, t, info){ twinkle(g, 40, 62, 71, t, 104); if (info.tower) tower(g, 66, 80, 24, 1); },
    back(g, t, info, own){ smoke(g, 108, 112, t, .42, ['#5a5080', '#3a3462'], 52, -16); smoke(g, 30, 118, t + 7, .36, ['#5a5080', '#3a3462'], 48, 12);
      streamer(g, 14, 70, 15, 13, t, 1, ['#b02838', '#7c1a30', '#4e1228']); streamer(g, 131, 93, 10, 8, t, 4, ['#b02838', '#7c1a30', '#4e1228']); hang(g, own.c, 44, 97, t, 1, .7); hang(g, own.c, 88, 98, t, 3, .7);
      for (const [x, y, k] of [[33, 121, 1], [39, 122, 2], [46, 123, 3], [51, 124, 4], [57, 121, 5], [117, 122, 6], [123, 122, 7]]) flame(g, x, y, 3, 5, t, k);
      for (const [x, y, k] of [[77, 150, 8], [107, 149, 9]]) fire(g, x, y, 5, 9, t, k, 17, .3);
      drawRaiders(g, own.foe, t); spark(g, 40, 160, 60, t, 8, 41); spark(g, 112, 156, 60, t, 8, 42); }},
  /* a great beast about: it stands over the mountain in the last light, the Company braced on the ledge */
  beast: {tag: '#ffc0a8', lit: sunFrom(-30, 16, 2, DUSK), shade: [.5, .5],
    men: {1: [[72, 206, 8, 'brace', .13]], 2: [[50, 203, 14, 'brace', .13], [96, 207, 2, 'brace', .11]], 3: [[72, 199, 6, 'brace', .13], [40, 208, 18, 'brace', .11], [106, 208, -4, 'brace', .12]], 4: [[56, 199, 12, 'brace', .13], [88, 200, 2, 'brace', .11], [32, 209, 20, 'brace', .12], [114, 210, -6, 'brace', .14]]},
    sky(g, t, info, own, L){ const b = Math.round(.5 + .5*S(t*.75)); g.drawImage(L.bits, 0, b); const bl = t % 5.3 < .18 ? 0 : 1, f = .75 + .25*S(t*1.9);
      halo(g, 88, 100 + b, 7, '255,60,40', .4*f*bl); halo(g, 97, 99 + b, 7, '255,60,40', .4*f*bl); if (bl){ for (const [x, y, w] of [[87, 99, 3], [88, 100, 2], [96, 100, 3], [97, 99, 2]]) box(g, x, y + b, w, 1, y === 99 && x === 87 || y === 100 && x === 96 ? '#ff5a3c' : '#ffd08a', 1); }
      const q = (t*.19) % 1; for (let k = 0; k < 5; k++) mist(g, 78 - Math.round(q*10) - k, 92 - Math.round(q*6), 106 - Math.round(q*5) + k, 2, t, '#c07888', .4*S(q*Math.PI), 13); birds(g, t*.8, 4, 74, 47, '#2c1430'); },
    back(g, t, info){ mist(g, 40, 144, 124, 16, t, '#a87896', .2, 15); mist(g, 34, 100, 140, 12, t*1.2, '#8a6488', .16, 16); const f = fl(t, 3); box(g, 13, 127, 3, 3, '#ffd884', .35 + .5*f); box(g, 19, 127, 3, 3, '#ffd884', .35 + .5*f); halo(g, 17, 128, 9, '255,170,80', .16 + .12*f);
      flagAt(g, 19, 108, info.design || {div: 'plain', em: 'quill'}, info.cols || ['#1e2a5a', '#e8b04a'], 10, 7, Math.floor(t*2.4)); for (let k = 0; k < 6; k++){ const s2 = S(t*(1.1 + k*.2) + k*1.9); if (s2 > .1) box(g, 68 + Math.floor(hash(k, 1, 9)*18), 160 + k*2, 2 + (k % 2)*2, 1, '#ffb088', s2*.6); } }}};
/* the Unending far off on the horizon, once it has risen (view/starthall.js draws it on the coded scenes) */
const tower = (g, x, base, h, dark) => { for (let y = 0; y < h; y++){ const w = Math.max(1, Math.round((3.4 - y/h*2.4))); box(g, x - w, base - y, w, 1, dark ? (y % 7 === 6 ? '#a08cc8' : '#5a4e9c') : y % 7 === 6 ? '#d8b864' : '#d2d0e6', .85); box(g, x, base - y, w, 1, dark ? '#443a80' : '#a8aace', .85); } dot(g, x, base - h - 1, '#fff6d8', 1); dot(g, x - 1, base - h, '#ffe8a8', .8); };
/* a figure's shade on the ground: its own shape laid down away from the light, s along and k flat, darker by the feet */
function shadow(img, dir, S0, on){ const o = on || cv(96, 40), g = o.getContext('2d'), d = img.getContext('2d').getImageData(0, 0, FW, FH).data, im = g.createImageData(96, 40), len = S0[0]*Math.min(2.2, Math.hypot(dir[0], dir[2])/Math.max(8, dir[1])), n = Math.hypot(dir[0], dir[2]) || 1, ax = -dir[0]/n*len*1.6, ay = -dir[2]/n*len*.7;
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++){ if (!d[(y*FW + x)*4 + 3]) continue; const h = FY - y; for (const e of [0, .5]) for (const w of [-1, 0, 1]){ const X = Math.round(48 + (x - FX) + ax*(h + e)), Y = Math.round(20 + w + ay*(h + e) - (h < 0 ? h : 0)*.5); if (X < 0 || Y < 0 || X > 95 || Y > 39) continue; const i = (Y*96 + X)*4; im.data[i] = 14; im.data[i + 1] = 9; im.data[i + 2] = 26; im.data[i + 3] = Math.max(im.data[i + 3], Math.round(255*S0[1]*Math.max(.2, 1 - h/34))); } }
  g.putImageData(im, 0, 0); return o; }
export const BEATS = 12;
/* the Company of a scene, each drawn in every beat of its pose */
export function posed(info, men, lit, S0){ const C = (info.company || []).slice(0, 4), M = men[C.length] || [];
  return C.map((m, i) => { const [x, y, yaw, pose, rate, look, sc] = M[i], L = lit({x, y}), fr = Array.from({length: BEATS}, (_, k) => figure(m, {pose, yaw, look, q: k/BEATS, sc: sc || 1, lit: L})); return {x, y, rate, fr, i, sh: S0 ? shadow(fr[0], L.sd || L.dir, S0) : null}; }).sort((a, b) => a.y - b.y); }
export function drawPosed(g, P, t, still){ for (const p of P) if (p.sh) g.drawImage(p.sh, p.x - 48, p.y - 20);
  for (const p of P) g.drawImage(p.fr[still ? 0 : Math.floor((t*p.rate + p.i*.31)*BEATS) % BEATS], p.x - FX, p.y - FY); }
/* the Company walking away along a road (a line of places on the picture), each smaller as it goes, the feet's own pace
   setting the way made: a stride covers the ground it steps over (STEP across, a quarter of it up the picture, seen so low) */
export const STEP = 14.4;
const LOW = .24;
function walkers(info, Q){ const C = (info.company || []).slice(0, 4), W2 = Q.walk, way = [0]; for (let i = 1; i < W2.length; i++) way.push(way[i - 1] + Math.hypot(W2[i][0] - W2[i - 1][0], (W2[i][1] - W2[i - 1][1])/LOW)/sizeAt((W2[i][1] + W2[i - 1][1])/2, Q.far)); return {C: C.map((m, i) => ({m, i, key: '', side: [-8, 9, -9, 9][i], gap: [0, 104, 200, 292][i]})), Q, way}; }
const sizeAt = (y, far = 112) => Math.max(.2, Math.min(1.04, .2 + (y - far)/(208 - far)*.8));
function drawWalkers(g, P, t, still){ const {Q, way} = P, W2 = Q.walk, all = way[way.length - 1] + 300, o = [];
  for (const h of P.C){ const s = ((still ? 0 : t*STEP*.95) + 352 - h.gap + all) % all; if (s >= way[way.length - 1]) continue; let i = 1; while (way[i] < s) i++; const q = (s - way[i - 1])/(way[i] - way[i - 1]), A = W2[i - 1], B = W2[i], y = A[1] + (B[1] - A[1])*q, z = sizeAt(y, Q.far), x = A[0] + (B[0] - A[0])*q + h.side*z*z, dir = k => Math.atan2(W2[k][0] - W2[k - 1][0], (W2[k - 1][1] - W2[k][1])/LOW)*180/Math.PI, yaw = dir(i) + (i < W2.length - 1 && q > .5 ? (dir(i + 1) - dir(i))*(q - .5) : i > 1 && q < .5 ? (dir(i - 1) - dir(i))*(.5 - q) : 0);
    const beat = Math.floor(s/STEP*BEATS) % BEATS, key = beat + '|' + Math.round(z*30) + '|' + Math.round(yaw/6), lit = Q.lit({x, y}); if (h.key !== key){ h.key = key; h.img = figure(h.m, {pose: 'walk', yaw: Math.round(yaw/6)*6, q: beat/BEATS, sc: Math.round(z*30)/30, lit, on: h.img}); h.sh = shadow(h.img, lit.dir, Q.shade, h.sh); } o.push([h, Math.round(x), Math.round(y)]); }
  o.sort((a, b) => a[2] - b[2]); for (const [h, x, y] of o) g.drawImage(h.sh, x - 48, y - 20); for (const [h, x, y] of o) g.drawImage(h.img, x - FX, y - FY); }
/* the hall as the owner painted it, by its stage (sim/hallstage.js) and the season: one row a stage, the seasons differing
   in their light and what is in the air. The Company at ease in the court, turned to each other, talking */
const AUTUMN = {T: [[1.14, 1, .8], [.96, .82, .68], [.68, .56, .56], [.42, .34, .42]], edge: [255, 214, 140], ek: .4, far: [150, 110, 130], fk: .25}, WINTER = {T: [[1.08, 1.06, 1.08], [.92, .92, 1], [.66, .68, .84], [.42, .44, .62]], edge: [255, 250, 240], ek: .35, far: [150, 180, 236], fk: .35};
const AIR = {spring: ['#ffc8dc', '#f49ab8', '#fff0f4'], summer: ['#fff6c8', '#e8f0a0', '#fff'], autumn: ['#e8702c', '#f0a040', '#b84a24'], winter: ['#fff', '#eef4ff', '#d4e0fa']};
/* what drifts down through the air: petals and leaves tumbling, snow falling straighter and thicker, a mote or two in summer */
const drift = (g, t, se) => { const n = {spring: 13, summer: 6, autumn: 14, winter: 46}[se], C = AIR[se], sn = se === 'winter'; for (let k = 0; k < n; k++){ const v = (sn ? 9 : se === 'summer' ? -2 : 7)*(.7 + hash(k, 1, 31)*.7), y = (hash(k, 2, 31)*150 + t*v + 1500) % 150 + 74, x = (hash(k, 3, 31)*170 + t*(sn ? 2.4 : 5) + S(t*(.7 + hash(k, 4, 31)) + k)*(sn ? 2 : 6)) % 160 - 8, f = Math.min(1, (y - 74)/14, (224 - y)/12); if (f > .2) box(g, Math.round(x), Math.round(y), !sn && S(t*2.2 + k) > .2 ? 2 : 1, sn && k % 9 === 0 ? 2 : 1, C[k % 3], f*(se === 'summer' ? .6 : 1)); } };
const COURT = {1: [[72, 210, 196, 'arms', .09, 20]], 2: [[60, 210, 74, 'talk', .22], [84, 211, -70, 'arms', .1]], 3: [[56, 209, 76, 'talk', .22], [78, 205, -128, 'arms', .1, -20], [91, 216, -52, 'talk', .17]], 4: [[50, 209, 78, 'talk', .22], [68, 204, 160, 'arms', .1, 30], [85, 214, -66, 'talk', .17], [102, 207, -104, 'stand', .12]]};
const LAMPS = [[57, 139], [93, 139]], PANES = [[38, 102, 3, 5], [106, 104, 3, 5], [66, 112, 3, 9], [72, 111, 4, 10], [79, 112, 3, 9]], BIG = [[35, 113, 9, 23], [103, 115, 9, 21]], TOWER = [116, 96, 28];
/* the fountain's water falling from its basins, bright drops running down each thread, and the pool ringing under them */
const spray = (g, x, y, t) => { for (const [dx, y0, y1, k] of [[-9, 7, 19, 0], [-5, -1, 8, 1], [5, -1, 8, 2], [9, 7, 19, 3]]){ const n = y1 - y0; for (let q = 0; q < 3; q++) box(g, x + dx, y + y0 + Math.floor((t*13 + k*2.7 + q*n/3) % n), 1, 2, '#f4fcff', .85); } for (let k = 0; k < 6; k++){ const f = S(t*2.2 + k*1.9); if (f > 0) box(g, Math.round(x - 11 + k*4.2), y + 20 + (k*5 % 3), 2, 1, '#c8f0ff', f*.8); } };
const HALLS = {0: {cloths: [], lamps: [], panes: [], tower: TOWER, fire: [95, 141]}, 1: {cloths: [[36, 117, 7, 14], [103, 119, 7, 13]], lamps: LAMPS, panes: PANES, tower: TOWER}, 2: {cloths: BIG, lamps: LAMPS, panes: PANES, tower: TOWER}, 3: {cloths: BIG, lamps: LAMPS, panes: PANES, tower: TOWER, fountain: [22, 156]}};
const hallRow = (H, se) => ({tag: se === 'autumn' ? '#5a2c34' : '#1e2c62', lit: sunFrom(-26, 34, 14, se === 'autumn' ? AUTUMN : se === 'winter' ? WINTER : DAY), shade: [.34, .4], men: COURT, make: info => H.cloths.map(c => clothOf(info, c[2], c[3], 'rgba(40,30,70,.12)')),
  sky(g, t, info){ if (info.tower) tower(g, ...H.tower, 0); const C = se === 'autumn' ? ['#fff2cc', '#f4cc94'] : ['#fff', '#d8e8fc']; for (const [x, y, w, k] of [[10, 74, 20, 1], [70, 66, 26, 1.7], [120, 82, 16, .8]]){ const X = (x + t*.8*k + 40) % 220 - 40; for (let r = 0; r < 5; r++) box(g, Math.round(X + r*2 + (r % 2)), y - r, Math.max(3, Math.round(w - r*4.6)), 1, C[r > 1 ? 0 : 1], .9); } if (se !== 'winter') birds(g, t, 3, 72, 43, se === 'autumn' ? '#6a4438' : '#2c4470'); },
  back(g, t, info, own){ H.cloths.forEach(([x, y], k) => hang(g, own[k], x - 1, y - 1, t, k*2)); H.lamps.forEach(([x, y], k) => { const f = fl(t*.6, k); halo(g, x, y, se === 'winter' || se === 'autumn' ? 9 : 6, '255,196,96', .14 + .16*f); box(g, x - 1, y - 1, 2, 3, '#ffe9a0', .35 + .5*f); });
    if (H.fire){ const [x, y] = H.fire; halo(g, x, y - 6, 20, '255,140,60', .1 + .08*fl(t, 2)); fire(g, x, y, 5, 7, t, 2, 12, .26); smoke(g, x + 1, y - 38, t, se === 'autumn' ? .3 : .36, se === 'autumn' ? ['#c89a94', '#9c7480'] : ['#dce4f0', '#a8b6d0'], 58, 9); }
    if (H.fountain) spray(g, ...H.fountain, t);
    if (se === 'winter') H.panes.forEach(([x, y, w, h], k) => box(g, x, y, w, h, '#ffc870', .1 + .25*fl(t*.3, k + 3))); },
  front(g, t){ drift(g, t, se); }});
for (const [st, H] of Object.entries(HALLS)) for (const se of ['spring', 'summer', 'autumn', 'winter']) PAINT[`hall${st}${se}`] = hallRow(H, se);
export const HALL_PICTURES = Object.keys(PAINT).filter(k => /^hall/.test(k));
/* what watches from the dungeon's doorway: [x, y, its turn, an eye's width], each pair whole inside the dark of the opening
   (x 77 to 100, y 126 to 152 of the picture; startcold401.mjs holds them to it) */
export const LAIR_EYES = [[86, 139, 1, 3], [79, 146, 2, 2], [94, 132, 3, 2]];
export const PAINT_LAYERS = ['sky', 'land'];
export const paintFrom = id => (info, L, data) => { const Q = PAINT[id], own = Q.make ? Q.make(info, L) : null, P = Q.walk ? walkers(info, Q) : posed(info, Q.men, Q.lit, Q.shade);
  return {id, title: 'forge', tag: Q.tag, band: [84, 222], parts: {L, data}, layers: [{c: L.sky, live: 'sky'}, {c: L.land, live: 'all'}],
    live(which, g, t, dt, still){ if (which === 'sky'){ if (Q.sky) Q.sky(g, t, info, own, L); return; } if (Q.back) Q.back(g, t, info, own, L); if (Q.walk) drawWalkers(g, P, t, still); else drawPosed(g, P, t, still); if (Q.front) Q.front(g, t, info, own, L); }}; };
