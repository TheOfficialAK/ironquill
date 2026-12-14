/* The gear shops' rooms (the shops' polish, 14 Dec; the owner: "just how the shops all look ... it's all just not
   polished"). Each place that sells gear is its own room, never one room reused (the rule Unique and detailed), laid
   round the same places for the wares (view/scenelayout.js shopLayout: the rack at the left, two shelves, the stands on
   the counter at the right, the keeper behind the counter, the window's wall at the right):
   - the market: limewashed plaster on a timber frame, a pegboard rack, pine shelves on their brackets, strings of onions
     from the beam, grain sacks and an apple barrel behind the counter, a cat asleep on the sacks (it breathes, its tail
     flicks, now and then it lifts its head);
   - the armourer: dressed grey stone, a dark oak weapon rack with a spear leant on it, oak shelves with red runners, a
     mail coat on its stand, a shield on the wall, a little anvil with a bar heating in the brazier's glow;
   - the great forge: soot-black brick, an iron rack, stone ledges, the forge's mouth with its coals breathing and sparks
     going up, the bellows working, a chain and hook from the beam, the quench trough;
   - the trading post: board walls with notices pinned all over them and a map of the roads, other guilds' banners hung
     in their colours (swaying in the draught from the door), the wares in open crates stacked as shelves, a trestle
     with the ledger and the stamps.
   Two towns' shops of a kind are never the same: the plaster's tone, the posts, the window's glazing, what hangs from
   the beam, the cat's coat, the banners' colours and devices all come from the town's own seed. The room is baked once a
   kind, width and town; what moves is drawn live. View only. */
import { R, ch, shade, plank, post, glow, hs, SH, SH2, WOOD, DARKWOOD, OAK, STONE, SOOT, IRONR, COPPER, BRASSR, PLASTERS,
  plasterWall, stoneWall, boardWall, floorBoards, floorFlags, skirting, windowGlass, shaft, lampGlow, flicker, lantern, candle } from './interiors.js';
import { ICON } from './buildart.js';
import { O, at } from './interiors.js';
/* a banner at one swing, kept (a few a room, three swings each) */
const BANNERS = new Map(), mkc = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };      /* (drawlint: made once a banner and a swing, and kept in BANNERS) */
function bannerKept(C, dev, bh, sw){ const key = C.join() + dev + bh + ':' + sw; let c = BANNERS.get(key); if (c) return c; c = mkc(18, bh + 4); const a = O.x, b = O.y; at(0, 0); try { banner(c.getContext('2d'), 3, 2, 10, bh, C, dev, sw); } finally { at(a, b); } BANNERS.set(key, c); if (BANNERS.size > 48) BANNERS.delete(BANNERS.keys().next().value); return c; }

export const SHOP_KINDS = ['market', 'armoury', 'forge', 'tradepost'];
export const shopKind = seed => { const k = String(seed || '').split(':')[1]; return SHOP_KINDS.includes(k) ? k : 'market'; };
/* the window on the right-hand wall: where its glass is (null on a narrow scene with no room for it) */
export const shopWindow = w => w >= 260 ? {x: w - 38, y: 14, w: 24, h: 46} : null;
const PINE = ['#d8b07c', '#b08850', '#86623a', '#5a4024'];

/* ------------------------------------------------------------------ the walls, one a kind */
function wallOf(g, kind, w, cy, seed){
  if (kind === 'market'){ const P = PLASTERS[hs(seed) % PLASTERS.length]; plasterWall(g, 0, 0, w, cy, P, seed);
    const step = 72 + hs(seed + 'post') % 30; for (let x = 4 + hs(seed) % 20; x < w - 8; x += step) post(g, x, 6, 6, cy - 6, DARKWOOD);
    // a timber brace across the lower wall, and the wainscot of boards under it
    boardWall(g, 0, cy - 16, w, 16, PINE, seed + 'wain'); plank(g, 0, cy - 18, w, 3, DARKWOOD, 1, seed + 'rail'); return; }
  if (kind === 'armoury'){ stoneWall(g, 0, 0, w, cy, STONE, seed, 9); for (let x = 0; x < w; x += 2) if (hs(seed + 'damp' + x) % 9 === 0) R(g, 'rgba(60,70,60,.18)', x, cy - 10 - hs(seed + x) % 8, 2, 10);      /* (drawlint: baked once a room; the damp's streaks at the foot) */
    plank(g, 0, cy - 6, w, 6, OAK, 0, seed + 'kerb'); return; }
  if (kind === 'forge'){ stoneWall(g, 0, 0, w, cy, ['#6e5a56', '#56443f', '#3e302c', '#241a18'], seed, 5);
    // soot climbing the wall from the forge's side, darker as it rises toward the hood
    for (let i = 0; i < 6; i++) R(g, 'rgba(14,10,12,.13)', w*.45 + i*6, 0, w*.55 - i*12, cy - i*12); return; }
  // the trading post: boards, sun-faded, with a band of darker ones where the rain came in at the corner
  boardWall(g, 0, 0, w, cy, ['#b8946a', '#94704a', '#6e5032', '#4a3420'], seed); R(g, 'rgba(40,28,16,.16)', 0, 0, 14, cy); }

