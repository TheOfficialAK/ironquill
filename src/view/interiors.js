/* The shops' interiors, shared (the owner, 14 Dec: "just how the shops all look and what happens when i tap something, it's
   all just not polished"). What every place's scene (view/placescene.js, view/counterscene.js, view/shoprooms.js) draws
   the same way:
   - the light of the hour and the weather: a window shows the sky the game's clock and weather have (dawn, day, dusk,
     night with its stars, grey cloud, fog), rain running down the glass and now and then a flash of a storm; the day's
     light falls through it in a shaft at the sun's angle, warm when the sun is low, faint under cloud; after dark the
     room goes dim and its lamps and candles are lit, each flickering on its own beat (glow is drawn after the dark,
     never painted under it);
   - the keeper's life: never stood still as a statue (the owner's rule for every person drawn): they breathe and blink
     (the portrait's own), shift their weight, glance away and back, and between customers do their trade's small work
     at the counter (polishing, writing in the ledger, sorting, grinding), each keeper on their own beat;
   - the keeper's word: a short line in a speech bubble by their head when a piece is picked, bought, put on the basket
     or taken off it, and a greeting by the time of day when the scene first opens (the mouth moves while it shows);
   - the frame: the picture clipped with its corners cut and an iron rim with brass rivets round it (gfx/iron.js), so
     nothing in the scene is cut square;
   - small parts that never cut square: planks with their ends chamfered, soft two-step shadows.
   One light from the upper left, everything that stands its shadow down to the right. The static room is baked once a
   kind, width and town (no light in it), so a frame draws only what lives. View only. */
import { liveDraw } from './framepace.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { weatherAt, DAY, HOUR } from '../sim/realm.js';
import { BRASS, IRON } from '../gfx/iron.js';
import { SKIN } from './bustrig.js';

export const hs = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* where the scene's top-left is: every helper draws at this offset (a baked room at 0, 0) */
export const O = {x: 0, y: 0};
export const at = (x, y) => { O.x = x; O.y = y; };
export const R = (g, c, x, y, w, h) => { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x + O.x), Math.round(y + O.y), Math.round(w), Math.round(h)); };
export const SH = 'rgba(20,16,34,.38)', SH2 = 'rgba(20,16,34,.18)';
/* a block with its corners cut (k: how much) */
export function ch(g, c, x, y, w, h, k = 1){ if (w <= 2*k || h <= 2*k){ R(g, c, x, y, w, h); return; } R(g, c, x + k, y, w - 2*k, h); R(g, c, x, y + k, w, h - 2*k); }
/* a soft shadow: a faint wide step and a darker core, both with cut corners */
export function shade(g, x, y, w, h){ ch(g, SH2, x - 1, y, w + 2, h + 1, 1); ch(g, SH, x + 1, y, w - 2, Math.max(1, h - 1), 1); }
/* a plank, shelf or beam: its lit top, body, dark underside, ends chamfered, a grain line or two by its seed, its shadow
   cast down-right on the wall */
export function plank(g, x, y, w, h, P, shadow, seed){ if (shadow) shade(g, x + 2, y + h, w - 1, shadow);
  ch(g, P[1], x, y, w, h, 1); R(g, P[0], x + 1, y, w - 2, 1); R(g, P[2], x + 1, y + h - 1, w - 2, 1);
  if (seed != null && h >= 3 && w > 12){ const k = hs(seed); for (let i = 0; i < 2; i++){ const gx = x + 3 + (k >>> (i*7)) % Math.max(1, w - 10), gw = 3 + (k >>> (i*5 + 3)) % 6; R(g, P[2], gx, y + 1 + (i % Math.max(1, h - 2)), gw, 1); } } }
/* an upright post, its top and foot chamfered, lit down its left */
export function post(g, x, y, w, h, P){ ch(g, P[1], x, y, w, h, 1); R(g, P[0], x, y + 1, 1, h - 2); R(g, P[3] || P[2], x + w - 1, y + 1, 1, h - 2); }
export function glow(g, x, y, r, col){ if (!g.createRadialGradient || r <= 0) return; const G = g.createRadialGradient(x + O.x, y + O.y, 1, x + O.x, y + O.y, r); G.addColorStop(0, col); G.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = G; g.fillRect(x - r + O.x, y - r + O.y, r*2, r*2); }

/* ramps (lightest first), shared by the rooms */
export const WOOD = ['#c4946a', '#946842', '#664428', '#422a16'], DARKWOOD = ['#8a6444', '#64442c', '#46301e', '#2c1c12'], OAK = ['#a87e52', '#7e5a36', '#5a3e24', '#3a2614'];
export const STONE = ['#aaa2ac', '#80788a', '#5c5466', '#3c3646'], PALE = ['#e4ded2', '#cac2b4', '#a69e92', '#7c746a'], ROUGH = ['#9c9688', '#7c7668', '#5c5648', '#3e3a30'];
export const SOOT = ['#5c545c', '#463e48', '#322c36', '#201a24'], IRONR = ['#9a96a2', '#6e6a78', '#4a4652', '#2c2a34'], COPPER = ['#f0a06a', '#c0703e', '#8a4626', '#562a16'];
export const BRASSR = ['#f6d27a', '#d9a441', '#9a6e2a', '#5a3e16'];
export const PLASTERS = [['#dccaa8', '#c0ac88', '#9a866a', '#6e604c'], ['#ccc0aa', '#aea28c', '#887e6c', '#5e564a'], ['#d6be9c', '#b69e7c', '#8e7a5e', '#645442'], ['#cfc6b2', '#b2a890', '#8a826c', '#605a4a']];

