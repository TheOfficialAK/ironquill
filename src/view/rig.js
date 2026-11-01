/* The part-based rig (iq-m5-065, movement and scale; the user's point 3: "characters are all floating around with no
   movement frames like initially planned", and the plan's "Finish and motion": limbs, weapons and cloaks easing,
   breathing idles, follow-through, squash and stretch, blended walk, attack and cast).

   Every figure keeps its paper doll (view/gearart.js gearLayers: body, helm, armour, boots, gloves, off-hand, weapon;
   townsfolk, the household and monsters their own layers), so every rarity's look, the nine callings and the paths'
   marks stay as drawn. At its first draw a look is composited once and cut into parts by the regions in
   view/rigdata.js (head, torso, the near arm with the weapon and gloves, the far arm and cloak, two legs, the off-hand);
   a pose moves them a pixel at a time and turns the weapon arm about the shoulder. Each pose's frame is painted once,
   lit like every other figure (look C: gfx/depth.js) and kept in an LRU by look, view, pose, frame and facing, so a
   crowd costs one drawImage a figure. Seen from behind (walking up the screen) the face is covered by the back of the
   head and the weapon goes behind the body.

   Cosmetic only: it reads what the unit shows (moving, its walk, its attack and cast timers, hit, downed, the leap's
   height, its work) and keeps its own clock per unit in a WeakMap; the sim's state is never written. ANIM.on = false
   brings back the old drawing (view/world.js). */
import { META, atlas } from '../gfx/draw.js';
import { DEPTH, lit } from '../gfx/depth.js';
import { PixelLru } from '../gfx/lru.js';
import { FAMILY, familyOf, GAITS, ATTACKS, WINDUP, CYCLES, WORK_POSE, ATK_FRAMES, GAIT, heroStyle, heroCast, MON_STYLE, PAIRED } from './rigdata.js';

export const ANIM = {on: true, built: 0, looks: 0, drawn: 0};
const WEAP = /^(hw_|mw_)/, OFF = /^ho_/;
/* ------------------------------------------------------------------ a look: composited once, cut into parts */
const LOOKS = new PixelLru('rig looks', 2.2e6, L => L ? L.px : 1);
const FRAMES = new PixelLru('rig frames', 5e6, f => f ? f.c.width*f.c.height : 1);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
const rd = c => c.getContext('2d', {willReadFrequently: true});      // canvases whose pixels are read back (kept in memory, not on the GPU)
/* the time a frame may spend cutting looks and painting new frames (ms); past it a figure is drawn the old way for that
   frame and its pose painted on a later one, so a crowd seen for the first time never stalls a phone */
