/* The mythic masters drawn by hand (iq-m5-077; the user, 2 Nov: "a large horned demon boss whose body is on fire like
   diablo, all amongst others": an original design in that spirit). Drawn in canvas in the World Builder's language
   (.claude/skills/pixel-world-design): one light from the upper left (the left of each mass lit, the right in shade),
   hue-shifted ramps of four tones lightest first, coloured outlines a shade darker than what they wrap (never black),
   emissives (fire, frost light, lightning) outside the ramps and drawn last with 'lighter', a contact shadow and a soft
   cast shadow down-right in the scene's one shadow colour. Each stands about 34 pixels at size 1, so at its great size
   (about 2) it towers twice over the heroes; it breathes, its fire and frost and lightning move on their own clocks.
     cinder:  the Burning Lord: a great horned lord of the pit on hoofed, back-bent legs, cracked black hide over a furnace
              (magma in every crack), fire pouring up from its shoulders and its crown of curled horns, a notched cleaver;
     rime:    the Rime Sovereign: a towering dead queen in frozen robes, a crown of ice over an empty face, a staff of ice,
              shards of ice turning slowly round her and a cold mist at her hem;
     thunder: the Thunder Colossus: a colossus of grey stone and green-bronze plates, a storm caught behind a grille in its
              chest, lightning crawling over it, a slit visor glowing.
   (x, y) is the feet on screen; sc the size; fc the facing (1 right, -1 left); o.back seen from behind (iq-m5-261).
   Reads the unit, never changes it. */
const SH = 'rgba(20,16,34,';
const R = {
  hide: ['#6e5660', '#463444', '#2c2030', '#1a121c'], hideO: '#120a14',
  horn: ['#efe2c4', '#c4ab86', '#8e7356', '#5a4434'], hornO: '#3a2a20',
  iron: ['#a4a8b4', '#6e7282', '#474a5a', '#2c2e3a'], ironO: '#1c1c28',
  robe: ['#d8eaf6', '#9ec0dc', '#6a8cb4', '#445e86'], robeO: '#2c3c5c',
  bone: ['#f0ece0', '#c8c2b0', '#948c7c', '#625a50'], ice: ['#f2fbff', '#bfe6ff', '#7cc0ec', '#4a86bc'],
  stone: ['#a8a49a', '#7e7a72', '#5a5650', '#3c3a36'], stoneO: '#262420',
  bronze: ['#8cc4a0', '#5e9878', '#3e6e58', '#28483c'], bronzeO: '#1a3028'};
const r0 = Math.round;
function px(g, x, y, w, h, c){ g.fillStyle = c; g.fillRect(r0(x), r0(y), w, h); }
function poly(g, pts, c, o){ g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = c; g.fill(); if (o){ g.strokeStyle = o; g.lineWidth = 1; g.stroke(); } }
/* a mass lit from the upper left: a shape filled in its mid tone, its left third lit, its right third shaded, its top edge
   catching the light, outlined in the ramp's own dark */
