/* The start page's B and C (iq-m5-125; the user, 3 Nov, after the before and after shots of the start page: "i like these
   2", the lair as redrawn in iq-m5-123 and the night scene as it was on iq-m5-120). Two ways of drawing, one for each:
     C, the Lair Door, drawn by hand as pixel art (iq-m5-123; the user, 3 Nov, on the lair: "i thought we said to use back
       the previous hero art for this, and the background doesn't look very nice. looks cheaply 3D"): every surface is
       facets (rock plates, dressed blocks, flagstones), each one colour of a named ramp by the light at its middle, with
       a dark seam on its shadow side and a worn lit edge on its light side (view/startpix.js): a cliff of plated rock, a
       carved arch of dressed voussoirs with runes cut in them and a horned keystone, an iron portcullis over the dark,
       and in the dark a pair of eyes; three worn steps, flagstones to the screen's foot, braziers on tripods, chains on
       the rock, old bones; the Company on the top step seen from behind as the start page's first hero art (3523b84):
       dark figures rimmed by the runes' cold light and the braziers' warmth, one with a torch. Alive: the fires, sparks,
       the light breathing with them, the runes waking in turn, the eyes that blink and glance aside, mist, dust, a drip.
       Baked twice (the fires low and high), the two crossed by the flicker, so the light breathes without a gradient.
     B, the Founders' Table, modelled and lit by its own fires as iq-m5-088 built it (restored in iq-m5-125 from
       d838d29): built of solids in view/startray.js and lit only by what burns in it: the guild's hall, its coursed
       back wall, a chimney breast standing proud with its firebox, mantel and the guild's banner hung on it, shields on
       crossed spears, sconces, a beam overhead, the long table with tankards, a platter and candles, the bench, and the
       Company seated at the far side with the fire behind them, the game's own heroes with their real gear
       (view/startheroes.js through view/rig.js, the gear layers kept in the save's summary, view/startinfo.js): the
       hearth lights the room and throws their shadows forward over the table, the candles light their faces from below,
       the sconces glow at the sides, the planks run to the screen's foot; the fire, embers and candle flames move, the
       hearth's light breathes with them.
   Each is built a step at a time and kept in the start page's cache like A, so a launch paints it whole. View only. */
import { Buf, hex, mix, hash, vnoise, fbm, dot, box, flame, Parts, mistStrip, softLight } from './startkit.js';
import { facetField, lightAt, keyDir, stepOf, rampFor, pick, companyKinds, companyBack, silhouette, halo } from './startpix.js';
import { Scene, render, camera, mat } from './startray.js';
import { toneAt, clothRamp } from './bannerart.js';
import { SW, SH } from './startdawn.js';

const toCanvas = B => B.canvas();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FIRE_LO = .8, FIRE_HI = 1.14;
const FLICK = t => .5 + .5*(Math.sin(t*8.3)*.45 + Math.sin(t*13.1 + 1)*.25 + (vnoise(t*5, 0, 4) - .5)*.9);
const DARK = [14, 11, 22];
const companyOf = info => ((info.company && info.company.length) ? info.company : [{cls: 'paladin'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'berserker'}]).slice(0, 4).map(m => m.cls);

/* ================= C: the Lair Door ================= */
/* ramps, lightest first, seven steps: the rock by firelight, by the runes' cold light, and in the dark between */
const LR = {
  warm: ['#e6b98c', '#bf8a68', '#93644f', '#674646', '#45313d', '#2a202e', '#17121e'],
  mid: ['#a49aa6', '#80778a', '#5f586e', '#443f55', '#2f2b40', '#1f1c2d', '#13111d'],
  cold: ['#b0e6dc', '#78b2b2', '#4f8290', '#385c70', '#28405a', '#1b2a42', '#11182a']};
const IRON = ['#c8ccd8', '#9498ac', '#6c6f86', '#4c4e66', '#34354a', '#232436', '#161724'];
const MOSS = ['#8aa868', '#647e4c', '#47603c', '#33452e', '#232f22', '#171e18', '#0f1410'];
const BONE = ['#f0e8d4', '#cbbfa4', '#9e927c', '#6e665a', '#4a4440', '#2e2a2c', '#1c1a1e'];
const CX = 72, AY = 128, RI = 29, RO = 42, SILL = 196;      // the arch: its middle, the spring line, the radii; the threshold
const BRZ = [[21, 186], [123, 186]];                         // the braziers' bowls
const GROUND = 224;
const lairLights = () => [
  {x: BRZ[0][0], y: BRZ[0][1] - 4, r: 30, k: 1.25}, {x: BRZ[1][0], y: BRZ[1][1] - 4, r: 30, k: 1.25},
  {x: CX, y: 150, r: 40, k: .6, cold: true},                                               // the runes and what glows behind the bars
  {x: 70, y: 172, r: 16, k: .45},                                                          // the torch one of the Company holds
  {x: CX, y: 360, r: 64, k: .34}];                                                         // a fire behind us: the flagstones read to the foot (iq-m5-107)