export const RIG_BUDGET = {ms: 3, left: 3, at: -1};
const spend = (now) => { if (globalThis.__IQ_RIG_NOBUDGET) return true; if (now !== RIG_BUDGET.at){ RIG_BUDGET.at = now; RIG_BUDGET.left = RIG_BUDGET.ms; } return RIG_BUDGET.left > 0; };
const lum = (d, i) => .3*d[i] + .59*d[i + 1] + .11*d[i + 2];
function lookOf(layers){
  const key = layers.join('|'); let L = LOOKS.get(key); if (L !== undefined) return L;
  L = null; try { L = buildLook(layers, key); } catch (e) { L = null; }
  LOOKS.set(key, L); ANIM.looks++; return L;
}
function buildLook(layers, key){
  const fam = familyOf(layers); if (!fam || !atlas.complete || !atlas.width) return null;
  let up = 34, down = 6, wide = 26;
  for (const n of layers){ const m = META[n]; if (!m) continue; up = Math.max(up, m[5]); down = Math.max(down, m[3] - m[5]); wide = Math.max(wide, m[2], 2*Math.max(m[4], m[2] - m[4])); }
  const CW = Math.max(64, wide + 40), AX = CW >> 1, AY = up + 14, CH = AY + down + 8;
  const comp = names => { if (!names.length) return null; const c = cv(CW, CH), q = rd(c); for (const n of names){ const m = META[n]; if (m) q.drawImage(atlas, m[0], m[1], m[2], m[3], AX - m[4], AY - m[5], m[2], m[3]); } return c; };
  const bodyN = layers.filter(n => !WEAP.test(n) && !OFF.test(n)), weapN = layers.filter(n => WEAP.test(n)), offN = layers.filter(n => OFF.test(n));
  const body = comp(bodyN), weap = comp(weapN), off = comp(offN);
  const m0 = META[layers[0]] || [0, 0, 26, 40, 13, 34], darkRow = Math.floor(m0[3]*.64) - m0[5];      // the lower third a little darker (as gfx/depth.js lights a figure)
  const L = {key, fam, CW, CH, AX, AY, darkRow, px: 0, shadowOf: bodyN.concat(offN), gait: GAITS.includes(fam)};
  const D = rd(body).getImageData(0, 0, CW, CH);
  let top = CH, bot = 0, x0 = CW, x1 = 0; for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) if (D.data[(y*CW + x)*4 + 3] > 40){ if (y < top) top = y; if (y > bot) bot = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
  L.box = [x0 - AX, top - AY, x1 - AX, bot - AY];
  if (L.gait){ L.front = gaitParts(L, lightData(L, D, false)); L.frontF = gaitParts(L, lightData(L, D, true)); }
  else {
    let F = FAMILY[fam];
    if (!F){ const H = Math.max(10, AY - top), k = H/30, P = FAMILY.person; F = {head: Math.round(P.head*k), arm: [Math.round(4*k), Math.round(-16*k), Math.round(-9*k)], pivot: [5*k, -16*k], back: [Math.round(-6*k), Math.round(-16*k), Math.round(-9*k)], legs: Math.round(-7*k), split: -1}; }
    if (fam === 'mon' && !weapN.length) F = Object.assign({}, F, {arm: [99, 0, 0]});      // a monster with nothing held: its arms stay with its body
    L.F = F; L.front = figureParts(L, lightData(L, D, false), F); L.frontF = figureParts(L, lightData(L, D, true), F);
    const B = backData(L, D); if (B){ L.back = figureParts(L, lightData(L, B, false), F); L.backF = figureParts(L, lightData(L, B, true), F); }
  }
  L.weap = weap && crop(weap);
  if (off){ const OD = rd(off).getImageData(0, 0, CW, CH); L.off = part(L, lightData(L, OD, false), () => true); L.offF = part(L, lightData(L, OD, true), () => true); }
  // the frame's box: the figure with room round it for a swung weapon (frames are painted straight into it)
  L.fr = [Math.max(0, x0 - 16), Math.max(0, top - 14), Math.min(CW, x1 + 17), Math.min(CH, bot + 6)];
  if (L.weap && weapN.some(n => /_bow_|mw_bow/.test(n))) L.bow = bowOf(L, weap);
  L.weapN = weapN; L.offN = offN;
  const sz = p => p ? p.c.width*p.c.height : 0; for (const P of [L.front, L.frontF, L.back, L.backF]) if (P) for (const k in P) L.px += sz(P[k]); L.px += sz(L.weap) + sz(L.off) + sz(L.offF);
  return L;
}
/* a canvas cropped to what it holds: {c, x, y} (its top-left in the look's canvas), or null when empty */
function crop(c, D){
  D = D || rd(c).getImageData(0, 0, c.width, c.height); const W = c.width, H = c.height; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D.data[(y*W + x)*4 + 3] > 0){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; const o = cv(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').putImageData(D, -x0, -y0, x0, y0, x1 - x0 + 1, y1 - y0 + 1); return {c: o, x: x0, y: y0};
}
/* the pixels of D that pass test(rx, ry) as a part */
function part(L, D, test){
  const W = L.CW, H = L.CH, out = new ImageData(W, H); let any = false;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4; if (D.data[i + 3] === 0 || !test(x - L.AX, y - L.AY)) continue; out.data[i] = D.data[i]; out.data[i + 1] = D.data[i + 1]; out.data[i + 2] = D.data[i + 2]; out.data[i + 3] = D.data[i + 3]; any = true; }
  if (!any) return null; const c = cv(W, H); c.getContext('2d').putImageData(out, 0, 0); return crop(c, out);
}
function figureParts(L, D, F){
  const inArm = (rx, ry) => rx >= F.arm[0] && ry >= F.arm[1] && ry <= F.arm[2], inBack = (rx, ry) => rx <= F.back[0] && ry >= F.back[1] && ry <= F.back[2];
  return {
    head: part(L, D, (rx, ry) => ry <= F.head && !inArm(rx, ry)),
    arm: part(L, D, (rx, ry) => ry > F.head && inArm(rx, ry)),
    back: part(L, D, (rx, ry) => ry > F.head && ry < F.legs && inBack(rx, ry) && !inArm(rx, ry)),
    la: part(L, D, (rx, ry) => ry >= F.legs && rx <= F.split),
    lb: part(L, D, (rx, ry) => ry >= F.legs && rx > F.split),
    torso: part(L, D, (rx, ry) => ry > F.head && ry < F.legs && !inArm(rx, ry) && !inBack(rx, ry))};
}
/* a beast's parts: legs the bottom rows split front and back, the head the front columns above them, the body the rest */
function gaitParts(L, D){
  const [bx0, by0, bx1, by1] = L.box, H = by1 - by0 + 1, Wd = bx1 - bx0 + 1, cx = Math.round((bx0 + bx1)/2);
  const legTop = by1 - Math.max(2, Math.round(H*(L.fam === 'crawl' ? .4 : L.fam === 'bird' ? .3 : .34))), headX = bx1 - Math.round(Wd*.34);
  if (L.fam === 'swarm') return {la: part(L, D, rx => rx <= cx), lb: part(L, D, rx => rx > cx)};
  if (L.fam === 'crawl') return {torso: part(L, D, (rx, ry) => ry < legTop), la: part(L, D, (rx, ry) => ry >= legTop && Math.floor((rx - bx0)/3) % 2 === 0), lb: part(L, D, (rx, ry) => ry >= legTop && Math.floor((rx - bx0)/3) % 2 === 1)};
  return {head: part(L, D, (rx, ry) => ry < legTop && rx >= headX), torso: part(L, D, (rx, ry) => ry < legTop && rx < headX),
    la: part(L, D, (rx, ry) => ry >= legTop && rx > cx), lb: part(L, D, (rx, ry) => ry >= legTop && rx <= cx)};
}
/* from behind: the face covered by the back of the head (hair, a hood, a helm's back), read off the colours round it;
   null when the figure shows no face (helmed, masked, a skull) */
