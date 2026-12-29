/* What somebody carries for somebody else, drawn big enough to know at a glance (view/onwayview.js): a hive tied on a back
   with its bees about it, a wicker coop with the hens' heads out of it, a sack over a shoulder, a letter with its seal at the
   belt, a cradle slung from a pole between two; and a horse led on a rope. A figure's load is e.load {k, on, slide}: on
   'back' (behind them from the front, over them from behind), 'shoulder', 'belt', or 'arms' (held out before them, slide
   pixels towards whoever takes it). View only: read from the figure as it is drawn, nothing kept. */
import { ledHorse } from './propart.js';

const WICK = ['#e6c47e', '#c09450', '#8a6232', '#4e3418'], STRAW = ['#f4d88e', '#d6a950', '#a4742e', '#5e3c18'], CORD = '#6a4626';
const CLOTH = {seed: ['#dcb988', '#bd9462', '#8f6a42', '#543a24'], flour: ['#fbf4e2', '#e2d6bc', '#b3a488', '#6e6048']};
const HEN = [['#fdf6e6', '#d8c8a8'], ['#c8743a', '#8a4422'], ['#7a5a48', '#4a342a']];
export const LOAD_SIZE = {bees: [17, 17], hens: [20, 16], seed: [20, 18], flour: [18, 19], letter: [12, 9], cradle: [21, 17]};

