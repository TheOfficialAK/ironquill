/* The other counters' rooms (the shops' polish, 14 Dec; after iq-m5-208): the temple, the shrine, the apothecary, the
   stables, the smithy, the jeweller and the library, each its own room with what says what it is, laid round the
   counter's places (view/scenelayout.js counterLayout: the keeper at the left, the offers on the counter, the stalls):
   - the temple: pale ashlar between round columns, the tall window of coloured glass throwing its colours on the floor
     by day, the altar in its white cloth under the sun disc, its tall candles, a censer swinging on its chain with its
     smoke going up, a hanging of the god's colours;
   - the shrine: rough stone with ivy finding its way up it, the niche and its figure, flowers in a jar, bread and coins
     left as offerings, incense smoke curling, a round opening to the sky;
   - the apothecary: green-washed plaster, herbs drying from the beam, two shelves of jars each with its own fill and
     label, a copper still whose flask bubbles and steams, a jar of leeches that wriggle, a stuffed fish;
   - the stables: boards and posts, the hay rack with its hay, horses in their stalls that shift their weight, swish
     their tails, flick an ear and drop their heads, the tack on its pegs, a lantern, the door open on the day;
   - the smithy: soot-dark stone, the forge's mouth breathing, sparks going up, the bellows working, the anvil before it,
     the quench barrel steaming now and then, tongs and hammers on the rack;
   - the jeweller: panelled walls with a damask band, a glass case whose stones catch the light, the lamp hung low, a
     strongbox in iron straps, the lens on its stand, velvet on the counter;
   - the library: shelves to the beam, every spine its own, the ladder on its rail, books stacked on the floor, a globe
     on its stand, the reading lamp, dust going slowly through the window's light.
   Each room is the town's own (the stone's or the plaster's tone, what stands where, how many horses, the god's colours
   from its seed). Baked once a kind, width and town; what moves is drawn live. View only. */
import { R, ch, shade, plank, post, glow, hs, SH, SH2, WOOD, DARKWOOD, OAK, STONE, PALE, ROUGH, SOOT, IRONR, COPPER, BRASSR,
  plasterWall, stoneWall, boardWall, floorBoards, floorFlags, skirting, windowGlass, shaft, lampGlow, flicker, lantern, candle, flame, fireBed } from './interiors.js';

/* where each kind's window is: {x, y, w, h} of its glass (relative to the scene), or null */
export function counterWindow(kind, w, cy){ if (kind === 'temple') return {x: w - 50, y: 12, w: 22, h: 40};
  if (kind === 'shrine') return {x: w - 44, y: 10, w: 16, h: 16};
  if (kind === 'apothecary') return {x: w - 34, y: 12, w: 18, h: 22};
  if (kind === 'library') return {x: w - 34, y: 10, w: 18, h: 34};
  if (kind === 'jeweller') return {x: w - 32, y: 14, w: 16, h: 18};
  if (kind === 'stables') return {x: 18, y: 10, w: 22, h: 14};     // a high window over the ostler, on the yard
  return null; }
const GOD = [['#c8a040', '#f2e0a0'], ['#4a6aa8', '#d8e0f0'], ['#8a3a3a', '#f0d8c0'], ['#3a7a5a', '#e0f0d0']];
const SPINES = ['#7a2a2a', '#2a4a7a', '#3a6a3a', '#7a5a2a', '#5a2a5a', '#2a5a5a', '#8a7a5a', '#4a3a2a', '#9a4a2a', '#2a2a3a'];
const JARS = ['#5a8a6a', '#8a4a3a', '#c8a050', '#5a6aa8', '#a8a8b0', '#6a4a7a', '#a86a3a', '#4a7a7a'];
const HERB = [['#6a9a4a', '#4a7a32'], ['#8a8a3a', '#6a6a28'], ['#9a6a8a', '#6a4a6a'], ['#a88a4a', '#7a6232'], ['#c8b05a', '#8a7a3a']];

/* ------------------------------------------------------------------ the rooms (baked) */
function column(g, x, y, h, P){ shade(g, x + 4, y + h, 12, 3); ch(g, P[3], x - 2, y, 16, 4, 1); ch(g, P[2], x, y + 4, 12, h - 8, 0); R(g, P[0], x + 2, y + 4, 3, h - 8); R(g, P[1], x + 5, y + 4, 3, h - 8); R(g, P[3], x + 10, y + 4, 2, h - 8); ch(g, P[1], x - 2, y + h - 5, 16, 5, 1); R(g, P[0], x - 1, y + h - 5, 14, 1); }
function archFrame(g, W, P, k = 3){ ch(g, P[3], W.x - 3, W.y - 5, W.w + 6, W.h + 7, k + 1); ch(g, P[1], W.x - 2, W.y - 4, W.w + 4, W.h + 5, k + 1); R(g, P[0], W.x - 2, W.y - 2, 1, W.h + 2); R(g, '#1a1620', W.x, W.y, W.w, W.h); shade(g, W.x - 1, W.y + W.h + 2, W.w + 4, 2); plank(g, W.x - 4, W.y + W.h, W.w + 8, 3, P, 0); }
/* a temple's tall window: a pointed arch in two orders of stone, its glass leaded in small panes, a border of red and blue
   round a field of gold, green and violet, and the god's figure down the middle under a gold halo (baked with the room) */