/* ------------------------------------------------------------------ the light of the hour and the weather */
const nightOf = h => h >= 21 || h < 4.5 ? 1 : h >= 18 ? (h - 18)/3 : h < 6.5 ? (6.5 - h)/2 : 0;      /* (as world/rules.js nightK) */
/* the room's light from the guild's clock and the day's weather; a place seen with no guild (a tool) at mid-morning */
export function roomLight(G){ const clock = G && G.clock != null ? G.clock : DAY*.42, hr = ((clock % DAY) + DAY) % DAY/HOUR, nk = nightOf(hr);
  let wx = {k: 'clear', sev: 1}; try { if (G && G.realm) wx = weatherAt(G); } catch (e){ /* (a guild without a realm: clear) */ }
  const rain = wx.k === 'storm' ? 3 : wx.k === 'rain' ? wx.sev || 2 : 0, grey = wx.k !== 'clear', sun = hr > 5.6 && hr < 19.4;
  const low = sun ? Math.min(1, Math.abs(hr - 12.5)/6.5) : 1;      // 0 at noon, 1 at the horizon
  return {hr, nk, wx, rain, grey, storm: wx.k === 'storm', fog: wx.k === 'fog', sun, low, day: 1 - nk,
    beam: sun ? (1 - nk)*(wx.k === 'clear' ? 1 : wx.k === 'cloud' ? .45 : wx.k === 'fog' ? .35 : .22) : 0,
    lamps: nk > .18 || rain >= 2 || wx.k === 'storm' };
}
const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v)*k).toString(16).padStart(2, '0')).join(''); };
/* the sky as a window shows it: [top, bottom] */
export function skyOf(L){ const h = L.hr; let top, bot;
  if (L.nk >= .95){ top = '#141634'; bot = '#26284a'; }
  else if (h < 9){ const k = Math.max(0, Math.min(1, (h - 5)/4)); top = mix('#3a3a6a', '#78a8d8', k); bot = mix('#e89a7a', '#c4dcec', k); }
  else if (h < 16.5){ top = '#76a6d6'; bot = '#c6deee'; }
  else { const k = Math.max(0, Math.min(1, (h - 16.5)/4)); top = mix('#76a6d6', '#3a3462', k); bot = mix('#c6deee', '#e88a56', Math.min(1, k*1.6)); }
  if (L.nk > .05 && L.nk < .95){ top = mix(top, '#141634', L.nk*.8); bot = mix(bot, '#2a2a4c', L.nk*.7); }
  if (L.grey){ const k = L.wx.k === 'cloud' ? .45 : L.fog ? .7 : L.storm ? .75 : .6, gr = L.storm ? '#4a4e5a' : L.fog ? '#b4b8bc' : '#8e949e'; top = mix(top, L.nk > .5 ? '#22242e' : gr, k); bot = mix(bot, L.nk > .5 ? '#2e303a' : mix(gr, '#ffffff', .15), k); }
  return [top, bot]; }
/* a window's glass, live: the sky in two bands, a cloud or two, the moon and stars at night, rain running down it and a
   storm's flash; then its glazing bars. (x, y, w, h) the glass; bars: [cols, rows] */
export function windowGlass(g, x, y, w, h, L, t, seed, bars){ const [top, bot] = skyOf(L), s = hs(seed);
  R(g, top, x, y, w, Math.ceil(h/2)); R(g, mix(top, bot, .5), x, y + Math.floor(h*.45), w, Math.ceil(h*.2)); R(g, bot, x, y + Math.floor(h*.6), w, h - Math.floor(h*.6));
  if (L.nk > .6 && !L.grey){ for (let i = 0; i < 4; i++){ const sx = x + 2 + (s >>> (i*4)) % Math.max(1, w - 4), sy = y + 2 + (s >>> (i*5 + 2)) % Math.max(1, Math.floor(h/2)); if (Math.sin(t*1.7 + i*2.3) > -.6) R(g, '#e8e6f8', sx, sy, 1, 1); }
    if (s % 3 === 0){ R(g, '#f2eed8', x + w - 7, y + 3, 4, 4); R(g, top, x + w - 6, y + 3, 2, 2); } }
  else if (L.wx.k === 'cloud' || L.wx.k === 'clear' && s % 2){ const cx = x + ((t*1.2 + (s % 40)) % (w + 16)) - 10; ch(g, L.wx.k === 'cloud' ? 'rgba(200,204,214,.8)' : 'rgba(255,255,255,.75)', cx, y + 3 + s % 4, 10, 4, 1); }
  if (L.fog) R(g, 'rgba(220,224,228,.35)', x, y + Math.floor(h*.4), w, h - Math.floor(h*.4));
  if (L.storm && Math.sin(t*.9 + s) > .985) R(g, 'rgba(240,244,255,.85)', x, y, w, h);
  if (L.rain && typeof Path2D !== 'undefined'){ const p = new Path2D(), n = 3 + L.rain*3, ox = O.x, oy = O.y;
    for (let i = 0; i < n; i++){ const k = hs(seed + 'd' + i), sp = 6 + k % 7, fx = x + 1 + k % Math.max(1, w - 2), fy = y + ((t*sp + (k >>> 8) % 50) % (h + 6)) - 4, ln = 2 + (k >>> 4) % 3; const y0 = Math.max(y, fy), y1 = Math.min(y + h, fy + ln); if (y1 > y0) p.rect(Math.round(fx + ox), Math.round(y0 + oy), 1, Math.round(y1 - y0)); }
    g.fillStyle = 'rgba(214,228,244,.7)'; g.fill(p); R(g, 'rgba(200,214,230,.25)', x, y + h - 2, w, 2); }
  R(g, 'rgba(255,255,255,.18)', x + 1, y + 1, 2, Math.max(1, h - 3));      // the glass's sheen down its lit side
  if (bars){ const [cn, rn] = bars, col = '#3a2a1e'; for (let i = 1; i < cn; i++) R(g, col, x + Math.round(w*i/cn) - 1, y, 2, h); for (let j = 1; j < rn; j++) R(g, col, x, y + Math.round(h*j/rn) - 1, w, 2); } }