/* ------------------------------------------------------------------ the rack at the left, one a kind */
function rackOf(g, kind, seed){ const x = 8, y = 8, h = 84;
  if (kind === 'market'){ ch(g, PINE[3], x - 1, y - 1, 32, h + 2, 2); ch(g, PINE[1], x, y, 30, h, 2); R(g, PINE[0], x + 1, y, 28, 1);
    for (let j = y + 4; j < y + h - 2; j += 6) for (let i = x + 3; i < x + 28; i += 6) R(g, PINE[3], i, j, 1, 1);      /* (drawlint: baked once a room; the pegboard's holes) */
    for (const py of [16, 54]){ R(g, PINE[3], x + 10, py - 3, 2, 3); R(g, PINE[3], x + 19, py - 3, 2, 3); }
    // a coil of rope on its own peg below the wares
    const rx = x + 15, ry = y + h - 14; for (let i = 0; i < 3; i++) ch(g, i % 2 ? '#a88a5a' : '#c8aa7a', rx - 6 + i, ry + i*2, 12 - i*2, 3, 1); R(g, '#7a603a', rx - 1, ry - 3, 2, 3); return; }
  if (kind === 'armoury'){ // dark oak: two uprights, a crossbar at each slot with iron cradles, a spear leant on it
    post(g, x, y, 4, h, OAK); post(g, x + 26, y, 4, h, OAK); for (const py of [14, 52, 88]) plank(g, x - 1, py + 18, 32, 3, OAK, 2, seed + py);
    for (const py of [14, 52]){ R(g, IRONR[2], x + 9, py + 15, 2, 4); R(g, IRONR[2], x + 19, py + 15, 2, 4); }
    for (let i = 0; i < h + 6; i++) R(g, i % 7 ? '#7a5a36' : '#5a3e24', x + 34 - Math.round(i*.08), y - 4 + i, 2, 1);      /* (drawlint: baked once a room; the leant spear's shaft) */
    ch(g, IRONR[0], x + 33, y - 10, 3, 7, 1); R(g, IRONR[2], x + 35, y - 9, 1, 5); return; }
  if (kind === 'forge'){ post(g, x + 2, y, 3, h, IRONR); post(g, x + 25, y, 3, h, IRONR); for (const py of [32, 70]) plank(g, x, py + 2, 30, 2, IRONR, 2);
    for (const hx of [x + 8, x + 20]) for (const py of [14, 52]){ R(g, IRONR[3], hx, py - 2, 1, 4); R(g, IRONR[3], hx, py + 1, 3, 1); } return; }
  // the trading post: a crate stood on its end, a cubby to each slot
  ch(g, '#4a3420', x - 1, y - 1, 32, h + 2, 1); for (const [cy0, ch0] of [[y, 40], [y + 42, 42]]){ ch(g, '#a8845a', x, cy0, 30, ch0, 1); R(g, '#6e5032', x + 3, cy0 + 3, 24, ch0 - 6); R(g, '#c8a476', x, cy0, 30, 1); R(g, '#86663e', x, cy0 + ch0 - 3, 30, 3); }
  R(g, '#3a2a18', x + 5, y + 34, 20, 1); }