const archHalf = (r, half) => r < 0 ? -1 : r < 12 ? Math.round(half*Math.pow((r + 1)/12, .5)) : half;
function lancet(g, W, P, gd, seed){ const cx = W.x + (W.w >> 1), hf = W.w >> 1;
  for (let y = W.y - 5; y < W.y + W.h; y++){ for (const [top, half, c] of [[W.y - 5, hf + 3, P[3]], [W.y - 4, hf + 2, P[1]], [W.y, hf, '#2a2430']]){ const a = archHalf(y - top, half); if (a > 0) R(g, c, cx - a, y, a*2, 1); } }      /* (drawlint: baked once a room; the arch row by row) */
  R(g, P[0], cx - hf - 2, W.y + 8, 1, W.h - 8);
  for (let by = W.y + 1, band = 0; by + 3 <= W.y + W.h - 1; by += 4, band++) for (let x = W.x + 1 - (band % 2)*2; x < W.x + W.w; x += 4){
    const a = archHalf(by - W.y, hf), x0 = Math.max(x, cx - a + 1), x1 = Math.min(x + 3, cx + a - 1); if (x1 - x0 < 1) continue;
    const d = Math.abs(x + 1.5 - cx), mid = d < 3, edge = d > hf - 4 || by < W.y + 5 || by > W.y + W.h - 6, k = hs(seed + 'pane' + x + ':' + by);
    const c = mid && by > W.y + 6 && by < W.y + 13 ? '#f0c860' : mid && by >= W.y + 13 && by < W.y + W.h - 6 ? (band % 2 ? gd[0] : gd[1]) : edge ? (band + (x >> 2)) % 2 ? '#b83a3a' : '#3a5ab8' : ['#2e8a6a', '#d8a040', '#6a3a9a', '#2e8a6a'][k % 4];
    R(g, c, x0, by, x1 - x0, 3); R(g, 'rgba(255,255,255,.18)', x0, by, x1 - x0, 1); }      /* (drawlint: baked once a room; the panes) */
  shade(g, W.x - 1, W.y + W.h + 2, W.w + 4, 2); plank(g, W.x - 4, W.y + W.h, W.w + 8, 3, P, 0); }
