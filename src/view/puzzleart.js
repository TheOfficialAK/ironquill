/* The puzzles' art (iq-m5-057), drawn by hand in canvas in the World Builder's language (.claude/skills/pixel-world-design):
   one light from the upper left (tops lit, the left face in half light, the right face in shade), hue-shifted ramps of
   four tones lightest first, coloured outlines (never black), glows outside the ramps and drawn last, and a contact
   shadow in the scene's one shadow colour under everything that stands.
   Barriers stand on their cells as solid doors (runes, a plain slab, a portcullis or a fall of rock, a warded seal, an
   iron-banded door, a locked grate, a carved face), or lie flat (deep water); the chasm and its bridge are view/pitart.js's; the raised dais and gallery with their steps; the levers, the sluice wheel and the strongbox. (x, y)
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
  const thin = axis ? (axis[0] ? [.32, .68, 0, 1] : [0, 1, .32, .68]) : [.06, .94, .06, .94], [c0, c1, r0, r1] = thin, cx = (c0 + c1)/2, cy = (r0 + r1)/2;
  const [sx, sy] = P(x, y, cx, cy); contact(g, sx, sy, 15, .42);
  if (EPIC_LOOKS.has(look)) return drawEpicBarrier(g, x, y, look, variant, axis, now, seedN, thin);      // the epic quests' own (E4)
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
/* (the chasm's pit and its bridge: view/pitart.js, iq-m5-059) */
/* deep water filling a passage: one body of dark water over the whole flooded stretch (iq-m5-321; the user, 18 Nov: two
   squares side by side "meant to look like steps going down or something? it's a repeated design"): each cell its
   deep middle with no rim of its own, a shallower band, the wet line and a lit lip only on a side that meets dry floor
   (wet: [north, east, south, west], whether the neighbour is water too), so cells of water join with no seam; ripples
   and a glint */
export function drawDeepWater(g, x, y, now, s, wet){ wet = wet || [false, false, false, false];
  poly(g, [P(x, y, 0, 0), P(x, y, 1, 0), P(x, y, 1, 1), P(x, y, 0, 1)], R.water[3]);
  const B = .2, side = [[[0, 0], [1, 0], [1, B], [0, B]], [[1 - B, 0], [1, 0], [1, 1], [1 - B, 1]], [[0, 1 - B], [1, 1 - B], [1, 1], [0, 1]], [[0, 0], [B, 0], [B, 1], [0, 1]]],
    lip = [[[0, 0], [1, 0]], [[1, 0], [1, 1]], [[0, 1], [1, 1]], [[0, 0], [0, 1]]];
  for (let k = 0; k < 4; k++) if (!wet[k]){ poly(g, side[k].map(([c, r]) => P(x, y, c, r)), R.water[2]);
    const [[c0, r0], [c1, r1]] = lip[k], a = P(x, y, c0, r0), b2 = P(x, y, c1, r1); g.strokeStyle = k < 2 ? R.water[0] : R.water[1]; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(a[0]) + .5, Math.round(a[1]) + .5); g.lineTo(Math.round(b2[0]) + .5, Math.round(b2[1]) + .5); g.stroke(); }
  for (let k = 0; k < 2; k++){ const t = (now*.35 + k*.5 + s*.13) % 1, [a, b] = P(x, y, .2 + .6*t, .3 + .4*((k + s) % 2)); g.fillStyle = `rgba(207,230,255,${(.45*(1 - t)).toFixed(2)})`; g.fillRect(Math.round(a) - 2, Math.round(b), 4, 1); }
  if (s % 3 === 0){ const [gx, gy] = P(x, y, .35 + (s % 2)*.3, .25 + (s % 5)*.1); g.fillStyle = R.water[0]; g.fillRect(Math.round(gx), Math.round(gy), 3, 1); }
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

