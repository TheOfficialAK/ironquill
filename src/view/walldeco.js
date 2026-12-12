/* The Guild Quarter's wall pieces (iq-m5-073; the user, 2 Nov: "ensure all the rooms have nicely drawn and detailed inner
   furniture and assets on the walls and floor ... only the front wall should be lowered, and the back 2 walls be opaque
   ... so we can have nice wall decorations"). Drawn by hand in canvas, by the pixel-world-design rules: each piece is
   painted once face-on (named ramps of four or five hue-shifted tones, light from the upper left, a coloured outline,
   seams between parts, a soft cast shadow on the wall below and to the right), cached, then laid on its wall face a
   pixel column at a time on the 2:1 slope, so it sits flat on the stone like the wall's own sprite (no sheared blur).

   A piece hangs on a back wall of a guild building (sim/hallgrid.js hangs them, by room and tier: dc {c, r, face 'L' the
   north wall's inside or 'R' the west wall's, type 'wd_*', k 'wd', v its look, span 1 or 2 cells}). The face is 16 px a
   cell wide and the wall 44 px high (view/world.js WALL: about a man and a half, src/world/rules.js WALL_SCALE holds each
   piece's height and hang to a person). The guild's colours and arms (sim/livery.js) come from setArms (view/hallmap.js).
   Cosmetic only: nothing here reaches the sim. */
import { cloth } from './bannerart.js';

const WALL = 44, FACE = 16;
/* the ramps, lightest first (hue-shifted: warm lights, cool darks, never black) */
const R = {
  oak: ['#d2a066', '#a8743e', '#7a522c', '#4e3420', '#30201a'], dark: ['#8a6440', '#644428', '#44301e', '#2c1e18'],
  iron: ['#b4b8c6', '#868a9c', '#5c6072', '#3a3c4c', '#24242e'], steel: ['#eef2f8', '#bcc4d4', '#8a92a8', '#5c6278', '#383c4e'],
  gold: ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14'], parch: ['#f6eccc', '#e2ce9e', '#bea272', '#8c724a', '#5c4632'],
  glass: ['#e2f2fa', '#a8d0ea', '#6e9cc6', '#44628e', '#2a3a5e'], lead: ['#6a6a7a', '#4a4a5a', '#30303e'],
  leather: ['#c08a5a', '#946240', '#6a422a', '#44281c'], cream: ['#fbf4e0', '#e8dcbc', '#c4b490', '#8e7c60'],
  red: ['#f08070', '#c84c44', '#94302e', '#5e1c22'], green: ['#9cd078', '#5e9c4a', '#3a6e38', '#22442a'], blue: ['#9cc0ec', '#5a84c8', '#3a5a98', '#26365e'],
  clay: ['#e8a878', '#c47a4e', '#8e5034', '#5a3024'], herb: ['#b8d47a', '#7ea24e', '#52763a', '#304a2a'], sky: ['#cfe8f6', '#9cc8e8', '#78a8d4'], night: ['#3a4a78', '#26325a', '#1a2040'],
  stone: ['#d6d0d8', '#aaa4b0', '#7e7888', '#56505e'], wax: ['#fff6dc', '#f0e2b8', '#c8b48a'], fire: ['#fff6b0', '#ffd24a', '#ff9a2a', '#e0601e']};
const SHADOW = 'rgba(20,16,34,.42)';
/* the common rooms' beams by country (lightest first): oak, pine, a port's tarred oak, the fen's grey willow, soot-black */
const BEAM = [['#9a6e44', '#74502e', '#5a3c22', '#3a2616'], ['#d8b07a', '#b48a56', '#8e6a3e', '#644626'], ['#5e4a3e', '#44362e', '#322822', '#201a18'], ['#a49c8a', '#847c6c', '#665e52', '#46403a'], ['#3e3634', '#2a2424', '#1e1a1a', '#121010']];
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
let ARMS = {design: {div: 'plain', em: 'quill'}, cols: ['#1e2a5a', '#e8b04a'], key: ''};
/* the guild's own colours and arms for its shields, banners and tapestries (view/hallmap.js closeUp) */
let NIGHT = false;
/* the hour's dark through the windows (view/hallmap.js sync) */
export function setNight(n){ NIGHT = !!n; }
/* the banners taken in raids (iq-m5-276, the M6 design's addition 27): each [cols, charge], hung in the great hall */
let TAKEN = [], TAKEN_KEY = '';
/* Ascension's own (R9): each Ascended hero's banner in the great hall from VII, their likeness in the hall of heroes from
   X; each [calling colour, path colour, emblem, skin, hair, rank], set by the hall's view (view/hallmap.js) */
let ASCW = [], ASCW_KEY = '';
export function setAscWall(list){ ASCW = list || []; ASCW_KEY = ASCW.map(a => a.join(',')).join('|'); }
export const ascWallCount = () => ASCW.length;
const ASC_DEF = ['#e8b04a', '#5a3a2a', 'star', null, null, 7, 'knight'];
/* five tones of a colour, lightest first (as the palette R): the folds and planes of an Ascended hero's cloth */
const tones = c => { const n = parseInt(String(c).slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, f = (k, a) => Math.max(0, Math.min(255, Math.round(k < 1 ? a*k : a + (255 - a)*(k - 1))));
  return [1.45, 1.15, 1, .72, .45].map(k => `rgb(${f(k, r)},${f(k, g)},${f(k*(k < 1 ? 1.08 : 1), b)})`); };
export function setTaken(list){ TAKEN = (list || []).map(b => [b.cols || ['#444444', '#cccccc'], b.charge || 'none']); TAKEN_KEY = TAKEN.map(b => b[0].join('') + b[1]).join('|'); }
export function setArms(design, cols){ const key = (design ? design.div + '/' + design.em : '') + ':' + (cols || []).join(''); if (key === ARMS.key) return; ARMS = {design: design || ARMS.design, cols: cols || ARMS.cols, key}; }

/* a little painter over a face-on canvas: p one pixel, r a rect, then an outline traced round everything painted in the
   colour of the part beneath (each part's own deepest tone) */
function painter(w, h){ const cv = mk(w, h), c = cv.getContext('2d'), own = new Array(w*h).fill(null);
  const p = (x, y, col, line) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h || !col) return; c.fillStyle = col; c.fillRect(x, y, 1, 1); if (line) own[y*w + x] = line; };
  const r = (x, y, ww, hh, col, line) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) p(x + i, y + j, col, line); };
  const ring = (x0, y0, ww, hh, ramp, line) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++){ const edge = i === 0 || j === 0 ? 0 : i === ww - 1 || j === hh - 1 ? 2 : 1; p(x0 + i, y0 + j, ramp[edge], line || ramp[ramp.length - 1]); } };
  const line = (x0, y0, x1, y1, col, ln) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let k = 0; k <= n; k++) p(Math.round(x0 + (x1 - x0)*k/n), Math.round(y0 + (y1 - y0)*k/n), col, ln); };
  /* the selective coloured outline: each empty pixel touching a painted one takes that part's line colour (lighter on top) */
  const outline = () => { const im = c.getImageData(0, 0, w, h), u = im.data, add = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ if (u[(y*w + x)*4 + 3]) continue; let ln = null;
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]){ const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; if (u[(Y*w + X)*4 + 3] && own[Y*w + X]){ ln = own[Y*w + X]; break; } }
      if (ln) add.push([x, y, ln]); }
    for (const [x, y, ln] of add){ c.fillStyle = ln; c.fillRect(x, y, 1, 1); } };
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && c.getImageData(x, y, 1, 1).data[3] > 0;
  return {cv, c, p, r, ring, line, outline, at, w, h}; }