const EYES = new Set(['42,22,14', '37,20,13']);
function backData(L, D){
  const W = L.CW, d = D.data, F = L.F, at = (x, y) => (y*W + x)*4, key = i => d[i] + ',' + d[i + 1] + ',' + d[i + 2];
  let ex0 = 99, ex1 = -1, ey0 = 99;
  for (let ry = F.head - 10; ry <= F.head + 1; ry++) for (let rx = -6; rx <= 8; rx++){ const i = at(L.AX + rx, L.AY + ry); if (d[i + 3] > 40 && EYES.has(key(i))){ ex0 = Math.min(ex0, rx); ex1 = Math.max(ex1, rx); ey0 = Math.min(ey0, ry); } }
  if (ex1 < 0) return null;
  const skin = i => { const r = d[i], g = d[i + 1], b = d[i + 2]; return r > 120 && r >= g && g >= b && r - b > 40 && g - b < 75; };
  const white = i => d[i] > 225 && d[i + 1] > 215 && d[i + 2] > 200;
  const count = (rows, xs) => { const n = new Map(); for (const ry of rows) for (const rx of xs){ const i = at(L.AX + rx, L.AY + ry); if (d[i + 3] < 200 || skin(i) || EYES.has(key(i))) continue; const l = lum(d, i); if (l < 45 || l > 235) continue; n.set(key(i), (n.get(key(i)) || 0) + 1); } let best = null, bn = 0; for (const [k, v] of n) if (v > bn){ best = k; bn = v; } return best; };
  const rng = (a, b) => { const o = []; for (let v = a; v <= b; v++) o.push(v); return o; };
  // the back of the head in the head's own dominant colour away from the face (hair, a hood, a hat's brim, a helm)
  const hair = count(rng(F.head - 14, ey0 - 1), rng(-8, 9)) || count(rng(ey0 - 1, ey0 + 2), rng(ex0 - 6, ex0 - 2)) || '74,48,32';
  const [hr, hg, hb] = hair.split(',').map(Number), mix = (k, t) => [hr + (t - hr)*k, hg + (t - hg)*k, hb + (t - hb)*k].map(Math.round);
  const out = new ImageData(new Uint8ClampedArray(d), W, L.CH), o = out.data;
  for (let ry = ey0 - 2; ry <= F.head + 1; ry++) for (let rx = ex0 - 4; rx <= ex1 + 3; rx++){
    const i = at(L.AX + rx, L.AY + ry); if (d[i + 3] < 40) continue;
    const eye = EYES.has(key(i)), face = skin(i) || eye || white(i) || d[i] > 180 && d[i + 1] > 170 && d[i + 2] > 150 && Math.abs(d[i] - d[i + 2]) < 50; if (!face) continue;
    const c = ry <= ey0 - 1 ? mix(.16, 255) : ry >= ey0 + 3 ? mix(.3, 0) : ry >= ey0 + 2 ? mix(.16, 0) : (rx + ry) % 3 === 0 ? mix(.12, 0) : [hr, hg, hb];      // lighter at the crown, darker at the nape, a strand or two
    o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; }
  return out;
}
/* a bow's string: its column, ends and colour, and the bow drawn without it (for the draw) */
function bowOf(L, weap){
  const W = L.CW, H = L.CH, D = rd(weap).getImageData(0, 0, W, H), d = D.data; let x0 = W;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y*W + x)*4 + 3] > 40 && x < x0) x0 = x;
  if (x0 >= W) return null; let best = x0, bn = -1, y0 = H, y1 = -1, col = '220,214,196';
  for (const x of [x0, x0 + 1, x0 + 2]){ let n = 0; for (let y = 0; y < H; y++){ const i = (y*W + x)*4; if (d[i + 3] > 40 && lum(d, i) > 150) n++; } if (n > bn){ bn = n; best = x; } }
  for (let y = 0; y < H; y++){ const i = (y*W + best)*4; if (d[i + 3] > 40){ if (y < y0) y0 = y; y1 = y; if (lum(d, i) > 150) col = `${d[i]},${d[i + 1]},${d[i + 2]}`; } }
  const cut = new ImageData(new Uint8ClampedArray(d), W, H); for (let y = y0 + 2; y <= y1 - 2; y++) for (let x = x0; x <= best; x++) cut.data[(y*W + x)*4 + 3] = 0;
  const c = cv(W, H); c.getContext('2d').putImageData(cut, 0, 0);
  return {x: best, y0, y1, col: `rgb(${col})`, cut: crop(c, cut)};
}