const inOpen = (x, y) => y < SILL && (y >= AY ? x >= CX - RI && x <= CX + RI : Math.hypot(x + .5 - CX, y + .5 - AY) < RI + .5);
const REVEAL = 3;      // the depth of the arch's inner face, in pixels
const openEdge = (x, y) => Math.min(x - (CX - RI), CX + RI - x, y < AY ? RI - Math.hypot(x + .5 - CX, y + .5 - AY) : 99);
const inFrame = (x, y) => { if (y >= SILL) return false; if (y >= AY) return (x >= CX - RO + 1 && x < CX - RI) || (x > CX + RI && x <= CX + RO - 1); const r = Math.hypot(x + .5 - CX, y + .5 - AY); return r >= RI + .5 && r < RO + .5; };
const inKey = (x, y) => y >= 80 && y <= 104 && Math.abs(x + .5 - CX) <= 8 - (y - 80)*.12;
/* the arch's blocks: voussoirs by angle, the jambs in courses of nine with every other one split */
function blockOf(x, y){
  if (inKey(x, y)) return 'K';
  if (y < AY){ const a = Math.atan2(AY - y - .5, x + .5 - CX); return 'V' + Math.min(12, Math.floor(a/Math.PI*13)); }
  const side = x < CX ? 'L' : 'R', row = Math.floor((y - AY)/9), split = row % 2 ? (side === 'L' ? CX - RO + 6 : CX + RO - 7) : -1;
  return 'J' + side + row + (split > 0 && (side === 'L' ? x >= split : x <= split) ? 'b' : 'a'); }
/* steps: [y0, y1 (the tread's foot), y2 (the riser's foot), x0, x1] */
const STEPS = [[196, 201, 205, 34, 110], [205, 210, 214, 27, 117], [214, 219, 224, 20, 124]];
/* runes cut in the frame: one in each voussoir but the keystone's, seven down each jamb */
const RUNES = ['###|#..|##.|#..', '#.#|.#.|#.#|#.#', '###|.#.|.#.|###', '#..|##.|#.#|#..', '.#.|###|.#.|#.#', '##.|#.#|##.|#..', '#.#|###|#.#|..#', '.##|#..|.#.|##.'].map(r => r.split('|'));
const RUNE_AT = (() => { const L = [];
  for (let k = 0; k < 13; k++){ if (k === 6) continue; const a = (k + .5)/13*Math.PI, r = (RI + RO)/2 + .5; L.push({x: Math.round(CX + Math.cos(a)*r) - 1, y: Math.round(AY - Math.sin(a)*r) - 2, o: Math.abs(k - 6) + 7}); }
  for (let k = 0; k < 7; k++){ L.push({x: CX - RO + 5, y: AY + 3 + k*9, o: 6 - k}); L.push({x: CX + RI + 5, y: AY + 3 + k*9, o: 6 - k}); }
  return L.map((p, i) => Object.assign(p, {r: (i*5) % 8})); })();