/* the day's light falling from a window's foot (x0..x1 at y) to the floor at fy, at the sun's angle; tint warm when low */
export function shaft(g, x0, x1, y, fy, L, t, tint){ if (L.beam <= .02 || !g.createLinearGradient) return; const lean = (L.hr < 12.5 ? -1 : 1)*(10 + L.low*26), a = (.1 + .12*(1 - L.grey*.5))*L.beam;
  const col = tint || (L.low > .6 ? '255,200,140' : '255,240,206'), ox = O.x, oy = O.y, G = g.createLinearGradient(0, y + oy, 0, fy + oy); G.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); G.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = G; g.beginPath(); g.moveTo(x0 + ox, y + oy); g.lineTo(x1 + ox, y + oy); g.lineTo(x1 + lean + ox, fy + oy); g.lineTo(x0 + lean + ox, fy + oy); g.closePath(); g.fill();
  if (L.beam > .4){ for (let i = 0; i < 5; i++){ const k = hs('mote' + i), u = ((t*.05 + (k % 100)/100) % 1), mx = x0 + (k >>> 7) % Math.max(1, x1 - x0) + lean*u + Math.sin(t*.7 + i)*2, my = y + (fy - y)*u; R(g, `rgba(${col},${(.5*L.beam*(1 - u)).toFixed(2)})`, mx, my, 1, 1); } } }
/* the room after dark (and a little under a dark sky): one wash over the whole scene, before the lamps' glow */
export function dusk(g, w, H, L){ const a = .5*L.nk + (L.grey ? (L.storm ? .14 : .07) : 0)*(1 - L.nk*.5); if (a > .01) R(g, `rgba(16,14,40,${a.toFixed(3)})`, 0, 0, w, H); }
/* a light's glow, flickering on its own beat (k: its strength; fire flickers more) */
export function flicker(t, seed){ const s = (hs(seed) % 1000)/97; return .86 + .08*Math.sin(t*7.3 + s) + .06*Math.sin(t*12.9 + s*1.7); }
export function lampGlow(g, x, y, r, L, t, seed, col = '255,206,130', k = 1){ const f = flicker(t, seed), a = Math.min(.55, (.14 + .34*L.nk + (L.grey ? .06 : 0))*k*f); glow(g, x, y, Math.round(r*(.92 + .08*f)), `rgba(${col},${a.toFixed(3)})`); }
/* a small flame (a candle, a lamp's wick): two tones and a hot core, its tip leaning with the draught */
export function flame(g, x, y, t, seed, big){ const f = Math.sin(t*9 + hs(seed) % 50), up = f > .3 ? 1 : 0, lean = Math.sin(t*2.1 + hs(seed) % 13) > .6 ? 1 : 0;
  R(g, '#f6a23a', x, y - 3 - up - (big ? 1 : 0), 2, 3 + up + (big ? 1 : 0)); R(g, '#ffd27a', x + lean, y - 4 - up - (big ? 2 : 0), 1, 2); R(g, '#fff6c8', x, y - 2, 1, 1); }
/* a bed of fire: tongues that taper to a point and lean with the draught, each on its own beat, deep red outside, orange
   within and a pale core low down where it burns hottest (a hearth's, a forge's, a trench's); x, y the bed's left and base */
export function fireBed(g, x, y, w, t, seed, tall = 8){ const k0 = hs(seed) % 97, n = Math.max(2, Math.round(w/6)), B = 7;
  for (let i = 0; i < n; i++){ const fx = x + Math.round(i*(w - B)/(n - 1 || 1)), edge = i === 0 || i === n - 1, f = Math.sin(t*7.3 + i*2.1 + k0)*.5 + Math.sin(t*11.1 + i*1.3 + k0)*.5;
    const hh = Math.max(4, Math.round(tall*(edge ? .55 : i % 2 ? .75 : 1) + f*2.5)), lean = Math.sin(t*3.1 + i*.9 + k0);
    for (let r = 0; r < hh; r += 2){ const u = r/hh, wd = Math.max(1, Math.round(B*(1 - u)**.8)), cx = fx + (B >> 1) + Math.round(lean*u*u*3) - (wd >> 1);
      R(g, '#c8401a', cx, y - r - 2, wd, 2); if (wd > 2) R(g, u < .5 ? '#f6a23a' : '#e8702a', cx + 1, y - r - 2, wd - 2, 2); if (wd > 4 && u < .35) R(g, '#ffe8a0', cx + 2, y - r - 2, wd - 4, 2); } } }
