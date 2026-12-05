/* Skill icons at the new realism (iq-m5-098): every skill's tile on the hero page painted at 24 x 24 from its look in
   view/spellbook.js ([motif, second motif, element, accent element]), so the icon matches the cast. Pixel art in the
   World Builder's language (.claude/skills/pixel-world-design): shapes laid as materials (the element's ramp, steel, gold,
   wood, bone, cloth, glow), then lit from the upper left (an edge that faces the light a tone lighter, an edge that faces
   away a tone or two darker, the lower right of each mass in shade), then a coloured outline a shade darker than what it
   wraps (never black), glows last without outline. A skill that does good to the Company carries a small gold chevron
   rising in its top right corner (the friend's sign, as on the field); a curse or a blow has none.
   iconPixels(id) returns the 24 x 24 picture as RGBA numbers (Node can read it: the policing compares every icon with every
   other, so no two share a picture); drawIcon paints it, cached. Cosmetic only. */
import { FORM_SKILLS, FORM_ON } from '../sim/pathforms.js';      // the higher forms' marks (iq-m5-319)
import { SPELLS, ELEM, FRIEND_KINDS } from './spellbook.js';
import { skillOf } from '../sim/skills.js';
const N = 24;
const hexRgb = c => c.split(',').map(Number);
/* the fixed materials, lightest first; the element's own ramp is B (body) and E (its accent), the glow L */
const MAT = {M: ['250,252,255', '200,208,222', '140,150,170', '90,96,116', '52,54,70'], G: ['255,246,190', '246,206,96', '206,150,56', '146,96,40', '86,56,30'], W: ['214,170,116', '170,124,80', '124,88,56', '86,60,40', '52,36,26'],
  O: ['252,248,236', '226,218,196', '186,176,152', '136,126,108', '82,74,64'], K: ['120,110,140', '78,70,98', '50,44,66', '32,28,44', '18,16,28'], F: ['255,224,196', '232,180,148', '190,130,104', '140,90,72', '80,50,44'],
  R: ['255,190,180', '230,80,72', '176,36,40', '110,20,28', '58,10,18'], Gn: ['220,250,190', '140,210,100', '80,150,60', '46,96,40', '26,54,26'], Ea: ELEM.earth.ramp};