/* ------------------------------------------------------------------ the shelves, one a kind */
function shelvesOf(g, kind, L, seed){ const x0 = L.sx0 - 2, x1 = L.sx1 + 2, rows = [40, 76];
  if (kind === 'tradepost'){ // open crates stacked as shelves: one behind each slot, its boards and its stencil mark
    for (const b of L.shelves){ const cx = b.x - 4, cy = b.y - 3, k = hs(seed + 'cr' + b.x + b.y); shade(g, cx + 2, cy + 22, 26, 3);
      ch(g, '#4a3420', cx - 1, cy - 1, 28, 24, 1); ch(g, k % 2 ? '#b08c5e' : '#a07c50', cx, cy, 26, 22, 1); R(g, '#5e4428', cx + 2, cy + 2, 22, 18); R(g, '#76583a', cx + 2, cy + 2, 22, 2);
      R(g, '#c8a476', cx, cy, 26, 1); R(g, '#86663e', cx, cy + 19, 26, 3); if (k % 3 === 0) R(g, 'rgba(60,40,30,.6)', cx + 4, cy + 20, 6, 1); }
    return; }
  for (const sy of rows){ const P = kind === 'market' ? PINE : kind === 'armoury' ? OAK : kind === 'forge' ? ['#8a7a74', '#6a5a56', '#4a3c3a', '#2e2422'] : WOOD;
    if (kind === 'armoury') R(g, '#8a2a2a', x0 + 2, sy - 1, x1 - x0 - 4, 1);      // the red runner on the oak
    plank(g, x0, sy, x1 - x0, kind === 'forge' ? 5 : 3, P, kind === 'forge' ? 3 : 4, seed + 'sh' + sy);
    if (kind === 'armoury') { R(g, '#6a1a1a', x0 + 2, sy - 1, x1 - x0 - 4, 1); R(g, '#a83a3a', x0 + 2, sy - 2, x1 - x0 - 4, 1); }
    const span = x1 - x0, nb = Math.max(2, Math.round(span/90));
    for (let i = 0; i < nb; i++){ const bx = x0 + 6 + Math.round(i*(span - 14)/(nb - 1));
      if (kind === 'forge'){ ch(g, P[2], bx - 1, sy + 5, 5, 4, 1); R(g, P[3], bx + 3, sy + 5, 1, 4); }
      else if (kind === 'armoury'){ R(g, IRONR[2], bx, sy + 3, 2, 6); R(g, IRONR[1], bx, sy + 3, 1, 6); R(g, IRONR[2], bx - 2, sy + 8, 5, 1); }
      else { R(g, P[2], bx, sy + 3, 2, 5); R(g, P[3], bx + 2, sy + 3, 1, 5); R(g, P[2], bx + 1, sy + 7, 3, 1); } } } }

/* ------------------------------------------------------------------ what hangs from the beam and stands behind the counter */
const ONION = [['#d8a868', '#b8844a', '#8a5a2a'], ['#e8dcc4', '#c8b898', '#9a8a6a'], ['#a84a4a', '#843434', '#5a2020']];
function hangers(g, kind, L, w, seed){ const gaps = []; const S = L.shelves.filter(b => b.y < 40).map(b => b.x).sort((a, b) => a - b);
  for (let i = 0; i + 1 < S.length; i++) gaps.push(Math.round((S[i] + 18 + S[i + 1])/2) - 2);
  if (kind === 'market') gaps.forEach((gx, i) => { const k = hs(seed + 'on' + i); if (k % 3 === 0) return; const C = ONION[k % ONION.length], n = 3 + k % 2;
    R(g, '#8a7040', gx + 1, 6, 1, 3); for (let j = 0; j < n; j++){ const oy = 9 + j*3, ox = gx + ((j + k) % 2 ? 1 : -1); ch(g, C[1], ox, oy, 4, 4, 1); R(g, C[0], ox + 1, oy, 1, 2); R(g, C[2], ox + 3, oy + 1, 1, 2); } });
  if (kind === 'forge') gaps.forEach((gx, i) => { if (i % 2) return; for (let j = 0; j < 12; j += 2) R(g, j % 4 ? IRONR[2] : IRONR[1], gx + 1, 6 + j, 2, 2); R(g, IRONR[1], gx, 18, 4, 1); R(g, IRONR[2], gx + 3, 16, 1, 2); });
  if (kind === 'armoury') gaps.forEach((gx, i) => { const k = hs(seed + 'pv' + i); if (k % 3) return; R(g, '#3a2a1e', gx + 1, 6, 1, 4); ch(g, ['#7a2a2a', '#2a3a6a', '#3a5a2a'][k % 3], gx - 2, 10, 7, 8, 1); R(g, '#e2b04a', gx, 13, 3, 1); }); }
/* the trading post's notices pinned on the boards: papers each its own size and paper, a few lines of a hand, a pin */
function notices(g, x, y, w, h, seed){ for (let i = 0; i < 6; i++){ const k = hs(seed + 'nt' + i), nw = 8 + k % 7, nh = 9 + (k >>> 4) % 5, nx = x + (k >>> 8) % Math.max(1, w - nw), ny = y + (k >>> 14) % Math.max(1, h - nh), pa = k % 3 ? ['#efe4c8', '#cfc2a2'] : ['#e4dccc', '#bcb2a0'];
    shade(g, nx + 1, ny + nh, nw, 1); ch(g, pa[0], nx, ny, nw, nh, 1); R(g, pa[1], nx + nw - 1, ny + 1, 1, nh - 1); for (let j = 3; j < nh - 1; j += 2) R(g, '#8a7a66', nx + 2, ny + j, nw - 4 - (k >>> j) % 3, 1); R(g, '#b8302a', nx + Math.round(nw/2), ny, 1, 1); } }