/* ------------------------------------------------------------------ poses */
const lerpA = (a, b, k) => !a && !b ? null : (a = a || [0, 0, 0], b = b || [0, 0, 0], a.map((v, i) => v + ((b[i] || 0) - v)*k));
const POSE_KEYS = ['g', 'hd', 'ar', 'bk', 'o', 'la', 'lb'];
/* an attack's pose at its time k (0..1), eased between its keys */
function atPose(A, k){
  const K = A.keys; let i = 0; while (i < K.length - 2 && K[i + 1].t <= k) i++; const a = K[i], b = K[i + 1] || a, u = b.t > a.t ? Math.max(0, Math.min(1, (k - a.t)/(b.t - a.t))) : 0, e = u*u*(3 - 2*u), P = {};
  for (const n of POSE_KEYS){ const v = lerpA(a[n], b[n], e); if (v) P[n] = v; }
  if (a.sq || b.sq){ const A0 = a.sq || [1, 1], B0 = b.sq || [1, 1]; P.sq = [A0[0] + (B0[0] - A0[0])*e, A0[1] + (B0[1] - A0[1])*e]; }
  if (a.pull != null || b.pull != null) P.pull = Math.round((a.pull || 0) + ((b.pull || 0) - (a.pull || 0))*e);
  return P;
}
const merge = (A, B) => { const P = Object.assign({}, A); for (const k in B){ if (Array.isArray(B[k]) && Array.isArray(P[k])) P[k] = P[k].map((v, i) => v + (B[k][i] || 0)); else if (P[k] == null) P[k] = B[k]; } return P; };
const R = a => a ? a.map(v => Math.round(v)) : [0, 0];