function painter(B, E){
  const m = new Array(N*N).fill(null), glow = new Array(N*N).fill(null);
  const mat = k => k === 'B' ? B : k === 'E' ? E : k === 'L' ? B : MAT[k] || B;
  const set = (x, y, k) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= N || y >= N) return; if (k === 'L' || k === 'Le') glow[y*N + x] = k === 'L' ? B[1] : E[1]; else if (k === 'Lw') glow[y*N + x] = B[0]; else { m[y*N + x] = mat(k); glow[y*N + x] = null; } };
  const D = {
    px: (x, y, k) => set(x, y, k),
    rect: (x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, k); },
    disc: (cx, cy, r, k) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x + .5 - cx)**2 + (y + .5 - cy)**2 <= r*r) set(x, y, k); },
    ring: (cx, cy, r, w, k, a0 = 0, a1 = Math.PI*2) => { for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++){ const d = Math.hypot(x + .5 - cx, y + .5 - cy), a = (Math.atan2(y + .5 - cy, x + .5 - cx) + Math.PI*2) % (Math.PI*2); if (d <= r && d > r - w && (a1 - a0 >= Math.PI*2 - .01 || (a >= a0 && a <= a1) || (a + Math.PI*2 >= a0 && a + Math.PI*2 <= a1))) set(x, y, k); } },
    line: (x0, y0, x1, y1, w, k) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)*2) + 1; for (let i = 0; i <= n; i++){ const t = i/n, x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t; if (w <= 1) set(x, y, k); else D.disc(x, y, w/2, k); } },
    poly: (pts, k) => { const ys = pts.map(p => p[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++){ const xs = []; for (let i = 0; i < pts.length; i++){ const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y + .5 && by > y + .5) || (by <= y + .5 && ay > y + .5)) xs.push(ax + (y + .5 - ay)/(by - ay)*(bx - ax)); }
      xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - .5); x <= Math.floor(xs[i + 1] - .5); x++) set(x, y, k); } },
    m, glow };
  return D;
}
/* the main motifs (each fits about 20 x 20, centred) */
const MAIN = {
  antler: D => { D.line(12, 21, 12, 9, 2, 'O'); for (const s of [-1, 1]){ D.line(12, 10, 12 + s*8, 3, 2, 'O'); D.line(12 + s*4, 7, 12 + s*4, 2, 1.4, 'O'); D.line(12 + s*2, 14, 12 + s*8, 11, 1.4, 'O'); } D.disc(12, 15, 1.5, 'L'); },
  arrow: D => { D.line(4, 20, 18, 6, 1.4, 'W'); D.poly([[20, 4], [14, 6], [18, 10]], 'M'); for (const o of [0, 2]){ D.line(4 + o, 20 - o, 2 + o, 16 - o, 1, 'R'); D.line(4 + o, 20 - o, 8 + o, 22 - o, 1, 'R'); } },
  arrows2: D => { for (const dy of [-4, 4]){ D.line(3, 12 + dy, 18, 12 + dy, 1.2, 'W'); D.poly([[21, 12 + dy], [17, 9 + dy], [17, 15 + dy]], 'M'); D.line(3, 12 + dy, 1, 10 + dy, 1, 'E'); D.line(3, 12 + dy, 1, 14 + dy, 1, 'E'); } },
  arrows4: D => { for (let i = 0; i < 4; i++){ const a = -2.2 + i*.45, x1 = 12 + Math.cos(a)*10, y1 = 20 + Math.sin(a)*16; D.line(12, 21, x1, y1, 1, 'W'); D.disc(x1, y1, 1.4, 'M'); } D.rect(9, 19, 6, 3, 'W'); },
  axe: D => { D.line(8, 21, 15, 4, 2, 'W'); D.poly([[13, 3], [21, 4], [22, 11], [17, 12], [14, 8]], 'M'); D.line(21, 4, 22, 11, 1, 'Lw'); },
  axes: D => { for (const s of [-1, 1]){ D.line(12 - s*7, 21, 12 + s*5, 4, 1.8, 'W'); D.poly([[12 + s*3, 3], [12 + s*10, 5], [12 + s*9, 11], [12 + s*5, 8]], 'M'); } },
  banner: D => { D.rect(5, 2, 2, 20, 'W'); D.rect(4, 1, 4, 2, 'G'); D.poly([[7, 3], [20, 3], [20, 15], [14, 12], [7, 15]], 'B'); D.disc(13, 8, 2.4, 'G'); },
  barbed: D => { D.line(3, 21, 18, 6, 1.4, 'W'); D.poly([[21, 3], [15, 5], [19, 9]], 'M'); for (let i = 0; i < 3; i++) D.line(9 + i*3, 15 - i*3, 8 + i*3, 12 - i*3, 1, 'M'); },
  beacon: D => { D.rect(9, 12, 6, 10, 'O'); D.rect(8, 20, 8, 2, 'K'); D.rect(8, 9, 8, 3, 'K'); D.disc(12, 7, 3, 'L'); D.px(12, 6, 'Lw'); },
  bell: D => { D.poly([[12, 3], [16, 6], [17, 15], [20, 18], [4, 18], [7, 15], [8, 6]], 'G'); D.rect(11, 18, 2, 3, 'K'); D.rect(11, 1, 2, 2, 'W'); },
  bolt: D => { D.poly([[14, 1], [6, 13], [11, 13], [8, 23], [18, 9], [13, 9], [17, 1]], 'B'); D.line(14, 2, 9, 12, 1, 'Lw'); },
  bomb: D => { D.disc(11, 14, 7, 'K'); D.rect(10, 5, 3, 3, 'M'); D.line(12, 5, 16, 2, 1, 'W'); D.px(17, 1, 'L'); D.px(16, 1, 'Lw'); },
  book: D => { D.rect(2, 6, 20, 13, 'W'); D.rect(3, 5, 8, 13, 'O'); D.rect(13, 5, 8, 13, 'O'); D.rect(11, 5, 2, 14, 'K'); for (let i = 0; i < 4; i++){ D.rect(5, 8 + i*2, 5, 1, 'B'); D.rect(14, 8 + i*2, 5, 1, 'B'); } },
  boot: D => { D.rect(8, 3, 6, 12, 'W'); D.poly([[8, 14], [14, 14], [20, 17], [20, 21], [8, 21]], 'W'); D.rect(8, 20, 13, 2, 'K'); D.rect(8, 6, 6, 1, 'G'); },
  boulder: D => { D.poly([[4, 18], [3, 11], [8, 5], [16, 4], [21, 10], [20, 18], [13, 21]], 'MAT_EARTH'); },
  brand: D => { D.disc(12, 12, 5, 'G'); for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2; D.line(12 + Math.cos(a)*7, 12 + Math.sin(a)*7, 12 + Math.cos(a)*10, 12 + Math.sin(a)*10, 1.4, 'B'); } D.disc(12, 12, 2, 'L'); },
  bubble: D => { D.ring(12, 12, 10, 2, 'B'); D.px(8, 6, 'Lw'); D.px(7, 7, 'Lw'); },
  caltrops: D => { for (const [x, y] of [[7, 8], [16, 10], [10, 17], [18, 18]]){ D.line(x - 3, y + 2, x + 3, y + 2, 1, 'M'); D.line(x, y - 3, x, y + 3, 1, 'M'); D.line(x - 2, y - 1, x + 2, y + 3, 1, 'M'); } },
  candles: D => { for (const [x, h] of [[6, 10], [12, 14], [18, 9]]){ D.rect(x - 1, 22 - h, 3, h, 'O'); D.px(x, 20 - h, 'L'); D.px(x, 19 - h, 'Lw'); } },
  card: D => { D.rect(6, 3, 12, 17, 'O'); D.rect(7, 4, 10, 15, 'O'); D.disc(12, 11, 3, 'B'); D.px(8, 5, 'B'); D.px(15, 17, 'B'); },
  chains: D => { for (let i = 0; i < 5; i++){ const x = 3 + i*4, y = 4 + i*4; D.ring(x + 2, y + 2, 3, 1.4, 'M'); } },
  circle: D => { D.ring(12, 14, 10, 2, 'B'); D.ring(12, 14, 6, 1, 'E'); for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; D.px(12 + Math.cos(a)*8, 14 + Math.sin(a)*8, 'L'); } },
  cloak: D => { D.poly([[12, 2], [17, 6], [21, 21], [3, 21], [7, 6]], 'B'); D.disc(12, 7, 3, 'K'); D.line(12, 10, 12, 20, 1, 'K'); },
  clock: D => { D.disc(12, 12, 9, 'O'); D.ring(12, 12, 10, 2, 'G'); for (let i = 0; i < 12; i++){ const a = i/12*Math.PI*2; D.px(12 + Math.cos(a)*7, 12 + Math.sin(a)*7, 'K'); } D.line(12, 12, 12, 6, 1, 'K'); D.line(12, 12, 16, 12, 1, 'K'); },
  cloud: D => { for (const [x, y, r] of [[8, 9, 5], [14, 7, 6], [18, 11, 4], [11, 12, 4]]) D.disc(x, y, r, 'K'); },
  crack: D => { D.rect(1, 12, 22, 10, 'MAT_EARTH'); D.line(12, 12, 10, 16, 2, 'K'); D.line(10, 16, 13, 19, 2, 'K'); D.line(13, 19, 11, 22, 2, 'K'); D.line(11, 15, 11, 18, 1, 'L'); },
  crosshair: D => { D.ring(12, 12, 9, 2, 'B'); D.ring(12, 12, 4, 1, 'B'); D.rect(11, 1, 2, 7, 'B'); D.rect(11, 17, 2, 7, 'B'); D.rect(1, 11, 7, 2, 'B'); D.rect(17, 11, 7, 2, 'B'); D.px(12, 12, 'L'); },
  crown: D => { D.rect(4, 12, 16, 6, 'G'); for (const x of [4, 10, 17]) D.poly([[x, 12], [x + 1.5, 4], [x + 3, 12]], 'G'); D.disc(12, 15, 1.6, 'R'); D.px(5, 4, 'L'); D.px(11, 4, 'L'); D.px(18, 4, 'L'); },
  cup: D => { D.poly([[5, 4], [19, 4], [16, 13], [8, 13]], 'G'); D.rect(11, 13, 2, 5, 'G'); D.rect(7, 18, 10, 2, 'G'); D.rect(6, 5, 12, 2, 'B'); },
  dagger: D => { D.poly([[19, 3], [21, 5], [10, 16], [8, 14]], 'M'); D.line(19, 4, 10, 14, 1, 'Lw'); D.line(6, 12, 12, 18, 2, 'G'); D.line(6, 18, 3, 21, 2, 'W'); },
  daggers: D => { for (let i = 0; i < 5; i++){ const a = -2.6 + i*.5, x = 12 + Math.cos(a)*10, y = 18 + Math.sin(a)*14; D.line(12 + Math.cos(a)*3, 18 + Math.sin(a)*3, x, y, 1.6, 'M'); D.px(x, y, 'Lw'); } D.disc(12, 18, 2, 'W'); },
  diamond: D => { D.poly([[12, 2], [20, 12], [12, 22], [4, 12]], 'B'); D.poly([[12, 5], [17, 12], [12, 19], [7, 12]], 'E'); D.px(10, 8, 'Lw'); D.px(12, 12, 'L'); },
  dome: D => { D.ring(12, 18, 10, 2, 'B', Math.PI, Math.PI*2); D.rect(2, 18, 20, 3, 'O'); D.rect(11, 5, 2, 3, 'G'); D.rect(10, 6, 4, 1, 'G'); D.rect(6, 12, 2, 6, 'O'); D.rect(16, 12, 2, 6, 'O'); },
  dove: D => { D.poly([[4, 12], [10, 8], [16, 9], [21, 6], [19, 12], [13, 15], [7, 15]], 'O'); D.poly([[9, 9], [14, 2], [16, 9]], 'O'); D.px(18, 9, 'K'); },
  drop: D => { D.poly([[12, 2], [18, 13], [17, 18], [12, 21], [7, 18], [6, 13]], 'B'); D.px(9, 13, 'Lw'); D.px(9, 14, 'Lw'); },
  drum: D => { D.rect(4, 8, 16, 11, 'R'); D.rect(4, 7, 16, 3, 'O'); for (let i = 0; i < 4; i++) D.line(5 + i*4, 10, 7 + i*4, 18, 1, 'G'); D.line(6, 3, 10, 7, 1.4, 'W'); D.line(18, 3, 14, 7, 1.4, 'W'); },
  eye: D => { D.poly([[2, 12], [8, 6], [16, 6], [22, 12], [16, 18], [8, 18]], 'O'); D.disc(12, 12, 4.5, 'B'); D.disc(12, 12, 2, 'K'); D.px(10, 10, 'Lw'); },
  falcon: D => { D.poly([[2, 10], [9, 8], [12, 4], [15, 8], [22, 10], [15, 13], [13, 20], [11, 20], [9, 13]], 'B'); D.rect(11, 4, 3, 3, 'O'); D.px(14, 5, 'G'); },
  fang: D => { D.poly([[5, 4], [19, 4], [16, 8], [8, 8]], 'R'); D.poly([[8, 7], [11, 7], [10, 20]], 'O'); D.poly([[13, 7], [16, 7], [14, 18]], 'O'); },
  feather: D => { D.poly([[18, 2], [20, 8], [13, 18], [8, 20], [9, 14]], 'B'); D.line(19, 3, 5, 21, 1, 'O'); },
  figure: D => { D.disc(12, 5, 3, 'F'); D.poly([[8, 9], [16, 9], [17, 17], [14, 17], [14, 22], [10, 22], [10, 17], [7, 17]], 'B'); },
  flame: D => { D.poly([[12, 1], [17, 9], [18, 16], [12, 22], [6, 16], [7, 10], [10, 12]], 'B'); D.poly([[12, 8], [15, 14], [12, 20], [9, 15]], 'L'); D.px(12, 16, 'Lw'); },
  flames: D => { for (const [x, h] of [[6, 12], [12, 18], [18, 13]]) { D.poly([[x, 22 - h], [x + 4, 16], [x + 3, 21], [x - 3, 21], [x - 4, 16]], 'B'); D.poly([[x, 24 - h*.6], [x + 2, 19], [x - 2, 19]], 'L'); } },
  gate: D => { D.ring(12, 13, 10, 3, 'K'); D.disc(12, 13, 7, 'B'); D.disc(12, 13, 4, 'L'); D.px(12, 13, 'Lw'); },
  gauntlet: D => { D.rect(6, 10, 12, 10, 'M'); for (let i = 0; i < 4; i++) D.rect(6 + i*3, 3, 3, 8, 'M'); D.rect(3, 12, 4, 6, 'M'); D.rect(6, 19, 12, 3, 'G'); },
  goblet: D => { D.poly([[6, 3], [18, 3], [15, 11], [9, 11]], 'G'); D.rect(11, 11, 2, 6, 'G'); D.rect(7, 17, 10, 3, 'G'); D.rect(7, 4, 10, 3, 'R'); D.px(12, 1, 'R'); },
  slamaxe: D => { D.line(12, 1, 12, 13, 2, 'W'); D.poly([[5, 9], [19, 9], [21, 15], [12, 18], [3, 15]], 'M'); D.line(5, 15, 19, 15, 1, 'Lw'); D.line(2, 21, 9, 19, 1, 'K'); D.line(22, 21, 15, 19, 1, 'K'); D.line(12, 19, 12, 23, 1, 'K'); },
  howl: D => { D.disc(12, 11, 7, 'F'); D.rect(8, 9, 3, 3, 'K'); D.rect(13, 9, 3, 3, 'K'); D.poly([[9, 14], [15, 14], [14, 21], [10, 21]], 'K'); D.px(10, 15, 'Lw'); D.px(14, 15, 'Lw'); D.ring(12, 11, 11, 1, 'B', Math.PI*1.15, Math.PI*1.85); },
  bladestorm: D => { for (let i = 0; i < 4; i++){ const a = i*Math.PI/2, x = 12 + Math.cos(a)*7, y = 12 + Math.sin(a)*7; D.line(12, 12, Math.round(x), Math.round(y), 1, 'W'); D.disc(Math.round(x + Math.cos(a + 1.6)*2), Math.round(y + Math.sin(a + 1.6)*2), 3, 'M'); } D.ring(12, 12, 10, 1, 'B', 0, 4.5); D.px(12, 12, 'Lw'); },
  ricochet: D => { D.line(3, 20, 10, 6, 1, 'O'); D.line(10, 6, 16, 16, 1, 'O'); D.line(16, 16, 21, 4, 1, 'O'); D.line(17, 9, 22, 4, 1, 'W'); D.poly([[19, 1], [23, 2], [22, 7], [19, 5]], 'M'); D.px(10, 6, 'B'); D.px(16, 16, 'B'); },
  greataxe: D => { D.line(5, 22, 15, 2, 2, 'W'); D.poly([[12, 2], [21, 2], [23, 11], [20, 15], [15, 11]], 'M'); D.poly([[12, 4], [6, 3], [5, 9], [10, 9]], 'M'); D.line(21, 3, 22, 12, 1, 'Lw'); },
  greatsword: D => { D.poly([[20, 2], [22, 4], [9, 17], [7, 15]], 'M'); D.line(20, 3, 9, 15, 1, 'Lw'); D.line(4, 14, 11, 21, 2, 'G'); D.line(5, 19, 2, 22, 2, 'W'); },
  halo: D => { D.ring(12, 7, 7, 2, 'G'); D.disc(12, 16, 4, 'F'); D.rect(7, 20, 10, 3, 'B'); },
  hammer: D => { D.line(6, 21, 13, 9, 2, 'W'); D.poly([[8, 3], [18, 3], [20, 9], [10, 9]], 'G'); D.line(9, 4, 18, 4, 1, 'Lw'); },
  hammers: D => { for (const [x, y] of [[6, 4], [14, 9], [8, 15]]){ D.rect(x, y, 7, 4, 'G'); D.rect(x + 3, y + 4, 2, 4, 'W'); } },
  hand: D => { D.rect(7, 10, 11, 9, 'F'); for (let i = 0; i < 4; i++) D.rect(7 + i*3, 3 + (i === 1 || i === 2 ? -1 : 1), 2, 8, 'F'); D.rect(17, 8, 3, 5, 'F'); D.rect(8, 19, 9, 3, 'B'); },
  hands: D => { for (const s of [-1, 1]){ D.poly([[12 + s, 6], [12 + s*6, 9], [12 + s*7, 18], [12 + s, 18]], 'F'); } D.rect(5, 18, 14, 3, 'B'); D.px(12, 3, 'L'); },
  harp: D => { D.line(5, 21, 5, 4, 2, 'G'); D.ring(5, 12, 14, 2, 'G', -1.2, 1.2); D.line(5, 21, 18, 18, 2, 'G'); for (let i = 0; i < 4; i++) D.line(8 + i*3, 6 + i, 8 + i*3, 19 - i*.5, 1, 'O'); },
  hawk: D => { D.poly([[1, 9], [8, 10], [12, 6], [16, 10], [23, 9], [16, 14], [12, 18], [8, 14]], 'B'); D.rect(11, 6, 3, 3, 'O'); D.px(13, 7, 'K'); },
  heart: D => { D.disc(8, 9, 5, 'B'); D.disc(16, 9, 5, 'B'); D.poly([[3, 11], [21, 11], [12, 21]], 'B'); D.px(7, 7, 'Lw'); },
  helm: D => { D.poly([[5, 20], [5, 9], [9, 4], [15, 4], [19, 9], [19, 20]], 'M'); D.rect(5, 11, 14, 2, 'K'); D.rect(11, 13, 2, 7, 'K'); D.rect(11, 1, 2, 4, 'G'); },
  hexshield: D => { const P = []; for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2 + Math.PI/6; P.push([12 + Math.cos(a)*10, 12 + Math.sin(a)*10]); } D.poly(P, 'B'); D.ring(12, 12, 6, 1, 'E'); D.px(9, 7, 'Lw'); },
  horizon: D => { D.disc(12, 17, 7, 'L'); D.rect(1, 17, 22, 6, 'E'); for (let i = 0; i < 5; i++){ const a = Math.PI + (i + .5)/5*Math.PI; D.line(12 + Math.cos(a)*9, 17 + Math.sin(a)*9, 12 + Math.cos(a)*12, 17 + Math.sin(a)*12, 1, 'L'); } },
  horn: D => { D.poly([[3, 12], [16, 5], [21, 6], [20, 12], [16, 15], [4, 15]], 'G'); D.rect(2, 11, 3, 5, 'W'); D.ring(21, 9, 3, 1, 'L'); },
  horns: D => { for (const s of [-1, 1]) D.poly([[12 + s*3, 13], [12 + s*10, 9], [12 + s*11, 2], [12 + s*7, 7], [12 + s*2, 9]], 'O'); D.disc(12, 15, 5, 'B'); D.px(10, 14, 'L'); D.px(14, 14, 'L'); },
  horse: D => { D.poly([[4, 20], [5, 12], [10, 8], [14, 3], [19, 4], [21, 9], [16, 9], [14, 14], [15, 20]], 'W'); D.px(17, 5, 'K'); D.line(14, 4, 9, 9, 1, 'K'); },
  hourglass: D => { D.rect(5, 2, 14, 2, 'W'); D.rect(5, 20, 14, 2, 'W'); D.poly([[7, 4], [17, 4], [12, 12], [17, 20], [7, 20], [12, 12]], 'O'); D.poly([[9, 5], [15, 5], [12, 9]], 'B'); D.poly([[12, 16], [16, 20], [8, 20]], 'B'); },
  iceblock: D => { D.poly([[5, 21], [4, 7], [9, 2], [19, 4], [20, 21]], 'B'); D.line(7, 6, 7, 18, 1, 'Lw'); D.line(14, 5, 17, 11, 1, 'E'); },
  icicle: D => { D.poly([[4, 3], [20, 3], [12, 22]], 'B'); D.line(8, 4, 12, 17, 1, 'Lw'); },
  imp: D => { D.disc(12, 12, 6, 'R'); for (const s of [-1, 1]){ D.poly([[12 + s*4, 8], [12 + s*7, 2], [12 + s*6, 9]], 'O'); D.poly([[12 + s*6, 12], [12 + s*11, 9], [12 + s*10, 16]], 'K'); } D.px(10, 11, 'Le'); D.px(14, 11, 'Le'); D.rect(10, 18, 2, 4, 'R'); D.rect(13, 18, 2, 4, 'R'); },
  lantern: D => { D.rect(8, 4, 8, 2, 'K'); D.rect(11, 1, 2, 3, 'K'); D.rect(8, 6, 8, 12, 'O'); D.rect(9, 8, 6, 8, 'L'); D.rect(7, 18, 10, 3, 'W'); D.px(12, 11, 'Lw'); },
  leaf: D => { D.poly([[4, 20], [6, 10], [13, 4], [21, 3], [19, 11], [13, 18]], 'B'); D.line(4, 20, 18, 5, 1, 'E'); },
  lion: D => { const M2 = []; for (let i = 0; i < 18; i++){ const an = i/18*Math.PI*2, r = i % 2 ? 8 : 11.5; M2.push([12 + Math.cos(an)*r, 12 + Math.sin(an)*r]); } D.poly(M2, 'W'); D.disc(12, 13, 6, 'G'); D.px(9, 11, 'K'); D.px(15, 11, 'K'); D.rect(11, 14, 3, 2, 'K'); D.rect(10, 17, 5, 1, 'K'); },
  lotus: D => { for (let i = 0; i < 5; i++){ const a = Math.PI + (i + .5)/5*Math.PI; D.poly([[12, 18], [12 + Math.cos(a - .3)*8, 18 + Math.sin(a - .3)*8], [12 + Math.cos(a)*11, 18 + Math.sin(a)*11], [12 + Math.cos(a + .3)*8, 18 + Math.sin(a + .3)*8]], 'K'); } D.disc(12, 16, 2, 'L'); D.rect(3, 19, 18, 2, 'B'); },
  lute: D => { D.disc(9, 15, 7, 'W'); D.line(13, 11, 21, 3, 2, 'W'); D.disc(9, 15, 2, 'K'); for (let i = 0; i < 2; i++) D.line(8 + i*2, 14, 20 + i, 3, 1, 'O'); },
  lyre: D => { D.ring(12, 12, 9, 2, 'G', Math.PI*.15, Math.PI*.85); D.line(4, 4, 6, 14, 2, 'G'); D.line(20, 4, 18, 14, 2, 'G'); D.rect(5, 4, 15, 2, 'G'); for (let i = 0; i < 4; i++) D.line(8 + i*3, 6, 8 + i*3, 18, 1, 'O'); },
  mace: D => { D.line(6, 21, 13, 10, 2, 'W'); D.disc(15, 7, 5, 'M'); for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; D.px(15 + Math.cos(a)*6, 7 + Math.sin(a)*6, 'M'); } },
  mask: D => { D.poly([[3, 6], [21, 6], [20, 14], [14, 18], [10, 18], [4, 14]], 'B'); D.rect(6, 9, 4, 2, 'K'); D.rect(14, 9, 4, 2, 'K'); },
  meteor: D => { D.line(20, 2, 11, 12, 4, 'E'); D.line(18, 3, 11, 11, 2, 'L'); D.disc(9, 15, 6, 'MAT_EARTH'); D.px(7, 12, 'Lw'); },
  meteors: D => { for (const [x, y] of [[6, 18], [13, 12], [19, 19]]){ D.line(x + 6, y - 8, x, y, 2, 'L'); D.disc(x, y, 3, 'MAT_EARTH'); } },
  metronome: D => { D.poly([[7, 21], [10, 3], [14, 3], [17, 21]], 'W'); D.line(12, 18, 16, 5, 1, 'G'); D.rect(14, 8, 3, 2, 'G'); },
  mirror: D => { D.disc(12, 9, 7, 'G'); D.disc(12, 9, 5.5, 'B'); D.rect(11, 16, 2, 6, 'G'); D.line(9, 6, 11, 4, 1, 'Lw'); },
  moon: D => { D.disc(12, 12, 9, 'B'); D.disc(16, 9, 7.5, null); D.px(6, 12, 'Lw'); },
  mouth: D => { D.poly([[3, 8], [21, 8], [18, 18], [6, 18]], 'K'); D.poly([[4, 8], [20, 8], [17, 10], [7, 10]], 'O'); D.poly([[7, 18], [17, 18], [15, 16], [9, 16]], 'O'); D.rect(10, 12, 4, 3, 'R'); },
  noose: D => { D.ring(12, 14, 7, 2, 'W'); D.line(12, 7, 12, 1, 2, 'W'); D.rect(10, 6, 4, 3, 'W'); },
  note: D => { D.disc(8, 18, 4, 'B'); D.rect(11, 3, 2, 15, 'B'); D.poly([[13, 3], [20, 7], [20, 11], [13, 7]], 'B'); },
  notes: D => { D.disc(6, 18, 3, 'B'); D.disc(16, 16, 3, 'B'); D.rect(8, 5, 2, 13, 'B'); D.rect(18, 3, 2, 13, 'B'); D.rect(8, 4, 12, 3, 'B'); },
  orb: D => { D.disc(12, 12, 8, 'B'); D.ring(12, 12, 8, 1, 'E'); D.disc(10, 10, 2.5, 'L'); D.px(9, 9, 'Lw'); },
  paw: D => { D.disc(12, 15, 5, 'B'); for (const [x, y] of [[5, 9], [9, 5], [15, 5], [19, 9]]) D.disc(x, y, 2.4, 'B'); },
  pelt: D => { D.poly([[4, 4], [20, 4], [22, 12], [18, 21], [6, 21], [2, 12]], 'W'); for (let i = 0; i < 5; i++) D.line(6 + i*3, 6, 5 + i*3, 19, 1, 'K'); },
  phoenix: D => { D.poly([[12, 3], [15, 9], [22, 6], [17, 14], [12, 22], [7, 14], [2, 6], [9, 9]], 'B'); D.poly([[12, 7], [14, 12], [12, 17], [10, 12]], 'L'); },
  pillars: D => { for (const x of [5, 12, 19]){ D.rect(x - 1, 2, 3, 20, 'L'); D.px(x, 20, 'Lw'); } D.rect(1, 21, 22, 2, 'B'); },
  pyre: D => { D.line(3, 21, 21, 17, 2, 'W'); D.line(3, 17, 21, 21, 2, 'W'); D.poly([[12, 2], [17, 12], [15, 17], [9, 17], [7, 12]], 'B'); D.poly([[12, 8], [14, 14], [10, 14]], 'L'); },
  quill: D => { D.poly([[19, 2], [21, 6], [10, 18], [8, 16]], 'O'); D.line(20, 3, 7, 19, 1, 'K'); D.line(7, 19, 3, 22, 1, 'K'); D.disc(4, 21, 1.5, 'B'); },
  quiver: D => { D.poly([[8, 8], [16, 8], [17, 22], [7, 22]], 'W'); for (const x of [9, 12, 15]){ D.line(x, 8, x - 1, 2, 1, 'O'); D.px(x - 1, 1, 'E'); } },
  rat: D => { D.poly([[3, 16], [8, 11], [16, 11], [20, 15], [17, 18], [5, 18]], 'K'); D.disc(18, 13, 2.5, 'K'); D.px(19, 12, 'L'); D.line(3, 16, 1, 21, 1, 'F'); },
  rings: D => { D.ring(12, 12, 10, 1.5, 'B'); D.ring(12, 12, 6.5, 1.5, 'E'); D.ring(12, 12, 3, 1.5, 'B'); },
  roll: D => { D.ring(12, 12, 9, 3, 'B', Math.PI*.2, Math.PI*1.9); D.poly([[19, 4], [22, 9], [16, 9]], 'B'); D.disc(12, 12, 3, 'F'); },
  ruin: D => { D.rect(4, 8, 5, 14, 'O'); D.rect(15, 12, 5, 10, 'O'); D.poly([[4, 8], [9, 8], [6, 4]], 'O'); D.rect(2, 20, 20, 2, 'K'); D.disc(12, 8, 2, 'L'); },
  rune: D => { D.poly([[12, 1], [21, 12], [12, 23], [3, 12]], 'K'); D.line(12, 5, 12, 19, 1.5, 'L'); D.line(12, 9, 16, 6, 1.5, 'L'); D.line(12, 13, 8, 10, 1.5, 'L'); },
  runestone: D => { D.poly([[6, 22], [5, 6], [10, 1], [17, 3], [19, 22]], 'O'); D.line(11, 6, 11, 18, 1, 'L'); D.line(11, 8, 15, 11, 1, 'L'); D.line(11, 13, 15, 16, 1, 'L'); },
  scales: D => { D.rect(11, 3, 2, 17, 'G'); D.rect(3, 5, 18, 2, 'G'); for (const x of [5, 19]){ D.line(x, 7, x - 3, 13, 1, 'G'); D.line(x, 7, x + 3, 13, 1, 'G'); D.rect(x - 4, 13, 9, 2, 'G'); } D.rect(7, 20, 10, 2, 'G'); },
  scroll: D => { D.rect(5, 4, 14, 16, 'O'); D.rect(3, 3, 18, 3, 'W'); D.rect(3, 18, 18, 3, 'W'); for (let i = 0; i < 4; i++) D.rect(7, 8 + i*2, 10, 1, 'B'); },
  scythe: D => { D.line(6, 22, 14, 3, 1.8, 'W'); D.ring(10, 11, 10, 2.5, 'M', Math.PI*1.25, Math.PI*1.95); },
  shell: D => { D.poly([[3, 18], [6, 8], [12, 3], [18, 8], [21, 18]], 'B'); for (let i = 0; i < 5; i++) D.line(12, 4, 4 + i*4, 18, 1, 'E'); },
  shield: D => { D.poly([[4, 3], [20, 3], [20, 12], [12, 22], [4, 12]], 'B'); D.poly([[7, 5], [17, 5], [17, 11], [12, 18], [7, 11]], 'E'); D.px(6, 5, 'Lw'); },
  skull: D => { D.disc(12, 10, 8, 'O'); D.rect(8, 15, 9, 6, 'O'); D.disc(9, 10, 2.2, 'K'); D.disc(15, 10, 2.2, 'K'); D.rect(9, 18, 1, 3, 'K'); D.rect(12, 18, 1, 3, 'K'); D.rect(15, 18, 1, 3, 'K'); D.px(9, 10, 'L'); D.px(15, 10, 'L'); },
  slashes: D => { for (let i = 0; i < 3; i++) D.line(4 + i*6, 20, 10 + i*6, 3, 2, 'B'); D.px(10, 3, 'Lw'); D.px(16, 3, 'Lw'); D.px(22, 3, 'Lw'); },
  snake: D => { D.ring(12, 8, 5, 2.5, 'B', Math.PI*.5, Math.PI*2.2); D.ring(12, 17, 5, 2.5, 'B', -Math.PI*.5, Math.PI*1.2); D.disc(17, 7, 2.5, 'B'); D.px(18, 6, 'R'); },
  snowflake: D => { for (let i = 0; i < 6; i++){ const a = i/6*Math.PI*2; D.line(12, 12, 12 + Math.cos(a)*10, 12 + Math.sin(a)*10, 1.4, 'B'); D.line(12 + Math.cos(a)*6, 12 + Math.sin(a)*6, 12 + Math.cos(a + .5)*8, 12 + Math.sin(a + .5)*8, 1, 'B'); } D.disc(12, 12, 2, 'Lw'); },
  spear: D => { D.line(3, 21, 18, 6, 1.6, 'W'); D.poly([[22, 2], [15, 5], [19, 9]], 'M'); D.line(20, 4, 17, 7, 1, 'Lw'); },
  spiral: D => { for (let i = 0; i < 40; i++){ const t = i/40, a = t*Math.PI*4, r = 2 + t*9; D.px(12 + Math.cos(a)*r, 12 + Math.sin(a)*r, 'B'); D.px(12 + Math.cos(a)*r + .6, 12 + Math.sin(a)*r, 'B'); } D.disc(12, 12, 2, 'L'); },
  sprout: D => { D.line(12, 22, 12, 10, 1.6, 'Gn'); D.poly([[12, 12], [5, 8], [4, 3], [10, 5]], 'B'); D.poly([[12, 10], [19, 5], [21, 10], [15, 12]], 'B'); D.rect(6, 20, 12, 3, 'W'); },
  star4: D => { D.poly([[12, 1], [14, 10], [23, 12], [14, 14], [12, 23], [10, 14], [1, 12], [10, 10]], 'B'); D.disc(12, 12, 2, 'Lw'); },
  star8: D => { D.poly([[12, 1], [14, 10], [23, 12], [14, 14], [12, 23], [10, 14], [1, 12], [10, 10]], 'B'); D.poly([[5, 5], [12, 10], [19, 5], [14, 12], [19, 19], [12, 14], [5, 19], [10, 12]], 'E'); D.disc(12, 12, 2, 'Lw'); },
  sun: D => { D.disc(12, 12, 6, 'B'); for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2; D.line(12 + Math.cos(a)*8, 12 + Math.sin(a)*8, 12 + Math.cos(a)*11, 12 + Math.sin(a)*11, 1.6, 'B'); } D.disc(11, 11, 2, 'L'); },
  sword: D => { D.poly([[11, 1], [13, 1], [13, 15], [11, 15]], 'M'); D.line(12, 2, 12, 14, 1, 'Lw'); D.rect(6, 15, 12, 2, 'G'); D.rect(11, 17, 2, 4, 'W'); D.disc(12, 22, 1.4, 'G'); },
  swords: D => { for (const s of [-1, 1]){ D.line(12 - s*9, 20, 12 + s*7, 3, 1.8, 'M'); D.line(12 - s*5, 13, 12 - s*9, 17, 1.6, 'G'); } },
  tendril: D => { for (let i = 0; i < 30; i++){ const t = i/30, x = 4 + t*16 + Math.sin(t*9)*3, y = 21 - t*18; D.disc(x, y, 2.2 - t*1.4, 'B'); } D.px(20, 3, 'L'); },
  terror: D => { D.disc(12, 12, 9, 'K'); D.poly([[6, 9], [10, 8], [10, 11]], 'L'); D.poly([[18, 9], [14, 8], [14, 11]], 'L'); D.poly([[8, 15], [16, 15], [14, 19], [10, 19]], 'R'); },
  tower: D => { D.rect(7, 6, 10, 16, 'O'); for (const x of [7, 11, 15]) D.rect(x, 3, 2, 3, 'O'); D.rect(11, 15, 2, 7, 'K'); D.rect(11, 9, 2, 3, 'L'); },
  towershield: D => { D.rect(6, 2, 12, 18, 'B'); D.poly([[6, 20], [18, 20], [12, 23]], 'B'); D.rect(11, 3, 2, 18, 'E'); D.rect(7, 9, 10, 2, 'E'); D.px(7, 3, 'Lw'); },
  tree: D => { D.rect(11, 12, 3, 10, 'W'); D.line(12, 15, 7, 12, 1.4, 'W'); D.line(12, 14, 17, 11, 1.4, 'W'); for (const [x, y, r] of [[7, 9, 5], [17, 8, 5], [12, 5, 6]]) D.disc(x, y, r, 'B'); D.px(12, 4, 'L'); D.rect(5, 21, 15, 2, 'Gn'); },
  veil: D => { D.poly([[4, 3], [20, 3], [21, 21], [16, 18], [12, 22], [8, 18], [3, 21]], 'B'); for (const [x, y] of [[8, 7], [15, 9], [11, 14], [17, 16]]) D.px(x, y, 'Lw'); },
  vial: D => { D.rect(10, 2, 4, 5, 'O'); D.rect(9, 1, 6, 2, 'W'); D.disc(12, 15, 7, 'O'); D.disc(12, 16, 5.5, 'B'); D.px(9, 13, 'Lw'); },
  wall: D => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) D.rect(2 + c*5 + (r % 2 ? 2 : 0), 8 + r*4, 4, 3, 'B'); for (const x of [2, 9, 16]) D.rect(x, 4, 5, 4, 'B'); },
  // the north's mastery tomes (CG4): each its own picture
  rimewall: D => { D.poly([[2, 22], [3, 8], [6, 4], [9, 7], [12, 2], [15, 6], [18, 3], [21, 8], [22, 22]], 'B'); for (const [x, y] of [[5, 10], [10, 6], [16, 8], [19, 12], [8, 15], [14, 13]]) D.line(x, y, x + 2, y + 4, 1, 'E'); D.rect(2, 20, 21, 2, 'O'); D.px(12, 4, 'Lw'); D.px(6, 7, 'Lw'); },
  snowvolley: D => { for (let i = 0; i < 5; i++){ const x = 4 + i*4, y = 4 + (i % 2)*3; D.line(x, y, x - 2, y + 12, 1, 'W'); D.poly([[x - 3, y + 13], [x - 1, y + 13], [x - 2, y + 16]], 'M'); } for (const [x, y] of [[3, 20], [9, 21], [15, 19], [20, 22], [12, 2], [21, 5]]) D.px(x, y, 'Lw'); },
  shardfall: D => { for (const [x, y, s] of [[6, 4, 3], [16, 3, 4], [11, 11, 3], [19, 12, 2]]){ D.poly([[x, y - s], [x + s*.6, y], [x, y + s*1.6], [x - s*.6, y]], 'B'); D.line(x + s, y - s*2, x + s*2.4, y - s*3.6, 1, 'E'); D.px(x, y, 'L'); } D.rect(3, 20, 18, 2, 'K'); D.disc(12, 20, 2, 'L'); },
  hearth: D => { D.rect(4, 15, 16, 7, 'O'); D.rect(6, 17, 12, 5, 'K'); D.poly([[8, 21], [10, 12], [12, 16], [14, 9], [16, 21]], 'B'); D.poly([[10, 21], [12, 15], [14, 21]], 'L'); for (const x of [5, 11, 17]) D.rect(x, 14, 3, 1, 'M'); },
  aurora: D => { for (let i = 0; i < 4; i++) for (let x = 2; x < 22; x++){ const y = 4 + i*3 + Math.sin(x*.5 + i)*2; D.px(x, y, i % 2 ? 'B' : 'E'); D.px(x, y + 1, 'B'); } D.poly([[9, 22], [12, 13], [15, 22]], 'G'); D.px(12, 15, 'Lw'); },
  bearclaw: D => { D.disc(12, 15, 7, 'F'); for (const [x, s] of [[6, -1], [10, 0], [14, 0], [18, 1]]){ D.poly([[x - 1, 9], [x + 1, 9], [x + s, 3]], 'O'); } for (const dx of [-3, 0, 3]) D.line(9 + dx, 12, 15 + dx, 20, 1, 'R'); D.px(8, 13, 'Lw'); },
  whiteout: D => { for (let i = 0; i < 9; i++){ const y = 3 + i*2, x0 = 2 + (i % 3)*2; D.line(x0, y, x0 + 16 - (i % 2)*4, y + 1, 1, i % 2 ? 'O' : 'B'); } D.poly([[9, 21], [12, 10], [15, 21]], 'K'); D.disc(12, 9, 2.2, 'K'); D.px(11, 9, 'Lw'); },
  ironcold: D => { D.ring(12, 12, 8, 2, 'M'); D.disc(12, 12, 5, 'B'); for (const a of [0, 1.6, 3.2, 4.7]) D.line(12 + Math.cos(a)*5, 12 + Math.sin(a)*5, 12 + Math.cos(a)*10, 12 + Math.sin(a)*10, 1, 'E'); D.px(10, 10, 'Lw'); D.px(12, 12, 'L'); },
  saga: D => { D.poly([[3, 6], [12, 8], [12, 22], [3, 20]], 'O'); D.poly([[21, 6], [12, 8], [12, 22], [21, 20]], 'O'); for (let y = 10; y < 19; y += 3){ D.line(5, y, 10, y + 1, 1, 'K'); D.line(14, y + 1, 19, y, 1, 'K'); } D.disc(12, 4, 2, 'G'); D.line(12, 6, 12, 22, 1, 'W'); D.px(11, 3, 'Lw'); },
  // the mythic deeds (CG2): each its own picture, never another's
  oldwall: D => { D.poly([[2, 21], [2, 9], [5, 6], [8, 9], [8, 6], [12, 3], [16, 6], [16, 9], [19, 6], [22, 9], [22, 21]], 'Ea'); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) D.rect(3 + c*5 + (r % 2 ? 2 : 0), 12 + r*3, 4, 2, 'M'); D.rect(10, 15, 4, 6, 'K'); D.disc(12, 7, 1.5, 'L'); },
  hollowarrow: D => { D.ring(15, 9, 6, 2, 'K'); D.disc(15, 9, 3.6, 'B'); D.line(2, 21, 21, 3, 1.4, 'W'); D.poly([[23, 1], [17, 3], [21, 7]], 'M'); D.line(2, 21, 1, 17, 1, 'E'); D.line(2, 21, 6, 22, 1, 'E'); D.px(15, 9, 'Lw'); },
  starbind: D => { D.ring(12, 12, 9, 1.4, 'B'); D.ring(12, 12, 5, 1, 'E'); for (let i = 0; i < 5; i++){ const a = -Math.PI/2 + i*Math.PI*2/5, b = a + Math.PI*4/5; D.line(12 + Math.cos(a)*9, 12 + Math.sin(a)*9, 12 + Math.cos(b)*9, 12 + Math.sin(b)*9, 1, 'O'); } D.disc(12, 12, 2, 'L'); },
  eldertree: D => { D.rect(10, 11, 4, 11, 'W'); for (const s of [-1, 1]){ D.line(12, 14, 12 + s*8, 9, 1.6, 'W'); D.line(12 + s*6, 10, 12 + s*9, 5, 1, 'O'); } for (const [x, y, r] of [[5, 7, 3.5], [19, 7, 3.5], [12, 4, 4.5]]) D.disc(x, y, r, 'Gn'); D.rect(4, 21, 17, 2, 'Ea'); D.px(12, 3, 'L'); },
  mythhammer: D => { D.line(5, 22, 13, 10, 2.4, 'W'); D.poly([[6, 4], [19, 2], [22, 9], [9, 11]], 'G'); D.line(7, 5, 19, 3, 1, 'Lw'); for (const [x, y] of [[3, 3], [21, 14], [16, 18]]) D.px(x, y, 'L'); D.disc(14, 6, 1.6, 'B'); },
  elderfang: D => { D.poly([[4, 3], [20, 3], [17, 7], [7, 7]], 'Ea'); D.poly([[7, 6], [11, 6], [9, 22]], 'O'); D.poly([[13, 6], [17, 6], [15, 22]], 'O'); D.line(10, 8, 9, 18, 1, 'R'); D.line(15, 8, 15, 18, 1, 'R'); },
  riftcloak: D => { D.poly([[12, 2], [18, 6], [21, 21], [3, 21], [6, 6]], 'K'); D.poly([[12, 6], [15, 9], [14, 21], [10, 21], [9, 9]], 'B'); D.disc(12, 7, 2.4, 'K'); for (const y of [10, 14, 18]) D.px(12, y, 'L'); },
  maw: D => { D.disc(12, 12, 9, 'K'); D.disc(12, 12, 6, 'B'); D.disc(12, 12, 3, 'K'); for (let i = 0; i < 10; i++){ const a = i/10*Math.PI*2; D.poly([[12 + Math.cos(a)*9, 12 + Math.sin(a)*9], [12 + Math.cos(a + .2)*7, 12 + Math.sin(a + .2)*7], [12 + Math.cos(a - .2)*7, 12 + Math.sin(a - .2)*7]], 'O'); } D.px(12, 12, 'Le'); },
  elderlyre: D => { D.line(5, 21, 4, 5, 2, 'O'); D.line(19, 21, 20, 5, 2, 'O'); D.line(4, 5, 1, 2, 1.4, 'O'); D.line(20, 5, 23, 2, 1.4, 'O'); D.rect(4, 19, 17, 3, 'W'); D.rect(5, 6, 15, 2, 'W'); for (let i = 0; i < 4; i++) D.line(8 + i*3, 8, 8 + i*3, 19, 1, 'B'); },
  wings: D => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) D.poly([[12, 8 + i], [12 + s*(11 - i*2), 3 + i*4], [12 + s*(9 - i*2), 7 + i*4]], 'B'); D.disc(12, 12, 3, 'L'); },
  wolf: D => { D.poly([[3, 12], [8, 8], [12, 2], [14, 7], [20, 9], [22, 13], [17, 15], [13, 20], [8, 18]], 'B'); D.px(15, 10, 'L'); D.poly([[20, 12], [22, 13], [20, 14]], 'K'); },
  x: D => { D.line(4, 4, 20, 20, 3, 'B'); D.line(20, 4, 4, 20, 3, 'B'); D.disc(12, 12, 2, 'L'); }
};
/* the second motif: smaller, at a corner or behind (each small) */
const SECOND = {
  arc: D => D.ring(12, 12, 11, 1.4, 'E', Math.PI*1.1, Math.PI*1.7),
  arrow: D => { D.line(14, 22, 22, 14, 1, 'W'); D.poly([[23, 13], [19, 13], [23, 17]], 'M'); },
  arrows: D => { for (const x of [16, 19, 22]) { D.line(x, 14, x, 22, 1, 'W'); D.px(x, 22, 'M'); } },
  axes: D => { D.line(16, 22, 22, 16, 1.2, 'W'); D.line(22, 22, 16, 16, 1.2, 'W'); },
  back: D => { D.line(1, 12, 6, 12, 1, 'E'); D.line(1, 9, 4, 9, 1, 'E'); D.line(1, 15, 4, 15, 1, 'E'); },
  blur: D => { for (const x of [1, 3]) D.line(x, 6, x, 18, 1, 'E'); },
  bolt: D => { D.poly([[20, 12], [16, 18], [19, 18], [17, 23], [22, 16], [19, 16], [21, 12]], 'L'); },
  chevrons: D => { for (const y of [16, 20]){ D.line(15, y + 2, 18, y - 1, 1, 'G'); D.line(18, y - 1, 21, y + 2, 1, 'G'); } },
  cloud: D => { D.disc(5, 4, 3, 'K'); D.disc(9, 3, 3.4, 'K'); D.disc(13, 4, 2.6, 'K'); },
  crack: D => { D.line(18, 13, 16, 17, 1, 'K'); D.line(16, 17, 19, 20, 1, 'K'); D.line(19, 20, 17, 23, 1, 'K'); },
  cross: D => { D.rect(18, 14, 2, 8, 'G'); D.rect(16, 16, 6, 2, 'G'); },
  crosshair: D => { D.ring(19, 19, 4, 1, 'R'); D.px(19, 19, 'R'); },
  crown: D => { D.rect(15, 4, 8, 3, 'G'); for (const x of [15, 18, 21]) D.px(x, 2, 'G'), D.px(x, 3, 'G'); },
  dagger: D => { D.line(15, 22, 22, 15, 1.4, 'M'); D.line(15, 19, 18, 22, 1, 'G'); },
  drop: D => { D.poly([[19, 14], [22, 19], [19, 22], [16, 19]], 'R'); },
  drops: D => { for (const [x, y] of [[17, 17], [20, 20], [16, 21]]) { D.px(x, y, 'R'); D.px(x, y + 1, 'R'); } },
  eye: D => { D.poly([[14, 19], [18, 16], [22, 19], [18, 22]], 'O'); D.px(18, 19, 'K'); },
  fan: D => { for (let i = 0; i < 3; i++) D.line(18, 22, 14 + i*4, 15, 1, 'M'); },
  feather: D => { D.line(22, 13, 16, 22, 1.6, 'O'); },
  figure: D => { D.disc(19, 15, 1.6, 'F'); D.rect(18, 17, 3, 5, 'E'); },
  flakes: D => { for (const [x, y] of [[18, 4], [21, 8], [17, 10]]) D.px(x, y, 'Le'); },
  flame: D => { D.poly([[19, 12], [22, 18], [19, 22], [16, 18]], 'L'); D.px(19, 19, 'Lw'); },
  flames: D => { for (const x of [3, 7]) D.poly([[x, 14], [x + 2, 20], [x - 2, 20]], 'L'); },
  fork: D => { D.line(16, 14, 22, 12, 1, 'L'); D.line(16, 14, 21, 19, 1, 'L'); },
  gate: D => D.ring(19, 19, 4, 1.4, 'Le'),
  ghost: D => { D.poly([[16, 12], [22, 12], [22, 22], [19, 20], [16, 22]], 'E'); D.px(18, 15, 'K'); D.px(20, 15, 'K'); },
  ground: D => D.rect(1, 21, 22, 2, 'E'),
  halo: D => D.ring(12, 3, 5, 1, 'G'),
  hands: D => { D.rect(15, 18, 7, 3, 'F'); D.rect(16, 16, 2, 2, 'F'); },
  hawk: D => { D.line(15, 5, 18, 7, 1, 'O'); D.line(21, 5, 18, 7, 1, 'O'); },
  heart: D => { D.px(17, 17, 'R'); D.px(19, 17, 'R'); D.rect(16, 18, 5, 2, 'R'); D.px(18, 20, 'R'); },
  hexshield: D => D.ring(19, 18, 4, 1.4, 'E'),
  horizon: D => D.rect(1, 20, 22, 3, 'E'),
  imp: D => { D.disc(19, 19, 3, 'R'); D.px(17, 15, 'O'); D.px(21, 15, 'O'); },
  leaf: D => D.poly([[16, 22], [17, 16], [22, 14], [20, 20]], 'Gn'),
  leaves: D => { for (const [x, y] of [[3, 4], [20, 6], [4, 19]]) D.rect(x, y, 2, 1, 'Gn'); },
  mask: D => D.rect(15, 15, 7, 3, 'K'),
  moon: D => { D.disc(19, 5, 3.5, 'Le'); D.disc(21, 4, 3, null); },
  mountain: D => D.poly([[1, 22], [6, 15], [10, 22]], 'E'),
  note: D => { D.disc(17, 20, 2, 'E'); D.rect(18, 13, 1, 7, 'E'); D.rect(19, 13, 3, 1, 'E'); },
  notes: D => { D.px(19, 4, 'E'); D.px(21, 7, 'E'); },
  pact: D => { D.line(16, 16, 22, 22, 1, 'R'); D.line(22, 16, 16, 22, 1, 'R'); },
  paw: D => { D.disc(19, 20, 2, 'W'); D.px(17, 16, 'W'); D.px(21, 16, 'W'); },
  plus: D => { D.rect(18, 14, 2, 8, 'Gn'); D.rect(15, 17, 8, 2, 'Gn'); },
  rage: D => { for (const [x, y] of [[3, 5], [20, 4], [21, 11]]) D.px(x, y, 'R'); },
  rays: D => { for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2; D.px(12 + Math.cos(a)*11, 12 + Math.sin(a)*11, 'L'); } },
  ring: D => D.ring(12, 20, 9, 1, 'E', Math.PI*.05, Math.PI*.95),
  rings: D => { D.ring(12, 12, 11, 1, 'E', Math.PI*1.6, Math.PI*1.9); D.ring(12, 12, 11, 1, 'E', Math.PI*.6, Math.PI*.9); },
  rivets: D => { for (const [x, y] of [[6, 5], [17, 5], [6, 11], [17, 11]]) D.px(x, y, 'M'); },
  rune: D => { D.poly([[19, 14], [22, 18], [19, 22], [16, 18]], 'K'); D.px(19, 18, 'L'); },
  scales: D => { D.rect(15, 15, 8, 1, 'G'); D.rect(18, 15, 1, 6, 'G'); D.px(15, 17, 'G'); D.px(22, 17, 'G'); },
  shards: D => { for (const [x, y] of [[18, 14], [21, 18], [16, 20]]) D.poly([[x, y - 2], [x + 1, y], [x, y + 2], [x - 1, y]], 'E'); },
  shield: D => D.poly([[16, 14], [22, 14], [22, 18], [19, 22], [16, 18]], 'M'),
  skull: D => { D.disc(19, 18, 3, 'O'); D.px(18, 18, 'K'); D.px(20, 18, 'K'); },
  slabs: D => { D.rect(3, 5, 3, 2, 'E'); D.rect(18, 3, 3, 2, 'E'); },
  smoke: D => { D.disc(4, 19, 3, 'K'); D.disc(7, 21, 2, 'K'); },
  souls: D => { for (const [x, y] of [[4, 5], [19, 4]]){ D.disc(x, y, 2, 'Le'); } },
  sparkle: D => { for (const [x, y] of [[20, 4], [3, 6]]){ D.px(x, y, 'Lw'); D.px(x - 1, y, 'L'); D.px(x + 1, y, 'L'); D.px(x, y - 1, 'L'); D.px(x, y + 1, 'L'); } },
  speed: D => { for (const y of [8, 12, 16]) D.line(1, y, 4, y, 1, 'E'); },
  spin: D => D.ring(12, 12, 11, 1, 'E', Math.PI*.1, Math.PI*.7),
  stars: D => { for (const [x, y] of [[4, 4], [20, 3], [21, 20]]){ D.px(x, y, 'Lw'); D.px(x - 1, y, 'Le'); D.px(x + 1, y, 'Le'); } },
  sun: D => { D.disc(19, 5, 3, 'L'); },
  sword: D => { D.line(16, 22, 22, 13, 1.2, 'M'); D.line(16, 18, 19, 21, 1, 'G'); },
  tendril: D => { for (let i = 0; i < 8; i++) D.px(16 + i, 22 - i + Math.round(Math.sin(i)*1.5), 'E'); },
  void: D => { D.disc(19, 19, 3, 'K'); D.ring(19, 19, 4, 1, 'Le'); },
  wave: D => { for (let i = 0; i < 20; i++) D.px(2 + i, 21 + Math.round(Math.sin(i*.8)), 'E'); },
  wind: D => { D.ring(18, 8, 4, 1, 'E', Math.PI, Math.PI*2.2); D.line(1, 14, 14, 14, 1, 'E'); },
  wings: D => { for (const s of [-1, 1]) D.poly([[12 + s*6, 10], [12 + s*11, 5], [12 + s*10, 12]], 'E'); }
};

