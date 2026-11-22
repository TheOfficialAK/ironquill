/* Places as scenes (iq-m5-185; agreed 25 Oct, "NPCs and interface scenes"): a shop, the tavern's recruits and a notice
   board drawn as small rooms at the top of their sheets, in the game's pixel style, instead of plain lists.
   - The shop: the keeper behind the counter (their bust, view/portrait.js; tap them to talk while the Company is in the
     town), wares on the shelves and the weapon rack, the pick of the shop on stands on the counter (sim/display.js
     notable). Tap a piece: its item card (view/itemcard.js) and the counter's row below for that piece (buy, or ASK one
     of the Company). More wares than the shelves hold: the next bay by the arrows on the wall.
   - The tavern: recruits sat at its tables by the fire, a mug each; tap one to see their bust and hire them below.
   - The board: a corkboard in a timber frame, notices pinned on it, each with a pin or a wax seal and a grade stamp; tap
     one to read it below (and, for work in the region, make it the Company's next stop).
   One light from the upper left; everything that stands has a shadow down to the right. Never scrolls: the scene is a
   fixed height that fits every phone. The layouts are pure (no drawing) so the policing checks them in Node. View only. */
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { blit, spr, META } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { bust, folkSpec } from './portrait.js';
import { specOf } from './bustrig.js';
import { lookOf } from './herolook.js';
import { SCENE_H, shopLayout, placeWares, tavernLayout, boardLayout } from './scenelayout.js';
export { SCENE_H, shopLayout, placeWares, tavernLayout, boardLayout };

export { SCENE_TIPS } from './scenetips.js';

/* ------------------------------------------------------------------ small helpers */
const hs = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* a scene draws at the offset (OX, OY) of its top-left, never under a canvas translate, so what it draws is where the UI
   audit reads it; the baked backgrounds draw at 0, 0 */
let OX = 0, OY = 0;
const at0 = (fn) => { const a = OX, b = OY; OX = 0; OY = 0; try { return fn(); } finally { OX = a; OY = b; } };
const rect = (g, c, x, y, w, h) => { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x + OX), Math.round(y + OY), Math.round(w), Math.round(h)); };
const TX = (g, s, x, y, c, al) => T(g, s, x + OX, y + OY, c, al);
const SH = 'rgba(20,16,34,.38)';
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
const BAKED = new Map();
function baked(key, w, h, paint){ let c = BAKED.get(key); if (c) return c; c = mk(w, h); paint(c.getContext('2d'), w, h); BAKED.set(key, c); if (BAKED.size > 24) BAKED.delete(BAKED.keys().next().value); return c; }
/* a plank or beam: lit top edge, body, dark underside, its shadow cast down-right on the wall */
function plank(g, x, y, w, h, R, shadow){ if (shadow) rect(g, SH, x + 2, y + h, w, shadow); rect(g, R[1], x, y, w, h); rect(g, R[0], x, y, w, 1); rect(g, R[2], x, y + h - 1, w, 1); }
const WOOD = ['#b88a5a', '#8a6038', '#5e3e22', '#3e2814'], DARKWOOD = ['#8a6444', '#64442c', '#46301e', '#2c1c12'], STONE = ['#a8a0a8', '#7e7682', '#5a5260', '#3a3442'];
/* a wall's paint with a soft texture that only steps one tone (never noise) */
function wallPaint(g, x, y, w, h, R, seed){ rect(g, R[1], x, y, w, h); for (let j = 0; j < h; j += 2) for (let i = 0; i < w; i += 2){ const v = (hs(seed + ':' + ((i/6)|0) + ',' + ((j/4)|0)) % 7); if (v === 0) rect(g, R[0], x + i, y + j, 2, 2); else if (v === 1) rect(g, R[2], x + i, y + j, 2, 2); } }