const BANNER = [['#8a2a2a', '#e2b04a'], ['#2a3a6a', '#d8d0c0'], ['#2e5a32', '#e2b04a'], ['#4a2a5a', '#c8c0b0'], ['#7a5a1e', '#2a2018'], ['#1e4a4a', '#e8dcc0'], ['#5a1e2a', '#a8c8e0'], ['#2a2a30', '#c84a4a']];
const DEVICES = ['crown', 'anchor', 'picks', 'antlers', 'sheaf', 'leaf', 'eel'];
/* one banner: its pole, the cloth hanging with its swallow-cut tail, a device of the guild's, shaded at its right edge;
   sw: how far its foot swings (live) */
export function banner(g, bx, by, bw, bh, C, dev, sw){ R(g, '#3a2414', bx - 2, by - 2, bw + 4, 2); R(g, '#5a3a20', bx - 2, by - 2, bw + 4, 1); R(g, '#e2b04a', bx - 3, by - 2, 1, 2); R(g, '#e2b04a', bx + bw + 2, by - 2, 1, 2);
  for (let j = 0; j < bh; j++){ const off = Math.round(sw*j/bh), tail = j >= bh - 4 ? j - (bh - 4) : -1, row = bx + off;
    if (tail < 0){ R(g, C[0], row, by + j, bw, 1); R(g, 'rgba(255,240,220,.16)', row, by + j, 1, 1); R(g, 'rgba(20,16,34,.3)', row + bw - 1, by + j, 1, 1); }
    else { const half = Math.floor(bw/2), cut = tail; R(g, C[0], row, by + j, Math.max(0, half - cut), 1); R(g, C[0], row + half + cut, by + j, Math.max(0, bw - half - cut), 1); } }
  const ic = ICON[dev] || ICON.sheaf; if (ic) for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) if (ic[j][i] === '#') R(g, C[1], bx + Math.round((bw - 6)/2) + i + Math.round(sw*(5 + j)/bh), by + 5 + j, 1, 1); }      /* (drawlint: six by six device, a few banners a frame) */