function paintLair(B, F){
  const LT = lairLights(), RK = facetField(0, 0, SW, GROUND, 14, 10, 41, 5), FL = flags();
  const light = (x, y) => lightAt(LT, x, y, F);
  // the rock: each plate one colour by the light at its middle, tilted towards or away from the strongest light
  const plate = new Map();
  const plateOf = k => { let p = plate.get(k); if (p) return p; const [cx, cy] = RK.pts[k], [w, c] = light(cx, cy), d = keyDir(LT, cx, cy);
    const nx = hash(k, 3, 7)*1.6 - .8, ny = -.2 - hash(k, 4, 7)*.7, tilt = nx*d[0] + ny*d[1], mass = fbm(cx*.035, cy*.05, 12, 3);
    let i = stepOf((w + c)*(.75 + .5*Math.max(-.6, tilt))); if (mass > .62) i--; if (mass < .36) i++;
    const moss = cy > 150 && cy < GROUND && fbm(cx*.08, cy*.08, 19, 2) > .76 && (cx < 26 || cx > 118);
    p = {i: clamp(i, 0, 6), w, c, moss}; plate.set(k, p); return p; };
  for (let y = 0; y < GROUND; y++) for (let x = 0; x < SW; x++){
    const k = RK.at(x, y), p = plateOf(k); let i = p.i;
    const kr = RK.at(x + 1, y), kd = RK.at(x, y + 1), ku = RK.at(x, y - 1), kl = RK.at(x - 1, y);
    if ((kr !== k && kr >= 0) || (kd !== k && kd >= 0)) i += 2;                 // the crack on the plate's shadow side
    else if ((ku !== k && ku >= 0) || (kl !== k && kl >= 0)) i -= i < 5 ? 1 : 0;  // its worn edge towards the light
    else { const h = hash(x, y, 9); if (h < .06) i++; else if (h > .97) i--; }      // pits and grit: a step along the ramp, never a new colour
    const ramp = p.moss ? MOSS : rampFor(LR, p.w, p.c, x, y); B.set(x, y, pick(ramp, i)); }
  // the arch stands proud of the rock: a band of shade round it
  for (let y = 70; y < SILL + 2; y++) for (let x = 20; x < 125; x++){ if (inFrame(x, y) || inOpen(x, y) || inKey(x, y)) continue;
    let near = 9; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (inFrame(x + dx, y + dy) || inKey(x + dx, y + dy)) near = Math.min(near, Math.max(Math.abs(dx), Math.abs(dy)));
    if (near <= 2) B.tint(x, y, DARK, near === 1 ? .5 : .28); }
  // the frame: dressed blocks, one colour each, a mortar seam on the shadow side, a worn lit edge
  const blk = new Map(), inArch = (x, y) => inFrame(x, y) || inKey(x, y);
  for (let y = 78; y < SILL; y++) for (let x = CX - RO - 2; x <= CX + RO + 2; x++){ if (!inArch(x, y)) continue;
    const id = blockOf(x, y); let b = blk.get(id);
    if (!b){ let sx = 0, sy = 0, n = 0; for (let yy = y; yy < Math.min(SILL, y + 14); yy++) for (let xx = x - 8; xx < x + 8; xx++) if (inArch(xx, yy) && blockOf(xx, yy) === id){ sx += xx; sy += yy; n++; }
      const [w, c] = light(sx/n, sy/n); b = {i: clamp(stepOf((w + c)*1.05) - 1 + (hash(id.length, id.charCodeAt(id.length - 1), 5) < .3 ? 1 : 0), 0, 5), w, c}; blk.set(id, b); }
    let i = b.i; const same = (xx, yy) => inArch(xx, yy) && blockOf(xx, yy) === id;
    if (!same(x + 1, y) || !same(x, y + 1)) i += 2; else if (!same(x - 1, y) || !same(x, y - 1)) i--;
    else if (hash(x, y, 13) < .05) i++;
    if (id === 'K'){ const u = x - CX, v = y - 86;      // the keystone: a horned skull cut in it
      const skull = (Math.abs(u + .5) < 4 && v >= 0 && v < 7) || (Math.abs(u + .5) < 3 && v >= 7 && v < 9), eye = (u === -2 || u === 1) && (v === 3 || v === 4), horn = (v === -2 || v === -1) && (Math.abs(u + .5) === 5.5 || Math.abs(u + .5) === 4.5);
      if (eye) i = 6; else if (skull) i = Math.max(0, i - 1) + (v >= 7 && (u + 10) % 2 ? 2 : 0); else if (horn) i = Math.max(0, i - 2); }
    B.set(x, y, pick(rampFor(LR, b.w, b.c, x, y), clamp(i, 0, 6))); }
  for (const R of RUNE_AT){ const G = RUNES[R.r]; for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 3; xx++) if (G[yy][xx] === '#') B.set(R.x + xx, R.y + yy, pick(LR.cold, 6)); }
  // the dark behind: a passage going down, barely seen by the runes' light at its sides
  for (let y = AY - RI; y < SILL; y++) for (let x = CX - RI; x <= CX + RI; x++){ if (!inOpen(x, y)) continue;
    const edge = openEdge(x, y);
    if (edge < REVEAL){      // the arch's inner face going back into the rock, seen above the eye: the soffit and the jambs' reveals, in shade
      const [w, c] = light(x, y), a = Math.atan2(AY - y - .5, x + .5 - CX), seam = y < AY ? ((a/Math.PI*13) % 1) < .1 : ((y - AY) % 9) === 8;
      let i = stepOf((w + c)*.8) + 1 + Math.floor(edge) + (seam ? 2 : 0); B.set(x, y, pick(rampFor(LR, w, c, x, y), clamp(i, 1, 6))); continue; }
    let i = 6, ramp = LR.mid;
    if (y > 176 && ((y - 176) % 5 === 0) && Math.abs(x - CX) < 22 - (196 - y)*.3) i = 5;      // the first steps down, a line each
    const c = pick(ramp, i); B.set(x, y, i === 5 ? c : mix(c, [8, 7, 13], .45)); }
  // chains on the rock either side, hanging from rings
  for (const cx0 of [12, 132]){ const [w, c] = light(cx0, 120), i0 = clamp(stepOf((w + c)*1.4) - 1, 0, 4);
    B.set(cx0, 96, pick(IRON, i0)); B.set(cx0 - 1, 97, pick(IRON, i0 + 1)); B.set(cx0 + 1, 97, pick(IRON, i0 + 1));
    for (let y = 98; y < 146; y++){ const ph = (y - 98) % 4; if (ph === 0 || ph === 2){ B.set(cx0, y, pick(IRON, i0 + (ph ? 1 : 0))); B.set(cx0 + 1, y, DARK, .5); }
      else { B.set(cx0 - 1, y, pick(IRON, i0)); B.set(cx0 + 1, y, pick(IRON, i0 + 2)); } }
    for (let x = cx0 - 2; x <= cx0 + 2; x++) B.set(x, 146, pick(IRON, i0 + (x > cx0 ? 2 : 0))); B.set(cx0 - 2, 147, pick(IRON, i0 + 1)); B.set(cx0 + 2, 147, pick(IRON, i0 + 3)); }
  // the steps: treads lit from above, risers in shade, each course in blocks, the lip worn
  STEPS.forEach(([y0, y1, y2, x0, x1], s) => {
    for (let y = y0; y < y2; y++) for (let x = x0; x < x1; x++){
      const tread = y < y1, bw = 13 + (s % 2)*3, bx = Math.floor((x - x0 + (s % 2)*6)/bw), id = s*31 + bx, [w, c] = light(x0 + (bx + .5)*bw, (y0 + y2)/2);
      let i = stepOf((w + c)*(tread ? 1.3 : .75)) + (hash(id, s, 21) < .3 ? 1 : 0);
      if (y === y0) i = Math.max(0, i - 1);                              // the lip catches the light
      if (y === y1) i += 2;                                              // the shade under the lip
      if ((x - x0 + (s % 2)*6) % bw === 0) i += tread ? 1 : 2;           // the joints
      if (x === x0 || x === x1 - 1) i += 1;
      if (y === y0 && hash(x, s, 23) < .12) i += 2;                      // chips out of the lip
      else if (hash(x, y, 25) < .05) i++;
      B.set(x, y, pick(rampFor(LR, w, c, x, y), clamp(i, 0, 6))); } });
  // the flagstones to the screen's foot, rows growing towards us
  for (let y = GROUND; y < SH; y++) for (let x = 0; x < SW; x++){ const f = FL.at(x, y), [w, c] = light(f.cx, f.cy);
    let i = stepOf((w + c)*1.2) + f.v; if (y === f.y0 || x === f.x0) i += 2; else if (y === f.y0 + 1) i--; else if (hash(x, y, 31) < .05) i++;
    if (f.crack && Math.abs(x - f.x0 - (f.x1 - f.x0)*.5 - f.crack*(y - f.y0)) < .6 && y > f.y0 + 1) i += 2;
    const moss = (y === f.y0 || x === f.x0) && fbm(x*.1, y*.1, 33, 2) > .6;
    B.set(x, y, pick(moss ? MOSS : rampFor(LR, w, c, x, y), clamp(i, 0, 6))); }
  // the shade under the braziers' bowls
  for (const [bx] of BRZ) for (let y = 226; y < 232; y++) for (let x = bx - 8; x <= bx + 8; x++) if (((x - bx)/8)**2 + ((y - 228.5)/3)**2 < 1) B.tint(x, y, DARK, .45);
  // old bones by the steps
  for (const [bx, by, art] of [[28, 240, '.###.|#.#.#|#####|.#.#.'], [111, 236, '##....##|.######.']]){ const [w, c] = light(bx, by), i0 = clamp(stepOf((w + c)*1.4) - 1, 0, 4), rows = art.split('|');
    rows.forEach((row, yy) => [...row].forEach((ch, xx) => { if (ch === '#') B.set(bx + xx, by + yy, pick(BONE, i0 + (yy > 1 ? 1 : 0) + (xx > row.length/2 ? 1 : 0))); else if (rows.length > 2 && yy > 0 && yy < 3) B.set(bx + xx, by + yy, pick(BONE, 6)); }));
    for (let xx = -1; xx < rows[0].length + 1; xx++) B.tint(bx + xx, by + rows.length, DARK, .4); }
  // the braziers: iron bowls with glowing coals on three splayed legs
  for (const [bx, by] of BRZ){
    for (const [dx, fy] of [[-6, 228], [6, 228], [0, 230]]){ const n = fy - (by + 4); for (let k = 0; k <= n; k++) B.set(Math.round(bx + dx*k/n), by + 4 + k, pick(IRON, k < 3 ? 2 : 4)); B.set(bx + dx - 1, fy, pick(IRON, 4)); B.set(bx + dx + 1, fy, pick(IRON, 5)); }
    for (let y = by; y < by + 6; y++){ const hw = 8 - (y - by); for (let x = bx - hw; x <= bx + hw; x++){ let i = y === by ? 1 : 3; if (x === bx - hw && y > by) i = 2; if (x === bx + hw || y === by + 5) i = 5; B.set(x, y, pick(IRON, i)); } }
    for (let x = bx - 7; x <= bx + 7; x++) B.set(x, by - 1, hex(hash(x, by, 3) < .4 ? '#ffb03a' : hash(x, by, 4) < .5 ? '#c8402a' : '#6a1e1a')); }
}
/* flagstones: rows that grow towards the viewer, stones of varied width, now and then a crack */
function flags(){ const rows = []; let y = GROUND, h = 5; while (y < SH){ rows.push({y0: y, h}); y += h; h += 1; }
  const cells = rows.map((R, ri) => { const L = []; let x = -Math.round(hash(ri, 0, 41)*14); while (x < SW){ const w = Math.max(6, Math.round((12 + ri*2.6)*(.7 + .6*hash(ri, x, 43)))); L.push({x0: x, x1: x + w, y0: R.y0, cx: x + w/2, cy: R.y0 + R.h/2, v: hash(ri, x, 45) < .25 ? 1 : 0, crack: hash(ri, x, 47) < .12 ? (hash(ri, x, 48) - .5)*2 : 0}); x += w; } return L; });
  return {at(x, y){ let ri = rows.length - 1; for (let k = 0; k < rows.length; k++) if (y < rows[k].y0 + rows[k].h){ ri = k; break; } const L = cells[ri]; for (const f of L) if (x < f.x1) return f; return L[L.length - 1]; }}; }