export function candle(g, x, y, t, seed, hgt = 6, L){ R(g, '#efe6d0', x, y - hgt, 2, hgt); R(g, '#bdb5a8', x + 1, y - hgt, 1, hgt); R(g, '#d8ccb4', x - 1, y - 1, 4, 1); flame(g, x, y - hgt, t, seed); if (L) lampGlow(g, x + 1, y - hgt - 2, 14, L, t, seed, '255,214,140', .8); }
/* a hanging lantern: its chain, the iron cage, the light inside (lit after dark or under a dark sky) */
export function lantern(g, x, y, t, L, seed, chain = 6){ R(g, '#3a3036', x, y - chain, 1, chain); ch(g, '#2c2830', x - 3, y, 7, 2); ch(g, '#2c2830', x - 3, y + 8, 7, 2);
  const lit = L.lamps; R(g, lit ? '#ffd27a' : '#8a8274', x - 2, y + 2, 5, 6); if (lit){ R(g, '#fff2c0', x - 1, y + 3, 2, 3); }
  R(g, '#2c2830', x - 3, y + 2, 1, 6); R(g, '#2c2830', x + 3, y + 2, 1, 6); R(g, '#2c2830', x, y + 2, 1, 6); if (lit) lampGlow(g, x, y + 5, 30, L, t, seed); }

/* ------------------------------------------------------------------ the frame */
/* clip to the scene with its corners cut (call inside g.save) */
export function clipScene(g, x, y, w, H, k = 3){ g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w - k, y); g.lineTo(x + w, y + k); g.lineTo(x + w, y + H - k); g.lineTo(x + w - k, y + H); g.lineTo(x + k, y + H); g.lineTo(x, y + H - k); g.lineTo(x, y + k); g.closePath(); g.clip(); }
/* the iron rim over the scene's edge, the brass rivets at its corners and along its long sides, the inner shadow */
export function ironRim(g, x, y, w, H){ x = Math.round(x); y = Math.round(y); const k = 3, e = IRON.edge;
  g.fillStyle = e; g.fillRect(x + k, y, w - 2*k, 2); g.fillRect(x + k, y + H - 2, w - 2*k, 2); g.fillRect(x, y + k, 2, H - 2*k); g.fillRect(x + w - 2, y + k, 2, H - 2*k);
  for (let i = 0; i < k; i++){ g.fillRect(x + k - i - 1, y + i, 2, 1); g.fillRect(x + w - k + i - 1, y + i, 2, 1); g.fillRect(x + k - i - 1, y + H - 1 - i, 2, 1); g.fillRect(x + w - k + i - 1, y + H - 1 - i, 2, 1); }      /* (drawlint: the rim's six cut-corner steps, three a corner; no pixel loop) */
  g.fillStyle = IRON.hi; g.fillRect(x + k, y + 1, w - 2*k, 1); g.fillStyle = 'rgba(8,9,11,.35)'; g.fillRect(x + 2, y + 2, w - 4, 2); g.fillRect(x + 2, y + 2, 2, H - 4);
  const rv = (rx, ry) => { g.fillStyle = BRASS.rivetLo; g.fillRect(rx, ry + 1, 3, 1); g.fillRect(rx + 1, ry, 1, 3); g.fillStyle = BRASS.rivet; g.fillRect(rx + 1, ry + 1, 1, 1); g.fillRect(rx, ry + 1, 1, 1); };
  rv(x + 3, y + 3); rv(x + w - 6, y + 3); rv(x + 3, y + H - 6); rv(x + w - 6, y + H - 6);
  if (w > 200){ rv(x + Math.round(w/2) - 1, y + 1); rv(x + Math.round(w/2) - 1, y + H - 4); } }

/* ------------------------------------------------------------------ the keeper's life */
/* where the keeper is in their own small round of the day: {dx, dy, dir, act, ap}. Every keeper on their own beat (by
   who they are): working at the counter, looking up, a glance the other way, standing easy with their weight shifting.
   While they speak they face the customer and stop work. acts: the trade's own small jobs */
export function keeperPose(who, t, talking, acts){ const k = hs(who), per = 9 + (k % 50)/10, ph = (t + (k >>> 6) % 97)/per % 1, sway = Math.sin(t*.55 + (k % 17)) ;
  const dx = Math.round(sway*1.2), A = acts && acts.length ? acts[Math.floor((t + (k >>> 6) % 97)/per) % acts.length] : null;
  if (talking) return {dx, dy: 0, dir: 1, act: null, ap: 0};
  if (ph < .46 && A) return {dx: Math.min(dx, 0), dy: 1, dir: 1, act: A, ap: ph/.46};
  if (ph >= .56 && ph < .66) return {dx, dy: 0, dir: -1, act: null, ap: 0};
  return {dx, dy: 0, dir: 1, act: null, ap: 0}; }