/* ------------------------------------------------------------------ the shop */
function shopBack(g, w, H, L, seed){ const cy = L.counterY, plaster = (hs(seed) % 3) === 0 ? ['#d8c8a8', '#bca888', '#96846a', '#6a5c4a'] : (hs(seed) % 3) === 1 ? ['#c8bca8', '#aa9e8a', '#847a6a', '#5c544a'] : ['#d4bc9a', '#b49c7a', '#8c785c', '#625240'];
  wallPaint(g, 0, 0, w, cy, plaster, seed);
  for (let x = 4; x < w; x += 64) plank(g, x, 0, 5, cy, DARKWOOD);                        // timber posts
  plank(g, 0, 0, w, 6, DARKWOOD, 2);                                                       // the beam under the ceiling
  rect(g, DARKWOOD[2], 0, cy - 14, w, 14); for (let x = 0; x < w; x += 9) rect(g, DARKWOOD[3], x, cy - 14, 1, 14); rect(g, DARKWOOD[1], 0, cy - 14, w, 1);   // wainscot
  // the rack: two uprights and three pegs, on the left
  plank(g, 8, 8, 3, 78, WOOD, 0); plank(g, 33, 8, 3, 78, WOOD, 0); for (const py of [10, 46, 82]) plank(g, 8, py, 28, 3, WOOD, 3);
  // the shelves on brackets, their shadow on the wall
  for (const sy of [38, 70]){ plank(g, L.sx0, sy, L.sx1 - L.sx0, 3, WOOD, 4); for (let bx = L.sx0 + 6; bx < L.sx1; bx += Math.max(40, Math.floor((L.sx1 - L.sx0)/3))){ rect(g, WOOD[2], bx, sy + 3, 2, 5); rect(g, WOOD[3], bx + 2, sy + 3, 1, 5); } }
  // a window high on the wall at the right, light falling from it
  const wx = w - 46; rect(g, '#3a3448', wx - 1, 8, 20, 16); rect(g, '#8ab0d0', wx, 9, 18, 14); rect(g, '#b8d4e8', wx, 9, 8, 6); rect(g, DARKWOOD[1], wx + 8, 9, 2, 14); rect(g, DARKWOOD[1], wx, 15, 18, 2);
  rect(g, 'rgba(255,244,214,.06)', wx - 30, 24, 50, cy - 24);
  // the floor and the counter
  rect(g, '#4a3626', 0, cy, w, H - cy); for (let y = cy + 3; y < H; y += 5) rect(g, '#3a2a1e', 0, y, w, 1);
  rect(g, SH, 10, cy - 2, w - 18, 4); }
function counter(g, w, H, L){ const cy = L.counterY, x0 = 6, x1 = w - 6;
  rect(g, SH, x0 + 3, cy + 30, x1 - x0, 5);                                                // its shadow on the floor
  rect(g, WOOD[2], x0, cy + 4, x1 - x0, 28); for (let x = x0 + 4; x < x1 - 4; x += 34){ rect(g, WOOD[1], x, cy + 8, 28, 20); rect(g, WOOD[0], x, cy + 8, 28, 1); rect(g, WOOD[3], x, cy + 27, 28, 1); rect(g, WOOD[3], x + 27, cy + 8, 1, 20); }
  plank(g, x0 - 2, cy, x1 - x0 + 4, 4, WOOD, 0); rect(g, WOOD[3], x0 - 2, cy + 4, x1 - x0 + 4, 1);
  // on the counter: a ledger, the scales and a stack of coin, a candle
  const bx = x0 + 6; rect(g, '#6a2a2a', bx, cy - 4, 14, 4); rect(g, '#efe6d0', bx + 1, cy - 5, 12, 2); rect(g, '#8a3a3a', bx, cy - 4, 14, 1);
  const sx = bx + 22; rect(g, '#c08a2c', sx + 5, cy - 12, 1, 12); rect(g, '#f2c55e', sx, cy - 12, 11, 1); rect(g, '#c08a2c', sx, cy - 9, 4, 1); rect(g, '#c08a2c', sx + 7, cy - 8, 4, 1); rect(g, '#7a5218', sx + 3, cy - 1, 5, 1);
  rect(g, '#f2c55e', sx + 15, cy - 3, 4, 3); rect(g, '#fff2b0', sx + 15, cy - 3, 4, 1); rect(g, '#c08a2c', sx + 16, cy - 5, 3, 2); }
