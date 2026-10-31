/* The quest dungeons' art (iq-m5-058), drawn by hand in canvas in the World Builder's language
   (.claude/skills/pixel-world-design): one light from the upper left (tops lit, the left face in half light, the right
   in shade), hue-shifted ramps of four tones lightest first, coloured outlines (never black), glows outside the ramps and
   drawn last, and a contact shadow in the scene's one shadow colour under everything that stands.
   - the captive's cell: an iron cage on a stone footing with a shackle chain to a ring in the floor (open: its door
     swung out, the shackles empty), a barred cell's corner, a fall of rock with a dark gap, or a knot of roots;
   - what an escort came for: an inscribed standing stone (read), a lidded tomb with a saint's carving (bless), a carved
     door in the rock that wants a verse (sing); a soft glow wakes on it as the work is done;
   - the thieves' cache: sacks, a bedroll, a dark lantern and an iron-bound strongbox with a hasp (open: the lid up and
     sacking spilled).
   Symmetric from the camera's two sides, so one drawing serves every facing in the iso view; the cage's door and the
   cache's box are turned towards the way the party came (flip). (x, y) is the cell's top corner on screen, as
   view/world.js's S(c, r) gives it. Reads the run, never changes it. */
const R = {
  stone: ['#a9a2b6', '#7f788e', '#59526c', '#3a344c'], stoneO: '#262035',
  iron: ['#8c92a2', '#606676', '#3e4252', '#282a36'], ironO: '#1c1c28',
  rust: ['#b07a52', '#8a5638', '#603a28', '#3e261c'],
  wood: ['#b27c4a', '#8c5c36', '#603e24', '#402818'], woodO: '#2c1a12',
  rock: ['#7a6c64', '#564a4a', '#3a3036', '#241e28'], rockO: '#1c1620',
  root: ['#8a6a48', '#6a4c34', '#4a3424', '#2e2018'], rootO: '#1e140e',
  sack: ['#c8b48a', '#a08c66', '#76664a', '#4c4232'], sackO: '#2e281e',
  cloth: ['#6a8ab0', '#4a6a90', '#344c6a', '#22324a'],
  gold: ['#f4d27a', '#d8a848', '#a8782c', '#6e4a1e']
};
const SHADOW = 'rgba(20,16,34,';
const GLOW = {read: '150,220,255', bless: '255,226,150', sing: '190,170,255', lamp: '255,190,110'};
const P = (x, y, c, r) => [x + (c - r)*16, y + (c + r)*8];
function poly(g, pts, fill, stroke){ g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(Math.round(a), Math.round(b)) : g.moveTo(Math.round(a), Math.round(b))); g.closePath(); if (fill){ g.fillStyle = fill; g.fill(); } if (stroke){ g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } }
function contact(g, x, y, w, a){ g.fillStyle = SHADOW + (a || .38) + ')'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), w, w*.45, 0, 0, 7); g.fill(); }
/* a box on part of a cell, h pixels tall, lit from the upper left; returns its faces as (u, v) -> point */
function box(g, x, y, c0, c1, r0, r1, h, ramp, out){
  const top = [P(x, y, c0, r0), P(x, y, c1, r0), P(x, y, c1, r1), P(x, y, c0, r1)].map(([a, b]) => [a, b - h]);
  const L = [P(x, y, c0, r1), P(x, y, c1, r1)], Rt = [P(x, y, c1, r1), P(x, y, c1, r0)];
  poly(g, [L[0], L[1], [L[1][0], L[1][1] - h], [L[0][0], L[0][1] - h]], ramp[1], out);
  poly(g, [Rt[0], Rt[1], [Rt[1][0], Rt[1][1] - h], [Rt[0][0], Rt[0][1] - h]], ramp[2], out);
  poly(g, top, ramp[0], out);
  const F = ([a, b]) => (u, v) => [a[0] + (b[0] - a[0])*u, a[1] + (b[1] - a[1])*u - h*v];
  return {L: F(L), Rt: F(Rt), top};
}
const line = (g, a, b, col, w) => { g.strokeStyle = col; g.lineWidth = w || 1; g.beginPath(); g.moveTo(Math.round(a[0]) + .5, Math.round(a[1]) + .5); g.lineTo(Math.round(b[0]) + .5, Math.round(b[1]) + .5); g.stroke(); };
const px = (g, a, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(a[0]), Math.round(a[1]), w, h); };
function glow(g, x, y, r, rgb, a){ const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${rgb},${a})`); G.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = G; g.fillRect(x - r, y - r, r*2, r*2); }

/* ---------------------------------------------------------------- the captive's cell. back: draw the parts behind the
   captive (call before the people), front: the parts before them (call after); open: freed */
export function drawCell(g, x, y, style, open, now, part){
  const back = part !== 'front', front = part !== 'back';
  if (style === 'rockfall') return rocks(g, x, y, open, back, front);
  if (style === 'roots') return roots(g, x, y, open, back, front, now);
  const cell = style === 'cell', [cx, cy] = P(x, y, .5, .5);
  if (back){ contact(g, cx, cy, 20, .4);
    box(g, x, y, .02, .98, .02, .98, 3, R.stone, R.stoneO);      // its stone footing
    // the floor ring and the shackle chain, left lying when they are free
    const ring = P(x, y, .35, .3); g.strokeStyle = R.iron[2]; g.lineWidth = 1; g.beginPath(); g.ellipse(ring[0] + .5, ring[1] - 3 + .5, 2, 1, 0, 0, 7); g.stroke();
    const end = open ? P(x, y, .72, .62) : P(x, y, .52, .5); for (let i = 0; i <= 5; i++){ const k = i/5, p = [ring[0] + (end[0] - ring[0])*k, ring[1] - 3 + (end[1] - ring[1])*k + Math.sin(k*3.1)*1.5]; px(g, p, 1, 1, i % 2 ? R.iron[1] : R.iron[0]); }
    if (open){ const s = P(x, y, .74, .64); px(g, [s[0] - 2, s[1] - 4], 4, 2, R.iron[1]); px(g, [s[0] - 2, s[1] - 4], 4, 1, R.iron[0]); }
    // the bars on the far sides (behind whoever is held)
    bars(g, x, y, [[.06, .06], [.94, .06]], 30, cell); bars(g, x, y, [[.06, .06], [.06, .94]], 30, cell); }
  if (front){
    bars(g, x, y, [[.94, .06], [.94, .94]], 30, cell);
    if (open){ const h0 = P(x, y, .06, .94), d1 = P(x, y, -.5, 1.25); for (let k = 0; k <= 4; k++){ const u = k/4, a = [h0[0] + (d1[0] - h0[0])*u, h0[1] + (d1[1] - h0[1])*u]; line(g, a, [a[0], a[1] - 30], R.iron[2], 2); px(g, [a[0] + 1, a[1] - 30], 1, 30, R.iron[0]); } line(g, [h0[0], h0[1] - 15], [d1[0], d1[1] - 15], R.iron[1], 2); line(g, [h0[0], h0[1] - 29], [d1[0], d1[1] - 29], R.iron[1], 2); }
    else { bars(g, x, y, [[.06, .94], [.94, .94]], 30, cell); const lk = P(x, y, .5, .94); px(g, [lk[0] - 3, lk[1] - 18], 6, 6, R.gold[3]); px(g, [lk[0] - 2, lk[1] - 17], 4, 4, R.gold[1]); px(g, [lk[0] - 2, lk[1] - 17], 4, 1, R.gold[0]); }
    // the top frame, lit
    const T = [P(x, y, .06, .06), P(x, y, .94, .06), P(x, y, .94, .94), P(x, y, .06, .94)].map(([a, b]) => [a, b - 31]);
    for (let i = 0; i < 4; i++) if (!(open && i === 3)) line(g, T[i], T[(i + 1) % 4], i < 2 ? R.iron[0] : R.iron[1], 1);
    if (cell){ for (const [u, v] of [[.06, .06], [.94, .06], [.94, .94], [.06, .94]]){ const p = P(x, y, u, v); px(g, [p[0] - 1, p[1] - 33], 3, 33, R.stone[2]); px(g, [p[0] - 1, p[1] - 33], 1, 33, R.stone[0]); } } }
}
function bars(g, x, y, [[u0, v0], [u1, v1]], h, cell){ const n = 5;
  for (let i = 0; i <= n; i++){ const k = i/n, p = P(x, y, u0 + (u1 - u0)*k, v0 + (v1 - v0)*k); line(g, p, [p[0], p[1] - h], cell ? R.iron[3] : R.iron[2], 2); px(g, [p[0], p[1] - h], 1, h, cell ? R.iron[1] : R.iron[0]); }
  const a = P(x, y, u0, v0), b = P(x, y, u1, v1); line(g, [a[0], a[1] - h*.5], [b[0], b[1] - h*.5], R.iron[2], 1); }
function rocks(g, x, y, open, back, front){
  const [cx, cy] = P(x, y, .5, .5);
  if (back){ contact(g, cx, cy, 22, .42); }
  const stones = open ? [[.1, .15, 9], [.85, .2, 8], [.15, .85, 7], [.8, .9, 9], [-.1, .55, 6]] : [[.15, .2, 11], [.55, .1, 12], [.85, .35, 10], [.2, .6, 12], [.6, .55, 14], [.85, .8, 10], [.35, .9, 9]];
  for (const [u, v, s] of stones){ const isFront = u + v > 1; if (isFront ? !front : !back) continue; const [a, b] = P(x, y, u, v);
    poly(g, [[a - s, b], [a - s*.6, b - s*.9], [a + s*.2, b - s*1.1], [a + s, b - s*.5], [a + s*.8, b + 2], [a, b + 3]], R.rock[1], R.rockO);
    poly(g, [[a - s*.6, b - s*.9], [a + s*.2, b - s*1.1], [a + s, b - s*.5], [a + s*.1, b - s*.4]], R.rock[0]);
    poly(g, [[a + s*.1, b - s*.4], [a + s, b - s*.5], [a + s*.8, b + 2], [a, b + 3]], R.rock[2]); }
  if (!open && back){ const [a, b] = P(x, y, .45, .45); poly(g, [[a - 5, b - 2], [a - 2, b - 12], [a + 4, b - 11], [a + 6, b - 1]], '#120e1a'); }      // the dark gap they are behind
}
function roots(g, x, y, open, back, front, now){
  const [cx, cy] = P(x, y, .5, .5); if (back) contact(g, cx, cy, 18, .35);
  const N = open ? 5 : 9;
  for (let i = 0; i < N; i++){ const a0 = i/N*Math.PI*2, isFront = Math.sin(a0) > 0; if (isFront ? !front : !back) continue;
    const r0 = open ? 13 : 9, x0 = cx + Math.cos(a0)*r0, y0 = cy + Math.sin(a0)*r0*.5, h = open ? 6 + (i % 3)*2 : 22 + (i % 3)*5;
    g.strokeStyle = R.rootO; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 - Math.cos(a0)*6, y0 - h*.6, cx + Math.cos(a0 + 1)*4, cy - h); g.stroke();
    g.strokeStyle = R.root[i % 2 ? 1 : 2]; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 - Math.cos(a0)*6, y0 - h*.6, cx + Math.cos(a0 + 1)*4, cy - h); g.stroke();
    g.strokeStyle = R.root[0]; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 - 1, y0 - 1); g.quadraticCurveTo(x0 - Math.cos(a0)*6 - 1, y0 - h*.6, cx + Math.cos(a0 + 1)*4 - 1, cy - h); g.stroke(); }
  if (open && front){ for (let i = 0; i < 4; i++){ const p = P(x, y, .2 + i*.2, .8 - i*.1); px(g, [p[0], p[1] - 1], 4, 2, R.root[1]); px(g, [p[0], p[1] - 1], 4, 1, R.root[0]); } }      // cut ends on the floor
}

/* ---------------------------------------------------------------- what an escort came for. done: the work is done (it glows) */
export function drawShrine(g, x, y, does, done, now, seed){
  const [cx, cy] = P(x, y, .5, .5), pul = .55 + .35*Math.sin(now*2 + (seed || 0)); contact(g, cx, cy, 18, .42);
  if (does === 'bless'){      // a saint's tomb: a lidded chest of stone on a plinth, a carved figure on the lid
    box(g, x, y, .08, .92, .18, .82, 4, R.stone, R.stoneO); const F = box(g, x, y, .14, .86, .24, .76, 16, R.stone, R.stoneO);
    const a = P(x, y, .3, .5), b = P(x, y, .7, .5); poly(g, [[a[0], a[1] - 17], [b[0], b[1] - 17], [b[0], b[1] - 20], [a[0], a[1] - 20]], R.stone[1], R.stoneO); px(g, [a[0] - 2, a[1] - 22], 5, 3, R.stone[0]);      // the carved saint, hands crossed
    for (const u of [.25, .5, .75]){ const m = F.L(u, .5); px(g, [m[0], m[1]], 2, 2, R.stone[3]); }
    if (done) glow(g, cx, cy - 14, 26, GLOW.bless, .45*pul); return; }
  if (does === 'sing'){      // a door carved into the rock, a ring of old letters round it
    const F = box(g, x, y, .1, .9, .62, .9, 38, R.rock, R.rockO), m = F.L(.5, .45);
    poly(g, [F.L(.28, 0), F.L(.72, 0), F.L(.72, .66), F.L(.5, .8), F.L(.28, .66)], '#1a1424', R.rockO);
    for (let i = 0; i < 10; i++){ const a = Math.PI*(1.05 + i*.09), p = [m[0] + Math.cos(a)*11, m[1] + Math.sin(a)*13]; px(g, p, 1, 2, done ? `rgba(${GLOW.sing},${pul.toFixed(2)})` : R.rock[0]); }
    if (done) glow(g, m[0], m[1], 22, GLOW.sing, .5*pul); return; }
  // read: a standing stone, taller than a man, cut with lines of the old tongue
  box(g, x, y, .22, .78, .38, .62, 4, R.stone, R.stoneO); const F = box(g, x, y, .3, .7, .42, .58, 40, R.stone, R.stoneO);
  for (let k = 0; k < 6; k++){ const a = F.L(.18, .2 + k*.12), b = F.L(.82, .2 + k*.12); for (let u = 0; u < 5; u++){ const p = [a[0] + (b[0] - a[0])*(u/5 + .04*((k + u) % 2)), a[1] + (b[1] - a[1])*(u/5)]; px(g, p, 2, 1, done ? `rgba(${GLOW.read},${pul.toFixed(2)})` : R.stone[3]); } }
  if (done){ const m = F.L(.5, .5); glow(g, m[0], m[1], 22, GLOW.read, .45*pul); }
}

/* ---------------------------------------------------------------- the thieves' cache. open: searched */
export function drawCache(g, x, y, open, now, flip){
  const [cx, cy] = P(x, y, .5, .5), s = flip ? -1 : 1; contact(g, cx, cy, 20, .4);
  // a bedroll and two sacks behind
  poly(g, [P(x, y, .05, .15), P(x, y, .45, .05), P(x, y, .5, .3), P(x, y, .1, .4)], R.cloth[2], R.cloth[3]); poly(g, [P(x, y, .05, .15), P(x, y, .45, .05), P(x, y, .45, .12), P(x, y, .05, .22)], R.cloth[1]);
  for (const [u, v] of [[.75, .2], [.85, .45]]){ const [a, b] = P(x, y, u, v); poly(g, [[a - 5, b], [a - 6, b - 8], [a - 2, b - 12], [a + 3, b - 12], [a + 6, b - 7], [a + 5, b]], R.sack[1], R.sackO); poly(g, [[a - 6, b - 8], [a - 2, b - 12], [a + 1, b - 11], [a - 2, b - 5]], R.sack[0]); px(g, [a - 1, b - 13], 3, 2, R.sack[3]); }
  // the strongbox, iron-bound, hasp and lock (open: its lid up, sacking spilled)
  const F = box(g, x, y, .3, .7, .45, .75, 9, R.wood, R.woodO); for (const u of [.15, .85]){ line(g, F.L(u, 0), F.L(u, 1), R.iron[2]); line(g, F.Rt(u, 0), F.Rt(u, 1), R.iron[2]); }
  if (open){ const a = P(x, y, .3, .45), b = P(x, y, .7, .45); poly(g, [[a[0], a[1] - 9], [b[0], b[1] - 9], [b[0], b[1] - 21], [a[0], a[1] - 21]], R.wood[1], R.woodO); line(g, [a[0], a[1] - 15], [b[0], b[1] - 15], R.iron[1]);
    const m = P(x, y, .5, .6); px(g, [m[0] - 4, m[1] - 10], 8, 2, R.sack[2]); px(g, [m[0] - 3, m[1] - 11], 5, 1, R.gold[1]); }
  else { const m = F.L(.5, .55); px(g, [m[0] - 1, m[1] - 2], 3, 4, R.gold[2]); px(g, [m[0] - 1, m[1] - 2], 3, 1, R.gold[0]); }
  // a dark lantern on the floor, its light outside the ramps
  const L = P(x, y, .2 + (s < 0 ? .55 : 0), .8), f = .8 + .2*Math.sin(now*7);
  box(g, x, y, (s < 0 ? .72 : .17), (s < 0 ? .83 : .28), .74, .86, 7, R.iron, R.ironO); px(g, [L[0] - 1, L[1] - 6], 3, 3, `rgba(${GLOW.lamp},${f.toFixed(2)})`);
  if (!open) glow(g, L[0], L[1] - 5, 18, GLOW.lamp, .35*f);
}

/* ---------------------------------------------------------------- a captive's or an escort's health, over their head */
export function drawNpcBar(g, x, top, v){
  const w = 16; g.fillStyle = '#121018'; g.fillRect(Math.round(x - w/2) - 1, top - 1, w + 2, 4); g.fillStyle = '#2c2839'; g.fillRect(Math.round(x - w/2), top, w, 2);
  g.fillStyle = '#9ad8ff'; g.fillRect(Math.round(x - w/2), top, Math.round(w*v), 1); g.fillStyle = '#3a88c8'; g.fillRect(Math.round(x - w/2), top + 1, Math.round(w*v), 1);
}
