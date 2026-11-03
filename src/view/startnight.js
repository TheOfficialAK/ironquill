/* The start page's B and C, drawn by hand as pixel art (iq-m5-123; the user, 3 Nov, on the lair: "i thought we said to use
   back the previous hero art for this, and the background doesn't look very nice. looks cheaply 3D"). The ray-cast
   solids of iq-m5-088 (view/startray.js, smooth falloffs, soft blurred shadows) are gone: every surface here is facets
   (rock plates, dressed blocks, flagstones, boards), each one colour of a named ramp by the light at its middle, with a
   dark seam on its shadow side and a worn lit edge on its light side (view/startpix.js). The people are the start
   page's first hero art, the one the user liked (3523b84): dark figures caught by the light at their edges.
     C, the Lair Door: a cliff of plated rock, a carved arch of dressed voussoirs with runes cut in them and a horned
       keystone, an iron portcullis over the dark, and in the dark a pair of eyes; three worn steps, flagstones to the
       screen's foot, braziers on tripods, chains on the rock, old bones; the Company on the top step seen from behind,
       rimmed by the runes' cold light and the braziers' warmth, one with a torch. Alive: the fires, sparks, the light
       breathing with them, the runes waking in turn, the eyes that blink and glance aside, mist on the stones, dust, a drip.
     B, the Founders' Table: the hall at night, coursed stone and timber posts, the chimney breast standing proud with
       its quoins, the fire in its arched mouth, the guild's banner over the mantel, shields and spears, sconces; the
       Company seated at the long table with the fire behind and between them, their shadows thrown over the table, the
       boards running to the screen's foot. Alive: the fire, embers, candles, the banner stirring, the light breathing.
   Each is baked twice (the fires low and high) and the two are crossed by the flicker, so the light breathes without a
   gradient; kept in the start page's cache like A. Nothing solid moves. View only. */
import { Buf, hex, mix, hash, vnoise, fbm, dot, box, flame, Parts, mistStrip, css } from './startkit.js';
import { facetField, lightAt, keyDir, stepOf, rampFor, pick, companyKinds, founder, companyBack, silhouette, halo } from './startpix.js';
import { toneAt, clothRamp } from './bannerart.js';
import { SW, SH } from './startdawn.js';

const toCanvas = B => B.canvas();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const FIRE_LO = .8, FIRE_HI = 1.14;
const FLICK = t => .5 + .5*(Math.sin(t*8.3)*.45 + Math.sin(t*13.1 + 1)*.25 + (vnoise(t*5, 0, 4) - .5)*.9);
const DARK = [14, 11, 22];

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

/* ================= B: the Founders' Table ================= */
const NR = ['#f0c48e', '#cf966a', '#a26c50', '#764c40', '#503338', '#33222c', '#1c141d'];
const WOOD = ['#e8b070', '#c08650', '#946038', '#6a422a', '#482c20', '#2e1c18', '#1c1012'];
const PEWTER = ['#e8e8ec', '#b8b8c4', '#8a8a9a', '#626274', '#44445a', '#2c2c3e', '#1a1a28'];
const GILT = ['#fff2a8', '#f2d266', '#d8a83a', '#a87a24', '#6e4c14', '#4a3010', '#2e1c0a'];
const HX = 72, FLOOR = 204, MOUTH = [56, 88, 162], TOP = [214, 224], LEGS = 248;      // the hearth's middle; the floor line; the fire's mouth (x0, x1, its arch's spring); the table
const nightLights = () => [
  {x: HX, y: 192, r: 44, k: 1.45},                                        // the hearth
  {x: 38, y: 206, r: 14, k: .35}, {x: 106, y: 206, r: 14, k: .35},        // candles on the table
  {x: 11, y: 108, r: 18, k: .5}, {x: 133, y: 108, r: 18, k: .5},         // sconces on the posts
  {x: 47, y: 144, r: 10, k: .25}, {x: 97, y: 144, r: 10, k: .25},         // candles on the mantel
  {x: HX, y: 390, r: 74, k: .34}];                                        // the hall's other fires behind us: the boards read to the foot (iq-m5-107)