/* the pieces: each draws on a face-on canvas 16*span wide and WALL high (the floor at its foot); v its look */
const PIECES = {
  // the guild's shield on a nail, its arms painted on a heater shield
  wd_shield: {span: 1, hang: [9, 24], draw(P, v){ const S = cloth(ARMS.design, ARMS.cols, 9, 11, 'hang'); P.c.drawImage(S, 3, 10); P.p(7, 9, R.iron[3]); P.p(8, 9, R.iron[3]); } },
  // a shield before two crossed swords
  wd_arms: {span: 1, hang: [5, 30], draw(P, v){ const sw = (x0, y0, x1, y1) => { P.line(x0, y0, x1, y1, R.steel[1], R.steel[4]); P.line(x0 + 1, y0, x1 + 1, y1, R.steel[2], R.steel[4]);
      const hx = x1 + (x1 > x0 ? 1 : -1), hy = y1 + 1; P.r(hx - 1, hy, 3, 1, R.gold[2], R.gold[4]); P.p(hx, hy + 1, R.leather[1], R.leather[3]); P.p(hx, hy + 2, R.leather[2], R.leather[3]); P.p(hx, hy + 3, R.gold[1], R.gold[4]); };
    sw(13, 5, 3, 25); sw(2, 5, 12, 25); P.outline(); const S = cloth(ARMS.design, ARMS.cols, 9, 11, 'hang'); P.c.drawImage(S, 3, 11); } },
  // the guild's banner hanging from its rod: a swallowtail in its colours and arms, gold finials
  wd_banner: {span: 1, hang: [4, 32], draw(P, v){ P.r(1, 4, 14, 1, R.oak[1], R.oak[3]); P.p(0, 4, R.gold[1], R.gold[4]); P.p(15, 4, R.gold[1], R.gold[4]); P.p(4, 3, R.iron[2]); P.p(11, 3, R.iron[2]); P.outline();
    const S = cloth(ARMS.design, ARMS.cols, 10, 24, v % 2 ? 'hang' : 'tail'); P.c.drawImage(S, 2, 5); P.r(4, 5, 1, 1, R.gold[2]); P.r(10, 5, 1, 1, R.gold[2]); } },
  // a rival's banner taken in a raid (iq-m5-276): hung from a spear shaft in the great hall, torn at its tails and
  // scorched at a corner, the rival's colours and charge
  wd_taken: {span: 1, hang: [3, 33], draw(P, v){ const B = TAKEN[v | 0] || [['#5a3a2a', '#c8b080'], 'none'];
    P.line(0, 4, 15, 3, R.oak[1], R.oak[3]); P.p(15, 3, R.steel[1], R.steel[4]); P.p(14, 2, R.steel[2], R.steel[4]); P.outline();      // the spear it hangs from
    const S = cloth({div: 'plain', em: B[1]}, B[0], 10, 24, 'tail'); P.c.drawImage(S, 3, 5);
    P.c.clearRect(6, 26, 2, 3); P.c.clearRect(10, 24, 1, 5); P.c.clearRect(3, 27, 1, 2);      // torn
    for (const [x, y] of [[11, 6], [12, 6], [12, 7], [11, 8], [12, 9]]) P.p(x, y, 'rgba(30,20,18,.55)');      // a scorch at its corner
    P.p(4, 5, R.iron[2]); P.p(11, 5, R.iron[2]); } },
  // a tapestry two cells long on its rod: a border, a woven hunt (a stag, a hound, trees) or the guild's arms between knots
  wd_tapestry: {span: 2, hang: [5, 30], draw(P, v){ const [A, B] = ARMS.cols, W = 28, H = 22, x0 = 2, y0 = 6, k = v % 3;
    P.r(x0 - 1, y0 - 1, W + 2, 1, R.oak[1], R.oak[3]); P.p(x0 - 2, y0 - 1, R.gold[1], R.gold[4]); P.p(x0 + W, y0 - 1, R.gold[1], R.gold[4]);
    const field = k === 1 ? R.green : k === 2 ? R.blue : R.red;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const bord = x < 2 || y < 2 || x >= W - 2 || y >= H - 2, weft = (x + y) % 4 === 0;
      P.p(x0 + x, y0 + y, bord ? ((x + y) % 2 ? R.gold[2] : R.gold[3]) : weft ? field[2] : field[1], field[3]); }
    for (let x = 1; x < W; x += 3) P.p(x0 + x, y0 + H, R.gold[2], R.gold[4]);      // the fringe
    if (k === 0){ // a stag among trees, a hound after it
      for (const tx of [5, 22]){ P.r(x0 + tx, y0 + 12, 1, 6, R.dark[1]); P.r(x0 + tx - 2, y0 + 6, 5, 6, R.green[2]); P.r(x0 + tx - 1, y0 + 5, 3, 1, R.green[1]); P.p(x0 + tx - 2, y0 + 7, R.green[1]); }
      const sx = x0 + 11, sy = y0 + 11; P.r(sx, sy, 6, 3, R.cream[1]); P.r(sx, sy + 3, 1, 4, R.cream[2]); P.r(sx + 5, sy + 3, 1, 4, R.cream[2]); P.r(sx + 6, sy - 2, 2, 3, R.cream[1]); P.p(sx + 6, sy - 4, R.gold[2]); P.p(sx + 8, sy - 4, R.gold[2]); P.p(sx + 7, sy - 3, R.gold[2]);
      P.r(sx - 6, sy + 3, 4, 2, R.dark[0]); P.p(sx - 7, sy + 2, R.dark[0]); P.r(sx - 6, sy + 5, 1, 2, R.dark[1]); P.r(sx - 3, sy + 5, 1, 2, R.dark[1]); }
    else { const S = cloth(ARMS.design, [A, B], 9, 11, 'hang'); P.c.drawImage(S, x0 + 9, y0 + 4); for (const xx of [4, 22]){ P.r(x0 + xx, y0 + 6, 2, 2, R.gold[1]); P.r(x0 + xx, y0 + 12, 2, 2, R.gold[1]); } } } },
  /* a room's finishing touches past tier V (iq-m5-341, sim/livery.js FINISH), each drawn by hand for its own wall:
     a great arras three panels long, woven in the guild's colours round its arms, the Company on the march at its foot */
  wd_arras: {span: 3, hang: [3, 32], draw(P, v){ const [A, B] = ARMS.cols, W = 44, H = 27, x0 = 2, y0 = 4, hx = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
    const sh = (c, k) => { const [r, g, b] = hx(c); const f = x => Math.max(0, Math.min(255, Math.round(x))); return `rgb(${f(r*k)},${f(g*k)},${f(b*k)})`; };
    P.r(x0 - 2, y0 - 2, W + 4, 2, R.oak[1], R.oak[3]); P.p(x0 - 3, y0 - 2, R.gold[1], R.gold[4]); P.p(x0 + W + 2, y0 - 2, R.gold[1], R.gold[4]);
    for (const xx of [x0 + 6, x0 + W - 7]) P.p(xx, y0 - 3, R.iron[2]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const bord = x < 2 || y < 2 || x >= W - 2 || y >= H - 2, inner = x === 2 || y === 2 || x === W - 3 || y === H - 3, weft = (x*3 + y) % 5 === 0;
      const col = bord ? ((x + y) % 3 ? R.gold[2] : R.gold[3]) : inner ? sh(B, .75) : weft ? sh(A, .82) : sh(A, 1 - y*.006);
      P.p(x0 + x, y0 + y, col, sh(A, .4)); }
    // the guild's arms in the middle, a laurel either side
    const S = cloth(ARMS.design, [A, B], 9, 11, 'hang'); P.c.drawImage(S, x0 + (W - 9)/2, y0 + 4);
    for (const [cx, d] of [[x0 + 13, -1], [x0 + W - 14, 1]]) for (let k = 0; k < 5; k++){ P.p(cx + d*k*.4, y0 + 6 + k*2, R.green[1]); P.p(cx + d*(k*.4 + 1), y0 + 5 + k*2, R.green[2]); }
    // the Company on the march along the foot: four small figures, a banner over the first
    for (let k = 0; k < 4; k++){ const fx = x0 + 9 + k*7, fy = y0 + H - 9; P.r(fx, fy, 2, 2, R.cream[1]); P.r(fx, fy + 2, 2, 3, k % 2 ? sh(B, .9) : R.steel[2]); P.p(fx, fy + 5, R.dark[1]); P.p(fx + 1, fy + 5, R.dark[1]); P.p(fx + 2, fy + 2 + (k % 2), R.steel[1]); }
    P.r(x0 + 8, y0 + H - 14, 1, 5, R.oak[2]); P.r(x0 + 9, y0 + H - 14, 3, 2, B);
    for (let x = 1; x < W; x += 2) P.p(x0 + x, y0 + H, (x % 4 === 1) ? R.gold[2] : R.gold[3], R.gold[4]); } },
  // a rose window: a wheel of coloured glass in the guild's colours and gold, carved stone tracery round it, a sill
  wd_rose: {span: 1, hang: [6, 22], draw(P, v){ const cx = 7.5, cy = 13.5, Ro = 7.2, night = NIGHT, [A, B] = ARMS.cols;
    for (let y = 5; y < 23; y++) for (let x = 0; x < 16; x++){ const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d > Ro + .6) continue;
      if (d > Ro - 1.1){ P.p(x, y, dy < 0 ? R.stone[0] : R.stone[2], R.stone[3]); continue; }
      const a = (Math.atan2(dy, dx) + Math.PI)/(Math.PI*2), spoke = Math.abs((a*8) % 1 - .5) > .44 || d < 1.4 || Math.abs(d - 3.6) < .45;
      if (spoke){ P.p(x, y, R.stone[1], R.stone[3]); continue; }
      const seg = Math.floor(a*8), inner = d < 3.6, col = inner ? (seg % 2 ? R.gold[1] : R.red[1]) : (seg % 2 ? A : B);
      P.p(x, y, night ? 'rgba(40,36,64,1)' : col, R.lead[2]); }
    P.r(0, 22, 16, 2, R.stone[1], R.stone[3]); P.r(0, 22, 16, 1, R.stone[0], R.stone[3]); } },
  // a carved door into the room's back chamber: a round-headed oak door in a moulded stone surround, two leaves carved
  // in knotwork panels with the guild's quill at their head, iron strap hinges and a ring, a worn step before it
  wd_carveddoor: {span: 2, hang: [8, 44], draw(P, v){ const x0 = 7, w = 18, y0 = 10, h = 34, mid = x0 + w/2;
    for (let y = y0 - 2; y < 44; y++) for (let x = x0 - 2; x < x0 + w + 2; x++){ const top = y < y0 + w/2 && Math.hypot(x + .5 - mid, y - (y0 + w/2)) > w/2 + 1.6; if (top) continue;
      const surround = x < x0 || x >= x0 + w || (y < y0 + w/2 && Math.hypot(x + .5 - mid, y - (y0 + w/2)) > w/2 - .2);
      if (surround){ P.p(x, y, x < x0 || y < y0 ? R.stone[0] : R.stone[2], R.stone[3]); continue; }
      const seam = Math.abs(x + .5 - mid) < .6, panel = ((y - y0) % 8 === 0) || x === x0 + 2 || x === x0 + w - 3, knot = !panel && ((x + y) % 4 === 0 || (x - y + 64) % 4 === 0) && y > y0 + 6;
      P.p(x, y, seam ? R.oak[4] : panel ? R.oak[3] : knot ? R.oak[2] : R.oak[1], R.oak[4]); }
    for (const yy of [y0 + 12, y0 + 26]) { P.r(x0 + 1, yy, 6, 1, R.iron[2], R.iron[3]); P.r(x0 + w - 7, yy, 6, 1, R.iron[2], R.iron[3]); }
    P.p(mid - 2, y0 + 20, R.gold[1]); P.p(mid + 1, y0 + 20, R.gold[1]); P.p(mid - 2, y0 + 21, R.gold[2]); P.p(mid + 1, y0 + 21, R.gold[2]);
    // the guild's quill carved at the door's head
    P.line(mid - 3, y0 + 7, mid + 2, y0 + 2, R.gold[2], R.gold[4]); P.line(mid - 2, y0 + 7, mid + 3, y0 + 2, R.gold[1], R.gold[4]); P.p(mid - 4, y0 + 8, R.gold[3]);
    P.r(x0 - 3, 42, w + 6, 2, R.stone[1], R.stone[3]); } },
  // a window in the wall: a round head in dressed stone, leaded lights, a sill; the day's sky through it (night: dark,
  // a warm lamp's glimmer from within at the panes' edges)
  wd_window: {span: 1, hang: [10, 30], draw(P, v){ const x0 = 4, y0 = 10, w = 8, h = 18, night = NIGHT, stained = v & 4;
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++){ const top = y < 4 && Math.hypot(x - (w - 1)/2, y - 4) > w/2 + .4; if (top && y < 4) continue;
      const edge = x === -1 || x === w || y === -1 || y === h || (y < 4 && Math.hypot(x - (w - 1)/2, y - 4) > w/2 - .6);
      if (edge){ P.p(x0 + x, y0 + y, x === -1 || y <= 0 ? R.stone[0] : R.stone[2], R.stone[3]); continue; }
      const pane = (x + y*2) % 6, lead = x === 3 || x === 4 && false || y % 5 === 2 || (y < 4 && x === Math.floor((w - 1)/2));
      if (lead){ P.p(x0 + x, y0 + y, R.lead[1], R.lead[2]); continue; }
      const sk = night ? R.night : R.sky; let col = sk[y < 6 ? 0 : y < 12 ? 1 : 2];
      if (stained){ const T = [R.red[1], R.blue[1], R.gold[1], R.green[1]]; col = T[(Math.floor(x/4) + Math.floor(y/5)) % 4]; }
      if (v & 8){ const T = [ARMS.cols[0], ARMS.cols[1]]; col = night ? R.night[1] : (x === 3 || y % 5 === 2) ? R.gold[2] : T[(Math.floor(x/4) + Math.floor(y/5)) % 2]; if (!night && (x + y) % 6 === 0) col = R.glass[0]; }      /* (heraldic glass in the guild's colours, iq-m5-345) */
      if (!night && !stained && (x + y) % 7 === 0) col = R.glass[0];
      P.p(x0 + x, y0 + y, col, R.lead[2]); }
    P.r(x0 - 2, y0 + h + 1, w + 4, 2, R.stone[1], R.stone[3]); P.r(x0 - 2, y0 + h + 1, w + 4, 1, R.stone[0], R.stone[3]); } },
  // a wall rack two cells long: pegs holding a sword, an axe and a spear across, a round shield at its end
  wd_rack: {span: 2, hang: [8, 24], draw(P, v){ const y = 12; P.r(2, y, 28, 2, R.oak[1], R.oak[4]); P.r(2, y + 1, 28, 1, R.oak[2], R.oak[4]); P.r(2, y + 9, 28, 2, R.oak[1], R.oak[4]);
    for (const x of [4, 12, 20, 27]){ P.p(x, y - 1, R.iron[2], R.iron[4]); P.p(x, y + 8, R.iron[2], R.iron[4]); }
    P.line(3, y - 2, 25, y - 2, R.steel[1], R.steel[4]); P.r(25, y - 3, 1, 3, R.gold[2], R.gold[4]); P.r(26, y - 2, 3, 1, R.leather[1], R.leather[3]);      // a sword along the top pegs
    P.line(4, y + 6, 26, y + 6, R.oak[0], R.oak[3]); P.r(2, y + 4, 4, 5, R.steel[1], R.steel[4]); P.r(2, y + 5, 1, 3, R.steel[0], R.steel[4]);      // an axe on the lower
    if (v % 2){ P.line(2, y + 19, 28, y + 19, R.oak[1], R.oak[3]); P.r(28, y + 18, 3, 3, R.steel[1], R.steel[4]); }
    P.outline(); } },
  // the watch's crossbows on their pegs (12 Dec, the gate lodge's armaments wall): two crossbows hung by the stirrup, prods
  // across, strings to the nut, a quiver of bolts between them on its strap, fletchings showing (v odd: a spanning hook too)
  wd_xbows: {span: 2, hang: [7, 26], draw(P, v){ const y = 8; P.r(1, y, 30, 2, R.oak[1], R.oak[4]); P.r(1, y + 1, 30, 1, R.oak[2], R.oak[4]);
    for (const x of [6, 25]) P.p(x, y - 1, R.iron[2], R.iron[4]);
    const bow = cx => { P.r(cx - 1, y + 2, 3, 2, R.iron[2], R.iron[4]); P.r(cx, y + 3, 2, 15, R.oak[1], R.oak[3]); P.r(cx, y + 3, 1, 15, R.oak[0], R.oak[3]);      // the stirrup and the stock
      P.line(cx - 5, y + 6, cx + 6, y + 6, R.steel[2], R.steel[4]); P.line(cx - 5, y + 5, cx - 5, y + 7, R.steel[1], R.steel[4]); P.line(cx + 6, y + 5, cx + 6, y + 7, R.steel[1], R.steel[4]);      // the prod
      P.line(cx - 4, y + 7, cx, y + 11, R.cream[1]); P.line(cx + 5, y + 7, cx + 1, y + 11, R.cream[1]); P.r(cx, y + 11, 2, 1, R.iron[1], R.iron[4]); P.r(cx - 1, y + 17, 4, 2, R.oak[2], R.oak[3]); };      // the string to the nut; the butt
    bow(6); bow(24);
    P.line(13, y + 2, 18, y + 2, R.leather[2], R.leather[3]); P.r(13, y + 5, 6, 12, R.leather[1], R.leather[3]); P.r(13, y + 5, 2, 12, R.leather[0], R.leather[3]); P.r(13, y + 9, 6, 1, R.leather[3]);      // the quiver on its strap
    for (const [x, c] of [[14, R.cream[1]], [15, R.red[1]], [16, R.cream[0]], [17, R.red[2]]]){ P.p(x, y + 3, c); P.p(x, y + 4, c); }      // fletchings
    if (v % 2){ P.r(20, y + 2, 1, 6, R.iron[2], R.iron[4]); P.r(19, y + 7, 3, 1, R.iron[1], R.iron[4]); }
    P.outline(); } },
  // armour hung on pegs: a helm above a mail shirt (v odd: a gambeson and a coif), a belt across
  wd_armour: {span: 1, hang: [6, 34], draw(P, v){ const x0 = 3; P.p(8, 6, R.iron[3]); P.r(5, 7, 6, 5, R.steel[1], R.steel[4]); P.r(5, 7, 6, 1, R.steel[0], R.steel[4]); P.r(6, 10, 4, 1, R.iron[4]); P.r(7, 9, 2, 3, R.steel[2]);
    P.p(8, 13, R.iron[3]); const M = v % 2 ? R.cream : R.iron; for (let y = 14; y < 30; y++) for (let x = x0 + (y < 17 ? 0 : 1); x < 13 - (y < 17 ? 0 : 1); x++) P.p(x, y, (x + y) % 2 ? M[1] : M[2], M[3]);
    P.r(x0, 14, 1, 7, M[1], M[3]); P.r(12, 14, 1, 7, M[2], M[3]); P.r(x0 + 1, 24, 9, 1, R.leather[2], R.leather[3]); P.p(8, 24, R.gold[1], R.gold[4]); P.outline(); } },
  // the smith's tools on a bar: tongs, two hammers, a file and a pair of shears
  wd_tools: {span: 1, hang: [10, 26], draw(P, v){ P.r(1, 10, 14, 1, R.oak[1], R.oak[3]); for (const x of [2, 6, 10, 13]) P.p(x, 11, R.iron[2], R.iron[4]);
    P.r(2, 12, 1, 12, R.iron[2], R.iron[4]); P.r(3, 12, 1, 12, R.iron[1], R.iron[4]); P.r(1, 22, 1, 2, R.iron[2]); P.r(4, 22, 1, 2, R.iron[2]);
    P.r(6, 12, 1, 10, R.oak[1], R.oak[3]); P.r(5, 21, 3, 3, R.iron[1], R.iron[4]); P.r(10, 12, 1, 8, R.oak[1], R.oak[3]); P.r(9, 19, 3, 2, R.iron[1], R.iron[4]); P.r(13, 12, 1, 11, R.steel[2], R.steel[4]); P.outline(); } },
  // a shelf on brackets: jars and bottles (v 0), books (1), plates stood on edge (2), pots and a candle (3); two boards
  wd_shelf: {span: 1, hang: [12, 30], draw(P, v){ const k = v % 4;
    for (const y of [20, 30]){ P.r(1, y, 14, 2, R.oak[1], R.oak[3]); P.r(1, y + 1, 14, 1, R.oak[2], R.oak[3]); P.p(2, y + 2, R.dark[1]); P.p(13, y + 2, R.dark[1]); P.p(3, y + 3, R.dark[2]); P.p(12, y + 3, R.dark[2]); }
    for (const y of [20, 30]){ let x = 2; let i = 0; while (x < 14){ const s = (x*7 + y + k*3) % 5;
      if (k === 0){ const C = [R.green, R.clay, R.blue, R.cream][(i + y) % 4], hh = 3 + s % 3; P.r(x, y - hh, 2, hh, C[1], C[3]); P.p(x, y - hh, C[0], C[3]); if (s % 2) P.p(x, y - hh - 1, R.oak[2], R.oak[3]); x += 3; }
      else if (k === 1){ const C = [R.red, R.blue, R.green, R.leather, R.parch][(i + y) % 5], hh = 5 + s % 2; P.r(x, y - hh, 1, hh, C[1], C[3]); P.p(x, y - hh + 1, R.gold[2]); x += (s === 4 ? 2 : 1); if (x === 9) x++; }
      else if (k === 2){ P.r(x, y - 4, 3, 4, R.cream[1], R.cream[3]); P.r(x + 1, y - 3, 1, 2, R.blue[1]); x += 4; }
      else { const C = [R.clay, R.iron, R.cream][(i + y) % 3]; P.r(x, y - 3, 3, 3, C[1], C[3]); P.p(x + 1, y - 4, C[2], C[3]); x += 4; }
      i++; } }
    P.outline(); } },
  // a map of the realm on the wall, two cells long: parchment, a coast, rivers, roads and the guild's pins
  wd_map: {span: 2, hang: [8, 28], draw(P, v){ const x0 = 3, y0 = 8, W = 26, H = 16; P.ring(x0 - 1, y0 - 1, W + 2, H + 2, R.oak, R.oak[4]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const sea = x + Math.sin(y*.7 + v)*2 > W - 6 - (y > H/2 ? 2 : 0); P.p(x0 + x, y0 + y, sea ? ((x + y) % 3 ? R.blue[0] : R.sky[1]) : (x*3 + y*5) % 11 === 0 ? R.parch[2] : R.parch[(x + y) % 9 === 0 ? 0 : 1]); }
    P.line(x0 + 2, y0 + 3, x0 + 18, y0 + 12, R.blue[2]); P.line(x0 + 6, y0 + 13, x0 + 15, y0 + 4, R.parch[3]); P.line(x0 + 4, y0 + 7, x0 + 20, y0 + 7, R.parch[3]);
    for (const [x, y] of [[5, 4], [9, 10], [3, 12]]){ P.p(x0 + x, y0 + y, R.green[2]); P.p(x0 + x + 1, y0 + y, R.green[2]); P.p(x0 + x, y0 + y - 1, R.green[1]); }
    for (const [x, y, C] of [[12, 6, R.red], [16, 10, R.red], [7, 8, R.gold]]){ P.p(x0 + x, y0 + y, C[1]); P.p(x0 + x, y0 + y - 1, C[0]); } } },
  // an Ascended hero's own banner (R9, Ascension VII; redrawn after review): a long swallowtail of real cloth in their
  // calling's colour hanging in folds banded light and dark down its length, the path's colour down both edges, the
  // path's emblem on a gilt escutcheon, a gold crown of light over the rod, gilt finials, a hemmed tail and a gold
  // fringe; a gold stud under the escutcheon for each rank from VII
  wd_ascbanner: {span: 1, hang: [0, 35], draw(P, v){ const A = ASCW[v | 0] || ASC_DEF, C = tones(A[0]), E = tones(A[1]), G = R.gold;
    const FOLD = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 3];      // the folds across the cloth, lit from the left (0 lit, 4 deep)
    for (let y = 5; y <= 33; y++) for (let x = 2; x <= 13; x++){ const n = y - 27; if (n >= 0 && Math.abs(x - 7.5) < n*.75 + .5) continue;      // the swallowtail's notch
      const edge = x === 2 || x === 13, k = Math.min(4, FOLD[x - 2] + (y > 28 ? 1 : 0) - (y < 7 ? 1 : 0));
      P.p(x, y, edge ? E[Math.max(0, Math.min(4, (x === 2 ? 1 : 3) + (y > 28)))] : C[Math.max(0, k)], C[4]); }
    for (let x = 2; x <= 13; x++){ let y = 33; while (y > 26 && !P.at(x, y)) y--; if (y > 26 || x === 2 || x === 13){ P.p(x, y, x < 8 ? G[1] : G[2], G[4]); if (x % 2 === 0) P.p(x, y + 1, G[2], G[4]); if (x % 4 === 0) P.p(x, y + 2, G[3], G[4]); } }      // the hem and its fringe
    for (let x = 2; x <= 13; x++) P.p(x, 5, x < 8 ? C[0] : C[1], C[4]);      // the cloth turned over the rod
    P.r(3, 8, 10, 13, G[2], G[4]); P.r(3, 8, 10, 1, G[0], G[4]); P.r(3, 8, 1, 13, G[1], G[4]); P.r(12, 9, 1, 12, G[3], G[4]); P.r(4, 20, 9, 1, G[3], G[4]);      // the escutcheon's gilt plate, lit at its top and left
    P.c.drawImage(cloth({div: 'plain', em: A[2]}, [E[4], '#fff4cc'], 8, 11, 'hang'), 4, 9);      // the path's emblem, clear on its shield
    for (let i = 0; i < Math.min(4, Math.max(1, (A[5] | 0) - 6)); i++){ const x = 5 + i*2 - Math.min(3, Math.max(0, (A[5] | 0) - 7)) + 1; P.p(x + 1, 23, G[1], G[4]); P.p(x + 1, 24, G[3], G[4]); }      // a stud a rank
    P.r(0, 4, 16, 1, R.oak[1], R.oak[4]); P.r(0, 3, 16, 1, R.oak[0], R.oak[4]);      // the rod, lit along its top
    for (const x of [0, 15]){ P.p(x, 2, G[1], G[4]); P.p(x, 5, G[3], G[4]); }      // its gilt finials
    for (const x of [4, 11]) P.p(x, 5, R.iron[1], R.iron[4]);
    for (const [x, y, k] of [[6, 2, 1], [7, 2, 2], [8, 2, 2], [9, 2, 3], [6, 1, 0], [8, 1, 0], [9, 1, 1], [7, 0, 0], [7, 1, 1]]) P.p(x, y, k === 0 ? '#fffbe8' : G[k], G[4]);      // the crown of light over the rod
    P.outline(); } },
  // an Ascended hero's likeness (R9, Ascension X; redrawn after review): a full-length portrait two cells wide in a carved
  // gilt frame (its mouldings lit from the upper left, rosettes at its corners, a shell crest), the hero standing before a
  // painted dusk under a drape, in their calling's own garb and arms, their own skin and hair, the crown of light above them
  wd_asclikeness: {span: 2, hang: [0, 43], draw(P, v){ const A = ASCW[v | 0] || ASC_DEF, C = tones(A[0]), E = tones(A[1]), G = R.gold, cls = A[6] || 'knight';
    const SK = A[3] && A[3].length ? A[3] : ['#fbe0c0', '#f2c49a', '#d6976c', '#a8603e'], HR = A[4] && A[4].length ? A[4] : ['#ac7648', '#865834', '#623e24', '#402816'];
    const x0 = 3, y0 = 2, w = 26, h = 41, ix = x0 + 3, iy = y0 + 3, iw = w - 6, ih = h - 6;
    // the painted backdrop: a dusk sky in bands, far hills, a stone floor, a crimson drape at the top left
    const SKY = ['#4a3e62', '#3e3a62', E[3], '#5a4660'];      /* dusk, its glow at the horizon in the path's colour */
    for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++){ const X = ix + x, Y = iy + y, hill = y > 20 - Math.round(2*Math.sin(x*.5) + (x > 12 ? 2 : 0)), floor = y > 25;
      P.p(X, Y, floor ? ((x + (y >> 1)*3) % 6 === 0 ? '#3a3040' : y > 30 ? '#4a4050' : '#5a5060') : hill ? (y > 23 ? '#2a3434' : '#344242') : SKY[y < 7 ? 0 : y < 13 ? 1 : y < 17 ? 3 : 2]); }
    for (let y = 0; y < 14; y++) for (let x = 0; x < 6 - (y > 8 ? y - 8 : 0); x++) P.p(ix + x, iy + y, x % 2 ? R.red[2] : R.red[1 + (x === 0)]);
    P.r(ix, iy + 14, 2, 1, G[2]);
    // the halo and the crown of light
    const cx = ix + 10, hy = iy + 5;
    for (let y = -5; y <= 5; y++) for (let x = -6; x <= 6; x++){ const d = Math.hypot(x/1.2, y); if (d > 4.2 && d < 5.4) P.p(cx + x, hy + 2 + y, tones(A[0])[0]); }
    P.r(cx - 2, hy - 1, 5, 1, G[1]); for (const [x, t] of [[-2, 1], [0, 2], [2, 1]]) for (let k = 1; k <= t; k++) P.p(cx + x, hy - 1 - k, k === t ? '#fffbe8' : G[0]);
    // the mantle behind, in the path's colour, to the knee
    for (let y = hy + 6; y <= iy + 29; y++) for (let x = cx - 6 - ((y - hy) >> 3); x <= cx + 6 + ((y - hy) >> 3); x++) P.p(x, y, x < cx - 3 ? E[1] : x > cx + 3 ? E[3] : E[2]);
    const robe = cls === 'mage' || cls === 'warlock' || cls === 'cleric', plate = cls === 'knight' || cls === 'paladin';
    const M = plate ? R.steel : cls === 'berserker' || cls === 'ranger' || cls === 'rogue' ? R.leather : C;
    const fill = (x, y, ww, hh, T, lit = 0) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) P.p(x + i, y + j, T[Math.min(T.length - 1, i === 0 ? lit : i === ww - 1 ? lit + 2 : lit + 1)]); };
    // the legs and boots (or the robe to the floor)
    if (robe){ for (let y = hy + 7; y <= iy + 31; y++){ const sp = 4 + ((y - hy - 7) >> 2); for (let x = cx - sp; x <= cx + sp - 1; x++) P.p(x, y, C[x < cx - sp + 2 ? 0 : x > cx + sp - 3 ? 3 : (x - cx + 9) % 4 === 0 ? 2 : 1]); }
      P.r(cx - 3, iy + 32, 2, 1, R.dark[2]); P.r(cx + 1, iy + 32, 2, 1, R.dark[2]); }
    else { fill(cx - 3, hy + 16, 3, 10, plate ? R.steel : cls === 'bard' ? E : R.leather); fill(cx + 1, hy + 16, 3, 10, plate ? R.steel : cls === 'bard' ? E : R.leather, 1); P.r(cx - 3, iy + 30, 3, 3, R.dark[1]); P.r(cx + 1, iy + 30, 3, 3, R.dark[2]); P.r(cx - 4, iy + 32, 4, 1, R.dark[3]); P.r(cx + 1, iy + 32, 4, 1, R.dark[3]); }
    // the body and arms
    fill(cx - 4, hy + 6, 8, 10, robe ? C : M); fill(cx - 6, hy + 6, 2, 10, cls === 'berserker' ? SK : robe ? C : M); fill(cx + 4, hy + 6, 2, 10, cls === 'berserker' ? SK : robe ? C : M, 1);
    P.r(cx - 6, hy + 16, 2, 1, SK[1]); P.r(cx + 4, hy + 16, 2, 1, SK[2]);      // the hands
    if (plate){ fill(cx - 2, hy + 7, 4, 13, C); P.r(cx - 2, hy + 12, 4, 1, G[2]); P.r(cx - 7, hy + 5, 4, 2, R.steel[1]); P.r(cx + 3, hy + 5, 4, 2, R.steel[2]); }      // the tabard in the calling's colour, the belt, the pauldrons
    if (cls === 'cleric'){ P.r(cx - 2, hy + 6, 1, 20, G[1]); P.r(cx + 1, hy + 6, 1, 20, G[2]); }      // the stole
    if (cls === 'berserker'){ for (let x = cx - 7; x <= cx + 6; x++) P.p(x, hy + 5 + (x & 1), x < cx ? '#cbbca4' : '#9a8670'); fill(cx - 4, hy + 13, 8, 4, C); }      // the fur and the kilt
    if (cls === 'ranger' || cls === 'rogue'){ fill(cx - 4, hy + 6, 8, 9, cls === 'ranger' ? C : tones('#4a4a5a')); P.r(cx - 4, hy + 13, 8, 1, R.leather[2]); }
    if (cls === 'bard'){ P.r(cx - 6, hy + 6, 2, 3, E[1]); P.r(cx + 4, hy + 6, 2, 3, E[2]); for (let k = 0; k < 4; k++) P.r(cx - 3 + k, hy + 10 + k, 3, 2, R.oak[1 + (k & 1)]); P.line(cx + 2, hy + 12, cx + 6, hy + 6, R.oak[3]); }      // slashed sleeves, the lute across the body
    // the head: skin lit from the left, eyes, the hair (or the rogue's hood)
    fill(cx - 2, hy, 5, 5, SK); P.r(cx - 1, hy + 5, 3, 1, SK[2]); P.p(cx - 1, hy + 2, '#2a1e1e'); P.p(cx + 1, hy + 2, '#2a1e1e'); P.p(cx, hy + 4, SK[3]);
    if (cls === 'rogue'){ for (const [x, y] of [[-3, 0], [-3, 1], [-3, 2], [-3, 3], [3, 0], [3, 1], [3, 2], [3, 3], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1]]) P.p(cx + x, hy + y, '#4a4a5a'); }
    else { P.r(cx - 2, hy - 1, 5, 1, HR[1]); P.r(cx - 2, hy, 5, 1, HR[0]); P.p(cx - 3, hy + 1, HR[2]); P.p(cx + 3, hy + 1, HR[3]); P.p(cx - 3, hy + 2, HR[2]); }
    // the arms they bear, by calling
    const ax = cx + 8;
    if (plate){ P.r(ax, hy + 9, 1, 22, R.steel[1]); P.r(ax + 1, hy + 9, 1, 22, R.steel[3]); P.r(ax - 1, hy + 8, 4, 1, G[1]); P.r(ax, hy + 6, 2, 2, R.leather[1]); if (cls === 'paladin') P.r(ax - 1, hy + 4, 4, 2, G[0]); }
    else if (cls === 'berserker'){ P.r(ax, hy + 3, 1, 26, R.oak[1]); P.r(ax + 1, hy + 3, 2, 5, R.steel[1]); P.r(ax + 1, hy + 4, 3, 3, R.steel[2]); }
    else if (cls === 'ranger'){ for (let k = 0; k < 24; k++) P.p(ax + Math.round(1.5*Math.sin(k/23*Math.PI)), hy + 2 + k, R.oak[1]); P.r(ax - 1, hy + 2, 1, 24, R.cream[2]); }
    else if (cls === 'rogue'){ P.r(cx - 8, hy + 14, 1, 4, R.steel[1]); P.r(ax - 2, hy + 14, 1, 4, R.steel[1]); }
    else if (robe){ P.r(ax, hy - 2, 1, 32, R.oak[1]); P.r(ax + 1, hy - 2, 1, 32, R.oak[3]); const gem = cls === 'warlock' ? '#8ad060' : cls === 'cleric' ? '#fff2a8' : tones(A[1])[0]; P.r(ax - 1, hy - 4, 3, 3, gem); P.p(ax, hy - 5, '#ffffff'); }
    // the carved gilt frame: dark outer edge, the lit moulding, a bead, rosettes at the corners, a shell crest, a plaque
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const d = Math.min(x, y, w - 1 - x, h - 1 - y); if (d > 2) continue;
      const lit = x < w - 1 - x && y < h - 1 - y ? (x <= y ? x : y) === d : false, near = (x === d && y >= d && y <= h - 1 - d) || (y === d && x >= d && x <= w - 1 - d);
      P.p(x0 + x, y0 + y, d === 0 ? G[4] : d === 1 ? (near ? G[0] : G[3]) : ((x + y) % 2 ? G[2] : G[1]), G[4]); }
    for (const [x, y] of [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]]){ P.r(x0 + x, y0 + y, 3, 3, G[1], G[4]); P.p(x0 + x + 1, y0 + y + 1, G[4]); P.p(x0 + x, y0 + y, G[0]); }
    for (const [x, y, k] of [[-2, -2, 1], [-1, -2, 0], [0, -2, 0], [1, -2, 1], [2, -2, 2], [-1, -1, 1], [0, -1, 1], [1, -1, 2], [0, -3, 0]]) P.p(x0 + w/2 + x, y0 + 1 + y, G[k], G[4]);
    P.r(x0 + w/2 - 4, y0 + h - 2, 8, 2, G[1], G[4]); P.r(x0 + w/2 - 3, y0 + h - 1, 6, 1, G[3], G[4]);      // the name plaque
    P.outline(); } },
  // a portrait in a gilt frame: a founder of the guild, dark ground, the face lit
  wd_portrait: {span: 1, hang: [10, 26], draw(P, v){ const x0 = 3, y0 = 10, w = 10, h = 13; P.ring(x0, y0, w, h, R.gold, R.gold[4]);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) P.p(x0 + x, y0 + y, y < 5 ? R.dark[2] : R.dark[3]);
    const C = [R.red, R.blue, R.green, R.leather][v % 4], skin = ['#f0c8a0', '#d8a07a', '#b07850', '#8a5a3a'][v % 4], hair = [R.dark[1], R.gold[3], R.dark[3], R.stone[2]][(v >> 2) % 4];
    P.r(x0 + 4, y0 + 3, 3, 3, skin); P.r(x0 + 4, y0 + 2, 3, 1, hair); P.p(x0 + 3, y0 + 3, hair); P.r(x0 + 2, y0 + 7, 7, 5, C[1]); P.r(x0 + 2, y0 + 7, 1, 5, C[0]); P.r(x0 + 5, y0 + 6, 1, 1, skin); } },
  // the guild's honours board, two cells long (iq-m5-191, the Hall of Fame on the great hall's wall): a dark oak board
  // in a moulded frame, a pediment with the guild's arms, a ruled heading, and a row of gilt lettering for each honour
  // (v: the rows filled, from sim/fame.js wallOf, up to five); the rows still to come are carved and empty
  wd_honours: {span: 2, hang: [2, 40], draw(P, v){ const x0 = 4, y0 = 11, W = 24, H = 26, rows = Math.max(0, Math.min(5, v | 0)), F = R.night;
    P.ring(x0 - 2, y0 - 2, W + 4, H + 4, R.oak, R.oak[4]);      // the moulded frame
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const lit = x === 0 || y === 0, shade = x === W - 1 || y === H - 1, grain = (x*3 + y*7) % 11 === 0;
      P.p(x0 + x, y0 + y, lit ? F[0] : shade || grain ? F[2] : F[1], F[2]); }      // the painted field: deep blue, lit on its upper left
    // the pediment: a low gable of oak over the board's middle, the guild's arms on it
    for (let k = 0; k < 5; k++) P.r(x0 + 6 + k, y0 - 3 - k, W - 12 - 2*k, 1, k ? R.oak[1] : R.oak[2], R.oak[4]);
    P.p(x0 + 11, y0 - 8, R.gold[1], R.gold[4]); P.p(x0 + 12, y0 - 8, R.gold[2], R.gold[4]);
    P.outline(); const S = cloth(ARMS.design, ARMS.cols, 6, 7, 'hang'); P.c.drawImage(S, x0 + 9, y0 - 5);
    // the heading: one gilt line across the middle, a rule beneath
    for (let x = 5; x < W - 5; x++){ P.p(x0 + x, y0 + 3, R.gold[(x % 5) === 0 ? 2 : 1]); P.p(x0 + x, y0 + 4, R.gold[3]); }
    P.r(x0 + 2, y0 + 6, W - 4, 1, R.gold[2]);
    // a gilt line for each honour (its words, then its year at the right), an empty carved rule for each to come
    for (let i = 0; i < 5; i++){ const y = y0 + 9 + i*3 + (i > 2 ? 1 : 0); if (i < rows){ let x = 2, k = i*5 + 1;
        while (x < W - 7){ const len = Math.min(3 + (k*7 % 4), W - 7 - x); for (let j = 0; j < len; j++){ P.p(x0 + x + j, y, R.gold[1]); P.p(x0 + x + j, y + 1, R.gold[3]); } x += len + 2; k++; }
        P.r(x0 + W - 5, y, 3, 1, R.gold[2]); P.r(x0 + W - 5, y + 1, 3, 1, R.gold[3]); }
      else P.r(x0 + 2, y + 1, W - 4, 1, F[2]); }
    P.r(x0 - 3, y0 + H + 2, W + 6, 1, R.oak[0], R.oak[4]); P.r(x0 - 3, y0 + H + 3, W + 6, 1, R.oak[2], R.oak[4]);      // the moulded ledge under it
  } },
  // cloaks and a satchel on a row of pegs
  wd_pegs: {span: 1, hang: [10, 32], draw(P, v){ P.r(1, 10, 14, 2, R.oak[1], R.oak[3]); for (const x of [3, 8, 13]) P.p(x, 12, R.oak[3]);
    const C = [[R.red, R.green], [R.blue, R.leather], [R.green, R.cream]][v % 3];
    for (let y = 13; y < 28; y++) for (let x = 1; x < 7; x++) if (x > 1 + (y < 16 ? 1 : 0) - 1 && x < 6 + (y > 20 ? 1 : 0)) P.p(x, y, x === 1 ? C[0][0] : (x + y) % 5 ? C[0][1] : C[0][2], C[0][3]);
    for (let y = 13; y < 22; y++) for (let x = 7; x < 11; x++) P.p(x, y, C[1][x === 7 ? 0 : 1], C[1][3]); P.r(12, 13, 1, 7, R.leather[2]); P.r(11, 18, 4, 4, R.leather[1], R.leather[3]); P.outline(); } },
  // a notice board: pinned papers and a list (the great hall, the barracks, the gate lodge)
  wd_board: {span: 1, hang: [12, 28], draw(P, v){ P.ring(2, 12, 12, 11, R.oak, R.oak[4]); for (let y = 13; y < 22; y++) for (let x = 3; x < 13; x++) P.p(x, y, (x + y) % 3 ? R.leather[1] : R.leather[2]);
    for (const [x, y, w, h] of [[3, 13, 4, 5], [8, 14, 4, 4], [4, 18, 5, 3]]){ P.r(x, y, w, h, R.parch[0], R.parch[3]); for (let k = 1; k < h; k += 2) P.r(x + 1, y + k, w - 2, 1, R.parch[2]); P.p(x + 1, y, R.red[1]); } } },
  // a candle sconce: an iron cup on a bracket, a candle, its flame (drawn live), a soot mark above
  wd_sconce: {span: 1, hang: [12, 24], draw(P, v){ P.r(7, 22, 3, 1, R.iron[1], R.iron[4]); P.r(8, 23, 1, 3, R.iron[2], R.iron[4]); P.r(6, 21, 5, 1, R.iron[2], R.iron[4]); P.r(7, 16, 3, 5, R.wax[0], R.wax[2]); P.p(9, 16, R.wax[1]);
    P.outline(); P.c.fillStyle = 'rgba(30,24,30,.18)'; P.c.fillRect(7, 6, 3, 7); P.c.fillRect(8, 4, 1, 2); }, flame: [8.5, 15]},
  // dried herbs hung in bunches from a cord (the infirmary, the kitchens)
  wd_herbs: {span: 1, hang: [8, 24], draw(P, v){ P.line(1, 8, 14, 9, R.cream[2]); for (const [x, k] of [[3, 0], [7, 1], [11, 2]]){ const C = [R.herb, R.green, R.clay][(k + v) % 3]; P.r(x, 9, 1, 3, R.cream[3]);
      for (let y = 12; y < 20; y++) for (let dx = -1 - (y > 14 ? 1 : 0); dx <= 1 + (y > 15 ? 1 : 0); dx++) if ((dx + y) % 3) P.p(x + dx, y, C[(y + dx + 4) % 3], C[3]); }
    P.outline(); } },
  /* a place's own common room and shop (iq-m5-269, src/world/identity.js FITTINGS): a port's net with its cork floats, a
     ship's wheel, ship's lanterns and crossed oars; the fen's eel traps and tied reeds; a mining town's lamps on their
     rail; the Frostspine's antlers on their board and a stretched pelt; the capital's oak panelling with its brass rail */
  wd_net: {span: 1, hang: [8, 30], draw(P, v){ const F = v % 2 ? R.red : R.gold; P.p(2, 8, R.oak[2], R.oak[4]); P.p(13, 8, R.oak[2], R.oak[4]);
    for (let y = 9; y < 30; y++){ const sag = Math.round(Math.sin((y - 9)/21*Math.PI)*2), x0 = 2 + Math.max(0, y - 22)*.5, x1 = 13 - Math.max(0, y - 24)*.6;
      for (let x = Math.ceil(x0); x <= x1; x++) if ((x + y + sag) % 3 === 0 || (x - y + 30) % 3 === 0) P.p(x, y, (x + y) % 2 ? R.cream[2] : R.cream[3]); }
    for (const [x, y] of [[4, 12], [8, 10], [11, 13], [6, 20], [10, 22]]){ P.r(x, y, 2, 2, F[1], F[3]); P.p(x, y, F[0]); }
    P.outline(); } },
  wd_wheel: {span: 1, hang: [9, 26], draw(P, v){ const cx = 8, cy = 17;
    for (let k = 0; k < 8; k++){ const a = k*Math.PI/4, ex = Math.round(cx + Math.cos(a)*8), ey = Math.round(cy + Math.sin(a)*8); P.line(cx, cy, ex, ey, R.oak[k < 4 ? 1 : 2], R.oak[4]); P.p(ex, ey, R.oak[0], R.oak[4]); }
    for (let a = 0; a < 64; a++){ const t = a/64*Math.PI*2, x = Math.round(cx + Math.cos(t)*5), y = Math.round(cy + Math.sin(t)*5); P.p(x, y, y < cy ? R.oak[1] : R.oak[2], R.oak[4]); }
    P.r(cx - 1, cy - 1, 3, 3, R.gold[1], R.gold[3]); P.p(cx - 1, cy - 1, R.gold[0]); P.outline(); } },
  wd_lanterns: {span: 1, hang: [8, 24], draw(P, v){ const M = v % 2 ? R.iron : R.gold, G = v % 2 ? ['#f2d48a', '#d8b060'] : ['#ffe8a0', '#f2c45a']; P.r(1, 8, 14, 1, R.oak[1], R.oak[3]);
    for (const [x, y] of [[3, 9], [10, 11]]){ P.r(x + 2, y, 1, 2, M[2]); P.r(x, y + 2, 5, 1, M[1], M[3]); P.r(x, y + 3, 5, 7, M[2], M[3]); P.r(x + 1, y + 4, 3, 5, G[0]); P.p(x + 1, y + 8, G[1]); P.p(x + 3, y + 4, G[1]); P.r(x, y + 10, 5, 1, M[1], M[3]); P.r(x + 1, y + 11, 3, 1, M[2], M[3]); }
    P.outline(); } },
  wd_oars: {span: 1, hang: [6, 32], draw(P, v){ P.line(2, 6, 13, 28, R.oak[1], R.oak[3]); P.line(13, 6, 2, 28, R.oak[2], R.oak[4]);
    for (const [x, y, d] of [[11, 26, 1], [0, 26, -1]]) P.r(x, y, 4, 6, d > 0 ? R.oak[0] : R.oak[1], R.oak[3]); P.r(6, 15, 4, 3, R.rope ? R.rope[1] : R.cream[2], R.cream[3]); P.outline(); } },
  wd_eeltrap: {span: 1, hang: [9, 28], draw(P, v){ const W = R.leather; P.p(8, 9, R.iron[2]); P.r(7, 10, 3, 1, R.cream[3]);
    for (let y = 11; y < 28; y++){ const hw = Math.round(1 + (y - 11)*.25); for (let x = 8 - hw; x <= 8 + hw; x++) P.p(x, y, (x + y) % 2 ? W[1] : (y % 3 ? W[0] : W[2]), W[3]); }
    P.r(4, 27, 9, 1, W[2], W[3]); if (v % 2){ for (let y = 16; y < 26; y++) P.p(13, y, R.herb[(y >> 1) % 3], R.herb[3]); P.p(12, 16, R.herb[0]); } P.outline(); } },
  wd_reeds: {span: 1, hang: [6, 28], draw(P, v){ for (const [x0, k] of [[3, 0], [8, 1], [12, 2]]){ P.r(x0 - 1, 6 + k, 3, 1, R.red[2], R.red[3]);
      for (let y = 7 + k; y < 28 - k; y++) for (let dx = -1; dx <= 1; dx++) P.p(x0 + dx + (y > 20 ? dx : 0), y, (dx + y) % 3 ? R.herb[1] : R.cream[2], R.herb[3]);
      P.r(x0 - 1, 17, 3, 1, R.red[1], R.red[3]); } P.outline(); } },
  wd_lamps: {span: 1, hang: [12, 24], draw(P, v){ P.r(1, 12, 14, 1, R.iron[1], R.iron[3]); const M = v % 2 ? R.iron : R.gold;
    for (const x of [2, 7, 12]){ P.p(x + 1, 13, R.iron[2]); P.r(x, 14, 3, 1, M[1], M[3]); P.r(x, 15, 3, 6, M[x === 7 ? 2 : 1], M[3]); P.p(x + 1, 16, '#ffd884'); P.p(x + 1, 17, '#f2b450'); P.r(x - 1, 21, 5, 1, M[2], M[3]); P.p(x + 1, 22, R.iron[2]); }
    P.outline(); P.c.fillStyle = 'rgba(30,24,30,.22)'; P.c.fillRect(2, 3, 13, 8); } },
  wd_antlers: {span: 1, hang: [6, 22], draw(P, v){ P.ring(5, 14, 6, 8, R.oak, R.oak[4]); P.r(6, 15, 4, 6, R.oak[1]); P.r(7, 12, 2, 3, R.leather[1], R.leather[3]);
    const T = R.cream; for (const sx of [-1, 1]){ P.line(8 + sx, 12, 8 + sx*6, 6, T[1], T[3]); P.line(8 + sx*3, 9, 8 + sx*3, 6, T[1], T[3]); P.line(8 + sx*5, 7, 8 + sx*7, 9, T[2], T[3]); if (v % 2) P.line(8 + sx*2, 10, 8 + sx*1, 7, T[1], T[3]); }
    P.outline(); } },
  wd_pelt: {span: 1, hang: [7, 30], draw(P, v){ const F = v % 2 ? R.stone : R.leather; P.line(2, 7, 13, 7, R.oak[2], R.oak[4]);
    for (let y = 8; y < 30; y++){ const hw = y < 11 ? 3 + (y - 8) : y > 26 ? 5 - (y - 26) : y % 6 < 2 ? 6 : 5; for (let x = 8 - hw; x <= 7 + hw; x++) P.p(x, y, (x*3 + y*5) % 7 < 2 ? F[2] : (x + y) % 4 ? F[1] : F[0], F[3]); }
    for (const [x, y] of [[1, 12], [14, 12], [2, 22], [13, 22]]) P.p(x, y, F[2], F[3]); P.outline(); } },
  /* a common room's ceiling beam along its back wall (iq-m5-269, the user: "the mining town's soot-dark beams, and
     smoke-stained ceilings and walls"): the wall plate under the ceiling with the joists' ends over it, a post every third
     cell; v: the timber by country (0 oak, 1 pine, 2 a port's tarred oak, 3 the fen's grey willow, 4 a mining town's beam
     black with soot), +8 a post, +16 over the hearth; a mining town's wall smoke-stained from the ceiling down, the
     heaviest over the fire; laid under the other pieces (dk), no cast shadow but the beam's own */
  wd_beam: {span: 1, hang: [4, 44], wash: 1, draw(P, v){ const k = v & 7, post = v & 8, hot = v & 16, B = BEAM[k] || BEAM[0], T = 4;
    if (k === 4 || hot){ const deep = k === 4 ? (hot ? 34 : 28) : 14, a0 = k === 4 ? (hot ? .86 : .72) : .34;
      for (let y = T + 6; y < Math.min(44, T + 6 + deep); y++){ const t = (y - T - 6)/deep, a = a0*Math.pow(1 - t, 1.3); for (let x = 0; x < 16; x++){ const wob = hot ? Math.abs(x - 8)/8 : 0, n = ((x*7 + y*13) % 5)/12; const aa = Math.max(0, a*(1 - wob*.5) - n*.05); if (aa > .02) P.p(x, y, `rgba(${k === 4 ? '22,18,20' : '40,30,24'},${aa.toFixed(3)})`); } } }
    P.r(0, T, 16, 6, B[1]); P.r(0, T, 16, 1, B[0]); P.r(0, T + 5, 16, 1, B[3]); for (let x = 2; x < 16; x += 5) P.p(x, T + 2 + (x % 3), B[2]);
    P.r(0, T + 6, 16, 1, 'rgba(20,16,34,.35)');
    for (const x of [3, 11]){ P.r(x, T, 3, 3, B[2]); P.p(x, T, B[0]); P.p(x + 2, T + 2, B[3]); }
    if (post){ P.r(6, T + 6, 4, 34 - T, B[1]); P.r(6, T + 6, 1, 34 - T, B[0]); P.r(9, T + 6, 1, 34 - T, B[3]); P.r(10, T + 7, 1, 33 - T, 'rgba(20,16,34,.3)'); P.r(5, T + 6, 6, 2, B[2]); for (let y = T + 12; y < 42; y += 7) P.p(7 + (y % 2), y, B[2]); } } },
  /* a serving hatch through the back wall to the kitchen (iq-m5-269): its oak frame, the shelf with tankards and a loaf,
     the kitchen's warm dark behind, the shutter hooked up */
  /* a gallery along a common room's back wall at the stair's head (iq-m5-269): its floor beam on the joists, turned
     balusters, the rail on top, the rooms' dark doors behind; v odd a door, the timber by country as the beam's */
  wd_gallery: {span: 1, hang: [0, 18], draw(P, v){ const B = BEAM[v >> 1 & 7] || BEAM[0];
    P.r(0, 0, 16, 14, v % 2 ? '#2a2026' : '#3a2e2c'); if (v % 2){ P.r(4, 1, 8, 13, '#1c1618'); P.r(4, 1, 8, 1, B[2]); P.r(10, 7, 1, 1, R.gold[2]); }
    P.r(0, 2, 16, 2, B[1], B[3]); P.r(0, 2, 16, 1, B[0]);
    for (let x = 1; x < 16; x += 3){ P.r(x, 4, 2, 8, B[1], B[3]); P.p(x, 4, B[0]); P.p(x, 7, B[2]); P.p(x + 1, 7, B[3]); }
    P.r(0, 12, 16, 4, B[1], B[3]); P.r(0, 12, 16, 1, B[0]); P.r(0, 15, 16, 1, B[3]); for (const x of [2, 7, 12]) P.r(x, 16, 3, 2, B[2], B[3]); } },
  wd_hatch: {span: 1, hang: [12, 34], draw(P, v){ const F = R.oak; P.r(1, 14, 14, 16, '#2a1c18'); P.r(2, 15, 12, 14, v % 2 ? '#5a3a24' : '#4a3020'); P.r(2, 15, 12, 3, '#6e4628');
    P.ring(1, 12, 14, 3, F); P.ring(0, 12, 2, 20, F); P.ring(14, 12, 2, 20, F); P.ring(0, 29, 16, 3, F);
    for (const x of [3, 7, 11]){ P.r(x, 25, 2, 4, R.iron[2], R.iron[4]); P.p(x, 25, R.iron[0]); } if (v % 2) P.r(6, 26, 3, 3, R.parch[2], R.parch[3]);
    P.r(1, 32, 14, 2, F[1], F[3]); P.r(2, 10, 12, 2, F[2], F[3]); } },
  // the trades' goods on show (iq-m5-273): blades hung on pegs for sale, a longsword, a falchion and a dagger (v odd: an
  // arming sword and a long knife), each its guard, grip and pommel
  wd_blades: {span: 1, hang: [8, 26], draw(P, v){ for (const [y, n, cur] of [[11, 12, 0], [17, 10, 1], [23, 7, 0]]){ const x0 = 2, L = v % 2 && y === 17 ? 11 : n;
      P.p(4, y - 2, R.oak[2], R.oak[4]); P.p(11, y - 2, R.oak[2], R.oak[4]);
      for (let x = 0; x < L; x++){ const dy = cur && x > L - 4 ? -1 : 0; P.p(x0 + 3 + x, y + dy, R.steel[1], R.steel[4]); P.p(x0 + 3 + x, y + 1 + dy, R.steel[2], R.steel[4]); }
      P.r(x0 + 2, y - 1, 1, 4, R.gold[2], R.gold[4]); P.r(x0, y, 2, 2, R.leather[1], R.leather[3]); P.p(x0 - 1, y, R.gold[1], R.gold[4]); }
    P.outline(); } },
  // a painted heater shield for sale before two crossed spears, its field and charge by v (a chevron, a pale or a bend)
  // ---- other guilds' halls (iq-m5-276; src/sim/rivalhall.js): a piece for each guild's ways, in its own arms
  // a builders' guild's plans: an elevation of a tower ruled on a pinned sheet, the square and the dividers hung by it
  wd_plans: {span: 2, hang: [8, 28], draw(P, v){ const x0 = 3, y0 = 8, W = 18, H = 19; P.r(x0, y0, W, H, R.parch[1], R.parch[4]);
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ((x*7 + y*3 + v) % 13 === 0) P.p(x0 + x, y0 + y, R.parch[2]);
    const tx = x0 + 5 + (v % 2)*3, B = R.blue[2]; P.line(tx, y0 + 16, tx, y0 + 6, B); P.line(tx + 6, y0 + 16, tx + 6, y0 + 6, B); P.line(tx, y0 + 6, tx + 3, y0 + 2, B); P.line(tx + 6, y0 + 6, tx + 3, y0 + 2, B);
    for (const yy of [9, 12, 15]) P.line(tx, y0 + yy, tx + 6, y0 + yy, R.blue[1]); P.r(tx + 2, y0 + 13, 2, 3, R.blue[3]); P.line(x0 + 2, y0 + 17, x0 + W - 3, y0 + 17, R.parch[3]);
    for (const [x, y] of [[x0 + 1, y0 + 1], [x0 + W - 2, y0 + 1]]) P.p(x, y, R.iron[1]);
    P.r(x0 + W + 2, y0 + 1, 1, 12, R.steel[2], R.steel[4]); P.r(x0 + W + 2, y0 + 12, 6, 1, R.steel[2], R.steel[4]);      // the square
    P.line(x0 + W + 7, y0 + 2, x0 + W + 5, y0 + 15, R.gold[2], R.gold[4]); P.line(x0 + W + 7, y0 + 2, x0 + W + 9, y0 + 15, R.gold[3], R.gold[4]); P.p(x0 + W + 7, y0 + 1, R.gold[1]);      // the dividers
    P.outline(); } },
  // a merchant guild's tally board: chalked prices in columns on a black board, a bundle of split tally sticks on a nail
  wd_tally: {span: 1, hang: [9, 28], draw(P, v){ P.ring(1, 9, 10, 15, R.oak, R.oak[4]); P.r(2, 10, 8, 13, R.night[2]);
    for (let r0 = 0; r0 < 5; r0++){ const y = 11 + r0*2 + 1; P.r(3, y, 2 + ((r0 + v) % 3), 1, R.cream[1]); P.r(7, y, 2, 1, (r0 + v) % 4 ? R.cream[2] : R.gold[1]); }
    P.p(13, 10, R.iron[2]); for (let k = 0; k < 4; k++){ const x = 11 + k; P.r(x, 11 + (k % 2), 1, 13 - (k % 2), R.oak[k % 2 ? 0 : 1], R.oak[3]); for (let y = 13; y < 23; y += 3) P.p(x, y + (k % 2), R.oak[3]); }
    P.r(11, 15, 4, 1, R.leather[1], R.leather[3]); P.outline(); } },
  // a raider guild's war horns: two curved horns slung on a peg rail by their straps, an axe taken from somebody between
  wd_horns: {span: 1, hang: [7, 26], draw(P, v){ P.r(0, 8, 16, 2, R.oak[1], R.oak[3]); P.p(3, 8, R.iron[2]); P.p(12, 8, R.iron[2]);
    for (const [cx, d] of [[3, 1], [12, -1]]){ for (let k = 0; k < 11; k++){ const x = cx + Math.round(Math.sin(k/10*2.2)*3*d), y = 11 + k, w0 = 1 + Math.floor(k/4); P.r(x - (d < 0 ? w0 - 1 : 0), y, w0, 1, k > 8 ? R.cream[2] : R.cream[k % 3 === 0 ? 0 : 1], R.cream[3]); }
      P.r(cx - 1 + (d > 0 ? 2 : -2), 18, 2, 1, R.gold[2]); P.line(cx, 10, cx + 2*d, 18, R.leather[2], R.leather[3]); }
    P.line(8, 10, 8, 24, R.oak[2], R.oak[4]); P.r(6, 11, 2, 4, R.steel[1], R.steel[4]); P.p(5, 12, R.steel[2]); P.p(5, 13, R.steel[2]);
    P.outline(); } },
  // a glory-seeking guild's victory roll: a scroll of their deeds hanging under a laurel wreath, ribbons in their colours
  wd_laurels: {span: 1, hang: [6, 30], draw(P, v){ const [A, B] = ARMS.cols;
    for (let k = 0; k < 18; k++){ const a = Math.PI*(.15 + k/17*1.7), x = 8 + Math.round(Math.cos(a)*5), y = 11 - Math.round(Math.sin(a)*4) + 1; P.p(x, y, k % 3 ? R.herb[1] : R.herb[0], R.herb[3]); if (k % 2) P.p(x + (x < 8 ? -1 : 1), y, R.herb[2], R.herb[3]); }
    P.r(7, 15, 3, 2, A, R.dark[3]); P.line(7, 16, 4, 20, A); P.line(9, 16, 12, 20, B);
    P.r(4, 18, 9, 2, R.parch[0], R.parch[4]); P.r(5, 20, 7, 9, R.parch[1], R.parch[4]); P.r(4, 29, 9, 1, R.parch[2], R.parch[4]);
    for (let y = 21; y < 28; y += 2) P.r(6, y, 3 + ((y + v) % 3), 1, R.parch[3]); P.p(10, 27, '#a8303a');
    P.outline(); } },
  wd_heater: {span: 1, hang: [5, 30], draw(P, v){ const F = [R.red, R.blue, R.green, R.gold][v % 4], C = [R.cream, R.gold, R.cream, R.red][v % 4], ch = (v >> 2) % 3;
    P.line(1, 5, 14, 29, R.oak[1], R.oak[3]); P.line(14, 5, 1, 29, R.oak[2], R.oak[4]); P.r(0, 4, 2, 2, R.steel[1], R.steel[4]); P.r(14, 4, 2, 2, R.steel[1], R.steel[4]);
    for (let y = 0; y < 14; y++){ const half = y < 8 ? 5 : Math.max(1, 5 - Math.ceil((y - 7)*.8)); for (let x = -half; x < half; x++){ const X = 8 + x, Y = 11 + y;
      const on = ch === 0 ? Math.abs(y - 6 - Math.abs(x + .5)*.9) < 1.3 : ch === 1 ? Math.abs(x + .5) < 1.6 : Math.abs(x - y + 6) < 1.4;
      P.p(X, Y, on ? C[1] : (x < -half + 1 ? F[0] : x >= half - 1 ? F[2] : F[1]), F[3]); } }
    P.r(7, 16, 2, 2, R.iron[1], R.iron[4]); P.outline(); } },
  // the smith's board of work: horseshoes on their nails in two rows, a pair of new hinges and a latch
  wd_shoes: {span: 1, hang: [12, 26], draw(P, v){ P.r(1, 12, 14, 13, R.oak[2], R.oak[4]); P.r(1, 12, 14, 1, R.oak[1], R.oak[4]); P.r(1, 18, 14, 1, R.oak[3]);
    for (const [x, y] of [[2, 14], [6, 14], [10, 14], [3, 20], [7, 20]]){ P.r(x, y, 1, 4, R.iron[1], R.iron[4]); P.r(x + 2, y, 1, 4, R.iron[2], R.iron[4]); P.p(x + 1, y + 3, R.iron[2], R.iron[4]); P.p(x + 1, y - 1, R.iron[3]); }
    P.r(11, 20, 3, 1, R.iron[1], R.iron[4]); P.r(11, 22, 3, 1, R.iron[2], R.iron[4]); P.p(11, 21, R.iron[3]); P.outline(); } },
  wd_panel: {span: 1, hang: [20, 44], draw(P, v){ P.r(0, 20, 16, 24, R.dark[1], R.dark[3]); P.r(0, 20, 16, 1, R.gold[1], R.gold[3]); P.r(0, 21, 16, 1, R.dark[0]);
    for (const x0 of [1, 9]){ P.r(x0, 23, 6, 17, R.oak[2]); P.r(x0, 23, 6, 1, R.oak[1]); P.r(x0, 23, 1, 17, R.oak[1]); P.r(x0 + 5, 23, 1, 17, R.oak[3]); for (let y = 25; y < 38; y += 2) P.p(x0 + 2 + (y >> 1) % 2, y, R.oak[3]); }
    if (v % 2){ P.r(5, 26, 6, 4, R.gold[1], R.gold[3]); P.r(6, 27, 4, 1, R.gold[3]); } P.r(0, 41, 16, 3, R.dark[2], R.dark[3]); } }};