/* the portcullis over the dark: bars in iron, lit by what is in front of them */
function paintBars(B){ const LT = lairLights(), bars = [], cross = [114, 142, 170]; for (let k = 0; k < 8; k++) bars.push(46 + 7*k);
  for (let y = AY - RI; y < SILL; y++) for (let x = CX - RI; x <= CX + RI; x++){ if (!inOpen(x, y)) continue;
    if (openEdge(x, y) < REVEAL) continue;      // the portcullis sits in the arch's depth, behind its inner face
    const bar = bars.find(b => x === b || x === b + 1), cr = cross.find(cy => y === cy || y === cy + 1); if (bar === undefined && cr === undefined) continue;
    const [w, c] = lightAt(LT, x, y, 1), base = clamp(stepOf((w + c)*1.5), 1, 5);
    let i = base + (bar !== undefined ? (x === bar ? 0 : 2) : (y === cr ? 0 : 2)); if (bar !== undefined && cr !== undefined) i = base - 1;      // a rivet where they cross
    B.set(x, y, pick(IRON, clamp(i, 0, 6))); if (hash(x, y, 51) < .08) B.tint(x, y, [120, 60, 40], .35); }
  for (const b of bars) B.set(b + 2, SILL, DARK, .45);      // the bars' shade on the threshold
}
export function* buildLair(info){
  const lo = new Buf(SW, SH); paintLair(lo, FIRE_LO); yield;
  const hi = new Buf(SW, SH); paintLair(hi, FIRE_HI); yield;
  const bars = new Buf(SW, SH); paintBars(bars); yield;
  return lairFrom(info, {dim: toCanvas(lo), lit: toCanvas(hi), bars: toCanvas(bars)}, {v: 123});
}
export const LAIR_LAYERS = ['dim', 'lit', 'bars'];
export function lairFrom(info, L, data){
  const kinds = companyKinds(info), xs = [[44, 58, 72, 86], [50, 65, 80], [57, 73], [65]][4 - kinds.length] || [44, 58, 72, 86], feet = [200, 201, 200, 199];
  const people = kinds.map((k, i) => { const M = companyBack(k), out = (xs[i] + 7) < CX ? -1 : 1;
    return {img: silhouette(M, {body: '#1c1622', foot: '#141019', split: 17, top: '#7ae6d6', topBelow: 15, rims: [{side: out, col: '#e8995a', col2: '#8a4a36', below: 22}]}), x: xs[i], y: feet[i] - 26, ph: i*1.7, k}; });
  const torch = people[1] || people[0];
  const mistA = mistStrip(260, 26, 51, '#9ad8d0', 1.6), mistB = mistStrip(260, 20, 63, '#c8e8e4', 1.6), sparks = new Parts(40), motes = new Parts(30), drips = new Parts(4);
  const blink = t => { const k = t % 5.3; return k < .14 || (k > 2.6 && k < 2.7 && Math.floor(t/5.3) % 3 === 0); };
  return {id: 'lair', title: 'forge', tag: '#a8e0d8', band: [80, 224], parts: {L, data},
    layers: [{c: L.dim, live: 'deep'}, {c: L.bars, live: 'front'}],
    live(which, g, t, dt, still){
      const f = still ? .6 : FLICK(t), wave = k => still ? .55 : Math.max(0, Math.sin(t*1.5 - k*.5));
      if (which === 'deep'){
        g.globalAlpha = clamp(.15 + .8*f, 0, 1); g.drawImage(L.lit, 0, 0); g.globalAlpha = 1;
        // the eyes in the dark: a slow glow, a blink, a glance aside now and then
        const look = still ? 0 : (Math.floor(t/7) % 4 === 2 ? 1 : 0), ey = 150, glow = still ? .8 : .65 + .35*Math.sin(t*1.3);
        for (const ex of [62 + look, 77 + look]){
          if (!still && blink(t)){ for (let x = 0; x < 4; x++) dot(g, ex + x, ey + 1, '#8a2a1e'); continue; }
          halo(g, ex + 1.5, ey + .5, 4, '255,110,40', .35*glow);
          const row0 = ['#c8402a', '#ffb03a', '#ffb03a', '#c8402a'], row1 = ['#8a2a1e', '#f0702a', '#f0702a', '#8a2a1e'];
          for (let x = 0; x < 4; x++){ dot(g, ex + x, ey, row0[x]); dot(g, ex + x, ey + 1, row1[x]); }
          dot(g, ex + 1 + look, ey, '#fff2a8', glow); dot(g, ex + 1 + look, ey + 1, '#3a0c0c'); }
        // cold mist drifting low in the passage
        const ma = still ? 40 : (t*2) % 260; g.save(); g.beginPath(); g.rect(CX - RI, AY - RI, RI*2 + 1, SILL - AY + RI); g.clip(); g.globalAlpha = .3; g.drawImage(mistB, -Math.round(ma), SILL - 18); g.drawImage(mistB, 260 - Math.round(ma), SILL - 18); g.restore(); g.globalAlpha = 1;
        return; }
      // the runes waking in turn
      for (const R of RUNE_AT){ const v = clamp(.2 + wave(R.o)*.85, 0, 1); if (v < .3) continue; const col = v > .85 ? '#e8fff8' : v > .6 ? '#9af2e0' : '#4ad0c0', G = RUNES[R.r];
        for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 3; xx++) if (G[yy][xx] === '#') dot(g, R.x + xx, R.y + yy, col); if (v > .7) halo(g, R.x + 1, R.y + 1.5, 4, '70,220,200', .18*v); }
      // the braziers: their fire, a small stepped halo, sparks
      for (const [bx, by] of BRZ){ flame(g, bx - 3, by - 1, 7, 12, still ? bx : t + bx*.1, bx); flame(g, bx + 2, by - 1, 8, 15, still ? bx + 3 : t*1.1 + bx, bx + 1); flame(g, bx + 5, by - 1, 5, 9, still ? bx + 5 : t*.9 + 2, bx + 2);
        halo(g, bx, by - 6, 11, '255,150,70', .16 + .1*f);
        if (!still && Math.random() < dt*7) sparks.spawn({x: bx + (Math.random() - .5)*8, y: by - 10, vx: (Math.random() - .5)*5, vy: -9 - Math.random()*9, life: .9 + Math.random()*1.1}); }
      sparks.step(still ? 0 : dt, q => { q.vx += Math.sin(q.age*5 + q.y)*dt*6; }); for (const q of sparks.p) dot(g, q.x, q.y, q.age < .4 ? '#fff2a8' : q.age < .8 ? '#ffb03a' : '#c8402a', 1 - q.age/q.life);
      // the Company on the top step: their shade down the steps towards us, then themselves; a torch held high
      for (const p of people){ for (let k = 0; k < 7; k++) box(g, p.x + 3 + (p.x + 7 - CX)*.08*k, p.y + 26 + k, 8 - (k > 4 ? 1 : 0), 1, '#0e0b16', .34 - k*.04);
        const bob = still ? 0 : Math.round(Math.sin(t*1.1 + p.ph)*.5); g.drawImage(p.img, p.x, p.y + bob); }
      if (torch){ const tx = torch.x + 12, ty = torch.y - 6; box(g, tx, ty, 1, 12, '#6c4c2c'); box(g, tx, ty, 1, 1, '#2a1a12'); flame(g, tx + .5, ty, 4, 7, still ? 2 : t*1.3, 9); halo(g, tx, ty - 3, 6, '255,160,80', .2 + .1*f); }
      // mist on the stones, dust in the light, a drip now and then beside the arch
      const ma = still ? 30 : (t*3) % 260, mb = still ? 90 : (t*5.5) % 260;
      g.globalAlpha = .34; g.drawImage(mistA, -Math.round(ma), GROUND - 10); g.drawImage(mistA, 260 - Math.round(ma), GROUND - 10);
      g.globalAlpha = .22; g.drawImage(mistB, Math.round(mb) - 260, GROUND + 14); g.drawImage(mistB, Math.round(mb), GROUND + 14); g.globalAlpha = 1;
      if (!still && Math.random() < dt*5) motes.spawn({x: 20 + Math.random()*104, y: 120 + Math.random()*90, vx: (Math.random() - .5)*2, vy: -1 - Math.random()*2, life: 3 + Math.random()*3});
      motes.step(still ? 0 : dt); for (const q of motes.p) dot(g, q.x, q.y, Math.abs(q.x - CX) < 30 ? '#b4f6e8' : '#ffd8a0', Math.sin(q.age/q.life*Math.PI)*.7);
      if (!still && Math.random() < dt*.35) drips.spawn({x: CX + (Math.random() < .5 ? -1 : 1)*(RO + 2 + Math.random()*8), y: 112, vy: 0, life: 1.6});
      drips.step(still ? 0 : dt, (q, d) => { q.vy += 90*d; }); for (const q of drips.p) if (q.y < SILL) dot(g, q.x, q.y, '#9ad8d0', .8);
    }};
}