const rgb = a => `rgb(${a[0]},${a[1]},${a[2]})`;
/* the keeper's hands at their small work, on the counter top in front of them (cx: where their chest is, cy: the top) */
export function keeperWork(g, P, spec, cx, cy, t){ if (!P || !P.act) return; const sk = rgb((SKIN[(spec || {}).tone] || SKIN.fair)[1]), sl = (spec && spec.cloth) || '#5a4a3a';
  const hand = (x, y) => { R(g, sl, x - 1, y + 1, 4, 2); ch(g, sk, x, y - 1, 3, 3, 1); };
  if (P.act === 'polish'){ const a = t*5, px = cx + 2 + Math.round(Math.cos(a)*4), py = cy - 3 + Math.round(Math.sin(a)*1); ch(g, '#d8d0c0', px - 2, py, 6, 3, 1); R(g, '#b8ae9a', px - 1, py + 2, 4, 1); hand(px, py - 1); hand(cx - 8, cy - 2); }
  else if (P.act === 'write'){ ch(g, '#efe6d0', cx - 8, cy - 3, 16, 3, 1); R(g, '#c8bea8', cx, cy - 3, 1, 3); R(g, '#7a2a2a', cx - 9, cy - 1, 18, 1);
    const q = Math.round(((t*1.3) % 1)*6), qx = cx + q - 2, qy = cy - 4 + (Math.sin(t*14) > 0 ? 0 : 1); R(g, '#f2eee4', qx + 2, qy - 6, 1, 4); R(g, '#e2d8c4', qx + 3, qy - 7, 1, 3); hand(qx, qy); R(g, '#5a4a3a', cx - 6, cy - 2, Math.max(0, q + 3), 1); }
  else if (P.act === 'sort'){ const u = (t*.8) % 1, bx = cx - 6 + Math.round(u*12), by = cy - 3 - Math.round(Math.sin(u*Math.PI)*3); ch(g, '#f2c55e', cx - 9, cy - 2, 4, 2, 0); R(g, '#c08a2c', cx + 7, cy - 2, 4, 2); R(g, '#f2c55e', bx, by, 3, 2); hand(bx, by - 2); }
  else if (P.act === 'grind'){ ch(g, '#8a8490', cx - 4, cy - 6, 9, 6, 1); R(g, '#a8a2b0', cx - 3, cy - 6, 7, 1); const py = cy - 11 + Math.round(Math.abs(Math.sin(t*4))*3); R(g, '#c8b89a', cx, py, 2, 7); hand(cx - 1, py - 1); }
  else if (P.act === 'count'){ for (let i = 0; i < 3; i++) R(g, i % 2 ? '#c08a2c' : '#f2c55e', cx - 8 + i*2, cy - 2 - i, 4, 1); const u = Math.floor(t*2.2) % 4; hand(cx + 2 + u, cy - 3); R(g, '#f2c55e', cx + 3 + u, cy - 1, 3, 1); }
  else if (P.act === 'lens'){ ch(g, '#5a1a3a', cx - 8, cy - 2, 16, 2, 0); R(g, '#e0505a', cx - 2, cy - 4, 3, 2); const lx = cx - 2 + Math.round(Math.sin(t*1.4)*3); R(g, '#c08a2c', lx + 3, cy - 9, 1, 5); ch(g, 'rgba(200,230,250,.55)', lx, cy - 12, 5, 4, 1); hand(lx + 3, cy - 5); }
  else if (P.act === 'tend'){ const u = Math.sin(t*2.4); hand(cx - 3 + Math.round(u*3), cy - 4); } }

/* ------------------------------------------------------------------ the keeper's word */
const SAID = new Map();
const nowS = () => (typeof performance !== 'undefined' ? performance.now() : Date.now())/1000;
/* the keeper of the scene at key says a line (mood: their face while they say it) */
export function keeperSay(key, txt, mood = 'smile'){ if (!txt) return; SAID.set(key, {txt, t0: nowS(), mood}); if (SAID.size > 40) SAID.delete(SAID.keys().next().value); }
/* what the keeper is saying now: {txt, a (how much it shows, fading in and out), mood} or null */
export function keeperSaid(key){ const s = SAID.get(key); if (!s) return null; const age = nowS() - s.t0, dur = 2.4 + s.txt.length*.045; if (age > dur) return null;
  return {txt: s.txt, a: Math.min(1, age/.18, (dur - age)/.35), mood: s.mood, talk: age < Math.min(dur - .5, .6 + s.txt.length*.05)}; }
/* the scene saw for the first time this showing: a greeting by the hour; once a while open (the key's own memory) */
const MET = new Map();
export function firstSight(key, line){ const m = MET.get(key), n = nowS(); if (m != null && n - m < 2) { MET.set(key, n); return; } MET.set(key, n); if (MET.size > 40) MET.delete(MET.keys().next().value); keeperSay(key, line, 'smile'); }
/* the bubble: words wrapped to its width, a cut-cornered paper with a tail down to the speaker at (sx, sy) */
export function bubble(g, x, y, maxW, txt, a, sx, sy, sceneW){ const lines = wrap(String(txt), maxW - 8);      // the shared wrap: a line never ends on "the", "in" or "for" (iq-m5-410)
  const bw = Math.min(maxW, Math.max(...lines.map(l => textWidth(l))) + 8), bh = lines.length*9 + 5; let bx = Math.round(x), by = Math.round(y - bh);
  if (sceneW) bx = Math.max(4, Math.min(sceneW - bw - 4, bx)); by = Math.max(4, by);
  g.globalAlpha = a; shade(g, bx + 2, by + 2, bw, bh);
  ch(g, '#3a2e22', bx - 1, by - 1, bw + 2, bh + 2, 2); ch(g, '#f4ecd8', bx, by, bw, bh, 2); R(g, '#fffaf0', bx + 2, by + 1, bw - 4, 1); R(g, '#d8ccb0', bx + 2, by + bh - 1, bw - 4, 1);
  const tx = Math.max(bx + 3, Math.min(bx + bw - 6, sx)); R(g, '#3a2e22', tx, by + bh + 1, 4, 1); R(g, '#f4ecd8', tx + 1, by + bh, 3, 1); R(g, '#3a2e22', tx + 1, by + bh + 2, 2, 1); R(g, '#f4ecd8', tx + 1, by + bh + 1, 2, 1); R(g, '#3a2e22', Math.min(tx + 2, sx), by + bh + 3, 1, Math.max(1, Math.min(3, sy - by - bh - 3)));
  const AU = a < 1 ? globalThis.__IQ_AUDIT : null; if (AU) AU.fading = (AU.fading || 0) + 1;      // (fading in or out: the UI audit's contrast check reads these words once the bubble has settled, 412)
  try { lines.forEach((l, i) => T(g, l, bx + 4 + O.x, by + 3 + i*9 + O.y, '#3a2a1e')); } finally { if (AU) AU.fading--; } g.globalAlpha = 1; return {x: bx, y: by, w: bw, h: bh}; }