/* ------------------------------------------------------------------ a frame painted */
function paint(L, view, flip, P, mode){
  const [fx0, fy0, fx1, fy1] = L.fr, c = cv(fx1 - fx0, fy1 - fy0), q = c.getContext('2d'); q.imageSmoothingEnabled = false;
  if (flip){ q.translate(c.width, 0); q.scale(-1, 1); } q.translate(-fx0, -fy0);      // (mirrored about the look's own middle)
  const body = mode !== 'weap', weapon = mode !== 'body';
  const S = view === 'back' && L.back ? (flip ? L.backF : L.back) : (flip ? L.frontF : L.front), g = R(P.g), hd = R(P.hd), bk = R(P.bk), o = R(P.o), up = P.up ? 1 : 0;
  const put = (p, dx, dy, sy0, sy1) => { if (!p || !body) return; if (sy0 == null) return q.drawImage(p.c, p.x + dx, p.y + dy);
    const a = Math.max(0, sy0 - p.y), b = Math.min(p.c.height, sy1 - p.y + 1); if (b > a) q.drawImage(p.c, 0, a, p.c.width, b - a, p.x + dx, p.y + a + dy, p.c.width, b - a); };
  const legY = L.F ? L.AY + L.F.legs : 0, low = P.kneel ? 3 : P.sit ? -1 : P.low || 0, uy = g[1] + low;
  // the near arm and the weapon about the shoulder (behind the body when seen from behind)
  const arm = () => { if (L.gait) return; const ar = P.ar || [0, 0, 0], F = L.F, px = L.AX + F.pivot[0] + g[0], py = L.AY + F.pivot[1] + uy - up;
    q.save(); q.translate(Math.round(ar[1] || 0), Math.round(ar[2] || 0)); if (ar[0]){ q.translate(px, py); q.rotate(ar[0]); q.translate(-px, -py); }
    put(S.arm, g[0], uy - up);
    const W = P.pull && L.bow ? L.bow.cut : L.weap; if (!P.stow && W && weapon) q.drawImage(W.c, W.x + g[0], W.y + uy - up);
    if (P.tool === 'hammer' && weapon){ const hx = Math.round(L.AX + F.pivot[0] + g[0] + 3), hy = Math.round(L.AY + F.pivot[1] + uy - up + 1); q.fillStyle = '#6a4a2a'; q.fillRect(hx, hy - 5, 1, 7); q.fillStyle = '#4a4a52'; q.fillRect(hx - 1, hy - 7, 4, 2); q.fillStyle = '#9a9aa6'; q.fillRect(hx - 1, hy - 7, 4, 1); }
    if (P.pull && L.bow && weapon){ const B = L.bow, sx = B.x + g[0] + .5, gy = L.AY + F.pivot[1] + 2 + uy - up + .5, nx = sx - P.pull; q.strokeStyle = B.col; q.lineWidth = 1; q.beginPath(); q.moveTo(sx, B.y0 + 1 + uy - up); q.lineTo(nx, gy); q.lineTo(sx, B.y1 - 1 + uy - up); q.stroke();
      q.fillStyle = '#7a5530'; q.fillRect(Math.round(nx), Math.round(gy - .5), 9, 1); q.fillStyle = '#c8ccd4'; q.fillRect(Math.round(nx) + 9, Math.round(gy - .5) - 1, 2, 3); q.fillStyle = '#e8e2d0'; q.fillRect(Math.round(nx) - 1, Math.round(gy - .5) - 1, 2, 1); }
    q.restore(); };
  if (L.gait){
    const f = R(P.la), b = R(P.lb);
    if (L.fam === 'swarm'){ put(S.lb, b[0], b[1]); put(S.la, f[0], f[1]); return c; }
    for (let k = Math.min(0, g[1]); k <= 0; k++){ put(S.lb, b[0] + g[0], b[1] + k); put(S.la, f[0] + g[0], f[1] + k); }
    put(S.torso, g[0], g[1]); put(S.head, g[0] + hd[0], g[1] + hd[1]);
    return c;
  }
  if (view === 'back') arm();
  if (P.stow && L.weap && L.F){ const F = L.F, px = L.AX + F.pivot[0], py = L.AY + F.pivot[1]; q.save(); q.translate(-4 + g[0], uy - 3); q.translate(px, py); q.rotate(-.75); q.translate(-px, -py); put(L.weap, 0, 0); q.restore(); }      // slung across the back
  // the legs: knelt, sat or crouched they fold; otherwise they step, stretched to meet the body when it rises
  const la = R(P.la), lb = R(P.lb), air = P.air ? g[1] : 0;
  if (P.kneel){ put(S.la, g[0] - 2, 0, L.CH - 5 + 0, L.CH); put(S.la, g[0] - 2, 0, legY + 5, L.CH); put(S.lb, g[0] + 1, 0, legY + 2, L.CH); }
  else if (P.sit){ put(S.la, g[0] + 3, 0, legY + 3, L.CH); put(S.lb, g[0] + 4, 0, legY + 3, L.CH); for (let k = 0; k <= 3; k++){ put(S.la, g[0] + k, -1, legY, legY + 2); put(S.lb, g[0] + k + 1, -1, legY, legY + 2); } }      // sat at the hip's height (a bench's seat, src/world/rules.js BODY): thighs forward, shins down to the ground
  else if (low > 0){ put(S.la, g[0] + la[0], la[1], legY + low, L.CH); put(S.lb, g[0] + lb[0], lb[1], legY + low, L.CH); }
  else for (const [p, l] of [[S.la, la], [S.lb, lb]]){ const top = Math.min(0, g[1]) + air; for (let k = top; k <= 0; k++) put(p, g[0] + l[0], l[1] + (k === 0 ? air : k)); }
  // the far arm and cloak, the body (twice when the shoulders rise, so the neck never parts), the head
  if (view !== 'back') put(S.back, g[0] + bk[0], uy - up + bk[1]);
  if (up) put(S.torso, g[0], uy - 1); put(S.torso, g[0], uy);
  if (view === 'back') put(S.back, g[0] + bk[0], uy - up + bk[1]);
  if (hd[1] < 0) put(S.head, g[0] + hd[0], uy - up + hd[1] + 1);
  put(S.head, g[0] + hd[0], uy - up + hd[1]);
  put(flip ? L.offF : L.off, g[0] + bk[0] + o[0], uy - up + bk[1] + o[1]);
  if (view !== 'back') arm();
  return c;
}
/* look C on a painted frame (gfx/depth.js lights each figure sprite the same way): a highlight in from the upper left,
   a shade in from the lower right, the lower third a touch darker; the weapon left as drawn */
/* look C on a look's pixels (gfx/depth.js lights each figure sprite the same way): a highlight in from the upper left,
   a shade in from the lower right, the lower third a touch darker. Done once per look and facing (mirrored first when
   it faces left, so the light stays on the left), before the look is cut into parts; the weapon is never lit */
