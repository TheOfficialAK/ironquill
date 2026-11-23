/* Every other counter as a place (iq-m5-208; the user's answer of 11 Nov: "Not actual cutscenes, just places that
   heroes can visit"). After the shop, the tavern and the board (view/placescene.js, iq-m5-185), each counter a hero can
   walk up to is drawn as itself at the top of its sheet, in the same style:
   - the temple: pale ashlar, an arched window of coloured glass with its light falling, the altar in its white cloth
     with the sun disc over it, a stand of votive candles, the altar rail as the counter;
   - the shrine: rough stone, a niche with its little figure, flowers in a jar, candles on the ledge;
   - the apothecary: shelves of jars, bunches of herbs drying from the beam, a still, the mortar on the counter;
   - the stables: boarded stalls with horses dozing in them, the hay rack, saddles and bridles on their pegs, straw;
   - the smithy: dark stone, the forge's glow, tongs and hammers on the rack, the bellows, the workbench;
   - the jeweller: panelled walls, a glass case, the lamp, the velvet tray on the counter;
   - the library: shelves of books to the beam, the ladder, the lamp on the long desk.
   The keeper stands behind the counter at the left, in their portrait (view/portrait.js; tap them to talk while the
   Company is in the town). What the place offers is set out to the right of them, each in its own spot with its label
   on the counter's face: a draught, a dressing, a mount in its stall, a mending, a piece to hone, a gem, a book. A tap
   on one brings its row to the counter below (the sheet, view/servicesheet.js). More than the counter holds: the arrows
   at the right. One light from the upper left; everything that stands has its shadow down to the right. Never scrolls:
   a fixed height. The layout is pure (view/scenelayout.js counterLayout), so the policing checks it in Node. View only. */
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { blit } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { bust, folkSpec } from './portrait.js';
import { SCENE_H, counterLayout, stallCount, COUNTER_KINDS } from './scenelayout.js';
import { ICON } from './buildart.js';
import { identityOf, BOARDS } from '../world/identity.js';
import { placeById } from '../sim/world.js';
/* the town's own banner on the back wall beside the keeper (iq-m5-269, src/world/identity.js): the place's board colours
   for this counter, a device of its country (a port's anchor, the fen's eel, a mining town's picks, the Frostspine's
   antlers, the capital's crown, the lowland's sheaf, the weald's leaf), hung from a rod, its tails swallow-cut */
const FIT_DEVICE = {port: 'anchor', fen: 'eel', mine: 'picks', frost: 'antlers', capital: 'crown', lowland: 'sheaf', weald: 'leaf'};
function townBanner(g, seed, kind, cy){ const pid = String(seed || '').split(':')[0], P = placeById(pid === 'greywater' ? 'town' : pid), I = P && identityOf(P); if (!I) return;
  const S = I.shops[kind === 'smithy' ? 'smithy' : kind] || I.shops.apothecary, B = BOARDS[S.board] || BOARDS.oxblood, ic = ICON[FIT_DEVICE[I.fit]] || ICON.sheaf, x0 = 3, y0 = 6, Hh = Math.min(26, cy - 40);
  if (Hh < 14) return; rect(g, '#3a2414', x0 - 1, y0 - 2, 11, 2); rect(g, '#5a3a20', x0 - 1, y0 - 2, 11, 1);
  for (let y = 0; y < Hh; y++){ const tail = y >= Hh - 4 ? y - (Hh - 4) : -1; for (let x = 0; x < 9; x++){ if (tail >= 0 && Math.abs(x - 4) <= tail) continue; rect(g, x === 0 ? shadeHex(B[0], 1.2) : x === 8 ? shadeHex(B[0], .7) : B[0], x0 + x, y0 + y, 1, 1); } }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) if (ic[j][i] === '#') rect(g, B[1], x0 + 2 + i - (i > 4 ? 1 : 0), y0 + 5 + j, 1, 1);
  rect(g, 'rgba(20,16,34,.35)', x0 + 9, y0, 1, Hh - 3); }