/* a load's still part, painted once: its left foot corner at (0, h) */
const SHAPE = {
  bees(R){ for (let r = 0; r < 14; r++){ const w = Math.round(3 + 11*Math.sqrt(Math.min(1, (r + .6)/9))) | 1, x = 8 - (w >> 1), band = r % 3; R(x, r, w, 1, STRAW[band === 2 ? 2 : band]); R(x, r, 1, 1, STRAW[2]); R(x + w - Math.ceil(w*.3), r, Math.ceil(w*.3), 1, STRAW[band === 2 ? 3 : 2]); R(x + w, r, 1, 1, STRAW[3]); }
    R(7, 0, 3, 1, STRAW[0]); R(6, 10, 4, 3, '#2e1c0c'); R(6, 10, 1, 1, STRAW[2]); R(9, 10, 1, 1, STRAW[2]); R(0, 14, 17, 2, WICK[1]); R(0, 14, 17, 1, WICK[0]); R(0, 16, 17, 1, WICK[3]); R(3, 3, 1, 11, CORD); R(12, 2, 1, 12, CORD); },      // the straw in rings, its door, the board under it and the two cords
  hens(R){ R(0, 4, 20, 12, '#2c1e12'); for (const [x, c] of [[2, 0], [8, 1], [14, 2]]){ R(x, 6, 4, 8, HEN[c][1]); R(x, 6, 3, 5, HEN[c][0]); } for (let x = 1; x < 19; x += 3) R(x, 5, 1, 10, WICK[x < 11 ? 0 : 1]); for (const y of [4, 9, 14]){ R(0, y, 20, 2, WICK[1]); R(0, y, 20, 1, WICK[0]); R(14, y, 6, 1, WICK[1]); R(14, y + 1, 6, 1, WICK[2]); } R(0, 4, 1, 12, WICK[1]); R(19, 4, 1, 12, WICK[3]); R(0, 15, 20, 1, WICK[3]); },
  
  seed(R){ const C = CLOTH.seed, L = [5, 3, 1, 0, 0, 0, 0, 0, 0, 1, 2, 4], E = [11, 13, 14, 15, 15, 15, 15, 15, 14, 14, 13, 11];
    L.forEach((a, i) => { const y = i + 6, b = E[i], w = b - a; R(a, y, w, 1, C[1]); R(a + 1, y, Math.round(w*.35), 1, C[0]); R(b - Math.ceil(w*.27), y, Math.ceil(w*.27), 1, C[2]); R(a, y, 1, 1, i > 3 ? C[2] : C[1]); R(b - 1, y, 1, 1, C[3]); }); R(4, 17, 8, 1, C[3]);
    R(9, 5, 5, 1, C[1]); R(11, 4, 4, 1, C[1]); R(13, 5, 2, 1, C[2]); R(13, 3, 3, 1, CORD); R(14, 4, 2, 1, CORD); R(13, 3, 1, 1, '#a07040'); R(14, 2, 3, 1, C[0]); R(15, 3, 2, 1, C[2]);      // gathered to a neck and tied
    for (const [x, y] of [[15, 1], [16, 0], [17, 2], [18, 1], [19, 0], [18, 3], [19, 3]]){ R(x, y, 1, 2, '#c8922a'); R(x, y, 1, 1, '#fbe28a'); } R(9, 8, 1, 3, C[2]); R(11, 7, 1, 3, C[2]); R(7, 9, 1, 2, C[2]); R(3, 14, 4, 1, C[2]); },      // the seed's own ears out of it
  flour(R){ const C = CLOTH.flour, L = [4, 2, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2], E = [13, 15, 16, 16, 17, 17, 17, 17, 17, 17, 17, 17, 16, 15];
    L.forEach((a, i) => { const y = i + 5, b = E[i], w = b - a; R(a - 1 < 0 ? 0 : a - 1, y, w + 2 > 18 ? 18 : w + 2, 1, C[3]); R(a + 1, y, w - 1, 1, C[1]); R(a + 1, y, Math.round(w*.4), 1, C[0]); R(b - 4, y, 3, 1, C[2]); }); R(3, 18, 12, 1, C[3]); R(3, 17, 11, 1, C[2]);
    for (const [x, d] of [[2, -1], [13, 1]]){ R(x, 1, 3, 4, C[3]); R(x + (d < 0 ? 0 : 1), 1, 2, 3, C[1]); R(x + (d < 0 ? 0 : 2), 0, 1, 2, C[0]); R(x, 4, 3, 1, '#a07040'); } R(5, 4, 8, 1, C[3]); R(5, 5, 8, 1, C[2]);      // two tied ears, the mouth sewn between them
    for (let x = 6; x < 13; x += 2) R(x, 4, 1, 2, '#8a5a34'); R(8, 8, 1, 8, '#8a5a34'); for (const y of [9, 11, 13]) for (const d of [-1, 1]) R(8 + d, y, 1, 1, '#c8882e'), R(8 + d*2, y - 1, 1, 1, '#c8882e'); R(8, 7, 1, 2, '#c8882e'); },      // the mill's ear of wheat on its side
  letter(R){ R(0, 0, 12, 9, '#5e4426'); R(1, 1, 10, 7, '#f6ead0'); R(1, 7, 10, 1, '#d8c69c'); for (let i = 0; i < 5; i++){ R(1 + i, 1 + i, 1, 1, '#8e6e40'); R(10 - i, 1 + i, 1, 1, '#8e6e40'); R(2 + i, 1, 8 - 2*i > 0 ? 8 - 2*i : 1, 1, '#fffaf0'); } R(1, 6, 1, 1, '#c8b084'); R(2, 5, 1, 1, '#c8b084'); R(10, 6, 1, 1, '#c8b084'); R(9, 5, 1, 1, '#c8b084'); R(5, 3, 2, 4, '#b8281e'); R(4, 4, 4, 2, '#b8281e'); R(5, 4, 1, 1, '#ff8a72'); R(7, 5, 1, 1, '#7a1410'); R(5, 6, 2, 1, '#7a1410'); },      // folded over to a point, and the wax on the point
  cradle(R){ R(1, 6, 18, 8, WICK[1]); R(1, 6, 18, 1, WICK[0]); for (let x = 3; x < 19; x += 3) R(x, 8, 1, 5, WICK[2]); R(1, 10, 18, 1, WICK[2]); R(0, 6, 1, 7, WICK[2]); R(19, 6, 1, 7, WICK[3]); R(2, 14, 16, 1, WICK[3]);
    R(1, 1, 8, 6, WICK[1]); R(2, 0, 6, 1, WICK[0]); R(1, 1, 1, 5, WICK[0]); R(8, 2, 1, 5, WICK[2]); R(4, 3, 5, 4, '#3a2616'); R(5, 4, 4, 3, '#f0c8a0'); R(6, 5, 1, 1, '#4a2e22'); R(8, 5, 1, 1, '#4a2e22'); R(9, 5, 10, 3, '#c8443a'); R(9, 5, 10, 1, '#ee8068'); R(9, 5, 2, 2, '#fbf2e0'); R(14, 6, 1, 2, '#fbf2e0');      // its hood, the small face in it, a red blanket with a white hem
    R(1, 15, 3, 1, WICK[2]); R(16, 15, 3, 1, WICK[2]); R(3, 16, 14, 1, WICK[3]); }};