export const ROOM = {
  temple(g, w, H, cy, seed){ stoneWall(g, 0, 0, w, cy, PALE, seed, 9); const gd = GOD[hs(seed + 'god') % GOD.length];
    for (const cx of [Math.round(w*.3), w - 18]) column(g, cx, 0, cy, PALE);
    const W = counterWindow('temple', w, cy); lancet(g, W, PALE, gd, seed);
    // a hanging in the god's colours on the wall by the keeper
    const tx = 50; ch(g, gd[0], tx, 10, 16, 36, 1); R(g, gd[1], tx + 2, 12, 12, 1); R(g, gd[1], tx + 7, 16, 2, 22); R(g, gd[1], tx + 4, 22, 8, 2); R(g, 'rgba(20,16,34,.28)', tx + 14, 11, 2, 35); for (let i = 0; i < 4; i++) R(g, gd[0], tx + 1 + i*4, 46, 2, 3); R(g, '#c08a2c', tx - 2, 8, 20, 2);
    // the altar, its cloth with a gold edge, two tall candlesticks, the sun disc above
    const ax = Math.round(w*.5) - 4, aw = Math.min(54, W.x - ax - 14); if (aw > 30){ shade(g, ax + 3, cy - 2, aw, 3); ch(g, STONE[1], ax, cy - 24, aw, 24, 1); R(g, STONE[0], ax + 1, cy - 24, aw - 2, 1); R(g, STONE[3], ax + aw - 1, cy - 23, 1, 22);
      ch(g, '#f4f0e6', ax - 2, cy - 26, aw + 4, 4, 1); ch(g, '#dcd6c8', ax + 5, cy - 22, aw - 10, 14, 1); R(g, '#f4f0e6', ax + 5, cy - 22, aw - 10, 1); R(g, gd[0], ax + 5, cy - 9, aw - 10, 1); R(g, gd[0], ax + Math.round(aw/2) - 2, cy - 20, 4, 8);
      for (const sx of [ax + 3, ax + aw - 5]){ R(g, '#c08a2c', sx, cy - 38, 2, 12); R(g, '#f2c55e', sx, cy - 38, 1, 12); ch(g, '#c08a2c', sx - 2, cy - 28, 6, 2, 0); R(g, '#efe6d0', sx, cy - 44, 2, 6); }
      const dx = ax + Math.round(aw/2), dy = cy - 52; for (let a = 0; a < 16; a++){ const r = 11; R(g, a % 2 ? '#c08a2c' : '#e2b04a', dx + Math.round(Math.cos(a*Math.PI/8)*r), dy + Math.round(Math.sin(a*Math.PI/8)*r), 1, 1); }      /* (drawlint: baked once a room; the disc's rays) */
      ch(g, '#e2b04a', dx - 5, dy - 5, 11, 11, 3); ch(g, '#f8d880', dx - 4, dy - 4, 6, 5, 1); R(g, '#9a6a1c', dx + 4, dy - 3, 1, 8); }
    floorFlags(g, 0, cy, w, H - cy, ['#a8a298', '#8a8478', '#6e685e', '#4e4a42'], seed); skirting(g, 0, cy, w, PALE, seed); },
  shrine(g, w, H, cy, seed){ stoneWall(g, 0, 0, w, cy, ROUGH, seed, 10);
    // ivy finding its way up from the floor at the right, and a little at the left
    for (const [x0, h0] of [[w - 12, 70], [46, 36]]){ let x = x0; for (let y = cy - 2; y > cy - h0; y -= 2){ x += ((hs(seed + 'iv' + y + x0) % 3) - 1); R(g, '#3a5a2a', x, y, 1, 2); if (hs(seed + 'lf' + y + x0) % 3 === 0){ ch(g, (hs(seed + y) % 2) ? '#4a7a32' : '#5a8a3a', x + (y % 4 ? 1 : -3), y - 1, 3, 3, 1); } } }      /* (drawlint: baked once a room; the ivy's stem) */
    const W = counterWindow('shrine', w, cy); ch(g, ROUGH[3], W.x - 3, W.y - 3, W.w + 6, W.h + 6, 4); R(g, '#1a1620', W.x, W.y, W.w, W.h);
    // the niche and its figure, the flowers, the offerings on the ledge
    const nx = Math.round(w*.5) - 10; ch(g, ROUGH[3], nx - 1, 10, 26, 46, 5); ch(g, '#2a2620', nx + 1, 14, 22, 40, 5);
    ch(g, '#c8c0b0', nx + 9, 24, 6, 6, 2); ch(g, '#a8a090', nx + 7, 30, 10, 20, 2); R(g, '#d8d2c4', nx + 7, 31, 3, 18); R(g, '#7a7268', nx + 16, 31, 1, 18); R(g, '#e2b04a', nx + 8, 21, 8, 1);
    plank(g, nx - 4, 56, 34, 3, ROUGH, 2, seed + 'ledge');
    const fx = nx + 34; if (fx + 12 < W.x){ ch(g, '#8a6a4a', fx, 48, 8, 8, 1); R(g, '#a88a6a', fx, 48, 2, 8); for (const [ox, oy, c] of [[1, 40, '#e8604c'], [4, 37, '#f2e8a0'], [6, 41, '#a07ad8'], [3, 43, '#6aa84a']]){ R(g, '#5a8a3a', fx + ox, oy + 2, 1, 48 - oy - 2); ch(g, c, fx + ox - 1, oy, 3, 2, 0); } }
    ch(g, '#c8a060', nx - 2, 52, 7, 4, 1); R(g, '#e0c080', nx - 1, 52, 4, 1); R(g, '#e2b04a', nx + 22, 54, 3, 2); R(g, '#c08a2c', nx + 24, 53, 3, 2);
    floorFlags(g, 0, cy, w, H - cy, ['#7a6a58', '#6a5a48', '#544638', '#3a3026'], seed); },
  apothecary(g, w, H, cy, seed){ plasterWall(g, 0, 0, w, cy, ['#ccc8a4', '#aeaa86', '#888468', '#5e5c4a'], seed); plank(g, 0, 0, w, 6, DARKWOOD, 2, seed + 'beam');
    const W = counterWindow('apothecary', w, cy); archFrame(g, W, OAK, 1);
    // herbs drying from the beam: bunches tied at the stalk, head down, each its own length and colour
    for (let x = 52, k = 0; x < W.x - 10; x += 11 + hs(seed + 'hx' + k) % 5, k++){ const c = HERB[hs(seed + 'hc' + k) % HERB.length], len = 9 + hs(seed + 'herb' + k) % 7;
      R(g, '#5e3e22', x + 3, 5, 1, 4); R(g, '#c8b898', x + 2, 9, 3, 2);      /* (drawlint: baked once a room; each bunch row by row, ragged) */
      for (let j = 0; j < len; j++){ const u = j/len, q = hs(seed + 'hr' + k + ':' + j), wd = Math.max(2, Math.round(2 + 5*Math.sin(u*Math.PI*.8)) + (q & 1)), lx = x + 3 - (wd >> 1) + ((q >> 2) % 3 === 0 ? -1 : 0);
        R(g, c[1], lx, 11 + j, wd, 1); R(g, c[0], lx, 11 + j, Math.max(1, wd >> 1), 1); if (u > .5 && (q >> 4) % 3 === 0) R(g, c[1], lx - 1 + ((q >> 6) % 2)*(wd + 1), 11 + j, 1, 2); }
      R(g, c[1], x + 2, 11 + len, 1, 2); R(g, c[1], x + 4, 11 + len, 1, 1 + (k % 2)); }
    // two shelves of jars, each its own glass, fill and label
    for (const sy of [40, 62]){ const sx1 = sy > 50 ? W.x - 52 : W.x - 8; plank(g, 50, sy, sx1 - 50, 3, OAK, 3, seed + sy);
      for (let x = 53, k = 0; x < sx1 - 8; x += 9 + hs(seed + 'jw' + sy + k) % 3, k++){ if (hs(seed + 'gap' + sy + k) % 9 === 0) continue; const hh = 7 + hs(seed + 'jar' + sy + k) % 6, col = JARS[hs(seed + 'jc' + sy + k) % JARS.length], jw = 6 + hs(seed + 'jw2' + k) % 2;
        ch(g, '#d8e0e0', x, sy - hh, jw, hh, 1); R(g, col, x, sy - hh + 3, jw, hh - 3); R(g, '#f0f6f6', x + 1, sy - hh + 1, 1, 2); if (hh > 9) R(g, '#f0f6f6', x + 1, sy - hh + 8, 1, hh - 9); ch(g, '#6a5a4a', x + 1, sy - hh - 2, jw - 2, 2, 0); ch(g, '#efe6d0', x + 1, sy - hh + 4, jw - 2, 3, 1); R(g, '#8a6a4a', x + 2, sy - hh + 5, jw - 4, 1); R(g, 'rgba(20,16,34,.3)', x + jw, sy - hh + 2, 1, hh - 2); } }
    floorBoards(g, 0, cy, w, H - cy, ['#6a4c30', '#4e3622', '#3c2a1a', '#2a1c12'], seed); skirting(g, 0, cy, w, DARKWOOD, seed); },
  stables(g, w, H, cy, seed, n){ boardWall(g, 0, 0, w, cy, ['#9a7a56', '#7e5e40', '#604630', '#422e1e'], seed); plank(g, 0, 0, w, 6, DARKWOOD, 3, seed + 'beam');
    const W = counterWindow('stables', w, cy); ch(g, DARKWOOD[3], W.x - 3, W.y - 3, W.w + 6, W.h + 6, 2); R(g, '#1a1620', W.x, W.y, W.w, W.h); plank(g, W.x - 4, W.y + W.h, W.w + 8, 3, OAK, 2);
    // the tack by the keeper: a saddle on its rail, bridles on pegs
    plank(g, 4, 44, 44, 3, OAK, 2, seed + 'rail'); ch(g, '#7a3e22', 10, 36, 18, 8, 2); R(g, '#a8603a', 11, 36, 15, 2); R(g, '#5a2a14', 26, 38, 2, 6); R(g, '#7a3e22', 18, 44, 2, 8); R(g, '#c8a040', 16, 40, 3, 2);
    for (const px of [36, 42]){ R(g, OAK[3], px, 34, 2, 2); R(g, '#4a2a14', px, 36, 1, 10); R(g, '#4a2a14', px + 1, 44, 2, 1); R(g, '#c8c0b0', px - 1, 40, 3, 2); }
    // the stalls: a post between each, the hay rack along the top with its hay, straw on the floor
    for (let i = 0; i <= n; i++){ const px = 58 + i*60; post(g, px - 2, 8, 5, cy - 8, DARKWOOD); }
    plank(g, 58, 12, n*60, 3, OAK, 2, seed + 'rack'); for (let x = 60; x < 58 + n*60; x += 4) R(g, OAK[2], x, 15, 1, 7);
    for (let x = 60; x < 58 + n*60; x += 3){ const k = hs(seed + 'hay' + x); R(g, k % 3 ? '#c8a850' : '#a8883a', x, 9 + k % 3, 3, 2); if (k % 4 === 0) R(g, '#d8b860', x + 1, 15 + k % 5, 1, 3); }
    R(g, '#6a5230', 0, cy, w, H - cy); for (let i = 0; i < w*2; i++){ const x = hs(seed + 'straw' + i) % w, y = cy + hs(seed + 'sy' + i) % (H - cy); R(g, i % 3 ? '#c8a850' : '#a8883a', x, y, 3, 1); } },      /* (drawlint: baked once a room; the straw) */
  smithy(g, w, H, cy, seed){ stoneWall(g, 0, 0, w, cy, SOOT, seed, 7);
    // the forge at the back right: its brick mouth (the glow is live), its hood rising to the beam
    const fx = w - 64; ch(g, '#3a2c2c', fx - 2, cy - 40, 52, 40, 2); stoneWall(g, fx, cy - 38, 48, 38, ['#8a5a4a', '#6e4436', '#52302a', '#321c18'], seed + 'fg', 5); ch(g, '#140c0c', fx + 10, cy - 28, 28, 16, 4);
    ch(g, SOOT[3], fx + 6, 4, 36, cy - 44, 2); ch(g, SOOT[2], fx + 2, cy - 46, 44, 7, 2); R(g, SOOT[1], fx + 3, cy - 46, 42, 1); for (let y = 8; y < cy - 46; y += 6) R(g, SOOT[2], fx + 8, y, 32, 1);
    // the anvil before the forge, the quench barrel at its left
    const ax = fx - 30; shade(g, ax + 2, cy - 1, 22, 3); ch(g, IRONR[2], ax + 6, cy - 9, 8, 9, 1); ch(g, IRONR[1], ax, cy - 14, 22, 5, 2); R(g, IRONR[0], ax + 2, cy - 14, 18, 1); R(g, IRONR[1], ax - 4, cy - 13, 5, 2); ch(g, OAK[2], ax + 3, cy - 3, 14, 3, 1);
    const qx = ax - 24; shade(g, qx + 2, cy - 1, 18, 3); ch(g, OAK[1], qx, cy - 18, 16, 18, 2); for (const yy of [cy - 15, cy - 5]) R(g, IRONR[2], qx, yy, 16, 2); R(g, '#2a3a4a', qx + 2, cy - 18, 12, 2); R(g, OAK[0], qx + 2, cy - 16, 2, 14);
    // the rack of tongs and hammers on the left
    plank(g, 52, 18, 62, 3, OAK, 2, seed + 'tr'); for (let k = 0; k < 6; k++){ const tx = 56 + k*10; R(g, '#6a6470', tx, 21, 1, 18); R(g, '#8a8490', tx, 21, 1, 3); if (k % 2) ch(g, '#4a4450', tx - 2, 37, 5, 4, 1); else { R(g, '#4a4450', tx - 1, 38, 1, 4); R(g, '#4a4450', tx + 1, 38, 1, 4); } }
    floorFlags(g, 0, cy, w, H - cy, ['#4a4246', '#3a3236', '#2c262a', '#1e1a1e'], seed); },
  jeweller(g, w, H, cy, seed){ R(g, DARKWOOD[2], 0, 0, w, cy); const dam = ['#3a1a2a', '#4a2436'][hs(seed + 'dm') % 2];
    R(g, dam, 0, 8, w, 14); for (let x = 0; x < w; x += 6) for (let y = 10; y < 20; y += 5) R(g, 'rgba(200,160,90,.18)', x + (y % 10 ? 3 : 0), y, 2, 2);      /* (drawlint: baked once a room; the damask's figure) */
    for (let x = 0; x < w; x += 30){ ch(g, DARKWOOD[1], x + 3, 24, 24, cy - 34, 2); R(g, DARKWOOD[0], x + 5, 24, 20, 1); R(g, DARKWOOD[3], x + 26, 26, 1, cy - 38); }
    plank(g, 0, 0, w, 6, DARKWOOD, 2, seed + 'beam'); plank(g, 0, 21, w, 3, OAK, 2, seed + 'rail');
    const W = counterWindow('jeweller', w, cy); archFrame(g, W, OAK, 1);
    // the glass case on the wall: pieces on velvet behind the glass (their glints are live)
    const cx = Math.round(w*.42); ch(g, '#2a1c14', cx - 2, 28, 58, 32, 2); ch(g, '#3a1a2a', cx, 30, 54, 28, 1);
    for (const [ox, oy] of [[6, 38], [18, 46], [30, 38], [42, 46]]){ R(g, '#c08a2c', cx + ox - 1, oy + 4, 7, 1); ch(g, '#5a1a3a', cx + ox, oy + 5, 5, 3, 0); }
    // a strongbox in iron straps under the window
    const sx = W.x - 6; shade(g, sx + 2, cy - 1, 22, 3); ch(g, OAK[2], sx, cy - 14, 20, 14, 1); ch(g, OAK[1], sx, cy - 16, 20, 4, 1); for (const xx of [sx + 3, sx + 15]) R(g, IRONR[2], xx, cy - 16, 2, 16); R(g, '#c08a2c', sx + 9, cy - 10, 3, 3);
    floorBoards(g, 0, cy, w, H - cy, ['#4a3434', '#3a2a2a', '#2e2222', '#201818'], seed); },
  library(g, w, H, cy, seed){ R(g, DARKWOOD[2], 0, 0, w, cy); plank(g, 0, 0, w, 6, DARKWOOD, 2, seed + 'beam');
    const W = counterWindow('library', w, cy); archFrame(g, W, OAK, 2);
    // shelves of books to the beam: spines of every colour and height, a few leaning, a gap here and there
    for (const sy of [26, 48, 70]){ plank(g, 0, sy, W.x - 6, 3, OAK, 2, seed + sy); let x = 2, k = 0;
      while (x < W.x - 10){ const bw = 3 + hs(seed + 'bk' + sy + k) % 3, bh = 10 + hs(seed + 'bh' + sy + k) % 8, c = SPINES[hs(seed + 'bc' + sy + k) % SPINES.length];
        if (hs(seed + 'gap' + sy + k) % 13 === 0){ // a gap, and the book beside it leaning into it
          x += 2; R(g, c, x, sy - bh + 2, bw, bh - 2); R(g, c, x + 1, sy - bh, bw, 2); x += bw + 4; k++; continue; }
        R(g, c, x, sy - bh, bw, bh); R(g, 'rgba(255,240,210,.2)', x, sy - bh, 1, bh); R(g, '#e2b04a', x, sy - bh + 3, bw, 1); if (bh > 14) R(g, '#e2b04a', x, sy - 4, bw, 1); R(g, 'rgba(20,16,34,.35)', x + bw - 1, sy - bh, 1, bh); x += bw + (k % 5 === 4 ? 1 : 0); k++; } }
    // the ladder on its rail against the shelves
    const lx = W.x - 24; R(g, IRONR[1], 0, 8, W.x - 6, 1); ch(g, IRONR[2], lx + 2, 7, 3, 3, 0); R(g, OAK[2], lx, 9, 2, cy - 9); R(g, OAK[2], lx + 12, 9, 2, cy - 9); R(g, OAK[1], lx, 9, 1, cy - 9); for (let y = 16; y < cy; y += 9) plank(g, lx, y, 14, 2, OAK);
    // books stacked on the floor under the window and a globe on its stand
    const bx = W.x + 2; for (let i = 0; i < 4; i++){ const c = SPINES[hs(seed + 'st' + i) % SPINES.length], bw = 14 - (i % 2)*2; ch(g, c, bx + (i % 2), cy - 4 - i*4, bw, 4, 1); R(g, '#efe6d0', bx + (i % 2) + bw - 1, cy - 3 - i*4, 1, 2); }
    const gx = W.x - 46; if (gx > 120){ shade(g, gx, cy - 1, 14, 3); R(g, OAK[2], gx + 6, cy - 10, 2, 10); ch(g, OAK[1], gx + 2, cy - 2, 10, 2, 0); ch(g, '#4a7aa8', gx, cy - 24, 14, 14, 4); ch(g, '#6a9a5a', gx + 3, cy - 21, 5, 4, 1); ch(g, '#7aa868', gx + 8, cy - 16, 4, 3, 1); R(g, '#c08a2c', gx + 13, cy - 25, 1, 16); R(g, 'rgba(255,255,255,.3)', gx + 2, cy - 22, 2, 4); }
    floorBoards(g, 0, cy, w, H - cy, ['#6a4c30', '#4e3622', '#3c2a1a', '#2a1c12'], seed); skirting(g, 0, cy, w, DARKWOOD, seed); }
};
/* ------------------------------------------------------------------ the counters (drawn over the keeper's waist; baked) */
export function counterFront(g, kind, w, H, cy, seed){ const x0 = 6, x1 = w - 6;
  shade(g, x0 + 3, cy + 30, x1 - x0, 5);
  if (kind === 'temple'){ // the altar rail: a stone kerb, turned balusters, the rail on top
    ch(g, STONE[2], x0, cy + 22, x1 - x0, 8, 1); R(g, STONE[1], x0 + 1, cy + 22, x1 - x0 - 2, 1);
    for (let x = x0 + 3; x < x1 - 3; x += 7){ ch(g, PALE[1], x, cy + 4, 4, 18, 1); R(g, PALE[0], x, cy + 5, 1, 16); R(g, PALE[3], x + 3, cy + 5, 1, 16); ch(g, PALE[0], x - 1, cy + 11, 6, 3, 1); }
    plank(g, x0 - 2, cy, x1 - x0 + 4, 4, PALE, 0, seed + 'rail'); R(g, PALE[3], x0 - 1, cy + 4, x1 - x0 + 2, 1); return; }
  if (kind === 'shrine'){ ch(g, ROUGH[2], x0, cy + 4, x1 - x0, 26, 1); for (let x = x0, k = 0; x < x1; x += 16, k++){ ch(g, ROUGH[k % 2 ? 1 : 2], x, cy + 6, 15, 10, 1); ch(g, ROUGH[k % 2 ? 2 : 1], x + 8, cy + 17, 15, 11, 1); }
    plank(g, x0 - 2, cy, x1 - x0 + 4, 4, ROUGH, 0, seed + 'ledge'); return; }
  if (kind === 'stables'){ // the stalls' half-doors and a low rail before the keeper
    ch(g, OAK[2], x0, cy + 6, 46, 24, 1); plank(g, x0, cy + 2, 46, 4, OAK, 0); R(g, OAK[3], x0 + 20, cy + 6, 2, 24);
    for (let x = 58; x < x1; x += 60){ const ww = Math.min(52, x1 - x - 4); if (ww < 10) break; ch(g, OAK[1], x + 2, cy + 6, ww, 24, 1); for (let k = 0; k < ww; k += 6) R(g, OAK[2], x + 2 + k, cy + 6, 1, 24);
      for (let i = 0; i < ww - 2; i += 2) R(g, OAK[2], x + 3 + i, cy + 7 + Math.round(i*20/ww), 2, 2);      /* (drawlint: baked once a room; the door's brace) */
      plank(g, x, cy + 2, ww + 4, 4, OAK, 0); ch(g, IRONR[2], x + ww - 6, cy + 12, 3, 4, 0); }
    return; }
  const P = kind === 'smithy' ? DARKWOOD : kind === 'jeweller' ? ['#7a4a3a', '#5a2e24', '#3e1c16', '#2a100c'] : kind === 'library' ? OAK : WOOD;
  ch(g, P[2], x0, cy + 4, x1 - x0, 28, 1);
  for (let x = x0 + 4; x < x1 - 8; x += 34){ const ww = Math.min(28, x1 - 4 - x); if (ww < 8) break; ch(g, P[1], x, cy + 8, ww, 20, 2); R(g, P[0], x + 2, cy + 8, ww - 4, 1); R(g, P[3], x + 2, cy + 27, ww - 4, 1); R(g, P[3], x + ww - 1, cy + 10, 1, 16);
    if (kind === 'jeweller'){ ch(g, '#c08a2c', x + Math.round(ww/2) - 2, cy + 15, 4, 4, 1); } if (kind === 'library') R(g, P[3], x + 4, cy + 17, ww - 8, 1); }
  if (kind === 'smithy') for (let x = x0 + 10; x < x1; x += 40){ R(g, '#4a4450', x, cy + 4, 3, 28); R(g, '#6a6470', x, cy + 4, 1, 28); }
  plank(g, x0 - 2, cy, x1 - x0 + 4, 4, P, 0, seed + 'top'); R(g, P[3], x0 - 1, cy + 4, x1 - x0 + 2, 1);
  if (kind === 'jeweller'){ ch(g, '#5a1a3a', 54, cy - 2, x1 - 58, 2, 0); R(g, '#7a2a4a', 55, cy - 2, x1 - 60, 1); } }

