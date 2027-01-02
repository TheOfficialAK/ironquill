/* The travelling players drawn (the owner's pick of 28 Dec, plays about his guild): the painted cloth behind the boards, the
   wigs and paper armour a player puts on to be one of the guild's heroes, and what they wave about. The wagon, the boards and
   the cloth beasts are solids (view/playmodels.js). View only; each cloth painted once and kept. */
import { lookOf } from './herolook.js';
import { headDrop } from './rigdata.js';

/* ---- the backcloth: painted the way a carter would, flat colours, too big a sun, everything a little wrong ---- */
export const CLOTH = {w: 64, h: 42};
const SKY = {wood: ['#7fb2c8', '#a9cfd0'], snow: ['#8fb0d8', '#c4d8ea'], fen: ['#8aa8a0', '#b9c4a0'], sea: ['#74b4d4', '#b4dce0'], hall: ['#d89a5a', '#f0c87a'], cave: ['#2c2438', '#443650'], ash: ['#8a3a34', '#c8683c'], fields: ['#86bce0', '#c0dfe4']};
const KEPT = new Map();
export function clothArt(land, liv){ const key = land + liv; let c = KEPT.get(key); if (c) return c; if (KEPT.size > 8) KEPT.clear();
  c = document.createElement('canvas'); /* (drawlint: one picture a cloth, kept for as long as the troupe is about, eight at most) */ c.width = CLOTH.w; c.height = CLOTH.h; const g = c.getContext('2d'), W = CLOTH.w, H = CLOTH.h, S = SKY[land] || SKY.fields, r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  const disc = (x, y, q, f) => { for (let j = -q; j <= q; j++){ const w = Math.round(Math.sqrt(q*q - j*j + q*.6)); r(x - w, y + j, w*2 + 1, 1, f); } };
  r(0, 0, W, H, S[0]); r(0, 14, W, 12, S[1]); for (let x = 0; x < W; x += 2) r(x, 13, 1, 1, S[1]);
  const hump = (cx, w, h, y0, f, lit) => { for (let x = -w; x <= w; x++){ const t = Math.round(h*Math.cos(x/w*1.5)); if (t > 0) r(cx + x, y0 - t, 1, t, x < -w*.2 && lit ? lit : f); } };
  const face = (x, y, f) => { r(x - 2, y - 1, 1, 1, f); r(x + 2, y - 1, 1, 1, f); r(x - 2, y + 2, 1, 1, f); r(x - 1, y + 3, 3, 1, f); r(x + 2, y + 2, 1, 1, f); };
  if (land === 'cave'){ disc(13, 11, 6, '#e8e2c4'); disc(16, 9, 5, S[0]); r(9, 12, 1, 1, '#4a4050'); r(9, 15, 2, 1, '#4a4050'); }
  else if (land !== 'snow'){ const q = land === 'ash' ? '#ffd25a' : '#f8d860'; for (let k = 0; k < 8; k++){ const a = k*Math.PI/4; for (let n = 8; n < 11; n++) r(Math.round(13 + Math.cos(a)*n), Math.round(11 + Math.sin(a)*n), 1, 1, q); } disc(13, 11, 6, q); face(13, 11, '#a8602c'); r(9, 13, 2, 1, '#f0a05a'); r(16, 13, 2, 1, '#f0a05a'); }
  const tree = (x, y, h, a, b) => { r(x - 1, y - 4, 2, 4, '#5a3a24'); for (let k = 0; k < 3; k++) for (let j = 0; j < h/3 + 1; j++){ const w = 1 + j + (2 - k ? 0 : 1); r(x - w, y - 4 - k*Math.round(h/3.2) - Math.round(h/3) + j, w*2, 1, j < 2 ? b : a); } };
  const cloud = (x, y) => { r(x, y, 11, 3, '#f0efe4'); r(x + 2, y - 2, 6, 2, '#f8f6ee'); r(x + 1, y + 3, 8, 1, '#c8d0d4'); };
  if (land === 'wood'){ cloud(38, 7); hump(18, 26, 8, 28, '#5c8a52', '#78a060'); hump(52, 22, 9, 29, '#4c7a4a', '#689458'); r(0, 28, W, 14, '#4a7a3c'); for (const [x, y, h] of [[4, 34, 17], [16, 31, 13], [27, 33, 15], [58, 34, 18], [49, 31, 13]]) tree(x, y, h, '#2e5a34', '#4c8044'); r(32, 30, 12, 12, '#b89a62'); r(34, 28, 6, 3, '#b89a62'); }
  else if (land === 'snow'){ cloud(4, 8); for (const [x, y, h, w] of [[16, 32, 22, 15], [46, 33, 27, 19], [32, 33, 14, 11]]) for (let j = 0; j < h; j++){ const q = Math.round(w*j/h); r(x - q, y - h + j, q, 1, j < h*.4 + (x*j % 3) ? '#ffffff' : '#8a9cc0'); r(x, y - h + j, q, 1, j < h*.32 + (j*7 % 4) ? '#d4e0f2' : '#66789e'); } r(0, 32, W, 10, '#eef4fc'); r(0, 37, W, 1, '#c8d6ea'); tree(6, 38, 13, '#3c6058', '#e8f0f8'); tree(58, 39, 13, '#3c6058', '#e8f0f8'); }
  else if (land === 'fen'){ hump(40, 40, 5, 26, '#7a8a5a'); r(0, 25, W, 17, '#5a7a62'); for (let k = 0; k < 6; k++) r(4 + k*11 % 50, 28 + k*2, 13, 2, '#8fb4a8'); for (let k = 0; k < 17; k++){ const x = (k*23 + 5) % 62, y = 28 + (k*7 % 13); r(x, y - 8, 1, 8, '#8a8a3c'); r(x, y - 11, 1, 3, '#6a4024'); } }
  else if (land === 'sea'){ cloud(36, 6); r(0, 22, W, 20, '#2f6e9a'); for (let y = 24; y < H; y += 4) for (let x = (y % 8 ? 0 : 5) - 2; x < W; x += 10){ r(x, y, 5, 1, '#e4f2f4'); r(x + 1, y - 1, 3, 1, '#7cbcd0'); } r(40, 20, 16, 4, '#7a4a2a'); r(42, 24, 12, 1, '#5a3420'); r(47, 6, 1, 14, '#5a3420'); r(48, 8, 7, 9, '#f2ead0'); r(48, 11, 7, 2, '#c84838'); }
  else if (land === 'hall'){ hump(10, 20, 6, 32, '#a8743c'); r(0, 31, W, 11, '#7c8a48'); r(24, 16, 34, 18, '#a8a4a0'); r(24, 16, 34, 1, '#d0ccc4'); for (const x of [22, 53]){ r(x, 9, 8, 25, '#b8b4ac'); r(x + 5, 9, 3, 25, '#88848c'); for (let k = 0; k < 4; k++) r(x + k*2, 7, 1, 2, '#b8b4ac'); } for (let k = 0; k < 12; k++) r(26 + k*2 + (k > 5 ? 0 : 0), 14 - Math.min(k, 11 - k), 3, 1 + Math.min(k, 11 - k) + 2, '#5a4a6a'); r(37, 24, 8, 10, '#4a2e20'); r(38, 22, 6, 2, '#4a2e20'); for (const x of [31, 48]) r(x, 20, 2, 5, '#f8dc7a'); r(36, 34, 10, 8, '#c8b07a'); r(40, 1, 1, 9, '#4a3020'); r(41, 1, 6, 4, '#c84838'); }
  else if (land === 'cave'){ r(0, 26, W, 16, '#3a3040'); for (let k = 0; k < 9; k++){ const x = 1 + k*8, h = 5 + (k*5 % 7); for (let j = 0; j < h; j++) r(x + (j >> 2), 0 + j, Math.max(1, 5 - (j >> 1)), 1, '#5c4c60'); } r(26, 12, 26, 30, '#7a6a74'); r(26, 12, 2, 30, '#9a8a90'); for (let y = 14; y < H; y += 5) r(26, y, 26, 1, '#54465a'); disc(39, 20, 8, '#140e1c'); r(31, 20, 17, 22, '#140e1c'); for (const [x, y] of [[35, 24], [41, 28], [36, 34]]){ r(x, y, 2, 1, '#f8e060'); r(x + 3, y, 2, 1, '#f8e060'); } disc(18, 35, 3, '#d8d0b8'); r(16, 35, 1, 1, '#241a28'); r(19, 35, 1, 1, '#241a28'); }
  else if (land === 'ash'){ for (let j = 0; j < 22; j++){ const q = 5 + j; r(42 - q, 14 + j, q, 1, '#5c3a3c'); r(42, 14 + j, q, 1, '#3c262c'); } r(38, 13, 9, 2, '#f8a03c'); for (let j = 0; j < 20; j++) r(41 + Math.round(Math.sin(j*.7)*2), 14 + j, 2, 1, j % 3 ? '#f8782c' : '#ffd25a'); r(0, 33, W, 9, '#4a3034'); for (let k = 0; k < 5; k++) disc(44 + k*3, 9 - k*2, 2 + (k >> 1), '#7a5a5c'); }
  else { cloud(38, 6); hump(16, 24, 9, 30, '#8aae5a', '#a4c26a'); hump(50, 24, 7, 30, '#749c4e', '#90b45e'); r(0, 29, W, 13, '#c8b04e'); for (let x = 0; x < W; x += 3) r(x, 30 + (x % 4), 1, 9, '#e4cc6a'); r(27, 28, 10, 14, '#c8a878'); r(48, 20, 9, 9, '#e8dcc0'); for (let k = 0; k < 5; k++) r(47 + k, 19 - k, 11 - k*2, 1, '#b04a34'); r(51, 24, 3, 5, '#5a3420'); }
  // worn at the folds, and a doorway hung with a curtain where the players come through
  g.globalAlpha = .1; for (const x of [16, 32, 48]) r(x, 0, 1, H, '#000'); r(0, 21, W, 1, '#000'); g.globalAlpha = 1; KEPT.set(key, c); return c; }