/* behind the counter, right of the keeper: what stands there, one a kind (static part) */
function behind(g, kind, L, w, cy, seed){ const k0 = L.keeper.x + 38, k1 = w - (w >= 260 ? 48 : 14);
  if (kind === 'market'){ // grain sacks slumped against the wainscot, an apple barrel, a basket of eggs
    const sx = k0 + 4 + hs(seed + 'sk') % 10; for (let i = 0; i < 3; i++){ const x = sx + i*13 - (i === 2 ? 20 : 0), y = cy - (i === 2 ? 24 : 15), C = i % 2 ? ['#d8c49a', '#b8a476', '#8a7a52'] : ['#cab48a', '#a89466', '#7a6a48'];
      shade(g, x + 2, y + 15, 14, 3); ch(g, C[1], x, y + 2, 15, 13, 3); ch(g, C[0], x + 2, y, 9, 4, 1); R(g, C[0], x + 1, y + 3, 3, 9); R(g, C[2], x + 12, y + 4, 2, 9); R(g, '#7a603a', x + 5, y + 1, 5, 1); R(g, C[2], x + 4, y + 8, 6, 1); }
    const bx = Math.min(k1 - 24, sx + 48); if (bx > sx + 30){ shade(g, bx + 2, cy - 1, 18, 3); ch(g, OAK[1], bx, cy - 20, 17, 20, 2); for (const yy of [cy - 17, cy - 6]) R(g, IRONR[2], bx, yy, 17, 2); R(g, OAK[0], bx + 2, cy - 20, 2, 20); R(g, OAK[3], bx + 15, cy - 19, 2, 18);
      for (let i = 0; i < 5; i++){ const ax = bx + 2 + i*3, ay = cy - 23 + (i % 2); ch(g, i === 2 ? '#a8b84a' : '#c83a2a', ax, ay, 4, 4, 1); R(g, '#f08a6a', ax + 1, ay, 1, 1); } }
    return; }
  if (kind === 'armoury'){ // a mail coat on its stand, a heater shield on the wall, the anvil by the brazier under the window
    const mx = k0 + 8 + hs(seed + 'mn') % 12; shade(g, mx + 2, cy - 1, 20, 3); R(g, OAK[2], mx + 8, cy - 12, 3, 12); R(g, OAK[1], mx + 2, cy - 2, 15, 2);
    ch(g, IRONR[1], mx, cy - 32, 19, 20, 3); for (let j = cy - 31; j < cy - 13; j += 2) for (let i = mx + 1; i < mx + 18; i += 2) R(g, (i + j) % 4 ? IRONR[0] : IRONR[2], i, j, 1, 1);      /* (drawlint: baked once a room; the mail's rings) */
    R(g, IRONR[2], mx + 17, cy - 30, 2, 18); ch(g, IRONR[1], mx + 4, cy - 40, 11, 8, 2); R(g, IRONR[0], mx + 5, cy - 40, 4, 2); R(g, '#1e1a22', mx + 6, cy - 36, 7, 1);
    const sx = mx + 30; if (sx + 16 < k1){ const C = ['#7a2a2a', '#2a3a6a', '#3a5a2a'][hs(seed + 'sh') % 3]; shade(g, sx + 2, cy - 22, 14, 18);
      for (let j = 0; j < 18; j++){ const ww = j < 10 ? 14 : 14 - (j - 9)*1.6; R(g, C, sx + (14 - ww)/2, cy - 40 + j, ww, 1); }      /* (drawlint: baked once a room; a heater shield's rows) */
      R(g, '#e2b04a', sx + 6, cy - 37, 2, 12); R(g, '#e2b04a', sx + 3, cy - 33, 8, 2); R(g, 'rgba(255,240,220,.2)', sx + 1, cy - 40, 2, 10); }
    return; }
  if (kind === 'forge'){ // the forge's mouth: a brick arch round the coals, its hood above, the trough and the bellows
    const fw = Math.min(70, k1 - k0 - 24), fx = k1 - fw - 4; if (fw < 34) return;
    ch(g, '#3a2e2c', fx - 2, cy - 44, fw + 4, 44, 2); stoneWall(g, fx, cy - 42, fw, 42, ['#8a5a4a', '#6e4436', '#52302a', '#321c18'], seed + 'fg', 5);
    ch(g, '#140c0c', fx + 8, cy - 28, fw - 16, 20, 4); R(g, '#2a1410', fx + 10, cy - 12, fw - 20, 3); ch(g, SOOT[2], fx - 4, cy - 50, fw + 8, 8, 2); R(g, SOOT[1], fx - 4, cy - 50, fw + 8, 1);
    // the quench trough in front at the left of the forge, its water dark
    const tx = fx - 28; if (tx > k0){ shade(g, tx + 2, cy - 1, 24, 3); ch(g, OAK[1], tx, cy - 12, 22, 12, 1); R(g, '#2a3a4a', tx + 2, cy - 12, 18, 2); R(g, '#5a7a8a', tx + 3, cy - 12, 5, 1); R(g, IRONR[2], tx, cy - 8, 22, 1); }
    return; }
  // the trading post: a map of the roads pinned up, notices all round it; the banners and the crates are drawn live/by slot
  const mx = k0 + 6; if (k1 - mx > 40){ const mw = Math.min(44, k1 - mx - 30); shade(g, mx + 2, 82 + 26, mw, 2); ch(g, '#d8c8a0', mx, 82, mw, 26, 1); R(g, '#b8a47c', mx + mw - 2, 83, 2, 24);
    for (let i = 0; i < 4; i++){ const k = hs(seed + 'rd' + i); let px = mx + 3, py = 85 + k % 18; for (let s = 0; s < mw - 6; s += 2){ R(g, '#8a5a3a', px, py, 2, 1); px += 2; py += ((k >>> (s % 24)) & 3) === 0 ? 1 : ((k >>> (s % 24)) & 3) === 1 ? -1 : 0; py = Math.max(84, Math.min(105, py)); } }      /* (drawlint: baked once a room; the map's roads) */
    for (let i = 0; i < 5; i++){ const k = hs(seed + 'tw' + i); R(g, '#7a2a2a', mx + 4 + k % (mw - 8), 85 + (k >>> 6) % 18, 2, 2); }
    notices(g, mx + mw + 4, 80, Math.max(10, k1 - mx - mw - 6), 26, seed); }
  notices(g, L.sx0, 42, Math.min(60, L.sx1 - L.sx0), 12, seed + 'top'); }

/* ------------------------------------------------------------------ the window's frame (the glass is drawn live) */
function windowFrame(g, kind, w, seed){ const W = shopWindow(w); if (!W) return; const f = kind === 'armoury' || kind === 'forge' ? STONE : DARKWOOD;
  shade(g, W.x + 1, W.y + W.h + 3, W.w + 6, 3); ch(g, f[3], W.x - 3, W.y - 6, W.w + 6, W.h + 9, 3); ch(g, f[1], W.x - 2, W.y - 5, W.w + 4, W.h + 7, 3);
  R(g, f[0], W.x - 2, W.y - 3, 1, W.h + 3); R(g, '#1a1620', W.x, W.y, W.w, W.h);
  plank(g, W.x - 5, W.y + W.h + 1, W.w + 10, 3, f === STONE ? STONE : OAK, 2, seed + 'sill'); }
/* the floor in the strip below the counter */
function floorOf(g, kind, w, H, cy, seed){ if (kind === 'armoury' || kind === 'forge') floorFlags(g, 0, cy, w, H - cy, kind === 'forge' ? SOOT : STONE, seed); else floorBoards(g, 0, cy, w, H - cy, ['#6a4c30', '#4e3622', '#3c2a1a', '#2a1c12'], seed); }