/* ------------------------------------------------------------------ the horse (the stables'): alive in its stall */
/* side on, facing left, its coat by its ramp: breathing, its weight shifting from one hind leg to the other, its tail
   swishing, an ear flicking, its head dropping to the hay and coming up again, each horse on its own beat */
export function horse(g, x, y, C, mule, t, seed){ const k = hs(seed), ph = (k % 1000)/100, s = mule ? .84 : 1, bw = Math.round(30*s), bh = Math.round(13*s), ly = Math.round(11*s);
  const graze = ((t + ph*3)/14) % 1 < .28, hd = graze ? 4 : Math.sin(t*1.1 + ph) > .6 ? 1 : 0, br = Math.sin(t*1.6 + ph) > 0 ? 1 : 0, shift = Math.sin(t*.35 + ph) > 0 ? 1 : 0, sw = Math.round(Math.sin(t*2.3 + ph)*2), ear = Math.sin(t*4.1 + ph*2) > .93;
  shade(g, x + 3, y + bh + ly - 1, bw + 6, 3);
  // the far legs, then the barrel, then the near legs (a hind leg rested when its weight is on the other)
  for (const [lx, far] of [[9, 1], [bw + 2, 1]]){ R(g, C[3], x + lx, y + bh - 1, 3, ly); }
  ch(g, C[1], x + 6, y - br, bw, bh + br, 4); R(g, C[0], x + 8, y - br, bw - 6, 2); R(g, C[2], x + 8, y + bh - 2, bw - 6, 2); R(g, 'rgba(255,240,220,.12)', x + 10, y + 2 - br, bw - 14, 1);
  ch(g, C[1], x + bw - 2, y - br - 1, 10, bh, 3);      // the rump
  for (const [lx, rest] of [[6, 0], [bw + 1, shift], [bw - 4, 1 - shift]]){ const lh = ly - (rest ? 1 : 0); R(g, C[2], x + lx, y + bh - 1, 3, lh); R(g, C[3], x + lx, y + bh + lh - 3, 3, 2); if (rest) R(g, C[3], x + lx - 1, y + bh + lh - 2, 1, 1); }
  // the tail, swishing
  for (let i = 0; i < 9; i++) R(g, C[3], x + bw + 6 + Math.round(sw*i/9) + (i > 4 ? 1 : 0), y + i, 2, 1);
  // the neck and the head (down to the hay when it grazes)
  ch(g, C[1], x + 1, y - 8 + hd, 8, 13, 2); R(g, C[0], x + 2, y - 8 + hd, 2, 11); for (let i = 0; i < 8; i++) R(g, C[3], x + 6 - Math.round(i*.3), y - 9 + hd + i, 2, 1);
  ch(g, C[1], x - 6, y - 11 + hd*2, 10, 6, 2); R(g, C[0], x - 6, y - 11 + hd*2, 9, 1); R(g, C[2], x - 7, y - 7 + hd*2, 4, 2); R(g, '#1a1414', x - 3, y - 10 + hd*2, 1, 1);
  if (mule){ R(g, C[2], x + 1, y - 19 + hd*2 + (ear ? 1 : 0), 2, 8); R(g, C[2], x + 4, y - 18 + hd*2, 2, 7); }
  else { R(g, C[2], x + 1, y - 14 + hd*2 + (ear ? 1 : 0), 2, 3); R(g, C[3], x + 3, y - 13 + hd*2, 2, 3); }
  if (k % 3 === 0) R(g, '#e8e0d4', x - 5, y - 10 + hd*2, 2, 4); }      // a blaze down the face