function shadeHex(h, k){ const n = parseInt(h.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(c => Math.max(0, Math.min(255, Math.round(c*k))).toString(16).padStart(2, '0')).join(''); }
export { counterLayout, COUNTER_KINDS };

const hs = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
let OX = 0, OY = 0;
const rect = (g, c, x, y, w, h) => { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x + OX), Math.round(y + OY), Math.round(w), Math.round(h)); };
const SH = 'rgba(20,16,34,.38)';
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
const BAKED = new Map();
function baked(key, w, h, paint){ let c = BAKED.get(key); if (c) return c; c = mk(w, h); const a = OX, b = OY; OX = 0; OY = 0; try { paint(c.getContext('2d')); } finally { OX = a; OY = b; } BAKED.set(key, c); if (BAKED.size > 24) BAKED.delete(BAKED.keys().next().value); return c; }
function plank(g, x, y, w, h, R, shadow){ if (shadow) rect(g, SH, x + 2, y + h, w, shadow); rect(g, R[1], x, y, w, h); rect(g, R[0], x, y, w, 1); rect(g, R[2], x, y + h - 1, w, 1); }
const WOOD = ['#b88a5a', '#8a6038', '#5e3e22', '#3e2814'], DARKWOOD = ['#8a6444', '#64442c', '#46301e', '#2c1c12'], STONE = ['#a8a0a8', '#7e7682', '#5a5260', '#3a3442'];
const PALE = ['#e2dcd0', '#c8c0b2', '#a49c90', '#7a7268'], ROUGH = ['#9a9488', '#7a7468', '#5a5448', '#3c3830'], SOOT = ['#5a5258', '#443e46', '#302c34', '#1e1a22'];
function wallPaint(g, x, y, w, h, R, seed){ rect(g, R[1], x, y, w, h); for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2){ const v = (hs(seed + ':' + ((i/6)|0) + ',' + ((j/4)|0)) % 7); if (v === 0) rect(g, R[0], x + i, y + j, 2, 2); else if (v === 1) rect(g, R[2], x + i, y + j, 2, 2); } }
/* coursed stone: blocks in courses, the bond running on, a lit top and a shaded foot to each */
function ashlar(g, x, y, w, h, R, seed, ch){ rect(g, R[2], x, y, w, h); ch = ch || 8;
  for (let j = 0, r = 0; j < h; j += ch, r++){ let i = -((hs(seed + 'r' + r) % 14)); while (i < w){ const bw = 14 + hs(seed + ':' + r + ':' + i) % 10, a = Math.max(0, i), b = Math.min(w, i + bw - 1);
      if (b > a){ const t = hs(seed + 't' + r + i) % 5; rect(g, t === 0 ? R[0] : R[1], x + a, y + j, b - a, ch - 1); rect(g, R[0], x + a, y + j, b - a, 1); rect(g, R[3], x + a, y + j + ch - 2, b - a, 1); } i += bw; } } }
function flame(g, x, y, t, big){ const f = Math.sin(t*9 + x*1.3) > 0 ? 1 : 0; rect(g, '#ffd27a', x, y - 3 - f - (big ? 1 : 0), 2, 3 + (big ? 1 : 0)); rect(g, '#fff6c8', x, y - 2, 1, 1); }
function glow(g, x, y, r, col){ if (!g.createRadialGradient) return; const G = g.createRadialGradient(x + OX, y + OY, 1, x + OX, y + OY, r); G.addColorStop(0, col); G.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = G; g.fillRect(x - r + OX, y - r + OY, r*2, r*2); }
function candle(g, x, y, t, hgt){ hgt = hgt || 6; rect(g, '#efe6d0', x, y - hgt, 2, hgt); rect(g, '#bdb5a8', x + 1, y - hgt, 1, hgt); flame(g, x, y - hgt, t); }
function floor(g, w, H, cy, R, step){ rect(g, R[0], 0, cy, w, H - cy); for (let y = cy + 3; y < H; y += step || 5) rect(g, R[1], 0, y, w, 1); }