function candle(g, x, y, t){ rect(g, '#efe6d0', x, y - 6, 2, 6); rect(g, '#bdb5a8', x + 1, y - 6, 1, 6); const f = Math.sin(t*9 + x) > 0 ? 1 : 0; rect(g, '#ffd27a', x, y - 9 - f, 2, 3); rect(g, '#fff6c8', x, y - 8, 1, 1);
  const r = 26 + f*2, G = g.createRadialGradient ? g.createRadialGradient(x + 1 + OX, y - 8 + OY, 1, x + 1 + OX, y - 8 + OY, r) : null; if (G){ G.addColorStop(0, 'rgba(255,214,140,.28)'); G.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = G; g.fillRect(x - r + OX, y - 8 - r + OY, r*2, r*2); } }
/* what fills a shelf where no ware stands: jars, folded cloth, a small crate, a coil of rope (seeded by the slot, so it
   stays put); things on a shelf stand on it with their shadow, lit from the left */
const CLOTH = [['#c8604a', '#a4442e', '#7a2e1e'], ['#5a7aa8', '#3e5a86', '#2a3e5e'], ['#a8a060', '#86803e', '#5e5a28'], ['#8a5a8a', '#6a3e6a', '#4a284a']];
function dressing(g, b, k){ const x = b.x, y = b.y + 18;
  rect(g, SH, x + 2, y - 1, 16, 2);
  switch (k % 4){
    case 0: for (const [dx, hh, c] of [[1, 9, ['#c8b8a0', '#a8987e', '#7e705a']], [8, 12, ['#8aa0a8', '#6a8088', '#4a5c62']]]){ rect(g, c[1], x + dx, y - hh, 6, hh); rect(g, c[0], x + dx, y - hh, 2, hh); rect(g, c[2], x + dx + 5, y - hh, 1, hh); rect(g, '#6a4a2a', x + dx + 1, y - hh - 2, 4, 2); } break;
    case 1: { const c = CLOTH[(k >>> 2) % 4]; for (let i = 0; i < 3; i++){ const cc = CLOTH[((k >>> 2) + i) % 4]; rect(g, cc[1], x + 1 + i, y - 4 - i*4, 15 - i*2, 4); rect(g, cc[0], x + 1 + i, y - 4 - i*4, 15 - i*2, 1); rect(g, cc[2], x + 15 - i, y - 4 - i*4, 1, 4); } void c; break; }
    case 2: rect(g, WOOD[1], x + 2, y - 11, 14, 11); rect(g, WOOD[0], x + 2, y - 11, 14, 2); rect(g, WOOD[2], x + 2, y - 6, 14, 1); rect(g, WOOD[3], x + 15, y - 11, 1, 11); rect(g, WOOD[3], x + 8, y - 9, 1, 9); break;
    default: rect(g, '#a88a5a', x + 3, y - 8, 12, 8); rect(g, '#c8aa7a', x + 3, y - 8, 12, 2); for (let i = 0; i < 3; i++) rect(g, '#7a603a', x + 4 + i*4, y - 6, 1, 5); rect(g, '#5e4a2a', x + 14, y - 8, 1, 8); } }
