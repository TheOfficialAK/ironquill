/* The puzzles' art (iq-m5-057), drawn by hand in canvas in the World Builder's language (.claude/skills/pixel-world-design):
   one light from the upper left (tops lit, the left face in half light, the right face in shade), hue-shifted ramps of
   four tones lightest first, coloured outlines (never black), glows outside the ramps and drawn last, and a contact
   shadow in the scene's one shadow colour under everything that stands.
   Barriers stand on their cells as solid doors (runes, a plain slab, a portcullis or a fall of rock, a warded seal, an
   iron-banded door, a locked grate, a carved face), or lie flat (deep water, a bridge over a chasm); the chasm's pit with
   its rock faces; the raised dais and gallery with their steps; the levers, the sluice wheel and the strongbox. (x, y)
   is the cell's top corner on screen, as view/world.js's S(c, r) gives it. Reads the run, never changes it. */
const R = {
  stone: ['#a9a2b6', '#7f788e', '#59526c', '#3a344c'], stoneO: '#262035',
  pale: ['#c8c0b0', '#a29a8c', '#787064', '#544c46'], paleO: '#3a3230',
  iron: ['#8c92a2', '#606676', '#3e4252', '#282a36'], ironO: '#1c1c28',
  wood: ['#b27c4a', '#8c5c36', '#603e24', '#402818'], woodO: '#2c1a12',
  rock: ['#7a6c64', '#564a4a', '#3a3036', '#241e28'],
  water: ['#5c8cba', '#3c6c9a', '#264870', '#183250'],
  gold: ['#f4d27a', '#d8a848', '#a8782c', '#6e4a1e']
};
const SHADOW = 'rgba(20,16,34,';
const GLOW = {runes: '122,232,255', seal: '255,216,138', face: '255,150,90', ember: '255,140,60'};
const P = (x, y, c, r) => [x + (c - r)*16, y + (c + r)*8];      // a point (c, r) cells from the cell's top corner
function poly(g, pts, fill, stroke){ g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(Math.round(a), Math.round(b)) : g.moveTo(Math.round(a), Math.round(b))); g.closePath(); if (fill){ g.fillStyle = fill; g.fill(); } if (stroke){ g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } }
function contact(g, x, y, w, a){ g.fillStyle = SHADOW + (a || .38) + ')'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), w, w*.45, 0, 0, 7); g.fill(); }
/* a box standing on part of a cell: [c0, c1] × [r0, r1] in cell units, h pixels tall; returns its two visible faces as
   functions face(u, v) -> screen point (u along the face, v up it) */
function box(g, x, y, c0, c1, r0, r1, h, ramp, outline){
  const top = [P(x, y, c0, r0), P(x, y, c1, r0), P(x, y, c1, r1), P(x, y, c0, r1)].map(([a, b]) => [a, b - h]);
  const left = [P(x, y, c0, r1), P(x, y, c1, r1)], right = [P(x, y, c1, r1), P(x, y, c1, r0)];
  poly(g, [left[0], left[1], [left[1][0], left[1][1] - h], [left[0][0], left[0][1] - h]], ramp[1], outline);
  poly(g, [right[0], right[1], [right[1][0], right[1][1] - h], [right[0][0], right[0][1] - h]], ramp[2], outline);
  poly(g, top, ramp[0], outline);
  const F = ([a, b]) => (u, v) => [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u - h*v];
  return {L: F(left), Rt: F(right)};
}
const dot = (g, [a, b], w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), w, h); };
/* a barrier cell, shut. look: runes | slab | bars | seal | iron | grate | face; axis: the corridor's way ([1, 0] or [0, 1],
   null for a room's doorway); variant tweaks the look (a fall of rock, a beam, gears, ember script) */