const CACHE = new Map();
function still(k){ let c = CACHE.get(k); if (c) return c; const [w, h] = LOAD_SIZE[k]; c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); SHAPE[k]((x, y, a, b, col) => { q.fillStyle = col; q.fillRect(Math.round(x), Math.round(y), a, b); }); CACHE.set(k, c); return c; }
/* laid with its left foot corner at (x, y), and what lives in it: the hens' heads up and down, the bees */
function lay(g, k, x, y, now, seed, fc = 1){ const [w, h] = LOAD_SIZE[k]; x = Math.round(x); y = Math.round(y) - h;
  if (k === 'hens') for (let i = 0; i < 3; i++){ const T = now*1.3 + i*2.1 + seed, up = Math.sin(T) > -.6 ? 6 : 3, turn = Math.sin(T*.7 + i) > 0 ? 1 : -1, hx = x + 3 + i*6, hy = y + 5 - up, [a, b] = HEN[i], R = (dx, dy, p, q, c) => { g.fillStyle = c; g.fillRect(hx + dx, hy + dy, p, q); };
    R(0, 1, 3, 7, a); R(turn > 0 ? 0 : 2, 2, 1, 6, b); R(0, 0, 3, 1, a); R(1, -1, 2, 1, '#e03a2c'); R(1, 0, 1, 1, '#e03a2c'); R(turn > 0 ? 3 : -1, 1, 1, 1, '#f0b030'); R(turn > 0 ? 2 : 0, 1, 1, 1, '#1a120c'); }
  if (typeof document !== 'undefined') { if (fc < 0){ g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(still(k), 0, 0); g.restore(); } else g.drawImage(still(k), x, y); }
  if (k === 'bees') for (let i = 0; i < 6; i++){ const T = now*(1.5 + i*.23) + i*1.7 + seed, bx = Math.round(x + w/2 + Math.cos(T)*(9 + i % 3*2) + Math.sin(T*2.3)*2), by = Math.round(y + 5 + Math.sin(T*1.4)*8 - i % 2*3); g.fillStyle = '#2a1a0a'; g.fillRect(bx, by, 2, 1); g.fillStyle = '#ffd23c'; g.fillRect(bx, by, 1, 1); if (Math.floor(now*14 + i) % 2){ g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(bx, by - 1, 1, 1); } } }
const at = (fc, dx, w) => fc > 0 ? dx : -dx - w + 1;      // dx forward along the way they face, to the screen's left end
const seedOf = e => (String(e.name || e.id).length*7) % 11;
/* the hands under a load held out, a sleeve to each from whoever stands at that side */
function hands(g, k, x, y){ const [w] = LOAD_SIZE[k]; x = Math.round(x); y = Math.round(y); for (const [dx, sg] of [[0, -1], [w - 5, 1]]){
  for (let i = 0; i < 9; i++){ const a = sg < 0 ? x + dx + 1 - i : x + dx + 3 + i, b = y - 3 - Math.round(i*.75); g.fillStyle = '#2a1c16'; g.fillRect(a, b - 1, 1, 5); g.fillStyle = i < 2 ? '#8a6a48' : i % 3 ? '#6a5240' : '#5c4636'; g.fillRect(a, b, 1, 3); }
  const f = x + dx + (sg < 0 ? 1 : 0); g.fillStyle = '#3a241a'; g.fillRect(f, y - 4, 4, 5); g.fillStyle = '#c08a64'; g.fillRect(f, y - 3, 4, 3); g.fillStyle = '#e0ac84'; g.fillRect(f + (sg < 0 ? 0 : 1), y - 3, 3, 1); g.fillStyle = '#8a5a40'; g.fillRect(f + 1, y - 1, 1, 1); g.fillRect(f + 3, y - 2, 1, 2); } }
/* before the figure: a load on the back of somebody seen from the front */
export function loadUnder(g, e, bx, by, fc, now, back){ const L = e.load; if (!L || !['back', 'shoulder'].includes(L.on) || back) return; const [w] = LOAD_SIZE[L.k]; if (L.on === 'shoulder'){ lay(g, L.k, bx + at(fc, -w + 5, w), by - 11 + (L.bob || 0), now, 0, fc); return; }
  const x = bx + at(fc, -w + 1, w), y = by - 11 + (L.bob || 0); g.fillStyle = 'rgba(10,14,14,.26)'; g.beginPath(); g.ellipse(x + w/2, by + 1, w*.5, 3.2, 0, 0, 7); g.fill(); lay(g, L.k, x, y, now, seedOf(e)); }