/* the shop scene at (x, y), w wide. o: {seed, items, shows, sel, page, keeper (a person), here, onPick(it), onPage(p), onKeeper()} */
export function shopScene(h, g, x, y, w, o){ liveDraw(); const L = shopLayout(w, h.thumb ? h.thumb() : 24), H = L.H, t = performance.now()/1000;
  g.save(); g.beginPath(); g.rect(x, y, w, H); g.clip();
  g.drawImage(at0(() => baked('shop:' + w + ':' + o.seed, w, H, (q) => shopBack(q, w, H, L, o.seed))), x, y); OX = x; OY = y;
  const P = placeWares(L, o.items || [], o.shows || [], o.page);
  const ware = (it, b, stand) => { if (stand){ rect(g, WOOD[3], b.x + 3, b.y + 18, 12, 2); rect(g, WOOD[1], b.x + 7, b.y + 15, 4, 3); }
    rect(g, SH, b.x + 3, b.y + 15, 14, 3); blit(g, itemIcon(it), OX + b.x + 1, OY + b.y); if (it.rar && it.rar !== 'com'){ g.globalAlpha = .55; blit(g, 'sring_' + it.rar, OX + b.x - 1, OY + b.y - 1); g.globalAlpha = 1; }
    if (o.sel === it.uid){ g.strokeStyle = '#f2c55e'; g.lineWidth = 1; g.strokeRect(OX + b.x - 2.5, OY + b.y - 2.5, 23, 23); } };
  { const used = new Set(P.on.map(q => q.box)); L.shelves.forEach((bx, i) => { if (!used.has(bx)){ const k = hs(o.seed + ':' + (o.page || 0) + ':' + i); if (k % 5 < 3) dressing(g, bx, k >>> 3); } }); }
  for (const q of P.on) if (q.where !== 'stand') ware(q.it, q.box);
  // the keeper behind the counter, then the counter over their waist, then what stands on it
  const K = L.keeper; bust(g, o.keeperSpec, o.keeperId, OX + K.x, OY + K.y, 1, {frame: false, expr: o.keeperExpr || 'neutral', talk: o.talk});
  counter(g, w, H, L); for (const q of P.on) if (q.where === 'stand') ware(q.it, q.box, true);
  candle(g, Math.round(w*.5), L.counterY, t);
  if (P.pages > 1){ for (const [ax, dir] of [[w - 22, 1], [w - 62, -1]]){      /* (apart: a thumb's tap each, iq-m5-215) */ const on = dir > 0 ? P.page < P.pages - 1 : P.page > 0; rect(g, on ? '#3a2c1e' : '#2a2018', ax, H - 12, 14, 10); g.fillStyle = on ? '#f2c55e' : '#6a5a3a';
      for (let i = 0; i < 3; i++) g.fillRect(OX + ax + (dir > 0 ? 5 + i : 8 - i), OY + H - 10 + i, 1, 6 - i*2); } }
  g.restore(); OX = 0; OY = 0;
  // what can be tapped
  for (const q of P.on){ const b = q.box; h.hits.push({x: x + b.x - 3, y: y + b.y - 3, w: 24, h: 24, fn: () => o.onPick(q.it), tip: {item: q.it}}); }      // (grown into the room between the slots, view/tapslop.js)
  h.hits.push({x: x + K.x, y: y + K.y, w: K.w, h: L.counterY - K.y, fn: () => o.onKeeper && o.onKeeper(), tip: 'shopScene'});
  if (P.pages > 1){ const AT = Math.max(26, h.thumb ? h.thumb(0) : 26); h.hits.push({x: x + w - 40, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.min(P.pages - 1, P.page + 1))}); h.hits.push({x: x + w - 80, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.max(0, P.page - 1))}); }
  h.hits.push({x, y, w, h: H, tip: 'shopScene'});
  return {H, P}; }

/* ------------------------------------------------------------------ the tavern */
function tavernBack(g, w, H){ wallPaint(g, 0, 0, w, 70, ['#8a6a4a', '#6e5238', '#523c28', '#38281a'], 'tavern');
  for (let x = 0; x < w; x += 7) rect(g, (x/7) % 2 ? '#5e4430' : '#664a34', x, 6, 1, 64);       // boarded wall
  plank(g, 0, 0, w, 6, DARKWOOD, 3); for (let x = 30; x < w; x += 90) plank(g, x, 6, 6, 64, DARKWOOD);
  // the hearth on the right, stone round a fire
  const hx = w - 48; rect(g, STONE[2], hx - 2, 18, 44, 52); for (let j = 0; j < 52; j += 6) for (let i = 0; i < 44; i += 10) { rect(g, STONE[(i + j) % 20 < 10 ? 1 : 2], hx - 2 + i + (j % 12 ? 5 : 0), 18 + j, 9, 5); rect(g, STONE[0], hx - 2 + i + (j % 12 ? 5 : 0), 18 + j, 9, 1); }
  rect(g, '#1a1214', hx + 8, 40, 24, 30); rect(g, STONE[0], hx - 4, 16, 48, 3); rect(g, STONE[3], hx - 4, 19, 48, 1);
  // shelves of mugs and a barrel at the left
  plank(g, 8, 22, 46, 3, WOOD, 3); for (let i = 0; i < 5; i++){ rect(g, '#a8a0a0', 11 + i*9, 15, 5, 7); rect(g, '#d0c8c8', 11 + i*9, 15, 2, 7); rect(g, '#7e7682', 16 + i*9, 17, 1, 3); }
  // the floor
  rect(g, '#3e2c1e', 0, 70, w, H - 70); for (let y = 73; y < H; y += 6) rect(g, '#33241a', 0, y, w, 1); for (let x = 0; x < w; x += 23) rect(g, '#33241a', x + ((x/23) % 2)*11, 70, 1, H - 70); }