/* ------------------------------------------------------------------ what a keeper says */
const pick = (arr, seed) => arr[hs(seed) % arr.length];
export const LINES = {
  greet: {morning: ['Morning. Have a look round.', 'Early start? Good, the best goes first.', 'Morning. Fresh in this week.'], day: ['Afternoon. Take your time.', 'Come in, come in. Mind the step.', 'Good day to you. See anything you like?'],
    evening: ['Evening. Not long till I shut up shop.', 'Evening. Lamps are lit, look all you like.'], night: ['Late, isn\'t it? Quick, then.', 'Burning the lamp late for you, this.'],
    wet: ['Shake that rain off by the door, will you?', 'Wet one out there. Dry in here, at least.']},
  pick: ['Fine choice, that one.', 'Good eye.', 'That one\'s been waiting for the right hands.', 'Ah, you know your gear.', 'Take it down, feel the weight of it.', 'That\'s a good piece, that.'],
  pickRare: ['Ah, the best I have. You\'ve an eye.', 'Careful with that one. Not many like it.', 'Now that is something special.'],
  buy: ['Pleasure doing business.', 'Wear it well.', 'Yours now. Come back soon.', 'Good doing business with the guild.'],
  basket: ['I\'ll have it packed for your courier.', 'On the courier\'s list it goes.', 'Wrapped and waiting for the courier.'],
  unbasket: ['Changed your mind? No harm done.', 'Back on the shelf it goes.'],
  keeper: ['Mm? Anything catch your eye?', 'Just say if you want a closer look.', 'Busy day. What can I do for you?']};
/* by kind: what a keeper of that trade says on a pick and a buy (the rest are shared) */
export const KIND_LINES = {
  armoury: {pick: ['Good steel, that. Try the balance.', 'Forged to take a beating, that one.'], buy: ['May it hold when it counts.', 'Keep it oiled and it\'ll keep you.']},
  forge: {pick: ['From our own fires. None finer.', 'Feel that edge. Fresh from the anvil.'], buy: ['The forge\'s pride goes with you.']},
  tradepost: {pick: ['Came in from another guild\'s haul, that.', 'Fair price, and no questions.'], buy: ['Mind you tell them where you got it.', 'Logged in the ledger. It\'s yours.']},
  apothecary: {pick: ['Brewed it myself this week.', 'Good for what ails you, that.'], buy: ['Drink it slow when the time comes.', 'May you never need it.']},
  temple: {only: 1, pick: ['We\'ll see them mended.', 'Bring them to the rail.', 'The light finds everyone, in time.'], buy: ['Go in peace.', 'The light keep them.', 'Rest them a while before the road.'],
    keeper: ['Peace be on the guild.', 'Light a candle, if you like. It costs nothing.', 'Sit a while. It\'s quiet in here.']},
  shrine: {only: 1, pick: ['I\'ll clean it and bind it.', 'Sit them by the ledge.', 'Here, out of the wind.'], buy: ['Keep it dry and clean.', 'Go gently.', 'Leave a flower, if you pass again.'],
    keeper: ['The old ones still listen here.', 'Mind the ivy, it gets everywhere.']},
  apothecary: {only: 1, pick: ['Brewed it myself this week.', 'Good for what ails you, that.', 'Shake it before you drink it.'], buy: ['Drink it slow when the time comes.', 'May you never need it.', 'Corked tight. It won\'t spill.'],
    keeper: ['Don\'t touch the leeches.', 'Mind the still, it bites.', 'Something for the road?']},
  stables: {only: 1, pick: ['Steady beast, that one.', 'Good legs. Won\'t tire on the hills.', 'Calm as a millpond, that one.'], buy: ['Treat them well on the road.', 'Mind they get their oats.', 'Saddled and ready by the gate.'],
    keeper: ['Easy, easy. They don\'t know you yet.', 'Fresh straw this morning.'], own: ['That one\'s mine. Not for sale, I\'m afraid.', 'Mine, that. We\'ve been through a lot.', 'Not that one. She\'s family.']},
  smithy: {only: 1, pick: ['I can put an edge on that.', 'Leave it on the bench.', 'Nicked, but nothing I can\'t fix.'], buy: ['Sharp enough to shave with now.', 'That\'ll bite.', 'Good as new. Better, even.'],
    keeper: ['Stand back from the forge.', 'Hot work. What can I do for you?']},
  jeweller: {only: 1, pick: ['Look at the fire in that one.', 'Flawless, near enough. Hold it to the lamp.', 'Cut it myself.'], buy: ['Set it well, now.', 'It\'ll catch every eye.', 'Wrapped in velvet for you.'],
    keeper: ['Hands where I can see them, please.', 'Every stone has a story.']},
  library: {only: 1, pick: ['A rare one, that. Mind the spine.', 'Read it twice. The second time it talks.', 'Few have read that one.'], buy: ['Bring it back in one piece, if you can.', 'May it teach them well.', 'Knowledge well spent.'],
    keeper: ['Quietly, please.', 'Every answer is on a shelf somewhere.', 'Mind the ladder.']},
  tavern: {only: 1, pick: ['That one\'s been asking after the guild.', 'Good sort, that. Pays for their own drinks.', 'Been here a week, waiting on the right guild.'], buy: ['Another for the guild, then.', 'Drink to that!', 'They\'ll do you proud.'],
    keeper: ['What\'ll it be?', 'Ale\'s fresh, the stew\'s hot.', 'Mind the dog.'], pet: ['Don\'t mind him. He\'s harmless.', 'He guards the fire. Badly.', 'Let him sleep, he\'s had a long day.']},
  inn: {only: 1, pick: ['That one\'s had a room here a while now.', 'Quiet type. Pays on time.', 'Asked me only this morning if the guild was hiring.'], buy: ['I\'ll have their room cleared.', 'Off with the guild, then. Good luck to them.'],
    keeper: ['A room? Or just a seat by the fire?', 'Sign the ledger, if you\'re staying.', 'Supper\'s at the bell.'], pet: ['She keeps the mice down.', 'That\'s her chair. Always has been.', 'She likes you. She doesn\'t like anyone.']},
  longhouse: {only: 1, pick: ['Strong arm, that one. Ask anyone here.', 'Fought for the old chief, that one.', 'Ready for the road, by the look of them.'], buy: ['Raise a horn to them!', 'May the hall remember them.'],
    keeper: ['Sit, warm yourself. The fire\'s for all.', 'Mead, or something stronger?', 'Mind the hound.'], pet: ['Leave the hound be. He\'s earned his rest.', 'Fiercer than he looks, that one.']},
  market: {pick: ['Fresh off the cart, that one.'], buy: ['Good doing business.']}};