/* ------------------------------------------------------------------ the epic quests' puzzles (E4), by hand at the same
   standard: one light from the upper left, four-tone ramps lightest first, coloured outlines, glows drawn last */
const RE = {
  kstone: ['#b4aca4', '#938b84', '#746d69', '#57514f'], kstoneO: '#2c2628',      // the Mattock Kings' squared stone
  ice: ['#e8f6ff', '#b4daf2', '#82b4dc', '#5a86b4'], iceO: '#2c4466',
  greystone: ['#c8c6c0', '#a09e9a', '#7a7a7c', '#55565e'], greyO: '#2e2f38',
  rot: ['#9a8a7a', '#74685e', '#524a46', '#363034'], rotO: '#221c22',
  bronze: ['#e6b46a', '#b8823e', '#86582a', '#56381e'], snow: ['#ffffff', '#e2eef8', '#bcd2e6', '#94acc6']
};
const LAMP = '255,190,90', SAP = '170,230,120', BELL = '200,230,255';
const pt = (g, [a, b], col, w, h) => { g.fillStyle = col; g.fillRect(Math.round(a), Math.round(b), w || 1, h || 1); };
const seg = (g, a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w || 1; g.beginPath(); g.moveTo(Math.round(a[0]) + .5, Math.round(a[1]) + .5); g.lineTo(Math.round(b[0]) + .5, Math.round(b[1]) + .5); g.stroke(); g.lineWidth = 1; };
const halo = (g, [a, b], col, k, rr) => { g.fillStyle = `rgba(${col},${(k*.28).toFixed(2)})`; g.fillRect(Math.round(a) - rr, Math.round(b) - rr, rr*2 + 1, rr*2 + 1); g.fillStyle = `rgba(${col},${k.toFixed(2)})`; g.fillRect(Math.round(a), Math.round(b), 1, 1); };
export const EPIC_LOOKS = new Set(['cairn', 'lampscript', 'lampdoor', 'shutter', 'cage', 'stones', 'roots', 'bellwheel']);
export function drawEpicBarrier(g, x, y, look, variant, axis, now, seedN, thin){
  const [c0, c1, r0, r1] = thin;
  if (look === 'cairn'){      // a cairn of stacked fell-stones in the cloud, and the next one faint beyond it
    const stones = [[.5, .5, 9, 4], [.45, .48, 7, 4], [.55, .47, 6, 3], [.5, .46, 4, 3]]; let lift = 0;
    for (let i = 0; i < stones.length; i++){ const [c, r, w, h] = stones[i], [px, py] = P(x, y, c, r);
      g.fillStyle = RE.greyO; g.fillRect(Math.round(px - w/2) - 1, Math.round(py - lift - h) - 1, w + 2, h + 2);
      g.fillStyle = RE.greystone[2]; g.fillRect(Math.round(px - w/2), Math.round(py - lift - h), w, h);
      g.fillStyle = RE.greystone[1]; g.fillRect(Math.round(px - w/2), Math.round(py - lift - h), Math.ceil(w*.55), h - 1);
      g.fillStyle = RE.greystone[0]; g.fillRect(Math.round(px - w/2) + 1, Math.round(py - lift - h), Math.ceil(w*.4), 1);
      g.fillStyle = RE.snow[1]; g.fillRect(Math.round(px - w/2) + 1, Math.round(py - lift - h) - 1, w - 2, 1); lift += h; }
    const drift = (Math.sin(now*.5 + seedN) + 1)*.5, [mx, my] = P(x, y, .5, .5);
    g.fillStyle = `rgba(230,236,244,${(.18 + .14*drift).toFixed(2)})`; g.fillRect(Math.round(mx) - 14, Math.round(my) - 22, 28, 10); g.fillRect(Math.round(mx) - 10, Math.round(my) - 30, 20, 8);
    return; }
  if (look === 'stones'){      // two singing stones, grey and lichened, their song a shimmer between them
    for (const [c, r, h] of [[c0 + .15, r0 + .2, 28], [c1 - .15, r1 - .2, 24]]){ const [px, py] = P(x, y, c, r); contact(g, px, py, 6, .4);
      poly(g, [[px - 4, py], [px - 3, py - h], [px + 1, py - h - 3], [px + 4, py - h + 2], [px + 4, py]], RE.greystone[1], RE.greyO);
      poly(g, [[px + 1, py - h - 3], [px + 4, py - h + 2], [px + 4, py], [px + 1, py]], RE.greystone[2]);
      pt(g, [px - 2, py - h + 4], RE.greystone[0], 1, h - 8); pt(g, [px - 1, py - 10], '#b8b464', 2, 1); pt(g, [px + 2, py - 16], '#a8a456', 1, 2); }
    const k = .45 + .35*Math.sin(now*3 + seedN), [a, b] = P(x, y, c0 + .15, r0 + .2), [c, d] = P(x, y, c1 - .15, r1 - .2);
    for (let i = 0; i < 5; i++){ const t = ((now*.6 + i/5) % 1), px = a + (c - a)*t, py = b + (d - b)*t - 14 - Math.sin(t*Math.PI)*6; halo(g, [px, py], BELL, k*(1 - Math.abs(t - .5)), 1); }
    return; }
  if (look === 'roots'){      // grey rotting roots knotted across the way, rot weeping from them, their sickly glow
    const R0 = RE.rot, s = seedN;
    for (let i = 0; i < 4; i++){ const a = P(x, y, c0 + (i % 2 ? .1 : .9), r0 + .2*i), b = P(x, y, c1 - (i % 2 ? .1 : .9), r1 - .2*i), up = 10 + 6*((s + i) % 3);
      for (let k = 0; k <= 10; k++){ const t = k/10, px = a[0] + (b[0] - a[0])*t, py = a[1] + (b[1] - a[1])*t - Math.sin(t*Math.PI)*up;
        g.fillStyle = R0[3]; g.fillRect(Math.round(px) - 2, Math.round(py) - 1, 5, 4); g.fillStyle = R0[i % 2 ? 1 : 2]; g.fillRect(Math.round(px) - 2, Math.round(py) - 1, 4, 3); g.fillStyle = R0[0]; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 1); } }
    const k = .4 + .3*Math.sin(now*1.7 + s); for (const [c, r] of [[.3, .5], [.62, .44], [.5, .7]]){ const [px, py] = P(x, y, c, r); halo(g, [px, py - 10], SAP, k, 1); pt(g, [px, py - 8], '#6a7a3a', 1, 3); }
    return; }
  if (look === 'bellwheel'){      // a frame of rimed timber, a bronze bell on its wheel, icicles from the yoke
    const [px, py] = P(x, y, .5, .5); contact(g, px, py, 14, .4);
    for (const dx of [-11, 10]){ g.fillStyle = R.woodO; g.fillRect(Math.round(px + dx) - 1, Math.round(py) - 36, 4, 37); g.fillStyle = R.wood[dx < 0 ? 1 : 2]; g.fillRect(Math.round(px + dx), Math.round(py) - 35, 2, 35); }
    g.fillStyle = R.wood[0]; g.fillRect(Math.round(px) - 12, Math.round(py) - 37, 25, 2); g.fillStyle = RE.snow[0]; g.fillRect(Math.round(px) - 12, Math.round(py) - 38, 25, 1);
    const sw = Math.sin(now*.3 + seedN)*.06; g.strokeStyle = R.iron[2]; g.lineWidth = 2; g.beginPath(); g.arc(Math.round(px) + 12, Math.round(py) - 30, 5, 0, 7); g.stroke(); g.lineWidth = 1;
    poly(g, [[px - 6 + sw*10, py - 34], [px + 6 + sw*10, py - 34], [px + 8, py - 18], [px - 8, py - 18]], RE.bronze[1], RE.bronze[3]);
    poly(g, [[px + 1, py - 34], [px + 6, py - 34], [px + 8, py - 18], [px + 2, py - 18]], RE.bronze[2]);
    pt(g, [px - 5, py - 32], RE.bronze[0], 2, 12); pt(g, [px - 9, py - 19], RE.bronze[1], 18, 2); pt(g, [px - 1, py - 17], R.iron[2], 2, 3);
    for (let i = -10; i <= 10; i += 3){ const L = 2 + ((i + seedN*3) & 3); pt(g, [px + i, py - 35], RE.ice[1], 1, L); }
    pt(g, [px - 7, py - 28], RE.snow[1], 3, 1); pt(g, [px + 3, py - 31], RE.snow[1], 3, 1);
    return; }
  const ramp = look === 'cage' ? R.iron : RE.kstone, out = look === 'cage' ? R.ironO : RE.kstoneO, h = look === 'cage' ? 36 : 38;
  if (look === 'cage'){      // the shaft's mouth, dark, and the iron cage hanging in it on its chain
    box(g, x, y, c0, c1, r0, r1, 4, RE.kstone, RE.kstoneO);
    const [px, py] = P(x, y, (c0 + c1)/2, (r0 + r1)/2), bob = Math.round(Math.sin(now*.8 + seedN));
    g.fillStyle = '#16121c'; g.beginPath(); g.ellipse(Math.round(px), Math.round(py) - 2, 12, 5, 0, 0, 7); g.fill();
    seg(g, [px, py - 44], [px, py - 30 + bob], R.iron[2]);
    for (let k = 0; k < 7; k++) pt(g, [px - 7 + k*2.3, py - 30 + bob], R.iron[k < 3 ? 1 : 2], 1, 20);
    pt(g, [px - 8, py - 31 + bob], R.iron[0], 17, 2); pt(g, [px - 8, py - 11 + bob], R.iron[2], 17, 2); pt(g, [px - 8, py - 21 + bob], R.iron[1], 17, 1);
    pt(g, [px - 9, py - 31 + bob], R.ironO, 1, 22); pt(g, [px + 9, py - 31 + bob], R.ironO, 1, 22);
    return; }
  // a door of the Mattock Kings: great squared blocks, a lintel, and over it the lamp-script, the lamps, the shutter's sun
  const F = box(g, x, y, c0, c1, r0, r1, h, ramp, out), faces = axis ? [axis[0] ? F.Rt : F.L] : [F.L, F.Rt];
  for (const B of faces){
    for (const v of [.33, .66]){ const a = B(0, v), b = B(1, v); seg(g, a, b, ramp[3]); }      // the coursing of its blocks
    { const a = B(.5, 0), b = B(.5, .33); seg(g, a, b, ramp[3]); const c = B(.3, .33), d = B(.3, .66); seg(g, c, d, ramp[3]); const e = B(.7, .66), f2 = B(.7, 1); seg(g, e, f2, ramp[3]); }
    { const a = B(.05, .9), b = B(.95, .9); seg(g, a, b, ramp[0]); }      // the lintel's lit edge
    if (look === 'lampscript' || look === 'lampdoor'){ const n = look === 'lampscript' ? 6 : 3, pul = .55 + .35*Math.sin(now*2 + seedN);
      for (let i = 0; i < n; i++){ const u = .18 + (i % 3)*.32, v = look === 'lampscript' ? .5 + Math.floor(i/3)*.22 : .62, m = B(u, v);
        pt(g, [m[0] - 1, m[1] - 1], '#141016', 3, 3); const lit = ((i*7 + seedN) % 3) !== 0 || look === 'lampdoor'; if (lit) halo(g, [m[0], m[1]], LAMP, pul*(look === 'lampdoor' ? .5 : 1), 1); else pt(g, [m[0], m[1]], RE.bronze[3]); } }
    else if (look === 'shutter'){ const m = B(.5, .55), k = .5 + .3*Math.sin(now*.7 + seedN);      // a carved sun, and a thin bar of daylight across it from above
      g.strokeStyle = RE.kstone[0]; g.beginPath(); g.arc(Math.round(m[0]) + .5, Math.round(m[1]) + .5, 4, 0, 7); g.stroke();
      for (let a = 0; a < 8; a++) pt(g, [m[0] + Math.cos(a*Math.PI/4)*7, m[1] + Math.sin(a*Math.PI/4)*7], RE.kstone[3]);
      g.fillStyle = `rgba(255,244,210,${(k*.35).toFixed(2)})`; g.fillRect(Math.round(m[0]) - 2, Math.round(m[1]) - 30, 4, 30); }
  }
}
/* a floor lamp of the Mattock Kings (relight's device): a squat bronze lamp on a stone foot, lit once worked */
export function drawFloorLamp(g, x, y, lit, now){
  contact(g, x, y, 6, .42);
  g.fillStyle = RE.kstoneO; g.fillRect(Math.round(x) - 4, Math.round(y) - 9, 9, 10); g.fillStyle = RE.kstone[1]; g.fillRect(Math.round(x) - 3, Math.round(y) - 8, 4, 8); g.fillStyle = RE.kstone[2]; g.fillRect(Math.round(x) + 1, Math.round(y) - 8, 3, 8); g.fillStyle = RE.kstone[0]; g.fillRect(Math.round(x) - 3, Math.round(y) - 9, 7, 1);
  g.fillStyle = RE.bronze[3]; g.fillRect(Math.round(x) - 4, Math.round(y) - 13, 9, 4); g.fillStyle = RE.bronze[1]; g.fillRect(Math.round(x) - 3, Math.round(y) - 13, 5, 3); g.fillStyle = RE.bronze[0]; g.fillRect(Math.round(x) - 3, Math.round(y) - 13, 3, 1);
  if (lit > .5){ const f = .7 + .3*Math.sin(now*11 + x); g.fillStyle = `rgba(${LAMP},.3)`; g.fillRect(Math.round(x) - 3, Math.round(y) - 20, 7, 7); g.fillStyle = `rgba(255,214,120,${f.toFixed(2)})`; g.fillRect(Math.round(x), Math.round(y) - 17, 1, 3); g.fillStyle = '#fff4d0'; g.fillRect(Math.round(x), Math.round(y) - 15, 1, 1); }
}
/* a counterweight of the cage lift: a stack of iron-banded stone blocks hung on its chain from a wheel */
export function drawWeight(g, x, y, pulled){
  contact(g, x, y, 6, .4); const up = Math.round((pulled || 0)*5);
  g.fillStyle = R.woodO; g.fillRect(Math.round(x) - 7, Math.round(y) - 26, 2, 27); g.fillRect(Math.round(x) + 6, Math.round(y) - 26, 2, 27); g.fillStyle = R.wood[1]; g.fillRect(Math.round(x) - 7, Math.round(y) - 27, 15, 2);
  g.strokeStyle = R.iron[2]; g.beginPath(); g.arc(Math.round(x) + .5, Math.round(y) - 24, 3, 0, 7); g.stroke(); seg(g, [x, y - 21], [x, y - 14 - up], R.iron[1]);
  for (let i = 0; i < 2; i++){ const yy = Math.round(y) - 13 + i*6 - up; g.fillStyle = RE.kstoneO; g.fillRect(Math.round(x) - 4, yy, 9, 6); g.fillStyle = RE.kstone[1]; g.fillRect(Math.round(x) - 3, yy + 1, 4, 4); g.fillStyle = RE.kstone[2]; g.fillRect(Math.round(x) + 1, yy + 1, 3, 4); g.fillStyle = R.iron[2]; g.fillRect(Math.round(x) - 4, yy + 2, 9, 1); }
}