/* ------------------------------------------------------------------ the backs, one a kind (baked once a width) */
const BACK = {
  temple(g, w, H, cy){ ashlar(g, 0, 0, w, cy, PALE, 'tmp', 8);
    // the arched window of coloured glass, high at the right, its light falling across the floor
    const wx = w - 54, ww = 22; rect(g, PALE[3], wx - 2, 8, ww + 4, 40); rect(g, '#2a2440', wx, 14, ww, 32); rect(g, '#2a2440', wx + 3, 10, ww - 6, 4);
    const panes = ['#c84a4a', '#4a6ad0', '#e2b04a', '#4aa070', '#8a5ac8']; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) rect(g, panes[(i + j*2) % 5], wx + 1 + i*7, 15 + j*8, 6, 7);
    rect(g, '#f8e8b0', wx + 8, 11, 6, 4); rect(g, PALE[3], wx + 7, 14, 1, 32); rect(g, PALE[3], wx + 14, 14, 1, 32); rect(g, PALE[0], wx - 2, 48, ww + 4, 2);
    rect(g, 'rgba(255,236,200,.07)', wx - 26, 50, ww + 30, cy - 50);
    // the altar against the wall, its cloth and gold edge, two tall candlesticks, the sun disc above
    const ax = Math.round(w*.5) - 6; rect(g, SH, ax + 3, cy - 2, 44, 3); rect(g, STONE[1], ax, cy - 22, 44, 22); rect(g, STONE[0], ax, cy - 22, 44, 1); rect(g, STONE[3], ax + 43, cy - 22, 1, 22);
    rect(g, '#f2eee4', ax - 2, cy - 24, 48, 4); rect(g, '#d8d2c4', ax + 4, cy - 20, 36, 12); rect(g, '#f2eee4', ax + 4, cy - 20, 36, 1); rect(g, '#e2b04a', ax + 4, cy - 9, 36, 1); rect(g, '#e2b04a', ax + 20, cy - 18, 4, 7);
    for (const sx of [ax + 2, ax + 40]){ rect(g, '#c08a2c', sx, cy - 34, 2, 10); rect(g, '#f2c55e', sx, cy - 34, 1, 10); rect(g, '#c08a2c', sx - 1, cy - 25, 4, 1); }
    const dx = ax + 22, dy = cy - 46; for (let a = 0; a < 12; a++){ const r = 10, ca = Math.cos(a*Math.PI/6), sa = Math.sin(a*Math.PI/6); rect(g, '#c08a2c', dx + Math.round(ca*r), dy + Math.round(sa*r), 1, 1); }
    rect(g, '#e2b04a', dx - 4, dy - 4, 9, 9); rect(g, '#f8d880', dx - 4, dy - 4, 5, 4); rect(g, '#9a6a1c', dx + 4, dy - 4, 1, 9);
    floor(g, w, H, cy, ['#8a8478', '#6e685e']); for (let x = 0; x < w; x += 22) rect(g, '#6e685e', x + ((x/22) % 2)*11, cy, 1, H - cy); },
  shrine(g, w, H, cy){ ashlar(g, 0, 0, w, cy, ROUGH, 'shr', 10);
    // the niche with its figure, flowers in a jar beside it
    const nx = Math.round(w*.55); rect(g, ROUGH[3], nx - 1, 10, 26, 44); rect(g, '#2a2620', nx + 1, 16, 22, 36); rect(g, '#2a2620', nx + 5, 12, 14, 4); rect(g, ROUGH[0], nx - 2, 54, 28, 3);
    rect(g, '#c8c0b0', nx + 9, 26, 6, 6); rect(g, '#a8a090', nx + 7, 32, 10, 18); rect(g, '#d8d2c4', nx + 7, 32, 3, 18); rect(g, '#7a7268', nx + 16, 32, 1, 18); rect(g, '#e2b04a', nx + 8, 23, 8, 1);
    const fx = nx + 34; rect(g, '#8a6a4a', fx, 46, 8, 8); rect(g, '#a88a6a', fx, 46, 2, 8); for (const [ox, oy, c] of [[1, 40, '#e8604c'], [4, 38, '#f2e8a0'], [6, 41, '#a07ad8'], [3, 43, '#6aa84a']]){ rect(g, '#5a8a3a', fx + ox, oy + 2, 1, 46 - oy - 2); rect(g, c, fx + ox - 1, oy, 3, 2); }
    rect(g, 'rgba(255,214,140,.06)', 0, 0, w, cy);
    floor(g, w, H, cy, ['#6a5a48', '#5a4a3a'], 6); },
  apothecary(g, w, H, cy){ wallPaint(g, 0, 0, w, cy, ['#c8c4a0', '#aaa684', '#848066', '#5c5a48'], 'apo');
    plank(g, 0, 0, w, 6, DARKWOOD, 2);
    // herbs drying from the beam: bunches tied at the stalk, hanging head down
    for (let x = 52, k = 0; x < w - 8; x += 13, k++){ const c = [['#6a9a4a', '#4a7a32'], ['#8a8a3a', '#6a6a28'], ['#9a6a8a', '#6a4a6a'], ['#a88a4a', '#7a6232']][k % 4], len = 10 + hs('herb' + k) % 6;
      rect(g, '#5e3e22', x + 2, 6, 1, 4); rect(g, c[1], x, 10, 5, len); rect(g, c[0], x, 10, 2, len - 2); rect(g, c[1], x + 1, 10 + len, 3, 2); }
    // two shelves of jars, each its own glass and its own fill
    for (const sy of [38, 60]){ plank(g, 52, sy, w - 60, 3, WOOD, 3);
      for (let x = 55, k = 0; x < w - 14; x += 10, k++){ const hh = 7 + hs('jar' + sy + k) % 6, col = ['#5a8a6a', '#8a4a3a', '#c8a050', '#5a6aa8', '#a8a8b0', '#6a4a7a'][hs('jc' + sy + k) % 6];
        rect(g, '#d8e0e0', x, sy - hh, 7, hh); rect(g, col, x, sy - hh + 3, 7, hh - 3); rect(g, '#f0f6f6', x, sy - hh, 2, hh); rect(g, '#6a5a4a', x + 1, sy - hh - 2, 5, 2); rect(g, SH, x + 7, sy - hh + 2, 1, hh - 2); } }
    // the still in the corner, copper
    const sx = w - 26; rect(g, '#b8683a', sx, cy - 24, 14, 12); rect(g, '#e0905a', sx, cy - 24, 5, 12); rect(g, '#7a3e22', sx + 13, cy - 24, 1, 12); rect(g, '#b8683a', sx + 5, cy - 32, 4, 8); rect(g, '#b8683a', sx + 9, cy - 32, 10, 2);
    floor(g, w, H, cy, ['#4a3626', '#3a2a1e']); },
  stables(g, w, H, cy){ wallPaint(g, 0, 0, w, cy, ['#8a6a4a', '#6e5238', '#523c28', '#38281a'], 'stb');
    for (let x = 0; x < w; x += 7) rect(g, (x/7) % 2 ? '#5e4430' : '#664a34', x, 6, 1, cy - 6); plank(g, 0, 0, w, 6, DARKWOOD, 3);
    // the tack by the keeper: a saddle on its rail, bridles on pegs
    plank(g, 6, 22, 40, 3, WOOD, 2); rect(g, '#7a3e22', 12, 14, 16, 8); rect(g, '#a8603a', 12, 14, 16, 2); rect(g, '#5a2a14', 26, 16, 2, 6); rect(g, '#7a3e22', 18, 22, 2, 8);
    for (const px of [34, 40]){ rect(g, WOOD[3], px, 10, 2, 2); rect(g, '#4a2a14', px, 12, 1, 12); rect(g, '#4a2a14', px + 1, 22, 2, 1); rect(g, '#c8c0b0', px - 1, 18, 3, 2); }
    // the stalls: a post between each, the hay rack along the top, straw on the floor
    const n = stallCount(w); for (let i = 0; i <= n; i++){ const px = 58 + i*60; plank(g, px - 2, 10, 4, cy - 10, DARKWOOD); }
    plank(g, 58, 14, n*60, 3, WOOD, 2); for (let x = 60; x < 58 + n*60; x += 4) rect(g, WOOD[2], x, 17, 1, 6); for (let x = 60; x < 58 + n*60; x += 6) rect(g, '#c8a850', x, 12, 4, 2);
    rect(g, '#6a5230', 0, cy, w, H - cy); for (let i = 0; i < w*2; i++){ const x = hs('straw' + i) % w, y = cy + hs('sy' + i) % (H - cy); rect(g, i % 3 ? '#c8a850' : '#a8883a', x, y, 3, 1); } },
  smithy(g, w, H, cy){ ashlar(g, 0, 0, w, cy, SOOT, 'smy', 7);
    // the forge at the back right, its hood and the coals' mouth (the glow is drawn live)
    const fx = w - 58; rect(g, STONE[2], fx, cy - 34, 46, 34); rect(g, STONE[1], fx, cy - 34, 46, 2); rect(g, '#1a1214', fx + 10, cy - 26, 26, 14); rect(g, '#7a2a12', fx + 12, cy - 16, 22, 4);
    rect(g, SOOT[3], fx + 6, 4, 34, cy - 40); rect(g, SOOT[2], fx + 4, cy - 38, 38, 4); rect(g, SOOT[1], fx + 4, cy - 38, 38, 1);
    // the bellows beside it, the rack of tongs and hammers on the left
    rect(g, '#5a3a22', fx - 14, cy - 20, 12, 8); rect(g, '#7a5232', fx - 14, cy - 20, 12, 2); rect(g, '#3a2a1a', fx - 4, cy - 17, 6, 2);
    plank(g, 52, 18, 60, 3, WOOD, 2); for (let k = 0; k < 6; k++){ const tx = 56 + k*9; rect(g, '#6a6470', tx, 21, 1, 16); rect(g, '#8a8490', tx, 21, 1, 3); if (k % 2) rect(g, '#4a4450', tx - 2, 35, 5, 3); else { rect(g, '#4a4450', tx - 1, 36, 1, 3); rect(g, '#4a4450', tx + 1, 36, 1, 3); } }
    floor(g, w, H, cy, ['#3a3236', '#2c262a'], 6); },
  jeweller(g, w, H, cy){ rect(g, DARKWOOD[2], 0, 0, w, cy); for (let x = 0; x < w; x += 30){ rect(g, DARKWOOD[1], x + 3, 8, 24, cy - 22); rect(g, DARKWOOD[0], x + 3, 8, 24, 1); rect(g, DARKWOOD[3], x + 26, 8, 1, cy - 22); }
    plank(g, 0, 0, w, 6, DARKWOOD, 2);
    // the glass case on the wall: a few pieces on velvet behind the glass
    const cx = Math.round(w*.5); rect(g, '#2a1c14', cx - 2, 14, 54, 30); rect(g, '#3a1a2a', cx, 16, 50, 26); rect(g, 'rgba(200,220,240,.16)', cx, 16, 18, 26);
    for (const [ox, c] of [[6, '#e0505a'], [18, '#5a8ae8'], [30, '#f0c040'], [42, '#4ac06a']]){ rect(g, '#c08a2c', cx + ox, 28, 5, 1); rect(g, c, cx + ox + 1, 25, 3, 3); rect(g, '#fff', cx + ox + 1, 25, 1, 1); }
    // the lamp hung over the counter
    const lx = Math.round(w*.32); rect(g, '#4a3a2a', lx, 6, 1, 14); rect(g, '#c08a2c', lx - 3, 20, 7, 6); rect(g, '#ffe8a0', lx - 2, 21, 5, 4);
    floor(g, w, H, cy, ['#3a2a2a', '#2e2222']); rect(g, '#6a2a3a', 30, cy + 8, w - 60, H - cy - 14); rect(g, '#8a3a4a', 30, cy + 8, w - 60, 1); },
  library(g, w, H, cy){ rect(g, DARKWOOD[2], 0, 0, w, cy); plank(g, 0, 0, w, 6, DARKWOOD, 2);
    // shelves of books to the beam: spines of every colour, a few leaning, a gap here and there
    const SP = ['#7a2a2a', '#2a4a7a', '#3a6a3a', '#7a5a2a', '#5a2a5a', '#2a5a5a', '#8a7a5a', '#4a3a2a'];
    for (const sy of [24, 44, 64]){ plank(g, 0, sy, w, 3, WOOD, 2); let x = 2, k = 0; while (x < w - 4){ const bw = 3 + hs('bk' + sy + k) % 3, bh = 10 + hs('bh' + sy + k) % 6, c = SP[hs('bc' + sy + k) % SP.length];
        if (hs('gap' + sy + k) % 11 === 0){ x += 6; k++; continue; } rect(g, c, x, sy - bh, bw, bh); rect(g, 'rgba(255,240,210,.18)', x, sy - bh, 1, bh); rect(g, '#e2b04a', x, sy - bh + 3, bw, 1); x += bw + 1; k++; } }
    // the ladder against the shelves
    const lx = w - 30; rect(g, WOOD[2], lx, 8, 2, cy - 8); rect(g, WOOD[2], lx + 12, 8, 2, cy - 8); for (let y = 14; y < cy; y += 9) plank(g, lx, y, 14, 2, WOOD);
    floor(g, w, H, cy, ['#4a3626', '#3a2a1e']); }
};
/* ------------------------------------------------------------------ the counters, one a kind */
function counter(g, kind, w, H, cy){ const x0 = 6, x1 = w - 6;
  rect(g, SH, x0 + 3, cy + 30, x1 - x0, 5);
  if (kind === 'temple'){ // the altar rail: a stone kerb, balusters, the rail on top
    rect(g, STONE[2], x0, cy + 22, x1 - x0, 8); rect(g, STONE[1], x0, cy + 22, x1 - x0, 1);
    for (let x = x0 + 3; x < x1 - 3; x += 7){ rect(g, PALE[1], x, cy + 4, 4, 18); rect(g, PALE[0], x, cy + 4, 1, 18); rect(g, PALE[3], x + 3, cy + 4, 1, 18); rect(g, PALE[0], x - 1, cy + 11, 6, 2); }
    plank(g, x0 - 2, cy, x1 - x0 + 4, 4, PALE, 0); rect(g, PALE[3], x0 - 2, cy + 4, x1 - x0 + 4, 1); return; }
  if (kind === 'shrine'){ rect(g, ROUGH[2], x0, cy + 4, x1 - x0, 26); for (let x = x0, k = 0; x < x1; x += 16, k++){ rect(g, ROUGH[k % 2 ? 1 : 2], x, cy + 6, 15, 10); rect(g, ROUGH[k % 2 ? 2 : 1], x + 8, cy + 17, 15, 11); }
    plank(g, x0 - 2, cy, x1 - x0 + 4, 4, ROUGH, 0); return; }
  if (kind === 'stables'){ // the stalls' half-doors and a low rail before the keeper
    rect(g, WOOD[2], x0, cy + 6, 46, 24); plank(g, x0, cy + 2, 46, 4, WOOD, 0); rect(g, WOOD[3], x0 + 20, cy + 6, 2, 24);
    for (let x = 58; x < x1; x += 60){ const ww = Math.min(52, x1 - x - 4); if (ww < 10) break; rect(g, WOOD[1], x + 2, cy + 6, ww, 24); for (let k = 0; k < ww; k += 6) rect(g, WOOD[2], x + 2 + k, cy + 6, 1, 24);
      rect(g, WOOD[3], x + 2, cy + 17, ww, 1); plank(g, x, cy + 2, ww + 4, 4, WOOD, 0); rect(g, '#2a2a30', x + ww - 6, cy + 12, 3, 3); }
    return; }
  const R = kind === 'smithy' ? DARKWOOD : kind === 'jeweller' ? ['#7a4a3a', '#5a2e24', '#3e1c16', '#2a100c'] : WOOD;
  rect(g, R[2], x0, cy + 4, x1 - x0, 28); for (let x = x0 + 4; x < x1 - 4; x += 34){ rect(g, R[1], x, cy + 8, 28, 20); rect(g, R[0], x, cy + 8, 28, 1); rect(g, R[3], x, cy + 27, 28, 1); rect(g, R[3], x + 27, cy + 8, 1, 20); }
  if (kind === 'smithy') for (let x = x0 + 10; x < x1; x += 40){ rect(g, '#4a4450', x, cy + 4, 3, 28); rect(g, '#6a6470', x, cy + 4, 1, 28); }
  plank(g, x0 - 2, cy, x1 - x0 + 4, 4, R, 0); rect(g, R[3], x0 - 2, cy + 4, x1 - x0 + 4, 1);
  if (kind === 'jeweller'){ rect(g, '#5a1a3a', 54, cy - 2, x1 - 58, 2); rect(g, '#7a2a4a', 54, cy - 2, x1 - 58, 1); } }
