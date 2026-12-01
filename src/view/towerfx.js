/* The Unending's band hazards drawn (R10 U4; sim/towerhaz.js), each in its own look over the usual warning (view/foefx.js
   drawDanger keeps the red rim that every warning has, so it reads the same): the bells' toll in bronze rings, thorns
   breaking up through the flags, a cloud of spores, a lance of coloured light from the windows above, the bolt from the
   storm and its leaps between wet bodies, a hero reeling from the toll, and the ash rising up the stair. View only. */
const r0 = Math.round, clamp = v => Math.max(0, Math.min(1, v));
const KINDS = new Set(['toll', 'thornbed', 'spores', 'lance', 'stormbolt', 'rootgrasp', 'bonefruit']);
const hsh = (a, b) => { const s = Math.sin(a*127.1 + b*311.7)*43758.5453; return s - Math.floor(s); };
/* a marked hazard's dressing, drawn after its warning (world.js, beside drawDanger) */
export function towerDanger(g, z, S, now){ if (!KINDS.has(z.kind)) return; const k = clamp(1 - Math.max(0, z.t)/z.dur);
  g.save();
  if (z.kind === 'toll'){ const [x, y] = S(z.x, z.y), rx = z.r*22.6, ry = z.r*11.3;      // the bell's hum spreading out in bronze rings
    for (let i = 0; i < 3; i++){ const p = ((now*.9 + i/3) % 1); g.globalAlpha = (1 - p)*.55*(.4 + .6*k); g.strokeStyle = i % 2 ? '#e8b860' : '#b07a34'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, rx*p, ry*p, 0, 0, 7); g.stroke(); }
  }
  else if (z.kind === 'thornbed'){ const [x, y] = S(z.x, z.y), n = 9;      // thorns pushing up through the flags as it fills
    for (let i = 0; i < n; i++){ const a = hsh(z.id, i)*6.28, d = Math.sqrt(hsh(i, z.id))*.85, tx = x + Math.cos(a)*z.r*22.6*d, ty = y + Math.sin(a)*z.r*11.3*d, h = r0((4 + hsh(z.id + i, 3)*7)*k);
      if (h < 1) continue; g.globalAlpha = .95; g.fillStyle = '#3c2a1a'; g.fillRect(r0(tx), r0(ty - h), 2, h); g.fillStyle = '#7a5a34'; g.fillRect(r0(tx), r0(ty - h), 1, h - 1); g.fillStyle = '#c9b48c'; g.fillRect(r0(tx), r0(ty - h), 1, 1);
      g.fillStyle = '#2c3a1a'; g.fillRect(r0(tx - 2), r0(ty - h*.6), 2, 1); g.fillRect(r0(tx + 2), r0(ty - h*.35), 2, 1); } }
  else if (z.kind === 'spores'){ const [x, y] = S(z.x, z.y);      // a choking cloud of pollen drifting up
    for (let i = 0; i < 16; i++){ const ph = (now*.35 + hsh(z.id, i)) % 1, a = hsh(i, z.id)*6.28, d = hsh(z.id + 1, i);
      g.globalAlpha = (1 - ph)*.75*(.3 + .7*k); g.fillStyle = i % 3 ? '#d8d070' : '#a8c050'; g.fillRect(r0(x + Math.cos(a)*z.r*20*d + Math.sin(now + i)*3), r0(y + Math.sin(a)*z.r*9*d - ph*26), i % 4 ? 1 : 2, i % 4 ? 1 : 2); } }
  else if (z.kind === 'rootgrasp'){ const [x, y] = S(z.x, z.y);      // grey roots heaving up through the cracked flags, curling inward as it fills
    for (let i = 0; i < 7; i++){ const a = hsh(z.id, i)*6.28, ex = x + Math.cos(a)*z.r*22, ey = y + Math.sin(a)*z.r*11, mx = ex + (x - ex)*.45*k, my = ey + (y - ey)*.45*k - 8*k;
      g.globalAlpha = .9; g.strokeStyle = '#4a443e'; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo((ex + mx)/2, my - 4*k, mx, my); g.stroke();
      g.strokeStyle = '#9a9288'; g.lineWidth = 1; g.beginPath(); g.moveTo(ex - 1, ey - 1); g.quadraticCurveTo((ex + mx)/2 - 1, my - 5*k, mx - 1, my - 1); g.stroke(); } }
  else if (z.kind === 'bonefruit'){ const [x, y] = S(z.x, z.y);      // a rattling bone fruit swelling over the mark, then a burst of grey dust
    if (k < .92){ const fy = r0(y - 30 + 4*k), sh = r0(Math.sin(now*30)*k*1.5); g.globalAlpha = 1; g.fillStyle = '#5a5248'; g.fillRect(r0(x) + sh - 1, fy - 8, 2, 6);
      const rr = 3 + r0(3*k); for (let r = -rr; r <= rr; r++){ const w = r0(Math.sqrt(rr*rr - r*r)); g.fillStyle = r < -rr/3 ? '#f0e6cc' : r < rr/3 ? '#cfc2a2' : '#8e8470'; g.fillRect(r0(x) + sh - w, fy + r, w*2, 1); }
      g.fillStyle = '#4a4236'; g.fillRect(r0(x) + sh - 1, fy - 1, 1, 2); g.fillRect(r0(x) + sh + 1, fy, 1, 2); }
    else for (let i = 0; i < 18; i++){ const a = hsh(z.id, i)*6.28, d = (k - .92)/.08*z.r*(.4 + .6*hsh(i, 1)); g.globalAlpha = .7; g.fillStyle = i % 3 ? '#bdb4a0' : '#e8e0cc'; g.fillRect(r0(x + Math.cos(a)*d*22), r0(y - 20 + Math.sin(a)*d*11), 2, 2); } }
  else if (z.kind === 'stormbolt'){ const [x, y] = S(z.x, z.y);      // the wet floor crackling under the mark
    for (let i = 0; i < 5; i++){ const a = hsh(z.id, i)*6.28, d = z.r*(.4 + .6*hsh(i, z.id)); g.globalAlpha = k*(.4 + .6*hsh(r0(now*12), i)); g.fillStyle = '#cfe0ff'; g.fillRect(r0(x + Math.cos(a)*d*22), r0(y + Math.sin(a)*d*11), 2, 1); } }
  g.restore(); }