export function drawBarrier(g, x, y, look, variant, axis, now, seedN){
  const thin = axis ? (axis[0] ? [.32, .68, 0, 1] : [0, 1, .32, .68]) : [.15, .85, .15, .85], [c0, c1, r0, r1] = thin, cx = (c0 + c1)/2, cy = (r0 + r1)/2;
  const [sx, sy] = P(x, y, cx, cy); contact(g, sx, sy, 15, .42);
  if (look === 'bars' && variant === 'rockfall') return rubble(g, x, y, seedN);
  const ramp = look === 'slab' ? R.pale : look === 'iron' || (look === 'bars' && (variant === 'swollen' || variant === 'beam')) ? R.wood : look === 'grate' || look === 'bars' ? R.iron : R.stone;
  const out = ramp === R.pale ? R.paleO : ramp === R.wood ? R.woodO : ramp === R.iron ? R.ironO : R.stoneO;
  const h = look === 'grate' || look === 'bars' ? 30 : 34;
  if (look === 'grate' || (look === 'bars' && variant === 'portcullis')){      // bars before a dark gap: the gap first, then the iron
    box(g, x, y, c0, c1, r0, r1, h, ['#2e2838', '#221c2c', '#1a1624', '#120e1a'], '#120e1a');
    const fc = axis && axis[1] ? 'L' : 'Rt', B = box0(x, y, c0, c1, r0, r1, h)[fc];
    for (let u = .1; u < 1; u += .2){ const a = B(u, 0), b = B(u, 1); g.strokeStyle = R.iron[2]; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.round(a[0]), Math.round(a[1])); g.lineTo(Math.round(b[0]), Math.round(b[1])); g.stroke(); g.fillStyle = R.iron[0]; g.fillRect(Math.round(b[0]), Math.round(b[1]), 1, Math.round(a[1] - b[1])); }
    for (const v of look === 'grate' ? [.3, .65, .95] : [.5, .95]){ const a = B(0, v), b = B(1, v); g.strokeStyle = R.iron[1]; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.round(a[0]), Math.round(a[1])); g.lineTo(Math.round(b[0]), Math.round(b[1])); g.stroke(); }
    if (look === 'grate'){ const m = B(.5, .45); g.fillStyle = R.gold[3]; g.fillRect(Math.round(m[0]) - 3, Math.round(m[1]) - 2, 7, 6); g.fillStyle = R.gold[1]; g.fillRect(Math.round(m[0]) - 2, Math.round(m[1]) - 1, 5, 4); g.fillStyle = R.gold[0]; g.fillRect(Math.round(m[0]) - 2, Math.round(m[1]) - 1, 5, 1);
      g.strokeStyle = R.iron[1]; g.lineWidth = 1; g.beginPath(); g.arc(Math.round(m[0]) + .5, Math.round(m[1]) - 2, 2, Math.PI, 0); g.stroke(); g.fillStyle = R.gold[3]; g.fillRect(Math.round(m[0]), Math.round(m[1]) + 1, 1, 2); }
    return; }
  const F = box(g, x, y, c0, c1, r0, r1, h, ramp, out), faces = axis ? [axis[0] ? F.Rt : F.L] : [F.L, F.Rt];
  for (const B of faces){
    if (look === 'runes'){ const col = variant === 'ember' ? GLOW.ember : GLOW.runes, pul = .55 + .35*Math.sin(now*2.2 + seedN);
      for (let i = 0; i < 6; i++){ const u = .2 + (i % 3)*.3, v = .25 + Math.floor(i/3)*.4, m = B(u, v), w = 1 + ((seedN + i*7) % 2), hh = 2 + ((seedN + i*5) % 3);
        g.fillStyle = `rgba(${col},${(pul*.35).toFixed(2)})`; g.fillRect(Math.round(m[0]) - 2, Math.round(m[1]) - 2, w + 4, hh + 4); g.fillStyle = `rgba(${col},${pul.toFixed(2)})`; g.fillRect(Math.round(m[0]), Math.round(m[1]), w, hh); }
      if (variant === 'starlock'){ const m = B(.5, .55); g.strokeStyle = `rgba(${col},${(pul*.8).toFixed(2)})`; g.beginPath(); g.ellipse(Math.round(m[0]) + .5, Math.round(m[1]) + .5, 5, 7, 0, 0, 7); g.stroke(); } }
    else if (look === 'slab'){ const a = B(.5, 0), b = B(.5, .92); g.strokeStyle = ramp[3]; g.beginPath(); g.moveTo(Math.round(a[0]) + .5, Math.round(a[1])); g.lineTo(Math.round(b[0]) + .5, Math.round(b[1])); g.stroke(); dot(g, B(.12, .9), 1, 1, ramp[0]); dot(g, B(.85, .3), 2, 1, ramp[3]); }
    else if (look === 'seal'){ const m = B(.5, .5), pul = .5 + .4*Math.sin(now*1.6 + seedN); g.strokeStyle = `rgba(${GLOW.seal},${pul.toFixed(2)})`; g.lineWidth = 1;
      g.beginPath(); g.ellipse(Math.round(m[0]) + .5, Math.round(m[1]) + .5, 6, 8, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(Math.round(m[0]) + .5, Math.round(m[1]) - 6); g.lineTo(Math.round(m[0]) + .5, Math.round(m[1]) + 7); g.moveTo(Math.round(m[0]) - 4, Math.round(m[1]) + .5); g.lineTo(Math.round(m[0]) + 5, Math.round(m[1]) + .5); g.stroke();
      const c1p = B(.2, .85), c2p = B(.32, .6); g.strokeStyle = ramp[3]; g.beginPath(); g.moveTo(Math.round(c1p[0]), Math.round(c1p[1])); g.lineTo(Math.round(c2p[0]), Math.round(c2p[1])); g.stroke(); }
    else if (look === 'face'){ const e1 = B(.33, .68), e2 = B(.67, .68), mo = B(.5, .32), pul = .6 + .3*Math.sin(now*1.3 + seedN);
      dot(g, [e1[0] - 2, e1[1] - 1], 4, 3, ramp[3]); dot(g, [e2[0] - 2, e2[1] - 1], 4, 3, ramp[3]);
      g.fillStyle = `rgba(${GLOW.face},${pul.toFixed(2)})`; g.fillRect(Math.round(e1[0]) - 1, Math.round(e1[1]), 2, 1); g.fillRect(Math.round(e2[0]) - 1, Math.round(e2[1]), 2, 1);
      dot(g, [mo[0] - 4, mo[1] - 1], 8, 3, '#1e1828'); dot(g, [mo[0] - 4, mo[1] - 2], 8, 1, ramp[0]); const nz = B(.5, .5); dot(g, [nz[0], nz[1] - 2], 1, 4, ramp[0]); }
    else if (ramp === R.wood){      // an iron-banded door (and a swollen one, a beamed one): planks, bands, studs
      for (let u = .25; u < 1; u += .25){ const a = B(u, 0), b = B(u, 1); g.strokeStyle = ramp[3]; g.beginPath(); g.moveTo(Math.round(a[0]) + .5, Math.round(a[1])); g.lineTo(Math.round(b[0]) + .5, Math.round(b[1])); g.stroke(); }
      if (variant !== 'swollen') for (const v of [.25, .75]){ const a = B(0, v), b = B(1, v); g.strokeStyle = R.iron[2]; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.round(a[0]), Math.round(a[1])); g.lineTo(Math.round(b[0]), Math.round(b[1])); g.stroke(); g.lineWidth = 1;
        for (let u = .15; u < 1; u += .35) dot(g, B(u, v + .02), 1, 1, R.iron[0]); }
      if (variant === 'gears'){ const m = B(.5, .5); g.strokeStyle = R.iron[1]; g.lineWidth = 2; g.beginPath(); g.arc(Math.round(m[0]), Math.round(m[1]), 5, 0, 7); g.stroke(); g.lineWidth = 1; for (let k = 0; k < 6; k++){ const a = k*Math.PI/3; dot(g, [m[0] + Math.cos(a)*7, m[1] + Math.sin(a)*7], 2, 2, R.iron[2]); } }
      if (variant === 'beam'){ const a = B(-.1, .2), b = B(1.1, .85); g.strokeStyle = R.wood[3]; g.lineWidth = 4; g.beginPath(); g.moveTo(Math.round(a[0]), Math.round(a[1])); g.lineTo(Math.round(b[0]), Math.round(b[1])); g.stroke(); g.strokeStyle = R.wood[1]; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(a[0]), Math.round(a[1]) - 2); g.lineTo(Math.round(b[0]), Math.round(b[1]) - 2); g.stroke(); } }
  }
}
/* the faces of a box without drawing it (bars before a gap) */
function box0(x, y, c0, c1, r0, r1, h){ const left = [P(x, y, c0, r1), P(x, y, c1, r1)], right = [P(x, y, c1, r1), P(x, y, c1, r0)];
  const F = ([a, b]) => (u, v) => [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u - h*v]; return {L: F(left), Rt: F(right)}; }