export const PAINT = [['#c8402e', '#8e2a24', '#f2e6c8', '#f2c55e'], ['#3a6ea8', '#264a7a', '#e0a83c', '#f2e6c8'], ['#3e8248', '#28582f', '#f2e6c8', '#c8402e']];
/* the cloth on its two poles, along the back of the boards from (0,0) to (4,0): up (0 to 1) how far it is raised, gap the
   curtain swinging (0 to 1). sx, sy is the back corner on the ground; z the boards' height */
export function drawCloth(g, sx, sy, z, C, liv, up, gap, now){ const [A, D, B, F] = PAINT[liv], r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, w = CLOTH.w, h = Math.round(CLOTH.h*up); sx = Math.round(sx); sy = Math.round(sy);
  for (const x of [-2, w]){ const y = sy + (x >> 1); r(x + sx, y - z - 48, 2, 50 + z, '#5a3a24'); r(x + sx, y - z - 48, 1, 50 + z, '#8a5e38'); }
  if (h < 1) return;
  g.fillStyle = 'rgba(20,16,34,.26)'; for (let x = 0; x < w; x += 2) g.fillRect(sx + x + 2, sy + (x >> 1) - z, 2, 3);
  for (let x = 0; x < w; x += 2){ const y = sy + (x >> 1) - z - h - 2, f = Math.sin(x*.42 + now), s = Math.round(f*.7); g.drawImage(C, x, CLOTH.h - h, 2, h, sx + x, y + (up < 1 ? 0 : s*(x % 4 ? 0 : 1)), 2, h); if (f > .72){ g.globalAlpha = .1; r(sx + x, y, 2, h, '#fff'); g.globalAlpha = 1; } else if (f < -.72){ g.globalAlpha = .12; r(sx + x, y, 2, h, '#140e22'); g.globalAlpha = 1; } }
  if (up < 1) return;
  // the doorway's curtain, drawn aside as somebody comes through
  const dx = 45, dw = 12, op = Math.round(gap*8); for (let x = 0; x < dw; x++){ const y = sy + ((dx + x) >> 1) - z - 31; r(sx + dx + x, y, 1, 29, '#1c1220'); if (x < (dw - op)/2 || x >= (dw + op)/2) r(sx + dx + x, y, 1, 29 - (gap > .3 ? 2 : 0), (x + (Math.sin(now*2 + x) > .6 ? 1 : 0)) % 4 < 2 ? A : D); r(sx + dx + x, y - 1, 1, 2, F); }
  // the valance along the top, scalloped, and a flag at each end
  for (let x = -2; x < w + 2; x++){ const y = sy + (x >> 1) - z - CLOTH.h - 5, k = ((x + 64) % 10), d = 5 + Math.round(Math.sin(k/10*Math.PI)*3); r(sx + x, y, 1, d, Math.floor((x + 64)/10) % 2 ? A : B); r(sx + x, y, 1, 1, F); }
  for (const x of [-2, w]){ const y = sy + (x >> 1) - z - 54; r(sx + x + 1, y - 2, 1, 9, '#5a3a24'); r(sx + x + 1, y - 3, 1, 1, '#e8c060'); for (let i = 0; i < 9; i++) r(sx + x + 2 + i, y + Math.round(Math.sin(now*3 + i*.7 + x)*1.1) + (i >> 2), 1, Math.max(1, 6 - (i*.6 | 0)), i % 5 < 3 ? A : B); } }