/* what stands in the air over a hazard (drawn over the figures and the light, world.js after the frame is lit): the bell
   swinging over its toll, the columns of coloured light from the windows, the storm cloud and its strike */
export function towerAbove(g, run, S, now){ if (!run || !run.zones) return;
  for (const z of run.zones){ if (!KINDS.has(z.kind)) continue; const k = clamp(1 - Math.max(0, z.t)/z.dur); g.save();
    if (z.kind === 'toll'){ const [x, y] = S(z.x, z.y), sw = Math.sin(now*5)*.35*k, by = y - 96;      // a great bronze bell, swinging harder as the toll comes
      const ox = r0(x + sw*22), oy = r0(by); g.globalAlpha = clamp(k*2); bell(g, ox, oy); }
    else if (z.kind === 'lance'){ const P = (a, b) => S(z.x + z.dx*a - z.dy*b, z.y + z.dy*a + z.dx*b), cols = ['255,110,110', '120,170,255', '255,220,120', '170,255,170'];      // coloured light falling through the glass
      const c = cols[z.id % cols.length]; g.globalCompositeOperation = 'lighter';
      for (let i = 0; i <= 12; i++){ const [x, y] = P(z.len*i/12, 0), w = z.w*13*(.5 + .5*k), gr = g.createLinearGradient(x, y - 180, x, y);
        gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(.7, `rgba(${c},${.16*k})`); gr.addColorStop(1, `rgba(${c},${.34*k})`); g.fillStyle = gr; g.fillRect(r0(x - w/2), r0(y - 180), r0(w), 180); }
      for (let i = 0; i < 10; i++){ const p = (now*.45 + i/10) % 1, [x, y] = P(z.len*hsh(z.id, i), 0); g.globalAlpha = .8*k; g.fillStyle = `rgb(${c})`; g.fillRect(r0(x + (hsh(i, 2) - .5)*8), r0(y - 160*(1 - p)), 1, 2); } }
    else if (z.kind === 'stormbolt'){ const [x, y] = S(z.x, z.y);      // the storm gathering overhead, then the strike
      g.globalAlpha = .75*k; const C = [['#3e4658', 0, 0, 30, 9], ['#5a6478', -8, -4, 18, 6], ['#5a6478', 10, -3, 16, 6], ['#8a94aa', -4, -7, 10, 3]];
      for (const [c, dx, dy, rx, ry] of C){ g.fillStyle = c; g.beginPath(); g.ellipse(x + dx, y - 170 + dy, rx, ry, 0, 0, 7); g.fill(); }
      if (k > .55){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 + .45*hsh(r0(now*20), z.id); fork(g, x, y - 164, x, y - 4, z.id + r0(now*15), '#d8e8ff'); } }
    g.restore(); } }
/* a great bronze bell in pixel rows, banded from the light on the left (the waist, the sound bow, the lip, the crown's
   loops), its clapper showing under the lip */
const BELL = ['#fae6a4', '#e8bc66', '#c08a40', '#8a5c2a', '#553617'];
function bell(g, x, y){ g.fillStyle = '#2c1e10'; g.fillRect(x - 3, y - 4, 6, 2); g.fillRect(x - 1, y - 6, 2, 2);
  for (let r = 0; r < 26; r++){ const t = r/25, w = r0(5 + 3*t + (t > .7 ? (t - .7)*30 : 0)), yy = y + r;
    for (let c = -w; c <= w; c++){ const u = (c + w)/(2*w), band = r > 21 ? (u < .25 ? 1 : u < .6 ? 2 : 3) : u < .15 ? 1 : u < .3 ? 0 : u < .55 ? 2 : u < .8 ? 3 : 4;
      g.fillStyle = BELL[(r === 22 || r === 23) ? Math.min(4, band + 1) : band]; g.fillRect(x + c, yy, 1, 1); }
    g.fillStyle = BELL[4]; g.fillRect(x - w - 1, yy, 1, 1); g.fillRect(x + w + 1, yy, 1, 1); }
  g.fillStyle = BELL[4]; g.fillRect(x - 15, y + 26, 31, 1); g.fillStyle = '#3a2614'; g.fillRect(x - 2, y + 26, 4, 3); g.fillStyle = '#6a4a28'; g.fillRect(x - 1, y + 27, 2, 1); }