function fire(g, x, y, t){ for (let i = 0; i < 5; i++){ const f = Math.sin(t*8 + i*1.7), hh = 8 + Math.round(f*3) + (i % 2 ? 2 : 4); rect(g, '#d84a1c', x + i*4, y - hh, 4, hh); rect(g, '#f6a23a', x + i*4 + 1, y - hh + 3, 2, hh - 3); rect(g, '#fff0a0', x + i*4 + 1, y - 3, 2, 3); }
  const G = g.createRadialGradient ? g.createRadialGradient(x + 10 + OX, y - 6 + OY, 2, x + 10 + OX, y - 6 + OY, 60) : null; if (G){ G.addColorStop(0, 'rgba(255,170,90,.3)'); G.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = G; g.fillRect(x - 50 + OX, y - 66 + OY, 120, 120); } }
/* the tavern scene: o {recruits: [{key, name, cls}], sel, page, layers(p), onPick(p), onPage(p)} */
export function tavernScene(h, g, x, y, w, o){ liveDraw(); const R = o.recruits || [], L = tavernLayout(w, R.length), H = L.H, t = performance.now()/1000, pages = Math.max(1, Math.ceil(R.length/L.per)), p = Math.min(o.page || 0, pages - 1);
  g.save(); g.beginPath(); g.rect(x, y, w, H); g.clip();
  g.drawImage(at0(() => baked('tavern:' + w, w, H, q => tavernBack(q, w, H))), x, y); OX = x; OY = y; fire(g, w - 38, 70, t);
  const sat = R.slice(p*L.per, (p + 1)*L.per);
  L.seats.forEach((s, i) => { const r = sat[i];
    // the bench behind, the one sat there, the table over their legs, a mug and a candle on it
    plank(g, s.cx - 24, s.ty - 10, 48, 3, DARKWOOD, 2);
    if (r){ const lay = o.layers(r); for (const n of lay) if (META[n]) spr(g, n, OX + s.cx, OY + s.ty + 14, i % 2 === 1, 1);
      if (o.sel === r.key){ g.fillStyle = '#f2c55e'; g.fillRect(OX + s.cx - 1, OY + s.ty - 44, 3, 3); g.fillRect(OX + s.cx, OY + s.ty - 41, 1, 2); } }
    rect(g, SH, s.cx - 26, s.ty + 18, 56, 4); plank(g, s.cx - 28, s.ty, 56, 4, WOOD, 0); rect(g, WOOD[2], s.cx - 26, s.ty + 4, 52, 3); rect(g, WOOD[3], s.cx - 24, s.ty + 7, 3, 12); rect(g, WOOD[3], s.cx + 21, s.ty + 7, 3, 12);
    if (r){ const mx = s.cx + (i % 2 ? -12 : 8); rect(g, '#a8a0a0', mx, s.ty - 5, 5, 5); rect(g, '#f0e6c0', mx, s.ty - 6, 5, 1); rect(g, '#7e7682', mx + 5, s.ty - 4, 1, 3); }
    else { rect(g, '#7e7682', s.cx - 3, s.ty - 3, 6, 3); } });
  candle(g, Math.round(w*.5) - 2, L.seats.length ? L.seats[0].ty : 80, t);
  if (pages > 1){ TX(g, `${p + 1} / ${pages}`, w - 66, H - 10, '#e8e2f2', 'right');      /* (more tables by the arrows, as at every counter, a thumb's width apart, iq-m5-324a) */
    for (const [ax, dir] of [[w - 22, 1], [w - 54, -1]]){ const on = dir > 0 ? p < pages - 1 : p > 0; rect(g, on ? '#3a2c1e' : '#2a2018', ax, H - 12, 14, 10); g.fillStyle = on ? '#f2c55e' : '#6a5a3a';
      for (let i = 0; i < 3; i++) g.fillRect(OX + ax + (dir > 0 ? 5 + i : 8 - i), OY + H - 10 + i, 1, 6 - i*2); } }
  g.restore(); OX = 0; OY = 0;
  L.seats.forEach((s, i) => { const r = sat[i]; if (r) h.hits.push({x: x + s.cx - 18, y: y + s.ty - 46, w: 36, h: 66, fn: () => o.onPick(r), tip: 'tavernScene'}); });
  if (pages > 1) { const AT = Math.max(16, h.thumb ? h.thumb(0) : 16); h.hits.push({x: x + w - 30, y: y + H - AT, w: 30, h: AT, fn: () => o.onPage(Math.min(pages - 1, p + 1)), off: p >= pages - 1}); h.hits.push({x: x + w - 62, y: y + H - AT, w: 30, h: AT, fn: () => o.onPage(Math.max(0, p - 1)), off: p <= 0}); }
  h.hits.push({x, y, w, h: H, tip: 'tavernScene'});
  return {H, pages, page: p}; }