export function lineFor(what, kind, seed, rare){ const K = KIND_LINES[kind] || {}, mine = (K[what] || []).concat(K.only ? [] : LINES[what] || []), pool = what === 'pick' && rare ? LINES.pickRare : mine.length ? mine : LINES[what] || LINES.keeper; return pick(pool, seed + ':' + what + ':' + Math.floor(nowS()*3)); }
export function greetFor(L, seed){ const G = LINES.greet, pool = L.rain && L.hr > 6 && L.hr < 21 ? G.wet : L.hr < 11 && L.hr >= 5 ? G.morning : L.hr < 17.5 && L.hr >= 5 ? G.day : L.hr < 21.5 && L.hr >= 5 ? G.evening : G.night; return pick(pool, seed + ':' + Math.floor(L.hr)); }

/* ------------------------------------------------------------------ a piece on display */
/* a ware's lift and glow while it is the one picked: eased up over a moment from when it was picked */
const PICKED = new Map();
export function liftOf(key, uid, sel){ if (!sel || uid !== sel) return 0; let p = PICKED.get(key); if (!p || p.uid !== uid){ p = {uid, t0: nowS()}; PICKED.set(key, p); if (PICKED.size > 40) PICKED.delete(PICKED.keys().next().value); } const u = Math.min(1, (nowS() - p.t0)/.22); return u*(2 - u); }
const RCOL = {com: '230,226,216', unc: '120,214,120', rare: '110,160,250', epic: '200,120,250', leg: '255,170,60', anc: '255,120,80', set: '120,240,200', myth: '255,90,90'};
/* the picked piece's glow behind it, a slow pulse, and a sparkle now and then */
export function pickGlow(g, x, y, u, rar, t){ if (u <= 0) return; const c = RCOL[rar] || '242,197,94', p = .5 + .5*Math.sin(t*3.4);
  glow(g, x + 9, y + 9, Math.round(14 + 3*p), `rgba(${c},${(.34*u + .12*p*u).toFixed(3)})`); glow(g, x + 9, y + 9, 9, `rgba(255,244,214,${(.22*u).toFixed(3)})`);
  const sp = (t*.8) % 1; if (sp < .25){ const sx = x + 15, sy = y + 1, s2 = sp < .12 ? 1 : 2; R(g, '#fffbe8', sx, sy - s2, 1, s2*2 + 1); R(g, '#fffbe8', sx - s2, sy, s2*2 + 1, 1); } }
/* the ware's shadow on its shelf or stand: tighter and darker as it sits, wider and fainter as it is lifted */
export function wareShadow(g, x, y, u){ ch(g, u > 0 ? SH2 : SH, x + 2 - Math.round(u*2), y + 16, 15 + Math.round(u*4), 2 + Math.round(u), 1); }

/* ------------------------------------------------------------------ walls and floors (baked) */
/* plaster: its tone stepping one shade in soft patches (never noise), a crack or two, and here and there a patch where
   it has fallen and the brick shows, its edge ragged */
