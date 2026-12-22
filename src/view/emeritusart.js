/* Alastair, Master Emeritus, as drawn (iq-m5-321, sim/alastair.js). Truehold, his greatsword, painted by hand in the
   game's way (hue-shifted ramps, banded light, no black outline, the lit edge up): a blade near as tall as he is and broad
   as a door's plank, a gilded fuller, runes cut down it, a wide gilt crossguard with a blue stone, a wrapped grip and a
   gold pommel with a red one. Rotated pixel by pixel (never smoothed) into sixteen turns, each kept. Where it is in the
   Quarter: propped beside his chair in the great hall, on its stand in his house at night (it never leaves the Quarter in
   this build: his fights are for a later release, docs/m5-living.md "Alastair, later"). Jasmine's circlet and shawl,
   Jovane's ribbon: small touches of their own over their figures. View only; nothing here loads the atlas
   (view/hallmap.js imports it, and the policing loads that in node). */
import { META } from '../gfx/atlas-meta.js';
/* (422, the user: "make sure his name is always visible and in a different colour", "even outside of raids, and/or battles")
   Alastair's name over him wherever he is drawn, never faded, in a colour nobody else's name takes (the meter's too) */
export const EM_NAME = '#5ff2e6';
/* ------------------------------------------------------------------ the blade's pixels, pointing up (tip at row 0) */
/* (12 Dec, the user: "alastair's sword in game needs to be bigger it looks like a chopper now": the blade was a short slab
   cut square at its end under a big hilt, a cleaver; now a greatsword's: a long blade to a true point, broad at the guard
   and narrowing up its length, the whole of it a little taller than he stands, as a greatsword is) */
export const SW_W = 11, SW_H = 35, GRIP = [5, 29];      // the grip's middle: the point it turns about and is held by
const BLADE = 24, TIP = 5;      // the blade's rows (0 to 23), the first five its point
const STEEL = ['#f4f7fc', '#d6dde9', '#aeb8ca', '#828ca2', '#5c6478'], GOLD = ['#fff2b0', '#f2cf62', '#c9952e', '#8e6220'], LEATHER = ['#8a5a3a', '#6a4028', '#4a2a1a'];
const RUNE = '#bff2ff', RUNE_LIT = '#ffffff', GEM_B = ['#cfe8ff', '#5a8ce0', '#2c4a9a'], GEM_R = ['#ffd0c8', '#d84a4a', '#7a1e22'];
/* the blade's width at a row: to a point over the first rows, then widening a column at a time down to the guard */
const widthAt = y => y < TIP ? [1, 1, 3, 3, 5][y] : y < 9 ? 5 : y < 16 ? 6 : 7;      /* (six: the fifth's columns and one more down its right, so it widens a column at a time) */
/* the shape, for the policing (tools/police/hallyard404.mjs): its point, its blade at the guard and the guard, in pixels */
export const swordShape = () => ({tip: widthAt(0), blade: widthAt(BLADE - 1), guard: SW_W, length: SW_H, blade_rows: BLADE});
function swordPixels(lit){ const P = new Array(SW_W*SW_H).fill(null), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < SW_W && y < SW_H) P[y*SW_W + x] = c; };
  /* the blade: lit on the left edge, a bright bevel down the right, shaded between; the point's two faces meeting at the
     ridge */
  for (let y = 0; y < BLADE; y++){ const w = widthAt(y), x0 = w === 6 ? 3 : 5 - (w - 1)/2, soft = false;
    for (let k = 0; k < w; k++){ const x = x0 + k, edge = w === 1 ? 1 : k === 0 ? (soft ? 2 : 0) : k === w - 1 ? (soft ? 3 : 1) : k === w - 2 ? 3 : k === 1 ? 1 : 2; set(x, y, STEEL[edge]); } }
  /* the gilded fuller down its middle, banded, and the runes either side of it */
  for (let y = TIP + 1; y < BLADE - 1; y++) set(5, y, (y % 4) < 2 ? GOLD[1] : GOLD[2]);
  for (const y of [7, 10, 13, 16, 19]){ set(4, y, lit ? RUNE_LIT : RUNE); set(6, y + 1, lit ? RUNE_LIT : RUNE); }
  /* the ricasso, and the crossguard: eleven wide, its ends turned down, a blue stone at its heart */
  const R0 = BLADE, G0 = BLADE + 2, H0 = G0 + 2, P0 = H0 + 4;
  for (let y = R0; y < G0; y++) for (let x = 2; x < 9; x++) set(x, y, x === 2 ? STEEL[1] : x === 8 ? STEEL[4] : STEEL[2]);
  for (let x = 0; x < SW_W; x++){ set(x, G0, x < 1 || x > 9 ? GOLD[2] : GOLD[0]); set(x, G0 + 1, x < 1 || x > 9 ? GOLD[3] : GOLD[1]); }
  set(0, G0 + 2, GOLD[3]); set(10, G0 + 2, GOLD[3]); set(5, G0, GEM_B[0]); set(4, G0 + 1, GEM_B[1]); set(5, G0 + 1, GEM_B[1]); set(6, G0 + 1, GEM_B[2]);
  /* the grip, long enough for both hands: leather wound in bands, then the pommel: a gold ball with a red stone */
  for (let y = H0; y < P0; y++) for (let x = 4; x < 7; x++) set(x, y, (y % 2) ? LEATHER[x === 4 ? 0 : 1] : LEATHER[x === 6 ? 2 : 1]);
  for (const [x, y, c] of [[4, 0, GOLD[1]], [5, 0, GOLD[0]], [6, 0, GOLD[2]], [3, 1, GOLD[2]], [4, 1, GEM_R[1]], [5, 1, GEM_R[0]], [6, 1, GEM_R[2]], [7, 1, GOLD[3]], [4, 2, GOLD[2]], [5, 2, GOLD[2]], [6, 2, GOLD[3]]]) set(x, P0 + y, c);
  return P; }