/* the same, kept in twelve pictures and laid a strip at a time, so whoever stands before or behind each strip is sorted right */
const FRAMES = new Map(), FW = 82, FH = 150, FX = 6, FY = 108;
export function clothStrip(g, sx, sy, z, C, liv, gap, now, i){ const f = Math.floor(now*3) % 12, q = Math.round(gap*2), k = liv + ':' + f + ':' + q; let e = FRAMES.get(k); if (!e || e.C !== C){ if (FRAMES.size > 40) FRAMES.clear(); const c = e ? e.c : document.createElement('canvas'); if (!e){ c.width = FW; c.height = FH; } const h = c.getContext('2d'); h.clearRect(0, 0, FW, FH); drawCloth(h, FX, FY, z, C, liv, 1, q/2, f/12*Math.PI*2); FRAMES.set(k, e = {c, C}); }
  const a = i ? FX + i*16 : 0, b = i === 3 ? FW : FX + (i + 1)*16; g.drawImage(e.c, a, 0, b - a, FH, Math.round(sx) - FX + a, Math.round(sy) - FY, b - a, FH); }
/* the wing: a hanging at the left of the boards, from the cloth to the front edge, what comes on from the wagon's side comes from behind it */
export function drawWing(g, sx, sy, z, liv, now){ const [A, D, B, F] = PAINT[liv]; sx = Math.round(sx); sy = Math.round(sy); for (let i = 0; i < 26; i++){ const x = sx - i, y = sy + (i >> 1) - z, q = Math.sin(i*.8 + now*.9); g.fillStyle = i % 8 < 4 ? (q > .3 ? A : D) : q > .3 ? B : '#c0b090'; g.fillRect(x, y - 40, 1, 39); g.fillStyle = F; g.fillRect(x, y - 41, 1, 2); } g.fillStyle = '#5a3a24'; g.fillRect(sx - 27, sy + 13 - z - 44, 2, 44 + z); }
/* a footlight: a tin lantern with its back to the crowd */
export function drawFoot(g, x, y, now, k, H){ x = Math.round(x); y = Math.round(y); const f = Math.sin(now*9 + k*2) > .2, P = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
  P('#ffb04a', -1, -8 - (f ? 1 : 0), 3, 4); P('#fff0b4', 0, -7, 1, 3); P('#8a7460', -2, -5, 5, 1); P('#6a5444', -2, -4, 5, 3); P('#4c3a30', -1, -1, 3, 1); P('#b89a78', -2, -4, 1, 2); H.glow(g, x, y - 8, 12, '255,196,110', .42); }

