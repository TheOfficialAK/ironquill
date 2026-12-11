/* The start page's backdrop at the hall by day (iq-m5-400; the user, 11 Dec: "the paved path to the castle thingy is not
   realy how our guild hall looks", and the scene to follow what is really happening in the game): the Company at home,
   seen from behind in the forecourt before the guild's own great hall as the game draws it (view/buildart.js g_great):
   taupe coursed stone, the long slate roof with its copper louvres on the ridge, the entrance range's gable and arched
   door between two round towers under slate cones, lancet windows, the guild's banners; the forecourt's low wall wings
   with a lamp at each inner end, hedges before them; the Unending far off once risen. A low morning sun from the left.
   Live: birds, the chimney's smoke, the banners, the Company breathing. Built a step at a time and cached (its one layer;
   the Company and banners are made again from the save). View only. */
import { Buf, hex, mix, hash, fbm, bayer, dot, box, flame, halo, lightAt, pick, clamp, DARK, IRON, WOOD, SLATE, MOSS, masonry, courses, paintFlags, sky, stars, stamp, SW, SH, K } from './startbits.js';
import { realCompany } from './startback.js';
import { cloth } from './bannerart.js';
export const HALL_LAYERS = ['base'];
const G = 176, EAV = 150, RID = 127, TW = [47, 97], TR = 8, TTOP = 128, TIP = 105, EN = [58, 86], EPK = 132, MOONC = [127, 113], MR = 8;
export const HALLS = {warm: ['#ead6bc', '#cdb79c', '#ad9882', '#8c7a68', '#6a5c50', '#443c36', '#24201e'], mid: ['#cabca8', '#ab9c8a', '#8c7e70', '#6e6258', '#50483f', '#342e2a', '#1c1918'], cold: ['#b4bcd8', '#9098b8', '#6f7696', '#545a78', '#3c405a', '#272a40', '#151726']};
export const SLATES = {warm: ['#a8b0c8', '#8890ac', '#6c7694', '#545e7c', '#3e4662', '#2a3048', '#161a2c'], mid: SLATE, cold: SLATE};
export const COPPER = ['#b8ecd0', '#86cdb0', '#5eae92', '#43887a', '#2e645c', '#1e4240', '#112624'];
const HEDGE = ['#9cc068', '#73a04c', '#527e3c', '#3c6030', '#2a4426', '#1a2c1c', '#0f1a12'];
const roofTop = x => x < 22 ? EAV - (x - 4)*(EAV - RID)/18 : x > 122 ? RID + (x - 122)*(EAV - RID)/18 : RID;
const inRoof = (x, y) => x >= 4 && x <= 140 && y >= roofTop(x) && y < EAV + 2;
const inTower = (k, x, y) => Math.abs(x + .5 - TW[k]) < TR && y >= TTOP && y < G;
const inCone = (k, x, y) => y >= TIP && y < TTOP + 1 && Math.abs(x + .5 - TW[k]) < (TR + 1.5)*(y - TIP)/(TTOP - TIP);
const inEntry = (x, y) => x >= EN[0] && x < EN[1] && y < G && y >= (EPK + Math.abs(x + .5 - 72)*(148 - EPK)/14);
const inGable = (x, y) => x >= EN[0] - 2 && x < EN[1] + 2 && Math.abs(y - (EPK - 1 + Math.abs(x + .5 - 72)*(150 - EPK)/16)) < 1.6 && y < 151;
const lancet = (x, y, x0, y0) => x >= x0 && x < x0 + 3 && y >= y0 && y < y0 + 9 && !(y === y0 && (x === x0 || x === x0 + 2));
const WINX = [10, 22, 33, 108, 119, 130], WINY = 158;
const door = (x, y) => Math.abs(x + .5 - 72) < 6 && y >= 160 && y < G && !(y < 165 && Math.hypot(x + .5 - 72, y - 165) > 6);
/* the hall as the save has it (iq-m5-400; the user, 11 Dec: "with real stage"), by sim/hallstage.js hallStage: 0 the old
   seat in ruins (the roof fallen in at the east end, its tower broken, the door boarded, the windows empty, rubble at its
   foot, no banners, the founders' fire smoking up through the hole), 1 the hall restored (whole, patched slates and moss,
   the banners on its long wall only), 2 the grounds (as drawn first), 3 the seat of the guild (a gilt band round the
   towers' cones and gilt cresting on the roof, flower boxes under the windows, lanterns either side of the door) */
