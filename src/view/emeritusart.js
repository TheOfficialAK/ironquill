/* Alastair, Master Emeritus, as drawn (iq-m5-321, sim/alastair.js). Dawnwarden, his greatsword, painted by hand in the
   game's way (hue-shifted ramps, banded light, no black outline, the lit edge up): a blade near as tall as he is and broad
   as a door's plank, a gilded fuller, runes cut down it that wake when he fights, a wide gilt crossguard with a blue
   stone, a wrapped grip and a gold pommel with a red one. Rotated pixel by pixel (never smoothed) into sixteen turns,
   each kept. Where it is: held in a fight (by his near hand, the swing's arc, raised high when he casts, overhead in a
   Skyfall), on his shoulder going to a fight, propped beside his chair in the great hall, on its stand in his house at
   night. His presence drawn as a slow ring of gold motes at his feet; his three casts as their own: the V of Sundering
   Wake torn in the ground, the columns of Dawn's Recall, Skyfall's trail and the cracked glowing ground where it lands.
   Jasmine's circlet and shawl, Jovane's ribbon: small touches of their own over their figures. View only; nothing here
   loads the atlas (view/hallmap.js imports it, and the policing loads that in node). */

/* ------------------------------------------------------------------ the blade's pixels, pointing up (tip at row 0) */
const SW_W = 9, SW_H = 28, GRIP = [4, 22];      // the grip's middle: the point it turns about and is held by
const STEEL = ['#f4f7fc', '#d6dde9', '#aeb8ca', '#828ca2', '#5c6478'], GOLD = ['#fff2b0', '#f2cf62', '#c9952e', '#8e6220'], LEATHER = ['#8a5a3a', '#6a4028', '#4a2a1a'];
const RUNE = '#bff2ff', RUNE_LIT = '#ffffff', GEM_B = ['#cfe8ff', '#5a8ce0', '#2c4a9a'], GEM_R = ['#ffd0c8', '#d84a4a', '#7a1e22'];
function swordPixels(lit){ const P = new Array(SW_W*SW_H).fill(null), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < SW_W && y < SW_H) P[y*SW_W + x] = c; };
  /* the blade: five wide, its tip tapering over three rows; lit on the left edge, shaded on the right */
  for (let y = 0; y < 17; y++){ const w = y < 1 ? 1 : y < 3 ? 3 : 5, x0 = 4 - Math.floor(w/2);
    for (let k = 0; k < w; k++){ const x = x0 + k, edge = k === 0 ? 0 : k === w - 1 ? 3 : k === 1 ? 1 : 2; set(x, y, STEEL[edge]); } }
  /* the gilded fuller down its middle, banded, and the runes either side of it */
  for (let y = 4; y < 16; y++) set(4, y, (y % 4) < 2 ? GOLD[1] : GOLD[2]);
  for (const y of [5, 8, 11, 14]){ set(3, y, lit ? RUNE_LIT : RUNE); set(5, y + 1, lit ? RUNE_LIT : RUNE); }
  /* the ricasso, and the crossguard: nine wide, its ends turned down, a blue stone at its heart */
  for (let y = 17; y < 19; y++) for (let x = 2; x < 7; x++) set(x, y, x === 2 ? STEEL[1] : x === 6 ? STEEL[4] : STEEL[2]);
  for (let x = 0; x < SW_W; x++){ set(x, 19, x < 1 || x > 7 ? GOLD[2] : GOLD[0]); set(x, 20, x < 1 || x > 7 ? GOLD[3] : GOLD[1]); }
  set(0, 21, GOLD[3]); set(8, 21, GOLD[3]); set(4, 19, GEM_B[0]); set(3, 20, GEM_B[1]); set(4, 20, GEM_B[1]); set(5, 20, GEM_B[2]);
  /* the grip: leather wound in bands, then the pommel: a gold ball with a red stone */
  for (let y = 21; y < 25; y++) for (let x = 3; x < 6; x++) set(x, y, (y % 2) ? LEATHER[x === 3 ? 0 : 1] : LEATHER[x === 5 ? 2 : 1]);
  for (const [x, y, c] of [[3, 25, GOLD[1]], [4, 25, GOLD[0]], [5, 25, GOLD[2]], [2, 26, GOLD[2]], [3, 26, GEM_R[1]], [4, 26, GEM_R[0]], [5, 26, GEM_R[2]], [6, 26, GOLD[3]], [3, 27, GOLD[2]], [4, 27, GOLD[2]], [5, 27, GOLD[3]]]) set(x, y, c);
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
/* Dawnwarden drawn with its grip at (x, y), pointing along angle a; lit: its runes awake; glow: how much light about it */
export function drawSword(g, x, y, a, lit, glow, now){ const S = swordAt(stepOf(a), lit);
  if (glow > 0){ g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(.5, glow*.35);
    const tx = x + Math.cos(a)*11, ty = y + Math.sin(a)*11, r = 16; const gr = g.createRadialGradient ? g.createRadialGradient(tx, ty, 1, tx, ty, r) : null;
    if (gr){ gr.addColorStop(0, 'rgba(255,236,170,.9)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = gr; g.fillRect(tx - r, ty - r, r*2, r*2); } g.restore(); }
  g.drawImage(S.cv, Math.round(x - S.ox), Math.round(y - S.oy)); }
/* his layers in a fight: his own kit's, but never the gear's ordinary sword drawn (Dawnwarden is drawn by hand) */
export function emLayers(h, gearLayers){ const L = gearLayers(h); if (h._emK === L) return h._emL; const out = L.filter(n => !/^hw_/.test(n)); out.build = L.build; out.fit = L.fit; out.fitCol = L.fitCol; h._emK = L; h._emL = out; return out; }
/* Dawnwarden in his hands in a fight (view/world.js unitOver; RG.hold the hands this frame): the guard up and forward at
   rest, the arc of a blow, raised high when he casts, held overhead in a Skyfall's leap */
export function drawEmeritusHeld(g, e, bx, by, fc, sc, now, RG){
  const H = RG && RG.hold, hand = H && H.near ? H.near : [bx + fc*5*sc, by - 15*sc], s = fc >= 0 ? 1 : -1, atk = (e.anim && e.anim.atk) || 0, cast = (e.anim && e.anim.cast) || 0, lit = cast > 0 || !!e.leapZ || atk > 0;
  let a; if (e.leapZ) a = s > 0 ? -.4 : Math.PI + .4;
  else if (cast > 0) a = -Math.PI/2 + s*.12;
  else if (atk > 0){ const t = Math.max(0, Math.min(1, 1 - atk/.3)), a0 = -2.5, a1 = .6, aa = a0 + (a1 - a0)*t; a = s > 0 ? aa : Math.PI - aa; }
  else a = s > 0 ? -1.15 + Math.sin(now*1.3)*.03 : Math.PI + 1.15 - Math.sin(now*1.3)*.03;
  drawSword(g, hand[0], hand[1], a, lit, cast > 0 ? 1 : lit ? .5 : 0, now); }
/* his presence: a slow ring of gold motes about his feet, its reach eased in iso (r in tiles) */
export function drawAura(g, x, y, now, r){ const R = (r || 5)*16, n = 18; g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 48; i++){ if ((i + Math.floor(now*3)) % 4 === 0) continue; const an = i/48*Math.PI*2; g.globalAlpha = .16; g.fillStyle = '#f2cf62'; g.fillRect(Math.round(x + Math.cos(an)*R), Math.round(y + Math.sin(an)*R*.5), 1, 1); }      /* (its reach, a faint broken ring on the ground) */
  for (let i = 0; i < 4; i++){ const t = (now*.7 + i/4) % 1; g.globalAlpha = .55*(1 - t); g.fillStyle = '#fff2b0'; g.fillRect(Math.round(x - 6 + i*4), Math.round(y - 4 - t*26), 1, 2); }      /* (motes rising off him) */
  for (let i = 0; i < n; i++){ const an = i/n*Math.PI*2 + now*.25, rr = R*(.92 + .08*Math.sin(now*1.7 + i)), px = Math.round(x + Math.cos(an)*rr), py = Math.round(y + Math.sin(an)*rr*.5), k = .35 + .25*Math.sin(now*2 + i*1.3);
    g.globalAlpha = k; g.fillStyle = i % 3 ? '#f2cf62' : '#fff2b0'; g.fillRect(px, py, 1, 1); if (i % 4 === 0){ g.globalAlpha = k*.6; g.fillRect(px, py - 1 - Math.round((now*6 + i) % 4), 1, 1); } }
  g.restore(); }

/* ------------------------------------------------------------------ the Quarter: the sword where it rests */
/* propped beside his chair (leaning a little, point down, its tip on the flags), on its stand (lying across the two arms),
   or on his shoulder as he goes to a fight. (x, y): the ground point on the screen */
export function drawQuarterSword(g, x, y, mode, now, fc){
  const L = GRIP[1] - 1;      /* grip to tip */
  if (mode === 'stand'){ drawSword(g, x - 10, y - 16, .04, false, 0, now); return; }
  if (mode === 'shoulder'){ drawSword(g, x + (fc >= 0 ? 4 : -4), y - 15, fc >= 0 ? -2.25 : Math.PI + 2.25, true, .35, now); return; }
  const a = Math.PI/2 - .22; drawSword(g, x + 3 - Math.cos(a)*L, y - Math.sin(a)*L, a, false, 0, now); }      /* propped: point down on the flags, leaning on the chair */

/* ------------------------------------------------------------------ Jasmine and Jovane's touches of their own */
/* Jasmine: a slim gold circlet with a blue stone, and a shawl in the guild's blue and gold over her shoulders */
export function drawJasmine(g, bx, by, fc, sc){ const x = Math.round(bx), y = Math.round(by), k = sc || 1, s = fc >= 0 ? 1 : -1;
  g.fillStyle = '#f2cf62'; g.fillRect(x - 3*k, y - 28*k, 6*k, 1); g.fillStyle = '#5a8ce0'; g.fillRect(x - s*k, y - 29*k, 1, 1);
  g.fillStyle = '#2c3a78'; g.fillRect(x - 4*k, y - 21*k, 8*k, 2); g.fillStyle = '#f2c55e'; g.fillRect(x - 4*k, y - 19*k, 8*k, 1); g.fillStyle = '#1e2856'; g.fillRect(x + s*3*k, y - 19*k, 1, 3); }
/* Jovane: a red ribbon in her hair, its tails bobbing as she runs */
export function drawJovane(g, bx, by, fc, sc, now, moving){ const x = Math.round(bx), y = Math.round(by), k = sc || 1, s = fc >= 0 ? 1 : -1, bob = moving ? Math.round(Math.sin(now*14)) : 0;
  g.fillStyle = '#d84a4a'; g.fillRect(x - s*2*k, y - 23*k + bob, 2, 1); g.fillStyle = '#a8282c'; g.fillRect(x - s*3*k, y - 22*k + bob, 1, 2); g.fillRect(x - s*1*k, y - 22*k + bob, 1, 1); }

/* ------------------------------------------------------------------ his casts, seen */
export const EM_LIFE = {wake: 1.4, rise: 1.8, crack: 6, trail: .9, name: 1.4};
/* the fight's events into the view's effects (view/world.js ingest); true when it was his */
export function emIngest(e, fx, nums, run){
  if (e.type === 'skill' && /^em_/.test(e.sid || '')){ if (nums.length > 12) nums.shift(); nums.push({id: e.id, x: 0, y: 0, t: 0, n: String(e.name || '').toUpperCase(), col: '#ffd86a', dx: 0, dy: 26, follow: true, life: EM_LIFE.name}); return true; }
  if (e.type === 'emwake'){ fx.push({k: 'em', look: 'wake', x: e.x, y: e.y, a: e.a, len: e.len, half: e.half, t: 0, life: EM_LIFE.wake, seed: (e.id || 1)*3.1 + e.x}); return true; }
  if (e.type === 'emrise'){ fx.push({k: 'em', look: 'rise', x: e.x, y: e.y, r: e.r, ids: (e.ids || []).slice(), t: 0, life: EM_LIFE.rise}); return true; }
  if (e.type === 'emcrack'){ if (fx.filter(f => f.look === 'crack').length > 3) fx.splice(fx.findIndex(f => f.look === 'crack'), 1); fx.push({k: 'em', look: 'crack', x: e.x, y: e.y, r: e.r, t: 0, life: EM_LIFE.crack, seed: e.x*7.3 + e.y*3.7}); return true; }
  if (e.type === 'leap' && e.sid === 'em_sky'){ fx.push({k: 'em', look: 'trail', id: e.id, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, t: 0, life: Math.max(EM_LIFE.trail, (e.dur || 0) + .2)}); return true; }
  if (e.type === 'land' && e.sid === 'em_sky'){ fx.push({k: 'slam', x: e.x, y: e.y, t: 0, life: .6}); return true; }
  return false; }
const hashN = (a, b) => { const v = Math.sin(a*12.9898 + b*78.233)*43758.5453; return v - Math.floor(v); };
/* one of his looks (S: tiles to screen; LPOS: a unit's drawn place) */
/* a fissure along screen points, crisp to the pixel: a dark split in the ground, its lower lip in shadow, molten light
   along its core that cools from gold to ember to nothing, and a short fork now and then (a: how dark, hot: how lit) */
function pxLine(g, x0, y0, x1, y1, dy){ const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0)*i/n), Math.round(y0 + (y1 - y0)*i/n) + (dy || 0), 1, 1); }
function fissure(g, pts, a, hot, seed){
  for (let s = 1; s < pts.length; s++){ const [x0, y0] = pts[s - 1], [x1, y1] = pts[s], taper = 1 - s/pts.length;
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = .55*a; g.fillStyle = '#3a2c22'; pxLine(g, x0, y0, x1, y1, 1);
    g.globalAlpha = .9*a; g.fillStyle = '#1a1310'; pxLine(g, x0, y0, x1, y1, 0);
    if (hot > .02){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, hot*(.5 + taper)); g.fillStyle = hot > .6 && s < 3 ? '#fff2b0' : hot > .3 ? '#f2b24a' : '#c8521e'; pxLine(g, x0, y0, x1, y1, 0); }
    if (s > 1 && hashN(seed, s) < .35){ const fx = x1 + (hashN(s, seed) - .5)*8, fy = y1 + (hashN(seed + 1, s) - .5)*4; g.globalCompositeOperation = 'source-over'; g.globalAlpha = .8*a; g.fillStyle = '#1a1310'; pxLine(g, x1, y1, fx, fy, 0); } }
  g.globalCompositeOperation = 'source-over'; }