/* ------------------------------------------------------------------ what lives in each room */
export function roomLive(g, kind, w, H, cy, LT, t, seed){ const W = counterWindow(kind, w, cy);
  if (W){ if (kind === 'temple') stained(g, W, LT, t); else windowGlass(g, W.x, W.y, W.w, W.h, LT, t, seed, kind === 'stables' ? [3, 1] : [2, 2]); }
  if (kind === 'temple'){ // the censer swinging on its chain, its smoke rising and drifting
    const ax = Math.round(w*.5) - 4, aw = Math.min(54, w - 50 - ax - 14), sx = ax + (aw > 30 ? aw + 10 : 20); const a = Math.sin(t*1.1 + hs(seed) % 7)*.35, L2 = 24, ex = sx + Math.round(Math.sin(a)*L2), ey = 6 + Math.round(Math.cos(a)*L2);
    for (let i = 0; i < L2; i += 2) R(g, '#8a7a4a', sx + Math.round(Math.sin(a)*i), 6 + Math.round(Math.cos(a)*i), 1, 1);
    ch(g, '#c08a2c', ex - 3, ey, 7, 6, 2); R(g, '#f2c55e', ex - 2, ey, 3, 1); R(g, '#7a5218', ex - 2, ey + 5, 5, 1);
    for (let i = 0; i < 5; i++){ const u = ((t*.25 + i/5) % 1); R(g, `rgba(220,214,230,${(.35*(1 - u)).toFixed(2)})`, ex + Math.round(Math.sin(t + i*2)*3*u) - 1, ey - 2 - Math.round(u*22), 2 + Math.round(u*2), 2); } }
  if (kind === 'shrine'){ const nx = Math.round(w*.5) - 10; for (let i = 0; i < 6; i++){ const u = ((t*.18 + i/6) % 1); R(g, `rgba(214,208,224,${(.4*(1 - u)).toFixed(2)})`, nx + 12 + Math.round(Math.sin(t*1.3 + u*6)*3*u), 50 - Math.round(u*34), 1 + Math.round(u*2), 2); }
    R(g, '#6a4a2a', nx + 11, 50, 1, 6); R(g, '#e86a3a', nx + 11, 50, 1, 1); }
  if (kind === 'apothecary'){ // the still: copper pot, the coil, a flask bubbling and steaming; the leeches' jar
    const W2 = counterWindow('apothecary', w, cy), sx = W2.x - 46; if (sx > 150){ shade(g, sx + 2, cy - 1, 22, 3); ch(g, COPPER[1], sx, cy - 20, 16, 14, 4); R(g, COPPER[0], sx + 2, cy - 19, 4, 11); R(g, COPPER[3], sx + 14, cy - 18, 1, 10); ch(g, COPPER[1], sx + 5, cy - 28, 6, 9, 1);
      R(g, COPPER[2], sx + 10, cy - 27, 12, 2); for (let i = 0; i < 4; i++) R(g, COPPER[2], sx + 20 + (i % 2), cy - 25 + i*3, 3, 2); R(g, IRONR[2], sx + 2, cy - 6, 2, 6); R(g, IRONR[2], sx + 12, cy - 6, 2, 6);
      const f = flicker(t, seed + 'burner'); R(g, f > .9 ? '#f6a23a' : '#d84a1c', sx + 5, cy - 6, 6, 2); R(g, '#fff0a0', sx + 7, cy - 6, 2, 1);
      const fx = sx + 22; ch(g, '#d8e0e0', fx, cy - 12, 9, 10, 3); R(g, '#7aa868', fx + 1, cy - 8, 7, 5); R(g, '#f0f6f6', fx + 1, cy - 11, 1, 6);
      for (let i = 0; i < 4; i++){ const u = ((t*1.3 + i/4) % 1); R(g, '#c8f0b0', fx + 2 + (i*2) % 5, cy - 4 - Math.round(u*5), 1, 1); }
      for (let i = 0; i < 3; i++){ const u = ((t*.3 + i/3) % 1); R(g, `rgba(230,236,240,${(.45*(1 - u)).toFixed(2)})`, fx + 3 + Math.round(Math.sin(t*2 + i)*2*u), cy - 14 - Math.round(u*16), 2 + Math.round(u*2), 2); } } }
  if (kind === 'smithy'){ const fx = w - 64, f = flicker(t, seed + 'forge'), pulse = .5 + .5*Math.sin(t*1.5);
    ch(g, `rgba(255,${Math.round(110 + 40*pulse)},40,${(.8*f).toFixed(2)})`, fx + 12, cy - 18, 24, 6, 2);
    fireBed(g, fx + 12, cy - 17, 24, t, seed + 'forge', 8);
    for (let i = 0; i < 7; i++){ const k = hs(seed + 'sp' + i), u = ((t*.55 + (k % 100)/100) % 1); R(g, u < .6 ? '#ffd27a' : '#f6a23a', fx + 14 + k % 20 + Math.round(Math.sin(t*3 + i)*4*u), cy - 22 - Math.round(u*32), 1, 1); }
    const bx = fx + 50, op = Math.round(2 + 2*Math.sin(t*1.7)); if (bx + 10 < w){ ch(g, '#5a3a22', bx, cy - 24 + op, 11, 9 - op, 2); R(g, '#7a5232', bx, cy - 24 + op, 11, 1); R(g, OAK[2], bx + 3, cy - 28 + op, 1, 4); }
    // the quench barrel steaming now and then (when the smith has just cooled a piece)
    const qx = fx - 54, st = ((t + hs(seed) % 20)/11) % 1; if (st < .3) for (let i = 0; i < 4; i++){ const u = st/.3; R(g, `rgba(235,238,244,${(.5*(1 - u)).toFixed(2)})`, qx + 3 + i*3 + Math.round(Math.sin(t*3 + i)*2), cy - 20 - Math.round(u*18) - i*2, 3, 2); }
    // the anvil's struck spot, glowing on the bar left on it
    const ax = fx - 30; R(g, `rgb(255,${Math.round(110 + 70*pulse)},60)`, ax + 4, cy - 16, 10, 2); }
  if (kind === 'jeweller'){ const cx = Math.round(w*.42); R(g, 'rgba(200,220,240,.14)', cx, 30, 16, 28); R(g, 'rgba(255,255,255,.22)', cx + 2, 31, 1, 26);
    const GEM = ['#e0505a', '#5a8ae8', '#f0c040', '#4ac06a']; [[6, 38], [18, 46], [30, 38], [42, 46]].forEach(([ox, oy], i) => { ch(g, GEM[i], cx + ox + 1, oy + 1, 4, 4, 1); R(g, '#ffffff', cx + ox + 1, oy + 1, 1, 1); if (Math.sin(t*2.2 + i*1.9) > .9){ R(g, '#ffffff', cx + ox + 3, oy - 2, 1, 3); R(g, '#ffffff', cx + ox + 2, oy - 1, 3, 1); } });
    const lx = Math.round(w*.3); R(g, '#4a3a2a', lx, 6, 1, 12); ch(g, '#c08a2c', lx - 4, 18, 9, 7, 2); R(g, '#ffe8a0', lx - 3, 19, 7, 5); R(g, '#9a6a1c', lx - 4, 24, 9, 1); }
  return W; }