/* ------------------------------------------------------------------ the counter (drawn over the keeper's waist) */
function counterOf(g, kind, w, H, L, seed){ const cy = L.counterY, x0 = 6, x1 = w - 6, P = kind === 'market' ? PINE : kind === 'armoury' ? OAK : kind === 'forge' ? ['#6a6266', '#4e464c', '#383236', '#221e22'] : WOOD;
  shade(g, x0 + 3, cy + 31, x1 - x0, 5);
  if (kind === 'tradepost'){ // a trestle: a thick top on two X legs, parcels under it
    ch(g, P[2], x0, cy + 4, x1 - x0, 6, 1); for (const lx of [x0 + 20, x1 - 30]){ for (let i = 0; i < 22; i++){ R(g, P[2], lx + Math.round(i*.45), cy + 9 + i, 2, 1); R(g, P[3], lx + 10 - Math.round(i*.45), cy + 9 + i, 2, 1); } }      /* (drawlint: baked once a room; the trestle's crossed legs) */
    for (let i = 0; i < 4; i++){ const k = hs(seed + 'pc' + i), px = x0 + 50 + i*((x1 - x0 - 110)/4), pw = 14 + k % 10, ph = 9 + (k >>> 4) % 8; shade(g, px + 2, cy + 31, pw, 2); ch(g, k % 2 ? '#c8a878' : '#b8986a', px, cy + 31 - ph, pw, ph, 1); R(g, '#7a5a3a', px + Math.round(pw/2), cy + 31 - ph, 1, ph); R(g, '#7a5a3a', px, cy + 31 - Math.round(ph/2), pw, 1); R(g, '#efe6d0', px + 2, cy + 33 - ph, 5, 3); }
    plank(g, x0 - 2, cy, x1 - x0 + 4, 5, P, 0, seed + 'top'); return; }
  ch(g, P[2], x0, cy + 4, x1 - x0, 28, 1);
  const pw = kind === 'armoury' ? 40 : 34; for (let x = x0 + 4; x < x1 - 8; x += pw){ const ww = Math.min(pw - 6, x1 - 4 - x); if (ww < 8) break; ch(g, P[1], x, cy + 8, ww, 20, 2); R(g, P[0], x + 2, cy + 8, ww - 4, 1); R(g, P[3], x + 2, cy + 27, ww - 4, 1); R(g, P[3], x + ww - 1, cy + 10, 1, 16);
    if (kind === 'market' && hs(seed + 'kn' + x) % 3 === 0) ch(g, P[2], x + 6 + hs(seed + x) % Math.max(1, ww - 12), cy + 14, 3, 2, 0); }
  if (kind === 'armoury') for (let x = x0 + 12; x < x1; x += 40){ R(g, IRONR[2], x, cy + 4, 4, 28); R(g, IRONR[1], x, cy + 4, 1, 28); R(g, IRONR[0], x + 1, cy + 8, 2, 2); R(g, IRONR[0], x + 1, cy + 24, 2, 2); }
  if (kind === 'forge') for (let i = 0; i < 9; i++){ const k = hs(seed + 'sc' + i); R(g, P[3], x0 + 10 + k % (x1 - x0 - 20), cy + 6 + (k >>> 7) % 22, 3 + (k >>> 3) % 5, 1); }      // the scars of hot work on its face
  plank(g, x0 - 2, cy, x1 - x0 + 4, 4, P, 0, seed + 'top'); R(g, P[3], x0 - 1, cy + 4, x1 - x0 + 2, 1);
  // what lies on the counter at the keeper's left: the trade's own things (kept clear of the stands at the right)
  const bx = x0 + 6;
  if (kind === 'market'){ ch(g, '#6a2a2a', bx, cy - 4, 14, 4, 1); R(g, '#efe6d0', bx + 1, cy - 5, 12, 2); R(g, '#8a3a3a', bx, cy - 4, 14, 1);
    const sx = bx + 20; R(g, '#c08a2c', sx + 5, cy - 12, 1, 12); R(g, '#f2c55e', sx, cy - 12, 11, 1); ch(g, '#c08a2c', sx - 1, cy - 9, 5, 2, 0); ch(g, '#c08a2c', sx + 7, cy - 8, 5, 2, 0); R(g, '#7a5218', sx + 3, cy - 1, 5, 1); }
  else if (kind === 'armoury'){ ch(g, '#5a5a62', bx, cy - 3, 16, 3, 1); R(g, '#7a7a84', bx + 1, cy - 3, 14, 1); ch(g, '#c8b070', bx + 20, cy - 7, 5, 7, 1); R(g, '#7a5a2a', bx + 21, cy - 9, 3, 2); }
  else if (kind === 'forge'){ ch(g, IRONR[1], bx, cy - 6, 18, 4, 1); R(g, IRONR[2], bx + 6, cy - 2, 6, 2); R(g, IRONR[0], bx, cy - 6, 18, 1); R(g, '#5a3a22', bx + 22, cy - 3, 12, 2); R(g, IRONR[1], bx + 32, cy - 6, 5, 5); }
  else { ch(g, '#3a2a4a', bx, cy - 5, 16, 5, 1); R(g, '#efe6d0', bx + 1, cy - 6, 14, 2); R(g, '#1a1414', bx + 20, cy - 4, 4, 4); R(g, '#b8302a', bx + 26, cy - 5, 5, 5); R(g, '#7a1a1a', bx + 27, cy - 3, 3, 1); } }