function lightData(L, D, flip){
  if (!DEPTH.on) return D;
  const W = L.CW, H = L.CH, mir = a => { const o = new Uint8ClampedArray(a.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const i = (y*W + x)*4, j = (y*W + W - 1 - x)*4; o[j] = a[i]; o[j + 1] = a[i + 1]; o[j + 2] = a[i + 2]; o[j + 3] = a[i + 3]; } return o; };
  const px = flip ? mir(D.data) : D.data, out = new Uint8ClampedArray(px);
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(y*W + x)*4 + 3] > 40, dark = (x, y) => lum(px, (y*W + x)*4) < 42;
  const tint = (x, y, f) => { const i = (y*W + x)*4; for (let k = 0; k < 3; k++){ const v = out[i + k]; out[i + k] = f > 0 ? v + (255 - v)*f : v*(1 + f); } }, done = new Uint8Array(W*H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ if (!op(x, y)) continue;
    if (!op(x, y - 1) || !op(x - 1, y)){ let tx = x, ty = y; if (dark(x, y)){ if (!op(x, y - 1)) ty++; else tx++; } if (op(tx, ty) && !dark(tx, ty) && !done[ty*W + tx]){ tint(tx, ty, .26); done[ty*W + tx] = 1; } }
    if (!op(x, y + 1) || !op(x + 1, y)){ let tx = x, ty = y; if (dark(x, y)){ if (!op(x, y + 1)) ty--; else tx--; } if (op(tx, ty) && !dark(tx, ty) && !done[ty*W + tx]){ tint(tx, ty, -.26); done[ty*W + tx] = 1; } } }
  if (!L.gait) for (let y = Math.max(0, L.AY + L.darkRow); y < H; y++) for (let x = 0; x < W; x++) if (op(x, y) && !dark(x, y) && !done[y*W + x]) tint(x, y, -.1);
  return new ImageData(flip ? mir(out) : out, W, H);
}
function frame(L, view, flip, pk, P, now){
  const key = L.key + '#' + view + (flip ? 'f' : '') + '#' + pk; let c = FRAMES.get(key); if (c) return c;
  if (!spend(now)) return null; const t0 = performance.now();
  const [fx0, fy0, fx1] = L.fr, C = {c: paint(L, view, flip, P), x: flip ? L.CW - fx1 : fx0, y: fy0};      // (its top-left in the look's canvas, as drawn)
  ANIM.built++; FRAMES.set(key, C); RIG_BUDGET.left -= performance.now() - t0; return C;
}
const TINTS = new PixelLru('rig tints', 6e5, c => c ? c.width*c.height : 1);
function tinted(c, key, col){ const k = key + col; let t = TINTS.get(k); if (t) return t; t = cv(c.width, c.height); const q = t.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, t.width, t.height); TINTS.set(k, t); return t; }