/* the paladin's own pictures (iq-m5-370, the user: "Brann's icons are lame"): every paladin skill, his two paths' and their
   forms' each a scene of its own in steel, gold and light, drawn in place of the shared motif and its corner mark */
const PAL = {
  p_smite: D => { D.disc(12, 7, 6, 'L'); D.poly([[17, 2], [20, 4], [9, 16], [7, 14]], 'M'); D.line(18, 3, 9, 14, 1, 'Lw'); D.line(4, 13, 11, 20, 2, 'G'); D.line(5, 18, 2, 22, 2, 'W'); for (const [x, y] of [[3, 4], [21, 11], [14, 20]]) D.px(x, y, 'Lw'); },
  p_charge: D => { for (const y of [6, 11, 16]) D.line(1, y, 6, y, 1, 'E'); D.poly([[9, 3], [20, 3], [20, 14], [14.5, 21], [9, 14]], 'M'); D.poly([[11, 5], [18, 5], [18, 13], [14.5, 18], [11, 13]], 'B'); D.rect(14, 6, 1, 10, 'G'); D.rect(12, 9, 5, 1, 'G'); D.px(10, 4, 'Lw'); },
  p_light: D => { D.disc(12, 7, 5, 'L'); D.px(12, 6, 'Lw'); D.rect(6, 13, 12, 3, 'F'); D.poly([[4, 15], [8, 13], [8, 18], [4, 20]], 'F'); D.poly([[20, 15], [16, 13], [16, 18], [20, 20]], 'F'); D.rect(5, 19, 14, 3, 'B'); for (let i = 0; i < 5; i++){ const a = Math.PI + (i + .5)/5*Math.PI; D.px(12 + Math.cos(a)*8, 7 + Math.sin(a)*8, 'Le'); } },
  p_radiant: D => { D.ring(12, 14, 10, 3, 'B', Math.PI*1.05, Math.PI*1.95); D.ring(12, 14, 7, 1, 'L', Math.PI*1.1, Math.PI*1.9); D.poly([[19, 4], [21, 6], [11, 16], [9, 14]], 'M'); D.line(19, 5, 11, 14, 1, 'Lw'); D.line(7, 13, 12, 18, 2, 'G'); D.line(8, 18, 5, 21, 2, 'W'); },
  p_storm: D => { for (let i = 0; i < 3; i++) D.ring(12, 12, 10 - i*3, 1.4, i % 2 ? 'E' : 'B', i*1.2, i*1.2 + Math.PI*1.3); for (let i = 0; i < 4; i++){ const a = i*Math.PI/2 + .4; D.line(12 + Math.cos(a)*3, 12 + Math.sin(a)*3, 12 + Math.cos(a)*9, 12 + Math.sin(a)*9, 1.2, 'M'); } D.disc(12, 12, 2, 'L'); D.px(12, 12, 'Lw'); },
  p_consec: D => { D.poly([[1, 18], [12, 13], [23, 18], [12, 23]], 'O'); D.poly([[4, 18], [12, 15], [20, 18], [12, 21]], 'B'); D.rect(11, 3, 2, 14, 'G'); D.rect(7, 7, 10, 2, 'G'); D.px(11, 4, 'Lw'); for (const [x, y] of [[5, 12], [19, 11], [8, 9], [16, 6]]) D.px(x, y, 'L'); D.disc(12, 18, 1.6, 'L'); },
  p_hammer: D => { D.disc(9, 9, 7, 'L'); D.line(4, 22, 13, 11, 2.2, 'W'); D.poly([[9, 4], [20, 2], [22, 9], [11, 11]], 'G'); D.line(10, 5, 20, 3, 1, 'Lw'); D.rect(14, 4, 3, 5, 'B'); for (const [x, y] of [[21, 15], [18, 19], [3, 4]]) D.px(x, y, 'Le'); },
  p_lay: D => { D.rect(3, 19, 18, 3, 'O'); D.poly([[6, 19], [9, 16], [17, 16], [19, 19]], 'K'); for (const s of [-1, 1]) D.poly([[12 + s, 5], [12 + s*6, 8], [12 + s*6, 14], [12 + s, 13]], 'F'); D.disc(12, 14, 2.4, 'L'); D.px(12, 14, 'Lw'); for (const [x, y] of [[12, 2], [5, 4], [19, 4]]) D.px(x, y, 'L'); },
  p_shield: D => { D.ring(12, 12, 11, 1.4, 'L'); D.poly([[6, 4], [18, 4], [18, 12], [12, 20], [6, 12]], 'G'); D.poly([[8, 6], [16, 6], [16, 12], [12, 17], [8, 12]], 'O'); D.rect(11, 7, 2, 8, 'B'); D.rect(9, 9, 6, 2, 'B'); D.px(7, 5, 'Lw'); },
  p_avenger: D => { D.ring(12, 13, 9, 1, 'E', Math.PI*.9, Math.PI*1.9); D.disc(7, 15, 5.5, 'M'); D.disc(7, 15, 3.5, 'G'); D.disc(7, 15, 1.4, 'B'); for (const [x, y] of [[17, 6], [20, 13]]){ D.disc(x, y, 2, 'L'); D.px(x, y, 'Lw'); } D.px(5, 12, 'Lw'); },
  p_aurora: D => { for (let i = 0; i < 3; i++) for (let x = 1; x < 23; x++){ const y = 3 + i*3 + Math.round(Math.sin(x*.45 + i*1.3)*1.6); D.px(x, y, i === 1 ? 'Gn' : 'E'); D.px(x, y + 1, 'Gn'); } D.rect(11, 11, 2, 11, 'L'); D.poly([[7, 22], [12, 18], [17, 22]], 'G'); D.px(12, 12, 'Lw'); },
  p_wings: D => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) D.poly([[12 + s*2, 9 + i*2], [12 + s*(11 - i), 2 + i*4], [12 + s*(10 - i*2), 7 + i*4]], i % 2 ? 'G' : 'O'); D.disc(12, 11, 3, 'M'); D.rect(10, 14, 4, 7, 'M'); D.ring(12, 5, 3, 1, 'L'); },
  p_bulwark: D => { D.rect(3, 4, 18, 16, 'M'); D.rect(5, 6, 14, 12, 'B'); D.poly([[3, 20], [21, 20], [12, 23]], 'M'); D.disc(12, 12, 4, 'G'); D.disc(12, 12, 2, 'L'); for (const [x, y] of [[5, 6], [18, 6], [5, 17], [18, 17]]) D.px(x, y, 'G'); D.px(4, 5, 'Lw'); },
  p_hammers: D => { for (const [x, y] of [[5, 6], [12, 3], [18, 8]]){ D.line(x + 3, y - 3, x + 1, y + 1, 1, 'L'); D.rect(x - 2, y + 1, 6, 3, 'G'); D.rect(x, y + 4, 2, 4, 'W'); } D.rect(1, 20, 22, 2, 'O'); for (const x of [5, 12, 18]) D.disc(x, 19, 1.6, 'L'); },
  p_sacred: D => { D.disc(8, 9, 4.5, 'R'); D.disc(15, 9, 4.5, 'R'); D.poly([[4, 11], [20, 11], [12, 20]], 'R'); D.poly([[16, 1], [18, 1], [18, 15], [16, 15]], 'M'); D.rect(13, 15, 8, 2, 'G'); D.rect(16, 17, 2, 4, 'W'); D.px(7, 7, 'Lw'); },
  p_verdict: D => { D.rect(11, 3, 2, 16, 'G'); D.rect(3, 4, 18, 2, 'G'); for (const x of [5, 19]){ D.line(x, 6, x - 3, 11, 1, 'G'); D.line(x, 6, x + 3, 11, 1, 'G'); D.rect(x - 4, 11, 9, 2, 'G'); } D.poly([[2, 13], [8, 11], [8, 13]], 'R'); D.rect(7, 19, 10, 3, 'K'); D.poly([[12, 7], [14, 12], [12, 19], [10, 12]], 'M'); D.px(12, 9, 'Lw'); },
  p_sunlance: D => { D.disc(5, 18, 4, 'L'); D.line(4, 19, 21, 3, 2.4, 'B'); D.line(5, 18, 21, 3, 1, 'Lw'); D.poly([[23, 0], [17, 3], [21, 7]], 'G'); for (const [x, y] of [[9, 9], [16, 15], [20, 11]]) D.px(x, y, 'L'); },
  p_mythbane: D => { D.ring(12, 12, 11, 1, 'Le'); D.line(5, 22, 13, 10, 2.4, 'W'); D.poly([[6, 4], [19, 2], [22, 9], [9, 11]], 'G'); D.poly([[12, 4], [15, 3], [16, 9], [13, 10]], 'B'); D.line(14, 3, 16, 9, 1, 'K'); D.px(8, 5, 'Lw'); },
  p_avatar: D => { for (let i = 0; i < 12; i++){ const a = i/12*Math.PI*2; D.line(12 + Math.cos(a)*7, 11 + Math.sin(a)*7, 12 + Math.cos(a)*11, 11 + Math.sin(a)*11, 1.2, i % 2 ? 'E' : 'L'); } D.poly([[6, 21], [6, 11], [9, 6], [15, 6], [18, 11], [18, 21]], 'G'); D.rect(6, 12, 12, 2, 'K'); D.rect(11, 14, 2, 6, 'K'); D.px(8, 8, 'Lw'); },
  p_interv: D => { D.rect(1, 19, 22, 3, 'O'); for (const x of [4, 12, 20]){ D.disc(x, 12, 2, 'F'); D.rect(x - 1, 14, 3, 5, 'B'); D.line(x, 1, x, 9, 1, 'L'); } D.ring(12, 4, 3, 1, 'G'); },
  s_brand: D => { D.disc(12, 12, 6, 'G'); for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2; D.poly([[12 + Math.cos(a - .2)*7, 12 + Math.sin(a - .2)*7], [12 + Math.cos(a)*11, 12 + Math.sin(a)*11], [12 + Math.cos(a + .2)*7, 12 + Math.sin(a + .2)*7]], 'R'); } D.rect(11, 8, 2, 8, 'K'); D.rect(9, 10, 6, 2, 'K'); D.px(10, 9, 'L'); },
  s_judge: D => { D.ring(12, 15, 8, 2, 'R'); D.disc(12, 15, 4, 'L'); D.poly([[11, 1], [13, 1], [13, 12], [11, 12]], 'M'); D.line(12, 2, 12, 11, 1, 'Lw'); D.rect(8, 12, 8, 2, 'G'); for (const [x, y] of [[3, 8], [21, 9], [4, 20], [20, 21]]) D.px(x, y, 'Le'); },
  s_wrath: D => { D.poly([[2, 2], [22, 2], [20, 6], [4, 6]], 'K'); for (const x of [6, 12, 18]){ D.rect(x - 1, 6, 3, 14, 'L'); D.px(x, 7, 'Lw'); D.disc(x, 20, 2.4, 'R'); } D.rect(1, 21, 22, 2, 'O'); },
  s_mend: D => { D.poly([[5, 3], [19, 3], [19, 12], [12, 21], [5, 12]], 'M'); D.poly([[7, 5], [17, 5], [17, 12], [12, 18], [7, 12]], 'R'); D.poly([[12, 6], [15, 11], [12, 16], [9, 11]], 'L'); D.px(12, 11, 'Lw'); for (const [x, y] of [[2, 14], [21, 15], [3, 20], [20, 21]]) D.px(x, y, 'Le'); },
  s_bless: D => { D.ring(12, 13, 10, 2, 'B', Math.PI, Math.PI*2); for (const x of [5, 12, 19]){ D.disc(x, 15, 2, 'F'); D.rect(x - 1, 17, 3, 4, 'O'); } D.poly([[10, 2], [14, 2], [16, 6], [12, 9], [8, 6]], 'G'); D.rect(1, 21, 22, 2, 'O'); },
  s_dawn: D => { D.disc(12, 18, 8, 'L'); D.rect(1, 18, 22, 5, 'E'); for (let i = 0; i < 7; i++){ const a = Math.PI + (i + .5)/7*Math.PI; D.line(12 + Math.cos(a)*10, 18 + Math.sin(a)*10, 12 + Math.cos(a)*12, 18 + Math.sin(a)*12, 1, 'G'); } D.disc(12, 9, 2, 'F'); D.rect(11, 11, 3, 7, 'O'); D.line(9, 12, 7, 9, 1, 'O'); D.line(15, 12, 17, 9, 1, 'O'); },
  cr_judgement: D => { D.ring(12, 12, 11, 1, 'G'); D.poly([[11, 1], [13, 1], [13, 15], [11, 15]], 'M'); D.line(12, 2, 12, 14, 1, 'Lw'); D.rect(5, 15, 14, 2, 'G'); D.rect(11, 17, 2, 5, 'W'); D.poly([[2, 6], [9, 3], [9, 9]], 'R'); D.poly([[22, 6], [15, 3], [15, 9]], 'R'); D.px(12, 22, 'L'); },
  cr_noon: D => { D.disc(12, 7, 5, 'L'); D.px(11, 6, 'Lw'); for (let i = 0; i < 8; i++){ const a = i/8*Math.PI*2; D.line(12 + Math.cos(a)*6, 7 + Math.sin(a)*6, 12 + Math.cos(a)*8, 7 + Math.sin(a)*8, 1, 'G'); } D.rect(1, 20, 22, 2, 'O'); for (const x of [4, 12, 20]) D.line(x, 13, x, 19, 1.4, 'B'); }
};
/* the picture of one skill: RGBA numbers, 24 x 24 (null when the skill has no look) */
const PIX = new Map();
export function iconPixels(id){
  if (PIX.has(id)) return PIX.get(id); const L = SPELLS[id]; if (!L) return null; const [main, second, elk, acc] = L[2];
  const B = (ELEM[elk] || ELEM.steel).ramp, E = (ELEM[acc] || ELEM[{fire: 'dawn', frost: 'storm', storm: 'frost', holy: 'dawn', arcane: 'void', shadow: 'arcane', fel: 'poison', blood: 'fire', poison: 'nature', nature: 'poison', steel: 'frost', earth: 'fire', wind: 'frost', song: 'holy', void: 'arcane', moon: 'frost', spirit: 'moon', soul: 'frost', dawn: 'holy'}[elk]] || ELEM.holy).ramp;
  const D = painter(B, E), behind = /^(rays|rings|wings|halo)$/.test(second), set0 = D.disc; D.disc = (x, y, r, k) => k === null ? clearDisc(D, x, y, r) : set0(x, y, r, k === 'MAT_EARTH' ? 'Ea' : k);
  const P0 = D.poly; D.poly = (p, k) => P0(p, k === 'MAT_EARTH' ? 'Ea' : k); const R0 = D.rect; D.rect = (x, y, w, h, k) => R0(x, y, w, h, k === 'MAT_EARTH' ? 'Ea' : k);
  const own = PAL[id];
  if (!own && SECOND[second] && behind) SECOND[second](D);      // behind the motif: rays, rings, wings, a halo
  (own || MAIN[main] || MAIN.orb)(D);
  if (!own && SECOND[second] && !behind) SECOND[second](D);      // in front, at a corner
  const out = new Uint8ClampedArray(N*N*4), at = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? null : D.m[y*N + x];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const R = at(x, y); if (!R) continue;
    // light from the upper left: a lit edge, a shaded edge, the lower right of a mass in shade
    let t = 1; const ul = at(x - 1, y - 1), dr = at(x + 1, y + 1), u2 = at(x, y - 1), l2 = at(x - 1, y), d2 = at(x, y + 1), r2 = at(x + 1, y);
    let dUL = 0, dDR = 0; while (dUL < 7 && at(x - dUL - 1, y - dUL - 1) === R) dUL++; while (dDR < 7 && at(x + dDR + 1, y + dDR + 1) === R) dDR++;
    if (dDR + 1 < dUL) t = 2;      // the half of a mass turned from the light: a plane in shade (banded, never a gradient)
    if (u2 !== R || l2 !== R || ul !== R) t = 0; if (d2 !== R || r2 !== R) t = Math.max(t, 2); if (!dr && !d2) t = 3;
    const c = hexRgb(R[t]), i = (y*N + x)*4; out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 255; }
  // the coloured outline: an empty pixel touching a filled one takes that one's darkest tone
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ if (at(x, y) || D.glow[y*N + x]) continue; let R = null; for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]){ const q = at(x + dx, y + dy); if (q){ R = q; break; } }
    if (!R) continue; const c = hexRgb(R[4]), i = (y*N + x)*4; out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 255; }
  // glows last: no outline, a soft halo round them
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const gc = D.glow[y*N + x]; if (!gc) continue; const c = hexRgb(gc), i = (y*N + x)*4; out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 255;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]){ const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; const j = (yy*N + xx)*4; if (out[j + 3] === 0){ out[j] = c[0]; out[j + 1] = c[1]; out[j + 2] = c[2]; out[j + 3] = 90; } } }
  // the friend's sign: a gold chevron rising in the top right corner
  const kind = (skillOf(id) || {}).kind; if (FRIEND_KINDS.has(kind)) for (const [x, y] of [[19, 3], [20, 2], [21, 1], [22, 2], [23, 3], [20, 3], [22, 3]]){ const i = (y*N + x)*4, gc = hexRgb(y === 1 || (x !== 20 && x !== 22) ? '255,226,138' : '208,140,54'); out[i] = gc[0]; out[i + 1] = gc[1]; out[i + 2] = gc[2]; out[i + 3] = 255; }
  // a higher form's mark (iq-m5-319): its carried skill a lilac diamond in the top left, its always-on skill a lilac ring
  // in the bottom left (the path's colour, view/calling.js PATH_COL)
  if (FORM_SKILLS[id] && FORM_SKILLS[id].crown){ for (const [x, y] of [[1, 3], [1, 2], [2, 3], [3, 3], [3, 1], [3, 2], [4, 3], [5, 3], [5, 2], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4]]){ const i = (y*N + x)*4, c = hexRgb(y < 3 ? '255,240,170' : '226,176,64'); out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 255; } }      /* Ascension V's crown: a gold crown in the top left (R9) */
  else if (FORM_SKILLS[id] || FORM_ON[id]){ const pts = FORM_SKILLS[id] ? [[2, 1], [1, 2], [2, 2], [3, 2], [2, 3]] : [[1, 20], [2, 19], [3, 20], [2, 21], [1, 21], [3, 21], [2, 22]];
    for (const [x, y] of pts){ const i = (y*N + x)*4, c = hexRgb(x === 2 && (y === 2 || y === 20) ? '255,236,255' : '232,192,255'); out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = 255; } }
  PIX.set(id, out); return out;
}
function clearDisc(D, cx, cy, r){ for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if (x >= 0 && y >= 0 && x < N && y < N && (x + .5 - cx)**2 + (y + .5 - cy)**2 <= r*r){ D.m[y*N + x] = null; D.glow[y*N + x] = null; } }
export const hasIcon = id => !!SPELLS[id];
/* paint the icon with its top-left at (x, y), each of its 24 pixels s/2 screen pixels (s as the old 12-pixel icons took) */
const CV = new Map();
export function drawIcon(g, id, x, y, s){
  const k = (s || 2)/2, key = id + '|' + k; let cv = CV.get(key);
  if (!cv){ const P = iconPixels(id); if (!P) return false; const c0 = document.createElement('canvas'); c0.width = c0.height = N; c0.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(P), N, N), 0, 0);
    cv = document.createElement('canvas'); cv.width = cv.height = Math.round(N*k); const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(c0, 0, 0, cv.width, cv.height); CV.set(key, cv); }
  g.drawImage(cv, Math.round(x), Math.round(y)); return true;
}