/* ------------------------------------------------------------------ the notice board */
function boardBack(g, w, H){ // the frame, then the cork in its tones
  rect(g, '#7a5a36', 6, 6, w - 12, H - 12); for (let j = 6; j < H - 6; j += 2) for (let i = 6; i < w - 6; i += 2){ const v = hs('cork' + ((i/2)|0) + ':' + ((j/2)|0)) % 9; if (v < 2) rect(g, '#8e6a42', i, j, 2, 2); else if (v < 4) rect(g, '#6a4c2c', i, j, 2, 2); else if (v === 4) rect(g, '#9c7a4c', i, j, 1, 1); }
  rect(g, 'rgba(255,236,200,.08)', 6, 6, Math.round((w - 12)*.5), Math.round((H - 12)*.5));
  plank(g, 0, 0, w, 6, WOOD); plank(g, 0, H - 6, w, 6, DARKWOOD); rect(g, WOOD[1], 0, 0, 6, H); rect(g, WOOD[0], 0, 0, 1, H); rect(g, DARKWOOD[1], w - 6, 0, 6, H); rect(g, DARKWOOD[3], w - 1, 0, 1, H);
  rect(g, 'rgba(20,16,34,.3)', 6, 6, w - 12, 2); rect(g, 'rgba(20,16,34,.3)', 6, 6, 2, H - 12);                   // the frame's shadow on the cork
  for (const [cx, cy] of [[3, 3], [w - 4, 3], [3, H - 4], [w - 4, H - 4]]){ rect(g, '#c8c0b0', cx - 1, cy - 1, 2, 2); } }
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const SEAL = {red: ['#e8604c', '#b8302a', '#7a1a1a'], gold: ['#fff2b0', '#e2a83a', '#8a5a18'], blue: ['#8ab0e8', '#3a5aa8', '#22305a'], green: ['#9ad08a', '#3a7a3a', '#1e3e1e']};
function note(g, b, sel){ const n = b.n, hh = hs(n.id), paper = n.paper || ((hh % 3) ? ['#f2e8cc', '#e0d2ae', '#b8a882'] : ['#ece4d4', '#d8ccb4', '#aa9e86']);
  rect(g, SH, b.x + 2, b.y + 2, b.w, b.h);                                                  // its shadow on the cork
  rect(g, paper[1], b.x, b.y, b.w, b.h); rect(g, paper[0], b.x, b.y, b.w - 1, 1); rect(g, paper[0], b.x, b.y, 1, b.h - 1); rect(g, paper[2], b.x, b.y + b.h - 1, b.w, 1); rect(g, paper[2], b.x + b.w - 1, b.y, 1, b.h);
  if (hh % 4 === 0) rect(g, paper[2], b.x + b.w - 5, b.y + b.h - 5, 4, 4);                 // a dog-eared corner
  // the hand: a heading and lines of writing, each its own length
  rect(g, '#5a4a3a', b.x + 5, b.y + 8, Math.min(b.w - 12, 18 + (hh % 12)), 2);
  for (let i = 0; i < 3; i++){ const lw = b.w - 12 - ((hh >>> (i*3)) % 14); if (b.y + 15 + i*5 < b.y + b.h - 4) rect(g, '#8a7a66', b.x + 5, b.y + 15 + i*5, Math.max(8, lw), 1); }
  // the grade's stamp: an inked ring with its numeral, bottom right
  if (n.grade){ const sx = b.x + b.w - 14, sy = b.y + b.h - 13; g.strokeStyle = 'rgba(150,40,30,.85)'; g.lineWidth = 1; g.strokeRect(OX + sx + .5, OY + sy + .5, 11, 9); TX(g, ROMAN[n.grade] || String(n.grade), sx + 6, sy + 1, '#9a2a1e', 'center'); }
  else if (n.mark) TX(g, n.mark, b.x + b.w - 7, b.y + b.h - 12, '#5a4a3a', 'center');
  // what holds it up: a wax seal at the top, or a pin
  const S = SEAL[n.seal]; if (S){ const cx = b.x + Math.round(b.w/2), cy = b.y + 2; rect(g, S[2], cx - 3, cy - 2, 7, 6); rect(g, S[1], cx - 3, cy - 3, 6, 6); rect(g, S[0], cx - 2, cy - 2, 2, 2); rect(g, S[2], cx + 1, cy + 3, 2, 3); }
  else { const px = b.x + Math.round(b.w/2), py = b.y + 1; rect(g, '#7a1a1a', px, py, 3, 3); rect(g, '#e85a4a', px, py, 2, 2); rect(g, SH, px + 2, py + 3, 2, 1); }
  if (sel){ g.strokeStyle = '#f2c55e'; g.lineWidth = 1; g.strokeRect(OX + b.x - 1.5, OY + b.y - 1.5, b.w + 3, b.h + 3); } }