/* the guild's livery in the Quarter (iq-m5-345; the user, 28 Nov: "ensure liveries are actually visible on the guild
   grounds"): the standard at the high table and a livery hanging, in the guild's colours and arms (view/guildlivery.js
   hangLivery hangs them) */
const tint = (c, k, add) => { const v = parseInt(String(c).slice(1), 16); return '#' + [v >> 16 & 255, v >> 8 & 255, v & 255].map((q, i) => Math.max(0, Math.min(255, Math.round(q*k + (add ? add[i] : 0)))).toString(16).padStart(2, '0')).join(''); };
const colRamp = c => [tint(c, 1.18, [22, 16, 6]), tint(c, 1), tint(c, .74, [0, 0, 8]), tint(c, .46, [0, 0, 10])];
Object.assign(PIECES, {
  // the standard behind the high seat: a gilt crossbar with finials on a short staff, a great swallowtail in the arms,
  // a gold fringe on its tails, two tassels on their cords
  wd_standard: {span: 1, hang: [1, 40], draw(P, v){ P.r(7, 0, 2, 3, R.gold[1], R.gold[4]); P.p(7, 0, R.gold[0]); P.r(1, 3, 14, 2, R.gold[2], R.gold[4]); P.r(1, 3, 14, 1, R.gold[1]); P.p(0, 3, R.gold[0], R.gold[4]); P.p(15, 3, R.gold[1], R.gold[4]);
    P.p(1, 5, R.gold[2], R.gold[4]); P.p(1, 6, R.gold[1], R.gold[4]); P.p(1, 7, R.gold[3], R.gold[4]); P.p(14, 5, R.gold[2], R.gold[4]); P.p(14, 6, R.gold[1], R.gold[4]); P.p(14, 7, R.gold[3], R.gold[4]); P.outline();
    const S = cloth(ARMS.design, ARMS.cols, 12, 30, 'tail'); P.c.drawImage(S, 1, 5);
    for (let x = 2; x < 14; x++) if ((x & 1) && x !== 7) { P.c.fillStyle = R.gold[(x >> 1) % 2 ? 1 : 2]; P.c.fillRect(x, 33 + (Math.abs(x - 7.5) > 3 ? 2 : 0), 1, 2); } } },
  // a livery hanging: a long cloth in the guild's two colours, divided down the middle, the arms on a roundel at its head, a
  // rod with knobs and a fringe, for each room's back wall
  wd_livery: {span: 1, hang: [5, 34], draw(P, v){ const A = colRamp(ARMS.cols[0]), B = colRamp(ARMS.cols[1]);
    P.r(2, 5, 12, 1, R.oak[1], R.oak[3]); P.p(1, 5, R.gold[1], R.gold[4]); P.p(14, 5, R.gold[1], R.gold[4]);
    for (let y = 6; y < 32; y++) for (let x = 3; x < 13; x++){ const left = x < 8, C = left ? A : B, lit = x === 3 || x === 8 ? 0 : x === 7 || x === 12 ? 2 : 1; P.p(x, y, y > 29 && (x & 1) ? C[2] : C[lit], C[3]); }
    for (let x = 3; x < 13; x++) P.p(x, 32, (x & 1) ? R.gold[1] : R.gold[2], R.gold[4]);
    P.outline(); const S = cloth(ARMS.design, ARMS.cols, 6, 7, 'hang'); P.c.drawImage(S, 4, 9); } }});