const CACHE = new Map(), canvas = (w, h) => { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* the blade turned to one of sixteen steps (step 0: pointing up), pixel by pixel; {cv, ox, oy}: the grip's place in it */
export function swordAt(step, lit){ const key = (step & 15) + (lit ? 'L' : ''); let c = CACHE.get(key); if (c) return c;
  const P = swordPixels(lit), an = (step & 15)/16*Math.PI*2, ca = Math.cos(an), sa = Math.sin(an), R = Math.ceil(Math.hypot(SW_W, SW_H)) + 2, S = R*2;
  const cv = canvas(S, S), g = cv.getContext('2d'), img = g.createImageData(S, S), D = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++){ const dx = x + .5 - R, dy = y + .5 - R, sx = Math.floor(dx*ca + dy*sa + GRIP[0] + .5), sy = Math.floor(-dx*sa + dy*ca + GRIP[1] + .5);
    if (sx < 0 || sy < 0 || sx >= SW_W || sy >= SW_H) continue; const col = P[sy*SW_W + sx]; if (!col) continue; const i = (y*S + x)*4, n = parseInt(col.slice(1), 16); D[i] = n >> 16; D[i + 1] = (n >> 8) & 255; D[i + 2] = n & 255; D[i + 3] = 255; }
  g.putImageData(img, 0, 0); c = {cv, ox: R, oy: R}; CACHE.set(key, c); return c; }