/* a fall of rock: boulders heaped, lit from the upper left */
function rubble(g, x, y, s){
  const rocks = [[.3, .4, 7, 6], [.65, .35, 8, 7], [.45, .7, 9, 8], [.75, .75, 6, 5], [.5, .45, 6, 9]];
  rocks.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  for (const [c, r, w, h] of rocks){ const [px, py] = P(x, y, c, r), k = (s + Math.round(c*10)) % 2;
    g.fillStyle = R.rock[3]; g.beginPath(); g.ellipse(Math.round(px), Math.round(py - h*.6), w + 1, h + 1, 0, 0, 7); g.fill();
    g.fillStyle = R.rock[2]; g.beginPath(); g.ellipse(Math.round(px), Math.round(py - h*.6), w, h, 0, 0, 7); g.fill();
    g.fillStyle = R.rock[1]; g.beginPath(); g.ellipse(Math.round(px - w*.25), Math.round(py - h*.85), w*.7, h*.6, 0, 0, 7); g.fill();
    g.fillStyle = R.rock[0]; g.fillRect(Math.round(px - w*.5), Math.round(py - h*1.3), 2 + k, 1); }
}
/* the pit under a chasm cell: dark depths and the rock faces that drop from its back edges */
export function drawPit(g, x, y, backN, backW, now){
  const dia = [P(x, y, 0, 0), P(x, y, 1, 0), P(x, y, 1, 1), P(x, y, 0, 1)];
  g.save(); g.beginPath(); dia.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.clip();
  g.fillStyle = '#0c0a12'; g.fill();
  const face = (a, b) => { const D = 14; poly(g, [a, b, [b[0], b[1] + D*.45], [a[0], a[1] + D*.45]], R.rock[1]); poly(g, [[a[0], a[1] + D*.45], [b[0], b[1] + D*.45], [b[0], b[1] + D], [a[0], a[1] + D]], R.rock[2]);
    poly(g, [[a[0], a[1] + D], [b[0], b[1] + D], [b[0], b[1] + D*1.6], [a[0], a[1] + D*1.6]], R.rock[3]); g.fillStyle = R.rock[0]; g.fillRect(Math.round(Math.min(a[0], b[0])), Math.round(Math.min(a[1], b[1])), Math.round(Math.abs(b[0] - a[0])), 1); };
  if (backN) face(P(x, y, 0, 0), P(x, y, 1, 0));
  if (backW) face(P(x, y, 0, 1), P(x, y, 0, 0));
  g.restore();
}
/* deep water filling a passage: dark, rippling, a glint or two */
export function drawDeepWater(g, x, y, now, s){
  const dia = [P(x, y, 0, 0), P(x, y, 1, 0), P(x, y, 1, 1), P(x, y, 0, 1)];
  poly(g, dia, R.water[2]); poly(g, [P(x, y, .1, .1), P(x, y, .9, .1), P(x, y, .9, .9), P(x, y, .1, .9)], R.water[3]);
  for (let k = 0; k < 2; k++){ const t = (now*.35 + k*.5 + s*.13) % 1, [a, b] = P(x, y, .2 + .6*t, .3 + .4*((k + s) % 2)); g.fillStyle = `rgba(207,230,255,${(.5*(1 - t)).toFixed(2)})`; g.fillRect(Math.round(a) - 2, Math.round(b), 4, 1); }
  const [gx, gy] = P(x, y, .35, .25); g.fillStyle = R.water[0]; g.fillRect(Math.round(gx), Math.round(gy), 3, 1);
}
/* a bridge cell over the chasm: planks across, a rope or a stone kerb along the outer sides; shut (unsafe) shows gaps */
export function drawBridge(g, x, y, axis, variant, unsafe, sideA, sideB, s){
  drawPit(g, x, y, false, false);
  const along = axis && axis[0] ? 'c' : 'r', ramp = variant === 'stone' ? R.stone : R.wood, out = variant === 'stone' ? R.stoneO : R.woodO;
  for (let k = 0; k < 4; k++){ if (unsafe && (s + k) % 3 === 0) continue; const a = k/4 + .03, b = (k + 1)/4 - .03;
    const q = along === 'c' ? [P(x, y, a, 0), P(x, y, b, 0), P(x, y, b, 1), P(x, y, a, 1)] : [P(x, y, 0, a), P(x, y, 1, a), P(x, y, 1, b), P(x, y, 0, b)];
    poly(g, q, ramp[(k + s) % 2 ? 1 : 0], out); }
  for (const [on, v] of [[sideA, 0], [sideB, 1]]){ if (!on) continue; const a = along === 'c' ? P(x, y, 0, v) : P(x, y, v, 0), b = along === 'c' ? P(x, y, 1, v) : P(x, y, v, 1);
    if (variant === 'stone'){ poly(g, [a, b, [b[0], b[1] - 3], [a[0], a[1] - 3]], R.stone[1], R.stoneO); continue; }
    g.fillStyle = R.wood[3]; g.fillRect(Math.round(a[0]), Math.round(a[1]) - 9, 2, 9); g.strokeStyle = variant === 'rope' ? '#c8b088' : R.wood[1]; g.lineWidth = 1;
    g.beginPath(); g.moveTo(Math.round(a[0]) + .5, Math.round(a[1]) - 8); g.quadraticCurveTo((a[0] + b[0])/2, (a[1] + b[1])/2 - 5, Math.round(b[0]) + .5, Math.round(b[1]) - 8); g.stroke(); }
}
/* a raised cell (the lair's dais, a great hall's gallery): its step faces where it meets the floor below; the top is the
   caller's floor drawn lifted */