/* after it: over the back seen from behind, over the shoulder, at the belt, in the arms; and the straps across the chest */
export function loadOver(g, e, RG, fc, now){ const L = e.load; if (!L) return; const x = RG.x + (RG.body ? RG.body[0] : 0), y = RG.y + (RG.body ? RG.body[1] : 0), [w] = LOAD_SIZE[L.k], back = RG.view === 'back'; L.bob = RG.body ? RG.body[1] : 0; L.seen = back;
  if (L.on === 'hand'){ const u = L.who, dx = (u.x - e.x) - (u.y - e.y), dy = (u.x - e.x) + (u.y - e.y), ax = x + Math.sign(dx)*4, ay = y - 12, cx = x + dx*16 - Math.sign(dx)*3, cy = y + dy*8 - 11; for (let i = 0; i <= 8; i++){ g.fillStyle = i < 3 ? '#5a4030' : i < 6 ? '#e6b48c' : L.sleeve || '#b8483c'; g.fillRect(Math.round(ax + (cx - ax)*i/8), Math.round(ay + (cy - ay)*i/8 + Math.sin(i/8*Math.PI)*2), 2, 2); } return; }
  if (L.on === 'legs'){ if (!back && L.at > .8) for (const sg of [-1, 1]){ const a = x + sg*6 - 1, b = y - 21 + (Math.sin(now*3.1 + sg) > .6 ? 1 : 0), R = (c, q, w, u, h) => { g.fillStyle = c; g.fillRect(q, w, u, h); }; R('#1e1410', a - 1, b - 1, 5, 10); R('#565a72', a, b, 3, 3); R('#e8b890', a, b + 3, 3, 4); R('#b8805c', a + 2, b + 3, 1, 4); R('#1e1410', sg < 0 ? a - 2 : a, b + 6, 5, 4); R('#8a5228', sg < 0 ? a - 1 : a, b + 7, 4, 2);
    R('#5a2222', x + sg*5 - 1, y - 33, 3, 5); R('#c04c44', x + sg*5 - 1, y - 33, 2, 4); R('#e8b890', x + sg*4 - 1, y - 29, 3, 2); } return; }      /* a small child's bare legs over the shoulders, its hands on the helm */
  if (L.on === 'arms'){ if (!back){ const X = x + at(fc, 3 + (L.slide || 0), w), Y = y - (LOAD_SIZE[L.k][1] > 14 ? 3 : 7); g.fillStyle = 'rgba(10,14,14,.26)'; g.beginPath(); g.ellipse(X + w/2, y + 1, w*.5, 3.2, 0, 0, 7); g.fill(); lay(g, L.k, X, Y, now, seedOf(e)); if (w > 11) hands(g, L.k, X, Y); } return; }
  if (L.on === 'belt'){ lay(g, L.k, x + at(fc, back ? -9 : -3, w), y - 7, now, 0); return; }
  if (L.on === 'pole') return;
  if (L.on === 'shoulder'){ const f = L.k === 'flour'; if (back) lay(g, L.k, x + at(fc, -w + 8, w), y - 11, now, 0, fc); if (f && now % 3 < .9) for (let i = 0; i < 4; i++){ g.fillStyle = `rgba(250,244,230,${(.6 - now % 3*.6).toFixed(2)})`; g.fillRect(Math.round(x + at(fc, -9 - i*3, 1)), Math.round(y - 13 + now % 3*9 + i % 2*3), 1, 1); } return; }
  if (back){ lay(g, L.k, x - (w >> 1), y - 10, now, seedOf(e)); return; }
  /* from the load's top over the shoulder and across the chest, and back under the arm */
  const top = y - 10 - Math.min(13, LOAD_SIZE[L.k][1] - 3), P = [[-6, top - y], [-1, -19], [4, -16], [1, -9], [-4, -7]]; for (const [o, c] of [[2, '#2e1c0e'], [1, '#9a6430'], [0, '#e0a860']]){ g.fillStyle = c; for (let i = 0; i + 1 < P.length; i++){ const [a, b] = P[i], [p, q] = P[i + 1], n = Math.max(Math.abs(p - a), Math.abs(q - b)); for (let k = 0; k <= n; k++) g.fillRect(Math.round(x + at(fc, a + (p - a)*k/n, 1)), Math.round(y + b + (q - b)*k/n) + o, 1, 1); } } }