/* what stands on the counter as dressing, by kind (the mortar, the scales, the votive stand, the anvil's tools...) */
function onCounter(g, kind, w, cy, t){
  if (kind === 'temple'){ // the votive stand at the rail's far right
    const sx = w - 30; rect(g, '#5a4a3a', sx - 6, cy - 6, 22, 2); rect(g, '#7a6a5a', sx - 6, cy - 6, 22, 1); rect(g, '#3a2a1a', sx + 4, cy - 4, 2, 4);
    for (let k = 0; k < 5; k++) candle(g, sx - 5 + k*4, cy - 6, t, 3 + (k % 3)); glow(g, sx + 4, cy - 12, 18, 'rgba(255,214,140,.22)'); return; }
  if (kind === 'shrine'){ for (const cx of [w - 28, w - 22, w - 16]) candle(g, cx, cy, t, 3 + cx % 3); glow(g, w - 21, cy - 6, 16, 'rgba(255,214,140,.22)'); return; }
  if (kind === 'apothecary'){ const mx = w - 22; rect(g, '#8a8490', mx, cy - 6, 9, 6); rect(g, '#a8a2b0', mx, cy - 6, 9, 1); rect(g, '#5a5460', mx + 8, cy - 5, 1, 5); rect(g, '#c8b89a', mx + 5, cy - 11, 2, 6); return; }
  if (kind === 'smithy'){ const fx = w - 58; glow(g, fx + 23, cy - 20, 34 + Math.round(Math.sin(t*5)*2), 'rgba(255,140,60,.32)'); for (let i = 0; i < 4; i++){ const f = Math.sin(t*8 + i*1.9); rect(g, f > 0 ? '#f6a23a' : '#d84a1c', fx + 14 + i*5, cy - 18 - Math.round(f*2), 3, 3 + Math.round(f*2)); } return; }
  if (kind === 'jeweller'){ glow(g, Math.round(w*.32), cy - 50, 30, 'rgba(255,230,160,.18)'); return; }
  if (kind === 'library'){ const lx = w - 20; rect(g, '#c08a2c', lx, cy - 8, 6, 8); rect(g, '#ffe8a0', lx + 1, cy - 7, 4, 4); glow(g, lx + 3, cy - 6, 22, 'rgba(255,220,150,.2)'); return; }
  if (kind === 'stables'){ const lx = 30; rect(g, '#3a2a1a', lx, 4, 1, 10); rect(g, '#2a2a30', lx - 3, 14, 7, 7); rect(g, '#ffd27a', lx - 2, 15, 5, 5); glow(g, lx, 18, 20, 'rgba(255,214,140,.2)'); } }