/* ------------------------------------------------------------------ the unit's own clock */
const ST = new WeakMap();
const hashId = id => { let h = 7; for (const ch of String(id)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return h; };
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k*k*(3 - 2*k);
function stateOf(e, now){
  let s = ST.get(e); if (!s){ s = {atk: -9, cast: -9, hit: -9, down: e.downed ? -9 : null, upT: -9, n: 0, ph: (hashId(e.id) % 997)/997*6.3, view: 'front', viewT: 0, land: -9, z: 0, pa: 0, pc: 0, ph2: 0, ph3: 0, bash: 0}; ST.set(e, s); }
  const A = e.anim || {};
  if ((A.atk || 0) > s.pa + .05){ s.atk = now; s.n++; s.bashNow = e.bashCD != null && e.bashCD > s.bash + 1; } s.pa = A.atk || 0; if (e.bashCD != null) s.bash = e.bashCD;
  if ((A.cast || 0) > s.pc + .05){ s.cast = now; s.castDur = Math.max(.4, Math.min(1.2, A.cast)); } s.pc = A.cast || 0;
  if ((A.hit || 0) > s.ph2 + .03) s.hit = now; s.ph2 = A.hit || 0;
  if (e.downed && s.down == null) s.down = now; if (!e.downed && s.down != null){ s.down = null; s.upT = now; }
  const z = e.leapZ || 0; if (s.z > 0 && z <= 0) s.land = now; s.zUp = z > s.z; s.z = z;
  return s;
}
/* which way a figure is seen: from behind while it walks up the screen (held a fifth of a second, as the facing is) */
function viewOf(s, e, dx, dy, now, moving){
  let want = s.view;
  if (moving){ const sy = dx + dy, sx = Math.abs(dx - dy); want = sy < -.18*sx - 1e-4 ? 'back' : sy > .05*sx ? 'front' : s.view; s.still = now; }
  else if (now - (s.still || now) > 1.4) want = 'front';
  if (want !== s.view){ if (s.pend !== want){ s.pend = want; s.viewT = now; } else if (now - s.viewT > .2){ s.view = want; s.pend = null; } } else s.pend = null;
  return s.view;
}

/* ------------------------------------------------------------------ the draw */
/* draws unit e (its layers) with its feet at (x, y), facing fc (1 right, -1 left), scale sc; o: {moving, dx, dy (its
   step this tick), fight (in a fight), work (what it is doing), carrying}. Returns what overlays need ({tint(g, col),
   arm: the weapon arm's turn and pivot}) or null when the figure is not rigged (the caller draws it as before) */
export function rigDraw(g, e, layers, x, y, fc, sc, now, o){
  if (!ANIM.on || !layers || !layers.length) return null;
  const key = layers.join('|'); if (!LOOKS.has(key) && !spend(now)) return null;
  const t0 = performance.now(), had = LOOKS.has(key), L = lookOf(layers); if (!had) RIG_BUDGET.left -= performance.now() - t0; if (!L) return null;
  o = o || {}; const s = stateOf(e, now), flip = fc < 0, A = e.anim || {}, moving = !!o.moving;
  let P = null, pk = '', sq = null, rot = 0, view = L.gait || !L.back ? 'front' : viewOf(s, e, o.dx || 0, o.dy || 0, now, moving);
  const speed = Math.hypot(o.dx || 0, o.dy || 0)/.05, cyc = (name, n, ph) => { const C = (L.gait ? GAIT : CYCLES)[name], i = ((Math.floor(ph*C.length) % C.length) + C.length) % C.length; pk += name + i; return C[i]; };
  const walkPh = ((A.walk || 0)*5.5/(2*Math.PI)) % 1;
  if (L.gait){
    const ak = (now - s.atk)/ATTACKS.bite.dur;
    if (ak >= 0 && ak < 1 && !e.downed){ const i = Math.min(ATK_FRAMES - 1, Math.floor(ak*ATK_FRAMES)); P = atPose(ATTACKS.bite, (i + .5)/ATK_FRAMES); pk = 'bite' + i; }
    else if (moving) P = Object.assign({}, cyc(speed > 3.2 ? 'run' : 'walk', 4, L.fam === 'horse' ? walkPh*1.4 : walkPh*2));
    else if (L.fam === 'bird' && (A.work === 'browse' || Math.sin(now*.9 + s.ph) > .82)) P = Object.assign({}, cyc('peck', 4, (now*1.6 + s.ph) % 1));
    else P = Object.assign({}, cyc('idle', 4, (now*.35 + s.ph) % 1));
    if (P.f || P.b){ P.la = P.f; P.lb = P.b; } if (L.fam === 'horse' && P.la){ P.la = P.la.map(v => v*2); P.lb = P.lb.map(v => v*2); }
    if (L.fam === 'swarm'){ const j = Math.floor((now*8 + s.ph) % 4); P = {la: [j % 2, j < 2 ? -1 : 0], lb: [-(j % 2), j < 2 ? 0 : -1]}; pk = 'sw' + j; }
  } else {
    const style = o.style || styleFor(e, L), cstyle = o.castStyle || castFor(e, L);
    const ak = (now - s.atk)/(ATTACKS[s.bashNow ? 'bash' : style] || ATTACKS.slash).dur, ck = (now - s.cast)/((ATTACKS[cstyle] || ATTACKS.cast).dur*Math.max(1, (s.castDur || .5)/.6));
    const work = WORK_POSE[o.work || A.work] || (e.bound ? 'kneel' : null);
    if (e.leapZ > 0){ P = Object.assign({}, CYCLES[s.zUp && e.leapZ < .3 ? 'crouch' : 'tuck'][0]); pk = s.zUp && e.leapZ < .3 ? 'crouch' : 'tuck'; if (pk === 'tuck') P.air = 1; }
    else if (ak >= 0 && ak < 1){ const st = s.bashNow ? 'bash' : e.gear && e.gear.offhand && PAIRED[e.gear.offhand.kind] && s.n % 2 === 0 ? 'dual' : style, i = Math.min(ATK_FRAMES - 1, Math.floor(ak*ATK_FRAMES));
      P = atPose(ATTACKS[st] || ATTACKS.slash, (i + .5)/ATK_FRAMES); pk = 'a' + st + i; if (P.sq){ sq = P.sq; } }
    else if (ck >= 0 && ck < 1){ const i = Math.min(ATK_FRAMES - 1, Math.floor(ck*ATK_FRAMES)); P = atPose(ATTACKS[cstyle] || ATTACKS.cast, (i + .5)/ATK_FRAMES); pk = 'c' + cstyle + i; }
    else if (e.cast && e.cast.dur){ const k = Math.max(0, Math.min(1, 1 - e.cast.t/e.cast.dur)), i = Math.min(3, Math.floor(k*4)); P = mulPose(WINDUP.over, ease((i + 1)/4)); P.up = 1; pk = 'tw' + i; }      // a boss's telegraph: drawn back and rising for the whole cast
    else if (o.fight && e.target && e.cd > 0 && e.cd < .22 && WINDUP[style]){ const i = e.cd < .11 ? 1 : 0; P = mulPose(WINDUP[style], i ? 1 : .5); pk = 'w' + style + i; }
    else if (o.carrying) P = Object.assign({}, CYCLES.lift[0]), pk = 'carry';
    else if (work && !moving) P = Object.assign({}, cyc(work, 0, (now*(work === 'pry' ? 1.7 : work === 'browse' ? .35 : work === 'cheer' || work === 'wave' ? 1.5 : .8) + s.ph) % 1));
    else if (e.dance > 0 && !moving){ P = Object.assign({}, CYCLES.cheer[Math.floor(now*4) % 2]); pk = 'dance' + (Math.floor(now*4) % 2); }
    if (moving){ const W = cyc(speed > 3.2 ? 'run' : 'walk', 6, walkPh); if (!P) P = Object.assign({}, W); else { P = Object.assign({}, P, {la: W.la, lb: W.lb}); if (!P.g) P.g = W.g; } }
    if (!P) P = Object.assign({}, cyc('idle', 4, (now*.42 + s.ph/6.3) % 1));
    if (s.land > 0 && now - s.land < .22){ const k = (now - s.land)/.22; sq = [1 + .14*(1 - k), 1 - .16*(1 - k)]; }
  }
  // a blow taken: knocked back a pixel and squashed for a moment
  const hk = (now - s.hit)/.26; let kx = 0; if (hk >= 0 && hk < 1 && !e.downed){ const f = Math.sin(hk*Math.PI); sq = [1 + .08*f, 1 - .1*f]; kx = -Math.round(f*1.6)*fc; }
  // downed: the fall over a third of a second with a bounce, then lying; getting up again
  if (e.downed){ const k = s.down < 0 ? 1 : Math.min(1, (now - s.down)/.36); rot = -Math.PI/2*fc*(k < .8 ? ease(k/.8) : 1 - Math.sin((k - .8)/.2*Math.PI)*.06); P = {}; pk = 'down'; view = 'front'; }
  else if (now - s.upT < .5){ const k = (now - s.upT)/.5; if (k < .5) rot = -Math.PI/2*fc*(1 - ease(k/.5))*.7; P = Object.assign({}, CYCLES.kneel[0]); pk = 'getup'; }
  const f = frame(L, view, flip, pk || 'x', P, now); if (!f) return null;
  // the shadows each layer throws (as gfx/draw.js spr), then the frame
  if (DEPTH.on && !e.downed){ const SH = shadowOf(L, flip, layers); if (SH) g.drawImage(SH.c, Math.round(x + SH.x*sc), Math.round((o.gy != null ? o.gy : y) + SH.y*sc), SH.c.width*sc, SH.c.height*sc); }
  const ox = Math.round(x + kx), oy = Math.round(y);
  const place = (q, img) => { q.save(); if (rot){ q.translate(ox, oy - 3); q.rotate(rot); q.translate(-ox, -(oy - 3)); } if (sq){ q.translate(ox, oy); q.scale(sq[0], sq[1]); q.translate(-ox, -oy); }
    q.drawImage(img, ox + (f.x - L.AX)*sc, oy + (f.y - L.AY)*sc, img.width*sc, img.height*sc); q.restore(); };
  place(g, f.c); ANIM.drawn++;
  const ar = P.ar || [0, 0, 0], F = L.F, gg = R(P.g), low = P.kneel ? 3 : P.sit ? -1 : P.low || 0;
  return {tint: (q, col) => place(q, tinted(f.c, L.key + view + flip + pk, col)), arm: F ? {rot: ar[0]*fc, dx: (Math.round(ar[1] || 0) + gg[0])*fc*sc, dy: (Math.round(ar[2] || 0) + gg[1] + low - (P.up ? 1 : 0))*sc, px: ox + F.pivot[0]*fc*sc, py: oy + F.pivot[1]*sc} : null,
    pose: pk, view, x: ox, y: oy, rot};
}
/* the shadows a look's layers throw (gfx/depth.js lit), laid together once per facing so a figure costs one drawImage
   for them (kept on the look; made again only while the lit copies are still being made) */
function shadowOf(L, flip, layers){
  const k = flip ? 'shf' : 'sh'; if (L[k] !== undefined) return L[k];
  const list = []; for (const n of L.gait ? [layers[0]] : L.shadowOf){ const S = lit(n, flip); if (S === null && DEPTH.skipped) return null; if (S && S.sh) list.push([S, Math.round(-S.ax) - S.sp, Math.round(-S.ay) - S.sp]); }
  if (!list.length) return (L[k] = null);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [S, dx, dy] of list){ x0 = Math.min(x0, dx); y0 = Math.min(y0, dy); x1 = Math.max(x1, dx + S.sh.width); y1 = Math.max(y1, dy + S.sh.height); }
  const c = cv(x1 - x0, y1 - y0), q = c.getContext('2d'); for (const [S, dx, dy] of list) q.drawImage(S.sh, dx - x0, dy - y0);
  return (L[k] = {c, x: x0, y: y0});
}
const mulPose = (W, k) => { const P = {}; for (const n in W){ P[n] = Array.isArray(W[n]) ? W[n].map(v => v*k) : n === 'pull' ? Math.round(W[n]*k) : W[n]; } return P; };
/* a unit's attack and cast styles, kept on it while its look is the same (cosmetic) */
function styleFor(e, L){
  if (e.gear || e.cls && L.fam === 'hero') return heroStyle(e.cls, e.gear);
  for (const n of L.weapN) if (MON_STYLE[n]) return MON_STYLE[n];
  return L.fam === 'mon' ? 'smash' : 'slash';
}
function castFor(e, L){
  if (e.gear || e.cls && L.fam === 'hero') return heroCast(e.cls, e.gear);
  for (const n of L.weapN) if (MON_STYLE[n] === 'draw') return 'draw';
  return 'cast';
}
/* for the policing and the debug handle */
export const rigStats = () => ({looks: LOOKS.size, frames: FRAMES.size, built: ANIM.built, drawn: ANIM.drawn});