/* the step nearest a screen angle (radians, 0 pointing right; the blade's own pointing up is -PI/2) */
const stepOf = a => ((Math.round((a + Math.PI/2)/(Math.PI*2)*16) % 16) + 16) % 16;
/* Truehold drawn with its grip at (x, y), pointing along angle a; lit: its runes awake; glow: how much light about it */
export function drawSword(g, x, y, a, lit, glow, now){ const S = swordAt(stepOf(a), lit);
  if (glow > 0){ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(.5, glow*.35);
    const tx = x + Math.cos(a)*17, ty = y + Math.sin(a)*17, r = 19; const gr = g.createRadialGradient ? g.createRadialGradient(tx, ty, 1, tx, ty, r) : null;
    if (gr){ gr.addColorStop(0, 'rgba(255,236,170,.9)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(tx - r, ty - r, r*2, r*2); } g.restore(); }
  g.drawImage(S.cv, Math.round(x - S.ox), Math.round(y - S.oy)); }
/* his layers: his own kit's, but never the gear's ordinary sword drawn (Truehold is drawn by hand where it rests) */
export const EM_FIGHT = 'hw_berserker_sword_long_anc_3_bru';      /* Truehold in a fight: the atlas's longest pointed longsword, the gear's own (a sabre, a unique's short blade) read as a chopper, 12 Dec */
export function emLayers(h, gearLayers){ const L = gearLayers(h); if (h._emK === L) return h._emL; const out = L.filter(n => h.emK || !/^hw_/.test(n))      /* (in battle, h.emK, Truehold in his hand: sim/emeritus.js) */.map(n => /^hc_/.test(n) && META['hc_emeritus'] ? 'hc_emeritus' : /^hw_/.test(n) && META[EM_FIGHT] ? EM_FIGHT : n);      /* his own navy and gold cape (south_22, iq-m5-353) */ out.build = L.build; out.fit = L.fit; out.fitCol = L.fitCol; h._emK = L; h._emL = out; return out; }
/* ------------------------------------------------------------------ the Quarter: the sword where it rests */
/* propped beside his chair (leaning a little, point down, its tip on the flags), or on its stand (lying across its arms);
   (x, y): the ground point on the screen */
export function drawQuarterSword(g, x, y, mode, now, fc){
  const L = GRIP[1] - 1;      /* grip to tip */
  if (mode === 'stand'){ drawSword(g, x - (GRIP[1] - SW_H + GRIP[1])/2 - 2, y - 16, .04, false, 0, now); return; }      /* (lying across its stand's arms, its middle over the stand's) */
  const a = Math.PI/2 - .22; drawSword(g, x + 3 - Math.cos(a)*L, y - Math.sin(a)*L, a, false, 0, now); }      /* propped: point down on the flags, leaning on the chair */
/* carried: on his shoulder as he walks, the grip in his hand at his chest and the blade up over the shoulder behind him
   (fc: the way he faces, 1 right; sc: his figure's scale) */
export function drawCarriedSword(g, bx, by, fc, sc, now){ const k = sc || 1, s = fc >= 0 ? 1 : -1; drawSword(g, bx + s*3*k, by - 13*k, -Math.PI/2 - s*.62, false, 0, now); }

/* ------------------------------------------------------------------ Jasmine and Jovane's touches of their own */
/* Jasmine: a slim gold circlet with a blue stone, and a shawl in the guild's blue and gold over her shoulders */
export function drawJasmine(g, bx, by, fc, sc){ const x = Math.round(bx), y = Math.round(by), k = sc || 1, s = fc >= 0 ? 1 : -1;
  g.fillStyle = '#f2cf62'; g.fillRect(x - 3*k, y - 28*k, 6*k, 1); g.fillStyle = '#5a8ce0'; g.fillRect(x - s*k, y - 29*k, 1, 1);
  g.fillStyle = '#2c3a78'; g.fillRect(x - 4*k, y - 21*k, 8*k, 2); g.fillStyle = '#f2c55e'; g.fillRect(x - 4*k, y - 19*k, 8*k, 1); g.fillStyle = '#1e2856'; g.fillRect(x + s*3*k, y - 19*k, 1, 3); }
/* Jovane: a red ribbon in her hair, its tails bobbing as she runs */
export function drawJovane(g, bx, by, fc, sc, now, moving){ const x = Math.round(bx), y = Math.round(by), k = sc || 1, s = fc >= 0 ? 1 : -1, bob = moving ? Math.round(Math.sin(now*14)) : 0;
  g.fillStyle = '#d84a4a'; g.fillRect(x - s*2*k, y - 23*k + bob, 2, 1); g.fillStyle = '#a8282c'; g.fillRect(x - s*3*k, y - 22*k + bob, 1, 2); g.fillRect(x - s*1*k, y - 22*k + bob, 1, 1); }