/* the board scene: o {notes, sel, page, onPick(n), onPage(p), empty (words when nothing is pinned)} */
export function boardScene(h, g, x, y, w, o){ liveDraw(); const N = o.notes || [], L0 = boardLayout(w, []), pages = Math.max(1, Math.ceil(N.length/Math.max(1, L0.per || boardLayout(w, [{id: 'a'}]).per))), per = boardLayout(w, N).per;
  const p = Math.min(o.page || 0, Math.max(0, Math.ceil(N.length/per) - 1)), L = boardLayout(w, N.slice(p*per)), H = L.H, np = Math.max(1, Math.ceil(N.length/per));
  g.save(); g.beginPath(); g.rect(x, y, w, H); g.clip();
  g.drawImage(at0(() => baked('board:' + w, w, H, q => boardBack(q, w, H))), x, y); OX = x; OY = y;
  for (const b of L.boxes) note(g, b, o.sel === b.n.id);
  if (!N.length && o.empty){ rect(g, 'rgba(20,16,34,.4)', 12, H/2 - 8, w - 24, 16); TX(g, o.empty, w/2, H/2 - 4, '#e8e2f2', 'center'); }
  if (np > 1){ rect(g, '#3a2c1e', w - 44, H - 13, 36, 11); TX(g, `${p + 1} / ${np}  >`, w - 26, H - 12, '#f2c55e', 'center'); }
  g.restore(); OX = 0; OY = 0;
  for (const b of L.boxes) h.hits.push({x: x + b.x - 2, y: y + b.y - 3, w: b.w + 4, h: b.h + 5, fn: () => o.onPick(b.n), tip: b.n.tip || 'boardScene'});
  if (np > 1) h.hits.push({x: x + w - 46, y: y + H - 15, w: 40, h: 15, fn: () => o.onPage((p + 1) % np)});
  h.hits.push({x, y, w, h: H, tip: 'boardScene'});
  void pages; return {H, pages: np, page: p}; }

/* a keeper for a shop nobody staffs (the view's own, by the place and the counter) */
export function stallSpec(seed){ const hh = hs(seed), names = ['Alda Venn', 'Harl Coop', 'Mott Brindle', 'Sela Wick', 'Duff Arrow', 'Nell Marrow'];
  return folkSpec({id: 'kp_' + seed, name: names[hh % names.length], role: 'trader'}); }
export { specOf, lookOf };