/* a rope from a hand to where it is tied, sagging by its slack */
function rope(g, a, b, sag){ const bow = Math.abs(b[0] - a[0]) < 16 ? -sag*.8 : 0, n = Math.max(6, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]) + sag*4))); for (const [o, c] of [[2, '#3a2614'], [1, '#a8804c'], [0, '#ecd09a']]){ g.fillStyle = c; for (let i = 0; i <= n; i++){ const t = i/n; g.fillRect(Math.round(a[0] + (b[0] - a[0])*t + bow*4*t*(1 - t)), Math.round(a[1] + (b[1] - a[1])*t + sag*4*t*(1 - t)) + o, 1, 1); } } }
/* a horse led by its halter: u.by whoever has the rope, u.mood 'graze', 'balk' or nothing; four beats to its walk by the
   ground it covers, its own small movements when it stands */
export function paintHorse(u){ u.art = () => null; u.paint = (g, x, y, S) => { const now = performance.now()/1000, moving = Math.hypot(u.x - u.px, u.y - u.py) > .002, dir = u.facing >= 0 ? 0 : 2, beat = Math.floor(u.anim.walk/1.6/.3) % 4;
    const T = now % 9, pose = moving ? 'walk' + beat : u.mood === 'balk' ? 'balk' : u.mood === 'graze' ? (T < 6 ? T % 1.1 < .55 ? 'graze' : 'graze2' : T < 7 ? 'tail' : 'stand') : T < 5 ? 'stand' : T < 5.6 ? 'tail' : T < 7 ? 'look' : T < 7.4 ? 'stamp' : 'tail2';
    const A = ledHorse(u.coat || 'chestnut', dir, pose); for (const [L, W, a] of [[17, 7, .16], [13, 4.5, .24]]){ g.fillStyle = `rgba(10,14,14,${a})`; g.beginPath(); g.ellipse(x, y + 1, L, W, .46, 0, 7); g.fill(); } if (A.sh) g.drawImage(A.sh.cv, Math.round(x - A.shx), Math.round(y - A.shy)); g.drawImage(A.cv, Math.round(x - A.ax), Math.round(y - A.ay));
    if (u.by && u.by.ax !== null){ const [hx, hy] = S(u.by.x, u.by.y), d = Math.hypot(hx - x, hy - y); if (d < 90) rope(g, [hx + (hx < x ? 7 : -7), hy - 11], [x + A.mx, y + A.my], u.mood === 'balk' ? 0 : Math.max(5, 9 - d/7)); if (d < 90){ const fx = hx + (hx < x ? 6 : -8); g.fillStyle = '#2e1a10'; g.fillRect(fx - 1, hy - 13, 5, 5); g.fillStyle = '#e0a880'; g.fillRect(fx, hy - 12, 3, 3); }; } }; }
/* a cradle on its pole between two shoulders (u.pair, the one in front first), rocking as they go; or stood on the grass */
export function paintCradle(u){ u.art = () => null; u.paint = (g, x, y, S) => { const now = performance.now()/1000, [w] = LOAD_SIZE.cradle;
    if (!u.pair){ g.fillStyle = 'rgba(10,14,14,.3)'; g.beginPath(); g.ellipse(x + 1, y, 12, 4, 0, 0, 7); g.fill(); lay(g, 'cradle', x - (w >> 1), y + 2, now, 0); return; }
    const [a, b] = u.pair.map(h => { const [hx, hy] = S(h.x, h.y); return [Math.round(hx), Math.round(hy) - 21]; }), dx = a[0] - b[0], dy = a[1] - b[1], L = Math.hypot(dx, dy) || 1, ex = dx/L*5, ey = dy/L*5, n = Math.ceil(L + 10), moving = Math.hypot(u.x - u.px, u.y - u.py) > .002, sway = Math.sin(now*(moving ? 4.4 : 1.5))*(moving ? 1.6 : .7), mx = (a[0] + b[0])/2, my = (a[1] + b[1])/2;
    g.fillStyle = 'rgba(10,14,14,.24)'; g.beginPath(); g.ellipse(x + 1, y, 10, 3.4, 0, 0, 7); g.fill();
    for (const s of [-7, 7]) for (let i = 0; i < 8; i++){ g.fillStyle = i % 2 ? '#8a6232' : '#e0bc80'; g.fillRect(Math.round(mx + s*(.35 + i*.09) + sway*i/8), Math.round(my + i + s*.12), 1, 1); }
    lay(g, 'cradle', mx - (w >> 1) + sway, my + 21, now, 0);
    for (const [o, c] of [[0, '#c89a5c'], [1, '#8a6034'], [2, '#4a3018']]){ g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(b[0] - ex + (dx + 2*ex)*i/n), Math.round(b[1] - ey + (dy + 2*ey)*i/n) + o, 1, 1); } }; }