/* a temple's window of coloured glass: the panes lit by the sky behind them, dark after nightfall */
function stained(g, W, LT, t){ const lit = Math.max(.25, LT.day*(LT.grey ? .7 : 1)), cx = W.x + (W.w >> 1), hf = W.w >> 1;
  if (lit < .6){ const dk = `rgba(14,12,34,${(.6 - lit).toFixed(2)})`; for (let r = 0; r < 12; r++){ const a = archHalf(r, hf); R(g, dk, cx - a, W.y + r, a*2, 1); } R(g, dk, W.x, W.y + 12, W.w, W.h - 12); }
  if (LT.rain) R(g, 'rgba(200,214,230,.22)', W.x, W.y + 12, W.w, W.h - 12); }
/* the coloured light a temple's window throws on its floor by day */
export function stainedShaft(g, W, cy, LT){ if (LT.beam <= .05 || !g.createLinearGradient) return; for (let i = 0; i < 3; i++) shaft(g, W.x + i*7, W.x + i*7 + 7, W.y + W.h, cy + 30, LT, 0, ['200,90,90', '90,120,220', '230,190,90'][i]); }
/* where each room's lamps and flames are, lit after dark: [x, y, r, colour, strength] */
export function roomLamps(kind, w, cy){ const o = [];
  if (kind === 'temple'){ const ax = Math.round(w*.5) - 4, aw = Math.min(54, w - 50 - ax - 14); if (aw > 30){ o.push([ax + 4, cy - 46, 22, '255,214,140', 1]); o.push([ax + aw - 4, cy - 46, 22, '255,214,140', 1]); } o.push([w - 28, cy - 12, 26, '255,214,140', 1]); }
  else if (kind === 'shrine') o.push([w - 21, cy - 8, 22, '255,214,140', 1]);
  else if (kind === 'smithy') o.push([w - 40, cy - 18, 76, '255,140,60', 1.8]);
  else if (kind === 'jeweller') o.push([Math.round(w*.3), 22, 40, '255,230,160', 1.2]);
  else if (kind === 'library') o.push([w - 17, cy - 6, 30, '255,220,150', 1.1]);
  else if (kind === 'stables') o.push([50, 27, 30, '255,214,140', 1]);
  else if (kind === 'apothecary'){ o.push([w - 24, cy - 8, 22, '255,214,140', 1]); o.push([w - 80, cy - 8, 18, '255,150,70', .8]); }
  return o; }