function mass(g, pts, ramp, out){
  const xs = pts.map(p => p[0]), lo = Math.min(...xs), hi = Math.max(...xs), w = hi - lo;
  g.save(); g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = ramp[1]; g.fill(); g.clip();
  const ys = pts.map(p => p[1]), top = Math.min(...ys), bot = Math.max(...ys);
  g.fillStyle = ramp[0]; g.fillRect(lo - 1, top - 1, Math.max(1, r0(w*.32)) + 1, bot - top + 2);
  g.fillStyle = ramp[2]; g.fillRect(r0(hi - w*.34), top - 1, r0(w*.34) + 2, bot - top + 2);
  g.fillStyle = ramp[3]; g.fillRect(r0(hi - w*.12), top - 1, r0(w*.12) + 2, bot - top + 2);
  g.fillStyle = ramp[3]; g.globalAlpha = .55; g.fillRect(lo - 1, bot - 2, w + 2, 3); g.globalAlpha = 1;      // a darker foot
  g.restore();
  g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.strokeStyle = out; g.lineWidth = 1; g.stroke();
}
function shadows(g, w, now){
  const gr = g.createRadialGradient(6, 2, 1, 6, 2, w*1.3); gr.addColorStop(0, SH + '.32)'); gr.addColorStop(1, SH + '0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(6, 2, w*1.3, w*.45, -.18, 0, 7); g.fill();      // the cast shadow, away from the light
  g.fillStyle = SH + '.5)'; g.beginPath(); g.ellipse(0, 0, w*.62, w*.2, 0, 0, 7); g.fill();      // the contact shadow
}
function flame(g, x, y, h, w, now, seed, cols){      // one tongue of fire, licking upward and swaying
  const sw = Math.sin(now*7 + seed)*1.6, k = .8 + .2*Math.sin(now*11 + seed*2), hh = h*k;
  for (let i = 0; i < cols.length; i++){ const f = 1 - i*.28; g.fillStyle = cols[i];
    g.beginPath(); g.moveTo(x - w*f, y); g.quadraticCurveTo(x - w*f*.6 + sw*.4, y - hh*f*.55, x + sw, y - hh*f); g.quadraticCurveTo(x + w*f*.6 + sw*.4, y - hh*f*.5, x + w*f, y); g.closePath(); g.fill(); }
}
const FIRE = ['rgba(255,70,20,.75)', 'rgba(255,150,40,.85)', 'rgba(255,230,140,.95)'];
function embers(g, now, n, spread, h, seed){ for (let i = 0; i < n; i++){ const t = (now*.5 + i*.137 + seed) % 1, x = Math.sin(i*12.9 + seed)*spread + Math.sin(now*2 + i)*2, y = -h*.3 - t*h;
  g.fillStyle = `rgba(255,${150 + (i*37 % 90)},60,${(1 - t)*.9})`; g.fillRect(r0(x), r0(y), 1, 1); } }

/* ---------------------------------------------------------------- the Burning Lord */
function cinder(g, now, moving, hit){
  const br = Math.sin(now*2.2)*.8, st = moving ? Math.sin(now*9)*1.5 : 0;
  shadows(g, 16, now);
  // the far leg, then the near: back-bent, hoofed, in black hide with magma in the cracks
  mass(g, [[2, -16 + br], [7, -15 + br], [8 - st, -7], [6 - st, -2], [8 - st, 0], [3 - st, 0], [4 - st, -6]], R.hide.map(c => c), R.hideO);
  mass(g, [[-7, -16 + br], [-2, -16 + br], [-3 + st, -8], [-5 + st, -3], [-2 + st, 0], [-8 + st, 0], [-7 + st, -6]], R.hide, R.hideO);
  px(g, 3 - st, -1, 5, 1, R.horn[2]); px(g, -8 + st, -1, 6, 1, R.horn[2]);      // hooves
  { const T0 = -16 + br; g.save(); g.globalCompositeOperation = 'lighter'; flame(g, -6, T0 - 13, 16, 6, now, 9.1, FIRE); flame(g, 6, T0 - 13, 15, 6, now, 4.4, FIRE); flame(g, 0, T0 - 15, 19, 6, now, 7.7, FIRE); g.restore(); }      // the fire pouring up off its back, behind it
  // the body: a great barrel chest, shoulders broad as a door, a furnace under the hide
  const T = -16 + br;
  mass(g, [[-10, T - 15], [-13, T - 12], [-11, T - 5], [-7, T + 1], [7, T + 1], [11, T - 5], [13, T - 12], [10, T - 15], [3, T - 17], [-3, T - 17]], R.hide, R.hideO);
  // the far arm hangs with its claws; the near arm holds the cleaver
  mass(g, [[10, T - 13], [14, T - 12], [15, T - 4], [13, T + 2], [11, T + 1], [12, T - 5]], R.hide, R.hideO);
  // cracks of magma across the chest (emissive: drawn bright, then a soft glow over them)
  const lava = .65 + .35*Math.sin(now*3.1);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [a, b, c, d] of [[-6, T - 12, -2, T - 7], [-2, T - 7, -4, T - 2], [3, T - 13, 6, T - 8], [6, T - 8, 4, T - 3], [-9, T - 9, -6, T - 8], [0, T - 10, 2, T - 4]]){
    g.strokeStyle = `rgba(255,140,40,${lava})`; g.lineWidth = 1; g.beginPath(); g.moveTo(a + .5, b + .5); g.lineTo(c + .5, d + .5); g.stroke(); }
  const core = g.createRadialGradient(0, T - 8, 1, 0, T - 8, 9); core.addColorStop(0, `rgba(255,170,60,${.5*lava})`); core.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = core; g.fillRect(-10, T - 18, 20, 20);
  g.restore();
  // the head, low between the shoulders: a heavy brow, a jaw of tusks, two burning eyes
  mass(g, [[-4, T - 22], [4, T - 22], [5, T - 17], [3, T - 14], [-3, T - 14], [-5, T - 17]], R.hide, R.hideO);
  px(g, -3, T - 15, 1, 2, R.horn[1]); px(g, 2, T - 15, 1, 2, R.horn[1]);
  // the great horns: up and out, then curling forward, lit along their tops
  const horn = s => { g.strokeStyle = R.hornO; g.lineWidth = 3; g.beginPath(); g.moveTo(s*3, T - 21); g.quadraticCurveTo(s*8, T - 31, s*14, T - 29); g.quadraticCurveTo(s*17, T - 27, s*15, T - 22); g.stroke();
    g.strokeStyle = s < 0 ? R.horn[0] : R.horn[1]; g.lineWidth = 2; g.stroke(); g.strokeStyle = R.horn[2]; g.lineWidth = 1; g.beginPath(); g.moveTo(s*4, T - 22); g.quadraticCurveTo(s*8, T - 30, s*13, T - 29); g.stroke(); };
  horn(-1); horn(1);
  // the cleaver: a notched black blade as long as a man, its edge glowing
  const sw = hit ? -.5 : Math.sin(now*1.6)*.06;
  g.save(); g.translate(-12, T - 6); g.rotate(-.35 + sw);
  mass(g, [[-1, -2], [1, -2], [1, 6], [-1, 6]], R.iron, R.ironO);
  mass(g, [[-4, -24], [3, -26], [4, -3], [-3, -2]], R.iron, R.ironO);
  px(g, -3, -20, 1, 2, R.ironO); px(g, -3, -13, 1, 2, R.ironO);
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,120,40,${.5 + .3*lava})`; g.beginPath(); g.moveTo(-3.5, -23); g.lineTo(-2.5, -3); g.stroke();
  g.restore();
  mass(g, [[-10, T - 13], [-14, T - 11], [-15, T - 5], [-12, T - 2], [-10, T - 4], [-11, T - 8]], R.hide, R.hideO);      // the near arm over the hilt
  // fire: pouring up off the shoulders, the back and between the horns; embers; the eyes
  g.save(); g.globalCompositeOperation = 'lighter';
  flame(g, -10, T - 13, 9, 3, now, 1, FIRE); flame(g, 10, T - 13, 8, 3, now, 2.3, FIRE); flame(g, 0, T - 23, 6, 2, now, 3.7, FIRE); flame(g, 13, T - 6, 6, 2, now, 8.2, FIRE);      // licks on the shoulders, a crown of flame between the horns
  embers(g, now, 14, 12, 40, .3);
  px(g, -3, T - 19, 2, 1, '#ffe27a'); px(g, 1, T - 19, 2, 1, '#ffe27a'); px(g, -2, T - 19, 1, 1, '#fff6c8'); px(g, 2, T - 19, 1, 1, '#fff6c8');
  const halo = g.createRadialGradient(0, T - 14, 2, 0, T - 14, 26); halo.addColorStop(0, `rgba(255,120,40,${.22 + .06*lava})`); halo.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = halo; g.fillRect(-26, T - 40, 52, 52);
  g.restore();
}
/* ---------------------------------------------------------------- the Rime Sovereign */
function rime(g, now, moving, hit){
  const br = Math.sin(now*1.6)*.6, T = -2 + br;
  shadows(g, 13, now);
  // the robe falls to the floor in folds, hem ragged with ice
  mass(g, [[-9, 0], [-7, T - 14], [-6, T - 22], [6, T - 22], [7, T - 14], [9, 0], [5, -1], [2, 0], [-2, -1], [-5, 0]], R.robe, R.robeO);
  for (const fx of [-4, 0, 4]){ g.strokeStyle = R.robe[2]; g.beginPath(); g.moveTo(fx + .5, T - 16); g.lineTo(fx + 1.5, -1); g.stroke(); }
  // a mantle over the shoulders, a stole of bone plates
  mass(g, [[-9, T - 22], [-6, T - 27], [6, T - 27], [9, T - 22], [5, T - 19], [-5, T - 19]], R.robe.map((c, i) => R.robe[Math.min(3, i + 1)]), R.robeO);
  for (let i = -2; i <= 2; i++) px(g, i*2 - .5, T - 21 + Math.abs(i)*.5, 1, 3, R.bone[1]);
  // the head: a skull's face under a veil of rime, the eyes two cold lights
  mass(g, [[-3, T - 33], [3, T - 33], [4, T - 29], [2, T - 26], [-2, T - 26], [-4, T - 29]], R.bone, R.bone[3]);
  px(g, -2, T - 30, 1, 1, '#2c3c5c'); px(g, 1, T - 30, 1, 1, '#2c3c5c');
  // the crown of ice: tall spikes, lit on their left faces
  for (const [cx, h] of [[-3, 5], [-1, 7], [1, 8], [3, 6]]){ poly(g, [[cx - 1, T - 33], [cx, T - 33 - h], [cx + 1, T - 33]], R.ice[1], R.ice[3]); px(g, cx - 1, T - 33 - h*.4, 1, 2, R.ice[0]); }
  // the staff of ice in the near hand, its crystal pulsing
  px(g, -10, T - 30, 1, 31, R.ice[2]); px(g, -11, T - 30, 1, 31, R.ice[1]);
  mass(g, [[-10, T - 22], [-12, T - 20], [-11, T - 16], [-8, T - 17], [-7, T - 20]], R.robe, R.robeO);      // the sleeve on the staff
  const pul = .6 + .4*Math.sin(now*2.4);
  poly(g, [[-10.5, T - 39], [-8, T - 34], [-10.5, T - 29], [-13, T - 34]], R.ice[1], R.ice[3]); px(g, -12, T - 35, 1, 3, R.ice[0]);
  g.save(); g.globalCompositeOperation = 'lighter';
  const hl = g.createRadialGradient(-10.5, T - 34, 1, -10.5, T - 34, 12); hl.addColorStop(0, `rgba(170,225,255,${.55*pul})`); hl.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = hl; g.fillRect(-24, T - 48, 26, 26);
  px(g, -2, T - 30, 1, 1, `rgba(170,230,255,${.8*pul + .2})`); px(g, 1, T - 30, 1, 1, `rgba(170,230,255,${.8*pul + .2})`);
  // shards of ice turning round her: the far ones behind are dimmer
  for (let i = 0; i < 6; i++){ const a = now*.7 + i*1.047, ox = Math.cos(a)*13, oy = Math.sin(a)*4 + T - 18 + Math.sin(now*1.3 + i)*2, near = Math.sin(a) > 0;
    g.fillStyle = `rgba(200,240,255,${near ? .85 : .35})`; g.beginPath(); g.moveTo(ox, oy - 3); g.lineTo(ox + 1.5, oy); g.lineTo(ox, oy + 2); g.lineTo(ox - 1.5, oy); g.closePath(); g.fill(); }
  // the cold mist at the hem
  for (let i = 0; i < 5; i++){ const t = (now*.25 + i*.2) % 1, mx = Math.sin(i*7.3)*9 + t*4, a = Math.sin(t*Math.PI)*.22; g.fillStyle = `rgba(200,230,255,${a})`; g.beginPath(); g.ellipse(mx, -1 - t*3, 5, 2, 0, 0, 7); g.fill(); }
  g.restore();
}
/* ---------------------------------------------------------------- the Thunder Colossus */
function thunder(g, now, moving, hit){
  const st = moving ? Math.sin(now*6)*1.2 : 0, T = -12;
  shadows(g, 16, now);
  // pillar legs of stacked stone, bronze greaves
  mass(g, [[-8 + st, T], [-2 + st, T], [-2 + st, 0], [-9 + st, 0]], R.stone, R.stoneO); mass(g, [[2 - st, T], [8 - st, T], [9 - st, 0], [2 - st, 0]], R.stone, R.stoneO);
  mass(g, [[-8 + st, T + 4], [-2 + st, T + 4], [-2 + st, T + 8], [-8 + st, T + 8]], R.bronze, R.bronzeO); mass(g, [[2 - st, T + 4], [8 - st, T + 4], [8 - st, T + 8], [2 - st, T + 8]], R.bronze, R.bronzeO);
  // the body: a block of coursed stone, bronze plates riveted over the shoulders
  mass(g, [[-11, T - 18], [11, T - 18], [10, T], [-10, T]], R.stone, R.stoneO);
  for (const y of [T - 12, T - 6]){ g.strokeStyle = R.stone[3]; g.beginPath(); g.moveTo(-10, y + .5); g.lineTo(10, y + .5); g.stroke(); }
  mass(g, [[-15, T - 20], [-8, T - 21], [-8, T - 14], [-15, T - 13]], R.bronze, R.bronzeO); mass(g, [[8, T - 21], [15, T - 20], [15, T - 13], [8, T - 14]], R.bronze, R.bronzeO);
  for (const [a, b] of [[-13, T - 19], [-10, T - 19], [10, T - 19], [13, T - 19]]) px(g, a, b, 1, 1, R.bronze[0]);
  // the arms: great stone fists
  mass(g, [[-15, T - 13], [-11, T - 13], [-11, T + 1], [-16, T + 1]], R.stone, R.stoneO); mass(g, [[11, T - 13], [15, T - 13], [16, T + 1], [11, T + 1]], R.stone, R.stoneO);
  // the head: a block with a slit visor
  mass(g, [[-4, T - 25], [4, T - 25], [4, T - 18], [-4, T - 18]], R.bronze, R.bronzeO);
  const fl = .6 + .4*Math.sin(now*9)*Math.sin(now*3.3);
  // the storm in its chest behind a grille; lightning crawling over the plates
  px(g, -4, T - 15, 8, 7, '#1c2434');
  g.save(); g.globalCompositeOperation = 'lighter';
  const core = g.createRadialGradient(0, T - 11, 1, 0, T - 11, 10); core.addColorStop(0, `rgba(210,230,255,${.9*fl})`); core.addColorStop(.4, `rgba(140,180,255,${.5*fl})`); core.addColorStop(1, 'rgba(90,130,255,0)');
  g.fillStyle = core; g.fillRect(-12, T - 23, 24, 24);
  g.restore();
  for (let i = -3; i <= 3; i += 2) px(g, i, T - 15, 1, 7, R.bronze[3]);
  g.save(); g.globalCompositeOperation = 'lighter';
  px(g, -3, T - 22, 6, 1, `rgba(190,220,255,${.6 + .4*fl})`);
  const bolt = (x0, y0, x1, y1, s) => { g.strokeStyle = `rgba(200,225,255,${.4 + .5*fl})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); const n = 4; for (let i = 1; i <= n; i++){ const t = i/n; g.lineTo(x0 + (x1 - x0)*t + (i < n ? Math.sin(now*23 + s + i*2.7)*2.2 : 0), y0 + (y1 - y0)*t + (i < n ? Math.cos(now*19 + s + i)*1.5 : 0)); } g.stroke(); };
  if (Math.sin(now*4.1) > -.2) bolt(-12, T - 18, -14, T - 2, 1); if (Math.sin(now*3.3 + 1) > -.2) bolt(12, T - 18, 15, T - 4, 2); if (Math.sin(now*5.2 + 2) > .1) bolt(-3, T - 25, 3, T - 31, 3);
  const halo = g.createRadialGradient(0, T - 11, 2, 0, T - 11, 24); halo.addColorStop(0, `rgba(150,190,255,${.16*fl})`); halo.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = halo; g.fillRect(-24, T - 35, 48, 48);
  g.restore();
}
/* ---------------------------------------------------------------- seen from behind (iq-m5-261; the user, 11 Nov: the
   mythic masters walking away up the screen). The same figure from its back in the same sun: the silhouette, the feet and
   the size kept; the face, the eyes and the chest's light hidden; what the back shows drawn in its place (a spine of
   bony plates and the fire pouring off it, a mantle and a veil of rime, a vented stone back with the storm leaking at its
   seams); what the near hand holds now on the far side, half hidden by the body. Read the same way as the fronts. */