/* ------------------------------------------------------------------ the room, baked; the counter, baked */
export function shopRoom(g, kind, w, H, L, seed){ const cy = L.counterY;
  wallOf(g, kind, w, cy, seed); plank(g, 0, 0, w, 6, DARKWOOD, 2, seed + 'beam');
  for (let x = 20 + hs(seed + 'j') % 30; x < w; x += 58){ ch(g, DARKWOOD[1], x, 0, 6, 8, 1); R(g, DARKWOOD[3], x + 5, 1, 1, 6); }      // the joists' ends over the beam
  windowFrame(g, kind, w, seed); hangers(g, kind, L, w, seed); rackOf(g, kind, seed); shelvesOf(g, kind, L, seed); behind(g, kind, L, w, cy, seed);
  floorOf(g, kind, w, H, cy, seed); skirting(g, 0, cy, w, kind === 'armoury' || kind === 'forge' ? STONE : DARKWOOD, seed);
  shade(g, 10, cy - 2, w - 18, 4); }
export function shopCounter(g, kind, w, H, L, seed){ counterOf(g, kind, w, H, L, seed); }

/* ------------------------------------------------------------------ what lives in the room */
/* the cat (the market's): asleep on the sacks, breathing, its tail's tip flicking, now and then its head up to look */
const CATS = [['#e0a060', '#b8743a', '#7a4a22'], ['#9a9aa4', '#6e6e7a', '#44444e'], ['#3a3440', '#24202a', '#141018'], ['#e8e0d4', '#c8bca8', '#8a7e6a']];
export function cat(g, x, y, t, seed){ const C = CATS[hs(seed + 'cat') % CATS.length], br = Math.sin(t*1.9 + hs(seed) % 7) > 0 ? 1 : 0, up = ((t + hs(seed) % 40)/23) % 1 < .12, fl = Math.sin(t*3.1 + hs(seed) % 9) > .7 ? 1 : 0;
  shade(g, x + 1, y + 6, 15, 2); ch(g, C[1], x, y + 1 - br, 13, 6 + br, 2); R(g, C[0], x + 2, y + 1 - br, 8, 1); R(g, C[2], x + 2, y + 6, 10, 1);
  if (C === CATS[0]) for (let i = 3; i < 11; i += 3) R(g, C[2], x + i, y + 2 - br, 1, 3);      // a ginger's stripes
  const hx = x + 10, hy = y + (up ? -3 : 0); ch(g, C[1], hx, hy, 6, 5, 1); R(g, C[0], hx + 1, hy, 3, 1); R(g, C[1], hx, hy - 1, 1, 2); R(g, C[1], hx + 4, hy - 1, 1, 2);
  if (up){ R(g, '#c8e070', hx + 2, hy + 2, 1, 1); R(g, '#c8e070', hx + 4, hy + 2, 1, 1); } else R(g, C[2], hx + 2, hy + 3, 3, 1);
  R(g, C[1], x - 3, y + 4, 4, 2); R(g, C[1], x - 4, y + 2 - fl, 2, 3); }