const SEATS = [[4, 168], [27, 167], [87, 167], [110, 168]];               // the founders' places (left x, top y): the fire seen between them
const inMouth = (x, y) => y < FLOOR && (y >= MOUTH[2] ? x >= MOUTH[0] && x <= MOUTH[1] : Math.hypot(x + .5 - HX, y + .5 - MOUTH[2]) < (MOUTH[1] - MOUTH[0])/2 + .5);
function paintNight(B, F){
  const LT = nightLights(), W = (x, y) => lightAt(LT, x, y, F);
  // the back wall: coursed stone, each block one colour by the light at its middle
  // (courses of rough-dressed stone: rows of 5 to 8, blocks of 9 to 18 wide, each its own shade)
  const rowOf = [], rows = []; for (let y = 0, r = 0; y < FLOOR; r++){ const h = 5 + Math.floor(hash(r, 0, 60)*4); rows.push({y0: y, h}); for (let k = 0; k < h; k++) rowOf.push(r); y += h; }
  const cuts = rows.map((R, r) => { const L = []; let x = -Math.floor(hash(r, 1, 61)*12); while (x < SW){ L.push(x); x += 9 + Math.floor(hash(r, x, 62)*10); } L.push(x); return L; });
  for (let y = 0; y < FLOOR; y++){ const row = rowOf[y], R = rows[row], C = cuts[row];
    for (let x = 0; x < SW; x++){ let b = 0; while (C[b + 1] <= x) b++; const x0 = C[b], x1 = C[b + 1], cx = (x0 + x1)/2, [w, c] = W(cx, R.y0 + R.h/2);
      let i = stepOf((w + c)*1.05) + (hash(row, b, 63) < .3 ? 1 : hash(row, b, 63) > .9 ? -1 : 0);
      if (y === R.y0 + R.h - 1 || x === x1 - 1) i += 2; else if (y === R.y0 || x === x0) i -= i < 5 ? 1 : 0; else if (hash(x, y, 64) < .05) i++;
      if (y < 40) i += Math.ceil((40 - y)/14);                                          // up into the dark and the smoke under the roof
      B.set(x, y, pick(NR, clamp(i, 0, 6))); } }
  // the beam across and the timber posts at the sides
  for (let y = 30; y < 37; y++) for (let x = 0; x < SW; x++){ const [w] = W(x, 34); let i = stepOf(w*1.1) + (y === 30 ? -1 : y >= 35 ? 2 : 0); if ((x*7 + y*3) % 23 === 0) i++; B.set(x, y, pick(WOOD, clamp(i, 0, 6))); }
  for (let x = 0; x < SW; x++) B.set(x, 37, DARK, .5);
  for (const [x0, x1] of [[6, 12], [132, 138]]) for (let y = 37; y < FLOOR; y++) for (let x = x0; x <= x1; x++){ const [w] = W(x, y); let i = stepOf(w*1.2) + (x === x0 ? -1 : x === x1 ? 2 : 0); if ((y + x*5) % 11 === 0) i++; B.set(x, y, pick(WOOD, clamp(i, 0, 6))); }
  // the chimney breast standing proud: a shade on the wall beside it, quoins at its corners, its face in paler blocks
  for (let y = 40; y < FLOOR; y++) for (const x of [39, 40, 41, 103, 104, 105]) B.tint(x, y, DARK, (x === 41 || x === 103) ? .55 : .3);
  for (let y = 40; y < FLOOR; y++){ const row = Math.floor((y - 40)/5), off = row % 2 ? 4 : 0;
    for (let x = 42; x <= 102; x++){ if (inMouth(x, y)) continue; const quoin = (x < 47 || x > 97) && row % 2 === 0, bx = quoin ? (x < 72 ? -1 : -2) : Math.floor((x - 42 + off)/9), cx = quoin ? (x < 72 ? 44 : 100) : 42 + bx*9 - off + 4.5, [w, c] = W(cx, y);
      let i = stepOf((w + c)*1.25) - (quoin ? 1 : 0) + (hash(row, bx, 66) < .25 ? 1 : 0);
      if ((y - 40) % 5 === 4 || (!quoin && (x - 42 + off) % 9 === 8) || x === 102) i += 2; else if ((y - 40) % 5 === 0 || x === 42 || (!quoin && (x - 42 + off) % 9 === 0)) i -= i < 5 ? 1 : 0;
      else if (hash(x, y, 67) < .05) i++;
      if (y > 140 && y < 162 && Math.abs(x - HX) < 20) i += 1;                          // soot over the fire's mouth
      B.set(x, y, pick(NR, clamp(i, 0, 6))); } }
  // the fire's mouth: its voussoirs, the sooted back glowing nearest the fire, the firedogs and the logs (the fire itself is live)
  const R0 = (MOUTH[1] - MOUTH[0])/2 + .5;
  for (let y = MOUTH[2] - 22; y < FLOOR; y++) for (let x = MOUTH[0] - 5; x <= MOUTH[1] + 5; x++){ const r = Math.hypot(x + .5 - HX, y + .5 - MOUTH[2]);
    if (inMouth(x, y)){ const d = FLOOR - y; let i = (d < 6 ? 2 : d < 14 ? 3 : d < 24 ? 4 : 5) + (Math.abs(x - HX) > 12 ? 1 : 0); if (hash(x, y, 71) < .1) i++; B.set(x, y, pick(NR, clamp(i, 0, 6))); }
    else if (y < MOUTH[2] && r >= R0 && r < R0 + 4){ const a = Math.atan2(MOUTH[2] - y, x + .5 - HX), q = a/Math.PI*7; let i = 1 + (Math.floor(q) % 2); if ((q % 1) < .12 || r > R0 + 3) i += 2; B.set(x, y, pick(NR, i)); }
    else if (y >= MOUTH[2] && (x === MOUTH[0] - 1 || x === MOUTH[1] + 1)) B.set(x, y, pick(NR, 4)); }
  for (const fx of [60, 84]){ for (let y = 194; y < FLOOR; y++) B.set(fx, y, pick(PEWTER, 4)); B.set(fx, 193, pick(PEWTER, 2)); B.set(fx - 1, FLOOR - 1, pick(PEWTER, 5)); B.set(fx + 1, FLOOR - 1, pick(PEWTER, 5)); }
  for (let x = 61; x < 84; x++){ B.set(x, 199, pick(WOOD, 3)); B.set(x, 200, pick(WOOD, 4)); if (x > 64 && x < 81){ B.set(x, 197, pick(WOOD, x % 5 ? 3 : 2)); B.set(x, 198, hex(x % 3 ? '#c8402a' : '#ffb03a')); } }
  // the hearth stone and the mantel on its corbels
  for (let x = 38; x <= 106; x++){ B.set(x, FLOOR, pick(NR, 1)); B.set(x, FLOOR + 1, pick(NR, 3)); B.set(x, FLOOR + 2, DARK, .5); }
  for (let y = 148; y < 153; y++) for (let x = 38; x <= 106; x++){ const [w] = W(x, y); let i = stepOf(w*1.3) + (y === 148 ? -1 : y === 152 ? 2 : 0); if (x === 38 || x === 106) i++; if ((x*5) % 17 === 0 && y > 148) i++; B.set(x, y, pick(WOOD, clamp(i, 0, 6))); }
  for (let x = 38; x <= 106; x++) B.set(x, 153, DARK, .45);
  for (const cx of [45, 99]) for (let y = 153; y < 159; y++){ const hw = Math.max(0, 2 - (y - 153)*.4); for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) B.set(x, y, pick(NR, x > cx ? 3 : 2)); }
  // on the mantel: a jug, a pewter plate stood up, candlesticks (their flames are live)
  for (let y = 139; y < 148; y++) for (let x = 55; x < 61; x++){ const r = Math.hypot((x - 57.5)/3, (y - 144)/4); if (r < 1 || (y < 141 && x > 56 && x < 59)) B.set(x, y, hex(x < 57 ? '#c03a44' : x < 59 ? '#86202e' : '#55121c')); }
  for (let y = 138; y < 148; y++) for (let x = 84; x < 94; x++){ const r = Math.hypot(x - 88.5, y - 143); if (r < 4.6) B.set(x, y, pick(PEWTER, r > 3.6 ? 3 : x < 88 ? 1 : 2)); }
  for (const cx of [47, 97]){ for (let y = 142; y < 148; y++) B.set(cx, y, hex(y < 144 ? '#ece6d8' : '#c8bea8')); B.set(cx - 1, 147, pick(PEWTER, 3)); B.set(cx + 1, 147, pick(PEWTER, 4)); }
  // shields over crossed spears on the wall either side
  const shield = (cx, cy, col) => { const dir = cx < HX ? 1 : -1;
    for (const [x0, y0, x1, y1] of [[cx - 13, cy - 16, cx + 13, cy + 16], [cx + 13, cy - 16, cx - 13, cy + 16]]){ const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++){ const x = Math.round(x0 + (x1 - x0)*k/n), y = Math.round(y0 + (y1 - y0)*k/n), [w] = W(x, y); B.set(x + dir, y + 1, DARK, .4); B.set(x, y, pick(WOOD, clamp(stepOf(w*1.3), 1, 5))); }
      B.set(x0, y0, pick(PEWTER, 1)); B.set(x0 + Math.sign(x1 - x0), y0 + 1, pick(PEWTER, 2)); }
    const RS = 9; for (let y = cy - RS - 1; y <= cy + RS + 3; y++) for (let x = cx - RS - 2; x <= cx + RS + 2; x++){ const r = Math.hypot(x + .5 - cx, y + .5 - cy), rs = Math.hypot(x + .5 - cx + dir, y + .5 - cy - 2); if (r > RS + .5 && rs <= RS + .5) B.tint(x, y, DARK, .45); }
    for (let y = cy - RS - 1; y <= cy + RS + 1; y++) for (let x = cx - RS - 1; x <= cx + RS + 1; x++){ const r = Math.hypot(x + .5 - cx, y + .5 - cy); if (r > RS + .5) continue;
      const [w] = W(x, y), towards = (x - cx)*(HX - cx) > 0 || y > cy + 3; const i = stepOf(w*1.4) + (towards ? 0 : 1);
      if (r > RS - 1.5 || r < 2) B.set(x, y, pick(GILT, clamp(i - (r < 2 ? 1 : 0), 0, 6))); else B.set(x, y, pick(col, clamp(i + (y < cy - 3 ? -1 : 0), 0, 6))); } };
  shield(24, 92, ['#f08088', '#d04850', '#a02c38', '#741c2a', '#4e1220', '#300c16', '#1c080e']); shield(120, 92, ['#c8d0e0', '#9aa4bc', '#727c98', '#525a74', '#383e56', '#24283a', '#161824']);
  // sconces on the posts
  for (const sx of [9, 135]) for (let y = 110; y < 116; y++){ B.set(sx - 1, y, pick(PEWTER, 3)); B.set(sx, y, pick(PEWTER, 2)); B.set(sx + 1, y, pick(PEWTER, 4)); }
  // the boards to the screen's foot, running towards us from a point behind the hearth
  for (let y = FLOOR + 3; y < SH; y++) for (let x = 0; x < SW; x++){ const t = (x - HX)/(y - 120), u = t*7 + 40, board = Math.floor(u), [w] = W(x, y);
    let i = stepOf(w*1.15) + (hash(board, 0, 81) < .3 ? 1 : 0); const fr = u % 1;
    if (fr < .09) i += 2; else if (fr < .18) i--; else if (Math.floor((y + hash(board, 1, 82)*40)/26) !== Math.floor((y + 1 + hash(board, 1, 82)*40)/26)) i += 2;
    else if (hash(x, y, 83) < .04) i++;
    B.set(x, y, pick(WOOD, clamp(i, 0, 6))); }
  // the table's shade on the boards before it
  for (let y = LEGS - 4; y < LEGS + 4; y++) for (let x = 2; x < SW - 2; x++) B.tint(x, y, DARK, .35 - Math.abs(y - LEGS)*.05);
}
/* the table, before the Company: its top in planks, the apron, the legs, and what stands on it; the founders' shadows over it */
function paintTable(B, F, seats){ const LT = nightLights(), W = (x, y) => lightAt(LT, x, y, F);
  for (let y = TOP[0]; y < TOP[1]; y++){ const inset = Math.round((TOP[1] - y)*.6); for (let x = 3 + inset; x < SW - 3 - inset; x++){ const [w] = W(x, y - 10); let i = stepOf(w*1.2) + (y === TOP[0] ? -1 : 0);
    if ((y - TOP[0]) % 3 === 2) i += 1; if (hash(x, Math.floor((y - TOP[0])/3), 85) < .03) i += 2;
    for (const [sx] of seats){ const mid = sx + 15, sh = mid + (mid - HX)*.22*((y - TOP[0])/10 + .5); if (Math.abs(x - sh) < 7 - (y - TOP[0])*.2) i += 2; }      // the founders' shadows thrown forward by the fire
    B.set(x, y, pick(WOOD, clamp(i, 0, 6))); } }
  for (let y = TOP[1]; y < TOP[1] + 6; y++) for (let x = 3; x < SW - 3; x++){ const [w] = W(x, y); let i = stepOf(w*.9) + 1 + (y === TOP[1] ? -1 : 0); if (x === 3 || x === SW - 4) i++; B.set(x, y, pick(WOOD, clamp(i, 0, 6))); }
  for (const lx of [8, 69, 132]) for (let y = TOP[1] + 6; y < LEGS; y++) for (let x = lx; x < lx + 4; x++){ const [w] = W(x, y); B.set(x, y, pick(WOOD, clamp(stepOf(w) + 2 + (x === lx ? -1 : x === lx + 3 ? 1 : 0), 0, 6))); }
  // tankards, a platter with a loaf, a candle at each end (flames live), a dagger and an open map
  const tank = (x, y) => { for (let yy = 0; yy < 6; yy++) for (let xx = 0; xx < 4; xx++) B.set(x + xx, y + yy, pick(PEWTER, xx === 0 ? 1 : xx === 3 ? 4 : yy === 0 ? 1 : 2)); B.set(x + 4, y + 2, pick(PEWTER, 3)); B.set(x + 4, y + 3, pick(PEWTER, 4)); B.set(x + 1, y, hex('#e8d8b0')); B.set(x + 2, y, hex('#e8d8b0')); };
  tank(20, 211); tank(50, 210); tank(92, 210); tank(120, 211);
  for (let y = 214; y < 219; y++) for (let x = 62; x < 82; x++){ const r = Math.hypot((x - 71.5)/10, (y - 216.5)/2.6); if (r < 1) B.set(x, y, pick(PEWTER, r > .8 ? 3 : y < 216 ? 1 : 2)); }
  for (let y = 212; y < 217; y++) for (let x = 66; x < 76; x++){ const r = Math.hypot((x - 70.5)/5, (y - 214.5)/2.6); if (r < 1) B.set(x, y, hex(y < 214 ? '#d8a070' : r > .7 ? '#7a4a28' : '#b07a48')); }
  for (const cx of [38, 106]){ for (let y = 203; y < 213; y++) B.set(cx, y, hex(y < 205 ? '#ffffff' : '#ece6d8')); B.set(cx + 1, 206, hex('#c8bea8')); for (let x = cx - 2; x <= cx + 2; x++) B.set(x, 213, pick(PEWTER, x < cx ? 2 : 4)); }
  for (let y = 217; y < 222; y++) for (let x = 26; x < 44; x++){ const sk = Math.round((y - 217)*.6); if (x - sk < 26 || x - sk > 40) continue; B.set(x, y, hex((x + y) % 9 === 0 ? '#9a7a50' : y === 217 ? '#f2e2c0' : '#d8c49c')); }
  for (let x = 98; x < 112; x++) B.set(x, 220, pick(PEWTER, x < 102 ? 3 : 1)); B.set(97, 220, pick(WOOD, 3)); B.set(96, 220, pick(WOOD, 4));
}
const seatsFor = n => n >= 4 ? SEATS : n === 3 ? SEATS.slice(0, 3) : n === 2 ? [SEATS[1], SEATS[2]] : [SEATS[1]];
export function* buildNight(info){
  const seats = seatsFor(companyKinds(info).length);
  const lo = new Buf(SW, SH); paintNight(lo, FIRE_LO); yield;
  const hi = new Buf(SW, SH); paintNight(hi, FIRE_HI); yield;
  const tlo = new Buf(SW, SH); paintTable(tlo, FIRE_LO, seats); const thi = new Buf(SW, SH); paintTable(thi, FIRE_HI, seats); yield;
  return nightFrom(info, {dim: toCanvas(lo), lit: toCanvas(hi), tdim: toCanvas(tlo), tlit: toCanvas(thi)}, {v: 123});
}
export const NIGHT_LAYERS = ['dim', 'lit', 'tdim', 'tlit'];
const RIM = ['#ffd27a', '#ff9a4a', '#c8602e'];
export function nightFrom(info, L, data){
  const design = info.design || {div: 'plain', em: 'quill'}, cols = info.cols || ['#1e2a5a', '#e8b04a'], ramps = cols.map(clothRamp), kinds = companyKinds(info), seats = seatsFor(kinds.length);
  const sil = kinds.map((k, i) => { const M = founder(k), [sx, sy] = seats[i], side = sx + 15 < HX ? 1 : -1;
    return {img: silhouette(M, {body: '#1c1218', foot: '#1c1218', split: 99, chest: (x, y) => (y > 26 && Math.abs(x - 15) < 7 && M.at(x - 2, y) && M.at(x + 2, y)) ? (y > 38 ? '#3a2830' : '#2e2028') : null,
      rims: [{side, col: RIM[0], col2: RIM[2], below: 30}, {side, col: RIM[1], col2: RIM[2], below: 52}], top: '#a8603a', topBelow: 12}), x: sx, y: sy, ph: i*1.7, k}; });
  const embers = new Parts(60);
  return {id: 'night', title: 'forge', tag: '#d8b498', band: [60, 232], flick: FLICK, parts: {L, data},
    layers: [{c: L.dim, live: 'room'}, {c: null, live: 'people'}, {c: L.tdim, live: 'table'}],
    live(which, g, t, dt, still){
      const f = still ? .6 : FLICK(t), a = clamp(.15 + .8*f, 0, 1);
      if (which === 'room'){
        g.globalAlpha = a; g.drawImage(L.lit, 0, 0); g.globalAlpha = 1;
        // the guild's banner over the mantel: its design and colours, stirring in the fire's draught, lit from below
        const bx = 62, by = 64, Wd = 21, Hd = 64; box(g, bx - 2, by - 2, Wd + 4, 2, WOOD[2]); box(g, bx - 2, by - 1, 1, 1, WOOD[4]); box(g, bx + Wd + 1, by - 1, 1, 1, WOOD[4]);
        for (let j = 0; j < Hd; j++){ const off = still ? 0 : Math.round(Math.sin(t*1.1 + j*.12)*(j/Hd)*1.2), tail = j > Hd - 7 ? j - (Hd - 7) : 0;
          for (let i = 0; i < Wd; i++){ if (tail && Math.abs(i - (Wd - 1)/2) < tail*1.2) continue; const tone = toneAt(design, i, j, Wd, Hd, {top: .3}), fold = Math.cos(i*.9 + (still ? 0 : t*.7) + j*.04);
            let k = fold > .45 ? 0 : fold < -.45 ? 2 : 1; if (i === Wd - 1 || j < 2) k = 2; const lit = j > Hd*.62 ? 1 : 0; let c = hex(ramps[tone][Math.max(0, k - lit)]); if (j < 2) c = mix(c, [10, 8, 14], .3);
            g.fillStyle = css(c); g.fillRect(bx + i + off, by + j, 1, 1); } }
        for (let j = 0; j < Hd - 9; j++) box(g, bx + Wd + 1 + (still ? 0 : Math.round(Math.sin(t*1.1 + j*.12)*(j/Hd)*1.2)), by + j + 2, 1, 1, '#0c0810', .35);
        // the fire: three tongues, a stepped halo, embers going up the flue
        flame(g, HX - 7, FLOOR - 6, 8, 18, still ? 1 : t, 1); flame(g, HX, FLOOR - 5, 11, 26, still ? 4 : t + 3, 2); flame(g, HX + 7, FLOOR - 6, 8, 16, still ? 8 : t + 7, 3);
        halo(g, HX, FLOOR - 14, 14, '255,140,60', .14 + .1*f);
        if (!still && Math.random() < dt*14) embers.spawn({x: HX - 8 + Math.random()*16, y: FLOOR - 16, vx: (Math.random() - .5)*4, vy: -10 - Math.random()*14, life: 1.4 + Math.random()*2.2, s: Math.random()*6});
        embers.step(still ? 0 : dt, q => { q.vx += Math.sin(q.age*3 + q.s)*dt*8; });
        for (const q of embers.p){ if (q.y < MOUTH[2] - 14) continue; const e = 1 - q.age/q.life; dot(g, q.x, q.y, e > .6 ? '#ffe27a' : e > .3 ? '#ffb03a' : '#c8402a', Math.min(1, e*1.4)); }
        for (const [x, y] of [[47, 141], [97, 141], [9, 109], [135, 109]]){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y, '#fff2a8'); dot(g, x, y - 1 + (k ? 0 : 1), '#ffb03a'); halo(g, x, y, 4, '255,180,90', .14); }
        return; }
      if (which === 'people'){
        for (const s of sil){ const bob = still ? 0 : Math.round(Math.sin(t*1.4 + s.ph)*.6); g.drawImage(s.img, s.x, s.y + bob); }
        const m = sil.find(s => s.k === 'mage'); if (m){ const pulse = still ? .6 : .5 + .5*Math.sin(t*2.2); dot(g, m.x + 3, m.y - 1, '#e8fff8'); dot(g, m.x + 2, m.y, '#9af2e0'); dot(g, m.x + 4, m.y, '#9af2e0'); halo(g, m.x + 3, m.y, 5, '120,230,220', .12 + .14*pulse); }
        return; }
      g.globalAlpha = a; g.drawImage(L.tlit, 0, 0); g.globalAlpha = 1;
      for (const [x, y] of [[38, 202], [106, 202]]){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y, '#fff2a8'); dot(g, x, y - 1 + (k ? 0 : 1), '#ffb03a'); halo(g, x, y, 5, '255,180,90', .16); }
      const bz = sil.find(s => s.k === 'berserker'); if (bz){ const lift = still ? 0 : Math.max(0, Math.sin((t % 9)/9*Math.PI*2 - 2.5)), sx = bz.x + 2, sy = 206 - Math.round(lift*10);
        box(g, sx, sy, 4, 5, '#2a1c22'); box(g, sx + 1, sy, 3, 1, '#c8602e'); box(g, sx - 1, sy + 2, 2, 6 + Math.round(lift*4), '#1c1218'); }
    }};
}