function cinderBack(g, now, moving, hit){
  const br = Math.sin(now*2.2)*.8, st = moving ? Math.sin(now*9)*1.5 : 0, T = -16 + br;
  shadows(g, 16, now);
  // the cleaver now in the far hand: its blade behind the body, only its top over the shoulder
  const sw = hit ? -.5 : Math.sin(now*1.6)*.06, lava = .65 + .35*Math.sin(now*3.1);
  g.save(); g.translate(12, T - 6); g.rotate(.35 - sw);
  mass(g, [[-3, -26], [4, -24], [3, -3], [-4, -2]], R.iron, R.ironO); px(g, 2, -20, 1, 2, R.ironO);
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,120,40,${.35 + .2*lava})`; g.beginPath(); g.moveTo(3.5, -23); g.lineTo(2.5, -3); g.stroke();
  g.restore();
  // the legs from behind: the heels and the hocks bent back toward us, the hooves' backs
  mass(g, [[-7, -16 + br], [-2, -16 + br], [-3 + st, -9], [-2 + st, -4], [-3 + st, 0], [-8 + st, 0], [-7 + st, -5], [-8 + st, -9]], R.hide, R.hideO);
  mass(g, [[2, -16 + br], [7, -15 + br], [8 - st, -9], [7 - st, -5], [8 - st, 0], [3 - st, 0], [2 - st, -4], [3 - st, -9]], R.hide, R.hideO);
  px(g, -8 + st, -1, 5, 1, R.horn[2]); px(g, 3 - st, -1, 5, 1, R.horn[2]);
  mass(g, [[-1, T - 1], [1, T - 1], [2, T + 6], [0, T + 9], [-2, T + 6]], R.hide, R.hideO);      // the root of a tail
  // the back: as broad as the chest, a ridge of bony plates down the spine, the shoulder blades under the hide
  mass(g, [[-10, T - 15], [-13, T - 12], [-11, T - 5], [-7, T + 1], [7, T + 1], [11, T - 5], [13, T - 12], [10, T - 15], [3, T - 17], [-3, T - 17]], R.hide, R.hideO);
  for (const [sx, sy] of [[-6, T - 13], [5, T - 13]]){ g.strokeStyle = R.hide[2]; g.beginPath(); g.moveTo(sx - 2.5, sy + .5); g.quadraticCurveTo(sx, sy + 4, sx + 2.5, sy + .5); g.stroke(); }
  for (let i = 0; i < 6; i++) px(g, -1, T - 16 + i*3, 2, 2, i % 2 ? R.horn[2] : R.horn[1]);
  // the arms hang either side, the near one empty, its claws
  mass(g, [[-10, T - 13], [-14, T - 11], [-15, T - 4], [-13, T + 2], [-11, T + 1], [-12, T - 5]], R.hide, R.hideO);
  mass(g, [[10, T - 13], [14, T - 11], [15, T - 5], [12, T - 2], [10, T - 4], [11, T - 8]], R.hide, R.hideO);
  // the back of the head, low between the shoulders; the horns from behind: up and out, their tips curling away from us
  mass(g, [[-4, T - 22], [4, T - 22], [5, T - 18], [3, T - 15], [-3, T - 15], [-5, T - 18]], R.hide, R.hideO);
  const horn = s => { g.strokeStyle = R.hornO; g.lineWidth = 3; g.beginPath(); g.moveTo(s*3, T - 21); g.quadraticCurveTo(s*8, T - 31, s*14, T - 29); g.quadraticCurveTo(s*16, T - 28, s*15, T - 25); g.stroke();
    g.strokeStyle = s < 0 ? R.horn[1] : R.horn[2]; g.lineWidth = 2; g.stroke(); g.strokeStyle = s < 0 ? R.horn[0] : R.horn[1]; g.lineWidth = 1; g.beginPath(); g.moveTo(s*4, T - 22); g.quadraticCurveTo(s*8, T - 30, s*13, T - 29); g.stroke(); };
  horn(-1); horn(1);
  // the furnace shows through the cracks across the back; the fire pours up off the spine and the shoulders, in front now
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [a, b, c, d] of [[-7, T - 10, -3, T - 6], [-3, T - 6, -5, T - 1], [4, T - 11, 7, T - 6], [7, T - 6, 5, T - 2], [-10, T - 8, -7, T - 7], [2, T - 4, 4, T]]){
    g.strokeStyle = `rgba(255,140,40,${lava})`; g.lineWidth = 1; g.beginPath(); g.moveTo(a + .5, b + .5); g.lineTo(c + .5, d + .5); g.stroke(); }
  const core = g.createRadialGradient(0, T - 8, 1, 0, T - 8, 9); core.addColorStop(0, `rgba(255,170,60,${.32*lava})`); core.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = core; g.fillRect(-10, T - 18, 20, 20);
  flame(g, -6, T - 13, 14, 5, now, 9.1, FIRE); flame(g, 6, T - 13, 13, 5, now, 4.4, FIRE); flame(g, 0, T - 15, 17, 5, now, 7.7, FIRE);
  flame(g, -10, T - 13, 9, 3, now, 1, FIRE); flame(g, 10, T - 13, 8, 3, now, 2.3, FIRE); flame(g, 0, T - 23, 6, 2, now, 3.7, FIRE);
  embers(g, now, 14, 12, 40, .3);
  const halo = g.createRadialGradient(0, T - 14, 2, 0, T - 14, 26); halo.addColorStop(0, `rgba(255,120,40,${.22 + .06*lava})`); halo.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = halo; g.fillRect(-26, T - 40, 52, 52);
  g.restore();
}
function rimeBack(g, now, moving, hit){
  const br = Math.sin(now*1.6)*.6, T = -2 + br, pul = .6 + .4*Math.sin(now*2.4);
  shadows(g, 13, now);
  // the staff now on the far side: its shaft behind the robe, its crystal over the shoulder
  px(g, 10, T - 30, 1, 31, R.ice[2]); px(g, 11, T - 30, 1, 31, R.ice[3]);
  poly(g, [[10.5, T - 39], [13, T - 34], [10.5, T - 29], [8, T - 34]], R.ice[1], R.ice[3]); px(g, 9, T - 35, 1, 3, R.ice[0]);
  // the robe from behind: one long fall from the shoulders, a back seam and deeper folds, its hem ragged with ice
  mass(g, [[-9, 0], [-7, T - 14], [-6, T - 22], [6, T - 22], [7, T - 14], [9, 0], [5, -1], [2, 0], [-2, -1], [-5, 0]], R.robe, R.robeO);
  g.strokeStyle = R.robe[2]; g.beginPath(); g.moveTo(.5, T - 22); g.lineTo(.5, -1); g.stroke();
  for (const fx of [-5, 4]){ g.strokeStyle = R.robe[3]; g.beginPath(); g.moveTo(fx + .5, T - 14); g.lineTo(fx - .5, -1); g.stroke(); }
  for (const hx of [-7, -3, 2, 6]) px(g, hx, -1, 1, 1, R.ice[1]);
  // the mantle whole over the back, down past the shoulder blades
  mass(g, [[-9, T - 22], [-6, T - 27], [6, T - 27], [9, T - 22], [7, T - 15], [0, T - 13], [-7, T - 15]], R.robe.map((c, i) => R.robe[Math.min(3, i + 1)]), R.robeO);
  // the sleeve on the staff, reaching across
  mass(g, [[7, T - 22], [12, T - 20], [11, T - 16], [8, T - 17], [6, T - 20]], R.robe, R.robeO);
  // the back of the head under a veil of rime, falling to the mantle; the crown of ice from behind
  mass(g, [[-3, T - 33], [3, T - 33], [4, T - 29], [3, T - 25], [-3, T - 25], [-4, T - 29]], R.robe.map((c, i) => R.robe[Math.max(0, i - 1)]), R.robeO);
  for (const vx of [-2, 1]){ g.strokeStyle = R.robe[1]; g.beginPath(); g.moveTo(vx + .5, T - 32); g.lineTo(vx + .5, T - 26); g.stroke(); }
  for (const [cx, h] of [[-3, 6], [-1, 8], [1, 7], [3, 5]]){ poly(g, [[cx - 1, T - 33], [cx, T - 33 - h], [cx + 1, T - 33]], R.ice[1], R.ice[3]); px(g, cx - 1, T - 33 - h*.4, 1, 2, R.ice[0]); }
  g.save(); g.globalCompositeOperation = 'lighter';
  const hl = g.createRadialGradient(10.5, T - 34, 1, 10.5, T - 34, 12); hl.addColorStop(0, `rgba(170,225,255,${.55*pul})`); hl.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = hl; g.fillRect(-2, T - 46, 26, 26);
  for (let i = 0; i < 6; i++){ const a = now*.7 + i*1.047, ox = Math.cos(a)*13, oy = Math.sin(a)*4 + T - 18 + Math.sin(now*1.3 + i)*2, near = Math.sin(a) > 0;
    g.fillStyle = `rgba(200,240,255,${near ? .85 : .35})`; g.beginPath(); g.moveTo(ox, oy - 3); g.lineTo(ox + 1.5, oy); g.lineTo(ox, oy + 2); g.lineTo(ox - 1.5, oy); g.closePath(); g.fill(); }
  for (let i = 0; i < 5; i++){ const t = (now*.25 + i*.2) % 1, mx = Math.sin(i*7.3)*9 + t*4, a = Math.sin(t*Math.PI)*.22; g.fillStyle = `rgba(200,230,255,${a})`; g.beginPath(); g.ellipse(mx, -1 - t*3, 5, 2, 0, 0, 7); g.fill(); }
  g.restore();
}
function thunderBack(g, now, moving, hit){
  const st = moving ? Math.sin(now*6)*1.2 : 0, T = -12, fl = .6 + .4*Math.sin(now*9)*Math.sin(now*3.3);
  shadows(g, 16, now);
  mass(g, [[-8 + st, T], [-2 + st, T], [-2 + st, 0], [-9 + st, 0]], R.stone, R.stoneO); mass(g, [[2 - st, T], [8 - st, T], [9 - st, 0], [2 - st, 0]], R.stone, R.stoneO);
  mass(g, [[-8 + st, T + 4], [-2 + st, T + 4], [-2 + st, T + 8], [-8 + st, T + 8]], R.bronze, R.bronzeO); mass(g, [[2 - st, T + 4], [8 - st, T + 4], [8 - st, T + 8], [2 - st, T + 8]], R.bronze, R.bronzeO);
  for (const lx of [-6 + st, 4 - st]) px(g, lx, T + 5, 2, 2, R.bronze[3]);      // the greaves' straps at the back of the legs
  // the back: coursed stone with a bronze spine-plate riveted down it, two vents the storm leaks through
  mass(g, [[-11, T - 18], [11, T - 18], [10, T], [-10, T]], R.stone, R.stoneO);
  for (const y of [T - 12, T - 6]){ g.strokeStyle = R.stone[3]; g.beginPath(); g.moveTo(-10, y + .5); g.lineTo(10, y + .5); g.stroke(); }
  for (const x of [-5, 5]){ g.strokeStyle = R.stone[3]; g.beginPath(); g.moveTo(x + .5, T - 18); g.lineTo(x + .5, T - 12); g.stroke(); }
  mass(g, [[-2, T - 18], [2, T - 18], [2, T - 1], [-2, T - 1]], R.bronze, R.bronzeO);
  for (let y = T - 16; y < T - 2; y += 4) px(g, -1, y, 1, 1, R.bronze[0]);
  for (const vx of [-7, 5]){ px(g, vx, T - 10, 2, 7, '#1c2434'); for (let y = T - 9; y < T - 3; y += 2) px(g, vx, y, 2, 1, R.stone[3]); }      // two tall vents, louvred
  mass(g, [[-15, T - 20], [-8, T - 21], [-8, T - 14], [-15, T - 13]], R.bronze, R.bronzeO); mass(g, [[8, T - 21], [15, T - 20], [15, T - 13], [8, T - 14]], R.bronze, R.bronzeO);
  for (const [a, b] of [[-13, T - 19], [-10, T - 19], [10, T - 19], [13, T - 19]]) px(g, a, b, 1, 1, R.bronze[0]);
  mass(g, [[-15, T - 13], [-11, T - 13], [-11, T + 1], [-16, T + 1]], R.stone, R.stoneO); mass(g, [[11, T - 13], [15, T - 13], [16, T + 1], [11, T + 1]], R.stone, R.stoneO);
  // the back of the head: a plain bronze block, a riveted seam, no visor
  mass(g, [[-4, T - 25], [4, T - 25], [4, T - 18], [-4, T - 18]], R.bronze, R.bronzeO);
  g.strokeStyle = R.bronze[3]; g.beginPath(); g.moveTo(-4, T - 21.5); g.lineTo(4, T - 21.5); g.stroke(); px(g, -3, T - 22, 1, 1, R.bronze[0]); px(g, 2, T - 22, 1, 1, R.bronze[0]);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const vx of [-6, 6]){ const vg = g.createRadialGradient(vx, T - 6.5, .5, vx, T - 6.5, 5); vg.addColorStop(0, `rgba(210,230,255,${.55*fl})`); vg.addColorStop(1, 'rgba(90,130,255,0)'); g.fillStyle = vg; g.fillRect(vx - 5, T - 12, 10, 11);
    for (let y = T - 10; y < T - 3; y += 2) px(g, vx - 1, y, 2, 1, `rgba(200,225,255,${.35 + .4*fl})`); }      // the storm through the louvres
  const bolt = (x0, y0, x1, y1, s) => { g.strokeStyle = `rgba(200,225,255,${.4 + .5*fl})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); const n = 4; for (let i = 1; i <= n; i++){ const t = i/n; g.lineTo(x0 + (x1 - x0)*t + (i < n ? Math.sin(now*23 + s + i*2.7)*2.2 : 0), y0 + (y1 - y0)*t + (i < n ? Math.cos(now*19 + s + i)*1.5 : 0)); } g.stroke(); };
  if (Math.sin(now*4.1) > -.2) bolt(-12, T - 18, -14, T - 2, 1); if (Math.sin(now*3.3 + 1) > -.2) bolt(12, T - 18, 15, T - 4, 2); if (Math.sin(now*5.2 + 2) > .1) bolt(-3, T - 25, 3, T - 31, 3);
  const halo = g.createRadialGradient(0, T - 11, 2, 0, T - 11, 24); halo.addColorStop(0, `rgba(150,190,255,${.12*fl})`); halo.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = halo; g.fillRect(-24, T - 35, 48, 48);
  g.restore();
}
const DRAW = {cinder, rime, thunder};
export const MYTHIC_BACK = {cinder: cinderBack, rime: rimeBack, thunder: thunderBack};
export const MYTHIC_ART = Object.keys(DRAW);
/* how tall one stands at size 1, in people (a person is 27 pixels; read by the policing's size check) */
export const MYTHIC_TALL = 34*.94/27;
/* draw one mythic master at its feet (x, y), size sc, facing fc */
export function drawMythic(g, key, x, y, sc, fc, now, o){
  const D = (o && o.back && MYTHIC_BACK[key]) || DRAW[key]; if (!D) return false; o = o || {};
  g.save(); g.translate(r0(x), r0(y)); g.scale((fc < 0 ? -1 : 1)*sc*.94, sc*.94);
  D(g, now, !!o.moving, !!o.hit);
  if (o.hit){ g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${Math.min(.5, o.hit*2)})`; g.beginPath(); g.ellipse(0, -16, 15, 18, 0, 0, 7); g.fill(); }
  g.restore(); return true;
}
/* a mythic master drawn as a sprite (R7b, view/rigdata.js MYTH_LOOK): only what moves about it, drawn as before at its
   size: the Rime Sovereign's shards turning round her, the cold mist at her hem, her staff's light */
const FX = {rime(g, now){ const T = -2 + Math.sin(now*1.6)*.6, pul = .6 + .4*Math.sin(now*2.4); g.globalCompositeOperation = 'lighter';
  const hl = g.createRadialGradient(-10.5, T - 34, 1, -10.5, T - 34, 12); hl.addColorStop(0, `rgba(170,225,255,${.45*pul})`); hl.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = hl; g.fillRect(-23, T - 46, 26, 26);
  for (let i = 0; i < 6; i++){ const a = now*.7 + i*1.047, ox = Math.cos(a)*13, oy = Math.sin(a)*4 + T - 18 + Math.sin(now*1.3 + i)*2, near = Math.sin(a) > 0;
    g.fillStyle = `rgba(200,240,255,${near ? .85 : .35})`; g.beginPath(); g.moveTo(ox, oy - 3); g.lineTo(ox + 1.5, oy); g.lineTo(ox, oy + 2); g.lineTo(ox - 1.5, oy); g.closePath(); g.fill(); }
  for (let i = 0; i < 5; i++){ const t = (now*.25 + i*.2) % 1, mx = Math.sin(i*7.3)*9 + t*4, a = Math.sin(t*Math.PI)*.22; g.fillStyle = `rgba(200,230,255,${a})`; g.beginPath(); g.ellipse(mx, -1 - t*3, 5, 2, 0, 0, 7); g.fill(); } }};
FX.cinder = (g, now) => { const T = -18 + Math.sin(now*2.2)*.8, lava = .65 + .35*Math.sin(now*3.1); g.globalCompositeOperation = 'lighter';
  flame(g, -9, T - 15, 12, 4, now, 1, FIRE); flame(g, 9, T - 15, 11, 4, now, 2.3, FIRE); flame(g, 0, T - 20, 9, 3, now, 3.7, FIRE); flame(g, 12, T - 8, 7, 2, now, 8.2, FIRE);      // licks off the shoulders, a crown of flame between the horns
  embers(g, now, 14, 13, 46, .3);
  const halo = g.createRadialGradient(0, T - 12, 2, 0, T - 12, 28); halo.addColorStop(0, `rgba(255,120,40,${.2 + .06*lava})`); halo.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = halo; g.fillRect(-28, T - 40, 56, 56); };
FX.thunder = (g, now) => { const T = -12, fl = .6 + .4*Math.sin(now*9)*Math.sin(now*3.3); g.globalCompositeOperation = 'lighter';
  const core = g.createRadialGradient(0, T - 10, 1, 0, T - 10, 9); core.addColorStop(0, `rgba(210,230,255,${.55*fl})`); core.addColorStop(.4, `rgba(140,180,255,${.3*fl})`); core.addColorStop(1, 'rgba(90,130,255,0)');
  g.fillStyle = core; g.fillRect(-11, T - 21, 22, 22);      // the storm in its chest, behind the grille the sprite draws
  const bolt = (x0, y0, x1, y1, s) => { g.strokeStyle = `rgba(200,225,255,${.4 + .5*fl})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); const n = 4; for (let i = 1; i <= n; i++){ const t = i/n; g.lineTo(x0 + (x1 - x0)*t + (i < n ? Math.sin(now*23 + s + i*2.7)*2.2 : 0), y0 + (y1 - y0)*t + (i < n ? Math.cos(now*19 + s + i)*1.5 : 0)); } g.stroke(); };
  if (Math.sin(now*4.1) > -.2) bolt(-11, T - 18, -12, T - 3, 1); if (Math.sin(now*3.3 + 1) > -.2) bolt(11, T - 18, 13, T - 4, 2); if (Math.sin(now*5.2 + 2) > .1) bolt(-2, T - 26, 3, T - 32, 3);
  const halo = g.createRadialGradient(0, T - 10, 2, 0, T - 10, 24); halo.addColorStop(0, `rgba(150,190,255,${.16*fl})`); halo.addColorStop(1, 'rgba(150,190,255,0)'); g.fillStyle = halo; g.fillRect(-24, T - 34, 48, 48); };
export function drawMythicFx(g, key, x, y, sc, fc, now){ const D = FX[key]; if (!D) return;
  g.save(); g.translate(r0(x), r0(y)); g.scale((fc < 0 ? -1 : 1)*sc*.94, sc*.94); D(g, now); g.restore(); }