/* ------------------------------------------------------------------ what is offered: the icons */
/* a horse (or the mule) in its stall, side on, dozing or with its head up; coat by seed */
function horse(g, x, y, coat, mule, sel, t){ const C = coat, hd = Math.sin(t*1.3 + x) > .6 ? 1 : 0, s = mule ? .82 : 1, bw = Math.round(30*s), bh = Math.round(12*s), ly = Math.round(10*s);
  rect(g, SH, x + 4, y + bh + ly - 1, bw + 4, 3);
  rect(g, C[1], x + 6, y, bw, bh); rect(g, C[0], x + 6, y, bw, 2); rect(g, C[2], x + 6, y + bh - 2, bw, 2);       // the barrel
  for (const lx of [8, 12, bw, bw + 4]){ rect(g, C[2], x + lx, y + bh - 1, 3, ly); rect(g, '#2a2020', x + lx, y + bh + ly - 2, 3, 2); }
  rect(g, C[1], x + 2, y - 8 + hd, 6, 12); rect(g, C[0], x + 2, y - 8 + hd, 2, 12);                              // the neck
  rect(g, C[1], x - 4, y - 10 + hd*2, 9, 6); rect(g, C[0], x - 4, y - 10 + hd*2, 9, 1); rect(g, '#1a1414', x - 2, y - 9 + hd*2, 1, 1);       // the head
  if (mule){ rect(g, C[2], x + 3, y - 16 + hd, 2, 6); rect(g, C[2], x + 6, y - 15 + hd, 2, 5); } else { rect(g, C[2], x + 4, y - 12 + hd, 2, 3); rect(g, C[3], x + 7, y - 8 + hd, 2, 10); }
  rect(g, C[3], x + bw + 5, y + 1, 2, 9); if (sel){ g.strokeStyle = '#f2c55e'; g.lineWidth = 1; g.strokeRect(OX + x - 6.5, OY + y - 19.5, bw + 15, bh + ly + 22); } }