function fork(g, x0, y0, x1, y1, seed, col){ g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); const n = 7;
  for (let i = 1; i <= n; i++){ const t = i/n; g.lineTo(r0(x0 + (x1 - x0)*t + (i < n ? (hsh(seed, i) - .5)*14 : 0)), r0(y0 + (y1 - y0)*t)); } g.stroke(); g.lineWidth = 1; g.strokeStyle = '#ffffff'; g.stroke(); }
/* the moments (run.events 'hazard'): taken into the view's short effects */
export function towerIngest(e, fx){ if (e.type !== 'hazard' || e.on != null) return e.type === 'hazard';
  fx.push(Object.assign({k: 'towerfx', t: 0, life: e.kind === 'leap' ? .45 : e.kind === 'held' ? e.t : 1.1}, e)); return true; }
export function drawTowerFx(g, f, S, run){ const k = clamp(f.t/f.life);
  if (f.kind === 'leap'){ const h = run.heroes.find(q => q.id === f.id), [x0, y0] = S(f.x0, f.y0), [x1, y1] = h ? S(h.x, h.y) : S(f.x, f.y);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - k; fork(g, x0, y0 - 6, x1, y1 - 14, f.x0*7 + f.y0, '#bcd4ff'); g.restore(); return; }
  if (f.kind === 'held'){ const h = run.heroes.find(q => q.id === f.id); if (!h) return; const [x, y] = S(h.x, h.y), a = clamp(Math.min(f.t*4, (f.life - f.t)*3));      // the roots coiled round the legs
    g.save(); g.globalAlpha = a; for (let i = 0; i < 3; i++){ const yy = r0(y - 3 - i*4); g.fillStyle = '#4a443e'; g.fillRect(r0(x - 6), yy, 12, 2); g.fillStyle = '#9a9288'; g.fillRect(r0(x - 5 + i*2), yy, 4, 1); } g.restore(); return; }
  if (f.kind === 'stagger'){ const h = run.heroes.find(q => q.id === f.id); if (!h) return; const [x, y] = S(h.x, h.y);      // reeling: little bronze stars round the head
    g.save(); g.globalAlpha = 1 - k; for (let i = 0; i < 3; i++){ const a = f.t*7 + i*2.09; g.fillStyle = i % 2 ? '#f4d88c' : '#e8b860'; const sx = r0(x + Math.cos(a)*8), sy = r0(y - 44 + Math.sin(a)*3); g.fillRect(sx - 1, sy, 3, 1); g.fillRect(sx, sy - 1, 1, 3); } g.restore(); } }
/* the waves over the whole floor (screen space, over the floor and under the HUD): the Oathstair's ash rising, the
   Under-Ash's ash falling and burying the light, the Undercroft's black water up round everyone's knees */
export function drawAshRise(g, run, W, H, now){ const S = run.lad && run.lad.hzS, k = run.lad && run.lad.plan && run.lad.plan.hz; if (!S || !(S.wave > 0)) return;
  const len = {ash: 6, ashfall: 7, tide: 11}[k]; if (!len) return; const a = clamp(Math.min(S.wave, len - S.wave)/1.2); g.save();
  if (k === 'tide'){ const top = H*(.55 - .08*a); g.globalAlpha = .3*a; g.fillStyle = '#10222a'; g.fillRect(0, top, W, H - top);
    for (let i = 0; i < 14; i++){ const y = r0(top + (i + .5)*(H - top)/14), off = (now*12*(i % 2 ? 1 : -1) + i*37) % 60; g.globalAlpha = .25*a; g.fillStyle = '#7aa0a8'; for (let x = -60 + off; x < W; x += 60) g.fillRect(r0(x), y, 18, 1); }
    g.restore(); return; }
  const up = k === 'ash'; g.globalAlpha = (up ? .28 : .42)*a; g.fillStyle = up ? '#4a4240' : '#221c1a'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 80; i++){ const p = (now*(.08 + hsh(i, 1)*.06) + hsh(i, 2)) % 1, x = (hsh(i, 3)*W + Math.sin(now*.7 + i)*10) % W, y = up ? H*(1 - p) : H*p;
    g.globalAlpha = a*(.35 + .5*hsh(i, 4)); g.fillStyle = i % 5 ? '#9a928c' : (up ? '#ff9a4a' : '#5a524c'); g.fillRect(r0(x), r0(y), i % 3 ? 1 : 2, up ? 1 : 2); } g.restore(); }