export const EL = 6;
export function drawDaisFaces(g, x, y, faceL, faceR){
  const step = (a, b, col1, col2) => { poly(g, [[a[0], a[1] - EL], [b[0], b[1] - EL], [b[0], b[1] - EL/2], [a[0], a[1] - EL/2]], col1); poly(g, [[a[0], a[1] - EL/2], [b[0], b[1] - EL/2], b, a], col2);
    g.fillStyle = 'rgba(232,224,240,.35)'; g.fillRect(Math.round(Math.min(a[0], b[0])), Math.round(Math.min(a[1], b[1]) - EL), Math.round(Math.abs(b[0] - a[0])), 1); };
  if (faceL) step(P(x, y, 0, 1), P(x, y, 1, 1), R.stone[1], R.stone[2]);
  if (faceR) step(P(x, y, 1, 1), P(x, y, 1, 0), R.stone[2], R.stone[3]);
}
/* a wall lever on its stone post: up (0) to down (1) */
export function drawLever(g, x, y, pulled, now){
  contact(g, x, y, 6, .4);
  g.fillStyle = R.stoneO; g.fillRect(Math.round(x) - 4, Math.round(y) - 12, 8, 13); g.fillStyle = R.stone[2]; g.fillRect(Math.round(x) - 3, Math.round(y) - 11, 6, 11); g.fillStyle = R.stone[1]; g.fillRect(Math.round(x) - 3, Math.round(y) - 11, 3, 11); g.fillStyle = R.stone[0]; g.fillRect(Math.round(x) - 3, Math.round(y) - 11, 6, 1);
  const a = -Math.PI/2 + (pulled - .5)*1.6, px = Math.round(x), py = Math.round(y) - 9, ex = px + Math.cos(a)*10, ey = py + Math.sin(a)*10;
  g.strokeStyle = R.iron[2]; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke(); g.lineWidth = 1;
  g.fillStyle = R.wood[1]; g.fillRect(Math.round(ex) - 2, Math.round(ey) - 2, 4, 4); g.fillStyle = R.wood[0]; g.fillRect(Math.round(ex) - 2, Math.round(ey) - 2, 4, 1);
}
/* a sluice wheel on its frame; turning while worked */
export function drawSluice(g, x, y, turn){
  contact(g, x, y, 9, .4); const cx = Math.round(x), cy = Math.round(y) - 12;
  g.fillStyle = R.wood[3]; g.fillRect(cx - 9, cy - 2, 2, 14); g.fillRect(cx + 7, cy - 2, 2, 14);
  g.strokeStyle = R.iron[3]; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.stroke(); g.strokeStyle = R.iron[1]; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 7, Math.PI, Math.PI*1.6); g.stroke();
  for (let k = 0; k < 4; k++){ const a = turn + k*Math.PI/4; g.strokeStyle = R.iron[2]; g.beginPath(); g.moveTo(cx - Math.cos(a)*7, cy - Math.sin(a)*7); g.lineTo(cx + Math.cos(a)*7, cy + Math.sin(a)*7); g.stroke(); }
  g.fillStyle = R.iron[0]; g.fillRect(cx - 1, cy - 1, 2, 2);
}
/* a strongbox: iron-bound, its lid shut or thrown back */
export function drawStash(g, x, y, open){
  contact(g, x, y + 1, 9, .42);
  box(g, x - 16, y - 8, .3, .7, .3, .7, 9, R.wood, R.woodO);
  const F = box0(x - 16, y - 8, .3, .7, .3, .7, 9); for (const B of [F.L, F.Rt]){ const a = B(.15, 0), b = B(.15, 1), c = B(.85, 0), d2 = B(.85, 1); g.strokeStyle = R.iron[2]; g.beginPath(); g.moveTo(Math.round(a[0]) + .5, Math.round(a[1])); g.lineTo(Math.round(b[0]) + .5, Math.round(b[1])); g.moveTo(Math.round(c[0]) + .5, Math.round(c[1])); g.lineTo(Math.round(d2[0]) + .5, Math.round(d2[1])); g.stroke(); }
  const m = F.L(.5, .55); g.fillStyle = R.gold[1]; g.fillRect(Math.round(m[0]) - 1, Math.round(m[1]) - 1, 3, 3);
  if (open){ const [a, b] = P(x - 16, y - 8, .3, .3), [c] = P(x - 16, y - 8, .7, .3); poly(g, [[a, b - 9], [c, b - 5 - 9], [c, b - 5 - 17], [a, b - 17]], R.wood[2], R.woodO);
    const [ix, iy] = P(x - 16, y - 8, .5, .5); g.fillStyle = '#2a1e18'; g.fillRect(Math.round(ix) - 4, Math.round(iy) - 10, 8, 3); }
}