export function plasterWall(g, x0, y0, w, h, P, seed){ R(g, P[1], x0, y0, w, h);
  for (let j = 0; j < h; j += 3) for (let i = 0; i < w; i += 4){ const v = hs(seed + ':' + ((i/12)|0) + ',' + ((j/9)|0)) % 9; if (v === 0) R(g, P[0], x0 + i, y0 + j, 4, 3); else if (v === 1) R(g, P[2], x0 + i, y0 + j, 4, 3); }
  const n = 1 + hs(seed + 'patch') % 2; for (let q = 0; q < n; q++){ const k = hs(seed + 'p' + q), px = x0 + 10 + k % Math.max(1, w - 40), py = y0 + 8 + (k >>> 9) % Math.max(1, h - 24), pw = 12 + (k >>> 4) % 10, ph = 7 + (k >>> 14) % 5;
    for (let r = 0; r < ph; r++){ const inset = Math.round(Math.abs(r - ph/2)*1.2) + ((k >>> r) & 1), bx = px + inset, bw = pw - inset*2 + ((k >>> (r + 3)) & 1); if (bw <= 0) continue; R(g, r % 3 === 2 ? '#6a4636' : '#9a5e44', bx, py + r, bw, 1); if (r % 3 === 2) continue; for (let c = bx + ((r/3|0) % 2 ? 3 : 0); c < bx + bw; c += 6) R(g, '#6a4636', c, py + r, 1, 1); }
    R(g, P[3], px + 1, py - 1, pw - 2, 1); R(g, P[0], px + 2, py + ph, pw - 4, 1); }
  for (let q = 0; q < 2; q++){ const k = hs(seed + 'crack' + q); let cx = x0 + 6 + k % Math.max(1, w - 12), cy = y0 + 4 + (k >>> 8) % Math.max(1, h - 20); for (let s = 0; s < 6; s++){ R(g, P[2], cx, cy, 1, 2); cx += ((k >>> s) & 1) ? 1 : -1; cy += 2; } } }
/* coursed stone: blocks each its own length and its own shade, the bond running on, each with its corners worn */
export function stoneWall(g, x0, y0, w, h, P, seed, ch0 = 8){ R(g, P[3], x0, y0, w, h);
  for (let j = 0, r = 0; j < h; j += ch0, r++){ let i = -(hs(seed + 'r' + r) % 14); while (i < w){ const bw = 12 + hs(seed + ':' + r + ':' + i) % 12, a = Math.max(0, i), b = Math.min(w, i + bw - 1);
      if (b > a){ const tn = hs(seed + 't' + r + ':' + i) % 6, face = tn === 0 ? P[0] : tn === 5 ? P[2] : P[1]; ch(g, face, x0 + a, y0 + j, b - a, ch0 - 1, 1); R(g, P[0], x0 + a + 1, y0 + j, Math.max(0, b - a - 2), 1); R(g, P[2], x0 + a + 1, y0 + j + ch0 - 2, Math.max(0, b - a - 2), 1);
        if (tn === 3 && b - a > 6) R(g, P[2], x0 + a + 3, y0 + j + 2, 2, 1); } i += bw; } } }
/* boards standing side by side, each its own width and tone, a knot here and there, the nails at the rails */
export function boardWall(g, x0, y0, w, h, P, seed){ R(g, P[2], x0, y0, w, h); let x = x0;
  while (x < x0 + w){ const k = hs(seed + 'b' + x), bw = 6 + k % 4, tn = k % 5 === 0 ? P[0] : k % 5 === 4 ? P[3] : P[1]; R(g, tn, x, y0, bw - 1, h); R(g, P[0], x, y0, 1, h);
    if (k % 7 === 0){ const ky = y0 + 6 + (k >>> 5) % Math.max(1, h - 12); ch(g, P[3], x + 2, ky, 3, 2, 0); } x += bw; } }
/* a floor of boards running across, joints staggered, worn paler where people stand */
export function floorBoards(g, x0, y0, w, h, P, seed){ R(g, P[1], x0, y0, w, h); for (let y = y0, r = 0; y < y0 + h; y += 4, r++){ R(g, P[2], x0, y, w, 1); let x = x0 - (hs(seed + 'f' + r) % 40); while (x < x0 + w){ const L2 = 26 + hs(seed + r + ':' + x) % 30; R(g, P[3], x + L2, y + 1, 1, 3); x += L2; } } }
/* stone flags, each its own size */
export function floorFlags(g, x0, y0, w, h, P, seed){ R(g, P[2], x0, y0, w, h); for (let y = y0, r = 0; y < y0 + h; y += 5, r++){ let x = x0 - (hs(seed + 'g' + r) % 20); while (x < x0 + w){ const L2 = 10 + hs(seed + r + '.' + x) % 14; ch(g, hs(seed + x + 'f' + r) % 4 ? P[1] : P[0], Math.max(x0, x), y, Math.min(L2 - 1, x0 + w - Math.max(x0, x)), 4, 1); x += L2; } } }
/* the skirting where wall meets floor: never one straight line: worn, chipped, a gap where a board has sprung */
export function skirting(g, x0, y, w, P, seed){ R(g, P[2], x0, y - 3, w, 3); R(g, P[1], x0, y - 3, w, 1); for (let i = 0; i < 5; i++){ const k = hs(seed + 'sk' + i), cx = x0 + k % Math.max(1, w - 6); R(g, P[3], cx, y - 3, 2 + (k >>> 5) % 4, 1); } }

/* the arrows to the next bay: two brass plates with their corners cut, lit when there is a way to go (a thumb's tap apart) */
export function brassPager(g, w, H, p, n){ for (const [ax, dir] of [[w - 24, 1], [w - 64, -1]]){ const on = dir > 0 ? p < n - 1 : p > 0;
    shade(g, ax + 1, H - 3, 18, 2); ch(g, on ? '#241a08' : '#1a1610', ax - 1, H - 15, 20, 13, 2); ch(g, on ? '#d9a441' : '#3a3024', ax, H - 14, 18, 11, 2); R(g, on ? '#ecc066' : '#4a3e2e', ax + 2, H - 14, 14, 1);
    for (let i = 0; i < 3; i++) R(g, on ? '#22180a' : '#6a5a3a', ax + (dir > 0 ? 7 + i : 10 - i), H - 12 + i, 1, 7 - i*2); } }
export { liveDraw };