export function drawEmFx(g, f, S, run, now, LPOS){ const k = Math.min(1, f.t/f.life); g.save();
  if (f.look === 'wake'){      // a rupture torn outward from his feet in a V: fissures racing out, gold light up through them, stones thrown up
    const grow = Math.min(1, f.t/.35), fade = k < .6 ? 1 : 1 - (k - .6)/.4, n = 7;
    for (let i = 0; i < n; i++){ const t = i/(n - 1), an = f.a - f.half + t*2*f.half, L = f.len*grow*(.75 + .25*hashN(f.seed, i)), pts = [S(f.x, f.y)];
      for (let s = 1; s <= 8; s++){ const q = s/8*L, jx = (hashN(f.seed + i, s) - .5)*.45; pts.push(S(f.x + Math.cos(an)*q + jx, f.y + Math.sin(an)*q - jx*.5)); }
      fissure(g, pts, fade, 1 - k*.6, f.seed + i);
      if (k < .5) for (let s = 2; s < pts.length; s += 3){ const [bx, by] = pts[s]; g.globalAlpha = .85*(1 - k*2); g.fillStyle = hashN(i, s) < .5 ? '#7a6a56' : '#a8967a'; g.fillRect(Math.round(bx + (hashN(s, i) - .5)*6), Math.round(by - 4 - k*30*hashN(i + 3, s)), 2, 2); } } }
  else if (f.look === 'rise'){      // Dawn's Recall: a column of light on each who rises, a ring of gold about him
    const [cx, cy] = S(f.x, f.y), a = Math.sin(Math.PI*Math.min(1, k*1.1)); g.globalCompositeOperation = 'lighter';
    g.globalAlpha = .55*a; g.strokeStyle = '#ffe08a'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, f.r*16*Math.min(1, k*3), f.r*8*Math.min(1, k*3), 0, 0, 7); g.stroke();
    for (const id of f.ids){ const u = run.heroes.find(h => h.id === id); if (!u) continue; const [x, y] = S(...LPOS(u)), h0 = 70*a;
      for (let w = 7; w >= 1; w -= 3){ g.globalAlpha = (.18 + .12*(7 - w)/6)*a; g.fillStyle = w > 4 ? '#ffd86a' : '#fffbe0'; g.fillRect(Math.round(x - w), Math.round(y - h0), w*2, Math.round(h0)); }
      for (let i = 0; i < 6; i++){ const yy = y - ((now*30 + i*11) % h0); g.globalAlpha = .8*a; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - 4 + (i*5) % 9), Math.round(yy), 1, 2); } } }
  else if (f.look === 'trail'){      // Skyfall: the blade's light trailing along his arc
    const u = run.heroes.find(h => h.id === f.id), q = Math.min(1, f.t/Math.max(.1, f.life - .2)); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++){ const t = q - i*.04; if (t < 0) break; const x = f.x0 + (f.x1 - f.x0)*t, y = f.y0 + (f.y1 - f.y0)*t, z = Math.sin(t*Math.PI)*22, [sx, sy] = S(x, y);
      g.globalAlpha = .7*(1 - i/14)*(1 - Math.max(0, k - .8)*5); g.fillStyle = i < 3 ? '#ffffff' : i < 8 ? '#fff2b0' : '#f2a84a'; g.fillRect(Math.round(sx - 1), Math.round(sy - 20 - z), 3, 2); }
    void u; }
  else if (f.look === 'crack'){      // where Skyfall came down: the ground split in a star, the fissures glowing and cooling
    const [cx, cy] = S(f.x, f.y), cool = 1 - k, R = f.r*16;
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = .3*cool*cool; g.fillStyle = '#ffb860'; g.beginPath(); g.ellipse(cx, cy, 10, 5, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 8; i++){ const an = i/8*Math.PI*2 + hashN(f.seed, i)*.6, L = R*(.5 + .5*hashN(i, f.seed)), pts = [[cx, cy]];
      for (let s = 1; s <= 6; s++) pts.push([cx + Math.cos(an)*L*s/6 + (hashN(i, s) - .5)*5, cy + Math.sin(an)*L*s/6*.5 + (hashN(s, i) - .5)*2.5]);
      fissure(g, pts, Math.min(1, cool*2), cool*cool, f.seed*7 + i); }
    g.globalAlpha = Math.min(1, cool*2)*.9; g.fillStyle = '#1a1310'; g.fillRect(Math.round(cx) - 3, Math.round(cy) - 1, 7, 3); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8*cool; g.fillStyle = '#fff2b0'; g.fillRect(Math.round(cx) - 2, Math.round(cy), 5, 1); }
  g.restore(); }