/* the room's live layer behind the keeper: the window's glass and its light, the forge breathing, the banners swaying */
export function shopLive(g, kind, w, H, L, LT, t, seed){ const cy = L.counterY, W = shopWindow(w);
  if (W){ windowGlass(g, W.x, W.y, W.w, W.h, LT, t, seed, [2, 3]); }
  if (kind === 'forge'){ const k0 = L.keeper.x + 38, k1 = w - (w >= 260 ? 48 : 14), fw = Math.min(70, k1 - k0 - 24), fx = k1 - fw - 4;
    if (fw >= 34){ const f = flicker(t, seed + 'forge'), pulse = .5 + .5*Math.sin(t*1.6);
      ch(g, `rgba(255,${Math.round(110 + 40*pulse)},40,${(.75 + .2*f).toFixed(2)})`, fx + 10, cy - 18, fw - 20, 8, 2);
      for (let i = 0; i < Math.floor((fw - 20)/5); i++){ const fl = Math.sin(t*8 + i*1.7 + (hs(seed) % 9)), hh = 3 + Math.round((fl + 1)*2.5); R(g, fl > 0 ? '#f6a23a' : '#d84a1c', fx + 11 + i*5, cy - 18 - hh, 3, hh); R(g, '#fff0a0', fx + 12 + i*5, cy - 19, 1, 2); }
      for (let i = 0; i < 6; i++){ const k = hs(seed + 'sp' + i), u = ((t*.6 + (k % 100)/100) % 1), sx = fx + 12 + k % (fw - 24) + Math.round(Math.sin(t*3 + i)*3*u), sy = cy - 22 - Math.round(u*30); R(g, u < .6 ? '#ffd27a' : '#f6a23a', sx, sy, 1, 1); }
      // the bellows at the forge's side, breathing in and out
      const bx = fx + fw + 1, op = Math.round(2 + 2*Math.sin(t*1.8)); if (bx + 12 < w - 4){ ch(g, '#5a3a22', bx, cy - 26 + op, 12, 9 - op, 2); R(g, '#7a5232', bx, cy - 26 + op, 12, 1); R(g, OAK[2], bx + 2, cy - 30 + op, 1, 4); R(g, '#3a2a1a', bx - 3, cy - 21, 4, 2); } } }
  if (kind === 'armoury'){ const k1 = w - (w >= 260 ? 48 : 14), ax = k1 - 22; if (ax > L.keeper.x + 90){ const f = flicker(t, seed + 'braz'), pulse = .5 + .5*Math.sin(t*1.3);
      // the brazier's coals and the bar heating on the little anvil beside it
      shade(g, ax + 2, cy - 1, 16, 3); R(g, IRONR[2], ax + 2, cy - 10, 2, 10); R(g, IRONR[2], ax + 10, cy - 10, 2, 10); ch(g, IRONR[1], ax, cy - 14, 14, 5, 1);
      ch(g, `rgba(255,${Math.round(100 + 50*pulse)},40,${(.8*f).toFixed(2)})`, ax + 2, cy - 16, 10, 3, 1); R(g, '#fff0a0', ax + 5, cy - 16, 2, 1);
      ch(g, IRONR[1], ax - 16, cy - 8, 12, 4, 1); R(g, IRONR[2], ax - 13, cy - 4, 6, 4); R(g, IRONR[0], ax - 16, cy - 8, 12, 1); R(g, `rgb(255,${Math.round(120 + 60*pulse)},60)`, ax - 14, cy - 10, 8, 2);
      glow(g, ax + 7, cy - 14, Math.round(20 + 4*pulse), `rgba(255,150,70,${(.22 + .08*pulse).toFixed(3)})`); } }
  if (kind === 'tradepost'){ const k0 = L.keeper.x + 38, k1 = w - (w >= 260 ? 48 : 14), n = Math.max(0, Math.min(4, Math.floor((k1 - k0 - 56)/16)));
    // other guilds' banners, hung from a rod above the map, swaying a little in the draught from the door
    for (let i = 0; i < n; i++){ const k = hs(seed + 'bn' + i), C = BANNER[k % BANNER.length], sw = Math.round(Math.sin(t*.9 + i*1.3)*1.2), bh = 24 + k % 5, dev = DEVICES[(k >>> 5) % DEVICES.length];
      g.drawImage(bannerKept(C, dev, bh, sw), k1 - 14 - i*16 - 3 + O.x, 78 + O.y); } }
  if (kind === 'market'){ // the cat on the sacks (if this market keeps one)
    if (hs(seed + 'haspet') % 4 !== 0){ const sx = L.keeper.x + 42 + hs(seed + 'sk') % 10; cat(g, sx + 8, cy - 31, t, seed); } } }
/* the lights of the room after dark, and the day's shaft through its window */
export function shopLights(g, kind, w, H, L, LT, t, seed){ const W = shopWindow(w), cy = L.counterY;
  if (W) shaft(g, W.x, W.x + W.w, W.y + W.h, cy + 30, LT, t, LT.storm ? '200,210,230' : null);
  return W; }
/* the lamps the room lights after dark: [x, y, r, colour] */
export function shopLamps(kind, w, L){ const W = shopWindow(w), cy = L.counterY, out = [[Math.round(w*.5), cy - 10, 34, '255,206,130']];
  if (kind === 'forge'){ const k0 = L.keeper.x + 38, k1 = w - (w >= 260 ? 48 : 14), fw = Math.min(70, k1 - k0 - 24); if (fw >= 34) out.push([k1 - fw/2 - 4, cy - 18, 70, '255,140,60']); }
  if (W) out.push([W.x - 18, 30, 30, '255,206,130']);
  return out; }
export { lantern, candle, lampGlow };