const COATS = [['#a8784a', '#8a5a32', '#6a4222', '#3a2414'], ['#6a5a52', '#4e4038', '#362a24', '#1e1814'], ['#d8d0c4', '#b8ae9e', '#8e8474', '#5a5246'], ['#8a4a2a', '#6a3218', '#4a200e', '#2a1408']];
export function offerIcon(g, ic, x, y, t){ const k = ic.k, c = ic.col;
  if (k === 'item'){ blit(g, itemIcon(ic.item), OX + x, OY + y); if (ic.item.rar && ic.item.rar !== 'com'){ g.globalAlpha = .55; blit(g, 'sring_' + ic.item.rar, OX + x - 2, OY + y - 1); g.globalAlpha = 1; } return; }
  rect(g, SH, x + 3, y + 16, 14, 2);
  if (k === 'flask'){ rect(g, '#d8e0e0', x + 4, y + 7, 10, 9); rect(g, c || '#c84a4a', x + 4, y + 10, 10, 6); rect(g, '#f0f6f6', x + 5, y + 8, 2, 6); rect(g, '#d8e0e0', x + 7, y + 3, 4, 4); rect(g, '#8a6a4a', x + 7, y + 1, 4, 2); rect(g, '#7e8888', x + 13, y + 9, 1, 7); return; }
  if (k === 'vial'){ for (const ox of [3, 10]){ rect(g, '#d8e0e0', x + ox, y + 5, 5, 11); rect(g, c || '#5aa86a', x + ox, y + 9, 5, 7); rect(g, '#f0f6f6', x + ox, y + 6, 1, 9); rect(g, '#8a6a4a', x + ox + 1, y + 3, 3, 2); } return; }
  if (k === 'bandage'){ rect(g, '#e8e2d4', x + 3, y + 8, 10, 8); rect(g, '#fff8ec', x + 3, y + 8, 10, 2); rect(g, '#bab2a2', x + 3, y + 15, 10, 1); rect(g, '#bab2a2', x + 7, y + 9, 2, 6); rect(g, '#e8e2d4', x + 13, y + 13, 4, 3); rect(g, '#bab2a2', x + 16, y + 15, 1, 1); return; }
  if (k === 'basin'){ rect(g, '#a8a0a8', x + 2, y + 10, 15, 6); rect(g, '#7e7682', x + 4, y + 14, 11, 2); rect(g, '#7ab0d8', x + 3, y + 10, 13, 2); rect(g, '#c8e0f0', x + 4, y + 10, 4, 1); rect(g, '#f2eee4', x + 12, y + 8, 4, 6); rect(g, '#d8d2c4', x + 15, y + 9, 1, 5);
    candle(g, x + 1, y + 10, t || 0, 4); return; }
  if (k === 'gem'){ const C = c || '#e0505a'; rect(g, '#5a1a3a', x + 2, y + 13, 14, 3); rect(g, C, x + 6, y + 5, 7, 8); rect(g, C, x + 4, y + 7, 11, 4); rect(g, '#ffffff', x + 6, y + 6, 2, 2); rect(g, 'rgba(255,255,255,.4)', x + 8, y + 7, 3, 1); rect(g, 'rgba(0,0,0,.25)', x + 10, y + 9, 4, 4);
    if (Math.sin((t || 0)*3 + x) > .7){ rect(g, '#ffffff', x + 13, y + 3, 1, 3); rect(g, '#ffffff', x + 12, y + 4, 3, 1); } return; }
  if (k === 'book'){ const C = c || '#7a2a2a'; rect(g, '#5a4a3a', x + 2, y + 12, 14, 4); rect(g, '#7a6a4a', x + 2, y + 12, 14, 1); rect(g, C, x + 3, y + 5, 12, 8); rect(g, 'rgba(255,240,210,.25)', x + 3, y + 5, 12, 1); rect(g, '#efe6d0', x + 14, y + 6, 1, 6); rect(g, '#e2b04a', x + 7, y + 7, 4, 4); rect(g, '#9a6a1c', x + 3, y + 9, 2, 1); return; }
  if (k === 'blessing'){ rect(g, '#e2b04a', x + 6, y + 4, 7, 7); rect(g, '#f8d880', x + 6, y + 4, 4, 3); for (let a = 0; a < 8; a++) rect(g, '#c08a2c', x + 9 + Math.round(Math.cos(a*Math.PI/4)*6), y + 7 + Math.round(Math.sin(a*Math.PI/4)*6), 1, 1); rect(g, '#5a4a3a', x + 8, y + 12, 3, 4); return; }
  // a plain mark: nothing on offer here (a still bowl)
  rect(g, '#7e7682', x + 4, y + 12, 10, 4); rect(g, '#a8a0a8', x + 4, y + 12, 10, 1); }

