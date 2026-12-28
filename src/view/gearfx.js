/* Weapons in a fight (the user's feedback, 30 Oct, point 12): a trail on every swing shaped by the weapon swung (a clean
   crescent for a blade, a heavy wide sweep with chips for an axe, a short overhead blow that thumps the ground for a mace
   or flail, three rakes for a beast's claws, a shove for a shield bash), coloured by the weapon's rarity; sparks where a
   blow lands (metal sparks, embers from fire, green rot, a blue ring when it is blocked, a star on a critical hit);
   arrows that fly as arrows with a head, a shaft and fletching; fireballs with a flickering tail; bursts of flame with a
   flash, a fireball, sparks and smoke. Drawn from the run's events; cosmetic only (Math.random is fine here). */
import { spr, META } from '../gfx/draw.js';

const TAU = Math.PI*2;
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const ease = k => 1 - (1 - k)*(1 - k);
const TRAIL = {com: '225,228,236', unc: '235,240,250', rar: '170,215,255', epi: '220,170,255', exa: '255,150,175', leg: '255,205,120', anc: '255,140,100'};
/* how a unit swings: from its weapon, else from what it is */
function styleOf(e){
  const w = e.gear && e.gear.weapon;
  if (w){ if (w.kind === 'axe') return 'axe'; if (w.kind === 'mace') return /Flail/.test(w.name || '') ? 'flail' : 'mace'; if (w.kind === 'staff') return 'staff'; if (w.kind === 'bow') return 'staff'; return 'blade'; }
  if (e.gear) return ({knight: 'blade', cleric: 'mace', ranger: 'staff', mage: 'staff'})[e.cls] || 'blade';
  return e.boss || e.big ? 'heavy' : 'claw';
}
/* one swing: f = {t, life, bash}; e the unit; (x, y) its feet on screen */
export function drawSwing(g, f, e, x, y, now){
  const k = Math.min(1, f.t/f.life), fs = e.facing < 0 ? -1 : 1, st = f.bash ? 'bash' : styleOf(e), w = e.gear && e.gear.weapon;
  const col = w ? TRAIL[w.rar] || TRAIL.unc : st === 'claw' || st === 'heavy' ? '255,214,200' : TRAIL.unc;
  const sc = e.kind === 'boss' ? 2 : e.rank === 'champion' ? 1.5 : e.big || 1;
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  const cx = x + fs*4*sc, cy = y - 16*sc, A = a => fs > 0 ? a : Math.PI - a;     // mirror the sweep for a unit facing left
  const arc = (r, a0, a1, wmax, c, al, sq) => {                                 // a tapering band from a0 to a1, brightest at a1
    const N = 9; for (let j = 1; j <= N; j++){ const q0 = (j - 1)/N, q1 = j/N, b0 = a0 + (a1 - a0)*q0, b1 = a0 + (a1 - a0)*q1;
      g.strokeStyle = rgba(c, al*q1); g.lineWidth = Math.max(1, wmax*q1*sc); g.beginPath(); g.ellipse(cx, cy, r*sc, r*sc*(sq || .72), 0, Math.min(A(b0), A(b1)), Math.max(A(b0), A(b1))); g.stroke(); }
    g.strokeStyle = rgba('255,255,255', al*.9); g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, (r + wmax*.5)*sc, (r + wmax*.5)*sc*(sq || .72), 0, Math.min(A(a1 - (a1 - a0)*.35), A(a1)), Math.max(A(a1 - (a1 - a0)*.35), A(a1))); g.stroke(); };
  const fade = 1 - Math.max(0, (k - .55)/.45);
  if (st === 'bash'){                                                           // a shove with the shield: a short burst in front
    const r = 4 + ease(k)*10, px = x + fs*12*sc, py = y - 14*sc; g.strokeStyle = rgba('200,220,255', fade); g.lineWidth = 2;
    g.beginPath(); g.ellipse(px, py, r*.6, r, 0, fs > 0 ? -1.2 : Math.PI - 1.2, fs > 0 ? 1.2 : Math.PI + 1.2); g.stroke();
    for (let i = 0; i < 4; i++){ const a = (i - 1.5)*.4; g.fillStyle = rgba('255,250,230', fade); g.fillRect(Math.round(px + fs*Math.cos(a)*(r + 3)), Math.round(py + Math.sin(a)*(r + 3)), 2, 1); }
  } else if (st === 'claw' || st === 'heavy'){                                   // rakes: three thin parallel strokes
    const h = ease(Math.min(1, k*2)), n = st === 'heavy' ? 2 : 3;
    for (let i = 0; i < n; i++){ const r = 10 + i*3.2, a0 = -1.9 + i*.1, a1 = a0 + 2.4*h; arc(r, a0 + 2.4*Math.max(0, h - .55), a1, st === 'heavy' ? 4 : 1.6, col, fade*.8); }
  } else {
    const P = {blade: [15, -2.1, .95, 3.2, 1.8], axe: [17, -2.3, 1.05, 5.2, 1.5], mace: [13, -1.8, .7, 4, 1.7], flail: [14, -2.6, .9, 2.4, 1.4], staff: [12, -1.6, .6, 2.2, 2]}[st];
    const [r, a0, a1, wm, spd] = P, hd = a0 + (a1 - a0)*ease(Math.min(1, k*spd)), tl = a0 + (a1 - a0)*ease(Math.max(0, Math.min(1, k*spd - .5)));
    arc(r, tl, hd, wm, col, fade*(st === 'staff' ? .55 : .85));
    if (st === 'axe' && k > .3 && k < .8){ const kk = (k - .3)/.5; for (let i = 0; i < 4; i++){ const a = A(a1) + (i - 1.5)*.35, d = r*sc + kk*10;      // chips flying off the bite
      g.fillStyle = rgba(i % 2 ? '255,230,180' : '200,180,160', 1 - kk); g.fillRect(Math.round(cx + Math.cos(a)*d), Math.round(cy + Math.sin(a)*d*.72 + kk*kk*6), 2, 1); } }
    if ((st === 'mace' || st === 'flail') && k > .45){ const kk = (k - .45)/.55, px = x + fs*13*sc, py = y + 1;    // the blow lands: a ring on the ground and dust
      g.strokeStyle = rgba(col, (1 - kk)*.8); g.lineWidth = 1.5; g.beginPath(); g.ellipse(px, py, 3 + kk*12, (3 + kk*12)*.45, 0, 0, TAU); g.stroke();
      g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 4; i++){ const a = i/4*TAU + .4; g.fillStyle = rgba('150,140,130', (1 - kk)*.5); g.beginPath(); g.arc(px + Math.cos(a)*(4 + kk*9), py - 2 - kk*5 + Math.sin(a)*2, 1.5 + kk*2, 0, TAU); g.fill(); } }
    if (w && (w.rar === 'leg' || w.rar === 'anc')){ const a = A(hd), px = cx + Math.cos(a)*r*sc, py = cy + Math.sin(a)*r*sc*.72;      // the finest blades leave sparks of their colour
      for (let i = 0; i < 3; i++){ g.fillStyle = rgba(col, fade*(1 - i*.25)); g.fillRect(Math.round(px - fs*i*3 + (i & 1)), Math.round(py + i*2 - (i & 1)*2), 1, 1); } }
  }
  g.restore();
}
/* a blow landing: queued from a 'dmg' event (at most a dozen at once) */
export function hitFx(fx, e){
  if (!(e.n > 0) && !e.blocked) return; if (e.kind === 'rot' && !e.crit) return;
  let n = 0; for (const f of fx) if (f.k === 'hit') n++; if (n > 12) return;
  const parts = []; const m = e.crit ? 9 : e.kind === 'fire' ? 6 : 5;
  for (let i = 0; i < m; i++){ const a = -Math.PI/2 + (Math.random() - .5)*2.6 + (Math.random() < .3 ? Math.PI : 0); parts.push([Math.cos(a)*(45 + Math.random()*70), Math.sin(a)*(35 + Math.random()*50) - 20, Math.random()]); }
  fx.push({k: 'hit', x: e.x, y: e.y, t: 0, life: e.crit ? .45 : .32, kind: e.kind, crit: e.crit, blocked: e.blocked, team: e.team, parts});
}
export function drawHit(g, f, x, y){
  const k = f.t/f.life, cy = y - 14, t = f.t;
  const col = f.blocked ? '170,210,255' : f.kind === 'fire' ? '255,150,60' : f.kind === 'rot' ? '140,220,120' : f.kind === 'thorns' ? '200,230,140' : f.team === 0 ? '255,170,150' : '255,236,190';
  g.save(); g.globalCompositeOperation = 'lighter';
  if (k < .35){ const r = (f.crit ? 7 : 4)*(1 - k/.35) + 1; const gr = g.createRadialGradient(x, cy, 0, x, cy, r*2.2); gr.addColorStop(0, rgba('255,255,240', .8)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - r*2.2, cy - r*2.2, r*4.4, r*4.4); }
  for (const [vx, vy, c] of f.parts){ const px = x + vx*t, py = cy + vy*t + 220*t*t, a = 1 - k*k;            // sparks: short streaks along their flight, falling
    g.strokeStyle = rgba(c < .4 ? '255,255,235' : col, a); g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px - vx*.03, py - (vy + 440*t)*.03); g.stroke(); }
  if (f.crit && k < .6){ const s = (1 - k/.6)*9 + 2; g.fillStyle = rgba('255,250,220', 1 - k/.6);        // a star on a critical hit
    g.fillRect(Math.round(x - s), Math.round(cy) - 0, Math.round(s*2) + 1, 1); g.fillRect(Math.round(x), Math.round(cy - s), 1, Math.round(s*2) + 1);
    g.fillRect(Math.round(x - s*.4), Math.round(cy - s*.4), Math.round(s*.8) + 1, Math.round(s*.8) + 1); }
  if (f.blocked){ g.strokeStyle = rgba(col, 1 - k); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, cy, 6 + k*8, 9 + k*10, 0, 0, TAU); g.stroke(); }
  g.restore();
}
/* a shot in flight at (x, y) on screen heading for (tx, ty) */
export function drawShot(g, s, x, y, tx, ty, now){
  const y0 = y - 16, dx = tx - x, dy = (ty - 16) - y0, l = Math.hypot(dx, dy) || 1, ux = dx/l, uy = dy/l;
  if (s.kind === 'arrow' || s.kind === 'arrow_bone'){
    const bone = s.kind === 'arrow_bone', L = 9, hx = x + ux*4, hy = y0 + uy*4, bx = hx - ux*L, by = hy - uy*L;
    g.save(); g.lineCap = 'butt';
    if (s.gold){ g.globalCompositeOperation = 'lighter'; for (const [w, c, a] of [[4, '255,200,110', .25], [2, '255,226,150', .6], [1, '255,250,230', .9]]){ g.strokeStyle = rgba(c, a); g.lineWidth = w; g.beginPath(); g.moveTo(bx - ux*26, by - uy*26); g.lineTo(hx, hy); g.stroke(); } g.globalCompositeOperation = 'source-over'; }      /* Last Light: Wren's arrows trail gold (sim/founders.js) */
    g.strokeStyle = rgba(bone ? '230,220,200' : '255,250,235', .22); g.lineWidth = 1; g.beginPath(); g.moveTo(bx - ux*9, by - uy*9); g.lineTo(bx, by); g.stroke();      // a faint streak behind
    g.strokeStyle = bone ? '#d8cfb4' : '#a87a4a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(bx, by); g.lineTo(hx, hy); g.stroke();                         // the shaft
    g.fillStyle = bone ? '#8a8070' : '#eef2f8'; g.beginPath(); g.moveTo(hx + ux*3, hy + uy*3); g.lineTo(hx - uy*1.8, hy + ux*1.8); g.lineTo(hx + uy*1.8, hy - ux*1.8); g.closePath(); g.fill();   // the head
    g.strokeStyle = bone ? '#5a4a6a' : '#d24a4a'; g.lineWidth = 1;                                                                                               // fletching
    for (const sd of [-1, 1]){ g.beginPath(); g.moveTo(bx + ux*3, by + uy*3); g.lineTo(bx - ux*.5 - uy*sd*2.2, by - uy*.5 + ux*sd*2.2); g.stroke(); }
    g.restore(); return;
  }
  if (s.kind === 'boulder'){      // a giant's hurled boulder (iq-m5-081): a lit stone tumbling on a high arc, its shadow on the floor
    const t = Math.max(0, Math.min(1, 1 - l/Math.max(1, s.l0 || (s.l0 = l)))), arc = Math.sin(t*Math.PI)*14, bx = Math.round(x), by = Math.round(y0 - arc), sp = now*9;
    g.save(); g.fillStyle = 'rgba(20,16,34,.28)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y - 2), 4, 1.6, 0, 0, 6.29); g.fill();
    g.translate(bx, by); g.rotate(sp); g.fillStyle = '#4c4a5e'; g.fillRect(-4, -3, 8, 7); g.fillStyle = '#7a7680'; g.fillRect(-4, -4, 7, 6); g.fillStyle = '#aaa294'; g.fillRect(-3, -4, 4, 3); g.fillStyle = '#dcd2bc'; g.fillRect(-3, -4, 2, 1);
    g.restore(); return;
  }
  if (s.kind === 'shadowbolt'){      // the warlock's bolt (iq-m5-066): a green flame with a dark core and a smoky tail
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 6; i >= 1; i--){ const px = x - ux*i*2.6 + Math.sin(now*20 + i)*.8, py = y0 - uy*i*2.6; g.fillStyle = rgba(i < 3 ? '160,255,120' : '70,150,50', .5 - i*.06); g.beginPath(); g.arc(px, py, 3.2 - i*.35, 0, Math.PI*2); g.fill(); }
    g.fillStyle = rgba('190,255,160', .9); g.beginPath(); g.arc(x, y0, 3, 0, Math.PI*2); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(30,10,40,.85)'; g.fillRect(Math.round(x) - 1, Math.round(y0) - 1, 2, 2);
    g.restore(); return;
  }
  if (s.kind === 'light'){      // a healing cleric's bolt (24 Dec): a small star of pale gold light, motes falling away behind it
    const tw = .8 + .2*Math.sin(now*26 + (s.src || 0)), X = Math.round(x), Y = Math.round(y0);
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y0, 0, x, y0, 11); gr.addColorStop(0, rgba('255,236,170', .6*tw)); gr.addColorStop(1, rgba('255,200,90', 0)); g.fillStyle = gr; g.fillRect(x - 11, y0 - 11, 22, 22);
    for (let i = 7; i >= 1; i--){ const d = i*2.7, sw = Math.sin(now*18 + i*1.9)*(.6 + i*.22), sz = i < 3 ? 2 : 1; g.fillStyle = rgba(i < 3 ? '255,246,206' : i < 5 ? '255,216,120' : '226,166,70', .8 - i*.09); g.fillRect(Math.round(x - ux*d - uy*sw), Math.round(y0 - uy*d + ux*sw + (i > 4 ? (i - 4)*.6 : 0)), sz, sz); }
    g.fillStyle = rgba('255,232,160', .85*tw); g.fillRect(X - 3, Y, 7, 1); g.fillRect(X, Y - 3, 1, 7); g.fillStyle = 'rgb(255,252,236)'; g.fillRect(X - 1, Y - 1, 3, 3);
    g.restore(); return;
  }
  if (s.kind === 'note'){      // the bard's note: a gold quaver that bobs as it flies, a rose glow behind
    const bob = Math.sin(now*14 + (s.src || 0))*2, X = Math.round(x), Y = Math.round(y0 + bob);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba('240,122,176', .35); g.beginPath(); g.arc(X, Y, 5, 0, Math.PI*2); g.fill(); g.restore();
    g.fillStyle = '#ffe08a'; g.fillRect(X - 2, Y, 3, 2); g.fillRect(X, Y - 5, 1, 5); g.fillRect(X + 1, Y - 5, 2, 1); g.fillStyle = '#7a4a1a'; g.fillRect(X - 2, Y + 2, 3, 1);
    return;
  }
  if (s.kind === 'fireball'){
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 6; i >= 1; i--){ const d = i*2.6, fl = Math.sin(now*30 + i*1.7)*1.2, px = x - ux*d - uy*fl, py = y0 - uy*d + ux*fl - i*.4, r = 3.6 - i*.42;      // the tail
      g.fillStyle = rgba(i < 2 ? '255,230,140' : i < 4 ? '255,140,50' : '200,60,30', .75 - i*.09); g.beginPath(); g.arc(px, py, Math.max(.8, r), 0, TAU); g.fill(); }
    const gr = g.createRadialGradient(x, y0, 0, x, y0, 12); gr.addColorStop(0, rgba('255,200,110', .55)); gr.addColorStop(1, rgba('255,120,40', 0)); g.fillStyle = gr; g.fillRect(x - 12, y0 - 12, 24, 24);
    g.fillStyle = rgba('255,150,60', 1); g.beginPath(); g.arc(x, y0, 3.4 + Math.sin(now*40)*.4, 0, TAU); g.fill();
    g.fillStyle = rgba('255,245,200', 1); g.beginPath(); g.arc(x + ux*.6, y0 + uy*.6 - .5, 1.8, 0, TAU); g.fill();
    if (Math.random() < .5){ g.fillStyle = rgba('255,200,90', .9); g.fillRect(Math.round(x - ux*8 + (Math.random() - .5)*6), Math.round(y0 - uy*8 + (Math.random() - .5)*6), 1, 1); }
    g.restore(); return;
  }
  if (META[s.kind]) spr(g, s.kind, x, y0, tx < x);
}
/* a burst of flame: f = {t, life} (life .45) */
export function drawBurst(g, f, x, y){
  const k = f.t/f.life, cy = y - 12;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (k < .25){ const a = 1 - k/.25, gr = g.createRadialGradient(x, cy, 0, x, cy, 26); gr.addColorStop(0, rgba('255,250,220', .9*a)); gr.addColorStop(1, rgba('255,160,60', 0)); g.fillStyle = gr; g.fillRect(x - 26, cy - 26, 52, 52); }
  const r = 4 + ease(k)*14;
  g.fillStyle = rgba('255,120,40', (1 - k)*.7); g.beginPath(); g.ellipse(x, cy, r, r*.75, 0, 0, TAU); g.fill();
  g.fillStyle = rgba('255,210,120', (1 - k)*.8); g.beginPath(); g.ellipse(x, cy - 1, r*.55, r*.45, 0, 0, TAU); g.fill();
  g.strokeStyle = rgba('255,180,90', (1 - k)*.9); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, 4 + ease(k)*22, (4 + ease(k)*22)*.45, 0, 0, TAU); g.stroke();
  for (let i = 0; i < 10; i++){ const a = i/10*TAU + .3, d = 4 + ease(k)*20 + (i % 3)*3; g.fillStyle = rgba(i % 2 ? '255,230,150' : '255,140,60', 1 - k);
    g.fillRect(Math.round(x + Math.cos(a)*d), Math.round(cy + Math.sin(a)*d*.7 - k*6 + k*k*10), 1 + (i % 2), 1); }
  g.globalCompositeOperation = 'source-over';
  if (k > .3) for (let i = 0; i < 4; i++){ const kk = (k - .3)/.7, a = i/4*TAU; g.fillStyle = rgba('70,62,66', (1 - kk)*.45);       // smoke rising off it
    g.beginPath(); g.arc(x + Math.cos(a)*(6 + kk*6), cy - 4 - kk*12 + Math.sin(a)*3, 2.5 + kk*4, 0, TAU); g.fill(); }
  g.restore();
}