/* what stands on the counter's far end as dressing, live (flames flicker): the votive stand, the mortar, the lamp */
export function onCounter(g, kind, w, cy, t, LT, seed){
  if (kind === 'temple'){ const sx = w - 30; ch(g, '#5a4a3a', sx - 6, cy - 6, 22, 2, 0); R(g, '#7a6a5a', sx - 5, cy - 6, 20, 1); R(g, '#3a2a1a', sx + 4, cy - 4, 2, 4);
    for (let k = 0; k < 5; k++){ const hh = 3 + (k % 3); R(g, '#efe6d0', sx - 5 + k*4, cy - 6 - hh, 2, hh); flame(g, sx - 5 + k*4, cy - 6 - hh, t, seed + k); } return; }
  if (kind === 'shrine'){ for (const [i, cx] of [[0, w - 28], [1, w - 22], [2, w - 16]]) candle(g, cx, cy, t, seed + i, 3 + i % 3 + 1); return; }
  if (kind === 'apothecary'){ const jx = w - 38, mx = w - 25; // a jar of leeches that wriggle, the mortar and its pestle, a candle
    ch(g, '#c8d8d8', jx, cy - 12, 10, 12, 2); R(g, '#5a7a6a', jx + 1, cy - 8, 8, 7); R(g, '#e8f0f0', jx + 1, cy - 11, 1, 9); ch(g, '#6a5a4a', jx + 1, cy - 14, 8, 2, 0);
    for (let i = 0; i < 3; i++){ const lx = jx + 2 + (Math.floor(t*1.5 + i*2) % 5), ly = cy - 7 + i*2; R(g, '#2a1a1a', lx, ly, 3, 1); R(g, '#2a1a1a', lx + (Math.sin(t*3 + i) > 0 ? 1 : 0), ly + 1, 2, 1); }
    ch(g, '#8a8490', mx, cy - 6, 10, 6, 1); R(g, '#a8a2b0', mx + 1, cy - 6, 8, 1); R(g, '#5a5460', mx + 9, cy - 5, 1, 4); R(g, '#c8b89a', mx + 6, cy - 11, 2, 6); candle(g, w - 12, cy, t, seed + 'c', 5); return; }
  if (kind === 'smithy'){ ch(g, IRONR[1], w - 32, cy - 5, 20, 3, 1); R(g, IRONR[0], w - 32, cy - 5, 20, 1); R(g, OAK[2], w - 14, cy - 4, 8, 2); return; }
  if (kind === 'jeweller'){ const lx = w - 28; R(g, '#c08a2c', lx + 5, cy - 12, 1, 12); ch(g, '#c08a2c', lx + 1, cy - 1, 10, 1, 0); ch(g, 'rgba(200,230,250,.6)', lx + 2, cy - 17, 8, 6, 2); R(g, '#9a6a1c', lx + 6, cy - 13, 4, 1); return; }
  if (kind === 'library'){ const lx = w - 20; ch(g, '#c08a2c', lx - 1, cy - 2, 8, 2, 0); R(g, '#9a6a1c', lx + 2, cy - 10, 2, 8); ch(g, '#2e5a3a', lx - 3, cy - 16, 12, 6, 2); R(g, '#4a7a5a', lx - 2, cy - 16, 10, 1); R(g, '#ffe8a0', lx, cy - 11, 6, 1);
    ch(g, '#efe6d0', lx - 34, cy - 3, 20, 3, 1); R(g, '#c8bea8', lx - 24, cy - 3, 1, 3); R(g, '#5a4a3a', lx - 31, cy - 2, 5, 1); R(g, '#5a4a3a', lx - 22, cy - 2, 6, 1); return; }
  if (kind === 'stables') lantern(g, 50, 22, t, LT, seed + 'lan', 14); }