/* ---- a player dressed as somebody: drawn after them (the rig's `hold`) ---- */
const HAIRS = {golden: ['#ffd84a', '#d8a020'], flaxen: ['#fff0a0', '#d8bc50'], brown: ['#a0683a', '#6a4022'], white: ['#ffffff', '#c4cce0'], black: ['#4a4260', '#241c34'], dark: ['#6a4a38', '#3a261c'], red: ['#ff7a30', '#b8421c'], auburn: ['#c85a30', '#803418'], grey: ['#c4c4d0', '#86869a']};
const ARMS = {knight: 'sword', paladin: 'mace', berserker: 'axe', ranger: 'bow', rogue: 'knives', mage: 'staff', warlock: 'staff', cleric: 'mace', bard: 'lute'};
/* what the players make of a hero: their hair in wool, their trade in paper, and it is all too big */
export function partOf(name, cls){ const L = lookOf(name, cls) || {}; return {name, cls, hair: HAIRS[L.col] || HAIRS.brown, long: /long|tied|braid|plait/.test(L.hair || '') || !!L.braids, spiky: /spik|short|crop/.test(L.hair || ''), bald: /bald|shav/.test(L.hair || ''), beard: L.beard, arm: ARMS[cls] || 'sword', robe: /mage|warlock|cleric/.test(cls), hat: /mage|warlock/.test(cls)}; }
const OUT = '#2a1c26', mixDark = f => '#' + [1, 3, 5].map(k => Math.round(parseInt(f.slice(k, k + 2), 16)*.5 + 12).toString(16).padStart(2, '0')).join('');
export function wear(p, o = {}){ return (g, x, y, e, now, H) => { const fc = e.facing || 1, hy = y - (31 - headDrop()) - 1, r = (a, b, w, h, f) => { g.fillStyle = f; g.fillRect(x + (fc > 0 ? a : -a - w + 1), hy + b, w, h); }, A = e.anim, wag = Math.round(Math.sin(now*7 + (e.x + e.y)*3)*(A && A.moved ? 1 : .4));
  if (e.downed) return;
  if (p){ const [a, b] = p.hair;
    const back = e._away, c = mixDark(b), row = (y0, w, f, dx = 0) => r(-(w >> 1) + dx, y0, w, 1, f), dab = L => { for (const [q, v, f] of L) r(q, v, 1, 1, f); };
    // over the shirt: a breastplate of pasteboard tied on with string and a sun daubed on it, or an old curtain for a robe
    if (!back){ if (p.robe){ row(12, 7, '#9a68b8'); for (let k = 13; k < 23; k++) row(k, k < 17 ? 9 : 11, k > 21 ? '#55306e' : '#7a4a9a'); for (let k = 13; k < 22; k++){ r(-4, k, 2, 1, '#9a68b8'); r(3, k, 1, 1, '#5e3880'); } dab([[-2, 15, '#f8e060'], [2, 17, '#f8e060'], [-1, 20, '#f8e060'], [3, 20, '#e0b850']]); }
      else { row(12, 5, '#8a8078'); row(13, 9, '#f4f0e2'); for (let k = 14; k < 18; k++) row(k, 9, '#d8d2c0'); row(18, 7, '#c0b8a4'); row(19, 5, '#8a8078'); for (let k = 13; k < 18; k++){ r(-4, k, 2, 1, '#f4f0e2'); r(4, k, 1, 1, '#a49c8a'); } r(-1, 14, 3, 3, '#e8a838'); dab([[0, 13, '#e8a838'], [-2, 15, '#e8a838'], [2, 15, '#c88428'], [0, 17, '#c88428'], [0, 15, '#f8d870'], [-5, 14, '#b89868'], [5, 13, '#b89868']]); } }
    // the wig: a mop of wool pulled down over their own hair, half as big again as the head, its fringe cut with sheep shears
    const pan = /knight|paladin/.test(p.cls), T = [[-4, 7], [-3, 11], [-2, 13], [-1, 13], [0, 15], [1, 15], [2, 15], [3, 15]], low = back ? 9 : 3;
    for (const [v, w] of T) row(v, w, c); for (let v = 4; v <= low; v++) row(v, v > 7 ? 11 : 13, c); row(-3, 7, a); for (let v = -2; v <= low - (back ? 1 : 0); v++) row(v, v < 0 ? 11 : v > 7 ? 9 : 13 - (v > 3 ? 2 : 0), a);
    for (let v = -2; v <= low; v++) for (let q = -6; q < 7; q++){ const k = (q*5 + v*7 + 70) % 9; if (Math.abs(q) > (v < 0 || v > 3 ? 4 : 5)) continue; if (k === 0 || k === 4 && q > 1 || q > 3 && k % 2) r(q, v, 1, 1, b); else if (k === 2 && v < 2 && q < 2) r(q, v, 1, 1, '#fff6d8'); }
    if (!back){ row(4, 11, a); dab([[-3, 4, b], [0, 4, b], [3, 4, b], [-4, 5, a], [-3, 5, a], [-1, 5, b], [1, 5, a], [4, 5, b]]); if (p.long && !p.beard) for (const s of [-1, 1]){ const w = s < 0 ? wag : -wag; for (const ink of [1, 0]) for (let k = 0; k < 13; k++){ const q = (s < 0 ? -7 : 6) + (k > 7 ? w : 0), v = 3 + k, t = k % 3; if (ink){ r(q - 1, v - 1, 4, 4, c); continue; } r(q, v, 2, 2, t === 1 ? b : a); if (t === 0) r(q, v, 1, 1, '#fff6d8'); } const q = (s < 0 ? -7 : 6) + w; r(q - 1, 16, 4, 1, '#d8483a'); r(q, 17, 2, 2, a); r(q + 1, 18, 1, 2, b); }
      else for (const [q, n] of [[-6, p.long ? 9 : 5], [5, p.long ? 8 : 4]]) for (let k = 0; k < n; k++){ r(q, 4 + k, 2, 1, (k + (q > 0)) % 3 ? a : b); r(q < 0 ? q - 1 : q + 2, 4 + k, 1, 1, c); } }
    else if (p.long){ for (let k = 0; k < 9; k++){ const d = k > 4 ? wag : 0; row(9 + k, k < 6 ? 5 : 3, c, d); row(9 + k, k < 6 ? 3 : 1, k % 3 ? a : b, d); } r(-1 + wag, 18, 3, 1, '#d8483a'); }
    if (p.spiky && !pan) for (const [q, h] of [[-5, 2], [-2, 4], [1, 3], [4, 2]]){ r(q - 1, -2 - h, 3, h, c); r(q, -2 - h, 1, h + 1, a); r(q, -3 - h, 1, 1, c); }
    if (p.beard && !back){ row(8, 5, a, 1); row(9, 7, a, 1); row(10, 7, a, 1); row(11, 5, a, 1); row(12, 3, b, 1 + wag); row(13, 1, c, 1 + wag); dab([[-2, 9, c], [5, 9, b], [5, 10, c], [-2, 10, c], [0, 10, b], [3, 11, b], [1, 9, b]]); }
    if (p.hat){ row(-3, 15, '#2a1f50'); row(-4, 17, '#4a3a86'); for (let k = 0; k < 9; k++){ const w = 11 - k*1.2 | 1, d = k > 5 ? 1 + (k > 7) + wag : 0; row(-5 - k, w, '#5a48a0', d); r(-(w >> 1) + d, -5 - k, 1, 1, '#7c6ac4'); r((w >> 1) + d, -5 - k, 1, 1, '#3a2c6a'); } dab([[-1, -7, '#f8e060'], [0, -7, '#f8e060'], [0, -8, '#f8e060'], [2, -10, '#f8e060'], [-3, -5, '#e0b850']]); }
    else if (pan){ row(-6, 9, '#c8c8d4'); row(-5, 11, '#e4e4ee'); row(-4, 13, '#a4a4b0'); row(-3, 13, '#84848e'); row(-2, 13, '#54545e'); dab([[-4, -5, '#fff'], [-3, -5, '#fff']]); r(7, -4, 6, 1, '#54545e'); r(7, -5, 5, 1, '#84848e'); r(12, -5, 1, 2, '#2e2e36'); } }
  const q = o.arm || p && p.arm, up = A && (A.work === 'cheer' || A.work === 'raise' || A.work === 'invoke' || A.work === 'fling'), hx = up ? 6 : 7, hb = up ? 4 : 15;
  if (q === 'sword'){ for (let k = 0; k < 13; k++) r(hx + (k >> 1), hb - k, 2, 1, k % 5 ? '#e0b878' : '#b8884a'); r(hx - 1, hb, 5, 1, '#8a5a30'); }
  else if (q === 'axe'){ r(hx, hb - 12, 1, 15, '#8a5a30'); r(hx + 1, hb - 11, 2, 4, '#8a8a92'); r(hx + 3, hb - 12, 2, 6, '#b8b4b0'); r(hx + 5, hb - 13, 1, 8, '#dcd8d0'); r(hx + 6, hb - 12, 1, 6, '#f8f6ea'); r(hx - 1, hb - 11, 1, 3, '#6a6a74'); }
  else if (q === 'mace'){ r(hx, hb - 9, 1, 12, '#8a5a30'); r(hx - 1, hb - 14, 3, 6, '#d8a83c'); r(hx - 2, hb - 13, 5, 4, '#d8a83c'); r(hx + 2, hb - 12, 1, 3, '#94681c'); r(hx - 1, hb - 13, 2, 2, '#f8e08a'); }
  else if (q === 'bow'){ for (let k = -7; k <= 7; k++) r(hx + 3 - Math.round(k*k/16), hb - 4 + k, 1, 1, '#8a5a30'); r(hx, hb - 11, 1, 15, '#f0ead8'); }
  else if (q === 'staff'){ r(hx, hb - 16, 1, 22, '#8a5a30'); r(hx, hb - 21, 1, 6, '#f8e060'); r(hx - 2, hb - 19, 5, 1, '#f8e060'); r(hx - 1, hb - 20, 3, 3, '#f8e060'); r(hx - 2, hb - 16, 1, 1, '#e0b038'); r(hx + 2, hb - 16, 1, 1, '#e0b038'); r(hx, hb - 19, 1, 1, '#fff'); }
  else if (q === 'knives'){ r(hx, hb - 6, 1, 6, '#f8f6ea'); r(-8, hb - 5, 1, 6, '#f8f6ea'); }
  else if (q === 'lute' || q === 'fish'){ if (q === 'fish'){ r(hx, hb - 5, 10, 4, '#7aa8c0'); r(hx, hb - 3, 10, 1, '#d8ecf0'); r(hx + 9, hb - 6, 2, 6, '#5a88a0'); r(hx + 1, hb - 4, 1, 1, '#201828'); } else { r(2, 14, 7, 6, '#b0703a'); r(8, 11, 5, 2, '#6a4022'); } }
  else if (q === 'ladle'){ r(hx, hb - 11, 1, 13, '#6a6a78'); r(hx - 2, hb - 14, 5, 4, '#a8a8b8'); r(hx - 2, hb - 14, 5, 1, '#e0e0ec'); }
  else if (q === 'goose'){ r(hx, hb - 4, 8, 5, '#f4f2ea'); r(hx + 1, hb - 1, 6, 2, '#c8c8cc'); r(hx + 7, hb - 9, 2, 6, '#f4f2ea'); r(hx + 9, hb - 9, 3, 1, '#f0902c'); }
  else if (q === 'broom'){ r(hx, hb - 14, 1, 20, '#8a5a30'); r(hx - 2, hb - 19, 5, 6, '#d8b85a'); r(hx - 1, hb - 19, 1, 6, '#a88432'); }
  else if (q === 'drum'){ r(0, 15, 8, 6, OUT); r(1, 15, 6, 5, '#c8402e'); r(0, 14, 8, 2, '#f2e6c8'); r(1, 18, 6, 1, '#f2c55e'); const k = Math.sin(now*13) > 0; r(1, k ? 10 : 12, 1, 4, '#8a5a30'); r(6, k ? 12 : 10, 1, 4, '#8a5a30'); }
  else if (q === 'horn'){ r(5, 5, 3, 2, '#d8a83c'); r(8, 4, 2, 4, '#f2c55e'); r(10, 3, 2, 6, '#d8a83c'); }
  else if (q === 'hat'){ r(4, 16, 9, 3, '#4a2e4a'); r(6, 18, 5, 3, '#6a4468'); r(5, 16, 7, 1, '#1c1220'); if (Math.sin(now*3) > .7) r(8, 13, 2, 1, '#ffe08a'); }
  else if (q === 'plank'){ g.fillStyle = '#6a4326'; g.fillRect(x - 17, y - 22, 34, 4); g.fillStyle = '#b8844c'; g.fillRect(x - 17, y - 22, 34, 2); }
  else if (q === 'bough'){ for (const s of [-1, 1]){ r(s*8, 6, 1, 13, '#6a4326'); r(s*8 - 3, 1, 7, 7, '#3e7a3a'); r(s*8 - 2, -1, 4, 3, '#64a04c'); r(s*8 - 3, 3, 2, 2, '#64a04c'); } }
  else if (q === 'lamp'){ r(hx, hb - 8, 1, 4, '#3a3038'); r(hx - 1, hb - 5, 4, 5, '#ffd27a'); H.glow(g, x + fc*hx, hy + hb - 3, 12, '255,196,110', .6); }
  if (o.villain && !e._away){ r(-8, 2, 17, 1, '#141020'); r(-7, 1, 15, 1, '#3a3048'); r(-4, -5, 9, 6, '#241c30'); r(-3, -6, 6, 1, '#241c30'); r(-4, -5, 2, 5, '#3a3048'); r(-4, 0, 9, 1, '#c84838'); r(1, 8, 5, 1, '#1c1624'); r(0, 9, 1, 1, '#1c1624'); r(6, 9, 1, 1, '#1c1624'); r(-1, 10, 1, 1, '#1c1624'); }
  if (o.crown){ r(-3, -3, 8, 2, '#f2c55e'); for (const k of [-3, 0, 3]) r(k, -5, 2, 2, '#f2c55e'); } }; }