/* ================= B: the Founders' Table (iq-m5-088, restored in iq-m5-125) ================= */
export function* buildNight(info){
  const cols = info.cols || ['#1e2a5a', '#e8b04a'], design = info.design || {div: 'plain', em: 'quill'}, cam = camera(72, 215, 1.2), S = new Scene(), ramps = cols.map(clothRamp);      // (the heroes drawn a pixel to the scene's pixel, as in the game: one pixel size on the page, view/startheroes.js)
  const stone = mat.stone([150, 138, 128], {ch: 5, len: 9, s: 3}), HX = 14;      // HX: the hearth's middle (the camera's slant puts it in the middle of the screen)
  // the room: the floor, the back wall, a beam overhead (none of them can shade anything in front of them)
  S.box(-260, 260, -320, 46, -4, 0, mat.planks([150, 104, 66], {w: 4.5}), {noShadow: true});
  S.box(-260, 260, 40, 46, 0, 400, stone, {noShadow: true});
  S.box(-200, 200, 30, 36, 112, 120, mat.planks([110, 76, 48], {w: 3}), {noShadow: true});
  // the chimney breast standing proud of the wall, its firebox, the hearth stone and the mantel
  const brM = mat.stone([168, 156, 144], {ch: 4, len: 7, s: 7});
  S.box(HX - 24, HX - 12, 28, 40, 0, 34, brM); S.box(HX + 12, HX + 24, 28, 40, 0, 34, brM);
  const banner = (p) => { const W = 20, H = 34, u = Math.floor(p[0] - HX + 10), v = Math.floor(98 - p[2]); if (u < 0 || u >= W || v < 0 || v >= H) return {c: [160, 150, 140]};
    const t = toneAt(design, u, v, W, H, {top: .38}), fold = Math.sin(u*.9)*.5 + .5, c = hex(ramps[t][fold > .66 ? 0 : fold < .33 ? 2 : 1]); return {c, spec: .06, pow: 10}; };
  S.box(HX - 24, HX + 24, 28, 40, 34, 112, (p, n) => (n[1] < -.5 && Math.abs(p[0] - HX) < 10 && p[2] > 64 && p[2] < 98) ? banner(p) : brM(p, n));
  S.box(HX - 12, HX + 12, 36, 40, 0, 30, mat.stone([70, 60, 56], {ch: 4, len: 6}), {noShadow: true});      // the firebox's back, sooted
  S.box(HX - 28, HX + 28, 20, 28, 0, 2, mat.stone([136, 128, 120], {ch: 2, len: 10}), {noShadow: true});
  S.box(HX - 29, HX + 29, 25, 31, 34, 37, mat.planks([126, 88, 54], {w: 2}));
  S.box(HX - 10, HX + 10, 31, 34, 1, 4, mat.plain([60, 40, 30]), {noShadow: true});      // the logs
  for (const x of [HX - 25, HX + 25]) S.cyl(x, 28, 1, 37, 41, mat.plain([236, 226, 206], {spec: .2}));      // candles on the mantel
  // shields on the wall, each standing off it a little (their shadows on the stone)
  for (const [x, c] of [[-26, [150, 40, 46]], [58, [120, 130, 150]]]){ S.ell(x, 38.5, 80, 8, 1.5, 8, (p) => ({c: Math.hypot(p[0] - x, p[2] - 80) < 2 ? [214, 170, 70] : Math.hypot(p[0] - x, p[2] - 80) > 6.8 ? [200, 160, 70] : c, spec: .5, pow: 30}));
    S.box(x - .6, x + .6, 37, 39, 60, 102, mat.plain([110, 78, 48])); }
  // sconces on the wall, their flames live
  for (const x of [-34, 70]) S.box(x - 1.2, x + 1.2, 37, 40, 62, 66, mat.metal([90, 84, 80]));
  // the long table before the Company, its bench behind them, what is on the table
  const oak = mat.planks([142, 98, 60], {w: 3.5, spec: .2}), n0 = S.prims.length;
  S.box(-62, 62, -42, -22, 22, 25, oak);
  for (const [x, y] of [[-58, -40], [58, -40], [-58, -24], [58, -24]]) S.box(x - 1.5, x + 1.5, y - 1.5, y + 1.5, 0, 22, mat.plain([96, 64, 40]));
  S.box(-62, 62, -10, -4, 12, 14, oak); S.box(-60, -57, -9, -5, 0, 12, mat.plain([96, 64, 40])); S.box(57, 60, -9, -5, 0, 12, mat.plain([96, 64, 40]));
  for (const [x, y] of [[-47, -33], [-23, -34], [17, -33], [41, -34]]) S.cyl(x, y, 1.5, 25, 29, mat.metal([170, 170, 178], {spec: .9, pow: 50}));      // tankards
  S.ell(1, -36, 25.3, 6, 3.6, .6, mat.metal([200, 196, 188], {spec: .8, pow: 40})); S.ell(0, -36, 26.2, 2.6, 1.8, 1.2, mat.plain([150, 96, 54], {spec: .2}));      // a platter and a loaf
  for (const x of [-36, 28]) S.cyl(x, -30, .8, 25, 31, mat.plain([238, 230, 214], {spec: .2}));      // candles on the table
  const FRONT = new Set(S.prims.slice(n0).filter(p => p.lo[1] < -20));      // the table, its legs and what is on it: drawn over the Company
  // the Company behind the table, the fire behind and between them: the game's own heroes, drawn live (view/startheroes.js);
  // here only their shapes, unseen, so the hearth throws their shadows on the wall and over the table
  const C = companyOf(info), xs = [[-38, -22, 9, 25], [-32, -16, 14], [-24, 11], [-24]][4 - C.length] || [-38, -22, 9, 25];      // (the fire seen between them)
  xs.slice(0, C.length).forEach(x => S.ell(x, -15, 13, 5, 4, 12, mat.plain([0, 0, 0]), {noHit: true}));
  // the lights: the hearth (it breathes live), the candles, the sconces, a caster's stone
  S.light(HX, 32, 9, [760, 420, 180], 84, {size: 3}); for (const x of [-36, 28]) S.light(x, -30, 32.5, [170, 120, 70], 22, {size: .5});
  for (const x of [-34, 70]) S.light(x, 35, 68, [150, 96, 50], 40, {size: .8}); for (const x of [HX - 25, HX + 25]) S.light(x, 28, 42, [70, 50, 30], 16, {size: .4});
  S.light(-40, -96, 30, [230, 140, 64], 78, {size: 3}); S.light(96, -100, 26, [150, 96, 52], 60, {size: 3});      // the hall's other fires behind us (a brazier, a sconce): the floor lit to the screen's foot (iq-m5-107)
  const G = render(S, cam, SW, SH, {amb: [26, 21, 30], soft: 3, bands: 12}); let r; while (!(r = G.next()).done) yield; const {B, ID} = r.value;
  const GF = render(S, cam, SW, SH, {amb: [26, 21, 30], soft: 3, bands: 12, only: FRONT}); while (!(r = GF.next()).done) yield; const front = r.value.B;
  // the smoke under the rafters
  for (let y = 0; y < 120; y++) for (let x = 0; x < SW; x++){ const a = (1 - y/120)*.3*(.6 + .8*vnoise(x*.05, y*.08, 8)); if (a > .03) B.set(x, y, [30, 22, 26], a); }
  yield;
  const data = {fire: cam.P(HX, 32, 3), candles: [-36, 28].map(x => cam.P(x, -30, 31)).concat([HX - 25, HX + 25].map(x => cam.P(x, 28, 41))), sconces: [-34, 70].map(x => cam.P(x, 38, 67)),
    heroes: xs.slice(0, C.length).map(x => cam.P(x, -16, 15))};      // (seated on the bench: the table hides them from the chest down)
  return nightFrom(info, {room: toCanvas(B), front: toCanvas(front)}, data);
}
export const NIGHT_LAYERS = ['room', 'front'];
const SIL = new Map();
export function nightFrom(info, L, data){
  const embers = new Parts(70), flick = t => .78 + .22*(Math.sin(t*9.1)*.4 + Math.sin(t*14.3 + 1)*.3 + vnoise(t*6, 0, 4)*.6);
  return {id: 'night', title: 'forge', tag: '#d8b498', band: [60, 214], flick, parts: {L, data},
    layers: [{c: L.room, live: 'room'}, {c: null, live: 'heroes'}, {c: L.front, live: 'front'}],
    live(which, g, t, dt, still, now){ const f = still ? 1 : flick(t), [fx, fy] = data.fire, I = now || info;
      if (which === 'heroes'){ const pose = globalThis.__IQ_NIGHTPOSE || 'back', kinds = companyKinds(I).slice(0, 4);      // the Company as C's dark, rim-lit shapes (iq-m5-394)
        kinds.forEach((k, i) => { const p = data.heroes[i]; if (!p) return; const out = p[0] < fx ? -1 : 1, c = SIL.get(pose + k + out) || SIL.set(pose + k + out, silhouette(companyBack(k), pose === 'face'
            ? {body: '#2a1e22', foot: '#1e161a', split: 17, top: '#c87a4a', topBelow: 12, rims: [{side: -out, col: '#e8995a', col2: '#8a4a36', below: 20}]}
            : {body: '#1c1622', foot: '#141019', split: 17, top: '#e8b070', topBelow: 15, rims: [{side: -out, col: '#ffb068', col2: '#8a4a36', below: 22}, {side: out, col: '#6a3a32', below: 14}]})).get(pose + k + out);
          const y = p[1] - 22 + (still ? 0 : Math.round(Math.sin(t*.9 + i*1.7)*.4));
          const K = 1.5; g.save(); g.translate(p[0], y + 26); g.scale((pose === 'side' ? -out*.7 : 1)*K, K); g.drawImage(c, -7, -26); g.restore(); });      // (at the old seated heroes' height)
        return; }
      if (which === 'front'){ for (const [x, y] of data.candles.slice(0, 2)){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y - 1, '#fff2a8'); dot(g, x + (k ? 0 : 1), y - 2, '#ffb03a'); softLight(g, x + .5, y - 1, 7, '255,180,90', .16); } return; }
      softLight(g, fx, fy - 10, 46, '255,140,60', .14*f, .85);      // the hearth's light breathing over the room
      flame(g, fx - 5, fy + 2, 7, 15, still ? 1 : t, 1); flame(g, fx + 1, fy + 3, 9, 20, still ? 4 : t + 3, 2); flame(g, fx + 6, fy + 2, 7, 13, still ? 8 : t + 7, 3);
      if (!still && Math.random() < dt*16) embers.spawn({x: fx - 8 + Math.random()*16, y: fy - 6, vx: (Math.random() - .5)*4, vy: -10 - Math.random()*14, life: 1.5 + Math.random()*2.5, s: Math.random()*6});
      embers.step(still ? 0 : dt, q => { q.vx += Math.sin(q.age*3 + q.s)*dt*8; });
      for (const q of embers.p){ const a = 1 - q.age/q.life; dot(g, q.x, q.y, a > .6 ? '#ffe27a' : a > .3 ? '#ffb03a' : '#c8402a', Math.min(1, a*1.4)); }
      for (const [x, y] of data.candles.slice(2).concat(data.sconces)){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y - 1, '#fff2a8'); dot(g, x + (k ? 0 : 1), y - 2, '#ffb03a'); softLight(g, x + .5, y - 1, 6, '255,180,90', .14); }
    }};
}