export const WALL_PIECES = Object.keys(PIECES);
export const pieceSpan = t => (PIECES[t] && PIECES[t].span) || 1;
/* how high a piece hangs: [its top, its bottom] in pixels down from the wall's top (WALL high); for the scale checks */
export const pieceHang = t => PIECES[t] && PIECES[t].hang;
export { WALL as WALL_PX };

/* a piece painted face-on, with its cast shadow on the wall (the light from the upper left: below and to the right), and
   the west wall's face (R) a step darker, as the wall's own sprite is (it faces away from the light) */
const ART = new Map();
export function pieceArt(type, v, face){ const key = type + ':' + v + ':' + face + ':' + ARMS.key + ((type === 'wd_window' || type === 'wd_rose') && NIGHT ? ':n' : '') + (type === 'wd_taken' ? ':' + TAKEN_KEY : '') + (type === 'wd_ascbanner' || type === 'wd_asclikeness' ? ':' + ASCW_KEY : ''); let A = ART.get(key); if (A) return A;
  const D = PIECES[type]; if (!D) return null; const w = FACE*D.span, P = painter(w, WALL); D.draw(P, v | 0);
  const out = mk(w, WALL), c = out.getContext('2d');
  const sh = mk(w, WALL), s = sh.getContext('2d'); s.drawImage(P.cv, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = SHADOW; s.fillRect(0, 0, w, WALL);
  if (!D.wash){ c.globalAlpha = .55; c.drawImage(sh, 2, 2); c.globalAlpha = .35; c.drawImage(sh, 1, 3); c.drawImage(sh, 3, 1); } c.globalAlpha = 1; c.drawImage(P.cv, 0, 0);
  if (face === 'R'){ c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(28,22,46,.2)'; c.fillRect(0, 0, w, WALL); c.globalCompositeOperation = 'source-over'; }
  if (ART.size > 300) ART.delete(ART.keys().next().value); ART.set(key, out); return out; }

/* a piece laid on its wall's 2:1 slope a pixel column at a time (so it stays crisp), kept with the painted piece */
const LAID = new WeakMap();
function laid(A, w, sl){ let K = LAID.get(A); if (K) return K; const H2 = WALL + Math.ceil(w/2), lift = sl > 0 ? 0 : Math.floor((w - 1)/2); K = mk(w, H2); const c = K.getContext('2d');
  for (let u = 0; u < w; u++) c.drawImage(A, u, 0, 1, WALL, u, lift + sl*Math.floor(u/2), 1, WALL); LAID.set(A, K); return K; }
/* any small board laid on a wall face's 2:1 slope the same way (sl 1 a face L, -1 its mirror; view/guildlivery.js shields) */
export function slanted(A, sl){ const w = A.width, h = A.height, lift = sl > 0 ? 0 : Math.floor((w - 1)/2), K = mk(w, h + Math.ceil(w/2)), c = K.getContext('2d');
  for (let u = 0; u < w; u++) c.drawImage(A, u, 0, 1, h, u, lift + sl*Math.floor(u/2), 1, h); return K; }
/* where a piece's own flame burns on screen (a sconce's candle), for its light (view/world.js) */
export function pieceFlame(dc, x, y){ const D = PIECES[dc.type]; if (!D || !D.flame) return null; const span = D.span, sl = dc.face === 'L' ? 1 : -1;
  const ox = Math.round(dc.face === 'L' ? x - 16 : x - 16*(span - 1)), oy = Math.round(dc.face === 'L' ? y + 8 : y + 16 + 8*(span - 1)), u = Math.round(D.flame[0]);
  return [ox + u, oy - WALL + sl*Math.floor(u/2) + D.flame[1]]; }
/* draw a piece on its wall face. (x, y): the cell's place on screen (view/world.js S(c, r), the floor diamond's top);
   L: the north wall's inside face, sloping down to the right; R: the west wall's, sloping up to the right (a two-cell
   piece on R runs on to the next cell along, r + 1, down to the left). Laid a column at a time on the 2:1 step */
/* another guild's arms for the pieces hung in its own hall (iq-m5-276): a deco entry carrying `arms` is painted in them,
   ours put back after */
export const armsOf = (design, cols) => ({design: design || {div: 'plain', em: 'none'}, cols: cols || ['#444444', '#cccccc'], key: (design ? design.div + '/' + design.em : '') + ':' + (cols || []).join('')});
export function drawWallPiece(g, dc, x, y, now){
  if (dc.arms && dc.arms.key !== ARMS.key){ const keep = ARMS; ARMS = dc.arms; try { drawWallPiece(g, Object.assign({}, dc, {arms: null}), x, y, now); } finally { ARMS = keep; } return; }
  const A = pieceArt(dc.type, dc.v, dc.face); if (!A) return; const span = pieceSpan(dc.type), w = FACE*span;
  let ox, oy, sl; if (dc.face === 'L'){ ox = x - 16; oy = y + 8; sl = 1; } else { ox = x - 16*(span - 1); oy = y + 16 + 8*(span - 1); sl = -1; }
  ox = Math.round(ox); oy = Math.round(oy);
  const K = laid(A, w, sl), lift = sl > 0 ? 0 : Math.floor((w - 1)/2); g.drawImage(K, ox, oy - WALL - lift);      // (laid on its slope once, then one image a frame)
  const D = PIECES[dc.type]; if (D.flame){ const [X, Y] = pieceFlame(dc, x, y);
    const f = .5 + .5*Math.sin(now*9 + x*.37), F = R.fire; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,170,80,.16)'; g.beginPath(); g.arc(X, Y - 1, 6 + f, 0, 7); g.fill(); g.restore();
    g.fillStyle = F[2]; g.fillRect(X - 1, Y - 3, 2, 3); g.fillStyle = F[1]; g.fillRect(X - 1, Y - 4 - Math.round(f), 1, 2 + Math.round(f)); g.fillStyle = F[0]; g.fillRect(X, Y - 2, 1, 1); }
}