/* ------------------------------------------------------------------ the scene */
/* o: {kind, seed, offers: [{key, label, ic: {k, col, item, coat, mule}, tip}], sel, page, keeperSpec, keeperId, keeperExpr,
   talk, empty (words when nothing is on offer), onPick(offer), onPage(p), onKeeper()} → {H, pages, page} */
export const labelW = s => textWidth(String(s || '')) + 6;
export function counterScene(h, g, x, y, w, o){ liveDraw(); const kind = COUNTER_KINDS.includes(o.kind) ? o.kind : 'apothecary', offers = o.offers || [], L = counterLayout(kind, w, offers.map(q => labelW(q.label))), H = L.H, cy = L.cy, t = performance.now()/1000;
  const pages = L.pages.length, p = Math.max(0, Math.min(o.page || 0, pages - 1)), here = L.pages[p];
  g.save(); g.beginPath(); g.rect(x, y, w, H); g.clip();
  g.drawImage(baked(kind + ':' + w, w, H, q => BACK[kind](q, w, H, cy)), x, y); OX = x; OY = y;
  townBanner(g, o.seed, kind, cy);      // (the town's own colours and country, iq-m5-269)
  // the stables' own horses dozing in the stalls nobody is buying from
  if (kind === 'stables'){ const used = new Set(here.map(s => Math.round((s.x - 62)/60))); for (let i = 0; i < stallCount(w); i++) if (!used.has(i) && hs(o.seed + 'stall' + i) % 3) horse(g, 58 + i*60 + 14, cy - 22, COATS[hs(o.seed + 'coat' + i) % COATS.length], false, false, t); }
  const K = L.keeper; bust(g, o.keeperSpec, o.keeperId, OX + K.x, OY + K.y, 1, {frame: false, expr: o.keeperExpr || 'neutral', talk: o.talk});
  if (kind === 'stables') for (const s of here){ const q = offers[s.i], I = q.ic || {}; horse(g, s.x + 12, cy - 22, I.coat || COATS[0], !!I.mule, o.sel === q.key, t); }
  counter(g, kind, w, H, cy); onCounter(g, kind, w, cy, t);
  for (const s of here){ const q = offers[s.i];
    if (kind !== 'stables'){ const ix = s.x + Math.round((s.w - 18)/2); offerIcon(g, q.ic || {}, ix, s.y, t); if (o.sel === q.key){ g.strokeStyle = '#f2c55e'; g.lineWidth = 1; g.strokeRect(OX + ix - 2.5, OY + s.y - 2.5, 23, 23); } }
    if (q.label){ const lw = textWidth(q.label), lx = s.x + Math.round(s.w/2); if (lw + 4 <= s.w){ rect(g, '#120e18', lx - Math.ceil(lw/2) - 3, cy + 7, lw + 6, 12); rect(g, '#2a2236', lx - Math.ceil(lw/2) - 2, cy + 8, lw + 4, 10); T(g, q.label, lx + OX, cy + 9 + OY, o.sel === q.key ? '#f2c55e' : '#e8e2f2', 'center'); } } }
  if (!offers.length && o.empty){ const lw = textWidth(o.empty), mx = Math.round((L.x0 + L.x1)/2); if (lw + 8 <= L.x1 - L.x0){ rect(g, '#120e18', mx - Math.ceil(lw/2) - 5, cy + 7, lw + 10, 12); rect(g, '#2a2236', mx - Math.ceil(lw/2) - 4, cy + 8, lw + 8, 10); T(g, o.empty, mx + OX, cy + 9 + OY, '#a39cba', 'center'); } }
  if (pages > 1){ for (const [ax, dir] of [[w - 22, 1], [w - 62, -1]]){      /* (the arrows a thumb's tap apart, iq-m5-330; each its own 36 wide, iq-m5-331) */ const on = dir > 0 ? p < pages - 1 : p > 0; rect(g, on ? '#3a2c1e' : '#2a2018', ax, H - 12, 14, 10); g.fillStyle = on ? '#f2c55e' : '#6a5a3a';
      for (let i = 0; i < 3; i++) g.fillRect(OX + ax + (dir > 0 ? 5 + i : 8 - i), OY + H - 10 + i, 1, 6 - i*2); } }
  g.restore(); OX = 0; OY = 0;
  if (kind === 'stables'){ const used = new Set(here.map(s => Math.round((s.x - 62)/60))); for (let i = 0; i < stallCount(w); i++) if (!used.has(i) && hs(o.seed + 'stall' + i) % 3) h.hits.push({x: x + 58 + i*60 + 4, y: y + cy - 46, w: 52, h: 46, tip: 'stableOwn'}); }      /* (the ostler's own horses say so: a tap on one had fallen through to the scene, iq-m5-324) */
  for (const s of here){ const q = offers[s.i], hw = Math.max(s.w + 4, 36); h.hits.push({x: x + s.x + (s.w + 4 - hw)/2 - 2, w: hw, y: y + (kind === 'stables' ? s.y - 4 : s.y - 3), h: (kind === 'stables' ? s.h + 4 : s.h + 5) + 14, fn: () => o.onPick(q), tip: q.tip || kind + 'Scene'}); }
  h.hits.push({x: x + K.x, y: y + K.y, w: K.w, h: cy - K.y, fn: () => o.onKeeper && o.onKeeper(), tip: kind + 'Scene'});
  if (pages > 1){ const AT = 30; h.hits.push({x: x + w - 40, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.min(pages - 1, p + 1))}); h.hits.push({x: x + w - 80, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.max(0, p - 1))});      /* (36 wide and 30 tall each: 28 wide and then 20 tall tapped under 40 CSS px on the Pro Max, iq-m5-331) */ }
  h.hits.push({x, y, w, h: H, tip: kind + 'Scene'});
  return {H, pages, page: p}; }

/* who keeps a counter nobody in the town staffs (the view's own, by the place and the kind) */
const ROLE = {temple: 'priest', shrine: 'priest', apothecary: 'apothecary', stables: 'ostler', smithy: 'smith', jeweller: 'jeweller', library: 'scholar'};
const NAMES = ['Aldo Venn', 'Hesta Coop', 'Mott Brindle', 'Sela Wick', 'Duff Arrow', 'Nell Marrow', 'Ivo Tarn', 'Maud Pell'];
export function counterKeeperSpec(seed, kind, name){ const hh = hs(seed); return folkSpec({id: 'kp_' + seed, name: name || NAMES[hh % NAMES.length], role: ROLE[kind] || 'trader'}); }
/* the scene kind a service is drawn as */
export const SCENE_OF = {temple: 'temple', shrine: 'shrine', apothecary: 'apothecary', stables: 'stables', smithy: 'smithy', jeweller: 'jeweller', library: 'library'};
export { SCENE_H };