export const stageOf = info => Math.max(0, Math.min(3, (info && info.stage) | 0));
const holeIn = (x, y) => { const dx = (x + .5 - 102)/21, dy = (y - 139)/11, n = (fbm(x*.21, y*.21, 91, 2) - .5)*.7; return dx*dx + dy*dy < 1 + n; };
const stumpTop = x => TTOP + 12 + Math.round(5*fbm(x*.35, 2, 93, 2)) + (hash(x, 3, 93) < .25 ? 1 : 0);
export function* buildHall(info, night = false){
  const B = new Buf(SW, SH), st = stageOf(info);
  const LT = night ? [{x: MOONC[0], y: 90, r: 150, k: .3, cold: true}, {x: 72, y: 172, r: 22, k: .75}, {x: 36, y: 163, r: 16, k: .55}, {x: 107, y: 163, r: 16, k: .55}, ...WINX.map(x => ({x: x + 1, y: WINY + 5, r: 6, k: .22}))]
    : [{x: -60, y: 110, r: 260, k: .78}, {x: 72, y: 60, r: 220, k: .5, cold: true}];
  const light = (x, y) => lightAt(LT, x, y, 1);
  yield;
  // the sky
  if (night){ sky(B, 0, G, ['#0b0a1a', '#11112c', '#191b40', '#222652', '#2c3262', '#363e70']); stars(B, RID, 80, 11);
    for (let y = -MR - 9; y <= MR + 9; y++) for (let x = -MR - 9; x <= MR + 9; x++){ const d = Math.hypot(x + .5, y + .5), px = MOONC[0] + x, py = MOONC[1] + y;
      if (d < MR){ const sh = (x + .5)*.05 - (y + .5)*.04 + 1 - d/MR*.4, m = fbm(x*.2 + 3, y*.2, 21, 3); let c = sh > .85 ? [250, 246, 226] : sh > .65 ? [232, 228, 214] : [206, 204, 200]; if (m > .58) c = mix(c, [168, 172, 196], .55); B.set(px, py, c); }
      else if (d < MR + 8){ if (d > MR + 5 && bayer(px, py) > .5) continue; B.add(px, py, [120, 130, 190], d < MR + 3 ? .3 : .15); } } }
  else { sky(B, 0, G, ['#5d8fd2', '#74a2da', '#8cb4e0', '#a6c4e4', '#c2d2e2', '#e4dcd0', '#f4dcb8']);
    const CC = ['#ffffff', '#f4eee8', '#dcd8e4', '#b8bcd4']; for (const [x, y, w, h, s] of [[4, 92, 34, 10, 3], [100, 86, 40, 12, 5]]) stamp(B, K.cloudSprite(w, h, s, CC), x, y); }
  yield;
  // trees and hills behind the hall, seen beside and between its masses
  for (let x = 0; x < SW; x++){ const top = Math.round(132 - 10*fbm(x*.09, 3, 17, 3)); for (let y = top; y < G; y++){ const edge = y < top + 2;
    B.set(x, y, night ? (edge ? [46, 56, 90] : [24, 28, 50]) : (edge ? [120, 150, 96] : mix([86, 114, 80], [120, 140, 150], .35))); } }
  yield;
  // the great roof: courses of slate, the ridge's cap, a darker line under the eaves
  masonry(B, 0, RID - 2, SW, EAV + 2, inRoof, courses(3, 6, 0, RID, 5), (x, y) => { const [w, c] = light(x, y); return night ? [w*.5, c*.9] : [w*.9, c]; }, SLATES, {gain: night ? .95 : .85, wear: .25});
  for (let x = 4; x <= 140; x++){ const t = Math.ceil(roofTop(x)); B.set(x, t, hex(night ? '#7e8cb0' : '#c8d0e4')); B.tint(x, EAV + 1, DARK, .55); }
  const mossAt = st === 0 ? .56 : st === 1 ? .63 : .7;
  for (let x = 4; x <= 140; x++) for (let y = Math.ceil(roofTop(x)); y < EAV; y++) if (fbm(x*.18, y*.3, 51, 2) > mossAt) B.tint(x, y, [70, 110, 60], .35);      // moss and lichen
  if (st === 1) for (let k = 0; k < 16; k++){ const x0 = 8 + Math.floor(hash(k, 1, 95)*128), y0 = Math.ceil(roofTop(x0)) + 2 + Math.floor(hash(k, 2, 95)*(EAV - RID - 6));      // new slates among the old
    for (let y = y0; y < y0 + 2; y++) for (let x = x0; x < x0 + 3; x++) if (inRoof(x, y)) B.tint(x, y, [214, 204, 190], .3); }
  if (st === 0){      // the roof fallen in at the east end: the dark of the hall within, its bare rafters, the slates' broken edge
    for (let y = RID - 2; y < EAV + 1; y++) for (let x = 70; x < 136; x++){ if (!inRoof(x, y) || !holeIn(x, y)) continue;
      const raft = ((x + y*.6) % 9 + 9) % 9 < 1.6, purlin = y === RID + 5 || y === RID + 13, q = clamp((y - RID)/18, 0, 1);
      let c = mix([118, 100, 88], [58, 46, 46], q); if (fbm(x*.3, y*.3, 92, 2) > .6) c = mix(c, [150, 160, 170], .25);      // the far slope's underside, daylight through its gaps
      if (raft || purlin) c = pick(WOOD, raft && purlin ? 3 : 4); if (night) c = mix(c, [16, 14, 30], .7); B.set(x, y, c);
      if (!holeIn(x, y - 1) || !holeIn(x - 1, y) || !holeIn(x + 1, y)) B.set(x, y, pick(SLATES.mid, hash(x, y, 9) < .5 ? 4 : 3)); else if (!holeIn(x, y - 2)) B.tint(x, y, DARK, .35); } }
  yield;
  // the copper louvres on the ridge and the chimney
  if (st >= 1) for (const lx of [36, 108]){ for (let y = RID - 6; y < RID + 1; y++) for (let x = lx - 3; x <= lx + 3; x++) B.set(x, y, pick(WOOD, x < lx ? 3 : 5));
    for (let y = RID - 10; y < RID - 5; y++){ const hw = 5 - Math.max(0, (RID - 6 - y)); for (let x = lx - hw; x <= lx + hw; x++) B.set(x, y, pick(COPPER, night ? (x < lx ? 3 : 5) : (x < lx ? 1 : 3))); } }
  if (st >= 1) for (let y = RID + 2; y < RID + 16; y++) for (let x = 126; x < 131; x++) B.set(x, y, pick(HALLS.mid, (night ? 3 : 1) + (x > 128 ? 2 : 0) + (y === RID + 2 ? -1 : 0)));
  yield;
  // the hall's long wall under the eaves
  masonry(B, 0, EAV, SW, G, (x, y) => x >= 5 && x <= 139 && y >= EAV + 1, courses(4, 8, 0, EAV, 2), light, HALLS, {gain: night ? .95 : 1.05});
  yield;
  // the round towers: courses curving round, lit on the light's side, their cones of slate
  for (const k of [0, 1]){ const c0 = TW[k], broken = st === 0 && k === 1;
    masonry(B, c0 - TR - 1, TTOP, c0 + TR + 1, G, (x, y) => inTower(k, x, y) && (!broken || y >= stumpTop(x)), courses(4, 5, c0, TTOP, 9 + k), (x, y) => { const [w, c] = light(x, y), s = (x + .5 - c0)/TR; return night ? [w, c*(1 + .5*s)] : [w*(1 - .55*s), c]; }, HALLS, {gain: 1.2});
    if (broken){ for (let x = c0 - TR; x < c0 + TR; x++) B.set(x, stumpTop(x), pick(HALLS.warm, night ? 3 : 1)); for (let y = TTOP; y < G; y++) B.tint(c0 + TR - 1, y, DARK, .25); continue; }
    masonry(B, c0 - TR - 3, TIP, c0 + TR + 3, TTOP + 1, (x, y) => inCone(k, x, y), courses(3, 3, c0, TIP, 21 + k), (x, y) => { const [w, c] = light(x, y), s = (x + .5 - c0)/TR; return night ? [w*.4, c*(1 + .6*s)] : [w*(1.1 - .7*s), c]; }, SLATES, {gain: 1.2});
    B.set(c0 - 1, TIP - 1, hex('#e8c060')); B.set(c0, TIP - 2, hex('#e8c060')); B.set(c0 - 1, TIP - 2, hex('#a07a30'));      // the finial
    if (st === 3) for (let x = c0 - TR - 1; x <= c0 + TR; x++){ B.set(x, TTOP, hex(x < c0 ? '#f0d07a' : '#b8903a')); if (inCone(k, x, TTOP - 1)) B.set(x, TTOP - 1, hex(x < c0 ? '#c8a050' : '#8a6a2a')); }      // a gilt band round the cone's foot
    for (const sy of [138, 152]) for (let y = sy; y < sy + 4; y++) B.set(c0 - (k ? 2 : 1), y, night && st ? hex('#ffd28a') : hex('#2a2e44'));      // slits
    for (let y = TTOP; y < G; y++) B.tint(c0 + (k ? -TR : TR - 1), y, DARK, .25); }
  yield;
  // the entrance range: its gable front, the verge's slate, the arched door, a round window
  masonry(B, EN[0], EPK, EN[1], G, inEntry, courses(4, 7, 0, EPK, 33), light, HALLS, {gain: 1.15});
  for (let x = EN[0] - 2; x < EN[1] + 2; x++) for (let y = EPK - 4; y < 150; y++) if (inGable(x, y)) B.set(x, y, pick(SLATE, night ? 3 : (x < 72 ? 1 : 3)));
  for (let y = 160; y < G; y++) for (let x = 64; x < 81; x++){ if (!door(x, y)) continue; const edge = !door(x - 1, y) || !door(x + 1, y) || !door(x, y - 1);
    B.set(x, y, edge ? pick(HALLS.mid, 1) : st === 0 ? pick(WOOD, (x % 4 === 0 || Math.abs((x - 64) - (y - 160)) < 1.2 || y === 167) ? 5 : 4) : night ? mix(hex('#ffcf80'), hex('#c86a2a'), clamp((y - 162)/16, 0, 1)*.6) : pick(WOOD, (x % 4 === 0) ? 5 : 3)); }
  if (!night && st) for (const y of [166, 172]) for (let x = 66; x < 79; x++) if (door(x, y)) B.set(x, y, pick(IRON, 3));
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++){ const d = Math.hypot(x, y); if (d < 3.2) B.set(72 + x, 144 + y, d > 2.3 ? pick(HALLS.mid, 1) : st === 0 ? hex('#2a2428') : night ? hex('#ffd68e') : hex('#4a5878')); }
  yield;
  // lancet windows down the long wall
  for (const wx of WINX) for (let y = WINY - 1; y < WINY + 10; y++) for (let x = wx - 1; x < wx + 4; x++){ if (lancet(x, y, wx, WINY)) B.set(x, y, st === 0 ? (y < WINY + 2 ? hex('#3a3236') : hex('#241e22')) : night ? (y < WINY + 3 ? hex('#ffe6a8') : hex('#f0a860')) : (y < WINY + 2 ? hex('#a8c4e8') : hex('#3e4c70'))); else if (lancet(x - 1, y, wx, WINY) || lancet(x + 1, y, wx, WINY)) B.set(x, y, pick(HALLS.mid, night ? 3 : 1)); }
  yield;
  if (st === 3) for (const wx of WINX){ for (let x = wx - 2; x < wx + 5; x++){ B.set(x, WINY + 10, pick(WOOD, 2)); B.set(x, WINY + 11, pick(WOOD, 4)); }      // flower boxes
    for (let x = wx - 2; x < wx + 5; x++) if (hash(x, wx, 97) < .7) B.set(x, WINY + 9, hex(['#e85a6a', '#f0c050', '#b070d0', '#5a9a4a'][Math.floor(hash(x, wx, 98)*4)])); }
  if (st === 3) for (let x = 6; x <= 138; x += 4) if (Math.abs(x - TW[0]) > TR && Math.abs(x - TW[1]) > TR && (x < EN[0] - 2 || x > EN[1] + 1)){ const t = Math.ceil(roofTop(x)); B.set(x, t - 1, hex('#e8c060')); B.set(x, t - 2, hex('#b8903a')); }      // the ridge's gilt cresting
  if (st === 3) for (const lx of [60, 84]){ B.set(lx, 158, pick(IRON, 2)); for (let y = 159; y < 164; y++) for (let x = lx - 1; x <= lx + 1; x++) B.set(x, y, x === lx && y > 159 && y < 163 ? hex(night ? '#ffe2a0' : '#d8cca8') : pick(IRON, 3)); }      // the door's lanterns
  // the plinth, the hall's foot in shade
  for (let x = 0; x < SW; x++){ B.tint(x, G - 1, DARK, .45); B.tint(x, G - 2, DARK, .2); }
  yield;
  // the forecourt: pale flags to the walls; the low wall wings either side, a lamp on each inner end; hedges before them
  paintFlags(B, G, SH, (x, y) => { const [w, c] = light(x, y); return night ? [w, c*.8] : [w*.95, c]; }, HALLS, 1.25, 63);
  for (let x = 0; x < SW; x++) for (let y = G; y < G + 4; y++) B.tint(x, y, DARK, night ? .5 - (y - G)*.12 : .3 - (y - G)*.07);      // the hall's shade on the court
  const WT = 183, WB2 = 192, wingTop = x => st === 0 && x >= 108 ? WT + 1 + Math.round(5*fbm(x*.12, 4, 94, 2)) : WT, wing = (x, y) => y >= wingTop(x) && y < WB2 && (x < 36 || x >= 108);
  masonry(B, 0, WT, SW, WB2, wing, courses(4, 7, 0, WT, 71), light, HALLS, {gain: 1.15});
  for (let x = 0; x < SW; x++){ const t = wingTop(x); if (wing(x, t)){ B.set(x, t, pick(HALLS.warm, night ? 2 : 0)); B.set(x, t + 1, pick(HALLS.mid, night ? 3 : 1)); } }
  if (st === 0) for (let x = 84; x < 136; x++){ const h = Math.round(7*Math.sin(clamp((x - 84)/52, 0, 1)*Math.PI)*(.6 + .6*fbm(x*.2, 5, 96, 2)));      // the fallen stone at the hall's foot
    for (let y = G - h; y < G + 2; y++){ const n = fbm(x*.5, y*.5, 96, 2); B.set(x, y, pick(HALLS.mid, (y === G - h ? 1 : 3) + (n > .6 ? -1 : n < .38 ? 1 : 0) + (night ? 1 : 0))); } }
  const hedgeTop = x => Math.round(193 - 3*fbm(x*.3, 7, 81, 2) - (hash(x, 1, 9) < .2 ? 1 : 0));
  for (let x = 0; x < SW; x++){ if (x >= 30 && x < 114) continue; const t = hedgeTop(x); for (let y = t; y < 203 + Math.round(2*fbm(x*.2, 3, 4, 2)); y++){ const n = fbm(x*.4, y*.4, 82, 2); let i = (night ? 4 : 2) + (n > .6 ? -1 : n < .4 ? 1 : 0) + (y === t ? -1 : 0) + (y > 199 ? 1 : 0); B.set(x, y, pick(HEDGE, i)); } }
  if (st >= 1) for (const lx of [36, 107]){ for (let y = 166; y < WB2; y++) B.set(lx, y, pick(IRON, y < 170 ? 2 : 4)); for (let y = 160; y < 167; y++) for (let x = lx - 2; x <= lx + 2; x++) B.set(x, y, (x === lx - 2 || x === lx + 2 || y === 160 || y === 166) ? pick(IRON, 3) : night ? hex('#ffe2a0') : hex('#c8c0a8')); B.set(lx, 159, pick(IRON, 2)); }
  yield;
  // the guild's banners on the long wall and the towers
  yield;
  // the soft band behind the tagline
  for (let y = 92; y < 112; y++){ const a = .32*Math.sin((y - 92)/20*Math.PI); for (let x = 0; x < SW; x++) B.tint(x, y, night ? [6, 6, 16] : [30, 40, 70], a); }
  // the Unending far off behind the roof's west end, once it has risen in this save (R10)
  if (info.tower) unending(B, 12, 130, 42, night);
  return hallFrom(info, {base: B.canvas()}, {night, st});
}
export function hallFrom(info, L, data){ const night = !!data.night, st = data.st == null ? 2 : data.st, S = {ban: cloth(info.design || {div: 'plain', em: 'quill'}, info.cols || ['#1e2a5a', '#e8b04a'], 6, 14, 'hang'),
    people: realCompany(info, [53, 66, 79, 92], 196, () => night ? {lx: 1, night: true, rims: [{side: 1, col: '#9aaae0', col2: '#3a4270', below: 18}, {side: -1, col: '#ffb870', col2: '#8a4a36', below: 26}]} : {lx: -1})};
  return {id: 'hall', title: 'forge', tag: night ? '#b4c4ee' : '#fff4d8', band: [96, 210], parts: {L, data}, layers: [{c: L.base, live: 'all'}],
    live(which, g, t, dt, still){ const f = .5 + .5*(Math.sin(t*7.3)*.45 + Math.sin(t*12.1 + 1)*.25);
      if (night){ for (let k = 0; k < 6; k++){ const x = Math.floor(hash(k, 1, 98)*SW), y = Math.floor(hash(k, 2, 98)*RID); dot(g, x, y, '#fffbe8', Math.max(0, Math.sin(t*1.7 + k*2.1))); }
        if (st >= 1) for (const lx of [36, 107]){ flame(g, lx - 1, 165, 3, 4, t + lx, lx); halo(g, lx, 163, 12, '255,170,80', .14 + .06*f); }
        halo(g, 72, 168, 16, '255,160,70', .12 + .05*f); }
      else { for (let k = 0; k < 3; k++){ const x = ((t*6 + k*47) % 170) - 10, y = 60 + k*9 + Math.sin(t*2 + k)*2; dot(g, Math.round(x), Math.round(y), '#2a2a3a', 1); dot(g, Math.round(x) + 1, Math.round(y) - 1, '#2a2a3a', 1); dot(g, Math.round(x) - 1, Math.round(y) - 1, '#2a2a3a', 1); } }
      // chimney smoke
      const sx = st ? 128 : 98, sy = st ? RID - 2 : RID + 6; for (let k = 0; k < 5; k++){ const p = ((t*.35 + k/5) % 1), x = sx + p*6 + Math.sin(t + k)*1.2, y = sy - p*18; box(g, Math.round(x), Math.round(y), 2 + Math.round(p*2), 2, night ? '#6a6e8e' : '#e8e8f0', .35*(1 - p)); }
      // banners swaying a pixel
      for (const [bx, by] of [[15, 153], [124, 153], [TW[0] - 3, 138], [TW[1] - 3, 138]].slice(0, st === 0 ? 0 : st === 1 ? 2 : 4)){ const bw = S.ban.width, bh = S.ban.height; for (let y = 0; y < bh; y++){ const off = Math.round(Math.sin(t*1.6 - y*.35 + bx)*.6*(y/bh)); g.drawImage(S.ban, 0, y, bw, 1, bx + off, by + y, bw, 1); } }
      // the Company in the forecourt: their shadows, themselves breathing
      for (const p of S.people){ for (let k = 0; k < 4; k++) box(g, p.x + 6 + (night ? -k : k*2), p.y + 32 + k, 10, 1, '#0e0b16', .3 - k*.06); g.drawImage(p.img, p.x, p.y + (still ? 0 : Math.round(Math.sin(t*1.1 + p.x)*.4))); }
    }};
}

/* the Unending far off: a slender pale needle banded in gold every ten rows, its star lit at the tip, hazed by the air */
export function unending(B, x0, base, h, night, air = night ? [40, 46, 84] : [176, 196, 226]){
  for (let y = 0; y < h; y++){ const w = Math.max(1, Math.round(3.2 - y/16)), yy = base - y;
    for (let x = -w; x < w; x++){ const c = y % 10 === 9 ? [220, 190, 110] : x < 0 ? [222, 216, 232] : [176, 170, 200]; B.set(x0 + x, yy, mix(c, air, night ? .55 : .35)); } }
  for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) < 3) B.set(x0 + x, base - h - 2 + y, Math.abs(x) + Math.abs(y) < 2 ? [255, 246, 216] : [236, 200, 130]); }
